import * as THREE from 'three';
import { type GraphicsQuality, gameStore } from '../store/gameStore';
import {
  SCRATCH_COLOR,
  disposeObject3D,
} from '../scene/memoryUtils';
import { bioAudioEngine } from '../core/bioAudio';
import {
  ABCDE_BRAIN_OXYGEN_DRAIN_PER_SEC,
  ABCDE_BRAIN_OXYGEN_RECOVER_PER_CHECK,
  ABCDE_CHECK_COUNT,
  ABCDE_MISSION_INITIAL_TIME_SEC,
  type AbcdeMissionFrameEffect,
  type AbcdeMissionSnapshot,
  type AbcdeStage,
  type MissionStatus,
} from './missionTypes';
import {
  type SkillLevels,
  type SkillModifiers,
  createDefaultSkillModifiers,
  fillSkillModifiers,
} from './skillTree';

type ActiveAbcdeStage = Exclude<AbcdeStage, 'complete'>;

const CHECK_PASS_RANGE = 1.42;
const GATE_SPAWN_Z = -21.5;
const TUNNEL_PASS_BEHIND_Z = 3.6;
const UI_SNAPSHOT_INTERVAL_SEC = 0.14; // ~7 Hz throttled UI updates
const FEEDBACK_DURATION_SEC = 1.75;
const CHECK_SCORE = 150;
const TIME_BONUS_MULT = 14;
const OVERDUE_WARN_SEC = 10;
const CRITICAL_OXYGENATION = 0.35;
const URGENT_OXYGENATION = 0.55;

type AbcdeCheckMeta = {
  fa: string;
  en: string;
  color: number;
};

const STAGE_ORDER: readonly ActiveAbcdeStage[] = [
  'airway',
  'breathing',
  'circulation',
  'disability',
  'exposure',
];

const GATE_LANE_PRESETS: readonly [number, number][] = [
  [0.55, 0.25],
  [-0.85, 0.45],
  [0.92, -0.52],
  [-0.78, -0.62],
  [0.35, 0.78],
];

const CHECK_META: Record<ActiveAbcdeStage, AbcdeCheckMeta> = {
  airway: { fa: 'مسیر هوایی', en: 'Airway', color: 0x38bdf8 },
  breathing: { fa: 'تنفس', en: 'Breathing', color: 0x22d3ee },
  circulation: { fa: 'گردش خون', en: 'Circulation', color: 0x10b981 },
  disability: { fa: 'سطح هوشیاری', en: 'Disability', color: 0xf59e0b },
  exposure: { fa: 'معاینه کامل', en: 'Exposure', color: 0xa855f7 },
};

interface CheckGlyph {
  group: THREE.Group;
  ring: THREE.Mesh;
  ringMat: THREE.MeshStandardMaterial;
  core: THREE.Mesh;
  symbol: THREE.Object3D;
  x: number;
  y: number;
  z: number;
  active: boolean;
  completed: boolean;
  stage: ActiveAbcdeStage;
}

function playCheckCue(): void {
  bioAudioEngine.playUiTone(880, 'sine', 0.08, 0.07, 0);
  bioAudioEngine.playUiTone(1180, 'sine', 0.08, 0.09, 0.065);
}

function playCautionCue(): void {
  bioAudioEngine.playUiTone(220, 'triangle', 0.07, 0.14, 0);
}

function playCriticalCue(): void {
  bioAudioEngine.playUiTone(310, 'square', 0.055, 0.14, 0);
  bioAudioEngine.playUiTone(255, 'square', 0.055, 0.16, 0.12);
}

/**
 * Generates a small procedural brain-like symbol from overlapping spheres.
 */
function createBrainSymbol(
  segs: number,
  mat: THREE.MeshStandardMaterial,
): THREE.Group {
  const group = new THREE.Group();
  const sphereGeo = new THREE.SphereGeometry(0.18, segs, segs);
  const offsets: readonly [number, number, number][] = [
    [-0.12, 0.1, 0],
    [0.12, 0.1, 0],
    [-0.1, -0.08, 0],
    [0.1, -0.08, 0],
  ];
  for (let i = 0; i < offsets.length; i += 1) {
    const m = new THREE.Mesh(sphereGeo, mat);
    m.position.set(offsets[i][0], offsets[i][1], offsets[i][2]);
    m.scale.setScalar(0.88 + (i % 2) * 0.1);
    group.add(m);
  }
  return group;
}

/**
 * Phase 72: 60-Second Golden Minute (ABCDE) rapid primary assessment.
 *
 * The player steers the RBC hero through 5 ordered assessment gates (Airway,
 * Breathing, Circulation, Disability, Exposure) inside the vascular tunnel.
 * Each passed gate preserves brain oxygenation; unchecked delay continuously
 * drains brain oxygenation and drives live physiological/visual feedback.
 * Zero per-frame heap allocations; clean deterministic dispose().
 */
export class AbcdeGoldenMinuteMission {
  public readonly root: THREE.Group;

  private readonly onSnapshot: (snapshot: AbcdeMissionSnapshot) => void;
  private readonly checks: CheckGlyph[] = [];

  // Reusable oxygenation bar (procedural brain oxygenation readout in 3D space)
  private readonly o2BarGroup: THREE.Group;
  private readonly o2BarBack: THREE.Mesh;
  private readonly o2BarFill: THREE.Mesh;
  private readonly o2BarMatBack: THREE.MeshBasicMaterial;
  private readonly o2BarMatFill: THREE.MeshBasicMaterial;

  // Mission gameplay state
  private status: MissionStatus = 'playing';
  private stage: AbcdeStage = 'airway';
  private timeRemaining: number = ABCDE_MISSION_INITIAL_TIME_SEC;
  private checksCompleted = 0;
  private brainOxygenation = 100;
  private score = 0;
  private stars: 0 | 1 | 2 | 3 = 0;
  private feedbackTextFa = '';
  private feedbackTextEn = '';
  private feedbackTimer = 0;
  private timeSinceLastCheck = 0;

  // Kinematic & physiological feedback state
  private elapsed = 0;
  private snapshotAccum = 0;
  private oxygenationLevel = 1;
  private oxygenationTarget = 1;
  private rushTimer = 0;
  private warningFlash = 0;
  private celebrationFlash = 0;
  private criticalToneTimer = 0;
  private readonly _barLerpColor = new THREE.Color();
  private cachedSkillLevels: SkillLevels | null = null;
  private readonly skillModifiers: SkillModifiers = createDefaultSkillModifiers();
  private disposed = false;

  constructor(
    quality: GraphicsQuality,
    onSnapshot: (snapshot: AbcdeMissionSnapshot) => void,
  ) {
    this.onSnapshot = onSnapshot;
    this.root = new THREE.Group();
    this.root.name = 'AbcdeGoldenMinuteRoot';

    const segs = quality === 'low' ? 12 : quality === 'medium' ? 18 : 24;

    // Sync skill modifiers once before initializing timer
    const storeSkills = gameStore.getState().skillLevels;
    this.cachedSkillLevels = storeSkills;
    fillSkillModifiers(storeSkills, this.skillModifiers);

    // 1. Build 5 ordered ABCDE assessment gates ahead in the vessel lane
    const ringGeo = new THREE.TorusGeometry(0.86, 0.09, 10, segs);
    const coreGeo = new THREE.IcosahedronGeometry(0.28, 0);

    for (let i = 0; i < ABCDE_CHECK_COUNT; i += 1) {
      const stage = STAGE_ORDER[i];
      const meta = CHECK_META[stage];
      const [laneX, laneY] = GATE_LANE_PRESETS[i];
      const group = new THREE.Group();

      const ringMat = new THREE.MeshStandardMaterial({
        color: meta.color,
        emissive: meta.color,
        emissiveIntensity: 1.5,
        roughness: 0.25,
        metalness: 0.12,
        transparent: true,
        opacity: 0.92,
      });

      const ring = new THREE.Mesh(ringGeo, ringMat);
      group.add(ring);

      const core = new THREE.Mesh(coreGeo, ringMat);
      core.position.z = 0.14;
      group.add(core);

      const symbol = this.createSymbolObject(stage, segs);
      symbol.position.z = 0.36;
      group.add(symbol);

      group.visible = false;
      this.root.add(group);

      this.checks.push({
        group,
        ring,
        ringMat,
        core,
        symbol,
        x: laneX,
        y: laneY,
        z: GATE_SPAWN_Z,
        active: false,
        completed: false,
        stage,
      });
    }

    // 2. Procedural brain oxygenation 3D readout mounted cleanly above the tunnel lane
    const backGeo = new THREE.BoxGeometry(0.38, 2.2, 0.14);
    const fillGeo = new THREE.BoxGeometry(0.32, 2.08, 0.12);
    this.o2BarMatBack = new THREE.MeshBasicMaterial({
      color: 0x1a0a15,
      transparent: true,
      opacity: 0.58,
    });
    this.o2BarMatFill = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.9,
    });
    this.o2BarGroup = new THREE.Group();
    this.o2BarGroup.position.set(1.95, 1.4, -18);
    this.o2BarBack = new THREE.Mesh(backGeo, this.o2BarMatBack);
    this.o2BarFill = new THREE.Mesh(fillGeo, this.o2BarMatFill);
    this.o2BarFill.position.z = 0.02;
    this.o2BarGroup.add(this.o2BarBack);
    this.o2BarGroup.add(this.o2BarFill);
    this.root.add(this.o2BarGroup);

    // Start immediately with the first gate active
    this.resetAndStart();
  }

  private createSymbolObject(
    stage: ActiveAbcdeStage,
    segs: number,
  ): THREE.Object3D {
    const metaColor = CHECK_META[stage].color;
    const baseMat = new THREE.MeshStandardMaterial({
      color: metaColor,
      emissive: metaColor,
      emissiveIntensity: 0.95,
      roughness: 0.25,
      metalness: 0.1,
    });

    if (stage === 'airway') {
      const geo = new THREE.TorusGeometry(0.28, 0.055, 8, segs);
      return new THREE.Mesh(geo, baseMat);
    }
    if (stage === 'breathing') {
      const group = new THREE.Group();
      const lobeGeo = new THREE.CapsuleGeometry(0.11, 0.24, 6, Math.max(8, segs - 4));
      const left = new THREE.Mesh(lobeGeo, baseMat);
      left.position.x = -0.15;
      left.rotation.z = 0.18;
      const right = new THREE.Mesh(lobeGeo, baseMat);
      right.position.x = 0.15;
      right.rotation.z = -0.18;
      group.add(left, right);
      return group;
    }
    if (stage === 'circulation') {
      const geo = new THREE.SphereGeometry(0.26, segs, segs);
      const mesh = new THREE.Mesh(geo, baseMat);
      const ringGeo = new THREE.RingGeometry(0.32, 0.42, 16);
      const ringMat = new THREE.MeshBasicMaterial({
        color: metaColor,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      mesh.add(ring);
      return mesh;
    }
    if (stage === 'disability') {
      return createBrainSymbol(segs, baseMat);
    }
    // exposure: protective diagnostic diamond frame
    const geo = new THREE.PlaneGeometry(0.52, 0.52);
    const mat = new THREE.MeshStandardMaterial({
      color: metaColor,
      emissive: metaColor,
      emissiveIntensity: 0.95,
      roughness: 0.25,
      metalness: 0.1,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.z = Math.PI * 0.25;
    return mesh;
  }

  private resetAndStart(): void {
    this.status = 'playing';
    this.stage = 'airway';
    this.timeRemaining =
      ABCDE_MISSION_INITIAL_TIME_SEC + this.skillModifiers.bonusSeconds;
    this.checksCompleted = 0;
    this.brainOxygenation = 100;
    this.score = 0;
    this.stars = 0;
    this.oxygenationLevel = 1;
    this.oxygenationTarget = 1;
    this.rushTimer = 0;
    this.warningFlash = 0;
    this.celebrationFlash = 0;
    this.elapsed = 0;
    this.snapshotAccum = 0;
    this.timeSinceLastCheck = 0;
    this.criticalToneTimer = 0;

    for (let i = 0; i < this.checks.length; i += 1) {
      const check = this.checks[i];
      check.completed = false;
      check.active = false;
      check.group.visible = false;
      check.z = GATE_SPAWN_Z;
    }

    this.activateCheck(0);
    this.o2BarMatFill.color.setHex(0x10b981);

    this.setFeedback(
      'ارزیابی سریع ABCDE را شروع کن!',
      'Start the rapid ABCDE assessment!',
    );
    this.emitSnapshot();
  }

  private setFeedback(fa: string, en: string): void {
    this.feedbackTextFa = fa;
    this.feedbackTextEn = en;
    this.feedbackTimer = FEEDBACK_DURATION_SEC;
  }

  private activateCheck(index: number): void {
    this.deactivateAllChecks();
    if (index < 0 || index >= this.checks.length) {
      return;
    }
    const check = this.checks[index];
    check.active = true;
    check.z = GATE_SPAWN_Z;
    check.group.visible = true;
    const meta = CHECK_META[check.stage];
    check.ringMat.color.setHex(meta.color);
    check.ringMat.emissive.setHex(meta.color);
    check.ringMat.emissiveIntensity = 1.6;
    check.ringMat.opacity = 0.92;
    const pulse = 0.94 + Math.sin(this.elapsed * 6) * 0.06;
    check.group.scale.setScalar(pulse);
    check.group.position.set(check.x, check.y, check.z);
  }

  private deactivateAllChecks(): void {
    for (let i = 0; i < this.checks.length; i += 1) {
      const check = this.checks[i];
      check.active = false;
      check.group.visible = false;
    }
  }

  private completeCheck(): void {
    const check = this.checks.find((c) => c.active && !c.completed);
    if (!check) return;

    const completedMeta = CHECK_META[check.stage];
    check.completed = true;
    check.active = false;
    check.group.visible = false;
    this.checksCompleted += 1;
    this.score += CHECK_SCORE;
    this.brainOxygenation = Math.min(
      100,
      this.brainOxygenation + ABCDE_BRAIN_OXYGEN_RECOVER_PER_CHECK,
    );
    this.oxygenationTarget = this.brainOxygenation / 100;
    this.rushTimer = 0.6;
    this.celebrationFlash = 1;
    this.timeSinceLastCheck = 0;
    playCheckCue();

    const nextIndex = this.checksCompleted;
    if (nextIndex >= ABCDE_CHECK_COUNT) {
      this.stage = 'complete';
      this.finishMission('victory');
      return;
    }

    const nextStage = STAGE_ORDER[nextIndex];
    this.stage = nextStage;
    const nextMeta = CHECK_META[nextStage];
    this.setFeedback(
      `${completedMeta.fa} تأیید شد! بعدی: ${nextMeta.fa}`,
      `${completedMeta.en} checked! Next: ${nextMeta.en}`,
    );
    this.activateCheck(nextIndex);
    this.emitSnapshot();
  }

  private finishMission(outcome: 'victory' | 'timeout'): void {
    this.status = outcome;
    this.rushTimer = 0;
    if (outcome === 'victory') {
      this.stars =
        this.timeRemaining >= 30 && this.brainOxygenation >= 80
          ? 3
          : this.timeRemaining >= 15 && this.brainOxygenation >= 50
            ? 2
            : 1;
      this.score +=
        Math.round(this.timeRemaining * TIME_BONUS_MULT) +
        Math.round((this.brainOxygenation / 100) * 200);
      this.setFeedback(
        'ارزیابی ABCDE کامل شد!',
        'ABCDE assessment complete!',
      );
      bioAudioEngine.playSuccessCue();
    } else {
      this.stars = 0;
      this.setFeedback(
        this.brainOxygenation <= 0 ? 'هیپوکسی مغزی شدید!' : 'زمان تمام شد!',
        this.brainOxygenation <= 0
          ? 'Critical brain hypoxia!'
          : 'Time expired!',
      );
      playCriticalCue();
    }
    this.emitSnapshot();
  }

  private emitSnapshot(): void {
    if (this.disposed) return;
    this.onSnapshot({
      status: this.status,
      stage: this.stage,
      timeRemaining: Math.round(this.timeRemaining * 10) / 10,
      checksCompleted: this.checksCompleted,
      currentCheck: this.stage,
      brainOxygenation: Math.round(this.brainOxygenation * 10) / 10,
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
    outEffect: AbcdeMissionFrameEffect,
  ): void {
    if (this.disposed) return;
    const safeDt = Math.min(Math.max(dt, 0), 0.1);
    this.elapsed += safeDt;
    this.timeSinceLastCheck += safeDt;

    const storeSkills = gameStore.getState().skillLevels;
    if (this.cachedSkillLevels !== storeSkills) {
      this.cachedSkillLevels = storeSkills;
      fillSkillModifiers(storeSkills, this.skillModifiers);
    }

    // Smoothly interpolate displayed brain oxygenation
    this.oxygenationTarget = this.brainOxygenation / 100;
    this.oxygenationLevel = THREE.MathUtils.damp(
      this.oxygenationLevel,
      this.oxygenationTarget,
      5.0,
      safeDt,
    );

    // Decay transient FX timers
    if (this.rushTimer > 0) {
      this.rushTimer = Math.max(0, this.rushTimer - safeDt);
    }
    if (this.warningFlash > 0) {
      this.warningFlash = Math.max(0, this.warningFlash - safeDt * 2.4);
    }
    if (this.celebrationFlash > 0) {
      this.celebrationFlash = Math.max(0, this.celebrationFlash - safeDt * 2.2);
    }
    if (this.criticalToneTimer > 0) {
      this.criticalToneTimer = Math.max(0, this.criticalToneTimer - safeDt);
    }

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
      // 1. Countdown timer
      this.timeRemaining = Math.max(0, this.timeRemaining - safeDt);

      // 2. Continuous brain oxygenation drain from assessment delay
      const drain =
        ABCDE_BRAIN_OXYGEN_DRAIN_PER_SEC *
        this.skillModifiers.drainReductionMult *
        safeDt;
      this.brainOxygenation = Math.max(0, this.brainOxygenation - drain);

      // Critical hypoxia tone pulsing
      if (
        this.brainOxygenation / 100 <= CRITICAL_OXYGENATION &&
        this.criticalToneTimer <= 0
      ) {
        playCriticalCue();
        this.criticalToneTimer = 1.6;
      }

      if (this.timeRemaining <= 0 || this.brainOxygenation <= 0) {
        this.finishMission('timeout');
        needsImmediateSnapshot = true;
      } else {
        // 3. Active assessment gate gameplay
        let activeCheck: CheckGlyph | undefined;
        for (let i = 0; i < this.checks.length; i += 1) {
          const candidate = this.checks[i];
          if (candidate.active && !candidate.completed) {
            activeCheck = candidate;
            break;
          }
        }

        if (activeCheck) {
          activeCheck.z += travelDelta;
          const pulse =
            0.92 + Math.sin(this.elapsed * 7 + activeCheck.stage.length) * 0.08;
          activeCheck.group.scale.setScalar(pulse);
          activeCheck.group.position.set(
            activeCheck.x,
            activeCheck.y,
            activeCheck.z,
          );
          activeCheck.ring.rotation.z += safeDt * 2.2;
          activeCheck.core.rotation.y += safeDt * 3.1;
          activeCheck.symbol.rotation.y += safeDt * 1.8;

          const dx = activeCheck.x - heroPos.x;
          const dy = activeCheck.y - heroPos.y;
          const dz = activeCheck.z - heroPos.z;
          if (
            Math.abs(dz) < CHECK_PASS_RANGE &&
            dx * dx + dy * dy < CHECK_PASS_RANGE * CHECK_PASS_RANGE
          ) {
            this.completeCheck();
            needsImmediateSnapshot = true;
          } else if (activeCheck.z > TUNNEL_PASS_BEHIND_Z) {
            // Missed gate: recycle ahead so mission never stalls, minor hypoxia penalty
            activeCheck.z = GATE_SPAWN_Z;
            activeCheck.group.position.z = activeCheck.z;
            this.brainOxygenation = Math.max(0, this.brainOxygenation - 7);
            this.warningFlash = 0.65;
            playCautionCue();
            const meta = CHECK_META[activeCheck.stage];
            this.setFeedback(
              `از حلقه ${meta.fa} عبور کن!`,
              `Steer through the ${meta.en} gate!`,
            );
            needsImmediateSnapshot = true;
          }
        }

        // Overdue check warning (no progress for OVERDUE_WARN_SEC)
        if (
          this.checksCompleted < ABCDE_CHECK_COUNT &&
          this.timeSinceLastCheck > OVERDUE_WARN_SEC
        ) {
          this.warningFlash = Math.max(this.warningFlash, 0.55);
          if (this.timeSinceLastCheck - safeDt <= OVERDUE_WARN_SEC) {
            playCautionCue();
          }
        }
      }
    }

    // 4. Throttled UI snapshot dispatch (~7 Hz or instant on discrete event)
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

    // 5. Write zero-allocation frame effects for cellularHeroScene
    const rushFactor = this.rushTimer > 0 ? this.rushTimer / 0.6 : 0;
    const lowO2Urgency = this.oxygenationLevel < URGENT_OXYGENATION ? 2.4 : 0;
    outEffect.oxygenationLevel = this.oxygenationLevel;
    outEffect.speedModifier = rushFactor * 6.0 + lowO2Urgency;
    outEffect.lungeOffsetZ = -rushFactor * 0.3;
    outEffect.warningFlash =
      this.brainOxygenation / 100 <= CRITICAL_OXYGENATION
        ? 1
        : Math.max(
            this.warningFlash,
            this.oxygenationLevel < URGENT_OXYGENATION ? 0.4 : 0,
          );
    outEffect.celebrationFlash = this.celebrationFlash;
    outEffect.isPlaying = this.status === 'playing';

    // 6. Update 3D oxygenation bar fill & color cleanly inside o2BarGroup
    const fillPct = THREE.MathUtils.clamp(this.oxygenationLevel, 0.01, 1);
    this.o2BarFill.scale.y = fillPct;
    this.o2BarFill.position.y = -1.04 + 1.04 * fillPct;
    this._barLerpColor
      .setHex(0x10b981)
      .lerp(SCRATCH_COLOR.setHex(0xf43f5e), 1 - fillPct);
    this.o2BarMatFill.color.copy(this._barLerpColor);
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
