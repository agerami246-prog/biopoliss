import * as THREE from 'three';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';

interface NervousMicroQualityPreset {
  somaSphereSegsW: number;
  somaSphereSegsH: number;
  dendriteTubularSegs: number;
  dendriteRadialSegs: number;
  axonRadialSegs: number;
  myelinCapSegs: number;
  myelinRadialSegs: number;
  pulseTorusRadialSegs: number;
  pulseTorusTubularSegs: number;
  neurotransmitterCount: number;
  ntSphereSegs: number;
  vesicleClusterCount: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, NervousMicroQualityPreset> = {
  low: {
    somaSphereSegsW: 18,
    somaSphereSegsH: 14,
    dendriteTubularSegs: 14,
    dendriteRadialSegs: 6,
    axonRadialSegs: 12,
    myelinCapSegs: 6,
    myelinRadialSegs: 14,
    pulseTorusRadialSegs: 10,
    pulseTorusTubularSegs: 24,
    neurotransmitterCount: 60,
    ntSphereSegs: 8,
    vesicleClusterCount: 6,
  },
  medium: {
    somaSphereSegsW: 26,
    somaSphereSegsH: 20,
    dendriteTubularSegs: 20,
    dendriteRadialSegs: 8,
    axonRadialSegs: 18,
    myelinCapSegs: 8,
    myelinRadialSegs: 20,
    pulseTorusRadialSegs: 12,
    pulseTorusTubularSegs: 32,
    neurotransmitterCount: 90,
    ntSphereSegs: 10,
    vesicleClusterCount: 9,
  },
  high: {
    somaSphereSegsW: 32,
    somaSphereSegsH: 24,
    dendriteTubularSegs: 26,
    dendriteRadialSegs: 10,
    axonRadialSegs: 24,
    myelinCapSegs: 10,
    myelinRadialSegs: 26,
    pulseTorusRadialSegs: 14,
    pulseTorusTubularSegs: 40,
    neurotransmitterCount: 100,
    ntSphereSegs: 12,
    vesicleClusterCount: 12,
  },
};

const CHEST_FOCUS_POS = new THREE.Vector3(0, 1.25, 0.02);

// Axon pathway X coordinates inside microRoot local space
const SOMA_CENTER_X = -0.152;
const AXON_START_X = -0.104;
const AXON_END_X = 0.082;
const TERMINAL_BULB_X = 0.098;
const SYNAPTIC_CLEFT_START_X = 0.114;
const SYNAPTIC_CLEFT_END_X = 0.138;
const POSTSYNAPTIC_CAP_X = 0.158;

// 4 Myelin sheath segment X centers and 3 Nodes of Ranvier X centers
const MYELIN_SEGMENT_CENTERS_X = [-0.081, -0.035, 0.011, 0.057] as const;
const MYELIN_SEGMENT_LENGTH = 0.034;
const RANVIER_NODE_CENTERS_X = [-0.058, -0.012, 0.034] as const;

// Pre-allocated bioluminescent neural colors for zero-GC 60 FPS update loop
const SOMA_BASE_COLOR = new THREE.Color('#facc15');
const SOMA_EMISSIVE_COLOR = new THREE.Color('#d97706');
const SOMA_SHEEN_COLOR = new THREE.Color('#fef08a');
const NUCLEUS_BASE_COLOR = new THREE.Color('#38bdf8');
const NUCLEUS_EMISSIVE_COLOR = new THREE.Color('#0284c7');

const AXON_CORE_BASE_COLOR = new THREE.Color('#fde047');
const AXON_CORE_EMISSIVE_COLOR = new THREE.Color('#eab308');

const MYELIN_BASE_COLOR = new THREE.Color('#67e8f9');
const MYELIN_EMISSIVE_COLOR = new THREE.Color('#0891b2');
const MYELIN_SHEEN_COLOR = new THREE.Color('#cffafe');

const RANVIER_RING_COLOR = new THREE.Color('#fef08a');
const RANVIER_RING_EMISSIVE = new THREE.Color('#f59e0b');

const ACTION_POTENTIAL_GOLD = new THREE.Color('#fde047');
const ACTION_POTENTIAL_CYAN = new THREE.Color('#38bdf8');
const ACTION_POTENTIAL_WHITE = new THREE.Color('#f0f9ff');

const POSTSYNAPTIC_BASE_COLOR = new THREE.Color('#f59e0b');
const POSTSYNAPTIC_EMISSIVE_COLOR = new THREE.Color('#b45309');
const RECEPTOR_BASE_COLOR = new THREE.Color('#22d3ee');
const RECEPTOR_EMISSIVE_COLOR = new THREE.Color('#10b981');
const DEPOLARIZATION_FLASH_COLOR = new THREE.Color('#34d399');

const NT_CYAN_COLOR = new THREE.Color('#38bdf8');
const NT_EMERALD_COLOR = new THREE.Color('#10b981');
const NT_GOLD_COLOR = new THREE.Color('#fde047');

const HYPOXIC_DIM_BASE = new THREE.Color('#713f12');
const HYPOXIC_DIM_EMISSIVE = new THREE.Color('#422006');
const HYPOXIC_MYELIN_COLOR = new THREE.Color('#334155');

// Phase 33: Cerebral Ischemia, Acute Stress, and Sedative Restoration palettes
const ISCHEMIA_CRIMSON_COLOR = new THREE.Color('#991b1b');
const ISCHEMIA_VIOLET_COLOR = new THREE.Color('#581c87');
const STRESS_AMBER_COLOR = new THREE.Color('#f59e0b');
const STRESS_ELECTRIC_GOLD_COLOR = new THREE.Color('#fef08a');
const SEDATED_COOL_CYAN_COLOR = new THREE.Color('#38bdf8');
const SEDATED_EMERALD_COLOR = new THREE.Color('#10b981');

const SELECTION_GLOW_CYAN = new THREE.Color('#22d3ee');
const SELECTION_GLOW_EMERALD = new THREE.Color('#10b981');
const SELECTION_GLOW_GOLD = new THREE.Color('#fde047');
const SELECTION_TINT_WHITE = new THREE.Color('#f0f9ff');

// Module-scope scratch objects to guarantee zero garbage collection in updateNervousMicro
const _dummy = new THREE.Object3D();
const _ntPos = new THREE.Vector3();
const _targetColor = new THREE.Color();
const _targetEmissive = new THREE.Color();
const _ntInstanceColor = new THREE.Color();

interface ReceptorDockSpec {
  dockPos: THREE.Vector3;
  releaseOrigin: THREE.Vector3;
  normal: THREE.Vector3;
}

interface NeurotransmitterMoleculeData {
  receptorIndex: number;
  releaseOrigin: THREE.Vector3;
  dockTarget: THREE.Vector3;
  swirlPhase: number;
  swirlRadius: number;
  delayOffset: number;
  travelSpeed: number;
  baseScale: number;
  colorMix: number;
}

interface RanvierNodeRef {
  mesh: THREE.Mesh;
  centerX: number;
  normalizedU: number;
}

interface MyelinSegmentRef {
  mesh: THREE.Mesh;
  centerX: number;
  normalizedU: number;
}

interface NervousMicroRefs {
  elapsed: number;
  apCyclePhase: number;
  synapticBurstTimer: number;
  postsynapticFlash: number;
  visualHypoxia: number;
  visualIschemia: number;
  visualStress: number;
  visualSedated: number;
  visualFiringRate: number;
  microRoot: THREE.Group;
  neuronAxonGroup: THREE.Group;
  somaMesh: THREE.Mesh;
  somaMat: THREE.MeshPhysicalMaterial;
  nucleusMat: THREE.MeshStandardMaterial;
  axonCoreMat: THREE.MeshPhysicalMaterial;
  myelinMat: THREE.MeshPhysicalMaterial;
  myelinSegments: MyelinSegmentRef[];
  ranvierRingMat: THREE.MeshStandardMaterial;
  ranvierNodes: RanvierNodeRef[];
  terminalBulbMesh: THREE.Mesh;
  vesicleClusterMat: THREE.MeshStandardMaterial;
  actionPotentialGroup: THREE.Group;
  apCarrierGroup: THREE.Group;
  apCoreRingMesh: THREE.Mesh;
  apOuterSheathMesh: THREE.Mesh;
  apTrailRingMesh: THREE.Mesh;
  apCoreMat: THREE.MeshStandardMaterial;
  apSheathMat: THREE.MeshPhysicalMaterial;
  apSparkHaloMat: THREE.MeshStandardMaterial;
  synapseGroup: THREE.Group;
  postsynapticCapMesh: THREE.Mesh;
  postsynapticMat: THREE.MeshPhysicalMaterial;
  receptorMat: THREE.MeshStandardMaterial;
  receptorMeshes: THREE.Mesh[];
  cleftHaloMesh: THREE.Mesh;
  cleftHaloMat: THREE.MeshStandardMaterial;
  ntInstancedMesh: THREE.InstancedMesh;
  ntMat: THREE.MeshStandardMaterial;
  ntData: NeurotransmitterMoleculeData[];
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

/**
 * Stamps `anatomyId` and `systemId: 'nervous'` on a group and all its descendants,
 * and sets explicit `renderOrder` on all child meshes.
 */
function stampNervousAnatomyId(
  object: THREE.Object3D,
  anatomyId: string,
  renderOrder: number,
): void {
  object.userData = {
    ...object.userData,
    anatomyId,
    systemId: 'nervous',
  };
  object.traverse((child) => {
    child.userData = {
      ...child.userData,
      anatomyId,
      systemId: 'nervous',
    };
    if (child instanceof THREE.Mesh) {
      child.renderOrder = renderOrder;
    }
  });
}

/**
 * Maps linear action-potential cycle time `u` in [0, 1] to saltatory conduction progress
 * along the axon in [0, 1], pausing briefly at each myelin entry and accelerating rapidly
 * as it jumps across each Node of Ranvier.
 */
function computeSaltatoryProgress(u: number): {
  axonU: number;
  nodeBoost: number;
} {
  const clamped = clamp01(u);
  // 3 Nodes of Ranvier sit at normalized axon positions ~0.247, ~0.495, ~0.742
  // Add a 3-cycle saltatory wave so velocity peaks as it leaps between nodes
  const saltatoryWave = Math.sin(clamped * Math.PI * 4.0);
  const axonU = clamp01(clamped + 0.032 * Math.sin(clamped * Math.PI * 8.0));
  const nodeBoost = 0.5 + 0.5 * Math.cos((clamped * 4.0 - 1.0) * Math.PI * 2.0);
  return {
    axonU,
    nodeBoost: clamp01(nodeBoost * (0.65 + 0.35 * Math.abs(saltatoryWave))),
  };
}

/**
 * Builds stylized radiating dendrite branches extending from the neuronal soma.
 */
function buildSomaDendriteBranches(
  somaGroup: THREE.Group,
  somaMat: THREE.MeshPhysicalMaterial,
  preset: NervousMicroQualityPreset,
): void {
  const dendriteSpecs: Array<{
    dir: THREE.Vector3;
    bend: THREE.Vector3;
    length: number;
    baseRadius: number;
  }> = [
    {
      dir: new THREE.Vector3(-0.78, 0.58, 0.22),
      bend: new THREE.Vector3(-0.12, 0.26, 0.14),
      length: 0.088,
      baseRadius: 0.0072,
    },
    {
      dir: new THREE.Vector3(-0.82, -0.52, 0.24),
      bend: new THREE.Vector3(-0.14, -0.24, 0.12),
      length: 0.086,
      baseRadius: 0.007,
    },
    {
      dir: new THREE.Vector3(-0.94, 0.06, -0.28),
      bend: new THREE.Vector3(-0.18, 0.12, -0.16),
      length: 0.092,
      baseRadius: 0.0075,
    },
    {
      dir: new THREE.Vector3(-0.46, 0.84, -0.26),
      bend: new THREE.Vector3(-0.08, 0.22, -0.14),
      length: 0.082,
      baseRadius: 0.0066,
    },
    {
      dir: new THREE.Vector3(-0.48, -0.82, -0.28),
      bend: new THREE.Vector3(-0.1, -0.22, -0.14),
      length: 0.082,
      baseRadius: 0.0066,
    },
    {
      dir: new THREE.Vector3(-0.35, 0.42, 0.82),
      bend: new THREE.Vector3(-0.12, 0.16, 0.22),
      length: 0.076,
      baseRadius: 0.0062,
    },
    {
      dir: new THREE.Vector3(-0.38, -0.44, 0.8),
      bend: new THREE.Vector3(-0.12, -0.16, 0.22),
      length: 0.074,
      baseRadius: 0.006,
    },
    {
      dir: new THREE.Vector3(-0.28, 0.62, -0.72),
      bend: new THREE.Vector3(-0.08, 0.18, -0.2),
      length: 0.075,
      baseRadius: 0.006,
    },
  ];

  for (let i = 0; i < dendriteSpecs.length; i += 1) {
    const spec = dendriteSpecs[i];
    const dNorm = spec.dir.clone().normalize();
    const p0 = dNorm.clone().multiplyScalar(0.032);
    const p1 = dNorm
      .clone()
      .multiplyScalar(spec.length * 0.48)
      .addScaledVector(spec.bend, 0.045);
    const p2 = dNorm
      .clone()
      .multiplyScalar(spec.length * 0.82)
      .addScaledVector(spec.bend, 0.075);
    const p3 = dNorm
      .clone()
      .multiplyScalar(spec.length * 1.12)
      .addScaledVector(spec.bend, 0.095);

    const curve = new THREE.CatmullRomCurve3([p0, p1, p2, p3]);
    const mainTubeGeo = new THREE.TubeGeometry(
      curve,
      preset.dendriteTubularSegs,
      spec.baseRadius,
      preset.dendriteRadialSegs,
      false,
    );

    // Taper dendrite radius smoothly from soma base to tip
    const posAttr = mainTubeGeo.attributes.position;
    const centerSample = new THREE.Vector3();
    for (let v = 0; v < posAttr.count; v += 1) {
      const ringIdx = Math.floor(v / (preset.dendriteRadialSegs + 1));
      const u = clamp01(ringIdx / preset.dendriteTubularSegs);
      curve.getPointAt(u, centerSample);
      const taper = lerp(1.18, 0.28, u);
      const vx = centerSample.x + (posAttr.getX(v) - centerSample.x) * taper;
      const vy = centerSample.y + (posAttr.getY(v) - centerSample.y) * taper;
      const vz = centerSample.z + (posAttr.getZ(v) - centerSample.z) * taper;
      posAttr.setXYZ(v, vx, vy, vz);
    }
    posAttr.needsUpdate = true;
    mainTubeGeo.computeVertexNormals();

    const mainBranchMesh = new THREE.Mesh(mainTubeGeo, somaMat);
    mainBranchMesh.name = `DendriteBranch_${i}`;
    somaGroup.add(mainBranchMesh);

    // Bifurcating secondary dendrite twig at the outer half of each primary dendrite
    const forkOrigin = p2.clone();
    const forkSide = new THREE.Vector3(-dNorm.y, dNorm.x, dNorm.z * 0.5).normalize();
    const twigMid = forkOrigin
      .clone()
      .addScaledVector(dNorm, spec.length * 0.22)
      .addScaledVector(forkSide, 0.018 * (i % 2 === 0 ? 1 : -1));
    const twigEnd = twigMid
      .clone()
      .addScaledVector(dNorm, spec.length * 0.24)
      .addScaledVector(forkSide, 0.016 * (i % 2 === 0 ? 1 : -1));

    const twigCurve = new THREE.CatmullRomCurve3([forkOrigin, twigMid, twigEnd]);
    const twigGeo = new THREE.TubeGeometry(
      twigCurve,
      Math.max(8, Math.floor(preset.dendriteTubularSegs * 0.55)),
      spec.baseRadius * 0.42,
      Math.max(5, preset.dendriteRadialSegs - 2),
      false,
    );
    const twigMesh = new THREE.Mesh(twigGeo, somaMat);
    twigMesh.name = `DendriteSubTwig_${i}`;
    somaGroup.add(twigMesh);
  }
}

/**
 * Phase 32 — System 6 (Nervous Micro):
 * 1. Presynaptic Neuron & Myelinated Axon (`neuron_axon`):
 *    Soma + nucleus + radiating dendrites + axon hillock + axon core + 4 translucent
 *    myelin sheath segments separated by 3 visible Nodes of Ranvier + flared presynaptic terminal bulb.
 * 2. Traveling Action Potential (`action_potential`):
 *    Bioluminescent electric-gold/cyan energy pulse ring/sheath (`#fde047` / `#38bdf8`)
 *    performing saltatory conduction across the Nodes of Ranvier, synced with `physiologyEngine`.
 * 3. Synaptic Cleft, Postsynaptic Receptors & Neurotransmitters (`synapse_neurotransmitters`):
 *    Postsynaptic dendrite cap across the synaptic cleft studded with cyan-emerald receptor docks
 *    and ~60 to ~100 instanced neurotransmitter molecules bursting across the cleft when the action
 *    potential arrives at the terminal.
 */
export function buildNervousMicro(
  quality: GraphicsQuality,
  sex: AnatomySex,
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];

  const rootGroup = new THREE.Group();
  rootGroup.name = `NervousMicro_${sex}`;
  rootGroup.position.copy(CHEST_FOCUS_POS);
  rootGroup.userData = { systemId: 'nervous' };

  const microRoot = new THREE.Group();
  microRoot.name = 'NervousMicroNeuronUnitRoot';
  microRoot.rotation.set(0.08, -0.12, 0.02);
  rootGroup.add(microRoot);

  // =========================================================================
  // 1. PRESYNAPTIC NEURON & MYELINATED AXON (userData.anatomyId = 'neuron_axon')
  // =========================================================================
  const neuronAxonGroup = new THREE.Group();
  neuronAxonGroup.name = 'PresynapticNeuronAndMyelinatedAxonGroup';
  microRoot.add(neuronAxonGroup);

  const somaMat = new THREE.MeshPhysicalMaterial({
    color: SOMA_BASE_COLOR.clone(),
    emissive: SOMA_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.62,
    roughness: 0.24,
    metalness: 0.06,
    clearcoat: 0.86,
    clearcoatRoughness: 0.16,
    sheen: 0.8,
    sheenRoughness: 0.25,
    sheenColor: SOMA_SHEEN_COLOR.clone(),
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  somaMat.userData = { lodBaseOpacity: 0.78, lodSolidDepthWrite: false };

  const nucleusMat = new THREE.MeshStandardMaterial({
    color: NUCLEUS_BASE_COLOR.clone(),
    emissive: NUCLEUS_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 1.35,
    roughness: 0.18,
    metalness: 0.1,
    transparent: true,
    opacity: 0.94,
    depthWrite: true,
  });
  nucleusMat.userData = { lodBaseOpacity: 0.94, lodSolidDepthWrite: true };

  const axonCoreMat = new THREE.MeshPhysicalMaterial({
    color: AXON_CORE_BASE_COLOR.clone(),
    emissive: AXON_CORE_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.74,
    roughness: 0.22,
    metalness: 0.08,
    clearcoat: 0.82,
    clearcoatRoughness: 0.18,
    transparent: true,
    opacity: 0.94,
    depthWrite: true,
  });
  axonCoreMat.userData = { lodBaseOpacity: 0.94, lodSolidDepthWrite: true };

  const myelinMat = new THREE.MeshPhysicalMaterial({
    color: MYELIN_BASE_COLOR.clone(),
    emissive: MYELIN_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.58,
    roughness: 0.16,
    metalness: 0.04,
    clearcoat: 0.94,
    clearcoatRoughness: 0.12,
    sheen: 0.75,
    sheenColor: MYELIN_SHEEN_COLOR.clone(),
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  myelinMat.userData = { lodBaseOpacity: 0.48, lodSolidDepthWrite: false };

  const ranvierRingMat = new THREE.MeshStandardMaterial({
    color: RANVIER_RING_COLOR.clone(),
    emissive: RANVIER_RING_EMISSIVE.clone(),
    emissiveIntensity: 1.15,
    roughness: 0.2,
    metalness: 0.15,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  ranvierRingMat.userData = { lodBaseOpacity: 0.92, lodSolidDepthWrite: false };

  // A. Neuronal Soma (Cell Body) + Inner Glowing Nucleus + Radiating Dendrites
  const somaSubGroup = new THREE.Group();
  somaSubGroup.name = 'NeuronSomaAndDendrites';
  somaSubGroup.position.set(SOMA_CENTER_X, 0, 0);
  neuronAxonGroup.add(somaSubGroup);

  const somaGeo = new THREE.SphereGeometry(
    0.044,
    preset.somaSphereSegsW,
    preset.somaSphereSegsH,
  );
  // Subtle organic multipolar contour on soma surface
  const somaPos = somaGeo.attributes.position;
  for (let i = 0; i < somaPos.count; i += 1) {
    const x = somaPos.getX(i);
    const y = somaPos.getY(i);
    const z = somaPos.getZ(i);
    const undulation =
      1 +
      0.06 * Math.sin(x * 75 + y * 62) * Math.cos(z * 68) +
      (x > 0 ? 0.12 * smoothstep(0, 0.044, x) : 0);
    somaPos.setXYZ(i, x * undulation * 1.06, y * undulation, z * undulation);
  }
  somaPos.needsUpdate = true;
  somaGeo.computeVertexNormals();

  const somaMesh = new THREE.Mesh(somaGeo, somaMat);
  somaMesh.name = 'NeuronSomaBodyMesh';
  somaSubGroup.add(somaMesh);

  // Inner Glowing Neuronal Nucleus inside the translucent soma
  const nucleusGeo = new THREE.SphereGeometry(
    0.019,
    Math.max(14, preset.somaSphereSegsW - 6),
    Math.max(12, preset.somaSphereSegsH - 4),
  );
  const nucleusMesh = new THREE.Mesh(nucleusGeo, nucleusMat);
  nucleusMesh.name = 'NeuronNucleusMesh';
  nucleusMesh.position.set(-0.004, 0.002, 0);
  somaSubGroup.add(nucleusMesh);

  // Radiating Dendrite Branches around Soma
  buildSomaDendriteBranches(somaSubGroup, somaMat, preset);

  // B. Tapered Axon Hillock funneling from Soma into the Axon Initial Segment
  const hillockGeo = new THREE.CylinderGeometry(
    0.0085,
    0.025,
    0.032,
    preset.axonRadialSegs,
    3,
  );
  hillockGeo.rotateZ(-Math.PI / 2);
  const hillockMesh = new THREE.Mesh(hillockGeo, somaMat);
  hillockMesh.name = 'AxonHillockMesh';
  hillockMesh.position.set(SOMA_CENTER_X + 0.046, 0, 0);
  neuronAxonGroup.add(hillockMesh);

  // C. Elongated Axon Core running horizontally from AXON_START_X to AXON_END_X
  const axonLength = AXON_END_X - AXON_START_X;
  const axonCoreGeo = new THREE.CylinderGeometry(
    0.0072,
    0.0078,
    axonLength,
    preset.axonRadialSegs,
    8,
  );
  axonCoreGeo.rotateZ(-Math.PI / 2);
  const axonCoreMesh = new THREE.Mesh(axonCoreGeo, axonCoreMat);
  axonCoreMesh.name = 'AxonCoreCylinderMesh';
  axonCoreMesh.position.set((AXON_START_X + AXON_END_X) * 0.5, 0, 0);
  neuronAxonGroup.add(axonCoreMesh);

  // D. 4 Translucent Glowing Myelin Sheath Segments separated by 3 visible Nodes of Ranvier
  const myelinCapsuleGeo = new THREE.CapsuleGeometry(
    0.0168,
    MYELIN_SEGMENT_LENGTH - 0.014,
    preset.myelinCapSegs,
    preset.myelinRadialSegs,
  );
  myelinCapsuleGeo.rotateZ(-Math.PI / 2);

  const myelinSegments: MyelinSegmentRef[] = [];
  for (let i = 0; i < MYELIN_SEGMENT_CENTERS_X.length; i += 1) {
    const cx = MYELIN_SEGMENT_CENTERS_X[i];
    const myelinMesh = new THREE.Mesh(myelinCapsuleGeo, myelinMat);
    myelinMesh.name = `MyelinSheathSegment_${i}`;
    myelinMesh.position.set(cx, 0, 0);
    neuronAxonGroup.add(myelinMesh);

    const normalizedU = clamp01((cx - AXON_START_X) / axonLength);
    myelinSegments.push({
      mesh: myelinMesh,
      centerX: cx,
      normalizedU,
    });
  }

  // E. 3 Visible Nodes of Ranvier (exposed axon gaps with voltage-gated Na+/K+ channel collar rings)
  const ranvierNodeGeo = new THREE.TorusGeometry(
    0.0096,
    0.0022,
    8,
    preset.axonRadialSegs * 2,
  );
  ranvierNodeGeo.rotateY(Math.PI / 2);

  const ranvierNodes: RanvierNodeRef[] = [];
  for (let i = 0; i < RANVIER_NODE_CENTERS_X.length; i += 1) {
    const rx = RANVIER_NODE_CENTERS_X[i];
    const nodeMesh = new THREE.Mesh(ranvierNodeGeo, ranvierRingMat);
    nodeMesh.name = `NodeOfRanvier_${i}`;
    nodeMesh.position.set(rx, 0, 0);
    neuronAxonGroup.add(nodeMesh);

    const normalizedU = clamp01((rx - AXON_START_X) / axonLength);
    ranvierNodes.push({
      mesh: nodeMesh,
      centerX: rx,
      normalizedU,
    });
  }

  // F. Flared Presynaptic Axon Terminal Bulb (Synaptic Bouton) + Synaptic Vesicle Clusters
  const terminalLathePts: THREE.Vector2[] = [
    new THREE.Vector2(0.0074, -0.018),
    new THREE.Vector2(0.012, -0.01),
    new THREE.Vector2(0.024, 0.0),
    new THREE.Vector2(0.032, 0.009),
    new THREE.Vector2(0.029, 0.015),
    new THREE.Vector2(0.016, 0.0168),
    new THREE.Vector2(0.0, 0.0172),
  ];
  const terminalBulbGeo = new THREE.LatheGeometry(
    terminalLathePts,
    preset.myelinRadialSegs,
  );
  terminalBulbGeo.rotateZ(-Math.PI / 2);
  terminalBulbGeo.computeVertexNormals();

  const terminalBulbMesh = new THREE.Mesh(terminalBulbGeo, somaMat);
  terminalBulbMesh.name = 'PresynapticAxonTerminalBulbMesh';
  terminalBulbMesh.position.set(TERMINAL_BULB_X, 0, 0);
  neuronAxonGroup.add(terminalBulbMesh);

  // Internal glowing synaptic vesicle clusters staged inside the translucent terminal bulb
  const vesicleClusterMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#67e8f9'),
    emissive: new THREE.Color('#06b6d4'),
    emissiveIntensity: 1.25,
    roughness: 0.2,
    metalness: 0.08,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  vesicleClusterMat.userData = { lodBaseOpacity: 0.9, lodSolidDepthWrite: false };

  const vesicleGeo = new THREE.SphereGeometry(0.0046, 10, 8);
  for (let v = 0; v < preset.vesicleClusterCount; v += 1) {
    const angle = (v / preset.vesicleClusterCount) * Math.PI * 2;
    const radial = 0.011 + (v % 3) * 0.0045;
    const vx = TERMINAL_BULB_X + 0.003 + (v % 2) * 0.0055;
    const vy = Math.cos(angle) * radial;
    const vz = Math.sin(angle) * radial;
    const vMesh = new THREE.Mesh(vesicleGeo, vesicleClusterMat);
    vMesh.name = `SynapticVesicleCluster_${v}`;
    vMesh.position.set(vx, vy, vz);
    neuronAxonGroup.add(vMesh);
  }

  stampNervousAnatomyId(neuronAxonGroup, 'neuron_axon', 2);

  // =========================================================================
  // 2. TRAVELING ACTION POTENTIAL (userData.anatomyId = 'action_potential')
  // =========================================================================
  const actionPotentialGroup = new THREE.Group();
  actionPotentialGroup.name = 'ActionPotentialGroup';
  microRoot.add(actionPotentialGroup);

  const apCarrierGroup = new THREE.Group();
  apCarrierGroup.name = 'ActionPotentialWaveCarrier';
  apCarrierGroup.position.set(AXON_START_X, 0, 0);
  actionPotentialGroup.add(apCarrierGroup);

  const apCoreMat = new THREE.MeshStandardMaterial({
    color: ACTION_POTENTIAL_GOLD.clone(),
    emissive: ACTION_POTENTIAL_CYAN.clone(),
    emissiveIntensity: 2.25,
    roughness: 0.12,
    metalness: 0.1,
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
  });
  apCoreMat.userData = { lodBaseOpacity: 0.96, lodSolidDepthWrite: false };

  const apSheathMat = new THREE.MeshPhysicalMaterial({
    color: ACTION_POTENTIAL_CYAN.clone(),
    emissive: ACTION_POTENTIAL_GOLD.clone(),
    emissiveIntensity: 1.75,
    roughness: 0.14,
    metalness: 0.06,
    clearcoat: 0.9,
    transparent: true,
    opacity: 0.64,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  apSheathMat.userData = { lodBaseOpacity: 0.64, lodSolidDepthWrite: false };

  const apSparkHaloMat = new THREE.MeshStandardMaterial({
    color: ACTION_POTENTIAL_WHITE.clone(),
    emissive: ACTION_POTENTIAL_GOLD.clone(),
    emissiveIntensity: 1.95,
    roughness: 0.15,
    metalness: 0.05,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
  });
  apSparkHaloMat.userData = { lodBaseOpacity: 0.82, lodSolidDepthWrite: false };

  // Primary electric-gold/cyan depolarization torus ring
  const apCoreRingGeo = new THREE.TorusGeometry(
    0.0215,
    0.0042,
    preset.pulseTorusRadialSegs,
    preset.pulseTorusTubularSegs,
  );
  apCoreRingGeo.rotateY(Math.PI / 2);
  const apCoreRingMesh = new THREE.Mesh(apCoreRingGeo, apCoreMat);
  apCoreRingMesh.name = 'ActionPotentialCoreRing';
  apCarrierGroup.add(apCoreRingMesh);

  // Bioluminescent depolarization sheath cylinder wrapping the axon segment
  const apSheathGeo = new THREE.CylinderGeometry(
    0.019,
    0.023,
    0.036,
    preset.pulseTorusTubularSegs,
    2,
    true,
  );
  apSheathGeo.rotateZ(-Math.PI / 2);
  const apOuterSheathMesh = new THREE.Mesh(apSheathGeo, apSheathMat);
  apOuterSheathMesh.name = 'ActionPotentialDepolarizationSheath';
  apCarrierGroup.add(apOuterSheathMesh);

  // Trailing repolarization K+ efflux wake ring + Na+ influx leading ring
  const apTrailRingGeo = new THREE.TorusGeometry(
    0.0182,
    0.0026,
    preset.pulseTorusRadialSegs,
    preset.pulseTorusTubularSegs,
  );
  apTrailRingGeo.rotateY(Math.PI / 2);
  const apTrailRingMesh = new THREE.Mesh(apTrailRingGeo, apSparkHaloMat);
  apTrailRingMesh.name = 'ActionPotentialRepolarizationWakeRing';
  apTrailRingMesh.position.set(-0.014, 0, 0);
  apCarrierGroup.add(apTrailRingMesh);

  const apLeadRingMesh = new THREE.Mesh(apTrailRingGeo, apSparkHaloMat);
  apLeadRingMesh.name = 'ActionPotentialLeadingWavefrontRing';
  apLeadRingMesh.position.set(0.013, 0, 0);
  apLeadRingMesh.scale.setScalar(0.88);
  apCarrierGroup.add(apLeadRingMesh);

  stampNervousAnatomyId(actionPotentialGroup, 'action_potential', 5);

  // =========================================================================
  // 3. SYNAPTIC CLEFT, POSTSYNAPTIC RECEPTORS & NEUROTRANSMITTERS
  //    (userData.anatomyId = 'synapse_neurotransmitters')
  // =========================================================================
  const synapseGroup = new THREE.Group();
  synapseGroup.name = 'SynapticCleftAndNeurotransmittersGroup';
  microRoot.add(synapseGroup);

  const postsynapticMat = new THREE.MeshPhysicalMaterial({
    color: POSTSYNAPTIC_BASE_COLOR.clone(),
    emissive: POSTSYNAPTIC_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.64,
    roughness: 0.24,
    metalness: 0.06,
    clearcoat: 0.86,
    clearcoatRoughness: 0.16,
    sheen: 0.78,
    sheenColor: SOMA_SHEEN_COLOR.clone(),
    transparent: true,
    opacity: 0.86,
    depthWrite: true,
  });
  postsynapticMat.userData = { lodBaseOpacity: 0.86, lodSolidDepthWrite: true };

  const receptorMat = new THREE.MeshStandardMaterial({
    color: RECEPTOR_BASE_COLOR.clone(),
    emissive: RECEPTOR_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 1.35,
    roughness: 0.18,
    metalness: 0.14,
    transparent: true,
    opacity: 0.94,
    depthWrite: true,
  });
  receptorMat.userData = { lodBaseOpacity: 0.94, lodSolidDepthWrite: true };

  const cleftHaloMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#22d3ee'),
    emissive: new THREE.Color('#06b6d4'),
    emissiveIntensity: 0.95,
    roughness: 0.2,
    metalness: 0.05,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  cleftHaloMat.userData = { lodBaseOpacity: 0.24, lodSolidDepthWrite: false };

  // A. Facing Postsynaptic Dendrite Cap / Spine Head across the synaptic cleft
  const postLathePts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -0.019),
    new THREE.Vector2(0.018, -0.0185),
    new THREE.Vector2(0.033, -0.015),
    new THREE.Vector2(0.036, -0.005),
    new THREE.Vector2(0.028, 0.008),
    new THREE.Vector2(0.015, 0.024),
    new THREE.Vector2(0.011, 0.048),
  ];
  const postsynapticCapGeo = new THREE.LatheGeometry(
    postLathePts,
    preset.myelinRadialSegs,
  );
  postsynapticCapGeo.rotateZ(-Math.PI / 2);
  postsynapticCapGeo.computeVertexNormals();

  const postsynapticCapMesh = new THREE.Mesh(
    postsynapticCapGeo,
    postsynapticMat,
  );
  postsynapticCapMesh.name = 'PostsynapticDendriteCapMesh';
  postsynapticCapMesh.position.set(POSTSYNAPTIC_CAP_X, 0, 0);
  synapseGroup.add(postsynapticCapMesh);

  // Subtle translucent glowing synaptic cleft field cylinder bridging terminal and postsynaptic cap
  const cleftWidth = SYNAPTIC_CLEFT_END_X - SYNAPTIC_CLEFT_START_X;
  const cleftHaloGeo = new THREE.CylinderGeometry(
    0.033,
    0.03,
    cleftWidth + 0.008,
    preset.axonRadialSegs,
    1,
    true,
  );
  cleftHaloGeo.rotateZ(-Math.PI / 2);
  const cleftHaloMesh = new THREE.Mesh(cleftHaloGeo, cleftHaloMat);
  cleftHaloMesh.name = 'SynapticCleftFieldHalo';
  cleftHaloMesh.position.set(
    (SYNAPTIC_CLEFT_START_X + SYNAPTIC_CLEFT_END_X) * 0.5,
    0,
    0,
  );
  synapseGroup.add(cleftHaloMesh);

  // B. Stylized Cyan-Emerald Postsynaptic Receptor Docks studded on the facing postsynaptic membrane
  const receptorDockGeo = new THREE.TorusGeometry(0.0044, 0.0015, 8, 18);
  receptorDockGeo.rotateY(Math.PI / 2);

  const receptorSpecs: ReceptorDockSpec[] = [];
  const receptorMeshes: THREE.Mesh[] = [];

  // Central receptor dock + 2 concentric rings of receptor channels (1 + 6 + 10 = 17 receptor docks)
  const ringConfigs = [
    { count: 1, radius: 0.0, xOffset: -0.019 },
    { count: 6, radius: 0.0125, xOffset: -0.0182 },
    { count: 10, radius: 0.0245, xOffset: -0.0158 },
  ];

  for (let r = 0; r < ringConfigs.length; r += 1) {
    const cfg = ringConfigs[r];
    for (let k = 0; k < cfg.count; k += 1) {
      const angle = (k / cfg.count) * Math.PI * 2 + r * 0.35;
      const ry = cfg.radius * Math.cos(angle);
      const rz = cfg.radius * Math.sin(angle);
      const rx = POSTSYNAPTIC_CAP_X + cfg.xOffset;

      const dockMesh = new THREE.Mesh(receptorDockGeo, receptorMat);
      dockMesh.name = `PostsynapticReceptorDock_${receptorMeshes.length}`;
      dockMesh.position.set(rx, ry, rz);
      // Slight tilt outward along the curved postsynaptic cap
      dockMesh.rotation.z = -ry * 6.5;
      dockMesh.rotation.y = Math.PI / 2 + rz * 6.5;
      synapseGroup.add(dockMesh);
      receptorMeshes.push(dockMesh);

      const dockPos = new THREE.Vector3(rx - 0.0015, ry, rz);
      const releaseOrigin = new THREE.Vector3(
        SYNAPTIC_CLEFT_START_X - 0.001,
        ry * 0.72,
        rz * 0.72,
      );
      receptorSpecs.push({
        dockPos,
        releaseOrigin,
        normal: new THREE.Vector3(-1, ry * 4, rz * 4).normalize(),
      });
    }
  }

  // C. Neurotransmitter Molecules (`THREE.InstancedMesh`, ~60 low to ~100 medium/high)
  const ntSphereGeo = new THREE.SphereGeometry(
    0.0032,
    preset.ntSphereSegs,
    preset.ntSphereSegs,
  );
  const ntMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: NT_CYAN_COLOR.clone(),
    emissiveIntensity: 1.95,
    roughness: 0.14,
    metalness: 0.06,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
  });
  ntMat.userData = { lodBaseOpacity: 0.95, lodSolidDepthWrite: false };

  const ntInstancedMesh = new THREE.InstancedMesh(
    ntSphereGeo,
    ntMat,
    preset.neurotransmitterCount,
  );
  ntInstancedMesh.name = 'SynapticNeurotransmittersInstancedMesh';
  ntInstancedMesh.frustumCulled = false;

  const ntData: NeurotransmitterMoleculeData[] = [];
  for (let i = 0; i < preset.neurotransmitterCount; i += 1) {
    const receptorIndex = i % receptorSpecs.length;
    const rec = receptorSpecs[receptorIndex];

    // Slight natural dispersion around active-zone vesicle release site
    const jitterAngle = (i * 1.73) % (Math.PI * 2);
    const jitterRad = 0.0015 + ((i * 29) % 100) / 100 * 0.0032;
    const releaseOrigin = new THREE.Vector3(
      rec.releaseOrigin.x - ((i % 4) * 0.0016),
      rec.releaseOrigin.y + Math.cos(jitterAngle) * jitterRad,
      rec.releaseOrigin.z + Math.sin(jitterAngle) * jitterRad,
    );
    const dockTarget = rec.dockPos.clone();

    const delayOffset = ((i * 17) % 100) / 100 * 0.24;
    const travelSpeed = 1.15 + (((i * 31) % 100) / 100) * 0.45;
    const baseScale = 0.82 + (((i * 43) % 100) / 100) * 0.42;
    const swirlPhase = i * 0.94;
    const swirlRadius = 0.0014 + (((i * 19) % 100) / 100) * 0.0022;
    const colorMix = (i % 9) / 8;

    ntData.push({
      receptorIndex,
      releaseOrigin,
      dockTarget,
      swirlPhase,
      swirlRadius,
      delayOffset,
      travelSpeed,
      baseScale,
      colorMix,
    });

    _dummy.position.copy(releaseOrigin);
    _dummy.scale.setScalar(baseScale * 0.65);
    _dummy.updateMatrix();
    ntInstancedMesh.setMatrixAt(i, _dummy.matrix);

    // Rich cyan -> emerald -> gold bioluminescent tint per neurotransmitter molecule
    if (colorMix < 0.65) {
      _ntInstanceColor
        .copy(NT_CYAN_COLOR)
        .lerp(NT_EMERALD_COLOR, colorMix / 0.65);
    } else {
      _ntInstanceColor
        .copy(NT_EMERALD_COLOR)
        .lerp(NT_GOLD_COLOR, (colorMix - 0.65) / 0.35);
    }
    ntInstancedMesh.setColorAt(i, _ntInstanceColor);
  }

  ntInstancedMesh.instanceMatrix.needsUpdate = true;
  if (ntInstancedMesh.instanceColor) {
    ntInstancedMesh.instanceColor.needsUpdate = true;
  }
  ntInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(SYNAPTIC_CLEFT_START_X, 0, 0),
    0.16,
  );
  synapseGroup.add(ntInstancedMesh);

  stampNervousAnatomyId(synapseGroup, 'synapse_neurotransmitters', 6);

  const refs: NervousMicroRefs = {
    elapsed: 0,
    apCyclePhase: 0.15,
    synapticBurstTimer: 0.32,
    postsynapticFlash: 0,
    visualHypoxia: 0,
    visualIschemia: 0,
    visualStress: 0,
    visualSedated: 0,
    visualFiringRate: 1.0,
    microRoot,
    neuronAxonGroup,
    somaMesh,
    somaMat,
    nucleusMat,
    axonCoreMat,
    myelinMat,
    myelinSegments,
    ranvierRingMat,
    ranvierNodes,
    terminalBulbMesh,
    vesicleClusterMat,
    actionPotentialGroup,
    apCarrierGroup,
    apCoreRingMesh,
    apOuterSheathMesh,
    apTrailRingMesh,
    apCoreMat,
    apSheathMat,
    apSparkHaloMat,
    synapseGroup,
    postsynapticCapMesh,
    postsynapticMat,
    receptorMat,
    receptorMeshes,
    cleftHaloMesh,
    cleftHaloMat,
    ntInstancedMesh,
    ntMat,
    ntData,
  };
  rootGroup.userData.nervousMicroRefs = refs;

  // Initialize first-frame positions & highlights cleanly
  updateNervousMicro(rootGroup, 0, 0, null);

  return rootGroup;
}

/**
 * Per-frame update for Phase 32 & 33 Nervous Micro:
 * 1. Saltatory Action Potential firing rhythmically from the soma/hillock down the myelinated axon,
 *    accelerating across each Node of Ranvier.
 * 2. Synced with `physiologyEngine` (including Phase 33 neural pathology):
 *    - **Cerebral Ischemia (`cerebralPerfusion < 65`):** Severely dims and stalls the traveling
 *      action potential along the myelinated axon and reduces neurotransmitter bursts in the
 *      synaptic cleft (simulating synaptic failure from low O₂/perfusion).
 *    - **Acute Stress (`stressLevel > 55`):** Fires rapid, high-intensity action potential waves
 *      with dense, fast bursts of neurotransmitters flooding the synaptic cleft.
 *    - **Sedated / Restoring (`neuralCondition === 'sedated'`):** Smoothly slows the action
 *      potential frequency and regulates neurotransmitter release with a soothing cyan-emerald glow.
 *    - Also responds to systemic hypoxia (`oxygen < 85%`) and cardiac arrest (`ecgRhythm === 'arrest'`).
 * 3. Neurotransmitter exocytosis burst across the synaptic cleft when the action potential
 *    reaches the presynaptic terminal, docking on postsynaptic receptors and triggering
 *    a glowing postsynaptic depolarization flash before recycling cleanly.
 * 4. Highlights whichever part matches `selectedAnatomyId`.
 */
export function updateNervousMicro(
  group: THREE.Group,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null = null,
): void {
  const refs = group.userData.nervousMicroRefs as NervousMicroRefs | undefined;
  if (!refs) return;

  const phys = physiologyEngine.getSnapshot();
  const isArrest = phys.ecgRhythm === 'arrest' || phys.status === 'arrest';
  const effectivePulse = isArrest ? 0 : pulse;

  refs.elapsed += dt;

  // 1. Live Physiological Coupling: Hypoxia, Cerebral Ischemia, Acute Stress, Sedative & Arrest
  const targetHypoxia =
    phys.oxygen < 85 ? clamp01((85 - phys.oxygen) / 14) : 0;
  const targetIschemia =
    phys.cerebralPerfusion < 65 || phys.neuralCondition === 'ischemia'
      ? clamp01((68 - phys.cerebralPerfusion) / 34)
      : 0;
  const targetStress =
    phys.stressLevel > 55 || phys.neuralCondition === 'stress'
      ? clamp01((phys.stressLevel - 45) / 42)
      : 0;
  const targetSedated = phys.neuralCondition === 'sedated' ? 1 : 0;

  // Compute firing rate multiplier:
  // - Rapid, high-frequency waves during Acute Stress (`stressLevel > 55`) or exercise
  // - Smoothly slowed, regulated cadence during Sedative Restoration (`neuralCondition === 'sedated'`)
  // - Severely stalled/sluggish during Cerebral Ischemia (`cerebralPerfusion < 65`) or Hypoxia
  // - Halted (0) on Cardiac Arrest
  const bpmRatio = clamp01((phys.bpm - 55) / 85);
  const exerciseBoost =
    phys.muscleExertion === 'exercise'
      ? 0.52
      : phys.muscleExertion === 'fatigue'
        ? 0.25
        : 0;
  const stressBoost =
    targetStress * 1.35 +
    (phys.status === 'stressed' ? 0.22 : 0);
  const sedativeCalmOffset = targetSedated * 0.28;

  const rawRate = Math.max(
    0.45,
    0.72 + bpmRatio * 0.48 + exerciseBoost + stressBoost - sedativeCalmOffset,
  );
  const hypoxicSlowdown = lerp(1.0, 0.34, targetHypoxia);
  const ischemicStallFactor = lerp(1.0, 0.16, targetIschemia);
  const targetFiringRate = isArrest
    ? 0
    : rawRate * hypoxicSlowdown * ischemicStallFactor;

  if (dt > 0) {
    refs.visualHypoxia = THREE.MathUtils.damp(
      refs.visualHypoxia,
      targetHypoxia,
      5.5,
      dt,
    );
    refs.visualIschemia = THREE.MathUtils.damp(
      refs.visualIschemia,
      targetIschemia,
      6.0,
      dt,
    );
    refs.visualStress = THREE.MathUtils.damp(
      refs.visualStress,
      targetStress,
      6.5,
      dt,
    );
    refs.visualSedated = THREE.MathUtils.damp(
      refs.visualSedated,
      targetSedated,
      5.0,
      dt,
    );
    refs.visualFiringRate = THREE.MathUtils.damp(
      refs.visualFiringRate,
      targetFiringRate,
      7.5,
      dt,
    );
  } else {
    refs.visualHypoxia = targetHypoxia;
    refs.visualIschemia = targetIschemia;
    refs.visualStress = targetStress;
    refs.visualSedated = targetSedated;
    refs.visualFiringRate = targetFiringRate;
  }

  const hypoxia = refs.visualHypoxia;
  const ischemia = refs.visualIschemia;
  const stress = refs.visualStress;
  const sedated = refs.visualSedated;
  const firingRate = refs.visualFiringRate;

  // Selection states (including Phase 33 pathology anatomy IDs)
  const isWholeNervousSelected =
    selectedAnatomyId === 'nervous' ||
    selectedAnatomyId === 'brain' ||
    selectedAnatomyId === 'cerebrum' ||
    selectedAnatomyId === 'cerebellum' ||
    selectedAnatomyId === 'brainstem' ||
    selectedAnatomyId === 'spinal_cord_nerves';
  const isNeuronAxonSelected =
    selectedAnatomyId === 'neuron_axon' ||
    selectedAnatomyId === 'cerebral_ischemia' ||
    isWholeNervousSelected;
  const isActionPotentialSelected =
    selectedAnatomyId === 'action_potential' ||
    selectedAnatomyId === 'neural_stress';
  const isSynapseSelected =
    selectedAnatomyId === 'synapse_neurotransmitters' ||
    selectedAnatomyId === 'sedative_neuroprotection';

  // Gentle microscopic floating sway of the neuron-synapse unit
  refs.microRoot.position.y = Math.sin(refs.elapsed * 0.85) * 0.0024;
  refs.microRoot.rotation.y = -0.12 + Math.sin(refs.elapsed * 0.32) * 0.06;

  // =========================================================================
  // 2. TRAVELING ACTION POTENTIAL & SALTATORY CONDUCTION ACROSS NODES OF RANVIER
  // =========================================================================
  const prevCyclePhase = refs.apCyclePhase;
  if (!isArrest && dt > 0) {
    // Under cerebral ischemia, action potential conduction stutters and intermittently stalls along the axon
    const ischemicStallGate =
      ischemia > 0.08
        ? lerp(
            1.0,
            0.12 +
              0.55 *
                clamp01(
                  Math.sin(refs.elapsed * 9.5) *
                    Math.cos(refs.elapsed * 3.8) +
                    0.15,
                ),
            ischemia,
          )
        : 1.0;
    refs.apCyclePhase =
      (refs.apCyclePhase + dt * 0.66 * firingRate * ischemicStallGate) % 1;
  }

  // Action potential travels along the axon during [0.0 .. 0.72] of each firing cycle,
  // triggering synaptic vesicle release as it reaches the presynaptic terminal (~0.66).
  const apTravelWindow = 0.72;
  const isApPropagating = !isArrest && refs.apCyclePhase <= apTravelWindow;
  const rawTravelU = clamp01(refs.apCyclePhase / apTravelWindow);
  const { axonU, nodeBoost } = computeSaltatoryProgress(rawTravelU);

  // Trigger neurotransmitter exocytosis burst whenever action potential reaches the terminal
  const triggerThreshold = 0.64;
  if (
    !isArrest &&
    ((prevCyclePhase < triggerThreshold &&
      refs.apCyclePhase >= triggerThreshold) ||
      (prevCyclePhase > refs.apCyclePhase &&
        prevCyclePhase < triggerThreshold))
  ) {
    refs.synapticBurstTimer = 0.001;
  }
  // During acute stress, continuously re-trigger rapid high-density neurotransmitter bursts if timer finishes early
  if (!isArrest && stress > 0.45 && refs.synapticBurstTimer === 0 && refs.apCyclePhase > 0.42) {
    refs.synapticBurstTimer = 0.001;
  }

  // Under severe ischemia, conduction stalls along the middle myelin segments before full terminal depolarization
  const effectiveAxonU =
    ischemia > 0.1
      ? lerp(
          axonU,
          Math.min(axonU, 0.58 + 0.12 * Math.sin(refs.elapsed * 6.0)),
          ischemia * 0.65,
        )
      : axonU;
  const apPosX = lerp(AXON_START_X, TERMINAL_BULB_X - 0.004, effectiveAxonU);
  refs.apCarrierGroup.position.x = apPosX;

  // Envelope: crisp initiation at axon hillock, saltatory surges across Nodes of Ranvier,
  // severely dimmed under ischemia, intensified under acute stress, calm cyan-emerald under sedation
  const apEnvelope = isApPropagating
    ? Math.sin(rawTravelU * Math.PI)
    : 0;
  const apHypoxicDim =
    lerp(1.0, 0.38, hypoxia) * lerp(1.0, 0.24, ischemia);
  const apStressBoost = 1.0 + stress * 0.42;
  const apSelectBoost = isActionPotentialSelected ? 1.28 : 1.0;

  const ringRadialScale =
    (isArrest
      ? 0.001
      : (0.75 + 0.38 * apEnvelope + 0.24 * nodeBoost) *
        lerp(1.0, 0.58, ischemia) *
        apStressBoost) * apSelectBoost;
  refs.apCoreRingMesh.scale.set(
    1 + 0.35 * nodeBoost + stress * 0.25,
    ringRadialScale,
    ringRadialScale,
  );
  refs.apOuterSheathMesh.scale.set(
    0.85 + 0.55 * nodeBoost + stress * 0.3,
    ringRadialScale * 0.96,
    ringRadialScale * 0.96,
  );
  refs.apTrailRingMesh.scale.setScalar(ringRadialScale * 0.88);
  refs.apCarrierGroup.rotation.x =
    refs.elapsed * (3.2 + stress * 3.8 - ischemia * 2.1);

  // Action potential colors & emissive intensity
  _targetColor
    .copy(ACTION_POTENTIAL_GOLD)
    .lerp(ACTION_POTENTIAL_CYAN, 0.35 * nodeBoost)
    .lerp(STRESS_ELECTRIC_GOLD_COLOR, stress * 0.8)
    .lerp(SEDATED_COOL_CYAN_COLOR, sedated * 0.78)
    .lerp(ISCHEMIA_CRIMSON_COLOR, ischemia * 0.72);
  if (isActionPotentialSelected) {
    _targetColor.lerp(SELECTION_TINT_WHITE, 0.35);
  }
  refs.apCoreMat.color.copy(_targetColor);
  refs.apCoreMat.emissive
    .copy(ACTION_POTENTIAL_CYAN)
    .lerp(ACTION_POTENTIAL_GOLD, nodeBoost * 0.65)
    .lerp(STRESS_AMBER_COLOR, stress * 0.85)
    .lerp(SEDATED_EMERALD_COLOR, sedated * 0.65)
    .lerp(ISCHEMIA_VIOLET_COLOR, ischemia * 0.75);
  refs.apCoreMat.emissiveIntensity = isArrest
    ? 0.05
    : (1.75 +
        1.45 * apEnvelope +
        0.95 * nodeBoost +
        stress * 1.45 +
        sedated * 0.35 +
        effectivePulse * 0.35) *
      apHypoxicDim *
      (isActionPotentialSelected ? 1.4 : 1.0);
  refs.apCoreMat.userData.lodBaseOpacity = isArrest
    ? 0.08
    : clamp01(
        (0.35 + 0.65 * apEnvelope) *
          lerp(1.0, 0.48, ischemia) *
          (isActionPotentialSelected ? 1.0 : 0.95),
      );

  refs.apSheathMat.color
    .copy(ACTION_POTENTIAL_CYAN)
    .lerp(STRESS_ELECTRIC_GOLD_COLOR, stress * 0.7)
    .lerp(SEDATED_COOL_CYAN_COLOR, sedated * 0.85)
    .lerp(ISCHEMIA_VIOLET_COLOR, ischemia * 0.7);
  refs.apSheathMat.emissive
    .copy(ACTION_POTENTIAL_GOLD)
    .lerp(STRESS_AMBER_COLOR, stress * 0.85)
    .lerp(SEDATED_EMERALD_COLOR, sedated * 0.75)
    .lerp(ISCHEMIA_CRIMSON_COLOR, ischemia * 0.75);
  refs.apSheathMat.emissiveIntensity = isArrest
    ? 0.04
    : (1.2 + 1.15 * apEnvelope + 0.75 * nodeBoost + stress * 1.1) *
      apHypoxicDim *
      (isActionPotentialSelected ? 1.35 : 1.0);
  refs.apSheathMat.userData.lodBaseOpacity = isArrest
    ? 0.05
    : clamp01(
        (0.2 + 0.52 * apEnvelope) *
          lerp(1.0, 0.42, ischemia) *
          (isActionPotentialSelected ? 0.85 : 0.64),
      );

  refs.apSparkHaloMat.emissiveIntensity = isArrest
    ? 0.04
    : (1.45 + 1.1 * nodeBoost + stress * 1.15) *
      apHypoxicDim *
      (isActionPotentialSelected ? 1.32 : 1.0);
  refs.apSparkHaloMat.userData.lodBaseOpacity = isArrest
    ? 0.05
    : clamp01((0.22 + 0.64 * apEnvelope) * lerp(1.0, 0.4, ischemia));

  // =========================================================================
  // 3. PRESYNAPTIC SOMA, MYELIN SHEATH & NODES OF RANVIER EXCITATION
  // =========================================================================
  const somaFirePulse = isArrest
    ? 0
    : Math.exp(-Math.pow(refs.apCyclePhase / 0.14, 2)) *
      lerp(1.0, 0.35, ischemia);
  const terminalCaFlare = isArrest
    ? 0
    : Math.exp(-Math.pow((refs.apCyclePhase - 0.68) / 0.11, 2)) *
      lerp(1.0, 0.25, ischemia) *
      (1.0 + stress * 0.45);

  const somaScale =
    1 + somaFirePulse * (0.035 + stress * 0.025) + effectivePulse * 0.014;
  refs.somaMesh.scale.setScalar(somaScale);

  const terminalScale = 1 + terminalCaFlare * 0.065;
  refs.terminalBulbMesh.scale.set(
    1 + terminalCaFlare * 0.04,
    terminalScale,
    terminalScale,
  );

  // Soma & Axon core material response to ischemia, stress, sedation, hypoxia & selection
  _targetColor
    .copy(SOMA_BASE_COLOR)
    .lerp(STRESS_AMBER_COLOR, stress * 0.55)
    .lerp(SEDATED_COOL_CYAN_COLOR, sedated * 0.48)
    .lerp(ISCHEMIA_CRIMSON_COLOR, ischemia * 0.72)
    .lerp(HYPOXIC_DIM_BASE, hypoxia * 0.72);
  _targetEmissive
    .copy(SOMA_EMISSIVE_COLOR)
    .lerp(STRESS_AMBER_COLOR, stress * 0.78)
    .lerp(SEDATED_EMERALD_COLOR, sedated * 0.62)
    .lerp(ISCHEMIA_VIOLET_COLOR, ischemia * 0.82)
    .lerp(HYPOXIC_DIM_EMISSIVE, hypoxia * 0.78);
  if (isNeuronAxonSelected) {
    _targetColor.lerp(SELECTION_TINT_WHITE, 0.26);
    _targetEmissive.lerp(SELECTION_GLOW_CYAN, 0.52);
  }
  refs.somaMat.color.copy(_targetColor);
  refs.somaMat.emissive.copy(_targetEmissive);
  refs.somaMat.emissiveIntensity =
    ((isNeuronAxonSelected ? 1.15 : 0.58) +
      somaFirePulse * 0.55 +
      terminalCaFlare * 0.35 +
      stress * 0.45 +
      sedated * 0.25 +
      effectivePulse * 0.18) *
    apHypoxicDim *
    (isArrest ? 0.25 : 1.0);
  refs.somaMat.userData.lodBaseOpacity = isNeuronAxonSelected ? 0.86 : 0.78;

  refs.nucleusMat.emissiveIntensity =
    ((isNeuronAxonSelected ? 1.75 : 1.25) +
      somaFirePulse * 0.75 +
      stress * 0.5) *
    apHypoxicDim *
    (isArrest ? 0.3 : 1.0);

  _targetColor
    .copy(AXON_CORE_BASE_COLOR)
    .lerp(STRESS_ELECTRIC_GOLD_COLOR, stress * 0.65)
    .lerp(SEDATED_COOL_CYAN_COLOR, sedated * 0.52)
    .lerp(ISCHEMIA_CRIMSON_COLOR, ischemia * 0.75)
    .lerp(HYPOXIC_DIM_BASE, hypoxia * 0.68);
  _targetEmissive
    .copy(AXON_CORE_EMISSIVE_COLOR)
    .lerp(STRESS_AMBER_COLOR, stress * 0.82)
    .lerp(SEDATED_EMERALD_COLOR, sedated * 0.65)
    .lerp(ISCHEMIA_VIOLET_COLOR, ischemia * 0.8)
    .lerp(HYPOXIC_DIM_EMISSIVE, hypoxia * 0.74);
  if (isNeuronAxonSelected) {
    _targetEmissive.lerp(SELECTION_GLOW_GOLD, 0.48);
  }
  refs.axonCoreMat.color.copy(_targetColor);
  refs.axonCoreMat.emissive.copy(_targetEmissive);
  refs.axonCoreMat.emissiveIntensity =
    ((isNeuronAxonSelected ? 1.25 : 0.72) +
      apEnvelope * 0.45 +
      stress * 0.55) *
    apHypoxicDim *
    (isArrest ? 0.25 : 1.0);

  // Myelin Sheath segments: translucent cyan glow, brightening subtly as AP leaps past
  _targetColor
    .copy(MYELIN_BASE_COLOR)
    .lerp(SEDATED_EMERALD_COLOR, sedated * 0.38)
    .lerp(ISCHEMIA_VIOLET_COLOR, ischemia * 0.55)
    .lerp(HYPOXIC_MYELIN_COLOR, hypoxia * 0.65);
  _targetEmissive
    .copy(MYELIN_EMISSIVE_COLOR)
    .lerp(SEDATED_COOL_CYAN_COLOR, sedated * 0.65)
    .lerp(ISCHEMIA_CRIMSON_COLOR, ischemia * 0.58)
    .lerp(HYPOXIC_MYELIN_COLOR, hypoxia * 0.72);
  if (isNeuronAxonSelected) {
    _targetColor.lerp(SELECTION_TINT_WHITE, 0.25);
    _targetEmissive.lerp(SELECTION_GLOW_CYAN, 0.6);
  }
  refs.myelinMat.color.copy(_targetColor);
  refs.myelinMat.emissive.copy(_targetEmissive);
  refs.myelinMat.emissiveIntensity =
    ((isNeuronAxonSelected ? 1.08 : 0.56) +
      apEnvelope * 0.32 +
      sedated * 0.35) *
    apHypoxicDim *
    (isArrest ? 0.28 : 1.0);
  refs.myelinMat.userData.lodBaseOpacity = isNeuronAxonSelected ? 0.58 : 0.48;

  // Individual Nodes of Ranvier pulse & expand as the action potential jumps across each node
  let maxNodeExcitation = 0;
  for (let i = 0; i < refs.ranvierNodes.length; i += 1) {
    const node = refs.ranvierNodes[i];
    const dist = Math.abs(effectiveAxonU - node.normalizedU);
    const localExcite = isApPropagating
      ? Math.exp(-Math.pow(dist / 0.11, 2)) * lerp(1.0, 0.35, ischemia)
      : 0;
    if (localExcite > maxNodeExcitation) {
      maxNodeExcitation = localExcite;
    }
    const nodeScale = 1 + localExcite * (0.38 + stress * 0.22);
    node.mesh.scale.set(1 + localExcite * 0.2, nodeScale, nodeScale);
  }

  refs.ranvierRingMat.emissive
    .copy(
      isNeuronAxonSelected || isActionPotentialSelected
        ? SELECTION_GLOW_CYAN
        : RANVIER_RING_EMISSIVE,
    )
    .lerp(ACTION_POTENTIAL_GOLD, maxNodeExcitation * 0.75)
    .lerp(STRESS_AMBER_COLOR, stress * 0.65)
    .lerp(SEDATED_COOL_CYAN_COLOR, sedated * 0.65);
  refs.ranvierRingMat.emissiveIntensity =
    ((isNeuronAxonSelected || isActionPotentialSelected ? 1.55 : 1.05) +
      maxNodeExcitation * 1.45 +
      stress * 0.65) *
    apHypoxicDim *
    (isArrest ? 0.25 : 1.0);

  refs.vesicleClusterMat.emissiveIntensity =
    (1.15 + terminalCaFlare * 1.35 + stress * 0.55) *
    apHypoxicDim *
    (isArrest ? 0.25 : 1.0);

  // =========================================================================
  // 4. SYNAPTIC CLEFT NEUROTRANSMITTER RELEASE & POSTSYNAPTIC DEPOLARIZATION FLASH
  // =========================================================================
  if (!isArrest && refs.synapticBurstTimer > 0) {
    // Advance synaptic exocytosis & docking burst cycle;
    // accelerated during acute stress, smoothly regulated during sedation, sluggish under ischemia
    const burstSpeed =
      0.92 *
      Math.max(0.28, firingRate) *
      (1.0 + stress * 0.55 - sedated * 0.18);
    refs.synapticBurstTimer += dt * burstSpeed;
    if (refs.synapticBurstTimer > 1.25) {
      refs.synapticBurstTimer = 0;
    }
  } else if (isArrest) {
    refs.synapticBurstTimer = 0;
  }

  const burstT = refs.synapticBurstTimer;
  let dockedFraction = 0;

  // Under cerebral ischemia, only a small fraction of synaptic vesicles successfully exocytose
  // (simulating synaptic failure from low O2/ATP); under acute stress, all vesicles flood the cleft densely.
  const activeFractionCutoff = lerp(1.0, 0.24, ischemia);

  for (let i = 0; i < refs.ntData.length; i += 1) {
    const mol = refs.ntData[i];
    const normalizedMolIdx = i / Math.max(1, refs.ntData.length);
    const isIschemicSuppressed = normalizedMolIdx > activeFractionCutoff;

    // During acute stress, reduce delay offset and accelerate travel across cleft
    const effectiveDelay = mol.delayOffset * lerp(1.0, 0.45, stress);
    const effectiveTravelSpeed =
      mol.travelSpeed * (1.0 + stress * 0.48 - ischemia * 0.42);

    const localT =
      burstT > 0 && !isIschemicSuppressed
        ? clamp01((burstT - effectiveDelay) * effectiveTravelSpeed)
        : 0;

    let cleftProgress = 0;
    let molScaleEnvelope = 0.42;

    if (burstT <= 0 || localT <= 0 || isIschemicSuppressed) {
      // Staged inside presynaptic active-zone vesicles awaiting next AP arrival (or suppressed by ischemia)
      cleftProgress = 0;
      molScaleEnvelope = isArrest
        ? 0.22
        : isIschemicSuppressed
          ? 0.25
          : 0.45;
    } else if (localT < 0.58) {
      // Drifting smoothly across the synaptic cleft toward postsynaptic receptor dock
      const u = localT / 0.58;
      cleftProgress = smoothstep(0, 1, u);
      molScaleEnvelope =
        (0.65 + 0.55 * Math.sin(u * Math.PI)) * (1.0 + stress * 0.34);
    } else if (localT < 0.82) {
      // Bound/docked onto postsynaptic receptor channel
      cleftProgress = 1.0;
      molScaleEnvelope = 1.15 * (1.0 + stress * 0.28);
      dockedFraction += 1;
    } else {
      // Recycling / reuptake fade-out back to presynaptic terminal
      const u = (localT - 0.82) / 0.18;
      cleftProgress = 1.0 - smoothstep(0, 1, u);
      molScaleEnvelope = (1.0 - u) * 0.75;
    }

    _ntPos.copy(mol.releaseOrigin).lerp(mol.dockTarget, cleftProgress);

    // Subtle organic Brownian drift inside the cleft during transit
    const transitArc = Math.sin(cleftProgress * Math.PI);
    const swirlAngle =
      refs.elapsed * (3.8 + stress * 3.5 - sedated * 1.2) + mol.swirlPhase;
    _ntPos.y += Math.cos(swirlAngle) * mol.swirlRadius * transitArc;
    _ntPos.z += Math.sin(swirlAngle) * mol.swirlRadius * transitArc;

    const scale =
      mol.baseScale *
      molScaleEnvelope *
      lerp(1.0, 0.58, hypoxia) *
      lerp(1.0, 0.52, ischemia) *
      (isSynapseSelected ? 1.26 : 1.0);

    _dummy.position.copy(_ntPos);
    _dummy.scale.setScalar(Math.max(0.01, scale));
    _dummy.updateMatrix();
    refs.ntInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  refs.ntInstancedMesh.instanceMatrix.needsUpdate = true;

  // Postsynaptic depolarization flash triggered when neurotransmitters dock on receptors
  const targetPostFlash = isArrest
    ? 0
    : clamp01(
        (dockedFraction / Math.max(1, refs.ntData.length * 0.34)) *
          (1.0 + stress * 0.35),
      );

  if (dt > 0) {
    refs.postsynapticFlash = THREE.MathUtils.damp(
      refs.postsynapticFlash,
      targetPostFlash,
      11.0,
      dt,
    );
  } else {
    refs.postsynapticFlash = targetPostFlash;
  }

  const postFlash = refs.postsynapticFlash;

  // Neurotransmitter material glow (soothing cyan-emerald during sedation, bright amber-gold during stress, dimmed during ischemia)
  refs.ntMat.emissive
    .copy(isSynapseSelected ? SELECTION_GLOW_CYAN : NT_CYAN_COLOR)
    .lerp(NT_EMERALD_COLOR, postFlash * 0.65)
    .lerp(STRESS_AMBER_COLOR, stress * 0.72)
    .lerp(SEDATED_EMERALD_COLOR, sedated * 0.78)
    .lerp(ISCHEMIA_VIOLET_COLOR, ischemia * 0.65);
  refs.ntMat.emissiveIntensity =
    ((isSynapseSelected ? 2.45 : 1.85) +
      postFlash * 0.95 +
      stress * 1.15 +
      sedated * 0.45) *
    apHypoxicDim *
    (isArrest ? 0.2 : 1.0);

  // Postsynaptic receptor docks & dendrite cap depolarization flash
  const receptorScale =
    1 +
    postFlash * 0.24 +
    stress * 0.1 +
    (isSynapseSelected ? 0.12 : 0);
  for (let r = 0; r < refs.receptorMeshes.length; r += 1) {
    refs.receptorMeshes[r].scale.setScalar(receptorScale);
  }

  refs.receptorMat.color
    .copy(RECEPTOR_BASE_COLOR)
    .lerp(SEDATED_EMERALD_COLOR, sedated * 0.55)
    .lerp(STRESS_ELECTRIC_GOLD_COLOR, stress * 0.5)
    .lerp(
      SELECTION_TINT_WHITE,
      postFlash * 0.45 + (isSynapseSelected ? 0.25 : 0),
    );
  refs.receptorMat.emissive
    .copy(RECEPTOR_EMISSIVE_COLOR)
    .lerp(SEDATED_COOL_CYAN_COLOR, sedated * 0.65)
    .lerp(STRESS_AMBER_COLOR, stress * 0.6)
    .lerp(
      SELECTION_GLOW_CYAN,
      postFlash * 0.65 + (isSynapseSelected ? 0.5 : 0),
    );
  refs.receptorMat.emissiveIntensity =
    ((isSynapseSelected ? 1.85 : 1.25) +
      postFlash * 1.45 +
      stress * 0.65 +
      sedated * 0.45) *
    apHypoxicDim *
    (isArrest ? 0.25 : 1.0);

  // Postsynaptic dendrite cap flashes bright cyan-emerald/gold during receptor depolarization
  _targetColor
    .copy(POSTSYNAPTIC_BASE_COLOR)
    .lerp(SEDATED_COOL_CYAN_COLOR, sedated * 0.55)
    .lerp(STRESS_AMBER_COLOR, stress * 0.5)
    .lerp(ISCHEMIA_CRIMSON_COLOR, ischemia * 0.68)
    .lerp(HYPOXIC_DIM_BASE, hypoxia * 0.7)
    .lerp(DEPOLARIZATION_FLASH_COLOR, postFlash * 0.52);
  _targetEmissive
    .copy(POSTSYNAPTIC_EMISSIVE_COLOR)
    .lerp(SEDATED_EMERALD_COLOR, sedated * 0.72)
    .lerp(STRESS_AMBER_COLOR, stress * 0.68)
    .lerp(ISCHEMIA_VIOLET_COLOR, ischemia * 0.75)
    .lerp(HYPOXIC_DIM_EMISSIVE, hypoxia * 0.75)
    .lerp(DEPOLARIZATION_FLASH_COLOR, postFlash * 0.78);
  if (isSynapseSelected) {
    _targetColor.lerp(SELECTION_TINT_WHITE, 0.28);
    _targetEmissive.lerp(SELECTION_GLOW_CYAN, 0.65);
  }
  refs.postsynapticMat.color.copy(_targetColor);
  refs.postsynapticMat.emissive.copy(_targetEmissive);
  refs.postsynapticMat.emissiveIntensity =
    ((isSynapseSelected ? 1.25 : 0.62) +
      postFlash * 1.35 +
      stress * 0.5 +
      sedated * 0.35 +
      effectivePulse * 0.15) *
    apHypoxicDim *
    (isArrest ? 0.25 : 1.0);

  const postCapExpand = 1 + postFlash * 0.045;
  refs.postsynapticCapMesh.scale.set(1, postCapExpand, postCapExpand);

  // Synaptic cleft field halo glow (soothing cyan-emerald glow during sedation)
  refs.cleftHaloMat.emissive
    .copy(
      isSynapseSelected || sedated > 0.25
        ? SELECTION_GLOW_EMERALD
        : SELECTION_GLOW_CYAN,
    )
    .lerp(STRESS_AMBER_COLOR, stress * 0.55)
    .lerp(ISCHEMIA_VIOLET_COLOR, ischemia * 0.6);
  refs.cleftHaloMat.emissiveIntensity =
    ((isSynapseSelected ? 1.45 : 0.85) +
      terminalCaFlare * 0.85 +
      postFlash * 1.15 +
      stress * 0.65 +
      sedated * 0.55) *
    apHypoxicDim *
    (isArrest ? 0.15 : 1.0);
  refs.cleftHaloMat.userData.lodBaseOpacity = clamp01(
    ((isSynapseSelected ? 0.34 : 0.2) +
      terminalCaFlare * 0.14 +
      postFlash * 0.18 +
      sedated * 0.12) *
      lerp(1.0, 0.45, ischemia),
  );
}
