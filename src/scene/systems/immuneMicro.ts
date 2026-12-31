import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';
import {
  SCRATCH_COLOR,
  SCRATCH_VEC3,
  freezeStaticTransforms,
} from '../memoryUtils';

interface ImmuneMicroQualityPreset {
  matrixFiberCount: number;
  matrixTubularSegs: number;
  matrixRadialSegs: number;
  cytokineCount: number;
  macrophageSegs: number;
  pseudopodCount: number;
  pseudopodRadialSegs: number;
  neutrophilCount: number;
  neutrophilSegs: number;
  tCellCount: number;
  tCellSegs: number;
  tCellSpikeCount: number;
  bCellCount: number;
  bCellSegs: number;
  bCellReceptorCount: number;
  antibodyCount: number;
  antibodyRadialSegs: number;
  particleSphereSegs: number;
  bacteriaPoolCount: number;
  bacteriaCapSegs: number;
  bacteriaRadialSegs: number;
  virusPoolCount: number;
  virusDetail: number;
  virusSpikeCount: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, ImmuneMicroQualityPreset> = {
  low: {
    matrixFiberCount: 6,
    matrixTubularSegs: 24,
    matrixRadialSegs: 5,
    cytokineCount: 44,
    macrophageSegs: 16,
    pseudopodCount: 7,
    pseudopodRadialSegs: 9,
    neutrophilCount: 3,
    neutrophilSegs: 14,
    tCellCount: 3,
    tCellSegs: 12,
    tCellSpikeCount: 12,
    bCellCount: 3,
    bCellSegs: 12,
    bCellReceptorCount: 8,
    antibodyCount: 42,
    antibodyRadialSegs: 5,
    particleSphereSegs: 6,
    bacteriaPoolCount: 16,
    bacteriaCapSegs: 4,
    bacteriaRadialSegs: 6,
    virusPoolCount: 16,
    virusDetail: 0,
    virusSpikeCount: 8,
  },
  medium: {
    matrixFiberCount: 8,
    matrixTubularSegs: 36,
    matrixRadialSegs: 6,
    cytokineCount: 72,
    macrophageSegs: 24,
    pseudopodCount: 8,
    pseudopodRadialSegs: 12,
    neutrophilCount: 4,
    neutrophilSegs: 18,
    tCellCount: 4,
    tCellSegs: 16,
    tCellSpikeCount: 16,
    bCellCount: 3,
    bCellSegs: 16,
    bCellReceptorCount: 10,
    antibodyCount: 72,
    antibodyRadialSegs: 6,
    particleSphereSegs: 8,
    bacteriaPoolCount: 26,
    bacteriaCapSegs: 5,
    bacteriaRadialSegs: 8,
    virusPoolCount: 26,
    virusDetail: 1,
    virusSpikeCount: 12,
  },
  high: {
    matrixFiberCount: 10,
    matrixTubularSegs: 48,
    matrixRadialSegs: 8,
    cytokineCount: 108,
    macrophageSegs: 32,
    pseudopodCount: 9,
    pseudopodRadialSegs: 16,
    neutrophilCount: 4,
    neutrophilSegs: 24,
    tCellCount: 4,
    tCellSegs: 22,
    tCellSpikeCount: 20,
    bCellCount: 4,
    bCellSegs: 22,
    bCellReceptorCount: 12,
    antibodyCount: 104,
    antibodyRadialSegs: 7,
    particleSphereSegs: 10,
    bacteriaPoolCount: 36,
    bacteriaCapSegs: 6,
    bacteriaRadialSegs: 10,
    virusPoolCount: 36,
    virusDetail: 1,
    virusSpikeCount: 16,
  },
};

const CHEST_FOCUS_POS = new THREE.Vector3(0, 1.25, 0.02);

// Bioluminescent palette for Phase 42 — System 9 Immune Microenvironment
const MATRIX_CALM_COLOR = new THREE.Color('#0d9488');
const MATRIX_CALM_EMISSIVE = new THREE.Color('#14b8a6');
const MATRIX_ALERT_COLOR = new THREE.Color('#d97706');
const MATRIX_ALERT_EMISSIVE = new THREE.Color('#f59e0b');

const CYTOKINE_CALM_EMERALD = new THREE.Color('#2dd4bf');
const CYTOKINE_CALM_CYAN = new THREE.Color('#38bdf8');
const CYTOKINE_ALERT_AMBER = new THREE.Color('#fbbf24');
const CYTOKINE_ALERT_EMERALD = new THREE.Color('#34d399');

const MACROPHAGE_TEAL_BASE = new THREE.Color('#14b8a6');
const MACROPHAGE_AQUA_SHEEN = new THREE.Color('#2dd4bf');
const MACROPHAGE_EMISSIVE = new THREE.Color('#0d9488');
const MACROPHAGE_NUCLEUS_COLOR = new THREE.Color('#5eead4');
const MACROPHAGE_NUCLEUS_EMISSIVE = new THREE.Color('#2dd4bf');
const MACROPHAGE_ALERT_GLOW = new THREE.Color('#34d399');

const NEUTROPHIL_SHELL_COLOR = new THREE.Color('#e0f2fe');
const NEUTROPHIL_SHELL_SHEEN = new THREE.Color('#38bdf8');
const NEUTROPHIL_SHELL_EMISSIVE = new THREE.Color('#0284c7');
const NEUTROPHIL_NUCLEUS_COLOR = new THREE.Color('#818cf8');
const NEUTROPHIL_NUCLEUS_EMISSIVE = new THREE.Color('#7c3aed');
const NEUTROPHIL_GRANULE_COLOR = new THREE.Color('#bae6fd');

const TCELL_MEMBRANE_COLOR = new THREE.Color('#6366f1');
const TCELL_MEMBRANE_SHEEN = new THREE.Color('#818cf8');
const TCELL_MEMBRANE_EMISSIVE = new THREE.Color('#4f46e5');
const TCELL_NUCLEUS_COLOR = new THREE.Color('#a5b4fc');
const TCELL_RECEPTOR_COLOR = new THREE.Color('#38bdf8');
const TCELL_RECEPTOR_EMISSIVE = new THREE.Color('#6366f1');

const BCELL_MEMBRANE_COLOR = new THREE.Color('#10b981');
const BCELL_MEMBRANE_SHEEN = new THREE.Color('#fbbf24');
const BCELL_MEMBRANE_EMISSIVE = new THREE.Color('#059669');
const BCELL_NUCLEUS_COLOR = new THREE.Color('#fde68a');
const BCELL_NUCLEUS_EMISSIVE = new THREE.Color('#f59e0b');
const BCELL_RECEPTOR_COLOR = new THREE.Color('#fbbf24');

const ANTIBODY_GOLD_COLOR = new THREE.Color('#fbbf24');
const ANTIBODY_LIGHT_GOLD = new THREE.Color('#fef08a');
const ANTIBODY_CYAN_COLOR = new THREE.Color('#22d3ee');

// Phase 43: Pathogen & Phagocytosis Bioluminescent Palette
const BACTERIA_LIME_COLOR = new THREE.Color('#84cc16');
const BACTERIA_AMBER_COLOR = new THREE.Color('#eab308');
const BACTERIA_EMISSIVE_COLOR = new THREE.Color('#a3e635');
const VIRUS_CRIMSON_COLOR = new THREE.Color('#f43f5e');
const VIRUS_MAGENTA_COLOR = new THREE.Color('#d946ef');
const VIRUS_EMISSIVE_COLOR = new THREE.Color('#fb7185');
const NEUTRALIZE_CYAN_COLOR = new THREE.Color('#22d3ee');
const NEUTRALIZE_GOLD_COLOR = new THREE.Color('#fbbf24');

const SELECTION_GLOW_CYAN = new THREE.Color('#22d3ee');
const SELECTION_GLOW_EMERALD = new THREE.Color('#34d399');
const SELECTION_TINT_WHITE = new THREE.Color('#f0f9ff');

// Module-level pre-allocated scratch helpers (strictly zero per-frame allocations)
const _dummy = new THREE.Object3D();
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecC = new THREE.Vector3();
const _vecD = new THREE.Vector3();
const _tangent = new THREE.Vector3();
const _quatA = new THREE.Quaternion();
const _quatB = new THREE.Quaternion();
const _upAxis = new THREE.Vector3(0, 1, 0);
const _emissiveScratch = new THREE.Color();
const _colorMixA = new THREE.Color();
const _colorMixB = new THREE.Color();
const _flashColorScratch = new THREE.Color();

const MACROPHAGE_HOME_POS = new THREE.Vector3(-0.014, -0.004, 0.004);
const NEUTROPHIL_CAPTURE_RADIUS = 0.0165;
const MACROPHAGE_CAPTURE_RADIUS = 0.0325;
const FLASH_POOL_COUNT = 10;

interface PseudopodRecord {
  pivot: THREE.Group;
  baseQuat: THREE.Quaternion;
  baseDir: THREE.Vector3;
  baseLengthScale: number;
  baseWidthScale: number;
  phaseOffset: number;
  swayAxis: THREE.Vector3;
}

interface NeutrophilRecord {
  group: THREE.Group;
  nucleusGroup: THREE.Group;
  curve: THREE.CatmullRomCurve3;
  phase: number;
  baseSpeed: number;
  wobblePhase: number;
  baseScale: number;
  currentPos: THREE.Vector3;
  chaseDir: THREE.Vector3;
  targetPathogenIdx: number;
  flashTimer: number;
}

interface TCellRecord {
  group: THREE.Group;
  orbitRadiusX: number;
  orbitRadiusY: number;
  orbitRadiusZ: number;
  orbitCenter: THREE.Vector3;
  orbitTiltX: number;
  orbitTiltZ: number;
  angle: number;
  baseAngularSpeed: number;
  spinSpeed: number;
  baseScale: number;
}

interface BCellRecord {
  group: THREE.Group;
  basePosition: THREE.Vector3;
  floatPhase: number;
  spinSpeed: number;
  baseScale: number;
}

interface AntibodyParticleRecord {
  sourceBCellIndex: number;
  phase: number;
  speed: number;
  emitDir: THREE.Vector3;
  spiralAxis: THREE.Vector3;
  spiralAmp: number;
  travelDist: number;
  spinSpeed: number;
  baseScale: number;
  goldCyanMix: number;
}

interface CytokineMoteRecord {
  basePos: THREE.Vector3;
  driftAmp: THREE.Vector3;
  driftFreq: number;
  phase: number;
  baseScale: number;
  tintMix: number;
}

interface PathogenInstanceRecord {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  homeOrbit: THREE.Vector3;
  phase: number;
  wriggleFreq: number;
  spinSpeed: number;
  baseScale: number;
  colorMix: number;
  state: 'inactive' | 'active' | 'engulfing';
  spawnFade: number;
  engulfProgress: number;
  capturedBy: 'macrophage' | 'neutrophil' | null;
  captorIndex: number;
  taggedAmount: number;
}

interface NeutralizationFlashRecord {
  active: boolean;
  pos: THREE.Vector3;
  age: number;
  duration: number;
  maxScale: number;
}

interface ImmuneMicroRefs {
  elapsed: number;
  patrolClock: number;
  visualInfectionNorm: number;
  visualActivationNorm: number;
  visualAntibodyBurst: number;
  lastPathogenType: 'none' | 'bacteria' | 'virus';
  macrophagePos: THREE.Vector3;
  macrophageTargetIdx: number;
  macrophageFlashTimer: number;
  microRoot: THREE.Group;
  matrixFiberMat: THREE.MeshPhysicalMaterial;
  cytokineInstancedMesh: THREE.InstancedMesh;
  cytokineMat: THREE.MeshStandardMaterial;
  cytokineRecords: CytokineMoteRecord[];
  macrophagePivot: THREE.Group;
  macrophageBodyMesh: THREE.Mesh;
  macrophageNucleusMesh: THREE.Mesh;
  macrophageOuterMat: THREE.MeshPhysicalMaterial;
  macrophageNucleusMat: THREE.MeshStandardMaterial;
  macrophagePhagosomeMat: THREE.MeshStandardMaterial;
  pseudopods: PseudopodRecord[];
  neutrophils: NeutrophilRecord[];
  neutrophilShellMat: THREE.MeshPhysicalMaterial;
  neutrophilNucleusMat: THREE.MeshStandardMaterial;
  neutrophilGranuleMat: THREE.MeshStandardMaterial;
  tCells: TCellRecord[];
  tCellMembraneMat: THREE.MeshPhysicalMaterial;
  tCellNucleusMat: THREE.MeshStandardMaterial;
  tCellReceptorMat: THREE.MeshStandardMaterial;
  bCells: BCellRecord[];
  bCellMembraneMat: THREE.MeshPhysicalMaterial;
  bCellNucleusMat: THREE.MeshStandardMaterial;
  bCellReceptorMat: THREE.MeshStandardMaterial;
  antibodyInstancedMesh: THREE.InstancedMesh;
  antibodyMat: THREE.MeshStandardMaterial;
  antibodyRecords: AntibodyParticleRecord[];
  bacteriaInstancedMesh: THREE.InstancedMesh;
  bacteriaMat: THREE.MeshStandardMaterial;
  bacteriaRecords: PathogenInstanceRecord[];
  virusInstancedMesh: THREE.InstancedMesh;
  virusMat: THREE.MeshStandardMaterial;
  virusRecords: PathogenInstanceRecord[];
  flashInstancedMesh: THREE.InstancedMesh;
  flashMat: THREE.MeshBasicMaterial;
  flashRecords: NeutralizationFlashRecord[];
  activeVirusIndices: number[];
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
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

function stampImmuneMicroAnatomyId(
  object: THREE.Object3D,
  anatomyId: string,
  renderOrder?: number,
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
    if (renderOrder !== undefined && child instanceof THREE.Mesh) {
      child.renderOrder = renderOrder;
    }
  });
}

/**
 * Creates a gently lobed organic amoeba body geometry for the Hero Macrophage.
 */
function createMacrophageBodyGeometry(segs: number): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.0285, segs, Math.max(12, Math.floor(segs * 0.8)));
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const len = Math.sqrt(x * x + y * y + z * z) || 1;
    const nx = x / len;
    const ny = y / len;
    const nz = z / len;

    const organicUndulation =
      1 +
      0.11 * Math.sin(nx * 3.8 + ny * 2.4) +
      0.08 * Math.cos(ny * 4.2 - nz * 3.1) +
      0.06 * Math.sin(nz * 4.6 + nx * 2.2);

    pos.setXYZ(
      i,
      x * organicUndulation * 1.12,
      y * organicUndulation * 0.94,
      z * organicUndulation * 1.04,
    );
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Creates a tapered, softly rounded amoeba pseudopod lobe aligned along +Y from origin.
 */
function createPseudopodGeometry(radialSegs: number): THREE.LatheGeometry {
  const profile: THREE.Vector2[] = [
    new THREE.Vector2(0.0004, 0.0),
    new THREE.Vector2(0.0096, 0.0025),
    new THREE.Vector2(0.0084, 0.0095),
    new THREE.Vector2(0.0064, 0.0175),
    new THREE.Vector2(0.0052, 0.024),
    new THREE.Vector2(0.0061, 0.0295), // Soft bulbous phagocytic tip
    new THREE.Vector2(0.0042, 0.0332),
    new THREE.Vector2(0.0004, 0.035),
  ];
  const geo = new THREE.LatheGeometry(profile, radialSegs);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a kidney/bean-shaped inner macrophage nucleus.
 */
function createMacrophageNucleusGeometry(segs: number): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.0115, segs, Math.max(8, Math.floor(segs * 0.75)));
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const len = Math.sqrt(x * x + y * y + z * z) || 1;
    const nx = x / len;
    const ny = y / len;

    const indent = Math.max(0, -nx) * Math.exp(-((ny / 0.55) ** 2)) * 0.0046;
    pos.setXYZ(i, x * 0.92 + indent, y * 1.28, z * 0.82);
  }

  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds the signature 4-lobed polymorphonuclear nucleus connected by slender
 * chromatin strands inside each Neutrophil.
 */
function createMultiLobedNucleusGeometry(segs: number): THREE.BufferGeometry | null {
  const lobeSegs = Math.max(8, Math.floor(segs * 0.65));
  const lobeCenters: Array<[number, number, number, number]> = [
    [-0.0044, 0.0024, 0.0018, 0.0036],
    [0.0004, 0.0044, -0.0024, 0.0033],
    [0.0046, 0.0008, 0.0022, 0.0035],
    [0.0016, -0.0042, -0.0014, 0.0034],
  ];

  const geos: THREE.BufferGeometry[] = [];
  for (let i = 0; i < lobeCenters.length; i += 1) {
    const [lx, ly, lz, r] = lobeCenters[i];
    const lobe = new THREE.SphereGeometry(r, lobeSegs, Math.max(6, Math.floor(lobeSegs * 0.8)));
    lobe.scale(1.06, 0.92, 0.96);
    lobe.translate(lx, ly, lz);
    geos.push(lobe);
  }

  // Slender chromatin filament linking the 4 nuclear lobes in sequence
  const bridgeCurve = new THREE.CatmullRomCurve3(
    lobeCenters.map(([lx, ly, lz]) => new THREE.Vector3(lx, ly, lz)),
    false,
  );
  geos.push(new THREE.TubeGeometry(bridgeCurve, 18, 0.00105, 6, false));

  return mergeNormalizedGeometries(geos);
}

/**
 * Creates crisp surface receptor spikes distributed via Fibonacci sphere for T-Lymphocytes.
 */
function createTCellReceptorSpikesGeometry(
  cellRadius: number,
  spikeCount: number,
): THREE.BufferGeometry | null {
  const geos: THREE.BufferGeometry[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const dir = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const mat = new THREE.Matrix4();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3(1, 1, 1);

  for (let i = 0; i < spikeCount; i += 1) {
    const y = 1 - (i / Math.max(1, spikeCount - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    dir.set(Math.cos(theta) * r, y, Math.sin(theta) * r).normalize();
    quat.setFromUnitVectors(_upAxis, dir);

    // Receptor stalk
    const stalkLen = 0.0044;
    const stalk = new THREE.CylinderGeometry(0.00055, 0.00095, stalkLen, 5, 1);
    pos.copy(dir).multiplyScalar(cellRadius + stalkLen * 0.42);
    mat.compose(pos, quat, scl);
    stalk.applyMatrix4(mat);
    geos.push(stalk);

    // Crisp antigen-binding tip node
    const tip = new THREE.OctahedronGeometry(0.00125, 0);
    pos.copy(dir).multiplyScalar(cellRadius + stalkLen * 0.92);
    mat.compose(pos, quat, scl);
    tip.applyMatrix4(mat);
    geos.push(tip);
  }

  return mergeNormalizedGeometries(geos);
}

/**
 * Creates a crisp 3D Y-shaped Immunoglobulin (Antibody) geometry:
 * vertical Fc stem + two angled Fab antigen-binding arms.
 */
function createYAntibodyGeometry(
  scale: number,
  radialSegs: number,
): THREE.BufferGeometry | null {
  const stemRadius = 0.00072 * scale;
  const stemHeight = 0.0042 * scale;
  const armHeight = 0.0038 * scale;
  const armRadius = 0.00064 * scale;

  const geos: THREE.BufferGeometry[] = [];

  // Fc vertical stem
  const stem = new THREE.CylinderGeometry(
    stemRadius,
    stemRadius * 0.92,
    stemHeight,
    radialSegs,
    1,
  );
  stem.translate(0, -stemHeight * 0.45, 0);
  geos.push(stem);

  // Two angled Fab arms forming a clear Y silhouette
  const armAngle = 0.62; // ~35.5 deg off vertical -> ~71 deg fork
  for (const side of [-1, 1] as const) {
    const arm = new THREE.CylinderGeometry(
      armRadius * 1.15,
      armRadius * 0.9,
      armHeight,
      radialSegs,
      1,
    );
    arm.translate(0, armHeight * 0.5, 0);
    arm.rotateZ(side * armAngle);
    arm.translate(0, 0.0001 * scale, 0);
    geos.push(arm);

    // Subtle Fab binding tip cap
    const tip = new THREE.SphereGeometry(armRadius * 1.32, radialSegs, Math.max(4, radialSegs - 1));
    tip.translate(
      -side * Math.sin(armAngle) * armHeight,
      Math.cos(armAngle) * armHeight + 0.0001 * scale,
      0,
    );
    geos.push(tip);
  }

  return mergeNormalizedGeometries(geos);
}

/**
 * Creates Y-shaped surface BCR (B-Cell Receptor) array studding a B-Lymphocyte.
 */
function createBCellReceptorsGeometry(
  cellRadius: number,
  receptorCount: number,
): THREE.BufferGeometry | null {
  const unitY = createYAntibodyGeometry(0.88, 5);
  if (!unitY) return null;

  const geos: THREE.BufferGeometry[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const dir = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const mat = new THREE.Matrix4();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3(1, 1, 1);

  for (let i = 0; i < receptorCount; i += 1) {
    const y = 1 - ((i + 0.5) / receptorCount) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    dir.set(Math.cos(theta) * r, y, Math.sin(theta) * r).normalize();
    quat.setFromUnitVectors(_upAxis, dir);

    const receptor = unitY.clone();
    pos.copy(dir).multiplyScalar(cellRadius + 0.0022);
    mat.compose(pos, quat, scl);
    receptor.applyMatrix4(mat);
    geos.push(receptor);
  }

  unitY.dispose();
  return mergeNormalizedGeometries(geos);
}

/**
 * Phase 43: Builds a glowing spiky icosahedral viral capsid geometry
 * (IcosahedronGeometry core + Fibonacci-distributed glycoprotein spikes).
 */
function createSpikyVirusGeometry(
  detail: number,
  spikeCount: number,
): THREE.BufferGeometry {
  const coreRadius = 0.0036;
  const core = new THREE.IcosahedronGeometry(coreRadius, detail);
  const geos: THREE.BufferGeometry[] = [core];

  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const dir = new THREE.Vector3();
  const quat = new THREE.Quaternion();
  const mat = new THREE.Matrix4();
  const pos = new THREE.Vector3();
  const scl = new THREE.Vector3(1, 1, 1);

  for (let i = 0; i < spikeCount; i += 1) {
    const y = 1 - ((i + 0.5) / spikeCount) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    dir.set(Math.cos(theta) * r, y, Math.sin(theta) * r).normalize();
    quat.setFromUnitVectors(_upAxis, dir);

    const spikeLen = 0.0023;
    const spike = new THREE.ConeGeometry(0.0009, spikeLen, 4, 1);
    pos.copy(dir).multiplyScalar(coreRadius + spikeLen * 0.36);
    mat.compose(pos, quat, scl);
    spike.applyMatrix4(mat);
    geos.push(spike);
  }

  return (
    mergeNormalizedGeometries(geos) ??
    new THREE.IcosahedronGeometry(coreRadius, detail)
  );
}

function seedPathogenPosition(
  index: number,
  total: number,
  seedOffset: number,
  outPos: THREE.Vector3,
  outHome: THREE.Vector3,
): void {
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const theta = goldenAngle * (index + 1) + seedOffset;
  const frac = ((index * 37 + Math.round(seedOffset * 13)) % 100) / 100;
  const radius = 0.044 + frac * 0.062;
  const yBand = (((index + 0.5) / Math.max(1, total)) * 2 - 1) * 0.068;
  const x = Math.cos(theta) * radius;
  const z = Math.sin(theta) * radius * 0.68;

  outPos.set(x, yBand, z);
  outHome.set(x, yBand, z);
}

/**
 * Phase 42 — System 9 (Immune Micro: 3D Neutrophils, Macrophages, T-Cells & B-Cells
 * in a Bioluminescent Tissue & Lymphatic Microenvironment):
 * 1. Microenvironment Backdrop: Translucent emerald-cyan extracellular matrix fibers
 *    and floating bioluminescent cytokine motes (`InstancedMesh`).
 * 2. Hero Macrophage (`macrophage`): Large translucent iridescent cyan-emerald amoeba-like
 *    phagocyte with undulating procedural pseudopod protrusions and glowing inner nucleus.
 * 3. Patrolling Neutrophils (`neutrophil`): Translucent pearl-white/sky-blue spheres
 *    housing a glowing multi-lobed violet-blue nucleus patrolling curved 3D tissue loops.
 * 4. T-Lymphocytes (`t_lymphocyte`): Sleek luminous indigo-cyan cells studded with crisp
 *    TCR receptor spikes orbiting in reconnaissance formation.
 * 5. B-Lymphocytes (`b_lymphocyte`): Radiant emerald-gold cells releasing glowing Y-shaped
 *    antibody bursts (`InstancedMesh`) whenever `physiologyEngine.immuneActivation > 35`.
 */
export function buildImmuneMicro(
  quality: GraphicsQuality,
  sex: AnatomySex,
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];

  const rootGroup = new THREE.Group();
  rootGroup.name = `ImmuneMicro_${sex}`;
  rootGroup.position.copy(CHEST_FOCUS_POS);
  rootGroup.userData = { systemId: 'immune' };

  const microRoot = new THREE.Group();
  microRoot.name = 'ImmuneMicroenvironmentRoot';
  microRoot.rotation.set(0.06, -0.05, 0);
  microRoot.userData = { isDynamic: true, systemId: 'immune' };
  rootGroup.add(microRoot);

  // =========================================================================
  // 1. MICROENVIRONMENT BACKDROP — ECM Reticular Fibers & Cytokine Motes
  // =========================================================================
  const matrixGroup = new THREE.Group();
  matrixGroup.name = 'ExtracellularMatrixBackdrop';
  matrixGroup.userData = { systemId: 'immune' };
  microRoot.add(matrixGroup);

  const matrixFiberMat = new THREE.MeshPhysicalMaterial({
    color: MATRIX_CALM_COLOR.clone(),
    emissive: MATRIX_CALM_EMISSIVE.clone(),
    emissiveIntensity: 0.44,
    roughness: 0.24,
    metalness: 0.04,
    clearcoat: 0.72,
    clearcoatRoughness: 0.2,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });
  matrixFiberMat.userData = { lodBaseOpacity: 0.24, lodSolidDepthWrite: false };

  // Sculpt sweeping organic ECM / lymphatic stromal collagen fibers framing the depth field
  const fiberGeos: THREE.BufferGeometry[] = [];
  for (let i = 0; i < preset.matrixFiberCount; i += 1) {
    const frac = i / Math.max(1, preset.matrixFiberCount);
    const angle = frac * Math.PI * 2 + 0.35;
    const zBand = -0.052 + (i % 3) * 0.036;
    const yBase = -0.088 + frac * 0.176;
    const radius = 0.125 + (i % 2) * 0.022;

    const fiberCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(
        -radius * Math.cos(angle * 0.5),
        yBase - 0.022,
        zBand - 0.022,
      ),
      new THREE.Vector3(
        -radius * 0.38,
        yBase + Math.sin(angle * 1.7) * 0.036,
        zBand + Math.cos(angle) * 0.026,
      ),
      new THREE.Vector3(
        radius * 0.36,
        yBase - Math.cos(angle * 1.4) * 0.032,
        zBand - Math.sin(angle) * 0.024,
      ),
      new THREE.Vector3(
        radius * Math.cos(angle * 0.45),
        yBase + 0.024,
        zBand + 0.018,
      ),
    ]);

    fiberGeos.push(
      new THREE.TubeGeometry(
        fiberCurve,
        preset.matrixTubularSegs,
        0.00145 + (i % 3) * 0.00038,
        preset.matrixRadialSegs,
        false,
      ),
    );
  }

  const mergedMatrixGeo = mergeNormalizedGeometries(fiberGeos);
  if (mergedMatrixGeo) {
    const matrixMesh = new THREE.Mesh(mergedMatrixGeo, matrixFiberMat);
    matrixMesh.name = 'LymphaticExtracellularMatrixFibers';
    matrixMesh.userData = { systemId: 'immune', isStatic: true };
    matrixMesh.renderOrder = 1;
    matrixGroup.add(matrixMesh);
  }

  // Floating bioluminescent cytokine signaling motes (InstancedMesh)
  const cytokineGeo = new THREE.SphereGeometry(
    0.002,
    preset.particleSphereSegs,
    preset.particleSphereSegs,
  );
  const cytokineMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: CYTOKINE_CALM_EMERALD.clone(),
    emissiveIntensity: 1.25,
    roughness: 0.18,
    metalness: 0.02,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });
  cytokineMat.userData = { lodBaseOpacity: 0.68, lodSolidDepthWrite: false };

  const cytokineInstancedMesh = new THREE.InstancedMesh(
    cytokineGeo,
    cytokineMat,
    preset.cytokineCount,
  );
  cytokineInstancedMesh.name = 'CytokineMotesInstancedMesh';
  cytokineInstancedMesh.userData = { systemId: 'immune', isDynamic: true };
  cytokineInstancedMesh.frustumCulled = false;
  cytokineInstancedMesh.renderOrder = 2;

  const cytokineRecords: CytokineMoteRecord[] = [];
  for (let i = 0; i < preset.cytokineCount; i += 1) {
    const phi = (i * 2.39996) % (Math.PI * 2);
    const u = ((i * 37) % 100) / 100;
    const v = ((i * 53) % 100) / 100;
    const radius = 0.048 + u * 0.088;
    const y = (v - 0.5) * 0.17;

    cytokineRecords.push({
      basePos: new THREE.Vector3(
        Math.cos(phi) * radius,
        y,
        Math.sin(phi) * radius * 0.72,
      ),
      driftAmp: new THREE.Vector3(
        0.006 + (((i * 19) % 100) / 100) * 0.008,
        0.007 + (((i * 29) % 100) / 100) * 0.009,
        0.005 + (((i * 41) % 100) / 100) * 0.007,
      ),
      driftFreq: 0.45 + (((i * 23) % 100) / 100) * 0.7,
      phase: (i * 1.17) % (Math.PI * 2),
      baseScale: 0.52 + (((i * 17) % 100) / 100) * 0.85,
      tintMix: ((i * 61) % 100) / 100,
    });
  }
  microRoot.add(cytokineInstancedMesh);

  // =========================================================================
  // 2. HERO MACROPHAGE (`userData.anatomyId = 'macrophage'`)
  // =========================================================================
  const macrophageGroup = new THREE.Group();
  macrophageGroup.name = 'HeroMacrophageGroup';
  microRoot.add(macrophageGroup);

  const macrophagePivot = new THREE.Group();
  macrophagePivot.name = 'HeroMacrophagePivot';
  macrophagePivot.position.set(-0.014, -0.004, 0.004);
  macrophagePivot.userData = { isDynamic: true };
  macrophageGroup.add(macrophagePivot);

  const macrophageOuterMat = new THREE.MeshPhysicalMaterial({
    color: MACROPHAGE_TEAL_BASE.clone(),
    emissive: MACROPHAGE_EMISSIVE.clone(),
    emissiveIntensity: 0.62,
    roughness: 0.18,
    metalness: 0.06,
    clearcoat: 0.96,
    clearcoatRoughness: 0.12,
    iridescence: 0.82,
    iridescenceIOR: 1.34,
    sheen: 0.88,
    sheenRoughness: 0.22,
    sheenColor: MACROPHAGE_AQUA_SHEEN.clone(),
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
  });
  macrophageOuterMat.userData = { lodBaseOpacity: 0.5, lodSolidDepthWrite: false };

  const macrophageNucleusMat = new THREE.MeshStandardMaterial({
    color: MACROPHAGE_NUCLEUS_COLOR.clone(),
    emissive: MACROPHAGE_NUCLEUS_EMISSIVE.clone(),
    emissiveIntensity: 1.25,
    roughness: 0.34,
    metalness: 0.04,
    transparent: true,
    opacity: 0.92,
    depthWrite: true,
  });
  macrophageNucleusMat.userData = {
    lodBaseOpacity: 0.92,
    lodSolidDepthWrite: true,
  };

  const macrophagePhagosomeMat = new THREE.MeshStandardMaterial({
    color: MACROPHAGE_AQUA_SHEEN.clone(),
    emissive: MACROPHAGE_ALERT_GLOW.clone(),
    emissiveIntensity: 1.15,
    roughness: 0.25,
    metalness: 0.04,
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
  });
  macrophagePhagosomeMat.userData = {
    lodBaseOpacity: 0.84,
    lodSolidDepthWrite: false,
  };

  const macrophageBodyGeo = createMacrophageBodyGeometry(preset.macrophageSegs);
  const macrophageBodyMesh = new THREE.Mesh(
    macrophageBodyGeo,
    macrophageOuterMat,
  );
  macrophageBodyMesh.name = 'MacrophageAmoebaMembrane';
  macrophageBodyMesh.userData = { isDynamic: true };
  macrophagePivot.add(macrophageBodyMesh);

  // Glowing inner bean-shaped macrophage nucleus
  const macrophageNucleusGeo = createMacrophageNucleusGeometry(
    Math.max(12, Math.floor(preset.macrophageSegs * 0.7)),
  );
  const macrophageNucleusMesh = new THREE.Mesh(
    macrophageNucleusGeo,
    macrophageNucleusMat,
  );
  macrophageNucleusMesh.name = 'MacrophageInnerNucleus';
  macrophageNucleusMesh.position.set(-0.002, 0.001, -0.001);
  macrophageNucleusMesh.rotation.set(0.18, 0.42, -0.25);
  macrophageNucleusMesh.userData = { isDynamic: true };
  macrophagePivot.add(macrophageNucleusMesh);

  // Internal cytoplasmic phagosome/lysosome vesicles visible through translucent membrane
  const phagosomeGeos: THREE.BufferGeometry[] = [];
  const phagosomeSpecs: Array<[number, number, number, number]> = [
    [0.011, 0.007, 0.005, 0.0032],
    [0.009, -0.008, 0.006, 0.0028],
    [-0.011, -0.009, 0.005, 0.003],
    [0.005, 0.011, -0.007, 0.0025],
    [-0.012, 0.008, -0.005, 0.0026],
  ];
  for (let i = 0; i < phagosomeSpecs.length; i += 1) {
    const [px, py, pz, pr] = phagosomeSpecs[i];
    const vesicle = new THREE.SphereGeometry(pr, 8, 7);
    vesicle.translate(px, py, pz);
    phagosomeGeos.push(vesicle);
  }
  const mergedPhagosomes = mergeNormalizedGeometries(phagosomeGeos);
  if (mergedPhagosomes) {
    const phagosomeMesh = new THREE.Mesh(
      mergedPhagosomes,
      macrophagePhagosomeMat,
    );
    phagosomeMesh.name = 'MacrophagePhagosomeVesicles';
    phagosomeMesh.userData = { isStatic: true };
    macrophagePivot.add(phagosomeMesh);
  }

  // Procedural undulating pseudopod arms radiating outward in 3D
  const pseudopodGeo = createPseudopodGeometry(preset.pseudopodRadialSegs);
  const pseudopods: PseudopodRecord[] = [];
  const pseudopodDirections: Array<[number, number, number, number, number]> = [
    [1.0, 0.36, 0.25, 1.12, 1.05],
    [-0.95, 0.48, 0.34, 1.04, 0.96],
    [0.42, 0.94, -0.22, 0.98, 0.92],
    [-0.36, -0.92, 0.32, 1.08, 1.0],
    [0.82, -0.58, -0.35, 1.02, 0.94],
    [-0.86, -0.32, -0.44, 0.96, 0.92],
    [0.24, 0.26, 0.94, 0.9, 0.88],
    [-0.22, 0.35, -0.92, 0.92, 0.9],
    [0.58, -0.18, 0.78, 0.86, 0.88],
  ];

  for (let i = 0; i < preset.pseudopodCount; i += 1) {
    const [dx, dy, dz, lenScale, widScale] =
      pseudopodDirections[i % pseudopodDirections.length];
    const dir = new THREE.Vector3(dx, dy, dz).normalize();
    const baseQuat = new THREE.Quaternion().setFromUnitVectors(_upAxis, dir);

    const podPivot = new THREE.Group();
    podPivot.name = `MacrophagePseudopodPivot_${i}`;
    podPivot.position.copy(dir).multiplyScalar(0.0175);
    podPivot.quaternion.copy(baseQuat);
    podPivot.userData = { isDynamic: true };

    const podMesh = new THREE.Mesh(pseudopodGeo, macrophageOuterMat);
    podMesh.name = `MacrophagePseudopod_${i}`;
    podMesh.userData = { isStatic: true };
    podPivot.add(podMesh);

    macrophagePivot.add(podPivot);

    const swayAxis = new THREE.Vector3(-dir.z, dir.x * 0.5, dir.y).normalize();
    if (swayAxis.lengthSq() < 0.01) swayAxis.set(1, 0, 0);

    pseudopods.push({
      pivot: podPivot,
      baseQuat,
      baseDir: dir,
      baseLengthScale: lenScale,
      baseWidthScale: widScale,
      phaseOffset: i * 0.86,
      swayAxis,
    });
  }

  stampImmuneMicroAnatomyId(macrophageGroup, 'macrophage', 6);
  macrophageNucleusMesh.renderOrder = 4;

  // =========================================================================
  // 3. PATROLLING NEUTROPHILS (`userData.anatomyId = 'neutrophil'`)
  // =========================================================================
  const neutrophilGroup = new THREE.Group();
  neutrophilGroup.name = 'PatrollingNeutrophilsGroup';
  microRoot.add(neutrophilGroup);

  const neutrophilShellMat = new THREE.MeshPhysicalMaterial({
    color: NEUTROPHIL_SHELL_COLOR.clone(),
    emissive: NEUTROPHIL_SHELL_EMISSIVE.clone(),
    emissiveIntensity: 0.48,
    roughness: 0.14,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    sheen: 0.9,
    sheenRoughness: 0.2,
    sheenColor: NEUTROPHIL_SHELL_SHEEN.clone(),
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
  });
  neutrophilShellMat.userData = {
    lodBaseOpacity: 0.38,
    lodSolidDepthWrite: false,
  };

  const neutrophilNucleusMat = new THREE.MeshStandardMaterial({
    color: NEUTROPHIL_NUCLEUS_COLOR.clone(),
    emissive: NEUTROPHIL_NUCLEUS_EMISSIVE.clone(),
    emissiveIntensity: 1.45,
    roughness: 0.3,
    metalness: 0.06,
    transparent: true,
    opacity: 0.96,
    depthWrite: true,
  });
  neutrophilNucleusMat.userData = {
    lodBaseOpacity: 0.96,
    lodSolidDepthWrite: true,
  };

  const neutrophilGranuleMat = new THREE.MeshStandardMaterial({
    color: NEUTROPHIL_GRANULE_COLOR.clone(),
    emissive: NEUTROPHIL_SHELL_SHEEN.clone(),
    emissiveIntensity: 1.25,
    roughness: 0.26,
    metalness: 0.04,
    transparent: true,
    opacity: 0.86,
    depthWrite: false,
  });
  neutrophilGranuleMat.userData = {
    lodBaseOpacity: 0.86,
    lodSolidDepthWrite: false,
  };

  const neutrophilOuterGeo = new THREE.SphereGeometry(
    0.0126,
    preset.neutrophilSegs,
    Math.max(10, Math.floor(preset.neutrophilSegs * 0.8)),
  );
  const neutrophilNucleusGeo = createMultiLobedNucleusGeometry(
    preset.neutrophilSegs,
  );

  // Subtle cytoplasmic enzyme granules inside each neutrophil
  const granuleGeos: THREE.BufferGeometry[] = [];
  const granuleOffsets: Array<[number, number, number]> = [
    [-0.0068, -0.0038, 0.0042],
    [0.0066, 0.0048, -0.0035],
    [-0.0022, -0.0074, -0.0032],
    [0.0064, -0.0044, 0.0046],
    [-0.0056, 0.0058, -0.004],
  ];
  for (let i = 0; i < granuleOffsets.length; i += 1) {
    const [gx, gy, gz] = granuleOffsets[i];
    const g = new THREE.SphereGeometry(0.00125, 6, 5);
    g.translate(gx, gy, gz);
    granuleGeos.push(g);
  }
  const mergedGranulesGeo = mergeNormalizedGeometries(granuleGeos);

  // Distinct smooth curved 3D patrol loops sweeping around the tissue microenvironment
  const neutrophilCurves: THREE.CatmullRomCurve3[] = [
    new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-0.088, 0.048, 0.024),
        new THREE.Vector3(-0.022, 0.068, 0.042),
        new THREE.Vector3(0.048, 0.042, 0.018),
        new THREE.Vector3(0.022, -0.014, 0.052),
        new THREE.Vector3(-0.058, -0.026, 0.036),
        new THREE.Vector3(-0.096, 0.012, 0.016),
      ],
      true,
      'catmullrom',
      0.5,
    ),
    new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-0.072, -0.062, -0.012),
        new THREE.Vector3(0.008, -0.072, 0.022),
        new THREE.Vector3(0.078, -0.044, 0.006),
        new THREE.Vector3(0.062, 0.008, -0.036),
        new THREE.Vector3(-0.026, -0.018, -0.052),
        new THREE.Vector3(-0.082, -0.036, -0.028),
      ],
      true,
      'catmullrom',
      0.5,
    ),
    new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-0.046, 0.076, -0.028),
        new THREE.Vector3(0.036, 0.074, -0.034),
        new THREE.Vector3(0.088, 0.026, -0.008),
        new THREE.Vector3(0.032, -0.042, -0.044),
        new THREE.Vector3(-0.054, 0.004, -0.048),
      ],
      true,
      'catmullrom',
      0.5,
    ),
    new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(-0.094, -0.018, 0.028),
        new THREE.Vector3(-0.044, -0.064, 0.044),
        new THREE.Vector3(0.044, -0.056, 0.032),
        new THREE.Vector3(0.092, -0.004, 0.022),
        new THREE.Vector3(0.018, 0.044, 0.048),
        new THREE.Vector3(-0.068, 0.034, 0.042),
      ],
      true,
      'catmullrom',
      0.5,
    ),
  ];

  const neutrophils: NeutrophilRecord[] = [];
  for (let i = 0; i < preset.neutrophilCount; i += 1) {
    const cellGroup = new THREE.Group();
    cellGroup.name = `NeutrophilCell_${i}`;
    cellGroup.userData = { isDynamic: true };

    const shellMesh = new THREE.Mesh(neutrophilOuterGeo, neutrophilShellMat);
    shellMesh.name = `NeutrophilMembrane_${i}`;
    shellMesh.renderOrder = 7;
    shellMesh.userData = { isStatic: true };
    cellGroup.add(shellMesh);

    const nucleusPivot = new THREE.Group();
    nucleusPivot.name = `NeutrophilMultiLobedNucleus_${i}`;
    nucleusPivot.userData = { isDynamic: true };
    if (neutrophilNucleusGeo) {
      const nucleusMesh = new THREE.Mesh(
        neutrophilNucleusGeo,
        neutrophilNucleusMat,
      );
      nucleusMesh.name = `NeutrophilNucleusMesh_${i}`;
      nucleusMesh.renderOrder = 4;
      nucleusMesh.userData = { isStatic: true };
      nucleusPivot.add(nucleusMesh);
    }
    cellGroup.add(nucleusPivot);

    if (mergedGranulesGeo) {
      const granulesMesh = new THREE.Mesh(
        mergedGranulesGeo,
        neutrophilGranuleMat,
      );
      granulesMesh.name = `NeutrophilGranules_${i}`;
      granulesMesh.renderOrder = 5;
      granulesMesh.userData = { isStatic: true };
      cellGroup.add(granulesMesh);
    }

    neutrophilGroup.add(cellGroup);
    const startPhase = (i * 0.27) % 1;
    const initPos = neutrophilCurves[i % neutrophilCurves.length].getPointAt(startPhase);
    const initDir = neutrophilCurves[i % neutrophilCurves.length].getTangentAt(startPhase).normalize();
    neutrophils.push({
      group: cellGroup,
      nucleusGroup: nucleusPivot,
      curve: neutrophilCurves[i % neutrophilCurves.length],
      phase: startPhase,
      baseSpeed: 0.072 + (i % 3) * 0.016,
      wobblePhase: i * 1.65,
      baseScale: 0.94 + (i % 3) * 0.09,
      currentPos: initPos,
      chaseDir: initDir,
      targetPathogenIdx: -1,
      flashTimer: 0,
    });
  }

  stampImmuneMicroAnatomyId(neutrophilGroup, 'neutrophil');

  // =========================================================================
  // 4. T-LYMPHOCYTES (`userData.anatomyId = 't_lymphocyte'`)
  // =========================================================================
  const tCellGroup = new THREE.Group();
  tCellGroup.name = 'TLymphocytesGroup';
  microRoot.add(tCellGroup);

  const tCellMembraneMat = new THREE.MeshPhysicalMaterial({
    color: TCELL_MEMBRANE_COLOR.clone(),
    emissive: TCELL_MEMBRANE_EMISSIVE.clone(),
    emissiveIntensity: 0.72,
    roughness: 0.18,
    metalness: 0.08,
    clearcoat: 0.92,
    clearcoatRoughness: 0.14,
    sheen: 0.85,
    sheenRoughness: 0.2,
    sheenColor: TCELL_MEMBRANE_SHEEN.clone(),
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });
  tCellMembraneMat.userData = {
    lodBaseOpacity: 0.62,
    lodSolidDepthWrite: false,
  };

  const tCellNucleusMat = new THREE.MeshStandardMaterial({
    color: TCELL_NUCLEUS_COLOR.clone(),
    emissive: TCELL_MEMBRANE_SHEEN.clone(),
    emissiveIntensity: 1.32,
    roughness: 0.38,
    metalness: 0.04,
    transparent: true,
    opacity: 0.94,
    depthWrite: true,
  });
  tCellNucleusMat.userData = {
    lodBaseOpacity: 0.94,
    lodSolidDepthWrite: true,
  };

  const tCellReceptorMat = new THREE.MeshStandardMaterial({
    color: TCELL_RECEPTOR_COLOR.clone(),
    emissive: TCELL_RECEPTOR_EMISSIVE.clone(),
    emissiveIntensity: 1.38,
    roughness: 0.22,
    metalness: 0.12,
    transparent: true,
    opacity: 0.95,
    depthWrite: true,
  });
  tCellReceptorMat.userData = {
    lodBaseOpacity: 0.95,
    lodSolidDepthWrite: true,
  };

  const tCellRadius = 0.0112;
  const tCellBodyGeo = new THREE.SphereGeometry(
    tCellRadius,
    preset.tCellSegs,
    Math.max(8, Math.floor(preset.tCellSegs * 0.8)),
  );
  // Lymphocytes feature a characteristically large central nucleus filling ~75% of the cell
  const tCellNucleusGeo = new THREE.SphereGeometry(
    tCellRadius * 0.72,
    Math.max(8, Math.floor(preset.tCellSegs * 0.7)),
    Math.max(6, Math.floor(preset.tCellSegs * 0.6)),
  );
  const tCellSpikesGeo = createTCellReceptorSpikesGeometry(
    tCellRadius,
    preset.tCellSpikeCount,
  );

  const tCellOrbitConfigs: Array<{
    rx: number;
    ry: number;
    rz: number;
    cx: number;
    cy: number;
    cz: number;
    tiltX: number;
    tiltZ: number;
    angle: number;
    speed: number;
    scale: number;
  }> = [
    {
      rx: 0.068,
      ry: 0.036,
      rz: 0.048,
      cx: -0.012,
      cy: 0.008,
      cz: 0.002,
      tiltX: 0.32,
      tiltZ: -0.22,
      angle: 0.4,
      speed: 0.56,
      scale: 1.04,
    },
    {
      rx: 0.058,
      ry: 0.048,
      rz: 0.042,
      cx: -0.008,
      cy: -0.006,
      cz: 0.006,
      tiltX: -0.45,
      tiltZ: 0.36,
      angle: 2.35,
      speed: -0.48,
      scale: 0.96,
    },
    {
      rx: 0.076,
      ry: 0.03,
      rz: 0.056,
      cx: 0.004,
      cy: 0.014,
      cz: -0.006,
      tiltX: 0.55,
      tiltZ: 0.18,
      angle: 4.15,
      speed: 0.52,
      scale: 1.0,
    },
    {
      rx: 0.064,
      ry: 0.042,
      rz: 0.05,
      cx: -0.016,
      cy: -0.01,
      cz: -0.004,
      tiltX: -0.28,
      tiltZ: -0.48,
      angle: 5.5,
      speed: -0.6,
      scale: 0.92,
    },
  ];

  const tCells: TCellRecord[] = [];
  for (let i = 0; i < preset.tCellCount; i += 1) {
    const cfg = tCellOrbitConfigs[i % tCellOrbitConfigs.length];
    const cellGroup = new THREE.Group();
    cellGroup.name = `TLymphocyte_${i}`;
    cellGroup.userData = { isDynamic: true };

    const bodyMesh = new THREE.Mesh(tCellBodyGeo, tCellMembraneMat);
    bodyMesh.name = `TLymphocyteMembrane_${i}`;
    bodyMesh.renderOrder = 6;
    bodyMesh.userData = { isStatic: true };
    cellGroup.add(bodyMesh);

    const nucMesh = new THREE.Mesh(tCellNucleusGeo, tCellNucleusMat);
    nucMesh.name = `TLymphocyteNucleus_${i}`;
    nucMesh.renderOrder = 4;
    nucMesh.userData = { isStatic: true };
    cellGroup.add(nucMesh);

    if (tCellSpikesGeo) {
      const spikesMesh = new THREE.Mesh(tCellSpikesGeo, tCellReceptorMat);
      spikesMesh.name = `TLymphocyteTCRSpikes_${i}`;
      spikesMesh.renderOrder = 5;
      spikesMesh.userData = { isStatic: true };
      cellGroup.add(spikesMesh);
    }

    tCellGroup.add(cellGroup);
    tCells.push({
      group: cellGroup,
      orbitRadiusX: cfg.rx,
      orbitRadiusY: cfg.ry,
      orbitRadiusZ: cfg.rz,
      orbitCenter: new THREE.Vector3(cfg.cx, cfg.cy, cfg.cz),
      orbitTiltX: cfg.tiltX,
      orbitTiltZ: cfg.tiltZ,
      angle: cfg.angle,
      baseAngularSpeed: cfg.speed,
      spinSpeed: 0.6 + (i % 3) * 0.24,
      baseScale: cfg.scale,
    });
  }

  stampImmuneMicroAnatomyId(tCellGroup, 't_lymphocyte');

  // =========================================================================
  // 5. B-LYMPHOCYTES (`userData.anatomyId = 'b_lymphocyte'`) & ANTIBODIES
  // =========================================================================
  const bCellGroup = new THREE.Group();
  bCellGroup.name = 'BLymphocytesGroup';
  microRoot.add(bCellGroup);

  const bCellMembraneMat = new THREE.MeshPhysicalMaterial({
    color: BCELL_MEMBRANE_COLOR.clone(),
    emissive: BCELL_MEMBRANE_EMISSIVE.clone(),
    emissiveIntensity: 0.68,
    roughness: 0.16,
    metalness: 0.08,
    clearcoat: 0.94,
    clearcoatRoughness: 0.12,
    sheen: 0.92,
    sheenRoughness: 0.18,
    sheenColor: BCELL_MEMBRANE_SHEEN.clone(),
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
  });
  bCellMembraneMat.userData = {
    lodBaseOpacity: 0.56,
    lodSolidDepthWrite: false,
  };

  const bCellNucleusMat = new THREE.MeshStandardMaterial({
    color: BCELL_NUCLEUS_COLOR.clone(),
    emissive: BCELL_NUCLEUS_EMISSIVE.clone(),
    emissiveIntensity: 1.28,
    roughness: 0.34,
    metalness: 0.06,
    transparent: true,
    opacity: 0.94,
    depthWrite: true,
  });
  bCellNucleusMat.userData = {
    lodBaseOpacity: 0.94,
    lodSolidDepthWrite: true,
  };

  const bCellReceptorMat = new THREE.MeshStandardMaterial({
    color: BCELL_RECEPTOR_COLOR.clone(),
    emissive: BCELL_NUCLEUS_EMISSIVE.clone(),
    emissiveIntensity: 1.35,
    roughness: 0.22,
    metalness: 0.14,
    transparent: true,
    opacity: 0.96,
    depthWrite: true,
  });
  bCellReceptorMat.userData = {
    lodBaseOpacity: 0.96,
    lodSolidDepthWrite: true,
  };

  const bCellRadius = 0.0124;
  const bCellBodyGeo = new THREE.SphereGeometry(
    bCellRadius,
    preset.bCellSegs,
    Math.max(8, Math.floor(preset.bCellSegs * 0.8)),
  );
  const bCellNucleusGeo = new THREE.SphereGeometry(
    bCellRadius * 0.68,
    Math.max(8, Math.floor(preset.bCellSegs * 0.7)),
    Math.max(6, Math.floor(preset.bCellSegs * 0.6)),
  );
  const bCellReceptorsGeo = createBCellReceptorsGeometry(
    bCellRadius,
    preset.bCellReceptorCount,
  );

  const bCellPositions: Array<[number, number, number, number]> = [
    [0.068, 0.036, 0.014, 1.06],
    [0.074, -0.034, -0.012, 1.0],
    [0.034, 0.066, -0.022, 0.95],
    [0.042, -0.062, 0.024, 0.98],
  ];

  const bCells: BCellRecord[] = [];
  for (let i = 0; i < preset.bCellCount; i += 1) {
    const [bx, by, bz, bScale] = bCellPositions[i % bCellPositions.length];
    const cellGroup = new THREE.Group();
    cellGroup.name = `BLymphocyte_${i}`;
    cellGroup.position.set(bx, by, bz);
    cellGroup.userData = { isDynamic: true };

    const bodyMesh = new THREE.Mesh(bCellBodyGeo, bCellMembraneMat);
    bodyMesh.name = `BLymphocyteMembrane_${i}`;
    bodyMesh.renderOrder = 6;
    bodyMesh.userData = { isStatic: true };
    cellGroup.add(bodyMesh);

    const nucMesh = new THREE.Mesh(bCellNucleusGeo, bCellNucleusMat);
    nucMesh.name = `BLymphocyteNucleus_${i}`;
    nucMesh.renderOrder = 4;
    nucMesh.userData = { isStatic: true };
    cellGroup.add(nucMesh);

    if (bCellReceptorsGeo) {
      const bcrMesh = new THREE.Mesh(bCellReceptorsGeo, bCellReceptorMat);
      bcrMesh.name = `BLymphocyteBCRArray_${i}`;
      bcrMesh.renderOrder = 5;
      bcrMesh.userData = { isStatic: true };
      cellGroup.add(bcrMesh);
    }

    bCellGroup.add(cellGroup);
    bCells.push({
      group: cellGroup,
      basePosition: new THREE.Vector3(bx, by, bz),
      floatPhase: i * 1.58,
      spinSpeed: 0.42 + (i % 3) * 0.16,
      baseScale: bScale,
    });
  }

  stampImmuneMicroAnatomyId(bCellGroup, 'b_lymphocyte');

  // 5B. Y-Shaped Antibody Particles (InstancedMesh emitted by B-Cells when immuneActivation > 35)
  const antibodyGeo =
    createYAntibodyGeometry(1.0, preset.antibodyRadialSegs) ??
    new THREE.OctahedronGeometry(0.0028, 0);

  const antibodyMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: ANTIBODY_GOLD_COLOR.clone(),
    emissiveIntensity: 1.75,
    roughness: 0.16,
    metalness: 0.14,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
  });
  antibodyMat.userData = { lodBaseOpacity: 0.95, lodSolidDepthWrite: false };

  const antibodyInstancedMesh = new THREE.InstancedMesh(
    antibodyGeo,
    antibodyMat,
    preset.antibodyCount,
  );
  antibodyInstancedMesh.name = 'YShapedAntibodiesInstancedMesh';
  antibodyInstancedMesh.userData = {
    anatomyId: 'b_lymphocyte',
    systemId: 'immune',
    isDynamic: true,
  };
  antibodyInstancedMesh.frustumCulled = false;
  antibodyInstancedMesh.renderOrder = 7;

  const antibodyRecords: AntibodyParticleRecord[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < preset.antibodyCount; i += 1) {
    const sourceBCellIndex = i % bCells.length;
    const localIdx = Math.floor(i / bCells.length);
    const localTotal = Math.max(1, Math.ceil(preset.antibodyCount / bCells.length));

    // Bias emission rays radially outward with gentle forward/inward spread toward the macrophage zone
    const y = 1 - ((localIdx + 0.5) / localTotal) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const emitDir = new THREE.Vector3(
      Math.cos(theta) * r - 0.35,
      y * 0.85,
      Math.sin(theta) * r * 0.78,
    ).normalize();

    const spiralAxis = new THREE.Vector3(-emitDir.z, emitDir.x, emitDir.y * 0.5).normalize();
    if (spiralAxis.lengthSq() < 0.01) spiralAxis.set(0, 1, 0);

    const goldCyanMix = ((i * 47) % 100) / 100;
    antibodyRecords.push({
      sourceBCellIndex,
      phase: (i / preset.antibodyCount) % 1,
      speed: 0.32 + (((i * 31) % 100) / 100) * 0.24,
      emitDir,
      spiralAxis,
      spiralAmp: 0.004 + (((i * 23) % 100) / 100) * 0.006,
      travelDist: 0.068 + (((i * 37) % 100) / 100) * 0.056,
      spinSpeed: 2.2 + (((i * 19) % 100) / 100) * 2.8,
      baseScale: 0.8 + (((i * 13) % 100) / 100) * 0.45,
      goldCyanMix,
    });

    SCRATCH_COLOR.copy(ANTIBODY_GOLD_COLOR).lerp(
      ANTIBODY_CYAN_COLOR,
      goldCyanMix * 0.42,
    );
    antibodyInstancedMesh.setColorAt(i, SCRATCH_COLOR);

    _dummy.position.set(0, 0, 0);
    _dummy.scale.setScalar(0.0001);
    _dummy.updateMatrix();
    antibodyInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  antibodyInstancedMesh.instanceMatrix.needsUpdate = true;
  if (antibodyInstancedMesh.instanceColor) {
    antibodyInstancedMesh.instanceColor.needsUpdate = true;
  }
  antibodyInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0.03, 0, 0),
    0.22,
  );
  microRoot.add(antibodyInstancedMesh);

  // =========================================================================
  // 6. PHASE 43 — PROCEDURAL 3D PATHOGENS (BACTERIA & VIRUSES) & FLASHES
  // =========================================================================
  // 6A. Bacteria (`userData.anatomyId = 'bacteria_pathogen'`): toxic lime-amber bacilli
  const bacteriaGeo = new THREE.CapsuleGeometry(
    0.0021,
    0.0066,
    preset.bacteriaCapSegs,
    preset.bacteriaRadialSegs,
  );
  const bacteriaMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: BACTERIA_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 1.35,
    roughness: 0.24,
    metalness: 0.08,
    transparent: true,
    opacity: 0.96,
    depthWrite: true,
  });
  bacteriaMat.userData = { lodBaseOpacity: 0.96, lodSolidDepthWrite: true };

  const bacteriaInstancedMesh = new THREE.InstancedMesh(
    bacteriaGeo,
    bacteriaMat,
    preset.bacteriaPoolCount,
  );
  bacteriaInstancedMesh.name = 'BacteriaPathogenInstancedMesh';
  bacteriaInstancedMesh.userData = {
    anatomyId: 'bacteria_pathogen',
    systemId: 'immune',
    isDynamic: true,
  };
  bacteriaInstancedMesh.frustumCulled = false;
  bacteriaInstancedMesh.renderOrder = 6;
  bacteriaInstancedMesh.visible = false;

  const bacteriaRecords: PathogenInstanceRecord[] = [];
  for (let i = 0; i < preset.bacteriaPoolCount; i += 1) {
    const pos = new THREE.Vector3();
    const home = new THREE.Vector3();
    seedPathogenPosition(i, preset.bacteriaPoolCount, 0.35, pos, home);
    const colorMix = ((i * 53) % 100) / 100;

    bacteriaRecords.push({
      pos,
      vel: new THREE.Vector3(),
      homeOrbit: home,
      phase: (i * 1.31) % (Math.PI * 2),
      wriggleFreq: 5.5 + (((i * 29) % 100) / 100) * 3.8,
      spinSpeed: 1.4 + (((i * 19) % 100) / 100) * 2.2,
      baseScale: 0.86 + (((i * 17) % 100) / 100) * 0.36,
      colorMix,
      state: 'inactive',
      spawnFade: 0,
      engulfProgress: 0,
      capturedBy: null,
      captorIndex: -1,
      taggedAmount: 0,
    });

    SCRATCH_COLOR.copy(BACTERIA_LIME_COLOR).lerp(BACTERIA_AMBER_COLOR, colorMix);
    bacteriaInstancedMesh.setColorAt(i, SCRATCH_COLOR);
    _dummy.position.set(0, 0, 0);
    _dummy.scale.setScalar(0.0001);
    _dummy.updateMatrix();
    bacteriaInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  bacteriaInstancedMesh.instanceMatrix.needsUpdate = true;
  if (bacteriaInstancedMesh.instanceColor) {
    bacteriaInstancedMesh.instanceColor.needsUpdate = true;
  }
  bacteriaInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.22,
  );
  microRoot.add(bacteriaInstancedMesh);

  // 6B. Viruses (`userData.anatomyId = 'virus_pathogen'`): spiky crimson-magenta icosahedra
  const virusGeo = createSpikyVirusGeometry(
    preset.virusDetail,
    preset.virusSpikeCount,
  );
  const virusMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: VIRUS_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 1.45,
    roughness: 0.22,
    metalness: 0.12,
    transparent: true,
    opacity: 0.96,
    depthWrite: true,
  });
  virusMat.userData = { lodBaseOpacity: 0.96, lodSolidDepthWrite: true };

  const virusInstancedMesh = new THREE.InstancedMesh(
    virusGeo,
    virusMat,
    preset.virusPoolCount,
  );
  virusInstancedMesh.name = 'VirusPathogenInstancedMesh';
  virusInstancedMesh.userData = {
    anatomyId: 'virus_pathogen',
    systemId: 'immune',
    isDynamic: true,
  };
  virusInstancedMesh.frustumCulled = false;
  virusInstancedMesh.renderOrder = 6;
  virusInstancedMesh.visible = false;

  const virusRecords: PathogenInstanceRecord[] = [];
  for (let i = 0; i < preset.virusPoolCount; i += 1) {
    const pos = new THREE.Vector3();
    const home = new THREE.Vector3();
    seedPathogenPosition(i, preset.virusPoolCount, 1.45, pos, home);
    const colorMix = ((i * 61) % 100) / 100;

    virusRecords.push({
      pos,
      vel: new THREE.Vector3(),
      homeOrbit: home,
      phase: (i * 1.73) % (Math.PI * 2),
      wriggleFreq: 3.4 + (((i * 23) % 100) / 100) * 2.6,
      spinSpeed: 1.2 + (((i * 31) % 100) / 100) * 2.0,
      baseScale: 0.88 + (((i * 13) % 100) / 100) * 0.34,
      colorMix,
      state: 'inactive',
      spawnFade: 0,
      engulfProgress: 0,
      capturedBy: null,
      captorIndex: -1,
      taggedAmount: 0,
    });

    SCRATCH_COLOR.copy(VIRUS_CRIMSON_COLOR).lerp(VIRUS_MAGENTA_COLOR, colorMix);
    virusInstancedMesh.setColorAt(i, SCRATCH_COLOR);
    _dummy.position.set(0, 0, 0);
    _dummy.scale.setScalar(0.0001);
    _dummy.updateMatrix();
    virusInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  virusInstancedMesh.instanceMatrix.needsUpdate = true;
  if (virusInstancedMesh.instanceColor) {
    virusInstancedMesh.instanceColor.needsUpdate = true;
  }
  virusInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.22,
  );
  microRoot.add(virusInstancedMesh);

  // 6C. Cyan-Gold Phagocytosis Neutralization Flash Pool (InstancedMesh, zero GC)
  const flashGeo = new THREE.SphereGeometry(0.0085, 10, 8);
  const flashMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ffffff'),
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  flashMat.userData = { lodBaseOpacity: 0.82, lodSolidDepthWrite: false };

  const flashInstancedMesh = new THREE.InstancedMesh(
    flashGeo,
    flashMat,
    FLASH_POOL_COUNT,
  );
  flashInstancedMesh.name = 'PhagocytosisNeutralizationFlashes';
  flashInstancedMesh.userData = {
    anatomyId: 'phagocytosis',
    systemId: 'immune',
    isDynamic: true,
  };
  flashInstancedMesh.frustumCulled = false;
  flashInstancedMesh.renderOrder = 9;

  const flashRecords: NeutralizationFlashRecord[] = [];
  for (let i = 0; i < FLASH_POOL_COUNT; i += 1) {
    flashRecords.push({
      active: false,
      pos: new THREE.Vector3(),
      age: 0,
      duration: 0.36,
      maxScale: 1.5,
    });
    _dummy.position.set(0, 0, 0);
    _dummy.scale.setScalar(0.0001);
    _dummy.updateMatrix();
    flashInstancedMesh.setMatrixAt(i, _dummy.matrix);
    flashInstancedMesh.setColorAt(i, NEUTRALIZE_CYAN_COLOR);
  }
  flashInstancedMesh.instanceMatrix.needsUpdate = true;
  if (flashInstancedMesh.instanceColor) {
    flashInstancedMesh.instanceColor.needsUpdate = true;
  }
  flashInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.22,
  );
  microRoot.add(flashInstancedMesh);

  const refs: ImmuneMicroRefs = {
    elapsed: 0,
    patrolClock: 0,
    visualInfectionNorm: 0,
    visualActivationNorm: 0,
    visualAntibodyBurst: 0,
    lastPathogenType: 'none',
    macrophagePos: MACROPHAGE_HOME_POS.clone(),
    macrophageTargetIdx: -1,
    macrophageFlashTimer: 0,
    microRoot,
    matrixFiberMat,
    cytokineInstancedMesh,
    cytokineMat,
    cytokineRecords,
    macrophagePivot,
    macrophageBodyMesh,
    macrophageNucleusMesh,
    macrophageOuterMat,
    macrophageNucleusMat,
    macrophagePhagosomeMat,
    pseudopods,
    neutrophils,
    neutrophilShellMat,
    neutrophilNucleusMat,
    neutrophilGranuleMat,
    tCells,
    tCellMembraneMat,
    tCellNucleusMat,
    tCellReceptorMat,
    bCells,
    bCellMembraneMat,
    bCellNucleusMat,
    bCellReceptorMat,
    antibodyInstancedMesh,
    antibodyMat,
    antibodyRecords,
    bacteriaInstancedMesh,
    bacteriaMat,
    bacteriaRecords,
    virusInstancedMesh,
    virusMat,
    virusRecords,
    flashInstancedMesh,
    flashMat,
    flashRecords,
    activeVirusIndices: [],
  };

  rootGroup.userData.immuneMicroRefs = refs;
  freezeStaticTransforms(rootGroup);

  // Populate initial frame cleanly
  updateImmuneMicro(rootGroup, 0, 0, null);
  cytokineInstancedMesh.computeBoundingSphere();

  return rootGroup;
}

function triggerNeutralizationFlash(
  flashes: NeutralizationFlashRecord[],
  origin: THREE.Vector3,
  maxScale: number,
): void {
  let slot = -1;
  let oldestAge = -1;
  for (let i = 0; i < flashes.length; i += 1) {
    if (!flashes[i].active) {
      slot = i;
      break;
    }
    if (flashes[i].age > oldestAge) {
      oldestAge = flashes[i].age;
      slot = i;
    }
  }
  if (slot >= 0) {
    const f = flashes[slot];
    f.active = true;
    f.pos.copy(origin);
    f.age = 0;
    f.duration = 0.38;
    f.maxScale = maxScale;
  }
}

function resetPathogenPool(
  records: PathogenInstanceRecord[],
  seedOffset: number,
): void {
  for (let i = 0; i < records.length; i += 1) {
    const rec = records[i];
    rec.state = 'inactive';
    rec.spawnFade = 0;
    rec.engulfProgress = 0;
    rec.capturedBy = null;
    rec.captorIndex = -1;
    rec.taggedAmount = 0;
    rec.vel.set(0, 0, 0);
    seedPathogenPosition(i, records.length, seedOffset, rec.pos, rec.homeOrbit);
  }
}

function findNearestActivePathogen(
  origin: THREE.Vector3,
  pool: PathogenInstanceRecord[],
  excludeIdxA: number,
  excludeIdxB: number,
): number {
  let bestIdx = -1;
  let bestDistSq = Infinity;
  let fallbackIdx = -1;
  let fallbackDistSq = Infinity;

  for (let i = 0; i < pool.length; i += 1) {
    const rec = pool[i];
    if (rec.state !== 'active') continue;
    const dSq = origin.distanceToSquared(rec.pos);
    if (dSq < fallbackDistSq) {
      fallbackDistSq = dSq;
      fallbackIdx = i;
    }
    if (i !== excludeIdxA && i !== excludeIdxB && dSq < bestDistSq) {
      bestDistSq = dSq;
      bestIdx = i;
    }
  }

  return bestIdx >= 0 ? bestIdx : fallbackIdx;
}

/**
 * Per-frame update for Phase 42 Immune Micro (strictly zero per-frame allocations):
 * - Calm baseline (`infectionLevel < 15`): steady patrol speed, soft organic pseudopod
 *   undulation, emerald-cyan cytokine radiance.
 * - Active infection (`infectionLevel > 25` or `immuneActivation > 40`): accelerates
 *   neutrophil & T-cell patrol speeds, intensifies macrophage pseudopod pulsing, shifts
 *   ambient cytokine glow toward alert amber-emerald radiance, and surges glowing
 *   golden-cyan Y-shaped antibodies from B-cells whenever `immuneActivation > 35`.
 * - Selection highlight: crisply highlights `neutrophil`, `macrophage`, `t_lymphocyte`,
 *   or `b_lymphocyte`.
 */
export function updateImmuneMicro(
  group: THREE.Group,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null = null,
): void {
  const refs = group.userData.immuneMicroRefs as ImmuneMicroRefs | undefined;
  if (!refs) return;

  const safeDt = dt > 0 ? Math.min(dt, 0.1) : 0;

  const isArrest =
    physiologyEngine.ecgRhythm === 'arrest' ||
    physiologyEngine.status === 'arrest' ||
    physiologyEngine.bpm <= 0;

  const effectivePulse = isArrest ? 0 : pulse;
  const rawInfection = physiologyEngine.infectionLevel;
  const rawActivation = physiologyEngine.immuneActivation;

  // Target immune mobilization factors
  const infectionDrive =
    rawInfection > 25
      ? clamp01(0.32 + ((rawInfection - 25) / 55) * 0.68)
      : clamp01((rawInfection - 12) / 30) * 0.25;
  const activationDrive =
    rawActivation > 40
      ? clamp01(0.32 + ((rawActivation - 40) / 50) * 0.68)
      : clamp01((rawActivation - 20) / 35) * 0.22;
  const targetAlert = clamp01(Math.max(infectionDrive, activationDrive));

  // B-Cell Y-shaped antibody burst activates cleanly whenever immuneActivation > 35
  const targetAntibodyBurst =
    rawActivation > 35
      ? clamp01(0.28 + ((rawActivation - 35) / 55) * 0.72)
      : 0;

  if (safeDt > 0) {
    refs.visualInfectionNorm = THREE.MathUtils.damp(
      refs.visualInfectionNorm,
      clamp01(rawInfection / 80),
      4.8,
      safeDt,
    );
    refs.visualActivationNorm = THREE.MathUtils.damp(
      refs.visualActivationNorm,
      targetAlert,
      4.5,
      safeDt,
    );
    refs.visualAntibodyBurst = THREE.MathUtils.damp(
      refs.visualAntibodyBurst,
      targetAntibodyBurst,
      4.8,
      safeDt,
    );
  } else {
    refs.visualInfectionNorm = clamp01(rawInfection / 80);
    refs.visualActivationNorm = targetAlert;
    refs.visualAntibodyBurst = targetAntibodyBurst;
  }

  const alertNorm = refs.visualActivationNorm;
  const antibodyBurst = refs.visualAntibodyBurst;

  // Patrol speed accelerates up to ~2.9x during active infection / immune alert
  const speedMultiplier = isArrest ? 0.08 : 1.0 + alertNorm * 1.9;

  if (safeDt > 0) {
    refs.elapsed += safeDt * (isArrest ? 0.15 : 1.0);
    refs.patrolClock += safeDt * speedMultiplier;
  }

  const t = refs.elapsed;
  const patrolT = refs.patrolClock;
  const colorBlend = safeDt > 0 ? 1 - Math.exp(-7.5 * safeDt) : 1;

  // Gentle micro-stage float
  refs.microRoot.position.y = Math.sin(t * 0.85) * 0.0022;
  refs.microRoot.rotation.y = -0.05 + Math.sin(t * 0.24) * 0.05;

  const alertWave = 0.5 + 0.5 * Math.sin(t * (4.4 + alertNorm * 3.6));

  // Selection states
  const isMacrophageSelected = selectedAnatomyId === 'macrophage';
  const isNeutrophilSelected = selectedAnatomyId === 'neutrophil';
  const isTCellSelected = selectedAnatomyId === 't_lymphocyte';
  const isBCellSelected = selectedAnatomyId === 'b_lymphocyte';
  const isBacteriaSelected = selectedAnatomyId === 'bacteria_pathogen';
  const isVirusSelected = selectedAnatomyId === 'virus_pathogen';
  const isPhagocytosisSelected = selectedAnatomyId === 'phagocytosis';
  const isGeneralImmuneSelected =
    selectedAnatomyId === 'immune' ||
    selectedAnatomyId === 'spleen' ||
    selectedAnatomyId === 'thymus' ||
    selectedAnatomyId === 'lymph_nodes';

  // Phase 43: Read live pathogen outbreak state from PhysiologyEngine
  const pathogenType = physiologyEngine.pathogenType;
  const pathogenCount = physiologyEngine.pathogenCount;
  const hasActiveOutbreak = pathogenType !== 'none' && pathogenCount > 0;

  if (refs.lastPathogenType !== pathogenType) {
    resetPathogenPool(refs.bacteriaRecords, 0.35 + t * 0.13);
    resetPathogenPool(refs.virusRecords, 1.45 + t * 0.17);
    refs.macrophageTargetIdx = -1;
    for (let i = 0; i < refs.neutrophils.length; i += 1) {
      refs.neutrophils[i].targetPathogenIdx = -1;
    }
    refs.lastPathogenType = pathogenType;
  }

  const activePool =
    pathogenType === 'bacteria'
      ? refs.bacteriaRecords
      : pathogenType === 'virus'
        ? refs.virusRecords
        : null;

  // Sync visible pathogen pool count proportionally to physiologyEngine.pathogenCount
  const desiredActivePathogens =
    activePool && pathogenCount > 0
      ? Math.min(
          activePool.length,
          Math.max(1, Math.round((pathogenCount / 100) * activePool.length)),
        )
      : 0;

  if (activePool) {
    let currentlyLiving = 0;
    for (let i = 0; i < activePool.length; i += 1) {
      if (activePool[i].state !== 'inactive') {
        currentlyLiving += 1;
      }
    }

    if (currentlyLiving < desiredActivePathogens) {
      for (
        let i = 0;
        i < activePool.length && currentlyLiving < desiredActivePathogens;
        i += 1
      ) {
        const rec = activePool[i];
        if (rec.state === 'inactive') {
          rec.state = 'active';
          rec.spawnFade = 0.08;
          rec.engulfProgress = 0;
          rec.capturedBy = null;
          rec.captorIndex = -1;
          rec.taggedAmount = 0;
          seedPathogenPosition(
            i,
            activePool.length,
            (pathogenType === 'virus' ? 1.45 : 0.35) + t * 0.41,
            rec.pos,
            rec.homeOrbit,
          );
          currentlyLiving += 1;
        }
      }
    } else if (currentlyLiving > desiredActivePathogens) {
      for (
        let i = activePool.length - 1;
        i >= 0 && currentlyLiving > desiredActivePathogens;
        i -= 1
      ) {
        const rec = activePool[i];
        if (rec.state === 'active') {
          rec.state = 'inactive';
          rec.spawnFade = 0;
          currentlyLiving -= 1;
        }
      }
    }
  } else {
    // Ensure all pathogens vanish immediately when pathogenCount <= 0
    for (let i = 0; i < refs.bacteriaRecords.length; i += 1) {
      refs.bacteriaRecords[i].state = 'inactive';
    }
    for (let i = 0; i < refs.virusRecords.length; i += 1) {
      refs.virusRecords[i].state = 'inactive';
    }
  }

  // Decay flash timers
  if (safeDt > 0) {
    if (refs.macrophageFlashTimer > 0) {
      refs.macrophageFlashTimer = Math.max(0, refs.macrophageFlashTimer - safeDt);
    }
    for (let i = 0; i < refs.neutrophils.length; i += 1) {
      if (refs.neutrophils[i].flashTimer > 0) {
        refs.neutrophils[i].flashTimer = Math.max(
          0,
          refs.neutrophils[i].flashTimer - safeDt,
        );
      }
    }
  }

  // =========================================================================
  // 1. MICROENVIRONMENT BACKDROP — Alert Amber-Emerald Cytokine Radiance
  // =========================================================================
  SCRATCH_COLOR.copy(MATRIX_CALM_COLOR).lerp(
    MATRIX_ALERT_COLOR,
    alertNorm * 0.62,
  );
  _emissiveScratch
    .copy(MATRIX_CALM_EMISSIVE)
    .lerp(MATRIX_ALERT_EMISSIVE, alertNorm * (0.58 + 0.32 * alertWave));

  refs.matrixFiberMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.matrixFiberMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.matrixFiberMat.emissiveIntensity = isArrest
    ? 0.18
    : 0.42 + alertNorm * (0.55 + 0.28 * alertWave);
  refs.matrixFiberMat.userData.lodBaseOpacity = 0.22 + alertNorm * 0.1;

  // Update floating cytokine signaling motes
  _colorMixA
    .copy(CYTOKINE_CALM_EMERALD)
    .lerp(CYTOKINE_ALERT_AMBER, alertNorm * (0.68 + 0.24 * alertWave));
  _colorMixB
    .copy(CYTOKINE_CALM_CYAN)
    .lerp(CYTOKINE_ALERT_EMERALD, alertNorm * 0.78);

  refs.cytokineMat.emissive.lerp(_colorMixA, colorBlend);
  refs.cytokineMat.emissiveIntensity = isArrest
    ? 0.35
    : 1.15 + alertNorm * (0.95 + 0.45 * alertWave);

  const cytokineCount = refs.cytokineRecords.length;
  for (let i = 0; i < cytokineCount; i += 1) {
    const rec = refs.cytokineRecords[i];
    const phase = patrolT * rec.driftFreq + rec.phase;

    _dummy.position.set(
      rec.basePos.x + Math.sin(phase) * rec.driftAmp.x,
      rec.basePos.y + Math.cos(phase * 0.85 + 0.7) * rec.driftAmp.y,
      rec.basePos.z + Math.sin(phase * 1.15 + 1.4) * rec.driftAmp.z,
    );
    _dummy.rotation.set(0, 0, 0);
    const pulseScale =
      rec.baseScale *
      (0.86 + 0.24 * Math.sin(phase * 1.8) + alertNorm * 0.32);
    _dummy.scale.setScalar(pulseScale);
    _dummy.updateMatrix();
    refs.cytokineInstancedMesh.setMatrixAt(i, _dummy.matrix);

    SCRATCH_COLOR.copy(_colorMixA).lerp(_colorMixB, rec.tintMix);
    refs.cytokineInstancedMesh.setColorAt(i, SCRATCH_COLOR);
  }
  refs.cytokineInstancedMesh.instanceMatrix.needsUpdate = true;
  if (refs.cytokineInstancedMesh.instanceColor) {
    refs.cytokineInstancedMesh.instanceColor.needsUpdate = true;
  }

  // =========================================================================
  // 2. HERO MACROPHAGE — Active Pursuit, Pseudopod Lunging & Phagocytosis
  // =========================================================================
  let macroHasChaseTarget = false;
  if (activePool && hasActiveOutbreak && !isArrest) {
    const currentTarget =
      refs.macrophageTargetIdx >= 0 && refs.macrophageTargetIdx < activePool.length
        ? activePool[refs.macrophageTargetIdx]
        : null;
    if (!currentTarget || currentTarget.state !== 'active') {
      refs.macrophageTargetIdx = findNearestActivePathogen(
        refs.macrophagePos,
        activePool,
        -1,
        -1,
      );
    }

    if (refs.macrophageTargetIdx >= 0) {
      const targetRec = activePool[refs.macrophageTargetIdx];
      macroHasChaseTarget = true;

      // Steer & lunge macrophage toward nearest active pathogen within central viewport arena
      _vecA.copy(targetRec.pos);
      _vecB.copy(_vecA).sub(MACROPHAGE_HOME_POS);
      const offsetLen = _vecB.length();
      if (offsetLen > 0.056) {
        _vecB.multiplyScalar(0.056 / offsetLen);
      }
      _vecA.copy(MACROPHAGE_HOME_POS).add(_vecB);

      if (safeDt > 0) {
        const distToTarget = refs.macrophagePos.distanceTo(targetRec.pos);
        const lungeRate = distToTarget < 0.055 ? 4.4 : 2.6;
        const moveBlend = 1 - Math.exp(-lungeRate * safeDt);
        refs.macrophagePos.lerp(_vecA, moveBlend);

        // Initiate engulfment when pathogen enters macrophage capture radius
        if (distToTarget <= MACROPHAGE_CAPTURE_RADIUS && targetRec.state === 'active') {
          targetRec.state = 'engulfing';
          targetRec.engulfProgress = 0;
          targetRec.capturedBy = 'macrophage';
          targetRec.captorIndex = 0;
          refs.macrophageTargetIdx = -1;
        }
      }
    }
  } else {
    refs.macrophageTargetIdx = -1;
    // Glide back smoothly to resting hover position
    _vecA.set(
      MACROPHAGE_HOME_POS.x + Math.sin(t * 0.65) * 0.0025,
      MACROPHAGE_HOME_POS.y + Math.cos(t * 0.8) * 0.0028,
      MACROPHAGE_HOME_POS.z + Math.sin(t * 0.52 + 1.0) * 0.002,
    );
    if (safeDt > 0) {
      refs.macrophagePos.lerp(_vecA, 1 - Math.exp(-2.8 * safeDt));
    } else {
      refs.macrophagePos.copy(_vecA);
    }
  }

  const macroFlashBoost = clamp01(refs.macrophageFlashTimer / 0.36);
  const macroFreq = 1.65 + alertNorm * 2.4;
  const macroPulse =
    1.0 +
    effectivePulse * 0.025 +
    macroFlashBoost * 0.08 +
    Math.sin(t * macroFreq) * (0.022 + alertNorm * 0.042);

  refs.macrophagePivot.position.copy(refs.macrophagePos);
  refs.macrophagePivot.rotation.set(
    Math.sin(t * 0.35) * 0.08,
    Math.sin(t * 0.28) * 0.14,
    Math.cos(t * 0.31) * 0.06,
  );
  refs.macrophageBodyMesh.scale.set(
    macroPulse * (1 + 0.03 * Math.sin(t * macroFreq * 1.3)),
    macroPulse * (1 - 0.025 * Math.sin(t * macroFreq * 1.3)),
    macroPulse,
  );
  refs.macrophageNucleusMesh.scale.setScalar(
    1.0 + effectivePulse * 0.03 + alertNorm * 0.06 * alertWave + macroFlashBoost * 0.12,
  );

  // Compute chase direction in macrophage-local space so facing pseudopods stretch eagerly toward prey
  if (macroHasChaseTarget && activePool && refs.macrophageTargetIdx >= 0) {
    _vecC
      .copy(activePool[refs.macrophageTargetIdx].pos)
      .sub(refs.macrophagePos)
      .normalize();
  } else {
    _vecC.set(0, 0, 0);
  }

  // Undulate each pseudopod organically (extending & lunging faster during chase)
  const podSwayAmp = 0.14 + alertNorm * 0.22;
  const podStretchAmp = 0.14 + alertNorm * 0.28;
  for (let i = 0; i < refs.pseudopods.length; i += 1) {
    const pod = refs.pseudopods[i];
    const wave = Math.sin(t * (1.85 + alertNorm * 2.55) + pod.phaseOffset);
    const wave2 = Math.cos(t * (1.3 + alertNorm * 1.9) + pod.phaseOffset * 1.3);

    _quatA.setFromAxisAngle(pod.swayAxis, wave * podSwayAmp);
    pod.pivot.quaternion.copy(pod.baseQuat).premultiply(_quatA);

    const aimAlignment = macroHasChaseTarget
      ? Math.max(0, pod.baseDir.dot(_vecC))
      : 0;
    const lenFactor =
      pod.baseLengthScale *
      (1.0 + wave2 * podStretchAmp + alertNorm * 0.14 + aimAlignment * 0.42);
    const widFactor =
      pod.baseWidthScale * (1.0 - wave2 * (podStretchAmp * 0.25));
    pod.pivot.scale.set(widFactor, lenFactor, widFactor);
  }

  SCRATCH_COLOR.copy(MACROPHAGE_TEAL_BASE);
  _emissiveScratch.copy(MACROPHAGE_EMISSIVE);
  if (alertNorm > 0.02) {
    _emissiveScratch.lerp(
      MACROPHAGE_ALERT_GLOW,
      alertNorm * (0.45 + 0.25 * alertWave),
    );
  }
  let macroEmissive = isArrest
    ? 0.22
    : 0.58 + alertNorm * (0.48 + 0.28 * alertWave) + effectivePulse * 0.14;
  if (macroFlashBoost > 0.01) {
    _flashColorScratch
      .copy(NEUTRALIZE_CYAN_COLOR)
      .lerp(NEUTRALIZE_GOLD_COLOR, 0.45);
    SCRATCH_COLOR.lerp(_flashColorScratch, macroFlashBoost * 0.65);
    _emissiveScratch.lerp(_flashColorScratch, macroFlashBoost * 0.9);
    macroEmissive += macroFlashBoost * 1.55;
  }
  if (isMacrophageSelected || isPhagocytosisSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_WHITE, 0.28);
    _emissiveScratch.lerp(SELECTION_GLOW_CYAN, 0.65);
    macroEmissive = Math.max(macroEmissive + 0.55, 1.42 + effectivePulse * 0.24);
  } else if (isGeneralImmuneSelected) {
    _emissiveScratch.lerp(SELECTION_GLOW_EMERALD, 0.28);
    macroEmissive += 0.22;
  }

  refs.macrophageOuterMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.macrophageOuterMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.macrophageOuterMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(
          refs.macrophageOuterMat.emissiveIntensity,
          macroEmissive,
          8.5,
          safeDt,
        )
      : macroEmissive;
  refs.macrophageOuterMat.userData.lodBaseOpacity =
    isMacrophageSelected || isPhagocytosisSelected ? 0.62 : 0.5;

  refs.macrophageNucleusMat.emissive
    .copy(MACROPHAGE_NUCLEUS_EMISSIVE)
    .lerp(
      NEUTRALIZE_GOLD_COLOR,
      macroFlashBoost * 0.7,
    )
    .lerp(
      SELECTION_GLOW_CYAN,
      isMacrophageSelected || isPhagocytosisSelected ? 0.55 : 0,
    );
  refs.macrophageNucleusMat.emissiveIntensity = isArrest
    ? 0.36
    : (isMacrophageSelected || isPhagocytosisSelected ? 1.95 : 1.2) +
      alertNorm * (0.45 + 0.25 * alertWave) +
      macroFlashBoost * 1.4;

  refs.macrophagePhagosomeMat.emissiveIntensity = isArrest
    ? 0.3
    : (isMacrophageSelected || isPhagocytosisSelected ? 1.7 : 1.08) +
      alertNorm * 0.55 +
      macroFlashBoost * 1.2;

  // =========================================================================
  // 3. PATROLLING NEUTROPHILS — Active Pathogen Pursuit & Phagocytic Lunge
  // =========================================================================
  let maxNeutFlashBoost = 0;
  for (let i = 0; i < refs.neutrophils.length; i += 1) {
    const rec = refs.neutrophils[i];
    if (safeDt > 0) {
      rec.phase = (rec.phase + safeDt * rec.baseSpeed * speedMultiplier) % 1;
    }

    const neutFlashBoost = clamp01(rec.flashTimer / 0.36);
    if (neutFlashBoost > maxNeutFlashBoost) {
      maxNeutFlashBoost = neutFlashBoost;
    }

    let isChasing = false;
    if (activePool && hasActiveOutbreak && !isArrest) {
      const currentTarget =
        rec.targetPathogenIdx >= 0 && rec.targetPathogenIdx < activePool.length
          ? activePool[rec.targetPathogenIdx]
          : null;
      if (!currentTarget || currentTarget.state !== 'active') {
        const prevNeutTarget =
          i > 0 ? refs.neutrophils[i - 1].targetPathogenIdx : -1;
        rec.targetPathogenIdx = findNearestActivePathogen(
          rec.currentPos,
          activePool,
          refs.macrophageTargetIdx,
          prevNeutTarget,
        );
      }

      if (rec.targetPathogenIdx >= 0) {
        const targetRec = activePool[rec.targetPathogenIdx];
        isChasing = true;
        _vecA.copy(targetRec.pos).sub(rec.currentPos);
        const dist = _vecA.length();

        if (dist > 0.0001) {
          _vecA.multiplyScalar(1 / dist);
          rec.chaseDir.lerp(_vecA, safeDt > 0 ? 1 - Math.exp(-9.0 * safeDt) : 1).normalize();
        }

        if (safeDt > 0) {
          // Accelerate into a decisive phagocytic lunge as the neutrophil closes in
          const baseChaseSpeed =
            (pathogenType === 'bacteria' ? 0.088 : 0.072) *
            (0.85 + alertNorm * 0.65);
          const lungeBoost = dist < 0.038 ? 1.48 : 1.0;
          const step = Math.min(dist, baseChaseSpeed * lungeBoost * safeDt);
          rec.currentPos.addScaledVector(rec.chaseDir, step);

          if (dist <= NEUTROPHIL_CAPTURE_RADIUS && targetRec.state === 'active') {
            targetRec.state = 'engulfing';
            targetRec.engulfProgress = 0;
            targetRec.capturedBy = 'neutrophil';
            targetRec.captorIndex = i;
            rec.targetPathogenIdx = -1;
          }
        }

        rec.group.position.copy(rec.currentPos);
        _tangent.copy(rec.chaseDir);
      }
    }

    if (!isChasing) {
      rec.targetPathogenIdx = -1;
      rec.curve.getPointAt(rec.phase, SCRATCH_VEC3);
      rec.curve.getTangentAt(rec.phase, _tangent).normalize();

      // Subtle organic chemotactic sway perpendicular to path
      const wobble =
        Math.sin(patrolT * 3.4 + rec.wobblePhase) * (0.0022 + alertNorm * 0.0026);
      _vecB.set(
        SCRATCH_VEC3.x + wobble * 0.7,
        SCRATCH_VEC3.y + Math.cos(patrolT * 2.9 + rec.wobblePhase) * 0.002,
        SCRATCH_VEC3.z,
      );

      if (safeDt > 0) {
        rec.currentPos.lerp(_vecB, 1 - Math.exp(-4.5 * safeDt));
      } else {
        rec.currentPos.copy(_vecB);
      }
      rec.group.position.copy(rec.currentPos);
      rec.chaseDir.copy(_tangent);
    }

    // Orient along travel/chase heading with rolling tumble
    _quatA.setFromUnitVectors(_upAxis, _tangent);
    _quatB.setFromAxisAngle(_upAxis, patrolT * 0.9 + rec.wobblePhase);
    rec.group.quaternion.copy(_quatA).multiply(_quatB);

    const nScale =
      rec.baseScale *
      (1.0 +
        effectivePulse * 0.025 +
        alertNorm * 0.06 * alertWave +
        neutFlashBoost * 0.14) *
      (isNeutrophilSelected || isPhagocytosisSelected ? 1.12 : 1.0);
    rec.group.scale.setScalar(nScale);

    // Gentle internal rotation so the multi-lobed violet nucleus reads clearly from every angle
    rec.nucleusGroup.rotation.set(
      patrolT * 0.55 + rec.wobblePhase,
      patrolT * 0.72,
      0,
    );
  }

  SCRATCH_COLOR.copy(NEUTROPHIL_SHELL_COLOR);
  _emissiveScratch.copy(NEUTROPHIL_SHELL_EMISSIVE);
  let neutShellEmissive = isArrest
    ? 0.18
    : 0.45 + alertNorm * (0.48 + 0.24 * alertWave);
  let neutNucEmissive = isArrest
    ? 0.45
    : 1.4 + alertNorm * (0.55 + 0.3 * alertWave);

  if (maxNeutFlashBoost > 0.01) {
    _flashColorScratch
      .copy(NEUTRALIZE_CYAN_COLOR)
      .lerp(NEUTRALIZE_GOLD_COLOR, 0.5);
    SCRATCH_COLOR.lerp(_flashColorScratch, maxNeutFlashBoost * 0.55);
    _emissiveScratch.lerp(_flashColorScratch, maxNeutFlashBoost * 0.85);
    neutShellEmissive += maxNeutFlashBoost * 1.45;
    neutNucEmissive += maxNeutFlashBoost * 0.95;
  }

  if (isNeutrophilSelected || isPhagocytosisSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_WHITE, 0.35);
    _emissiveScratch.lerp(SELECTION_GLOW_CYAN, 0.75);
    neutShellEmissive = Math.max(neutShellEmissive + 0.58, 1.38);
    neutNucEmissive = Math.max(neutNucEmissive + 0.55, 2.15);
  } else if (isGeneralImmuneSelected) {
    _emissiveScratch.lerp(SELECTION_GLOW_CYAN, 0.25);
    neutShellEmissive += 0.2;
  }

  refs.neutrophilShellMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.neutrophilShellMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.neutrophilShellMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(
          refs.neutrophilShellMat.emissiveIntensity,
          neutShellEmissive,
          8.5,
          safeDt,
        )
      : neutShellEmissive;
  refs.neutrophilShellMat.userData.lodBaseOpacity =
    isNeutrophilSelected || isPhagocytosisSelected ? 0.48 : 0.38;

  refs.neutrophilNucleusMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(
          refs.neutrophilNucleusMat.emissiveIntensity,
          neutNucEmissive,
          8.5,
          safeDt,
        )
      : neutNucEmissive;
  refs.neutrophilGranuleMat.emissiveIntensity = neutNucEmissive * 0.82;

  // =========================================================================
  // 4. T-LYMPHOCYTES — Reconnaissance Orbit & Stronger Viral Surge
  // =========================================================================
  const isViralAttack = pathogenType === 'virus' && pathogenCount > 0;
  const tCellSpeedBoost = isViralAttack ? 1.45 : 1.0;

  for (let i = 0; i < refs.tCells.length; i += 1) {
    const rec = refs.tCells[i];
    if (safeDt > 0) {
      rec.angle += safeDt * rec.baseAngularSpeed * speedMultiplier * tCellSpeedBoost;
    }

    // Tighten orbit during infection and converge further during viral mobilization
    const radiusScale = 1.0 - alertNorm * (isViralAttack ? 0.24 : 0.14);
    const lx = Math.cos(rec.angle) * rec.orbitRadiusX * radiusScale;
    const ly = Math.sin(rec.angle * 1.15) * rec.orbitRadiusY * radiusScale;
    const lz = Math.sin(rec.angle) * rec.orbitRadiusZ * radiusScale;

    // Apply orbital plane tilt
    const cosX = Math.cos(rec.orbitTiltX);
    const sinX = Math.sin(rec.orbitTiltX);
    const cosZ = Math.cos(rec.orbitTiltZ);
    const sinZ = Math.sin(rec.orbitTiltZ);

    const ty = ly * cosX - lz * sinX;
    const tz = ly * sinX + lz * cosX;
    const tx = lx * cosZ - ty * sinZ;
    const ty2 = lx * sinZ + ty * cosZ;

    rec.group.position.set(
      rec.orbitCenter.x + tx,
      rec.orbitCenter.y + ty2,
      rec.orbitCenter.z + tz,
    );

    rec.group.rotation.set(
      patrolT * rec.spinSpeed * 0.7,
      patrolT * rec.spinSpeed * tCellSpeedBoost,
      Math.sin(rec.angle) * 0.35,
    );

    const tScale =
      rec.baseScale *
      (1.0 +
        effectivePulse * 0.02 +
        alertNorm * (isViralAttack ? 0.11 : 0.07) * alertWave) *
      (isTCellSelected ? 1.14 : 1.0);
    rec.group.scale.setScalar(tScale);
  }

  SCRATCH_COLOR.copy(TCELL_MEMBRANE_COLOR);
  _emissiveScratch.copy(TCELL_MEMBRANE_EMISSIVE);
  let tMemEmissive = isArrest
    ? 0.24
    : 0.68 +
      alertNorm * (0.58 + 0.32 * alertWave) +
      (isViralAttack ? 0.35 : 0);
  let tRecEmissive = isArrest
    ? 0.38
    : 1.32 +
      alertNorm * (0.72 + 0.36 * alertWave) +
      (isViralAttack ? 0.45 : 0);

  if (isTCellSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_WHITE, 0.32);
    _emissiveScratch.lerp(SELECTION_GLOW_CYAN, 0.72);
    tMemEmissive = Math.max(tMemEmissive + 0.58, 1.55);
    tRecEmissive = Math.max(tRecEmissive + 0.65, 2.25);
  } else if (isGeneralImmuneSelected) {
    _emissiveScratch.lerp(SELECTION_GLOW_CYAN, 0.25);
    tMemEmissive += 0.2;
  }

  refs.tCellMembraneMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.tCellMembraneMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.tCellMembraneMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(
          refs.tCellMembraneMat.emissiveIntensity,
          tMemEmissive,
          8.5,
          safeDt,
        )
      : tMemEmissive;
  refs.tCellMembraneMat.userData.lodBaseOpacity = isTCellSelected ? 0.72 : 0.62;

  refs.tCellNucleusMat.emissiveIntensity = tRecEmissive * 0.92;
  refs.tCellReceptorMat.emissive
    .copy(TCELL_RECEPTOR_EMISSIVE)
    .lerp(SELECTION_GLOW_CYAN, isTCellSelected ? 0.68 : alertNorm * 0.45);
  refs.tCellReceptorMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(
          refs.tCellReceptorMat.emissiveIntensity,
          tRecEmissive,
          8.5,
          safeDt,
        )
      : tRecEmissive;

  // =========================================================================
  // 5. PHASE 43 — UPDATE 3D BACTERIA & VIRUS INSTANCES + ENGULFMENT PULL
  // =========================================================================
  const isReplicating = rawActivation < 50 && hasActiveOutbreak && !isArrest;
  const showBacteria = pathogenType === 'bacteria' && pathogenCount > 0;
  const showViruses = pathogenType === 'virus' && pathogenCount > 0;

  refs.bacteriaInstancedMesh.visible = showBacteria;
  refs.virusInstancedMesh.visible = showViruses;

  // 5A. Update Bacteria Pool (Glowing toxic lime-amber wriggling bacilli)
  if (showBacteria) {
    let bacEmissive = isArrest
      ? 0.4
      : 1.28 + alertNorm * 0.45 + 0.22 * alertWave;
    if (isBacteriaSelected) {
      bacEmissive = Math.max(bacEmissive + 0.55, 2.05);
    }
    refs.bacteriaMat.emissiveIntensity = bacEmissive;

    for (let i = 0; i < refs.bacteriaRecords.length; i += 1) {
      const rec = refs.bacteriaRecords[i];
      if (rec.state === 'inactive') {
        _dummy.position.set(0, 0, 0);
        _dummy.scale.setScalar(0.0001);
        _dummy.updateMatrix();
        refs.bacteriaInstancedMesh.setMatrixAt(i, _dummy.matrix);
        continue;
      }

      if (rec.state === 'active') {
        if (safeDt > 0) {
          rec.spawnFade = Math.min(1, rec.spawnFade + safeDt * 2.8);
          const wPhase = t * rec.wriggleFreq + rec.phase;
          const driftSpeed = isArrest ? 0.002 : 0.015;
          rec.pos.x += Math.sin(wPhase * 0.65) * driftSpeed * safeDt;
          rec.pos.y += Math.cos(wPhase * 0.52 + 0.9) * driftSpeed * safeDt;
          rec.pos.z += Math.sin(wPhase * 0.48 + 1.7) * driftSpeed * 0.7 * safeDt;

          // Keep bacilli within visible micro tissue chamber
          _vecA.copy(rec.homeOrbit).sub(rec.pos);
          rec.pos.addScaledVector(_vecA, Math.min(1, safeDt * 0.35));
        }

        const wriggle = Math.sin(t * rec.wriggleFreq + rec.phase);
        const divisionStretch = isReplicating
          ? 1.0 + 0.24 * (0.5 + 0.5 * Math.sin(t * 3.8 + rec.phase))
          : 1.0;
        const s = rec.baseScale * Math.max(0.08, rec.spawnFade) * (isBacteriaSelected ? 1.16 : 1.0);

        _dummy.position.copy(rec.pos);
        _dummy.rotation.set(
          t * rec.spinSpeed * 0.6 + wriggle * 0.45,
          t * rec.spinSpeed + rec.phase,
          wriggle * 0.65,
        );
        _dummy.scale.set(s, s * divisionStretch, s);
        _dummy.updateMatrix();
        refs.bacteriaInstancedMesh.setMatrixAt(i, _dummy.matrix);

        SCRATCH_COLOR.copy(BACTERIA_LIME_COLOR).lerp(
          BACTERIA_AMBER_COLOR,
          rec.colorMix,
        );
        if (isBacteriaSelected) {
          SCRATCH_COLOR.lerp(SELECTION_TINT_WHITE, 0.24);
        }
        refs.bacteriaInstancedMesh.setColorAt(i, SCRATCH_COLOR);
      } else {
        // state === 'engulfing': smoothly pull into capturing neutrophil or macrophage & shrink with cyan-gold glow
        if (rec.capturedBy === 'macrophage') {
          _vecD.copy(refs.macrophagePos);
        } else if (
          rec.capturedBy === 'neutrophil' &&
          rec.captorIndex >= 0 &&
          rec.captorIndex < refs.neutrophils.length
        ) {
          _vecD.copy(refs.neutrophils[rec.captorIndex].currentPos);
        } else {
          _vecD.copy(refs.macrophagePos);
        }

        if (safeDt > 0) {
          rec.engulfProgress += safeDt * 2.4;
          rec.pos.lerp(_vecD, 1 - Math.exp(-10.5 * safeDt));
        }

        if (rec.engulfProgress >= 1.0) {
          // Trigger cyan-gold neutralization flash & notify PhysiologyEngine
          triggerNeutralizationFlash(
            refs.flashRecords,
            _vecD,
            rec.capturedBy === 'macrophage' ? 1.85 : 1.25,
          );
          if (rec.capturedBy === 'macrophage') {
            refs.macrophageFlashTimer = 0.36;
          } else if (
            rec.capturedBy === 'neutrophil' &&
            rec.captorIndex >= 0 &&
            rec.captorIndex < refs.neutrophils.length
          ) {
            refs.neutrophils[rec.captorIndex].flashTimer = 0.36;
          }
          physiologyEngine.recordPhagocytosis(1);

          // Respawn at outer perimeter if pathogenCount still requires this slot, else deactivate
          const remainingDesired =
            physiologyEngine.pathogenType === 'bacteria' &&
            physiologyEngine.pathogenCount > 0
              ? Math.min(
                  refs.bacteriaRecords.length,
                  Math.max(
                    1,
                    Math.round(
                      (physiologyEngine.pathogenCount / 100) *
                        refs.bacteriaRecords.length,
                    ),
                  ),
                )
              : 0;
          if (i < remainingDesired) {
            rec.state = 'active';
            rec.spawnFade = 0.05;
            rec.engulfProgress = 0;
            rec.capturedBy = null;
            rec.captorIndex = -1;
            seedPathogenPosition(
              i,
              refs.bacteriaRecords.length,
              0.7 + t * 1.13,
              rec.pos,
              rec.homeOrbit,
            );
          } else {
            rec.state = 'inactive';
            rec.engulfProgress = 0;
            rec.capturedBy = null;
            rec.captorIndex = -1;
          }
          _dummy.position.set(0, 0, 0);
          _dummy.scale.setScalar(0.0001);
          _dummy.updateMatrix();
          refs.bacteriaInstancedMesh.setMatrixAt(i, _dummy.matrix);
        } else {
          const shrink = Math.max(0.05, 1.0 - rec.engulfProgress * 0.92);
          _dummy.position.copy(rec.pos);
          _dummy.rotation.set(
            t * 6.5 + rec.phase,
            t * 7.2,
            rec.engulfProgress * Math.PI * 2,
          );
          _dummy.scale.setScalar(rec.baseScale * shrink);
          _dummy.updateMatrix();
          refs.bacteriaInstancedMesh.setMatrixAt(i, _dummy.matrix);

          SCRATCH_COLOR.copy(NEUTRALIZE_CYAN_COLOR).lerp(
            NEUTRALIZE_GOLD_COLOR,
            rec.engulfProgress,
          );
          refs.bacteriaInstancedMesh.setColorAt(i, SCRATCH_COLOR);
        }
      }
    }
    refs.bacteriaInstancedMesh.instanceMatrix.needsUpdate = true;
    if (refs.bacteriaInstancedMesh.instanceColor) {
      refs.bacteriaInstancedMesh.instanceColor.needsUpdate = true;
    }
  }

  // 5B. Update Virus Pool (Glowing spiky crimson-magenta icosahedra + antibody tagging)
  refs.activeVirusIndices.length = 0;
  if (showViruses) {
    let virEmissive = isArrest
      ? 0.42
      : 1.38 + alertNorm * 0.52 + 0.25 * alertWave;
    if (isVirusSelected) {
      virEmissive = Math.max(virEmissive + 0.58, 2.2);
    }
    refs.virusMat.emissiveIntensity = virEmissive;

    for (let i = 0; i < refs.virusRecords.length; i += 1) {
      const rec = refs.virusRecords[i];
      if (rec.state === 'inactive') {
        _dummy.position.set(0, 0, 0);
        _dummy.scale.setScalar(0.0001);
        _dummy.updateMatrix();
        refs.virusInstancedMesh.setMatrixAt(i, _dummy.matrix);
        continue;
      }

      if (rec.state === 'active') {
        refs.activeVirusIndices.push(i);
        if (safeDt > 0) {
          rec.spawnFade = Math.min(1, rec.spawnFade + safeDt * 2.8);
          // Antibodies tagging this virus slow its drift down by up to 65%
          const slowFactor = 1.0 - rec.taggedAmount * 0.65;
          const vPhase = t * rec.wriggleFreq * slowFactor + rec.phase;
          const driftSpeed = (isArrest ? 0.002 : 0.017) * slowFactor;

          rec.pos.x += Math.cos(vPhase * 0.72) * driftSpeed * safeDt;
          rec.pos.y += Math.sin(vPhase * 0.58 + 0.6) * driftSpeed * safeDt;
          rec.pos.z += Math.cos(vPhase * 0.5 + 1.4) * driftSpeed * 0.72 * safeDt;

          // Keep viruses inside the visible tissue micro-chamber
          _vecA.copy(rec.homeOrbit).sub(rec.pos);
          rec.pos.addScaledVector(_vecA, Math.min(1, safeDt * 0.3));
        }

        const repPulse = isReplicating
          ? 1.0 + 0.16 * (0.5 + 0.5 * Math.sin(t * 4.2 + rec.phase))
          : 1.0;
        const s =
          rec.baseScale *
          repPulse *
          Math.max(0.08, rec.spawnFade) *
          (isVirusSelected ? 1.18 : 1.0);

        _dummy.position.copy(rec.pos);
        _dummy.rotation.set(
          t * rec.spinSpeed * (1.0 - rec.taggedAmount * 0.55),
          t * rec.spinSpeed * 1.25 + rec.phase,
          t * rec.spinSpeed * 0.6,
        );
        _dummy.scale.setScalar(s);
        _dummy.updateMatrix();
        refs.virusInstancedMesh.setMatrixAt(i, _dummy.matrix);

        SCRATCH_COLOR.copy(VIRUS_CRIMSON_COLOR).lerp(
          VIRUS_MAGENTA_COLOR,
          rec.colorMix,
        );
        // Subtle golden-cyan opsonization sheen once antibodies tag the virus
        if (rec.taggedAmount > 0.02) {
          SCRATCH_COLOR.lerp(ANTIBODY_GOLD_COLOR, rec.taggedAmount * 0.42);
        }
        if (isVirusSelected) {
          SCRATCH_COLOR.lerp(SELECTION_TINT_WHITE, 0.24);
        }
        refs.virusInstancedMesh.setColorAt(i, SCRATCH_COLOR);
      } else {
        // state === 'engulfing': smoothly pull virus into phagocyte & flash cyan-gold
        if (rec.capturedBy === 'macrophage') {
          _vecD.copy(refs.macrophagePos);
        } else if (
          rec.capturedBy === 'neutrophil' &&
          rec.captorIndex >= 0 &&
          rec.captorIndex < refs.neutrophils.length
        ) {
          _vecD.copy(refs.neutrophils[rec.captorIndex].currentPos);
        } else {
          _vecD.copy(refs.macrophagePos);
        }

        if (safeDt > 0) {
          rec.engulfProgress += safeDt * 2.4;
          rec.pos.lerp(_vecD, 1 - Math.exp(-10.5 * safeDt));
        }

        if (rec.engulfProgress >= 1.0) {
          triggerNeutralizationFlash(
            refs.flashRecords,
            _vecD,
            rec.capturedBy === 'macrophage' ? 1.9 : 1.3,
          );
          if (rec.capturedBy === 'macrophage') {
            refs.macrophageFlashTimer = 0.36;
          } else if (
            rec.capturedBy === 'neutrophil' &&
            rec.captorIndex >= 0 &&
            rec.captorIndex < refs.neutrophils.length
          ) {
            refs.neutrophils[rec.captorIndex].flashTimer = 0.36;
          }
          physiologyEngine.recordPhagocytosis(1);

          const remainingDesired =
            physiologyEngine.pathogenType === 'virus' &&
            physiologyEngine.pathogenCount > 0
              ? Math.min(
                  refs.virusRecords.length,
                  Math.max(
                    1,
                    Math.round(
                      (physiologyEngine.pathogenCount / 100) *
                        refs.virusRecords.length,
                    ),
                  ),
                )
              : 0;
          if (i < remainingDesired) {
            rec.state = 'active';
            rec.spawnFade = 0.05;
            rec.engulfProgress = 0;
            rec.capturedBy = null;
            rec.captorIndex = -1;
            rec.taggedAmount = 0;
            seedPathogenPosition(
              i,
              refs.virusRecords.length,
              1.9 + t * 1.27,
              rec.pos,
              rec.homeOrbit,
            );
          } else {
            rec.state = 'inactive';
            rec.engulfProgress = 0;
            rec.capturedBy = null;
            rec.captorIndex = -1;
            rec.taggedAmount = 0;
          }
          _dummy.position.set(0, 0, 0);
          _dummy.scale.setScalar(0.0001);
          _dummy.updateMatrix();
          refs.virusInstancedMesh.setMatrixAt(i, _dummy.matrix);
        } else {
          const shrink = Math.max(0.05, 1.0 - rec.engulfProgress * 0.92);
          _dummy.position.copy(rec.pos);
          _dummy.rotation.set(
            t * 7.0 + rec.phase,
            t * 6.2,
            rec.engulfProgress * Math.PI * 2,
          );
          _dummy.scale.setScalar(rec.baseScale * shrink);
          _dummy.updateMatrix();
          refs.virusInstancedMesh.setMatrixAt(i, _dummy.matrix);

          SCRATCH_COLOR.copy(NEUTRALIZE_CYAN_COLOR).lerp(
            NEUTRALIZE_GOLD_COLOR,
            rec.engulfProgress,
          );
          refs.virusInstancedMesh.setColorAt(i, SCRATCH_COLOR);
        }
      }
    }
    refs.virusInstancedMesh.instanceMatrix.needsUpdate = true;
    if (refs.virusInstancedMesh.instanceColor) {
      refs.virusInstancedMesh.instanceColor.needsUpdate = true;
    }
  }

  // 5C. Update Cyan-Gold Neutralization Flash Pool
  let anyFlashActive = false;
  for (let i = 0; i < refs.flashRecords.length; i += 1) {
    const f = refs.flashRecords[i];
    if (!f.active) {
      _dummy.position.set(0, 0, 0);
      _dummy.scale.setScalar(0.0001);
      _dummy.updateMatrix();
      refs.flashInstancedMesh.setMatrixAt(i, _dummy.matrix);
      continue;
    }

    if (safeDt > 0) {
      f.age += safeDt;
    }
    if (f.age >= f.duration) {
      f.active = false;
      _dummy.position.set(0, 0, 0);
      _dummy.scale.setScalar(0.0001);
      _dummy.updateMatrix();
      refs.flashInstancedMesh.setMatrixAt(i, _dummy.matrix);
      continue;
    }

    anyFlashActive = true;
    const u = clamp01(f.age / f.duration);
    const pulseEnv = Math.sin(u * Math.PI);
    const scale = Math.max(0.0001, (0.35 + u * f.maxScale) * pulseEnv);
    _dummy.position.copy(f.pos);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.setScalar(scale);
    _dummy.updateMatrix();
    refs.flashInstancedMesh.setMatrixAt(i, _dummy.matrix);

    SCRATCH_COLOR.copy(NEUTRALIZE_CYAN_COLOR).lerp(NEUTRALIZE_GOLD_COLOR, u);
    refs.flashInstancedMesh.setColorAt(i, SCRATCH_COLOR);
  }
  refs.flashInstancedMesh.visible = anyFlashActive;
  refs.flashInstancedMesh.instanceMatrix.needsUpdate = true;
  if (refs.flashInstancedMesh.instanceColor) {
    refs.flashInstancedMesh.instanceColor.needsUpdate = true;
  }

  // =========================================================================
  // 6. B-LYMPHOCYTES & Y-SHAPED ANTIBODY BURSTS (+ VIRAL ANTIBODY TAGGING)
  // =========================================================================
  for (let i = 0; i < refs.bCells.length; i += 1) {
    const rec = refs.bCells[i];
    const fPhase = t * (1.1 + alertNorm * 1.4) + rec.floatPhase;

    rec.group.position.set(
      rec.basePosition.x + Math.sin(fPhase * 0.85) * 0.0042,
      rec.basePosition.y + Math.cos(fPhase) * 0.0052,
      rec.basePosition.z + Math.sin(fPhase * 0.7 + 0.8) * 0.0036,
    );
    rec.group.rotation.set(
      t * rec.spinSpeed * 0.45,
      t * rec.spinSpeed * (1.0 + antibodyBurst * 0.9),
      Math.cos(fPhase) * 0.16,
    );

    // Subtle secretory pulse as B-cells release antibodies
    const bScale =
      rec.baseScale *
      (1.0 +
        effectivePulse * 0.02 +
        antibodyBurst * (0.06 + 0.065 * Math.sin(t * 5.2 + rec.floatPhase))) *
      (isBCellSelected ? 1.14 : 1.0);
    rec.group.scale.setScalar(bScale);
  }

  SCRATCH_COLOR.copy(BCELL_MEMBRANE_COLOR);
  _emissiveScratch.copy(BCELL_MEMBRANE_EMISSIVE);
  if (antibodyBurst > 0.02) {
    _emissiveScratch.lerp(
      BCELL_MEMBRANE_SHEEN,
      antibodyBurst * (0.55 + 0.3 * alertWave),
    );
  }
  let bMemEmissive = isArrest
    ? 0.24
    : 0.64 + antibodyBurst * (0.68 + 0.34 * alertWave);
  let bRecEmissive = isArrest
    ? 0.4
    : 1.25 + antibodyBurst * (0.85 + 0.4 * alertWave);

  if (isBCellSelected) {
    SCRATCH_COLOR.lerp(SELECTION_TINT_WHITE, 0.3);
    _emissiveScratch.lerp(SELECTION_GLOW_CYAN, 0.62);
    bMemEmissive = Math.max(bMemEmissive + 0.56, 1.52);
    bRecEmissive = Math.max(bRecEmissive + 0.6, 2.2);
  } else if (isGeneralImmuneSelected) {
    _emissiveScratch.lerp(SELECTION_GLOW_EMERALD, 0.28);
    bMemEmissive += 0.22;
  }

  refs.bCellMembraneMat.color.lerp(SCRATCH_COLOR, colorBlend);
  refs.bCellMembraneMat.emissive.lerp(_emissiveScratch, colorBlend);
  refs.bCellMembraneMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(
          refs.bCellMembraneMat.emissiveIntensity,
          bMemEmissive,
          8.5,
          safeDt,
        )
      : bMemEmissive;
  refs.bCellMembraneMat.userData.lodBaseOpacity = isBCellSelected ? 0.68 : 0.56;

  refs.bCellNucleusMat.emissiveIntensity = bRecEmissive * 0.96;
  refs.bCellReceptorMat.emissiveIntensity =
    safeDt > 0
      ? THREE.MathUtils.damp(
          refs.bCellReceptorMat.emissiveIntensity,
          bRecEmissive,
          8.5,
          safeDt,
        )
      : bRecEmissive;

  // 6B. Update Y-Shaped Antibody Particles (`InstancedMesh`)
  // During viral invasion, antibodies visibly stream straight toward active viral particles to tag & slow them
  const activeVirusCount = refs.activeVirusIndices.length;
  const effectiveAntibodyBurst = isViralAttack
    ? Math.max(antibodyBurst, 0.68)
    : antibodyBurst;
  const antibodySpeedScale = isArrest
    ? 0.05
    : 0.72 + effectiveAntibodyBurst * (isViralAttack ? 1.85 : 1.45);

  refs.antibodyMat.emissive
    .copy(ANTIBODY_GOLD_COLOR)
    .lerp(ANTIBODY_CYAN_COLOR, isBCellSelected ? 0.42 : 0.22 * alertWave);
  refs.antibodyMat.emissiveIntensity = isArrest
    ? 0.3
    : (isBCellSelected ? 2.15 : 1.55) +
      effectiveAntibodyBurst * (0.85 + 0.45 * alertWave);
  refs.antibodyMat.userData.lodBaseOpacity =
    effectiveAntibodyBurst > 0.01
      ? clamp01(0.28 + effectiveAntibodyBurst * 0.7)
      : 0.0;

  const antibodyCount = refs.antibodyRecords.length;
  for (let i = 0; i < antibodyCount; i += 1) {
    const rec = refs.antibodyRecords[i];
    if (safeDt > 0 && effectiveAntibodyBurst > 0.005) {
      rec.phase = (rec.phase + safeDt * rec.speed * antibodySpeedScale) % 1;
    }

    if (effectiveAntibodyBurst <= 0.01) {
      _dummy.position.set(0, 0, 0);
      _dummy.scale.setScalar(0.0001);
      _dummy.updateMatrix();
      refs.antibodyInstancedMesh.setMatrixAt(i, _dummy.matrix);
      continue;
    }

    const originCell = refs.bCells[rec.sourceBCellIndex];
    const p = rec.phase;
    const lifeEnvelope =
      p < 0.12
        ? p / 0.12
        : p > 0.88
          ? (1 - p) / 0.12
          : 1.0;

    if (isViralAttack && activeVirusCount > 0) {
      // Homing antibody stream from B-cell directly onto active viral particles
      const targetVirusIdx = refs.activeVirusIndices[i % activeVirusCount];
      const virusRec = refs.virusRecords[targetVirusIdx];

      _vecA.copy(originCell.group.position);
      _vecB.copy(virusRec.pos);
      const easedP = p * (2 - p);
      _vecC.copy(_vecA).lerp(_vecB, easedP);

      // Gentle arc perpendicular to travel path so streams look organic & fluid
      const arcOffset = Math.sin(p * Math.PI) * rec.spiralAmp * 1.4;
      _vecC.addScaledVector(rec.spiralAxis, arcOffset);

      _dummy.position.copy(_vecC);
      _vecD.copy(_vecB).sub(_vecA);
      if (_vecD.lengthSq() > 1e-8) {
        _vecD.normalize();
      } else {
        _vecD.copy(_upAxis);
      }
      _quatA.setFromUnitVectors(_upAxis, _vecD);
      _quatB.setFromAxisAngle(_vecD, t * rec.spinSpeed + i * 0.7);
      _dummy.quaternion.copy(_quatA).multiply(_quatB);

      // Tag & slow the virus as the antibody reaches its spikes
      if (safeDt > 0 && p >= 0.82 && virusRec.state === 'active') {
        virusRec.taggedAmount = clamp01(virusRec.taggedAmount + safeDt * 1.35);
      }
    } else {
      const radialDist =
        0.014 + p * rec.travelDist * (0.7 + effectiveAntibodyBurst * 0.45);
      const spiralOffset = Math.sin(p * Math.PI * 3.5 + i) * rec.spiralAmp;

      _vecA.copy(originCell.group.position);
      _vecB.copy(rec.emitDir).multiplyScalar(radialDist);
      _vecA.add(_vecB);
      _vecA.addScaledVector(rec.spiralAxis, spiralOffset);

      _dummy.position.copy(_vecA);
      _quatA.setFromUnitVectors(_upAxis, rec.emitDir);
      _quatB.setFromAxisAngle(rec.emitDir, t * rec.spinSpeed + i * 0.7);
      _dummy.quaternion.copy(_quatA).multiply(_quatB);
    }

    const finalScale =
      rec.baseScale *
      lifeEnvelope *
      (0.48 + effectiveAntibodyBurst * 0.78) *
      (isBCellSelected ? 1.15 : 1.0);
    _dummy.scale.setScalar(Math.max(0.0001, finalScale));
    _dummy.updateMatrix();
    refs.antibodyInstancedMesh.setMatrixAt(i, _dummy.matrix);

    // Shimmering golden-cyan antibody color gradient
    SCRATCH_COLOR.copy(ANTIBODY_GOLD_COLOR)
      .lerp(ANTIBODY_LIGHT_GOLD, 0.35 * (1 - p))
      .lerp(
        ANTIBODY_CYAN_COLOR,
        isViralAttack ? 0.28 + p * 0.34 : rec.goldCyanMix * 0.48 + p * 0.2,
      );
    refs.antibodyInstancedMesh.setColorAt(i, SCRATCH_COLOR);
  }
  refs.antibodyInstancedMesh.instanceMatrix.needsUpdate = true;
  if (refs.antibodyInstancedMesh.instanceColor) {
    refs.antibodyInstancedMesh.instanceColor.needsUpdate = true;
  }
}
