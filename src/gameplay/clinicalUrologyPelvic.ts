import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const UROLOGY_PELVIC_CASE_IDS = [
  'obstructive_pyonephrosis_urosepsis',
  'ruptured_ectopic_hemoperitoneum',
  'ovarian_torsion_ischemia',
  'fournier_necrotizing_gangrene',
  'ischemic_low_flow_priapism',
] as const;

export type UrologyPelvicCaseId = (typeof UROLOGY_PELVIC_CASE_IDS)[number];

export type UrologyPelvicCategory =
  | 'obstructive_urosepsis'
  | 'pelvic_hemorrhage'
  | 'gonadal_ischemia'
  | 'necrotizing_pelvic';

export type UrologyPelvicFilterCategory = 'all' | UrologyPelvicCategory;

export type UrologyPelvicView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type UrologyPelvicStep =
  | 'interpretation'
  | 'strategy'
  | 'stabilization';

export type UrologyPelvicPrimaryZone =
  | 'low_hazard'
  | 'target'
  | 'high_hazard';

export type UrologyPelvicSecondaryZone =
  | 'low_hazard'
  | 'target'
  | 'high_hazard';

export type UrologyPelvicRank =
  | 'uro_pelvic_resident'
  | 'acute_pelvic_fellow'
  | 'uro_surgical_director'
  | 'chief_urology_pelvic_specialist';

export interface UrologyPelvicTelemetryMetric {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface UrologyPelvicOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface UrologyPelvicControlSpec {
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

export interface UrologyPelvicTitrationSpec {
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
  primaryControl: UrologyPelvicControlSpec;
  secondaryControl: UrologyPelvicControlSpec;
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

export interface UrologyPelvicCaseSpec {
  id: UrologyPelvicCaseId;
  code: string;
  index: number;
  category: UrologyPelvicCategory;
  primarySystem: BiologicalSystemId;
  targetAnatomyId: string;
  targetScale: ZoomScale;
  targetSex?: 'male' | 'female';
  titleFa: string;
  titleEn: string;
  subtitleFa: string;
  subtitleEn: string;
  patientProfileFa: string;
  patientProfileEn: string;
  clinicalSummaryFa: string;
  clinicalSummaryEn: string;
  telemetryValues: readonly UrologyPelvicTelemetryMetric[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly UrologyPelvicOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly UrologyPelvicOptionSpec[];
  titration: UrologyPelvicTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly UrologyPelvicOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActiveUrologyPelvicRun {
  caseId: UrologyPelvicCaseId;
  step: UrologyPelvicStep;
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

export interface UrologyPelvicCaseResult {
  caseId: UrologyPelvicCaseId;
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

export interface ClinicalUrologyPelvicState {
  view: UrologyPelvicView;
  activeCaseId: UrologyPelvicCaseId | null;
  activeRun: ActiveUrologyPelvicRun | null;
  lastResult: UrologyPelvicCaseResult | null;
  caseResults: Partial<Record<UrologyPelvicCaseId, UrologyPelvicCaseResult>>;
}

export interface ClinicalUrologyPelvicSummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageStabilizationPrecision: number;
  rank: UrologyPelvicRank;
}

export interface UrologyPelvicTelemetrySimulation {
  primaryControlValue: number;
  secondaryControlValue: number;
  predictedPrimaryMetric: number;
  predictedSecondaryMetric: number;
  clinicalIndexText: string;
  primaryZone: UrologyPelvicPrimaryZone;
  secondaryZone: UrologyPelvicSecondaryZone;
  extraHazard: boolean;
  organAtRisk: boolean;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  primaryPoints: readonly { h: number; value: number }[];
  secondaryPoints: readonly { h: number; value: number }[];
}

export const UROLOGY_PELVIC_CASES: Record<
  UrologyPelvicCaseId,
  UrologyPelvicCaseSpec
> = {
  obstructive_pyonephrosis_urosepsis: {
    id: 'obstructive_pyonephrosis_urosepsis',
    code: 'UP-01',
    index: 0,
    category: 'obstructive_urosepsis',
    primarySystem: 'urinary',
    targetAnatomyId: 'ureters',
    targetScale: 'macro',
    titleFa:
      'پیونفروز انسدادی و اوروسپسیس (Obstructive Pyonephrosis) — درناژ فوری PCN و گارد رفلاکس پیلوونوس (MAP 56 · RPP 38)',
    titleEn:
      'Obstructive Pyonephrosis & Urosepsis — Emergent PCN Decompression & Pyelovenous Reflux Guard (MAP 56, RPP 38)',
    subtitleFa:
      'آنتی‌بیوتیک وسیع‌الطیف + دکمپرسیون فوری لگنچه کلیه (نفروستومی/استنت بدون پیلوگرافی پرفشار) + تیتر نوراپی‌نفرین و پایش دیورز پس‌انسدادی',
    subtitleEn:
      'Broad-Spectrum IV Antibiotics + Emergent Renal Decompression (PCN / Gentle Stent Without High-Pressure RPG) + Pressor MAP & POD Guard',
    patientProfileFa:
      'زن ۵۸ ساله · سنگ ۹ میلی‌متری گیرکرده در حالب پروگزیمال · تب ۳۹٫۶°C و لرز · MAP 56 · لاکتات 5.4 · کراتینین 2.9 · چرک اکوژنیک لگنچه',
    patientProfileEn:
      '58yo Female · Impacted 9 mm Proximal Ureteral Stone · Temp 39.6°C & Rigors · MAP 56 · Lactate 5.4 · Cr 2.9 · Echogenic Pelvic Pus',
    clinicalSummaryFa:
      'بیمار ۵۸ ساله با سنگ ۹ میلی‌متری مسدودکننده حالب پروگزیمال، تب شدید، لرز و شوک سپتیک (MAP 56 mmHg، لاکتات 5.4 mmol/L) مراجعه کرده است. در سونوگرافی، هیدرونفروز چرکی تحت فشار بالا (فشار لگنچه ۳۸ cmH₂O) دیده می‌شود. در سیستم جمع‌کننده مسدود و عفونی، فشار بالای لگنچه باعث رفلاکس مستقیم باکتری‌ها به وریدها و لنفاتیک کلیه (Pyelovenous Reflux) می‌شود و آنتی‌بیوتیک وریدی به تنهایی بدون درناژ مکانیکی نمی‌تواند کانون چرک را کنترل کند.',
    clinicalSummaryEn:
      'A 58-year-old woman presents in septic shock (MAP 56 mmHg, lactate 5.4 mmol/L) with an obstructing 9 mm proximal ureteral calculus and echogenic pus distending the renal pelvis (renal pelvic pressure 38 cmH₂O). Closed-space infection drives pyelovenous and pyelolymphatic bacterial translocation into the bloodstream; IV antibiotics alone fail until mechanical decompression relieves intrarenal pressure.',
    telemetryValues: [
      {
        id: 'rpp_up01',
        labelFa: 'فشار لگنچه کلیه (RPP)',
        labelEn: 'Renal Pelvic Pressure',
        value: '38',
        unit: 'cmH₂O',
        reference: '< 15',
        status: 'critical',
      },
      {
        id: 'map_up01',
        labelFa: 'فشار متوسط شریانی (MAP)',
        labelEn: 'Mean Arterial Pressure',
        value: '56',
        unit: 'mmHg',
        reference: '65–80',
        status: 'critical',
      },
      {
        id: 'lactate_up01',
        labelFa: 'لاکتات شریانی',
        labelEn: 'Arterial Lactate',
        value: '5.4',
        unit: 'mmol/L',
        reference: '< 2.0',
        status: 'critical',
      },
      {
        id: 'creatinine_up01',
        labelFa: 'کراتینین سرم (Cr)',
        labelEn: 'Serum Creatinine',
        value: '2.9',
        unit: 'mg/dL',
        reference: '0.6–1.1',
        status: 'critical',
      },
      {
        id: 'pct_up01',
        labelFa: 'پروکلسی‌تونین (PCT)',
        labelEn: 'Procalcitonin',
        value: '46.2',
        unit: 'ng/mL',
        reference: '< 0.5',
        status: 'critical',
      },
      {
        id: 'uop_up01',
        labelFa: 'برون‌ده ادراری کلیه درگیر',
        labelEn: 'Affected Kidney Drainage',
        value: 'Obstructed',
        unit: '',
        reference: 'Patent',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'چرا پیونفروز انسدادی یک اورژانس زمان‌حساس جراحی-مداخله‌ای است و چرا اتکا به آنتی‌بیوتیک وریدی یا تزریق پرفشار ماده حاجب (RPG) خطرناک است؟',
    interpretationPromptEn:
      'Why is obstructive pyonephrosis an immediate decompression emergency, and why are antibiotics alone or high-pressure retrograde pyelography (RPG) dangerous?',
    interpretationOptions: [
      {
        id: 'pyelovenous_reflux_antibiotic_penetration_failure',
        isCorrect: true,
        labelFa:
          'فشار بالای لگنچه (>35 cmH₂O) فیلتراسیون گلومرولی و ورود آنتی‌بیوتیک به ادرار را متوقف کرده و چرک را با رفلاکس پیلوونوس به خون می‌راند؛ تزریق پرفشار کنتراست شوک سپتیک برق‌آسا ایجاد می‌کند',
        labelEn:
          'High intrarenal pressure (>35 cmH₂O) halts GFR/urinary antibiotic delivery and forces pus into renal veins (pyelovenous reflux); pressurized contrast injection precipitates fulminant bacteremic shock',
        rationaleFa:
          'کاملاً درست است. در پیونفروز انسدادی، آنتی‌بیوتیک وریدی فقط باکتریمی ثانویه را پوشش می‌دهد و درمان قطعی بدون درناژ فوری با PCN یا استنت حالب شکست می‌خورد.',
        rationaleEn:
          'Precisely correct. Without urgent decompression via percutaneous nephrostomy or gentle ureteral stenting, intrarenal sepsis escalates despite optimal broad-spectrum antibiotics.',
      },
      {
        id: 'eswl_dissolves_pus_without_drainage',
        isCorrect: false,
        labelFa:
          'سنگ‌شکنی برون‌اندامی (ESWL) فوری در بستر اورژانس سنگ و چرک را هم‌زمان پاک می‌کند و نیازی به لوله درناژ نیست',
        labelEn:
          'Immediate bedside extracorporeal shockwave lithotripsy (ESWL) clears both stone and pus without drainage',
        rationaleFa:
          'نادرست و ممنوع؛ ESWL در عفونت ادراری فعال ممنوع مطلق است و موج ضربه چرک را به بافت کلیه و جریان خون پخش می‌کند.',
        rationaleEn:
          'Contraindicated error. Performing ESWL on an actively infected obstructed kidney disperses bacteria into the renal parenchyma and bloodstream.',
      },
      {
        id: 'high_dose_furosemide_pushes_stone_out',
        isCorrect: false,
        labelFa:
          'تجویز بولوس فوروزماید ۸۰ میلی‌گرم وریدی ادرار را افزایش داده و سنگ ۹ میلی‌متری را با فشار به مثانه می‌راند',
        labelEn:
          'Administer IV furosemide 80 mg to force diuresis and flush the 9 mm stone into the bladder',
        rationaleFa:
          'نادرست و خطرناک؛ سنگ ۹ میلی‌متری به‌صورت خودبه‌خودی عبور نمی‌کند و افزایش تولید ادرار پشت انسداد کامل باعث پارگی فورنیکس لگنچه و شوک می‌شود.',
        rationaleEn:
          'Dangerous error. Forcing diuresis behind a complete 9 mm obstruction raises pelvic pressure, causing calyceal forniceal rupture and worsening urosepsis.',
      },
      {
        id: 'oral_tamsulosin_observation_48h',
        isCorrect: false,
        labelFa:
          'درمان سرپایی با تامسولوسین و پیگیری ۴۸ ساعته تا افت تب',
        labelEn:
          'Discharge with oral tamsulosin and outpatient follow-up in 48 hours',
        rationaleFa:
          'نادرست و مرگبار؛ پیونفروز با شوک سپتیک (MAP 56، لاکتات 5.4) مرگ‌ومیر بسیار بالایی بدون درناژ فوری دارد.',
        rationaleEn:
          'Fatal error. Obstructive pyonephrosis with septic shock carries extreme mortality without immediate source decompression.',
      },
    ],
    strategyPromptFa:
      'کدام بسته درمانی فوری استاندارد طلایی نجات بیمار در پیونفروز انسدادی و شوک سپتیک است؟',
    strategyPromptEn:
      'Which immediate bundle is the gold standard for obstructive pyonephrosis with septic shock?',
    strategyOptions: [
      {
        id: 'urgent_pcn_decompression_broad_abx_norepi',
        isCorrect: true,
        labelFa:
          'کشت خون/ادرار + آنتی‌بیوتیک وسیع‌الطیف ضدگرم‌منفی (مروپنم یا پیپراسیلین-تازوباکتام + وانکومایسین) + کریستالوئید متعادل و نوراپی‌نفرین + دکمپرسیون اورژانسی با نفروستومی جلدی (PCN) یا استنت حالب بدون پیلوگرافی پرفشار',
        labelEn:
          'Cultures + broad-spectrum IV anti-Pseudomonal therapy (meropenem/pip-tazo + vancomycin) + balanced fluid/norepinephrine + emergent PCN or gentle ureteral stent without high-pressure RPG',
        rationaleFa:
          'کاملاً درست است. نفروستومی جلدی (PCN) با حداقل دستکاری مجاری ادراری، تخلیه فوری چرک غلیظ را فراهم کرده و فشار لگنچه را سریعاً پایین می‌آورد.',
        rationaleEn:
          'Precisely correct. Emergent PCN (or gentle stent) decompresses thick purulent urine while broad-spectrum antimicrobials and norepinephrine restore renal perfusion.',
      },
      {
        id: 'immediate_ureteroscopic_laser_lithotripsy',
        isCorrect: false,
        labelFa:
          'اورتروسکوپی فوری با شستشوی پرفشار سالین و لیزر سنگ حین شوک سپتیک',
        labelEn:
          'Proceed directly to pressurized ureteroscopic laser lithotripsy during active septic shock',
        rationaleFa:
          'نادرست؛ شستشوی پرفشار اورتروسکوپی حین پیونفروز باعث ورود انبوه اندوتوکسین به خون و شوک برگشت‌ناپذیر می‌شود؛ سنگ‌شکنی باید پس از کنترل عفونت انجام شود.',
        rationaleEn:
          'Hazardous error. High-pressure ureteroscopic irrigation in pyonephrosis precipitates overwhelming endotoxic shock; definitive stone removal waits until sepsis resolves.',
      },
      {
        id: 'high_pressure_retrograde_pyelogram_first',
        isCorrect: false,
        labelFa:
          'انجام پیلوگرافی رتروگراد پرفشار با ۲۰ میلی‌لیتر ماده حاجب برای رسم نقشه کامل کالیکس‌ها پیش از آنتی‌بیوتیک',
        labelEn:
          'Perform high-pressure retrograde pyelogram with 20 mL contrast prior to antibiotics',
        rationaleFa:
          'نادرست؛ تأخیر در آنتی‌بیوتیک و تزریق پرفشار کنتراست در لگنچه چرکی، رفلکس باکتریایی شدید ایجاد می‌کند.',
        rationaleEn:
          'Unsafe error. Delaying antibiotics and injecting pressurized contrast forces infected urine across the pyelovenous barrier.',
      },
      {
        id: 'monotherapy_oral_ciprofloxacin_and_nsaid',
        isCorrect: false,
        labelFa:
          'تجویز سیپروفلوکساسین خوراکی و کتورولاک وریدی برای کنترل درد و تب بدون وازوپرسور',
        labelEn:
          'Give oral ciprofloxacin and IV ketorolac without vasopressors or drainage',
        rationaleFa:
          'نادرست؛ در شوک سپتیک جذب خوراکی مختل است و NSAID در کلیه مسدود آسیب حاد کلیه (AKI) را تشدید می‌کند.',
        rationaleEn:
          'Harmful error. Ketorolac worsens afferent arteriolar constriction in obstructed AKI, and oral monotherapy fails in septic shock.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتراسیون جریان درناژ نفروستومی (PCN) و هدف فشار متوسط شریانی (MAP) با نوراپی‌نفرین',
      modeLabelEn:
        'PCN Drainage Flow Decompression & Norepinephrine MAP Titration Protocol',
      primaryMetricLabelFa: 'فشار لگنچه کلیه (RPP)',
      primaryMetricLabelEn: 'Renal Pelvic Pressure (RPP)',
      primaryMetricShort: 'RPP',
      primaryMetricUnit: 'cmH₂O',
      primaryMetricDecimals: 0,
      primaryAxisMin: 4,
      primaryAxisMax: 44,
      primaryAxisMid: 24,
      baselinePrimaryMetric: 38,
      secondaryMetricLabelFa: 'لاکتات بافتی (Lactate)',
      secondaryMetricLabelEn: 'Arterial Lactate',
      secondaryMetricShort: 'Lactate',
      secondaryMetricUnit: 'mmol/L',
      secondaryMetricDecimals: 1,
      secondaryAxisMin: 0.6,
      secondaryAxisMax: 6.6,
      secondaryAxisMid: 3.6,
      baselineSecondaryMetric: 5.4,
      clinicalIndexLabelFa: 'گارد رفلاکس پیلوونوس / دیورز پس‌انسدادی',
      clinicalIndexLabelEn: 'Pyelovenous Reflux / POD Guard',
      primaryControl: {
        labelFa: 'نرخ درناژ فعال نفروستومی (PCN)',
        labelEn: 'PCN Decompression Drainage Rate',
        unit: 'mL/h',
        min: 20,
        max: 150,
        step: 5,
        initial: 30,
        targetMin: 75,
        targetMax: 105,
        optimal: 90,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'هدف MAP با نوراپی‌نفرین',
        labelEn: 'Norepinephrine Target MAP',
        unit: 'mmHg',
        min: 55,
        max: 100,
        step: 2,
        initial: 57,
        targetMin: 66,
        targetMax: 76,
        optimal: 71,
        decimals: 0,
      },
      targetPrimaryMin: 8,
      targetPrimaryMax: 16,
      targetSecondaryMin: 1.0,
      targetSecondaryMax: 2.2,
      targetGoalFa:
        'هدف: کاهش فشار لگنچه (RPP) به ۸ تا ۱۶ cmH₂O با نرخ درناژ ۷۵ تا ۱۰۵ mL/h + پاک‌سازی لاکتات به ۱٫۰ تا ۲٫۲ mmol/L با MAP بین ۶۶ تا ۷۶ mmHg',
      targetGoalEn:
        'Target: Decompress RPP to 8–16 cmH₂O via 75–105 mL/h drainage + clear Lactate to 1.0–2.2 mmol/L with MAP 66–76 mmHg',
      lowPrimaryNoteFa:
        'هشدار: فشار لگنچه زیر ۸ cmH₂O یا درناژ سریع >115 mL/h — خطر کلاپس/خونریزی موکوسی کالیکس و دیورز پس‌انسدادی جبران‌نشده وجود دارد.',
      lowPrimaryNoteEn:
        'Hazard: RPP <8 cmH₂O or rapid drainage >115 mL/h—risk of calyceal mucosal hemorrhage and unreplaced post-obstructive diuresis.',
      targetNoteFa:
        'محدوده بهینه: دکمپرسیون پیوسته لگنچه بدون رفلاکس پیلوونوس، پرفیوژن کلیوی-سیستمیک مؤثر و پاک‌سازی سریع لاکتات.',
      targetNoteEn:
        'Optimal Window: Steady renal pelvic decompression halting pyelovenous reflux, restored cortical perfusion, and rapid lactate clearance.',
      highPrimaryNoteFa:
        'خطر: فشار لگنچه بالای ۱۶ cmH₂O — درناژ ناکافی موجب تداوم رفلاکس باکتریایی پیلوونوس و تداوم شوک سپتیک می‌شود.',
      highPrimaryNoteEn:
        'Critical: RPP >16 cmH₂O—inadequate drainage perpetuates pyelovenous bacterial translocation and refractory septic shock.',
      lowSecondaryNoteFa:
        'وضعیت مطلوب لاکتات یا افت بیش از حد نیاز دارد به بررسی؛ هدف ۱٫۰–۲٫۲ mmol/L است.',
      lowSecondaryNoteEn: 'Caution: Verify perfusion and lactate balance.',
      highSecondaryNoteFa:
        'خطر: لاکتات بالای ۲٫۲ mmol/L — پرفیوژن ناکافی (MAP < 66)، وازواسپاسم با دوز بالای نوراپی‌نفرین (>82) یا عدم دکمپرسیون کافی لگنچه.',
      highSecondaryNoteEn:
        'Critical: Lactate >2.2 mmol/L—persistent hypoperfusion (MAP <66), pressor vasoconstriction (>82), or unresolved renal pelvic pressure.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر خونریزی/دیورز سریع PCN (>115 mL/h) یا وازواسپاسم قشر کلیه با MAP > 82 mmHg!',
      extraHazardNoteEn:
        'Critical Hazard: Risk of PCN mucosal bleed/POD (>115 mL/h) or pressor renal cortical vasospasm (MAP >82 mmHg)!',
    },
    reassessmentPromptFa:
      'پس از برقراری درناژ موفق PCN و پایداری همودینامیک، کدام مراقبت بالینی طی ۲۴ ساعت آینده حیاتی است؟',
    reassessmentPromptEn:
      'After successful PCN decompression and shock stabilization, which 24-hour bedside monitoring step is mandatory?',
    reassessmentOptions: [
      {
        id: 'monitor_pod_replace_excess_uop_defer_stone_tx',
        isCorrect: true,
        labelFa:
          'پایش دقیق دیورز پس‌انسدادی (POD > 200 mL/h به مدت ۲ ساعت متوالی)، جایگزینی ۵۰ تا ۷۵٪ برون‌ده مازاد با مایع متعادل، پایش K⁺/Mg²⁺ و به‌تعویق‌انداختن سنگ‌شکنی قطعی تا رفع کامل سپسیس',
        labelEn:
          'Monitor for post-obstructive diuresis (POD >200 mL/h ×2h), replace 50–75% of excess output with balanced fluids + check K⁺/Mg²⁺, and defer definitive lithotripsy until sepsis resolves',
        rationaleFa:
          'کاملاً درست است. شناخت و مدیریت دقیق POD از هیپوولمی، هیپوکالمی و هیپومنیزیمی کشنده پیشگیری می‌کند و سنگ‌شکنی الکتیو ۱۰ تا ۱۴ روز بعد کاملاً ایمن است.',
        rationaleEn:
          'Precisely correct. Proactive POD tracking prevents hypovolemic collapse and electrolyte depletion, while staging definitive stone surgery after infection clearance keeps mortality minimal.',
      },
      {
        id: 'clamp_pcn_tube_immediately_if_uop_250',
        isCorrect: false,
        labelFa:
          'کلمپ کردن فوری لوله نفروستومی در صورت رسیدن برون‌ده ادرار به 250 mL/h برای جلوگیری از دفع آب',
        labelEn:
          'Clamp the nephrostomy tube immediately if urine output exceeds 250 mL/h',
        rationaleFa:
          'نادرست و فاجعه‌بار؛ بستن لوله نفروستومی در بیمار سپتیک فشار لگنچه را دوباره بالا برده و اوروسپسیس را برمی‌گرداند.',
        rationaleEn:
          'Catastrophic error. Clamping an infected nephrostomy tube restores closed-space sepsis.',
      },
      {
        id: 'give_200ml_contrast_nephrostogram_same_hour',
        isCorrect: false,
        labelFa:
          'انجام فوری نفروستوگرام پرفشار در همان ساعت اول برای بررسی عبور سنگ',
        labelEn:
          'Perform a pressurized antegrade nephrostogram in hour 1 to image the stone',
        rationaleFa:
          'نادرست؛ نفروستوگرام باید تا فروکش کردن کامل تب و باکتریمی به تعویق بیفتد.',
        rationaleEn:
          'Unsafe error. Antegrade contrast studies must wait until systemic sepsis and fever resolve.',
      },
      {
        id: 'stop_iv_antibiotics_once_pcn_placed',
        isCorrect: false,
        labelFa:
          'قطع آنتی‌بیوتیک وریدی بلافاصله پس از خروج چرک از لوله نفروستومی',
        labelEn:
          'Discontinue IV antibiotics immediately once purulent urine drains from the PCN',
        rationaleFa:
          'نادرست؛ بیمار دچار باکتریمی فعال است و نیازمند تکمیل دوره درمان آنتی‌بیوتیکی بر اساس آنتی‌بیوگرام است.',
        rationaleEn:
          'Harmful error. Systemic bacteremia requires full targeted antimicrobial therapy guided by blood and pelvic urine cultures.',
      },
    ],
    pearlFa:
      'مروارید بالینی اوروسپسیس انسدادی: «چرک تحت فشار در حالب با آنتی‌بیوتیک تنها درمان نمی‌شود»—فوراً با PCN یا استنت ملایم (بدون پیلوگرافی پرفشار) دکمپرسیون کنید، سنگ‌شکنی را تا رفع سپسیس به تعویق بیندازید و مراقب دیورز پس‌انسدادی باشید.',
    pearlEn:
      'Obstructive Urosepsis Pearl: Pus under pressure never resolves with antibiotics alone—decompress emergently via PCN or gentle stenting without pressurized retrograde pyelography, defer stone surgery until sepsis clears, and watch for post-obstructive diuresis.',
  },

  ruptured_ectopic_hemoperitoneum: {
    id: 'ruptured_ectopic_hemoperitoneum',
    code: 'UP-02',
    index: 1,
    category: 'pelvic_hemorrhage',
    primarySystem: 'reproductive',
    targetAnatomyId: 'fallopian_tubes',
    targetScale: 'macro',
    targetSex: 'female',
    titleFa:
      'پارگی حاملگی خارج‌رحمی و هموپریتوئن حاد (Ruptured Ectopic) — ترانسفیوژن ۱:۱ و گارد هیپوتانسیون مجاز (SI 1.78 · Hb 6.8)',
    titleEn:
      'Ruptured Ectopic Pregnancy & Hemoperitoneum — Balanced 1:1 Resuscitation & Permissive Hypotension (SI 1.78, Hb 6.8)',
    subtitleFa:
      'انتقال خون متعادل ۱:۱ + ترانگزامیک اسید (TXA) + هموستاز جراحی فوری بدون متوترکسات یا حجم‌دهی تهاجمی (Pop-Off)',
    subtitleEn:
      'Balanced 1:1 PRBC:FFP + IV TXA + Immediate Surgical Salpingectomy Without Methotrexate or Clot Pop-Off Over-Resuscitation',
    patientProfileFa:
      'زن ۲۷ ساله · آمنوره ۷ هفته · درد ناگهانی لگن و سنکوپ · β-hCG 6,400 · FAST مثبت در فضای موریسون · BP 74/42 · HR 132 · Hb 6.8',
    patientProfileEn:
      '27yo Female · 7 Weeks Amenorrhea · Acute Pelvic Pain & Syncope · β-hCG 6,400 · Positive Morrison Pouch FAST · BP 74/42 · HR 132 · Hb 6.8',
    clinicalSummaryFa:
      'بیمار ۲۷ ساله با تست بارداری مثبت (β-hCG 6,400 mIU/mL)، سنکوپ، درد شدید شکم و خون‌ریزی وسیع داخل صفاقی (مایع آزاد در فضای موریسون در سونوگرافی FAST) در شوک هموراژیک کلاس III–IV قرار دارد (فشار 74/42، ضربان قلب 132، شاخص شوک 1.78 و هموگلوبین 6.8 g/dL). پارگی لوله فالوپ شریان‌های قوس توبال را پاره کرده است؛ تزریق حجم زیاد سرم نرمال‌سالین یا بالابردن فشار خون به بالای ۱۰۵–۱۱۰ پیش از بستن جراحی عروق لوله، لخته شکننده لگنی را کنده و کوآگولوپاتی رقیق‌شدگی ایجاد می‌کند.',
    clinicalSummaryEn:
      'A 27-year-old woman with a positive β-hCG (6,400 mIU/mL), syncope, and large hemoperitoneum in Morrison pouch on bedside FAST is in class III–IV hemorrhagic shock (BP 74/42 mmHg, HR 132 bpm, Shock Index 1.78, Hb 6.8 g/dL). Rupture of the tubal arterial arcade causes brisk intraperitoneal hemorrhage; aggressive crystalloid boluses or driving SBP >105 mmHg prior to surgical ligation induces dilutional coagulopathy and clot pop-off.',
    telemetryValues: [
      {
        id: 'si_up02',
        labelFa: 'شاخص شوک (Shock Index)',
        labelEn: 'Shock Index (HR / SBP)',
        value: '1.78',
        unit: 'ratio',
        reference: '0.50–0.85',
        status: 'critical',
      },
      {
        id: 'bp_up02',
        labelFa: 'فشار خون شریانی (BP)',
        labelEn: 'Arterial BP',
        value: '74/42',
        unit: 'mmHg',
        reference: '90–120',
        status: 'critical',
      },
      {
        id: 'hb_up02',
        labelFa: 'هموگلوبین (Hb)',
        labelEn: 'Hemoglobin',
        value: '6.8',
        unit: 'g/dL',
        reference: '12.0–15.5',
        status: 'critical',
      },
      {
        id: 'bhcg_up02',
        labelFa: 'تیتر β-hCG سرم',
        labelEn: 'Serum β-hCG',
        value: '6,400',
        unit: 'mIU/mL',
        reference: 'Empty Uterus',
        status: 'critical',
      },
      {
        id: 'fib_up02',
        labelFa: 'فیبرینوژن پلاسما',
        labelEn: 'Plasma Fibrinogen',
        value: '168',
        unit: 'mg/dL',
        reference: '200–400',
        status: 'caution',
      },
      {
        id: 'fast_up02',
        labelFa: 'سونوگرافی FAST بالینی',
        labelEn: 'Bedside FAST Exam',
        value: 'Morrison +',
        unit: '',
        reference: 'No Free Fluid',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'در پارگی حاملگی خارج‌رحمی با هموپریتوئن در فضای موریسون و شاخص شوک 1.78، علت اصلی شکست احیای کلاسیک با ۳ لیتر سرم سالین و تأخیر برای CT یا متوترکسات چیست؟',
    interpretationPromptEn:
      'In a ruptured ectopic pregnancy with positive Morrison pouch FAST and Shock Index 1.78, why are 3 L crystalloid boluses, CT delays, or methotrexate catastrophic?',
    interpretationOptions: [
      {
        id: 'surgical_arterial_bleed_dilutional_coagulopathy',
        isCorrect: true,
        labelFa:
          'خون‌ریزی فعال شریانی از قوس عروقی لوله فالوپ تنها با هموستاز جراحی متوقف می‌شود؛ سرم زیاد باعث کوآگولوپاتی رقیق‌شدگی، هیپوترمی و کنده‌شدن لخته می‌شود و متوترکسات در شوک ناپایدار ممنوع مطلق است',
        labelEn:
          'Active tubal arterial hemorrhage requires immediate surgical hemostasis; large crystalloid volumes trigger dilutional coagulopathy, hypothermia & clot pop-off, while methotrexate is strictly contraindicated in hemodynamic instability',
        rationaleFa:
          'کاملاً درست است. مایع آزاد در فضای موریسون در زن سن باروری با β-hCG مثبت یعنی >500–1000 mL هموپریتوئن و انتقال مستقیم به اتاق عمل همراه با خون ۱:۱ بدون اتلاف وقت.',
        rationaleEn:
          'Precisely correct. Free fluid in Morrison pouch with a positive pregnancy test equals major hemoperitoneum requiring immediate balanced transfusion and surgical control.',
      },
      {
        id: 'methotrexate_single_dose_stops_ruptured_bleed',
        isCorrect: false,
        labelFa:
          'تزریق تک‌دوز متوترکسات عضلانی طی ۳۰ دقیقه تروفوبلاست را حل کرده و خون‌ریزی شریانی را بند می‌آورد',
        labelEn:
          'Single-dose IM methotrexate arrests trophoblastic invasion within 30 minutes and stops arterial bleeding',
        rationaleFa:
          'نادرست و مرگبار؛ متوترکسات فقط برای حاملگی خارج‌رحمی بدون پارگی و پایدار همودینامیک است و در پارگی لوله بی‌اثر و کشنده است.',
        rationaleEn:
          'Lethal error. Methotrexate takes days to act and is strictly contraindicated in ruptured ectopic or unstable patients.',
      },
      {
        id: 'high_dose_norepinephrine_without_blood',
        isCorrect: false,
        labelFa:
          'شروع نوراپی‌نفرین با دوز بالا بدون تزریق خون برای رساندن فشار به 140/90 پیش از بررسی سونوگرافی رسمی',
        labelEn:
          'Start high-dose norepinephrine without blood products to raise BP to 140/90 before formal radiology ultrasound',
        rationaleFa:
          'نادرست؛ وازوپرسور در شوک هموراژیک جبران‌نشده بدون خون باعث ایسکمی شدید اندام‌ها می‌شود و فشار 140 خون‌ریزی را تشدید می‌کند.',
        rationaleEn:
          'Harmful error. Vasopressors without blood replacement worsen tissue ischemia, and hypertensive surges blow off fragile pelvic clots.',
      },
      {
        id: 'send_to_ct_angiography_for_bleed_site',
        isCorrect: false,
        labelFa:
          'ارسال بیمار با BP 74/42 به بخش رادیولوژی جهت CT آنژیوگرافی شکم و لگن',
        labelEn:
          'Transport the hypotensive patient (BP 74/42) to CT angiography before surgical consultation',
        rationaleFa:
          'نادرست؛ در شوک هموراژیک با FAST مثبت، «تونل مرگ» CT اسکن زمان طلایی را هدر می‌دهد و منجر به ایست قلبی می‌شود.',
        rationaleEn:
          'Fatal delay. Taking an unstable ruptured ectopic patient to CT wastes critical minutes toward hemorrhagic arrest.',
      },
    ],
    strategyPromptFa:
      'کدام بسته احیا و جراحی فوری، استاندارد طلایی برای نجات بیمار در پارگی حاملگی خارج‌رحمی است؟',
    strategyPromptEn:
      'Which immediate resuscitation and surgical bundle is the gold standard for ruptured ectopic hemoperitoneum?',
    strategyOptions: [
      {
        id: 'balanced_1_1_blood_txa_emergent_surgery',
        isCorrect: true,
        labelFa:
          'دو رگ محیطی بزرگ + خون‌رسانی متعادل ۱:۱ (PRBC:FFP، در صورت نیاز O-منفی کراس‌نشده) + ترانگزامیک اسید (TXA 1 g IV) + حفظ هیپوتانسیون مجاز (SBP 84–96) تا کلمپ و سالپنژکتومی اورژانسی',
        labelEn:
          'Dual large-bore IVs + balanced 1:1 PRBC:FFP transfusion (uncrossmatched O-neg if immediate) + IV TXA 1 g + permissive hypotension (SBP 84–96) straight to emergent surgical salpingectomy',
        rationaleFa:
          'کاملاً درست است. خون‌رسانی متعادل ۱:۱ اکسیژن‌رسانی و فاکتورهای انعقادی را هم‌زمان تأمین کرده و هیپوتانسیون مجاز مانع کنده شدن لخته تا رسیدن به اتاق عمل می‌شود.',
        rationaleEn:
          'Precisely correct. Balanced 1:1 resuscitation with TXA preserves hemostasis while permissive hypotension prevents clot disruption en route to emergent surgical ligation.',
      },
      {
        id: 'four_liters_normal_saline_only',
        isCorrect: false,
        labelFa:
          'تزریق سریع ۴ لیتر نرمال‌سالین سرد ۰٫۹٪ بدون فرآورده خونی و انتظار برای جراحی صبح',
        labelEn:
          'Infuse 4 L room-temperature 0.9% NaCl without blood and schedule surgery for morning',
        rationaleFa:
          'نادرست و کشنده؛ ۴ لیتر سالین اسیدوز هیپرکلرمیک، هیپوترمی و کوآگولوپاتی شدید ایجاد می‌کند و تأخیر به مرگ می‌انجامد.',
        rationaleEn:
          'Fatal error. Massive crystalloid infusion induces dilutional coagulopathy, hypothermia, and hyperchloremic acidosis.',
      },
      {
        id: 'dilation_and_curettage_first',
        isCorrect: false,
        labelFa:
          'انجام کورتاژ تشخیصی رحم (D&C) در بخش اورژانس پیش از تصمیم‌گیری برای لاپاراسکوپی',
        labelEn:
          'Perform bedside uterine dilation & curettage (D&C) before deciding on laparoscopy',
        rationaleFa:
          'نادرست؛ در هموپریتوئن واضح و شوک، کورتاژ هیچ منبعی از خون‌ریزی لوله‌ای را کنترل نمی‌کند و جراحی را به تأخیر می‌اندازد.',
        rationaleEn:
          'Dangerous delay. D&C fails to control intraperitoneal tubal bleeding while shock progresses.',
      },
      {
        id: 'observation_serial_bhcg_48h',
        isCorrect: false,
        labelFa:
          'پایش سریالی β-hCG در ۴۸ ساعت آینده برای تأیید منحنی رشد غیرطبیعی',
        labelEn:
          'Trend serial 48-hour β-hCG levels to confirm abnormal doubling before intervention',
        rationaleFa:
          'نادرست؛ ۴۸ ساعت پایش برای شک به حاملگی خارج‌رحمی بدون پارگی است، نه بیمار در شوک هموراژیک.',
        rationaleEn:
          'Lethal error. Serial β-hCG trending applies only to stable hemodynamically intact pregnancies of unknown location.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتراسیون ترانسفیوژن متعادل ۱:۱ (PRBC:FFP) و هدف هیپوتانسیون مجاز (SBP)',
      modeLabelEn:
        'Balanced 1:1 PRBC:FFP Transfusion Rate & Permissive Hypotension SBP Titration',
      primaryMetricLabelFa: 'شاخص شوک (Shock Index)',
      primaryMetricLabelEn: 'Shock Index (HR / SBP)',
      primaryMetricShort: 'SI',
      primaryMetricUnit: 'ratio',
      primaryMetricDecimals: 2,
      primaryAxisMin: 0.45,
      primaryAxisMax: 1.9,
      primaryAxisMid: 1.18,
      baselinePrimaryMetric: 1.78,
      secondaryMetricLabelFa: 'هموگلوبین شریانی (Hb)',
      secondaryMetricLabelEn: 'Hemoglobin (Hb)',
      secondaryMetricShort: 'Hb',
      secondaryMetricUnit: 'g/dL',
      secondaryMetricDecimals: 1,
      secondaryAxisMin: 5.0,
      secondaryAxisMax: 13.5,
      secondaryAxisMid: 9.2,
      baselineSecondaryMetric: 6.8,
      clinicalIndexLabelFa: 'گارد کنده‌شدن لخته (Pop-Off) / TACO',
      clinicalIndexLabelEn: 'Clot Pop-Off / TACO Guard',
      primaryControl: {
        labelFa: 'نرخ تزریق خون متعادل ۱:۱',
        labelEn: 'Balanced 1:1 PRBC:FFP Rate',
        unit: 'mL/h',
        min: 100,
        max: 800,
        step: 25,
        initial: 150,
        targetMin: 350,
        targetMax: 500,
        optimal: 425,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'هدف فشار سیستولیک (SBP)',
        labelEn: 'Permissive Target SBP',
        unit: 'mmHg',
        min: 70,
        max: 130,
        step: 2,
        initial: 74,
        targetMin: 84,
        targetMax: 96,
        optimal: 90,
        decimals: 0,
      },
      targetPrimaryMin: 0.7,
      targetPrimaryMax: 0.92,
      targetSecondaryMin: 8.5,
      targetSecondaryMax: 10.5,
      targetGoalFa:
        'هدف: کاهش شاخص شوک (SI) به ۰٫۷۰ تا ۰٫۹۲ با تزریق متعادل ۳۵۰ تا ۵۰۰ mL/h + حفظ Hb بین ۸٫۵ تا ۱۰٫۵ g/dL و SBP مجاز ۸۴ تا ۹۶ mmHg',
      targetGoalEn:
        'Target: Normalize Shock Index to 0.70–0.92 via 350–500 mL/h 1:1 blood + maintain Hb 8.5–10.5 g/dL & permissive SBP 84–96 mmHg',
      lowPrimaryNoteFa:
        'هشدار: نرخ انتقال خون بیش‌ازحد (>600 mL/h) یا فشار بالا خطر اضافه‌بار حجمی (TACO) و افزایش فشار وریدی دارد.',
      lowPrimaryNoteEn:
        'Caution: Excessive transfusion rate (>600 mL/h) risks transfusion-associated circulatory overload (TACO).',
      targetNoteFa:
        'محدوده بهینه: جبران متعادل هموگلوبین و فیبرینوژن، ثبات شاخص شوک و حفظ لخته هموستاتیک تا کلمپ جراحی لوله فالوپ.',
      targetNoteEn:
        'Optimal Window: Balanced oxygen-carrying and coagulation restoration with preserved pelvic hemostatic clot until surgical ligation.',
      highPrimaryNoteFa:
        'خطر: شاخص شوک بالای ۰٫۹۲ — خون‌رسانی کافی نیست یا فشار بالای ۱۰۵ mmHg باعث کنده‌شدن لخته (Pop-Off) و تداوم خون‌ریزی شده است.',
      highPrimaryNoteEn:
        'Critical: Shock Index >0.92—under-resuscitation or hypertensive clot pop-off (SBP >105 mmHg) is sustaining active intraperitoneal hemorrhage.',
      lowSecondaryNoteFa:
        'خطر: هموگلوبین زیر ۸٫۵ g/dL — اکسیژن‌رسانی میوکارد و مغز ناکافی یا خون‌ریزی مجدد ناشی از SBP > 105 mmHg رخ داده است.',
      lowSecondaryNoteEn:
        'Critical: Hb <8.5 g/dL—inadequate oxygen delivery or re-bleeding triggered by hypertensive clot pop-off (SBP >105 mmHg).',
      highSecondaryNoteFa:
        'هشدار: هموگلوبین بالای ۱۰٫۵ g/dL — خطر اضافه‌بار ترانسفیوژن (TACO) و ویسکوزیته بالا؛ نرخ خون را کاهش دهید.',
      highSecondaryNoteEn:
        'Hazard: Hb >10.5 g/dL—risk of TACO volume overload; reduce transfusion rate.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر کنده‌شدن لخته لگنی (SBP > 105 mmHg)، هیپوپرفیوژن مغزی-کلیوی (SBP < 80) یا TACO (>575 mL/h)!',
      extraHazardNoteEn:
        'Critical Hazard: Risk of clot pop-off hemorrhage (SBP >105), organ hypoperfusion (SBP <80), or TACO (>575 mL/h)!',
    },
    reassessmentPromptFa:
      'پس از سالپنژکتومی/هموستاز موفق، کدام اقدام پیگیری حیاتی برای پیشگیری از ایمونیزاسیون مادری و عوارض ترانسفیوژن ضروری است؟',
    reassessmentPromptEn:
      'Following successful surgical hemostasis for ruptured ectopic pregnancy, which post-op safeguard is mandatory?',
    reassessmentOptions: [
      {
        id: 'rhogam_if_rh_neg_check_ica_and_bhcg_if_salpingostomy',
        isCorrect: true,
        labelFa:
          'بررسی گروه خون و تزریق ایمنوگلوبولین ضد-D (RhoGAM) در مادران Rh-منفی + پایش کلسیم یونیزه (سمیت سیترات خون) و فیبرینوژن + پیگیری β-hCG تا صفر در صورت سالپنژوستومی',
        labelEn:
          'Administer anti-D immunoglobulin (RhoGAM) if Rh-negative + verify ionized Ca²⁺ (citrate toxicity) & fibrinogen post-transfusion + trend β-hCG to zero if salpingostomy was performed',
        rationaleFa:
          'کاملاً درست است. پیشگیری از آلوایمونیزاسیون Rh برای بارداری‌های آینده حیاتی است و کنترل کلسیم یونیزه پس از ترانسفیوژن از آریتمی و کوآگولوپاتی جلوگیری می‌کند.',
        rationaleEn:
          'Precisely correct. Rh(D) prophylaxis protects future pregnancies, checking iCa²⁺ prevents citrate-induced myocardial dysfunction, and β-hCG trending detects persistent trophoblast after salpingostomy.',
      },
      {
        id: 'skip_rhogam_because_pregnancy_under_8_weeks',
        isCorrect: false,
        labelFa:
          'عدم نیاز به RhoGAM در مادر Rh-منفی به‌دلیل سن بارداری زیر ۸ هفته',
        labelEn:
          'Skip RhoGAM in Rh-negative patients because gestation was under 8 weeks',
        rationaleFa:
          'نادرست؛ حاملگی خارج‌رحمی پاره در هر سن بارداری اندیکاسیون قطعی تزریق RhoGAM در مادر Rh-منفی دارد.',
        rationaleEn:
          'Clinical error. Ectopic pregnancy at any gestational age requires anti-D immunoglobulin in Rh-negative patients.',
      },
      {
        id: 'give_ergonovine_and_oxytocin_for_tubal_tone',
        isCorrect: false,
        labelFa:
          'تجویز اکسی‌توسین و متیل‌ارگونوین وریدی برای انقباض لوله فالوپ',
        labelEn:
          'Infuse IV oxytocin and methylergonovine to contract the fallopian tube',
        rationaleFa:
          'نادرست؛ اکسی‌توسین روی میومتر رحم اثر دارد و هیچ نقشی در خون‌ریزی شریانی لوله فالوپ ندارد.',
        rationaleEn:
          'Ineffective error. Uterotonics do not arrest extrauterine tubal arterial bleeding.',
      },
      {
        id: 'discharge_without_postop_hemoglobin_check',
        isCorrect: false,
        labelFa:
          'ترخیص همان روز بدون چک هموگلوبین و بدون مشاوره خطر عود خارج‌رحمی',
        labelEn:
          'Same-day discharge without repeat hemoglobin or ectopic recurrence counseling',
        rationaleFa:
          'نادرست؛ سابقه حاملگی خارج‌رحمی خطر عود در بارداری بعدی را ۱۰ تا ۱۵ درصد افزایش می‌دهد و نیازمند پیگیری اولیه سونوگرافی در بارداری بعدی است.',
        rationaleEn:
          'Unsafe omission. Prior ectopic pregnancy significantly elevates recurrence risk, requiring early localization ultrasound in future pregnancies.',
      },
    ],
    pearlFa:
      'مروارید بالینی حاملگی خارج‌رحمی پاره: «مایع آزاد در فضای موریسون + تست بارداری مثبت = اتاق عمل فوری»—هرگز به بیمار ناپایدار متوترکسات ندهید، با خون متعادل ۱:۱ و هیپوتانسیون مجاز (SBP 84–96) تا کلمپ جراحی لخته را حفظ کنید و RhoGAM مادر Rh-منفی را فراموش نکنید.',
    pearlEn:
      'Ruptured Ectopic Pearl: Positive pregnancy test plus Morrison pouch free fluid equals immediate surgical hemostasis—never give methotrexate to unstable patients, resuscitate with 1:1 blood + permissive hypotension (SBP 84–96), and always administer RhoGAM if Rh-negative.',
  },

  ovarian_torsion_ischemia: {
    id: 'ovarian_torsion_ischemia',
    code: 'UP-03',
    index: 2,
    category: 'gonadal_ischemia',
    primarySystem: 'reproductive',
    targetAnatomyId: 'ovaries',
    targetScale: 'macro',
    targetSex: 'female',
    titleFa:
      'پیچ‌خوردگی حاد تخمدان (Ovarian Torsion) — دتورسیون لاپاراسکوپیک و حفظ ذخیره فولیکولی (3.5h · کیست 7.5 cm)',
    titleEn:
      'Acute Ovarian Torsion & Venous-Arterial Ischemia — Emergent Laparoscopic Detorsion & Follicular Salvage (3.5h, 7.5 cm Cyst)',
    subtitleFa:
      'دتورسیون فوری جراحی (حداکثر حفظ تخمدان حتی در نمای کبود/تیره) + کنترل ادم استرومایی بدون تأخیر برای داپلر شریانی نرمال',
    subtitleEn:
      'Emergent Laparoscopic Detorsion (Preserving Viable Dusky Ovary) + Stromal Edema Control Without False-Reassurance Doppler Delay',
    patientProfileFa:
      'زن ۲۲ ساله · درد ناگهانی RLQ با تهوع و استفراغ · کیست درموئید ۷٫۵ سانتی‌متری · نشانه گرداب (Whirlpool) · قطع جریان وریدی · جریان شریانی خفیف · شروع ۳٫۵ ساعت قبل',
    patientProfileEn:
      '22yo Female · Acute RLQ Pain & Intractable Vomiting · 7.5 cm Dermoid Cyst · Whirlpool Sign · Absent Venous Flow · Preserved Arterial Spike · 3.5h Onset',
    clinicalSummaryFa:
      'زن ۲۲ ساله با درد ناگهانی و شدید ربع تحتانی راست شکم همراه با استفراغ مقاوم از ۳٫۵ ساعت پیش مراجعه کرده است. سونوگرافی داپلر کیست ۷٫۵ سانتی‌متری تخمدان راست با نشانه «گرداب» (Whirlpool Sign) در پایه عروقی و قطع کامل جریان وریدی را نشان می‌دهد، هرچند موج شریانی هنوز به‌صورت جزئی دیده می‌شود. پزشکان نباید به جریان شریانی باقیمانده دل ببندند، زیرا در تورسیون ابتدا بازگشت وریدی-لنفاتیک کم‌فشار مسدود شده و ادم شدید استروما متعاقباً شریان را می‌بندد.',
    clinicalSummaryEn:
      'A 22-year-old woman presents 3.5 hours into acute severe right lower quadrant pain and intractable emesis. Pelvic ultrasound reveals a 7.5 cm dermoid cyst with a classic pedicle whirlpool sign and absent venous flow alongside a faint preserved arterial waveform. Preserved arterial Doppler never excludes ovarian torsion because low-pressure venous/lymphatic outflow collapses first, followed by progressive stromal edema strangulating arterial inflow.',
    telemetryValues: [
      {
        id: 'onset_up03',
        labelFa: 'زمان از شروع ایسکمی',
        labelEn: 'Ischemia Elapsed Time',
        value: '3.5',
        unit: 'h',
        reference: '< 4–6 h Salvage',
        status: 'critical',
      },
      {
        id: 'cyst_up03',
        labelFa: 'قطر توده/کیست تخمدانی',
        labelEn: 'Adnexal Mass Diameter',
        value: '7.5',
        unit: 'cm',
        reference: '< 4.0',
        status: 'caution',
      },
      {
        id: 'venous_up03',
        labelFa: 'جریان داپلر وریدی',
        labelEn: 'Venous Doppler Signal',
        value: 'Absent',
        unit: '',
        reference: 'Present',
        status: 'critical',
      },
      {
        id: 'arterial_up03',
        labelFa: 'جریان داپلر شریانی',
        labelEn: 'Arterial Doppler Signal',
        value: 'Diminished',
        unit: '',
        reference: 'Normal Dual',
        status: 'caution',
      },
      {
        id: 'osp_up03',
        labelFa: 'پرفیوژن استرومای تخمدان',
        labelEn: 'Ovarian Stromal Perfusion',
        value: '28',
        unit: '%',
        reference: '80–98',
        status: 'critical',
      },
      {
        id: 'fvr_up03',
        labelFa: 'ذخیره بقای فولیکولی',
        labelEn: 'Follicular Viability Reserve',
        value: '58',
        unit: '%',
        reference: '82–98',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا وجود موج شریانی در سونوگرافی داپلر هرگز پیچ‌خوردگی تخمدان (تورسیون) را رد نمی‌کند و چرا نمای کبود/تیره تخمدان در لاپاراسکوپی دلیل بر اووفورکتومی نیست؟',
    interpretationPromptEn:
      'Why does preserved arterial Doppler flow fail to exclude ovarian torsion, and why is a dark/bluish intraoperative ovary NOT an indication for automatic oophorectomy?',
    interpretationOptions: [
      {
        id: 'venous_lymphatic_first_dual_blood_supply_viable',
        isCorrect: true,
        labelFa:
          'تخمدان خون‌رسانی دوگانه (شریان تخمدانی و شاخه رحمی) دارد و ابتدا جریان وریدی-لنفاتیک کم‌فشار بسته می‌شود؛ احتقان وریدی نمای تیره/کبود ایجاد می‌کند اما پس از دتورسیون در بیش از ۹۰٪ موارد فولیکول‌ها زنده و کارآمد باقی می‌مانند',
        labelEn:
          'Dual ovarian blood supply preserves arterial flow late while low-pressure venous/lymphatic outflow occludes first; venous congestion creates a dark/bluish appearance, yet >90% of ovaries recover full follicular viability after detorsion',
        rationaleFa:
          'کاملاً درست است. تکیه بر سونوگرافی داپلر شریانی نرمال (حساسیت فقط ~۶۰٪) عامل اصلی تأخیر تشخیص و از دست رفتن تخمدان در زنان جوان است.',
        rationaleEn:
          'Precisely correct. Relying on arterial Doppler (false-negative in ~40% of cases) causes catastrophic delays; prompt detorsion salvages ovarian endocrine and reproductive function.',
      },
      {
        id: 'arterial_flow_proves_complete_patency',
        isCorrect: false,
        labelFa:
          'وجود جریان شریانی در داپلر به معنای عدم وجود تورسیون با اطمینان ۹۹٪ است و بیمار فقط یبوست یا تخمک‌گذاری دردناک دارد',
        labelEn:
          'Preserved arterial Doppler excludes torsion with 99% certainty, pointing to benign mittelschmerz',
        rationaleFa:
          'نادرست؛ حدود ۴۰ تا ۶۰ درصد بیماران با تورسیون حاد تخمدان در سونوگرافی اولیه جریان شریانی قابل ثبت دارند.',
        rationaleEn:
          'Dangerous myth. Up to 40–60% of surgically confirmed ovarian torsions still demonstrate arterial flow on initial Doppler.',
      },
      {
        id: 'blue_ovary_is_always_dead_must_resect',
        isCorrect: false,
        labelFa:
          'تخمدان کبود یا بنفش‌رنگ در لاپاراسکوپی نشانه نکروز غیرقابل‌برگشت است و باید فوراً برداشته شود تا آمبولی ندهد',
        labelEn:
          'A bluish/dusky ovary at laparoscopy indicates irreversible gangrene requiring immediate oophorectomy to prevent thromboembolism',
        rationaleFa:
          'نادرست؛ نگرانی قدیمی درباره آمبولی پس از دتورسیون با شواهد بالینی رد شده و نمای کبود ناشی از احتقان وریدی قابل‌برگشت است.',
        rationaleEn:
          'Outdated error. Large clinical cohorts show thromboembolism after detorsion is negligible and dusky ovaries routinely recover normal folliculogenesis.',
      },
      {
        id: 'oral_ocp_untwists_pedicle_medically',
        isCorrect: false,
        labelFa:
          'تجویز قرص ضدبارداری خوراکی دوز بالا طی ۷۲ ساعت کیست درموئید و پیچ‌خوردگی مکانیکی را باز می‌کند',
        labelEn:
          'High-dose oral contraceptives shrink dermoid cysts and medically untwist the pedicle over 72 hours',
        rationaleFa:
          'نادرست؛ درموئید تراتوم بالغ است و به هورمون پاسخ نمی‌دهد و پیچ‌خوردگی مکانیکی تنها با جراحی باز می‌شود.',
        rationaleEn:
          'Ineffective error. Mature cystic teratomas do not regress with OCPs, and mechanical pedicle torsion requires surgical detorsion.',
      },
    ],
    strategyPromptFa:
      'کدام استراتژی بالینی-جراحی استاندارد طلایی حفظ باروری و نجات تخمدان در این بیمار ۲۲ ساله است؟',
    strategyPromptEn:
      'Which surgical and perioperative strategy is the gold standard for fertility preservation in this 22-year-old patient?',
    strategyOptions: [
      {
        id: 'emergent_laparoscopic_detorsion_preserve_ovary',
        isCorrect: true,
        labelFa:
          'لاپاراسکوپی اورژانسی فوری برای باز کردن پیچ‌خوردگی (دتورسیون) و حفظ کامل تخمدان + کیستکتومی درموئید (فوری یا مرحله‌ای پس از کاهش ادم) + ضدتهوع/مسکن وریدی و مایع ایزوتونیک متعادل',
        labelEn:
          'Immediate emergent laparoscopic detorsion with ovarian preservation + dermoid cystectomy (concurrent if plane clear or staged once edema resolves) + IV analgesia/antiemetic & balanced isotonic fluid',
        rationaleFa:
          'کاملاً درست است. دتورسیون فوری با حفظ بافت تخمدان (Ovarian Salvage) استاندارد طلایی در سنین باروری است و برداشتن کیست عامل تورسیون (درموئید ۷٫۵ سانتی) از عود جلوگیری می‌کند.',
        rationaleEn:
          'Precisely correct. Emergent detorsion without unnecessary oophorectomy maximizes follicular reserve, and addressing the 7.5 cm lead-point cyst prevents recurrent torsion.',
      },
      {
        id: 'wait_12h_for_pelvic_mri_and_repeat_us',
        isCorrect: false,
        labelFa:
          'صبر کردن ۱۲ ساعت برای انجام MRI لگن و تکرار سونوگرافی جهت اطمینان از قطع کامل جریان شریانی',
        labelEn:
          'Wait 12 hours for pelvic MRI and repeat Doppler until arterial flow disappears',
        rationaleFa:
          'نادرست؛ تأخیر ۱۲ ساعته نرخ نکروز غیرقابل‌برگشت تخمدان را به‌شدت افزایش می‌دهد.',
        rationaleEn:
          'Harmful delay. Waiting for arterial occlusion guarantees irreversible ovarian infarction.',
      },
      {
        id: 'routine_salpingo_oophorectomy_first',
        isCorrect: false,
        labelFa:
          'انجام سالپنگو-اووفورکتومی (برداشتن کامل تخمدان و لوله راست) به‌عنوان اقدام پیش‌فرض در نمای احتقانی',
        labelEn:
          'Perform upfront unilateral salpingo-oophorectomy as default management for an edematous ovary',
        rationaleFa:
          'نادرست؛ برداشتن تخمدان در زن ۲۲ ساله بدون شواهد بافتی نکروز کامل غیرقابل‌توجیه است.',
        rationaleEn:
          'Overtreatment error. Upfront oophorectomy needlessly sacrifices fertility when detorsion succeeds >90% of the time.',
      },
      {
        id: 'manual_bimanual_detorsion_in_er_only',
        isCorrect: false,
        labelFa:
          'تلاش برای باز کردن دستی پیچ‌خوردگی با معاینه دو دستی در اورژانس و ترخیص بیمار',
        labelEn:
          'Attempt blind bimanual pelvic detorsion in the emergency bay and discharge home',
        rationaleFa:
          'نادرست و خطرناک؛ مانور کور خطر پارگی کیست و پریتونیت شیمیایی درموئید دارد و تأیید بازگشت جریان را نمی‌دهد.',
        rationaleEn:
          'Unsafe error. Blind manipulation risks dermoid cyst rupture (chemical peritonitis) without confirming detorsion.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتراسیون پنجره طلایی دتورسیون جراحی و نرخ مایع ضدآدم پیش‌ازعمل',
      modeLabelEn:
        'Surgical Time-to-Detorsion Window & Perioperative Anti-Edema Crystalloid Titration',
      primaryMetricLabelFa: 'پرفیوژن استرومای تخمدان (OSP)',
      primaryMetricLabelEn: 'Ovarian Stromal Perfusion (OSP)',
      primaryMetricShort: 'OSP',
      primaryMetricUnit: '%',
      primaryMetricDecimals: 0,
      primaryAxisMin: 15,
      primaryAxisMax: 100,
      primaryAxisMid: 58,
      baselinePrimaryMetric: 28,
      secondaryMetricLabelFa: 'ذخیره بقای فولیکولی (FVR)',
      secondaryMetricLabelEn: 'Follicular Viability Reserve (FVR)',
      secondaryMetricShort: 'FVR',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 25,
      secondaryAxisMax: 100,
      secondaryAxisMid: 62,
      baselineSecondaryMetric: 58,
      clinicalIndexLabelFa: 'گارد ادم استرومایی / انفارکتوس زمانی',
      clinicalIndexLabelEn: 'Stromal Edema / Time-Ischemia Guard',
      primaryControl: {
        labelFa: 'زمان تا دتورسیون لاپاراسکوپیک',
        labelEn: 'Door-to-Detorsion Time',
        unit: 'min',
        min: 30,
        max: 300,
        step: 15,
        initial: 195,
        targetMin: 30,
        targetMax: 90,
        optimal: 45,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'نرخ مایع‌درمانی متعادل',
        labelEn: 'Balanced Crystalloid Rate',
        unit: 'mL/h',
        min: 40,
        max: 280,
        step: 10,
        initial: 50,
        targetMin: 100,
        targetMax: 160,
        optimal: 120,
        decimals: 0,
      },
      targetPrimaryMin: 80,
      targetPrimaryMax: 98,
      targetSecondaryMin: 82,
      targetSecondaryMax: 98,
      targetGoalFa:
        'هدف: بازگرداندن پرفیوژن استرومای تخمدان (OSP) به ۸۰ تا ۹۸٪ با دتورسیون ۳۰ تا ۹۰ دقیقه‌ای + حفظ ذخیره فولیکولی (FVR) بین ۸۲ تا ۹۸٪ با مایع متعادل ۱۰۰ تا ۱۶۰ mL/h',
      targetGoalEn:
        'Target: Restore Ovarian Stromal Perfusion (OSP) to 80–98% via 30–90 min detorsion + maintain Follicular Viability (FVR) at 82–98% with 100–160 mL/h fluid',
      lowPrimaryNoteFa:
        'خطر: پرفیوژن استرومای تخمدان زیر ۸۰٪ — تأخیر جراحی (>90 min)، ادم استرومایی مایع اضافی (>190 mL/h) یا هموکانسانتراسیون (<80 mL/h) جریان تخمدان را مختل کرده است.',
      lowPrimaryNoteEn:
        'Critical: OSP <80%—surgical delay (>90 min), fluid-overload stromal edema (>190 mL/h), or hemoconcentration (<80 mL/h) is impairing ovarian reperfusion.',
      targetNoteFa:
        'محدوده بهینه: بازشدن سریع پیچ‌خوردگی عروقی، کاهش ادم لنفاتیک-وریدی و حفظ بیشینه ذخیره فولیکولی تخمدان.',
      targetNoteEn:
        'Optimal Window: Rapid vascular pedicle untwisting, resolved venous-lymphatic congestion, and preserved ovarian follicular reserve.',
      highPrimaryNoteFa:
        'پرفیوژن در سطح کامل است؛ تعادل مایع‌درمانی را بررسی کنید.',
      highPrimaryNoteEn: 'Perfusion is maximal; verify fluid balance.',
      lowSecondaryNoteFa:
        'خطر: ذخیره فولیکولی (FVR) زیر ۸۲٪ — ایسکمی طولانی ناشی از تأخیر جراحی (>90 min) آسیب آپوپتوز فولیکولی ایجاد می‌کند.',
      lowSecondaryNoteEn:
        'Critical: Follicular Viability <82%—prolonged warm ischemia from delayed detorsion (>90 min) threatens permanent ovarian reserve loss.',
      highSecondaryNoteFa:
        'ذخیره فولیکولی بالا و ایمن است.',
      highSecondaryNoteEn: 'Follicular reserve is well preserved.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر انفارکتوس تخمدان (تأخیر >105 دقیقه)، ادم استرومایی (>190 mL/h) یا دهیدراتاسیون/میکروترومبوز (<80 mL/h)!',
      extraHazardNoteEn:
        'Critical Hazard: Risk of ovarian infarction (delay >105 min), worsening stromal edema (>190 mL/h), or microthrombosis (<80 mL/h)!',
    },
    reassessmentPromptFa:
      'پس از دتورسیون موفق لاپاراسکوپیک و بازگشت رنگ‌پذیری تدریجی تخمدان، کدام تصمیم تکمیلی استاندارد است؟',
    reassessmentPromptEn:
      'Following successful laparoscopic detorsion of a viable-appearing ovary, which follow-up management is standard of care?',
    reassessmentOptions: [
      {
        id: 'interval_or_gentle_cystectomy_avoid_oophorectomy_contralateral_check',
        isCorrect: true,
        labelFa:
          'پرهیز از اووفورکتومی، انجام کیستکتومی درموئید (هم‌زمان در صورت لایه واضح یا ۶ تا ۸ هفته بعد پس از رفع ادم)، بررسی تخمدان مقابل و سونوگرافی پیگیری برای تأیید فعالیت فولیکولی',
        labelEn:
          'Preserve the ovary, perform dermoid cystectomy (concurrent if plane is clear or interval in 6–8 weeks after edema resolves), inspect the contralateral ovary, and confirm follicular recovery on follow-up ultrasound',
        rationaleFa:
          'کاملاً درست است. در بیش از ۹۰٪ موارد، حتی تخمدان‌های به‌شدت کبود پس از دتورسیون فولیکول‌های فعال در سونوگرافی ۶ تا ۸ هفته‌ای نشان می‌دهند.',
        rationaleEn:
          'Precisely correct. Follow-up imaging routinely demonstrates normal antral follicles in >90% of detorsed ovaries, while removing the dermoid prevents recurrence.',
      },
      {
        id: 'start_systemic_heparin_infusion_for_14_days',
        isCorrect: false,
        labelFa:
          'انفوزیون هپارین وریدی کامل به مدت ۱۴ روز پس از عمل جهت جلوگیری از ترومبوز عروق لگنی',
        labelEn:
          'Start 14 days of full-dose therapeutic IV heparin post-op to prevent pelvic DVT',
        rationaleFa:
          'نادرست؛ آنتی‌کوآگولاسیون کامل پس از جراحی لگن بدون شواهد DVT خطر هماتوم و خونریزی لگنی را بالا می‌برد.',
        rationaleEn:
          'Unsafe error. Therapeutic anticoagulation is not indicated after routine detorsion and increases postoperative hemorrhage.',
      },
      {
        id: 'biopsy_50_percent_ovarian_cortex',
        isCorrect: false,
        labelFa:
          'برداشتن گوه‌ای ۵۰ درصد از قشر تخمدان جهت بررسی پاتولوژی و کاهش فشار',
        labelEn:
          'Perform a 50% wedge resection of the ovarian cortex for decompression and biopsy',
        rationaleFa:
          'نادرست؛ برش وسیع قشر تخمدان ذخیره فولیکولی را نابود کرده و خون‌ریزی شدید می‌دهد.',
        rationaleEn:
          'Harmful error. Wedge resection destroys ovarian reserve and causes significant bleeding in edematous tissue.',
      },
      {
        id: 'no_follow_up_leave_7_5cm_dermoid_permanently',
        isCorrect: false,
        labelFa:
          'رها کردن همیشگی کیست ۷٫۵ سانتی‌متری درموئید بدون برنامه جراحی یا پیگیری',
        labelEn:
          'Leave the 7.5 cm dermoid cyst permanently untouched with no scheduled follow-up',
        rationaleFa:
          'نادرست؛ باقی ماندن کیست ۷٫۵ سانتی‌متری ریسک بسیار بالای تورسیون مجدد دارد.',
        rationaleEn:
          'Incomplete care. Leaving a large 7.5 cm lead-point dermoid invites recurrent ovarian torsion.',
      },
    ],
    pearlFa:
      'مروارید بالینی پیچ‌خوردگی تخمدان: «داپلر شریانی نرمال تورسیون را رد نمی‌کند و تخمدان کبود به معنی تخمدان مرده نیست»—بلافاصله لاپاراسکوپی و دتورسیون انجام دهید و تخمدان را حفظ کنید؛ بیش از ۹۰٪ تخمدان‌ها عملکرد فولیکولی خود را بازمی‌یابند.',
    pearlEn:
      'Ovarian Torsion Pearl: Normal arterial Doppler never excludes torsion, and a bluish ovary is usually viable—perform emergent laparoscopic detorsion with ovarian preservation (>90% recover follicular function) and address the lead-point cyst.',
  },

  fournier_necrotizing_gangrene: {
    id: 'fournier_necrotizing_gangrene',
    code: 'UP-04',
    index: 3,
    category: 'necrotizing_pelvic',
    primarySystem: 'integumentary',
    targetAnatomyId: 'dermis',
    targetScale: 'meso',
    titleFa:
      'گانگرن فورنیه و فاشئیت نکروزان پرینه (Fournier Gangrene) — دبریدمان فوری و گارد ضدتوکسین کلیندامایسین (LRINEC 10 · MAP 58)',
    titleEn:
      'Fournier Gangrene (Perineal Necrotizing Fasciitis) — Radical Debridement & 50S Antitoxin Bundle (LRINEC 10, MAP 58)',
    subtitleFa:
      'دبریدمان جراحی اورژانسی بدون انتظار برای CT + آنتی‌بیوتیک سه‌گانه (کارباپنم + وانکومایسین + کلیندامایسین) + قطع SGLT2i و کنترل قند/MAP',
    subtitleEn:
      'Immediate Radical Debridement (Zero CT Delay) + Triple Therapy (Meropenem + Vancomycin + Clindamycin) + SGLT2i Cessation & MAP Control',
    patientProfileFa:
      'مرد ۶۱ ساله · دیابت نوع ۲ (مصرف SGLT2i) · درد شدید پرینه نامتناسب با ظاهر پوست · کرپیتاسیون زیرجلدی · LRINEC 10 · MAP 58 · لاکتات 6.1 · قند 410',
    patientProfileEn:
      '61yo Male · T2DM on SGLT2i · Severe Out-of-Proportion Perineal Pain · Subcutaneous Crepitus · LRINEC 10 · MAP 58 · Lactate 6.1 · Glucose 410',
    clinicalSummaryFa:
      'مرد ۶۱ ساله مبتلا به دیابت نوع ۲ (تحت درمان با مهارکننده SGLT2) با درد طاقت‌فرسای پرینه و اسكروتوم، تورم بنفش‌رنگ، کرپیتاسیون زیرجلدی و ترشحات خاکستری‌رنگ (Dishwater Fluid) در شوک سپتیک است (MAP 58، لاکتات 6.1، امتیاز LRINEC 10). عفونت پلی‌میکروبیال هوازی-بی‌هوازی با ایجاد اندآرتریت مسدودکننده (ترومبوز عروق فاشیا)، نکروز برق‌آسا را با سرعت ۲ تا ۳ سانتی‌متر در ساعت در امتداد فاشیای کولس، دارتوس و اسکارپا گسترش می‌دهد.',
    clinicalSummaryEn:
      'A 61-year-old man with T2DM taking an SGLT2 inhibitor presents in septic shock (MAP 58 mmHg, lactate 6.1 mmol/L, LRINEC 10) with excruciating perineal pain out of proportion to skin findings, subcutaneous crepitus, and dishwater exudate. Polymicrobial aerobic-anaerobic synergy triggers obliterative endarteritis of fascial microvessels, propagating ischemic necrosis at 2–3 cm/hour along Colles, Dartos, and Scarpa fascial planes.',
    telemetryValues: [
      {
        id: 'lrinec_up04',
        labelFa: 'امتیاز بالینی LRINEC',
        labelEn: 'LRINEC Risk Score',
        value: '10',
        unit: 'pts',
        reference: '< 6 Low Risk',
        status: 'critical',
      },
      {
        id: 'lactate_up04',
        labelFa: 'لاکتات شریانی',
        labelEn: 'Arterial Lactate',
        value: '6.1',
        unit: 'mmol/L',
        reference: '< 2.0',
        status: 'critical',
      },
      {
        id: 'map_up04',
        labelFa: 'فشار متوسط شریانی (MAP)',
        labelEn: 'Mean Arterial Pressure',
        value: '58',
        unit: 'mmHg',
        reference: '66–78',
        status: 'critical',
      },
      {
        id: 'glucose_up04',
        labelFa: 'قند خون / اسیدوز (HCO₃⁻)',
        labelEn: 'Glucose / Serum HCO₃⁻',
        value: '410 / 13',
        unit: 'mg/dL',
        reference: '110–180 / 22–26',
        status: 'critical',
      },
      {
        id: 'crepitus_up04',
        labelFa: 'گاز زیرجلدی / اگزودا',
        labelEn: 'Fascial Gas / Exudate',
        value: 'Crepitus +',
        unit: '',
        reference: 'Absent',
        status: 'critical',
      },
      {
        id: 'fpsc_up04',
        labelFa: 'کنترل سپسیس فاشیا (FPSC)',
        labelEn: 'Fascial Sepsis Control',
        value: '34',
        unit: '%',
        reference: '80–96',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'مکانیسم گسترش برق‌آسای نکروز در گانگرن فورنیه چیست و چرا درمان آنتی‌بیوتیکی تنها یا تأخیر برای CT اسکن مرگ‌ومیر را به بالای ۷۰٪ می‌رساند؟',
    interpretationPromptEn:
      'What drives rapid fascial spread in Fournier gangrene, and why do antibiotics alone or waiting for CT imaging push mortality past 70%?',
    interpretationOptions: [
      {
        id: 'obliterative_endarteritis_colles_scarpa_spread',
        isCorrect: true,
        labelFa:
          'سینرژی هوازی-بی‌هوازی موجب اندآرتریت مسدودکننده و ترومبوز عروق فاشیا می‌شود؛ خون‌رسانی و آنتی‌بیوتیک به بافت نکروتیک نمی‌رسد و عفونت با سرعت ۲–۳ cm/h در فاشیای کولس و اسکارپا پیش می‌رود تا دبریدمان رادیکال انجام شود',
        labelEn:
          'Aerobic-anaerobic synergy triggers obliterative endarteritis and microvascular thrombosis; IV antibiotics cannot penetrate avascular necrotic fascia while necrosis spreads 2–3 cm/h along Colles/Scarpa planes until radical debridement',
        rationaleFa:
          'کاملاً درست است. در گانگرن فورنیه زمان یعنی بافت؛ هر ساعت تأخیر در ورود به اتاق عمل برای دبریدمان گسترده، مرگ‌ومیر را به‌طور تصاعدی بالا می‌برد.',
        rationaleEn:
          'Precisely correct. Because fascial microvessels thrombose ahead of skin erythema, surgical debridement is the decisive intervention—every hour of delay sharply elevates mortality.',
      },
      {
        id: 'superficial_cellulitis_cleared_by_cefazolin',
        isCorrect: false,
        labelFa:
          'سلولیت سطحی پوست است که با سفازولین وریدی و کمپرس گرم طی ۴۸ ساعت جذب می‌شود',
        labelEn:
          'Superficial dermal cellulitis that resolves with IV cefazolin and warm compresses over 48 hours',
        rationaleFa:
          'نادرست و مرگبار؛ وجود کرپیتاسیون، درد شدید و لاکتات 6.1 نشانه قطعی فاشئیت نکروزان است نه سلولیت ساده.',
        rationaleEn:
          'Lethal error. Subcutaneous crepitus, severe pain, and lactate 6.1 confirm necrotizing fasciitis requiring emergent surgery.',
      },
      {
        id: 'needle_aspiration_only_substitutes_for_or',
        isCorrect: false,
        labelFa:
          'تخلیه چرک با سرنگ در مطب یا برش کوچک ۲ سانتی‌متری جایگزین دبریدمان وسیع است',
        labelEn:
          'Simple bedside needle aspiration or a 2 cm stab incision replaces radical debridement',
        rationaleFa:
          'نادرست؛ فاشئیت نکروزان چرک محصور (آبسه) نیست بلکه نکروز منتشر فاشیاست که نیازمند برش تمام بافت بی‌جان تا مرز خون‌ریزی‌دهنده زنده است.',
        rationaleEn:
          'Inadequate error. Necrotizing fasciitis is spreading fascial thrombosis rather than a localized abscess and requires full excision to viable bleeding margins.',
      },
      {
        id: 'continue_sglt2_inhibitor_for_glucose_410',
        isCorrect: false,
        labelFa:
          'افزایش دوز مهارکننده SGLT2 برای پایین آوردن قند خون ۴۱۰ و جلوگیری از جراحی',
        labelEn:
          'Double the SGLT2 inhibitor dose to lower glucose 410 mg/dL and avoid surgery',
        rationaleFa:
          'نادرست؛ مهارکننده‌های SGLT2 با گلوکوزوری پرینه‌ای و کتو اسیدوز یوگلایسمیک خود یکی از محرک‌های شناخته‌شده گانگرن فورنیه هستند و باید فوراً قطع شوند.',
        rationaleEn:
          'Harmful error. SGLT2 inhibitors promote genital/perineal infection and ketoacidosis and must be stopped immediately.',
      },
    ],
    strategyPromptFa:
      'کدام بسته درمانی فوری استاندارد طلایی برای توقف گسترش گانگرن فورنیه و کنترل شوک سپتیک است؟',
    strategyPromptEn:
      'Which immediate ICU-surgical bundle is the gold standard to halt Fournier gangrene and reverse septic shock?',
    strategyOptions: [
      {
        id: 'immediate_debridement_triple_abx_clinda_norepi',
        isCorrect: true,
        labelFa:
          'انتقال فوری به اتاق عمل برای دبریدمان رادیکال تا بافت خون‌ریزی‌دهنده سالم + آنتی‌بیوتیک سه‌گانه (مروپنم یا پیپ-تازو + وانکومایسین + کلیندامایسین مهارکننده توکسین 50S) + نوراپی‌نفرین و انسولین وریدی (قطع SGLT2i)',
        labelEn:
          'Immediate OR radical debridement to bleeding viable tissue + triple IV antimicrobials (meropenem/pip-tazo + vancomycin + clindamycin 50S antitoxin) + norepinephrine & IV insulin (stop SGLT2i)',
        rationaleFa:
          'کاملاً درست است. ترکیب کارباپنم/پیپ‌تازو + وانکومایسین + کلیندامایسین پوشش کامل گرم‌مثبت/MRSA، گرم‌منفی و بی‌هوازی را با مهار تولید اگزوتوکسین در کنار دبریدمان فوری فراهم می‌کند.',
        rationaleEn:
          'Precisely correct. Broad polymicrobial coverage plus ribosomal 50S exotoxin suppression (clindamycin) paired with zero-delay radical surgical debridement is the definitive lifesaving bundle.',
      },
      {
        id: 'mri_pelvis_before_antibiotics_or_surgery',
        isCorrect: false,
        labelFa:
          'انجام MRI لگن با کنتراست پیش از شروع آنتی‌بیوتیک و مشاوره جراحی',
        labelEn:
          'Obtain contrast pelvic MRI prior to starting antibiotics or surgical consultation',
        rationaleFa:
          'نادرست؛ در گانگرن واضح بالینی، MRI باعث تأخیر مرگبار جراحی می‌شود.',
        rationaleEn:
          'Fatal delay. Clinical diagnosis with crepitus/shock mandates immediate OR exploration without waiting for MRI.',
      },
      {
        id: 'monotherapy_oral_amoxicillin_and_steroid',
        isCorrect: false,
        labelFa:
          'آموکسی‌سیلین-کلاوولانات خوراکی و پردنیزولون ۴۰ میلی‌گرم برای کاهش تورم پرینه',
        labelEn:
          'Oral amoxicillin-clavulanate plus prednisolone 40 mg to reduce perineal edema',
        rationaleFa:
          'نادرست و فاجعه‌بار؛ کورتون سرکوبگر ایمنی پیشرفت عفونت نکروزان را چندبرابر می‌کند و تک‌داروی خوراکی بی‌اثر است.',
        rationaleEn:
          'Catastrophic error. Corticosteroids accelerate necrotizing spread and oral therapy fails in polymicrobial septic shock.',
      },
      {
        id: 'hyperbaric_oxygen_instead_of_surgery',
        isCorrect: false,
        labelFa:
          'ارسال به اتاقک اکسیژن پرفشار (HBO) به‌جای دبریدمان جراحی اولیه',
        labelEn:
          'Use hyperbaric oxygen therapy (HBOT) as a substitute for initial surgical debridement',
        rationaleFa:
          'نادرست؛ اکسیژن پرفشار هرگز جایگزین دبریدمان جراحی نیست و تنها پس از جراحی و پایداری همودینامیک نقش کمکی دارد.',
        rationaleEn:
          'Dangerous error. HBOT is strictly adjunctive and must never delay or replace radical surgical debridement.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتراسیون وسعت دبریدمان فاشیای نکروتیک و هدف MAP با نوراپی‌نفرین',
      modeLabelEn:
        'Radical Fascial Debridement Margin & Norepinephrine Target MAP Titration',
      primaryMetricLabelFa: 'لاکتات شریانی (Lactate)',
      primaryMetricLabelEn: 'Arterial Lactate',
      primaryMetricShort: 'Lactate',
      primaryMetricUnit: 'mmol/L',
      primaryMetricDecimals: 1,
      primaryAxisMin: 0.6,
      primaryAxisMax: 7.4,
      primaryAxisMid: 4.0,
      baselinePrimaryMetric: 6.1,
      secondaryMetricLabelFa: 'کنترل سپسیس فاشیا (FPSC)',
      secondaryMetricLabelEn: 'Fascial Sepsis Control (FPSC)',
      secondaryMetricShort: 'FPSC',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 20,
      secondaryAxisMax: 100,
      secondaryAxisMid: 60,
      baselineSecondaryMetric: 34,
      clinicalIndexLabelFa: 'گارد بافت نکروتیک باقیمانده / ایسکمی وازوپرسور',
      clinicalIndexLabelEn: 'Residual Necrosis / Pressor Ischemia Guard',
      primaryControl: {
        labelFa: 'پاک‌سازی و دبریدمان فاشیای نکروتیک',
        labelEn: 'Necrotic Fascial Debridement',
        unit: '%',
        min: 40,
        max: 100,
        step: 2,
        initial: 50,
        targetMin: 88,
        targetMax: 98,
        optimal: 94,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'هدف MAP با نوراپی‌نفرین',
        labelEn: 'Norepinephrine Target MAP',
        unit: 'mmHg',
        min: 55,
        max: 105,
        step: 2,
        initial: 59,
        targetMin: 66,
        targetMax: 78,
        optimal: 72,
        decimals: 0,
      },
      targetPrimaryMin: 1.0,
      targetPrimaryMax: 2.4,
      targetSecondaryMin: 80,
      targetSecondaryMax: 96,
      targetGoalFa:
        'هدف: کاهش لاکتات به ۱٫۰ تا ۲٫۴ mmol/L و کنترل سپسیس فاشیا (FPSC) به ۸۰ تا ۹۶٪ با دبریدمان ۸۸ تا ۹۸٪ + حفظ MAP در ۶۶ تا ۷۸ mmHg',
      targetGoalEn:
        'Target: Clear Lactate to 1.0–2.4 mmol/L & raise Fascial Sepsis Control to 80–96% via 88–98% debridement + MAP 66–78 mmHg',
      lowPrimaryNoteFa:
        'تعادل لاکتات مطلوب است؛ دقت دبریدمان و MAP را بررسی کنید.',
      lowPrimaryNoteEn: 'Caution: Verify debridement margin and MAP balance.',
      targetNoteFa:
        'محدوده بهینه: حذف کامل بافت ترومبوزه بی‌هوازی، حفظ ساختارهای عمقی (اسفنکتر/بیضه‌ها با خون‌رسانی جداگانه) و پاک‌سازی سریع لاکتات.',
      targetNoteEn:
        'Optimal Window: Complete excision of thrombosed necrotic fascia, preserved sphincter/testicular supply, and rapid shock reversal.',
      highPrimaryNoteFa:
        'خطر: لاکتات بالای ۲٫۴ mmol/L — دبریدمان ناکافی (<88%) بافت نکروتیک باقیمانده یا MAP ناکافی (<66) یا وازواسپاسم شدید (>84) پرفیوژن را مختل کرده است.',
      highPrimaryNoteEn:
        'Critical: Lactate >2.4 mmol/L—residual necrotic fascia (<88%), hypotension (MAP <66), or excessive pressor vasoconstriction (>84) is driving ongoing shock.',
      lowSecondaryNoteFa:
        'خطر: کنترل سپسیس فاشیا زیر ۸۰٪ — بخش نکروتیک باقیمانده همچنان با سرعت به سمت دیواره شکم گسترش می‌یابد.',
      lowSecondaryNoteEn:
        'Critical: Fascial Sepsis Control <80%—residual necrotic margins continue spreading proximally.',
      highSecondaryNoteFa:
        'هشدار: دبریدمان تهاجمی ۹۹–۱۰۰٪ خطر آسیب یاتروژنیک به اسفنکتر مقعد یا مجرای ادرار سالم را ایجاد می‌کند.',
      highSecondaryNoteEn:
        'Hazard: Over-resection (99–100%) risks iatrogenic injury to intact anal sphincter or urethral structures.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر پیشرفت نکروز باقیمانده (<88%)، آسیب اسفنکتر (>98%) یا وازواسپاسم ایسکمیک پرینه (MAP > 84)!',
      extraHazardNoteEn:
        'Critical Hazard: Risk of residual fascial necrosis (<88%), sphincter injury (>98%), or pressor perineal ischemia (MAP >84)!',
    },
    reassessmentPromptFa:
      'پس از دبریدمان اولیه گانگرن فورنیه و انتقال به ICU، کدام گام در ۲۴ ساعت اول برای جلوگیری از عود پنهان الزامی است؟',
    reassessmentPromptEn:
      'After initial radical debridement of Fournier gangrene and ICU admission, which 24-hour protocol step is mandatory?',
    reassessmentOptions: [
      {
        id: 'scheduled_second_look_or_24h_stop_sglt2_euglycemia',
        isCorrect: true,
        labelFa:
          'برنامه‌ریزی قطعی برای بازبینی مجدد در اتاق عمل (Second-Look OR) طی ۱۲ تا ۲۴ ساعت + پانسمان مرطوب/VAC + تداوم انسولین وریدی (قند 140–180) و قطع دائمی مهارکننده SGLT2',
        labelEn:
          'Mandatory scheduled Second-Look OR re-exploration within 12–24 hours + wet-to-dry/NPWT wound care + IV insulin euglycemia (140–180 mg/dL) and permanent SGLT2i discontinuation',
        rationaleFa:
          'کاملاً درست است. ترومبوز عروقی اغلب در ۱۲ تا ۲۴ ساعت بعد حاشیه‌های جدید نکروز ایجاد می‌کند؛ بدون Second-Look حدود ۴۰٪ بیماران نیازمند دبریدمان مجدد از دست می‌روند.',
        rationaleEn:
          'Precisely correct. Microvascular thrombosis continues demarcating over the first 24 hours; scheduled second-look surgery catches early progression before recurrent sepsis.',
      },
      {
        id: 'primary_skin_closure_in_first_operation',
        isCorrect: false,
        labelFa:
          'بستن کامل و بخیه پوست پرینه در پایان همان جراحی اول برای زیبایی زخم',
        labelEn:
          'Perform tight primary skin closure at the end of the first debridement',
        rationaleFa:
          'نادرست و مرگبار؛ بستن زخم عفونی بی‌هوازی محیط بسته ایجاد کرده و نکروز عمیق را تشدید می‌کند.',
        rationaleEn:
          'Fatal error. Closing an infected necrotizing wound traps anaerobes and accelerates recurrent gangrene.',
      },
      {
        id: 'routine_bilateral_orchiectomy_always',
        isCorrect: false,
        labelFa:
          'برداشتن همیشگی هر دو بیضه به‌دلیل نزدیکی به پوست نکروتیک اسكروتوم',
        labelEn:
          'Perform routine bilateral orchiectomy in all cases with scrotal skin necrosis',
        rationaleFa:
          'نادرست؛ بیضه‌ها خون‌رسانی مستقل از شریان‌های گنادی (مستقیم از آئورت شکمی) دارند و تقریباً همیشه سالم می‌مانند.',
        rationaleEn:
          'Surgical error. Testes derive direct retroperitoneal gonadal blood supply from the abdominal aorta and are nearly always spared.',
      },
      {
        id: 'stop_clindamycin_before_second_look',
        isCorrect: false,
        labelFa:
          'قطع کلیندامایسین در ساعت ۴ و ادامه آنتی‌بیوتیک تک‌دارویی با سفازولین',
        labelEn:
          'Stop clindamycin at hour 4 and de-escalate immediately to cefazolin monotherapy',
        rationaleFa:
          'نادرست؛ قطع زودهنگام پوشش بی‌هوازی و مهار توکسین پیش از ثبات کامل زخم خطر شوک توکسیک را برمی‌گرداند.',
        rationaleEn:
          'Unsafe error. Premature de-escalation before source stabilization and cultures invites polymicrobial relapse.',
      },
    ],
    pearlFa:
      'مروارید بالینی گانگرن فورنیه: «درد شدید نامتناسب + کرپیتاسیون = اتاق عمل فوری بدون اتلاف وقت برای CT»—هم‌زمان با دبریدمان رادیکال، پوشش سه‌گانه (کارباپنم/پیپ‌تازو + وانکومایسین + کلیندامایسین) بدهید، SGLT2i را قطع کنید و بازبینی ۲۴ ساعته (Second-Look) انجام دهید؛ بیضه‌ها معمولاً به دلیل خون‌رسانی مستقیم آئورتی سالم می‌مانند.',
    pearlEn:
      'Fournier Gangrene Pearl: Out-of-proportion perineal pain plus crepitus equals immediate OR debridement without CT delay—administer carbapenem/pip-tazo + vancomycin + clindamycin, discontinue SGLT2i, schedule a mandatory 12–24h second-look, and preserve testes unless directly necrotic.',
  },

  ischemic_low_flow_priapism: {
    id: 'ischemic_low_flow_priapism',
    code: 'UP-05',
    index: 4,
    category: 'gonadal_ischemia',
    primarySystem: 'reproductive',
    targetAnatomyId: 'male_gonads',
    targetScale: 'macro',
    targetSex: 'male',
    titleFa:
      'پریاپیسم ایسکمیک کم‌جریان (Ischemic Priapism) — آسپیراسیون و فنیل‌افرین داخل‌کورپورال و گارد بحران فشار α₁ (6.5h · pH 6.98)',
    titleEn:
      'Ischemic (Low-Flow) Corporal Compartment Syndrome — Aspiration, Intracavernosal Phenylephrine & α₁ BP Guard (6.5h, pH 6.98)',
    subtitleFa:
      'بلوک عصبی پشتی + آسپیراسیون خون اسیدوتیک + آلی‌کوت فنیل‌افرین داخل‌کورپورال (200–350 mcg) با پایش فشار خون برای جلوگیری از فیبروز دائمی',
    subtitleEn:
      'Dorsal Penile Block + Corporal Aspiration + Intracavernosal Phenylephrine (200–350 mcg) With BP/HR Guard to Prevent Erectile Fibrosis',
    patientProfileFa:
      'مرد ۲۹ ساله · تریت کم‌خونی داسی‌شکل / مصرف ترازودون · نعوظ دردناک سفت ۶٫۵ ساعته · گلانس نرم · گاز خون کورپورال pH 6.98 · pO₂ 22 · pCO₂ 78 · BP 124/76',
    patientProfileEn:
      '29yo Male · Sickle Cell Trait / Recent Trazodone · Painful Rigid Erection 6.5h · Soft Glans · Corporal Gas pH 6.98 · pO₂ 22 · pCO₂ 78 · BP 124/76',
    clinicalSummaryFa:
      'مرد ۲۹ ساله با سابقه صفت داسی‌شکل و مصرف ترازودون از ۶٫۵ ساعت پیش دچار نعوظ بسیار دردناک و سفت اجسام غاری (Corpora Cavernosa) در حالی که گلانس نرم است، شده است. گاز خون آسپیره‌شده از جسم غاری اسیدوز شدید، هیپوکسی و هیپرکاپنی را نشان می‌دهد (pH 6.98، pO₂ 22 mmHg، pCO₂ 78 mmHg) که تشخیص قطعی «پریاپیسم ایسکمیک کم‌جریان» است. این وضعیت یک سندرم کمپارتمان واقعی است که پس از ۱۲ تا ۲۴ ساعت به نکروز عضله صاف و ناتوانی جنسی دائمی می‌انجامد.',
    clinicalSummaryEn:
      'A 29-year-old man with sickle cell trait and trazodone exposure presents 6.5 hours into a painful, board-rigid erection with a soft glans. Corporal blood gas shows severe acidosis, hypoxia, and hypercapnia (pH 6.98, pO₂ 22 mmHg, pCO₂ 78 mmHg), confirming ischemic low-flow priapism—a true penile compartment syndrome causing irreversible smooth-muscle apoptosis and erectile fibrosis within 12–24 hours unless decompressed.',
    telemetryValues: [
      {
        id: 'cbg_ph_up05',
        labelFa: 'pH گاز خون کورپورال',
        labelEn: 'Corporal Blood Gas pH',
        value: '6.98',
        unit: '',
        reference: '7.35–7.45',
        status: 'critical',
      },
      {
        id: 'cbg_po2_up05',
        labelFa: 'فشار اکسیژن کورپورال (pO₂)',
        labelEn: 'Corporal pO₂',
        value: '22',
        unit: 'mmHg',
        reference: '> 75',
        status: 'critical',
      },
      {
        id: 'cbg_pco2_up05',
        labelFa: 'دی‌اکسیدکربن کورپورال (pCO₂)',
        labelEn: 'Corporal pCO₂',
        value: '78',
        unit: 'mmHg',
        reference: '35–45',
        status: 'critical',
      },
      {
        id: 'dur_up05',
        labelFa: 'مدت ایسکمی تا کنون',
        labelEn: 'Ischemia Duration',
        value: '6.5',
        unit: 'h',
        reference: '< 4 h',
        status: 'critical',
      },
      {
        id: 'sbp_up05',
        labelFa: 'فشار خون سیستولیک پایه',
        labelEn: 'Baseline Systemic SBP',
        value: '124',
        unit: 'mmHg',
        reference: '110–138',
        status: 'normal',
      },
      {
        id: 'glans_up05',
        labelFa: 'تومسانس گلانس / سفتی شفت',
        labelEn: 'Glans vs Shaft Exam',
        value: 'Soft Glans',
        unit: '',
        reference: 'Detumesced',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'تفاوت کلیدی پریاپیسم ایسکمیک کم‌جریان (pH 6.98، pO₂ 22) با پریاپیسم غیرایسکمیک چیست و چرا درمان‌های خوراکی یا یخ‌گذاری به تنهایی پس از ۶٫۵ ساعت ناکارآمد و مخرب‌اند؟',
    interpretationPromptEn:
      'What distinguishes ischemic low-flow priapism (pH 6.98, pO₂ 22) from non-ischemic priapism, and why are ice packs or oral terbutaline alone destructive at 6.5 hours?',
    interpretationOptions: [
      {
        id: 'corporal_compartment_syndrome_smooth_muscle_fibrosis',
        isCorrect: true,
        labelFa:
          'انسداد بازگشت وریدی جسم غاری یک سندرم کمپارتمان واقعی ایجاد کرده است؛ خون راکد و اسیدوز شدید (>4 ساعت) باعث مرگ عضله صاف و فیبروز دائمی می‌شود و نیازمند آسپیراسیون خون راکد + فنیل‌افرین داخل‌کورپورال است',
        labelEn:
          'Corporal veno-occlusion creates a true compartment syndrome with severe local hypoxia/acidosis driving smooth-muscle necrosis and irreversible erectile fibrosis; only corporal aspiration plus intracavernosal phenylephrine resolves it',
        rationaleFa:
          'کاملاً درست است. برخلاف نوع غیرایسکمیک (ناشی از فیستول شریانی تروما با گاز خون قرمز روشن pH ~7.40 و بدون درد)، پریاپیسم ایسکمیک اورژانس فوری ارولوژیک است.',
        rationaleEn:
          'Precisely correct. Unlike painless non-ischemic high-flow priapism (bright red blood, pH ~7.40), ischemic priapism causes rapid smooth-muscle necrosis and requires immediate corporal decompression.',
      },
      {
        id: 'high_flow_arterial_fistula_needs_observation',
        isCorrect: false,
        labelFa:
          'نوع پرجریان خوش‌خیم است که معمولاً خودبه‌خود طی ۷ روز با کمپرس سرد برطرف می‌شود',
        labelEn:
          'Benign high-flow arterial fistula that resolves spontaneously over 7 days with cold packs',
        rationaleFa:
          'نادرست؛ pH 6.98 و pO₂ 22 mmHg و درد شدید، پرجریان بودن را به‌طور قطع رد و ایسکمی شدید را اثبات می‌کند.',
        rationaleEn:
          'Diagnostic error. Acidotic hypoxic corporal blood (pH 6.98, pO₂ 22) proves low-flow ischemia, never benign high-flow priapism.',
      },
      {
        id: 'oral_sildenafil_vasodilates_veins_for_drainage',
        isCorrect: false,
        labelFa:
          'تجویز سیلدنافیل خوراکی برای گشاد کردن وریدهای جسم غاری و افزایش تخلیه خون',
        labelEn:
          'Administer oral sildenafil to dilate corporal vessels and restore venous outflow',
        rationaleFa:
          'نادرست و فاجعه‌بار؛ مهارکننده‌های PDE5 شریان‌های جسم غاری را گشاد کرده و احتقان و ایسکمی را تشدید می‌کنند.',
        rationaleEn:
          'Harmful error. PDE5 inhibitors increase arterial inflow and worsen corporal compartment pressure.',
      },
      {
        id: 'ice_pack_and_oral_terbutaline_for_12_hours',
        isCorrect: false,
        labelFa:
          'گذاشتن کیسه یخ و تربوتالین خوراکی و بررسی مجدد ۱۲ ساعت بعد',
        labelEn:
          'Apply ice packs, give oral terbutaline, and reassess 12 hours later',
        rationaleFa:
          'نادرست؛ پس از ۶٫۵ ساعت ایسکمی، انتظار ۱۲ ساعت دیگر به ۱۸٫۵ ساعت می‌رسد که تقریباً با فیبروز و اختلال نعوظ دائمی برابر است.',
        rationaleEn:
          'Irreversible error. Delaying definitive corporal aspiration beyond 12–18 hours leads to permanent erectile fibrosis.',
      },
    ],
    strategyPromptFa:
      'کدام پروتکل مداخله‌ای استاندارد خط اول اورولوژی در پریاپیسم ایسکمیک ۶٫۵ ساعته است؟',
    strategyPromptEn:
      'Which first-line interventional urology protocol is the gold standard at 6.5 hours of ischemic priapism?',
    strategyOptions: [
      {
        id: 'dorsal_block_aspiration_phenylephrine_bp_monitor',
        isCorrect: true,
        labelFa:
          'بلوک عصبی پشتی با لیدوکائین بدون اپی‌نفرین + آسپیراسیون و شستشوی سالین خون تیره اسیدوتیک + تزریق پله‌ای فنیل‌افرین رقیق‌شده داخل‌کورپورال (100–500 mcg هر ۳–۵ دقیقه) همراه با مانیتورینگ مداوم BP و ECG',
        labelEn:
          'Dorsal penile nerve block (plain lidocaine, zero epinephrine) + corporal dark blood aspiration/saline irrigation + serial diluted intracavernosal phenylephrine (100–500 mcg q3–5min) with continuous BP/ECG monitoring',
        rationaleFa:
          'کاملاً درست است. فنیل‌افرین آگونیست انتخابی α₁ با کمترین اثر β قلبی است؛ آسپیراسیون فشار کمپارتمان را پایین آورده و محیط اسیدوتیک را پاک می‌کند تا فنیل‌افرین روی گیرنده‌های α₁ مؤثر شود.',
        rationaleEn:
          'Precisely correct. Selective α₁ phenylephrine minimizes β-mediated arrhythmia risk, while prior aspiration restores local pH so α₁ smooth-muscle contraction succeeds.',
      },
      {
        id: 'intracavernosal_high_dose_epinephrine_bolus',
        isCorrect: false,
        labelFa:
          'تزریق مستقیم ۱ میلی‌گرم اپی‌نفرین غلیظ داخل جسم غاری بدون آسپیراسیون قبلی',
        labelEn:
          'Inject 1 mg undiluted epinephrine directly into the corpus cavernosum without aspiration',
        rationaleFa:
          'نادرست و مرگبار؛ تزریق مستقیم اپی‌نفرین بدون رقیق‌سازی می‌تواند تاکی‌آریتمی بطنی و بحران شدید فشار خون ایجاد کند؛ هم‌چنین در لیدوکائین بلوک آلت هرگز اپی‌نفرین استفاده نمی‌شود.',
        rationaleEn:
          'Lethal error. Undiluted epinephrine triggers malignant hypertension and ventricular arrhythmias; always use selective phenylephrine and epinephrine-free local anesthetic.',
      },
      {
        id: 'immediate_open_proximal_shunt_before_meds',
        isCorrect: false,
        labelFa:
          'انجام شانت جراحی پروگزیمال باز بدون تلاش برای آسپیراسیون یا فنیل‌افرین داخل‌کورپورال',
        labelEn:
          'Proceed directly to open proximal surgical shunt without attempting aspiration or phenylephrine',
        rationaleFa:
          'نادرست؛ شانت جراحی (ابتدا دیستال، سپس پروگزیمال) تنها در صورت شکست ۱ ساعت آسپیراسیون و فنیل‌افرین انجام می‌شود.',
        rationaleEn:
          'Premature surgery error. Distal shunting is reserved for priapism refractory to adequate corporal aspiration and phenylephrine.',
      },
      {
        id: 'exchange_transfusion_alone_without_aspiration',
        isCorrect: false,
        labelFa:
          'تعویض خون سیستمیک برای صفت داسی‌شکل بدون هیچ مداخله موضعی در آلت',
        labelEn:
          'Perform systemic exchange transfusion alone without local penile aspiration/phenylephrine',
        rationaleFa:
          'نادرست؛ حتی در بیماری داسی‌شکل (و به‌ویژه در صفت داسی‌شکل)، آسپیراسیون و فنیل‌افرین داخل‌کورپورال پایه اصلی نجات بافت است و تعویض خون به‌تنهایی کمپارتمان را باز نمی‌کند.',
        rationaleEn:
          'Insufficient error. Systemic transfusion alone does not decompress the corporal compartment; local aspiration and phenylephrine are first-line.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتراسیون آلی‌کوت فنیل‌افرین داخل‌کورپورال و حجم آسپیراسیون/شستشوی سالین',
      modeLabelEn:
        'Intracavernosal Phenylephrine Aliquot & Corporal Aspiration Volume Titration',
      primaryMetricLabelFa: 'pH گاز خون کورپورال',
      primaryMetricLabelEn: 'Corporal Blood Gas pH',
      primaryMetricShort: 'CBG-pH',
      primaryMetricUnit: 'pH',
      primaryMetricDecimals: 2,
      primaryAxisMin: 6.9,
      primaryAxisMax: 7.45,
      primaryAxisMid: 7.18,
      baselinePrimaryMetric: 6.98,
      secondaryMetricLabelFa: 'فشار خون سیستولیک سیستمیک (SBP)',
      secondaryMetricLabelEn: 'Systemic Systolic BP (SBP)',
      secondaryMetricShort: 'SBP',
      secondaryMetricUnit: 'mmHg',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 100,
      secondaryAxisMax: 195,
      secondaryAxisMid: 148,
      baselineSecondaryMetric: 124,
      clinicalIndexLabelFa: 'گارد بحران فشار خون α₁ / اسیدوز کورپورال',
      clinicalIndexLabelEn: 'α₁ Hypertensive / Acidosis Guard',
      primaryControl: {
        labelFa: 'دوز آلی‌کوت فنیل‌افرین داخل‌کورپورال',
        labelEn: 'Phenylephrine Aliquot Dose',
        unit: 'mcg',
        min: 50,
        max: 600,
        step: 25,
        initial: 75,
        targetMin: 200,
        targetMax: 350,
        optimal: 250,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'حجم آسپیراسیون و شستشوی سالین',
        labelEn: 'Aspiration & Irrigation Volume',
        unit: 'mL',
        min: 10,
        max: 120,
        step: 5,
        initial: 15,
        targetMin: 50,
        targetMax: 80,
        optimal: 65,
        decimals: 0,
      },
      targetPrimaryMin: 7.28,
      targetPrimaryMax: 7.38,
      targetSecondaryMin: 114,
      targetSecondaryMax: 138,
      targetGoalFa:
        'هدف: بازیابی pH کورپورال به ۷٫۲۸ تا ۷٫۳۸ با فنیل‌افرین ۲۰۰ تا ۳۵۰ mcg + آسپیراسیون ۵۰ تا ۸۰ mL و حفظ SBP سیستمیک ایمن بین ۱۱۴ تا ۱۳۸ mmHg',
      targetGoalEn:
        'Target: Restore corporal pH to 7.28–7.38 with 200–350 mcg phenylephrine + 50–80 mL aspiration while keeping systemic SBP 114–138 mmHg',
      lowPrimaryNoteFa:
        'خطر: pH کورپورال زیر ۷٫۲۸ — حجم آسپیراسیون (<50 mL) یا دوز فنیل‌افرین (<200 mcg) برای برطرف کردن اسیدوز و تومسانس ناکافی است.',
      lowPrimaryNoteEn:
        'Critical: Corporal pH <7.28—insufficient aspiration (<50 mL) or phenylephrine (<200 mcg) is failing to reverse compartment acidosis.',
      targetNoteFa:
        'محدوده بهینه: پاک‌سازی خون اسیدوتیک، انقباض مؤثر عضله صاف سینوزوئیدی (دتومسانس کامل) و ثبات کامل فشار خون سیستمیک.',
      targetNoteEn:
        'Optimal Window: Acidotic blood evacuated, sinusoidal smooth muscle contracted (full detumescence), and stable systemic BP without α₁ surge.',
      highPrimaryNoteFa:
        'هشدار: شستشوی بیش‌ازحد یا تعادل نامناسب نیاز به بازبینی دارد.',
      highPrimaryNoteEn: 'Caution: Re-evaluate aspiration and dose balance.',
      lowSecondaryNoteFa:
        'فشار خون در محدوده پایین است؛ بررسی کنید.',
      lowSecondaryNoteEn: 'Caution: Verify systemic blood pressure.',
      highSecondaryNoteFa:
        'خطر: فشار سیستولیک بالای ۱۳۸ mmHg — جذب سیستمیک دوز بالای فنیل‌افرین (>350 mcg) باعث بحران فشار خون α₁، سردرد شدید و برادی‌کاردی رفلکسی شده است.',
      highSecondaryNoteEn:
        'Hazard: SBP >138 mmHg—systemic absorption of high-dose phenylephrine (>350 mcg) is causing α₁ hypertensive crisis and reflex bradycardia.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر بحران هیپرتانسیون سیستمیک با فنیل‌افرین (>400 mcg) یا خون‌ریزی/هماتوم کورپورال (>95 mL)!',
      extraHazardNoteEn:
        'Critical Hazard: Risk of systemic α₁ hypertensive surge (>400 mcg) or corporal hematoma (>95 mL)!',
    },
    reassessmentPromptFa:
      'اگر با وجود ۱ ساعت آسپیراسیون مکرر و دوز تجمعی فنیل‌افرین تا سقف ۱۰۰۰ میکروگرم همچنان سفتی و اسیدوز کورپورال پابرجا بماند، گام بعدی چیست؟',
    reassessmentPromptEn:
      'If corporal rigidity and acidosis persist despite 1 hour of aspiration and cumulative phenylephrine (up to 1000 mcg), what is the next definitive step?',
    reassessmentOptions: [
      {
        id: 'escalate_to_distal_cavernoglanular_shunt',
        isCorrect: true,
        labelFa:
          'توقف فنیل‌افرین در سقف تجمعی ایمن (1000 mcg/1h) و انتقال فوری به اتاق عمل برای ایجاد شانت دیستال کاورنوگلانولار (مانند T-shunt یا Al-Ghorab) جهت تخلیه مداوم کمپارتمان',
        labelEn:
          'Stop phenylephrine at the 1000 mcg/1h ceiling and escalate immediately to a distal cavernoglanular shunt (e.g., T-shunt or Al-Ghorab) for continuous compartment decompression',
        rationaleFa:
          'کاملاً درست است. شانت دیستال ایمن‌تر و کم‌عارضه‌تر از شانت پروگزیمال است و توقف فنیل‌افرین در سقف ایمن مانع مسمومیت سیستمیک α₁ می‌شود.',
        rationaleEn:
          'Precisely correct. Distal cavernoglanular shunts are first-line surgical decompression when intracavernosal α₁ therapy fails, avoiding cumulative phenylephrine toxicity.',
      },
      {
        id: 'continue_phenylephrine_up_to_5000mcg',
        isCorrect: false,
        labelFa:
          'ادامه تزریق فنیل‌افرین تا ۵۰۰۰ میکروگرم طی ۳ ساعت آینده با وجود فشار 195/115',
        labelEn:
          'Continue phenylephrine up to 5000 mcg over 3 hours despite BP 195/115 mmHg',
        rationaleFa:
          'نادرست و مرگبار؛ عبور از سقف ۱۰۰۰ میکروگرم خطر خونریزی مغزی و ادم ریوی هیپرتانسیو دارد در حالی که عضله صاف اسیدوتیک دیگر پاسخ نمی‌دهد.',
        rationaleEn:
          'Lethal error. Acidotic smooth muscle loses α-adrenergic responsiveness while excess phenylephrine triggers hypertensive stroke or pulmonary edema.',
      },
      {
        id: 'prescribe_trazodone_and_sildenafil_at_discharge',
        isCorrect: false,
        labelFa:
          'تجویز ترازودون و سیلدنافیل هنگام ترخیص برای تسکین اضطراب و حفظ نعوظ',
        labelEn:
          'Prescribe trazodone and sildenafil on discharge for anxiety and erectile maintenance',
        rationaleFa:
          'نادرست؛ ترازودون عامل مستقیم پریاپیسم ایسکمیک در این بیمار بوده و باید فوراً جایگزین شود.',
        rationaleEn:
          'Contraindicated error. Trazodone is a classic α-blocking trigger of ischemic priapism and must be discontinued permanently.',
      },
      {
        id: 'apply_tight_elastic_compression_bandage_at_home',
        isCorrect: false,
        labelFa:
          'بستن باند کشی سفت دور آلت تناسلی پس از شانت و عدم پایش تومسانس یا عفونت',
        labelEn:
          'Apply a tight constrictive elastic bandage post-shunt without monitoring perfusion',
        rationaleFa:
          'نادرست؛ پانسمان تنگ باعث نکروز پوست و انسداد مجدد تخلیه شانت می‌شود.',
        rationaleEn:
          'Harmful error. Tight circumferential dressings risk penile skin necrosis and shunt occlusion.',
      },
    ],
    pearlFa:
      'مروارید بالینی پریاپیسم ایسکمیک: «سندرم کمپارتمان آلت را با گاز خون (pH < 7.25) بشناسید»—ابتدا بلوک بدون اپی‌نفرین، آسپیراسیون خون تیره و فنیل‌افرین (200–350 mcg با پایش BP) انجام دهید؛ اگر ظرف ۱ ساعت (سقف 1000 mcg) باز نشد، فوراً شانت دیستال (T-shunt) بزنید.',
    pearlEn:
      'Ischemic Priapism Pearl: Diagnose penile compartment syndrome via corporal blood gas (pH <7.25)—use an epinephrine-free dorsal block, aspirate stagnant blood, titrate diluted phenylephrine (200–350 mcg with BP monitoring), and escalate promptly to a distal cavernoglanular shunt if refractory at 1 hour.',
  },
};

export const UROLOGY_PELVIC_CASE_LIST: readonly UrologyPelvicCaseSpec[] =
  UROLOGY_PELVIC_CASE_IDS.map((id) => UROLOGY_PELVIC_CASES[id]);

export function getClinicalUrologyPelvicCaseSpec(
  caseId: UrologyPelvicCaseId,
): UrologyPelvicCaseSpec {
  return UROLOGY_PELVIC_CASES[caseId];
}

export function createInitialClinicalUrologyPelvicState(): ClinicalUrologyPelvicState {
  return {
    view: 'hub',
    activeCaseId: null,
    activeRun: null,
    lastResult: null,
    caseResults: {},
  };
}

function clampControlValue(
  control: UrologyPelvicControlSpec,
  raw: number,
): number {
  const safe = Number.isFinite(raw) ? raw : control.initial;
  const clamped = Math.min(control.max, Math.max(control.min, safe));
  const steps = Math.round((clamped - control.min) / control.step);
  const snapped = control.min + steps * control.step;
  const factor = Math.pow(10, control.decimals);
  return Math.round(snapped * factor) / factor;
}

function clampAxis(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export function simulateUrologyPelvicTelemetry(
  spec: UrologyPelvicCaseSpec,
  rawPrimary: number,
  rawSecondary: number,
): UrologyPelvicTelemetrySimulation {
  const pCtrl = clampControlValue(spec.titration.primaryControl, rawPrimary);
  const sCtrl = clampControlValue(
    spec.titration.secondaryControl,
    rawSecondary,
  );

  let predictedPrimary = spec.titration.baselinePrimaryMetric;
  let predictedSecondary = spec.titration.baselineSecondaryMetric;
  let clinicalIndexText = 'NOMINAL';
  let extraHazard = false;

  switch (spec.id) {
    case 'obstructive_pyonephrosis_urosepsis': {
      // pCtrl: PCN Drainage Rate (20 - 150 mL/h, target 75 - 105)
      // sCtrl: Norepinephrine MAP Target (55 - 100 mmHg, target 66 - 76)
      predictedPrimary = clampAxis(45 - pCtrl * 0.365, 4, 44);
      const decompressionBonus = pCtrl >= 75 ? (pCtrl - 75) * 0.018 : 0;
      const underDrainPenalty = pCtrl < 75 ? (75 - pCtrl) * 0.055 : 0;
      const podPenalty = pCtrl > 115 ? (pCtrl - 115) * 0.04 : 0;
      const mapHypoPenalty = sCtrl < 66 ? (66 - sCtrl) * 0.24 : 0;
      const mapSpasmPenalty = sCtrl > 82 ? (sCtrl - 82) * 0.14 : 0;
      predictedSecondary = clampAxis(
        1.75 -
          Math.min(0.45, decompressionBonus) +
          underDrainPenalty +
          podPenalty +
          mapHypoPenalty +
          mapSpasmPenalty,
        0.7,
        6.5,
      );

      if (pCtrl > 115 || sCtrl > 82 || pCtrl < 70) {
        extraHazard = true;
      }
      clinicalIndexText =
        pCtrl > 115
          ? `POD / BLEED · ${Math.round(pCtrl)} mL/h`
          : sCtrl > 82
            ? `RENAL VASOSPASM · MAP ${Math.round(sCtrl)}`
            : pCtrl < 75
              ? `PYELOVENOUS RISK · RPP ${Math.round(predictedPrimary)}`
              : `Decompressed · RPP ${Math.round(predictedPrimary)}`;
      break;
    }

    case 'ruptured_ectopic_hemoperitoneum': {
      // pCtrl: 1:1 Blood Rate (100 - 800 mL/h, target 350 - 500)
      // sCtrl: Permissive SBP Target (70 - 130 mmHg, target 84 - 96)
      const popOffPenalty = sCtrl > 105 ? (sCtrl - 105) * 0.032 : 0;
      const hypoPenalty = sCtrl < 80 ? (80 - sCtrl) * 0.045 : 0;
      const tacoPenalty = pCtrl > 575 ? (pCtrl - 575) * 0.0022 : 0;
      const rateDist = Math.abs(pCtrl - 425) / 350;
      predictedPrimary = clampAxis(
        0.78 + rateDist * 0.45 + popOffPenalty + hypoPenalty + tacoPenalty,
        0.5,
        1.88,
      );

      const bloodGain = (pCtrl - 100) * 0.011;
      const rebleedDrop = sCtrl > 105 ? (sCtrl - 105) * 0.11 : 0;
      predictedSecondary = clampAxis(
        6.1 + bloodGain - rebleedDrop,
        5.1,
        13.2,
      );

      if (sCtrl > 105 || sCtrl < 80 || pCtrl > 575) {
        extraHazard = true;
      }
      clinicalIndexText =
        sCtrl > 105
          ? `CLOT POP-OFF · SBP ${Math.round(sCtrl)}`
          : pCtrl > 575
            ? `TACO OVERLOAD · ${Math.round(pCtrl)}`
            : sCtrl < 80
              ? `SHOCK HYPOXIA · SBP ${Math.round(sCtrl)}`
              : `Hemostatic · SI ${predictedPrimary.toFixed(2)}`;
      break;
    }

    case 'ovarian_torsion_ischemia': {
      // pCtrl: Door-to-Detorsion Time (30 - 300 min, target 30 - 90)
      // sCtrl: Balanced Crystalloid Rate (40 - 280 mL/h, target 100 - 160)
      const timeDelayPenalty = pCtrl > 90 ? (pCtrl - 90) * 0.34 : 0;
      const edemaPenalty = sCtrl > 180 ? (sCtrl - 180) * 0.22 : 0;
      const dehydrationPenalty = sCtrl < 80 ? (80 - sCtrl) * 0.36 : 0;
      predictedPrimary = clampAxis(
        93 - timeDelayPenalty - edemaPenalty - dehydrationPenalty,
        18,
        98,
      );
      predictedSecondary = clampAxis(
        94 - (pCtrl > 90 ? (pCtrl - 90) * 0.27 : 0) - edemaPenalty * 0.45,
        28,
        98,
      );

      if (pCtrl > 105 || sCtrl > 190 || sCtrl < 80) {
        extraHazard = true;
      }
      clinicalIndexText =
        pCtrl > 105
          ? `INFARCTION RISK · ${Math.round(pCtrl)} min`
          : sCtrl > 190
            ? `STROMAL EDEMA · ${Math.round(sCtrl)} mL/h`
            : sCtrl < 80
              ? `HEMOCONCENTRATION · ${Math.round(sCtrl)}`
              : `Ovary Salvaged · ${Math.round(pCtrl)} min`;
      break;
    }

    case 'fournier_necrotizing_gangrene': {
      // pCtrl: Fascial Debridement Margin (40 - 100 %, target 88 - 98)
      // sCtrl: Norepinephrine MAP Target (55 - 105 mmHg, target 66 - 78)
      const residualNecrosis = pCtrl < 88 ? (88 - pCtrl) * 0.095 : 0;
      const mapLowPenalty = sCtrl < 66 ? (66 - sCtrl) * 0.22 : 0;
      const mapHighSpasm = sCtrl > 84 ? (sCtrl - 84) * 0.14 : 0;
      predictedPrimary = clampAxis(
        1.55 + residualNecrosis + mapLowPenalty + mapHighSpasm,
        0.7,
        7.3,
      );

      const sphincterPenalty = pCtrl > 98 ? (pCtrl - 98) * 10 : 0;
      predictedSecondary = clampAxis(
        pCtrl * 0.94 - mapLowPenalty * 6 - sphincterPenalty,
        22,
        98,
      );

      if (pCtrl < 88 || pCtrl > 98 || sCtrl > 84) {
        extraHazard = true;
      }
      clinicalIndexText =
        pCtrl < 88
          ? `RESIDUAL NECROSIS · ${Math.round(pCtrl)}%`
          : pCtrl > 98
            ? `SPHINCTER RISK · ${Math.round(pCtrl)}%`
            : sCtrl > 84
              ? `PERINEAL ISCHEMIA · MAP ${Math.round(sCtrl)}`
              : `Fascia Cleared · ${Math.round(pCtrl)}%`;
      break;
    }

    case 'ischemic_low_flow_priapism': {
      // pCtrl: Phenylephrine Aliquot (50 - 600 mcg, target 200 - 350)
      // sCtrl: Aspiration & Irrigation Volume (10 - 120 mL, target 50 - 80)
      const aspGain = Math.min(80, sCtrl) * 0.0038;
      const phenGain = Math.min(300, pCtrl) * 0.00048;
      const hematomaPenalty = sCtrl > 95 ? (sCtrl - 95) * 0.004 : 0;
      predictedPrimary = clampAxis(
        6.92 + aspGain + phenGain - hematomaPenalty,
        6.91,
        7.42,
      );

      const pressorSurge = pCtrl > 350 ? (pCtrl - 350) * 0.24 : 0;
      predictedSecondary = clampAxis(118 + pCtrl * 0.04 + pressorSurge, 108, 192);

      if (pCtrl > 400 || sCtrl > 95 || pCtrl < 175) {
        extraHazard = true;
      }
      clinicalIndexText =
        pCtrl > 400
          ? `α₁ HTN CRISIS · ${Math.round(predictedSecondary)} mmHg`
          : sCtrl > 95
            ? `HEMATOMA RISK · ${Math.round(sCtrl)} mL`
            : pCtrl < 175
              ? `PERSISTENT RIGIDITY · ${Math.round(pCtrl)} mcg`
              : `Detumesced · pH ${predictedPrimary.toFixed(2)}`;
      break;
    }
  }

  let primaryZone: UrologyPelvicPrimaryZone = 'target';
  if (predictedPrimary < spec.titration.targetPrimaryMin) {
    primaryZone = 'low_hazard';
  } else if (predictedPrimary > spec.titration.targetPrimaryMax) {
    primaryZone = 'high_hazard';
  }

  let secondaryZone: UrologyPelvicSecondaryZone = 'target';
  if (predictedSecondary < spec.titration.targetSecondaryMin) {
    secondaryZone = 'low_hazard';
  } else if (predictedSecondary > spec.titration.targetSecondaryMax) {
    secondaryZone = 'high_hazard';
  }

  const primaryCtrlInBand =
    pCtrl >= spec.titration.primaryControl.targetMin &&
    pCtrl <= spec.titration.primaryControl.targetMax;
  const secondaryCtrlInBand =
    sCtrl >= spec.titration.secondaryControl.targetMin &&
    sCtrl <= spec.titration.secondaryControl.targetMax;

  const isWithinSafeWindow =
    primaryZone === 'target' &&
    secondaryZone === 'target' &&
    primaryCtrlInBand &&
    secondaryCtrlInBand &&
    !extraHazard;

  const organAtRisk = !isWithinSafeWindow;

  const pSpan = Math.max(
    0.1,
    spec.titration.primaryControl.max - spec.titration.primaryControl.min,
  );
  const sSpan = Math.max(
    0.1,
    spec.titration.secondaryControl.max - spec.titration.secondaryControl.min,
  );
  const pDist = Math.abs(pCtrl - spec.titration.primaryControl.optimal) / pSpan;
  const sDist =
    Math.abs(sCtrl - spec.titration.secondaryControl.optimal) / sSpan;
  const precisionPercent = Math.max(
    35,
    Math.min(100, Math.round(100 - (pDist * 48 + sDist * 48))),
  );

  // Build deterministic 12-hour trajectory curves (0h to 12h, 13 points)
  const primaryPoints: { h: number; value: number }[] = [];
  const secondaryPoints: { h: number; value: number }[] = [];
  for (let h = 0; h <= 12; h += 1) {
    const progress = 1 - Math.exp(-h / 3.2);
    const pWave =
      spec.titration.baselinePrimaryMetric +
      (predictedPrimary - spec.titration.baselinePrimaryMetric) * progress;
    const sWave =
      spec.titration.baselineSecondaryMetric +
      (predictedSecondary - spec.titration.baselineSecondaryMetric) * progress;
    primaryPoints.push({
      h,
      value: clampAxis(
        pWave,
        spec.titration.primaryAxisMin,
        spec.titration.primaryAxisMax,
      ),
    });
    secondaryPoints.push({
      h,
      value: clampAxis(
        sWave,
        spec.titration.secondaryAxisMin,
        spec.titration.secondaryAxisMax,
      ),
    });
  }

  return {
    primaryControlValue: pCtrl,
    secondaryControlValue: sCtrl,
    predictedPrimaryMetric: predictedPrimary,
    predictedSecondaryMetric: predictedSecondary,
    clinicalIndexText,
    primaryZone,
    secondaryZone,
    extraHazard,
    organAtRisk,
    isWithinSafeWindow,
    precisionPercent,
    primaryPoints,
    secondaryPoints,
  };
}

export function openClinicalUrologyPelvicCase(
  state: ClinicalUrologyPelvicState,
  caseId: UrologyPelvicCaseId,
): ClinicalUrologyPelvicState {
  const spec = getClinicalUrologyPelvicCaseSpec(caseId);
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

export function submitClinicalUrologyPelvicInterpretation(
  state: ClinicalUrologyPelvicState,
  optionId: string,
): ClinicalUrologyPelvicState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getClinicalUrologyPelvicCaseSpec(run.caseId);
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

export function submitClinicalUrologyPelvicStrategy(
  state: ClinicalUrologyPelvicState,
  optionId: string,
): ClinicalUrologyPelvicState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getClinicalUrologyPelvicCaseSpec(run.caseId);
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

export function setClinicalUrologyPelvicPrimary(
  state: ClinicalUrologyPelvicState,
  rawValue: number,
): ClinicalUrologyPelvicState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getClinicalUrologyPelvicCaseSpec(run.caseId);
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

export function setClinicalUrologyPelvicSecondary(
  state: ClinicalUrologyPelvicState,
  rawValue: number,
): ClinicalUrologyPelvicState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getClinicalUrologyPelvicCaseSpec(run.caseId);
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

export function selectClinicalUrologyPelvicReassessment(
  state: ClinicalUrologyPelvicState,
  optionId: string,
): ClinicalUrologyPelvicState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getClinicalUrologyPelvicCaseSpec(run.caseId);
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

export function submitClinicalUrologyPelvicStabilization(
  state: ClinicalUrologyPelvicState,
): ClinicalUrologyPelvicState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }

  const spec = getClinicalUrologyPelvicCaseSpec(run.caseId);
  const sim = simulateUrologyPelvicTelemetry(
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
          'هر دو کانال همودینامیک و دکمپرسیون لگنی-ارولوژیک در پنجره ایمن تثبیت شدند! پیش از ثبت نهایی، اقدام پیگیری بالینی را انتخاب کنید.',
        feedbackEn:
          'Both urologic decompression and hemodynamic channels are inside the safe window! Select the bedside follow-up safeguard before confirming.',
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

  const result: UrologyPelvicCaseResult = {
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
  const mergedBest: UrologyPelvicCaseResult =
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

export function tickClinicalUrologyPelvicCase(
  state: ClinicalUrologyPelvicState,
  deltaSeconds: number,
): ClinicalUrologyPelvicState {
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

export function returnToClinicalUrologyPelvicHub(
  state: ClinicalUrologyPelvicState,
): ClinicalUrologyPelvicState {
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

export function openClinicalUrologyPelvicCompleteView(
  state: ClinicalUrologyPelvicState,
): ClinicalUrologyPelvicState {
  const summary = computeClinicalUrologyPelvicSummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalUrologyPelvicSummary(
  state: ClinicalUrologyPelvicState,
): ClinicalUrologyPelvicSummary {
  const totalCases = UROLOGY_PELVIC_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let stabPrecSum = 0;

  for (const id of UROLOGY_PELVIC_CASE_IDS) {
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

  let rank: UrologyPelvicRank = 'uro_pelvic_resident';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'chief_urology_pelvic_specialist';
  } else if (isComplete && totalStars >= 11) {
    rank = 'uro_surgical_director';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'acute_pelvic_fellow';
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
