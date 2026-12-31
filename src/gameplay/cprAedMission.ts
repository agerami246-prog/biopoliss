import * as THREE from 'three';
import {
  CPR_AED_COMPRESSION_TARGET,
  CPR_AED_INITIAL_TIME_SEC,
  type CprAedMissionFrameEffect,
  type CprAedMissionSnapshot,
  type CprAedStage,
  type MissionStatus,
} from './missionTypes';
import { disposeObject3D } from '../scene/memoryUtils';
import { bioAudioEngine } from '../core/bioAudio';

export class CprAedMission {
  public readonly root = new THREE.Group();

  private status: MissionStatus = 'playing';
  private stage: CprAedStage = 'check_response';
  private timeRemaining = CPR_AED_INITIAL_TIME_SEC;
  private compressionCount = 0;
  private compressionQuality = 100;
  private rhythmQuality = 100;
  private patientPerfusion = 100;
  private aedCharged = false;
  private shockDelivered = false;
  private score = 0;
  private stars: 0 | 1 | 2 | 3 = 0;
  private elapsed = 0;
  private stageTimer = 0;
  private snapshotAccum = 0;
  private feedbackTimer = 0;
  private feedbackFa = '';
  private feedbackEn = '';
  private compressionPulse = 0;
  private warningFlash = 0;
  private shockFlash = 0;
  private recoveryFlash = 0;
  private disposed = false;
  private lastAction = false;

  private readonly heart: THREE.Mesh;
  private readonly heartMat: THREE.MeshStandardMaterial;
  private readonly aed: THREE.Group;
  private readonly perfusionFill: THREE.Mesh;
  private readonly perfusionMat: THREE.MeshBasicMaterial;

  constructor(
    quality: 'low' | 'medium' | 'high',
    private readonly onSnapshot: (snapshot: CprAedMissionSnapshot) => void,
  ) {
    this.root.name = 'CprAedMissionRoot';
    const segs = quality === 'low' ? 12 : quality === 'medium' ? 18 : 24;

    this.heartMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0x7f1d1d,
      emissiveIntensity: 1.2,
      roughness: 0.42,
      metalness: 0.08,
    });
    this.heart = new THREE.Mesh(new THREE.IcosahedronGeometry(0.48, 2), this.heartMat);
    this.heart.position.set(0, 0.1, -1);
    this.root.add(this.heart);

    this.aed = new THREE.Group();
    const boxMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: 0x0ea5e9, emissiveIntensity: 0.5 });
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.9, 0.22), boxMat);
    this.aed.add(box);
    const padGeo = new THREE.CircleGeometry(0.24, segs);
    const padMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85, side: THREE.DoubleSide });
    const padA = new THREE.Mesh(padGeo, padMat);
    padA.position.set(-0.45, 0.05, 0.14);
    const padB = new THREE.Mesh(padGeo, padMat);
    padB.position.set(0.45, 0.05, 0.14);
    this.aed.add(padA, padB);
    this.aed.position.set(0, -1.25, -0.5);
    this.aed.visible = false;
    this.root.add(this.aed);

    this.perfusionMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
    this.perfusionFill = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.08), this.perfusionMat);
    this.perfusionFill.position.set(0, 1.15, -0.4);
    this.root.add(this.perfusionFill);

    this.setFeedback('واکنش بیمار را بررسی کن', 'Check the patient’s response');
    this.emitSnapshot();
  }

  private setFeedback(fa: string, en: string): void {
    this.feedbackFa = fa;
    this.feedbackEn = en;
    this.feedbackTimer = 1.8;
  }

  private emitSnapshot(): void {
    this.onSnapshot({
      status: this.status,
      stage: this.stage,
      timeRemaining: Math.max(0, this.timeRemaining),
      compressionCount: this.compressionCount,
      compressionTarget: CPR_AED_COMPRESSION_TARGET,
      compressionQuality: Math.round(this.compressionQuality),
      rhythmQuality: Math.round(this.rhythmQuality),
      aedCharged: this.aedCharged,
      shockDelivered: this.shockDelivered,
      patientPerfusion: Math.round(this.patientPerfusion),
      score: Math.round(this.score),
      stars: this.stars,
      feedbackTextFa: this.feedbackFa,
      feedbackTextEn: this.feedbackEn,
    });
  }

  public update(
    dt: number,
    actionPressed: boolean,
    outEffect: CprAedMissionFrameEffect,
  ): void {
    if (this.disposed || this.status !== 'playing') return;
    const safeDt = Math.min(Math.max(dt, 0), 0.1);
    this.elapsed += safeDt;
    this.timeRemaining -= safeDt;
    this.snapshotAccum += safeDt;

    if (this.feedbackTimer > 0) this.feedbackTimer -= safeDt;
    this.compressionPulse = Math.max(0, this.compressionPulse - safeDt * 4.5);
    this.warningFlash = Math.max(0, this.warningFlash - safeDt * 3);
    this.shockFlash = Math.max(0, this.shockFlash - safeDt * 2.5);
    this.recoveryFlash = Math.max(0, this.recoveryFlash - safeDt * 2);

    const actionEdge = actionPressed && !this.lastAction;
    this.lastAction = actionPressed;

    if (this.stage === 'check_response' && actionEdge) {
      this.stage = 'call_aed';
      this.score += 150;
      this.setFeedback('فعال‌سازی AED و کمک فوری', 'Activate AED and call for help');
      bioAudioEngine.playUiTone(660, 'sine', 0.08, 0.07, 0);
      this.emitSnapshot();
    } else if (this.stage === 'call_aed' && actionEdge) {
      this.stage = 'compressions';
      this.aed.visible = true;
      this.score += 150;
      this.setFeedback('فشار سینه‌ای آهسته و منظم', 'Deliver steady chest compressions');
      bioAudioEngine.playUiTone(520, 'square', 0.06, 0.08, 0);
      this.emitSnapshot();
    } else if (this.stage === 'compressions') {
      this.patientPerfusion = Math.max(0, this.patientPerfusion - safeDt * 0.28);
      if (actionEdge) {
        this.compressionCount += 1;
        this.compressionPulse = 1;
        this.compressionQuality = Math.min(100, this.compressionQuality + 4);
        this.rhythmQuality = Math.min(100, this.rhythmQuality + 2);
        this.score += 10;
        this.heart.scale.setScalar(1.12);
        bioAudioEngine.playUiTone(180, 'triangle', 0.045, 0.09, 0);
        if (this.compressionCount >= CPR_AED_COMPRESSION_TARGET) {
          this.stage = 'aed_analysis';
          this.stageTimer = 3;
          this.aedCharged = true;
          this.score += 500;
          this.setFeedback('دستگاه ریتم را تحلیل می‌کند', 'AED is analyzing the rhythm');
        }
        this.emitSnapshot();
      } else {
        this.compressionQuality = Math.max(0, this.compressionQuality - safeDt * 0.75);
        this.rhythmQuality = Math.max(0, this.rhythmQuality - safeDt * 0.35);
      }
    } else if (this.stage === 'aed_analysis') {
      this.patientPerfusion = Math.max(0, this.patientPerfusion - safeDt * 0.12);
      this.stageTimer -= safeDt;
      if (this.stageTimer <= 0) {
        this.stage = 'aed_shock';
        this.setFeedback('دکمه شوک را هنگام آماده‌بودن بزن', 'Press the shock button when advised');
        this.emitSnapshot();
      }
    } else if (this.stage === 'aed_shock' && actionEdge) {
      this.shockDelivered = true;
      this.stage = 'recovery';
      this.stageTimer = 4;
      this.shockFlash = 1;
      this.recoveryFlash = 0.35;
      this.score += 700;
      this.setFeedback('شوک تحویل شد؛ بازگشت ریتم و تنفس', 'Shock delivered; assess rhythm and breathing');
      bioAudioEngine.playDefibCue();
      this.emitSnapshot();
    } else if (this.stage === 'recovery') {
      this.stageTimer -= safeDt;
      this.patientPerfusion = Math.min(100, this.patientPerfusion + safeDt * 3.5);
      if (this.stageTimer <= 0) {
        this.status = 'victory';
        this.stage = 'complete';
        this.recoveryFlash = 1;
        this.score += Math.round(this.patientPerfusion * 2 + this.timeRemaining * 2);
        if (this.score >= 1800) this.stars = 3;
        else if (this.score >= 1200) this.stars = 2;
        else this.stars = 1;
        this.setFeedback('احیای موفق؛ ریتم و گردش خون بازگشت', 'Successful recovery; circulation restored');
        this.emitSnapshot();
      }
    }

    this.heart.scale.x = THREE.MathUtils.damp(this.heart.scale.x, 1, 8, safeDt);
    this.heart.scale.y = THREE.MathUtils.damp(this.heart.scale.y, 1, 8, safeDt);
    this.heart.scale.z = THREE.MathUtils.damp(this.heart.scale.z, 1, 8, safeDt);
    const perfusionRatio = Math.max(0, Math.min(1, this.patientPerfusion / 100));
    this.perfusionFill.scale.x = perfusionRatio;
    this.perfusionMat.color.setHex(perfusionRatio > 0.55 ? 0x10b981 : perfusionRatio > 0.25 ? 0xf59e0b : 0xef4444);

    if (this.timeRemaining <= 0 || this.patientPerfusion <= 0) {
      this.status = 'timeout';
      this.stage = 'complete';
      this.warningFlash = 1;
      this.setFeedback('مهلت تمام شد؛ مراحل را دوباره مرور کن', 'Time expired; repeat the resuscitation sequence');
      this.emitSnapshot();
    }

    if (this.snapshotAccum >= 0.14) {
      this.snapshotAccum = 0;
      this.emitSnapshot();
    }

    outEffect.compressionPulse = this.compressionPulse;
    outEffect.warningFlash = this.warningFlash;
    outEffect.shockFlash = this.shockFlash;
    outEffect.recoveryFlash = this.recoveryFlash;
    outEffect.isPlaying = this.status === 'playing';
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    disposeObject3D(this.root);
  }
}
