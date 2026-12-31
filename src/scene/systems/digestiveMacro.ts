import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';
import {
  SCRATCH_COLOR,
  SCRATCH_VEC3,
  freezeStaticTransforms,
} from '../memoryUtils';

interface DigestiveQualityPreset {
  esophagusTubularSegs: number;
  esophagusRadialSegs: number;
  esophagusBandCount: number;
  stomachTubularSegs: number;
  stomachRadialSegs: number;
  sphereWidthSegs: number;
  sphereHeightSegs: number;
  latheRadialSegs: number;
  smallIntestineTubularSegs: number;
  smallIntestineRadialSegs: number;
  largeIntestineTubularSegs: number;
  largeIntestineRadialSegs: number;
  haustraCount: number;
  liverSegs: number;
  gallbladderLatheSegs: number;
  bilePulseCount: number;
  pancreasTubularSegs: number;
  pancreasRadialSegs: number;
  pancreasIsletCount: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, DigestiveQualityPreset> = {
  low: {
    esophagusTubularSegs: 30,
    esophagusRadialSegs: 10,
    esophagusBandCount: 4,
    stomachTubularSegs: 28,
    stomachRadialSegs: 14,
    sphereWidthSegs: 16,
    sphereHeightSegs: 12,
    latheRadialSegs: 12,
    smallIntestineTubularSegs: 136,
    smallIntestineRadialSegs: 8,
    largeIntestineTubularSegs: 68,
    largeIntestineRadialSegs: 12,
    haustraCount: 20,
    liverSegs: 24,
    gallbladderLatheSegs: 12,
    bilePulseCount: 3,
    pancreasTubularSegs: 20,
    pancreasRadialSegs: 10,
    pancreasIsletCount: 4,
  },
  medium: {
    esophagusTubularSegs: 44,
    esophagusRadialSegs: 14,
    esophagusBandCount: 5,
    stomachTubularSegs: 42,
    stomachRadialSegs: 20,
    sphereWidthSegs: 22,
    sphereHeightSegs: 18,
    latheRadialSegs: 16,
    smallIntestineTubularSegs: 210,
    smallIntestineRadialSegs: 10,
    largeIntestineTubularSegs: 96,
    largeIntestineRadialSegs: 16,
    haustraCount: 28,
    liverSegs: 34,
    gallbladderLatheSegs: 16,
    bilePulseCount: 4,
    pancreasTubularSegs: 30,
    pancreasRadialSegs: 14,
    pancreasIsletCount: 5,
  },
  high: {
    esophagusTubularSegs: 60,
    esophagusRadialSegs: 18,
    esophagusBandCount: 6,
    stomachTubularSegs: 58,
    stomachRadialSegs: 26,
    sphereWidthSegs: 30,
    sphereHeightSegs: 24,
    latheRadialSegs: 22,
    smallIntestineTubularSegs: 296,
    smallIntestineRadialSegs: 13,
    largeIntestineTubularSegs: 132,
    largeIntestineRadialSegs: 20,
    haustraCount: 36,
    liverSegs: 44,
    gallbladderLatheSegs: 22,
    bilePulseCount: 5,
    pancreasTubularSegs: 42,
    pancreasRadialSegs: 18,
    pancreasIsletCount: 6,
  },
};

interface DigestiveSexSpec {
  // Esophagus coordinates: descends behind trachea and pierces diaphragm smoothly into cardia
  pharynxTopY: number;
  hiatusY: number;
  cardiaY: number;
  esophagusZ: number;
  esophagusRadius: number;
  cardiaX: number;
  cardiaZ: number;

  // Stomach coordinates: J-shaped muscular pouch tucked on anatomical left (+X) beneath diaphragm
  stomachCenterX: number;
  stomachCenterY: number;
  stomachCenterZ: number;
  fundusPeakY: number;
  greaterCurvatureX: number;
  antrumBottomY: number;
  pylorusX: number;
  pylorusY: number;
  pylorusZ: number;
  stomachBodyRadius: number;

  // Abdominal & pelvic bowl framing for Small & Large Intestines
  abdomenCenterY: number;
  abdomenCenterZ: number;
  colonFrameHalfW: number;
  colonTransverseY: number;
  colonCecumY: number;
  colonSigmoidY: number;
  rectumBottomY: number;
  colonRadius: number;

  smallCoilHalfW: number;
  smallCoilTopY: number;
  smallCoilBottomY: number;
  smallIntestineRadius: number;

  // Phase 35: Accessory Digestive Organs (Full-Size Bi-Lobed Liver, Gallbladder & Pancreas)
  liverCenterX: number;
  liverCenterY: number;
  liverCenterZ: number;
  liverHalfW: number;
  liverHalfH: number;
  liverHalfD: number;

  gallbladderX: number;
  gallbladderY: number;
  gallbladderZ: number;
  gallbladderScale: number;
  duodenumPapillaX: number;
  duodenumPapillaY: number;
  duodenumPapillaZ: number;

  pancreasHeadX: number;
  pancreasHeadY: number;
  pancreasHeadZ: number;
  pancreasTailX: number;
  pancreasTailY: number;
  pancreasTailZ: number;
  pancreasRadius: number;
}

const MALE_DIGESTIVE_SPEC: DigestiveSexSpec = {
  pharynxTopY: 1.485,
  hiatusY: 1.12,
  cardiaY: 1.078,
  esophagusZ: -0.008,
  esophagusRadius: 0.0082,
  cardiaX: 0.02,
  cardiaZ: 0.006,

  stomachCenterX: 0.048,
  stomachCenterY: 1.036,
  stomachCenterZ: 0.014,
  fundusPeakY: 1.098,
  greaterCurvatureX: 0.082,
  antrumBottomY: 0.992,
  pylorusX: 0.002,
  pylorusY: 1.01,
  pylorusZ: 0.015,
  stomachBodyRadius: 0.0255,

  abdomenCenterY: 0.914,
  abdomenCenterZ: 0.015,
  colonFrameHalfW: 0.072,
  colonTransverseY: 0.984,
  colonCecumY: 0.862,
  colonSigmoidY: 0.836,
  rectumBottomY: 0.794,
  colonRadius: 0.0144,

  smallCoilHalfW: 0.05,
  smallCoilTopY: 0.958,
  smallCoilBottomY: 0.85,
  smallIntestineRadius: 0.0082,

  // Full-size bi-lobed wedge liver occupying RUQ (-0.122 to +0.056 across midline over upper-front stomach)
  liverCenterX: -0.036,
  liverCenterY: 1.078,
  liverCenterZ: 0.022,
  liverHalfW: 0.088,
  liverHalfH: 0.064,
  liverHalfD: 0.046,

  // Gallbladder nestled cleanly inside right inferior visceral fossa under enlarged liver
  gallbladderX: -0.048,
  gallbladderY: 1.014,
  gallbladderZ: 0.033,
  gallbladderScale: 1.0,
  duodenumPapillaX: -0.023,
  duodenumPapillaY: 0.98,
  duodenumPapillaZ: 0.007,

  // Pancreas tucked retroperitoneally behind/below sculpted stomach curve
  pancreasHeadX: -0.014,
  pancreasHeadY: 0.982,
  pancreasHeadZ: 0.001,
  pancreasTailX: 0.062,
  pancreasTailY: 1.014,
  pancreasTailZ: -0.009,
  pancreasRadius: 0.0114,
};

const FEMALE_DIGESTIVE_SPEC: DigestiveSexSpec = {
  pharynxTopY: 1.434,
  hiatusY: 1.09,
  cardiaY: 1.05,
  esophagusZ: -0.007,
  esophagusRadius: 0.0073,
  cardiaX: 0.017,
  cardiaZ: 0.005,

  stomachCenterX: 0.041,
  stomachCenterY: 1.01,
  stomachCenterZ: 0.012,
  fundusPeakY: 1.068,
  greaterCurvatureX: 0.069,
  antrumBottomY: 0.97,
  pylorusX: 0.002,
  pylorusY: 0.986,
  pylorusZ: 0.013,
  stomachBodyRadius: 0.022,

  // Slenderer female waist tapering gracefully into wider pelvic bowl
  abdomenCenterY: 0.894,
  abdomenCenterZ: 0.013,
  colonFrameHalfW: 0.062,
  colonTransverseY: 0.958,
  colonCecumY: 0.85,
  colonSigmoidY: 0.824,
  rectumBottomY: 0.786,
  colonRadius: 0.0126,

  smallCoilHalfW: 0.043,
  smallCoilTopY: 0.934,
  smallCoilBottomY: 0.838,
  smallIntestineRadius: 0.0072,

  // Proportionally scaled full-size female bi-lobed wedge liver
  liverCenterX: -0.03,
  liverCenterY: 1.05,
  liverCenterZ: 0.018,
  liverHalfW: 0.074,
  liverHalfH: 0.054,
  liverHalfD: 0.038,

  gallbladderX: -0.04,
  gallbladderY: 0.992,
  gallbladderZ: 0.028,
  gallbladderScale: 0.88,
  duodenumPapillaX: -0.02,
  duodenumPapillaY: 0.956,
  duodenumPapillaZ: 0.006,

  pancreasHeadX: -0.012,
  pancreasHeadY: 0.958,
  pancreasHeadZ: 0.0,
  pancreasTailX: 0.052,
  pancreasTailY: 0.988,
  pancreasTailZ: -0.008,
  pancreasRadius: 0.0098,
};

const BODY_GROUND_OFFSET_Y = 0.018;

// Bioluminescent palette for Digestive System (Phase 34–35 + Batch 2 Visual Overhaul)
// 1. Esophagus: Slender translucent coral-amber muscular tube (#f59e0b / #fb923c)
const ESOPHAGUS_BASE_COLOR = new THREE.Color('#f59e0b');
const ESOPHAGUS_EMISSIVE_COLOR = new THREE.Color('#fb923c');
const ESOPHAGUS_BAND_COLOR = new THREE.Color('#fef3c7');
const ESOPHAGUS_BAND_EMISSIVE = new THREE.Color('#f59e0b');

// 2. Stomach: Organic J-shaped warm-peach/coral-amber muscular pouch (#fb923c / #f97316)
const STOMACH_BASE_COLOR = new THREE.Color('#fb923c');
const STOMACH_EMISSIVE_COLOR = new THREE.Color('#f97316');
const STOMACH_RUGAE_COLOR = new THREE.Color('#ffedd5');
const STOMACH_RUGAE_EMISSIVE = new THREE.Color('#fb923c');

// 3. Small Intestine: Dense 3D-layered coiled serpentine mass (#fcd34d / #fbbf24)
const SMALL_INTESTINE_BASE_COLOR = new THREE.Color('#fcd34d');
const SMALL_INTESTINE_EMISSIVE_COLOR = new THREE.Color('#fbbf24');
const SMALL_INTESTINE_WAVE_COLOR = new THREE.Color('#fef08a');

// 4. Large Intestine: Haustrated framing colon arch (#d97706 / #b45309)
const LARGE_INTESTINE_BASE_COLOR = new THREE.Color('#d97706');
const LARGE_INTESTINE_EMISSIVE_COLOR = new THREE.Color('#b45309');
const LARGE_INTESTINE_TAENIA_COLOR = new THREE.Color('#fbbf24');

// 5. Liver (Batch 2 Overhaul): Rich bioluminescent ruby-mahogany bi-lobed wedge (#991b1b / #b91c1c)
const LIVER_BASE_COLOR = new THREE.Color('#991b1b');
const LIVER_EMISSIVE_COLOR = new THREE.Color('#b91c1c');
const LIVER_ACCENT_COLOR = new THREE.Color('#fecdd3');
const LIVER_ACCENT_EMISSIVE = new THREE.Color('#ea580c');
const LIVER_DETOX_AMBER_COLOR = new THREE.Color('#f59e0b');
const LIVER_DETOX_VIOLET_COLOR = new THREE.Color('#a855f7');

// 6. Gallbladder (Phase 35): Translucent emerald-teal pear sac (#10b981 / #34d399)
const GALLBLADDER_BASE_COLOR = new THREE.Color('#10b981');
const GALLBLADDER_EMISSIVE_COLOR = new THREE.Color('#34d399');
const GALLBLADDER_DUCT_COLOR = new THREE.Color('#6ee7b7');
const GALLBLADDER_DUCT_EMISSIVE = new THREE.Color('#10b981');
const BILE_SURGE_CYAN_COLOR = new THREE.Color('#22d3ee');

// 7. Pancreas (Phase 35): Lobulated golden-ochre gland (#f59e0b / #fbbf24)
const PANCREAS_BASE_COLOR = new THREE.Color('#f59e0b');
const PANCREAS_EMISSIVE_COLOR = new THREE.Color('#fbbf24');
const PANCREAS_DUCT_COLOR = new THREE.Color('#fef08a');
const PANCREAS_DUCT_EMISSIVE = new THREE.Color('#f59e0b');
const INSULIN_CYAN_COLOR = new THREE.Color('#22d3ee');
const INSULIN_GOLD_COLOR = new THREE.Color('#fde047');

// Crisp Cyan/Emerald selection highlight palette
const SELECTION_CYAN_COLOR = new THREE.Color('#22d3ee');
const SELECTION_EMERALD_COLOR = new THREE.Color('#10b981');
const SELECTION_GLOW_COLOR = new THREE.Color()
  .copy(SELECTION_CYAN_COLOR)
  .lerp(SELECTION_EMERALD_COLOR, 0.38);
const SELECTION_TINT_COLOR = new THREE.Color('#ecfeff');

// Pre-allocated scratch colors & vectors for zero-GC per-frame updates (paired with SCRATCH_VEC3 / SCRATCH_COLOR)
const _targetEmissiveColor = new THREE.Color();
const _targetAccentColor = new THREE.Color();
const _targetAccentEmissive = new THREE.Color();
const _detoxShimmerColor = new THREE.Color();
const _bilePulseColor = new THREE.Color();
const _insulinWaveColor = new THREE.Color();
const _curveTangent = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);

type DigestiveOrganId =
  | 'esophagus'
  | 'stomach'
  | 'small_intestine'
  | 'large_intestine'
  | 'liver'
  | 'gallbladder'
  | 'pancreas';

const DIGESTIVE_ORGAN_IDS: readonly DigestiveOrganId[] = [
  'esophagus',
  'stomach',
  'small_intestine',
  'large_intestine',
  'liver',
  'gallbladder',
  'pancreas',
];

interface OrganMaterialSet {
  primaryMat: THREE.MeshPhysicalMaterial;
  accentMat?: THREE.MeshPhysicalMaterial;
}

interface EsophagusBolusNode {
  mesh: THREE.Mesh;
  material: THREE.MeshPhysicalMaterial;
  phaseOffset: number;
}

interface BilePulseNode {
  mesh: THREE.Mesh;
  material: THREE.MeshPhysicalMaterial;
  phaseOffset: number;
}

interface PancreasIsletNode {
  mesh: THREE.Mesh;
  material: THREE.MeshPhysicalMaterial;
  phaseOffset: number;
}

interface DigestiveMacroRefs {
  visualActivity: number;
  visualDetox: number;
  visualBile: number;
  visualInsulin: number;
  metabolicTime: number;
  esophagusCurve: THREE.CatmullRomCurve3;
  esophagusGroup: THREE.Group;
  esophagusBolusNodes: EsophagusBolusNode[];
  stomachPivot: THREE.Group;
  stomachChurnBands: THREE.Mesh[];
  smallIntestinePivot: THREE.Group;
  smallIntestineLoopPivots: THREE.Group[];
  largeIntestinePivot: THREE.Group;
  largeIntestineSegments: THREE.Group[];
  liverPivot: THREE.Group;
  gallbladderSacPivot: THREE.Group;
  bileDuctCurve: THREE.CatmullRomCurve3;
  bilePulseNodes: BilePulseNode[];
  pancreasPivot: THREE.Group;
  pancreasIsletNodes: PancreasIsletNode[];
  materialsById: Record<DigestiveOrganId, OrganMaterialSet>;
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

function gaussianWave(x: number, center: number, sigma: number): number {
  let delta = Math.abs(x - center);
  if (delta > 0.5) delta = 1 - delta;
  const d = delta / sigma;
  return Math.exp(-0.5 * d * d);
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
 * 1. ESOPHAGUS ('esophagus'):
 * Slender curved coral-amber muscular tube descending behind the trachea with subtle
 * physiological thoracic curvature, piercing the diaphragmatic hiatus, and flaring
 * smoothly at the lower esophageal sphincter into the gastric cardia (Angle of His).
 */
function buildEsophagusGroup(
  preset: DigestiveQualityPreset,
  spec: DigestiveSexSpec,
): {
  group: THREE.Group;
  curve: THREE.CatmullRomCurve3;
  bolusNodes: EsophagusBolusNode[];
  materials: OrganMaterialSet;
} {
  const group = new THREE.Group();
  group.name = 'DigestiveEsophagusGroup';
  group.userData.anatomyId = 'esophagus';
  group.userData.isStatic = true;

  const primaryMat = new THREE.MeshPhysicalMaterial({
    color: ESOPHAGUS_BASE_COLOR.clone(),
    emissive: ESOPHAGUS_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.56,
    roughness: 0.24,
    metalness: 0.04,
    clearcoat: 0.84,
    clearcoatRoughness: 0.16,
    sheen: 0.45,
    sheenRoughness: 0.3,
    sheenColor: ESOPHAGUS_BAND_COLOR.clone(),
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
  });
  primaryMat.userData = { lodBaseOpacity: 0.82, lodSolidDepthWrite: false };

  const accentMat = new THREE.MeshPhysicalMaterial({
    color: ESOPHAGUS_BAND_COLOR.clone(),
    emissive: ESOPHAGUS_BAND_EMISSIVE.clone(),
    emissiveIntensity: 0.82,
    roughness: 0.22,
    metalness: 0.05,
    clearcoat: 0.78,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  accentMat.userData = { lodBaseOpacity: 0.9, lodSolidDepthWrite: false };

  // Natural anatomical path: midline cervical -> slight left/right thoracic sweep -> anterior-left sweep through hiatus into gastric cardia
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, spec.pharynxTopY, spec.esophagusZ),
    new THREE.Vector3(
      0.002,
      lerp(spec.pharynxTopY, spec.hiatusY, 0.28),
      spec.esophagusZ - 0.003,
    ),
    new THREE.Vector3(
      -0.001,
      lerp(spec.pharynxTopY, spec.hiatusY, 0.58),
      spec.esophagusZ - 0.004,
    ),
    new THREE.Vector3(
      spec.cardiaX * 0.32,
      lerp(spec.pharynxTopY, spec.hiatusY, 0.84),
      lerp(spec.esophagusZ, spec.cardiaZ, 0.38),
    ),
    new THREE.Vector3(
      spec.cardiaX * 0.72,
      spec.hiatusY,
      lerp(spec.esophagusZ, spec.cardiaZ, 0.76),
    ),
    new THREE.Vector3(spec.cardiaX, spec.cardiaY, spec.cardiaZ),
    new THREE.Vector3(
      spec.cardiaX + 0.007,
      spec.cardiaY - 0.011,
      spec.cardiaZ + 0.004,
    ),
  ]);

  const tubeGeo = new THREE.TubeGeometry(
    curve,
    preset.esophagusTubularSegs,
    spec.esophagusRadius,
    preset.esophagusRadialSegs,
    false,
  );

  // Sculpt physiological constrictions (UES, aortic/bronchial, diaphragmatic hiatus) and smooth trumpet flare into gastric cardia
  const pos = tubeGeo.attributes.position;
  const ringVerts = preset.esophagusRadialSegs + 1;
  const rings = preset.esophagusTubularSegs + 1;
  const centerPt = new THREE.Vector3();

  for (let rIdx = 0; rIdx < rings; rIdx += 1) {
    const u = rIdx / preset.esophagusTubularSegs;
    curve.getPointAt(u, centerPt);

    // Subtle pharyngoesophageal flare at top, gentle hiatus narrowing around u=0.84, smooth trumpet flare into stomach cardia at u=0.90..1.0
    const uesFlare = 0.22 * Math.exp(-(((u - 0.02) / 0.06) ** 2));
    const hiatusPinch = -0.14 * Math.exp(-(((u - 0.84) / 0.05) ** 2));
    const cardiaFlare = 0.62 * smoothstep(0.86, 1.0, u);
    const radiusScale = 1.0 + uesFlare + hiatusPinch + cardiaFlare;

    for (let k = 0; k < ringVerts; k += 1) {
      const idx = rIdx * ringVerts + k;
      const theta = (k / preset.esophagusRadialSegs) * Math.PI * 2;
      // Slight anteroposterior muscular flattening in thoracic portion, rounding at cardia
      const apFlatten = lerp(0.88, 1.0, smoothstep(0.75, 0.98, u));
      const striation = 1.0 + 0.03 * Math.cos(theta * 6);
      const dx = pos.getX(idx) - centerPt.x;
      const dy = pos.getY(idx) - centerPt.y;
      const dz = pos.getZ(idx) - centerPt.z;

      pos.setXYZ(
        idx,
        centerPt.x + dx * radiusScale * striation,
        centerPt.y + dy * radiusScale,
        centerPt.z + dz * radiusScale * apFlatten * striation,
      );
    }
  }
  pos.needsUpdate = true;
  tubeGeo.computeVertexNormals();
  tubeGeo.computeBoundingBox();
  tubeGeo.computeBoundingSphere();

  const tubeMesh = new THREE.Mesh(tubeGeo, primaryMat);
  tubeMesh.name = 'EsophagusMuscularTube';
  tubeMesh.userData.anatomyId = 'esophagus';
  tubeMesh.userData.isStatic = true;
  tubeMesh.renderOrder = 2;
  group.add(tubeMesh);

  // Upper Esophageal Sphincter (UES) & Lower Esophageal Sphincter (LES / Hiatal) muscular cuffs aligned to curve tangents
  const sphincterGeos: THREE.BufferGeometry[] = [];
  const r = spec.esophagusRadius;
  const lathePts = [
    new THREE.Vector2(r * 0.96, -0.0085),
    new THREE.Vector2(r * 1.28, -0.003),
    new THREE.Vector2(r * 1.34, 0),
    new THREE.Vector2(r * 1.28, 0.003),
    new THREE.Vector2(r * 0.96, 0.0085),
  ];

  const cuffLocations = [0.035, 0.855];
  const cuffQuat = new THREE.Quaternion();
  const cuffMat4 = new THREE.Matrix4();
  const cuffPos = new THREE.Vector3();
  const cuffTan = new THREE.Vector3();
  const unitScale = new THREE.Vector3(1, 1, 1);

  for (let c = 0; c < cuffLocations.length; c += 1) {
    const u = cuffLocations[c];
    curve.getPointAt(u, cuffPos);
    curve.getTangentAt(u, cuffTan).normalize();
    cuffQuat.setFromUnitVectors(_upAxis, cuffTan);
    cuffMat4.compose(cuffPos, cuffQuat, unitScale);

    const cuffGeo = new THREE.LatheGeometry(lathePts, preset.latheRadialSegs);
    cuffGeo.applyMatrix4(cuffMat4);
    sphincterGeos.push(cuffGeo);
  }

  const mergedSphincters = mergeNormalizedGeometries(sphincterGeos);
  if (mergedSphincters) {
    const sphincterMesh = new THREE.Mesh(mergedSphincters, accentMat);
    sphincterMesh.name = 'EsophagealSphincterCuffs';
    sphincterMesh.userData.anatomyId = 'esophagus';
    sphincterMesh.userData.isStatic = true;
    sphincterMesh.renderOrder = 3;
    group.add(sphincterMesh);
  }

  // Traveling peristaltic contraction / bolus glow rings descending along the esophagus curve
  const bolusNodes: EsophagusBolusNode[] = [];
  const sharedBolusGeo = new THREE.SphereGeometry(
    r * 1.18,
    preset.esophagusRadialSegs,
    Math.max(8, preset.esophagusRadialSegs - 2),
  );
  sharedBolusGeo.scale(1.08, 1.42, 1.04);

  for (let i = 0; i < preset.esophagusBandCount; i += 1) {
    const bolusMat = accentMat.clone();
    bolusMat.userData = { lodBaseOpacity: 0.88, lodSolidDepthWrite: false };
    const bolusMesh = new THREE.Mesh(sharedBolusGeo, bolusMat);
    bolusMesh.name = `EsophagusPeristalsisBolus_${i}`;
    bolusMesh.userData.anatomyId = 'esophagus';
    bolusMesh.userData.isDynamic = true;
    bolusMesh.renderOrder = 3;
    group.add(bolusMesh);

    bolusNodes.push({
      mesh: bolusMesh,
      material: bolusMat,
      phaseOffset: i / preset.esophagusBandCount,
    });
  }

  return {
    group,
    curve,
    bolusNodes,
    materials: { primaryMat, accentMat },
  };
}

/**
 * 2. STOMACH ('stomach'):
 * Organically lofted J-shaped muscular pouch on the anatomical left (+X) beneath the
 * diaphragm and partially tucked behind the left lobe of the liver.
 * Sculpted with true asymmetric Greater & Lesser Curvatures, a smoothly integrated
 * superior Fundus dome, cardiac notch (Angle of His), angular incisure, subtle organic
 * rugae contour waves, and a tapering Pyloric Canal feeding seamlessly into the duodenum.
 */
function buildStomachGroup(
  preset: DigestiveQualityPreset,
  spec: DigestiveSexSpec,
): {
  group: THREE.Group;
  stomachPivot: THREE.Group;
  churnBands: THREE.Mesh[];
  materials: OrganMaterialSet;
} {
  const group = new THREE.Group();
  group.name = 'DigestiveStomachGroup';
  group.userData.anatomyId = 'stomach';
  group.userData.isStatic = true;

  const stomachPivot = new THREE.Group();
  stomachPivot.name = 'StomachChurnPivot';
  stomachPivot.userData.anatomyId = 'stomach';
  stomachPivot.userData.isDynamic = true;
  stomachPivot.position.set(
    spec.stomachCenterX,
    spec.stomachCenterY,
    spec.stomachCenterZ,
  );
  group.add(stomachPivot);

  const primaryMat = new THREE.MeshPhysicalMaterial({
    color: STOMACH_BASE_COLOR.clone(),
    emissive: STOMACH_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.56,
    roughness: 0.25,
    metalness: 0.04,
    clearcoat: 0.82,
    clearcoatRoughness: 0.18,
    sheen: 0.65,
    sheenRoughness: 0.3,
    sheenColor: STOMACH_RUGAE_COLOR.clone(),
    transparent: true,
    opacity: 0.88,
    depthWrite: true,
  });
  primaryMat.userData = { lodBaseOpacity: 0.88, lodSolidDepthWrite: true };

  const accentMat = new THREE.MeshPhysicalMaterial({
    color: STOMACH_RUGAE_COLOR.clone(),
    emissive: STOMACH_RUGAE_EMISSIVE.clone(),
    emissiveIntensity: 0.72,
    roughness: 0.24,
    metalness: 0.05,
    clearcoat: 0.74,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
  });
  accentMat.userData = { lodBaseOpacity: 0.82, lodSolidDepthWrite: false };

  const toLocal = (x: number, y: number, z: number) =>
    new THREE.Vector3(
      x - spec.stomachCenterX,
      y - spec.stomachCenterY,
      z - spec.stomachCenterZ,
    );

  // J-shaped stomach axis from Cardia -> upper Gastric Body -> dependent Greater Curvature sweep -> Pyloric Antrum -> Pyloric Canal
  const jCurve = new THREE.CatmullRomCurve3(
    [
      toLocal(spec.cardiaX + 0.005, spec.cardiaY - 0.007, spec.cardiaZ + 0.002),
      toLocal(
        lerp(spec.cardiaX, spec.greaterCurvatureX, 0.54),
        spec.fundusPeakY - 0.025,
        spec.stomachCenterZ - 0.004,
      ),
      toLocal(
        lerp(spec.stomachCenterX, spec.greaterCurvatureX, 0.68),
        spec.stomachCenterY + 0.006,
        spec.stomachCenterZ + 0.004,
      ),
      toLocal(
        lerp(spec.stomachCenterX, spec.greaterCurvatureX, 0.42),
        spec.antrumBottomY + 0.004,
        spec.stomachCenterZ + 0.011,
      ),
      toLocal(
        lerp(spec.pylorusX, spec.stomachCenterX, 0.46),
        lerp(spec.antrumBottomY, spec.pylorusY, 0.52),
        spec.pylorusZ + 0.005,
      ),
      toLocal(spec.pylorusX, spec.pylorusY, spec.pylorusZ),
    ],
    false,
    'centripetal',
    0.5,
  );

  // Build custom lofted J-pouch geometry with true anatomical asymmetry (broad Greater Curvature vs concave Lesser Curvature + integrated Fundus dome)
  const rawBodyTube = new THREE.TubeGeometry(
    jCurve,
    preset.stomachTubularSegs,
    spec.stomachBodyRadius,
    preset.stomachRadialSegs,
    false,
  );
  const posAttr = rawBodyTube.attributes.position;
  const ringVerts = preset.stomachRadialSegs + 1;
  const tubularRings = preset.stomachTubularSegs + 1;

  // Inner reference point inside the concave Lesser Curvature to compute exact Greater vs Lesser side at every cross-section
  const lesserFocus = toLocal(
    lerp(spec.cardiaX, spec.pylorusX, 0.55),
    lerp(spec.cardiaY, spec.pylorusY, 0.48),
    spec.stomachCenterZ + 0.002,
  );
  const cPt = new THREE.Vector3();
  const radialDir = new THREE.Vector3();
  const toGreaterDir = new THREE.Vector3();

  // Helper returning exact local sculpted cross-section radii so churn rings hug the pouch cleanly
  const samplePouchRadii = (u: number) => {
    const baseScale =
      0.34 +
      0.74 * Math.sin(Math.pow(u, 0.72) * Math.PI) +
      0.24 * Math.exp(-(((u - 0.28) / 0.18) ** 2)) -
      0.08 * Math.exp(-(((u - 0.78) / 0.1) ** 2)); // subtle pre-pyloric narrowing
    const greaterBulge =
      0.42 * Math.exp(-(((u - 0.36) / 0.24) ** 2)) +
      0.2 * Math.exp(-(((u - 0.58) / 0.2) ** 2));
    const lesserTuck =
      0.26 * Math.exp(-(((u - 0.42) / 0.22) ** 2)) +
      0.16 * Math.exp(-(((u - 0.68) / 0.14) ** 2)); // angular incisure
    const fundusLift = 0.58 * Math.exp(-(((u - 0.19) / 0.14) ** 2));
    return { baseScale, greaterBulge, lesserTuck, fundusLift };
  };

  for (let ring = 0; ring < tubularRings; ring += 1) {
    const u = ring / preset.stomachTubularSegs;
    jCurve.getPointAt(u, cPt);
    const { baseScale, greaterBulge, lesserTuck, fundusLift } = samplePouchRadii(u);

    // Outward direction pointing away from the lesser curvature focus toward the greater curvature
    toGreaterDir.copy(cPt).sub(lesserFocus);
    toGreaterDir.z *= 0.25;
    if (toGreaterDir.lengthSq() > 1e-6) {
      toGreaterDir.normalize();
    } else {
      toGreaterDir.set(1, 0, 0);
    }

    // Subtle organic mucosal/muscular contour undulation across the stomach wall
    const antralFold = 1.0 + 0.032 * Math.sin(u * Math.PI * 10);

    for (let k = 0; k < ringVerts; k += 1) {
      const idx = ring * ringVerts + k;
      const vx = posAttr.getX(idx) - cPt.x;
      const vy = posAttr.getY(idx) - cPt.y;
      const vz = posAttr.getZ(idx) - cPt.z;

      const rLen = Math.hypot(vx, vy, vz);
      if (rLen > 1e-6) {
        radialDir.set(vx / rLen, vy / rLen, vz / rLen);
      } else {
        radialDir.set(1, 0, 0);
      }

      const greaterDot = radialDir.dot(toGreaterDir);
      // Expand outward along Greater Curvature, tuck inward along Lesser Curvature
      const asymFactor =
        greaterDot >= 0
          ? 1.0 + greaterBulge * Math.pow(greaterDot, 1.15)
          : 1.0 - lesserTuck * Math.pow(-greaterDot, 1.2);

      // Integrate the smooth Fundus dome upward and slightly laterally at upper body (u ~ 0.12..0.34)
      const upDot = Math.max(0, radialDir.y);
      const fundusBoost = 1.0 + fundusLift * Math.pow(upDot, 1.35);

      const finalScale = baseScale * asymFactor * fundusBoost * antralFold;

      posAttr.setXYZ(
        idx,
        cPt.x + vx * finalScale,
        cPt.y + vy * finalScale,
        cPt.z + vz * finalScale * 0.78, // natural AP flattening behind ribcage & liver left lobe
      );
    }
  }
  posAttr.needsUpdate = true;
  rawBodyTube.computeVertexNormals();

  const bodyGeos: THREE.BufferGeometry[] = [rawBodyTube];

  // Smoothly blended superior Gastric Fundus dome cap nestling beneath the left hemidiaphragm
  const fundusSphere = new THREE.SphereGeometry(
    spec.stomachBodyRadius * 1.12,
    preset.sphereWidthSegs,
    preset.sphereHeightSegs,
  );
  // Sculpt slightly asymmetric dome so it merges cleanly with the cardiac notch and greater curvature
  const fPos = fundusSphere.attributes.position;
  for (let i = 0; i < fPos.count; i += 1) {
    let fx = fPos.getX(i);
    let fy = fPos.getY(i);
    let fz = fPos.getZ(i);
    fx *= fx > 0 ? 1.14 : 0.94;
    fy *= fy > 0 ? 1.16 : 0.92;
    fz *= 0.8;
    fPos.setXYZ(i, fx, fy, fz);
  }
  fPos.needsUpdate = true;
  fundusSphere.computeVertexNormals();
  const fundusPos = toLocal(
    lerp(spec.cardiaX, spec.greaterCurvatureX, 0.56),
    spec.fundusPeakY - 0.022,
    spec.stomachCenterZ - 0.005,
  );
  fundusSphere.translate(fundusPos.x, fundusPos.y, fundusPos.z);
  bodyGeos.push(fundusSphere);

  // Smooth cardiac collar cap bridging esophageal flare seamlessly into stomach wall
  const cardiaCap = new THREE.SphereGeometry(
    spec.esophagusRadius * 1.48,
    Math.max(10, preset.sphereWidthSegs - 4),
    Math.max(8, preset.sphereHeightSegs - 4),
  );
  cardiaCap.scale(1.05, 0.95, 0.88);
  const cardiaLocal = toLocal(
    spec.cardiaX + 0.005,
    spec.cardiaY - 0.008,
    spec.cardiaZ + 0.002,
  );
  cardiaCap.translate(cardiaLocal.x, cardiaLocal.y, cardiaLocal.z);
  bodyGeos.push(cardiaCap);

  const mergedStomachBody = mergeNormalizedGeometries(bodyGeos);
  if (mergedStomachBody) {
    const stomachBodyMesh = new THREE.Mesh(mergedStomachBody, primaryMat);
    stomachBodyMesh.name = 'StomachJPouchBody';
    stomachBodyMesh.userData.anatomyId = 'stomach';
    stomachBodyMesh.userData.isStatic = true;
    stomachBodyMesh.renderOrder = 2;
    stomachPivot.add(stomachBodyMesh);
  }

  // Pyloric Sphincter Muscular Cuff (LatheGeometry) aligned precisely to pyloric exit tangent into duodenum
  const pylorusTangent = jCurve.getTangentAt(1.0).normalize();
  const pylorusQuat = new THREE.Quaternion().setFromUnitVectors(
    _upAxis,
    pylorusTangent,
  );
  const pr = spec.stomachBodyRadius * 0.38;
  const pylorusLathePts = [
    new THREE.Vector2(pr * 0.85, -0.0075),
    new THREE.Vector2(pr * 1.24, -0.0024),
    new THREE.Vector2(pr * 1.32, 0),
    new THREE.Vector2(pr * 1.24, 0.0024),
    new THREE.Vector2(pr * 0.85, 0.0075),
  ];
  const pylorusGeo = new THREE.LatheGeometry(
    pylorusLathePts,
    preset.latheRadialSegs,
  );
  const pylorusLocal = toLocal(spec.pylorusX, spec.pylorusY, spec.pylorusZ);
  const pylorusMat4 = new THREE.Matrix4().compose(
    pylorusLocal,
    pylorusQuat,
    new THREE.Vector3(1, 1, 1),
  );
  pylorusGeo.applyMatrix4(pylorusMat4);
  const pylorusMesh = new THREE.Mesh(pylorusGeo, accentMat);
  pylorusMesh.name = 'PyloricSphincterCuff';
  pylorusMesh.userData.anatomyId = 'stomach';
  pylorusMesh.userData.isStatic = true;
  pylorusMesh.renderOrder = 3;
  stomachPivot.add(pylorusMesh);

  // Subtle anatomical peristaltic churning bands contoured to hug the asymmetric J-pouch
  const churnBands: THREE.Mesh[] = [];
  const bandFractions = [0.3, 0.5, 0.7, 0.86];
  const zAxis = new THREE.Vector3(0, 0, 1);
  for (let i = 0; i < bandFractions.length; i += 1) {
    const u = bandFractions[i];
    const pt = jCurve.getPointAt(u);
    const tangent = jCurve.getTangentAt(u).normalize();
    const { baseScale, greaterBulge, lesserTuck } = samplePouchRadii(u);
    const avgScale = baseScale * (1.0 + (greaterBulge - lesserTuck) * 0.35);
    const ringR = spec.stomachBodyRadius * avgScale * 0.96;

    const ringGeo = new THREE.TorusGeometry(
      ringR,
      spec.stomachBodyRadius * 0.075,
      Math.max(8, Math.floor(preset.stomachRadialSegs * 0.5)),
      preset.stomachRadialSegs + 6,
    );
    ringGeo.scale(1.04, 1.0, 0.78);
    const ringMesh = new THREE.Mesh(ringGeo, accentMat);
    ringMesh.name = `StomachPeristalticRing_${i}`;
    ringMesh.userData.anatomyId = 'stomach';
    ringMesh.userData.isDynamic = true;
    // Offset slightly toward greater curvature center so ring hugs the asymmetric body cleanly
    const outDir = pt.clone().sub(lesserFocus);
    outDir.z = 0;
    if (outDir.lengthSq() > 1e-6) {
      outDir.normalize();
      pt.addScaledVector(
        outDir,
        spec.stomachBodyRadius * (greaterBulge - lesserTuck) * 0.22,
      );
    }
    ringMesh.position.copy(pt);
    ringMesh.quaternion.setFromUnitVectors(zAxis, tangent);
    ringMesh.renderOrder = 3;
    stomachPivot.add(ringMesh);
    churnBands.push(ringMesh);
  }

  return {
    group,
    stomachPivot,
    churnBands,
    materials: { primaryMat, accentMat },
  };
}

/**
 * 3. SMALL INTESTINE ('small_intestine'):
 * Compact, dense, 3D-layered, organically folded intestinal coil mass replacing the old flat
 * 2D zigzag. Begins seamlessly at the pyloric sphincter with a retroperitoneal C-shaped
 * Duodenum wrapping around the head of the pancreas, transitions at the duodenojejunal
 * flexure into multi-depth overlapping jejunal & ileal convolutions (anterior, mid, and deep
 * Z-planes nestled cleanly inside the colon arch), and terminates at the ileocecal valve.
 */
function buildSmallIntestineGroup(
  preset: DigestiveQualityPreset,
  spec: DigestiveSexSpec,
): {
  group: THREE.Group;
  smallIntestinePivot: THREE.Group;
  loopPivots: THREE.Group[];
  materials: OrganMaterialSet;
} {
  const group = new THREE.Group();
  group.name = 'DigestiveSmallIntestineGroup';
  group.userData.anatomyId = 'small_intestine';
  group.userData.isStatic = true;

  const smallIntestinePivot = new THREE.Group();
  smallIntestinePivot.name = 'SmallIntestineCoilPivot';
  smallIntestinePivot.userData.anatomyId = 'small_intestine';
  smallIntestinePivot.userData.isStatic = true;
  smallIntestinePivot.position.set(
    0,
    spec.abdomenCenterY,
    spec.abdomenCenterZ,
  );
  group.add(smallIntestinePivot);

  const primaryMat = new THREE.MeshPhysicalMaterial({
    color: SMALL_INTESTINE_BASE_COLOR.clone(),
    emissive: SMALL_INTESTINE_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.56,
    roughness: 0.25,
    metalness: 0.04,
    clearcoat: 0.8,
    clearcoatRoughness: 0.18,
    sheen: 0.62,
    sheenRoughness: 0.32,
    sheenColor: SMALL_INTESTINE_WAVE_COLOR.clone(),
    transparent: true,
    opacity: 0.92,
    depthWrite: true,
  });
  primaryMat.userData = { lodBaseOpacity: 0.92, lodSolidDepthWrite: true };

  const accentMat = new THREE.MeshPhysicalMaterial({
    color: SMALL_INTESTINE_WAVE_COLOR.clone(),
    emissive: SMALL_INTESTINE_BASE_COLOR.clone(),
    emissiveIntensity: 0.76,
    roughness: 0.22,
    metalness: 0.05,
    clearcoat: 0.76,
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
  });
  accentMat.userData = { lodBaseOpacity: 0.84, lodSolidDepthWrite: false };

  const toLocal = (x: number, y: number, z: number) =>
    new THREE.Vector3(x, y - spec.abdomenCenterY, z - spec.abdomenCenterZ);

  const hw = spec.smallCoilHalfW;
  const topY = spec.smallCoilTopY;
  const botY = spec.smallCoilBottomY;
  const spanY = topY - botY;
  const cz = spec.abdomenCenterZ;
  const r = spec.smallIntestineRadius;

  // Helper converting normalized abdominal-cavity coordinates (nx in [-1, 1], ny in [0, 1] top->bot, nz in [-1, 1] deep->front)
  // into safe 3D coordinates bounded tightly inside the colon frame without clipping skin or spine.
  const cavityPt = (nx: number, ny: number, nz: number): THREE.Vector3 => {
    const y = lerp(topY, botY, ny);
    // Oval abdominal cavity envelope narrower at top under transverse colon and at pelvic floor
    const ovalW = 0.82 + 0.18 * Math.sin(clamp01(ny) * Math.PI);
    const x = nx * hw * ovalW;
    // Multi-depth 3D layering: back layer (-0.015) -> mid (0) -> front (+0.020), softly recessed at lateral edges
    const edgeRecess = 1.0 - 0.24 * nx * nx;
    const z = cz + nz * 0.0185 * edgeRecess;
    return toLocal(x, y, z);
  };

  // Continuous anatomically layered 3D small-intestine path:
  // A) Seamless C-shaped Duodenum curving from Pylorus around the head of the pancreas to the duodenojejunal flexure
  // B) Upper-left & Central Anterior/Mid Jejunal folded loops (compact 3D sinusoidal S-folds & hairpin arches)
  // C) Deeper mid-abdominal & lower-right/pelvic Ileal loops weaving behind & forward in multi-depth layers
  // D) Terminal Ileum rising slightly to join the Cecum at the ileocecal valve (-X)
  const allPoints: THREE.Vector3[] = [
    // A. C-shaped Duodenum (D1 Superior -> D2 Descending at papilla -> D3 Horizontal -> D4 Ascending to DJ Flexure)
    toLocal(spec.pylorusX, spec.pylorusY, spec.pylorusZ),
    toLocal(
      spec.duodenumPapillaX * 0.72,
      spec.pylorusY + 0.002,
      spec.pylorusZ - 0.005,
    ),
    toLocal(
      spec.duodenumPapillaX - 0.003,
      spec.duodenumPapillaY + 0.004,
      spec.duodenumPapillaZ - 0.003,
    ),
    toLocal(
      spec.duodenumPapillaX * 0.82,
      spec.duodenumPapillaY - 0.015,
      spec.duodenumPapillaZ - 0.008,
    ),
    toLocal(0.006, topY + 0.004, cz - 0.014),
    toLocal(hw * 0.56, topY + 0.01, cz - 0.008),

    // B. Upper Jejunal 3D Loops (anatomical left +X upper quadrant, weaving front <-> deep)
    cavityPt(0.84, 0.06, 0.35),
    cavityPt(0.42, 0.14, 0.92),
    cavityPt(-0.18, 0.08, 0.45),
    cavityPt(-0.74, 0.14, -0.35),
    cavityPt(-0.88, 0.24, 0.55),
    cavityPt(-0.32, 0.28, 1.0),
    cavityPt(0.28, 0.2, 0.2),
    cavityPt(0.82, 0.26, -0.5),
    cavityPt(0.92, 0.38, 0.45),

    // C. Central Mid-Jejunal Convoluted Loops (dense 3D interleaving loops)
    cavityPt(0.46, 0.36, 0.96),
    cavityPt(-0.08, 0.44, 0.3),
    cavityPt(-0.62, 0.36, -0.6),
    cavityPt(-0.9, 0.48, 0.25),
    cavityPt(-0.52, 0.56, 0.98),
    cavityPt(0.06, 0.52, 0.55),
    cavityPt(0.6, 0.48, -0.55),
    cavityPt(0.88, 0.58, 0.2),
    cavityPt(0.42, 0.66, 0.95),

    // D. Distal Jejunal & Pelvic Ileal Multi-Depth Coils (tucking smoothly inside lower pelvic brim)
    cavityPt(-0.16, 0.62, -0.25),
    cavityPt(-0.76, 0.64, -0.62),
    cavityPt(-0.84, 0.76, 0.38),
    cavityPt(-0.34, 0.78, 0.94),
    cavityPt(0.24, 0.76, 0.18),
    cavityPt(0.76, 0.72, -0.45),
    cavityPt(0.68, 0.86, 0.45),
    cavityPt(0.18, 0.94, 0.88),
    cavityPt(-0.32, 0.92, 0.22),
    cavityPt(-0.68, 0.96, -0.35),

    // E. Terminal Ileum angling smoothly into the Ileocecal Valve on the medial wall of the Cecum (-X)
    toLocal(-hw * 0.82, botY + spanY * 0.14, cz + 0.006),
    toLocal(-spec.colonFrameHalfW + 0.011, spec.colonCecumY + 0.008, cz + 0.001),
  ];

  // Build 5 sequential overlapping loop segments so peristalsis ripples continuously along the dense 3D mass
  const loopCount = 5;
  const loopPivots: THREE.Group[] = [];
  const totalPts = allPoints.length;
  const segsPerLoop = Math.max(
    24,
    Math.floor(preset.smallIntestineTubularSegs / loopCount),
  );
  const centerPt = new THREE.Vector3();
  const zAxis = new THREE.Vector3(0, 0, 1);

  for (let l = 0; l < loopCount; l += 1) {
    const startIdx = Math.max(
      0,
      Math.floor((l / loopCount) * (totalPts - 1)) - (l > 0 ? 1 : 0),
    );
    const endIdx = Math.min(
      totalPts - 1,
      Math.ceil(((l + 1) / loopCount) * (totalPts - 1)),
    );
    const subPts = allPoints.slice(startIdx, endIdx + 1);

    const subCurve = new THREE.CatmullRomCurve3(subPts, false, 'centripetal', 0.5);
    const subMid = subCurve.getPointAt(0.5);

    const loopPivot = new THREE.Group();
    loopPivot.name = `SmallIntestineLoop_${l}`;
    loopPivot.userData.anatomyId = 'small_intestine';
    loopPivot.userData.isDynamic = true;
    loopPivot.position.copy(subMid);
    smallIntestinePivot.add(loopPivot);

    const localSubPts = subPts.map((p) => p.clone().sub(subMid));
    const localCurve = new THREE.CatmullRomCurve3(
      localSubPts,
      false,
      'centripetal',
      0.5,
    );

    // Natural anatomical caliber taper: Duodenum slightly broader -> Jejunum -> slenderer Terminal Ileum
    const tubeRadius = r * lerp(1.08, 0.88, l / (loopCount - 1));
    const tubeGeo = new THREE.TubeGeometry(
      localCurve,
      segsPerLoop,
      tubeRadius,
      preset.smallIntestineRadialSegs,
      false,
    );

    // Subtle organic mucosal segmentation / gentle plicae undulation along the intestinal wall
    const tPos = tubeGeo.attributes.position;
    const ringVerts = preset.smallIntestineRadialSegs + 1;
    const rings = segsPerLoop + 1;
    for (let rIdx = 0; rIdx < rings; rIdx += 1) {
      const u = rIdx / segsPerLoop;
      localCurve.getPointAt(u, centerPt);
      const plicaeWave = 1.0 + 0.075 * Math.sin(u * Math.PI * 18);
      for (let k = 0; k < ringVerts; k += 1) {
        const idx = rIdx * ringVerts + k;
        const dx = tPos.getX(idx) - centerPt.x;
        const dy = tPos.getY(idx) - centerPt.y;
        const dz = tPos.getZ(idx) - centerPt.z;
        tPos.setXYZ(
          idx,
          centerPt.x + dx * plicaeWave,
          centerPt.y + dy * plicaeWave,
          centerPt.z + dz * plicaeWave,
        );
      }
    }
    tPos.needsUpdate = true;
    tubeGeo.computeVertexNormals();

    const tubeMesh = new THREE.Mesh(tubeGeo, primaryMat);
    tubeMesh.name = `SmallIntestineSerpentineTube_${l}`;
    tubeMesh.userData.anatomyId = 'small_intestine';
    tubeMesh.userData.isStatic = true;
    tubeMesh.renderOrder = 2;
    loopPivot.add(tubeMesh);

    // Subtle glowing plicae circulares mucosal ring accents merged per loop (single draw call)
    const ringGeos: THREE.BufferGeometry[] = [];
    const ringSampleFracs = [0.22, 0.52, 0.8];
    const rQuat = new THREE.Quaternion();
    const rMat4 = new THREE.Matrix4();
    const rScale = new THREE.Vector3(1, 1, 1);

    for (let s = 0; s < ringSampleFracs.length; s += 1) {
      const pt = localCurve.getPointAt(ringSampleFracs[s]);
      const tan = localCurve.getTangentAt(ringSampleFracs[s]).normalize();
      const ringGeo = new THREE.TorusGeometry(
        tubeRadius * 1.04,
        tubeRadius * 0.11,
        6,
        preset.smallIntestineRadialSegs + 2,
      );
      rQuat.setFromUnitVectors(zAxis, tan);
      rMat4.compose(pt, rQuat, rScale);
      ringGeo.applyMatrix4(rMat4);
      ringGeos.push(ringGeo);
    }

    const mergedRings = mergeNormalizedGeometries(ringGeos);
    if (mergedRings) {
      const ringMesh = new THREE.Mesh(mergedRings, accentMat);
      ringMesh.name = `SmallIntestinePlicaeRings_${l}`;
      ringMesh.userData.anatomyId = 'small_intestine';
      ringMesh.userData.isStatic = true;
      ringMesh.renderOrder = 3;
      loopPivot.add(ringMesh);
    }

    loopPivots.push(loopPivot);
  }

  return {
    group,
    smallIntestinePivot,
    loopPivots,
    materials: { primaryMat, accentMat },
  };
}

/**
 * 4. LARGE INTESTINE ('large_intestine'):
 * Sculpted haustrated framing colon wrapping organically around the dense small intestine mass:
 * Cecum + curved Vermiform Appendix (lower anatomical right, -X) -> Ascending Colon ->
 * Hepatic Flexure (tucked cleanly beneath enlarged right liver lobe) -> gently drooping
 * Transverse Colon -> higher Splenic Flexure (+X) -> Descending Colon -> S-shaped Sigmoid
 * Colon -> Rectum & Anal Canal.
 * Features organic segmented haustra pouching + 3-fold taeniae coli lobulation.
 */
function buildLargeIntestineGroup(
  preset: DigestiveQualityPreset,
  spec: DigestiveSexSpec,
): {
  group: THREE.Group;
  largeIntestinePivot: THREE.Group;
  colonSegments: THREE.Group[];
  materials: OrganMaterialSet;
} {
  const group = new THREE.Group();
  group.name = 'DigestiveLargeIntestineGroup';
  group.userData.anatomyId = 'large_intestine';
  group.userData.isStatic = true;

  const largeIntestinePivot = new THREE.Group();
  largeIntestinePivot.name = 'LargeIntestineFramePivot';
  largeIntestinePivot.userData.anatomyId = 'large_intestine';
  largeIntestinePivot.userData.isStatic = true;
  largeIntestinePivot.position.set(
    0,
    spec.abdomenCenterY,
    spec.abdomenCenterZ,
  );
  group.add(largeIntestinePivot);

  const primaryMat = new THREE.MeshPhysicalMaterial({
    color: LARGE_INTESTINE_BASE_COLOR.clone(),
    emissive: LARGE_INTESTINE_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.54,
    roughness: 0.27,
    metalness: 0.04,
    clearcoat: 0.78,
    clearcoatRoughness: 0.2,
    sheen: 0.6,
    sheenRoughness: 0.34,
    sheenColor: LARGE_INTESTINE_TAENIA_COLOR.clone(),
    transparent: true,
    opacity: 0.91,
    depthWrite: true,
  });
  primaryMat.userData = { lodBaseOpacity: 0.91, lodSolidDepthWrite: true };

  const accentMat = new THREE.MeshPhysicalMaterial({
    color: LARGE_INTESTINE_TAENIA_COLOR.clone(),
    emissive: ESOPHAGUS_BASE_COLOR.clone(),
    emissiveIntensity: 0.72,
    roughness: 0.24,
    metalness: 0.05,
    clearcoat: 0.76,
    transparent: true,
    opacity: 0.86,
    depthWrite: false,
  });
  accentMat.userData = { lodBaseOpacity: 0.86, lodSolidDepthWrite: false };

  const toLocal = (x: number, y: number, z: number) =>
    new THREE.Vector3(x, y - spec.abdomenCenterY, z - spec.abdomenCenterZ);

  const cw = spec.colonFrameHalfW;
  const cz = spec.abdomenCenterZ;
  const cr = spec.colonRadius;

  // 4 anatomical colon segments in sequential peristaltic order:
  // Hepatic flexure (-X) sits slightly lower under enlarged liver; Splenic flexure (+X) rises higher under stomach;
  // Transverse colon droops in a natural gentle garland anteriorly; Sigmoid sweeps in a true S-curve into rectum.
  const hepaticY = spec.colonTransverseY - 0.01;
  const splenicY = spec.colonTransverseY + 0.012;

  const segmentPointSets: THREE.Vector3[][] = [
    // 0. Cecum -> Ascending Colon -> Hepatic Flexure (right flank, -X)
    [
      toLocal(-cw * 0.9, spec.colonCecumY - 0.012, cz + 0.005),
      toLocal(-cw * 0.98, spec.colonCecumY + 0.018, cz + 0.002),
      toLocal(-cw * 1.02, lerp(spec.colonCecumY, hepaticY, 0.56), cz - 0.004),
      toLocal(-cw * 0.95, hepaticY, cz + 0.003),
    ],
    // 1. Hepatic Flexure -> Gently Drooping Anterior Transverse Colon -> Higher Splenic Flexure
    [
      toLocal(-cw * 0.95, hepaticY, cz + 0.003),
      toLocal(-cw * 0.52, spec.colonTransverseY - 0.018, cz + 0.022),
      toLocal(0.0, spec.colonTransverseY - 0.026, cz + 0.028),
      toLocal(cw * 0.52, spec.colonTransverseY - 0.01, cz + 0.021),
      toLocal(cw * 0.96, splenicY, cz - 0.003),
    ],
    // 2. Splenic Flexure -> Descending Colon (left flank, +X)
    [
      toLocal(cw * 0.96, splenicY, cz - 0.003),
      toLocal(cw * 1.02, lerp(splenicY, spec.colonCecumY, 0.45), cz - 0.006),
      toLocal(cw * 0.96, spec.colonCecumY + 0.008, cz - 0.002),
      toLocal(cw * 0.82, spec.colonSigmoidY + 0.014, cz + 0.005),
    ],
    // 3. True S-Shaped Sigmoid Colon -> Rectum & Anal Canal (pelvic bowl)
    [
      toLocal(cw * 0.82, spec.colonSigmoidY + 0.014, cz + 0.005),
      toLocal(cw * 0.56, spec.colonSigmoidY - 0.01, cz + 0.013),
      toLocal(cw * 0.24, spec.colonSigmoidY + 0.012, cz + 0.006),
      toLocal(-0.008, spec.colonSigmoidY - 0.004, cz - 0.01),
      toLocal(0.0, lerp(spec.colonSigmoidY, spec.rectumBottomY, 0.55), cz - 0.017),
      toLocal(0.0, spec.rectumBottomY, cz - 0.019),
    ],
  ];

  const colonSegments: THREE.Group[] = [];
  const segTubularCount = Math.max(
    18,
    Math.floor(preset.largeIntestineTubularSegs / 4),
  );
  const haustraPerSeg = Math.max(5, Math.floor(preset.haustraCount / 4));
  const cPt = new THREE.Vector3();

  for (let s = 0; s < segmentPointSets.length; s += 1) {
    const pts = segmentPointSets[s];
    const segCurve = new THREE.CatmullRomCurve3(pts, false, 'centripetal', 0.5);
    const segCenter = segCurve.getPointAt(0.5);

    const segPivot = new THREE.Group();
    segPivot.name = `LargeIntestineSegment_${s}`;
    segPivot.userData.anatomyId = 'large_intestine';
    segPivot.userData.isDynamic = true;
    segPivot.position.copy(segCenter);
    largeIntestinePivot.add(segPivot);

    const localPts = pts.map((p) => p.clone().sub(segCenter));
    const localCurve = new THREE.CatmullRomCurve3(
      localPts,
      false,
      'centripetal',
      0.5,
    );

    const segRadius = cr * (s === 0 ? 1.1 : s === 3 ? 0.92 : 1.0);

    // Sculpt authentic organic haustra (pillow-like sacculations pinched by semilunar folds & 3 taeniae bands)
    const tubeGeo = new THREE.TubeGeometry(
      localCurve,
      segTubularCount,
      segRadius,
      preset.largeIntestineRadialSegs,
      false,
    );
    const pos = tubeGeo.attributes.position;
    const ringVerts = preset.largeIntestineRadialSegs + 1;
    const rings = segTubularCount + 1;

    for (let rIdx = 0; rIdx < rings; rIdx += 1) {
      const u = rIdx / segTubularCount;
      localCurve.getPointAt(u, cPt);

      // Rectum (distal half of segment 3) loses haustra and expands into smooth rectal ampulla before anal taper
      const haustraFade = s === 3 ? 1.0 - smoothstep(0.54, 0.78, u) : 1.0;
      const rectalProfile =
        s === 3
          ? 1.0 +
            0.16 * Math.exp(-(((u - 0.82) / 0.11) ** 2)) -
            0.34 * smoothstep(0.86, 1.0, u)
          : 1.0;

      // Pillow-shaped haustral sacculation: |sin|^0.72 creates rounded pouches with crisp semilunar constrictions
      const pouchWave = Math.pow(
        Math.abs(Math.sin(u * haustraPerSeg * Math.PI)),
        0.72,
      );
      const longitudinalHaustra = 0.84 + 0.3 * pouchWave;

      for (let k = 0; k < ringVerts; k += 1) {
        const idx = rIdx * ringVerts + k;
        const theta = (k / preset.largeIntestineRadialSegs) * Math.PI * 2;
        // Subtle 3-lobed triangular cross-section created by the 3 longitudinal taeniae coli ribbons
        const triLobule = 1.0 + 0.085 * pouchWave * Math.cos(theta * 3);
        const totalBulge =
          lerp(1.0, longitudinalHaustra * triLobule, haustraFade) *
          rectalProfile;

        const dx = pos.getX(idx) - cPt.x;
        const dy = pos.getY(idx) - cPt.y;
        const dz = pos.getZ(idx) - cPt.z;
        pos.setXYZ(
          idx,
          cPt.x + dx * totalBulge,
          cPt.y + dy * totalBulge,
          cPt.z + dz * totalBulge,
        );
      }
    }
    pos.needsUpdate = true;
    tubeGeo.computeVertexNormals();

    const segGeos: THREE.BufferGeometry[] = [tubeGeo];

    // Cecum blind pouch + delicate curved Vermiform Appendix on Segment 0 (lower anatomical right, -X)
    if (s === 0) {
      const cecumStart = localPts[0];
      const cecumBulb = new THREE.SphereGeometry(
        cr * 1.32,
        preset.sphereWidthSegs,
        preset.sphereHeightSegs,
      );
      cecumBulb.scale(1.06, 1.18, 0.96);
      cecumBulb.translate(cecumStart.x, cecumStart.y - 0.005, cecumStart.z);
      segGeos.push(cecumBulb);

      // Curved worm-like Vermiform Appendix curling inferomedially from posteromedial cecum
      const appendixCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(
          cecumStart.x + 0.009,
          cecumStart.y - 0.009,
          cecumStart.z - 0.002,
        ),
        new THREE.Vector3(
          cecumStart.x + 0.017,
          cecumStart.y - 0.02,
          cecumStart.z + 0.003,
        ),
        new THREE.Vector3(
          cecumStart.x + 0.014,
          cecumStart.y - 0.031,
          cecumStart.z - 0.002,
        ),
        new THREE.Vector3(
          cecumStart.x + 0.007,
          cecumStart.y - 0.036,
          cecumStart.z - 0.005,
        ),
      ]);
      const appendixGeo = new THREE.TubeGeometry(
        appendixCurve,
        14,
        cr * 0.25,
        8,
        false,
      );
      segGeos.push(appendixGeo);
    }

    // Anal Sphincter muscular cuff at distal Rectum on Segment 3
    if (s === 3) {
      const rectumEnd = localPts[localPts.length - 1];
      const sphincterPts = [
        new THREE.Vector2(cr * 0.5, -0.007),
        new THREE.Vector2(cr * 0.88, -0.002),
        new THREE.Vector2(cr * 0.94, 0),
        new THREE.Vector2(cr * 0.88, 0.002),
        new THREE.Vector2(cr * 0.66, 0.007),
      ];
      const rectalLathe = new THREE.LatheGeometry(
        sphincterPts,
        preset.latheRadialSegs,
      );
      rectalLathe.translate(rectumEnd.x, rectumEnd.y, rectumEnd.z);
      segGeos.push(rectalLathe);
    }

    const mergedSegGeo = mergeNormalizedGeometries(segGeos);
    if (mergedSegGeo) {
      const segMesh = new THREE.Mesh(mergedSegGeo, primaryMat);
      segMesh.name = `LargeIntestineHaustraMesh_${s}`;
      segMesh.userData.anatomyId = 'large_intestine';
      segMesh.userData.isStatic = true;
      segMesh.renderOrder = 2;
      segPivot.add(segMesh);
    }

    // Anterior Taenia Coli muscular ribbon sampled smoothly along the anterior face of the colon
    const taeniaSampleCount = 12;
    const taeniaEndU = s === 3 ? 0.62 : 1.0; // Taeniae coli merge into smooth rectal wall before rectum
    const taeniaPts: THREE.Vector3[] = [];
    for (let t = 0; t <= taeniaSampleCount; t += 1) {
      const u = (t / taeniaSampleCount) * taeniaEndU;
      const p = localCurve.getPointAt(u);
      taeniaPts.push(new THREE.Vector3(p.x, p.y, p.z + segRadius * 0.84));
    }
    const taeniaCurve = new THREE.CatmullRomCurve3(taeniaPts);
    const taeniaGeo = new THREE.TubeGeometry(
      taeniaCurve,
      Math.max(12, Math.floor(segTubularCount * taeniaEndU)),
      segRadius * 0.14,
      6,
      false,
    );
    const taeniaMesh = new THREE.Mesh(taeniaGeo, accentMat);
    taeniaMesh.name = `LargeIntestineTaeniaColi_${s}`;
    taeniaMesh.userData.anatomyId = 'large_intestine';
    taeniaMesh.userData.isStatic = true;
    taeniaMesh.renderOrder = 3;
    segPivot.add(taeniaMesh);

    colonSegments.push(segPivot);
  }

  return {
    group,
    largeIntestinePivot,
    colonSegments,
    materials: { primaryMat, accentMat },
  };
}

/**
 * 5. LIVER ('liver') — Batch 2 Full-Size Anatomically Proportioned Bi-Lobed Wedge:
 * Recognizable large bi-lobed wedge organ filling the right upper quadrant (-X) under
 * the right hemidiaphragm and tapering smoothly across the midline as the left lobe
 * partially draping over the upper-front lesser curvature of the stomach.
 * Rich bioluminescent ruby-mahogany (#991b1b / #b91c1c) with a sculpted interlobar
 * falciform ligament ridge and glowing hepatic filtration vascular branches.
 */
function buildLiverGroup(
  preset: DigestiveQualityPreset,
  spec: DigestiveSexSpec,
): {
  group: THREE.Group;
  liverPivot: THREE.Group;
  materials: OrganMaterialSet;
} {
  const group = new THREE.Group();
  group.name = 'DigestiveLiverGroup';
  group.userData.anatomyId = 'liver';
  group.userData.isStatic = true;

  const liverPivot = new THREE.Group();
  liverPivot.name = 'LiverMetabolicPivot';
  liverPivot.userData.anatomyId = 'liver';
  liverPivot.userData.isDynamic = true;
  liverPivot.position.set(
    spec.liverCenterX,
    spec.liverCenterY,
    spec.liverCenterZ,
  );
  group.add(liverPivot);

  const primaryMat = new THREE.MeshPhysicalMaterial({
    color: LIVER_BASE_COLOR.clone(),
    emissive: LIVER_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.48,
    roughness: 0.22,
    metalness: 0.05,
    clearcoat: 0.9,
    clearcoatRoughness: 0.14,
    sheen: 0.58,
    sheenRoughness: 0.26,
    sheenColor: LIVER_ACCENT_COLOR.clone(),
    transparent: true,
    opacity: 0.9,
    depthWrite: true,
  });
  primaryMat.userData = { lodBaseOpacity: 0.9, lodSolidDepthWrite: true };

  const accentMat = new THREE.MeshPhysicalMaterial({
    color: LIVER_ACCENT_COLOR.clone(),
    emissive: LIVER_ACCENT_EMISSIVE.clone(),
    emissiveIntensity: 0.68,
    roughness: 0.32,
    metalness: 0.04,
    clearcoat: 0.68,
    transparent: true,
    opacity: 0.86,
    depthWrite: false,
  });
  accentMat.userData = { lodBaseOpacity: 0.86, lodSolidDepthWrite: false };

  // Sculpt full-size bi-lobed wedge Liver from high-res unit sphere:
  // nx = -1 (broad, deep right costal dome filling RUQ) -> rl = 0.62 (falciform notch) -> nx = +1 (sleek tapered left lobe draping across midline over upper-front stomach)
  const liverGeo = new THREE.SphereGeometry(
    1,
    preset.liverSegs,
    Math.max(16, Math.floor(preset.liverSegs * 0.82)),
  );
  const pos = liverGeo.attributes.position;
  const hw = spec.liverHalfW;
  const hh = spec.liverHalfH;
  const hd = spec.liverHalfD;

  for (let i = 0; i < pos.count; i += 1) {
    const nx = pos.getX(i); // -1 (anatomical right lateral costal edge) to +1 (anatomical left lobe tip)
    const ny = pos.getY(i); // -1 (concave visceral underside) to +1 (convex diaphragmatic dome)
    const nz = pos.getZ(i); // -1 (posterior bare area) to +1 (anterior convex surface)

    const rl = (nx + 1) * 0.5; // 0 = far right costal edge, ~0.62 = falciform interlobar boundary, 1 = left lobe apex

    // Horizontal width shaping: full rounded right costal flank + sleek tapering left lobe reaching past midline over upper stomach
    let x = nx * hw;
    if (nx < 0) {
      // Broaden right lobe slightly along costal margin for unmistakable wedge mass
      x *= 1.03;
    } else {
      // Extend left lobe smoothly across midline
      x *= 1.08;
    }

    // Distinct bi-lobed vertical envelope:
    // Large right lobe maintains tall vertical volume from rl = 0..0.52, then steps smoothly across the falciform groove into the sleek tapered left lobe
    const rightLobeHeight = 1.06 - 0.14 * Math.pow(Math.min(rl / 0.55, 1), 1.4);
    const leftLobeTaper = 1.0 - 0.66 * smoothstep(0.46, 1.0, rl);
    const verticalEnvelope = rightLobeHeight * leftLobeTaper;

    // Subtle anatomical interlobar notch at rl ~ 0.61 where the falciform ligament separates right & left lobes
    const falciformNotch =
      Math.exp(-(((rl - 0.61) / 0.065) ** 2)) *
      (nz > -0.1 ? 0.5 + 0.5 * nz : 0.25);

    // Anteroposterior depth: deep bulky right lobe tapering smoothly toward anterior wedge edge of left lobe
    const depthEnvelope =
      (1.06 - 0.54 * Math.pow(rl, 1.35)) * (1.0 - 0.14 * falciformNotch);

    // Classic oblique inferior border rising steeply from right costal margin (-X, -Y) toward left epigastrium (+X, +Y)
    const obliqueInferiorRise = hh * (0.86 * Math.pow(rl, 1.08));

    let y = ny * hh * verticalEnvelope;
    if (ny >= 0) {
      // Smooth convex diaphragmatic dome hugging the right hemidiaphragm and dipping gently at cardiac impression near midline
      const rightDomeBoost =
        Math.exp(-(((rl - 0.24) / 0.3) ** 2)) * hh * 0.22 * Math.pow(ny, 0.85);
      const cardiacImpression =
        Math.exp(-(((rl - 0.72) / 0.18) ** 2)) * hh * 0.1 * ny;
      // Gently slope top edge slightly downward from right dome to left tip
      const leftSlope = -smoothstep(0.55, 1.0, rl) * hh * 0.08 * ny;
      y += rightDomeBoost - cardiacImpression + leftSlope - falciformNotch * hh * 0.06 * ny;
    } else {
      // Oblique visceral underside rising cleanly from right-inferior toward left-superior
      const down = -ny;
      y =
        y * (1.0 - 0.28 * rl) +
        obliqueInferiorRise * (0.36 + 0.64 * down);

      // Visceral fossae on underside:
      // 1) Gallbladder & colonic fossa under right lobe (rl ~ 0.36)
      const gbFossa =
        Math.exp(-(((rl - 0.36) / 0.18) ** 2)) * hh * 0.18 * down;
      // 2) Gastric impression under left lobe (rl ~ 0.76) so left lobe cradles upper-front stomach cleanly
      const gastricImpression =
        Math.exp(-(((rl - 0.78) / 0.22) ** 2)) * hh * 0.2 * down;
      // 3) Subtle sharpening of the anterior-inferior wedge margin
      const anteriorMarginTuck =
        nz > 0.2 ? (nz - 0.2) * hh * 0.14 * down : 0;

      y += gbFossa + gastricImpression + anteriorMarginTuck;
    }

    let z = nz * hd * depthEnvelope;
    // Gentle anatomical wrap curving smoothly around anterior abdominal wall
    z += Math.sin(rl * Math.PI) * hd * 0.16;
    // Left lobe sweeps slightly anteriorly (+Z) so it drapes naturally over the front-upper stomach without colliding with esophagus/lesser curvature
    const leftAnteriorSweep = smoothstep(0.52, 0.96, rl);
    z += leftAnteriorSweep * hd * 0.42;

    // Slight anterior depression along the falciform groove
    if (nz > 0) {
      z -= falciformNotch * hd * 0.12 * nz;
    } else {
      // Gently flatten posterior bare area where right lobe rests against retroperitoneum/IVC/right kidney
      z *= 0.82;
    }

    // Sharpen the anterior-inferior margin subtly into a classic hepatic wedge edge
    if (ny < 0 && nz > 0) {
      const edgeTighten = (-ny) * nz;
      z *= 1.0 - 0.16 * edgeTighten;
    }

    pos.setXYZ(i, x, y, z);
  }
  pos.needsUpdate = true;
  liverGeo.computeVertexNormals();
  liverGeo.computeBoundingBox();
  liverGeo.computeBoundingSphere();

  const liverMesh = new THREE.Mesh(liverGeo, primaryMat);
  liverMesh.name = 'LiverWedgeLobes';
  liverMesh.userData.anatomyId = 'liver';
  liverMesh.userData.isStatic = true;
  liverMesh.renderOrder = 2;
  liverPivot.add(liverMesh);

  // Secondary anatomical details: Sculpted Falciform Ligament & Ligamentum Teres ridge + Hepatic Filtration Vascular Tree
  const accentGeos: THREE.BufferGeometry[] = [];

  // Falciform ligament ridge tracing the exact interlobar groove (rl ~ 0.61 => x ~ +0.22 * hw)
  const falciformCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(hw * 0.2, hh * 0.72, hd * 0.44),
    new THREE.Vector3(hw * 0.23, hh * 0.42, hd * 0.84),
    new THREE.Vector3(hw * 0.24, hh * 0.08, hd * 0.88),
    new THREE.Vector3(hw * 0.22, -hh * 0.2, hd * 0.72),
    new THREE.Vector3(hw * 0.19, -hh * 0.34, hd * 0.56),
  ]);
  const falciformGeo = new THREE.TubeGeometry(
    falciformCurve,
    18,
    hh * 0.044,
    8,
    false,
  );
  falciformGeo.scale(0.65, 1.0, 1.35); // Crisp fascia-ridge blade profile
  accentGeos.push(falciformGeo);

  // Subtle Coronary / Triangular superior ligament accent curving across diaphragmatic dome
  const coronaryCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-hw * 0.52, hh * 0.84, hd * 0.18),
    new THREE.Vector3(-hw * 0.12, hh * 0.86, hd * 0.36),
    new THREE.Vector3(hw * 0.2, hh * 0.72, hd * 0.44),
    new THREE.Vector3(hw * 0.52, hh * 0.54, hd * 0.42),
  ]);
  accentGeos.push(
    new THREE.TubeGeometry(coronaryCurve, 16, hh * 0.026, 6, false),
  );

  // Glowing hepatic filtration / portal lobular branches inside/near anterior capsule shimmering during liver detox
  const rightUpperPortalCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-hw * 0.04, -hh * 0.06, hd * 0.38),
    new THREE.Vector3(-hw * 0.36, hh * 0.22, hd * 0.8),
    new THREE.Vector3(-hw * 0.74, hh * 0.44, hd * 0.54),
  ]);
  accentGeos.push(
    new THREE.TubeGeometry(rightUpperPortalCurve, 16, hh * 0.036, 6, false),
  );

  const rightLowerPortalCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-hw * 0.28, hh * 0.08, hd * 0.74),
    new THREE.Vector3(-hw * 0.58, -hh * 0.24, hd * 0.68),
    new THREE.Vector3(-hw * 0.82, -hh * 0.46, hd * 0.36),
  ]);
  accentGeos.push(
    new THREE.TubeGeometry(rightLowerPortalCurve, 14, hh * 0.032, 6, false),
  );

  const leftPortalCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(hw * 0.06, hh * 0.12, hd * 0.66),
    new THREE.Vector3(hw * 0.44, hh * 0.26, hd * 0.74),
    new THREE.Vector3(hw * 0.78, hh * 0.32, hd * 0.56),
  ]);
  accentGeos.push(
    new THREE.TubeGeometry(leftPortalCurve, 14, hh * 0.032, 6, false),
  );

  const mergedLiverAccents = mergeNormalizedGeometries(accentGeos);
  if (mergedLiverAccents) {
    const accentMesh = new THREE.Mesh(mergedLiverAccents, accentMat);
    accentMesh.name = 'LiverFalciformAndFiltrationVessels';
    accentMesh.userData.anatomyId = 'liver';
    accentMesh.userData.isStatic = true;
    accentMesh.renderOrder = 3;
    liverPivot.add(accentMesh);
  }

  return {
    group,
    liverPivot,
    materials: { primaryMat, accentMat },
  };
}

/**
 * 6. GALLBLADDER ('gallbladder') — Phase 35:
 * Compact translucent emerald-teal pear-shaped sac (#10b981 / #34d399) tucked cleanly
 * inside the right visceral fossa under the enlarged liver, connected via a curved cystic
 * & common bile duct into the descending duodenum, with traveling emerald-cyan bile pulses.
 */
function buildGallbladderGroup(
  preset: DigestiveQualityPreset,
  spec: DigestiveSexSpec,
): {
  group: THREE.Group;
  gallbladderSacPivot: THREE.Group;
  bileDuctCurve: THREE.CatmullRomCurve3;
  bilePulseNodes: BilePulseNode[];
  materials: OrganMaterialSet;
} {
  const group = new THREE.Group();
  group.name = 'DigestiveGallbladderGroup';
  group.userData.anatomyId = 'gallbladder';
  group.userData.isStatic = true;

  const primaryMat = new THREE.MeshPhysicalMaterial({
    color: GALLBLADDER_BASE_COLOR.clone(),
    emissive: GALLBLADDER_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.56,
    roughness: 0.18,
    metalness: 0.04,
    clearcoat: 0.92,
    clearcoatRoughness: 0.12,
    sheen: 0.65,
    sheenRoughness: 0.25,
    sheenColor: GALLBLADDER_DUCT_COLOR.clone(),
    transparent: true,
    opacity: 0.88,
    depthWrite: true,
  });
  primaryMat.userData = { lodBaseOpacity: 0.88, lodSolidDepthWrite: true };

  const accentMat = new THREE.MeshPhysicalMaterial({
    color: GALLBLADDER_DUCT_COLOR.clone(),
    emissive: GALLBLADDER_DUCT_EMISSIVE.clone(),
    emissiveIntensity: 0.72,
    roughness: 0.26,
    metalness: 0.05,
    clearcoat: 0.76,
    transparent: true,
    opacity: 0.86,
    depthWrite: false,
  });
  accentMat.userData = { lodBaseOpacity: 0.86, lodSolidDepthWrite: false };

  const s = spec.gallbladderScale;
  const gallbladderSacPivot = new THREE.Group();
  gallbladderSacPivot.name = 'GallbladderSacPivot';
  gallbladderSacPivot.userData.anatomyId = 'gallbladder';
  gallbladderSacPivot.userData.isDynamic = true;
  gallbladderSacPivot.position.set(
    spec.gallbladderX,
    spec.gallbladderY,
    spec.gallbladderZ,
  );
  // Orient pear fundus anteroinferiorly peeking from liver fossa and neck posterosuperomedially toward porta hepatis
  gallbladderSacPivot.rotation.set(0.42, 0.25, -0.58);
  group.add(gallbladderSacPivot);

  // Pear-shaped profile using LatheGeometry (bottom = bulbous fundus, top = tapered cystic neck)
  const pearPts: THREE.Vector2[] = [
    new THREE.Vector2(0.0005 * s, -0.0155 * s),
    new THREE.Vector2(0.0068 * s, -0.014 * s),
    new THREE.Vector2(0.0108 * s, -0.0095 * s),
    new THREE.Vector2(0.0114 * s, -0.0035 * s),
    new THREE.Vector2(0.0092 * s, 0.0035 * s),
    new THREE.Vector2(0.0056 * s, 0.0105 * s),
    new THREE.Vector2(0.003 * s, 0.016 * s),
    new THREE.Vector2(0.0018 * s, 0.0185 * s),
  ];
  const pearGeo = new THREE.LatheGeometry(pearPts, preset.gallbladderLatheSegs);
  pearGeo.computeVertexNormals();
  const pearMesh = new THREE.Mesh(pearGeo, primaryMat);
  pearMesh.name = 'GallbladderPearSac';
  pearMesh.userData.anatomyId = 'gallbladder';
  pearMesh.userData.isStatic = true;
  pearMesh.renderOrder = 3;
  gallbladderSacPivot.add(pearMesh);

  // Spiral valve neck cuff accent (LatheGeometry collar)
  const cuffPts = [
    new THREE.Vector2(0.0028 * s, 0.0125 * s),
    new THREE.Vector2(0.0044 * s, 0.0152 * s),
    new THREE.Vector2(0.0026 * s, 0.0182 * s),
  ];
  const cuffGeo = new THREE.LatheGeometry(
    cuffPts,
    Math.max(10, preset.gallbladderLatheSegs - 2),
  );
  const cuffMesh = new THREE.Mesh(cuffGeo, accentMat);
  cuffMesh.name = 'GallbladderCysticNeckCuff';
  cuffMesh.userData.anatomyId = 'gallbladder';
  cuffMesh.userData.isStatic = true;
  cuffMesh.renderOrder = 4;
  gallbladderSacPivot.add(cuffMesh);

  // Cystic & Common Bile Duct curving from gallbladder neck into descending duodenum
  const neckStart = new THREE.Vector3(
    spec.gallbladderX + 0.009 * s,
    spec.gallbladderY + 0.012 * s,
    spec.gallbladderZ - 0.006 * s,
  );
  const bileDuctCurve = new THREE.CatmullRomCurve3([
    neckStart,
    new THREE.Vector3(
      lerp(neckStart.x, spec.duodenumPapillaX, 0.36),
      neckStart.y + 0.005 * s,
      lerp(neckStart.z, spec.duodenumPapillaZ, 0.44),
    ),
    new THREE.Vector3(
      lerp(neckStart.x, spec.duodenumPapillaX, 0.78),
      lerp(neckStart.y, spec.duodenumPapillaY, 0.56),
      lerp(neckStart.z, spec.duodenumPapillaZ, 0.8),
    ),
    new THREE.Vector3(
      spec.duodenumPapillaX,
      spec.duodenumPapillaY,
      spec.duodenumPapillaZ,
    ),
  ]);

  const ductGeo = new THREE.TubeGeometry(
    bileDuctCurve,
    20,
    0.0024 * s,
    8,
    false,
  );
  const ductMesh = new THREE.Mesh(ductGeo, accentMat);
  ductMesh.name = 'CommonBileDuctTube';
  ductMesh.userData.anatomyId = 'gallbladder';
  ductMesh.userData.isStatic = true;
  ductMesh.renderOrder = 3;
  group.add(ductMesh);

  // Dynamic traveling emerald-cyan bile glow pulses down the bile duct into duodenum
  const bilePulseNodes: BilePulseNode[] = [];
  const sharedPulseGeo = new THREE.SphereGeometry(0.0034 * s, 10, 8);
  for (let i = 0; i < preset.bilePulseCount; i += 1) {
    const pulseMat = accentMat.clone();
    pulseMat.userData = { lodBaseOpacity: 0.92, lodSolidDepthWrite: false };
    const pulseMesh = new THREE.Mesh(sharedPulseGeo, pulseMat);
    pulseMesh.name = `GallbladderBilePulse_${i}`;
    pulseMesh.userData.anatomyId = 'gallbladder';
    pulseMesh.userData.isDynamic = true;
    pulseMesh.renderOrder = 4;
    group.add(pulseMesh);

    bilePulseNodes.push({
      mesh: pulseMesh,
      material: pulseMat,
      phaseOffset: i / preset.bilePulseCount,
    });
  }

  return {
    group,
    gallbladderSacPivot,
    bileDuctCurve,
    bilePulseNodes,
    materials: { primaryMat, accentMat },
  };
}

/**
 * 7. PANCREAS ('pancreas') — Phase 35:
 * Elongated lobulated golden-ochre gland (#f59e0b / #fbbf24) resting retroperitoneally
 * behind/below the stomach curve from its head inside the duodenal C-loop across to
 * its tapering tail. Includes the central pancreatic duct (Wirsung) and glowing Islets
 * of Langerhans nodes pulsing luminous cyan-gold insulin waves.
 */
function buildPancreasGroup(
  preset: DigestiveQualityPreset,
  spec: DigestiveSexSpec,
): {
  group: THREE.Group;
  pancreasPivot: THREE.Group;
  isletNodes: PancreasIsletNode[];
  materials: OrganMaterialSet;
} {
  const group = new THREE.Group();
  group.name = 'DigestivePancreasGroup';
  group.userData.anatomyId = 'pancreas';
  group.userData.isStatic = true;

  const centerX = lerp(spec.pancreasHeadX, spec.pancreasTailX, 0.45);
  const centerY = lerp(spec.pancreasHeadY, spec.pancreasTailY, 0.45);
  const centerZ = lerp(spec.pancreasHeadZ, spec.pancreasTailZ, 0.45);

  const pancreasPivot = new THREE.Group();
  pancreasPivot.name = 'PancreasEndocrinePivot';
  pancreasPivot.userData.anatomyId = 'pancreas';
  pancreasPivot.userData.isDynamic = true;
  pancreasPivot.position.set(centerX, centerY, centerZ);
  group.add(pancreasPivot);

  const primaryMat = new THREE.MeshPhysicalMaterial({
    color: PANCREAS_BASE_COLOR.clone(),
    emissive: PANCREAS_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.54,
    roughness: 0.34,
    metalness: 0.04,
    clearcoat: 0.62,
    clearcoatRoughness: 0.26,
    sheen: 0.62,
    sheenRoughness: 0.34,
    sheenColor: PANCREAS_DUCT_COLOR.clone(),
    transparent: true,
    opacity: 0.9,
    depthWrite: true,
  });
  primaryMat.userData = { lodBaseOpacity: 0.9, lodSolidDepthWrite: true };

  const accentMat = new THREE.MeshPhysicalMaterial({
    color: PANCREAS_DUCT_COLOR.clone(),
    emissive: PANCREAS_DUCT_EMISSIVE.clone(),
    emissiveIntensity: 0.72,
    roughness: 0.2,
    metalness: 0.05,
    clearcoat: 0.8,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  });
  accentMat.userData = { lodBaseOpacity: 0.88, lodSolidDepthWrite: false };

  const toLocal = (x: number, y: number, z: number) =>
    new THREE.Vector3(x - centerX, y - centerY, z - centerZ);

  // Horizontal retroperitoneal axis: Head (inside duodenum C-loop) -> Neck -> Body -> Tail
  const pancreasCurve = new THREE.CatmullRomCurve3([
    toLocal(spec.pancreasHeadX, spec.pancreasHeadY - 0.004, spec.pancreasHeadZ),
    toLocal(
      lerp(spec.pancreasHeadX, spec.pancreasTailX, 0.22),
      lerp(spec.pancreasHeadY, spec.pancreasTailY, 0.25),
      spec.pancreasHeadZ + 0.002,
    ),
    toLocal(
      lerp(spec.pancreasHeadX, spec.pancreasTailX, 0.58),
      lerp(spec.pancreasHeadY, spec.pancreasTailY, 0.6),
      lerp(spec.pancreasHeadZ, spec.pancreasTailZ, 0.55),
    ),
    toLocal(spec.pancreasTailX, spec.pancreasTailY, spec.pancreasTailZ),
  ]);

  const rawBody = new THREE.TubeGeometry(
    pancreasCurve,
    preset.pancreasTubularSegs,
    spec.pancreasRadius,
    preset.pancreasRadialSegs,
    false,
  );

  // Sculpt broad pancreatic head, gentle neck waist, and organic acinar lobulations
  const posAttr = rawBody.attributes.position;
  const ringVerts = preset.pancreasRadialSegs + 1;
  const rings = preset.pancreasTubularSegs + 1;
  const cPt = new THREE.Vector3();

  for (let rIdx = 0; rIdx < rings; rIdx += 1) {
    const u = rIdx / preset.pancreasTubularSegs;
    pancreasCurve.getPointAt(u, cPt);

    const headBulb = 0.34 * Math.exp(-(((u - 0.08) / 0.16) ** 2));
    const taper = lerp(1.04, 0.48, Math.pow(u, 0.92)) + headBulb;

    for (let k = 0; k < ringVerts; k += 1) {
      const idx = rIdx * ringVerts + k;
      const theta = (k / preset.pancreasRadialSegs) * Math.PI * 2;
      const lobule =
        1.0 +
        0.13 * Math.sin(u * Math.PI * 16 + theta * 2) +
        0.07 * Math.cos(u * Math.PI * 26 - theta * 3);

      const dx = posAttr.getX(idx) - cPt.x;
      const dy = posAttr.getY(idx) - cPt.y;
      const dz = posAttr.getZ(idx) - cPt.z;

      posAttr.setXYZ(
        idx,
        cPt.x + dx * taper * lobule,
        cPt.y + dy * taper * lobule * 1.12,
        cPt.z + dz * taper * lobule * 0.72,
      );
    }
  }
  posAttr.needsUpdate = true;
  rawBody.computeVertexNormals();

  const bodyGeos: THREE.BufferGeometry[] = [rawBody];

  const headCap = new THREE.SphereGeometry(
    spec.pancreasRadius * 1.24,
    Math.max(10, preset.pancreasRadialSegs),
    Math.max(8, preset.pancreasRadialSegs - 2),
  );
  headCap.scale(0.95, 1.18, 0.72);
  const headLocal = toLocal(
    spec.pancreasHeadX - 0.002,
    spec.pancreasHeadY - 0.005,
    spec.pancreasHeadZ,
  );
  headCap.translate(headLocal.x, headLocal.y, headLocal.z);
  bodyGeos.push(headCap);

  const tailCap = new THREE.SphereGeometry(spec.pancreasRadius * 0.52, 10, 8);
  const tailLocal = toLocal(
    spec.pancreasTailX,
    spec.pancreasTailY,
    spec.pancreasTailZ,
  );
  tailCap.translate(tailLocal.x, tailLocal.y, tailLocal.z);
  bodyGeos.push(tailCap);

  const mergedPancreasBody = mergeNormalizedGeometries(bodyGeos);
  if (mergedPancreasBody) {
    const bodyMesh = new THREE.Mesh(mergedPancreasBody, primaryMat);
    bodyMesh.name = 'PancreasLobulatedGland';
    bodyMesh.userData.anatomyId = 'pancreas';
    bodyMesh.userData.isStatic = true;
    bodyMesh.renderOrder = 2;
    pancreasPivot.add(bodyMesh);
  }

  // Main Pancreatic Duct (Duct of Wirsung) running anteriorly along the gland to duodenum
  const ductPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 6; i += 1) {
    const u = i / 6;
    const p = pancreasCurve.getPointAt(u);
    ductPts.push(new THREE.Vector3(p.x, p.y, p.z + spec.pancreasRadius * 0.62));
  }
  const ductCurve = new THREE.CatmullRomCurve3(ductPts);
  const ductGeo = new THREE.TubeGeometry(
    ductCurve,
    Math.max(14, Math.floor(preset.pancreasTubularSegs * 0.7)),
    spec.pancreasRadius * 0.16,
    6,
    false,
  );
  const ductMesh = new THREE.Mesh(ductGeo, accentMat);
  ductMesh.name = 'PancreaticMainDuct';
  ductMesh.userData.anatomyId = 'pancreas';
  ductMesh.userData.isStatic = true;
  ductMesh.renderOrder = 3;
  pancreasPivot.add(ductMesh);

  // Dynamic glowing Islets of Langerhans endocrine cluster nodes for live insulin waves
  const isletNodes: PancreasIsletNode[] = [];
  const sharedIsletGeo = new THREE.SphereGeometry(
    spec.pancreasRadius * 0.34,
    10,
    8,
  );
  for (let i = 0; i < preset.pancreasIsletCount; i += 1) {
    const u = lerp(
      0.14,
      0.9,
      i / Math.max(1, preset.pancreasIsletCount - 1),
    );
    const pt = pancreasCurve.getPointAt(u);
    const isletMat = accentMat.clone();
    isletMat.userData = { lodBaseOpacity: 0.9, lodSolidDepthWrite: false };
    const isletMesh = new THREE.Mesh(sharedIsletGeo, isletMat);
    isletMesh.name = `PancreasIsletCluster_${i}`;
    isletMesh.userData.anatomyId = 'pancreas';
    isletMesh.userData.isDynamic = true;
    isletMesh.position.set(
      pt.x,
      pt.y + (i % 2 === 0 ? 0.0022 : -0.0022),
      pt.z + spec.pancreasRadius * 0.68,
    );
    isletMesh.renderOrder = 4;
    pancreasPivot.add(isletMesh);

    isletNodes.push({
      mesh: isletMesh,
      material: isletMat,
      phaseOffset: i / preset.pancreasIsletCount,
    });
  }

  return {
    group,
    pancreasPivot,
    isletNodes,
    materials: { primaryMat, accentMat },
  };
}

/**
 * Phase 34 & 35 + Batch 2 Visual Overhaul — System 7 (Digestive Tract + Accessory Organs):
 * Builds the anatomically proportioned bi-lobed liver, sculpted organic J-stomach with
 * seamless esophagus/duodenum transitions, dense 3D-layered small intestine coil mass,
 * haustrated framing large intestine, gallbladder, and lobulated pancreas.
 */
export function buildDigestiveMacro(
  quality: GraphicsQuality,
  sex: AnatomySex,
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];
  const spec = sex === 'male' ? MALE_DIGESTIVE_SPEC : FEMALE_DIGESTIVE_SPEC;

  const rootGroup = new THREE.Group();
  rootGroup.name = `DigestiveMacro_${sex}`;
  rootGroup.userData.systemId = 'digestive';

  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'DigestiveMacroBody';
  bodyGroup.userData.isStatic = true;
  bodyGroup.position.y = BODY_GROUND_OFFSET_Y;
  rootGroup.add(bodyGroup);

  const esophagusBuilt = buildEsophagusGroup(preset, spec);
  const stomachBuilt = buildStomachGroup(preset, spec);
  const smallIntestineBuilt = buildSmallIntestineGroup(preset, spec);
  const largeIntestineBuilt = buildLargeIntestineGroup(preset, spec);
  const liverBuilt = buildLiverGroup(preset, spec);
  const gallbladderBuilt = buildGallbladderGroup(preset, spec);
  const pancreasBuilt = buildPancreasGroup(preset, spec);

  bodyGroup.add(
    esophagusBuilt.group,
    stomachBuilt.group,
    smallIntestineBuilt.group,
    largeIntestineBuilt.group,
    liverBuilt.group,
    gallbladderBuilt.group,
    pancreasBuilt.group,
  );

  const refs: DigestiveMacroRefs = {
    visualActivity: physiologyEngine.digestiveActivity / 100,
    visualDetox: clamp01((physiologyEngine.liverDetoxLoad - 35) / 65),
    visualBile: clamp01((physiologyEngine.bileFlow - 40) / 60),
    visualInsulin: clamp01(
      Math.max(
        (physiologyEngine.bloodGlucose - 130) / 90,
        (physiologyEngine.insulinLevel - 50) / 50,
      ),
    ),
    metabolicTime: 0,
    esophagusCurve: esophagusBuilt.curve,
    esophagusGroup: esophagusBuilt.group,
    esophagusBolusNodes: esophagusBuilt.bolusNodes,
    stomachPivot: stomachBuilt.stomachPivot,
    stomachChurnBands: stomachBuilt.churnBands,
    smallIntestinePivot: smallIntestineBuilt.smallIntestinePivot,
    smallIntestineLoopPivots: smallIntestineBuilt.loopPivots,
    largeIntestinePivot: largeIntestineBuilt.largeIntestinePivot,
    largeIntestineSegments: largeIntestineBuilt.colonSegments,
    liverPivot: liverBuilt.liverPivot,
    gallbladderSacPivot: gallbladderBuilt.gallbladderSacPivot,
    bileDuctCurve: gallbladderBuilt.bileDuctCurve,
    bilePulseNodes: gallbladderBuilt.bilePulseNodes,
    pancreasPivot: pancreasBuilt.pancreasPivot,
    pancreasIsletNodes: pancreasBuilt.isletNodes,
    materialsById: {
      esophagus: esophagusBuilt.materials,
      stomach: stomachBuilt.materials,
      small_intestine: smallIntestineBuilt.materials,
      large_intestine: largeIntestineBuilt.materials,
      liver: liverBuilt.materials,
      gallbladder: gallbladderBuilt.materials,
      pancreas: pancreasBuilt.materials,
    },
  };
  rootGroup.userData.digestiveMacroRefs = refs;
  freezeStaticTransforms(rootGroup);

  // Initialize bolus & bile pulse positions cleanly on first frame
  updateDigestiveMacro(rootGroup, 0, 0, null);

  return rootGroup;
}

/**
 * Drives live sequential peristaltic contraction/glow waves down the esophagus,
 * rhythmic gastric churning in the J-shaped stomach, sequential rippling along
 * the dense 3D small intestine and haustrated colon, liver detox shimmer,
 * gallbladder bile flow, and pancreatic insulin endocrine waves.
 * Zero GC allocations (reuses SCRATCH_VEC3 / SCRATCH_COLOR and module scratch buffers).
 */
export function updateDigestiveMacro(
  group: THREE.Group,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null,
): void {
  const refs = group.userData.digestiveMacroRefs as
    | DigestiveMacroRefs
    | undefined;
  if (!refs) return;

  const isArrest =
    physiologyEngine.ecgRhythm === 'arrest' ||
    physiologyEngine.status === 'arrest';
  const targetActivityNorm = isArrest
    ? 0
    : clamp01(physiologyEngine.digestiveActivity / 100);

  const targetDetoxNorm = isArrest
    ? 0
    : physiologyEngine.liverDetoxLoad > 35
      ? clamp01((physiologyEngine.liverDetoxLoad - 35) / 55)
      : 0;
  const targetBileNorm = isArrest
    ? 0
    : physiologyEngine.bileFlow > 40
      ? clamp01((physiologyEngine.bileFlow - 40) / 50)
      : 0;
  const targetInsulinNorm = isArrest
    ? 0
    : physiologyEngine.bloodGlucose > 130 || physiologyEngine.insulinLevel > 50
      ? clamp01(
          Math.max(
            (physiologyEngine.bloodGlucose - 130) / 90,
            (physiologyEngine.insulinLevel - 50) / 48,
          ),
        )
      : 0;

  if (dt > 0) {
    refs.visualActivity = THREE.MathUtils.damp(
      refs.visualActivity,
      targetActivityNorm,
      7.5,
      dt,
    );
    refs.visualDetox = THREE.MathUtils.damp(
      refs.visualDetox,
      targetDetoxNorm,
      6.5,
      dt,
    );
    refs.visualBile = THREE.MathUtils.damp(
      refs.visualBile,
      targetBileNorm,
      7.0,
      dt,
    );
    refs.visualInsulin = THREE.MathUtils.damp(
      refs.visualInsulin,
      targetInsulinNorm,
      7.0,
      dt,
    );
    if (!isArrest) {
      refs.metabolicTime += dt;
    }
  } else {
    refs.visualActivity = targetActivityNorm;
    refs.visualDetox = targetDetoxNorm;
    refs.visualBile = targetBileNorm;
    refs.visualInsulin = targetInsulinNorm;
  }

  const activity = refs.visualActivity;
  const detoxLevel = refs.visualDetox;
  const bileLevel = refs.visualBile;
  const insulinOutput = refs.visualInsulin;
  const mTime = refs.metabolicTime;
  const phase = physiologyEngine.peristalsisPhase;
  const cycPhase = ((phase % 1) + 1) % 1;

  // Sequential Peristaltic Wave Envelope along the GI tract
  const esophagusWave = gaussianWave(cycPhase, 0.14, 0.18) * activity;
  const stomachWave = gaussianWave(cycPhase, 0.38, 0.2) * activity;
  const smallIntestineWave = gaussianWave(cycPhase, 0.64, 0.22) * activity;
  const largeIntestineWave = gaussianWave(cycPhase, 0.88, 0.22) * activity;

  // =========================================================================
  // 1. ESOPHAGUS PERISTALTIC BOLUS WAVE (traveling top -> bottom into cardia)
  // =========================================================================
  const bolusNodes = refs.esophagusBolusNodes;
  for (let i = 0; i < bolusNodes.length; i += 1) {
    const node = bolusNodes[i];
    const u = ((phase * 1.15 + node.phaseOffset) % 1 + 1) % 1;
    refs.esophagusCurve.getPointAt(u, SCRATCH_VEC3);
    refs.esophagusCurve.getTangentAt(u, _curveTangent).normalize();

    node.mesh.position.copy(SCRATCH_VEC3);
    node.mesh.quaternion.setFromUnitVectors(_upAxis, _curveTangent);

    const edgeEnvelope = Math.sin(u * Math.PI);
    const bolusScale = 0.72 + 0.48 * edgeEnvelope * (0.35 + 0.65 * activity);
    node.mesh.scale.set(
      bolusScale * 1.08,
      bolusScale * 1.42,
      bolusScale * 1.04,
    );
    node.material.emissiveIntensity =
      0.42 + edgeEnvelope * activity * 1.15 + esophagusWave * 0.45;
  }

  // =========================================================================
  // 2. STOMACH GASTRIC CHURNING & ANTRAL PERISTALSIS
  // =========================================================================
  const churnAngle = phase * Math.PI * 2;
  const churnStrength = activity * 0.052;
  refs.stomachPivot.scale.set(
    1 + Math.sin(churnAngle) * churnStrength + stomachWave * 0.038,
    1 - Math.sin(churnAngle) * churnStrength * 0.62 + stomachWave * 0.022,
    1 + Math.cos(churnAngle) * churnStrength * 0.82 + stomachWave * 0.036,
  );
  refs.stomachPivot.rotation.z = Math.sin(churnAngle) * 0.024 * activity;

  for (let i = 0; i < refs.stomachChurnBands.length; i += 1) {
    const band = refs.stomachChurnBands[i];
    const bandWave = Math.sin(churnAngle - i * 1.05);
    const bandScale = 1 + bandWave * 0.085 * activity + stomachWave * 0.045;
    band.scale.set(bandScale, bandScale, bandScale * 0.85);
  }

  // =========================================================================
  // 3. SMALL INTESTINE SEQUENTIAL 3D COIL RIPPLE
  // =========================================================================
  const loops = refs.smallIntestineLoopPivots;
  for (let i = 0; i < loops.length; i += 1) {
    const loopPivot = loops[i];
    const loopWave = Math.sin(churnAngle * 1.35 - i * 1.05);
    const s = 1 + loopWave * 0.042 * activity + smallIntestineWave * 0.032;
    loopPivot.scale.set(s, 1 + loopWave * 0.028 * activity, s);
  }

  // =========================================================================
  // 4. LARGE INTESTINE HAUSTRAL MASS-MOVEMENT RIPPLE
  // =========================================================================
  const colonSegs = refs.largeIntestineSegments;
  for (let i = 0; i < colonSegs.length; i += 1) {
    const segPivot = colonSegs[i];
    const haustraWave = Math.sin(churnAngle * 1.05 - i * 1.25);
    const hs = 1 + haustraWave * 0.042 * activity + largeIntestineWave * 0.032;
    segPivot.scale.set(hs, hs, 1 + haustraWave * 0.048 * activity);
  }

  // =========================================================================
  // 5. ACCESSORY ORGANS (Phase 35): LIVER DETOX, GALLBLADDER BILE & PANCREAS INSULIN
  // =========================================================================
  // 5a. Liver subtle metabolic/detox filtration pulse
  const detoxShimmerWave = 0.5 + 0.5 * Math.sin(mTime * 4.8);
  const liverScalePulse =
    1 + (0.008 * pulse + detoxLevel * (0.016 + 0.016 * detoxShimmerWave));
  refs.liverPivot.scale.set(liverScalePulse, liverScalePulse, liverScalePulse);

  // 5b. Gallbladder contraction & emerald-cyan bile flow down duct into duodenum
  const bileWave = 0.5 + 0.5 * Math.sin(mTime * 5.2);
  const gbSqueeze = 1 - bileLevel * (0.06 + 0.05 * bileWave);
  const gbLengthen = 1 + bileLevel * (0.035 + 0.03 * bileWave);
  refs.gallbladderSacPivot.scale.set(gbSqueeze, gbLengthen, gbSqueeze);

  const bileNodes = refs.bilePulseNodes;
  const bileSpeed = 0.28 + bileLevel * 0.95;
  _bilePulseColor
    .copy(GALLBLADDER_EMISSIVE_COLOR)
    .lerp(BILE_SURGE_CYAN_COLOR, 0.35 + bileLevel * 0.6);

  for (let i = 0; i < bileNodes.length; i += 1) {
    const node = bileNodes[i];
    const u = ((mTime * bileSpeed + node.phaseOffset) % 1 + 1) % 1;
    refs.bileDuctCurve.getPointAt(u, SCRATCH_VEC3);
    node.mesh.position.copy(SCRATCH_VEC3);

    const edgeFade = Math.sin(u * Math.PI);
    const pulseScale = (0.45 + 0.88 * bileLevel) * (0.45 + 0.72 * edgeFade);
    node.mesh.scale.setScalar(pulseScale);
    node.mesh.visible = !isArrest && (bileLevel > 0.04 || activity > 0.2);

    node.material.color.copy(_bilePulseColor);
    node.material.emissive.copy(_bilePulseColor);
    node.material.emissiveIntensity =
      0.35 + edgeFade * (0.35 + bileLevel * 1.95);
  }

  // 5c. Pancreas endocrine cyan-gold insulin pulse waves across Islets of Langerhans
  const insulinPulseWave = 0.5 + 0.5 * Math.sin(mTime * 5.8);
  const pancreasPulse = 1 + insulinOutput * (0.02 + 0.022 * insulinPulseWave);
  refs.pancreasPivot.scale.set(pancreasPulse, pancreasPulse, pancreasPulse);

  const islets = refs.pancreasIsletNodes;
  for (let i = 0; i < islets.length; i += 1) {
    const islet = islets[i];
    const wavePos =
      ((mTime * (0.75 + insulinOutput * 1.25) - islet.phaseOffset) % 1 + 1) % 1;
    const wavePeak = gaussianWave(wavePos, 0.25, 0.22);
    const isletScale =
      0.75 + 0.32 * activity + insulinOutput * (0.35 + 0.65 * wavePeak);
    islet.mesh.scale.setScalar(isletScale);

    _insulinWaveColor
      .copy(PANCREAS_DUCT_COLOR)
      .lerp(
        wavePeak > 0.45 ? INSULIN_CYAN_COLOR : INSULIN_GOLD_COLOR,
        insulinOutput * (0.55 + 0.45 * wavePeak),
      );
    islet.material.color.copy(_insulinWaveColor);
    islet.material.emissive.copy(_insulinWaveColor);
    islet.material.emissiveIntensity =
      0.42 + insulinOutput * (0.85 + wavePeak * 1.45);
  }

  // =========================================================================
  // 6. BIOLUMINESCENT PERISTALTIC/METABOLIC GLOW & SELECTION HIGHLIGHTING
  // =========================================================================
  const blend = dt > 0 ? 1 - Math.exp(-9.5 * dt) : 1;
  const wholeSystemSelected = selectedAnatomyId === 'digestive';

  for (let i = 0; i < DIGESTIVE_ORGAN_IDS.length; i += 1) {
    const id = DIGESTIVE_ORGAN_IDS[i];
    const matSet = refs.materialsById[id];
    const isDirectSelected = selectedAnatomyId === id;

    let baseColor = ESOPHAGUS_BASE_COLOR;
    let baseEmissive = ESOPHAGUS_EMISSIVE_COLOR;
    let accentColor = ESOPHAGUS_BAND_COLOR;
    let accentEmissive = ESOPHAGUS_BAND_EMISSIVE;
    let organWave = esophagusWave;
    let baseIntensity = 0.46;

    if (id === 'stomach') {
      baseColor = STOMACH_BASE_COLOR;
      baseEmissive = STOMACH_EMISSIVE_COLOR;
      accentColor = STOMACH_RUGAE_COLOR;
      accentEmissive = STOMACH_RUGAE_EMISSIVE;
      organWave = stomachWave;
      baseIntensity = 0.52;
    } else if (id === 'small_intestine') {
      baseColor = SMALL_INTESTINE_BASE_COLOR;
      baseEmissive = SMALL_INTESTINE_EMISSIVE_COLOR;
      accentColor = SMALL_INTESTINE_WAVE_COLOR;
      accentEmissive = SMALL_INTESTINE_BASE_COLOR;
      organWave = smallIntestineWave;
      baseIntensity = 0.5;
    } else if (id === 'large_intestine') {
      baseColor = LARGE_INTESTINE_BASE_COLOR;
      baseEmissive = LARGE_INTESTINE_EMISSIVE_COLOR;
      accentColor = LARGE_INTESTINE_TAENIA_COLOR;
      accentEmissive = ESOPHAGUS_BASE_COLOR;
      organWave = largeIntestineWave;
      baseIntensity = 0.48;
    } else if (id === 'liver') {
      baseColor = LIVER_BASE_COLOR;
      baseEmissive = LIVER_EMISSIVE_COLOR;
      accentColor = LIVER_ACCENT_COLOR;
      accentEmissive = LIVER_ACCENT_EMISSIVE;
      organWave = detoxLevel * (0.55 + 0.45 * detoxShimmerWave);
      baseIntensity = 0.48;
    } else if (id === 'gallbladder') {
      baseColor = GALLBLADDER_BASE_COLOR;
      baseEmissive = GALLBLADDER_EMISSIVE_COLOR;
      accentColor = GALLBLADDER_DUCT_COLOR;
      accentEmissive = GALLBLADDER_DUCT_EMISSIVE;
      organWave = bileLevel * (0.6 + 0.4 * bileWave);
      baseIntensity = 0.54;
    } else if (id === 'pancreas') {
      baseColor = PANCREAS_BASE_COLOR;
      baseEmissive = PANCREAS_EMISSIVE_COLOR;
      accentColor = PANCREAS_DUCT_COLOR;
      accentEmissive = PANCREAS_DUCT_EMISSIVE;
      organWave = insulinOutput * (0.58 + 0.42 * insulinPulseWave);
      baseIntensity = 0.52;
    }

    SCRATCH_COLOR.copy(baseColor);
    _targetEmissiveColor.copy(baseEmissive);
    _targetAccentColor.copy(accentColor);
    _targetAccentEmissive.copy(accentEmissive);

    let restIntensity =
      baseIntensity * (0.65 + 0.55 * activity) + organWave * 0.52;

    if (id === 'liver' && detoxLevel > 0.02) {
      _detoxShimmerColor
        .copy(LIVER_DETOX_AMBER_COLOR)
        .lerp(LIVER_DETOX_VIOLET_COLOR, 0.35 + 0.65 * detoxShimmerWave);
      SCRATCH_COLOR.lerp(_detoxShimmerColor, detoxLevel * 0.38);
      _targetEmissiveColor.lerp(_detoxShimmerColor, detoxLevel * 0.78);
      _targetAccentColor.lerp(_detoxShimmerColor, detoxLevel * 0.85);
      _targetAccentEmissive.lerp(_detoxShimmerColor, detoxLevel * 0.92);
      restIntensity =
        baseIntensity + detoxLevel * (0.62 + 0.55 * detoxShimmerWave);
    } else if (id === 'gallbladder' && bileLevel > 0.02) {
      SCRATCH_COLOR.lerp(BILE_SURGE_CYAN_COLOR, bileLevel * 0.34);
      _targetEmissiveColor.lerp(BILE_SURGE_CYAN_COLOR, bileLevel * 0.72);
      _targetAccentColor.lerp(BILE_SURGE_CYAN_COLOR, bileLevel * 0.8);
      _targetAccentEmissive.lerp(BILE_SURGE_CYAN_COLOR, bileLevel * 0.88);
      restIntensity = baseIntensity + bileLevel * (0.72 + 0.48 * bileWave);
    } else if (id === 'pancreas' && insulinOutput > 0.02) {
      _insulinWaveColor
        .copy(INSULIN_GOLD_COLOR)
        .lerp(INSULIN_CYAN_COLOR, 0.35 + 0.65 * insulinPulseWave);
      SCRATCH_COLOR.lerp(_insulinWaveColor, insulinOutput * 0.36);
      _targetEmissiveColor.lerp(_insulinWaveColor, insulinOutput * 0.8);
      _targetAccentColor.lerp(INSULIN_CYAN_COLOR, insulinOutput * 0.82);
      _targetAccentEmissive.lerp(_insulinWaveColor, insulinOutput * 0.9);
      restIntensity =
        baseIntensity + insulinOutput * (0.72 + 0.54 * insulinPulseWave);
    } else if (organWave > 0.05) {
      _targetEmissiveColor.lerp(accentColor, organWave * 0.35);
    }

    if (isDirectSelected) {
      SCRATCH_COLOR.lerp(SELECTION_TINT_COLOR, 0.38);
      _targetEmissiveColor.lerp(SELECTION_GLOW_COLOR, 0.78);
    } else if (wholeSystemSelected) {
      _targetEmissiveColor.lerp(SELECTION_CYAN_COLOR, 0.38);
    }

    const targetIntensity = isDirectSelected
      ? Math.max(restIntensity + 0.48, 1.16 + pulse * 0.28 + organWave * 0.25)
      : wholeSystemSelected
        ? restIntensity + 0.32 + pulse * 0.14
        : restIntensity;

    matSet.primaryMat.color.lerp(SCRATCH_COLOR, blend);
    matSet.primaryMat.emissive.lerp(_targetEmissiveColor, blend);
    matSet.primaryMat.emissiveIntensity =
      dt > 0
        ? THREE.MathUtils.damp(
            matSet.primaryMat.emissiveIntensity,
            targetIntensity,
            10.0,
            dt,
          )
        : targetIntensity;

    if (matSet.accentMat) {
      if (isDirectSelected || wholeSystemSelected) {
        _targetAccentColor.lerp(SELECTION_TINT_COLOR, 0.45);
        _targetAccentEmissive.lerp(SELECTION_GLOW_COLOR, 0.76);
      }

      const accentTargetIntensity = isDirectSelected
        ? 1.28 + pulse * 0.26 + organWave * 0.3
        : wholeSystemSelected
          ? 0.96 + organWave * 0.35
          : 0.62 * (0.6 + 0.6 * activity) + organWave * 0.95;

      matSet.accentMat.color.lerp(_targetAccentColor, blend);
      matSet.accentMat.emissive.lerp(_targetAccentEmissive, blend);
      matSet.accentMat.emissiveIntensity =
        dt > 0
          ? THREE.MathUtils.damp(
              matSet.accentMat.emissiveIntensity,
              accentTargetIntensity,
              10.0,
              dt,
            )
          : accentTargetIntensity;
    }
  }
}
