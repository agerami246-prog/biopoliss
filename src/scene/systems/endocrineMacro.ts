import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';
import {
  SCRATCH_COLOR,
  SCRATCH_VEC3,
  freezeStaticTransforms,
} from '../memoryUtils';

interface EndocrineQualityPreset {
  pituitarySegs: number;
  thyroidWidthSegs: number;
  thyroidHeightSegs: number;
  isthmusTubularSegs: number;
  adrenalWidthSegs: number;
  adrenalHeightSegs: number;
  pancreasTubularSegs: number;
  pancreasRadialSegs: number;
  isletCount: number;
  axisTubularSegs: number;
  axisRadialSegs: number;
  hormoneParticleCount: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, EndocrineQualityPreset> = {
  low: {
    pituitarySegs: 12,
    thyroidWidthSegs: 16,
    thyroidHeightSegs: 12,
    isthmusTubularSegs: 12,
    adrenalWidthSegs: 14,
    adrenalHeightSegs: 12,
    pancreasTubularSegs: 18,
    pancreasRadialSegs: 8,
    isletCount: 16,
    axisTubularSegs: 18,
    axisRadialSegs: 5,
    hormoneParticleCount: 60,
  },
  medium: {
    pituitarySegs: 18,
    thyroidWidthSegs: 24,
    thyroidHeightSegs: 18,
    isthmusTubularSegs: 18,
    adrenalWidthSegs: 22,
    adrenalHeightSegs: 16,
    pancreasTubularSegs: 28,
    pancreasRadialSegs: 12,
    isletCount: 24,
    axisTubularSegs: 28,
    axisRadialSegs: 6,
    hormoneParticleCount: 96,
  },
  high: {
    pituitarySegs: 24,
    thyroidWidthSegs: 32,
    thyroidHeightSegs: 24,
    isthmusTubularSegs: 24,
    adrenalWidthSegs: 28,
    adrenalHeightSegs: 22,
    pancreasTubularSegs: 38,
    pancreasRadialSegs: 14,
    isletCount: 32,
    axisTubularSegs: 36,
    axisRadialSegs: 8,
    hormoneParticleCount: 132,
  },
};

interface EndocrineSexSpec {
  // 1. Hypothalamus & Pituitary aligned beneath brain base in nervousMacro (anterior to pons)
  hypothalamusY: number;
  hypothalamusZ: number;
  pituitaryY: number;
  pituitaryZ: number;
  pituitaryScale: number;

  // 2. Thyroid hugging anterior trachea in respiratoryMacro (zero clipping)
  tracheaZ: number;
  tracheaRadius: number;
  thyroidCenterY: number;
  thyroidScale: number;

  // 3. Adrenal (Suprarenal) Glands seated atop superior poles of kidneys in urinaryMacro
  leftAdrenalX: number;
  leftAdrenalY: number;
  rightAdrenalX: number;
  rightAdrenalY: number;
  adrenalZ: number;
  adrenalScale: number;

  // 4. Endocrine Pancreas Islets of Langerhans aligned with digestiveMacro pancreas
  pancreasHeadX: number;
  pancreasHeadY: number;
  pancreasHeadZ: number;
  pancreasTailX: number;
  pancreasTailY: number;
  pancreasTailZ: number;
  pancreasRadius: number;

  // 5. Central vascular bloodstream axis coordinates
  axisMidNeckY: number;
  axisThoraxY: number;
  axisThoraxZ: number;
  axisRenalHubY: number;
  axisRenalHubZ: number;
  axisRadius: number;
}

const MALE_ENDOCRINE_SPEC: EndocrineSexSpec = {
  hypothalamusY: 1.678,
  hypothalamusZ: 0.0175,
  pituitaryY: 1.662,
  pituitaryZ: 0.0255,
  pituitaryScale: 1.0,

  tracheaZ: 0.008,
  tracheaRadius: 0.0118,
  thyroidCenterY: 1.442,
  thyroidScale: 1.0,

  // Exact superior poles of tilted male kidneys (right adrenal slightly lower than left)
  leftAdrenalX: 0.0512,
  leftAdrenalY: 1.0875,
  rightAdrenalX: -0.0512,
  rightAdrenalY: 1.0595,
  adrenalZ: -0.0205,
  adrenalScale: 1.0,

  pancreasHeadX: -0.014,
  pancreasHeadY: 0.982,
  pancreasHeadZ: 0.001,
  pancreasTailX: 0.062,
  pancreasTailY: 1.014,
  pancreasTailZ: -0.009,
  pancreasRadius: 0.0114,

  axisMidNeckY: 1.545,
  axisThoraxY: 1.28,
  axisThoraxZ: 0.005,
  axisRenalHubY: 1.052,
  axisRenalHubZ: -0.011,
  axisRadius: 0.00145,
};

const FEMALE_ENDOCRINE_SPEC: EndocrineSexSpec = {
  hypothalamusY: 1.621,
  hypothalamusZ: 0.016,
  pituitaryY: 1.606,
  pituitaryZ: 0.0235,
  pituitaryScale: 0.91,

  tracheaZ: 0.007,
  tracheaRadius: 0.0102,
  thyroidCenterY: 1.394,
  thyroidScale: 0.88,

  // Exact superior poles of tilted female kidneys (right adrenal slightly lower than left)
  leftAdrenalX: 0.045,
  leftAdrenalY: 1.054,
  rightAdrenalX: -0.045,
  rightAdrenalY: 1.028,
  adrenalZ: -0.012,
  adrenalScale: 0.89,

  pancreasHeadX: -0.012,
  pancreasHeadY: 0.958,
  pancreasHeadZ: 0.0,
  pancreasTailX: 0.052,
  pancreasTailY: 0.988,
  pancreasTailZ: -0.008,
  pancreasRadius: 0.0098,

  axisMidNeckY: 1.495,
  axisThoraxY: 1.238,
  axisThoraxZ: 0.004,
  axisRenalHubY: 1.024,
  axisRenalHubZ: -0.003,
  axisRadius: 0.0013,
};

const BODY_GROUND_OFFSET_Y = 0.018;

// Bioluminescent palette for System 10: Endocrine Macro (Phase 45)
// 1. Hypothalamus & Pituitary (Master Violet-Magenta)
const PITUITARY_ANTERIOR_COLOR = new THREE.Color('#d946ef');
const PITUITARY_POSTERIOR_COLOR = new THREE.Color('#a855f7');
const PITUITARY_EMISSIVE_COLOR = new THREE.Color('#c026d3');
const PITUITARY_HALO_COLOR = new THREE.Color('#e879f9');

// 2. Thyroid Gland (Bioluminescent Rose-Gold / Amber-Pink + Warm Rose-Amber Metabolic Radiance)
const THYROID_BASE_COLOR = new THREE.Color('#f43f5e');
const THYROID_EMISSIVE_COLOR = new THREE.Color('#fb7185');
const THYROID_CORE_COLOR = new THREE.Color('#fda4af');
const THYROID_CORE_EMISSIVE = new THREE.Color('#f59e0b');
const THYROID_HYPER_COLOR = new THREE.Color('#fb923c');
const THYROID_HYPER_EMISSIVE = new THREE.Color('#f59e0b');

// 3. Adrenal Glands (Golden-Amber Cortex + Electric Gold-Orange Stress Medulla)
const ADRENAL_BASE_COLOR = new THREE.Color('#f59e0b');
const ADRENAL_EMISSIVE_COLOR = new THREE.Color('#fbbf24');
const ADRENAL_MEDULLA_COLOR = new THREE.Color('#fef08a');
const ADRENAL_STRESS_COLOR = new THREE.Color('#fde047');
const ADRENAL_STRESS_EMISSIVE = new THREE.Color('#f97316');
const ADRENAL_ORANGE_AURA = new THREE.Color('#fb923c');

// 4. Endocrine Pancreas Islets of Langerhans (Translucent Luminous Cyan-Gold + Crisp Cyan-Emerald Insulin Pulse)
const ISLET_ENVELOPE_COLOR = new THREE.Color('#22d3ee');
const ISLET_ENVELOPE_EMISSIVE = new THREE.Color('#0ea5e9');
const ISLET_NODE_CYAN = new THREE.Color('#22d3ee');
const ISLET_NODE_GOLD = new THREE.Color('#fde047');
const ISLET_SURGE_CYAN = new THREE.Color('#67e8f9');
const ISLET_SURGE_GOLD = new THREE.Color('#fef08a');
const ISLET_EMERALD_PULSE = new THREE.Color('#34d399');

// 5. Endocrine Vascular Axis Guides
const AXIS_BASE_COLOR = new THREE.Color('#a78bfa');
const AXIS_EMISSIVE_COLOR = new THREE.Color('#38bdf8');

// 6. Color-coded Hormone Particle Palette
const HORMONE_PITUITARY_COLOR = new THREE.Color('#e879f9');
const HORMONE_THYROID_COLOR = new THREE.Color('#fb7185');
const HORMONE_THYROID_SURGE_COLOR = new THREE.Color('#fdba74');
const HORMONE_ADRENAL_CALM_COLOR = new THREE.Color('#fbbf24');
const HORMONE_ADRENAL_SURGE_COLOR = new THREE.Color('#fef08a');
const HORMONE_ISLET_CYAN_COLOR = new THREE.Color('#22d3ee');
const HORMONE_ISLET_GOLD_COLOR = new THREE.Color('#fde047');

// Selection Highlight Colors (Crisp Cyan / Emerald)
const SELECTION_CYAN_COLOR = new THREE.Color('#22d3ee');
const SELECTION_EMERALD_COLOR = new THREE.Color('#10b981');
const SELECTION_GLOW_COLOR = new THREE.Color()
  .copy(SELECTION_CYAN_COLOR)
  .lerp(SELECTION_EMERALD_COLOR, 0.35);
const SELECTION_TINT_COLOR = new THREE.Color('#ecfeff');

// Phase 47: Hypothalamic-Pituitary-Gonadal (HPG) Axis Sex-Hormone Shimmer Palette
const HPG_MALE_INDIGO_COLOR = new THREE.Color('#6366f1');
const HPG_MALE_CYAN_COLOR = new THREE.Color('#38bdf8');
const HPG_MALE_GOLD_ACCENT = new THREE.Color('#fbbf24');
const HPG_FEMALE_ROSE_VIOLET_COLOR = new THREE.Color('#ec4899');
const HPG_FEMALE_MAGENTA_COLOR = new THREE.Color('#e879f9');
const HPG_FEMALE_LUTEAL_AMBER_COLOR = new THREE.Color('#f59e0b');
const HPG_DEFICIT_DIM_COLOR = new THREE.Color('#475569');

// Pre-allocated module-scope scratch objects for zero-GC per-frame updates
// (paired with SCRATCH_VEC3 and SCRATCH_COLOR from memoryUtils.ts)
const _emissiveScratch = new THREE.Color();
const _coreColorScratch = new THREE.Color();
const _particleColorScratch = new THREE.Color();
const _hpgShimmerScratch = new THREE.Color();
const _dummyMatrix = new THREE.Matrix4();
const _dummyQuat = new THREE.Quaternion();
const _dummyScale = new THREE.Vector3();
const _tangentScratch = new THREE.Vector3();
const _radialScratch = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);

type HormoneEmitterKind = 'pituitary' | 'thyroid' | 'adrenal' | 'islet';

interface IsletClusterRecord {
  position: THREE.Vector3;
  baseRadius: number;
  phaseOffset: number;
  goldMix: number;
}

interface HormoneParticleRecord {
  kind: HormoneEmitterKind;
  curveIndex: number; // >= 0 uses axis diffusion curve; -1 uses local radial halo diffusion
  origin: THREE.Vector3;
  radialDir: THREE.Vector3;
  radialReach: number;
  phaseOffset: number;
  speedMultiplier: number;
  baseScale: number;
  swirlFreq: number;
  swirlAmp: number;
}

interface EndocrineMacroRefs {
  elapsed: number;
  pituitaryClock: number;
  thyroidClock: number;
  adrenalClock: number;
  isletClock: number;
  visualAdrenalSurge: number;
  visualIsletSurge: number;
  visualInsulinSurge: number;
  visualThyroidSurge: number;
  visualArrestSlow: number;
  visualHpgStrength: number;
  visualHpgDeficit: number;
  visualLutealWarmth: number;

  // Dynamic gland pivots
  pituitaryPivot: THREE.Group;
  thyroidPivot: THREE.Group;
  leftAdrenalPivot: THREE.Group;
  rightAdrenalPivot: THREE.Group;
  isletsPivot: THREE.Group;

  // Materials
  pituitaryAnteriorMat: THREE.MeshPhysicalMaterial;
  pituitaryPosteriorMat: THREE.MeshPhysicalMaterial;
  pituitaryHaloMat: THREE.MeshBasicMaterial;
  thyroidMat: THREE.MeshPhysicalMaterial;
  thyroidCoreMat: THREE.MeshStandardMaterial;
  adrenalCortexMat: THREE.MeshPhysicalMaterial;
  adrenalMedullaMat: THREE.MeshStandardMaterial;
  isletEnvelopeMat: THREE.MeshPhysicalMaterial;
  isletNodesMat: THREE.MeshStandardMaterial;
  axisGuideMat: THREE.MeshPhysicalMaterial;
  hormoneParticleMat: THREE.MeshBasicMaterial;

  // Instanced meshes & pre-allocated records
  isletInstancedMesh: THREE.InstancedMesh;
  isletRecords: IsletClusterRecord[];
  hormoneInstancedMesh: THREE.InstancedMesh;
  hormoneCurves: THREE.CatmullRomCurve3[];
  hormoneParticles: HormoneParticleRecord[];
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function createOrganicCurve(points: THREE.Vector3[]): THREE.CatmullRomCurve3 {
  return new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.5);
}

function mergeNormalizedGeometries(
  geometries: THREE.BufferGeometry[],
): THREE.BufferGeometry | null {
  if (geometries.length === 0) return null;

  const normalized: THREE.BufferGeometry[] = [];
  for (let i = 0; i < geometries.length; i += 1) {
    const src = geometries[i];
    const g = src.index ? src.toNonIndexed() : src.clone();
    if (!g.attributes.normal) {
      g.computeVertexNormals();
    }
    for (const key of Object.keys(g.attributes)) {
      if (key !== 'position' && key !== 'normal') {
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

/**
 * Sculpts one wing-like lateral lobe of the butterfly-shaped Thyroid Gland,
 * contoured with a gently concave posteromedial tracheal impression so it wraps
 * around the anterior/lateral tracheal rings smoothly with zero clipping.
 */
function createThyroidWingLobeGeometry(
  spec: EndocrineSexSpec,
  preset: EndocrineQualityPreset,
  side: 1 | -1,
  innerScale = 1.0,
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(
    1,
    preset.thyroidWidthSegs,
    preset.thyroidHeightSegs,
  );
  const pos = geo.attributes.position;
  const s = spec.thyroidScale * innerScale;

  // Classic butterfly wing dimensions: taller supero-inferiorly, plump inferiorly, tapered superiorly
  const rx = 0.0112 * s;
  const ry = 0.0245 * s;
  const rz = 0.0096 * s;

  for (let i = 0; i < pos.count; i += 1) {
    const nx = pos.getX(i);
    const ny = pos.getY(i);
    const nz = pos.getZ(i);

    const medialDot = Math.max(0, -nx * side);
    const lateralDot = Math.max(0, nx * side);

    // Taper superior pole smoothly upward like a butterfly wing tip; fuller rounded inferior pole
    const superiorTaper = ny > 0 ? 1 - Math.pow(ny, 1.35) * 0.48 : 1 + Math.sin(Math.abs(ny) * Math.PI * 0.65) * 0.14;
    // Gentle outward butterfly sweep of superior horn and subtle medial tuck at base
    const wingFlareX = side * Math.pow(Math.max(0, ny), 1.45) * 0.0024 * s;
    const lowerCurveInX = -side * Math.pow(Math.max(0, -ny), 1.4) * 0.0018 * s;

    // Concave posteromedial tracheal cradle so lobe hugs the cylindrical trachea wall cleanly
    const tracheaCradle =
      medialDot * Math.max(0, -nz + 0.35) * (1 - ny * ny * 0.35) * 0.28;

    // Convex anterior-lateral smooth butterfly fullness
    const anteriorSwell =
      lateralDot * Math.max(0, nz + 0.15) * (1 - ny * ny * 0.25) * 0.14;

    let x = nx * rx * superiorTaper + wingFlareX + lowerCurveInX;
    x += side * (tracheaCradle + anteriorSwell) * rx;

    // Slightly arch lobe around trachea radius along Z (posteriorly sweeping around trachea flank)
    const wrapBackZ = -Math.pow(lateralDot, 1.3) * 0.0052 * s;
    const anteriorRollZ = medialDot * 0.0028 * s * (1 - ny * ny * 0.45);
    const y = ny * ry;
    const z = nz * rz * (0.88 + 0.16 * (1 - Math.abs(ny))) + wrapBackZ + anteriorRollZ;

    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Sculpts an anatomically distinct Adrenal (Suprarenal) Gland cap:
 * - Right adrenal (`side = -1`): pyramidal/triangular golden cap perched atop lower right kidney
 * - Left adrenal (`side = +1`): semilunar/crescent-shaped cap draping over superomedial left kidney
 * Both feature a gently concave inferior renal-saddle underside that cradles the kidney pole with zero clipping.
 */
function createAdrenalCapGeometry(
  spec: EndocrineSexSpec,
  preset: EndocrineQualityPreset,
  side: 1 | -1,
  innerScale = 1.0,
): THREE.BufferGeometry {
  const isLeft = side === 1;
  const geo = new THREE.SphereGeometry(
    1,
    preset.adrenalWidthSegs,
    preset.adrenalHeightSegs,
  );
  const pos = geo.attributes.position;
  const s = spec.adrenalScale * innerScale;

  // Left is wider/semilunar; right is taller/pyramidal triangular
  const rx = (isLeft ? 0.0175 : 0.0158) * s;
  const ry = (isLeft ? 0.0128 : 0.0148) * s;
  const rz = 0.0082 * s;

  for (let i = 0; i < pos.count; i += 1) {
    const nx = pos.getX(i);
    const ny = pos.getY(i);
    const nz = pos.getZ(i);

    const upNorm = clamp01((ny + 1) * 0.5);

    // Triangular/pyramidal taper toward superior apex crest
    const apexPinch = isLeft
      ? 1 - Math.pow(upNorm, 1.65) * 0.52
      : 1 - Math.pow(upNorm, 1.25) * 0.72;

    // Slight medial apex skew (points toward midline / aorta & IVC)
    const apexSkewX = -side * Math.pow(upNorm, 1.5) * (isLeft ? 0.0038 : 0.0022) * s;

    // Concave inferior renal-saddle indentation cradling the rounded superior kidney pole
    const baseConcavity =
      ny < 0.05
        ? Math.pow(clamp01((0.05 - ny) / 1.05), 1.2) *
          Math.max(0, 1 - (nx * nx * 0.85 + nz * nz * 0.85)) *
          0.0072 *
          s
        : 0;

    // Subtle semilunar crescent arch on left adrenal; crisp triangular crest on right adrenal
    const crescentArch = isLeft ? -(nx * nx) * 0.0042 * s : -(nx * nx) * 0.0024 * s;

    // Gentle organic adrenal cortical fold ridge along anterior face
    const ridge = 1 + 0.045 * Math.sin(nx * 5.2 + ny * 3.4) * (1 - upNorm * 0.4);

    const x = nx * rx * apexPinch * ridge + apexSkewX;
    const y = ny * ry + baseConcavity + crescentArch;
    const z = nz * rz * (0.76 + 0.28 * (1 - upNorm * 0.6)) * ridge;

    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Builds the lightweight translucent Endocrine Pancreas silhouette envelope
 * aligned with `digestiveMacro`'s pancreas axis (offset slightly anteriorly so
 * it frames the Islets of Langerhans cleanly when Endocrine is solo without
 * Z-fighting when Digestive is also visible).
 */
function createEndocrinePancreasEnvelope(
  curve: THREE.CatmullRomCurve3,
  spec: EndocrineSexSpec,
  preset: EndocrineQualityPreset,
): THREE.BufferGeometry {
  const geo = new THREE.TubeGeometry(
    curve,
    preset.pancreasTubularSegs,
    spec.pancreasRadius * 1.04,
    preset.pancreasRadialSegs,
    false,
  );
  const posAttr = geo.attributes.position;
  const ringVerts = preset.pancreasRadialSegs + 1;
  const rings = preset.pancreasTubularSegs + 1;
  const cPt = new THREE.Vector3();

  for (let rIdx = 0; rIdx < rings; rIdx += 1) {
    const u = rIdx / preset.pancreasTubularSegs;
    curve.getPointAt(u, cPt);
    const headBulb = 0.32 * Math.exp(-(((u - 0.08) / 0.16) ** 2));
    const taper = lerp(1.02, 0.48, Math.pow(u, 0.92)) + headBulb;

    for (let k = 0; k < ringVerts; k += 1) {
      const idx = rIdx * ringVerts + k;
      const dx = posAttr.getX(idx) - cPt.x;
      const dy = posAttr.getY(idx) - cPt.y;
      const dz = posAttr.getZ(idx) - cPt.z;

      posAttr.setXYZ(
        idx,
        cPt.x + dx * taper,
        cPt.y + dy * taper * 1.1,
        cPt.z + dz * taper * 0.74,
      );
    }
  }
  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Phase 45 — System 10 (Endocrine Macro):
 * Builds the complete bioluminescent human Endocrine Axis:
 * 1. Hypothalamus & Bi-Lobed Pituitary Gland (`pituitary`) at brain base
 * 2. Sculpted Butterfly-Shaped Thyroid Gland (`thyroid`) hugging the anterior trachea
 * 3. Paired Triangular/Crescent Adrenal Glands (`adrenal_glands`) perched atop both kidneys
 * 4. Translucent Endocrine Pancreas Islets of Langerhans (`pancreas`) aligned with digestive pancreas
 * 5. Delicate Endocrine Vascular-Axis Guides & Live Color-Coded Hormone Diffusion (`InstancedMesh`)
 */
export function buildEndocrineMacro(
  quality: GraphicsQuality,
  sex: AnatomySex,
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];
  const spec = sex === 'female' ? FEMALE_ENDOCRINE_SPEC : MALE_ENDOCRINE_SPEC;

  const root = new THREE.Group();
  root.name = `EndocrineMacroGroup_${sex}`;
  root.userData.systemId = 'endocrine';
  root.position.y = BODY_GROUND_OFFSET_Y;

  // =========================================================================
  // 1. HYPOTHALAMUS & BI-LOBED PITUITARY GLAND ('pituitary')
  // =========================================================================
  const pituitaryGroup = new THREE.Group();
  pituitaryGroup.name = 'EndocrinePituitaryGroup';
  pituitaryGroup.userData.anatomyId = 'pituitary';
  root.add(pituitaryGroup);

  const pituitaryPivot = new THREE.Group();
  pituitaryPivot.name = 'PituitaryMasterPivot';
  pituitaryPivot.userData.anatomyId = 'pituitary';
  pituitaryPivot.userData.isDynamic = true;
  pituitaryPivot.position.set(0, spec.pituitaryY, spec.pituitaryZ);
  pituitaryGroup.add(pituitaryPivot);

  const pituitaryAnteriorMat = new THREE.MeshPhysicalMaterial({
    color: PITUITARY_ANTERIOR_COLOR.clone(),
    emissive: PITUITARY_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.92,
    roughness: 0.2,
    metalness: 0.05,
    clearcoat: 0.9,
    clearcoatRoughness: 0.14,
    sheen: 0.72,
    sheenRoughness: 0.24,
    sheenColor: PITUITARY_HALO_COLOR.clone(),
    transparent: true,
    opacity: 0.94,
    depthWrite: true,
  });
  pituitaryAnteriorMat.userData = { lodBaseOpacity: 0.94, lodSolidDepthWrite: true };

  const pituitaryPosteriorMat = new THREE.MeshPhysicalMaterial({
    color: PITUITARY_POSTERIOR_COLOR.clone(),
    emissive: PITUITARY_POSTERIOR_COLOR.clone(),
    emissiveIntensity: 0.88,
    roughness: 0.42,
    metalness: 0.04,
    clearcoat: 0.6,
    clearcoatRoughness: 0.26,
    transparent: true,
    opacity: 0.92,
    depthWrite: true,
  });
  pituitaryPosteriorMat.userData = { lodBaseOpacity: 0.92, lodSolidDepthWrite: true };

  const pituitaryHaloMat = new THREE.MeshBasicMaterial({
    color: PITUITARY_HALO_COLOR.clone(),
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  pituitaryHaloMat.userData = { lodBaseOpacity: 0.24, lodSolidDepthWrite: false };

  const ps = spec.pituitaryScale;
  const hypLocalY = spec.hypothalamusY - spec.pituitaryY;
  const hypLocalZ = spec.hypothalamusZ - spec.pituitaryZ;

  // A. Anterior Pituitary Lobe (Adenohypophysis) — plump bean-shaped anterior pea lobe
  const anteriorLobeGeo = new THREE.SphereGeometry(
    0.0068 * ps,
    preset.pituitarySegs,
    Math.max(10, Math.floor(preset.pituitarySegs * 0.8)),
  );
  anteriorLobeGeo.scale(1.18, 0.88, 0.94);
  anteriorLobeGeo.translate(0, -0.0005 * ps, 0.0028 * ps);
  const anteriorLobeMesh = new THREE.Mesh(anteriorLobeGeo, pituitaryAnteriorMat);
  anteriorLobeMesh.name = 'PituitaryAnteriorLobe';
  anteriorLobeMesh.userData.anatomyId = 'pituitary';
  anteriorLobeMesh.userData.isStatic = true;
  anteriorLobeMesh.renderOrder = 4;
  pituitaryPivot.add(anteriorLobeMesh);

  // B. Posterior Pituitary Lobe (Neurohypophysis) + Infundibulum Stalk + Hypothalamus Diencephalic Funnel
  const posteriorGeos: THREE.BufferGeometry[] = [];

  const posteriorLobeGeo = new THREE.SphereGeometry(
    0.0052 * ps,
    preset.pituitarySegs,
    Math.max(10, Math.floor(preset.pituitarySegs * 0.8)),
  );
  posteriorLobeGeo.scale(1.06, 0.92, 0.92);
  posteriorLobeGeo.translate(0, 0.0002 * ps, -0.0028 * ps);
  posteriorGeos.push(posteriorLobeGeo);

  // Delicate Infundibulum (pituitary stalk) suspending pituitary cleanly from hypothalamus
  const stalkCurve = createOrganicCurve([
    new THREE.Vector3(0, 0.0032 * ps, -0.0014 * ps),
    new THREE.Vector3(0, hypLocalY * 0.52, hypLocalZ * 0.48),
    new THREE.Vector3(0, hypLocalY - 0.002 * ps, hypLocalZ),
  ]);
  posteriorGeos.push(
    new THREE.TubeGeometry(
      stalkCurve,
      Math.max(8, Math.floor(preset.pituitarySegs * 0.7)),
      0.0022 * ps,
      Math.max(7, Math.floor(preset.pituitarySegs * 0.55)),
      false,
    ),
  );

  // Hypothalamus Median Eminence & Paired Ventral Hypothalamic Nuclei
  const hypothalamusCupGeo = new THREE.SphereGeometry(
    0.0078 * ps,
    preset.pituitarySegs,
    Math.max(8, Math.floor(preset.pituitarySegs * 0.75)),
  );
  hypothalamusCupGeo.scale(1.36, 0.72, 1.15);
  hypothalamusCupGeo.translate(0, hypLocalY + 0.0015 * ps, hypLocalZ);
  posteriorGeos.push(hypothalamusCupGeo);

  const mergedPosteriorPituitary = mergeNormalizedGeometries(posteriorGeos);
  if (mergedPosteriorPituitary) {
    const posteriorMesh = new THREE.Mesh(
      mergedPosteriorPituitary,
      pituitaryPosteriorMat,
    );
    posteriorMesh.name = 'HypothalamusAndPosteriorPituitary';
    posteriorMesh.userData.anatomyId = 'pituitary';
    posteriorMesh.userData.isStatic = true;
    posteriorMesh.renderOrder = 4;
    pituitaryPivot.add(posteriorMesh);
  }

  // Soft bioluminescent aura halo so the master pea-sized gland stands out crisply from macro view
  const haloGeo = new THREE.SphereGeometry(
    0.0125 * ps,
    Math.max(10, Math.floor(preset.pituitarySegs * 0.75)),
    Math.max(8, Math.floor(preset.pituitarySegs * 0.6)),
  );
  haloGeo.scale(1.12, 0.96, 1.05);
  const pituitaryHaloMesh = new THREE.Mesh(haloGeo, pituitaryHaloMat);
  pituitaryHaloMesh.name = 'PituitaryMasterAura';
  pituitaryHaloMesh.userData.anatomyId = 'pituitary';
  pituitaryHaloMesh.userData.isStatic = true;
  pituitaryHaloMesh.renderOrder = 5;
  pituitaryPivot.add(pituitaryHaloMesh);

  // =========================================================================
  // 2. BUTTERFLY-SHAPED THYROID GLAND ('thyroid') HUGGING ANTERIOR TRACHEA
  // =========================================================================
  const thyroidGroup = new THREE.Group();
  thyroidGroup.name = 'EndocrineThyroidGroup';
  thyroidGroup.userData.anatomyId = 'thyroid';
  root.add(thyroidGroup);

  const thyroidPivot = new THREE.Group();
  thyroidPivot.name = 'ThyroidButterflyPivot';
  thyroidPivot.userData.anatomyId = 'thyroid';
  thyroidPivot.userData.isDynamic = true;
  thyroidPivot.position.set(0, spec.thyroidCenterY, spec.tracheaZ);
  thyroidGroup.add(thyroidPivot);

  const thyroidMat = new THREE.MeshPhysicalMaterial({
    color: THYROID_BASE_COLOR.clone(),
    emissive: THYROID_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.66,
    roughness: 0.22,
    metalness: 0.05,
    clearcoat: 0.88,
    clearcoatRoughness: 0.15,
    sheen: 0.74,
    sheenRoughness: 0.24,
    sheenColor: THYROID_CORE_COLOR.clone(),
    transparent: true,
    opacity: 0.9,
    depthWrite: true,
  });
  thyroidMat.userData = { lodBaseOpacity: 0.9, lodSolidDepthWrite: true };

  const thyroidCoreMat = new THREE.MeshStandardMaterial({
    color: THYROID_CORE_COLOR.clone(),
    emissive: THYROID_CORE_EMISSIVE.clone(),
    emissiveIntensity: 0.9,
    roughness: 0.5,
    metalness: 0.03,
    transparent: true,
    opacity: 0.66,
    depthWrite: false,
  });
  thyroidCoreMat.userData = { lodBaseOpacity: 0.66, lodSolidDepthWrite: false };

  const ts = spec.thyroidScale;
  const tr = spec.tracheaRadius;
  // Clear outer radius around anterior tracheal C-rings (rings reach ~1.32*tr anteriorly)
  const lobeOffsetX = tr * 1.44;
  const lobeOffsetZ = tr * 0.72;
  const isthmusFrontZ = tr * 1.56;

  const thyroidBodyGeos: THREE.BufferGeometry[] = [];
  const thyroidCoreGeos: THREE.BufferGeometry[] = [];

  for (const side of [1, -1] as const) {
    const lobeGeo = createThyroidWingLobeGeometry(spec, preset, side, 1.0);
    // Gentle butterfly angle wrapping cleanly around the cylindrical trachea
    lobeGeo.rotateY(-side * 0.34);
    lobeGeo.rotateZ(-side * 0.08);
    lobeGeo.translate(side * lobeOffsetX, 0.002 * ts, lobeOffsetZ);
    thyroidBodyGeos.push(lobeGeo);

    // Warm rose-gold inner follicular core nested inside each lateral wing
    const coreGeo = createThyroidWingLobeGeometry(spec, preset, side, 0.62);
    coreGeo.rotateY(-side * 0.34);
    coreGeo.rotateZ(-side * 0.08);
    coreGeo.translate(side * lobeOffsetX, 0.002 * ts, lobeOffsetZ + 0.0012 * ts);
    thyroidCoreGeos.push(coreGeo);
  }

  // Curved anterior Isthmus bridging both butterfly wings cleanly in front of tracheal rings 2–4
  const isthmusCurve = createOrganicCurve([
    new THREE.Vector3(-lobeOffsetX * 0.92, -0.004 * ts, lobeOffsetZ + 0.003 * ts),
    new THREE.Vector3(-lobeOffsetX * 0.42, -0.005 * ts, isthmusFrontZ - 0.0005 * ts),
    new THREE.Vector3(0, -0.0052 * ts, isthmusFrontZ + 0.0008 * ts),
    new THREE.Vector3(lobeOffsetX * 0.42, -0.005 * ts, isthmusFrontZ - 0.0005 * ts),
    new THREE.Vector3(lobeOffsetX * 0.92, -0.004 * ts, lobeOffsetZ + 0.003 * ts),
  ]);
  const isthmusGeo = new THREE.TubeGeometry(
    isthmusCurve,
    preset.isthmusTubularSegs,
    0.0052 * ts,
    Math.max(8, Math.floor(preset.thyroidHeightSegs * 0.65)),
    false,
  );
  // Vertically broaden & gently flatten anteroposteriorly so isthmus reads as a smooth anatomical ribbon
  const iPos = isthmusGeo.attributes.position;
  for (let i = 0; i < iPos.count; i += 1) {
    const ix = iPos.getX(i);
    const iy = iPos.getY(i);
    const iz = iPos.getZ(i);
    const midWeight = Math.exp(-Math.pow(ix / (lobeOffsetX * 0.55), 2));
    const yStretched = -0.005 * ts + (iy + 0.005 * ts) * (1.42 + 0.16 * midWeight);
    const zFlattened = isthmusFrontZ + (iz - isthmusFrontZ) * 0.72;
    iPos.setXYZ(i, ix, yStretched, zFlattened);
  }
  iPos.needsUpdate = true;
  isthmusGeo.computeVertexNormals();
  thyroidBodyGeos.push(isthmusGeo);

  // Subtle anatomical Pyramidal Lobe ascending slightly left of midline from superior isthmus border
  const pyramidalCurve = createOrganicCurve([
    new THREE.Vector3(0.0028 * ts, -0.001 * ts, isthmusFrontZ + 0.0004 * ts),
    new THREE.Vector3(0.0032 * ts, 0.0075 * ts, isthmusFrontZ + 0.0002 * ts),
    new THREE.Vector3(0.0024 * ts, 0.0155 * ts, isthmusFrontZ - 0.0012 * ts),
  ]);
  const pyramidalGeo = new THREE.TubeGeometry(
    pyramidalCurve,
    8,
    0.0022 * ts,
    7,
    false,
  );
  // Taper tip smoothly
  const pPos = pyramidalGeo.attributes.position;
  for (let i = 0; i < pPos.count; i += 1) {
    const py = pPos.getY(i);
    const u = clamp01((py + 0.001 * ts) / (0.0165 * ts));
    const tScale = lerp(1.15, 0.25, u);
    const cx = lerp(0.0028 * ts, 0.0024 * ts, u);
    const cz = lerp(isthmusFrontZ + 0.0004 * ts, isthmusFrontZ - 0.0012 * ts, u);
    pPos.setXYZ(
      i,
      cx + (pPos.getX(i) - cx) * tScale,
      py,
      cz + (pPos.getZ(i) - cz) * tScale,
    );
  }
  pPos.needsUpdate = true;
  pyramidalGeo.computeVertexNormals();
  thyroidBodyGeos.push(pyramidalGeo);

  const mergedThyroidBody = mergeNormalizedGeometries(thyroidBodyGeos);
  if (mergedThyroidBody) {
    const thyroidMesh = new THREE.Mesh(mergedThyroidBody, thyroidMat);
    thyroidMesh.name = 'ThyroidButterflyGland';
    thyroidMesh.userData.anatomyId = 'thyroid';
    thyroidMesh.userData.isStatic = true;
    thyroidMesh.renderOrder = 3;
    thyroidPivot.add(thyroidMesh);
  }

  const mergedThyroidCore = mergeNormalizedGeometries(thyroidCoreGeos);
  if (mergedThyroidCore) {
    const thyroidCoreMesh = new THREE.Mesh(mergedThyroidCore, thyroidCoreMat);
    thyroidCoreMesh.name = 'ThyroidFollicularCore';
    thyroidCoreMesh.userData.anatomyId = 'thyroid';
    thyroidCoreMesh.userData.isStatic = true;
    thyroidCoreMesh.renderOrder = 4;
    thyroidPivot.add(thyroidCoreMesh);
  }

  // =========================================================================
  // 3. PAIRED ADRENAL (SUPRARENAL) GLANDS ('adrenal_glands') ATOP KIDNEYS
  // =========================================================================
  const adrenalGroup = new THREE.Group();
  adrenalGroup.name = 'EndocrineAdrenalGroup';
  adrenalGroup.userData.anatomyId = 'adrenal_glands';
  root.add(adrenalGroup);

  const adrenalCortexMat = new THREE.MeshPhysicalMaterial({
    color: ADRENAL_BASE_COLOR.clone(),
    emissive: ADRENAL_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.64,
    roughness: 0.24,
    metalness: 0.06,
    clearcoat: 0.84,
    clearcoatRoughness: 0.16,
    sheen: 0.68,
    sheenRoughness: 0.28,
    sheenColor: ADRENAL_MEDULLA_COLOR.clone(),
    transparent: true,
    opacity: 0.92,
    depthWrite: true,
  });
  adrenalCortexMat.userData = { lodBaseOpacity: 0.92, lodSolidDepthWrite: true };

  const adrenalMedullaMat = new THREE.MeshStandardMaterial({
    color: ADRENAL_MEDULLA_COLOR.clone(),
    emissive: ADRENAL_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.95,
    roughness: 0.52,
    metalness: 0.02,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  adrenalMedullaMat.userData = { lodBaseOpacity: 0.78, lodSolidDepthWrite: false };

  const buildAdrenalUnit = (side: 1 | -1): THREE.Group => {
    const isLeft = side === 1;
    const pivot = new THREE.Group();
    pivot.name = isLeft ? 'LeftAdrenalPivot' : 'RightAdrenalPivot';
    pivot.userData.anatomyId = 'adrenal_glands';
    pivot.userData.isDynamic = true;
    pivot.position.set(
      isLeft ? spec.leftAdrenalX : spec.rightAdrenalX,
      isLeft ? spec.leftAdrenalY : spec.rightAdrenalY,
      spec.adrenalZ,
    );
    // Match retroperitoneal oblique lie of urinaryMacro kidneys so caps perch snugly
    pivot.rotation.set(0.08, -side * 0.22, side * 0.2);

    const cortexGeo = createAdrenalCapGeometry(spec, preset, side, 1.0);
    const cortexMesh = new THREE.Mesh(cortexGeo, adrenalCortexMat);
    cortexMesh.name = isLeft ? 'LeftAdrenalCortex' : 'RightAdrenalCortex';
    cortexMesh.userData.anatomyId = 'adrenal_glands';
    cortexMesh.userData.isStatic = true;
    cortexMesh.renderOrder = 3;
    pivot.add(cortexMesh);

    const medullaGeo = createAdrenalCapGeometry(spec, preset, side, 0.56);
    medullaGeo.translate(0, 0.0008 * spec.adrenalScale, 0.0005 * spec.adrenalScale);
    const medullaMesh = new THREE.Mesh(medullaGeo, adrenalMedullaMat);
    medullaMesh.name = isLeft ? 'LeftAdrenalMedulla' : 'RightAdrenalMedulla';
    medullaMesh.userData.anatomyId = 'adrenal_glands';
    medullaMesh.userData.isStatic = true;
    medullaMesh.renderOrder = 4;
    pivot.add(medullaMesh);

    return pivot;
  };

  const leftAdrenalPivot = buildAdrenalUnit(1);
  const rightAdrenalPivot = buildAdrenalUnit(-1);
  adrenalGroup.add(leftAdrenalPivot, rightAdrenalPivot);

  // =========================================================================
  // 4. ENDOCRINE PANCREAS ISLETS OF LANGERHANS ('pancreas')
  // =========================================================================
  const isletsGroup = new THREE.Group();
  isletsGroup.name = 'EndocrinePancreasIsletsGroup';
  isletsGroup.userData.anatomyId = 'pancreas';
  root.add(isletsGroup);

  const pancreasCenterX = lerp(spec.pancreasHeadX, spec.pancreasTailX, 0.45);
  const pancreasCenterY = lerp(spec.pancreasHeadY, spec.pancreasTailY, 0.45);
  const pancreasCenterZ = lerp(spec.pancreasHeadZ, spec.pancreasTailZ, 0.45);

  const isletsPivot = new THREE.Group();
  isletsPivot.name = 'PancreasIsletsClusterPivot';
  isletsPivot.userData.anatomyId = 'pancreas';
  isletsPivot.userData.isDynamic = true;
  isletsPivot.position.set(pancreasCenterX, pancreasCenterY, pancreasCenterZ);
  isletsGroup.add(isletsPivot);

  const toPancreasLocal = (x: number, y: number, z: number) =>
    new THREE.Vector3(
      x - pancreasCenterX,
      y - pancreasCenterY,
      z - pancreasCenterZ,
    );

  // Aligned identically to digestiveMacro pancreas curve (+0.0008 Z offset to prevent Z-fighting when both layers on)
  const pancreasCurveLocal = createOrganicCurve([
    toPancreasLocal(spec.pancreasHeadX, spec.pancreasHeadY - 0.004, spec.pancreasHeadZ + 0.0008),
    toPancreasLocal(
      lerp(spec.pancreasHeadX, spec.pancreasTailX, 0.22),
      lerp(spec.pancreasHeadY, spec.pancreasTailY, 0.25),
      spec.pancreasHeadZ + 0.0028,
    ),
    toPancreasLocal(
      lerp(spec.pancreasHeadX, spec.pancreasTailX, 0.58),
      lerp(spec.pancreasHeadY, spec.pancreasTailY, 0.6),
      lerp(spec.pancreasHeadZ, spec.pancreasTailZ, 0.55) + 0.0008,
    ),
    toPancreasLocal(spec.pancreasTailX, spec.pancreasTailY, spec.pancreasTailZ + 0.0008),
  ]);

  // Translucent luminous cyan-gold silhouette envelope so solo Endocrine layer (1/11) shows full pancreas cleanly
  const isletEnvelopeMat = new THREE.MeshPhysicalMaterial({
    color: ISLET_ENVELOPE_COLOR.clone(),
    emissive: ISLET_ENVELOPE_EMISSIVE.clone(),
    emissiveIntensity: 0.52,
    roughness: 0.18,
    metalness: 0.04,
    clearcoat: 0.85,
    clearcoatRoughness: 0.14,
    sheen: 0.7,
    sheenRoughness: 0.22,
    sheenColor: ISLET_NODE_GOLD.clone(),
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
  });
  isletEnvelopeMat.userData = { lodBaseOpacity: 0.26, lodSolidDepthWrite: false };

  const envelopeGeo = createEndocrinePancreasEnvelope(
    pancreasCurveLocal,
    spec,
    preset,
  );
  const envelopeMesh = new THREE.Mesh(envelopeGeo, isletEnvelopeMat);
  envelopeMesh.name = 'EndocrinePancreasSilhouette';
  envelopeMesh.userData.anatomyId = 'pancreas';
  envelopeMesh.userData.isStatic = true;
  envelopeMesh.renderOrder = 4;
  isletsPivot.add(envelopeMesh);

  // Instanced Islets of Langerhans cluster nodes (denser toward pancreatic tail, glowing cyan-gold)
  const isletNodesMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: ISLET_NODE_CYAN.clone(),
    emissiveIntensity: 0.95,
    roughness: 0.22,
    metalness: 0.06,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
  });
  isletNodesMat.userData = { lodBaseOpacity: 0.94, lodSolidDepthWrite: false };

  const isletSphereGeo = new THREE.SphereGeometry(1, 10, 8);
  const isletInstancedMesh = new THREE.InstancedMesh(
    isletSphereGeo,
    isletNodesMat,
    preset.isletCount,
  );
  isletInstancedMesh.name = 'PancreaticIsletsOfLangerhans';
  isletInstancedMesh.userData.anatomyId = 'pancreas';
  isletInstancedMesh.userData.isDynamic = true;
  isletInstancedMesh.frustumCulled = false;
  isletInstancedMesh.renderOrder = 5;
  isletsPivot.add(isletInstancedMesh);

  const isletRecords: IsletClusterRecord[] = [];
  const isletWorldCenters: THREE.Vector3[] = [];
  for (let i = 0; i < preset.isletCount; i += 1) {
    // Bias distribution gently toward pancreatic body & tail (mirroring real islet density)
    const lin = (i + 0.5) / preset.isletCount;
    const u = clamp01(0.08 + Math.pow(lin, 0.84) * 0.88);
    const centerPt = pancreasCurveLocal.getPointAt(u);

    // Deterministic organic golden-angle offset nestled cleanly across anterior/superior islet zones
    const angle = i * 2.3999632;
    const taper = lerp(1.0, 0.52, u);
    const offsetY = Math.sin(angle) * spec.pancreasRadius * 0.56 * taper;
    const offsetZ = (0.35 + 0.42 * Math.cos(angle * 0.7)) * spec.pancreasRadius * 0.65 * taper;
    const offsetX = Math.cos(angle * 1.3) * spec.pancreasRadius * 0.25 * taper;

    const localPos = new THREE.Vector3(
      centerPt.x + offsetX,
      centerPt.y + offsetY,
      centerPt.z + offsetZ,
    );
    const baseRadius = spec.pancreasRadius * (0.2 + 0.14 * ((i * 7) % 5) / 4);
    const goldMix = 0.22 + 0.68 * ((i * 11) % 7) / 6;

    isletRecords.push({
      position: localPos,
      baseRadius,
      phaseOffset: (i / preset.isletCount) * Math.PI * 2,
      goldMix,
    });

    isletWorldCenters.push(
      new THREE.Vector3(
        localPos.x + pancreasCenterX,
        localPos.y + pancreasCenterY,
        localPos.z + pancreasCenterZ,
      ),
    );

    _dummyScale.setScalar(baseRadius);
    _dummyQuat.identity();
    _dummyMatrix.compose(localPos, _dummyQuat, _dummyScale);
    isletInstancedMesh.setMatrixAt(i, _dummyMatrix);

    SCRATCH_COLOR.copy(ISLET_NODE_CYAN).lerp(ISLET_NODE_GOLD, goldMix);
    isletInstancedMesh.setColorAt(i, SCRATCH_COLOR);
  }
  isletInstancedMesh.instanceMatrix.needsUpdate = true;
  if (isletInstancedMesh.instanceColor) {
    isletInstancedMesh.instanceColor.needsUpdate = true;
  }

  // =========================================================================
  // 5. SUBTLE ENDOCRINE VASCULAR-AXIS GUIDES (HPT / HPA / METABOLIC ARCS)
  // =========================================================================
  const axisGroup = new THREE.Group();
  axisGroup.name = 'EndocrineVascularAxisGuides';
  axisGroup.userData.anatomyId = 'endocrine';
  root.add(axisGroup);

  const axisGuideMat = new THREE.MeshPhysicalMaterial({
    color: AXIS_BASE_COLOR.clone(),
    emissive: AXIS_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.72,
    roughness: 0.25,
    metalness: 0.05,
    clearcoat: 0.7,
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
  });
  axisGuideMat.userData = { lodBaseOpacity: 0.26, lodSolidDepthWrite: false };

  const pitOrigin = new THREE.Vector3(0, spec.pituitaryY - 0.002, spec.pituitaryZ);
  const thyroidLeftAnchor = new THREE.Vector3(lobeOffsetX * 0.92, spec.thyroidCenterY, spec.tracheaZ + lobeOffsetZ);
  const thyroidRightAnchor = new THREE.Vector3(-lobeOffsetX * 0.92, spec.thyroidCenterY, spec.tracheaZ + lobeOffsetZ);
  const leftAdrenalAnchor = new THREE.Vector3(spec.leftAdrenalX, spec.leftAdrenalY, spec.adrenalZ);
  const rightAdrenalAnchor = new THREE.Vector3(spec.rightAdrenalX, spec.rightAdrenalY, spec.adrenalZ);
  const pancreasMidAnchor = new THREE.Vector3(pancreasCenterX + 0.008, pancreasCenterY + 0.002, pancreasCenterZ + 0.003);
  const centralHub = new THREE.Vector3(0.003, spec.axisRenalHubY, spec.axisRenalHubZ);

  // Curve 0 & 1: Pituitary -> Bilateral Carotid/Jugular HPT Axis -> Left & Right Thyroid Lobes
  const hptLeftCurve = createOrganicCurve([
    pitOrigin,
    new THREE.Vector3(0.015 * ts, spec.axisMidNeckY + 0.045, spec.tracheaZ + 0.012),
    new THREE.Vector3(0.024 * ts, spec.axisMidNeckY - 0.032, spec.tracheaZ + 0.01),
    thyroidLeftAnchor,
  ]);
  const hptRightCurve = createOrganicCurve([
    pitOrigin,
    new THREE.Vector3(-0.015 * ts, spec.axisMidNeckY + 0.045, spec.tracheaZ + 0.012),
    new THREE.Vector3(-0.024 * ts, spec.axisMidNeckY - 0.032, spec.tracheaZ + 0.01),
    thyroidRightAnchor,
  ]);

  // Curve 2: Central Descending Endocrine Bloodstream Corridor (Thyroid/Neck -> Aortic Corridor -> Suprarenal Hub)
  const centralSystemicCurve = createOrganicCurve([
    new THREE.Vector3(0, spec.thyroidCenterY - 0.012 * ts, spec.tracheaZ + isthmusFrontZ * 0.72),
    new THREE.Vector3(0.007 * ts, lerp(spec.thyroidCenterY, spec.axisThoraxY, 0.48), spec.axisThoraxZ + 0.008),
    new THREE.Vector3(0.008 * ts, spec.axisThoraxY, spec.axisThoraxZ - 0.002),
    new THREE.Vector3(0.006 * ts, lerp(spec.axisThoraxY, spec.axisRenalHubY, 0.55), lerp(spec.axisThoraxZ, spec.axisRenalHubZ, 0.6)),
    centralHub,
  ]);

  // Curve 3 & 4: HPA Axis Suprarenal Arcs (Left & Right Adrenal Glands -> Central Hub -> Heart/Lungs Vascular Axis)
  const hpaLeftCurve = createOrganicCurve([
    leftAdrenalAnchor,
    new THREE.Vector3(
      lerp(spec.leftAdrenalX, centralHub.x, 0.45),
      lerp(spec.leftAdrenalY, centralHub.y, 0.35) + 0.005,
      lerp(spec.adrenalZ, centralHub.z, 0.5) - 0.002,
    ),
    centralHub,
    new THREE.Vector3(0.006, spec.axisThoraxY - 0.04, spec.axisThoraxZ + 0.003),
    new THREE.Vector3(0.01, spec.axisThoraxY + 0.055, spec.axisThoraxZ + 0.006),
  ]);
  const hpaRightCurve = createOrganicCurve([
    rightAdrenalAnchor,
    new THREE.Vector3(
      lerp(spec.rightAdrenalX, centralHub.x, 0.45),
      lerp(spec.rightAdrenalY, centralHub.y, 0.45) + 0.004,
      lerp(spec.adrenalZ, centralHub.z, 0.5) - 0.002,
    ),
    centralHub,
    new THREE.Vector3(-0.006, spec.axisThoraxY - 0.04, spec.axisThoraxZ + 0.003),
    new THREE.Vector3(-0.01, spec.axisThoraxY + 0.055, spec.axisThoraxZ + 0.006),
  ]);

  // Curve 5: Pancreatic Islet Portal-Systemic Axis Arc (Islets of Langerhans -> Hepatic/Systemic Bloodstream)
  const isletAxisCurve = createOrganicCurve([
    new THREE.Vector3(spec.pancreasTailX - 0.006, spec.pancreasTailY, spec.pancreasTailZ + 0.004),
    pancreasMidAnchor,
    new THREE.Vector3(spec.pancreasHeadX + 0.004, spec.pancreasHeadY + 0.014, spec.pancreasHeadZ + 0.005),
    new THREE.Vector3(-0.012, spec.axisRenalHubY + 0.036, spec.axisRenalHubZ + 0.016),
    new THREE.Vector3(-0.004, spec.axisThoraxY - 0.06, spec.axisThoraxZ + 0.008),
  ]);

  // Curve 6 & 7: Thyroid Systemic Release Arcs (Thyroid Lobes -> Subclavian/Thoracic Bloodstream)
  const thyroidReleaseLeftCurve = createOrganicCurve([
    thyroidLeftAnchor,
    new THREE.Vector3(lobeOffsetX * 1.48, spec.thyroidCenterY - 0.048 * ts, spec.tracheaZ + 0.012),
    new THREE.Vector3(0.014 * ts, spec.axisThoraxY + 0.05, spec.axisThoraxZ + 0.008),
    new THREE.Vector3(0.006 * ts, spec.axisThoraxY - 0.08, spec.axisThoraxZ + 0.002),
  ]);
  const thyroidReleaseRightCurve = createOrganicCurve([
    thyroidRightAnchor,
    new THREE.Vector3(-lobeOffsetX * 1.48, spec.thyroidCenterY - 0.048 * ts, spec.tracheaZ + 0.012),
    new THREE.Vector3(-0.014 * ts, spec.axisThoraxY + 0.05, spec.axisThoraxZ + 0.008),
    new THREE.Vector3(-0.004 * ts, spec.axisThoraxY - 0.08, spec.axisThoraxZ + 0.002),
  ]);

  // Visual guide curves (delicate slender tubes tracing the central HPA/HPT/Islet axis)
  const visualGuideCurves = [
    hptLeftCurve,
    hptRightCurve,
    centralSystemicCurve,
    createOrganicCurve([
      centralHub,
      new THREE.Vector3(
        lerp(spec.leftAdrenalX, centralHub.x, 0.5),
        lerp(spec.leftAdrenalY, centralHub.y, 0.4) + 0.004,
        lerp(spec.adrenalZ, centralHub.z, 0.5),
      ),
      leftAdrenalAnchor,
    ]),
    createOrganicCurve([
      centralHub,
      new THREE.Vector3(
        lerp(spec.rightAdrenalX, centralHub.x, 0.5),
        lerp(spec.rightAdrenalY, centralHub.y, 0.45) + 0.003,
        lerp(spec.adrenalZ, centralHub.z, 0.5),
      ),
      rightAdrenalAnchor,
    ]),
    createOrganicCurve([
      centralHub,
      new THREE.Vector3(
        lerp(centralHub.x, pancreasMidAnchor.x, 0.5),
        lerp(centralHub.y, pancreasMidAnchor.y, 0.5),
        lerp(centralHub.z, pancreasMidAnchor.z, 0.5) + 0.006,
      ),
      pancreasMidAnchor,
    ]),
  ];

  const guideGeos: THREE.BufferGeometry[] = [];
  for (let i = 0; i < visualGuideCurves.length; i += 1) {
    const rFactor = i === 2 ? 1.15 : 0.85;
    guideGeos.push(
      new THREE.TubeGeometry(
        visualGuideCurves[i],
        preset.axisTubularSegs,
        spec.axisRadius * rFactor,
        preset.axisRadialSegs,
        false,
      ),
    );
  }
  const mergedAxisGuides = mergeNormalizedGeometries(guideGeos);
  if (mergedAxisGuides) {
    const axisMesh = new THREE.Mesh(mergedAxisGuides, axisGuideMat);
    axisMesh.name = 'EndocrineBloodstreamAxisGuides';
    axisMesh.userData.anatomyId = 'endocrine';
    axisMesh.userData.isStatic = true;
    axisMesh.renderOrder = 2;
    axisGroup.add(axisMesh);
  }

  // =========================================================================
  // 6. LIVE COLOR-CODED HORMONE DIFFUSION PARTICLES (InstancedMesh)
  // =========================================================================
  const hormoneCurves: THREE.CatmullRomCurve3[] = [
    hptLeftCurve,             // 0: Pituitary -> Left Thyroid
    hptRightCurve,            // 1: Pituitary -> Right Thyroid
    centralSystemicCurve,     // 2: Neck -> Central Bloodstream
    hpaLeftCurve,             // 3: Left Adrenal -> Systemic Bloodstream
    hpaRightCurve,            // 4: Right Adrenal -> Systemic Bloodstream
    isletAxisCurve,           // 5: Pancreatic Islets -> Portal/Systemic Circulation
    thyroidReleaseLeftCurve,  // 6: Left Thyroid -> Systemic Circulation
    thyroidReleaseRightCurve, // 7: Right Thyroid -> Systemic Circulation
  ];

  const hormoneParticleMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ffffff'),
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  hormoneParticleMat.userData = { lodBaseOpacity: 0.9, lodSolidDepthWrite: false };

  const particleGeo = new THREE.SphereGeometry(1, 8, 6);
  const totalParticles = preset.hormoneParticleCount;
  const hormoneInstancedMesh = new THREE.InstancedMesh(
    particleGeo,
    hormoneParticleMat,
    totalParticles,
  );
  hormoneInstancedMesh.name = 'EndocrineHormoneDiffusionParticles';
  hormoneInstancedMesh.userData.anatomyId = 'endocrine';
  hormoneInstancedMesh.userData.isDynamic = true;
  hormoneInstancedMesh.frustumCulled = false;
  hormoneInstancedMesh.renderOrder = 6;
  root.add(hormoneInstancedMesh);

  const hormoneParticles: HormoneParticleRecord[] = [];
  // Balanced emitter distribution: 22% Pituitary, 24% Thyroid, 27% Adrenals, 27% Pancreatic Islets
  const pitCount = Math.floor(totalParticles * 0.22);
  const thyCount = Math.floor(totalParticles * 0.24);
  const adrCount = Math.floor(totalParticles * 0.27);
  const islCount = totalParticles - pitCount - thyCount - adrCount;

  const goldenDir = (idx: number, total: number): THREE.Vector3 => {
    const y = 1 - ((idx + 0.5) / Math.max(1, total)) * 2;
    const rad = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = idx * 2.3999632;
    return new THREE.Vector3(Math.cos(theta) * rad, y, Math.sin(theta) * rad).normalize();
  };

  // A. Pituitary Violet Hormones (radial halo diffusion + HPT/central bloodstream streaming)
  for (let i = 0; i < pitCount; i += 1) {
    const useCurve = i % 3 !== 0;
    const curveIndex = useCurve ? (i % 3 === 1 ? 0 : i % 6 === 2 ? 1 : 2) : -1;
    hormoneParticles.push({
      kind: 'pituitary',
      curveIndex,
      origin: pitOrigin.clone(),
      radialDir: goldenDir(i, pitCount),
      radialReach: (0.022 + 0.012 * ((i * 5) % 4) / 3) * ps,
      phaseOffset: i / Math.max(1, pitCount),
      speedMultiplier: 0.72 + 0.42 * ((i * 7) % 5) / 4,
      baseScale: (0.0024 + 0.001 * ((i * 3) % 4) / 3) * ps,
      swirlFreq: 4.5 + (i % 4),
      swirlAmp: 0.0022 * ps,
    });
  }

  // B. Thyroid Rose-Gold Hormones (radial diffusion from butterfly lobes + systemic circulation curves)
  for (let i = 0; i < thyCount; i += 1) {
    const side = i % 2 === 0 ? 1 : -1;
    const useCurve = i % 3 !== 0;
    const curveIndex = useCurve ? (side === 1 ? 6 : 7) : -1;
    const lobeOrigin = side === 1 ? thyroidLeftAnchor : thyroidRightAnchor;
    hormoneParticles.push({
      kind: 'thyroid',
      curveIndex,
      origin: lobeOrigin.clone(),
      radialDir: goldenDir(i, thyCount),
      radialReach: (0.026 + 0.014 * ((i * 3) % 4) / 3) * ts,
      phaseOffset: i / Math.max(1, thyCount),
      speedMultiplier: 0.76 + 0.44 * ((i * 11) % 5) / 4,
      baseScale: (0.0025 + 0.0011 * ((i * 5) % 4) / 3) * ts,
      swirlFreq: 5.0 + (i % 3),
      swirlAmp: 0.0026 * ts,
    });
  }

  // C. Adrenal Electric Gold Hormones (radial bursts from left/right adrenals + HPA bloodstream curves)
  for (let i = 0; i < adrCount; i += 1) {
    const isLeft = i % 2 === 0;
    const useCurve = i % 3 !== 0;
    const curveIndex = useCurve ? (isLeft ? 3 : 4) : -1;
    const origin = isLeft ? leftAdrenalAnchor : rightAdrenalAnchor;
    hormoneParticles.push({
      kind: 'adrenal',
      curveIndex,
      origin: origin.clone(),
      radialDir: goldenDir(i, adrCount),
      radialReach: (0.028 + 0.016 * ((i * 5) % 4) / 3) * spec.adrenalScale,
      phaseOffset: i / Math.max(1, adrCount),
      speedMultiplier: 0.8 + 0.5 * ((i * 7) % 5) / 4,
      baseScale: (0.0026 + 0.0012 * ((i * 3) % 4) / 3) * spec.adrenalScale,
      swirlFreq: 6.2 + (i % 4),
      swirlAmp: 0.003 * spec.adrenalScale,
    });
  }

  // D. Pancreatic Islet Cyan-Gold Hormones (radial insulin/glucagon diffusion + portal bloodstream curve)
  for (let i = 0; i < islCount; i += 1) {
    const useCurve = i % 3 !== 0;
    const curveIndex = useCurve ? 5 : -1;
    const isletOrigin =
      isletWorldCenters[i % Math.max(1, isletWorldCenters.length)] ?? pancreasMidAnchor;
    hormoneParticles.push({
      kind: 'islet',
      curveIndex,
      origin: isletOrigin.clone(),
      radialDir: goldenDir(i, islCount),
      radialReach: (0.025 + 0.015 * ((i * 7) % 4) / 3) * spec.adrenalScale,
      phaseOffset: i / Math.max(1, islCount),
      speedMultiplier: 0.78 + 0.46 * ((i * 9) % 5) / 4,
      baseScale: (0.0025 + 0.0011 * ((i * 5) % 4) / 3) * spec.adrenalScale,
      swirlFreq: 5.5 + (i % 3),
      swirlAmp: 0.0028 * spec.adrenalScale,
    });
  }

  // Initialize instance transforms & colors cleanly
  for (let i = 0; i < hormoneParticles.length; i += 1) {
    const p = hormoneParticles[i];
    _dummyScale.setScalar(p.baseScale);
    _dummyQuat.identity();
    _dummyMatrix.compose(p.origin, _dummyQuat, _dummyScale);
    hormoneInstancedMesh.setMatrixAt(i, _dummyMatrix);

    if (p.kind === 'pituitary') {
      SCRATCH_COLOR.copy(HORMONE_PITUITARY_COLOR);
    } else if (p.kind === 'thyroid') {
      SCRATCH_COLOR.copy(HORMONE_THYROID_COLOR);
    } else if (p.kind === 'adrenal') {
      SCRATCH_COLOR.copy(HORMONE_ADRENAL_CALM_COLOR);
    } else {
      SCRATCH_COLOR.copy(HORMONE_ISLET_CYAN_COLOR).lerp(
        HORMONE_ISLET_GOLD_COLOR,
        i % 2 === 0 ? 0.25 : 0.75,
      );
    }
    hormoneInstancedMesh.setColorAt(i, SCRATCH_COLOR);
  }
  hormoneInstancedMesh.instanceMatrix.needsUpdate = true;
  if (hormoneInstancedMesh.instanceColor) {
    hormoneInstancedMesh.instanceColor.needsUpdate = true;
  }

  const refs: EndocrineMacroRefs = {
    elapsed: 0,
    pituitaryClock: 0,
    thyroidClock: 0,
    adrenalClock: 0,
    isletClock: 0,
    visualAdrenalSurge: 0,
    visualIsletSurge: 0,
    visualInsulinSurge: 0,
    visualThyroidSurge: 0,
    visualArrestSlow: 0,
    visualHpgStrength: 1,
    visualHpgDeficit: 0,
    visualLutealWarmth: 0,

    pituitaryPivot,
    thyroidPivot,
    leftAdrenalPivot,
    rightAdrenalPivot,
    isletsPivot,

    pituitaryAnteriorMat,
    pituitaryPosteriorMat,
    pituitaryHaloMat,
    thyroidMat,
    thyroidCoreMat,
    adrenalCortexMat,
    adrenalMedullaMat,
    isletEnvelopeMat,
    isletNodesMat,
    axisGuideMat,
    hormoneParticleMat,

    isletInstancedMesh,
    isletRecords,
    hormoneInstancedMesh,
    hormoneCurves,
    hormoneParticles,
  };

  root.userData.endocrineMacroRefs = refs;
  freezeStaticTransforms(root);
  return root;
}

/**
 * Per-frame reactive endocrine animation (zero GC allocations):
 * - Adrenaline Surge (`adrenalineLevel > 45`) or acute stress: Brightens & rapidly pulses Adrenal Glands
 *   with an electric gold-orange aura and accelerates golden adrenal particles upward toward heart/lungs.
 * - Insulin Surge (`insulinLevel > 60`) or high glucose: Brightens Pancreatic Islets with a crisp
 *   cyan-emerald pulse and accelerates cyan-gold insulin droplets into circulation.
 * - Thyroid Activity (`thyroidLevel > 65`): Pulses butterfly Thyroid Gland with warm rose-amber
 *   metabolic radiance and accelerates rose-gold hormone particles.
 * - Gently slows hormone diffusion during `ecgRhythm === 'arrest'`.
 * - Crisply highlights glands and their Phase 46 hormone entries on selection.
 */
export function updateEndocrineMacro(
  group: THREE.Group,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null,
): void {
  const refs = group.userData.endocrineMacroRefs as
    | EndocrineMacroRefs
    | undefined;
  if (!refs) return;

  const safeDt = Math.max(0, Math.min(dt, 0.1));
  refs.elapsed += safeDt;

  // Live physiology state reads (zero allocations)
  const isArrest =
    physiologyEngine.ecgRhythm === 'arrest' ||
    physiologyEngine.status === 'arrest';

  const isStressCondition = physiologyEngine.neuralCondition === 'stress';
  const rawStressSurge =
    physiologyEngine.stressLevel > 40
      ? clamp01((physiologyEngine.stressLevel - 40) / 50)
      : 0;
  const rawAdrenalineSurge =
    physiologyEngine.adrenalineLevel > 45
      ? clamp01((physiologyEngine.adrenalineLevel - 45) / 47)
      : 0;
  const targetAdrenalSurge = isArrest
    ? 0
    : Math.max(
        rawAdrenalineSurge,
        isStressCondition ? Math.max(rawStressSurge, 0.85) : rawStressSurge,
      );

  const rawGlucoseSurge =
    physiologyEngine.bloodGlucose > 130
      ? clamp01((physiologyEngine.bloodGlucose - 130) / 90)
      : 0;
  const rawInsulinSurge =
    physiologyEngine.insulinLevel > 45
      ? clamp01((physiologyEngine.insulinLevel - 45) / 50)
      : 0;
  const rawInsulinHormonePulse =
    physiologyEngine.insulinLevel > 60
      ? clamp01((physiologyEngine.insulinLevel - 60) / 28)
      : 0;
  const targetIsletSurge = isArrest
    ? 0
    : Math.max(rawGlucoseSurge, rawInsulinSurge, rawInsulinHormonePulse);
  const targetInsulinSurge = isArrest ? 0 : rawInsulinHormonePulse;

  const targetThyroidSurge = isArrest
    ? 0
    : physiologyEngine.thyroidLevel > 65
      ? clamp01((physiologyEngine.thyroidLevel - 65) / 23)
      : 0;

  const targetArrestSlow = isArrest ? 1.0 : 0.0;

  // Phase 47: Hypothalamic-Pituitary-Gonadal (HPG) sex-hormone profile visual coupling
  const isMaleProfile = physiologyEngine.sex === 'male';
  const targetHpgStrength = isArrest
    ? 0
    : isMaleProfile
      ? clamp01(physiologyEngine.testosteroneLevel / 78)
      : clamp01(
          Math.max(
            physiologyEngine.estrogenLevel / 72,
            physiologyEngine.progesteroneLevel / 72,
          ),
        );
  const targetHpgDeficit = isArrest
    ? 0
    : isMaleProfile
      ? clamp01((55 - physiologyEngine.testosteroneLevel) / 33)
      : clamp01(
          (45 -
            Math.max(
              physiologyEngine.estrogenLevel,
              physiologyEngine.progesteroneLevel,
            )) /
            25,
        );
  const targetLutealWarmth =
    !isArrest && !isMaleProfile && physiologyEngine.femaleCyclePhase === 'luteal'
      ? clamp01((physiologyEngine.progesteroneLevel - 45) / 43)
      : 0;

  if (safeDt > 0) {
    refs.visualAdrenalSurge = THREE.MathUtils.damp(
      refs.visualAdrenalSurge,
      targetAdrenalSurge,
      4.8,
      safeDt,
    );
    refs.visualIsletSurge = THREE.MathUtils.damp(
      refs.visualIsletSurge,
      targetIsletSurge,
      4.5,
      safeDt,
    );
    refs.visualInsulinSurge = THREE.MathUtils.damp(
      refs.visualInsulinSurge,
      targetInsulinSurge,
      4.8,
      safeDt,
    );
    refs.visualThyroidSurge = THREE.MathUtils.damp(
      refs.visualThyroidSurge,
      targetThyroidSurge,
      4.5,
      safeDt,
    );
    refs.visualArrestSlow = THREE.MathUtils.damp(
      refs.visualArrestSlow,
      targetArrestSlow,
      3.5,
      safeDt,
    );
    refs.visualHpgStrength = THREE.MathUtils.damp(
      refs.visualHpgStrength,
      targetHpgStrength,
      4.2,
      safeDt,
    );
    refs.visualHpgDeficit = THREE.MathUtils.damp(
      refs.visualHpgDeficit,
      targetHpgDeficit,
      4.2,
      safeDt,
    );
    refs.visualLutealWarmth = THREE.MathUtils.damp(
      refs.visualLutealWarmth,
      targetLutealWarmth,
      4.0,
      safeDt,
    );
  } else {
    refs.visualAdrenalSurge = targetAdrenalSurge;
    refs.visualIsletSurge = targetIsletSurge;
    refs.visualInsulinSurge = targetInsulinSurge;
    refs.visualThyroidSurge = targetThyroidSurge;
    refs.visualArrestSlow = targetArrestSlow;
    refs.visualHpgStrength = targetHpgStrength;
    refs.visualHpgDeficit = targetHpgDeficit;
    refs.visualLutealWarmth = targetLutealWarmth;
  }

  const adrenalSurge = refs.visualAdrenalSurge;
  const isletSurge = refs.visualIsletSurge;
  const insulinSurge = refs.visualInsulinSurge;
  const thyroidSurge = refs.visualThyroidSurge;
  const arrestSlow = refs.visualArrestSlow;
  const hpgStrength = refs.visualHpgStrength;
  const hpgDeficit = refs.visualHpgDeficit;
  const lutealWarmth = refs.visualLutealWarmth;
  const flowAliveFactor = lerp(1.0, 0.16, arrestSlow);
  const colorBlend = safeDt > 0 ? 1 - Math.exp(-8.5 * safeDt) : 1;

  // Advance independent emitter clocks so Adrenal, Thyroid & Islet streams accelerate seamlessly
  refs.pituitaryClock +=
    safeDt *
    (0.24 + adrenalSurge * 0.14 + thyroidSurge * 0.14) *
    lerp(1.0, 0.45, hpgDeficit) *
    flowAliveFactor;
  refs.thyroidClock +=
    safeDt * (0.25 + thyroidSurge * 0.68) * flowAliveFactor;
  refs.adrenalClock +=
    safeDt * (0.26 + adrenalSurge * 0.84) * flowAliveFactor;
  refs.isletClock +=
    safeDt * (0.25 + isletSurge * 0.52 + insulinSurge * 0.36) * flowAliveFactor;

  const calmWave = 0.5 + 0.5 * Math.sin(refs.elapsed * 2.2);
  const hpgWave =
    0.5 + 0.5 * Math.sin(refs.elapsed * (3.2 + hpgStrength * 1.4));
  const stressWave =
    0.5 + 0.5 * Math.sin(refs.elapsed * (7.2 + adrenalSurge * 5.2));
  const isletWave =
    0.5 + 0.5 * Math.sin(refs.elapsed * (4.8 + isletSurge * 3.8 + insulinSurge * 2.4));
  const thyroidWave =
    0.5 + 0.5 * Math.sin(refs.elapsed * (4.4 + thyroidSurge * 5.2));

  // Build sex-aware HPG shimmer tint (zero allocations)
  if (isMaleProfile) {
    _hpgShimmerScratch
      .copy(HPG_MALE_INDIGO_COLOR)
      .lerp(HPG_MALE_CYAN_COLOR, 0.35 + 0.42 * hpgWave)
      .lerp(HPG_MALE_GOLD_ACCENT, 0.2 * hpgWave * hpgStrength);
  } else {
    _hpgShimmerScratch
      .copy(HPG_FEMALE_ROSE_VIOLET_COLOR)
      .lerp(HPG_FEMALE_MAGENTA_COLOR, 0.35 + 0.45 * hpgWave);
    if (lutealWarmth > 0.01) {
      _hpgShimmerScratch.lerp(
        HPG_FEMALE_LUTEAL_AMBER_COLOR,
        lutealWarmth * (0.48 + 0.24 * hpgWave),
      );
    }
  }

  const wholeSelected = selectedAnatomyId === 'endocrine';
  const pituitarySelected =
    selectedAnatomyId === 'pituitary' ||
    selectedAnatomyId === 'testosterone_hormone' ||
    selectedAnatomyId === 'estrogen_hormone' ||
    selectedAnatomyId === 'progesterone_hormone';
  const thyroidSelected =
    selectedAnatomyId === 'thyroid' || selectedAnatomyId === 'thyroid_hormone';
  const adrenalSelected =
    selectedAnatomyId === 'adrenal_glands' ||
    selectedAnatomyId === 'adrenaline_hormone';
  const pancreasSelected =
    selectedAnatomyId === 'pancreas' || selectedAnatomyId === 'insulin_hormone';

  // =========================================================================
  // 1. PITUITARY GLAND — Master HPG sex-hormone shimmer & selection highlight
  // =========================================================================
  const pitScale = isArrest
    ? 0.99
    : 1.0 +
      pulse * 0.028 +
      calmWave * 0.02 * lerp(1.0, 0.45, hpgDeficit) +
      hpgWave * 0.022 * hpgStrength +
      adrenalSurge * 0.03 * stressWave +
      thyroidSurge * 0.024 * thyroidWave -
      hpgDeficit * 0.032 +
      (pituitarySelected ? 0.05 : 0);
  refs.pituitaryPivot.scale.setScalar(pitScale);

  const hpgTintMix = (0.36 + 0.24 * hpgWave) * clamp01(0.25 + hpgStrength * 0.75);
  SCRATCH_COLOR.copy(PITUITARY_ANTERIOR_COLOR).lerp(_hpgShimmerScratch, hpgTintMix);
  _emissiveScratch.copy(PITUITARY_EMISSIVE_COLOR).lerp(_hpgShimmerScratch, hpgTintMix + 0.14);
  if (hpgDeficit > 0.01) {
    SCRATCH_COLOR.lerp(HPG_DEFICIT_DIM_COLOR, hpgDeficit * 0.48);
    _emissiveScratch.lerp(HPG_DEFICIT_DIM_COLOR, hpgDeficit * 0.56);
  }
  let pitEmissive = lerp(
    (0.84 +
      calmWave * 0.22 +
      hpgWave * 0.24 * hpgStrength +
      pulse * 0.14 +
      adrenalSurge * 0.22 +
      thyroidSurge * 0.2) *
      lerp(1.0, 0.34, hpgDeficit),
    0.26,
    arrestSlow,
  );

  if (pituitarySelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, 0.3);
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, hpgDeficit > 0.25 ? 0.42 : 0.58);
    pitEmissive = Math.max(
      pitEmissive + 0.38,
      lerp(1.42, 0.78, hpgDeficit) + pulse * 0.22,
    );
  } else if (wholeSelected) {
    _emissiveScratch.lerp(SELECTION_CYAN_COLOR, 0.32);
    pitEmissive += 0.24;
  }

  refs.pituitaryAnteriorMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.pituitaryAnteriorMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.pituitaryAnteriorMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(refs.pituitaryAnteriorMat.emissiveIntensity, pitEmissive, 9.0, safeDt)
      : pitEmissive;

  _coreColorScratch
    .copy(PITUITARY_POSTERIOR_COLOR)
    .lerp(_hpgShimmerScratch, hpgTintMix * 0.85);
  if (hpgDeficit > 0.01) {
    _coreColorScratch.lerp(HPG_DEFICIT_DIM_COLOR, hpgDeficit * 0.5);
  }
  if (pituitarySelected) {
    _coreColorScratch.lerp(SELECTION_TINT_COLOR, 0.28);
  }
  refs.pituitaryPosteriorMat.color.lerp(_coreColorScratch, colorBlend);
  refs.pituitaryPosteriorMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.pituitaryPosteriorMat.emissiveIntensity = refs.pituitaryAnteriorMat.emissiveIntensity * 0.92;

  _coreColorScratch
    .copy(PITUITARY_HALO_COLOR)
    .lerp(_hpgShimmerScratch, 0.62);
  if (hpgDeficit > 0.01) {
    _coreColorScratch.lerp(HPG_DEFICIT_DIM_COLOR, hpgDeficit * 0.58);
  }
  if (pituitarySelected) {
    _coreColorScratch.lerp(SELECTION_CYAN_COLOR, 0.45);
  }
  refs.pituitaryHaloMat.color.lerp(_coreColorScratch, colorBlend);
  refs.pituitaryHaloMat.userData.lodBaseOpacity = lerp(
    (0.2 + calmWave * 0.08 + hpgWave * 0.08 * hpgStrength + (pituitarySelected ? 0.14 : 0)) *
      lerp(1.0, 0.32, hpgDeficit),
    0.08,
    arrestSlow,
  );

  // =========================================================================
  // 2. THYROID GLAND — Warm rose-amber metabolic radiance when thyroidLevel > 65
  // =========================================================================
  const thyScale = isArrest
    ? 0.992
    : 1.0 +
      pulse * (0.016 + thyroidSurge * 0.022) +
      calmWave * 0.014 +
      thyroidSurge * (0.048 + 0.03 * thyroidWave) +
      (thyroidSelected ? 0.035 : 0);
  refs.thyroidPivot.scale.setScalar(thyScale);

  SCRATCH_COLOR.copy(THYROID_BASE_COLOR);
  _emissiveScratch.copy(THYROID_EMISSIVE_COLOR);
  if (thyroidSurge > 0.01) {
    SCRATCH_COLOR.lerp(THYROID_HYPER_COLOR, thyroidSurge * (0.48 + 0.24 * thyroidWave));
    _emissiveScratch.lerp(
      THYROID_HYPER_EMISSIVE,
      thyroidSurge * (0.55 + 0.3 * thyroidWave),
    );
  }
  let thyEmissive = lerp(
    0.58 +
      calmWave * 0.22 +
      pulse * 0.12 +
      thyroidSurge * (0.82 + 0.38 * thyroidWave),
    0.2,
    arrestSlow,
  );

  if (thyroidSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, 0.32);
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, thyroidSurge > 0.25 ? 0.42 : 0.78);
    thyEmissive = Math.max(thyEmissive + 0.42, 1.38 + pulse * 0.24);
  } else if (wholeSelected) {
    _emissiveScratch.lerp(SELECTION_CYAN_COLOR, 0.32);
    thyEmissive += 0.24;
  }

  refs.thyroidMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.thyroidMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.thyroidMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(refs.thyroidMat.emissiveIntensity, thyEmissive, 9.0, safeDt)
      : thyEmissive;

  _coreColorScratch.copy(THYROID_CORE_EMISSIVE);
  if (thyroidSurge > 0.01) {
    _coreColorScratch.lerp(THYROID_HYPER_COLOR, thyroidSurge * (0.55 + 0.25 * thyroidWave));
  }
  if (thyroidSelected) {
    _coreColorScratch.lerp(SELECTION_GLOW_COLOR, thyroidSurge > 0.25 ? 0.38 : 0.75);
  }
  refs.thyroidCoreMat.emissive.lerp(_coreColorScratch, colorBlend);
  refs.thyroidCoreMat.emissiveIntensity =
    refs.thyroidMat.emissiveIntensity * (1.2 + thyroidSurge * 0.3);

  // =========================================================================
  // 3. ADRENAL GLANDS — Electric gold-orange aura & rapid pulse on Adrenaline Surge
  // =========================================================================
  const adrScale = isArrest
    ? 0.992
    : 1.0 +
      pulse * (0.018 + adrenalSurge * 0.028) +
      adrenalSurge * (0.072 + 0.042 * stressWave) +
      (adrenalSelected ? 0.04 : 0);
  refs.leftAdrenalPivot.scale.setScalar(adrScale);
  refs.rightAdrenalPivot.scale.setScalar(adrScale);

  SCRATCH_COLOR.copy(ADRENAL_BASE_COLOR);
  _emissiveScratch.copy(ADRENAL_EMISSIVE_COLOR);
  if (adrenalSurge > 0.01) {
    SCRATCH_COLOR.lerp(ADRENAL_STRESS_COLOR, adrenalSurge * (0.58 + 0.28 * stressWave));
    _emissiveScratch.lerp(
      ADRENAL_STRESS_EMISSIVE,
      adrenalSurge * (0.52 + 0.38 * stressWave),
    );
  }

  let adrEmissive = lerp(
    0.58 +
      calmWave * 0.18 +
      pulse * 0.14 +
      adrenalSurge * (0.98 + 0.52 * stressWave),
    0.2,
    arrestSlow,
  );

  if (adrenalSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, adrenalSurge > 0.25 ? 0.22 : 0.36);
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, adrenalSurge > 0.25 ? 0.35 : 0.78);
    adrEmissive = Math.max(adrEmissive + 0.44, 1.46 + pulse * 0.24);
  } else if (wholeSelected) {
    _emissiveScratch.lerp(SELECTION_CYAN_COLOR, 0.32);
    adrEmissive += 0.24;
  }

  refs.adrenalCortexMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.adrenalCortexMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.adrenalCortexMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(refs.adrenalCortexMat.emissiveIntensity, adrEmissive, 9.0, safeDt)
      : adrEmissive;

  _coreColorScratch.copy(ADRENAL_MEDULLA_COLOR);
  if (adrenalSurge > 0.01) {
    _coreColorScratch
      .lerp(ADRENAL_STRESS_COLOR, adrenalSurge * 0.6)
      .lerp(ADRENAL_ORANGE_AURA, adrenalSurge * 0.35 * stressWave);
  }
  if (adrenalSelected) {
    _coreColorScratch.lerp(SELECTION_GLOW_COLOR, adrenalSurge > 0.25 ? 0.35 : 0.75);
  }
  refs.adrenalMedullaMat.emissive.lerp(_coreColorScratch, colorBlend);
  refs.adrenalMedullaMat.emissiveIntensity =
    refs.adrenalCortexMat.emissiveIntensity * (1.28 + adrenalSurge * 0.42);

  // =========================================================================
  // 4. PANCREATIC ISLETS OF LANGERHANS — Crisp cyan-emerald pulse on Insulin Surge
  // =========================================================================
  const islScale = isArrest
    ? 0.994
    : 1.0 +
      pulse * 0.012 +
      isletSurge * (0.04 + 0.022 * isletWave) +
      insulinSurge * (0.028 + 0.018 * isletWave);
  refs.isletsPivot.scale.setScalar(islScale);

  SCRATCH_COLOR.copy(ISLET_ENVELOPE_COLOR);
  _emissiveScratch.copy(ISLET_ENVELOPE_EMISSIVE);
  if (isletSurge > 0.01) {
    SCRATCH_COLOR.lerp(ISLET_SURGE_CYAN, isletSurge * 0.55);
    _emissiveScratch.lerp(ISLET_SURGE_GOLD, isletSurge * (0.35 + 0.25 * isletWave));
  }
  if (insulinSurge > 0.01) {
    SCRATCH_COLOR.lerp(ISLET_EMERALD_PULSE, insulinSurge * (0.45 + 0.25 * isletWave));
    _emissiveScratch.lerp(
      ISLET_EMERALD_PULSE,
      insulinSurge * (0.52 + 0.28 * isletWave),
    );
  }

  let envEmissive = lerp(
    0.44 +
      calmWave * 0.16 +
      isletSurge * (0.65 + 0.3 * isletWave) +
      insulinSurge * (0.42 + 0.22 * isletWave),
    0.16,
    arrestSlow,
  );
  let nodeEmissive = lerp(
    0.84 +
      calmWave * 0.22 +
      isletSurge * (0.95 + 0.38 * isletWave) +
      insulinSurge * (0.55 + 0.3 * isletWave),
    0.26,
    arrestSlow,
  );

  if (pancreasSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, 0.32);
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, insulinSurge > 0.25 ? 0.55 : 0.78);
    envEmissive = Math.max(envEmissive + 0.42, 1.28);
    nodeEmissive = Math.max(nodeEmissive + 0.45, 1.56 + pulse * 0.24);
  } else if (wholeSelected) {
    _emissiveScratch.lerp(SELECTION_CYAN_COLOR, 0.34);
    envEmissive += 0.22;
    nodeEmissive += 0.26;
  }

  refs.isletEnvelopeMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.isletEnvelopeMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.isletEnvelopeMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(refs.isletEnvelopeMat.emissiveIntensity, envEmissive, 9.0, safeDt)
      : envEmissive;

  refs.isletNodesMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.isletNodesMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(refs.isletNodesMat.emissiveIntensity, nodeEmissive, 9.0, safeDt)
      : nodeEmissive;

  _dummyQuat.identity();
  for (let i = 0; i < refs.isletRecords.length; i += 1) {
    const rec = refs.isletRecords[i];
    const localPulse =
      0.5 +
      0.5 *
        Math.sin(
          refs.elapsed * (3.2 + isletSurge * 4.5 + insulinSurge * 2.8) +
            rec.phaseOffset,
        );
    const rScale =
      rec.baseRadius *
      (0.92 +
        0.16 * localPulse +
        isletSurge * (0.26 + 0.12 * localPulse) +
        insulinSurge * (0.16 + 0.1 * localPulse)) *
      (pancreasSelected ? 1.14 : 1.0);
    _dummyScale.setScalar(rScale);
    _dummyMatrix.compose(rec.position, _dummyQuat, _dummyScale);
    refs.isletInstancedMesh.setMatrixAt(i, _dummyMatrix);

    SCRATCH_COLOR.copy(ISLET_NODE_CYAN).lerp(ISLET_NODE_GOLD, rec.goldMix);
    if (isletSurge > 0.01) {
      _coreColorScratch
        .copy(ISLET_SURGE_CYAN)
        .lerp(ISLET_SURGE_GOLD, 0.3 + 0.6 * localPulse);
      SCRATCH_COLOR.lerp(_coreColorScratch, isletSurge * 0.8);
    }
    if (insulinSurge > 0.01) {
      _coreColorScratch
        .copy(ISLET_SURGE_CYAN)
        .lerp(ISLET_EMERALD_PULSE, 0.4 + 0.55 * localPulse);
      SCRATCH_COLOR.lerp(_coreColorScratch, insulinSurge * 0.75);
    }
    if (pancreasSelected) {
      SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, 0.35);
    }
    refs.isletInstancedMesh.setColorAt(i, SCRATCH_COLOR);
  }
  refs.isletInstancedMesh.instanceMatrix.needsUpdate = true;
  if (refs.isletInstancedMesh.instanceColor) {
    refs.isletInstancedMesh.instanceColor.needsUpdate = true;
  }

  // =========================================================================
  // 5. SUBTLE ENDOCRINE VASCULAR-AXIS GUIDES (HPA / HPT / HPG)
  // =========================================================================
  const peakHormonalSurge = Math.max(adrenalSurge, isletSurge, thyroidSurge);
  _emissiveScratch
    .copy(AXIS_EMISSIVE_COLOR)
    .lerp(_hpgShimmerScratch, 0.32 * clamp01(0.3 + hpgStrength * 0.7));
  if (hpgDeficit > 0.01) {
    _emissiveScratch.lerp(HPG_DEFICIT_DIM_COLOR, hpgDeficit * 0.38);
  }
  if (adrenalSurge > 0.1) {
    _emissiveScratch.lerp(ADRENAL_ORANGE_AURA, adrenalSurge * 0.52);
  } else if (thyroidSurge > 0.1) {
    _emissiveScratch.lerp(THYROID_HYPER_EMISSIVE, thyroidSurge * 0.48);
  } else if (insulinSurge > 0.1) {
    _emissiveScratch.lerp(ISLET_EMERALD_PULSE, insulinSurge * 0.5);
  } else if (isletSurge > 0.1) {
    _emissiveScratch.lerp(ISLET_SURGE_CYAN, isletSurge * 0.45);
  }
  if (wholeSelected) {
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, 0.65);
  }
  refs.axisGuideMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.axisGuideMat.emissiveIntensity = lerp(
    (0.64 + calmWave * 0.18 + peakHormonalSurge * 0.42 + (wholeSelected ? 0.38 : 0)) *
      lerp(1.0, 0.62, hpgDeficit),
    0.2,
    arrestSlow,
  );
  refs.axisGuideMat.userData.lodBaseOpacity = lerp(
    (0.22 + peakHormonalSurge * 0.12 + (wholeSelected ? 0.12 : 0)) *
      lerp(1.0, 0.7, hpgDeficit),
    0.1,
    arrestSlow,
  );

  // =========================================================================
  // 6. LIVE COLOR-CODED HORMONE DIFFUSION PARTICLES (InstancedMesh)
  // =========================================================================
  refs.hormoneParticleMat.userData.lodBaseOpacity = lerp(0.92, 0.42, arrestSlow);

  for (let i = 0; i < refs.hormoneParticles.length; i += 1) {
    const p = refs.hormoneParticles[i];

    let clockVal = refs.pituitaryClock;
    let surgeBoost = 0;
    let isEmitterSelected = wholeSelected;

    if (p.kind === 'pituitary') {
      clockVal = refs.pituitaryClock;
      isEmitterSelected = isEmitterSelected || pituitarySelected;
    } else if (p.kind === 'thyroid') {
      clockVal = refs.thyroidClock;
      surgeBoost = thyroidSurge;
      isEmitterSelected = isEmitterSelected || thyroidSelected;
    } else if (p.kind === 'adrenal') {
      clockVal = refs.adrenalClock;
      surgeBoost = adrenalSurge;
      isEmitterSelected = isEmitterSelected || adrenalSelected;
    } else {
      clockVal = refs.isletClock;
      surgeBoost = Math.max(isletSurge, insulinSurge);
      isEmitterSelected = isEmitterSelected || pancreasSelected;
    }

    const u = (p.phaseOffset + clockVal * p.speedMultiplier) % 1;
    // Smooth fade-in from gland & gentle fade-out into systemic bloodstream
    const lifeEnvelope = Math.sin(u * Math.PI);
    const swirlAngle = refs.elapsed * p.swirlFreq + p.phaseOffset * Math.PI * 2;

    if (p.curveIndex >= 0) {
      const curve = refs.hormoneCurves[p.curveIndex];
      curve.getPointAt(u, SCRATCH_VEC3);
      curve.getTangentAt(u, _tangentScratch).normalize();

      // Gentle helical bloodstream drift around the vascular corridor
      _radialScratch.crossVectors(_tangentScratch, _upAxis);
      if (_radialScratch.lengthSq() < 1e-5) {
        _radialScratch.set(1, 0, 0);
      } else {
        _radialScratch.normalize();
      }
      const driftAmp = p.swirlAmp * (0.4 + 0.9 * lifeEnvelope);
      SCRATCH_VEC3.addScaledVector(_radialScratch, Math.cos(swirlAngle) * driftAmp);
      SCRATCH_VEC3.z += Math.sin(swirlAngle) * driftAmp * 0.7;
    } else {
      // Gentle radial hormone diffusion cloud radiating out from the gland into nearby capillaries
      const radialDist = p.radialReach * (0.14 + Math.pow(u, 0.78) * (1.0 + surgeBoost * 0.45));
      SCRATCH_VEC3.copy(p.origin).addScaledVector(p.radialDir, radialDist);
      SCRATCH_VEC3.x += Math.cos(swirlAngle) * p.swirlAmp * 0.65;
      SCRATCH_VEC3.y += Math.sin(swirlAngle * 0.85) * p.swirlAmp * 0.65;
    }

    const particleScale =
      p.baseScale *
      (0.32 + 0.88 * lifeEnvelope) *
      (1.0 + surgeBoost * 0.56 + (isEmitterSelected ? 0.25 : 0));
    _dummyScale.setScalar(particleScale);
    _dummyMatrix.compose(SCRATCH_VEC3, _dummyQuat, _dummyScale);
    refs.hormoneInstancedMesh.setMatrixAt(i, _dummyMatrix);

    // Vivid per-emitter color coding + live HPG / adrenaline / insulin / thyroid coupling
    if (p.kind === 'pituitary') {
      _particleColorScratch
        .copy(HORMONE_PITUITARY_COLOR)
        .lerp(_hpgShimmerScratch, 0.58);
      if (hpgDeficit > 0.01) {
        _particleColorScratch.lerp(HPG_DEFICIT_DIM_COLOR, hpgDeficit * 0.55);
      }
      if (pituitarySelected) _particleColorScratch.lerp(SELECTION_TINT_COLOR, 0.36);
    } else if (p.kind === 'thyroid') {
      _particleColorScratch
        .copy(HORMONE_THYROID_COLOR)
        .lerp(
          HORMONE_THYROID_SURGE_COLOR,
          clamp01(thyroidSurge * (0.68 + 0.28 * thyroidWave)),
        );
      if (thyroidSelected) _particleColorScratch.lerp(SELECTION_TINT_COLOR, 0.35);
    } else if (p.kind === 'adrenal') {
      _particleColorScratch
        .copy(HORMONE_ADRENAL_CALM_COLOR)
        .lerp(
          HORMONE_ADRENAL_SURGE_COLOR,
          clamp01(adrenalSurge * (0.65 + 0.25 * stressWave)),
        );
      if (adrenalSurge > 0.1) {
        _particleColorScratch.lerp(
          ADRENAL_ORANGE_AURA,
          clamp01(adrenalSurge * 0.32 * (1 - stressWave)),
        );
      }
      if (adrenalSelected) _particleColorScratch.lerp(SELECTION_TINT_COLOR, 0.35);
    } else {
      const goldBias = 0.28 + 0.48 * (0.5 + 0.5 * Math.sin(p.phaseOffset * Math.PI * 6));
      _particleColorScratch
        .copy(HORMONE_ISLET_CYAN_COLOR)
        .lerp(HORMONE_ISLET_GOLD_COLOR, goldBias);
      if (insulinSurge > 0.01) {
        _particleColorScratch.lerp(
          ISLET_EMERALD_PULSE,
          clamp01(insulinSurge * (0.45 + 0.35 * isletWave)),
        );
      } else if (isletSurge > 0.01) {
        _particleColorScratch.lerp(
          ISLET_SURGE_CYAN,
          clamp01(isletSurge * (0.5 + 0.35 * isletWave)),
        );
      }
      if (pancreasSelected) _particleColorScratch.lerp(SELECTION_TINT_COLOR, 0.35);
    }

    // Subtle brightness boost during active surge or selection, dimmed for pituitary during HPG deficit
    const pitDeficitLum = p.kind === 'pituitary' ? lerp(1.0, 0.42, hpgDeficit) : 1.0;
    const lumScale =
      (lerp(0.86 + 0.22 * lifeEnvelope, 0.45, arrestSlow) +
        surgeBoost * 0.46 +
        (isEmitterSelected ? 0.24 : 0)) *
      pitDeficitLum;
    _particleColorScratch.multiplyScalar(lumScale);

    refs.hormoneInstancedMesh.setColorAt(i, _particleColorScratch);
  }

  refs.hormoneInstancedMesh.instanceMatrix.needsUpdate = true;
  if (refs.hormoneInstancedMesh.instanceColor) {
    refs.hormoneInstancedMesh.instanceColor.needsUpdate = true;
  }
}
