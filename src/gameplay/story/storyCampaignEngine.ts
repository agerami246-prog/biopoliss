// BioPolis v3.2 — Headless Interactive Story Director & Neutro Offline AI Resolver
// Pure TypeScript (ZERO React or Three.js imports) — Vitest-ready.

import {
  CALM_STATION_IDS,
  STORY_EPISODE_IDS,
  STORY_FLAG_KEYS,
  type CalmStationId,
  type NeutroAiInputSnapshot,
  type NeutroDynamicSlot,
  type NeutroResolvedLine,
  type StoryEpisodeId,
  type StoryFlagKey,
  type StoryProgressSlice,
  type StoryVisualEffect,
} from './storyTypes';

export const MAX_STORY_FLAGS = 16;

export function createDefaultStoryProgress(): StoryProgressSlice {
  return {
    currentEpisodeId: 'hook_0_arrival',
    completedEpisodes: [],
    completedCalmStations: [],
    flags: [],
    unlockedBadges: [],
    storyPoints: 0,
    lastPlayedIso: '',
  };
}

function clampFinite(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.max(min, Math.min(max, Math.round(value)));
}

export function sanitizeStoryProgress(raw: unknown): StoryProgressSlice {
  const base = createDefaultStoryProgress();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Partial<StoryProgressSlice>;

  const validEpisodeSet = new Set<string>(STORY_EPISODE_IDS);
  const validCalmSet = new Set<string>(CALM_STATION_IDS);
  const validFlagSet = new Set<string>(STORY_FLAG_KEYS);

  const currentEpisodeId: StoryEpisodeId =
    typeof obj.currentEpisodeId === 'string' && validEpisodeSet.has(obj.currentEpisodeId)
      ? (obj.currentEpisodeId as StoryEpisodeId)
      : 'hook_0_arrival';

  const completedEpisodes = Array.isArray(obj.completedEpisodes)
    ? Array.from(
        new Set(
          obj.completedEpisodes.filter(
            (e): e is StoryEpisodeId => typeof e === 'string' && validEpisodeSet.has(e),
          ),
        ),
      )
    : [];

  const completedCalmStations = Array.isArray(obj.completedCalmStations)
    ? Array.from(
        new Set(
          obj.completedCalmStations.filter(
            (c): c is CalmStationId => typeof c === 'string' && validCalmSet.has(c),
          ),
        ),
      )
    : [];

  const flags = Array.isArray(obj.flags)
    ? Array.from(
        new Set(
          obj.flags.filter(
            (f): f is StoryFlagKey => typeof f === 'string' && validFlagSet.has(f),
          ),
        ),
      ).slice(-MAX_STORY_FLAGS)
    : [];

  const unlockedBadges = Array.isArray(obj.unlockedBadges)
    ? Array.from(
        new Set(obj.unlockedBadges.filter((b): b is string => typeof b === 'string' && b.length > 0)),
      ).slice(-24)
    : [];

  return {
    currentEpisodeId,
    completedEpisodes,
    completedCalmStations,
    flags,
    unlockedBadges,
    storyPoints: clampFinite(obj.storyPoints, 0, 0, 999999),
    lastPlayedIso: typeof obj.lastPlayedIso === 'string' ? obj.lastPlayedIso.slice(0, 32) : '',
  };
}

export function appendStoryFlagRing(
  existing: readonly StoryFlagKey[],
  nextFlag: StoryFlagKey,
): StoryFlagKey[] {
  const deduped = existing.filter((f) => f !== nextFlag);
  deduped.push(nextFlag);
  return deduped.slice(-MAX_STORY_FLAGS);
}

/**
 * Hard Engine-Level Autism Sensory Lock Filter:
 * Strips shock pulses, camera shake, siren_115 audio, and countdown timers at the engine core.
 */
export function sanitizeEffectForSensoryLock(
  effect: StoryVisualEffect,
  autismSensoryLock: boolean,
): StoryVisualEffect {
  if (!autismSensoryLock) return effect;
  return {
    ...effect,
    pulseType: effect.pulseType === 'shock' ? 'heal' : effect.pulseType,
    audioLayer: effect.audioLayer === 'siren_115' ? 'pink_noise' : effect.audioLayer,
    bpmTarget: Math.min(effect.bpmTarget, 64),
    cameraShake: false,
    hasTimerSec: undefined,
  };
}

/**
 * Neutro Offline AI Dialogue Resolver — Deterministic 4-Tier Priority Tree:
 * 1. Autism Sensory Lock override (calm-only keys)
 * 2. Causal carryover from prior episode storyFlags
 * 3. Wellness lab recall (completedLabIds)
 * 4. Role & LifeBalance adaptation
 */
export function resolveNeutroDialogue(
  slot: NeutroDynamicSlot,
  episodeId: StoryEpisodeId,
  snapshot: NeutroAiInputSnapshot,
): NeutroResolvedLine {
  // Priority 1: Absolute Autism Calm Override
  if (snapshot.roleProfile === 'autism_calm' || snapshot.autismSensoryLock) {
    return {
      i18nKey: 'storyNeutroCalmGuide',
      priorityMatched: 1,
    };
  }

  // Priority 2: Causal Carryover from Prior Episode Choices
  if (slot === 'neutro_opener') {
    if (episodeId === 'ep2_golden_flood' && snapshot.storyFlags.includes('ep1_stress_adrenaline')) {
      return { i18nKey: 'storyNeutroEp2CarryAdrenaline', priorityMatched: 2 };
    }
    if (episodeId === 'ep3_gray_fog' && snapshot.storyFlags.includes('ep2_fast_insulin')) {
      return { i18nKey: 'storyNeutroEp3CarryLowEnergy', priorityMatched: 2 };
    }
    if (episodeId === 'ep4_blood_corridor' && snapshot.storyFlags.includes('ep3_constrict_airway')) {
      return { i18nKey: 'storyNeutroEp4CarryHeartLoad', priorityMatched: 2 };
    }
    if (episodeId === 'ep5_pulse_restored' && snapshot.storyFlags.includes('ep4_full_fever')) {
      return { i18nKey: 'storyNeutroEp5CarryDehydration', priorityMatched: 2 };
    }
  }

  // Priority 3: Wellness Lab Memory Recall
  if (slot === 'neutro_lab_bridge') {
    const labMap: Partial<Record<StoryEpisodeId, { labId: string; key: string }>> = {
      ep1_sleepless_clock: { labId: 'circadianLab', key: 'storyNeutroLabRecallSleep' },
      ep2_golden_flood: { labId: 'microbiomeLab', key: 'storyNeutroLabRecallGut' },
      ep3_gray_fog: { labId: 'breathStressLab', key: 'storyNeutroLabRecallBreath' },
      ep4_blood_corridor: { labId: 'vaccineImmunityLab', key: 'storyNeutroLabRecallVaccine' },
      ep5_pulse_restored: { labId: 'cardioWellness', key: 'storyNeutroLabRecallHeart' },
    };
    const match = labMap[episodeId];
    if (match && snapshot.completedLabIds.includes(match.labId)) {
      return { i18nKey: match.key, priorityMatched: 3 };
    }
  }

  // Priority 4: Role & LifeBalance Adaptation
  if (snapshot.roleProfile === 'clinical_115' && (episodeId === 'ep4_blood_corridor' || episodeId === 'ep5_pulse_restored')) {
    return { i18nKey: 'storyNeutroDebriefClinical', priorityMatched: 4 };
  }
  if (snapshot.roleProfile === 'konkoor_teacher') {
    return { i18nKey: 'storyNeutroDebriefKonkoor', priorityMatched: 4 };
  }
  if (snapshot.lifeBalanceScore >= 80) {
    return { i18nKey: 'storyNeutroToneHighBalance', priorityMatched: 4 };
  }
  return { i18nKey: 'storyNeutroToneSupportive', priorityMatched: 4 };
}
