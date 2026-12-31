import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';
import {
  SCRATCH_COLOR,
  SCRATCH_VEC3,
  freezeStaticTransforms,
} from '../memoryUtils';

interface VascularQualityPreset {
  trunkTubularSegs: number;
  branchTubularSegs: number;
  limbTubularSegs: number;
  twigTubularSegs: number;
  trunkRadialSegs: number;
  branchRadialSegs: number;
  twigRadialSegs: number;
  heartLatheSegs: number;
  heartSphereSegs: number;
  intercostalPairs: number;
  includeFineTwigs: boolean;
}

const QUALITY_PRESETS: Record<GraphicsQuality, VascularQualityPreset> = {
  low: {
    trunkTubularSegs: 20,
    branchTubularSegs: 10,
    limbTubularSegs: 14,
    twigTubularSegs: 6,
    trunkRadialSegs: 6,
    branchRadialSegs: 5,
    twigRadialSegs: 4,
    heartLatheSegs: 16,
    heartSphereSegs: 10,
    intercostalPairs: 5,
    includeFineTwigs: false,
  },
  medium: {
    trunkTubularSegs: 30,
    branchTubularSegs: 14,
    limbTubularSegs: 20,
    twigTubularSegs: 8,
    trunkRadialSegs: 8,
    branchRadialSegs: 6,
    twigRadialSegs: 5,
    heartLatheSegs: 24,
    heartSphereSegs: 14,
    intercostalPairs: 7,
    includeFineTwigs: true,
  },
  high: {
    trunkTubularSegs: 42,
    branchTubularSegs: 20,
    limbTubularSegs: 28,
    twigTubularSegs: 10,
    trunkRadialSegs: 10,
    branchRadialSegs: 8,
    twigRadialSegs: 6,
    heartLatheSegs: 34,
    heartSphereSegs: 18,
    intercostalPairs: 9,
    includeFineTwigs: true,
  },
};

interface VascularSexSpec {
  // Exact mediastinal heart center in bodyGroup local space (worldY = localY + BODY_GROUND_OFFSET_Y)
  // Matches heartMeso world position identically so Macro <-> Meso transitions have zero jump.
  heartCenterX: number;
  heartCenterY: number;
  heartCenterZ: number;
  heartScale: number;

  // Torso, mediastinum, ribcage & abdominal landmarks
  archTopY: number;
  chestMidY: number;
  abTopY: number;
  leftRenalY: number;
  rightRenalY: number; // Anatomically slightly lower than left due to liver
  kidneyHilumX: number;
  bifurcationY: number;
  spineFrontZ: number;
  thoraxVesselScale: number;

  // Lung & ribcage envelope aligned cleanly with respiratoryMacro & skeletalAxial
  lungCenterY: number;
  lungCenterZ: number;
  lungMedialX: number;
  lungLateralWidth: number;
  lungHalfHeight: number;
  lungDepthZ: number;
  ribTopY: number;
  ribBottomY: number;
  ribMaxHalfWidth: number;
  ribFrontMaxZ: number;

  // Abdominal organ landmarks aligned with digestiveMacro & urinaryMacro
  liverCenterX: number;
  liverCenterY: number;
  liverCenterZ: number;
  stomachCenterX: number;
  stomachCenterY: number;
  stomachCenterZ: number;
  spleenX: number;
  spleenY: number;
  spleenZ: number;
  abdomenMidY: number;
  abdomenBowlHalfW: number;

  // Neck & cranial landmarks (carotid, vertebral, Circle of Willis, cortical crown, jugular)
  neckMidY: number;
  headBaseY: number;
  skullBaseY: number;
  cerebralY: number;
  skullCrownY: number;
  skullHalfW: number;
  skullHalfD: number;
  carotidX: number;
  jugularX: number;

  // Shoulder & upper limb pivots (matching integumentaryMacro & skeletalAppendicular)
  subclavianPeakX: number;
  axillaryX: number;
  shoulderX: number;
  shoulderY: number;
  shoulderZ: number;
  armAbduction: number;
  upperArmLength: number;
  forearmLength: number;
  brachialOffsetX: number;
  forearmSplitX: number;
  handLength: number;

  // Pelvis & lower limb landmarks (adapting to male vs female pelvic inlet width & Q-angle)
  pelvicInletHalfW: number;
  hipSocketX: number;
  hipSocketY: number;
  kneeX: number;
  kneeY: number;
  ankleX: number;
  ankleY: number;
  femoralMedialOffset: number;
  footArchLength: number;
}

const BODY_GROUND_OFFSET_Y = 0.018;

// Exact world positions shared with heartMeso.ts (zero Macro <-> Meso jump)
const MALE_HEART_WORLD = new THREE.Vector3(0.022, 1.262, 0.024);
const FEMALE_HEART_WORLD = new THREE.Vector3(0.019, 1.222, 0.02);

const MALE_VASCULAR_SPEC: VascularSexSpec = {
  heartCenterX: MALE_HEART_WORLD.x,
  heartCenterY: MALE_HEART_WORLD.y - BODY_GROUND_OFFSET_Y, // 1.244
  heartCenterZ: MALE_HEART_WORLD.z,
  heartScale: 1.0,

  archTopY: 1.356,
  chestMidY: 1.205,
  abTopY: 1.11,
  leftRenalY: 1.044,
  rightRenalY: 1.024,
  kidneyHilumX: 0.052,
  bifurcationY: 0.942,
  spineFrontZ: -0.017,
  thoraxVesselScale: 1.02,

  lungCenterY: 1.257,
  lungCenterZ: 0.015,
  lungMedialX: 0.072,
  lungLateralWidth: 0.06,
  lungHalfHeight: 0.126,
  lungDepthZ: 0.062,
  ribTopY: 1.368,
  ribBottomY: 1.135,
  ribMaxHalfWidth: 0.136,
  ribFrontMaxZ: 0.078,

  liverCenterX: -0.044,
  liverCenterY: 1.072,
  liverCenterZ: 0.022,
  stomachCenterX: 0.044,
  stomachCenterY: 1.042,
  stomachCenterZ: 0.018,
  spleenX: 0.088,
  spleenY: 1.058,
  spleenZ: -0.014,
  abdomenMidY: 0.955,
  abdomenBowlHalfW: 0.066,

  neckMidY: 1.498,
  headBaseY: 1.545,
  skullBaseY: 1.632,
  cerebralY: 1.678,
  skullCrownY: 1.748,
  skullHalfW: 0.058,
  skullHalfD: 0.07,
  carotidX: 0.022,
  jugularX: 0.031,

  subclavianPeakX: 0.078,
  axillaryX: 0.158,
  shoulderX: 0.214,
  shoulderY: 1.375,
  shoulderZ: -0.008,
  armAbduction: 0.145,
  upperArmLength: 0.285,
  forearmLength: 0.26,
  brachialOffsetX: 0.013,
  forearmSplitX: 0.0105,
  handLength: 0.084,

  pelvicInletHalfW: 0.052,
  hipSocketX: 0.098,
  hipSocketY: 0.855,
  kneeX: 0.102,
  kneeY: 0.475,
  ankleX: 0.104,
  ankleY: 0.082,
  femoralMedialOffset: 0.02,
  footArchLength: 0.078,
};

const FEMALE_VASCULAR_SPEC: VascularSexSpec = {
  heartCenterX: FEMALE_HEART_WORLD.x,
  heartCenterY: FEMALE_HEART_WORLD.y - BODY_GROUND_OFFSET_Y, // 1.204
  heartCenterZ: FEMALE_HEART_WORLD.z,
  heartScale: 0.91,

  archTopY: 1.31,
  chestMidY: 1.168,
  abTopY: 1.08,
  leftRenalY: 1.016,
  rightRenalY: 0.998,
  kidneyHilumX: 0.047,
  bifurcationY: 0.93,
  spineFrontZ: -0.007,
  thoraxVesselScale: 0.92,

  lungCenterY: 1.218,
  lungCenterZ: 0.012,
  lungMedialX: 0.059,
  lungLateralWidth: 0.05,
  lungHalfHeight: 0.116,
  lungDepthZ: 0.052,
  ribTopY: 1.32,
  ribBottomY: 1.106,
  ribMaxHalfWidth: 0.114,
  ribFrontMaxZ: 0.064,

  liverCenterX: -0.038,
  liverCenterY: 1.044,
  liverCenterZ: 0.019,
  stomachCenterX: 0.038,
  stomachCenterY: 1.016,
  stomachCenterZ: 0.015,
  spleenX: 0.074,
  spleenY: 1.032,
  spleenZ: -0.012,
  abdomenMidY: 0.932,
  abdomenBowlHalfW: 0.058,

  neckMidY: 1.448,
  headBaseY: 1.495,
  skullBaseY: 1.578,
  cerebralY: 1.622,
  skullCrownY: 1.688,
  skullHalfW: 0.051,
  skullHalfD: 0.064,
  carotidX: 0.0185,
  jugularX: 0.0265,

  subclavianPeakX: 0.064,
  axillaryX: 0.128,
  shoulderX: 0.172,
  shoulderY: 1.335,
  shoulderZ: -0.008,
  armAbduction: 0.185,
  upperArmLength: 0.265,
  forearmLength: 0.242,
  brachialOffsetX: 0.01,
  forearmSplitX: 0.0085,
  handLength: 0.075,

  pelvicInletHalfW: 0.066, // Wider female pelvic inlet & iliac flare
  hipSocketX: 0.114,
  hipSocketY: 0.845,
  kneeX: 0.094,
  kneeY: 0.468,
  ankleX: 0.092,
  ankleY: 0.078,
  femoralMedialOffset: 0.022,
  footArchLength: 0.068,
};

// Bioluminescent oxygenated crimson-scarlet arterial & luminous deep sapphire-cyan venous palettes
const ARTERY_BASE_COLOR = new THREE.Color('#ef4444');
const ARTERY_HIGHLIGHT_COLOR = new THREE.Color('#f87171');
const ARTERY_EMISSIVE_COLOR = new THREE.Color('#dc2626');
const ARTERY_PULSE_TINT_HEALTHY = new THREE.Color('#ff8a80');
const ARTERY_PULSE_TINT_HYPOXIA = new THREE.Color('#c026d3');
const ARTERY_HYPOXIA_BASE_COLOR = new THREE.Color('#7e1d4f');
const ARTERY_HYPOXIA_EMISSIVE_COLOR = new THREE.Color('#5b1448');

const HEART_MYO_BASE_COLOR = new THREE.Color('#dc2626');
const HEART_MYO_EMISSIVE_COLOR = new THREE.Color('#991b1b');
const HEART_RA_BASE_COLOR = new THREE.Color('#6d285f');
const HEART_RA_EMISSIVE_COLOR = new THREE.Color('#4c1d6e');
const CORONARY_BASE_COLOR = new THREE.Color('#f87171');
const CORONARY_EMISSIVE_COLOR = new THREE.Color('#ef4444');

const VEIN_BASE_COLOR = new THREE.Color('#2563eb');
const VEIN_EMISSIVE_COLOR = new THREE.Color('#38bdf8');
const VEIN_DEEP_EMISSIVE_COLOR = new THREE.Color('#1d4ed8');
const VEIN_CYAN_SHEEN = new THREE.Color('#7dd3fc');

const SELECTION_CYAN_COLOR = new THREE.Color('#22d3ee');
const SELECTION_EMERALD_COLOR = new THREE.Color('#10b981');
const SELECTION_HIGHLIGHT_EMISSIVE = new THREE.Color()
  .copy(SELECTION_CYAN_COLOR)
  .lerp(SELECTION_EMERALD_COLOR, 0.34);
const SELECTED_VESSEL_TINT = new THREE.Color('#cffafe');

// Pre-allocated module-level scratch colors (paired with SCRATCH_COLOR/SCRATCH_VEC3 for zero-GC updates)
const _oxygenatedBase = new THREE.Color();
const _oxygenatedEmissive = new THREE.Color();
const _targetEmissive = new THREE.Color();
const _heartMyoBase = new THREE.Color();
const _heartMyoEmissive = new THREE.Color();
const _pulseWaveTint = new THREE.Color();

interface PulseWaveUniforms {
  uHeartWorldOrigin: { value: THREE.Vector3 };
  uPulseWaveRadius: { value: number };
  uPulseWaveStrength: { value: number };
  uPulseWaveTint: { value: THREE.Color };
}

type VascularGroupId =
  | 'aortic_arch'
  | 'aorta_arteries'
  | 'vena_cava_veins'
  | 'carotid_jugular'
  | 'femoral_vessels';

interface VascularGroupMaterials {
  arteryMat?: THREE.MeshPhysicalMaterial;
  veinMat?: THREE.MeshPhysicalMaterial;
  phaseLag: number;
}

interface CirculatoryMacroRefs {
  elapsed: number;
  heartBeatPhase: number;
  visualHypoxia: number;
  pulseWaveStrength: number;
  leftShoulderPivot: THREE.Group;
  rightShoulderPivot: THREE.Group;
  macroHeartPulseGroup: THREE.Group;
  macroHeartMat: THREE.MeshPhysicalMaterial;
  macroHeartAtriaRightMat: THREE.MeshPhysicalMaterial;
  macroHeartCoronaryMat: THREE.MeshPhysicalMaterial;
  macroHeartCardiacVeinMat: THREE.MeshPhysicalMaterial;
  pulseUniforms: PulseWaveUniforms;
  baseArmAbduction: number;
  materialsById: Record<VascularGroupId, VascularGroupMaterials>;
}

const VASCULAR_GROUP_IDS: readonly VascularGroupId[] = [
  'aortic_arch',
  'aorta_arteries',
  'vena_cava_veins',
  'carotid_jugular',
  'femoral_vessels',
];

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function gaussian(x: number, mean: number, sigma: number): number {
  const d = (x - mean) / sigma;
  return Math.exp(-0.5 * d * d);
}

/**
 * Normalizes and merges procedural vessel geometries sharing the same material into
 * a single GPU draw call while preserving smooth normals.
 */
function mergeVesselGeometries(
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
 * Builds an organic, anatomically tapered vessel using a centripetal CatmullRomCurve3
 * and ring-by-ring radius interpolation along the centerline so trunks taper smoothly
 * into secondary & tertiary branches with zero kinks or overshoots.
 */
function createTaperedVesselTube(
  points: THREE.Vector3[],
  tubularSegments: number,
  radiusStart: number,
  radiusEnd: number,
  radialSegments: number,
  taperPower = 1.0,
): THREE.TubeGeometry {
  const segs = Math.max(4, Math.round(tubularSegments));
  const radSegs = Math.max(4, Math.round(radialSegments));
  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal', 0.5);
  const geo = new THREE.TubeGeometry(curve, segs, 1.0, radSegs, false);

  const pos = geo.attributes.position;
  const ringStride = radSegs + 1;

  for (let i = 0; i <= segs; i += 1) {
    const t = i / segs;
    const easedT = taperPower === 1.0 ? t : Math.pow(t, taperPower);
    const radius = lerp(radiusStart, radiusEnd, easedT);
    curve.getPointAt(t, SCRATCH_VEC3);
    const cx = SCRATCH_VEC3.x;
    const cy = SCRATCH_VEC3.y;
    const cz = SCRATCH_VEC3.z;

    const ringOffset = i * ringStride;
    for (let j = 0; j <= radSegs; j += 1) {
      const idx = ringOffset + j;
      const dx = pos.getX(idx) - cx;
      const dy = pos.getY(idx) - cy;
      const dz = pos.getZ(idx) - cz;
      pos.setXYZ(idx, cx + dx * radius, cy + dy * radius, cz + dz * radius);
    }
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Extends an arterial MeshPhysicalMaterial via onBeforeCompile to radiate a crisp,
 * BPM-synced bioluminescent systolic pulse wave outward from the mediastinal heart
 * across the entire arterial tree while preserving full PBR lighting, clearcoat, and opacity.
 */
function attachArterialPulseWaveShader(
  mat: THREE.MeshPhysicalMaterial,
  uniforms: PulseWaveUniforms,
): void {
  mat.customProgramCacheKey = () => 'biopolis-arterial-pulse-wave-v1';
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uHeartWorldOrigin = uniforms.uHeartWorldOrigin;
    shader.uniforms.uPulseWaveRadius = uniforms.uPulseWaveRadius;
    shader.uniforms.uPulseWaveStrength = uniforms.uPulseWaveStrength;
    shader.uniforms.uPulseWaveTint = uniforms.uPulseWaveTint;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vPulseWorldPos;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
vPulseWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vPulseWorldPos;
uniform vec3 uHeartWorldOrigin;
uniform float uPulseWaveRadius;
uniform float uPulseWaveStrength;
uniform vec3 uPulseWaveTint;`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
float pulseDist = distance(vPulseWorldPos, uHeartWorldOrigin);
float primaryRing = exp(-pow((pulseDist - uPulseWaveRadius) / 0.145, 2.0));
float dicroticRing = 0.38 * exp(-pow((pulseDist - max(0.0, uPulseWaveRadius - 0.25)) / 0.105, 2.0));
float radialFalloff = clamp(1.14 - pulseDist * 0.36, 0.36, 1.0);
totalEmissiveRadiance += uPulseWaveTint * (primaryRing + dicroticRing) * radialFalloff * uPulseWaveStrength;`,
      );
  };
}

function createArterialMaterial(
  pulseUniforms: PulseWaveUniforms,
  baseOpacity = 0.94,
): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: ARTERY_BASE_COLOR.clone(),
    emissive: ARTERY_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.76,
    roughness: 0.24,
    metalness: 0.06,
    clearcoat: 0.82,
    clearcoatRoughness: 0.18,
    sheen: 0.5,
    sheenRoughness: 0.34,
    sheenColor: ARTERY_HIGHLIGHT_COLOR.clone(),
    transparent: true,
    opacity: baseOpacity,
    depthWrite: true,
  });
  mat.userData = { lodBaseOpacity: baseOpacity, lodSolidDepthWrite: true };
  attachArterialPulseWaveShader(mat, pulseUniforms);
  return mat;
}

function createVenousMaterial(baseOpacity = 0.92): THREE.MeshPhysicalMaterial {
  const mat = new THREE.MeshPhysicalMaterial({
    color: VEIN_BASE_COLOR.clone(),
    emissive: VEIN_DEEP_EMISSIVE_COLOR.clone().lerp(VEIN_EMISSIVE_COLOR, 0.42),
    emissiveIntensity: 0.62,
    roughness: 0.28,
    metalness: 0.08,
    clearcoat: 0.72,
    clearcoatRoughness: 0.22,
    sheen: 0.48,
    sheenRoughness: 0.36,
    sheenColor: VEIN_CYAN_SHEEN.clone(),
    transparent: true,
    opacity: baseOpacity,
    depthWrite: true,
  });
  mat.userData = { lodBaseOpacity: baseOpacity, lodSolidDepthWrite: true };
  return mat;
}

/**
 * Shared exact anatomical anchor points computed from the mediastinal heart center
 * so the Heart, Aortic Arch, Vena Cava, Pulmonary Trunk, Carotids, and Subclavians
 * connect seamlessly with zero floating gaps.
 */
interface GreatVesselAnchors {
  aorticRoot: THREE.Vector3;
  archProximal: THREE.Vector3;
  archCrest: THREE.Vector3;
  archDistal: THREE.Vector3;
  brachiocephalicBifurcation: THREE.Vector3;
  leftCarotidOrigin: THREE.Vector3;
  leftSubclavianOrigin: THREE.Vector3;
  pulmRoot: THREE.Vector3;
  pulmBifurcation: THREE.Vector3;
  leftAtriumPosterior: THREE.Vector3;
  svcHeartEntry: THREE.Vector3;
  svcConfluence: THREE.Vector3;
  ivcHeartEntry: THREE.Vector3;
  rightVenousAngle: THREE.Vector3;
  leftVenousAngle: THREE.Vector3;
}

function computeGreatVesselAnchors(spec: VascularSexSpec): GreatVesselAnchors {
  const hx = spec.heartCenterX;
  const hy = spec.heartCenterY;
  const hz = spec.heartCenterZ;
  const s = spec.thoraxVesselScale * spec.heartScale;

  return {
    // Embedded ~1.2cm inside the sculpted aortic root collar at the base of the heart
    aorticRoot: new THREE.Vector3(hx - 0.005 * s, hy + 0.036 * s, hz + 0.006 * s),
    archProximal: new THREE.Vector3(hx - 0.015 * s, spec.archTopY - 0.008, 0.017),
    archCrest: new THREE.Vector3(hx - 0.003 * s, spec.archTopY + 0.006, 0.004),
    archDistal: new THREE.Vector3(hx + 0.004 * s, spec.archTopY - 0.009, -0.012),

    // 3 classic upper arch branches
    brachiocephalicBifurcation: new THREE.Vector3(
      -0.022 * spec.thoraxVesselScale,
      spec.archTopY + 0.032,
      0.011,
    ),
    leftCarotidOrigin: new THREE.Vector3(
      hx - 0.003 * s,
      spec.archTopY + 0.005,
      0.005,
    ),
    leftSubclavianOrigin: new THREE.Vector3(
      hx + 0.004 * s,
      spec.archTopY - 0.002,
      -0.004,
    ),

    // Pulmonary trunk rising anteriorly from RV conus & splitting beneath the aortic arch
    pulmRoot: new THREE.Vector3(hx - 0.016 * s, hy + 0.024 * s, hz + 0.022 * s),
    pulmBifurcation: new THREE.Vector3(hx - 0.008 * s, hy + 0.072 * s, hz - 0.006 * s),
    leftAtriumPosterior: new THREE.Vector3(
      hx + 0.014 * s,
      hy + 0.022 * s,
      hz - 0.012 * s,
    ),

    // SVC & IVC entering anatomical Right Atrium cleanly
    svcHeartEntry: new THREE.Vector3(hx - 0.034 * s, hy + 0.024 * s, hz + 0.003 * s),
    svcConfluence: new THREE.Vector3(
      -0.024 * spec.thoraxVesselScale,
      spec.archTopY + 0.024,
      0.016,
    ),
    ivcHeartEntry: new THREE.Vector3(hx - 0.03 * s, hy - 0.018 * s, hz - 0.008 * s),

    // Venous Pirogoff angles where Internal Jugular & Subclavian Veins meet Brachiocephalic Veins
    rightVenousAngle: new THREE.Vector3(
      -0.034 * spec.thoraxVesselScale,
      spec.archTopY + 0.038,
      0.014,
    ),
    leftVenousAngle: new THREE.Vector3(
      0.034 * spec.thoraxVesselScale,
      spec.archTopY + 0.038,
      0.014,
    ),
  };
}

/**
 * 1. ANATOMICALLY ANCHORED SCULPTED MACRO HEART ('heart'):
 * Multi-part procedural heart anchored at the exact mediastinal center matching `heartMeso`:
 * - Sculpted biventricular myocardium with sheared left apex & anterior interventricular sulcus
 * - Distinct Right Ventricular anterior infundibulum / pulmonary conus
 * - Right Atrium & Right Auricle appendage (deep venous-crimson)
 * - Left Atrium & Left Auricle appendage (oxygenated scarlet)
 * - Aortic root bulb seamlessly receiving the Ascending Aorta
 * - Luminous epicardial Coronary Artery tree (LAD + Diagonals, LCx + Marginal, RCA + Marginal)
 *   paired with the Great Cardiac Vein.
 */
function buildMacroHeartGroup(
  preset: VascularQualityPreset,
  spec: VascularSexSpec,
  pulseUniforms: PulseWaveUniforms,
): {
  heartRootGroup: THREE.Group;
  macroHeartPulseGroup: THREE.Group;
  macroHeartMat: THREE.MeshPhysicalMaterial;
  macroHeartAtriaRightMat: THREE.MeshPhysicalMaterial;
  macroHeartCoronaryMat: THREE.MeshPhysicalMaterial;
  macroHeartCardiacVeinMat: THREE.MeshPhysicalMaterial;
} {
  const heartRootGroup = new THREE.Group();
  heartRootGroup.name = 'MacroHeartGroup';
  heartRootGroup.userData.anatomyId = 'heart';
  heartRootGroup.position.set(
    spec.heartCenterX,
    spec.heartCenterY,
    spec.heartCenterZ,
  );

  const macroHeartPulseGroup = new THREE.Group();
  macroHeartPulseGroup.name = 'MacroHeartPulseGroup';
  macroHeartPulseGroup.userData.anatomyId = 'heart';
  macroHeartPulseGroup.userData.isDynamic = true;
  // Natural anatomical cardiac axis tilt: apex points downward, forward (+Z), and to anatomical left (+X)
  macroHeartPulseGroup.rotation.z = 0.2;
  macroHeartPulseGroup.rotation.x = 0.06;
  macroHeartPulseGroup.rotation.y = -0.05;
  heartRootGroup.add(macroHeartPulseGroup);

  const s = spec.thoraxVesselScale * spec.heartScale;

  // Distinct PBR roughness/hue contrast across myocardium, right atrium, and glowing epicardial coronaries
  const macroHeartMat = new THREE.MeshPhysicalMaterial({
    color: HEART_MYO_BASE_COLOR.clone(),
    emissive: HEART_MYO_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.84,
    roughness: 0.34,
    metalness: 0.05,
    clearcoat: 0.78,
    clearcoatRoughness: 0.24,
    sheen: 0.52,
    sheenRoughness: 0.38,
    sheenColor: new THREE.Color('#fda4af'),
    transparent: true,
    opacity: 0.98,
    depthWrite: true,
  });
  macroHeartMat.userData = { lodBaseOpacity: 0.98, lodSolidDepthWrite: true };

  const macroHeartAtriaRightMat = new THREE.MeshPhysicalMaterial({
    color: HEART_RA_BASE_COLOR.clone(),
    emissive: HEART_RA_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.68,
    roughness: 0.42,
    metalness: 0.06,
    clearcoat: 0.65,
    clearcoatRoughness: 0.28,
    sheen: 0.48,
    sheenRoughness: 0.4,
    sheenColor: new THREE.Color('#c4b5fd'),
    transparent: true,
    opacity: 0.98,
    depthWrite: true,
  });
  macroHeartAtriaRightMat.userData = { lodBaseOpacity: 0.98, lodSolidDepthWrite: true };

  const macroHeartCoronaryMat = new THREE.MeshPhysicalMaterial({
    color: CORONARY_BASE_COLOR.clone(),
    emissive: CORONARY_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 1.18,
    roughness: 0.16,
    metalness: 0.1,
    clearcoat: 0.95,
    clearcoatRoughness: 0.12,
    transparent: true,
    opacity: 0.99,
    depthWrite: true,
  });
  macroHeartCoronaryMat.userData = { lodBaseOpacity: 0.99, lodSolidDepthWrite: true };
  attachArterialPulseWaveShader(macroHeartCoronaryMat, pulseUniforms);

  const macroHeartCardiacVeinMat = createVenousMaterial(0.96);

  // 1) Primary Sculpted Biventricular Myocardium (distinct LV muscular cone, apex shear & anterior interventricular sulcus)
  const ventricleProfile = [
    new THREE.Vector2(0.0, -0.068 * s),
    new THREE.Vector2(0.014 * s, -0.064 * s),
    new THREE.Vector2(0.03 * s, -0.05 * s),
    new THREE.Vector2(0.044 * s, -0.026 * s),
    new THREE.Vector2(0.053 * s, 0.002 * s),
    new THREE.Vector2(0.052 * s, 0.026 * s),
    new THREE.Vector2(0.044 * s, 0.043 * s),
    new THREE.Vector2(0.028 * s, 0.052 * s),
    new THREE.Vector2(0.0, 0.054 * s),
  ];
  const myocardiumGeo = new THREE.LatheGeometry(
    ventricleProfile,
    preset.heartLatheSegs,
  );
  myocardiumGeo.scale(1.06, 1.0, 0.85);

  const posAttr = myocardiumGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i += 1) {
    let x = posAttr.getX(i);
    let y = posAttr.getY(i);
    let z = posAttr.getZ(i);

    // Taper & shear ventricular apex smoothly downward, forward (+Z), and to anatomical left (+X)
    const apexDrop = Math.max(0, 0.028 * s - y);
    x += apexDrop * 0.28;
    z += apexDrop * 0.12;

    // Fuller muscular Left Ventricle lateral wall (+X) vs flatter diaphragmatic underside
    if (x > 0) {
      x *= 1.07;
    }
    if (y < -0.032 * s && z < 0) {
      z *= 0.82;
    }

    // Carve subtle Anterior Interventricular Sulcus (diagonal groove separating RV and LV)
    if (z > 0.005 * s && y < 0.036 * s) {
      const sulcusCenterX = -0.002 * s + Math.max(0, 0.03 * s - y) * 0.34;
      const groove = gaussian(x, sulcusCenterX, 0.011 * s);
      const frontWeight = clamp01((z - 0.005 * s) / (0.04 * s));
      z -= groove * frontWeight * 0.0062 * s;
    }

    // Subtle coronary atrioventricular sulcus indentation near cardiac base
    const avGroove = gaussian(y, 0.026 * s, 0.009 * s);
    x *= 1 - avGroove * 0.045;
    z *= 1 - avGroove * 0.045;

    posAttr.setXYZ(i, x, y, z);
  }
  posAttr.needsUpdate = true;
  myocardiumGeo.computeVertexNormals();

  // 2) Right Ventricular Anterior Bulge & Conus Arteriosus (Infundibulum leading cleanly to Pulmonary Trunk)
  const rvConusGeo = createTaperedVesselTube(
    [
      new THREE.Vector3(-0.02 * s, -0.004 * s, 0.024 * s),
      new THREE.Vector3(-0.018 * s, 0.022 * s, 0.028 * s),
      new THREE.Vector3(-0.012 * s, 0.046 * s, 0.022 * s),
    ],
    Math.max(8, Math.floor(preset.branchTubularSegs * 0.7)),
    0.022 * s,
    0.0108 * s,
    preset.trunkRadialSegs,
  );

  // 3) Left Atrium (posterior-superior anatomical left) + Left Auricle Appendage
  const leftAtriumGeo = new THREE.SphereGeometry(
    0.027 * s,
    preset.heartSphereSegs,
    preset.heartSphereSegs,
  );
  leftAtriumGeo.scale(1.12, 0.94, 0.88);
  leftAtriumGeo.translate(0.022 * s, 0.032 * s, -0.014 * s);

  const leftAuricleGeo = createTaperedVesselTube(
    [
      new THREE.Vector3(0.026 * s, 0.036 * s, -0.002 * s),
      new THREE.Vector3(0.038 * s, 0.036 * s, 0.014 * s),
      new THREE.Vector3(0.028 * s, 0.03 * s, 0.026 * s),
    ],
    Math.max(6, preset.twigTubularSegs),
    0.0115 * s,
    0.0055 * s,
    preset.branchRadialSegs,
  );

  // 4) Aortic Root Collar (Sinuses of Valsalva) emerging centrally at base
  const aorticRootGeo = createTaperedVesselTube(
    [
      new THREE.Vector3(0.004 * s, 0.016 * s, 0.006 * s),
      new THREE.Vector3(0.001 * s, 0.036 * s, 0.009 * s),
      new THREE.Vector3(-0.002 * s, 0.052 * s, 0.008 * s),
    ],
    Math.max(6, preset.twigTubularSegs),
    0.0145 * s,
    0.0112 * s,
    preset.trunkRadialSegs,
  );

  const mergedMyocardiumGeo = mergeVesselGeometries([
    myocardiumGeo,
    rvConusGeo,
    leftAtriumGeo,
    leftAuricleGeo,
    aorticRootGeo,
  ]);
  if (mergedMyocardiumGeo) {
    const myocardiumMesh = new THREE.Mesh(mergedMyocardiumGeo, macroHeartMat);
    myocardiumMesh.name = 'MacroHeartMyocardium';
    myocardiumMesh.userData.anatomyId = 'heart';
    myocardiumMesh.renderOrder = 2;
    macroHeartPulseGroup.add(myocardiumMesh);
  }

  // 5) Right Atrium & Sculpted Right Auricle (anatomical right-superior base, venous-tinted muscular wall)
  const rightAtriumGeo = new THREE.SphereGeometry(
    0.028 * s,
    preset.heartSphereSegs,
    preset.heartSphereSegs,
  );
  rightAtriumGeo.scale(1.04, 1.08, 0.9);
  rightAtriumGeo.translate(-0.032 * s, 0.026 * s, 0.002 * s);

  const rightAuricleGeo = createTaperedVesselTube(
    [
      new THREE.Vector3(-0.032 * s, 0.034 * s, 0.012 * s),
      new THREE.Vector3(-0.024 * s, 0.04 * s, 0.028 * s),
      new THREE.Vector3(-0.01 * s, 0.036 * s, 0.03 * s),
    ],
    Math.max(6, preset.twigTubularSegs),
    0.0135 * s,
    0.006 * s,
    preset.branchRadialSegs,
  );

  const mergedRightAtriumGeo = mergeVesselGeometries([
    rightAtriumGeo,
    rightAuricleGeo,
  ]);
  if (mergedRightAtriumGeo) {
    const rightAtriumMesh = new THREE.Mesh(
      mergedRightAtriumGeo,
      macroHeartAtriaRightMat,
    );
    rightAtriumMesh.name = 'MacroHeartRightAtrium';
    rightAtriumMesh.userData.anatomyId = 'heart';
    rightAtriumMesh.renderOrder = 2;
    macroHeartPulseGroup.add(rightAtriumMesh);
  }

  // 6) Glowing Epicardial Coronary Artery Tree wrapping the myocardium surface
  const coronaryGeos: THREE.BufferGeometry[] = [];

  // Left Main -> Left Anterior Descending (LAD) running down the anterior interventricular sulcus to apex
  coronaryGeos.push(
    createTaperedVesselTube(
      [
        new THREE.Vector3(0.004 * s, 0.034 * s, 0.03 * s),
        new THREE.Vector3(0.004 * s, 0.016 * s, 0.044 * s),
        new THREE.Vector3(0.011 * s, -0.01 * s, 0.045 * s),
        new THREE.Vector3(0.02 * s, -0.036 * s, 0.036 * s),
        new THREE.Vector3(0.028 * s, -0.058 * s, 0.02 * s),
      ],
      preset.branchTubularSegs,
      0.003 * s,
      0.0011 * s,
      preset.twigRadialSegs,
    ),
  );
  // LAD Diagonal Branch 1 (D1) & Diagonal Branch 2 (D2) fanning across anterior LV
  coronaryGeos.push(
    createTaperedVesselTube(
      [
        new THREE.Vector3(0.006 * s, 0.012 * s, 0.044 * s),
        new THREE.Vector3(0.026 * s, -0.002 * s, 0.044 * s),
        new THREE.Vector3(0.044 * s, -0.02 * s, 0.031 * s),
      ],
      preset.twigTubularSegs,
      0.002 * s,
      0.0009 * s,
      preset.twigRadialSegs,
    ),
    createTaperedVesselTube(
      [
        new THREE.Vector3(0.013 * s, -0.015 * s, 0.044 * s),
        new THREE.Vector3(0.031 * s, -0.028 * s, 0.036 * s),
        new THREE.Vector3(0.042 * s, -0.042 * s, 0.022 * s),
      ],
      preset.twigTubularSegs,
      0.0017 * s,
      0.0008 * s,
      preset.twigRadialSegs,
    ),
  );
  // Left Circumflex Artery (LCx) wrapping around the left AV sulcus + Obtuse Marginal twig
  coronaryGeos.push(
    createTaperedVesselTube(
      [
        new THREE.Vector3(0.006 * s, 0.032 * s, 0.028 * s),
        new THREE.Vector3(0.034 * s, 0.022 * s, 0.034 * s),
        new THREE.Vector3(0.054 * s, 0.006 * s, 0.012 * s),
        new THREE.Vector3(0.048 * s, -0.006 * s, -0.024 * s),
      ],
      preset.branchTubularSegs,
      0.0025 * s,
      0.0011 * s,
      preset.twigRadialSegs,
    ),
    createTaperedVesselTube(
      [
        new THREE.Vector3(0.048 * s, 0.012 * s, 0.024 * s),
        new THREE.Vector3(0.056 * s, -0.014 * s, 0.014 * s),
        new THREE.Vector3(0.048 * s, -0.038 * s, 0.004 * s),
      ],
      preset.twigTubularSegs,
      0.0018 * s,
      0.0008 * s,
      preset.twigRadialSegs,
    ),
  );
  // Right Coronary Artery (RCA) curving around right AV groove + Right Acute Marginal branch
  coronaryGeos.push(
    createTaperedVesselTube(
      [
        new THREE.Vector3(-0.01 * s, 0.028 * s, 0.034 * s),
        new THREE.Vector3(-0.034 * s, 0.014 * s, 0.035 * s),
        new THREE.Vector3(-0.048 * s, -0.006 * s, 0.018 * s),
        new THREE.Vector3(-0.038 * s, -0.026 * s, -0.016 * s),
        new THREE.Vector3(-0.01 * s, -0.044 * s, -0.028 * s),
      ],
      preset.branchTubularSegs,
      0.0027 * s,
      0.0011 * s,
      preset.twigRadialSegs,
    ),
    createTaperedVesselTube(
      [
        new THREE.Vector3(-0.044 * s, 0.002 * s, 0.026 * s),
        new THREE.Vector3(-0.034 * s, -0.022 * s, 0.034 * s),
        new THREE.Vector3(-0.012 * s, -0.04 * s, 0.034 * s),
      ],
      preset.twigTubularSegs,
      0.0019 * s,
      0.0008 * s,
      preset.twigRadialSegs,
    ),
  );

  const mergedCoronaryGeo = mergeVesselGeometries(coronaryGeos);
  if (mergedCoronaryGeo) {
    const coronaryMesh = new THREE.Mesh(mergedCoronaryGeo, macroHeartCoronaryMat);
    coronaryMesh.name = 'MacroHeartCoronaryArteries';
    coronaryMesh.userData.anatomyId = 'heart';
    coronaryMesh.renderOrder = 3;
    macroHeartPulseGroup.add(coronaryMesh);
  }

  // Great Cardiac Vein hugging parallel to the LAD on the epicardium
  const cardiacVeinGeo = mergeVesselGeometries([
    createTaperedVesselTube(
      [
        new THREE.Vector3(0.024 * s, -0.052 * s, 0.024 * s),
        new THREE.Vector3(0.015 * s, -0.02 * s, 0.043 * s),
        new THREE.Vector3(0.009 * s, 0.012 * s, 0.045 * s),
        new THREE.Vector3(0.032 * s, 0.024 * s, 0.032 * s),
        new THREE.Vector3(0.051 * s, 0.012 * s, 0.002 * s),
      ],
      preset.branchTubularSegs,
      0.001 * s,
      0.0022 * s,
      preset.twigRadialSegs,
    ),
  ]);
  if (cardiacVeinGeo) {
    const cardiacVeinMesh = new THREE.Mesh(
      cardiacVeinGeo,
      macroHeartCardiacVeinMat,
    );
    cardiacVeinMesh.name = 'MacroHeartGreatCardiacVein';
    cardiacVeinMesh.userData.anatomyId = 'heart';
    cardiacVeinMesh.renderOrder = 3;
    macroHeartPulseGroup.add(cardiacVeinMesh);
  }

  return {
    heartRootGroup,
    macroHeartPulseGroup,
    macroHeartMat,
    macroHeartAtriaRightMat,
    macroHeartCoronaryMat,
    macroHeartCardiacVeinMat,
  };
}

/**
 * 2. AORTIC ARCH & 3 GREAT UPPER BRANCHES ('aortic_arch'):
 * Seamlessly anchored into the heart's aortic root, sweeping cleanly up and over
 * the top-left of the heart with its 3 classic upper trunks:
 * (1) Brachiocephalic Trunk, (2) Left Common Carotid origin, (3) Left Subclavian origin.
 */
function buildAorticArchGroup(
  preset: VascularQualityPreset,
  spec: VascularSexSpec,
  anchors: GreatVesselAnchors,
  aorticArchMat: THREE.MeshPhysicalMaterial,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'AorticArchGroup';
  group.userData.anatomyId = 'aortic_arch';

  const s = spec.thoraxVesselScale;
  const geos: THREE.BufferGeometry[] = [];

  // Ascending Aorta -> Smooth Aortic Arch -> Proximal Descending Thoracic Aorta junction
  geos.push(
    createTaperedVesselTube(
      [
        anchors.aorticRoot,
        new THREE.Vector3(
          spec.heartCenterX - 0.012 * s,
          spec.heartCenterY + 0.068 * s,
          spec.heartCenterZ + 0.005 * s,
        ),
        anchors.archProximal,
        anchors.archCrest,
        anchors.archDistal,
        new THREE.Vector3(0.016 * s, spec.archTopY - 0.036, spec.spineFrontZ - 0.003),
      ],
      preset.trunkTubularSegs,
      0.0122 * s,
      0.0102 * s,
      preset.trunkRadialSegs,
    ),
  );

  // Branch 1: Brachiocephalic Trunk (Innominate) ascending obliquely right & up
  geos.push(
    createTaperedVesselTube(
      [
        anchors.archProximal.clone().add(new THREE.Vector3(0.001, 0.002, 0)),
        new THREE.Vector3(-0.007 * s, spec.archTopY + 0.014, 0.014),
        anchors.brachiocephalicBifurcation,
      ],
      preset.branchTubularSegs,
      0.0066 * s,
      0.0058 * s,
      preset.branchRadialSegs,
    ),
  );

  // Branch 2: Left Common Carotid root stub springing from arch crest
  geos.push(
    createTaperedVesselTube(
      [
        anchors.leftCarotidOrigin,
        new THREE.Vector3(
          lerp(anchors.leftCarotidOrigin.x, spec.carotidX, 0.6),
          spec.archTopY + 0.024,
          0.006,
        ),
        new THREE.Vector3(spec.carotidX, spec.archTopY + 0.044, 0.006),
      ],
      preset.branchTubularSegs,
      0.005 * s,
      0.0044 * s,
      preset.branchRadialSegs,
    ),
  );

  // Branch 3: Left Subclavian root curving smoothly upward toward thoracic outlet
  geos.push(
    createTaperedVesselTube(
      [
        anchors.leftSubclavianOrigin,
        new THREE.Vector3(0.028 * s, spec.archTopY + 0.018, -0.001),
        new THREE.Vector3(0.044 * s, spec.archTopY + 0.03, 0.002),
      ],
      preset.branchTubularSegs,
      0.0054 * s,
      0.0048 * s,
      preset.branchRadialSegs,
    ),
  );

  const mergedGeo = mergeVesselGeometries(geos);
  if (mergedGeo) {
    const mesh = new THREE.Mesh(mergedGeo, aorticArchMat);
    mesh.name = 'AorticArchMesh';
    mesh.renderOrder = 1;
    group.add(mesh);
  }

  return group;
}

/**
 * 3. DESCENDING AORTA, ABDOMINAL VISCERAL BRANCHES, INTERCOSTALS & PULMONARY BEDS:
 * - Descending Thoracic & Abdominal Aorta tapering organically to L4 bifurcation
 * - Celiac Trunk -> Common/Proper Hepatic (liver), Left Gastric (stomach), Tortuous Splenic (spleen)
 * - Superior & Inferior Mesenteric Arteries with delicate curved intestinal arcades
 * - Asymmetric Left & Right Renal Arteries (right slightly lower than left) + segmental hilar twigs
 * - Gonadal slender vessels & curved bilateral Intercostal + Internal Thoracic arcs along ribcage
 * - Bilateral Pulmonary Arteries (deoxygenated blue, anchored to RV conus) & Pulmonary Veins
 *   (oxygenated scarlet, anchored to Left Atrium) fanning out to trace both lung silhouettes.
 */
function buildAortaPulmonaryVisceralGroup(
  preset: VascularQualityPreset,
  spec: VascularSexSpec,
  anchors: GreatVesselAnchors,
  arteryMat: THREE.MeshPhysicalMaterial,
  veinMat: THREE.MeshPhysicalMaterial,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'AortaArteriesGroup';
  group.userData.anatomyId = 'aorta_arteries';

  const s = spec.thoraxVesselScale;
  const arterialGeos: THREE.BufferGeometry[] = [];
  const pulmArteryGeos: THREE.BufferGeometry[] = []; // Deoxygenated blue pulmonary arteries

  // ---- A. DESCENDING THORACIC & ABDOMINAL AORTA (smoothly tapering trunk) ----
  const aortaTop = new THREE.Vector3(
    0.016 * s,
    spec.archTopY - 0.034,
    spec.spineFrontZ - 0.003,
  );
  const aortaBif = new THREE.Vector3(
    0.003 * s,
    spec.bifurcationY,
    spec.spineFrontZ + 0.009,
  );
  arterialGeos.push(
    createTaperedVesselTube(
      [
        aortaTop,
        new THREE.Vector3(0.014 * s, spec.chestMidY + 0.03, spec.spineFrontZ - 0.004),
        new THREE.Vector3(0.011 * s, spec.chestMidY - 0.04, spec.spineFrontZ - 0.001),
        new THREE.Vector3(0.008 * s, spec.abTopY, spec.spineFrontZ + 0.003),
        new THREE.Vector3(0.006 * s, spec.leftRenalY, spec.spineFrontZ + 0.006),
        new THREE.Vector3(0.004 * s, lerp(spec.rightRenalY, spec.bifurcationY, 0.52), spec.spineFrontZ + 0.008),
        aortaBif,
      ],
      preset.trunkTubularSegs,
      0.0102 * s,
      0.0074 * s,
      preset.trunkRadialSegs,
    ),
  );

  // ---- B. CELIAC TRUNK (Hepatic -> Liver, Gastric -> Stomach, Tortuous Splenic -> Spleen) ----
  const celiacOrigin = new THREE.Vector3(
    0.007 * s,
    spec.abTopY - 0.012,
    spec.spineFrontZ + 0.005,
  );
  const celiacTrifurc = new THREE.Vector3(
    0.004 * s,
    spec.abTopY - 0.022,
    spec.spineFrontZ + 0.024,
  );
  arterialGeos.push(
    createTaperedVesselTube(
      [celiacOrigin, celiacTrifurc],
      preset.twigTubularSegs,
      0.0048 * s,
      0.0042 * s,
      preset.branchRadialSegs,
    ),
  );

  // 1) Common & Proper Hepatic Artery curving right into the Liver + Right/Left lobar branches
  const hepaticHilum = new THREE.Vector3(
    spec.liverCenterX * 0.72,
    spec.liverCenterY - 0.012,
    spec.liverCenterZ + 0.002,
  );
  arterialGeos.push(
    createTaperedVesselTube(
      [
        celiacTrifurc,
        new THREE.Vector3(-0.014 * s, spec.abTopY - 0.032, spec.spineFrontZ + 0.034),
        hepaticHilum,
        new THREE.Vector3(spec.liverCenterX - 0.022 * s, spec.liverCenterY + 0.016, spec.liverCenterZ + 0.006),
      ],
      preset.branchTubularSegs,
      0.0036 * s,
      0.0014 * s,
      preset.branchRadialSegs,
    ),
    // Left hepatic & gastroduodenal twigs
    createTaperedVesselTube(
      [
        hepaticHilum,
        new THREE.Vector3(spec.liverCenterX * 0.32, spec.liverCenterY + 0.024, spec.liverCenterZ + 0.012),
      ],
      preset.twigTubularSegs,
      0.0022 * s,
      0.001 * s,
      preset.twigRadialSegs,
    ),
    createTaperedVesselTube(
      [
        hepaticHilum,
        new THREE.Vector3(spec.liverCenterX - 0.034 * s, spec.liverCenterY - 0.014, spec.liverCenterZ + 0.014),
      ],
      preset.twigTubularSegs,
      0.0022 * s,
      0.0009 * s,
      preset.twigRadialSegs,
    ),
  );

  // 2) Left Gastric Artery arching superiorly along lesser curvature of the Stomach
  arterialGeos.push(
    createTaperedVesselTube(
      [
        celiacTrifurc,
        new THREE.Vector3(spec.stomachCenterX * 0.45, spec.stomachCenterY + 0.032, spec.stomachCenterZ + 0.008),
        new THREE.Vector3(spec.stomachCenterX * 0.85, spec.stomachCenterY + 0.016, spec.stomachCenterZ + 0.014),
        new THREE.Vector3(spec.stomachCenterX * 0.65, spec.stomachCenterY - 0.02, spec.stomachCenterZ + 0.018),
      ],
      preset.branchTubularSegs,
      0.0026 * s,
      0.0011 * s,
      preset.twigRadialSegs,
    ),
  );

  // 3) Splenic Artery (anatomically sinuous/tortuous path behind stomach to the Spleen + short gastric twigs)
  const splenicHilum = new THREE.Vector3(spec.spleenX, spec.spleenY, spec.spleenZ);
  arterialGeos.push(
    createTaperedVesselTube(
      [
        celiacTrifurc,
        new THREE.Vector3(0.026 * s, spec.abTopY - 0.034, spec.spineFrontZ + 0.02),
        new THREE.Vector3(0.048 * s, spec.abTopY - 0.02, spec.spineFrontZ + 0.012),
        new THREE.Vector3(0.068 * s, spec.abTopY - 0.036, spec.spineFrontZ + 0.006),
        splenicHilum,
      ],
      preset.branchTubularSegs,
      0.0036 * s,
      0.0018 * s,
      preset.branchRadialSegs,
    ),
    createTaperedVesselTube(
      [
        splenicHilum,
        new THREE.Vector3(spec.spleenX + 0.012 * s, spec.spleenY + 0.018, spec.spleenZ - 0.008),
      ],
      preset.twigTubularSegs,
      0.0018 * s,
      0.0008 * s,
      preset.twigRadialSegs,
    ),
    createTaperedVesselTube(
      [
        splenicHilum,
        new THREE.Vector3(spec.spleenX + 0.01 * s, spec.spleenY - 0.022, spec.spleenZ + 0.006),
      ],
      preset.twigTubularSegs,
      0.0018 * s,
      0.0008 * s,
      preset.twigRadialSegs,
    ),
  );

  // ---- C. SUPERIOR & INFERIOR MESENTERIC INTESTINAL ARCADES ----
  const smaOrigin = new THREE.Vector3(
    0.006 * s,
    spec.leftRenalY + 0.016,
    spec.spineFrontZ + 0.007,
  );
  const smaMid = new THREE.Vector3(
    0.002 * s,
    spec.abdomenMidY + 0.026,
    spec.spineFrontZ + 0.036,
  );
  const smaDistal = new THREE.Vector3(
    -0.018 * s,
    spec.bifurcationY - 0.018,
    spec.spineFrontZ + 0.04,
  );
  // Main SMA curving gently rightward toward ileocecal region
  arterialGeos.push(
    createTaperedVesselTube(
      [smaOrigin, smaMid, smaDistal],
      preset.branchTubularSegs,
      0.004 * s,
      0.0016 * s,
      preset.branchRadialSegs,
    ),
  );

  // Delicate fan-like Jejunal, Ileal & Colic intestinal arcades radiating from SMA
  const smaArcadeSpecs: Array<{
    t: number;
    dx: number;
    dy: number;
    dz: number;
    archCurveX: number;
  }> = [
    { t: 0.25, dx: 0.044, dy: 0.01, dz: 0.012, archCurveX: 0.028 },
    { t: 0.45, dx: 0.052, dy: -0.012, dz: 0.014, archCurveX: 0.034 },
    { t: 0.68, dx: 0.04, dy: -0.032, dz: 0.012, archCurveX: 0.024 },
    { t: 0.35, dx: -0.048, dy: 0.016, dz: 0.008, archCurveX: -0.03 },
    { t: 0.62, dx: -0.052, dy: -0.018, dz: 0.008, archCurveX: -0.034 },
  ];
  for (let i = 0; i < smaArcadeSpecs.length; i += 1) {
    const a = smaArcadeSpecs[i];
    const start = new THREE.Vector3().lerpVectors(smaOrigin, smaDistal, a.t);
    start.z = lerp(smaMid.z, smaDistal.z, a.t);
    const mid = new THREE.Vector3(
      start.x + a.archCurveX * s,
      start.y + a.dy * 0.55,
      start.z + a.dz * 0.75,
    );
    const end = new THREE.Vector3(
      start.x + a.dx * s,
      start.y + a.dy,
      start.z + a.dz * 0.4,
    );
    arterialGeos.push(
      createTaperedVesselTube(
        [start, mid, end],
        preset.twigTubularSegs,
        0.002 * s,
        0.0009 * s,
        preset.twigRadialSegs,
      ),
    );
  }

  // Secondary marginal intestinal arcade loop connecting jejunal/ileal tips on high/medium
  if (preset.includeFineTwigs) {
    arterialGeos.push(
      createTaperedVesselTube(
        [
          new THREE.Vector3(0.046 * s, spec.abdomenMidY + 0.032, spec.spineFrontZ + 0.044),
          new THREE.Vector3(0.054 * s, spec.abdomenMidY + 0.002, spec.spineFrontZ + 0.046),
          new THREE.Vector3(0.038 * s, spec.bifurcationY - 0.024, spec.spineFrontZ + 0.044),
        ],
        preset.branchTubularSegs,
        0.0012 * s,
        0.001 * s,
        preset.twigRadialSegs,
      ),
      createTaperedVesselTube(
        [
          new THREE.Vector3(-0.046 * s, spec.abdomenMidY + 0.03, spec.spineFrontZ + 0.04),
          new THREE.Vector3(-0.056 * s, spec.abdomenMidY - 0.012, spec.spineFrontZ + 0.042),
          new THREE.Vector3(-0.032 * s, spec.bifurcationY - 0.032, spec.spineFrontZ + 0.042),
        ],
        preset.branchTubularSegs,
        0.0012 * s,
        0.001 * s,
        preset.twigRadialSegs,
      ),
    );
  }

  // Inferior Mesenteric Artery (IMA) curving toward descending & sigmoid colon on anatomical left (+X)
  const imaOrigin = new THREE.Vector3(
    0.005 * s,
    lerp(spec.rightRenalY, spec.bifurcationY, 0.56),
    spec.spineFrontZ + 0.01,
  );
  const imaSplit = new THREE.Vector3(
    0.024 * s,
    spec.bifurcationY - 0.016,
    spec.spineFrontZ + 0.03,
  );
  arterialGeos.push(
    createTaperedVesselTube(
      [
        imaOrigin,
        imaSplit,
        new THREE.Vector3(0.044 * s, spec.bifurcationY - 0.044, spec.spineFrontZ + 0.026),
      ],
      preset.branchTubularSegs,
      0.0028 * s,
      0.0011 * s,
      preset.twigRadialSegs,
    ),
    createTaperedVesselTube(
      [
        imaSplit,
        new THREE.Vector3(0.052 * s, spec.bifurcationY + 0.016, spec.spineFrontZ + 0.022),
      ],
      preset.twigTubularSegs,
      0.0018 * s,
      0.0009 * s,
      preset.twigRadialSegs,
    ),
    createTaperedVesselTube(
      [
        imaSplit,
        new THREE.Vector3(0.01 * s, spec.bifurcationY - 0.068, spec.spineFrontZ + 0.018),
      ],
      preset.twigTubularSegs,
      0.0018 * s,
      0.0009 * s,
      preset.twigRadialSegs,
    ),
  );

  // ---- D. ASYMMETRIC BILATERAL RENAL ARTERIES (Right slightly lower than Left) + Hilar Twigs ----
  for (const side of [-1, 1] as const) {
    const renalY = side < 0 ? spec.rightRenalY : spec.leftRenalY;
    const hilum = new THREE.Vector3(
      side * spec.kidneyHilumX,
      renalY - 0.004,
      spec.spineFrontZ - 0.006,
    );
    arterialGeos.push(
      createTaperedVesselTube(
        [
          new THREE.Vector3(0.006 * s, renalY + 0.003, spec.spineFrontZ + 0.006),
          new THREE.Vector3(side * spec.kidneyHilumX * 0.52, renalY, spec.spineFrontZ + 0.001),
          hilum,
        ],
        preset.branchTubularSegs,
        0.0044 * s,
        0.0028 * s,
        preset.branchRadialSegs,
      ),
      // Upper & lower renal segmental hilar twigs
      createTaperedVesselTube(
        [
          hilum,
          new THREE.Vector3(side * (spec.kidneyHilumX + 0.016 * s), renalY + 0.014, spec.spineFrontZ - 0.01),
        ],
        preset.twigTubularSegs,
        0.0022 * s,
        0.0009 * s,
        preset.twigRadialSegs,
      ),
      createTaperedVesselTube(
        [
          hilum,
          new THREE.Vector3(side * (spec.kidneyHilumX + 0.017 * s), renalY - 0.018, spec.spineFrontZ - 0.01),
        ],
        preset.twigTubularSegs,
        0.0022 * s,
        0.0009 * s,
        preset.twigRadialSegs,
      ),
    );

    // Slender Gonadal Artery descending retroperitoneally toward pelvis
    if (preset.includeFineTwigs) {
      arterialGeos.push(
        createTaperedVesselTube(
          [
            new THREE.Vector3(0.005 * s, renalY - 0.022, spec.spineFrontZ + 0.009),
            new THREE.Vector3(side * 0.024 * s, spec.bifurcationY + 0.01, spec.spineFrontZ + 0.014),
            new THREE.Vector3(side * spec.pelvicInletHalfW * 0.72, spec.hipSocketY + 0.005, 0.016),
          ],
          preset.branchTubularSegs,
          0.0016 * s,
          0.0008 * s,
          preset.twigRadialSegs,
        ),
      );
    }
  }

  // ---- E. CURVED INTERCOSTAL ARTERIAL ARCS & INTERNAL THORACIC ARTERIES ALONG RIBCAGE ----
  for (let i = 0; i < preset.intercostalPairs; i += 1) {
    const frac = (i + 0.5) / preset.intercostalPairs;
    const yPost = lerp(spec.ribTopY - 0.022, spec.ribBottomY + 0.012, frac);
    const yAnt = yPost - 0.024;
    const widthProfile = Math.sin(frac * Math.PI * 0.85 + 0.2);
    const halfW = spec.ribMaxHalfWidth * (0.76 + 0.24 * widthProfile);
    const frontZ = spec.ribFrontMaxZ * (0.74 + 0.26 * widthProfile);

    for (const side of [-1, 1] as const) {
      arterialGeos.push(
        createTaperedVesselTube(
          [
            new THREE.Vector3(0.011 * s, yPost, spec.spineFrontZ - 0.002),
            new THREE.Vector3(side * halfW * 0.62, yPost - 0.005, spec.spineFrontZ - 0.014),
            new THREE.Vector3(side * halfW * 0.96, lerp(yPost, yAnt, 0.52), 0.012),
            new THREE.Vector3(side * halfW * 0.56, yAnt, frontZ * 0.88),
          ],
          preset.branchTubularSegs,
          0.0018 * s,
          0.0008 * s,
          preset.twigRadialSegs,
        ),
      );
    }
  }

  // Bilateral Internal Thoracic (Mammary) Arteries descending behind anterior ribcage
  if (preset.includeFineTwigs) {
    for (const side of [-1, 1] as const) {
      arterialGeos.push(
        createTaperedVesselTube(
          [
            new THREE.Vector3(side * 0.044 * s, spec.archTopY + 0.028, 0.012),
            new THREE.Vector3(side * 0.036 * s, spec.chestMidY + 0.07, spec.ribFrontMaxZ * 0.82),
            new THREE.Vector3(side * 0.034 * s, spec.chestMidY - 0.04, spec.ribFrontMaxZ * 0.86),
            new THREE.Vector3(side * 0.032 * s, spec.ribBottomY - 0.01, spec.ribFrontMaxZ * 0.72),
          ],
          preset.branchTubularSegs,
          0.0022 * s,
          0.001 * s,
          preset.twigRadialSegs,
        ),
      );
    }
  }

  // ---- F. PULMONARY TRUNK & BILATERAL PULMONARY BEDS (Tracing Both Lung Silhouettes!) ----
  // 1) Pulmonary Trunk rising anteriorly from RV conus under aortic arch & splitting into R/L Pulmonary Arteries
  pulmArteryGeos.push(
    createTaperedVesselTube(
      [
        anchors.pulmRoot,
        new THREE.Vector3(
          spec.heartCenterX - 0.012 * s,
          spec.heartCenterY + 0.052 * s,
          spec.heartCenterZ + 0.014 * s,
        ),
        anchors.pulmBifurcation,
      ],
      preset.branchTubularSegs,
      0.0108 * s,
      0.0096 * s,
      preset.trunkRadialSegs,
    ),
  );

  // Build dense, graceful multi-lobe Pulmonary Arterial (blue) & Pulmonary Venous (red) arborizations inside both lungs
  const cy = spec.lungCenterY;
  const cz = spec.lungCenterZ;
  const rx = spec.lungMedialX;
  const lw = spec.lungLateralWidth;
  const hh = spec.lungHalfHeight;
  const dz = spec.lungDepthZ;

  for (const side of [-1, 1] as const) {
    const isRightLung = side < 0;
    const hilumX = side * (rx * 0.84);
    const hilumY = cy + hh * 0.24;
    const hilumZ = cz - 0.004;
    const hilumPos = new THREE.Vector3(hilumX, hilumY, hilumZ);

    // Main Right / Left Pulmonary Artery trunk from bifurcation to lung hilum
    pulmArteryGeos.push(
      createTaperedVesselTube(
        [
          anchors.pulmBifurcation,
          new THREE.Vector3(side * rx * 0.42, hilumY + 0.012, hilumZ - 0.002),
          hilumPos,
        ],
        preset.branchTubularSegs,
        0.0074 * s,
        0.0056 * s,
        preset.branchRadialSegs,
      ),
    );

    // Superior & Inferior Pulmonary Veins (oxygenated scarlet!) returning from lung hilum directly into posterior Left Atrium
    const pvSupHilum = new THREE.Vector3(hilumX, hilumY - 0.01, hilumZ + 0.008);
    const pvInfHilum = new THREE.Vector3(hilumX, hilumY - 0.032, hilumZ - 0.006);
    arterialGeos.push(
      createTaperedVesselTube(
        [
          anchors.leftAtriumPosterior,
          new THREE.Vector3(
            lerp(anchors.leftAtriumPosterior.x, pvSupHilum.x, 0.5),
            lerp(anchors.leftAtriumPosterior.y, pvSupHilum.y, 0.55),
            lerp(anchors.leftAtriumPosterior.z, pvSupHilum.z, 0.5) - 0.004,
          ),
          pvSupHilum,
        ],
        preset.branchTubularSegs,
        0.0052 * s,
        0.0042 * s,
        preset.branchRadialSegs,
      ),
      createTaperedVesselTube(
        [
          anchors.leftAtriumPosterior.clone().add(new THREE.Vector3(0, -0.01, -0.003)),
          new THREE.Vector3(
            lerp(anchors.leftAtriumPosterior.x, pvInfHilum.x, 0.5),
            lerp(anchors.leftAtriumPosterior.y - 0.01, pvInfHilum.y, 0.55),
            lerp(anchors.leftAtriumPosterior.z, pvInfHilum.z, 0.5) - 0.005,
          ),
          pvInfHilum,
        ],
        preset.branchTubularSegs,
        0.005 * s,
        0.004 * s,
        preset.branchRadialSegs,
      ),
    );

    // Lobar & Segmental Pulmonary Tree branches (Right: 3 lobes; Left: 2 lobes + lingula clearing cardiac notch)
    const lobeTips: Array<{
      mid: [number, number, number];
      tip: [number, number, number];
      subTips: Array<[number, number, number]>;
      veinOrigin: THREE.Vector3;
    }> = [
      // 1) Upper/Apical lobe fan
      {
        mid: [side * (rx + lw * 0.24), cy + hh * 0.5, cz + 0.002],
        tip: [side * (rx + lw * 0.34), cy + hh * 0.84, cz - 0.002],
        subTips: [
          [side * (rx + lw * 0.58), cy + hh * 0.64, cz + dz * 0.34],
          [side * (rx + lw * 0.54), cy + hh * 0.56, cz - dz * 0.34],
        ],
        veinOrigin: pvSupHilum,
      },
      // 2) Middle / Lingular anterior-lateral lobe fan (shifted slightly lateral on left lung to honor cardiac notch)
      {
        mid: [
          side * (rx + lw * (isRightLung ? 0.34 : 0.44)),
          cy - hh * 0.02,
          cz + dz * 0.32,
        ],
        tip: [
          side * (rx + lw * (isRightLung ? 0.72 : 0.78)),
          cy - hh * 0.18,
          cz + dz * 0.48,
        ],
        subTips: [
          [
            side * (rx + lw * (isRightLung ? 0.42 : 0.62)),
            cy - hh * 0.36,
            cz + dz * 0.46,
          ],
          [side * (rx + lw * 0.8), cy + hh * 0.14, cz + dz * 0.24],
        ],
        veinOrigin: pvSupHilum,
      },
      // 3) Lower / Basal lobe fan descending to diaphragmatic lung base
      {
        mid: [side * (rx + lw * 0.32), cy - hh * 0.28, cz - dz * 0.1],
        tip: [side * (rx + lw * 0.58), cy - hh * 0.76, cz - dz * 0.14],
        subTips: [
          [side * (rx + lw * 0.82), cy - hh * 0.58, cz + dz * 0.14],
          [side * (rx + lw * 0.26), cy - hh * 0.72, cz - dz * 0.34],
        ],
        veinOrigin: pvInfHilum,
      },
    ];

    for (let l = 0; l < lobeTips.length; l += 1) {
      const lobe = lobeTips[l];
      const midPt = new THREE.Vector3(...lobe.mid);
      const tipPt = new THREE.Vector3(...lobe.tip);

      // Lobar Pulmonary Artery (blue)
      pulmArteryGeos.push(
        createTaperedVesselTube(
          [hilumPos, midPt, tipPt],
          preset.branchTubularSegs,
          0.0044 * s,
          0.0014 * s,
          preset.branchRadialSegs,
        ),
      );

      // Paired Lobar Pulmonary Vein (scarlet, offset slightly inferior/anterior for crisp 3D intertwining)
      const veinMid = midPt.clone().add(new THREE.Vector3(0, -0.007, 0.006));
      const veinTip = tipPt.clone().add(new THREE.Vector3(0, -0.008, 0.007));
      arterialGeos.push(
        createTaperedVesselTube(
          [lobe.veinOrigin, veinMid, veinTip],
          preset.branchTubularSegs,
          0.0036 * s,
          0.0012 * s,
          preset.twigRadialSegs,
        ),
      );

      // Tertiary Segmental Pulmonary Twigs fanning to the lung contour
      for (let st = 0; st < lobe.subTips.length; st += 1) {
        const subPt = new THREE.Vector3(...lobe.subTips[st]);
        pulmArteryGeos.push(
          createTaperedVesselTube(
            [midPt, subPt],
            preset.twigTubularSegs,
            0.0024 * s,
            0.0008 * s,
            preset.twigRadialSegs,
          ),
        );
        if (preset.includeFineTwigs) {
          arterialGeos.push(
            createTaperedVesselTube(
              [veinMid, subPt.clone().add(new THREE.Vector3(0, -0.006, 0.005))],
              preset.twigTubularSegs,
              0.0019 * s,
              0.0007 * s,
              preset.twigRadialSegs,
            ),
          );
        }
      }
    }
  }

  const mergedArteryGeo = mergeVesselGeometries(arterialGeos);
  if (mergedArteryGeo) {
    const arteryMesh = new THREE.Mesh(mergedArteryGeo, arteryMat);
    arteryMesh.name = 'AortaVisceralPulmonaryVeinsMesh';
    arteryMesh.renderOrder = 1;
    group.add(arteryMesh);
  }

  const mergedPulmArteryGeo = mergeVesselGeometries(pulmArteryGeos);
  if (mergedPulmArteryGeo) {
    const pulmMesh = new THREE.Mesh(mergedPulmArteryGeo, veinMat);
    pulmMesh.name = 'PulmonaryArteriesBedMesh';
    pulmMesh.renderOrder = 1;
    group.add(pulmMesh);
  }

  return group;
}

/**
 * 4. SYSTEMIC VENOUS TREE ('vena_cava_veins'):
 * - Superior Vena Cava (SVC) anchored directly into Right Atrium + Left/Right Brachiocephalic Veins
 * - Azygos Vein arching posteriorly over right lung root + posterior Intercostal venous arcs
 * - Inferior Vena Cava (IVC) anchored directly into inferior Right Atrium
 * - Hepatic Veins + Hepatic Portal/Mesenteric/Splenic venous convergence + Asymmetric Renal Veins.
 */
function buildVenaCavaVeinsGroup(
  preset: VascularQualityPreset,
  spec: VascularSexSpec,
  anchors: GreatVesselAnchors,
  veinMat: THREE.MeshPhysicalMaterial,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'VenaCavaVeinsGroup';
  group.userData.anatomyId = 'vena_cava_veins';

  const s = spec.thoraxVesselScale;
  const geos: THREE.BufferGeometry[] = [];

  // Superior Vena Cava (SVC) descending smoothly into anatomical Right Atrium
  geos.push(
    createTaperedVesselTube(
      [
        anchors.svcConfluence,
        new THREE.Vector3(
          lerp(anchors.svcConfluence.x, anchors.svcHeartEntry.x, 0.5),
          lerp(anchors.svcConfluence.y, anchors.svcHeartEntry.y, 0.5),
          lerp(anchors.svcConfluence.z, anchors.svcHeartEntry.z, 0.5) + 0.004,
        ),
        anchors.svcHeartEntry,
      ],
      preset.branchTubularSegs,
      0.0094 * s,
      0.0108 * s,
      preset.trunkRadialSegs,
    ),
  );

  // Right & Left Brachiocephalic Veins sweeping smoothly into SVC confluence (no sharp corners!)
  geos.push(
    createTaperedVesselTube(
      [
        anchors.rightVenousAngle,
        new THREE.Vector3(-0.029 * s, spec.archTopY + 0.032, 0.016),
        anchors.svcConfluence,
      ],
      preset.branchTubularSegs,
      0.0068 * s,
      0.0076 * s,
      preset.branchRadialSegs,
    ),
    createTaperedVesselTube(
      [
        anchors.leftVenousAngle,
        new THREE.Vector3(0.01 * s, spec.archTopY + 0.034, 0.021),
        new THREE.Vector3(-0.01 * s, spec.archTopY + 0.029, 0.02),
        anchors.svcConfluence,
      ],
      preset.branchTubularSegs,
      0.0066 * s,
      0.0074 * s,
      preset.branchRadialSegs,
    ),
  );

  // Azygos Vein ascending along right anterior thoracic spine & arching over right lung hilum into posterior SVC
  geos.push(
    createTaperedVesselTube(
      [
        new THREE.Vector3(-0.014 * s, spec.abTopY + 0.01, spec.spineFrontZ - 0.004),
        new THREE.Vector3(-0.017 * s, spec.chestMidY, spec.spineFrontZ - 0.006),
        new THREE.Vector3(-0.019 * s, spec.heartCenterY + 0.088 * s, spec.spineFrontZ + 0.002),
        new THREE.Vector3(-0.022 * s, spec.heartCenterY + 0.072 * s, 0.012),
        anchors.svcConfluence.clone().add(new THREE.Vector3(0.002, -0.024, -0.004)),
      ],
      preset.branchTubularSegs,
      0.0028 * s,
      0.0042 * s,
      preset.twigRadialSegs,
    ),
  );

  // Inferior Vena Cava (IVC) anchored directly into inferior Right Atrium -> diaphragm -> L5 iliac confluence
  const ivcBif = new THREE.Vector3(
    -0.012 * s,
    spec.bifurcationY - 0.006,
    spec.spineFrontZ + 0.01,
  );
  geos.push(
    createTaperedVesselTube(
      [
        anchors.ivcHeartEntry,
        new THREE.Vector3(-0.018 * s, spec.chestMidY - 0.045, 0.006),
        new THREE.Vector3(-0.016 * s, spec.abTopY, spec.spineFrontZ + 0.008),
        new THREE.Vector3(-0.015 * s, spec.leftRenalY, spec.spineFrontZ + 0.009),
        new THREE.Vector3(-0.013 * s, spec.rightRenalY - 0.02, spec.spineFrontZ + 0.01),
        ivcBif,
      ],
      preset.trunkTubularSegs,
      0.0112 * s,
      0.0086 * s,
      preset.trunkRadialSegs,
    ),
  );

  // Hepatic Veins draining right/middle/left liver lobes directly into suprahepatic IVC
  const ivcHepatic = new THREE.Vector3(
    -0.017 * s,
    spec.abTopY + 0.012,
    spec.spineFrontZ + 0.012,
  );
  geos.push(
    createTaperedVesselTube(
      [
        ivcHepatic,
        new THREE.Vector3(spec.liverCenterX - 0.018 * s, spec.liverCenterY + 0.018, spec.liverCenterZ + 0.006),
      ],
      preset.twigTubularSegs,
      0.0046 * s,
      0.0018 * s,
      preset.twigRadialSegs,
    ),
    createTaperedVesselTube(
      [
        ivcHepatic,
        new THREE.Vector3(spec.liverCenterX * 0.55, spec.liverCenterY + 0.01, spec.liverCenterZ + 0.014),
      ],
      preset.twigTubularSegs,
      0.004 * s,
      0.0015 * s,
      preset.twigRadialSegs,
    ),
    createTaperedVesselTube(
      [
        ivcHepatic,
        new THREE.Vector3(0.012 * s, spec.liverCenterY + 0.014, spec.liverCenterZ + 0.014),
      ],
      preset.twigTubularSegs,
      0.0034 * s,
      0.0013 * s,
      preset.twigRadialSegs,
    ),
  );

  // Hepatic Portal Vein + Superior Mesenteric & Splenic Venous tributaries
  const portalConfluence = new THREE.Vector3(
    -0.006 * s,
    spec.abTopY - 0.048,
    spec.spineFrontZ + 0.028,
  );
  geos.push(
    createTaperedVesselTube(
      [
        portalConfluence,
        new THREE.Vector3(spec.liverCenterX * 0.65, spec.liverCenterY - 0.016, spec.liverCenterZ + 0.006),
        new THREE.Vector3(spec.liverCenterX - 0.02 * s, spec.liverCenterY - 0.004, spec.liverCenterZ + 0.012),
      ],
      preset.branchTubularSegs,
      0.0046 * s,
      0.002 * s,
      preset.branchRadialSegs,
    ),
    // Superior Mesenteric Vein ascending from intestinal bowl
    createTaperedVesselTube(
      [
        new THREE.Vector3(-0.024 * s, spec.bifurcationY - 0.016, spec.spineFrontZ + 0.036),
        new THREE.Vector3(-0.008 * s, spec.abdomenMidY + 0.024, spec.spineFrontZ + 0.034),
        portalConfluence,
      ],
      preset.branchTubularSegs,
      0.0018 * s,
      0.0042 * s,
      preset.twigRadialSegs,
    ),
    // Splenic Vein returning smoothly from Spleen to Portal Confluence
    createTaperedVesselTube(
      [
        new THREE.Vector3(spec.spleenX, spec.spleenY - 0.006, spec.spleenZ + 0.004),
        new THREE.Vector3(0.042 * s, spec.abTopY - 0.038, spec.spineFrontZ + 0.018),
        portalConfluence,
      ],
      preset.branchTubularSegs,
      0.0018 * s,
      0.0036 * s,
      preset.twigRadialSegs,
    ),
  );

  // Asymmetric Bilateral Renal Veins (Left longer crossing anterior to aorta; Right shorter & slightly lower)
  for (const side of [-1, 1] as const) {
    const renalY = side < 0 ? spec.rightRenalY : spec.leftRenalY;
    const hilum = new THREE.Vector3(
      side * spec.kidneyHilumX,
      renalY - 0.009,
      spec.spineFrontZ - 0.002,
    );
    geos.push(
      createTaperedVesselTube(
        [
          new THREE.Vector3(-0.014 * s, renalY - 0.004, spec.spineFrontZ + 0.01),
          new THREE.Vector3(
            side > 0 ? 0.012 * s : -0.032 * s,
            renalY - 0.006,
            spec.spineFrontZ + (side > 0 ? 0.015 : 0.005),
          ),
          hilum,
        ],
        preset.branchTubularSegs,
        0.0048 * s,
        0.003 * s,
        preset.branchRadialSegs,
      ),
    );
  }

  // Curved Intercostal Venous Arcs pairing gently along the ribcage contour
  for (let i = 0; i < preset.intercostalPairs; i += 1) {
    const frac = (i + 0.5) / preset.intercostalPairs;
    const yPost = lerp(spec.ribTopY - 0.027, spec.ribBottomY + 0.007, frac);
    const yAnt = yPost - 0.024;
    const widthProfile = Math.sin(frac * Math.PI * 0.85 + 0.2);
    const halfW = spec.ribMaxHalfWidth * (0.75 + 0.24 * widthProfile);
    const frontZ = spec.ribFrontMaxZ * (0.72 + 0.25 * widthProfile);

    for (const side of [-1, 1] as const) {
      geos.push(
        createTaperedVesselTube(
          [
            new THREE.Vector3(-0.016 * s, yPost, spec.spineFrontZ - 0.004),
            new THREE.Vector3(side * halfW * 0.62, yPost - 0.006, spec.spineFrontZ - 0.017),
            new THREE.Vector3(side * halfW * 0.94, lerp(yPost, yAnt, 0.52), 0.008),
            new THREE.Vector3(side * halfW * 0.54, yAnt, frontZ * 0.84),
          ],
          preset.branchTubularSegs,
          0.0019 * s,
          0.0008 * s,
          preset.twigRadialSegs,
        ),
      );
    }
  }

  const mergedGeo = mergeVesselGeometries(geos);
  if (mergedGeo) {
    const mesh = new THREE.Mesh(mergedGeo, veinMat);
    mesh.name = 'VenaCavaVeinsMesh';
    mesh.renderOrder = 1;
    group.add(mesh);
  }

  return group;
}

/**
 * 5. HEAD, NECK & CEREBRAL CROWN VESSELS ('carotid_jugular'):
 * - Paired Common -> Internal & External Carotid Arteries (facial, maxillary, superficial temporal)
 * - Paired Vertebral Arteries -> Basilar Trunk
 * - Bioluminescent Cerebral Vascular Crown inside the skull volume:
 *   Circle of Willis + Anterior (ACA), Middle (MCA) & Posterior (PCA) Cerebral cortical branches
 * - Paired Internal & External Jugular Veins + Superior Sagittal, Transverse & Sigmoid Venous Sinuses
 *   with cortical bridging veins.
 */
function buildCarotidJugularGroup(
  preset: VascularQualityPreset,
  spec: VascularSexSpec,
  anchors: GreatVesselAnchors,
  arteryMat: THREE.MeshPhysicalMaterial,
  veinMat: THREE.MeshPhysicalMaterial,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'CarotidJugularGroup';
  group.userData.anatomyId = 'carotid_jugular';

  const s = spec.thoraxVesselScale;
  const arteryGeos: THREE.BufferGeometry[] = [];
  const veinGeos: THREE.BufferGeometry[] = [];

  const cwY = spec.cerebralY;
  const crownY = spec.skullCrownY;
  const skW = spec.skullHalfW;
  const skD = spec.skullHalfD;

  // Basilar Artery midline (anterior to pons/brainstem)
  const basilarStart = new THREE.Vector3(0, spec.skullBaseY + 0.006, -0.012);
  const basilarTop = new THREE.Vector3(0, cwY - 0.002, -0.002);
  arteryGeos.push(
    createTaperedVesselTube(
      [basilarStart, new THREE.Vector3(0, lerp(basilarStart.y, basilarTop.y, 0.5), -0.008), basilarTop],
      preset.twigTubularSegs,
      0.0028 * s,
      0.0024 * s,
      preset.twigRadialSegs,
    ),
  );

  for (const side of [-1, 1] as const) {
    // ---- A. COMMON CAROTID -> CAROTID BIFURCATION -> INTERNAL CAROTID -> CIRCLE OF WILLIS ----
    const carotidOrigin =
      side < 0
        ? anchors.brachiocephalicBifurcation
        : new THREE.Vector3(spec.carotidX, spec.archTopY + 0.042, 0.006);
    const carotidBif = new THREE.Vector3(
      side * (spec.carotidX + 0.003),
      spec.headBaseY + 0.016,
      0.007,
    );
    const icaCirclePt = new THREE.Vector3(
      side * (spec.carotidX * 0.7),
      cwY,
      0.012,
    );

    // Common + Internal Carotid (smooth S-siphon entering skull base)
    arteryGeos.push(
      createTaperedVesselTube(
        [
          carotidOrigin,
          new THREE.Vector3(side * spec.carotidX, spec.neckMidY - 0.02, 0.005),
          new THREE.Vector3(side * spec.carotidX, spec.neckMidY + 0.025, 0.005),
          carotidBif,
          new THREE.Vector3(side * (spec.carotidX + 0.001), spec.skullBaseY - 0.012, 0.004),
          new THREE.Vector3(side * (spec.carotidX * 0.82), spec.skullBaseY + 0.022, 0.016),
          icaCirclePt,
        ],
        preset.limbTubularSegs,
        0.0046 * s,
        0.0026 * s,
        preset.branchRadialSegs,
      ),
    );

    // External Carotid Artery -> Superficial Temporal (scalp temple) & Facial / Maxillary twigs
    const extCarMid = new THREE.Vector3(
      side * (spec.carotidX + 0.015),
      spec.headBaseY + 0.058,
      0.016,
    );
    arteryGeos.push(
      createTaperedVesselTube(
        [
          carotidBif,
          extCarMid,
          new THREE.Vector3(side * (skW * 0.96), spec.skullBaseY + 0.036, 0.006),
          new THREE.Vector3(side * (skW * 0.86), crownY - 0.022, 0.002),
        ],
        preset.branchTubularSegs,
        0.003 * s,
        0.001 * s,
        preset.twigRadialSegs,
      ),
      // Facial & Maxillary anterior branches
      createTaperedVesselTube(
        [
          carotidBif.clone().add(new THREE.Vector3(side * 0.005, 0.016, 0.006)),
          new THREE.Vector3(side * (spec.carotidX + 0.016), spec.headBaseY + 0.044, 0.038),
          new THREE.Vector3(side * (spec.carotidX * 0.65), spec.headBaseY + 0.082, 0.052),
        ],
        preset.twigTubularSegs,
        0.0022 * s,
        0.0009 * s,
        preset.twigRadialSegs,
      ),
    );

    // Vertebral Artery rising through cervical spine into Basilar Trunk
    arteryGeos.push(
      createTaperedVesselTube(
        [
          new THREE.Vector3(side * 0.04 * s, spec.archTopY + 0.028, -0.004),
          new THREE.Vector3(side * (spec.carotidX * 0.72), spec.neckMidY, -0.015),
          new THREE.Vector3(side * (spec.carotidX * 0.56), spec.skullBaseY - 0.01, -0.018),
          basilarStart,
        ],
        preset.branchTubularSegs,
        0.0028 * s,
        0.002 * s,
        preset.twigRadialSegs,
      ),
    );

    // ---- B. CEREBRAL / CRANIAL VASCULAR CROWN (Circle of Willis + Cortical Branches) ----
    // 1) Anterior Cerebral Artery (ACA) arching forward, upward & posteriorly over corpus callosum
    arteryGeos.push(
      createTaperedVesselTube(
        [
          icaCirclePt,
          new THREE.Vector3(side * 0.006, cwY + 0.012, skD * 0.56),
          new THREE.Vector3(side * 0.007, cwY + 0.046, skD * 0.42),
          new THREE.Vector3(side * 0.009, crownY - 0.008, 0.004),
          new THREE.Vector3(side * 0.012, crownY - 0.018, -skD * 0.36),
        ],
        preset.branchTubularSegs,
        0.0021 * s,
        0.0009 * s,
        preset.twigRadialSegs,
      ),
    );

    // 2) Middle Cerebral Artery (MCA) sweeping laterally into Sylvian fissure & fanning into cortical crown
    const mcaSplit = new THREE.Vector3(side * (skW * 0.76), cwY + 0.016, 0.014);
    arteryGeos.push(
      createTaperedVesselTube(
        [
          icaCirclePt,
          new THREE.Vector3(side * (skW * 0.48), cwY + 0.006, 0.016),
          mcaSplit,
          new THREE.Vector3(side * (skW * 0.88), cwY + 0.046, -0.008),
          new THREE.Vector3(side * (skW * 0.48), crownY - 0.012, -0.014),
        ],
        preset.branchTubularSegs,
        0.0023 * s,
        0.0009 * s,
        preset.twigRadialSegs,
      ),
      // MCA Frontal & Parietal cortical fans
      createTaperedVesselTube(
        [
          mcaSplit,
          new THREE.Vector3(side * (skW * 0.78), cwY + 0.044, skD * 0.42),
          new THREE.Vector3(side * (skW * 0.36), crownY - 0.018, skD * 0.34),
        ],
        preset.twigTubularSegs,
        0.0016 * s,
        0.0007 * s,
        preset.twigRadialSegs,
      ),
      createTaperedVesselTube(
        [
          mcaSplit,
          new THREE.Vector3(side * (skW * 0.86), cwY + 0.022, -skD * 0.34),
          new THREE.Vector3(side * (skW * 0.56), cwY + 0.042, -skD * 0.56),
        ],
        preset.twigTubularSegs,
        0.0016 * s,
        0.0007 * s,
        preset.twigRadialSegs,
      ),
    );

    // 3) Posterior Communicating & Posterior Cerebral Artery (PCA) curving into occipital cortex
    arteryGeos.push(
      createTaperedVesselTube(
        [
          icaCirclePt,
          new THREE.Vector3(side * (spec.carotidX * 0.42), cwY - 0.001, 0.004),
          basilarTop,
          new THREE.Vector3(side * (skW * 0.44), cwY + 0.004, -skD * 0.36),
          new THREE.Vector3(side * (skW * 0.38), cwY + 0.026, -skD * 0.74),
        ],
        preset.branchTubularSegs,
        0.0018 * s,
        0.0008 * s,
        preset.twigRadialSegs,
      ),
    );

    // ---- C. INTERNAL & EXTERNAL JUGULAR VEINS + DURAL VENOUS SINUSES ----
    const venousOrigin =
      side < 0 ? anchors.rightVenousAngle : anchors.leftVenousAngle;
    const jugularBulb = new THREE.Vector3(
      side * spec.jugularX,
      spec.skullBaseY + 0.008,
      -0.01,
    );

    // Internal Jugular Vein descending laterally alongside Common Carotid into venous angle
    veinGeos.push(
      createTaperedVesselTube(
        [
          venousOrigin,
          new THREE.Vector3(side * spec.jugularX, spec.neckMidY - 0.02, 0.004),
          new THREE.Vector3(side * spec.jugularX, spec.neckMidY + 0.028, 0.002),
          new THREE.Vector3(side * (spec.jugularX + 0.003), spec.headBaseY + 0.036, 0.0),
          jugularBulb,
        ],
        preset.limbTubularSegs,
        0.0056 * s,
        0.0044 * s,
        preset.branchRadialSegs,
      ),
    );

    // External Jugular Vein (slender lateral superficial neck vein)
    veinGeos.push(
      createTaperedVesselTube(
        [
          venousOrigin.clone().add(new THREE.Vector3(side * 0.012, 0.002, 0.002)),
          new THREE.Vector3(side * (spec.jugularX + 0.012), spec.neckMidY + 0.004, 0.008),
          new THREE.Vector3(side * (spec.jugularX + 0.015), spec.headBaseY + 0.042, 0.004),
          new THREE.Vector3(side * (skW * 0.9), spec.skullBaseY + 0.028, -0.004),
        ],
        preset.branchTubularSegs,
        0.0028 * s,
        0.0012 * s,
        preset.twigRadialSegs,
      ),
    );

    // Sigmoid -> Transverse Dural Sinus sweeping posteriorly to the Confluence of Sinuses (Torcula)
    veinGeos.push(
      createTaperedVesselTube(
        [
          jugularBulb,
          new THREE.Vector3(side * (skW * 0.76), spec.skullBaseY + 0.024, -skD * 0.42),
          new THREE.Vector3(side * (skW * 0.44), cwY + 0.004, -skD * 0.8),
          new THREE.Vector3(0, cwY + 0.008, -skD * 0.88),
        ],
        preset.branchTubularSegs,
        0.0038 * s,
        0.0032 * s,
        preset.twigRadialSegs,
      ),
    );

    // Cortical Bridging Veins draining lateral cerebral hemispheres up into the Superior Sagittal Sinus
    if (preset.includeFineTwigs) {
      veinGeos.push(
        createTaperedVesselTube(
          [
            new THREE.Vector3(side * (skW * 0.8), cwY + 0.028, skD * 0.24),
            new THREE.Vector3(side * (skW * 0.56), crownY - 0.012, skD * 0.22),
            new THREE.Vector3(0, crownY + 0.004, skD * 0.16),
          ],
          preset.twigTubularSegs,
          0.0012 * s,
          0.0019 * s,
          preset.twigRadialSegs,
        ),
        createTaperedVesselTube(
          [
            new THREE.Vector3(side * (skW * 0.82), cwY + 0.024, -skD * 0.28),
            new THREE.Vector3(side * (skW * 0.54), crownY - 0.014, -skD * 0.34),
            new THREE.Vector3(0, crownY - 0.004, -skD * 0.38),
          ],
          preset.twigTubularSegs,
          0.0012 * s,
          0.0019 * s,
          preset.twigRadialSegs,
        ),
      );
    }
  }

  // Anterior Communicating Artery closing the Circle of Willis
  arteryGeos.push(
    createTaperedVesselTube(
      [
        new THREE.Vector3(-spec.carotidX * 0.7, cwY, 0.012),
        new THREE.Vector3(0, cwY + 0.006, 0.024),
        new THREE.Vector3(spec.carotidX * 0.7, cwY, 0.012),
      ],
      preset.twigTubularSegs,
      0.002 * s,
      0.002 * s,
      preset.twigRadialSegs,
    ),
  );

  // Midline Superior Sagittal Sinus arching smoothly over the cranial vault from frontal pole to occiput
  veinGeos.push(
    createTaperedVesselTube(
      [
        new THREE.Vector3(0, cwY + 0.022, skD * 0.78),
        new THREE.Vector3(0, crownY - 0.004, skD * 0.44),
        new THREE.Vector3(0, crownY + 0.007, 0.0),
        new THREE.Vector3(0, crownY - 0.006, -skD * 0.48),
        new THREE.Vector3(0, cwY + 0.008, -skD * 0.88),
      ],
      preset.branchTubularSegs,
      0.0018 * s,
      0.0038 * s,
      preset.branchRadialSegs,
    ),
  );

  const mergedArteryGeo = mergeVesselGeometries(arteryGeos);
  if (mergedArteryGeo) {
    const arteryMesh = new THREE.Mesh(mergedArteryGeo, arteryMat);
    arteryMesh.name = 'CarotidCerebralArteriesMesh';
    arteryMesh.renderOrder = 1;
    group.add(arteryMesh);
  }

  const mergedVeinGeo = mergeVesselGeometries(veinGeos);
  if (mergedVeinGeo) {
    const veinMesh = new THREE.Mesh(mergedVeinGeo, veinMat);
    veinMesh.name = 'JugularSinusVeinsMesh';
    veinMesh.renderOrder = 1;
    group.add(veinMesh);
  }

  return group;
}

/**
 * 6. UPPER & LOWER LIMB VASCULAR NETWORKS ('femoral_vessels'):
 * - Upper Limbs: Smoothly arched Subclavian -> Axillary -> Brachial arteries/veins
 *   (ZERO boxy 90° coat-hanger shoulders!) with Thoracoacromial/Subscapular shoulder twigs,
 *   Profunda Brachii, elbow bifurcation into Radial, Ulnar & Interosseous, plus curved
 *   Palmar Arches & delicate 5-finger digital twigs in the hands + Cephalic/Basilic/Median Cubital veins.
 * - Lower Limbs: Common -> External & Internal Iliac bifurcation inside pelvis (adapting
 *   subtly to male vs female pelvic width), flowing into Femoral & Deep Femoral (Profunda)
 *   with circumflex & perforating branches, Popliteal behind the knee with genicular loops,
 *   trifurcating into Anterior Tibial, Posterior Tibial & Fibular vessels with curved
 *   Pedal Arches & toe twigs in the feet, paired with Great & Small Saphenous veins.
 */
function buildLimbVesselsGroup(
  preset: VascularQualityPreset,
  spec: VascularSexSpec,
  anchors: GreatVesselAnchors,
  arteryMat: THREE.MeshPhysicalMaterial,
  veinMat: THREE.MeshPhysicalMaterial,
): {
  femoralGroup: THREE.Group;
  leftShoulderPivot: THREE.Group;
  rightShoulderPivot: THREE.Group;
} {
  const femoralGroup = new THREE.Group();
  femoralGroup.name = 'FemoralLimbVesselsGroup';
  femoralGroup.userData.anatomyId = 'femoral_vessels';

  const s = spec.thoraxVesselScale;
  const staticArteryGeos: THREE.BufferGeometry[] = [];
  const staticVeinGeos: THREE.BufferGeometry[] = [];

  const shoulderPivots: Record<'left' | 'right', THREE.Group> = {
    left: new THREE.Group(),
    right: new THREE.Group(),
  };

  for (const side of [-1, 1] as const) {
    const sideKey = side > 0 ? 'left' : 'right';

    // =========================================================================
    // A. SMOOTH ANATOMICAL SUBCLAVIAN -> AXILLARY ARCH (Zero 90° Coat-Hanger!)
    // =========================================================================
    const shoulderPivot = shoulderPivots[sideKey];
    shoulderPivot.name = `${sideKey === 'left' ? 'Left' : 'Right'}BrachialPivot`;
    shoulderPivot.position.set(side * spec.shoulderX, spec.shoulderY, spec.shoulderZ);
    shoulderPivot.rotation.z = side * spec.armAbduction;
    shoulderPivot.rotation.x = 0.035;
    shoulderPivot.userData.isDynamic = true;
    femoralGroup.add(shoulderPivot);

    // Start arm brachial segment slightly lower in axilla (-0.048) so the subclavian->axillary
    // arch sweeps smoothly downward & tangentially into the upper arm with zero shoulder corner!
    const armEntryLocalA = new THREE.Vector3(-side * spec.brachialOffsetX, -0.046, 0.008);
    const armEntryLocalV = new THREE.Vector3(-side * (spec.brachialOffsetX + 0.005), -0.046, 0.003);
    const shoulderMatrix = new THREE.Matrix4()
      .makeTranslation(side * spec.shoulderX, spec.shoulderY, spec.shoulderZ)
      .multiply(new THREE.Matrix4().makeRotationZ(side * spec.armAbduction))
      .multiply(new THREE.Matrix4().makeRotationX(0.035));

    const armEntryWorldA = armEntryLocalA.clone().applyMatrix4(shoulderMatrix);
    const armEntryWorldV = armEntryLocalV.clone().applyMatrix4(shoulderMatrix);

    const subclavStartA =
      side < 0
        ? anchors.brachiocephalicBifurcation
        : new THREE.Vector3(0.042 * s, spec.archTopY + 0.029, 0.002);
    const subclavArchPeakA = new THREE.Vector3(
      side * spec.subclavianPeakX,
      spec.archTopY + 0.036,
      0.009,
    );
    const axillaryCurveA = new THREE.Vector3(
      side * spec.axillaryX,
      spec.shoulderY - 0.008,
      0.007,
    );

    staticArteryGeos.push(
      createTaperedVesselTube(
        [
          subclavStartA,
          subclavArchPeakA,
          new THREE.Vector3(
            side * lerp(spec.subclavianPeakX, spec.axillaryX, 0.56),
            lerp(spec.archTopY + 0.036, spec.shoulderY - 0.006, 0.42),
            0.011,
          ),
          axillaryCurveA,
          armEntryWorldA,
        ],
        preset.branchTubularSegs + 4,
        0.005 * s,
        0.004 * s,
        preset.branchRadialSegs,
      ),
    );

    // Shoulder collateral twigs: Thoracoacromial (deltoid/pectoral arch) & Subscapular/Lateral Thoracic
    staticArteryGeos.push(
      createTaperedVesselTube(
        [
          axillaryCurveA,
          new THREE.Vector3(side * (spec.axillaryX + 0.026 * s), spec.shoulderY + 0.02, 0.024),
          new THREE.Vector3(side * (spec.shoulderX + 0.006), spec.shoulderY + 0.012, 0.014),
        ],
        preset.twigTubularSegs,
        0.0022 * s,
        0.0009 * s,
        preset.twigRadialSegs,
      ),
      createTaperedVesselTube(
        [
          axillaryCurveA,
          new THREE.Vector3(side * (spec.axillaryX - 0.014 * s), spec.shoulderY - 0.072, 0.004),
          new THREE.Vector3(side * (spec.ribMaxHalfWidth * 0.95), spec.chestMidY - 0.015, 0.018),
        ],
        preset.twigTubularSegs,
        0.0022 * s,
        0.0009 * s,
        preset.twigRadialSegs,
      ),
    );

    // Smoothly Arched Subclavian -> Axillary Vein returning to Pirogoff venous angle
    const subclavStartV =
      side < 0 ? anchors.rightVenousAngle : anchors.leftVenousAngle;
    const axillaryCurveV = new THREE.Vector3(
      side * (spec.axillaryX - 0.004),
      spec.shoulderY - 0.015,
      0.011,
    );
    staticVeinGeos.push(
      createTaperedVesselTube(
        [
          subclavStartV,
          new THREE.Vector3(side * spec.subclavianPeakX, spec.archTopY + 0.032, 0.016),
          new THREE.Vector3(
            side * lerp(spec.subclavianPeakX, spec.axillaryX, 0.56),
            lerp(spec.archTopY + 0.032, spec.shoulderY - 0.014, 0.44),
            0.015,
          ),
          axillaryCurveV,
          armEntryWorldV,
        ],
        preset.branchTubularSegs + 4,
        0.0056 * s,
        0.0043 * s,
        preset.branchRadialSegs,
      ),
    );

    // =========================================================================
    // B. UPPER LIMB ARTERIAL & VENOUS TREE (Inside shoulderPivot)
    // =========================================================================
    const armArteryGeos: THREE.BufferGeometry[] = [];
    const armVeinGeos: THREE.BufferGeometry[] = [];

    const elbowMatrix = new THREE.Matrix4()
      .makeTranslation(0, -spec.upperArmLength, 0)
      .multiply(new THREE.Matrix4().makeRotationX(-0.14))
      .multiply(new THREE.Matrix4().makeRotationZ(-side * 0.055));

    // 1) Brachial Artery descending medially along humerus to cubital fossa bifurcation
    const elbowBifA = new THREE.Vector3(
      -side * spec.brachialOffsetX * 0.42,
      -spec.upperArmLength - 0.014,
      0.011,
    );
    const brachialMidA = new THREE.Vector3(
      -side * spec.brachialOffsetX,
      -spec.upperArmLength * 0.42,
      0.009,
    );
    armArteryGeos.push(
      createTaperedVesselTube(
        [
          armEntryLocalA,
          brachialMidA,
          new THREE.Vector3(-side * spec.brachialOffsetX * 0.72, -spec.upperArmLength * 0.84, 0.011),
          elbowBifA,
        ],
        preset.limbTubularSegs,
        0.004 * s,
        0.0031 * s,
        preset.branchRadialSegs,
      ),
    );

    // Profunda Brachii (deep brachial muscular artery spiraling posteriorly-laterally around humerus)
    armArteryGeos.push(
      createTaperedVesselTube(
        [
          new THREE.Vector3(-side * spec.brachialOffsetX, -spec.upperArmLength * 0.24, 0.008),
          new THREE.Vector3(side * spec.brachialOffsetX * 0.4, -spec.upperArmLength * 0.52, -0.012),
          new THREE.Vector3(side * spec.brachialOffsetX * 0.92, -spec.upperArmLength * 0.82, -0.002),
          new THREE.Vector3(side * spec.forearmSplitX * 0.9, -0.02, 0.004).applyMatrix4(elbowMatrix),
        ],
        preset.branchTubularSegs,
        0.0023 * s,
        0.001 * s,
        preset.twigRadialSegs,
      ),
    );

    // 2) Radial (lateral) & Ulnar (medial) Arteries bifurcating below elbow into wrist
    const radialWrist = new THREE.Vector3(
      side * spec.forearmSplitX * 0.82,
      -spec.forearmLength - 0.016,
      0.009,
    ).applyMatrix4(elbowMatrix);
    const ulnarWrist = new THREE.Vector3(
      -side * spec.forearmSplitX * 0.82,
      -spec.forearmLength - 0.016,
      0.009,
    ).applyMatrix4(elbowMatrix);

    armArteryGeos.push(
      // Radial Artery (lateral)
      createTaperedVesselTube(
        [
          elbowBifA,
          new THREE.Vector3(side * spec.forearmSplitX * 1.18, -spec.forearmLength * 0.34, 0.012).applyMatrix4(elbowMatrix),
          new THREE.Vector3(side * spec.forearmSplitX * 1.12, -spec.forearmLength * 0.72, 0.011).applyMatrix4(elbowMatrix),
          radialWrist,
        ],
        preset.limbTubularSegs,
        0.0026 * s,
        0.0017 * s,
        preset.branchRadialSegs,
      ),
      // Ulnar Artery (medial)
      createTaperedVesselTube(
        [
          elbowBifA,
          new THREE.Vector3(-side * spec.forearmSplitX * 1.22, -spec.forearmLength * 0.36, 0.01).applyMatrix4(elbowMatrix),
          new THREE.Vector3(-side * spec.forearmSplitX * 1.1, -spec.forearmLength * 0.74, 0.009).applyMatrix4(elbowMatrix),
          ulnarWrist,
        ],
        preset.limbTubularSegs,
        0.0027 * s,
        0.0017 * s,
        preset.branchRadialSegs,
      ),
      // Common Interosseous central forearm branch
      createTaperedVesselTube(
        [
          elbowBifA,
          new THREE.Vector3(0, -spec.forearmLength * 0.44, 0.002).applyMatrix4(elbowMatrix),
          new THREE.Vector3(0, -spec.forearmLength * 0.86, 0.002).applyMatrix4(elbowMatrix),
        ],
        preset.branchTubularSegs,
        0.0017 * s,
        0.0008 * s,
        preset.twigRadialSegs,
      ),
    );

    // 3) Curved Superficial Palmar Arch + Delicate Digital Twigs radiating into the Hand!
    const palmDepth = spec.handLength * 0.44;
    const palmMid = new THREE.Vector3(
      0,
      -spec.forearmLength - 0.016 - palmDepth,
      0.012,
    ).applyMatrix4(elbowMatrix);
    const palmArchPoints = [
      ulnarWrist,
      new THREE.Vector3(-side * spec.forearmSplitX * 0.95, -spec.forearmLength - 0.016 - palmDepth * 0.8, 0.012).applyMatrix4(elbowMatrix),
      palmMid,
      new THREE.Vector3(side * spec.forearmSplitX * 0.95, -spec.forearmLength - 0.016 - palmDepth * 0.72, 0.012).applyMatrix4(elbowMatrix),
      radialWrist,
    ];
    armArteryGeos.push(
      createTaperedVesselTube(
        palmArchPoints,
        preset.branchTubularSegs,
        0.0015 * s,
        0.0014 * s,
        preset.twigRadialSegs,
      ),
    );

    // 5 Digital Arterial Twigs (thumb -> pinky) fanning cleanly from the palmar arch
    const fingerCount = preset.includeFineTwigs ? 5 : 3;
    for (let f = 0; f < fingerCount; f += 1) {
      const fNorm = f / (fingerCount - 1) - 0.5; // -0.5 (ulnar) .. +0.5 (radial/thumb)
      const isThumb = f === fingerCount - 1;
      const baseX = side * fNorm * spec.forearmSplitX * 2.1;
      const baseY = -spec.forearmLength - 0.016 - palmDepth * (isThumb ? 0.62 : 0.94);
      const tipX = side * (fNorm * spec.forearmSplitX * (isThumb ? 3.2 : 2.5));
      const tipLen = spec.handLength * (isThumb ? 0.72 : 1.0 - Math.abs(fNorm) * 0.24);
      const tipY = -spec.forearmLength - 0.016 - tipLen;

      armArteryGeos.push(
        createTaperedVesselTube(
          [
            new THREE.Vector3(baseX, baseY, 0.011).applyMatrix4(elbowMatrix),
            new THREE.Vector3(lerp(baseX, tipX, 0.55), lerp(baseY, tipY, 0.55), 0.01).applyMatrix4(elbowMatrix),
            new THREE.Vector3(tipX, tipY, 0.007).applyMatrix4(elbowMatrix),
          ],
          preset.twigTubularSegs,
          0.0011 * s,
          0.00055 * s,
          preset.twigRadialSegs,
        ),
      );
    }

    // 4) Upper Limb Venous Network: Brachial/Basilic (medial), Cephalic (lateral), Median Cubital & Dorsal Hand Arch
    const elbowVeinMed = new THREE.Vector3(
      -side * (spec.brachialOffsetX + 0.003),
      -spec.upperArmLength - 0.008,
      0.006,
    );
    const elbowVeinLat = new THREE.Vector3(
      side * (spec.brachialOffsetX + 0.005),
      -spec.upperArmLength - 0.004,
      0.011,
    );
    // Deep Brachial -> Basilic medial venous trunk
    armVeinGeos.push(
      createTaperedVesselTube(
        [
          armEntryLocalV,
          new THREE.Vector3(-side * (spec.brachialOffsetX + 0.004), -spec.upperArmLength * 0.45, 0.005),
          elbowVeinMed,
          new THREE.Vector3(-side * spec.forearmSplitX * 1.24, -spec.forearmLength * 0.42, 0.006).applyMatrix4(elbowMatrix),
          new THREE.Vector3(-side * spec.forearmSplitX * 0.8, -spec.forearmLength - 0.018, 0.004).applyMatrix4(elbowMatrix),
        ],
        preset.limbTubularSegs + 6,
        0.0042 * s,
        0.0018 * s,
        preset.branchRadialSegs,
      ),
    );
    // Lateral Cephalic Vein curving gracefully over biceps/deltopectoral groove into axillary vein
    armVeinGeos.push(
      createTaperedVesselTube(
        [
          armEntryLocalV,
          new THREE.Vector3(side * (spec.brachialOffsetX + 0.008), -0.068, 0.015),
          new THREE.Vector3(side * (spec.brachialOffsetX + 0.007), -spec.upperArmLength * 0.54, 0.013),
          elbowVeinLat,
          new THREE.Vector3(side * spec.forearmSplitX * 1.2, -spec.forearmLength * 0.48, 0.008).applyMatrix4(elbowMatrix),
          new THREE.Vector3(side * spec.forearmSplitX * 0.8, -spec.forearmLength - 0.018, 0.004).applyMatrix4(elbowMatrix),
        ],
        preset.limbTubularSegs + 6,
        0.003 * s,
        0.0016 * s,
        preset.branchRadialSegs,
      ),
    );
    // Oblique Median Cubital Vein linking Cephalic & Basilic across the anterior elbow
    armVeinGeos.push(
      createTaperedVesselTube(
        [
          elbowVeinLat,
          new THREE.Vector3(0, -spec.upperArmLength - 0.006, 0.012),
          elbowVeinMed,
        ],
        preset.twigTubularSegs,
        0.002 * s,
        0.002 * s,
        preset.twigRadialSegs,
      ),
    );
    // Dorsal Venous Arch in hand
    armVeinGeos.push(
      createTaperedVesselTube(
        [
          new THREE.Vector3(-side * spec.forearmSplitX * 0.8, -spec.forearmLength - 0.018, 0.004).applyMatrix4(elbowMatrix),
          new THREE.Vector3(0, -spec.forearmLength - 0.018 - palmDepth * 0.9, 0.001).applyMatrix4(elbowMatrix),
          new THREE.Vector3(side * spec.forearmSplitX * 0.8, -spec.forearmLength - 0.018, 0.004).applyMatrix4(elbowMatrix),
        ],
        preset.branchTubularSegs,
        0.0015 * s,
        0.0014 * s,
        preset.twigRadialSegs,
      ),
    );

    const mergedArmArteryGeo = mergeVesselGeometries(armArteryGeos);
    if (mergedArmArteryGeo) {
      const armArteryMesh = new THREE.Mesh(mergedArmArteryGeo, arteryMat);
      armArteryMesh.name = `${sideKey === 'left' ? 'Left' : 'Right'}BrachialArtery`;
      armArteryMesh.renderOrder = 1;
      shoulderPivot.add(armArteryMesh);
    }

    const mergedArmVeinGeo = mergeVesselGeometries(armVeinGeos);
    if (mergedArmVeinGeo) {
      const armVeinMesh = new THREE.Mesh(mergedArmVeinGeo, veinMat);
      armVeinMesh.name = `${sideKey === 'left' ? 'Left' : 'Right'}BrachialVein`;
      armVeinMesh.renderOrder = 1;
      shoulderPivot.add(armVeinMesh);
    }

    // =========================================================================
    // C. LOWER LIMB VESSELS (Pelvic Iliac -> Femoral/Profunda -> Popliteal -> Tibial/Fibular -> Pedal)
    // =========================================================================
    const iliacBifA = new THREE.Vector3(
      side * spec.pelvicInletHalfW * 0.78,
      spec.bifurcationY - 0.044,
      0.004,
    );
    const thighUpperX = spec.hipSocketX - spec.femoralMedialOffset * 1.06;
    const thighMidX = lerp(spec.hipSocketX, spec.kneeX, 0.5) - spec.femoralMedialOffset;
    const thighMidY = lerp(spec.hipSocketY, spec.kneeY, 0.48);
    const poplitealPtA = new THREE.Vector3(
      side * (spec.kneeX - 0.003),
      spec.kneeY + 0.008,
      -0.012,
    );
    const trifurcPtA = new THREE.Vector3(
      side * (spec.kneeX - 0.002),
      spec.kneeY - 0.036,
      -0.01,
    );
    const shinMidX = lerp(spec.kneeX, spec.ankleX, 0.48);
    const shinMidY = lerp(spec.kneeY, spec.ankleY, 0.48);
    const ankleAntA = new THREE.Vector3(side * spec.ankleX, spec.ankleY, 0.01);
    const anklePostA = new THREE.Vector3(
      side * (spec.ankleX - 0.008),
      spec.ankleY - 0.008,
      -0.007,
    );

    // 1) Common Iliac -> External Iliac -> Femoral -> Popliteal -> Posterior Tibial Trunk
    staticArteryGeos.push(
      createTaperedVesselTube(
        [
          new THREE.Vector3(0.003 * s, spec.bifurcationY, spec.spineFrontZ + 0.009),
          iliacBifA,
          new THREE.Vector3(side * thighUpperX, spec.hipSocketY - 0.008, 0.022),
          new THREE.Vector3(side * thighMidX, thighMidY, 0.014),
          poplitealPtA,
          trifurcPtA,
          new THREE.Vector3(side * (shinMidX - 0.004), shinMidY, -0.01),
          anklePostA,
          new THREE.Vector3(side * (spec.ankleX - 0.003), 0.022, spec.footArchLength * 0.78),
        ],
        preset.trunkTubularSegs + 12,
        0.0062 * s,
        0.0022 * s,
        preset.trunkRadialSegs,
      ),
    );

    // 2) Internal Iliac Artery + Pelvic Visceral & Gluteal branches (adapting to pelvic inlet width)
    const intIliacMid = new THREE.Vector3(
      side * spec.pelvicInletHalfW * 0.86,
      spec.hipSocketY - 0.018,
      -0.016,
    );
    staticArteryGeos.push(
      createTaperedVesselTube(
        [
          iliacBifA,
          intIliacMid,
          new THREE.Vector3(side * spec.pelvicInletHalfW * 0.56, spec.hipSocketY - 0.06, 0.006),
        ],
        preset.branchTubularSegs,
        0.0036 * s,
        0.0013 * s,
        preset.twigRadialSegs,
      ),
      // Superior Gluteal posterior branch
      createTaperedVesselTube(
        [
          intIliacMid,
          new THREE.Vector3(side * (spec.hipSocketX + 0.008), spec.hipSocketY + 0.004, -0.036),
        ],
        preset.twigTubularSegs,
        0.0023 * s,
        0.001 * s,
        preset.twigRadialSegs,
      ),
    );

    // 3) Deep Femoral (Profunda Femoris) + Lateral Circumflex Femoral & Perforating Thigh Branches
    const profundaOrigin = new THREE.Vector3(
      side * thighUpperX,
      spec.hipSocketY - 0.034,
      0.02,
    );
    const profundaMid = new THREE.Vector3(
      side * (thighMidX + 0.014),
      lerp(spec.hipSocketY, spec.kneeY, 0.36),
      0.003,
    );
    staticArteryGeos.push(
      createTaperedVesselTube(
        [
          profundaOrigin,
          profundaMid,
          new THREE.Vector3(side * (thighMidX + 0.012), lerp(spec.hipSocketY, spec.kneeY, 0.68), -0.009),
        ],
        preset.branchTubularSegs,
        0.004 * s,
        0.0015 * s,
        preset.branchRadialSegs,
      ),
      // Lateral Circumflex Femoral descending muscular branch along outer quadriceps
      createTaperedVesselTube(
        [
          profundaOrigin,
          new THREE.Vector3(side * (spec.hipSocketX + 0.012), spec.hipSocketY - 0.055, 0.014),
          new THREE.Vector3(side * (thighMidX + 0.034), thighMidY - 0.02, 0.008),
        ],
        preset.branchTubularSegs,
        0.0024 * s,
        0.001 * s,
        preset.twigRadialSegs,
      ),
    );
    if (preset.includeFineTwigs) {
      // Perforating posterior hamstring twigs off Profunda Femoris
      staticArteryGeos.push(
        createTaperedVesselTube(
          [
            profundaMid,
            new THREE.Vector3(side * (thighMidX + 0.022), thighMidY - 0.035, -0.024),
          ],
          preset.twigTubularSegs,
          0.0017 * s,
          0.0008 * s,
          preset.twigRadialSegs,
        ),
        // Genicular collateral arterial arc around knee joint
        createTaperedVesselTube(
          [
            poplitealPtA,
            new THREE.Vector3(side * (spec.kneeX + 0.018), spec.kneeY + 0.012, 0.012),
            new THREE.Vector3(side * (spec.kneeX - 0.014), spec.kneeY - 0.012, 0.012),
            trifurcPtA,
          ],
          preset.branchTubularSegs,
          0.0016 * s,
          0.0013 * s,
          preset.twigRadialSegs,
        ),
      );
    }

    // 4) Anterior Tibial -> Dorsalis Pedis -> Curved Pedal Arch + Toe Twigs
    staticArteryGeos.push(
      createTaperedVesselTube(
        [
          trifurcPtA,
          new THREE.Vector3(side * (shinMidX + 0.008), lerp(spec.kneeY, spec.ankleY, 0.28), 0.012),
          new THREE.Vector3(side * (shinMidX + 0.005), shinMidY, 0.014),
          ankleAntA,
          new THREE.Vector3(side * (spec.ankleX + 0.002), 0.036, spec.footArchLength * 0.72),
          new THREE.Vector3(side * (spec.ankleX + 0.006), 0.024, spec.footArchLength * 1.15),
        ],
        preset.limbTubularSegs,
        0.0032 * s,
        0.0013 * s,
        preset.branchRadialSegs,
      ),
      // Fibular (Peroneal) Artery descending laterally along fibula
      createTaperedVesselTube(
        [
          trifurcPtA,
          new THREE.Vector3(side * (shinMidX + 0.016), shinMidY, -0.006),
          new THREE.Vector3(side * (spec.ankleX + 0.013), spec.ankleY + 0.004, -0.005),
        ],
        preset.limbTubularSegs,
        0.0025 * s,
        0.0011 * s,
        preset.twigRadialSegs,
      ),
      // Curved Pedal Arcuate Arch across forefoot dorsum
      createTaperedVesselTube(
        [
          new THREE.Vector3(side * (spec.ankleX - 0.015), 0.024, spec.footArchLength * 0.92),
          new THREE.Vector3(side * (spec.ankleX + 0.002), 0.031, spec.footArchLength * 1.05),
          new THREE.Vector3(side * (spec.ankleX + 0.02), 0.022, spec.footArchLength * 0.86),
        ],
        preset.twigTubularSegs,
        0.0014 * s,
        0.0011 * s,
        preset.twigRadialSegs,
      ),
    );

    if (preset.includeFineTwigs) {
      // Delicate Dorsal Metatarsal / Toe twigs on forefoot
      for (const toeOff of [-0.012, 0.0, 0.012]) {
        staticArteryGeos.push(
          createTaperedVesselTube(
            [
              new THREE.Vector3(side * (spec.ankleX + toeOff), 0.028, spec.footArchLength * 0.98),
              new THREE.Vector3(side * (spec.ankleX + toeOff * 1.25), 0.018, spec.footArchLength * 1.48),
            ],
            preset.twigTubularSegs,
            0.001 * s,
            0.00055 * s,
            preset.twigRadialSegs,
          ),
        );
      }
    }

    // 5) Lower Limb Venous Return: Iliac -> Femoral -> Popliteal -> Tibial + Great & Small Saphenous + Pedal Arch
    const iliacBifV = new THREE.Vector3(
      side * (spec.pelvicInletHalfW * 0.74),
      spec.bifurcationY - 0.048,
      -0.001,
    );
    staticVeinGeos.push(
      createTaperedVesselTube(
        [
          new THREE.Vector3(-0.012 * s, spec.bifurcationY - 0.006, spec.spineFrontZ + 0.01),
          iliacBifV,
          new THREE.Vector3(side * (thighUpperX - 0.007), spec.hipSocketY - 0.014, 0.016),
          new THREE.Vector3(side * (thighMidX - 0.005), thighMidY, 0.008),
          new THREE.Vector3(side * (spec.kneeX - 0.007), spec.kneeY + 0.008, -0.017),
          new THREE.Vector3(side * (shinMidX - 0.007), shinMidY, -0.013),
          new THREE.Vector3(side * (spec.ankleX - 0.007), spec.ankleY, -0.004),
          new THREE.Vector3(side * (spec.ankleX - 0.001), 0.025, spec.footArchLength * 0.95),
        ],
        preset.trunkTubularSegs + 12,
        0.0066 * s,
        0.0022 * s,
        preset.trunkRadialSegs,
      ),
      // Internal Iliac Vein
      createTaperedVesselTube(
        [
          iliacBifV,
          new THREE.Vector3(side * spec.pelvicInletHalfW * 0.82, spec.hipSocketY - 0.022, -0.02),
          new THREE.Vector3(side * spec.pelvicInletHalfW * 0.52, spec.hipSocketY - 0.062, 0.002),
        ],
        preset.branchTubularSegs,
        0.0038 * s,
        0.0014 * s,
        preset.twigRadialSegs,
      ),
      // Great Saphenous Vein (long medial superficial vein from dorsal pedal arch to femoral junction)
      createTaperedVesselTube(
        [
          new THREE.Vector3(side * (thighUpperX - 0.007), spec.hipSocketY - 0.028, 0.019),
          new THREE.Vector3(side * (thighMidX - 0.017), thighMidY, 0.015),
          new THREE.Vector3(side * (spec.kneeX - 0.02), spec.kneeY, 0.004),
          new THREE.Vector3(side * (shinMidX - 0.015), shinMidY, 0.009),
          new THREE.Vector3(side * (spec.ankleX - 0.014), spec.ankleY + 0.004, 0.012),
          new THREE.Vector3(side * (spec.ankleX - 0.012), 0.026, spec.footArchLength * 0.85),
        ],
        preset.limbTubularSegs + 4,
        0.0036 * s,
        0.0015 * s,
        preset.branchRadialSegs,
      ),
      // Small Saphenous Vein (posterior calf venous return draining into Popliteal Vein)
      createTaperedVesselTube(
        [
          new THREE.Vector3(side * (spec.kneeX - 0.006), spec.kneeY + 0.002, -0.018),
          new THREE.Vector3(side * (shinMidX + 0.006), shinMidY + 0.02, -0.026),
          new THREE.Vector3(side * (spec.ankleX + 0.014), spec.ankleY, -0.008),
          new THREE.Vector3(side * (spec.ankleX + 0.017), 0.022, spec.footArchLength * 0.82),
        ],
        preset.branchTubularSegs,
        0.0026 * s,
        0.0012 * s,
        preset.twigRadialSegs,
      ),
      // Dorsal Venous Arch of Foot linking Great & Small Saphenous Veins
      createTaperedVesselTube(
        [
          new THREE.Vector3(side * (spec.ankleX - 0.013), 0.026, spec.footArchLength * 0.86),
          new THREE.Vector3(side * (spec.ankleX + 0.002), 0.032, spec.footArchLength * 1.08),
          new THREE.Vector3(side * (spec.ankleX + 0.017), 0.022, spec.footArchLength * 0.84),
        ],
        preset.twigTubularSegs,
        0.0015 * s,
        0.0013 * s,
        preset.twigRadialSegs,
      ),
    );
  }

  const mergedStaticArteryGeo = mergeVesselGeometries(staticArteryGeos);
  if (mergedStaticArteryGeo) {
    const legArteryMesh = new THREE.Mesh(mergedStaticArteryGeo, arteryMat);
    legArteryMesh.name = 'IliacFemoralArteriesMesh';
    legArteryMesh.renderOrder = 1;
    femoralGroup.add(legArteryMesh);
  }

  const mergedStaticVeinGeo = mergeVesselGeometries(staticVeinGeos);
  if (mergedStaticVeinGeo) {
    const legVeinMesh = new THREE.Mesh(mergedStaticVeinGeo, veinMat);
    legVeinMesh.name = 'IliacFemoralVeinsMesh';
    legVeinMesh.renderOrder = 1;
    femoralGroup.add(legVeinMesh);
  }

  return {
    femoralGroup,
    leftShoulderPivot: shoulderPivots.left,
    rightShoulderPivot: shoulderPivots.right,
  };
}

/**
 * System 4 — Cardiovascular Macro (Anatomically Overhauled Full-Body Vascular Tree & Heart):
 * Builds an anatomically anchored multi-part sculpted Macro heart matching `heartMeso`'s exact
 * mediastinal world position, seamlessly bridged to the Aortic Arch (with 3 upper trunks),
 * Superior/Inferior Vena Cava, Pulmonary Trunk & bilateral lung beds, cerebral vascular crown,
 * visceral celiac/mesenteric/renal organ branches, intercostal ribcage arcs, smooth arched
 * upper-limb vessels with palmar arches, and sex-adapted pelvic/lower-limb vessels with pedal arches.
 */
export function buildCirculatoryMacro(
  quality: GraphicsQuality,
  sex: AnatomySex,
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];
  const spec = sex === 'male' ? MALE_VASCULAR_SPEC : FEMALE_VASCULAR_SPEC;
  const heartWorldOrigin =
    sex === 'male' ? MALE_HEART_WORLD.clone() : FEMALE_HEART_WORLD.clone();

  const rootGroup = new THREE.Group();
  rootGroup.name = `CirculatoryMacro_${sex}`;

  // Align ground offset identically with integumentaryMacro, skeletal & respiratory modules
  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'CirculatoryMacroBody';
  bodyGroup.position.y = BODY_GROUND_OFFSET_Y;
  rootGroup.add(bodyGroup);

  const pulseUniforms: PulseWaveUniforms = {
    uHeartWorldOrigin: { value: heartWorldOrigin },
    uPulseWaveRadius: { value: 0.0 },
    uPulseWaveStrength: { value: 0.48 },
    uPulseWaveTint: { value: ARTERY_PULSE_TINT_HEALTHY.clone() },
  };

  const anchors = computeGreatVesselAnchors(spec);

  const aorticArchMat = createArterialMaterial(pulseUniforms, 0.96);
  const aortaArteryMat = createArterialMaterial(pulseUniforms, 0.94);
  const venaCavaVeinMat = createVenousMaterial(0.92);
  const carotidArteryMat = createArterialMaterial(pulseUniforms, 0.94);
  const jugularVeinMat = createVenousMaterial(0.92);
  const limbArteryMat = createArterialMaterial(pulseUniforms, 0.94);
  const limbVeinMat = createVenousMaterial(0.92);

  const {
    heartRootGroup,
    macroHeartPulseGroup,
    macroHeartMat,
    macroHeartAtriaRightMat,
    macroHeartCoronaryMat,
    macroHeartCardiacVeinMat,
  } = buildMacroHeartGroup(preset, spec, pulseUniforms);

  const aorticArchGroup = buildAorticArchGroup(
    preset,
    spec,
    anchors,
    aorticArchMat,
  );
  const aortaGroup = buildAortaPulmonaryVisceralGroup(
    preset,
    spec,
    anchors,
    aortaArteryMat,
    venaCavaVeinMat,
  );
  const venaCavaGroup = buildVenaCavaVeinsGroup(
    preset,
    spec,
    anchors,
    venaCavaVeinMat,
  );
  const carotidJugularGroup = buildCarotidJugularGroup(
    preset,
    spec,
    anchors,
    carotidArteryMat,
    jugularVeinMat,
  );
  const { femoralGroup, leftShoulderPivot, rightShoulderPivot } =
    buildLimbVesselsGroup(
      preset,
      spec,
      anchors,
      limbArteryMat,
      limbVeinMat,
    );

  bodyGroup.add(
    aorticArchGroup,
    aortaGroup,
    venaCavaGroup,
    carotidJugularGroup,
    femoralGroup,
    heartRootGroup,
  );

  const refs: CirculatoryMacroRefs = {
    elapsed: 0,
    heartBeatPhase: 0,
    visualHypoxia: 0,
    pulseWaveStrength: 0.52,
    leftShoulderPivot,
    rightShoulderPivot,
    macroHeartPulseGroup,
    macroHeartMat,
    macroHeartAtriaRightMat,
    macroHeartCoronaryMat,
    macroHeartCardiacVeinMat,
    pulseUniforms,
    baseArmAbduction: spec.armAbduction,
    materialsById: {
      aortic_arch: { arteryMat: aorticArchMat, phaseLag: 0.04 },
      aorta_arteries: { arteryMat: aortaArteryMat, phaseLag: 0.11 },
      vena_cava_veins: { veinMat: venaCavaVeinMat, phaseLag: 0.0 },
      carotid_jugular: {
        arteryMat: carotidArteryMat,
        veinMat: jugularVeinMat,
        phaseLag: 0.14,
      },
      femoral_vessels: {
        arteryMat: limbArteryMat,
        veinMat: limbVeinMat,
        phaseLag: 0.21,
      },
    },
  };
  rootGroup.userData.circulatoryMacroRefs = refs;

  // Freeze all static vessel meshes so mobile CPUs skip per-frame static matrix recalculations
  freezeStaticTransforms(rootGroup);

  return rootGroup;
}

/**
 * Per-frame live hemodynamics:
 * - Smooth BPM-driven Lub-Dub cardiac pulsation on the Macro heart (halting cleanly on `arrest`)
 * - Radiating systolic arterial pulse wave shimmer expanding outward from the heart along the aorta,
 *   carotids, and limb arteries via GPU shader uniforms + regional phase-delayed emissive pulse
 * - Live oxygenation shift (`SpO2 < 90%` & low `lungEfficiency`) toward deeper hypoxic crimson-violet
 * - Coupled breathing arm sway & crisp cyan/emerald selection highlight.
 * Strictly zero per-frame allocations (reuses SCRATCH_COLOR, SCRATCH_VEC3 & module scratch colors).
 */
export function updateCirculatoryMacro(
  group: THREE.Group,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null,
): void {
  const refs = group.userData.circulatoryMacroRefs as
    | CirculatoryMacroRefs
    | undefined;
  if (!refs) return;

  refs.elapsed += dt;

  // 1. Sync subtle breathing arm sway identically with integumentaryMacro & skeletalAppendicular
  const armSway = Math.sin(refs.elapsed * 1.45 - 0.35) * 0.007;
  refs.leftShoulderPivot.rotation.z = refs.baseArmAbduction + armSway;
  refs.rightShoulderPivot.rotation.z = -(refs.baseArmAbduction + armSway);

  // 2. Live cardiac rhythm & arrest detection from physiologyEngine
  const isArrest =
    physiologyEngine.status === 'arrest' ||
    physiologyEngine.ecgRhythm === 'arrest' ||
    physiologyEngine.bpm <= 0;
  const bpm = isArrest ? 0 : Math.max(0, physiologyEngine.bpm);

  if (!isArrest && bpm > 0 && dt > 0) {
    refs.heartBeatPhase = (refs.heartBeatPhase + (dt * bpm) / 60) % 1;
  }

  const beatPhase = refs.heartBeatPhase;
  const lubPeak = Math.exp(-Math.pow((beatPhase - 0.14) / 0.065, 2));
  const dubPeak = 0.42 * Math.exp(-Math.pow((beatPhase - 0.35) / 0.078, 2));
  const bpmBeatWave = isArrest ? 0 : Math.min(1, lubPeak + dubPeak);
  const effectivePulse = isArrest ? 0 : Math.max(bpmBeatWave, pulse * 0.85);

  // 3. Live cardiopulmonary oxygenation coupling (oxygen < 90% & lungEfficiency)
  const oxygen = physiologyEngine.oxygen;
  const lungEfficiency = physiologyEngine.lungEfficiency;
  const baseHypoxia = oxygen < 90 ? clamp01((90 - oxygen) / 14) : 0;
  const respiratoryCouplingBoost =
    oxygen < 90 && lungEfficiency < 75
      ? clamp01((75 - lungEfficiency) / 45) * 0.25
      : 0;
  const targetHypoxia = clamp01(baseHypoxia + respiratoryCouplingBoost);
  refs.visualHypoxia =
    dt > 0
      ? THREE.MathUtils.damp(refs.visualHypoxia, targetHypoxia, 5.5, dt)
      : targetHypoxia;

  const hypoxia = refs.visualHypoxia;
  _oxygenatedBase
    .copy(ARTERY_BASE_COLOR)
    .lerp(ARTERY_HYPOXIA_BASE_COLOR, hypoxia);
  _oxygenatedEmissive
    .copy(ARTERY_EMISSIVE_COLOR)
    .lerp(ARTERY_HYPOXIA_EMISSIVE_COLOR, hypoxia);

  // 4. Radiating arterial pulse wave shader uniforms (travels 0.0m -> 1.48m from heart each cycle; halts on arrest)
  const targetWaveStrength = isArrest ? 0 : 0.62 - hypoxia * 0.18;
  refs.pulseWaveStrength =
    dt > 0
      ? THREE.MathUtils.damp(refs.pulseWaveStrength, targetWaveStrength, 8.0, dt)
      : targetWaveStrength;

  // Offset wave launch slightly after Lub systolic ejection (~0.10) and sweep smoothly across full body
  const wavePhase = ((beatPhase - 0.08) % 1 + 1) % 1;
  refs.pulseUniforms.uPulseWaveRadius.value = wavePhase * 1.48;
  refs.pulseUniforms.uPulseWaveStrength.value = refs.pulseWaveStrength;
  _pulseWaveTint
    .copy(ARTERY_PULSE_TINT_HEALTHY)
    .lerp(ARTERY_PULSE_TINT_HYPOXIA, hypoxia);
  refs.pulseUniforms.uPulseWaveTint.value.copy(_pulseWaveTint);

  // 5. Regional arterial & venous material shading with physiological pulse-wave phase lag + selection highlight
  const blend = dt > 0 ? 1 - Math.exp(-8.5 * dt) : 1;
  const wholeSystemSelected = selectedAnatomyId === 'circulatory';
  const veinBaselineGlow = 0.56 + effectivePulse * 0.07;

  for (let i = 0; i < VASCULAR_GROUP_IDS.length; i += 1) {
    const id = VASCULAR_GROUP_IDS[i];
    const matPair = refs.materialsById[id];
    const isSelected =
      selectedAnatomyId === id ||
      (id === 'aortic_arch' && selectedAnatomyId === 'aorta_arteries');

    // Phase-delayed local arterial pulse for subtle distal ripple
    const localPhase = ((beatPhase - matPair.phaseLag) % 1 + 1) % 1;
    const localWave = isArrest
      ? 0
      : Math.min(
          1,
          Math.exp(-Math.pow((localPhase - 0.14) / 0.075, 2)) +
            0.34 * Math.exp(-Math.pow((localPhase - 0.36) / 0.085, 2)),
        );
    const arteryPulseGlow = 0.68 + localWave * 0.52 - hypoxia * 0.16;

    if (matPair.arteryMat) {
      const mat = matPair.arteryMat;
      SCRATCH_COLOR.copy(_oxygenatedBase);
      if (isSelected) {
        SCRATCH_COLOR.lerp(SELECTED_VESSEL_TINT, 0.35);
      }

      _targetEmissive.copy(_oxygenatedEmissive);
      if (isSelected) {
        _targetEmissive.lerp(SELECTION_HIGHLIGHT_EMISSIVE, 0.85);
      } else if (wholeSystemSelected) {
        _targetEmissive.lerp(SELECTION_CYAN_COLOR, 0.38);
      }

      const targetIntensity = isSelected
        ? 1.32 + localWave * 0.44
        : wholeSystemSelected
          ? 0.94 + localWave * 0.4
          : arteryPulseGlow;

      mat.color.lerp(SCRATCH_COLOR, blend);
      mat.emissive.lerp(_targetEmissive, blend);
      mat.emissiveIntensity =
        dt > 0
          ? THREE.MathUtils.damp(mat.emissiveIntensity, targetIntensity, 11.0, dt)
          : targetIntensity;
    }

    if (matPair.veinMat) {
      const mat = matPair.veinMat;
      SCRATCH_COLOR.copy(VEIN_BASE_COLOR);
      if (isSelected) {
        SCRATCH_COLOR.lerp(SELECTED_VESSEL_TINT, 0.38);
      }

      _targetEmissive
        .copy(VEIN_DEEP_EMISSIVE_COLOR)
        .lerp(VEIN_EMISSIVE_COLOR, 0.42);
      if (isSelected) {
        _targetEmissive.lerp(SELECTION_HIGHLIGHT_EMISSIVE, 0.85);
      } else if (wholeSystemSelected) {
        _targetEmissive.lerp(SELECTION_CYAN_COLOR, 0.38);
      }

      const targetIntensity = isSelected
        ? 1.24 + effectivePulse * 0.24
        : wholeSystemSelected
          ? 0.86 + effectivePulse * 0.16
          : veinBaselineGlow;

      mat.color.lerp(SCRATCH_COLOR, blend);
      mat.emissive.lerp(_targetEmissive, blend);
      mat.emissiveIntensity =
        dt > 0
          ? THREE.MathUtils.damp(mat.emissiveIntensity, targetIntensity, 10.0, dt)
          : targetIntensity;
    }
  }

  // 6. Sculpted Macro Heart BPM-driven systolic pulsation & glowing epicardial coronaries
  // Uses SCRATCH_VEC3 to smoothly scale ventricular contraction + subtle systolic apex torsion
  SCRATCH_VEC3.set(
    1 + effectivePulse * 0.072,
    1 + effectivePulse * 0.056,
    1 + effectivePulse * 0.094,
  );
  refs.macroHeartPulseGroup.scale.copy(SCRATCH_VEC3);
  refs.macroHeartPulseGroup.rotation.z = 0.2 - effectivePulse * 0.024;
  refs.macroHeartPulseGroup.rotation.y = -0.05 + effectivePulse * 0.032;

  const heartSelected = selectedAnatomyId === 'heart';
  _heartMyoBase
    .copy(HEART_MYO_BASE_COLOR)
    .lerp(ARTERY_HYPOXIA_BASE_COLOR, hypoxia * 0.85);
  _heartMyoEmissive
    .copy(HEART_MYO_EMISSIVE_COLOR)
    .lerp(ARTERY_HYPOXIA_EMISSIVE_COLOR, hypoxia * 0.85);

  SCRATCH_COLOR.copy(_heartMyoBase);
  if (heartSelected) {
    SCRATCH_COLOR.lerp(SELECTED_VESSEL_TINT, 0.28);
  }

  _targetEmissive.copy(_heartMyoEmissive);
  if (heartSelected) {
    _targetEmissive.lerp(SELECTION_HIGHLIGHT_EMISSIVE, 0.65);
  } else if (wholeSystemSelected) {
    _targetEmissive.lerp(SELECTION_CYAN_COLOR, 0.32);
  }

  const heartTargetIntensity = heartSelected
    ? 1.34 + effectivePulse * 0.62
    : wholeSystemSelected
      ? 1.08 + effectivePulse * 0.56
      : 0.82 + effectivePulse * 0.66 - hypoxia * 0.16;

  refs.macroHeartMat.color.lerp(SCRATCH_COLOR, blend);
  refs.macroHeartMat.emissive.lerp(_targetEmissive, blend);
  refs.macroHeartMat.emissiveIntensity =
    dt > 0
      ? THREE.MathUtils.damp(
          refs.macroHeartMat.emissiveIntensity,
          heartTargetIntensity,
          14.0,
          dt,
        )
      : heartTargetIntensity;

  // Right Atrium subtle venous-crimson modulation
  SCRATCH_COLOR.copy(HEART_RA_BASE_COLOR);
  if (heartSelected) {
    SCRATCH_COLOR.lerp(SELECTED_VESSEL_TINT, 0.28);
  }
  _targetEmissive.copy(HEART_RA_EMISSIVE_COLOR);
  if (heartSelected) {
    _targetEmissive.lerp(SELECTION_HIGHLIGHT_EMISSIVE, 0.65);
  } else if (wholeSystemSelected) {
    _targetEmissive.lerp(SELECTION_CYAN_COLOR, 0.32);
  }
  refs.macroHeartAtriaRightMat.color.lerp(SCRATCH_COLOR, blend);
  refs.macroHeartAtriaRightMat.emissive.lerp(_targetEmissive, blend);
  refs.macroHeartAtriaRightMat.emissiveIntensity =
    dt > 0
      ? THREE.MathUtils.damp(
          refs.macroHeartAtriaRightMat.emissiveIntensity,
          heartTargetIntensity * 0.84,
          14.0,
          dt,
        )
      : heartTargetIntensity * 0.84;

  // Glowing Epicardial Coronary Arteries pulse brighter during cardiac diastole/systole
  SCRATCH_COLOR.copy(CORONARY_BASE_COLOR).lerp(
    ARTERY_HYPOXIA_BASE_COLOR,
    hypoxia * 0.8,
  );
  if (heartSelected) {
    SCRATCH_COLOR.lerp(SELECTED_VESSEL_TINT, 0.32);
  }
  _targetEmissive
    .copy(CORONARY_EMISSIVE_COLOR)
    .lerp(ARTERY_HYPOXIA_EMISSIVE_COLOR, hypoxia * 0.8);
  if (heartSelected) {
    _targetEmissive.lerp(SELECTION_HIGHLIGHT_EMISSIVE, 0.68);
  } else if (wholeSystemSelected) {
    _targetEmissive.lerp(SELECTION_CYAN_COLOR, 0.35);
  }
  refs.macroHeartCoronaryMat.color.lerp(SCRATCH_COLOR, blend);
  refs.macroHeartCoronaryMat.emissive.lerp(_targetEmissive, blend);
  refs.macroHeartCoronaryMat.emissiveIntensity =
    dt > 0
      ? THREE.MathUtils.damp(
          refs.macroHeartCoronaryMat.emissiveIntensity,
          heartTargetIntensity + 0.32,
          14.0,
          dt,
        )
      : heartTargetIntensity + 0.32;

  // Great Cardiac Vein highlight sync
  SCRATCH_COLOR.copy(VEIN_BASE_COLOR);
  if (heartSelected) {
    SCRATCH_COLOR.lerp(SELECTED_VESSEL_TINT, 0.32);
  }
  _targetEmissive
    .copy(VEIN_DEEP_EMISSIVE_COLOR)
    .lerp(VEIN_EMISSIVE_COLOR, 0.45);
  if (heartSelected) {
    _targetEmissive.lerp(SELECTION_HIGHLIGHT_EMISSIVE, 0.72);
  } else if (wholeSystemSelected) {
    _targetEmissive.lerp(SELECTION_CYAN_COLOR, 0.35);
  }
  refs.macroHeartCardiacVeinMat.color.lerp(SCRATCH_COLOR, blend);
  refs.macroHeartCardiacVeinMat.emissive.lerp(_targetEmissive, blend);
  refs.macroHeartCardiacVeinMat.emissiveIntensity =
    dt > 0
      ? THREE.MathUtils.damp(
          refs.macroHeartCardiacVeinMat.emissiveIntensity,
          heartSelected ? 1.28 : 0.72 + effectivePulse * 0.14,
          12.0,
          dt,
        )
      : heartSelected
        ? 1.28
        : 0.72;
}
