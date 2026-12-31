export interface SensorySimInput {
  screenHoursDay: number; // 1 .. 14
  screenDistanceCm: number; // 20 .. 80
  headphoneDb: number; // 60 .. 105
  audioHoursDay: number; // 0.5 .. 8
}

export interface SensorySimResult {
  ciliaryFatiguePct: number; // 10 .. 98
  dryEyeRisk: 'low' | 'moderate' | 'high';
  safeAudioMinutes: number; // NIOSH 85dB = 480 min, halves every +3dB
  cochlearSafetyPct: number; // 10 .. 100
  hearingRisk: 'safe' | 'caution' | 'hazard';
}

export interface SensoryHabitItem {
  id: string;
  labelFa: string;
  labelEn: string;
  scienceFa: string;
  scienceEn: string;
}

export const SENSORY_HABITS: readonly SensoryHabitItem[] = [
  {
    id: 'sens_20_20_20',
    labelFa: 'قانون ۲۰-۲۰-۲۰ (هر ۲۰ دقیقه، ۲۰ ثانیه نگاه به فاصله ۶ متری)',
    labelEn: '20-20-20 Rule (every 20 min, look 20 ft / 6 m away for 20 sec)',
    scienceFa: 'عضله مژگانی عدسی چشم در نگاه نزدیک منقبض می‌ماند؛ نگاه به دوردست آن را رها و از خستگی چشم جلوگیری می‌کند.',
    scienceEn: 'Near focus keeps ciliary muscles contracted; distant gazing relaxes the lens and eases digital eye strain.',
  },
  {
    id: 'sens_60_60',
    labelFa: 'قانون ۶۰/۶۰ هدفون (حداکثر ۶۰٪ صدا برای ۶۰ دقیقه و سپس استراحت گوش)',
    labelEn: '60/60 Headphone Rule (max 60% volume for 60 min, then ear rest)',
    scienceFa: 'سلول‌های مویی حلزون گوش (Cochlea) پس از آسیب صوتی دیگر بازسازی نمی‌شوند؛ کنترل دسی‌بل کلید حفظ شنوایی است.',
    scienceEn: 'Cochlear hair cells do not regenerate once damaged; keeping decibels safe preserves lifelong hearing.',
  },
  {
    id: 'sens_blink_conscious',
    labelFa: 'پلک‌زدن آگاهانه و نگه داشتن صفحه کمی پایین‌تر از خط افق چشم',
    labelEn: 'Blink consciously and place screens slightly below eye horizon',
    scienceFa: 'هنگام خیره شدن به صفحه، نرخ پلک‌زدن تا ۶۰٪ افت می‌کند و لایه اشکی قرنیه سریع تبخیر می‌شود.',
    scienceEn: 'Screen staring cuts blink rate by up to 60%, accelerating corneal tear-film evaporation.',
  },
  {
    id: 'sens_ambient_light',
    labelFa: 'تنظیم روشنایی صفحه هم‌سطح نور محیط (بدون خیرگی در اتاق تاریک)',
    labelEn: 'Match screen brightness to ambient room lighting',
    scienceFa: 'تضاد شدید صفحه روشن در اتاق تاریک باعث انقباض مداوم مردمک و سردرد چشمی می‌شود.',
    scienceEn: 'High contrast between a bright screen and a dark room drives pupil strain and visual headaches.',
  },
];

/**
 * Pure vision ergonomics + NIOSH/WHO cochlear safe exposure calculation.
 */
export function simulateSensoryHealth(input: SensorySimInput): SensorySimResult {
  const screenH = Math.max(1, Math.min(14, Number.isFinite(input.screenHoursDay) ? input.screenHoursDay : 6));
  const distCm = Math.max(20, Math.min(80, Number.isFinite(input.screenDistanceCm) ? input.screenDistanceCm : 45));
  const db = Math.max(60, Math.min(105, Number.isFinite(input.headphoneDb) ? input.headphoneDb : 75));
  const audioH = Math.max(0.5, Math.min(8, Number.isFinite(input.audioHoursDay) ? input.audioHoursDay : 2));

  const proximityPenalty = Math.max(0, (55 - distCm) * 1.15);
  const ciliaryFatiguePct = Math.round(
    Math.max(10, Math.min(98, screenH * 5.6 + proximityPenalty)),
  );

  const dryEyeRisk: SensorySimResult['dryEyeRisk'] =
    ciliaryFatiguePct < 42 ? 'low' : ciliaryFatiguePct < 70 ? 'moderate' : 'high';

  // NIOSH rule: 85 dB => 480 min (8h), halves every +3 dB
  const safeAudioMinutes =
    db <= 76
      ? 1440
      : Math.max(2, Math.round(480 / Math.pow(2, (db - 85) / 3)));

  const exposureMin = audioH * 60;
  const doseRatio = exposureMin / Math.max(1, safeAudioMinutes);

  const cochlearSafetyPct = Math.round(
    Math.max(10, Math.min(100, 100 - Math.max(0, doseRatio - 0.25) * 65)),
  );

  const hearingRisk: SensorySimResult['hearingRisk'] =
    doseRatio <= 0.5 ? 'safe' : doseRatio <= 1.0 ? 'caution' : 'hazard';

  return {
    ciliaryFatiguePct,
    dryEyeRisk,
    safeAudioMinutes,
    cochlearSafetyPct,
    hearingRisk,
  };
}
