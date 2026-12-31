import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';

interface SkeletalQualityPreset {
  skullWidthSegs: number;
  skullHeightSegs: number;
  jawTubularSegs: number;
  jawRadialSegs: number;
  orbitTubularSegs: number;
  orbitRadialSegs: number;
  cervicalCount: number;
  thoracicCount: number;
  lumbarCount: number;
  vertebraRadialSegs: number;
  ribPairs: number;
  trueRibPairs: number;
  falseRibPairs: number;
  ribTubularSegs: number;
  ribRadialSegs: number;
  sternumBevelSegs: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, SkeletalQualityPreset> = {
  low: {
    skullWidthSegs: 16,
    skullHeightSegs: 12,
    jawTubularSegs: 14,
    jawRadialSegs: 6,
    orbitTubularSegs: 12,
    orbitRadialSegs: 6,
    cervicalCount: 5,
    thoracicCount: 8,
    lumbarCount: 4,
    vertebraRadialSegs: 8,
    ribPairs: 8,
    trueRibPairs: 5,
    falseRibPairs: 2,
    ribTubularSegs: 14,
    ribRadialSegs: 6,
    sternumBevelSegs: 1,
  },
  medium: {
    skullWidthSegs: 24,
    skullHeightSegs: 18,
    jawTubularSegs: 22,
    jawRadialSegs: 8,
    orbitTubularSegs: 16,
    orbitRadialSegs: 7,
    cervicalCount: 6,
    thoracicCount: 10,
    lumbarCount: 5,
    vertebraRadialSegs: 12,
    ribPairs: 10,
    trueRibPairs: 6,
    falseRibPairs: 3,
    ribTubularSegs: 22,
    ribRadialSegs: 8,
    sternumBevelSegs: 2,
  },
  high: {
    skullWidthSegs: 34,
    skullHeightSegs: 26,
    jawTubularSegs: 32,
    jawRadialSegs: 10,
    orbitTubularSegs: 22,
    orbitRadialSegs: 8,
    cervicalCount: 7,
    thoracicCount: 12,
    lumbarCount: 5,
    vertebraRadialSegs: 16,
    ribPairs: 12,
    trueRibPairs: 7,
    falseRibPairs: 3,
    ribTubularSegs: 30,
    ribRadialSegs: 10,
    sternumBevelSegs: 3,
  },
};

interface AxialSexSpec {
  // Skull coordinates aligned cleanly inside integumentaryMacro head shell
  headBaseY: number;
  headHeight: number;
  skullWidth: number;
  skullHeight: number;
  skullDepth: number;
  jawWidth: number;
  jawDepth: number;
  jawChinYOffset: number;
  // Spine span & physiological S-curve amplitudes aligned inside torso & neck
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
  spinousScale: number;
  // Thoracic cage & sternum envelope cleanly inside torso skin shell
  ribTopY: number;
  ribBottomY: number;
  ribMaxHalfWidth: number;
  ribFrontMaxZ: number;
  ribRadius: number;
  sternumTopY: number;
  sternumBottomY: number;
  sternumTopZ: number;
  sternumMidZ: number;
  sternumWidth: number;
}

const MALE_AXIAL_SPEC: AxialSexSpec = {
  headBaseY: 1.545,
  headHeight: 0.242,
  skullWidth: 0.072,
  skullHeight: 0.078,
  skullDepth: 0.088,
  jawWidth: 0.056,
  jawDepth: 0.068,
  jawChinYOffset: -0.098,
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
  spinousScale: 1.0,
  ribTopY: 1.388,
  ribBottomY: 1.095,
  ribMaxHalfWidth: 0.148,
  ribFrontMaxZ: 0.088,
  ribRadius: 0.0064,
  sternumTopY: 1.385,
  sternumBottomY: 1.182,
  sternumTopZ: 0.062,
  sternumMidZ: 0.088,
  sternumWidth: 0.028,
};

const FEMALE_AXIAL_SPEC: AxialSexSpec = {
  headBaseY: 1.495,
  headHeight: 0.228,
  skullWidth: 0.064,
  skullHeight: 0.072,
  skullDepth: 0.081,
  jawWidth: 0.048,
  jawDepth: 0.061,
  jawChinYOffset: -0.09,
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
  spinousScale: 0.8,
  ribTopY: 1.338,
  ribBottomY: 1.068,
  ribMaxHalfWidth: 0.122,
  ribFrontMaxZ: 0.072,
  ribRadius: 0.0055,
  sternumTopY: 1.335,
  sternumBottomY: 1.152,
  sternumTopZ: 0.05,
  sternumMidZ: 0.073,
  sternumWidth: 0.023,
};

const BODY_GROUND_OFFSET_Y = 0.018;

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

// Scratch objects reused inside updateSkeletalAxial (zero GC allocations per frame)
const _targetBoneColor = new THREE.Color();
const _targetDetailColor = new THREE.Color();
const _targetEmissiveColor = new THREE.Color();

interface BoneMaterialSet {
  boneMat: THREE.MeshPhysicalMaterial;
  detailMat: THREE.MeshPhysicalMaterial;
  socketMat?: THREE.MeshStandardMaterial;
}

interface SkeletalAxialRefs {
  elapsed: number;
  visualOsteoporosis: number;
  visualBoost: number;
  ribcageBreathGroup: THREE.Group;
  materialsByBone: {
    skull: BoneMaterialSet;
    spine: BoneMaterialSet;
    ribcage: BoneMaterialSet;
  };
}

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
 * Creates independent warm-ivory scientific bone & cartilage materials for each
 * selectable bone group so selection glow targets only the active bone cleanly,
 * while remaining transparent for LODManager cross-fade and LayerManager opacity.
 */
function createBoneMaterialSet(includeSocket = false): BoneMaterialSet {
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

  if (!includeSocket) {
    return { boneMat, detailMat };
  }

  const socketMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(0x162235),
    emissive: new THREE.Color(0x083344),
    emissiveIntensity: 0.14,
    roughness: 0.86,
    metalness: 0.05,
    transparent: true,
    opacity: 0.92,
    depthWrite: true,
  });
  socketMat.userData = { lodBaseOpacity: 0.92, lodSolidDepthWrite: true };

  return { boneMat, detailMat, socketMat };
}

/**
 * Evaluates the anatomical S-curve of the vertebral column at a given height y.
 * Shared between the spine and ribcage so every rib attaches seamlessly to the
 * thoracic spine with zero floating gaps.
 */
function sampleSpineZAtY(spec: AxialSexSpec, y: number): number {
  const span = Math.max(1e-4, spec.cervicalEndY - spec.lumbarStartY);
  const u = clamp01((y - spec.lumbarStartY) / span);

  // Lumbar lordosis (lower spine bows forward), thoracic kyphosis (mid-upper bows back),
  // cervical lordosis (neck bows gently forward into occipital base)
  const lumbar = gaussian(u, 0.18, 0.16) * spec.lumbarLordosisZ;
  const thoracic = gaussian(u, 0.58, 0.2) * spec.thoracicKyphosisZ;
  const cervical = gaussian(u, 0.9, 0.12) * spec.cervicalLordosisZ;

  return spec.spineBaseZ + lumbar + thoracic + cervical;
}

function sampleSpinePitchAtY(spec: AxialSexSpec, y: number): number {
  const eps = 0.01;
  const zPrev = sampleSpineZAtY(spec, y - eps);
  const zNext = sampleSpineZAtY(spec, y + eps);
  return Math.atan2(zNext - zPrev, eps * 2);
}

/**
 * Builds the stylized translucent-ivory Skull (Cranium + Facial Massif + Orbits + Mandible)
 * aligned neatly inside the integumentaryMacro head contour.
 */
function buildSkullGroup(
  preset: SkeletalQualityPreset,
  spec: AxialSexSpec,
  sex: AnatomySex,
  mats: BoneMaterialSet,
): THREE.Group {
  const skullGroup = new THREE.Group();
  skullGroup.name = 'AxialSkull';
  skullGroup.userData.anatomyId = 'skull';

  const isMale = sex === 'male';
  const craniumCenterY = spec.headBaseY + spec.headHeight * 0.6;
  const craniumCenterZ = -0.002;
  skullGroup.position.set(0, craniumCenterY, craniumCenterZ);

  // 1. Sculpted Neurocranium Vault (frontal dome, parietal breadth, occipital fullness)
  const craniumGeo = new THREE.SphereGeometry(
    1,
    preset.skullWidthSegs,
    preset.skullHeightSegs,
  );
  const cPos = craniumGeo.attributes.position;
  for (let i = 0; i < cPos.count; i += 1) {
    const ux = cPos.getX(i);
    const uy = cPos.getY(i);
    const uz = cPos.getZ(i);

    let x = ux * spec.skullWidth;
    let y = uy * spec.skullHeight;
    let z = uz * spec.skullDepth;

    // Occipital fullness posteriorly and gentle forehead slope anteriorly
    if (uz < 0) {
      const occiput = gaussian(uy, -0.06, 0.45) * 0.011;
      z -= occiput * Math.pow(-uz, 1.3);
    } else {
      const brow = gaussian(uy, -0.18, 0.24) * (isMale ? 0.0065 : 0.003);
      z += brow * Math.pow(uz, 1.4);
    }

    // Slight temporal flattening on upper lateral sides and tapered cranial base
    const templeFlat = gaussian(uy, -0.08, 0.32) * Math.pow(Math.abs(ux), 1.6);
    x *= 1 - 0.075 * templeFlat;

    if (uy < -0.35) {
      const baseTaper = clamp01((-uy - 0.35) / 0.65);
      x *= 1 - baseTaper * 0.28;
      z *= 1 - baseTaper * 0.22;
      y += baseTaper * 0.012;
    }

    cPos.setXYZ(i, x, y, z);
  }
  cPos.needsUpdate = true;
  craniumGeo.computeVertexNormals();

  const craniumMesh = new THREE.Mesh(craniumGeo, mats.boneMat);
  craniumMesh.name = 'CraniumVault';
  craniumMesh.renderOrder = 1;
  skullGroup.add(craniumMesh);

  // 2. Upper Facial Massif / Maxilla
  const maxillaGeo = new THREE.CylinderGeometry(
    spec.skullWidth * 0.68,
    spec.skullWidth * 0.52,
    spec.skullHeight * 0.72,
    Math.max(12, Math.floor(preset.skullWidthSegs * 0.65)),
  );
  maxillaGeo.scale(1.0, 1.0, 0.72);
  const maxillaMesh = new THREE.Mesh(maxillaGeo, mats.boneMat);
  maxillaMesh.name = 'MaxillaMassif';
  maxillaMesh.position.set(0, -spec.skullHeight * 0.56, spec.skullDepth * 0.46);
  maxillaMesh.rotation.x = 0.06;
  maxillaMesh.renderOrder = 1;
  skullGroup.add(maxillaMesh);

  // 3. Upper Dental Alveolar Arch
  const upperArchGeo = new THREE.TorusGeometry(
    spec.jawWidth * 0.62,
    spec.skullWidth * 0.125,
    preset.orbitRadialSegs,
    preset.orbitTubularSegs,
    Math.PI * 1.15,
  );
  const upperArchMesh = new THREE.Mesh(upperArchGeo, mats.detailMat);
  upperArchMesh.position.set(0, -spec.skullHeight * 0.9, spec.skullDepth * 0.46);
  upperArchMesh.rotation.x = Math.PI / 2;
  upperArchMesh.rotation.z = -Math.PI * 0.075;
  upperArchMesh.scale.set(0.95, 1.08, 0.85);
  upperArchMesh.renderOrder = 1;
  skullGroup.add(upperArchMesh);

  // 4. Orbital Rims & Recessed Eye Sockets (Left & Right) + Nasal Bridge
  const orbitRimGeo = new THREE.TorusGeometry(
    spec.skullWidth * 0.25,
    spec.skullWidth * 0.065,
    preset.orbitRadialSegs,
    preset.orbitTubularSegs,
  );
  const orbitSocketGeo = new THREE.SphereGeometry(
    spec.skullWidth * 0.23,
    Math.max(10, Math.floor(preset.skullWidthSegs * 0.45)),
    Math.max(8, Math.floor(preset.skullHeightSegs * 0.45)),
  );

  for (const side of [-1, 1] as const) {
    const orbitX = side * spec.skullWidth * 0.37;
    const orbitY = -spec.skullHeight * 0.34;
    const orbitZ = spec.skullDepth * 0.72;

    const rimMesh = new THREE.Mesh(orbitRimGeo, mats.boneMat);
    rimMesh.position.set(orbitX, orbitY, orbitZ);
    rimMesh.scale.set(1.08, 0.88, 0.72);
    rimMesh.rotation.y = side * 0.22;
    rimMesh.renderOrder = 1;
    skullGroup.add(rimMesh);

    if (mats.socketMat) {
      const socketMesh = new THREE.Mesh(orbitSocketGeo, mats.socketMat);
      socketMesh.position.set(orbitX, orbitY, orbitZ - spec.skullDepth * 0.07);
      socketMesh.scale.set(1.02, 0.84, 0.55);
      socketMesh.rotation.y = side * 0.22;
      socketMesh.renderOrder = 1;
      skullGroup.add(socketMesh);
    }

    // Symmetrical Zygomatic Arch (cheekbone sweeping back to temporal bone)
    const zygoCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(
        side * spec.skullWidth * 0.52,
        -spec.skullHeight * 0.48,
        spec.skullDepth * 0.62,
      ),
      new THREE.Vector3(
        side * spec.skullWidth * 0.86,
        -spec.skullHeight * 0.5,
        spec.skullDepth * 0.38,
      ),
      new THREE.Vector3(
        side * spec.skullWidth * 0.84,
        -spec.skullHeight * 0.42,
        spec.skullDepth * 0.02,
      ),
    ]);
    const zygoGeo = new THREE.TubeGeometry(
      zygoCurve,
      Math.max(8, Math.floor(preset.jawTubularSegs * 0.5)),
      spec.skullWidth * 0.088,
      preset.jawRadialSegs,
      false,
    );
    const zygoMesh = new THREE.Mesh(zygoGeo, mats.boneMat);
    zygoMesh.renderOrder = 1;
    skullGroup.add(zygoMesh);
  }

  // Nasal Bridge & Piriform Aperture Recess
  const nasalBridgeGeo = new THREE.CapsuleGeometry(
    spec.skullWidth * 0.07,
    spec.skullHeight * 0.22,
    4,
    Math.max(8, preset.jawRadialSegs),
  );
  const nasalBridge = new THREE.Mesh(nasalBridgeGeo, mats.boneMat);
  nasalBridge.position.set(0, -spec.skullHeight * 0.34, spec.skullDepth * 0.83);
  nasalBridge.rotation.x = -0.26;
  nasalBridge.renderOrder = 1;
  skullGroup.add(nasalBridge);

  if (mats.socketMat) {
    const nasalApertureGeo = new THREE.ConeGeometry(
      spec.skullWidth * 0.145,
      spec.skullHeight * 0.28,
      Math.max(8, preset.jawRadialSegs),
    );
    const nasalAperture = new THREE.Mesh(nasalApertureGeo, mats.socketMat);
    nasalAperture.position.set(0, -spec.skullHeight * 0.58, spec.skullDepth * 0.78);
    nasalAperture.scale.set(0.85, 1.0, 0.45);
    nasalAperture.renderOrder = 1;
    skullGroup.add(nasalAperture);
  }

  // 5. Mandible (Lower Jaw: condyles -> rami -> angles -> chin symphysis)
  const jawCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-spec.jawWidth * 1.02, -spec.skullHeight * 0.54, 0.008),
    new THREE.Vector3(-spec.jawWidth * 0.96, -spec.skullHeight * 1.04, 0.016),
    new THREE.Vector3(-spec.jawWidth * 0.62, spec.jawChinYOffset * 0.96, spec.jawDepth * 0.72),
    new THREE.Vector3(0, spec.jawChinYOffset, spec.jawDepth * 1.04),
    new THREE.Vector3(spec.jawWidth * 0.62, spec.jawChinYOffset * 0.96, spec.jawDepth * 0.72),
    new THREE.Vector3(spec.jawWidth * 0.96, -spec.skullHeight * 1.04, 0.016),
    new THREE.Vector3(spec.jawWidth * 1.02, -spec.skullHeight * 0.54, 0.008),
  ]);
  const jawGeo = new THREE.TubeGeometry(
    jawCurve,
    preset.jawTubularSegs,
    spec.skullWidth * (isMale ? 0.132 : 0.116),
    preset.jawRadialSegs,
    false,
  );
  const jawMesh = new THREE.Mesh(jawGeo, mats.boneMat);
  jawMesh.name = 'MandibleJaw';
  jawMesh.renderOrder = 1;
  skullGroup.add(jawMesh);

  // Chin prominence (mental protuberance)
  const chinGeo = new THREE.SphereGeometry(
    spec.skullWidth * (isMale ? 0.195 : 0.162),
    Math.max(10, Math.floor(preset.skullWidthSegs * 0.4)),
    Math.max(8, Math.floor(preset.skullHeightSegs * 0.4)),
  );
  const chinMesh = new THREE.Mesh(chinGeo, mats.boneMat);
  chinMesh.position.set(0, spec.jawChinYOffset - 0.002, spec.jawDepth * 1.02);
  chinMesh.scale.set(isMale ? 1.32 : 1.05, 0.92, 0.72);
  chinMesh.renderOrder = 1;
  skullGroup.add(chinMesh);

  return skullGroup;
}

/**
 * Builds the segmented curved Vertebral Column (Cervical, Thoracic, Lumbar + Sacrum)
 * using InstancedMesh for vertebral bodies, discs, spinous & transverse processes.
 */
function buildSpineGroup(
  preset: SkeletalQualityPreset,
  spec: AxialSexSpec,
  mats: BoneMaterialSet,
): THREE.Group {
  const spineGroup = new THREE.Group();
  spineGroup.name = 'AxialSpine';
  spineGroup.userData.anatomyId = 'spine';

  const totalVertebrae =
    preset.cervicalCount + preset.thoracicCount + preset.lumbarCount;

  interface VertebraSample {
    region: 'lumbar' | 'thoracic' | 'cervical';
    y: number;
    z: number;
    pitch: number;
    bodyRadiusX: number;
    bodyRadiusZ: number;
    bodyHeight: number;
    spinousLen: number;
    spinousAngle: number;
    transverseHalfSpan: number;
  }

  const samples: VertebraSample[] = [];

  // 1. Lumbar vertebrae (bottom -> top)
  const lumbarSpan = spec.thoracicStartY - spec.lumbarStartY;
  for (let i = 0; i < preset.lumbarCount; i += 1) {
    const f = (i + 0.5) / preset.lumbarCount;
    const y = spec.lumbarStartY + f * lumbarSpan;
    const sizeFactor = lerp(1.06, 0.94, f) * spec.vertebraScale;
    samples.push({
      region: 'lumbar',
      y,
      z: sampleSpineZAtY(spec, y),
      pitch: sampleSpinePitchAtY(spec, y),
      bodyRadiusX: 0.0235 * sizeFactor,
      bodyRadiusZ: 0.0185 * sizeFactor,
      bodyHeight: (lumbarSpan / preset.lumbarCount) * 0.66,
      spinousLen: 0.024 * spec.spinousScale,
      spinousAngle: 0.18,
      transverseHalfSpan: 0.032 * sizeFactor,
    });
  }

  // 2. Thoracic vertebrae (bottom -> top)
  const thoracicSpan = spec.cervicalStartY - spec.thoracicStartY;
  for (let i = 0; i < preset.thoracicCount; i += 1) {
    const f = (i + 0.5) / preset.thoracicCount;
    const y = spec.thoracicStartY + f * thoracicSpan;
    const sizeFactor = lerp(0.92, 0.72, f) * spec.vertebraScale;
    samples.push({
      region: 'thoracic',
      y,
      z: sampleSpineZAtY(spec, y),
      pitch: sampleSpinePitchAtY(spec, y),
      bodyRadiusX: 0.021 * sizeFactor,
      bodyRadiusZ: 0.0175 * sizeFactor,
      bodyHeight: (thoracicSpan / preset.thoracicCount) * 0.68,
      spinousLen: 0.027 * spec.spinousScale,
      spinousAngle: 0.52, // classic downward-sloping thoracic spinous processes
      transverseHalfSpan: 0.028 * sizeFactor,
    });
  }

  // 3. Cervical vertebrae (bottom -> top up to occipital base)
  const cervicalSpan = spec.cervicalEndY - spec.cervicalStartY;
  for (let i = 0; i < preset.cervicalCount; i += 1) {
    const f = (i + 0.5) / preset.cervicalCount;
    const y = spec.cervicalStartY + f * cervicalSpan;
    const sizeFactor = lerp(0.68, 0.58, f) * spec.vertebraScale;
    samples.push({
      region: 'cervical',
      y,
      z: sampleSpineZAtY(spec, y),
      pitch: sampleSpinePitchAtY(spec, y),
      bodyRadiusX: 0.0185 * sizeFactor,
      bodyRadiusZ: 0.0155 * sizeFactor,
      bodyHeight: (cervicalSpan / preset.cervicalCount) * 0.66,
      spinousLen: 0.018 * spec.spinousScale * lerp(1.0, 0.65, f),
      spinousAngle: 0.24,
      transverseHalfSpan: 0.022 * sizeFactor,
    });
  }

  // Shared unit primitives for InstancedMesh
  const bodyGeo = new THREE.CylinderGeometry(
    1,
    1.04,
    1,
    preset.vertebraRadialSegs,
    1,
  );
  const discGeo = new THREE.CylinderGeometry(
    0.96,
    0.96,
    1,
    preset.vertebraRadialSegs,
    1,
  );
  const spinousGeo = new THREE.ConeGeometry(
    0.0052,
    1,
    Math.max(5, Math.floor(preset.vertebraRadialSegs * 0.5)),
  );
  // Orient cone tip backward along -Z from origin
  spinousGeo.rotateX(-Math.PI / 2);
  spinousGeo.translate(0, 0, -0.5);

  const transverseGeo = new THREE.CapsuleGeometry(
    0.0042,
    1,
    3,
    Math.max(6, Math.floor(preset.vertebraRadialSegs * 0.5)),
  );
  transverseGeo.rotateZ(Math.PI / 2);

  const bodyInstanced = new THREE.InstancedMesh(
    bodyGeo,
    mats.boneMat,
    totalVertebrae,
  );
  bodyInstanced.name = 'VertebralBodies';
  bodyInstanced.frustumCulled = false;
  bodyInstanced.renderOrder = 1;

  const discCount = Math.max(1, totalVertebrae - 1);
  const discInstanced = new THREE.InstancedMesh(
    discGeo,
    mats.detailMat,
    discCount,
  );
  discInstanced.name = 'IntervertebralDiscs';
  discInstanced.frustumCulled = false;
  discInstanced.renderOrder = 1;

  const spinousInstanced = new THREE.InstancedMesh(
    spinousGeo,
    mats.boneMat,
    totalVertebrae,
  );
  spinousInstanced.name = 'SpinousProcesses';
  spinousInstanced.frustumCulled = false;
  spinousInstanced.renderOrder = 1;

  const transverseInstanced = new THREE.InstancedMesh(
    transverseGeo,
    mats.boneMat,
    totalVertebrae,
  );
  transverseInstanced.name = 'TransverseProcesses';
  transverseInstanced.frustumCulled = false;
  transverseInstanced.renderOrder = 1;

  const dummy = new THREE.Object3D();

  for (let i = 0; i < totalVertebrae; i += 1) {
    const v = samples[i];

    // Vertebral body
    dummy.position.set(0, v.y, v.z);
    dummy.rotation.set(v.pitch, 0, 0);
    dummy.scale.set(v.bodyRadiusX, v.bodyHeight, v.bodyRadiusZ);
    dummy.updateMatrix();
    bodyInstanced.setMatrixAt(i, dummy.matrix);

    // Spinous process projecting posteriorly
    dummy.position.set(0, v.y, v.z - v.bodyRadiusZ * 0.72);
    dummy.rotation.set(v.pitch - v.spinousAngle, 0, 0);
    dummy.scale.set(1, 1, v.spinousLen);
    dummy.updateMatrix();
    spinousInstanced.setMatrixAt(i, dummy.matrix);

    // Transverse process bar spanning left-right
    dummy.position.set(0, v.y + v.bodyHeight * 0.05, v.z - v.bodyRadiusZ * 0.55);
    dummy.rotation.set(v.pitch, 0, 0);
    dummy.scale.set(v.transverseHalfSpan * 2, 1, 1);
    dummy.updateMatrix();
    transverseInstanced.setMatrixAt(i, dummy.matrix);

    // Intervertebral disc halfway to next vertebra
    if (i < totalVertebrae - 1) {
      const next = samples[i + 1];
      const midY = (v.y + next.y) * 0.5;
      const midZ = (v.z + next.z) * 0.5;
      const gap = Math.max(0.003, next.y - v.y - (v.bodyHeight + next.bodyHeight) * 0.5);
      dummy.position.set(0, midY, midZ);
      dummy.rotation.set((v.pitch + next.pitch) * 0.5, 0, 0);
      dummy.scale.set(
        (v.bodyRadiusX + next.bodyRadiusX) * 0.49,
        Math.max(0.0045, gap * 1.15),
        (v.bodyRadiusZ + next.bodyRadiusZ) * 0.49,
      );
      dummy.updateMatrix();
      discInstanced.setMatrixAt(i, dummy.matrix);
    }
  }

  bodyInstanced.instanceMatrix.needsUpdate = true;
  bodyInstanced.computeBoundingSphere();
  discInstanced.instanceMatrix.needsUpdate = true;
  discInstanced.computeBoundingSphere();
  spinousInstanced.instanceMatrix.needsUpdate = true;
  spinousInstanced.computeBoundingSphere();
  transverseInstanced.instanceMatrix.needsUpdate = true;
  transverseInstanced.computeBoundingSphere();

  spineGroup.add(
    bodyInstanced,
    discInstanced,
    spinousInstanced,
    transverseInstanced,
  );

  // 4. Sculpted Sacrum & Coccyx wedge anchoring the base of the lumbar spine
  const sacrumHeight = spec.lumbarStartY - spec.sacrumBottomY;
  const sacrumShape = new THREE.Shape();
  const topHalfW = 0.042 * spec.vertebraScale;
  const midHalfW = 0.028 * spec.vertebraScale;
  const botHalfW = 0.007 * spec.vertebraScale;
  sacrumShape.moveTo(-topHalfW, sacrumHeight);
  sacrumShape.quadraticCurveTo(-topHalfW * 0.92, sacrumHeight * 0.55, -midHalfW, sacrumHeight * 0.34);
  sacrumShape.quadraticCurveTo(-botHalfW * 1.4, sacrumHeight * 0.08, 0, 0);
  sacrumShape.quadraticCurveTo(botHalfW * 1.4, sacrumHeight * 0.08, midHalfW, sacrumHeight * 0.34);
  sacrumShape.quadraticCurveTo(topHalfW * 0.92, sacrumHeight * 0.55, topHalfW, sacrumHeight);
  sacrumShape.closePath();

  const sacrumGeo = new THREE.ExtrudeGeometry(sacrumShape, {
    depth: 0.015 * spec.vertebraScale,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.0035,
    bevelSegments: preset.sternumBevelSegs,
  });
  sacrumGeo.translate(0, 0, -0.0075 * spec.vertebraScale);
  const sacrumMesh = new THREE.Mesh(sacrumGeo, mats.boneMat);
  sacrumMesh.name = 'SacrumCoccyx';
  sacrumMesh.position.set(
    0,
    spec.sacrumBottomY,
    sampleSpineZAtY(spec, spec.lumbarStartY) - 0.008,
  );
  sacrumMesh.rotation.x = 0.16;
  sacrumMesh.renderOrder = 1;
  spineGroup.add(sacrumMesh);

  // 5. Subtle longitudinal vertebral canal axis connecting the column smoothly
  const canalPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 12; i += 1) {
    const y = lerp(spec.lumbarStartY, spec.cervicalEndY, i / 12);
    canalPts.push(new THREE.Vector3(0, y, sampleSpineZAtY(spec, y) - 0.009 * spec.vertebraScale));
  }
  const canalCurve = new THREE.CatmullRomCurve3(canalPts);
  const canalGeo = new THREE.TubeGeometry(
    canalCurve,
    Math.max(16, totalVertebrae),
    0.0055 * spec.vertebraScale,
    Math.max(6, Math.floor(preset.vertebraRadialSegs * 0.5)),
    false,
  );
  const canalMesh = new THREE.Mesh(canalGeo, mats.detailMat);
  canalMesh.name = 'VertebralCanalAxis';
  canalMesh.renderOrder = 1;
  spineGroup.add(canalMesh);

  return spineGroup;
}

/**
 * Builds the symmetrical Ribcage & Sternum (True Ribs, False Ribs, Floating Ribs,
 * Costal Cartilage & 3-part Sternum) wrapped around a mid-thoracic breathing pivot.
 */
function buildRibcageGroup(
  preset: SkeletalQualityPreset,
  spec: AxialSexSpec,
  mats: BoneMaterialSet,
): { ribcageGroup: THREE.Group; ribcageBreathGroup: THREE.Group } {
  const ribcageGroup = new THREE.Group();
  ribcageGroup.name = 'AxialRibcage';
  ribcageGroup.userData.anatomyId = 'ribcage';

  // Pivot around the posterior mid-thoracic spine so breathing expansion hinges naturally
  const pivotY = (spec.ribTopY + spec.ribBottomY) * 0.52;
  const pivotZ = sampleSpineZAtY(spec, pivotY);

  const ribcageBreathGroup = new THREE.Group();
  ribcageBreathGroup.name = 'RibcageBreathPivot';
  ribcageBreathGroup.position.set(0, pivotY, pivotZ);
  ribcageGroup.add(ribcageBreathGroup);

  const toLocal = (x: number, y: number, z: number) =>
    new THREE.Vector3(x, y - pivotY, z - pivotZ);

  // =========================================================================
  // 1. CENTRAL STERNUM (Manubrium + Sternal Body + Xiphoid Process)
  // =========================================================================
  const sternumHeight = spec.sternumTopY - spec.sternumBottomY;
  const manubriumH = sternumHeight * 0.28;
  const bodyH = sternumHeight * 0.58;
  const xiphoidH = sternumHeight * 0.14;
  const sw = spec.sternumWidth;

  // Manubrium (upper shield with suprasternal notch)
  const manubriumShape = new THREE.Shape();
  manubriumShape.moveTo(-sw * 1.15, manubriumH * 0.92);
  manubriumShape.quadraticCurveTo(0, manubriumH * 0.68, sw * 1.15, manubriumH * 0.92);
  manubriumShape.lineTo(sw * 0.72, 0);
  manubriumShape.lineTo(-sw * 0.72, 0);
  manubriumShape.closePath();

  const manubriumGeo = new THREE.ExtrudeGeometry(manubriumShape, {
    depth: 0.0085,
    bevelEnabled: true,
    bevelThickness: 0.0025,
    bevelSize: 0.0022,
    bevelSegments: preset.sternumBevelSegs,
  });
  manubriumGeo.translate(0, 0, -0.00425);
  const manubriumMesh = new THREE.Mesh(manubriumGeo, mats.boneMat);
  manubriumMesh.name = 'SternumManubrium';
  manubriumMesh.position.copy(
    toLocal(0, spec.sternumTopY - manubriumH, lerp(spec.sternumTopZ, spec.sternumMidZ, 0.45)),
  );
  manubriumMesh.rotation.x = -0.32;
  manubriumMesh.renderOrder = 1;
  ribcageBreathGroup.add(manubriumMesh);

  // Sternal Body (Gladiolus)
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-sw * 0.66, bodyH);
  bodyShape.lineTo(sw * 0.66, bodyH);
  bodyShape.quadraticCurveTo(sw * 0.76, bodyH * 0.45, sw * 0.48, 0);
  bodyShape.lineTo(-sw * 0.48, 0);
  bodyShape.quadraticCurveTo(-sw * 0.76, bodyH * 0.45, -sw * 0.66, bodyH);
  bodyShape.closePath();

  const sternalBodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.008,
    bevelEnabled: true,
    bevelThickness: 0.0022,
    bevelSize: 0.002,
    bevelSegments: preset.sternumBevelSegs,
  });
  sternalBodyGeo.translate(0, 0, -0.004);
  const sternalBodyMesh = new THREE.Mesh(sternalBodyGeo, mats.boneMat);
  sternalBodyMesh.name = 'SternumBody';
  sternalBodyMesh.position.copy(
    toLocal(0, spec.sternumTopY - manubriumH - bodyH, spec.sternumMidZ),
  );
  sternalBodyMesh.rotation.x = -0.06;
  sternalBodyMesh.renderOrder = 1;
  ribcageBreathGroup.add(sternalBodyMesh);

  // Xiphoid Process (cartilaginous inferior tip)
  const xiphoidGeo = new THREE.ConeGeometry(
    sw * 0.34,
    xiphoidH * 1.15,
    Math.max(6, preset.ribRadialSegs),
  );
  xiphoidGeo.rotateX(Math.PI);
  xiphoidGeo.scale(1.0, 1.0, 0.48);
  const xiphoidMesh = new THREE.Mesh(xiphoidGeo, mats.detailMat);
  xiphoidMesh.name = 'SternumXiphoid';
  xiphoidMesh.position.copy(
    toLocal(0, spec.sternumBottomY + xiphoidH * 0.45, spec.sternumMidZ - 0.004),
  );
  xiphoidMesh.renderOrder = 1;
  ribcageBreathGroup.add(xiphoidMesh);

  // =========================================================================
  // 2. SYMMETRICAL ARCHED RIB PAIRS + COSTAL CARTILAGES (Merged for Low Draw Calls)
  // =========================================================================
  const ribBoneGeos: THREE.BufferGeometry[] = [];
  const costalGeos: THREE.BufferGeometry[] = [];

  const totalPairs = preset.ribPairs;
  const trueCount = preset.trueRibPairs;
  const falseEnd = trueCount + preset.falseRibPairs;

  // Sternum Z helper along vertical fraction s (0 = top manubrium, 1 = xiphoid)
  const sternumZAt = (s: number): number => {
    if (s < 0.3) {
      return lerp(spec.sternumTopZ, spec.sternumMidZ, s / 0.3);
    }
    return lerp(spec.sternumMidZ, spec.sternumMidZ - 0.004, (s - 0.3) / 0.7);
  };

  for (let i = 0; i < totalPairs; i += 1) {
    // Normalized index from top rib (0) to bottom floating rib (1)
    const t = totalPairs > 1 ? i / (totalPairs - 1) : 0;

    // Posterior attachment directly on the thoracic spine
    const backY = lerp(spec.ribTopY, spec.ribBottomY, Math.pow(t, 0.96));
    const backZ = sampleSpineZAtY(spec, backY);

    // Anatomical barrel-shaped lateral chest envelope (narrow at Rib 1, widest at Ribs 5-7, tapering below)
    const widthEnvelope =
      0.54 + 0.46 * Math.sin(clamp01(0.14 + t * 0.86) * Math.PI * 0.94);
    const halfWidth = spec.ribMaxHalfWidth * widthEnvelope;

    // Anterior chest depth envelope
    const frontEnvelope =
      0.66 + 0.34 * Math.sin(clamp01(0.18 + t * 0.82) * Math.PI * 0.92);
    const frontZ = spec.ribFrontMaxZ * frontEnvelope;

    // Anatomical downward bucket-handle slope from posterior spine to lateral/anterior chest
    const dropY = lerp(0.014, 0.044, t);
    const ribRadius = spec.ribRadius * lerp(0.92, 0.84, t);

    const isTrueRib = i < trueCount;
    const isFalseRib = i >= trueCount && i < falseEnd;

    for (const side of [-1, 1] as const) {
      const startPt = toLocal(side * 0.016 * spec.vertebraScale, backY, backZ - 0.004);
      const postAnglePt = toLocal(
        side * halfWidth * 0.56,
        backY - dropY * 0.22,
        backZ - 0.014,
      );
      const latBackPt = toLocal(
        side * halfWidth * 0.96,
        backY - dropY * 0.56,
        lerp(backZ, frontZ, 0.34),
      );
      const latFrontPt = toLocal(
        side * halfWidth * 0.95,
        backY - dropY * 0.84,
        lerp(backZ, frontZ, 0.72),
      );

      if (isTrueRib) {
        // Osseous rib wraps to anterior costochondral junction
        const costoX = side * halfWidth * 0.56;
        const costoY = backY - dropY * 0.96;
        const costoZ = frontZ * 0.94;
        const costoPt = toLocal(costoX, costoY, costoZ);

        const boneCurve = new THREE.CatmullRomCurve3([
          startPt,
          postAnglePt,
          latBackPt,
          latFrontPt,
          costoPt,
        ]);
        const boneTube = new THREE.TubeGeometry(
          boneCurve,
          preset.ribTubularSegs,
          ribRadius,
          preset.ribRadialSegs,
          false,
        );
        ribBoneGeos.push(boneTube);

        // Costal cartilage sweeps gently upward/medially into sternum lateral border
        const sternalFrac = trueCount > 1 ? i / (trueCount - 1) : 0;
        const sternalY = lerp(
          spec.sternumTopY - manubriumH * 0.35,
          spec.sternumBottomY + xiphoidH * 1.1,
          sternalFrac,
        );
        const sternalZ = sternumZAt(sternalFrac * 0.85);
        const sternalX = side * sw * lerp(0.88, 0.48, sternalFrac);

        const cartMidPt = toLocal(
          lerp(costoX, sternalX, 0.52),
          lerp(costoY, sternalY, 0.45),
          lerp(costoZ, sternalZ, 0.65) + 0.003,
        );
        const sternalPt = toLocal(sternalX, sternalY, sternalZ);

        const cartCurve = new THREE.CatmullRomCurve3([costoPt, cartMidPt, sternalPt]);
        const cartTube = new THREE.TubeGeometry(
          cartCurve,
          Math.max(6, Math.floor(preset.ribTubularSegs * 0.36)),
          ribRadius * 0.92,
          preset.ribRadialSegs,
          false,
        );
        costalGeos.push(cartTube);
      } else if (isFalseRib) {
        // False ribs sweep anteriorly and curve up via costal arch cartilage toward lower sternum
        const falseIndex = i - trueCount;
        const falseFrac =
          preset.falseRibPairs > 1 ? falseIndex / (preset.falseRibPairs - 1) : 0;

        const costoX = side * halfWidth * lerp(0.68, 0.78, falseFrac);
        const costoY = backY - dropY * 0.95;
        const costoZ = frontZ * lerp(0.8, 0.62, falseFrac);
        const costoPt = toLocal(costoX, costoY, costoZ);

        const boneCurve = new THREE.CatmullRomCurve3([
          startPt,
          postAnglePt,
          latBackPt,
          latFrontPt,
          costoPt,
        ]);
        const boneTube = new THREE.TubeGeometry(
          boneCurve,
          preset.ribTubularSegs,
          ribRadius * 0.94,
          preset.ribRadialSegs,
          false,
        );
        ribBoneGeos.push(boneTube);

        // Costal arch cartilage sweeping up to lower sternal margin
        const archEndX = side * lerp(sw * 0.52, halfWidth * 0.42, falseFrac);
        const archEndY = lerp(
          spec.sternumBottomY + xiphoidH * 0.95,
          spec.sternumBottomY - 0.018,
          falseFrac,
        );
        const archEndZ = lerp(spec.sternumMidZ - 0.004, frontZ * 0.82, falseFrac);

        const cartMidPt = toLocal(
          lerp(costoX, archEndX, 0.5),
          lerp(costoY, archEndY, 0.56),
          lerp(costoZ, archEndZ, 0.6),
        );
        const archEndPt = toLocal(archEndX, archEndY, archEndZ);

        const cartCurve = new THREE.CatmullRomCurve3([costoPt, cartMidPt, archEndPt]);
        const cartTube = new THREE.TubeGeometry(
          cartCurve,
          Math.max(6, Math.floor(preset.ribTubularSegs * 0.42)),
          ribRadius * 0.85,
          preset.ribRadialSegs,
          false,
        );
        costalGeos.push(cartTube);
      } else {
        // Floating ribs (11-12): shorter posterior-lateral protective arcs
        const floatIdx = i - falseEnd;
        const floatShrink = floatIdx === 0 ? 0.86 : 0.7;
        const floatLatPt = toLocal(
          side * halfWidth * floatShrink,
          backY - dropY * 0.52,
          lerp(backZ, frontZ, 0.24),
        );
        const floatTipPt = toLocal(
          side * halfWidth * floatShrink * 0.92,
          backY - dropY * 0.78,
          lerp(backZ, frontZ, 0.44),
        );

        const boneCurve = new THREE.CatmullRomCurve3([
          startPt,
          postAnglePt,
          floatLatPt,
          floatTipPt,
        ]);
        const boneTube = new THREE.TubeGeometry(
          boneCurve,
          Math.max(8, Math.floor(preset.ribTubularSegs * 0.65)),
          ribRadius * 0.82,
          preset.ribRadialSegs,
          false,
        );
        ribBoneGeos.push(boneTube);
      }
    }
  }

  // Merge rib tubes & costal cartilage tubes into 2 crisp low-draw-call meshes
  if (ribBoneGeos.length > 0) {
    const mergedRibsGeo = mergeGeometries(ribBoneGeos, false);
    for (const g of ribBoneGeos) g.dispose();
    if (mergedRibsGeo) {
      mergedRibsGeo.computeBoundingBox();
      mergedRibsGeo.computeBoundingSphere();
      const ribsMesh = new THREE.Mesh(mergedRibsGeo, mats.boneMat);
      ribsMesh.name = 'RibsOsseous';
      ribsMesh.renderOrder = 1;
      ribcageBreathGroup.add(ribsMesh);
    }
  }

  if (costalGeos.length > 0) {
    const mergedCostalGeo = mergeGeometries(costalGeos, false);
    for (const g of costalGeos) g.dispose();
    if (mergedCostalGeo) {
      mergedCostalGeo.computeBoundingBox();
      mergedCostalGeo.computeBoundingSphere();
      const costalMesh = new THREE.Mesh(mergedCostalGeo, mats.detailMat);
      costalMesh.name = 'CostalCartilages';
      costalMesh.renderOrder = 1;
      ribcageBreathGroup.add(costalMesh);
    }
  }

  return { ribcageGroup, ribcageBreathGroup };
}

/**
 * Phase 16 — System 2 (Axial Skeleton):
 * Builds the procedural Skull (Cranium & Mandible), segmented S-curved Spine
 * (Cervical, Thoracic, Lumbar + Sacrum), and symmetrical Ribcage + Sternum,
 * aligned cleanly inside the Phase 14 Integumentary translucent body shell.
 */
export function buildSkeletalAxial(
  quality: GraphicsQuality,
  sex: AnatomySex,
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];
  const spec = sex === 'male' ? MALE_AXIAL_SPEC : FEMALE_AXIAL_SPEC;

  const rootGroup = new THREE.Group();
  rootGroup.name = `SkeletalAxial_${sex}`;

  // Align vertical ground offset identically with integumentaryMacro bodyGroup
  const axialBodyGroup = new THREE.Group();
  axialBodyGroup.name = 'AxialSkeletonBody';
  axialBodyGroup.position.y = BODY_GROUND_OFFSET_Y;
  rootGroup.add(axialBodyGroup);

  const skullMats = createBoneMaterialSet(true);
  const spineMats = createBoneMaterialSet(false);
  const ribcageMats = createBoneMaterialSet(false);

  const skullGroup = buildSkullGroup(preset, spec, sex, skullMats);
  const spineGroup = buildSpineGroup(preset, spec, spineMats);
  const { ribcageGroup, ribcageBreathGroup } = buildRibcageGroup(
    preset,
    spec,
    ribcageMats,
  );

  axialBodyGroup.add(skullGroup, spineGroup, ribcageGroup);

  const refs: SkeletalAxialRefs = {
    elapsed: 0,
    visualOsteoporosis: 0,
    visualBoost: 0,
    ribcageBreathGroup,
    materialsByBone: {
      skull: skullMats,
      spine: spineMats,
      ribcage: ribcageMats,
    },
  };
  rootGroup.userData.skeletalAxialRefs = refs;

  return rootGroup;
}

/**
 * Per-frame breathing synchronization, Phase 18 osteoporosis density shading,
 * osteoblast mineralization feedback, & smooth cyan selection emissive glow
 * for the Axial Skeleton module. Completely allocation-free.
 */
export function updateSkeletalAxial(
  group: THREE.Group,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null,
): void {
  const refs = group.userData.skeletalAxialRefs as SkeletalAxialRefs | undefined;
  if (!refs) return;

  refs.elapsed += dt;

  // Synchronized subtle thoracic breathing expansion matching integumentaryMacro (1.45 rad/s)
  const breath = Math.sin(refs.elapsed * 1.45) * 0.01;
  refs.ribcageBreathGroup.scale.set(
    1 + breath * 0.8,
    1 + breath * 0.2,
    1 + breath * 1.25,
  );

  // Phase 18: Smoothly track bone mineral density loss (osteoporosis) & osteoblast boost
  const boneDensity = physiologyEngine.boneDensity;
  const isBoneHealingBoosted = physiologyEngine.isBoneHealingBoosted;
  const targetOsteoporosis =
    boneDensity < 80 ? clamp01((80 - boneDensity) / 35) : 0;
  const targetBoost = isBoneHealingBoosted ? 1 : 0;

  refs.visualOsteoporosis =
    dt > 0
      ? THREE.MathUtils.damp(refs.visualOsteoporosis, targetOsteoporosis, 5.5, dt)
      : targetOsteoporosis;
  refs.visualBoost =
    dt > 0
      ? THREE.MathUtils.damp(refs.visualBoost, targetBoost, 6.0, dt)
      : targetBoost;

  const osteo = refs.visualOsteoporosis;
  const boost = refs.visualBoost;
  const targetBoneBaseOpacity = lerp(0.94, 0.56, osteo);
  const targetDetailBaseOpacity = lerp(0.88, 0.5, osteo);
  const targetBoneRoughness = lerp(0.36, 0.64, osteo);
  const targetBoneClearcoat = lerp(0.36, 0.1, osteo);

  const blend = dt > 0 ? 1 - Math.exp(-8.5 * dt) : 1;
  const wholeSystemSelected =
    selectedAnatomyId === 'skeletal' || selectedAnatomyId === 'osteoporosis';

  const boneKeys = ['skull', 'spine', 'ribcage'] as const;
  for (let i = 0; i < boneKeys.length; i += 1) {
    const boneId = boneKeys[i];
    const matSet = refs.materialsByBone[boneId];
    const isSelected = selectedAnatomyId === boneId;

    const boostEmissiveAdd = boost * (0.14 + pulse * 0.08);
    const osteoEmissiveAdd = osteo * 0.08;

    const targetBoneEmissive = isSelected
      ? 0.58 + pulse * 0.24
      : wholeSystemSelected
        ? 0.22 + pulse * 0.1 + boostEmissiveAdd
        : 0.06 + osteoEmissiveAdd + boostEmissiveAdd;

    const targetDetailEmissive = isSelected
      ? 0.42 + pulse * 0.18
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

    if (matSet.socketMat) {
      const targetSocketEmissive = isSelected ? 0.36 + pulse * 0.14 : 0.14;
      matSet.socketMat.emissiveIntensity =
        dt > 0
          ? THREE.MathUtils.damp(
              matSet.socketMat.emissiveIntensity,
              targetSocketEmissive,
              9.0,
              dt,
            )
          : targetSocketEmissive;
    }
  }
}
