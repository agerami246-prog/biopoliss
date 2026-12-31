import * as THREE from 'three';
import { type GraphicsQuality, gameStore } from '../store/gameStore';
import {
  SCRATCH_COLOR,
  SCRATCH_VEC3,
  disposeObject3D,
} from '../scene/memoryUtils';
import {
  type MissionStatus,
  WAVE_DEFENSE_CLEAR_BONUS,
  WAVE_DEFENSE_INTERMISSION_SEC,
  WAVE_DEFENSE_ORGAN_RECOVERY_PCT,
  WAVE_DEFENSE_TOTAL_WAVES,
  type WaveDefenseMissionFrameEffect,
  type WaveDefenseSnapshot,
} from './missionTypes';
import {
  type SkillLevels,
  type SkillModifiers,
  computeSkillModifiers,
  createDefaultSkillModifiers,
  fillSkillModifiers,
} from './skillTree';

const VESSEL_LANE_RADIUS = 1.78;
const TUNNEL_LOOP_BEHIND_Z = 3.2;
const TUNNEL_RESPAWN_AHEAD_Z = -17.5;
const TUNNEL_MAX_DEPTH_Z = -25.0;

const UI_SNAPSHOT_INTERVAL_SEC = 0.14; // ~7 Hz throttled UI snapshots
const FEEDBACK_DURATION_SEC = 1.85;
const COMBO_WINDOW_SEC = 7.5;
const ENGULF_DURATION_SEC = 0.34;
const ARMOR_CRACK_GRACE_SEC = 0.65;

const STRIKE_RANGE_3D = 4.4;
const PULSE_COLLISION_RANGE_3D = 2.65;
const BURST_PARTICLE_COUNT = 30;
const TRAIL_BEAD_COUNT = 7;

// Pre-allocated module-scoped scratch helpers (ZERO per-frame GC allocations)
const _burstDummy = new THREE.Object3D();
const _trailDummy = new THREE.Object3D();
const _upVec = new THREE.Vector3(0, 1, 0);
const _beaconCyanColor = new THREE.Color(0x38bdf8);
const _beaconAmberColor = new THREE.Color(0xfbbf24);
const _beaconEmeraldColor = new THREE.Color(0x10b981);

const PHI = (1 + Math.sqrt(5)) * 0.5;
const VIRUS_SPIKE_DIRS: readonly [number, number, number][] = [
  [-1, PHI, 0],
  [1, PHI, 0],
  [-1, -PHI, 0],
  [1, -PHI, 0],
  [0, -1, PHI],
  [0, 1, PHI],
  [0, -1, -PHI],
  [0, 1, -PHI],
  [PHI, 0, -1],
  [PHI, 0, 1],
  [-PHI, 0, -1],
  [-PHI, 0, 1],
];

const LANE_SPAWN_OFFSETS: readonly [number, number][] = [
  [-0.86, 0.54],
  [0.92, -0.44],
  [-0.48, -0.88],
  [0.74, 0.78],
  [0.08, 0.96],
  [-0.95, -0.18],
];

interface WaveSpec {
  waveNumber: number;
  titleFa: string;
  titleEn: string;
  drainPerThreatPerSec: number;
  rhinoCount: number;
  fluCount: number;
  bacteriaCount: number;
  armoredCount: number;
  speedScale: number;
}

const WAVE_SPECS: readonly WaveSpec[] = [
  {
    waveNumber: 1,
    titleFa: 'سرماخوردگی ساده',
    titleEn: 'Common Cold',
    drainPerThreatPerSec: 0.65,
    rhinoCount: 4,
    fluCount: 0,
    bacteriaCount: 0,
    armoredCount: 0,
    speedScale: 1.0,
  },
  {
    waveNumber: 2,
    titleFa: 'آنفولانزای فصلی',
    titleEn: 'Seasonal Flu',
    drainPerThreatPerSec: 0.72,
    rhinoCount: 0,
    fluCount: 5,
    bacteriaCount: 0,
    armoredCount: 0,
    speedScale: 1.08,
  },
  {
    waveNumber: 3,
    titleFa: 'عفونت حاد باکتریایی',
    titleEn: 'Acute Bacterial Infection',
    drainPerThreatPerSec: 0.76,
    rhinoCount: 0,
    fluCount: 0,
    bacteriaCount: 4,
    armoredCount: 2,
    speedScale: 1.05,
  },
  {
    waveNumber: 4,
    titleFa: 'موج ترکیبی حاد',
    titleEn: 'Severe Mixed Sepsis Wave',
    drainPerThreatPerSec: 0.64,
    rhinoCount: 3,
    fluCount: 4,
    bacteriaCount: 0,
    armoredCount: 2,
    speedScale: 1.18,
  },
];

type WavePathogenKind =
  | 'rhinovirus'
  | 'flu_virus'
  | 'bacteria'
  | 'armored_bacteria';

type PathogenLifecycle = 'inactive' | 'alive' | 'engulfing' | 'eliminated';

interface WavePathogenEntity {
  kind: WavePathogenKind;
  group: THREE.Group;
  armorGroup: THREE.Group | null;
  flagella: THREE.Mesh[];
  haloMesh: THREE.Mesh;
  hp: number;
  maxHp: number;
  hitGraceTimer: number;
  x: number;
  y: number;
  z: number;
  anchorX: number;
  anchorY: number;
  phase: number;
  baseWeaveSpeed: number;
  weaveSpeed: number;
  baseWeaveAmp: number;
  weaveAmp: number;
  baseSwimSpeed: number;
  swimSpeed: number;
  lifecycle: PathogenLifecycle;
  engulfProgress: number;
  captureX: number;
  captureY: number;
  captureZ: number;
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
 * Phase 67: Procedural 3D 4-Wave Escalating Pathogen Defense Engine (Neutrophil / WBC).
 *
 * Wave 1: Common Cold (4 Rhinoviruses, 1 HP, gentle drift)
 * Wave 2: Seasonal Flu (5 Crimson-Amber Spiked Viruses, 1 HP, agile weave)
 * Wave 3: Acute Bacterial Infection (4 Rod Bacteria 1 HP + 2 Armored Encapsulated Bacteria 2 HP)
 * Wave 4: Severe Mixed Sepsis Wave (7 Fast Mixed Viruses + 2 Armored Bacteria attacking together)
 */
export class WaveDefenseMission {
  public readonly root: THREE.Group;

  private readonly onSnapshot: (snapshot: WaveDefenseSnapshot) => void;
  private readonly rhinoPool: WavePathogenEntity[] = [];
  private readonly fluPool: WavePathogenEntity[] = [];
  private readonly bacteriaPool: WavePathogenEntity[] = [];
  private readonly armoredPool: WavePathogenEntity[] = [];
  private readonly activeEntities: WavePathogenEntity[] = [];

  // Chemotaxis Target Beacon & Chemical Gradient Trail
  private readonly beaconGroup: THREE.Group;
  private readonly beaconOuterRing: THREE.Mesh;
  private readonly beaconInnerRing: THREE.Mesh;
  private readonly beaconOuterMat: THREE.MeshBasicMaterial;
  private readonly beaconInnerMat: THREE.MeshBasicMaterial;
  private readonly trailMesh: THREE.InstancedMesh;
  private readonly trailMat: THREE.MeshBasicMaterial;

  // Phagosome engulfing bubble & radial burst particles
  private readonly phagosomeShell: THREE.Mesh;
  private readonly phagosomeMat: THREE.MeshBasicMaterial;
  private readonly burstMesh: THREE.InstancedMesh;
  private readonly burstMat: THREE.MeshBasicMaterial;
  private readonly burstParticles: BurstParticleState[] = [];
  private burstAge = 99;
  private burstDuration = 0.58;

  // Wave defense gameplay state
  private status: MissionStatus = 'playing';
  private currentWave = 1;
  private isIntermission = false;
  private intermissionTimer = 0;
  private organHealth = 100;
  private waveRemaining = 4;
  private waveTotal = 4;
  private totalEliminated = 0;
  private combo = 0;
  private comboTimer = 0;
  private radarAngleRad = 0;
  private hasNearbyTarget = false;
  private score = 0;
  private stars: 0 | 1 | 2 | 3 = 0;
  private feedbackTextFa = '';
  private feedbackTextEn = '';
  private feedbackTimer = 0;

  // Kinematic & FX timers
  private elapsed = 0;
  private snapshotAccum = 0;
  private strikeLungeTimer = 0;
  private warningFlash = 0;
  private celebrationFlash = 0;
  private nearbyTargetGlow = 0;
  private spawnCycle = 0;
  private disposed = false;
  private cachedSkillLevels: SkillLevels | null = null;
  private skillModifiers: SkillModifiers = createDefaultSkillModifiers();

  constructor(
    quality: GraphicsQuality,
    onSnapshot: (snapshot: WaveDefenseSnapshot) => void,
  ) {
    this.onSnapshot = onSnapshot;
    this.root = new THREE.Group();
    this.root.name = 'WaveDefenseMissionRoot';

    const segs = quality === 'low' ? 12 : quality === 'medium' ? 18 : 24;

    // 1. Build Wave 1/4 Pool: 4 Translucent Violet-Blue Rhinoviruses
    const rhinoCapsidGeo = new THREE.IcosahedronGeometry(0.28, 1);
    const rhinoCoreGeo = new THREE.OctahedronGeometry(0.14, 0);
    const rhinoRingGeo = new THREE.TorusGeometry(0.32, 0.024, 6, segs);
    const rhinoHaloGeo = new THREE.SphereGeometry(0.42, 10, 10);

    const rhinoCapsidMat = new THREE.MeshPhysicalMaterial({
      color: 0x8b5cf6,
      emissive: 0x4c1d95,
      emissiveIntensity: 0.72,
      roughness: 0.18,
      metalness: 0.06,
      clearcoat: 0.85,
      clearcoatRoughness: 0.15,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
    });
    const rhinoCoreMat = new THREE.MeshStandardMaterial({
      color: 0xc4b5fd,
      emissive: 0x60a5fa,
      emissiveIntensity: 1.35,
      roughness: 0.55,
    });
    const rhinoRingMat = new THREE.MeshStandardMaterial({
      color: 0xa78bfa,
      emissive: 0x6366f1,
      emissiveIntensity: 0.65,
      roughness: 0.62,
    });
    const rhinoHaloMat = new THREE.MeshBasicMaterial({
      color: 0x818cf8,
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    for (let i = 0; i < 4; i += 1) {
      const group = new THREE.Group();

      const capsid = new THREE.Mesh(rhinoCapsidGeo, rhinoCapsidMat);
      capsid.renderOrder = 2;
      group.add(capsid);

      const core = new THREE.Mesh(rhinoCoreGeo, rhinoCoreMat);
      group.add(core);

      const collar = new THREE.Mesh(rhinoRingGeo, rhinoRingMat);
      collar.rotation.x = Math.PI * 0.35;
      group.add(collar);

      const haloMesh = new THREE.Mesh(rhinoHaloGeo, rhinoHaloMat);
      group.add(haloMesh);

      group.visible = false;
      this.root.add(group);

      this.rhinoPool.push({
        kind: 'rhinovirus',
        group,
        armorGroup: null,
        flagella: [],
        haloMesh,
        hp: 1,
        maxHp: 1,
        hitGraceTimer: 0,
        x: 0,
        y: 0,
        z: -14,
        anchorX: 0,
        anchorY: 0,
        phase: i * 1.4,
        baseWeaveSpeed: 1.4 + i * 0.14,
        weaveSpeed: 1.4 + i * 0.14,
        baseWeaveAmp: 0.34,
        weaveAmp: 0.34,
        baseSwimSpeed: 4.8 + i * 0.2,
        swimSpeed: 4.8 + i * 0.2,
        lifecycle: 'inactive',
        engulfProgress: 0,
        captureX: 0,
        captureY: 0,
        captureZ: 0,
      });
    }

    // 2. Build Wave 2/4 Pool: 5 Crimson-Amber Spiked Seasonal Flu Viruses
    const fluCapsidGeo = new THREE.IcosahedronGeometry(0.32, 0);
    const fluCoreGeo = new THREE.OctahedronGeometry(0.16, 0);
    const fluSpikeStemGeo = new THREE.CylinderGeometry(0.02, 0.034, 0.2, 6);
    fluSpikeStemGeo.translate(0, 0.1, 0);
    const fluSpikeTipGeo = new THREE.SphereGeometry(0.056, 8, 8);
    const fluHaloGeo = new THREE.TorusGeometry(0.58, 0.026, 6, segs);

    const fluCapsidMat = new THREE.MeshPhysicalMaterial({
      color: 0xf43f5e,
      emissive: 0xbe123c,
      emissiveIntensity: 0.85,
      roughness: 0.22,
      metalness: 0.14,
      clearcoat: 0.84,
      clearcoatRoughness: 0.16,
    });
    const fluCoreMat = new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.55,
      roughness: 0.22,
    });
    const fluSpikeStemMat = new THREE.MeshStandardMaterial({
      color: 0x9f1239,
      emissive: 0x881337,
      emissiveIntensity: 0.4,
      roughness: 0.64,
    });
    const fluSpikeTipMat = new THREE.MeshStandardMaterial({
      color: 0xfb923c,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.25,
      roughness: 0.26,
    });
    const fluHaloMat = new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    for (let i = 0; i < 5; i += 1) {
      const group = new THREE.Group();

      const capsid = new THREE.Mesh(fluCapsidGeo, fluCapsidMat);
      group.add(capsid);

      const core = new THREE.Mesh(fluCoreGeo, fluCoreMat);
      group.add(core);

      for (let s = 0; s < VIRUS_SPIKE_DIRS.length; s += 1) {
        const d = VIRUS_SPIKE_DIRS[s];
        SCRATCH_VEC3.set(d[0], d[1], d[2]).normalize();

        const spikePivot = new THREE.Group();
        spikePivot.quaternion.setFromUnitVectors(_upVec, SCRATCH_VEC3);
        spikePivot.position.copy(SCRATCH_VEC3).multiplyScalar(0.28);

        const stem = new THREE.Mesh(fluSpikeStemGeo, fluSpikeStemMat);
        spikePivot.add(stem);

        const tip = new THREE.Mesh(fluSpikeTipGeo, fluSpikeTipMat);
        tip.position.y = 0.21;
        spikePivot.add(tip);

        group.add(spikePivot);
      }

      const haloMesh = new THREE.Mesh(fluHaloGeo, fluHaloMat);
      group.add(haloMesh);

      group.visible = false;
      this.root.add(group);

      this.fluPool.push({
        kind: 'flu_virus',
        group,
        armorGroup: null,
        flagella: [],
        haloMesh,
        hp: 1,
        maxHp: 1,
        hitGraceTimer: 0,
        x: 0,
        y: 0,
        z: -15,
        anchorX: 0,
        anchorY: 0,
        phase: i * 1.68,
        baseWeaveSpeed: 2.65 + i * 0.22,
        weaveSpeed: 2.65 + i * 0.22,
        baseWeaveAmp: 0.58,
        weaveAmp: 0.58,
        baseSwimSpeed: 6.15 + i * 0.24,
        swimSpeed: 6.15 + i * 0.24,
        lifecycle: 'inactive',
        engulfProgress: 0,
        captureX: 0,
        captureY: 0,
        captureZ: 0,
      });
    }

    // 3. Build Wave 3/4 Pools: 4 Standard Lime-Green Rod Bacteria + 2 Armored Encapsulated Bacteria
    const rodGeo = new THREE.CapsuleGeometry(0.22, 0.46, 6, segs);
    rodGeo.rotateX(Math.PI * 0.5);
    const bandGeo = new THREE.TorusGeometry(0.23, 0.026, 6, segs);
    const nucleoidGeo = new THREE.SphereGeometry(0.11, 10, 10);
    const flagellumGeo = new THREE.ConeGeometry(0.032, 0.56, 6);
    flagellumGeo.rotateX(Math.PI * 0.5);
    flagellumGeo.translate(0, 0, 0.28);
    const bacteriaAuraGeo = new THREE.SphereGeometry(0.5, 12, 12);

    const armorShellGeo = new THREE.CapsuleGeometry(0.36, 0.62, 8, segs);
    armorShellGeo.rotateX(Math.PI * 0.5);
    const armorRingGeo = new THREE.TorusGeometry(0.4, 0.038, 8, 8);

    const rodMat = new THREE.MeshPhysicalMaterial({
      color: 0x84cc16,
      emissive: 0x4d7c0f,
      emissiveIntensity: 0.9,
      roughness: 0.24,
      metalness: 0.05,
      clearcoat: 0.72,
      clearcoatRoughness: 0.22,
    });
    const bandMat = new THREE.MeshStandardMaterial({
      color: 0x3f6212,
      emissive: 0x365314,
      emissiveIntensity: 0.45,
      roughness: 0.66,
    });
    const nucleoidMat = new THREE.MeshStandardMaterial({
      color: 0xd9f99d,
      emissive: 0xa3e635,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    });
    const flagellumMat = new THREE.MeshStandardMaterial({
      color: 0xbef264,
      emissive: 0x65a30d,
      emissiveIntensity: 0.75,
      roughness: 0.45,
    });
    const bacteriaAuraMat = new THREE.MeshBasicMaterial({
      color: 0x84cc16,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const armorShellMat = new THREE.MeshPhysicalMaterial({
      color: 0xfacc15,
      emissive: 0xd97706,
      emissiveIntensity: 0.75,
      roughness: 0.16,
      metalness: 0.1,
      clearcoat: 0.9,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    });
    const armorRingMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.2,
      roughness: 0.35,
      metalness: 0.48,
    });

    const createRodBacteriumGroup = (armored: boolean) => {
      const group = new THREE.Group();

      const rodMesh = new THREE.Mesh(rodGeo, rodMat);
      group.add(rodMesh);

      const bandFront = new THREE.Mesh(bandGeo, bandMat);
      bandFront.position.z = -0.14;
      group.add(bandFront);

      const bandRear = new THREE.Mesh(bandGeo, bandMat);
      bandRear.position.z = 0.14;
      group.add(bandRear);

      const nucleoid = new THREE.Mesh(nucleoidGeo, nucleoidMat);
      group.add(nucleoid);

      const flagella: THREE.Mesh[] = [];
      for (let f = 0; f < 2; f += 1) {
        const tail = new THREE.Mesh(flagellumGeo, flagellumMat);
        tail.position.set(
          (f === 0 ? -1 : 1) * 0.08,
          (f === 0 ? 1 : -1) * 0.05,
          0.36,
        );
        group.add(tail);
        flagella.push(tail);
      }

      const haloMesh = new THREE.Mesh(bacteriaAuraGeo, bacteriaAuraMat);
      group.add(haloMesh);

      let armorGroup: THREE.Group | null = null;
      if (armored) {
        armorGroup = new THREE.Group();
        const shell = new THREE.Mesh(armorShellGeo, armorShellMat);
        shell.renderOrder = 2;
        armorGroup.add(shell);

        const shieldRingFront = new THREE.Mesh(armorRingGeo, armorRingMat);
        shieldRingFront.position.z = -0.16;
        armorGroup.add(shieldRingFront);

        const shieldRingRear = new THREE.Mesh(armorRingGeo, armorRingMat);
        shieldRingRear.position.z = 0.16;
        armorGroup.add(shieldRingRear);

        group.add(armorGroup);
      }

      group.visible = false;
      this.root.add(group);
      return { group, armorGroup, flagella, haloMesh };
    };

    for (let i = 0; i < 4; i += 1) {
      const built = createRodBacteriumGroup(false);
      this.bacteriaPool.push({
        kind: 'bacteria',
        group: built.group,
        armorGroup: null,
        flagella: built.flagella,
        haloMesh: built.haloMesh,
        hp: 1,
        maxHp: 1,
        hitGraceTimer: 0,
        x: 0,
        y: 0,
        z: -15,
        anchorX: 0,
        anchorY: 0,
        phase: i * 1.45,
        baseWeaveSpeed: 1.8 + i * 0.18,
        weaveSpeed: 1.8 + i * 0.18,
        baseWeaveAmp: 0.44,
        weaveAmp: 0.44,
        baseSwimSpeed: 5.5 + i * 0.22,
        swimSpeed: 5.5 + i * 0.22,
        lifecycle: 'inactive',
        engulfProgress: 0,
        captureX: 0,
        captureY: 0,
        captureZ: 0,
      });
    }

    for (let i = 0; i < 2; i += 1) {
      const built = createRodBacteriumGroup(true);
      this.armoredPool.push({
        kind: 'armored_bacteria',
        group: built.group,
        armorGroup: built.armorGroup,
        flagella: built.flagella,
        haloMesh: built.haloMesh,
        hp: 2,
        maxHp: 2,
        hitGraceTimer: 0,
        x: 0,
        y: 0,
        z: -17,
        anchorX: 0,
        anchorY: 0,
        phase: i * 2.1,
        baseWeaveSpeed: 1.5 + i * 0.2,
        weaveSpeed: 1.5 + i * 0.2,
        baseWeaveAmp: 0.36,
        weaveAmp: 0.36,
        baseSwimSpeed: 5.15 + i * 0.25,
        swimSpeed: 5.15 + i * 0.25,
        lifecycle: 'inactive',
        engulfProgress: 0,
        captureX: 0,
        captureY: 0,
        captureZ: 0,
      });
    }

    // 4. Chemotaxis Target Beacon & Chemical Gradient Trail
    this.beaconGroup = new THREE.Group();
    const beaconOuterGeo = new THREE.TorusGeometry(0.86, 0.036, 8, segs + 6);
    this.beaconOuterMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.beaconOuterRing = new THREE.Mesh(beaconOuterGeo, this.beaconOuterMat);
    this.beaconGroup.add(this.beaconOuterRing);

    const beaconInnerGeo = new THREE.TorusGeometry(0.64, 0.028, 6, 6);
    this.beaconInnerMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.beaconInnerRing = new THREE.Mesh(beaconInnerGeo, this.beaconInnerMat);
    this.beaconGroup.add(this.beaconInnerRing);

    this.beaconGroup.visible = false;
    this.root.add(this.beaconGroup);

    const trailGeo = new THREE.OctahedronGeometry(0.068, 0);
    this.trailMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.62,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.trailMesh = new THREE.InstancedMesh(
      trailGeo,
      this.trailMat,
      TRAIL_BEAD_COUNT,
    );
    this.trailMesh.frustumCulled = false;
    this.trailMesh.visible = false;
    for (let i = 0; i < TRAIL_BEAD_COUNT; i += 1) {
      const tNorm = i / Math.max(1, TRAIL_BEAD_COUNT - 1);
      SCRATCH_COLOR.copy(_beaconCyanColor).lerp(_beaconAmberColor, tNorm);
      this.trailMesh.setColorAt(i, SCRATCH_COLOR);
    }
    if (this.trailMesh.instanceColor) {
      this.trailMesh.instanceColor.needsUpdate = true;
    }
    this.root.add(this.trailMesh);

    // 5. Phagosome Engulfing Bubble & Burst Particle Pool
    const phagosomeGeo = new THREE.IcosahedronGeometry(0.58, 2);
    this.phagosomeMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      wireframe: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.phagosomeShell = new THREE.Mesh(phagosomeGeo, this.phagosomeMat);
    this.phagosomeShell.visible = false;
    this.root.add(this.phagosomeShell);

    const burstGeo = new THREE.OctahedronGeometry(0.09, 0);
    this.burstMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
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

  private refreshSkillModifiers(forceCompute = false): void {
    const latest = gameStore.getState().skillLevels;
    if (forceCompute) {
      this.cachedSkillLevels = latest;
      this.skillModifiers = computeSkillModifiers(latest);
      return;
    }
    if (this.cachedSkillLevels !== latest) {
      this.cachedSkillLevels = latest;
      fillSkillModifiers(latest, this.skillModifiers);
    }
  }

  public resetAndStart(): void {
    this.refreshSkillModifiers(true);
    this.status = 'playing';
    this.currentWave = 1;
    this.isIntermission = false;
    this.intermissionTimer = 0;
    this.organHealth = 100;
    this.totalEliminated = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.radarAngleRad = 0;
    this.hasNearbyTarget = false;
    this.score = 0;
    this.stars = 0;
    this.elapsed = 0;
    this.snapshotAccum = 0;
    this.strikeLungeTimer = 0;
    this.warningFlash = 0;
    this.celebrationFlash = 0;
    this.nearbyTargetGlow = 0;
    this.spawnCycle = 0;
    this.burstAge = 99;
    this.burstMesh.visible = false;
    this.phagosomeShell.visible = false;
    this.beaconGroup.visible = false;
    this.trailMesh.visible = false;

    this.spawnWave(1);
    this.setFeedback(
      'موج ۱: سرماخوردگی ساده — رینوویروس‌ها را پاکسازی کن!',
      'Wave 1: Common Cold — Clear the Rhinoviruses!',
    );
    this.emitSnapshot();
  }

  private deactivateAllPools(): void {
    const pools = [
      this.rhinoPool,
      this.fluPool,
      this.bacteriaPool,
      this.armoredPool,
    ];
    for (let pIdx = 0; pIdx < pools.length; pIdx += 1) {
      const pool = pools[pIdx];
      for (let i = 0; i < pool.length; i += 1) {
        const entity = pool[i];
        entity.lifecycle = 'inactive';
        entity.engulfProgress = 0;
        entity.hitGraceTimer = 0;
        entity.hp = entity.maxHp;
        entity.group.visible = false;
        entity.group.scale.setScalar(1);
        if (entity.armorGroup) {
          entity.armorGroup.visible = true;
        }
      }
    }
    this.activeEntities.length = 0;
  }

  private activateEntity(
    entity: WavePathogenEntity,
    slotIndex: number,
    speedScale: number,
  ): void {
    const lane =
      LANE_SPAWN_OFFSETS[
        (slotIndex + this.spawnCycle) % LANE_SPAWN_OFFSETS.length
      ];
    entity.anchorX = lane[0];
    entity.anchorY = lane[1];
    entity.x = lane[0];
    entity.y = lane[1];
    entity.z = -9.0 - slotIndex * 3.4;
    entity.phase = slotIndex * 1.55 + this.elapsed;
    entity.weaveSpeed = entity.baseWeaveSpeed * speedScale;
    entity.weaveAmp = entity.baseWeaveAmp;
    entity.swimSpeed = entity.baseSwimSpeed * speedScale;
    entity.hp = entity.maxHp;
    entity.hitGraceTimer = 0;
    entity.lifecycle = 'alive';
    entity.engulfProgress = 0;
    entity.group.visible = true;
    entity.group.scale.setScalar(entity.kind === 'armored_bacteria' ? 1.15 : 1);
    entity.group.position.set(entity.x, entity.y, entity.z);
    if (entity.armorGroup) {
      entity.armorGroup.visible = true;
    }
    this.activeEntities.push(entity);
  }

  private spawnWave(waveNum: number): void {
    this.deactivateAllPools();
    const spec = WAVE_SPECS[waveNum - 1] ?? WAVE_SPECS[0];
    this.currentWave = spec.waveNumber;
    this.isIntermission = false;
    this.intermissionTimer = 0;

    let slot = 0;
    for (let i = 0; i < spec.rhinoCount; i += 1) {
      this.activateEntity(this.rhinoPool[i], slot, spec.speedScale);
      slot += 1;
    }
    for (let i = 0; i < spec.fluCount; i += 1) {
      this.activateEntity(this.fluPool[i], slot, spec.speedScale);
      slot += 1;
    }
    for (let i = 0; i < spec.bacteriaCount; i += 1) {
      this.activateEntity(this.bacteriaPool[i], slot, spec.speedScale);
      slot += 1;
    }
    for (let i = 0; i < spec.armoredCount; i += 1) {
      this.activateEntity(this.armoredPool[i], slot, spec.speedScale);
      slot += 1;
    }

    this.spawnCycle += 1;
    this.waveTotal = this.activeEntities.length;
    this.waveRemaining = this.activeEntities.length;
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
    speed = 6.2,
  ): void {
    SCRATCH_COLOR.setHex(colorHex);
    this.burstMat.color.copy(SCRATCH_COLOR);
    this.burstMat.opacity = 0.96;
    this.burstAge = 0;
    this.burstDuration = 0.56;
    this.burstMesh.visible = true;

    for (let i = 0; i < BURST_PARTICLE_COUNT; i += 1) {
      const p = this.burstParticles[i];
      const theta = (i / BURST_PARTICLE_COUNT) * Math.PI * 2;
      const phi = ((i % 5) - 2) * 0.36;
      const radialSpeed = speed * (0.62 + (i % 4) * 0.17);
      p.x = originX;
      p.y = originY;
      p.z = originZ;
      p.vx = Math.cos(theta) * Math.cos(phi) * radialSpeed;
      p.vy = Math.sin(theta) * Math.cos(phi) * radialSpeed;
      p.vz = Math.sin(phi) * radialSpeed * 0.72;
      p.scale = 0.8 + (i % 3) * 0.35;
    }
  }

  private emitSnapshot(): void {
    if (this.disposed) return;
    const spec = WAVE_SPECS[this.currentWave - 1] ?? WAVE_SPECS[0];
    this.onSnapshot({
      status: this.status,
      currentWave: this.currentWave,
      totalWaves: WAVE_DEFENSE_TOTAL_WAVES,
      waveTitleFa: spec.titleFa,
      waveTitleEn: spec.titleEn,
      isIntermission: this.isIntermission,
      organHealth: Math.round(this.organHealth),
      waveRemaining: this.waveRemaining,
      waveTotal: this.waveTotal,
      totalEliminated: this.totalEliminated,
      combo: this.combo,
      radarAngleRad: Math.round(this.radarAngleRad * 100) / 100,
      hasNearbyTarget: this.hasNearbyTarget,
      score: this.score,
      stars: this.stars,
      feedbackTextFa: this.feedbackTextFa,
      feedbackTextEn: this.feedbackTextEn,
    });
  }

  private strikePathogen(entity: WavePathogenEntity): void {
    if (entity.hitGraceTimer > 0) return;

    this.combo = this.comboTimer > 0 ? this.combo + 1 : 1;
    this.comboTimer = COMBO_WINDOW_SEC;

    if (entity.hp > 1) {
      // Armored Encapsulated Bacterium: first hit cracks the protective capsule!
      entity.hp -= 1;
      entity.hitGraceTimer = ARMOR_CRACK_GRACE_SEC;
      if (entity.armorGroup) {
        entity.armorGroup.visible = false;
      }
      entity.group.scale.setScalar(1.0);
      // Slight recoil push ahead so player sees the amber capsule shatter
      entity.z = Math.max(TUNNEL_MAX_DEPTH_Z, entity.z - 2.6);
      entity.group.position.z = entity.z;

      const crackPoints = 100 + (this.combo - 1) * 25;
      this.score += crackPoints;
      this.strikeLungeTimer = 0.24;
      this.celebrationFlash = 0.75;

      this.triggerBurst(entity.x, entity.y, entity.z, 0xfbbf24, 7.2);
      this.setFeedback('کپسول شکسته شد!', 'Capsule Cracked!');
      return;
    }

    // Final Phagocytosis engulf
    entity.lifecycle = 'engulfing';
    entity.engulfProgress = 0;
    entity.captureX = entity.x;
    entity.captureY = entity.y;
    entity.captureZ = entity.z;

    const basePoints =
      entity.kind === 'armored_bacteria'
        ? 260
        : entity.kind === 'bacteria'
          ? 180
          : entity.kind === 'flu_virus'
            ? 170
            : 140;
    const comboBonus = (this.combo - 1) * 35;
    const gained = basePoints + comboBonus;

    this.score += gained;
    this.totalEliminated += 1;
    this.waveRemaining = Math.max(0, this.waveRemaining - 1);
    this.strikeLungeTimer = 0.32;
    this.celebrationFlash = 1.0;

    const comboSuffix = this.combo > 1 ? ` · ×${this.combo}` : '';
    this.setFeedback(
      `فاگوسیتوز موفق! +${gained}${comboSuffix}`,
      `Phagocytosis! +${gained}${comboSuffix}`,
    );
  }

  public update(
    dt: number,
    heroPos: THREE.Vector3,
    travelDelta: number,
    isAbilityActive: boolean,
    abilityJustTriggered: boolean,
    outEffect: WaveDefenseMissionFrameEffect,
  ): void {
    if (this.disposed) return;
    this.refreshSkillModifiers(false);

    const safeDt = Math.min(Math.max(dt, 0), 0.1);
    this.elapsed += safeDt;

    if (this.strikeLungeTimer > 0) {
      this.strikeLungeTimer = Math.max(0, this.strikeLungeTimer - safeDt);
    }
    if (this.warningFlash > 0) {
      this.warningFlash = Math.max(0, this.warningFlash - safeDt * 2.2);
    }
    if (this.celebrationFlash > 0) {
      this.celebrationFlash = Math.max(0, this.celebrationFlash - safeDt * 2.4);
    }
    if (this.comboTimer > 0) {
      this.comboTimer -= safeDt;
      if (this.comboTimer <= 0) {
        this.comboTimer = 0;
        this.combo = 0;
      }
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

    if (this.status === 'playing') {
      if (this.isIntermission) {
        this.hasNearbyTarget = false;
        this.beaconGroup.visible = false;
        this.trailMesh.visible = false;
        this.phagosomeShell.visible = false;

        this.intermissionTimer -= safeDt;
        if (this.intermissionTimer <= 0) {
          const nextWave = this.currentWave + 1;
          this.spawnWave(nextWave);
          const nextSpec = WAVE_SPECS[nextWave - 1] ?? WAVE_SPECS[0];
          this.setFeedback(
            `موج ${nextWave}: ${nextSpec.titleFa}!`,
            `Wave ${nextWave}: ${nextSpec.titleEn}!`,
          );
          needsImmediateSnapshot = true;
        }
      } else {
        let aliveCount = 0;
        let engulfingCount = 0;
        let nearestEntity: WavePathogenEntity | null = null;
        let nearestDistSq = Infinity;
        let engulfingVisualEntity: WavePathogenEntity | null = null;

        for (let i = 0; i < this.activeEntities.length; i += 1) {
          const p = this.activeEntities[i];
          if (p.lifecycle === 'inactive' || p.lifecycle === 'eliminated') {
            continue;
          }

          if (p.hitGraceTimer > 0) {
            p.hitGraceTimer = Math.max(0, p.hitGraceTimer - safeDt);
          }

          if (p.lifecycle === 'engulfing') {
            engulfingCount += 1;
            p.engulfProgress = Math.min(
              1,
              p.engulfProgress + safeDt / ENGULF_DURATION_SEC,
            );
            const easeIn = p.engulfProgress * p.engulfProgress;

            p.x = THREE.MathUtils.lerp(p.captureX, heroPos.x, easeIn);
            p.y = THREE.MathUtils.lerp(p.captureY, heroPos.y, easeIn);
            p.z = THREE.MathUtils.lerp(p.captureZ, heroPos.z, easeIn);
            p.group.position.set(p.x, p.y, p.z);
            p.group.rotation.x += safeDt * 11.5;
            p.group.rotation.y += safeDt * 13.0;
            const shrink = Math.max(0.05, 1 - easeIn * 0.94);
            p.group.scale.setScalar(shrink);

            engulfingVisualEntity = p;

            if (p.engulfProgress >= 1) {
              p.lifecycle = 'eliminated';
              p.group.visible = false;
              const burstHex =
                p.kind === 'bacteria' || p.kind === 'armored_bacteria'
                  ? 0x34d399
                  : p.kind === 'flu_virus'
                    ? 0xfb923c
                    : 0xa78bfa;
              this.triggerBurst(
                heroPos.x,
                heroPos.y,
                heroPos.z - 0.15,
                burstHex,
                6.6,
              );
              needsImmediateSnapshot = true;
            }
            continue;
          }

          // Alive pathogen inside vessel corridor
          aliveCount += 1;
          p.phase += safeDt * p.weaveSpeed;
          p.z += travelDelta - p.swimSpeed * safeDt;

          if (p.z > TUNNEL_LOOP_BEHIND_Z) {
            p.z = TUNNEL_RESPAWN_AHEAD_Z - (i % 3) * 2.1;
            const lane =
              LANE_SPAWN_OFFSETS[
                (i + this.spawnCycle) % LANE_SPAWN_OFFSETS.length
              ];
            p.anchorX = lane[0];
            p.anchorY = lane[1];
            this.spawnCycle += 1;
          } else if (p.z < TUNNEL_MAX_DEPTH_Z) {
            p.z = TUNNEL_MAX_DEPTH_Z;
          }

          const targetX = p.anchorX + Math.sin(p.phase) * p.weaveAmp;
          const targetY = p.anchorY + Math.cos(p.phase * 0.85) * p.weaveAmp;
          const dampRate = p.kind === 'flu_virus' ? 5.2 : 4.0;
          p.x = THREE.MathUtils.damp(p.x, targetX, dampRate, safeDt);
          p.y = THREE.MathUtils.damp(p.y, targetY, dampRate, safeDt);

          // Flu viruses evade slightly when Neutrophil closes in
          if (p.kind === 'flu_virus') {
            const toHeroX = p.x - heroPos.x;
            const toHeroY = p.y - heroPos.y;
            const toHeroZ = p.z - heroPos.z;
            const distXY = Math.hypot(toHeroX, toHeroY);
            if (Math.abs(toHeroZ) < 5.4 && distXY < 2.15 && distXY > 0.08) {
              const dodgePush = 1.55 * safeDt;
              p.anchorX += (toHeroX / distXY) * dodgePush;
              p.anchorY += (toHeroY / distXY) * dodgePush;
              const anchorR = Math.hypot(p.anchorX, p.anchorY);
              if (anchorR > VESSEL_LANE_RADIUS * 0.82) {
                const inv = (VESSEL_LANE_RADIUS * 0.82) / anchorR;
                p.anchorX *= inv;
                p.anchorY *= inv;
              }
            }
          }

          const radSq = p.x * p.x + p.y * p.y;
          if (radSq > VESSEL_LANE_RADIUS * VESSEL_LANE_RADIUS) {
            const inv = VESSEL_LANE_RADIUS / Math.sqrt(radSq);
            p.x *= inv;
            p.y *= inv;
          }

          p.group.position.set(p.x, p.y, p.z);

          // Procedural pathogen motion
          if (p.kind === 'bacteria' || p.kind === 'armored_bacteria') {
            p.group.rotation.z = Math.sin(p.phase * 1.4) * 0.3;
            p.group.rotation.y = Math.cos(p.phase * 1.1) * 0.28;
            p.group.rotation.x = Math.sin(p.phase * 0.9) * 0.16;
            for (let f = 0; f < p.flagella.length; f += 1) {
              p.flagella[f].rotation.y =
                Math.sin(this.elapsed * 14 + p.phase + f * Math.PI) * 0.42;
              p.flagella[f].rotation.x =
                Math.cos(this.elapsed * 11 + p.phase + f * 1.4) * 0.25;
            }
            p.haloMesh.scale.setScalar(0.94 + Math.sin(p.phase * 2.2) * 0.09);
            if (p.armorGroup && p.armorGroup.visible) {
              p.armorGroup.rotation.z += safeDt * 1.8;
            }
          } else if (p.kind === 'flu_virus') {
            p.group.rotation.x += safeDt * 1.5;
            p.group.rotation.y += safeDt * 2.05;
            p.haloMesh.rotation.z -= safeDt * 2.9;
            p.haloMesh.scale.setScalar(
              0.92 + Math.sin(this.elapsed * 6.5 + i) * 0.1,
            );
          } else {
            p.group.rotation.x += safeDt * 0.95;
            p.group.rotation.y += safeDt * 1.25;
            p.haloMesh.scale.setScalar(
              0.94 + Math.sin(this.elapsed * 4.2 + i) * 0.08,
            );
          }

          const dx = p.x - heroPos.x;
          const dy = p.y - heroPos.y;
          const dz = p.z - heroPos.z;
          const distSq = dx * dx + dy * dy + dz * dz;
          if (distSq < nearestDistSq) {
            nearestDistSq = distSq;
            nearestEntity = p;
          }
        }

        this.waveRemaining = aliveCount;

        // Phagosome engulfing bubble
        if (engulfingVisualEntity) {
          this.phagosomeShell.visible = true;
          this.phagosomeShell.position.set(
            engulfingVisualEntity.x,
            engulfingVisualEntity.y,
            engulfingVisualEntity.z,
          );
          const swell = Math.sin(engulfingVisualEntity.engulfProgress * Math.PI);
          this.phagosomeShell.scale.setScalar(0.65 + swell * 0.78);
          this.phagosomeShell.rotation.y = this.elapsed * 5.2;
          this.phagosomeShell.rotation.x = this.elapsed * 3.8;
          this.phagosomeMat.opacity = 0.78 * swell;
        } else if (this.phagosomeShell.visible) {
          this.phagosomeShell.visible = false;
        }

        // Chemotaxis Radar & Phagocytosis Strike Evaluation
        const prevNearby = this.hasNearbyTarget;
        if (nearestEntity) {
          const dx = nearestEntity.x - heroPos.x;
          const dy = nearestEntity.y - heroPos.y;
          const dz = nearestEntity.z - heroPos.z;
          const dist3D = Math.sqrt(nearestDistSq);
          const distXY = Math.hypot(dx, dy);

          if (distXY > 0.08) {
            this.radarAngleRad = Math.atan2(dx, dy);
          } else {
            this.radarAngleRad = 0;
          }

          const strikeRange3D =
            STRIKE_RANGE_3D * this.skillModifiers.wbcRangeMult;
          const strikeRangeXY = 2.3 * this.skillModifiers.wbcRangeMult;
          const inStrikeRange =
            dist3D <= strikeRange3D ||
            (Math.abs(dz) < 3.7 && distXY < strikeRangeXY);
          this.hasNearbyTarget = inStrikeRange;

          this.beaconGroup.visible = true;
          this.beaconGroup.position.set(
            nearestEntity.x,
            nearestEntity.y,
            nearestEntity.z,
          );
          this.beaconOuterRing.rotation.z = this.elapsed * 2.1;
          this.beaconInnerRing.rotation.z = -this.elapsed * 3.4;

          const beaconPulse = inStrikeRange
            ? 0.88 + Math.sin(this.elapsed * 12) * 0.14
            : 1.02 + Math.sin(this.elapsed * 5.2) * 0.08;
          this.beaconGroup.scale.setScalar(beaconPulse);

          if (inStrikeRange) {
            this.beaconOuterMat.color.copy(_beaconEmeraldColor);
            this.beaconInnerMat.color.copy(_beaconCyanColor);
            this.beaconOuterMat.opacity = 0.92;
            this.beaconInnerMat.opacity = 0.95;
          } else {
            this.beaconOuterMat.color.copy(_beaconCyanColor);
            this.beaconInnerMat.color.copy(_beaconAmberColor);
            this.beaconOuterMat.opacity = 0.7;
            this.beaconInnerMat.opacity = 0.78;
          }

          this.trailMesh.visible = dist3D > 1.65;
          if (this.trailMesh.visible) {
            for (let b = 0; b < TRAIL_BEAD_COUNT; b += 1) {
              const flowT =
                (((b / TRAIL_BEAD_COUNT) - ((this.elapsed * 0.75) % 1)) + 1) %
                1;
              const t = 0.14 + flowT * 0.74;
              const sway = Math.sin(this.elapsed * 5.5 + b * 1.1) * 0.08;
              _trailDummy.position.set(
                THREE.MathUtils.lerp(heroPos.x, nearestEntity.x, t) + sway,
                THREE.MathUtils.lerp(heroPos.y, nearestEntity.y, t) -
                  sway * 0.7,
                THREE.MathUtils.lerp(heroPos.z - 0.35, nearestEntity.z, t),
              );
              const fade = Math.sin(flowT * Math.PI);
              _trailDummy.scale.setScalar(
                (0.55 + fade * 0.9) * (inStrikeRange ? 1.25 : 1),
              );
              _trailDummy.rotation.set(this.elapsed * 3 + b, this.elapsed * 2, 0);
              _trailDummy.updateMatrix();
              this.trailMesh.setMatrixAt(b, _trailDummy.matrix);
            }
            this.trailMesh.instanceMatrix.needsUpdate = true;
          }

          const canStrikeByPress = abilityJustTriggered && inStrikeRange;
          const pulseRange3D =
            PULSE_COLLISION_RANGE_3D * this.skillModifiers.wbcRangeMult;
          const pulseAssistRange = 3.35 * this.skillModifiers.wbcRangeMult;
          const canStrikeByPulse =
            isAbilityActive &&
            (dist3D <= pulseRange3D ||
              (inStrikeRange && dist3D <= pulseAssistRange));

          if (
            (canStrikeByPress || canStrikeByPulse) &&
            nearestEntity.hitGraceTimer <= 0
          ) {
            const wasAliveBefore = nearestEntity.hp === 1;
            this.strikePathogen(nearestEntity);
            if (wasAliveBefore) {
              aliveCount = Math.max(0, aliveCount - 1);
              engulfingCount += 1;
            }
            needsImmediateSnapshot = true;
          }
        } else {
          this.hasNearbyTarget = false;
          this.beaconGroup.visible = false;
          this.trailMesh.visible = false;
        }

        if (prevNearby !== this.hasNearbyTarget) {
          needsImmediateSnapshot = true;
        }

        this.nearbyTargetGlow = THREE.MathUtils.damp(
          this.nearbyTargetGlow,
          this.hasNearbyTarget ? 1 : 0,
          9.0,
          safeDt,
        );

        // Organ Health drain mitigated by drainReductionMult from Bio Skill Tree
        if (aliveCount > 0) {
          const spec = WAVE_SPECS[this.currentWave - 1] ?? WAVE_SPECS[0];
          const drain =
            aliveCount *
            spec.drainPerThreatPerSec *
            this.skillModifiers.drainReductionMult *
            safeDt;
          this.organHealth = Math.max(0, this.organHealth - drain);
          if (this.organHealth < 35) {
            this.warningFlash = Math.max(
              this.warningFlash,
              0.35 + Math.sin(this.elapsed * 7) * 0.25,
            );
          }
        }

        // Victory / Defeat / Intermission transitions
        if (this.organHealth <= 0) {
          this.organHealth = 0;
          this.status = 'timeout';
          this.stars = 0;
          this.hasNearbyTarget = false;
          this.beaconGroup.visible = false;
          this.trailMesh.visible = false;
          this.warningFlash = 1.0;
          this.setFeedback('اندام آسیب دید!', 'Organ Defense Breached!');
          needsImmediateSnapshot = true;
        } else if (aliveCount === 0 && engulfingCount === 0) {
          if (this.currentWave < WAVE_DEFENSE_TOTAL_WAVES) {
            this.isIntermission = true;
            this.intermissionTimer = WAVE_DEFENSE_INTERMISSION_SEC;
            this.organHealth = Math.min(
              100,
              this.organHealth + WAVE_DEFENSE_ORGAN_RECOVERY_PCT,
            );
            this.score += WAVE_DEFENSE_CLEAR_BONUS;
            this.celebrationFlash = 1.0;
            this.hasNearbyTarget = false;
            this.beaconGroup.visible = false;
            this.trailMesh.visible = false;
            this.setFeedback(
              `موج پاکسازی شد! +${WAVE_DEFENSE_ORGAN_RECOVERY_PCT}% ترمیم اندام`,
              `Wave Cleared! +${WAVE_DEFENSE_ORGAN_RECOVERY_PCT}% Organ Recovery`,
            );
            needsImmediateSnapshot = true;
          } else {
            // All 4 waves cleared -> Victory!
            this.status = 'victory';
            this.hasNearbyTarget = false;
            this.beaconGroup.visible = false;
            this.trailMesh.visible = false;
            this.score +=
              WAVE_DEFENSE_CLEAR_BONUS + Math.round(this.organHealth * 4);
            if (this.organHealth >= 75) {
              this.stars = 3;
            } else if (this.organHealth >= 45) {
              this.stars = 2;
            } else {
              this.stars = 1;
            }
            this.celebrationFlash = 1.0;
            this.setFeedback(
              'تمام ۴ موج پاتوژن‌ها پاکسازی شد!',
              'All 4 Pathogen Waves Cleared!',
            );
            needsImmediateSnapshot = true;
          }
        }
      }
    }

    this.snapshotAccum += safeDt;
    if (
      needsImmediateSnapshot ||
      this.snapshotAccum >= UI_SNAPSHOT_INTERVAL_SEC
    ) {
      this.snapshotAccum = 0;
      if (this.status === 'playing' || needsImmediateSnapshot) {
        this.emitSnapshot();
      }
    }

    const lungeFactor =
      this.strikeLungeTimer > 0 ? this.strikeLungeTimer / 0.32 : 0;
    outEffect.speedModifier = lungeFactor * 6.5;
    outEffect.lungeOffsetZ = -lungeFactor * 0.55;
    outEffect.warningFlash = this.warningFlash;
    outEffect.celebrationFlash = this.celebrationFlash;
    outEffect.nearbyTargetGlow = this.nearbyTargetGlow;
    outEffect.isPlaying = this.status === 'playing';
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
      const drag = Math.exp(-3.6 * dt);
      p.vx *= drag;
      p.vy *= drag;
      p.vz *= drag;

      _burstDummy.position.set(p.x, p.y, p.z);
      _burstDummy.rotation.set(
        this.elapsed * 5.2 + i,
        this.elapsed * 4.1 + i * 0.5,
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
