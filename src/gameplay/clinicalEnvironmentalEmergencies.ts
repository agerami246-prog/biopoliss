import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const ENVIRONMENTAL_EMERGENCIES_CASE_IDS = [
  'severe_hypothermia_rewarming',
  'exertional_heat_stroke',
  'submersion_drowning_ards',
  'high_altitude_hape_hace',
  'pit_viper_envenomation_coagulopathy',
] as const;

export type EnvironmentalEmergenciesCaseId =
  (typeof ENVIRONMENTAL_EMERGENCIES_CASE_IDS)[number];

export type EnvironmentalEmergenciesCategory =
  | 'thermal_extremes'
  | 'barometric_submersion'
  | 'envenomation_toxin';

export type EnvironmentalEmergenciesFilterCategory =
  | 'all'
  | EnvironmentalEmergenciesCategory;

export type EnvironmentalEmergenciesView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type EnvironmentalEmergenciesStep =
  | 'interpretation'
  | 'strategy'
  | 'stabilization';

export type EnvPrimaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type EnvSecondaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type EnvironmentalEmergenciesRank =
  | 'wilderness_intern'
  | 'environmental_fellow'
  | 'resuscitation_specialist'
  | 'chief_environmental_icu';

export interface EnvironmentalEmergenciesTelemetryMetric {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface EnvironmentalEmergenciesOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface EnvironmentalEmergenciesControlSpec {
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

export interface EnvironmentalEmergenciesTitrationSpec {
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
  primaryControl: EnvironmentalEmergenciesControlSpec;
  secondaryControl: EnvironmentalEmergenciesControlSpec;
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

export interface EnvironmentalEmergenciesCaseSpec {
  id: EnvironmentalEmergenciesCaseId;
  code: string;
  index: number;
  category: EnvironmentalEmergenciesCategory;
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
  telemetryValues: readonly EnvironmentalEmergenciesTelemetryMetric[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly EnvironmentalEmergenciesOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly EnvironmentalEmergenciesOptionSpec[];
  titration: EnvironmentalEmergenciesTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly EnvironmentalEmergenciesOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActiveEnvironmentalEmergenciesRun {
  caseId: EnvironmentalEmergenciesCaseId;
  step: EnvironmentalEmergenciesStep;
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

export interface EnvironmentalEmergenciesCaseResult {
  caseId: EnvironmentalEmergenciesCaseId;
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

export interface ClinicalEnvironmentalEmergenciesState {
  view: EnvironmentalEmergenciesView;
  activeCaseId: EnvironmentalEmergenciesCaseId | null;
  activeRun: ActiveEnvironmentalEmergenciesRun | null;
  lastResult: EnvironmentalEmergenciesCaseResult | null;
  caseResults: Partial<
    Record<EnvironmentalEmergenciesCaseId, EnvironmentalEmergenciesCaseResult>
  >;
}

export interface ClinicalEnvironmentalEmergenciesSummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageStabilizationPrecision: number;
  rank: EnvironmentalEmergenciesRank;
}

export interface EnvironmentalEmergenciesTelemetrySimulation {
  primaryControlValue: number;
  secondaryControlValue: number;
  predictedPrimaryMetric: number;
  predictedSecondaryMetric: number;
  clinicalIndexText: string;
  primaryZone: EnvPrimaryZone;
  secondaryZone: EnvSecondaryZone;
  extraHazard: boolean;
  patientUnstable: boolean;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  primaryPoints: readonly { h: number; value: number }[];
  secondaryPoints: readonly { h: number; value: number }[];
}

export const ENVIRONMENTAL_EMERGENCIES_CASES: Record<
  EnvironmentalEmergenciesCaseId,
  EnvironmentalEmergenciesCaseSpec
> = {
  severe_hypothermia_rewarming: {
    id: 'severe_hypothermia_rewarming',
    code: 'ENV-01',
    index: 0,
    category: 'thermal_extremes',
    primarySystem: 'circulatory',
    targetAnatomyId: 'heart',
    targetScale: 'meso',
    titleFa:
      'هیپوترمی شدید (۲۷٫۴°C) و موج J آزبورن — بازگرم‌سازی مرکزی ECLS و مهار شوک افت ثانویه (Temp 27.4 · MAP 54)',
    titleEn:
      'Severe Hypothermia (27.4°C) & Osborne J-Waves — Core ECLS Rewarming & Afterdrop Shock Guard (Temp 27.4, MAP 54)',
    subtitleFa:
      'بازگرم‌سازی فعال مرکزی (VA-ECMO / لاواژ گرم) + مایعات گرم و حمایت فشار پیش از گرم کردن محیطی اندام‌ها',
    subtitleEn:
      'Active Core Rewarming (VA-ECLS / Warm Lavage) + Warmed Volume & Pressor Support Before Peripheral Warming',
    patientProfileFa:
      'بیمار ۴۲ ساله · سقوط در آب یخ کوهستان · دمای مرکزی ۲۷٫۴°C · موج J آزبورن · برادیکاردی ۳۴ bpm · MAP 54',
    patientProfileEn:
      '42yo · Mountain Cold-Water Immersion · Core Temp 27.4°C · Osborne J-Waves · HR 34 bpm · MAP 54 mmHg',
    clinicalSummaryFa:
      'کوهنورد ۴۲ ساله پس از سقوط در رودخانه یخ‌زده با خواب‌آلودگی عمیق، لرز قطع‌شده، دمای مرکزی مری ۲۷٫۴°C و فشار متوسط شریانی ۵۴ mmHg منتقل شده است. در نوار قلب موج J آزبورن برجسته و برادیکاردی ۳۴ bpm دیده می‌شود و میوکارد به آستانه فیبریلاسیون بطنی بسیار حساس است.',
    clinicalSummaryEn:
      'A 42-year-old mountaineer rescued from an icy river arrives obtunded without shivering, core esophageal temperature 27.4°C, and MAP 54 mmHg. ECG shows prominent Osborne J-waves with sinus bradycardia at 34 bpm and an irritable myocardium primed for ventricular fibrillation.',
    telemetryValues: [
      {
        id: 'core_temp',
        labelFa: 'دمای مرکزی (Esophageal)',
        labelEn: 'Core Esophageal Temp',
        value: '27.4',
        unit: '°C',
        reference: '35.0–36.8',
        status: 'critical',
      },
      {
        id: 'map',
        labelFa: 'فشار متوسط شریانی (MAP)',
        labelEn: 'Mean Arterial Pressure',
        value: '54',
        unit: 'mmHg',
        reference: '65–82',
        status: 'critical',
      },
      {
        id: 'ecg_j',
        labelFa: 'یافته ECG',
        labelEn: 'ECG Signature',
        value: 'Osborne J',
        unit: '34 bpm',
        reference: 'Sinus',
        status: 'critical',
      },
      {
        id: 'k',
        labelFa: 'پتاسیم سرم (K⁺)',
        labelEn: 'Serum Potassium',
        value: '4.2',
        unit: 'mEq/L',
        reference: '3.5–5.0',
        status: 'normal',
      },
    ],
    interpretationPromptFa:
      'در هیپوترمی شدید (زیر ۲۸°C) چرا گرم‌کردن فعال محیطی اندام‌ها پیش از مرکز بدن خطرناک است و تکلیف شوک الکتریکی/داروهای ACLS زیر ۳۰°C چیست؟',
    interpretationPromptEn:
      'In severe hypothermia (<28°C), why is aggressive peripheral extremity warming hazardous before core rewarming, and how are ACLS shocks/drugs handled below 30°C?',
    interpretationOptions: [
      {
        id: 'afterdrop_rewarming_shock_and_withhold_repeated_shocks_below_30c',
        isCorrect: true,
        labelFa:
          'گرم‌کردن محیطی باعث گشادشدن عروق اندام و بازگشت خون بسیار سرد و اسیدوتیک به قلب («Afterdrop» و شوک بازگرم‌سازی) می‌شود؛ همچنین زیر ۳۰°C میوکارد مقاوم است و باید پس از حداکثر ۳ شوک، دارو و شوک‌های بعدی را تا بالای ۳۰°C به تعویق انداخت',
        labelEn:
          'Peripheral warming vasodilates limbs, returning icy acidotic blood to the heart ("core afterdrop" & rewarming shock); below 30°C the myocardium is refractory—limit shocks to ≤3 and withhold antiarrhythmics/vasopressors until Temp ≥ 30°C',
        rationaleFa:
          'دقیق است! قانون طلایی احیای هیپوترمی: «تا گرم نشده، مرده محسوب نمی‌شود»؛ مرکز را قبل از محیط گرم کنید و جابه‌جایی خشن انجام ندهید.',
        rationaleEn:
          'Exact! "Not dead until warm and dead"—rewarm the core first, handle gently to avoid VF, and hold repeated ACLS drugs/shocks until >30°C.',
      },
      {
        id: 'immerse_limbs_in_45c_hot_water_and_give_10_shocks_immediately',
        isCorrect: false,
        labelFa:
          'غوطه‌ور کردن دست و پا در آب داغ ۴۵°C و زدن ۱۰ شوک پیاپی همراه با آمیودارون دوز بالا در ۲۷°C',
        labelEn:
          'Immerse limbs in 45°C hot water and deliver 10 consecutive shocks plus high-dose amiodarone at 27°C',
        rationaleFa:
          'آب داغ روی اندام‌ها موج Afterdrop و ایست قلبی فوری می‌سازد و داروهای متابولیزه‌نشده در ۲۷°C هنگام گرم‌شدن مسمومیت کشنده ایجاد می‌کنند!',
        rationaleEn:
          'Hot limb immersion triggers lethal afterdrop collapse, and stacked drugs accumulate to toxic levels once rewarmed!',
      },
      {
        id: 'give_atropine_1mg_for_bradycardia_and_insert_pacemaker',
        isCorrect: false,
        labelFa:
          'تزریق آتروپین ۱ mg برای برادیکاردی ۳۴ bpm و گذاشتن پیس‌میکر موقت تهاجمی',
        labelEn:
          'Push IV atropine 1 mg for HR 34 bpm and insert an emergency transvenous pacemaker',
        rationaleFa:
          'برادیکاردی هیپوترمی پاسخ فیزیولوژیک به کاهش متابولیسم است (به آتروپین پاسخ نمی‌دهد) و کاتتر داخل بطن سرد باعث فیبریلاسیون بطنی می‌شود!',
        rationaleEn:
          'Hypothermic bradycardia is protective and atropine-refractory, while pacing wires irritate cold myocardium into VF!',
      },
    ],
    strategyPromptFa:
      'بهترین پروتکل بازگرم‌سازی و همودینامیک در هیپوترمی شدید (۲۷٫۴°C) با ناپایداری عروقی کدام است؟',
    strategyPromptEn:
      'Select the optimal rewarming and hemodynamic bundle for severe hypothermia (27.4°C) with circulatory instability:',
    strategyOptions: [
      {
        id: 'gentle_handling_core_rewarming_ecls_warmed_iv_fluids_and_humidified_o2',
        isCorrect: true,
        labelFa:
          'خارج کردن لباس خیس با جابه‌جایی بسیار ملایم + بازگرم‌سازی فعال مرکزی (VA-ECMO یا لاواژ گرم توراکس/پریتوئن + اکسیژن مرطوب گرم) همراه با مایع ایزوتونیک گرم (۴۰–۴۲°C) و حمایت همودینامیک کنترل‌شده',
        labelEn:
          'Gentle dry immobilization + active internal core rewarming (VA-ECLS or warmed thoracic/peritoneal lavage + heated humidified O₂) paired with 40–42°C isotonic crystalloids and guarded perfusion support',
        rationaleFa:
          'انتخاب طلایی! بازگرم‌سازی مرکزی مستقیم (به ویژه VA-ECLS در ناپایداری شدید) هم دما را بالا می‌برد و هم پرفیوژن مغز و قلب را حفظ می‌کند.',
        rationaleEn:
          'Gold standard! Core-first rewarming (especially VA-ECLS in severe instability) restores myocardial temperature while safeguarding brain and coronary perfusion.',
      },
      {
        id: 'rapid_ice_cold_saline_and_rough_chest_rubbing',
        isCorrect: false,
        labelFa:
          'ماساژ شدید پوست سرد اندام‌ها همراه با سرم هم‌دمای اتاق',
        labelEn:
          'Vigorous extremity massage/rubbing and room-temperature IV saline',
        rationaleFa:
          'ماساژ خشن اندام‌های سرد فیبریلاسیون بطنی ایجاد کرده و سرم سرد دما را پایین‌تر می‌آورد.',
        rationaleEn:
          'Vigorous rubbing precipitates VF and cold/room-temp IV fluids worsen hypothermia.',
      },
      {
        id: 'high_dose_beta_blocker_and_nitroglycerin',
        isCorrect: false,
        labelFa:
          'شروع بتابلاکر و نیتروگلیسیرین وریدی برای اصلاح موج J',
        labelEn:
          'Start IV beta-blocker and nitroglycerin to flatten the Osborne J-wave',
        rationaleFa:
          'موج J با گرم‌شدن مرکزی برطرف می‌شود؛ وازودیلاتورها بیمار هیپوترمیک را وارد کلاپس شدید می‌کنند.',
        rationaleEn:
          'Osborne J-waves resolve with core rewarming; vasodilators collapse perfusion in hypothermia.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان سرعت بازگرم‌سازی مرکزی ECLS (دمای ۳۵٫۰–۳۶٫۸°C) و حجم گرم ایزوتونیک/حمایت عروقی (MAP 65–82 mmHg بدون شوک Afterdrop)',
      modeLabelEn:
        'Dual Titration: Active Core Rewarming / ECLS Rate (Temp 35.0–36.8°C) & Warmed Volume / MAP Support (MAP 65–82 mmHg)',
      primaryMetricLabelFa: 'دمای مرکزی ۱۲h',
      primaryMetricLabelEn: '12h Core Temp',
      primaryMetricShort: 'Temp',
      primaryMetricUnit: '°C',
      primaryMetricDecimals: 1,
      primaryAxisMin: 24.0,
      primaryAxisMax: 39.0,
      primaryAxisMid: 31.5,
      baselinePrimaryMetric: 27.4,
      secondaryMetricLabelFa: 'فشار شریانی ۱۲h',
      secondaryMetricLabelEn: '12h MAP',
      secondaryMetricShort: 'MAP',
      secondaryMetricUnit: 'mmHg',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 40,
      secondaryAxisMax: 100,
      secondaryAxisMid: 70,
      baselineSecondaryMetric: 54,
      clinicalIndexLabelFa: 'مهار Afterdrop',
      clinicalIndexLabelEn: 'Rewarming Guard',
      primaryControl: {
        labelFa: 'نرخ بازگرم‌سازی فعال مرکزی (ECLS / لاواژ گرم)',
        labelEn: 'Active Core Rewarming Rate (ECLS / Warm Lavage)',
        unit: '°C/h',
        min: 0,
        max: 5.0,
        step: 0.2,
        initial: 0,
        targetMin: 1.6,
        targetMax: 3.2,
        optimal: 2.4,
        decimals: 1,
      },
      secondaryControl: {
        labelFa: 'حمایت مایع گرم ۴۰–۴۲°C و فشارخون',
        labelEn: 'Warmed 40–42°C Fluid & MAP Support',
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
      targetPrimaryMin: 35.0,
      targetPrimaryMax: 36.8,
      targetSecondaryMin: 65,
      targetSecondaryMax: 82,
      targetGoalFa:
        'رساندن دمای مرکزی به ۳۵٫۰–۳۶٫۸°C (نرخ ۱٫۶–۳٫۲ °C/h) و پایدارسازی MAP در ۶۵–۸۲ mmHg با مایع گرم و حمایت عروقی ۶۵–۹۰٪',
      targetGoalEn:
        'Restore core temp to 35.0–36.8°C (1.6–3.2°C/h rate) and stabilize MAP at 65–82 mmHg via 65–90% warmed fluid/MAP support',
      lowPrimaryNoteFa:
        'هیپوترمی شدید ادامه دارد (Temp < 35.0°C)! سرعت بازگرم‌سازی مرکزی را به ۱٫۶–۳٫۲ °C/h برسانید.',
      lowPrimaryNoteEn:
        'Persistent hypothermia (Temp < 35.0°C)! Increase core rewarming rate to 1.6–3.2°C/h.',
      targetNoteFa:
        'بازگرم‌سازی مرکزی موفق بود! دمای بدن در ۳۵٫۰–۳۶٫۸°C، موج J ناپدید شده و MAP در محدوده ۶۵–۸۲ mmHg پایدار است.',
      targetNoteEn:
        'Core rewarming achieved! Temperature is stabilized at 35.0–36.8°C, J-waves resolved, and MAP is safe at 65–82 mmHg.',
      highPrimaryNoteFa:
        'هشدار گرمایش افراطی (>۳۶٫۸°C)! افزایش سریع بیش از حد دما ریسک همولیز و ادم مغزی پس از احیا دارد.',
      highPrimaryNoteEn:
        'Hyperthermic overshoot (>36.8°C)! Excessive rewarming rate risks post-resuscitation brain edema.',
      lowSecondaryNoteFa:
        'شوک بازگرم‌سازی (MAP < 65 mmHg)! اتساع عروق حین گرم‌شدن نیازمند مایع گرم ۴۰–۴۲°C و حمایت فشارخون ۶۵–۹۰٪ است.',
      lowSecondaryNoteEn:
        'Rewarming shock (MAP < 65 mmHg)! Vasodilation during warming requires 65–90% warmed fluid & pressor support.',
      highSecondaryNoteFa:
        'فشارخون یا حجم اضافه (>۸۲ mmHg)! حمایت را تعدیل کنید تا ادم ریوی بازگرم‌سازی رخ ندهد.',
      highSecondaryNoteEn:
        'Excessive MAP/volume (>82 mmHg)! Ease support to prevent post-rewarming pulmonary edema.',
      extraHazardNoteFa:
        'قید ایمنی Afterdrop فعال شد! گرم‌کردن سریع بدون مایع/حمایت کافی (<۵۵٪) شوک بازگرم‌سازی و افت فشار ایجاد می‌کند.',
      extraHazardNoteEn:
        'Afterdrop guardrail! Rewarming > 1.0°C/h with <55% volume/MAP support precipitates rewarming vasodilatory shock.',
    },
    reassessmentPromptFa:
      'حین بازگرم‌سازی وقتی دمای مرکزی به ۳۰٫۸°C می‌رسد بیمار وارد فیبریلاسیون بطنی (VF) می‌شود. اکنون رویکرد درمانی چه تغییری می‌کند؟',
    reassessmentPromptEn:
      'During rewarming, as core temp reaches 30.8°C, the patient develops ventricular fibrillation (VF). How does ACLS management change now?',
    reassessmentOptions: [
      {
        id: 'resume_acls_defibrillation_and_spaced_meds_above_30c_while_continuing_rewarming',
        isCorrect: true,
        labelFa:
          'بالای ۳۰°C میوکارد به درمان پاسخ می‌دهد؛ دفیبریلاسیون استاندارد و داروهای ACLS با فاصله دو برابر (تا ۳۵°C) از سر گرفته می‌شوند و بازگرم‌سازی تا ≥۳۵°C ادامه می‌یابد',
        labelEn:
          'Above 30°C the myocardium regains responsiveness; resume standard defibrillation and ACLS medications at doubled dosing intervals (until ≥35°C) while continuing core rewarming',
        rationaleFa:
          'دقیق است! بین ۳۰ تا ۳۵°C فاصله داروهای ACLS دو برابر می‌شود و بالای ۳۵°C به پروتکل کامل استاندارد برمی‌گردد.',
        rationaleEn:
          'Exact! Between 30–35°C, double ACLS drug intervals and resume full defibrillation while continuing core rewarming.',
      },
      {
        id: 'stop_cpr_and_declare_death_immediately_at_30c',
        isCorrect: false,
        labelFa:
          'توقف فوری CPR و اعلام مرگ در دمای ۳۰٫۸°C',
        labelEn:
          'Terminate resuscitation immediately and pronounce death at 30.8°C',
        rationaleFa:
          'هیپوترمی از مغز محافظت می‌کند؛ تا دمای مرکزی ≥۳۲–۳۵°C نرسد (مگر K⁺ > 12 mEq/L در دفن بهمن) احیا متوقف نمی‌شود!',
        rationaleEn:
          'Hypothermia is neuroprotective—never terminate resuscitation until warm (unless extreme hyperkalemia >12 mEq/L in avalanche burial).',
      },
      {
        id: 'cool_patient_back_down_to_25c_to_stop_vf',
        isCorrect: false,
        labelFa:
          'سرد کردن مجدد بیمار به ۲۵°C برای متوقف کردن VF',
        labelEn:
          'Re-cool the patient back to 25°C to suppress VF',
        rationaleFa:
          'بازگشت به هیپوترمی شدید آریتمی و کوآگولوپاتی را تشدید می‌کند.',
        rationaleEn:
          'Re-cooling worsens myocardial irritability and coagulopathy.',
      },
    ],
    pearlFa:
      'قانون طلایی هیپوترمی شدید: گرم‌کردن مرکزی (ECLS) پیش از اندام‌ها (جلوگیری از Afterdrop)، جابه‌جایی ملایم، محدودکردن شوک و دارو زیر ۳۰°C و «تا گرم نشده، مرده نیست».',
    pearlEn:
      'Severe hypothermia golden rule: core-first rewarming (ECLS) to prevent afterdrop, gentle handling, ≤3 shocks & hold meds <30°C, and "not dead until warm and dead."',
  },

  exertional_heat_stroke: {
    id: 'exertional_heat_stroke',
    code: 'ENV-02',
    index: 1,
    category: 'thermal_extremes',
    primarySystem: 'integumentary',
    targetAnatomyId: 'sweat_gland',
    targetScale: 'meso',
    titleFa:
      'گرمازدگی حاد فعالیتی (۴۱٫۸°C) و رابدومیولیز — غوطه‌وری آب سرد و مهار افت دمای مفرط (Temp 41.8 · UOP 0.4)',
    titleEn:
      'Exertional Heat Stroke (41.8°C) & Rhabdomyolysis — Cold-Water Immersion & Overshoot Guard (Temp 41.8, UOP 0.4)',
    subtitleFa:
      '«ابتدا خنک‌سازی فوری، سپس انتقال» با غوطه‌وری آب یخ (توقف در ۳۸٫۵°C) + هیدراتاسیون ایزوتونیک کلیه',
    subtitleEn:
      '"Cool First, Transport Second" Ice-Water Immersion (Stop at ~38.5°C) + Isotonic Rhabdomyolysis Hydration',
    patientProfileFa:
      'دونده ۲۶ ساله · سقوط در مسابقه تابستانی · دمای مقعدی ۴۱٫۸°C · دلیریوم حاد · CK 9800 · UOP 0.4',
    patientProfileEn:
      '26yo Runner · Collapse in Summer Marathon · Rectal Temp 41.8°C · Acute Delirium · CK 9800 · UOP 0.4 mL/kg/h',
    clinicalSummaryFa:
      'دونده ۲۶ ساله در هوای ۳۹°C دچار گیجی شدید، گفتار نامفهوم، تاکی‌کاردی ۱۵۲ و دمای مقعدی ۴۱٫۸°C شده است. پوست گرم و مرطوب از تعریق است (گرمازدگی فعالیتی)، ادرار تیره و برون‌ده ادراری ۰٫۴ mL/kg/h با CK 9800 U/L است.',
    clinicalSummaryEn:
      'A 26-year-old marathoner collapses in 39°C heat with acute delirium, HR 152 bpm, and rectal temperature 41.8°C. Skin remains sweaty (exertional heat stroke), urine is tea-colored at 0.4 mL/kg/h, and baseline CK is 9800 U/L.',
    telemetryValues: [
      {
        id: 'temp',
        labelFa: 'دمای مرکزی مقعدی',
        labelEn: 'Core Rectal Temp',
        value: '41.8',
        unit: '°C',
        reference: '37.8–38.8',
        status: 'critical',
      },
      {
        id: 'uop',
        labelFa: 'برون‌ده ادراری (UOP)',
        labelEn: 'Urine Output',
        value: '0.4',
        unit: 'mL/kg/h',
        reference: '1.2–2.4',
        status: 'critical',
      },
      {
        id: 'cns',
        labelFa: 'وضعیت عصبی (CNS)',
        labelEn: 'CNS Function',
        value: 'Delirium',
        unit: 'GCS 11',
        reference: 'Alert',
        status: 'critical',
      },
      {
        id: 'ck',
        labelFa: 'کراتین کیناز (CK)',
        labelEn: 'Creatine Kinase',
        value: '9800',
        unit: 'U/L',
        reference: '<200',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'معیار کلیدی تشخیص گرمازدگی حاد (Heat Stroke) از خستگی گرمایی چیست و چرا تب‌برها (استامینوفن/NSAIDs) ممنوع و بی‌اثرند؟',
    interpretationPromptEn:
      'What defines true Heat Stroke vs heat exhaustion, and why are antipyretics (acetaminophen/NSAIDs) ineffective and dangerous?',
    interpretationOptions: [
      {
        id: 'cns_dysfunction_plus_hyperthermia_and_normal_hypothalamic_setpoint',
        isCorrect: true,
        labelFa:
          'اختلال حاد سیستم عصبی مرکزی (دلیریوم، تشنج یا کما) همراه با هایپرترمی >۴۰°C معیار قطعی است؛ نقطه تنظیم هیپوتالاموس بالا نرفته و تب‌برها بی‌اثر بوده و آسیب کبدی/کلیوی را تشدید می‌کنند',
        labelEn:
          'Acute CNS dysfunction (delirium, ataxia, seizures, or coma) plus core temp >40°C defines heat stroke; hypothalamic set-point is normal so antipyretics fail and worsen hepatic/renal injury',
        rationaleFa:
          'دقیق است! در گرمازدگی حاد، خنک‌سازی مکانیکی فوری (آب سرد/تبخیری) تنها درمان نجات‌بخش است و نه استامینوفن یا آسپرین.',
        rationaleEn:
          'Exact! Immediate physical cooling—not antipyretics—saves brain and organ function in heat stroke.',
      },
      {
        id: 'absence_of_sweating_is_required_and_give_iv_acetaminophen',
        isCorrect: false,
        labelFa:
          'اگر بیمار عرق می‌کند گرمازدگی نیست و باید با استامینوفن وریدی و ایبوپروفن دما را پایین آورد',
        labelEn:
          'Profuse sweating rules out heat stroke; treat with IV acetaminophen and ibuprofen',
        rationaleFa:
          'در گرمازدگی فعالیتی (برخلاف نوع کلاسیک)، بیش از ۵۰٪ بیماران هنوز تعریق دارند! و NSAID/استامینوفن کلیه و کبد ایسکمیک را نابود می‌کنند.',
        rationaleEn:
          'Sweating persists in >50% of exertional heat stroke cases, and acetaminophen/NSAIDs worsen hepatorenal failure!',
      },
      {
        id: 'dantrolene_and_succinylcholine_infusion',
        isCorrect: false,
        labelFa:
          'انفوزیون دانترولن و سوکسینیل‌کولین به عنوان درمان اول گرمازدگی محیطی',
        labelEn:
          'Treat environmental heat stroke first-line with IV dantrolene and succinylcholine',
        rationaleFa:
          'دانترولن در گرمازدگی محیطی اثربخشی قطعی ندارد و سوکسینیل‌کولین در رابدومیولیز باعث هیپرکالمی کشنده می‌شود.',
        rationaleEn:
          'Dantrolene is not indicated for exertional heat stroke, and succinylcholine is lethal in rhabdomyolysis.',
      },
    ],
    strategyPromptFa:
      'موثرترین و سریع‌ترین روش کاهش دما در گرمازدگی حاد فعالیتی همراه با محافظت کلیه چیست؟',
    strategyPromptEn:
      'Select the fastest, gold-standard cooling and organ-protection protocol for exertional heat stroke:',
    strategyOptions: [
      {
        id: 'immediate_cold_water_immersion_stop_at_38_5c_plus_isotonic_rhabdo_hydration',
        isCorrect: true,
        labelFa:
          'غوطه‌وری فوری در وان آب سرد/یخ (Cold-Water Immersion با نرخ خنک‌سازی بالا و توقف فعال در ۳۸٫۳–۳۸٫۸°C برای جلوگیری از افت دمای مفرط) + سرم ایزوتونیک وریدی برای پیشگیری از AKI ناشی از رابدومیولیز',
        labelEn:
          'Immediate cold-water immersion ("cool first, transport second" stopping active cooling at ~38.3–38.8°C to avoid hypothermic overshoot) + isotonic IV crystalloid hydration for rhabdomyolysis AKI',
        rationaleFa:
          'انتخاب طلایی! غوطه‌وری آب سرد دما را ظرف ۱۵–۳۰ دقیقه به زیر آستانه آسیب عصبی می‌رساند و توقف در ~۳۸٫۵°C جلوی هیپوترمی واکنشی را می‌گیرد.',
        rationaleEn:
          'Gold standard! Cold-water immersion provides unmatched cooling rates while stopping around 38.5°C prevents hypothermic overshoot.',
      },
      {
        id: 'alcohol_sponge_bath_and_slow_ice_packs_after_ct_scan',
        isCorrect: false,
        labelFa:
          'الکل‌مالی پوست و گذاشتن کیسه یخ فقط پس از انجام کامل CT اسکن مغز',
        labelEn:
          'Alcohol sponge baths and delayed ice packs only after completing a head CT scan',
        rationaleFa:
          'هر دقیقه ماندن بالای ۴۰٫۵°C مرگ نورون‌ها و نکروز کبدی را تشدید می‌کند؛ الکل هم از پوست جذب و سمی است.',
        rationaleEn:
          'Delayed cooling causes irreversible neurotoxicity, and alcohol baths risk dermal toxicity.',
      },
      {
        id: 'restrict_fluids_and_give_iv_furosemide_40mg',
        isCorrect: false,
        labelFa:
          'محدودیت مایعات و تزریق فوروزماید ۴۰ mg برای کاهش ادم مغزی',
        labelEn:
          'Restrict IV fluids and administer IV furosemide 40 mg',
        rationaleFa:
          'گرمازدگی شدید همراه با دهیدراتاسیون و رابدومیولیز است؛ دیورتیک نارسایی حاد کلیه را حتمی می‌سازد!',
        rationaleEn:
          'Heat stroke involves severe volume depletion and myoglobinuria—diuretics precipitate acute renal failure!',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان شدت خنک‌سازی غوطه‌وری آب سرد (توقف در ۳۷٫۸–۳۸٫۸°C) و شست‌وشوی کریستالوئید رابدومیولیز (UOP 1.2–2.4 mL/kg/h)',
      modeLabelEn:
        'Dual Titration: Cold-Water Immersion Cooling (Target Stop 37.8–38.8°C) & Isotonic Rhabdo Hydration (UOP 1.2–2.4 mL/kg/h)',
      primaryMetricLabelFa: 'دمای مرکزی ۱۲h',
      primaryMetricLabelEn: '12h Core Temp',
      primaryMetricShort: 'Temp',
      primaryMetricUnit: '°C',
      primaryMetricDecimals: 1,
      primaryAxisMin: 34.0,
      primaryAxisMax: 43.0,
      primaryAxisMid: 38.5,
      baselinePrimaryMetric: 41.8,
      secondaryMetricLabelFa: 'برون‌ده ادراری ۱۲h',
      secondaryMetricLabelEn: '12h Urine Output',
      secondaryMetricShort: 'UOP',
      secondaryMetricUnit: 'mL/kg/h',
      secondaryMetricDecimals: 1,
      secondaryAxisMin: 0.0,
      secondaryAxisMax: 3.2,
      secondaryAxisMid: 1.6,
      baselineSecondaryMetric: 0.4,
      clinicalIndexLabelFa: 'مهار گرما و کلیه',
      clinicalIndexLabelEn: 'Thermal & Renal',
      primaryControl: {
        labelFa: 'شدت خنک‌سازی غوطه‌وری آب سرد',
        labelEn: 'Cold-Water Immersion Cooling Intensity',
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        initial: 0,
        targetMin: 55,
        targetMax: 80,
        optimal: 70,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'هیدراتاسیون ایزوتونیک محافظ کلیه',
        labelEn: 'Isotonic Crystalloid Renal Flush',
        unit: 'mL/h',
        min: 0,
        max: 400,
        step: 25,
        initial: 0,
        targetMin: 200,
        targetMax: 325,
        optimal: 250,
        decimals: 0,
      },
      targetPrimaryMin: 37.8,
      targetPrimaryMax: 38.8,
      targetSecondaryMin: 1.2,
      targetSecondaryMax: 2.4,
      targetGoalFa:
        'کاهش دمای مرکزی به ۳۷٫۸–۳۸٫۸°C (شدت خنک‌سازی ۵۵–۸۰٪ بدون افت بیش‌ازحد) و تثبیت برون‌ده ادراری در ۱٫۲–۲٫۴ mL/kg/h (۲۰۰–۳۲۵ mL/h)',
      targetGoalEn:
        'Cool core temp to 37.8–38.8°C (55–80% cooling avoiding overshoot) and restore UOP to 1.2–2.4 mL/kg/h (200–325 mL/h crystalloid)',
      lowPrimaryNoteFa:
        'افت دمای مفرط (Temp < 37.8°C)! خنک‌سازی را بالای ۳۸٫۰°C متوقف کنید تا لرز شدید و هیپوترمی رخ ندهد.',
      lowPrimaryNoteEn:
        'Hypothermic overshoot (Temp < 37.8°C)! Cessation of active immersion is mandatory around 38.3–38.8°C to prevent rebound shivering.',
      targetNoteFa:
        'دمای مرکزی با ایمنی کامل در ۳۷٫۸–۳۸٫۸°C مهار شد و شست‌وشوی کلیوی رابدومیولیز برون‌ده ادراری ۱٫۲–۲٫۴ mL/kg/h را حفظ کرده است.',
      targetNoteEn:
        'Core temperature safely normalized at 37.8–38.8°C without overshoot, and UOP is brisk at 1.2–2.4 mL/kg/h.',
      highPrimaryNoteFa:
        'هایپرترمی عصبی-اندامی ادامه دارد (Temp > 38.8°C)! خنک‌سازی آب سرد را به ۵۵–۸۰٪ برسانید.',
      highPrimaryNoteEn:
        'Ongoing neuro-thermal injury (Temp > 38.8°C)! Advance active cold-water cooling to 55–80%.',
      lowSecondaryNoteFa:
        'الیگوری و خطر نکروز توبولی ناشی از میوگلوبین (UOP < 1.2)! سرم ایزوتونیک را به ۲۰۰–۳۲۵ mL/h برسانید.',
      lowSecondaryNoteEn:
        'Oliguria & myoglobin AKI risk (UOP < 1.2 mL/kg/h)! Increase isotonic crystalloids to 200–325 mL/h.',
      highSecondaryNoteFa:
        'اضافه‌بار مایع (>۲٫۴ mL/kg/h)! سرعت سرم را زیر ۳۲۵ mL/h تعدیل کنید تا ادم ریوی رخ ندهد.',
      highSecondaryNoteEn:
        'Volume overload risk (UOP > 2.4 mL/kg/h)! Moderate crystalloid rate ≤325 mL/h.',
      extraHazardNoteFa:
        'قید ایمنی گرمازدگی فعال شد! خنک‌سازی >۸۰٪ افت دمای مفرط و سرم >۳۲۵ mL/h ادم حاد ایجاد می‌کند.',
      extraHazardNoteEn:
        'Thermal guardrail! Cooling > 80% causes hypothermic overshoot; fluid > 325 mL/h risks pulmonary edema.',
    },
    reassessmentPromptFa:
      'پس از غوطه‌وری در آب سرد، دمای مقعدی به ۳۸٫۴°C رسیده و هوشیاری بیمار در حال بازگشت است. اقدام ضروری بعدی کدام است؟',
    reassessmentPromptEn:
      'After cold-water immersion, core rectal temp drops to 38.4°C and mental status begins clearing. What is the immediate next action?',
    reassessmentOptions: [
      {
        id: 'stop_active_immersion_monitor_delayed_dic_liver_and_ck',
        isCorrect: true,
        labelFa:
          'توقف خنک‌سازی تهاجمی و خشک کردن بیمار برای پیشگیری از افت دمای مفرط (<۳۶°C) + پایش ۲۴–۴۸ ساعته آنزیم‌های کبدی، انعقاد (DIC)، پتاسیم و کراتینین',
        labelEn:
          'Halt aggressive immersion and dry/monitor to prevent hypothermic overshoot, while surveilling 24–48h LFTs, DIC coagulation, K⁺, and renal function',
        rationaleFa:
          'دقیق است! «گرفتن دما تا ۳۸٫۳–۳۸٫۸°C و پایش تاخیری کبد/انعقاد/کلیه» استاندارد مراقبت ویژه در گرمازدگی است.',
        rationaleEn:
          'Exact! Stop immersion at ~38.3–38.8°C and monitor closely for delayed hepatic failure, rhabdomyolysis, and DIC.',
      },
      {
        id: 'continue_ice_bath_until_rectal_temp_reaches_34c',
        isCorrect: false,
        labelFa:
          'ادامه وان یخ تا رسیدن دمای مقعدی به ۳۴°C',
        labelEn:
          'Continue full ice-water immersion until rectal temp drops to 34°C',
        rationaleFa:
          'تداوم خنک‌سازی زیر ۳۸°C موجب افت دمای شدید، لرز شدید و بی‌ثباتی ریتم قلب می‌شود.',
        rationaleEn:
          'Continuing immersion below 38°C triggers severe iatrogenic hypothermia and shivering.',
      },
      {
        id: 'give_oral_aspirin_and_discharge_immediately',
        isCorrect: false,
        labelFa:
          'تجویز آسپرین خوراکی و ترخیص فوری به خانه',
        labelEn:
          'Give oral aspirin and discharge home immediately',
        rationaleFa:
          'بیمار گرمازده نیازمند پایش بستری برای نکروز کبدی تأخیری، DIC و نارسایی کلیه است و آسپرین خونریزی گوارشی را تشدید می‌کند.',
        rationaleEn:
          'Heat stroke demands inpatient surveillance for delayed hepatotoxicity/DIC; aspirin worsens bleeding.',
      },
    ],
    pearlFa:
      'قانون طلایی گرمازدگی حاد: اختلال CNS + دما >۴۰°C ← خنک‌سازی فوری با آب سرد قبل از انتقال + توقف در ۳۸٫۵°C + منع مطلق تب‌برها + هیدراتاسیون محافظ کلیه.',
    pearlEn:
      'Heat stroke golden rule: CNS dysfunction + Temp >40°C → immediate cold-water immersion ("cool first") stopping at ~38.5°C + NO antipyretics + isotonic renal protection.',
  },

  submersion_drowning_ards: {
    id: 'submersion_drowning_ards',
    code: 'ENV-03',
    index: 2,
    category: 'barometric_submersion',
    primarySystem: 'respiratory',
    targetAnatomyId: 'alveoli',
    targetScale: 'micro',
    titleFa:
      'آسیب غرق‌شدگی و ARDS غیرقلبی — تهویه محافظ ریه با PEEP و کنترل فشار پلاتو (P/F 118 · Pplat 33)',
    titleEn:
      'Submersion / Near-Drowning ARDS — Lung-Protective PEEP Titration & Barotrauma Guard (P/F 118, Pplat 33)',
    subtitleFa:
      'بسته نجات هیپوکسمیک A-B-C + حجم جاری پایین (۶ mL/kg) و تیتر دقیق PEEP (۱۰–۱۴) برای مهار آتلکتازی سورفاکتانت',
    subtitleEn:
      'Hypoxic A-B-C Rescue + Low Tidal Volume (6 mL/kg) & Precision PEEP (10–14) to Recruit Surfactant-Depleted Alveoli',
    patientProfileFa:
      'بیمار ۱۹ ساله · غوطه‌وری ۴ دقیقه‌ای در استخر · ادم ریوی کف‌آلود · P/F 118 · SpO₂ 83% · Pplat 33',
    patientProfileEn:
      '19yo · 4-min Pool Submersion · Frothy Pulmonary Edema · PaO₂/FiO₂ 118 · SpO₂ 83% · Pplat 33 cmH₂O',
    clinicalSummaryFa:
      'بیمار ۱۹ ساله پس از ۴ دقیقه غوطه‌وری در آب شیرین استخر با خلط کف‌آلود، کراکل دوطرفه، هیپوکسمی شدید (PaO₂/FiO₂ 118 mmHg و SpO₂ 83%) و کاهش کمپلیانس ریه (فشار پلاتو ۳۳ cmH₂O تحت ونتیلاسیون اولیه نامناسب) به ICU منتقل شده است.',
    clinicalSummaryEn:
      'A 19-year-old rescued after a 4-minute freshwater pool submersion develops frothy secretions, bilateral crackles, severe hypoxemia (PaO₂/FiO₂ 118 mmHg, SpO₂ 83%), and stiff lungs with elevated plateau pressure (33 cmH₂O) from surfactant washout ARDS.',
    telemetryValues: [
      {
        id: 'pf_ratio',
        labelFa: 'نسبت PaO₂ / FiO₂',
        labelEn: 'PaO₂ / FiO₂ Ratio',
        value: '118',
        unit: 'mmHg',
        reference: '230–340',
        status: 'critical',
      },
      {
        id: 'pplat',
        labelFa: 'فشار پلاتو (Pplat)',
        labelEn: 'Plateau Pressure',
        value: '33',
        unit: 'cmH₂O',
        reference: '20–27',
        status: 'critical',
      },
      {
        id: 'spo2',
        labelFa: 'اشباع اکسیژن (SpO₂)',
        labelEn: 'Pulse Oximetry (SpO₂)',
        value: '83',
        unit: '%',
        reference: '92–97',
        status: 'critical',
      },
      {
        id: 'temp',
        labelFa: 'دمای مرکزی',
        labelEn: 'Core Temperature',
        value: '34.1',
        unit: '°C',
        reference: '36.0–37.2',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'مکانیسم مشترک آسیب ریوی در غرق‌شدگی آب شیرین و آب شور چیست و چرا مانور هیملیخ (فشار شکمی) در بیمار غرق‌شده مضر است؟',
    interpretationPromptEn:
      'What is the unified alveolar injury mechanism in both freshwater and saltwater drowning, and why is the Heimlich maneuver contraindicated?',
    interpretationOptions: [
      {
        id: 'surfactant_washout_atelectasis_ards_and_heimlich_causes_aspiration',
        isCorrect: true,
        labelFa:
          'هر دو نوع آب سورفاکتانت آلوئولی را شسته یا غیرفعال می‌کنند و منجر به آتلکتازی، شانت و ARDS غیرقلبی می‌شوند؛ مانور هیملیخ تهویه نجات‌بخش را به تأخیر انداخته و باعث آسپیراسیون محتویات معده می‌شود',
        labelEn:
          'Both freshwater and saltwater wash out/inactivate alveolar surfactant, causing atelectasis, V/Q shunt, and ARDS; abdominal thrusts delay rescue ventilation and provoke gastric aspiration',
        rationaleFa:
          'دقیق است! مشکل اصلی غرق‌شدگی هیپوکسی و ازدست‌رفتن سورفاکتانت است؛ اولویت با اکسیژن و PEEP است نه فشار شکمی.',
        rationaleEn:
          'Exact! Surfactant loss drives drowning ARDS; prioritize immediate rescue breaths/PEEP rather than abdominal thrusts.',
      },
      {
        id: 'massive_hemolysis_requires_immediate_exchange_transfusion',
        isCorrect: false,
        labelFa:
          'آب شیرین همیشه همولیز کشنده و هیپرناترمی ایجاد می‌کند و درمان اصلی تعویض کامل خون است',
        labelEn:
          'Freshwater aspiration always causes fatal intravascular hemolysis requiring immediate exchange transfusion',
        rationaleFa:
          'مقدار آب آسپیره‌شده در غرق‌شدگی بالینی معمولاً به ندرت تعادل الکترولیت کل خون را به هم می‌زند؛ علت مرگ هیپوکسمی حاد ریوی است.',
        rationaleEn:
          'Aspirated volumes rarely alter systemic electrolytes clinically—hypoxemia from ARDS is the true killer.',
      },
      {
        id: 'perform_routine_heimlich_and_prophylactic_high_dose_steroids',
        isCorrect: false,
        labelFa:
          'اجرای روتین مانور هیملیخ برای تخلیه آب ریه و تزریق استروئید دوز بالا در همه موارد',
        labelEn:
          'Perform routine Heimlich thrusts to drain lung water plus high-dose corticosteroids for all patients',
        rationaleFa:
          'نه هیملیخ و نه کورتون روتین در غرق‌شدگی جایگاهی ندارند و ریسک عفونت و آسپیراسیون را بالا می‌برند.',
        rationaleEn:
          'Neither routine Heimlich nor corticosteroids improve drowning survival and both increase complications.',
      },
    ],
    strategyPromptFa:
      'بهترین استراتژی ونتیلاتور در ICU برای بیمار دچار ARDS ناشی از غرق‌شدگی (P/F 118 · Pplat 33) کدام است؟',
    strategyPromptEn:
      'Select the optimal ICU mechanical ventilation strategy for severe submersion-induced ARDS (P/F 118, Pplat 33):',
    strategyOptions: [
      {
        id: 'ardsnet_low_vt_6ml_kg_titrated_peep_and_gentle_rewarming',
        isCorrect: true,
        labelFa:
          'تهویه محافظ ریه ARDSnet (حجم جاری ۶ mL/kg وزن ایده‌آل) + تیتر PEEP هدفمند (۱۰–۱۴ cmH₂O) برای حفظ فشار پلاتو ≤ ۲۷–۲۸ cmH₂O + بازگرم‌سازی ملایم و بدون آنتی‌بیوتیک پروفیلاکتیک مگر آب آلوده',
        labelEn:
          'ARDSnet lung-protective low tidal volume (6 mL/kg PBW) + titrated PEEP (10–14 cmH₂O) keeping Pplat ≤ 27–28 cmH₂O + passive/active rewarming without empiric antibiotics unless contaminated water',
        rationaleFa:
          'انتخاب طلایی! حجم جاری پایین از باروتروما جلوگیری می‌کند و PEEP مناسب آلوئول‌های فاقد سورفاکتانت را باز نگه می‌دارد.',
        rationaleEn:
          'Gold standard! Low Vt prevents volutrauma while titrated PEEP recruits surfactant-depleted alveoli.',
      },
      {
        id: 'high_tidal_volume_12ml_kg_with_zero_peep',
        isCorrect: false,
        labelFa:
          'حجم جاری بالا (۱۲ mL/kg) با PEEP صفر برای خشک کردن سریع‌تر آلوئول‌ها',
        labelEn:
          'High tidal volume (12 mL/kg) with zero PEEP to dry alveoli rapidly',
        rationaleFa:
          'حجم جاری ۱۲ mL/kg و PEEP صفر باعث آتلکتوتروما، پارگی آلوئول و پنوموتوراکس فشاری می‌شود!',
        rationaleEn:
          'High Vt + ZEEP inflicts severe barotrauma/atelectotrauma and worsens ARDS mortality!',
      },
      {
        id: 'routine_bronchoalveolar_lavage_with_saline_and_peep_22',
        isCorrect: false,
        labelFa:
          'لاواژ مکرر برونش با سرم نمکی و PEEP 22 cmH₂O',
        labelEn:
          'Repeated saline bronchoalveolar lavage with PEEP 22 cmH₂O',
        rationaleFa:
          'لاواژ و PEEP ۲۲ سورفاکتانت باقیمانده را کاملاً نابود و بازگشت وریدی قلب را متوقف می‌کند.',
        rationaleEn:
          'Lavage strips remaining surfactant and PEEP 22 induces obstructive shock and barotrauma.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان PEEP ونتیلاتور (PaO₂/FiO₂ 230–340 mmHg) و تنظیم محافظ ریه ARDSnet (حفظ فشار پلاتو ۲۰–۲۷ cmH₂O بدون باروتروما)',
      modeLabelEn:
        'Dual Titration: PEEP (PaO₂/FiO₂ 230–340 mmHg) & ARDSnet Lung-Protective Vt/FiO₂ (Plateau Pressure 20–27 cmH₂O)',
      primaryMetricLabelFa: 'نسبت P/F ۱۲h',
      primaryMetricLabelEn: '12h PaO₂/FiO₂',
      primaryMetricShort: 'P/F',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 80,
      primaryAxisMax: 400,
      primaryAxisMid: 240,
      baselinePrimaryMetric: 118,
      secondaryMetricLabelFa: 'فشار پلاتو ۱۲h',
      secondaryMetricLabelEn: '12h Pplat',
      secondaryMetricShort: 'Pplat',
      secondaryMetricUnit: 'cmH₂O',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 14,
      secondaryAxisMax: 42,
      secondaryAxisMid: 28,
      baselineSecondaryMetric: 33,
      clinicalIndexLabelFa: 'ریکروتمنت آلوئولی',
      clinicalIndexLabelEn: 'Alveolar Guard',
      primaryControl: {
        labelFa: 'تنظیم PEEP (باز نگه داشتن آلوئول‌ها)',
        labelEn: 'PEEP Titration',
        unit: 'cmH₂O',
        min: 4,
        max: 20,
        step: 1,
        initial: 5,
        targetMin: 10,
        targetMax: 14,
        optimal: 12,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'تهویه محافظ ریه ۶ mL/kg و تراز FiO₂',
        labelEn: 'Lung-Protective 6 mL/kg & FiO₂ Recruitment',
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        initial: 20,
        targetMin: 70,
        targetMax: 90,
        optimal: 80,
        decimals: 0,
      },
      targetPrimaryMin: 230,
      targetPrimaryMax: 340,
      targetSecondaryMin: 20,
      targetSecondaryMax: 27,
      targetGoalFa:
        'ارتقای نسبت PaO₂/FiO₂ به ۲۳۰–۳۴۰ mmHg و کاهش فشار پلاتو به ۲۰–۲۷ cmH₂O با PEEP ۱۰–۱۴ و تهویه محافظ ۷۰–۹۰٪',
      targetGoalEn:
        'Raise PaO₂/FiO₂ to 230–340 mmHg and keep Pplat at 20–27 cmH₂O via PEEP 10–14 cmH₂O and 70–90% protective recruitment',
      lowPrimaryNoteFa:
        'هیپوکسمی آلوئولی ادامه دارد (P/F < 230)! PEEP را در بازه ۱۰–۱۴ cmH₂O و تهویه محافظ را در ۷۰–۹۰٪ تنظیم کنید.',
      lowPrimaryNoteEn:
        'Persistent alveolar shunting (P/F < 230)! Titrate PEEP to 10–14 cmH₂O and protective recruitment to 70–90%.',
      targetNoteFa:
        'آلوئول‌های ریه باز شدند! نسبت P/F در ۲۳۰–۳۴۰ mmHg و فشار پلاتو در محدوده ایمن ۲۰–۲۷ cmH₂O بدون باروتروما پایدار است.',
      targetNoteEn:
        'Alveoli recruited! PaO₂/FiO₂ is stabilized at 230–340 mmHg and plateau pressure is safely 20–27 cmH₂O.',
      highPrimaryNoteFa:
        'اکسیژن‌رسانی بیش‌ازحد و خطر هیپروکسیا یا فشار بیش‌ازحد.',
      highPrimaryNoteEn:
        'Excessive recruitment/hyperoxia beyond lung-protective ceiling.',
      lowSecondaryNoteFa:
        'فشار پلاتو بسیار پایین بدون پرفیوژن/ریکروتمنت کافی.',
      lowSecondaryNoteEn:
        'Under-distended airway pressure without adequate alveolar recruitment.',
      highSecondaryNoteFa:
        'هشدار باروتروما (Pplat > 27 cmH₂O)! PEEP بالای ۱۴ یا حجم جاری بالا فشار پلاتو را بالا برده است.',
      highSecondaryNoteEn:
        'Barotrauma alert (Pplat > 27 cmH₂O)! Reduce excessive PEEP (>14) and ensure strict 6 mL/kg protective ventilation.',
      extraHazardNoteFa:
        'قید ایمنی تهویه محافظ ریه فعال شد! PEEP > ۱۴ باعث باروتروما و افت بازگشت وریدی، و ریکروتمنت < ۷۰٪ باعث کلاپس آلوئول می‌شود.',
      extraHazardNoteEn:
        'ARDS guardrail! PEEP > 14 cmH₂O risks barotrauma/preload drop; protective recruitment <70% risks derecruitment.',
    },
    reassessmentPromptFa:
      '۱۲ ساعت پس از غرق‌شدگی در استخر تمیز، بیمار تب خفیف ۳۷٫۹°C و کدورت ریوی خفیف دارد ولی همودینامیک پایدار است. سیاست آنتی‌بیوتیک کدام است؟',
    reassessmentPromptEn:
      '12 hours after clean-pool submersion, the patient has mild fever (37.9°C) and patchy infiltrates while hemodynamically stable. What is the correct antibiotic policy?',
    reassessmentOptions: [
      {
        id: 'withhold_routine_antibiotics_monitor_48h_unless_contaminated_water_or_clinical_worsening',
        isCorrect: true,
        labelFa:
          'پرهیز از آنتی‌بیوتیک پروفیلاکتیک روتین (تب و انفیلترای ۲۴–۴۸ ساعت اول اغلب ناشی از پنومونیت شیمیایی و شست‌وشوی سورفاکتانت است) مگر غوطه‌وری در آب فاضلاب/آلوده یا تشدید بالینی پس از ۴۸ ساعت',
        labelEn:
          'Withhold routine prophylactic antibiotics (early 24–48h fever/infiltrates reflect chemical pneumonitis/surfactant washout) unless gross sewage/brackish contamination or worsening >48h',
        rationaleFa:
          'دقیق است! تجویز روتین آنتی‌بیوتیک در آب تمیز تنها باعث مقاومت میکروبی می‌شود و در آب فاضلاب/آلوده پوشش سودوموناس و آئروموناس/قارچ لازم است.',
        rationaleEn:
          'Exact! Avoid routine empiric antibiotics after clean-water submersion; reserve targeted therapy for contaminated water or delayed secondary pneumonia.',
      },
      {
        id: 'start_four_broad_antibiotics_plus_pulse_methylprednisolone',
        isCorrect: false,
        labelFa:
          'شروع هم‌زمان ۴ آنتی‌بیوتیک وسیع‌الطیف همراه با پالس متیل‌پردنیزولون ۱۰۰۰ mg',
        labelEn:
          'Start 4 broad-spectrum antibiotics plus pulse methylprednisolone 1000 mg',
        rationaleFa:
          'پالس استروئید و آنتی‌بیوتیک غیرضروری عوارض عفونی قارچی و باکتریال مقاوم را افزایش می‌دهد.',
        rationaleEn:
          'Unnecessary pulse steroids and multi-antibiotic regimens drive resistant nosocomial infections.',
      },
      {
        id: 'extubate_immediately_at_pf_120_and_discharge',
        isCorrect: false,
        labelFa:
          'اکستوباسیون فوری با وجود تب و ترخیص از بیمارستان',
        labelEn:
          'Extubate immediately and discharge home',
        rationaleFa:
          'بیمار با سابقه ARDS غرق‌شدگی نیازمند پایش تدریجی جداسازی از ونتیلاتور است.',
        rationaleEn:
          'Submersion ARDS requires structured weaning rather than premature extubation.',
      },
    ],
    pearlFa:
      'قانون طلایی غرق‌شدگی: اولویت A-B-C (تنفس نجات‌بخش پیش از هر چیز)، منع مانور هیملیخ، تهویه ARDSnet ۶ mL/kg با PEEP ۱۰–۱۴ و عدم مصرف روتین آنتی‌بیوتیک/کورتون در آب تمیز.',
    pearlEn:
      'Submersion golden rule: prioritize A-B-C rescue ventilation, NO Heimlich, ARDSnet 6 mL/kg + PEEP 10–14 cmH₂O, and no routine prophylactic antibiotics/steroids in clean water.',
  },

  high_altitude_hape_hace: {
    id: 'high_altitude_hape_hace',
    code: 'ENV-04',
    index: 3,
    category: 'barometric_submersion',
    primarySystem: 'respiratory',
    targetAnatomyId: 'pulmonary_capillary',
    targetScale: 'micro',
    titleFa:
      'ادم ریوی و مغزی ارتفاع بالا (HAPE + HACE) — نزول، اکسیژن و نیفدیپین/دگزامتازون (SpO₂ 68% · mPAP 52)',
    titleEn:
      'High-Altitude Pulmonary & Cerebral Edema (HAPE + HACE) — Descent, O₂ & Nifedipine/Dexamethasone (SpO₂ 68%, mPAP 52)',
    subtitleFa:
      'نزول فوری + اکسیژن جریان بالا/محفظه هایپربار + نیفدیپین (کاهش فشار شریان ریوی) و دگزامتازون مغزی بدون لازیکس',
    subtitleEn:
      'Immediate Descent + High-Flow O₂ / Gamow Bag + Nifedipine Pulmonary Vasodilation & Dexamethasone (NO Furosemide)',
    patientProfileFa:
      'صعودکننده ۳۴ ساله · ارتفاع ۴۶۵۰ متر · سرفه کف‌آلود صورتی + آتاکسی مخچه‌ای · SpO₂ 68% · mPAP 52',
    patientProfileEn:
      '34yo Climber · 4650 m Altitude · Pink Frothy Sputum + Truncal Ataxia · SpO₂ 68% · mPAP 52 mmHg',
    clinicalSummaryFa:
      'صعودکننده ۳۴ ساله به دنبال صعود سریع به ارتفاع ۴۶۵۰ متری دچار تنگی نفس در استراحت، سرفه با خلط صورتی کف‌آلود، سیانوز (SpO₂ 68%) و ناتوانی در راه‌رفتن مستقیم (آتاکسی تنه‌ای — هم‌زمانی HAPE و HACE) شده است. فشار متوسط شریان ریوی ۵۲ mmHg برآورد می‌شود.',
    clinicalSummaryEn:
      'A 34-year-old climber ascending rapidly to 4650 m develops dyspnea at rest, pink frothy sputum, cyanosis (SpO₂ 68%), and truncal ataxia (simultaneous HAPE and HACE). Estimated mean pulmonary artery pressure (mPAP) is 52 mmHg.',
    telemetryValues: [
      {
        id: 'spo2',
        labelFa: 'اشباع اکسیژن (SpO₂)',
        labelEn: 'Oxygen Saturation',
        value: '68',
        unit: '%',
        reference: '90–96',
        status: 'critical',
      },
      {
        id: 'mpap',
        labelFa: 'فشار شریان ریوی (mPAP)',
        labelEn: 'Mean Pulmonary Artery Pressure',
        value: '52',
        unit: 'mmHg',
        reference: '22–34',
        status: 'critical',
      },
      {
        id: 'ataxia',
        labelFa: 'تعادل و آتاکسی (HACE)',
        labelEn: 'Cerebellar Ataxia',
        value: 'Severe',
        unit: 'HACE',
        reference: 'Intact',
        status: 'critical',
      },
      {
        id: 'alt',
        labelFa: 'ارتفاع فعلی',
        labelEn: 'Current Altitude',
        value: '4650',
        unit: 'm',
        reference: '<2500',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'پاتوفیزیولوژی اصلی HAPE چیست و چرا تجویز دیورتیک‌های لوپ (فوروزماید) در HAPE و HACE خطرناک است؟',
    interpretationPromptEn:
      'What is the primary pathophysiology of HAPE, and why are loop diuretics (furosemide) hazardous in HAPE/HACE?',
    interpretationOptions: [
      {
        id: 'hypoxic_pulmonary_vasoconstriction_leak_and_diuretics_worsen_shock_ischemia',
        isCorrect: true,
        labelFa:
          'انقباض ناهمگن و شدید عروق ریوی در پاسخ به هیپوکسی فشار مویرگی ریه را به شدت بالا برده و نشت غیرقلبی می‌سازد؛ فوروزماید با کاهش حجم داخل‌عروقی باعث افت فشار و تشدید ایسکمی مغزی در HACE می‌شود',
        labelEn:
          'Exaggerated patchy hypoxic pulmonary vasoconstriction spikes capillary pressure causing non-cardiogenic alveolar leak; furosemide depletes intravascular volume, inducing hypotension and worsening cerebral ischemia in HACE',
        rationaleFa:
          'دقیق است! HAPE نارسایی قلب چپ نیست؛ درمان آن نزول، اکسیژن و کاهش فشار شریان ریوی (نیفدیپین) است، نه فوروزماید.',
        rationaleEn:
          'Exact! HAPE is not LV failure—treat with descent, O₂, and pulmonary vasodilators (nifedipine), never aggressive diuretics.',
      },
      {
        id: 'left_ventricular_infarction_requiring_furosemide_80mg',
        isCorrect: false,
        labelFa:
          'HAPE همان ادم قلبی چپ است و درمان اصلی فوروزماید ۸۰ mg وریدی و نیتروپروساید است',
        labelEn:
          'HAPE is acute left-heart failure best treated with IV furosemide 80 mg and nitroprusside',
        rationaleFa:
          'فشار مویرگی گوه قلب چپ (PCWP) در HAPE طبیعی است؛ دیورتیک و نیتروپروساید کوهنورد دهیدراته را دچار شوک و ایست می‌کنند!',
        rationaleEn:
          'PCWP is normal in HAPE; loop diuretics and nitroprusside cause catastrophic hypovolemic collapse at altitude!',
      },
      {
        id: 'remain_at_4650m_and_wait_for_spontaneous_acclimatization',
        isCorrect: false,
        labelFa:
          'ماندن در ارتفاع ۴۶۵۰ متر برای تطبیق خودبه‌خودی طی ۴۸ ساعت',
        labelEn:
          'Remain at 4650 m to allow natural acclimatization over 48 hours',
        rationaleFa:
          'ماندن در ارتفاع هنگام بروز HAPE/HACE (آتاکسی + تنگی نفس استراحت) ظرف چند ساعت به فتق مغزی و مرگ منجر می‌شود!',
        rationaleEn:
          'Staying at altitude once ataxia or resting dyspnea develops progresses rapidly to coma and death!',
      },
    ],
    strategyPromptFa:
      'اقدام نجات‌بخش قطعی و هم‌زمان برای بیمار دارای HAPE و HACE در ارتفاع بالا کدام است؟',
    strategyPromptEn:
      'Select the definitive simultaneous rescue bundle for combined HAPE and HACE at extreme altitude:',
    strategyOptions: [
      {
        id: 'immediate_descent_oxygen_gamow_nifedipine_and_dexamethasone',
        isCorrect: true,
        labelFa:
          'نزول فوری (حداقل ۵۰۰–۱۰۰۰ متر یا کیسه هایپربار قابل‌حمل تا زمان نزول) + اکسیژن کمکی جریان بالا + نیفدیپین خوراکی (کاهش mPAP در HAPE) + دگزامتازون وریدی/عضلانی ۸ mg سپس ۴ mg هر ۶ ساعت (مهار HACE)',
        labelEn:
          'Immediate descent (≥500–1000 m or portable hyperbaric bag until descent) + supplemental O₂ + oral nifedipine ER (lowers mPAP for HAPE) + IV/IM dexamethasone 8 mg then 4 mg q6h (for HACE)',
        rationaleFa:
          'انتخاب طلایی! اکسیژن و نزول فشار شریان ریوی را بلافاصله پایین می‌آورند، نیفدیپین ادم ریوی را می‌شکند و دگزامتازون جان بیمار را از HACE نجات می‌دهد.',
        rationaleEn:
          'Gold standard! Descent + O₂ rapidly reverse alveolar hypoxia, nifedipine drops mPAP, and dexamethasone halts HACE cerebral edema.',
      },
      {
        id: 'acetazolamide_alone_without_descent_or_oxygen',
        isCorrect: false,
        labelFa:
          'فقط استازولامید خوراکی بدون نزول و بدون اکسیژن',
        labelEn:
          'Oral acetazolamide monotherapy without descent or supplemental oxygen',
        rationaleFa:
          'استازولامید برای پیشگیری و بیماری خفیف کوهستان (AMS) است و برای درمان بحران HAPE/HACE به تنهایی کاملاً ناکافی است.',
        rationaleEn:
          'Acetazolamide is for prophylaxis/mild AMS—never rely on it alone for established HAPE/HACE.',
      },
      {
        id: 'vigorous_uphill_exercise_to_warm_the_lungs',
        isCorrect: false,
        labelFa:
          'ادامه پیاده‌روی سریع به سمت قله برای بهبود گردش خون ریه',
        labelEn:
          'Continue rapid uphill ascent to stimulate respiratory drive',
        rationaleFa:
          'فعالیت بدنی و صعود بیشتر هیپوکسی و فشار شریان ریوی را مرگبار تشدید می‌کند.',
        rationaleEn:
          'Exertion and further ascent acutely spike mPAP and precipitate fatal pulmonary/cerebral edema.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان نزول و اکسیژن‌رسانی (SpO₂ 90–96%) و پروتکل نیفدیپین + دگزامتازون (کاهش mPAP به ۲۲–۳۴ mmHg بدون افت فشار سیستمیک)',
      modeLabelEn:
        'Dual Titration: Descent / Hyperbaric & O₂ (SpO₂ 90–96%) & Nifedipine / Dexamethasone (mPAP 22–34 mmHg)',
      primaryMetricLabelFa: 'اکسیژن SpO₂ ۱۲h',
      primaryMetricLabelEn: '12h SpO₂',
      primaryMetricShort: 'SpO₂',
      primaryMetricUnit: '%',
      primaryMetricDecimals: 0,
      primaryAxisMin: 55,
      primaryAxisMax: 100,
      primaryAxisMid: 78,
      baselinePrimaryMetric: 68,
      secondaryMetricLabelFa: 'فشار شریان ریوی ۱۲h',
      secondaryMetricLabelEn: '12h mPAP',
      secondaryMetricShort: 'mPAP',
      secondaryMetricUnit: 'mmHg',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 16,
      secondaryAxisMax: 58,
      secondaryAxisMid: 37,
      baselineSecondaryMetric: 52,
      clinicalIndexLabelFa: 'مهار HAPE و HACE',
      clinicalIndexLabelEn: 'Altitude Relief',
      primaryControl: {
        labelFa: 'شدت نزول / هایپربار و اکسیژن کمکی',
        labelEn: 'Descent / Hyperbaric & Supplemental O₂',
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
        labelFa: 'پروتکل نیفدیپین و دگزامتازون',
        labelEn: 'Nifedipine + Dexamethasone Protocol',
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
      targetPrimaryMin: 90,
      targetPrimaryMax: 96,
      targetSecondaryMin: 22,
      targetSecondaryMax: 34,
      targetGoalFa:
        'رساندن SpO₂ به ۹۰–۹۶٪ و کاهش فشار شریان ریوی (mPAP) به ۲۲–۳۴ mmHg با نزول/اکسیژن ۷۰–۹۵٪ و نیفدیپین+دگزامتازون ۶۵–۹۰٪',
      targetGoalEn:
        'Restore SpO₂ to 90–96% and lower mPAP to 22–34 mmHg via 70–95% descent/O₂ and 65–90% nifedipine + dexamethasone',
      lowPrimaryNoteFa:
        'هیپوکسمی شدید ارتفاع پابرجاست (SpO₂ < 90%)! نزول و اکسیژن کمکی را به ۷۰–۹۵٪ برسانید.',
      lowPrimaryNoteEn:
        'Persistent altitude hypoxemia (SpO₂ < 90%)! Increase descent/hyperbaric & O₂ support to 70–95%.',
      targetNoteFa:
        'ادم ریوی و مغزی ارتفاع مهار شد! SpO₂ در ۹۰–۹۶٪ و فشار شریان ریوی در ۲۲–۳۴ mmHg بدون افت فشار سیستمیک تثبیت شده است.',
      targetNoteEn:
        'HAPE & HACE stabilized! SpO₂ is 90–96% and mPAP has dropped cleanly into 22–34 mmHg.',
      highPrimaryNoteFa:
        'هیپروکسی بیش‌ازحد؛ اکسیژن کمکی را برای حفظ ۹۰–۹۶٪ تعدیل کنید.',
      highPrimaryNoteEn:
        'Excessive O₂ titration; moderate FiO₂ to maintain 90–96%.',
      lowSecondaryNoteFa:
        'افت بیش‌ازحد فشار ریوی و سیستمیک (<۲۲ mmHg)! دوز نیفدیپین بالای ۹۰٪ خطر افت پرفیوژن مغزی دارد.',
      lowSecondaryNoteEn:
        'Excessive vasodilation (mPAP < 22 mmHg)! Nifedipine > 90% risks systemic hypotension and cerebral hypoperfusion.',
      highSecondaryNoteFa:
        'فشار شریان ریوی هنوز بالاست (mPAP > 34 mmHg)! هر دو محور نزول/اکسیژن و نیفدیپین را تنظیم کنید.',
      highSecondaryNoteEn:
        'Pulmonary hypertension persists (mPAP > 34 mmHg)! Advance both descent/O₂ and nifedipine/dex protocol.',
      extraHazardNoteFa:
        'قید ایمنی ادم ارتفاع فعال شد! نیفدیپین > ۹۰٪ خطر افت فشار سیستمیک در HACE و نزول < ۷۰٪ خطر تداوم هیپوکسی دارد.',
      extraHazardNoteEn:
        'Altitude guardrail! Nifedipine > 90% risks systemic hypotension in HACE; descent/O₂ < 70% sustains pulmonary vasoconstriction.',
    },
    reassessmentPromptFa:
      'پس از نزول ۱۲۰۰ متری، آتاکسی و خلط کف‌آلود برطرف شده و SpO₂ بیمار به ۹۴٪ رسیده است. درباره ادامه صعود مجدد در روز بعد و نقش استازولامید چه توصیه‌ای درست است؟',
    reassessmentPromptEn:
      'After a 1200 m descent, ataxia and frothy sputum resolve and SpO₂ is 94%. What is the safest guidance regarding re-ascent the next day and acetazolamide?',
    reassessmentOptions: [
      {
        id: 'no_re_ascent_until_symptom_free_off_meds_and_acetazolamide_is_for_prophylaxis',
        isCorrect: true,
        labelFa:
          'صعود مجدد تا رفع کامل علائم و قطع داروها (حداقل چند روز استراحت/تطبیق تدریجی) ممنوع است؛ استازولامید ابزار پیشگیری و تسریع تطبیق در صعودهای بعدی است نه جایگزین نزول در HAPE/HACE',
        labelEn:
          'Strictly forbid re-ascent until completely symptom-free off rescue medications; acetazolamide aids gradual prophylaxis/acclimatization on future ascents, never replacing descent in HAPE/HACE',
        rationaleFa:
          'دقیق است! بازگشت زودهنگام به ارتفاع بالا پیش از پایداری کامل عود برق‌آسای HAPE/HACE می‌دهد.',
        rationaleEn:
          'Exact! Premature re-ascent frequently triggers rapid, severe recurrence of HAPE/HACE.',
      },
      {
        id: 'climb_back_to_5000m_tonight_while_taking_furosemide',
        isCorrect: false,
        labelFa:
          'صعود مجدد به ۵۰۰۰ متر همین امشب همراه با مصرف فوروزماید خوراکی',
        labelEn:
          'Re-ascend to 5000 m tonight while taking oral furosemide',
        rationaleFa:
          'صعود شبانه بلافاصله پس از HAPE/HACE به عود مرگبار ادم ریوی و مغزی منجر می‌شود!',
        rationaleEn:
          'Immediate re-ascent triggers fulminant recurrent HAPE/HACE!',
      },
      {
        id: 'stop_all_hydration_and_take_sedative_sleeping_pills_at_altitude',
        isCorrect: false,
        labelFa:
          'محدودیت آب و مصرف قرص خواب‌آور بنزودیازپین در ارتفاع بالا',
        labelEn:
          'Restrict oral fluids and take benzodiazepine sleeping pills at altitude',
        rationaleFa:
          'آرام‌بخش‌های سرکوب‌گر تنفس در ارتفاع هیپوکسی شبانه را تشدید کرده و ادم مغزی را پنهان و بدتر می‌کنند.',
        rationaleEn:
          'Respiratory depressants worsen nocturnal hypoxemia and mask HACE encephalopathy.',
      },
    ],
    pearlFa:
      'قانون طلایی اورژانس ارتفاع: تنگی نفس استراحت (HAPE) یا آتاکسی (HACE) ← نزول فوری + اکسیژن + نیفدیپین (HAPE) + دگزامتازون (HACE) + منع فوروزماید.',
    pearlEn:
      'High-altitude golden rule: resting dyspnea (HAPE) or ataxia (HACE) → immediate descent + O₂ + nifedipine (HAPE) + dexamethasone (HACE) + NO loop diuretics.',
  },

  pit_viper_envenomation_coagulopathy: {
    id: 'pit_viper_envenomation_coagulopathy',
    code: 'ENV-05',
    index: 4,
    category: 'envenomation_toxin',
    primarySystem: 'circulatory',
    targetAnatomyId: 'fibrin_mesh',
    targetScale: 'micro',
    titleFa:
      'گزش شدید افعی، کوآگولوپاتی سم (VICC) و شبه‌کمپارتمان — پادزهر FabAV و منع فاسیوتومی زودرس (Fib 62 · Swell 24%)',
    titleEn:
      'Severe Pit Viper Envenomation, VICC & Compartment Mimic — FabAV Antivenom & Fasciotomy Guard (Fib 62, Swell 24%)',
    subtitleFa:
      'تیتر پادزهر وریدی FabAV + بی‌حرکتی و بالا نگه داشتن هم‌سطح قلب + پایش سریال انعقاد بدون یخ، تورنیکت و برش جراحی زودرس',
    subtitleEn:
      'IV Polyvalent FabAV Antivenom Titration + Neutral Elevation & Serial Coags (NO Ice, NO Tourniquet, NO Early Fasciotomy)',
    patientProfileFa:
      'بیمار ۳۸ ساله · گزش افعی در مچ پا · تورم تنش‌دار پیشرونده ساق + اکیموز + فیبرینوژن ۶۲ · پلاکت ۴۸k',
    patientProfileEn:
      '38yo · Pit Viper Ankle Bite · Rapid Tense Calf Swelling + Ecchymosis · Fibrinogen 62 mg/dL · Plt 48k',
    clinicalSummaryFa:
      'کارگر ۳۸ ساله دو ساعت پس از گزش افعی در مچ پای راست با تورم شدید، دردناک و پیشرونده تا زانو، تاول‌های هموراژیک، اکیموز، افت فیبرینوژن به ۶۲ mg/dL و پلاکت ۴۸k/µL مراجعه کرده است. ظاهر ساق سفت و شبیه سندرم کمپارتمان است.',
    clinicalSummaryEn:
      'A 38-year-old presents 2 hours after a pit viper ankle envenomation with rapid painful swelling advancing to the knee, hemorrhagic bullae, ecchymosis, fibrinogen 62 mg/dL, and platelets 48k/µL. The tense calf mimics acute compartment syndrome.',
    telemetryValues: [
      {
        id: 'fibrinogen',
        labelFa: 'فیبرینوژن سرم (VICC)',
        labelEn: 'Serum Fibrinogen',
        value: '62',
        unit: 'mg/dL',
        reference: '180–340',
        status: 'critical',
      },
      {
        id: 'swelling_ctrl',
        labelFa: 'مهار پیشرفت تورم',
        labelEn: 'Swelling Control',
        value: '24',
        unit: '%',
        reference: '78–96',
        status: 'critical',
      },
      {
        id: 'platelets',
        labelFa: 'پلاکت خون (Plt)',
        labelEn: 'Platelet Count',
        value: '48',
        unit: 'k/µL',
        reference: '150–400',
        status: 'critical',
      },
      {
        id: 'mimic',
        labelFa: 'وضعیت ساق',
        labelEn: 'Compartment Exam',
        value: 'Tense',
        unit: 'Mimic',
        reference: 'Soft/Perfused',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا در گزش افعی با وجود سفتی شدید ساق (شبه‌کمپارتمان)، انجام فاسیوتومی فوری پیش از تزریق پادزهر (FabAV) اغلب خطرناک و غیرضروری است؟',
    interpretationPromptEn:
      'Why is rushing to surgical fasciotomy BEFORE antivenom (FabAV) in pit viper envenomation usually harmful and unnecessary despite a tense calf?',
    interpretationOptions: [
      {
        id: 'subcutaneous_capillary_leak_mimics_compartment_and_vicc_bleeds_catastrophically',
        isCorrect: true,
        labelFa:
          'متالوپروتئینازهای سم باعث نشت مویرگی زیرپوستی (شبه‌کمپارتمان بدون نکروز عمقی واقعی) و کوآگولوپاتی مصرفی (VICC) می‌شوند؛ جراحی پیش از پادزهر خونریزی غیرقابل‌کنترل ایجاد می‌کند، در حالی که FabAV هر دو را معکوس می‌سازد',
        labelEn:
          'Venom metalloproteinases cause superficial subcutaneous edema mimicking compartment syndrome alongside consumptive coagulopathy (VICC); cutting before FabAV triggers catastrophic hemorrhage, whereas antivenom reverses both',
        rationaleFa:
          'دقیق است! پادزهر FabAV اولین و بهترین «دکمپرسیون» در گزش افعی است؛ فاسیوتومی فقط در فشار >۳۰ mmHg مقاوم پس از پادزهر کافی مطرح می‌شود.',
        rationaleEn:
          'Exact! IV FabAV antivenom is the true compartment rescue; reserve fasciotomy solely for confirmed compartment pressure >30 mmHg refractory to adequate antivenom.',
      },
      {
        id: 'apply_tight_arterial_tourniquet_and_incise_fang_marks',
        isCorrect: false,
        labelFa:
          'بستن تورنیکت محکم بالای زانو، گذاشتن یخ و شکافتن و مکیدن جای نیش برای خروج سم',
        labelEn:
          'Apply a tight arterial tourniquet, pack in ice, and incise/suction the fang marks',
        rationaleFa:
          'تورنیکت، یخ و شکافتن زخم سم را موضعی متمرکز کرده و نکروز بافتی و خونریزی شدید می‌سازند!',
        rationaleEn:
          'Tourniquets, ice, and incision/suction worsen local myonecrosis, ischemia, and coagulopathic bleeding!',
      },
      {
        id: 'immediate_four_compartment_fasciotomy_before_antivenom_with_nsaid_pain_control',
        isCorrect: false,
        labelFa:
          'فاسیوتومی فوری ۴ کمپارتمان پیش از پادزهر همراه با کتورولاک وریدی برای درد',
        labelEn:
          'Immediate 4-compartment fasciotomy prior to antivenom plus IV ketorolac for pain',
        rationaleFa:
          'در فیبرینوژن ۶۲ و پلاکت ۴۸k، جراحی و NSAIDs منجر به خونریزی فاجعه‌بار اتاق عمل و ازدست‌رفتن اندام می‌شوند!',
        rationaleEn:
          'Operating at fibrinogen 62 / platelets 48k with NSAIDs causes massive surgical hemorrhage and morbidity!',
      },
    ],
    strategyPromptFa:
      'کدام بسته درمانی اورژانسی برای گزش شدید افعی با VICC و تورم پیشرونده استاندارد طلایی است؟',
    strategyPromptEn:
      'Select the gold-standard emergency bundle for severe pit viper envenomation with VICC and progressive swelling:',
    strategyOptions: [
      {
        id: 'iv_fabav_antivenom_loading_neutral_elevation_opioid_analgesia_and_serial_coags',
        isCorrect: true,
        labelFa:
          'تزریق وریدی دوز بارگیری پادزهر چندظرفیتی (FabAV) تا کنترل تورم و انعقاد + بالا نگه داشتن ملایم اندام هم‌سطح/کمی بالاتر از قلب + خط‌کشی لبه تورم + ضددرد مخدری ایمن (بدون NSAID)',
        labelEn:
          'IV polyvalent FabAV antivenom loading (repeat until local progression & coags stabilize) + gentle limb elevation + serial leading-edge marking + opioid analgesia (avoid NSAIDs)',
        rationaleFa:
          'انتخاب طلایی! پادزهر سم در گردش و بافت را خنثی کرده و فیبرینوژن و پلاکت را بدون نیاز به جراحی به محدوده ایمن برمی‌گرداند.',
        rationaleEn:
          'Gold standard! Antivenom neutralizes circulating venom, halting tissue necrosis and restoring fibrinogen/platelets.',
      },
      {
        id: 'prophylactic_heparin_and_ffp_cryo_without_antivenom',
        isCorrect: false,
        labelFa:
          'شروع هپارین وریدی و تزریق FFP بدون پادزهر برای اصلاح VICC',
        labelEn:
          'Give IV heparin and FFP alone without antivenom to treat VICC',
        rationaleFa:
          'سم افعی مستقیماً فیبرینوژن را مصرف می‌کند (نه DIC کلاسیک پاسخ‌گو به هپارین) و هپارین خونریزی را مرگبار می‌سازد!',
        rationaleEn:
          'VICC is direct venom-mediated consumption unresponsive to heparin—heparin triggers fatal bleeding!',
      },
      {
        id: 'oral_antihistamine_only_and_observe_without_antivenom',
        isCorrect: false,
        labelFa:
          'فقط آنتی‌هیستامین خوراکی و انتظار ۲۴ ساعته پیش از تصمیم برای پادزهر',
        labelEn:
          'Oral antihistamine alone and 24h observation before considering antivenom',
        rationaleFa:
          'تورم پیشرونده، اکیموز و VICC اندیکاسیون فوری پادزهر در ساعات اول هستند.',
        rationaleEn:
          'Progressive swelling and VICC require immediate FabAV antivenom without delay.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان دوز پادزهر وریدی FabAV (فیبرینوژن ۱۸۰–۳۴۰ mg/dL) و بالا نگه داشتن ملایم + پایش اندام (مهار تورم ۷۸–۹۶٪)',
      modeLabelEn:
        'Dual Titration: IV Polyvalent FabAV Dose (Fibrinogen 180–340 mg/dL) & Elevation / Coag Surveillance (Swelling Control 78–96%)',
      primaryMetricLabelFa: 'فیبرینوژن ۱۲h',
      primaryMetricLabelEn: '12h Fibrinogen',
      primaryMetricShort: 'Fib',
      primaryMetricUnit: 'mg/dL',
      primaryMetricDecimals: 0,
      primaryAxisMin: 40,
      primaryAxisMax: 380,
      primaryAxisMid: 210,
      baselinePrimaryMetric: 62,
      secondaryMetricLabelFa: 'مهار تورم ۱۲h',
      secondaryMetricLabelEn: '12h Swelling Control',
      secondaryMetricShort: 'Swell',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 15,
      secondaryAxisMax: 100,
      secondaryAxisMid: 58,
      baselineSecondaryMetric: 24,
      clinicalIndexLabelFa: 'خنثی‌سازی سم VICC',
      clinicalIndexLabelEn: 'Venom Neutralized',
      primaryControl: {
        labelFa: 'دوز پادزهر وریدی FabAV (ویال تجمعی کنترل)',
        labelEn: 'IV Polyvalent FabAV Antivenom Dose',
        unit: 'vials',
        min: 0,
        max: 18,
        step: 1,
        initial: 0,
        targetMin: 6,
        targetMax: 12,
        optimal: 9,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'بالا آوردن ملایم و پایش سریال عروق/انعقاد',
        labelEn: 'Elevation & Serial Vascular/Coag Guard',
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
      targetPrimaryMin: 180,
      targetPrimaryMax: 340,
      targetSecondaryMin: 78,
      targetSecondaryMax: 96,
      targetGoalFa:
        'بازگرداندن فیبرینوژن به ۱۸۰–۳۴۰ mg/dL و مهار تورم در ۷۸–۹۶٪ با ۶–۱۲ ویال FabAV و حمایت/بالا نگه داشتن ۷۰–۹۵٪',
      targetGoalEn:
        'Restore fibrinogen to 180–340 mg/dL and achieve 78–96% swelling control via 6–12 FabAV vials and 70–95% elevation/coag guard',
      lowPrimaryNoteFa:
        'کوآگولوپاتی مصرفی سم ادامه دارد (Fib < 180 mg/dL)! دوز پادزهر FabAV را به ۶–۱۲ ویال برسانید.',
      lowPrimaryNoteEn:
        'Ongoing VICC coagulopathy (Fib < 180 mg/dL)! Titrate FabAV antivenom to 6–12 vials.',
      targetNoteFa:
        'سم افعی خنثی شد! فیبرینوژن به ۱۸۰–۳۴۰ mg/dL برگشته و پیشرفت تورم بدون نیاز به فاسیوتومی متوقف شده است.',
      targetNoteEn:
        'Venom neutralized! Fibrinogen recovered to 180–340 mg/dL and swelling halted without surgical fasciotomy.',
      highPrimaryNoteFa:
        'دوز افراطی پادزهر (>۱۲ ویال بدون تداوم پیشروی) ریسک واکنش سرم‌سیکنس را بالا می‌برد.',
      highPrimaryNoteEn:
        'Excessive FabAV dosing (>12 vials) increases delayed serum-sickness risk.',
      lowSecondaryNoteFa:
        'تورم پیشرونده و شبه‌کمپارتمان فعال (Swell Control < 78%)! بالا نگه داشتن اندام و پایش سریال (۷۰–۹۵٪) را کامل کنید.',
      lowSecondaryNoteEn:
        'Advancing limb swelling (Control < 78%)! Maintain 70–95% limb elevation & serial leading-edge monitoring.',
      highSecondaryNoteFa:
        'تنظیم بیش‌ازحد فشار/بالا آوردن (>۹۶٪).',
      highSecondaryNoteEn:
        'Over-titrated mechanical support.',
      extraHazardNoteFa:
        'قید ایمنی سم و انعقاد فعال شد! FabAV > ۱۲ ویال خطر واکنش ایمنی و حمایت < ۷۰٪ خطر پیشرفت تورم دارد.',
      extraHazardNoteEn:
        'Antivenom guardrail! Keep FabAV 6–12 vials and limb elevation/surveillance 70–95%.',
    },
    reassessmentPromptFa:
      '۶ ساعت پس از کنترل اولیه با FabAV، فیبرینوژن نرمال شده اما لبه تورم ۳ سانتی‌متر بالاتر رفته و پلاکت مجدداً افت خفیف دارد. اقدام صحیح چیست؟',
    reassessmentPromptEn:
      '6 hours after initial FabAV control, fibrinogen normalized but the swelling margin advances 3 cm proximally with mild recurrent thrombocytopenia. What is the right step?',
    reassessmentOptions: [
      {
        id: 'administer_maintenance_or_repeat_fabav_avoid_routine_platelets_unless_bleeding',
        isCorrect: true,
        labelFa:
          'تکرار/ادامه دوز نگهدارنده FabAV برای خنثی‌سازی سم آزادشده از دپوی بافتی (و پرهیز از تزریق روتین پلاکت یا FFP مگر در خونریزی فعال، چون سم آزاد آن‌ها را مصرف می‌کند)',
        labelEn:
          'Give repeat/maintenance FabAV doses for ongoing venom depot absorption—avoid routine platelet/FFP transfusion unless active severe bleeding (circulating venom rapidly consumes transfused products)',
        rationaleFa:
          'دقیق است! سم از بافت زیرپوستی به تدریج وارد خون می‌شود؛ ادامه دوز نگهدارنده FabAV (۲ ویال هر ۶ ساعت ×۳) عود تورم و VICC را مهار می‌کند.',
        rationaleEn:
          'Exact! Delayed depot absorption causes recurrent VICC/swelling—treat with maintenance FabAV rather than futile blood-product infusions.',
      },
      {
        id: 'perform_emergency_fasciotomy_and_infuse_10_units_platelets_without_fabav',
        isCorrect: false,
        labelFa:
          'انجام فوری فاسیوتومی و تزریق ۱۰ واحد پلاکت بدون پادزهر اضافه',
        labelEn:
          'Perform emergent fasciotomy and transfuse 10 units of platelets without extra FabAV',
        rationaleFa:
          'بدون خنثی‌سازی سم اضافی با FabAV، پلاکت‌های تزریقی بلافاصله مصرف شده و برش جراحی خونریزی شدید می‌کند.',
        rationaleEn:
          'Transfused platelets are consumed rapidly by unneutralized venom and surgical incision risks bleeding.',
      },
      {
        id: 'apply_ice_pack_directly_and_aspirin',
        isCorrect: false,
        labelFa:
          'گذاشتن کیسه یخ مستقیم روی مچ پا و شروع آسپرین',
        labelEn:
          'Apply direct ice packs to the ankle and start aspirin',
        rationaleFa:
          'سرمای موضعی ایسکمی پوستی ناشی از سم را بدتر و آسپرین اختلال پلاکتی را شدیدتر می‌کند.',
        rationaleEn:
          'Ice worsens local venom-induced necrosis and aspirin compounds platelet dysfunction.',
      },
    ],
    pearlFa:
      'قانون طلایی گزش افعی: تورم پیشرونده یا VICC ← تزریق فوری FabAV + دوز نگهدارنده + بالا نگه داشتن ملایم + منع یخ، تورنیکت، NSAID و فاسیوتومی زودرس.',
    pearlEn:
      'Pit viper golden rule: advancing swelling or VICC → immediate + maintenance FabAV + gentle elevation + NO ice, tourniquet, NSAIDs, or premature fasciotomy.',
  },
};

export const ENVIRONMENTAL_EMERGENCIES_CASE_LIST: readonly EnvironmentalEmergenciesCaseSpec[] =
  ENVIRONMENTAL_EMERGENCIES_CASE_IDS.map(
    (id) => ENVIRONMENTAL_EMERGENCIES_CASES[id],
  );

export function getEnvironmentalEmergenciesCaseSpec(
  caseId: EnvironmentalEmergenciesCaseId,
): EnvironmentalEmergenciesCaseSpec {
  return ENVIRONMENTAL_EMERGENCIES_CASES[caseId];
}

export function createInitialClinicalEnvironmentalEmergenciesState(): ClinicalEnvironmentalEmergenciesState {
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
  ctrl: EnvironmentalEmergenciesControlSpec,
  rawValue: number,
): number {
  const safe = Number.isFinite(rawValue) ? rawValue : ctrl.initial;
  const clamped = Math.max(ctrl.min, Math.min(ctrl.max, safe));
  const stepped =
    ctrl.min + Math.round((clamped - ctrl.min) / ctrl.step) * ctrl.step;
  return roundTo(Math.max(ctrl.min, Math.min(ctrl.max, stepped)), ctrl.decimals);
}

export function simulateEnvironmentalEmergenciesTelemetry(
  spec: EnvironmentalEmergenciesCaseSpec,
  rawPrimary: number,
  rawSecondary: number,
): EnvironmentalEmergenciesTelemetrySimulation {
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

  if (spec.id === 'severe_hypothermia_rewarming') {
    // Primary: Core Rewarming Rate (0..5.0 °C/h, opt 2.4)
    // Secondary: Warmed Fluid & MAP Support (0..100 %, opt 80)
    const tempGain =
      primaryControlValue <= 2.4
        ? (primaryControlValue / 2.4) * 8.6
        : 8.6 + (primaryControlValue - 2.4) * 1.1;
    const afterdropDrop =
      primaryControlValue > 1.0 && secondaryControlValue < 55
        ? (55 - secondaryControlValue) * 0.03
        : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(24.0, Math.min(39.0, 27.4 + tempGain - afterdropDrop)),
      1,
    );
    // At opt (2.4, 80): 27.4 + 8.6 - 0 = 36.0 °C (target 35.0–36.8)

    const warmResusc =
      secondaryControlValue <= 80
        ? (secondaryControlValue / 80) * 20
        : 20 + (secondaryControlValue - 80) * 0.6;
    const afterdropShock =
      primaryControlValue > 1.0 && secondaryControlValue < 55
        ? (primaryControlValue * (55 - secondaryControlValue)) * 0.08
        : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(40, Math.min(100, 54 + warmResusc - afterdropShock)),
      0,
    );
    // At opt (2.4, 80): 54 + 20 - 0 = 74 mmHg (target 65–82)

    const afterdropActive =
      primaryControlValue > 1.0 && secondaryControlValue < 55;

    clinicalIndexText = afterdropActive
      ? 'AFTERDROP SHOCK!'
      : predictedPrimaryMetric < 35.0
        ? 'SEVERE HYPOTHERMIA!'
        : predictedPrimaryMetric > 36.8
          ? 'OVER-REWARMING!'
          : predictedSecondaryMetric < 65
            ? 'REWARMING HYPOTENSION!'
            : predictedSecondaryMetric > 82
              ? 'VOLUME OVERLOAD!'
              : 'Core Rewarmed Safely';

    extraHazard =
      primaryControlValue < 1.6 ||
      primaryControlValue > 3.2 ||
      secondaryControlValue < 65 ||
      secondaryControlValue > 90 ||
      afterdropActive;
  } else if (spec.id === 'exertional_heat_stroke') {
    // Primary: Cold-Water Immersion Cooling Intensity (0..100 %, opt 70)
    // Secondary: Isotonic Crystalloid Renal Flush (0..400 mL/h, opt 250)
    const coolDrop =
      primaryControlValue <= 70
        ? (primaryControlValue / 70) * 3.5
        : 3.5 + (primaryControlValue - 70) * 0.12;

    predictedPrimaryMetric = roundTo(
      Math.max(34.0, Math.min(43.0, 41.8 - coolDrop)),
      1,
    );
    // At opt (70, 250): 41.8 - 3.5 = 38.3 °C (target 37.8–38.8)

    const fluidGain =
      secondaryControlValue <= 250
        ? (secondaryControlValue / 250) * 1.4
        : 1.4 + (secondaryControlValue - 250) * 0.007;
    const thermalRelief = primaryControlValue >= 55 ? 0.1 : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(0.0, Math.min(3.2, 0.4 + fluidGain + thermalRelief)),
      1,
    );
    // At opt (70, 250): 0.4 + 1.4 + 0.1 = 1.9 mL/kg/h (target 1.2–2.4)

    clinicalIndexText =
      primaryControlValue > 80 || predictedPrimaryMetric < 37.8
        ? 'HYPOTHERMIC OVERSHOOT!'
        : predictedPrimaryMetric > 38.8
          ? 'NEURO-THERMAL INJURY!'
          : predictedSecondaryMetric < 1.2
            ? 'MYOGLOBIN OLIGURIA!'
            : secondaryControlValue > 325 || predictedSecondaryMetric > 2.4
              ? 'FLUID OVERLOAD!'
              : 'Cooled & Perfused';

    extraHazard =
      primaryControlValue < 55 ||
      primaryControlValue > 80 ||
      secondaryControlValue < 200 ||
      secondaryControlValue > 325;
  } else if (spec.id === 'submersion_drowning_ards') {
    // Primary: PEEP Titration (4..20 cmH2O, opt 12)
    // Secondary: Lung-Protective Recruitment (0..100 %, opt 80)
    const peepGain =
      primaryControlValue <= 12
        ? ((primaryControlValue - 4) / 8) * 110
        : 110 - (primaryControlValue - 12) * 14;
    const lungGain = (Math.min(90, secondaryControlValue) / 80) * 55;

    predictedPrimaryMetric = roundTo(
      Math.max(80, Math.min(400, 118 + peepGain + lungGain)),
      0,
    );
    // At opt (12, 80): 118 + 110 + 55 = 283 mmHg (target 230–340)

    const protectiveDrop = (Math.min(90, secondaryControlValue) / 80) * 9;
    const overdistensionRise = Math.max(0, primaryControlValue - 12) * 1.3;

    predictedSecondaryMetric = roundTo(
      Math.max(14, Math.min(42, 33 - protectiveDrop + overdistensionRise)),
      0,
    );
    // At opt (12, 80): 33 - 9 + 0 = 24 cmH2O (target 20–27)

    clinicalIndexText =
      primaryControlValue > 14 || predictedSecondaryMetric > 27
        ? 'BAROTRAUMA RISK!'
        : predictedPrimaryMetric < 230
          ? 'ALVEOLAR SHUNT!'
          : secondaryControlValue > 90
            ? 'HYPEROXIA RISK!'
            : 'Alveoli Recruited';

    extraHazard =
      primaryControlValue < 10 ||
      primaryControlValue > 14 ||
      secondaryControlValue < 70 ||
      secondaryControlValue > 90;
  } else if (spec.id === 'high_altitude_hape_hace') {
    // Primary: Descent / Hyperbaric & Supplemental O2 (0..100 %, opt 85)
    // Secondary: Nifedipine + Dexamethasone Protocol (0..100 %, opt 80)
    const o2Gain = (Math.min(95, primaryControlValue) / 85) * 19;
    const medGain = (Math.min(90, secondaryControlValue) / 80) * 6;

    predictedPrimaryMetric = roundTo(
      Math.max(55, Math.min(100, 68 + o2Gain + medGain)),
      0,
    );
    // At opt (85, 80): 68 + 19 + 6 = 93 % (target 90–96)

    const o2PapDrop = (Math.min(95, primaryControlValue) / 85) * 14;
    const medPapDrop = (Math.min(90, secondaryControlValue) / 80) * 10;

    predictedSecondaryMetric = roundTo(
      Math.max(16, Math.min(58, 52 - o2PapDrop - medPapDrop)),
      0,
    );
    // At opt (85, 80): 52 - 14 - 10 = 28 mmHg (target 22–34)

    clinicalIndexText =
      secondaryControlValue > 90
        ? 'HYPOTENSION / HACE RISK!'
        : predictedPrimaryMetric < 90
          ? 'ALTITUDE HYPOXIA!'
          : predictedSecondaryMetric > 34
            ? 'HAPE PULM HYPERTENSION!'
            : 'HAPE & HACE Resolved';

    extraHazard =
      primaryControlValue < 70 ||
      primaryControlValue > 95 ||
      secondaryControlValue < 65 ||
      secondaryControlValue > 90;
  } else {
    // pit_viper_envenomation_coagulopathy
    // Primary: IV Polyvalent FabAV Antivenom Dose (0..18 vials, opt 9)
    // Secondary: Elevation & Serial Vascular/Coag Guard (0..100 %, opt 85)
    const fibGain =
      primaryControlValue <= 9
        ? (primaryControlValue / 9) * 175
        : 175 + (primaryControlValue - 9) * 14;
    const supportGain = (Math.min(95, secondaryControlValue) / 85) * 18;

    predictedPrimaryMetric = roundTo(
      Math.max(40, Math.min(380, 62 + fibGain + supportGain)),
      0,
    );
    // At opt (9, 85): 62 + 175 + 18 = 255 mg/dL (target 180–340)

    const antivenomSwell = (Math.min(12, primaryControlValue) / 9) * 44;
    const elevSwell = (Math.min(95, secondaryControlValue) / 85) * 20;

    predictedSecondaryMetric = roundTo(
      Math.max(15, Math.min(100, 24 + antivenomSwell + elevSwell)),
      0,
    );
    // At opt (9, 85): 24 + 44 + 20 = 88 % (target 78–96)

    clinicalIndexText =
      primaryControlValue > 12
        ? 'SERUM SICKNESS RISK!'
        : predictedPrimaryMetric < 180
          ? 'ACTIVE VICC BLEED!'
          : predictedSecondaryMetric < 78
            ? 'ADVANCING SWELLING!'
            : 'VICC & Limb Safe';

    extraHazard =
      primaryControlValue < 6 ||
      primaryControlValue > 12 ||
      secondaryControlValue < 70 ||
      secondaryControlValue > 95;
  }

  let primaryZone: EnvPrimaryZone = 'target';
  if (predictedPrimaryMetric < spec.titration.targetPrimaryMin) {
    primaryZone = 'low_hazard';
  } else if (predictedPrimaryMetric > spec.titration.targetPrimaryMax) {
    primaryZone = 'high_hazard';
  }

  let secondaryZone: EnvSecondaryZone = 'target';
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

export function openEnvironmentalEmergenciesCase(
  state: ClinicalEnvironmentalEmergenciesState,
  caseId: EnvironmentalEmergenciesCaseId,
): ClinicalEnvironmentalEmergenciesState {
  const spec = getEnvironmentalEmergenciesCaseSpec(caseId);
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

export function submitEnvironmentalEmergenciesInterpretation(
  state: ClinicalEnvironmentalEmergenciesState,
  optionId: string,
): ClinicalEnvironmentalEmergenciesState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getEnvironmentalEmergenciesCaseSpec(run.caseId);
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

export function submitEnvironmentalEmergenciesStrategy(
  state: ClinicalEnvironmentalEmergenciesState,
  optionId: string,
): ClinicalEnvironmentalEmergenciesState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getEnvironmentalEmergenciesCaseSpec(run.caseId);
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

export function setEnvironmentalEmergenciesPrimary(
  state: ClinicalEnvironmentalEmergenciesState,
  rawValue: number,
): ClinicalEnvironmentalEmergenciesState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getEnvironmentalEmergenciesCaseSpec(run.caseId);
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

export function setEnvironmentalEmergenciesSecondary(
  state: ClinicalEnvironmentalEmergenciesState,
  rawValue: number,
): ClinicalEnvironmentalEmergenciesState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getEnvironmentalEmergenciesCaseSpec(run.caseId);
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

export function selectEnvironmentalEmergenciesReassessment(
  state: ClinicalEnvironmentalEmergenciesState,
  optionId: string,
): ClinicalEnvironmentalEmergenciesState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getEnvironmentalEmergenciesCaseSpec(run.caseId);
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

export function submitEnvironmentalEmergenciesStabilization(
  state: ClinicalEnvironmentalEmergenciesState,
): ClinicalEnvironmentalEmergenciesState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }

  const spec = getEnvironmentalEmergenciesCaseSpec(run.caseId);
  const sim = simulateEnvironmentalEmergenciesTelemetry(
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
          'هر دو کانال محیطی و حیاتی در محدوده ایمن تثبیت شدند! پیش از ثبت نهایی، اقدام پیگیری بالینی را انتخاب کنید.',
        feedbackEn:
          'Both environmental telemetry channels are inside the safe window! Select the bedside follow-up action before confirming.',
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

  const result: EnvironmentalEmergenciesCaseResult = {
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
  const mergedBest: EnvironmentalEmergenciesCaseResult =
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

export function tickEnvironmentalEmergenciesCase(
  state: ClinicalEnvironmentalEmergenciesState,
  deltaSeconds: number,
): ClinicalEnvironmentalEmergenciesState {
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

export function returnToEnvironmentalEmergenciesHub(
  state: ClinicalEnvironmentalEmergenciesState,
): ClinicalEnvironmentalEmergenciesState {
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

export function openEnvironmentalEmergenciesCompleteView(
  state: ClinicalEnvironmentalEmergenciesState,
): ClinicalEnvironmentalEmergenciesState {
  const summary = computeClinicalEnvironmentalEmergenciesSummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalEnvironmentalEmergenciesSummary(
  state: ClinicalEnvironmentalEmergenciesState,
): ClinicalEnvironmentalEmergenciesSummary {
  const totalCases = ENVIRONMENTAL_EMERGENCIES_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let stabPrecSum = 0;

  for (const id of ENVIRONMENTAL_EMERGENCIES_CASE_IDS) {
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

  let rank: EnvironmentalEmergenciesRank = 'wilderness_intern';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'chief_environmental_icu';
  } else if (isComplete && totalStars >= 11) {
    rank = 'resuscitation_specialist';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'environmental_fellow';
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
