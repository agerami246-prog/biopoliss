import * as THREE from 'three';
import type { AnatomySex, GraphicsQuality } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';
import { SCRATCH_COLOR, SCRATCH_VEC3 } from '../memoryUtils';

interface CirculatoryMicroQualityPreset {
  rbcCount: number;
  rbcLatheSegments: number;
  rbcProfileSteps: number;
  tubularSegments: number;
  radialSegments: number;
  mediaRingCount: number;
  ringTubularSegments: number;
  endothelialNodeCount: number;
  plasmaSparkleCount: number;
  leukocyteCount: number;
  leukocyteDetail: number;
  stentRingCount: number;
  stentStrutCount: number;
  helixSegments: number;
  plateletCount: number;
  bleedDropletCount: number;
  fibrinStrandCount: number;
  fibrinTubularSegments: number;
}

const QUALITY_PRESETS: Record<GraphicsQuality, CirculatoryMicroQualityPreset> = {
  low: {
    rbcCount: 100,
    rbcLatheSegments: 16,
    rbcProfileSteps: 14,
    tubularSegments: 32,
    radialSegments: 18,
    mediaRingCount: 8,
    ringTubularSegments: 24,
    endothelialNodeCount: 44,
    plasmaSparkleCount: 48,
    leukocyteCount: 6,
    leukocyteDetail: 1,
    stentRingCount: 7,
    stentStrutCount: 6,
    helixSegments: 48,
    plateletCount: 44,
    bleedDropletCount: 18,
    fibrinStrandCount: 14,
    fibrinTubularSegments: 10,
  },
  medium: {
    rbcCount: 165,
    rbcLatheSegments: 24,
    rbcProfileSteps: 20,
    tubularSegments: 48,
    radialSegments: 28,
    mediaRingCount: 11,
    ringTubularSegments: 36,
    endothelialNodeCount: 78,
    plasmaSparkleCount: 90,
    leukocyteCount: 10,
    leukocyteDetail: 2,
    stentRingCount: 9,
    stentStrutCount: 8,
    helixSegments: 64,
    plateletCount: 76,
    bleedDropletCount: 32,
    fibrinStrandCount: 22,
    fibrinTubularSegments: 14,
  },
  high: {
    rbcCount: 220,
    rbcLatheSegments: 32,
    rbcProfileSteps: 24,
    tubularSegments: 64,
    radialSegments: 36,
    mediaRingCount: 14,
    ringTubularSegments: 48,
    endothelialNodeCount: 112,
    plasmaSparkleCount: 135,
    leukocyteCount: 14,
    leukocyteDetail: 2,
    stentRingCount: 11,
    stentStrutCount: 10,
    helixSegments: 84,
    plateletCount: 112,
    bleedDropletCount: 48,
    fibrinStrandCount: 30,
    fibrinTubularSegments: 18,
  },
};

const CHEST_FOCUS_POS = new THREE.Vector3(0, 1.25, 0.02);

// Organic S-curved arterial lumen dimensions tailored to Micro camera distance (~0.38 - 0.78)
const TUNNEL_RADIUS = 0.122;
const RBC_MAX_RADIAL = TUNNEL_RADIUS * 0.74;
const CURVE_SAMPLE_COUNT = 64;

// Pre-allocated colors for zero-GC oxygenation & selection interpolation
const OXYGENATED_RBC_COLOR = new THREE.Color('#ff2442');
const OXYGENATED_RBC_EMISSIVE = new THREE.Color('#dc2626');
const HYPOXIC_RBC_COLOR = new THREE.Color('#6d28d9');
const HYPOXIC_RBC_EMISSIVE = new THREE.Color('#581c87');

// Deep translucent crimson-ruby inner intima & muscular media palette
const INTIMA_OXY_COLOR = new THREE.Color('#991b1b');
const INTIMA_OXY_EMISSIVE = new THREE.Color('#7f1d1d');
const INTIMA_HYPOXIC_COLOR = new THREE.Color('#5b21b6');
const INTIMA_HYPOXIC_EMISSIVE = new THREE.Color('#3b0764');

const MEDIA_RING_OXY_COLOR = new THREE.Color('#e11d48');
const MEDIA_RING_OXY_EMISSIVE = new THREE.Color('#991b1b');
const MEDIA_RING_HYPOXIC_COLOR = new THREE.Color('#8b5cf6');
const MEDIA_RING_HYPOXIC_EMISSIVE = new THREE.Color('#4c1d95');

const ENDOTHELIAL_OXY_COLOR = new THREE.Color('#fda4af');
const ENDOTHELIAL_OXY_EMISSIVE = new THREE.Color('#f43f5e');
const ENDOTHELIAL_HYPOXIC_COLOR = new THREE.Color('#c4b5fd');
const ENDOTHELIAL_HYPOXIC_EMISSIVE = new THREE.Color('#7c3aed');

const HIGHLIGHT_EMISSIVE = new THREE.Color('#38bdf8');
const RBC_HIGHLIGHT_EMISSIVE = new THREE.Color('#fda4af');

// Plasma golden-cyan & leukocyte pale-cyan palette
const PLASMA_GOLD_COLOR = new THREE.Color('#fde68a');
const PLASMA_CYAN_COLOR = new THREE.Color('#67e8f9');
const LEUKOCYTE_BASE_COLOR = new THREE.Color('#e0f2fe');
const LEUKOCYTE_EMISSIVE_COLOR = new THREE.Color('#38bdf8');
const LEUKOCYTE_HIGHLIGHT_EMISSIVE = new THREE.Color('#7dd3fc');

// Phase 26: Vascular pathology & stent intervention colors
const PLAQUE_BASE_COLOR = new THREE.Color('#eab308');
const PLAQUE_BASE_EMISSIVE = new THREE.Color('#f59e0b');
const PLAQUE_HIGHLIGHT_EMISSIVE = new THREE.Color('#fde047');

const THROMBUS_CORE_COLOR = new THREE.Color('#7f1d1d');
const THROMBUS_FIBRIN_COLOR = new THREE.Color('#4c1d95');
const THROMBUS_BASE_EMISSIVE = new THREE.Color('#4c1d95');
const THROMBUS_HIGHLIGHT_EMISSIVE = new THREE.Color('#f43f5e');

const STENT_BASE_COLOR = new THREE.Color('#e2e8f0');
const STENT_BASE_EMISSIVE = new THREE.Color('#38bdf8');
const STENT_HIGHLIGHT_EMISSIVE = new THREE.Color('#7dd3fc');

// Phase 40: Live metabolic blood-state palette (zero-GC pre-allocated colors)
const VISCOUS_DEEP_RBC_COLOR = new THREE.Color('#7f0a1e');
const VISCOUS_DEEP_RBC_EMISSIVE = new THREE.Color('#5c0a18');
const VISCOUS_DEEP_INTIMA_COLOR = new THREE.Color('#580d17');
const HYPERGLYCEMIA_GOLD_COLOR = new THREE.Color('#fbbf24');
const HYPERGLYCEMIA_SHEEN_COLOR = new THREE.Color('#fcd34d');
const INTIMA_BASE_SHEEN_COLOR = new THREE.Color('#fda4af');
const PLASMA_BASE_COLOR = new THREE.Color('#ffffff');
const PLASMA_BASE_EMISSIVE = new THREE.Color('#fde68a');
const DETOX_HAZE_PLASMA_TINT = new THREE.Color('#c892b5');
const DETOX_HAZE_PLASMA_EMISSIVE = new THREE.Color('#9d4e8a');
const DETOX_HAZE_WALL_COLOR = new THREE.Color('#6b3b57');

// Phase 44: Vessel Tear, Platelet Aggregation & Fibrin Mesh palette (zero-GC)
const TEAR_CURVE_U = 0.63;
const TEAR_CRIMSON_COLOR = new THREE.Color('#dc2626');
const TEAR_ORANGE_EMISSIVE = new THREE.Color('#f97316');
const TEAR_SEALED_EMISSIVE = new THREE.Color('#9a3412');
const BLEED_DROPLET_COLOR = new THREE.Color('#ef4444');
const BLEED_DROPLET_EMISSIVE = new THREE.Color('#dc2626');
const PLATELET_VIOLET_COLOR = new THREE.Color('#c084fc');
const PLATELET_GOLD_COLOR = new THREE.Color('#fde047');
const PLATELET_BASE_COLOR = new THREE.Color('#f5f3ff');
const PLATELET_EMISSIVE_IDLE = new THREE.Color('#c084fc');
const PLATELET_EMISSIVE_ACTIVE = new THREE.Color('#fde047');
const PLATELET_HIGHLIGHT_EMISSIVE = new THREE.Color('#fef08a');
const FIBRIN_BASE_COLOR = new THREE.Color('#ffffff');
const FIBRIN_GOLD_EMISSIVE = new THREE.Color('#fef08a');
const FIBRIN_HIGHLIGHT_EMISSIVE = new THREE.Color('#ffffff');

// Module-level scratch math helpers for 60 FPS zero-GC render loop
const _dummy = new THREE.Object3D();
const _curveTangent = new THREE.Vector3();
const _curveNormal = new THREE.Vector3();
const _curveBinormal = new THREE.Vector3();
const _radialDir = new THREE.Vector3();
const _alignQuat = new THREE.Quaternion();
const _rotMat = new THREE.Matrix4();
const _localHitPoint = new THREE.Vector3();
const _invMatrix = new THREE.Matrix4();
const _upAxis = new THREE.Vector3(0, 1, 0);
const _zAxis = new THREE.Vector3(0, 0, 1);
const _plateletStreamPos = new THREE.Vector3();
const _plateletClumpPos = new THREE.Vector3();

interface VesselCurveLUT {
  positions: THREE.Vector3[];
  tangents: THREE.Vector3[];
  normals: THREE.Vector3[];
  binormals: THREE.Vector3[];
  segments: number;
}

interface ErythrocyteInstanceData {
  /** Normalized curve position u in [0, 1] */
  u: number;
  /** Radial distance from vessel centerline */
  radialR: number;
  /** Normalized radius in [0, 1] for Poiseuille laminar profile */
  radialNorm: number;
  /** Azimuthal angle around local Frenet normal/binormal frame */
  polarAngle: number;
  /** Poiseuille laminar flow speed multiplier (faster near center, slower near wall) */
  speedFactor: number;
  /** Base scale variation */
  scale: number;
  /** Tumble Euler angles */
  rotX: number;
  rotY: number;
  rotZ: number;
  /** Shear-induced tumble angular velocities */
  velRotX: number;
  velRotY: number;
  velRotZ: number;
  /** Individual oscillation phase for fluid wobble */
  wobblePhase: number;
}

interface PlasmaSparkleData {
  u: number;
  radialR: number;
  polarAngle: number;
  speedFactor: number;
  scale: number;
  phase: number;
}

interface LeukocyteData {
  u: number;
  polarAngle: number;
  speedFactor: number;
  scale: number;
  rollAngle: number;
  driftPhase: number;
}

interface EndothelialNodeData {
  u: number;
  polarAngle: number;
  scaleX: number;
  scaleY: number;
  scaleZ: number;
  phase: number;
}

interface PlateletInstanceData {
  u: number;
  radialR: number;
  polarAngle: number;
  speedFactor: number;
  scale: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  phase: number;
  /** Pre-assigned clumping slot in vesselTearAnchor local coords */
  clumpX: number;
  clumpY: number;
  clumpZ: number;
  /** Recruitment order threshold in [0, 1] */
  recruitRank: number;
  /** Live smooth adhesion blend in [0, 1] (0 = bloodstream, 1 = clumped on tear) */
  adhesion: number;
}

interface BleedDropletData {
  /** Progress along outward spray trajectory in [0, 1] */
  life: number;
  speed: number;
  originX: number;
  originZ: number;
  spreadX: number;
  spreadZ: number;
  maxReach: number;
  scale: number;
}

interface CirculatoryMicroRefs {
  elapsed: number;
  pulseWavePhase: number;
  oxygenBlend: number;
  plaqueBlend: number;
  clotBlend: number;
  stentBlend: number;
  viscosityBlend: number;
  glucoseBlend: number;
  detoxBlend: number;
  tearBlend: number;
  coagBlend: number;
  curveLUT: VesselCurveLUT;
  vesselRoot: THREE.Group;
  tunnelGroup: THREE.Group;
  innerIntimaMesh: THREE.Mesh;
  innerIntimaMat: THREE.MeshPhysicalMaterial;
  outerSheathMat: THREE.MeshPhysicalMaterial;
  mediaRingMat: THREE.MeshPhysicalMaterial;
  mediaRings: THREE.Mesh[];
  mediaRingU: number[];
  endothelialHelixMat: THREE.MeshStandardMaterial;
  endothelialNodesMesh: THREE.InstancedMesh;
  endothelialNodesMat: THREE.MeshStandardMaterial;
  endothelialNodesData: EndothelialNodeData[];
  rbcInstancedMesh: THREE.InstancedMesh;
  rbcMat: THREE.MeshPhysicalMaterial;
  rbcData: ErythrocyteInstanceData[];
  plasmaSparklesMesh: THREE.InstancedMesh;
  plasmaSparklesMat: THREE.MeshStandardMaterial;
  plasmaData: PlasmaSparkleData[];
  leukocytesMesh: THREE.InstancedMesh;
  leukocyteMat: THREE.MeshPhysicalMaterial;
  leukocyteData: LeukocyteData[];
  // Phase 26: Vascular Pathology & Stent Intervention Refs
  plaqueAnchor: THREE.Group;
  plaqueUpperBank: THREE.Group;
  plaqueLowerBank: THREE.Group;
  plaqueCoreMat: THREE.MeshPhysicalMaterial;
  plaqueCapMat: THREE.MeshPhysicalMaterial;
  thrombusAnchor: THREE.Group;
  thrombusGroup: THREE.Group;
  thrombusCoreMat: THREE.MeshPhysicalMaterial;
  thrombusFibrinMat: THREE.MeshStandardMaterial;
  stentAnchor: THREE.Group;
  stentLatticeMat: THREE.MeshStandardMaterial;
  stentRingMat: THREE.MeshPhysicalMaterial;
  stentHitProxyMat: THREE.MeshBasicMaterial;
  // Phase 44: Vessel Wall Tear, Platelet Swarm & Fibrin Mesh Hemostasis Refs
  tearAnchorPos: THREE.Vector3;
  tearTangent: THREE.Vector3;
  tearOutward: THREE.Vector3;
  tearLateral: THREE.Vector3;
  vesselTearAnchor: THREE.Group;
  tearBreachGroup: THREE.Group;
  tearCoreMat: THREE.MeshPhysicalMaterial;
  tearRimMat: THREE.MeshStandardMaterial;
  bleedDropletsMesh: THREE.InstancedMesh;
  bleedDropletsMat: THREE.MeshPhysicalMaterial;
  bleedDropletsData: BleedDropletData[];
  plateletsMesh: THREE.InstancedMesh;
  plateletsMat: THREE.MeshPhysicalMaterial;
  plateletsData: PlateletInstanceData[];
  fibrinMeshGroup: THREE.Group;
  fibrinStrands: THREE.Mesh[];
  fibrinMat: THREE.MeshPhysicalMaterial;
  fibrinHitProxyMat: THREE.MeshBasicMaterial;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Builds the gentle organic S-curved arterial centerline and pre-samples its Frenet LUT
 * so every per-frame animation runs with O(1) lookups and zero allocations.
 */
function createOrganicVesselCurve(): {
  curve: THREE.CatmullRomCurve3;
  lut: VesselCurveLUT;
} {
  const controlPoints = [
    new THREE.Vector3(-0.32, -0.054, 0.036),
    new THREE.Vector3(-0.165, -0.032, 0.022),
    new THREE.Vector3(0.0, 0.0, 0.0),
    new THREE.Vector3(0.165, 0.032, -0.022),
    new THREE.Vector3(0.32, 0.054, -0.036),
  ];

  const curve = new THREE.CatmullRomCurve3(controlPoints, false, 'catmullrom', 0.5);
  const frames = curve.computeFrenetFrames(CURVE_SAMPLE_COUNT, false);
  const positions: THREE.Vector3[] = [];

  for (let i = 0; i <= CURVE_SAMPLE_COUNT; i += 1) {
    positions.push(curve.getPointAt(i / CURVE_SAMPLE_COUNT));
  }

  return {
    curve,
    lut: {
      positions,
      tangents: frames.tangents,
      normals: frames.normals,
      binormals: frames.binormals,
      segments: CURVE_SAMPLE_COUNT,
    },
  };
}

/**
 * Zero-allocation interpolated Frenet frame sampler on the S-curved vessel LUT.
 */
function sampleVesselFrame(
  lut: VesselCurveLUT,
  u: number,
  outPos: THREE.Vector3,
  outTangent: THREE.Vector3,
  outNormal: THREE.Vector3,
  outBinormal: THREE.Vector3,
): void {
  const clamped = clamp01(u);
  const scaled = clamped * lut.segments;
  const idx0 = Math.min(lut.segments - 1, Math.floor(scaled));
  const idx1 = idx0 + 1;
  const frac = scaled - idx0;

  outPos.lerpVectors(lut.positions[idx0], lut.positions[idx1], frac);
  outTangent
    .lerpVectors(lut.tangents[idx0], lut.tangents[idx1], frac)
    .normalize();
  outNormal
    .lerpVectors(lut.normals[idx0], lut.normals[idx1], frac)
    .normalize();
  outBinormal
    .lerpVectors(lut.binormals[idx0], lut.binormals[idx1], frac)
    .normalize();
}

/**
 * Procedurally generates a soft organic endothelial cell lining texture on an offscreen canvas.
 * Zero external assets; automatically disposed via `disposeObject3D()`.
 */
function createEndothelialCanvasTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Deep crimson base
  ctx.fillStyle = '#450a0a';
  ctx.fillRect(0, 0, size, size);

  // Subtle longitudinal fibrous striations along flow direction
  for (let y = 0; y < size; y += 6) {
    const alpha = 0.06 + (Math.sin(y * 0.25) * 0.5 + 0.5) * 0.08;
    ctx.fillStyle = `rgba(244, 63, 94, ${alpha.toFixed(3)})`;
    ctx.fillRect(0, y, size, 2);
  }

  // Elongated cobblestone endothelial cells aligned with arterial blood flow
  const cols = 6;
  const rows = 10;
  const cellW = size / cols;
  const cellH = size / rows;

  for (let row = 0; row < rows; row += 1) {
    const offsetX = (row % 2) * (cellW * 0.5);
    for (let col = -1; col <= cols; col += 1) {
      const cx = col * cellW + offsetX + cellW * 0.5;
      const cy = row * cellH + cellH * 0.5;
      const rx = cellW * 0.44;
      const ry = cellH * 0.42;

      const grad = ctx.createRadialGradient(cx, cy, ry * 0.12, cx, cy, rx);
      grad.addColorStop(0, 'rgba(254, 205, 211, 0.36)');
      grad.addColorStop(0.55, 'rgba(185, 28, 28, 0.22)');
      grad.addColorStop(1, 'rgba(251, 113, 133, 0.55)');

      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.strokeStyle = 'rgba(253, 164, 175, 0.42)';
      ctx.lineWidth = 1.25;
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 2);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Applies subtle organic vascular corrugation along a curved TubeGeometry
 * so the arterial wall looks biological rather than a uniform mathematical tube.
 */
function applyOrganicTubeRipples(
  tubeGeo: THREE.TubeGeometry,
  lut: VesselCurveLUT,
  amplitude: number,
): void {
  const posAttr = tubeGeo.attributes.position as THREE.BufferAttribute;
  const uvAttr = tubeGeo.attributes.uv as THREE.BufferAttribute;
  const center = new THREE.Vector3();
  const radial = new THREE.Vector3();
  const tDummy = new THREE.Vector3();
  const nDummy = new THREE.Vector3();
  const bDummy = new THREE.Vector3();

  for (let i = 0; i < posAttr.count; i += 1) {
    const u = uvAttr.getX(i);
    const v = uvAttr.getY(i);
    sampleVesselFrame(lut, u, center, tDummy, nDummy, bDummy);

    radial.set(
      posAttr.getX(i) - center.x,
      posAttr.getY(i) - center.y,
      posAttr.getZ(i) - center.z,
    );

    const theta = v * Math.PI * 2;
    const ripple =
      1 +
      amplitude * Math.sin(u * Math.PI * 14) +
      amplitude * 0.55 * Math.cos(theta * 5 + u * Math.PI * 6);
    radial.multiplyScalar(ripple);

    posAttr.setXYZ(
      i,
      center.x + radial.x,
      center.y + radial.y,
      center.z + radial.z,
    );
  }

  posAttr.needsUpdate = true;
  tubeGeo.computeVertexNormals();
}

/**
 * Builds an authentic procedural biconcave erythrocyte (Red Blood Cell) geometry
 * using `THREE.LatheGeometry` and the physiological Evans-Fung Cassini profile
 * (pinched central dimple on both faces + plump rounded rim).
 */
function createBiconcaveErythrocyteGeometry(
  radius: number,
  profileSteps: number,
  latheSegments: number,
): THREE.LatheGeometry {
  const points: THREE.Vector2[] = [];

  // Evans & Fung physiological biconcave shape coefficients (pronounced central pinch)
  const c0 = 0.19;
  const c1 = 2.08;
  const c2 = -1.18;

  for (let i = 0; i <= profileSteps; i += 1) {
    const v = i / profileSteps;
    const theta = (v - 0.5) * Math.PI;
    const u = Math.max(0, Math.cos(theta));
    const signY = Math.sin(theta) >= 0 ? 1 : -1;

    const u2 = u * u;
    const u4 = u2 * u2;
    const halfThickness =
      0.5 * radius * Math.abs(Math.sin(theta)) * (c0 + c1 * u2 + c2 * u4);

    points.push(new THREE.Vector2(u * radius, signY * halfThickness));
  }

  const geo = new THREE.LatheGeometry(points, latheSegments);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a subtly ruffled organic leukocyte (white blood cell) geometry
 * with microvilli-like membrane undulations.
 */
function createLeukocyteGeometry(
  radius: number,
  detail: number,
): THREE.IcosahedronGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, detail);
  const posAttr = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();

  for (let i = 0; i < posAttr.count; i += 1) {
    v.fromBufferAttribute(posAttr, i);
    const dirLen = v.length() || 1;
    const nx = v.x / dirLen;
    const ny = v.y / dirLen;
    const nz = v.z / dirLen;
    const bump =
      1 +
      0.11 * Math.sin(nx * 9.5 + ny * 7.2) * Math.cos(nz * 8.4 - ny * 6.1) +
      0.06 * Math.cos(nx * 14.0 - nz * 11.5);
    v.multiplyScalar(bump);
    posAttr.setXYZ(i, v.x, v.y, v.z);
  }

  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a small disc-shaped biological platelet (thrombocyte) fragment geometry
 * with gently ruffled activation margins.
 */
function createPlateletDiscGeometry(radius: number): THREE.IcosahedronGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, 1);
  const posAttr = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();

  for (let i = 0; i < posAttr.count; i += 1) {
    v.fromBufferAttribute(posAttr, i);
    const angle = Math.atan2(v.z, v.x);
    const edgeRipple = 1 + 0.16 * Math.sin(angle * 3.0) + 0.09 * Math.cos(angle * 5.0);
    v.x *= edgeRipple;
    v.z *= edgeRipple;
    v.y *= 0.36; // Discoid platelet profile
    posAttr.setXYZ(i, v.x, v.y, v.z);
  }

  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Helper to stamp anatomyId and systemId on all meshes inside a composite group.
 */
function stampGroupAnatomyId(
  group: THREE.Group,
  anatomyId: string,
  renderOrder: number,
): void {
  group.userData = {
    anatomyId,
    systemId: 'circulatory',
  };
  group.traverse((child) => {
    child.userData = {
      ...child.userData,
      anatomyId,
      systemId: 'circulatory',
    };
    if (child instanceof THREE.Mesh) {
      child.renderOrder = renderOrder;
    }
  });
}

/**
 * Builds a Frenet-aligned matrix (X = tangent, Y = normal, Z = binormal) at a curve point
 * so pathology structures (plaque, thrombus) seat organically inside the S-curved vessel.
 */
function alignObjectToVesselFrame(
  obj: THREE.Object3D,
  lut: VesselCurveLUT,
  u: number,
): void {
  const pos = new THREE.Vector3();
  const tangent = new THREE.Vector3();
  const normal = new THREE.Vector3();
  const binormal = new THREE.Vector3();
  sampleVesselFrame(lut, u, pos, tangent, normal, binormal);

  const basis = new THREE.Matrix4().makeBasis(tangent, normal, binormal);
  obj.position.copy(pos);
  obj.quaternion.setFromRotationMatrix(basis);
}

/**
 * Phase 38.5 Organic Curved Arterial Tunnel (Circulatory Micro):
 * 1. Gentle S-curved CatmullRomCurve3 + TubeGeometry inner intima wall (BackSide, crimson-ruby)
 *    with procedural cobblestone endothelial shimmer texture & outer muscular media rings/ribs.
 * 2. Bioluminescent endothelial lining bands & glowing inner-wall shimmer nodes.
 * 3. True biconcave erythrocytes (`rbc`) via InstancedMesh in Poiseuille laminar flow along the curve.
 * 4. Golden-cyan plasma micro-sparkles (`InstancedMesh`) & pale-cyan rolling leukocytes (`wbc`).
 * 5. Full Phase 25–26 pathology couplings (SpO2 hypoxia shift, atherosclerotic plaque narrowing,
 *    thrombus clot obstruction, and curved expandable coronary stent).
 */
export function buildCirculatoryMicro(
  quality: GraphicsQuality,
  sex: AnatomySex,
): THREE.Group {
  const preset = QUALITY_PRESETS[quality];

  const rootGroup = new THREE.Group();
  rootGroup.name = `CirculatoryMicro_${sex}`;
  rootGroup.position.copy(CHEST_FOCUS_POS);

  // Subtle 3D diagonal presentation so the Micro camera gazes gracefully into the S-curved lumen
  const vesselRoot = new THREE.Group();
  vesselRoot.name = 'OrganicBloodVesselRoot';
  vesselRoot.rotation.set(0.14, -0.32, 0.05);
  rootGroup.add(vesselRoot);

  const { curve: vesselCurve, lut: curveLUT } = createOrganicVesselCurve();

  // =========================================================================
  // 1. CURVED ORGANIC ARTERIAL TUNNEL (userData.anatomyId = 'aorta_arteries')
  // =========================================================================
  const tunnelGroup = new THREE.Group();
  tunnelGroup.name = 'OrganicArterialTunnel';
  tunnelGroup.userData = {
    anatomyId: 'aorta_arteries',
    systemId: 'circulatory',
  };
  vesselRoot.add(tunnelGroup);

  const endothelialTex = createEndothelialCanvasTexture();

  // 1A. Inner Intima Wall (BackSide crimson-ruby translucent curved tube with organic corrugation)
  const innerIntimaGeo = new THREE.TubeGeometry(
    vesselCurve,
    preset.tubularSegments,
    TUNNEL_RADIUS,
    preset.radialSegments,
    false,
  );
  applyOrganicTubeRipples(innerIntimaGeo, curveLUT, 0.024);

  const innerIntimaMat = new THREE.MeshPhysicalMaterial({
    color: INTIMA_OXY_COLOR.clone(),
    emissive: INTIMA_OXY_EMISSIVE.clone(),
    emissiveMap: endothelialTex ?? undefined,
    emissiveIntensity: 0.92,
    bumpMap: endothelialTex ?? undefined,
    bumpScale: 0.0045,
    roughness: 0.28,
    metalness: 0.05,
    clearcoat: 0.88,
    clearcoatRoughness: 0.2,
    sheen: 0.65,
    sheenColor: new THREE.Color('#fda4af'),
    side: THREE.BackSide,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  innerIntimaMat.userData = { lodBaseOpacity: 0.78 };

  const innerIntimaMesh = new THREE.Mesh(innerIntimaGeo, innerIntimaMat);
  innerIntimaMesh.name = 'ArterialInnerIntimaWall';
  innerIntimaMesh.userData = { anatomyId: 'aorta_arteries' };
  innerIntimaMesh.renderOrder = 1;
  tunnelGroup.add(innerIntimaMesh);

  // 1B. Translucent Outer Tunica Adventitia / Media Glassy Sheath
  const outerSheathGeo = new THREE.TubeGeometry(
    vesselCurve,
    preset.tubularSegments,
    TUNNEL_RADIUS * 1.11,
    preset.radialSegments,
    false,
  );
  applyOrganicTubeRipples(outerSheathGeo, curveLUT, 0.018);

  const outerSheathMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#991b1b'),
    emissive: new THREE.Color('#7f1d1d'),
    emissiveIntensity: 0.42,
    roughness: 0.24,
    metalness: 0.06,
    clearcoat: 0.92,
    clearcoatRoughness: 0.14,
    side: THREE.FrontSide,
    transparent: true,
    opacity: 0.19,
    depthWrite: false,
  });
  outerSheathMat.userData = { lodBaseOpacity: 0.19 };

  const outerSheathMesh = new THREE.Mesh(outerSheathGeo, outerSheathMat);
  outerSheathMesh.name = 'ArterialOuterMediaSheath';
  outerSheathMesh.userData = { anatomyId: 'aorta_arteries' };
  outerSheathMesh.renderOrder = 7;

  // Smart front-window raycast pass-through on outer sheath so clicking internal RBCs,
  // leukocytes, plaque, thrombus, or stent selects them first, while clicking vessel walls selects 'aorta_arteries'
  const defaultMeshRaycast = THREE.Mesh.prototype.raycast;
  outerSheathMesh.raycast = function (
    raycaster: THREE.Raycaster,
    intersects: THREE.Intersection[],
  ) {
    const tempHits: THREE.Intersection[] = [];
    defaultMeshRaycast.call(this, raycaster, tempHits);
    if (tempHits.length === 0) return;

    _invMatrix.copy(this.matrixWorld).invert();
    for (let i = 0; i < tempHits.length; i += 1) {
      const hit = tempHits[i];
      _localHitPoint.copy(hit.point).applyMatrix4(_invMatrix);
      const isOuterRim =
        Math.abs(_localHitPoint.y) >= TUNNEL_RADIUS * 0.78 &&
        Math.abs(_localHitPoint.x) > 0.15;
      if (isOuterRim) {
        intersects.push(hit);
      }
    }
  };
  tunnelGroup.add(outerSheathMesh);

  // 1C. Outer Smooth-Muscle Media Rings / Ribs aligned along the S-curve (pulse with BPM wave)
  const mediaRingGeo = new THREE.TorusGeometry(
    TUNNEL_RADIUS * 1.075,
    0.0052,
    10,
    preset.ringTubularSegments,
  );
  const mediaRingMat = new THREE.MeshPhysicalMaterial({
    color: MEDIA_RING_OXY_COLOR.clone(),
    emissive: MEDIA_RING_OXY_EMISSIVE.clone(),
    emissiveIntensity: 0.85,
    roughness: 0.34,
    metalness: 0.08,
    clearcoat: 0.65,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
  });
  mediaRingMat.userData = { lodBaseOpacity: 0.44 };

  const mediaRings: THREE.Mesh[] = [];
  const mediaRingU: number[] = [];
  const tmpPos = new THREE.Vector3();
  const tmpTan = new THREE.Vector3();
  const tmpNorm = new THREE.Vector3();
  const tmpBin = new THREE.Vector3();

  for (let r = 0; r < preset.mediaRingCount; r += 1) {
    const u =
      preset.mediaRingCount > 1
        ? 0.05 + (r / (preset.mediaRingCount - 1)) * 0.9
        : 0.5;
    sampleVesselFrame(curveLUT, u, tmpPos, tmpTan, tmpNorm, tmpBin);

    const ringMesh = new THREE.Mesh(mediaRingGeo, mediaRingMat);
    ringMesh.position.copy(tmpPos);
    // Torus lies in XY plane with normal along +Z; align +Z to local curve tangent
    ringMesh.quaternion.setFromUnitVectors(_zAxis, tmpTan);
    ringMesh.userData = { anatomyId: 'aorta_arteries', isDynamic: true };
    ringMesh.renderOrder = 3;
    tunnelGroup.add(ringMesh);
    mediaRings.push(ringMesh);
    mediaRingU.push(u);
  }

  // =========================================================================
  // 2. ENDOTHELIAL CELL SHIMMER BANDS & INNER-WALL NODES
  // =========================================================================
  const endothelialHelixMat = new THREE.MeshStandardMaterial({
    color: ENDOTHELIAL_OXY_COLOR.clone(),
    emissive: ENDOTHELIAL_OXY_EMISSIVE.clone(),
    emissiveIntensity: 1.05,
    roughness: 0.24,
    metalness: 0.1,
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });
  endothelialHelixMat.userData = { lodBaseOpacity: 0.52 };

  // Two counter-spiraling luminous endothelial lining filaments hugging the inner intima wall
  for (let strand = 0; strand < 2; strand += 1) {
    const strandPoints: THREE.Vector3[] = [];
    const turns = 2.4;
    const phaseOffset = strand * Math.PI;
    const steps = 42;
    for (let s = 0; s <= steps; s += 1) {
      const u = 0.02 + (s / steps) * 0.96;
      sampleVesselFrame(curveLUT, u, tmpPos, tmpTan, tmpNorm, tmpBin);
      const angle = u * Math.PI * 2 * turns + phaseOffset;
      const r = TUNNEL_RADIUS * 0.965;
      const pt = tmpPos
        .clone()
        .addScaledVector(tmpNorm, Math.cos(angle) * r)
        .addScaledVector(tmpBin, Math.sin(angle) * r);
      strandPoints.push(pt);
    }
    const helixCurve = new THREE.CatmullRomCurve3(strandPoints);
    const helixGeo = new THREE.TubeGeometry(
      helixCurve,
      preset.helixSegments,
      0.0022,
      6,
      false,
    );
    const helixMesh = new THREE.Mesh(helixGeo, endothelialHelixMat);
    helixMesh.name = `EndothelialShimmerBand_${strand}`;
    helixMesh.userData = { anatomyId: 'aorta_arteries' };
    helixMesh.renderOrder = 2;
    tunnelGroup.add(helixMesh);
  }

  // Glowing endothelial cell lining nodes hugging the inner intima wall
  const endothelialNodeGeo = new THREE.SphereGeometry(0.0052, 8, 6);
  const endothelialNodesMat = new THREE.MeshStandardMaterial({
    color: ENDOTHELIAL_OXY_COLOR.clone(),
    emissive: ENDOTHELIAL_OXY_EMISSIVE.clone(),
    emissiveIntensity: 1.18,
    roughness: 0.25,
    metalness: 0.08,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
  });
  endothelialNodesMat.userData = { lodBaseOpacity: 0.58 };

  const endothelialNodesMesh = new THREE.InstancedMesh(
    endothelialNodeGeo,
    endothelialNodesMat,
    preset.endothelialNodeCount,
  );
  endothelialNodesMesh.name = 'EndothelialShimmerNodes';
  endothelialNodesMesh.userData = {
    anatomyId: 'aorta_arteries',
    systemId: 'circulatory',
    isDynamic: true,
  };
  endothelialNodesMesh.frustumCulled = false;
  endothelialNodesMesh.renderOrder = 2;

  const endothelialNodesData: EndothelialNodeData[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const nodeTint = new THREE.Color();

  for (let i = 0; i < preset.endothelialNodeCount; i += 1) {
    const u = 0.04 + ((i + 0.5) / preset.endothelialNodeCount) * 0.92;
    const polarAngle = i * goldenAngle * 2.1;
    const scaleX = 1.65 + ((i * 29) % 100) / 140; // Elongated along blood flow
    const scaleY = 0.26; // Flattened against endothelial wall
    const scaleZ = 0.92 + ((i * 41) % 100) / 220;
    const phase = u * Math.PI * 6 + ((i * 19) % 100) * 0.03;

    endothelialNodesData.push({ u, polarAngle, scaleX, scaleY, scaleZ, phase });

    sampleVesselFrame(curveLUT, u, tmpPos, tmpTan, tmpNorm, tmpBin);
    const cosA = Math.cos(polarAngle);
    const sinA = Math.sin(polarAngle);
    _radialDir
      .copy(tmpNorm)
      .multiplyScalar(cosA)
      .addScaledVector(tmpBin, sinA)
      .normalize();

    const wallR = TUNNEL_RADIUS * 0.955;
    _dummy.position.copy(tmpPos).addScaledVector(_radialDir, wallR);
    // Align node local +Y inward/outward along radial vector and +X along flow tangent
    _alignQuat.setFromUnitVectors(_upAxis, _radialDir);
    _dummy.quaternion.copy(_alignQuat);
    _dummy.scale.set(scaleX, scaleY, scaleZ);
    _dummy.updateMatrix();
    endothelialNodesMesh.setMatrixAt(i, _dummy.matrix);

    const shade = 0.78 + (((i * 53) % 100) / 100) * 0.38;
    nodeTint.setRGB(shade, shade * 0.92, shade * 0.95);
    endothelialNodesMesh.setColorAt(i, nodeTint);
  }
  endothelialNodesMesh.instanceMatrix.needsUpdate = true;
  if (endothelialNodesMesh.instanceColor) {
    endothelialNodesMesh.instanceColor.needsUpdate = true;
  }
  tunnelGroup.add(endothelialNodesMesh);

  // =========================================================================
  // 3. PHASE 26: ATHEROSCLEROTIC PLAQUE (userData.anatomyId = 'plaque')
  // Anchored to the exact Frenet frame at u = 0.5 inside the curved vessel
  // =========================================================================
  const plaqueAnchor = new THREE.Group();
  plaqueAnchor.name = 'AtheroscleroticPlaqueAnchor';
  alignObjectToVesselFrame(plaqueAnchor, curveLUT, 0.5);
  vesselRoot.add(plaqueAnchor);

  const plaqueCoreMat = new THREE.MeshPhysicalMaterial({
    color: PLAQUE_BASE_COLOR.clone(),
    emissive: PLAQUE_BASE_EMISSIVE.clone(),
    emissiveIntensity: 0.68,
    roughness: 0.34,
    metalness: 0.05,
    clearcoat: 0.65,
    clearcoatRoughness: 0.28,
    transparent: true,
    opacity: 0.92,
    depthWrite: true,
  });
  plaqueCoreMat.userData = { lodBaseOpacity: 0.92 };

  const plaqueCapMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#f59e0b'),
    emissive: new THREE.Color('#d97706'),
    emissiveIntensity: 0.52,
    roughness: 0.48,
    metalness: 0.08,
    clearcoat: 0.35,
    transparent: true,
    opacity: 0.88,
    depthWrite: true,
  });
  plaqueCapMat.userData = { lodBaseOpacity: 0.88 };

  const plaqueUpperBank = new THREE.Group();
  plaqueUpperBank.name = 'PlaqueUpperWallBulge';
  plaqueUpperBank.position.set(0, TUNNEL_RADIUS * 0.93, 0);
  plaqueAnchor.add(plaqueUpperBank);

  const plaqueLowerBank = new THREE.Group();
  plaqueLowerBank.name = 'PlaqueLowerWallBulge';
  plaqueLowerBank.position.set(0, -TUNNEL_RADIUS * 0.93, 0);
  plaqueAnchor.add(plaqueLowerBank);

  const lobeSphereGeo = new THREE.SphereGeometry(1, 18, 14);
  const upperLobeSpecs = [
    { x: 0.0, y: -0.024, z: 0.0, sx: 0.105, sy: 0.042, sz: 0.068, mat: plaqueCoreMat },
    { x: -0.048, y: -0.018, z: 0.018, sx: 0.068, sy: 0.034, sz: 0.052, mat: plaqueCapMat },
    { x: 0.052, y: -0.019, z: -0.015, sx: 0.064, sy: 0.032, sz: 0.049, mat: plaqueCoreMat },
    { x: -0.015, y: -0.032, z: -0.022, sx: 0.056, sy: 0.029, sz: 0.044, mat: plaqueCapMat },
    { x: 0.022, y: -0.031, z: 0.024, sx: 0.054, sy: 0.028, sz: 0.042, mat: plaqueCoreMat },
  ];

  for (let i = 0; i < upperLobeSpecs.length; i += 1) {
    const spec = upperLobeSpecs[i];
    const upperMesh = new THREE.Mesh(lobeSphereGeo, spec.mat);
    upperMesh.position.set(spec.x, spec.y, spec.z);
    upperMesh.scale.set(spec.sx, spec.sy, spec.sz);
    plaqueUpperBank.add(upperMesh);

    const lowerMesh = new THREE.Mesh(lobeSphereGeo, spec.mat);
    lowerMesh.position.set(spec.x * -0.92, -spec.y, -spec.z * 0.9);
    lowerMesh.scale.set(spec.sx * 0.98, spec.sy * 1.02, spec.sz * 0.96);
    plaqueLowerBank.add(lowerMesh);
  }

  stampGroupAnatomyId(plaqueAnchor, 'plaque', 5);

  // =========================================================================
  // 4. PHASE 26: THROMBUS CLOT (userData.anatomyId = 'thrombus')
  // Anchored at the stenosis throat (u = 0.49) inside the curved vessel
  // =========================================================================
  const thrombusAnchor = new THREE.Group();
  thrombusAnchor.name = 'ArterialThrombusAnchor';
  alignObjectToVesselFrame(thrombusAnchor, curveLUT, 0.49);
  vesselRoot.add(thrombusAnchor);

  const thrombusGroup = new THREE.Group();
  thrombusGroup.name = 'ArterialThrombusClotGroup';
  thrombusAnchor.add(thrombusGroup);

  const thrombusCoreMat = new THREE.MeshPhysicalMaterial({
    color: THROMBUS_CORE_COLOR.clone(),
    emissive: THROMBUS_BASE_EMISSIVE.clone(),
    emissiveIntensity: 0.72,
    roughness: 0.42,
    metalness: 0.08,
    clearcoat: 0.55,
    clearcoatRoughness: 0.3,
    transparent: true,
    opacity: 0.95,
    depthWrite: true,
  });
  thrombusCoreMat.userData = { lodBaseOpacity: 0.95 };

  const thrombusFibrinMat = new THREE.MeshStandardMaterial({
    color: THROMBUS_FIBRIN_COLOR.clone(),
    emissive: new THREE.Color('#7f1d1d'),
    emissiveIntensity: 0.85,
    roughness: 0.3,
    metalness: 0.16,
    transparent: true,
    opacity: 0.92,
    depthWrite: true,
  });
  thrombusFibrinMat.userData = { lodBaseOpacity: 0.92 };

  const clotNodules = [
    { x: 0.0, y: 0.0, z: 0.0, sx: 0.044, sy: 0.038, sz: 0.042 },
    { x: -0.022, y: 0.014, z: 0.012, sx: 0.032, sy: 0.028, sz: 0.03 },
    { x: 0.019, y: -0.015, z: -0.011, sx: 0.031, sy: 0.027, sz: 0.029 },
    { x: -0.012, y: -0.018, z: 0.016, sx: 0.028, sy: 0.026, sz: 0.027 },
    { x: 0.015, y: 0.017, z: -0.014, sx: 0.027, sy: 0.025, sz: 0.026 },
  ];
  const clotNoduleGeo = new THREE.DodecahedronGeometry(1, 1);
  for (let i = 0; i < clotNodules.length; i += 1) {
    const n = clotNodules[i];
    const noduleMesh = new THREE.Mesh(clotNoduleGeo, thrombusCoreMat);
    noduleMesh.position.set(n.x, n.y, n.z);
    noduleMesh.scale.set(n.sx, n.sy, n.sz);
    noduleMesh.rotation.set(i * 0.7, i * 1.1, i * 0.5);
    thrombusGroup.add(noduleMesh);
  }

  const fibrinKnotGeo = new THREE.TorusKnotGeometry(0.031, 0.0055, 56, 10, 2, 3);
  const fibrinKnotMesh = new THREE.Mesh(fibrinKnotGeo, thrombusFibrinMat);
  fibrinKnotMesh.scale.set(1.22, 0.95, 1.05);
  thrombusGroup.add(fibrinKnotMesh);

  const fibrinSecondaryGeo = new THREE.TorusKnotGeometry(
    0.027,
    0.0042,
    48,
    8,
    3,
    5,
  );
  const fibrinSecondaryMesh = new THREE.Mesh(
    fibrinSecondaryGeo,
    thrombusFibrinMat,
  );
  fibrinSecondaryMesh.rotation.set(0.85, 0.42, -0.6);
  fibrinSecondaryMesh.scale.set(1.15, 1.08, 0.92);
  thrombusGroup.add(fibrinSecondaryMesh);

  stampGroupAnatomyId(thrombusAnchor, 'thrombus', 6);

  // =========================================================================
  // 5. PHASE 26: CURVED EXPANDABLE METALLIC STENT ('coronary_stent')
  // Follows the middle S-curve segment u in [0.27, 0.73] seamlessly!
  // =========================================================================
  const stentAnchor = new THREE.Group();
  stentAnchor.name = 'CoronaryMetallicStentGroup';
  alignObjectToVesselFrame(stentAnchor, curveLUT, 0.5);
  vesselRoot.add(stentAnchor);

  const stentLength = 0.27;
  const stentRadius = TUNNEL_RADIUS * 0.9;

  // Build local curved stent sub-curve expressed in stentAnchor's Frenet space
  const invStentAnchorMat = new THREE.Matrix4()
    .compose(
      stentAnchor.position,
      stentAnchor.quaternion,
      new THREE.Vector3(1, 1, 1),
    )
    .invert();
  const stentSubPoints: THREE.Vector3[] = [];
  for (let i = 0; i <= 8; i += 1) {
    const u = 0.27 + (i / 8) * 0.46;
    const worldPt = vesselCurve.getPointAt(u);
    stentSubPoints.push(worldPt.applyMatrix4(invStentAnchorMat));
  }
  const stentSubCurve = new THREE.CatmullRomCurve3(stentSubPoints);

  const stentLatticeMat = new THREE.MeshStandardMaterial({
    color: STENT_BASE_COLOR.clone(),
    emissive: STENT_BASE_EMISSIVE.clone(),
    emissiveIntensity: 0.95,
    roughness: 0.16,
    metalness: 0.9,
    wireframe: true,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  stentLatticeMat.userData = { lodBaseOpacity: 0.92 };

  const stentRingMat = new THREE.MeshPhysicalMaterial({
    color: STENT_BASE_COLOR.clone(),
    emissive: STENT_BASE_EMISSIVE.clone(),
    emissiveIntensity: 0.78,
    roughness: 0.18,
    metalness: 0.88,
    clearcoat: 0.9,
    clearcoatRoughness: 0.12,
    transparent: true,
    opacity: 0.96,
    depthWrite: true,
  });
  stentRingMat.userData = { lodBaseOpacity: 0.96 };

  // Curved diamond-mesh wireframe scaffold
  const stentWireGeo = new THREE.TubeGeometry(
    stentSubCurve,
    14,
    stentRadius,
    18,
    false,
  );
  const stentWireMesh = new THREE.Mesh(stentWireGeo, stentLatticeMat);
  stentAnchor.add(stentWireMesh);

  // Curved Frenet-aligned metallic crown rings
  const stentRingGeo = new THREE.TorusGeometry(stentRadius, 0.0024, 8, 32);
  const stentFrames = stentSubCurve.computeFrenetFrames(
    Math.max(2, preset.stentRingCount - 1),
    false,
  );
  for (let i = 0; i < preset.stentRingCount; i += 1) {
    const frac =
      preset.stentRingCount > 1 ? i / (preset.stentRingCount - 1) : 0.5;
    const pt = stentSubCurve.getPointAt(frac);
    const tangent = stentFrames.tangents[i];
    const crownRing = new THREE.Mesh(stentRingGeo, stentRingMat);
    crownRing.position.copy(pt);
    crownRing.quaternion.setFromUnitVectors(_zAxis, tangent);
    crownRing.rotateX((i % 2 === 0 ? 1 : -1) * 0.07);
    stentAnchor.add(crownRing);
  }

  // Longitudinal bridge struts linking the curved stent crowns
  const strutGeo = new THREE.CylinderGeometry(
    0.0018,
    0.0018,
    stentLength,
    6,
    1,
  );
  strutGeo.rotateZ(-Math.PI / 2);
  for (let s = 0; s < preset.stentStrutCount; s += 1) {
    const angle = (s / preset.stentStrutCount) * Math.PI * 2;
    const strutMesh = new THREE.Mesh(strutGeo, stentRingMat);
    strutMesh.position.set(
      0,
      Math.cos(angle) * stentRadius,
      Math.sin(angle) * stentRadius,
    );
    stentAnchor.add(strutMesh);
  }

  // Translucent curved selection sleeve so clicking anywhere on the stent selects 'coronary_stent'
  const stentHitProxyGeo = new THREE.TubeGeometry(
    stentSubCurve,
    12,
    stentRadius * 0.99,
    16,
    false,
  );
  const stentHitProxyMat = new THREE.MeshBasicMaterial({
    color: STENT_BASE_EMISSIVE.clone(),
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.07,
    depthWrite: false,
  });
  stentHitProxyMat.userData = { lodBaseOpacity: 0.07 };
  const stentHitProxyMesh = new THREE.Mesh(stentHitProxyGeo, stentHitProxyMat);
  stentAnchor.add(stentHitProxyMesh);

  stampGroupAnatomyId(stentAnchor, 'coronary_stent', 6);

  // =========================================================================
  // 6. TRUE BICONCAVE RED BLOOD CELLS (InstancedMesh, anatomyId = 'rbc')
  // =========================================================================
  const rbcGeo = createBiconcaveErythrocyteGeometry(
    0.017,
    preset.rbcProfileSteps,
    preset.rbcLatheSegments,
  );

  const rbcMat = new THREE.MeshPhysicalMaterial({
    color: OXYGENATED_RBC_COLOR.clone(),
    emissive: OXYGENATED_RBC_EMISSIVE.clone(),
    emissiveIntensity: 0.56,
    roughness: 0.24,
    metalness: 0.05,
    clearcoat: 0.88,
    clearcoatRoughness: 0.16,
    sheen: 0.8,
    sheenColor: new THREE.Color('#fecdd3'),
    transparent: true,
    opacity: 0.97,
    depthWrite: true,
  });
  rbcMat.userData = { lodBaseOpacity: 0.97 };

  const rbcInstancedMesh = new THREE.InstancedMesh(
    rbcGeo,
    rbcMat,
    preset.rbcCount,
  );
  rbcInstancedMesh.name = 'BiconcaveErythrocytesInstancedMesh';
  rbcInstancedMesh.userData = {
    anatomyId: 'rbc',
    systemId: 'circulatory',
    isDynamic: true,
  };
  rbcInstancedMesh.frustumCulled = false;
  rbcInstancedMesh.renderOrder = 4;

  const rbcData: ErythrocyteInstanceData[] = [];
  const instanceShade = new THREE.Color();

  for (let i = 0; i < preset.rbcCount; i += 1) {
    const baseU = (i + 0.5) / preset.rbcCount;
    const jitterU = (((i * 37 + 13) % 100) / 100 - 0.5) * (1 / preset.rbcCount);
    const u = clamp01(baseU + jitterU);

    // Square-root radial distribution across the circular lumen cross-section
    const radialNorm = Math.sqrt((((i * 61 + 19) % 100) + 0.5) / 100);
    const radialR = radialNorm * RBC_MAX_RADIAL;
    const polarAngle = i * goldenAngle;

    // Poiseuille laminar parabolic profile: faster at centerline (r=0), slower near walls (r=1)
    const laminarProfile = 1.0 - 0.52 * (radialNorm * radialNorm);
    const speedFactor =
      laminarProfile * (0.9 + (((i * 29) % 100) / 100) * 0.22);

    const scale = 0.86 + (((i * 43) % 100) / 100) * 0.28;
    const rotX = (i * 1.13) % (Math.PI * 2);
    const rotY = (i * 1.71) % (Math.PI * 2);
    const rotZ = (i * 0.89) % (Math.PI * 2);

    // Wall shear gradient increases tumbling rate closer to the endothelium
    const shearTumble = 0.55 + radialNorm * 1.15;
    const velRotX =
      (0.65 + ((i * 17) % 100) / 85) * shearTumble * (i % 2 === 0 ? 1 : -1);
    const velRotY =
      (0.45 + ((i * 23) % 100) / 95) * shearTumble * (i % 3 === 0 ? -1 : 1);
    const velRotZ = (0.55 + ((i * 31) % 100) / 90) * shearTumble;
    const wobblePhase = (i * 0.67) % (Math.PI * 2);

    rbcData.push({
      u,
      radialR,
      radialNorm,
      polarAngle,
      speedFactor,
      scale,
      rotX,
      rotY,
      rotZ,
      velRotX,
      velRotY,
      velRotZ,
      wobblePhase,
    });

    sampleVesselFrame(curveLUT, u, tmpPos, tmpTan, tmpNorm, tmpBin);
    _dummy.position
      .copy(tmpPos)
      .addScaledVector(tmpNorm, Math.cos(polarAngle) * radialR)
      .addScaledVector(tmpBin, Math.sin(polarAngle) * radialR);
    _dummy.rotation.set(rotX, rotY, rotZ);
    _dummy.scale.setScalar(scale);
    _dummy.updateMatrix();
    rbcInstancedMesh.setMatrixAt(i, _dummy.matrix);

    // Subtle per-erythrocyte biological shading variation
    const shade = 0.86 + (((i * 47) % 100) / 100) * 0.24;
    instanceShade.setRGB(shade, shade * 0.96, shade * 0.96);
    rbcInstancedMesh.setColorAt(i, instanceShade);
  }

  rbcInstancedMesh.instanceMatrix.needsUpdate = true;
  if (rbcInstancedMesh.instanceColor) {
    rbcInstancedMesh.instanceColor.needsUpdate = true;
  }
  rbcInstancedMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.45,
  );
  vesselRoot.add(rbcInstancedMesh);

  // =========================================================================
  // 7. GOLDEN-CYAN PLASMA MICRO-SPARKLES (InstancedMesh)
  // =========================================================================
  const plasmaSparkleGeo = new THREE.OctahedronGeometry(0.0024, 0);
  const plasmaSparklesMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: new THREE.Color('#fde68a'),
    emissiveIntensity: 1.35,
    roughness: 0.15,
    metalness: 0.2,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  plasmaSparklesMat.userData = { lodBaseOpacity: 0.62 };

  const plasmaSparklesMesh = new THREE.InstancedMesh(
    plasmaSparkleGeo,
    plasmaSparklesMat,
    preset.plasmaSparkleCount,
  );
  plasmaSparklesMesh.name = 'PlasmaMicroSparklesInstancedMesh';
  plasmaSparklesMesh.userData = {
    systemId: 'circulatory',
    isDynamic: true,
  };
  plasmaSparklesMesh.frustumCulled = false;
  plasmaSparklesMesh.renderOrder = 3;

  const plasmaData: PlasmaSparkleData[] = [];
  for (let i = 0; i < preset.plasmaSparkleCount; i += 1) {
    const u = (i + 0.5) / preset.plasmaSparkleCount;
    const radialNorm = Math.sqrt((((i * 71 + 11) % 100) + 0.5) / 100);
    const radialR = radialNorm * (TUNNEL_RADIUS * 0.85);
    const polarAngle = i * goldenAngle * 1.35;
    const speedFactor = 1.2 - 0.45 * (radialNorm * radialNorm);
    const scale = 0.65 + (((i * 29) % 100) / 100) * 0.85;
    const phase = i * 0.59;

    plasmaData.push({ u, radialR, polarAngle, speedFactor, scale, phase });

    sampleVesselFrame(curveLUT, u, tmpPos, tmpTan, tmpNorm, tmpBin);
    _dummy.position
      .copy(tmpPos)
      .addScaledVector(tmpNorm, Math.cos(polarAngle) * radialR)
      .addScaledVector(tmpBin, Math.sin(polarAngle) * radialR);
    _dummy.rotation.set(phase, phase * 1.3, 0);
    _dummy.scale.setScalar(scale);
    _dummy.updateMatrix();
    plasmaSparklesMesh.setMatrixAt(i, _dummy.matrix);

    // Blend faint golden and cyan plasma electrolytes per sparkle
    const goldCyanMix = ((i * 37) % 100) / 100;
    SCRATCH_COLOR.copy(PLASMA_GOLD_COLOR).lerp(PLASMA_CYAN_COLOR, goldCyanMix);
    plasmaSparklesMesh.setColorAt(i, SCRATCH_COLOR);
  }
  plasmaSparklesMesh.instanceMatrix.needsUpdate = true;
  if (plasmaSparklesMesh.instanceColor) {
    plasmaSparklesMesh.instanceColor.needsUpdate = true;
  }
  vesselRoot.add(plasmaSparklesMesh);

  // =========================================================================
  // 8. ROLLING WHITE BLOOD CELLS / LEUKOCYTES (InstancedMesh, anatomyId = 'wbc')
  // Translucent pale-cyan immune cells rolling slowly along the inner intima wall
  // =========================================================================
  const leukocyteGeo = createLeukocyteGeometry(0.0155, preset.leukocyteDetail);
  const leukocyteMat = new THREE.MeshPhysicalMaterial({
    color: LEUKOCYTE_BASE_COLOR.clone(),
    emissive: LEUKOCYTE_EMISSIVE_COLOR.clone(),
    emissiveIntensity: 0.62,
    roughness: 0.28,
    metalness: 0.04,
    clearcoat: 0.78,
    clearcoatRoughness: 0.22,
    sheen: 0.9,
    sheenColor: new THREE.Color('#a5f3fc'),
    transparent: true,
    opacity: 0.84,
    depthWrite: false,
  });
  leukocyteMat.userData = { lodBaseOpacity: 0.84 };

  const leukocytesMesh = new THREE.InstancedMesh(
    leukocyteGeo,
    leukocyteMat,
    preset.leukocyteCount,
  );
  leukocytesMesh.name = 'RollingLeukocytesInstancedMesh';
  leukocytesMesh.userData = {
    anatomyId: 'wbc',
    systemId: 'circulatory',
    isDynamic: true,
  };
  leukocytesMesh.frustumCulled = false;
  leukocytesMesh.renderOrder = 5;

  const leukocyteData: LeukocyteData[] = [];
  for (let i = 0; i < preset.leukocyteCount; i += 1) {
    const u = (i + 0.35) / preset.leukocyteCount;
    const polarAngle = i * goldenAngle * 1.7 + 0.4;
    // Slow leukocyte margination/rolling (~20–28% of centerline RBC speed)
    const speedFactor = 0.2 + (((i * 31) % 100) / 100) * 0.09;
    const scale = 0.88 + (((i * 41) % 100) / 100) * 0.26;
    const rollAngle = i * 1.2;
    const driftPhase = i * 0.93;

    leukocyteData.push({
      u,
      polarAngle,
      speedFactor,
      scale,
      rollAngle,
      driftPhase,
    });

    sampleVesselFrame(curveLUT, u, tmpPos, tmpTan, tmpNorm, tmpBin);
    const wallTrackR = TUNNEL_RADIUS * 0.81;
    _dummy.position
      .copy(tmpPos)
      .addScaledVector(tmpNorm, Math.cos(polarAngle) * wallTrackR)
      .addScaledVector(tmpBin, Math.sin(polarAngle) * wallTrackR);
    _dummy.rotation.set(rollAngle, driftPhase, 0);
    _dummy.scale.setScalar(scale);
    _dummy.updateMatrix();
    leukocytesMesh.setMatrixAt(i, _dummy.matrix);

    const wbcTint = 0.9 + (((i * 19) % 100) / 100) * 0.14;
    SCRATCH_COLOR.setRGB(wbcTint * 0.92, wbcTint, wbcTint);
    leukocytesMesh.setColorAt(i, SCRATCH_COLOR);
  }
  leukocytesMesh.instanceMatrix.needsUpdate = true;
  if (leukocytesMesh.instanceColor) {
    leukocytesMesh.instanceColor.needsUpdate = true;
  }
  leukocytesMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.45,
  );
  vesselRoot.add(leukocytesMesh);

  // =========================================================================
  // 9. PHASE 44: VESSEL WALL TEAR, PLATELET SWARM & FIBRIN MESH HEMOSTASIS
  // =========================================================================
  const tearCenterPos = new THREE.Vector3();
  const tearTangent = new THREE.Vector3();
  const tearFrenetNorm = new THREE.Vector3();
  const tearFrenetBin = new THREE.Vector3();
  sampleVesselFrame(
    curveLUT,
    TEAR_CURVE_U,
    tearCenterPos,
    tearTangent,
    tearFrenetNorm,
    tearFrenetBin,
  );

  // Orient tear site on the upper-rear inner wall facing the Micro camera
  const desiredOutward = new THREE.Vector3(0, 0.92, -0.39);
  const tearOutward = desiredOutward
    .addScaledVector(tearTangent, -desiredOutward.dot(tearTangent))
    .normalize();
  const tearLateral = new THREE.Vector3()
    .crossVectors(tearTangent, tearOutward)
    .normalize();
  tearOutward.crossVectors(tearLateral, tearTangent).normalize();

  const tearAnchorPos = tearCenterPos
    .clone()
    .addScaledVector(tearOutward, TUNNEL_RADIUS * 0.965);

  const vesselTearAnchor = new THREE.Group();
  vesselTearAnchor.name = 'VesselWallTearHemostasisAnchor';
  vesselTearAnchor.position.copy(tearAnchorPos);
  const tearBasis = new THREE.Matrix4().makeBasis(
    tearTangent,
    tearOutward,
    tearLateral,
  );
  vesselTearAnchor.quaternion.setFromRotationMatrix(tearBasis);
  vesselRoot.add(vesselTearAnchor);

  // 9A. Glowing Crimson-Orange Vessel Rupture Crater & Torn Endothelial Lips
  const tearBreachGroup = new THREE.Group();
  tearBreachGroup.name = 'VesselWallBreachGroup';
  vesselTearAnchor.add(tearBreachGroup);

  const tearCoreMat = new THREE.MeshPhysicalMaterial({
    color: TEAR_CRIMSON_COLOR.clone(),
    emissive: TEAR_ORANGE_EMISSIVE.clone(),
    emissiveIntensity: 1.45,
    roughness: 0.24,
    metalness: 0.04,
    clearcoat: 0.85,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  tearCoreMat.userData = { lodBaseOpacity: 0.92 };

  const tearRimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#fb923c'),
    emissive: TEAR_ORANGE_EMISSIVE.clone(),
    emissiveIntensity: 1.25,
    roughness: 0.48,
    metalness: 0.06,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  });
  tearRimMat.userData = { lodBaseOpacity: 0.88 };

  const tearCraterGeo = new THREE.SphereGeometry(0.032, 16, 10);
  const tearCraterMesh = new THREE.Mesh(tearCraterGeo, tearCoreMat);
  tearCraterMesh.scale.set(1.25, 0.16, 0.82);
  tearCraterMesh.position.set(0, 0.001, 0);
  tearBreachGroup.add(tearCraterMesh);

  // Jagged biological rupture ring around subendothelial collagen exposure
  const tearRimGeo = new THREE.TorusGeometry(0.031, 0.0044, 8, 22);
  tearRimGeo.rotateX(Math.PI / 2);
  const rimPos = tearRimGeo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < rimPos.count; i += 1) {
    const x = rimPos.getX(i);
    const y = rimPos.getY(i);
    const z = rimPos.getZ(i);
    const theta = Math.atan2(z, x);
    const jag = 1 + 0.14 * Math.sin(theta * 5) + 0.08 * Math.cos(theta * 3 + 0.7);
    rimPos.setXYZ(i, x * 1.24 * jag, y + Math.sin(theta * 4) * 0.0018, z * 0.84 * jag);
  }
  rimPos.needsUpdate = true;
  tearRimGeo.computeVertexNormals();

  const tearRimMesh = new THREE.Mesh(tearRimGeo, tearRimMat);
  tearRimMesh.position.set(0, 0.002, 0);
  tearBreachGroup.add(tearRimMesh);

  // Two peeled endothelial flap lips curled outward around the tear
  const flapGeo = new THREE.SphereGeometry(0.015, 10, 8);
  for (let f = 0; f < 2; f += 1) {
    const sign = f === 0 ? 1 : -1;
    const flapMesh = new THREE.Mesh(flapGeo, tearRimMat);
    flapMesh.position.set(sign * 0.014, 0.0065, sign * 0.022);
    flapMesh.scale.set(1.5, 0.24, 0.55);
    flapMesh.rotation.set(sign * 0.42, sign * 0.28, -sign * 0.18);
    tearBreachGroup.add(flapMesh);
  }
  stampGroupAnatomyId(tearBreachGroup, 'aorta_arteries', 5);

  // 9B. Escaping Blood Droplets spraying outward through the breached wall
  const bleedDropletGeo = new THREE.SphereGeometry(0.0044, 8, 6);
  const bleedDropletsMat = new THREE.MeshPhysicalMaterial({
    color: BLEED_DROPLET_COLOR.clone(),
    emissive: BLEED_DROPLET_EMISSIVE.clone(),
    emissiveIntensity: 1.15,
    roughness: 0.16,
    metalness: 0.05,
    clearcoat: 0.92,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  bleedDropletsMat.userData = { lodBaseOpacity: 0.92 };

  const bleedDropletsMesh = new THREE.InstancedMesh(
    bleedDropletGeo,
    bleedDropletsMat,
    preset.bleedDropletCount,
  );
  bleedDropletsMesh.name = 'VesselTearBleedDropletsInstancedMesh';
  bleedDropletsMesh.userData = {
    anatomyId: 'platelets',
    systemId: 'circulatory',
    isDynamic: true,
  };
  bleedDropletsMesh.frustumCulled = false;
  bleedDropletsMesh.renderOrder = 6;

  const bleedDropletsData: BleedDropletData[] = [];
  for (let i = 0; i < preset.bleedDropletCount; i += 1) {
    const angle = i * goldenAngle * 1.9;
    const rad = Math.sqrt(((i * 37 + 11) % 100) / 100) * 0.022;
    bleedDropletsData.push({
      life: (i + 0.5) / preset.bleedDropletCount,
      speed: 0.9 + (((i * 29) % 100) / 100) * 0.65,
      originX: Math.cos(angle) * rad * 1.15,
      originZ: Math.sin(angle) * rad * 0.78,
      spreadX: Math.cos(angle) * 0.024 + 0.016, // Slight downstream arterial carry
      spreadZ: Math.sin(angle) * 0.022,
      maxReach: 0.048 + (((i * 43) % 100) / 100) * 0.046,
      scale: 0.72 + (((i * 53) % 100) / 100) * 0.68,
    });
    _dummy.position.set(0, 0, 0);
    _dummy.scale.setScalar(0);
    _dummy.updateMatrix();
    bleedDropletsMesh.setMatrixAt(i, _dummy.matrix);
  }
  bleedDropletsMesh.instanceMatrix.needsUpdate = true;
  vesselTearAnchor.add(bleedDropletsMesh);

  // 9C. Platelets / Thrombocytes (InstancedMesh, userData.anatomyId = 'platelets')
  const plateletGeo = createPlateletDiscGeometry(0.0058);
  const plateletsMat = new THREE.MeshPhysicalMaterial({
    color: PLATELET_BASE_COLOR.clone(),
    emissive: PLATELET_EMISSIVE_IDLE.clone(),
    emissiveIntensity: 0.78,
    roughness: 0.24,
    metalness: 0.08,
    clearcoat: 0.85,
    clearcoatRoughness: 0.18,
    sheen: 0.75,
    sheenColor: new THREE.Color('#fde047'),
    transparent: true,
    opacity: 0.94,
    depthWrite: true,
  });
  plateletsMat.userData = { lodBaseOpacity: 0.94 };

  const plateletsMesh = new THREE.InstancedMesh(
    plateletGeo,
    plateletsMat,
    preset.plateletCount,
  );
  plateletsMesh.name = 'PlateletsThrombocytesInstancedMesh';
  plateletsMesh.userData = {
    anatomyId: 'platelets',
    systemId: 'circulatory',
    isDynamic: true,
  };
  plateletsMesh.frustumCulled = false;
  plateletsMesh.renderOrder = 6;

  const plateletsData: PlateletInstanceData[] = [];
  for (let i = 0; i < preset.plateletCount; i += 1) {
    const u = (i + 0.4) / preset.plateletCount;
    const radialNorm = Math.sqrt((((i * 59 + 17) % 100) + 0.5) / 100);
    const radialR = radialNorm * (TUNNEL_RADIUS * 0.82);
    const polarAngle = i * goldenAngle * 1.45;
    const speedFactor = 0.85 - 0.35 * (radialNorm * radialNorm);
    const scale = 0.82 + (((i * 31) % 100) / 100) * 0.42;
    const phase = i * 0.73;

    // Pre-assigned organic dome-shaped hemostatic plug slot over the breach
    const slotFrac = (i + 0.5) / preset.plateletCount;
    const domeR = Math.sqrt(slotFrac) * 0.036;
    const domeAngle = i * goldenAngle;
    const clumpX = Math.cos(domeAngle) * domeR * 1.18;
    const clumpZ = Math.sin(domeAngle) * domeR * 0.84;
    // Bulge slightly inward (-Y) into the lumen at center, flush at edges
    const domeHeight = Math.max(0, 1 - (domeR / 0.038) ** 2);
    const clumpY = -0.002 - domeHeight * 0.015 - (((i * 23) % 100) / 100) * 0.004;

    plateletsData.push({
      u,
      radialR,
      polarAngle,
      speedFactor,
      scale,
      rotX: (i * 1.37) % (Math.PI * 2),
      rotY: (i * 0.91) % (Math.PI * 2),
      rotZ: (i * 1.63) % (Math.PI * 2),
      phase,
      clumpX,
      clumpY,
      clumpZ,
      recruitRank: (((i * 47 + 7) % 100) / 100),
      adhesion: 0,
    });

    sampleVesselFrame(curveLUT, u, tmpPos, tmpTan, tmpNorm, tmpBin);
    _dummy.position
      .copy(tmpPos)
      .addScaledVector(tmpNorm, Math.cos(polarAngle) * radialR)
      .addScaledVector(tmpBin, Math.sin(polarAngle) * radialR);
    _dummy.rotation.set(phase, phase * 1.2, phase * 0.7);
    _dummy.scale.setScalar(scale);
    _dummy.updateMatrix();
    plateletsMesh.setMatrixAt(i, _dummy.matrix);

    // Luminous pale-violet (#c084fc) & amber-gold (#fde047) biological mix
    const colorMix = ((i * 41) % 100) / 100;
    SCRATCH_COLOR.copy(PLATELET_VIOLET_COLOR).lerp(PLATELET_GOLD_COLOR, colorMix);
    plateletsMesh.setColorAt(i, SCRATCH_COLOR);
  }
  plateletsMesh.instanceMatrix.needsUpdate = true;
  if (plateletsMesh.instanceColor) {
    plateletsMesh.instanceColor.needsUpdate = true;
  }
  plateletsMesh.boundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 0, 0),
    0.45,
  );
  vesselRoot.add(plateletsMesh);

  // 9D. Procedural Fibrin Mesh Web (userData.anatomyId = 'fibrin_mesh')
  const fibrinMeshGroup = new THREE.Group();
  fibrinMeshGroup.name = 'FibrinCoagulationMeshGroup';
  vesselTearAnchor.add(fibrinMeshGroup);

  const fibrinMat = new THREE.MeshPhysicalMaterial({
    color: FIBRIN_BASE_COLOR.clone(),
    emissive: FIBRIN_GOLD_EMISSIVE.clone(),
    emissiveIntensity: 1.35,
    roughness: 0.22,
    metalness: 0.14,
    clearcoat: 0.8,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  fibrinMat.userData = { lodBaseOpacity: 0.92 };

  const fibrinStrands: THREE.Mesh[] = [];
  for (let s = 0; s < preset.fibrinStrandCount; s += 1) {
    const frac = s / Math.max(1, preset.fibrinStrandCount - 1);
    // Alternate criss-crossing angles across the tear breach to weave a dense biological net
    const isCross = s % 2 === 1;
    const baseAngle = isCross
      ? Math.PI * 0.35 + (frac - 0.5) * 1.35
      : -Math.PI * 0.28 + (frac - 0.5) * 1.35;
    const offsetLat = ((s * 37) % 100 / 100 - 0.5) * 0.036;
    const spanR = 0.034 + (((s * 19) % 100) / 100) * 0.011;

    const dirX = Math.cos(baseAngle);
    const dirZ = Math.sin(baseAngle);
    const perpX = -dirZ;
    const perpZ = dirX;

    const p0 = new THREE.Vector3(
      (-dirX * spanR + perpX * offsetLat) * 1.18,
      0.002,
      (-dirZ * spanR + perpZ * offsetLat) * 0.85,
    );
    const p3 = new THREE.Vector3(
      (dirX * spanR + perpX * offsetLat) * 1.18,
      0.002,
      (dirZ * spanR + perpZ * offsetLat) * 0.85,
    );
    const archDepth = -0.012 - (((s * 29) % 100) / 100) * 0.01;
    const waveOffset = (((s * 53) % 100) / 100 - 0.5) * 0.008;
    const p1 = new THREE.Vector3()
      .lerpVectors(p0, p3, 0.33)
      .add(new THREE.Vector3(perpX * waveOffset, archDepth, perpZ * waveOffset));
    const p2 = new THREE.Vector3()
      .lerpVectors(p0, p3, 0.67)
      .add(new THREE.Vector3(-perpX * waveOffset, archDepth * 0.96, -perpZ * waveOffset));

    const strandCurve = new THREE.CatmullRomCurve3([p0, p1, p2, p3]);
    const strandRadius = 0.00105 + (((s * 17) % 100) / 100) * 0.0005;
    const strandGeo = new THREE.TubeGeometry(
      strandCurve,
      preset.fibrinTubularSegments,
      strandRadius,
      5,
      false,
    );
    const strandMesh = new THREE.Mesh(strandGeo, fibrinMat);
    strandMesh.name = `FibrinStrand_${s}`;
    fibrinMeshGroup.add(strandMesh);
    fibrinStrands.push(strandMesh);
  }

  // Translucent raycast proxy dome over the fibrin web so clicking selects 'fibrin_mesh'
  const fibrinHitProxyGeo = new THREE.SphereGeometry(0.036, 12, 8);
  const fibrinHitProxyMat = new THREE.MeshBasicMaterial({
    color: FIBRIN_GOLD_EMISSIVE.clone(),
    transparent: true,
    opacity: 0.05,
    depthWrite: false,
  });
  fibrinHitProxyMat.userData = { lodBaseOpacity: 0.05 };
  const fibrinHitProxyMesh = new THREE.Mesh(fibrinHitProxyGeo, fibrinHitProxyMat);
  fibrinHitProxyMesh.position.set(0, -0.008, 0);
  fibrinHitProxyMesh.scale.set(1.22, 0.42, 0.88);
  fibrinMeshGroup.add(fibrinHitProxyMesh);

  stampGroupAnatomyId(fibrinMeshGroup, 'fibrin_mesh', 7);

  // Start pathology & hemostasis structures hidden at healthy baseline (0)
  plaqueAnchor.visible = false;
  thrombusAnchor.visible = false;
  stentAnchor.visible = false;
  tearBreachGroup.visible = false;
  bleedDropletsMesh.visible = false;
  fibrinMeshGroup.visible = false;

  const refs: CirculatoryMicroRefs = {
    elapsed: 0,
    pulseWavePhase: 0,
    oxygenBlend: 1,
    plaqueBlend: 0,
    clotBlend: 0,
    stentBlend: 0,
    viscosityBlend: 0,
    glucoseBlend: 0,
    detoxBlend: 0,
    tearBlend: 0,
    coagBlend: 0,
    curveLUT,
    vesselRoot,
    tunnelGroup,
    innerIntimaMesh,
    innerIntimaMat,
    outerSheathMat,
    mediaRingMat,
    mediaRings,
    mediaRingU,
    endothelialHelixMat,
    endothelialNodesMesh,
    endothelialNodesMat,
    endothelialNodesData,
    rbcInstancedMesh,
    rbcMat,
    rbcData,
    plasmaSparklesMesh,
    plasmaSparklesMat,
    plasmaData,
    leukocytesMesh,
    leukocyteMat,
    leukocyteData,
    plaqueAnchor,
    plaqueUpperBank,
    plaqueLowerBank,
    plaqueCoreMat,
    plaqueCapMat,
    thrombusAnchor,
    thrombusGroup,
    thrombusCoreMat,
    thrombusFibrinMat,
    stentAnchor,
    stentLatticeMat,
    stentRingMat,
    stentHitProxyMat,
    tearAnchorPos,
    tearTangent,
    tearOutward,
    tearLateral,
    vesselTearAnchor,
    tearBreachGroup,
    tearCoreMat,
    tearRimMat,
    bleedDropletsMesh,
    bleedDropletsMat,
    bleedDropletsData,
    plateletsMesh,
    plateletsMat,
    plateletsData,
    fibrinMeshGroup,
    fibrinStrands,
    fibrinMat,
    fibrinHitProxyMat,
  };
  rootGroup.userData.circulatoryMicroRefs = refs;

  return rootGroup;
}

/**
 * Per-frame zero-allocation update for Organic Curved Blood Vessel Micro:
 * 1. Live SpO2 oxygenation shift (vibrant crimson-scarlet <-> hypoxic violet).
 * 2. BPM-coupled systolic arterial pulse wave traveling down outer muscular media rings & endothelial shimmer nodes.
 * 3. Phase 26 pathology couplings (atherosclerotic plaque narrowing, thrombus clot congestion, curved stent expansion).
 * 4. Poiseuille laminar flow of biconcave RBCs, golden-cyan plasma sparkles, and wall-rolling leukocytes along the S-curve.
 */
export function updateCirculatoryMicro(
  group: THREE.Group,
  dt: number,
  pulse: number,
  selectedAnatomyId: string | null = null,
): void {
  const refs = group.userData.circulatoryMicroRefs as
    | CirculatoryMicroRefs
    | undefined;
  if (!refs) return;

  const phys = physiologyEngine.getSnapshot();
  const isArrest = phys.ecgRhythm === 'arrest' || phys.status === 'arrest';
  const effectivePulse = isArrest ? 0 : pulse;
  const bpmFactor = isArrest ? 0.03 : Math.max(0.25, phys.bpm / 72);

  refs.elapsed += dt;
  refs.pulseWavePhase += dt * (isArrest ? 0.3 : (phys.bpm / 60) * Math.PI * 2);

  // =========================================================================
  // 1. LIVE SpO2 OXYGENATION + PHASE 40 METABOLIC BLOOD-STATE COUPLING (Zero GC)
  // =========================================================================
  const targetOxygenNorm = smoothstep(80, 95, phys.oxygen);
  const targetViscosityNorm = smoothstep(45, 85, phys.bloodViscosity);
  const targetGlucoseNorm = smoothstep(155, 235, phys.bloodGlucose);
  const targetDetoxNorm = smoothstep(45, 88, phys.liverDetoxLoad);

  refs.oxygenBlend =
    dt > 0
      ? THREE.MathUtils.damp(refs.oxygenBlend, targetOxygenNorm, 5.5, dt)
      : targetOxygenNorm;
  refs.viscosityBlend =
    dt > 0
      ? THREE.MathUtils.damp(refs.viscosityBlend, targetViscosityNorm, 4.2, dt)
      : targetViscosityNorm;
  refs.glucoseBlend =
    dt > 0
      ? THREE.MathUtils.damp(refs.glucoseBlend, targetGlucoseNorm, 4.0, dt)
      : targetGlucoseNorm;
  refs.detoxBlend =
    dt > 0
      ? THREE.MathUtils.damp(refs.detoxBlend, targetDetoxNorm, 4.0, dt)
      : targetDetoxNorm;

  const isRbcSelected = selectedAnatomyId === 'rbc';
  const isWbcSelected = selectedAnatomyId === 'wbc';
  const isTunnelSelected = selectedAnatomyId === 'aorta_arteries';
  const isPlaqueSelected = selectedAnatomyId === 'plaque';
  const isThrombusSelected = selectedAnatomyId === 'thrombus';
  const isStentSelected = selectedAnatomyId === 'coronary_stent';

  // Biconcave RBCs oxygenation + hemoconcentration deepening (high bloodViscosity > 45)
  SCRATCH_COLOR.copy(HYPOXIC_RBC_COLOR).lerp(
    OXYGENATED_RBC_COLOR,
    refs.oxygenBlend,
  );
  if (refs.viscosityBlend > 0.005) {
    SCRATCH_COLOR.lerp(VISCOUS_DEEP_RBC_COLOR, refs.viscosityBlend * 0.42);
  }
  refs.rbcMat.color.copy(SCRATCH_COLOR);

  SCRATCH_COLOR.copy(HYPOXIC_RBC_EMISSIVE).lerp(
    OXYGENATED_RBC_EMISSIVE,
    refs.oxygenBlend,
  );
  if (refs.viscosityBlend > 0.005) {
    SCRATCH_COLOR.lerp(VISCOUS_DEEP_RBC_EMISSIVE, refs.viscosityBlend * 0.38);
  }
  if (isRbcSelected) {
    SCRATCH_COLOR.lerp(RBC_HIGHLIGHT_EMISSIVE, 0.42);
  }
  refs.rbcMat.emissive.copy(SCRATCH_COLOR);
  refs.rbcMat.emissiveIntensity =
    (isRbcSelected ? 1.05 : 0.56) + effectivePulse * 0.36;

  // Inner intima wall deep crimson-ruby <-> hypoxic violet + viscosity deepening & detox haze
  SCRATCH_COLOR.copy(INTIMA_HYPOXIC_COLOR).lerp(
    INTIMA_OXY_COLOR,
    refs.oxygenBlend,
  );
  if (refs.viscosityBlend > 0.005) {
    SCRATCH_COLOR.lerp(VISCOUS_DEEP_INTIMA_COLOR, refs.viscosityBlend * 0.3);
  }
  refs.innerIntimaMat.color.copy(SCRATCH_COLOR);
  refs.outerSheathMat.color.copy(SCRATCH_COLOR);

  SCRATCH_COLOR.copy(INTIMA_HYPOXIC_EMISSIVE).lerp(
    INTIMA_OXY_EMISSIVE,
    refs.oxygenBlend,
  );
  if (refs.glucoseBlend > 0.005) {
    SCRATCH_COLOR.lerp(HYPERGLYCEMIA_GOLD_COLOR, refs.glucoseBlend * 0.22);
  }
  if (refs.detoxBlend > 0.005) {
    SCRATCH_COLOR.lerp(DETOX_HAZE_WALL_COLOR, refs.detoxBlend * 0.42);
  }
  if (isTunnelSelected) {
    SCRATCH_COLOR.lerp(HIGHLIGHT_EMISSIVE, 0.45);
  }
  refs.innerIntimaMat.emissive.copy(SCRATCH_COLOR);
  refs.innerIntimaMat.emissiveIntensity =
    (isTunnelSelected ? 1.3 : 0.88) +
    effectivePulse * 0.44 +
    refs.glucoseBlend * 0.14;
  refs.innerIntimaMat.userData.lodBaseOpacity =
    (isTunnelSelected ? 0.86 : 0.78) + effectivePulse * 0.05;

  // Subtle ambient inner-wall sheen: warm golden-amber hyperglycemia shimmer
  SCRATCH_COLOR.copy(INTIMA_BASE_SHEEN_COLOR);
  if (refs.glucoseBlend > 0.005) {
    SCRATCH_COLOR.lerp(HYPERGLYCEMIA_SHEEN_COLOR, refs.glucoseBlend * 0.88);
  }
  if (refs.detoxBlend > 0.005) {
    SCRATCH_COLOR.lerp(DETOX_HAZE_PLASMA_TINT, refs.detoxBlend * 0.35);
  }
  refs.innerIntimaMat.sheenColor.copy(SCRATCH_COLOR);
  refs.innerIntimaMat.sheen = 0.65 + refs.glucoseBlend * 0.32;

  refs.outerSheathMat.emissive.copy(refs.innerIntimaMat.emissive);
  refs.outerSheathMat.userData.lodBaseOpacity =
    (isTunnelSelected ? 0.28 : 0.19) +
    effectivePulse * 0.05 +
    refs.detoxBlend * 0.08;

  // Muscular media rings tint
  SCRATCH_COLOR.copy(MEDIA_RING_HYPOXIC_COLOR).lerp(
    MEDIA_RING_OXY_COLOR,
    refs.oxygenBlend,
  );
  if (refs.viscosityBlend > 0.005) {
    SCRATCH_COLOR.lerp(VISCOUS_DEEP_INTIMA_COLOR, refs.viscosityBlend * 0.24);
  }
  refs.mediaRingMat.color.copy(SCRATCH_COLOR);
  SCRATCH_COLOR.copy(MEDIA_RING_HYPOXIC_EMISSIVE).lerp(
    MEDIA_RING_OXY_EMISSIVE,
    refs.oxygenBlend,
  );
  if (isTunnelSelected) {
    SCRATCH_COLOR.lerp(HIGHLIGHT_EMISSIVE, 0.5);
  }
  refs.mediaRingMat.emissive.copy(SCRATCH_COLOR);
  refs.mediaRingMat.emissiveIntensity =
    (isTunnelSelected ? 1.45 : 0.85) + effectivePulse * 0.55;

  // Endothelial shimmer helices & lining nodes tint (+ hyperglycemia golden sheen / detox haze)
  SCRATCH_COLOR.copy(ENDOTHELIAL_HYPOXIC_COLOR).lerp(
    ENDOTHELIAL_OXY_COLOR,
    refs.oxygenBlend,
  );
  if (refs.glucoseBlend > 0.005) {
    SCRATCH_COLOR.lerp(HYPERGLYCEMIA_SHEEN_COLOR, refs.glucoseBlend * 0.42);
  }
  refs.endothelialHelixMat.color.copy(SCRATCH_COLOR);
  refs.endothelialNodesMat.color.copy(SCRATCH_COLOR);

  SCRATCH_COLOR.copy(ENDOTHELIAL_HYPOXIC_EMISSIVE).lerp(
    ENDOTHELIAL_OXY_EMISSIVE,
    refs.oxygenBlend,
  );
  if (refs.glucoseBlend > 0.005) {
    SCRATCH_COLOR.lerp(HYPERGLYCEMIA_GOLD_COLOR, refs.glucoseBlend * 0.36);
  }
  if (refs.detoxBlend > 0.005) {
    SCRATCH_COLOR.lerp(DETOX_HAZE_PLASMA_EMISSIVE, refs.detoxBlend * 0.32);
  }
  if (isTunnelSelected) {
    SCRATCH_COLOR.lerp(HIGHLIGHT_EMISSIVE, 0.48);
  }
  refs.endothelialHelixMat.emissive.copy(SCRATCH_COLOR);
  refs.endothelialHelixMat.emissiveIntensity =
    (isTunnelSelected ? 1.65 : 1.05) + effectivePulse * 0.55;
  refs.endothelialNodesMat.emissive.copy(SCRATCH_COLOR);
  refs.endothelialNodesMat.emissiveIntensity =
    (isTunnelSelected ? 1.75 : 1.15) +
    effectivePulse * 0.6 +
    refs.glucoseBlend * 0.22;

  // Leukocytes highlight
  SCRATCH_COLOR.copy(LEUKOCYTE_EMISSIVE_COLOR);
  if (isWbcSelected) {
    SCRATCH_COLOR.lerp(LEUKOCYTE_HIGHLIGHT_EMISSIVE, 0.6);
  }
  refs.leukocyteMat.emissive.copy(SCRATCH_COLOR);
  refs.leukocyteMat.emissiveIntensity =
    (isWbcSelected ? 1.35 : 0.62) + effectivePulse * 0.25;

  // Plasma sparkles shimmer pulse + hyperglycemia golden-amber & liver detox amber-violet haze
  SCRATCH_COLOR.copy(PLASMA_BASE_COLOR);
  if (refs.glucoseBlend > 0.005) {
    SCRATCH_COLOR.lerp(HYPERGLYCEMIA_GOLD_COLOR, refs.glucoseBlend * 0.78);
  }
  if (refs.detoxBlend > 0.005) {
    SCRATCH_COLOR.lerp(DETOX_HAZE_PLASMA_TINT, refs.detoxBlend * 0.56);
  }
  refs.plasmaSparklesMat.color.copy(SCRATCH_COLOR);

  SCRATCH_COLOR.copy(PLASMA_BASE_EMISSIVE);
  if (refs.glucoseBlend > 0.005) {
    SCRATCH_COLOR.lerp(HYPERGLYCEMIA_GOLD_COLOR, refs.glucoseBlend * 0.85);
  }
  if (refs.detoxBlend > 0.005) {
    SCRATCH_COLOR.lerp(DETOX_HAZE_PLASMA_EMISSIVE, refs.detoxBlend * 0.72);
  }
  refs.plasmaSparklesMat.emissive.copy(SCRATCH_COLOR);
  refs.plasmaSparklesMat.emissiveIntensity =
    1.2 +
    effectivePulse * 0.65 +
    refs.glucoseBlend * 0.52 -
    refs.detoxBlend * 0.14;
  refs.plasmaSparklesMat.userData.lodBaseOpacity =
    0.55 +
    effectivePulse * 0.24 +
    refs.glucoseBlend * 0.14 +
    refs.detoxBlend * 0.08;

  // =========================================================================
  // 2. PHASE 26: VASCULAR PATHOLOGY & STENT INTERVENTION COUPLING
  // =========================================================================
  const targetPlaqueNorm = clamp01(phys.plaqueLevel / 100);
  const targetClotNorm = clamp01(phys.clotSeverity / 100);
  const targetStentNorm = phys.stentDeployed ? 1 : 0;

  refs.plaqueBlend =
    dt > 0
      ? THREE.MathUtils.damp(refs.plaqueBlend, targetPlaqueNorm, 6.0, dt)
      : targetPlaqueNorm;
  refs.clotBlend =
    dt > 0
      ? THREE.MathUtils.damp(refs.clotBlend, targetClotNorm, 6.5, dt)
      : targetClotNorm;
  refs.stentBlend =
    dt > 0
      ? THREE.MathUtils.damp(refs.stentBlend, targetStentNorm, 7.0, dt)
      : targetStentNorm;

  // 2A. Atherosclerotic Plaque
  const showPlaque = refs.plaqueBlend > 0.015;
  refs.plaqueAnchor.visible = showPlaque;
  if (showPlaque) {
    const stentCompression = 1 - refs.stentBlend * 0.68;
    const radialProtrusion =
      (0.18 + refs.plaqueBlend * 1.18) * stentCompression;
    const axialSpread = 0.72 + refs.plaqueBlend * 0.42;
    const lateralSpread = 0.78 + refs.plaqueBlend * 0.36;

    refs.plaqueUpperBank.scale.set(
      axialSpread,
      radialProtrusion,
      lateralSpread,
    );
    refs.plaqueLowerBank.scale.set(
      axialSpread,
      radialProtrusion,
      lateralSpread,
    );

    const wallPushOut = TUNNEL_RADIUS * (0.93 + refs.stentBlend * 0.05);
    refs.plaqueUpperBank.position.y = wallPushOut;
    refs.plaqueLowerBank.position.y = -wallPushOut;

    SCRATCH_COLOR.copy(PLAQUE_BASE_EMISSIVE);
    if (isPlaqueSelected) {
      SCRATCH_COLOR.lerp(PLAQUE_HIGHLIGHT_EMISSIVE, 0.55);
    }
    const plaquePulseBoost =
      (isPlaqueSelected ? 1.35 : 0.68) + effectivePulse * 0.35;
    refs.plaqueCoreMat.emissive.copy(SCRATCH_COLOR);
    refs.plaqueCoreMat.emissiveIntensity = plaquePulseBoost;
    refs.plaqueCapMat.emissive.copy(SCRATCH_COLOR);
    refs.plaqueCapMat.emissiveIntensity = plaquePulseBoost * 0.85;

    const plaqueOpacity = clamp01(refs.plaqueBlend * 1.6) * 0.92;
    refs.plaqueCoreMat.userData.lodBaseOpacity = plaqueOpacity;
    refs.plaqueCapMat.userData.lodBaseOpacity = plaqueOpacity * 0.95;
  }

  // 2B. Thrombus Clot
  const showThrombus = refs.clotBlend > 0.015;
  refs.thrombusAnchor.visible = showThrombus;
  if (showThrombus) {
    const clotScale =
      (0.15 + refs.clotBlend * 1.05) *
      (isThrombusSelected ? 1.08 : 1.0) *
      (1 + effectivePulse * 0.06);
    refs.thrombusGroup.scale.set(
      clotScale * 1.12,
      clotScale * 0.96,
      clotScale,
    );
    refs.thrombusGroup.position.x =
      Math.sin(refs.elapsed * 9.5) * 0.0018 * refs.clotBlend +
      effectivePulse * 0.004;
    refs.thrombusGroup.rotation.x = Math.sin(refs.elapsed * 2.1) * 0.08;

    SCRATCH_COLOR.copy(THROMBUS_BASE_EMISSIVE);
    if (isThrombusSelected) {
      SCRATCH_COLOR.lerp(THROMBUS_HIGHLIGHT_EMISSIVE, 0.6);
    }
    const clotEmissiveIntensity =
      (isThrombusSelected ? 1.45 : 0.78) + effectivePulse * 0.42;
    refs.thrombusCoreMat.emissive.copy(SCRATCH_COLOR);
    refs.thrombusCoreMat.emissiveIntensity = clotEmissiveIntensity;
    refs.thrombusFibrinMat.emissive.copy(SCRATCH_COLOR);
    refs.thrombusFibrinMat.emissiveIntensity = clotEmissiveIntensity * 1.15;

    const clotOpacity = clamp01(refs.clotBlend * 1.45) * 0.95;
    refs.thrombusCoreMat.userData.lodBaseOpacity = clotOpacity;
    refs.thrombusFibrinMat.userData.lodBaseOpacity = clotOpacity;
  }

  // 2C. Curved Expandable Metallic Stent
  const showStent = refs.stentBlend > 0.015;
  refs.stentAnchor.visible = showStent;
  if (showStent) {
    const radialDeploy =
      (0.24 + 0.76 * smoothstep(0, 1, refs.stentBlend)) *
      (1 + effectivePulse * 0.032);
    refs.stentAnchor.scale.set(1, radialDeploy, radialDeploy);

    SCRATCH_COLOR.copy(STENT_BASE_EMISSIVE);
    if (isStentSelected) {
      SCRATCH_COLOR.lerp(STENT_HIGHLIGHT_EMISSIVE, 0.55);
    }
    const stentEmissiveIntensity =
      (isStentSelected ? 1.65 : 0.92) + effectivePulse * 0.38;
    refs.stentLatticeMat.emissive.copy(SCRATCH_COLOR);
    refs.stentLatticeMat.emissiveIntensity = stentEmissiveIntensity;
    refs.stentRingMat.emissive.copy(SCRATCH_COLOR);
    refs.stentRingMat.emissiveIntensity = stentEmissiveIntensity * 0.9;

    const stentOpacity = clamp01(refs.stentBlend * 1.35) * 0.94;
    refs.stentLatticeMat.userData.lodBaseOpacity = stentOpacity;
    refs.stentRingMat.userData.lodBaseOpacity = stentOpacity;
    refs.stentHitProxyMat.userData.lodBaseOpacity = isStentSelected ? 0.14 : 0.07;
  }

  // =========================================================================
  // 3. ARTERIAL PULSE WAVE ALONG MUSCULAR MEDIA RINGS & ENDOTHELIAL SHIMMER
  // =========================================================================
  const vesselDilation = 1 + effectivePulse * 0.062;
  refs.tunnelGroup.scale.set(1, vesselDilation, vesselDilation);

  // Scroll subtle endothelial texture along blood flow direction (slowed under high viscosity)
  const viscosityVelocityFactor = 1 - refs.viscosityBlend * 0.35;
  if (refs.innerIntimaMat.emissiveMap) {
    refs.innerIntimaMat.emissiveMap.offset.x =
      -(refs.elapsed * 0.035 * bpmFactor * viscosityVelocityFactor) % 1;
  }

  // Traveling arterial pulse wave along outer muscular media rings (synced to BPM)
  for (let r = 0; r < refs.mediaRings.length; r += 1) {
    const ring = refs.mediaRings[r];
    const ringU = refs.mediaRingU[r];
    const wave =
      0.5 + 0.5 * Math.sin(refs.pulseWavePhase - ringU * Math.PI * 2.6);
    const ringDilation = 1 + (0.015 + effectivePulse * 0.055) * wave;
    // Torus lies in its local XY plane -> dilate X and Y radially around the vessel
    ring.scale.set(ringDilation, ringDilation, 1);
  }

  // Subtle breathing shimmer wave on endothelial inner-wall nodes
  const nodeCount = refs.endothelialNodesData.length;
  for (let i = 0; i < nodeCount; i += 1) {
    const node = refs.endothelialNodesData[i];
    sampleVesselFrame(
      refs.curveLUT,
      node.u,
      SCRATCH_VEC3,
      _curveTangent,
      _curveNormal,
      _curveBinormal,
    );
    const cosA = Math.cos(node.polarAngle);
    const sinA = Math.sin(node.polarAngle);
    _radialDir
      .copy(_curveNormal)
      .multiplyScalar(cosA)
      .addScaledVector(_curveBinormal, sinA)
      .normalize();

    const shimmerWave =
      0.86 +
      0.28 *
        (0.5 +
          0.5 *
            Math.sin(refs.pulseWavePhase * 0.75 - node.u * Math.PI * 3.5 + node.phase));
    const wallR = TUNNEL_RADIUS * (0.952 + effectivePulse * 0.012);

    _dummy.position.copy(SCRATCH_VEC3).addScaledVector(_radialDir, wallR);
    _alignQuat.setFromUnitVectors(_upAxis, _radialDir);
    _dummy.quaternion.copy(_alignQuat);
    _dummy.scale.set(
      node.scaleX * shimmerWave,
      node.scaleY * (0.9 + effectivePulse * 0.25),
      node.scaleZ * shimmerWave,
    );
    _dummy.updateMatrix();
    refs.endothelialNodesMesh.setMatrixAt(i, _dummy.matrix);
  }
  refs.endothelialNodesMesh.instanceMatrix.needsUpdate = true;

  // Subtle organic floating sway of the arterial segment
  refs.vesselRoot.position.y = Math.sin(refs.elapsed * 0.85) * 0.0024;

  // =========================================================================
  // 4. LAMINAR FLOW OF BICONCAVE RBCs ALONG THE S-CURVE (WITH STENOSIS PHYSICS)
  // =========================================================================
  const obstructionNorm = clamp01(phys.vesselObstruction / 100);
  const globalFlowFactor =
    1 - obstructionNorm * 0.62 * (1 - refs.stentBlend * 0.88);

  // Normalized curve speed (du/dt across full curve length ~0.68), slowed smoothly up to 35% by high bloodViscosity
  const baseCurveVelocity = isArrest
    ? 0.01
    : (0.16 + effectivePulse * 0.34) *
      bpmFactor *
      Math.max(0.24, globalFlowFactor) *
      viscosityVelocityFactor;
  const baseTumbleRate = isArrest
    ? 0.08
    : (0.42 + effectivePulse * 0.72) *
      Math.sqrt(bpmFactor) *
      (1 - refs.viscosityBlend * 0.22);

  // Effective narrowing factor at the stenosis throat (u = 0.5)
  const activeStenosis = clamp01(
    (refs.plaqueBlend * 0.66 + refs.clotBlend * 0.45) *
      (1 - refs.stentBlend * 0.85),
  );

  const rbcCount = refs.rbcData.length;
  for (let i = 0; i < rbcCount; i += 1) {
    const cell = refs.rbcData[i];

    // Gaussian stenosis profile centered at u = 0.5 (half-width ~ 0.18 in u)
    const duFromThroat = (cell.u - 0.5) / 0.18;
    const throatBell = Math.exp(-(duFromThroat * duFromThroat));

    // Upstream congestion & turbulent bunching when clotSeverity is high
    let localSpeedMod = 1.0;
    if (refs.clotBlend > 0.05 && !isArrest) {
      if (cell.u < 0.52 && cell.u > 0.2) {
        const upstreamProximity = 1 - Math.abs((cell.u - 0.39) / 0.19);
        localSpeedMod =
          1 - refs.clotBlend * 0.76 * clamp01(upstreamProximity);
      } else if (Math.abs(cell.u - 0.5) <= 0.075) {
        localSpeedMod = 1 - refs.clotBlend * 0.58;
      }
    } else if (activeStenosis > 0.05 && !isArrest) {
      if (cell.u < 0.44 && cell.u > 0.22) {
        localSpeedMod = 1 - activeStenosis * 0.28;
      } else if (Math.abs(cell.u - 0.5) <= 0.095) {
        // Venturi acceleration through narrowed plaque throat
        localSpeedMod = 1 + activeStenosis * 0.24;
      }
    }

    // Advance along curve u in [0, 1] and wrap seamlessly end-to-end
    cell.u +=
      baseCurveVelocity * cell.speedFactor * Math.max(0.14, localSpeedMod) * dt;
    if (cell.u > 1) {
      cell.u -= 1;
    } else if (cell.u < 0) {
      cell.u += 1;
    }

    // Shear + stenosis turbulence tumbling
    const turbulenceBoost =
      1 +
      (activeStenosis * 1.4 + refs.clotBlend * 2.5) *
        (throatBell + (cell.u < 0.5 && cell.u > 0.24 ? 0.65 : 0));
    const effectiveTumble = baseTumbleRate * turbulenceBoost;

    cell.rotX += cell.velRotX * effectiveTumble * dt;
    cell.rotY += cell.velRotY * effectiveTumble * dt;
    cell.rotZ += cell.velRotZ * effectiveTumble * dt;

    // Sample S-curve Frenet frame with zero allocations
    sampleVesselFrame(
      refs.curveLUT,
      cell.u,
      SCRATCH_VEC3,
      _curveTangent,
      _curveNormal,
      _curveBinormal,
    );

    const funnelRatio = 1 - activeStenosis * 0.72 * throatBell;
    const turbulentJitter =
      (activeStenosis * 0.0034 + refs.clotBlend * 0.0052) *
      throatBell *
      Math.sin(refs.elapsed * 7.5 + cell.wobblePhase * 3.1);

    const wobbleR =
      cell.radialR * funnelRatio * (1 + effectivePulse * 0.05) +
      Math.sin(refs.elapsed * 2.3 + cell.wobblePhase) * 0.0022 +
      turbulentJitter;
    const wobbleAngle =
      cell.polarAngle +
      Math.cos(refs.elapsed * 1.5 + cell.wobblePhase) * 0.045 +
      refs.clotBlend * throatBell * Math.sin(refs.elapsed * 4.2 + i) * 0.18;

    // Vertical squeeze between upper (+Normal) and lower (-Normal) plaque cushions
    const normalCoord =
      Math.cos(wobbleAngle) * wobbleR * (1 - activeStenosis * 0.24 * throatBell);
    const binormalCoord = Math.sin(wobbleAngle) * wobbleR;

    _dummy.position
      .copy(SCRATCH_VEC3)
      .addScaledVector(_curveNormal, normalCoord)
      .addScaledVector(_curveBinormal, binormalCoord);
    _dummy.rotation.set(cell.rotX, cell.rotY, cell.rotZ);
    const highlightScale = isRbcSelected ? 1.07 : 1.0;
    _dummy.scale.setScalar(cell.scale * highlightScale);
    _dummy.updateMatrix();
    refs.rbcInstancedMesh.setMatrixAt(i, _dummy.matrix);
  }
  refs.rbcInstancedMesh.instanceMatrix.needsUpdate = true;

  // =========================================================================
  // 5. GOLDEN-CYAN PLASMA MICRO-SPARKLES (InstancedMesh along S-curve)
  // =========================================================================
  const plasmaVelocity = baseCurveVelocity * 1.28;
  const plasmaCount = refs.plasmaData.length;
  for (let i = 0; i < plasmaCount; i += 1) {
    const p = refs.plasmaData[i];
    p.u += plasmaVelocity * p.speedFactor * dt;
    if (p.u > 1) p.u -= 1;

    const pNorm = (p.u - 0.5) / 0.19;
    const pThroatBell = Math.exp(-(pNorm * pNorm));
    const pFunnel = 1 - activeStenosis * 0.68 * pThroatBell;
    const r = p.radialR * pFunnel * (1 + effectivePulse * 0.055);
    const swirlAngle = p.polarAngle + refs.elapsed * 0.35 + p.u * 1.2;

    sampleVesselFrame(
      refs.curveLUT,
      p.u,
      SCRATCH_VEC3,
      _curveTangent,
      _curveNormal,
      _curveBinormal,
    );

    _dummy.position
      .copy(SCRATCH_VEC3)
      .addScaledVector(_curveNormal, Math.cos(swirlAngle) * r)
      .addScaledVector(_curveBinormal, Math.sin(swirlAngle) * r);
    _dummy.rotation.set(
      p.phase + refs.elapsed * 1.8,
      p.phase * 1.4 + refs.elapsed * 1.3,
      0,
    );
    const twinkle =
      p.scale * (0.72 + 0.42 * (0.5 + 0.5 * Math.sin(refs.elapsed * 4.5 + p.phase)));
    _dummy.scale.setScalar(twinkle);
    _dummy.updateMatrix();
    refs.plasmaSparklesMesh.setMatrixAt(i, _dummy.matrix);
  }
  refs.plasmaSparklesMesh.instanceMatrix.needsUpdate = true;

  // =========================================================================
  // 6. ROLLING WHITE BLOOD CELLS / LEUKOCYTES (Margination along Inner Wall)
  // =========================================================================
  const leukocyteCount = refs.leukocyteData.length;
  for (let i = 0; i < leukocyteCount; i += 1) {
    const wbc = refs.leukocyteData[i];

    // Slow down gently if approaching a severe stenosis/clot
    const wbcNorm = (wbc.u - 0.5) / 0.2;
    const wbcThroatBell = Math.exp(-(wbcNorm * wbcNorm));
    const wbcSpeedMod = 1 - activeStenosis * 0.45 * wbcThroatBell;

    const du = baseCurveVelocity * wbc.speedFactor * Math.max(0.2, wbcSpeedMod) * dt;
    wbc.u += du;
    if (wbc.u > 1) wbc.u -= 1;

    // Physical wall-rolling rotation proportional to distance traveled along wall
    wbc.rollAngle += du * 18.0;

    sampleVesselFrame(
      refs.curveLUT,
      wbc.u,
      SCRATCH_VEC3,
      _curveTangent,
      _curveNormal,
      _curveBinormal,
    );

    const wallAngle =
      wbc.polarAngle + Math.sin(refs.elapsed * 0.55 + wbc.driftPhase) * 0.08;
    const wallR =
      TUNNEL_RADIUS *
      0.81 *
      (1 - activeStenosis * 0.46 * wbcThroatBell) *
      (1 + effectivePulse * 0.045);

    _dummy.position
      .copy(SCRATCH_VEC3)
      .addScaledVector(_curveNormal, Math.cos(wallAngle) * wallR)
      .addScaledVector(_curveBinormal, Math.sin(wallAngle) * wallR);

    // Build rolling orientation aligned to the vessel's local tangent/binormal frame
    _rotMat.makeBasis(_curveTangent, _curveNormal, _curveBinormal);
    _dummy.quaternion.setFromRotationMatrix(_rotMat);
    _dummy.rotateZ(-wbc.rollAngle);
    _dummy.rotateX(Math.sin(refs.elapsed * 0.9 + wbc.driftPhase) * 0.15);

    const wbcScale = wbc.scale * (isWbcSelected ? 1.12 : 1.0);
    _dummy.scale.setScalar(wbcScale);
    _dummy.updateMatrix();
    refs.leukocytesMesh.setMatrixAt(i, _dummy.matrix);
  }
  refs.leukocytesMesh.instanceMatrix.needsUpdate = true;

  // =========================================================================
  // 7. PHASE 44: VESSEL WALL TEAR, BLEEDING LEAK, PLATELET SWARM & FIBRIN MESH
  // =========================================================================
  const isPlateletsSelected = selectedAnatomyId === 'platelets';
  const isFibrinSelected = selectedAnatomyId === 'fibrin_mesh';

  const targetTearNorm = clamp01(phys.vesselTearSeverity / 100);
  const targetCoagNorm = clamp01(phys.coagulationProgress / 100);
  refs.tearBlend =
    dt > 0
      ? THREE.MathUtils.damp(refs.tearBlend, targetTearNorm, 6.0, dt)
      : targetTearNorm;
  refs.coagBlend =
    dt > 0
      ? THREE.MathUtils.damp(refs.coagBlend, targetCoagNorm, 5.5, dt)
      : targetCoagNorm;

  // 7A. Vessel Wall Rupture Site (glowing crimson-orange breach when vesselTearSeverity > 10)
  const showTearSite = phys.vesselTearSeverity > 10 || refs.tearBlend > 0.08;
  refs.tearBreachGroup.visible = showTearSite;
  if (showTearSite) {
    const tearVisibility = clamp01(Math.max(refs.tearBlend * 1.25, 0.25));
    const leakPulse = 1 + effectivePulse * 0.09 * (1 - refs.coagBlend * 0.75);
    const breachScale = (0.45 + 0.65 * tearVisibility) * leakPulse;
    refs.tearBreachGroup.scale.set(breachScale, 1, breachScale);

    SCRATCH_COLOR.copy(TEAR_ORANGE_EMISSIVE).lerp(
      TEAR_SEALED_EMISSIVE,
      refs.coagBlend * 0.72,
    );
    refs.tearCoreMat.emissive.copy(SCRATCH_COLOR);
    refs.tearRimMat.emissive.copy(SCRATCH_COLOR);
    const glowIntensity =
      (1.45 - refs.coagBlend * 0.75) + effectivePulse * 0.45 * (1 - refs.coagBlend * 0.6);
    refs.tearCoreMat.emissiveIntensity = glowIntensity;
    refs.tearRimMat.emissiveIntensity = glowIntensity * 0.9;
    refs.tearCoreMat.userData.lodBaseOpacity = tearVisibility * 0.92;
    refs.tearRimMat.userData.lodBaseOpacity = tearVisibility * 0.88;
  }

  // 7B. Escaping Blood Droplets proportional to vesselTearSeverity * (1 - coagulationProgress / 100)
  const leakIntensity = clamp01(
    (phys.vesselTearSeverity / 100) * (1 - phys.coagulationProgress / 100),
  );
  const showBleedDroplets = phys.vesselTearSeverity > 10 && leakIntensity > 0.015;
  refs.bleedDropletsMesh.visible = showBleedDroplets;
  if (showBleedDroplets) {
    const dropletCount = refs.bleedDropletsData.length;
    const activeDroplets = Math.max(2, Math.round(dropletCount * leakIntensity));
    const spraySpeedScale = (0.8 + bpmFactor * 0.55 + effectivePulse * 0.85) * (0.45 + leakIntensity * 0.75);

    refs.bleedDropletsMat.emissiveIntensity = 1.05 + effectivePulse * 0.55;
    refs.bleedDropletsMat.userData.lodBaseOpacity = clamp01(0.38 + leakIntensity * 0.62);

    for (let i = 0; i < dropletCount; i += 1) {
      const drop = refs.bleedDropletsData[i];
      if (i >= activeDroplets) {
        _dummy.position.set(0, 0, 0);
        _dummy.scale.setScalar(0);
        _dummy.updateMatrix();
        refs.bleedDropletsMesh.setMatrixAt(i, _dummy.matrix);
        continue;
      }

      drop.life = (drop.life + drop.speed * spraySpeedScale * dt) % 1;
      const t = drop.life;
      const reach = drop.maxReach * (0.45 + leakIntensity * 0.75);

      const dx = drop.originX + drop.spreadX * t * (1 + t * 0.4);
      const dy = 0.002 + reach * t;
      const dz = drop.originZ + drop.spreadZ * t;

      const sizeEnvelope = Math.sin(t * Math.PI) * drop.scale * (0.65 + leakIntensity * 0.5);
      _dummy.position.set(dx, dy, dz);
      _dummy.rotation.set(0, 0, -0.25 * t);
      _dummy.scale.set(sizeEnvelope * 0.85, sizeEnvelope * 1.45, sizeEnvelope * 0.85);
      _dummy.updateMatrix();
      refs.bleedDropletsMesh.setMatrixAt(i, _dummy.matrix);
    }
    refs.bleedDropletsMesh.instanceMatrix.needsUpdate = true;
  }

  // 7C. Platelets Swarm, Adhesion & Hemostatic Plug Aggregation
  const isRecruitingPlatelets =
    phys.vesselTearSeverity > 15 || phys.coagulationProgress >= 15;
  const recruitDrive = isRecruitingPlatelets
    ? clamp01(
        Math.max(
          smoothstep(15, 78, phys.vesselTearSeverity) * 0.92,
          smoothstep(12, 85, phys.coagulationProgress),
        ),
      )
    : 0;

  SCRATCH_COLOR.copy(PLATELET_EMISSIVE_IDLE).lerp(
    PLATELET_EMISSIVE_ACTIVE,
    recruitDrive * 0.65,
  );
  if (isPlateletsSelected) {
    SCRATCH_COLOR.lerp(PLATELET_HIGHLIGHT_EMISSIVE, 0.55);
  }
  refs.plateletsMat.emissive.copy(SCRATCH_COLOR);
  refs.plateletsMat.emissiveIntensity =
    (isPlateletsSelected ? 1.55 : 0.78 + recruitDrive * 0.35) +
    effectivePulse * 0.28;

  const fibrinTighten = smoothstep(25, 100, phys.coagulationProgress);
  const plateletCount = refs.plateletsData.length;
  for (let i = 0; i < plateletCount; i += 1) {
    const p = refs.plateletsData[i];

    // Advance background laminar cruising position along S-curve
    p.u += baseCurveVelocity * p.speedFactor * dt;
    if (p.u > 1) p.u -= 1;

    const shouldAdhere =
      isRecruitingPlatelets && p.recruitRank <= recruitDrive * 0.88;
    const targetAdhesion = shouldAdhere ? 1 : 0;
    const adhereLambda = shouldAdhere ? 3.2 : 4.2;
    p.adhesion =
      dt > 0
        ? THREE.MathUtils.damp(p.adhesion, targetAdhesion, adhereLambda, dt)
        : targetAdhesion;

    // 1. Stream position along S-curved lumen
    sampleVesselFrame(
      refs.curveLUT,
      p.u,
      SCRATCH_VEC3,
      _curveTangent,
      _curveNormal,
      _curveBinormal,
    );
    const streamAngle = p.polarAngle + refs.elapsed * 0.4 + p.u * 0.9;
    const streamR = p.radialR * (1 + effectivePulse * 0.045);
    _plateletStreamPos
      .copy(SCRATCH_VEC3)
      .addScaledVector(_curveNormal, Math.cos(streamAngle) * streamR)
      .addScaledVector(_curveBinormal, Math.sin(streamAngle) * streamR);

    // 2. Aggregated plug target on tear breach (tightens gently under fibrin retraction)
    const retractScale = 1 - fibrinTighten * 0.16;
    const microQuiver =
      (1 - fibrinTighten * 0.75) *
      0.0012 *
      Math.sin(refs.elapsed * 6.2 + p.phase);
    _plateletClumpPos
      .copy(refs.tearAnchorPos)
      .addScaledVector(refs.tearTangent, p.clumpX * retractScale)
      .addScaledVector(
        refs.tearOutward,
        p.clumpY * (1 - fibrinTighten * 0.24) + microQuiver,
      )
      .addScaledVector(refs.tearLateral, p.clumpZ * retractScale);

    const smoothAdhere = smoothstep(0, 1, p.adhesion);
    _dummy.position.lerpVectors(_plateletStreamPos, _plateletClumpPos, smoothAdhere);

    const tumbleSpeed = (1 - smoothAdhere * 0.88) * baseTumbleRate;
    p.rotX += (0.8 + (i % 5) * 0.14) * tumbleSpeed * dt;
    p.rotY += (0.65 + (i % 7) * 0.11) * tumbleSpeed * dt;
    _dummy.rotation.set(p.rotX, p.rotY, p.rotZ);

    const plateletScale =
      p.scale *
      (1 + smoothAdhere * 0.24) *
      (isPlateletsSelected ? 1.18 : 1.0);
    _dummy.scale.setScalar(plateletScale);
    _dummy.updateMatrix();
    refs.plateletsMesh.setMatrixAt(i, _dummy.matrix);
  }
  refs.plateletsMesh.instanceMatrix.needsUpdate = true;

  // 7D. Procedural Golden-White Fibrin Mesh Web (hidden < 20, weaves & tightens 20 -> 100)
  const showFibrin = phys.coagulationProgress >= 20;
  refs.fibrinMeshGroup.visible = showFibrin;
  if (showFibrin) {
    const fibrinFactor = smoothstep(20, 100, phys.coagulationProgress);
    const strandCount = refs.fibrinStrands.length;

    // Clot retraction: slightly tightens the dome inward as fibrin matures to 100%
    const domeRetractY = 1.08 - fibrinFactor * 0.24;
    const domeRetractXZ = 1.05 - fibrinFactor * 0.12;
    refs.fibrinMeshGroup.scale.set(domeRetractXZ, domeRetractY, domeRetractXZ);

    for (let s = 0; s < strandCount; s += 1) {
      const strand = refs.fibrinStrands[s];
      const staggerStart = (s / Math.max(1, strandCount)) * 0.62;
      const staggerEnd = Math.min(1, staggerStart + 0.34);
      const strandProgress = smoothstep(staggerStart, staggerEnd, fibrinFactor);
      strand.visible = strandProgress > 0.02;
      if (strand.visible) {
        const tautThickness = 0.68 + strandProgress * 0.42;
        strand.scale.set(strandProgress, tautThickness, strandProgress);
      }
    }

    SCRATCH_COLOR.copy(FIBRIN_GOLD_EMISSIVE);
    if (isFibrinSelected) {
      SCRATCH_COLOR.lerp(FIBRIN_HIGHLIGHT_EMISSIVE, 0.55);
    }
    refs.fibrinMat.emissive.copy(SCRATCH_COLOR);
    refs.fibrinMat.emissiveIntensity =
      (isFibrinSelected ? 1.95 : 1.15 + fibrinFactor * 0.45) +
      effectivePulse * 0.22;
    refs.fibrinMat.userData.lodBaseOpacity = clamp01(0.3 + fibrinFactor * 0.66);
    refs.fibrinHitProxyMat.userData.lodBaseOpacity = isFibrinSelected ? 0.14 : 0.04;
  }
}
