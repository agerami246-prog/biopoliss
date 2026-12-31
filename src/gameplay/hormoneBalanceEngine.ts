export interface HormoneSimInput {
  circadianRegularity: number; // 1 .. 10
  sleepQuality: number; // 1 .. 10
  nutrientAdequacy: number; // 1 .. 10 (iodine, protein, healthy fats, micronutrients)
  chronicStressLoad: number; // 1 .. 10
}

export interface HormoneSimResult {
  thyroidPacePct: number; // 35 .. 98
  insulinSensitivityPct: number; // 30 .. 98
  cortisolBalancePct: number; // 20 .. 98
  anabolicRecoveryPct: number; // 25 .. 98
  overallEndocrineScore: number; // 20 .. 100
  axisStatus: 'harmonized' | 'strained' | 'dysregulated';
}

export interface HormoneHabitItem {
  id: string;
  labelFa: string;
  labelEn: string;
  scienceFa: string;
  scienceEn: string;
}

export const HORMONE_HABITS: readonly HormoneHabitItem[] = [
  {
    id: 'horm_morning_rhythm',
    labelFa: 'نظم ساعت بیداری و نور صبح برای تنظیم محور هیپوتالاموس-هیپوفیز',
    labelEn: 'Consistent wake time + morning light to anchor the HPA axis',
    scienceFa: 'ریتم سالم کورتیزول (اوج ملایم صبح و افت شب) حساسیت گیرنده‌های انسولین و تیروئید را بهینه نگه می‌دارد.',
    scienceEn: 'A healthy diurnal cortisol curve optimizes insulin and thyroid receptor sensitivity.',
  },
  {
    id: 'horm_iodine_selenium',
    labelFa: 'تأمین ریزمغذی‌های تیروئید (نمک یددار استاندارد، ماهی/تخم‌مرغ، مغزها)',
    labelEn: 'Support thyroid micronutrients (iodized salt, eggs/fish, nuts)',
    scienceFa: 'ید و سلنیوم برای سنتز هورمون T4 و تبدیل آن به فرم فعال T3 در بافت‌ها ضروری هستند.',
    scienceEn: 'Iodine and selenium are required for T4 synthesis and peripheral conversion to active T3.',
  },
  {
    id: 'horm_resistance_train',
    labelFa: '۲ جلسه تمرین مقاومتی سبک تا متوسط در هفته',
    labelEn: '2 weekly sessions of moderate resistance training',
    scienceFa: 'توده عضلانی فعال بزرگ‌ترین مخزن برداشت گلوکز است و تعادل هورمون‌های رشد و متابولیسم را تقویت می‌کند.',
    scienceEn: 'Active muscle mass acts as the body’s largest glucose sink and boosts anabolic signaling.',
  },
  {
    id: 'horm_stress_buffer',
    labelFa: 'توقف چرخه استرس مزمن با تنفس عمیق و خواب عمیق شبانه',
    labelEn: 'Interrupt chronic stress loops with breathwork and deep sleep',
    scienceFa: 'بالا ماندن مداوم کورتیزول باعث مقاومت به انسولین، افت هورمون رشد شبانه و خستگی مزمن می‌شود.',
    scienceEn: 'Sustained high cortisol drives insulin resistance and suppresses nocturnal growth hormone.',
  },
];

export function simulateHormoneBalance(input: HormoneSimInput): HormoneSimResult {
  const circ = Math.max(1, Math.min(10, Number.isFinite(input.circadianRegularity) ? input.circadianRegularity : 7));
  const sleep = Math.max(1, Math.min(10, Number.isFinite(input.sleepQuality) ? input.sleepQuality : 7));
  const nutr = Math.max(1, Math.min(10, Number.isFinite(input.nutrientAdequacy) ? input.nutrientAdequacy : 7));
  const stress = Math.max(1, Math.min(10, Number.isFinite(input.chronicStressLoad) ? input.chronicStressLoad : 4));

  const thyroidPacePct = Math.round(
    Math.max(35, Math.min(98, 42 + nutr * 4.2 + sleep * 2.2 - stress * 1.4)),
  );
  const insulinSensitivityPct = Math.round(
    Math.max(30, Math.min(98, 36 + sleep * 3.8 + circ * 2.8 + nutr * 1.8 - stress * 2.6)),
  );
  const cortisolBalancePct = Math.round(
    Math.max(20, Math.min(98, 68 + circ * 2.5 + sleep * 2.0 - stress * 6.2)),
  );
  const anabolicRecoveryPct = Math.round(
    Math.max(25, Math.min(98, 28 + sleep * 4.8 + nutr * 2.8 - stress * 2.2)),
  );

  const overallEndocrineScore = Math.round(
    (thyroidPacePct + insulinSensitivityPct + cortisolBalancePct + anabolicRecoveryPct) / 4,
  );

  const axisStatus: HormoneSimResult['axisStatus'] =
    overallEndocrineScore >= 74
      ? 'harmonized'
      : overallEndocrineScore >= 54
        ? 'strained'
        : 'dysregulated';

  return {
    thyroidPacePct,
    insulinSensitivityPct,
    cortisolBalancePct,
    anabolicRecoveryPct,
    overallEndocrineScore,
    axisStatus,
  };
}
