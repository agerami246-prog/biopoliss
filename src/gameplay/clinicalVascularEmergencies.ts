import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const VASCULAR_EMERGENCIES_CASE_IDS = [
  'acute_aortic_dissection',
  'acute_mesenteric_ischemia',
  'acute_limb_ischemia_rutherford',
  'ruptured_abdominal_aortic_aneurysm',
  'phlegmasia_cerulea_dolens',
] as const;

export type VascularEmergenciesCaseId =
  (typeof VASCULAR_EMERGENCIES_CASE_IDS)[number];

export type VascularEmergenciesCategory =
  | 'aortic_catastrophe'
  | 'arterial_ischemia'
  | 'venous_thrombosis';

export type VascularEmergenciesFilterCategory =
  | 'all'
  | VascularEmergenciesCategory;

export type VascularEmergenciesView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type VascularEmergenciesStep =
  | 'interpretation'
  | 'strategy'
  | 'stabilization';

export type VasPrimaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type VasSecondaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type VascularEmergenciesRank =
  | 'vascular_intern'
  | 'vascular_fellow'
  | 'aortic_intensivist'
  | 'chief_vascular_surgery';

export interface VascularEmergenciesTelemetryMetric {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface VascularEmergenciesOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface VascularEmergenciesControlSpec {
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

export interface VascularEmergenciesTitrationSpec {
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
  primaryControl: VascularEmergenciesControlSpec;
  secondaryControl: VascularEmergenciesControlSpec;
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

export interface VascularEmergenciesCaseSpec {
  id: VascularEmergenciesCaseId;
  code: string;
  index: number;
  category: VascularEmergenciesCategory;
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
  telemetryValues: readonly VascularEmergenciesTelemetryMetric[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly VascularEmergenciesOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly VascularEmergenciesOptionSpec[];
  titration: VascularEmergenciesTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly VascularEmergenciesOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActiveVascularEmergenciesRun {
  caseId: VascularEmergenciesCaseId;
  step: VascularEmergenciesStep;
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

export interface VascularEmergenciesCaseResult {
  caseId: VascularEmergenciesCaseId;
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

export interface ClinicalVascularEmergenciesState {
  view: VascularEmergenciesView;
  activeCaseId: VascularEmergenciesCaseId | null;
  activeRun: ActiveVascularEmergenciesRun | null;
  lastResult: VascularEmergenciesCaseResult | null;
  caseResults: Partial<
    Record<VascularEmergenciesCaseId, VascularEmergenciesCaseResult>
  >;
}

export interface ClinicalVascularEmergenciesSummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageStabilizationPrecision: number;
  rank: VascularEmergenciesRank;
}

export interface VascularEmergenciesTelemetrySimulation {
  primaryControlValue: number;
  secondaryControlValue: number;
  predictedPrimaryMetric: number;
  predictedSecondaryMetric: number;
  clinicalIndexText: string;
  primaryZone: VasPrimaryZone;
  secondaryZone: VasSecondaryZone;
  extraHazard: boolean;
  patientUnstable: boolean;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  primaryPoints: readonly { h: number; value: number }[];
  secondaryPoints: readonly { h: number; value: number }[];
}

export const VASCULAR_EMERGENCIES_CASES: Record<
  VascularEmergenciesCaseId,
  VascularEmergenciesCaseSpec
> = {
  acute_aortic_dissection: {
    id: 'acute_aortic_dissection',
    code: 'VAS-01',
    index: 0,
    category: 'aortic_catastrophe',
    primarySystem: 'circulatory',
    targetAnatomyId: 'aortic_arch',
    targetScale: 'meso',
    titleFa:
      'دایسکشن حاد آئورت سینه‌ای نوع A و کنترل آنتی‌ایمپالس (HR 116 · SBP 214)',
    titleEn:
      'Acute Stanford Type A Thoracic Aortic Dissection & Anti-Impulse Control (HR 116, SBP 214)',
    subtitleFa:
      'بتابلاکر وریدی (اسمولول) پیش از وازودیلاتور برای مهار dP/dt + نیکاردیپین + جراحی اورژانس آئورت',
    subtitleEn:
      'IV Beta-Blocker (Esmolol) BEFORE Vasodilator to Blunt dP/dt + Nicardipine + Emergent Surgical Repair',
    patientProfileFa:
      'بیمار ۶۳ ساله · درد پاره‌کننده ناگهانی بین دو کتف · اختلاف نبض رادیال · HR 116 · SBP 214 mmHg',
    patientProfileEn:
      '63yo · Sudden Tearing Interscapular Pain · Radial Pulse Deficit · HR 116 bpm · SBP 214 mmHg',
    clinicalSummaryFa:
      'بیمار ۶۳ ساله با سابقه فشار خون کنترل‌نشده و درد ناگهانی، شدید و پاره‌کننده قفسه سینه با انتشار به بین دو کتف مراجعه کرده است. اختلاف ۲۰ mmHg فشار بین دو بازو، مدیاستن پهن در گرافی و فلپ اینتیمای آئورت صعودی (استنفورد نوع A) در CTA دیده می‌شود. ضربان قلب ۱۱۶ bpm و فشار سیستولیک ۲۱۴ mmHg است.',
    clinicalSummaryEn:
      'A 63-year-old with untreated hypertension presents with abrupt tearing chest pain radiating to the interscapular back, a 20 mmHg inter-arm systolic differential, and CTA confirming Stanford Type A ascending aortic dissection. Heart rate is 116 bpm and systolic blood pressure is 214 mmHg.',
    telemetryValues: [
      {
        id: 'hr',
        labelFa: 'ضربان قلب (HR)',
        labelEn: 'Heart Rate',
        value: '116',
        unit: 'bpm',
        reference: '52–62',
        status: 'critical',
      },
      {
        id: 'sbp',
        labelFa: 'فشار سیستولیک (SBP)',
        labelEn: 'Systolic BP',
        value: '214',
        unit: 'mmHg',
        reference: '100–118',
        status: 'critical',
      },
      {
        id: 'dpdt',
        labelFa: 'تنش برشی آئورت (dP/dt)',
        labelEn: 'Aortic Shear (dP/dt)',
        value: 'High',
        unit: 'Impulse',
        reference: 'Blunted',
        status: 'critical',
      },
      {
        id: 'lactate',
        labelFa: 'لاکتات سرم',
        labelEn: 'Serum Lactate',
        value: '2.4',
        unit: 'mmol/L',
        reference: '0.6–2.0',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا در دایسکشن حاد آئورت باید بتابلاکر وریدی (اسمولول/لابتالول) حتماً پیش از وازودیلاتور (نیکاردیپین/نیتروپروساید) شروع شود؟',
    interpretationPromptEn:
      'Why must an IV beta-blocker (esmolol/labetalol) ALWAYS precede a vasodilator (nicardipine/nitroprusside) in acute aortic dissection?',
    interpretationOptions: [
      {
        id: 'prevent_reflex_tachycardia_dpdt_shear_propagation',
        isCorrect: true,
        labelFa:
          'تجویز وازودیلاتور به تنهایی باعث تاکی‌کاردی رفلکسی، افزایش سرعت بالا رفتن فشار (dP/dt) و گسترش پارگی اینتیمای آئورت می‌شود؛ بتابلاکر نخست ضربان را به ≤۶۰ و dP/dt را مهار می‌کند',
        labelEn:
          'Starting a vasodilator alone triggers reflex sympathetic tachycardia, surging aortic wall shear (dP/dt) and propagating the dissection flap; beta-blockade first blunts HR ≤ 60 bpm and dP/dt',
        rationaleFa:
          'دقیق است! قانون ضد-تنش برشی (Anti-impulse): ابتدا ضربان قلب ≤۶۰ با اسمولول، سپس پایین آوردن فشار سیستولیک به ۱۰۰–۱۱۸ با نیکاردیپین.',
        rationaleEn:
          'Exact! Anti-impulse law: blunt HR ≤ 60 bpm with esmolol FIRST, then titrate nicardipine to SBP 100–118 mmHg.',
      },
      {
        id: 'vasodilator_first_lowers_hr_automatically',
        isCorrect: false,
        labelFa:
          'نیتروپروساید یا نیکاردیپین به صورت مستقیم ضربان قلب را به زیر ۵۰ می‌رساند و نیازی به بتابلاکر نیست',
        labelEn:
          'Nicardipine or nitroprusside directly lowers heart rate below 50 bpm so beta-blockade is unnecessary',
        rationaleFa:
          'برعکس! کاهش ناگهانی پس‌بار بدون بتابلاکر رفلکس بارورسپتوری و تاکی‌کاردی شدید می‌سازد و پارگی آئورت را گسترش می‌دهد.',
        rationaleEn:
          'Opposite! Pure afterload reduction without beta-blockade induces baroreceptor reflex tachycardia that tears the dissection further.',
      },
      {
        id: 'immediate_iv_heparin_and_alteplase_for_pulse_deficit',
        isCorrect: false,
        labelFa:
          'به دلیل اختلاف نبض رادیال باید فوراً هپارین و ترومبولیتیک (آلتپلاز) برای حل کردن لخته تزریق شود',
        labelEn:
          'Because of the radial pulse deficit, give immediate IV heparin and alteplase thrombolysis',
        rationaleFa:
          'ضد انعقاد و ترومبولیتیک در دایسکشن آئورت فاجعه‌بار و کشنده است (باعث هموپریکاردیوم و پارگی کامل آئورت می‌شود)!',
        rationaleEn:
          'Anticoagulation or thrombolysis in aortic dissection is catastrophic and precipitates fatal hemopericardium and aortic rupture!',
      },
    ],
    strategyPromptFa:
      'پس از تشخیص قطعی دایسکشن نوع A (درگیری آئورت صعودی) در CTA، رویکرد قطعی و اورژانسی کدام است؟',
    strategyPromptEn:
      'CTA confirms Stanford Type A (ascending aorta) dissection. Select the definitive emergency management strategy:',
    strategyOptions: [
      {
        id: 'esmolol_then_nicardipine_opioid_analgesia_and_emergent_surgery',
        isCorrect: true,
        labelFa:
          'تزریق مخدر وریدی (فنتانیل) برای کاهش تحریک سمپاتیک + اسمولول وریدی سپس نیکاردیپین + جراحی اورژانسی قلب برای تعویض آئورت صعودی (منع مطلق پریکاردیوسنتز روتین مگر در کلاپس شدید)',
        labelEn:
          'IV opioid analgesia (blunt sympathetic surge) + IV esmolol BEFORE nicardipine + emergent cardiothoracic surgical repair of the ascending aorta',
        rationaleFa:
          'انتخاب طلایی! نوع A اورژانس قطعی جراحی قلب است (مرگ‌ومیر بدون جراحی حدود ۱–۲٪ در هر ساعت افزایش می‌یابد).',
        rationaleEn:
          'Gold standard! Type A dissection requires emergent open surgical repair (mortality rises ~1–2% per hour if delayed) alongside tight anti-impulse therapy.',
      },
      {
        id: 'conservative_oral_meds_and_outpatient_evar_in_two_weeks',
        isCorrect: false,
        labelFa:
          'درمان دارویی خوراکی و ترخیص برای جراحی الکتیو دو هفته دیگر',
        labelEn:
          'Conservative oral antihypertensives and discharge for elective repair in two weeks',
        rationaleFa:
          'دایسکشن نوع A در ۴۸ ساعت اول بدون جراحی اورژانس مرگ‌ومیر بالای ۵۰٪ به علت تامپوناد، نارسایی آئورت یا پارگی دارد!',
        rationaleEn:
          'Unrepaired Type A dissection carries >50% 48-hour mortality from tamponade, acute AR, or free rupture!',
      },
      {
        id: 'aggressive_fluid_bolus_and_dobutamine_for_pulse_deficit',
        isCorrect: false,
        labelFa:
          'تزریق ۲ لیتر سرم سریع و دوبوتامین برای باز کردن نبض رادیال',
        labelEn:
          'Infuse 2 L rapid crystalloid bolus plus dobutamine to augment radial pulse pressure',
        rationaleFa:
          'اینوتروپ مثبت (دوبوتامین) و حجم اضافه dP/dt و فشار جداره آئورت را به شدت بالا برده و باعث پارگی فوری می‌شود!',
        rationaleEn:
          'Positive inotropes (dobutamine) and volume loading spike dP/dt and wall stress, precipitating aortic rupture!',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان بتابلاکر وریدی اسمولول (HR 52–62 bpm پیش از وازودیلاتور) و انفوزیون نیکاردیپین (SBP 100–118 mmHg)',
      modeLabelEn:
        'Dual Anti-Impulse Titration: IV Esmolol (HR 52–62 bpm BEFORE Vasodilator) & IV Nicardipine (SBP 100–118 mmHg)',
      primaryMetricLabelFa: 'ضربان قلب ۱۲h',
      primaryMetricLabelEn: '12h Heart Rate',
      primaryMetricShort: 'HR',
      primaryMetricUnit: 'bpm',
      primaryMetricDecimals: 0,
      primaryAxisMin: 40,
      primaryAxisMax: 130,
      primaryAxisMid: 85,
      baselinePrimaryMetric: 116,
      secondaryMetricLabelFa: 'فشار سیستولیک ۱۲h',
      secondaryMetricLabelEn: '12h Systolic BP',
      secondaryMetricShort: 'SBP',
      secondaryMetricUnit: 'mmHg',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 80,
      secondaryAxisMax: 225,
      secondaryAxisMid: 152,
      baselineSecondaryMetric: 214,
      clinicalIndexLabelFa: 'کنترل تنش آئورت',
      clinicalIndexLabelEn: 'Anti-Impulse Guard',
      primaryControl: {
        labelFa: 'انفوزیون اسمولول وریدی (کنترل HR و dP/dt)',
        labelEn: 'IV Esmolol Infusion (HR & dP/dt)',
        unit: 'mcg/kg/min',
        min: 0,
        max: 300,
        step: 10,
        initial: 0,
        targetMin: 120,
        targetMax: 200,
        optimal: 160,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'نیکاردیپین وریدی (پس از بتابلاک!)',
        labelEn: 'IV Nicardipine (After β-Block!)',
        unit: 'mg/h',
        min: 0,
        max: 15,
        step: 0.5,
        initial: 0,
        targetMin: 5.0,
        targetMax: 10.0,
        optimal: 7.5,
        decimals: 1,
      },
      targetPrimaryMin: 52,
      targetPrimaryMax: 62,
      targetSecondaryMin: 100,
      targetSecondaryMax: 118,
      targetGoalFa:
        'کاهش ضربان قلب به ۵۲–۶۲ bpm (اسمولول ۱۲۰–۲۰۰ mcg/kg/min پیش از وازودیلاتور) و فشار سیستولیک به ۱۰۰–۱۱۸ mmHg (نیکاردیپین ۵–۱۰ mg/h)',
      targetGoalEn:
        'Blunt HR to 52–62 bpm (esmolol 120–200 mcg/kg/min BEFORE vasodilator) and SBP to 100–118 mmHg (nicardipine 5–10 mg/h)',
      lowPrimaryNoteFa:
        'برادیکاردی شدید (HR < 52 bpm)! دوز اسمولول را به ۱۲۰–۲۰۰ کاهش دهید تا افت برون‌ده قلبی رخ ندهد.',
      lowPrimaryNoteEn:
        'Excessive bradycardia (HR < 52 bpm)! Ease esmolol back to 120–200 mcg/kg/min to preserve cardiac output.',
      targetNoteFa:
        'تنش برشی آئورت (dP/dt) مهار شد! ضربان قلب در ۵۲–۶۲ bpm و فشار سیستولیک در ۱۰۰–۱۱۸ mmHg تا اتاق عمل پایدار است.',
      targetNoteEn:
        'Aortic shear (dP/dt) blunted! HR is locked at 52–62 bpm and SBP at 100–118 mmHg en route to emergency OR.',
      highPrimaryNoteFa:
        'تاکی‌کاردی و تنش برشی فعال (HR > 62 bpm)! اسمولول را بالا ببرید و از دادن نیکاردیپین بدون بتابلاک خودداری کنید.',
      highPrimaryNoteEn:
        'Persistent tachycardia/shear (HR > 62 bpm)! Advance esmolol before pushing vasodilators.',
      lowSecondaryNoteFa:
        'افت فشار بیش‌ازحد (SBP < 100 mmHg)! خطر ایسکمی مغزی، نخاعی یا کلیوی؛ نیکاردیپین را کم کنید.',
      lowSecondaryNoteEn:
        'Over-hypotension (SBP < 100 mmHg)! Risk of cerebral/spinal malperfusion—reduce nicardipine.',
      highSecondaryNoteFa:
        'فشار سیستولیک هنوز بالاست (SBP > 118 mmHg)! پس از بتابلاک کافی، نیکاردیپین را بین ۵–۱۰ mg/h تنظیم کنید.',
      highSecondaryNoteEn:
        'Persistent aortic hypertension (SBP > 118 mmHg)! After beta-blockade, titrate nicardipine to 5–10 mg/h.',
      extraHazardNoteFa:
        'هشدار تاکی‌کاردی رفلکسی و dP/dt! دادن نیکاردیپین بدون بتابلاک اولیه (اسمولول < ۸۰) فلپ آئورت را گسترش می‌دهد.',
      extraHazardNoteEn:
        'Unopposed vasodilator guardrail! Pushing nicardipine while esmolol < 80 triggers reflex tachycardia and aortic flap propagation.',
    },
    reassessmentPromptFa:
      'اگر حین انتقال بیمار با دایسکشن نوع A به اتاق عمل ناگهان دچار افت فشار (BP 65/40)، دیستانسیون وریدهای گردنی و افیوژن پریکارد شدید شد، چرا پریکاردیوسنتز حجیم اولیه خطرناک است؟',
    reassessmentPromptEn:
      'If a Type A dissection patient suddenly develops tamponade (BP 65/40, JVD, hemopericardium) before OR, why is aggressive pericardiocentesis hazardous?',
    reassessmentOptions: [
      {
        id: 'abrupt_pericardial_drainage_spikes_bp_and_re_ruptures_aorta',
        isCorrect: true,
        labelFa:
          'تخلیه کامل پریکارد فشار را ناگهان بالا برده و باعث بازشدن لخته محافظ و پارگی مرگبار مجدد آئورت می‌شود؛ باید فوراً به اتاق عمل رفت (و تنها در ایست/کلاپس، تخلیه بسیار محدود ۱۰–۳۰ mL)',
        labelEn:
          'Complete drainage abruptly spikes BP and dislodges the tamponade seal, causing fatal aortic re-rupture; prioritize immediate OR (only ultra-limited 10–30 mL tap if peri-arrest)',
        rationaleFa:
          'دقیق است! در تامپوناد ناشی از دایسکشن نوع A، درمان قطعی جراحی فوری است نه درناژ کامل کنار تخت.',
        rationaleEn:
          'Exact! Aggressive bedside pericardiocentesis in Type A dissection raises mortality—rush immediately to surgical repair.',
      },
      {
        id: 'drain_1000ml_to_push_sbp_above_180',
        isCorrect: false,
        labelFa:
          'تخلیه ۱۰۰۰ mL از پریکارد برای رساندن فشار خون به بالای ۱۸۰ mmHg',
        labelEn:
          'Drain 1000 mL rapidly to restore SBP above 180 mmHg',
        rationaleFa:
          'افزایش ناگهانی فشار پس از تخلیه کامل پریکارد بلافاصله آئورت را پاره می‌کند!',
        rationaleEn:
          'Full drainage + rebound hypertension triggers immediate fatal intrapericardial aortic rupture!',
      },
      {
        id: 'start_dobutamine_and_delay_surgery_until_morning',
        isCorrect: false,
        labelFa:
          'شروع دوبوتامین و به تعویق انداختن جراحی تا فردا صبح',
        labelEn:
          'Start dobutamine infusion and defer cardiac surgery until morning',
        rationaleFa:
          'تامپوناد در دایسکشن نوع A نیازمند ورود فوری به اتاق عمل است.',
        rationaleEn:
          'Tamponade from Type A dissection demands immediate operative aortic repair.',
      },
    ],
    pearlFa:
      'قانون طلایی دایسکشن آئورت: ضد-تنش برشی (Anti-impulse) ← مخدر + بتابلاکر وریدی (اسمولول/لابتالول) پیش از وازودیلاتور برای HR ۵۲–۶۲ bpm و SBP ۱۰۰–۱۱۸ mmHg + جراحی فوری در نوع A.',
    pearlEn:
      'Aortic dissection golden rule: Anti-impulse FIRST → IV opioid + beta-blocker BEFORE vasodilator targeting HR 52–62 bpm and SBP 100–118 mmHg + emergent OR for Stanford Type A.',
  },

  acute_mesenteric_ischemia: {
    id: 'acute_mesenteric_ischemia',
    code: 'VAS-02',
    index: 1,
    category: 'arterial_ischemia',
    primarySystem: 'digestive',
    targetAnatomyId: 'small_intestine',
    targetScale: 'meso',
    titleFa:
      'ایسکمی حاد مزانتریک (آمبولی شریان SMA) و نجات روده باریک (Perfusion 32% · Lac 6.8)',
    titleEn:
      'Acute Mesenteric Ischemia (SMA Embolism) & Bowel Salvage (Perfusion 32%, Lactate 6.8)',
    subtitleFa:
      'آنتی‌کوآگولاسیون فوری با هپارین + ترومبکتومی/رواسکولاریزاسیون اورژانس SMA + احیا با مایع متعادل و پاپاورین',
    subtitleEn:
      'Immediate IV Heparin + Emergent SMA Embolectomy/Revascularization + Balanced Fluid & Papaverine Spasm Relief',
    patientProfileFa:
      'بیمار ۷۱ ساله · فیبریلاسیون دهلیزی بدون رقیق‌کننده · درد شدید ناف «نامتناسب با معاینه» · لاکتات 6.8 · Perfusion 32%',
    patientProfileEn:
      '71yo · Unanticoagulated AFib · Severe Pain Out of Proportion to Exam · Lactate 6.8 · Bowel Perfusion 32%',
    clinicalSummaryFa:
      'بیمار ۷۱ ساله با فیبریلاسیون دهلیزی که مصرف رقیق‌کننده را قطع کرده با درد شدید و ناگهانی دور ناف، تهوع و بدون تندرنس ریبانْد واضح (درد نامتناسب با معاینه شکم) مراجعه کرده است. CTA شکم آمبولی پروگزیمال شریان مزانتریک فوقانی (SMA) را بدون پریتونیت پرفوراسیون نشان می‌دهد. پرفیوژن روده ۳۲٪ و لاکتات ۶٫۸ mmol/L است.',
    clinicalSummaryEn:
      'A 71-year-old with atrial fibrillation off anticoagulation presents with abrupt severe periumbilical pain "out of proportion to physical exam." Abdominal CTA confirms proximal superior mesenteric artery (SMA) embolism without free air. Baseline bowel perfusion is 32% and lactate is 6.8 mmol/L.',
    telemetryValues: [
      {
        id: 'bpi',
        labelFa: 'پرفیوژن شریان مزانتریک (BPI)',
        labelEn: 'Bowel Perfusion Index',
        value: '32',
        unit: '%',
        reference: '76–95',
        status: 'critical',
      },
      {
        id: 'lactate',
        labelFa: 'لاکتات سرم',
        labelEn: 'Serum Lactate',
        value: '6.8',
        unit: 'mmol/L',
        reference: '1.0–2.3',
        status: 'critical',
      },
      {
        id: 'ph',
        labelFa: 'pH شریانی',
        labelEn: 'Arterial pH',
        value: '7.21',
        unit: '',
        reference: '7.35–7.45',
        status: 'critical',
      },
      {
        id: 'wbc',
        labelFa: 'لکوسیتوز (WBC)',
        labelEn: 'WBC Count',
        value: '21.4',
        unit: 'k/µL',
        reference: '4.5–11.0',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'علامت کلاسیک ایسکمی حاد مزانتریک چیست و چرا در این بیمار باید از وازوپرسورهای آلفا-آدرنرژیک (مانند فنیل‌افرین/نوراپی‌نفرین دوز بالا) تا حد امکان پرهیز کرد؟',
    interpretationPromptEn:
      'What is the hallmark early clinical clue of acute mesenteric ischemia, and why must α-adrenergic vasoconstrictors be avoided whenever possible?',
    interpretationOptions: [
      {
        id: 'pain_out_of_proportion_alpha_worsens_splanchnic_ischemia',
        isCorrect: true,
        labelFa:
          'درد شدید و ناگهانی نامتناسب با معاینه فیزیکی (قبل از نکروز کامل و پریتونیت) نشانه کلاسیک است؛ آلفا-آگونیست‌ها عروق اسپلانکنیک را منقبض کرده و ایسکمی روده را فاجعه‌بار تشدید می‌کنند',
        labelEn:
          'Severe pain out of proportion to abdominal exam precedes transmural necrosis; α-agonists trigger intense splanchnic vasoconstriction that accelerates bowel infarction',
        rationaleFa:
          'دقیق است! پنجره طلایی نجات روده پیش از بروز پریتونیت و سفتی شکم است و مایع متعادل + رفع انسداد بر تنگ‌کننده‌های عروقی ارجحیت دارد.',
        rationaleEn:
          'Exact! Intervene during the pre-peritonitic window and favor balanced crystalloids/papaverine over splanchnic vasoconstrictors.',
      },
      {
        id: 'wait_for_board_like_rigidity_and_free_air_before_cta',
        isCorrect: false,
        labelFa:
          'باید تا ایجاد شکم تخته‌مانند (پریتونیت) و هوای آزاد زیر دیافراگم صبر کرد و سپس تصمیم گرفت',
        labelEn:
          'Wait for board-like rigidity and pneumoperitoneum before ordering CTA or vascular consult',
        rationaleFa:
          'پریتونیت و هوای آزاد نشانه نکروز تمام‌ضخامت و سوراخ‌شدگی دیررس روده با مرگ‌ومیر بالای ۷۰٪ است!',
        rationaleEn:
          'Peritonitis and free air signify late transmural bowel necrosis with >70% mortality!',
      },
      {
        id: 'oral_barium_swallow_and_high_dose_vasopressin_drip',
        isCorrect: false,
        labelFa:
          'انجام بلع باریوم خوراکی همراه با انفوزیون وازوپرسین وریدی برای کاهش درد',
        labelEn:
          'Give an oral barium study and high-dose IV vasopressin infusion',
        rationaleFa:
          'وازوپرسین شدیدترین منقبض‌کننده عروق مزانتریک است و باریوم مانع آنژیوگرافی/CTA و در پرفوراسیون کشنده است.',
        rationaleEn:
          'Vasopressin causes extreme mesenteric vasospasm, and oral barium obscures CTA/angiography!',
      },
    ],
    strategyPromptFa:
      'بهترین بسته درمان اورژانسی برای آمبولی حاد SMA پیش از بروز پرفوراسیون کدام است؟',
    strategyPromptEn:
      'Select the optimal emergency bundle for acute SMA thromboembolism prior to bowel perforation:',
    strategyOptions: [
      {
        id: 'iv_ufh_balanced_crystalloids_ng_decompression_broad_abx_and_urgent_sma_revascularization',
        isCorrect: true,
        labelFa:
          'هپارین وریدی فوری (UFH) + احیای مایع متعادل + آنتی‌بیوتیک وسیع‌الطیف و NG-tube + آمبولکتومی/ترومبکتومی اورژانس SMA (جراحی باز یا اندوواسکولار + پاپاورین برای رفع اسپاسم)',
        labelEn:
          'Immediate IV UFH anticoagulation + balanced crystalloid resuscitation + broad-spectrum antibiotics/NG decompression + emergent SMA revascularization (surgical embolectomy or endovascular thrombectomy + papaverine)',
        rationaleFa:
          'انتخاب طلایی جراحی عروق! هپارین جلوی گسترش ترومبوز شاخه‌های دیستال را می‌گیرد و بازگشایی سریع SMA روده را نجات می‌دهد.',
        rationaleEn:
          'Vascular surgery gold standard! Heparin halts distal clot propagation while urgent SMA recanalization rescues ischemic bowel.',
      },
      {
        id: 'oral_warfarin_loading_and_observation_for_48_hours',
        isCorrect: false,
        labelFa:
          'شروع وارفارین خوراکی و تحت‌نظر گرفتن بیمار به مدت ۴۸ ساعت در بخش داخلی',
        labelEn:
          'Start oral warfarin and observe conservatively for 48 hours',
        rationaleFa:
          'روده بدون خون‌رسانی ظرف ۶–۱۲ ساعت دچار انفارکتوس تمام‌ضخامت و شوک سپتیک کشنده می‌شود.',
        rationaleEn:
          'Devascularized small bowel progresses to transmural necrosis and fatal septic shock within hours!',
      },
      {
        id: 'pure_high_dose_phenylephrine_without_anticoagulation',
        isCorrect: false,
        labelFa:
          'انفوزیون فنیل‌افرین دوز بالا بدون هپارین و بدون جراحی',
        labelEn:
          'High-dose phenylephrine infusion without anticoagulation or revascularization',
        rationaleFa:
          'فنیل‌افرین جریان کلترال مزانتریک را کاملاً قطع می‌کند!',
        rationaleEn:
          'Phenylephrine obliterates collateral splanchnic flow and worsens bowel necrosis!',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان بازگشایی عروقی SMA + هپارین (پرفیوژن روده ۷۶–۹۵٪) و احیای مایع متعادل + پاپاورین (لاکتات ۱٫۰–۲٫۳ mmol/L)',
      modeLabelEn:
        'Dual Titration: IV Heparin + SMA Revascularization (Bowel Perfusion 76–95%) & Balanced Fluid / Papaverine (Lactate 1.0–2.3 mmol/L)',
      primaryMetricLabelFa: 'پرفیوژن روده ۱۲h',
      primaryMetricLabelEn: '12h Bowel Perfusion',
      primaryMetricShort: 'BPI',
      primaryMetricUnit: '%',
      primaryMetricDecimals: 0,
      primaryAxisMin: 20,
      primaryAxisMax: 100,
      primaryAxisMid: 60,
      baselinePrimaryMetric: 32,
      secondaryMetricLabelFa: 'لاکتات سرم ۱۲h',
      secondaryMetricLabelEn: '12h Serum Lactate',
      secondaryMetricShort: 'Lactate',
      secondaryMetricUnit: 'mmol/L',
      secondaryMetricDecimals: 1,
      secondaryAxisMin: 0.5,
      secondaryAxisMax: 8.0,
      secondaryAxisMid: 4.2,
      baselineSecondaryMetric: 6.8,
      clinicalIndexLabelFa: 'نجات روده باریک',
      clinicalIndexLabelEn: 'Splanchnic Flow',
      primaryControl: {
        labelFa: 'هپارین + بازگشایی اندوواسکولار/جراحی SMA',
        labelEn: 'IV UFH + SMA Revascularization',
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        initial: 0,
        targetMin: 75,
        targetMax: 95,
        optimal: 85,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'مایع متعادل + پاپاورین ضداسپاسم',
        labelEn: 'Balanced Fluid & Papaverine',
        unit: 'mL/h',
        min: 0,
        max: 300,
        step: 25,
        initial: 0,
        targetMin: 150,
        targetMax: 250,
        optimal: 200,
        decimals: 0,
      },
      targetPrimaryMin: 76,
      targetPrimaryMax: 95,
      targetSecondaryMin: 1.0,
      targetSecondaryMax: 2.3,
      targetGoalFa:
        'رساندن پرفیوژن روده به ۷۶–۹۵٪ و کاهش لاکتات به ۱٫۰–۲٫۳ mmol/L با بازگشایی ۷۵–۹۵٪ SMA و مایع متعادل ۱۵۰–۲۵۰ mL/h',
      targetGoalEn:
        'Restore bowel perfusion to 76–95% and clear lactate to 1.0–2.3 mmol/L via 75–95% SMA recanalization and 150–250 mL/h balanced fluids',
      lowPrimaryNoteFa:
        'خون‌رسانی مزانتریک هنوز ناکافی است (BPI < 76%)! بازگشایی SMA و هپارین را به ۷۵–۹۵٪ برسانید.',
      lowPrimaryNoteEn:
        'Persistent mesenteric ischemia (BPI < 76%)! Advance SMA revascularization & UFH to 75–95%.',
      targetNoteFa:
        'جریان SMA برقرار شد! پرفیوژن روده باریک بازگشته و لاکتات سرم به محدوده ایمن سقوط کرده است.',
      targetNoteEn:
        'SMA flow restored! Small bowel perfusion is stabilized and lactic acidosis is clearing rapidly.',
      highPrimaryNoteFa:
        'مداخله تهاجمی بیش‌ازحد (>۹۵٪) ریسک آمبولی دیستال یا خونریزی پرفوزیون دارد.',
      highPrimaryNoteEn:
        'Excessive aggressive manipulation (>95%) risks distal embolization or reperfusion hemorrhage.',
      lowSecondaryNoteFa:
        'لاکتات بیش‌ازحد پایین یا برآورد افراطی بدون پایداری همودینامیک.',
      lowSecondaryNoteEn:
        'Over-titrated fluid washout beyond target clearance window.',
      highSecondaryNoteFa:
        'اسیدوز لاکتیک مزانتریک ادامه دارد (Lactate > 2.3 mmol/L)! هر دو کانال بازگشایی و مایع متعادل را تنظیم کنید.',
      highSecondaryNoteEn:
        'Persistent lactic acidosis (Lactate > 2.3 mmol/L)! Optimize both SMA recanalization and balanced volume.',
      extraHazardNoteFa:
        'قید ایمنی گوارشی-عروقی فعال شد! حجم بالای ۲۵۰ mL/h ریسک ادم دیواره روده و سندرم کمپارتمان شکمی دارد.',
      extraHazardNoteEn:
        'Splanchnic guardrail! Fluid rate > 250 mL/h risks bowel wall edema and abdominal compartment syndrome.',
    },
    reassessmentPromptFa:
      'پس از آمبولکتومی موفق SMA در اتاق عمل با وجود بازگشت رنگ بخشی از روده، چرا جراح اغلب «لاپاراتومی مجدد برنامه‌ریزی‌شده (Second-look)» ظرف ۲۴–۴۸ ساعت تعیین می‌کند؟',
    reassessmentPromptEn:
      'After successful surgical SMA embolectomy, why is a planned "second-look laparotomy" at 24–48 hours frequently scheduled?',
    reassessmentOptions: [
      {
        id: 'reassess_borderline_ischemic_bowel_viability_avoid_excess_resection',
        isCorrect: true,
        labelFa:
          'برای ارزیابی مجدد بخش‌های مشکوک (مرزی) روده پس از خون‌رسانی مجدد؛ هم از برداشتن بی‌مورد روده قابل نجات (سندرم روده کوتاه) جلوگیری شود و هم نکروز تأخیری جا نماند',
        labelEn:
          'To re-evaluate borderline-viable bowel segments after reperfusion—avoiding unnecessary resection (short-bowel syndrome) while catching delayed patchy necrosis',
        rationaleFa:
          'دقیق است! با حفظ بخش‌های مرزی و نگاه دوم ظرف ۲۴–۴۸ ساعت، طول روده بیمار حفظ شده و نکروز احتمالی به موقع برداشته می‌شود.',
        rationaleEn:
          'Exact! Second-look inspection preserves viable bowel length and prevents missed delayed ischemia.',
      },
      {
        id: 'to_remove_the_gallbladder_routinely',
        isCorrect: false,
        labelFa:
          'برای برداشتن روتین کیسه صفرا و آپاندیس پس از بهبود بیمار',
        labelEn:
          'To perform routine prophylactic cholecystectomy and appendectomy',
        rationaleFa:
          'هدف Second-look بررسی دقیق زنده‌ماندن بخش‌های مرزی روده باریک است.',
        rationaleEn:
          'Second-look surgery specifically reassesses marginal bowel viability after reperfusion.',
      },
      {
        id: 'to_stop_all_anticoagulation_permanently',
        isCorrect: false,
        labelFa:
          'برای قطع دائمی هرگونه داروی ضدانعقاد در بیمار مبتلا به فیبریلاسیون دهلیزی',
        labelEn:
          'To permanently discontinue anticoagulation in atrial fibrillation',
        rationaleFa:
          'بیمار با آمبولی کاردیوژنیک نیازمند ضدانعقاد بلندمدت جهت پیشگیری از آمبولی مجدد است.',
        rationaleEn:
          'Cardioembolic SMA occlusion requires long-term therapeutic anticoagulation once surgical hemostasis is secure.',
      },
    ],
    pearlFa:
      'قانون طلایی ایسکمی حاد مزانتریک: درد شدید نامتناسب با معاینه + AFib ← CTA اورژانس + هپارین فوری + منع وازوپرسور آلفا + بازگشایی سریع SMA + Second-look برای حفظ روده.',
    pearlEn:
      'Acute mesenteric ischemia golden rule: pain out of proportion + AFib → emergent CTA + immediate IV UFH + avoid α-vasoconstrictors + urgent SMA recanalization + planned second-look.',
  },

  acute_limb_ischemia_rutherford: {
    id: 'acute_limb_ischemia_rutherford',
    code: 'VAS-03',
    index: 2,
    category: 'arterial_ischemia',
    primarySystem: 'circulatory',
    targetAnatomyId: 'femoral_vessels',
    targetScale: 'meso',
    titleFa:
      'ایسکمی حاد اندام تحتانی (Rutherford IIb) و پیشگیری از سندرم خون‌رسانی مجدد (Perf 28% · K⁺ 4.6)',
    titleEn:
      'Acute Limb Ischemia (Rutherford IIb) & Reperfusion Syndrome Guard (Perfusion 28%, K⁺ 4.6)',
    subtitleFa:
      'هپارین فوری + امبولکتومی اورژانس فوگارتی + فاسیوتومی پروفیلاکتیک و شست‌وشوی قلیایی علیه هیپرکالمی',
    subtitleEn:
      'Immediate IV UFH + Emergent Fogarty Embolectomy + Prophylactic 4-Compartment Fasciotomy & Alkaline Guard',
    patientProfileFa:
      'بیمار ۶۸ ساله · پای چپ سرد، رنگ‌پریده و بدون نبض با کرختی و ضعف حرکتی (Rutherford IIb) · Perfusion 28%',
    patientProfileEn:
      '68yo · Cold Pale Pulseless Left Leg with Paresthesia & Early Motor Weakness (Rutherford IIb) · Perf 28%',
    clinicalSummaryFa:
      'بیمار ۶۸ ساله با درد ناگهانی پای چپ، سردی و رنگ‌پریدگی، نبود نبض‌های فمورال/پوپلیتئال، بی‌حسی انگشتان و ضعف خفیف تا متوسط دورسی‌فلکشن مچ (Rutherford کلاس IIb: اندام در تهدید فوری) بستری شده است. پرفیوژن شریانی پا ۲۸٪ و پتاسیم پایه ۴٫۶ mEq/L است که در صورت بازشدن جریان بدون حفاظت کمپارتمان تهدید به صعود مرگبار دارد.',
    clinicalSummaryEn:
      'A 68-year-old presents with acute left leg pain, pallor, poikilothermia, absent femoral/pedal pulses, paresthesias, and mild ankle dorsiflexion weakness (Rutherford Class IIb: immediately threatened). Pedal perfusion is 28% and baseline K⁺ is 4.6 mEq/L, poised to surge upon unguarded reperfusion.',
    telemetryValues: [
      {
        id: 'limb_perf',
        labelFa: 'پرفیوژن شریانی اندام',
        labelEn: 'Pedal Arterial Perfusion',
        value: '28',
        unit: '%',
        reference: '75–95',
        status: 'critical',
      },
      {
        id: 'k',
        labelFa: 'پتاسیم سرم (K⁺)',
        labelEn: 'Serum Potassium (K⁺)',
        value: '4.6',
        unit: 'mEq/L',
        reference: '3.8–4.9',
        status: 'caution',
      },
      {
        id: 'class',
        labelFa: 'رده‌بندی رادرفورد',
        labelEn: 'Rutherford Class',
        value: 'IIb',
        unit: 'Threatened',
        reference: 'Urgent OR',
        status: 'critical',
      },
      {
        id: 'ck',
        labelFa: 'کراتین کیناز (CK)',
        labelEn: 'Creatine Kinase (CK)',
        value: '4200',
        unit: 'U/L',
        reference: '<200',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'در دسته‌بندی رادرفورد (Rutherford IIb) وجود ضعف حرکتی خفیف و کرختی با اندام هنوز قابل نجات چه پیامی از نظر زمان‌بندی تصویربرداری و جراحی دارد؟',
    interpretationPromptEn:
      'In Rutherford Class IIb acute limb ischemia (sensory loss + mild motor weakness, viable muscle), what is the critical timing rule regarding imaging vs revascularization?',
    interpretationOptions: [
      {
        id: 'rutherford_iib_needs_immediate_heparin_and_or_without_delay',
        isCorrect: true,
        labelFa:
          'اندام در آستانه مرگ سلولی (پنجره < ۶ ساعت) است؛ هپارین وریدی فوری و انتقال مستقیم به اتاق عمل برای ترومبکتومی بدون تأخیر برای آنژیوگرافی‌های زمان‌بر (یا آنژیو در اتاق هیبرید)',
        labelEn:
          'The limb is immediately threatened (<6h salvage window); administer immediate IV UFH and proceed directly to urgent revascularization without delaying for prolonged formal imaging',
        rationaleFa:
          'دقیق است! رادرفورد I فرصت بررسی سرپایی دارد، IIa به سمت اندوواسکولار سریع می‌رود، اما IIb یعنی انتقال فوری برای بازگشایی عروق.',
        rationaleEn:
          'Exact! Class IIb demands immediate anticoagulation and emergent surgical/hybrid revascularization before irreversible Class III rigor sets in.',
      },
      {
        id: 'elevate_leg_above_heart_and_apply_ice_packs_for_24h',
        isCorrect: false,
        labelFa:
          'بالا آوردن پا بالاتر از سطح قلب، گذاشتن کیسه یخ و تأخیر ۲۴ ساعته برای سونوگرافی سرپایی',
        labelEn:
          'Elevate the leg high above heart level, pack in ice, and defer Doppler for 24 hours',
        rationaleFa:
          'بالا بردن اندام دارای ایسکمی شریانی و سرما خون‌رسانی ضعیف را کاملاً قطع و پا را به نکروز غیرقابل برگشت (Class III) می‌کشاند!',
        rationaleEn:
          'Elevating or icing an arterially ischemic limb abolishes collateral pressure and precipitates irreversible gangrene!',
      },
      {
        id: 'immediate_above_knee_amputation_without_revascularization',
        isCorrect: false,
        labelFa:
          'قطع فوری بالای زانو بدون تلاش برای بازگشایی شریان فمورال',
        labelEn:
          'Immediate primary above-knee amputation without attempting revascularization',
        rationaleFa:
          'قطع عضو اولیه فقط برای رادرفورد III (فلج کامل، خشکی مفاصل، نبود کامل سیگنال داپلر وریدی/شریانی) است نه IIb!',
        rationaleEn:
          'Primary amputation is reserved for irreversible Rutherford Class III (rigor/insensate), not salvageable Class IIb.',
      },
    ],
    strategyPromptFa:
      'پس از بازگشایی موفق شریان فمورال در ایسکمی > ۴–۶ ساعته، کدام اقدام دوگانه جلوی فاجعه سندرم کمپارتمان و شوک هیپرکالمیک را می‌گیرد؟',
    strategyPromptEn:
      'Following revascularization of a >4–6h Rutherford IIb ischemic limb, which dual strategy prevents compartment syndrome and lethal reperfusion hyperkalemia?',
    strategyOptions: [
      {
        id: 'prophylactic_four_compartment_fasciotomy_plus_alkaline_hydration_and_k_guard',
        isCorrect: true,
        labelFa:
          'فاسیوتومی پروفیلاکتیک ۴ کمپارتمان ساق (جلوگیری از ادم و نکروز ثانویه) + هیدراتاسیون با نرمال‌سالین/بیکربنات ایزوتونیک و پایش فوری K⁺/ECG/میوگلوبین',
        labelEn:
          'Prophylactic 4-compartment calf fasciotomy + isotonic/alkaline IV hydration with active K⁺/ECG/myoglobin surveillance',
        rationaleFa:
          'انتخاب طلایی! ادم پس از خون‌رسانی مجدد کمپارتمان بسته ساق را خفه می‌کند و شست‌وشوی اسیدوز/پتاسیم جان بیمار را از ایست قلبی نجات می‌دهد.',
        rationaleEn:
          'Gold standard! Reperfusion edema crushes calf compartments unless released, while alkaline hydration & K⁺ monitoring avert hyperkalemic arrest.',
      },
      {
        id: 'tight_elastic_compression_bandage_and_potassium_supplement',
        isCorrect: false,
        labelFa:
          'بستن محکم بانداژ کشی روی ساق برای جلوگیری از تورم همراه با تجویز مکمل پتاسیم',
        labelEn:
          'Apply tight elastic compression wraps to prevent swelling and supplement IV potassium',
        rationaleFa:
          'بانداژ سفت فشار کمپارتمان را انفجاری بالا می‌برد و پتاسیم اضافه باعث آسیستول آنی می‌شود!',
        rationaleEn:
          'Constrictive wrapping worsens compartment pressure and extra K⁺ triggers hyperkalemic cardiac arrest!',
      },
      {
        id: 'stop_heparin_and_restrict_all_fluids_to_zero',
        isCorrect: false,
        labelFa:
          'قطع کامل هپارین و محدودیت مطلق مایعات برای خشک نگه داشتن ساق',
        labelEn:
          'Stop heparin and enforce strict zero-fluid restriction',
        rationaleFa:
          'محدودیت مایع در رابدومیولیز خون‌رسانی مجدد، کلیه را با میوگلوبین مسدود و هیپرکالمی را مرگبار می‌کند.',
        rationaleEn:
          'Fluid restriction during reperfusion rhabdomyolysis precipitates pigment-induced AKI and fatal hyperkalemia.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان هپارین + امبولکتومی فوگارتی (پرفیوژن ۷۵–۹۵٪) و فاسیوتومی + شست‌وشوی قلیایی (پتاسیم ۳٫۸–۴٫۹ mEq/L)',
      modeLabelEn:
        'Dual Titration: IV UFH + Fogarty Revascularization (Perfusion 75–95%) & Fasciotomy / Alkaline Guard (K⁺ 3.8–4.9 mEq/L)',
      primaryMetricLabelFa: 'پرفیوژن اندام ۱۲h',
      primaryMetricLabelEn: '12h Limb Perfusion',
      primaryMetricShort: 'Perf',
      primaryMetricUnit: '%',
      primaryMetricDecimals: 0,
      primaryAxisMin: 15,
      primaryAxisMax: 100,
      primaryAxisMid: 58,
      baselinePrimaryMetric: 28,
      secondaryMetricLabelFa: 'پتاسیم خون‌رسانی مجدد ۱۲h',
      secondaryMetricLabelEn: '12h Reperfusion K⁺',
      secondaryMetricShort: 'K⁺',
      secondaryMetricUnit: 'mEq/L',
      secondaryMetricDecimals: 1,
      secondaryAxisMin: 3.0,
      secondaryAxisMax: 7.5,
      secondaryAxisMid: 5.2,
      baselineSecondaryMetric: 4.6,
      clinicalIndexLabelFa: 'حفاظت اندام و ریتم',
      clinicalIndexLabelEn: 'Reperfusion Guard',
      primaryControl: {
        labelFa: 'هپارین + امبولکتومی شریان فمورال',
        labelEn: 'IV UFH + Fogarty Embolectomy',
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        initial: 0,
        targetMin: 75,
        targetMax: 95,
        optimal: 85,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'فاسیوتومی ۴ کمپارتمان و شست‌وشوی قلیایی',
        labelEn: '4-Comp Fasciotomy & Alkaline Guard',
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        initial: 0,
        targetMin: 70,
        targetMax: 95,
        optimal: 80,
        decimals: 0,
      },
      targetPrimaryMin: 75,
      targetPrimaryMax: 95,
      targetSecondaryMin: 3.8,
      targetSecondaryMax: 4.9,
      targetGoalFa:
        'رساندن پرفیوژن پا به ۷۵–۹۵٪ و حفظ پتاسیم سرم در ۳٫۸–۴٫۹ mEq/L با امبولکتومی ۷۵–۹۵٪ و فاسیوتومی/شست‌وشو ۷۰–۹۵٪',
      targetGoalEn:
        'Restore pedal perfusion to 75–95% and keep serum K⁺ at 3.8–4.9 mEq/L via 75–95% embolectomy and 70–95% fasciotomy/alkaline guard',
      lowPrimaryNoteFa:
        'پرفیوژن اندام زیر ۷۵٪ است! بازگشایی شریان فمورال و فاسیوتومی را کامل کنید تا ایسکمی متوقف شود.',
      lowPrimaryNoteEn:
        'Persistent limb ischemia (Perf < 75%)! Advance arterial recanalization and compartment release.',
      targetNoteFa:
        'نبض‌های پا برگشتند و کمپارتمان ساق آزاد است! پتاسیم خون‌رسانی مجدد در محدوده ایمن ۳٫۸–۴٫۹ mEq/L مهار شده است.',
      targetNoteEn:
        'Pedal flow restored and calf compartments decompressed! Reperfusion K⁺ is safely controlled at 3.8–4.9 mEq/L.',
      highPrimaryNoteFa:
        'جراحی افراطی (>۹۵٪) بدون محافظت اندوتلیوم خطر آسیب اینتیما و خونریزی دارد.',
      highPrimaryNoteEn:
        'Over-aggressive catheterization (>95%) risks intimal injury and hematoma.',
      lowSecondaryNoteFa:
        'هیپوکالمی خفیف (< ۳٫۸ mEq/L) بر اثر شست‌وشوی بیش‌ازحد! تعادل مایع را تعدیل کنید.',
      lowSecondaryNoteEn:
        'Mild hypokalemia (K⁺ < 3.8 mEq/L) from over-alkalinization; moderate the flush.',
      highSecondaryNoteFa:
        'سندرم خون‌رسانی مجدد و هیپرکالمی (K⁺ > 4.9 mEq/L)! فاسیوتومی و شست‌وشوی قلیایی را به ۷۰–۹۵٪ برسانید.',
      highSecondaryNoteEn:
        'Reperfusion hyperkalemia (K⁺ > 4.9 mEq/L)! Ensure 70–95% fasciotomy + alkaline washout.',
      extraHazardNoteFa:
        'هشدار کمپارتمان و هیپرکالمی! بازگشایی شریان بدون فاسیوتومی/شست‌وشو (فاسیوتومی < ۶۵٪) موج مرگبار پتاسیم و نکروز ساق می‌سازد.',
      extraHazardNoteEn:
        'Reperfusion guardrail! Restoring arterial flow without ≥70% fasciotomy/washout spikes K⁺ and crushes calf compartments.',
    },
    reassessmentPromptFa:
      'بلافاصله پس از رها کردن کلمپ شریان فمورال در اتاق عمل، موج T خیمه‌ای روی مانیتور ECG ظاهر می‌شود. نخستین اقدام محافظتی میوکارد کدام است؟',
    reassessmentPromptEn:
      'Seconds after releasing the femoral vascular clamp, peaked T waves appear on the OR ECG monitor. What is your immediate cardioprotective step?',
    reassessmentOptions: [
      {
        id: 'iv_calcium_gluconate_then_insulin_dextrose_and_bicarb',
        isCorrect: true,
        labelFa:
          'تزریق فوری گلوکونات کلسیم ۱۰٪ وریدی برای پایدارسازی غشای قلب و هم‌زمان انسولین+دکستروز و بیکربنات برای انتقال پتاسیم به داخل سلول',
        labelEn:
          'Immediate IV 10% calcium gluconate to stabilize cardiac membrane excitability, paired with IV insulin + dextrose and sodium bicarbonate',
        rationaleFa:
          'دقیق است! گلوکونات کلسیم ظرف ۱–۳ دقیقه مانع فیبریلاسیون بطنی می‌شود و انسولین+دکستروز پتاسیم آزادشده از عضلات ایسکمیک را شیفت می‌دهد.',
        rationaleEn:
          'Exact! IV calcium gluconate stabilizes myocardium within minutes while insulin/dextrose shifts potassium intracellularly.',
      },
      {
        id: 'oral_kayexalate_only_and_ignore_ecg',
        isCorrect: false,
        labelFa:
          'دادن کایگزالات خوراکی و نادیده گرفتن موج T تا پایان عمل',
        labelEn:
          'Give oral kayexalate and ignore peaked T waves until PACU',
        rationaleFa:
          'کایگزالات خوراکی ساعت‌ها اثر ندارد و نادیده گرفتن موج T به ایست قلبی حین عمل منجر می‌شود!',
        rationaleEn:
          'Oral resins take hours while peaked T waves can deteriorate into VF within minutes!',
      },
      {
        id: 'bolus_iv_succinylcholine_to_relax_calf_muscles',
        isCorrect: false,
        labelFa:
          'تزریق سوکسینیل‌کولین وریدی برای شل کردن عضلات ساق',
        labelEn:
          'Give IV succinylcholine to relax calf muscle spasm',
        rationaleFa:
          'سوکسینیل‌کولین پتاسیم سرم را باز هم بالاتر برده و ایست قلبی هیپرکالمیک را قطعی می‌کند!',
        rationaleEn:
          'Succinylcholine triggers massive additional K⁺ efflux and fatal hyperkalemic arrest!',
      },
    ],
    pearlFa:
      'قانون طلایی ایسکمی اندام IIb: ۶P + ضعف حرکتی ← هپارین فوری و انتقال به اتاق عمل (زیر ۶ ساعت) + فاسیوتومی پروفیلاکتیک ساق + مراقبت از هیپرکالمی خون‌رسانی مجدد (کلسیم گلوکونات).',
    pearlEn:
      'Acute limb ischemia IIb golden rule: 6Ps + early motor deficit → immediate IV UFH + <6h revascularization + prophylactic 4-compartment fasciotomy + reperfusion K⁺ calcium guard.',
  },

  ruptured_abdominal_aortic_aneurysm: {
    id: 'ruptured_abdominal_aortic_aneurysm',
    code: 'VAS-04',
    index: 3,
    category: 'aortic_catastrophe',
    primarySystem: 'circulatory',
    targetAnatomyId: 'aorta_arteries',
    targetScale: 'meso',
    titleFa:
      'پارگی آنوریسم آئورت شکمی (rAAA)، هایپوتنشن مجاز و کنترل EVAR/REBOA (SBP 68 · Lac 7.2)',
    titleEn:
      'Ruptured Abdominal Aortic Aneurysm (rAAA), Permissive Hypotension & EVAR/REBOA (SBP 68, Lac 7.2)',
    subtitleFa:
      'احیای محدود (SBP 78–94 بدون شکستن لخته) + مسدودسازی فوری آئورت با بالون REBOA/EVAR و ترانسفیوژن متعادل',
    subtitleEn:
      'Permissive Resuscitation (SBP 78–94 Avoiding Clot Pop-Off) + Immediate REBOA/EVAR Aortic Control & Balanced Blood',
    patientProfileFa:
      'بیمار ۷۴ ساله · درد ناگهانی شکم/پهلو + توده ضربان‌دار + سنکوپ · AAA 7.8 cm پاره در سونوگرافی · SBP 68',
    patientProfileEn:
      '74yo · Sudden Flank/Abdominal Pain + Pulsatile Mass + Syncope · 7.8 cm Ruptured AAA on POCUS · SBP 68',
    clinicalSummaryFa:
      'بیمار ۷۴ ساله سیگاری با سنکوپ، درد شدید شکم با انتشار به پهلو، هماتوم خلف صفاقی و آنوریسم ۷٫۸ سانتی‌متری آئورت شکمی در سونوگرافی بالینی (POCUS) آورده شده است. بیمار هوشیار اما مضطرب است؛ فشار سیستولیک ۶۸ mmHg و لاکتات ۷٫۲ mmol/L است.',
    clinicalSummaryEn:
      'A 74-year-old smoker presents with syncope, severe abdominal/flank pain, a pulsatile abdominal mass, and bedside ultrasound showing a 7.8 cm infrarenal AAA with retroperitoneal hematoma. SBP is 68 mmHg and serum lactate is 7.2 mmol/L.',
    telemetryValues: [
      {
        id: 'sbp',
        labelFa: 'فشار سیستولیک (SBP)',
        labelEn: 'Systolic BP',
        value: '68',
        unit: 'mmHg',
        reference: '78–94',
        status: 'critical',
      },
      {
        id: 'lactate',
        labelFa: 'لاکتات سرم',
        labelEn: 'Serum Lactate',
        value: '7.2',
        unit: 'mmol/L',
        reference: '1.2–2.8',
        status: 'critical',
      },
      {
        id: 'aaa_diam',
        labelFa: 'قطر آنوریسم آئورت',
        labelEn: 'AAA Diameter',
        value: '7.8',
        unit: 'cm',
        reference: '<3.0',
        status: 'critical',
      },
      {
        id: 'hb',
        labelFa: 'هموگلوبین پایه',
        labelEn: 'Baseline Hemoglobin',
        value: '7.9',
        unit: 'g/dL',
        reference: '12–16',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا در بیمار مشکوک به rAAA که هوشیار است نباید فشار سیستولیک را با حجم بالای کریستالوئید پیش از کنترل آئورت به بالای ۱۲۰ mmHg رساند؟',
    interpretationPromptEn:
      'Why must we avoid aggressively pushing SBP > 120 mmHg with large crystalloid volumes before aortic control in a conscious patient with ruptured AAA?',
    interpretationOptions: [
      {
        id: 'permissive_hypotension_prevents_retroperitoneal_clot_pop_off',
        isCorrect: true,
        labelFa:
          'افزایش فشار خون بالای ~۹۵–۱۰۰ mmHg و رقیق‌شدن فاکتورهای انعقادی با کریستالوئید، لخته شکننده خلف صفاق (Tamponade effect) را کنده («Clot pop-off») و خونریزی مرگبار آزاد ایجاد می‌کند',
        labelEn:
          'Pushing SBP > 95–100 mmHg and diluting coagulation with crystalloids dislodges the fragile retroperitoneal tamponade clot ("clot pop-off") and triggers fatal exsanguination',
        rationaleFa:
          'دقیق است! هایپوتنشن مجاز (SBP هدف ۷۵–۹۲ mmHg و حفظ هوشیاری) همراه با تزریق خون متعادل ۱:۱:۱ تا بستن گردن آئورت با EVAR/کلمپ.',
        rationaleEn:
          'Exact! Permissive hypotension (SBP ~75–92 mmHg with intact mentation) and 1:1:1 blood products preserve retroperitoneal tamponade until EVAR/clamp control.',
      },
      {
        id: 'push_sbp_to_160_with_3l_saline_before_or',
        isCorrect: false,
        labelFa:
          'باید پیش از اتاق عمل با ۳ لیتر سرم نمکی فشار را به ۱۶۰ mmHg رساند تا آنوریسم منقبض شود',
        labelEn:
          'Infuse 3 L normal saline to push SBP to 160 mmHg so the aneurysm constricts',
        rationaleFa:
          'فشار ۱۶۰ و سرم نمکی زیاد هماتوم محدودکننده را می‌ترکاند و کوآگولوپاتی رقیق‌شدگی مرگبار می‌سازد!',
        rationaleEn:
          'SBP 160 + 3 L crystalloid blows out the retroperitoneal hematoma and causes dilutional coagulopathy!',
      },
      {
        id: 'delay_or_for_stress_echo_and_mri',
        isCorrect: false,
        labelFa:
          'به تعویق انداختن اتاق عمل برای انجام اکو استرس و MRI شکم',
        labelEn:
          'Defer vascular surgery for an outpatient stress echo and abdominal MRI',
        rationaleFa:
          'بیمار ناپایدار با rAAA باید مستقیماً بدون اتلاف وقت به اتاق عمل هیبرید/باز منتقل شود.',
        rationaleEn:
          'Unstable rAAA demands direct transfer to the hybrid OR or open vascular repair.',
      },
    ],
    strategyPromptFa:
      'استاندارد طلایی در بیمار rAAA با آناتومی مناسب برای کنترل فوری خونریزی و کاهش مرگ‌ومیر حین عمل چیست؟',
    strategyPromptEn:
      'In a ruptured AAA with suitable neck anatomy, what is the gold-standard immediate hemorrhage control and repair bundle?',
    strategyOptions: [
      {
        id: 'massive_transfusion_1_1_1_permissive_bp_and_emergent_evar_with_reboa_ready',
        isCorrect: true,
        labelFa:
          'پروتکل خون ۱:۱:۱ با هایپوتنشن مجاز + انتقال مستقیم به اتاق عمل هیبرید برای EVAR اورژانسی (و بالون آئورتیک REBOA/کلمپ سوپراسلیاک در کلاپس شدید) + پرهیز از اینتوباسیون تا لحظه آماده‌بودن پرپ جراحی',
        labelEn:
          'Balanced 1:1:1 transfusion with permissive SBP + direct hybrid OR transfer for emergent EVAR (with aortic occlusion balloon / REBOA ready) + deferring induction until prepped and draped',
        rationaleFa:
          'انتخاب طلایی! القای بیهوشی تون سمپاتیک عضلات شکم و رگ‌ها را ناگهان می‌اندازد؛ بنابراین بیمار همیشه پس از پرپ و درپ کامل و آماده‌بودن جراح اینتوبه می‌شود.',
        rationaleEn:
          'Gold standard! Anesthesia induction drops abdominal wall tamponade—prep and drape awake before induction and deploy EVAR/aortic balloon immediately.',
      },
      {
        id: 'intubate_immediately_in_triage_and_give_iv_streptokinase',
        isCorrect: false,
        labelFa:
          'اینتوباسیون فوری با پروپوفول دوز بالا در تریاژ و تزریق استرپتوکیناز',
        labelEn:
          'Immediate high-dose propofol intubation in triage plus IV streptokinase',
        rationaleFa:
          'پروپوفول پیش از پرپ جراحی فشار را به صفر می‌رساند و ترومبولیتیک بیمار را به خونریزی مرگبار می‌برد!',
        rationaleEn:
          'Pre-prep propofol abolishes sympathetic tone and thrombolysis causes catastrophic exsanguination!',
      },
      {
        id: 'iv_nitroprusside_and_observation_in_ward',
        isCorrect: false,
        labelFa:
          'شروع نیتروپروساید وریدی و بستری در بخش عادی',
        labelEn:
          'Start IV nitroprusside and admit to a general medical ward',
        rationaleFa:
          'نیتروپروساید بیمار در شوک هموراژیک را به ایست قلبی می‌رساند.',
        rationaleEn:
          'Vasodilators in hemorrhagic shock from rAAA cause immediate cardiovascular collapse.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان احیای محدود خون ۱:۱:۱ (حفظ SBP 78–94 بدون کندن لخته) و کنترل بالون/EVAR آئورت (کاهش لاکتات به ۱٫۲–۲٫۸)',
      modeLabelEn:
        'Dual Titration: Permissive 1:1:1 Resuscitation (SBP 78–94 mmHg) & Emergent REBOA / EVAR Seal (Lactate 1.2–2.8 mmol/L)',
      primaryMetricLabelFa: 'فشار سیستولیک ۱۲h',
      primaryMetricLabelEn: '12h Systolic BP',
      primaryMetricShort: 'SBP',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 50,
      primaryAxisMax: 135,
      primaryAxisMid: 92,
      baselinePrimaryMetric: 68,
      secondaryMetricLabelFa: 'لاکتات خلف صفاق ۱۲h',
      secondaryMetricLabelEn: '12h Serum Lactate',
      secondaryMetricShort: 'Lactate',
      secondaryMetricUnit: 'mmol/L',
      secondaryMetricDecimals: 1,
      secondaryAxisMin: 0.8,
      secondaryAxisMax: 8.5,
      secondaryAxisMid: 4.6,
      baselineSecondaryMetric: 7.2,
      clinicalIndexLabelFa: 'هموستاز آئورت شکمی',
      clinicalIndexLabelEn: 'Aortic Seal & BP',
      primaryControl: {
        labelFa: 'سرعت خون ۱:۱:۱ و احیای محدود',
        labelEn: 'Permissive 1:1:1 Transfusion Rate',
        unit: 'mL/h',
        min: 0,
        max: 1500,
        step: 50,
        initial: 0,
        targetMin: 450,
        targetMax: 750,
        optimal: 600,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'کنترل بالون آئورت و استنت EVAR',
        labelEn: 'REBOA / Emergent EVAR Seal',
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        initial: 0,
        targetMin: 75,
        targetMax: 95,
        optimal: 85,
        decimals: 0,
      },
      targetPrimaryMin: 78,
      targetPrimaryMax: 94,
      targetSecondaryMin: 1.2,
      targetSecondaryMax: 2.8,
      targetGoalFa:
        'تنظیم فشار سیستولیک در محدوده مجاز ۷۸–۹۴ mmHg و کاهش لاکتات به ۱٫۲–۲٫۸ mmol/L با خون ۱:۱:۱ (۴۵۰–۷۵۰ mL/h) و کنترل ۷۵–۹۵٪ EVAR',
      targetGoalEn:
        'Maintain permissive SBP at 78–94 mmHg and clear lactate to 1.2–2.8 mmol/L via 450–750 mL/h 1:1:1 transfusion and 75–95% EVAR seal',
      lowPrimaryNoteFa:
        'شوک هموراژیک پابرجاست (SBP < 78 mmHg)! تزریق متعادل خون ۱:۱:۱ (۴۵۰–۷۵۰ mL/h) و EVAR را تنظیم کنید.',
      lowPrimaryNoteEn:
        'Persistent hemorrhagic hypotension (SBP < 78 mmHg)! Titrate 1:1:1 blood products (450–750 mL/h) and EVAR control.',
      targetNoteFa:
        'پارگی آئورت شکمی مهار شد! هموستاز EVAR برقرار است، فشار سیستولیک بدون کندن لخته در ۷۸–۹۴ mmHg و لاکتات در حال پاکسازی است.',
      targetNoteEn:
        'rAAA sealed! Endovascular hemostasis achieved with permissive SBP 78–94 mmHg and clearing lactate.',
      highPrimaryNoteFa:
        'هشدار کندن لخته (Clot Pop-off! SBP > 94 mmHg)! تزریق بیش‌ازحد خون/مایع فشار را بالا برده و خونریزی را تشدید می‌کند.',
      highPrimaryNoteEn:
        'Clot pop-off hazard (SBP > 94 mmHg)! Over-resuscitation spikes hydrostatic pressure and worsens bleeding.',
      lowSecondaryNoteFa:
        'پاکسازی بیش‌ازحد خارج از بازه فیزیولوژیک.',
      lowSecondaryNoteEn:
        'Over-corrected clearance trajectory.',
      highSecondaryNoteFa:
        'اسیدوز ایسکمیک باقی مانده (Lactate > 2.8 mmol/L)! کنترل EVAR (۷۵–۹۵٪) و احیای متعادل را تکمیل کنید.',
      highSecondaryNoteEn:
        'Persistent shock lactate (Lactate > 2.8 mmol/L)! Advance EVAR seal (75–95%) and balanced blood support.',
      extraHazardNoteFa:
        'قید ایمنی هموراژی rAAA فعال شد! نرخ احیا بالای ۷۵۰ mL/h یا استنت خارج از ۷۵–۹۵٪ خطر خونریزی یا انسداد شریان کلیوی دارد.',
      extraHazardNoteEn:
        'rAAA safety guardrail! Resuscitation > 750 mL/h risks clot pop-off, while EVAR > 95% risks renal artery coverage.',
    },
    reassessmentPromptFa:
      '۱۲ ساعت پس از موفقیت EVAR در rAAA، بیمار دچار الیگوری، افزایش فشار پیک راه هوایی و فشار مثانه ۲۶ mmHg می‌شود. عارضه فوری چیست؟',
    reassessmentPromptEn:
      '12 hours after successful EVAR for rAAA, the patient develops oliguria, rising airway pressures, and bladder IAP of 26 mmHg. What is the urgent diagnosis & action?',
    reassessmentOptions: [
      {
        id: 'abdominal_compartment_syndrome_decompressive_laparotomy',
        isCorrect: true,
        labelFa:
          'سندرم کمپارتمان شکمی (ACS) ناشی از هماتوم حجیم خلف صفاق و ادم؛ نیازمند لاپاراتومی دکمپرسیو فوری برای نجات کلیه‌ها و روده',
        labelEn:
          'Abdominal Compartment Syndrome (ACS) from massive retroperitoneal hematoma + visceral edema; requires urgent decompressive laparotomy',
        rationaleFa:
          'دقیق است! با وجود ترمیم اندوواسکولار، هماتوم خلف صفاق همچنان فضا اشغال می‌کند و در ۲۰٪ موارد rAAA نیازمند باز کردن شکم است.',
        rationaleEn:
          'Exact! Even after EVAR seals the leak, retained retroperitoneal hematoma can trigger ACS requiring prompt surgical decompression.',
      },
      {
        id: 'push_high_dose_peep_and_120mg_furosemide_only',
        isCorrect: false,
        labelFa:
          'افزایش PEEP ونتیلاتور به ۱۸ و تزریق ۱۲۰ mg فوروزماید بدون باز کردن شکم',
        labelEn:
          'Increase PEEP to 18 cmH₂O and push IV furosemide 120 mg without decompression',
        rationaleFa:
          'PEEP بالا و دیورتیک در فشار شکمی ۲۶ mmHg بازگشت وریدی را صفر کرده و نارسایی کلیه را قطعی می‌کند!',
        rationaleEn:
          'High PEEP + loop diuretics abolish preload in ACS and worsen renal/mesenteric ischemia!',
      },
      {
        id: 'remove_foley_catheter_because_reading_is_artifact',
        isCorrect: false,
        labelFa:
          'خارج کردن سوند ادراری به دلیل خطای دستگاه فشارسنج',
        labelEn:
          'Remove the Foley catheter assuming measurement artifact',
        rationaleFa:
          'الیگوری + فشار راه هوایی بالا + IAP 26 mmHg تریاد کلاسیک ACS است و تأخیر در دکمپرسیون کشنده است.',
        rationaleEn:
          'Oliguria + high airway pressures + IAP 26 mmHg is classic ACS—delayed decompression is fatal.',
      },
    ],
    pearlFa:
      'قانون طلایی پارگی AAA: درد شکم/پهلو + سنکوپ ← POCUS فوری + هایپوتنشن مجاز (SBP 78–94) + خون ۱:۱:۱ + پرپ و درپ پیش از اینتوباسیون + EVAR/REBOA + پایش ACS پس از عمل.',
    pearlEn:
      'Ruptured AAA golden rule: flank pain + syncope → POCUS + permissive hypotension (SBP 78–94) + 1:1:1 blood + prep/drape before induction + EVAR/REBOA + post-op ACS monitoring.',
  },

  phlegmasia_cerulea_dolens: {
    id: 'phlegmasia_cerulea_dolens',
    code: 'VAS-05',
    index: 4,
    category: 'venous_thrombosis',
    primarySystem: 'circulatory',
    targetAnatomyId: 'vena_cava_veins',
    targetScale: 'meso',
    titleFa:
      'فلگمازیا سرولئا دولنس (DVT کلان ایلئوفمورال) و گانگرن وریدی (VenFlow 18% · Comp-P 36)',
    titleEn:
      'Phlegmasia Cerulea Dolens (Massive Iliofemoral DVT) & Venous Gangrene (VenFlow 18%, Comp-P 36)',
    subtitleFa:
      'هپارین فوری + ترومبولیز/ترومبکتومی مکانیکی کاتتری + بالا نگه داشتن اندام و رفع فشار کمپارتمان',
    subtitleEn:
      'Immediate IV UFH + Catheter-Directed Thrombolysis/Thrombectomy + Leg Elevation & Compartment Decompression',
    patientProfileFa:
      'بیمار ۵۶ ساله · بدخیمی لگنی · تورم دردناک و سیانوتیک کل پای چپ + تاول و کاهش نبض شریانی · VenFlow 18%',
    patientProfileEn:
      '56yo · Pelvic Malignancy · Massive Cyanotic Tense Left Leg + Bullae & Diminished Pedal Doppler · VenFlow 18%',
    clinicalSummaryFa:
      'بیمار ۵۶ ساله مبتلا به توده لگنی با درد شدید، تورم تنش‌دار و کبودی منتشر (سیانوز) تمام اندام تحتانی چپ از ران تا انگشتان، تاول‌های پوستی و ضعف سیگنال داپلر شریانی (فلگمازیا سرولئا دولنس — انسداد کامل بازگشت وریدی اصلی و کلترال) مراجعه کرده است. بازگشت وریدی ۱۸٪ و فشار کمپارتمان/وریدی ۳۶ mmHg است.',
    clinicalSummaryEn:
      'A 56-year-old with pelvic malignancy presents with severe pain, massive tense cyanotic swelling of the entire left lower extremity, cutaneous bullae, and diminished pedal arterial Doppler signals (Phlegmasia Cerulea Dolens). Iliofemoral venous outflow is 18% and compartment pressure is 36 mmHg.',
    telemetryValues: [
      {
        id: 'venflow',
        labelFa: 'بازگشت وریدی ایلئوفمورال',
        labelEn: 'Iliofemoral Venous Outflow',
        value: '18',
        unit: '%',
        reference: '74–94',
        status: 'critical',
      },
      {
        id: 'comp_p',
        labelFa: 'فشار کمپارتمان و وریدی',
        labelEn: 'Compartment / Venous Pressure',
        value: '36',
        unit: 'mmHg',
        reference: '10–18',
        status: 'critical',
      },
      {
        id: 'lactate',
        labelFa: 'لاکتات بافتی/وریدی',
        labelEn: 'Venous Lactate',
        value: '4.1',
        unit: 'mmol/L',
        reference: '<2.0',
        status: 'caution',
      },
      {
        id: 'limb_risk',
        labelFa: 'ریسک گانگرن وریدی',
        labelEn: 'Venous Gangrene Risk',
        value: 'High',
        unit: 'Limb',
        reference: 'Salvageable',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'چرا در فلگمازیا سرولئا دولنس با وجود سالم بودن اولیه سرخرگ، نبض شریانی پا ضعیف یا قطع شده و شوک هیپوولمیک رخ می‌دهد؟',
    interpretationPromptEn:
      'Why do pedal arterial pulses diminish and hypovolemic shock develop in Phlegmasia Cerulea Dolens even though the primary pathology is venous thrombosis?',
    interpretationOptions: [
      {
        id: 'massive_venous_hypertension_blocks_arterial_inflow_and_sequestrates_liters',
        isCorrect: true,
        labelFa:
          'انسداد کامل سیستم وریدی عمقی و سطحی فشار مویرگی-کمپارتمانی را بالاتر از فشار شریانی می‌برد (کلاپس جریان سرخرگی و گانگرن وریدی) و چندین لیتر مایع در پای متورم حبس می‌شود (شوک)',
        labelEn:
          'Complete deep and superficial venous occlusion spikes hydrostatic/compartment pressure above arterial inflow (causing secondary arterial ischemia/gangrene) while sequestering liters of fluid in the leg',
        rationaleFa:
          'دقیق است! برخلاف ایسکمی شریانی، در فلگمازیا سرولئا دولنس احیای مایع متعادل، بالا آوردن شدید پا و باز کردن سریع مسیر وریدی حیاتی است.',
        rationaleEn:
          'Exact! Fluid resuscitation, aggressive leg elevation, and urgent venous thrombus removal restore both outflow and arterial perfusion.',
      },
      {
        id: 'give_80mg_furosemide_and_keep_leg_dependent_below_bed',
        isCorrect: false,
        labelFa:
          'تزریق فوروزماید ۸۰ mg برای خشک کردن ورم پا و آویزان نگه داشتن پا به پایین تخت',
        labelEn:
          'Administer IV furosemide 80 mg to dehydrate the swollen leg and keep it hanging dependent',
        rationaleFa:
          'در فلگمازیا، دیورتیک بیمار با حبس مایع داخل پا را وارد شوک هیپوولمیک عمیق می‌کند و آویزان کردن پا فشار وریدی را بدتر می‌سازد!',
        rationaleEn:
          'Loop diuretics precipitate profound hypovolemic shock from third-spacing, and dependency worsens venous congestion!',
      },
      {
        id: 'diagnose_simple_cellulitis_and_treat_with_oral_cephalexin',
        isCorrect: false,
        labelFa:
          'تشخیص سلولیت ساده پوستی و ترخیص با آنتی‌بیوتیک خوراکی بدون سونوگرافی داپلر',
        labelEn:
          'Diagnose uncomplicated cellulitis and discharge on oral cephalexin without Doppler',
        rationaleFa:
          'تأخیر در باز کردن انسداد وریدی در فلگمازیا ظرف ساعات کوتاه منجر به گانگرن وریدی، قطع عضو و آمبولی کشنده ریه می‌شود.',
        rationaleEn:
          'Misdiagnosing PCD as cellulitis leads rapidly to venous gangrene, amputation, or fatal PE.',
      },
    ],
    strategyPromptFa:
      'کدام پروتکل فوری برای نجات اندام در فلگمازیا سرولئا دولنس بهترین است؟',
    strategyPromptEn:
      'Select the optimal limb-salvage emergency bundle for Phlegmasia Cerulea Dolens:',
    strategyOptions: [
      {
        id: 'immediate_ufh_fluids_steep_elevation_and_urgent_cdt_mechanical_thrombectomy',
        isCorrect: true,
        labelFa:
          'هپارین وریدی فوری (UFH) + احیای مایع + بالا آوردن اندام + ترومبکتومی مکانیکی یا ترومبولیز کاتتری اورژانس (CDT) + فاسیوتومی در صورت تداوم فشار کمپارتمان',
        labelEn:
          'Immediate IV UFH + fluid resuscitation + steep leg elevation + urgent catheter-directed thrombolysis (CDT) / mechanical thrombectomy + fasciotomy if compartment pressure stays elevated',
        rationaleFa:
          'انتخاب طلایی! باز کردن مستقیم لخته ایلئوفمورال با کاتتر فشار کمپارتمان را پایین آورده و خون‌رسانی شریانی را برمی‌گرداند.',
        rationaleEn:
          'Gold standard! Direct catheter-based thrombus removal restores iliofemoral outflow and prevents venous gangrene.',
      },
      {
        id: 'place_ivc_filter_alone_without_anticoagulation_or_thrombectomy',
        isCorrect: false,
        labelFa:
          'گذاشتن فیلتر IVC به تنهایی و قطع هپارین تا لخته خودبه‌خود حل شود',
        labelEn:
          'Insert an IVC filter alone and withhold anticoagulation or thrombectomy',
        rationaleFa:
          'فیلتر IVC بدون ضدانعقاد یا تخلیه لخته، فشار وریدی اندام را بدتر کرده و گانگرن وریدی را حتمی می‌سازد!',
        rationaleEn:
          'IVC filter alone without anticoagulation/thrombectomy exacerbates caval/iliofemoral stasis and seals venous gangrene!',
      },
      {
        id: 'apply_tight_thigh_high_compression_stockings_before_reperfusion',
        isCorrect: false,
        labelFa:
          'پوشاندن جوراب واریس بسیار تنگ در فاز حاد قبل از حل شدن لخته',
        labelEn:
          'Force tight high-compression stockings onto the cyanotic leg before clot removal',
        rationaleFa:
          'فشار خارجی روی پای دارای ایسکمی ثانویه شریانی و تاول‌های حاد جریان شریانی باقیمانده را کاملاً مسدود و پوست را نکروز می‌کند!',
        rationaleEn:
          'Tight compression in acute PCD abolishes tenuous arterial inflow and worsens skin necrosis!',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان هپارین + ترومبکتومی/ترومبولیز کاتتری (بازگشت وریدی ۷۴–۹۴٪) و بالا آوردن اندام + رفع فشار کمپارتمان (فشار ۱۰–۱۸ mmHg)',
      modeLabelEn:
        'Dual Titration: IV UFH + Catheter Thrombectomy/CDT (Venous Outflow 74–94%) & Leg Elevation / Compartment Relief (Comp-P 10–18 mmHg)',
      primaryMetricLabelFa: 'بازگشت وریدی ۱۲h',
      primaryMetricLabelEn: '12h Venous Outflow',
      primaryMetricShort: 'VenFlow',
      primaryMetricUnit: '%',
      primaryMetricDecimals: 0,
      primaryAxisMin: 10,
      primaryAxisMax: 100,
      primaryAxisMid: 55,
      baselinePrimaryMetric: 18,
      secondaryMetricLabelFa: 'فشار کمپارتمان ۱۲h',
      secondaryMetricLabelEn: '12h Compartment Pressure',
      secondaryMetricShort: 'Comp-P',
      secondaryMetricUnit: 'mmHg',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 6,
      secondaryAxisMax: 42,
      secondaryAxisMid: 24,
      baselineSecondaryMetric: 36,
      clinicalIndexLabelFa: 'رفع احتقان وریدی',
      clinicalIndexLabelEn: 'Iliofemoral Relief',
      primaryControl: {
        labelFa: 'هپارین + ترومبکتومی/ترومبولیز کاتتری',
        labelEn: 'IV UFH + CDT / Thrombectomy',
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        initial: 0,
        targetMin: 75,
        targetMax: 95,
        optimal: 85,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'بالا آوردن اندام و دکمپرسیون کمپارتمان',
        labelEn: 'Elevation & Compartment Relief',
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        initial: 0,
        targetMin: 70,
        targetMax: 95,
        optimal: 80,
        decimals: 0,
      },
      targetPrimaryMin: 74,
      targetPrimaryMax: 94,
      targetSecondaryMin: 10,
      targetSecondaryMax: 18,
      targetGoalFa:
        'بازگرداندن جریان وریدی به ۷۴–۹۴٪ و کاهش فشار کمپارتمان به ۱۰–۱۸ mmHg با ترومبکتومی/CDT ۷۵–۹۵٪ و بالا آوردن/دکمپرسیون ۷۰–۹۵٪',
      targetGoalEn:
        'Restore venous outflow to 74–94% and lower compartment pressure to 10–18 mmHg via 75–95% CDT/thrombectomy and 70–95% elevation/relief',
      lowPrimaryNoteFa:
        'انسداد شدید وریدی ادامه دارد (VenFlow < 74%)! ترومبکتومی کاتتری و هپارین را به ۷۵–۹۵٪ برسانید.',
      lowPrimaryNoteEn:
        'Persistent iliofemoral obstruction (VenFlow < 74%)! Advance CDT/thrombectomy & UFH to 75–95%.',
      targetNoteFa:
        'بازگشت وریدی ایلئوفمورال برقرار شد! سیانوز و تورم پا فروکش کرده و جریان شریانی پا با فشار کمپارتمان ایمن برگشته است.',
      targetNoteEn:
        'Iliofemoral venous outflow restored! Cyanosis is clearing and arterial pedal signals recovered with safe compartment pressures.',
      highPrimaryNoteFa:
        'دوز افراطی ترومبولیتیک (>۹۵٪) خطر خونریزی داخل جمجمه یا خلف صفاق را بالا می‌برد!',
      highPrimaryNoteEn:
        'Excessive thrombolysis (>95%) spikes major retroperitoneal or intracranial bleeding risk!',
      lowSecondaryNoteFa:
        'کاهش بیش‌ازحد فشار پرشدگی بدون حمایت همودینامیک.',
      lowSecondaryNoteEn:
        'Excessive pressure drop without hemodynamic volume check.',
      highSecondaryNoteFa:
        'فشار کمپارتمان و احتقان وریدی هنوز بالاست (Comp-P > 18 mmHg)! بالا آوردن اندام و رفع فشار (۷۰–۹۵٪) را تنظیم کنید.',
      highSecondaryNoteEn:
        'Compartment hypertension persists (Comp-P > 18 mmHg)! Titrate elevation & compartment decompression to 70–95%.',
      extraHazardNoteFa:
        'قید ایمنی انعقاد-ترومبولیز فعال شد! CDT بالای ۹۵٪ خطر خونریزی ماژور و دکمپرسیون < ۷۰٪ ریسک گانگرن وریدی دارد.',
      extraHazardNoteEn:
        'Thrombolysis guardrail! Keep CDT/thrombectomy 75–95% and elevation/decompression 70–95%.',
    },
    reassessmentPromptFa:
      'پس از تخلیه لخته ایلئوفمورال با کاتتر در پای چپ، ونوگرافی باقی‌مانده تنگی شدید ورید ایلیاک مشترک چپ زیر شریان ایلیاک مشترک راست (سندرم May-Thurner) را نشان می‌دهد. گام نهایی پیشگیری از عود چیست؟',
    reassessmentPromptEn:
      'Post-thrombectomy venography reveals severe focal compression of the left common iliac vein beneath the right common iliac artery (May-Thurner syndrome). What is the definitive next step?',
    reassessmentOptions: [
      {
        id: 'iliac_vein_stenting_plus_therapeutic_anticoagulation',
        isCorrect: true,
        labelFa:
          'استنت‌گذاری ورید ایلیاک مشترک چپ (رفع فشردگی مکانیکی May-Thurner) همراه با تداوم درمان ضدانعقاد (مبتنی بر LMWH/DOAC در بدخیمی)',
        labelEn:
          'Left common iliac vein stenting (relieving May-Thurner mechanical compression) plus continued therapeutic anticoagulation (LMWH/DOAC for malignancy)',
        rationaleFa:
          'دقیق است! در سندرم May-Thurner بدون استنت وریدی، ترومبوز مجدد ورید ایلیاک تقریباً قطعی است.',
        rationaleEn:
          'Exact! Stenting the compressed iliac vein prevents rapid recurrent iliofemoral thrombosis in May-Thurner anatomy.',
      },
      {
        id: 'stop_anticoagulation_immediately_and_discharge',
        isCorrect: false,
        labelFa:
          'قطع فوری ضدانعقاد پس از پایان عمل و ترخیص بدون استنت',
        labelEn:
          'Stop anticoagulation immediately and discharge without stenting',
        rationaleFa:
          'با وجود توده بدخیمی و تنگی مکانیکی May-Thurner، رگ ظرف ۲۴ ساعت مجدداً ترومبوز می‌شود.',
        rationaleEn:
          'Without stenting and cancer-associated anticoagulation, the iliac vein re-thromboses rapidly.',
      },
      {
        id: 'ligate_the_left_common_iliac_vein_surgically',
        isCorrect: false,
        labelFa:
          'بستن کامل ورید ایلیاک مشترک چپ با جراحی',
        labelEn:
          'Surgically ligate the left common iliac vein',
        rationaleFa:
          'بستن ورید اصلی بازگشت، فلگمازیا و گانگرن وریدی را بلافاصله برمی‌گرداند!',
        rationaleEn:
          'Ligating the primary venous outflow immediately recreates venous gangrene!',
      },
    ],
    pearlFa:
      'قانون طلایی فلگمازیا سرولئا دولنس: پای متورم کبود با ضعف نبض ← منع دیورتیک و جوراب تنگ + هپارین و مایع فوری + بالا آوردن اندام + ترومبکتومی/CDT + استنت در May-Thurner.',
    pearlEn:
      'Phlegmasia cerulea dolens golden rule: cyanotic tense leg with diminished pulses → NO diuretics/tight wraps + immediate UFH/fluids + steep elevation + CDT/thrombectomy + stent if May-Thurner.',
  },
};

export const VASCULAR_EMERGENCIES_CASE_LIST: readonly VascularEmergenciesCaseSpec[] =
  VASCULAR_EMERGENCIES_CASE_IDS.map((id) => VASCULAR_EMERGENCIES_CASES[id]);

export function getVascularEmergenciesCaseSpec(
  caseId: VascularEmergenciesCaseId,
): VascularEmergenciesCaseSpec {
  return VASCULAR_EMERGENCIES_CASES[caseId];
}

export function createInitialClinicalVascularEmergenciesState(): ClinicalVascularEmergenciesState {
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
  ctrl: VascularEmergenciesControlSpec,
  rawValue: number,
): number {
  const safe = Number.isFinite(rawValue) ? rawValue : ctrl.initial;
  const clamped = Math.max(ctrl.min, Math.min(ctrl.max, safe));
  const stepped =
    ctrl.min + Math.round((clamped - ctrl.min) / ctrl.step) * ctrl.step;
  return roundTo(Math.max(ctrl.min, Math.min(ctrl.max, stepped)), ctrl.decimals);
}

export function simulateVascularEmergenciesTelemetry(
  spec: VascularEmergenciesCaseSpec,
  rawPrimary: number,
  rawSecondary: number,
): VascularEmergenciesTelemetrySimulation {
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

  if (spec.id === 'acute_aortic_dissection') {
    // Primary: IV Esmolol (0..300 mcg/kg/min, opt 160)
    // Secondary: IV Nicardipine (0..15 mg/h, opt 7.5)
    const betaDrop =
      primaryControlValue <= 160
        ? (primaryControlValue / 160) * 58
        : 58 + Math.min(80, primaryControlValue - 160) * 0.1;
    const unopposedReflex =
      secondaryControlValue > 2.5 && primaryControlValue < 80
        ? ((80 - primaryControlValue) / 80) * secondaryControlValue * 2.4
        : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(40, Math.min(130, 116 - betaDrop + unopposedReflex)),
      0,
    );
    // At opt (160, 7.5): 116 - 58 + 0 = 58 bpm (target 52–62)

    const nicardipineDrop =
      secondaryControlValue <= 7.5
        ? (secondaryControlValue / 7.5) * 82
        : 82 + (secondaryControlValue - 7.5) * 3.8;
    const betaSbpDrop = Math.min(200, primaryControlValue) * 0.1375;

    predictedSecondaryMetric = roundTo(
      Math.max(80, Math.min(225, 214 - nicardipineDrop - betaSbpDrop)),
      0,
    );
    // At opt (160, 7.5): 214 - 82 - 22 = 110 mmHg (target 100–118)

    const unopposedVasodilator =
      secondaryControlValue > 2.5 && primaryControlValue < 80;

    clinicalIndexText = unopposedVasodilator
      ? 'REFLEX dP/dt SHEAR!'
      : predictedPrimaryMetric < 52
        ? 'SEVERE BRADYCARDIA!'
        : predictedPrimaryMetric > 62
          ? 'HIGH dP/dt SHEAR!'
          : predictedSecondaryMetric < 100
            ? 'MALPERFUSION RISK!'
            : predictedSecondaryMetric > 118
              ? 'HYPERTENSIVE TEAR!'
              : 'Anti-Impulse Locked';

    extraHazard =
      primaryControlValue < 120 ||
      primaryControlValue > 200 ||
      secondaryControlValue < 5.0 ||
      secondaryControlValue > 10.5 ||
      unopposedVasodilator;
  } else if (spec.id === 'acute_mesenteric_ischemia') {
    // Primary: IV UFH + SMA Revascularization (0..100%, opt 85)
    // Secondary: Balanced Fluid & Papaverine (0..300 mL/h, opt 200)
    const revascGain =
      primaryControlValue <= 85
        ? (primaryControlValue / 85) * 44
        : 44 - Math.max(0, primaryControlValue - 95) * 1.4;
    const flowGain =
      secondaryControlValue <= 200
        ? (secondaryControlValue / 200) * 10
        : 10 - Math.max(0, secondaryControlValue - 250) * 0.14;

    predictedPrimaryMetric = roundTo(
      Math.max(20, Math.min(100, 32 + revascGain + flowGain)),
      0,
    );
    // At opt (85, 200): 32 + 44 + 10 = 86% (target 76–95)

    const revascClearance = (Math.min(95, primaryControlValue) / 85) * 4.0;
    const fluidClearance =
      secondaryControlValue <= 225
        ? (secondaryControlValue / 200) * 1.1
        : 1.24 - (secondaryControlValue - 225) * 0.012;

    predictedSecondaryMetric = roundTo(
      Math.max(
        0.5,
        Math.min(8.0, 6.8 - revascClearance - fluidClearance),
      ),
      1,
    );
    // At opt (85, 200): 6.8 - 4.0 - 1.1 = 1.7 mmol/L (target 1.0–2.3)

    clinicalIndexText =
      secondaryControlValue > 250
        ? 'BOWEL EDEMA / ACS!'
        : primaryControlValue > 95
          ? 'DISTAL EMBOLI RISK!'
          : predictedPrimaryMetric < 76
            ? 'BOWEL ISCHEMIA!'
            : predictedSecondaryMetric > 2.3
              ? 'LACTIC ACIDOSIS!'
              : 'SMA Flow Salvaged';

    extraHazard =
      primaryControlValue < 75 ||
      primaryControlValue > 95 ||
      secondaryControlValue < 150 ||
      secondaryControlValue > 250;
  } else if (spec.id === 'acute_limb_ischemia_rutherford') {
    // Primary: IV UFH + Fogarty Embolectomy (0..100%, opt 85)
    // Secondary: 4-Compartment Fasciotomy & Alkaline Guard (0..100%, opt 80)
    const reperfusionGain =
      primaryControlValue <= 85
        ? (primaryControlValue / 85) * 52
        : 52 + (primaryControlValue - 85) * 0.2;
    const fasciotomySupport =
      (Math.min(95, secondaryControlValue) / 80) * 6;
    const compartmentPenalty =
      primaryControlValue > 50 && secondaryControlValue < 65
        ? (65 - secondaryControlValue) * 0.45
        : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(
        15,
        Math.min(100, 28 + reperfusionGain + fasciotomySupport - compartmentPenalty),
      ),
      0,
    );
    // At opt (85, 80): 28 + 52 + 6 - 0 = 86% (target 75–95)

    const washoutLoad = (primaryControlValue / 85) * 1.4;
    const alkalineClearance = (secondaryControlValue / 80) * 1.7;

    predictedSecondaryMetric = roundTo(
      Math.max(3.0, Math.min(7.5, 4.6 + washoutLoad - alkalineClearance)),
      1,
    );
    // At opt (85, 80): 4.6 + 1.4 - 1.7 = 4.3 mEq/L (target 3.8–4.9)

    clinicalIndexText =
      primaryControlValue > 50 && secondaryControlValue < 65
        ? 'REPERFUSION K⁺ SURGE!'
        : primaryControlValue > 95
          ? 'INTIMAL INJURY!'
          : predictedPrimaryMetric < 75
            ? 'LIMB THREATENED!'
            : predictedSecondaryMetric > 4.9
              ? 'HYPERKALEMIA RISK!'
              : 'Limb & Rhythm Safe';

    extraHazard =
      primaryControlValue < 75 ||
      primaryControlValue > 95 ||
      secondaryControlValue < 70 ||
      secondaryControlValue > 95;
  } else if (spec.id === 'ruptured_abdominal_aortic_aneurysm') {
    // Primary: Permissive 1:1:1 Transfusion Rate (0..1500 mL/h, opt 600)
    // Secondary: REBOA / Emergent EVAR Seal (0..100%, opt 85)
    const fluidSbp =
      primaryControlValue <= 600
        ? (primaryControlValue / 600) * 12
        : 12 + (primaryControlValue - 600) * 0.032;
    const evarSbp = (Math.min(95, secondaryControlValue) / 85) * 6;

    predictedPrimaryMetric = roundTo(
      Math.max(50, Math.min(135, 68 + fluidSbp + evarSbp)),
      0,
    );
    // At opt (600, 85): 68 + 12 + 6 = 86 mmHg (target 78–94)

    const evarClearance = (Math.min(95, secondaryControlValue) / 85) * 4.2;
    const balancedPerfusionClearance =
      primaryControlValue <= 700
        ? (primaryControlValue / 600) * 1.0
        : 1.17 - (primaryControlValue - 700) * 0.0045;

    predictedSecondaryMetric = roundTo(
      Math.max(
        0.8,
        Math.min(8.5, 7.2 - evarClearance - balancedPerfusionClearance),
      ),
      1,
    );
    // At opt (600, 85): 7.2 - 4.2 - 1.0 = 2.0 mmol/L (target 1.2–2.8)

    clinicalIndexText =
      primaryControlValue > 750 || predictedPrimaryMetric > 94
        ? 'CLOT POP-OFF BLEED!'
        : secondaryControlValue > 95
          ? 'RENAL COVERAGE RISK!'
          : predictedPrimaryMetric < 78
            ? 'HEMORRHAGIC SHOCK!'
            : predictedSecondaryMetric > 2.8
              ? 'SHOCK LACTATE!'
              : 'rAAA Sealed Safely';

    extraHazard =
      primaryControlValue < 450 ||
      primaryControlValue > 750 ||
      secondaryControlValue < 75 ||
      secondaryControlValue > 95;
  } else {
    // phlegmasia_cerulea_dolens
    // Primary: IV UFH + CDT / Thrombectomy (0..100%, opt 85)
    // Secondary: Elevation & Compartment Relief (0..100%, opt 80)
    const cdtPatencyGain =
      primaryControlValue <= 85
        ? (primaryControlValue / 85) * 58
        : 58 + (primaryControlValue - 85) * 0.1;
    const elevationSupport =
      (Math.min(95, secondaryControlValue) / 80) * 8;
    const bleedingPenalty =
      primaryControlValue > 95 ? (primaryControlValue - 95) * 1.6 : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(
        10,
        Math.min(100, 18 + cdtPatencyGain + elevationSupport - bleedingPenalty),
      ),
      0,
    );
    // At opt (85, 80): 18 + 58 + 8 = 84% (target 74–94)

    const outflowDrop = (Math.min(95, primaryControlValue) / 85) * 14;
    const decompressionDrop =
      (Math.min(95, secondaryControlValue) / 80) * 8;

    predictedSecondaryMetric = roundTo(
      Math.max(6, Math.min(42, 36 - outflowDrop - decompressionDrop)),
      0,
    );
    // At opt (85, 80): 36 - 14 - 8 = 14 mmHg (target 10–18)

    clinicalIndexText =
      primaryControlValue > 95
        ? 'LYTIC BLEED RISK!'
        : secondaryControlValue < 70
          ? 'COMPARTMENT CRISIS!'
          : predictedPrimaryMetric < 74
            ? 'VENOUS GANGRENE!'
            : predictedSecondaryMetric > 18
              ? 'HIGH VENOUS TENSION!'
              : 'Outflow Decompressed';

    extraHazard =
      primaryControlValue < 75 ||
      primaryControlValue > 95 ||
      secondaryControlValue < 70 ||
      secondaryControlValue > 95;
  }

  let primaryZone: VasPrimaryZone = 'target';
  if (predictedPrimaryMetric < spec.titration.targetPrimaryMin) {
    primaryZone = 'low_hazard';
  } else if (predictedPrimaryMetric > spec.titration.targetPrimaryMax) {
    primaryZone = 'high_hazard';
  }

  let secondaryZone: VasSecondaryZone = 'target';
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

export function openVascularEmergenciesCase(
  state: ClinicalVascularEmergenciesState,
  caseId: VascularEmergenciesCaseId,
): ClinicalVascularEmergenciesState {
  const spec = getVascularEmergenciesCaseSpec(caseId);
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

export function submitVascularEmergenciesInterpretation(
  state: ClinicalVascularEmergenciesState,
  optionId: string,
): ClinicalVascularEmergenciesState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getVascularEmergenciesCaseSpec(run.caseId);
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

export function submitVascularEmergenciesStrategy(
  state: ClinicalVascularEmergenciesState,
  optionId: string,
): ClinicalVascularEmergenciesState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getVascularEmergenciesCaseSpec(run.caseId);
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

export function setVascularEmergenciesPrimary(
  state: ClinicalVascularEmergenciesState,
  rawValue: number,
): ClinicalVascularEmergenciesState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getVascularEmergenciesCaseSpec(run.caseId);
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

export function setVascularEmergenciesSecondary(
  state: ClinicalVascularEmergenciesState,
  rawValue: number,
): ClinicalVascularEmergenciesState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getVascularEmergenciesCaseSpec(run.caseId);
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

export function selectVascularEmergenciesReassessment(
  state: ClinicalVascularEmergenciesState,
  optionId: string,
): ClinicalVascularEmergenciesState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getVascularEmergenciesCaseSpec(run.caseId);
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

export function submitVascularEmergenciesStabilization(
  state: ClinicalVascularEmergenciesState,
): ClinicalVascularEmergenciesState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }

  const spec = getVascularEmergenciesCaseSpec(run.caseId);
  const sim = simulateVascularEmergenciesTelemetry(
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
          'هر دو کانال عروقی و همودینامیک در محدوده ایمن تثبیت شدند! پیش از ثبت نهایی، اقدام پیگیری بالینی را انتخاب کنید.',
        feedbackEn:
          'Both vascular telemetry channels are inside the safe window! Select the bedside follow-up action before confirming.',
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

  const result: VascularEmergenciesCaseResult = {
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
  const mergedBest: VascularEmergenciesCaseResult =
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

export function tickVascularEmergenciesCase(
  state: ClinicalVascularEmergenciesState,
  deltaSeconds: number,
): ClinicalVascularEmergenciesState {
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

export function returnToVascularEmergenciesHub(
  state: ClinicalVascularEmergenciesState,
): ClinicalVascularEmergenciesState {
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

export function openVascularEmergenciesCompleteView(
  state: ClinicalVascularEmergenciesState,
): ClinicalVascularEmergenciesState {
  const summary = computeClinicalVascularEmergenciesSummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalVascularEmergenciesSummary(
  state: ClinicalVascularEmergenciesState,
): ClinicalVascularEmergenciesSummary {
  const totalCases = VASCULAR_EMERGENCIES_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let stabPrecSum = 0;

  for (const id of VASCULAR_EMERGENCIES_CASE_IDS) {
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

  let rank: VascularEmergenciesRank = 'vascular_intern';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'chief_vascular_surgery';
  } else if (isComplete && totalStars >= 11) {
    rank = 'aortic_intensivist';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'vascular_fellow';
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
