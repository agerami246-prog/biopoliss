import {
  type EmergencyActionId,
  type EmergencyMissionState,
  createEmergencyMission,
  submitEmergencyAction,
  tickEmergencyMission,
} from './emergencyResponseMission';

export const EMERGENCY_CAMPAIGN_STAGES = [
  'asthma',
  'choking',
  'arterial_bleeding',
  'acute_mi',
  'stroke_fast',
] as const;

export type EmergencyCampaignCaseId =
  (typeof EMERGENCY_CAMPAIGN_STAGES)[number];

export type EmergencyCampaignRank = 'bronze' | 'silver' | 'gold' | 'platinum';

export type EmergencyCampaignView =
  | 'hub'
  | 'stage_playing'
  | 'stage_result'
  | 'campaign_complete';

export interface EmergencyCampaignStageMeta {
  index: number;
  caseId: EmergencyCampaignCaseId;
  code: string;
  severityLevel: 1 | 2 | 3 | 4 | 5;
}

export const EMERGENCY_CAMPAIGN_STAGE_LIST: readonly EmergencyCampaignStageMeta[] =
  [
    { index: 0, caseId: 'asthma', code: 'S-01', severityLevel: 1 },
    { index: 1, caseId: 'choking', code: 'S-02', severityLevel: 2 },
    { index: 2, caseId: 'arterial_bleeding', code: 'S-03', severityLevel: 3 },
    { index: 3, caseId: 'acute_mi', code: 'S-04', severityLevel: 4 },
    { index: 4, caseId: 'stroke_fast', code: 'S-05', severityLevel: 5 },
  ] as const;

export interface EmergencyCampaignStageResult {
  stageIndex: number;
  caseId: EmergencyCampaignCaseId;
  outcome: 'success' | 'timeout';
  score: number;
  stars: 0 | 1 | 2 | 3;
  mistakes: number;
  timeRemaining: number;
  oxygenationIndex: number;
  perfusionIndex: number;
  stabilityIndex: number;
  dominoCount: number;
}

export interface EmergencyCampaignState {
  view: EmergencyCampaignView;
  activeStageIndex: number;
  unlockedStageCount: number;
  activeMission: EmergencyMissionState | null;
  lastStageResult: EmergencyCampaignStageResult | null;
  stageResults: Partial<
    Record<EmergencyCampaignCaseId, EmergencyCampaignStageResult>
  >;
}

export interface EmergencyCampaignSummary {
  completedCount: number;
  totalStages: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  totalMistakes: number;
  averageStability: number;
  rank: EmergencyCampaignRank;
}

export function createInitialEmergencyCampaignState(): EmergencyCampaignState {
  return {
    view: 'hub',
    activeStageIndex: 0,
    unlockedStageCount: 1,
    activeMission: null,
    lastStageResult: null,
    stageResults: {},
  };
}

export function isEmergencyCampaignCaseId(
  caseId: string,
): caseId is EmergencyCampaignCaseId {
  return (EMERGENCY_CAMPAIGN_STAGES as readonly string[]).includes(caseId);
}

export function evaluateEmergencyStageResult(
  stageIndex: number,
  mission: EmergencyMissionState,
): EmergencyCampaignStageResult {
  const caseId: EmergencyCampaignCaseId = isEmergencyCampaignCaseId(
    mission.caseId,
  )
    ? mission.caseId
    : EMERGENCY_CAMPAIGN_STAGES[
        Math.max(0, Math.min(EMERGENCY_CAMPAIGN_STAGES.length - 1, stageIndex))
      ];

  const isSuccess = mission.status === 'success';
  const safeRemaining = Math.max(0, Math.round(mission.timeRemaining));

  let stars: 0 | 1 | 2 | 3 = 0;
  let score = 0;

  if (isSuccess) {
    const timeBonus = safeRemaining * 5;
    score = Math.max(0, Math.round(mission.trainingScore + timeBonus));
    if (
      mission.mistakes === 0 &&
      mission.trainingScore >= 880 &&
      safeRemaining >= 35
    ) {
      stars = 3;
    } else if (mission.mistakes <= 1 && mission.trainingScore >= 680) {
      stars = 2;
    } else {
      stars = 1;
    }
  } else {
    score = Math.max(0, Math.round(mission.trainingScore * 0.35));
    stars = 0;
  }

  return {
    stageIndex,
    caseId,
    outcome: isSuccess ? 'success' : 'timeout',
    score,
    stars,
    mistakes: mission.mistakes,
    timeRemaining: safeRemaining,
    oxygenationIndex: mission.oxygenationIndex,
    perfusionIndex: mission.perfusionIndex,
    stabilityIndex: mission.stabilityIndex,
    dominoCount: mission.dominoEvents.length,
  };
}

function finalizeStageTransition(
  state: EmergencyCampaignState,
  finishedMission: EmergencyMissionState,
): EmergencyCampaignState {
  const result = evaluateEmergencyStageResult(
    state.activeStageIndex,
    finishedMission,
  );
  const existing = state.stageResults[result.caseId];

  const shouldReplaceBest =
    !existing ||
    (result.outcome === 'success' && existing.outcome !== 'success') ||
    (result.outcome === existing.outcome &&
      (result.stars > existing.stars ||
        (result.stars === existing.stars && result.score >= existing.score)));

  const nextStageResults: EmergencyCampaignState['stageResults'] =
    shouldReplaceBest
      ? {
          ...state.stageResults,
          [result.caseId]: result,
        }
      : state.stageResults;

  const nextUnlocked =
    result.outcome === 'success'
      ? Math.min(
          EMERGENCY_CAMPAIGN_STAGES.length,
          Math.max(state.unlockedStageCount, state.activeStageIndex + 2),
        )
      : state.unlockedStageCount;

  return {
    ...state,
    view: 'stage_result',
    unlockedStageCount: nextUnlocked,
    activeMission: finishedMission,
    lastStageResult: result,
    stageResults: nextStageResults,
  };
}

export function startCampaignStage(
  state: EmergencyCampaignState,
  stageIndex: number,
): EmergencyCampaignState {
  const clampedIndex = Math.max(
    0,
    Math.min(EMERGENCY_CAMPAIGN_STAGES.length - 1, Math.floor(stageIndex)),
  );
  if (clampedIndex >= state.unlockedStageCount) {
    return state;
  }

  const caseId = EMERGENCY_CAMPAIGN_STAGES[clampedIndex];
  return {
    ...state,
    view: 'stage_playing',
    activeStageIndex: clampedIndex,
    activeMission: createEmergencyMission(caseId),
    lastStageResult: null,
  };
}

export function applyCampaignStageAction(
  state: EmergencyCampaignState,
  action: EmergencyActionId,
): EmergencyCampaignState {
  if (state.view !== 'stage_playing' || !state.activeMission) {
    return state;
  }

  const nextMission = submitEmergencyAction(state.activeMission, action);
  if (nextMission.status !== 'playing') {
    return finalizeStageTransition(state, nextMission);
  }

  return {
    ...state,
    activeMission: nextMission,
  };
}

export function tickCampaignStage(
  state: EmergencyCampaignState,
  deltaSeconds: number,
): EmergencyCampaignState {
  if (state.view !== 'stage_playing' || !state.activeMission) {
    return state;
  }

  const nextMission = tickEmergencyMission(state.activeMission, deltaSeconds);
  if (nextMission === state.activeMission) {
    return state;
  }

  if (nextMission.status !== 'playing') {
    return finalizeStageTransition(state, nextMission);
  }

  return {
    ...state,
    activeMission: nextMission,
  };
}

export function computeEmergencyCampaignRank(
  totalStars: number,
  totalMistakes: number,
  completedCount: number,
): EmergencyCampaignRank {
  if (completedCount >= EMERGENCY_CAMPAIGN_STAGES.length) {
    if (totalStars >= 14 && totalMistakes <= 1) {
      return 'platinum';
    }
    if (totalStars >= 11) {
      return 'gold';
    }
    if (totalStars >= 8) {
      return 'silver';
    }
  }
  return 'bronze';
}

export function computeEmergencyCampaignSummary(
  state: EmergencyCampaignState,
): EmergencyCampaignSummary {
  const totalStages = EMERGENCY_CAMPAIGN_STAGES.length;
  const maxStars = totalStages * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let totalMistakes = 0;
  let stabilitySum = 0;

  for (const caseId of EMERGENCY_CAMPAIGN_STAGES) {
    const res = state.stageResults[caseId];
    if (res && res.outcome === 'success') {
      completedCount += 1;
      totalStars += res.stars;
      totalScore += res.score;
      totalMistakes += res.mistakes;
      stabilitySum += res.stabilityIndex;
    }
  }

  const averageStability =
    completedCount > 0 ? Math.round(stabilitySum / completedCount) : 0;

  return {
    completedCount,
    totalStages,
    isComplete: completedCount === totalStages,
    totalStars,
    maxStars,
    totalScore,
    totalMistakes,
    averageStability,
    rank: computeEmergencyCampaignRank(
      totalStars,
      totalMistakes,
      completedCount,
    ),
  };
}
