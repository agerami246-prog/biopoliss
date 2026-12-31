import * as THREE from 'three';
import { type GraphicsQuality, gameStore } from '../store/gameStore';
import {
  SCRATCH_COLOR,
  SCRATCH_VEC3,
  disposeObject3D,
} from '../scene/memoryUtils';
import {
  OXYGEN_DELIVERIES_TARGET,
  OXYGEN_MISSION_INITIAL_TIME_SEC,
  OXYGEN_O2_TARGET,
  OXYGEN_VALVES_TARGET,
  type MissionStatus,
  type OxygenMissionFrameEffect,
  type OxygenMissionSnapshot,
  type OxygenStage,
} from './missionTypes';
import {
  type SkillLevels,
  type SkillModifiers,
  createDefaultSkillModifiers,
  fillSkillModifiers,
} from './skillTree';

const VESSEL_LANE_RADIUS = 1.55;
const TUNNEL_PASS_BEHIND_Z = 3.6;
const UI_SNAPSHOT_INTERVAL_SEC = 0.14; // ~7 Hz throttled UI updates
const FEEDBACK_DURATION_SEC = 1.75;
const VALVE_OPEN_THRESHOLD = 0.44;
const BURST_PARTICLE_COUNT = 24;

// Pre-allocated scratch helpers (zero per-frame allocations)
const _burstDummy = new THREE.Object3D();
const _valveOpenColor = new THREE.Color(0x34d399);
const _valveClosedColor = new THREE.Color(0xf43f5e);
const _valveLeafOpenColor = new THREE.Color(0xfda4af);
const _valveLeafClosedColor = new THREE.Color(0xe11d48);

interface O2OrbEntity {
  group: THREE.Group;
  haloMesh: THREE.Mesh;
  baseX: number;
  baseY: number;
  z: number;
  phase: number;
  active: boolean;
}

interface HeartValveEntity {
  group: THREE.Group;
  leaflets: THREE.Group[];
  statusRingMat: THREE.MeshStandardMaterial;
  leafletMat: THREE.MeshPhysicalMaterial;
  z: number;
  cyclePhase: number;
  cycleSpeed: number;
  passed: boolean;
  active: boolean;
  bounceCooldown: number;
}

interface DeliveryPortalEntity {
  group: THREE.Group;
  outerRing: THREE.Mesh;
  innerRing: THREE.Mesh;
  coreDisc: THREE.Mesh;
  coreMat: THREE.MeshBasicMaterial;
  x: number;
  y: number;
  z: number;
  active: boolean;
  delivered: boolean;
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
 * Generates a sculpted anatomical semilunar valve cusp geometry pivoted at its outer base edge.
 */
function createValveLeafletGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-1.35, 0);
  shape.quadraticCurveTo(-1.42, 1.35, -0.45, 2.38);
  shape.quadraticCurveTo(0, 2.74, 0.45, 2.38);
  shape.quadraticCurveTo(1.42, 1.35, 1.35, 0);
  shape.quadraticCurveTo(0, 0.34, -1.35, 0);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.translate(0, 0, -0.07);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Deterministic organic lane offsets inside the blood vessel cross-section.
 */
const O2_LANE_PRESETS: readonly [number, number][] = [
  [0.0, 0.25],
  [1.05, 0.55],
  [-1.02, -0.42],
  [0.72, -0.95],
  [-0.85, 0.88],
  [0.22, -0.58],
];

/**
 * Phase 62: Procedural 3D Oxygen Courier Mission Controller.
 *
 * Stage 1 (lungs_pickup): Collect 5 glowing diatomic O₂ clusters in pulmonary flow.
 * Stage 2 (heart_valves): Pass 3 rhythmic pulsing anatomical tricuspid heart valves while OPEN.
 * Stage 3 (organ_delivery): Deliver O₂ sequentially to Brain and Muscles capillary portals.
 *
 * Zero per-frame heap allocations; clean deterministic dispose().
 */
export class OxygenCourierMission {
  public readonly root: THREE.Group;

  private readonly onSnapshot: (snapshot: OxygenMissionSnapshot) => void;
  private readonly o2Orbs: O2OrbEntity[] = [];
  private readonly valves: HeartValveEntity[] = [];
  private readonly portals: DeliveryPortalEntity[] = [];

  // Reusable radial celebration/impact burst particle pool
  private readonly burstMesh: THREE.InstancedMesh;
  private readonly burstMat: THREE.MeshBasicMaterial;
  private readonly burstParticles: BurstParticleState[] = [];
  private burstAge = 99;
  private burstDuration = 0.55;

  // Mission gameplay state
  private status: MissionStatus = 'playing';
  private stage: OxygenStage = 'lungs_pickup';
  private timeRemaining: number = OXYGEN_MISSION_INITIAL_TIME_SEC;
  private o2Collected = 0;
  private valvesPassed = 0;
  private deliveriesDone = 0;
  private score = 0;
  private stars: 0 | 1 | 2 | 3 = 0;
  private feedbackTextFa = '';
  private feedbackTextEn = '';
  private feedbackTimer = 0;

  // Kinematic feedback & hemoglobin oxygenation state
  private elapsed = 0;
  private snapshotAccum = 0;
  private oxygenationLevel = 0;
  private oxygenationTarget = 0;
  private rushTimer = 0;
  private bounceTimer = 0;
  private warningFlash = 0;
  private celebrationFlash = 0;
  private spawnCounter = 0;
  private disposed = false;
  private cachedSkillLevels: SkillLevels | null = null;
  private readonly skillModifiers: SkillModifiers = createDefaultSkillModifiers();

  constructor(
    quality: GraphicsQuality,
    onSnapshot: (snapshot: OxygenMissionSnapshot) => void,
  ) {
    this.onSnapshot = onSnapshot;
    this.root = new THREE.Group();
    this.root.name = 'OxygenCourierMissionRoot';

    const segs = quality === 'low' ? 12 : quality === 'medium' ? 18 : 24;

    // 1. Build Stage 1 Pool: 6 glowing diatomic O₂ molecule clusters
    const atomGeo = new THREE.SphereGeometry(0.24, segs, segs);
    const bondGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.34, 8);
    bondGeo.rotateZ(Math.PI * 0.5);
    const haloGeo = new THREE.TorusGeometry(0.56, 0.032, 8, segs);
    const auraGeo = new THREE.SphereGeometry(0.52, 12, 12);

    const atomMat = new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.15,
      roughness: 0.14,
      metalness: 0.08,
      clearcoat: 0.9,
      transparent: true,
      opacity: 0.92,
    });
    const bondMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      emissive: 0x38bdf8,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    });
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    for (let i = 0; i < 6; i += 1) {
      const orbGroup = new THREE.Group();

      const leftAtom = new THREE.Mesh(atomGeo, atomMat);
      leftAtom.position.x = -0.19;
      orbGroup.add(leftAtom);

      const rightAtom = new THREE.Mesh(atomGeo, atomMat);
      rightAtom.position.x = 0.19;
      orbGroup.add(rightAtom);

      const bond = new THREE.Mesh(bondGeo, bondMat);
      orbGroup.add(bond);

      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      orbGroup.add(haloMesh);

      const auraMesh = new THREE.Mesh(auraGeo, auraMat);
      orbGroup.add(auraMesh);

      orbGroup.visible = false;
      this.root.add(orbGroup);

      this.o2Orbs.push({
        group: orbGroup,
        haloMesh,
        baseX: 0,
        baseY: 0,
        z: -20,
        phase: i * 1.15,
        active: false,
      });
    }

    // 2. Build Stage 2 Pool: 3 rhythmic 3D anatomical tricuspid heart valve gates
    const annulusGeo = new THREE.TorusGeometry(3.16, 0.2, 10, segs + 8);
    const annulusMat = new THREE.MeshPhysicalMaterial({
      color: 0x9f1239,
      emissive: 0x4c0519,
      emissiveIntensity: 0.55,
      roughness: 0.36,
      metalness: 0.05,
      clearcoat: 0.45,
    });
    const statusRingGeo = new THREE.TorusGeometry(2.86, 0.075, 8, segs + 8);
    const leafletGeo = createValveLeafletGeometry();

    for (let i = 0; i < OXYGEN_VALVES_TARGET; i += 1) {
      const valveGroup = new THREE.Group();

      const annulus = new THREE.Mesh(annulusGeo, annulusMat);
      valveGroup.add(annulus);

      const statusRingMat = new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x10b981,
        emissiveIntensity: 1.4,
        roughness: 0.2,
        transparent: true,
        opacity: 0.9,
      });
      const statusRing = new THREE.Mesh(statusRingGeo, statusRingMat);
      statusRing.position.z = 0.16;
      valveGroup.add(statusRing);

      const leafletMat = new THREE.MeshPhysicalMaterial({
        color: 0xfda4af,
        emissive: 0x881337,
        emissiveIntensity: 0.45,
        roughness: 0.26,
        metalness: 0.05,
        clearcoat: 0.6,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
      });

      const leaflets: THREE.Group[] = [];
      for (let c = 0; c < 3; c += 1) {
        const angle = (c / 3) * Math.PI * 2 + Math.PI / 6;
        // Anchor pivot sits on outer annulus ring pointing inward toward lumen center
        const anchor = new THREE.Group();
        anchor.rotation.z = angle;

        const hinge = new THREE.Group();
        hinge.position.set(0, -2.92, 0);

        const cuspMesh = new THREE.Mesh(leafletGeo, leafletMat);
        hinge.add(cuspMesh);

        anchor.add(hinge);
        valveGroup.add(anchor);
        leaflets.push(hinge);
      }

      valveGroup.visible = false;
      this.root.add(valveGroup);

      this.valves.push({
        group: valveGroup,
        leaflets,
        statusRingMat,
        leafletMat,
        z: -30,
        cyclePhase: i * 1.95,
        cycleSpeed: 2.35 + i * 0.18,
        passed: false,
        active: false,
        bounceCooldown: 0,
      });
    }

    // 3. Build Stage 3 Pool: 2 vibrant sequential capillary delivery portals (Brain & Muscles)
    const portalConfigs = [
      {
        // Portal 0: Brain — Electric Cyan-Violet
        outerHex: 0x38bdf8,
        innerHex: 0xa78bfa,
        coreHex: 0x67e8f9,
      },
      {
        // Portal 1: Muscles — Warm Emerald-Gold
        outerHex: 0x10b981,
        innerHex: 0xfbbf24,
        coreHex: 0x6ee7b7,
      },
    ];

    const portalOuterGeo = new THREE.TorusGeometry(1.38, 0.11, 10, segs + 8);
    const portalInnerGeo = new THREE.TorusGeometry(1.04, 0.055, 8, segs + 4);
    const portalCoreGeo = new THREE.CircleGeometry(1.0, segs);

    for (let i = 0; i < portalConfigs.length; i += 1) {
      const cfg = portalConfigs[i];
      const portalGroup = new THREE.Group();

      const outerMat = new THREE.MeshStandardMaterial({
        color: cfg.outerHex,
        emissive: cfg.outerHex,
        emissiveIntensity: 1.35,
        roughness: 0.18,
        metalness: 0.12,
      });
      const outerRing = new THREE.Mesh(portalOuterGeo, outerMat);
      portalGroup.add(outerRing);

      const innerMat = new THREE.MeshStandardMaterial({
        color: cfg.innerHex,
        emissive: cfg.innerHex,
        emissiveIntensity: 1.5,
        roughness: 0.15,
        transparent: true,
        opacity: 0.9,
      });
      const innerRing = new THREE.Mesh(portalInnerGeo, innerMat);
      innerRing.position.z = 0.12;
      portalGroup.add(innerRing);

      const coreMat = new THREE.MeshBasicMaterial({
        color: cfg.coreHex,
        transparent: true,
        opacity: 0.28,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const coreDisc = new THREE.Mesh(portalCoreGeo, coreMat);
      portalGroup.add(coreDisc);

      portalGroup.visible = false;
      this.root.add(portalGroup);

      this.portals.push({
        group: portalGroup,
        outerRing,
        innerRing,
        coreDisc,
        coreMat,
        x: i === 0 ? 0.52 : -0.52,
        y: i === 0 ? 0.42 : -0.34,
        z: -28,
        active: false,
        delivered: false,
      });
    }

    // 4. Build Reusable Radial Particle Burst InstancedMesh (Zero GC allocations)
    const burstGeo = new THREE.OctahedronGeometry(0.085, 0);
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

    // Start immediately in Stage 1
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
    this.stage = 'lungs_pickup';
    this.timeRemaining =
      OXYGEN_MISSION_INITIAL_TIME_SEC + this.skillModifiers.bonusSeconds;
    this.o2Collected = 0;
    this.valvesPassed = 0;
    this.deliveriesDone = 0;
    this.score = 0;
    this.stars = 0;
    this.oxygenationLevel = 0;
    this.oxygenationTarget = 0;
    this.rushTimer = 0;
    this.bounceTimer = 0;
    this.warningFlash = 0;
    this.celebrationFlash = 0;
    this.elapsed = 0;
    this.snapshotAccum = 0;
    this.spawnCounter = 0;
    this.burstAge = 99;
    this.burstMesh.visible = false;

    this.deactivateValves();
    this.deactivatePortals();
    this.activateStage1Lungs();

    this.setFeedback(
      '۵ مولکول O₂ را در ریه جمع کن!',
      'Collect 5 O₂ molecules in the lungs!',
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
    this.burstMat.opacity = 0.95;
    this.burstAge = 0;
    this.burstDuration = 0.55;
    this.burstMesh.visible = true;

    for (let i = 0; i < BURST_PARTICLE_COUNT; i += 1) {
      const p = this.burstParticles[i];
      const theta = (i / BURST_PARTICLE_COUNT) * Math.PI * 2;
      const phi = ((i % 5) - 2) * 0.34;
      const radialSpeed = speed * (0.65 + (i % 4) * 0.16);
      p.x = originX;
      p.y = originY;
      p.z = originZ;
      p.vx = Math.cos(theta) * Math.cos(phi) * radialSpeed;
      p.vy = Math.sin(theta) * Math.cos(phi) * radialSpeed;
      p.vz = Math.sin(phi) * radialSpeed * 0.75;
      p.scale = 0.8 + (i % 3) * 0.35;
    }
  }

  private nextLaneCoordinates(out: THREE.Vector3): void {
    const preset = O2_LANE_PRESETS[this.spawnCounter % O2_LANE_PRESETS.length];
    const jitterAngle = this.spawnCounter * 1.73;
    const x = THREE.MathUtils.clamp(
      preset[0] + Math.sin(jitterAngle) * 0.24,
      -VESSEL_LANE_RADIUS,
      VESSEL_LANE_RADIUS,
    );
    const y = THREE.MathUtils.clamp(
      preset[1] + Math.cos(jitterAngle) * 0.24,
      -VESSEL_LANE_RADIUS,
      VESSEL_LANE_RADIUS,
    );
    this.spawnCounter += 1;
    out.set(x, y, 0);
  }

  private activateStage1Lungs(): void {
    this.stage = 'lungs_pickup';
    for (let i = 0; i < this.o2Orbs.length; i += 1) {
      const orb = this.o2Orbs[i];
      this.nextLaneCoordinates(SCRATCH_VEC3);
      orb.baseX = SCRATCH_VEC3.x;
      orb.baseY = SCRATCH_VEC3.y;
      orb.z = -12.0 - i * 10.5;
      orb.active = true;
      orb.group.visible = true;
      orb.group.position.set(orb.baseX, orb.baseY, orb.z);
    }
  }

  private deactivateO2Orbs(): void {
    for (let i = 0; i < this.o2Orbs.length; i += 1) {
      this.o2Orbs[i].active = false;
      this.o2Orbs[i].group.visible = false;
    }
  }

  private activateStage2HeartValves(): void {
    this.stage = 'heart_valves';
    this.deactivateO2Orbs();

    for (let i = 0; i < this.valves.length; i += 1) {
      const valve = this.valves[i];
      valve.z = -20.0 - i * 21.0;
      valve.cyclePhase = i * 2.1;
      valve.passed = false;
      valve.active = true;
      valve.bounceCooldown = 0;
      valve.group.visible = true;
      valve.group.position.set(0, 0, valve.z);
    }
  }

  private deactivateValves(): void {
    for (let i = 0; i < this.valves.length; i += 1) {
      this.valves[i].active = false;
      this.valves[i].group.visible = false;
    }
  }

  private activateStage3Portal(index: number): void {
    this.stage = 'organ_delivery';
    this.deactivateValves();

    for (let i = 0; i < this.portals.length; i += 1) {
      const portal = this.portals[i];
      const isTarget = i === index;
      portal.active = isTarget;
      portal.group.visible = isTarget;
      if (isTarget) {
        portal.z = -27.0;
        portal.delivered = false;
        portal.group.position.set(portal.x, portal.y, portal.z);
      }
    }
  }

  private deactivatePortals(): void {
    for (let i = 0; i < this.portals.length; i += 1) {
      this.portals[i].active = false;
      this.portals[i].delivered = false;
      this.portals[i].group.visible = false;
    }
  }

  /**
   * Computes realistic systolic/diastolic valve openness (0 = sealed closed, 1 = wide open).
   */
  private evaluateValveOpenRatio(phase: number): number {
    // Smooth cardiac beat envelope: open ~56% of cycle, closed ~44% of cycle
    const wave = Math.sin(phase);
    const shifted = wave + 0.18;
    return THREE.MathUtils.clamp((shifted + 0.65) / 1.35, 0, 1);
  }

  private emitSnapshot(): void {
    if (this.disposed) return;
    this.onSnapshot({
      status: this.status,
      stage: this.stage,
      timeRemaining: Math.round(this.timeRemaining * 10) / 10,
      o2Collected: this.o2Collected,
      o2Target: OXYGEN_O2_TARGET,
      valvesPassed: this.valvesPassed,
      valvesTarget: OXYGEN_VALVES_TARGET,
      deliveriesDone: this.deliveriesDone,
      deliveriesTarget: OXYGEN_DELIVERIES_TARGET,
      score: this.score,
      stars: this.stars,
      feedbackTextFa: this.feedbackTextFa,
      feedbackTextEn: this.feedbackTextEn,
    });
  }

  /**
   * Per-frame zero-allocation update called from cellularHeroScene.ts.
   */
  public update(
    dt: number,
    heroPos: THREE.Vector3,
    travelDelta: number,
    outEffect: OxygenMissionFrameEffect,
  ): void {
    if (this.disposed) return;
    this.refreshSkillModifiers();
    const safeDt = Math.min(Math.max(dt, 0), 0.1);
    this.elapsed += safeDt;

    // Smoothly interpolate hemoglobin oxygenation saturation
    this.oxygenationLevel = THREE.MathUtils.damp(
      this.oxygenationLevel,
      this.oxygenationTarget,
      6.0,
      safeDt,
    );

    // Decay transient FX timers
    if (this.rushTimer > 0) {
      this.rushTimer = Math.max(0, this.rushTimer - safeDt);
    }
    if (this.bounceTimer > 0) {
      this.bounceTimer = Math.max(0, this.bounceTimer - safeDt);
    }
    if (this.warningFlash > 0) {
      this.warningFlash = Math.max(0, this.warningFlash - safeDt * 2.4);
    }
    if (this.celebrationFlash > 0) {
      this.celebrationFlash = Math.max(0, this.celebrationFlash - safeDt * 2.2);
    }

    // Update radial burst particles (runs even on victory frame for celebratory finish)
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
      if (this.timeRemaining <= 0) {
        this.status = 'timeout';
        this.stars = 0;
        this.setFeedback('زمان تمام شد!', 'Time Expired!');
        needsImmediateSnapshot = true;
      } else {
        // 2. Active Stage Gameplay Simulation
        if (this.stage === 'lungs_pickup') {
          if (this.updateStage1Lungs(safeDt, heroPos, travelDelta)) {
            needsImmediateSnapshot = true;
          }
        } else if (this.stage === 'heart_valves') {
          if (this.updateStage2Valves(safeDt, heroPos, travelDelta)) {
            needsImmediateSnapshot = true;
          }
        } else if (this.stage === 'organ_delivery') {
          if (this.updateStage3Portals(safeDt, heroPos, travelDelta)) {
            needsImmediateSnapshot = true;
          }
        }
      }
    }

    // 3. Throttled UI Snapshot Dispatch (~7 Hz or instant on discrete event)
    this.snapshotAccum += safeDt;
    if (needsImmediateSnapshot || this.snapshotAccum >= UI_SNAPSHOT_INTERVAL_SEC) {
      this.snapshotAccum = 0;
      if (this.status === 'playing' || needsImmediateSnapshot) {
        this.emitSnapshot();
      }
    }

    // 4. Write zero-allocation frame effects for cellularHeroScene
    const rushFactor = this.rushTimer > 0 ? this.rushTimer / 0.65 : 0;
    const bounceFactor = this.bounceTimer > 0 ? this.bounceTimer / 0.55 : 0;
    outEffect.oxygenationLevel = this.oxygenationLevel;
    outEffect.speedModifier = rushFactor * 11.5 - bounceFactor * 10.5;
    outEffect.lungeOffsetZ = -rushFactor * 0.42 + bounceFactor * 0.62;
    outEffect.warningFlash = this.warningFlash;
    outEffect.celebrationFlash = this.celebrationFlash;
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
    this.burstMat.opacity = fade * 0.95;

    for (let i = 0; i < BURST_PARTICLE_COUNT; i += 1) {
      const p = this.burstParticles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      // Gentle fluid drag
      const drag = Math.exp(-3.4 * dt);
      p.vx *= drag;
      p.vy *= drag;
      p.vz *= drag;

      _burstDummy.position.set(p.x, p.y, p.z);
      _burstDummy.rotation.set(
        this.elapsed * 5 + i,
        this.elapsed * 4 + i * 0.5,
        0,
      );
      _burstDummy.scale.setScalar(p.scale * Math.max(0.05, fade));
      _burstDummy.updateMatrix();
      this.burstMesh.setMatrixAt(i, _burstDummy.matrix);
    }
    this.burstMesh.instanceMatrix.needsUpdate = true;
  }

  private findFurthestActiveOrbZ(): number {
    let minZ = -18;
    for (let i = 0; i < this.o2Orbs.length; i += 1) {
      if (this.o2Orbs[i].active && this.o2Orbs[i].z < minZ) {
        minZ = this.o2Orbs[i].z;
      }
    }
    return minZ;
  }

  private updateStage1Lungs(
    dt: number,
    heroPos: THREE.Vector3,
    travelDelta: number,
  ): boolean {
    let eventOccurred = false;

    for (let i = 0; i < this.o2Orbs.length; i += 1) {
      const orb = this.o2Orbs[i];
      if (!orb.active) continue;

      orb.z += travelDelta;
      orb.phase += dt * 2.6;

      const curX = orb.baseX + Math.sin(orb.phase) * 0.18;
      const curY = orb.baseY + Math.cos(orb.phase * 0.85) * 0.18;

      orb.group.position.set(curX, curY, orb.z);
      orb.group.rotation.y = orb.phase * 0.9;
      orb.group.rotation.z = Math.sin(orb.phase * 0.6) * 0.35;
      orb.haloMesh.scale.setScalar(0.92 + Math.sin(orb.phase * 2.1) * 0.12);

      // Check crisp pickup collision with Red Blood Cell hero
      const dx = curX - heroPos.x;
      const dy = curY - heroPos.y;
      const dz = orb.z - heroPos.z;
      const pickupRange = 1.15 * this.skillModifiers.o2PickupRadiusMult;
      if (
        Math.abs(dz) < pickupRange &&
        dx * dx + dy * dy < pickupRange * pickupRange
      ) {
        this.o2Collected += 1;
        this.score += 100;
        this.oxygenationTarget = Math.min(1, this.o2Collected / OXYGEN_O2_TARGET);
        this.celebrationFlash = 0.85;
        this.triggerBurst(curX, curY, orb.z, 0x38bdf8, 5.2);
        eventOccurred = true;

        if (this.o2Collected >= OXYGEN_O2_TARGET) {
          this.setFeedback(
            'هموگلوبین پر شد! عبور از قلب',
            'Hemoglobin Full! Enter Heart',
          );
          this.activateStage2HeartValves();
          return true;
        }

        // Recycle collected orb far ahead in case remaining orbs are needed
        const furthestZ = this.findFurthestActiveOrbZ();
        this.nextLaneCoordinates(SCRATCH_VEC3);
        orb.baseX = SCRATCH_VEC3.x;
        orb.baseY = SCRATCH_VEC3.y;
        orb.z = furthestZ - 11.0;
        this.setFeedback(
          `+O₂! (${this.o2Collected}/${OXYGEN_O2_TARGET})`,
          `+O₂! (${this.o2Collected}/${OXYGEN_O2_TARGET})`,
        );
        continue;
      }

      // Seamlessly recycle missed orbs ahead so player can always reach 5/5
      if (orb.z > TUNNEL_PASS_BEHIND_Z) {
        const furthestZ = this.findFurthestActiveOrbZ();
        this.nextLaneCoordinates(SCRATCH_VEC3);
        orb.baseX = SCRATCH_VEC3.x;
        orb.baseY = SCRATCH_VEC3.y;
        orb.z = furthestZ - 11.0;
        orb.group.position.set(orb.baseX, orb.baseY, orb.z);
      }
    }

    return eventOccurred;
  }

  private updateStage2Valves(
    dt: number,
    heroPos: THREE.Vector3,
    travelDelta: number,
  ): boolean {
    let eventOccurred = false;

    for (let i = 0; i < this.valves.length; i += 1) {
      const valve = this.valves[i];
      if (!valve.active) continue;

      if (valve.bounceCooldown > 0) {
        valve.bounceCooldown = Math.max(0, valve.bounceCooldown - dt);
      }

      valve.z += travelDelta;
      valve.cyclePhase += dt * valve.cycleSpeed;
      valve.group.position.z = valve.z;

      const openRatio = this.evaluateValveOpenRatio(valve.cyclePhase);
      const isOpen = openRatio > VALVE_OPEN_THRESHOLD;

      // Animate 3 anatomical cusps smoothly folding open against wall vs closing across lumen
      // 0 rad = closed flat across cross-section; -1.32 rad = folded forward wide open along wall
      const leafletAngle = -openRatio * 1.32;
      for (let c = 0; c < valve.leaflets.length; c += 1) {
        valve.leaflets[c].rotation.x = leafletAngle;
      }

      // Color-code valve annulus ring & leaflets unmistakably (Emerald OPEN vs Rose-Red CLOSED)
      SCRATCH_COLOR.copy(_valveClosedColor).lerp(
        _valveOpenColor,
        isOpen ? 1 : 0,
      );
      valve.statusRingMat.color.copy(SCRATCH_COLOR);
      valve.statusRingMat.emissive.copy(SCRATCH_COLOR);
      valve.statusRingMat.emissiveIntensity = isOpen ? 1.55 : 1.15;

      SCRATCH_COLOR.copy(_valveLeafClosedColor).lerp(
        _valveLeafOpenColor,
        openRatio,
      );
      valve.leafletMat.color.copy(SCRATCH_COLOR);
      valve.leafletMat.opacity = THREE.MathUtils.lerp(0.86, 0.42, openRatio);

      // Gate passage collision plane check
      if (
        !valve.passed &&
        valve.bounceCooldown <= 0 &&
        valve.z >= heroPos.z - 0.55 &&
        valve.z <= heroPos.z + 0.95
      ) {
        if (isOpen) {
          valve.passed = true;
          this.valvesPassed += 1;
          this.score += 150;
          const valveBonus = 3 + this.skillModifiers.valveBonusSeconds;
          this.timeRemaining = Math.min(
            60 + this.skillModifiers.bonusSeconds,
            this.timeRemaining + valveBonus,
          );
          this.rushTimer = 0.65;
          this.celebrationFlash = 0.95;
          this.triggerBurst(heroPos.x, heroPos.y, heroPos.z - 0.4, 0x34d399, 6.2);
          eventOccurred = true;

          if (this.valvesPassed >= OXYGEN_VALVES_TARGET) {
            this.setFeedback(
              'عبور از قلب! تحویل به مغز',
              'Heart Cleared! Deliver to Brain',
            );
            this.activateStage3Portal(0);
            return true;
          }

          this.setFeedback(
            `دریچه باز بود! +${valveBonus}s (${this.valvesPassed}/${OXYGEN_VALVES_TARGET})`,
            `Valve Cleared! +${valveBonus}s (${this.valvesPassed}/${OXYGEN_VALVES_TARGET})`,
          );
        } else {
          // Gentle bounce backward + -2s penalty; push valve ahead for a clean timed retry
          this.bounceTimer = 0.55;
          this.warningFlash = 1.0;
          this.timeRemaining = Math.max(0.1, this.timeRemaining - 2);
          valve.bounceCooldown = 0.65;
          const pushDelta = -14.5 - valve.z;
          valve.z = -14.5;
          valve.group.position.z = valve.z;

          // Keep subsequent unpassed valves cleanly spaced behind the pushed valve
          for (let j = i + 1; j < this.valves.length; j += 1) {
            if (this.valves[j].active && !this.valves[j].passed) {
              this.valves[j].z = Math.min(
                this.valves[j].z + pushDelta,
                this.valves[j - 1].z - 19.5,
              );
              this.valves[j].group.position.z = this.valves[j].z;
            }
          }

          this.triggerBurst(heroPos.x, heroPos.y, heroPos.z - 0.3, 0xf43f5e, 4.6);
          this.setFeedback('دریچه بسته! -2s', 'Valve Closed! -2s');
          eventOccurred = true;
        }
      }

      if (valve.passed && valve.z > TUNNEL_PASS_BEHIND_Z + 2.0) {
        valve.active = false;
        valve.group.visible = false;
      }
    }

    return eventOccurred;
  }

  private updateStage3Portals(
    dt: number,
    heroPos: THREE.Vector3,
    travelDelta: number,
  ): boolean {
    let eventOccurred = false;

    for (let i = 0; i < this.portals.length; i += 1) {
      const portal = this.portals[i];
      if (!portal.active || portal.delivered) continue;

      portal.z += travelDelta;
      portal.group.position.set(portal.x, portal.y, portal.z);
      portal.outerRing.rotation.z += dt * 1.4;
      portal.innerRing.rotation.z -= dt * 2.4;
      const pulse = 0.94 + Math.sin(this.elapsed * 5.2 + i) * 0.08;
      portal.group.scale.setScalar(pulse);
      portal.coreMat.opacity = 0.24 + Math.sin(this.elapsed * 4.5) * 0.08;

      const dx = portal.x - heroPos.x;
      const dy = portal.y - heroPos.y;
      const dz = portal.z - heroPos.z;

      if (Math.abs(dz) < 1.35 && dx * dx + dy * dy < 1.52 * 1.52) {
        portal.delivered = true;
        portal.active = false;
        portal.group.visible = false;
        this.deliveriesDone += 1;
        this.celebrationFlash = 1.0;
        eventOccurred = true;

        if (i === 0) {
          // Brain delivery complete -> spawn Muscles portal next
          this.score += 250;
          this.oxygenationTarget = 0.52;
          this.triggerBurst(portal.x, portal.y, portal.z, 0xa78bfa, 6.8);
          this.setFeedback(
            'اکسیژن به مغز رسید! بعدی: عضلات',
            'Oxygen Delivered to Brain! Next: Muscles',
          );
          this.activateStage3Portal(1);
          return true;
        }

        // Muscles delivery complete -> Mission Victory!
        this.score += 300 + Math.round(this.timeRemaining * 15);
        this.oxygenationTarget = 0.14;
        this.triggerBurst(portal.x, portal.y, portal.z, 0x10b981, 7.6);
        this.status = 'victory';
        if (this.timeRemaining >= 22) {
          this.stars = 3;
        } else if (this.timeRemaining >= 10) {
          this.stars = 2;
        } else {
          this.stars = 1;
        }
        this.setFeedback(
          'اکسیژن به عضلات رسید! ماموریت کامل شد',
          'Muscles Oxygenated! Mission Complete',
        );
        return true;
      }

      // If player missed the portal laterally, seamlessly loop it ahead so mission never stalls
      if (portal.z > TUNNEL_PASS_BEHIND_Z + 0.5) {
        portal.z = -24.0;
        portal.group.position.z = portal.z;
        this.setFeedback(
          i === 0 ? 'به سوی پورتال مغز هدایت کن!' : 'به سوی پورتال عضلات هدایت کن!',
          i === 0 ? 'Steer into the Brain portal!' : 'Steer into the Muscles portal!',
        );
        eventOccurred = true;
      }
    }

    return eventOccurred;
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
