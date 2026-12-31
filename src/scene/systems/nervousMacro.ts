import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';
import {
  SCRATCH_COLOR,
  SCRATCH_VEC3,
  freezeStaticTransforms,
} from '../memoryUtils';

interface NervousQualityPreset {
  cerebrumWidthSegs: number;
  cerebrumHeightSegs: number;
  cerebellumWidthSegs: number;
  cerebellumHeightSegs: number;
  stemTubularSegs: number;
  stemRadialSegs: number;
  cordTubularSegs: number;
  cordRadialSegs: number;
  nerveTubularSegs: number;
  nerveRadialSegs: number;
  twigTubularSegs: number;
  twigRadialSegs: number;
  intercostalPairs: number;
  includeFineTwigs: boolean;
  impulseInstanceCount: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, NervousQualityPreset> = {
  low: {
    cerebrumWidthSegs: 32,
    cerebrumHeightSegs: 24,
    cerebellumWidthSegs: 22,
    cerebellumHeightSegs: 16,
    stemTubularSegs: 14,
    stemRadialSegs: 10,
    cordTubularSegs: 26,
    cordRadialSegs: 7,
    nerveTubularSegs: 18,
    nerveRadialSegs: 5,
    twigTubularSegs: 8,
    twigRadialSegs: 4,
    intercostalPairs: 7,
    includeFineTwigs: false,
    impulseInstanceCount: 34,
  },
  medium: {
    cerebrumWidthSegs: 48,
    cerebrumHeightSegs: 36,
    cerebellumWidthSegs: 32,
    cerebellumHeightSegs: 24,
    stemTubularSegs: 20,
    stemRadialSegs: 14,
    cordTubularSegs: 38,
    cordRadialSegs: 9,
    nerveTubularSegs: 26,
    nerveRadialSegs: 7,
    twigTubularSegs: 12,
    twigRadialSegs: 5,
    intercostalPairs: 9,
    includeFineTwigs: true,
    impulseInstanceCount: 52,
  },
  high: {
    cerebrumWidthSegs: 64,
    cerebrumHeightSegs: 48,
    cerebellumWidthSegs: 42,
    cerebellumHeightSegs: 30,
    stemTubularSegs: 28,
    stemRadialSegs: 18,
    cordTubularSegs: 50,
    cordRadialSegs: 10,
    nerveTubularSegs: 34,
    nerveRadialSegs: 8,
    twigTubularSegs: 14,
    twigRadialSegs: 6,
    intercostalPairs: 11,
    includeFineTwigs: true,
    impulseInstanceCount: 68,
  },
};

interface NervousSexSpec {
  // Cranial landmarks matching skeletalAxial skullGroup
  headBaseY: number;
  headHeight: number;
  skullWidth: number;
  skullHeight: number;
  skullDepth: number;

  // Spine & vertebral canal S-curve landmarks matching skeletalAxial spineGroup
  sacrumBottomY: number;
  lumbarStartY: number;
  thoracicStartY: number;
  cervicalStartY: number;
  cervicalEndY: number;
  spineBaseZ: number;
  lumbarLordosisZ: number;
  thoracicKyphosisZ: number;
  cervicalLordosisZ: number;
  vertebraScale: number;

  // Thoracic ribcage envelope for intercostal nerve tracts
  ribTopY: number;
  ribBottomY: number;
  ribMaxHalfWidth: number;
  ribFrontMaxZ: number;

  // Shoulder & upper limb pivots matching integumentaryMacro & skeletalAppendicular
  cervicalPlexusExitX: number;
  axillaryX: number;
  axillaryY: number;
  shoulderX: number;
  shoulderY: number;
  shoulderZ: number;
  armAbduction: number;
  upperArmLength: number;
  forearmLength: number;
  brachialOffsetX: number;
  forearmSplitX: number;

  // Pelvis & lower limb landmarks (exact Q-angle inside thigh & shin shells)
  hipSocketX: number;
  hipSocketY: number;
  kneeX: number;
  kneeY: number;
  ankleX: number;
  ankleY: number;
  femoralMedialOffset: number;
  footArchLength: number;
}

const MALE_NERVOUS_SPEC: NervousSexSpec = {
  headBaseY: 1.545,
  headHeight: 0.242,
  skullWidth: 0.072,
  skullHeight: 0.078,
  skullDepth: 0.088,

  sacrumBottomY: 0.852,
  lumbarStartY: 0.935,
  thoracicStartY: 1.115,
  cervicalStartY: 1.438,
  cervicalEndY: 1.588,
  spineBaseZ: -0.042,
  lumbarLordosisZ: 0.011,
  thoracicKyphosisZ: -0.022,
  cervicalLordosisZ: 0.016,
  vertebraScale: 1.0,

  ribTopY: 1.375,
  ribBottomY: 1.11,
  ribMaxHalfWidth: 0.138,
  ribFrontMaxZ: 0.078,

  cervicalPlexusExitX: 0.036,
  axillaryX: 0.166,
  axillaryY: 1.356,
  shoulderX: 0.214,
  shoulderY: 1.375,
  shoulderZ: -0.008,
  armAbduction: 0.145,
  upperArmLength: 0.285,
  forearmLength: 0.26,
  brachialOffsetX: 0.012,
  forearmSplitX: 0.01,

  hipSocketX: 0.098,
  hipSocketY: 0.855,
  kneeX: 0.102,
  kneeY: 0.475,
  ankleX: 0.104,
  ankleY: 0.082,
  femoralMedialOffset: 0.018,
  footArchLength: 0.072,
};

const FEMALE_NERVOUS_SPEC: NervousSexSpec = {
  headBaseY: 1.495,
  headHeight: 0.228,
  skullWidth: 0.064,
  skullHeight: 0.072,
  skullDepth: 0.081,

  sacrumBottomY: 0.848,
  lumbarStartY: 0.925,
  thoracicStartY: 1.09,
  cervicalStartY: 1.388,
  cervicalEndY: 1.535,
  spineBaseZ: -0.028,
  lumbarLordosisZ: 0.009,
  thoracicKyphosisZ: -0.02,
  cervicalLordosisZ: 0.014,
  vertebraScale: 0.87,

  ribTopY: 1.326,
  ribBottomY: 1.08,
  ribMaxHalfWidth: 0.114,
  ribFrontMaxZ: 0.064,

  cervicalPlexusExitX: 0.03,
  axillaryX: 0.134,
  axillaryY: 1.318,
  shoulderX: 0.172,
  shoulderY: 1.335,
  shoulderZ: -0.008,
  armAbduction: 0.185,
  upperArmLength: 0.265,
  forearmLength: 0.242,
  brachialOffsetX: 0.0095,
  forearmSplitX: 0.008,

  hipSocketX: 0.114,
  hipSocketY: 0.845,
  kneeX: 0.094,
  kneeY: 0.468,
  ankleX: 0.092,
  ankleY: 0.078,
  femoralMedialOffset: 0.02,
  footArchLength: 0.064,
};

const BODY_GROUND_OFFSET_Y = 0.018;

// Anatomical bioluminescent neural gold-ivory + cyan-gold impulse palette
const NEURAL_CORTEX_BASE_COLOR = new THREE.Color('#fde68a');
const NEURAL_CORTEX_EMISSIVE_COLOR = new THREE.Color('#d97706');
const NEURAL_RIDGE_BASE_COLOR = new THREE.Color('#fef08a');
const NEURAL_RIDGE_EMISSIVE_COLOR = new THREE.Color('#38bdf8');

const CEREBELLUM_BASE_COLOR = new THREE.Color('#fbbf24');
const CEREBELLUM_EMISSIVE_COLOR = new THREE.Color('#b45309');
const CEREBELLUM_ACCENT_COLOR = new THREE.Color('#fde68a');

const BRAINSTEM_BASE_COLOR = new THREE.Color('#fcd34d');
const BRAINSTEM_EMISSIVE_COLOR = new THREE.Color('#0891b2');

const NERVE_TRACT_BASE_COLOR = new THREE.Color('#facc15');
const NERVE_TRACT_EMISSIVE_COLOR = new THREE.Color('#ca8a04');

const IMPULSE_GOLD_COLOR = new THREE.Color('#fef08a');
const IMPULSE_CYAN_COLOR = new THREE.Color('#22d3ee');

// Hypoxic neural dimming palette (when SpO2 < 85%)
const HYPOXIC_NEURAL_BASE_COLOR = new THREE.Color('#785c18');
const HYPOXIC_NEURAL_EMISSIVE_COLOR = new THREE.Color('#42330b');

// Phase 33: Cerebral Ischemia (#991b1b crimson / #581c87 violet), Acute Stress (#f59e0b / #fef08a), and Sedative (#38bdf8)
const ISCHEMIA_CRIMSON_COLOR = new THREE.Color('#991b1b');
const ISCHEMIA_VIOLET_COLOR = new THREE.Color('#581c87');
const STRESS_AMBER_COLOR = new THREE.Color('#f59e0b');
const STRESS_ELECTRIC_GOLD_COLOR = new THREE.Color('#fef08a');
const SEDATED_COOL_CYAN_COLOR = new THREE.Color('#38bdf8');

// Crisp selection highlight colors (Cyan / Emerald)
const SELECTION_CYAN_COLOR = new THREE.Color('#22d3ee');
const SELECTION_EMERALD_COLOR = new THREE.Color('#10b981');
const SELECTION_HIGHLIGHT_EMISSIVE = new THREE.Color()
  .copy(SELECTION_CYAN_COLOR)
  .lerp(SELECTION_EMERALD_COLOR, 0.35);
const SELECTED_NEURAL_TINT = new THREE.Color('#ecfeff');

// Pre-allocated module-scope scratch objects for zero-GC per-frame updates
const _targetBaseColor = new THREE.Color();
const _targetEmissiveColor = new THREE.Color();
const _targetAccentColor = new THREE.Color();
const _targetAccentEmissive = new THREE.Color();
const _ischemicPulseColor = new THREE.Color();
const _impulseTargetColor = new THREE.Color();
const _impulseTargetEmissive = new THREE.Color();
const _impulseDummy = new THREE.Object3D();
const _impulseTangent = new THREE.Vector3();
const _impulseUnitZ = new THREE.Vector3(0, 0, 1);

type NervousAnatomyId =
  | 'cerebrum'
  | 'cerebellum'
  | 'brainstem'
  | 'spinal_cord_nerves';

const NERVOUS_ANATOMY_IDS: readonly NervousAnatomyId[] = [
  'cerebrum',
  'cerebellum',
  'brainstem',
  'spinal_cord_nerves',
];

interface NeuralMaterialPair {
  primaryMat: THREE.MeshPhysicalMaterial;
  accentMat: THREE.MeshPhysicalMaterial;
  basePrimaryColor: THREE.Color;
  basePrimaryEmissive: THREE.Color;
  baseAccentColor: THREE.Color;
  baseAccentEmissive: THREE.Color;
}

interface ActionPotentialPath {
  samples: Float32Array; // Flat [x, y, z, ...] pre-sampled along path
  pointCount: number;
  phaseOffset: number;
  speedMultiplier: number;
  baseScale: number;
  cyanBias: number; // 0 = warm gold, 1 = bioluminescent cyan
  regionId: NervousAnatomyId;
}

interface NervousMacroRefs {
  signalPhase: number;
  elapsed: number;
  visualHypoxia: number;
  visualIschemia: number;
  visualStress: number;
  visualSedated: number;
  visualConductionFactor: number;
  leftShoulderPivot: THREE.Group;
  rightShoulderPivot: THREE.Group;
  baseArmAbduction: number;
  materialsById: Record<NervousAnatomyId, NeuralMaterialPair>;
  ischemicHemiMats: NeuralMaterialPair;
  impulseMesh: THREE.InstancedMesh;
  impulseMat: THREE.MeshStandardMaterial;
  impulsePaths: ActionPotentialPath[];
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function gaussian(x: number, mean: number, sigma: number): number {
  const d = (x - mean) / sigma;
  return Math.exp(-0.5 * d * d);
}

/**
 * Evaluates the vertebral canal S-curve Z position at height y so the spinal cord
 * sits accurately inside the vertebral canal of `skeletalAxial`.
 */
function sampleSpinalCanalZAtY(spec: NervousSexSpec, y: number): number {
  const span = Math.max(1e-4, spec.cervicalEndY - spec.lumbarStartY);
  const u = clamp01((y - spec.lumbarStartY) / span);

  const lumbar = gaussian(u, 0.18, 0.16) * spec.lumbarLordosisZ;
  const thoracic = gaussian(u, 0.58, 0.2) * spec.thoracicKyphosisZ;
  const cervical = gaussian(u, 0.9, 0.12) * spec.cervicalLordosisZ;

  return (
    spec.spineBaseZ +
    lumbar +
    thoracic +
    cervical -
    0.0085 * spec.vertebraScale
  );
}

/**
 * Builds a twist-free, smoothly tapering organic nerve tube along a `CatmullRomCurve3`
 * using parallel-transport (Bishop) frames so curved plexuses never kink or pinch.
 */
function createTaperedNeuralTube(
  points: THREE.Vector3[],
  tubularSegments: number,
  radiusStart: number,
  radiusEnd: number,
  radialSegments: number,
  radiusProfile?: (t: number) => number,
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.5);
  const rings = Math.max(4, tubularSegments);
  const radSegs = Math.max(4, radialSegments);
  const cols = radSegs + 1;
  const vertCount = (rings + 1) * cols;

  const positions = new Float32Array(vertCount * 3);
  const centers: THREE.Vector3[] = [];
  const tangents: THREE.Vector3[] = [];

  for (let i = 0; i <= rings; i += 1) {
    const t = i / rings;
    centers.push(curve.getPointAt(t));
    tangents.push(curve.getTangentAt(t).normalize());
  }

  // Parallel-transport (Bishop) orthonormal frame
  const rights: THREE.Vector3[] = [];
  const ups: THREE.Vector3[] = [];

  const t0 = tangents[0];
  const ref = Math.abs(t0.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
  const r0 = new THREE.Vector3().crossVectors(ref, t0).normalize();
  const u0 = new THREE.Vector3().crossVectors(t0, r0).normalize();
  rights.push(r0);
  ups.push(u0);

  const axis = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  for (let i = 1; i <= rings; i += 1) {
    const tPrev = tangents[i - 1];
    const tCurr = tangents[i];
    const nextR = rights[i - 1].clone();

    axis.crossVectors(tPrev, tCurr);
    const sinA = axis.length();
    const cosA = THREE.MathUtils.clamp(tPrev.dot(tCurr), -1, 1);
    if (sinA > 1e-6) {
      axis.divideScalar(sinA);
      quat.setFromAxisAngle(axis, Math.atan2(sinA, cosA));
      nextR.applyQuaternion(quat);
    }
    nextR.addScaledVector(tCurr, -nextR.dot(tCurr)).normalize();
    const nextU = new THREE.Vector3().crossVectors(tCurr, nextR).normalize();
    rights.push(nextR);
    ups.push(nextU);
  }

  const p = new THREE.Vector3();
  for (let i = 0; i <= rings; i += 1) {
    const t = i / rings;
    const baseR = lerp(radiusStart, radiusEnd, t);
    const r = Math.max(0.00045, radiusProfile ? baseR * radiusProfile(t) : baseR);
    const c = centers[i];
    const R = rights[i];
    const U = ups[i];

    for (let j = 0; j <= radSegs; j += 1) {
      const theta = (j / radSegs) * Math.PI * 2;
      const ct = Math.cos(theta);
      const st = Math.sin(theta);
      p.copy(c).addScaledVector(R, r * ct).addScaledVector(U, r * st);

      const idx = i * cols + j;
      positions[idx * 3] = p.x;
      positions[idx * 3 + 1] = p.y;
      positions[idx * 3 + 2] = p.z;
    }
  }

  const indices: number[] = [];
  for (let i = 0; i < rings; i += 1) {
    for (let j = 0; j < radSegs; j += 1) {
      const a = i * cols + j;
      const b = a + 1;
      const c = (i + 1) * cols + j;
      const d = c + 1;
      // Verified outward-facing winding: cross(+dP/dtheta, +T) = +Outward
      indices.push(a, b, c);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function mergeNeuralGeometries(
  geometries: THREE.BufferGeometry[],
  preserveColors = false,
): THREE.BufferGeometry | null {
  if (geometries.length === 0) return null;

  const normalized: THREE.BufferGeometry[] = [];
  for (let i = 0; i < geometries.length; i += 1) {
    const src = geometries[i];
    const g = src.index ? src.toNonIndexed() : src.clone();
    if (!g.attributes.normal) {
      g.computeVertexNormals();
    }
    if (preserveColors && !g.attributes.color) {
      const count = g.attributes.position.count;
      const white = new Float32Array(count * 3);
      white.fill(1.0);
      g.setAttribute('color', new THREE.BufferAttribute(white, 3));
    }
    for (const key of Object.keys(g.attributes)) {
      if (
        key !== 'position' &&
        key !== 'normal' &&
        !(preserveColors && key === 'color')
      ) {
        g.deleteAttribute(key);
      }
    }
    g.clearGroups();
    normalized.push(g);
  }

  const merged = mergeGeometries(normalized, false);
  for (const g of normalized) g.dispose();
  for (const g of geometries) g.dispose();

  if (merged) {
    merged.computeBoundingBox();
    merged.computeBoundingSphere();
  }
  return merged;
}

function createNeuralMaterialPair(
  primaryColor: THREE.Color,
  primaryEmissive: THREE.Color,
  accentColor: THREE.Color,
  accentEmissive: THREE.Color,
  primaryOpacity = 0.94,
  accentOpacity = 0.95,
  usePrimaryVertexColors = false,
): NeuralMaterialPair {
  const primaryMat = new THREE.MeshPhysicalMaterial({
    color: primaryColor.clone(),
    emissive: primaryEmissive.clone(),
    emissiveIntensity: 0.52,
    roughness: 0.34,
    metalness: 0.04,
    clearcoat: 0.65,
    clearcoatRoughness: 0.24,
    sheen: 0.45,
    sheenRoughness: 0.36,
    sheenColor: new THREE.Color('#fef08a'),
    vertexColors: usePrimaryVertexColors,
    transparent: true,
    opacity: primaryOpacity,
    depthWrite: true,
  });
  primaryMat.userData = {
    lodBaseOpacity: primaryOpacity,
    lodSolidDepthWrite: true,
  };

  const accentMat = new THREE.MeshPhysicalMaterial({
    color: accentColor.clone(),
    emissive: accentEmissive.clone(),
    emissiveIntensity: 0.88,
    roughness: 0.22,
    metalness: 0.08,
    clearcoat: 0.82,
    clearcoatRoughness: 0.16,
    sheen: 0.55,
    sheenRoughness: 0.28,
    sheenColor: new THREE.Color('#67e8f9'),
    transparent: true,
    opacity: accentOpacity,
    depthWrite: true,
  });
  accentMat.userData = {
    lodBaseOpacity: accentOpacity,
    lodSolidDepthWrite: true,
  };

  return {
    primaryMat,
    accentMat,
    basePrimaryColor: primaryColor.clone(),
    basePrimaryEmissive: primaryEmissive.clone(),
    baseAccentColor: accentColor.clone(),
    baseAccentEmissive: accentEmissive.clone(),
  };
}

function presampleCurveToPath(
  points: THREE.Vector3[],
  regionId: NervousAnatomyId,
  phaseOffset: number,
  speedMultiplier: number,
  baseScale: number,
  cyanBias: number,
  sampleCount = 32,
): ActionPotentialPath {
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.5);
  const samples = new Float32Array(sampleCount * 3);
  const pt = new THREE.Vector3();
  for (let i = 0; i < sampleCount; i += 1) {
    const u = sampleCount > 1 ? i / (sampleCount - 1) : 0;
    curve.getPointAt(u, pt);
    samples[i * 3] = pt.x;
    samples[i * 3 + 1] = pt.y;
    samples[i * 3 + 2] = pt.z;
  }
  return {
    samples,
    pointCount: sampleCount,
    phaseOffset,
    speedMultiplier,
    baseScale,
    cyanBias,
    regionId,
  };
}

/**
 * Deterministic 3D domain-warped meandering cortical gyri/sulci field.
 * Returns a value in [0..1] where 1.0 = plump rounded gyrus crown
 * and 0.0 = crisp narrow recessed sulcus crevice.
 */
function sampleCorticalGyriField(nx: number, ny: number, nz: number): number {
  // Smooth low-frequency 3D domain warp so cortical folds meander like real gyri
  const wx =
    nx * 4.4 +
    0.72 * Math.sin(ny * 4.2 + nz * 3.1) +
    0.34 * Math.cos(nz * 6.5 - nx * 3.8);
  const wy =
    ny * 4.4 +
    0.72 * Math.sin(nz * 4.5 + nx * 3.4) +
    0.34 * Math.cos(nx * 6.1 - ny * 4.0);
  const wz =
    nz * 4.6 +
    0.72 * Math.sin(nx * 4.1 + ny * 3.6) +
    0.34 * Math.cos(ny * 5.8 - nz * 3.5);

  // Two interlocking meandering ridge waves produce authentic branching gyri
  const waveA = Math.sin(wx * 2.15 + Math.cos(wy * 2.35 + wz * 1.9));
  const waveB = Math.sin(wz * 2.35 - Math.sin(wx * 2.1 - wy * 2.45));
  const combined = waveA * 0.62 + waveB * 0.38;

  // Sharp V-shaped sulcus crevices, plump rounded gyrus crowns
  const absCrest = Math.abs(combined);
  const sulcusFactor = smoothstep(0.0, 0.42, absCrest);
  const plumpCrown = Math.pow(sulcusFactor, 0.58);

  // Secondary micro-convolution ripple on wider crowns
  const micro = 0.5 + 0.5 * Math.sin(wx * 4.3 - wz * 3.7 + wy * 2.9);
  return clamp01(plumpCrown * 0.86 + micro * 0.14 * sulcusFactor);
}

/**
 * 1. CEREBRUM ('cerebrum' inside 'brain'):
 * Unified, anatomically proportioned left & right cerebral hemispheres nestled closely
 * together across a crisp longitudinal fissure, with sculpted frontal, parietal,
 * occipital, and temporal lobes, Sylvian & Central sulci, procedural gyri/sulci cortical
 * folds with vertex crevice shading, and an internal corpus callosum commissural bridge.
 */
function buildCerebrumGroup(
  preset: NervousQualityPreset,
  spec: NervousSexSpec,
  mats: NeuralMaterialPair,
  ischemicHemiMats: NeuralMaterialPair,
  impulsePaths: ActionPotentialPath[],
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'NervousCerebrum';
  group.userData.anatomyId = 'cerebrum';

  const craniumCenterY = spec.headBaseY + spec.headHeight * 0.6;
  const cerebrumCenterY = craniumCenterY + spec.skullHeight * 0.11;
  const cerebrumCenterZ = -0.002;

  // Tightly nestled hemispheres: medial wall sits ~2mm from midline (crisp longitudinal fissure),
  // while lateral cortex fills ~87% of cranial half-width seamlessly.
  const medialGap = spec.skullWidth * 0.028;
  const medialHalf = spec.skullWidth * 0.11;
  const lateralHalf = spec.skullWidth * 0.74;
  const hemiCenterOffset = medialGap + medialHalf;
  const hemiHeight = spec.skullHeight * 0.74;
  const hemiDepth = spec.skullDepth * 0.88;

  const healthyCortexGeos: THREE.BufferGeometry[] = [];
  const healthyAccentGeos: THREE.BufferGeometry[] = [];
  const ischemicCortexGeos: THREE.BufferGeometry[] = [];
  const ischemicAccentGeos: THREE.BufferGeometry[] = [];

  for (const side of [-1, 1] as const) {
    const hemiGeo = new THREE.SphereGeometry(
      1,
      preset.cerebrumWidthSegs,
      preset.cerebrumHeightSegs,
    );
    const pos = hemiGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i += 1) {
      const ux = pos.getX(i);
      const uy = pos.getY(i);
      const uz = pos.getZ(i);

      // Lateral coordinate in [-1 (medial wall), +1 (lateral cortex)]
      const lat = side * ux;
      const isMedial = lat < 0;

      // 1. Asymmetric medial flattening so hemispheres sit snugly together across longitudinal fissure
      let xLocal: number;
      if (isMedial) {
        // Gentle rounded edge rolling into flat vertical interhemispheric wall
        xLocal = side * (hemiCenterOffset + lat * medialHalf);
      } else {
        xLocal = side * (hemiCenterOffset + Math.pow(lat, 0.92) * lateralHalf);
      }

      let yLocal = uy * hemiHeight;
      let zLocal = uz * hemiDepth;

      // 2. Sculpt Anatomical Lobes (Frontal, Parietal, Occipital, Temporal)
      // Anterior frontal pole: gently tapered medially & slightly flattened orbital base
      const frontalMask = smoothstep(0.18, 0.85, uz);
      xLocal *= 1 - frontalMask * 0.14;
      if (uz > 0.12 && uy < -0.15) {
        // Concave orbital floor above eye sockets
        const orbitalLift =
          smoothstep(0.12, 0.72, uz) * smoothstep(-0.15, -0.82, uy);
        yLocal += orbitalLift * spec.skullHeight * 0.2;
      }

      // Superior parietal dome slight fullness slightly behind mid-crown
      const parietalDome =
        gaussian(uz, -0.12, 0.42) * smoothstep(0.05, 0.85, uy);
      yLocal += parietalDome * spec.skullHeight * 0.08;
      xLocal += side * parietalDome * clamp01(lat) * spec.skullWidth * 0.08;

      // Posterior occipital pole tapering cleanly above the tentorial notch (room for cerebellum!)
      const occipitalMask = smoothstep(-0.22, -0.88, uz);
      xLocal *= 1 - occipitalMask * 0.18;
      if (uz < -0.08 && uy < -0.05) {
        // Tentorial concavity underneath occipital lobe where cerebellum tucks cleanly
        const tentorialArch =
          smoothstep(-0.08, -0.78, uz) * smoothstep(-0.05, -0.85, uy);
        yLocal += tentorialArch * spec.skullHeight * 0.34;
      }

      // Temporal lobe: pronounced thumb-like ventrolateral bulge projecting forward & downward
      const temporalCore =
        gaussian(uy, -0.34, 0.26) *
        gaussian(uz, 0.06, 0.36) *
        smoothstep(0.18, 0.88, lat);
      xLocal += side * temporalCore * spec.skullWidth * 0.15;
      yLocal -= temporalCore * spec.skullHeight * 0.16;
      zLocal += temporalCore * spec.skullDepth * 0.09;

      // 3. Major Anatomical Fissures: Sylvian (Lateral) Fissure & Central Sulcus (Rolando)
      // Lateral (Sylvian) Fissure separates temporal lobe from frontal/parietal opercula
      const sylvianY = -0.18 - uz * 0.42;
      const sylvianGroove =
        gaussian(uy - sylvianY, 0, 0.085) *
        smoothstep(-0.32, 0.18, uz) *
        (1 - smoothstep(0.32, 0.65, uz)) *
        smoothstep(0.35, 0.85, lat);

      // Central Sulcus runs obliquely from superior midline down-forward toward Sylvian fissure
      const centralZ = -0.05 + (0.65 - uy) * 0.32;
      const centralGroove =
        gaussian(uz - centralZ, 0, 0.062) *
        smoothstep(-0.05, 0.35, uy) *
        smoothstep(-0.1, 0.8, lat);

      // 4. Procedural Multi-Octave Gyri / Sulci Cortical Convolutions
      // Mirror X subtly with slight organic asymmetry so left & right folds look natural
      const sampleX = side * lat + (side > 0 ? 0.0 : 0.37);
      const gyriRaw = sampleCorticalGyriField(sampleX, uy, uz);

      // Combine cortical folds with Sylvian & Central anatomical fissures
      const fissureCut = clamp01(sylvianGroove * 0.95 + centralGroove * 0.55);
      const cortexHeight = clamp01(gyriRaw * (1 - fissureCut * 0.82));

      // Attenuate displacement smoothly on the flat medial wall and deep inferior base
      const medialAtten = isMedial ? smoothstep(-0.95, 0.0, lat) * 0.22 : 1.0;
      const ventralAtten = smoothstep(-0.98, -0.35, uy);
      const foldMask = medialAtten * ventralAtten;

      const radialDisp = (cortexHeight - 0.52) * 0.095 * foldMask;
      const grooveIndent = -fissureCut * 0.065 * foldMask;
      const scaleFactor = 1 + radialDisp + grooveIndent;

      // Apply radial fold displacement from hemisphere core
      const dx = xLocal - side * hemiCenterOffset;
      const finalX = side * hemiCenterOffset + dx * scaleFactor;
      const finalY = cerebrumCenterY + yLocal * scaleFactor;
      const finalZ = cerebrumCenterZ + zLocal * scaleFactor;

      pos.setXYZ(i, finalX, finalY, finalZ);

      // 5. Per-Vertex Cortical Sulcus Ambient Occlusion / Crevice Shading
      // Plump gyri crowns glow luminous gold-ivory; deep sulci & Sylvian fissure shade warm amber-ochre
      const shade = lerp(0.42, 1.04, smoothstep(0.08, 0.88, cortexHeight));
      const fissureDarken = 1 - fissureCut * 0.38;
      const medialShade = isMedial ? 0.72 : 1.0;
      const brightness = clamp01(shade * fissureDarken * medialShade);

      // Warm shift inside crevices (richer amber-gold in sulci, bright champagne-gold on crowns)
      colors[i * 3] = Math.min(1.0, brightness * 1.04);
      colors[i * 3 + 1] = Math.min(1.0, brightness * lerp(0.76, 1.0, cortexHeight));
      colors[i * 3 + 2] = Math.min(1.0, brightness * lerp(0.48, 0.96, cortexHeight));
    }

    hemiGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    pos.needsUpdate = true;
    hemiGeo.computeVertexNormals();

    if (side === -1) {
      ischemicCortexGeos.push(hemiGeo);
    } else {
      healthyCortexGeos.push(hemiGeo);
    }

    // Delicate glowing bioluminescent neural pathways coursing along the frontal-parietal & temporal surface
    const surfaceTracts: THREE.Vector3[][] = [
      // Frontal -> Motor Cortex -> Superior Parietal -> Occipital arc
      [
        new THREE.Vector3(
          side * (hemiCenterOffset + lateralHalf * 0.42),
          cerebrumCenterY + hemiHeight * 0.16,
          cerebrumCenterZ + hemiDepth * 0.82,
        ),
        new THREE.Vector3(
          side * (hemiCenterOffset + lateralHalf * 0.78),
          cerebrumCenterY + hemiHeight * 0.54,
          cerebrumCenterZ + hemiDepth * 0.36,
        ),
        new THREE.Vector3(
          side * (hemiCenterOffset + lateralHalf * 0.82),
          cerebrumCenterY + hemiHeight * 0.62,
          cerebrumCenterZ - hemiDepth * 0.14,
        ),
        new THREE.Vector3(
          side * (hemiCenterOffset + lateralHalf * 0.56),
          cerebrumCenterY + hemiHeight * 0.24,
          cerebrumCenterZ - hemiDepth * 0.76,
        ),
      ],
      // Sylvian / Temporal association tract curving into brainstem base
      [
        new THREE.Vector3(
          side * (hemiCenterOffset + lateralHalf * 0.72),
          cerebrumCenterY - hemiHeight * 0.08,
          cerebrumCenterZ + hemiDepth * 0.54,
        ),
        new THREE.Vector3(
          side * (hemiCenterOffset + lateralHalf * 0.94),
          cerebrumCenterY - hemiHeight * 0.24,
          cerebrumCenterZ + hemiDepth * 0.1,
        ),
        new THREE.Vector3(
          side * (hemiCenterOffset + lateralHalf * 0.78),
          cerebrumCenterY - hemiHeight * 0.14,
          cerebrumCenterZ - hemiDepth * 0.46,
        ),
        new THREE.Vector3(
          side * spec.skullWidth * 0.16,
          craniumCenterY - spec.skullHeight * 0.12,
          cerebrumCenterZ - 0.004,
        ),
      ],
    ];

    for (let tIdx = 0; tIdx < surfaceTracts.length; tIdx += 1) {
      const pts = surfaceTracts[tIdx];
      const tractGeo = createTaperedNeuralTube(
        pts,
        preset.twigTubularSegs + 6,
        spec.skullWidth * 0.017,
        spec.skullWidth * 0.011,
        preset.twigRadialSegs,
      );
      if (side === -1) {
        ischemicAccentGeos.push(tractGeo);
      } else {
        healthyAccentGeos.push(tractGeo);
      }

      impulsePaths.push(
        presampleCurveToPath(
          pts,
          'cerebrum',
          (side > 0 ? 0.08 : 0.58) + tIdx * 0.28,
          1.12,
          0.0038 * spec.vertebraScale,
          tIdx === 0 ? 0.65 : 0.25,
          24,
        ),
      );
    }
  }

  // Internal Corpus Callosum Commissural Arch uniting left & right hemispheres deep in the fissure
  const callosumPts = [
    new THREE.Vector3(0, cerebrumCenterY - hemiHeight * 0.16, cerebrumCenterZ + hemiDepth * 0.34),
    new THREE.Vector3(0, cerebrumCenterY + hemiHeight * 0.08, cerebrumCenterZ + hemiDepth * 0.18),
    new THREE.Vector3(0, cerebrumCenterY + hemiHeight * 0.1, cerebrumCenterZ - hemiDepth * 0.14),
    new THREE.Vector3(0, cerebrumCenterY - hemiHeight * 0.1, cerebrumCenterZ - hemiDepth * 0.34),
  ];
  const callosumGeo = createTaperedNeuralTube(
    callosumPts,
    14,
    spec.skullWidth * 0.14,
    spec.skullWidth * 0.12,
    8,
  );
  healthyAccentGeos.push(callosumGeo);

  const mergedHealthyCortex = mergeNeuralGeometries(healthyCortexGeos, true);
  if (mergedHealthyCortex) {
    const cortexMesh = new THREE.Mesh(mergedHealthyCortex, mats.primaryMat);
    cortexMesh.name = 'CerebralHemisphereLeftMesh';
    cortexMesh.renderOrder = 2;
    group.add(cortexMesh);
  }

  const mergedIschemicCortex = mergeNeuralGeometries(ischemicCortexGeos, true);
  if (mergedIschemicCortex) {
    const ischemicCortexMesh = new THREE.Mesh(
      mergedIschemicCortex,
      ischemicHemiMats.primaryMat,
    );
    ischemicCortexMesh.name = 'CerebralHemisphereRightIschemicMesh';
    ischemicCortexMesh.renderOrder = 2;
    group.add(ischemicCortexMesh);
  }

  const mergedHealthyAccents = mergeNeuralGeometries(healthyAccentGeos, false);
  if (mergedHealthyAccents) {
    const accentMesh = new THREE.Mesh(mergedHealthyAccents, mats.accentMat);
    accentMesh.name = 'CorticalTractsLeftMesh';
    accentMesh.renderOrder = 2;
    group.add(accentMesh);
  }

  const mergedIschemicAccents = mergeNeuralGeometries(ischemicAccentGeos, false);
  if (mergedIschemicAccents) {
    const ischemicAccentMesh = new THREE.Mesh(
      mergedIschemicAccents,
      ischemicHemiMats.accentMat,
    );
    ischemicAccentMesh.name = 'CorticalTractsRightIschemicMesh';
    ischemicAccentMesh.renderOrder = 2;
    group.add(ischemicAccentMesh);
  }

  return group;
}

/**
 * 2. CEREBELLUM ('cerebellum' inside 'brain'):
 * Anatomically striated bi-lobed cerebellum with sculpted horizontal parallel folia
 * grooves, vertex crevice shading, central vermis ridge, and cerebellar peduncles,
 * tucked snugly beneath the overhanging occipital lobes behind the pons.
 */
function buildCerebellumGroup(
  preset: NervousQualityPreset,
  spec: NervousSexSpec,
  mats: NeuralMaterialPair,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'NervousCerebellum';
  group.userData.anatomyId = 'cerebellum';

  const craniumCenterY = spec.headBaseY + spec.headHeight * 0.6;
  const cerebellumY = craniumCenterY - spec.skullHeight * 0.4;
  const cerebellumZ = -spec.skullDepth * 0.34;

  const totalHalfW = spec.skullWidth * 0.64;
  const radiusY = spec.skullHeight * 0.29;
  const radiusZ = spec.skullDepth * 0.32;

  const bodyGeos: THREE.BufferGeometry[] = [];
  const peduncleGeos: THREE.BufferGeometry[] = [];

  // Unified sculpted bi-lobed Cerebellum (left hemisphere + central vermis + right hemisphere)
  const cerebellumGeo = new THREE.SphereGeometry(
    1,
    preset.cerebellumWidthSegs,
    preset.cerebellumHeightSegs,
  );
  const pos = cerebellumGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i += 1) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    const absX = Math.abs(ux);
    // Bi-lobed butterfly silhouette: pinched gently along midline vermis, plump laterally
    const vermisPinch = 1 - 0.26 * gaussian(absX, 0, 0.24);
    const lateralSwell = 1 + 0.14 * gaussian(absX, 0.58, 0.28);

    // Horizontal parallel folia striations characteristic of the human cerebellum
    const foliaPhase = uy * 38.0 + absX * 5.5 - uz * 3.5;
    const foliaWave = 0.5 + 0.5 * Math.sin(foliaPhase);
    const foliaCrest = Math.pow(foliaWave, 0.65);
    const foliaDisp = 1 + (foliaCrest - 0.5) * 0.085;

    // Slight flattening on anterior face where cerebellum hugs the pons / 4th ventricle
    const anteriorFlatten = uz > 0 ? 0.72 : 1.08;
    // Slight superior-anterior slope matching tentorium cerebelli beneath occipital lobes
    const superiorTaper = uy > 0 ? 1 - uy * 0.12 : 1.0;

    const x = ux * totalHalfW * lateralSwell * foliaDisp * superiorTaper;
    const y = uy * radiusY * vermisPinch * (1 + (foliaCrest - 0.5) * 0.04);
    const z = uz * radiusZ * vermisPinch * anteriorFlatten * foliaDisp;

    pos.setXYZ(i, x, cerebellumY + y, cerebellumZ + z);

    // Vertex shading: crisp dark horizontal folia crevices vs bright warm amber ridges
    const shade = lerp(0.46, 1.04, foliaCrest);
    const vermisAccent = 1 - 0.12 * gaussian(absX, 0, 0.18);
    const brightness = clamp01(shade * vermisAccent);
    colors[i * 3] = Math.min(1.0, brightness * 1.02);
    colors[i * 3 + 1] = Math.min(1.0, brightness * lerp(0.72, 0.96, foliaCrest));
    colors[i * 3 + 2] = Math.min(1.0, brightness * lerp(0.42, 0.85, foliaCrest));
  }

  cerebellumGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  pos.needsUpdate = true;
  cerebellumGeo.computeVertexNormals();
  bodyGeos.push(cerebellumGeo);

  // Middle Cerebellar Peduncles bridging cerebellum smoothly forward into the Pons
  const ponsY = craniumCenterY - spec.skullHeight * 0.36;
  for (const side of [-1, 1] as const) {
    peduncleGeos.push(
      createTaperedNeuralTube(
        [
          new THREE.Vector3(side * totalHalfW * 0.42, cerebellumY + radiusY * 0.1, cerebellumZ + radiusZ * 0.25),
          new THREE.Vector3(side * spec.skullWidth * 0.26, lerp(cerebellumY, ponsY, 0.5), lerp(cerebellumZ, 0.004, 0.55)),
          new THREE.Vector3(side * 0.008 * spec.vertebraScale, ponsY, 0.004),
        ],
        10,
        0.0068 * spec.vertebraScale,
        0.0082 * spec.vertebraScale,
        6,
      ),
    );
  }

  const mergedBody = mergeNeuralGeometries(bodyGeos, true);
  if (mergedBody) {
    const bodyMesh = new THREE.Mesh(mergedBody, mats.primaryMat);
    bodyMesh.name = 'CerebellumStriatedMesh';
    bodyMesh.renderOrder = 2;
    group.add(bodyMesh);
  }

  const mergedPeduncles = mergeNeuralGeometries(peduncleGeos, false);
  if (mergedPeduncles) {
    const peduncleMesh = new THREE.Mesh(mergedPeduncles, mats.accentMat);
    peduncleMesh.name = 'CerebellarPedunclesMesh';
    peduncleMesh.renderOrder = 2;
    group.add(peduncleMesh);
  }

  return group;
}

/**
 * 3. BRAINSTEM ('brainstem' inside 'brain'):
 * Anatomically tapered column (Midbrain cerebral peduncles -> bulging transversely
 * striated Pons -> conical Medulla Oblongata) flowing seamlessly into the cervical
 * spinal cord at C1.
 */
function buildBrainstemGroup(
  preset: NervousQualityPreset,
  spec: NervousSexSpec,
  mats: NeuralMaterialPair,
  impulsePaths: ActionPotentialPath[],
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'NervousBrainstem';
  group.userData.anatomyId = 'brainstem';

  const s = spec.vertebraScale;
  const craniumCenterY = spec.headBaseY + spec.headHeight * 0.6;
  const midbrainTopY = craniumCenterY - spec.skullHeight * 0.06;
  const ponsY = craniumCenterY - spec.skullHeight * 0.36;
  const medullaY = lerp(ponsY, spec.cervicalEndY, 0.52);
  const cordJoinY = spec.cervicalEndY;
  const cordJoinZ = sampleSpinalCanalZAtY(spec, cordJoinY);

  const stemPoints = [
    new THREE.Vector3(0, midbrainTopY, 0.002),
    new THREE.Vector3(0, ponsY, 0.005),
    new THREE.Vector3(0, medullaY, lerp(0.002, cordJoinZ, 0.56)),
    new THREE.Vector3(0, cordJoinY, cordJoinZ),
  ];

  const primaryGeos: THREE.BufferGeometry[] = [];
  const accentGeos: THREE.BufferGeometry[] = [];

  // Continuous anatomically profiled Brainstem (Midbrain -> bulging Pons -> tapered Medulla -> C1 Spinal Cord)
  const stemProfile = (t: number): number => {
    const midbrainFlare = 1.08 * gaussian(t, 0.05, 0.14);
    const ponsBulge = 0.68 * gaussian(t, 0.34, 0.14);
    const medullaTaper = lerp(1.0, 0.62, smoothstep(0.45, 1.0, t));
    return Math.max(0.58, medullaTaper + ponsBulge + midbrainFlare * 0.22);
  };
  primaryGeos.push(
    createTaperedNeuralTube(
      stemPoints,
      preset.stemTubularSegs,
      0.0115 * s,
      0.0112 * s,
      preset.stemRadialSegs,
      stemProfile,
    ),
  );

  // Anterior Pontine Belly (distinct smooth convex pons bulge anteriorly)
  const ponsBulgeGeo = new THREE.SphereGeometry(
    0.0148 * s,
    Math.max(14, preset.stemRadialSegs),
    Math.max(12, Math.floor(preset.stemRadialSegs * 0.85)),
  );
  ponsBulgeGeo.scale(1.18, 0.86, 0.92);
  ponsBulgeGeo.translate(0, ponsY + 0.001, 0.0085);
  primaryGeos.push(ponsBulgeGeo);

  // Paired Midbrain Cerebral Peduncles flaring upward into left & right hemispheres
  // plus anterior Medullary Pyramids tapering into the cervical cord
  for (const side of [-1, 1] as const) {
    accentGeos.push(
      createTaperedNeuralTube(
        [
          new THREE.Vector3(side * spec.skullWidth * 0.24, midbrainTopY + 0.016, 0.004),
          new THREE.Vector3(side * 0.009 * s, ponsY + 0.012, 0.008),
          new THREE.Vector3(side * 0.0055 * s, medullaY, lerp(0.005, cordJoinZ + 0.002, 0.56)),
          new THREE.Vector3(side * 0.0025 * s, cordJoinY, cordJoinZ + 0.001),
        ],
        Math.max(10, Math.floor(preset.stemTubularSegs * 0.7)),
        0.0058 * s,
        0.0026 * s,
        preset.twigRadialSegs + 1,
      ),
    );
  }

  // Register brainstem descending action-potential path
  impulsePaths.push(
    presampleCurveToPath(
      stemPoints,
      'brainstem',
      0.0,
      1.32,
      0.0048 * s,
      0.55,
      20,
    ),
  );

  const mergedPrimary = mergeNeuralGeometries(primaryGeos, false);
  if (mergedPrimary) {
    const primaryMesh = new THREE.Mesh(mergedPrimary, mats.primaryMat);
    primaryMesh.name = 'BrainstemColumnMesh';
    primaryMesh.renderOrder = 2;
    group.add(primaryMesh);
  }

  const mergedAccent = mergeNeuralGeometries(accentGeos, false);
  if (mergedAccent) {
    const accentMesh = new THREE.Mesh(mergedAccent, mats.accentMat);
    accentMesh.name = 'BrainstemTractsMesh';
    accentMesh.renderOrder = 2;
    group.add(accentMesh);
  }

  return group;
}

/**
 * 4. SPINAL CORD & ORGANIC PERIPHERAL NERVE PLEXUSES:
 * - Central Spinal Cord with physiological cervical & lumbar enlargements and Cauda Equina
 * - Smooth organic curved Brachial Plexus (C5-T1 roots -> sweeping supraclavicular trunks ->
 *   axillary curve -> tapering Median, Ulnar, Radial & palmar digital nerves — ZERO 90-degree bends!)
 * - Smooth organic curved Lumbosacral / Sciatic Plexus (L1-S3 roots -> graceful pelvic curve ->
 *   tapering Femoral, Saphenous, Obturator, Sciatic, Tibial & Fibular leg nerves — ZERO 90-degree bends!)
 * - Delicate thoracic intercostal arches with paravertebral dorsal root ganglia
 */
function buildSpinalCordAndNervesGroup(
  preset: NervousQualityPreset,
  spec: NervousSexSpec,
  mats: NeuralMaterialPair,
  impulsePaths: ActionPotentialPath[],
): {
  spinalGroup: THREE.Group;
  leftShoulderPivot: THREE.Group;
  rightShoulderPivot: THREE.Group;
} {
  const spinalGroup = new THREE.Group();
  spinalGroup.name = 'NervousSpinalCordAndNerves';
  spinalGroup.userData.anatomyId = 'spinal_cord_nerves';

  // Dedicated sub-group tagged with 'peripheral_nerves' for modular plexus hierarchy,
  // while clickable nerve meshes resolve cleanly to 'spinal_cord_nerves' for anatomyDB inspector.
  const peripheralPlexusGroup = new THREE.Group();
  peripheralPlexusGroup.name = 'PeripheralNervePlexuses';
  peripheralPlexusGroup.userData.anatomyId = 'peripheral_nerves';
  spinalGroup.add(peripheralPlexusGroup);

  const s = spec.vertebraScale;
  const cordGeos: THREE.BufferGeometry[] = [];
  const peripheralGeos: THREE.BufferGeometry[] = [];

  // =========================================================================
  // A. CENTRAL SPINAL CORD (with Cervical & Lumbar Enlargements) + CAUDA EQUINA
  // =========================================================================
  const cordPoints: THREE.Vector3[] = [];
  const sampleSteps = 18;
  const conusY = spec.lumbarStartY + 0.038;

  for (let i = 0; i <= sampleSteps; i += 1) {
    const f = i / sampleSteps;
    const y = lerp(spec.cervicalEndY, conusY, f);
    cordPoints.push(new THREE.Vector3(0, y, sampleSpinalCanalZAtY(spec, y)));
  }

  // Anatomical cervical enlargement (C5-T1) and lumbar enlargement (T11-L1) tapering cleanly at conus
  const cordProfile = (t: number): number => {
    const cervicalEnlarge = 0.22 * gaussian(t, 0.16, 0.08);
    const lumbarEnlarge = 0.18 * gaussian(t, 0.86, 0.08);
    const conusTaper = 1 - 0.55 * smoothstep(0.92, 1.0, t);
    return (1.0 + cervicalEnlarge + lumbarEnlarge) * conusTaper;
  };
  cordGeos.push(
    createTaperedNeuralTube(
      cordPoints,
      preset.cordTubularSegs,
      0.0074 * s,
      0.0062 * s,
      preset.cordRadialSegs,
      cordProfile,
    ),
  );

  // Cauda Equina fan & Filum Terminale descending gently from Conus Medullaris into sacral canal
  const sacrumTipY = spec.sacrumBottomY + 0.022;
  const sacrumZ = sampleSpinalCanalZAtY(spec, spec.lumbarStartY) - 0.004;
  const filumPoints = [
    new THREE.Vector3(0, conusY + 0.004, sampleSpinalCanalZAtY(spec, conusY)),
    new THREE.Vector3(0, spec.lumbarStartY, sampleSpinalCanalZAtY(spec, spec.lumbarStartY)),
    new THREE.Vector3(0, sacrumTipY, sacrumZ),
  ];
  cordGeos.push(
    createTaperedNeuralTube(
      filumPoints,
      Math.max(10, Math.floor(preset.cordTubularSegs * 0.35)),
      0.0038 * s,
      0.0014 * s,
      preset.nerveRadialSegs,
    ),
  );

  // Central descending action-potential impulse paths along the spinal cord
  const fullCordPts = [...cordPoints, new THREE.Vector3(0, sacrumTipY, sacrumZ)];
  impulsePaths.push(
    presampleCurveToPath(fullCordPts, 'spinal_cord_nerves', 0.06, 1.24, 0.0052 * s, 0.72, 36),
    presampleCurveToPath(fullCordPts, 'spinal_cord_nerves', 0.56, 1.24, 0.0052 * s, 0.28, 36),
  );

  // =========================================================================
  // B. THORACIC INTERCOSTAL NERVES (Smoothly Arching Rib-Following Branches)
  // =========================================================================
  const intercostalCount = preset.intercostalPairs;
  for (let i = 0; i < intercostalCount; i += 1) {
    const t = intercostalCount > 1 ? i / (intercostalCount - 1) : 0;
    const rootY = lerp(spec.ribTopY, spec.ribBottomY, t);
    const rootZ = sampleSpinalCanalZAtY(spec, rootY);

    const widthEnvelope =
      0.56 + 0.44 * Math.sin(clamp01(0.14 + t * 0.86) * Math.PI * 0.94);
    const halfW = spec.ribMaxHalfWidth * widthEnvelope;
    const frontZ =
      spec.ribFrontMaxZ *
      (0.65 + 0.35 * Math.sin(clamp01(0.18 + t * 0.82) * Math.PI * 0.92));
    const dropY = lerp(0.016, 0.044, t);

    for (const side of [-1, 1] as const) {
      const p0 = new THREE.Vector3(0, rootY, rootZ);
      const p1 = new THREE.Vector3(
        side * halfW * 0.34,
        rootY - dropY * 0.16,
        rootZ - 0.008,
      );
      const p2 = new THREE.Vector3(
        side * halfW * 0.78,
        rootY - dropY * 0.48,
        lerp(rootZ, frontZ, 0.26),
      );
      const p3 = new THREE.Vector3(
        side * halfW * 0.93,
        rootY - dropY * 0.74,
        lerp(rootZ, frontZ, 0.56),
      );
      const p4 = new THREE.Vector3(
        side * halfW * 0.78,
        rootY - dropY * 0.92,
        lerp(rootZ, frontZ, 0.82),
      );

      peripheralGeos.push(
        createTaperedNeuralTube(
          [p0, p1, p2, p3, p4],
          Math.max(10, Math.floor(preset.nerveTubularSegs * 0.55)),
          0.0024 * s,
          0.0009 * s,
          preset.twigRadialSegs,
        ),
      );

      if (i % 3 === 1) {
        impulsePaths.push(
          presampleCurveToPath(
            [p0, p1, p2, p3, p4],
            'spinal_cord_nerves',
            (side > 0 ? 0.14 : 0.64) + t * 0.38,
            1.08,
            0.0034 * s,
            0.45,
            20,
          ),
        );
      }
    }
  }

  // =========================================================================
  // C. ORGANIC BRACHIAL PLEXUS & UPPER LIMB NERVES (ZERO 90-degree shoulder bends!)
  // =========================================================================
  const shoulderPivots: Record<'left' | 'right', THREE.Group> = {
    left: new THREE.Group(),
    right: new THREE.Group(),
  };

  for (const side of [-1, 1] as const) {
    const sideKey = side > 0 ? 'left' : 'right';
    const shoulderPivot = shoulderPivots[sideKey];
    shoulderPivot.name = `${sideKey === 'left' ? 'Left' : 'Right'}BrachialNervePivot`;
    shoulderPivot.position.set(
      side * spec.shoulderX,
      spec.shoulderY,
      spec.shoulderZ,
    );
    shoulderPivot.rotation.z = side * spec.armAbduction;
    shoulderPivot.rotation.x = 0.035;
    peripheralPlexusGroup.add(shoulderPivot);

    const shoulderMatrix = new THREE.Matrix4()
      .makeTranslation(side * spec.shoulderX, spec.shoulderY, spec.shoulderZ)
      .multiply(new THREE.Matrix4().makeRotationZ(side * spec.armAbduction))
      .multiply(new THREE.Matrix4().makeRotationX(0.035));

    const elbowMatrix = new THREE.Matrix4()
      .makeTranslation(0, -spec.upperArmLength, 0)
      .multiply(new THREE.Matrix4().makeRotationX(-0.14))
      .multiply(new THREE.Matrix4().makeRotationZ(-side * 0.055));

    // Smooth axillary entry point & tangent vector inside shoulderPivot so the brachial
    // plexus flows organically downward-and-outward into the arm with ZERO right-angle kink!
    const armEntryLocal = new THREE.Vector3(
      -side * spec.brachialOffsetX * 0.9,
      -0.032,
      0.001,
    );
    const armUpperLocal = new THREE.Vector3(
      -side * spec.brachialOffsetX * 0.72,
      -0.088,
      0.003,
    );
    const armEntryWorld = armEntryLocal.clone().applyMatrix4(shoulderMatrix);
    const armUpperWorld = armUpperLocal.clone().applyMatrix4(shoulderMatrix);

    // Anatomical C5, C6, C7, C8/T1 roots sweeping smoothly in organic S-curves behind the clavicle
    // into the axillary cords (curving gently down BEFORE reaching the shoulder, never 90°!)
    const plexusRootConfigs = [
      { dy: 0.052, archLift: 0.022, zOff: -0.002, rStart: 0.0027 }, // C5-C6 upper trunk
      { dy: 0.028, archLift: 0.011, zOff: 0.002, rStart: 0.0033 }, // C7 middle trunk
      { dy: 0.004, archLift: -0.002, zOff: 0.004, rStart: 0.0029 }, // C8 lower trunk
      { dy: -0.018, archLift: -0.014, zOff: 0.001, rStart: 0.0023 }, // T1 contribution
    ];

    const cordHubWorld = new THREE.Vector3(
      side * lerp(spec.cervicalPlexusExitX, spec.axillaryX, 0.74),
      spec.axillaryY + 0.008,
      0.001,
    );
    const axillaCurveWorld = new THREE.Vector3(
      side * lerp(spec.axillaryX, spec.shoulderX, 0.56),
      spec.axillaryY - 0.018,
      0.001,
    );

    for (let r = 0; r < plexusRootConfigs.length; r += 1) {
      const cfg = plexusRootConfigs[r];
      const ry = spec.cervicalStartY + cfg.dy;
      const rz = sampleSpinalCanalZAtY(spec, ry);

      const rootCurvePts = [
        new THREE.Vector3(0, ry, rz),
        new THREE.Vector3(
          side * (spec.cervicalPlexusExitX * 0.92),
          ry - 0.012,
          rz + 0.01,
        ),
        new THREE.Vector3(
          side * lerp(spec.cervicalPlexusExitX, spec.axillaryX, 0.42),
          lerp(ry - 0.018, spec.axillaryY + cfg.archLift, 0.65),
          lerp(rz + 0.01, cfg.zOff, 0.65),
        ),
        new THREE.Vector3(
          cordHubWorld.x,
          cordHubWorld.y + cfg.archLift * 0.42,
          cordHubWorld.z + cfg.zOff * 0.6,
        ),
        axillaCurveWorld,
        armEntryWorld,
      ];

      peripheralGeos.push(
        createTaperedNeuralTube(
          rootCurvePts,
          preset.nerveTubularSegs,
          cfg.rStart * s,
          0.0022 * s,
          preset.nerveRadialSegs,
        ),
      );
    }

    // Subtle anatomical plexus division cross-link weaving upper & middle trunks
    peripheralGeos.push(
      createTaperedNeuralTube(
        [
          new THREE.Vector3(
            side * lerp(spec.cervicalPlexusExitX, spec.axillaryX, 0.36),
            spec.cervicalStartY + 0.022,
            0.0,
          ),
          new THREE.Vector3(
            side * lerp(spec.cervicalPlexusExitX, spec.axillaryX, 0.6),
            spec.axillaryY + 0.01,
            0.003,
          ),
          axillaCurveWorld,
        ],
        10,
        0.002 * s,
        0.0018 * s,
        preset.twigRadialSegs,
      ),
    );

    // Upper Arm, Forearm & Hand Tapering Nerve Tracts inside shoulderPivot
    const armNerveGeos: THREE.BufferGeometry[] = [];
    const invShoulderMatrix = shoulderMatrix.clone().invert();
    const axillaInPivot = axillaCurveWorld.clone().applyMatrix4(invShoulderMatrix);

    // 1. Median Nerve (central-anterior sweep down arm -> cubital fossa -> mid-forearm -> palmar branches)
    const wristMedianLocal = new THREE.Vector3(
      0,
      -spec.forearmLength - 0.016,
      0.006,
    ).applyMatrix4(elbowMatrix);

    const medianPts = [
      axillaInPivot,
      armEntryLocal,
      armUpperLocal,
      new THREE.Vector3(
        -side * spec.brachialOffsetX * 0.62,
        -spec.upperArmLength * 0.54,
        0.007,
      ),
      new THREE.Vector3(
        -side * spec.brachialOffsetX * 0.25,
        -spec.upperArmLength - 0.005,
        0.008,
      ),
      new THREE.Vector3(
        0,
        -spec.forearmLength * 0.48,
        0.0075,
      ).applyMatrix4(elbowMatrix),
      wristMedianLocal,
      new THREE.Vector3(
        0,
        -spec.forearmLength - 0.072,
        0.006,
      ).applyMatrix4(elbowMatrix),
    ];
    armNerveGeos.push(
      createTaperedNeuralTube(
        medianPts,
        preset.nerveTubularSegs + 6,
        0.0034 * s,
        0.0011 * s,
        preset.nerveRadialSegs,
      ),
    );

    // 2. Ulnar Nerve (medial sweep hugging behind medial epicondyle -> medial forearm -> hand)
    const wristUlnarLocal = new THREE.Vector3(
      -side * spec.forearmSplitX * 0.9,
      -spec.forearmLength - 0.014,
      0.004,
    ).applyMatrix4(elbowMatrix);

    const ulnarPts = [
      axillaInPivot,
      armEntryLocal,
      new THREE.Vector3(
        -side * (spec.brachialOffsetX + 0.005),
        -spec.upperArmLength * 0.45,
        -0.002,
      ),
      new THREE.Vector3(
        -side * (spec.brachialOffsetX + 0.006),
        -spec.upperArmLength * 0.88,
        -0.007,
      ),
      new THREE.Vector3(
        -side * (spec.brachialOffsetX + 0.003),
        -spec.upperArmLength - 0.012,
        -0.005,
      ),
      new THREE.Vector3(
        -side * spec.forearmSplitX * 1.18,
        -spec.forearmLength * 0.48,
        0.002,
      ).applyMatrix4(elbowMatrix),
      wristUlnarLocal,
      new THREE.Vector3(
        -side * spec.forearmSplitX * 0.82,
        -spec.forearmLength - 0.064,
        0.004,
      ).applyMatrix4(elbowMatrix),
    ];
    armNerveGeos.push(
      createTaperedNeuralTube(
        ulnarPts,
        preset.nerveTubularSegs + 4,
        0.0028 * s,
        0.00095 * s,
        preset.nerveRadialSegs,
      ),
    );

    // 3. Radial Nerve (organic posterior spiral groove around humerus -> lateral elbow -> lateral forearm)
    const radialPts = [
      axillaInPivot,
      armEntryLocal,
      new THREE.Vector3(
        0,
        -spec.upperArmLength * 0.32,
        -0.01,
      ),
      new THREE.Vector3(
        side * spec.brachialOffsetX * 0.72,
        -spec.upperArmLength * 0.64,
        -0.007,
      ),
      new THREE.Vector3(
        side * spec.brachialOffsetX * 0.92,
        -spec.upperArmLength - 0.004,
        0.003,
      ),
      new THREE.Vector3(
        side * spec.forearmSplitX * 1.16,
        -spec.forearmLength * 0.46,
        0.005,
      ).applyMatrix4(elbowMatrix),
      new THREE.Vector3(
        side * spec.forearmSplitX * 0.85,
        -spec.forearmLength - 0.052,
        0.006,
      ).applyMatrix4(elbowMatrix),
    ];
    armNerveGeos.push(
      createTaperedNeuralTube(
        radialPts,
        preset.nerveTubularSegs + 4,
        0.0028 * s,
        0.00095 * s,
        preset.nerveRadialSegs,
      ),
    );

    // Delicate tapering axillary, biceps & palmar digital branches on Medium/High quality
    if (preset.includeFineTwigs) {
      // Musculocutaneous / Biceps branch
      armNerveGeos.push(
        createTaperedNeuralTube(
          [
            armEntryLocal,
            new THREE.Vector3(-side * 0.004, -spec.upperArmLength * 0.34, 0.013),
            new THREE.Vector3(side * 0.006, -spec.upperArmLength * 0.66, 0.012),
          ],
          preset.twigTubularSegs,
          0.0018 * s,
          0.0007 * s,
          preset.twigRadialSegs,
        ),
      );
      // Palmar digital twigs fanning gently into fingers
      for (const fingerBias of [-0.65, 0.65]) {
        armNerveGeos.push(
          createTaperedNeuralTube(
            [
              wristMedianLocal,
              new THREE.Vector3(
                side * fingerBias * 0.006,
                -spec.forearmLength - 0.052,
                0.008 + fingerBias * 0.008,
              ).applyMatrix4(elbowMatrix),
              new THREE.Vector3(
                side * fingerBias * 0.007,
                -spec.forearmLength - 0.092,
                0.008 + fingerBias * 0.014,
              ).applyMatrix4(elbowMatrix),
            ],
            preset.twigTubularSegs,
            0.0011 * s,
            0.0005 * s,
            preset.twigRadialSegs,
          ),
        );
      }
    }

    const mergedArmNerves = mergeNeuralGeometries(armNerveGeos, false);
    if (mergedArmNerves) {
      const armNerveMesh = new THREE.Mesh(mergedArmNerves, mats.accentMat);
      armNerveMesh.name = `${sideKey === 'left' ? 'Left' : 'Right'}BrachialNervesMesh`;
      armNerveMesh.userData.anatomyId = 'spinal_cord_nerves';
      armNerveMesh.renderOrder = 2;
      shoulderPivot.add(armNerveMesh);
    }

    // Full smooth cervical-to-hand action-potential paths in body space
    const fullMedianWorldPts = [
      new THREE.Vector3(
        0,
        spec.cervicalStartY + 0.028,
        sampleSpinalCanalZAtY(spec, spec.cervicalStartY + 0.028),
      ),
      new THREE.Vector3(
        side * lerp(spec.cervicalPlexusExitX, spec.axillaryX, 0.44),
        spec.axillaryY + 0.018,
        0.001,
      ),
      cordHubWorld,
      axillaCurveWorld,
      ...medianPts.slice(1).map((p) => p.clone().applyMatrix4(shoulderMatrix)),
    ];
    impulsePaths.push(
      presampleCurveToPath(
        fullMedianWorldPts,
        'spinal_cord_nerves',
        side > 0 ? 0.16 : 0.66,
        1.05,
        0.0044 * s,
        0.2,
        34,
      ),
    );
    impulsePaths.push(
      presampleCurveToPath(
        [
          new THREE.Vector3(
            0,
            spec.cervicalStartY + 0.004,
            sampleSpinalCanalZAtY(spec, spec.cervicalStartY + 0.004),
          ),
          cordHubWorld,
          axillaCurveWorld,
          ...radialPts.slice(1).map((p) => p.clone().applyMatrix4(shoulderMatrix)),
        ],
        'spinal_cord_nerves',
        side > 0 ? 0.44 : 0.94,
        0.98,
        0.004 * s,
        0.82,
        32,
      ),
    );

    // Keep armUpperWorld referenced cleanly
    void armUpperWorld;

    // =========================================================================
    // D. ORGANIC LUMBOSACRAL / SCIATIC & FEMORAL PLEXUS (ZERO 90-degree hip bends!)
    // =========================================================================
    const thighMidX = lerp(spec.hipSocketX, spec.kneeX, 0.5) - spec.femoralMedialOffset * 0.28;
    const thighMidY = lerp(spec.hipSocketY, spec.kneeY, 0.48);
    const shinMidX = lerp(spec.kneeX, spec.ankleX, 0.5);
    const shinMidY = lerp(spec.kneeY, spec.ankleY, 0.5);

    // 1. Sacral Plexus (L4-S3) -> Graceful Sweeping Sciatic Nerve -> Tibial Nerve -> Plantar Foot
    // Note how the nerve sweeps smoothly downward-and-outward across the pelvis in a gentle S-arc!
    const sciaticNotchX = spec.hipSocketX * 0.72;
    const sciaticNotchY = spec.hipSocketY + 0.018;
    const sciaticGlutealX = spec.hipSocketX * 0.94;
    const sciaticGlutealY = spec.hipSocketY - 0.048;

    const sciaticOriginY = lerp(spec.lumbarStartY, spec.sacrumBottomY, 0.36);
    const sciaticOriginZ = sampleSpinalCanalZAtY(spec, spec.lumbarStartY) - 0.004;

    const sciaticPts = [
      new THREE.Vector3(0, sciaticOriginY + 0.018, sciaticOriginZ),
      new THREE.Vector3(side * 0.032, sciaticOriginY - 0.008, sciaticOriginZ - 0.003),
      new THREE.Vector3(side * sciaticNotchX, sciaticNotchY, -0.018),
      new THREE.Vector3(side * sciaticGlutealX, sciaticGlutealY, -0.02),
      new THREE.Vector3(side * thighMidX, thighMidY, -0.014),
      new THREE.Vector3(side * (spec.kneeX - 0.004), spec.kneeY + 0.012, -0.015),
      new THREE.Vector3(side * (shinMidX - 0.002), shinMidY, -0.012),
      new THREE.Vector3(side * (spec.ankleX - 0.004), spec.ankleY - 0.004, -0.008),
      new THREE.Vector3(side * (spec.ankleX + 0.002), 0.024, spec.footArchLength * 0.92),
    ];
    peripheralGeos.push(
      createTaperedNeuralTube(
        sciaticPts,
        preset.cordTubularSegs + 6,
        0.0048 * s,
        0.0014 * s,
        preset.cordRadialSegs,
      ),
    );

    // Sweeping Lumbosacral Trunk (L4-L5) & S1-S2 sacral roots fanning organically into the sciatic notch
    const sacralRoots = [
      { y: spec.lumbarStartY + 0.042, midX: 0.034, midYOff: -0.016, r: 0.0031 },
      { y: spec.lumbarStartY + 0.014, midX: 0.038, midYOff: -0.014, r: 0.0032 },
      { y: lerp(spec.lumbarStartY, spec.sacrumBottomY, 0.62), midX: 0.036, midYOff: -0.006, r: 0.0026 },
    ];
    for (let sr = 0; sr < sacralRoots.length; sr += 1) {
      const root = sacralRoots[sr];
      const rz = sampleSpinalCanalZAtY(spec, root.y);
      peripheralGeos.push(
        createTaperedNeuralTube(
          [
            new THREE.Vector3(0, root.y, rz),
            new THREE.Vector3(side * root.midX, root.y + root.midYOff, lerp(rz, -0.018, 0.45)),
            new THREE.Vector3(side * sciaticNotchX, sciaticNotchY, -0.018),
            new THREE.Vector3(side * sciaticGlutealX, sciaticGlutealY, -0.02),
          ],
          Math.max(10, Math.floor(preset.nerveTubularSegs * 0.55)),
          root.r * s,
          0.0024 * s,
          preset.nerveRadialSegs,
        ),
      );
    }

    // 2. Common Fibular (Peroneal) Nerve curving smoothly around lateral knee into anterior-lateral shin & dorsum
    const fibularPts = [
      new THREE.Vector3(side * (spec.kneeX - 0.003), spec.kneeY + 0.055, -0.014),
      new THREE.Vector3(side * (spec.kneeX + 0.01), spec.kneeY + 0.008, -0.008),
      new THREE.Vector3(side * (spec.kneeX + 0.017), spec.kneeY - 0.034, 0.004),
      new THREE.Vector3(side * (shinMidX + 0.013), shinMidY, 0.011),
      new THREE.Vector3(side * (spec.ankleX + 0.008), spec.ankleY + 0.008, 0.016),
      new THREE.Vector3(side * (spec.ankleX + 0.011), 0.028, spec.footArchLength * 1.02),
    ];
    peripheralGeos.push(
      createTaperedNeuralTube(
        fibularPts,
        preset.nerveTubularSegs,
        0.003 * s,
        0.001 * s,
        preset.nerveRadialSegs,
      ),
    );

    // 3. Lumbar Plexus (L2-L4) -> Smoothly Arched Femoral Nerve & Saphenous Nerve (anterior-medial leg)
    const femoralOriginY = spec.lumbarStartY + 0.088;
    const femoralOriginZ = sampleSpinalCanalZAtY(spec, femoralOriginY);
    const femoralInguinalX = spec.hipSocketX * 0.78;
    const femoralInguinalY = spec.hipSocketY + 0.032;

    const femoralPts = [
      new THREE.Vector3(0, femoralOriginY, femoralOriginZ),
      new THREE.Vector3(side * 0.034, femoralOriginY - 0.034, lerp(femoralOriginZ, 0.01, 0.45)),
      new THREE.Vector3(side * femoralInguinalX, femoralInguinalY, 0.014),
      new THREE.Vector3(side * (spec.hipSocketX * 0.92), spec.hipSocketY - 0.045, 0.02),
      new THREE.Vector3(side * (thighMidX - 0.005), thighMidY + 0.015, 0.016),
      new THREE.Vector3(side * (spec.kneeX - 0.016), spec.kneeY, 0.006),
      new THREE.Vector3(side * (shinMidX - 0.013), shinMidY, 0.01),
      new THREE.Vector3(side * (spec.ankleX - 0.011), spec.ankleY + 0.004, 0.012),
    ];
    peripheralGeos.push(
      createTaperedNeuralTube(
        femoralPts,
        preset.nerveTubularSegs + 4,
        0.0035 * s,
        0.0011 * s,
        preset.nerveRadialSegs,
      ),
    );

    // Secondary Lumbar Plexus Root (L3) converging smoothly into Femoral trunk
    const l3Y = spec.lumbarStartY + 0.06;
    const l3Z = sampleSpinalCanalZAtY(spec, l3Y);
    peripheralGeos.push(
      createTaperedNeuralTube(
        [
          new THREE.Vector3(0, l3Y, l3Z),
          new THREE.Vector3(side * 0.038, l3Y - 0.026, lerp(l3Z, 0.014, 0.5)),
          new THREE.Vector3(side * femoralInguinalX, femoralInguinalY, 0.014),
        ],
        10,
        0.0025 * s,
        0.002 * s,
        preset.twigRadialSegs,
      ),
    );

    // Delicate tapering muscular twigs in thigh & calf on Medium/High quality
    if (preset.includeFineTwigs) {
      // Quadriceps muscular branch curving off femoral nerve
      peripheralGeos.push(
        createTaperedNeuralTube(
          [
            new THREE.Vector3(side * (spec.hipSocketX * 0.92), spec.hipSocketY - 0.045, 0.02),
            new THREE.Vector3(side * (thighMidX + 0.012), thighMidY + 0.06, 0.024),
            new THREE.Vector3(side * (spec.kneeX + 0.008), spec.kneeY + 0.08, 0.022),
          ],
          preset.twigTubularSegs,
          0.0019 * s,
          0.0007 * s,
          preset.twigRadialSegs,
        ),
      );

      // Obturator medial thigh branch
      peripheralGeos.push(
        createTaperedNeuralTube(
          [
            new THREE.Vector3(side * 0.036, spec.lumbarStartY + 0.02, 0.0),
            new THREE.Vector3(side * (spec.hipSocketX * 0.64), spec.hipSocketY - 0.04, 0.008),
            new THREE.Vector3(side * (thighMidX - 0.022), thighMidY + 0.04, 0.006),
          ],
          preset.twigTubularSegs,
          0.0018 * s,
          0.0007 * s,
          preset.twigRadialSegs,
        ),
      );

      // Hamstring posterior branch off sciatic trunk
      peripheralGeos.push(
        createTaperedNeuralTube(
          [
            new THREE.Vector3(side * sciaticGlutealX, sciaticGlutealY - 0.04, -0.019),
            new THREE.Vector3(side * (thighMidX - 0.014), thighMidY + 0.02, -0.022),
            new THREE.Vector3(side * (thighMidX - 0.018), spec.kneeY + 0.09, -0.019),
          ],
          preset.twigTubularSegs,
          0.002 * s,
          0.0007 * s,
          preset.twigRadialSegs,
        ),
      );

      // Sural / Gastrocnemius posterior calf branch
      peripheralGeos.push(
        createTaperedNeuralTube(
          [
            new THREE.Vector3(side * (spec.kneeX - 0.004), spec.kneeY + 0.008, -0.015),
            new THREE.Vector3(side * (shinMidX + 0.008), shinMidY + 0.05, -0.022),
            new THREE.Vector3(side * (spec.ankleX + 0.006), spec.ankleY + 0.04, -0.016),
          ],
          preset.twigTubularSegs,
          0.0017 * s,
          0.00065 * s,
          preset.twigRadialSegs,
        ),
      );
    }

    // Lower-limb Sciatic & Femoral traveling action-potential impulse paths
    impulsePaths.push(
      presampleCurveToPath(
        sciaticPts,
        'spinal_cord_nerves',
        side > 0 ? 0.26 : 0.76,
        0.94,
        0.0048 * s,
        0.18,
        36,
      ),
      presampleCurveToPath(
        femoralPts,
        'spinal_cord_nerves',
        side > 0 ? 0.52 : 0.02,
        1.0,
        0.0042 * s,
        0.84,
        32,
      ),
    );
  }

  const mergedCord = mergeNeuralGeometries(cordGeos, false);
  if (mergedCord) {
    const cordMesh = new THREE.Mesh(mergedCord, mats.primaryMat);
    cordMesh.name = 'SpinalCordCentralMesh';
    cordMesh.userData.anatomyId = 'spinal_cord_nerves';
    cordMesh.renderOrder = 2;
    spinalGroup.add(cordMesh);
  }

  const mergedPeripheral = mergeNeuralGeometries(peripheralGeos, false);
  if (mergedPeripheral) {
    const peripheralMesh = new THREE.Mesh(mergedPeripheral, mats.accentMat);
    peripheralMesh.name = 'PeripheralNerveNetworkMesh';
    peripheralMesh.userData.anatomyId = 'spinal_cord_nerves';
    peripheralMesh.renderOrder = 2;
    peripheralPlexusGroup.add(peripheralMesh);
  }

  return {
    spinalGroup,
    leftShoulderPivot: shoulderPivots.left,
    rightShoulderPivot: shoulderPivots.right,
  };
}

/**
 * Phase 31 + Visual Overhaul Batch 1 — System 6 (Nervous):
 * Builds an anatomically sculpted 3D Brain (unified Cerebrum with longitudinal fissure,
 * sculpted lobes & gyri/sulci cortical folds, striated Cerebellum, tapered Brainstem)
 * flowing into the Spinal Cord and organic curved Brachial & Lumbosacral/Sciatic
 * Peripheral Nerve Plexuses with traveling golden-cyan action-potential impulses.
 */
export function buildNervousMacro(
  quality: GraphicsQuality,
  sex: AnatomySex,
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];
  const spec = sex === 'male' ? MALE_NERVOUS_SPEC : FEMALE_NERVOUS_SPEC;

  const rootGroup = new THREE.Group();
  rootGroup.name = `NervousMacro_${sex}`;
  rootGroup.userData.systemId = 'nervous';

  // Align ground offset identically with integumentaryMacro, skeletal, muscular & circulatory modules
  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'NervousMacroBody';
  bodyGroup.position.y = BODY_GROUND_OFFSET_Y;
  rootGroup.add(bodyGroup);

  const cerebrumMats = createNeuralMaterialPair(
    NEURAL_CORTEX_BASE_COLOR,
    NEURAL_CORTEX_EMISSIVE_COLOR,
    NEURAL_RIDGE_BASE_COLOR,
    NEURAL_RIDGE_EMISSIVE_COLOR,
    0.95,
    0.92,
    true,
  );
  // Dedicated material pair for the right cerebral hemisphere so Phase 33 cerebral ischemia
  // visibly dims and tints one hemisphere with a pulsing dark crimson-violet zone
  const ischemicHemiMats = createNeuralMaterialPair(
    NEURAL_CORTEX_BASE_COLOR,
    NEURAL_CORTEX_EMISSIVE_COLOR,
    NEURAL_RIDGE_BASE_COLOR,
    NEURAL_RIDGE_EMISSIVE_COLOR,
    0.95,
    0.92,
    true,
  );
  const cerebellumMats = createNeuralMaterialPair(
    CEREBELLUM_BASE_COLOR,
    CEREBELLUM_EMISSIVE_COLOR,
    CEREBELLUM_ACCENT_COLOR,
    NEURAL_RIDGE_EMISSIVE_COLOR,
    0.95,
    0.94,
    true,
  );
  const brainstemMats = createNeuralMaterialPair(
    BRAINSTEM_BASE_COLOR,
    BRAINSTEM_EMISSIVE_COLOR,
    NEURAL_RIDGE_BASE_COLOR,
    NEURAL_RIDGE_EMISSIVE_COLOR,
    0.95,
    0.94,
    false,
  );
  const spinalMats = createNeuralMaterialPair(
    NERVE_TRACT_BASE_COLOR,
    NERVE_TRACT_EMISSIVE_COLOR,
    NEURAL_RIDGE_BASE_COLOR,
    NEURAL_RIDGE_EMISSIVE_COLOR,
    0.95,
    0.92,
    false,
  );

  const rawPaths: ActionPotentialPath[] = [];

  // Unified Brain parent group tagged with `anatomyId = 'brain'`
  const brainGroup = new THREE.Group();
  brainGroup.name = 'NervousBrain';
  brainGroup.userData.anatomyId = 'brain';

  const cerebrumGroup = buildCerebrumGroup(
    preset,
    spec,
    cerebrumMats,
    ischemicHemiMats,
    rawPaths,
  );
  const cerebellumGroup = buildCerebellumGroup(preset, spec, cerebellumMats);
  const brainstemGroup = buildBrainstemGroup(
    preset,
    spec,
    brainstemMats,
    rawPaths,
  );
  brainGroup.add(cerebrumGroup, cerebellumGroup, brainstemGroup);

  const { spinalGroup, leftShoulderPivot, rightShoulderPivot } =
    buildSpinalCordAndNervesGroup(preset, spec, spinalMats, rawPaths);

  bodyGroup.add(brainGroup, spinalGroup);

  // Distribute golden-cyan action-potential impulse instances across all neural pathways
  const targetCount = preset.impulseInstanceCount;
  const expandedPaths: ActionPotentialPath[] = [];
  for (let i = 0; i < targetCount; i += 1) {
    const basePath = rawPaths[i % rawPaths.length];
    const cycleLayer = Math.floor(i / rawPaths.length);
    expandedPaths.push({
      ...basePath,
      phaseOffset: (basePath.phaseOffset + cycleLayer * 0.37 + i * 0.043) % 1,
      cyanBias: clamp01(basePath.cyanBias + (cycleLayer % 2 === 0 ? 0.14 : -0.14)),
    });
  }

  // Sleek elongated impulse spark oriented along each nerve curve's local tangent
  const impulseGeo = new THREE.SphereGeometry(1, 8, 6);
  impulseGeo.scale(0.85, 0.85, 2.15);

  const impulseMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: IMPULSE_CYAN_COLOR.clone(),
    emissiveIntensity: 1.75,
    roughness: 0.14,
    metalness: 0.06,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
  });
  impulseMat.userData = {
    lodBaseOpacity: 0.94,
    lodSolidDepthWrite: false,
  };

  const impulseMesh = new THREE.InstancedMesh(
    impulseGeo,
    impulseMat,
    expandedPaths.length,
  );
  impulseMesh.name = 'NeuralActionPotentialImpulses';
  impulseMesh.frustumCulled = false;
  impulseMesh.renderOrder = 3;
  bodyGroup.add(impulseMesh);

  const refs: NervousMacroRefs = {
    signalPhase: 0,
    elapsed: 0,
    visualHypoxia: 0,
    visualIschemia: 0,
    visualStress: 0,
    visualSedated: 0,
    visualConductionFactor: 1,
    leftShoulderPivot,
    rightShoulderPivot,
    baseArmAbduction: spec.armAbduction,
    materialsById: {
      cerebrum: cerebrumMats,
      cerebellum: cerebellumMats,
      brainstem: brainstemMats,
      spinal_cord_nerves: spinalMats,
    },
    ischemicHemiMats,
    impulseMesh,
    impulseMat,
    impulsePaths: expandedPaths,
  };
  rootGroup.userData.nervousMacroRefs = refs;

  // Initialize impulse instance transforms & colors on build
  updateNervousMacro(rootGroup, 0, 0, null);

  // Freeze static brain/cord/leg-nerve matrices while keeping dynamic pivots & impulseMesh active
  freezeStaticTransforms(rootGroup);

  return rootGroup;
}

/**
 * Per-frame bioluminescent action-potential signal pulse propagation from the brain
 * down the spinal cord and out along the organic limb nerve plexuses.
 * - Preserves Phase 33 Cerebral Ischemia, Acute Stress, Sedation, Hypoxia, Arrest & Selection.
 * - Strictly zero per-frame allocations using `SCRATCH_VEC3` and `SCRATCH_COLOR`.
 */
export function updateNervousMacro(
  group: THREE.Group,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null,
): void {
  const refs = group.userData.nervousMacroRefs as NervousMacroRefs | undefined;
  if (!refs) return;

  refs.elapsed += dt;

  // Synchronize subtle breathing arm sway identically with integumentaryMacro & circulatoryMacro
  const armSway = Math.sin(refs.elapsed * 1.45 - 0.35) * 0.007;
  refs.leftShoulderPivot.rotation.z = refs.baseArmAbduction + armSway;
  refs.rightShoulderPivot.rotation.z = -(refs.baseArmAbduction + armSway);

  // 1. Live Physiological Coupling: Hypoxia, Cerebral Ischemia, Acute Stress, Sedation & Arrest
  const oxygen = physiologyEngine.oxygen;
  const cerebralPerfusion = physiologyEngine.cerebralPerfusion;
  const stressLevel = physiologyEngine.stressLevel;
  const neuralCondition = physiologyEngine.neuralCondition;
  const isArrest =
    physiologyEngine.ecgRhythm === 'arrest' ||
    physiologyEngine.status === 'arrest';

  const targetHypoxia = oxygen < 85 ? clamp01((85 - oxygen) / 14) : 0;
  const targetIschemia =
    cerebralPerfusion < 65 || neuralCondition === 'ischemia'
      ? clamp01((68 - cerebralPerfusion) / 34)
      : 0;
  const targetStress =
    stressLevel > 55 || neuralCondition === 'stress'
      ? clamp01((stressLevel - 45) / 42)
      : 0;
  const targetSedated = neuralCondition === 'sedated' ? 1 : 0;

  if (dt > 0) {
    refs.visualHypoxia = THREE.MathUtils.damp(refs.visualHypoxia, targetHypoxia, 5.5, dt);
    refs.visualIschemia = THREE.MathUtils.damp(refs.visualIschemia, targetIschemia, 6.0, dt);
    refs.visualStress = THREE.MathUtils.damp(refs.visualStress, targetStress, 6.5, dt);
    refs.visualSedated = THREE.MathUtils.damp(refs.visualSedated, targetSedated, 5.0, dt);
  } else {
    refs.visualHypoxia = targetHypoxia;
    refs.visualIschemia = targetIschemia;
    refs.visualStress = targetStress;
    refs.visualSedated = targetSedated;
  }

  const hypoxia = refs.visualHypoxia;
  const ischemia = refs.visualIschemia;
  const stress = refs.visualStress;
  const sedated = refs.visualSedated;

  let baseConduction = 1.0 + stress * 1.15 - sedated * 0.28;
  baseConduction *= lerp(1.0, 0.34, ischemia);
  baseConduction *= lerp(1.0, 0.28, hypoxia);
  const targetConduction = isArrest ? 0 : Math.max(0.18, baseConduction);

  refs.visualConductionFactor =
    dt > 0
      ? THREE.MathUtils.damp(refs.visualConductionFactor, targetConduction, 7.5, dt)
      : targetConduction;

  const conduction = refs.visualConductionFactor;

  if (!isArrest && dt > 0) {
    const ischemicStutterGate =
      ischemia > 0.08
        ? lerp(
            1.0,
            0.22 +
              0.78 *
                clamp01(
                  Math.sin(refs.elapsed * 11.5) * Math.cos(refs.elapsed * 4.7) + 0.35,
                ),
            ischemia,
          )
        : 1.0;
    refs.signalPhase =
      (refs.signalPhase + dt * 0.64 * conduction * ischemicStutterGate) % 1;
  }

  // 2. Update Golden-Cyan Action-Potential Impulse Instances along 3D Curved Tracts (zero-GC)
  const paths = refs.impulsePaths;
  const wholeSystemSelected =
    selectedAnatomyId === 'nervous' ||
    selectedAnatomyId === 'brain' ||
    selectedAnatomyId === 'cerebral_ischemia' ||
    selectedAnatomyId === 'neural_stress' ||
    selectedAnatomyId === 'sedative_neuroprotection';

  for (let i = 0; i < paths.length; i += 1) {
    const path = paths[i];
    let u = (((refs.signalPhase * path.speedMultiplier + path.phaseOffset) % 1) + 1) % 1;

    const isDescendingTract =
      path.regionId === 'brainstem' || path.regionId === 'spinal_cord_nerves';
    if (ischemia > 0.05 && isDescendingTract) {
      const stutterSteps = 10;
      const quantizedU = Math.floor(u * stutterSteps) / stutterSteps;
      const jitter = Math.sin(refs.elapsed * 14.0 + i * 2.1) * 0.025 * ischemia;
      u = clamp01(lerp(u, quantizedU, ischemia * 0.68) + jitter);
    }

    const maxIdx = path.pointCount - 1;
    const exactIdx = u * maxIdx;
    const idx0 = Math.min(maxIdx, Math.floor(exactIdx));
    const idx1 = Math.min(maxIdx, idx0 + 1);
    const frac = exactIdx - idx0;

    const i0 = idx0 * 3;
    const i1 = idx1 * 3;
    SCRATCH_VEC3.set(
      lerp(path.samples[i0], path.samples[i1], frac),
      lerp(path.samples[i0 + 1], path.samples[i1 + 1], frac),
      lerp(path.samples[i0 + 2], path.samples[i1 + 2], frac),
    );

    // Orient spark smoothly along local tangent vector
    const tPrevIdx = Math.max(0, idx0 - 1) * 3;
    const tNextIdx = Math.min(maxIdx, idx0 + 1) * 3;
    _impulseTangent.set(
      path.samples[tNextIdx] - path.samples[tPrevIdx],
      path.samples[tNextIdx + 1] - path.samples[tPrevIdx + 1],
      path.samples[tNextIdx + 2] - path.samples[tPrevIdx + 2],
    );
    if (_impulseTangent.lengthSq() > 1e-10) {
      _impulseTangent.normalize();
      _impulseDummy.quaternion.setFromUnitVectors(_impulseUnitZ, _impulseTangent);
    } else {
      _impulseDummy.quaternion.identity();
    }

    const envelope = Math.sin(u * Math.PI);
    const isRegionSelected =
      selectedAnatomyId === path.regionId ||
      (selectedAnatomyId === 'peripheral_nerves' && path.regionId === 'spinal_cord_nerves') ||
      wholeSystemSelected;
    const selectionBoost = isRegionSelected ? 1.28 : 1.0;

    const ischemicFlicker =
      ischemia > 0.05
        ? lerp(
            1.0,
            0.35 + 0.65 * (0.5 + 0.5 * Math.sin(refs.elapsed * 13.0 + i * 1.7)),
            ischemia,
          )
        : 1.0;
    const stressScaleBoost = 1.0 + stress * 0.34;
    const arrestShrink = isArrest
      ? 0.0001
      : lerp(1.0, 0.52, hypoxia) * ischemicFlicker * stressScaleBoost;

    const scale =
      path.baseScale * (0.48 + 0.64 * envelope) * selectionBoost * arrestShrink;

    _impulseDummy.position.copy(SCRATCH_VEC3);
    _impulseDummy.scale.setScalar(scale);
    _impulseDummy.updateMatrix();
    refs.impulseMesh.setMatrixAt(i, _impulseDummy.matrix);

    // Golden-cyan shimmer per impulse using SCRATCH_COLOR (zero GC)
    const waveCyan = clamp01(
      path.cyanBias + 0.25 * Math.sin(u * Math.PI * 2.0 + refs.elapsed * 2.8),
    );
    SCRATCH_COLOR.copy(IMPULSE_GOLD_COLOR)
      .lerp(IMPULSE_CYAN_COLOR, waveCyan)
      .lerp(STRESS_ELECTRIC_GOLD_COLOR, stress * 0.78)
      .lerp(SEDATED_COOL_CYAN_COLOR, sedated * 0.85)
      .lerp(ISCHEMIA_CRIMSON_COLOR, ischemia * 0.6);
    refs.impulseMesh.setColorAt(i, SCRATCH_COLOR);
  }
  refs.impulseMesh.instanceMatrix.needsUpdate = true;
  if (refs.impulseMesh.instanceColor) {
    refs.impulseMesh.instanceColor.needsUpdate = true;
  }

  _impulseTargetColor
    .copy(IMPULSE_GOLD_COLOR)
    .lerp(IMPULSE_CYAN_COLOR, 0.35)
    .lerp(STRESS_ELECTRIC_GOLD_COLOR, stress * 0.85)
    .lerp(SEDATED_COOL_CYAN_COLOR, sedated * 0.78)
    .lerp(ISCHEMIA_CRIMSON_COLOR, ischemia * 0.55);
  _impulseTargetEmissive
    .copy(IMPULSE_CYAN_COLOR)
    .lerp(STRESS_AMBER_COLOR, stress * 0.9)
    .lerp(SEDATED_COOL_CYAN_COLOR, sedated * 0.92)
    .lerp(ISCHEMIA_VIOLET_COLOR, ischemia * 0.65);

  const impulseBlend = dt > 0 ? 1 - Math.exp(-9.0 * dt) : 1;
  refs.impulseMat.color.lerp(_impulseTargetColor, impulseBlend);
  refs.impulseMat.emissive.lerp(_impulseTargetEmissive, impulseBlend);

  const targetImpulseIntensity = isArrest
    ? 0.05
    : (1.75 + pulse * 0.42 + stress * 1.15 + sedated * 0.25) *
      lerp(1.0, 0.42, ischemia) *
      lerp(1.0, 0.55, hypoxia);
  refs.impulseMat.emissiveIntensity =
    dt > 0
      ? THREE.MathUtils.damp(
          refs.impulseMat.emissiveIntensity,
          targetImpulseIntensity,
          9.0,
          dt,
        )
      : targetImpulseIntensity;

  // 3. Update Region Materials (Action-Potential Wave Modulation + Pathology + Selection Highlight)
  const blend = dt > 0 ? 1 - Math.exp(-8.5 * dt) : 1;

  for (let i = 0; i < NERVOUS_ANATOMY_IDS.length; i += 1) {
    const id = NERVOUS_ANATOMY_IDS[i];
    const matPair = refs.materialsById[id];
    const isSelected =
      selectedAnatomyId === id ||
      (selectedAnatomyId === 'peripheral_nerves' && id === 'spinal_cord_nerves') ||
      (selectedAnatomyId === 'cerebral_ischemia' &&
        (id === 'cerebrum' || id === 'brainstem')) ||
      (selectedAnatomyId === 'neural_stress' &&
        (id === 'cerebrum' || id === 'spinal_cord_nerves')) ||
      (selectedAnatomyId === 'sedative_neuroprotection' && id === 'cerebrum') ||
      (selectedAnatomyId === 'brain' &&
        (id === 'cerebrum' || id === 'cerebellum' || id === 'brainstem'));

    const regionalWavePhase =
      id === 'cerebrum'
        ? 0.0
        : id === 'cerebellum'
          ? 0.15
          : id === 'brainstem'
            ? 0.25
            : 0.48;
    const actionWave = isArrest
      ? 0
      : 0.5 +
        0.5 * Math.sin((refs.signalPhase - regionalWavePhase) * Math.PI * 2 * 2.0);

    const sedativeWave =
      sedated > 0.01
        ? 0.5 + 0.5 * Math.sin(refs.elapsed * 2.4 - regionalWavePhase * Math.PI * 2.5)
        : 0;

    const regionIschemiaDim =
      id === 'brainstem' || id === 'spinal_cord_nerves'
        ? lerp(1.0, 0.48, ischemia)
        : lerp(1.0, 0.72, ischemia);

    const healthyPrimaryGlow =
      (0.44 +
        actionWave * (0.28 + stress * 0.42) +
        pulse * 0.12 +
        stress * 0.36 +
        sedativeWave * sedated * 0.32) *
      regionIschemiaDim *
      lerp(1.0, 0.38, hypoxia) *
      (isArrest ? 0.22 : 1.0);
    const healthyAccentGlow =
      (0.72 +
        actionWave * (0.48 + stress * 0.62) +
        pulse * 0.16 +
        stress * 0.52 +
        sedativeWave * sedated * 0.45) *
      regionIschemiaDim *
      lerp(1.0, 0.35, hypoxia) *
      (isArrest ? 0.18 : 1.0);

    _targetBaseColor
      .copy(matPair.basePrimaryColor)
      .lerp(STRESS_AMBER_COLOR, stress * 0.58)
      .lerp(SEDATED_COOL_CYAN_COLOR, sedated * (0.52 + 0.28 * sedativeWave))
      .lerp(HYPOXIC_NEURAL_BASE_COLOR, hypoxia * 0.72);
    _targetEmissiveColor
      .copy(matPair.basePrimaryEmissive)
      .lerp(STRESS_AMBER_COLOR, stress * 0.76)
      .lerp(SEDATED_COOL_CYAN_COLOR, sedated * (0.68 + 0.25 * sedativeWave))
      .lerp(HYPOXIC_NEURAL_EMISSIVE_COLOR, hypoxia * 0.78);

    _targetAccentColor
      .copy(matPair.baseAccentColor)
      .lerp(STRESS_ELECTRIC_GOLD_COLOR, stress * 0.72)
      .lerp(SEDATED_COOL_CYAN_COLOR, sedated * (0.58 + 0.3 * sedativeWave))
      .lerp(HYPOXIC_NEURAL_BASE_COLOR, hypoxia * 0.65);
    _targetAccentEmissive
      .copy(matPair.baseAccentEmissive)
      .lerp(STRESS_AMBER_COLOR, stress * 0.85)
      .lerp(SEDATED_COOL_CYAN_COLOR, sedated * (0.76 + 0.22 * sedativeWave))
      .lerp(HYPOXIC_NEURAL_EMISSIVE_COLOR, hypoxia * 0.72);

    if (
      (id === 'brainstem' || id === 'spinal_cord_nerves') &&
      ischemia > 0.05
    ) {
      _targetBaseColor.lerp(ISCHEMIA_VIOLET_COLOR, ischemia * 0.38);
      _targetEmissiveColor.lerp(ISCHEMIA_CRIMSON_COLOR, ischemia * 0.45);
    }

    if (isSelected) {
      _targetBaseColor.lerp(SELECTED_NEURAL_TINT, 0.36);
      _targetEmissiveColor.lerp(SELECTION_HIGHLIGHT_EMISSIVE, 0.72);
      _targetAccentColor.lerp(SELECTED_NEURAL_TINT, 0.42);
      _targetAccentEmissive.lerp(SELECTION_HIGHLIGHT_EMISSIVE, 0.78);
    } else if (wholeSystemSelected) {
      _targetEmissiveColor.lerp(SELECTION_CYAN_COLOR, 0.32);
      _targetAccentEmissive.lerp(SELECTION_CYAN_COLOR, 0.38);
    }

    const targetPrimaryIntensity = isSelected
      ? 1.24 + pulse * 0.28 + actionWave * 0.22 + stress * 0.35
      : wholeSystemSelected
        ? 0.84 + actionWave * 0.25 + stress * 0.25
        : healthyPrimaryGlow;

    const targetAccentIntensity = isSelected
      ? 1.54 + pulse * 0.32 + actionWave * 0.28 + stress * 0.42
      : wholeSystemSelected
        ? 1.06 + actionWave * 0.3 + stress * 0.32
        : healthyAccentGlow;

    matPair.primaryMat.color.lerp(_targetBaseColor, blend);
    matPair.primaryMat.emissive.lerp(_targetEmissiveColor, blend);
    matPair.primaryMat.emissiveIntensity =
      dt > 0
        ? THREE.MathUtils.damp(
            matPair.primaryMat.emissiveIntensity,
            targetPrimaryIntensity,
            10.0,
            dt,
          )
        : targetPrimaryIntensity;

    matPair.accentMat.color.lerp(_targetAccentColor, blend);
    matPair.accentMat.emissive.lerp(_targetAccentEmissive, blend);
    matPair.accentMat.emissiveIntensity =
      dt > 0
        ? THREE.MathUtils.damp(
            matPair.accentMat.emissiveIntensity,
            targetAccentIntensity,
            10.0,
            dt,
          )
        : targetAccentIntensity;

    // 4. Right Cerebral Hemisphere Unilateral Ischemic Zone (Phase 33: #991b1b crimson / #581c87 violet)
    if (id === 'cerebrum') {
      const ischPair = refs.ischemicHemiMats;
      const ischemicPulse = 0.5 + 0.5 * Math.sin(refs.elapsed * 4.6);
      _ischemicPulseColor
        .copy(ISCHEMIA_CRIMSON_COLOR)
        .lerp(ISCHEMIA_VIOLET_COLOR, 0.35 + 0.45 * ischemicPulse);

      _targetBaseColor.copy(_targetBaseColor).lerp(_ischemicPulseColor, ischemia * 0.88);
      _targetEmissiveColor
        .copy(_targetEmissiveColor)
        .lerp(_ischemicPulseColor, ischemia * 0.94);

      _targetAccentColor.copy(_targetAccentColor).lerp(ISCHEMIA_VIOLET_COLOR, ischemia * 0.86);
      _targetAccentEmissive
        .copy(_targetAccentEmissive)
        .lerp(ISCHEMIA_CRIMSON_COLOR, ischemia * 0.92);

      const ischemicDimPrimary = lerp(
        targetPrimaryIntensity,
        0.26 + 0.32 * ischemicPulse,
        ischemia,
      );
      const ischemicDimAccent = lerp(
        targetAccentIntensity,
        0.34 + 0.42 * ischemicPulse,
        ischemia,
      );

      ischPair.primaryMat.color.lerp(_targetBaseColor, blend);
      ischPair.primaryMat.emissive.lerp(_targetEmissiveColor, blend);
      ischPair.primaryMat.emissiveIntensity =
        dt > 0
          ? THREE.MathUtils.damp(
              ischPair.primaryMat.emissiveIntensity,
              ischemicDimPrimary,
              10.0,
              dt,
            )
          : ischemicDimPrimary;

      ischPair.accentMat.color.lerp(_targetAccentColor, blend);
      ischPair.accentMat.emissive.lerp(_targetAccentEmissive, blend);
      ischPair.accentMat.emissiveIntensity =
        dt > 0
          ? THREE.MathUtils.damp(
              ischPair.accentMat.emissiveIntensity,
              ischemicDimAccent,
              10.0,
              dt,
            )
          : ischemicDimAccent;
    }
  }
}
