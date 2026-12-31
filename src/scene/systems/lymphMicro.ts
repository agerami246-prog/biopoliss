import * as THREE from 'three';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';
import { SCRATCH_COLOR, SCRATCH_VEC3 } from '../memoryUtils';

interface LymphMicroQualityPreset {
  sphereSegs: number;
  tubeSegs: number;
  trabeculaCount: number;
  immuneCellCount: number;
  pathogenMaxCount: number;
  lymphDropletCount: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, LymphMicroQualityPreset> = {
  low: {
    sphereSegs: 16,
    tubeSegs: 28,
    trabeculaCount: 14,
    immuneCellCount: 28,
    pathogenMaxCount: 20,
    lymphDropletCount: 28,
  },
  medium: {
    sphereSegs: 24,
    tubeSegs: 42,
    trabeculaCount: 20,
    immuneCellCount: 44,
    pathogenMaxCount: 32,
    lymphDropletCount: 44,
  },
  high: {
    sphereSegs: 32,
    tubeSegs: 56,
    trabeculaCount: 26,
    immuneCellCount: 62,
    pathogenMaxCount: 44,
    lymphDropletCount: 62,
  },
};

const DEFAULT_FOCUS_POS = new THREE.Vector3(0, 1.15, 0);

// Reticular Lymph Node & Germinal Center Palette (#10b981 / #14b8a6)
const LYMPH_EMERALD = new THREE.Color('#10b981');
const LYMPH_TEAL = new THREE.Color('#14b8a6');
const GERMINAL_CORE_CYAN = new THREE.Color('#2dd4bf');
const GERMINAL_ACTIVE_GOLD = new THREE.Color('#34d399');
const CAPSULE_DEEP_TEAL = new THREE.Color('#047857');

// Patrolling Immune Cells (Macrophages, T-Cells, B-Cells) & Pathogens Palette
const MACROPHAGE_WHITE_CYAN = new THREE.Color('#ecfeff');
const T_CELL_SKY_CYAN = new THREE.Color('#38bdf8');
const B_CELL_TEAL_GOLD = new THREE.Color('#5eead4');
const PATHOGEN_CRIMSON = new THREE.Color('#ef4444');
const PATHOGEN_LIME = new THREE.Color('#84cc16');
const SELECTION_TINT_WHITE = new THREE.Color('#f8fafc');

// Pre-allocated scratch helpers (strictly zero per-frame GC allocations)
const _dummy = new THREE.Object3D();
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _upAxis = new THREE.Vector3(0, 1, 0);
const _colorScratch = new THREE.Color();

interface ImmunePatrolCellData {
  cellType: 'macrophage' | 't_cell' | 'b_cell';
  orbitRadius: number;
  orbitInclination: number;
  orbitAzimuth: number;
  phase: number;
  speed: number;
  baseScale: number;
  targetPathogenIdx: number;
}

interface PathogenMoteData {
  radius: number;
  theta: number;
  phi: number;
  phase: number;
  speed: number;
  isVirus: boolean;
  baseScale: number;
  posX: number;
  posY: number;
  posZ: number;
}

interface LymphFlowDropletData {
  phase: number;
  speed: number;
  laneAngle: number;
  laneRadius: number;
  baseScale: number;
}

interface LymphMicroRefs {
  elapsed: number;
  visualInfection: number;
  visualImmuneActivation: number;
  microRoot: THREE.Group;
  germinalCenterMesh: THREE.Mesh;
  capsuleMat: THREE.MeshPhysicalMaterial;
  germinalMat: THREE.MeshPhysicalMaterial;
  trabeculaeMat: THREE.MeshStandardMaterial;
  sinusConduitMat: THREE.MeshPhysicalMaterial;
  immuneCellInstancedMesh: THREE.InstancedMesh;
  immuneCellMat: THREE.MeshStandardMaterial;
  immuneCellData: ImmunePatrolCellData[];
  pathogenInstancedMesh: THREE.InstancedMesh;
  pathogenMat: THREE.MeshStandardMaterial;
  pathogenData: PathogenMoteData[];
  lymphDropletInstancedMesh: THREE.InstancedMesh;
  lymphDropletMat: THREE.MeshStandardMaterial;
  lymphDropletData: LymphFlowDropletData[];
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function stampLymphMicroAnatomyId(
  object: THREE.Object3D,
  anatomyId: string,
  renderOrder: number,
): void {
  object.userData = {
    ...object.userData,
    anatomyId,
    systemId: 'immune',
  };
  object.traverse((child) => {
    child.userData = {
      ...child.userData,
      anatomyId,
      systemId: 'immune',
    };
    if (child instanceof THREE.Mesh) {
      child.renderOrder = renderOrder;
    }
  });
}

/**
 * Procedural Lymph Node & Immune Follicle Micro Scene (`src/scene/systems/lymphMicro.ts`):
 * - Reticular Lymph Node Meshwork (`userData.anatomyId = 'lymph_follicle'`):
 *   Translucent emerald-teal fibrous trabeculae & germinal center sphere (`#10b981` / `#14b8a6`).
 * - Patrolling Macrophages, T-Cells & Pathogens (`InstancedMesh`):
 *   Luminous white-cyan immune cells orbiting smoothly; when `physiologyEngine.infectionLevel > 15`
 *   or bacteria/virus is active, glowing crimson-lime pathogens appear and immune cells accelerate
 *   toward them with active defensive pulses (calming back down when infection clears).
 */
export function buildLymphMicro(
  quality: GraphicsQuality,
  sex: AnatomySex = 'male',
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];

  const rootGroup = new THREE.Group();
  rootGroup.name = `LymphMicro_${sex}`;
  rootGroup.position.copy(DEFAULT_FOCUS_POS);
  rootGroup.userData = { systemId: 'immune', anatomyId: 'lymph_follicle' };

  const microRoot = new THREE.Group();
  microRoot.name = 'LymphFollicleHeroRoot';
  microRoot.rotation.set(0.22, -0.18, 0.04);
  microRoot.userData = {
    isDynamic: true,
    systemId: 'immune',
    anatomyId: 'lymph_follicle',
  };
  rootGroup.add(microRoot);

  // =========================================================================
  // 1. RETICULAR LYMPH NODE CAPSULE, TRABECULAE & GERMINAL CENTER SPHERE
  // =========================================================================
  const meshworkGroup = new THREE.Group();
  meshworkGroup.name = 'ReticularLymphMeshworkGroup';
  microRoot.add(meshworkGroup);

  // 1A. Translucent Cutaway Subcapsular Lymph Node Shell (#10b981 / #14b8a6)
  const capsuleMat = new THREE.MeshPhysicalMaterial({
    color: LYMPH_EMERALD.clone(),
    emissive: CAPSULE_DEEP_TEAL.clone(),
    emissiveIntensity: 0.35,
    roughness: 0.24,
    metalness: 0.05,
    clearcoat: 0.72,
    clearcoatRoughness: 0.18,
    sheen: 0.65,
    sheenColor: LYMPH_TEAL.clone(),
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  capsuleMat.userData = { lodBaseOpacity: 0.32, lodSolidDepthWrite: false };

  const capsuleGeo = new THREE.SphereGeometry(
    0.092,
    preset.sphereSegs,
    preset.sphereSegs,
    0.34 * Math.PI,
    1.32 * Math.PI,
    0.08 * Math.PI,
    0.84 * Math.PI,
  );
  capsuleGeo.scale(1.14, 0.92, 0.96);
  const capsuleMesh = new THREE.Mesh(capsuleGeo, capsuleMat);
  capsuleMesh.name = 'LymphNodeFibrousCapsuleCutaway';
  meshworkGroup.add(capsuleMesh);

  // 1B. Glowing B-Cell Germinal Center Follicle Sphere (#10b981 / #14b8a6)
  const germinalMat = new THREE.MeshPhysicalMaterial({
    color: LYMPH_TEAL.clone(),
    emissive: LYMPH_EMERALD.clone(),
    emissiveIntensity: 0.88,
    roughness: 0.2,
    metalness: 0.06,
    clearcoat: 0.85,
    transparent: true,
    opacity: 0.64,
    depthWrite: false,
  });
  germinalMat.userData = { lodBaseOpacity: 0.64, lodSolidDepthWrite: false };

  const germinalGeo = new THREE.SphereGeometry(
    0.036,
    preset.sphereSegs,
    preset.sphereSegs,
  );
  const germinalCenterMesh = new THREE.Mesh(germinalGeo, germinalMat);
  germinalCenterMesh.name = 'LymphNodeGerminalCenterSphere';
  meshworkGroup.add(germinalCenterMesh);

  // Secondary cortical lymphoid follicle nodules flanking the central germinal hub
  const satelliteOffsets: Array<[number, number, number, number]> = [
    [-0.044, 0.022, -0.018, 0.016],
    [0.044, 0.02, -0.016, 0.015],
    [0.0, -0.036, -0.02, 0.015],
  ];
  for (let i = 0; i < satelliteOffsets.length; i += 1) {
    const [sx, sy, sz, sr] = satelliteOffsets[i];
    const satGeo = new THREE.SphereGeometry(
      sr,
      Math.max(12, preset.sphereSegs - 6),
      Math.max(12, preset.sphereSegs - 6),
    );
    const satMesh = new THREE.Mesh(satGeo, germinalMat);
    satMesh.position.set(sx, sy, sz);
    meshworkGroup.add(satMesh);
  }

  // 1C. Fibrous Reticular Trabeculae Meshwork (`InstancedMesh`)
  const trabeculaGeo = new THREE.CylinderGeometry(0.0014, 0.0009, 1, 6, 1);
  const trabeculaeMat = new THREE.MeshStandardMaterial({
    color: GERMINAL_CORE_CYAN.clone(),
    emissive: LYMPH_TEAL.clone(),
    emissiveIntensity: 0.82,
    roughness: 0.24,
    metalness: 0.08,
    transparent: true,
    opacity: 0.76,
    depthWrite: false,
  });
  trabeculaeMat.userData = { lodBaseOpacity: 0.76, lodSolidDepthWrite: false };

  const trabeculaeInstancedMesh = new THREE.InstancedMesh(
    trabeculaGeo,
    trabeculaeMat,
    preset.trabeculaCount,
  );
  trabeculaeInstancedMesh.name = 'ReticularTrabeculaeMeshwork';
  trabeculaeInstancedMesh.userData = {
    anatomyId: 'lymph_follicle',
    systemId: 'immune',
  };
  trabeculaeInstancedMesh.frustumCulled = false;
  trabeculaeInstancedMesh.renderOrder = 3;

  for (let i = 0; i < preset.trabeculaCount; i += 1) {
    // Golden-angle fibroid distribution spanning from the germinal core to the outer capsule
    const goldenTheta = i * 2.3999632;
    const u = (i + 0.5) / preset.trabeculaCount;
    const phi = Math.acos(1 - 1.65 * u);
    const dirX = Math.sin(phi) * Math.cos(goldenTheta);
    const dirY = Math.cos(phi) * 0.88;
    const dirZ = Math.sin(phi) * Math.sin(goldenTheta);

    _vecA.set(dirX, dirY, dirZ).normalize();
    const innerR = 0.032;
    const outerR = 0.088;
    const length = outerR - innerR;
    const midR = (innerR + outerR) * 0.5;

    _vecB.copy(_vecA).multiplyScalar(midR);
    _quat.setFromUnitVectors(_upAxis, _vecA);

    _dummy.position.copy(_vecB);
    _dummy.quaternion.copy(_quat);
    _dummy.scale.set(1, length, 1);
    _dummy.updateMatrix();
    trabeculaeInstancedMesh.setMatrixAt(i, _dummy.matrix);

    SCRATCH_COLOR.copy(LYMPH_EMERALD).lerp(LYMPH_TEAL, (i % 3) * 0.35);
    trabeculaeInstancedMesh.setColorAt(i, SCRATCH_COLOR);
  }
  trabeculaeInstancedMesh.instanceMatrix.needsUpdate = true;
  if (trabeculaeInstancedMesh.instanceColor) {
    trabeculaeInstancedMesh.instanceColor.needsUpdate = true;
  }
  trabeculaeInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.15,
  );
  meshworkGroup.add(trabeculaeInstancedMesh);

  // 1D. Afferent & Efferent Lymphatic Vessels entering/exiting the node
  const sinusConduitMat = new THREE.MeshPhysicalMaterial({
    color: LYMPH_TEAL.clone(),
    emissive: CAPSULE_DEEP_TEAL.clone(),
    emissiveIntensity: 0.65,
    roughness: 0.22,
    metalness: 0.05,
    clearcoat: 0.8,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
  });
  sinusConduitMat.userData = { lodBaseOpacity: 0.58, lodSolidDepthWrite: false };

  const vesselCurves = [
    // Top-left afferent lymphatic vessel
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.095, 0.072, -0.01),
      new THREE.Vector3(-0.075, 0.054, -0.008),
      new THREE.Vector3(-0.056, 0.038, -0.005),
    ]),
    // Top-right afferent lymphatic vessel
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.095, 0.072, -0.01),
      new THREE.Vector3(0.075, 0.054, -0.008),
      new THREE.Vector3(0.056, 0.038, -0.005),
    ]),
    // Bottom efferent lymphatic vessel at the hilum
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0, -0.042, 0.0),
      new THREE.Vector3(0.0, -0.072, 0.004),
      new THREE.Vector3(0.0, -0.102, 0.008),
    ]),
  ];
  for (let i = 0; i < vesselCurves.length; i += 1) {
    const vGeo = new THREE.TubeGeometry(
      vesselCurves[i],
      18,
      i === 2 ? 0.0078 : 0.0056,
      10,
      false,
    );
    const vMesh = new THREE.Mesh(vGeo, sinusConduitMat);
    meshworkGroup.add(vMesh);
  }

  stampLymphMicroAnatomyId(meshworkGroup, 'lymph_follicle', 3);

  // =========================================================================
  // 2. PATROLLING MACROPHAGES, T-CELLS & B-CELLS (`InstancedMesh`)
  // =========================================================================
  const immuneCellGeo = new THREE.SphereGeometry(
    0.0046,
    Math.max(10, Math.floor(preset.sphereSegs * 0.55)),
    Math.max(10, Math.floor(preset.sphereSegs * 0.55)),
  );
  const immuneCellMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: T_CELL_SKY_CYAN.clone(),
    emissiveIntensity: 1.45,
    roughness: 0.16,
    metalness: 0.06,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
  });
  immuneCellMat.userData = { lodBaseOpacity: 0.96, lodSolidDepthWrite: false };

  const immuneCellInstancedMesh = new THREE.InstancedMesh(
    immuneCellGeo,
    immuneCellMat,
    preset.immuneCellCount,
  );
  immuneCellInstancedMesh.name = 'LymphNodePatrollingLeukocytesMesh';
  immuneCellInstancedMesh.userData = {
    anatomyId: 'lymph_follicle',
    systemId: 'immune',
    isDynamic: true,
  };
  immuneCellInstancedMesh.frustumCulled = false;
  immuneCellInstancedMesh.renderOrder = 6;

  const immuneCellData: ImmunePatrolCellData[] = [];
  for (let i = 0; i < preset.immuneCellCount; i += 1) {
    const mod3 = i % 3;
    const cellType: 'macrophage' | 't_cell' | 'b_cell' =
      mod3 === 0 ? 'macrophage' : mod3 === 1 ? 't_cell' : 'b_cell';
    const orbitRadius = 0.028 + (((i * 31) % 100) / 100) * 0.052;
    const orbitInclination = (((i * 47) % 100) / 100 - 0.5) * Math.PI * 0.85;
    const orbitAzimuth = (i * 2.39996) % (Math.PI * 2);
    const baseScale =
      cellType === 'macrophage'
        ? 1.24 + (i % 2) * 0.16
        : 0.86 + (i % 3) * 0.12;

    immuneCellData.push({
      cellType,
      orbitRadius,
      orbitInclination,
      orbitAzimuth,
      phase: (i / preset.immuneCellCount) * Math.PI * 2,
      speed: 0.72 + (((i * 23) % 100) / 100) * 0.48,
      baseScale,
      targetPathogenIdx: i % preset.pathogenMaxCount,
    });

    if (cellType === 'macrophage') {
      SCRATCH_COLOR.copy(MACROPHAGE_WHITE_CYAN);
    } else if (cellType === 't_cell') {
      SCRATCH_COLOR.copy(T_CELL_SKY_CYAN);
    } else {
      SCRATCH_COLOR.copy(B_CELL_TEAL_GOLD);
    }
    immuneCellInstancedMesh.setColorAt(i, SCRATCH_COLOR);

    _dummy.position.set(
      Math.cos(orbitAzimuth) * orbitRadius,
      Math.sin(orbitInclination) * orbitRadius,
      Math.sin(orbitAzimuth) * orbitRadius,
    );
    _dummy.scale.setScalar(baseScale);
    _dummy.updateMatrix();
    immuneCellInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  immuneCellInstancedMesh.instanceMatrix.needsUpdate = true;
  if (immuneCellInstancedMesh.instanceColor) {
    immuneCellInstancedMesh.instanceColor.needsUpdate = true;
  }
  immuneCellInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.16,
  );
  microRoot.add(immuneCellInstancedMesh);

  // =========================================================================
  // 3. INVADING PATHOGENS (Bacteria & Viruses — Crimson-Lime `#ef4444` / `#84cc16`)
  // =========================================================================
  const pathogenGeo = new THREE.IcosahedronGeometry(0.0042, 1);
  const pathogenMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: PATHOGEN_CRIMSON.clone(),
    emissiveIntensity: 1.85,
    roughness: 0.18,
    metalness: 0.08,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
  });
  pathogenMat.userData = { lodBaseOpacity: 0.96, lodSolidDepthWrite: false };

  const pathogenInstancedMesh = new THREE.InstancedMesh(
    pathogenGeo,
    pathogenMat,
    preset.pathogenMaxCount,
  );
  pathogenInstancedMesh.name = 'LymphNodePathogensInstancedMesh';
  pathogenInstancedMesh.userData = {
    anatomyId: 'lymph_follicle',
    systemId: 'immune',
    isDynamic: true,
  };
  pathogenInstancedMesh.frustumCulled = false;
  pathogenInstancedMesh.renderOrder = 7;

  const pathogenData: PathogenMoteData[] = [];
  for (let i = 0; i < preset.pathogenMaxCount; i += 1) {
    const radius = 0.036 + (((i * 29) % 100) / 100) * 0.044;
    const theta = (i * 2.39996) % (Math.PI * 2);
    const phi = (((i * 41) % 100) / 100 - 0.5) * Math.PI * 0.78;
    const isVirus = i % 2 === 0;
    const posX = Math.cos(theta) * Math.cos(phi) * radius;
    const posY = Math.sin(phi) * radius;
    const posZ = Math.sin(theta) * Math.cos(phi) * radius;

    pathogenData.push({
      radius,
      theta,
      phi,
      phase: (i * 0.91) % (Math.PI * 2),
      speed: 0.85 + (((i * 17) % 100) / 100) * 0.55,
      isVirus,
      baseScale: 0.85 + (((i * 31) % 100) / 100) * 0.35,
      posX,
      posY,
      posZ,
    });

    SCRATCH_COLOR.copy(isVirus ? PATHOGEN_CRIMSON : PATHOGEN_LIME);
    pathogenInstancedMesh.setColorAt(i, SCRATCH_COLOR);

    _dummy.position.set(posX, posY, posZ);
    _dummy.scale.setScalar(0.0001);
    _dummy.updateMatrix();
    pathogenInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  pathogenInstancedMesh.instanceMatrix.needsUpdate = true;
  if (pathogenInstancedMesh.instanceColor) {
    pathogenInstancedMesh.instanceColor.needsUpdate = true;
  }
  pathogenInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.16,
  );
  microRoot.add(pathogenInstancedMesh);

  // =========================================================================
  // 4. FILTERING LYMPH FLUID DROPLETS (`InstancedMesh`)
  // =========================================================================
  const dropletGeo = new THREE.SphereGeometry(0.0018, 6, 6);
  const lymphDropletMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: GERMINAL_CORE_CYAN.clone(),
    emissiveIntensity: 1.5,
    roughness: 0.14,
    metalness: 0.04,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  });
  lymphDropletMat.userData = { lodBaseOpacity: 0.88, lodSolidDepthWrite: false };

  const lymphDropletInstancedMesh = new THREE.InstancedMesh(
    dropletGeo,
    lymphDropletMat,
    preset.lymphDropletCount,
  );
  lymphDropletInstancedMesh.name = 'LymphSinusFluidDropletsMesh';
  lymphDropletInstancedMesh.userData = {
    anatomyId: 'lymph_follicle',
    systemId: 'immune',
    isDynamic: true,
  };
  lymphDropletInstancedMesh.frustumCulled = false;
  lymphDropletInstancedMesh.renderOrder = 5;

  const lymphDropletData: LymphFlowDropletData[] = [];
  for (let i = 0; i < preset.lymphDropletCount; i += 1) {
    lymphDropletData.push({
      phase: (i / preset.lymphDropletCount) % 1,
      speed: 0.28 + (((i * 23) % 100) / 100) * 0.18,
      laneAngle: (i * 2.39996) % (Math.PI * 2),
      laneRadius: 0.042 + (((i * 37) % 100) / 100) * 0.04,
      baseScale: 0.72 + (((i * 19) % 100) / 100) * 0.4,
    });
    SCRATCH_COLOR.copy(LYMPH_TEAL).lerp(GERMINAL_CORE_CYAN, (i % 3) * 0.35);
    lymphDropletInstancedMesh.setColorAt(i, SCRATCH_COLOR);

    _dummy.position.set(0, 0, 0);
    _dummy.scale.setScalar(0.8);
    _dummy.updateMatrix();
    lymphDropletInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  lymphDropletInstancedMesh.instanceMatrix.needsUpdate = true;
  if (lymphDropletInstancedMesh.instanceColor) {
    lymphDropletInstancedMesh.instanceColor.needsUpdate = true;
  }
  lymphDropletInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.16,
  );
  microRoot.add(lymphDropletInstancedMesh);

  const refs: LymphMicroRefs = {
    elapsed: 0,
    visualInfection: 0,
    visualImmuneActivation: 0.15,
    microRoot,
    germinalCenterMesh,
    capsuleMat,
    germinalMat,
    trabeculaeMat,
    sinusConduitMat,
    immuneCellInstancedMesh,
    immuneCellMat,
    immuneCellData,
    pathogenInstancedMesh,
    pathogenMat,
    pathogenData,
    lymphDropletInstancedMesh,
    lymphDropletMat,
    lymphDropletData,
  };

  rootGroup.userData.lymphMicroRefs = refs;
  updateLymphMicro(rootGroup, 0, 0, null);

  return rootGroup;
}

/**
 * Per-frame update for the Lymph Node & Immune Follicle Micro Scene (strictly zero per-frame allocations):
 * - Smoothly orbits patrolling macrophages, T-cells, and B-cells through the reticular trabeculae.
 * - When `physiologyEngine.infectionLevel > 15` or bacteria/virus is active, glowing crimson-lime
 *   pathogens appear and immune cells accelerate toward them with active defensive pulses.
 */
export function updateLymphMicro(
  group: THREE.Group,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null = null,
): void {
  const refs = group.userData.lymphMicroRefs as LymphMicroRefs | undefined;
  if (!refs) return;

  const safeDt = dt > 0 ? Math.min(dt, 0.1) : 0;

  const isDeadOrArrest =
    physiologyEngine.isDeceased ||
    physiologyEngine.ecgRhythm === 'arrest' ||
    physiologyEngine.status === 'arrest' ||
    physiologyEngine.bpm <= 0;

  const effectivePulse = isDeadOrArrest ? 0 : pulse;
  const rawInfection = physiologyEngine.infectionLevel;
  const rawPathogenCount = physiologyEngine.pathogenCount;
  const activePathogenType = physiologyEngine.pathogenType;
  const isPathogenPresent =
    rawInfection > 15 ||
    rawPathogenCount > 0 ||
    activePathogenType !== 'none';

  const targetInfection = isPathogenPresent
    ? clamp01(Math.max(rawInfection / 75, rawPathogenCount / 40, 0.35))
    : 0;
  const targetImmuneActivation = clamp01(
    physiologyEngine.immuneActivation / 95,
  );

  if (safeDt > 0) {
    refs.visualInfection = THREE.MathUtils.damp(
      refs.visualInfection,
      targetInfection,
      4.5,
      safeDt,
    );
    refs.visualImmuneActivation = THREE.MathUtils.damp(
      refs.visualImmuneActivation,
      targetImmuneActivation,
      4.5,
      safeDt,
    );
  } else {
    refs.visualInfection = targetInfection;
    refs.visualImmuneActivation = targetImmuneActivation;
  }

  const infection = refs.visualInfection;
  const activation = refs.visualImmuneActivation;

  if (!isDeadOrArrest) {
    refs.elapsed += safeDt;
  }

  refs.microRoot.position.set(
    0,
    Math.sin(refs.elapsed * 0.85) * 0.0022,
    0,
  );
  refs.microRoot.rotation.y = -0.18 + Math.sin(refs.elapsed * 0.25) * 0.06;

  const isSelected =
    selectedAnatomyId === 'lymph_follicle' ||
    selectedAnatomyId === 'lymph_nodes' ||
    selectedAnatomyId === 'spleen' ||
    selectedAnatomyId === 'thymus' ||
    selectedAnatomyId === 'immune' ||
    selectedAnatomyId === 'macrophage' ||
    selectedAnatomyId === 't_lymphocyte' ||
    selectedAnatomyId === 'b_lymphocyte';

  // =========================================================================
  // 1. RETICULAR MESHWORK & GERMINAL CENTER REACTIVE SWELLING
  // =========================================================================
  const defenseWave =
    0.5 + 0.5 * Math.sin(refs.elapsed * (2.6 + infection * 3.8));
  const germinalSwell =
    1.0 + infection * 0.16 + effectivePulse * 0.04 + defenseWave * infection * 0.06;
  refs.germinalCenterMesh.scale.setScalar(germinalSwell);

  _colorScratch.copy(LYMPH_TEAL).lerp(GERMINAL_ACTIVE_GOLD, infection * 0.45);
  if (isSelected) {
    _colorScratch.lerp(SELECTION_TINT_WHITE, 0.22);
  }
  refs.germinalMat.color.copy(_colorScratch);
  refs.germinalMat.emissiveIntensity = isDeadOrArrest
    ? 0.18
    : 0.78 + infection * (0.85 + 0.45 * defenseWave) + effectivePulse * 0.25;

  refs.trabeculaeMat.emissiveIntensity = isDeadOrArrest
    ? 0.15
    : 0.72 + infection * 0.65 + activation * 0.35;
  refs.capsuleMat.emissiveIntensity = isDeadOrArrest
    ? 0.1
    : 0.3 + infection * 0.35;

  // =========================================================================
  // 2. INVADING CRIMSON-LIME PATHOGENS (`InstancedMesh`)
  // =========================================================================
  const showPathogens = infection > 0.02;
  refs.pathogenMat.emissive
    .copy(
      activePathogenType === 'bacteria' ? PATHOGEN_LIME : PATHOGEN_CRIMSON,
    )
    .lerp(PATHOGEN_LIME, 0.35 * defenseWave);
  refs.pathogenMat.emissiveIntensity = isDeadOrArrest
    ? 0.2
    : 1.45 + infection * 0.85 + 0.35 * defenseWave;

  for (let i = 0; i < refs.pathogenData.length; i += 1) {
    const p = refs.pathogenData[i];
    if (!showPathogens) {
      _dummy.position.set(p.posX, p.posY, p.posZ);
      _dummy.scale.setScalar(0.00001);
      _dummy.updateMatrix();
      refs.pathogenInstancedMesh.setMatrixAt(i, _dummy.matrix);
      continue;
    }

    const theta = p.theta + refs.elapsed * p.speed * 0.55;
    const phi = p.phi + Math.sin(refs.elapsed * 1.4 + p.phase) * 0.24;
    const r =
      p.radius *
      (0.86 + 0.18 * Math.sin(refs.elapsed * 2.2 + p.phase));

    p.posX = Math.cos(theta) * Math.cos(phi) * r;
    p.posY = Math.sin(phi) * r;
    p.posZ = Math.sin(theta) * Math.cos(phi) * r;

    // Determine if this pathogen index is within active infection density
    const activeThreshold = Math.ceil(
      refs.pathogenData.length * clamp01(infection * 1.15),
    );
    const visibleScale =
      i < activeThreshold
        ? p.baseScale *
          clamp01(infection * 1.6) *
          (0.88 + 0.22 * Math.sin(refs.elapsed * 5.0 + p.phase))
        : 0.00001;

    _dummy.position.set(p.posX, p.posY, p.posZ);
    _dummy.rotation.set(
      refs.elapsed * 1.8 + i,
      refs.elapsed * 1.3,
      p.phase,
    );
    _dummy.scale.setScalar(visibleScale);
    _dummy.updateMatrix();
    refs.pathogenInstancedMesh.setMatrixAt(i, _dummy.matrix);

    const useLime =
      activePathogenType === 'bacteria'
        ? i % 3 !== 0
        : activePathogenType === 'virus'
          ? i % 3 === 0
          : p.isVirus;
    SCRATCH_COLOR.copy(useLime ? PATHOGEN_LIME : PATHOGEN_CRIMSON);
    refs.pathogenInstancedMesh.setColorAt(i, SCRATCH_COLOR);
  }
  refs.pathogenInstancedMesh.instanceMatrix.needsUpdate = true;
  if (refs.pathogenInstancedMesh.instanceColor) {
    refs.pathogenInstancedMesh.instanceColor.needsUpdate = true;
  }

  // =========================================================================
  // 3. PATROLLING MACROPHAGES, T-CELLS & B-CELLS ACCELERATING TOWARD PATHOGENS
  // =========================================================================
  const patrolSpeedMult = isDeadOrArrest
    ? 0
    : 1.0 + infection * 2.15 + activation * 0.65;

  refs.immuneCellMat.emissiveIntensity = isDeadOrArrest
    ? 0.22
    : 1.35 + infection * (0.95 + 0.45 * defenseWave) + effectivePulse * 0.25;

  for (let i = 0; i < refs.immuneCellData.length; i += 1) {
    const cell = refs.immuneCellData[i];
    cell.phase =
      (cell.phase + safeDt * cell.speed * patrolSpeedMult) % (Math.PI * 2);

    const az = cell.orbitAzimuth + cell.phase;
    const inc =
      cell.orbitInclination + Math.sin(cell.phase * 1.5 + i) * 0.28;
    const r = cell.orbitRadius;

    let cx = Math.cos(az) * Math.cos(inc) * r;
    let cy = Math.sin(inc) * r;
    let cz = Math.sin(az) * Math.cos(inc) * r;

    // When infection is active, immune cells converge aggressively toward nearby pathogens
    if (showPathogens) {
      const targetP = refs.pathogenData[cell.targetPathogenIdx];
      const chaseBlend =
        infection * (0.45 + 0.35 * Math.sin(refs.elapsed * 3.4 + i));
      cx = lerp(cx, targetP.posX, chaseBlend);
      cy = lerp(cy, targetP.posY, chaseBlend);
      cz = lerp(cz, targetP.posZ, chaseBlend);
    }

    const defensivePulse =
      1.0 +
      infection *
        0.28 *
        (0.5 + 0.5 * Math.sin(refs.elapsed * 7.5 + i * 0.9));

    _dummy.position.set(cx, cy, cz);
    _dummy.rotation.set(cell.phase, az, inc);
    _dummy.scale.setScalar(cell.baseScale * defensivePulse);
    _dummy.updateMatrix();
    refs.immuneCellInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  refs.immuneCellInstancedMesh.instanceMatrix.needsUpdate = true;

  // =========================================================================
  // 4. LYMPH FLUID FILTRATION FLOW FROM AFFERENT TO EFFERENT HILUM
  // =========================================================================
  const flowSpeedMult = isDeadOrArrest
    ? 0
    : 0.75 + (physiologyEngine.bpm / 72) * 0.35 + infection * 0.55;

  for (let i = 0; i < refs.lymphDropletData.length; i += 1) {
    const d = refs.lymphDropletData[i];
    d.phase = (d.phase + safeDt * d.speed * flowSpeedMult) % 1;

    // Flow downward from top subcapsular sinus (y = +0.075) through the cortical trabeculae to bottom hilum (y = -0.085)
    const y = lerp(0.075, -0.085, d.phase);
    const radialProfile = Math.sin(d.phase * Math.PI);
    const r = d.laneRadius * (0.25 + 0.85 * radialProfile);
    const angle = d.laneAngle + d.phase * 1.6;

    SCRATCH_VEC3.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
    _dummy.position.copy(SCRATCH_VEC3);
    _dummy.scale.setScalar(
      d.baseScale * Math.max(0.25, radialProfile) * (1 + infection * 0.2),
    );
    _dummy.updateMatrix();
    refs.lymphDropletInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  refs.lymphDropletInstancedMesh.instanceMatrix.needsUpdate = true;
}
