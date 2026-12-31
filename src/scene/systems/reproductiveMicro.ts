import * as THREE from 'three';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';
import { SCRATCH_COLOR, SCRATCH_VEC3 } from '../memoryUtils';

interface ReproductiveMicroQualityPreset {
  sphereSegs: number;
  tubeSegs: number;
  granulosaCount: number;
  follicularMoteCount: number;
  sertoliCount: number;
  leydigCount: number;
  germMoteCount: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, ReproductiveMicroQualityPreset> = {
  low: {
    sphereSegs: 16,
    tubeSegs: 24,
    granulosaCount: 34,
    follicularMoteCount: 24,
    sertoliCount: 16,
    leydigCount: 16,
    germMoteCount: 30,
  },
  medium: {
    sphereSegs: 24,
    tubeSegs: 36,
    granulosaCount: 52,
    follicularMoteCount: 38,
    sertoliCount: 24,
    leydigCount: 24,
    germMoteCount: 46,
  },
  high: {
    sphereSegs: 32,
    tubeSegs: 48,
    granulosaCount: 72,
    follicularMoteCount: 54,
    sertoliCount: 32,
    leydigCount: 32,
    germMoteCount: 64,
  },
};

const DEFAULT_FOCUS_POS = new THREE.Vector3(0, 1.15, 0);

// Female Ovarian Follicle Palette (#ec4899 / #c084fc / #fde68a / #f472b6)
const FOLLICLE_ROSE = new THREE.Color('#ec4899');
const FOLLICLE_VIOLET = new THREE.Color('#c084fc');
const FOLLICLE_THECA_DEEP = new THREE.Color('#831843');
const ANTRUM_LAVENDER = new THREE.Color('#a855f7');
const OOCYTE_PEARL_GOLD = new THREE.Color('#fde68a');
const OOCYTE_ROSE_GLOW = new THREE.Color('#f472b6');
const ZONA_PELLUCIDA_GOLD = new THREE.Color('#fef08a');
const CORPUS_LUTEUM_AMBER = new THREE.Color('#f59e0b');
const CORPUS_LUTEUM_GOLD = new THREE.Color('#fbbf24');

// Male Seminiferous Tubule Palette (#38bdf8 / #6366f1 / #f59e0b)
const TUBULE_CYAN = new THREE.Color('#38bdf8');
const TUBULE_INDIGO = new THREE.Color('#6366f1');
const TUBULE_WALL_DEEP = new THREE.Color('#1e3a8a');
const SERTOLI_SKY = new THREE.Color('#7dd3fc');
const LEYDIG_AMBER = new THREE.Color('#f59e0b');
const LEYDIG_GOLD = new THREE.Color('#fbbf24');
const GERM_MOTE_CYAN = new THREE.Color('#bae6fd');

const DEFICIT_DIM_SLATE = new THREE.Color('#475569');
const SELECTION_TINT_WHITE = new THREE.Color('#f8fafc');

// Pre-allocated scratch helpers (strictly zero per-frame GC allocations)
const _dummy = new THREE.Object3D();
const _colorA = new THREE.Color();
const _colorB = new THREE.Color();
const _vecA = new THREE.Vector3();
const _quat = new THREE.Quaternion();
const _upAxis = new THREE.Vector3(0, 1, 0);

// ---------------------------------------------------------------------------
// Female Ovarian Follicle Data Structures
// ---------------------------------------------------------------------------
interface GranulosaCellData {
  ringIndex: number;
  radius: number;
  angle: number;
  zOffset: number;
  baseScale: number;
  phaseOffset: number;
}

interface FollicularMoteData {
  radius: number;
  angle: number;
  zOffset: number;
  phase: number;
  speed: number;
  baseScale: number;
}

interface FemaleFollicleRefs {
  sex: 'female';
  elapsed: number;
  visualOvulatory: number;
  visualLuteal: number;
  visualDeficit: number;
  microRoot: THREE.Group;
  thecaGroup: THREE.Group;
  oocyteGroup: THREE.Group;
  oocyteMesh: THREE.Mesh;
  zonaPellucidaMesh: THREE.Mesh;
  antrumMesh: THREE.Mesh;
  thecaMat: THREE.MeshPhysicalMaterial;
  thecaRimMat: THREE.MeshStandardMaterial;
  antrumMat: THREE.MeshPhysicalMaterial;
  oocyteMat: THREE.MeshPhysicalMaterial;
  zonaMat: THREE.MeshPhysicalMaterial;
  granulosaInstancedMesh: THREE.InstancedMesh;
  granulosaMat: THREE.MeshPhysicalMaterial;
  granulosaData: GranulosaCellData[];
  moteInstancedMesh: THREE.InstancedMesh;
  moteMat: THREE.MeshStandardMaterial;
  moteData: FollicularMoteData[];
}

// ---------------------------------------------------------------------------
// Male Seminiferous Tubule Data Structures
// ---------------------------------------------------------------------------
interface SertoliColumnData {
  angle: number;
  axialX: number;
  baseRadius: number;
  baseScale: number;
  phaseOffset: number;
}

interface LeydigCellData {
  angle: number;
  axialX: number;
  radialDist: number;
  baseScale: number;
  phaseOffset: number;
}

interface GermMoteData {
  angle: number;
  axialX: number;
  phase: number;
  speed: number;
  baseScale: number;
}

interface MaleTubuleRefs {
  sex: 'male';
  elapsed: number;
  visualTestosterone: number;
  visualDeficit: number;
  microRoot: THREE.Group;
  outerWallMat: THREE.MeshPhysicalMaterial;
  innerWallMat: THREE.MeshPhysicalMaterial;
  rimMat: THREE.MeshStandardMaterial;
  sertoliInstancedMesh: THREE.InstancedMesh;
  sertoliMat: THREE.MeshPhysicalMaterial;
  sertoliData: SertoliColumnData[];
  leydigInstancedMesh: THREE.InstancedMesh;
  leydigMat: THREE.MeshPhysicalMaterial;
  leydigData: LeydigCellData[];
  germInstancedMesh: THREE.InstancedMesh;
  germMat: THREE.MeshStandardMaterial;
  germData: GermMoteData[];
}

type ReproductiveMicroRefs = FemaleFollicleRefs | MaleTubuleRefs;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function stampReproductiveMicroAnatomyId(
  object: THREE.Object3D,
  anatomyId: string,
  renderOrder: number,
): void {
  object.userData = {
    ...object.userData,
    anatomyId,
    systemId: 'reproductive',
  };
  object.traverse((child) => {
    child.userData = {
      ...child.userData,
      anatomyId,
      systemId: 'reproductive',
    };
    if (child instanceof THREE.Mesh) {
      child.renderOrder = renderOrder;
    }
  });
}

// ===========================================================================
// FEMALE BUILDER — OVARIAN FOLLICLE & OOCYTE (`ovarian_follicle`)
// ===========================================================================
function buildFemaleOvarianFollicle(
  preset: ReproductiveMicroQualityPreset,
  rootGroup: THREE.Group,
): void {
  const anatomyId = 'ovarian_follicle';
  rootGroup.userData.anatomyId = anatomyId;

  const microRoot = new THREE.Group();
  microRoot.name = 'OvarianFollicleHeroRoot';
  microRoot.rotation.set(0.16, -0.18, 0.04);
  microRoot.userData = {
    isDynamic: true,
    systemId: 'reproductive',
    anatomyId,
  };
  rootGroup.add(microRoot);

  // 1. Translucent Rose-Violet Outer Theca Envelope & Cutaway Rim
  const thecaGroup = new THREE.Group();
  thecaGroup.name = 'FollicleThecaGroup';
  microRoot.add(thecaGroup);

  const thecaMat = new THREE.MeshPhysicalMaterial({
    color: FOLLICLE_ROSE.clone(),
    emissive: FOLLICLE_THECA_DEEP.clone(),
    emissiveIntensity: 0.42,
    roughness: 0.22,
    metalness: 0.04,
    clearcoat: 0.78,
    clearcoatRoughness: 0.18,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  thecaMat.userData = { lodBaseOpacity: 0.3, lodSolidDepthWrite: false };

  // Rear hemisphere cutaway bowl cradling the follicle layers
  const outerRadius = 0.088;
  const thecaBowlGeo = new THREE.SphereGeometry(
    outerRadius,
    preset.sphereSegs,
    preset.sphereSegs,
    Math.PI * 0.72,
    Math.PI * 1.56,
    0,
    Math.PI,
  );
  const thecaBowlMesh = new THREE.Mesh(thecaBowlGeo, thecaMat);
  thecaBowlMesh.name = 'FollicleThecaEnvelope';
  thecaGroup.add(thecaBowlMesh);

  const thecaRimMat = new THREE.MeshStandardMaterial({
    color: FOLLICLE_VIOLET.clone(),
    emissive: FOLLICLE_ROSE.clone(),
    emissiveIntensity: 0.85,
    roughness: 0.24,
    metalness: 0.08,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  thecaRimMat.userData = { lodBaseOpacity: 0.72, lodSolidDepthWrite: false };

  const rimRingGeo = new THREE.TorusGeometry(
    outerRadius * 0.98,
    0.0024,
    8,
    preset.tubeSegs,
  );
  const rimRingMesh = new THREE.Mesh(rimRingGeo, thecaRimMat);
  thecaGroup.add(rimRingMesh);

  stampReproductiveMicroAnatomyId(thecaGroup, anatomyId, 2);

  // 2. Fluid-Filled Antrum Cavity (crescent translucent pocket surrounding the oocyte)
  const antrumMat = new THREE.MeshPhysicalMaterial({
    color: ANTRUM_LAVENDER.clone(),
    emissive: FOLLICLE_VIOLET.clone(),
    emissiveIntensity: 0.48,
    roughness: 0.14,
    metalness: 0.02,
    clearcoat: 0.9,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  antrumMat.userData = { lodBaseOpacity: 0.24, lodSolidDepthWrite: false };

  const antrumGeo = new THREE.TorusGeometry(
    0.044,
    0.017,
    Math.max(10, Math.floor(preset.sphereSegs * 0.6)),
    preset.tubeSegs,
    Math.PI * 1.55,
  );
  antrumGeo.rotateZ(-Math.PI * 0.25);
  const antrumMesh = new THREE.Mesh(antrumGeo, antrumMat);
  antrumMesh.position.set(0.004, 0.004, -0.004);
  antrumMesh.name = 'FollicularAntrumCavity';
  microRoot.add(antrumMesh);
  stampReproductiveMicroAnatomyId(antrumMesh, anatomyId, 3);

  // 3. Multilayered Concentric Granulosa Cell Ring (`InstancedMesh`)
  const granulosaGeo = new THREE.SphereGeometry(
    0.0072,
    Math.max(8, Math.floor(preset.sphereSegs * 0.45)),
    Math.max(8, Math.floor(preset.sphereSegs * 0.45)),
  );
  granulosaGeo.scale(1.06, 0.96, 0.92);

  const granulosaMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: FOLLICLE_ROSE.clone(),
    emissiveIntensity: 0.62,
    roughness: 0.22,
    metalness: 0.04,
    clearcoat: 0.78,
    transparent: true,
    opacity: 0.92,
    depthWrite: true,
  });
  granulosaMat.userData = { lodBaseOpacity: 0.92, lodSolidDepthWrite: true };

  const granulosaInstancedMesh = new THREE.InstancedMesh(
    granulosaGeo,
    granulosaMat,
    preset.granulosaCount,
  );
  granulosaInstancedMesh.name = 'FollicleGranulosaRingMesh';
  granulosaInstancedMesh.userData = {
    anatomyId,
    systemId: 'reproductive',
    isDynamic: true,
  };
  granulosaInstancedMesh.frustumCulled = false;
  granulosaInstancedMesh.renderOrder = 4;

  const granulosaData: GranulosaCellData[] = [];
  const outerCount = Math.floor(preset.granulosaCount * 0.52);
  const midCount = Math.floor(preset.granulosaCount * 0.34);

  for (let i = 0; i < preset.granulosaCount; i += 1) {
    let ringIndex = 0;
    let radius = 0.076;
    let angle = 0;
    let zOffset = 0;

    if (i < outerCount) {
      ringIndex = 0;
      radius = 0.077;
      angle = (i / Math.max(1, outerCount)) * Math.PI * 2;
      zOffset = ((i % 3) - 1) * 0.009;
    } else if (i < outerCount + midCount) {
      ringIndex = 1;
      const localIdx = i - outerCount;
      radius = 0.064;
      angle = (localIdx / Math.max(1, midCount)) * Math.PI * 2 + 0.14;
      zOffset = ((localIdx % 2) === 0 ? -1 : 1) * 0.006;
    } else {
      // Cumulus oophorus cells cradling the oocyte on the lower-left stalk
      ringIndex = 2;
      const localIdx = i - outerCount - midCount;
      const cumulusCount = Math.max(1, preset.granulosaCount - outerCount - midCount);
      radius = 0.031 + (localIdx % 2) * 0.008;
      angle = lerp(Math.PI * 0.72, Math.PI * 1.62, localIdx / cumulusCount);
      zOffset = (((localIdx * 19) % 100) / 100 - 0.5) * 0.01;
    }

    const baseScale = 0.85 + (((i * 23) % 100) / 100) * 0.3;
    granulosaData.push({
      ringIndex,
      radius,
      angle,
      zOffset,
      baseScale,
      phaseOffset: (i * 0.58) % (Math.PI * 2),
    });

    _dummy.position.set(
      Math.cos(angle) * radius,
      Math.sin(angle) * radius,
      zOffset,
    );
    _dummy.scale.setScalar(baseScale);
    _dummy.updateMatrix();
    granulosaInstancedMesh.setMatrixAt(i, _dummy.matrix);

    SCRATCH_COLOR.copy(FOLLICLE_ROSE).lerp(
      FOLLICLE_VIOLET,
      ringIndex === 0 ? 0.32 : ringIndex === 1 ? 0.58 : 0.18,
    );
    granulosaInstancedMesh.setColorAt(i, SCRATCH_COLOR);
  }
  granulosaInstancedMesh.instanceMatrix.needsUpdate = true;
  if (granulosaInstancedMesh.instanceColor) {
    granulosaInstancedMesh.instanceColor.needsUpdate = true;
  }
  granulosaInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.15,
  );
  microRoot.add(granulosaInstancedMesh);

  // 4. Radiant Pearlescent-Gold Central Oocyte & Delicate Glowing Zona Pellucida
  const oocyteGroup = new THREE.Group();
  oocyteGroup.name = 'CentralOocyteGroup';
  oocyteGroup.position.set(-0.008, -0.006, 0.004);
  microRoot.add(oocyteGroup);

  const oocyteMat = new THREE.MeshPhysicalMaterial({
    color: OOCYTE_PEARL_GOLD.clone(),
    emissive: OOCYTE_ROSE_GLOW.clone(),
    emissiveIntensity: 0.95,
    roughness: 0.14,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: 0.96,
    depthWrite: true,
  });
  oocyteMat.userData = { lodBaseOpacity: 0.96, lodSolidDepthWrite: true };

  const oocyteGeo = new THREE.SphereGeometry(
    0.02,
    preset.sphereSegs,
    preset.sphereSegs,
  );
  const oocyteMesh = new THREE.Mesh(oocyteGeo, oocyteMat);
  oocyteMesh.name = 'CentralOocyte';
  oocyteGroup.add(oocyteMesh);

  const zonaMat = new THREE.MeshPhysicalMaterial({
    color: ZONA_PELLUCIDA_GOLD.clone(),
    emissive: OOCYTE_PEARL_GOLD.clone(),
    emissiveIntensity: 1.2,
    roughness: 0.12,
    metalness: 0.05,
    clearcoat: 0.95,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  zonaMat.userData = { lodBaseOpacity: 0.42, lodSolidDepthWrite: false };

  const zonaGeo = new THREE.SphereGeometry(
    0.026,
    preset.sphereSegs,
    preset.sphereSegs,
  );
  const zonaPellucidaMesh = new THREE.Mesh(zonaGeo, zonaMat);
  zonaPellucidaMesh.name = 'ZonaPellucidaHalo';
  oocyteGroup.add(zonaPellucidaMesh);

  stampReproductiveMicroAnatomyId(oocyteGroup, anatomyId, 5);

  // 5. Hormonal & Follicular Fluid Shimmer Motes (`InstancedMesh`)
  const moteGeo = new THREE.SphereGeometry(
    0.0021,
    Math.max(6, Math.floor(preset.sphereSegs * 0.35)),
    Math.max(6, Math.floor(preset.sphereSegs * 0.35)),
  );
  const moteMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: OOCYTE_PEARL_GOLD.clone(),
    emissiveIntensity: 1.65,
    roughness: 0.14,
    metalness: 0.04,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  moteMat.userData = { lodBaseOpacity: 0.92, lodSolidDepthWrite: false };

  const moteInstancedMesh = new THREE.InstancedMesh(
    moteGeo,
    moteMat,
    preset.follicularMoteCount,
  );
  moteInstancedMesh.name = 'FollicleHormoneMotesMesh';
  moteInstancedMesh.userData = {
    anatomyId,
    systemId: 'reproductive',
    isDynamic: true,
  };
  moteInstancedMesh.frustumCulled = false;
  moteInstancedMesh.renderOrder = 6;

  const moteData: FollicularMoteData[] = [];
  for (let i = 0; i < preset.follicularMoteCount; i += 1) {
    const radius = lerp(0.028, 0.068, ((i * 37) % 100) / 100);
    const angle = (i * 2.39996) % (Math.PI * 2);
    const zOffset = ((((i * 29) % 100) / 100) - 0.5) * 0.024;
    const baseScale = 0.72 + (((i * 19) % 100) / 100) * 0.45;

    moteData.push({
      radius,
      angle,
      zOffset,
      phase: (i / preset.follicularMoteCount) % 1,
      speed: 0.25 + (((i * 31) % 100) / 100) * 0.22,
      baseScale,
    });

    SCRATCH_COLOR.copy(i % 2 === 0 ? OOCYTE_PEARL_GOLD : FOLLICLE_VIOLET);
    moteInstancedMesh.setColorAt(i, SCRATCH_COLOR);

    _dummy.position.set(
      Math.cos(angle) * radius,
      Math.sin(angle) * radius,
      zOffset,
    );
    _dummy.scale.setScalar(baseScale);
    _dummy.updateMatrix();
    moteInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  moteInstancedMesh.instanceMatrix.needsUpdate = true;
  if (moteInstancedMesh.instanceColor) {
    moteInstancedMesh.instanceColor.needsUpdate = true;
  }
  moteInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.15,
  );
  microRoot.add(moteInstancedMesh);

  const refs: FemaleFollicleRefs = {
    sex: 'female',
    elapsed: 0,
    visualOvulatory: 0,
    visualLuteal: 0,
    visualDeficit: 0,
    microRoot,
    thecaGroup,
    oocyteGroup,
    oocyteMesh,
    zonaPellucidaMesh,
    antrumMesh,
    thecaMat,
    thecaRimMat,
    antrumMat,
    oocyteMat,
    zonaMat,
    granulosaInstancedMesh,
    granulosaMat,
    granulosaData,
    moteInstancedMesh,
    moteMat,
    moteData,
  };

  rootGroup.userData.reproductiveMicroRefs = refs;
}

// ===========================================================================
// MALE BUILDER — SEMINIFEROUS TUBULE & LEYDIG CELLS (`seminiferous_tubule`)
// ===========================================================================
function buildMaleSeminiferousTubule(
  preset: ReproductiveMicroQualityPreset,
  rootGroup: THREE.Group,
): void {
  const anatomyId = 'seminiferous_tubule';
  rootGroup.userData.anatomyId = anatomyId;

  const microRoot = new THREE.Group();
  microRoot.name = 'SeminiferousTubuleHeroRoot';
  microRoot.rotation.set(0.24, -0.24, 0.06);
  microRoot.userData = {
    isDynamic: true,
    systemId: 'reproductive',
    anatomyId,
  };
  rootGroup.add(microRoot);

  // 1. Translucent Cyan-Indigo Layered Tubular Wall Cutaway (#38bdf8 / #6366f1)
  const wallGroup = new THREE.Group();
  wallGroup.name = 'SeminiferousTubuleWallGroup';
  microRoot.add(wallGroup);

  const outerWallMat = new THREE.MeshPhysicalMaterial({
    color: TUBULE_INDIGO.clone(),
    emissive: TUBULE_WALL_DEEP.clone(),
    emissiveIntensity: 0.42,
    roughness: 0.22,
    metalness: 0.06,
    clearcoat: 0.78,
    transparent: true,
    opacity: 0.28,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  outerWallMat.userData = { lodBaseOpacity: 0.28, lodSolidDepthWrite: false };

  const innerWallMat = new THREE.MeshPhysicalMaterial({
    color: TUBULE_CYAN.clone(),
    emissive: TUBULE_INDIGO.clone(),
    emissiveIntensity: 0.52,
    roughness: 0.2,
    metalness: 0.05,
    clearcoat: 0.82,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  innerWallMat.userData = { lodBaseOpacity: 0.34, lodSolidDepthWrite: false };

  const tubuleRadius = 0.068;
  const tubuleLength = 0.19;

  // Cutaway outer basement membrane sleeve open toward the front viewer
  const outerGeo = new THREE.CylinderGeometry(
    tubuleRadius,
    tubuleRadius,
    tubuleLength,
    preset.tubeSegs,
    1,
    true,
    0.3 * Math.PI,
    1.4 * Math.PI,
  );
  outerGeo.rotateZ(Math.PI / 2);
  const outerMesh = new THREE.Mesh(outerGeo, outerWallMat);
  outerMesh.name = 'TubuleBasementMembrane';
  wallGroup.add(outerMesh);

  // Inner germinal epithelium layer
  const innerGeo = new THREE.CylinderGeometry(
    tubuleRadius * 0.88,
    tubuleRadius * 0.88,
    tubuleLength * 0.98,
    preset.tubeSegs,
    1,
    true,
    0.32 * Math.PI,
    1.36 * Math.PI,
  );
  innerGeo.rotateZ(Math.PI / 2);
  const innerMesh = new THREE.Mesh(innerGeo, innerWallMat);
  innerMesh.name = 'GerminalEpitheliumLayer';
  wallGroup.add(innerMesh);

  const rimMat = new THREE.MeshStandardMaterial({
    color: TUBULE_CYAN.clone(),
    emissive: TUBULE_CYAN.clone(),
    emissiveIntensity: 0.92,
    roughness: 0.22,
    metalness: 0.1,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
  });
  rimMat.userData = { lodBaseOpacity: 0.72, lodSolidDepthWrite: false };

  const endOffsets = [-tubuleLength * 0.49, 0, tubuleLength * 0.49];
  for (let i = 0; i < endOffsets.length; i += 1) {
    const ringGeo = new THREE.TorusGeometry(
      tubuleRadius * 0.94,
      0.002,
      8,
      preset.tubeSegs,
      1.4 * Math.PI,
    );
    ringGeo.rotateY(Math.PI / 2);
    ringGeo.rotateX(0.7 * Math.PI);
    const ringMesh = new THREE.Mesh(ringGeo, rimMat);
    ringMesh.position.x = endOffsets[i];
    wallGroup.add(ringMesh);
  }

  stampReproductiveMicroAnatomyId(wallGroup, anatomyId, 2);

  // 2. Glowing Sertoli Support Columns Lining the Tubular Wall (`InstancedMesh`)
  const sertoliGeo = new THREE.CylinderGeometry(
    0.0028,
    0.0052,
    0.032,
    Math.max(8, Math.floor(preset.sphereSegs * 0.45)),
    1,
  );
  const sertoliMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: TUBULE_CYAN.clone(),
    emissiveIntensity: 0.78,
    roughness: 0.2,
    metalness: 0.06,
    clearcoat: 0.8,
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
  });
  sertoliMat.userData = { lodBaseOpacity: 0.84, lodSolidDepthWrite: false };

  const sertoliInstancedMesh = new THREE.InstancedMesh(
    sertoliGeo,
    sertoliMat,
    preset.sertoliCount,
  );
  sertoliInstancedMesh.name = 'SertoliSupportColumnsMesh';
  sertoliInstancedMesh.userData = {
    anatomyId,
    systemId: 'reproductive',
    isDynamic: true,
  };
  sertoliInstancedMesh.frustumCulled = false;
  sertoliInstancedMesh.renderOrder = 4;

  const sertoliData: SertoliColumnData[] = [];
  const axialRows = 4;
  const colsPerRow = Math.ceil(preset.sertoliCount / axialRows);

  for (let i = 0; i < preset.sertoliCount; i += 1) {
    const rowIdx = Math.floor(i / colsPerRow);
    const colIdx = i % colsPerRow;
    const axialFrac = axialRows <= 1 ? 0.5 : rowIdx / (axialRows - 1);
    const axialX = lerp(-0.072, 0.072, axialFrac);
    // Span only the cutaway arc (0.35*PI to 1.65*PI around X) so front cutaway stays open
    const arcFrac = colsPerRow <= 1 ? 0.5 : colIdx / (colsPerRow - 1);
    const angle = lerp(0.36 * Math.PI, 1.64 * Math.PI, arcFrac) + (rowIdx % 2) * 0.14;
    const baseRadius = tubuleRadius * 0.64;
    const baseScale = 0.88 + (((i * 19) % 100) / 100) * 0.24;

    sertoliData.push({
      angle,
      axialX,
      baseRadius,
      baseScale,
      phaseOffset: (i * 0.61) % (Math.PI * 2),
    });

    const ny = -Math.sin(angle);
    const nz = -Math.cos(angle);
    _vecA.set(0, ny, nz).normalize();
    _quat.setFromUnitVectors(_upAxis, _vecA);

    _dummy.position.set(
      axialX,
      Math.sin(angle) * baseRadius,
      Math.cos(angle) * baseRadius,
    );
    _dummy.quaternion.copy(_quat);
    _dummy.scale.setScalar(baseScale);
    _dummy.updateMatrix();
    sertoliInstancedMesh.setMatrixAt(i, _dummy.matrix);

    SCRATCH_COLOR.copy(SERTOLI_SKY).lerp(TUBULE_INDIGO, (i % 3) * 0.22);
    sertoliInstancedMesh.setColorAt(i, SCRATCH_COLOR);
  }
  sertoliInstancedMesh.instanceMatrix.needsUpdate = true;
  if (sertoliInstancedMesh.instanceColor) {
    sertoliInstancedMesh.instanceColor.needsUpdate = true;
  }
  sertoliInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.16,
  );
  microRoot.add(sertoliInstancedMesh);

  // 3. Peripheral Amber Leydig Cells Pulsing with Testosterone Shimmer (`InstancedMesh`)
  const leydigGeo = new THREE.DodecahedronGeometry(0.0078, 1);
  leydigGeo.scale(1.15, 0.92, 0.98);
  const leydigMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: LEYDIG_AMBER.clone(),
    emissiveIntensity: 1.05,
    roughness: 0.2,
    metalness: 0.08,
    clearcoat: 0.82,
    transparent: true,
    opacity: 0.94,
    depthWrite: true,
  });
  leydigMat.userData = { lodBaseOpacity: 0.94, lodSolidDepthWrite: true };

  const leydigInstancedMesh = new THREE.InstancedMesh(
    leydigGeo,
    leydigMat,
    preset.leydigCount,
  );
  leydigInstancedMesh.name = 'InterstitialLeydigCellsMesh';
  leydigInstancedMesh.userData = {
    anatomyId,
    systemId: 'reproductive',
    isDynamic: true,
  };
  leydigInstancedMesh.frustumCulled = false;
  leydigInstancedMesh.renderOrder = 5;

  const leydigData: LeydigCellData[] = [];
  for (let i = 0; i < preset.leydigCount; i += 1) {
    // Cluster outside the tubule along top/bottom/back interstitial stroma
    const cluster = i % 3;
    const angle =
      cluster === 0
        ? lerp(0.45 * Math.PI, 0.72 * Math.PI, ((i * 29) % 100) / 100)
        : cluster === 1
          ? lerp(1.28 * Math.PI, 1.55 * Math.PI, ((i * 37) % 100) / 100)
          : lerp(0.85 * Math.PI, 1.15 * Math.PI, ((i * 43) % 100) / 100);
    const axialX = lerp(-0.078, 0.078, ((i * 53) % 100) / 100);
    const radialDist = tubuleRadius + 0.011 + (((i * 17) % 100) / 100) * 0.008;
    const baseScale = 0.85 + (((i * 23) % 100) / 100) * 0.35;

    leydigData.push({
      angle,
      axialX,
      radialDist,
      baseScale,
      phaseOffset: (i * 0.72) % (Math.PI * 2),
    });

    _dummy.position.set(
      axialX,
      Math.sin(angle) * radialDist,
      Math.cos(angle) * radialDist,
    );
    _dummy.rotation.set(i * 0.4, i * 0.7, 0);
    _dummy.scale.setScalar(baseScale);
    _dummy.updateMatrix();
    leydigInstancedMesh.setMatrixAt(i, _dummy.matrix);

    SCRATCH_COLOR.copy(LEYDIG_AMBER).lerp(LEYDIG_GOLD, (i % 3) * 0.32);
    leydigInstancedMesh.setColorAt(i, SCRATCH_COLOR);
  }
  leydigInstancedMesh.instanceMatrix.needsUpdate = true;
  if (leydigInstancedMesh.instanceColor) {
    leydigInstancedMesh.instanceColor.needsUpdate = true;
  }
  leydigInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.18,
  );
  microRoot.add(leydigInstancedMesh);

  // 4. Maturing Germ-Cell Motes Drifting Gently Toward the Central Lumen (`InstancedMesh`)
  const germGeo = new THREE.SphereGeometry(
    0.0024,
    Math.max(6, Math.floor(preset.sphereSegs * 0.35)),
    Math.max(6, Math.floor(preset.sphereSegs * 0.35)),
  );
  const germMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: TUBULE_CYAN.clone(),
    emissiveIntensity: 1.55,
    roughness: 0.14,
    metalness: 0.05,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
  });
  germMat.userData = { lodBaseOpacity: 0.94, lodSolidDepthWrite: false };

  const germInstancedMesh = new THREE.InstancedMesh(
    germGeo,
    germMat,
    preset.germMoteCount,
  );
  germInstancedMesh.name = 'MaturingGermCellMotesMesh';
  germInstancedMesh.userData = {
    anatomyId,
    systemId: 'reproductive',
    isDynamic: true,
  };
  germInstancedMesh.frustumCulled = false;
  germInstancedMesh.renderOrder = 6;

  const germData: GermMoteData[] = [];
  for (let i = 0; i < preset.germMoteCount; i += 1) {
    const angle = lerp(0.35 * Math.PI, 1.65 * Math.PI, ((i * 37) % 100) / 100);
    const axialX = lerp(-0.075, 0.075, ((i * 53) % 100) / 100);
    const baseScale = 0.78 + (((i * 29) % 100) / 100) * 0.38;

    germData.push({
      angle,
      axialX,
      phase: (i / preset.germMoteCount) % 1,
      speed: 0.18 + (((i * 31) % 100) / 100) * 0.16,
      baseScale,
    });

    SCRATCH_COLOR.copy(GERM_MOTE_CYAN).lerp(
      i % 4 === 0 ? LEYDIG_GOLD : TUBULE_CYAN,
      0.32,
    );
    germInstancedMesh.setColorAt(i, SCRATCH_COLOR);

    _dummy.position.set(axialX, 0, 0);
    _dummy.scale.setScalar(baseScale);
    _dummy.updateMatrix();
    germInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  germInstancedMesh.instanceMatrix.needsUpdate = true;
  if (germInstancedMesh.instanceColor) {
    germInstancedMesh.instanceColor.needsUpdate = true;
  }
  germInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.16,
  );
  microRoot.add(germInstancedMesh);

  const refs: MaleTubuleRefs = {
    sex: 'male',
    elapsed: 0,
    visualTestosterone: 0.78,
    visualDeficit: 0,
    microRoot,
    outerWallMat,
    innerWallMat,
    rimMat,
    sertoliInstancedMesh,
    sertoliMat,
    sertoliData,
    leydigInstancedMesh,
    leydigMat,
    leydigData,
    germInstancedMesh,
    germMat,
    germData,
  };

  rootGroup.userData.reproductiveMicroRefs = refs;
}

/**
 * Procedural Sex-Specific Reproductive Tissue Micro Scene (`src/scene/systems/reproductiveMicro.ts`):
 * - Female (`ovarian_follicle`): Translucent rose-violet concentric granulosa cell ring,
 *   fluid-filled antrum cavity, and radiant pearlescent-gold central oocyte + zona pellucida
 *   reacting live to `femaleCyclePhase` (`follicular` / `ovulatory` / `luteal`) & hormone deficit.
 * - Male (`seminiferous_tubule`): Translucent cyan-indigo layered tubular cutaway lined with
 *   Sertoli support columns, peripheral amber Leydig cells, and maturing germ-cell motes
 *   drifting toward the central lumen, scaling cleanly with `testosteroneLevel`.
 */
export function buildReproductiveMicro(
  quality: GraphicsQuality,
  sex: AnatomySex = 'male',
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];

  const rootGroup = new THREE.Group();
  rootGroup.name = `ReproductiveMicro_${sex}`;
  rootGroup.position.copy(DEFAULT_FOCUS_POS);
  rootGroup.userData = {
    systemId: 'reproductive',
    anatomyId: sex === 'female' ? 'ovarian_follicle' : 'seminiferous_tubule',
  };

  if (sex === 'female') {
    buildFemaleOvarianFollicle(preset, rootGroup);
  } else {
    buildMaleSeminiferousTubule(preset, rootGroup);
  }

  updateReproductiveMicro(rootGroup, 0, 0, null);
  return rootGroup;
}

function updateFemaleOvarianFollicle(
  refs: FemaleFollicleRefs,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null,
): void {
  const safeDt = dt > 0 ? Math.min(dt, 0.1) : 0;

  const isDeadOrArrest =
    physiologyEngine.isDeceased ||
    physiologyEngine.ecgRhythm === 'arrest' ||
    physiologyEngine.status === 'arrest' ||
    physiologyEngine.bpm <= 0;

  const effectivePulse = isDeadOrArrest ? 0 : pulse;
  const phase = physiologyEngine.femaleCyclePhase;
  const estrogen = physiologyEngine.estrogenLevel;
  const progesterone = physiologyEngine.progesteroneLevel;

  const targetOvulatory =
    !isDeadOrArrest && phase === 'ovulatory' ? 1.0 : 0.0;
  const targetLuteal = !isDeadOrArrest && phase === 'luteal' ? 1.0 : 0.0;
  const isHormoneDeficit = estrogen < 42 && progesterone < 26;
  const targetDeficit = isDeadOrArrest
    ? 1.0
    : isHormoneDeficit
      ? 0.85
      : 0.0;

  if (safeDt > 0) {
    refs.visualOvulatory = THREE.MathUtils.damp(
      refs.visualOvulatory,
      targetOvulatory,
      4.0,
      safeDt,
    );
    refs.visualLuteal = THREE.MathUtils.damp(
      refs.visualLuteal,
      targetLuteal,
      3.8,
      safeDt,
    );
    refs.visualDeficit = THREE.MathUtils.damp(
      refs.visualDeficit,
      targetDeficit,
      4.2,
      safeDt,
    );
  } else {
    refs.visualOvulatory = targetOvulatory;
    refs.visualLuteal = targetLuteal;
    refs.visualDeficit = targetDeficit;
  }

  const ovulatory = refs.visualOvulatory;
  const luteal = refs.visualLuteal;
  const deficit = refs.visualDeficit;

  if (!isDeadOrArrest) {
    refs.elapsed += safeDt;
  }

  refs.microRoot.position.set(
    0,
    Math.sin(refs.elapsed * 0.82) * 0.002,
    0,
  );
  refs.microRoot.rotation.y = -0.18 + Math.sin(refs.elapsed * 0.24) * 0.05;

  const isSelected =
    selectedAnatomyId === 'ovarian_follicle' ||
    selectedAnatomyId === 'reproductive' ||
    selectedAnatomyId === 'ovaries' ||
    selectedAnatomyId === 'uterus' ||
    selectedAnatomyId === 'fallopian_tubes';

  const vitalityMult = isDeadOrArrest ? 0.14 : lerp(1.0, 0.34, deficit);
  const ovulatoryPulse = isDeadOrArrest
    ? 0
    : ovulatory * (0.5 + 0.5 * Math.sin(refs.elapsed * 3.8));

  // Follicle expansion at ovulation; gentle inward luteal folding during corpus luteum phase
  const follicleScale =
    1.0 + ovulatory * 0.09 + ovulatoryPulse * 0.03 - luteal * 0.05;
  refs.thecaGroup.scale.setScalar(follicleScale);
  refs.antrumMesh.scale.setScalar(
    1.0 + ovulatory * 0.14 - luteal * 0.16,
  );

  // Central oocyte & zona pellucida radiant expansion at ovulation
  const oocyteScale =
    1.0 +
    ovulatory * 0.16 +
    ovulatoryPulse * 0.06 -
    luteal * 0.08 +
    effectivePulse * 0.025;
  refs.oocyteGroup.scale.setScalar(oocyteScale);

  // Materials color shift: Follicular (rose-violet) -> Ovulatory (radiant gold-rose) -> Luteal (warm amber corpus luteum)
  _colorA
    .copy(FOLLICLE_ROSE)
    .lerp(OOCYTE_ROSE_GLOW, ovulatory * 0.45)
    .lerp(CORPUS_LUTEUM_AMBER, luteal * 0.78);
  if (isSelected) {
    _colorA.lerp(SELECTION_TINT_WHITE, 0.2);
  }
  if (deficit > 0.15) {
    _colorA.lerp(DEFICIT_DIM_SLATE, deficit * 0.55);
  }
  refs.thecaMat.color.copy(_colorA);
  refs.thecaMat.emissive
    .copy(FOLLICLE_THECA_DEEP)
    .lerp(CORPUS_LUTEUM_AMBER, luteal * 0.52);
  refs.thecaMat.emissiveIntensity =
    (0.38 + ovulatory * 0.42 + luteal * 0.35 + effectivePulse * 0.15) *
    vitalityMult;

  refs.thecaRimMat.color
    .copy(FOLLICLE_VIOLET)
    .lerp(CORPUS_LUTEUM_GOLD, luteal * 0.72);
  refs.thecaRimMat.emissiveIntensity =
    (0.75 + ovulatory * 0.55 + luteal * 0.35) * vitalityMult;

  refs.antrumMat.color
    .copy(ANTRUM_LAVENDER)
    .lerp(CORPUS_LUTEUM_GOLD, luteal * 0.45);
  refs.antrumMat.emissiveIntensity =
    (0.45 + ovulatory * 0.5 + (isSelected ? 0.2 : 0)) * vitalityMult;

  refs.oocyteMat.emissive
    .copy(OOCYTE_ROSE_GLOW)
    .lerp(OOCYTE_PEARL_GOLD, ovulatory * 0.65);
  refs.oocyteMat.emissiveIntensity =
    (0.9 + ovulatory * 0.85 + ovulatoryPulse * 0.35 + (isSelected ? 0.25 : 0)) *
    vitalityMult;

  refs.zonaMat.emissive
    .copy(OOCYTE_PEARL_GOLD)
    .lerp(ZONA_PELLUCIDA_GOLD, ovulatory * 0.8);
  refs.zonaMat.emissiveIntensity =
    (1.05 + ovulatory * 0.95 + ovulatoryPulse * 0.4) * vitalityMult;

  // Granulosa cells ring: golden-amber shift during luteal transformation
  refs.granulosaMat.emissive
    .copy(FOLLICLE_ROSE)
    .lerp(CORPUS_LUTEUM_AMBER, luteal * 0.72)
    .lerp(OOCYTE_PEARL_GOLD, ovulatory * 0.25);
  refs.granulosaMat.emissiveIntensity =
    (0.55 + ovulatory * 0.48 + luteal * 0.42) * vitalityMult;

  for (let i = 0; i < refs.granulosaData.length; i += 1) {
    const cell = refs.granulosaData[i];
    const wave = isDeadOrArrest
      ? 0
      : 0.5 +
        0.5 * Math.sin(refs.elapsed * (2.0 + ovulatory * 1.8) + cell.phaseOffset);

    // Luteal cells fold subtly inward and plump into luteal cells
    const r = cell.radius * (1.0 + ovulatory * 0.07 - luteal * 0.08);
    const cScale =
      cell.baseScale *
      (1.0 + luteal * 0.14 + ovulatory * 0.06 * wave) *
      lerp(1.0, 0.86, deficit);

    _dummy.position.set(
      Math.cos(cell.angle) * r,
      Math.sin(cell.angle) * r,
      cell.zOffset,
    );
    _dummy.rotation.set(0, 0, cell.angle);
    _dummy.scale.setScalar(cScale);
    _dummy.updateMatrix();
    refs.granulosaInstancedMesh.setMatrixAt(i, _dummy.matrix);

    SCRATCH_COLOR.copy(FOLLICLE_ROSE)
      .lerp(
        FOLLICLE_VIOLET,
        cell.ringIndex === 0 ? 0.3 : cell.ringIndex === 1 ? 0.55 : 0.15,
      )
      .lerp(
        cell.ringIndex === 2 ? OOCYTE_PEARL_GOLD : CORPUS_LUTEUM_GOLD,
        luteal * 0.78 + ovulatory * 0.2,
      );
    if (deficit > 0.15) {
      SCRATCH_COLOR.lerp(DEFICIT_DIM_SLATE, deficit * 0.52);
    }
    refs.granulosaInstancedMesh.setColorAt(i, SCRATCH_COLOR);
  }
  refs.granulosaInstancedMesh.instanceMatrix.needsUpdate = true;
  if (refs.granulosaInstancedMesh.instanceColor) {
    refs.granulosaInstancedMesh.instanceColor.needsUpdate = true;
  }

  // Follicular hormonal shimmer motes orbiting gently in the antrum
  const moteSpeedMult = isDeadOrArrest
    ? 0
    : (0.65 + ovulatory * 0.95 + luteal * 0.3) * lerp(1.0, 0.22, deficit);

  refs.moteMat.emissive
    .copy(OOCYTE_PEARL_GOLD)
    .lerp(CORPUS_LUTEUM_AMBER, luteal * 0.65);
  refs.moteMat.emissiveIntensity = isDeadOrArrest
    ? 0.12
    : (1.2 + ovulatory * 0.95 + luteal * 0.45) * vitalityMult;

  for (let i = 0; i < refs.moteData.length; i += 1) {
    const m = refs.moteData[i];
    m.phase = (m.phase + safeDt * m.speed * moteSpeedMult) % 1;

    const orbitAngle = m.angle + m.phase * Math.PI * 2;
    const r =
      m.radius *
      (1.0 + ovulatory * 0.08 - luteal * 0.06) +
      Math.sin(m.phase * Math.PI * 2 + i) * 0.003;
    const envelope = 0.65 + 0.35 * Math.sin(m.phase * Math.PI * 2);

    _dummy.position.set(
      Math.cos(orbitAngle) * r,
      Math.sin(orbitAngle) * r,
      m.zOffset,
    );
    _dummy.scale.setScalar(
      isDeadOrArrest
        ? m.baseScale * 0.25
        : m.baseScale * envelope * (0.85 + ovulatory * 0.35) * lerp(1.0, 0.45, deficit),
    );
    _dummy.updateMatrix();
    refs.moteInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  refs.moteInstancedMesh.instanceMatrix.needsUpdate = true;

  SCRATCH_VEC3.set(ovulatory, luteal, deficit);
}

function updateMaleSeminiferousTubule(
  refs: MaleTubuleRefs,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null,
): void {
  const safeDt = dt > 0 ? Math.min(dt, 0.1) : 0;

  const isDeadOrArrest =
    physiologyEngine.isDeceased ||
    physiologyEngine.ecgRhythm === 'arrest' ||
    physiologyEngine.status === 'arrest' ||
    physiologyEngine.bpm <= 0;

  const effectivePulse = isDeadOrArrest ? 0 : pulse;
  const rawTestosterone = physiologyEngine.testosteroneLevel;
  const targetTestosterone = isDeadOrArrest
    ? 0
    : clamp01(rawTestosterone / 90);
  const targetDeficit = isDeadOrArrest
    ? 1.0
    : rawTestosterone < 50
      ? clamp01((55 - rawTestosterone) / 40)
      : 0.0;

  if (safeDt > 0) {
    refs.visualTestosterone = THREE.MathUtils.damp(
      refs.visualTestosterone,
      targetTestosterone,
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
    refs.visualTestosterone = targetTestosterone;
    refs.visualDeficit = targetDeficit;
  }

  const tLevel = refs.visualTestosterone;
  const deficit = refs.visualDeficit;

  if (!isDeadOrArrest) {
    refs.elapsed += safeDt;
  }

  refs.microRoot.position.set(
    0,
    Math.sin(refs.elapsed * 0.85) * 0.002,
    0,
  );
  refs.microRoot.rotation.y = -0.24 + Math.sin(refs.elapsed * 0.24) * 0.05;

  const isSelected =
    selectedAnatomyId === 'seminiferous_tubule' ||
    selectedAnatomyId === 'reproductive' ||
    selectedAnatomyId === 'male_gonads' ||
    selectedAnatomyId === 'vas_deferens' ||
    selectedAnatomyId === 'prostate_gland';

  const vitalityMult = isDeadOrArrest
    ? 0.14
    : lerp(0.32, 1.08, tLevel) * lerp(1.0, 0.45, deficit);

  // 1. Tubular Wall & Rim Materials
  _colorA.copy(TUBULE_CYAN).lerp(TUBULE_INDIGO, 0.35);
  if (isSelected) {
    _colorA.lerp(SELECTION_TINT_WHITE, 0.22);
  }
  if (deficit > 0.15) {
    _colorA.lerp(DEFICIT_DIM_SLATE, deficit * 0.55);
  }
  refs.innerWallMat.color.copy(_colorA);
  refs.outerWallMat.emissiveIntensity =
    (0.36 + tLevel * 0.3 + effectivePulse * 0.12) * vitalityMult;
  refs.innerWallMat.emissiveIntensity =
    (0.45 + tLevel * 0.38 + (isSelected ? 0.2 : 0)) * vitalityMult;
  refs.rimMat.emissiveIntensity =
    (0.75 + tLevel * 0.45) * vitalityMult;

  // 2. Sertoli Support Columns
  refs.sertoliMat.emissiveIntensity =
    (0.65 + tLevel * 0.55 + effectivePulse * 0.15) * vitalityMult;

  for (let i = 0; i < refs.sertoliData.length; i += 1) {
    const col = refs.sertoliData[i];
    const wave = isDeadOrArrest
      ? 0
      : 0.5 + 0.5 * Math.sin(refs.elapsed * 2.2 + col.phaseOffset);

    const ny = -Math.sin(col.angle);
    const nz = -Math.cos(col.angle);
    _vecA.set(0, ny, nz).normalize();
    _quat.setFromUnitVectors(_upAxis, _vecA);

    _dummy.position.set(
      col.axialX,
      Math.sin(col.angle) * col.baseRadius,
      Math.cos(col.angle) * col.baseRadius,
    );
    _dummy.quaternion.copy(_quat);
    _dummy.scale.set(
      col.baseScale,
      col.baseScale * (0.94 + wave * 0.1 * tLevel),
      col.baseScale,
    );
    _dummy.updateMatrix();
    refs.sertoliInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  refs.sertoliInstancedMesh.instanceMatrix.needsUpdate = true;

  // 3. Peripheral Amber Leydig Cells Pulsing with Testosterone Shimmer
  _colorB.copy(LEYDIG_AMBER).lerp(LEYDIG_GOLD, tLevel * 0.55);
  if (deficit > 0.15) {
    _colorB.lerp(DEFICIT_DIM_SLATE, deficit * 0.58);
  }
  refs.leydigMat.emissive.copy(_colorB);
  refs.leydigMat.emissiveIntensity =
    (0.55 + tLevel * 1.15 + effectivePulse * 0.22) * vitalityMult;

  for (let i = 0; i < refs.leydigData.length; i += 1) {
    const lc = refs.leydigData[i];
    const shimmer = isDeadOrArrest
      ? 0
      : 0.5 +
        0.5 * Math.sin(refs.elapsed * (2.4 + tLevel * 2.6) + lc.phaseOffset);

    const lScale =
      lc.baseScale *
      (0.88 + tLevel * 0.24 + shimmer * 0.12 * tLevel) *
      lerp(1.0, 0.72, deficit);

    _dummy.position.set(
      lc.axialX,
      Math.sin(lc.angle) * lc.radialDist,
      Math.cos(lc.angle) * lc.radialDist,
    );
    _dummy.rotation.set(i * 0.4 + refs.elapsed * 0.15, i * 0.7, 0);
    _dummy.scale.setScalar(lScale);
    _dummy.updateMatrix();
    refs.leydigInstancedMesh.setMatrixAt(i, _dummy.matrix);

    SCRATCH_COLOR.copy(LEYDIG_AMBER).lerp(
      LEYDIG_GOLD,
      shimmer * (0.3 + tLevel * 0.6),
    );
    if (deficit > 0.15) {
      SCRATCH_COLOR.lerp(DEFICIT_DIM_SLATE, deficit * 0.55);
    }
    refs.leydigInstancedMesh.setColorAt(i, SCRATCH_COLOR);
  }
  refs.leydigInstancedMesh.instanceMatrix.needsUpdate = true;
  if (refs.leydigInstancedMesh.instanceColor) {
    refs.leydigInstancedMesh.instanceColor.needsUpdate = true;
  }

  // 4. Maturing Germ-Cell Motes Drifting Gently Toward the Central Lumen
  const germSpeedMult = isDeadOrArrest
    ? 0
    : (0.45 + tLevel * 0.95) * lerp(1.0, 0.2, deficit);

  refs.germMat.emissiveIntensity = isDeadOrArrest
    ? 0.12
    : (0.95 + tLevel * 0.95) * vitalityMult;

  for (let i = 0; i < refs.germData.length; i += 1) {
    const g = refs.germData[i];
    g.phase = (g.phase + safeDt * g.speed * germSpeedMult) % 1;

    // Drift radially inward from the germinal epithelium (0.056) toward the central lumen (0.008)
    const r = lerp(0.056, 0.008, g.phase);
    const swirlAngle = g.angle + Math.sin(g.phase * Math.PI * 2 + i) * 0.12;
    const y = Math.sin(swirlAngle) * r;
    const z = Math.cos(swirlAngle) * r;
    const x = g.axialX + Math.sin(g.phase * Math.PI) * 0.006;

    const envelope = Math.sin(g.phase * Math.PI);
    const gScale = isDeadOrArrest
      ? g.baseScale * 0.25
      : g.baseScale *
        Math.max(0.25, envelope * 1.1) *
        (0.7 + tLevel * 0.45) *
        lerp(1.0, 0.4, deficit);

    _dummy.position.set(x, y, z);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.setScalar(gScale);
    _dummy.updateMatrix();
    refs.germInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  refs.germInstancedMesh.instanceMatrix.needsUpdate = true;

  SCRATCH_VEC3.set(tLevel, deficit, vitalityMult);
}

/**
 * Per-frame update for the Sex-Specific Reproductive Tissue Micro Scene
 * (strictly zero per-frame GC allocations).
 */
export function updateReproductiveMicro(
  group: THREE.Group,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null = null,
): void {
  const refs = group.userData.reproductiveMicroRefs as
    | ReproductiveMicroRefs
    | undefined;
  if (!refs) return;

  if (refs.sex === 'female') {
    updateFemaleOvarianFollicle(refs, dt, pulse, selectedAnatomyId);
  } else {
    updateMaleSeminiferousTubule(refs, dt, pulse, selectedAnatomyId);
  }
}
