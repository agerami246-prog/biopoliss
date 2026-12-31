export interface SkinUvSimInput {
  uvIndex: number; // 1 .. 12
  spf: number; // 0, 15, 30, 50
  exposureMin: number; // 5 .. 180
  barrierHydration: number; // 1 .. 10
}

export interface SkinUvSimResult {
  uvbBlockedPct: number; // 0 .. 98
  erythemaRiskPct: number; // 5 .. 100
  dnaRepairLoad: 'low' | 'moderate' | 'high';
  vitaminDWindowMin: number;
  barrierIntegrityPct: number; // 30 .. 98
}

export interface WoundHealingStage {
  id: string;
  stageNum: 1 | 2 | 3 | 4;
  windowFa: string;
  windowEn: string;
  titleFa: string;
  titleEn: string;
  cellsFa: string;
  cellsEn: string;
  descFa: string;
  descEn: string;
  colorHex: string;
}

export interface SkinHabitItem {
  id: string;
  labelFa: string;
  labelEn: string;
  scienceFa: string;
  scienceEn: string;
}

export const WOUND_HEALING_STAGES: readonly WoundHealingStage[] = [
  {
    id: 'hemostasis',
    stageNum: 1,
    windowFa: 'ثانیه‌ها تا دقایق اول',
    windowEn: 'Seconds to Minutes',
    titleFa: '۱. هموستاز (لخته‌سازی و مهار خونریزی)',
    titleEn: '1. Hemostasis (Clot & Vessel Seal)',
    cellsFa: 'پلاکت‌ها + شبکه فیبرین',
    cellsEn: 'Platelets + Fibrin Mesh',
    descFa: 'عروق آسیب‌دیده منقبض شده و پلاکت‌ها همراه فیبرین، سد موقت زخم را می‌بندند.',
    descEn: 'Damaged vessels constrict while platelets and fibrin weave a temporary seal.',
    colorHex: '#f43f5e',
  },
  {
    id: 'inflammation',
    stageNum: 2,
    windowFa: 'روز ۱ تا ۴',
    windowEn: 'Days 1–4',
    titleFa: '۲. التهاب پاک‌ساز (پاکسازی میکروب‌ها)',
    titleEn: '2. Inflammatory Cleanup',
    cellsFa: 'نوتروفیل‌ها و ماکروفاژها',
    cellsEn: 'Neutrophils & Macrophages',
    descFa: 'گلبول‌های سفید باکتری‌ها و بافت‌های مرده را می‌بلعند و پیام بازسازی می‌فرستند.',
    descEn: 'White blood cells clear debris/bacteria and signal tissue rebuilding.',
    colorHex: '#f59e0b',
  },
  {
    id: 'proliferation',
    stageNum: 3,
    windowFa: 'روز ۴ تا ۲۱',
    windowEn: 'Days 4–21',
    titleFa: '۳. تکثیر و رگ‌زایی (ساخت بافت جدید)',
    titleEn: '3. Proliferation & Angiogenesis',
    cellsFa: 'فیبروبلاست‌ها + مویرگ‌های نو',
    cellsEn: 'Fibroblasts + New Capillaries',
    descFa: 'فیبروبلاست‌ها کلاژن می‌سازند و سلول‌های اپیدرم از لبه‌ها روی زخم را می‌پوشانند.',
    descEn: 'Fibroblasts deposit collagen while new capillaries and epidermal cells close the gap.',
    colorHex: '#34d399',
  },
  {
    id: 'remodeling',
    stageNum: 4,
    windowFa: 'هفته ۳ تا ماه‌ها',
    windowEn: 'Weeks 3 to Months',
    titleFa: '۴. بازآرایی و استحکام کلاژن',
    titleEn: '4. Remodeling & Maturation',
    cellsFa: 'کلاژن نوع I منظم',
    cellsEn: 'Cross-Linked Type I Collagen',
    descFa: 'رشته‌های کلاژن هم‌راستا شده و مقاومت کششی پوست به تدریج بازیابی می‌شود.',
    descEn: 'Collagen fibers realign to restore skin tensile strength over time.',
    colorHex: '#38bdf8',
  },
];

export const SKIN_HABITS: readonly SkinHabitItem[] = [
  {
    id: 'skin_spf_reapply',
    labelFa: 'استفاده از ضدآفتاب SPF 30+ در شاخص UV بالای ۳ (به‌ویژه ۱۰ صبح تا ۴ عصر)',
    labelEn: 'Apply broad-spectrum SPF 30+ when UV Index >= 3 (10 AM–4 PM)',
    scienceFa: 'SPF 30 حدود ۹۷٪ و SPF 50 حدود ۹۸٪ پرتو UVB مخرب DNA سلول‌های پوست را مسدود می‌کند.',
    scienceEn: 'SPF 30 blocks ~97% and SPF 50 blocks ~98% of DNA-damaging UVB rays.',
  },
  {
    id: 'skin_moist_wound',
    labelFa: 'مرطوب و تمیز نگه داشتن زخم سطحی با پانسمان مناسب (نه خشک‌کردن با الکل)',
    labelEn: 'Keep minor wounds clean & moist under dressing (avoid harsh alcohol)',
    scienceFa: 'الکل و بتادین غلیظ سلول‌های فیبروبلاست در حال ترمیم را آسیب می‌زنند؛ شستشوی ملایم با سالین ترمیم را تسریع می‌کند.',
    scienceEn: 'Harsh alcohol damages healing fibroblasts; gentle saline + moist cover speeds closure.',
  },
  {
    id: 'skin_barrier_lipid',
    labelFa: 'شستشوی ملایم و مرطوب‌سازی سد لیپیدی پوست پس از استحمام',
    labelEn: 'Gentle cleansing and lipid-barrier moisturizing after bathing',
    scienceFa: 'حفظ سرامیدها و لایه شاخه‌ای از تبخیر آب (TEWL) و التهاب اگزمایی جلوگیری می‌کند.',
    scienceEn: 'Preserving ceramides reduces transepidermal water loss (TEWL) and irritation.',
  },
];

export function simulateSkinUv(input: SkinUvSimInput): SkinUvSimResult {
  const uv = Math.max(1, Math.min(12, Number.isFinite(input.uvIndex) ? input.uvIndex : 6));
  const spf = Math.max(0, Math.min(50, Number.isFinite(input.spf) ? input.spf : 30));
  const mins = Math.max(5, Math.min(180, Number.isFinite(input.exposureMin) ? input.exposureMin : 30));
  const hyd = Math.max(1, Math.min(10, Number.isFinite(input.barrierHydration) ? input.barrierHydration : 7));

  const uvbBlockedPct = spf <= 1 ? 0 : Math.min(98, Math.round((1 - 1 / spf) * 100));
  const effectiveSpf = spf <= 1 ? 1 : Math.min(18, spf * 0.45); // real-world application factor
  const rawDose = (uv * mins) / effectiveSpf;
  const erythemaRiskPct = Math.round(Math.max(5, Math.min(100, rawDose * 0.42)));

  const dnaRepairLoad: SkinUvSimResult['dnaRepairLoad'] =
    erythemaRiskPct < 30 ? 'low' : erythemaRiskPct < 65 ? 'moderate' : 'high';

  const vitaminDWindowMin = Math.max(8, Math.min(45, Math.round(90 / Math.max(2, uv))));
  const barrierIntegrityPct = Math.round(
    Math.max(30, Math.min(98, 45 + hyd * 5.2 - erythemaRiskPct * 0.22)),
  );

  return {
    uvbBlockedPct,
    erythemaRiskPct,
    dnaRepairLoad,
    vitaminDWindowMin,
    barrierIntegrityPct,
  };
}
