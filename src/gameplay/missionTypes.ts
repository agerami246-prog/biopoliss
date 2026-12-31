export type ActiveHeroMission =
  | 'free_roam'
  | 'oxygen_courier'
  | 'immune_patrol'
  | 'platelet_rescue'
  | 'wave_defense'
  | 'boss_fight'
  | 'abcde'
  | 'cpr_aed';

export type BossId = 'thrombus_clot' | 'coronary_plaque' | 'cytokine_storm';

export type BossPhaseState = 'shielded' | 'vulnerable' | 'storm_surge';

export type OxygenStage = 'lungs_pickup' | 'heart_valves' | 'organ_delivery';

export type ImmuneStage = 'bacteria_wave' | 'virus_wave';

export type PlateletStage = 'rush_to_breach' | 'fibrin_weave';

export type MissionStatus = 'idle' | 'playing' | 'victory' | 'timeout';

export interface OxygenMissionSnapshot {
  status: MissionStatus;
  stage: OxygenStage;
  timeRemaining: number;
  o2Collected: number;
  o2Target: number;
  valvesPassed: number;
  valvesTarget: number;
  deliveriesDone: number;
  deliveriesTarget: number;
  score: number;
  stars: 0 | 1 | 2 | 3;
  feedbackTextFa: string;
  feedbackTextEn: string;
}

export interface ImmuneMissionSnapshot {
  status: MissionStatus;
  stage: ImmuneStage;
  timeRemaining: number;
  tissueHealth: number;
  eliminated: number;
  targetTotal: number;
  combo: number;
  radarAngleRad: number;
  radarDistance: number;
  hasNearbyTarget: boolean;
  score: number;
  stars: 0 | 1 | 2 | 3;
  feedbackTextFa: string;
  feedbackTextEn: string;
}

export interface PlateletMissionSnapshot {
  status: MissionStatus;
  stage: PlateletStage;
  timeRemaining: number;
  bloodVolume: number;
  distanceToBreach: number;
  strandsConnected: number;
  strandsTarget: number;
  activeNodeIndex: number;
  inAnchorRange: boolean;
  score: number;
  stars: 0 | 1 | 2 | 3;
  feedbackTextFa: string;
  feedbackTextEn: string;
}

export interface WaveDefenseSnapshot {
  status: MissionStatus;
  currentWave: number;
  totalWaves: number;
  waveTitleFa: string;
  waveTitleEn: string;
  isIntermission: boolean;
  organHealth: number;
  waveRemaining: number;
  waveTotal: number;
  totalEliminated: number;
  combo: number;
  radarAngleRad: number;
  hasNearbyTarget: boolean;
  score: number;
  stars: 0 | 1 | 2 | 3;
  feedbackTextFa: string;
  feedbackTextEn: string;
}

export interface BossFightSnapshot {
  status: MissionStatus;
  bossId: BossId;
  bossNameFa: string;
  bossNameEn: string;
  bossHp: number;
  shieldHp: number;
  phaseState: BossPhaseState;
  vesselIntegrity: number;
  timeRemaining: number;
  mechanismHintFa: string;
  mechanismHintEn: string;
  hasActionTarget: boolean;
  actionPromptFa: string;
  actionPromptEn: string;
  score: number;
  stars: 0 | 1 | 2 | 3;
  feedbackTextFa: string;
  feedbackTextEn: string;
}

/**
 * Reusable zero-allocation output struct filled by OxygenCourierMission.update()
 * and consumed by cellularHeroScene.ts on every WebGL frame.
 */
export interface OxygenMissionFrameEffect {
  /** Normalized hemoglobin oxygenation saturation (0 = dark venous, 1 = bright arterial) */
  oxygenationLevel: number;
  /** Temporary speed multiplier/impulse offset (+ = valve rush, - = closed-valve bounce) */
  speedModifier: number;
  /** Brief forward/backward Z nudge applied to hero mesh */
  lungeOffsetZ: number;
  /** 0..1 intensity for closed-valve collision warning flash & subtle shake */
  warningFlash: number;
  /** 0..1 intensity for pickup / valve pass / delivery celebration flash */
  celebrationFlash: number;
  /** True while the mission is actively playable */
  isPlaying: boolean;
}

/**
 * Reusable zero-allocation output struct filled by ImmunePatrolMission.update()
 * and consumed by cellularHeroScene.ts on every WebGL frame.
 */
export interface ImmuneMissionFrameEffect {
  /** Temporary speed boost when striking/engulfing a pathogen */
  speedModifier: number;
  /** Brief forward Z lunge impulse during phagocytosis */
  lungeOffsetZ: number;
  /** 0..1 intensity for low tissue health / pathogen threat warning flash */
  warningFlash: number;
  /** 0..1 intensity for phagocytosis engulfing celebration flash */
  celebrationFlash: number;
  /** 0..1 proximity lock intensity when a pathogen is inside phagocytosis strike range */
  nearbyTargetGlow: number;
  /** True while the mission is actively playable */
  isPlaying: boolean;
}

/**
 * Reusable zero-allocation output struct filled by PlateletRescueMission.update()
 * and consumed by cellularHeroScene.ts on every WebGL frame.
 */
export interface PlateletMissionFrameEffect {
  /** True during fibrin_weave so tunnel scroll gently stabilizes at the bleeding breach */
  holdTunnelScroll: boolean;
  /** Temporary speed impulse from passing golden vWF Boost Rings in Stage 1 */
  speedModifier: number;
  /** Brief forward/snap Z nudge on boost or fibrin strand snap */
  lungeOffsetZ: number;
  /** 0..1 intensity for low blood volume / hemorrhage warning flash */
  warningFlash: number;
  /** 0..1 intensity for boost ring / fibrin strand snap / hemostasis celebration flash */
  celebrationFlash: number;
  /** 0..1 proximity glow when Platelet is within range of the active collagen anchor */
  anchorReadyGlow: number;
  /** True while the mission is actively playable */
  isPlaying: boolean;
}

/**
 * Reusable zero-allocation output struct filled by WaveDefenseMission.update()
 * and consumed by cellularHeroScene.ts on every WebGL frame.
 */
export interface WaveDefenseMissionFrameEffect {
  /** Temporary speed boost when striking/engulfing a pathogen or cracking a capsule */
  speedModifier: number;
  /** Brief forward Z lunge impulse during phagocytosis */
  lungeOffsetZ: number;
  /** 0..1 intensity for low organ health / severe infection warning flash */
  warningFlash: number;
  /** 0..1 intensity for phagocytosis / capsule shatter / wave clear celebration flash */
  celebrationFlash: number;
  /** 0..1 proximity lock intensity when a pathogen is inside phagocytosis strike range */
  nearbyTargetGlow: number;
  /** True while the mission is actively playable */
  isPlaying: boolean;
}

/**
 * Reusable zero-allocation output struct filled by BossFightMission.update()
 * and consumed by cellularHeroScene.ts on every WebGL frame.
 */
export interface BossFightMissionFrameEffect {
  /** Hold tunnel forward drift steady inside the boss arena */
  holdTunnelScroll: boolean;
  /** Temporary speed boost/recoil impulse */
  speedModifier: number;
  /** Brief forward/backward Z nudge applied to hero mesh */
  lungeOffsetZ: number;
  /** 0..1 intensity for wrong-mechanism / hazard warning flash */
  warningFlash: number;
  /** 0..1 intensity for shield break / core strike / victory celebration flash */
  celebrationFlash: number;
  /** 0..1 proximity glow when hero is near an active mechanism orb or vulnerable boss core */
  actionReadyGlow: number;
  /** True while the boss fight is actively playable */
  isPlaying: boolean;
}

export const BOSS_FIGHT_INITIAL_TIME_SEC = 75;

export const OXYGEN_MISSION_INITIAL_TIME_SEC = 50;
export const OXYGEN_O2_TARGET = 5;
export const OXYGEN_VALVES_TARGET = 3;
export const OXYGEN_DELIVERIES_TARGET = 2;

export const IMMUNE_MISSION_INITIAL_TIME_SEC = 60;
export const IMMUNE_BACTERIA_COUNT = 4;
export const IMMUNE_VIRUS_COUNT = 4;
export const IMMUNE_TARGET_TOTAL = IMMUNE_BACTERIA_COUNT + IMMUNE_VIRUS_COUNT;

export const PLATELET_MISSION_INITIAL_TIME_SEC = 55;
export const PLATELET_STRANDS_TARGET = 6;
export const PLATELET_BREACH_INITIAL_DISTANCE_M = 110;

export const WAVE_DEFENSE_TOTAL_WAVES = 4;
export const WAVE_DEFENSE_INTERMISSION_SEC = 2.5;
export const WAVE_DEFENSE_ORGAN_RECOVERY_PCT = 12;
export const WAVE_DEFENSE_CLEAR_BONUS = 200;

/**
 * Zero-allocation mutable bridge allowing the HUD mini-puzzle assist button
 * to trigger an active fibrin anchor snap directly inside the WebGL frame loop.
 */
const plateletAssistBridge = {
  pendingSnap: false,
};

export function requestPlateletAnchorSnap(): void {
  plateletAssistBridge.pendingSnap = true;
}

export function consumePlateletAnchorSnap(): boolean {
  if (!plateletAssistBridge.pendingSnap) return false;
  plateletAssistBridge.pendingSnap = false;
  return true;
}

export function resetPlateletAnchorSnap(): void {
  plateletAssistBridge.pendingSnap = false;
}

export function createInitialOxygenMissionSnapshot(
  status: MissionStatus = 'idle',
): OxygenMissionSnapshot {
  return {
    status,
    stage: 'lungs_pickup',
    timeRemaining: OXYGEN_MISSION_INITIAL_TIME_SEC,
    o2Collected: 0,
    o2Target: OXYGEN_O2_TARGET,
    valvesPassed: 0,
    valvesTarget: OXYGEN_VALVES_TARGET,
    deliveriesDone: 0,
    deliveriesTarget: OXYGEN_DELIVERIES_TARGET,
    score: 0,
    stars: 0,
    feedbackTextFa: '',
    feedbackTextEn: '',
  };
}

export function createInitialImmuneMissionSnapshot(
  status: MissionStatus = 'idle',
): ImmuneMissionSnapshot {
  return {
    status,
    stage: 'bacteria_wave',
    timeRemaining: IMMUNE_MISSION_INITIAL_TIME_SEC,
    tissueHealth: 100,
    eliminated: 0,
    targetTotal: IMMUNE_TARGET_TOTAL,
    combo: 0,
    radarAngleRad: 0,
    radarDistance: 1,
    hasNearbyTarget: false,
    score: 0,
    stars: 0,
    feedbackTextFa: '',
    feedbackTextEn: '',
  };
}

export function createInitialPlateletMissionSnapshot(
  status: MissionStatus = 'idle',
): PlateletMissionSnapshot {
  return {
    status,
    stage: 'rush_to_breach',
    timeRemaining: PLATELET_MISSION_INITIAL_TIME_SEC,
    bloodVolume: 100,
    distanceToBreach: PLATELET_BREACH_INITIAL_DISTANCE_M,
    strandsConnected: 0,
    strandsTarget: PLATELET_STRANDS_TARGET,
    activeNodeIndex: 0,
    inAnchorRange: false,
    score: 0,
    stars: 0,
    feedbackTextFa: '',
    feedbackTextEn: '',
  };
}

export function createInitialWaveDefenseSnapshot(
  status: MissionStatus = 'idle',
): WaveDefenseSnapshot {
  return {
    status,
    currentWave: 1,
    totalWaves: WAVE_DEFENSE_TOTAL_WAVES,
    waveTitleFa: 'سرماخوردگی ساده',
    waveTitleEn: 'Common Cold',
    isIntermission: false,
    organHealth: 100,
    waveRemaining: 4,
    waveTotal: 4,
    totalEliminated: 0,
    combo: 0,
    radarAngleRad: 0,
    hasNearbyTarget: false,
    score: 0,
    stars: 0,
    feedbackTextFa: '',
    feedbackTextEn: '',
  };
}

export function createOxygenMissionFrameEffect(): OxygenMissionFrameEffect {
  return {
    oxygenationLevel: 0,
    speedModifier: 0,
    lungeOffsetZ: 0,
    warningFlash: 0,
    celebrationFlash: 0,
    isPlaying: false,
  };
}

export function createImmuneMissionFrameEffect(): ImmuneMissionFrameEffect {
  return {
    speedModifier: 0,
    lungeOffsetZ: 0,
    warningFlash: 0,
    celebrationFlash: 0,
    nearbyTargetGlow: 0,
    isPlaying: false,
  };
}

export function createPlateletMissionFrameEffect(): PlateletMissionFrameEffect {
  return {
    holdTunnelScroll: false,
    speedModifier: 0,
    lungeOffsetZ: 0,
    warningFlash: 0,
    celebrationFlash: 0,
    anchorReadyGlow: 0,
    isPlaying: false,
  };
}

export function createWaveDefenseMissionFrameEffect(): WaveDefenseMissionFrameEffect {
  return {
    speedModifier: 0,
    lungeOffsetZ: 0,
    warningFlash: 0,
    celebrationFlash: 0,
    nearbyTargetGlow: 0,
    isPlaying: false,
  };
}

export function getBossMeta(bossId: BossId): {
  nameFa: string;
  nameEn: string;
  initialPhase: BossPhaseState;
  hintFa: string;
  hintEn: string;
} {
  if (bossId === 'coronary_plaque') {
    return {
      nameFa: 'غول پلاک کرونری',
      nameEn: 'Coronary Plaque',
      initialPhase: 'shielded',
      hintFa: 'گوی‌های سبز HDL را جذب کن تا پلاک کوچک شود',
      hintEn: 'Collect green HDL orbs to shrink the lipid core',
    };
  }
  if (bossId === 'cytokine_storm') {
    return {
      nameFa: 'طوفان سیتوکینی',
      nameEn: 'Cytokine Storm',
      initialPhase: 'storm_surge',
      hintFa: 'طوفان در اوج است! گوی آرام‌بخش IL-10 را فعال کن',
      hintEn: 'Storm Surge! Activate calming IL-10 orbs first',
    };
  }
  return {
    nameFa: 'غول لخته خون',
    nameEn: 'Thrombus Blood Clot',
    initialPhase: 'shielded',
    hintFa: 'نقاط آبی پلاسمین (tPA) را فعال کن تا فیبرین حل شود',
    hintEn: 'Activate blue Plasmin (tPA) nodes to dissolve fibrin',
  };
}

export function createInitialBossFightSnapshot(
  bossId: BossId = 'thrombus_clot',
  status: MissionStatus = 'idle',
): BossFightSnapshot {
  const meta = getBossMeta(bossId);
  return {
    status,
    bossId,
    bossNameFa: meta.nameFa,
    bossNameEn: meta.nameEn,
    bossHp: 100,
    shieldHp: 100,
    phaseState: meta.initialPhase,
    vesselIntegrity: 100,
    timeRemaining: BOSS_FIGHT_INITIAL_TIME_SEC,
    mechanismHintFa: meta.hintFa,
    mechanismHintEn: meta.hintEn,
    hasActionTarget: false,
    actionPromptFa: '',
    actionPromptEn: '',
    score: 0,
    stars: 0,
    feedbackTextFa: '',
    feedbackTextEn: '',
  };
}

export function createBossFightMissionFrameEffect(): BossFightMissionFrameEffect {
  return {
    holdTunnelScroll: false,
    speedModifier: 0,
    lungeOffsetZ: 0,
    warningFlash: 0,
    celebrationFlash: 0,
    actionReadyGlow: 0,
    isPlaying: false,
  };
}

/**
 * Phase 72: 60-Second Golden Minute (ABCDE) rapid primary assessment.
 *
 * Stages: airway -> breathing -> circulation -> disability -> exposure -> complete.
 * Each completed check awards points and preserves brain oxygenation; unchecked
 * delay dynamically drains brain oxygenation and drives live feedback.
 */
export type AbcdeStage =
  | 'airway'
  | 'breathing'
  | 'circulation'
  | 'disability'
  | 'exposure'
  | 'complete';

export interface AbcdeMissionSnapshot {
  status: MissionStatus;
  stage: AbcdeStage;
  timeRemaining: number;
  checksCompleted: number;
  currentCheck: AbcdeStage;
  brainOxygenation: number;
  score: number;
  stars: 0 | 1 | 2 | 3;
  feedbackTextFa: string;
  feedbackTextEn: string;
}

export interface AbcdeMissionFrameEffect {
  /** Normalized brain oxygenation (1 = baseline, 0 = critical hypoxia) */
  oxygenationLevel: number;
  /** Temporary speed multiplier/impulse from assessment urgency */
  speedModifier: number;
  /** Brief forward/backward Z nudge on check pass / fail */
  lungeOffsetZ: number;
  /** 0..1 intensity for dropping oxygenation / overdue-check warning flash */
  warningFlash: number;
  /** 0..1 intensity for completed-check celebration flash */
  celebrationFlash: number;
  /** True while the ABCDE assessment is actively playable */
  isPlaying: boolean;
}

export const ABCDE_MISSION_INITIAL_TIME_SEC = 60;
export const ABCDE_CHECK_COUNT = 5;
export const ABCDE_BRAIN_OXYGEN_DRAIN_PER_SEC = 2.4; // % points per second of delay
export const ABCDE_BRAIN_OXYGEN_RECOVER_PER_CHECK = 12;

export function createInitialAbcdeMissionSnapshot(
  status: MissionStatus = 'idle',
): AbcdeMissionSnapshot {
  return {
    status,
    stage: 'airway',
    timeRemaining: ABCDE_MISSION_INITIAL_TIME_SEC,
    checksCompleted: 0,
    currentCheck: 'airway',
    brainOxygenation: 100,
    score: 0,
    stars: 0,
    feedbackTextFa: '',
    feedbackTextEn: '',
  };
}

export function createAbcdeMissionFrameEffect(): AbcdeMissionFrameEffect {
  return {
    oxygenationLevel: 1,
    speedModifier: 0,
    lungeOffsetZ: 0,
    warningFlash: 0,
    celebrationFlash: 0,
    isPlaying: false,
  };
}

/**
 * Phase 73: CPR & AED resuscitation mini-game.
 */
export type CprAedStage =
  | 'check_response'
  | 'call_aed'
  | 'compressions'
  | 'aed_analysis'
  | 'aed_shock'
  | 'recovery'
  | 'complete';

export interface CprAedMissionSnapshot {
  status: MissionStatus;
  stage: CprAedStage;
  timeRemaining: number;
  compressionCount: number;
  compressionTarget: number;
  compressionQuality: number;
  rhythmQuality: number;
  aedCharged: boolean;
  shockDelivered: boolean;
  patientPerfusion: number;
  score: number;
  stars: 0 | 1 | 2 | 3;
  feedbackTextFa: string;
  feedbackTextEn: string;
}

export interface CprAedMissionFrameEffect {
  compressionPulse: number;
  warningFlash: number;
  shockFlash: number;
  recoveryFlash: number;
  isPlaying: boolean;
}

export const CPR_AED_INITIAL_TIME_SEC = 90;
export const CPR_AED_COMPRESSION_TARGET = 30;

export function createInitialCprAedMissionSnapshot(
  status: MissionStatus = 'idle',
): CprAedMissionSnapshot {
  return {
    status,
    stage: 'check_response',
    timeRemaining: CPR_AED_INITIAL_TIME_SEC,
    compressionCount: 0,
    compressionTarget: CPR_AED_COMPRESSION_TARGET,
    compressionQuality: 100,
    rhythmQuality: 100,
    aedCharged: false,
    shockDelivered: false,
    patientPerfusion: 100,
    score: 0,
    stars: 0,
    feedbackTextFa: '',
    feedbackTextEn: '',
  };
}

export function createCprAedMissionFrameEffect(): CprAedMissionFrameEffect {
  return {
    compressionPulse: 0,
    warningFlash: 0,
    shockFlash: 0,
    recoveryFlash: 0,
    isPlaying: false,
  };
}
