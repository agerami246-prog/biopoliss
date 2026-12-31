import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';
import {
  SCRATCH_COLOR,
  SCRATCH_VEC3,
  freezeStaticTransforms,
} from '../memoryUtils';

interface LymphaticQualityPreset {
  spleenWidthSegs: number;
  spleenHeightSegs: number;
  thymusSegs: number;
  cisternaSegs: number;
  nodeSegs: number;
  ductTubularSegs: number;
  ductRadialSegs: number;
  branchTubularSegs: number;
  branchRadialSegs: number;
  plexusTubularSegs: number;
  plexusRadialSegs: number;
  includeFinePlexusArcs: boolean;
  flowPulseCount: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, LymphaticQualityPreset> = {
  low: {
    spleenWidthSegs: 20,
    spleenHeightSegs: 16,
    thymusSegs: 14,
    cisternaSegs: 10,
    nodeSegs: 8,
    ductTubularSegs: 30,
    ductRadialSegs: 6,
    branchTubularSegs: 16,
    branchRadialSegs: 5,
    plexusTubularSegs: 12,
    plexusRadialSegs: 5,
    includeFinePlexusArcs: false,
    flowPulseCount: 14,
  },
  medium: {
    spleenWidthSegs: 28,
    spleenHeightSegs: 22,
    thymusSegs: 20,
    cisternaSegs: 14,
    nodeSegs: 12,
    ductTubularSegs: 44,
    ductRadialSegs: 8,
    branchTubularSegs: 24,
    branchRadialSegs: 6,
    plexusTubularSegs: 18,
    plexusRadialSegs: 6,
    includeFinePlexusArcs: true,
    flowPulseCount: 22,
  },
  high: {
    spleenWidthSegs: 38,
    spleenHeightSegs: 28,
    thymusSegs: 26,
    cisternaSegs: 18,
    nodeSegs: 16,
    ductTubularSegs: 60,
    ductRadialSegs: 10,
    branchTubularSegs: 32,
    branchRadialSegs: 8,
    plexusTubularSegs: 24,
    plexusRadialSegs: 7,
    includeFinePlexusArcs: true,
    flowPulseCount: 30,
  },
};

interface LymphaticSexSpec {
  // Thymus: refined asymmetric bi-lobed gland in anterior superior mediastinum above heart
  thymusY: number;
  thymusZ: number;
  thymusScale: number;
  thymusArchCurvature: number;

  // Spleen: sculpted curved crescent tucked posterolateral to stomach fundus inside left ribs 9–11
  spleenX: number;
  spleenY: number;
  spleenZ: number;
  spleenHalfW: number;
  spleenHalfH: number;
  spleenHalfD: number;
  spleenCrescentBow: number;
  spleenRotX: number;
  spleenRotY: number;
  spleenRotZ: number;

  // Thoracic duct & fusiform Cisterna Chyli along anterior vertebral column
  cisternaY: number;
  cisternaZ: number;
  venousAngleX: number;
  venousAngleY: number;
  venousAngleZ: number;
  ductRadius: number;
  branchRadius: number;
  plexusRadius: number;

  // Arched Cervical (neck) plexus coordinates
  neckBottomY: number;
  neckTopY: number;
  cervicalX: number;
  cervicalZ: number;
  submandibularX: number;
  submandibularZ: number;

  // Arched Subclavian / Axillary / Brachial plexus aligned with shoulder & armAbduction
  subclavianPeakX: number;
  subclavianPeakY: number;
  subclavianPeakZ: number;
  axillaryApexX: number;
  axillaryApexY: number;
  axillaryApexZ: number;
  axillaryFossaX: number;
  axillaryFossaY: number;
  axillaryFossaZ: number;
  shoulderX: number;
  shoulderY: number;
  shoulderZ: number;
  armAbduction: number;
  upperArmLength: number;
  ribHalfW: number;
  ribFrontZ: number;

  // Arched Lumbar / Iliac / Inguinal / Femoral plexus coordinates
  iliacSplitY: number;
  iliacX: number;
  iliacZ: number;
  inguinalX: number;
  inguinalY: number;
  inguinalZ: number;
  thighDrainX: number;
  thighDrainY: number;
  thighDrainZ: number;

  // Base bean-shaped lymph node radius
  nodeRadius: number;
}

const MALE_LYMPHATIC_SPEC: LymphaticSexSpec = {
  thymusY: 1.346,
  thymusZ: 0.044,
  thymusScale: 1.0,
  thymusArchCurvature: 1.0,

  spleenX: 0.095,
  spleenY: 1.064,
  spleenZ: -0.015,
  spleenHalfW: 0.017,
  spleenHalfH: 0.034,
  spleenHalfD: 0.024,
  spleenCrescentBow: 0.0135,
  spleenRotX: 0.24,
  spleenRotY: -0.38,
  spleenRotZ: -0.24,

  cisternaY: 1.028,
  cisternaZ: -0.016,
  venousAngleX: 0.044,
  venousAngleY: 1.392,
  venousAngleZ: 0.012,
  ductRadius: 0.0032,
  branchRadius: 0.00205,
  plexusRadius: 0.00142,

  neckBottomY: 1.404,
  neckTopY: 1.536,
  cervicalX: 0.035,
  cervicalZ: 0.009,
  submandibularX: 0.034,
  submandibularZ: 0.025,

  subclavianPeakX: 0.092,
  subclavianPeakY: 1.392,
  subclavianPeakZ: 0.016,
  axillaryApexX: 0.142,
  axillaryApexY: 1.356,
  axillaryApexZ: 0.007,
  axillaryFossaX: 0.174,
  axillaryFossaY: 1.318,
  axillaryFossaZ: 0.001,
  shoulderX: 0.214,
  shoulderY: 1.375,
  shoulderZ: -0.008,
  armAbduction: 0.145,
  upperArmLength: 0.285,
  ribHalfW: 0.134,
  ribFrontZ: 0.068,

  iliacSplitY: 0.946,
  iliacX: 0.048,
  iliacZ: 0.003,
  inguinalX: 0.084,
  inguinalY: 0.858,
  inguinalZ: 0.034,
  thighDrainX: 0.088,
  thighDrainY: 0.625,
  thighDrainZ: 0.018,

  nodeRadius: 0.0068,
};

const FEMALE_LYMPHATIC_SPEC: LymphaticSexSpec = {
  thymusY: 1.298,
  thymusZ: 0.037,
  thymusScale: 0.88,
  thymusArchCurvature: 0.92,

  spleenX: 0.08,
  spleenY: 1.036,
  spleenZ: -0.011,
  spleenHalfW: 0.0148,
  spleenHalfH: 0.03,
  spleenHalfD: 0.021,
  spleenCrescentBow: 0.0118,
  spleenRotX: 0.22,
  spleenRotY: -0.4,
  spleenRotZ: -0.21,

  cisternaY: 1.004,
  cisternaZ: -0.007,
  venousAngleX: 0.037,
  venousAngleY: 1.342,
  venousAngleZ: 0.01,
  ductRadius: 0.0028,
  branchRadius: 0.00182,
  plexusRadius: 0.00126,

  neckBottomY: 1.356,
  neckTopY: 1.484,
  cervicalX: 0.03,
  cervicalZ: 0.008,
  submandibularX: 0.029,
  submandibularZ: 0.022,

  subclavianPeakX: 0.076,
  subclavianPeakY: 1.344,
  subclavianPeakZ: 0.013,
  axillaryApexX: 0.116,
  axillaryApexY: 1.312,
  axillaryApexZ: 0.005,
  axillaryFossaX: 0.142,
  axillaryFossaY: 1.278,
  axillaryFossaZ: 0.0,
  shoulderX: 0.172,
  shoulderY: 1.335,
  shoulderZ: -0.008,
  armAbduction: 0.185,
  upperArmLength: 0.265,
  ribHalfW: 0.112,
  ribFrontZ: 0.056,

  iliacSplitY: 0.93,
  iliacX: 0.05,
  iliacZ: 0.006,
  inguinalX: 0.088,
  inguinalY: 0.844,
  inguinalZ: 0.031,
  thighDrainX: 0.084,
  thighDrainY: 0.618,
  thighDrainZ: 0.016,

  nodeRadius: 0.006,
};

const BODY_GROUND_OFFSET_Y = 0.018;

// Bioluminescent palette for System 9: Lymphatic & Immune Macro (Phase 41)
const THYMUS_BASE_COLOR = new THREE.Color('#10b981');
const THYMUS_EMISSIVE_COLOR = new THREE.Color('#34d399');
const THYMUS_MEDULLA_COLOR = new THREE.Color('#6ee7b7');
const THYMUS_ALERT_EMISSIVE = new THREE.Color('#f59e0b');

const SPLEEN_BASE_COLOR = new THREE.Color('#6d28d9');
const SPLEEN_EMISSIVE_COLOR = new THREE.Color('#10b981');
const SPLEEN_CORE_COLOR = new THREE.Color('#a78bfa');
const SPLEEN_ALERT_BASE = new THREE.Color('#9d174d');
const SPLEEN_ALERT_EMISSIVE = new THREE.Color('#ec4899');

const VESSEL_BASE_COLOR = new THREE.Color('#34d399');
const VESSEL_EMISSIVE_COLOR = new THREE.Color('#a3e635');
const VESSEL_ALERT_BASE = new THREE.Color('#f59e0b');
const VESSEL_ALERT_EMISSIVE = new THREE.Color('#ec4899');

const NODE_CALM_BASE = new THREE.Color('#10b981');
const NODE_CALM_EMISSIVE = new THREE.Color('#34d399');
const NODE_CALM_LIME = new THREE.Color('#a3e635');
const NODE_ALERT_AMBER = new THREE.Color('#f59e0b');
const NODE_ALERT_MAGENTA = new THREE.Color('#ec4899');
const NODE_ALERT_CRIMSON = new THREE.Color('#f43f5e');

const SELECTION_CYAN_COLOR = new THREE.Color('#22d3ee');
const SELECTION_EMERALD_COLOR = new THREE.Color('#10b981');
const SELECTION_GLOW_COLOR = new THREE.Color()
  .copy(SELECTION_CYAN_COLOR)
  .lerp(SELECTION_EMERALD_COLOR, 0.35);
const SELECTION_TINT_COLOR = new THREE.Color('#ecfeff');

// Module-level pre-allocated scratch helpers (zero per-frame GC allocations)
const _emissiveScratch = new THREE.Color();
const _alertMixScratch = new THREE.Color();
const _nodeColorScratch = new THREE.Color();
const _haloColorScratch = new THREE.Color();
const _pulseColorScratch = new THREE.Color();
const _dummyMatrix = new THREE.Matrix4();
const _dummyQuat = new THREE.Quaternion();
const _dummyScale = new THREE.Vector3();
const _tangentScratch = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);

type NodeRegion = 'cervical' | 'axillary' | 'inguinal' | 'central';

interface LymphNodeRecord {
  position: THREE.Vector3;
  quaternion: THREE.Quaternion;
  baseScale: THREE.Vector3;
  region: NodeRegion;
  swellWeight: number;
  phaseOffset: number;
}

interface FlowPulseRecord {
  curveIndex: number;
  phaseOffset: number;
  speedMultiplier: number;
  baseRadius: number;
}

interface LymphaticMacroRefs {
  elapsed: number;
  flowClock: number;
  visualInfectionNorm: number;
  visualActivationNorm: number;
  thymusPivot: THREE.Group;
  thymusMat: THREE.MeshPhysicalMaterial;
  thymusCoreMat: THREE.MeshStandardMaterial;
  spleenPivot: THREE.Group;
  spleenMat: THREE.MeshPhysicalMaterial;
  spleenCoreMat: THREE.MeshStandardMaterial;
  thoracicDuctMat: THREE.MeshPhysicalMaterial;
  vesselNetworkMat: THREE.MeshPhysicalMaterial;
  nodeInstancedMesh: THREE.InstancedMesh;
  nodeMat: THREE.MeshPhysicalMaterial;
  nodeHaloInstancedMesh: THREE.InstancedMesh;
  nodeHaloMat: THREE.MeshStandardMaterial;
  nodeRecords: LymphNodeRecord[];
  flowCurves: THREE.CatmullRomCurve3[];
  flowPulseInstancedMesh: THREE.InstancedMesh;
  flowPulseMat: THREE.MeshStandardMaterial;
  flowPulseRecords: FlowPulseRecord[];
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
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
 * Sculpts the smooth curved crescent contour of the Spleen:
 * - Convex, smoothly domed diaphragmatic surface hugging the left 9th–11th ribs (+X)
 * - Concave medial visceral surface (-X) with gastric impression anteriorly, renal impression
 *   posteriorly, and a recessed central splenic hilum where hilar vessels organically enter
 * - Characteristic subtle superior-anterior splenic notches & tapered anteroinferior pole
 * Reused with `innerScale < 1` so the bioluminescent white-pulp core mirrors the exact crescent.
 */
function createSpleenCrescentGeometry(
  spec: LymphaticSexSpec,
  widthSegs: number,
  heightSegs: number,
  innerScale = 1.0,
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, widthSegs, heightSegs);
  const pos = geo.attributes.position;
  const hw = spec.spleenHalfW * innerScale;
  const hh = spec.spleenHalfH * innerScale;
  const hd = spec.spleenHalfD * innerScale;
  const bow = spec.spleenCrescentBow * innerScale;

  for (let i = 0; i < pos.count; i += 1) {
    const nx = pos.getX(i);
    const ny = pos.getY(i);
    const nz = pos.getZ(i);

    const medialDot = Math.max(0, -nx);
    const lateralDot = Math.max(0, nx);

    // Smooth curved C-crescent bow hugging the inner ribcage curvature along Y & Z
    const verticalBow = (1 - ny * ny * 1.18) * bow;
    const apBow = (1 - nz * nz * 0.92) * bow * 0.45;

    // Concave medial visceral face: gastric impression (anterior-medial) + renal impression (posterior-medial)
    const gastricImpression =
      Math.pow(medialDot, 1.3) *
      Math.max(0, nz + 0.25) *
      Math.exp(-(((ny - 0.08) / 0.62) ** 2)) *
      0.34;
    const renalImpression =
      Math.pow(medialDot, 1.35) *
      Math.max(0, -nz + 0.15) *
      Math.exp(-(((ny + 0.18) / 0.56) ** 2)) *
      0.24;

    // Central longitudinal splenic hilum trough along the medial face
    const hilumBand = Math.exp(-(((ny + 0.02) / 0.46) ** 2)) * Math.exp(-(((nz - 0.04) / 0.34) ** 2));
    const hilumTrough = Math.pow(medialDot, 1.45) * hilumBand * 0.32;

    // Subtle convex diaphragmatic fullness laterally (+X)
    const diaphragmaticDome = Math.pow(lateralDot, 1.2) * (1 - ny * ny * 0.35) * 0.18;

    // Taper smoothly toward posterosuperior and anteroinferior crescent tips
    const poleTaper = 1 - Math.pow(Math.abs(ny), 2.2) * 0.22;
    const x =
      nx * hw * poleTaper +
      verticalBow +
      apBow +
      (gastricImpression + renalImpression + hilumTrough + diaphragmaticDome) * hw;

    // Slight anatomical elongation with fuller superior pole and curved anteroinferior extremity
    const y = ny * hh * (ny > 0 ? 1.05 : 0.97) + nz * hh * 0.06;

    // Characteristic subtle splenic notches along the curved anterior-superior border
    const borderWeight =
      innerScale > 0.85 && nz > 0.22 && ny > -0.15
        ? clamp01((nz - 0.22) / 0.65) * Math.exp(-(((ny - 0.28) / 0.48) ** 2))
        : 0;
    const notch1 = Math.exp(-(((ny - 0.38) / 0.11) ** 2)) * 0.12;
    const notch2 = Math.exp(-(((ny - 0.08) / 0.1) ** 2)) * 0.09;
    const notchIndent = borderWeight * (notch1 + notch2);

    // Gentle anterior sweep toward the inferior pole following the 10th rib axis
    const apSweep = -ny * hd * 0.12;
    const z =
      nz * hd * (0.96 - hilumTrough * 0.14) * (1 - Math.abs(ny) * 0.08) +
      apSweep -
      notchIndent * hd;

    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Sculpts an asymmetric, lobulated Thymus lobe with a broad inferior pericardial base
 * cradling the superior heart/great vessels, a subtle posterior concavity over the aortic arch,
 * and a gracefully tapering superior cervical horn (cornu).
 */
function createThymusLobeGeometry(
  radiusX: number,
  radiusY: number,
  radiusZ: number,
  segs: number,
  side: 1 | -1,
  archCurvature: number,
  addLobulation = true,
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(
    1,
    segs,
    Math.max(8, Math.floor(segs * 0.78)),
  );
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i += 1) {
    const nx = pos.getX(i);
    const ny = pos.getY(i);
    const nz = pos.getZ(i);

    // Broad teardrop inferior base over pericardium tapering smoothly into narrow superior cervical horn
    const vNorm = clamp01((ny + 1) * 0.5);
    const hornTaper =
      ny > 0
        ? Math.max(0.32, 1 - Math.pow(ny, 1.15) * 0.58)
        : 1 + Math.sin(Math.abs(ny) * Math.PI * 0.65) * 0.2;

    // Gentle inward sweep of the superior cervical horn and lateral flare at the inferior cardiac drape
    const hornInwardSweep = -side * Math.pow(Math.max(0, ny), 1.65) * 0.24;
    const baseLateralFlare = side * Math.pow(Math.max(0, -ny), 1.45) * 0.18;

    // Subtle organic thymic lobules along the anterior/lateral cortical surface
    const lobuleWave = addLobulation
      ? 1 +
        0.048 *
          Math.sin(ny * 7.2 + side * 0.6) *
          Math.cos(nx * 4.5 + nz * 3.2) *
          (1 - Math.abs(ny) * 0.35)
      : 1;

    const x =
      (nx * hornTaper * lobuleWave + hornInwardSweep + baseLateralFlare) * radiusX;
    const y = ny * radiusY;

    // Flattened anterior sternal surface + gentle posterior concavity draping over aortic arch & great veins
    const sternalCurve = (1 - Math.abs(ny) * 0.24) * (0.86 + 0.14 * Math.sin(vNorm * Math.PI));
    const posteriorArchBow =
      -(ny * ny - 0.25) * 0.18 * archCurvature +
      (nz < 0 ? Math.abs(nz) * Math.exp(-(((ny + 0.12) / 0.58) ** 2)) * 0.22 * archCurvature : 0);

    const z = (nz * sternalCurve * lobuleWave + posteriorArchBow) * radiusZ;

    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Sculpts the fusiform, pear-shaped Cisterna Chyli reservoir sac at L1–L2
 * tapering organically upward into the Thoracic Duct and downward into the lumbar trunks.
 */
function createCisternaChyliGeometry(
  spec: LymphaticSexSpec,
  segs: number,
): THREE.BufferGeometry {
  const maxR = spec.ductRadius * 2.35;
  const halfH = spec.ductRadius * 5.2;
  const profile: THREE.Vector2[] = [];
  const steps = 12;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps; // 0 = inferior pole, 1 = superior neck into thoracic duct
    const y = (t * 2 - 1) * halfH;
    // Asymmetric pear-fusiform bulge peaking slightly below center with gentle valvular shoulder
    const envelope = Math.sin(t * Math.PI);
    const fullness = Math.pow(envelope, 0.72) * (1.14 - 0.26 * t);
    const r = Math.max(spec.ductRadius * 0.78, maxR * fullness);
    profile.push(new THREE.Vector2(r, y));
  }

  const geo = new THREE.LatheGeometry(profile, segs);
  geo.scale(0.92, 1.0, 0.78); // Gently flattened anteroposteriorly against L1–L2 vertebral body
  geo.rotateZ(0.06);
  geo.translate(0.001, spec.cisternaY - 0.004, spec.cisternaZ);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a compact bean-shaped lymph node geometry (with subtle hilum indentation)
 * shared across all InstancedMesh nodes.
 */
function createBeanLymphNodeGeometry(
  baseRadius: number,
  segs: number,
): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, segs, Math.max(6, Math.floor(segs * 0.8)));
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i += 1) {
    const nx = pos.getX(i);
    const ny = pos.getY(i);
    const nz = pos.getZ(i);

    const hilumDot = Math.max(0, -nx);
    const hilumIndent = Math.pow(hilumDot, 1.5) * Math.exp(-((ny / 0.5) ** 2)) * 0.32;
    const x = (nx * 0.78 + hilumIndent * 0.55) * baseRadius;
    const y = ny * 1.24 * baseRadius;
    const z = nz * 0.72 * baseRadius;
    pos.setXYZ(i, x, y, z);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

export function buildLymphaticMacro(
  quality: GraphicsQuality,
  sex: AnatomySex,
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];
  const spec = sex === 'female' ? FEMALE_LYMPHATIC_SPEC : MALE_LYMPHATIC_SPEC;

  const root = new THREE.Group();
  root.name = 'LymphaticMacroGroup';
  root.userData.systemId = 'immune';
  root.position.y = BODY_GROUND_OFFSET_Y;

  // =========================================================================
  // 1. THYMUS ('thymus') — Refined bi-lobed translucent emerald-mint gland above heart
  // =========================================================================
  const thymusGroup = new THREE.Group();
  thymusGroup.name = 'LymphaticThymusGroup';
  thymusGroup.userData.anatomyId = 'thymus';
  root.add(thymusGroup);

  const thymusPivot = new THREE.Group();
  thymusPivot.name = 'ThymusBilobedPivot';
  thymusPivot.userData.anatomyId = 'thymus';
  thymusPivot.userData.isDynamic = true;
  thymusPivot.position.set(0, spec.thymusY, spec.thymusZ);
  // Subtle natural anterior inclination behind the manubrium over the superior heart/aortic arch
  thymusPivot.rotation.set(0.11, 0, 0);
  thymusGroup.add(thymusPivot);

  const thymusMat = new THREE.MeshPhysicalMaterial({
    color: THYMUS_BASE_COLOR.clone(),
    emissive: THYMUS_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.62,
    roughness: 0.22,
    metalness: 0.04,
    clearcoat: 0.84,
    clearcoatRoughness: 0.18,
    sheen: 0.62,
    sheenRoughness: 0.28,
    sheenColor: THYMUS_MEDULLA_COLOR.clone(),
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
  });
  thymusMat.userData = { lodBaseOpacity: 0.84, lodSolidDepthWrite: false };

  const thymusCoreMat = new THREE.MeshStandardMaterial({
    color: THYMUS_MEDULLA_COLOR.clone(),
    emissive: THYMUS_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.92,
    roughness: 0.44,
    metalness: 0.02,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });
  thymusCoreMat.userData = { lodBaseOpacity: 0.68, lodSolidDepthWrite: false };

  const ts = spec.thymusScale;
  const thymusLobeGeos: THREE.BufferGeometry[] = [];

  // Left lobe (+X, anatomically slightly taller with graceful superior cervical horn)
  const leftThymusLobe = createThymusLobeGeometry(
    0.0124 * ts,
    0.0278 * ts,
    0.0086 * ts,
    preset.thymusSegs,
    1,
    spec.thymusArchCurvature,
    true,
  );
  leftThymusLobe.rotateZ(-0.12);
  leftThymusLobe.rotateY(-0.14);
  leftThymusLobe.translate(0.0094 * ts, 0.0022 * ts, -0.0008 * ts);
  thymusLobeGeos.push(leftThymusLobe);

  // Right lobe (-X, slightly broader inferior pericardial drape)
  const rightThymusLobe = createThymusLobeGeometry(
    0.0118 * ts,
    0.0252 * ts,
    0.0083 * ts,
    preset.thymusSegs,
    -1,
    spec.thymusArchCurvature,
    true,
  );
  rightThymusLobe.rotateZ(0.13);
  rightThymusLobe.rotateY(0.14);
  rightThymusLobe.translate(-0.0092 * ts, -0.0012 * ts, -0.0008 * ts);
  thymusLobeGeos.push(rightThymusLobe);

  // Sculpted central connective isthmus bridge linking the two lobes with distinct superior/inferior notches
  const isthmusCurve = createOrganicCurve([
    new THREE.Vector3(-0.009 * ts, -0.0025 * ts, 0.0004 * ts),
    new THREE.Vector3(0, -0.0008 * ts, 0.0022 * ts),
    new THREE.Vector3(0.009 * ts, -0.0012 * ts, 0.0004 * ts),
  ]);
  const isthmusGeo = new THREE.TubeGeometry(
    isthmusCurve,
    Math.max(8, Math.floor(preset.thymusSegs * 0.65)),
    0.0064 * ts,
    Math.max(8, Math.floor(preset.thymusSegs * 0.6)),
    false,
  );
  isthmusGeo.scale(1.0, 1.32, 0.68);
  thymusLobeGeos.push(isthmusGeo);

  const mergedThymusGeo = mergeNormalizedGeometries(thymusLobeGeos);
  if (mergedThymusGeo) {
    const thymusMesh = new THREE.Mesh(mergedThymusGeo, thymusMat);
    thymusMesh.name = 'ThymusBilobedCortex';
    thymusMesh.userData.anatomyId = 'thymus';
    thymusMesh.userData.isStatic = true;
    thymusMesh.renderOrder = 3;
    thymusPivot.add(thymusMesh);
  }

  // Translucent inner medullary core sculpted to mirror both bi-lobed horns + isthmus
  const thymusCoreGeos: THREE.BufferGeometry[] = [];
  const coreSegs = Math.max(8, preset.thymusSegs - 4);
  for (const side of [1, -1] as const) {
    const isLeft = side === 1;
    const coreGeo = createThymusLobeGeometry(
      (isLeft ? 0.0074 : 0.007) * ts,
      (isLeft ? 0.0185 : 0.0168) * ts,
      0.0048 * ts,
      coreSegs,
      side,
      spec.thymusArchCurvature,
      false,
    );
    coreGeo.rotateZ(-side * 0.12);
    coreGeo.rotateY(-side * 0.14);
    coreGeo.translate(side * 0.0092 * ts, (isLeft ? 0.0015 : -0.001) * ts, -0.0004 * ts);
    thymusCoreGeos.push(coreGeo);
  }
  const mergedThymusCore = mergeNormalizedGeometries(thymusCoreGeos);
  if (mergedThymusCore) {
    const thymusCoreMesh = new THREE.Mesh(mergedThymusCore, thymusCoreMat);
    thymusCoreMesh.name = 'ThymusMedullaryCore';
    thymusCoreMesh.userData.anatomyId = 'thymus';
    thymusCoreMesh.userData.isStatic = true;
    thymusCoreMesh.renderOrder = 2;
    thymusPivot.add(thymusCoreMesh);
  }

  // =========================================================================
  // 2. SPLEEN ('spleen') — Smooth curved crescent tucked beside stomach & left ribcage
  // =========================================================================
  const spleenGroup = new THREE.Group();
  spleenGroup.name = 'LymphaticSpleenGroup';
  spleenGroup.userData.anatomyId = 'spleen';
  root.add(spleenGroup);

  const spleenPivot = new THREE.Group();
  spleenPivot.name = 'SpleenOrganPivot';
  spleenPivot.userData.anatomyId = 'spleen';
  spleenPivot.userData.isDynamic = true;
  spleenPivot.position.set(spec.spleenX, spec.spleenY, spec.spleenZ);
  // Natural anatomical oblique lie following left 9th–11th ribs behind stomach fundus
  spleenPivot.rotation.set(spec.spleenRotX, spec.spleenRotY, spec.spleenRotZ);
  spleenGroup.add(spleenPivot);

  const spleenMat = new THREE.MeshPhysicalMaterial({
    color: SPLEEN_BASE_COLOR.clone(),
    emissive: SPLEEN_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.48,
    roughness: 0.24,
    metalness: 0.06,
    clearcoat: 0.88,
    clearcoatRoughness: 0.16,
    sheen: 0.65,
    sheenRoughness: 0.26,
    sheenColor: SPLEEN_CORE_COLOR.clone(),
    transparent: true,
    opacity: 0.88,
    depthWrite: true,
  });
  spleenMat.userData = { lodBaseOpacity: 0.88, lodSolidDepthWrite: true };

  const spleenCoreMat = new THREE.MeshStandardMaterial({
    color: SPLEEN_CORE_COLOR.clone(),
    emissive: THYMUS_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.84,
    roughness: 0.48,
    metalness: 0.02,
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
  });
  spleenCoreMat.userData = { lodBaseOpacity: 0.56, lodSolidDepthWrite: false };

  const spleenGeo = createSpleenCrescentGeometry(
    spec,
    preset.spleenWidthSegs,
    preset.spleenHeightSegs,
    1.0,
  );
  const spleenMesh = new THREE.Mesh(spleenGeo, spleenMat);
  spleenMesh.name = 'SpleenParenchymaMesh';
  spleenMesh.userData.anatomyId = 'spleen';
  spleenMesh.userData.isStatic = true;
  spleenMesh.renderOrder = 2;
  spleenPivot.add(spleenMesh);

  // Bioluminescent white-pulp lymphoid core sculpted with the exact inner crescent contour
  const spleenCoreGeo = createSpleenCrescentGeometry(
    spec,
    Math.max(12, Math.floor(preset.spleenWidthSegs * 0.65)),
    Math.max(10, Math.floor(preset.spleenHeightSegs * 0.65)),
    0.6,
  );
  const spleenCoreMesh = new THREE.Mesh(spleenCoreGeo, spleenCoreMat);
  spleenCoreMesh.name = 'SpleenWhitePulpCore';
  spleenCoreMesh.userData.anatomyId = 'spleen';
  spleenCoreMesh.userData.isStatic = true;
  spleenCoreMesh.renderOrder = 3;
  spleenPivot.add(spleenCoreMesh);

  // Helper converting local spleen hilum coordinates -> LymphaticMacroGroup space
  const spleenLocalToRoot = (lx: number, ly: number, lz: number): THREE.Vector3 => {
    const v = new THREE.Vector3(lx, ly, lz);
    v.applyEuler(spleenPivot.rotation);
    v.add(spleenPivot.position);
    return v;
  };

  // =========================================================================
  // 3. LYMPHATIC VESSEL NETWORK ('lymph_nodes') — Organic Curved Ducts & Plexuses
  // =========================================================================
  const lymphNetworkGroup = new THREE.Group();
  lymphNetworkGroup.name = 'LymphaticNetworkGroup';
  lymphNetworkGroup.userData.anatomyId = 'lymph_nodes';
  root.add(lymphNetworkGroup);

  const thoracicDuctMat = new THREE.MeshPhysicalMaterial({
    color: VESSEL_BASE_COLOR.clone(),
    emissive: VESSEL_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.68,
    roughness: 0.2,
    metalness: 0.04,
    clearcoat: 0.82,
    clearcoatRoughness: 0.16,
    transparent: true,
    opacity: 0.86,
    depthWrite: false,
  });
  thoracicDuctMat.userData = { lodBaseOpacity: 0.86, lodSolidDepthWrite: false };

  const vesselNetworkMat = new THREE.MeshPhysicalMaterial({
    color: VESSEL_BASE_COLOR.clone(),
    emissive: THYMUS_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.54,
    roughness: 0.28,
    metalness: 0.04,
    clearcoat: 0.72,
    clearcoatRoughness: 0.22,
    transparent: true,
    opacity: 0.74,
    depthWrite: false,
  });
  vesselNetworkMat.userData = { lodBaseOpacity: 0.74, lodSolidDepthWrite: false };

  // A. Primary Thoracic Duct: Cisterna Chyli -> pre-vertebral S-curve (right of midline in lower thorax,
  // crossing obliquely behind esophagus at T5 toward left) -> high sweeping arch -> left venous angle (+X)
  const thoracicSpanY = spec.venousAngleY - spec.cisternaY;
  const thoracicDuctCurve = createOrganicCurve([
    new THREE.Vector3(0.001, spec.cisternaY + 0.008, spec.cisternaZ),
    new THREE.Vector3(-0.0055, spec.cisternaY + thoracicSpanY * 0.2, spec.cisternaZ - 0.002),
    new THREE.Vector3(-0.008, spec.cisternaY + thoracicSpanY * 0.42, spec.cisternaZ - 0.003),
    new THREE.Vector3(-0.002, spec.cisternaY + thoracicSpanY * 0.58, spec.cisternaZ - 0.002),
    new THREE.Vector3(0.0095, spec.cisternaY + thoracicSpanY * 0.74, spec.cisternaZ + 0.002),
    new THREE.Vector3(0.0175, spec.venousAngleY - 0.012, spec.cisternaZ + 0.007),
    new THREE.Vector3(0.0255, spec.venousAngleY + 0.022, 0.001),
    new THREE.Vector3(spec.venousAngleX * 0.86, spec.venousAngleY + 0.015, spec.venousAngleZ * 0.72),
    new THREE.Vector3(spec.venousAngleX, spec.venousAngleY, spec.venousAngleZ),
  ]);

  // B. Right Lymphatic Duct + right bronchomediastinal arch curving smoothly into right venous angle (-X)
  const rightLymphDuctCurve = createOrganicCurve([
    new THREE.Vector3(-0.015, spec.thymusY - 0.072, 0.004),
    new THREE.Vector3(-0.022, spec.thymusY - 0.024, 0.011),
    new THREE.Vector3(-0.027, spec.thymusY + 0.024, 0.014),
    new THREE.Vector3(-spec.venousAngleX * 0.82, spec.venousAngleY + 0.012, spec.venousAngleZ * 0.85),
    new THREE.Vector3(-spec.venousAngleX, spec.venousAngleY, spec.venousAngleZ),
  ]);

  // C. Organic Splenic Hilum Vessels — 3 curved polar/hilar tributaries emerging from the concave
  // medial splenic hilum, converging along the curved superior pancreatic border into a sinuous
  // pancreaticosplenic trunk arcing smoothly around the stomach's posterior curvature into the Cisterna Chyli!
  const spleenHilumSup = spleenLocalToRoot(
    -spec.spleenHalfW * 0.48,
    spec.spleenHalfH * 0.42,
    spec.spleenHalfD * 0.08,
  );
  const spleenHilumMid = spleenLocalToRoot(
    -spec.spleenHalfW * 0.54,
    0.0,
    spec.spleenHalfD * 0.06,
  );
  const spleenHilumInf = spleenLocalToRoot(
    -spec.spleenHalfW * 0.44,
    -spec.spleenHalfH * 0.4,
    spec.spleenHalfD * 0.14,
  );

  const splenicConfluence = new THREE.Vector3(
    spec.spleenX * 0.68,
    THREE.MathUtils.lerp(spec.spleenY, spec.cisternaY, 0.34),
    spec.spleenZ - 0.005,
  );

  // Main sinuous pancreaticosplenic efferent trunk from central hilum -> arched retro-gastric sweep -> Cisterna Chyli
  const splenicMainTrunkCurve = createOrganicCurve([
    spleenHilumMid,
    new THREE.Vector3(
      THREE.MathUtils.lerp(spleenHilumMid.x, splenicConfluence.x, 0.52),
      spleenHilumMid.y - 0.005,
      spleenHilumMid.z - 0.006,
    ),
    splenicConfluence,
    new THREE.Vector3(
      spec.spleenX * 0.42,
      spec.cisternaY + 0.025,
      spec.cisternaZ - 0.006,
    ),
    new THREE.Vector3(
      spec.spleenX * 0.2,
      spec.cisternaY + 0.015,
      spec.cisternaZ - 0.002,
    ),
    new THREE.Vector3(0.004, spec.cisternaY + 0.003, spec.cisternaZ + 0.001),
  ]);

  // Superior polar splenic hilar branch curving down and medially into the hilar confluence
  const splenicSupBranchCurve = createOrganicCurve([
    spleenHilumSup,
    new THREE.Vector3(
      THREE.MathUtils.lerp(spleenHilumSup.x, splenicConfluence.x, 0.45),
      spleenHilumSup.y - 0.002,
      spleenHilumSup.z - 0.007,
    ),
    splenicConfluence,
  ]);

  // Inferior polar splenic hilar branch curving upward and posteriorly into the hilar confluence
  const splenicInfBranchCurve = createOrganicCurve([
    spleenHilumInf,
    new THREE.Vector3(
      THREE.MathUtils.lerp(spleenHilumInf.x, splenicConfluence.x, 0.5),
      spleenHilumInf.y - 0.003,
      spleenHilumInf.z - 0.005,
    ),
    splenicConfluence,
  ]);

  // D. Thymic mediastinal efferent arches curving smoothly over superior great vessels into venous angles
  const thymusLeftDrainCurve = createOrganicCurve([
    new THREE.Vector3(0.012 * ts, spec.thymusY + 0.008, spec.thymusZ - 0.004),
    new THREE.Vector3(0.021 * ts, spec.thymusY + 0.024, spec.thymusZ * 0.62),
    new THREE.Vector3(spec.venousAngleX * 0.78, spec.venousAngleY - 0.004, spec.venousAngleZ + 0.008),
    new THREE.Vector3(spec.venousAngleX, spec.venousAngleY, spec.venousAngleZ),
  ]);
  const thymusRightDrainCurve = createOrganicCurve([
    new THREE.Vector3(-0.012 * ts, spec.thymusY + 0.008, spec.thymusZ - 0.004),
    new THREE.Vector3(-0.021 * ts, spec.thymusY + 0.024, spec.thymusZ * 0.62),
    new THREE.Vector3(-spec.venousAngleX * 0.78, spec.venousAngleY - 0.004, spec.venousAngleZ + 0.008),
    new THREE.Vector3(-spec.venousAngleX, spec.venousAngleY, spec.venousAngleZ),
  ]);

  // Build primary thoracic duct + sculpted fusiform Cisterna Chyli + splenic hilum trunk mesh
  const primaryDuctGeos: THREE.BufferGeometry[] = [
    new THREE.TubeGeometry(
      thoracicDuctCurve,
      preset.ductTubularSegs,
      spec.ductRadius,
      preset.ductRadialSegs,
      false,
    ),
    new THREE.TubeGeometry(
      rightLymphDuctCurve,
      Math.max(14, Math.floor(preset.ductTubularSegs * 0.5)),
      spec.ductRadius * 0.84,
      preset.ductRadialSegs,
      false,
    ),
    new THREE.TubeGeometry(
      splenicMainTrunkCurve,
      preset.branchTubularSegs,
      spec.branchRadius * 1.1,
      preset.branchRadialSegs,
      false,
    ),
    new THREE.TubeGeometry(
      splenicSupBranchCurve,
      preset.plexusTubularSegs,
      spec.plexusRadius * 1.02,
      preset.plexusRadialSegs,
      false,
    ),
    new THREE.TubeGeometry(
      splenicInfBranchCurve,
      preset.plexusTubularSegs,
      spec.plexusRadius * 0.98,
      preset.plexusRadialSegs,
      false,
    ),
    createCisternaChyliGeometry(spec, preset.cisternaSegs),
  ];

  if (preset.includeFinePlexusArcs) {
    // Delicate celiac/gastrosplenic curving collateral arching from mid-splenic trunk into para-aortic axis
    const celiacSplenicArc = createOrganicCurve([
      splenicConfluence,
      new THREE.Vector3(spec.spleenX * 0.44, spec.cisternaY + 0.044, spec.cisternaZ + 0.008),
      new THREE.Vector3(0.012, spec.cisternaY + 0.042, spec.cisternaZ + 0.005),
      new THREE.Vector3(-0.003, spec.cisternaY + 0.024, spec.cisternaZ - 0.001),
    ]);
    primaryDuctGeos.push(
      new THREE.TubeGeometry(
        celiacSplenicArc,
        preset.plexusTubularSegs,
        spec.plexusRadius * 0.88,
        preset.plexusRadialSegs,
        false,
      ),
    );
  }

  const mergedPrimaryDuct = mergeNormalizedGeometries(primaryDuctGeos);
  if (mergedPrimaryDuct) {
    const ductMesh = new THREE.Mesh(mergedPrimaryDuct, thoracicDuctMat);
    ductMesh.name = 'ThoracicDuctAndCisternaChyli';
    ductMesh.userData.anatomyId = 'lymph_nodes';
    ductMesh.userData.isStatic = true;
    ductMesh.renderOrder = 3;
    lymphNetworkGroup.add(ductMesh);
  }

  // =========================================================================
  // E. BILATERAL ARCHED PLEXUSES (Cervical, Axillary/Brachial, Thoracic Wall, Iliac/Inguinal/Femoral)
  // =========================================================================
  const peripheralGeos: THREE.BufferGeometry[] = [
    new THREE.TubeGeometry(
      thymusLeftDrainCurve,
      preset.plexusTubularSegs,
      spec.plexusRadius * 1.05,
      preset.plexusRadialSegs,
      false,
    ),
    new THREE.TubeGeometry(
      thymusRightDrainCurve,
      preset.plexusTubularSegs,
      spec.plexusRadius * 1.05,
      preset.plexusRadialSegs,
      false,
    ),
  ];

  // Store bilateral curves for both anatomical node placement AND traveling bioluminescent lymph flow pulses
  const cervicalMainCurves: Record<1 | -1, THREE.CatmullRomCurve3> = {} as Record<
    1 | -1,
    THREE.CatmullRomCurve3
  >;
  const cervicalSubmandibularCurves: Record<1 | -1, THREE.CatmullRomCurve3> = {} as Record<
    1 | -1,
    THREE.CatmullRomCurve3
  >;
  const supraclavicularCurves: Record<1 | -1, THREE.CatmullRomCurve3> = {} as Record<
    1 | -1,
    THREE.CatmullRomCurve3
  >;
  const axillaryMainCurves: Record<1 | -1, THREE.CatmullRomCurve3> = {} as Record<
    1 | -1,
    THREE.CatmullRomCurve3
  >;
  const lateralThoracicCurves: Record<1 | -1, THREE.CatmullRomCurve3> = {} as Record<
    1 | -1,
    THREE.CatmullRomCurve3
  >;
  const lumbarIliacCurves: Record<1 | -1, THREE.CatmullRomCurve3> = {} as Record<
    1 | -1,
    THREE.CatmullRomCurve3
  >;
  const inguinalArcadeCurves: Record<1 | -1, THREE.CatmullRomCurve3> = {} as Record<
    1 | -1,
    THREE.CatmullRomCurve3
  >;

  const sinArm = Math.sin(spec.armAbduction);
  const cosArm = Math.cos(spec.armAbduction);

  for (const side of [1, -1] as const) {
    // 1) ARCHED CERVICAL PLEXUS:
    // Deep jugular lymphatic chain arching gently around the neck contour from venous angle to mastoid base
    const neckSpan = spec.neckTopY - spec.neckBottomY;
    const cervicalMain = createOrganicCurve([
      new THREE.Vector3(side * spec.venousAngleX, spec.venousAngleY, spec.venousAngleZ),
      new THREE.Vector3(
        side * (spec.cervicalX + 0.0055),
        spec.neckBottomY + neckSpan * 0.16,
        spec.cervicalZ + 0.004,
      ),
      new THREE.Vector3(
        side * (spec.cervicalX + 0.003),
        spec.neckBottomY + neckSpan * 0.48,
        spec.cervicalZ + 0.001,
      ),
      new THREE.Vector3(
        side * (spec.cervicalX - 0.0015),
        spec.neckBottomY + neckSpan * 0.78,
        spec.cervicalZ - 0.002,
      ),
      new THREE.Vector3(
        side * (spec.cervicalX - 0.003),
        spec.neckTopY + 0.004,
        spec.cervicalZ - 0.006,
      ),
    ]);
    cervicalMainCurves[side] = cervicalMain;
    peripheralGeos.push(
      new THREE.TubeGeometry(
        cervicalMain,
        preset.branchTubularSegs,
        spec.branchRadius * 0.96,
        preset.branchRadialSegs,
        false,
      ),
    );

    // Arched Anterior Cervical / Submandibular loop curving smoothly under the jawline contour
    const cervicalSubmandibular = createOrganicCurve([
      new THREE.Vector3(
        side * (spec.cervicalX + 0.004),
        spec.neckBottomY + neckSpan * 0.24,
        spec.cervicalZ + 0.005,
      ),
      new THREE.Vector3(
        side * (spec.submandibularX + 0.002),
        spec.neckBottomY + neckSpan * 0.56,
        spec.submandibularZ * 0.78,
      ),
      new THREE.Vector3(
        side * (spec.submandibularX - 0.003),
        spec.neckBottomY + neckSpan * 0.86,
        spec.submandibularZ,
      ),
      new THREE.Vector3(
        side * (spec.submandibularX * 0.58),
        spec.neckTopY + 0.002,
        spec.submandibularZ + 0.007,
      ),
    ]);
    cervicalSubmandibularCurves[side] = cervicalSubmandibular;
    peripheralGeos.push(
      new THREE.TubeGeometry(
        cervicalSubmandibular,
        preset.plexusTubularSegs,
        spec.plexusRadius * 0.98,
        preset.plexusRadialSegs,
        false,
      ),
    );

    // Transverse Cervical / Supraclavicular sling arching smoothly along the base of the neck above clavicle
    const supraclavicularArc = createOrganicCurve([
      new THREE.Vector3(side * spec.venousAngleX, spec.venousAngleY, spec.venousAngleZ),
      new THREE.Vector3(
        side * THREE.MathUtils.lerp(spec.venousAngleX, spec.subclavianPeakX, 0.58),
        spec.venousAngleY + 0.011,
        spec.cervicalZ + 0.006,
      ),
      new THREE.Vector3(
        side * (spec.subclavianPeakX + 0.012),
        spec.venousAngleY + 0.018,
        spec.cervicalZ - 0.006,
      ),
      new THREE.Vector3(
        side * (spec.cervicalX + 0.009),
        spec.neckBottomY + neckSpan * 0.52,
        spec.cervicalZ - 0.013,
      ),
    ]);
    supraclavicularCurves[side] = supraclavicularArc;
    peripheralGeos.push(
      new THREE.TubeGeometry(
        supraclavicularArc,
        preset.plexusTubularSegs,
        spec.plexusRadius * 0.92,
        preset.plexusRadialSegs,
        false,
      ),
    );

    // 2) ARCHED SUBCLAVIAN / AXILLARY / BRACHIAL PLEXUS (Eliminates boxy shoulder/arm angles!)
    // Flows smoothly FROM medial cubital fossa (elbow) UP the medial bicipital groove -> curving
    // seamlessly through the axillary vault -> arching over the first rib/subclavian dome -> venous angle!
    const armElbowDist = spec.upperArmLength * 0.92;
    const armMidDist = spec.upperArmLength * 0.54;
    const armProxDist = spec.upperArmLength * 0.25;
    const medialInset = sex === 'female' ? 0.012 : 0.015;

    const cubitalPt = new THREE.Vector3(
      side * (spec.shoulderX + sinArm * armElbowDist - medialInset * 1.1),
      spec.shoulderY - cosArm * armElbowDist,
      spec.shoulderZ + 0.006,
    );
    const brachialMidPt = new THREE.Vector3(
      side * (spec.shoulderX + sinArm * armMidDist - medialInset * 1.15),
      spec.shoulderY - cosArm * armMidDist,
      spec.shoulderZ + 0.003,
    );
    const brachialProxPt = new THREE.Vector3(
      side * (spec.shoulderX + sinArm * armProxDist - medialInset * 1.45),
      spec.shoulderY - cosArm * armProxDist - 0.008,
      spec.axillaryFossaZ,
    );

    // Oriented in true physiological drainage direction: Arm -> Axillary Arch -> Subclavian Dome -> Venous Angle
    const axillaryMain = createOrganicCurve([
      cubitalPt,
      brachialMidPt,
      brachialProxPt,
      new THREE.Vector3(side * spec.axillaryFossaX, spec.axillaryFossaY, spec.axillaryFossaZ + 0.002),
      new THREE.Vector3(side * spec.axillaryApexX, spec.axillaryApexY, spec.axillaryApexZ),
      new THREE.Vector3(side * spec.subclavianPeakX, spec.subclavianPeakY, spec.subclavianPeakZ),
      new THREE.Vector3(side * spec.venousAngleX, spec.venousAngleY, spec.venousAngleZ),
    ]);
    axillaryMainCurves[side] = axillaryMain;
    peripheralGeos.push(
      new THREE.TubeGeometry(
        axillaryMain,
        preset.ductTubularSegs,
        spec.branchRadius * 0.98,
        preset.branchRadialSegs,
        false,
      ),
    );

    // Sweeping Lateral Thoracic / Pectoral chest-wall arcade wrapping smoothly around the curved ribcage
    const lateralThoracic = createOrganicCurve([
      new THREE.Vector3(
        side * (spec.ribHalfW * 0.84),
        spec.cisternaY + 0.11,
        spec.ribFrontZ * 0.62,
      ),
      new THREE.Vector3(
        side * (spec.ribHalfW * 0.98),
        spec.cisternaY + 0.185,
        spec.ribFrontZ * 0.56,
      ),
      new THREE.Vector3(
        side * (spec.ribHalfW * 1.04),
        spec.axillaryFossaY - 0.048,
        spec.ribFrontZ * 0.34,
      ),
      new THREE.Vector3(
        side * THREE.MathUtils.lerp(spec.axillaryApexX, spec.axillaryFossaX, 0.55),
        spec.axillaryFossaY + 0.012,
        spec.axillaryApexZ + 0.008,
      ),
      new THREE.Vector3(side * spec.axillaryApexX, spec.axillaryApexY, spec.axillaryApexZ),
    ]);
    lateralThoracicCurves[side] = lateralThoracic;
    peripheralGeos.push(
      new THREE.TubeGeometry(
        lateralThoracic,
        preset.branchTubularSegs,
        spec.plexusRadius * 1.05,
        preset.plexusRadialSegs,
        false,
      ),
    );

    if (preset.includeFinePlexusArcs) {
      // Anterior Deltopectoral / Cephalic collector arching gracefully over anterior shoulder into infraclavicular dome
      const deltopectoralArc = createOrganicCurve([
        new THREE.Vector3(
          side * (spec.shoulderX + sinArm * armMidDist + 0.004),
          spec.shoulderY - cosArm * armMidDist + 0.018,
          spec.shoulderZ + 0.018,
        ),
        new THREE.Vector3(
          side * (spec.shoulderX - 0.012),
          spec.shoulderY - 0.042,
          spec.shoulderZ + 0.032,
        ),
        new THREE.Vector3(
          side * (spec.axillaryApexX + 0.016),
          spec.axillaryApexY + 0.016,
          spec.subclavianPeakZ + 0.018,
        ),
        new THREE.Vector3(side * spec.subclavianPeakX, spec.subclavianPeakY, spec.subclavianPeakZ),
      ]);
      peripheralGeos.push(
        new THREE.TubeGeometry(
          deltopectoralArc,
          preset.plexusTubularSegs,
          spec.plexusRadius * 0.88,
          preset.plexusRadialSegs,
          false,
        ),
      );

      // Posterior Subscapular axillary tributary curving gently around posterolateral chest wall
      const subscapularArc = createOrganicCurve([
        new THREE.Vector3(
          side * (spec.ribHalfW * 0.88),
          spec.axillaryFossaY - 0.095,
          -spec.ribFrontZ * 0.44,
        ),
        new THREE.Vector3(
          side * (spec.ribHalfW * 1.02),
          spec.axillaryFossaY - 0.038,
          -spec.ribFrontZ * 0.32,
        ),
        new THREE.Vector3(
          side * (spec.axillaryFossaX - 0.008),
          spec.axillaryFossaY + 0.006,
          spec.axillaryFossaZ - 0.012,
        ),
        new THREE.Vector3(side * spec.axillaryApexX, spec.axillaryApexY, spec.axillaryApexZ),
      ]);
      peripheralGeos.push(
        new THREE.TubeGeometry(
          subscapularArc,
          preset.plexusTubularSegs,
          spec.plexusRadius * 0.86,
          preset.plexusRadialSegs,
          false,
        ),
      );
    }

    // 3) ARCHED ILIAC, INGUINAL & FEMORAL PLEXUS (Adapts smoothly to male/female pelvic width & Q-angle)
    // Oriented in physiological ascending drainage direction: Medial Thigh -> Inguinal -> Pelvic Brim Iliac -> Cisterna Chyli
    const lumbarIliac = createOrganicCurve([
      new THREE.Vector3(side * spec.thighDrainX, spec.thighDrainY, spec.thighDrainZ),
      new THREE.Vector3(
        side * THREE.MathUtils.lerp(spec.thighDrainX, spec.inguinalX, 0.56),
        THREE.MathUtils.lerp(spec.thighDrainY, spec.inguinalY, 0.52),
        THREE.MathUtils.lerp(spec.thighDrainZ, spec.inguinalZ, 0.58) + 0.004,
      ),
      new THREE.Vector3(
        side * (spec.inguinalX + 0.003),
        spec.inguinalY - 0.02,
        spec.inguinalZ + 0.004,
      ),
      new THREE.Vector3(
        side * (spec.inguinalX - 0.01),
        spec.inguinalY + 0.022,
        spec.inguinalZ * 0.74,
      ),
      new THREE.Vector3(
        side * (spec.iliacX + 0.012),
        spec.iliacSplitY - 0.022,
        spec.iliacZ + 0.01,
      ),
      new THREE.Vector3(side * spec.iliacX, spec.iliacSplitY, spec.iliacZ),
      new THREE.Vector3(side * 0.019, spec.cisternaY - 0.026, spec.cisternaZ + 0.001),
      new THREE.Vector3(0.001, spec.cisternaY - 0.011, spec.cisternaZ),
    ]);
    lumbarIliacCurves[side] = lumbarIliac;
    peripheralGeos.push(
      new THREE.TubeGeometry(
        lumbarIliac,
        preset.ductTubularSegs,
        spec.branchRadius * 1.04,
        preset.branchRadialSegs,
        false,
      ),
    );

    // Arched Superficial Inguinal Ligament arcade curving smoothly across the anterior groin crease
    const inguinalArcade = createOrganicCurve([
      new THREE.Vector3(
        side * (spec.inguinalX - 0.032),
        spec.inguinalY - 0.009,
        spec.inguinalZ + 0.009,
      ),
      new THREE.Vector3(
        side * (spec.inguinalX - 0.008),
        spec.inguinalY + 0.002,
        spec.inguinalZ + 0.008,
      ),
      new THREE.Vector3(
        side * (spec.inguinalX + 0.012),
        spec.inguinalY + 0.014,
        spec.inguinalZ + 0.001,
      ),
      new THREE.Vector3(
        side * (spec.inguinalX + 0.028),
        spec.inguinalY + 0.027,
        spec.inguinalZ - 0.012,
      ),
    ]);
    inguinalArcadeCurves[side] = inguinalArcade;
    peripheralGeos.push(
      new THREE.TubeGeometry(
        inguinalArcade,
        preset.plexusTubularSegs,
        spec.plexusRadius * 1.02,
        preset.plexusRadialSegs,
        false,
      ),
    );

    if (preset.includeFinePlexusArcs) {
      // Anteromedial great saphenous accessory thigh collector sweeping into vertical inguinal chain
      const saphenousCollector = createOrganicCurve([
        new THREE.Vector3(
          side * (spec.thighDrainX - 0.016),
          spec.thighDrainY + 0.035,
          spec.thighDrainZ + 0.012,
        ),
        new THREE.Vector3(
          side * (spec.thighDrainX - 0.012),
          THREE.MathUtils.lerp(spec.thighDrainY, spec.inguinalY, 0.54),
          spec.thighDrainZ + 0.022,
        ),
        new THREE.Vector3(
          side * (spec.inguinalX - 0.014),
          spec.inguinalY - 0.024,
          spec.inguinalZ + 0.011,
        ),
        new THREE.Vector3(
          side * (spec.inguinalX - 0.006),
          spec.inguinalY + 0.002,
          spec.inguinalZ + 0.008,
        ),
      ]);
      peripheralGeos.push(
        new THREE.TubeGeometry(
          saphenousCollector,
          preset.plexusTubularSegs,
          spec.plexusRadius * 0.86,
          preset.plexusRadialSegs,
          false,
        ),
      );

      // Internal iliac / pelvic sidewall curving tributary feeding into common iliac junction
      const pelvicSidewallArc = createOrganicCurve([
        new THREE.Vector3(side * (spec.iliacX * 0.72), spec.inguinalY - 0.006, spec.iliacZ - 0.014),
        new THREE.Vector3(side * (spec.iliacX * 0.98), spec.iliacSplitY - 0.032, spec.iliacZ - 0.01),
        new THREE.Vector3(side * spec.iliacX, spec.iliacSplitY, spec.iliacZ),
      ]);
      peripheralGeos.push(
        new THREE.TubeGeometry(
          pelvicSidewallArc,
          preset.plexusTubularSegs,
          spec.plexusRadius * 0.84,
          preset.plexusRadialSegs,
          false,
        ),
      );
    }
  }

  const mergedPeripheral = mergeNormalizedGeometries(peripheralGeos);
  if (mergedPeripheral) {
    const peripheralMesh = new THREE.Mesh(mergedPeripheral, vesselNetworkMat);
    peripheralMesh.name = 'LymphaticDrainageVessels';
    peripheralMesh.userData.anatomyId = 'lymph_nodes';
    peripheralMesh.userData.isStatic = true;
    peripheralMesh.renderOrder = 2;
    lymphNetworkGroup.add(peripheralMesh);
  }

  // =========================================================================
  // 4. BEAN-SHAPED LYMPH NODE CLUSTERS (Aligned Organically Along Plexus Curves)
  // =========================================================================
  const nodeRecords: LymphNodeRecord[] = [];
  const addNodeOnCurve = (
    curve: THREE.CatmullRomCurve3,
    t: number,
    region: NodeRegion,
    scaleMult: number,
    offsetX = 0,
    offsetY = 0,
    offsetZ = 0,
    swellOverride?: number,
  ) => {
    const pt = curve.getPointAt(clamp01(t));
    pt.x += offsetX;
    pt.y += offsetY;
    pt.z += offsetZ;
    const tan = curve.getTangentAt(clamp01(t)).normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(_upAxis, tan);
    const swellWeight = swellOverride ?? (region === 'central' ? 0.76 : 1.0);
    nodeRecords.push({
      position: pt,
      quaternion: q,
      baseScale: new THREE.Vector3(scaleMult, scaleMult * 1.06, scaleMult * 0.94),
      region,
      swellWeight,
      phaseOffset: nodeRecords.length * 0.63,
    });
  };

  for (const side of [1, -1] as const) {
    // Cervical (Neck) clusters — 6 nodes per side along deep jugular, submandibular & supraclavicular arches
    const cMain = cervicalMainCurves[side];
    const cSub = cervicalSubmandibularCurves[side];
    const cSupra = supraclavicularCurves[side];
    addNodeOnCurve(cMain, 0.24, 'cervical', 0.96, side * 0.001, 0, 0.002);
    addNodeOnCurve(cMain, 0.48, 'cervical', 1.08, side * 0.002, 0, 0.001);
    addNodeOnCurve(cMain, 0.74, 'cervical', 1.12, -side * 0.001, 0, 0.002);
    addNodeOnCurve(cSub, 0.52, 'cervical', 0.96, 0, 0, 0.002);
    addNodeOnCurve(cSub, 0.84, 'cervical', 1.04, 0, 0, 0.002); // Submandibular sentinel node
    addNodeOnCurve(cSupra, 0.46, 'cervical', 0.94, 0, 0.001, 0.002); // Supraclavicular node

    // Axillary (Armpit) clusters — 7 nodes per side hugging subclavian-axillary dome & lateral thoracic arc
    const axMain = axillaryMainCurves[side];
    const latThor = lateralThoracicCurves[side];
    addNodeOnCurve(axMain, 0.78, 'axillary', 0.98, 0, 0.001, 0.003); // Apical axillary
    addNodeOnCurve(axMain, 0.64, 'axillary', 1.14, 0, -0.002, 0.003); // Central axillary
    addNodeOnCurve(axMain, 0.52, 'axillary', 1.08, 0, -0.002, 0.002); // Lateral axillary
    addNodeOnCurve(axMain, 0.36, 'axillary', 0.94, 0, 0, 0.002); // Proximal brachial
    addNodeOnCurve(latThor, 0.78, 'axillary', 1.06, 0, -0.002, 0.003); // Pectoral axillary
    addNodeOnCurve(latThor, 0.58, 'axillary', 0.98, side * 0.001, 0, 0.003); // Anterior thoracic wall
    addNodeOnCurve(axMain, 0.58, 'axillary', 0.95, -side * 0.003, -0.006, -0.007); // Subscapular node

    // Inguinal (Groin) clusters — 6 nodes per side forming curved horizontal & vertical T-chain
    const ingArc = inguinalArcadeCurves[side];
    const lowerTrunk = lumbarIliacCurves[side];
    addNodeOnCurve(ingArc, 0.14, 'inguinal', 0.98, 0, 0, 0.002);
    addNodeOnCurve(ingArc, 0.42, 'inguinal', 1.12, 0, 0, 0.002);
    addNodeOnCurve(ingArc, 0.68, 'inguinal', 1.06, 0, 0, 0.002);
    addNodeOnCurve(ingArc, 0.9, 'inguinal', 0.94, 0, 0, 0.001);
    addNodeOnCurve(lowerTrunk, 0.38, 'inguinal', 1.04, 0, 0, 0.003); // Vertical superficial inguinal
    addNodeOnCurve(lowerTrunk, 0.28, 'inguinal', 0.92, 0, 0, 0.002); // Inferior femoral checkpoint

    // Iliac / Para-aortic / Mediastinal central abdominal & thoracic checkpoints — 3 per side
    addNodeOnCurve(lowerTrunk, 0.72, 'central', 0.94, 0, 0, 0.003); // External / Common Iliac
    addNodeOnCurve(lowerTrunk, 0.88, 'central', 0.9, 0, 0, 0.004); // Para-aortic lumbar
    const medT = side === 1 ? 0.66 : 0.32;
    const medCurve = side === 1 ? thoracicDuctCurve : rightLymphDuctCurve;
    addNodeOnCurve(medCurve, medT, 'central', 0.88, side * 0.006, 0, 0.006); // Mediastinal checkpoint
  }

  // Dedicated Splenic Hilar & Pancreaticosplenic sentinel nodes along the curved splenic hilum vessels
  addNodeOnCurve(splenicMainTrunkCurve, 0.22, 'central', 0.92, 0, 0.002, 0.003, 0.94);
  addNodeOnCurve(splenicMainTrunkCurve, 0.56, 'central', 0.9, 0, 0.002, 0.003, 0.9);
  addNodeOnCurve(splenicSupBranchCurve, 0.48, 'central', 0.82, 0, 0.001, 0.002, 0.92);

  const nodeGeo = createBeanLymphNodeGeometry(spec.nodeRadius, preset.nodeSegs);
  const nodeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'), // Multiplied cleanly by per-instance color
    emissive: NODE_CALM_EMISSIVE.clone(),
    emissiveIntensity: 0.62,
    roughness: 0.24,
    metalness: 0.05,
    clearcoat: 0.85,
    clearcoatRoughness: 0.18,
    transparent: true,
    opacity: 0.92,
    depthWrite: true,
  });
  nodeMat.userData = { lodBaseOpacity: 0.92, lodSolidDepthWrite: true };

  const nodeInstancedMesh = new THREE.InstancedMesh(
    nodeGeo,
    nodeMat,
    nodeRecords.length,
  );
  nodeInstancedMesh.name = 'LymphNodesInstancedMesh';
  nodeInstancedMesh.userData.anatomyId = 'lymph_nodes';
  nodeInstancedMesh.userData.isDynamic = true;
  nodeInstancedMesh.frustumCulled = false;
  nodeInstancedMesh.renderOrder = 3;
  lymphNetworkGroup.add(nodeInstancedMesh);

  // Translucent reactive immune-alert halo around each lymph node (glows softly during swelling)
  const nodeHaloGeo = new THREE.SphereGeometry(
    spec.nodeRadius * 1.48,
    Math.max(8, preset.nodeSegs - 2),
    Math.max(6, preset.nodeSegs - 4),
  );
  const nodeHaloMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: NODE_ALERT_MAGENTA.clone(),
    emissiveIntensity: 1.15,
    roughness: 0.3,
    metalness: 0.02,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  nodeHaloMat.userData = { lodBaseOpacity: 0.36, lodSolidDepthWrite: false };

  const nodeHaloInstancedMesh = new THREE.InstancedMesh(
    nodeHaloGeo,
    nodeHaloMat,
    nodeRecords.length,
  );
  nodeHaloInstancedMesh.name = 'LymphNodesImmuneAlertHalos';
  nodeHaloInstancedMesh.userData.anatomyId = 'lymph_nodes';
  nodeHaloInstancedMesh.userData.isDynamic = true;
  nodeHaloInstancedMesh.frustumCulled = false;
  nodeHaloInstancedMesh.renderOrder = 4;
  lymphNetworkGroup.add(nodeHaloInstancedMesh);

  // =========================================================================
  // 5. TRAVELING LYMPH FLOW PULSE WAVES (Along Thoracic Duct, Iliac, Splenic & Axillary Arches)
  // =========================================================================
  const flowCurves: THREE.CatmullRomCurve3[] = [
    thoracicDuctCurve,
    lumbarIliacCurves[1],
    lumbarIliacCurves[-1],
    splenicMainTrunkCurve,
    axillaryMainCurves[1],
    axillaryMainCurves[-1],
  ];
  const flowPulseRecords: FlowPulseRecord[] = [];
  for (let i = 0; i < preset.flowPulseCount; i += 1) {
    // Weighted distribution favoring thoracic duct (0), lumbar-iliac (1, 2), splenic hilum (3), and axillary arches (4, 5)
    const slot = i % 7;
    const curveIndex = slot === 6 ? 0 : slot;
    flowPulseRecords.push({
      curveIndex,
      phaseOffset: (i / preset.flowPulseCount) % 1,
      speedMultiplier:
        curveIndex === 0 ? 1.14 : curveIndex === 3 ? 1.28 : curveIndex >= 4 ? 0.96 : 0.9,
      baseRadius: curveIndex === 0 ? 1.15 : curveIndex === 3 ? 0.92 : 0.9,
    });
  }

  const flowPulseGeo = new THREE.SphereGeometry(
    spec.ductRadius * 1.42,
    Math.max(6, preset.branchRadialSegs + 1),
    Math.max(5, preset.branchRadialSegs),
  );
  flowPulseGeo.scale(0.86, 1.55, 0.86);

  const flowPulseMat = new THREE.MeshStandardMaterial({
    color: NODE_CALM_LIME.clone(),
    emissive: VESSEL_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 1.15,
    roughness: 0.18,
    metalness: 0.04,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  });
  flowPulseMat.userData = { lodBaseOpacity: 0.88, lodSolidDepthWrite: false };

  const flowPulseInstancedMesh = new THREE.InstancedMesh(
    flowPulseGeo,
    flowPulseMat,
    flowPulseRecords.length,
  );
  flowPulseInstancedMesh.name = 'LymphaticFlowPulsesInstancedMesh';
  flowPulseInstancedMesh.userData.anatomyId = 'lymph_nodes';
  flowPulseInstancedMesh.userData.isDynamic = true;
  flowPulseInstancedMesh.frustumCulled = false;
  flowPulseInstancedMesh.renderOrder = 4;
  lymphNetworkGroup.add(flowPulseInstancedMesh);

  const refs: LymphaticMacroRefs = {
    elapsed: 0,
    flowClock: 0,
    visualInfectionNorm: 0,
    visualActivationNorm: 0,
    thymusPivot,
    thymusMat,
    thymusCoreMat,
    spleenPivot,
    spleenMat,
    spleenCoreMat,
    thoracicDuctMat,
    vesselNetworkMat,
    nodeInstancedMesh,
    nodeMat,
    nodeHaloInstancedMesh,
    nodeHaloMat,
    nodeRecords,
    flowCurves,
    flowPulseInstancedMesh,
    flowPulseMat,
    flowPulseRecords,
  };

  root.userData.lymphaticRefs = refs;
  freezeStaticTransforms(root);

  // Initialize instance matrices, colors & bounding spheres cleanly
  updateLymphaticMacro(root, 0, 0, null);
  nodeInstancedMesh.computeBoundingSphere();
  nodeHaloInstancedMesh.computeBoundingSphere();
  flowPulseInstancedMesh.computeBoundingSphere();

  return root;
}

export function updateLymphaticMacro(
  group: THREE.Group,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null,
): void {
  const refs = group.userData.lymphaticRefs as LymphaticMacroRefs | undefined;
  if (!refs) return;

  const safeDt = dt > 0 ? Math.min(dt, 0.1) : 0;
  refs.elapsed += safeDt;

  const isArrest =
    physiologyEngine.ecgRhythm === 'arrest' ||
    physiologyEngine.status === 'arrest' ||
    physiologyEngine.bpm <= 0;

  const rawInfection = physiologyEngine.infectionLevel;
  const rawActivation = physiologyEngine.immuneActivation;

  // Reactive immune alert drives swelling smoothly when infectionLevel > 25 or immuneActivation > 40
  const infectionDrive = clamp01((rawInfection - 15) / 65);
  const activationDrive = clamp01((rawActivation - 28) / 62);
  const targetAlert = Math.max(
    rawInfection > 25 ? Math.max(0.28, infectionDrive) : infectionDrive * 0.5,
    rawActivation > 40 ? Math.max(0.28, activationDrive) : activationDrive * 0.45,
  );

  if (safeDt > 0) {
    refs.visualInfectionNorm = THREE.MathUtils.damp(
      refs.visualInfectionNorm,
      clamp01(rawInfection / 80),
      4.5,
      safeDt,
    );
    refs.visualActivationNorm = THREE.MathUtils.damp(
      refs.visualActivationNorm,
      clamp01(targetAlert),
      4.2,
      safeDt,
    );
  } else {
    refs.visualInfectionNorm = clamp01(rawInfection / 80);
    refs.visualActivationNorm = clamp01(targetAlert);
  }

  const infectionNorm = refs.visualInfectionNorm;
  const alertNorm = refs.visualActivationNorm;
  const colorBlend = safeDt > 0 ? 1 - Math.exp(-7.5 * safeDt) : 1;

  const wholeSystemSelected = selectedAnatomyId === 'immune';
  const spleenSelected = selectedAnatomyId === 'spleen';
  const thymusSelected = selectedAnatomyId === 'thymus';
  const nodesSelected = selectedAnatomyId === 'lymph_nodes';

  const calmShimmer = 0.5 + 0.5 * Math.sin(refs.elapsed * 2.1);
  const alertPulse = 0.5 + 0.5 * Math.sin(refs.elapsed * (4.2 + alertNorm * 3.8));

  // =========================================================================
  // 1. THYMUS — Calm emerald-mint pulse; brightens with T-cell mobilization
  // =========================================================================
  const thymusBreath = isArrest
    ? 0.992
    : 1.0 + pulse * 0.015 + alertNorm * (0.045 + 0.025 * alertPulse);
  refs.thymusPivot.scale.setScalar(thymusBreath);

  SCRATCH_COLOR.copy(THYMUS_BASE_COLOR);
  _emissiveScratch.copy(THYMUS_EMISSIVE_COLOR);
  if (alertNorm > 0.02) {
    _emissiveScratch.lerp(
      THYMUS_ALERT_EMISSIVE,
      alertNorm * (0.36 + 0.24 * alertPulse),
    );
  }
  let thymusEmissiveIntensity = isArrest
    ? 0.2
    : 0.52 + calmShimmer * 0.16 + alertNorm * (0.54 + 0.26 * alertPulse);

  if (thymusSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, 0.36);
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, 0.78);
    thymusEmissiveIntensity = Math.max(thymusEmissiveIntensity + 0.42, 1.28 + pulse * 0.24);
  } else if (wholeSystemSelected) {
    _emissiveScratch.lerp(SELECTION_CYAN_COLOR, 0.36);
    thymusEmissiveIntensity += 0.26;
  }

  refs.thymusMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.thymusMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.thymusMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(
          refs.thymusMat.emissiveIntensity,
          thymusEmissiveIntensity,
          9.0,
          safeDt,
        )
      : thymusEmissiveIntensity;

  refs.thymusCoreMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.thymusCoreMat.emissiveIntensity = refs.thymusMat.emissiveIntensity * 1.18;

  // =========================================================================
  // 2. SPLEEN — Violet-jade crescent filter; swells subtly & pulses crimson-magenta during infection
  // =========================================================================
  const spleenScale = isArrest
    ? 0.992
    : 1.0 + pulse * (0.016 + alertNorm * 0.02) + alertNorm * (0.075 + 0.03 * alertPulse);
  refs.spleenPivot.scale.setScalar(spleenScale);

  SCRATCH_COLOR.copy(SPLEEN_BASE_COLOR);
  _emissiveScratch.copy(SPLEEN_EMISSIVE_COLOR);
  if (alertNorm > 0.02) {
    SCRATCH_COLOR.lerp(SPLEEN_ALERT_BASE, alertNorm * 0.65);
    _emissiveScratch.lerp(
      SPLEEN_ALERT_EMISSIVE,
      alertNorm * (0.68 + 0.26 * alertPulse),
    );
  }

  let spleenEmissiveIntensity = isArrest
    ? 0.18
    : 0.42 +
      calmShimmer * 0.16 +
      pulse * 0.14 +
      alertNorm * (0.66 + 0.34 * alertPulse);

  if (spleenSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, 0.34);
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, 0.78);
    spleenEmissiveIntensity = Math.max(spleenEmissiveIntensity + 0.44, 1.3 + pulse * 0.24);
  } else if (wholeSystemSelected) {
    _emissiveScratch.lerp(SELECTION_CYAN_COLOR, 0.34);
    spleenEmissiveIntensity += 0.24;
  }

  refs.spleenMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.spleenMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.spleenMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(
          refs.spleenMat.emissiveIntensity,
          spleenEmissiveIntensity,
          9.0,
          safeDt,
        )
      : spleenEmissiveIntensity;

  refs.spleenCoreMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.spleenCoreMat.emissiveIntensity = refs.spleenMat.emissiveIntensity * 1.22;

  // =========================================================================
  // 3. LYMPHATIC VESSELS & THORACIC DUCT SHIMMER
  // =========================================================================
  SCRATCH_COLOR.copy(VESSEL_BASE_COLOR);
  _emissiveScratch.copy(VESSEL_EMISSIVE_COLOR);
  if (alertNorm > 0.02) {
    SCRATCH_COLOR.lerp(VESSEL_ALERT_BASE, alertNorm * 0.52);
    _emissiveScratch.lerp(
      VESSEL_ALERT_EMISSIVE,
      alertNorm * (0.55 + 0.28 * alertPulse),
    );
  }

  let ductIntensity = isArrest
    ? 0.18
    : 0.56 + calmShimmer * 0.22 + alertNorm * (0.64 + 0.32 * alertPulse);
  let branchIntensity = isArrest
    ? 0.15
    : 0.44 + calmShimmer * 0.16 + alertNorm * (0.5 + 0.26 * alertPulse);

  if (nodesSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, 0.34);
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, 0.76);
    ductIntensity = Math.max(ductIntensity + 0.42, 1.28);
    branchIntensity = Math.max(branchIntensity + 0.36, 1.12);
  } else if (wholeSystemSelected) {
    _emissiveScratch.lerp(SELECTION_CYAN_COLOR, 0.35);
    ductIntensity += 0.25;
    branchIntensity += 0.22;
  }

  refs.thoracicDuctMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.thoracicDuctMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.thoracicDuctMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(refs.thoracicDuctMat.emissiveIntensity, ductIntensity, 9.0, safeDt)
      : ductIntensity;

  refs.vesselNetworkMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.vesselNetworkMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.vesselNetworkMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(refs.vesselNetworkMat.emissiveIntensity, branchIntensity, 9.0, safeDt)
      : branchIntensity;

  // =========================================================================
  // 4. REACTIVE LYMPH NODE SWELLING (up to 1.45x) & AMBER-MAGENTA ALERT GLOW
  // =========================================================================
  _alertMixScratch
    .copy(NODE_ALERT_AMBER)
    .lerp(NODE_ALERT_MAGENTA, 0.42 + 0.45 * alertPulse);
  if (infectionNorm > 0.7) {
    _alertMixScratch.lerp(NODE_ALERT_CRIMSON, (infectionNorm - 0.7) * 0.9);
  }

  _emissiveScratch.copy(NODE_CALM_EMISSIVE);
  if (alertNorm > 0.02) {
    _emissiveScratch.lerp(_alertMixScratch, alertNorm * 0.92);
  }
  let nodeEmissiveIntensity = isArrest
    ? 0.2
    : 0.56 + calmShimmer * 0.18 + alertNorm * (0.88 + 0.42 * alertPulse);

  if (nodesSelected) {
    _emissiveScratch.lerp(SELECTION_GLOW_COLOR, 0.72);
    nodeEmissiveIntensity = Math.max(nodeEmissiveIntensity + 0.42, 1.38 + pulse * 0.22);
  } else if (wholeSystemSelected) {
    _emissiveScratch.lerp(SELECTION_CYAN_COLOR, 0.35);
    nodeEmissiveIntensity += 0.24;
  }

  refs.nodeMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.nodeMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(
          refs.nodeMat.emissiveIntensity,
          nodeEmissiveIntensity,
          9.0,
          safeDt,
        )
      : nodeEmissiveIntensity;

  // Halo visibility & radiance (appears smoothly as lymph nodes swell during infection)
  const haloBaseAlpha =
    alertNorm > 0.06 ? clamp01((alertNorm - 0.05) * 0.42 * (0.75 + 0.25 * alertPulse)) : 0;
  refs.nodeHaloMat.userData.lodBaseOpacity = haloBaseAlpha;
  refs.nodeHaloMat.opacity = haloBaseAlpha;
  refs.nodeHaloMat.emissive.lerp(_alertMixScratch, colorBlend);
  refs.nodeHaloMat.emissiveIntensity = 1.05 + alertNorm * (0.85 + 0.45 * alertPulse);
  refs.nodeHaloInstancedMesh.visible = haloBaseAlpha > 0.01;

  for (let i = 0; i < refs.nodeRecords.length; i += 1) {
    const rec = refs.nodeRecords[i];
    const localWave = 0.5 + 0.5 * Math.sin(refs.elapsed * (3.6 + alertNorm * 3.2) + rec.phaseOffset);

    // Swell smoothly up to 1.45x in cervical, axillary & inguinal checkpoints during active infection/immune mobilization
    const swellFactor =
      1.0 +
      alertNorm * rec.swellWeight * (0.41 + 0.045 * localWave) +
      (isArrest ? 0 : pulse * 0.015);

    _dummyScale.copy(rec.baseScale).multiplyScalar(swellFactor);
    _dummyMatrix.compose(rec.position, rec.quaternion, _dummyScale);
    refs.nodeInstancedMesh.setMatrixAt(i, _dummyMatrix);

    // Per-instance color transitions smoothly from calm emerald-lime to glowing amber-magenta
    _nodeColorScratch
      .copy(NODE_CALM_BASE)
      .lerp(NODE_CALM_LIME, 0.22 * localWave);
    if (alertNorm > 0.02) {
      _nodeColorScratch.lerp(
        _alertMixScratch,
        clamp01(alertNorm * rec.swellWeight * (0.82 + 0.18 * localWave)),
      );
    }
    if (nodesSelected) {
      _nodeColorScratch.lerp(SELECTION_TINT_COLOR, 0.36);
    }
    refs.nodeInstancedMesh.setColorAt(i, _nodeColorScratch);

    if (refs.nodeHaloInstancedMesh.visible) {
      _dummyScale
        .copy(rec.baseScale)
        .multiplyScalar(swellFactor * (1.16 + 0.14 * localWave));
      _dummyMatrix.compose(rec.position, rec.quaternion, _dummyScale);
      refs.nodeHaloInstancedMesh.setMatrixAt(i, _dummyMatrix);

      _haloColorScratch.copy(_alertMixScratch);
      refs.nodeHaloInstancedMesh.setColorAt(i, _haloColorScratch);
    }
  }
  refs.nodeInstancedMesh.instanceMatrix.needsUpdate = true;
  if (refs.nodeInstancedMesh.instanceColor) {
    refs.nodeInstancedMesh.instanceColor.needsUpdate = true;
  }
  if (refs.nodeHaloInstancedMesh.visible) {
    refs.nodeHaloInstancedMesh.instanceMatrix.needsUpdate = true;
    if (refs.nodeHaloInstancedMesh.instanceColor) {
      refs.nodeHaloInstancedMesh.instanceColor.needsUpdate = true;
    }
  }

  // =========================================================================
  // 5. ACCELERATING PULSE WAVES ALONG THORACIC DUCT, ILIAC, SPLENIC & AXILLARY ARCHES
  // =========================================================================
  if (!isArrest) {
    // Calm slow lymph flow at baseline; accelerates markedly during immune mobilization
    const flowSpeed = 0.16 + alertNorm * 0.58 + infectionNorm * 0.24;
    refs.flowClock += flowSpeed * safeDt;
  }

  _pulseColorScratch.copy(NODE_CALM_LIME);
  if (alertNorm > 0.02) {
    _pulseColorScratch.lerp(_alertMixScratch, alertNorm * 0.85);
  }
  if (nodesSelected) {
    _pulseColorScratch.lerp(SELECTION_CYAN_COLOR, 0.65);
  }
  refs.flowPulseMat.color.lerp(_pulseColorScratch, colorBlend);
  refs.flowPulseMat.emissive.lerp(_pulseColorScratch, colorBlend);
  refs.flowPulseMat.emissiveIntensity = isArrest
    ? 0.2
    : 0.92 + alertNorm * (0.95 + 0.4 * alertPulse);

  for (let i = 0; i < refs.flowPulseRecords.length; i += 1) {
    const rec = refs.flowPulseRecords[i];
    const curve = refs.flowCurves[rec.curveIndex];
    const u = (rec.phaseOffset + refs.flowClock * rec.speedMultiplier) % 1;

    curve.getPointAt(u, SCRATCH_VEC3);
    curve.getTangentAt(u, _tangentScratch).normalize();
    _dummyQuat.setFromUnitVectors(_upAxis, _tangentScratch);

    // Smooth entry/exit taper at curve ends
    const edgeFade = Math.sin(u * Math.PI);
    const pulseScale =
      rec.baseRadius *
      (0.58 + 0.58 * edgeFade) *
      (1.0 + alertNorm * 0.34);
    _dummyScale.setScalar(pulseScale);
    _dummyMatrix.compose(SCRATCH_VEC3, _dummyQuat, _dummyScale);
    refs.flowPulseInstancedMesh.setMatrixAt(i, _dummyMatrix);
  }
  refs.flowPulseInstancedMesh.instanceMatrix.needsUpdate = true;
}
