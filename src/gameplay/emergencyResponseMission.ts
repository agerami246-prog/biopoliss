export type EmergencyCaseId =
  | 'asthma'
  | 'choking'
  | 'arterial_bleeding'
  | 'acute_mi'
  | 'stroke_fast'
  | 'shock'
  | 'trauma_splint';

export type EmergencyActionId =
  | 'call_emergency'
  | 'sit_upright'
  | 'assist_relief_inhaler'
  | 'monitor_breathing'
  | 'encourage_cough'
  | 'back_blows'
  | 'abdominal_thrusts'
  | 'blind_finger_sweep'
  | 'lie_flat'
  | 'direct_pressure'
  | 'apply_tourniquet'
  | 'monitor_for_shock'
  | 'remove_soaked_dressing'
  | 'loosen_tourniquet'
  | 'recognize_st_elevation'
  | 'keep_at_rest'
  | 'avoid_self_transport'
  | 'monitor_rhythm_and_aed'
  | 'walk_to_clinic'
  | 'give_food_or_drink'
  | 'leave_alone'
  | 'assess_face'
  | 'assess_arm_drift'
  | 'assess_speech'
  | 'wait_for_symptoms'
  | 'keep_warm'
  | 'position_for_shock'
  | 'visual_assess_injury'
  | 'test_injury_movement'
  | 'check_distal_status_before'
  | 'check_distal_status_after'
  | 'support_position_found'
  | 'realign_limb'
  | 'apply_padded_splint'
  | 'tighten_splint';

export type EmergencyMissionStatus = 'playing' | 'success' | 'timeout';
export type EmergencyDominoTrigger = 'wrong_action' | 'critical_delay';

export interface EmergencyDominoEvent {
  id: number;
  trigger: EmergencyDominoTrigger;
  stepIndex: number;
}

export interface EmergencyMissionStep {
  correctAction: EmergencyActionId;
  choices: readonly EmergencyActionId[];
  descriptionKey: string;
  guidanceKey: string;
  incorrectGuidanceKey?: string;
}

export interface EmergencyMissionState {
  caseId: EmergencyCaseId;
  status: EmergencyMissionStatus;
  stepIndex: number;
  timeRemaining: number;
  mistakes: number;
  feedback: 'correct' | 'incorrect' | null;
  stepElapsedSec: number;
  delayTriggered: boolean;
  oxygenationIndex: number;
  perfusionIndex: number;
  stabilityIndex: number;
  trainingScore: number;
  dominoEvents: EmergencyDominoEvent[];
}

export const EMERGENCY_MISSION_DURATION_SEC = 90;
export const EMERGENCY_MISSION_MISTAKE_PENALTY_SEC = 8;
export const EMERGENCY_CRITICAL_DELAY_SEC = 8;
export const EMERGENCY_INITIAL_TRAINING_SCORE = 1000;

const DOMINO_IMPACTS: Record<
  EmergencyCaseId,
  Record<EmergencyDominoTrigger, [number, number, number, number]>
> = {
  asthma: { wrong_action: [8, 2, 7, 100], critical_delay: [5, 1, 5, 60] },
  choking: { wrong_action: [14, 3, 10, 100], critical_delay: [9, 2, 8, 60] },
  arterial_bleeding: { wrong_action: [4, 12, 10, 100], critical_delay: [3, 8, 7, 60] },
  acute_mi: { wrong_action: [3, 8, 10, 100], critical_delay: [2, 6, 8, 60] },
  stroke_fast: { wrong_action: [3, 8, 11, 100], critical_delay: [2, 6, 8, 60] },
  shock: { wrong_action: [5, 11, 12, 100], critical_delay: [4, 8, 9, 60] },
  trauma_splint: { wrong_action: [2, 5, 9, 100], critical_delay: [1, 3, 6, 60] },
};

function addDominoEvent(
  state: EmergencyMissionState,
  trigger: EmergencyDominoTrigger,
): EmergencyMissionState {
  const [oxygenationLoss, perfusionLoss, stabilityLoss, scoreLoss] =
    DOMINO_IMPACTS[state.caseId][trigger];
  const previousEventId = state.dominoEvents.at(-1)?.id ?? 0;

  return {
    ...state,
    oxygenationIndex: Math.max(0, state.oxygenationIndex - oxygenationLoss),
    perfusionIndex: Math.max(0, state.perfusionIndex - perfusionLoss),
    stabilityIndex: Math.max(0, state.stabilityIndex - stabilityLoss),
    trainingScore: Math.max(0, state.trainingScore - scoreLoss),
    dominoEvents: [
      ...state.dominoEvents,
      { id: previousEventId + 1, trigger, stepIndex: state.stepIndex },
    ].slice(-6),
  };
}

const EMERGENCY_CASE_STEPS: Record<
  EmergencyCaseId,
  readonly EmergencyMissionStep[]
> = {
  asthma: [
    {
      correctAction: 'call_emergency',
      choices: ['call_emergency', 'monitor_breathing', 'encourage_cough'],
      descriptionKey: 'emergency.asthma.step1',
      guidanceKey: 'emergency.asthma.guidance1',
    },
    {
      correctAction: 'sit_upright',
      choices: ['sit_upright', 'lie_flat', 'back_blows'],
      descriptionKey: 'emergency.asthma.step2',
      guidanceKey: 'emergency.asthma.guidance2',
    },
    {
      correctAction: 'assist_relief_inhaler',
      choices: ['assist_relief_inhaler', 'blind_finger_sweep', 'abdominal_thrusts'],
      descriptionKey: 'emergency.asthma.step3',
      guidanceKey: 'emergency.asthma.guidance3',
    },
    {
      correctAction: 'monitor_breathing',
      choices: ['monitor_breathing', 'leave_alone', 'encourage_cough'],
      descriptionKey: 'emergency.asthma.step4',
      guidanceKey: 'emergency.asthma.guidance4',
    },
  ],
  choking: [
    {
      correctAction: 'call_emergency',
      choices: ['call_emergency', 'assist_relief_inhaler', 'leave_alone'],
      descriptionKey: 'emergency.choking.step1',
      guidanceKey: 'emergency.choking.guidance1',
    },
    {
      correctAction: 'back_blows',
      choices: ['back_blows', 'encourage_cough', 'blind_finger_sweep'],
      descriptionKey: 'emergency.choking.step2',
      guidanceKey: 'emergency.choking.guidance2',
    },
    {
      correctAction: 'abdominal_thrusts',
      choices: ['abdominal_thrusts', 'sit_upright', 'blind_finger_sweep'],
      descriptionKey: 'emergency.choking.step3',
      guidanceKey: 'emergency.choking.guidance3',
    },
    {
      correctAction: 'monitor_breathing',
      choices: ['monitor_breathing', 'leave_alone', 'encourage_cough'],
      descriptionKey: 'emergency.choking.step4',
      guidanceKey: 'emergency.choking.guidance4',
    },
  ],
  arterial_bleeding: [
    {
      correctAction: 'call_emergency',
      choices: ['call_emergency', 'monitor_breathing', 'leave_alone'],
      descriptionKey: 'emergency.arterial_bleeding.step1',
      guidanceKey: 'emergency.arterial_bleeding.guidance1',
    },
    {
      correctAction: 'direct_pressure',
      choices: ['direct_pressure', 'remove_soaked_dressing', 'leave_alone'],
      descriptionKey: 'emergency.arterial_bleeding.step2',
      guidanceKey: 'emergency.arterial_bleeding.guidance2',
    },
    {
      correctAction: 'apply_tourniquet',
      choices: ['apply_tourniquet', 'direct_pressure', 'remove_soaked_dressing'],
      descriptionKey: 'emergency.arterial_bleeding.step3',
      guidanceKey: 'emergency.arterial_bleeding.guidance3',
    },
    {
      correctAction: 'monitor_for_shock',
      choices: ['monitor_for_shock', 'loosen_tourniquet', 'leave_alone'],
      descriptionKey: 'emergency.arterial_bleeding.step4',
      guidanceKey: 'emergency.arterial_bleeding.guidance4',
    },
  ],
  acute_mi: [
    {
      correctAction: 'call_emergency',
      choices: ['call_emergency', 'walk_to_clinic', 'leave_alone'],
      descriptionKey: 'emergency.acute_mi.step1',
      guidanceKey: 'emergency.acute_mi.guidance1',
    },
    {
      correctAction: 'recognize_st_elevation',
      choices: ['recognize_st_elevation', 'monitor_breathing', 'encourage_cough'],
      descriptionKey: 'emergency.acute_mi.step2',
      guidanceKey: 'emergency.acute_mi.guidance2',
    },
    {
      correctAction: 'keep_at_rest',
      choices: ['keep_at_rest', 'walk_to_clinic', 'give_food_or_drink'],
      descriptionKey: 'emergency.acute_mi.step3',
      guidanceKey: 'emergency.acute_mi.guidance3',
    },
    {
      correctAction: 'avoid_self_transport',
      choices: ['avoid_self_transport', 'walk_to_clinic', 'leave_alone'],
      descriptionKey: 'emergency.acute_mi.step4',
      guidanceKey: 'emergency.acute_mi.guidance4',
    },
    {
      correctAction: 'monitor_rhythm_and_aed',
      choices: ['monitor_rhythm_and_aed', 'give_food_or_drink', 'leave_alone'],
      descriptionKey: 'emergency.acute_mi.step5',
      guidanceKey: 'emergency.acute_mi.guidance5',
    },
  ],
  stroke_fast: [
    {
      correctAction: 'assess_face',
      choices: ['assess_face', 'walk_to_clinic', 'leave_alone'],
      descriptionKey: 'emergency.stroke_fast.step1',
      guidanceKey: 'emergency.stroke_fast.guidance1',
    },
    {
      correctAction: 'assess_arm_drift',
      choices: ['assess_arm_drift', 'give_food_or_drink', 'leave_alone'],
      descriptionKey: 'emergency.stroke_fast.step2',
      guidanceKey: 'emergency.stroke_fast.guidance2',
    },
    {
      correctAction: 'assess_speech',
      choices: ['assess_speech', 'walk_to_clinic', 'give_food_or_drink'],
      descriptionKey: 'emergency.stroke_fast.step3',
      guidanceKey: 'emergency.stroke_fast.guidance3',
    },
    {
      correctAction: 'call_emergency',
      choices: ['call_emergency', 'wait_for_symptoms', 'walk_to_clinic'],
      descriptionKey: 'emergency.stroke_fast.step4',
      guidanceKey: 'emergency.stroke_fast.guidance4',
    },
    {
      correctAction: 'monitor_breathing',
      choices: ['monitor_breathing', 'give_food_or_drink', 'leave_alone'],
      descriptionKey: 'emergency.stroke_fast.step5',
      guidanceKey: 'emergency.stroke_fast.guidance5',
    },
  ],
  shock: [
    {
      correctAction: 'call_emergency',
      choices: ['call_emergency', 'walk_to_clinic', 'leave_alone'],
      descriptionKey: 'emergency.shock.step1',
      guidanceKey: 'emergency.shock.guidance1',
    },
    {
      correctAction: 'direct_pressure',
      choices: ['direct_pressure', 'remove_soaked_dressing', 'leave_alone'],
      descriptionKey: 'emergency.shock.step2',
      guidanceKey: 'emergency.shock.guidance2',
    },
    {
      correctAction: 'keep_warm',
      choices: ['keep_warm', 'give_food_or_drink', 'leave_alone'],
      descriptionKey: 'emergency.shock.step3',
      guidanceKey: 'emergency.shock.guidance3',
    },
    {
      correctAction: 'position_for_shock',
      choices: ['position_for_shock', 'walk_to_clinic', 'leave_alone'],
      descriptionKey: 'emergency.shock.step4',
      guidanceKey: 'emergency.shock.guidance4',
    },
    {
      correctAction: 'monitor_for_shock',
      choices: ['monitor_for_shock', 'give_food_or_drink', 'loosen_tourniquet'],
      descriptionKey: 'emergency.shock.step5',
      guidanceKey: 'emergency.shock.guidance5',
    },
  ],
  trauma_splint: [
    {
      correctAction: 'call_emergency',
      choices: ['call_emergency', 'leave_alone', 'realign_limb'],
      descriptionKey: 'emergency.trauma_splint.step1',
      guidanceKey: 'emergency.trauma_splint.guidance1',
      incorrectGuidanceKey: 'emergency.trauma_splint.incorrect1',
    },
    {
      correctAction: 'visual_assess_injury',
      choices: ['visual_assess_injury', 'test_injury_movement', 'realign_limb'],
      descriptionKey: 'emergency.trauma_splint.step2',
      guidanceKey: 'emergency.trauma_splint.guidance2',
      incorrectGuidanceKey: 'emergency.trauma_splint.incorrect2',
    },
    {
      correctAction: 'check_distal_status_before',
      choices: ['check_distal_status_before', 'apply_padded_splint', 'test_injury_movement'],
      descriptionKey: 'emergency.trauma_splint.step3',
      guidanceKey: 'emergency.trauma_splint.guidance3',
      incorrectGuidanceKey: 'emergency.trauma_splint.incorrect3',
    },
    {
      correctAction: 'support_position_found',
      choices: ['support_position_found', 'realign_limb', 'test_injury_movement'],
      descriptionKey: 'emergency.trauma_splint.step4',
      guidanceKey: 'emergency.trauma_splint.guidance4',
      incorrectGuidanceKey: 'emergency.trauma_splint.incorrect4',
    },
    {
      correctAction: 'apply_padded_splint',
      choices: ['apply_padded_splint', 'tighten_splint', 'realign_limb'],
      descriptionKey: 'emergency.trauma_splint.step5',
      guidanceKey: 'emergency.trauma_splint.guidance5',
      incorrectGuidanceKey: 'emergency.trauma_splint.incorrect5',
    },
    {
      correctAction: 'check_distal_status_after',
      choices: ['check_distal_status_after', 'tighten_splint', 'leave_alone'],
      descriptionKey: 'emergency.trauma_splint.step6',
      guidanceKey: 'emergency.trauma_splint.guidance6',
      incorrectGuidanceKey: 'emergency.trauma_splint.incorrect6',
    },
  ],
};

export function getEmergencyCaseSteps(
  caseId: EmergencyCaseId,
): readonly EmergencyMissionStep[] {
  return EMERGENCY_CASE_STEPS[caseId];
}

export function createEmergencyMission(
  caseId: EmergencyCaseId,
): EmergencyMissionState {
  return {
    caseId,
    status: 'playing',
    stepIndex: 0,
    timeRemaining: EMERGENCY_MISSION_DURATION_SEC,
    mistakes: 0,
    feedback: null,
    stepElapsedSec: 0,
    delayTriggered: false,
    oxygenationIndex: 100,
    perfusionIndex: 100,
    stabilityIndex: 100,
    trainingScore: EMERGENCY_INITIAL_TRAINING_SCORE,
    dominoEvents: [],
  };
}

export function submitEmergencyAction(
  state: EmergencyMissionState,
  action: EmergencyActionId,
): EmergencyMissionState {
  if (state.status !== 'playing') {
    return state;
  }

  const steps = getEmergencyCaseSteps(state.caseId);
  const currentStep = steps[state.stepIndex];
  if (!currentStep) {
    return { ...state, status: 'success', feedback: 'correct' };
  }

  if (action === currentStep.correctAction) {
    const nextStepIndex = state.stepIndex + 1;
    return {
      ...state,
      stepIndex: nextStepIndex,
      status: nextStepIndex >= steps.length ? 'success' : 'playing',
      feedback: 'correct',
      stepElapsedSec: 0,
      delayTriggered: false,
      trainingScore: Math.min(EMERGENCY_INITIAL_TRAINING_SCORE, state.trainingScore + 40),
    };
  }

  const timeRemaining = Math.max(
    0,
    state.timeRemaining - EMERGENCY_MISSION_MISTAKE_PENALTY_SEC,
  );
  return addDominoEvent({
    ...state,
    status: timeRemaining === 0 ? 'timeout' : 'playing',
    timeRemaining,
    mistakes: state.mistakes + 1,
    feedback: 'incorrect',
  }, 'wrong_action');
}

export function tickEmergencyMission(
  state: EmergencyMissionState,
  deltaSeconds: number,
): EmergencyMissionState {
  if (state.status !== 'playing' || !Number.isFinite(deltaSeconds)) {
    return state;
  }

  const elapsed = Math.max(0, deltaSeconds);
  const timeRemaining = Math.max(0, state.timeRemaining - elapsed);
  const stepElapsedSec = state.stepElapsedSec + elapsed;
  let nextState: EmergencyMissionState = {
    ...state,
    timeRemaining,
    stepElapsedSec,
    status: timeRemaining === 0 ? 'timeout' : 'playing',
  };

  if (!state.delayTriggered && stepElapsedSec >= EMERGENCY_CRITICAL_DELAY_SEC) {
    nextState = addDominoEvent(
      { ...nextState, delayTriggered: true },
      'critical_delay',
    );
  }

  return nextState;
}