/**
 * Phase 111: Autism Sensory-Safe Calm World Engine
 * Hard Sensory Lock: zero countdown timers, zero Code Red alarms, soft gentle cadence.
 */

export type CalmActivityId = 'calm_breathing' | 'gentle_heartbeat' | 'rbc_river';

export interface CalmActivitySpec {
  id: CalmActivityId;
  titleFa: string;
  titleEn: string;
  cueFa: string;
  cueEn: string;
  anatomyId: string;
  systemId: 'respiratory' | 'circulatory';
  scale: 'macro' | 'meso' | 'micro';
  softToneHz: number;
}

export const CALM_ACTIVITIES: readonly CalmActivitySpec[] = [
  {
    id: 'calm_breathing',
    titleFa: 'تنفس آرام با ریه سه‌بعدی',
    titleEn: 'Calm 3D Lung Breathing',
    cueFa: 'دم آرام (۴ ثانیه) ← مکث نرم ← بازدم آرام (۴ ثانیه)',
    cueEn: 'Soft inhale (4s) -> Gentle hold -> Slow exhale (4s)',
    anatomyId: 'lungs',
    systemId: 'respiratory',
    scale: 'macro',
    softToneHz: 261.63, // Gentle C4 sine
  },
  {
    id: 'gentle_heartbeat',
    titleFa: 'ریتم آرام ضربان قلب',
    titleEn: 'Gentle Heartbeat Rhythm',
    cueFa: 'با هر لمس نرم، یک تپش آرام و منظم بساز — بدون عجله',
    cueEn: 'Tap softly to create a steady, peaceful heartbeat — no rush',
    anatomyId: 'heart',
    systemId: 'circulatory',
    scale: 'meso',
    softToneHz: 220.0, // Soft A3 sine
  },
  {
    id: 'rbc_river',
    titleFa: 'رودخانه آرام گلبول‌های قرمز',
    titleEn: 'Peaceful Red Blood Cell River',
    cueFa: 'حرکت آهسته و روان گلبول‌های اکسیژن‌دار را در رگ تماشا کن',
    cueEn: 'Watch oxygen-carrying cells glide smoothly along the vessel',
    anatomyId: 'red_blood_cells',
    systemId: 'circulatory',
    scale: 'micro',
    softToneHz: 293.66, // Soft D4 sine
  },
];

export interface ParentCalmSummary {
  totalSessions: number;
  totalBreathCycles: number;
  sensoryLockStatus: 'active';
  recommendationFa: string;
  recommendationEn: string;
}

export function buildParentCalmSummary(
  sessions: number,
  breathCycles: number,
): ParentCalmSummary {
  const highEngagement = breathCycles >= 6;
  return {
    totalSessions: sessions,
    totalBreathCycles: breathCycles,
    sensoryLockStatus: 'active',
    recommendationFa: highEngagement
      ? 'الگوی تنفس آرام بسیار پایدار است؛ می‌توانید فعالیت «رودخانه گلبول قرمز» را نیز بدون فشار زمانی امتحان کنید.'
      : 'شروع عالی! روزانه ۳ تا ۵ چرخه تنفس آرام با ریه سه‌بعدی به تنظیم حسی و کاهش تنش کمک می‌کند.',
    recommendationEn: highEngagement
      ? 'Great steady breathing rhythm! Try exploring the Peaceful RBC River activity at your child’s own pace.'
      : 'Wonderful start! 3–5 gentle breathing cycles with the 3D lungs support calm sensory regulation.',
  };
}
