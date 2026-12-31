import * as THREE from 'three';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';

interface RespiratoryMicroQualityPreset {
  alveoliSphereSegsW: number;
  alveoliSphereSegsH: number;
  bronchioleRadialSegs: number;
  capillaryTubularSegs: number;
  capillaryRadialSegs: number;
  capillaryRingCount: number;
  rbcCount: number;
  rbcLatheSegments: number;
  rbcProfileSteps: number;
  o2ParticleCount: number;
  co2ParticleCount: number;
  gasSphereSegs: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, RespiratoryMicroQualityPreset> = {
  low: {
    alveoliSphereSegsW: 16,
    alveoliSphereSegsH: 12,
    bronchioleRadialSegs: 12,
    capillaryTubularSegs: 44,
    capillaryRadialSegs: 10,
    capillaryRingCount: 9,
    rbcCount: 45,
    rbcLatheSegments: 14,
    rbcProfileSteps: 12,
    o2ParticleCount: 28,
    co2ParticleCount: 28,
    gasSphereSegs: 8,
  },
  medium: {
    alveoliSphereSegsW: 24,
    alveoliSphereSegsH: 18,
    bronchioleRadialSegs: 18,
    capillaryTubularSegs: 68,
    capillaryRadialSegs: 14,
    capillaryRingCount: 13,
    rbcCount: 75,
    rbcLatheSegments: 20,
    rbcProfileSteps: 16,
    o2ParticleCount: 44,
    co2ParticleCount: 44,
    gasSphereSegs: 10,
  },
  high: {
    alveoliSphereSegsW: 32,
    alveoliSphereSegsH: 24,
    bronchioleRadialSegs: 24,
    capillaryTubularSegs: 92,
    capillaryRadialSegs: 18,
    capillaryRingCount: 17,
    rbcCount: 75,
    rbcLatheSegments: 26,
    rbcProfileSteps: 20,
    o2ParticleCount: 60,
    co2ParticleCount: 60,
    gasSphereSegs: 12,
  },
};

const CHEST_FOCUS_POS = new THREE.Vector3(0, 1.25, 0.02);

// Pre-allocated colors for zero-GC live oxygenation, gas diffusion & selection highlight
const ALVEOLI_BASE_COLOR = new THREE.Color('#f472b6');
const ALVEOLI_EMISSIVE_COLOR = new THREE.Color('#fb7185');
const ALVEOLI_SHEEN_COLOR = new THREE.Color('#fda4af');
const BRONCHIOLE_BASE_COLOR = new THREE.Color('#7dd3fc');
const BRONCHIOLE_EMISSIVE_COLOR = new THREE.Color('#0ea5e9');

const CAPILLARY_BASE_COLOR = new THREE.Color('#c084fc');
const CAPILLARY_EMISSIVE_COLOR = new THREE.Color('#be123c');
const CAPILLARY_RING_COLOR = new THREE.Color('#f472b6');
const CAPILLARY_RING_EMISSIVE = new THREE.Color('#e11d48');

const DEOXYGENATED_RBC_COLOR = new THREE.Color('#6d28d9');
const OXYGENATED_RBC_COLOR = new THREE.Color('#ef4444');
const HYPOXIC_ARTERIAL_RBC_COLOR = new THREE.Color('#9333ea');
const RBC_BASE_EMISSIVE = new THREE.Color('#4c1d95');
const RBC_OXY_EMISSIVE = new THREE.Color('#991b1b');

const O2_CYAN_COLOR = new THREE.Color('#22d3ee');
const O2_EMISSIVE_COLOR = new THREE.Color('#06b6d4');
const CO2_VIOLET_COLOR = new THREE.Color('#c084fc');
const CO2_AMBER_COLOR = new THREE.Color('#f59e0b');

const SELECTION_GLOW_CYAN = new THREE.Color('#22d3ee');
const SELECTION_GLOW_ROSE = new THREE.Color('#fda4af');
const SELECTION_GLOW_AMBER = new THREE.Color('#fde047');
const SELECTION_TINT_WHITE = new THREE.Color('#f0f9ff');

// Phase 29: Smoke pollution, asthma bronchospasm & bronchodilator/O2 therapy micro colors
const SMOKE_ALVEOLI_BASE_COLOR = new THREE.Color('#64748b');
const SMOKE_ALVEOLI_EMISSIVE_COLOR = new THREE.Color('#475569');
const SMOKE_INNER_CORE_COLOR = new THREE.Color('#475569');
const ASTHMA_BRONCHIOLE_BASE_COLOR = new THREE.Color('#f59e0b');
const ASTHMA_BRONCHIOLE_EMISSIVE_COLOR = new THREE.Color('#e11d48');
const THERAPY_EMERALD_CYAN_COLOR = new THREE.Color('#10b981').lerp(
  SELECTION_GLOW_CYAN,
  0.55,
);

// Pre-allocated scratch helpers for zero-GC 60 FPS update loop
const _dummy = new THREE.Object3D();
const _curvePoint = new THREE.Vector3();
const _curveTangent = new THREE.Vector3();
const _radialOffset = new THREE.Vector3();
const _startPos = new THREE.Vector3();
const _endPos = new THREE.Vector3();
const _upAxis = new THREE.Vector3(0, 1, 0);
const _lookQuat = new THREE.Quaternion();
const _tumbleQuat = new THREE.Quaternion();
const _tumbleEuler = new THREE.Euler();
const _arterialTargetColor = new THREE.Color();
const _instanceRbcColor = new THREE.Color();
const _targetColor = new THREE.Color();
const _targetEmissive = new THREE.Color();

interface AlveolarSacSpec {
  center: THREE.Vector3;
  radius: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  breathWeight: number;
}

interface AlveolusInstanceRef {
  mesh: THREE.Mesh;
  basePos: THREE.Vector3;
  baseScale: THREE.Vector3;
  breathWeight: number;
  phaseOffset: number;
}

interface BronchioleRingRef {
  mesh: THREE.Mesh;
  baseRadiusScale: number;
}

interface CapillaryRbcData {
  /** Normalized progress along the pulmonary capillary curve [0, 1) */
  t: number;
  /** Speed multiplier for subtle natural spacing variation */
  speedFactor: number;
  /** Radial offset distance inside capillary lumen */
  radialR: number;
  /** Radial angle around capillary centerline */
  polarAngle: number;
  /** Individual cell scale */
  scale: number;
  /** Tumble angles */
  rotX: number;
  rotY: number;
  rotZ: number;
  /** Tumble angular velocities */
  velRotX: number;
  velRotY: number;
  velRotZ: number;
  /** Subtle per-cell shade multiplier */
  shade: number;
}

interface GasDiffusionParticleData {
  /** Index of the home alveolus sac */
  alveolusIndex: number;
  /** Target parameter t along capillary curve */
  capillaryT: number;
  /** Precomputed point inside alveolus lumen */
  alveolusPoint: THREE.Vector3;
  /** Precomputed point on adjacent capillary wall */
  capillaryPoint: THREE.Vector3;
  /** Individual diffusion cycle phase in [0, 1) */
  phase: number;
  /** Diffusion cycle speed */
  speed: number;
  /** Base particle scale */
  baseScale: number;
  /**Lateral swirl offset */
  swirlAngle: number;
}

interface RespiratoryMicroRefs {
  elapsed: number;
  visualExpansion: number;
  oxygenNormBlend: number;
  visualSmoke: number;
  visualBroncho: number;
  therapyBoost: number;
  microRoot: THREE.Group;
  alveoliClusterGroup: THREE.Group;
  alveoliSacs: AlveolusInstanceRef[];
  alveoliOuterMat: THREE.MeshPhysicalMaterial;
  alveoliInnerCoreMat: THREE.MeshStandardMaterial;
  bronchioleMesh: THREE.Mesh;
  bronchioleRings: BronchioleRingRef[];
  bronchioleMat: THREE.MeshPhysicalMaterial;
  bronchioleRingMat: THREE.MeshStandardMaterial;
  capillaryGroup: THREE.Group;
  capillaryCurve: THREE.CatmullRomCurve3;
  capillaryWallMat: THREE.MeshPhysicalMaterial;
  capillaryRingMat: THREE.MeshStandardMaterial;
  capillaryRings: THREE.Mesh[];
  rbcInstancedMesh: THREE.InstancedMesh;
  rbcMat: THREE.MeshPhysicalMaterial;
  rbcData: CapillaryRbcData[];
  gasExchangeGroup: THREE.Group;
  o2InstancedMesh: THREE.InstancedMesh;
  o2Mat: THREE.MeshStandardMaterial;
  o2Data: GasDiffusionParticleData[];
  co2InstancedMesh: THREE.InstancedMesh;
  co2Mat: THREE.MeshStandardMaterial;
  co2Data: GasDiffusionParticleData[];
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Builds an authentic procedural biconcave erythrocyte (Red Blood Cell) geometry
 * using `THREE.LatheGeometry` and the physiological Evans-Fung Cassini profile.
 */
function createBiconcaveErythrocyteGeometry(
  radius: number,
  profileSteps: number,
  latheSegments: number,
): THREE.LatheGeometry {
  const points: THREE.Vector2[] = [];
  const c0 = 0.22;
  const c1 = 1.98;
  const c2 = -1.12;

  for (let i = 0; i <= profileSteps; i += 1) {
    const v = i / profileSteps;
    const theta = (v - 0.5) * Math.PI;
    const u = Math.max(0, Math.cos(theta));
    const signY = Math.sin(theta) >= 0 ? 1 : -1;

    const u2 = u * u;
    const u4 = u2 * u2;
    const halfThickness =
      0.52 * radius * Math.abs(Math.sin(theta)) * (c0 + c1 * u2 + c2 * u4);

    points.push(new THREE.Vector2(u * radius, signY * halfThickness));
  }

  const geo = new THREE.LatheGeometry(points, latheSegments);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Stamps `anatomyId` and `systemId: 'respiratory'` on a group and all its descendants.
 */
function stampRespiratoryAnatomyId(
  object: THREE.Object3D,
  anatomyId: string,
  renderOrder: number,
): void {
  object.userData = {
    ...object.userData,
    anatomyId,
    systemId: 'respiratory',
  };
  object.traverse((child) => {
    child.userData = {
      ...child.userData,
      anatomyId,
      systemId: 'respiratory',
    };
    if (child instanceof THREE.Mesh) {
      child.renderOrder = renderOrder;
    }
  });
}

/**
 * Defines the grape-like cluster of 11 alveolar sacs branching from the terminal bronchiole.
 */
function createAlveolarClusterSpecs(): AlveolarSacSpec[] {
  return [
    // Central core acinus spheres
    {
      center: new THREE.Vector3(0.0, 0.006, 0.012),
      radius: 0.056,
      scaleX: 1.04,
      scaleY: 0.98,
      scaleZ: 1.02,
      breathWeight: 1.0,
    },
    {
      center: new THREE.Vector3(-0.054, 0.012, 0.024),
      radius: 0.05,
      scaleX: 1.02,
      scaleY: 0.96,
      scaleZ: 1.05,
      breathWeight: 1.05,
    },
    {
      center: new THREE.Vector3(0.054, 0.01, 0.022),
      radius: 0.05,
      scaleX: 1.03,
      scaleY: 0.96,
      scaleZ: 1.04,
      breathWeight: 1.05,
    },
    // Anterior-inferior grape sacs
    {
      center: new THREE.Vector3(-0.036, -0.044, 0.032),
      radius: 0.048,
      scaleX: 1.0,
      scaleY: 1.04,
      scaleZ: 1.02,
      breathWeight: 1.12,
    },
    {
      center: new THREE.Vector3(0.038, -0.042, 0.03),
      radius: 0.048,
      scaleX: 1.02,
      scaleY: 1.04,
      scaleZ: 1.0,
      breathWeight: 1.12,
    },
    {
      center: new THREE.Vector3(0.0, -0.064, -0.002),
      radius: 0.052,
      scaleX: 1.06,
      scaleY: 0.98,
      scaleZ: 1.04,
      breathWeight: 1.15,
    },
    // Posterior & lateral grape sacs
    {
      center: new THREE.Vector3(-0.064, -0.016, -0.026),
      radius: 0.047,
      scaleX: 0.98,
      scaleY: 1.02,
      scaleZ: 1.04,
      breathWeight: 1.06,
    },
    {
      center: new THREE.Vector3(0.064, -0.014, -0.026),
      radius: 0.047,
      scaleX: 0.98,
      scaleY: 1.02,
      scaleZ: 1.04,
      breathWeight: 1.06,
    },
    {
      center: new THREE.Vector3(0.0, 0.002, -0.046),
      radius: 0.051,
      scaleX: 1.04,
      scaleY: 0.98,
      scaleZ: 0.96,
      breathWeight: 0.98,
    },
    // Superior shoulder sacs flanking the terminal bronchiole neck
    {
      center: new THREE.Vector3(-0.042, 0.054, -0.008),
      radius: 0.043,
      scaleX: 1.02,
      scaleY: 0.94,
      scaleZ: 1.0,
      breathWeight: 0.92,
    },
    {
      center: new THREE.Vector3(0.042, 0.054, -0.008),
      radius: 0.043,
      scaleX: 1.02,
      scaleY: 0.94,
      scaleZ: 1.0,
      breathWeight: 0.92,
    },
  ];
}

/**
 * Builds a smooth 3D pulmonary capillary curve that enters from the venous pulmonary arteriole (-X),
 * hugs across the front, bottom, back, and lateral surfaces of the alveolar sac cluster,
 * and exits as an oxygenated pulmonary venule (+X).
 */
function createWrappingPulmonaryCapillaryCurve(): THREE.CatmullRomCurve3 {
  const waypoints = [
    new THREE.Vector3(-0.185, 0.078, -0.018), // Venous inflow (t = 0)
    new THREE.Vector3(-0.122, 0.054, 0.022),
    new THREE.Vector3(-0.088, 0.018, 0.068),  // Hugging left-anterior alveolus
    new THREE.Vector3(-0.032, 0.028, 0.074),  // Crossing central-anterior alveolus
    new THREE.Vector3(-0.054, -0.042, 0.078), // Looping around lower-left alveolus
    new THREE.Vector3(0.0, -0.088, 0.048),    // Wrapping inferior alveolar base
    new THREE.Vector3(0.056, -0.044, 0.076),  // Rising over lower-right alveolus
    new THREE.Vector3(0.024, 0.012, 0.072),   // Anterior exchange bridge
    new THREE.Vector3(0.088, 0.024, 0.058),   // Wrapping right-anterior alveolus
    new THREE.Vector3(0.104, -0.018, -0.032), // Sweeping across right-posterior sac
    new THREE.Vector3(0.032, -0.012, -0.088), // Hugging posterior sac
    new THREE.Vector3(0.082, 0.056, -0.028),  // Ascending to venule exit
    new THREE.Vector3(0.185, 0.082, 0.014),   // Arterial oxygenated outflow (t = 1)
  ];
  return new THREE.CatmullRomCurve3(waypoints, false, 'catmullrom', 0.48);
}

/**
 * Phase 28 — System 5 (Respiratory Micro):
 * 1. Alveolar Sac Cluster (`alveoli`) attached to a terminal bronchiole duct
 * 2. Wrapping Pulmonary Capillary (`pulmonary_capillary`) hugging the alveoli
 * 3. Live Color-Shifting Erythrocytes (`InstancedMesh` with `instanceColor`, purple-blue -> scarlet)
 * 4. Live O₂ & CO₂ Gas Diffusion (`gas_exchange`, cyan O₂ inward to capillary & violet-amber CO₂ outward to alveoli)
 */
export function buildRespiratoryMicro(
  quality: GraphicsQuality,
  sex: AnatomySex,
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];

  const rootGroup = new THREE.Group();
  rootGroup.name = `RespiratoryMicro_${sex}`;
  rootGroup.position.copy(CHEST_FOCUS_POS);
  rootGroup.userData = { systemId: 'respiratory' };

  const microRoot = new THREE.Group();
  microRoot.name = 'RespiratoryAlveolarUnitRoot';
  microRoot.rotation.set(0.14, -0.22, 0);
  rootGroup.add(microRoot);

  // =========================================================================
  // 1. ALVEOLAR SAC CLUSTER & TERMINAL BRONCHIOLE (userData.anatomyId = 'alveoli')
  // =========================================================================
  const alveoliClusterGroup = new THREE.Group();
  alveoliClusterGroup.name = 'AlveolarSacClusterGroup';
  microRoot.add(alveoliClusterGroup);

  const alveoliOuterMat = new THREE.MeshPhysicalMaterial({
    color: ALVEOLI_BASE_COLOR.clone(),
    emissive: ALVEOLI_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.42,
    roughness: 0.24,
    metalness: 0.04,
    clearcoat: 0.88,
    clearcoatRoughness: 0.16,
    sheen: 0.85,
    sheenRoughness: 0.28,
    sheenColor: ALVEOLI_SHEEN_COLOR.clone(),
    transparent: true,
    opacity: 0.46,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  alveoliOuterMat.userData = { lodBaseOpacity: 0.46, lodSolidDepthWrite: false };

  const alveoliInnerCoreMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#fda4af'),
    emissive: new THREE.Color('#f43f5e'),
    emissiveIntensity: 0.65,
    roughness: 0.35,
    metalness: 0.02,
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    side: THREE.BackSide,
  });
  alveoliInnerCoreMat.userData = { lodBaseOpacity: 0.22, lodSolidDepthWrite: false };

  const bronchioleMat = new THREE.MeshPhysicalMaterial({
    color: BRONCHIOLE_BASE_COLOR.clone(),
    emissive: BRONCHIOLE_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.52,
    roughness: 0.26,
    metalness: 0.06,
    clearcoat: 0.8,
    clearcoatRoughness: 0.18,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  bronchioleMat.userData = { lodBaseOpacity: 0.62, lodSolidDepthWrite: false };

  const bronchioleRingMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#e0f2fe'),
    emissive: new THREE.Color('#38bdf8'),
    emissiveIntensity: 0.88,
    roughness: 0.28,
    metalness: 0.12,
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
  });
  bronchioleRingMat.userData = { lodBaseOpacity: 0.84, lodSolidDepthWrite: false };

  // Terminal Respiratory Bronchiole Duct entering from top (+Y) into the alveolar atrium
  const bronchioleHeight = 0.095;
  const bronchioleGeo = new THREE.CylinderGeometry(
    0.021,
    0.028,
    bronchioleHeight,
    preset.bronchioleRadialSegs,
    4,
    true,
  );
  const bronchioleMesh = new THREE.Mesh(bronchioleGeo, bronchioleMat);
  bronchioleMesh.name = 'TerminalBronchioleDuct';
  bronchioleMesh.position.set(0, 0.096, -0.004);
  alveoliClusterGroup.add(bronchioleMesh);

  // Smooth muscular/elastic rings around the terminal bronchiole
  const ductRingGeo = new THREE.TorusGeometry(
    0.024,
    0.0022,
    8,
    preset.bronchioleRadialSegs * 2,
  );
  ductRingGeo.rotateX(Math.PI / 2);
  const bronchioleRings: BronchioleRingRef[] = [];
  for (let r = 0; r < 4; r += 1) {
    const frac = r / 3;
    const ringMesh = new THREE.Mesh(ductRingGeo, bronchioleRingMat);
    const radiusScale = 1.12 - frac * 0.22;
    ringMesh.position.set(0, 0.062 + frac * 0.068, -0.004);
    ringMesh.scale.set(radiusScale, 1, radiusScale);
    alveoliClusterGroup.add(ringMesh);
    bronchioleRings.push({ mesh: ringMesh, baseRadiusScale: radiusScale });
  }

  // Grape-like cluster of glowing pink-coral alveoli spheres
  const sharedSacGeo = new THREE.SphereGeometry(
    1,
    preset.alveoliSphereSegsW,
    preset.alveoliSphereSegsH,
  );
  const sacSpecs = createAlveolarClusterSpecs();
  const alveoliSacs: AlveolusInstanceRef[] = [];

  for (let i = 0; i < sacSpecs.length; i += 1) {
    const spec = sacSpecs[i];
    const sacMesh = new THREE.Mesh(sharedSacGeo, alveoliOuterMat);
    sacMesh.name = `AlveolusSac_${i}`;
    sacMesh.position.copy(spec.center);

    const baseScale = new THREE.Vector3(
      spec.radius * spec.scaleX,
      spec.radius * spec.scaleY,
      spec.radius * spec.scaleZ,
    );
    sacMesh.scale.copy(baseScale);
    alveoliClusterGroup.add(sacMesh);

    // Subtle inner surfactant lining glow
    const innerLiningMesh = new THREE.Mesh(sharedSacGeo, alveoliInnerCoreMat);
    innerLiningMesh.scale.setScalar(0.92);
    sacMesh.add(innerLiningMesh);

    alveoliSacs.push({
      mesh: sacMesh,
      basePos: spec.center.clone(),
      baseScale,
      breathWeight: spec.breathWeight,
      phaseOffset: i * 0.42,
    });
  }

  stampRespiratoryAnatomyId(alveoliClusterGroup, 'alveoli', 2);

  // =========================================================================
  // 2. WRAPPING PULMONARY CAPILLARY (userData.anatomyId = 'pulmonary_capillary')
  // =========================================================================
  const capillaryGroup = new THREE.Group();
  capillaryGroup.name = 'PulmonaryCapillaryNetGroup';
  microRoot.add(capillaryGroup);

  const capillaryCurve = createWrappingPulmonaryCapillaryCurve();
  const capillaryRadius = 0.0175;

  const capillaryTubeGeo = new THREE.TubeGeometry(
    capillaryCurve,
    preset.capillaryTubularSegs,
    capillaryRadius,
    preset.capillaryRadialSegs,
    false,
  );

  // Per-vertex venous-to-arterial gradient along the translucent capillary wall
  const capPosAttr = capillaryTubeGeo.attributes.position;
  const capColors = new Float32Array(capPosAttr.count * 3);
  const venousWallTint = new THREE.Color('#8b5cf6');
  const arterialWallTint = new THREE.Color('#fb7185');
  const vertexWallColor = new THREE.Color();

  for (let i = 0; i < capPosAttr.count; i += 1) {
    const vx = capPosAttr.getX(i);
    // Approximate progress from -X (venous inflow) to +X (arterial outflow)
    const wallGrad = smoothstep(-0.14, 0.14, vx);
    vertexWallColor.copy(venousWallTint).lerp(arterialWallTint, wallGrad);
    capColors[i * 3] = vertexWallColor.r;
    capColors[i * 3 + 1] = vertexWallColor.g;
    capColors[i * 3 + 2] = vertexWallColor.b;
  }
  capillaryTubeGeo.setAttribute(
    'color',
    new THREE.BufferAttribute(capColors, 3),
  );

  const capillaryWallMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    vertexColors: true,
    emissive: CAPILLARY_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.48,
    roughness: 0.18,
    metalness: 0.05,
    clearcoat: 0.92,
    clearcoatRoughness: 0.14,
    transparent: true,
    opacity: 0.38,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  capillaryWallMat.userData = { lodBaseOpacity: 0.38, lodSolidDepthWrite: false };

  const capillaryTubeMesh = new THREE.Mesh(capillaryTubeGeo, capillaryWallMat);
  capillaryTubeMesh.name = 'PulmonaryCapillaryVesselWall';
  capillaryGroup.add(capillaryTubeMesh);

  // Endothelial tight-junction rings spaced along the wrapping capillary tube
  const capRingGeo = new THREE.TorusGeometry(
    capillaryRadius * 1.03,
    0.0016,
    6,
    24,
  );
  const capillaryRingMat = new THREE.MeshStandardMaterial({
    color: CAPILLARY_RING_COLOR.clone(),
    emissive: CAPILLARY_RING_EMISSIVE.clone(),
    emissiveIntensity: 0.95,
    roughness: 0.25,
    metalness: 0.1,
    transparent: true,
    opacity: 0.68,
    depthWrite: false,
  });
  capillaryRingMat.userData = { lodBaseOpacity: 0.68, lodSolidDepthWrite: false };

  const capillaryRings: THREE.Mesh[] = [];
  const zForward = new THREE.Vector3(0, 0, 1);

  for (let i = 0; i < preset.capillaryRingCount; i += 1) {
    const t = (i + 0.5) / preset.capillaryRingCount;
    capillaryCurve.getPointAt(t, _curvePoint);
    capillaryCurve.getTangentAt(t, _curveTangent).normalize();

    const ringMesh = new THREE.Mesh(capRingGeo, capillaryRingMat);
    ringMesh.position.copy(_curvePoint);
    ringMesh.quaternion.setFromUnitVectors(zForward, _curveTangent);
    capillaryGroup.add(ringMesh);
    capillaryRings.push(ringMesh);
  }

  stampRespiratoryAnatomyId(capillaryGroup, 'pulmonary_capillary', 4);

  // =========================================================================
  // 3. LIVE COLOR-SHIFTING ERYTHROCYTES (`THREE.InstancedMesh` with `instanceColor`)
  // =========================================================================
  const rbcGeo = createBiconcaveErythrocyteGeometry(
    0.0112,
    preset.rbcProfileSteps,
    preset.rbcLatheSegments,
  );

  // Base color is pure white so per-instance `setColorAt` drives the exact
  // deoxygenated purple-blue (#6d28d9) -> oxygenated scarlet (#ef4444) shift!
  const rbcMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: RBC_OXY_EMISSIVE.clone(),
    emissiveIntensity: 0.52,
    roughness: 0.22,
    metalness: 0.06,
    clearcoat: 0.86,
    clearcoatRoughness: 0.16,
    sheen: 0.75,
    sheenColor: new THREE.Color('#fecdd3'),
    transparent: true,
    opacity: 0.96,
    depthWrite: true,
  });
  rbcMat.userData = { lodBaseOpacity: 0.96, lodSolidDepthWrite: true };

  const rbcInstancedMesh = new THREE.InstancedMesh(
    rbcGeo,
    rbcMat,
    preset.rbcCount,
  );
  rbcInstancedMesh.name = 'PulmonaryCapillaryErythrocytes';
  rbcInstancedMesh.userData = {
    anatomyId: 'pulmonary_capillary',
    systemId: 'respiratory',
  };
  rbcInstancedMesh.frustumCulled = false;
  rbcInstancedMesh.renderOrder = 5;

  const rbcData: CapillaryRbcData[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < preset.rbcCount; i += 1) {
    const t = (i / preset.rbcCount) % 1;
    const radialNorm = Math.sqrt((((i * 53 + 17) % 100) + 0.5) / 100);
    const radialR = radialNorm * (capillaryRadius * 0.36);
    const polarAngle = i * goldenAngle;
    const speedFactor = 0.94 + (((i * 29) % 100) / 100) * 0.12;
    const scale = 0.88 + (((i * 41) % 100) / 100) * 0.22;

    const rotX = (i * 1.17) % (Math.PI * 2);
    const rotY = (i * 1.63) % (Math.PI * 2);
    const rotZ = (i * 0.91) % (Math.PI * 2);

    const velRotX = (0.8 + ((i * 19) % 100) / 90) * (i % 2 === 0 ? 1 : -1);
    const velRotY = (0.6 + ((i * 23) % 100) / 95) * (i % 3 === 0 ? -1 : 1);
    const velRotZ = 0.7 + ((i * 31) % 100) / 85;
    const shade = 0.92 + (((i * 47) % 100) / 100) * 0.14;

    rbcData.push({
      t,
      speedFactor,
      radialR,
      polarAngle,
      scale,
      rotX,
      rotY,
      rotZ,
      velRotX,
      velRotY,
      velRotZ,
      shade,
    });

    capillaryCurve.getPointAt(t, _curvePoint);
    _dummy.position.copy(_curvePoint);
    _dummy.rotation.set(rotX, rotY, rotZ);
    _dummy.scale.setScalar(scale);
    _dummy.updateMatrix();
    rbcInstancedMesh.setMatrixAt(i, _dummy.matrix);

    const oxyProgress = smoothstep(0.15, 0.85, t);
    _instanceRbcColor
      .copy(DEOXYGENATED_RBC_COLOR)
      .lerp(OXYGENATED_RBC_COLOR, oxyProgress)
      .multiplyScalar(shade);
    rbcInstancedMesh.setColorAt(i, _instanceRbcColor);
  }

  rbcInstancedMesh.instanceMatrix.needsUpdate = true;
  if (rbcInstancedMesh.instanceColor) {
    rbcInstancedMesh.instanceColor.needsUpdate = true;
  }
  rbcInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.26,
  );
  capillaryGroup.add(rbcInstancedMesh);

  // =========================================================================
  // 4. LIVE O₂ & CO₂ GAS DIFFUSION (userData.anatomyId = 'gas_exchange')
  // =========================================================================
  const gasExchangeGroup = new THREE.Group();
  gasExchangeGroup.name = 'AlveolarGasExchangeGroup';
  microRoot.add(gasExchangeGroup);

  const gasSphereGeo = new THREE.SphereGeometry(
    0.0048,
    preset.gasSphereSegs,
    preset.gasSphereSegs,
  );

  // O₂ Glowing Cyan Spheres (#22d3ee) diffusing outward from alveoli into passing capillary
  const o2Mat = new THREE.MeshStandardMaterial({
    color: O2_CYAN_COLOR.clone(),
    emissive: O2_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 1.85,
    roughness: 0.15,
    metalness: 0.05,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  o2Mat.userData = { lodBaseOpacity: 0.92, lodSolidDepthWrite: false };

  const o2InstancedMesh = new THREE.InstancedMesh(
    gasSphereGeo,
    o2Mat,
    preset.o2ParticleCount,
  );
  o2InstancedMesh.name = 'OxygenDiffusionInstancedMesh';
  o2InstancedMesh.frustumCulled = false;

  const o2Data: GasDiffusionParticleData[] = [];
  const o2Tint = new THREE.Color();

  for (let i = 0; i < preset.o2ParticleCount; i += 1) {
    const alveolusIndex = i % alveoliSacs.length;
    const sac = alveoliSacs[alveolusIndex];

    // Map O2 diffusion primarily across the active gas-exchange span of the capillary [0.18 .. 0.88]
    const capillaryT = 0.18 + ((i * 37 + 11) % 100) / 100 * 0.7;
    const capPt = new THREE.Vector3();
    capillaryCurve.getPointAt(capillaryT, capPt);

    // Interior origin point inside the alveolus sac lumen
    const jitterAngle1 = (i * 1.37) % (Math.PI * 2);
    const jitterAngle2 = (i * 2.19) % (Math.PI * 2);
    const innerR = 0.016 + (((i * 23) % 100) / 100) * 0.018;
    const alvPt = new THREE.Vector3(
      sac.basePos.x + Math.cos(jitterAngle1) * Math.sin(jitterAngle2) * innerR,
      sac.basePos.y + Math.sin(jitterAngle1) * innerR,
      sac.basePos.z + Math.cos(jitterAngle2) * innerR,
    );

    const phase = (i / preset.o2ParticleCount) % 1;
    const speed = 0.42 + (((i * 43) % 100) / 100) * 0.28;
    const baseScale = 0.78 + (((i * 19) % 100) / 100) * 0.44;

    o2Data.push({
      alveolusIndex,
      capillaryT,
      alveolusPoint: alvPt,
      capillaryPoint: capPt,
      phase,
      speed,
      baseScale,
      swirlAngle: i * 0.85,
    });

    _dummy.position.copy(alvPt).lerp(capPt, phase);
    _dummy.scale.setScalar(baseScale);
    _dummy.updateMatrix();
    o2InstancedMesh.setMatrixAt(i, _dummy.matrix);

    o2Tint.copy(O2_CYAN_COLOR).lerp(SELECTION_TINT_WHITE, (i % 5) * 0.06);
    o2InstancedMesh.setColorAt(i, o2Tint);
  }
  o2InstancedMesh.instanceMatrix.needsUpdate = true;
  if (o2InstancedMesh.instanceColor) {
    o2InstancedMesh.instanceColor.needsUpdate = true;
  }
  o2InstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.26,
  );
  gasExchangeGroup.add(o2InstancedMesh);

  // CO₂ Glowing Amber-Violet Spheres (#c084fc / #f59e0b) diffusing from venous capillary half into alveoli lumen
  const co2Mat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: CO2_VIOLET_COLOR.clone(),
    emissiveIntensity: 1.65,
    roughness: 0.18,
    metalness: 0.05,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  co2Mat.userData = { lodBaseOpacity: 0.9, lodSolidDepthWrite: false };

  const co2InstancedMesh = new THREE.InstancedMesh(
    gasSphereGeo,
    co2Mat,
    preset.co2ParticleCount,
  );
  co2InstancedMesh.name = 'CarbonDioxideDiffusionInstancedMesh';
  co2InstancedMesh.frustumCulled = false;

  const co2Data: GasDiffusionParticleData[] = [];
  const co2Tint = new THREE.Color();

  for (let i = 0; i < preset.co2ParticleCount; i += 1) {
    // CO2 diffuses predominantly from the venous half of the capillary [0.06 .. 0.62]
    // into the alveolar lumen and ascends toward the terminal bronchiole duct to be exhaled
    const alveolusIndex = i % alveoliSacs.length;
    const sac = alveoliSacs[alveolusIndex];

    const capillaryT = 0.06 + (((i * 41 + 7) % 100) / 100) * 0.56;
    const capPt = new THREE.Vector3();
    capillaryCurve.getPointAt(capillaryT, capPt);

    // Target point inside the alveolar lumen / ascending toward the bronchiole neck (+Y)
    const exhaleLiftY = 0.015 + (((i * 31) % 100) / 100) * 0.055;
    const alvPt = new THREE.Vector3(
      sac.basePos.x * 0.65,
      sac.basePos.y + exhaleLiftY,
      sac.basePos.z * 0.65,
    );

    const phase = (i / preset.co2ParticleCount) % 1;
    const speed = 0.4 + (((i * 37) % 100) / 100) * 0.26;
    const baseScale = 0.8 + (((i * 29) % 100) / 100) * 0.42;

    co2Data.push({
      alveolusIndex,
      capillaryT,
      alveolusPoint: alvPt,
      capillaryPoint: capPt,
      phase,
      speed,
      baseScale,
      swirlAngle: i * 1.12,
    });

    _dummy.position.copy(capPt).lerp(alvPt, phase);
    _dummy.scale.setScalar(baseScale);
    _dummy.updateMatrix();
    co2InstancedMesh.setMatrixAt(i, _dummy.matrix);

    // Blend between glowing violet (#c084fc) and amber (#f59e0b)
    const mix = (i % 7) / 6;
    co2Tint.copy(CO2_VIOLET_COLOR).lerp(CO2_AMBER_COLOR, mix);
    co2InstancedMesh.setColorAt(i, co2Tint);
  }
  co2InstancedMesh.instanceMatrix.needsUpdate = true;
  if (co2InstancedMesh.instanceColor) {
    co2InstancedMesh.instanceColor.needsUpdate = true;
  }
  co2InstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.26,
  );
  gasExchangeGroup.add(co2InstancedMesh);

  stampRespiratoryAnatomyId(gasExchangeGroup, 'gas_exchange', 6);

  const refs: RespiratoryMicroRefs = {
    elapsed: 0,
    visualExpansion: 0,
    oxygenNormBlend: 1,
    visualSmoke: 0,
    visualBroncho: 0,
    therapyBoost: 0,
    microRoot,
    alveoliClusterGroup,
    alveoliSacs,
    alveoliOuterMat,
    alveoliInnerCoreMat,
    bronchioleMesh,
    bronchioleRings,
    bronchioleMat,
    bronchioleRingMat,
    capillaryGroup,
    capillaryCurve,
    capillaryWallMat,
    capillaryRingMat,
    capillaryRings,
    rbcInstancedMesh,
    rbcMat,
    rbcData,
    gasExchangeGroup,
    o2InstancedMesh,
    o2Mat,
    o2Data,
    co2InstancedMesh,
    co2Mat,
    co2Data,
  };
  rootGroup.userData.respiratoryMicroRefs = refs;

  return rootGroup;
}

/**
 * Per-frame update for Respiratory Micro (Phase 28 & Phase 29):
 * 1. Alveolar sac inflation/deflation synced with `physiologyEngine.lungExpansion`,
 *    terminal bronchiole constriction under `bronchoconstriction`, and alveolar membrane
 *    dimming/graying under `smokeExposure`.
 * 2. Live color-shifting RBCs streaming along the pulmonary capillary (`#6d28d9` -> `#ef4444`),
 *    staying noticeably more hypoxic/purplish under smoke/asthma and rapidly restoring
 *    vibrant scarlet oxygenation under bronchodilator & O₂ therapy.
 * 3. Live O₂ (cyan `#22d3ee`, reduced under smoke/asthma and boosted under O₂ therapy)
 *    and CO₂ (violet-amber `#c084fc` / `#f59e0b`) diffusion across the alveolar-capillary membrane.
 * 4. Interactive selection highlight for `'alveoli'`, `'pulmonary_capillary'`, `'gas_exchange'`,
 *    `'smoke_tar'`, `'asthma_bronchospasm'`, and `'bronchodilator_o2'`.
 */
export function updateRespiratoryMicro(
  group: THREE.Group,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null = null,
): void {
  const refs = group.userData.respiratoryMicroRefs as
    | RespiratoryMicroRefs
    | undefined;
  if (!refs) return;

  const phys = physiologyEngine.getSnapshot();
  const isArrest = phys.ecgRhythm === 'arrest' || phys.status === 'arrest';
  const effectivePulse = isArrest ? 0 : pulse;

  refs.elapsed += dt;

  // Smoothly damp lungExpansion, oxygen saturation factor, smokeExposure, bronchoconstriction & O2 therapy
  const targetExpansion = clamp01(phys.lungExpansion);
  const targetOxygenNorm = smoothstep(75, 98.5, phys.oxygen);
  const targetSmoke = clamp01(phys.smokeExposure / 100);
  const targetBroncho = clamp01(phys.bronchoconstriction / 100);
  const targetTherapyBoost = phys.oxygenTherapyActive ? 1 : 0;

  if (dt > 0) {
    refs.visualExpansion = THREE.MathUtils.damp(
      refs.visualExpansion,
      targetExpansion,
      9.5,
      dt,
    );
    refs.oxygenNormBlend = THREE.MathUtils.damp(
      refs.oxygenNormBlend,
      targetOxygenNorm,
      5.5,
      dt,
    );
    refs.visualSmoke = THREE.MathUtils.damp(
      refs.visualSmoke,
      targetSmoke,
      5.5,
      dt,
    );
    refs.visualBroncho = THREE.MathUtils.damp(
      refs.visualBroncho,
      targetBroncho,
      6.5,
      dt,
    );
    refs.therapyBoost = THREE.MathUtils.damp(
      refs.therapyBoost,
      targetTherapyBoost,
      6.5,
      dt,
    );
  } else {
    refs.visualExpansion = targetExpansion;
    refs.oxygenNormBlend = targetOxygenNorm;
    refs.visualSmoke = targetSmoke;
    refs.visualBroncho = targetBroncho;
    refs.therapyBoost = targetTherapyBoost;
  }

  const exp = refs.visualExpansion;
  const smokeNorm = refs.visualSmoke;
  const bronchoNorm = refs.visualBroncho;
  const therapyNorm = refs.therapyBoost;
  const pathologyNorm = clamp01(Math.max(smokeNorm * 0.78, bronchoNorm * 0.92));

  const isWholeRespiratorySelected =
    selectedAnatomyId === 'respiratory' || selectedAnatomyId === 'lungs';
  const isAlveoliSelected =
    selectedAnatomyId === 'alveoli' ||
    selectedAnatomyId === 'smoke_tar' ||
    selectedAnatomyId === 'asthma_bronchospasm' ||
    isWholeRespiratorySelected;
  const isCapillarySelected = selectedAnatomyId === 'pulmonary_capillary';
  const isGasExchangeSelected =
    selectedAnatomyId === 'gas_exchange' ||
    selectedAnatomyId === 'bronchodilator_o2';

  // Gentle microscopic floating sway of the entire alveolar unit
  refs.microRoot.position.y = Math.sin(refs.elapsed * 0.9) * 0.0028;
  refs.microRoot.rotation.y = -0.22 + Math.sin(refs.elapsed * 0.35) * 0.08;

  // =========================================================================
  // 1. ALVEOLAR SAC CLUSTER INFLATION & TERMINAL BRONCHIOLE CONSTRICTION
  // =========================================================================
  for (let i = 0; i < refs.alveoliSacs.length; i += 1) {
    const sac = refs.alveoliSacs[i];
    const localBreath = exp * sac.breathWeight;
    const microRipple =
      Math.sin(refs.elapsed * 2.2 + sac.phaseOffset) * 0.012;
    const inflateFactor = 1 + localBreath * 0.165 + microRipple;

    sac.mesh.scale.set(
      sac.baseScale.x * inflateFactor,
      sac.baseScale.y * inflateFactor,
      sac.baseScale.z * inflateFactor,
    );

    // Gently push outer sacs radially outward from cluster center as they inflate with air
    const radialPush = 1 + localBreath * 0.095;
    sac.mesh.position.set(
      sac.basePos.x * radialPush,
      sac.basePos.y * (1 + localBreath * 0.06),
      sac.basePos.z * radialPush,
    );
  }

  // Phase 29: Visibly constrict the terminal bronchiole duct under bronchoconstriction
  // and re-dilate cleanly during bronchodilator & O2 therapy
  const ductRadialScale =
    (1 - bronchoNorm * 0.44 + therapyNorm * 0.08) * (1 + exp * 0.04);
  refs.bronchioleMesh.scale.set(ductRadialScale, 1, ductRadialScale);
  for (let r = 0; r < refs.bronchioleRings.length; r += 1) {
    const ringRef = refs.bronchioleRings[r];
    const ringScale = ringRef.baseRadiusScale * ductRadialScale;
    ringRef.mesh.scale.set(ringScale, 1, ringScale);
  }

  // Alveoli & terminal bronchiole selection glow, smoke graying, and asthma inflammation
  _targetColor.copy(ALVEOLI_BASE_COLOR);
  _targetEmissive.copy(ALVEOLI_EMISSIVE_COLOR);

  // Under smokeExposure, slightly dim/gray the alveolar membrane toward smoky charcoal-slate
  if (smokeNorm > 0.005) {
    const smokeDim = clamp01(smokeNorm * 1.05);
    _targetColor.lerp(SMOKE_ALVEOLI_BASE_COLOR, smokeDim * 0.76);
    _targetEmissive.lerp(SMOKE_ALVEOLI_EMISSIVE_COLOR, smokeDim * 0.84);
  }
  if (therapyNorm > 0.01) {
    _targetEmissive.lerp(THERAPY_EMERALD_CYAN_COLOR, therapyNorm * 0.35);
  }
  if (isAlveoliSelected) {
    _targetColor.lerp(SELECTION_TINT_WHITE, 0.28);
    if (smokeNorm < 0.35) {
      _targetEmissive.lerp(SELECTION_GLOW_CYAN, 0.58);
    }
  }
  refs.alveoliOuterMat.color.copy(_targetColor);
  refs.alveoliOuterMat.emissive.copy(_targetEmissive);
  refs.alveoliOuterMat.emissiveIntensity =
    ((isAlveoliSelected ? 0.92 : 0.4) +
      exp * 0.28 +
      effectivePulse * 0.12 +
      therapyNorm * 0.25) *
    (1 - smokeNorm * 0.38);
  refs.alveoliOuterMat.userData.lodBaseOpacity =
    (isAlveoliSelected ? 0.56 : 0.46) + exp * 0.06 + smokeNorm * 0.12;

  refs.alveoliInnerCoreMat.color
    .copy(ALVEOLI_SHEEN_COLOR)
    .lerp(SMOKE_INNER_CORE_COLOR, smokeNorm * 0.72);
  refs.alveoliInnerCoreMat.emissiveIntensity =
    ((isAlveoliSelected ? 1.12 : 0.62) + exp * 0.35) * (1 - smokeNorm * 0.42);

  // Terminal bronchiole duct & smooth muscle rings color (amber-crimson during asthma, cyan-emerald on therapy)
  _targetColor.copy(BRONCHIOLE_BASE_COLOR);
  _targetEmissive.copy(BRONCHIOLE_EMISSIVE_COLOR);
  if (bronchoNorm > 0.005) {
    const inflame = clamp01(bronchoNorm * 1.06);
    _targetColor.lerp(ASTHMA_BRONCHIOLE_BASE_COLOR, inflame * 0.75);
    _targetEmissive.lerp(ASTHMA_BRONCHIOLE_EMISSIVE_COLOR, inflame * 0.9);
  }
  if (therapyNorm > 0.01) {
    _targetColor.lerp(SELECTION_TINT_WHITE, therapyNorm * 0.35);
    _targetEmissive.lerp(THERAPY_EMERALD_CYAN_COLOR, therapyNorm * 0.85);
  } else if (isAlveoliSelected && bronchoNorm < 0.25) {
    _targetEmissive.lerp(SELECTION_GLOW_CYAN, 0.75);
  }
  refs.bronchioleMat.color.copy(_targetColor);
  refs.bronchioleMat.emissive.copy(_targetEmissive);
  refs.bronchioleMat.emissiveIntensity =
    (isAlveoliSelected ? 1.05 : 0.52) +
    exp * 0.25 +
    bronchoNorm * 0.75 +
    therapyNorm * 0.65;

  refs.bronchioleRingMat.emissive.copy(_targetEmissive);
  refs.bronchioleRingMat.emissiveIntensity =
    0.88 + bronchoNorm * 0.85 + therapyNorm * 0.75;

  // =========================================================================
  // 2. WRAPPING PULMONARY CAPILLARY EXPANSION & HIGHLIGHT
  // =========================================================================
  // Capillary net stretches subtly with the inflating alveolar surface + systolic pulse
  const capStretch = 1 + exp * 0.075 + effectivePulse * 0.018;
  refs.capillaryGroup.scale.set(capStretch, 1 + exp * 0.045, capStretch);

  _targetEmissive.copy(CAPILLARY_EMISSIVE_COLOR);
  if (isCapillarySelected) {
    _targetEmissive.lerp(SELECTION_GLOW_CYAN, 0.72);
  }
  refs.capillaryWallMat.emissive.copy(_targetEmissive);
  refs.capillaryWallMat.emissiveIntensity =
    (isCapillarySelected ? 1.25 : 0.48) + effectivePulse * 0.36;
  refs.capillaryWallMat.userData.lodBaseOpacity = isCapillarySelected
    ? 0.52
    : 0.38;

  refs.capillaryRingMat.emissive.copy(
    isCapillarySelected ? SELECTION_GLOW_CYAN : CAPILLARY_RING_EMISSIVE,
  );
  refs.capillaryRingMat.emissiveIntensity =
    (isCapillarySelected ? 1.65 : 0.95) + effectivePulse * 0.45;

  // =========================================================================
  // 3. LIVE COLOR-SHIFTING ERYTHROCYTES (`setColorAt` purple-blue -> scarlet)
  // =========================================================================
  const bpmFactor = isArrest ? 0 : Math.max(0.22, phys.bpm / 72);
  // Smooth flow along capillary curve synced gently to bpm and pulse, stalling on arrest
  const curveSpeed = isArrest
    ? 0
    : (0.095 + effectivePulse * 0.14) * bpmFactor;
  const tumbleRate = isArrest
    ? 0.03
    : (0.45 + effectivePulse * 0.55) * Math.sqrt(bpmFactor);

  // Modulate final arterial redness by `physiologyEngine.oxygen`, smoke/asthma pathology, and oxygen therapy:
  // Under smoke/asthma, passing capillary RBCs remain noticeably more hypoxic/purplish;
  // under oxygen therapy, vibrant scarlet oxygenation (#ef4444) is rapidly restored along the capillary.
  const effectiveOxyNorm = clamp01(
    refs.oxygenNormBlend * (1 - pathologyNorm * 0.58) + therapyNorm * 0.35,
  );
  const oxyMod = clamp01(0.18 + 0.82 * effectiveOxyNorm);
  _arterialTargetColor
    .copy(HYPOXIC_ARTERIAL_RBC_COLOR)
    .lerp(OXYGENATED_RBC_COLOR, oxyMod);

  refs.rbcMat.emissive
    .copy(RBC_BASE_EMISSIVE)
    .lerp(RBC_OXY_EMISSIVE, effectiveOxyNorm);
  if (isCapillarySelected) {
    refs.rbcMat.emissive.lerp(SELECTION_GLOW_ROSE, 0.42);
  }
  refs.rbcMat.emissiveIntensity =
    (isCapillarySelected ? 0.96 : 0.52) +
    effectivePulse * 0.32 +
    therapyNorm * 0.22;

  // Oxygen therapy accelerates oxygenation earlier along the capillary curve, while pathology delays it
  const oxyStartT = 0.14 + pathologyNorm * 0.18 - therapyNorm * 0.05;
  const oxyEndT = 0.86 + pathologyNorm * 0.1 - therapyNorm * 0.12;

  for (let i = 0; i < refs.rbcData.length; i += 1) {
    const cell = refs.rbcData[i];

    cell.t = (cell.t + curveSpeed * cell.speedFactor * dt) % 1;
    if (cell.t < 0) cell.t += 1;

    cell.rotX += cell.velRotX * tumbleRate * dt;
    cell.rotY += cell.velRotY * tumbleRate * dt;
    cell.rotZ += cell.velRotZ * tumbleRate * dt;

    refs.capillaryCurve.getPointAt(cell.t, _curvePoint);
    refs.capillaryCurve.getTangentAt(cell.t, _curveTangent).normalize();

    // Small radial offset inside the capillary tube lumen
    const wobbleAngle = cell.polarAngle + refs.elapsed * 0.9;
    _radialOffset.set(
      Math.cos(wobbleAngle) * cell.radialR,
      Math.sin(wobbleAngle) * cell.radialR,
      Math.sin(wobbleAngle * 1.3) * cell.radialR * 0.5,
    );
    _dummy.position.copy(_curvePoint).add(_radialOffset);

    _lookQuat.setFromUnitVectors(_upAxis, _curveTangent);
    _tumbleEuler.set(cell.rotX, cell.rotY, cell.rotZ);
    _tumbleQuat.setFromEuler(_tumbleEuler);
    _dummy.quaternion.copy(_lookQuat).multiply(_tumbleQuat);

    const rbcScale = cell.scale * (isCapillarySelected ? 1.08 : 1.0);
    _dummy.scale.setScalar(rbcScale);
    _dummy.updateMatrix();
    refs.rbcInstancedMesh.setMatrixAt(i, _dummy.matrix);

    // Per-instance oxygenation gradient from venous inflow (t = 0, #6d28d9)
    // across the alveolar membrane to arterial outflow (t = 1, #ef4444)
    const oxygenationProgress = smoothstep(oxyStartT, oxyEndT, cell.t);
    _instanceRbcColor
      .copy(DEOXYGENATED_RBC_COLOR)
      .lerp(_arterialTargetColor, oxygenationProgress)
      .multiplyScalar(cell.shade);
    refs.rbcInstancedMesh.setColorAt(i, _instanceRbcColor);
  }

  refs.rbcInstancedMesh.instanceMatrix.needsUpdate = true;
  if (refs.rbcInstancedMesh.instanceColor) {
    refs.rbcInstancedMesh.instanceColor.needsUpdate = true;
  }

  // =========================================================================
  // 4. LIVE O₂ & CO₂ GAS DIFFUSION ACROSS ALVEOLAR-CAPILLARY MEMBRANE
  // =========================================================================
  const isInhaling = phys.breathStage === 'inhale';
  // Phase 29: Reduce cyan O2 diffusion particle flux under smoke/asthma pathology,
  // and boost bright cyan O2 diffusion flux during oxygen therapy
  const o2PathologyDamping = 1 - pathologyNorm * 0.62;
  const o2TherapyMultiplier = 1 + therapyNorm * 0.58;
  const o2Activity = isArrest
    ? 0.08
    : clamp01(
        (0.38 + exp * 0.62 + (isInhaling ? 0.22 : 0)) *
          o2PathologyDamping *
          o2TherapyMultiplier,
      );
  // CO2 diffusion peaks during exhale as alveolar sacs compress
  const co2Activity = isArrest
    ? 0.08
    : clamp01(0.38 + (1 - exp) * 0.62 + (!isInhaling ? 0.22 : 0));

  const gasHighlightBoost = isGasExchangeSelected ? 1.35 : 1.0;

  refs.o2Mat.emissive.copy(
    isGasExchangeSelected || therapyNorm > 0.35
      ? SELECTION_GLOW_CYAN
      : O2_EMISSIVE_COLOR,
  );
  refs.o2Mat.emissiveIntensity =
    (1.25 + o2Activity * 1.35 + therapyNorm * 0.65) * gasHighlightBoost;
  refs.o2Mat.userData.lodBaseOpacity = clamp01(
    (0.52 + o2Activity * 0.42 + therapyNorm * 0.12) *
      (isGasExchangeSelected ? 1.0 : 0.92),
  );

  const o2Rate = isArrest
    ? 0.04
    : (0.45 + o2Activity * 0.95) *
      (1 - pathologyNorm * 0.35 + therapyNorm * 0.42);
  const o2FluxScaleMod =
    (1 - pathologyNorm * 0.45) * (1 + therapyNorm * 0.34);

  for (let i = 0; i < refs.o2Data.length; i += 1) {
    const p = refs.o2Data[i];
    p.phase = (p.phase + p.speed * o2Rate * dt) % 1;

    // Outward diffusion path: from inside the expanding alveolus across the membrane into the capillary
    const sac = refs.alveoliSacs[p.alveolusIndex];
    const radialInflation = 1 + exp * sac.breathWeight * 0.095;
    _startPos.copy(p.alveolusPoint).multiplyScalar(radialInflation);
    _endPos.copy(p.capillaryPoint).multiplyScalar(capStretch);

    _dummy.position.copy(_startPos).lerp(_endPos, p.phase);
    // Subtle organic membrane-crossing arc
    const arc = Math.sin(p.phase * Math.PI) * 0.008;
    _dummy.position.x += Math.cos(refs.elapsed * 2.4 + p.swirlAngle) * arc;
    _dummy.position.y += Math.sin(refs.elapsed * 2.1 + p.swirlAngle) * arc;

    // Smooth fade-in at birth and fade-out upon binding to RBC hemoglobin
    const envelope = Math.sin(p.phase * Math.PI);
    const scale =
      p.baseScale *
      (0.45 + 0.75 * envelope) *
      (0.68 + 0.52 * o2Activity) *
      o2FluxScaleMod *
      (isGasExchangeSelected ? 1.22 : 1.0);
    _dummy.scale.setScalar(Math.max(0.01, scale));
    _dummy.updateMatrix();
    refs.o2InstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  refs.o2InstancedMesh.instanceMatrix.needsUpdate = true;

  // CO₂ Diffusion: from venous capillary half into alveolar lumen to be exhaled
  refs.co2Mat.emissive.copy(
    isGasExchangeSelected ? SELECTION_GLOW_AMBER : CO2_VIOLET_COLOR,
  );
  refs.co2Mat.emissiveIntensity =
    (1.35 + co2Activity * 1.1) * gasHighlightBoost;
  refs.co2Mat.userData.lodBaseOpacity = clamp01(
    (0.66 + co2Activity * 0.28) * (isGasExchangeSelected ? 1.0 : 0.9),
  );

  const co2Rate = isArrest ? 0.04 : 0.52 + co2Activity * 0.85;
  for (let i = 0; i < refs.co2Data.length; i += 1) {
    const p = refs.co2Data[i];
    p.phase = (p.phase + p.speed * co2Rate * dt) % 1;

    _startPos.copy(p.capillaryPoint).multiplyScalar(capStretch);
    _endPos.copy(p.alveolusPoint);

    _dummy.position.copy(_startPos).lerp(_endPos, p.phase);
    const arc = Math.sin(p.phase * Math.PI) * 0.008;
    _dummy.position.z += Math.sin(refs.elapsed * 2.2 + p.swirlAngle) * arc;
    _dummy.position.y += p.phase * 0.014 * (1 - exp * 0.5);

    const envelope = Math.sin(p.phase * Math.PI);
    const scale =
      p.baseScale *
      (0.45 + 0.75 * envelope) *
      (0.75 + 0.45 * co2Activity) *
      (isGasExchangeSelected ? 1.22 : 1.0);
    _dummy.scale.setScalar(Math.max(0.01, scale));
    _dummy.updateMatrix();
    refs.co2InstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  refs.co2InstancedMesh.instanceMatrix.needsUpdate = true;
}
