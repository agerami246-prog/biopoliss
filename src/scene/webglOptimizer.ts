import * as THREE from 'three';

export type GraphicsQualityTier = 'low' | 'medium' | 'high';
export type FrameRateCap = 60 | 30;

export interface AdaptivePerformanceStep {
  readonly adaptiveScale: number;
  readonly instanceBudget: number;
}

export interface GovernorFrameResult {
  shouldRender: boolean;
  dt: number;
  fps: number;
  adaptiveScale: number;
  instanceBudget: number;
  tierChanged: boolean;
}

const TEXTURE_SLOT_KEYS = [
  'map',
  'bumpMap',
  'normalMap',
  'roughnessMap',
  'metalnessMap',
  'emissiveMap',
  'alphaMap',
  'aoMap',
  'displacementMap',
  'envMap',
  'lightMap',
  'specularMap',
  'clearcoatMap',
  'clearcoatNormalMap',
  'clearcoatRoughnessMap',
  'transmissionMap',
  'thicknessMap',
  'sheenColorMap',
  'sheenRoughnessMap',
] as const;

const ADAPTIVE_TIERS: readonly AdaptivePerformanceStep[] = [
  { adaptiveScale: 1.0, instanceBudget: 1.0 },
  { adaptiveScale: 0.85, instanceBudget: 0.75 },
  { adaptiveScale: 0.72, instanceBudget: 0.55 },
] as const;

const MAX_SIMULATION_DT_SEC = 0.05;
const ROLLING_WINDOW_TARGET_SEC = 2.0;
const ROLLING_BUFFER_CAPACITY = 160;
const STEP_DOWN_HOLD_SEC = 2.5;
const STEP_UP_HOLD_SEC = 5.0;
const FPS_LOW_THRESHOLD_60 = 38;
const FPS_HIGH_THRESHOLD_60 = 54;
const FPS_LOW_THRESHOLD_30 = 22;
const FPS_HIGH_THRESHOLD_30 = 27.5;
const FRAME_PACE_VSYNC_TOLERANCE_SEC = 0.002;

type RenderableNode = THREE.Object3D & {
  geometry?: THREE.BufferGeometry;
  material?: THREE.Material | THREE.Material[];
};

function isDisposableTexture(value: unknown): value is THREE.Texture {
  return (
    value !== null &&
    typeof value === 'object' &&
    'isTexture' in value &&
    (value as { isTexture?: unknown }).isTexture === true &&
    typeof (value as { dispose?: unknown }).dispose === 'function'
  );
}

function collectMaterialTextures(
  material: THREE.Material,
  textures: Set<THREE.Texture>,
): void {
  const record = material as unknown as Record<string, unknown>;

  for (let i = 0; i < TEXTURE_SLOT_KEYS.length; i += 1) {
    const candidate = record[TEXTURE_SLOT_KEYS[i]];
    if (isDisposableTexture(candidate)) {
      textures.add(candidate);
    }
  }

  // Also inspect ShaderMaterial / RawShaderMaterial uniforms for procedural textures
  const uniforms = record.uniforms;
  if (uniforms && typeof uniforms === 'object') {
    const uniformMap = uniforms as Record<string, { value?: unknown } | undefined>;
    const keys = Object.keys(uniformMap);
    for (let i = 0; i < keys.length; i += 1) {
      const val = uniformMap[keys[i]]?.value;
      if (isDisposableTexture(val)) {
        textures.add(val);
      } else if (Array.isArray(val)) {
        for (let j = 0; j < val.length; j += 1) {
          if (isDisposableTexture(val[j])) {
            textures.add(val[j]);
          }
        }
      }
    }
  }
}

/**
 * Recursively traverses a Three.js Object3D hierarchy and cleanly calls `.dispose()`
 * on every unique BufferGeometry, Material (single or array), attached Texture
 * (`map`, `bumpMap`, `normalMap`, `roughnessMap`, `metalnessMap`, `emissiveMap`,
 * `alphaMap`, etc.), and InstancedMesh buffer to eliminate GPU VRAM leaks on
 * sex/quality switches and scene unmounts.
 */
export function disposeObject3D(
  root: THREE.Object3D | null | undefined,
): void {
  if (!root) return;

  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  const instancedMeshes: THREE.InstancedMesh[] = [];

  root.traverse((node) => {
    const renderable = node as RenderableNode;

    if ((node as THREE.InstancedMesh).isInstancedMesh) {
      instancedMeshes.push(node as THREE.InstancedMesh);
    }

    if (
      renderable.geometry &&
      typeof renderable.geometry.dispose === 'function'
    ) {
      geometries.add(renderable.geometry);
    }

    if (renderable.material) {
      if (Array.isArray(renderable.material)) {
        for (let i = 0; i < renderable.material.length; i += 1) {
          const mat = renderable.material[i];
          if (mat) {
            materials.add(mat);
            collectMaterialTextures(mat, textures);
          }
        }
      } else {
        materials.add(renderable.material);
        collectMaterialTextures(renderable.material, textures);
      }
    }
  });

  textures.forEach((texture) => {
    texture.dispose();
  });

  materials.forEach((material) => {
    material.dispose();
  });

  for (let i = 0; i < instancedMeshes.length; i += 1) {
    if (typeof instancedMeshes[i].dispose === 'function') {
      instancedMeshes[i].dispose();
    }
  }

  geometries.forEach((geometry) => {
    geometry.dispose();
  });

  root.clear();
}

/**
 * Computes a mobile-safe capped device pixel ratio for the active graphics quality
 * (`low <= 1.0`, `medium <= 1.5`, `high <= 2.0`), smoothly scaled by `adaptiveScale`
 * (typically `0.72` to `1.0`).
 */
export function getOptimalPixelRatio(
  quality: GraphicsQualityTier,
  adaptiveScale = 1,
): number {
  const qualityCap = quality === 'low' ? 1.0 : quality === 'medium' ? 1.5 : 2.0;
  const deviceDpr =
    typeof window !== 'undefined' &&
    typeof window.devicePixelRatio === 'number' &&
    Number.isFinite(window.devicePixelRatio) &&
    window.devicePixelRatio > 0
      ? window.devicePixelRatio
      : 1;

  const clampedScale = Number.isFinite(adaptiveScale)
    ? Math.min(1.0, Math.max(0.72, adaptiveScale))
    : 1.0;

  const scaled = Math.min(deviceDpr, qualityCap) * clampedScale;
  const floored = Math.max(0.72, Math.min(qualityCap, scaled));
  return Math.round(floored * 100) / 100;
}

/**
 * Traverses `InstancedMesh` nodes under `root`, caches each mesh's original max
 * instance count once in `mesh.userData.baseInstanceCount`, and smoothly clamps
 * `mesh.count` proportionally to `budgetRatio` without reallocating buffers.
 */
export function applyAdaptiveInstanceBudget(
  root: THREE.Object3D | null | undefined,
  budgetRatio: number,
): void {
  if (!root) return;

  const clampedRatio = Number.isFinite(budgetRatio)
    ? Math.min(1.0, Math.max(0.25, budgetRatio))
    : 1.0;

  root.traverse((node) => {
    if (!(node as THREE.InstancedMesh).isInstancedMesh) return;

    const mesh = node as THREE.InstancedMesh;
    const userData = (mesh.userData ??= {});

    let baseCount: number;
    if (
      typeof userData.baseInstanceCount === 'number' &&
      Number.isFinite(userData.baseInstanceCount) &&
      userData.baseInstanceCount >= 0
    ) {
      baseCount = userData.baseInstanceCount;
    } else {
      baseCount = mesh.count;
      userData.baseInstanceCount = baseCount;
    }

    if (baseCount <= 0) return;

    const minSafeCount = Math.min(baseCount, 8);
    const targetCount = Math.min(
      baseCount,
      Math.max(minSafeCount, Math.round(baseCount * clampedRatio)),
    );

    if (mesh.count !== targetCount) {
      mesh.count = targetCount;
    }
  });
}

export interface PerformanceGovernorOptions {
  fpsCap?: FrameRateCap;
  autoOptimizeMobile?: boolean;
  isSoftwareGl?: boolean;
}

/**
 * Zero-allocation runtime frame-pacing & adaptive performance governor for mobile WebGL.
 * - Tracks a ~2-second rolling window of frame deltas using a pre-allocated ring buffer.
 * - Automatically steps down DPR (`1.0 -> 0.85 -> 0.72`) and InstancedMesh density
 *   (`1.0 -> 0.75 -> 0.55`) when sustained FPS dips below 38 FPS for > 2.5s, and
 *   gently recovers toward `1.0` after > 5.0s comfortably above 54 FPS.
 * - Supports clean `60` / `30` FPS soft pacing with `dt <= 0.05` clamping.
 */
export class PerformanceGovernor {
  private fpsCap: FrameRateCap;
  private autoOptimizeMobile: boolean;
  private readonly isSoftwareGl: boolean;

  private tierIndex = 0;
  private lastNowMs: number | null = null;
  private lastRenderedNowMs: number | null = null;
  private paceAccumulatorSec = 0;

  private readonly deltaRing = new Float32Array(ROLLING_BUFFER_CAPACITY);
  private ringHead = 0;
  private ringCount = 0;
  private ringSumSec = 0;

  private rollingFps = 60;
  private lowFpsHoldSec = 0;
  private highFpsHoldSec = 0;

  private readonly frameResult: GovernorFrameResult = {
    shouldRender: true,
    dt: 1 / 60,
    fps: 60,
    adaptiveScale: 1.0,
    instanceBudget: 1.0,
    tierChanged: false,
  };

  constructor(options: PerformanceGovernorOptions = {}) {
    this.fpsCap = options.fpsCap === 30 ? 30 : 60;
    this.autoOptimizeMobile = options.autoOptimizeMobile !== false;
    this.isSoftwareGl = options.isSoftwareGl === true;
    this.rollingFps = this.fpsCap;
  }

  public setFpsCap(cap: FrameRateCap): void {
    const normalized: FrameRateCap = cap === 30 ? 30 : 60;
    if (this.fpsCap === normalized) return;
    this.fpsCap = normalized;
    this.paceAccumulatorSec = 0;
    this.resetWindow();
    this.rollingFps = normalized;
  }

  public getFpsCap(): FrameRateCap {
    return this.fpsCap;
  }

  /**
   * Enables or disables automatic mobile scaling. Returns `true` if disabling
   * restored the adaptive tier back to full quality (`1.0`).
   */
  public setAutoOptimize(enabled: boolean): boolean {
    if (this.autoOptimizeMobile === enabled) return false;
    this.autoOptimizeMobile = enabled;
    this.lowFpsHoldSec = 0;
    this.highFpsHoldSec = 0;

    if (!enabled && this.tierIndex !== 0) {
      this.tierIndex = 0;
      this.resetWindow();
      return true;
    }

    this.resetWindow();
    return false;
  }

  public isAutoOptimizeEnabled(): boolean {
    return this.autoOptimizeMobile;
  }

  public getAdaptiveScale(): number {
    return ADAPTIVE_TIERS[this.tierIndex].adaptiveScale;
  }

  public getInstanceBudget(): number {
    return ADAPTIVE_TIERS[this.tierIndex].instanceBudget;
  }

  public getRollingFps(): number {
    return this.rollingFps;
  }

  public getTierIndex(): number {
    return this.tierIndex;
  }

  /**
   * Resets delta timestamps and rolling metrics (e.g. on pause, tab hide/resume,
   * quality change, or WebGL context loss/restore).
   */
  public reset(resetTier = false): void {
    this.lastNowMs = null;
    this.lastRenderedNowMs = null;
    this.paceAccumulatorSec = 0;
    this.resetWindow();
    if (resetTier) {
      this.tierIndex = 0;
    }
  }

  /**
   * Evaluates frame-rate pacing and rolling adaptive performance for the current
   * animation timestamp. Reuses a single internal result object (zero allocations).
   */
  public beginFrame(nowMs: number): GovernorFrameResult {
    const res = this.frameResult;
    res.tierChanged = false;

    if (this.lastNowMs === null) {
      this.lastNowMs = nowMs;
      this.lastRenderedNowMs = nowMs;
      this.paceAccumulatorSec = 0;
      const tier = ADAPTIVE_TIERS[this.tierIndex];
      res.shouldRender = true;
      res.dt = Math.min(1 / this.fpsCap, MAX_SIMULATION_DT_SEC);
      res.fps = this.rollingFps;
      res.adaptiveScale = tier.adaptiveScale;
      res.instanceBudget = tier.instanceBudget;
      return res;
    }

    let rawDeltaSec = (nowMs - this.lastNowMs) / 1000;
    this.lastNowMs = nowMs;

    if (!Number.isFinite(rawDeltaSec) || rawDeltaSec < 0) {
      rawDeltaSec = 1 / this.fpsCap;
    } else if (rawDeltaSec > 0.5) {
      // Guard against long background/resume pauses
      rawDeltaSec = 1 / this.fpsCap;
      this.paceAccumulatorSec = 0;
    }

    let simulationDt: number;
    if (this.fpsCap === 30) {
      const targetIntervalSec = 1 / 30;
      this.paceAccumulatorSec += rawDeltaSec;
      if (this.paceAccumulatorSec < targetIntervalSec - FRAME_PACE_VSYNC_TOLERANCE_SEC) {
        const tier = ADAPTIVE_TIERS[this.tierIndex];
        res.shouldRender = false;
        res.dt = 0;
        res.fps = this.rollingFps;
        res.adaptiveScale = tier.adaptiveScale;
        res.instanceBudget = tier.instanceBudget;
        return res;
      }
      simulationDt = Math.min(this.paceAccumulatorSec, MAX_SIMULATION_DT_SEC);
      this.paceAccumulatorSec = 0;
    } else {
      this.paceAccumulatorSec = 0;
      simulationDt = Math.min(rawDeltaSec, MAX_SIMULATION_DT_SEC);
    }

    const renderedDeltaSec =
      this.lastRenderedNowMs === null
        ? simulationDt
        : Math.min(Math.max((nowMs - this.lastRenderedNowMs) / 1000, 0.001), 0.25);
    this.lastRenderedNowMs = nowMs;

    this.pushRollingDelta(renderedDeltaSec);

    if (this.autoOptimizeMobile && !this.isSoftwareGl) {
      res.tierChanged = this.evaluateAdaptiveStep(renderedDeltaSec);
    }

    const tier = ADAPTIVE_TIERS[this.tierIndex];
    res.shouldRender = true;
    res.dt = simulationDt;
    res.fps = this.rollingFps;
    res.adaptiveScale = tier.adaptiveScale;
    res.instanceBudget = tier.instanceBudget;
    return res;
  }

  private resetWindow(): void {
    this.ringHead = 0;
    this.ringCount = 0;
    this.ringSumSec = 0;
    this.lowFpsHoldSec = 0;
    this.highFpsHoldSec = 0;
  }

  private pushRollingDelta(deltaSec: number): void {
    if (this.ringCount === ROLLING_BUFFER_CAPACITY) {
      const oldest = this.deltaRing[this.ringHead];
      this.ringSumSec -= oldest;
      this.deltaRing[this.ringHead] = deltaSec;
      this.ringHead = (this.ringHead + 1) % ROLLING_BUFFER_CAPACITY;
      this.ringSumSec += deltaSec;
    } else {
      const insertIdx =
        (this.ringHead + this.ringCount) % ROLLING_BUFFER_CAPACITY;
      this.deltaRing[insertIdx] = deltaSec;
      this.ringCount += 1;
      this.ringSumSec += deltaSec;
    }

    // Trim oldest samples beyond the ~2 second rolling window
    while (this.ringCount > 1) {
      const oldest = this.deltaRing[this.ringHead];
      if (this.ringSumSec - oldest < ROLLING_WINDOW_TARGET_SEC) {
        break;
      }
      this.ringSumSec -= oldest;
      this.ringHead = (this.ringHead + 1) % ROLLING_BUFFER_CAPACITY;
      this.ringCount -= 1;
    }

    if (this.ringSumSec > 0.0001) {
      this.rollingFps = this.ringCount / this.ringSumSec;
    }
  }

  private evaluateAdaptiveStep(deltaSec: number): boolean {
    // Wait until the rolling window has accumulated at least 1.0s of real frames
    if (this.ringSumSec < 1.0) {
      return false;
    }

    const lowThreshold =
      this.fpsCap === 30 ? FPS_LOW_THRESHOLD_30 : FPS_LOW_THRESHOLD_60;
    const highThreshold =
      this.fpsCap === 30 ? FPS_HIGH_THRESHOLD_30 : FPS_HIGH_THRESHOLD_60;

    if (this.rollingFps < lowThreshold) {
      this.lowFpsHoldSec += deltaSec;
      this.highFpsHoldSec = 0;

      if (
        this.lowFpsHoldSec >= STEP_DOWN_HOLD_SEC &&
        this.tierIndex < ADAPTIVE_TIERS.length - 1
      ) {
        this.tierIndex += 1;
        this.resetWindow();
        return true;
      }
    } else if (this.rollingFps > highThreshold) {
      this.highFpsHoldSec += deltaSec;
      this.lowFpsHoldSec = Math.max(0, this.lowFpsHoldSec - deltaSec * 0.5);

      if (this.highFpsHoldSec >= STEP_UP_HOLD_SEC && this.tierIndex > 0) {
        this.tierIndex -= 1;
        this.resetWindow();
        return true;
      }
    } else {
      this.lowFpsHoldSec = Math.max(0, this.lowFpsHoldSec - deltaSec * 0.5);
      this.highFpsHoldSec = Math.max(0, this.highFpsHoldSec - deltaSec * 0.5);
    }

    return false;
  }
}
