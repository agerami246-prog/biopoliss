export interface LongevitySimInput {
  zone2CardioMinWeek: number; // 0 .. 240
  strengthSessionsWeek: number; // 0 .. 5
  overnightFastHours: number; // 10 .. 16
  sleepAndCalmScore: number; // 1 .. 10
}

export interface LongevitySimResult {
  mitochondrialAtpPct: number; // 30 .. 98
  autophagyCleanupPct: number; // 20 .. 98
  telomereShieldPct: number; // 30 .. 98
  healthspanIndex: number; // 25 .. 100
  tier: 'recharging' | 'resilient' | 'thriving';
}

export interface LongevityHabitItem {
  id: string;
  labelFa: string;
  labelEn: string;
  scienceFa: string;
  scienceEn: string;
}

export const LONGEVITY_HABITS: readonly LongevityHabitItem[] = [
  {
    id: 'long_zone2',
    labelFa: 'تمرین هوازی منطقه ۲ (شدتی که بتوان حین آن جمله کامل گفت — ۱۵۰ دقیقه/هفته)',
    labelEn: 'Zone-2 aerobic base (conversational pace — ~150 min/week)',
    scienceFa: 'تمرین منطقه ۲ قوی‌ترین محرک بیوژنز میتوکندری (ساخت نیروگاه‌های جدید ATP در سلول) است.',
    scienceEn: 'Zone-2 training is the strongest stimulus for mitochondrial biogenesis and fat oxidation.',
  },
  {
    id: 'long_muscle_reserve',
    labelFa: 'حفظ توده عضلانی و قدرت پنجه با ۲ تا ۳ جلسه تمرین مقاومتی در هفته',
    labelEn: 'Preserve lean muscle & grip strength with 2–3 resistance sessions/week',
    scienceFa: 'توده عضلانی و VO₂max دو پیش‌بینی‌کننده علمی برتر برای طول عمر سالم و استقلال حرکتی هستند.',
    scienceEn: 'Muscle mass and VO2max are among the strongest clinical predictors of lifelong healthspan.',
  },
  {
    id: 'long_digestive_rest',
    labelFa: 'فاصله ۱۲ تا ۱۴ ساعته بین شام سبک و صبحانه (استراحت متابولیک شبانه)',
    labelEn: '12–14 hour overnight metabolic rest between light dinner and breakfast',
    scienceFa: 'استراحت گوارشی شبانه مسیرهای پاکسازی سلولی (اتوفاژی) و حساسیت انسولین صبحگاهی را تقویت می‌کند.',
    scienceEn: 'Overnight digestive rest supports cellular autophagy housekeeping and morning insulin sensitivity.',
  },
  {
    id: 'long_social_purpose',
    labelFa: 'ارتباط انسانی گرم، یادگیری مهارت جدید و خواب عمیق منظم',
    labelEn: 'Meaningful social connection, lifelong learning & deep sleep',
    scienceFa: 'کاهش التهاب مزمن (Inflammaging) و حفظ انعطاف‌پذیری سیناپسی مغز ستون طلایی سالمندی پرانرژی است.',
    scienceEn: 'Lowering chronic inflammaging and keeping synapses active protects lifelong cognitive vitality.',
  },
];

export function simulateCellularLongevity(input: LongevitySimInput): LongevitySimResult {
  const z2 = Math.max(0, Math.min(240, Number.isFinite(input.zone2CardioMinWeek) ? input.zone2CardioMinWeek : 120));
  const str = Math.max(0, Math.min(5, Number.isFinite(input.strengthSessionsWeek) ? input.strengthSessionsWeek : 2));
  const fastH = Math.max(10, Math.min(16, Number.isFinite(input.overnightFastHours) ? input.overnightFastHours : 12));
  const calm = Math.max(1, Math.min(10, Number.isFinite(input.sleepAndCalmScore) ? input.sleepAndCalmScore : 7));

  const mitochondrialAtpPct = Math.round(
    Math.max(30, Math.min(98, 36 + Math.min(180, z2) * 0.24 + str * 4.2 + calm * 1.4)),
  );
  const autophagyCleanupPct = Math.round(
    Math.max(20, Math.min(98, 22 + (fastH - 10) * 8.5 + calm * 2.8 + Math.min(120, z2) * 0.08)),
  );
  const telomereShieldPct = Math.round(
    Math.max(30, Math.min(98, 32 + calm * 4.4 + str * 3.8 + Math.min(150, z2) * 0.12)),
  );

  const healthspanIndex = Math.round(
    (mitochondrialAtpPct + autophagyCleanupPct + telomereShieldPct) / 3,
  );

  const tier: LongevitySimResult['tier'] =
    healthspanIndex >= 78 ? 'thriving' : healthspanIndex >= 56 ? 'resilient' : 'recharging';

  return {
    mitochondrialAtpPct,
    autophagyCleanupPct,
    telomereShieldPct,
    healthspanIndex,
    tier,
  };
}
