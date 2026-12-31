import {
  appendStoryFlagRing,
  createDefaultStoryProgress,
  sanitizeStoryProgress,
} from './story/storyCampaignEngine';
import type {
  CalmStationId,
  StoryEpisodeId,
  StoryFlagKey,
  StoryProgressSlice,
  StoryTrackId,
} from './story/storyTypes';
import { useSyncExternalStore } from 'react';
import { gameStore, type BiologicalSystemId } from '../core/gameStore';

export type UserRoleProfile = 'unset' | 'explorer' | 'konkoor_teacher' | 'clinical_115' | 'autism_calm';

export type V2ModalId =
  | 'none'
  | 'spotlight'
  | 'autism'
  | 'konkoor'
  | 'story'
  | 'sandbox'
  | 'motivation'
  | 'glory'
  | 'demo'
  | 'release'
  | 'bridge'
  | 'biomechanics'
  | 'familyFirstAid'
  | 'anatomyMastery'
  | 'nutritionLab'
  | 'circadianLab'
  | 'neuroMemoryGym'
  | 'cardioWellness'
  | 'microbiomeLab'
  | 'breathStressLab'
  | 'sensoryHealth'
  | 'hormoneAxis'
  | 'holisticDashboard'
  | 'skinUvLab'
  | 'labDecoder'
  | 'longevityLab'
  | 'medSafetyLab'
  | 'oralHealthLab'
  | 'envHealthLab'
  | 'geneticsLab'
  | 'vaccineImmunityLab'
  | 'classroomChallenge'
  | 'lifeSyncCommand'
  | 'educatorStudio'
  | 'grandFinale210'
  | 'roleOnboarding'
  | 'storyDirector';

export type CutawayAxis = 'off' | 'axial' | 'sagittal' | 'coronal';

export type VisualJuicePulseType = 'heal' | 'shock' | 'neural' | 'oxygen';

export type BioSkinId = 'medical_glass' | 'emerald_vital' | 'golden_immune' | 'calm_pastel';

export interface VisualJuicePulse {
  type: VisualJuicePulseType;
  startedAt: number;
  durationMs: number;
}

export interface PersistedV2Progress {
  autismCalmSessions: number;
  autismBreathingCycles: number;
  konkoorBestScore: number;
  konkoorSolvedCount: number;
  completedStoryActs: string[];
  dailyStreak: number;
  lastActiveDay: string;
  completedMicroQuests: string[];
  unlockedSkins: BioSkinId[];
  activeSkin: BioSkinId;
  spotlightsVisited: string[];
  ergonomicChecksDone: string[];
  familyScenariosMastered: string[];
  homeKitChecked: string[];
  masteredAnatomyIds: string[];
  nutritionHabitsDone: string[];
  sleepHabitsDone: string[];
  neuroMemoryBestLevel: number;
  cardioHabitsDone: string[];
  microbiomeHabitsDone: string[];
  breathCalmCycles: number;
  sensoryHabitsDone: string[];
  hormoneHabitsDone: string[];
  skinHabitsDone: string[];
  labQuizSolvedIds: string[];
  longevityHabitsDone: string[];
  medSafetyHabitsDone: string[];
  oralHabitsDone: string[];
  envHabitsDone: string[];
  classroomSessionsPlayed: number;
  lessonPlansBuilt: number;
  finaleCertificateIssued: number;
  roleProfile: UserRoleProfile;
  safetyDisclaimerAccepted: boolean;
  onboardingStepsDone: string[];
  onboardingDismissed: boolean;
  activeDaysCalendar: string[];
  schemaVersion: number;
  storyProgress: StoryProgressSlice;
}

export interface V2ExpansionState {
  activeV2Modal: V2ModalId;
  activeStoryTrack: StoryTrackId;
  flightEpoch: number;
  cutawayAxis: CutawayAxis;
  cutawayOffset: number; // -1.0 .. 1.0 normalized
  xrayFocus: boolean;
  autismSensoryLock: boolean;
  activePulse: VisualJuicePulse | null;
  progress: PersistedV2Progress;
  cutawayRevision: number;
}

const SAVE_KEY = 'biopolis_save_v1';
const SAVE_BACKUP_KEY = 'biopolis_save_v1_backup';

const ORGAN_TARGET_3D_MAP: Record<
  string,
  { anatomyId: string; systemId: BiologicalSystemId; scale: 'macro' | 'meso' | 'micro' }
> = {
  heart: { anatomyId: 'heart', systemId: 'circulatory', scale: 'meso' },
  vessels: { anatomyId: 'aorta', systemId: 'circulatory', scale: 'meso' },
  lungs: { anatomyId: 'lungs', systemId: 'respiratory', scale: 'meso' },
  trachea: { anatomyId: 'trachea', systemId: 'respiratory', scale: 'meso' },
  brain: { anatomyId: 'brain', systemId: 'nervous', scale: 'meso' },
  nerves: { anatomyId: 'spinal_cord_nerves', systemId: 'nervous', scale: 'meso' },
  spine: { anatomyId: 'spine', systemId: 'skeletal', scale: 'meso' },
  skeleton: { anatomyId: 'skull', systemId: 'skeletal', scale: 'macro' },
  muscles: { anatomyId: 'muscular_system', systemId: 'muscular', scale: 'macro' },
  dermis: { anatomyId: 'dermis', systemId: 'integumentary', scale: 'micro' },
  liver: { anatomyId: 'liver', systemId: 'digestive', scale: 'meso' },
  stomach: { anatomyId: 'stomach', systemId: 'digestive', scale: 'meso' },
  kidneys: { anatomyId: 'kidneys', systemId: 'urinary', scale: 'meso' },
  endocrine: { anatomyId: 'thyroid', systemId: 'endocrine', scale: 'meso' },
  immune: { anatomyId: 'spleen', systemId: 'immune', scale: 'meso' },
};

function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function createDefaultProgress(): PersistedV2Progress {
  return {
    autismCalmSessions: 0,
    autismBreathingCycles: 0,
    konkoorBestScore: 0,
    konkoorSolvedCount: 0,
    completedStoryActs: [],
    dailyStreak: 1,
    lastActiveDay: todayIsoDate(),
    completedMicroQuests: [],
    unlockedSkins: ['medical_glass'],
    activeSkin: 'medical_glass',
    spotlightsVisited: [],
    ergonomicChecksDone: [],
    familyScenariosMastered: [],
    homeKitChecked: [],
    masteredAnatomyIds: [],
    nutritionHabitsDone: [],
    sleepHabitsDone: [],
    neuroMemoryBestLevel: 0,
    cardioHabitsDone: [],
    microbiomeHabitsDone: [],
    breathCalmCycles: 0,
    sensoryHabitsDone: [],
    hormoneHabitsDone: [],
    skinHabitsDone: [],
    labQuizSolvedIds: [],
    longevityHabitsDone: [],
    medSafetyHabitsDone: [],
    oralHabitsDone: [],
    envHabitsDone: [],
    classroomSessionsPlayed: 0,
    lessonPlansBuilt: 0,
    finaleCertificateIssued: 0,
    roleProfile: 'unset',
    safetyDisclaimerAccepted: false,
    onboardingStepsDone: [],
    onboardingDismissed: false,
    activeDaysCalendar: [todayIsoDate()],
    schemaVersion: 3,
    storyProgress: createDefaultStoryProgress(),
  };
}

function filterStringArray(val: unknown): string[] {
  return Array.isArray(val) ? val.filter((x): x is string => typeof x === 'string') : [];
}

function loadV2ProgressFromSave(): PersistedV2Progress {
  const base = createDefaultProgress();
  if (typeof window === 'undefined' || !window.localStorage) return base;
  try {
    const rawPrimary = window.localStorage.getItem(SAVE_KEY);
    const rawBackup = window.localStorage.getItem(SAVE_BACKUP_KEY);
    let parsed: Record<string, unknown> | null = null;
    if (rawPrimary) {
      try {
        parsed = JSON.parse(rawPrimary) as Record<string, unknown>;
      } catch {
        parsed = null;
      }
    }
    if (!parsed && rawBackup) {
      try {
        parsed = JSON.parse(rawBackup) as Record<string, unknown>;
      } catch {
        parsed = null;
      }
    }
    if (!parsed) return base;
    const v2 = parsed?.v2Expansion as Partial<PersistedV2Progress> | undefined;
    if (!v2 || typeof v2 !== 'object') return base;

    const today = todayIsoDate();
    let streak =
      typeof v2.dailyStreak === 'number' && Number.isFinite(v2.dailyStreak)
        ? Math.max(1, Math.round(v2.dailyStreak))
        : 1;
    const lastDay = typeof v2.lastActiveDay === 'string' ? v2.lastActiveDay : today;
    if (lastDay !== today) {
      const prevMs = Date.parse(lastDay);
      const currMs = Date.parse(today);
      if (Number.isFinite(prevMs) && Number.isFinite(currMs)) {
        const diffDays = Math.round((currMs - prevMs) / 86400000);
        if (diffDays === 1) streak += 1;
        else if (diffDays > 1) streak = 1;
      }
    }

    const validSkins: BioSkinId[] = ['medical_glass', 'emerald_vital', 'golden_immune', 'calm_pastel'];
    const unlocked = Array.isArray(v2.unlockedSkins)
      ? v2.unlockedSkins.filter((s): s is BioSkinId => validSkins.includes(s as BioSkinId))
      : ['medical_glass'];
    if (!unlocked.includes('medical_glass')) unlocked.unshift('medical_glass');

    const activeSkin = validSkins.includes(v2.activeSkin as BioSkinId)
      ? (v2.activeSkin as BioSkinId)
      : 'medical_glass';

    return {
      autismCalmSessions:
        typeof v2.autismCalmSessions === 'number' && Number.isFinite(v2.autismCalmSessions)
          ? Math.max(0, Math.round(v2.autismCalmSessions))
          : 0,
      autismBreathingCycles:
        typeof v2.autismBreathingCycles === 'number' && Number.isFinite(v2.autismBreathingCycles)
          ? Math.max(0, Math.round(v2.autismBreathingCycles))
          : 0,
      konkoorBestScore:
        typeof v2.konkoorBestScore === 'number' && Number.isFinite(v2.konkoorBestScore)
          ? Math.max(0, Math.round(v2.konkoorBestScore))
          : 0,
      konkoorSolvedCount:
        typeof v2.konkoorSolvedCount === 'number' && Number.isFinite(v2.konkoorSolvedCount)
          ? Math.max(0, Math.round(v2.konkoorSolvedCount))
          : 0,
      completedStoryActs: filterStringArray(v2.completedStoryActs),
      dailyStreak: streak,
      lastActiveDay: today,
      completedMicroQuests: filterStringArray(v2.completedMicroQuests),
      unlockedSkins: unlocked,
      activeSkin,
      spotlightsVisited: filterStringArray(v2.spotlightsVisited),
      ergonomicChecksDone: filterStringArray(v2.ergonomicChecksDone),
      familyScenariosMastered: filterStringArray(v2.familyScenariosMastered),
      homeKitChecked: filterStringArray(v2.homeKitChecked),
      masteredAnatomyIds: filterStringArray(v2.masteredAnatomyIds),
      nutritionHabitsDone: filterStringArray(v2.nutritionHabitsDone),
      sleepHabitsDone: filterStringArray(v2.sleepHabitsDone),
      neuroMemoryBestLevel:
        typeof v2.neuroMemoryBestLevel === 'number' && Number.isFinite(v2.neuroMemoryBestLevel)
          ? Math.max(0, Math.round(v2.neuroMemoryBestLevel))
          : 0,
      cardioHabitsDone: filterStringArray(v2.cardioHabitsDone),
      microbiomeHabitsDone: filterStringArray(v2.microbiomeHabitsDone),
      breathCalmCycles:
        typeof v2.breathCalmCycles === 'number' && Number.isFinite(v2.breathCalmCycles)
          ? Math.max(0, Math.round(v2.breathCalmCycles))
          : 0,
      sensoryHabitsDone: filterStringArray(v2.sensoryHabitsDone),
      hormoneHabitsDone: filterStringArray(v2.hormoneHabitsDone),
      skinHabitsDone: filterStringArray(v2.skinHabitsDone),
      labQuizSolvedIds: filterStringArray(v2.labQuizSolvedIds),
      longevityHabitsDone: filterStringArray(v2.longevityHabitsDone),
      medSafetyHabitsDone: filterStringArray(v2.medSafetyHabitsDone),
      oralHabitsDone: filterStringArray(v2.oralHabitsDone),
      envHabitsDone: filterStringArray(v2.envHabitsDone),
      classroomSessionsPlayed: typeof v2.classroomSessionsPlayed === 'number' && Number.isFinite(v2.classroomSessionsPlayed) && v2.classroomSessionsPlayed >= 0 ? Math.floor(v2.classroomSessionsPlayed) : 0,
      lessonPlansBuilt: typeof v2.lessonPlansBuilt === 'number' && Number.isFinite(v2.lessonPlansBuilt) && v2.lessonPlansBuilt >= 0 ? Math.floor(v2.lessonPlansBuilt) : 0,
      finaleCertificateIssued: typeof v2.finaleCertificateIssued === 'number' && Number.isFinite(v2.finaleCertificateIssued) && v2.finaleCertificateIssued >= 0 ? Math.floor(v2.finaleCertificateIssued) : 0,
      roleProfile: (['unset', 'explorer', 'konkoor_teacher', 'clinical_115', 'autism_calm'] as const).includes(v2.roleProfile as UserRoleProfile) ? (v2.roleProfile as UserRoleProfile) : 'unset',
      safetyDisclaimerAccepted: v2.safetyDisclaimerAccepted === true,
      onboardingStepsDone: filterStringArray(v2.onboardingStepsDone),
      onboardingDismissed: v2.onboardingDismissed === true,
      activeDaysCalendar: Array.from(new Set([...filterStringArray(v2.activeDaysCalendar).slice(-60), today])),
      schemaVersion: 3,
      storyProgress: sanitizeStoryProgress(v2.storyProgress),
    };
  } catch {
    return base;
  }
}

function persistV2Progress(progress: PersistedV2Progress): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    let existing: Record<string, unknown> = {};
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (raw) {
      try {
        existing = JSON.parse(raw) as Record<string, unknown>;
      } catch {
        existing = {};
      }
    }
    existing.v2Expansion = progress;
    const serialized = JSON.stringify(existing);
    try {
      window.localStorage.setItem(SAVE_BACKUP_KEY, serialized);
    } catch {
      // Backup optional when storage is tight
    }
    window.localStorage.setItem(SAVE_KEY, serialized);
  } catch {
    // QuotaExceededError recovery: clear backup copy and retry primary key once
    try {
      window.localStorage.removeItem(SAVE_BACKUP_KEY);
      window.localStorage.setItem(SAVE_KEY, JSON.stringify({ v2Expansion: progress }));
    } catch {
      // Private mode or hard quota limit
    }
  }
}

let snapshot: V2ExpansionState = {
  activeV2Modal: 'none',
  activeStoryTrack: 'main_24h',
  flightEpoch: 0,
  cutawayAxis: 'off',
  cutawayOffset: 0,
  xrayFocus: false,
  autismSensoryLock: false,
  activePulse: null,
  progress: loadV2ProgressFromSave(),
  cutawayRevision: 0,
};

const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) {
    listener();
  }
}

function updateProgress(updater: (prev: PersistedV2Progress) => PersistedV2Progress): void {
  const nextProgress = updater(snapshot.progress);
  snapshot = {
    ...snapshot,
    progress: nextProgress,
  };
  persistV2Progress(nextProgress);
  emit();
}

export const v2ExpansionStore = {
  getState(): V2ExpansionState {
    return snapshot;
  },

  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },

  openV2Modal(modal: V2ModalId): void {
    if (modal !== 'none') {
      gameStore.getState().closeAllOverlays();
    }
    // Hard Autism Sensory Lock: block high-stress emergency/timed modals while lock is active
    const blockedUnderAutismLock: readonly V2ModalId[] = ['familyFirstAid', 'konkoor', 'classroomChallenge'];
    if (snapshot.autismSensoryLock && blockedUnderAutismLock.includes(modal)) {
      snapshot = { ...snapshot, activeV2Modal: 'autism' };
      emit();
      return;
    }
    snapshot = {
      ...snapshot,
      activeV2Modal: modal,
      autismSensoryLock: modal === 'autism' ? true : snapshot.autismSensoryLock,
    };
    emit();
  },

  closeV2Modal(): boolean {
    if (snapshot.activeV2Modal === 'none') return false;
    snapshot = {
      ...snapshot,
      activeV2Modal: 'none',
    };
    emit();
    return true;
  },

  setCutawayAxis(axis: CutawayAxis): void {
    snapshot = {
      ...snapshot,
      cutawayAxis: axis,
      cutawayRevision: snapshot.cutawayRevision + 1,
    };
    if (axis !== 'off') {
      this.completeMicroQuest('quest_cutaway');
    }
    emit();
  },

  setCutawayOffset(offset: number): void {
    const clamped = Math.max(-1, Math.min(1, Number.isFinite(offset) ? offset : 0));
    snapshot = {
      ...snapshot,
      cutawayOffset: clamped,
      cutawayRevision: snapshot.cutawayRevision + 1,
    };
    emit();
  },

  toggleXrayFocus(): void {
    snapshot = {
      ...snapshot,
      xrayFocus: !snapshot.xrayFocus,
      cutawayRevision: snapshot.cutawayRevision + 1,
    };
    emit();
  },

  setXrayFocus(enabled: boolean): void {
    if (snapshot.xrayFocus === enabled) return;
    snapshot = {
      ...snapshot,
      xrayFocus: enabled,
      cutawayRevision: snapshot.cutawayRevision + 1,
    };
    emit();
  },

  resetCutaway(): void {
    snapshot = {
      ...snapshot,
      cutawayAxis: 'off',
      cutawayOffset: 0,
      xrayFocus: false,
      cutawayRevision: snapshot.cutawayRevision + 1,
    };
    emit();
  },

  cancelCameraFlight(): void {
    snapshot = { ...snapshot, flightEpoch: snapshot.flightEpoch + 1 };
    emit();
  },

  flyToOrganTarget(
    organTarget: string,
    options?: {
      cutawayAxis?: CutawayAxis;
      xrayFocus?: boolean;
      pulseType?: VisualJuicePulseType;
      closeModal?: boolean;
    },
  ): void {
    snapshot = { ...snapshot, flightEpoch: snapshot.flightEpoch + 1 };
    const mapped = ORGAN_TARGET_3D_MAP[organTarget] ?? ORGAN_TARGET_3D_MAP.heart;
    if (options?.cutawayAxis !== undefined) {
      this.setCutawayAxis(options.cutawayAxis);
    }
    if (options?.xrayFocus !== undefined) {
      this.setXrayFocus(options.xrayFocus);
    }
    if (options?.pulseType) {
      this.triggerVisualPulse(options.pulseType, 1400);
    }
    if (options?.closeModal !== false) {
      this.closeV2Modal();
    }
    gameStore.getState().setScreen('playing');
    gameStore.getState().requestCameraFocus(mapped.anatomyId, mapped.systemId, mapped.scale);
  },

  setAutismSensoryLock(enabled: boolean): void {
    snapshot = {
      ...snapshot,
      autismSensoryLock: enabled,
      activePulse: enabled ? null : snapshot.activePulse,
    };
    emit();
  },

  triggerVisualPulse(type: VisualJuicePulseType, durationMs = 1400): void {
    // Hard Sensory-Safe Lock: never trigger jarring visual flashes in Autism Calm mode
    if (snapshot.autismSensoryLock) return;
    snapshot = {
      ...snapshot,
      activePulse: {
        type,
        startedAt: typeof performance !== 'undefined' ? performance.now() : Date.now(),
        durationMs,
      },
    };
    emit();
  },

  clearExpiredPulse(nowMs: number): void {
    if (!snapshot.activePulse) return;
    if (nowMs - snapshot.activePulse.startedAt >= snapshot.activePulse.durationMs) {
      snapshot = {
        ...snapshot,
        activePulse: null,
      };
      emit();
    }
  },

  recordAutismBreath(): void {
    updateProgress((prev) => {
      const nextCycles = prev.autismBreathingCycles + 1;
      const skins = prev.unlockedSkins.includes('calm_pastel')
        ? prev.unlockedSkins
        : nextCycles >= 3
          ? [...prev.unlockedSkins, 'calm_pastel' as BioSkinId]
          : prev.unlockedSkins;
      return {
        ...prev,
        autismBreathingCycles: nextCycles,
        autismCalmSessions: Math.max(prev.autismCalmSessions, Math.ceil(nextCycles / 3)),
        unlockedSkins: skins,
      };
    });
  },

  recordSpotlightVisit(spotlightId: string): void {
    updateProgress((prev) => {
      if (prev.spotlightsVisited.includes(spotlightId)) return prev;
      const nextVisited = [...prev.spotlightsVisited, spotlightId];
      const skins = prev.unlockedSkins.includes('emerald_vital')
        ? prev.unlockedSkins
        : nextVisited.length >= 3
          ? [...prev.unlockedSkins, 'emerald_vital' as BioSkinId]
          : prev.unlockedSkins;
      return {
        ...prev,
        spotlightsVisited: nextVisited,
        unlockedSkins: skins,
      };
    });
  },

  recordKonkoorResult(score: number, solvedIncrement: number): void {
    updateProgress((prev) => {
      const nextSolved = prev.konkoorSolvedCount + solvedIncrement;
      const nextBest = Math.max(prev.konkoorBestScore, score);
      const skins = prev.unlockedSkins.includes('golden_immune')
        ? prev.unlockedSkins
        : nextBest >= 300
          ? [...prev.unlockedSkins, 'golden_immune' as BioSkinId]
          : prev.unlockedSkins;
      return {
        ...prev,
        konkoorBestScore: nextBest,
        konkoorSolvedCount: nextSolved,
        unlockedSkins: skins,
      };
    });
    this.completeMicroQuest('quest_konkoor');
  },

  completeStoryAct(actId: string): void {
    updateProgress((prev) => {
      if (prev.completedStoryActs.includes(actId)) return prev;
      return {
        ...prev,
        completedStoryActs: [...prev.completedStoryActs, actId],
      };
    });
    this.completeMicroQuest('quest_story');
  },

  completeMicroQuest(questId: string): void {
    updateProgress((prev) => {
      if (prev.completedMicroQuests.includes(questId)) return prev;
      return {
        ...prev,
        completedMicroQuests: [...prev.completedMicroQuests, questId],
      };
    });
  },

  toggleErgonomicCheck(checkId: string): void {
    updateProgress((prev) => {
      const exists = prev.ergonomicChecksDone.includes(checkId);
      const next = exists
        ? prev.ergonomicChecksDone.filter((id) => id !== checkId)
        : [...prev.ergonomicChecksDone, checkId];
      return {
        ...prev,
        ergonomicChecksDone: next,
      };
    });
  },

  recordFamilyScenarioMastered(scenarioId: string): void {
    updateProgress((prev) => {
      if (prev.familyScenariosMastered.includes(scenarioId)) return prev;
      return {
        ...prev,
        familyScenariosMastered: [...prev.familyScenariosMastered, scenarioId],
      };
    });
  },

  toggleHomeKitItem(itemId: string): void {
    updateProgress((prev) => {
      const exists = prev.homeKitChecked.includes(itemId);
      const next = exists
        ? prev.homeKitChecked.filter((id) => id !== itemId)
        : [...prev.homeKitChecked, itemId];
      return {
        ...prev,
        homeKitChecked: next,
      };
    });
  },

  recordAnatomyMastery(challengeId: string): void {
    updateProgress((prev) => {
      if (prev.masteredAnatomyIds.includes(challengeId)) return prev;
      return {
        ...prev,
        masteredAnatomyIds: [...prev.masteredAnatomyIds, challengeId],
      };
    });
  },

  toggleNutritionHabit(habitId: string): void {
    updateProgress((prev) => {
      const exists = prev.nutritionHabitsDone.includes(habitId);
      return {
        ...prev,
        nutritionHabitsDone: exists
          ? prev.nutritionHabitsDone.filter((id) => id !== habitId)
          : [...prev.nutritionHabitsDone, habitId],
      };
    });
  },

  toggleSleepHabit(habitId: string): void {
    updateProgress((prev) => {
      const exists = prev.sleepHabitsDone.includes(habitId);
      return {
        ...prev,
        sleepHabitsDone: exists
          ? prev.sleepHabitsDone.filter((id) => id !== habitId)
          : [...prev.sleepHabitsDone, habitId],
      };
    });
  },

  recordNeuroMemoryBestLevel(level: number): void {
    const safe = Math.max(1, Math.round(level));
    updateProgress((prev) => ({
      ...prev,
      neuroMemoryBestLevel: Math.max(prev.neuroMemoryBestLevel, safe),
    }));
  },

  toggleCardioHabit(habitId: string): void {
    updateProgress((prev) => {
      const exists = prev.cardioHabitsDone.includes(habitId);
      return {
        ...prev,
        cardioHabitsDone: exists
          ? prev.cardioHabitsDone.filter((id) => id !== habitId)
          : [...prev.cardioHabitsDone, habitId],
      };
    });
  },

  toggleMicrobiomeHabit(habitId: string): void {
    updateProgress((prev) => {
      const exists = prev.microbiomeHabitsDone.includes(habitId);
      return {
        ...prev,
        microbiomeHabitsDone: exists
          ? prev.microbiomeHabitsDone.filter((id) => id !== habitId)
          : [...prev.microbiomeHabitsDone, habitId],
      };
    });
  },

  recordBreathCalmCycle(): void {
    updateProgress((prev) => ({
      ...prev,
      breathCalmCycles: prev.breathCalmCycles + 1,
    }));
  },

  toggleSensoryHabit(habitId: string): void {
    updateProgress((prev) => {
      const exists = prev.sensoryHabitsDone.includes(habitId);
      return {
        ...prev,
        sensoryHabitsDone: exists
          ? prev.sensoryHabitsDone.filter((id) => id !== habitId)
          : [...prev.sensoryHabitsDone, habitId],
      };
    });
  },

  toggleHormoneHabit(habitId: string): void {
    updateProgress((prev) => {
      const exists = prev.hormoneHabitsDone.includes(habitId);
      return {
        ...prev,
        hormoneHabitsDone: exists
          ? prev.hormoneHabitsDone.filter((id) => id !== habitId)
          : [...prev.hormoneHabitsDone, habitId],
      };
    });
  },

  toggleSkinHabit(habitId: string): void {
    updateProgress((prev) => {
      const exists = prev.skinHabitsDone.includes(habitId);
      return {
        ...prev,
        skinHabitsDone: exists
          ? prev.skinHabitsDone.filter((id) => id !== habitId)
          : [...prev.skinHabitsDone, habitId],
      };
    });
  },

  recordLabQuizSolved(quizId: string): void {
    updateProgress((prev) => {
      if (prev.labQuizSolvedIds.includes(quizId)) return prev;
      return {
        ...prev,
        labQuizSolvedIds: [...prev.labQuizSolvedIds, quizId],
      };
    });
  },

  toggleLongevityHabit(habitId: string): void {
    updateProgress((prev) => {
      const exists = prev.longevityHabitsDone.includes(habitId);
      return {
        ...prev,
        longevityHabitsDone: exists
          ? prev.longevityHabitsDone.filter((id) => id !== habitId)
          : [...prev.longevityHabitsDone, habitId],
      };
    });
  },

  toggleMedSafetyHabit(habitId: string): void {
    updateProgress((prev) => {
      const exists = prev.medSafetyHabitsDone.includes(habitId);
      return {
        ...prev,
        medSafetyHabitsDone: exists
          ? prev.medSafetyHabitsDone.filter((id) => id !== habitId)
          : [...prev.medSafetyHabitsDone, habitId],
      };
    });
  },

  toggleOralHabit(habitId: string): void {
    updateProgress((prev) => {
      const exists = prev.oralHabitsDone.includes(habitId);
      return {
        ...prev,
        oralHabitsDone: exists
          ? prev.oralHabitsDone.filter((id) => id !== habitId)
          : [...prev.oralHabitsDone, habitId],
      };
    });
  },

  toggleEnvHabit(habitId: string): void {
    updateProgress((prev) => {
      const exists = prev.envHabitsDone.includes(habitId);
      return {
        ...prev,
        envHabitsDone: exists
          ? prev.envHabitsDone.filter((id) => id !== habitId)
          : [...prev.envHabitsDone, habitId],
      };
    });
  },

  recordClassroomSession(): void {
    updateProgress((prev) => ({
      ...prev,
      classroomSessionsPlayed: prev.classroomSessionsPlayed + 1,
    }));
  },

  recordLessonPlanBuilt(): void {
    updateProgress((prev) => ({
      ...prev,
      lessonPlansBuilt: prev.lessonPlansBuilt + 1,
    }));
  },

  recordFinaleCertificateIssued(): void {
    updateProgress((prev) => ({
      ...prev,
      finaleCertificateIssued: prev.finaleCertificateIssued + 1,
    }));
  },

  setRoleProfile(role: UserRoleProfile): void {
    updateProgress((prev) => ({
      ...prev,
      roleProfile: role,
    }));
  },

  acceptSafetyDisclaimer(): void {
    updateProgress((prev) => ({
      ...prev,
      safetyDisclaimerAccepted: true,
    }));
  },

  completeOnboardingStep(stepId: string): void {
    updateProgress((prev) => {
      if (prev.onboardingStepsDone.includes(stepId)) return prev;
      return {
        ...prev,
        onboardingStepsDone: [...prev.onboardingStepsDone, stepId],
      };
    });
  },

  dismissOnboarding(): void {
    updateProgress((prev) => ({
      ...prev,
      onboardingDismissed: true,
    }));
  },

  getTodayDailyShiftModalId(): V2ModalId {
    const pool: readonly V2ModalId[] = [
      'lifeSyncCommand',
      'nutritionLab',
      'circadianLab',
      'breathStressLab',
      'cardioWellness',
      'microbiomeLab',
      'sensoryHealth',
      'geneticsLab',
      'vaccineImmunityLab',
      'familyFirstAid',
    ];
    const dayStr = todayIsoDate();
    let hash = 0;
    for (let i = 0; i < dayStr.length; i += 1) {
      hash = (hash * 31 + dayStr.charCodeAt(i)) >>> 0;
    }
    return pool[hash % pool.length];
  },

  openStoryDirector(track: StoryTrackId, episodeId?: StoryEpisodeId): void {
    const safeTrack: StoryTrackId = snapshot.autismSensoryLock ? 'autism_blue_bubble' : track;
    gameStore.getState().closeAllOverlays();
    if (episodeId && safeTrack === 'main_24h') {
      updateProgress((prev) => ({
        ...prev,
        storyProgress: {
          ...prev.storyProgress,
          currentEpisodeId: episodeId,
          lastPlayedIso: todayIsoDate(),
        },
      }));
    }
    snapshot = {
      ...snapshot,
      activeStoryTrack: safeTrack,
      activeV2Modal: 'storyDirector',
      autismSensoryLock: safeTrack === 'autism_blue_bubble' ? true : snapshot.autismSensoryLock,
    };
    emit();
  },

  recordStoryChoice(
    episodeId: StoryEpisodeId,
    flag: StoryFlagKey,
    rewardBadgeKey: string,
    rewardPoints: number,
  ): void {
    updateProgress((prev) => {
      const sp = prev.storyProgress;
      const alreadyCompleted = sp.completedEpisodes.includes(episodeId);
      const nextCompleted = alreadyCompleted ? sp.completedEpisodes : [...sp.completedEpisodes, episodeId];
      const nextBadges = sp.unlockedBadges.includes(rewardBadgeKey)
        ? sp.unlockedBadges
        : [...sp.unlockedBadges, rewardBadgeKey];
      return {
        ...prev,
        storyProgress: {
          ...sp,
          currentEpisodeId: episodeId,
          completedEpisodes: nextCompleted,
          flags: appendStoryFlagRing(sp.flags, flag),
          unlockedBadges: nextBadges,
          storyPoints: alreadyCompleted ? sp.storyPoints : sp.storyPoints + rewardPoints,
          lastPlayedIso: todayIsoDate(),
        },
      };
    });
  },

  completeStoryEpisode(
    episodeId: StoryEpisodeId,
    rewardBadgeKey: string,
    rewardPoints: number,
    nextEpisodeId: StoryEpisodeId | null,
  ): void {
    updateProgress((prev) => {
      const sp = prev.storyProgress;
      const alreadyCompleted = sp.completedEpisodes.includes(episodeId);
      const nextCompleted = alreadyCompleted ? sp.completedEpisodes : [...sp.completedEpisodes, episodeId];
      const nextBadges = sp.unlockedBadges.includes(rewardBadgeKey)
        ? sp.unlockedBadges
        : [...sp.unlockedBadges, rewardBadgeKey];
      return {
        ...prev,
        storyProgress: {
          ...sp,
          currentEpisodeId: nextEpisodeId ?? episodeId,
          completedEpisodes: nextCompleted,
          unlockedBadges: nextBadges,
          storyPoints: alreadyCompleted ? sp.storyPoints : sp.storyPoints + rewardPoints,
          lastPlayedIso: todayIsoDate(),
        },
      };
    });
  },

  completeCalmStation(stationId: CalmStationId): void {
    updateProgress((prev) => {
      const sp = prev.storyProgress;
      if (sp.completedCalmStations.includes(stationId)) return prev;
      return {
        ...prev,
        storyProgress: {
          ...sp,
          completedCalmStations: [...sp.completedCalmStations, stationId],
          lastPlayedIso: todayIsoDate(),
        },
      };
    });
  },

  setActiveSkin(skin: BioSkinId): void {
    if (!snapshot.progress.unlockedSkins.includes(skin)) return;
    updateProgress((prev) => ({
      ...prev,
      activeSkin: skin,
    }));
  },
};

export function useV2ExpansionStore<T>(selector: (state: V2ExpansionState) => T): T {
  return useSyncExternalStore(
    v2ExpansionStore.subscribe,
    () => selector(v2ExpansionStore.getState()),
    () => selector(v2ExpansionStore.getState()),
  );
}
