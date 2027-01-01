import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  type AbcdeMissionSnapshot,
  type CprAedMissionSnapshot,
  type ActiveGameMode,
  type ActiveHeroMission,
  type ActiveLayersMap,
  type AnatomySex,
  type BossFightSnapshot,
  type BossId,
  type CameraFocusRequest,
  type CodeRedActionId,
  type CodeRedPerspective,
  type FpsCap,
  type GraphicsQuality,
  type HeroType,
  type ImmuneMissionSnapshot,
  type OxygenMissionSnapshot,
  type PlateletMissionSnapshot,
  type WaveDefenseSnapshot,
  gameStore,
  useGameStore,
} from '../core/gameStore';
import {
  buildCellularHeroScene,
  disposeCellularHeroScene,
  syncCellularHeroMission,
  updateCellularHeroScene,
} from '../gameplay/cellularHeroScene';
import {
  heroInputState,
  resetHeroArenaRuntimeStats,
  resetHeroInputState,
} from '../gameplay/heroTypes';
import { bioAudioEngine } from '../core/bioAudio';
import { physiologyEngine } from '../core/physiology';
import { getAnatomyById } from '../data/anatomyDB';
import {
  LOD_RAYCAST_LAYERS,
  LODManager,
  getRaycastLayerForScale,
  publishPerformanceTelemetry,
  resetPerformanceTelemetry,
} from './LODManager';
import { SCRATCH_COLOR, SCRATCH_VEC3 } from './memoryUtils';
import {
  CIRCULATORY_MICRO_ANATOMY_IDS,
  ENDOCRINE_MICRO_ANATOMY_IDS,
  LIVER_MICRO_ANATOMY_IDS,
  LYMPH_MICRO_ANATOMY_IDS,
  MUSCLE_MICRO_ANATOMY_IDS,
  type MicroSceneMode,
  NERVOUS_MICRO_ANATOMY_IDS,
  REPRODUCTIVE_MICRO_ANATOMY_IDS,
  RESPIRATORY_MICRO_ANATOMY_IDS,
  SCENE_MODULES,
  SKELETAL_MICRO_ANATOMY_IDS,
  SKIN_MICRO_ANATOMY_IDS,
  type SystemId,
  getMicroPrimaryAnatomyId,
  isMicroCellularAnatomyId,
  resolveActiveMicroId,
  resolveActiveMicroScene,
  resolveMicroIdForSystem,
  resolveSystemIdFromAnatomy,
} from './systemRegistry';
import {
  PerformanceGovernor,
  applyAdaptiveInstanceBudget,
  disposeObject3D,
  getOptimalPixelRatio,
} from './webglOptimizer';
import {
  SCALE_DISTANCE_BOUNDS,
  TOUCH_TAP_MAX_DISTANCE_PX,
  ZoomController,
  clampDt,
  evaluateTouchTap,
} from './ZoomController';
import { resetCutawayRevisionCache } from '../gameplay/anatomyCutaway';
import { applyBioPolisV2SceneEffects } from '../gameplay/bioVisualJuice';
import { v2ExpansionStore } from '../gameplay/v2ExpansionStore';
import { publishTouchDebugScene } from '../ui/TouchDebugBadge';

export {
  CIRCULATORY_MICRO_ANATOMY_IDS,
  ENDOCRINE_MICRO_ANATOMY_IDS,
  LIVER_MICRO_ANATOMY_IDS,
  LYMPH_MICRO_ANATOMY_IDS,
  MUSCLE_MICRO_ANATOMY_IDS,
  type MicroSceneMode,
  NERVOUS_MICRO_ANATOMY_IDS,
  REPRODUCTIVE_MICRO_ANATOMY_IDS,
  RESPIRATORY_MICRO_ANATOMY_IDS,
  SKELETAL_MICRO_ANATOMY_IDS,
  SKIN_MICRO_ANATOMY_IDS,
  resolveActiveMicroId,
  resolveActiveMicroScene,
};

/**
 * Heart-related anatomy IDs that should display the 4-chamber Heart Meso Cutaway (`heartMeso`)
 * when entering Organ / Meso (`zoomScale === 'meso'`) mode.
 * Any other selected organ (e.g. skull, brain, liver, lungs, stomach, kidneys, etc.) isolates
 * that selected organ's 3D Macro geometry instead of forcing the heart.
 */
export const HEART_MESO_ANATOMY_IDS: ReadonlySet<string> = new Set<string>([
  'heart',
  'left_ventricle',
  'right_ventricle',
  'left_atrium',
  'right_atrium',
  'aortic_valve',
  'mitral_valve',
  'heart_valves',
  'aorta',
  'aortic_arch',
  'coronary_arteries',
  'coronary_blockage',
]);

export function isHeartMesoAnatomyId(
  anatomyId: string | null | undefined,
): boolean {
  return !anatomyId || HEART_MESO_ANATOMY_IDS.has(anatomyId);
}

const BACKGROUND_HEX = 0x050a14;
const TAP_MAX_DISTANCE_PX = TOUCH_TAP_MAX_DISTANCE_PX;
const MIN_CLICKABLE_OPACITY = 0.15;

// Pre-allocated color constants to keep render loop allocation-free
const MALE_RIM_COLOR = new THREE.Color('#10b981');
const FEMALE_RIM_COLOR = new THREE.Color('#a855f7');

const MACRO_TARGET_POS = new THREE.Vector3(0, 1.06, 0);
const CHEST_FOCUS_POS = new THREE.Vector3(0, 1.25, 0.02);
const MALE_HEART_FOCUS_POS = new THREE.Vector3(0.062, 1.262, 0.024);
const FEMALE_HEART_FOCUS_POS = new THREE.Vector3(0.056, 1.222, 0.02);

function getHeartFocusPos(sex: AnatomySex): THREE.Vector3 {
  return sex === 'female' ? FEMALE_HEART_FOCUS_POS : MALE_HEART_FOCUS_POS;
}

// Smart Context-Aware Zoom constants & pre-allocated scratch helpers (zero per-frame GC)
const CENTER_RAYCAST_THRESHOLD_ZOOM = 0.24;
const MESO_ENTRY_SAMPLE_ZOOM = 0.33;
const AIM_LOCK_ZOOM = 0.37;
const AIM_RESET_ZOOM = 0.21;
const CENTER_RAYCAST_MIN_INTERVAL_MS = 110;
const SMART_TARGET_DAMP_LAMBDA = 7.5;

const _centerNdc = new THREE.Vector2(0, 0);
const _preZoomTarget = new THREE.Vector3();
const _undoZoomDelta = new THREE.Vector3();
const _desiredSmartTarget = new THREE.Vector3();
const _smartTargetDelta = new THREE.Vector3();
const _resolvedFocusTarget = new THREE.Vector3();
const _mesoIsoCenter = new THREE.Vector3();
const _mesoIsoSize = new THREE.Vector3();

// Phase 55: Pre-allocated scratch helpers for Atlas 3D camera fly-to (zero per-frame allocations)
const ATLAS_FLY_DAMP_LAMBDA = 6.5;
const _flyBox = new THREE.Box3();
const _flyObjBox = new THREE.Box3();
const _flyCenter = new THREE.Vector3();
const _flySize = new THREE.Vector3();
const _flyDesiredTarget = new THREE.Vector3();
const _flyDesiredCamPos = new THREE.Vector3();
const _flyViewDir = new THREE.Vector3();

// Pre-allocated scratch ActiveLayersMap to avoid per-frame object allocations during Organ/Micro isolation
const _scratchLayersMap: ActiveLayersMap = {
  skeletal: { visible: true, opacity: 1 },
  muscular: { visible: true, opacity: 1 },
  nervous: { visible: true, opacity: 1 },
  circulatory: { visible: true, opacity: 1 },
  respiratory: { visible: true, opacity: 1 },
  digestive: { visible: true, opacity: 1 },
  urinary: { visible: true, opacity: 1 },
  immune: { visible: true, opacity: 1 },
  endocrine: { visible: true, opacity: 1 },
  reproductive: { visible: true, opacity: 1 },
  integumentary: { visible: true, opacity: 1 },
};

const ALL_SYSTEM_KEYS: readonly SystemId[] = [
  'skeletal',
  'muscular',
  'nervous',
  'circulatory',
  'respiratory',
  'digestive',
  'urinary',
  'immune',
  'endocrine',
  'reproductive',
  'integumentary',
];

function buildEffectiveLayersMap(
  baseLayers: ActiveLayersMap,
  isolatedSystemId: SystemId | null,
  forcedVisibleSystemId: SystemId | null,
): ActiveLayersMap {
  for (let i = 0; i < ALL_SYSTEM_KEYS.length; i += 1) {
    const sysId = ALL_SYSTEM_KEYS[i];
    const src = baseLayers[sysId];
    const dst = _scratchLayersMap[sysId];
    if (isolatedSystemId !== null) {
      const isMatch = sysId === isolatedSystemId;
      dst.visible = isMatch;
      dst.opacity = isMatch ? 1 : 0;
    } else if (forcedVisibleSystemId !== null && sysId === forcedVisibleSystemId) {
      dst.visible = true;
      dst.opacity = Math.max(src.opacity, 0.95);
    } else {
      dst.visible = src.visible;
      dst.opacity = src.opacity;
    }
  }
  return _scratchLayersMap;
}

// Anatomical world-space anchor fallbacks for all 11 systems when an entry is a systemic concept/hormone
const SYSTEM_FOCUS_ANCHORS: Record<SystemId, THREE.Vector3> = {
  circulatory: CHEST_FOCUS_POS,
  respiratory: new THREE.Vector3(0, 1.29, 0.02),
  nervous: new THREE.Vector3(0, 1.65, 0.01),
  digestive: new THREE.Vector3(0, 1.03, 0.04),
  urinary: new THREE.Vector3(0, 1.02, -0.02),
  integumentary: new THREE.Vector3(0, 1.18, 0.06),
  skeletal: new THREE.Vector3(0, 1.15, 0.0),
  muscular: new THREE.Vector3(0, 1.18, 0.04),
  immune: new THREE.Vector3(0, 1.24, 0.03),
  endocrine: new THREE.Vector3(0, 1.38, 0.03),
  reproductive: new THREE.Vector3(0, 0.86, 0.03),
};

// Maps systemic hormones/pathologies/micro-cells to their anatomical Macro host mesh ID when isolating or computing bounding boxes
const MACRO_ANATOMY_MESH_ALIASES: Record<string, string> = {
  adrenaline_hormone: 'adrenal_glands',
  insulin_hormone: 'pancreas',
  thyroid_hormone: 'thyroid',
  testosterone_hormone: 'male_gonads',
  estrogen_hormone: 'ovaries',
  progesterone_hormone: 'ovaries',
  osteoporosis: 'spine',
  osteocyte: 'skull',
  osteon: 'skull',
  bone: 'skull',
  osteoblast: 'spine',
  fracture: 'lower_limbs',
  femur: 'lower_limbs',
  muscle_fatigue: 'quadriceps',
  sarcomere: 'pectorals',
  myofibril: 'pectorals',
  lactic_acid: 'quadriceps',
  smoke_tar: 'lungs',
  asthma_bronchospasm: 'bronchi',
  bronchodilator_o2: 'lungs',
  cerebral_ischemia: 'brain',
  neural_stress: 'brain',
  sedative_neuroprotection: 'brain',
  renal_hydration_therapy: 'kidneys',
  kidney_stone_calculus: 'kidneys',
  neurons: 'brain',
  neuron: 'brain',
  neuron_axon: 'brain',
  action_potential: 'brain',
  synapse_neurotransmitters: 'brain',
  alveoli: 'lungs',
  pulmonary_capillary: 'lungs',
  gas_exchange: 'lungs',
  nephron: 'kidneys',
  glomerulus: 'kidneys',
  loop_of_henle: 'kidneys',
  collecting_duct: 'kidneys',
  hepatic_lobule: 'liver',
  intestinal_villi: 'small_intestine',
  villus_capillary: 'small_intestine',
  lacteal: 'small_intestine',
  epidermis: 'integumentary',
  dermis: 'integumentary',
  sweat_gland: 'integumentary',
  epidermis_dermis: 'integumentary',
  sweat_glands: 'integumentary',
  hair_follicle: 'integumentary',
  wound_clot: 'integumentary',
  rbc: 'heart',
  red_blood_cell: 'heart',
  wbc: 'spleen',
  white_blood_cell: 'spleen',
  white_blood_cells: 'spleen',
  red_blood_cells: 'heart',
  platelet: 'heart',
  platelets: 'heart',
  coronary_blockage: 'heart',
  lymph_follicle: 'lymph_nodes',
  macrophage: 'spleen',
  neutrophil: 'spleen',
  t_lymphocyte: 'thymus',
  b_lymphocyte: 'lymph_nodes',
  endocrine_receptor: 'pituitary',
  ovarian_follicle: 'ovaries',
  seminiferous_tubule: 'male_gonads',
};

const REAR_VIEW_ANATOMY_IDS = new Set<string>(['back_dorsals']);

function isRenderableObject(obj: THREE.Object3D): boolean {
  const r = obj as THREE.Object3D & {
    isMesh?: boolean;
    isLine?: boolean;
    isPoints?: boolean;
  };
  return Boolean(r.isMesh || r.isLine || r.isPoints);
}

function hasAnatomyIdInChain(
  obj: THREE.Object3D,
  rootGroup: THREE.Object3D,
  targetId: string,
): boolean {
  let curr: THREE.Object3D | null = obj;
  while (curr !== null) {
    if (curr.userData?.anatomyId === targetId) {
      return true;
    }
    if (curr === rootGroup) break;
    curr = curr.parent;
  }
  return false;
}

/**
 * Restores full normal mesh visibility inside Macro groups after leaving Meso organ isolation.
 */
function restoreMacroOrganIsolation(lodManager: LODManager): void {
  for (let i = 0; i < SCENE_MODULES.length; i += 1) {
    const mod = SCENE_MODULES[i];
    if (mod.scale !== 'macro') continue;
    const group = lodManager.getModuleGroup(mod.id);
    if (!group) continue;
    group.traverse((obj) => {
      if (obj.userData?.__preIsoVisible !== undefined) {
        obj.visible = obj.userData.__preIsoVisible as boolean;
        delete obj.userData.__preIsoVisible;
      }
    });
  }
}

/**
 * Isolates a single selected Macro organ in Meso view (`zoomScale === 'meso'`):
 * - Strictly hides `heartMeso` and all Micro groups.
 * - Hides all Macro system groups that do not contain meshes matching `selectedAnatomyId`.
 * - Inside matching Macro system group(s), keeps meshes matching `selectedAnatomyId` at full
 *   crisp visibility while hiding sibling meshes that do not match `selectedAnatomyId`.
 */
function applyMacroOrganIsolation(
  lodManager: LODManager,
  selectedAnatomyId: string,
  selectedSystemId: SystemId,
): void {
  const targetId =
    MACRO_ANATOMY_MESH_ALIASES[selectedAnatomyId] ?? selectedAnatomyId;
  const isWholeSystem = targetId === selectedSystemId;

  const heartMesoGroup = lodManager.getModuleGroup('meso-circulatory');
  if (heartMesoGroup) {
    heartMesoGroup.visible = false;
  }

  let anyModuleMatched = false;

  for (let i = 0; i < SCENE_MODULES.length; i += 1) {
    const mod = SCENE_MODULES[i];
    const group = lodManager.getModuleGroup(mod.id);
    if (!group) continue;

    if (mod.scale !== 'macro') {
      group.visible = false;
      continue;
    }

    if (mod.systemId !== selectedSystemId) {
      group.visible = false;
      continue;
    }

    if (isWholeSystem) {
      group.visible = true;
      anyModuleMatched = true;
      continue;
    }

    let moduleHasTarget = false;
    group.traverse((obj) => {
      if (!isRenderableObject(obj)) return;
      if (hasAnatomyIdInChain(obj, group, targetId)) {
        moduleHasTarget = true;
      }
    });

    if (!moduleHasTarget) {
      group.visible = false;
      continue;
    }

    anyModuleMatched = true;
    group.visible = true;

    group.traverse((obj) => {
      if (!isRenderableObject(obj)) return;
      const matches = hasAnatomyIdInChain(obj, group, targetId);
      if (matches) {
        let p: THREE.Object3D | null = obj;
        while (p !== null && p !== group) {
          if (p.userData.__preIsoVisible === undefined) {
            p.userData.__preIsoVisible = p.visible;
          }
          p.visible = true;
          p = p.parent;
        }
      } else {
        if (obj.userData.__preIsoVisible === undefined) {
          obj.userData.__preIsoVisible = obj.visible;
        }
        obj.visible = false;
      }
    });
  }

  // Fallback: if no specific sub-mesh matched targetId, keep the selected system's Macro groups visible
  if (!anyModuleMatched) {
    for (let i = 0; i < SCENE_MODULES.length; i += 1) {
      const mod = SCENE_MODULES[i];
      if (mod.scale === 'macro' && mod.systemId === selectedSystemId) {
        const group = lodManager.getModuleGroup(mod.id);
        if (group) group.visible = true;
      }
    }
  }
}

function computeMacroAnatomyBounds(
  lodManager: LODManager,
  anatomyId: string,
  systemId: SystemId,
  outCenter: THREE.Vector3,
  outSize: THREE.Vector3,
): boolean {
  const targetId = MACRO_ANATOMY_MESH_ALIASES[anatomyId] ?? anatomyId;
  const isWholeSystem = targetId === systemId;
  _flyBox.makeEmpty();

  for (let i = 0; i < SCENE_MODULES.length; i += 1) {
    const mod = SCENE_MODULES[i];
    if (mod.scale !== 'macro' || mod.systemId !== systemId) continue;

    const group = lodManager.getModuleGroup(mod.id);
    if (!group) continue;

    group.updateWorldMatrix(true, true);

    if (isWholeSystem) {
      _flyObjBox.setFromObject(group);
      if (!_flyObjBox.isEmpty()) {
        _flyBox.union(_flyObjBox);
      }
      continue;
    }

    group.traverse((obj) => {
      if (obj.userData?.anatomyId !== targetId) return;
      const maybeInstanced = obj as THREE.Object3D & {
        isInstancedMesh?: boolean;
        count?: number;
      };
      if (maybeInstanced.isInstancedMesh && (maybeInstanced.count ?? 0) === 0) {
        return;
      }
      _flyObjBox.setFromObject(obj);
      if (!_flyObjBox.isEmpty()) {
        _flyBox.union(_flyObjBox);
      }
    });
  }

  if (_flyBox.isEmpty()) {
    return false;
  }

  _flyBox.getCenter(outCenter);
  _flyBox.getSize(outSize);

  if (
    !Number.isFinite(outCenter.x) ||
    !Number.isFinite(outCenter.y) ||
    !Number.isFinite(outCenter.z)
  ) {
    return false;
  }

  outCenter.x = THREE.MathUtils.clamp(outCenter.x, -0.55, 0.55);
  outCenter.y = THREE.MathUtils.clamp(outCenter.y, 0.12, 1.85);
  outCenter.z = THREE.MathUtils.clamp(outCenter.z, -0.3, 0.3);
  return true;
}

function smoothstep01(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function findSystemIdFromObject(
  object: THREE.Object3D,
  anatomyId: string | null,
): SystemId | null {
  let current: THREE.Object3D | null = object;
  while (current !== null) {
    const sysId = current.userData?.systemId as SystemId | undefined;
    if (sysId) {
      return sysId;
    }
    current = current.parent;
  }
  return resolveSystemIdFromAnatomy(anatomyId);
}

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const probeCanvas = document.createElement('canvas');
    const gl =
      probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererParam = debugExt
      ? debugExt.UNMASKED_RENDERER_WEBGL
      : gl.RENDERER;
    const gpuInfo = String(gl.getParameter(rendererParam) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpuInfo);
  } catch {
    return false;
  }
}

function resolveOptimalPixelRatio(
  quality: GraphicsQuality,
  adaptiveScale: number,
  isSoftwareGl: boolean,
): number {
  if (isSoftwareGl) {
    return 1;
  }
  return getOptimalPixelRatio(quality, adaptiveScale);
}

function isObjectChainVisible(object: THREE.Object3D): boolean {
  let current: THREE.Object3D | null = object;
  while (current !== null) {
    if (!current.visible) return false;
    current = current.parent;
  }
  return true;
}

function isMaterialClickable(object: THREE.Object3D): boolean {
  const renderable = object as THREE.Object3D & {
    material?: THREE.Material | THREE.Material[];
  };
  if (!renderable.material) return true;
  if (Array.isArray(renderable.material)) {
    return renderable.material.some(
      (mat) => mat.visible && mat.opacity >= MIN_CLICKABLE_OPACITY,
    );
  }
  return (
    renderable.material.visible &&
    renderable.material.opacity >= MIN_CLICKABLE_OPACITY
  );
}

function isAnatomyLayerClickable(
  anatomyId: string,
  object: THREE.Object3D,
  layers: ActiveLayersMap,
): boolean {
  let current: THREE.Object3D | null = object;
  while (current !== null) {
    const sysId = current.userData?.systemId as keyof ActiveLayersMap | undefined;
    if (sysId && layers[sysId]) {
      const layer = layers[sysId];
      return layer.visible && layer.opacity >= MIN_CLICKABLE_OPACITY;
    }
    current = current.parent;
  }

  const entry = getAnatomyById(anatomyId);
  if (entry && layers[entry.systemId]) {
    const layer = layers[entry.systemId];
    return layer.visible && layer.opacity >= MIN_CLICKABLE_OPACITY;
  }

  return true;
}

function findAnatomyIdFromObject(object: THREE.Object3D): string | null {
  let current: THREE.Object3D | null = object;
  while (current !== null) {
    const id = current.userData?.anatomyId;
    if (typeof id === 'string' && id.length > 0) {
      return id;
    }
    current = current.parent;
  }
  return null;
}

interface SceneController {
  setQuality: (quality: GraphicsQuality) => void;
  setActiveLayers: (layers: ActiveLayersMap) => void;
  setPaused: (paused: boolean) => void;
  setSex: (sex: AnatomySex) => void;
  setFpsCap: (cap: FpsCap) => void;
  setAutoOptimizeMobile: (enabled: boolean) => void;
  setGameMode: (mode: ActiveGameMode) => void;
  setSelectedHero: (hero: HeroType) => void;
  setHeroMission: (
    mission: ActiveHeroMission,
    runNonce: number,
    bossId?: BossId,
  ) => void;
  dispose: () => void;
}

export function BioScene() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<SceneController | null>(null);

  const screen = useGameStore((state) => state.screen);
  const sex = useGameStore((state) => state.sex);
  const graphicsQuality = useGameStore((state) => state.graphicsQuality);
  const activeLayers = useGameStore((state) => state.activeLayers);
  const fpsCap = useGameStore((state) => state.fpsCap);
  const autoOptimizeMobile = useGameStore((state) => state.autoOptimizeMobile);
  const activeGameMode = useGameStore((state) => state.activeGameMode);
  const selectedHero = useGameStore((state) => state.selectedHero);
  const activeHeroMission = useGameStore((state) => state.activeHeroMission);
  const selectedBossId = useGameStore((state) => state.selectedBossId);
  const oxygenMissionRunNonce = useGameStore(
    (state) => state.oxygenMissionRunNonce,
  );
  const immuneMissionRunNonce = useGameStore(
    (state) => state.immuneMissionRunNonce,
  );
  const plateletMissionRunNonce = useGameStore(
    (state) => state.plateletMissionRunNonce,
  );
  const waveDefenseMissionRunNonce = useGameStore(
    (state) => state.waveDefenseMissionRunNonce,
  );
  const bossFightMissionRunNonce = useGameStore(
    (state) => state.bossFightMissionRunNonce,
  );
  const abcdeMissionRunNonce = useGameStore(
    (state) => state.abcdeMissionRunNonce,
  );
  const cprAedMissionRunNonce = useGameStore(
    (state) => state.cprAedMissionRunNonce,
  );
  const activeMissionRunNonce =
    activeHeroMission === 'immune_patrol'
      ? immuneMissionRunNonce
      : activeHeroMission === 'platelet_rescue'
        ? plateletMissionRunNonce
        : activeHeroMission === 'wave_defense'
          ? waveDefenseMissionRunNonce
          : activeHeroMission === 'boss_fight'
            ? bossFightMissionRunNonce
            : activeHeroMission === 'abcde'
              ? abcdeMissionRunNonce
              : activeHeroMission === 'cpr_aed'
                ? cprAedMissionRunNonce
              : oxygenMissionRunNonce;

  const initialStateRef = useRef({
    screen,
    sex,
    graphicsQuality,
    activeLayers,
    fpsCap,
    autoOptimizeMobile,
    activeGameMode,
    selectedHero,
    activeHeroMission,
    activeMissionRunNonce,
    selectedBossId,
  });
  initialStateRef.current = {
    screen,
    sex,
    graphicsQuality,
    activeLayers,
    fpsCap,
    autoOptimizeMobile,
    activeGameMode,
    selectedHero,
    activeHeroMission,
    activeMissionRunNonce,
    selectedBossId,
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let envRenderTarget: THREE.WebGLRenderTarget | null = null;

    let currentQuality: GraphicsQuality = initialStateRef.current.graphicsQuality;
    let currentLayers: ActiveLayersMap = initialStateRef.current.activeLayers;
    let currentSex: AnatomySex = initialStateRef.current.sex;
    let currentGameMode: ActiveGameMode = initialStateRef.current.activeGameMode;
    let currentHero: HeroType = initialStateRef.current.selectedHero;
    let currentHeroMission: ActiveHeroMission =
      initialStateRef.current.activeHeroMission;
    let currentMissionRunNonce: number =
      initialStateRef.current.activeMissionRunNonce;
    let currentBossId: BossId = initialStateRef.current.selectedBossId;
    let isPaused = initialStateRef.current.screen !== 'playing';
    const governor = new PerformanceGovernor({
      fpsCap: initialStateRef.current.fpsCap,
      autoOptimizeMobile: initialStateRef.current.autoOptimizeMobile,
      isSoftwareGl,
    });
    let isDocumentHidden =
      typeof document !== 'undefined' ? document.hidden === true : false;
    let isContextLost = false;

    const isRenderSleeping = () =>
      disposed || isPaused || isDocumentHidden || isContextLost;

    // Phase 56: Unlock procedural Web Audio API cleanly on first user gesture (mobile iOS/Android safe)
    const handleFirstAudioGesture = () => {
      bioAudioEngine.unlock();
      if (bioAudioEngine.isUnlocked()) {
        window.removeEventListener('pointerdown', handleFirstAudioGesture, true);
        window.removeEventListener('keydown', handleFirstAudioGesture, true);
      }
    };
    window.addEventListener('pointerdown', handleFirstAudioGesture, {
      passive: true,
      capture: true,
    });
    window.addEventListener('keydown', handleFirstAudioGesture, {
      passive: true,
      capture: true,
    });
    bioAudioEngine.setPlaybackActive(!isPaused && !isDocumentHidden);

    // 1. Scene & Fog
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(BACKGROUND_HEX);
    scene.fog = new THREE.FogExp2(BACKGROUND_HEX, 0.048);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // 2. Camera (near = 0.02 to allow Micro distance down to 0.05 without clipping)
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.02, 80);
    camera.layers.enableAll();
    camera.position.set(0, 1.42, 4.18);

    // 3. Renderer with Lean Config & Smart Adaptive DPR
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setClearColor(BACKGROUND_HEX, 1);

    let activeDpr = resolveOptimalPixelRatio(
      currentQuality,
      governor.getAdaptiveScale(),
      isSoftwareGl,
    );
    renderer.setPixelRatio(activeDpr);
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // Disable redundant per-frame shadow map re-renders since no dynamic shadows are cast
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
    // Keep renderer.info.autoReset enabled so telemetry per-frame draw calls stay accurate for PerformanceBadge
    renderer.info.autoReset = true;

    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.style.userSelect = 'none';
    renderer.domElement.style.overscrollBehavior = 'none';
    renderer.domElement.style.setProperty('-webkit-touch-callout', 'none');
    renderer.domElement.style.setProperty('-webkit-user-select', 'none');
    container.appendChild(renderer.domElement);

    const buildStudioEnvironment = () => {
      if (envRenderTarget) {
        envRenderTarget.dispose();
        envRenderTarget = null;
      }
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const roomEnvironment = new RoomEnvironment();
      envRenderTarget = pmremGenerator.fromScene(roomEnvironment, 0.04);
      scene.environment = envRenderTarget.texture;
      roomEnvironment.dispose();
      pmremGenerator.dispose();
    };
    buildStudioEnvironment();

    // 4. Three-Point Biological Lighting
    const hemiLight = new THREE.HemisphereLight(0xbbe6ff, 0x0b162c, 0.85);
    hemiLight.position.set(0, 8, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e5, 2.15);
    keyLight.position.set(3.8, 5.4, 4.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -2.6;
    keyLight.shadow.camera.right = 2.6;
    keyLight.shadow.camera.top = 2.8;
    keyLight.shadow.camera.bottom = -1.2;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const initialRimColor =
      currentSex === 'male' ? MALE_RIM_COLOR.clone() : FEMALE_RIM_COLOR.clone();
    const rimLight = new THREE.DirectionalLight(initialRimColor, 1.55);
    rimLight.position.set(-3.6, 2.7, -4.0);
    scene.add(rimLight);

    // 5. 360° Touch & Mouse Orbit Controls + Continuous 3-Scale ZoomController
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(MACRO_TARGET_POS);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enablePan = true;
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.rotateSpeed = 0.85;
    controls.zoomSpeed = 0.9;
    controls.minAzimuthAngle = -Infinity;
    controls.maxAzimuthAngle = Infinity;
    controls.minPolarAngle = 0.08;
    controls.maxPolarAngle = Math.PI - 0.08;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN,
    };
    controls.enabled = !isPaused;

    let isSyncingZoomFromCamera = false;

    const zoomController = new ZoomController(camera, controls, {
      minDistance: SCALE_DISTANCE_BOUNDS.micro.min,
      maxDistance: SCALE_DISTANCE_BOUNDS.macro.max,
      initialZoomLevel: gameStore.getState().zoomLevel,
      macroTarget: MACRO_TARGET_POS,
      focusTarget: getHeartFocusPos(currentSex),
      onZoomChange: (nextZoom) => {
        isSyncingZoomFromCamera = true;
        try {
          gameStore.getState().setZoomLevel(nextZoom);
        } finally {
          isSyncingZoomFromCamera = false;
        }
      },
      onFlightCancel: () => {
        v2ExpansionStore.cancelCameraFlight();
      },
    });

    // 6. Phase 34.5 True Lazy-Build LODManager
    const lodManager = new LODManager(scene, currentQuality, currentSex);
    lodManager.registerRegistryModules(SCENE_MODULES);

    // Phase 61: Isolated Cellular Hero Arena group & saved simulator camera snapshot
    let heroArenaGroup: THREE.Group | null = null;
    const savedSimCamPos = camera.position.clone();
    const savedSimTarget = controls.target.clone();
    let savedSimFov = camera.fov;
    let hasSavedSimCamera = false;

    const hideAllSimulatorGroups = () => {
      for (let i = 0; i < SCENE_MODULES.length; i += 1) {
        const group = lodManager.getModuleGroup(SCENE_MODULES[i].id);
        if (group) {
          group.visible = false;
        }
      }
    };

    let prevOxygenMissionStatus: OxygenMissionSnapshot['status'] = 'idle';
    const handleOxygenMissionSnapshot = (snapshot: OxygenMissionSnapshot) => {
      if (snapshot.status === 'victory' && prevOxygenMissionStatus !== 'victory') {
        bioAudioEngine.playSuccessCue();
      }
      prevOxygenMissionStatus = snapshot.status;
      gameStore.getState().updateOxygenMission(snapshot);
    };

    let prevImmuneMissionStatus: ImmuneMissionSnapshot['status'] = 'idle';
    const handleImmuneMissionSnapshot = (snapshot: ImmuneMissionSnapshot) => {
      if (snapshot.status === 'victory' && prevImmuneMissionStatus !== 'victory') {
        bioAudioEngine.playSuccessCue();
      }
      prevImmuneMissionStatus = snapshot.status;
      gameStore.getState().updateImmuneMission(snapshot);
    };

    let prevPlateletMissionStatus: PlateletMissionSnapshot['status'] = 'idle';
    const handlePlateletMissionSnapshot = (snapshot: PlateletMissionSnapshot) => {
      if (snapshot.status === 'victory' && prevPlateletMissionStatus !== 'victory') {
        bioAudioEngine.playSuccessCue();
      }
      prevPlateletMissionStatus = snapshot.status;
      gameStore.getState().updatePlateletMission(snapshot);
    };

    let prevWaveDefenseStatus: WaveDefenseSnapshot['status'] = 'idle';
    const handleWaveDefenseSnapshot = (snapshot: WaveDefenseSnapshot) => {
      if (snapshot.status === 'victory' && prevWaveDefenseStatus !== 'victory') {
        bioAudioEngine.playSuccessCue();
      }
      prevWaveDefenseStatus = snapshot.status;
      gameStore.getState().updateWaveDefenseMission(snapshot);
    };

    let prevBossFightStatus: BossFightSnapshot['status'] = 'idle';
    const handleBossFightSnapshot = (snapshot: BossFightSnapshot) => {
      if (snapshot.status === 'victory' && prevBossFightStatus !== 'victory') {
        bioAudioEngine.playSuccessCue();
      }
      prevBossFightStatus = snapshot.status;
      gameStore.getState().updateBossFightMission(snapshot);
    };

    let prevAbcdeStatus: AbcdeMissionSnapshot['status'] = 'idle';
    const handleAbcdeSnapshot = (snapshot: AbcdeMissionSnapshot) => {
      if (snapshot.status === 'victory' && prevAbcdeStatus !== 'victory') {
        bioAudioEngine.playSuccessCue();
      }
      prevAbcdeStatus = snapshot.status;
      gameStore.getState().updateAbcdeMission(snapshot);
    };

    let prevCprAedStatus: CprAedMissionSnapshot['status'] = 'idle';
    const handleCprAedSnapshot = (snapshot: CprAedMissionSnapshot) => {
      if (snapshot.status === 'victory' && prevCprAedStatus !== 'victory') {
        bioAudioEngine.playSuccessCue();
      }
      prevCprAedStatus = snapshot.status;
      gameStore.getState().updateCprAedMission(snapshot);
    };

    const missionCallbacks = {
      onOxygenSnapshot: handleOxygenMissionSnapshot,
      onImmuneSnapshot: handleImmuneMissionSnapshot,
      onPlateletSnapshot: handlePlateletMissionSnapshot,
      onWaveDefenseSnapshot: handleWaveDefenseSnapshot,
      onBossFightSnapshot: handleBossFightSnapshot,
      onAbcdeSnapshot: handleAbcdeSnapshot,
      onCprAedSnapshot: handleCprAedSnapshot,
    };

    const enterHeroArenaMode = () => {
      if (!hasSavedSimCamera) {
        savedSimCamPos.copy(camera.position);
        savedSimTarget.copy(controls.target);
        savedSimFov = camera.fov;
        hasSavedSimCamera = true;
      }
      cancelAtlasFly();
      controls.enabled = false;
      hideAllSimulatorGroups();

      if (heroArenaGroup) {
        scene.remove(heroArenaGroup);
        disposeCellularHeroScene(heroArenaGroup);
        heroArenaGroup = null;
      }

      const heroBgHex = 0x1a040b;
      if (scene.background instanceof THREE.Color) {
        scene.background.setHex(heroBgHex);
      }
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.setHex(heroBgHex);
        scene.fog.density = 0.034;
      }
      renderer.setClearColor(heroBgHex, 1);

      resetHeroInputState();
      resetHeroArenaRuntimeStats(currentHero);
      heroArenaGroup = buildCellularHeroScene(currentQuality);
      scene.add(heroArenaGroup);
      prevOxygenMissionStatus = 'idle';
      prevImmuneMissionStatus = 'idle';
      prevPlateletMissionStatus = 'idle';
      prevWaveDefenseStatus = 'idle';
      prevBossFightStatus = 'idle';
      prevAbcdeStatus = 'idle';
      syncCellularHeroMission(
        heroArenaGroup,
        currentHeroMission,
        currentMissionRunNonce,
        currentQuality,
        missionCallbacks,
        currentBossId,
      );

      camera.fov = 50;
      camera.up.set(0, 1, 0);
      camera.updateProjectionMatrix();
      updateCellularHeroScene(heroArenaGroup, 0, currentHero, heroInputState, camera);
    };

    const exitHeroArenaMode = () => {
      if (heroArenaGroup) {
        scene.remove(heroArenaGroup);
        disposeCellularHeroScene(heroArenaGroup);
        heroArenaGroup = null;
      }
      resetHeroInputState();

      if (scene.background instanceof THREE.Color) {
        scene.background.setHex(BACKGROUND_HEX);
      }
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.setHex(BACKGROUND_HEX);
        scene.fog.density = 0.048;
      }
      renderer.setClearColor(BACKGROUND_HEX, 1);

      camera.up.set(0, 1, 0);
      if (hasSavedSimCamera) {
        camera.fov = savedSimFov;
        camera.updateProjectionMatrix();
        camera.position.copy(savedSimCamPos);
        controls.target.copy(savedSimTarget);
        camera.lookAt(controls.target);
        hasSavedSimCamera = false;
      } else {
        camera.fov = 42;
        camera.updateProjectionMatrix();
        camera.position.set(0, 1.42, 4.18);
        controls.target.copy(MACRO_TARGET_POS);
        camera.lookAt(controls.target);
      }

      controls.enabled = !isPaused;
      controls.update();
      zoomController.syncFromStore(gameStore.getState().zoomLevel);
      syncSharedTargets(0);
      syncLodWithRegistry(0, lastPulse);
      syncAdaptiveInstanceBudget();
    };

    let lastPulse = 0;
    let lastSelectedAnatomyId = gameStore.getState().selectedAnatomyId;
    let lastHeartCutaway = gameStore.getState().heartCutaway;
    let lastStoreZoomLevel = gameStore.getState().zoomLevel;
    let lastStoreZoomScale = gameStore.getState().zoomScale;

    // Smart Context-Aware Zoom & Selected-Organ Isolation state
    let hasExplicitSelection = lastSelectedAnatomyId !== null;
    let internalPointerSelectInProgress = false;
    let explicitMesoPresetActive =
      lastStoreZoomScale === 'meso' &&
      isHeartMesoAnatomyId(lastSelectedAnatomyId);
    let isUserPinchOrWheelZooming = false;
    let aimedSystemId: SystemId | null = null;
    let hasAimedWorldPos = false;
    const aimedWorldPos = new THREE.Vector3();
    let hasExplicitWorldPos = false;
    const explicitWorldPos = new THREE.Vector3();
    let lastCenterRaycastMs = 0;
    let hasSampledCrossThreshold = false;
    let prevZoomLevel = zoomController.getCurrentZoomLevel();

    // Isolated Meso organ world bounding box tracking (zero per-frame allocations)
    let hasMesoIsolatedBounds = false;
    let mesoIsolatedBoundsId: string | null = null;
    let pendingMesoOrganFraming =
      lastStoreZoomScale === 'meso' &&
      !isHeartMesoAnatomyId(lastSelectedAnatomyId);

    // Phase 55: Smooth Atlas 3D Camera Fly-To state
    let isAtlasFlying = false;
    let atlasTargetZoom = lastStoreZoomLevel;
    let lastHandledFocusNonce = 0;
    let pendingMacroBoxReq: { anatomyId: string; systemId: SystemId } | null = null;
    let hasAtlasPinnedTarget = false;
    const atlasPinnedTarget = new THREE.Vector3();

    const cancelAtlasFly = () => {
      const hadActiveFlight =
        isAtlasFlying ||
        pendingMacroBoxReq !== null ||
        zoomController.getIsProgrammaticZoom();
      isAtlasFlying = false;
      pendingMacroBoxReq = null;
      hasAtlasPinnedTarget = false;
      zoomController.cancelFlight();
      if (hadActiveFlight) {
        v2ExpansionStore.cancelCameraFlight();
      }
    };

    controls.addEventListener('start', cancelAtlasFly);

    const resolveMacroFlyFraming = (
      anatomyId: string,
      systemId: SystemId,
      targetScale: 'macro' | 'meso' = 'macro',
    ): boolean => {
      const foundBounds = computeMacroAnatomyBounds(
        lodManager,
        anatomyId,
        systemId,
        _flyCenter,
        _flySize,
      );

      if (foundBounds) {
        _flyDesiredTarget.copy(_flyCenter);
        const radius = Math.max(0.08, _flySize.length() * 0.5);
        const isWholeSystem = anatomyId === systemId;
        if (targetScale === 'meso') {
          const desiredDist = THREE.MathUtils.clamp(
            radius * 2.2 + 0.32,
            0.45,
            1.12,
          );
          const rawZoom = zoomController.distanceToZoom(desiredDist);
          atlasTargetZoom = THREE.MathUtils.clamp(rawZoom, 0.38, 0.62);
          _mesoIsoCenter.copy(_flyCenter);
          _mesoIsoSize.copy(_flySize);
          hasMesoIsolatedBounds = true;
          mesoIsolatedBoundsId = anatomyId;
        } else {
          const desiredDist = isWholeSystem
            ? THREE.MathUtils.clamp(radius * 2.9 + 1.35, 2.75, 4.35)
            : THREE.MathUtils.clamp(radius * 3.8 + 1.45, 2.52, 4.15);
          const rawZoom = zoomController.distanceToZoom(desiredDist);
          atlasTargetZoom = THREE.MathUtils.clamp(
            rawZoom,
            0.14,
            systemId === 'circulatory' ? 0.3 : 0.32,
          );
        }
      } else {
        const anchor = SYSTEM_FOCUS_ANCHORS[systemId] ?? MACRO_TARGET_POS;
        _flyDesiredTarget.copy(anchor);
        atlasTargetZoom =
          targetScale === 'meso'
            ? 0.48
            : anatomyId === systemId
              ? 0.18
              : 0.29;
      }

      const finalDist = zoomController.zoomToDistance(atlasTargetZoom);
      if (REAR_VIEW_ANATOMY_IDS.has(anatomyId)) {
        _flyViewDir.set(0.22, 0.1, -0.97).normalize();
      } else {
        _flyViewDir.set(0.16, 0.08, 0.984).normalize();
      }
      _flyDesiredCamPos
        .copy(_flyDesiredTarget)
        .addScaledVector(_flyViewDir, finalDist);

      hasExplicitWorldPos = true;
      explicitWorldPos.copy(_flyDesiredTarget);
      hasAtlasPinnedTarget = targetScale === 'macro';
      if (hasAtlasPinnedTarget) {
        atlasPinnedTarget.copy(_flyDesiredTarget);
      }

      return foundBounds;
    };

    const startCameraFocusRequest = (req: CameraFocusRequest) => {
      if (req.nonce === lastHandledFocusNonce) return;
      lastHandledFocusNonce = req.nonce;

      const latestState = gameStore.getState();
      currentLayers = latestState.activeLayers;
      currentSex = latestState.sex;

      // Clear store request immediately once accepted
      latestState.clearCameraFocusRequest();

      hasExplicitSelection = true;
      isUserPinchOrWheelZooming = false;
      aimedSystemId = null;
      hasAimedWorldPos = false;
      hasSampledCrossThreshold = false;
      pendingMacroBoxReq = null;

      if (req.targetScale === 'macro') {
        explicitMesoPresetActive = false;
        if (zoomController.getCurrentZoomLevel() < 0.35) {
          syncLodWithRegistry(0, lastPulse);
        }
        const resolved = resolveMacroFlyFraming(
          req.anatomyId,
          req.systemId,
          'macro',
        );
        if (!resolved) {
          pendingMacroBoxReq = {
            anatomyId: req.anatomyId,
            systemId: req.systemId,
          };
        }
      } else if (req.targetScale === 'meso') {
        if (isHeartMesoAnatomyId(req.anatomyId)) {
          if (!gameStore.getState().heartCutaway) {
            gameStore.getState().toggleHeartCutaway();
          }
          explicitMesoPresetActive = true;
          hasAtlasPinnedTarget = false;
          atlasTargetZoom = 0.52;
          _flyDesiredTarget.copy(getHeartFocusPos(currentSex));
          const finalDist = zoomController.zoomToDistance(atlasTargetZoom);
          _flyViewDir.set(0.08, 0.06, 0.995).normalize();
          _flyDesiredCamPos
            .copy(_flyDesiredTarget)
            .addScaledVector(_flyViewDir, finalDist);
          hasExplicitWorldPos = true;
          explicitWorldPos.copy(_flyDesiredTarget);
        } else {
          explicitMesoPresetActive = false;
          hasAtlasPinnedTarget = false;
          syncLodWithRegistry(0, lastPulse);
          resolveMacroFlyFraming(req.anatomyId, req.systemId, 'meso');
        }
      } else {
        explicitMesoPresetActive = false;
        hasAtlasPinnedTarget = false;
        aimedSystemId = req.systemId;
        atlasTargetZoom = 0.88;
        const microAnchor =
          SYSTEM_FOCUS_ANCHORS[req.systemId] ?? MACRO_TARGET_POS;
        _flyDesiredTarget.copy(microAnchor);
        const finalDist = zoomController.zoomToDistance(atlasTargetZoom);
        _flyViewDir.set(0.16, 0.1, 0.982).normalize();
        _flyDesiredCamPos
          .copy(_flyDesiredTarget)
          .addScaledVector(_flyViewDir, finalDist);
        hasExplicitWorldPos = true;
        explicitWorldPos.copy(_flyDesiredTarget);
      }

      isAtlasFlying = true;
    };

    // Phase 71: Chapter 8 Start — Code Red 115 EMS fast camera dive & pull-out transitions
    let lastHandledCodeRedDiveNonce = gameStore.getState().codeRedDiveNonce;
    let lastCodeRedPerspective = gameStore.getState().codeRedPerspective;

    const startCodeRedTransition = (
      perspective: CodeRedPerspective,
      actionId: CodeRedActionId | null,
    ) => {
      cancelAtlasFly();
      hasAtlasPinnedTarget = false;
      explicitMesoPresetActive = false;

      if (perspective === 'internal_dive') {
        atlasTargetZoom = 0.88;
        let targetAnchor: THREE.Vector3 = MACRO_TARGET_POS;
        if (actionId === 'oxygen_mask') {
          targetAnchor = SYSTEM_FOCUS_ANCHORS.respiratory ?? CHEST_FOCUS_POS;
          aimedSystemId = 'respiratory';
        } else if (actionId === 'tourniquet_pressure') {
          targetAnchor = SYSTEM_FOCUS_ANCHORS.integumentary ?? MACRO_TARGET_POS;
          aimedSystemId = 'integumentary';
        } else {
          targetAnchor = getHeartFocusPos(currentSex);
          aimedSystemId = 'circulatory';
        }
        _flyDesiredTarget.copy(targetAnchor);
        const finalDist = zoomController.zoomToDistance(atlasTargetZoom);
        _flyViewDir.set(0.12, 0.08, 0.985).normalize();
        _flyDesiredCamPos
          .copy(_flyDesiredTarget)
          .addScaledVector(_flyViewDir, finalDist);
        hasExplicitWorldPos = true;
        explicitWorldPos.copy(_flyDesiredTarget);
      } else {
        // External body perspective: smoothly pull camera back out to frame whole human body
        atlasTargetZoom = 0.05;
        _flyDesiredTarget.copy(MACRO_TARGET_POS);
        _flyDesiredCamPos.set(0, 1.42, 4.18);
        hasExplicitWorldPos = false;
        aimedSystemId = null;
      }

      isAtlasFlying = true;
      controls.enabled = true;
      if (!disposed && !isDocumentHidden && !isContextLost) {
        syncLodWithRegistry(0, lastPulse, atlasTargetZoom);
        if (isPaused) {
          renderSingleFrame(false);
        }
      }
    };

    const unsubscribeStore = gameStore.subscribe(() => {
      const state = gameStore.getState();
      if (state.activeGameMode === 'hero_arena' || currentGameMode === 'hero_arena') {
        return;
      }

      if (state.activeGameMode === 'code_red_115') {
        if (
          state.codeRedDiveNonce !== lastHandledCodeRedDiveNonce ||
          state.codeRedPerspective !== lastCodeRedPerspective
        ) {
          lastHandledCodeRedDiveNonce = state.codeRedDiveNonce;
          lastCodeRedPerspective = state.codeRedPerspective;
          startCodeRedTransition(
            state.codeRedPerspective,
            state.activeCodeRedAction,
          );
        }
      }

      if (
        state.cameraFocusRequest !== null &&
        state.cameraFocusRequest.nonce !== lastHandledFocusNonce
      ) {
        startCameraFocusRequest(state.cameraFocusRequest);
      }

      const zoomChangedFromUI =
        !isSyncingZoomFromCamera &&
        !isAtlasFlying &&
        (Math.abs(state.zoomLevel - lastStoreZoomLevel) >= 0.0005 ||
          state.zoomScale !== lastStoreZoomScale);

      const scaleChanged = state.zoomScale !== lastStoreZoomScale;
      lastStoreZoomLevel = state.zoomLevel;
      lastStoreZoomScale = state.zoomScale;

      if (!isAtlasFlying && !isSyncingZoomFromCamera && !zoomController.getIsSyncingFromControls()) {
        zoomController.applyScaleDistanceRange(state.zoomScale);
        zoomController.syncFromStore(state.zoomLevel);
      }

      if (zoomChangedFromUI) {
        isUserPinchOrWheelZooming = false;
        hasAtlasPinnedTarget = false;
        if (state.zoomScale === 'meso') {
          const heartSelected = isHeartMesoAnatomyId(state.selectedAnatomyId);
          explicitMesoPresetActive = heartSelected;
          if (!heartSelected && scaleChanged) {
            hasMesoIsolatedBounds = false;
            pendingMesoOrganFraming = true;
          }
          aimedSystemId = null;
          hasAimedWorldPos = false;
          hasSampledCrossThreshold = false;
          if (!disposed && !isDocumentHidden && !isContextLost) {
            syncLodWithRegistry(0, lastPulse);
            if (isPaused) {
              renderSingleFrame(false);
            }
          }
        } else {
          explicitMesoPresetActive = false;
          pendingMesoOrganFraming = false;
          if (!disposed && !isDocumentHidden && !isContextLost) {
            syncLodWithRegistry(0, lastPulse);
            if (isPaused) {
              renderSingleFrame(false);
            }
          }
        }
      }

      if (
        state.selectedAnatomyId !== lastSelectedAnatomyId ||
        state.heartCutaway !== lastHeartCutaway
      ) {
        const anatomyChanged = state.selectedAnatomyId !== lastSelectedAnatomyId;
        lastSelectedAnatomyId = state.selectedAnatomyId;
        lastHeartCutaway = state.heartCutaway;

        if (anatomyChanged) {
          hasMesoIsolatedBounds = false;
          mesoIsolatedBoundsId = null;
          if (state.zoomScale === 'meso') {
            const heartSelected = isHeartMesoAnatomyId(state.selectedAnatomyId);
            explicitMesoPresetActive = heartSelected;
            pendingMesoOrganFraming = !heartSelected;
          }
        }

        if (anatomyChanged && !internalPointerSelectInProgress && !isAtlasFlying) {
          hasExplicitSelection = state.selectedAnatomyId !== null;
          // Clear stale 3D click world point when selection originates from UI/switcher
          hasExplicitWorldPos = false;
          hasAtlasPinnedTarget = false;
          if (!hasExplicitSelection) {
            aimedSystemId = null;
            hasAimedWorldPos = false;
            hasSampledCrossThreshold = false;
          }
        }

        if (isPaused && !isDocumentHidden && !isContextLost) {
          renderSingleFrame(true);
        }
      }
    });

    // 7. Animation Loop with Smart Render Sleep, Phase 58 PerformanceGovernor & Software-WebGL Pacing
    let frameId = 0;
    let timeoutId = 0;
    let disposed = false;

    // FPS tracking & Adaptive Instance Budget state (applied only on change)
    let currentFps: number = governor.getFpsCap();
    let lastAppliedInstanceBudget = -1;
    let lastBudgetedActiveModules = -1;
    let instanceBudgetDirty = true;
    let lastPublishedActive = -1;
    let lastPublishedGeos = -1;
    let lastPublishedCalls = -1;
    let lastTelemetryPush = 0;
    let lastActiveMicroStage: string | null = null;

    const syncRendererPixelRatio = (force = false) => {
      const nextDpr = resolveOptimalPixelRatio(
        currentQuality,
        governor.getAdaptiveScale(),
        isSoftwareGl,
      );
      if (!force && Math.abs(nextDpr - activeDpr) < 0.01) return;
      activeDpr = nextDpr;
      const curWidth = container.clientWidth || window.innerWidth;
      const curHeight = container.clientHeight || window.innerHeight;
      renderer.setPixelRatio(activeDpr);
      renderer.setSize(curWidth, curHeight, false);
    };

    const syncAdaptiveInstanceBudget = () => {
      const targetBudget = governor.getInstanceBudget();
      const activeModules = lodManager.getActiveModuleCount();
      if (
        !instanceBudgetDirty &&
        targetBudget === lastAppliedInstanceBudget &&
        activeModules === lastBudgetedActiveModules
      ) {
        return;
      }
      const activeGroups = lodManager.getVisibleActiveGroups();
      for (let i = 0; i < activeGroups.length; i += 1) {
        applyAdaptiveInstanceBudget(activeGroups[i], targetBudget);
      }
      lastAppliedInstanceBudget = targetBudget;
      lastBudgetedActiveModules = activeModules;
      instanceBudgetDirty = false;
    };

    const disposeActiveSystemGroups = () => {
      const activeGroups = lodManager.getVisibleActiveGroups();
      for (let i = 0; i < activeGroups.length; i += 1) {
        disposeObject3D(activeGroups[i]);
      }
      lodManager.releaseAllAllocatedGroups();
      instanceBudgetDirty = true;
      lastBudgetedActiveModules = -1;
    };

    const pushTelemetry = (now: number, force = false) => {
      const stats = lodManager.getStats(renderer);
      const sleeping = isRenderSleeping();
      const changed =
        stats.activeModules !== lastPublishedActive ||
        stats.geometries !== lastPublishedGeos ||
        stats.drawCalls !== lastPublishedCalls;

      if (!force && !changed && now - lastTelemetryPush < 250) {
        return;
      }

      lastPublishedActive = stats.activeModules;
      lastPublishedGeos = stats.geometries;
      lastPublishedCalls = stats.drawCalls;
      lastTelemetryPush = now;

      publishPerformanceTelemetry({
        fps: sleeping ? 0 : currentFps,
        activeModules: stats.activeModules,
        totalModules: lodManager.getRegisteredCount(),
        geometries: stats.geometries,
        drawCalls: stats.drawCalls,
        quality: currentQuality,
        paused: sleeping,
      });
      const debugScale = gameStore.getState().zoomScale;
      publishTouchDebugScene(
        camera.position.distanceTo(controls.target),
        debugScale,
        debugScale === 'micro' ? lastActiveMicroStage : null,
      );
    };

    const scheduleAfterSoftwareDraw = (cb: () => void) => {
      const gl = renderer.getContext();
      if (
        typeof WebGL2RenderingContext !== 'undefined' &&
        gl instanceof WebGL2RenderingContext
      ) {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (isRenderSleeping()) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const status = sync
            ? gl.getSyncParameter(sync, gl.SYNC_STATUS)
            : gl.SIGNALED;
          if (status === gl.UNSIGNALED) {
            timeoutId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            timeoutId = window.setTimeout(cb, 80);
          }
        };
        timeoutId = window.setTimeout(poll, 5);
      } else {
        timeoutId = window.setTimeout(cb, 80);
      }
    };

    const syncSharedTargets = (dt: number) => {
      const isMale = currentSex === 'male';
      SCRATCH_COLOR.copy(isMale ? MALE_RIM_COLOR : FEMALE_RIM_COLOR);

      const colorBlend = dt > 0 ? 1 - Math.exp(-5.5 * dt) : 1;
      rimLight.color.lerp(SCRATCH_COLOR, colorBlend);
    };

    // Lightweight raycaster reused across both tap picking and center-screen zoom detection
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const sampleCenterScreenMacroTarget = (nowMs: number, force = false) => {
      if (!force && nowMs - lastCenterRaycastMs < CENTER_RAYCAST_MIN_INTERVAL_MS) {
        return;
      }
      const macroGroups = lodManager.getVisibleMacroGroups();
      if (macroGroups.length === 0) {
        return;
      }

      lastCenterRaycastMs = nowMs;
      _centerNdc.set(0, 0);
      raycaster.layers.set(LOD_RAYCAST_LAYERS.macro);
      raycaster.setFromCamera(_centerNdc, camera);
      const intersections = raycaster.intersectObjects(macroGroups, true);

      let fallbackSkinSystem: SystemId | null = null;
      let hasFallbackSkinPoint = false;
      let matchedSystem: SystemId | null = null;
      let matchedPoint: THREE.Vector3 | null = null;

      const skinOpaque =
        currentLayers.integumentary.visible &&
        currentLayers.integumentary.opacity >= 0.78;

      for (let i = 0; i < intersections.length; i += 1) {
        const hit = intersections[i];
        const hitObj = hit.object;
        if (!isObjectChainVisible(hitObj) || !isMaterialClickable(hitObj)) {
          continue;
        }

        const anatomyId = findAnatomyIdFromObject(hitObj);
        const sysId = findSystemIdFromObject(hitObj, anatomyId);
        if (!sysId) {
          continue;
        }

        if (anatomyId && !isAnatomyLayerClickable(anatomyId, hitObj, currentLayers)) {
          continue;
        }
        const layerState = currentLayers[sysId];
        if (
          layerState &&
          (!layerState.visible || layerState.opacity < MIN_CLICKABLE_OPACITY)
        ) {
          continue;
        }

        // Skip translucent ghost skin unless nothing internal sits behind the center crosshair
        if (sysId === 'integumentary' && !skinOpaque) {
          if (!fallbackSkinSystem) {
            fallbackSkinSystem = 'integumentary';
            SCRATCH_VEC3.copy(hit.point);
            hasFallbackSkinPoint = true;
          }
          continue;
        }

        matchedSystem = sysId;
        matchedPoint = hit.point;
        break;
      }

      if (matchedSystem && matchedPoint) {
        aimedSystemId = matchedSystem;
        aimedWorldPos.copy(matchedPoint);
        aimedWorldPos.x = THREE.MathUtils.clamp(aimedWorldPos.x, -0.48, 0.48);
        aimedWorldPos.y = THREE.MathUtils.clamp(aimedWorldPos.y, 0.18, 1.82);
        aimedWorldPos.z = THREE.MathUtils.clamp(aimedWorldPos.z, -0.28, 0.28);
        hasAimedWorldPos = true;
      } else if (fallbackSkinSystem && hasFallbackSkinPoint) {
        aimedSystemId = fallbackSkinSystem;
        aimedWorldPos.copy(SCRATCH_VEC3);
        aimedWorldPos.x = THREE.MathUtils.clamp(aimedWorldPos.x, -0.48, 0.48);
        aimedWorldPos.y = THREE.MathUtils.clamp(aimedWorldPos.y, 0.18, 1.82);
        aimedWorldPos.z = THREE.MathUtils.clamp(aimedWorldPos.z, -0.28, 0.28);
        hasAimedWorldPos = true;
      } else {
        aimedSystemId = null;
        hasAimedWorldPos = false;
      }
    };

    const resolveSmartZoomContext = (currentZoom: number) => {
      const storeState = gameStore.getState();
      const selectedId = storeState.selectedAnatomyId;
      const storeZoomScale = storeState.zoomScale;
      const selectedSystemId = resolveSystemIdFromAnatomy(selectedId);
      const heartSelectedOrNone = isHeartMesoAnatomyId(selectedId);
      const isNonHeartOrganSelected =
        !heartSelectedOrNone && selectedId !== null && selectedSystemId !== null;

      const useExplicit =
        (hasExplicitSelection || isNonHeartOrganSelected) &&
        selectedId !== null;
      const effectiveSelectedId = useExplicit ? selectedId : null;
      const explicitSystemId = useExplicit ? selectedSystemId : null;

      // Case B in Meso mode: non-heart organ is selected (e.g., skull, brain, liver, lungs, stomach, kidneys, etc.)
      const isMesoOrganIsolation =
        storeZoomScale === 'meso' && isNonHeartOrganSelected;

      // Case A in Meso mode: heart (or no organ) is selected
      const isMesoHeartMode =
        storeZoomScale === 'meso' && !isMesoOrganIsolation;

      const isZoomingIntoNonCardioOrgan =
        isMesoOrganIsolation ||
        (isNonHeartOrganSelected &&
          (isUserPinchOrWheelZooming || useExplicit));

      const allowHeartMeso =
        !isMesoOrganIsolation &&
        (isMesoHeartMode ||
          (currentLayers.circulatory.visible && !isZoomingIntoNonCardioOrgan));

      const effectiveTargetSystemId: SystemId | null = isMesoOrganIsolation
        ? selectedSystemId
        : isMesoHeartMode
          ? 'circulatory'
          : useExplicit
            ? explicitSystemId
            : aimedSystemId ?? (allowHeartMeso ? 'circulatory' : null);

      // Determine Micro routing: in Micro mode (`storeZoomScale === 'micro'`), always allow Micro
      // transition and route automatically to the Micro scene matching the selected organ's system.
      let allowMicroTransition = false;
      let activeMicroId: string | null = null;

      if (storeZoomScale === 'micro' || currentZoom >= 0.66) {
        allowMicroTransition = true;
        activeMicroId = resolveActiveMicroId(
          selectedId,
          physiologyEngine.woundSeverity,
          currentLayers,
          selectedSystemId ?? aimedSystemId ?? 'circulatory',
        );
      } else if (!isMesoOrganIsolation && !isMesoHeartMode) {
        if (useExplicit && effectiveSelectedId !== null) {
          const directMicro = resolveMicroIdForSystem(
            explicitSystemId,
            currentLayers,
          );
          const woundSkinEligible =
            physiologyEngine.woundSeverity > 0 &&
            currentLayers.integumentary.visible &&
            explicitSystemId === null;

          if (directMicro || woundSkinEligible) {
            allowMicroTransition = true;
            activeMicroId = resolveActiveMicroId(
              effectiveSelectedId,
              physiologyEngine.woundSeverity,
              currentLayers,
              explicitSystemId,
            );
          }
        } else if (aimedSystemId !== null) {
          const aimedMicro = resolveMicroIdForSystem(
            aimedSystemId,
            currentLayers,
          );
          if (aimedMicro) {
            allowMicroTransition = true;
            activeMicroId = resolveActiveMicroId(
              null,
              physiologyEngine.woundSeverity,
              currentLayers,
              aimedSystemId,
            );
          }
        } else if (currentLayers.circulatory.visible && allowHeartMeso) {
          allowMicroTransition = true;
          activeMicroId = resolveActiveMicroId(
            selectedId,
            physiologyEngine.woundSeverity,
            currentLayers,
            'circulatory',
          );
        }
      }

      // Compute smart camera focus target in world space (zero per-frame allocations)
      const heartFocusPos = getHeartFocusPos(currentSex);
      let hasFocusTarget = false;

      if (isMesoOrganIsolation && selectedId && selectedSystemId) {
        if (!hasMesoIsolatedBounds || mesoIsolatedBoundsId !== selectedId) {
          const found = computeMacroAnatomyBounds(
            lodManager,
            selectedId,
            selectedSystemId,
            _mesoIsoCenter,
            _mesoIsoSize,
          );
          if (found) {
            hasMesoIsolatedBounds = true;
            mesoIsolatedBoundsId = selectedId;
          }
        }

        if (hasMesoIsolatedBounds && mesoIsolatedBoundsId === selectedId) {
          _resolvedFocusTarget.copy(_mesoIsoCenter);
          hasFocusTarget = true;
        } else if (hasExplicitWorldPos) {
          _resolvedFocusTarget.copy(explicitWorldPos);
          hasFocusTarget = true;
        } else {
          const anchor =
            SYSTEM_FOCUS_ANCHORS[selectedSystemId] ?? MACRO_TARGET_POS;
          _resolvedFocusTarget.copy(anchor);
          hasFocusTarget = true;
        }
      } else if (
        isMesoHeartMode ||
        (!isNonHeartOrganSelected &&
          (effectiveTargetSystemId === 'circulatory' ||
            (allowHeartMeso && currentZoom >= 0.3)))
      ) {
        _resolvedFocusTarget.copy(heartFocusPos);
        hasFocusTarget = true;
      } else if (useExplicit && hasExplicitWorldPos) {
        _resolvedFocusTarget.copy(explicitWorldPos);
        hasFocusTarget = true;
      } else if (
        useExplicit &&
        selectedId &&
        selectedSystemId &&
        hasMesoIsolatedBounds &&
        mesoIsolatedBoundsId === selectedId
      ) {
        _resolvedFocusTarget.copy(_mesoIsoCenter);
        hasFocusTarget = true;
      } else if (!useExplicit && hasAimedWorldPos) {
        _resolvedFocusTarget.copy(aimedWorldPos);
        hasFocusTarget = true;
      } else if (effectiveTargetSystemId !== null) {
        const anchor = SYSTEM_FOCUS_ANCHORS[effectiveTargetSystemId];
        if (anchor) {
          _resolvedFocusTarget.copy(anchor);
          hasFocusTarget = true;
        }
      }

      // Smoothly blend target from Macro center to organ focus
      if (
        hasAtlasPinnedTarget &&
        useExplicit &&
        storeZoomScale === 'macro' &&
        currentZoom < 0.35
      ) {
        _desiredSmartTarget.copy(atlasPinnedTarget);
      } else if (hasFocusTarget) {
        const focusBlend =
          storeZoomScale === 'meso' || storeZoomScale === 'micro'
            ? 1
            : smoothstep01(0.18, 0.48, currentZoom);
        _desiredSmartTarget.lerpVectors(
          MACRO_TARGET_POS,
          _resolvedFocusTarget,
          focusBlend,
        );
      } else {
        _desiredSmartTarget.copy(MACRO_TARGET_POS);
      }

      return {
        selectedId,
        selectedSystemId,
        storeZoomScale,
        effectiveSelectedId,
        effectiveTargetSystemId,
        allowHeartMeso,
        isMesoOrganIsolation,
        isMesoHeartMode,
        isZoomingIntoNonCardioOrgan,
        allowMicroTransition,
        activeMicroId,
      };
    };

    const syncLodWithRegistry = (
      dt: number,
      pulse: number,
      zoomOverride?: number,
    ) => {
      const currentZoom =
        typeof zoomOverride === 'number'
          ? zoomOverride
          : zoomController.getCurrentZoomLevel();

      // Always restore any previous per-mesh organ isolation before running LODManager
      restoreMacroOrganIsolation(lodManager);

      const ctx = resolveSmartZoomContext(currentZoom);
      lastActiveMicroStage = ctx.storeZoomScale === 'micro' ? ctx.activeMicroId : null;

      if (ctx.storeZoomScale === 'micro') {
        // Smart & Clean "Cell / Micro" Mode:
        // Auto-sync selectedAnatomyId to the active Micro scene's primary entry in anatomyDB.ts
        // so InspectorPanel NEVER displays a stale Macro organ name (like "جمجمه") inside a Micro tissue.
        if (
          ctx.activeMicroId &&
          !isMicroCellularAnatomyId(
            ctx.activeMicroId,
            ctx.selectedId,
            currentSex,
          )
        ) {
          if (
            ctx.selectedId &&
            ctx.selectedSystemId === 'skeletal' &&
            !isMicroCellularAnatomyId('micro-skeletal', ctx.selectedId, currentSex)
          ) {
            MACRO_ANATOMY_MESH_ALIASES.osteocyte = ctx.selectedId;
          } else if (
            ctx.selectedId &&
            ctx.selectedSystemId === 'muscular' &&
            !isMicroCellularAnatomyId('micro-muscle', ctx.selectedId, currentSex)
          ) {
            MACRO_ANATOMY_MESH_ALIASES.sarcomere = ctx.selectedId;
          } else if (
            ctx.selectedId &&
            ctx.selectedSystemId === 'immune' &&
            !isMicroCellularAnatomyId('micro-lymph', ctx.selectedId, currentSex) &&
            !isMicroCellularAnatomyId('micro-immune', ctx.selectedId, currentSex)
          ) {
            MACRO_ANATOMY_MESH_ALIASES.lymph_follicle = ctx.selectedId;
          } else if (ctx.selectedId === 'liver') {
            MACRO_ANATOMY_MESH_ALIASES.hepatic_lobule = 'liver';
          } else if (
            ctx.selectedId &&
            (ctx.selectedSystemId === 'endocrine' ||
              ctx.selectedId === 'pancreas') &&
            !isMicroCellularAnatomyId(
              'micro-endocrine',
              ctx.selectedId,
              currentSex,
            )
          ) {
            MACRO_ANATOMY_MESH_ALIASES.endocrine_receptor = ctx.selectedId;
          } else if (
            ctx.selectedId &&
            ctx.selectedSystemId === 'reproductive' &&
            ctx.selectedId !== 'ovarian_follicle' &&
            ctx.selectedId !== 'seminiferous_tubule'
          ) {
            if (currentSex === 'female') {
              MACRO_ANATOMY_MESH_ALIASES.ovarian_follicle = ctx.selectedId;
            } else {
              MACRO_ANATOMY_MESH_ALIASES.seminiferous_tubule = ctx.selectedId;
            }
          }
          const primaryMicroAnatomyId = getMicroPrimaryAnatomyId(
            ctx.activeMicroId,
            currentSex,
          );
          if (ctx.selectedId !== primaryMicroAnatomyId) {
            internalPointerSelectInProgress = true;
            gameStore.getState().setSelectedAnatomyId(primaryMicroAnatomyId);
            internalPointerSelectInProgress = false;
            ctx.selectedId = primaryMicroAnatomyId;
          }
        }

        // Force active Micro module layer visible and ensure 100% Micro weight
        let microSystemId: SystemId | null = null;
        for (let i = 0; i < SCENE_MODULES.length; i += 1) {
          const mod = SCENE_MODULES[i];
          if (mod.scale === 'micro' && mod.id === ctx.activeMicroId) {
            microSystemId = mod.systemId;
            break;
          }
        }
        const effectiveLayers = buildEffectiveLayersMap(
          currentLayers,
          null,
          microSystemId,
        );
        const microZoom = Math.max(currentZoom, 0.85);

        lodManager.update(
          microZoom,
          effectiveLayers,
          currentQuality,
          currentSex,
          dt,
          pulse,
          ctx.selectedId,
          ctx.activeMicroId,
          {
            allowHeartMeso: false,
            zoomScale: 'micro',
            explicitMesoPreset: false,
            isZoomingIntoNonCardioOrgan: false,
            allowMicroTransition: true,
            fallbackSystemId: ctx.effectiveTargetSystemId,
            microFocusTarget: controls.target,
          },
        );

        // Strictly hide ALL Macro system groups AND heartMeso so ZERO Macro geometry leaks into Micro
        for (let i = 0; i < SCENE_MODULES.length; i += 1) {
          const mod = SCENE_MODULES[i];
          const group = lodManager.getModuleGroup(mod.id);
          if (!group) continue;
          if (mod.scale === 'macro' || mod.scale === 'meso') {
            group.visible = false;
          } else if (mod.scale === 'micro') {
            group.visible = mod.id === ctx.activeMicroId;
          }
        }
        return;
      }

      if (
        ctx.isMesoOrganIsolation &&
        ctx.selectedId !== null &&
        ctx.selectedSystemId !== null
      ) {
        // Case B in Meso Mode: A non-heart organ is selected (e.g., Skull, Brain, Liver, Lungs, Kidneys, Stomach, etc.)
        const effectiveLayers = buildEffectiveLayersMap(
          currentLayers,
          ctx.selectedSystemId,
          null,
        );

        lodManager.update(
          0.22,
          effectiveLayers,
          currentQuality,
          currentSex,
          dt,
          pulse,
          ctx.selectedId,
          null,
          {
            allowHeartMeso: false,
            zoomScale: 'meso',
            explicitMesoPreset: false,
            isZoomingIntoNonCardioOrgan: true,
            allowMicroTransition: false,
            fallbackSystemId: ctx.selectedSystemId,
            microFocusTarget: controls.target,
          },
        );

        // Strictly hide heartMeso and isolate ONLY the meshes matching selectedAnatomyId
        applyMacroOrganIsolation(
          lodManager,
          ctx.selectedId,
          ctx.selectedSystemId,
        );

        // Compute exact world bounding box of the isolated organ now that its Macro group is built
        if (
          !hasMesoIsolatedBounds ||
          mesoIsolatedBoundsId !== ctx.selectedId
        ) {
          const found = computeMacroAnatomyBounds(
            lodManager,
            ctx.selectedId,
            ctx.selectedSystemId,
            _mesoIsoCenter,
            _mesoIsoSize,
          );
          if (found) {
            hasMesoIsolatedBounds = true;
            mesoIsolatedBoundsId = ctx.selectedId;
            _resolvedFocusTarget.copy(_mesoIsoCenter);
            _desiredSmartTarget.copy(_mesoIsoCenter);
          }
        }

        // Smoothly frame camera distance to fit the isolated organ's bounding box in Meso range
        if (pendingMesoOrganFraming && hasMesoIsolatedBounds) {
          pendingMesoOrganFraming = false;
          const radius = Math.max(0.06, _mesoIsoSize.length() * 0.5);
          const idealDist = THREE.MathUtils.clamp(
            radius * 2.2 + 0.32,
            0.45,
            1.12,
          );
          const idealMesoZoom = THREE.MathUtils.clamp(
            zoomController.distanceToZoom(idealDist),
            0.38,
            0.62,
          );
          zoomController.syncFromStore(idealMesoZoom);
        }
        return;
      }

      if (ctx.isMesoHeartMode) {
        // Case A in Meso Mode: Heart selected (or no organ selected) -> show 4-chamber heartMeso cutaway centered
        const effectiveLayers = buildEffectiveLayersMap(
          currentLayers,
          null,
          'circulatory',
        );

        lodManager.update(
          0.5,
          effectiveLayers,
          currentQuality,
          currentSex,
          dt,
          pulse,
          ctx.selectedId,
          null,
          {
            allowHeartMeso: true,
            zoomScale: 'meso',
            explicitMesoPreset: true,
            isZoomingIntoNonCardioOrgan: false,
            allowMicroTransition: false,
            fallbackSystemId: 'circulatory',
            microFocusTarget: controls.target,
          },
        );

        for (let i = 0; i < SCENE_MODULES.length; i += 1) {
          const mod = SCENE_MODULES[i];
          const group = lodManager.getModuleGroup(mod.id);
          if (!group) continue;
          if (mod.scale === 'meso') {
            group.visible = true;
          } else {
            group.visible = false;
          }
        }
        return;
      }

      // Macro Mode (`zoomScale === 'macro'`): Full normal visibility across active layers
      lodManager.update(
        currentZoom,
        currentLayers,
        currentQuality,
        currentSex,
        dt,
        pulse,
        ctx.selectedId,
        ctx.activeMicroId,
        {
          allowHeartMeso: ctx.allowHeartMeso,
          zoomScale: ctx.storeZoomScale,
          explicitMesoPreset: false,
          isZoomingIntoNonCardioOrgan: ctx.isZoomingIntoNonCardioOrgan,
          allowMicroTransition: ctx.allowMicroTransition,
          fallbackSystemId: ctx.effectiveTargetSystemId,
          microFocusTarget: controls.target,
        },
      );
    };

    const renderSingleFrame = (syncLod = false) => {
      if (disposed || isContextLost || isDocumentHidden) return;
      if (currentGameMode === 'hero_arena') {
        if (heroArenaGroup) {
          updateCellularHeroScene(
            heroArenaGroup,
            0,
            currentHero,
            heroInputState,
            camera,
          );
        }
        renderer.render(scene, camera);
        pushTelemetry(performance.now(), true);
        return;
      }
      if (syncLod) {
        syncSharedTargets(0);
        syncLodWithRegistry(0, lastPulse);
        syncAdaptiveInstanceBudget();
      }
      renderer.render(scene, camera);
      pushTelemetry(performance.now(), true);
    };

    const updateScene = (dt: number, zoomOverride?: number) => {
      const phys = physiologyEngine.getSnapshot();
      const pulse = phys.status === 'arrest' ? 0 : phys.pulse;
      lastPulse = pulse;

      syncSharedTargets(dt);
      syncLodWithRegistry(dt, pulse, zoomOverride);
      syncAdaptiveInstanceBudget();
    };

    const stopLoop = () => {
      if (frameId) {
        window.cancelAnimationFrame(frameId);
        frameId = 0;
      }
      if (timeoutId) {
        window.clearTimeout(timeoutId);
        timeoutId = 0;
      }
      governor.reset(false);
    };

    const tick = (now: number) => {
      if (isRenderSleeping()) return;
      // Pause heavy 3D WebGL rendering while a fullscreen V2/V3 modal covers the canvas (mobile thermal & battery protection)
      const curV2Modal = v2ExpansionStore.getState().activeV2Modal;
      if (curV2Modal !== 'none' && curV2Modal !== 'storyDirector') {
        timeoutId = window.setTimeout(() => {
          timeoutId = 0;
          if (!isRenderSleeping()) {
            frameId = window.requestAnimationFrame(tick);
          }
        }, 250);
        return;
      }

      const frame = governor.beginFrame(now);
      if (!frame.shouldRender) {
        frameId = window.requestAnimationFrame(tick);
        return;
      }

      const dt = clampDt(frame.dt);
      currentFps = Math.round(frame.fps);

      if (frame.tierChanged) {
        syncRendererPixelRatio();
        instanceBudgetDirty = true;
      }

      // Phase 61: Isolated Cellular Hero Arena frame loop (respects PerformanceGovernor & DPR)
      if (currentGameMode === 'hero_arena') {
        if (!heroArenaGroup) {
          enterHeroArenaMode();
        }
        if (heroArenaGroup) {
          updateCellularHeroScene(
            heroArenaGroup,
            dt,
            currentHero,
            heroInputState,
            camera,
          );
        }
        if (!isPaused && gameStore.getState().screen === 'playing') {
          bioAudioEngine.update(dt, physiologyEngine);
        }
        renderer.render(scene, camera);
        pushTelemetry(now);

        if (isSoftwareGl) {
          scheduleAfterSoftwareDraw(() => {
            if (!isRenderSleeping()) {
              frameId = window.requestAnimationFrame(tick);
            }
          });
        } else {
          frameId = window.requestAnimationFrame(tick);
        }
        return;
      }

      let frameZoomOverride: number | undefined;

      if (isAtlasFlying) {
        // Resolve exact Macro bounding box once transitioning back into Macro builds the target group
        if (pendingMacroBoxReq !== null) {
          const resolved = resolveMacroFlyFraming(
            pendingMacroBoxReq.anatomyId,
            pendingMacroBoxReq.systemId,
            'macro',
          );
          if (resolved) {
            pendingMacroBoxReq = null;
          }
        }

        const flyLerp =
          dt > 0 ? 1 - Math.exp(-ATLAS_FLY_DAMP_LAMBDA * dt) : 1;
        controls.target.lerp(_flyDesiredTarget, flyLerp);
        camera.position.lerp(_flyDesiredCamPos, flyLerp);
        camera.lookAt(controls.target);

        const flyDist = camera.position.distanceTo(controls.target);
        const flyZoom = zoomController.distanceToZoom(flyDist);
        frameZoomOverride = flyZoom;
        prevZoomLevel = flyZoom;

        isSyncingZoomFromCamera = true;
        gameStore.getState().setZoomLevel(flyZoom);
        isSyncingZoomFromCamera = false;

        const targetErrSq = controls.target.distanceToSquared(_flyDesiredTarget);
        const camErrSq = camera.position.distanceToSquared(_flyDesiredCamPos);
        if (targetErrSq < 0.00008 && camErrSq < 0.0003) {
          controls.target.copy(_flyDesiredTarget);
          camera.position.copy(_flyDesiredCamPos);
          camera.lookAt(controls.target);
          isAtlasFlying = false;
          pendingMacroBoxReq = null;
          frameZoomOverride = atlasTargetZoom;
          prevZoomLevel = atlasTargetZoom;
          isSyncingZoomFromCamera = true;
          gameStore.getState().setZoomLevel(atlasTargetZoom);
          isSyncingZoomFromCamera = false;
        }
      } else {
        controls.update();

        // Preserve current target before ZoomController updates zoom distance
        _preZoomTarget.copy(controls.target);
        zoomController.update(dt, now);

        // Undo ZoomController's default chest-target drift so Smart Context-Aware Zoom
        // steers smoothly toward the aimed/selected organ (or holds current target on miss)
        _undoZoomDelta.copy(controls.target).sub(_preZoomTarget);
        if (_undoZoomDelta.lengthSq() > 1e-12) {
          controls.target.sub(_undoZoomDelta);
          camera.position.sub(_undoZoomDelta);
        }

        const currentZoom = zoomController.getCurrentZoomLevel();
        const isZoomingIn = currentZoom > prevZoomLevel + 0.0004;

        // Release Atlas pinned organ target if user manually zooms all the way out
        if (hasAtlasPinnedTarget && currentZoom < 0.08) {
          hasAtlasPinnedTarget = false;
        }

        // Reset center-raycast aim lock when zooming back out into Macro
        if (currentZoom < AIM_RESET_ZOOM) {
          aimedSystemId = null;
          hasAimedWorldPos = false;
          hasSampledCrossThreshold = false;
          if (gameStore.getState().zoomScale !== 'meso') {
            explicitMesoPresetActive = false;
          }
        } else if (
          !hasExplicitSelection ||
          gameStore.getState().selectedAnatomyId === null
        ) {
          const crossedStart =
            prevZoomLevel < CENTER_RAYCAST_THRESHOLD_ZOOM &&
            currentZoom >= CENTER_RAYCAST_THRESHOLD_ZOOM;
          const crossedMeso =
            prevZoomLevel < MESO_ENTRY_SAMPLE_ZOOM &&
            currentZoom >= MESO_ENTRY_SAMPLE_ZOOM;

          if (
            crossedStart ||
            crossedMeso ||
            (!hasSampledCrossThreshold &&
              currentZoom >= CENTER_RAYCAST_THRESHOLD_ZOOM)
          ) {
            hasSampledCrossThreshold = true;
            sampleCenterScreenMacroTarget(now, true);
          } else if (isZoomingIn && currentZoom < AIM_LOCK_ZOOM) {
            sampleCenterScreenMacroTarget(now, false);
          }
        }
        prevZoomLevel = currentZoom;

        // Compute smart camera target and glide smoothly without changing zoom distance
        resolveSmartZoomContext(currentZoom);
        const targetLerp =
          dt > 0 ? 1 - Math.exp(-SMART_TARGET_DAMP_LAMBDA * dt) : 1;
        _smartTargetDelta
          .copy(_desiredSmartTarget)
          .sub(controls.target)
          .multiplyScalar(targetLerp);
        if (_smartTargetDelta.lengthSq() > 1e-10) {
          controls.target.add(_smartTargetDelta);
          camera.position.add(_smartTargetDelta);
          camera.lookAt(controls.target);
        }
      }

      updateScene(dt, frameZoomOverride);
      if (!isPaused && gameStore.getState().screen === 'playing') {
        bioAudioEngine.update(dt, physiologyEngine);
      }
      applyBioPolisV2SceneEffects(renderer, scene, physiologyEngine, now);
      renderer.render(scene, camera);
      pushTelemetry(now);

      if (isSoftwareGl) {
        scheduleAfterSoftwareDraw(() => {
          if (!isRenderSleeping()) {
            frameId = window.requestAnimationFrame(tick);
          }
        });
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    const startLoop = () => {
      stopLoop();
      if (isRenderSleeping()) return;
      frameId = window.requestAnimationFrame(tick);
    };

    // Initial lazy-instantiate (only visible Macro layers, or Hero Arena if launched directly) + first paint
    if (currentGameMode === 'hero_arena') {
      enterHeroArenaMode();
    } else {
      syncSharedTargets(0);
      syncLodWithRegistry(0, 0);
      syncAdaptiveInstanceBudget();
      const pendingFocusOnMount = gameStore.getState().cameraFocusRequest;
      if (pendingFocusOnMount !== null) {
        startCameraFocusRequest(pendingFocusOnMount);
      }
    }
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    renderSingleFrame(false);
    if (!isRenderSleeping()) {
      startLoop();
    }

    // 8. Smart Render Sleep on Tab/Page Visibility Change (Battery & Thermal Protection)
    const handleVisibilityChange = () => {
      if (disposed) return;
      isDocumentHidden = document.hidden === true;
      bioAudioEngine.setPlaybackActive(!isPaused && !isDocumentHidden);
      if (isDocumentHidden) {
        stopLoop();
        pushTelemetry(performance.now(), true);
      } else if (!isPaused && !isContextLost) {
        zoomController.syncFromStore(gameStore.getState().zoomLevel);
        startLoop();
      } else if (!isContextLost) {
        renderSingleFrame(false);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // 9. WebGL Context Loss & Recovery Handlers (Mobile Zero-Crash Protection)
    const handleContextLost = (event: Event) => {
      event.preventDefault();
      isContextLost = true;
      stopLoop();
    };

    const handleContextRestored = () => {
      if (disposed) return;
      isContextLost = false;
      governor.reset(false);
      syncRendererPixelRatio(true);
      renderer.shadowMap.needsUpdate = true;
      buildStudioEnvironment();
      disposeActiveSystemGroups();
      lodManager.disposeAll();
      lodManager.registerRegistryModules(SCENE_MODULES);
      if (currentGameMode === 'hero_arena') {
        enterHeroArenaMode();
      } else {
        syncSharedTargets(0);
        syncLodWithRegistry(0, lastPulse);
        syncAdaptiveInstanceBudget();
      }
      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }
      renderSingleFrame(false);
      if (!isRenderSleeping()) {
        startLoop();
      }
    };

    // 10. Optimized Tap/Click Raycasting (ONLY against visible active-scale groups & active LOD layer)
    const activePointers = new Set<number>();
    let tapPointerId: number | null = null;
    let pointerDownX = 0;
    let pointerDownY = 0;
    let maxActivePointers = 0;
    let multiTouchDetected = false;
    let lastAcceptedTapMs = -Infinity;

    const handlePointerDown = (event: PointerEvent) => {
      if (isRenderSleeping() || currentGameMode === 'hero_arena') return;
      if (event.pointerType === 'mouse' && event.button !== 0) return;

      activePointers.add(event.pointerId);
      if (activePointers.size > maxActivePointers) {
        maxActivePointers = activePointers.size;
      }
      if (activePointers.size > 1) {
        multiTouchDetected = true;
        tapPointerId = null;
        cancelAtlasFly();
        return;
      }

      cancelAtlasFly();
      multiTouchDetected = false;
      maxActivePointers = 1;
      tapPointerId = event.pointerId;
      pointerDownX = event.clientX;
      pointerDownY = event.clientY;
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (tapPointerId === null || event.pointerId !== tapPointerId) return;
      const moveDist = Math.hypot(
        event.clientX - pointerDownX,
        event.clientY - pointerDownY,
      );
      if (moveDist > TAP_MAX_DISTANCE_PX) {
        tapPointerId = null;
      }
    };

    const handlePointerCancel = (event: PointerEvent) => {
      activePointers.delete(event.pointerId);
      if (event.pointerId === tapPointerId) {
        tapPointerId = null;
      }
      if (activePointers.size === 0) {
        multiTouchDetected = false;
        maxActivePointers = 0;
      }
    };

    const handlePointerUp = (event: PointerEvent) => {
      activePointers.delete(event.pointerId);
      const isMatchingPointer = tapPointerId === event.pointerId;
      const gestureMaxPointers = maxActivePointers;
      const gestureWasMultiTouch = multiTouchDetected;

      if (event.pointerId === tapPointerId) {
        tapPointerId = null;
      }
      if (activePointers.size === 0) {
        multiTouchDetected = false;
        maxActivePointers = 0;
      }

      if (
        !isMatchingPointer ||
        isRenderSleeping() ||
        currentGameMode === 'hero_arena' ||
        gameStore.getState().screen !== 'playing'
      ) {
        return;
      }

      const nowMs = performance.now();
      const isValidTap = evaluateTouchTap({
        startX: pointerDownX,
        startY: pointerDownY,
        endX: event.clientX,
        endY: event.clientY,
        maxActivePointers: gestureMaxPointers,
        multiTouchDetected: gestureWasMultiTouch,
        nowMs,
        lastAcceptedTapMs,
      });
      if (!isValidTap) {
        return;
      }
      lastAcceptedTapMs = nowMs;

      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      // Only raycast against currently visible active-scale groups on the active LOD layer (1/2/3)
      const activeScaleGroups = lodManager.getVisibleActiveGroups();
      if (activeScaleGroups.length === 0) return;

      const currentStoreZoomScale = gameStore.getState().zoomScale;
      const inMesoIsoForLayer =
        currentStoreZoomScale === 'meso' &&
        !isHeartMesoAnatomyId(gameStore.getState().selectedAnatomyId);
      raycaster.layers.set(getRaycastLayerForScale(currentStoreZoomScale));
      if (inMesoIsoForLayer) {
        raycaster.layers.enable(LOD_RAYCAST_LAYERS.macro);
      }

      pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const intersections = raycaster.intersectObjects(activeScaleGroups, true);

      const inMesoOrganIsolation =
        gameStore.getState().zoomScale === 'meso' &&
        !isHeartMesoAnatomyId(gameStore.getState().selectedAnatomyId);

      let fallbackOuterId: string | null = null;
      let fallbackOuterPoint: THREE.Vector3 | null = null;
      let pickedAnatomyId: string | null = null;
      let pickedHitPoint: THREE.Vector3 | null = null;

      for (let i = 0; i < intersections.length; i += 1) {
        const hitObj = intersections[i].object;
        if (!isObjectChainVisible(hitObj) || !isMaterialClickable(hitObj)) {
          continue;
        }

        const anatomyId = findAnatomyIdFromObject(hitObj);
        if (!anatomyId) {
          continue;
        }

        if (
          !inMesoOrganIsolation &&
          !isAnatomyLayerClickable(anatomyId, hitObj, currentLayers)
        ) {
          continue;
        }

        if (anatomyId === 'integumentary') {
          if (!fallbackOuterId) {
            fallbackOuterId = anatomyId;
            fallbackOuterPoint = intersections[i].point;
          }
          continue;
        }

        pickedAnatomyId = anatomyId;
        pickedHitPoint = intersections[i].point;
        break;
      }

      const finalId = pickedAnatomyId ?? fallbackOuterId;
      const finalPoint = pickedHitPoint ?? fallbackOuterPoint;
      if (finalId) {
        hasExplicitSelection = true;
        hasAtlasPinnedTarget = false;
        if (finalPoint && zoomController.getCurrentZoomLevel() < 0.55) {
          explicitWorldPos.copy(finalPoint);
          explicitWorldPos.x = THREE.MathUtils.clamp(explicitWorldPos.x, -0.48, 0.48);
          explicitWorldPos.y = THREE.MathUtils.clamp(explicitWorldPos.y, 0.18, 1.82);
          explicitWorldPos.z = THREE.MathUtils.clamp(explicitWorldPos.z, -0.28, 0.28);
          hasExplicitWorldPos = true;
        }
        internalPointerSelectInProgress = true;
        gameStore.getState().setSelectedAnatomyId(finalId);
        internalPointerSelectInProgress = false;
      }
    };

    const handleZoomInputStart = (event: Event) => {
      if (isRenderSleeping() || currentGameMode === 'hero_arena') return;
      cancelAtlasFly();
      if (event.type === 'wheel') {
        const wheelEvt = event as WheelEvent;
        isUserPinchOrWheelZooming = true;
        if (zoomController.getCurrentZoomLevel() < 0.33) {
          explicitMesoPresetActive = false;
        }
        if (wheelEvt.deltaY >= 0) return;
      } else if (event.type === 'touchstart') {
        const touchEvt = event as TouchEvent;
        if (!touchEvt.touches || touchEvt.touches.length < 2) return;
        isUserPinchOrWheelZooming = true;
        if (zoomController.getCurrentZoomLevel() < 0.33) {
          explicitMesoPresetActive = false;
        }
      }
      if (hasExplicitSelection && gameStore.getState().selectedAnatomyId !== null) {
        return;
      }
      const zoomNow = zoomController.getCurrentZoomLevel();
      if (zoomNow >= AIM_LOCK_ZOOM) return;
      sampleCenterScreenMacroTarget(performance.now(), false);
    };

    const canvasEl = renderer.domElement;
    canvasEl.addEventListener('webglcontextlost', handleContextLost, false);
    canvasEl.addEventListener(
      'webglcontextrestored',
      handleContextRestored,
      false,
    );
    canvasEl.addEventListener('pointerdown', handlePointerDown);
    canvasEl.addEventListener('pointermove', handlePointerMove, { passive: true });
    canvasEl.addEventListener('pointerup', handlePointerUp);
    canvasEl.addEventListener('pointercancel', handlePointerCancel);
    canvasEl.addEventListener('wheel', handleZoomInputStart, { passive: true });
    canvasEl.addEventListener('touchstart', handleZoomInputStart, { passive: false });

    // 11. Window Resize Handling
    const handleResize = () => {
      if (disposed || isContextLost) return;
      const nextWidth = container.clientWidth || window.innerWidth;
      const nextHeight = container.clientHeight || window.innerHeight;
      camera.aspect = nextWidth / nextHeight;
      camera.updateProjectionMatrix();
      activeDpr = resolveOptimalPixelRatio(
        currentQuality,
        governor.getAdaptiveScale(),
        isSoftwareGl,
      );
      renderer.setPixelRatio(activeDpr);
      renderer.setSize(nextWidth, nextHeight);
      if (isPaused && !isDocumentHidden) {
        renderSingleFrame(false);
      }
    };
    window.addEventListener('resize', handleResize);

    // 12. Reactive Sync Controller (without recreating WebGL context)
    const controller: SceneController = {
      setQuality(quality: GraphicsQuality) {
        if (currentQuality === quality) return;
        currentQuality = quality;
        if (disposed) return;
        governor.reset(true);
        syncRendererPixelRatio(true);
        hasMesoIsolatedBounds = false;
        disposeActiveSystemGroups();
        if (currentGameMode === 'hero_arena') {
          enterHeroArenaMode();
        }
        if (isPaused && !isDocumentHidden && !isContextLost) {
          renderSingleFrame(true);
        }
      },
      setActiveLayers(layers: ActiveLayersMap) {
        currentLayers = layers;
        if (disposed) return;
        if (
          currentGameMode === 'simulator' &&
          isPaused &&
          !isDocumentHidden &&
          !isContextLost
        ) {
          renderSingleFrame(true);
        }
      },
      setPaused(paused: boolean) {
        if (isPaused === paused) return;
        isPaused = paused;
        controls.enabled = !paused && currentGameMode !== 'hero_arena';
        bioAudioEngine.setPlaybackActive(!paused && !isDocumentHidden);
        if (paused) {
          stopLoop();
          renderSingleFrame(false);
        } else {
          if (currentGameMode !== 'hero_arena') {
            zoomController.syncFromStore(gameStore.getState().zoomLevel);
          }
          startLoop();
        }
      },
      setSex(nextSex: AnatomySex) {
        if (currentSex === nextSex) return;
        currentSex = nextSex;
        if (disposed) return;
        hasMesoIsolatedBounds = false;
        disposeActiveSystemGroups();
        if (
          currentGameMode === 'simulator' &&
          isPaused &&
          !isDocumentHidden &&
          !isContextLost
        ) {
          renderSingleFrame(true);
        }
      },
      setFpsCap(cap: FpsCap) {
        governor.setFpsCap(cap);
        currentFps = cap;
      },
      setAutoOptimizeMobile(enabled: boolean) {
        const tierRestored = governor.setAutoOptimize(enabled);
        if (disposed) return;
        if (tierRestored) {
          syncRendererPixelRatio(true);
          instanceBudgetDirty = true;
          if (isPaused && !isDocumentHidden && !isContextLost) {
            renderSingleFrame(true);
          }
        }
      },
      setGameMode(mode: ActiveGameMode) {
        if (currentGameMode === mode) return;
        currentGameMode = mode;
        if (disposed) return;
        if (mode === 'hero_arena') {
          enterHeroArenaMode();
        } else {
          exitHeroArenaMode();
          if (mode === 'code_red_115') {
            const state = gameStore.getState();
            lastHandledCodeRedDiveNonce = state.codeRedDiveNonce;
            lastCodeRedPerspective = state.codeRedPerspective;
            startCodeRedTransition(
              state.codeRedPerspective,
              state.activeCodeRedAction,
            );
          }
        }
        if (isPaused && !isDocumentHidden && !isContextLost) {
          renderSingleFrame(false);
        }
      },
      setSelectedHero(hero: HeroType) {
        if (currentHero === hero) return;
        currentHero = hero;
        if (disposed) return;
        if (
          currentGameMode === 'hero_arena' &&
          isPaused &&
          !isDocumentHidden &&
          !isContextLost
        ) {
          renderSingleFrame(false);
        }
      },
      setHeroMission(
        mission: ActiveHeroMission,
        runNonce: number,
        bossId?: BossId,
      ) {
        const nextBossId: BossId = bossId ?? currentBossId;
        if (
          currentHeroMission === mission &&
          currentMissionRunNonce === runNonce &&
          currentBossId === nextBossId
        ) {
          return;
        }
        currentHeroMission = mission;
        currentMissionRunNonce = runNonce;
        currentBossId = nextBossId;
        prevOxygenMissionStatus = 'idle';
        prevImmuneMissionStatus = 'idle';
        prevPlateletMissionStatus = 'idle';
        prevWaveDefenseStatus = 'idle';
        prevBossFightStatus = 'idle';
        prevAbcdeStatus = 'idle';
        if (disposed) return;
        if (currentGameMode === 'hero_arena' && heroArenaGroup) {
          syncCellularHeroMission(
            heroArenaGroup,
            currentHeroMission,
            currentMissionRunNonce,
            currentQuality,
            missionCallbacks,
            currentBossId,
          );
          if (isPaused && !isDocumentHidden && !isContextLost) {
            renderSingleFrame(false);
          }
        }
      },
      dispose() {
        disposed = true;
        stopLoop();
        bioAudioEngine.setPlaybackActive(false);
        if (heroArenaGroup) {
          scene.remove(heroArenaGroup);
          disposeCellularHeroScene(heroArenaGroup);
          heroArenaGroup = null;
        }
        resetHeroInputState();
        window.removeEventListener('pointerdown', handleFirstAudioGesture, true);
        window.removeEventListener('keydown', handleFirstAudioGesture, true);
        unsubscribeStore();
        zoomController.dispose();
        disposeActiveSystemGroups();
        lodManager.disposeAll();
        disposeObject3D(scene);
        resetPerformanceTelemetry();
        document.removeEventListener(
          'visibilitychange',
          handleVisibilityChange,
        );
        canvasEl.removeEventListener(
          'webglcontextlost',
          handleContextLost,
          false,
        );
        canvasEl.removeEventListener(
          'webglcontextrestored',
          handleContextRestored,
          false,
        );
        canvasEl.removeEventListener('pointerdown', handlePointerDown);
        canvasEl.removeEventListener('pointermove', handlePointerMove);
        canvasEl.removeEventListener('pointerup', handlePointerUp);
        canvasEl.removeEventListener('pointercancel', handlePointerCancel);
        canvasEl.removeEventListener('wheel', handleZoomInputStart);
        canvasEl.removeEventListener('touchstart', handleZoomInputStart);
        window.removeEventListener('resize', handleResize);
        controls.removeEventListener('start', cancelAtlasFly);
        controls.dispose();
        scene.environment = null;
        if (envRenderTarget) {
          envRenderTarget.dispose();
          envRenderTarget = null;
        }
        resetCutawayRevisionCache();
      renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      },
    };

    controllerRef.current = controller;

    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
  }, []);

  useEffect(() => {
    controllerRef.current?.setQuality(graphicsQuality);
  }, [graphicsQuality]);

  useEffect(() => {
    controllerRef.current?.setActiveLayers(activeLayers);
  }, [activeLayers]);

  useEffect(() => {
    controllerRef.current?.setPaused(screen !== 'playing');
  }, [screen]);

  useEffect(() => {
    controllerRef.current?.setSex(sex);
  }, [sex]);

  useEffect(() => {
    controllerRef.current?.setFpsCap(fpsCap);
  }, [fpsCap]);

  useEffect(() => {
    controllerRef.current?.setAutoOptimizeMobile(autoOptimizeMobile);
  }, [autoOptimizeMobile]);

  useEffect(() => {
    controllerRef.current?.setGameMode(activeGameMode);
  }, [activeGameMode]);

  useEffect(() => {
    controllerRef.current?.setSelectedHero(selectedHero);
  }, [selectedHero]);

  useEffect(() => {
    controllerRef.current?.setHeroMission(
      activeHeroMission,
      activeMissionRunNonce,
      selectedBossId,
    );
  }, [activeHeroMission, activeMissionRunNonce, selectedBossId]);

  return (
    <div
      ref={containerRef}
      aria-label="صحنه سه‌بعدی زیست‌شهر"
      className="bio-canvas-container fixed inset-0 z-0 overflow-hidden bg-[#050a14] touch-none select-none overscroll-none"
    />
  );
}

export default BioScene;
