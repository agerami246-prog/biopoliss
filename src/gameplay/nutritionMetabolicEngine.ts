export interface MealSimInput {
  simpleCarbsG: number; // 0 .. 120
  proteinG: number; // 0 .. 70
  fiberG: number; // 0 .. 30
  waterLitersDay: number; // 0.5 .. 4.0
}

export interface GlycemicPoint {
  hour: number; // 0 .. 4
  glucoseMgDl: number;
  insulinIndex: number; // 0 .. 100
}

export interface MealSimResult {
  points: readonly GlycemicPoint[];
  peakGlucose: number;
  troughGlucose: number;
  crashRisk: 'stable' | 'mild_dip' | 'reactive_crash';
  satietyHours: number;
  hydrationStatus: 'dehydrated' | 'borderline' | 'optimal';
  metabolicScore: number; // 0 .. 100
}

export interface MealPreset {
  id: string;
  labelFa: string;
  labelEn: string;
  input: MealSimInput;
  noteFa: string;
  noteEn: string;
}

export interface NutritionHabitItem {
  id: string;
  labelFa: string;
  labelEn: string;
  scienceFa: string;
  scienceEn: string;
}

export const MEAL_PRESETS: readonly MealPreset[] = [
  {
    id: 'balanced_persian',
    labelFa: 'بشقاب متعادل (پروتئین + سالاد فیبردار + برنج کم)',
    labelEn: 'Balanced Plate (Protein + Fiber Salad + Modest Rice)',
    input: { simpleCarbsG: 32, proteinG: 36, fiberG: 14, waterLitersDay: 2.5 },
    noteFa: 'فیبر و پروتئین تخلیه معده را آرام کرده و موج قند خون را یکنواخت نگه می‌دارند.',
    noteEn: 'Fiber and protein slow gastric emptying, keeping glucose smooth and steady.',
  },
  {
    id: 'sugar_soda_spike',
    labelFa: 'شیرینی و نوشابه شیرین (اسپایک قند)',
    labelEn: 'Pastry & Sugary Soda (Glucose Spike)',
    input: { simpleCarbsG: 98, proteinG: 5, fiberG: 1, waterLitersDay: 1.1 },
    noteFa: 'جهش تند قند و انسولین در ۴۵ دقیقه اول و افت انرژی و خواب‌آلودگی پس از ۲ ساعت.',
    noteEn: 'Sharp 45-min glucose/insulin spike followed by a 2-hour reactive energy crash.',
  },
  {
    id: 'high_protein_breakfast',
    labelFa: 'صبحانه تخم‌مرغ، گردو، جو دوسر و سبزی',
    labelEn: 'Egg, Walnut & Oats Breakfast',
    input: { simpleCarbsG: 24, proteinG: 28, fiberG: 12, waterLitersDay: 2.6 },
    noteFa: 'تأمین پایدار سوخت مغز برای تمرکز مطالعه و کار بدون نوسان خلقی.',
    noteEn: 'Steady brain fuel for study and deep focus without mood swings.',
  },
  {
    id: 'heavy_fast_food',
    labelFa: 'فست‌فود سنگین و کم‌آب شبانه',
    labelEn: 'Heavy Low-Fiber Fast Food',
    input: { simpleCarbsG: 78, proteinG: 22, fiberG: 2, waterLitersDay: 1.0 },
    noteFa: 'سدیم بالا و کمبود فیبر و آب باعث تشنگی، نفخ و بار اضافی روی کبد و کلیه می‌شود.',
    noteEn: 'High sodium with low fiber/water strains renal osmolarity and hepatic metabolism.',
  },
];

export const NUTRITION_HABITS: readonly NutritionHabitItem[] = [
  {
    id: 'nut_fiber_first',
    labelFa: 'شروع وعده اصلی با چند لقمه سالاد یا سبزی فیبردار',
    labelEn: 'Start main meals with fiber-rich greens or salad',
    scienceFa: 'شبکه ژلی فیبر در روده باریک جذب ناگهانی گلوکز را تا ۳۰٪ ملایم‌تر می‌کند.',
    scienceEn: 'Viscous intestinal fiber blunts post-meal glucose spikes by up to 30%.',
  },
  {
    id: 'nut_water_morning',
    labelFa: 'نوشیدن ۱ تا ۲ لیوان آب در ساعت اول بیداری',
    labelEn: 'Drink 1–2 glasses of water within the first hour of waking',
    scienceFa: 'جبران کم‌آبی خفیف شبانه باعث بهبود حجم پلاسما و هوشیاری قشر پیش‌پیشانی می‌شود.',
    scienceEn: 'Reversing overnight mild dehydration restores plasma volume and alertness.',
  },
  {
    id: 'nut_walk_after_meal',
    labelFa: '۱۰ دقیقه پیاده‌روی آرام پس از وعده غذایی اصلی',
    labelEn: 'Take a gentle 10-minute walk after a main meal',
    scienceFa: 'انقباض عضلات پا ناقل‌های GLUT4 را بدون نیاز به انسولین اضافی فعال می‌کند.',
    scienceEn: 'Leg muscle contraction activates insulin-independent GLUT4 glucose uptake.',
  },
  {
    id: 'nut_protein_every_meal',
    labelFa: 'گنجاندن یک منبع پروتئین باکیفیت در هر وعده اصلی',
    labelEn: 'Include a quality protein source in every main meal',
    scienceFa: 'آمینواسیدها هورمون‌های سیری (GLP-1 و PYY) را فعال و ریزه‌خواری را مهار می‌کنند.',
    scienceEn: 'Amino acids trigger satiety hormones (GLP-1/PYY) and stabilize appetite.',
  },
];

export function simulateMetabolicMeal(input: MealSimInput): MealSimResult {
  const carbs = Math.max(0, Math.min(120, Number.isFinite(input.simpleCarbsG) ? input.simpleCarbsG : 30));
  const protein = Math.max(0, Math.min(70, Number.isFinite(input.proteinG) ? input.proteinG : 25));
  const fiber = Math.max(0, Math.min(30, Number.isFinite(input.fiberG) ? input.fiberG : 8));
  const water = Math.max(0.5, Math.min(4, Number.isFinite(input.waterLitersDay) ? input.waterLitersDay : 2));

  const baseline = 88;
  // Fiber and protein blunt spike amplitude and broaden the absorption curve
  const damping = 1 + fiber * 0.045 + protein * 0.012;
  const spikeHeight = (carbs * 1.15) / damping;
  const overshootDrop = carbs > 60 && fiber < 5 ? (carbs - 55) * 0.38 : 0;

  const sampleHours = [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4];
  const points: GlycemicPoint[] = sampleHours.map((h) => {
    const rise = Math.exp(-Math.pow((h - 0.85) / (0.65 + fiber * 0.025), 2)) * spikeHeight;
    const dip = Math.exp(-Math.pow((h - 2.4) / 0.75, 2)) * overshootDrop;
    const glucoseMgDl = Math.round(Math.max(66, Math.min(235, baseline + rise - dip)));
    const insulinIndex = Math.round(
      Math.max(10, Math.min(100, 14 + rise * 0.78 + protein * 0.2)),
    );
    return { hour: h, glucoseMgDl, insulinIndex };
  });

  const peakGlucose = Math.max(...points.map((p) => p.glucoseMgDl));
  const troughGlucose = Math.min(...points.slice(3).map((p) => p.glucoseMgDl));

  const crashRisk: MealSimResult['crashRisk'] =
    peakGlucose >= 160 && troughGlucose < 78
      ? 'reactive_crash'
      : peakGlucose >= 145
        ? 'mild_dip'
        : 'stable';

  const satietyHours = Number(
    Math.min(6, Math.max(1.2, 1.4 + protein * 0.055 + fiber * 0.11 - carbs * 0.008)).toFixed(1),
  );

  const hydrationStatus: MealSimResult['hydrationStatus'] =
    water < 1.5 ? 'dehydrated' : water < 2.1 ? 'borderline' : 'optimal';

  const stabilityScore = Math.max(0, 50 - Math.max(0, peakGlucose - 122) * 0.7);
  const satietyScore = Math.min(30, satietyHours * 6.5);
  const hydrationScore = hydrationStatus === 'optimal' ? 20 : hydrationStatus === 'borderline' ? 12 : 4;
  const metabolicScore = Math.round(Math.max(10, Math.min(100, stabilityScore + satietyScore + hydrationScore)));

  return {
    points,
    peakGlucose,
    troughGlucose,
    crashRisk,
    satietyHours,
    hydrationStatus,
    metabolicScore,
  };
}
