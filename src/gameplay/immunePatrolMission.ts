import * as THREE from 'three';
import { type GraphicsQuality, gameStore } from '../store/gameStore';
import {
  SCRATCH_COLOR,
  SCRATCH_VEC3,
  disposeObject3D,
} from '../scene/memoryUtils';
import {
  IMMUNE_BACTERIA_COUNT,
  IMMUNE_MISSION_INITIAL_TIME_SEC,
  IMMUNE_TARGET_TOTAL,
  IMMUNE_VIRUS_COUNT,
  type ImmuneMissionFrameEffect,
  type ImmuneMissionSnapshot,
  type ImmuneStage,
  type MissionStatus,
} from './missionTypes';
import {
  type SkillLevels,
  type SkillModifiers,
  createDefaultSkillModifiers,
  fillSkillModifiers,
} from './skillTree';

const VESSEL_LANE_RADIUS = 1.76;
const TUNNEL_LOOP_BEHIND_Z = 3.2;
const TUNNEL_RESPAWN_AHEAD_Z = -17.5;
const TUNNEL_MAX_DEPTH_Z = -24.5;

const UI_SNAPSHOT_INTERVAL_SEC = 0.14; // ~7 Hz throttled UI snapshots
const FEEDBACK_DURATION_SEC = 1.75;
const COMBO_WINDOW_SEC = 7.5;
const ENGULF_DURATION_SEC = 0.34;
const TISSUE_DRAIN_PER_THREAT_PER_SEC = 1.2;
const TISSUE_HEAL_ON_ENGULF = 4;

const STRIKE_RANGE_3D = 4.35;
const PULSE_COLLISION_RANGE_3D = 2.65;
const BURST_PARTICLE_COUNT = 28;
const TRAIL_BEAD_COUNT = 7;

// Pre-allocated module-scoped scratch helpers (ZERO per-frame GC allocations)
const _burstDummy = new THREE.Object3D();
const _trailDummy = new THREE.Object3D();
const _upVec = new THREE.Vector3(0, 1, 0);
const _beaconCyanColor = new THREE.Color(0x38bdf8);
const _beaconAmberColor = new THREE.Color(0xfbbf24);
const _beaconEmeraldColor = new THREE.Color(0x10b981);

// Golden-ratio icosahedron unit directions for the 12 protruding viral glycoprotein spikes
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
  [-0.85, 0.52],
  [0.92, -0.44],
  [-0.48, -0.88],
  [0.74, 0.78],
];

type PathogenKind = 'bacteria' | 'virus';
type PathogenLifecycle = 'inactive' | 'alive' | 'engulfing' | 'eliminated';

interface PathogenEntity {
  kind: PathogenKind;
  group: THREE.Group;
  flagella: THREE.Mesh[];
  haloMesh: THREE.Mesh;
  x: number;
  y: number;
  z: number;
  anchorX: number;
  anchorY: number;
  phase: number;
  weaveSpeed: number;
  weaveAmp: number;
  swimSpeed: number;
  lifecycle: PathogenLifecycle;
  engulfProgress: number;
  captureX: number;
  captureY: number;
  captureZ: number;
  pendingReward: boolean;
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
 * Phase 63: Procedural 3D Immune Patrol Mission Controller (Neutrophil / WBC).
 *
 * Wave 1 (bacteria_wave): Track and engulf 4 wiggling lime-green Rod Bacteria.
 * Wave 2 (virus_wave): Track and engulf 4 faster, evasive crimson-violet Spiky Viruses.
 *
 * Features a 3D Chemotaxis chemical target beacon + trail, zero-allocation 2D HUD radar
 * tracking vector, and luminous cyan-emerald phagocytosis pull-and-burst animations.
 */
export class ImmunePatrolMission {
  public readonly root: THREE.Group;

  private readonly onSnapshot: (snapshot: ImmuneMissionSnapshot) => void;
  private readonly bacteriaPool: PathogenEntity[] = [];
  private readonly virusPool: PathogenEntity[] = [];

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

  // Mission gameplay state
  private status: MissionStatus = 'playing';
  private stage: ImmuneStage = 'bacteria_wave';
  private timeRemaining: number = IMMUNE_MISSION_INITIAL_TIME_SEC;
  private tissueHealth = 100;
  private eliminated = 0;
  private combo = 0;
  private comboTimer = 0;
  private radarAngleRad = 0;
  private radarDistance = 1;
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
  private readonly skillModifiers: SkillModifiers = createDefaultSkillModifiers();

  constructor(
    quality: GraphicsQuality,
    onSnapshot: (snapshot: ImmuneMissionSnapshot) => void,
  ) {
    this.onSnapshot = onSnapshot;
    this.root = new THREE.Group();
    this.root.name = 'ImmunePatrolMissionRoot';

    const segs = quality === 'low' ? 12 : quality === 'medium' ? 18 : 24;

    // 1. Build Wave 1 Pool: 4 Composite Procedural Rod Bacteria (lime-green #84cc16)
    const rodGeo = new THREE.CapsuleGeometry(0.22, 0.46, 6, segs);
    rodGeo.rotateX(Math.PI * 0.5);
    const bandGeo = new THREE.TorusGeometry(0.23, 0.026, 6, segs);
    const nucleoidGeo = new THREE.SphereGeometry(0.11, 10, 10);
    const flagellumGeo = new THREE.ConeGeometry(0.032, 0.56, 6);
    flagellumGeo.rotateX(Math.PI * 0.5);
    flagellumGeo.translate(0, 0, 0.28);
    const bacteriaAuraGeo = new THREE.SphereGeometry(0.5, 12, 12);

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
      roughness: 0.66, // >= 0.25 contrast against smooth capsule
      metalness: 0.02,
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

    for (let i = 0; i < IMMUNE_BACTERIA_COUNT; i += 1) {
      const group = new THREE.Group();

      // Primary silhouette: sculpted bacillus capsule
      const rodMesh = new THREE.Mesh(rodGeo, rodMat);
      group.add(rodMesh);

      // Secondary read: 2 matte peptidoglycan bands + luminous nucleoid core
      const bandFront = new THREE.Mesh(bandGeo, bandMat);
      bandFront.position.z = -0.14;
      group.add(bandFront);

      const bandRear = new THREE.Mesh(bandGeo, bandMat);
      bandRear.position.z = 0.14;
      group.add(bandRear);

      const nucleoid = new THREE.Mesh(nucleoidGeo, nucleoidMat);
      group.add(nucleoid);

      // Accent detail: 2 animated undulating flagella tails + soft toxic halo
      const flagella: THREE.Mesh[] = [];
      for (let f = 0; f < 2; f += 1) {
        const tail = new THREE.Mesh(flagellumGeo, flagellumMat);
        tail.position.set((f === 0 ? -1 : 1) * 0.08, (f === 0 ? 1 : -1) * 0.05, 0.36);
        group.add(tail);
        flagella.push(tail);
      }

      const haloMesh = new THREE.Mesh(bacteriaAuraGeo, bacteriaAuraMat);
      group.add(haloMesh);

      group.visible = false;
      this.root.add(group);

      this.bacteriaPool.push({
        kind: 'bacteria',
        group,
        flagella,
        haloMesh,
        x: 0,
        y: 0,
        z: -15,
        anchorX: 0,
        anchorY: 0,
        phase: i * 1.45,
        weaveSpeed: 1.75 + i * 0.18,
        weaveAmp: 0.42,
        swimSpeed: 5.5 + i * 0.22,
        lifecycle: 'inactive',
        engulfProgress: 0,
        captureX: 0,
        captureY: 0,
        captureZ: 0,
        pendingReward: false,
      });
    }

    // 2. Build Wave 2 Pool: 4 Composite Procedural Spiky Viruses (#d946ef / #f43f5e)
    const capsidGeo = new THREE.IcosahedronGeometry(0.32, 0);
    const rnaCoreGeo = new THREE.OctahedronGeometry(0.16, 0);
    const spikeStemGeo = new THREE.CylinderGeometry(0.022, 0.036, 0.2, 6);
    spikeStemGeo.translate(0, 0.1, 0);
    const spikeTipGeo = new THREE.SphereGeometry(0.058, 8, 8);
    const virusHaloGeo = new THREE.TorusGeometry(0.58, 0.026, 6, segs);

    const capsidMat = new THREE.MeshPhysicalMaterial({
      color: 0xd946ef,
      emissive: 0x9d174d,
      emissiveIntensity: 0.85,
      roughness: 0.22,
      metalness: 0.16,
      clearcoat: 0.82,
      clearcoatRoughness: 0.18,
    });
    const rnaCoreMat = new THREE.MeshStandardMaterial({
      color: 0xfda4af,
      emissive: 0xf43f5e,
      emissiveIntensity: 1.55,
      roughness: 0.2,
    });
    const spikeStemMat = new THREE.MeshStandardMaterial({
      color: 0x86198f,
      emissive: 0x701a75,
      emissiveIntensity: 0.4,
      roughness: 0.62, // >= 0.25 roughness contrast with capsid
      metalness: 0.08,
    });
    const spikeTipMat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xe11d48,
      emissiveIntensity: 1.25,
      roughness: 0.25,
    });
    const virusHaloMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    for (let i = 0; i < IMMUNE_VIRUS_COUNT; i += 1) {
      const group = new THREE.Group();

      // Primary silhouette: faceted crimson-violet icosahedral capsid
      const capsid = new THREE.Mesh(capsidGeo, capsidMat);
      group.add(capsid);

      // Secondary read: luminous inner RNA core + 12 protruding spike studs
      const rnaCore = new THREE.Mesh(rnaCoreGeo, rnaCoreMat);
      group.add(rnaCore);

      for (let s = 0; s < VIRUS_SPIKE_DIRS.length; s += 1) {
        const d = VIRUS_SPIKE_DIRS[s];
        SCRATCH_VEC3.set(d[0], d[1], d[2]).normalize();

        const spikePivot = new THREE.Group();
        spikePivot.quaternion.setFromUnitVectors(_upVec, SCRATCH_VEC3);
        spikePivot.position.copy(SCRATCH_VEC3).multiplyScalar(0.28);

        const stem = new THREE.Mesh(spikeStemGeo, spikeStemMat);
        spikePivot.add(stem);

        const tip = new THREE.Mesh(spikeTipGeo, spikeTipMat);
        tip.position.y = 0.21;
        spikePivot.add(tip);

        group.add(spikePivot);
      }

      // Accent detail: rotating magenta-rose danger aura halo
      const haloMesh = new THREE.Mesh(virusHaloGeo, virusHaloMat);
      group.add(haloMesh);

      group.visible = false;
      this.root.add(group);

      this.virusPool.push({
        kind: 'virus',
        group,
        flagella: [],
        haloMesh,
        x: 0,
        y: 0,
        z: -16,
        anchorX: 0,
        anchorY: 0,
        phase: i * 1.68,
        weaveSpeed: 2.75 + i * 0.24,
        weaveAmp: 0.62,
        swimSpeed: 6.55 + i * 0.25,
        lifecycle: 'inactive',
        engulfProgress: 0,
        captureX: 0,
        captureY: 0,
        captureZ: 0,
        pendingReward: false,
      });
    }

    // 3. Build Chemotaxis Target Beacon Ring & Chemical Gradient Trail
    this.beaconGroup = new THREE.Group();
    const beaconOuterGeo = new THREE.TorusGeometry(0.84, 0.036, 8, segs + 6);
    this.beaconOuterMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.beaconOuterRing = new THREE.Mesh(beaconOuterGeo, this.beaconOuterMat);
    this.beaconGroup.add(this.beaconOuterRing);

    const beaconInnerGeo = new THREE.TorusGeometry(0.62, 0.028, 6, 6);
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

    // 4. Build Luminous Cyan-Emerald Phagosome Engulfing Bubble & Burst Pool
    const phagosomeGeo = new THREE.IcosahedronGeometry(0.56, 2);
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

    const burstGeo = new THREE.OctahedronGeometry(0.088, 0);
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
    this.stage = 'bacteria_wave';
    this.timeRemaining =
      IMMUNE_MISSION_INITIAL_TIME_SEC + this.skillModifiers.bonusSeconds;
    this.tissueHealth = 100;
    this.eliminated = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.radarAngleRad = 0;
    this.radarDistance = 1;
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

    this.deactivatePool(this.virusPool);
    this.activateWave(this.bacteriaPool, -8.5, -4.4);

    this.setFeedback(
      'موج ۱: ۴ باکتری را ردیابی و فاگوسیتوز کن!',
      'Wave 1: Track & engulf 4 bacteria!',
    );
    this.emitSnapshot();
  }

  private deactivatePool(pool: PathogenEntity[]): void {
    for (let i = 0; i < pool.length; i += 1) {
      const p = pool[i];
      p.lifecycle = 'inactive';
      p.engulfProgress = 0;
      p.pendingReward = false;
      p.group.visible = false;
      p.group.scale.setScalar(1);
    }
  }

  private activateWave(
    pool: PathogenEntity[],
    startZ: number,
    spacingZ: number,
  ): void {
    for (let i = 0; i < pool.length; i += 1) {
      const p = pool[i];
      const offset = LANE_SPAWN_OFFSETS[(i + this.spawnCycle) % LANE_SPAWN_OFFSETS.length];
      p.anchorX = offset[0];
      p.anchorY = offset[1];
      p.x = offset[0];
      p.y = offset[1];
      p.z = startZ + i * spacingZ;
      p.phase = i * 1.55 + this.elapsed;
      p.lifecycle = 'alive';
      p.engulfProgress = 0;
      p.pendingReward = false;
      p.group.visible = true;
      p.group.scale.setScalar(1);
      p.group.position.set(p.x, p.y, p.z);
    }
    this.spawnCycle += 1;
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
    speed = 5.8,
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
      p.scale = 0.78 + (i % 3) * 0.35;
    }
  }

  private emitSnapshot(): void {
    if (this.disposed) return;
    this.onSnapshot({
      status: this.status,
      stage: this.stage,
      timeRemaining: Math.round(this.timeRemaining * 10) / 10,
      tissueHealth: Math.round(this.tissueHealth),
      eliminated: this.eliminated,
      targetTotal: IMMUNE_TARGET_TOTAL,
      combo: this.combo,
      radarAngleRad: Math.round(this.radarAngleRad * 100) / 100,
      radarDistance: Math.round(this.radarDistance * 100) / 100,
      hasNearbyTarget: this.hasNearbyTarget,
      score: this.score,
      stars: this.stars,
      feedbackTextFa: this.feedbackTextFa,
      feedbackTextEn: this.feedbackTextEn,
    });
  }

  private beginEngulf(entity: PathogenEntity): void {
    entity.lifecycle = 'engulfing';
    entity.engulfProgress = 0;
    entity.captureX = entity.x;
    entity.captureY = entity.y;
    entity.captureZ = entity.z;
    entity.pendingReward = true;

    // Immediate responsive combo, score & tissue health recovery on capture
    this.combo = this.comboTimer > 0 ? this.combo + 1 : 1;
    this.comboTimer = COMBO_WINDOW_SEC;

    const basePoints = entity.kind === 'bacteria' ? 150 : 220;
    const comboBonus = (this.combo - 1) * 40;
    const gained = basePoints + comboBonus;

    this.score += gained;
    const healAmount =
      TISSUE_HEAL_ON_ENGULF * this.skillModifiers.wbcTissueHealMult;
    this.tissueHealth = Math.min(100, this.tissueHealth + healAmount);
    this.eliminated += 1;
    this.strikeLungeTimer = 0.32;
    this.celebrationFlash = 1.0;

    const comboSuffix = this.combo > 1 ? ` · ×${this.combo}` : '';
    this.setFeedback(
      `فاگوسیتوز موفق! +${gained}${comboSuffix}`,
      `Phagocytosis! +${gained}${comboSuffix}`,
    );
  }

  private getActivePool(): PathogenEntity[] {
    return this.stage === 'bacteria_wave' ? this.bacteriaPool : this.virusPool;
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
    outEffect: ImmuneMissionFrameEffect,
  ): void {
    if (this.disposed) return;
    this.refreshSkillModifiers();
    const safeDt = Math.min(Math.max(dt, 0), 0.1);
    this.elapsed += safeDt;

    // Decay transient FX timers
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
      // 1. Countdown Timer
      this.timeRemaining = Math.max(0, this.timeRemaining - safeDt);

      // 2. Update active wave pathogens, evasion, engulfing pull, and nearest Chemotaxis target
      const pool = this.getActivePool();
      let aliveCount = 0;
      let engulfingCount = 0;
      let nearestEntity: PathogenEntity | null = null;
      let nearestDistSq = Infinity;
      let engulfingVisualEntity: PathogenEntity | null = null;

      for (let i = 0; i < pool.length; i += 1) {
        const p = pool[i];
        if (p.lifecycle === 'inactive' || p.lifecycle === 'eliminated') {
          continue;
        }

        if (p.lifecycle === 'engulfing') {
          engulfingCount += 1;
          p.engulfProgress = Math.min(1, p.engulfProgress + safeDt / ENGULF_DURATION_SEC);
          const easeIn = p.engulfProgress * p.engulfProgress;

          // Pull pathogen directly into the Neutrophil center and shrink into phagosome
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
            p.pendingReward = false;
            p.group.visible = false;
            this.triggerBurst(
              heroPos.x,
              heroPos.y,
              heroPos.z - 0.15,
              p.kind === 'bacteria' ? 0x34d399 : 0x38bdf8,
              6.6,
            );
            needsImmediateSnapshot = true;
          }
          continue;
        }

        // Alive pathogen movement inside the blood vessel corridor
        aliveCount += 1;
        p.phase += safeDt * p.weaveSpeed;

        // Relative Z approach: hero cruises faster than pathogen so hero closes distance smoothly
        p.z += travelDelta - p.swimSpeed * safeDt;
        if (p.z > TUNNEL_LOOP_BEHIND_Z) {
          // Seamlessly loop missed pathogen ahead inside vessel so wave never stalls
          p.z = TUNNEL_RESPAWN_AHEAD_Z - (i % 3) * 2.2;
          const lane = LANE_SPAWN_OFFSETS[(i + this.spawnCycle) % LANE_SPAWN_OFFSETS.length];
          p.anchorX = lane[0];
          p.anchorY = lane[1];
          this.spawnCycle += 1;
        } else if (p.z < TUNNEL_MAX_DEPTH_Z) {
          p.z = TUNNEL_MAX_DEPTH_Z;
        }

        // Organic lateral weaving
        const targetX = p.anchorX + Math.sin(p.phase) * p.weaveAmp;
        const targetY = p.anchorY + Math.cos(p.phase * 0.85) * p.weaveAmp;
        p.x = THREE.MathUtils.damp(p.x, targetX, p.kind === 'virus' ? 5.2 : 4.0, safeDt);
        p.y = THREE.MathUtils.damp(p.y, targetY, p.kind === 'virus' ? 5.2 : 4.0, safeDt);

        // Wave 2 Viruses dodge slightly away when Neutrophil closes in
        if (p.kind === 'virus') {
          const toHeroX = p.x - heroPos.x;
          const toHeroY = p.y - heroPos.y;
          const toHeroZ = p.z - heroPos.z;
          const distXY = Math.hypot(toHeroX, toHeroY);
          if (Math.abs(toHeroZ) < 5.6 && distXY < 2.2 && distXY > 0.08) {
            const dodgePush = 1.65 * safeDt;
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

        // Radial clamp inside blood vessel lumen
        const radSq = p.x * p.x + p.y * p.y;
        if (radSq > VESSEL_LANE_RADIUS * VESSEL_LANE_RADIUS) {
          const inv = VESSEL_LANE_RADIUS / Math.sqrt(radSq);
          p.x *= inv;
          p.y *= inv;
        }

        p.group.position.set(p.x, p.y, p.z);

        // Pathogen-specific procedural animation
        if (p.kind === 'bacteria') {
          p.group.rotation.z = Math.sin(p.phase * 1.4) * 0.32;
          p.group.rotation.y = Math.cos(p.phase * 1.1) * 0.28;
          p.group.rotation.x = Math.sin(p.phase * 0.9) * 0.16;
          for (let f = 0; f < p.flagella.length; f += 1) {
            p.flagella[f].rotation.y =
              Math.sin(this.elapsed * 14 + p.phase + f * Math.PI) * 0.42;
            p.flagella[f].rotation.x =
              Math.cos(this.elapsed * 11 + p.phase + f * 1.4) * 0.25;
          }
          p.haloMesh.scale.setScalar(0.94 + Math.sin(p.phase * 2.2) * 0.09);
        } else {
          p.group.rotation.x += safeDt * 1.45;
          p.group.rotation.y += safeDt * 1.95;
          p.haloMesh.rotation.z -= safeDt * 2.8;
          p.haloMesh.scale.setScalar(0.92 + Math.sin(this.elapsed * 6.5 + i) * 0.1);
        }

        // Track nearest active pathogen for Chemotaxis Radar & Phagocytosis
        const dx = p.x - heroPos.x;
        const dy = p.y - heroPos.y;
        const dz = p.z - heroPos.z;
        const distSq = dx * dx + dy * dy + dz * dz;
        if (distSq < nearestDistSq) {
          nearestDistSq = distSq;
          nearestEntity = p;
        }
      }

      // 3. Phagosome engulfing bubble visual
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

      // 4. Chemotaxis Radar & Phagocytosis Strike Evaluation
      const prevNearby = this.hasNearbyTarget;
      if (nearestEntity) {
        const dx = nearestEntity.x - heroPos.x;
        const dy = nearestEntity.y - heroPos.y;
        const dz = nearestEntity.z - heroPos.z;
        const dist3D = Math.sqrt(nearestDistSq);
        const distXY = Math.hypot(dx, dy);

        // 2D screen-space compass angle (0 = straight up, +PI/2 = right, -PI/2 = left)
        if (distXY > 0.08) {
          this.radarAngleRad = Math.atan2(dx, dy);
        } else {
          this.radarAngleRad = 0;
        }
        this.radarDistance = THREE.MathUtils.clamp((dist3D - 1.2) / 18.0, 0, 1);

        const strikeRange3D = STRIKE_RANGE_3D * this.skillModifiers.wbcRangeMult;
        const strikeRangeXY = 2.3 * this.skillModifiers.wbcRangeMult;
        const inStrikeRange =
          dist3D <= strikeRange3D ||
          (Math.abs(dz) < 3.7 && distXY < strikeRangeXY);
        this.hasNearbyTarget = inStrikeRange;

        // Position glowing cyan-amber (or emerald when locked) Chemotaxis Beacon on nearest target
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

        // Chemical gradient trail beads flowing from target back toward the Neutrophil
        this.trailMesh.visible = dist3D > 1.65;
        if (this.trailMesh.visible) {
          for (let b = 0; b < TRAIL_BEAD_COUNT; b += 1) {
            const flowT =
              ((b / TRAIL_BEAD_COUNT) - (this.elapsed * 0.75) % 1 + 1) % 1;
            const t = 0.14 + flowT * 0.74;
            const sway = Math.sin(this.elapsed * 5.5 + b * 1.1) * 0.08;
            _trailDummy.position.set(
              THREE.MathUtils.lerp(heroPos.x, nearestEntity.x, t) + sway,
              THREE.MathUtils.lerp(heroPos.y, nearestEntity.y, t) - sway * 0.7,
              THREE.MathUtils.lerp(heroPos.z - 0.35, nearestEntity.z, t),
            );
            const fade = Math.sin(flowT * Math.PI);
            _trailDummy.scale.setScalar((0.55 + fade * 0.9) * (inStrikeRange ? 1.25 : 1));
            _trailDummy.rotation.set(this.elapsed * 3 + b, this.elapsed * 2, 0);
            _trailDummy.updateMatrix();
            this.trailMesh.setMatrixAt(b, _trailDummy.matrix);
          }
          this.trailMesh.instanceMatrix.needsUpdate = true;
        }

        // Check Phagocytosis Engulf trigger:
        // (a) Ability button pressed while inside strike range, OR
        // (b) Direct collision / close pass while Chemotaxis Pulse is actively running
        const canEngulfByPress = abilityJustTriggered && inStrikeRange;
        const pulseRange3D =
          PULSE_COLLISION_RANGE_3D * this.skillModifiers.wbcRangeMult;
        const pulseAssistRange = 3.35 * this.skillModifiers.wbcRangeMult;
        const canEngulfByPulse =
          isAbilityActive &&
          (dist3D <= pulseRange3D ||
            (inStrikeRange && dist3D <= pulseAssistRange));

        if (canEngulfByPress || canEngulfByPulse) {
          this.beginEngulf(nearestEntity);
          aliveCount = Math.max(0, aliveCount - 1);
          engulfingCount += 1;
          needsImmediateSnapshot = true;
        }
      } else {
        this.hasNearbyTarget = false;
        this.radarDistance = 1;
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

      // 5. Tissue Health Drain (~1.2%/sec per active alive pathogen, mitigated by antibody skill)
      if (aliveCount > 0) {
        const drain =
          aliveCount *
          TISSUE_DRAIN_PER_THREAT_PER_SEC *
          this.skillModifiers.wbcTissueDrainMult *
          safeDt;
        this.tissueHealth = Math.max(0, this.tissueHealth - drain);
        if (this.tissueHealth < 35) {
          this.warningFlash = Math.max(
            this.warningFlash,
            0.35 + Math.sin(this.elapsed * 7) * 0.25,
          );
        }
      }

      // 6. Wave Progression & Victory / Defeat Evaluation
      if (this.tissueHealth <= 0 || this.timeRemaining <= 0) {
        this.status = 'timeout';
        this.stars = 0;
        this.hasNearbyTarget = false;
        this.beaconGroup.visible = false;
        this.trailMesh.visible = false;
        this.warningFlash = 1.0;
        if (this.tissueHealth <= 0) {
          this.setFeedback('بافت آسیب دید!', 'Tissue Compromised!');
        } else {
          this.setFeedback('زمان تمام شد!', 'Time Expired!');
        }
        needsImmediateSnapshot = true;
      } else if (aliveCount === 0 && engulfingCount === 0) {
        if (this.stage === 'bacteria_wave') {
          // Transition cleanly to Wave 2: 4 Spiky Viruses
          this.stage = 'virus_wave';
          this.deactivatePool(this.bacteriaPool);
          this.activateWave(this.virusPool, -10.5, -4.4);
          this.celebrationFlash = 0.9;
          this.setFeedback(
            'موج ویروس‌ها رسید!',
            'Virus Wave Incoming!',
          );
          needsImmediateSnapshot = true;
        } else if (this.eliminated >= IMMUNE_TARGET_TOTAL) {
          // All 8 pathogens eliminated -> Victory!
          this.status = 'victory';
          this.hasNearbyTarget = false;
          this.beaconGroup.visible = false;
          this.trailMesh.visible = false;
          this.score += Math.round(this.timeRemaining * 10 + this.tissueHealth * 3);
          if (this.tissueHealth >= 75 && this.timeRemaining >= 20) {
            this.stars = 3;
          } else if (this.tissueHealth >= 45) {
            this.stars = 2;
          } else {
            this.stars = 1;
          }
          this.celebrationFlash = 1.0;
          this.setFeedback(
            'عفونت پاکسازی شد!',
            'Infection Cleared!',
          );
          needsImmediateSnapshot = true;
        }
      }
    }

    // 7. Throttled UI Snapshot Dispatch (~7 Hz or instant on discrete event)
    this.snapshotAccum += safeDt;
    if (needsImmediateSnapshot || this.snapshotAccum >= UI_SNAPSHOT_INTERVAL_SEC) {
      this.snapshotAccum = 0;
      if (this.status === 'playing' || needsImmediateSnapshot) {
        this.emitSnapshot();
      }
    }

    // 8. Write zero-allocation frame effects for cellularHeroScene
    const lungeFactor = this.strikeLungeTimer > 0 ? this.strikeLungeTimer / 0.32 : 0;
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
