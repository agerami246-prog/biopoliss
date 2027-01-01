import * as THREE from 'three';
import type {
  ActiveLayersMap,
  AnatomySex,
  BiologicalSystemId,
  GraphicsQuality,
  ZoomScale,
} from '../core/gameStore';
import { deriveZoomScale } from '../core/gameStore';
import { getScaleWeights } from './ZoomController';
import { disposeObject3D } from './disposeUtils';
import { freezeStaticTransforms } from './memoryUtils';
import {
  type FallbackSystemId,
  SCENE_MODULES,
  type SceneModuleDefinition,
  resolveActiveMicroId,
  resolveSystemIdFromAnatomy,
} from './systemRegistry';

export type SystemId = BiologicalSystemId;

export interface LODUpdateOptions {
  /** Whether Heart Meso cutaway (`meso-circulatory`) is allowed at Meso zoom. */
  allowHeartMeso?: boolean;
  /** Current derived zoom scale (`'macro' | 'meso' | 'micro'`), allowing immediate Meso preset activation. */
  zoomScale?: ZoomScale;
  /** True when the user explicitly tapped the «اندام / Meso» zoom preset button. */
  explicitMesoPreset?: boolean;
  /** True only when the user is actively pinch/wheel-zooming directly into a non-cardiovascular organ toward its Micro view. */
  isZoomingIntoNonCardioOrgan?: boolean;
  /** Whether Micro scale modules should activate at Micro zoom (false when zooming into macro-only systems or empty space). */
  allowMicroTransition?: boolean;
  /** Optional fallback system ID detected by center-screen raycast when no organ is explicitly selected. */
  fallbackSystemId?: FallbackSystemId | null;
  /** Optional world position to anchor the active Micro module so zooming into any organ transitions seamlessly in place. */
  microFocusTarget?: THREE.Vector3 | null;
}

export interface AnatomyModuleConfig {
  id: string;
  systemId: SystemId;
  scale: ZoomScale;
  /** Whether switching biological sex requires disposing and rebuilding this module (defaults to true). */
  dependsOnSex?: boolean;
  build: (quality: GraphicsQuality, sex: AnatomySex) => THREE.Group;
  update?: (
    group: THREE.Group,
    dt: number,
    pulse: number,
    selectedAnatomyId: string | null,
  ) => void;
}

export interface LODStats {
  activeModules: number;
  geometries: number;
  drawCalls: number;
}

export interface PerformanceTelemetrySnapshot extends LODStats {
  fps: number;
  totalModules: number;
  quality: GraphicsQuality;
  paused: boolean;
}

interface ManagedMaterialEntry {
  material: THREE.Material;
  defaultBaseOpacity: number;
  solidDepthWrite: boolean;
  defaultDepthWrite: boolean;
}

interface ManagedModuleEntry {
  config: AnatomyModuleConfig | SceneModuleDefinition;
  group: THREE.Group | null;
  materials: ManagedMaterialEntry[];
  inactiveElapsed: number;
  lastActiveTimestamp: number;
  currentCombinedOpacity: number;
  builtQuality: GraphicsQuality | null;
  builtSex: AnatomySex | null;
}

export const LOD_RAYCAST_LAYERS: Record<ZoomScale, 1 | 2 | 3> = {
  macro: 1,
  meso: 2,
  micro: 3,
} as const;

export function getRaycastLayerForScale(scale: ZoomScale): 1 | 2 | 3 {
  return LOD_RAYCAST_LAYERS[scale];
}

function assignSubtreeScaleLayer(group: THREE.Group, scale: ZoomScale): void {
  const layer = getRaycastLayerForScale(scale);
  group.traverse((obj) => {
    obj.layers.enable(layer);
  });
}

const ACTIVATION_WEIGHT_THRESHOLD = 0.01;
const MIN_UPDATABLE_OPACITY = 0.01;
const INACTIVE_DISPOSAL_DELAY_SEC = 2.0;
const OPACITY_DAMP_LAMBDA = 12.0;

// Macro chest/thorax systems gently attenuated ahead of Heart Meso so the 4-chamber heart is never occluded
const CHEST_OCCLUDING_MACRO_SYSTEMS = new Set<SystemId>([
  'respiratory',
  'integumentary',
  'muscular',
  'skeletal',
  'circulatory',
]);

// Lightweight external store channel so PerformanceBadge reads live stats without touching gameStore
type TelemetryListener = () => void;

const telemetryListeners = new Set<TelemetryListener>();

const DEFAULT_TELEMETRY: PerformanceTelemetrySnapshot = {
  fps: 0,
  activeModules: 0,
  totalModules: 0,
  geometries: 0,
  drawCalls: 0,
  quality: 'medium',
  paused: false,
};

let telemetrySnapshot: PerformanceTelemetrySnapshot = { ...DEFAULT_TELEMETRY };

export function publishPerformanceTelemetry(
  next: PerformanceTelemetrySnapshot,
): void {
  if (
    telemetrySnapshot.fps === next.fps &&
    telemetrySnapshot.activeModules === next.activeModules &&
    telemetrySnapshot.totalModules === next.totalModules &&
    telemetrySnapshot.geometries === next.geometries &&
    telemetrySnapshot.drawCalls === next.drawCalls &&
    telemetrySnapshot.quality === next.quality &&
    telemetrySnapshot.paused === next.paused
  ) {
    return;
  }
  telemetrySnapshot = next;
  telemetryListeners.forEach((listener) => listener());
}

export function resetPerformanceTelemetry(): void {
  publishPerformanceTelemetry({ ...DEFAULT_TELEMETRY });
}

export function subscribePerformanceTelemetry(
  listener: TelemetryListener,
): () => void {
  telemetryListeners.add(listener);
  return () => {
    telemetryListeners.delete(listener);
  };
}

export function getPerformanceTelemetrySnapshot(): PerformanceTelemetrySnapshot {
  return telemetrySnapshot;
}

function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function collectManagedMaterials(group: THREE.Group): ManagedMaterialEntry[] {
  const seen = new Set<THREE.Material>();
  const entries: ManagedMaterialEntry[] = [];

  const registerMaterial = (material: THREE.Material) => {
    if (seen.has(material)) return;
    seen.add(material);

    const userData = (material.userData ??= {});
    const authoredBaseOpacity =
      typeof userData.lodBaseOpacity === 'number'
        ? clamp01(userData.lodBaseOpacity)
        : clamp01(material.opacity);
    const solidDepthWrite = userData.lodSolidDepthWrite === true;

    // Ensure transparent blending is enabled so LOD cross-fade & layer opacity work smoothly
    if (!material.transparent) {
      material.transparent = true;
      material.needsUpdate = true;
    }

    entries.push({
      material,
      defaultBaseOpacity: authoredBaseOpacity,
      solidDepthWrite,
      defaultDepthWrite: material.depthWrite,
    });
  };

  group.traverse((obj) => {
    const maybeRenderable = obj as THREE.Object3D & {
      material?: THREE.Material | THREE.Material[];
    };
    if (!maybeRenderable.material) return;

    if (Array.isArray(maybeRenderable.material)) {
      for (const mat of maybeRenderable.material) {
        if (mat) registerMaterial(mat);
      }
    } else {
      registerMaterial(maybeRenderable.material);
    }
  });

  return entries;
}

function applyOpacityToMaterials(
  materials: ManagedMaterialEntry[],
  combinedOpacity: number,
): void {
  const factor = clamp01(combinedOpacity);

  for (let i = 0; i < materials.length; i += 1) {
    const item = materials[i];
    const mat = item.material;
    const dynamicBase =
      typeof mat.userData?.lodBaseOpacity === 'number'
        ? clamp01(mat.userData.lodBaseOpacity)
        : item.defaultBaseOpacity;

    mat.opacity = clamp01(dynamicBase * factor);

    if (item.solidDepthWrite) {
      mat.depthWrite = factor > 0.85;
    } else {
      mat.depthWrite = item.defaultDepthWrite;
    }
  }
}

/**
 * Modular Vanilla Three.js LOD & GPU Memory Manager for BioPolis (Phase 34.5).
 * - True Lazy-Build for Meso & Micro Modules: never builds `meso` or `micro` modules at startup;
 *   instantiates them only on the first frame their scale weight > 0.01 AND they are the active target.
 * - Macro Lazy-Build: builds Macro modules only when `activeLayers[systemId].visible` is true
 *   (hidden Macro layers are lazy-built on first toggle-on).
 * - Freeze Static Transforms: invokes `freezeStaticTransforms()` on every newly built group
 *   to eliminate redundant per-frame matrix math on static meshes.
 * - Flat Mobile VRAM for Micro Views: keeps at most one most-recently-used inactive Micro module
 *   warm while in Micro scale, immediately disposes older inactive Micro modules via `disposeObject3D()`,
 *   and disposes all inactive Micro modules after leaving Micro scale for > 5 seconds.
 */
export class LODManager {
  private readonly scene: THREE.Scene;
  private readonly modules = new Map<string, ManagedModuleEntry>();
  private currentQuality: GraphicsQuality;
  private currentSex: AnatomySex;
  private activityTickCounter = 0;
  private microScaleInactiveSec = 0;
  private warmMicroModuleId: string | null = null;

  constructor(
    scene: THREE.Scene,
    initialQuality: GraphicsQuality = 'medium',
    initialSex: AnatomySex = 'male',
    autoLoadRegistry = false,
  ) {
    this.scene = scene;
    this.currentQuality = initialQuality;
    this.currentSex = initialSex;

    if (autoLoadRegistry) {
      this.registerRegistryModules(SCENE_MODULES);
    }
  }

  public registerRegistryModules(
    definitions: readonly (AnatomyModuleConfig | SceneModuleDefinition)[] = SCENE_MODULES,
  ): void {
    for (let i = 0; i < definitions.length; i += 1) {
      this.register(definitions[i]);
    }
  }

  public register(config: AnatomyModuleConfig | SceneModuleDefinition): void {
    const existing = this.modules.get(config.id);
    if (existing) {
      this.disposeEntry(existing);
    }

    this.modules.set(config.id, {
      config,
      group: null,
      materials: [],
      inactiveElapsed: 0,
      lastActiveTimestamp: 0,
      currentCombinedOpacity: 0,
      builtQuality: null,
      builtSex: null,
    });
  }

  public unregister(id: string): void {
    const entry = this.modules.get(id);
    if (!entry) return;
    this.disposeEntry(entry);
    this.modules.delete(id);
  }

  public getRegisteredCount(): number {
    return this.modules.size;
  }

  public getActiveModuleCount(): number {
    let active = 0;
    this.modules.forEach((entry) => {
      if (entry.group !== null && entry.group.visible) {
        active += 1;
      }
    });
    return active;
  }

  public getModuleGroup(id: string): THREE.Group | null {
    return this.modules.get(id)?.group ?? null;
  }

  /**
   * Returns only currently visible, active-scale module groups for fast raycasting.
   */
  public getVisibleActiveGroups(): THREE.Group[] {
    const activeGroups: THREE.Group[] = [];
    this.modules.forEach((entry) => {
      if (
        entry.group !== null &&
        entry.group.visible &&
        entry.currentCombinedOpacity > MIN_UPDATABLE_OPACITY
      ) {
        activeGroups.push(entry.group);
      }
    });
    return activeGroups;
  }

  /**
   * Returns only currently visible Macro-scale module groups for smart center-screen
   * zoom raycasting without interference from Meso/Micro overlays.
   */
  public getVisibleMacroGroups(): THREE.Group[] {
    const macroGroups: THREE.Group[] = [];
    this.modules.forEach((entry) => {
      if (
        entry.config.scale === 'macro' &&
        entry.group !== null &&
        entry.group.visible &&
        entry.currentCombinedOpacity > MIN_UPDATABLE_OPACITY
      ) {
        macroGroups.push(entry.group);
      }
    });
    return macroGroups;
  }

  /**
   * Synchronizes all registered modules with the current zoom level,
   * biological layer visibility/opacity, graphics quality, sex, active Micro ID, and animation clock.
   * Enforces True Lazy-Build, Strict Active-Only Updating, and Smart Context-Aware Meso/Micro Routing.
   */
  public update(
    zoomLevel: number,
    activeLayers: ActiveLayersMap,
    graphicsQuality: GraphicsQuality,
    sex: AnatomySex,
    dt: number,
    pulse: number,
    selectedAnatomyId: string | null = null,
    activeMicroId: string | null = null,
    options?: LODUpdateOptions,
  ): void {
    const weights = getScaleWeights(zoomLevel);
    const zoomScale = options?.zoomScale ?? deriveZoomScale(zoomLevel);
    const explicitMesoPreset = options?.explicitMesoPreset === true;
    const allowMicroTransition = options?.allowMicroTransition ?? true;
    const microFocusTarget = options?.microFocusTarget ?? null;

    // Phase 38.5 Heart Visibility Hotfix:
    // Guarantee Heart Meso cutaway visibility whenever in Meso range (`zoomScale === 'meso'` or
    // `weights.meso > 0.05`, smoothly fading down to `0.01`) AND either:
    //  1) the user explicitly tapped the «اندام / Meso» preset button, OR
    //  2) no non-cardiovascular organ is explicitly selected (`!selectedAnatomyId` or cardiovascular).
    // Only keep Macro visible through Meso range when actively pinch/wheel-zooming directly into
    // a specific non-cardiovascular organ (e.g., brain, stomach, kidneys, lungs) on the way to Micro.
    const selectedSystemId = resolveSystemIdFromAnatomy(selectedAnatomyId);
    const isCardioOrUnselected =
      !selectedAnatomyId ||
      selectedSystemId === null ||
      selectedSystemId === 'circulatory';
    const inMesoTransition =
      zoomScale === 'meso' ||
      weights.meso > 0.05 ||
      weights.meso > ACTIVATION_WEIGHT_THRESHOLD;
    const suppressMesoForNonCardioZoom =
      !explicitMesoPreset &&
      (!isCardioOrUnselected || options?.isZoomingIntoNonCardioOrgan === true);

    const shouldShowHeartMeso =
      activeLayers.circulatory.visible &&
      (explicitMesoPreset ||
        (inMesoTransition &&
          isCardioOrUnselected &&
          !suppressMesoForNonCardioZoom) ||
        (options?.allowHeartMeso === true && !suppressMesoForNonCardioZoom));

    // When the user explicitly taps the Meso button, guarantee an immediate visible cross-fade floor
    // so `heartMeso` builds and renders on frame 0 rather than waiting for camera glide to pass 0.33.
    const rawMesoWeight =
      explicitMesoPreset && zoomScale === 'meso'
        ? Math.max(weights.meso, 0.28)
        : zoomScale === 'meso' && shouldShowHeartMeso
          ? Math.max(weights.meso, 0.12)
          : weights.meso;

    const effectiveMicroWeight = allowMicroTransition
      ? zoomScale === 'micro'
        ? Math.max(weights.micro, 1)
        : weights.micro
      : 0;
    const effectiveMesoWeight = shouldShowHeartMeso
      ? clamp01(rawMesoWeight * (1 - effectiveMicroWeight))
      : 0;
    const effectiveMacroWeight = shouldShowHeartMeso
      ? clamp01(1 - effectiveMesoWeight - effectiveMicroWeight)
      : clamp01(1 - effectiveMicroWeight);

    const qualityChanged = graphicsQuality !== this.currentQuality;
    if (qualityChanged) {
      this.currentQuality = graphicsQuality;
    }

    const sexChanged = sex !== this.currentSex;
    if (sexChanged) {
      this.currentSex = sex;
    }

    const safeDt = Number.isFinite(dt) ? Math.min(Math.max(0, dt), 0.05) : 0;
    this.activityTickCounter += 1;

    // Resolve deterministic active Micro target ID so only the single active Micro view can lazy-build
    const resolvedMicroTargetId =
      activeMicroId ??
      resolveActiveMicroId(
        selectedAnatomyId,
        0,
        activeLayers,
        options?.fallbackSystemId,
      );

    if (effectiveMicroWeight > ACTIVATION_WEIGHT_THRESHOLD) {
      this.microScaleInactiveSec = 0;
    } else {
      this.microScaleInactiveSec += safeDt;
    }

    this.modules.forEach((entry) => {
      const { config } = entry;
      let scaleWeight =
        config.scale === 'macro'
          ? effectiveMacroWeight
          : config.scale === 'meso'
            ? effectiveMesoWeight
            : effectiveMicroWeight;

      // Gently fade Macro lungs, ribcage, chest muscles, skin, and Macro heart ahead of the
      // 4-chamber Meso Heart cutaway so the heart is never occluded during cross-fade.
      if (
        config.scale === 'macro' &&
        shouldShowHeartMeso &&
        effectiveMesoWeight > 0.05 &&
        CHEST_OCCLUDING_MACRO_SYSTEMS.has(config.systemId)
      ) {
        scaleWeight = clamp01(Math.pow(scaleWeight, 1.75));
      }

      const layer = activeLayers[config.systemId];
      const isLayerVisible = layer ? layer.visible : true;
      const layerOpacity = layer ? clamp01(layer.opacity) : 1;
      const dependsOnSex = config.dependsOnSex !== false;

      // True Lazy-Build & Active Target Check:
      // - Macro: active when layer is visible and effective macro weight > 0.01
      // - Meso: active whenever shouldShowHeartMeso is true, layer is visible, and meso weight > 0.01
      // - Micro: active ONLY when allowMicroTransition is true, micro weight > 0.01,
      //          config.id === resolvedMicroTargetId, AND layer is visible
      const isActiveScaleTarget =
        config.scale === 'micro'
          ? allowMicroTransition && config.id === resolvedMicroTargetId
          : config.scale === 'meso'
            ? shouldShowHeartMeso
            : true;

      const targetCombinedOpacity =
        isActiveScaleTarget && isLayerVisible
          ? clamp01(scaleWeight * layerOpacity)
          : 0;

      const shouldBeActive =
        isActiveScaleTarget &&
        isLayerVisible &&
        scaleWeight > ACTIVATION_WEIGHT_THRESHOLD &&
        layerOpacity > MIN_UPDATABLE_OPACITY &&
        targetCombinedOpacity > MIN_UPDATABLE_OPACITY;

      if (shouldBeActive) {
        entry.inactiveElapsed = 0;
        entry.lastActiveTimestamp = this.activityTickCounter;

        if (config.scale === 'micro') {
          this.warmMicroModuleId = config.id;
        }

        const needsQualityRebuild = entry.builtQuality !== graphicsQuality;
        const needsSexRebuild = dependsOnSex && entry.builtSex !== sex;
        const needsBuild =
          entry.group === null || needsQualityRebuild || needsSexRebuild;

        if (needsBuild) {
          if (entry.group !== null) {
            this.disposeEntry(entry);
          }

          const nextGroup = config.build(graphicsQuality, sex);
          assignSubtreeScaleLayer(nextGroup, config.scale);
          if (config.scale === 'micro' && microFocusTarget) {
            nextGroup.position.copy(microFocusTarget);
          }
          freezeStaticTransforms(nextGroup);
          entry.group = nextGroup;
          entry.builtQuality = graphicsQuality;
          entry.builtSex = sex;
          entry.materials = collectManagedMaterials(nextGroup);
          entry.currentCombinedOpacity = targetCombinedOpacity;
          this.scene.add(nextGroup);
        }

        if (entry.group !== null) {
          entry.group.visible = true;

          // Keep active Micro scene anchored seamlessly at the zoomed organ's world target
          if (config.scale === 'micro' && microFocusTarget) {
            entry.group.position.copy(microFocusTarget);
          }

          // Smoothly damp combined opacity (snap immediately if dt === 0, e.g. paused update)
          entry.currentCombinedOpacity =
            safeDt > 0
              ? THREE.MathUtils.damp(
                  entry.currentCombinedOpacity,
                  targetCombinedOpacity,
                  OPACITY_DAMP_LAMBDA,
                  safeDt,
                )
              : targetCombinedOpacity;

          // Strictly run update() only when visible, opacity > 0.01, and scaleWeight > 0
          if (
            config.update &&
            entry.group.visible &&
            entry.currentCombinedOpacity > MIN_UPDATABLE_OPACITY &&
            scaleWeight > 0
          ) {
            config.update(entry.group, safeDt, pulse, selectedAnatomyId);
          }

          applyOpacityToMaterials(entry.materials, entry.currentCombinedOpacity);
        }
      } else if (entry.group !== null) {
        // Hide immediately and pause update() / InstancedMesh loops when hidden or inactive
        entry.group.visible = false;
        entry.currentCombinedOpacity = 0;
        applyOpacityToMaterials(entry.materials, 0);

        const staleForCurrentSettings =
          (qualityChanged && entry.builtQuality !== graphicsQuality) ||
          (sexChanged && dependsOnSex && entry.builtSex !== sex);

        if (graphicsQuality === 'low' || staleForCurrentSettings) {
          this.disposeEntry(entry);
        } else if (config.scale === 'micro') {
          // Immediately dispose inactive Micro stages via disposeObject3D to guarantee zero WebGL leaks
          this.disposeEntry(entry);
        } else {
          entry.inactiveElapsed += safeDt;
          if (entry.inactiveElapsed > INACTIVE_DISPOSAL_DELAY_SEC) {
            this.disposeEntry(entry);
          }
        }
      }
    });

    // Enforce single-warm-inactive-micro-module cap when switching between Micro modules:
    // If a new Micro module became active, find the single most recently used inactive Micro module
    // and dispose any older inactive Micro modules immediately.
    if (weights.micro > ACTIVATION_WEIGHT_THRESHOLD) {
      let newestInactiveMicro: ManagedModuleEntry | null = null;
      this.modules.forEach((entry) => {
        if (
          entry.config.scale === 'micro' &&
          entry.group !== null &&
          !entry.group.visible
        ) {
          if (
            newestInactiveMicro === null ||
            entry.lastActiveTimestamp > newestInactiveMicro.lastActiveTimestamp
          ) {
            newestInactiveMicro = entry;
          }
        }
      });

      this.modules.forEach((entry) => {
        if (
          entry.config.scale === 'micro' &&
          entry.group !== null &&
          !entry.group.visible &&
          entry !== newestInactiveMicro
        ) {
          this.disposeEntry(entry);
        }
      });
    }
  }

  /**
   * Returns live LOD module count alongside Three.js WebGLRenderer memory/render metrics.
   */
  public getStats(renderer: THREE.WebGLRenderer): LODStats {
    let activeModules = 0;
    this.modules.forEach((entry) => {
      if (entry.group !== null && entry.group.visible) {
        activeModules += 1;
      }
    });

    return {
      activeModules,
      geometries: renderer.info.memory.geometries,
      drawCalls: renderer.info.render.calls,
    };
  }

  /**
   * Immediately disposes all instantiated 3D groups using `disposeObject3D()` without clearing
   * module registrations (useful for full quality/sex rebuilds or WebGL context recovery).
   */
  public releaseAllAllocatedGroups(): void {
    this.modules.forEach((entry) => {
      this.disposeEntry(entry);
    });
    this.warmMicroModuleId = null;
  }

  /**
   * Immediately removes and disposes every instantiated module group via `disposeObject3D()`
   * and clears the registry. Invoked on scene unmount or full rebuild so VRAM never leaks.
   */
  public disposeAll(): void {
    this.modules.forEach((entry) => {
      this.disposeEntry(entry);
    });
    this.modules.clear();
    this.warmMicroModuleId = null;
  }

  private disposeEntry(entry: ManagedModuleEntry): void {
    if (entry.group === null) return;
    if (this.warmMicroModuleId === entry.config.id) {
      this.warmMicroModuleId = null;
    }
    this.scene.remove(entry.group);
    disposeObject3D(entry.group);
    entry.group = null;
    entry.materials = [];
    entry.inactiveElapsed = 0;
    entry.currentCombinedOpacity = 0;
    entry.builtQuality = null;
    entry.builtSex = null;
  }
}
