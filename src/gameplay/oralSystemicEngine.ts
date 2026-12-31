export interface OralSimInput {
  sugarySipFrequencyDay: number; // 0 .. 8
  brushPerDay: number; // 0 .. 2
  flossDaily: boolean;
  waterRinseAfterMeals: boolean;
}

export interface OralSimResult {
  minEnamelPh: number; // 4.5 .. 7.0 (critical threshold 5.5)
  acidAttackMinutesDay: number;
  enamelReminPct: number; // 20 .. 98
  gumSystemicShieldPct: number; // 25 .. 98
  status: 'protected' | 'demineralizing' | 'high_risk';
}

export interface OralHabitItem {
  id: string;
  labelFa: string;
  labelEn: string;
  scienceFa: string;
  scienceEn: string;
}

export const ORAL_HABITS: readonly OralHabitItem[] = [
  {
    id: 'oral_2x_fluoride',
    labelFa: 'مسواک ۲ دقیقه‌ای (صبح و شب) با خمیردندان فلورایددار و تف‌کردن بدون شستشوی شدید',
    labelEn: '2-min fluoride brushing twice daily (spit, do not heavily rinse away fluoride)',
    scienceFa: 'فلوراید هیدروکسی‌آپاتیت مینا را به فلوراپاتیت مقاوم‌تر در برابر اسید (آستانه pH پایین‌تر) تبدیل می‌کند.',
    scienceEn: 'Fluoride forms acid-resistant fluorapatite, strengthening enamel against bacterial acids.',
  },
  {
    id: 'oral_floss_night',
    labelFa: 'نخ دندان یا مسواک بین‌دندانی شبانه برای پاکسازی شیار لثه',
    labelEn: 'Nightly flossing or interdental brushing along the gumline',
    scienceFa: 'مسواک حدود ۶۰٪ سطوح دندان را تمیز می‌کند؛ پلاک بین‌دندانی منشأ اصلی التهاب لثه و ورود باکتری به خون است.',
    scienceEn: 'Brushing misses ~40% of tooth surfaces; interdental plaque drives gum inflammation.',
  },
  {
    id: 'oral_wait_acid',
    labelFa: 'شستشو با آب ساده پس از خوراکی اسیدی و مکث ۳۰ دقیقه‌ای پیش از مسواک',
    labelEn: 'Rinse with plain water after acidic foods and wait 30 min before brushing',
    scienceFa: 'بلافاصله پس از اسید (نوشابه/مرکبات) مینای دندان موقتاً نرم است؛ آب pH بزاق را سریع به تعادل برمی‌گرداند.',
    scienceEn: 'Acid temporarily softens enamel; plain water buffers pH so brushing does not abrade enamel.',
  },
];

export function simulateOralSystemic(input: OralSimInput): OralSimResult {
  const sips = Math.max(0, Math.min(8, Number.isFinite(input.sugarySipFrequencyDay) ? input.sugarySipFrequencyDay : 2));
  const brush = Math.max(0, Math.min(2, Number.isFinite(input.brushPerDay) ? input.brushPerDay : 2));
  const flossBonus = input.flossDaily ? 18 : 0;
  const rinseBonus = input.waterRinseAfterMeals ? 10 : 0;

  // Stephan curve: each sugary/acidic sipping event drops plaque pH for ~30 min
  const acidAttackMinutesDay = Math.round(sips * (input.waterRinseAfterMeals ? 20 : 34));
  const minEnamelPh = Number(
    Math.max(4.5, Math.min(7.0, 6.9 - sips * 0.28 + (input.waterRinseAfterMeals ? 0.2 : 0))).toFixed(1),
  );

  const enamelReminPct = Math.round(
    Math.max(20, Math.min(98, 46 + brush * 19 + rinseBonus - sips * 6.5)),
  );
  const gumSystemicShieldPct = Math.round(
    Math.max(25, Math.min(98, 38 + brush * 18 + flossBonus + rinseBonus * 0.4 - sips * 3.5)),
  );

  const status: OralSimResult['status'] =
    enamelReminPct >= 75 && gumSystemicShieldPct >= 72
      ? 'protected'
      : enamelReminPct >= 52
        ? 'demineralizing'
        : 'high_risk';

  return {
    minEnamelPh,
    acidAttackMinutesDay,
    enamelReminPct,
    gumSystemicShieldPct,
    status,
  };
}
