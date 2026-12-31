import * as THREE from 'three';
import { type GraphicsQuality, gameStore } from '../store/gameStore';
import {
  SCRATCH_COLOR,
  SCRATCH_VEC3,
  disposeObject3D,
} from '../scene/memoryUtils';
import {
  type MissionStatus,
  PLATELET_BREACH_INITIAL_DISTANCE_M,
  PLATELET_MISSION_INITIAL_TIME_SEC,
  PLATELET_STRANDS_TARGET,
  type PlateletMissionFrameEffect,
  type PlateletMissionSnapshot,
  type PlateletStage,
} from './missionTypes';
import {
  type SkillLevels,
  type SkillModifiers,
  createDefaultSkillModifiers,
  fillSkillModifiers,
} from './skillTree';

const BREACH_HOLD_Z = -2.25;
const BREACH_APPROACH_SPAN_Z = 34.0;
const METERS_PER_TUNNEL_UNIT = 0.88;

const UI_SNAPSHOT_INTERVAL_SEC = 0.14; // ~7 Hz throttled UI snapshots
const FEEDBACK_DURATION_SEC = 1.85;
const VWF_BOOST_DURATION_SEC = 1.35;
const STRAND_SNAP_ANIM_SEC = 0.24;

const STAGE1_BLOOD_DRAIN_PER_SEC = 1.75;
const STAGE2_BASE_BLOOD_DRAIN_PER_SEC = 3.15;

const ANCHOR_RANGE_XY = 0.96;
const ANCHOR_ACTIVE_COLLIDE_XY = 0.84;
const ANCHOR_MIDPOINT_RANGE_XY = 0.72;

const LEAK_RBC_COUNT = 40;
const CLOT_RBC_PER_STRAND = 4;
const CLOT_RBC_TOTAL = PLATELET_STRANDS_TARGET * CLOT_RBC_PER_STRAND;
const GUIDE_BEAD_COUNT = 7;
const BURST_PARTICLE_COUNT = 26;

// Pre-allocated module-scoped scratch helpers (ZERO per-frame GC allocations)
const _leakDummy = new THREE.Object3D();
const _clotDummy = new THREE.Object3D();
const _guideDummy = new THREE.Object3D();
const _burstDummy = new THREE.Object3D();
const _upVec = new THREE.Vector3(0, 1, 0);
const _nodeAVec = new THREE.Vector3();
const _nodeBVec = new THREE.Vector3();
const _midVec = new THREE.Vector3();

const _crimsonAlertColor = new THREE.Color(0xef4444);
const _amberWarnColor = new THREE.Color(0xf59e0b);
const _goldSealColor = new THREE.Color(0xfde047);
const _cyanActiveColor = new THREE.Color(0x38bdf8);
const _dimAmberColor = new THREE.Color(0x92400e);

interface AnchorPairSpec {
  ax: number;
  ay: number;
  bx: number;
  by: number;
}

// 6 sequenced opposite-edge collagen anchor pairs crisscrossing the vessel tear
const ANCHOR_PAIRS: readonly AnchorPairSpec[] = [
  { ax: -1.36, ay: 0.72, bx: 1.36, by: 0.44 },
  { ax: 1.4, ay: -0.46, bx: -1.4, by: -0.66 },
  { ax: -1.22, ay: -1.02, bx: 1.18, by: 1.02 },
  { ax: 1.22, ay: -0.98, bx: -1.18, by: 0.98 },
  { ax: -0.44, ay: 1.32, bx: 0.46, by: -1.3 },
  { ax: 0.56, ay: 1.26, bx: -0.54, by: -1.26 },
];

interface VwfBoostRingEntity {
  group: THREE.Group;
  orbiterGroup: THREE.Group;
  x: number;
  y: number;
  triggerDistanceM: number;
  collected: boolean;
}

interface FibrinAnchorPairVisual {
  spec: AnchorPairSpec;
  nodeAGroup: THREE.Group;
  nodeACrystalMat: THREE.MeshStandardMaterial;
  nodeARing: THREE.Mesh;
  nodeARingMat: THREE.MeshBasicMaterial;
  nodeBGroup: THREE.Group;
  nodeBCrystalMat: THREE.MeshStandardMaterial;
  nodeBRing: THREE.Mesh;
  nodeBRingMat: THREE.MeshBasicMaterial;
  strandGroup: THREE.Group;
  strandCoreMesh: THREE.Mesh;
  strandGlowMesh: THREE.Mesh;
  strandLength: number;
  sealed: boolean;
  snapProgress: number;
}

interface LeakRbcParticle {
  seedAngle: number;
  seedRadius: number;
  progress: number;
  speed: number;
  flareOut: number;
  rotX: number;
  rotY: number;
  scale: number;
}

interface ClotRbcRecord {
  strandIndex: number;
  x: number;
  y: number;
  z: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  phase: number;
  scale: number;
}

interface BurstParticleState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  scale: number;
}

/**
 * Generates an anatomical biconcave RBC LatheGeometry for the leaking & trapped clot InstancedMeshes.
 */
function createSmallBiconcaveRbcGeometry(
  radius: number,
  radialSegments: number,
): THREE.BufferGeometry {
  const points: THREE.Vector2[] = [];
  const steps = 12;
  for (let i = 0; i <= steps; i += 1) {
    const theta = (i / steps) * Math.PI;
    const rNorm = Math.sin(theta);
    const signY = Math.cos(theta);
    const halfThickness =
      0.5 *
      Math.sqrt(Math.max(0.0001, 1 - rNorm * rNorm)) *
      (0.207 + 2.003 * rNorm * rNorm - 1.123 * Math.pow(rNorm, 4));
    const y = (signY >= 0 ? 1 : -1) * halfThickness * radius * 0.72;
    const x = Math.max(0.001, rNorm * radius);
    points.push(new THREE.Vector2(x, y));
  }
  const geo = new THREE.LatheGeometry(points, radialSegments);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a jagged ruptured vascular membrane geometry with a dramatic torn wound opening in the center.
 */
function createJaggedBreachMembraneGeometry(): THREE.ExtrudeGeometry {
  const outerShape = new THREE.Shape();
  outerShape.absarc(0, 0, 3.28, 0, Math.PI * 2, false);

  const tearHole = new THREE.Path();
  const jaggedSteps = 20;
  for (let i = 0; i <= jaggedSteps; i += 1) {
    const t = (i / jaggedSteps) * Math.PI * 2;
    const jag =
      1 +
      0.11 * Math.sin(t * 5.0 + 0.4) +
      0.07 * Math.cos(t * 9.0 - 0.8);
    const rx = 1.68 * jag;
    const ry = 1.54 * jag;
    const px = Math.cos(t) * rx;
    const py = Math.sin(t) * ry;
    if (i === 0) {
      tearHole.moveTo(px, py);
    } else {
      tearHole.lineTo(px, py);
    }
  }
  outerShape.holes.push(tearHole);

  const geo = new THREE.ExtrudeGeometry(outerShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.07,
    bevelSegments: 2,
    curveSegments: 24,
  });
  geo.translate(0, 0, -0.12);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Phase 64: Procedural 3D Platelet Rescue Mission Controller (Hemostasis / Fibrin Mesh Puzzle).
 *
 * Stage 1 (rush_to_breach): Rush down the vessel corridor past 2 optional golden vWF Boost Rings
 * toward the bleeding jagged crimson Vessel Tear while blood volume drains.
 * Stage 2 (fibrin_weave): Stabilize right at the bleeding breach and weave 6 sequenced golden
 * Fibrin Strands across opposite collagen anchors to trap RBCs and seal the hemorrhage!
 */
export class PlateletRescueMission {
  public readonly root: THREE.Group;

  private readonly onSnapshot: (snapshot: PlateletMissionSnapshot) => void;

  // Stage 1: Optional golden vWF Boost Rings
  private readonly vwfRings: VwfBoostRingEntity[] = [];

  // Stage 1 & 2: Composite Vessel Breach Structure
  private readonly breachGroup: THREE.Group;
  private readonly warningRingInner: THREE.Mesh;
  private readonly warningRingOuter: THREE.Mesh;
  private readonly warningRingInnerMat: THREE.MeshBasicMaterial;
  private readonly warningRingOuterMat: THREE.MeshBasicMaterial;
  private readonly breachCavityGlowMat: THREE.MeshBasicMaterial;
  private readonly hemostasisDome: THREE.Mesh;
  private readonly hemostasisDomeMat: THREE.MeshBasicMaterial;

  // Instanced leaking RBC hemorrhage stream & trapped fibrin-clot RBCs
  private readonly leakRbcMesh: THREE.InstancedMesh;
  private readonly leakParticles: LeakRbcParticle[] = [];
  private readonly clotRbcMesh: THREE.InstancedMesh;
  private readonly clotRecords: ClotRbcRecord[] = [];

  // Stage 2: 6 Collagen Anchor Pairs, 3D Golden Fibrin Strands & Active Guide Beads
  private readonly anchorPairs: FibrinAnchorPairVisual[] = [];
  private readonly guideMesh: THREE.InstancedMesh;
  private readonly guideMat: THREE.MeshBasicMaterial;

  // Golden radial particle burst pool
  private readonly burstMesh: THREE.InstancedMesh;
  private readonly burstMat: THREE.MeshBasicMaterial;
  private readonly burstParticles: BurstParticleState[] = [];
  private burstAge = 99;
  private burstDuration = 0.56;

  // Gameplay snapshot state
  private status: MissionStatus = 'playing';
  private stage: PlateletStage = 'rush_to_breach';
  private timeRemaining: number = PLATELET_MISSION_INITIAL_TIME_SEC;
  private bloodVolume = 100;
  private distanceToBreach: number = PLATELET_BREACH_INITIAL_DISTANCE_M;
  private strandsConnected = 0;
  private activeNodeIndex = 0;
  private inAnchorRange = false;
  private score = 0;
  private stars: 0 | 1 | 2 | 3 = 0;
  private feedbackTextFa = '';
  private feedbackTextEn = '';
  private feedbackTimer = 0;

  // Kinematic & FX timers
  private elapsed = 0;
  private snapshotAccum = 0;
  private boostTimer = 0;
  private snapLungeTimer = 0;
  private warningFlash = 0;
  private celebrationFlash = 0;
  private anchorReadyGlow = 0;
  private sealDomeProgress = 0;
  private disposed = false;
  private cachedSkillLevels: SkillLevels | null = null;
  private readonly skillModifiers: SkillModifiers = createDefaultSkillModifiers();

  constructor(
    quality: GraphicsQuality,
    onSnapshot: (snapshot: PlateletMissionSnapshot) => void,
  ) {
    this.onSnapshot = onSnapshot;
    this.root = new THREE.Group();
    this.root.name = 'PlateletRescueMissionRoot';

    const segs = quality === 'low' ? 14 : quality === 'medium' ? 22 : 30;

    // 1. Build 2 Optional Golden vWF (von Willebrand Factor) Boost Rings for Stage 1
    const vwfMainGeo = new THREE.TorusGeometry(0.92, 0.068, 8, segs);
    const vwfCollarGeo = new THREE.TorusGeometry(0.76, 0.026, 6, segs);
    const vwfBeadGeo = new THREE.OctahedronGeometry(0.085, 0);

    const vwfMainMat = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 1.05,
      roughness: 0.2,
      metalness: 0.45,
      clearcoat: 0.8,
    });
    const vwfCollarMat = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfbbf24,
      emissiveIntensity: 0.9,
      roughness: 0.52, // >= 0.25 roughness contrast with primary ring
      metalness: 0.15,
    });
    const vwfBeadMat = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const vwfSpecs: readonly { x: number; y: number; dist: number }[] = [
      { x: -0.72, y: 0.36, dist: 76 },
      { x: 0.74, y: -0.34, dist: 38 },
    ];

    for (let i = 0; i < vwfSpecs.length; i += 1) {
      const spec = vwfSpecs[i];
      const group = new THREE.Group();
      const ringMesh = new THREE.Mesh(vwfMainGeo, vwfMainMat);
      group.add(ringMesh);

      const collarMesh = new THREE.Mesh(vwfCollarGeo, vwfCollarMat);
      group.add(collarMesh);

      const orbiterGroup = new THREE.Group();
      for (let b = 0; b < 6; b += 1) {
        const a = (b / 6) * Math.PI * 2;
        const bead = new THREE.Mesh(vwfBeadGeo, vwfBeadMat);
        bead.position.set(Math.cos(a) * 0.96, Math.sin(a) * 0.96, 0);
        orbiterGroup.add(bead);
      }
      group.add(orbiterGroup);

      group.position.set(spec.x, spec.y, -24);
      this.root.add(group);

      this.vwfRings.push({
        group,
        orbiterGroup,
        x: spec.x,
        y: spec.y,
        triggerDistanceM: spec.dist,
        collected: false,
      });
    }

    // 2. Build Composite Vessel Tear Breach Structure
    this.breachGroup = new THREE.Group();
    this.breachGroup.name = 'VesselBreachComposite';
    this.root.add(this.breachGroup);

    // 2a. Primary silhouette: Jagged torn crimson arterial wall membrane with central rupture opening
    const membraneGeo = createJaggedBreachMembraneGeometry();
    const membraneMat = new THREE.MeshPhysicalMaterial({
      color: 0x9f1239,
      emissive: 0x4c0519,
      emissiveIntensity: 0.7,
      roughness: 0.28,
      metalness: 0.05,
      clearcoat: 0.65,
      clearcoatRoughness: 0.25,
      side: THREE.DoubleSide,
    });
    const membraneMesh = new THREE.Mesh(membraneGeo, membraneMat);
    this.breachGroup.add(membraneMesh);

    // 2b. Secondary read: Matte exposed collagen sub-endothelial collar around the jagged tear
    const collagenCollarGeo = new THREE.TorusGeometry(1.74, 0.14, 8, segs + 4);
    const collagenCollarMat = new THREE.MeshStandardMaterial({
      color: 0xb45309,
      emissive: 0x7c2d12,
      emissiveIntensity: 0.65,
      roughness: 0.68, // >= 0.25 contrast against glossy crimson wall
      metalness: 0.04,
    });
    const collagenCollar = new THREE.Mesh(collagenCollarGeo, collagenCollarMat);
    collagenCollar.position.z = 0.05;
    this.breachGroup.add(collagenCollar);

    // 2c. Deep breach cavity backdrop & pulsing crimson-to-gold warning aura
    const cavityGeo = new THREE.CircleGeometry(1.86, segs);
    const cavityMat = new THREE.MeshBasicMaterial({
      color: 0x2a040e,
      transparent: true,
      opacity: 0.82,
      side: THREE.DoubleSide,
    });
    const cavityMesh = new THREE.Mesh(cavityGeo, cavityMat);
    cavityMesh.position.z = -0.26;
    this.breachGroup.add(cavityMesh);

    const cavityGlowGeo = new THREE.CircleGeometry(1.68, segs);
    this.breachCavityGlowMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const cavityGlowMesh = new THREE.Mesh(cavityGlowGeo, this.breachCavityGlowMat);
    cavityGlowMesh.position.z = -0.18;
    this.breachGroup.add(cavityGlowMesh);

    // 2d. Accent detail: 2 Pulsing Amber-Red Collagen Warning Rings
    const warnInnerGeo = new THREE.TorusGeometry(1.76, 0.046, 8, segs + 6);
    this.warningRingInnerMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.warningRingInner = new THREE.Mesh(warnInnerGeo, this.warningRingInnerMat);
    this.warningRingInner.position.z = 0.16;
    this.breachGroup.add(this.warningRingInner);

    const warnOuterGeo = new THREE.TorusGeometry(2.08, 0.036, 8, segs + 6);
    this.warningRingOuterMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.warningRingOuter = new THREE.Mesh(warnOuterGeo, this.warningRingOuterMat);
    this.warningRingOuter.position.z = 0.24;
    this.breachGroup.add(this.warningRingOuter);

    // 2e. Victory Golden Hemostasis Seal Dome (reveals when all 6 strands lock)
    const domeGeo = new THREE.IcosahedronGeometry(1.64, 2);
    this.hemostasisDomeMat = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      wireframe: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.hemostasisDome = new THREE.Mesh(domeGeo, this.hemostasisDomeMat);
    this.hemostasisDome.scale.set(1, 0.94, 0.22);
    this.hemostasisDome.position.z = 0.18;
    this.hemostasisDome.visible = false;
    this.breachGroup.add(this.hemostasisDome);

    // 3. Build InstancedMesh Stream of Leaking RBCs escaping outward through the breach
    const rbcGeo = createSmallBiconcaveRbcGeometry(
      0.19,
      quality === 'low' ? 10 : 14,
    );
    const leakRbcMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0x991b1b,
      emissiveIntensity: 0.55,
      roughness: 0.28,
      metalness: 0.04,
    });
    this.leakRbcMesh = new THREE.InstancedMesh(rbcGeo, leakRbcMat, LEAK_RBC_COUNT);
    this.leakRbcMesh.frustumCulled = false;
    for (let i = 0; i < LEAK_RBC_COUNT; i += 1) {
      this.leakParticles.push({
        seedAngle: (i * 2.399963) % (Math.PI * 2),
        seedRadius: 0.15 + ((i * 37) % 100) * 0.0115,
        progress: i / LEAK_RBC_COUNT,
        speed: 0.62 + (i % 5) * 0.14,
        flareOut: 0.65 + (i % 4) * 0.24,
        rotX: (i * 1.1) % (Math.PI * 2),
        rotY: (i * 0.8) % (Math.PI * 2),
        scale: 0.78 + (i % 5) * 0.09,
      });
      const shade = 0.86 + (i % 4) * 0.04;
      SCRATCH_COLOR.setRGB(shade, 0.12 + (i % 3) * 0.03, 0.18);
      this.leakRbcMesh.setColorAt(i, SCRATCH_COLOR);
    }
    if (this.leakRbcMesh.instanceColor) {
      this.leakRbcMesh.instanceColor.needsUpdate = true;
    }
    this.breachGroup.add(this.leakRbcMesh);

    // 4. Build InstancedMesh of Trapped RBCs forming a visible Fibrin Clot as strands seal
    const clotRbcMat = new THREE.MeshStandardMaterial({
      color: 0xdc2626,
      emissive: 0x7f1d1d,
      emissiveIntensity: 0.45,
      roughness: 0.34,
      metalness: 0.06,
    });
    this.clotRbcMesh = new THREE.InstancedMesh(rbcGeo, clotRbcMat, CLOT_RBC_TOTAL);
    this.clotRbcMesh.frustumCulled = false;
    this.clotRbcMesh.visible = false;
    for (let s = 0; s < PLATELET_STRANDS_TARGET; s += 1) {
      const pair = ANCHOR_PAIRS[s];
      for (let k = 0; k < CLOT_RBC_PER_STRAND; k += 1) {
        const t = 0.22 + (k / Math.max(1, CLOT_RBC_PER_STRAND - 1)) * 0.56;
        const jitterX = Math.sin(s * 3.1 + k * 2.4) * 0.16;
        const jitterY = Math.cos(s * 2.3 + k * 1.9) * 0.16;
        const idx = s * CLOT_RBC_PER_STRAND + k;
        this.clotRecords.push({
          strandIndex: s,
          x: THREE.MathUtils.lerp(pair.ax, pair.bx, t) + jitterX,
          y: THREE.MathUtils.lerp(pair.ay, pair.by, t) + jitterY,
          z: 0.04 + (k % 2 === 0 ? 0.08 : -0.05),
          rotX: (idx * 0.9) % (Math.PI * 2),
          rotY: (idx * 1.4) % (Math.PI * 2),
          rotZ: (idx * 0.6) % (Math.PI * 2),
          phase: idx * 0.85,
          scale: 0.88 + (k % 3) * 0.14,
        });
        SCRATCH_COLOR.setHex(k % 2 === 0 ? 0xe11d48 : 0xb91c1c);
        this.clotRbcMesh.setColorAt(idx, SCRATCH_COLOR);
      }
    }
    if (this.clotRbcMesh.instanceColor) {
      this.clotRbcMesh.instanceColor.needsUpdate = true;
    }
    this.breachGroup.add(this.clotRbcMesh);

    // 5. Build 6 Sequenced Collagen Anchor Pairs + Luminous 3D Golden Fibrin Strands
    const anchorCrystalGeo = new THREE.OctahedronGeometry(0.16, 0);
    const anchorRingGeo = new THREE.TorusGeometry(0.28, 0.032, 8, 20);
    const strandCoreGeo = new THREE.CylinderGeometry(0.034, 0.034, 1.0, 8);
    const strandGlowGeo = new THREE.CylinderGeometry(0.072, 0.072, 1.0, 8);

    const strandCoreMat = new THREE.MeshPhysicalMaterial({
      color: 0xfde047,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.35,
      roughness: 0.2,
      metalness: 0.35,
      clearcoat: 0.85,
    });
    const strandGlowMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    for (let i = 0; i < ANCHOR_PAIRS.length; i += 1) {
      const spec = ANCHOR_PAIRS[i];

      // Node A (primary collagen anchor)
      const nodeAGroup = new THREE.Group();
      nodeAGroup.position.set(spec.ax, spec.ay, 0.14);
      const nodeACrystalMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.9,
        roughness: 0.22,
        metalness: 0.25,
      });
      const nodeACrystal = new THREE.Mesh(anchorCrystalGeo, nodeACrystalMat);
      nodeAGroup.add(nodeACrystal);

      const nodeARingMat = new THREE.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const nodeARing = new THREE.Mesh(anchorRingGeo, nodeARingMat);
      nodeAGroup.add(nodeARing);
      this.breachGroup.add(nodeAGroup);

      // Node B (opposite-edge collagen anchor)
      const nodeBGroup = new THREE.Group();
      nodeBGroup.position.set(spec.bx, spec.by, 0.14);
      const nodeBCrystalMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.9,
        roughness: 0.22,
        metalness: 0.25,
      });
      const nodeBCrystal = new THREE.Mesh(anchorCrystalGeo, nodeBCrystalMat);
      nodeBGroup.add(nodeBCrystal);

      const nodeBRingMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.45,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const nodeBRing = new THREE.Mesh(anchorRingGeo, nodeBRingMat);
      nodeBGroup.add(nodeBRing);
      this.breachGroup.add(nodeBGroup);

      // Pre-oriented 3D Golden Fibrin Strand stretching tightly from Node A to Node B
      _nodeAVec.set(spec.ax, spec.ay, 0.12);
      _nodeBVec.set(spec.bx, spec.by, 0.12);
      _midVec.copy(_nodeAVec).add(_nodeBVec).multiplyScalar(0.5);
      SCRATCH_VEC3.copy(_nodeBVec).sub(_nodeAVec);
      const strandLength = SCRATCH_VEC3.length();
      SCRATCH_VEC3.normalize();

      const strandGroup = new THREE.Group();
      strandGroup.position.copy(_midVec);
      strandGroup.quaternion.setFromUnitVectors(_upVec, SCRATCH_VEC3);

      const strandCoreMesh = new THREE.Mesh(strandCoreGeo, strandCoreMat);
      strandGroup.add(strandCoreMesh);
      const strandGlowMesh = new THREE.Mesh(strandGlowGeo, strandGlowMat);
      strandGroup.add(strandGlowMesh);

      strandGroup.visible = false;
      this.breachGroup.add(strandGroup);

      this.anchorPairs.push({
        spec,
        nodeAGroup,
        nodeACrystalMat,
        nodeARing,
        nodeARingMat,
        nodeBGroup,
        nodeBCrystalMat,
        nodeBRing,
        nodeBRingMat,
        strandGroup,
        strandCoreMesh,
        strandGlowMesh,
        strandLength,
        sealed: false,
        snapProgress: 0,
      });
    }

    // 6. Active Anchor Pair Guide Beads (luminous gold-cyan preview across active tear gap)
    const guideGeo = new THREE.OctahedronGeometry(0.068, 0);
    this.guideMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.guideMesh = new THREE.InstancedMesh(
      guideGeo,
      this.guideMat,
      GUIDE_BEAD_COUNT,
    );
    this.guideMesh.frustumCulled = false;
    this.guideMesh.visible = false;
    for (let i = 0; i < GUIDE_BEAD_COUNT; i += 1) {
      const tNorm = i / Math.max(1, GUIDE_BEAD_COUNT - 1);
      SCRATCH_COLOR.copy(_goldSealColor).lerp(_cyanActiveColor, tNorm);
      this.guideMesh.setColorAt(i, SCRATCH_COLOR);
    }
    if (this.guideMesh.instanceColor) {
      this.guideMesh.instanceColor.needsUpdate = true;
    }
    this.breachGroup.add(this.guideMesh);

    // 7. Golden Radial Particle Burst Pool
    const burstGeo = new THREE.OctahedronGeometry(0.085, 0);
    this.burstMat = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.burstMesh = new THREE.InstancedMesh(
      burstGeo,
      this.burstMat,
      BURST_PARTICLE_COUNT,
    );
    this.burstMesh.frustumCulled = false;
    this.burstMesh.visible = false;
    this.root.add(this.burstMesh);

    for (let i = 0; i < BURST_PARTICLE_COUNT; i += 1) {
      this.burstParticles.push({
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        scale: 1,
      });
    }

    this.resetAndStart();
  }

  private refreshSkillModifiers(): void {
    const latest = gameStore.getState().skillLevels;
    if (this.cachedSkillLevels !== latest) {
      this.cachedSkillLevels = latest;
      fillSkillModifiers(latest, this.skillModifiers);
    }
  }

  public resetAndStart(): void {
    this.refreshSkillModifiers();
    this.status = 'playing';
    this.stage = 'rush_to_breach';
    this.timeRemaining =
      PLATELET_MISSION_INITIAL_TIME_SEC + this.skillModifiers.bonusSeconds;
    this.bloodVolume = 100;
    this.distanceToBreach = PLATELET_BREACH_INITIAL_DISTANCE_M;
    this.strandsConnected = 0;
    this.activeNodeIndex = 0;
    this.inAnchorRange = false;
    this.score = 0;
    this.stars = 0;
    this.elapsed = 0;
    this.snapshotAccum = 0;
    this.boostTimer = 0;
    this.snapLungeTimer = 0;
    this.warningFlash = 0;
    this.celebrationFlash = 0;
    this.anchorReadyGlow = 0;
    this.sealDomeProgress = 0;
    this.burstAge = 99;
    this.burstMesh.visible = false;
    this.hemostasisDome.visible = false;
    this.hemostasisDomeMat.opacity = 0;
    this.clotRbcMesh.visible = false;
    this.guideMesh.visible = false;

    for (let i = 0; i < this.vwfRings.length; i += 1) {
      const r = this.vwfRings[i];
      r.collected = false;
      r.group.visible = true;
      r.group.scale.setScalar(1);
    }

    for (let i = 0; i < this.anchorPairs.length; i += 1) {
      const pair = this.anchorPairs[i];
      pair.sealed = false;
      pair.snapProgress = 0;
      pair.strandGroup.visible = false;
      pair.nodeAGroup.visible = false;
      pair.nodeBGroup.visible = false;
    }

    this.breachGroup.position.set(
      0,
      0,
      BREACH_HOLD_Z - BREACH_APPROACH_SPAN_Z,
    );

    this.setFeedback(
      'به سمت محل پارگی رگ هجوم ببر!',
      'Rush to the bleeding vessel tear!',
    );
    this.emitSnapshot();
  }

  private setFeedback(fa: string, en: string): void {
    this.feedbackTextFa = fa;
    this.feedbackTextEn = en;
    this.feedbackTimer = FEEDBACK_DURATION_SEC;
  }

  private triggerBurst(
    originX: number,
    originY: number,
    originZ: number,
    colorHex: number,
    speed = 5.4,
  ): void {
    SCRATCH_COLOR.setHex(colorHex);
    this.burstMat.color.copy(SCRATCH_COLOR);
    this.burstMat.opacity = 0.96;
    this.burstAge = 0;
    this.burstDuration = 0.54;
    this.burstMesh.visible = true;

    for (let i = 0; i < BURST_PARTICLE_COUNT; i += 1) {
      const p = this.burstParticles[i];
      const theta = (i / BURST_PARTICLE_COUNT) * Math.PI * 2;
      const phi = ((i % 5) - 2) * 0.35;
      const radialSpeed = speed * (0.6 + (i % 4) * 0.16);
      p.x = originX;
      p.y = originY;
      p.z = originZ;
      p.vx = Math.cos(theta) * Math.cos(phi) * radialSpeed;
      p.vy = Math.sin(theta) * Math.cos(phi) * radialSpeed;
      p.vz = Math.sin(phi) * radialSpeed * 0.6;
      p.scale = 0.78 + (i % 3) * 0.34;
    }
  }

  private emitSnapshot(): void {
    if (this.disposed) return;
    this.onSnapshot({
      status: this.status,
      stage: this.stage,
      timeRemaining: Math.round(this.timeRemaining * 10) / 10,
      bloodVolume: Math.round(this.bloodVolume),
      distanceToBreach: Math.max(0, Math.round(this.distanceToBreach)),
      strandsConnected: this.strandsConnected,
      strandsTarget: PLATELET_STRANDS_TARGET,
      activeNodeIndex: Math.min(
        this.activeNodeIndex,
        PLATELET_STRANDS_TARGET - 1,
      ),
      inAnchorRange: this.inAnchorRange,
      score: this.score,
      stars: this.stars,
      feedbackTextFa: this.feedbackTextFa,
      feedbackTextEn: this.feedbackTextEn,
    });
  }

  private sealActiveStrand(): void {
    if (this.activeNodeIndex >= this.anchorPairs.length) return;
    const pair = this.anchorPairs[this.activeNodeIndex];
    if (pair.sealed) return;

    pair.sealed = true;
    pair.snapProgress = 0.01;
    pair.strandGroup.visible = true;

    this.strandsConnected += 1;
    this.activeNodeIndex = Math.min(
      this.strandsConnected,
      PLATELET_STRANDS_TARGET - 1,
    );
    this.score += 180;
    this.timeRemaining = Math.min(99, this.timeRemaining + 2.0);
    this.snapLungeTimer = 0.26;
    this.celebrationFlash = 1.0;

    // Trigger golden burst right at the newly woven fibrin strand midpoint
    const midX = (pair.spec.ax + pair.spec.bx) * 0.5;
    const midY = (pair.spec.ay + pair.spec.by) * 0.5;
    this.triggerBurst(midX, midY, this.breachGroup.position.z + 0.16, 0xfde047, 5.8);

    if (this.strandsConnected >= PLATELET_STRANDS_TARGET) {
      // All 6 strands sealed -> Hemostasis Victory!
      this.status = 'victory';
      this.inAnchorRange = false;
      this.guideMesh.visible = false;
      this.hemostasisDome.visible = true;
      this.sealDomeProgress = 0.01;
      this.score += Math.round(this.timeRemaining * 10 + this.bloodVolume * 3);

      if (this.bloodVolume >= 75 && this.timeRemaining >= 18) {
        this.stars = 3;
      } else if (this.bloodVolume >= 45) {
        this.stars = 2;
      } else {
        this.stars = 1;
      }

      this.setFeedback('خونریزی مهار شد!', 'Hemorrhage Sealed!');
      this.triggerBurst(0, 0, this.breachGroup.position.z + 0.24, 0xfbbf24, 7.6);
    } else {
      this.setFeedback(
        'رشته فیبرین بسته شد! +180 · +2s',
        'Fibrin Strand Sealed! +180 · +2s',
      );
    }
  }

  /**
   * Per-frame zero-allocation update called from cellularHeroScene.ts.
   */
  public update(
    dt: number,
    heroPos: THREE.Vector3,
    travelDelta: number,
    isAbilityActive: boolean,
    abilityJustTriggered: boolean,
    assistSnapTriggered: boolean,
    outEffect: PlateletMissionFrameEffect,
  ): void {
    if (this.disposed) return;
    this.refreshSkillModifiers();
    const safeDt = Math.min(Math.max(dt, 0), 0.1);
    this.elapsed += safeDt;

    // Decay transient FX timers
    if (this.boostTimer > 0) {
      this.boostTimer = Math.max(0, this.boostTimer - safeDt);
    }
    if (this.snapLungeTimer > 0) {
      this.snapLungeTimer = Math.max(0, this.snapLungeTimer - safeDt);
    }
    if (this.warningFlash > 0) {
      this.warningFlash = Math.max(0, this.warningFlash - safeDt * 2.2);
    }
    if (this.celebrationFlash > 0) {
      this.celebrationFlash = Math.max(0, this.celebrationFlash - safeDt * 2.3);
    }

    this.updateBurstParticles(safeDt);

    let needsImmediateSnapshot = false;

    if (this.feedbackTimer > 0) {
      this.feedbackTimer -= safeDt;
      if (this.feedbackTimer <= 0) {
        this.feedbackTimer = 0;
        if (this.feedbackTextFa !== '' || this.feedbackTextEn !== '') {
          this.feedbackTextFa = '';
          this.feedbackTextEn = '';
          needsImmediateSnapshot = true;
        }
      }
    }

    // Animate already-sealed fibrin strands smoothly to full tension
    for (let i = 0; i < this.anchorPairs.length; i += 1) {
      const pair = this.anchorPairs[i];
      if (pair.sealed && pair.snapProgress < 1) {
        pair.snapProgress = Math.min(1, pair.snapProgress + safeDt / STRAND_SNAP_ANIM_SEC);
      }
      if (pair.sealed) {
        const overshoot =
          pair.snapProgress < 1
            ? Math.sin(pair.snapProgress * Math.PI) * 0.24
            : 0;
        const radialScale = 1 + overshoot;
        const lenScale = Math.max(0.05, pair.snapProgress) * pair.strandLength;
        pair.strandCoreMesh.scale.set(radialScale, lenScale, radialScale);
        pair.strandGlowMesh.scale.set(radialScale * 1.15, lenScale, radialScale * 1.15);
      }
    }

    // Animate golden Hemostasis Victory Dome
    if (this.hemostasisDome.visible) {
      this.sealDomeProgress = Math.min(1, this.sealDomeProgress + safeDt * 2.4);
      const easeOut = 1 - Math.pow(1 - this.sealDomeProgress, 3);
      this.hemostasisDome.scale.set(
        0.55 + easeOut * 0.5,
        0.5 + easeOut * 0.46,
        0.22,
      );
      this.hemostasisDome.rotation.z = this.elapsed * 0.55;
      this.hemostasisDomeMat.opacity =
        easeOut * (0.42 + Math.sin(this.elapsed * 4.2) * 0.1);
    }

    if (this.status === 'playing') {
      // 1. Countdown Timer
      this.timeRemaining = Math.max(0, this.timeRemaining - safeDt);

      // 2. Stage-specific gameplay logic
      if (this.stage === 'rush_to_breach') {
        this.inAnchorRange = false;

        // Advance Platelet closer to the bleeding tear
        const distStep = Math.max(0, travelDelta * METERS_PER_TUNNEL_UNIT);
        this.distanceToBreach = Math.max(0, this.distanceToBreach - distStep);

        // Drain blood volume continuously while the tear is unsealed (mitigated by lung_capacity / hemostasis skill)
        this.bloodVolume = Math.max(
          0,
          this.bloodVolume -
            STAGE1_BLOOD_DRAIN_PER_SEC *
              this.skillModifiers.drainReductionMult *
              safeDt,
        );

        // Move Vessel Breach smoothly down the vessel corridor toward BREACH_HOLD_Z
        const approachRatio = THREE.MathUtils.clamp(
          this.distanceToBreach / PLATELET_BREACH_INITIAL_DISTANCE_M,
          0,
          1,
        );
        this.breachGroup.position.z =
          BREACH_HOLD_Z - approachRatio * BREACH_APPROACH_SPAN_Z;

        // Update 2 optional golden vWF Boost Rings along the corridor
        for (let i = 0; i < this.vwfRings.length; i += 1) {
          const ring = this.vwfRings[i];
          if (ring.collected) {
            ring.group.visible = false;
            continue;
          }

          const relDistM = this.distanceToBreach - ring.triggerDistanceM;
          const ringZ = -relDistM * 0.46;
          ring.group.position.set(ring.x, ring.y, ringZ);
          ring.group.visible = ringZ > -38 && ringZ < 4.5;

          if (ring.group.visible) {
            ring.orbiterGroup.rotation.z = this.elapsed * 2.8 + i * 1.4;
            const pulse = 1 + Math.sin(this.elapsed * 6.5 + i) * 0.06;
            ring.group.scale.setScalar(pulse);

            // Check ring pass collision
            const distXY = Math.hypot(heroPos.x - ring.x, heroPos.y - ring.y);
            if (Math.abs(ringZ - heroPos.z) <= 1.25 && distXY <= 1.32) {
              ring.collected = true;
              ring.group.visible = false;
              this.boostTimer = VWF_BOOST_DURATION_SEC;
              this.score += 100;
              this.celebrationFlash = 0.92;
              this.triggerBurst(ring.x, ring.y, heroPos.z - 0.3, 0xfde047, 5.2);
              this.setFeedback(
                'توربو فاکتور vWF! +100',
                'vWF Speed Boost! +100',
              );
              needsImmediateSnapshot = true;
            }
          }
        }

        // Transition to Stage 2 once Platelet reaches the Vessel Breach!
        if (this.distanceToBreach <= 0) {
          this.stage = 'fibrin_weave';
          this.distanceToBreach = 0;
          this.boostTimer = 0;
          this.breachGroup.position.z = BREACH_HOLD_Z;

          for (let i = 0; i < this.vwfRings.length; i += 1) {
            this.vwfRings[i].group.visible = false;
          }
          for (let i = 0; i < this.anchorPairs.length; i += 1) {
            this.anchorPairs[i].nodeAGroup.visible = true;
            this.anchorPairs[i].nodeBGroup.visible = true;
          }

          this.celebrationFlash = 0.78;
          this.setFeedback(
            'محل پارگی پیدا شد! شبکه فیبرین را بباف!',
            'Breach Reached! Weave the Fibrin Mesh!',
          );
          needsImmediateSnapshot = true;
        }
      } else {
        // Stage 2: Rapid Fibrin Mesh Puzzle right at the bleeding breach
        this.breachGroup.position.z = THREE.MathUtils.damp(
          this.breachGroup.position.z,
          BREACH_HOLD_Z,
          8.0,
          safeDt,
        );

        // Bleeding rate drops proportionally with each anchored fibrin strand!
        const openFraction = Math.max(
          0,
          1 - this.strandsConnected / PLATELET_STRANDS_TARGET,
        );
        const currentDrain =
          STAGE2_BASE_BLOOD_DRAIN_PER_SEC *
          openFraction *
          this.skillModifiers.drainReductionMult;
        this.bloodVolume = Math.max(0, this.bloodVolume - currentDrain * safeDt);

        const prevInRange = this.inAnchorRange;
        const activePair = this.anchorPairs[this.activeNodeIndex];

        if (activePair && !activePair.sealed) {
          const distA = Math.hypot(
            heroPos.x - activePair.spec.ax,
            heroPos.y - activePair.spec.ay,
          );
          const distB = Math.hypot(
            heroPos.x - activePair.spec.bx,
            heroPos.y - activePair.spec.by,
          );
          const midX = (activePair.spec.ax + activePair.spec.bx) * 0.5;
          const midY = (activePair.spec.ay + activePair.spec.by) * 0.5;
          const distMid = Math.hypot(heroPos.x - midX, heroPos.y - midY);
          const minNodeDist = Math.min(distA, distB);

          const anchorRangeXY =
            ANCHOR_RANGE_XY * this.skillModifiers.plateletRangeMult;
          const anchorCollideXY =
            ANCHOR_ACTIVE_COLLIDE_XY * this.skillModifiers.plateletRangeMult;
          const anchorMidRangeXY =
            ANCHOR_MIDPOINT_RANGE_XY * this.skillModifiers.plateletRangeMult;

          this.inAnchorRange =
            minNodeDist <= anchorRangeXY || distMid <= anchorMidRangeXY;

          // Guide beads flowing between the active glowing collagen anchor pair
          this.guideMesh.visible = true;
          for (let b = 0; b < GUIDE_BEAD_COUNT; b += 1) {
            const flowT =
              ((b / GUIDE_BEAD_COUNT) + (this.elapsed * 0.85) % 1) % 1;
            const t = 0.1 + flowT * 0.8;
            _guideDummy.position.set(
              THREE.MathUtils.lerp(activePair.spec.ax, activePair.spec.bx, t),
              THREE.MathUtils.lerp(activePair.spec.ay, activePair.spec.by, t),
              0.16,
            );
            const pulse = Math.sin(flowT * Math.PI);
            _guideDummy.scale.setScalar(
              (0.55 + pulse * 0.9) * (this.inAnchorRange ? 1.32 : 1.0),
            );
            _guideDummy.rotation.set(this.elapsed * 3.2 + b, this.elapsed * 2.4, 0);
            _guideDummy.updateMatrix();
            this.guideMesh.setMatrixAt(b, _guideDummy.matrix);
          }
          this.guideMesh.instanceMatrix.needsUpdate = true;

          // Evaluate snap triggers:
          // (a) Ability pressed while inAnchorRange,
          // (b) Colliding with active anchor node while Fibrin Anchor ability is active, OR
          // (c) Fast touch-puzzle assist button tapped in HUD while Platelet is at the wound
          const snapByAbilityPress = abilityJustTriggered && this.inAnchorRange;
          const snapByActiveCollision =
            isAbilityActive &&
            (minNodeDist <= anchorCollideXY ||
              distMid <= anchorMidRangeXY * 0.9);
          const snapByHudAssist =
            assistSnapTriggered && Math.hypot(heroPos.x, heroPos.y) <= 2.35;

          if (snapByAbilityPress || snapByActiveCollision || snapByHudAssist) {
            this.sealActiveStrand();
            needsImmediateSnapshot = true;
          }
        } else {
          this.inAnchorRange = false;
          this.guideMesh.visible = false;
        }

        if (prevInRange !== this.inAnchorRange) {
          needsImmediateSnapshot = true;
        }
      }

      // Low Blood Volume warning flash (< 40%)
      if (this.bloodVolume < 40) {
        this.warningFlash = Math.max(
          this.warningFlash,
          0.38 + Math.sin(this.elapsed * 8.5) * 0.28,
        );
      }

      // Check defeat conditions (only if victory wasn't just achieved)
      if (
        this.status === 'playing' &&
        (this.bloodVolume <= 0 || this.timeRemaining <= 0)
      ) {
        this.status = 'timeout';
        this.stars = 0;
        this.inAnchorRange = false;
        this.guideMesh.visible = false;
        this.warningFlash = 1.0;
        if (this.bloodVolume <= 0) {
          this.setFeedback('حجم خون بحرانی شد!', 'Critical Blood Loss!');
        } else {
          this.setFeedback('زمان تمام شد!', 'Time Expired!');
        }
        needsImmediateSnapshot = true;
      }
    }

    // 3. Update Anchor Node Visuals, Warning Rings, Leaking RBCs & Trapped Clot RBCs
    this.updateBreachVisuals(safeDt);

    this.anchorReadyGlow = THREE.MathUtils.damp(
      this.anchorReadyGlow,
      this.inAnchorRange ? 1 : 0,
      9.5,
      safeDt,
    );

    // 4. Throttled UI Snapshot Dispatch (~7 Hz or instant on discrete event)
    this.snapshotAccum += safeDt;
    if (needsImmediateSnapshot || this.snapshotAccum >= UI_SNAPSHOT_INTERVAL_SEC) {
      this.snapshotAccum = 0;
      if (this.status === 'playing' || needsImmediateSnapshot) {
        this.emitSnapshot();
      }
    }

    // 5. Write zero-allocation frame effects for cellularHeroScene
    const boostFactor =
      this.boostTimer > 0 ? this.boostTimer / VWF_BOOST_DURATION_SEC : 0;
    const snapFactor = this.snapLungeTimer > 0 ? this.snapLungeTimer / 0.26 : 0;

    outEffect.holdTunnelScroll = this.stage === 'fibrin_weave';
    outEffect.speedModifier =
      this.stage === 'rush_to_breach' ? boostFactor * 9.2 : 0;
    outEffect.lungeOffsetZ =
      this.stage === 'rush_to_breach'
        ? -boostFactor * 0.58
        : -snapFactor * 0.36;
    outEffect.warningFlash = this.warningFlash;
    outEffect.celebrationFlash = this.celebrationFlash;
    outEffect.anchorReadyGlow = this.anchorReadyGlow;
    outEffect.isPlaying = this.status === 'playing';
  }

  private updateBreachVisuals(dt: number): void {
    const sealRatio = this.strandsConnected / PLATELET_STRANDS_TARGET;
    const bleedRatio = Math.max(0, 1 - sealRatio);

    // Warning rings pulse fast amber-red while bleeding, calm golden glow when sealed
    const warnPulse = 0.5 + 0.5 * Math.sin(this.elapsed * (4.5 + bleedRatio * 4.5));
    SCRATCH_COLOR.copy(_crimsonAlertColor)
      .lerp(_amberWarnColor, warnPulse)
      .lerp(_goldSealColor, sealRatio);
    this.warningRingInnerMat.color.copy(SCRATCH_COLOR);
    this.warningRingInnerMat.opacity = 0.45 + 0.42 * warnPulse;
    this.warningRingInner.rotation.z = this.elapsed * (0.45 + bleedRatio * 0.8);
    this.warningRingInner.scale.setScalar(1 + warnPulse * 0.045 * bleedRatio);

    SCRATCH_COLOR.copy(_amberWarnColor)
      .lerp(_crimsonAlertColor, warnPulse)
      .lerp(_goldSealColor, sealRatio);
    this.warningRingOuterMat.color.copy(SCRATCH_COLOR);
    this.warningRingOuterMat.opacity = 0.35 + 0.35 * (1 - warnPulse);
    this.warningRingOuter.rotation.z = -this.elapsed * (0.35 + bleedRatio * 0.65);
    this.warningRingOuter.scale.setScalar(1 + (1 - warnPulse) * 0.06 * bleedRatio);

    SCRATCH_COLOR.copy(_crimsonAlertColor).lerp(_goldSealColor, sealRatio);
    this.breachCavityGlowMat.color.copy(SCRATCH_COLOR);
    this.breachCavityGlowMat.opacity = 0.16 + 0.18 * bleedRatio + sealRatio * 0.12;

    // Update 6 anchor pairs in Stage 2
    if (this.stage === 'fibrin_weave') {
      for (let i = 0; i < this.anchorPairs.length; i += 1) {
        const pair = this.anchorPairs[i];
        const isActive =
          this.status === 'playing' && !pair.sealed && i === this.activeNodeIndex;

        if (pair.sealed) {
          pair.nodeACrystalMat.color.copy(_goldSealColor);
          pair.nodeACrystalMat.emissive.copy(_amberWarnColor);
          pair.nodeACrystalMat.emissiveIntensity = 1.1;
          pair.nodeARingMat.color.copy(_goldSealColor);
          pair.nodeARingMat.opacity = 0.55;
          pair.nodeAGroup.scale.setScalar(0.84);

          pair.nodeBCrystalMat.color.copy(_goldSealColor);
          pair.nodeBCrystalMat.emissive.copy(_amberWarnColor);
          pair.nodeBCrystalMat.emissiveIntensity = 1.1;
          pair.nodeBRingMat.color.copy(_goldSealColor);
          pair.nodeBRingMat.opacity = 0.55;
          pair.nodeBGroup.scale.setScalar(0.84);
        } else if (isActive) {
          const activePulse = 0.5 + 0.5 * Math.sin(this.elapsed * 9.5);
          const scaleBoost =
            (this.inAnchorRange ? 1.38 : 1.16) + activePulse * 0.22;

          SCRATCH_COLOR.copy(_goldSealColor).lerp(
            _cyanActiveColor,
            activePulse * 0.55,
          );
          pair.nodeACrystalMat.color.copy(SCRATCH_COLOR);
          pair.nodeACrystalMat.emissive.copy(_goldSealColor);
          pair.nodeACrystalMat.emissiveIntensity = this.inAnchorRange ? 2.0 : 1.55;
          pair.nodeARingMat.color.copy(
            this.inAnchorRange ? _goldSealColor : _cyanActiveColor,
          );
          pair.nodeARingMat.opacity = 0.95;
          pair.nodeAGroup.scale.setScalar(scaleBoost);
          pair.nodeAGroup.rotation.z = this.elapsed * 2.8;
          pair.nodeARing.scale.setScalar(1.1 + activePulse * 0.28);

          pair.nodeBCrystalMat.color.copy(SCRATCH_COLOR);
          pair.nodeBCrystalMat.emissive.copy(_cyanActiveColor);
          pair.nodeBCrystalMat.emissiveIntensity = this.inAnchorRange ? 1.85 : 1.35;
          pair.nodeBRingMat.color.copy(
            this.inAnchorRange ? _goldSealColor : _cyanActiveColor,
          );
          pair.nodeBRingMat.opacity = 0.88;
          pair.nodeBGroup.scale.setScalar(scaleBoost * 0.94);
          pair.nodeBGroup.rotation.z = -this.elapsed * 2.8;
          pair.nodeBRing.scale.setScalar(1.05 + activePulse * 0.24);
        } else {
          pair.nodeACrystalMat.color.copy(_dimAmberColor);
          pair.nodeACrystalMat.emissive.copy(_dimAmberColor);
          pair.nodeACrystalMat.emissiveIntensity = 0.4;
          pair.nodeARingMat.color.copy(_amberWarnColor);
          pair.nodeARingMat.opacity = 0.22;
          pair.nodeAGroup.scale.setScalar(0.62);

          pair.nodeBCrystalMat.color.copy(_dimAmberColor);
          pair.nodeBCrystalMat.emissive.copy(_dimAmberColor);
          pair.nodeBCrystalMat.emissiveIntensity = 0.4;
          pair.nodeBRingMat.color.copy(_amberWarnColor);
          pair.nodeBRingMat.opacity = 0.22;
          pair.nodeBGroup.scale.setScalar(0.62);
        }
      }
    }

    // Update InstancedMesh Leaking RBC Hemorrhage Stream
    const activeLeakCount = Math.round(LEAK_RBC_COUNT * bleedRatio);
    this.leakRbcMesh.visible = activeLeakCount > 0;
    if (this.leakRbcMesh.visible) {
      for (let i = 0; i < LEAK_RBC_COUNT; i += 1) {
        const p = this.leakParticles[i];
        if (i >= activeLeakCount) {
          _leakDummy.scale.setScalar(0.0001);
          _leakDummy.position.set(0, 0, -5);
          _leakDummy.updateMatrix();
          this.leakRbcMesh.setMatrixAt(i, _leakDummy.matrix);
          continue;
        }

        p.progress =
          (p.progress + dt * p.speed * (0.45 + bleedRatio * 0.85)) % 1;
        const t = p.progress;
        // Start near the vessel lumen side of the tear and jet outward through the rupture (-Z & radially out)
        const swirlAngle = p.seedAngle + t * 1.4;
        const rad = p.seedRadius + t * t * (1.25 + p.flareOut);
        const z = 0.45 - t * 4.8;

        _leakDummy.position.set(
          Math.cos(swirlAngle) * rad,
          Math.sin(swirlAngle) * rad,
          z,
        );
        _leakDummy.rotation.set(
          p.rotX + this.elapsed * 3.4,
          p.rotY + this.elapsed * 2.7,
          swirlAngle,
        );
        const fade = Math.sin(t * Math.PI);
        _leakDummy.scale.setScalar(p.scale * Math.max(0.08, fade));
        _leakDummy.updateMatrix();
        this.leakRbcMesh.setMatrixAt(i, _leakDummy.matrix);
      }
      this.leakRbcMesh.instanceMatrix.needsUpdate = true;
    }

    // Update InstancedMesh Trapped Fibrin Clot RBCs (4 trapped per sealed strand)
    if (this.strandsConnected > 0) {
      this.clotRbcMesh.visible = true;
      for (let i = 0; i < this.clotRecords.length; i += 1) {
        const rec = this.clotRecords[i];
        if (rec.strandIndex >= this.strandsConnected) {
          _clotDummy.scale.setScalar(0.0001);
          _clotDummy.position.set(0, 0, -4);
          _clotDummy.updateMatrix();
          this.clotRbcMesh.setMatrixAt(i, _clotDummy.matrix);
          continue;
        }

        const pair = this.anchorPairs[rec.strandIndex];
        const popScale = Math.min(1, pair.snapProgress * 1.25);
        const wobble = Math.sin(this.elapsed * 3.8 + rec.phase) * 0.032;
        _clotDummy.position.set(
          rec.x + wobble,
          rec.y - wobble * 0.7,
          rec.z,
        );
        _clotDummy.rotation.set(
          rec.rotX + Math.sin(this.elapsed * 2.1 + rec.phase) * 0.16,
          rec.rotY + Math.cos(this.elapsed * 1.8 + rec.phase) * 0.16,
          rec.rotZ,
        );
        _clotDummy.scale.setScalar(rec.scale * Math.max(0.05, popScale));
        _clotDummy.updateMatrix();
        this.clotRbcMesh.setMatrixAt(i, _clotDummy.matrix);
      }
      this.clotRbcMesh.instanceMatrix.needsUpdate = true;
    } else if (this.clotRbcMesh.visible) {
      this.clotRbcMesh.visible = false;
    }
  }

  private updateBurstParticles(dt: number): void {
    if (this.burstAge >= this.burstDuration) {
      if (this.burstMesh.visible) {
        this.burstMesh.visible = false;
      }
      return;
    }

    this.burstAge += dt;
    const progress = THREE.MathUtils.clamp(
      this.burstAge / this.burstDuration,
      0,
      1,
    );
    const fade = 1 - progress;
    this.burstMat.opacity = fade * 0.96;

    for (let i = 0; i < BURST_PARTICLE_COUNT; i += 1) {
      const p = this.burstParticles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const drag = Math.exp(-3.8 * dt);
      p.vx *= drag;
      p.vy *= drag;
      p.vz *= drag;

      _burstDummy.position.set(p.x, p.y, p.z);
      _burstDummy.rotation.set(
        this.elapsed * 5.0 + i,
        this.elapsed * 3.8 + i * 0.4,
        0,
      );
      _burstDummy.scale.setScalar(p.scale * Math.max(0.05, fade));
      _burstDummy.updateMatrix();
      this.burstMesh.setMatrixAt(i, _burstDummy.matrix);
    }
    this.burstMesh.instanceMatrix.needsUpdate = true;
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    if (this.root.parent) {
      this.root.parent.remove(this.root);
    }
    disposeObject3D(this.root);
  }
}
