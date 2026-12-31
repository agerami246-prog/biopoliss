import type { PersistedV2Progress } from './v2ExpansionStore';

/**
 * Phase 118: Adaptive Balance & Motivation Director
 * Dynamically calibrates challenge difficulty, bonus multipliers, and coaching nudges
 * while strictly respecting the Autism Sensory-Safe Lock.
 */

export type DifficultyTier = 'gentle' | 'balanced' | 'master';

export interface AdaptiveBalanceSnapshot {
  tier: DifficultyTier;
  tierLabelFa: string;
  tierLabelEn: string;
  bossHpMultiplier: number;
  emsTimeBonusSec: number;
  xpBoostMultiplier: number;
  coachingTipFa: string;
  coachingTipEn: string;
}

export function computeAdaptiveBalance(
  progress: PersistedV2Progress,
  autismSensoryLock: boolean,
): AdaptiveBalanceSnapshot {
  if (autismSensoryLock) {
    return {
      tier: 'gentle',
      tierLabelFa: 'آرامش حسی (بدون فشار)',
      tierLabelEn: 'Sensory-Safe Gentle',
      bossHpMultiplier: 0.75,
      emsTimeBonusSec: 999,
      xpBoostMultiplier: 1.0,
      coachingTipFa: 'قفل حسی-آرام فعال است؛ با آرامش و بدون عجله بدن انسان را کاوش کن.',
      coachingTipEn: 'Sensory-Safe Lock is active—explore the human body at your own calm pace.',
    };
  }

  const masteryScore =
    progress.spotlightsVisited.length * 10 +
    progress.konkoorBestScore * 0.4 +
    progress.completedStoryActs.length * 40 +
    progress.dailyStreak * 20;

  if (masteryScore >= 320) {
    return {
      tier: 'master',
      tierLabelFa: 'حرفه‌ای / تکاور ارشد',
      tierLabelEn: 'Master / Senior Specialist',
      bossHpMultiplier: 1.18,
      emsTimeBonusSec: 0,
      xpBoostMultiplier: 1.35,
      coachingTipFa: 'عملکردت عالی است! چالش‌های ترکیبی کنکور و پل علمی طب سنتی-مدرن برای امتیاز ×1.35 باز هستند.',
      coachingTipEn: 'Outstanding mastery! Cross-topic League & Traditional-Modern Bridge award 1.35× XP.',
    };
  }

  if (masteryScore >= 120) {
    return {
      tier: 'balanced',
      tierLabelFa: 'متعادل و پویا',
      tierLabelEn: 'Balanced Dynamic',
      bossHpMultiplier: 1.0,
      emsTimeBonusSec: 10,
      xpBoostMultiplier: 1.15,
      coachingTipFa: 'ریتم بسیار خوبی داری! با برش مقطعی سه‌بعدی و یک پرده داستان، استریک روزانه‌ات را تقویت کن.',
      coachingTipEn: 'Great momentum! Try a 3D cutaway slice and a story act to supercharge your daily streak.',
    };
  }

  return {
    tier: 'gentle',
    tierLabelFa: 'شروع پرانرژی',
    tierLabelEn: 'Energizing Kickstart',
    bossHpMultiplier: 0.85,
    emsTimeBonusSec: 20,
    xpBoostMultiplier: 1.25,
    coachingTipFa: 'شروع عالی! از «۲۸ نمای کانونی» یا «یک روز در زیست‌شهر» شروع کن تا بدن زنده را در عمل ببینی.',
    coachingTipEn: 'Great start! Jump into 28 Anatomy Spotlights or "A Day in BioPolis" to see the body live.',
  };
}
