import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const PULM_PH_CASE_IDS = [
  'massive_hemoptysis_bronchial_artery',
  'pah_rv_failure_crisis',
  'status_asthmaticus_auto_peep',
  'acute_chest_syndrome_sickle',
  'central_airway_obstruction_tracheal',
] as const;

export type PulmPhCaseId = (typeof PULM_PH_CASE_IDS)[number];

export type PulmPhCategory =
  | 'hemoptysis_bleed'
  | 'pulmonary_vascular'
  | 'obstructive_airway'
  | 'interventional_airway';

export type PulmPhFilterCategory = 'all' | PulmPhCategory;

export type PulmPhView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type PulmPhStep = 'interpretation' | 'strategy' | 'stabilization';

export type PulmPhPrimaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type PulmPhSecondaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type PulmPhRank =
  | 'pulmonary_resident'
  | 'bronchoscopy_fellow'
  | 'pulm_vascular_director'
  | 'chief_interventional_pulmonologist';

export interface PulmPhTelemetryMetric {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface PulmPhOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface PulmPhControlSpec {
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

export interface PulmPhTitrationSpec {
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
  primaryControl: PulmPhControlSpec;
  secondaryControl: PulmPhControlSpec;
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

export interface PulmPhCaseSpec {
  id: PulmPhCaseId;
  code: string;
  index: number;
  category: PulmPhCategory;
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
  telemetryValues: readonly PulmPhTelemetryMetric[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly PulmPhOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly PulmPhOptionSpec[];
  titration: PulmPhTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly PulmPhOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActivePulmPhRun {
  caseId: PulmPhCaseId;
  step: PulmPhStep;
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

export interface PulmPhCaseResult {
  caseId: PulmPhCaseId;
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

export interface ClinicalPulmPhState {
  view: PulmPhView;
  activeCaseId: PulmPhCaseId | null;
  activeRun: ActivePulmPhRun | null;
  lastResult: PulmPhCaseResult | null;
  caseResults: Partial<Record<PulmPhCaseId, PulmPhCaseResult>>;
}

export interface ClinicalPulmPhSummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageStabilizationPrecision: number;
  rank: PulmPhRank;
}

export interface PulmPhTelemetrySimulation {
  primaryControlValue: number;
  secondaryControlValue: number;
  predictedPrimaryMetric: number;
  predictedSecondaryMetric: number;
  clinicalIndexText: string;
  primaryZone: PulmPhPrimaryZone;
  secondaryZone: PulmPhSecondaryZone;
  extraHazard: boolean;
  airwayAtRisk: boolean;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  primaryPoints: readonly { h: number; value: number }[];
  secondaryPoints: readonly { h: number; value: number }[];
}

export const PULM_PH_CASES: Record<PulmPhCaseId, PulmPhCaseSpec> = {
  massive_hemoptysis_bronchial_artery: {
    id: 'massive_hemoptysis_bronchial_artery',
    code: 'PULM-01',
    index: 0,
    category: 'hemoptysis_bleed',
    primarySystem: 'respiratory',
    targetAnatomyId: 'bronchi',
    targetScale: 'meso',
    titleFa:
      'هموپتیزی ماسیف شریان برونشیال (>500 mL) — جداسازی ریه سالم و آمبولیزاسیون شریان برونشیال (Bleed 96 mL/h · SpO₂ 79%)',
    titleEn:
      'Massive Bronchial-Artery Hemoptysis (>500 mL) — Lung Isolation & Emergent BAE (Bleed 96 mL/h, SpO₂ 79%)',
    subtitleFa:
      'پوزیشن سمت درگیر به پایین + جداسازی ریه + آمبولیزاسیون شریان برونشیال (BAE) و مهار فشار سیستولیک با حفاظت از شریان نخاعی آدامکیویچ',
    subtitleEn:
      'Bleeding-Side-Down Positioning + Lung Isolation + Bronchial Artery Embolization (BAE) & SBP Control with Spinal Artery Guard',
    patientProfileFa:
      'مرد ۵۸ ساله · برونشکتازی پس از سل در لوب فوقانی راست · خلط خونی روشن >250 mL در ۲ ساعت · SpO₂ 79% · BP 158/94',
    patientProfileEn:
      '58yo Male · Post-TB Right Upper Lobe Bronchiectasis · >250 mL Bright-Red Hemoptysis in 2h · SpO₂ 79% · BP 158/94',
    clinicalSummaryFa:
      'بیمار ۵۸ ساله با سابقه برونشکتازی کاویتاری لوب فوقانی راست دچار سرفه خونی حجیم (حدود ۹۶ mL/h) و افت سریع اکسیژن شریانی (SpO₂ 79%) شده است. در هموپتیزی ماسیف علت اصلی مرگ نه شوک هیپوولمیک بلکه خفگی (آسفیکسی) ناشی از غرق‌شدن فضای مرده ۱۵۰ میلی‌لیتری راه‌های هوایی و ریه سالم مقابل در خون است. بیش از ۹۰٪ موارد از گردش پرفشار سیستمیک شریان‌های برونشیال منشأ می‌گیرند.',
    clinicalSummaryEn:
      'A 58-year-old man with right upper lobe post-tuberculous bronchiectasis presents with active bright-red hemoptysis (~96 mL/h) and rapidly falling SpO₂ (79%). In massive hemoptysis, death occurs from asphyxiation as blood floods the ~150 mL conducting airway dead space and spills into the healthy contralateral lung—not from exsanguination. Over 90% of cases originate from the high-pressure systemic bronchial arteries.',
    telemetryValues: [
      {
        id: 'bleed_rate',
        labelFa: 'نرخ خونریزی برونشیال',
        labelEn: 'Active Airway Bleeding',
        value: '96',
        unit: 'mL/h',
        reference: '< 15',
        status: 'critical',
      },
      {
        id: 'spo2',
        labelFa: 'اشباع اکسیژن (SpO₂)',
        labelEn: 'Arterial SpO₂',
        value: '79',
        unit: '%',
        reference: '92–98',
        status: 'critical',
      },
      {
        id: 'sbp',
        labelFa: 'فشار خون سیستولیک (SBP)',
        labelEn: 'Systolic BP (SBP)',
        value: '158',
        unit: 'mmHg',
        reference: '105–125',
        status: 'critical',
      },
      {
        id: 'hr',
        labelFa: 'ضربان قلب (HR)',
        labelEn: 'Heart Rate (HR)',
        value: '124',
        unit: 'bpm',
        reference: '60–100',
        status: 'caution',
      },
      {
        id: 'hb',
        labelFa: 'هموگلوبین پایه (Hb)',
        labelEn: 'Baseline Hemoglobin',
        value: '11.4',
        unit: 'g/dL',
        reference: '13.0–16.5',
        status: 'caution',
      },
      {
        id: 'ct_source',
        labelFa: 'یافته CTA قفسه سینه',
        labelEn: 'Chest CTA Finding',
        value: 'RUL Bronch Art',
        unit: '',
        reference: 'Hypertrophied',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'چرا مرگ در هموپتیزی ماسیف معمولاً با سرعت برق‌آسا رخ می‌دهد و کدام بستر عروقی منشأ اصلی بیش از ۹۰٪ این خونریزی‌ها است؟',
    interpretationPromptEn:
      'Why is massive hemoptysis immediately lethal even before major hemoglobin drops, and which vascular bed causes >90% of episodes?',
    interpretationOptions: [
      {
        id: 'asphyxiation_systemic_bronchial_artery',
        isCorrect: true,
        labelFa:
          'خفگی (آسفیکسی) ناشی از پر شدن فضای مرده ~150 mL راه‌های هوایی و غرق شدن ریه سالم؛ منشأ >90% شریان‌های برونشیال پرفشار (گردش سیستمیک)',
        labelEn:
          'Asphyxiation as blood floods the ~150 mL tracheobronchial dead space and contralateral healthy lung; >90% arise from high-pressure systemic bronchial arteries',
        rationaleFa:
          'کاملاً درست است. حجم کل فضای راه‌های هوایی هدایتی حدود ۱۵۰ میلی‌لیتر است؛ بنابراین حتی ۴۰۰ میلی‌لیتر خون می‌تواند پیش از افت قابل‌توجه هموگلوبین باعث انسداد کامل تهویه شود. فشار سیستمیک شریان برونشیال دلیل تند بودن خونریزی است.',
        rationaleEn:
          'Precisely correct. Because conducting airway volume is only ~150 mL, modest blood volumes rapidly cause fatal asphyxiation. Systemic arterial pressure inside hypertrophied bronchial arteries drives brisk hemorrhage.',
      },
      {
        id: 'hypovolemic_shock_low_pressure_veins',
        isCorrect: false,
        labelFa:
          'شوک هیپوولمیک ناشی از پارگی وریدهای کم‌فشار ریوی بدون تهدید فوری برای راه هوایی',
        labelEn:
          'Pure hypovolemic shock from low-pressure pulmonary veins with minimal immediate airway risk',
        rationaleFa:
          'نادرست است؛ تهدید اول و فوری هموپتیزی ماسیف انسداد راه هوایی و هیپوکسمی است و منشأ اصلی شریان‌های برونشیال پرفشار هستند.',
        rationaleEn:
          'Incorrect. Asphyxiation kills far earlier than hypovolemia, and high-pressure bronchial arteries—not pulmonary veins—drive >90% of massive hemoptysis.',
      },
      {
        id: 'benign_epistaxis_postnasal_drip',
        isCorrect: false,
        labelFa:
          'خونریزی ساده بینی و سینوس‌ها که صرفاً با تامپون بینی و ترخیص سرپایی کنترل می‌شود',
        labelEn:
          'Benign posterior epistaxis mimicking hemoptysis that resolves with nasal packing alone',
        rationaleFa:
          'نادرست؛ بیمار دارای برونشکتازی کاویتاری راست، افت SpO₂ به ۷۹٪ و هیپرتروفی شریان برونشیال در CTA است.',
        rationaleEn:
          'Incorrect. Cavitary RUL bronchiectasis, SpO₂ 79%, and CTA bronchial-artery hypertrophy confirm true life-threatening lower-airway hemorrhage.',
      },
      {
        id: 'isolated_pulmonary_edema_fluid',
        isCorrect: false,
        labelFa:
          'ادم ریوی کاردیوژنیک صرف که با فوروزماید وریدی و نیتروگلیسیرین بدون محافظت راه هوایی درمان می‌شود',
        labelEn:
          'Pure cardiogenic pulmonary edema manageable with IV furosemide without airway isolation',
        rationaleFa:
          'نادرست؛ خلط کف‌آلود صورتی با خونریزی روشن و لخته‌دار شریان برونشیال کاملاً متفاوت است.',
        rationaleEn:
          'Incorrect. Frank bright-red clotting hemoptysis reflects bronchial-arterial rupture rather than hydrostatic pulmonary edema.',
      },
    ],
    strategyPromptFa:
      'کدام بسته اقدام فوری بیشترین شانس حفظ اکسیژناسیون ریه سالم چپ و کنترل قطعی خونریزی لوب فوقانی راست را دارد؟',
    strategyPromptEn:
      'Which immediate salvage bundle best protects the healthy left lung while achieving definitive hemostasis for right upper lobe bleeding?',
    strategyOptions: [
      {
        id: 'right_side_down_isolation_bae_sbp',
        isCorrect: true,
        labelFa:
          'قرار دادن بیمار به پهلوی راست (سمت خونریزی‌دهنده به پایین) + لوله بزرگ/بلوکر برونشی برای ایزوله کردن ریه سالم + آمبولیزاسیون عاجل شریان برونشیال (BAE) + مهار فشار سیستولیک (105–125)',
        labelEn:
          'Place patient right-lateral decubitus (bleeding side down) + large-bore ETT/bronchial blocker to isolate the left lung + emergent bronchial artery embolization (BAE) + SBP control (105–125)',
        rationaleFa:
          'کاملاً درست است. خواباندن سمت خونریزی‌دهنده به پایین با کمک جاذبه مانع سرریز خون به ریه سالم چپ می‌شود؛ جداسازی ریه و BAE (نرخ موفقیت اولیه ۸۵–۹۵٪) درمان انتخابی استاندارد طلایی هستند.',
        rationaleEn:
          'Precisely correct. Bleeding-side-down gravity protection shields the healthy left lung; bronchial blocker isolation plus emergent BAE (85–95% immediate success) is the gold-standard definitive therapy.',
      },
      {
        id: 'left_side_down_supine_anticoag',
        isCorrect: false,
        labelFa:
          'خواباندن بیمار به پهلوی چپ (ریه سالم به پایین) و شروع هپارین پروفیلاکتیک جهت جلوگیری از لخته شدن راه هوایی',
        labelEn:
          'Position left-lateral decubitus (healthy lung down) and start heparin to prevent airway clot formation',
        rationaleFa:
          'نادرست و مرگبار؛ قرار دادن ریه سالم در پایین باعث سرازیر شدن خون به ریه سالم چپ و خفگی آنی می‌شود و هپارین خونریزی را تشدید می‌کند.',
        rationaleEn:
          'Fatal error. Placing the healthy lung dependent floods it with blood via gravity, and heparin amplifies lethal hemorrhage.',
      },
      {
        id: 'awake_chest_physio_cough_assist',
        isCorrect: false,
        labelFa:
          'فیزیوتراپی شدید قفسه سینه، ساکشن عمیق کورکورانه و تجویز موکولیتیک استنشاقی',
        labelEn:
          'Aggressive chest percussion physiotherapy and inhaled mucolytics to mobilize bronchial clots',
        rationaleFa:
          'نادرست؛ کوبیدن قفسه سینه لخته‌های محافظ شریان برونشیال را جدا کرده و خونریزی را طغیانی می‌کند.',
        rationaleEn:
          'Dangerous error. Chest percussion dislodges fragile hemostatic clots and triggers catastrophic re-bleeding.',
      },
      {
        id: 'immediate_nonselective_coiling_without_angio',
        isCorrect: false,
        labelFa:
          'تزریق سیستمیک آلتپلاز برای حل کردن لخته‌های نایژه و به تعویق انداختن آنژیوگرافی تا ۴۸ ساعت بعد',
        labelEn:
          'Systemic IV alteplase to clear endobronchial clots while deferring angiography for 48 hours',
        rationaleFa:
          'نادرست و فاجعه‌بار؛ ترومبولیتیک سیستمیک در هموپتیزی فعال مطلقاً ممنوع است.',
        rationaleEn:
          'Catastrophic error. Systemic thrombolysis is strictly contraindicated in active massive hemoptysis.',
      },
    ],
    titration: {
      modeLabelFa: 'تیتراسیون آمبولیزاسیون شریان برونشیال (BAE) و سقف فشار سیستولیک',
      modeLabelEn: 'Bronchial Artery Embolization (BAE) & Systolic BP Ceiling Protocol',
      primaryMetricLabelFa: 'نرخ خونریزی برونشیال',
      primaryMetricLabelEn: 'Bronchial Bleeding Rate',
      primaryMetricShort: 'Bleed',
      primaryMetricUnit: 'mL/h',
      primaryMetricDecimals: 0,
      primaryAxisMin: 0,
      primaryAxisMax: 120,
      primaryAxisMid: 60,
      baselinePrimaryMetric: 96,
      secondaryMetricLabelFa: 'اشباع اکسیژن ریه محافظت‌شده (SpO₂)',
      secondaryMetricLabelEn: 'Protected-Lung SpO₂',
      secondaryMetricShort: 'SpO₂',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 72,
      secondaryAxisMax: 100,
      secondaryAxisMid: 86,
      baselineSecondaryMetric: 79,
      clinicalIndexLabelFa: 'ایمنی شریان نخاعی آدامکیویچ و ریه سالم',
      clinicalIndexLabelEn: 'Adamkiewicz Spinal Guard / Isolation',
      primaryControl: {
        labelFa: 'درصد مهار BAE و ایزولاسیون برونشی',
        labelEn: 'BAE Hemostasis & Lung Isolation',
        unit: '%',
        min: 20,
        max: 100,
        step: 5,
        initial: 30,
        targetMin: 75,
        targetMax: 95,
        optimal: 85,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'سقف فشار سیستولیک (IV Nicardipine)',
        labelEn: 'Target Systolic BP Ceiling',
        unit: 'mmHg',
        min: 75,
        max: 165,
        step: 5,
        initial: 155,
        targetMin: 105,
        targetMax: 125,
        optimal: 115,
        decimals: 0,
      },
      targetPrimaryMin: 0,
      targetPrimaryMax: 18,
      targetSecondaryMin: 92,
      targetSecondaryMax: 98,
      targetGoalFa:
        'هدف: کاهش نرخ خونریزی به ۰ تا ۱۸ mL/h با مهار سوپر-سلکتیو ۷۵ تا ۹۵٪ + بازیابی SpO₂ به ۹۲ تا ۹۸٪ با فشار سیستولیک ۱۰۵ تا ۱۲۵ mmHg',
      targetGoalEn:
        'Target: Cut bronchial bleeding to 0–18 mL/h via 75–95% super-selective BAE + restore SpO₂ to 92–98% with SBP 105–125 mmHg',
      lowPrimaryNoteFa:
        'هشدار: آمبولیزاسیون غیرانتخابی بیش از حد (>95%) خطر برگشت میکروسفر به شریان نخاعی قدامی (آدامکیویچ) و پاراپلژی دارد.',
      lowPrimaryNoteEn:
        'Hazard: Over-aggressive non-selective embolization (>95%) risks embolic reflux into the anterior spinal artery of Adamkiewicz.',
      targetNoteFa:
        'محدوده بهینه: هموستاز مؤثر شریان برونشیال، ریه سالم چپ کاملاً محافظت‌شده و جریان نخاعی ایمن است.',
      targetNoteEn:
        'Optimal Window: Effective super-selective bronchial hemostasis, clean contralateral ventilation, and intact spinal cord perfusion.',
      highPrimaryNoteFa:
        'خطر: خونریزی برونشیال همچنان فعال (>18 mL/h)؛ یا BAE ناکافی است یا فشار سیستولیک بالای ۱۲۵ mmHg لخته را پس می‌زند.',
      highPrimaryNoteEn:
        'Critical: Active bronchial bleeding (>18 mL/h)—either BAE occlusion is incomplete or elevated SBP (>125 mmHg) is blowing clots off.',
      lowSecondaryNoteFa:
        'خطر: SpO₂ زیر ۹۲٪ — خونریزی کنترل نشده، افت فشار شدید (<100 mmHg) یا رفلاکس آمبولیک اکسیژناسیون را مختل کرده است.',
      lowSecondaryNoteEn:
        'Warning: SpO₂ <92%—ongoing airway flooding, severe hypotension (<100 mmHg), or embolic reflux is compromising gas exchange.',
      highSecondaryNoteFa:
        'هشدار: عدم تعادل همودینامیک تنفسی.',
      highSecondaryNoteEn:
        'Caution: Hemodynamic-respiratory imbalance detected.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر ایسکمی نخاعی (شریان آدامکیویچ) بر اثر آمبولیزاسیون >95% یا افت فشار <100 mmHg یا جهش فشار >135 mmHg!',
      extraHazardNoteEn:
        'Critical Hazard: Risk of anterior spinal artery ischemia (>95% reflux or SBP <100 mmHg) or hypertensive re-bleeding (>135 mmHg)!',
    },
    reassessmentPromptFa:
      'مهم‌ترین معاینه بالینی فوری پس از پایان آمبولیزاسیون شریان برونشیال (BAE) برای کشف مهلک‌ترین عارضه عصبی آن چیست؟',
    reassessmentPromptEn:
      'What is the mandatory immediate post-BAE bedside neurological check to detect its most feared complication?',
    reassessmentOptions: [
      {
        id: 'lower_extremity_motor_sensory_spinal_check',
        isCorrect: true,
        labelFa:
          'معاینه فوری قدرت حرکتی و حس اندام‌های تحتانی و عملکرد اسفنکتر جهت رد ایسکمی نخاعی ناشی از شاخه شریان آدامکیویچ + پایش عود خلط خونی',
        labelEn:
          'Immediate bilateral lower-extremity motor/sensory and bladder exam to rule out spinal cord ischemia (anterior spinal artery of Adamkiewicz) + recurrent hemoptysis check',
        rationaleFa:
          'کاملاً درست است. شریان برونشیال راست اغلب تنه مشترک بین‌دنده‌ای-برونشیال دارد که می‌تواند به شریان رادیکولومدولاری نخاع متصل باشد؛ کشف سریع ضعف پاها امکان افزایش MAP و درناژ CSF را فراهم می‌کند.',
        rationaleEn:
          'Precisely correct. Right intercostobronchial trunks frequently share collaterals with anterior spinal radicular arteries; early recognition of paraparesis enables urgent MAP augmentation and lumbar CSF drainage.',
      },
      {
        id: 'remove_ett_immediately_in_angio_suite',
        isCorrect: false,
        labelFa:
          'اکستوباسیون فوری روی تخت آنژیوگرافی بدون بررسی قدرت اندام‌های تحتانی یا برونکوسکوپی پاکسازی لخته',
        labelEn:
          'Immediate extubation on the angiography table without neuro exam or bronchoscopic clot clearance',
        rationaleFa:
          'نادرست؛ خطر عود زودرس خونریزی و انسداد لخته‌ای و عدم کشف آسیب نخاعی بسیار بالاست.',
        rationaleEn:
          'Unsafe error. Premature extubation risks early re-bleeding asphyxiation and misses spinal cord ischemia.',
      },
      {
        id: 'start_full_dose_apixaban_same_evening',
        isCorrect: false,
        labelFa:
          'شروع ضدانعقاد کامل خوراکی در همان شب جهت پیشگیری از آمبولی ریه',
        labelEn:
          'Initiate full-dose therapeutic apixaban that evening for DVT prophylaxis',
        rationaleFa:
          'نادرست؛ ضدانعقاد کامل بلافاصله پس از هموپتیزی ماسیف موجب عود مهلک خونریزی می‌شود.',
        rationaleEn:
          'Hazardous error. Full anticoagulation right after massive hemoptysis provokes fatal recurrent bleeding.',
      },
      {
        id: 'skip_tb_fungal_workup',
        isCorrect: false,
        labelFa:
          'عدم نیاز به کشت خلط، ارزیابی آسپرژیلوما یا بررسی علت زمینه‌ای پس از توقف خونریزی',
        labelEn:
          'Skip mycobacterial/aspergilloma workup once bleeding ceases because BAE cures underlying disease',
        rationaleFa:
          'نادرست؛ BAE کنترل فوری است و بدون درمان عفونت زمینه‌ای (سل، آسپرژیلوما یا برونشکتازی) عود خونریزی رخ می‌دهد.',
        rationaleEn:
          'Incorrect. BAE is a temporizing/stabilizing measure; treating underlying infection or mycetoma prevents recurrence.',
      },
    ],
    pearlFa:
      'مروارید بالینی ریه مداخله‌ای: در هموپتیزی ماسیف، خونریزی نمی‌کشد بلکه «آسفیکسی» می‌کشد. همیشه سمت خونریزی‌دهنده را پایین بخوابانید، از آمبولیزاسیون سوپر-سلکتیو (BAE) بهره ببرید و بلافاصله پس از پروسیجر قدرت پاها را برای رد ایسکمی شریان نخاعی آدامکیویچ معاینه کنید.',
    pearlEn:
      'Interventional Pulmonology Pearl: Asphyxiation—not exsanguination—kills in massive hemoptysis. Position bleeding-side-down, perform super-selective BAE under controlled SBP, and always check lower-extremity motor strength post-procedure for spinal artery ischemia.',
  },

  pah_rv_failure_crisis: {
    id: 'pah_rv_failure_crisis',
    code: 'PULM-02',
    index: 1,
    category: 'pulmonary_vascular',
    primarySystem: 'respiratory',
    targetAnatomyId: 'pulmonary_capillary',
    targetScale: 'micro',
    titleFa:
      'بحران پرفشاری شریان ریوی (PAH) و نارسایی حاد بطن راست — اپوپروستنول و حفظ پرفیوژن کرونری RV (mPAP 64 · CI 1.4)',
    titleEn:
      'Pulmonary Arterial Hypertension (PAH) Acute RV Failure Crisis — Epoprostenol & RV Coronary Guard (mPAP 64, CI 1.4)',
    subtitleFa:
      'گشادکننده عروق ریوی (اپوپروستنول) + حفظ فشار پرفیوژن کرونری بطن راست با نوراپی‌نفرین بدون بارگذاری مایع یا اینتوباسیون پرخطر',
    subtitleEn:
      'Pulmonary Vasodilator (Epoprostenol) + Norepinephrine Systemic MAP Guard Preventing RV Spiral of Death & Fluid Overload',
    patientProfileFa:
      'زن ۳۶ ساله · PAH ایدیوپاتیک (گروه ۱) · قطع ناگهانی پمپ پروستاسیکلین · mPAP 64 mmHg · BP 82/50 (MAP 58) · سپتوم D-شکل · لاکتات 5.2',
    patientProfileEn:
      '36yo Female · Idiopathic Group 1 PAH · Abrupt Prostacyclin Pump Failure · mPAP 64 mmHg · BP 82/50 (MAP 58) · D-Shaped Septum · Lactate 5.2',
    clinicalSummaryFa:
      'بیمار ۳۶ ساله مبتلا به پرفشاری شریان ریوی (PAH) به دنبال انسداد کاتتر پمپ پروستاسیکلین دچار شوک کاردیوژنیک بطن راست (CI 1.4 L/min/m²، mPAP 64 mmHg و MAP 58 mmHg) شده است. در اکو بالین بطن راست به‌شدت متسع بوده و سپتوم بین‌بطنی به داخل بطن چپ برجسته شده است (D-sign). برخلاف بطن چپ، پرفیوژن کرونری بطن راست هیپرتروفی‌شده به شدت به بالا ماندن MAP سیستمیک نسبت به فشار بطن راست وابسته است.',
    clinicalSummaryEn:
      'A 36-year-old woman with idiopathic Group 1 PAH presents in acute right ventricular cardiogenic shock (CI 1.4 L/min/m², mPAP 64 mmHg, MAP 58 mmHg) after accidental prostacyclin catheter dislodgement. Bedside echo reveals massive RV dilation with septal bowing into the LV (D-shaped LV). When systemic MAP drops below RV systolic pressure, right coronary artery perfusion ceases, triggering the lethal "RV spiral of death".',
    telemetryValues: [
      {
        id: 'mpap',
        labelFa: 'فشار متوسط شریان ریوی (mPAP)',
        labelEn: 'Mean PA Pressure (mPAP)',
        value: '64',
        unit: 'mmHg',
        reference: '31–46',
        status: 'critical',
      },
      {
        id: 'ci',
        labelFa: 'شاخص قلبی (Cardiac Index)',
        labelEn: 'Cardiac Index (CI)',
        value: '1.4',
        unit: 'L/min/m²',
        reference: '2.2–3.1',
        status: 'critical',
      },
      {
        id: 'map',
        labelFa: 'فشار متوسط شریانی (MAP)',
        labelEn: 'Systemic MAP',
        value: '58',
        unit: 'mmHg',
        reference: '68–80',
        status: 'critical',
      },
      {
        id: 'cvp',
        labelFa: 'فشار ورید مرکزی (CVP)',
        labelEn: 'Central Venous Pressure',
        value: '21',
        unit: 'mmHg',
        reference: '8–12',
        status: 'critical',
      },
      {
        id: 'lactate',
        labelFa: 'لاکتات شریانی',
        labelEn: 'Arterial Lactate',
        value: '5.2',
        unit: 'mmol/L',
        reference: '< 2.0',
        status: 'critical',
      },
      {
        id: 'spo2',
        labelFa: 'اشباع اکسیژن (SpO₂)',
        labelEn: 'Arterial SpO₂',
        value: '89',
        unit: '%',
        reference: '> 92',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا تزریق ۲ لیتر سرم نمکی سریع یا افت فشار سیستمیک (MAP 58) در بحران بطن راست PAH موجب «مارپیچ مرگ RV» می‌شود؟',
    interpretationPromptEn:
      'Why do rapid 2 L crystalloid boluses or systemic hypotension (MAP 58) precipitate the lethal "RV spiral of death" in PAH crisis?',
    interpretationOptions: [
      {
        id: 'septal_shift_and_rca_coronary_ischemia',
        isCorrect: true,
        labelFa:
          'مایع اضافی اتساع بطن راست و جابجایی سپتوم به چپ (افت پرشدگی LV) را تشدید می‌کند و افت MAP زیر فشار RV باعث توقف خون‌رسانی کرونری بطن راست (RCA) و ایسکمی کشنده آن می‌شود',
        labelEn:
          'Excess preload worsens RV overdistension and leftward septal shift (crushing LV filling), while MAP falling below RV pressure halts right coronary perfusion and induces ischemic RV arrest',
        rationaleFa:
          'کاملاً درست است. بطن راست در PAH روی بخش نزولی منحنی فرانک-استارلینگ قرار دارد؛ مایع اضافی برون‌ده را کم می‌کند و افت MAP نسبت به فشار بطن راست، جریان کرونری راست را قطع می‌کند.',
        rationaleEn:
          'Precisely correct. An overloaded RV in PAH sits on the descending limb of the Frank-Starling curve—fluid boluses choke LV filling via septal bowing while hypotension starves the hypertrophied RV myocardium of RCA blood flow.',
      },
      {
        id: 'rv_needs_massive_preload_bolus',
        isCorrect: false,
        labelFa:
          'بطن راست در PAH دچار کم‌آبی است و به ۴ لیتر کریستالوئید سریع برای باز کردن عروق ریه نیاز دارد',
        labelEn:
          'The failing PAH right ventricle is volume-depleted and requires 4 L rapid crystalloid boluses',
        rationaleFa:
          'نادرست و مرگبار؛ CVP بیمار ۲۱ mmHg است و سپتوم D-شکل نشانگر اضافه‌بار شدید حجمی بطن راست است.',
        rationaleEn:
          'Lethal mistake. CVP 21 mmHg and a D-shaped septum prove severe RV volume overload; extra fluid triggers cardiac arrest.',
      },
      {
        id: 'pure_left_ventricular_outflow_block',
        isCorrect: false,
        labelFa:
          'مشکل اصلی تنگی دریچه آئورت چپ است و قطع پمپ پروستاسیکلین ارتباطی با شوک ندارد',
        labelEn:
          'Primary aortic stenosis is causing shock and prostacyclin pump interruption is incidental',
        rationaleFa:
          'نادرست؛ نیمه‌عمر اپوپروستنول ۳ تا ۶ دقیقه است و قطع ناگهانی آن بلافاصله پرفشاری ریوی جهشی (Rebound PH) و شوک RV ایجاد می‌کند.',
        rationaleEn:
          'Incorrect. Epoprostenol has a 3–6 minute half-life; pump interruption causes violent rebound pulmonary vasoconstriction within minutes.',
      },
      {
        id: 'routine_high_peep_intubation_first',
        isCorrect: false,
        labelFa:
          'اینتوباسیون فوری با پروپوفول دوز بالا و PEEP 14 بهترین راه آرام کردن بطن راست است',
        labelEn:
          'Immediate intubation with high-dose propofol and PEEP 14 cmH₂O is first-line RV therapy',
        rationaleFa:
          'نادرست و فاجعه‌بار؛ پروپوفول MAP را می‌اندازد و فشار مثبت/PEEP بالا مقاومت عروق ریوی (PVR) را تشدید کرده و در لحظه اینتوباسیون ایست قلبی ایجاد می‌کند.',
        rationaleEn:
          'Catastrophic error. Propofol vasoplegia plus high-PEEP positive-pressure ventilation routinely causes peri-intubation cardiac arrest in PAH.',
      },
    ],
    strategyPromptFa:
      'کدام بسته احیای همودینامیک، استاندارد طلایی برای شکستن بحران نارسایی حاد بطن راست در PAH است؟',
    strategyPromptEn:
      'Which hemodynamic rescue bundle is the gold standard to break acute PAH right ventricular failure?',
    strategyOptions: [
      {
        id: 'restart_epoprostenol_norepi_diuresis_avoid_intubation',
        isCorrect: true,
        labelFa:
          'ازسرگیری فوری اپوپروستنول (وریدی/استنشاقی) برای کاهش پس‌بار ریوی + نوراپی‌نفرین/وازوپرسین جهت تثبیت MAP 68–80 (پرفیوژن کرونری RV) + دیورز ملایم و پرهیز از اینتوباسیون غیرضروری',
        labelEn:
          'Immediately restart epoprostenol (IV/inhaled) to drop PVR + norepinephrine/vasopressin targeting MAP 68–80 (RV coronary perfusion) + gentle diuresis & avoid intubation if possible',
        rationaleFa:
          'کاملاً درست است. کاهش مقاومت عروق ریوی با پروستاسیکلین در کنار حفظ MAP سیستمیک بالاتر از فشار RV با نوراپی‌نفرین (و پرهیز از مایع اضافی یا تهویه فشارمثبت) مارپیچ مرگ بطن راست را معکوس می‌کند.',
        rationaleEn:
          'Precisely correct. Restoring prostacyclin rapidly unloads RV afterload, while norepinephrine maintains systemic MAP > RV pressure to restore right coronary perfusion without fluid overload.',
      },
      {
        id: 'rapid_saline_plus_beta_blocker',
        isCorrect: false,
        labelFa:
          'تزریق ۳ لیتر نرمال سالین + متوپرولول وریدی برای کند کردن ضربان قلب',
        labelEn:
          'Infuse 3 L normal saline plus IV metoprolol to slow sinus tachycardia',
        rationaleFa:
          'نادرست و کشنده؛ تاکی‌کاردی جبرانی برای حفظ برون‌ده بطن راست ضروری است و بتابلوکر + مایع سریع موجب ایست قلبی می‌شود.',
        rationaleEn:
          'Fatal error. Beta-blockers blunt essential compensatory contractility/chronotropy while fluid boluses crush the LV.',
      },
      {
        id: 'iv_nitroprusside_monotherapy',
        isCorrect: false,
        labelFa:
          'انفوزیون نیتروپروساید وریدی بدون وازوپرسور تا افت فشار به MAP 50',
        labelEn:
          'IV sodium nitroprusside monotherapy lowering systemic MAP to 50 mmHg',
        rationaleFa:
          'نادرست؛ گشادکننده عروق سیستمیک بدون حمایت فشار، پرفیوژن کرونری بطن راست را نابود می‌کند.',
        rationaleEn:
          'Lethal error. Non-selective systemic vasodilation collapses MAP and starves the RV myocardium.',
      },
      {
        id: 'phenylephrine_high_dose_only',
        isCorrect: false,
        labelFa:
          'تجویز دوز بالای فنیل‌افرین به تنهایی بدون راه‌اندازی مجدد پروستاسیکلین',
        labelEn:
          'High-dose phenylephrine alone without restarting pulmonary vasodilator therapy',
        rationaleFa:
          'نادرست؛ فنیل‌افرین با تحریک خالص آلفا-۱ عروق ریوی را نیز منقبض کرده، PVR را بالا می‌برد و برادی‌کاردی رفلکسی ایجاد می‌کند.',
        rationaleEn:
          'Harmful error. Pure α₁ stimulation with phenylephrine raises pulmonary vascular resistance and worsens RV afterload.',
      },
    ],
    titration: {
      modeLabelFa: 'تیتراسیون اپوپروستنول (پس‌بار ریوی) و نوراپی‌نفرین (پرفیوژن کرونری RV)',
      modeLabelEn: 'Epoprostenol Afterload Unloading & Norepinephrine RV Perfusion Protocol',
      primaryMetricLabelFa: 'فشار متوسط شریان ریوی (mPAP)',
      primaryMetricLabelEn: 'Mean PA Pressure (mPAP)',
      primaryMetricShort: 'mPAP',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 18,
      primaryAxisMax: 76,
      primaryAxisMid: 47,
      baselinePrimaryMetric: 64,
      secondaryMetricLabelFa: 'شاخص برون‌ده قلبی (CI)',
      secondaryMetricLabelEn: 'Cardiac Index (CI)',
      secondaryMetricShort: 'CI',
      secondaryMetricUnit: 'L/min/m²',
      secondaryMetricDecimals: 1,
      secondaryAxisMin: 1.0,
      secondaryAxisMax: 3.6,
      secondaryAxisMid: 2.3,
      baselineSecondaryMetric: 1.4,
      clinicalIndexLabelFa: 'نسبت پرفیوژن کرونری RV (MAP − mPAP)',
      clinicalIndexLabelEn: 'RV Coronary Gradient (MAP − mPAP)',
      primaryControl: {
        labelFa: 'انفوزیون اپوپروستنول (Epoprostenol)',
        labelEn: 'IV/Inhaled Epoprostenol',
        unit: 'ng/kg/min',
        min: 2,
        max: 30,
        step: 2,
        initial: 4,
        targetMin: 10,
        targetMax: 18,
        optimal: 14,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'هدف فشار سیستمیک نوراپی‌نفرین (MAP)',
        labelEn: 'Norepinephrine Systemic MAP',
        unit: 'mmHg',
        min: 52,
        max: 96,
        step: 2,
        initial: 58,
        targetMin: 68,
        targetMax: 80,
        optimal: 74,
        decimals: 0,
      },
      targetPrimaryMin: 31,
      targetPrimaryMax: 46,
      targetSecondaryMin: 2.2,
      targetSecondaryMax: 3.1,
      targetGoalFa:
        'هدف: کاهش mPAP به ۳۱ تا ۴۶ mmHg با اپوپروستنول ۱۰ تا ۱۸ ng/kg/min + بازیابی CI به ۲٫۲ تا ۳٫۱ L/min/m² با MAP ۶۸ تا ۸۰ mmHg',
      targetGoalEn:
        'Target: Lower mPAP to 31–46 mmHg with epoprostenol 10–18 ng/kg/min + restore CI to 2.2–3.1 L/min/m² at systemic MAP 68–80 mmHg',
      lowPrimaryNoteFa:
        'هشدار: دوز بیش از حد اپوپروستنول (>20 ng/kg/min) باعث وازوپلژی سیستمیک، شانت V/Q و افت شدید پرفیوژن کرونری می‌شود.',
      lowPrimaryNoteEn:
        'Hazard: Excessive epoprostenol (>20 ng/kg/min) causes systemic vasoplegia, V/Q shunt hypoxemia, and coronary collapse.',
      targetNoteFa:
        'محدوده بهینه: پس‌بار ریوی مهار شده، گرادیان کرونری بطن راست مثبت و برون‌ده قلبی (CI) بازیابی شده است.',
      targetNoteEn:
        'Optimal Window: Pulmonary afterload unloaded, positive RV coronary perfusion gradient maintained, and cardiac index restored.',
      highPrimaryNoteFa:
        'خطر: پس‌بار شریان ریوی همچنان بحرانی (mPAP > 46 mmHg)؛ دوز اپوپروستنول ناکافی است یا تنگ‌کننده بیش از حد عروق ریوی فعال است.',
      highPrimaryNoteEn:
        'Critical: mPAP remains >46 mmHg—epoprostenol dosing is sub-therapeutic or excessive vasopressor is raising PVR.',
      lowSecondaryNoteFa:
        'خطر: شاخص قلبی همچنان پایین (<2.2 L/min/m²)؛ فشار سیستمیک <66 mmHg باعث ایسکمی کرونری RV یا پس‌بار ریوی بالا مانع تخلیه بطن راست است.',
      lowSecondaryNoteEn:
        'Critical: Cardiac Index <2.2 L/min/m²—either MAP <66 mmHg is causing RV ischemia or unresolved PVR is blocking RV ejection.',
      highSecondaryNoteFa:
        'هشدار: برون‌ده بیش‌تحریک‌شده همراه با ریسک آریتمی.',
      highSecondaryNoteEn:
        'Caution: Hyperdynamic output risking tachyarrhythmia.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر کلاپس وازوپلژیک پروستاسیکلین (>20) یا ایسکمی کرونری RV (MAP < 66) یا افزایش PVR با فشار بیش از حد (>86)!',
      extraHazardNoteEn:
        'Critical Hazard: Risk of prostacyclin vasoplegia (>20), RV coronary ischemia (MAP <66), or pressor-induced PVR spike (>86)!',
    },
    reassessmentPromptFa:
      'کدام نکته ایمنی حیاتی در مدیریت کاتتر و تداوم درمان اپوپروستنول در بخش مراقبت‌های ویژه باید رعایت شود؟',
    reassessmentPromptEn:
      'Which mandatory ICU catheter-safety rule governs continuous IV epoprostenol infusion in PAH?',
    reassessmentOptions: [
      {
        id: 'dedicated_lumen_no_flush_backup_pump',
        isCorrect: true,
        labelFa:
          'اختصاص یک لومن اختصاصی (بدون تزریق بولوس یا فلاش دیگر داروها در آن خط) + آماده بودن پمپ و کیسه جایگزین یدک در بالین (نیمه‌عمر ۳–۶ دقیقه)',
        labelEn:
          'Use a strictly dedicated central lumen (never flush or co-infuse other drugs) + keep a primed backup pump/cassette at bedside due to its 3–6 minute half-life',
        rationaleFa:
          'کاملاً درست است. فلاش کردن خط اپوپروستنول بولوس مرگبار وازودیلاتاسیون ایجاد می‌کند و قطع حتی چنددقیقه‌ای خط بدون پمپ پشتیبان، بحران جهشی (Rebound PH) را برمی‌گرداند.',
        rationaleEn:
          'Precisely correct. Flushing an epoprostenol line delivers a catastrophic vasodilator bolus, whereas even a brief interruption triggers rebound pulmonary hypertensive crisis within minutes.',
      },
      {
        id: 'flush_line_with_saline_every_shift',
        isCorrect: false,
        labelFa:
          'فلاش کردن خط اپوپروستنول با ۱۰ میلی‌لیتر نرمال سالین در هر شیفت برای جلوگیری از گرفتگی',
        labelEn:
          'Flush the active epoprostenol lumen with 10 mL normal saline every shift to maintain patency',
        rationaleFa:
          'نادرست و مرگبار؛ فلاش کردن خط دارو را به صورت بولوس وارد گردش خون کرده و کلاپس فشار خون آنی ایجاد می‌کند.',
        rationaleEn:
          'Fatal error. Flushing pushes concentrated epoprostenol as a bolus, causing instant cardiovascular collapse.',
      },
      {
        id: 'pause_infusion_2hours_for_ct_scan',
        isCorrect: false,
        labelFa:
          'قطع ۲ ساعته انفوزیون هنگام انتقال به سی‌تی‌اسکن جهت سادگی جابجایی بیمار',
        labelEn:
          'Pause epoprostenol for 2 hours during CT transport to simplify pump tubing',
        rationaleFa:
          'نادرست و کشنده؛ نیمه‌عمر اپوپروستنول تنها چند دقیقه است و قطع آن منجر به ایست قلبی در اتاق سی‌تی می‌شود.',
        rationaleEn:
          'Lethal error. Stopping epoprostenol even briefly precipitates lethal rebound RV failure during transport.',
      },
      {
        id: 'stop_oxygen_at_spo2_88',
        isCorrect: false,
        labelFa:
          'قطع اکسیژن مکمل هنگام SpO₂ 88% زیرا هیپوکسی اثری روی مقاومت عروق ریوی ندارد',
        labelEn:
          'Discontinue supplemental oxygen at SpO₂ 88% since hypoxia does not affect pulmonary arteries',
        rationaleFa:
          'نادرست؛ هیپوکسی آلوئولی محرک قوی وازوکانستریکشن هیپوکسیک ریوی (HPV) است و SpO₂ باید بالای ۹۲٪ حفظ شود.',
        rationaleEn:
          'Incorrect. Alveolar hypoxia strongly triggers hypoxic pulmonary vasoconstriction (HPV), spiking PVR; keep SpO₂ ≥ 92%.',
      },
    ],
    pearlFa:
      'مروارید بالینی پرفشاری ریه: در بحران بطن راست PAH چهار قانون طلایی را هرگز فراموش نکنید: (۱) مایع اضافی ندهید، (۲) تا حد امکان اینتوبه نکنید، (۳) MAP سیستمیک را بالاتر از فشار RV نگه دارید و (۴) خط اپوپروستنول را هرگز فلاش یا قطع نکنید.',
    pearlEn:
      'Pulmonary Vascular Pearl: Four golden rules in acute PAH-RV crisis—(1) avoid fluid boluses, (2) avoid intubation if possible, (3) defend systemic MAP above RV pressure to perfuse the RCA, and (4) never flush or interrupt an epoprostenol lumen.',
  },

  status_asthmaticus_auto_peep: {
    id: 'status_asthmaticus_auto_peep',
    code: 'PULM-03',
    index: 2,
    category: 'obstructive_airway',
    primarySystem: 'respiratory',
    targetAnatomyId: 'asthma_bronchospasm',
    targetScale: 'micro',
    titleFa:
      'استاتوس آسماتیکوس کشنده و هایپراینفلیشن دینامیک (Auto-PEEP 21 cmH₂O) — تهویه با زمان بازدمی طولانی و هیپرکاپنی مجاز (pH 7.13)',
    titleEn:
      'Near-Fatal Status Asthmaticus & Dynamic Hyperinflation (Auto-PEEP 21 cmH₂O) — Prolonged Expiratory Ventilation & Permissive Hypercapnia',
    subtitleFa:
      'کاهش شدید تعداد تنفس (RR 8–12) و حجم جاری محافظتی برای تخلیه کامل حبس هوا (Breath-Stacking) و پیشگیری از پنوموتوراکس و ایست PEA',
    subtitleEn:
      'Ultra-Low RR (8–12) & Lung-Protective Vt Eliminating Breath-Stacking Auto-PEEP, Barotrauma & Obstructive PEA Arrest',
    patientProfileFa:
      'مرد ۲۹ ساله · استاتوس آسماتیکوس اینتوبه‌شده · قفسه سینه ساکت · Ppeak 58 / Pplat 34 · Auto-PEEP 21 cmH₂O · BP 76/44 · pH 7.13 · PaCO₂ 78',
    patientProfileEn:
      '29yo Male · Intubated Near-Fatal Status Asthmaticus · Silent Chest · Ppeak 58 / Pplat 34 · Auto-PEEP 21 cmH₂O · BP 76/44 · pH 7.13 · PaCO₂ 78',
    clinicalSummaryFa:
      'بیمار ۲۹ ساله به دنبال حمله آسم مقاوم اینتوبه شده و با تنظیمات اولیه ونتیلاتور (RR 20 و Vt 8.5 mL/kg) جهت «اصلاح سریع PaCO₂» دچار افت ناگهانی فشار خون (BP 76/44)، اوج فشار ۵۸ و Auto-PEEP معادل ۲۱ cmH₂O شده است. در برونکواسپاسم شدید، بازدم نیازمند ۴ تا ۵ ثانیه زمان است؛ تعداد تنفس بالا پیش از تخلیه کامل هوا دم بعدی را می‌دمد (Breath-Stacking) و فشار مثبت داخل قفسه سینه بازگشت وریدی را متوقف می‌کند.',
    clinicalSummaryEn:
      'A 29-year-old man intubated for refractory status asthmaticus was placed on RR 20 / Vt 8.5 mL/kg to "chase his PaCO₂ 78." Within minutes his BP collapses to 76/44, peak pressure hits 58 cmH₂O, and end-expiratory hold shows Auto-PEEP 21 cmH₂O. Severe bronchospasm massively prolongs expiratory time constants—high respiratory rates stack breaths before exhalation finishes, crushing venous return and threatening tension pneumothorax or PEA arrest.',
    telemetryValues: [
      {
        id: 'auto_peep',
        labelFa: 'حبس هوای داخلی (Auto-PEEP)',
        labelEn: 'Intrinsic Auto-PEEP',
        value: '21.0',
        unit: 'cmH₂O',
        reference: '3.0–9.5',
        status: 'critical',
      },
      {
        id: 'ph',
        labelFa: 'اسیدیته شریانی (pH)',
        labelEn: 'Arterial pH',
        value: '7.13',
        unit: '',
        reference: '7.21–7.35',
        status: 'critical',
      },
      {
        id: 'ppeak',
        labelFa: 'فشار اوج / پلاتو (Ppeak/Pplat)',
        labelEn: 'Peak / Plateau Pressure',
        value: '58 / 34',
        unit: 'cmH₂O',
        reference: 'Pplat < 30',
        status: 'critical',
      },
      {
        id: 'paco2',
        labelFa: 'دی‌اکسیدکربن شریانی (PaCO₂)',
        labelEn: 'Arterial PaCO₂',
        value: '78',
        unit: 'mmHg',
        reference: 'Permissive',
        status: 'critical',
      },
      {
        id: 'bp',
        labelFa: 'فشار خون شریانی (BP)',
        labelEn: 'Blood Pressure',
        value: '76/44',
        unit: 'mmHg',
        reference: '> 100/65',
        status: 'critical',
      },
      {
        id: 'ie_ratio',
        labelFa: 'نسبت دم به بازدم (I:E)',
        labelEn: 'I:E Ratio',
        value: '1 : 1.4',
        unit: '',
        reference: '1 : 4 to 1 : 5',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'علت اصلی افت ناگهانی فشار خون (BP 76/44) و افزایش Auto-PEEP به ۲۱ cmH₂O بلافاصله پس از اینتوباسیون این بیمار چیست؟',
    interpretationPromptEn:
      'What is the primary physiologic cause of abrupt hypotension (BP 76/44) and Auto-PEEP 21 cmH₂O right after intubation?',
    interpretationOptions: [
      {
        id: 'dynamic_hyperinflation_breath_stacking_venous_block',
        isCorrect: true,
        labelFa:
          'هایپراینفلیشن دینامیک (Breath-Stacking)؛ تعداد تنفس بالا (RR 20) فرصت بازدم را از راه‌های هوایی تنگ می‌گیرد و فشار شدید داخل توراکس بازگشت وریدی به قلب را مسدود می‌کند',
        labelEn:
          'Dynamic hyperinflation (breath-stacking): RR 20 prevents complete exhalation through constricted bronchioles, elevating intrathoracic pressure and obstructing venous return (obstructive shock)',
        rationaleFa:
          'کاملاً درست است. در استاتوس آسماتیکوس، افزایش تعداد تنفس نه تنها CO₂ را پایین نمی‌آورد بلکه با تشدید حبس هوا (Auto-PEEP)، فضای مرده را افزایش داده و با مسدود کردن ورید اجوف موجب شوک انسدادی و ایست قلبی PEA می‌شود.',
        rationaleEn:
          'Precisely correct. Raising RR in severe bronchospasm paradoxically worsens CO₂ retention and dead space while trapping air that compresses the vena cava and heart into obstructive shock.',
      },
      {
        id: 'inadequate_minute_ventilation_need_rr30',
        isCorrect: false,
        labelFa:
          'کمبود تعداد تنفس؛ باید RR را به ۳۰ بر دقیقه رساند تا PaCO₂ فوراً به ۴۰ mmHg برسد',
        labelEn:
          'Insufficient respiratory rate; increase RR to 30/min immediately to normalize PaCO₂ to 40 mmHg',
        rationaleFa:
          'نادرست و مرگبار؛ افزایش RR به ۳۰ باعث پارگی فوری آلوئول‌ها (پنوموتوراکس فشاری) و ایست قلبی PEA ظرف یک دقیقه می‌شود.',
        rationaleEn:
          'Lethal error. Pushing RR to 30/min causes violent breath-stacking, tension pneumothorax, and immediate PEA cardiac arrest.',
      },
      {
        id: 'isolated_anaphylaxis_to_albuterol',
        isCorrect: false,
        labelFa:
          'آنافیلاکسی ناشی از آلبوترول که نیازمند قطع فوری تمام برونکودیلاتورها است',
        labelEn:
          'Albuterol anaphylaxis requiring immediate discontinuation of all bronchodilators',
        rationaleFa:
          'نادرست؛ قطع برونکودیلاتورها اسپاسم برونشی را مرگبارتر می‌کند و منشأ افت فشار، فشار داخل سینه‌ای Auto-PEEP 21 است.',
        rationaleEn:
          'Incorrect. Stopping bronchodilators worsens airway obstruction; the hypotension is mechanical obstructive shock from Auto-PEEP 21.',
      },
      {
        id: 'myasthenic_respiratory_weakness',
        isCorrect: false,
        labelFa:
          'ضعف عصبی-عضلانی میاستنی بدون انسداد راه هوایی که نیازمند پلاسمافرز فوری است',
        labelEn:
          'Pure neuromuscular weakness without airway resistance requiring immediate plasma exchange',
        rationaleFa:
          'نادرست؛ اختلاف شدید Ppeak (58) و Pplat (34) معادل ۲۴ cmH₂O نشان‌دهنده مقاومت عظیم راه هوایی است.',
        rationaleEn:
          'Incorrect. A massive Ppeak − Pplat gradient of 24 cmH₂O (58 vs 34) is the hallmark of severe bronchospastic airway resistance.',
      },
    ],
    strategyPromptFa:
      'اقدام فوری نجات‌بخش در بالین برای رفع شوک ناشی از Auto-PEEP 21 و تنظیم صحیح ونتیلاتور در استاتوس آسماتیکوس چیست؟',
    strategyPromptEn:
      'What is the immediate bedside rescue maneuver for Auto-PEEP 21 obstructive shock and the proper ventilator strategy?',
    strategyOptions: [
      {
        id: 'disconnect_decompress_low_rr_permissive_hypercapnia',
        isCorrect: true,
        labelFa:
          'جدا کردن موقت ونتیلاتور (۳۰–۶۰ ثانیه) برای تخلیه کامل حبس هوا + تنظیم RR پایین (۸–۱۲)، حجم جاری ۶–۷٫۵ mL/kg، جریان دمی سریع (I:E ≥ 1:4)، پذیرش هیپرکاپنی مجاز + کتامین/سولفات منیزیم/آلبوترول پیوسته',
        labelEn:
          'Brief ventilator disconnect (30–60s) to decompress trapped air + low RR (8–12), Vt 6–7.5 mL/kg, high inspiratory flow (I:E ≥ 1:4), permissive hypercapnia + continuous albuterol/IV MgSO₄/ketamine',
        rationaleFa:
          'کاملاً درست است. جدا کردن موقت مدار ونتیلاتور («تست آپنه تخلیه‌ای») در چند ثانیه فشار قفسه سینه را می‌شکند و فشار خون را برمی‌گرداند؛ سپس RR پایین و زمان بازدمی بسیار طولانی مانع بازگشت حبس هوا می‌شود.',
        rationaleEn:
          'Precisely correct. A brief circuit disconnect rapidly vents trapped intrathoracic air and restores BP; subsequent low RR, modest Vt, fast inspiratory flow, and permissive hypercapnia prevent lethal re-stacking.',
      },
      {
        id: 'raise_external_peep_to_18_and_rr24',
        isCorrect: false,
        labelFa:
          'افزایش PEEP خارجی به ۱۸ cmH₂O و بالا بردن تعداد تنفس به ۲۴ برای باز نگه داشتن نایژک‌ها',
        labelEn:
          'Raise external PEEP to 18 cmH₂O and increase RR to 24/min to stent open small airways',
        rationaleFa:
          'نادرست و فاجعه‌بار؛ PEEP خارجی بالا در آسم فلج‌شده (برخلاف COPD با تنفس خودبه‌خودی) مستقیماً به فشار داخل قفسه سینه افزوده شده و باروتروما ایجاد می‌کند.',
        rationaleEn:
          'Dangerous error. High external PEEP in sedated/paralyzed status asthmaticus worsens hyperinflation and precipitates barotrauma.',
      },
      {
        id: 'inverse_ratio_ventilation_2_to_1',
        isCorrect: false,
        labelFa:
          'استفاده از تهویه نسبت معکوس (I:E = 2:1) برای طولانی کردن زمان دم',
        labelEn:
          'Switch to inverse-ratio ventilation (I:E 2:1) to prolong inspiration',
        rationaleFa:
          'نادرست و مرگبار؛ کوتاه کردن زمان بازدم در آسم حاد، حبس هوا را منفجر می‌کند.',
        rationaleEn:
          'Fatal error. Truncating expiratory time in severe asthma causes immediate catastrophic air-trapping.',
      },
      {
        id: 'bolus_sodium_bicarbonate_without_vent_change',
        isCorrect: false,
        labelFa:
          'تزریق بی‌کربنات سدیم مکرر بدون تغییر تنظیمات ونتیلاتور RR 20',
        labelEn:
          'Give repeated IV sodium bicarbonate boluses while leaving ventilator RR at 20/min',
        rationaleFa:
          'نادرست؛ بی‌کربنات به CO₂ تبدیل می‌شود و تا وقتی Auto-PEEP 21 اصلاح نشود، شوک انسدادی و خطر پارگی ریه پابرجاست.',
        rationaleEn:
          'Ineffective and unsafe. Bicarbonate generates additional CO₂ and does nothing to relieve obstructive Auto-PEEP shock.',
      },
    ],
    titration: {
      modeLabelFa: 'تیتراسیون تهویه ضد حبس هوا (RR پایین + حجم جاری) و هیپرکاپنی مجاز',
      modeLabelEn: 'Anti-Auto-PEEP Ventilator Titration & Permissive Hypercapnia Protocol',
      primaryMetricLabelFa: 'حبس هوای داخلی (Auto-PEEP)',
      primaryMetricLabelEn: 'Intrinsic Auto-PEEP (PEEPi)',
      primaryMetricShort: 'PEEPi',
      primaryMetricUnit: 'cmH₂O',
      primaryMetricDecimals: 1,
      primaryAxisMin: 0,
      primaryAxisMax: 28,
      primaryAxisMid: 14,
      baselinePrimaryMetric: 21.0,
      secondaryMetricLabelFa: 'اسیدیته شریانی (Arterial pH)',
      secondaryMetricLabelEn: 'Arterial pH (Permissive)',
      secondaryMetricShort: 'pH',
      secondaryMetricUnit: '',
      secondaryMetricDecimals: 2,
      secondaryAxisMin: 7.0,
      secondaryAxisMax: 7.5,
      secondaryAxisMid: 7.25,
      baselineSecondaryMetric: 7.13,
      clinicalIndexLabelFa: 'نسبت بازدمی I:E و خطر باروتروما',
      clinicalIndexLabelEn: 'Expiratory I:E & Barotrauma Guard',
      primaryControl: {
        labelFa: 'تعداد تنفس ونتیلاتور (Respiratory Rate)',
        labelEn: 'Ventilator Respiratory Rate',
        unit: 'br/min',
        min: 6,
        max: 24,
        step: 1,
        initial: 20,
        targetMin: 8,
        targetMax: 12,
        optimal: 10,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'حجم جاری محافظتی (Tidal Volume)',
        labelEn: 'Protective Tidal Volume (Vt)',
        unit: 'mL/kg',
        min: 4.5,
        max: 10.0,
        step: 0.5,
        initial: 8.5,
        targetMin: 6.0,
        targetMax: 7.5,
        optimal: 6.5,
        decimals: 1,
      },
      targetPrimaryMin: 3.0,
      targetPrimaryMax: 9.5,
      targetSecondaryMin: 7.21,
      targetSecondaryMax: 7.35,
      targetGoalFa:
        'هدف: کاهش Auto-PEEP به ۳٫۰ تا ۹٫۵ cmH₂O با RR 8–12 بر دقیقه + تثبیت pH هیپرکاپنی مجاز در ۷٫۲۱ تا ۷٫۳۵ با حجم جاری ۶٫۰ تا ۷٫۵ mL/kg',
      targetGoalEn:
        'Target: Drop Auto-PEEP to 3.0–9.5 cmH₂O via RR 8–12/min + maintain permissive-hypercapnia pH 7.21–7.35 with Vt 6.0–7.5 mL/kg',
      lowPrimaryNoteFa:
        'هشدار: تهویه بیش از حد کم (RR < 7) با وجود رفع حبس هوا، موجب اسیدمی تنفسی بحرانی (pH < 7.20) و آریتمی می‌شود.',
      lowPrimaryNoteEn:
        'Warning: Excessive hypoventilation (RR <7) relieves air trapping but triggers severe respiratory acidemia (pH <7.20).',
      targetNoteFa:
        'محدوده بهینه: زمان بازدمی طولانی (I:E ≥ 1:4)، حبس هوا مهار شده، فشار پلاتو ایمن و pH در محدوده هیپرکاپنی مجاز است.',
      targetNoteEn:
        'Optimal Window: Prolonged expiratory time (I:E ≥ 1:4), controlled Auto-PEEP, safe plateau pressure, and stable permissive pH.',
      highPrimaryNoteFa:
        'خطر بحرانی: Auto-PEEP بالای ۹٫۵ cmH₂O — حبس هوا (Breath-Stacking) بازگشت وریدی را مسدود کرده و خطر پنوموتوراکس فشاری بالاست.',
      highPrimaryNoteEn:
        'Critical: Auto-PEEP >9.5 cmH₂O—ongoing breath-stacking threatens obstructive hypotension and tension pneumothorax.',
      lowSecondaryNoteFa:
        'خطر: اسیدمی شدید (pH < 7.21)؛ یا حبس هوا فضای مرده را بالا برده و یا تهویه دقیقه‌ای بیش از حد پایین است.',
      lowSecondaryNoteEn:
        'Warning: Severe acidemia (pH <7.21)—either breath-stacking is raising dead space/lactate or minute ventilation is too low.',
      highSecondaryNoteFa:
        'هشدار: تلاش برای نرمال کردن بیش از حد pH با تهویه سنگین ریسک باروتروما دارد.',
      highSecondaryNoteEn:
        'Caution: Over-ventilating to normalize pH risks severe dynamic hyperinflation.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر ایست قلبی PEA / پنوموتوراکس فشاری (RR > 14 یا Vt > 8) یا اسیدمی شدید (RR < 7)!',
      extraHazardNoteEn:
        'Critical Hazard: Risk of barotrauma / obstructive PEA arrest (RR >14 or Vt >8) or extreme hypoventilation acidemia (RR <7)!',
    },
    reassessmentPromptFa:
      'کدام پایش کلیدی در ۲ ساعت نخست پس از تثبیت ونتیلاتور، بهترین شاخص واقعی کاهش حبس هوای آلوئولی در آسم است؟',
    reassessmentPromptEn:
      'Which bedside ventilator measurement best tracks true alveolar decompression in intubated status asthmaticus?',
    reassessmentOptions: [
      {
        id: 'pplat_and_end_expiratory_hold_auto_peep',
        isCorrect: true,
        labelFa:
          'اندازه‌گیری سریالی فشار پلاتو (Pplat < 30 cmH₂O) و مانور مکث انتهای بازدمی (End-Expiratory Hold Auto-PEEP) + سمع دوطرفه برای رد پنوموتوراکس (نه صرفاً فشار اوج Ppeak)',
        labelEn:
          'Serial inspiratory-hold plateau pressure (Pplat <30 cmH₂O) and end-expiratory hold Auto-PEEP + bilateral breath-sound check (not Ppeak alone)',
        rationaleFa:
          'کاملاً درست است. در آسم، Ppeak به دلیل مقاومت لوله‌ها و نایژه‌ها همیشه بالاست اما به آلوئول‌ها منتقل نمی‌شود؛ شاخص واقعی خطر پارگی آلوئول Pplat و Auto-PEEP هستند.',
        rationaleEn:
          'Precisely correct. High Ppeak reflects conducting-airway resistance rather than alveolar stretch; true barotrauma risk is governed by Pplat (<30 cmH₂O) and intrinsic Auto-PEEP.',
      },
      {
        id: 'chase_ppeak_under_25_only',
        isCorrect: false,
        labelFa:
          'تغییر مداوم تنظیمات تا رساندن فشار اوج Ppeak به زیر ۲۵ cmH₂O حتی به قیمت از دست رفتن تهویه',
        labelEn:
          'Continuously lower flows until Ppeak drops below 25 cmH₂O regardless of expiratory time',
        rationaleFa:
          'نادرست؛ کاهش جریان دمی برای پایین آوردن Ppeak زمان دم را طولانی و زمان بازدم را کوتاه می‌کند که Auto-PEEP را بدتر می‌سازد!',
        rationaleEn:
          'Classic trap! Slowing inspiratory flow lowers Ppeak cosmetically but lengthens inspiratory time, shortening exhalation and worsening Auto-PEEP.',
      },
      {
        id: 'stop_steroids_once_intubated',
        isCorrect: false,
        labelFa:
          'قطع کورتیکواستروئید سیستمیک و برونکودیلاتورها بلافاصله پس از اتصال به ونتیلاتور',
        labelEn:
          'Stop systemic corticosteroids and continuous bronchodilators once on mechanical ventilation',
        rationaleFa:
          'نادرست؛ ونتیلاتور صرفاً زمان می‌خرد و درمان التهاب و اسپاسم برونش با استروئید وریدی و بتا-آگونیست پیوسته باید ادامه یابد.',
        rationaleEn:
          'Incorrect. Mechanical ventilation only buys time; ongoing systemic steroids and bronchodilators resolve the underlying bronchospasm.',
      },
      {
        id: 'prolonged_paralysis_7days_routine',
        isCorrect: false,
        labelFa:
          'ادامه قطعی فلج‌کننده عصبی-عضلانی به مدت ۷ روز هم‌زمان با دوز بالای استروئید بدون ارزیابی روزانه',
        labelEn:
          'Maintain continuous neuromuscular blockade for 7 days alongside high-dose steroids without daily reassessment',
        rationaleFa:
          'نادرست؛ ترکیب طولانی‌مدت شل‌کننده عضلانی و استروئید خطر شدید میوپاتی حاد مراقبت‌های ویژه (CIM) ایجاد می‌کند و باید در کوتاه‌ترین زمان قطع شود.',
        rationaleEn:
          'Harmful error. Prolonged co-administration of paralytics and steroids carries high risk of severe critical-illness myopathy.',
      },
    ],
    pearlFa:
      'مروارید بالینی آسم بحرانی: در آسم اینتوبه‌شده هرگز «PaCO₂» را تعقیب نکنید و گول Ppeak بالا را نخورید! Pplat (<30) و Auto-PEEP را رصد کنید، با RR پایین (8–12) و جریان دمی سریع زمان بازدمی طولانی بسازید و در شوک ناگهانی، مدار را ۳۰ ثانیه جدا کنید.',
    pearlEn:
      'Severe Asthma Pearl: Never chase normal PaCO₂ or lower inspiratory flow to make Ppeak look pretty! Track Pplat (<30) and Auto-PEEP, use low RR (8–12) + fast inspiratory flow for prolonged exhalation, and disconnect the circuit for 30s if obstructive shock strikes.',
  },

  acute_chest_syndrome_sickle: {
    id: 'acute_chest_syndrome_sickle',
    code: 'PULM-04',
    index: 3,
    category: 'pulmonary_vascular',
    primarySystem: 'respiratory',
    targetAnatomyId: 'alveoli',
    targetScale: 'micro',
    titleFa:
      'سندرم قفسه سینه حاد (ACS) در بیماری داسی‌شکل — تعویض خون اریتروسیتافرزیس و گارد هایپرویسکوزیتی (HbS 82% · P/F 118)',
    titleEn:
      'Sickle Cell Acute Chest Syndrome (ACS) — Automated Red-Cell Exchange & Hyperviscosity Guard (HbS 82%, P/F 118)',
    subtitleFa:
      'کاهش سریع HbS به زیر ۳۰٪ با اریتروسیتافرزیس + نگه داشتن هموگلوبین نهایی زیر ۱۰٫۲ g/dL جهت جلوگیری از سکته مغزی هایپرویسکوزیتی',
    subtitleEn:
      'Automated Erythrocytapheresis Driving HbS <30% While Capping Post-Exchange Hb ≤10.2 g/dL to Prevent Hyperviscosity Stroke',
    patientProfileFa:
      'زن ۲۴ ساله · آنمی داسی‌شکل (HbSS) · ارتشاح جدید دوطرفه ریوی · SpO₂ 84% (PaO₂/FiO₂ 118) · Hb 7.4 g/dL · HbS 82% · درد پلورتیک شدید',
    patientProfileEn:
      '24yo Female · Homozygous HbSS Sickle Cell Disease · New Bilateral Pulmonary Infiltrates · SpO₂ 84% (P/F 118) · Hb 7.4 g/dL · HbS 82%',
    clinicalSummaryFa:
      'بیمار ۲۴ ساله مبتلا به HbSS با تب، درد شدید قفسه سینه، ارتشاح چندلوبی جدید و هیپوکسمی پیش‌رونده (PaO₂/FiO₂ 118، HbS 82% و Hb 7.4 g/dL) بستری شده است. سندرم قفسه سینه حاد (ACS) مرگبارترین علت فوت در بزرگسالان داسی‌شکل بوده و چرخه معیوب هیپوکسی ← پلیمریزاسیون HbS ← انسداد مویرگ ریوی ← هیپوکسی شدیدتر را ایجاد می‌کند. ترانسفیوژن ساده بیش از حد (Hb > 10.5) ویسکوزیته خون را بالا برده و سکته مغزی ایجاد می‌کند.',
    clinicalSummaryEn:
      'A 24-year-old woman with HbSS presents with fever, pleuritic chest pain, new multilobar infiltrates, and rapidly worsening hypoxemia (PaO₂/FiO₂ 118, HbS 82%, Hb 7.4 g/dL). Acute chest syndrome (ACS) is the leading cause of mortality in sickle cell adults, driven by a vicious hypoxia → HbS polymerization → pulmonary microvascular occlusion cycle. Over-transfusing above Hb 10.5 g/dL spikes whole-blood viscosity and precipitates ischemic stroke.',
    telemetryValues: [
      {
        id: 'hbs',
        labelFa: 'درصد هموگلوبین داسی (HbS)',
        labelEn: 'Sickle Hemoglobin (HbS)',
        value: '82',
        unit: '%',
        reference: '< 30',
        status: 'critical',
      },
      {
        id: 'pfr',
        labelFa: 'نسبت اکسیژناسیون (PaO₂/FiO₂)',
        labelEn: 'PaO₂/FiO₂ Ratio',
        value: '118',
        unit: 'mmHg',
        reference: '250–345',
        status: 'critical',
      },
      {
        id: 'hb',
        labelFa: 'هموگلوبین کل (Hb)',
        labelEn: 'Total Hemoglobin',
        value: '7.4',
        unit: 'g/dL',
        reference: '9.0–10.2',
        status: 'critical',
      },
      {
        id: 'ldh',
        labelFa: 'لاکتات دهیدروژناز (LDH)',
        labelEn: 'Serum LDH (Hemolysis)',
        value: '890',
        unit: 'U/L',
        reference: '< 250',
        status: 'critical',
      },
      {
        id: 'temp',
        labelFa: 'دمای مرکزی بدن',
        labelEn: 'Core Temperature',
        value: '38.9',
        unit: '°C',
        reference: '36.5–37.5',
        status: 'caution',
      },
      {
        id: 'cxr',
        labelFa: 'گرافی قفسه سینه',
        labelEn: 'Chest Imaging',
        value: '3-Lobe Infilt',
        unit: '',
        reference: 'Clear',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'چرا در سندرم قفسه سینه حاد شدید (ارتشاح چندلوبی و P/F 118)، تعویض خودکار گلبول قرمز (اریتروسیتافرزیس) بر تزریق مکرر خون ساده ارجح است؟',
    interpretationPromptEn:
      'Why is automated red-cell exchange (erythrocytapheresis) superior to repeated simple transfusions in severe multilobar ACS (P/F 118)?',
    interpretationOptions: [
      {
        id: 'drops_hbs_below_30_without_hyperviscosity',
        isCorrect: true,
        labelFa:
          'کسر HbS داسی‌شکل را به سرعت به زیر ۳۰٪ می‌رساند بدون آنکه هموگلوبین را به بالای ۱۰٫۵ g/dL ببرد و مانع سندرم هایپرویسکوزیتی (سکته مغزی و تشدید ترومبوز ریوی) و اضافه‌بار حجمی می‌شود',
        labelEn:
          'Rapidly slashes HbS below 30% while holding final Hb ≤10.2 g/dL, avoiding hyperviscosity stroke/pulmonary sludging and acute volume overload',
        rationaleFa:
          'کاملاً درست است. در حضور کسر بالای گلبول‌های سخت داسی‌شکل، بالا رفتن هموگلوبین به بالای ۱۰٫۵–۱۱ g/dL به شکل نمایی ویسکوزیته خون را افزایش داده و انسداد عروق مغز و ریه را بدتر می‌کند.',
        rationaleEn:
          'Precisely correct. Because rigid sickled RBCs dramatically raise blood viscosity, simple transfusions that push Hb >10.5 g/dL can paradoxically trigger stroke and worsen pulmonary vaso-occlusion.',
      },
      {
        id: 'target_hb_14_for_max_o2',
        isCorrect: false,
        labelFa:
          'تزریق سریع ۶ واحد خون ساده تا رسیدن هموگلوبین به ۱۴ g/dL بیشترین اکسیژن‌رسانی را ایجاد می‌کند',
        labelEn:
          'Transfuse 6 units of simple PRBCs to reach Hb 14 g/dL for maximum oxygen delivery',
        rationaleFa:
          'نادرست و مرگبار؛ رساندن Hb به ۱۴ در بیمار HbSS باعث هایپرویسکوزیتی شدید، ادم ریوی و سکته مغزی می‌شود.',
        rationaleEn:
          'Lethal error. Pushing Hb to 14 g/dL in HbSS triggers catastrophic hyperviscosity syndrome and ischemic stroke.',
      },
      {
        id: 'withhold_all_blood_give_4l_saline',
        isCorrect: false,
        labelFa:
          'ممنوعیت کامل تعویض خون و تجویز ۴ لیتر سرم نمکی سریع برای رقیق کردن خون',
        labelEn:
          'Withhold all RBC transfusion and infuse 4 L rapid normal saline to dilute sickled cells',
        rationaleFa:
          'نادرست؛ مایع‌درمانی تهاجمی در ACS با آسیب غشای آلوئولی موجب ادم ریوی شدید و بدتر شدن هیپوکسمی می‌شود و بدون کاهش HbS چرخه داسی‌شدن شکسته نمی‌شود.',
        rationaleEn:
          'Harmful error. Aggressive crystalloid overload precipitates severe pulmonary edema in ACS without lowering the 82% HbS burden.',
      },
      {
        id: 'isolated_viral_bronchitis_outpatient',
        isCorrect: false,
        labelFa:
          'برونشیت ویروسی ساده که صرفاً با استامینوفن و ترخیص به منزل بهبود می‌یابد',
        labelEn:
          'Uncomplicated viral bronchitis manageable outpatient with oral acetaminophen',
        rationaleFa:
          'نادرست؛ ارتشاح ۳ لوبه و P/F 118 یک اورژانس بحرانی ICU با ریسک بالای نارسایی تنفسی و فوت است.',
        rationaleEn:
          'Dangerous error. Multilobar ACS with P/F 118 carries high mortality and requires immediate ICU hematologic-pulmonary rescue.',
      },
    ],
    strategyPromptFa:
      'کدام بسته کامل درمانی، استاندارد خط اول در مدیریت ICU سندرم قفسه سینه حاد شدید (ACS) است؟',
    strategyPromptEn:
      'Which complete ICU bundle represents first-line standard care for severe sickle cell Acute Chest Syndrome?',
    strategyOptions: [
      {
        id: 'rbc_exchange_atypical_abx_euvolemia_incentive_analgesia',
        isCorrect: true,
        labelFa:
          'اریتروسیتافرزیس عاجل (هدف HbS < 30% و Hb 9–10.2) + آنتی‌بیوتیک وسیع‌الطیف با پوشش آتیپیک (سفتریاکسون + آزیترومایسین) + مایع‌درمانی ایزوولمیک محتاط + بی‌دردی کنترل‌شده بدون سرکوب تنفس + اسپیرومتری تشویقی/NIV',
        labelEn:
          'Emergent erythrocytapheresis (HbS <30%, Hb 9–10.2) + broad-spectrum + atypical antibiotics (ceftriaxone + azithromycin) + cautious euvolemic hydration + balanced analgesia + incentive spirometry/NIV',
        rationaleFa:
          'کاملاً درست است. عفونت‌های آتیپیک (مایکوپلاسما/کلامیدیا) و آمبولی چربی مغز استخوان محرک‌های اصلی ACS هستند؛ شکستن داسی‌شدن با تعویض خون، کنترل درد بدون هیپوونتیلاسیون و پیشگیری از اضافه‌بار مایع بقای بیمار را تضمین می‌کند.',
        rationaleEn:
          'Precisely correct. Covering atypical pathogens and encapsulated organisms while rapidly exchanging HbS, avoiding fluid overload, and preventing splinting-induced atelectasis via balanced analgesia/NIV saves lives.',
      },
      {
        id: 'high_dose_dexamethasone_monotherapy',
        isCorrect: false,
        labelFa:
          'تجویز دوز بالای دگزامتازون به تنهایی بدون تعویض خون یا آنتی‌بیوتیک',
        labelEn:
          'High-dose IV dexamethasone monotherapy without RBC exchange or antibiotics',
        rationaleFa:
          'نادرست؛ کورتیکواستروئید سیستمیک در داسی‌شکل با نرخ بالای عود درد و بازگشت بحران انسداد عروقی (Rebound VOC) همراه است و جایگزین تعویض خون و آنتی‌بیوتیک نیست.',
        rationaleEn:
          'Harmful error. Systemic steroids in SCD trigger severe rebound vaso-occlusive crises and readmissions, and leave infection/HbS untreated.',
      },
      {
        id: 'heavy_opioid_sedation_no_o2',
        isCorrect: false,
        labelFa:
          'تزریق مکرر مرفین تا خواب‌آلودگی عمیق بدون اکسیژن و بدون تعویض خون',
        labelEn:
          'Deep opioid sedation suppressing respiratory drive without oxygen or RBC exchange',
        rationaleFa:
          'نادرست؛ سرکوب تنفسی ناشی از اپیوئید موجب آتلکتازی، هیپوکسمی و تشدید پلیمریزاسیون HbS می‌شود.',
        rationaleEn:
          'Dangerous error. Opioid-induced hypoventilation worsens atelectasis and hypoxia, accelerating pulmonary sickling.',
      },
      {
        id: 'wait_72h_for_sputum_cultures',
        isCorrect: false,
        labelFa:
          'تأخیر ۷۲ ساعته در شروع آنتی‌بیوتیک و تعویض خون تا آماده شدن جواب کشت خلط',
        labelEn:
          'Delay antibiotics and RBC exchange for 72 hours pending final sputum cultures',
        rationaleFa:
          'نادرست و مرگبار؛ ACS ظرف ۲۴ ساعت می‌تواند به ARDS برق‌آسا و نارسایی چندارگانی پیشرفت کند.',
        rationaleEn:
          'Fatal delay. Severe ACS can deteriorate into fulminant ARDS and multi-organ failure within hours.',
      },
    ],
    titration: {
      modeLabelFa: 'تیتراسیون تعویض خون اریتروسیتافرزیس (HbS) و سقف ایمن هموگلوبین',
      modeLabelEn: 'Erythrocytapheresis HbS Reduction & Hyperviscosity Hb Ceiling Protocol',
      primaryMetricLabelFa: 'کسر هموگلوبین داسی (HbS)',
      primaryMetricLabelEn: 'Post-Exchange HbS Fraction',
      primaryMetricShort: 'HbS',
      primaryMetricUnit: '%',
      primaryMetricDecimals: 0,
      primaryAxisMin: 5,
      primaryAxisMax: 90,
      primaryAxisMid: 48,
      baselinePrimaryMetric: 82,
      secondaryMetricLabelFa: 'نسبت اکسیژناسیون (PaO₂/FiO₂)',
      secondaryMetricLabelEn: 'Oxygenation (PaO₂/FiO₂)',
      secondaryMetricShort: 'P/F',
      secondaryMetricUnit: 'mmHg',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 80,
      secondaryAxisMax: 380,
      secondaryAxisMid: 230,
      baselineSecondaryMetric: 118,
      clinicalIndexLabelFa: 'شاخص ویسکوزیته خون و ایمنی مغز',
      clinicalIndexLabelEn: 'Blood Viscosity / Stroke Guard',
      primaryControl: {
        labelFa: 'درصد تعویض گلبول قرمز (RBC Exchange)',
        labelEn: 'Automated RBC Exchange Volume',
        unit: '%',
        min: 20,
        max: 95,
        step: 5,
        initial: 25,
        targetMin: 60,
        targetMax: 80,
        optimal: 70,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'هموگلوبین هدف نهایی (Target Hb)',
        labelEn: 'Post-Exchange Target Hb',
        unit: 'g/dL',
        min: 7.0,
        max: 13.0,
        step: 0.2,
        initial: 7.4,
        targetMin: 9.0,
        targetMax: 10.2,
        optimal: 9.6,
        decimals: 1,
      },
      targetPrimaryMin: 12,
      targetPrimaryMax: 31,
      targetSecondaryMin: 250,
      targetSecondaryMax: 345,
      targetGoalFa:
        'هدف: کاهش HbS به ۱۲ تا ۳۱٪ با تعویض ۶۰ تا ۸۰٪ + رساندن PaO₂/FiO₂ به ۲۵۰ تا ۳۴۵ mmHg با سقف ایمن Hb 9.0–10.2 g/dL',
      targetGoalEn:
        'Target: Lower HbS to 12–31% via 60–80% RBC exchange + restore PaO₂/FiO₂ to 250–345 mmHg while capping Hb at 9.0–10.2 g/dL',
      lowPrimaryNoteFa:
        'هشدار: تعویض بیش از حد (>85%) ریسک آلوایمونیزاسیون شدید و کاهش کلسیوم سیتراته بدون سود بالینی بیشتر دارد.',
      lowPrimaryNoteEn:
        'Caution: Excessive exchange (>85%) increases donor-unit alloimmunization and citrate toxicity without added clinical benefit.',
      targetNoteFa:
        'محدوده بهینه: چرخه داسی‌شدن ریوی شکسته شده (HbS < 30%)، اکسیژناسیون احیا گردیده و ویسکوزیته خون در محدوده ایمن مغزی است.',
      targetNoteEn:
        'Optimal Window: Pulmonary sickling cycle broken (HbS <30%), P/F restored, and whole-blood viscosity safe against stroke.',
      highPrimaryNoteFa:
        'خطر: HbS همچنان بالای ۳۰٪ است؛ پلیمریزاسیون و انسداد مویرگ‌های ریوی ادامه دارد.',
      highPrimaryNoteEn:
        'Critical: HbS remains >30%; ongoing microvascular sickling perpetuates pulmonary infarction.',
      lowSecondaryNoteFa:
        'خطر: PaO₂/FiO₂ زیر ۲۵۰ mmHg — یا HbS بالاست، یا هموگلوبین بیش از حد (>10.4) باعث هایپرویسکوزیتی و ترومبوز مویرگی شده است.',
      lowSecondaryNoteEn:
        'Warning: P/F <250 mmHg—either HbS remains elevated or hyperviscosity (Hb >10.4 g/dL) is sludging pulmonary capillaries.',
      highSecondaryNoteFa:
        'هشدار: نوسان بیش از حد اکسیژناسیون.',
      highSecondaryNoteEn:
        'Caution: Excessive oxygenation fluctuation.',
      extraHazardNoteFa:
        'هشدار بحرانی: سندرم هایپرویسکوزیتی و خطر سکته مغزی (Hb > 10.5 g/dL) یا تعویض بیش از حد (>85%)!',
      extraHazardNoteEn:
        'Critical Hazard: Hyperviscosity stroke risk (Hb >10.5 g/dL) or excessive donor-unit exchange (>85%)!',
    },
    reassessmentPromptFa:
      'کدام استاندارد حیاتی بانک خون هنگام سفارش واحدهای گلبول قرمز برای اریتروسیتافرزیس در بیماران داسی‌شکل الزامی است؟',
    reassessmentPromptEn:
      'Which mandatory blood-bank specification protects sickle cell patients during automated RBC exchange?',
    reassessmentOptions: [
      {
        id: 'hbs_negative_extended_phenotyped_c_e_kell',
        isCorrect: true,
        labelFa:
          'گلبول‌های قرمز HbS-منفی (sickle-negative)، لوکوریدوسد و تطبیق‌داده‌شده فنوتیپی گسترده (حداقل آنتی‌ژن‌های C، E و Kell) + پایش کلسیم یونیزه حین آفرزیس سیتراته',
        labelEn:
          'HbS-negative, leukoreduced RBC units with extended red-cell phenotype matching (at least C, E, and Kell) + ionized calcium checks during citrate apheresis',
        rationaleFa:
          'کاملاً درست است. بیماران داسی‌شکل در معرض خطر بسیار بالای آلوایمونیزاسیون و همولیز تأخیری مهلک (Hyperhemolysis Syndrome) هستند؛ تطبیق فنوتیپی C/E/Kell و خون HbS-منفی این فاجعه را مهار می‌کند.',
        rationaleEn:
          'Precisely correct. Extended C/E/Kell matching prevents catastrophic alloimmunization and delayed hemolytic/hyperhemolysis reactions, while HbS-negative units ensure true sickle dilution.',
      },
      {
        id: 'unmatched_o_positive_trait_blood_ok',
        isCorrect: false,
        labelFa:
          'استفاده از خون اهداکنندگان دارای صفت داسی (HbAS) بدون تطبیق آنتی‌ژن‌های فرعی Rh و Kell',
        labelEn:
          'Use sickle-trait (HbAS) donor units without extended Rh/Kell phenotype matching',
        rationaleFa:
          'نادرست؛ تزریق خون حاوی HbS هدف کاهش HbS به زیر ۳۰٪ را خنثی کرده و بدون تطبیق C/E/Kell ریسک همولیز تأخیری مرگبار دارد.',
        rationaleEn:
          'Unsafe error. HbAS donor units defeat HbS reduction and unphenotyped units trigger severe alloimmunization.',
      },
      {
        id: 'give_prophylactic_iron_iv_infusion',
        isCorrect: false,
        labelFa:
          'تزریق وریدی ۱ گرم آهن سوکروز به همراه تعویض خون برای تقویت مغز استخوان',
        labelEn:
          'Infuse 1 g IV iron sucrose alongside RBC exchange to boost erythropoiesis',
        rationaleFa:
          'نادرست؛ بیماران داسی‌شکل معمولاً دچار اضافه‌بار آهن (Hemochromatosis) ناشی از تزریق‌های مکرر هستند و آهن وریدی سمی است.',
        rationaleEn:
          'Incorrect. Sickle cell patients suffer chronic transfusional iron overload; empiric IV iron causes organ toxicity.',
      },
      {
        id: 'stop_hydroxyurea_forever',
        isCorrect: false,
        labelFa:
          'قطع مادام‌العمر هیدروکسی‌اوره پس از بهبودی ACS زیرا نقشی در پیشگیری ندارد',
        labelEn:
          'Permanently discontinue hydroxyurea after recovery because it has no role in ACS prevention',
        rationaleFa:
          'نادرست؛ هیدروکسی‌اوره با بالا بردن HbF، دفعات عود سندرم قفسه سینه حاد را تا ۵۰٪ کاهش می‌دهد.',
        rationaleEn:
          'Incorrect. Hydroxyurea elevates protective HbF and cuts recurrent ACS episodes by ~50%.',
      },
    ],
    pearlFa:
      'مروارید بالینی هماتو-ریه: در سندرم قفسه سینه حاد شدید (ACS)، اریتروسیتافرزیس با خون HbS-منفی و تطبیق فنوتیپی C/E/Kell باید HbS را زیر ۳۰٪ بیاورد اما هموگلوبین کل را زیر ۱۰٫۲ g/dL نگه دارد تا از سکته هایپرویسکوزیتی پیشگیری شود.',
    pearlEn:
      'Pulmonary-Heme Pearl: In severe sickle cell ACS, automated RBC exchange using HbS-negative, C/E/Kell-matched units should drop HbS <30% while capping post-exchange Hb ≤10.2 g/dL to prevent hyperviscosity stroke.',
  },

  central_airway_obstruction_tracheal: {
    id: 'central_airway_obstruction_tracheal',
    code: 'PULM-05',
    index: 4,
    category: 'interventional_airway',
    primarySystem: 'respiratory',
    targetAnatomyId: 'trachea',
    targetScale: 'meso',
    titleFa:
      'انسداد بحرانی راه هوایی مرکزی (تنگی ۸۵٪ نای) — هلیوکس جریان لایه‌ای و برونکوسکوپی ریجید (Raw 44 · SpO₂ 82%)',
    titleEn:
      'Critical Central Airway Obstruction (85% Tracheal Stenosis) — Heliox Laminar Flow & Rigid Bronchoscopy (Raw 44, SpO₂ 82%)',
    subtitleFa:
      'تبدیل جریان متلاطم به لایه‌ای با مخلوط هلیوکس (60–75% He) بدون هیپوکسی + بازگشایی ریجید برونکوسکوپی با تنفس خودبه‌خودی (ممنوعیت فلج‌کننده)',
    subtitleEn:
      'Heliox (60–75% He) Dropping Reynolds Number + Spontaneous-Ventilation Rigid Bronchoscopy Debulking/Stenting (No Paralytics)',
    patientProfileFa:
      'مرد ۶۴ ساله · توده داخل نای ۵ سانتی‌متری زیر طناب صوتی (قطر باقی‌مانده ۳٫۵ mm) · استریدور دوطرفه استراحت · Raw 44 · SpO₂ 82% · سیانوز پیش‌رونده',
    patientProfileEn:
      '64yo Male · Mid-Tracheal Tumor (3.5 mm Residual Lumen) · Biphasic Resting Stridor · Raw 44 cmH₂O/L/s · SpO₂ 82% · Progressive Cyanosis',
    clinicalSummaryFa:
      'بیمار ۶۴ ساله با توده داخل نای در یک‌سوم میانی (انسداد ۸۵٪ مجرا، قطر باقی‌مانده ۳٫۵ میلی‌متر) با استریدور دوطرفه در حالت استراحت، استفاده شدید از عضلات فرعی و افت SpO₂ به ۸۲٪ مراجعه کرده است. مقاومت در جریان متلاطم (Turbulent) مستقیماً به چگالی گاز وابسته است؛ گاز هلیوکس با کاهش چگالی و عدد رینولدز کار تنفس را به‌سرعت کم می‌کند تا بیمار به اتاق برونکوسکوپی ریجید برسد. تزریق فلج‌کننده عضلانی پیش از ایمن‌سازی مجرا باعث کلاپس کامل نای و مرگ می‌شود.',
    clinicalSummaryEn:
      'A 64-year-old man with an 85% mid-tracheal obstructing mass (3.5 mm residual lumen) presents with resting biphasic stridor, accessory muscle exhaustion, and SpO₂ 82%. Turbulent airflow resistance scales directly with gas density—Heliox slashes density and Reynolds number to restore laminar flow as a bridge to rigid bronchoscopy. Administering neuromuscular blockers before securing the trachea eliminates airway tone and triggers fatal "cannot intubate, cannot ventilate" collapse.',
    telemetryValues: [
      {
        id: 'raw',
        labelFa: 'مقاومت راه هوایی مرکزی (Raw)',
        labelEn: 'Central Airway Resistance',
        value: '44.0',
        unit: 'cmH₂O/L/s',
        reference: '5.0–14.5',
        status: 'critical',
      },
      {
        id: 'spo2',
        labelFa: 'اشباع اکسیژن (SpO₂)',
        labelEn: 'Arterial SpO₂',
        value: '82',
        unit: '%',
        reference: '92–99',
        status: 'critical',
      },
      {
        id: 'lumen',
        labelFa: 'قطر باقی‌مانده مجرای نای',
        labelEn: 'Residual Tracheal Lumen',
        value: '3.5',
        unit: 'mm (15%)',
        reference: '> 12 mm',
        status: 'critical',
      },
      {
        id: 'rr',
        labelFa: 'نرخ تنفس (RR)',
        labelEn: 'Respiratory Rate',
        value: '34',
        unit: 'br/min',
        reference: '12–20',
        status: 'critical',
      },
      {
        id: 'etco2',
        labelFa: 'دی‌اکسیدکربن بازدمی',
        labelEn: 'Arterial PaCO₂',
        value: '56',
        unit: 'mmHg',
        reference: '35–45',
        status: 'caution',
      },
      {
        id: 'stridor',
        labelFa: 'استریدور تنفسی',
        labelEn: 'Airway Stridor',
        value: 'Biphasic',
        unit: '',
        reference: 'Absent',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'بر پایه فیزیک مکانیک سیالات، چرا مخلوط هلیوکس (هلیوم + اکسیژن) در انسداد شدید نای کار تنفس را به‌طور چشمگیر کاهش می‌دهد و چرا نباید از فلج‌کننده (RSI) استفاده کرد؟',
    interpretationPromptEn:
      'By fluid mechanics, why does Heliox dramatically reduce work of breathing in critical tracheal stenosis, and why is standard RSI paralysis dangerous?',
    interpretationOptions: [
      {
        id: 'low_density_reynolds_laminar_and_keep_spontaneous_tone',
        isCorrect: true,
        labelFa:
          'چگالی بسیار پایین هلیوم عدد رینولدز را افت داده و جریان متلاطم (Turbulent) را به لایه‌ای (Laminar) تبدیل می‌کند؛ فلج عضلانی تونوس حمایتی نای و دیافراگم را از بین برده و کلاپس کامل غیرقابل‌تهویه می‌سازد',
        labelEn:
          'Helium’s ultra-low density cuts the Reynolds number, converting high-resistance turbulent flow into laminar flow; paralytics abolish airway tone and spontaneous drive, causing fatal CICV collapse',
        rationaleFa:
          'کاملاً درست است. در تنگی‌های مرکزی، مقاومت جریان متلاطم متناسب با چگالی گاز است (هلیوم ۷ برابر سبک‌تر از نیتروژن است). همچنین چون تنگی زیر گلوت است، لوله معمولی از آن عبور نمی‌کند و حفظ تنفس خودبه‌خودی حیاتی است.',
        rationaleEn:
          'Precisely correct. Helium is ~7× less dense than nitrogen, slashing turbulent pressure drops across a 3.5 mm orifice. Because standard ETTs cannot pass a rigid mid-tracheal mass, abolishing spontaneous ventilation risks instant suffocation.',
      },
      {
        id: 'helium_chemically_dilates_tumor_muscle',
        isCorrect: false,
        labelFa:
          'هلیوم یک داروی گشادکننده شیمیایی گیرنده بتا-۲ است که ظرف ۵ دقیقه تومور را کوچک می‌کند',
        labelEn:
          'Helium acts as a pharmacologic β₂-agonist that chemically shrinks tracheal tumor tissue within 5 minutes',
        rationaleFa:
          'نادرست؛ هلیوم گاز خنثی است و هیچ اثر فارماکولوژیک یا کاهنده اندازه تومور ندارد—صرفاً یک پل فیزیکی تا برونکوسکوپی ریجید است.',
        rationaleEn:
          'Incorrect. Helium is biologically inert; it is purely a physical fluid-mechanics bridge until definitive mechanical debulking.',
      },
      {
        id: 'rocuronium_rsi_blind_tube_first',
        isCorrect: false,
        labelFa:
          'تزریق فوری روکورونیوم (RSI) و فشار دادن کورکورانه لوله شماره ۸ از میان تومور پرخون نای',
        labelEn:
          'Immediate rocuronium RSI and blindly forcing an 8.0 ETT past the friable mid-tracheal mass',
        rationaleFa:
          'نادرست و مرگبار؛ فشار کورکورانه لوله باعث خونریزی مهارناپذیر داخل نای، کنده شدن تومور و انسداد ۱۰۰٪ کارینا می‌شود.',
        rationaleEn:
          'Fatal error. Blindly forcing an ETT shears a friable tumor, causing massive endobronchial bleeding and total carinal occlusion.',
      },
      {
        id: 'helios_95_percent_maximum_flow',
        isCorrect: false,
        labelFa:
          'تجویز مخلوط ۹۵٪ هلیوم و ۵٪ اکسیژن برای بیشترین سبکی گاز',
        labelEn:
          'Administer 95% helium / 5% oxygen for maximum gas density reduction',
        rationaleFa:
          'نادرست و کشنده؛ FiO₂ زیر ۲۱٪ (مخلوط هیپوکسیک) ظرف دو دقیقه ایست قلبی ناشی از آنوکسی ایجاد می‌کند.',
        rationaleEn:
          'Lethal error. Any helium fraction >79% delivers a hypoxic gas mixture (<21% O₂) and causes immediate anoxic arrest.',
      },
    ],
    strategyPromptFa:
      'کدام استراتژی مداخله‌ای، راه استاندارد و ایمن برای بازگشایی قطعی انسداد ۸۵٪ میانی نای است؟',
    strategyPromptEn:
      'Which interventional strategy is the gold-standard pathway to definitively reopen an 85% mid-tracheal obstruction?',
    strategyOptions: [
      {
        id: 'heliox_bridge_awake_spontaneous_rigid_bronch_debulk_stent',
        isCorrect: true,
        labelFa:
          'پل فوری با هلیوکس (۶۰–۷۵٪ He / ۲۵–۴۰٪ O₂) + حفظ تنفس خودبه‌خودی (بدون فلج‌کننده) + انتقال فوری به اتاق برونکوسکوپی ریجید برای دبالکینگ تومور (الکتروکوتری/کرایو/مکانیکی) و استنت‌گذاری در صورت نیاز',
        labelEn:
          'Immediate Heliox bridge (60–75% He / 25–40% O₂) + preserve spontaneous ventilation (no paralytics) + urgent rigid bronchoscopy for tumor debulking and stenting if needed',
        rationaleFa:
          'کاملاً درست است. برونکوسکوپ ریجید هم‌زمان مجرای هوایی ایمن، ساکشن با قطر بزرگ برای کنترل خونریزی و امکان دبالکینگ سریع تومور یا جایگذاری استنت سیلیکونی را فراهم می‌کند.',
        rationaleEn:
          'Precisely correct. Rigid bronchoscopy simultaneously provides a secure ventilated conduit, high-caliber suction for bleeding control, and rapid mechanical/thermal core-out or stenting.',
      },
      {
        id: 'emergent_cricothyrotomy_above_mass',
        isCorrect: false,
        labelFa:
          'کریکوتیروتومی فوری در گردن بدون توجه به اینکه تومور در یک‌سوم میانی نای (زیر محل برش) قرار دارد',
        labelEn:
          'Emergent cricothyrotomy ignoring that the obstructing tumor lies lower in the mid-trachea',
        rationaleFa:
          'نادرست؛ برش کریکوتیروئید بالای محل انسداد قرار می‌گیرد و مشکل تنگی میانی نای را حل نمی‌کند.',
        rationaleEn:
          'Ineffective error. A cricothyrotomy sits proximal to a mid-tracheal obstruction and fails to bypass the stenosis.',
      },
      {
        id: 'high_fio2_laser_at_100_percent_o2',
        isCorrect: false,
        labelFa:
          'سوزاندن تومور با لیزر حرارتی یا الکتروکوتری هم‌زمان با دمیدن ۱۰۰٪ اکسیژن (FiO₂ 1.0)',
        labelEn:
          'Perform thermal laser or electrocautery ablation inside the trachea while delivering FiO₂ 1.0 (100% O₂)',
        rationaleFa:
          'نادرست و فاجعه‌بار؛ ترکیب منبع حرارتی/لیزر با FiO₂ بالای ۴۰٪ باعث آتش‌سوزی انفجاری راه هوایی (Airway Fire) و سوختگی کشنده ریه می‌شود.',
        rationaleEn:
          'Catastrophic error. Thermal ablation at FiO₂ >0.40 ignites a devastating endobronchial airway fire.',
      },
      {
        id: 'outpatient_radiation_referral_next_week',
        isCorrect: false,
        labelFa:
          'ارجاع سرپایی برای رادیوتراپی در هفته آینده بدون بازگشایی مکانیکی مجرا',
        labelEn:
          'Outpatient radiotherapy referral next week without mechanical lumen restoration',
        rationaleFa:
          'نادرست و مرگبار؛ بیمار با قطر ۳٫۵ میلی‌متر و استریدور استراحت در آستانه ایست تنفسی است و رادیوتراپی در روزهای اول حتی ادم تومور را بدتر می‌کند.',
        rationaleEn:
          'Fatal delay. Resting biphasic stridor with a 3.5 mm lumen risks imminent asphyxiation, and early radiotherapy edema can seal the lumen completely.',
      },
    ],
    titration: {
      modeLabelFa: 'تیتراسیون بازگشایی ریجید برونکوسکوپی و کسر هلیوکس (He/O₂)',
      modeLabelEn: 'Rigid Bronchoscopy Lumen Restoration & Heliox Fraction Protocol',
      primaryMetricLabelFa: 'مقاومت راه هوایی مرکزی (Raw)',
      primaryMetricLabelEn: 'Central Airway Resistance (Raw)',
      primaryMetricShort: 'Raw',
      primaryMetricUnit: 'cmH₂O/L/s',
      primaryMetricDecimals: 1,
      primaryAxisMin: 2,
      primaryAxisMax: 52,
      primaryAxisMid: 27,
      baselinePrimaryMetric: 44.0,
      secondaryMetricLabelFa: 'اشباع اکسیژن شریانی (SpO₂)',
      secondaryMetricLabelEn: 'Arterial SpO₂',
      secondaryMetricShort: 'SpO₂',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 74,
      secondaryAxisMax: 100,
      secondaryAxisMid: 87,
      baselineSecondaryMetric: 82,
      clinicalIndexLabelFa: 'کسر اکسیژن دمیده (FiO₂) و ایمنی دیواره نای',
      clinicalIndexLabelEn: 'Delivered FiO₂ & Tracheal Wall Guard',
      primaryControl: {
        labelFa: 'بازگشایی مجرای نای (Rigid Debulking)',
        labelEn: 'Rigid Bronchoscopy Lumen Patency',
        unit: '%',
        min: 20,
        max: 100,
        step: 5,
        initial: 25,
        targetMin: 75,
        targetMax: 90,
        optimal: 85,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'کسر هلیوم در مخلوط هلیوکس (% He)',
        labelEn: 'Heliox Helium Fraction (% He)',
        unit: '% He',
        min: 0,
        max: 85,
        step: 5,
        initial: 0,
        targetMin: 60,
        targetMax: 75,
        optimal: 70,
        decimals: 0,
      },
      targetPrimaryMin: 5.0,
      targetPrimaryMax: 14.5,
      targetSecondaryMin: 92,
      targetSecondaryMax: 99,
      targetGoalFa:
        'هدف: کاهش مقاومت Raw به ۵٫۰ تا ۱۴٫۵ cmH₂O/L/s با بازگشایی ۷۵ تا ۹۰٪ مجرا + تثبیت SpO₂ در ۹۲ تا ۹۹٪ با هلیوکس ۶۰ تا ۷۵٪ He (FiO₂ 25–40%)',
      targetGoalEn:
        'Target: Drop Raw to 5.0–14.5 cmH₂O/L/s via 75–90% lumen restoration + achieve SpO₂ 92–99% with Heliox 60–75% He (FiO₂ 25–40%)',
      lowPrimaryNoteFa:
        'هشدار: تراشیدن بیش از حد دیواره (>92%) خطر پارگی دیواره غشایی نای، پنومومدیاستن و خونریزی شدید دارد.',
      lowPrimaryNoteEn:
        'Hazard: Over-aggressive wall resection (>92%) risks posterior tracheal membrane perforation, pneumomediastinum, and hemorrhage.',
      targetNoteFa:
        'محدوده بهینه: جریان لایه‌ای برقرار، استریدور برطرف، مقاومت راه هوایی ایمن و FiO₂ در محدوده ضد حریق (<40%) است.',
      targetNoteEn:
        'Optimal Window: Laminar airflow restored, stridor resolved, safe tracheal wall margin, and fire-safe FiO₂ (25–40%).',
      highPrimaryNoteFa:
        'خطر: مقاومت راه هوایی همچنان بحرانی (Raw > 14.5)؛ بازگشایی مجرا یا کسر هلیوکس برای تبدیل جریان متلاطم کافی نیست.',
      highPrimaryNoteEn:
        'Critical: Central resistance remains >14.5 cmH₂O/L/s—insufficient debulking or helium fraction to restore laminar flow.',
      lowSecondaryNoteFa:
        'خطر: SpO₂ زیر ۹۲٪ — یا مخلوط هلیوکس هیپوکسیک شده (>78% He -> FiO₂ < 22%) و یا انسداد همچنان شدید است.',
      lowSecondaryNoteEn:
        'Critical: SpO₂ <92%—either excessive helium (>78% He) created a hypoxic gas mixture (FiO₂ <22%) or airway obstruction persists.',
      highSecondaryNoteFa:
        'هشدار: نوسان بیش از حد اکسیژناسیون.',
      highSecondaryNoteEn:
        'Caution: Excessive oxygenation drift.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر مخلوط گازی هیپوکسیک (He > 78% یعنی FiO₂ < 22%) یا پارگی دیواره نای (بازگشایی > 92%)!',
      extraHazardNoteEn:
        'Critical Hazard: Hypoxic gas mixture (>78% He → FiO₂ <22%) or posterior tracheal wall perforation (>92% resection)!',
    },
    reassessmentPromptFa:
      'کدام قانون ایمنی حیاتی هنگام استفاده از انرژی حرارتی (الکتروکوتری/لیزر/APC) درون برونکوسکوپ ریجید و مراقبت پس از استنت‌گذاری الزامی است؟',
    reassessmentPromptEn:
      'Which mandatory fire-safety and post-stent protocol governs thermal debulking during rigid bronchoscopy?',
    reassessmentOptions: [
      {
        id: 'fio2_under_40_thermal_and_humidified_saline_stent_care',
        isCorrect: true,
        labelFa:
          'نگه داشتن FiO₂ زیر ۴۰٪ در تمام لحظات استفاده از انرژی حرارتی (پیشگیری از آتش‌سوزی راه هوایی) + نبولایزر سالین منظم پس از استنت نای جهت جلوگیری از انسداد موکوسی + پایش ادم ریوی پس از رفع انسداد (POPE)',
        labelEn:
          'Keep FiO₂ strictly <40% during any thermal ablation (airway-fire prevention) + scheduled nebulized saline for tracheal stent mucus clearance + monitor for post-obstructive pulmonary edema (POPE)',
        rationaleFa:
          'کاملاً درست است. FiO₂ < 0.40 قانون آهنین جلوگیری از حریق راه هوایی است؛ استنت نای فاقد مژک است و بدون نبولایزر مرطوب‌کننده دچار انسداد موکوسی می‌شود و رفع ناگهانی انسداد ممکن است ادم ریوی فشارمنفی (POPE) ایجاد کند.',
        rationaleEn:
          'Precisely correct. FiO₂ <0.40 prevents catastrophic airway fires; tracheal stents lack mucociliary clearance (requiring scheduled saline nebulizers), and rapid relief of severe obstruction can trigger post-obstructive pulmonary edema.',
      },
      {
        id: 'use_fio2_100_during_argon_plasma',
        isCorrect: false,
        labelFa:
          'تنظیم FiO₂ روی ۱۰۰٪ هنگام کار با پلاسما آرگون (APC) یا لیزر برای ذخیره اکسیژن بیشتر',
        labelEn:
          'Set FiO₂ to 100% during argon plasma coagulation (APC) or laser firing for extra oxygen reserve',
        rationaleFa:
          'نادرست و فاجعه‌بار؛ FiO₂ بالای ۴۰٪ حین انرژی حرارتی موجب آتش‌سوزی فوری داخل نای می‌شود.',
        rationaleEn:
          'Catastrophic error. Thermal energy at FiO₂ 1.0 triggers immediate endobronchial ignition.',
      },
      {
        id: 'never_humidify_silicone_stent',
        isCorrect: false,
        labelFa:
          'پرهیز کامل از رطوبت‌رسانی یا نبولایزر سالین پس از گذاشتن استنت سیلیکونی نای',
        labelEn:
          'Avoid all humidification or saline nebulizers after placing a silicone tracheal stent',
        rationaleFa:
          'نادرست؛ ترشحات خشک‌شده داخل استنت سیلیکونی ظرف چند روز مجرا را کاملاً مسدود می‌کنند.',
        rationaleEn:
          'Unsafe error. Silicone stents disrupt mucociliary transport and rapidly plug with inspissated mucus without saline nebulization.',
      },
      {
        id: 'discharge_immediately_without_pope_check',
        isCorrect: false,
        labelFa:
          'ترخیص فوری در یک ساعت اول بدون پایش ادم ریوی یا پنومومدیاستن',
        labelEn:
          'Discharge immediately within 1 hour without observing for POPE or pneumomediastinum',
        rationaleFa:
          'نادرست؛ ادم ریوی پس از رفع انسداد و آمفیزم زیرجلدی/پنومومدیاستن باید در ساعات اول پایش شوند.',
        rationaleEn:
          'Unsafe error. Post-obstructive pulmonary edema and delayed airway edema/perforation require close post-procedure observation.',
      },
    ],
    pearlFa:
      'مروارید بالینی راه هوایی مداخله‌ای: در انسداد شدید نای هرگز پیش از ایمن‌سازی مجرا بیمار را فلج نکنید! از هلیوکس (۶۰–۷۵٪ He) برای تبدیل جریان متلاطم به لایه‌ای بهره ببرید، حین دبالکینگ حرارتی FiO₂ را زیر ۴۰٪ نگه دارید و برای استنت نای همیشه نبولایزر سالین تجویز کنید.',
    pearlEn:
      'Interventional Airway Pearl: Never paralyze a critical tracheal obstruction before securing the airway! Bridge with Heliox (60–75% He) for laminar flow, enforce FiO₂ <40% during thermal debulking to prevent airway fire, and prescribe scheduled saline nebulizers for tracheal stents.',
  },
};

export const PULM_PH_CASE_LIST: readonly PulmPhCaseSpec[] =
  PULM_PH_CASE_IDS.map((id) => PULM_PH_CASES[id]);

export function getClinicalPulmPhCaseSpec(
  caseId: PulmPhCaseId,
): PulmPhCaseSpec {
  return PULM_PH_CASES[caseId];
}

export function createInitialClinicalPulmPhState(): ClinicalPulmPhState {
  return {
    view: 'hub',
    activeCaseId: null,
    activeRun: null,
    lastResult: null,
    caseResults: {},
  };
}

function clampControlValue(spec: PulmPhControlSpec, raw: number): number {
  if (!Number.isFinite(raw)) return spec.initial;
  const clamped = Math.min(spec.max, Math.max(spec.min, raw));
  const steps = Math.round((clamped - spec.min) / spec.step);
  const snapped = spec.min + steps * spec.step;
  const factor = Math.pow(10, spec.decimals);
  return Math.min(
    spec.max,
    Math.max(spec.min, Math.round(snapped * factor) / factor),
  );
}

function clampAxis(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export function simulatePulmPhTelemetry(
  spec: PulmPhCaseSpec,
  rawPrimary: number,
  rawSecondary: number,
): PulmPhTelemetrySimulation {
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
    case 'massive_hemoptysis_bronchial_artery': {
      // pCtrl: BAE Hemostasis & Lung Isolation (20 - 100%, target 75 - 95)
      // sCtrl: Target SBP Ceiling (75 - 165 mmHg, target 105 - 125)
      const sbpBleedDriver = Math.max(0, (sCtrl - 120) * 0.55);
      predictedPrimary = clampAxis(
        96 * (1 - pCtrl * 0.0114) + sbpBleedDriver,
        0,
        120,
      );

      const lowSbpPenalty = sCtrl < 100 ? (100 - sCtrl) * 0.45 : 0;
      const overEmboPenalty = pCtrl > 95 ? (pCtrl - 95) * 1.4 : 0;
      predictedSecondary = clampAxis(
        79 + (96 - predictedPrimary) * 0.18 - lowSbpPenalty - overEmboPenalty,
        72,
        99,
      );

      if (pCtrl > 95 || sCtrl < 100 || sCtrl > 135) {
        extraHazard = true;
      }
      clinicalIndexText =
        pCtrl > 95
          ? 'ADAMKIEWICZ REFLUX RISK'
          : sCtrl < 100
            ? `SPINAL HYPOPERF · SBP ${Math.round(sCtrl)}`
            : sCtrl > 135
              ? `RE-BLEED SURGE · SBP ${Math.round(sCtrl)}`
              : `Spinal Safe · SBP ${Math.round(sCtrl)}`;
      break;
    }

    case 'pah_rv_failure_crisis': {
      // pCtrl: Epoprostenol (2 - 30 ng/kg/min, target 10 - 18)
      // sCtrl: Norepinephrine Systemic MAP (52 - 96 mmHg, target 68 - 80)
      predictedPrimary = clampAxis(
        63 - pCtrl * 1.75 + Math.max(0, (sCtrl - 82) * 0.55),
        20,
        74,
      );

      const pvrUnload = Math.max(0, (64 - predictedPrimary) * 0.044);
      const rvCoronaryPerfusion =
        sCtrl < 66
          ? -(66 - sCtrl) * 0.065
          : sCtrl > 84
            ? -(sCtrl - 84) * 0.035
            : 0.28;
      const prostacyclinShuntCollapse = pCtrl > 20 ? (pCtrl - 20) * 0.09 : 0;
      predictedSecondary = clampAxis(
        1.25 + pvrUnload + rvCoronaryPerfusion - prostacyclinShuntCollapse,
        1.0,
        3.5,
      );

      if (pCtrl > 20 || sCtrl < 66 || sCtrl > 86) {
        extraHazard = true;
      }
      const grad = Math.round(sCtrl - predictedPrimary);
      clinicalIndexText =
        pCtrl > 20
          ? `VASOPLEGIA · Δ ${grad >= 0 ? '+' : ''}${grad}`
          : sCtrl < 66
            ? `RCA ISCHEMIA · Δ ${grad >= 0 ? '+' : ''}${grad}`
            : sCtrl > 86
              ? `PVR SPIKE · Δ ${grad >= 0 ? '+' : ''}${grad}`
              : `MAP−mPAP +${grad} mmHg`;
      break;
    }

    case 'status_asthmaticus_auto_peep': {
      // pCtrl: Ventilator RR (6 - 24 br/min, target 8 - 12)
      // sCtrl: Tidal Volume (4.5 - 10.0 mL/kg, target 6.0 - 7.5)
      const mv = (pCtrl * sCtrl) / 10;
      predictedPrimary = clampAxis(
        1.5 + Math.max(0, pCtrl - 7) * 0.95 + Math.max(0, sCtrl - 5.5) * 1.25,
        0.5,
        27.5,
      );

      const effectiveMv = Math.min(mv, 9.5);
      const stackingAcidosis =
        predictedPrimary > 10.5 ? (predictedPrimary - 10.5) * 0.032 : 0;
      predictedSecondary = clampAxis(
        7.2 + (effectiveMv - 4.2) * 0.03 - stackingAcidosis,
        7.02,
        7.46,
      );

      if (pCtrl > 14 || sCtrl > 8.0 || pCtrl < 7) {
        extraHazard = true;
      }
      const ieExp = Math.max(1.2, Math.min(7.5, 60 / pCtrl / 1.0 - 1.0));
      clinicalIndexText =
        pCtrl > 14 || sCtrl > 8.0
          ? `STACKING PEA · 1:${ieExp.toFixed(1)}`
          : pCtrl < 7
            ? `SEVERE ACIDEMIA · 1:${ieExp.toFixed(1)}`
            : `I:E 1:${ieExp.toFixed(1)} · Pplat OK`;
      break;
    }

    case 'acute_chest_syndrome_sickle': {
      // pCtrl: Automated RBC Exchange Volume (20 - 95%, target 60 - 80)
      // sCtrl: Post-Exchange Target Hb (7.0 - 13.0 g/dL, target 9.0 - 10.2)
      predictedPrimary = clampAxis(82 - pCtrl * 0.86, 10, 84);

      const hyperviscosityPenalty =
        sCtrl > 10.4 ? (sCtrl - 10.4) * 58 : 0;
      const anemiaPenalty = sCtrl < 8.8 ? (8.8 - sCtrl) * 32 : 0;
      predictedSecondary = clampAxis(
        118 +
          (82 - predictedPrimary) * 3.05 -
          hyperviscosityPenalty -
          anemiaPenalty,
        90,
        365,
      );

      if (sCtrl > 10.5 || pCtrl > 85) {
        extraHazard = true;
      }
      clinicalIndexText =
        sCtrl > 10.5
          ? `HYPERVISCOSITY · Hb ${sCtrl.toFixed(1)}`
          : pCtrl > 85
            ? `ALLOIMMUNE RISK · Hb ${sCtrl.toFixed(1)}`
            : `Viscosity Safe · Hb ${sCtrl.toFixed(1)}`;
      break;
    }

    case 'central_airway_obstruction_tracheal': {
      // pCtrl: Rigid Bronchoscopy Lumen Patency (20 - 100%, target 75 - 90)
      // sCtrl: Heliox Helium Fraction (0 - 85% He, target 60 - 75)
      const heReduction = sCtrl * 0.14;
      const lumenReduction = (pCtrl - 20) * 0.42;
      predictedPrimary = clampAxis(
        Math.round((46 - lumenReduction - heReduction) * 10) / 10,
        3.5,
        50,
      );

      const hypoxicMixPenalty = sCtrl > 75 ? (sCtrl - 75) * 1.8 : 0;
      const wallPerfPenalty = pCtrl > 92 ? (pCtrl - 92) * 1.5 : 0;
      predictedSecondary = clampAxis(
        82 +
          (46 - predictedPrimary) * 0.42 -
          hypoxicMixPenalty -
          wallPerfPenalty,
        74,
        99,
      );

      if (sCtrl > 78 || pCtrl > 92) {
        extraHazard = true;
      }
      const fio2Pct = Math.round(100 - sCtrl);
      clinicalIndexText =
        sCtrl > 78
          ? `HYPOXIC MIX · FiO₂ ${fio2Pct}%`
          : pCtrl > 92
            ? `WALL RUPTURE · FiO₂ ${fio2Pct}%`
            : `FiO₂ ${fio2Pct}% · Laminar OK`;
      break;
    }
  }

  let primaryZone: PulmPhPrimaryZone = 'target';
  if (predictedPrimary < spec.titration.targetPrimaryMin) {
    primaryZone = 'low_hazard';
  } else if (predictedPrimary > spec.titration.targetPrimaryMax) {
    primaryZone = 'high_hazard';
  }

  let secondaryZone: PulmPhSecondaryZone = 'target';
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

  const airwayAtRisk = !isWithinSafeWindow;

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
    const progress = 1 - Math.exp(-h / 3.4);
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
    airwayAtRisk,
    isWithinSafeWindow,
    precisionPercent,
    primaryPoints,
    secondaryPoints,
  };
}

export function openClinicalPulmPhCase(
  state: ClinicalPulmPhState,
  caseId: PulmPhCaseId,
): ClinicalPulmPhState {
  const spec = getClinicalPulmPhCaseSpec(caseId);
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

export function submitClinicalPulmPhInterpretation(
  state: ClinicalPulmPhState,
  optionId: string,
): ClinicalPulmPhState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getClinicalPulmPhCaseSpec(run.caseId);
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

export function submitClinicalPulmPhStrategy(
  state: ClinicalPulmPhState,
  optionId: string,
): ClinicalPulmPhState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getClinicalPulmPhCaseSpec(run.caseId);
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

export function setClinicalPulmPhPrimary(
  state: ClinicalPulmPhState,
  rawValue: number,
): ClinicalPulmPhState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getClinicalPulmPhCaseSpec(run.caseId);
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

export function setClinicalPulmPhSecondary(
  state: ClinicalPulmPhState,
  rawValue: number,
): ClinicalPulmPhState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getClinicalPulmPhCaseSpec(run.caseId);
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

export function selectClinicalPulmPhReassessment(
  state: ClinicalPulmPhState,
  optionId: string,
): ClinicalPulmPhState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getClinicalPulmPhCaseSpec(run.caseId);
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

export function submitClinicalPulmPhStabilization(
  state: ClinicalPulmPhState,
): ClinicalPulmPhState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }

  const spec = getClinicalPulmPhCaseSpec(run.caseId);
  const sim = simulatePulmPhTelemetry(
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
          'هر دو کانال راه هوایی و همودینامیک ریوی در پنجره ایمن تثبیت شدند! پیش از ثبت نهایی، اقدام پیگیری بالینی را انتخاب کنید.',
        feedbackEn:
          'Both airway and pulmonary vascular channels are inside the safe window! Select the bedside follow-up check before confirming.',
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

  const result: PulmPhCaseResult = {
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
  const mergedBest: PulmPhCaseResult =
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

export function tickClinicalPulmPhCase(
  state: ClinicalPulmPhState,
  deltaSeconds: number,
): ClinicalPulmPhState {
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

export function returnToClinicalPulmPhHub(
  state: ClinicalPulmPhState,
): ClinicalPulmPhState {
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

export function openClinicalPulmPhCompleteView(
  state: ClinicalPulmPhState,
): ClinicalPulmPhState {
  const summary = computeClinicalPulmPhSummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalPulmPhSummary(
  state: ClinicalPulmPhState,
): ClinicalPulmPhSummary {
  const totalCases = PULM_PH_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let stabPrecSum = 0;

  for (const id of PULM_PH_CASE_IDS) {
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

  let rank: PulmPhRank = 'pulmonary_resident';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'chief_interventional_pulmonologist';
  } else if (isComplete && totalStars >= 11) {
    rank = 'pulm_vascular_director';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'bronchoscopy_fellow';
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
