export interface CardioSimInput {
  sodiumGramsDay: number; // 1.0 .. 7.0
  aerobicMinWeek: number; // 0 .. 300
  stressLevel: number; // 1 .. 10
  potassiumGreensServings: number; // 0 .. 6
}

export interface CardioSimResult {
  systolicMmHg: number;
  diastolicMmHg: number;
  restingHrBpm: number;
  arterialElasticityPct: number; // 35 .. 98
  bpCategory: 'optimal' | 'elevated' | 'hypertensive';
  vascularScore: number; // 0 .. 100
}

export interface CardioHabitItem {
  id: string;
  labelFa: string;
  labelEn: string;
  scienceFa: string;
  scienceEn: string;
}

export const CARDIO_HABITS: readonly CardioHabitItem[] = [
  {
    id: 'cardio_salt_taste',
    labelFa: 'حذف نمکدان از سر سفره و جایگزینی با لیمو، سماق و سبزیجات معطر',
    labelEn: 'Skip table salt and season with lemon, sumac, and herbs',
    scienceFa: 'کاهش ۲ گرم سدیم روزانه به‌طور میانگین فشار سیستولیک را ۴ تا ۶ میلی‌متر جیوه پایین می‌آورد.',
    scienceEn: 'Cutting ~2g/day sodium lowers systolic blood pressure by an average of 4–6 mmHg.',
  },
  {
    id: 'cardio_brisk_walk',
    labelFa: '۳۰ دقیقه پیاده‌روی تند در ۵ روز هفته (۱۵۰ دقیقه هوازی)',
    labelEn: '30 min brisk walking 5 days/week (150 min aerobic)',
    scienceFa: 'جریان خون منظم تولید نیتریک اکساید (NO) دیواره عروق را افزایش داده و رگ‌ها را منعطف نگه می‌دارد.',
    scienceEn: 'Shear flow boosts endothelial nitric oxide (NO), relaxing and widening arteries.',
  },
  {
    id: 'cardio_potassium',
    labelFa: 'مصرف روزانه سبزیجات برگ‌سبز، حبوبات یا میوه غنی از پتاسیم',
    labelEn: 'Daily potassium-rich leafy greens, legumes, or fruit',
    scienceFa: 'پتاسیم طبیعی به کلیه‌ها کمک می‌کند سدیم اضافی را دفع کرده و تنش دیواره شریان را کاهش دهد.',
    scienceEn: 'Dietary potassium helps kidneys excrete excess sodium and eases arterial wall tension.',
  },
  {
    id: 'cardio_bp_check',
    labelFa: 'اندازه‌گیری آرام فشار خون پس از ۵ دقیقه نشستن بدون کافئین',
    labelEn: 'Measure BP calmly after 5 minutes seated rest without caffeine',
    scienceFa: 'پایش دقیق خانگی از خطای «پرفشاری روپوش سفید» جلوگیری و سلامت قلب را زودهنگام رصد می‌کند.',
    scienceEn: 'Proper resting home checks avoid white-coat artifacts and catch trends early.',
  },
];

export function simulateCardioWellness(input: CardioSimInput): CardioSimResult {
  const sodium = Math.max(1, Math.min(7, Number.isFinite(input.sodiumGramsDay) ? input.sodiumGramsDay : 2.3));
  const aerobic = Math.max(0, Math.min(300, Number.isFinite(input.aerobicMinWeek) ? input.aerobicMinWeek : 120));
  const stress = Math.max(1, Math.min(10, Number.isFinite(input.stressLevel) ? input.stressLevel : 4));
  const greens = Math.max(0, Math.min(6, Number.isFinite(input.potassiumGreensServings) ? input.potassiumGreensServings : 3));

  const systolicRaw =
    112 + (sodium - 2.0) * 5.2 + (stress - 3) * 2.4 - Math.min(200, aerobic) * 0.055 - greens * 1.4;
  const systolicMmHg = Math.round(Math.max(96, Math.min(176, systolicRaw)));

  const diastolicRaw =
    72 + (sodium - 2.0) * 2.6 + (stress - 3) * 1.4 - Math.min(200, aerobic) * 0.025 - greens * 0.8;
  const diastolicMmHg = Math.round(Math.max(60, Math.min(110, diastolicRaw)));

  const restingHrBpm = Math.round(
    Math.max(52, Math.min(98, 74 - Math.min(240, aerobic) * 0.075 + (stress - 3) * 1.7)),
  );

  const arterialElasticityPct = Math.round(
    Math.max(
      35,
      Math.min(
        98,
        84 + Math.min(200, aerobic) * 0.06 + greens * 1.6 - Math.max(0, sodium - 2.3) * 5.5 - (stress - 3) * 2.5,
      ),
    ),
  );

  const bpCategory: CardioSimResult['bpCategory'] =
    systolicMmHg < 122 && diastolicMmHg < 80
      ? 'optimal'
      : systolicMmHg < 138 && diastolicMmHg < 88
        ? 'elevated'
        : 'hypertensive';

  const vascularScore = Math.round(
    Math.max(
      15,
      Math.min(
        100,
        arterialElasticityPct * 0.6 +
          (bpCategory === 'optimal' ? 35 : bpCategory === 'elevated' ? 22 : 8) +
          Math.min(5, greens),
      ),
    ),
  );

  return {
    systolicMmHg,
    diastolicMmHg,
    restingHrBpm,
    arterialElasticityPct,
    bpCategory,
    vascularScore,
  };
}
