import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';

interface AppendicularQualityPreset {
  tubeSegs: number;
  tubeRadialSegs: number;
  latheRadialSegs: number;
  latheHeightSamples: number;
  jointWidthSegs: number;
  jointHeightSegs: number;
  bevelSegs: number;
  torusRadialSegs: number;
  torusTubularSegs: number;
  handRayCount: number;
  footRayCount: number;
  callusParticleCount: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, AppendicularQualityPreset> = {
  low: {
    tubeSegs: 12,
    tubeRadialSegs: 6,
    latheRadialSegs: 10,
    latheHeightSamples: 10,
    jointWidthSegs: 10,
    jointHeightSegs: 8,
    bevelSegs: 1,
    torusRadialSegs: 6,
    torusTubularSegs: 16,
    handRayCount: 3,
    footRayCount: 3,
    callusParticleCount: 24,
  },
  medium: {
    tubeSegs: 18,
    tubeRadialSegs: 8,
    latheRadialSegs: 14,
    latheHeightSamples: 14,
    jointWidthSegs: 14,
    jointHeightSegs: 12,
    bevelSegs: 2,
    torusRadialSegs: 8,
    torusTubularSegs: 24,
    handRayCount: 4,
    footRayCount: 4,
    callusParticleCount: 44,
  },
  high: {
    tubeSegs: 26,
    tubeRadialSegs: 10,
    latheRadialSegs: 20,
    latheHeightSamples: 20,
    jointWidthSegs: 20,
    jointHeightSegs: 16,
    bevelSegs: 3,
    torusRadialSegs: 10,
    torusTubularSegs: 32,
    handRayCount: 5,
    footRayCount: 5,
    callusParticleCount: 72,
  },
};

interface AppendicularSexSpec {
  // Subtle cortical bone thickness multiplier (male slightly thicker, female slenderer)
  boneThickness: number;

  // Pelvis landmarks aligned to skeletalAxial sacrum & integumentaryMacro hip shell
  sacrumTopY: number;
  sacrumBotY: number;
  sacrumZ: number;
  sacrumHalfW: number;
  iliacCrestHalfW: number;
  iliacTopY: number;
  iliacWingFlareZ: number;
  iliacWingTiltZ: number;
  inletHalfW: number;
  pubicY: number;
  pubicZ: number;
  pubicHeight: number;
  subpubicMidX: number;
  subpubicMidY: number;
  ischialX: number;
  ischialY: number;
  ischialZ: number;
  acetabulumX: number;
  acetabulumY: number;
  acetabulumRadius: number;

  // Shoulder girdle landmarks aligned to skeletalAxial sternum & integumentaryMacro shoulders
  sternoclavX: number;
  sternoclavY: number;
  sternoclavZ: number;
  clavicleMidBowZ: number;
  acromionX: number;
  acromionY: number;
  acromionZ: number;
  clavicleRadius: number;
  scapulaMedialX: number;
  scapulaTopY: number;
  scapulaBotY: number;
  scapulaBackZ: number;
  scapulaLateralZ: number;
  glenoidX: number;
  glenoidY: number;

  // Upper limb landmarks matching integumentaryMacro arm pivots identically
  shoulderX: number;
  shoulderY: number;
  shoulderZ: number;
  armAbduction: number;
  upperArmLength: number;
  forearmLength: number;
  humerusHeadR: number;
  humerusShaftR: number;
  ulnaProxR: number;
  ulnaDistR: number;
  radiusProxR: number;
  radiusDistR: number;
  forearmBoneSpread: number;
  handLength: number;
  handWidth: number;

  // Lower limb landmarks matching integumentaryMacro leg pivots & anatomical Q-angle
  hipSocketX: number;
  hipSocketY: number;
  trochanterX: number;
  kneeX: number;
  kneeY: number;
  ankleX: number;
  ankleY: number;
  femurHeadR: number;
  femurNeckR: number;
  femurShaftR: number;
  patellaRadius: number;
  tibiaProxR: number;
  tibiaShaftR: number;
  tibiaDistR: number;
  fibulaShaftR: number;
  fibulaOffsetX: number;
  footLength: number;
  footSoleY: number;
}

const MALE_APPENDICULAR_SPEC: AppendicularSexSpec = {
  boneThickness: 1.08,

  // Narrower, taller, heavier male pelvis with tighter acute subpubic angle (~70 deg)
  sacrumTopY: 0.935,
  sacrumBotY: 0.854,
  sacrumZ: -0.048,
  sacrumHalfW: 0.04,
  iliacCrestHalfW: 0.122,
  iliacTopY: 0.974,
  iliacWingFlareZ: 0.042,
  iliacWingTiltZ: 0.24,
  inletHalfW: 0.066,
  pubicY: 0.826,
  pubicZ: 0.056,
  pubicHeight: 0.028,
  subpubicMidX: 0.041,
  subpubicMidY: 0.774,
  ischialX: 0.058,
  ischialY: 0.778,
  ischialZ: -0.02,
  acetabulumX: 0.095,
  acetabulumY: 0.855,
  acetabulumRadius: 0.026,

  // Broader, more horizontal male clavicle & thicker shoulder span
  sternoclavX: 0.025,
  sternoclavY: 1.38,
  sternoclavZ: 0.064,
  clavicleMidBowZ: 0.074,
  acromionX: 0.204,
  acromionY: 1.396,
  acromionZ: -0.008,
  clavicleRadius: 0.0084,
  scapulaMedialX: 0.058,
  scapulaTopY: 1.388,
  scapulaBotY: 1.215,
  scapulaBackZ: -0.082,
  scapulaLateralZ: -0.024,
  glenoidX: 0.198,
  glenoidY: 1.375,

  // Upper limbs inside male integumentaryMacro arm shell
  shoulderX: 0.214,
  shoulderY: 1.375,
  shoulderZ: -0.008,
  armAbduction: 0.145,
  upperArmLength: 0.285,
  forearmLength: 0.26,
  humerusHeadR: 0.023,
  humerusShaftR: 0.0124,
  ulnaProxR: 0.0082,
  ulnaDistR: 0.0052,
  radiusProxR: 0.0058,
  radiusDistR: 0.008,
  forearmBoneSpread: 0.0095,
  handLength: 0.098,
  handWidth: 0.036,

  // Lower limbs inside male leg shell (near-vertical femur, lower Q-angle)
  hipSocketX: 0.098,
  hipSocketY: 0.855,
  trochanterX: 0.126,
  kneeX: 0.102,
  kneeY: 0.475,
  ankleX: 0.104,
  ankleY: 0.082,
  femurHeadR: 0.024,
  femurNeckR: 0.0122,
  femurShaftR: 0.0172,
  patellaRadius: 0.0165,
  tibiaProxR: 0.022,
  tibiaShaftR: 0.0138,
  tibiaDistR: 0.0155,
  fibulaShaftR: 0.0056,
  fibulaOffsetX: 0.0185,
  footLength: 0.118,
  footSoleY: 0.024,
};

const FEMALE_APPENDICULAR_SPEC: AppendicularSexSpec = {
  boneThickness: 0.88,

  // Noticeably wider, shallower female pelvis with open oval inlet & obtuse subpubic angle (~108 deg)
  sacrumTopY: 0.925,
  sacrumBotY: 0.848,
  sacrumZ: -0.034,
  sacrumHalfW: 0.036,
  iliacCrestHalfW: 0.146,
  iliacTopY: 0.942,
  iliacWingFlareZ: 0.048,
  iliacWingTiltZ: 0.42,
  inletHalfW: 0.088,
  pubicY: 0.822,
  pubicZ: 0.062,
  pubicHeight: 0.021,
  subpubicMidX: 0.064,
  subpubicMidY: 0.786,
  ischialX: 0.078,
  ischialY: 0.784,
  ischialZ: -0.018,
  acetabulumX: 0.11,
  acetabulumY: 0.845,
  acetabulumRadius: 0.023,

  // Narrower female shoulder span with gentler slope and slenderer clavicle
  sternoclavX: 0.021,
  sternoclavY: 1.33,
  sternoclavZ: 0.052,
  clavicleMidBowZ: 0.059,
  acromionX: 0.164,
  acromionY: 1.347,
  acromionZ: -0.008,
  clavicleRadius: 0.0064,
  scapulaMedialX: 0.046,
  scapulaTopY: 1.34,
  scapulaBotY: 1.186,
  scapulaBackZ: -0.066,
  scapulaLateralZ: -0.021,
  glenoidX: 0.159,
  glenoidY: 1.335,

  // Upper limbs inside female integumentaryMacro arm shell
  shoulderX: 0.172,
  shoulderY: 1.335,
  shoulderZ: -0.008,
  armAbduction: 0.185,
  upperArmLength: 0.265,
  forearmLength: 0.242,
  humerusHeadR: 0.019,
  humerusShaftR: 0.0098,
  ulnaProxR: 0.0066,
  ulnaDistR: 0.0042,
  radiusProxR: 0.0046,
  radiusDistR: 0.0064,
  forearmBoneSpread: 0.0076,
  handLength: 0.086,
  handWidth: 0.03,

  // Lower limbs inside female leg shell (wider hips -> larger inward femoral Q-angle)
  hipSocketX: 0.114,
  hipSocketY: 0.845,
  trochanterX: 0.143,
  kneeX: 0.094,
  kneeY: 0.468,
  ankleX: 0.092,
  ankleY: 0.078,
  femurHeadR: 0.021,
  femurNeckR: 0.01,
  femurShaftR: 0.014,
  patellaRadius: 0.014,
  tibiaProxR: 0.0185,
  tibiaShaftR: 0.0114,
  tibiaDistR: 0.013,
  fibulaShaftR: 0.0045,
  fibulaOffsetX: 0.0152,
  footLength: 0.104,
  footSoleY: 0.021,
};

const BODY_GROUND_OFFSET_Y = 0.018;

// Identical warm-ivory translucent bone palette & cyan highlight tokens from skeletalAxial.ts
const BASE_BONE_COLOR = new THREE.Color(0xe2e8f0);
const SELECTED_BONE_COLOR = new THREE.Color(0xecfeff);
const BASE_DETAIL_COLOR = new THREE.Color(0xcbd5e1);
const SELECTED_DETAIL_COLOR = new THREE.Color(0xdcfce7);
const OSTEOPOROSIS_BONE_COLOR = new THREE.Color(0xd2c2a3);
const OSTEOPOROSIS_DETAIL_COLOR = new THREE.Color(0xb4a488);
const OSTEOPOROSIS_EMISSIVE_COLOR = new THREE.Color(0x9a7b45);
const OSTEOBLAST_EMISSIVE_COLOR = new THREE.Color(0x10b981);
const CYAN_GLOW_COLOR = new THREE.Color(0x22d3ee);
const REST_EMISSIVE_COLOR = new THREE.Color(0x06b6d4);

// Scratch objects reused inside updateSkeletalAppendicular (zero per-frame GC)
const _targetBoneColor = new THREE.Color();
const _targetDetailColor = new THREE.Color();
const _targetEmissiveColor = new THREE.Color();

interface BoneMaterialSet {
  boneMat: THREE.MeshPhysicalMaterial;
  detailMat: THREE.MeshPhysicalMaterial;
}

type AppendicularBoneKey =
  | 'pelvis'
  | 'shoulder_girdle'
  | 'upper_limbs'
  | 'lower_limbs';

interface OsteoblastParticleOrbit {
  baseAngle: number;
  baseRadius: number;
  baseY: number;
  angularSpeed: number;
  bobPhase: number;
}

interface RightFemurFractureOverlayRefs {
  fractureGroup: THREE.Group;
  callusGroup: THREE.Group;
  fractureCrackMat: THREE.MeshStandardMaterial;
  fractureHaloMat: THREE.MeshBasicMaterial;
  fractureHaloMesh: THREE.Mesh;
  callusSleeveMat: THREE.MeshPhysicalMaterial;
  callusSleeveMesh: THREE.Mesh;
  callusRingMat: THREE.MeshBasicMaterial;
  callusRingMesh: THREE.Mesh;
  osteoblastParticles: THREE.Points;
  osteoblastParticlesMat: THREE.PointsMaterial;
  particleOrbits: OsteoblastParticleOrbit[];
  shaftRadius: number;
}

interface SkeletalAppendicularRefs {
  elapsed: number;
  visualOsteoporosis: number;
  visualBoost: number;
  visualFracture: number;
  visualCallus: number;
  shoulderGirdleGroup: THREE.Group;
  leftShoulderPivot: THREE.Group;
  rightShoulderPivot: THREE.Group;
  baseArmAbduction: number;
  materialsByBone: Record<AppendicularBoneKey, BoneMaterialSet>;
  fractureOverlay: RightFemurFractureOverlayRefs;
}

const BONE_KEYS: readonly AppendicularBoneKey[] = [
  'pelvis',
  'shoulder_girdle',
  'upper_limbs',
  'lower_limbs',
];

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Creates independent warm-ivory scientific bone & articular cartilage materials
 * matching skeletalAxial.ts so LODManager cross-fades and LayerManager opacity
 * behave identically across the entire Skeletal System.
 */
function createBoneMaterialSet(): BoneMaterialSet {
  const boneMat = new THREE.MeshPhysicalMaterial({
    color: BASE_BONE_COLOR.clone(),
    emissive: REST_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.06,
    roughness: 0.36,
    metalness: 0.04,
    clearcoat: 0.36,
    clearcoatRoughness: 0.28,
    sheen: 0.55,
    sheenRoughness: 0.42,
    sheenColor: new THREE.Color(0x67e8f9),
    transparent: true,
    opacity: 0.94,
    depthWrite: true,
  });
  boneMat.userData = { lodBaseOpacity: 0.94, lodSolidDepthWrite: true };

  const detailMat = new THREE.MeshPhysicalMaterial({
    color: BASE_DETAIL_COLOR.clone(),
    emissive: new THREE.Color(0x0891b2),
    emissiveIntensity: 0.04,
    roughness: 0.64,
    metalness: 0.02,
    clearcoat: 0.1,
    sheen: 0.35,
    sheenRoughness: 0.52,
    sheenColor: new THREE.Color(0x38bdf8),
    transparent: true,
    opacity: 0.88,
    depthWrite: true,
  });
  detailMat.userData = { lodBaseOpacity: 0.88, lodSolidDepthWrite: true };

  return { boneMat, detailMat };
}

/**
 * Safely merges heterogeneous BufferGeometries by normalizing them to non-indexed
 * position+normal buffers, reducing draw calls while keeping smooth shading intact.
 */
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
    // Strip extra attributes (such as uv) so ExtrudeGeometry, TubeGeometry,
    // SphereGeometry, and LatheGeometry merge cleanly without attribute mismatch.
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
 * Creates a tapered anatomical long-bone shaft along -Y from y = 0 to y = -length
 * with flared proximal & distal epiphyses and realistic cortical shaft narrowing.
 */
function createLongBoneLathe(options: {
  length: number;
  profile: Array<[number, number]>; // [radius, fracFromTop 0..1]
  radialSegs: number;
  heightSamples: number;
  anteriorBow?: number;
}): THREE.LatheGeometry {
  const { length, profile, radialSegs, heightSamples, anteriorBow = 0 } = options;
  const controlPts = [...profile]
    .reverse()
    .map(([r, frac]) => new THREE.Vector2(Math.max(0.0022, r), -frac * length));

  const spline = new THREE.SplineCurve(controlPts);
  const sampled = spline.getPoints(heightSamples);
  sampled[0].x = Math.max(0.0022, sampled[0].x);
  sampled[sampled.length - 1].x = Math.max(0.0022, sampled[sampled.length - 1].x);

  const geo = new THREE.LatheGeometry(sampled, radialSegs);

  if (anteriorBow !== 0) {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i += 1) {
      const y = pos.getY(i);
      const frac = Math.min(1, Math.max(0, -y / Math.max(1e-4, length)));
      const bowZ = Math.sin(frac * Math.PI) * anteriorBow;
      pos.setZ(i, pos.getZ(i) + bowZ);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }

  return geo;
}

/**
 * Helper to create a smooth connecting bone cylinder/tube between two 3D points.
 */
function createSegmentBetween(
  a: THREE.Vector3,
  b: THREE.Vector3,
  radiusTop: number,
  radiusBottom: number,
  radialSegs: number,
): THREE.CylinderGeometry {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = Math.max(1e-4, dir.length());
  const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);

  const geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, len, radialSegs, 1);
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.normalize(),
  );
  const mat = new THREE.Matrix4().compose(mid, quat, new THREE.Vector3(1, 1, 1));
  geo.applyMatrix4(mat);
  return geo;
}

/**
 * 1. PELVIC GIRDLE ('pelvis'):
 * Stylized iliac wings, sacroiliac link, pelvic brim ring, acetabular sockets,
 * pubic symphysis, and ischiopubic arch with unmistakable Male vs Female dimorphism.
 */
function buildPelvisGroup(
  preset: AppendicularQualityPreset,
  spec: AppendicularSexSpec,
  sex: AnatomySex,
  mats: BoneMaterialSet,
): THREE.Group {
  const pelvisGroup = new THREE.Group();
  pelvisGroup.name = 'AppendicularPelvis';
  pelvisGroup.userData.anatomyId = 'pelvis';

  const isMale = sex === 'male';
  const boneGeos: THREE.BufferGeometry[] = [];
  const detailGeos: THREE.BufferGeometry[] = [];

  const ringRadius = 0.0092 * spec.boneThickness;
  const crestRadius = 0.0086 * spec.boneThickness;

  // Anterior Pubic Symphysis fibrocartilage pad linking left & right pubic bones
  const symphysisGeo = new THREE.BoxGeometry(
    0.011,
    spec.pubicHeight,
    0.014 * spec.boneThickness,
  );
  symphysisGeo.translate(0, spec.pubicY, spec.pubicZ);
  detailGeos.push(symphysisGeo);

  // Subtle posterior sacroiliac bridge directly embracing skeletalAxial's sacrum
  const sacrumLinkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-spec.sacrumHalfW * 1.28, spec.sacrumTopY - 0.012, spec.sacrumZ - 0.004),
    new THREE.Vector3(0, spec.sacrumTopY - 0.018, spec.sacrumZ - 0.01),
    new THREE.Vector3(spec.sacrumHalfW * 1.28, spec.sacrumTopY - 0.012, spec.sacrumZ - 0.004),
  ]);
  boneGeos.push(
    new THREE.TubeGeometry(
      sacrumLinkCurve,
      preset.tubeSegs,
      0.0085 * spec.boneThickness,
      preset.tubeRadialSegs,
      false,
    ),
  );

  for (const side of [-1, 1] as const) {
    // A. Sacroiliac articular cartilage facet where ilium meets sacrum
    const siFacet = new THREE.SphereGeometry(
      0.012,
      Math.max(8, preset.jointWidthSegs - 2),
      Math.max(6, preset.jointHeightSegs - 2),
    );
    siFacet.scale(0.65, 1.45, 0.8);
    siFacet.translate(
      side * spec.sacrumHalfW * 1.08,
      lerp(spec.sacrumBotY, spec.sacrumTopY, 0.62),
      spec.sacrumZ + 0.002,
    );
    detailGeos.push(siFacet);

    // B. Sculpted Iliac Wing (Ala of Ilium) — flared broad fan in female, taller upright wing in male
    const wingH = spec.iliacTopY - spec.acetabulumY;
    const wingW = isMale ? 0.088 : 0.104;
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0);
    wingShape.quadraticCurveTo(wingW * 0.45, wingH * 0.1, wingW * 0.82, wingH * 0.48);
    wingShape.quadraticCurveTo(wingW * 1.02, wingH * 0.88, wingW * 0.62, wingH * 1.0);
    wingShape.quadraticCurveTo(wingW * 0.12, wingH * 0.96, -wingW * 0.18, wingH * 0.68);
    wingShape.quadraticCurveTo(-wingW * 0.24, wingH * 0.3, 0, 0);
    wingShape.closePath();

    const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.009 * spec.boneThickness,
      bevelEnabled: true,
      bevelThickness: 0.0032,
      bevelSize: 0.003,
      bevelSegments: preset.bevelSegs,
    });
    wingGeo.translate(-wingW * 0.22, 0, -0.0045 * spec.boneThickness);

    // Curve each iliac wing gently into an anatomical bowl around the pelvic cavity
    const wPos = wingGeo.attributes.position;
    for (let i = 0; i < wPos.count; i += 1) {
      const lx = wPos.getX(i);
      const ly = wPos.getY(i);
      const lz = wPos.getZ(i);
      const u = Math.min(1, Math.max(0, ly / Math.max(1e-4, wingH)));
      const cupZ = Math.sin(u * Math.PI) * 0.016;
      const forwardSweep = (lx / Math.max(1e-4, wingW)) * spec.iliacWingFlareZ;
      wPos.setXYZ(i, lx, ly, lz + cupZ + forwardSweep * 0.55);
    }
    wPos.needsUpdate = true;
    wingGeo.computeVertexNormals();

    if (side < 0) {
      // Mirror cleanly onto right side and reverse winding via scaling + normal recompute
      wingGeo.scale(-1, 1, 1);
      // Flip triangle winding after negative X scale so front-face shading stays outward
      const nonIdx = wingGeo.index ? wingGeo.toNonIndexed() : wingGeo;
      const pAttr = nonIdx.attributes.position;
      for (let i = 0; i < pAttr.count; i += 3) {
        const x1 = pAttr.getX(i + 1);
        const y1 = pAttr.getY(i + 1);
        const z1 = pAttr.getZ(i + 1);
        pAttr.setXYZ(i + 1, pAttr.getX(i + 2), pAttr.getY(i + 2), pAttr.getZ(i + 2));
        pAttr.setXYZ(i + 2, x1, y1, z1);
      }
      pAttr.needsUpdate = true;
      nonIdx.computeVertexNormals();
      if (nonIdx !== wingGeo) {
        wingGeo.dispose();
      }
      const rotMat = new THREE.Matrix4()
        .makeTranslation(
          side * (spec.inletHalfW * 1.12),
          spec.acetabulumY + 0.008,
          spec.sacrumZ * 0.42,
        )
        .multiply(new THREE.Matrix4().makeRotationY(side * (isMale ? 0.58 : 0.46)))
        .multiply(new THREE.Matrix4().makeRotationZ(-side * spec.iliacWingTiltZ))
        .multiply(new THREE.Matrix4().makeRotationX(0.14));
      nonIdx.applyMatrix4(rotMat);
      boneGeos.push(nonIdx);
    } else {
      const rotMat = new THREE.Matrix4()
        .makeTranslation(
          side * (spec.inletHalfW * 1.12),
          spec.acetabulumY + 0.008,
          spec.sacrumZ * 0.42,
        )
        .multiply(new THREE.Matrix4().makeRotationY(side * (isMale ? 0.58 : 0.46)))
        .multiply(new THREE.Matrix4().makeRotationZ(-side * spec.iliacWingTiltZ))
        .multiply(new THREE.Matrix4().makeRotationX(0.14));
      wingGeo.applyMatrix4(rotMat);
      boneGeos.push(wingGeo);
    }

    // C. Iliac Crest Rim (posterior superior iliac spine -> lateral iliac flare -> ASIS)
    const crestCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(
        side * spec.sacrumHalfW * 1.15,
        spec.sacrumTopY - 0.004,
        spec.sacrumZ - 0.008,
      ),
      new THREE.Vector3(
        side * spec.iliacCrestHalfW * 0.84,
        spec.iliacTopY - 0.004,
        spec.sacrumZ * 0.45,
      ),
      new THREE.Vector3(
        side * spec.iliacCrestHalfW,
        spec.iliacTopY - 0.012,
        0.014,
      ),
      new THREE.Vector3(
        side * (spec.iliacCrestHalfW * 0.91),
        spec.iliacTopY - 0.044,
        spec.iliacWingFlareZ,
      ),
      new THREE.Vector3(
        side * spec.acetabulumX,
        spec.acetabulumY + 0.022,
        0.014,
      ),
    ]);
    boneGeos.push(
      new THREE.TubeGeometry(
        crestCurve,
        preset.tubeSegs,
        crestRadius,
        preset.tubeRadialSegs,
        false,
      ),
    );

    // D. Pelvic Brim / Inlet Ring (sacroiliac -> arcuate line -> superior pubic ramus -> symphysis)
    const brimCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(
        side * spec.sacrumHalfW * 1.05,
        spec.sacrumTopY - 0.02,
        spec.sacrumZ + 0.002,
      ),
      new THREE.Vector3(
        side * spec.inletHalfW * 0.96,
        spec.acetabulumY + 0.028,
        spec.sacrumZ * 0.25,
      ),
      new THREE.Vector3(
        side * spec.inletHalfW,
        spec.acetabulumY + 0.004,
        0.018,
      ),
      new THREE.Vector3(
        side * spec.inletHalfW * 0.62,
        spec.pubicY + 0.008,
        spec.pubicZ * 0.86,
      ),
      new THREE.Vector3(side * 0.006, spec.pubicY + 0.004, spec.pubicZ),
    ]);
    boneGeos.push(
      new THREE.TubeGeometry(
        brimCurve,
        preset.tubeSegs,
        ringRadius,
        preset.tubeRadialSegs,
        false,
      ),
    );

    // E. Ischiopubic Arch & Obturator Ring (controls the anatomical Subpubic Angle!)
    const ischioPubicCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(
        side * 0.006,
        spec.pubicY - spec.pubicHeight * 0.42,
        spec.pubicZ - 0.002,
      ),
      new THREE.Vector3(
        side * spec.subpubicMidX,
        spec.subpubicMidY,
        0.018,
      ),
      new THREE.Vector3(
        side * spec.ischialX,
        spec.ischialY,
        spec.ischialZ,
      ),
      new THREE.Vector3(
        side * (spec.acetabulumX * 0.92),
        spec.acetabulumY - 0.014,
        -0.016,
      ),
      new THREE.Vector3(
        side * spec.acetabulumX,
        spec.acetabulumY + 0.006,
        0.0,
      ),
    ]);
    boneGeos.push(
      new THREE.TubeGeometry(
        ischioPubicCurve,
        preset.tubeSegs,
        ringRadius * 0.92,
        preset.tubeRadialSegs,
        false,
      ),
    );

    // Ischial tuberosity knob (sitting bone)
    const ischialKnob = new THREE.SphereGeometry(
      0.0125 * spec.boneThickness,
      Math.max(8, preset.jointWidthSegs - 4),
      Math.max(6, preset.jointHeightSegs - 4),
    );
    ischialKnob.scale(0.95, 1.15, 1.1);
    ischialKnob.translate(side * spec.ischialX, spec.ischialY, spec.ischialZ);
    boneGeos.push(ischialKnob);

    // F. Acetabulum (Hip Socket Rim + Articular Cartilage Cup)
    const acetabRim = new THREE.TorusGeometry(
      spec.acetabulumRadius,
      0.0064 * spec.boneThickness,
      preset.torusRadialSegs,
      preset.torusTubularSegs,
    );
    const acetabMat = new THREE.Matrix4()
      .makeTranslation(side * spec.acetabulumX, spec.acetabulumY, 0)
      .multiply(new THREE.Matrix4().makeRotationY(side * (Math.PI / 2 - 0.24)))
      .multiply(new THREE.Matrix4().makeRotationX(0.32));
    acetabRim.applyMatrix4(acetabMat);
    boneGeos.push(acetabRim);

    const acetabCup = new THREE.SphereGeometry(
      spec.acetabulumRadius * 0.96,
      preset.jointWidthSegs,
      preset.jointHeightSegs,
    );
    acetabCup.scale(0.55, 0.95, 0.95);
    acetabCup.translate(side * (spec.acetabulumX - 0.006), spec.acetabulumY + 0.002, 0);
    detailGeos.push(acetabCup);
  }

  const mergedBoneGeo = mergeNormalizedGeometries(boneGeos);
  if (mergedBoneGeo) {
    const pelvisBoneMesh = new THREE.Mesh(mergedBoneGeo, mats.boneMat);
    pelvisBoneMesh.name = 'PelvisOsseous';
    pelvisBoneMesh.renderOrder = 1;
    pelvisGroup.add(pelvisBoneMesh);
  }

  const mergedDetailGeo = mergeNormalizedGeometries(detailGeos);
  if (mergedDetailGeo) {
    const pelvisDetailMesh = new THREE.Mesh(mergedDetailGeo, mats.detailMat);
    pelvisDetailMesh.name = 'PelvisCartilage';
    pelvisDetailMesh.renderOrder = 1;
    pelvisGroup.add(pelvisDetailMesh);
  }

  return pelvisGroup;
}

/**
 * 2. SHOULDER GIRDLE ('shoulder_girdle'):
 * S-curved left/right Clavicles connecting sternum manubrium to acromion +
 * sculpted dorsal Scapulae with scapular spine, acromion, coracoid & glenoid fossa.
 */
function buildShoulderGirdleGroup(
  preset: AppendicularQualityPreset,
  spec: AppendicularSexSpec,
  sex: AnatomySex,
  mats: BoneMaterialSet,
): THREE.Group {
  const girdleGroup = new THREE.Group();
  girdleGroup.name = 'AppendicularShoulderGirdle';
  girdleGroup.userData.anatomyId = 'shoulder_girdle';

  const isMale = sex === 'male';
  const boneGeos: THREE.BufferGeometry[] = [];
  const detailGeos: THREE.BufferGeometry[] = [];

  for (const side of [-1, 1] as const) {
    // A. S-Curved Clavicle (Sternoclavicular joint -> anterior bow -> Acromioclavicular joint)
    const clavMid1X = lerp(spec.sternoclavX, spec.acromionX, 0.34);
    const clavMid2X = lerp(spec.sternoclavX, spec.acromionX, 0.72);
    const clavCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * spec.sternoclavX, spec.sternoclavY, spec.sternoclavZ),
      new THREE.Vector3(
        side * clavMid1X,
        lerp(spec.sternoclavY, spec.acromionY, 0.45) + (isMale ? 0.004 : 0.001),
        spec.clavicleMidBowZ,
      ),
      new THREE.Vector3(
        side * clavMid2X,
        lerp(spec.sternoclavY, spec.acromionY, 0.82),
        lerp(spec.clavicleMidBowZ, spec.acromionZ, 0.56),
      ),
      new THREE.Vector3(side * spec.acromionX, spec.acromionY, spec.acromionZ),
    ]);
    boneGeos.push(
      new THREE.TubeGeometry(
        clavCurve,
        preset.tubeSegs,
        spec.clavicleRadius,
        preset.tubeRadialSegs,
        false,
      ),
    );

    // Sternoclavicular & Acromioclavicular joint cartilage pads
    const scJoint = new THREE.SphereGeometry(
      spec.clavicleRadius * 1.25,
      Math.max(8, preset.jointWidthSegs - 4),
      Math.max(6, preset.jointHeightSegs - 4),
    );
    scJoint.translate(side * spec.sternoclavX, spec.sternoclavY, spec.sternoclavZ);
    detailGeos.push(scJoint);

    const acJoint = new THREE.SphereGeometry(
      spec.clavicleRadius * 1.22,
      Math.max(8, preset.jointWidthSegs - 4),
      Math.max(6, preset.jointHeightSegs - 4),
    );
    acJoint.scale(1.15, 0.82, 1.1);
    acJoint.translate(side * spec.acromionX, spec.acromionY, spec.acromionZ);
    detailGeos.push(acJoint);

    // B. Stylized Triangular Scapula Blade (hugging posterior dorsal ribcage)
    const scapH = spec.scapulaTopY - spec.scapulaBotY;
    const scapW = (spec.glenoidX - spec.scapulaMedialX) * 0.84;

    const scapShape = new THREE.Shape();
    scapShape.moveTo(0, scapH * 0.94); // Superior medial angle
    scapShape.quadraticCurveTo(scapW * 0.52, scapH * 0.98, scapW, scapH * 0.78); // Lateral glenoid neck
    scapShape.quadraticCurveTo(scapW * 0.64, scapH * 0.34, scapW * 0.16, 0); // Lateral axillary border -> inferior angle
    scapShape.quadraticCurveTo(-scapW * 0.04, scapH * 0.42, 0, scapH * 0.94); // Medial vertebral border
    scapShape.closePath();

    const scapGeo = new THREE.ExtrudeGeometry(scapShape, {
      depth: 0.0065 * spec.boneThickness,
      bevelEnabled: true,
      bevelThickness: 0.0022,
      bevelSize: 0.0022,
      bevelSegments: preset.bevelSegs,
    });
    scapGeo.translate(0, 0, -0.00325 * spec.boneThickness);

    const placedScapGeo = side < 0 ? scapGeo.toNonIndexed() : scapGeo;
    if (side < 0) {
      if (placedScapGeo !== scapGeo) scapGeo.dispose();
      placedScapGeo.scale(-1, 1, 1);
      const pAttr = placedScapGeo.attributes.position;
      for (let i = 0; i < pAttr.count; i += 3) {
        const x1 = pAttr.getX(i + 1);
        const y1 = pAttr.getY(i + 1);
        const z1 = pAttr.getZ(i + 1);
        pAttr.setXYZ(i + 1, pAttr.getX(i + 2), pAttr.getY(i + 2), pAttr.getZ(i + 2));
        pAttr.setXYZ(i + 2, x1, y1, z1);
      }
      pAttr.needsUpdate = true;
      placedScapGeo.computeVertexNormals();
    }

    const scapMatrix = new THREE.Matrix4()
      .makeTranslation(side * spec.scapulaMedialX, spec.scapulaBotY, spec.scapulaBackZ)
      .multiply(new THREE.Matrix4().makeRotationY(side * -0.44))
      .multiply(new THREE.Matrix4().makeRotationX(0.08));
    placedScapGeo.applyMatrix4(scapMatrix);
    boneGeos.push(placedScapGeo);

    // C. Scapular Spine ridge sweeping superolaterally into the Acromion hood
    const spineCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(
        side * (spec.scapulaMedialX + 0.004),
        lerp(spec.scapulaBotY, spec.scapulaTopY, 0.72),
        spec.scapulaBackZ - 0.005,
      ),
      new THREE.Vector3(
        side * lerp(spec.scapulaMedialX, spec.acromionX, 0.56),
        lerp(spec.scapulaTopY, spec.acromionY, 0.36),
        lerp(spec.scapulaBackZ, spec.acromionZ, 0.32) - 0.01,
      ),
      new THREE.Vector3(
        side * (spec.acromionX + 0.004),
        spec.acromionY - 0.003,
        spec.acromionZ - 0.014,
      ),
      new THREE.Vector3(
        side * spec.acromionX,
        spec.acromionY,
        spec.acromionZ,
      ),
    ]);
    boneGeos.push(
      new THREE.TubeGeometry(
        spineCurve,
        preset.tubeSegs,
        0.0066 * spec.boneThickness,
        preset.tubeRadialSegs,
        false,
      ),
    );

    // D. Anterior Coracoid Process hook below lateral clavicle
    const coracoidCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(
        side * (spec.glenoidX - 0.012),
        spec.glenoidY + 0.012,
        spec.scapulaLateralZ,
      ),
      new THREE.Vector3(
        side * (spec.glenoidX - 0.018),
        spec.glenoidY + 0.016,
        0.012,
      ),
      new THREE.Vector3(
        side * (spec.glenoidX - 0.006),
        spec.glenoidY + 0.012,
        0.024,
      ),
    ]);
    boneGeos.push(
      new THREE.TubeGeometry(
        coracoidCurve,
        Math.max(8, Math.floor(preset.tubeSegs * 0.5)),
        0.0048 * spec.boneThickness,
        preset.tubeRadialSegs,
        false,
      ),
    );

    // E. Glenoid Fossa (shallow socket receiving the humeral head)
    const glenoidRim = new THREE.TorusGeometry(
      spec.humerusHeadR * 0.78,
      0.0046 * spec.boneThickness,
      preset.torusRadialSegs,
      preset.torusTubularSegs,
    );
    const glenoidMat = new THREE.Matrix4()
      .makeTranslation(side * spec.glenoidX, spec.glenoidY, spec.shoulderZ)
      .multiply(new THREE.Matrix4().makeRotationY(side * (Math.PI / 2 - 0.16)));
    glenoidRim.applyMatrix4(glenoidMat);
    boneGeos.push(glenoidRim);

    const glenoidPad = new THREE.SphereGeometry(
      spec.humerusHeadR * 0.74,
      preset.jointWidthSegs,
      preset.jointHeightSegs,
    );
    glenoidPad.scale(0.45, 1.05, 0.85);
    glenoidPad.translate(side * (spec.glenoidX - 0.004), spec.glenoidY, spec.shoulderZ);
    detailGeos.push(glenoidPad);
  }

  const mergedBoneGeo = mergeNormalizedGeometries(boneGeos);
  if (mergedBoneGeo) {
    const girdleBoneMesh = new THREE.Mesh(mergedBoneGeo, mats.boneMat);
    girdleBoneMesh.name = 'ShoulderGirdleOsseous';
    girdleBoneMesh.renderOrder = 1;
    girdleGroup.add(girdleBoneMesh);
  }

  const mergedDetailGeo = mergeNormalizedGeometries(detailGeos);
  if (mergedDetailGeo) {
    const girdleDetailMesh = new THREE.Mesh(mergedDetailGeo, mats.detailMat);
    girdleDetailMesh.name = 'ShoulderGirdleCartilage';
    girdleDetailMesh.renderOrder = 1;
    girdleGroup.add(girdleDetailMesh);
  }

  return girdleGroup;
}

/**
 * 3. UPPER LIMBS ('upper_limbs'):
 * Left & Right Humerus, Elbow Joint Sphere/Trochlea, Dual Forearm Shafts (Radius & Ulna),
 * and stylized Carpal/Metacarpal Hand rays aligned inside integumentaryMacro arm pivots.
 */
function buildUpperLimbsGroup(
  preset: AppendicularQualityPreset,
  spec: AppendicularSexSpec,
  mats: BoneMaterialSet,
): {
  upperLimbsGroup: THREE.Group;
  leftShoulderPivot: THREE.Group;
  rightShoulderPivot: THREE.Group;
} {
  const upperLimbsGroup = new THREE.Group();
  upperLimbsGroup.name = 'AppendicularUpperLimbs';
  upperLimbsGroup.userData.anatomyId = 'upper_limbs';

  const shoulderPivots: Record<'left' | 'right', THREE.Group> = {
    left: new THREE.Group(),
    right: new THREE.Group(),
  };

  for (const side of [-1, 1] as const) {
    const sideKey = side > 0 ? 'left' : 'right';
    const shoulderPivot = shoulderPivots[sideKey];
    shoulderPivot.name = `${sideKey === 'left' ? 'Left' : 'Right'}HumerusPivot`;
    shoulderPivot.position.set(side * spec.shoulderX, spec.shoulderY, spec.shoulderZ);
    shoulderPivot.rotation.z = side * spec.armAbduction;
    shoulderPivot.rotation.x = 0.035;
    upperLimbsGroup.add(shoulderPivot);

    // ---- A. HUMERUS (Head + Greater Tubercle + Cortical Shaft + Distal Condyles) ----
    const humerusBoneGeos: THREE.BufferGeometry[] = [];
    const humerusDetailGeos: THREE.BufferGeometry[] = [];

    const humeralHead = new THREE.SphereGeometry(
      spec.humerusHeadR,
      preset.jointWidthSegs,
      preset.jointHeightSegs,
    );
    humeralHead.scale(1.02, 0.98, 0.94);
    humeralHead.translate(-side * spec.humerusHeadR * 0.28, 0.002, 0);
    humerusBoneGeos.push(humeralHead);

    const headCartilage = new THREE.SphereGeometry(
      spec.humerusHeadR * 0.94,
      preset.jointWidthSegs,
      preset.jointHeightSegs,
    );
    headCartilage.scale(0.86, 0.92, 0.88);
    headCartilage.translate(-side * spec.humerusHeadR * 0.44, 0.004, 0);
    humerusDetailGeos.push(headCartilage);

    const greaterTubercle = new THREE.SphereGeometry(
      spec.humerusHeadR * 0.62,
      Math.max(8, preset.jointWidthSegs - 4),
      Math.max(6, preset.jointHeightSegs - 4),
    );
    greaterTubercle.translate(side * spec.humerusHeadR * 0.36, -0.006, 0.002);
    humerusBoneGeos.push(greaterTubercle);

    const humerusShaft = createLongBoneLathe({
      length: spec.upperArmLength,
      profile: [
        [spec.humerusShaftR * 1.48, 0.04],
        [spec.humerusShaftR * 1.15, 0.16],
        [spec.humerusShaftR, 0.5],
        [spec.humerusShaftR * 1.08, 0.82],
        [spec.humerusShaftR * 1.52, 0.96],
        [spec.humerusShaftR * 1.2, 1.0],
      ],
      radialSegs: preset.latheRadialSegs,
      heightSamples: preset.latheHeightSamples,
      anteriorBow: -0.003,
    });
    humerusBoneGeos.push(humerusShaft);

    // Medial & lateral humeral epicondyles framing the elbow
    for (const condyleSide of [-1, 1] as const) {
      const epicondyle = new THREE.SphereGeometry(
        spec.humerusShaftR * 0.94,
        Math.max(8, preset.jointWidthSegs - 4),
        Math.max(6, preset.jointHeightSegs - 4),
      );
      epicondyle.scale(1.12, 0.92, 0.88);
      epicondyle.translate(
        condyleSide * spec.humerusShaftR * 1.05,
        -spec.upperArmLength + 0.004,
        0,
      );
      humerusBoneGeos.push(epicondyle);
    }

    // Elbow joint articular sphere / trochlea
    const elbowJointSphere = new THREE.SphereGeometry(
      spec.humerusShaftR * 1.24,
      preset.jointWidthSegs,
      preset.jointHeightSegs,
    );
    elbowJointSphere.scale(1.22, 0.88, 0.92);
    elbowJointSphere.translate(0, -spec.upperArmLength, 0.002);
    humerusDetailGeos.push(elbowJointSphere);

    const mergedHumerusGeo = mergeNormalizedGeometries(humerusBoneGeos);
    if (mergedHumerusGeo) {
      const humerusMesh = new THREE.Mesh(mergedHumerusGeo, mats.boneMat);
      humerusMesh.name = `${sideKey === 'left' ? 'Left' : 'Right'}Humerus`;
      humerusMesh.renderOrder = 1;
      shoulderPivot.add(humerusMesh);
    }

    const mergedHumerusDetailGeo = mergeNormalizedGeometries(humerusDetailGeos);
    if (mergedHumerusDetailGeo) {
      const elbowMesh = new THREE.Mesh(mergedHumerusDetailGeo, mats.detailMat);
      elbowMesh.name = `${sideKey === 'left' ? 'Left' : 'Right'}ElbowJoint`;
      elbowMesh.renderOrder = 1;
      shoulderPivot.add(elbowMesh);
    }

    // ---- B. FOREARM PIVOT (ULNA & RADIUS) ----
    const elbowPivot = new THREE.Group();
    elbowPivot.name = `${sideKey === 'left' ? 'Left' : 'Right'}ForearmPivot`;
    elbowPivot.position.set(0, -spec.upperArmLength, 0);
    elbowPivot.rotation.x = -0.14;
    elbowPivot.rotation.z = -side * 0.055;
    shoulderPivot.add(elbowPivot);

    const forearmBoneGeos: THREE.BufferGeometry[] = [];
    const forearmDetailGeos: THREE.BufferGeometry[] = [];

    // Posterior Olecranon Process (elbow tip on proximal ulna)
    const olecranon = new THREE.SphereGeometry(
      spec.ulnaProxR * 1.32,
      Math.max(8, preset.jointWidthSegs - 4),
      Math.max(6, preset.jointHeightSegs - 4),
    );
    olecranon.scale(0.95, 1.18, 1.1);
    olecranon.translate(-side * spec.forearmBoneSpread * 0.5, 0.005, -0.009);
    forearmBoneGeos.push(olecranon);

    // Ulna (medial shaft: wider proximally, slender distally)
    const ulnaShaft = createLongBoneLathe({
      length: spec.forearmLength,
      profile: [
        [spec.ulnaProxR * 1.18, 0.0],
        [spec.ulnaProxR * 0.96, 0.14],
        [lerp(spec.ulnaProxR, spec.ulnaDistR, 0.55), 0.52],
        [spec.ulnaDistR, 0.88],
        [spec.ulnaDistR * 1.24, 0.98],
        [spec.ulnaDistR * 0.92, 1.0],
      ],
      radialSegs: Math.max(8, preset.latheRadialSegs - 2),
      heightSamples: preset.latheHeightSamples,
      anteriorBow: -0.002,
    });
    ulnaShaft.translate(-side * spec.forearmBoneSpread, 0, -0.003);
    forearmBoneGeos.push(ulnaShaft);

    // Radius (lateral shaft: slender radial head proximally, gently bowed, broader distally at wrist)
    const radiusCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * spec.forearmBoneSpread * 0.82, -0.006, 0.002),
      new THREE.Vector3(side * spec.forearmBoneSpread * 1.32, -spec.forearmLength * 0.36, 0.005),
      new THREE.Vector3(side * spec.forearmBoneSpread * 1.24, -spec.forearmLength * 0.72, 0.004),
      new THREE.Vector3(side * spec.forearmBoneSpread * 0.92, -spec.forearmLength, 0.002),
    ]);
    const radiusTube = new THREE.TubeGeometry(
      radiusCurve,
      preset.tubeSegs,
      (spec.radiusProxR + spec.radiusDistR) * 0.52,
      preset.tubeRadialSegs,
      false,
    );
    forearmBoneGeos.push(radiusTube);

    // Proximal radial head disc & distal expanded radial styloid
    const radialHead = new THREE.CylinderGeometry(
      spec.radiusProxR * 1.35,
      spec.radiusProxR * 1.25,
      0.009,
      Math.max(8, preset.tubeRadialSegs),
    );
    radialHead.translate(side * spec.forearmBoneSpread * 0.82, -0.008, 0.002);
    forearmBoneGeos.push(radialHead);

    const radialDistal = new THREE.SphereGeometry(
      spec.radiusDistR * 1.32,
      Math.max(8, preset.jointWidthSegs - 4),
      Math.max(6, preset.jointHeightSegs - 4),
    );
    radialDistal.scale(1.15, 0.9, 0.88);
    radialDistal.translate(side * spec.forearmBoneSpread * 0.9, -spec.forearmLength + 0.003, 0.002);
    forearmBoneGeos.push(radialDistal);

    // ---- C. WRIST CARPALS & STYLIZED METACARPAL/PHALANGEAL HAND RAYS ----
    const wristOffset = new THREE.Matrix4()
      .makeTranslation(0, -spec.forearmLength, 0)
      .multiply(new THREE.Matrix4().makeRotationZ(-side * 0.04));

    const carpalCluster = new THREE.SphereGeometry(
      spec.handWidth * 0.42,
      Math.max(8, preset.jointWidthSegs - 4),
      Math.max(6, preset.jointHeightSegs - 4),
    );
    carpalCluster.scale(0.65, 0.58, 1.08);
    carpalCluster.translate(0, -0.01, 0.002);
    carpalCluster.applyMatrix4(wristOffset);
    forearmDetailGeos.push(carpalCluster);

    const rayCount = preset.handRayCount;
    for (let r = 0; r < rayCount; r += 1) {
      const f = rayCount > 1 ? r / (rayCount - 1) - 0.5 : 0;
      const zSpread = f * spec.handWidth * 1.45;
      const rayLen = spec.handLength * (0.72 + (1 - Math.abs(f) * 1.1) * 0.24);
      const rayStart = new THREE.Vector3(0, -0.014, zSpread * 0.72);
      const rayEnd = new THREE.Vector3(
        -side * 0.004,
        -0.014 - rayLen,
        zSpread * 1.05 + 0.004,
      );
      const rayGeo = createSegmentBetween(
        rayStart,
        rayEnd,
        0.0032 * spec.boneThickness,
        0.0021 * spec.boneThickness,
        Math.max(5, preset.tubeRadialSegs - 2),
      );
      rayGeo.applyMatrix4(wristOffset);
      forearmBoneGeos.push(rayGeo);
    }

    // Thumb metacarpal ray projecting anteromedially inside thumb shell
    const thumbGeo = createSegmentBetween(
      new THREE.Vector3(-side * 0.004, -0.014, spec.handWidth * 0.42),
      new THREE.Vector3(-side * 0.012, -spec.handLength * 0.52, spec.handWidth * 0.96),
      0.0036 * spec.boneThickness,
      0.0024 * spec.boneThickness,
      Math.max(5, preset.tubeRadialSegs - 2),
    );
    thumbGeo.applyMatrix4(wristOffset);
    forearmBoneGeos.push(thumbGeo);

    const mergedForearmGeo = mergeNormalizedGeometries(forearmBoneGeos);
    if (mergedForearmGeo) {
      const forearmMesh = new THREE.Mesh(mergedForearmGeo, mats.boneMat);
      forearmMesh.name = `${sideKey === 'left' ? 'Left' : 'Right'}RadiusUlnaHand`;
      forearmMesh.renderOrder = 1;
      elbowPivot.add(forearmMesh);
    }

    const mergedForearmDetailGeo = mergeNormalizedGeometries(forearmDetailGeos);
    if (mergedForearmDetailGeo) {
      const wristMesh = new THREE.Mesh(mergedForearmDetailGeo, mats.detailMat);
      wristMesh.name = `${sideKey === 'left' ? 'Left' : 'Right'}WristCarpals`;
      wristMesh.renderOrder = 1;
      elbowPivot.add(wristMesh);
    }
  }

  return {
    upperLimbsGroup,
    leftShoulderPivot: shoulderPivots.left,
    rightShoulderPivot: shoulderPivots.right,
  };
}

/**
 * Phase 18 — Right Femur Fracture & Osteoblast Callus Overlay:
 * Builds a concentric jagged crimson fracture crack + glow halo and a soft glowing
 * emerald-cyan osteoblast callus sleeve, meridian ring, and swirling repair particles
 * anchored directly on the mid-shaft of the anatomical right femur (side = -1).
 */
function buildRightFemurFractureOverlay(
  preset: AppendicularQualityPreset,
  spec: AppendicularSexSpec,
): {
  overlayPivot: THREE.Group;
  overlayRefs: RightFemurFractureOverlayRefs;
} {
  const rightSubTrochPos = new THREE.Vector3(
    -(spec.trochanterX - 0.008),
    spec.hipSocketY - 0.028,
    0.0,
  );
  const rightDistalFemurPos = new THREE.Vector3(
    -spec.kneeX,
    spec.kneeY + 0.015,
    0.0,
  );
  const femurDir = new THREE.Vector3().subVectors(
    rightDistalFemurPos,
    rightSubTrochPos,
  );
  const femurLen = femurDir.length();
  const femurQuat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, -1, 0),
    femurDir.normalize(),
  );

  // Mid-shaft local coordinate matching createLongBoneLathe anteriorBow = 0.007
  const midFrac = 0.48;
  const localMid = new THREE.Vector3(
    0,
    -midFrac * femurLen,
    Math.sin(midFrac * Math.PI) * 0.007,
  );
  const worldMid = localMid.clone().applyQuaternion(femurQuat).add(rightSubTrochPos);

  const overlayPivot = new THREE.Group();
  overlayPivot.name = 'RightFemurFractureCallusPivot';
  overlayPivot.position.copy(worldMid);
  overlayPivot.quaternion.copy(femurQuat);

  const shaftR = spec.femurShaftR * 0.94;

  // ---- 1. GLOWING CRIMSON FRACTURE RING & OBLIQUE CORTICAL CRACK ----
  const fractureGroup = new THREE.Group();
  fractureGroup.name = 'RightFemurFractureOverlay';
  fractureGroup.userData.anatomyId = 'fracture';
  fractureGroup.visible = false;
  overlayPivot.add(fractureGroup);

  const crackGeos: THREE.BufferGeometry[] = [];
  const crackPts: THREE.Vector3[] = [];
  const crackSegments = 18;
  for (let i = 0; i < crackSegments; i += 1) {
    const theta = (i / crackSegments) * Math.PI * 2;
    const obliqueY = Math.sin(theta + 0.4) * 0.011;
    const jaggedY = (i % 2 === 0 ? 1 : -1) * 0.0032;
    const r = shaftR * 1.075;
    crackPts.push(
      new THREE.Vector3(Math.cos(theta) * r, obliqueY + jaggedY, Math.sin(theta) * r),
    );
  }
  const mainCrackCurve = new THREE.CatmullRomCurve3(crackPts, true);
  crackGeos.push(
    new THREE.TubeGeometry(
      mainCrackCurve,
      Math.max(20, preset.torusTubularSegs),
      0.0024,
      Math.max(5, preset.torusRadialSegs - 2),
      true,
    ),
  );

  // Secondary anterior diagonal hairline fissure crossing the main break
  const fissurePts: THREE.Vector3[] = [];
  for (let i = 0; i <= 6; i += 1) {
    const u = i / 6 - 0.5;
    const theta = Math.PI * 0.5 + u * 1.25;
    const r = shaftR * 1.08;
    fissurePts.push(
      new THREE.Vector3(
        Math.cos(theta) * r,
        u * 0.032 + (i % 2 === 0 ? 0.0018 : -0.0018),
        Math.sin(theta) * r,
      ),
    );
  }
  const fissureCurve = new THREE.CatmullRomCurve3(fissurePts, false);
  crackGeos.push(
    new THREE.TubeGeometry(
      fissureCurve,
      Math.max(10, Math.floor(preset.tubeSegs * 0.75)),
      0.0016,
      Math.max(4, preset.torusRadialSegs - 3),
      false,
    ),
  );

  const fractureCrackMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0xff2a4b),
    emissive: new THREE.Color(0xff1e42),
    emissiveIntensity: 2.2,
    roughness: 0.25,
    metalness: 0.05,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  fractureCrackMat.userData = { lodBaseOpacity: 0 };

  const mergedCrackGeo = mergeNormalizedGeometries(crackGeos);
  if (mergedCrackGeo) {
    const crackMesh = new THREE.Mesh(mergedCrackGeo, fractureCrackMat);
    crackMesh.name = 'RightFemurFractureCrack';
    crackMesh.renderOrder = 3;
    fractureGroup.add(crackMesh);
  }

  const fractureHaloGeo = new THREE.TorusGeometry(
    shaftR * 1.28,
    0.0036,
    preset.torusRadialSegs,
    preset.torusTubularSegs,
  );
  const fractureHaloMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xf43f5e),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  fractureHaloMat.userData = { lodBaseOpacity: 0 };

  const fractureHaloMesh = new THREE.Mesh(fractureHaloGeo, fractureHaloMat);
  fractureHaloMesh.name = 'RightFemurFractureHalo';
  fractureHaloMesh.rotation.x = Math.PI / 2 + 0.34;
  fractureHaloMesh.rotation.y = 0.16;
  fractureHaloMesh.renderOrder = 3;
  fractureGroup.add(fractureHaloMesh);

  // ---- 2. SOFT GLOWING EMERALD-CYAN OSTEOBLAST CALLUS & REPAIR PARTICLES ----
  const callusGroup = new THREE.Group();
  callusGroup.name = 'RightFemurOsteoblastCallus';
  callusGroup.userData.anatomyId = 'osteoblast';
  callusGroup.visible = false;
  overlayPivot.add(callusGroup);

  const callusHalfH = 0.036;
  const callusControlPts = [
    new THREE.Vector2(shaftR * 1.02, -callusHalfH),
    new THREE.Vector2(shaftR * 1.32, -callusHalfH * 0.55),
    new THREE.Vector2(shaftR * 1.56, 0),
    new THREE.Vector2(shaftR * 1.32, callusHalfH * 0.55),
    new THREE.Vector2(shaftR * 1.02, callusHalfH),
  ];
  const callusSpline = new THREE.SplineCurve(callusControlPts);
  const callusSleeveGeo = new THREE.LatheGeometry(
    callusSpline.getPoints(Math.max(10, preset.latheHeightSamples)),
    Math.max(12, preset.latheRadialSegs),
  );
  const callusSleeveMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0x34d399),
    emissive: new THREE.Color(0x06b6d4),
    emissiveIntensity: 1.2,
    roughness: 0.22,
    metalness: 0.04,
    clearcoat: 0.65,
    clearcoatRoughness: 0.2,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  callusSleeveMat.userData = { lodBaseOpacity: 0 };

  const callusSleeveMesh = new THREE.Mesh(callusSleeveGeo, callusSleeveMat);
  callusSleeveMesh.name = 'OsteoblastCallusSleeve';
  callusSleeveMesh.renderOrder = 4;
  callusGroup.add(callusSleeveMesh);

  const callusRingGeo = new THREE.TorusGeometry(
    shaftR * 1.66,
    0.0024,
    preset.torusRadialSegs,
    preset.torusTubularSegs,
  );
  const callusRingMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0x2dd4bf),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  callusRingMat.userData = { lodBaseOpacity: 0 };

  const callusRingMesh = new THREE.Mesh(callusRingGeo, callusRingMat);
  callusRingMesh.name = 'OsteoblastCallusRing';
  callusRingMesh.rotation.x = Math.PI / 2 + 0.24;
  callusRingMesh.renderOrder = 4;
  callusGroup.add(callusRingMesh);

  // Swirling osteoblast mineralizing particle cloud around the fracture zone
  const particleCount = preset.callusParticleCount;
  const particlePositions = new Float32Array(particleCount * 3);
  const particleOrbits: OsteoblastParticleOrbit[] = [];

  for (let i = 0; i < particleCount; i += 1) {
    const u = (i + 0.5) / particleCount;
    const baseAngle = i * 2.3999632; // Golden angle distribution
    const baseY = (u - 0.5) * 0.078;
    const radialSpread = 1.24 + (((i * 37) % 100) / 100) * 1.1;
    const baseRadius = shaftR * radialSpread;
    const angularSpeed = (i % 2 === 0 ? 1 : -1) * (1.2 + (((i * 53) % 100) / 100) * 1.4);
    const bobPhase = (((i * 89) % 100) / 100) * Math.PI * 2;

    particleOrbits.push({
      baseAngle,
      baseRadius,
      baseY,
      angularSpeed,
      bobPhase,
    });

    particlePositions[i * 3] = Math.cos(baseAngle) * baseRadius;
    particlePositions[i * 3 + 1] = baseY;
    particlePositions[i * 3 + 2] = Math.sin(baseAngle) * baseRadius;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute(
    'position',
    new THREE.BufferAttribute(particlePositions, 3),
  );
  const osteoblastParticlesMat = new THREE.PointsMaterial({
    color: new THREE.Color(0x5eead4),
    size: 0.0085,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  osteoblastParticlesMat.userData = { lodBaseOpacity: 0 };

  const osteoblastParticles = new THREE.Points(particleGeo, osteoblastParticlesMat);
  osteoblastParticles.name = 'OsteoblastRepairParticles';
  osteoblastParticles.frustumCulled = false;
  osteoblastParticles.renderOrder = 5;
  callusGroup.add(osteoblastParticles);

  return {
    overlayPivot,
    overlayRefs: {
      fractureGroup,
      callusGroup,
      fractureCrackMat,
      fractureHaloMat,
      fractureHaloMesh,
      callusSleeveMat,
      callusSleeveMesh,
      callusRingMat,
      callusRingMesh,
      osteoblastParticles,
      osteoblastParticlesMat,
      particleOrbits,
      shaftRadius: shaftR,
    },
  };
}

/**
 * 4. LOWER LIMBS ('lower_limbs'):
 * Left & Right Femurs (with hip head/neck, greater trochanter & sex-accurate Q-angle),
 * Knee Joint & Patella, Dual Lower-Leg Shafts (Tibia & Fibula), and Ankle/Foot Skeleton.
 */
function buildLowerLimbsGroup(
  preset: AppendicularQualityPreset,
  spec: AppendicularSexSpec,
  mats: BoneMaterialSet,
): {
  lowerLimbsGroup: THREE.Group;
  fractureOverlay: RightFemurFractureOverlayRefs;
} {
  const lowerLimbsGroup = new THREE.Group();
  lowerLimbsGroup.name = 'AppendicularLowerLimbs';
  lowerLimbsGroup.userData.anatomyId = 'lower_limbs';

  const boneGeos: THREE.BufferGeometry[] = [];
  const detailGeos: THREE.BufferGeometry[] = [];

  const shinDx = spec.ankleX - spec.kneeX;
  const shinDy = spec.kneeY - spec.ankleY;
  const shinLength = Math.hypot(shinDx, shinDy);
  const shinTiltZ = Math.atan2(shinDx, shinDy);

  for (const side of [-1, 1] as const) {
    // ---- A. FEMUR (Head inside Acetabulum -> Angled Neck -> Greater Trochanter -> Angled Q-Angle Shaft -> Condyles) ----
    const headPos = new THREE.Vector3(side * spec.acetabulumX, spec.hipSocketY, 0);
    const trochanterPos = new THREE.Vector3(
      side * spec.trochanterX,
      spec.hipSocketY - 0.014,
      -0.004,
    );
    const subTrochPos = new THREE.Vector3(
      side * (spec.trochanterX - 0.008),
      spec.hipSocketY - 0.028,
      0.0,
    );
    const distalFemurPos = new THREE.Vector3(side * spec.kneeX, spec.kneeY + 0.015, 0.0);

    // Femoral head + articular cartilage sheen
    const femurHead = new THREE.SphereGeometry(
      spec.femurHeadR,
      preset.jointWidthSegs,
      preset.jointHeightSegs,
    );
    femurHead.translate(headPos.x, headPos.y, headPos.z);
    boneGeos.push(femurHead);

    const femurHeadCap = new THREE.SphereGeometry(
      spec.femurHeadR * 0.96,
      Math.max(8, preset.jointWidthSegs - 2),
      Math.max(6, preset.jointHeightSegs - 2),
    );
    femurHeadCap.scale(0.88, 0.92, 0.92);
    femurHeadCap.translate(headPos.x - side * 0.004, headPos.y + 0.002, headPos.z);
    detailGeos.push(femurHeadCap);

    // Femoral neck connecting head to trochanteric junction
    boneGeos.push(
      createSegmentBetween(
        headPos,
        subTrochPos,
        spec.femurNeckR * 0.92,
        spec.femurNeckR * 1.15,
        preset.tubeRadialSegs,
      ),
    );

    // Greater Trochanter prominence laterally
    const trochanter = new THREE.SphereGeometry(
      spec.femurShaftR * 1.18,
      Math.max(8, preset.jointWidthSegs - 4),
      Math.max(6, preset.jointHeightSegs - 4),
    );
    trochanter.scale(0.92, 1.32, 0.96);
    trochanter.translate(trochanterPos.x, trochanterPos.y, trochanterPos.z);
    boneGeos.push(trochanter);

    // Femoral Shaft oriented cleanly along subTrochPos -> distalFemurPos (natural Q-angle!)
    const femurDir = new THREE.Vector3().subVectors(distalFemurPos, subTrochPos);
    const femurLen = femurDir.length();
    const femurShaft = createLongBoneLathe({
      length: femurLen,
      profile: [
        [spec.femurShaftR * 1.22, 0.0],
        [spec.femurShaftR * 1.02, 0.16],
        [spec.femurShaftR * 0.94, 0.5],
        [spec.femurShaftR * 1.08, 0.84],
        [spec.femurShaftR * 1.56, 0.96],
        [spec.femurShaftR * 1.35, 1.0],
      ],
      radialSegs: preset.latheRadialSegs,
      heightSamples: preset.latheHeightSamples,
      anteriorBow: 0.007,
    });
    const femurQuat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, -1, 0),
      femurDir.normalize(),
    );
    const femurMat = new THREE.Matrix4().compose(
      subTrochPos,
      femurQuat,
      new THREE.Vector3(1, 1, 1),
    );
    femurShaft.applyMatrix4(femurMat);
    boneGeos.push(femurShaft);

    // Distal Medial & Lateral Femoral Condyles
    for (const cSide of [-1, 1] as const) {
      const condyle = new THREE.SphereGeometry(
        spec.femurShaftR * 1.04,
        Math.max(8, preset.jointWidthSegs - 2),
        Math.max(6, preset.jointHeightSegs - 2),
      );
      condyle.scale(0.88, 0.96, 1.24);
      condyle.translate(
        side * spec.kneeX + cSide * spec.femurShaftR * 0.86,
        spec.kneeY + 0.011,
        -0.003,
      );
      boneGeos.push(condyle);
    }

    // ---- B. KNEE JOINT MENISCUS & PATELLA (Kneecap) ----
    const kneeMeniscus = new THREE.CylinderGeometry(
      spec.tibiaProxR * 0.98,
      spec.tibiaProxR * 0.96,
      0.011,
      preset.latheRadialSegs,
    );
    kneeMeniscus.scale(1.12, 1.0, 0.86);
    kneeMeniscus.translate(side * spec.kneeX, spec.kneeY - 0.002, 0.0);
    detailGeos.push(kneeMeniscus);

    const patella = new THREE.SphereGeometry(
      spec.patellaRadius,
      preset.jointWidthSegs,
      preset.jointHeightSegs,
    );
    patella.scale(0.95, 1.08, 0.56);
    patella.translate(side * spec.kneeX, spec.kneeY + 0.009, 0.023);
    boneGeos.push(patella);

    // ---- C. TIBIA & FIBULA (Lower Leg Dual Shafts aligned inside shinPivot) ----
    const shinMatrix = new THREE.Matrix4()
      .makeTranslation(side * spec.kneeX, spec.kneeY, 0)
      .multiply(new THREE.Matrix4().makeRotationZ(side * shinTiltZ));

    // Tibia (robust medial load-bearing shaft + tibial plateau + medial malleolus)
    const tibiaShaft = createLongBoneLathe({
      length: shinLength,
      profile: [
        [spec.tibiaProxR * 1.08, 0.02],
        [spec.tibiaProxR * 0.82, 0.14],
        [spec.tibiaShaftR, 0.5],
        [spec.tibiaShaftR * 0.92, 0.82],
        [spec.tibiaDistR * 1.08, 0.97],
        [spec.tibiaDistR * 0.86, 1.0],
      ],
      radialSegs: preset.latheRadialSegs,
      heightSamples: preset.latheHeightSamples,
      anteriorBow: 0.003,
    });
    tibiaShaft.translate(-side * 0.0055, -0.006, 0.002);
    tibiaShaft.applyMatrix4(shinMatrix);
    boneGeos.push(tibiaShaft);

    // Medial Malleolus ankle prominence (tibia)
    const medialMalleolus = new THREE.SphereGeometry(
      spec.tibiaDistR * 0.62,
      Math.max(8, preset.jointWidthSegs - 4),
      Math.max(6, preset.jointHeightSegs - 4),
    );
    medialMalleolus.scale(0.75, 1.15, 0.95);
    medialMalleolus.translate(-side * (0.0055 + spec.tibiaDistR * 0.72), -shinLength - 0.002, 0.0);
    medialMalleolus.applyMatrix4(shinMatrix);
    boneGeos.push(medialMalleolus);

    // Fibula (slender lateral stabilizing shaft + fibular head + lateral malleolus)
    const fibulaLen = shinLength - 0.018;
    const fibulaShaft = createLongBoneLathe({
      length: fibulaLen,
      profile: [
        [spec.fibulaShaftR * 1.55, 0.0],
        [spec.fibulaShaftR * 1.04, 0.1],
        [spec.fibulaShaftR, 0.5],
        [spec.fibulaShaftR * 0.98, 0.88],
        [spec.fibulaShaftR * 1.52, 0.98],
        [spec.fibulaShaftR * 1.1, 1.0],
      ],
      radialSegs: Math.max(8, preset.latheRadialSegs - 2),
      heightSamples: preset.latheHeightSamples,
    });
    fibulaShaft.translate(side * spec.fibulaOffsetX, -0.022, -0.007);
    fibulaShaft.applyMatrix4(shinMatrix);
    boneGeos.push(fibulaShaft);

    // ---- D. ANKLE (TALUS/CALCANEUS) & METATARSAL FOOT ARCH ----
    const footYaw = side * 0.08; // Matches integumentaryMacro natural toe turnout
    const footOrigin = new THREE.Matrix4()
      .makeTranslation(side * spec.ankleX, spec.ankleY - 0.012, -0.004)
      .multiply(new THREE.Matrix4().makeRotationY(footYaw));

    // Talus ankle articular dome
    const talus = new THREE.SphereGeometry(
      spec.tibiaDistR * 1.02,
      Math.max(8, preset.jointWidthSegs - 2),
      Math.max(6, preset.jointHeightSegs - 2),
    );
    talus.scale(1.05, 0.82, 1.15);
    talus.applyMatrix4(footOrigin);
    detailGeos.push(talus);

    // Calcaneus (heel bone resting inside heel shell above floor y = 0)
    const calcaneusY = spec.footSoleY - (spec.ankleY - 0.012) + 0.008;
    const calcaneus = new THREE.SphereGeometry(
      spec.tibiaDistR * 1.12,
      Math.max(8, preset.jointWidthSegs - 4),
      Math.max(6, preset.jointHeightSegs - 4),
    );
    calcaneus.scale(0.9, 0.88, 1.48);
    calcaneus.translate(0, calcaneusY, -0.014);
    calcaneus.applyMatrix4(footOrigin);
    boneGeos.push(calcaneus);

    // Metatarsal / Phalangeal rays forming the skeletal arch of the foot
    const rayCount = preset.footRayCount;
    for (let r = 0; r < rayCount; r += 1) {
      const f = rayCount > 1 ? r / (rayCount - 1) - 0.5 : 0;
      const xSpread = -side * f * 0.036;
      const lengthFactor = 0.86 + (0.5 - f) * 0.2;
      const rayStart = new THREE.Vector3(xSpread * 0.55, calcaneusY + 0.008, 0.012);
      const rayEnd = new THREE.Vector3(
        xSpread * 1.1,
        calcaneusY - 0.002,
        spec.footLength * 0.78 * lengthFactor,
      );
      const rayGeo = createSegmentBetween(
        rayStart,
        rayEnd,
        0.0042 * spec.boneThickness,
        0.0028 * spec.boneThickness,
        Math.max(5, preset.tubeRadialSegs - 2),
      );
      rayGeo.applyMatrix4(footOrigin);
      boneGeos.push(rayGeo);
    }
  }

  const mergedBoneGeo = mergeNormalizedGeometries(boneGeos);
  if (mergedBoneGeo) {
    const legsBoneMesh = new THREE.Mesh(mergedBoneGeo, mats.boneMat);
    legsBoneMesh.name = 'LowerLimbsOsseous';
    legsBoneMesh.renderOrder = 1;
    lowerLimbsGroup.add(legsBoneMesh);
  }

  const mergedDetailGeo = mergeNormalizedGeometries(detailGeos);
  if (mergedDetailGeo) {
    const legsDetailMesh = new THREE.Mesh(mergedDetailGeo, mats.detailMat);
    legsDetailMesh.name = 'LowerLimbsCartilage';
    legsDetailMesh.renderOrder = 1;
    lowerLimbsGroup.add(legsDetailMesh);
  }

  const { overlayPivot, overlayRefs } = buildRightFemurFractureOverlay(
    preset,
    spec,
  );
  lowerLimbsGroup.add(overlayPivot);

  return { lowerLimbsGroup, fractureOverlay: overlayRefs };
}

/**
 * Phase 17 — System 2 (Appendicular Skeleton & Male/Female Skeletal Differences):
 * Builds the Pelvis, Shoulder Girdle (Clavicle & Scapula), Upper Limbs
 * (Humerus, Radius & Ulna), and Lower Limbs (Femur, Patella, Tibia & Fibula),
 * cleanly aligned inside the Phase 14 Integumentary shell and seamlessly linked
 * to the Phase 16 Axial Skeleton.
 */
export function buildSkeletalAppendicular(
  quality: GraphicsQuality,
  sex: AnatomySex,
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];
  const spec = sex === 'male' ? MALE_APPENDICULAR_SPEC : FEMALE_APPENDICULAR_SPEC;

  const rootGroup = new THREE.Group();
  rootGroup.name = `SkeletalAppendicular_${sex}`;

  // Align ground offset identically with integumentaryMacro & skeletalAxial
  const bodyGroup = new THREE.Group();
  bodyGroup.name = 'AppendicularSkeletonBody';
  bodyGroup.position.y = BODY_GROUND_OFFSET_Y;
  rootGroup.add(bodyGroup);

  const pelvisMats = createBoneMaterialSet();
  const shoulderMats = createBoneMaterialSet();
  const upperLimbsMats = createBoneMaterialSet();
  const lowerLimbsMats = createBoneMaterialSet();

  const pelvisGroup = buildPelvisGroup(preset, spec, sex, pelvisMats);
  const shoulderGirdleGroup = buildShoulderGirdleGroup(preset, spec, sex, shoulderMats);
  const { upperLimbsGroup, leftShoulderPivot, rightShoulderPivot } =
    buildUpperLimbsGroup(preset, spec, upperLimbsMats);
  const { lowerLimbsGroup, fractureOverlay } = buildLowerLimbsGroup(
    preset,
    spec,
    lowerLimbsMats,
  );

  bodyGroup.add(
    pelvisGroup,
    shoulderGirdleGroup,
    upperLimbsGroup,
    lowerLimbsGroup,
  );

  const refs: SkeletalAppendicularRefs = {
    elapsed: 0,
    visualOsteoporosis: 0,
    visualBoost: 0,
    visualFracture: 0,
    visualCallus: 0,
    shoulderGirdleGroup,
    leftShoulderPivot,
    rightShoulderPivot,
    baseArmAbduction: spec.armAbduction,
    materialsByBone: {
      pelvis: pelvisMats,
      shoulder_girdle: shoulderMats,
      upper_limbs: upperLimbsMats,
      lower_limbs: lowerLimbsMats,
    },
    fractureOverlay,
  };
  rootGroup.userData.skeletalAppendicularRefs = refs;

  return rootGroup;
}

/**
 * Per-frame subtle breathing coupling (clavicle/shoulder elevation & arm sway matching
 * integumentaryMacro), Phase 18 osteoporosis density shading, right-femur fracture crack
 * & emerald-cyan osteoblast callus repair animation, plus smooth cyan selection glow.
 * Completely allocation-free.
 */
export function updateSkeletalAppendicular(
  group: THREE.Group,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null,
): void {
  const refs = group.userData.skeletalAppendicularRefs as
    | SkeletalAppendicularRefs
    | undefined;
  if (!refs) return;

  refs.elapsed += dt;

  // Synchronized subtle breathing rise on shoulder girdle & coupled arm sway matching integumentaryMacro
  refs.shoulderGirdleGroup.position.y = Math.sin(refs.elapsed * 1.45) * 0.0022;
  const armSway = Math.sin(refs.elapsed * 1.45 - 0.35) * 0.007;
  refs.leftShoulderPivot.rotation.z = refs.baseArmAbduction + armSway;
  refs.rightShoulderPivot.rotation.z = -(refs.baseArmAbduction + armSway);

  // Phase 18: Read live skeletal physiology state
  const boneDensity = physiologyEngine.boneDensity;
  const fractureSeverity = physiologyEngine.fractureSeverity;
  const isBoneHealingBoosted = physiologyEngine.isBoneHealingBoosted;

  const targetOsteoporosis =
    boneDensity < 80 ? clamp01((80 - boneDensity) / 35) : 0;
  const targetBoost = isBoneHealingBoosted ? 1 : 0;
  const severityNorm = clamp01(fractureSeverity / 90);

  // Osteoblast callus blooms softly during natural repair and strongly during boosted repair,
  // then tapers cleanly to zero as fractureSeverity reaches 0
  const naturalCallus =
    fractureSeverity > 0
      ? clamp01((88 - fractureSeverity) / 32) * clamp01(fractureSeverity / 18) * 0.45
      : 0;
  const boostedCallus =
    isBoneHealingBoosted && fractureSeverity > 0
      ? clamp01(fractureSeverity / 14) * 0.95
      : 0;
  const targetCallus = Math.max(naturalCallus, boostedCallus);

  refs.visualOsteoporosis =
    dt > 0
      ? THREE.MathUtils.damp(refs.visualOsteoporosis, targetOsteoporosis, 5.5, dt)
      : targetOsteoporosis;
  refs.visualBoost =
    dt > 0
      ? THREE.MathUtils.damp(refs.visualBoost, targetBoost, 6.0, dt)
      : targetBoost;
  refs.visualFracture =
    dt > 0
      ? THREE.MathUtils.damp(refs.visualFracture, severityNorm, 8.0, dt)
      : severityNorm;
  refs.visualCallus =
    dt > 0
      ? THREE.MathUtils.damp(refs.visualCallus, targetCallus, 7.0, dt)
      : targetCallus;

  const osteo = refs.visualOsteoporosis;
  const boost = refs.visualBoost;
  const frac = refs.visualFracture;
  const callus = refs.visualCallus;

  const targetBoneBaseOpacity = lerp(0.94, 0.56, osteo);
  const targetDetailBaseOpacity = lerp(0.88, 0.5, osteo);
  const targetBoneRoughness = lerp(0.36, 0.64, osteo);
  const targetBoneClearcoat = lerp(0.36, 0.1, osteo);

  const blend = dt > 0 ? 1 - Math.exp(-8.5 * dt) : 1;
  const wholeSystemSelected =
    selectedAnatomyId === 'skeletal' || selectedAnatomyId === 'osteoporosis';
  const femurFocusSelected =
    selectedAnatomyId === 'fracture' || selectedAnatomyId === 'osteoblast';

  for (let i = 0; i < BONE_KEYS.length; i += 1) {
    const boneId = BONE_KEYS[i];
    const matSet = refs.materialsByBone[boneId];
    const isSelected = selectedAnatomyId === boneId;
    const isFemurFocus = boneId === 'lower_limbs' && femurFocusSelected;

    const boostEmissiveAdd = boost * (0.14 + pulse * 0.08);
    const osteoEmissiveAdd = osteo * 0.08;

    const targetBoneEmissive = isSelected
      ? 0.58 + pulse * 0.24
      : isFemurFocus
        ? 0.28 + pulse * 0.14 + boostEmissiveAdd
        : wholeSystemSelected
          ? 0.22 + pulse * 0.1 + boostEmissiveAdd
          : 0.06 + osteoEmissiveAdd + boostEmissiveAdd;

    const targetDetailEmissive = isSelected
      ? 0.42 + pulse * 0.18
      : isFemurFocus
        ? 0.2 + pulse * 0.1 + boostEmissiveAdd * 0.7
        : wholeSystemSelected
          ? 0.16 + pulse * 0.08 + boostEmissiveAdd * 0.7
          : 0.04 + osteoEmissiveAdd * 0.7 + boostEmissiveAdd * 0.7;

    _targetBoneColor.copy(BASE_BONE_COLOR).lerp(OSTEOPOROSIS_BONE_COLOR, osteo);
    if (isSelected) {
      _targetBoneColor.lerp(SELECTED_BONE_COLOR, 0.85);
    }

    _targetDetailColor
      .copy(BASE_DETAIL_COLOR)
      .lerp(OSTEOPOROSIS_DETAIL_COLOR, osteo);
    if (isSelected) {
      _targetDetailColor.lerp(SELECTED_DETAIL_COLOR, 0.85);
    }

    if (isSelected) {
      _targetEmissiveColor.copy(CYAN_GLOW_COLOR);
    } else {
      _targetEmissiveColor
        .copy(REST_EMISSIVE_COLOR)
        .lerp(OSTEOPOROSIS_EMISSIVE_COLOR, osteo * 0.85);
      if (boost > 0.01) {
        _targetEmissiveColor.lerp(OSTEOBLAST_EMISSIVE_COLOR, boost * 0.75);
      }
    }

    matSet.boneMat.emissiveIntensity =
      dt > 0
        ? THREE.MathUtils.damp(
            matSet.boneMat.emissiveIntensity,
            targetBoneEmissive,
            9.0,
            dt,
          )
        : targetBoneEmissive;
    matSet.boneMat.color.lerp(_targetBoneColor, blend);
    matSet.boneMat.emissive.lerp(_targetEmissiveColor, blend);
    matSet.boneMat.roughness = targetBoneRoughness;
    matSet.boneMat.clearcoat = targetBoneClearcoat;
    matSet.boneMat.userData.lodBaseOpacity = targetBoneBaseOpacity;

    matSet.detailMat.emissiveIntensity =
      dt > 0
        ? THREE.MathUtils.damp(
            matSet.detailMat.emissiveIntensity,
            targetDetailEmissive,
            9.0,
            dt,
          )
        : targetDetailEmissive;
    matSet.detailMat.color.lerp(_targetDetailColor, blend);
    matSet.detailMat.emissive.lerp(_targetEmissiveColor, blend);
    matSet.detailMat.userData.lodBaseOpacity = targetDetailBaseOpacity;
  }

  // ---- Phase 18: Update Right Femur Fracture Crack & Osteoblast Callus Overlay ----
  const overlay = refs.fractureOverlay;
  const showFracture = frac > 0.008;
  overlay.fractureGroup.visible = showFracture;

  if (showFracture) {
    const crackPulse = 0.82 + 0.18 * Math.sin(refs.elapsed * 5.2) + pulse * 0.16;
    overlay.fractureCrackMat.emissiveIntensity = (1.6 + frac * 1.4) * crackPulse;
    overlay.fractureCrackMat.userData.lodBaseOpacity = clamp01(frac * 0.96);

    overlay.fractureHaloMat.userData.lodBaseOpacity = clamp01(
      frac * (0.48 + pulse * 0.24),
    );
    const haloScale = 0.96 + 0.08 * Math.sin(refs.elapsed * 4.4) + frac * 0.06;
    overlay.fractureHaloMesh.scale.setScalar(haloScale);
  } else {
    overlay.fractureCrackMat.userData.lodBaseOpacity = 0;
    overlay.fractureHaloMat.userData.lodBaseOpacity = 0;
  }

  const showCallus = callus > 0.008;
  overlay.callusGroup.visible = showCallus;

  if (showCallus) {
    const healProgress = 1 - frac;
    const knitScaleRadial = lerp(1.06, 0.88, healProgress * 0.65);
    const callusPulse = 0.9 + 0.1 * Math.sin(refs.elapsed * 4.8) + pulse * 0.12;

    overlay.callusSleeveMesh.scale.set(
      knitScaleRadial,
      0.85 + callus * 0.2,
      knitScaleRadial,
    );
    overlay.callusSleeveMat.emissiveIntensity = (0.85 + boost * 0.8) * callusPulse;
    overlay.callusSleeveMat.userData.lodBaseOpacity = clamp01(callus * 0.62);

    overlay.callusRingMesh.rotation.z = refs.elapsed * (1.1 + boost * 1.8);
    overlay.callusRingMesh.scale.setScalar(lerp(1.08, 0.86, healProgress * 0.5));
    overlay.callusRingMat.userData.lodBaseOpacity = clamp01(
      callus * (0.55 + boost * 0.3),
    );

    // Animate swirling emerald-cyan osteoblast particles converging onto the fracture line
    const posAttr = overlay.osteoblastParticles.geometry.getAttribute(
      'position',
    ) as THREE.BufferAttribute;
    const posArray = posAttr.array as Float32Array;
    const orbits = overlay.particleOrbits;
    const speedMult = isBoneHealingBoosted ? 2.6 : 1.0;
    const convergeFactor = lerp(1.0, 0.72, healProgress);
    const minRadius = overlay.shaftRadius * 1.04;

    for (let i = 0; i < orbits.length; i += 1) {
      const p = orbits[i];
      const angle = p.baseAngle + refs.elapsed * p.angularSpeed * speedMult;
      const radialWave = 1 + 0.12 * Math.sin(refs.elapsed * 3.5 + p.bobPhase);
      const radius = Math.max(minRadius, p.baseRadius * convergeFactor * radialWave);
      const y =
        p.baseY * lerp(1.0, 0.68, healProgress) +
        Math.sin(refs.elapsed * 2.8 + p.bobPhase) * 0.004;

      posArray[i * 3] = Math.cos(angle) * radius;
      posArray[i * 3 + 1] = y;
      posArray[i * 3 + 2] = Math.sin(angle) * radius;
    }
    posAttr.needsUpdate = true;
    overlay.osteoblastParticlesMat.userData.lodBaseOpacity = clamp01(
      callus * (0.7 + boost * 0.25),
    );
  } else {
    overlay.callusSleeveMat.userData.lodBaseOpacity = 0;
    overlay.callusRingMat.userData.lodBaseOpacity = 0;
    overlay.osteoblastParticlesMat.userData.lodBaseOpacity = 0;
  }
}
