import * as THREE from 'three';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';
import { SCRATCH_COLOR, SCRATCH_VEC3 } from '../memoryUtils';

interface EndocrineMicroQualityPreset {
  sphereSegs: number;
  tubeSegs: number;
  receptorCount: number;
  hormoneVesicleCount: number;
  signalPulseCount: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, EndocrineMicroQualityPreset> = {
  low: {
    sphereSegs: 16,
    tubeSegs: 20,
    receptorCount: 9,
    hormoneVesicleCount: 28,
    signalPulseCount: 18,
  },
  medium: {
    sphereSegs: 24,
    tubeSegs: 30,
    receptorCount: 14,
    hormoneVesicleCount: 44,
    signalPulseCount: 28,
  },
  high: {
    sphereSegs: 32,
    tubeSegs: 40,
    receptorCount: 18,
    hormoneVesicleCount: 62,
    signalPulseCount: 40,
  },
};

const DEFAULT_FOCUS_POS = new THREE.Vector3(0, 1.15, 0);

// Endocrine Secretory Cell, Capillary Channel & Lock-and-Key Receptor Palette
const GLAND_VIOLET = new THREE.Color('#a855f7');
const GLAND_GOLD = new THREE.Color('#f59e0b');
const GLAND_NUCLEUS_AMBER = new THREE.Color('#fbbf24');
const GLAND_EMISSIVE = new THREE.Color('#7e22ce');
const CAPILLARY_ROSE = new THREE.Color('#fb7185');
const CAPILLARY_EMISSIVE = new THREE.Color('#9f1239');
const TARGET_MEMBRANE_INDIGO = new THREE.Color('#1e3a5f');
const TARGET_MEMBRANE_EMISSIVE = new THREE.Color('#0f766e');
const RECEPTOR_TEAL = new THREE.Color('#14b8a6');
const RECEPTOR_ACTIVE_CYAN = new THREE.Color('#2dd4bf');
const HORMONE_AMBER = new THREE.Color('#f59e0b');
const HORMONE_CYAN = new THREE.Color('#22d3ee');
const DEFICIT_DIM_SLATE = new THREE.Color('#475569');
const SELECTION_TINT_WHITE = new THREE.Color('#f8fafc');

// Pre-allocated scratch helpers (strictly zero per-frame GC allocations)
const _dummy = new THREE.Object3D();
const _colorA = new THREE.Color();
const _colorB = new THREE.Color();
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _upAxis = new THREE.Vector3(0, 1, 0);

interface ReceptorDockData {
  x: number;
  y: number;
  z: number;
  normalX: number;
  normalY: number;
  normalZ: number;
  phaseOffset: number;
  baseScale: number;
}

interface HormoneVesicleData {
  targetReceptorIdx: number;
  startY: number;
  startZ: number;
  phase: number;
  speed: number;
  isCyan: boolean;
  baseScale: number;
  arcJitter: number;
}

interface SignalPulseData {
  receptorIdx: number;
  phase: number;
  speed: number;
  spreadY: number;
  spreadZ: number;
  baseScale: number;
}

interface EndocrineMicroRefs {
  elapsed: number;
  visualSurge: number;
  visualDeficit: number;
  microRoot: THREE.Group;
  glandCellGroup: THREE.Group;
  glandNucleusMesh: THREE.Mesh;
  glandShellMat: THREE.MeshPhysicalMaterial;
  glandRimMat: THREE.MeshStandardMaterial;
  glandNucleusMat: THREE.MeshPhysicalMaterial;
  capillaryMat: THREE.MeshPhysicalMaterial;
  capillaryRingMat: THREE.MeshStandardMaterial;
  targetMembraneMat: THREE.MeshPhysicalMaterial;
  receptorStalkInstancedMesh: THREE.InstancedMesh;
  receptorCupInstancedMesh: THREE.InstancedMesh;
  receptorMat: THREE.MeshPhysicalMaterial;
  receptorData: ReceptorDockData[];
  hormoneInstancedMesh: THREE.InstancedMesh;
  hormoneMat: THREE.MeshStandardMaterial;
  hormoneData: HormoneVesicleData[];
  signalPulseInstancedMesh: THREE.InstancedMesh;
  signalPulseMat: THREE.MeshStandardMaterial;
  signalPulseData: SignalPulseData[];
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function stampEndocrineMicroAnatomyId(
  object: THREE.Object3D,
  anatomyId: string,
  renderOrder: number,
): void {
  object.userData = {
    ...object.userData,
    anatomyId,
    systemId: 'endocrine',
  };
  object.traverse((child) => {
    child.userData = {
      ...child.userData,
      anatomyId,
      systemId: 'endocrine',
    };
    if (child instanceof THREE.Mesh) {
      child.renderOrder = renderOrder;
    }
  });
}

/**
 * Procedural Endocrine Secretory Cell & Hormone Receptors Micro Scene (`src/scene/systems/endocrineMicro.ts`):
 * - Secretory Gland Cell & Target Membrane (`userData.anatomyId = 'endocrine_receptor'`):
 *   Translucent violet-gold glandular cell hemisphere (`#a855f7` / `#f59e0b`) facing a curving
 *   translucent target cell membrane studded with glowing teal lock-and-key receptor docks (`#14b8a6`),
 *   separated by a narrow interstitial capillary channel.
 * - Hormone Vesicles & Signaling Pulses (`InstancedMesh`):
 *   Glowing amber/cyan hormone molecules budding from the secretory cell and docking onto target
 *   receptors — accelerating and brightening visibly during adrenaline surge, insulin release, or
 *   high blood glucose, and dimming during hormone deficit or `isDeceased`.
 */
export function buildEndocrineMicro(
  quality: GraphicsQuality,
  sex: AnatomySex = 'male',
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];

  const rootGroup = new THREE.Group();
  rootGroup.name = `EndocrineMicro_${sex}`;
  rootGroup.position.copy(DEFAULT_FOCUS_POS);
  rootGroup.userData = {
    systemId: 'endocrine',
    anatomyId: 'endocrine_receptor',
  };

  const microRoot = new THREE.Group();
  microRoot.name = 'EndocrineReceptorHeroRoot';
  microRoot.rotation.set(0.14, -0.18, 0.03);
  microRoot.userData = {
    isDynamic: true,
    systemId: 'endocrine',
    anatomyId: 'endocrine_receptor',
  };
  rootGroup.add(microRoot);

  // =========================================================================
  // 1. SECRETORY GLAND CELL HEMISPHERE (#a855f7 / #f59e0b)
  // =========================================================================
  const glandCellGroup = new THREE.Group();
  glandCellGroup.name = 'SecretoryGlandCellGroup';
  glandCellGroup.position.set(-0.068, 0, 0);
  microRoot.add(glandCellGroup);

  const glandShellMat = new THREE.MeshPhysicalMaterial({
    color: GLAND_VIOLET.clone(),
    emissive: GLAND_EMISSIVE.clone(),
    emissiveIntensity: 0.48,
    roughness: 0.2,
    metalness: 0.05,
    clearcoat: 0.8,
    clearcoatRoughness: 0.16,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  glandShellMat.userData = { lodBaseOpacity: 0.38, lodSolidDepthWrite: false };

  // Translucent glandular cell dome opening toward the capillary on +X
  const glandRadius = 0.058;
  const glandDomeGeo = new THREE.SphereGeometry(
    glandRadius,
    preset.sphereSegs,
    preset.sphereSegs,
    Math.PI * 0.5,
    Math.PI,
    0,
    Math.PI,
  );
  // Orient dome so curved cell body sits on -X and secretory face opens toward +X
  glandDomeGeo.rotateY(Math.PI);
  const glandDomeMesh = new THREE.Mesh(glandDomeGeo, glandShellMat);
  glandDomeMesh.name = 'SecretoryCellDome';
  glandCellGroup.add(glandDomeMesh);

  // Apical secretory membrane rim facing the interstitial capillary
  const glandRimMat = new THREE.MeshStandardMaterial({
    color: GLAND_GOLD.clone(),
    emissive: GLAND_GOLD.clone(),
    emissiveIntensity: 0.95,
    roughness: 0.22,
    metalness: 0.1,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  glandRimMat.userData = { lodBaseOpacity: 0.72, lodSolidDepthWrite: false };

  const glandRimGeo = new THREE.TorusGeometry(
    glandRadius * 0.96,
    0.0024,
    8,
    preset.tubeSegs,
  );
  glandRimGeo.rotateY(Math.PI / 2);
  const glandRimMesh = new THREE.Mesh(glandRimGeo, glandRimMat);
  glandCellGroup.add(glandRimMesh);

  // Glowing golden-violet cell nucleus & Golgi apparatus inside the secretory cell
  const glandNucleusMat = new THREE.MeshPhysicalMaterial({
    color: GLAND_NUCLEUS_AMBER.clone(),
    emissive: GLAND_GOLD.clone(),
    emissiveIntensity: 1.15,
    roughness: 0.18,
    metalness: 0.08,
    clearcoat: 0.88,
    transparent: true,
    opacity: 0.88,
    depthWrite: true,
  });
  glandNucleusMat.userData = { lodBaseOpacity: 0.88, lodSolidDepthWrite: true };

  const glandNucleusGeo = new THREE.SphereGeometry(
    0.022,
    preset.sphereSegs,
    preset.sphereSegs,
  );
  glandNucleusGeo.scale(0.88, 1.05, 0.96);
  const glandNucleusMesh = new THREE.Mesh(glandNucleusGeo, glandNucleusMat);
  glandNucleusMesh.position.set(-0.022, 0.002, 0);
  glandNucleusMesh.name = 'SecretoryCellNucleus';
  glandCellGroup.add(glandNucleusMesh);

  // Curved Golgi cisterna ribbon arcing beside the nucleus toward the apical face
  const golgiCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.008, -0.02, -0.012),
    new THREE.Vector3(0.001, -0.006, 0.006),
    new THREE.Vector3(0.002, 0.01, 0.01),
    new THREE.Vector3(-0.009, 0.022, -0.006),
  ]);
  const golgiGeo = new THREE.TubeGeometry(
    golgiCurve,
    preset.tubeSegs,
    0.0028,
    8,
    false,
  );
  const golgiMesh = new THREE.Mesh(golgiGeo, glandRimMat);
  golgiMesh.name = 'SecretoryGolgiRibbon';
  glandCellGroup.add(golgiMesh);

  stampEndocrineMicroAnatomyId(glandCellGroup, 'endocrine_receptor', 3);

  // =========================================================================
  // 2. NARROW INTERSTITIAL CAPILLARY CHANNEL (Center x = -0.012 .. +0.012)
  // =========================================================================
  const capillaryGroup = new THREE.Group();
  capillaryGroup.name = 'InterstitialCapillaryChannel';
  microRoot.add(capillaryGroup);

  const capillaryMat = new THREE.MeshPhysicalMaterial({
    color: CAPILLARY_ROSE.clone(),
    emissive: CAPILLARY_EMISSIVE.clone(),
    emissiveIntensity: 0.32,
    roughness: 0.24,
    metalness: 0.02,
    clearcoat: 0.65,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  capillaryMat.userData = { lodBaseOpacity: 0.2, lodSolidDepthWrite: false };

  // Open cutaway capillary channel running vertically along Y between secretory and target cells
  const capillaryGeo = new THREE.CylinderGeometry(
    0.022,
    0.022,
    0.142,
    preset.tubeSegs,
    1,
    true,
    0.45 * Math.PI,
    1.1 * Math.PI,
  );
  const capillaryMesh = new THREE.Mesh(capillaryGeo, capillaryMat);
  capillaryMesh.name = 'FenestratedCapillaryWall';
  capillaryGroup.add(capillaryMesh);

  const capillaryRingMat = new THREE.MeshStandardMaterial({
    color: CAPILLARY_ROSE.clone(),
    emissive: CAPILLARY_ROSE.clone(),
    emissiveIntensity: 0.65,
    roughness: 0.25,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  capillaryRingMat.userData = {
    lodBaseOpacity: 0.45,
    lodSolidDepthWrite: false,
  };

  const ringOffsetsY = [-0.055, -0.018, 0.018, 0.055];
  for (let i = 0; i < ringOffsetsY.length; i += 1) {
    const ringGeo = new THREE.TorusGeometry(
      0.0225,
      0.0012,
      6,
      preset.tubeSegs,
    );
    ringGeo.rotateX(Math.PI / 2);
    const ringMesh = new THREE.Mesh(ringGeo, capillaryRingMat);
    ringMesh.position.y = ringOffsetsY[i];
    capillaryGroup.add(ringMesh);
  }

  stampEndocrineMicroAnatomyId(capillaryGroup, 'endocrine_receptor', 2);

  // =========================================================================
  // 3. CURVING TARGET CELL MEMBRANE & TEAL LOCK-AND-KEY RECEPTOR DOCKS (#14b8a6)
  // =========================================================================
  const targetCellGroup = new THREE.Group();
  targetCellGroup.name = 'TargetCellMembraneGroup';
  microRoot.add(targetCellGroup);

  const targetMembraneMat = new THREE.MeshPhysicalMaterial({
    color: TARGET_MEMBRANE_INDIGO.clone(),
    emissive: TARGET_MEMBRANE_EMISSIVE.clone(),
    emissiveIntensity: 0.42,
    roughness: 0.22,
    metalness: 0.06,
    clearcoat: 0.78,
    clearcoatRoughness: 0.18,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  targetMembraneMat.userData = {
    lodBaseOpacity: 0.34,
    lodSolidDepthWrite: false,
  };

  // Curving translucent target cell membrane centered at x = +0.112 with radius 0.072,
  // exposing its concave/convex receptor-studded bilayer facing x = +0.04
  const targetMembraneRadius = 0.074;
  const targetCenterX = 0.112;
  const targetShellGeo = new THREE.SphereGeometry(
    targetMembraneRadius,
    preset.sphereSegs,
    preset.sphereSegs,
    Math.PI * 0.55,
    Math.PI * 0.9,
    Math.PI * 0.18,
    Math.PI * 0.64,
  );
  const targetShellMesh = new THREE.Mesh(targetShellGeo, targetMembraneMat);
  targetShellMesh.position.set(targetCenterX, 0, 0);
  targetShellMesh.name = 'TargetCellPlasmaMembrane';
  targetCellGroup.add(targetShellMesh);

  // Subtle inner lipid-bilayer accent arc
  const innerBilayerGeo = new THREE.SphereGeometry(
    targetMembraneRadius * 0.94,
    preset.sphereSegs,
    preset.sphereSegs,
    Math.PI * 0.58,
    Math.PI * 0.84,
    Math.PI * 0.22,
    Math.PI * 0.56,
  );
  const innerBilayerMesh = new THREE.Mesh(innerBilayerGeo, targetMembraneMat);
  innerBilayerMesh.position.set(targetCenterX, 0, 0);
  targetCellGroup.add(innerBilayerMesh);

  stampEndocrineMicroAnatomyId(targetCellGroup, 'endocrine_receptor', 2);

  // Glowing Teal Lock-and-Key Receptor Docks (`InstancedMesh` stalks + cupped docks)
  const receptorMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: RECEPTOR_TEAL.clone(),
    emissiveIntensity: 1.25,
    roughness: 0.18,
    metalness: 0.1,
    clearcoat: 0.85,
    transparent: true,
    opacity: 0.95,
    depthWrite: true,
  });
  receptorMat.userData = { lodBaseOpacity: 0.95, lodSolidDepthWrite: true };

  const stalkGeo = new THREE.CylinderGeometry(
    0.002,
    0.0026,
    0.011,
    8,
    1,
  );
  const cupGeo = new THREE.TorusGeometry(0.0042, 0.0016, 8, 16, Math.PI * 1.35);
  // Orient torus arc so its opening points along +Y (docking normal)
  cupGeo.rotateZ(-Math.PI * 0.175);

  const receptorStalkInstancedMesh = new THREE.InstancedMesh(
    stalkGeo,
    receptorMat,
    preset.receptorCount,
  );
  receptorStalkInstancedMesh.name = 'HormoneReceptorStalksMesh';
  receptorStalkInstancedMesh.userData = {
    anatomyId: 'endocrine_receptor',
    systemId: 'endocrine',
    isDynamic: true,
  };
  receptorStalkInstancedMesh.frustumCulled = false;
  receptorStalkInstancedMesh.renderOrder = 5;

  const receptorCupInstancedMesh = new THREE.InstancedMesh(
    cupGeo,
    receptorMat,
    preset.receptorCount,
  );
  receptorCupInstancedMesh.name = 'HormoneReceptorCupsMesh';
  receptorCupInstancedMesh.userData = {
    anatomyId: 'endocrine_receptor',
    systemId: 'endocrine',
    isDynamic: true,
  };
  receptorCupInstancedMesh.frustumCulled = false;
  receptorCupInstancedMesh.renderOrder = 5;

  const receptorData: ReceptorDockData[] = [];
  for (let i = 0; i < preset.receptorCount; i += 1) {
    // Distribute receptors in an organic grid across the front-facing patch of the target membrane
    const row = Math.floor(i / 4);
    const totalRows = Math.ceil(preset.receptorCount / 4);
    const vFrac = totalRows <= 1 ? 0.5 : row / (totalRows - 1);
    const phi = lerp(Math.PI * 0.28, Math.PI * 0.72, vFrac);

    const col = i % 4;
    const uFrac = (col + (row % 2) * 0.35) / 3.5;
    // SphereGeometry azimuth theta = PI corresponds to -X (facing secretory cell)
    const theta = lerp(Math.PI * 0.74, Math.PI * 1.24, clamp01(uFrac));

    // Outward normal from target sphere center pointing toward the capillary (-X)
    const nx = -Math.sin(phi) * Math.sin(theta);
    const ny = Math.cos(phi);
    const nz = -Math.sin(phi) * Math.cos(theta);
    // Ensure normal faces -X cleanly
    const dirVec = _vecA.set(-Math.abs(nx), ny, nz).normalize();

    const rx = targetCenterX + dirVec.x * targetMembraneRadius;
    const ry = dirVec.y * targetMembraneRadius;
    const rz = dirVec.z * targetMembraneRadius;
    const baseScale = 0.88 + ((i * 19) % 100) / 350;

    receptorData.push({
      x: rx,
      y: ry,
      z: rz,
      normalX: dirVec.x,
      normalY: dirVec.y,
      normalZ: dirVec.z,
      phaseOffset: (i * 0.73) % (Math.PI * 2),
      baseScale,
    });

    _quat.setFromUnitVectors(_upAxis, dirVec);
    _dummy.position.set(
      rx + dirVec.x * 0.004,
      ry + dirVec.y * 0.004,
      rz + dirVec.z * 0.004,
    );
    _dummy.quaternion.copy(_quat);
    _dummy.scale.setScalar(baseScale);
    _dummy.updateMatrix();
    receptorStalkInstancedMesh.setMatrixAt(i, _dummy.matrix);

    _dummy.position.set(
      rx + dirVec.x * 0.0105,
      ry + dirVec.y * 0.0105,
      rz + dirVec.z * 0.0105,
    );
    _dummy.quaternion.copy(_quat);
    _dummy.scale.setScalar(baseScale);
    _dummy.updateMatrix();
    receptorCupInstancedMesh.setMatrixAt(i, _dummy.matrix);

    SCRATCH_COLOR.copy(RECEPTOR_TEAL).lerp(
      RECEPTOR_ACTIVE_CYAN,
      (i % 3) * 0.25,
    );
    receptorStalkInstancedMesh.setColorAt(i, SCRATCH_COLOR);
    receptorCupInstancedMesh.setColorAt(i, SCRATCH_COLOR);
  }
  receptorStalkInstancedMesh.instanceMatrix.needsUpdate = true;
  receptorCupInstancedMesh.instanceMatrix.needsUpdate = true;
  if (receptorStalkInstancedMesh.instanceColor) {
    receptorStalkInstancedMesh.instanceColor.needsUpdate = true;
  }
  if (receptorCupInstancedMesh.instanceColor) {
    receptorCupInstancedMesh.instanceColor.needsUpdate = true;
  }
  receptorStalkInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0.04, 0, 0),
    0.15,
  );
  receptorCupInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0.04, 0, 0),
    0.15,
  );
  microRoot.add(receptorStalkInstancedMesh);
  microRoot.add(receptorCupInstancedMesh);

  // =========================================================================
  // 4. HORMONE VESICLES & SIGNALING PULSES (`InstancedMesh`)
  // =========================================================================
  const hormoneGeo = new THREE.SphereGeometry(
    0.0029,
    Math.max(8, Math.floor(preset.sphereSegs * 0.5)),
    Math.max(8, Math.floor(preset.sphereSegs * 0.5)),
  );
  const hormoneMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: HORMONE_AMBER.clone(),
    emissiveIntensity: 1.75,
    roughness: 0.14,
    metalness: 0.05,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
  });
  hormoneMat.userData = { lodBaseOpacity: 0.96, lodSolidDepthWrite: false };

  const hormoneInstancedMesh = new THREE.InstancedMesh(
    hormoneGeo,
    hormoneMat,
    preset.hormoneVesicleCount,
  );
  hormoneInstancedMesh.name = 'EndocrineHormoneVesiclesMesh';
  hormoneInstancedMesh.userData = {
    anatomyId: 'endocrine_receptor',
    systemId: 'endocrine',
    isDynamic: true,
  };
  hormoneInstancedMesh.frustumCulled = false;
  hormoneInstancedMesh.renderOrder = 6;

  const hormoneData: HormoneVesicleData[] = [];
  for (let i = 0; i < preset.hormoneVesicleCount; i += 1) {
    const targetReceptorIdx = i % receptorData.length;
    const startY = lerp(-0.036, 0.036, ((i * 37) % 100) / 100);
    const startZ = lerp(-0.028, 0.028, ((i * 53) % 100) / 100);
    const isCyan = i % 3 === 0;
    const baseScale = 0.78 + (((i * 23) % 100) / 100) * 0.4;

    hormoneData.push({
      targetReceptorIdx,
      startY,
      startZ,
      phase: (i / preset.hormoneVesicleCount) % 1,
      speed: 0.34 + (((i * 29) % 100) / 100) * 0.24,
      isCyan,
      baseScale,
      arcJitter: ((((i * 17) % 100) / 100) - 0.5) * 0.016,
    });

    SCRATCH_COLOR.copy(isCyan ? HORMONE_CYAN : HORMONE_AMBER);
    hormoneInstancedMesh.setColorAt(i, SCRATCH_COLOR);

    _dummy.position.set(-0.05, startY, startZ);
    _dummy.scale.setScalar(baseScale);
    _dummy.updateMatrix();
    hormoneInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  hormoneInstancedMesh.instanceMatrix.needsUpdate = true;
  if (hormoneInstancedMesh.instanceColor) {
    hormoneInstancedMesh.instanceColor.needsUpdate = true;
  }
  hormoneInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.18,
  );
  microRoot.add(hormoneInstancedMesh);

  // Intracellular Second-Messenger Signaling Pulses radiating inward into the target cell
  const signalGeo = new THREE.OctahedronGeometry(0.0022, 0);
  const signalPulseMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: RECEPTOR_ACTIVE_CYAN.clone(),
    emissiveIntensity: 1.85,
    roughness: 0.14,
    metalness: 0.06,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  signalPulseMat.userData = { lodBaseOpacity: 0.92, lodSolidDepthWrite: false };

  const signalPulseInstancedMesh = new THREE.InstancedMesh(
    signalGeo,
    signalPulseMat,
    preset.signalPulseCount,
  );
  signalPulseInstancedMesh.name = 'TargetCellSignalingPulsesMesh';
  signalPulseInstancedMesh.userData = {
    anatomyId: 'endocrine_receptor',
    systemId: 'endocrine',
    isDynamic: true,
  };
  signalPulseInstancedMesh.frustumCulled = false;
  signalPulseInstancedMesh.renderOrder = 7;

  const signalPulseData: SignalPulseData[] = [];
  for (let i = 0; i < preset.signalPulseCount; i += 1) {
    const receptorIdx = i % receptorData.length;
    signalPulseData.push({
      receptorIdx,
      phase: (i / preset.signalPulseCount) % 1,
      speed: 0.55 + (((i * 31) % 100) / 100) * 0.35,
      spreadY: ((((i * 41) % 100) / 100) - 0.5) * 0.022,
      spreadZ: ((((i * 59) % 100) / 100) - 0.5) * 0.022,
      baseScale: 0.75 + (((i * 13) % 100) / 100) * 0.42,
    });

    SCRATCH_COLOR.copy(
      i % 2 === 0 ? RECEPTOR_ACTIVE_CYAN : HORMONE_AMBER,
    );
    signalPulseInstancedMesh.setColorAt(i, SCRATCH_COLOR);

    _dummy.position.set(0.06, 0, 0);
    _dummy.scale.setScalar(0.5);
    _dummy.updateMatrix();
    signalPulseInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  signalPulseInstancedMesh.instanceMatrix.needsUpdate = true;
  if (signalPulseInstancedMesh.instanceColor) {
    signalPulseInstancedMesh.instanceColor.needsUpdate = true;
  }
  signalPulseInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0.08, 0, 0),
    0.16,
  );
  microRoot.add(signalPulseInstancedMesh);

  const refs: EndocrineMicroRefs = {
    elapsed: 0,
    visualSurge: 0.2,
    visualDeficit: 0,
    microRoot,
    glandCellGroup,
    glandNucleusMesh,
    glandShellMat,
    glandRimMat,
    glandNucleusMat,
    capillaryMat,
    capillaryRingMat,
    targetMembraneMat,
    receptorStalkInstancedMesh,
    receptorCupInstancedMesh,
    receptorMat,
    receptorData,
    hormoneInstancedMesh,
    hormoneMat,
    hormoneData,
    signalPulseInstancedMesh,
    signalPulseMat,
    signalPulseData,
  };

  rootGroup.userData.endocrineMicroRefs = refs;
  updateEndocrineMicro(rootGroup, 0, 0, null);

  return rootGroup;
}

/**
 * Per-frame update for Endocrine Secretory Cell & Hormone Receptors Micro Scene
 * (strictly zero per-frame GC allocations):
 * - Hormone vesicles bud from the violet-gold secretory gland cell, cross the interstitial
 *   capillary channel, and dock onto teal lock-and-key receptors on the target cell membrane.
 * - Accelerates and brightens visibly during adrenaline surge, insulin release, or high blood glucose,
 *   and dims during hormone deficit or `isDeceased`.
 */
export function updateEndocrineMicro(
  group: THREE.Group,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null = null,
): void {
  const refs = group.userData.endocrineMicroRefs as EndocrineMicroRefs | undefined;
  if (!refs) return;

  const safeDt = dt > 0 ? Math.min(dt, 0.1) : 0;

  const isDeadOrArrest =
    physiologyEngine.isDeceased ||
    physiologyEngine.ecgRhythm === 'arrest' ||
    physiologyEngine.status === 'arrest' ||
    physiologyEngine.bpm <= 0;

  const effectivePulse = isDeadOrArrest ? 0 : pulse;

  const adrNorm = clamp01((physiologyEngine.adrenalineLevel - 15) / 70);
  const insulinNorm = clamp01((physiologyEngine.insulinLevel - 30) / 55);
  const glucoseNorm = clamp01((physiologyEngine.bloodGlucose - 105) / 110);
  const thyroidNorm = clamp01((physiologyEngine.thyroidLevel - 50) / 38);

  const targetSurge = isDeadOrArrest
    ? 0
    : clamp01(Math.max(adrNorm, insulinNorm, glucoseNorm, thyroidNorm * 0.85));

  const isSexHormoneDeficit =
    physiologyEngine.sex === 'male'
      ? physiologyEngine.testosteroneLevel < 50
      : physiologyEngine.estrogenLevel < 42 &&
        physiologyEngine.progesteroneLevel < 26;
  const isThyroidDeficit = physiologyEngine.thyroidLevel < 35;
  const isEnergyDeficit = physiologyEngine.cellularEnergy < 45;

  const targetDeficit = isDeadOrArrest
    ? 1.0
    : clamp01(
        Math.max(
          isSexHormoneDeficit ? 0.82 : 0,
          isThyroidDeficit ? (35 - physiologyEngine.thyroidLevel) / 25 : 0,
          isEnergyDeficit ? (45 - physiologyEngine.cellularEnergy) / 35 : 0,
        ),
      );

  if (safeDt > 0) {
    refs.visualSurge = THREE.MathUtils.damp(
      refs.visualSurge,
      targetSurge,
      4.5,
      safeDt,
    );
    refs.visualDeficit = THREE.MathUtils.damp(
      refs.visualDeficit,
      targetDeficit,
      4.2,
      safeDt,
    );
  } else {
    refs.visualSurge = targetSurge;
    refs.visualDeficit = targetDeficit;
  }

  const surge = refs.visualSurge;
  const deficit = refs.visualDeficit;

  if (!isDeadOrArrest) {
    refs.elapsed += safeDt;
  }

  refs.microRoot.position.set(
    0,
    Math.sin(refs.elapsed * 0.85) * 0.002,
    0,
  );
  refs.microRoot.rotation.y = -0.18 + Math.sin(refs.elapsed * 0.25) * 0.05;

  const isSelected =
    selectedAnatomyId === 'endocrine_receptor' ||
    selectedAnatomyId === 'endocrine' ||
    selectedAnatomyId === 'pituitary' ||
    selectedAnatomyId === 'thyroid' ||
    selectedAnatomyId === 'adrenal_glands' ||
    selectedAnatomyId === 'pancreas' ||
    selectedAnatomyId === 'adrenaline_hormone' ||
    selectedAnatomyId === 'insulin_hormone' ||
    selectedAnatomyId === 'thyroid_hormone';

  const vitalityMult = isDeadOrArrest ? 0.14 : lerp(1.0, 0.34, deficit);
  const surgeBoost = 1.0 + surge * 0.85;

  // =========================================================================
  // 1. SECRETORY GLAND CELL & CAPILLARY CHANNEL
  // =========================================================================
  const glandPulse =
    1.0 +
    (isDeadOrArrest
      ? 0
      : effectivePulse * 0.03 +
        surge * 0.045 * (0.5 + 0.5 * Math.sin(refs.elapsed * 4.0)));
  refs.glandCellGroup.scale.setScalar(glandPulse);
  refs.glandNucleusMesh.scale.setScalar(
    1.0 + (isDeadOrArrest ? 0 : surge * 0.08 * Math.sin(refs.elapsed * 3.2)),
  );

  _colorA.copy(GLAND_VIOLET).lerp(GLAND_GOLD, surge * 0.35);
  if (isSelected) {
    _colorA.lerp(SELECTION_TINT_WHITE, 0.2);
  }
  if (deficit > 0.15) {
    _colorA.lerp(DEFICIT_DIM_SLATE, deficit * 0.52);
  }
  refs.glandShellMat.color.copy(_colorA);
  refs.glandShellMat.emissiveIntensity =
    (0.45 + surge * 0.52 + effectivePulse * 0.15) * vitalityMult;

  refs.glandRimMat.emissiveIntensity =
    (0.85 + surge * 0.68) * vitalityMult;
  refs.glandNucleusMat.emissiveIntensity =
    (1.0 + surge * 0.72 + (isSelected ? 0.25 : 0)) * vitalityMult;

  refs.capillaryMat.emissiveIntensity =
    (0.28 + effectivePulse * 0.32 + surge * 0.25) * vitalityMult;
  refs.capillaryRingMat.emissiveIntensity =
    (0.55 + effectivePulse * 0.38 + surge * 0.3) * vitalityMult;

  refs.targetMembraneMat.emissiveIntensity =
    (0.38 + surge * 0.45 + (isSelected ? 0.2 : 0)) * vitalityMult;

  // =========================================================================
  // 2. TEAL LOCK-AND-KEY RECEPTOR DOCKS (#14b8a6)
  // =========================================================================
  refs.receptorMat.emissive
    .copy(RECEPTOR_TEAL)
    .lerp(RECEPTOR_ACTIVE_CYAN, surge * 0.65);
  refs.receptorMat.emissiveIntensity =
    (1.05 + surge * 0.95 + effectivePulse * 0.2) * vitalityMult;

  for (let i = 0; i < refs.receptorData.length; i += 1) {
    const rec = refs.receptorData[i];
    const dockWave = isDeadOrArrest
      ? 0
      : 0.5 +
        0.5 * Math.sin(refs.elapsed * (3.0 + surge * 4.5) + rec.phaseOffset);
    const rScale = rec.baseScale * (1.0 + dockWave * (0.08 + surge * 0.14));

    _vecA.set(rec.normalX, rec.normalY, rec.normalZ);
    _quat.setFromUnitVectors(_upAxis, _vecA);

    _dummy.position.set(
      rec.x + rec.normalX * 0.004,
      rec.y + rec.normalY * 0.004,
      rec.z + rec.normalZ * 0.004,
    );
    _dummy.quaternion.copy(_quat);
    _dummy.scale.setScalar(rScale);
    _dummy.updateMatrix();
    refs.receptorStalkInstancedMesh.setMatrixAt(i, _dummy.matrix);

    _dummy.position.set(
      rec.x + rec.normalX * 0.0105,
      rec.y + rec.normalY * 0.0105,
      rec.z + rec.normalZ * 0.0105,
    );
    _dummy.quaternion.copy(_quat);
    _dummy.scale.setScalar(rScale * (1.0 + dockWave * 0.08));
    _dummy.updateMatrix();
    refs.receptorCupInstancedMesh.setMatrixAt(i, _dummy.matrix);

    SCRATCH_COLOR.copy(RECEPTOR_TEAL).lerp(
      RECEPTOR_ACTIVE_CYAN,
      dockWave * (0.4 + surge * 0.55),
    );
    if (deficit > 0.2) {
      SCRATCH_COLOR.lerp(DEFICIT_DIM_SLATE, deficit * 0.45);
    }
    refs.receptorCupInstancedMesh.setColorAt(i, SCRATCH_COLOR);
  }
  refs.receptorStalkInstancedMesh.instanceMatrix.needsUpdate = true;
  refs.receptorCupInstancedMesh.instanceMatrix.needsUpdate = true;
  if (refs.receptorCupInstancedMesh.instanceColor) {
    refs.receptorCupInstancedMesh.instanceColor.needsUpdate = true;
  }

  // =========================================================================
  // 3. HORMONE VESICLES BUDDING & DOCKING ONTO TARGET RECEPTORS (`InstancedMesh`)
  // =========================================================================
  const vesicleSpeedMult = isDeadOrArrest
    ? 0
    : (0.62 + surge * 1.45 + effectivePulse * 0.2) * lerp(1.0, 0.25, deficit);

  _colorB.copy(HORMONE_AMBER).lerp(HORMONE_CYAN, insulinNorm * 0.45);
  refs.hormoneMat.emissive.copy(_colorB);
  refs.hormoneMat.emissiveIntensity = isDeadOrArrest
    ? 0.14
    : (1.25 + surge * 1.15) * vitalityMult;

  for (let i = 0; i < refs.hormoneData.length; i += 1) {
    const hv = refs.hormoneData[i];
    hv.phase = (hv.phase + safeDt * hv.speed * vesicleSpeedMult) % 1;

    const rec = refs.receptorData[hv.targetReceptorIdx];
    const dockX = rec.x + rec.normalX * 0.011;
    const dockY = rec.y + rec.normalY * 0.011;
    const dockZ = rec.z + rec.normalZ * 0.011;

    // Smooth curve: 0 -> bud inside secretory cell (-0.068), 0.35 -> enter capillary, 1.0 -> dock into teal receptor
    const startX = -0.056;
    const t = hv.phase;
    const smoothT = t * t * (3 - 2 * t);

    const x = lerp(startX, dockX, smoothT);
    const y =
      lerp(hv.startY, dockY, smoothT) +
      Math.sin(t * Math.PI) * hv.arcJitter;
    const z =
      lerp(hv.startZ, dockZ, smoothT) +
      Math.sin(t * Math.PI * 2 + i) * 0.003;

    // Slight docking dwell pulse as vesicle locks into receptor cup at t > 0.85
    const envelope = Math.sin(t * Math.PI);
    const dockPop = t > 0.84 ? 1.0 + Math.sin(((t - 0.84) / 0.16) * Math.PI) * 0.35 : 1.0;
    const scale = isDeadOrArrest
      ? hv.baseScale * 0.32
      : hv.baseScale * Math.max(0.28, envelope * 1.15) * dockPop * (0.8 + surge * 0.35);

    _dummy.position.set(x, y, z);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.setScalar(scale);
    _dummy.updateMatrix();
    refs.hormoneInstancedMesh.setMatrixAt(i, _dummy.matrix);

    SCRATCH_COLOR.copy(hv.isCyan ? HORMONE_CYAN : HORMONE_AMBER);
    if (adrNorm > 0.35 && !hv.isCyan) {
      SCRATCH_COLOR.lerp(SELECTION_TINT_WHITE, adrNorm * 0.35);
    }
    if (deficit > 0.2) {
      SCRATCH_COLOR.lerp(DEFICIT_DIM_SLATE, deficit * 0.55);
    }
    refs.hormoneInstancedMesh.setColorAt(i, SCRATCH_COLOR);
  }
  refs.hormoneInstancedMesh.instanceMatrix.needsUpdate = true;
  if (refs.hormoneInstancedMesh.instanceColor) {
    refs.hormoneInstancedMesh.instanceColor.needsUpdate = true;
  }

  // =========================================================================
  // 4. INTRACELLULAR SECOND-MESSENGER SIGNALING PULSES (`InstancedMesh`)
  // =========================================================================
  refs.signalPulseMat.emissiveIntensity = isDeadOrArrest
    ? 0.1
    : (1.1 + surge * 1.35) * vitalityMult;

  const signalSpeedMult = isDeadOrArrest
    ? 0
    : (0.75 + surge * 1.5) * lerp(1.0, 0.25, deficit);

  for (let i = 0; i < refs.signalPulseData.length; i += 1) {
    const sp = refs.signalPulseData[i];
    sp.phase = (sp.phase + safeDt * sp.speed * signalSpeedMult) % 1;

    const rec = refs.receptorData[sp.receptorIdx];
    const inwardDist = sp.phase * 0.048;

    // Radiate inward from the receptor base into the target cell cytoplasm
    _vecB.set(
      rec.x - rec.normalX * inwardDist,
      rec.y - rec.normalY * inwardDist + sp.spreadY * sp.phase,
      rec.z - rec.normalZ * inwardDist + sp.spreadZ * sp.phase,
    );

    const envelope = Math.sin(sp.phase * Math.PI);
    const sScale = isDeadOrArrest
      ? 0.00001
      : sp.baseScale *
        Math.max(0.18, envelope) *
        (0.65 + surge * 0.65) *
        lerp(1.0, 0.3, deficit);

    _dummy.position.copy(_vecB);
    _dummy.rotation.set(refs.elapsed * 2.1 + i, refs.elapsed * 1.5, 0);
    _dummy.scale.setScalar(sScale);
    _dummy.updateMatrix();
    refs.signalPulseInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  refs.signalPulseInstancedMesh.instanceMatrix.needsUpdate = true;

  // Keep SCRATCH_VEC3 referenced cleanly for zero-allocation parity
  SCRATCH_VEC3.set(surge, deficit, surgeBoost);
}
