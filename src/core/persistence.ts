import {
  type SkillLevels,
  clampSkillLevel,
  createDefaultSkillLevels,
} from '../gameplay/skillTree';
import {
  type TraineeProfile,
  createDefaultTraineeProfile,
  sanitizeTraineeProfile,
} from '../gameplay/traineeProfile';

export interface PersistedBioState {
  language?: 'fa' | 'en';
  sex?: 'male' | 'female';
  experienceMode?: 'explore' | 'lab';
  quality?: 'low' | 'medium' | 'high';
  soundEnabled?: boolean;
  soundVolume?: number;
  audioHeartbeat?: boolean;
  audioBreathing?: boolean;
  audioEcgBeep?: boolean;
  completedScenarios?: string[];
  hasCompletedOnboarding?: boolean;
  fpsCap?: 60 | 30;
  autoOptimizeMobile?: boolean;
  showPerformanceStats?: boolean;
  bioPoints?: number;
  skillLevels?: SkillLevels;
  traineeProfile?: TraineeProfile;
  isGuideCompanionEnabled?: boolean;
}

const STORAGE_KEY = 'biopolis_save_v1';
const LEGACY_LANG_KEY = 'biopolis_lang';
const LEGACY_AUDIO_KEY = 'biopolis_audio_v1';

function clampVolume(value: number): number {
  return Math.round(Math.min(1, Math.max(0, value)) * 100) / 100;
}

function sanitizePersistedState(raw: unknown): PersistedBioState {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }

  const record = raw as Record<string, unknown>;
  const clean: PersistedBioState = {};

  if (record.language === 'fa' || record.language === 'en') {
    clean.language = record.language;
  }

  if (record.sex === 'male' || record.sex === 'female') {
    clean.sex = record.sex;
  }

  if (record.experienceMode === 'explore' || record.experienceMode === 'lab') {
    clean.experienceMode = record.experienceMode;
  }

  if (
    record.quality === 'low' ||
    record.quality === 'medium' ||
    record.quality === 'high'
  ) {
    clean.quality = record.quality;
  }

  if (typeof record.soundEnabled === 'boolean') {
    clean.soundEnabled = record.soundEnabled;
  }

  if (
    typeof record.soundVolume === 'number' &&
    Number.isFinite(record.soundVolume)
  ) {
    clean.soundVolume = clampVolume(record.soundVolume);
  }

  if (typeof record.audioHeartbeat === 'boolean') {
    clean.audioHeartbeat = record.audioHeartbeat;
  }

  if (typeof record.audioBreathing === 'boolean') {
    clean.audioBreathing = record.audioBreathing;
  }

  if (typeof record.audioEcgBeep === 'boolean') {
    clean.audioEcgBeep = record.audioEcgBeep;
  }

  if (Array.isArray(record.completedScenarios)) {
    const uniqueScenarios: string[] = [];
    for (const item of record.completedScenarios) {
      if (
        typeof item === 'string' &&
        item.trim().length > 0 &&
        !uniqueScenarios.includes(item)
      ) {
        uniqueScenarios.push(item);
      }
    }
    clean.completedScenarios = uniqueScenarios;
  }

  if (typeof record.hasCompletedOnboarding === 'boolean') {
    clean.hasCompletedOnboarding = record.hasCompletedOnboarding;
  }

  if (record.fpsCap === 60 || record.fpsCap === 30) {
    clean.fpsCap = record.fpsCap;
  }

  if (typeof record.autoOptimizeMobile === 'boolean') {
    clean.autoOptimizeMobile = record.autoOptimizeMobile;
  }

  if (typeof record.showPerformanceStats === 'boolean') {
    clean.showPerformanceStats = record.showPerformanceStats;
  }

  if (typeof record.isGuideCompanionEnabled === 'boolean') {
    clean.isGuideCompanionEnabled = record.isGuideCompanionEnabled;
  }

  if (
    typeof record.bioPoints === 'number' &&
    Number.isFinite(record.bioPoints)
  ) {
    clean.bioPoints = Math.max(0, Math.round(record.bioPoints));
  }

  if (
    record.skillLevels &&
    typeof record.skillLevels === 'object' &&
    !Array.isArray(record.skillLevels)
  ) {
    const rawSkills = record.skillLevels as Record<string, unknown>;
    clean.skillLevels = {
      oxygen_speed: clampSkillLevel(rawSkills.oxygen_speed),
      antibody_power: clampSkillLevel(rawSkills.antibody_power),
      lung_capacity: clampSkillLevel(rawSkills.lung_capacity),
    };
  }

  if (
    record.traineeProfile &&
    typeof record.traineeProfile === 'object' &&
    !Array.isArray(record.traineeProfile)
  ) {
    clean.traineeProfile = sanitizeTraineeProfile(record.traineeProfile);
  }

  return clean;
}

function getSafeStorage(): Storage | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Restricted WebView or privacy mode
  }
  return null;
}

function loadLegacyFallback(storage: Storage): PersistedBioState {
  const fallback: PersistedBioState = {};

  try {
    const legacyLang = storage.getItem(LEGACY_LANG_KEY);
    if (legacyLang === 'fa' || legacyLang === 'en') {
      fallback.language = legacyLang;
    }
  } catch {
    // Ignore legacy read failure
  }

  try {
    const legacyAudioRaw = storage.getItem(LEGACY_AUDIO_KEY);
    if (legacyAudioRaw) {
      const parsedAudio = sanitizePersistedState(JSON.parse(legacyAudioRaw));
      if (parsedAudio.soundEnabled !== undefined) {
        fallback.soundEnabled = parsedAudio.soundEnabled;
      }
      if (parsedAudio.soundVolume !== undefined) {
        fallback.soundVolume = parsedAudio.soundVolume;
      }
      if (parsedAudio.audioHeartbeat !== undefined) {
        fallback.audioHeartbeat = parsedAudio.audioHeartbeat;
      }
      if (parsedAudio.audioBreathing !== undefined) {
        fallback.audioBreathing = parsedAudio.audioBreathing;
      }
      if (parsedAudio.audioEcgBeep !== undefined) {
        fallback.audioEcgBeep = parsedAudio.audioEcgBeep;
      }
    }
  } catch {
    // Ignore legacy audio parse failure
  }

  return fallback;
}

export function loadPersistedState(): PersistedBioState {
  try {
    const storage = getSafeStorage();
    if (!storage) {
      return {};
    }

    const raw = storage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      return sanitizePersistedState(parsed);
    }

    return loadLegacyFallback(storage);
  } catch {
    // Ignore storage or JSON parse errors in restricted environments
    return {};
  }
}

export function savePersistedState(patch: Partial<PersistedBioState>): void {
  try {
    const storage = getSafeStorage();
    if (!storage) {
      return;
    }

    const current = loadPersistedState();
    const sanitizedPatch = sanitizePersistedState(patch);
    const merged: PersistedBioState = {
      ...current,
      ...sanitizedPatch,
    };

    storage.setItem(STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // Ignore quota or storage write errors in restricted environments
  }
}

export function clearPersistedProgress(): void {
  try {
    const storage = getSafeStorage();
    if (!storage) {
      return;
    }

    const current = loadPersistedState();
    const preserved: PersistedBioState = {
      ...current,
      completedScenarios: [],
      hasCompletedOnboarding: false,
      bioPoints: 0,
      skillLevels: createDefaultSkillLevels(),
      traineeProfile: createDefaultTraineeProfile(),
    };

    storage.setItem(STORAGE_KEY, JSON.stringify(preserved));
  } catch {
    // Ignore storage write errors in restricted environments
  }
}
