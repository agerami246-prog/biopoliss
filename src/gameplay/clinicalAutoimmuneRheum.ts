import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const AUTOIMMUNE_RHEUM_CASE_IDS = [
  'sjs_ten_epidermal_necrolysis',
  'scleroderma_renal_crisis',
  'anca_dah_pulmonary_renal',
  'catastrophic_antiphospholipid_caps',
  'hlh_macrophage_activation',
] as const;

export type AutoimmuneRheumCaseId = (typeof AUTOIMMUNE_RHEUM_CASE_IDS)[number];

export type AutoimmuneRheumCategory =
  | 'cutaneous_vascular'
  | 'pulmonary_renal'
  | 'cytokine_hlh';

export type AutoimmuneRheumFilterCategory = 'all' | AutoimmuneRheumCategory;

export type AutoimmuneRheumView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type AutoimmuneRheumStep =
  | 'interpretation'
  | 'strategy'
  | 'stabilization';

export type RheumPrimaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type RheumSecondaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type AutoimmuneRheumRank =
  | 'rheum_intern'
  | 'autoimmune_fellow'
  | 'vasculitis_specialist'
  | 'chief_clinical_immunologist';

export interface AutoimmuneRheumTelemetryMetric {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface AutoimmuneRheumOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface AutoimmuneRheumControlSpec {
  labelFa: string;
  labelEn: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  initial: number;
  targetMin: number;
  targetMax: number;
  optimal: number;
  decimals: number;
}

export interface AutoimmuneRheumTitrationSpec {
  modeLabelFa: string;
  modeLabelEn: string;
  primaryMetricLabelFa: string;
  primaryMetricLabelEn: string;
  primaryMetricShort: string;
  primaryMetricUnit: string;
  primaryMetricDecimals: number;
  primaryAxisMin: number;
  primaryAxisMax: number;
  primaryAxisMid: number;
  baselinePrimaryMetric: number;
  secondaryMetricLabelFa: string;
  secondaryMetricLabelEn: string;
  secondaryMetricShort: string;
  secondaryMetricUnit: string;
  secondaryMetricDecimals: number;
  secondaryAxisMin: number;
  secondaryAxisMax: number;
  secondaryAxisMid: number;
  baselineSecondaryMetric: number;
  clinicalIndexLabelFa: string;
  clinicalIndexLabelEn: string;
  primaryControl: AutoimmuneRheumControlSpec;
  secondaryControl: AutoimmuneRheumControlSpec;
  targetPrimaryMin: number;
  targetPrimaryMax: number;
  targetSecondaryMin: number;
  targetSecondaryMax: number;
  targetGoalFa: string;
  targetGoalEn: string;
  lowPrimaryNoteFa: string;
  lowPrimaryNoteEn: string;
  targetNoteFa: string;
  targetNoteEn: string;
  highPrimaryNoteFa: string;
  highPrimaryNoteEn: string;
  lowSecondaryNoteFa: string;
  lowSecondaryNoteEn: string;
  highSecondaryNoteFa: string;
  highSecondaryNoteEn: string;
  extraHazardNoteFa: string;
  extraHazardNoteEn: string;
}

export interface AutoimmuneRheumCaseSpec {
  id: AutoimmuneRheumCaseId;
  code: string;
  index: number;
  category: AutoimmuneRheumCategory;
  primarySystem: BiologicalSystemId;
  targetAnatomyId: string;
  targetScale: ZoomScale;
  titleFa: string;
  titleEn: string;
  subtitleFa: string;
  subtitleEn: string;
  patientProfileFa: string;
  patientProfileEn: string;
  clinicalSummaryFa: string;
  clinicalSummaryEn: string;
  telemetryValues: readonly AutoimmuneRheumTelemetryMetric[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly AutoimmuneRheumOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly AutoimmuneRheumOptionSpec[];
  titration: AutoimmuneRheumTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly AutoimmuneRheumOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActiveAutoimmuneRheumRun {
  caseId: AutoimmuneRheumCaseId;
  step: AutoimmuneRheumStep;
  attemptedInterpretationIds: string[];
  attemptedStrategyIds: string[];
  attemptedReassessmentIds: string[];
  selectedPrimary: number;
  selectedSecondary: number;
  selectedReassessmentId: string | null;
  diagnosticMistakes: number;
  titrationMistakes: number;
  feedbackType: 'info' | 'correct' | 'error' | null;
  feedbackFa: string;
  feedbackEn: string;
  elapsedSeconds: number;
}

export interface AutoimmuneRheumCaseResult {
  caseId: AutoimmuneRheumCaseId;
  score: number;
  stars: 1 | 2 | 3;
  diagnosticMistakes: number;
  titrationMistakes: number;
  interpretationAccuracyPercent: number;
  stabilizationPrecisionPercent: number;
  finalPrimaryValue: number;
  finalPrimaryLabel: string;
  finalPrimaryUnit: string;
  finalSecondaryValue: number;
  finalSecondaryLabel: string;
  finalSecondaryUnit: string;
  elapsedSeconds: number;
}

export interface ClinicalAutoimmuneRheumState {
  view: AutoimmuneRheumView;
  activeCaseId: AutoimmuneRheumCaseId | null;
  activeRun: ActiveAutoimmuneRheumRun | null;
  lastResult: AutoimmuneRheumCaseResult | null;
  caseResults: Partial<
    Record<AutoimmuneRheumCaseId, AutoimmuneRheumCaseResult>
  >;
}

export interface ClinicalAutoimmuneRheumSummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageStabilizationPrecision: number;
  rank: AutoimmuneRheumRank;
}

export interface AutoimmuneRheumTelemetrySimulation {
  primaryControlValue: number;
  secondaryControlValue: number;
  predictedPrimaryMetric: number;
  predictedSecondaryMetric: number;
  clinicalIndexText: string;
  primaryZone: RheumPrimaryZone;
  secondaryZone: RheumSecondaryZone;
  extraHazard: boolean;
  patientUnstable: boolean;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  primaryPoints: readonly { h: number; value: number }[];
  secondaryPoints: readonly { h: number; value: number }[];
}

export const AUTOIMMUNE_RHEUM_CASES: Record<
  AutoimmuneRheumCaseId,
  AutoimmuneRheumCaseSpec
> = {
  sjs_ten_epidermal_necrolysis: {
    id: 'sjs_ten_epidermal_necrolysis',
    code: 'RHEUM-01',
    index: 0,
    category: 'cutaneous_vascular',
    primarySystem: 'integumentary',
    targetAnatomyId: 'epidermis',
    targetScale: 'meso',
    titleFa:
      'نکرولیز اپیدرمی سمی (SJS/TEN، ۳۸٪ BSA) — احیای متعادل سوختگی و محافظت مخاطی-چشمی (Barrier 32% · UOP 0.4)',
    titleEn:
      'Toxic Epidermal Necrolysis (SJS/TEN, 38% BSA) — Burn-Adjusted Fluid & Mucosal-Ocular Guard (Barrier 32%, UOP 0.4)',
    subtitleFa:
      'قطع فوری داروی مسبب + مراقبت بخش سوختگی و غشای آمنیوتیک چشم + مایع متعادل بدون آنتی‌بیوتیک پروفیلاکتیک',
    subtitleEn:
      'Immediate Culprit Withdrawal + Burn-ICU Non-Adherent Care & Ophthalmic Guard + Balanced Fluid Without Prophylactic Abx',
    patientProfileFa:
      'زن ۳۴ ساله · ۱۴ روز پس از آلوپورینول · جداشدگی اپیدرم ۳۸٪ BSA · علامت نیکولسکی مثبت · SCORTEN 4',
    patientProfileEn:
      '34yo Female · Day 14 Allopurinol · 38% BSA Epidermal Detachment · Nikolsky+ · Severe Mucositis · SCORTEN 4',
    clinicalSummaryFa:
      'بیمار ۳۴ ساله ۱۴ روز پس از شروع آلوپورینول با تب، زخم خونریزی‌دهنده لب‌ها، التهاب شدید ملتحمه و جداشدگی ورقه‌ای اپیدرم در ۳۸ درصد سطح بدن (نیکولسکی مثبت) بستری شده است. شاخص سد پوستی-مخاطی ۳۲ درصد و برون‌ده ادراری ۰٫۴ mL/kg/h (هیپوولمی و خطر سپسیس) است.',
    clinicalSummaryEn:
      'A 34-year-old woman 14 days into allopurinol therapy presents with fever, hemorrhagic lip crusting, severe pseudomembranous conjunctivitis, and 38% BSA epidermal detachment (Nikolsky-positive TEN). Cutaneous/mucosal barrier integrity is 32% and UOP is 0.4 mL/kg/h with SCORTEN 4.',
    telemetryValues: [
      {
        id: 'barrier',
        labelFa: 'پایداری سد پوستی-مخاطی',
        labelEn: 'Barrier Integrity',
        value: '32',
        unit: '%',
        reference: '74–94',
        status: 'critical',
      },
      {
        id: 'bsa',
        labelFa: 'سطح جداشدگی اپیدرم',
        labelEn: 'BSA Detachment',
        value: '38',
        unit: '% BSA',
        reference: '<10 SJS',
        status: 'critical',
      },
      {
        id: 'uop',
        labelFa: 'برون‌ده ادراری (UOP)',
        labelEn: 'Urine Output',
        value: '0.4',
        unit: 'mL/kg/h',
        reference: '0.8–1.6',
        status: 'critical',
      },
      {
        id: 'scorten',
        labelFa: 'امتیاز SCORTEN',
        labelEn: 'SCORTEN Risk',
        value: '4',
        unit: 'pts',
        reference: '0–1',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'در نکرولیز اپیدرمی سمی (TEN > 30% BSA)، نخستین اقدام حیاتی و علت پرهیز از آنتی‌بیوتیک پروفیلاکتیک سیستمیک چیست؟',
    interpretationPromptEn:
      'In established Toxic Epidermal Necrolysis (>30% BSA), what is the #1 immediate mandate and why are routine prophylactic systemic antibiotics avoided?',
    interpretationOptions: [
      {
        id: 'stop_culprit_burn_icu_and_avoid_prophylactic_abx',
        isCorrect: true,
        labelFa:
          'قطع فوری داروی مسبب و انتقال به بخش سوختگی (مراقبت غیرچسبنده پوست و مشاوره فوری چشم‌پزشکی)؛ آنتی‌بیوتیک پروفیلاکتیک بدون شواهد عفونت باعث انتخاب باکتری‌های مقاوم (MDR) و سپسیس کشنده می‌شود',
        labelEn:
          'Immediately stop the culprit drug and transfer to Burn ICU (non-adherent sterile barrier care & urgent ophthalmology); empiric prophylactic antibiotics without infection select MDR sepsis and raise mortality',
        rationaleFa:
          'دقیق است! قطع زودهنگام داروهای با نیمه‌عمر کوتاه/متوسط، مراقبت سوختگی و حفظ قرنیه از مهم‌ترین عوامل کاهش مرگ‌ومیر و کوری در TEN هستند.',
        rationaleEn:
          'Exact! Rapid culprit discontinuation, specialized burn-unit barrier support, and early ophthalmic intervention prevent sepsis and permanent blindness.',
      },
      {
        id: 'give_prophylactic_vancomycin_plus_high_dose_steroid_and_debride',
        isCorrect: false,
        labelFa:
          'تجویز فوری ونکومایسین + مروپنم پروفیلاکتیک، دبریدمان تهاجمی تاول‌ها و پردنیزولون دوز بالا',
        labelEn:
          'Start prophylactic vancomycin + meropenem, aggressively scrub/debride blisters, and push high-dose prednisone',
        rationaleFa:
          'دبریدمان خشن اپیدرم زنده و آنتی‌بیوتیک پروفیلاکتیک ریسک سپسیس مقاوم را بالا برده و ترمیم را تخریب می‌کند!',
        rationaleEn:
          'Aggressive blister stripping destroys viable dermal scaffolding and prophylactic antibiotics select lethal MDR organisms!',
      },
      {
        id: 'continue_allopurinol_at_half_dose_with_oral_antihistamine',
        isCorrect: false,
        labelFa:
          'کاهش دوز آلوپورینول به نصف و درمان سرپایی با آنتی‌هیستامین خوراکی',
        labelEn:
          'Halve the allopurinol dose and manage outpatient with oral antihistamines',
        rationaleFa:
          'تداوم داروی مسبب در واکنش‌های شدید دارویی (SCAR) نکرولیز اپیدرم را مرگبار می‌سازد!',
        rationaleEn:
          'Continuing a SCAR culprit drug is catastrophic and drives progressive full-thickness epidermal necrosis!',
      },
    ],
    strategyPromptFa:
      'کدام بسته حمایتی و جبران مایع در ۴۸ ساعت نخست SJS/TEN ایمن‌تر و استاندارد است؟',
    strategyPromptEn:
      'Select the optimal fluid resuscitation and organ-protection bundle for acute SJS/TEN (>30% BSA):',
    strategyOptions: [
      {
        id: 'burn_adjusted_crystalloid_warmed_room_nonadherent_dressings_ocular_care',
        isCorrect: true,
        labelFa:
          'احیای متعادل کریستالوئید ایزوتونیک (حدود ۱٫۵–۲ mL/kg/%BSA نسبت به سوختگی حرارتی، هدایت‌شده با UOP 0.8–1.6) + اتاق گرم، پانسمان غیرچسبنده، تغذیه روده‌ای و مراقبت چشمی روزانه',
        labelEn:
          'Burn-adjusted isotonic crystalloid (~1.5–2 mL/kg/%BSA, gentler than thermal burns, targeting UOP 0.8–1.6) + warmed Burn ICU, non-adherent dressings, early enteral nutrition & daily ophthalmic care',
        rationaleFa:
          'انتخاب طلایی! نیاز مایع TEN کمتر از سوختگی حرارتی عمقی است و احیای افراطی ادم ریوی ایجاد می‌کند.',
        rationaleEn:
          'Gold standard! SJS/TEN needs less fluid than deep thermal burns; UOP-guided moderation prevents pulmonary edema while preserving renal perfusion.',
      },
      {
        id: 'double_parkland_bolus_plus_ice_cooling_blanket',
        isCorrect: false,
        labelFa:
          'انفوزیون دو برابر فرمول پارکلند همراه با پتوی خنک‌کننده یخ برای تب',
        labelEn:
          'Infuse double Parkland fluid boluses plus an ice cooling blanket for fever',
        rationaleFa:
          'بیماران TEN گرمای خود را از پوست لخت به سرعت از دست می‌دهند و به محیط گرم نیاز دارند، نه خنک‌سازی یخ!',
        rationaleEn:
          'Denuded TEN patients lose core heat rapidly and require a warmed ICU environment—ice blankets cause lethal hypothermia.',
      },
      {
        id: 'restrict_all_iv_fluids_and_give_furosemide',
        isCorrect: false,
        labelFa:
          'محدودیت شدید مایعات و تزریق فوروزماید برای خشک کردن تاول‌ها',
        labelEn:
          'Strictly restrict IV fluids and give IV furosemide to dry epidermal bullae',
        rationaleFa:
          'تبخیر شدید از پوست لخت بدون جایگزینی مایع، شوک هیپوولمیک و نارسایی حاد کلیه ایجاد می‌کند.',
        rationaleEn:
          'Massive transepidermal fluid loss without replacement precipitates hypovolemic shock and acute tubular necrosis.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان مراقبت سد پوستی-چشمی بخش سوختگی (پایداری ۷۴–۹۴٪) و نرخ مایع ایزوتونیک متعادل (UOP 0.8–1.6 mL/kg/h)',
      modeLabelEn:
        'Dual Titration: Burn-Unit Barrier & Ocular Protocol (Integrity 74–94%) & Balanced Isotonic Fluid (UOP 0.8–1.6 mL/kg/h)',
      primaryMetricLabelFa: 'پایداری سد پوستی ۱۲h',
      primaryMetricLabelEn: '12h Barrier Integrity',
      primaryMetricShort: 'Barrier',
      primaryMetricUnit: '%',
      primaryMetricDecimals: 0,
      primaryAxisMin: 20,
      primaryAxisMax: 100,
      primaryAxisMid: 60,
      baselinePrimaryMetric: 32,
      secondaryMetricLabelFa: 'برون‌ده ادراری ۱۲h',
      secondaryMetricLabelEn: '12h Urine Output',
      secondaryMetricShort: 'UOP',
      secondaryMetricUnit: 'mL/kg/h',
      secondaryMetricDecimals: 1,
      secondaryAxisMin: 0.0,
      secondaryAxisMax: 2.8,
      secondaryAxisMid: 1.4,
      baselineSecondaryMetric: 0.4,
      clinicalIndexLabelFa: 'تعادل سوختگی TEN',
      clinicalIndexLabelEn: 'TEN Barrier & Fluid',
      primaryControl: {
        labelFa: 'پروتکل سد پوستی، تغذیه و مراقبت چشمی',
        labelEn: 'Burn-ICU Barrier, Wound & Ocular Protocol',
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        initial: 0,
        targetMin: 70,
        targetMax: 95,
        optimal: 85,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'نرخ مایع کریستالوئید متعادل SJS/TEN',
        labelEn: 'Balanced SJS/TEN Crystalloid Rate',
        unit: 'mL/h',
        min: 0,
        max: 400,
        step: 25,
        initial: 0,
        targetMin: 150,
        targetMax: 275,
        optimal: 200,
        decimals: 0,
      },
      targetPrimaryMin: 74,
      targetPrimaryMax: 94,
      targetSecondaryMin: 0.8,
      targetSecondaryMax: 1.6,
      targetGoalFa:
        'ارتقای پایداری سد پوستی-چشمی به ۷۴–۹۴٪ (پروتکل ۷۰–۹۵٪) و تثبیت برون‌ده ادراری در ۰٫۸–۱٫۶ mL/kg/h (نرخ ۱۵۰–۲۷۵ mL/h)',
      targetGoalEn:
        'Restore skin-mucosal barrier integrity to 74–94% (70–95% protocol) and UOP to 0.8–1.6 mL/kg/h (150–275 mL/h crystalloid)',
      lowPrimaryNoteFa:
        'سد پوستی-مخاطی همچنان آسیب‌پذیر است (<۷۴٪)! پروتکل بخش سوختگی و مراقبت چشمی را به ۷۰–۹۵٪ برسانید.',
      lowPrimaryNoteEn:
        'Vulnerable denuded barrier (<74%)! Advance Burn-ICU barrier, warming, and ocular care to 70–95%.',
      targetNoteFa:
        'اپیدرم و مخاط چشم با ایمنی کامل محافظت شدند (۷۴–۹۴٪) و پرفیوژن کلیوی بدون ادم ریوی در ۰٫۸–۱٫۶ mL/kg/h پایدار است.',
      targetNoteEn:
        'Barrier and ocular mucosa safely protected (74–94%) while renal perfusion holds steady at 0.8–1.6 mL/kg/h without fluid creep.',
      highPrimaryNoteFa:
        'فشار مداخله موضعی افراطی (>۹۴٪)! پانسمان غیرچسبنده ملایم را برای جلوگیری از کنده شدن اپیدرم حفظ کنید.',
      highPrimaryNoteEn:
        'Excessive local manipulation (>94%)! Keep gentle non-adherent barrier care to preserve fragile re-epithelialization.',
      lowSecondaryNoteFa:
        'هیپوولمی تبخیری و الیگوری (UOP < 0.8)! نرخ سرم ایزوتونیک را به ۱۵۰–۲۷۵ mL/h برسانید.',
      lowSecondaryNoteEn:
        'Transepidermal hypovolemia (UOP < 0.8 mL/kg/h)! Increase balanced crystalloids to 150–275 mL/h.',
      highSecondaryNoteFa:
        'هشدار ادم ریوی («Fluid Creep»، UOP > 1.6)! مایع را زیر ۲۷۵ mL/h محدود کنید.',
      highSecondaryNoteEn:
        'Fluid-creep pulmonary edema risk (UOP > 1.6 mL/kg/h)! Cap crystalloid rate ≤275 mL/h.',
      extraHazardNoteFa:
        'قید ایمنی TEN فعال شد! مایع >۲۷۵ mL/h ادم آلوئولی و پروتکل ناکافی (<۷۰٪) سپسیس یا آسیب قرنیه ایجاد می‌کند.',
      extraHazardNoteEn:
        'SJS/TEN guardrail! Crystalloid > 275 mL/h risks fluid-creep edema; barrier protocol < 70% risks sepsis/corneal scarring.',
    },
    reassessmentPromptFa:
      'در روز چهارم بستری، بیمار ناگهان دچار افت دما به ۳۵٫۲°C، قند خون بالا، تاکی‌کاردی و افت UOP می‌شود. اقدام درست چیست؟',
    reassessmentPromptEn:
      'On hospital day 4, the patient develops sudden hypothermia (35.2°C), new hyperglycemia, tachycardia, and falling UOP. What is the immediate priority?',
    reassessmentOptions: [
      {
        id: 'suspect_early_sepsis_obtain_cultures_and_start_targeted_empiric_abx',
        isCorrect: true,
        labelFa:
          'شک فوری به سپسیس پوستی (S. aureus / P. aeruginosa) ← گرفتن کشت‌های خون/زخم، شروع آنتی‌بیوتیک وسیع‌الطیف هدفمند و حفظ محافظت قرنیه',
        labelEn:
          'Recognize early SJS/TEN sepsis (S. aureus / P. aeruginosa) → draw blood/wound cultures, start targeted empiric IV antibiotics, and maintain ocular/line hygiene',
        rationaleFa:
          'دقیق است! سپسیس عامل اصلی مرگ در TEN است و اغلب با افت ناگهانی دما یا قند بالا پیش از افت شدید فشار تظاهر می‌کند.',
        rationaleEn:
          'Exact! Sepsis is the leading cause of death in TEN and often presents with hypothermia or new hyperglycemia rather than classic fever.',
      },
      {
        id: 'attribute_to_drug_reaction_only_and_withhold_cultures',
        isCorrect: false,
        labelFa:
          'نسبت دادن علائم فقط به واکنش دارویی و خودداری از کشت خون و آنتی‌بیوتیک',
        labelEn:
          'Attribute deterioration solely to the drug rash and withhold cultures/antibiotics',
        rationaleFa:
          'تأخیر در درمان سپسیس باکتریایی در بیمار TEN با ۳۸٪ پوست لخت بسیار کشنده است.',
        rationaleEn:
          'Delaying empiric antibiotics during active TEN sepsis leads to rapid septic shock.',
      },
      {
        id: 'reintroduce_allopurinol_desensitization_protocol',
        isCorrect: false,
        labelFa:
          'شروع پروتکل حساسیت‌زدایی آلوپورینول با دوز پایین',
        labelEn:
          'Initiate a low-dose allopurinol desensitization rechallenge',
        rationaleFa:
          'تجویز مجدد عامل SJS/TEN ممنوعیت مطلق دارد و مرگبار است!',
        rationaleEn:
          'Rechallenge after SJS/TEN is strictly contraindicated and potentially fatal!',
      },
    ],
    pearlFa:
      'قانون طلایی SJS/TEN: قطع فوری داروی مسبب + بخش سوختگی گرم و پانسمان غیرچسبنده + مشاوره فوری چشم‌پزشکی + مایع متعادل بدون آنتی‌بیوتیک پروفیلاکتیک (فقط در صورت علائم سپسیس).',
    pearlEn:
      'SJS/TEN golden rule: immediate culprit stop + warm Burn ICU non-adherent care + urgent ophthalmology + UOP-guided balanced fluid + NO prophylactic antibiotics.',
  },

  scleroderma_renal_crisis: {
    id: 'scleroderma_renal_crisis',
    code: 'RHEUM-02',
    index: 1,
    category: 'pulmonary_renal',
    primarySystem: 'urinary',
    targetAnatomyId: 'kidneys',
    targetScale: 'meso',
    titleFa:
      'بحران کلیوی اسکلرودرمی (SRC) — تیتر کاپتوپریل اورژانسی و مهار اسکمی کلیوی (MAP 148 · GFR 22)',
    titleEn:
      'Scleroderma Renal Crisis (SRC) — Emergent Captopril Titration & Renal Perfusion Guard (MAP 148, GFR 22)',
    subtitleFa:
      'آنتاگونیست کوتاه‌اثر ACE (کاپتوپریل) علی‌رغم بالا رفتن کراتینین + منع مطلق کورتون دوز بالا',
    subtitleEn:
      'Immediate Short-Acting ACE Inhibitor (Captopril) Despite Cr Rise + Strict Avoidance of High-Dose Corticosteroids',
    patientProfileFa:
      'زن ۵۱ ساله · اسکلروز سیستمیک منتشر (RNA Pol III+) · BP 218/114 (MAP 148) · شیستوسیت MAHA · Cr 3.8',
    patientProfileEn:
      '51yo Female · Diffuse Systemic Sclerosis (Anti-RNA Pol III+) · BP 218/114 (MAP 148) · MAHA Schistocytes · Cr 3.8',
    clinicalSummaryFa:
      'بیمار ۵۱ ساله مبتلا به اسکلروز سیستمیک منتشر (آنتی‌بادی ضد RNA پلیمراز III مثبت) پس از دریافت دوز بالای پردنیزولون با سردرد شدید، تنگی نفس، فشار خون ۲۱۸/۱۱۴ mmHg (MAP 148)، کراتینین ۳٫۸ mg/dL (eGFR 22)، همولیز میکروآنژیوپاتیک (پلاکت 84k) و الیگوری ارجاع شده است.',
    clinicalSummaryEn:
      'A 51-year-old woman with early diffuse cutaneous systemic sclerosis (anti-RNA polymerase III+) develops abrupt malignant hypertension (BP 218/114, MAP 148 mmHg), oliguric AKI (Cr 3.8 mg/dL, eGFR 22), and MAHA thrombocytopenia (Plt 84k) shortly after high-dose prednisone exposure.',
    telemetryValues: [
      {
        id: 'map',
        labelFa: 'فشار متوسط شریانی (MAP)',
        labelEn: 'Mean Arterial Pressure',
        value: '148',
        unit: 'mmHg',
        reference: '84–104',
        status: 'critical',
      },
      {
        id: 'gfr',
        labelFa: 'فیلتراسیون کلیوی (eGFR)',
        labelEn: 'Estimated GFR',
        value: '22',
        unit: 'mL/min',
        reference: '44–66',
        status: 'critical',
      },
      {
        id: 'platelets',
        labelFa: 'پلاکت (MAHA)',
        labelEn: 'Platelets (MAHA)',
        value: '84',
        unit: 'k/µL',
        reference: '150–400',
        status: 'caution',
      },
      {
        id: 'creatinine',
        labelFa: 'کراتینین سرم',
        labelEn: 'Serum Creatinine',
        value: '3.8',
        unit: 'mg/dL',
        reference: '0.6–1.1',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'مکانیسم بحران کلیوی اسکلرودرمی (SRC) چیست و چرا کورتیکواستروئید دوز بالا (پردنیزولون > ۱۵ mg/روز) عامل محرک کلاسیک و ممنوع محسوب می‌شود؟',
    interpretationPromptEn:
      'What drives Scleroderma Renal Crisis (SRC), and why are moderate-to-high-dose corticosteroids (>15 mg/day prednisone) a classic trigger?',
    interpretationOptions: [
      {
        id: 'obliterative_renal_arteriopathy_renin_surge_and_steroid_vasospasm',
        isCorrect: true,
        labelFa:
          'پرولیفراسیون انتیمای شریانچه‌های قوسی-بین‌لوبولار کلیه موجب ایسکمی گلومرولی و انفجار رنین-آنژیوتانسین II می‌شود؛ استروئید دوز بالا سنتز کلاژن و اسپاسم عروقی را تشدید کرده و SRC را شعله‌ور می‌سازد',
        labelEn:
          'Obliterative intimal proliferation of renal interlobular/arcuate arteries causes juxtaglomerular ischemia and extreme renin-angiotensin II surge; high-dose steroids impair prostacyclin/promote vasospasm, precipitating SRC',
        rationaleFa:
          'دقیق است! طوفان رنین-آنژیوتانسین II عامل فشار خون بدخیم و MAHA است و فقط مهارکننده ACE به سرعت این چرخه را می‌شکند.',
        rationaleEn:
          'Exact! Hyperreninemic angiotensin II surge drives malignant hypertension and TMA; ACE inhibition directly breaks this feedback loop.',
      },
      {
        id: 'immune_complex_glomerulonephritis_requiring_iv_methylprednisolone_1g',
        isCorrect: false,
        labelFa:
          'گلومرولونفریت کمپلکس ایمنی است و درمان فوری آن پالس متیل‌پردنیزولون ۱ گرم وریدی است',
        labelEn:
          'Immune-complex glomerulonephritis requiring immediate IV pulse methylprednisolone 1,000 mg',
        rationaleFa:
          'پالس استروئید دوز بالا در SRC مرگبار است و واسکولوپاتی کلیه اسکلرودرمی را تشدید می‌کند!',
        rationaleEn:
          'High-dose pulse steroids precipitate or catastrophically worsen Scleroderma Renal Crisis!',
      },
      {
        id: 'bilateral_ureteral_fibrosis_requiring_emergency_nephrostomy',
        isCorrect: false,
        labelFa:
          'فیبروز دوطرفه حالب‌هاست و باید بلافاصله نفروستومی و ادراررسانی با فوروزماید انجام شود',
        labelEn:
          'Bilateral ureteral fibrosis requiring emergency nephrostomy and high-dose IV furosemide',
        rationaleFa:
          'مشکل SRC انسداد عروقی درون‌کلیوی با هیپوولمی نسبی است، نه انسداد حالب.',
        rationaleEn:
          'SRC is an intrarenal obliterative microangiopathy, not post-renal ureteral obstruction.',
      },
    ],
    strategyPromptFa:
      'بهترین رژیم دارویی خط اول برای شکستن طوفان رنین-آنژیوتانسین در SRC با حفظ خون‌رسانی گلومرول کدام است؟',
    strategyPromptEn:
      'Select the gold-standard first-line antihypertensive and renal-salvage regimen for Scleroderma Renal Crisis:',
    strategyOptions: [
      {
        id: 'immediate_short_acting_captopril_titration_gradual_map_drop_avoid_steroids',
        isCorrect: true,
        labelFa:
          'شروع فوری مهارکننده ACE کوتاه‌اثر (کاپتوپریل خوراکی/لوله معده با افزایش تدریجی دوز) برای کاهش کنترل‌شده فشار (~۱۵–۲۰ mmHg در روز) + قطع یا کاهش سریع استروئید و پرهیز از افت ناگهانی MAP',
        labelEn:
          'Immediate short-acting ACE inhibitor (oral/NG Captopril titrated up smoothly) targeting controlled BP reduction (~15–20 mmHg/day) + taper off steroids and avoid abrupt hypotension',
        rationaleFa:
          'انتخاب طلایی! کاپتوپریل کوتاه‌اثر اجازه تیتر دقیق ساعتی را می‌دهد و بقای ۱ ساله SRC را از <۱۵٪ به >۷۵٪ رسانده است.',
        rationaleEn:
          'Gold standard! Short-acting Captopril enables rapid hourly titration without prolonged hypotension and transformed SRC survival from <15% to >75%.',
      },
      {
        id: 'high_dose_iv_nitroprusside_drop_bp_to_90_60_in_1_hour',
        isCorrect: false,
        labelFa:
          'انفوزیون نیتروپروساید وریدی با کاهش فوری فشار خون به ۹۰/۶۰ طی یک ساعت و بدون ACEi',
        labelEn:
          'IV nitroprusside to drop BP abruptly to 90/60 within 1 hour without an ACE inhibitor',
        rationaleFa:
          'افت ناگهانی فشار بدون مهار ACEi هم رنین را بالاتر می‌برد و هم نکروز توبولی کلیوی و ایسکمی مغزی ایجاد می‌کند!',
        rationaleEn:
          'Abrupt BP lowering without ACE inhibition triggers further renin release and irreversible renal cortical ischemia!',
      },
      {
        id: 'plasma_exchange_alone_for_ttp_with_atenolol',
        isCorrect: false,
        labelFa:
          'پلاسمافرز به تنهایی برای TTP و آتنولول بدون مهارکننده ACE',
        labelEn:
          'Treat solely with plasma exchange for presumed TTP and oral atenolol without ACEi',
        rationaleFa:
          'در SRC، MAHA ثانویه به آسیب اندوتلیال پرفشار است و درمان حیاتی کاپتوپریل است؛ بتابلاکر تنها تشدیدکننده رینود/ایسکمی است.',
        rationaleEn:
          'SRC-associated MAHA resolves with ACEi-driven BP/renin control; non-selective beta-blockers alone worsen vasospasm.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان کاپتوپریل کوتاه‌اثر (مهار رنین به MAP 84–104 mmHg) و حمایت جریان ریزعروقی کلیه (eGFR 44–66 mL/min)',
      modeLabelEn:
        'Dual Titration: Short-Acting Captopril (MAP 84–104 mmHg) & Guarded Microvascular Renal Support (eGFR 44–66 mL/min)',
      primaryMetricLabelFa: 'فشار شریانی ۱۲h',
      primaryMetricLabelEn: '12h MAP',
      primaryMetricShort: 'MAP',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 55,
      primaryAxisMax: 165,
      primaryAxisMid: 110,
      baselinePrimaryMetric: 148,
      secondaryMetricLabelFa: 'فیلتراسیون کلیوی ۱۲h',
      secondaryMetricLabelEn: '12h eGFR',
      secondaryMetricShort: 'eGFR',
      secondaryMetricUnit: 'mL/min',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 10,
      secondaryAxisMax: 80,
      secondaryAxisMid: 45,
      baselineSecondaryMetric: 22,
      clinicalIndexLabelFa: 'مهار محور رنین SRC',
      clinicalIndexLabelEn: 'Renin & Perfusion',
      primaryControl: {
        labelFa: 'دوز روزانه کاپتوپریل کوتاه‌اثر (ACEi)',
        labelEn: 'Short-Acting Captopril Dose (ACEi)',
        unit: 'mg/d',
        min: 0,
        max: 450,
        step: 25,
        initial: 0,
        targetMin: 150,
        targetMax: 300,
        optimal: 225,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'حمایت جریان ریزعروقی و تعادل حجم کلیوی',
        labelEn: 'Guarded Microvascular & Renal Volume Support',
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        initial: 0,
        targetMin: 60,
        targetMax: 90,
        optimal: 75,
        decimals: 0,
      },
      targetPrimaryMin: 84,
      targetPrimaryMax: 104,
      targetSecondaryMin: 44,
      targetSecondaryMax: 66,
      targetGoalFa:
        'کاهش کنترل‌شده MAP به ۸۴–۱۰۴ mmHg (کاپتوپریل ۱۵۰–۳۰۰ mg/d) و بازیابی پرفیوژن کلیوی eGFR به ۴۴–۶۶ mL/min با حمایت ۶۰–۹۰٪',
      targetGoalEn:
        'Titrate MAP smoothly to 84–104 mmHg (Captopril 150–300 mg/d) and preserve eGFR at 44–66 mL/min with 60–90% renal support',
      lowPrimaryNoteFa:
        'هشدار افت فشار حاد (MAP < 84 mmHg)! کاهش ناگهانی MAP کلیه ایسکمیک را دچار نکروز توبولی می‌کند.',
      lowPrimaryNoteEn:
        'Abrupt hypotension hazard (MAP < 84 mmHg)! Over-titrating Captopril collapses glomerular perfusion.',
      targetNoteFa:
        'طوفان رنین با ایمنی مهار شد (MAP 84–104 mmHg) و جریان قشر کلیه بدون افت فشار ناگهانی در ۴۴–۶۶ mL/min پایدار است.',
      targetNoteEn:
        'Hyperreninemic surge safely broken (MAP 84–104 mmHg) while renal perfusion stabilizes at 44–66 mL/min without ischemic overshoot.',
      highPrimaryNoteFa:
        'فشار خون بدخیم ادامه دارد (MAP > 104 mmHg)! دوز کاپتوپریل را به ۱۵۰–۳۰۰ mg/day برسانید.',
      highPrimaryNoteEn:
        'Malignant hypertension persists (MAP > 104 mmHg)! Titrate Captopril up to 150–300 mg/day.',
      lowSecondaryNoteFa:
        'کم‌خونی ریزعروقی و افت فیلتراسیون (eGFR < 44)! حمایت حجمی/عروقی را به ۶۰–۹۰٪ برسانید.',
      lowSecondaryNoteEn:
        'Persistent renal hypoperfusion (eGFR < 44 mL/min)! Advance renal volume & microvascular support to 60–90%.',
      highSecondaryNoteFa:
        'اضافه‌بار حجم (>۶۶ mL/min / فشار ریوی)! حمایت حجمی را زیر ۹۰٪ تعدیل کنید.',
      highSecondaryNoteEn:
        'Fluid overload risk! Moderate volume support ≤90% to avoid pulmonary edema.',
      extraHazardNoteFa:
        'قید ایمنی SRC فعال شد! کاپتوپریل >۳۰۰ mg/d ایسکمی افت فشار و حمایت <۶۰٪ کاهش پرفیوژن گلومرولی ایجاد می‌کند.',
      extraHazardNoteEn:
        'SRC guardrail! Captopril > 300 mg/d risks ischemic BP crash; renal support < 60% leaves glomerular filtration impaired.',
    },
    reassessmentPromptFa:
      'در روز دوم با وجود کاهش فشار خون به ۱۳۲/۸۲ mmHg، کراتینین سرم از ۳٫۸ به ۴٫۴ mg/dL بالا می‌رود. تصمیم درست درباره کاپتوپریل چیست؟',
    reassessmentPromptEn:
      'On Day 2, BP improves to 132/82 mmHg, yet serum creatinine rises transiently from 3.8 to 4.4 mg/dL. How should Captopril be managed?',
    reassessmentOptions: [
      {
        id: 'continue_captopril_expect_transient_cr_bump_and_dialysis_bridge_if_needed',
        isCorrect: true,
        labelFa:
          'ادامه قطعی کاپتوپریل (افزایش موقت کراتینین ناشی از کاهش فشار داخل گلومرول طبیعی است؛ قطع ACEi باعث بازگشت مرگبار بحران می‌شود) و دیالیز موقت در صورت اندیکاسیون',
        labelEn:
          'Continue full ACE inhibition (transient Cr rise reflects decreased hyperfiltration; stopping ACEi triggers fatal rebound crisis) and bridge with temporary dialysis if needed',
        rationaleFa:
          'دقیق است! بسیاری از بیماران SRC حتی پس از نیاز به دیالیز موقت، در صورت تداوم ACEi طی ۶–۱۸ ماه عملکرد کلیه خود را بازمی‌یابند!',
        rationaleEn:
          'Exact! Up to half of dialysis-requiring SRC patients recover renal independence over months—ONLY if ACE inhibition is never stopped.',
      },
      {
        id: 'stop_captopril_immediately_due_to_rising_creatinine',
        isCorrect: false,
        labelFa:
          'قطع فوری کاپتوپریل به محض افزایش کراتینین به ۴٫۴ mg/dL',
        labelEn:
          'Discontinue Captopril immediately because serum creatinine rose to 4.4 mg/dL',
        rationaleFa:
          'خطای کلاسیک و مهلک در SRC! قطع کاپتوپریل طوفان رنین و فشار بدخیم را بازمی‌گرداند.',
        rationaleEn:
          'Fatal classic error in SRC! Discontinuing ACEi unleashes catastrophic hyperreninemic malignant hypertension.',
      },
      {
        id: 'switch_captopril_to_prednisolone_60mg_daily',
        isCorrect: false,
        labelFa:
          'جایگزینی کاپتوپریل با پردنیزولون ۶۰ mg روزانه',
        labelEn:
          'Replace Captopril with oral prednisolone 60 mg daily',
        rationaleFa:
          'کورتون دوز بالا تشدیدکننده SRC است و جایگزین مهارکننده ACE نیست.',
        rationaleEn:
          'High-dose steroids worsen SRC and never substitute for ACE inhibition.',
      },
    ],
    pearlFa:
      'قانون طلایی بحران کلیوی اسکلرودرمی: اسکلروز سیستمیک + فشار بدخیم/AKI/MAHA ← شروع فوری کاپتوپریل کوتاه‌اثر + تداوم قطعی ACEi حتی با صعود موقت کراتینین + پرهیز از استروئید دوز بالا.',
    pearlEn:
      'SRC golden rule: systemic sclerosis + malignant HTN/AKI/MAHA → immediate short-acting Captopril + NEVER stop ACEi for transient Cr bumps + avoid high-dose steroids.',
  },

  anca_dah_pulmonary_renal: {
    id: 'anca_dah_pulmonary_renal',
    code: 'RHEUM-03',
    index: 2,
    category: 'pulmonary_renal',
    primarySystem: 'respiratory',
    targetAnatomyId: 'alveoli',
    targetScale: 'micro',
    titleFa:
      'واسکولیت ANCA و خونریزی آلوئولی منتشر (DAH) — پالس استروئید/پلاسمافرز و PEEP محافظ (P/F 128 · HemCtrl 26%)',
    titleEn:
      'ANCA Vasculitis & Diffuse Alveolar Hemorrhage (DAH) — Pulse Steroid/PLEX & Lung-Protective PEEP (P/F 128, HemCtrl 26%)',
    subtitleFa:
      'مهار فوری کاپیلاریت آلوئولی با متیل‌پردنیزولون پالس + ریتوکسیماب/پلاسمافرز و تهویه PEEP محافظ',
    subtitleEn:
      'Halt Pulmonary Capillaritis via Pulse Methylprednisolone + Rituximab/PLEX & Lung-Protective PEEP Ventilation',
    patientProfileFa:
      'مرد ۵۸ ساله · هموپتزی، افت Hb از ۱۰٫۸ به ۷٫۲ · PR3-ANCA مثبت · P/F 128 · Cr 3.1 (سندرم ریوی-کلیوی)',
    patientProfileEn:
      '58yo Male · Hemoptysis · Hb Drop 10.8 → 7.2 g/dL · PR3-ANCA+ · PaO₂/FiO₂ 128 · Cr 3.1 (Pulmonary-Renal Syndrome)',
    clinicalSummaryFa:
      'بیمار ۵۸ ساله با هموپتزی پیشرونده، ارتشاح دوطرفه آلوئولی، افت هموگلوبین از ۱۰٫۸ به ۷٫۲ g/dL، کراتینین ۳٫۱ mg/dL (گلومرولونفریت پیشرونده سریع) و تیتر بالای PR3-ANCA با هیپوکسمی شدید (PaO₂/FiO₂ 128 mmHg و مهار خونریزی آلوئولی ۲۶٪) بستری شده است.',
    clinicalSummaryEn:
      'A 58-year-old man presents with worsening hemoptysis, diffuse bilateral alveolar infiltrates, hemoglobin drop from 10.8 to 7.2 g/dL, RPGN (Cr 3.1 mg/dL), and high-titer PR3-ANCA. PaO₂/FiO₂ is 128 mmHg and alveolar hemorrhage control is 26%.',
    telemetryValues: [
      {
        id: 'pf_ratio',
        labelFa: 'نسبت PaO₂ / FiO₂',
        labelEn: 'PaO₂ / FiO₂ Ratio',
        value: '128',
        unit: 'mmHg',
        reference: '230–320',
        status: 'critical',
      },
      {
        id: 'hem_ctrl',
        labelFa: 'مهار خونریزی آلوئولی',
        labelEn: 'Hemorrhage Control',
        value: '26',
        unit: '%',
        reference: '76–96',
        status: 'critical',
      },
      {
        id: 'hemoglobin',
        labelFa: 'هموگلوبین (Hb)',
        labelEn: 'Hemoglobin',
        value: '7.2',
        unit: 'g/dL',
        reference: '13.5–17.5',
        status: 'critical',
      },
      {
        id: 'creatinine',
        labelFa: 'کراتینین سرم (RPGN)',
        labelEn: 'Serum Creatinine',
        value: '3.1',
        unit: 'mg/dL',
        reference: '0.7–1.2',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'یافته تشخیصی قطعی خونریزی آلوئولی منتشر (DAH) در لاواژ برونکوآلوئولار (BAL) چیست و تکلیف ضدانعقادها در این سندرم ریوی-کلیوی کدام است؟',
    interpretationPromptEn:
      'What is the diagnostic bronchoalveolar lavage (BAL) hallmark of Diffuse Alveolar Hemorrhage (DAH), and how are anticoagulants managed?',
    interpretationOptions: [
      {
        id: 'serial_bloodier_bal_aliquots_hemosiderin_macrophages_stop_anticoag',
        isCorrect: true,
        labelFa:
          'تیره‌تر و خونی‌تر شدن تدریجی نمونه‌های متوالی BAL همراه با ماکروفاژهای حاوی هموسیدرین؛ قطع فوری هرگونه ضدانعقاد/ضدپلاکت و شروع بی‌درنگ ایمونوساپرشن پالس',
        labelEn:
          'Progressively bloodier serial BAL aliquots plus hemosiderin-laden macrophages; immediately discontinue any anticoagulants/antiplatelets and initiate urgent pulse immunosuppression',
        rationaleFa:
          'دقیق است! خونی‌تر شدن نمونه‌های پیاپی BAL نشانه پاتوگنومونیک DAH از کاپیلاریت آلوئولی است.',
        rationaleEn:
          'Exact! Progressively hemorrhagic sequential BAL returns confirm DAH from pulmonary capillaritis, demanding immediate immunosuppression.',
      },
      {
        id: 'start_full_dose_iv_heparin_for_suspected_pe_first',
        isCorrect: false,
        labelFa:
          'شروع فوری هپارین درمانی کامل برای آمبولی ریه پیش از بررسی برونکوسکوپی',
        labelEn:
          'Start immediate full-dose IV heparin for presumed pulmonary embolism before airway evaluation',
        rationaleFa:
          'ضدانعقاد در DAH فعال خونریزی آلوئولی را منفجر کرده و بیمار را دچار خفگی خونی می‌کند!',
        rationaleEn:
          'Anticoagulation in active DAH causes massive fatal intrapulmonary exsanguination!',
      },
      {
        id: 'clearing_bal_fluid_and_oral_montelukast',
        isCorrect: false,
        labelFa:
          'شفاف‌شدن تدریجی مایع BAL و درمان با مونته‌لوکاست خوراکی',
        labelEn:
          'Progressively clearing BAL aliquots treated with oral montelukast',
        rationaleFa:
          'شفاف شدن مایع BAL نشان‌دهنده خونریزی مجرای هوایی فوقانی است نه DAH؛ DAH در نمونه پیاپی پررنگ‌تر می‌شود.',
        rationaleEn:
          'Clearing BAL indicates proximal airway trauma—true DAH turns progressively bloodier on sequential aliquots.',
      },
    ],
    strategyPromptFa:
      'بهترین پروتکل نجات فوری برای واسکولیت ANCA با DAH شدید تهدیدکننده حیات کدام است؟',
    strategyPromptEn:
      'Select the optimal emergent induction & respiratory rescue bundle for life-threatening ANCA-associated DAH:',
    strategyOptions: [
      {
        id: 'pulse_methylprednisolone_plus_rituximab_or_cyc_plex_and_protective_peep',
        isCorrect: true,
        labelFa:
          'پالس متیل‌پردنیزولون وریدی (۵۰۰–۱۰۰۰ mg/روز × ۳ روز) + ریتوکسیماب (یا سیکلوفسفامید) و در DAH شدید/هیپوکسمیک بررسی پلاسمافرز (PLEX) + تهویه محافظ ریه با PEEP ۹–۱۳ cmH₂O و ترانسفیوژن RBC',
        labelEn:
          'IV pulse methylprednisolone (500–1000 mg/d × 3d) + rituximab (or cyclophosphamide) ± plasma exchange (PLEX) for severe hypoxic DAH + lung-protective PEEP (9–13 cmH₂O) & RBC support',
        rationaleFa:
          'انتخاب طلایی! ترکیب استروئید پالس و سرکوب سریع ANCA کاپیلاریت را خاموش می‌کند و PEEP تامپوناد ملایم آلوئولی می‌سازد.',
        rationaleEn:
          'Gold standard! Pulse steroids + targeted B-cell/cytotoxic induction extinguish capillaritis while gentle PEEP recruits alveoli and helps tamponade bleeding.',
      },
      {
        id: 'wait_2_weeks_for_kidney_biopsy_before_giving_steroids',
        isCorrect: false,
        labelFa:
          'صبر کردن به مدت ۲ هفته تا جواب قطعی بیوپسی کلیه پیش از تجویز هرگونه کورتون',
        labelEn:
          'Withhold all corticosteroids for 2 weeks pending formal renal biopsy results',
        rationaleFa:
          'در سندرم ریوی-کلیوی ANCA تأخیر حتی ۲۴–۴۸ ساعته منجر به نارسایی تنفسی کشنده و تخریب غیرقابل‌برگشت گلومرول‌ها می‌شود!',
        rationaleEn:
          'Waiting for biopsy before initiating pulse steroids in hypoxic DAH leads to rapid respiratory collapse and ESRD!',
      },
      {
        id: 'high_tidal_volume_12ml_kg_and_zero_peep',
        isCorrect: false,
        labelFa:
          'تهویه با حجم جاری بالا (۱۲ mL/kg) و PEEP صفر همراه با فوروزماید تنها',
        labelEn:
          'High tidal volume (12 mL/kg) with zero PEEP and IV furosemide monotherapy',
        rationaleFa:
          'حجم جاری بالا باروتروما و پارگی مویرگ‌های شکننده آلوئولی را تشدید می‌کند و PEEP صفر آلوئول‌ها را مچاله می‌سازد.',
        rationaleEn:
          'High tidal volumes worsen capillary barotrauma and zero PEEP promotes alveolar collapse.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان پروتکل پالس استروئید/ریتوکسیماب/PLEX (مهار خونریزی ۷۶–۹۶٪) و PEEP محافظ ریه (P/F 230–320 mmHg)',
      modeLabelEn:
        'Dual Titration: Pulse Steroid / Rituximab / PLEX (HemCtrl 76–96%) & Lung-Protective PEEP (PaO₂/FiO₂ 230–320 mmHg)',
      primaryMetricLabelFa: 'اکسیژناسیون ۱۲h',
      primaryMetricLabelEn: '12h PaO₂/FiO₂',
      primaryMetricShort: 'P/F',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 80,
      primaryAxisMax: 360,
      primaryAxisMid: 220,
      baselinePrimaryMetric: 128,
      secondaryMetricLabelFa: 'مهار خونریزی ۱۲h',
      secondaryMetricLabelEn: '12h HemCtrl',
      secondaryMetricShort: 'HemCtrl',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 15,
      secondaryAxisMax: 100,
      secondaryAxisMid: 58,
      baselineSecondaryMetric: 26,
      clinicalIndexLabelFa: 'کاپیلاریت و ریه',
      clinicalIndexLabelEn: 'Alveolar Rescue',
      primaryControl: {
        labelFa: 'شدت پالس استروئید + ریتوکسیماب / PLEX',
        labelEn: 'Pulse Methylpred + Rituximab / PLEX Intensity',
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        initial: 0,
        targetMin: 70,
        targetMax: 95,
        optimal: 85,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'فشار مثبت انتهای بازدمی (PEEP)',
        labelEn: 'Lung-Protective PEEP',
        unit: 'cmH₂O',
        min: 4,
        max: 18,
        step: 1,
        initial: 4,
        targetMin: 9,
        targetMax: 13,
        optimal: 11,
        decimals: 0,
      },
      targetPrimaryMin: 230,
      targetPrimaryMax: 320,
      targetSecondaryMin: 76,
      targetSecondaryMax: 96,
      targetGoalFa:
        'ارتقای PaO₂/FiO₂ به ۲۳۰–۳۲۰ mmHg (PEEP 9–13 cmH₂O) و کنترل خونریزی آلوئولی در ۷۶–۹۶٪ (ایمونوساپرشن ۷۰–۹۵٪)',
      targetGoalEn:
        'Restore PaO₂/FiO₂ to 230–320 mmHg (PEEP 9–13 cmH₂O) and alveolar hemorrhage control to 76–96% (70–95% induction)',
      lowPrimaryNoteFa:
        'هیپوکسمی و شانت آلوئولی ادامه دارد (P/F < 230)! ایمونوساپرشن (۷۰–۹۵٪) و PEEP (۹–۱۳) را تنظیم کنید.',
      lowPrimaryNoteEn:
        'Persistent alveolar hypoxemia (P/F < 230)! Titrate pulse immunosuppression (70–95%) and PEEP (9–13 cmH₂O).',
      targetNoteFa:
        'کاپیلاریت آلوئولی خاموش شد! خونریزی مهارشده (۷۶–۹۶٪) و اکسیژناسیون با PEEP محافظ در ۲۳۰–۳۲۰ mmHg پایدار است.',
      targetNoteEn:
        'Pulmonary capillaritis quieted! Alveolar hemorrhage controlled (76–96%) with PaO₂/FiO₂ safely stabilized at 230–320 mmHg.',
      highPrimaryNoteFa:
        'اکسیژن/فشار بیش‌ازحد (>۳۲۰ mmHg)! تنظیمات ونتیلاتور را تعدیل کنید.',
      highPrimaryNoteEn:
        'Hyperoxia overshoot (>320 mmHg)! Ease FiO₂/ventilation settings.',
      lowSecondaryNoteFa:
        'خونریزی فعال آلوئولی ادامه دارد (HemCtrl < 76%)! شدت پالس استروئید و PLEX/ریتوکسیماب را به ۷۰–۹۵٪ برسانید.',
      lowSecondaryNoteEn:
        'Active alveolar bleeding persists (HemCtrl < 76%)! Advance pulse steroid & RTX/PLEX intensity to 70–95%.',
      highSecondaryNoteFa:
        'سرکوب ایمنی افراطی (>۹۶٪)! در محدوده ۷۰–۹۵٪ نگه دارید تا ریسک عفونت حاد ریوی افزایش نیابد.',
      highSecondaryNoteEn:
        'Excessive immunosuppression (>95%)! Keep induction within 70–95% to limit opportunistic pneumonia.',
      extraHazardNoteFa:
        'قید ایمنی DAH فعال شد! PEEP > 13 باروتروما/افت بازگشت وریدی و پالس ناکافی (<۷۰٪) تداوم هموپتزی ایجاد می‌کند.',
      extraHazardNoteEn:
        'DAH guardrail! PEEP > 13 cmH₂O risks barotrauma/preload drop; immunosuppression < 70% fails to halt capillaritis.',
    },
    reassessmentPromptFa:
      'پس از کنترل خونریزی و شروع ایمونوساپرشن القایی (پالس استروئید + ریتوکسیماب)، کدام پیشگیری عفونی-غربالگری الزامی است؟',
    reassessmentPromptEn:
      'Once hemorrhage stabilizes on induction immunosuppression (pulse steroids + rituximab), what mandatory infectious prophylaxis and screening is required?',
    reassessmentOptions: [
      {
        id: 'screen_hbv_tb_and_start_tmp_smx_pjp_prophylaxis',
        isCorrect: true,
        labelFa:
          'غربالگری هپاتیت B (پیشگیری از فعال‌شدن مجدد با ریتوکسیماب) و سل نهفته + شروع پروفیلاکسی پنوموسیستیس (TMP-SMX با تنظیم دوز کلیوی)',
        labelEn:
          'Screen Hepatitis B (reactivation risk with rituximab) & latent TB + initiate Pneumocystis (PJP) prophylaxis (renal-adjusted TMP-SMX)',
        rationaleFa:
          'دقیق است! در سال اول درمان واسکولیت ANCA، عفونت‌های فرصت‌طلب (مانند PJP و بازفعال‌سازی HBV) از خود بیماری مرگبارترند.',
        rationaleEn:
          'Exact! Opportunistic infections (PJP pneumonia, HBV reactivation) cause more first-year mortality in ANCA vasculitis than active disease.',
      },
      {
        id: 'restart_warfarin_immediately_for_alveolar_clots',
        isCorrect: false,
        labelFa:
          'شروع فوری وارفارین برای حل شدن لخته‌های داخل آلوئول',
        labelEn:
          'Start immediate warfarin to dissolve intra-alveolar blood clots',
        rationaleFa:
          'شروع ضدانعقاد پس از DAH تازه باعث عود خونریزی شدید آلوئولی می‌شود.',
        rationaleEn:
          'Anticoagulating right after acute DAH precipitates recurrent life-threatening alveolar bleeding.',
      },
      {
        id: 'give_live_attenuated_vaccines_today',
        isCorrect: false,
        labelFa:
          'تزریق واکسن‌های زنده ضعیف‌شده هم‌زمان با پالس متیل‌پردنیزولون',
        labelEn:
          'Administer live-attenuated vaccines immediately alongside pulse steroids',
        rationaleFa:
          'واکسن زنده در سرکوب ایمنی شدید ممنوع است و عفونت منتشر ایجاد می‌کند.',
        rationaleEn:
          'Live vaccines are strictly contraindicated during intense immunosuppression.',
      },
    ],
    pearlFa:
      'قانون طلایی DAH در واسکولیت ANCA: خونی‌تر شدن متوالی BAL ← قطع فوری ضدانعقاد + پالس متیل‌پردنیزولون + ریتوکسیماب/PLEX بدون انتظار برای بیوپسی + PEEP محافظ + پروفیلاکسی PJP و بررسی HBV.',
    pearlEn:
      'ANCA DAH golden rule: progressively bloody BAL → stop anticoagulants + immediate pulse steroids + RTX/PLEX without biopsy delay + protective PEEP + PJP/HBV prophylaxis.',
  },

  catastrophic_antiphospholipid_caps: {
    id: 'catastrophic_antiphospholipid_caps',
    code: 'RHEUM-04',
    index: 3,
    category: 'cutaneous_vascular',
    primarySystem: 'circulatory',
    targetAnatomyId: 'aorta_arteries',
    targetScale: 'meso',
    titleFa:
      'سندرم آنتی‌فسفولیپید فاجعه‌بار (CAPS) — درمان سه‌گانه UFH + استروئید + PLEX/IVIG (MicroPerf 24% · Plt 46k)',
    titleEn:
      'Catastrophic Antiphospholipid Syndrome (CAPS) — Triple Therapy UFH + Steroid + PLEX/IVIG (MicroPerf 24%, Plt 46k)',
    subtitleFa:
      'ضدانعقاد فوری هپارین وریدی (علی‌رغم ترومبوسیتوپنی و aPTT طولانی کاذب) + استروئید پالس + پلاسمافرز/IVIG',
    subtitleEn:
      'Immediate IV UFH Anticoagulation (Despite Thrombocytopenia & Lupus-Anticoagulant aPTT Artifact) + Pulse Steroid + PLEX/IVIG',
    patientProfileFa:
      'زن ۳۹ ساله · لیودو راسموزا، خونریزی آدرنال، AKI و تروپونین بالا طی ۵ روز · Plt 46k · aPTT 44s · LA/aCL/β2GP1+++',
    patientProfileEn:
      '39yo Female · 4-Organ Microthrombosis in 5 Days (Skin/Adrenal/Renal/Heart) · Plt 46k · aPTT 44s · Triple-Positive APS',
    clinicalSummaryFa:
      'بیمار ۳۹ ساله با سابقه لوپوس و آنتی‌بادی‌های سه‌گانه APS مثبت، طی ۵ روز دچار نکروز پوستی لیودو، افت فشار ناشی از انفارکتوس هموراژیک آدرنال، AKI و افزایش تروپونین شده است. پرفیوژن ریزعروقی ۲۴٪، پلاکت 46k/µL و aPTT پایه ۴۴ ثانیه (اثر آزمایشگاهی Lupus Anticoagulant) است.',
    clinicalSummaryEn:
      'A 39-year-old woman with SLE and triple-positive antiphospholipid antibodies develops fulminant livedo necrosis, adrenal infarction, AKI, and troponin elevation over 5 days. Microvascular organ perfusion is 24%, platelets are 46k/µL, and baseline aPTT is 44s.',
    telemetryValues: [
      {
        id: 'microperf',
        labelFa: 'پرفیوژن ریزعروقی اندام',
        labelEn: 'Microvascular Perfusion',
        value: '24',
        unit: '%',
        reference: '74–94',
        status: 'critical',
      },
      {
        id: 'platelets',
        labelFa: 'پلاکت خون (مصرفی)',
        labelEn: 'Platelet Count',
        value: '46',
        unit: 'k/µL',
        reference: '105–155',
        status: 'critical',
      },
      {
        id: 'organs',
        labelFa: 'اندام‌های درگیر (<۷ روز)',
        labelEn: 'Organs Thrombosed',
        value: '4',
        unit: 'organs',
        reference: '≥3 CAPS',
        status: 'critical',
      },
      {
        id: 'aptt',
        labelFa: 'aPTT پایه (اثر LA)',
        labelEn: 'Baseline aPTT (LA)',
        value: '44',
        unit: 'sec',
        reference: 'Use Anti-Xa',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا طولانی‌بودن aPTT پایه (۴۴ ثانیه) و پلاکت پایین (46k) در CAPS نباید مانع شروع فوری هپارین وریدی شود و پایش درست هپارین چیست؟',
    interpretationPromptEn:
      'Why must baseline prolonged aPTT (44s) and thrombocytopenia (46k) NOT delay immediate IV heparin in CAPS, and how is heparin monitored?',
    interpretationOptions: [
      {
        id: 'lupus_anticoagulant_vitro_artifact_prothrombotic_monitor_with_anti_xa',
        isCorrect: true,
        labelFa:
          'طولانی‌شدن aPTT ناشی از آنتی‌بادی Lupus Anticoagulant یک تداخل آزمایشگاهی (in-vitro) است در حالی که بیمار در بدن بشدت ترومبوتیک است؛ هپارین باید بی‌درنگ شروع و با سطح Anti-Xa پایش شود',
        labelEn:
          'Prolonged baseline aPTT from Lupus Anticoagulant is an in-vitro artifact while the patient is hypercoagulable in vivo; start IV UFH immediately and monitor via chromogenic Anti-Xa levels',
        rationaleFa:
          'دقیق است! ترومبوسیتوپنی در CAPS ناشی از مصرف در میکروترومبوز است؛ درمان آن ضدانعقاد + سرکوب ایمنی است و نه قطع هپارین!',
        rationaleEn:
          'Exact! Thrombocytopenia in CAPS reflects microvascular platelet consumption—anticoagulation + triple therapy rescues platelet counts.',
      },
      {
        id: 'patient_is_auto_anticoagulated_avoid_all_heparin_and_transfuse_platelets',
        isCorrect: false,
        labelFa:
          'بیمار به طور خودکار رقیق‌خون است؛ هپارین را ممنوع کنید و پلاکت مکرر تزریق نمایید',
        labelEn:
          'The patient is auto-anticoagulated; withhold all heparin and transfuse repeated platelet packs',
        rationaleFa:
          'تأخیر در ضدانعقاد و تزریق بی‌مورد پلاکت، طوفان ترومبوز چنداندامی CAPS را به مرگ سریع می‌کشاند!',
        rationaleEn:
          'Withholding heparin and fueling microthrombi with platelets accelerates fatal multi-organ infarction!',
      },
      {
        id: 'wait_12_weeks_for_repeat_aps_panel_before_treating',
        isCorrect: false,
        labelFa:
          'صبر ۱۲ هفته‌ای برای تکرار آزمایش آنتی‌فسفولیپید پیش از شروع درمان',
        labelEn:
          'Wait 12 weeks for confirmatory repeat APS antibody testing before initiating therapy',
        rationaleFa:
          'مرگ‌ومیر CAPS درمان‌نشده بیش از ۵۰٪ است و درمان سه‌گانه باید در ساعت نخست آغاز شود.',
        rationaleEn:
          'Untreated CAPS carries >50% acute mortality; triple therapy cannot wait for 12-week confirmation.',
      },
    ],
    strategyPromptFa:
      'استاندارد طلایی «درمان سه‌گانه» (Triple Therapy) برای شکستن طوفان میکروترومبوز CAPS کدام است؟',
    strategyPromptEn:
      'Select the gold-standard Triple Therapy protocol to halt the thrombotic storm of CAPS:',
    strategyOptions: [
      {
        id: 'triple_therapy_iv_ufh_pulse_steroid_plus_plex_or_ivig_and_treat_trigger',
        isCorrect: true,
        labelFa:
          'درمان سه‌گانه هم‌زمان: ۱) هپارین وریدی درمانی (UFH با پایش Anti-Xa) + ۲) پالس متیل‌پردنیزولون وریدی + ۳) پلاسمافرز (PLEX) یا IVIG، همراه با درمان عفونت محرک (و هیدروکورتیزون در نارسایی آدرنال)',
        labelEn:
          'Simultaneous Triple Therapy: 1) Therapeutic IV UFH (Anti-Xa guided) + 2) IV Pulse Methylprednisolone + 3) Plasmapheresis (PLEX) or IVIG, plus trigger eradication & adrenal steroid replacement',
        rationaleFa:
          'انتخاب طلایی! ترکیب سه‌گانه مرگ‌ومیر CAPS را از ~۵۰٪ به زیر ۳۰٪ کاهش می‌دهد و در موارد مقاوم اکولیزوماب/ریتوکسیماب افزوده می‌شود.',
        rationaleEn:
          'Gold standard! Triple therapy slashes CAPS mortality and stops the complement-driven microvascular cascade.',
      },
      {
        id: 'aspirin_monotherapy_and_iv_furosemide',
        isCorrect: false,
        labelFa:
          'تک‌درمانی آسپرین خوراکی ۸۰ mg و فوروزماید وریدی',
        labelEn:
          'Low-dose aspirin monotherapy and IV furosemide',
        rationaleFa:
          'آسپرین تنها توان مهار طوفان ترومبوز و سیتوکین‌های CAPS را ندارد.',
        rationaleEn:
          'Aspirin alone is completely inadequate against CAPS.',
      },
      {
        id: 'start_rivaroxaban_directly_without_steroids_or_plex',
        isCorrect: false,
        labelFa:
          'شروع مستقیم ریواروکسابان خوراکی بدون کورتون و پلاسمافرز',
        labelEn:
          'Start oral rivaroxaban alone without steroids or PLEX/IVIG',
        rationaleFa:
          'DOACها در APS سه‌گانه-مثبت ناکارآمدتر از وارفارین/هپارین هستند و CAPS نیازمند درمان سه‌گانه کامل است.',
        rationaleEn:
          'DOACs fail in triple-positive APS and monotherapy leaves the cytokine/complement storm unchecked.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان هپارین وریدی UFH (پرفیوژن ۷۴–۹۴٪) و بسته پالس استروئید + PLEX/IVIG (بازیابی پلاکت ۱۰۵–۱۵۵k)',
      modeLabelEn:
        'Dual Titration: IV UFH (MicroPerf 74–94%) & Pulse Steroid + PLEX / IVIG (Platelets 105–155k/µL)',
      primaryMetricLabelFa: 'پرفیوژن ریزعروقی ۱۲h',
      primaryMetricLabelEn: '12h MicroPerf',
      primaryMetricShort: 'MicroPerf',
      primaryMetricUnit: '%',
      primaryMetricDecimals: 0,
      primaryAxisMin: 15,
      primaryAxisMax: 100,
      primaryAxisMid: 58,
      baselinePrimaryMetric: 24,
      secondaryMetricLabelFa: 'پلاکت خون ۱۲h',
      secondaryMetricLabelEn: '12h Platelets',
      secondaryMetricShort: 'Plt',
      secondaryMetricUnit: 'k/µL',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 20,
      secondaryAxisMax: 180,
      secondaryAxisMid: 100,
      baselineSecondaryMetric: 46,
      clinicalIndexLabelFa: 'مهار میکروترومبوز',
      clinicalIndexLabelEn: 'CAPS Triple Guard',
      primaryControl: {
        labelFa: 'انفوزیون هپارین وریدی UFH (پایش Anti-Xa)',
        labelEn: 'Therapeutic IV UFH Rate (Anti-Xa Guided)',
        unit: 'U/kg/h',
        min: 0,
        max: 28,
        step: 2,
        initial: 0,
        targetMin: 12,
        targetMax: 20,
        optimal: 16,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'شدت پالس استروئید + PLEX / IVIG',
        labelEn: 'Pulse Steroid + PLEX / IVIG Intensity',
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        initial: 0,
        targetMin: 70,
        targetMax: 95,
        optimal: 85,
        decimals: 0,
      },
      targetPrimaryMin: 74,
      targetPrimaryMax: 94,
      targetSecondaryMin: 105,
      targetSecondaryMax: 155,
      targetGoalFa:
        'بازگرداندن پرفیوژن ریزعروقی به ۷۴–۹۴٪ (UFH 12–20 U/kg/h) و صعود پلاکت مصرفی به ۱۰۵–۱۵۵k با استروئید + PLEX/IVIG ۷۰–۹۵٪',
      targetGoalEn:
        'Restore microvascular perfusion to 74–94% (UFH 12–20 U/kg/h) and recover platelets to 105–155k via 70–95% steroid + PLEX/IVIG',
      lowPrimaryNoteFa:
        'میکروترومبوز چنداندامی فعال است (MicroPerf < 74%)! هپارین UFH (۱۲–۲۰) و درمان سه‌گانه (۷۰–۹۵٪) را تکمیل کنید.',
      lowPrimaryNoteEn:
        'Ongoing multi-organ microthrombosis (MicroPerf < 74%)! Titrate IV UFH (12–20) and triple therapy (70–95%).',
      targetNoteFa:
        'طوفان CAPS مهار شد! جریان ریزعروقی ۷۴–۹۴٪ و پلاکت‌های مصرفی در ۱۰۵–۱۵۵k بدون خونریزی پایدار شدند.',
      targetNoteEn:
        'CAPS storm halted! Microvascular perfusion restored (74–94%) and platelets stabilized at 105–155k without hemorrhage.',
      highPrimaryNoteFa:
        'سقف پرفیوژن (>۹۴٪)! دوزهای درمانی را در محدوده ایمن نگه دارید.',
      highPrimaryNoteEn:
        'Excess ceiling (>94%)! Keep infusion inside therapeutic target.',
      lowSecondaryNoteFa:
        'مصرف پلاکت ادامه دارد (Plt < 105k)! هر دو بازوی هپارین و پلاسمافرز/IVIG را تنظیم کنید.',
      lowSecondaryNoteEn:
        'Persistent platelet consumption (Plt < 105k)! Optimize both IV UFH and PLEX/IVIG.',
      highSecondaryNoteFa:
        'خطر خونریزی یا فشار حجمی (>۱۵۵k/سقف بالا)! شدت هپارین را ≤۲۰ U/kg/h نگه دارید.',
      highSecondaryNoteEn:
        'Over-anticoagulation bleeding risk! Keep IV UFH ≤20 U/kg/h.',
      extraHazardNoteFa:
        'قید ایمنی CAPS فعال شد! UFH > 20 U/kg/h در پلاکت پایین خطر خونریزی آدرنال/مغزی و PLEX/استروئید < ۷۰٪ تداوم ترومبوز ایجاد می‌کند.',
      extraHazardNoteEn:
        'CAPS guardrail! UFH > 20 U/kg/h risks adrenal/intracranial hemorrhage; triple immunomodulation < 70% leaves thrombosis active.',
    },
    reassessmentPromptFa:
      'پس از پایداری کامل بیمار مبتلا به APS سه‌گانه-مثبت (Triple-Positive CAPS)، کدام ضدانعقاد خوراکی بلندمدت هنگام ترخیص الزامی است؟',
    reassessmentPromptEn:
      'Once stabilized for outpatient transition in triple-positive APS/CAPS, which long-term oral anticoagulant is required?',
    reassessmentOptions: [
      {
        id: 'bridge_to_warfarin_vka_target_inr_2_to_3_avoid_doacs',
        isCorrect: true,
        labelFa:
          'پل زدن به وارفارین (VKA با INR هدف ۲–۳ با پایش Anti-Xa/INR معتبر) و پرهیز از DOACها به دلیل نرخ بالای عود ترومبوز شریانی در APS سه‌گانه-مثبت',
        labelEn:
          'Bridge to Warfarin (VKA target INR 2.0–3.0) and avoid DOACs due to high arterial thrombosis recurrence in triple-positive APS',
        rationaleFa:
          'دقیق است! کارآزمایی TRAPS نشان داد ریواروکسابان در APS سه‌گانه-مثبت در مقایسه با وارفارین حوادث شریانی را افزایش می‌دهد.',
        rationaleEn:
          'Exact! Landmark trials demonstrated excessive arterial thromboembolism with DOACs versus Warfarin in triple-positive APS.',
      },
      {
        id: 'switch_to_apixaban_monotherapy_and_stop_monitoring',
        isCorrect: false,
        labelFa:
          'تغییر فوری به آپیکسابان بدون نیاز به پایش INR',
        labelEn:
          'Switch directly to apixaban monotherapy with no INR monitoring',
        rationaleFa:
          'DOACها در CAPS و APS سه‌گانه-مثبت ناکافی بوده و خطر سکته/انفارکتوس مجدد دارند.',
        rationaleEn:
          'DOACs carry high arterial thrombosis failure rates in triple-positive CAPS.',
      },
      {
        id: 'stop_all_anticoagulation_after_14_days',
        isCorrect: false,
        labelFa:
          'قطع کامل ضدانعقاد پس از ۱۴ روز از ترخیص',
        labelEn:
          'Discontinue all anticoagulation 14 days after discharge',
        rationaleFa:
          'قطع ضدانعقاد در سابقه CAPS منجر به عود کشنده میکروترومبوز می‌شود.',
        rationaleEn:
          'Stopping anticoagulation after CAPS invites catastrophic recurrent thrombosis.',
      },
    ],
    pearlFa:
      'قانون طلایی CAPS: درگیری ≥۳ اندام در <۷ روز + aPTT طولانی کاذب ← درمان سه‌گانه فوری (UFH با پایش Anti-Xa + استروئید پالس + PLEX/IVIG) + ترخیص با وارفارین و نه DOAC.',
    pearlEn:
      'CAPS golden rule: ≥3 organs thrombosed in <7d + LA aPTT artifact → immediate Triple Therapy (Anti-Xa UFH + pulse steroid + PLEX/IVIG) + long-term Warfarin over DOACs.',
  },

  hlh_macrophage_activation: {
    id: 'hlh_macrophage_activation',
    code: 'RHEUM-05',
    index: 4,
    category: 'cytokine_hlh',
    primarySystem: 'immune',
    targetAnatomyId: 'spleen',
    targetScale: 'meso',
    titleFa:
      'طوفان سیتوکینی HLH / MAS — ترمز ایمنی دگزامتازون/آناکینرا و جبران فیبرینوژن (Ferritin 24.5k · Fib 78)',
    titleEn:
      'HLH / Macrophage Activation Syndrome (MAS) — Dexamethasone/Anakinra Brake & Fibrinogen Rescue (Ferritin 24.5k, Fib 78)',
    subtitleFa:
      'شکستن طوفان ماکروفاژ-IFNγ با دگزامتازون + آناکینرا/اتوپوزید و کرایوپرسیپیتات علی‌رغم ESR پایین متناقض',
    subtitleEn:
      'Break Macrophage/IFN-γ Storm with Dexamethasone + Anakinra/Etoposide & Cryoprecipitate Despite Paradoxically Low ESR',
    patientProfileFa:
      'بیمار ۲۹ ساله · لوپوس/استیل بالغین · تب ۴۰٫۲°C · فریتین ۲۴,۵۰۰ ng/mL · فیبرینوژن ۷۸ · ESR متناقض ۸ · پان‌سیتوپنی',
    patientProfileEn:
      '29yo · Adult Still / SLE Flare · Temp 40.2°C · Ferritin 24,500 ng/mL · Fibrinogen 78 mg/dL · Paradoxical ESR 8 · Pancytopenia',
    clinicalSummaryFa:
      'بیمار ۲۹ ساله با تب پایدار ۴۰٫۲°C مقاوم به آنتی‌بیوتیک، بزرگی طحال و کبد، تری‌گلیسرید ۴۴۰، پان‌سیتوپنی، فریتین سرم ۲۴,۵۰۰ ng/mL، فیبرینوژن ۷۸ mg/dL و افت متناقض ESR به ۸ mm/h (با وجود CRP بسیار بالا) بستری شده است.',
    clinicalSummaryEn:
      'A 29-year-old with systemic autoimmune flare develops antibiotic-refractory 40.2°C fever, hepatosplenomegaly, pancytopenia, triglycerides 440 mg/dL, serum ferritin 24,500 ng/mL, fibrinogen 78 mg/dL, and a paradoxically dropping ESR (8 mm/h) despite sky-high CRP.',
    telemetryValues: [
      {
        id: 'ferritin',
        labelFa: 'فریتین سرم (طوفان ماکروفاژ)',
        labelEn: 'Serum Ferritin',
        value: '24.5',
        unit: 'k ng/mL',
        reference: '3.0–9.5',
        status: 'critical',
      },
      {
        id: 'fibrinogen',
        labelFa: 'فیبرینوژن پلاسما',
        labelEn: 'Plasma Fibrinogen',
        value: '78',
        unit: 'mg/dL',
        reference: '185–310',
        status: 'critical',
      },
      {
        id: 'esr',
        labelFa: 'ESR (افت متناقض)',
        labelEn: 'ESR (Paradoxical)',
        value: '8',
        unit: 'mm/h',
        reference: 'Consumed Fib',
        status: 'caution',
      },
      {
        id: 'temp',
        labelFa: 'دمای مرکزی (تب مقاوم)',
        labelEn: 'Core Fever',
        value: '40.2',
        unit: '°C',
        reference: '36.5–37.5',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'علت افت متناقض ESR (به ۸ mm/h) در کنار فریتین ۲۴,۵۰۰ در HLH/MAS چیست و چرا نباید درمان را به مشاهده هموفاگوسیتوز در مغز استخوان موکول کرد؟',
    interpretationPromptEn:
      'Why does ESR paradoxically fall (8 mm/h) alongside ferritin 24,500 in HLH/MAS, and why must therapy NOT wait for bone marrow hemophagocytosis?',
    interpretationOptions: [
      {
        id: 'fibrinogen_consumption_drops_esr_and_marrow_lacks_sensitivity_early',
        isCorrect: true,
        labelFa:
          'مصرف شدید فیبرینوژن (<۱۰۰ mg/dL) رولو (Rouleaux) گلبول قرمز را متوقف کرده و ESR را پایین می‌آورد؛ همچنین هموفاگوسیتوز در ۳۰–۴۰٪ نمونه‌های اولیه مغز استخوان دیده نمی‌شود و تأخیر درمان مرگبار است',
        labelEn:
          'Fibrinogen consumption (<100 mg/dL) prevents RBC rouleaux formation and drops ESR despite soaring CRP; bone marrow hemophagocytosis is neither sensitive early nor required—delaying therapy is lethal',
        rationaleFa:
          'دقیق است! ترکیب «تب مقاوم + سقوط فیبرینوژن/ESR + صعود نجومی فریتین» زنگ خطر قطعی HLH/MAS است و امتیاز HScore تشخیص را تأیید می‌کند.',
        rationaleEn:
          'Exact! Falling ESR + dropping fibrinogen + soaring ferritin is the classic MAS/HLH signature; use HScore/HLH criteria and treat immediately.',
      },
      {
        id: 'low_esr_rules_out_systemic_inflammation_treat_fever_with_nsaids_only',
        isCorrect: false,
        labelFa:
          'ESR پایین التهاب شدید را رد می‌کند؛ فقط استامینوفن و ایبوپروفن بدهید',
        labelEn:
          'A low ESR rules out hyperinflammation; treat symptomatically with acetaminophen and ibuprofen',
        rationaleFa:
          'این تله بالینی کلاسیک منجر به نارسایی چنداندامی و DIC کشنده ظرف چند ساعت می‌شود!',
        rationaleEn:
          'Dismissing MAS because of a low ESR is a classic fatal trap leading to fulminant DIC and shock!',
      },
      {
        id: 'isolated_iron_overload_requiring_immediate_phlebotomy',
        isCorrect: false,
        labelFa:
          'هموکروماتوز حاد و اضافه‌بار آهن است؛ بلافاصله فلبوتومی انجام دهید',
        labelEn:
          'Acute iron overload crisis; perform urgent therapeutic phlebotomy',
        rationaleFa:
          'بیمار دچار پان‌سیتوپنی شدید و طوفان سیتوکین ماکروفاژی است؛ فلبوتومی شوک هموراژیک-هیپوولمیک ایجاد می‌کند.',
        rationaleEn:
          'Ferritin >10,000 in pancytopenia reflects macrophage activation, not iron overload—phlebotomy is catastrophic.',
      },
    ],
    strategyPromptFa:
      'بهترین استراتژی اولیه برای مهار طوفان سیتوکینی HLH/MAS همراه با هیپوفیبرینوژنمی شدید چیست؟',
    strategyPromptEn:
      'Select the optimal emergent immunomodulatory and hemostatic strategy for fulminant HLH/MAS:',
    strategyOptions: [
      {
        id: 'iv_dexamethasone_plus_anakinra_or_etoposide_cryoprecipitate_and_trigger_workup',
        isCorrect: true,
        labelFa:
          'شروع فوری دگزامتازون وریدی (یا متیل‌پردنیزولون پالس) + آناکینرا (آنتاگونیست IL-1 در MAS روماتولوژیک) یا اتوپوزید (در HLH اولیه/EBV) + کرایوپرسیپیتات برای فیبرینوژن و جست‌وجوی محرک (EBV/لنفوم)',
        labelEn:
          'Immediate IV dexamethasone (or pulse methylprednisolone) + Anakinra (IL-1 blockade for MAS) or Etoposide (for primary/EBV-HLH) + Cryoprecipitate fibrinogen rescue & trigger workup',
        rationaleFa:
          'انتخاب طلایی! دگزامتازون از سد خونی-مغزی عبور می‌کند، آناکینرا/اتوپوزید فعال‌سازی ماکروفاژ-سلول T را می‌شکند و کرایوپرسیپیتات خونریزی را مهار می‌سازد.',
        rationaleEn:
          'Gold standard! Dexamethasone penetrates the CNS, Anakinra/Etoposide halts macrophage/CD8+ activation, and cryoprecipitate restores fibrinogen.',
      },
      {
        id: 'start_filgrastim_g_csf_alone_and_withhold_steroids',
        isCorrect: false,
        labelFa:
          'تجویز فیلگراستیم (G-CSF) به تنهایی برای نوتروپنی و پرهیز از استروئید',
        labelEn:
          'Give G-CSF monotherapy for neutropenia and withhold all corticosteroids',
        rationaleFa:
          'G-CSF تنها در طوفان فعال ماکروفاژی فعال‌سازی ایمنی را تشدید کرده و طحال را در معرض پارگی قرار می‌دهد!',
        rationaleEn:
          'Unopposed G-CSF during active HLH/MAS can exacerbate cytokine storm and splenic rupture!',
      },
      {
        id: 'high_dose_tnf_alpha_infusion',
        isCorrect: false,
        labelFa:
          'انفوزیون سیتوکین‌های محرک ایمنی (اینترفرون گاما / IL-2)',
        labelEn:
          'Administer immunostimulatory IFN-γ / IL-2 therapy',
        rationaleFa:
          'طوفان HLH دقیقاً ناشی از انفجار IFN-γ است؛ افزودن آن فاجعه ایجاد می‌کند.',
        rationaleEn:
          'HLH is driven by excess IFN-γ; immunostimulation is catastrophically contraindicated.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان ترمز ایمنی دگزامتازون/آناکینرا/اتوپوزید (فریتین ۳٫۰–۹٫۵k) و کرایوپرسیپیتات (فیبرینوژن ۱۸۵–۳۱۰ mg/dL)',
      modeLabelEn:
        'Dual Titration: Dex / Anakinra / Etoposide Brake (Ferritin 3.0–9.5k) & Cryoprecipitate Support (Fib 185–310 mg/dL)',
      primaryMetricLabelFa: 'فریتین سرم ۱۲h',
      primaryMetricLabelEn: '12h Ferritin',
      primaryMetricShort: 'Ferritin',
      primaryMetricUnit: 'k ng/mL',
      primaryMetricDecimals: 1,
      primaryAxisMin: 0.5,
      primaryAxisMax: 28.0,
      primaryAxisMid: 14.2,
      baselinePrimaryMetric: 24.5,
      secondaryMetricLabelFa: 'فیبرینوژن ۱۲h',
      secondaryMetricLabelEn: '12h Fibrinogen',
      secondaryMetricShort: 'Fib',
      secondaryMetricUnit: 'mg/dL',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 40,
      secondaryAxisMax: 360,
      secondaryAxisMid: 200,
      baselineSecondaryMetric: 78,
      clinicalIndexLabelFa: 'مهار طوفان HLH',
      clinicalIndexLabelEn: 'Macrophage Brake',
      primaryControl: {
        labelFa: 'شدت ترمز ایمنی (دگزامتازون + آناکینرا / اتوپوزید)',
        labelEn: 'Immune Brake (Dexamethasone + Anakinra / Etoposide)',
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        initial: 0,
        targetMin: 70,
        targetMax: 95,
        optimal: 85,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'جبران کرایوپرسیپیتات و حمایت اندامی',
        labelEn: 'Cryoprecipitate & Organ Support',
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        initial: 0,
        targetMin: 65,
        targetMax: 90,
        optimal: 80,
        decimals: 0,
      },
      targetPrimaryMin: 3.0,
      targetPrimaryMax: 9.5,
      targetSecondaryMin: 185,
      targetSecondaryMax: 310,
      targetGoalFa:
        'کاهش طوفان فریتین به ۳٫۰–۹٫۵k ng/mL (ترمز ایمنی ۷۰–۹۵٪) و بازیابی فیبرینوژن پلاسما به ۱۸۵–۳۱۰ mg/dL (کرایوپرسیپیتات ۶۵–۹۰٪)',
      targetGoalEn:
        'Lower ferritin storm to 3.0–9.5k ng/mL (70–95% immune brake) and restore plasma fibrinogen to 185–310 mg/dL (65–90% cryo support)',
      lowPrimaryNoteFa:
        'سرکوب افراطی/سقوط شدید یا نارسایی کبدی ناگهانی (<۳٫۰k) در فاز حاد — تعدیل دوز برای جلوگیری از عفونت قارچی/فرصت‌طلب!',
      lowPrimaryNoteEn:
        'Excessive marrow suppression (<3.0k target window)! Keep dosing balanced to avoid neutropenic fungal sepsis.',
      targetNoteFa:
        'طوفان سیتوکین ماکروفاژی خاموش شد! فریتین در مسیر نزولی ایمن (۳٫۰–۹٫۵k) و فیبرینوژن در ۱۸۵–۳۱۰ mg/dL تثبیت شده است.',
      targetNoteEn:
        'Macrophage storm extinguished! Ferritin is clearing safely (3.0–9.5k) and fibrinogen is restored to 185–310 mg/dL.',
      highPrimaryNoteFa:
        'طوفان HLH/MAS فعال است (Ferritin > 9.5k)! شدت دگزامتازون و آناکینرا/اتوپوزید را به ۷۰–۹۵٪ برسانید.',
      highPrimaryNoteEn:
        'Hyperinflammation persists (Ferritin > 9.5k)! Advance dexamethasone + anakinra/etoposide to 70–95%.',
      lowSecondaryNoteFa:
        'هیپوفیبرینوژنمی و خطر خونریزی DIC (Fib < 185)! کرایوپرسیپیتات و حمایت را به ۶۵–۹۰٪ برسانید.',
      lowSecondaryNoteEn:
        'Hypofibrinogenemic bleeding risk (Fib < 185 mg/dL)! Advance cryoprecipitate & organ support to 65–90%.',
      highSecondaryNoteFa:
        'بار ترومبوز/کرایو بالا (>۳۱۰ mg/dL)! حمایت کرایوپرسیپیتات را زیر ۹۰٪ تعدیل کنید.',
      highSecondaryNoteEn:
        'Excess cryoprecipitate (>310 mg/dL)! Moderate cryo support ≤90%.',
      extraHazardNoteFa:
        'قید ایمنی HLH فعال شد! ترمز ایمنی >۹۵٪ ریسک سپسیس کشنده و <۷۰٪ تداوم طوفان ماکروفاژی و پارگی طحال دارد.',
      extraHazardNoteEn:
        'HLH guardrail! Immune brake > 95% risks opportunistic sepsis; < 70% leaves macrophage storm and DIC active.',
    },
    reassessmentPromptFa:
      'پس از پاسخ اولیه به دگزامتازون و آناکینرا، کدام پایش روزانه در بخش مراقبت‌های ویژه برای جلوگیری از عوارض کشنده HLH ضروری است؟',
    reassessmentPromptEn:
      'Following initial response on dexamethasone and anakinra/etoposide, what daily ICU surveillance prevents late HLH mortality?',
    reassessmentOptions: [
      {
        id: 'monitor_ebv_cmv_pcr_pjp_antifungal_prophylaxis_and_serial_ferritin_fib',
        isCorrect: true,
        labelFa:
          'پایش سریالی فریتین، فیبرینوژن و آنزیم‌های کبدی + بررسی ویروس‌های محرک (EBV/CMV PCR) و پروفیلاکسی PJP و ضدقارچ در سرکوب طولانی ایمنی',
        labelEn:
          'Serial ferritin, fibrinogen & LFTs + viral trigger surveillance (EBV/CMV PCR) and PJP/antifungal prophylaxis during prolonged immune suppression',
        rationaleFa:
          'دقیق است! پایش روند فریتین و فیبرینوژن عود زودهنگام MAS را آشکار می‌کند و پروفیلاکسی فرصت‌طلب ایمنی بیمار را تضمین می‌نماید.',
        rationaleEn:
          'Exact! Ferritin/fibrinogen trends catch early MAS relapse while viral/PJP/fungal surveillance protects the immunosuppressed host.',
      },
      {
        id: 'stop_all_steroids_abruptly_on_day_3_once_fever_breaks',
        isCorrect: false,
        labelFa:
          'قطع ناگهانی کورتون در روز سوم بلافاصله پس از قطع تب',
        labelEn:
          'Abruptly stop all steroids on Day 3 as soon as fever resolves',
        rationaleFa:
          'قطع ناگهانی درمان در روز سوم باعث بازگشت انفجاری طوفان HLH می‌شود؛ کاهش دوز باید آهسته و هدایت‌شده با آزمایش‌ها باشد.',
        rationaleEn:
          'Abrupt withdrawal causes fulminant rebound MAS; taper slowly guided by ferritin and cell counts.',
      },
      {
        id: 'perform_routine_splenectomy_on_day_4',
        isCorrect: false,
        labelFa:
          'جراحی روتین طحال‌برداری در روز چهارم در تمام بیماران HLH',
        labelEn:
          'Perform routine emergency splenectomy on Day 4 for all HLH patients',
        rationaleFa:
          'اسپلنکتومی روتین در بیمار پان‌سیتوپنیک با اختلال انعقادی خطر خونریزی و سپسیس را به شدت بالا می‌برد.',
        rationaleEn:
          'Routine splenectomy carries extreme bleeding and sepsis morbidity without curing systemic cytokine storm.',
      },
    ],
    pearlFa:
      'قانون طلایی HLH/MAS: تب مقاوم + پان‌سیتوپنی + فریتین نجومی + افت متناقض فیبرینوژن/ESR ← درمان فوری دگزامتازون + آناکینرا/اتوپوزید + کرایوپرسیپیتات بدون انتظار برای بیوپسی مغز استخوان.',
    pearlEn:
      'HLH/MAS golden rule: refractory fever + pancytopenia + soaring ferritin + paradoxical low ESR/fibrinogen → immediate dexamethasone + anakinra/etoposide + cryoprecipitate without marrow delay.',
  },
};

export const AUTOIMMUNE_RHEUM_CASE_LIST: readonly AutoimmuneRheumCaseSpec[] =
  AUTOIMMUNE_RHEUM_CASE_IDS.map((id) => AUTOIMMUNE_RHEUM_CASES[id]);

export function getAutoimmuneRheumCaseSpec(
  caseId: AutoimmuneRheumCaseId,
): AutoimmuneRheumCaseSpec {
  return AUTOIMMUNE_RHEUM_CASES[caseId];
}

export function createInitialClinicalAutoimmuneRheumState(): ClinicalAutoimmuneRheumState {
  return {
    view: 'hub',
    activeCaseId: null,
    activeRun: null,
    lastResult: null,
    caseResults: {},
  };
}

function roundTo(val: number, decimals: number): number {
  const safe = Number.isFinite(val) ? val : 0;
  const factor = Math.pow(10, Math.max(0, Math.floor(decimals)));
  return Math.round(safe * factor) / factor;
}

function clampControlValue(
  ctrl: AutoimmuneRheumControlSpec,
  rawValue: number,
): number {
  const safe = Number.isFinite(rawValue) ? rawValue : ctrl.initial;
  const clamped = Math.max(ctrl.min, Math.min(ctrl.max, safe));
  const stepped =
    ctrl.min + Math.round((clamped - ctrl.min) / ctrl.step) * ctrl.step;
  return roundTo(Math.max(ctrl.min, Math.min(ctrl.max, stepped)), ctrl.decimals);
}

export function simulateAutoimmuneRheumTelemetry(
  spec: AutoimmuneRheumCaseSpec,
  rawPrimary: number,
  rawSecondary: number,
): AutoimmuneRheumTelemetrySimulation {
  const primaryControlValue = clampControlValue(
    spec.titration.primaryControl,
    rawPrimary,
  );
  const secondaryControlValue = clampControlValue(
    spec.titration.secondaryControl,
    rawSecondary,
  );

  let predictedPrimaryMetric = spec.titration.baselinePrimaryMetric;
  let predictedSecondaryMetric = spec.titration.baselineSecondaryMetric;
  let clinicalIndexText = 'Stable';
  let extraHazard = false;

  if (spec.id === 'sjs_ten_epidermal_necrolysis') {
    // Primary: Burn-ICU Barrier, Wound & Ocular Protocol (0..100 %, opt 85)
    // Secondary: Balanced SJS/TEN Crystalloid Rate (0..400 mL/h, opt 200)
    const barrierGain = (Math.min(95, primaryControlValue) / 85) * 44;
    const perfusionSupport = (Math.min(275, secondaryControlValue) / 200) * 10;
    const edemaPenalty =
      secondaryControlValue > 275 ? (secondaryControlValue - 275) * 0.08 : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(
        20,
        Math.min(100, 32 + barrierGain + perfusionSupport - edemaPenalty),
      ),
      0,
    );
    // At opt (85, 200): 32 + 44 + 10 - 0 = 86 % (target 74–94)

    const fluidGain =
      secondaryControlValue <= 200
        ? (secondaryControlValue / 200) * 0.7
        : 0.7 + (secondaryControlValue - 200) * 0.005;
    const barrierBonus = primaryControlValue >= 70 ? 0.1 : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(0.0, Math.min(2.8, 0.4 + fluidGain + barrierBonus)),
      1,
    );
    // At opt (85, 200): 0.4 + 0.7 + 0.1 = 1.2 mL/kg/h (target 0.8–1.6)

    clinicalIndexText =
      secondaryControlValue > 275 || predictedSecondaryMetric > 1.6
        ? 'FLUID CREEP EDEMA!'
        : predictedPrimaryMetric < 74
          ? 'BARRIER / CORNEA RISK!'
          : predictedSecondaryMetric < 0.8
            ? 'TRANSEPIDERMAL OLIGURIA!'
            : primaryControlValue > 95
              ? 'EXCESS MANIPULATION!'
              : 'Barrier & Renal Safe';

    extraHazard =
      primaryControlValue < 70 ||
      primaryControlValue > 95 ||
      secondaryControlValue < 150 ||
      secondaryControlValue > 275;
  } else if (spec.id === 'scleroderma_renal_crisis') {
    // Primary: Short-Acting Captopril Dose (0..450 mg/d, opt 225)
    // Secondary: Guarded Microvascular & Renal Volume Support (0..100 %, opt 75)
    const aceDrop =
      primaryControlValue <= 225
        ? (primaryControlValue / 225) * 54
        : 54 + (primaryControlValue - 225) * 0.16;

    predictedPrimaryMetric = roundTo(
      Math.max(55, Math.min(165, 148 - aceDrop)),
      0,
    );
    // At opt (225, 75): 148 - 54 = 94 mmHg (target 84–104)

    const acePerf =
      primaryControlValue <= 225
        ? (primaryControlValue / 225) * 24
        : 24 - (primaryControlValue - 225) * 0.1;
    const volPerf = (Math.min(90, secondaryControlValue) / 75) * 10;

    predictedSecondaryMetric = roundTo(
      Math.max(10, Math.min(80, 22 + acePerf + volPerf)),
      0,
    );
    // At opt (225, 75): 22 + 24 + 10 = 56 mL/min (target 44–66)

    clinicalIndexText =
      primaryControlValue > 300 || predictedPrimaryMetric < 84
        ? 'ISCHEMIC HYPOTENSION!'
        : predictedPrimaryMetric > 104
          ? 'RENIN HTN STORM!'
          : predictedSecondaryMetric < 44
            ? 'GLOMERULAR ISCHEMIA!'
            : secondaryControlValue > 90
              ? 'VOLUME OVERLOAD!'
              : 'Renin Axis Controlled';

    extraHazard =
      primaryControlValue < 150 ||
      primaryControlValue > 300 ||
      secondaryControlValue < 60 ||
      secondaryControlValue > 90;
  } else if (spec.id === 'anca_dah_pulmonary_renal') {
    // Primary: Pulse Methylpred + Rituximab / PLEX Intensity (0..100 %, opt 85)
    // Secondary: Lung-Protective PEEP (4..18 cmH2O, opt 11)
    const immGain = (Math.min(95, primaryControlValue) / 85) * 78;
    const peepGain =
      secondaryControlValue <= 11
        ? ((secondaryControlValue - 4) / 7) * 68
        : 68 - (secondaryControlValue - 11) * 14;

    predictedPrimaryMetric = roundTo(
      Math.max(80, Math.min(360, 128 + immGain + peepGain)),
      0,
    );
    // At opt (85, 11): 128 + 78 + 68 = 274 mmHg (target 230–320)

    const hemGain = (Math.min(95, primaryControlValue) / 85) * 48;
    const peepTamponade =
      secondaryControlValue <= 13
        ? (Math.min(11, secondaryControlValue) / 11) * 12
        : 12 - (secondaryControlValue - 13) * 4;

    predictedSecondaryMetric = roundTo(
      Math.max(15, Math.min(100, 26 + hemGain + peepTamponade)),
      0,
    );
    // At opt (85, 11): 26 + 48 + 12 = 86 % (target 76–96)

    clinicalIndexText =
      secondaryControlValue > 13
        ? 'BAROTRAUMA RISK!'
        : predictedPrimaryMetric < 230
          ? 'ALVEOLAR HYPOXEMIA!'
          : predictedSecondaryMetric < 76
            ? 'ACTIVE CAPILLARITIS!'
            : primaryControlValue > 95
              ? 'INFECTION RISK!'
              : 'Capillaritis Quieted';

    extraHazard =
      primaryControlValue < 70 ||
      primaryControlValue > 95 ||
      secondaryControlValue < 9 ||
      secondaryControlValue > 13;
  } else if (spec.id === 'catastrophic_antiphospholipid_caps') {
    // Primary: Therapeutic IV UFH Rate (0..28 U/kg/h, opt 16)
    // Secondary: Pulse Steroid + PLEX / IVIG Intensity (0..100 %, opt 85)
    const ufhGain =
      primaryControlValue <= 16
        ? (primaryControlValue / 16) * 38
        : 38 - (primaryControlValue - 16) * 1.8;
    const tripleGain = (Math.min(95, secondaryControlValue) / 85) * 24;

    predictedPrimaryMetric = roundTo(
      Math.max(15, Math.min(100, 24 + ufhGain + tripleGain)),
      0,
    );
    // At opt (16, 85): 24 + 38 + 24 = 86 % (target 74–94)

    const pltGain =
      (Math.min(20, primaryControlValue) / 16) * 44 +
      (Math.min(95, secondaryControlValue) / 85) * 38;
    const bleedPenalty =
      primaryControlValue > 20 ? (primaryControlValue - 20) * 5 : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(20, Math.min(180, 46 + pltGain - bleedPenalty)),
      0,
    );
    // At opt (16, 85): 46 + 44 + 38 - 0 = 128 k/µL (target 105–155)

    clinicalIndexText =
      primaryControlValue > 20
        ? 'HEMORRHAGE HAZARD!'
        : predictedPrimaryMetric < 74
          ? 'MICROTHROMBOSIS!'
          : predictedSecondaryMetric < 105
            ? 'PLATELET CONSUMPTION!'
            : secondaryControlValue > 95
              ? 'INFUSION OVERLOAD!'
              : 'CAPS Storm Halted';

    extraHazard =
      primaryControlValue < 12 ||
      primaryControlValue > 20 ||
      secondaryControlValue < 70 ||
      secondaryControlValue > 95;
  } else {
    // hlh_macrophage_activation
    // Primary: Immune Brake (Dexamethasone + Anakinra / Etoposide) (0..100 %, opt 85)
    // Secondary: Cryoprecipitate & Organ Support (0..100 %, opt 80)
    const ferritinDrop =
      (Math.min(95, primaryControlValue) / 85) * 16.5 +
      (Math.min(90, secondaryControlValue) / 80) * 1.8;

    predictedPrimaryMetric = roundTo(
      Math.max(0.5, Math.min(28.0, 24.5 - ferritinDrop)),
      1,
    );
    // At opt (85, 80): 24.5 - 16.5 - 1.8 = 6.2 k ng/mL (target 3.0–9.5)

    const immFibSave = (Math.min(95, primaryControlValue) / 85) * 62;
    const cryoGain = (Math.min(90, secondaryControlValue) / 80) * 105;

    predictedSecondaryMetric = roundTo(
      Math.max(40, Math.min(360, 78 + immFibSave + cryoGain)),
      0,
    );
    // At opt (85, 80): 78 + 62 + 105 = 245 mg/dL (target 185–310)

    clinicalIndexText =
      primaryControlValue > 95
        ? 'OPPORTUNISTIC SEPSIS!'
        : predictedPrimaryMetric > 9.5
          ? 'MACROPHAGE STORM!'
          : predictedSecondaryMetric < 185
            ? 'DIC HYPOFIBRINOGEN!'
            : secondaryControlValue > 90
              ? 'CRYO EXCESS!'
              : 'MAS / HLH Quieted';

    extraHazard =
      primaryControlValue < 70 ||
      primaryControlValue > 95 ||
      secondaryControlValue < 65 ||
      secondaryControlValue > 90;
  }

  let primaryZone: RheumPrimaryZone = 'target';
  if (predictedPrimaryMetric < spec.titration.targetPrimaryMin) {
    primaryZone = 'low_hazard';
  } else if (predictedPrimaryMetric > spec.titration.targetPrimaryMax) {
    primaryZone = 'high_hazard';
  }

  let secondaryZone: RheumSecondaryZone = 'target';
  if (predictedSecondaryMetric < spec.titration.targetSecondaryMin) {
    secondaryZone = 'low_hazard';
  } else if (predictedSecondaryMetric > spec.titration.targetSecondaryMax) {
    secondaryZone = 'high_hazard';
  }

  const isWithinSafeWindow =
    primaryZone === 'target' && secondaryZone === 'target' && !extraHazard;
  const patientUnstable = !isWithinSafeWindow;

  const pSpan = Math.max(
    0.01,
    spec.titration.primaryControl.max - spec.titration.primaryControl.min,
  );
  const sSpan = Math.max(
    0.01,
    spec.titration.secondaryControl.max - spec.titration.secondaryControl.min,
  );
  const pErr =
    Math.abs(primaryControlValue - spec.titration.primaryControl.optimal) /
    pSpan;
  const sErr =
    Math.abs(secondaryControlValue - spec.titration.secondaryControl.optimal) /
    sSpan;
  const precisionPercent = Math.max(
    25,
    Math.min(100, Math.round(100 - (pErr * 58 + sErr * 48))),
  );

  // Deterministic 12-hour dual-channel telemetry trajectories (25 samples: 0h..12h)
  const primaryPoints: { h: number; value: number }[] = [];
  const secondaryPoints: { h: number; value: number }[] = [];
  const baseP = spec.titration.baselinePrimaryMetric;
  const baseS = spec.titration.baselineSecondaryMetric;
  const pMin = spec.titration.primaryAxisMin;
  const pMax = spec.titration.primaryAxisMax;
  const sMin = spec.titration.secondaryAxisMin;
  const sMax = spec.titration.secondaryAxisMax;

  for (let i = 0; i <= 24; i += 1) {
    const h = i * 0.5;
    const progress = h / 12;
    const easeP = 1 - Math.exp(-3.1 * progress);
    const waveP =
      Math.sin(progress * Math.PI * 3) * (pMax - pMin) * 0.012 * progress;
    const instantP = baseP + (predictedPrimaryMetric - baseP) * easeP + waveP;
    primaryPoints.push({
      h: roundTo(h, 2),
      value: roundTo(
        Math.max(pMin, Math.min(pMax, instantP)),
        spec.titration.primaryMetricDecimals + 1,
      ),
    });

    const easeS = 1 - Math.exp(-3.4 * progress);
    const waveS =
      Math.cos(progress * Math.PI * 3.5) * (sMax - sMin) * 0.014 * progress;
    const instantS = baseS + (predictedSecondaryMetric - baseS) * easeS + waveS;
    secondaryPoints.push({
      h: roundTo(h, 2),
      value: roundTo(
        Math.max(sMin, Math.min(sMax, instantS)),
        spec.titration.secondaryMetricDecimals + 1,
      ),
    });
  }

  return {
    primaryControlValue,
    secondaryControlValue,
    predictedPrimaryMetric,
    predictedSecondaryMetric,
    clinicalIndexText,
    primaryZone,
    secondaryZone,
    extraHazard,
    patientUnstable,
    isWithinSafeWindow,
    precisionPercent,
    primaryPoints,
    secondaryPoints,
  };
}

export function openAutoimmuneRheumCase(
  state: ClinicalAutoimmuneRheumState,
  caseId: AutoimmuneRheumCaseId,
): ClinicalAutoimmuneRheumState {
  const spec = getAutoimmuneRheumCaseSpec(caseId);
  return {
    ...state,
    view: 'case_active',
    activeCaseId: caseId,
    lastResult: null,
    activeRun: {
      caseId,
      step: 'interpretation',
      attemptedInterpretationIds: [],
      attemptedStrategyIds: [],
      attemptedReassessmentIds: [],
      selectedPrimary: spec.titration.primaryControl.initial,
      selectedSecondary: spec.titration.secondaryControl.initial,
      selectedReassessmentId: null,
      diagnosticMistakes: 0,
      titrationMistakes: 0,
      feedbackType: null,
      feedbackFa: '',
      feedbackEn: '',
      elapsedSeconds: 0,
    },
  };
}

export function submitAutoimmuneRheumInterpretation(
  state: ClinicalAutoimmuneRheumState,
  optionId: string,
): ClinicalAutoimmuneRheumState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getAutoimmuneRheumCaseSpec(run.caseId);
  const option = spec.interpretationOptions.find(
    (item) => item.id === optionId,
  );
  if (!option) return state;

  if (option.isCorrect) {
    return {
      ...state,
      activeRun: {
        ...run,
        step: 'strategy',
        attemptedInterpretationIds: run.attemptedInterpretationIds.includes(
          optionId,
        )
          ? run.attemptedInterpretationIds
          : [...run.attemptedInterpretationIds, optionId],
        feedbackType: 'correct',
        feedbackFa: option.rationaleFa,
        feedbackEn: option.rationaleEn,
      },
    };
  }

  const alreadyTried = run.attemptedInterpretationIds.includes(optionId);
  return {
    ...state,
    activeRun: {
      ...run,
      attemptedInterpretationIds: alreadyTried
        ? run.attemptedInterpretationIds
        : [...run.attemptedInterpretationIds, optionId],
      diagnosticMistakes: alreadyTried
        ? run.diagnosticMistakes
        : run.diagnosticMistakes + 1,
      feedbackType: 'error',
      feedbackFa: option.rationaleFa,
      feedbackEn: option.rationaleEn,
    },
  };
}

export function submitAutoimmuneRheumStrategy(
  state: ClinicalAutoimmuneRheumState,
  optionId: string,
): ClinicalAutoimmuneRheumState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getAutoimmuneRheumCaseSpec(run.caseId);
  const option = spec.strategyOptions.find((item) => item.id === optionId);
  if (!option) return state;

  if (option.isCorrect) {
    return {
      ...state,
      activeRun: {
        ...run,
        step: 'stabilization',
        attemptedStrategyIds: run.attemptedStrategyIds.includes(optionId)
          ? run.attemptedStrategyIds
          : [...run.attemptedStrategyIds, optionId],
        feedbackType: 'correct',
        feedbackFa: option.rationaleFa,
        feedbackEn: option.rationaleEn,
      },
    };
  }

  const alreadyTried = run.attemptedStrategyIds.includes(optionId);
  return {
    ...state,
    activeRun: {
      ...run,
      attemptedStrategyIds: alreadyTried
        ? run.attemptedStrategyIds
        : [...run.attemptedStrategyIds, optionId],
      diagnosticMistakes: alreadyTried
        ? run.diagnosticMistakes
        : run.diagnosticMistakes + 1,
      feedbackType: 'error',
      feedbackFa: option.rationaleFa,
      feedbackEn: option.rationaleEn,
    },
  };
}

export function setAutoimmuneRheumPrimary(
  state: ClinicalAutoimmuneRheumState,
  rawValue: number,
): ClinicalAutoimmuneRheumState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getAutoimmuneRheumCaseSpec(run.caseId);
  const nextVal = clampControlValue(spec.titration.primaryControl, rawValue);
  if (nextVal === run.selectedPrimary) return state;

  return {
    ...state,
    activeRun: {
      ...run,
      selectedPrimary: nextVal,
    },
  };
}

export function setAutoimmuneRheumSecondary(
  state: ClinicalAutoimmuneRheumState,
  rawValue: number,
): ClinicalAutoimmuneRheumState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getAutoimmuneRheumCaseSpec(run.caseId);
  const nextVal = clampControlValue(spec.titration.secondaryControl, rawValue);
  if (nextVal === run.selectedSecondary) return state;

  return {
    ...state,
    activeRun: {
      ...run,
      selectedSecondary: nextVal,
    },
  };
}

export function selectAutoimmuneRheumReassessment(
  state: ClinicalAutoimmuneRheumState,
  optionId: string,
): ClinicalAutoimmuneRheumState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getAutoimmuneRheumCaseSpec(run.caseId);
  if (!spec.reassessmentOptions.some((item) => item.id === optionId)) {
    return state;
  }
  return {
    ...state,
    activeRun: {
      ...run,
      selectedReassessmentId: optionId,
    },
  };
}

export function submitAutoimmuneRheumStabilization(
  state: ClinicalAutoimmuneRheumState,
): ClinicalAutoimmuneRheumState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }

  const spec = getAutoimmuneRheumCaseSpec(run.caseId);
  const sim = simulateAutoimmuneRheumTelemetry(
    spec,
    run.selectedPrimary,
    run.selectedSecondary,
  );

  if (!sim.isWithinSafeWindow) {
    let feedbackFa = spec.titration.targetGoalFa;
    let feedbackEn = spec.titration.targetGoalEn;

    if (sim.primaryZone === 'high_hazard') {
      feedbackFa = spec.titration.highPrimaryNoteFa;
      feedbackEn = spec.titration.highPrimaryNoteEn;
    } else if (sim.primaryZone === 'low_hazard') {
      feedbackFa = spec.titration.lowPrimaryNoteFa;
      feedbackEn = spec.titration.lowPrimaryNoteEn;
    } else if (sim.secondaryZone === 'low_hazard') {
      feedbackFa = spec.titration.lowSecondaryNoteFa;
      feedbackEn = spec.titration.lowSecondaryNoteEn;
    } else if (sim.secondaryZone === 'high_hazard') {
      feedbackFa = spec.titration.highSecondaryNoteFa;
      feedbackEn = spec.titration.highSecondaryNoteEn;
    } else if (sim.extraHazard) {
      feedbackFa = spec.titration.extraHazardNoteFa;
      feedbackEn = spec.titration.extraHazardNoteEn;
    }

    return {
      ...state,
      activeRun: {
        ...run,
        titrationMistakes: run.titrationMistakes + 1,
        feedbackType: 'error',
        feedbackFa,
        feedbackEn,
      },
    };
  }

  if (!run.selectedReassessmentId) {
    return {
      ...state,
      activeRun: {
        ...run,
        feedbackType: 'info',
        feedbackFa:
          'هر دو کانال ایمونولوژیک و اندامی در محدوده ایمن تثبیت شدند! پیش از ثبت نهایی، اقدام پیگیری بالینی را انتخاب کنید.',
        feedbackEn:
          'Both autoimmune and organ telemetry channels are inside the safe window! Select the bedside follow-up action before confirming.',
      },
    };
  }

  const reassessment = spec.reassessmentOptions.find(
    (item) => item.id === run.selectedReassessmentId,
  );
  if (!reassessment) return state;

  if (!reassessment.isCorrect) {
    const alreadyTried = run.attemptedReassessmentIds.includes(reassessment.id);
    return {
      ...state,
      activeRun: {
        ...run,
        attemptedReassessmentIds: alreadyTried
          ? run.attemptedReassessmentIds
          : [...run.attemptedReassessmentIds, reassessment.id],
        diagnosticMistakes: alreadyTried
          ? run.diagnosticMistakes
          : run.diagnosticMistakes + 1,
        feedbackType: 'error',
        feedbackFa: reassessment.rationaleFa,
        feedbackEn: reassessment.rationaleEn,
      },
    };
  }

  const totalMistakes = run.diagnosticMistakes + run.titrationMistakes;
  const interpretationAccuracyPercent = Math.max(
    40,
    Math.min(100, Math.round(100 - run.diagnosticMistakes * 16)),
  );
  const stabilizationPrecisionPercent = Math.max(
    45,
    Math.min(
      100,
      Math.round(sim.precisionPercent - run.titrationMistakes * 12),
    ),
  );
  const timeBonus = Math.max(0, 120 - Math.floor(run.elapsedSeconds * 0.8));
  const rawScore =
    560 +
    Math.round(interpretationAccuracyPercent * 1.8) +
    Math.round(stabilizationPrecisionPercent * 1.4) +
    timeBonus -
    totalMistakes * 65;
  const score = Math.max(250, Math.min(1000, rawScore));

  let stars: 1 | 2 | 3 = 1;
  if (totalMistakes === 0 && stabilizationPrecisionPercent >= 85) {
    stars = 3;
  } else if (totalMistakes <= 2 && interpretationAccuracyPercent >= 70) {
    stars = 2;
  }

  const result: AutoimmuneRheumCaseResult = {
    caseId: run.caseId,
    score,
    stars,
    diagnosticMistakes: run.diagnosticMistakes,
    titrationMistakes: run.titrationMistakes,
    interpretationAccuracyPercent,
    stabilizationPrecisionPercent,
    finalPrimaryValue: sim.predictedPrimaryMetric,
    finalPrimaryLabel: spec.titration.primaryMetricShort,
    finalPrimaryUnit: spec.titration.primaryMetricUnit,
    finalSecondaryValue: sim.predictedSecondaryMetric,
    finalSecondaryLabel: spec.titration.secondaryMetricShort,
    finalSecondaryUnit: spec.titration.secondaryMetricUnit,
    elapsedSeconds: run.elapsedSeconds,
  };

  const prevBest = state.caseResults[run.caseId];
  const mergedBest: AutoimmuneRheumCaseResult =
    prevBest && prevBest.score > result.score ? prevBest : result;

  return {
    ...state,
    view: 'case_debrief',
    activeRun: null,
    lastResult: result,
    caseResults: {
      ...state.caseResults,
      [run.caseId]: mergedBest,
    },
  };
}

export function tickAutoimmuneRheumCase(
  state: ClinicalAutoimmuneRheumState,
  deltaSeconds: number,
): ClinicalAutoimmuneRheumState {
  if (
    state.view !== 'case_active' ||
    !state.activeRun ||
    !Number.isFinite(deltaSeconds) ||
    deltaSeconds <= 0
  ) {
    return state;
  }
  return {
    ...state,
    activeRun: {
      ...state.activeRun,
      elapsedSeconds: Math.min(
        3600,
        state.activeRun.elapsedSeconds + deltaSeconds,
      ),
    },
  };
}

export function returnToAutoimmuneRheumHub(
  state: ClinicalAutoimmuneRheumState,
): ClinicalAutoimmuneRheumState {
  if (
    state.view === 'hub' &&
    state.activeCaseId === null &&
    state.activeRun === null &&
    state.lastResult === null
  ) {
    return state;
  }
  return {
    ...state,
    view: 'hub',
    activeCaseId: null,
    activeRun: null,
    lastResult: null,
  };
}

export function openAutoimmuneRheumCompleteView(
  state: ClinicalAutoimmuneRheumState,
): ClinicalAutoimmuneRheumState {
  const summary = computeClinicalAutoimmuneRheumSummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalAutoimmuneRheumSummary(
  state: ClinicalAutoimmuneRheumState,
): ClinicalAutoimmuneRheumSummary {
  const totalCases = AUTOIMMUNE_RHEUM_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let stabPrecSum = 0;

  for (const id of AUTOIMMUNE_RHEUM_CASE_IDS) {
    const res = state.caseResults[id];
    if (res) {
      completedCount += 1;
      totalStars += res.stars;
      totalScore += res.score;
      interpAccSum += res.interpretationAccuracyPercent;
      stabPrecSum += res.stabilizationPrecisionPercent;
    }
  }

  const averageInterpretationAccuracy =
    completedCount > 0 ? Math.round(interpAccSum / completedCount) : 0;
  const averageStabilizationPrecision =
    completedCount > 0 ? Math.round(stabPrecSum / completedCount) : 0;
  const isComplete = completedCount === totalCases;

  let rank: AutoimmuneRheumRank = 'rheum_intern';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'chief_clinical_immunologist';
  } else if (isComplete && totalStars >= 11) {
    rank = 'vasculitis_specialist';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'autoimmune_fellow';
  }

  return {
    completedCount,
    totalCases,
    isComplete,
    totalStars,
    maxStars,
    totalScore,
    averageInterpretationAccuracy,
    averageStabilizationPrecision,
    rank,
  };
}
