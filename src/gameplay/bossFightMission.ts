import * as THREE from 'three';
import { type GraphicsQuality, gameStore } from '../store/gameStore';
import {
  SCRATCH_COLOR,
  disposeObject3D,
} from '../scene/memoryUtils';
import {
  BOSS_FIGHT_INITIAL_TIME_SEC,
  type BossFightMissionFrameEffect,
  type BossFightSnapshot,
  type BossId,
  type BossPhaseState,
  type MissionStatus,
  getBossMeta,
} from './missionTypes';
import {
  type SkillLevels,
  type SkillModifiers,
  computeSkillModifiers,
  createDefaultSkillModifiers,
  fillSkillModifiers,
} from './skillTree';

const UI_SNAPSHOT_INTERVAL_SEC = 0.14; // ~7 Hz throttled UI snapshots
const FEEDBACK_DURATION_SEC = 2.15;
const VULNERABLE_WINDOW_SEC = 7.0;
const CYTOKINE_VULNERABLE_WINDOW_SEC = 7.5;
const ORB_HIT_GRACE_SEC = 0.32;
const BOSS_CORE_Z = -3.45;
const ORB_ORBIT_Z = -1.55;
const VESSEL_LANE_RADIUS = 1.85;

const ORB_INTERACT_RANGE_XY = 1.32;
const ORB_DIRECT_COLLECT_XY = 0.72; // Used for HDL auto-collect on close touch
const CORE_STRIKE_RANGE_XY = 1.38;
const MAX_MECH_ORBS = 3;
const HAZARD_POOL_COUNT = 4;
const CYTOKINE_SPARK_COUNT = 24;
const BURST_PARTICLE_COUNT = 32;

// Pre-allocated scratch helpers (ZERO per-frame GC allocations)
const _sparkDummy = new THREE.Object3D();
const _burstDummy = new THREE.Object3D();
const _cyanColor = new THREE.Color(0x38bdf8);
const _emeraldColor = new THREE.Color(0x10b981);
const _tealColor = new THREE.Color(0x2dd4bf);
const _goldColor = new THREE.Color(0xfbbf24);
const _crimsonColor = new THREE.Color(0xf43f5e);
const _violetColor = new THREE.Color(0xa855f7);
const _sereneBlueColor = new THREE.Color(0x0ea5e9);

interface MechanismOrbEntity {
  group: THREE.Group;
  coreMat: THREE.MeshStandardMaterial;
  ringMesh: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  active: boolean;
  angle: number;
  orbitRadius: number;
  orbitSpeed: number;
  x: number;
  y: number;
  z: number;
}

interface BossHazardEntity {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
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
 * Phase 68: Chapter 7 — Biological Boss Fights (Mechanism-Based 3D Boss Engine).
 *
 * 1. Thrombus Blood Clot (`thrombus_clot`): Activate 3 blue Plasmin/tPA nodes to dissolve the golden Fibrin cage, then strike the exposed clot core.
 * 2. Coronary Plaque (`coronary_plaque`): Collect/activate 3 green HDL Scavenger orbs to shrink the lipid core, then trigger Stent expansion in the vulnerable window.
 * 3. Cytokine Storm (`cytokine_storm`): Avoid attacking during Storm Surge; activate 2 cool teal IL-10 Modulator orbs to calm the vortex, then neutralize the core.
 */
export class BossFightMission {
  public readonly root: THREE.Group;

  private readonly onSnapshot: (snapshot: BossFightSnapshot) => void;
  private readonly bossAnchorGroup: THREE.Group;

  // Boss 1: Thrombus Blood Clot visuals
  private readonly thrombusGroup: THREE.Group;
  private readonly thrombusCoreMesh: THREE.Mesh;
  private readonly thrombusCoreMat: THREE.MeshPhysicalMaterial;
  private readonly fibrinCageGroup: THREE.Group;
  private readonly fibrinCageMats: THREE.MeshStandardMaterial[] = [];

  // Boss 2: Coronary Plaque visuals
  private readonly plaqueGroup: THREE.Group;
  private readonly plaqueBulgeGroup: THREE.Group;
  private readonly plaqueLipidMat: THREE.MeshPhysicalMaterial;
  private readonly plaqueCapMat: THREE.MeshPhysicalMaterial;
  private readonly stentMesh: THREE.Mesh;
  private readonly stentMat: THREE.MeshBasicMaterial;

  // Boss 3: Cytokine Storm visuals
  private readonly stormGroup: THREE.Group;
  private readonly stormCoreMesh: THREE.Mesh;
  private readonly stormCoreMat: THREE.MeshPhysicalMaterial;
  private readonly stormRingA: THREE.Mesh;
  private readonly stormRingB: THREE.Mesh;
  private readonly stormRingMat: THREE.MeshBasicMaterial;
  private readonly stormSparksMesh: THREE.InstancedMesh;
  private readonly stormSparkMat: THREE.MeshBasicMaterial;

  // Mechanism Orbs (reused across all 3 bosses: 3 Plasmin / 3 HDL / 2 IL-10)
  private readonly mechOrbs: MechanismOrbEntity[] = [];

  // Target Lock Reticle Beacon
  private readonly beaconGroup: THREE.Group;
  private readonly beaconOuterRing: THREE.Mesh;
  private readonly beaconInnerRing: THREE.Mesh;
  private readonly beaconOuterMat: THREE.MeshBasicMaterial;
  private readonly beaconInnerMat: THREE.MeshBasicMaterial;

  // Pooled Boss Hazard Projectiles
  private readonly hazards: BossHazardEntity[] = [];
  private hazardSpawnTimer = 2.4;
  private hazardCycle = 0;

  // Radial Burst Particle Pool
  private readonly burstMesh: THREE.InstancedMesh;
  private readonly burstMat: THREE.MeshBasicMaterial;
  private readonly burstParticles: BurstParticleState[] = [];
  private burstAge = 99;
  private burstDuration = 0.62;

  // Gameplay state
  private bossId: BossId = 'thrombus_clot';
  private status: MissionStatus = 'playing';
  private bossHp = 100;
  private shieldHp = 100;
  private maxCycleShieldHp = 100;
  private cycleIndex = 0;
  private phaseState: BossPhaseState = 'shielded';
  private vulnerableTimer = 0;
  private vesselIntegrity = 100;
  private timeRemaining = BOSS_FIGHT_INITIAL_TIME_SEC;
  private hasActionTarget = false;
  private actionPromptFa = '';
  private actionPromptEn = '';
  private mechanismHintFa = '';
  private mechanismHintEn = '';
  private score = 0;
  private stars: 0 | 1 | 2 | 3 = 0;
  private feedbackTextFa = '';
  private feedbackTextEn = '';
  private feedbackTimer = 0;

  // Animation & FX timers
  private elapsed = 0;
  private snapshotAccum = 0;
  private lungeTimer = 0;
  private recoilTimer = 0;
  private orbCooldownTimer = 0;
  private stentExpandTimer = 0;
  private warningFlash = 0;
  private celebrationFlash = 0;
  private actionReadyGlow = 0;
  private disposed = false;
  private cachedSkillLevels: SkillLevels | null = null;
  private skillModifiers: SkillModifiers = createDefaultSkillModifiers();

  constructor(
    bossId: BossId,
    quality: GraphicsQuality,
    onSnapshot: (snapshot: BossFightSnapshot) => void,
  ) {
    this.onSnapshot = onSnapshot;
    this.root = new THREE.Group();
    this.root.name = 'BossFightMissionRoot';

    const segs = quality === 'low' ? 14 : quality === 'medium' ? 20 : 28;

    this.bossAnchorGroup = new THREE.Group();
    this.bossAnchorGroup.position.set(0, 0, BOSS_CORE_Z);
    this.root.add(this.bossAnchorGroup);

    // -------------------------------------------------------------------------
    // 1. Boss 1 Visuals: Thrombus Blood Clot + Golden Fibrin Cage
    // -------------------------------------------------------------------------
    this.thrombusGroup = new THREE.Group();
    const clotMainGeo = new THREE.IcosahedronGeometry(0.86, 2);
    const posAttr = clotMainGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i += 1) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      const vz = posAttr.getZ(i);
      const bump =
        1 +
        0.15 * Math.sin(vx * 5.2 + vy * 4.1) * Math.cos(vz * 4.8) +
        0.08 * Math.cos(vy * 7.4 - vx * 3.9);
      posAttr.setXYZ(i, vx * bump, vy * bump, vz * bump);
    }
    clotMainGeo.computeVertexNormals();

    this.thrombusCoreMat = new THREE.MeshPhysicalMaterial({
      color: 0x881337,
      emissive: 0x4c0519,
      emissiveIntensity: 0.72,
      roughness: 0.34,
      metalness: 0.08,
      clearcoat: 0.65,
      clearcoatRoughness: 0.22,
    });
    this.thrombusCoreMesh = new THREE.Mesh(clotMainGeo, this.thrombusCoreMat);
    this.thrombusGroup.add(this.thrombusCoreMesh);

    // Trapped RBC nodules embedded in clot
    const noduleGeo = new THREE.SphereGeometry(0.24, 10, 10);
    const noduleMat = new THREE.MeshStandardMaterial({
      color: 0x9f1239,
      emissive: 0x5f0a21,
      emissiveIntensity: 0.45,
      roughness: 0.4,
    });
    const noduleOffsets: readonly [number, number, number][] = [
      [-0.62, 0.38, 0.44],
      [0.64, -0.3, 0.42],
      [-0.36, -0.58, 0.48],
      [0.42, 0.56, 0.36],
      [0.05, 0.14, 0.78],
    ];
    for (let i = 0; i < noduleOffsets.length; i += 1) {
      const n = new THREE.Mesh(noduleGeo, noduleMat);
      n.position.set(
        noduleOffsets[i][0],
        noduleOffsets[i][1],
        noduleOffsets[i][2],
      );
      this.thrombusGroup.add(n);
    }

    // Thick glowing golden Fibrin Cage wrapping the thrombus
    this.fibrinCageGroup = new THREE.Group();
    const fibrinRingGeo = new THREE.TorusGeometry(1.14, 0.052, 8, segs + 6);
    const fibrinRingAngles: readonly [number, number, number][] = [
      [0.35, 0.2, 0],
      [-0.45, 1.05, 0.4],
      [1.15, -0.35, 0.7],
      [0.8, 0.85, -0.5],
    ];
    for (let i = 0; i < fibrinRingAngles.length; i += 1) {
      const mat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 1.05,
        roughness: 0.25,
        transparent: true,
        opacity: 0.92,
      });
      this.fibrinCageMats.push(mat);
      const ring = new THREE.Mesh(fibrinRingGeo, mat);
      ring.rotation.set(
        fibrinRingAngles[i][0],
        fibrinRingAngles[i][1],
        fibrinRingAngles[i][2],
      );
      this.fibrinCageGroup.add(ring);
    }
    this.thrombusGroup.add(this.fibrinCageGroup);
    this.bossAnchorGroup.add(this.thrombusGroup);

    // -------------------------------------------------------------------------
    // 2. Boss 2 Visuals: Coronary Plaque + Fragile Red Cap + Golden Stent
    // -------------------------------------------------------------------------
    this.plaqueGroup = new THREE.Group();
    this.plaqueBulgeGroup = new THREE.Group();

    this.plaqueLipidMat = new THREE.MeshPhysicalMaterial({
      color: 0xf59e0b,
      emissive: 0xb45309,
      emissiveIntensity: 0.65,
      roughness: 0.3,
      metalness: 0.1,
      clearcoat: 0.7,
    });
    this.plaqueCapMat = new THREE.MeshPhysicalMaterial({
      color: 0xf43f5e,
      emissive: 0xbe123c,
      emissiveIntensity: 0.9,
      roughness: 0.22,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
    });

    // Constricting atherosclerotic wall arc lobes
    const plaqueLobeGeo = new THREE.SphereGeometry(0.95, segs, segs);
    const plaqueLobeOffsets: readonly [number, number, number, number][] = [
      [-1.12, -0.68, 0, 1.15],
      [1.14, 0.56, 0.12, 1.05],
      [0.48, -1.16, -0.15, 0.96],
      [-0.56, 1.12, 0.1, 0.92],
    ];
    for (let i = 0; i < plaqueLobeOffsets.length; i += 1) {
      const lobe = new THREE.Mesh(plaqueLobeGeo, this.plaqueLipidMat);
      lobe.position.set(
        plaqueLobeOffsets[i][0],
        plaqueLobeOffsets[i][1],
        plaqueLobeOffsets[i][2],
      );
      lobe.scale.set(
        plaqueLobeOffsets[i][3],
        plaqueLobeOffsets[i][3] * 0.85,
        1.35,
      );
      this.plaqueBulgeGroup.add(lobe);
    }

    // Fragile glowing red fibrous cap ring constricting lumen
    const capRingGeo = new THREE.TorusGeometry(1.18, 0.16, 10, segs + 6);
    const capRingMesh = new THREE.Mesh(capRingGeo, this.plaqueCapMat);
    capRingMesh.renderOrder = 2;
    this.plaqueBulgeGroup.add(capRingMesh);
    this.plaqueGroup.add(this.plaqueBulgeGroup);

    // Golden Stent Expansion Wire Mesh (expands when vulnerable & triggered)
    const stentGeo = new THREE.CylinderGeometry(1.05, 1.05, 2.2, 14, 4, true);
    stentGeo.rotateX(Math.PI * 0.5);
    this.stentMat = new THREE.MeshBasicMaterial({
      color: 0xfde047,
      wireframe: true,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.stentMesh = new THREE.Mesh(stentGeo, this.stentMat);
    this.stentMesh.visible = false;
    this.plaqueGroup.add(this.stentMesh);

    this.plaqueGroup.visible = false;
    this.bossAnchorGroup.add(this.plaqueGroup);

    // -------------------------------------------------------------------------
    // 3. Boss 3 Visuals: Cytokine Storm Vortex + Orbiting Inflammatory Sparks
    // -------------------------------------------------------------------------
    this.stormGroup = new THREE.Group();
    const stormCoreGeo = new THREE.OctahedronGeometry(0.76, 2);
    this.stormCoreMat = new THREE.MeshPhysicalMaterial({
      color: 0xa855f7,
      emissive: 0xf43f5e,
      emissiveIntensity: 1.15,
      roughness: 0.18,
      metalness: 0.18,
      clearcoat: 0.85,
    });
    this.stormCoreMesh = new THREE.Mesh(stormCoreGeo, this.stormCoreMat);
    this.stormGroup.add(this.stormCoreMesh);

    this.stormRingMat = new THREE.MeshBasicMaterial({
      color: 0xf43f5e,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const stormRingAGeo = new THREE.TorusGeometry(1.22, 0.055, 8, segs + 6);
    this.stormRingA = new THREE.Mesh(stormRingAGeo, this.stormRingMat);
    this.stormGroup.add(this.stormRingA);

    const stormRingBGeo = new THREE.TorusGeometry(1.52, 0.042, 8, segs + 6);
    this.stormRingB = new THREE.Mesh(stormRingBGeo, this.stormRingMat);
    this.stormRingB.rotation.x = Math.PI * 0.36;
    this.stormGroup.add(this.stormRingB);

    const sparkGeo = new THREE.OctahedronGeometry(0.095, 0);
    this.stormSparkMat = new THREE.MeshBasicMaterial({
      color: 0xfb7185,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.stormSparksMesh = new THREE.InstancedMesh(
      sparkGeo,
      this.stormSparkMat,
      CYTOKINE_SPARK_COUNT,
    );
    this.stormSparksMesh.frustumCulled = false;
    this.stormGroup.add(this.stormSparksMesh);

    this.stormGroup.visible = false;
    this.bossAnchorGroup.add(this.stormGroup);

    // -------------------------------------------------------------------------
    // 4. Shared Mechanism Orbs Pool (3 Orbs: Plasmin / HDL / IL-10)
    // -------------------------------------------------------------------------
    const orbCoreGeo = new THREE.IcosahedronGeometry(0.24, 1);
    const orbRingGeo = new THREE.TorusGeometry(0.38, 0.03, 6, 20);
    for (let i = 0; i < MAX_MECH_ORBS; i += 1) {
      const group = new THREE.Group();
      const coreMat = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0284c7,
        emissiveIntensity: 1.35,
        roughness: 0.2,
      });
      const core = new THREE.Mesh(orbCoreGeo, coreMat);
      group.add(core);

      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.8,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const ringMesh = new THREE.Mesh(orbRingGeo, ringMat);
      group.add(ringMesh);

      group.visible = false;
      this.root.add(group);
      this.mechOrbs.push({
        group,
        coreMat,
        ringMesh,
        ringMat,
        active: false,
        angle: (i / MAX_MECH_ORBS) * Math.PI * 2,
        orbitRadius: 1.24,
        orbitSpeed: 0.72,
        x: 0,
        y: 0,
        z: ORB_ORBIT_Z,
      });
    }

    // -------------------------------------------------------------------------
    // 5. Target Lock Reticle Beacon
    // -------------------------------------------------------------------------
    this.beaconGroup = new THREE.Group();
    const beaconOuterGeo = new THREE.TorusGeometry(0.62, 0.032, 8, segs);
    this.beaconOuterMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.beaconOuterRing = new THREE.Mesh(beaconOuterGeo, this.beaconOuterMat);
    this.beaconGroup.add(this.beaconOuterRing);

    const beaconInnerGeo = new THREE.TorusGeometry(0.44, 0.024, 6, 6);
    this.beaconInnerMat = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.beaconInnerRing = new THREE.Mesh(beaconInnerGeo, this.beaconInnerMat);
    this.beaconGroup.add(this.beaconInnerRing);

    this.beaconGroup.visible = false;
    this.root.add(this.beaconGroup);

    // -------------------------------------------------------------------------
    // 6. Pooled Hazard Projectiles (Emboli / Cytokine Pulses to Dodge)
    // -------------------------------------------------------------------------
    const hazardGeo = new THREE.OctahedronGeometry(0.19, 1);
    for (let i = 0; i < HAZARD_POOL_COUNT; i += 1) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xf43f5e,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(hazardGeo, mat);
      mesh.visible = false;
      this.root.add(mesh);
      this.hazards.push({
        mesh,
        mat,
        active: false,
        x: 0,
        y: 0,
        z: BOSS_CORE_Z,
        vx: 0,
        vy: 0,
        vz: 4.5,
      });
    }

    // -------------------------------------------------------------------------
    // 7. Radial Burst Particle Pool
    // -------------------------------------------------------------------------
    const burstGeo = new THREE.OctahedronGeometry(0.095, 0);
    this.burstMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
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

    this.resetAndStart(bossId);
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

  public resetAndStart(bossId?: BossId): void {
    this.refreshSkillModifiers(true);
    if (bossId) {
      this.bossId = bossId;
    }

    const meta = getBossMeta(this.bossId);
    this.status = 'playing';
    this.bossHp = 100;
    this.shieldHp = 100;
    this.maxCycleShieldHp = 100;
    this.cycleIndex = 0;
    this.phaseState = meta.initialPhase;
    this.vulnerableTimer = 0;
    this.vesselIntegrity = 100;
    this.timeRemaining =
      BOSS_FIGHT_INITIAL_TIME_SEC + this.skillModifiers.bonusSeconds;
    this.hasActionTarget = false;
    this.actionPromptFa = '';
    this.actionPromptEn = '';
    this.mechanismHintFa = meta.hintFa;
    this.mechanismHintEn = meta.hintEn;
    this.score = 0;
    this.stars = 0;
    this.feedbackTextFa = meta.hintFa;
    this.feedbackTextEn = meta.hintEn;
    this.feedbackTimer = FEEDBACK_DURATION_SEC;

    this.elapsed = 0;
    this.snapshotAccum = 0;
    this.lungeTimer = 0;
    this.recoilTimer = 0;
    this.orbCooldownTimer = 0;
    this.stentExpandTimer = 0;
    this.warningFlash = 0;
    this.celebrationFlash = 0;
    this.actionReadyGlow = 0;
    this.hazardSpawnTimer = 2.6;
    this.burstAge = 99;
    this.burstMesh.visible = false;
    this.beaconGroup.visible = false;

    for (let i = 0; i < this.hazards.length; i += 1) {
      this.hazards[i].active = false;
      this.hazards[i].mesh.visible = false;
    }

    this.syncBossVisualVisibility();
    this.spawnMechanismOrbsForPhase();
    this.emitSnapshot();
  }

  private syncBossVisualVisibility(): void {
    this.thrombusGroup.visible = this.bossId === 'thrombus_clot';
    this.plaqueGroup.visible = this.bossId === 'coronary_plaque';
    this.stormGroup.visible = this.bossId === 'cytokine_storm';

    if (this.bossId === 'thrombus_clot') {
      this.fibrinCageGroup.visible = true;
      this.fibrinCageGroup.scale.setScalar(1);
      for (let i = 0; i < this.fibrinCageMats.length; i += 1) {
        this.fibrinCageMats[i].opacity = 0.92;
      }
    } else if (this.bossId === 'coronary_plaque') {
      this.plaqueBulgeGroup.scale.setScalar(1);
      this.stentMesh.visible = false;
      this.stentMat.opacity = 0;
    }
  }

  private spawnMechanismOrbsForPhase(): void {
    const count = this.bossId === 'cytokine_storm' ? 2 : 3;
    for (let i = 0; i < this.mechOrbs.length; i += 1) {
      const orb = this.mechOrbs[i];
      if (i >= count) {
        orb.active = false;
        orb.group.visible = false;
        continue;
      }

      orb.active = true;
      orb.angle = (i / count) * Math.PI * 2 + this.cycleIndex * 0.65;
      orb.orbitRadius = this.bossId === 'coronary_plaque' ? 1.15 : 1.3;
      orb.orbitSpeed = this.bossId === 'cytokine_storm' ? 0.88 : 0.68;
      orb.x = Math.cos(orb.angle) * orb.orbitRadius;
      orb.y = Math.sin(orb.angle) * orb.orbitRadius;
      orb.z = ORB_ORBIT_Z;
      orb.group.position.set(orb.x, orb.y, orb.z);
      orb.group.scale.setScalar(1);
      orb.group.visible = true;

      if (this.bossId === 'thrombus_clot') {
        orb.coreMat.color.setHex(0x38bdf8);
        orb.coreMat.emissive.setHex(0x0284c7);
        orb.ringMat.color.setHex(0x7dd3fc);
      } else if (this.bossId === 'coronary_plaque') {
        orb.coreMat.color.setHex(0x10b981);
        orb.coreMat.emissive.setHex(0x047857);
        orb.ringMat.color.setHex(0x6ee7b7);
      } else {
        orb.coreMat.color.setHex(0x2dd4bf);
        orb.coreMat.emissive.setHex(0x0f766e);
        orb.ringMat.color.setHex(0x99f6e4);
      }
    }
  }

  private deactivateMechanismOrbs(): void {
    for (let i = 0; i < this.mechOrbs.length; i += 1) {
      this.mechOrbs[i].active = false;
      this.mechOrbs[i].group.visible = false;
    }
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
    this.burstDuration = 0.58;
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
    const meta = getBossMeta(this.bossId);
    this.onSnapshot({
      status: this.status,
      bossId: this.bossId,
      bossNameFa: meta.nameFa,
      bossNameEn: meta.nameEn,
      bossHp: Math.max(0, Math.round(this.bossHp)),
      shieldHp: Math.max(0, Math.round(this.shieldHp)),
      phaseState: this.phaseState,
      vesselIntegrity: Math.max(0, Math.round(this.vesselIntegrity)),
      timeRemaining: Math.max(0, Math.round(this.timeRemaining * 10) / 10),
      mechanismHintFa: this.mechanismHintFa,
      mechanismHintEn: this.mechanismHintEn,
      hasActionTarget: this.hasActionTarget,
      actionPromptFa: this.actionPromptFa,
      actionPromptEn: this.actionPromptEn,
      score: this.score,
      stars: this.stars,
      feedbackTextFa: this.feedbackTextFa,
      feedbackTextEn: this.feedbackTextEn,
    });
  }

  private activateMechanismOrb(orb: MechanismOrbEntity): void {
    if (!orb.active || this.orbCooldownTimer > 0) return;

    orb.active = false;
    orb.group.visible = false;
    this.orbCooldownTimer = ORB_HIT_GRACE_SEC;
    this.lungeTimer = 0.24;
    this.celebrationFlash = 0.82;

    const shieldStep = this.bossId === 'cytokine_storm' ? 50 : 34;
    this.shieldHp = Math.max(0, this.shieldHp - shieldStep);
    this.score += 140;

    // Count remaining active orbs so shield cleanly reaches 0 when last orb is activated
    let remainingOrbs = 0;
    for (let i = 0; i < this.mechOrbs.length; i += 1) {
      if (this.mechOrbs[i].active) remainingOrbs += 1;
    }
    if (remainingOrbs === 0) {
      this.shieldHp = 0;
    }

    const burstColor =
      this.bossId === 'thrombus_clot'
        ? 0x38bdf8
        : this.bossId === 'coronary_plaque'
          ? 0x10b981
          : 0x2dd4bf;
    this.triggerBurst(orb.x, orb.y, orb.z, burstColor, 6.4);

    if (this.shieldHp <= 0) {
      // Transition into VULNERABLE window!
      this.phaseState = 'vulnerable';
      this.vulnerableTimer =
        this.bossId === 'cytokine_storm'
          ? CYTOKINE_VULNERABLE_WINDOW_SEC
          : VULNERABLE_WINDOW_SEC;
      this.deactivateMechanismOrbs();
      this.celebrationFlash = 1.0;

      // Slight vessel stabilization bonus scaled by Skill Tree
      const heal = Math.round(4 * this.skillModifiers.wbcTissueHealMult);
      this.vesselIntegrity = Math.min(100, this.vesselIntegrity + heal);

      if (this.bossId === 'thrombus_clot') {
        this.mechanismHintFa =
          'شبکه فیبرین حل شد! هسته لخته باز است — با قدرت ویژه ضربه بزن!';
        this.mechanismHintEn =
          'Fibrin dissolved! Core exposed — trigger Ability to strike!';
        this.setFeedback('فیبرین حل شد! به هسته ضربه بزن!', 'Fibrin Dissolved! Strike Core!');
      } else if (this.bossId === 'coronary_plaque') {
        this.mechanismHintFa =
          'پلاک کوچک شد! پنجره استنت‌گذاری باز است — قدرت ویژه را بزن!';
        this.mechanismHintEn =
          'Lipid core cleared! Stent window open — tap Ability to expand!';
        this.setFeedback('پنجره استنت باز شد!', 'Stent Expansion Window Open!');
      } else {
        this.mechanismHintFa =
          'طوفان آرام شد! هسته سیتوکینی آبی و آسیب‌پذیر است — خنثی‌سازی کن!';
        this.mechanismHintEn =
          'Storm calmed by IL-10! Neutralize the serene blue core now!';
        this.setFeedback('طوفان آرام شد! هسته را خنثی کن!', 'Storm Calmed! Neutralize Core!');
      }
    } else if (this.bossId === 'thrombus_clot') {
      this.setFeedback('پلاسمین فعال شد! -۳۴٪ فیبرین', 'Plasmin Activated! Fibrin -34%');
    } else if (this.bossId === 'coronary_plaque') {
      this.setFeedback('کلسترول HDL جذب شد!', 'HDL Cholesterol Cleared!');
    } else {
      this.setFeedback('تعدیل ایمنی IL-10 فعال شد!', 'IL-10 Immune Modulation!');
    }
  }

  private strikeBossCore(): void {
    if (this.phaseState !== 'vulnerable') {
      // Wrong physiological mechanism!
      this.recoilTimer = 0.28;
      this.warningFlash = 0.92;
      if (this.bossId === 'thrombus_clot') {
        this.setFeedback(
          'لخته با شبکه فیبرین محافظت شده! نقاط پلاسمین آبی را فعال کن',
          'Protected by fibrin mesh! Activate blue Plasmin nodes',
        );
        this.triggerBurst(0, 0, BOSS_CORE_Z + 1.0, 0xfbbf24, 5.4);
      } else if (this.bossId === 'coronary_plaque') {
        const dmg = 8 * this.skillModifiers.drainReductionMult;
        this.vesselIntegrity = Math.max(0, this.vesselIntegrity - dmg);
        this.setFeedback(
          'ضربه مستقیم خطر پارگی پلاک دارد! گوی‌های HDL سبز را جذب کن',
          'Direct hit risks plaque rupture! Collect green HDL orbs',
        );
        this.triggerBurst(0, 0, BOSS_CORE_Z + 1.0, 0xf43f5e, 5.8);
      } else {
        const dmg = 9 * this.skillModifiers.drainReductionMult;
        this.vesselIntegrity = Math.max(0, this.vesselIntegrity - dmg);
        this.setFeedback(
          'در اوج طوفان حمله نکن! گوی آرام‌بخش IL-10 را بگیر',
          "Don't strike during Surge! Grab calming IL-10 orbs",
        );
        this.triggerBurst(0, 0, BOSS_CORE_Z + 1.0, 0xf43f5e, 6.2);
      }
      return;
    }

    // Valid Vulnerable Core Strike!
    this.lungeTimer = 0.34;
    this.celebrationFlash = 1.0;
    this.bossHp = Math.max(0, this.bossHp - 34);
    this.score += 360 + Math.round(this.vesselIntegrity * 2);

    if (this.bossId === 'coronary_plaque') {
      this.stentExpandTimer = 1.1;
      this.triggerBurst(0, 0, BOSS_CORE_Z + 0.8, 0xfde047, 7.6);
      this.setFeedback('استنت کرونری باز شد! شریان گشاد شد', 'Coronary Stent Expanded!');
    } else if (this.bossId === 'cytokine_storm') {
      this.triggerBurst(0, 0, BOSS_CORE_Z + 0.8, 0x38bdf8, 7.6);
      this.setFeedback('هسته التهابی خنثی شد!', 'Inflammatory Core Neutralized!');
    } else {
      this.triggerBurst(0, 0, BOSS_CORE_Z + 0.8, 0xf43f5e, 7.4);
      this.setFeedback('ضربه موفق به هسته لخته!', 'Direct Thrombus Core Strike!');
    }

    if (this.bossHp <= 0) {
      this.finishVictory();
      return;
    }

    // Advance to next mechanism cycle (weaker fibrin net / smaller plaque / renewed storm surge)
    this.startNextShieldCycle();
  }

  private startNextShieldCycle(): void {
    this.cycleIndex += 1;
    const meta = getBossMeta(this.bossId);
    this.phaseState = meta.initialPhase;
    this.vulnerableTimer = 0;

    if (this.bossId === 'thrombus_clot') {
      this.maxCycleShieldHp = Math.max(40, 100 - this.cycleIndex * 30);
      this.shieldHp = this.maxCycleShieldHp;
      this.mechanismHintFa =
        'شبکه فیبرین ضعیف‌تر بازسازی شد! نقاط پلاسمین آبی را فعال کن';
      this.mechanismHintEn =
        'Weaker fibrin net reformed! Activate blue Plasmin nodes';
    } else if (this.bossId === 'coronary_plaque') {
      this.maxCycleShieldHp = Math.max(45, 100 - this.cycleIndex * 25);
      this.shieldHp = this.maxCycleShieldHp;
      this.mechanismHintFa =
        'رسوب چربی باقی مانده! گوی‌های سبز HDL را جذب کن';
      this.mechanismHintEn =
        'Residual lipid core! Collect green HDL orbs to shrink plaque';
    } else {
      this.maxCycleShieldHp = 100;
      this.shieldHp = 100;
      this.mechanismHintFa =
        'موج جدید طوفان سیتوکینی! گوی آرام‌بخش IL-10 را فعال کن';
      this.mechanismHintEn =
        'Cytokine Surge resumed! Activate calming IL-10 orbs first';
    }

    this.spawnMechanismOrbsForPhase();
  }

  private finishVictory(): void {
    this.bossHp = 0;
    this.shieldHp = 0;
    this.status = 'victory';
    this.hasActionTarget = false;
    this.beaconGroup.visible = false;
    this.deactivateMechanismOrbs();

    for (let i = 0; i < this.hazards.length; i += 1) {
      this.hazards[i].active = false;
      this.hazards[i].mesh.visible = false;
    }

    const integrityBonus = Math.round(this.vesselIntegrity * 6);
    const timeBonus = Math.round(this.timeRemaining * 12);
    this.score += 500 + integrityBonus + timeBonus;

    if (this.vesselIntegrity >= 75) {
      this.stars = 3;
    } else if (this.vesselIntegrity >= 45) {
      this.stars = 2;
    } else {
      this.stars = 1;
    }

    this.celebrationFlash = 1.0;
    this.triggerBurst(0, 0, BOSS_CORE_Z + 0.6, 0x34d399, 9.0);

    if (this.bossId === 'thrombus_clot') {
      this.setFeedback('لخته خون به‌طور کامل حل شد!', 'Thrombus Clot Completely Dissolved!');
    } else if (this.bossId === 'coronary_plaque') {
      this.setFeedback('شریان کرونری با استنت باز شد!', 'Coronary Artery Restored!');
    } else {
      this.setFeedback('طوفان سیتوکینی مهار شد!', 'Cytokine Storm Controlled!');
    }
  }

  private spawnHazardProjectile(): void {
    let slot: BossHazardEntity | null = null;
    for (let i = 0; i < this.hazards.length; i += 1) {
      if (!this.hazards[i].active) {
        slot = this.hazards[i];
        break;
      }
    }
    if (!slot) return;

    this.hazardCycle += 1;
    const angle = (this.hazardCycle * 2.15 + this.elapsed) % (Math.PI * 2);
    const targetRadius = 0.35 + (this.hazardCycle % 3) * 0.45;
    const targetX = Math.cos(angle) * targetRadius;
    const targetY = Math.sin(angle) * targetRadius;

    slot.active = true;
    slot.x = targetX * 0.35;
    slot.y = targetY * 0.35;
    slot.z = BOSS_CORE_Z + 0.8;
    const travelTime = 1.45;
    slot.vx = (targetX - slot.x) / travelTime;
    slot.vy = (targetY - slot.y) / travelTime;
    slot.vz = (0.4 - slot.z) / travelTime;

    if (this.bossId === 'thrombus_clot') {
      slot.mat.color.setHex(0xfb7185);
    } else if (this.bossId === 'coronary_plaque') {
      slot.mat.color.setHex(0xfbbf24);
    } else {
      slot.mat.color.setHex(0xc084fc);
    }

    slot.mesh.position.set(slot.x, slot.y, slot.z);
    slot.mesh.visible = true;
  }

  public update(
    dt: number,
    heroPos: THREE.Vector3,
    isAbilityActive: boolean,
    abilityJustTriggered: boolean,
    outEffect: BossFightMissionFrameEffect,
  ): void {
    if (this.disposed) return;
    this.refreshSkillModifiers(false);

    const safeDt = Math.min(Math.max(dt, 0), 0.1);
    this.elapsed += safeDt;

    if (this.lungeTimer > 0) this.lungeTimer = Math.max(0, this.lungeTimer - safeDt);
    if (this.recoilTimer > 0) this.recoilTimer = Math.max(0, this.recoilTimer - safeDt);
    if (this.orbCooldownTimer > 0) {
      this.orbCooldownTimer = Math.max(0, this.orbCooldownTimer - safeDt);
    }
    if (this.stentExpandTimer > 0) {
      this.stentExpandTimer = Math.max(0, this.stentExpandTimer - safeDt);
    }
    if (this.warningFlash > 0) {
      this.warningFlash = Math.max(0, this.warningFlash - safeDt * 2.0);
    }
    if (this.celebrationFlash > 0) {
      this.celebrationFlash = Math.max(0, this.celebrationFlash - safeDt * 2.2);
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
      // 1. Timer countdown
      this.timeRemaining = Math.max(0, this.timeRemaining - safeDt);

      // 2. Vulnerable window countdown (if player doesn't strike in time, boss reforms shield)
      if (this.phaseState === 'vulnerable') {
        this.vulnerableTimer -= safeDt;
        if (this.vulnerableTimer <= 0) {
          this.startNextShieldCycle();
          this.setFeedback(
            'پنجره آسیب‌پذیری بسته شد!',
            'Vulnerability Window Closed!',
          );
          needsImmediateSnapshot = true;
        }
      }

      // 3. Passive vessel pressure (gentler during vulnerable window)
      const passiveDrainBase =
        this.phaseState === 'vulnerable'
          ? 0.25
          : this.phaseState === 'storm_surge'
            ? 1.15
            : 0.72;
      const passiveDrain =
        passiveDrainBase *
        this.skillModifiers.drainReductionMult *
        this.skillModifiers.wbcTissueDrainMult *
        safeDt;
      this.vesselIntegrity = Math.max(0, this.vesselIntegrity - passiveDrain);

      // 4. Animate Boss 3D Mesh
      this.animateBossVisuals(safeDt);

      // 5. Update orbiting mechanism orbs & detect nearest active orb
      let nearestOrb: MechanismOrbEntity | null = null;
      let nearestOrbDistXY = Infinity;
      const interactRangeXY =
        ORB_INTERACT_RANGE_XY * this.skillModifiers.wbcRangeMult;

      for (let i = 0; i < this.mechOrbs.length; i += 1) {
        const orb = this.mechOrbs[i];
        if (!orb.active) continue;

        orb.angle += safeDt * orb.orbitSpeed;
        orb.x = Math.cos(orb.angle) * orb.orbitRadius;
        orb.y = Math.sin(orb.angle) * orb.orbitRadius;
        orb.z = ORB_ORBIT_Z + Math.sin(this.elapsed * 2.2 + i) * 0.14;

        const radSq = orb.x * orb.x + orb.y * orb.y;
        if (radSq > VESSEL_LANE_RADIUS * VESSEL_LANE_RADIUS) {
          const inv = VESSEL_LANE_RADIUS / Math.sqrt(radSq);
          orb.x *= inv;
          orb.y *= inv;
        }

        orb.group.position.set(orb.x, orb.y, orb.z);
        orb.group.rotation.y += safeDt * 1.9;
        orb.ringMesh.rotation.z -= safeDt * 2.6;
        orb.ringMesh.rotation.x = Math.sin(this.elapsed * 2.4 + i) * 0.4;

        const dXY = Math.hypot(orb.x - heroPos.x, orb.y - heroPos.y);
        if (dXY < nearestOrbDistXY) {
          nearestOrbDistXY = dXY;
          nearestOrb = orb;
        }

        // Boss 2 HDL orbs can also be collected directly on close touch
        if (
          this.bossId === 'coronary_plaque' &&
          dXY <= ORB_DIRECT_COLLECT_XY * this.skillModifiers.wbcRangeMult &&
          this.orbCooldownTimer <= 0
        ) {
          this.activateMechanismOrb(orb);
          needsImmediateSnapshot = true;
        }
      }

      // 6. Evaluate target lock & Ability triggers
      const prevActionTarget = this.hasActionTarget;
      const bossDistXY = Math.hypot(
        this.bossAnchorGroup.position.x - heroPos.x,
        this.bossAnchorGroup.position.y - heroPos.y,
      );
      const coreRangeXY =
        CORE_STRIKE_RANGE_XY * this.skillModifiers.wbcRangeMult;

      if (this.phaseState === 'vulnerable') {
        const alignedWithCore = bossDistXY <= coreRangeXY;
        this.hasActionTarget = alignedWithCore;
        if (alignedWithCore) {
          if (this.bossId === 'coronary_plaque') {
            this.actionPromptFa = 'بازکردن استنت!';
            this.actionPromptEn = 'Expand Stent!';
          } else if (this.bossId === 'cytokine_storm') {
            this.actionPromptFa = 'خنثی‌سازی طوفان!';
            this.actionPromptEn = 'Neutralize Core!';
          } else {
            this.actionPromptFa = 'ضربه به هسته!';
            this.actionPromptEn = 'Strike Core!';
          }
        } else {
          this.actionPromptFa = '';
          this.actionPromptEn = '';
        }

        // Lock beacon on exposed boss core
        this.beaconGroup.visible = true;
        this.beaconGroup.position.set(
          this.bossAnchorGroup.position.x,
          this.bossAnchorGroup.position.y,
          BOSS_CORE_Z + 1.05,
        );
        this.beaconOuterRing.rotation.z = this.elapsed * 2.8;
        this.beaconInnerRing.rotation.z = -this.elapsed * 4.0;
        this.beaconGroup.scale.setScalar(
          alignedWithCore
            ? (isAbilityActive ? 1.24 : 1.15) + Math.sin(this.elapsed * 12) * 0.14
            : 0.96 + Math.sin(this.elapsed * 5) * 0.08,
        );
        this.beaconOuterMat.color.copy(
          alignedWithCore ? _emeraldColor : _goldColor,
        );
        this.beaconInnerMat.color.copy(
          alignedWithCore ? _cyanColor : _goldColor,
        );

        if (
          abilityJustTriggered &&
          alignedWithCore &&
          this.orbCooldownTimer <= 0
        ) {
          this.strikeBossCore();
          needsImmediateSnapshot = true;
        }
      } else {
        // Shielded or Storm Surge phase
        const nearOrb = nearestOrb !== null && nearestOrbDistXY <= interactRangeXY;
        this.hasActionTarget = nearOrb;

        if (nearOrb && nearestOrb) {
          if (this.bossId === 'thrombus_clot') {
            this.actionPromptFa = 'فعال‌سازی پلاسمین!';
            this.actionPromptEn = 'Activate Plasmin!';
          } else if (this.bossId === 'coronary_plaque') {
            this.actionPromptFa = 'جذب HDL!';
            this.actionPromptEn = 'Collect HDL!';
          } else {
            this.actionPromptFa = 'آرام‌سازی IL-10!';
            this.actionPromptEn = 'Modulate IL-10!';
          }
        } else {
          this.actionPromptFa = '';
          this.actionPromptEn = '';
        }

        // Lock beacon onto nearest active mechanism orb
        if (nearestOrb) {
          this.beaconGroup.visible = true;
          this.beaconGroup.position.set(
            nearestOrb.x,
            nearestOrb.y,
            nearestOrb.z,
          );
          this.beaconOuterRing.rotation.z = this.elapsed * 2.2;
          this.beaconInnerRing.rotation.z = -this.elapsed * 3.4;
          this.beaconGroup.scale.setScalar(
            nearOrb
              ? 0.95 + Math.sin(this.elapsed * 12) * 0.14
              : 1.05 + Math.sin(this.elapsed * 5) * 0.08,
          );
          this.beaconOuterMat.color.copy(
            nearOrb ? _emeraldColor : _cyanColor,
          );
          this.beaconInnerMat.color.copy(
            this.bossId === 'coronary_plaque'
              ? _emeraldColor
              : this.bossId === 'cytokine_storm'
                ? _tealColor
                : _cyanColor,
          );
        } else {
          this.beaconGroup.visible = false;
        }

        if (abilityJustTriggered) {
          if (nearOrb && nearestOrb) {
            this.activateMechanismOrb(nearestOrb);
            needsImmediateSnapshot = true;
          } else if (bossDistXY <= coreRangeXY) {
            // Player directly struck the shielded/surging boss!
            this.strikeBossCore();
            needsImmediateSnapshot = true;
          }
        }
      }

      if (prevActionTarget !== this.hasActionTarget) {
        needsImmediateSnapshot = true;
      }

      this.actionReadyGlow = THREE.MathUtils.damp(
        this.actionReadyGlow,
        this.hasActionTarget ? 1 : 0,
        9.0,
        safeDt,
      );

      // 7. Hazard Projectiles (dodgeable emboli / cytokine sparks)
      this.hazardSpawnTimer -= safeDt;
      if (this.hazardSpawnTimer <= 0) {
        this.spawnHazardProjectile();
        this.hazardSpawnTimer =
          this.phaseState === 'storm_surge'
            ? 1.85
            : this.phaseState === 'vulnerable'
              ? 3.1
              : 2.35;
      }

      for (let i = 0; i < this.hazards.length; i += 1) {
        const h = this.hazards[i];
        if (!h.active) continue;

        h.x += h.vx * safeDt;
        h.y += h.vy * safeDt;
        h.z += h.vz * safeDt;
        h.mesh.position.set(h.x, h.y, h.z);
        h.mesh.rotation.x += safeDt * 5.2;
        h.mesh.rotation.y += safeDt * 4.4;

        // Check collision near hero Z plane
        if (Math.abs(h.z - heroPos.z) < 0.65) {
          const hitDistXY = Math.hypot(h.x - heroPos.x, h.y - heroPos.y);
          if (hitDistXY < 0.68) {
            h.active = false;
            h.mesh.visible = false;
            const dmg = 5.5 * this.skillModifiers.drainReductionMult;
            this.vesselIntegrity = Math.max(0, this.vesselIntegrity - dmg);
            this.warningFlash = 0.85;
            this.triggerBurst(heroPos.x, heroPos.y, heroPos.z, 0xf43f5e, 5.2);
            needsImmediateSnapshot = true;
            continue;
          }
        }

        if (h.z > 2.0) {
          h.active = false;
          h.mesh.visible = false;
        }
      }

      // 8. Check Defeat Conditions
      if (this.status === 'playing' && (this.vesselIntegrity <= 0 || this.timeRemaining <= 0)) {
        this.status = 'timeout';
        this.stars = 0;
        this.hasActionTarget = false;
        this.beaconGroup.visible = false;
        this.deactivateMechanismOrbs();
        this.warningFlash = 1.0;
        this.setFeedback(
          this.vesselIntegrity <= 0 ? 'پایداری رگ از دست رفت!' : 'زمان به پایان رسید!',
          this.vesselIntegrity <= 0 ? 'Vessel Integrity Lost!' : 'Time Expired!',
        );
        needsImmediateSnapshot = true;
      }
    }

    // Throttled snapshot emission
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

    const lungeFactor = this.lungeTimer > 0 ? this.lungeTimer / 0.34 : 0;
    const recoilFactor = this.recoilTimer > 0 ? this.recoilTimer / 0.28 : 0;
    outEffect.holdTunnelScroll = true;
    outEffect.speedModifier = 0;
    outEffect.lungeOffsetZ = -lungeFactor * 0.65 + recoilFactor * 0.45;
    outEffect.warningFlash = this.warningFlash;
    outEffect.celebrationFlash = this.celebrationFlash;
    outEffect.actionReadyGlow = this.actionReadyGlow;
    outEffect.isPlaying = this.status === 'playing';
  }

  private animateBossVisuals(dt: number): void {
    const bossScale = 0.72 + (this.bossHp / 100) * 0.38;
    const pulse = 1 + Math.sin(this.elapsed * 3.4) * 0.045;
    this.bossAnchorGroup.position.set(
      Math.sin(this.elapsed * 0.9) * 0.14,
      Math.cos(this.elapsed * 1.1) * 0.1,
      this.phaseState === 'vulnerable' ? BOSS_CORE_Z + 0.55 : BOSS_CORE_Z,
    );

    if (this.bossId === 'thrombus_clot') {
      this.thrombusGroup.scale.setScalar(bossScale * pulse);
      this.thrombusCoreMesh.rotation.y += dt * 0.45;
      this.thrombusCoreMesh.rotation.x = Math.sin(this.elapsed * 0.8) * 0.2;

      const shieldRatio =
        this.maxCycleShieldHp > 0 ? this.shieldHp / this.maxCycleShieldHp : 0;
      const cageVisible = this.phaseState !== 'vulnerable' && shieldRatio > 0.01;
      this.fibrinCageGroup.visible = cageVisible;
      if (cageVisible) {
        this.fibrinCageGroup.rotation.y -= dt * 0.75;
        this.fibrinCageGroup.rotation.z += dt * 0.42;
        this.fibrinCageGroup.scale.setScalar(0.86 + shieldRatio * 0.2);
        for (let i = 0; i < this.fibrinCageMats.length; i += 1) {
          this.fibrinCageMats[i].opacity = 0.25 + shieldRatio * 0.7;
        }
        this.thrombusCoreMat.emissive.setHex(0x4c0519);
        this.thrombusCoreMat.emissiveIntensity = 0.72;
      } else {
        this.thrombusCoreMat.emissive.setHex(0x38bdf8);
        this.thrombusCoreMat.emissiveIntensity =
          0.95 + Math.sin(this.elapsed * 9) * 0.35;
      }
      return;
    }

    if (this.bossId === 'coronary_plaque') {
      const shieldRatio =
        this.maxCycleShieldHp > 0 ? this.shieldHp / this.maxCycleShieldHp : 0;
      const constriction =
        this.phaseState === 'vulnerable' ? 0.58 : 0.72 + shieldRatio * 0.32;
      this.plaqueBulgeGroup.scale.setScalar(bossScale * constriction);
      this.plaqueBulgeGroup.rotation.z = Math.sin(this.elapsed * 0.65) * 0.14;

      if (this.phaseState === 'vulnerable') {
        this.plaqueCapMat.color.copy(_goldColor);
        this.plaqueCapMat.emissive.copy(_goldColor);
        this.plaqueCapMat.opacity = 0.52 + Math.sin(this.elapsed * 8) * 0.18;
      } else {
        this.plaqueCapMat.color.copy(_crimsonColor);
        this.plaqueCapMat.emissive.setHex(0xbe123c);
        this.plaqueCapMat.opacity = 0.68;
      }

      if (this.phaseState === 'vulnerable' || this.stentExpandTimer > 0) {
        this.stentMesh.visible = true;
        const expandFactor =
          this.stentExpandTimer > 0
            ? 1.35 - (this.stentExpandTimer / 1.1) * 0.35
            : 0.92 + Math.sin(this.elapsed * 6) * 0.08;
        this.stentMesh.scale.set(expandFactor, expandFactor, 1);
        this.stentMesh.rotation.z += dt * 1.4;
        this.stentMat.opacity =
          this.stentExpandTimer > 0
            ? (this.stentExpandTimer / 1.1) * 0.9
            : 0.58;
      } else {
        this.stentMesh.visible = false;
      }
      return;
    }

    // Cytokine Storm
    const isCalm = this.phaseState === 'vulnerable';
    const spinMult = isCalm ? 0.85 : 3.2;
    this.stormGroup.scale.setScalar(bossScale * (isCalm ? 0.92 : pulse * 1.08));
    this.stormCoreMesh.rotation.y += dt * 1.8 * spinMult;
    this.stormCoreMesh.rotation.x += dt * 1.2 * spinMult;
    this.stormRingA.rotation.z += dt * 2.1 * spinMult;
    this.stormRingA.rotation.x = Math.sin(this.elapsed * 2.1) * 0.45;
    this.stormRingB.rotation.z -= dt * 1.7 * spinMult;
    this.stormRingB.rotation.y += dt * 1.2 * spinMult;

    SCRATCH_COLOR.copy(isCalm ? _sereneBlueColor : _violetColor);
    this.stormCoreMat.color.lerp(SCRATCH_COLOR, 1 - Math.exp(-6 * dt));
    SCRATCH_COLOR.copy(isCalm ? _tealColor : _crimsonColor);
    this.stormCoreMat.emissive.lerp(SCRATCH_COLOR, 1 - Math.exp(-6 * dt));
    this.stormRingMat.color.lerp(SCRATCH_COLOR, 1 - Math.exp(-6 * dt));
    this.stormSparkMat.color.lerp(SCRATCH_COLOR, 1 - Math.exp(-6 * dt));

    for (let i = 0; i < CYTOKINE_SPARK_COUNT; i += 1) {
      const a =
        (i / CYTOKINE_SPARK_COUNT) * Math.PI * 2 +
        this.elapsed * (isCalm ? 0.7 : 2.6) * (i % 2 === 0 ? 1 : -1);
      const r = isCalm
        ? 1.05 + (i % 3) * 0.16
        : 1.15 + Math.sin(this.elapsed * 5 + i) * 0.38;
      const zOff = Math.sin(this.elapsed * 3.8 + i * 0.9) * (isCalm ? 0.3 : 0.75);
      _sparkDummy.position.set(Math.cos(a) * r, Math.sin(a) * r, zOff);
      _sparkDummy.rotation.set(this.elapsed * 4 + i, this.elapsed * 3, 0);
      _sparkDummy.scale.setScalar(isCalm ? 0.65 : 1.05 + (i % 3) * 0.25);
      _sparkDummy.updateMatrix();
      this.stormSparksMesh.setMatrixAt(i, _sparkDummy.matrix);
    }
    this.stormSparksMesh.instanceMatrix.needsUpdate = true;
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
