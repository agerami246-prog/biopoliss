// BioPolis v3.2 — Interactive Story Director Pure Types
// TypeScript 7 Strict (no enum; as const + Union Types only, zero circular dependencies)

import type { CutawayAxis, UserRoleProfile, VisualJuicePulseType } from '../v2ExpansionStore';

export const STORY_TRACK_IDS = ['main_24h', 'autism_blue_bubble'] as const;
export type StoryTrackId = (typeof STORY_TRACK_IDS)[number];

export const STORY_EPISODE_IDS = [
  'hook_0_arrival',
  'ep1_sleepless_clock',
  'ep2_golden_flood',
  'ep3_gray_fog',
  'ep4_blood_corridor',
  'ep5_pulse_restored',
] as const;
export type StoryEpisodeId = (typeof STORY_EPISODE_IDS)[number];

export const CALM_STATION_IDS = [
  'calm_1_starry_night',
  'calm_2_tiny_garden',
  'calm_3_air_kites',
  'calm_4_warm_river',
  'calm_5_light_embrace',
] as const;
export type CalmStationId = (typeof CALM_STATION_IDS)[number];

export const STORY_FLAG_KEYS = [
  'ep1_stress_adrenaline',
  'ep1_gradual_dim',
  'ep2_fast_insulin',
  'ep2_fiber_microbiome',
  'ep3_constrict_airway',
  'ep3_cough_cilia',
  'ep4_full_fever',
  'ep4_vaccine_memory',
  'ep5_safe_firstaid',
  'ep5_rush_stimulant',
] as const;
export type StoryFlagKey = (typeof STORY_FLAG_KEYS)[number];

export type StorySpeakerId = 'neutro' | 'spark' | 'reddy' | 'sentinel';
export type StoryAudioLayer = 'pulse' | 'siren_115' | 'pink_noise' | 'water_bubbles' | 'breeze_4_4' | 'piano';
export type NeutroDynamicSlot = 'neutro_opener' | 'neutro_lab_bridge' | 'neutro_debrief';

export interface StoryVisualEffect {
  organTarget: string;
  cutawayAxis: CutawayAxis;
  xrayFocus: boolean;
  pulseType: VisualJuicePulseType;
  bpmTarget: number;
  toneHz: number;
  audioLayer: StoryAudioLayer;
  cameraShake: boolean;
  hasTimerSec?: number;
}

export interface StoryChoiceSpec {
  id: StoryFlagKey;
  labelKey: string;
  outcomeKey: string;
  effect: StoryVisualEffect;
  isSafeChoice: boolean;
}

export interface StoryDialogueLine {
  speaker: StorySpeakerId;
  textKey: string;
  actionHintKey?: string;
}

export interface StoryEpisodeSpec {
  id: StoryEpisodeId;
  index: number; // 0 = hook, 1..5 = main episodes
  titleKey: string;
  taglineKey: string;
  relatedLabId?: string;
  showEmergency115Banner?: boolean;
  showCompressedTimeNote?: boolean;
  initialEffect: StoryVisualEffect;
  lines: readonly StoryDialogueLine[];
  choices: readonly StoryChoiceSpec[]; // empty for hook_0_arrival
  rewardBadgeKey: string;
  rewardPoints: number;
  nextEpisodeId: StoryEpisodeId | null;
}

export interface CalmStationSpec {
  id: CalmStationId;
  index: number; // 1..5
  titleKey: string;
  promptKey: string;
  interactionKind: 'sensory_gentle_tap' | 'guided_breath_4_4';
  organTarget: string;
  audioLayer: StoryAudioLayer;
  toneHz: number;
  stickerKey: string;
  accentHex: string;
}

export interface StoryProgressSlice {
  currentEpisodeId: StoryEpisodeId;
  completedEpisodes: StoryEpisodeId[];
  completedCalmStations: CalmStationId[];
  flags: StoryFlagKey[]; // Ring-bounded max 16
  unlockedBadges: string[];
  storyPoints: number;
  lastPlayedIso: string;
}

export interface NeutroAiInputSnapshot {
  roleProfile: UserRoleProfile;
  autismSensoryLock: boolean;
  storyFlags: readonly StoryFlagKey[];
  completedLabIds: readonly string[];
  lifeBalanceScore: number; // 0..100
}

export interface NeutroResolvedLine {
  i18nKey: string;
  priorityMatched: 1 | 2 | 3 | 4;
}
