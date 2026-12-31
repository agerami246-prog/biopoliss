import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const CRITICAL_CARE_MODS_CASE_IDS = [
  'refractory_cardiogenic_va_ecmo',
  'severe_ards_vv_ecmo',
  'post_cardiac_arrest_ttm',
  'septic_mods_crrt_citrate',
  'neurogenic_donor_optimization',
] as const;

export type CriticalCareModsCaseId =
  (typeof CRITICAL_CARE_MODS_CASE_IDS)[number];

export type CriticalCareModsCategory =
  | 'ecmo_life_support'
  | 'resuscitation_pcas'
  | 'mods_crrt'
  | 'donor_neurogenic';

export type CriticalCareModsFilterCategory = 'all' | CriticalCareModsCategory;

export type CriticalCareModsView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type CriticalCareModsStep =
  | 'interpretation'
  | 'strategy'
  | 'stabilization';

export type CriticalCarePrimaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type CriticalCareSecondaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type CriticalCareModsRank =
  | 'critical_care_intern'
  | 'ecmo_fellow'
  | 'resuscitation_director'
  | 'master_critical_care_fellow';

export interface CriticalCareTelemetryMetric {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface CriticalCareOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface CriticalCareControlSpec {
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

export interface CriticalCareTitrationSpec {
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
  primaryControl: CriticalCareControlSpec;
  secondaryControl: CriticalCareControlSpec;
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

export interface CriticalCareModsCaseSpec {
  id: CriticalCareModsCaseId;
  code: string;
  index: number;
  category: CriticalCareModsCategory;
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
  telemetryValues: readonly CriticalCareTelemetryMetric[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly CriticalCareOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly CriticalCareOptionSpec[];
  titration: CriticalCareTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly CriticalCareOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActiveCriticalCareModsRun {
  caseId: CriticalCareModsCaseId;
  step: CriticalCareModsStep;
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

export interface CriticalCareModsCaseResult {
  caseId: CriticalCareModsCaseId;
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

export interface ClinicalCriticalCareModsState {
  view: CriticalCareModsView;
  activeCaseId: CriticalCareModsCaseId | null;
  activeRun: ActiveCriticalCareModsRun | null;
  lastResult: CriticalCareModsCaseResult | null;
  caseResults: Partial<
    Record<CriticalCareModsCaseId, CriticalCareModsCaseResult>
  >;
}

export interface ClinicalCriticalCareModsSummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageStabilizationPrecision: number;
  rank: CriticalCareModsRank;
}

export interface CriticalCareTelemetrySimulation {
  primaryControlValue: number;
  secondaryControlValue: number;
  predictedPrimaryMetric: number;
  predictedSecondaryMetric: number;
  clinicalIndexText: string;
  primaryZone: CriticalCarePrimaryZone;
  secondaryZone: CriticalCareSecondaryZone;
  extraHazard: boolean;
  patientUnstable: boolean;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  primaryPoints: readonly { h: number; value: number }[];
  secondaryPoints: readonly { h: number; value: number }[];
}

export const CRITICAL_CARE_MODS_CASES: Record<
  CriticalCareModsCaseId,
  CriticalCareModsCaseSpec
> = {
  refractory_cardiogenic_va_ecmo: {
    id: 'refractory_cardiogenic_va_ecmo',
    code: 'CC-01',
    index: 0,
    category: 'ecmo_life_support',
    primarySystem: 'circulatory',
    targetAnatomyId: 'heart',
    targetScale: 'macro',
    titleFa:
      'شوک کاردیوژنیک انکساری و اکموی وریدی-شریانی (VA-ECMO) — ونتینگ بطن چپ و مهار سندرم هارلکین (CI 1.3 · PCWP 26)',
    titleEn:
      'Refractory Cardiogenic Shock on VA-ECMO — LV Venting & Harlequin Syndrome Differential Hypoxemia Guard (CI 1.3, PCWP 26)',
    subtitleFa:
      'کانولاسیون فمورال VA-ECMO + ونتینگ فوری بطن چپ با ایمپلا (ECPELLA) + تیتراسیون فلوی خون و گاز با پایش پرفیوژن مغزی شریان رادیال راست',
    subtitleEn:
      'Femoral VA-ECMO + Immediate LV Venting (ECPELLA Protocol) + Blood Flow & Right Radial ABG Titration to Prevent Harlequin Hypoxemia',
    patientProfileFa:
      'مرد ۵۲ ساله · انفارکتوس گسترده قدامی STEMI با کسر تخلیه ۱۵٪ · شوک انکساری با دوز بالای نوراپی‌نفرین/دوبوتامین · لاکتات 6.4 · ادم ریوی شدید',
    patientProfileEn:
      '52yo Male · Post-STEMI Fulminant Cardiogenic Shock · LVEF 15% · High-Dose Norepi/Dobutamine · Lactate 6.4 · Severe Pulmonary Edema',
    clinicalSummaryFa:
      'بیمار ۵۲ ساله متعاقب انفارکتوس حاد قدامی با وجود دو اینوتروپ دچار شوک کاردیوژنیک پیشرونده با ایندکس قلبی ۱٫۳ L/min/m² و فشار گوه ریوی ۲۶ mmHg شده است. پس از استقرار VA-ECMO فمورال، افترلود معکوس شریانی اکمو سبب اتساع شدید بطن چپ، باز نشدن دریچه آئورت و خطر سندرم هارلکین (هیپوکسمی سر و دست راست) شده است.',
    clinicalSummaryEn:
      'A 52-year-old male post-STEMI develops refractory cardiogenic shock with cardiac index 1.3 L/min/m² and PCWP 26 mmHg despite dual inotropes. Peripheral VA-ECMO is initiated; retrograde arterial flow causes severe LV afterload/distension, aortic valve closure, and differential hypoxemia (Harlequin/North-South syndrome).',
    telemetryValues: [
      {
        id: 'ci',
        labelFa: 'ایندکس قلبی (CI)',
        labelEn: 'Cardiac Index (CI)',
        value: '1.3',
        unit: 'L/min/m²',
        reference: '2.4–3.8',
        status: 'critical',
      },
      {
        id: 'pcwp',
        labelFa: 'فشار گوه مویرگی ریه (PCWP)',
        labelEn: 'Pulmonary Capillary Wedge (PCWP)',
        value: '26',
        unit: 'mmHg',
        reference: '8–14',
        status: 'critical',
      },
      {
        id: 'map',
        labelFa: 'فشار شریانی متوسط (MAP)',
        labelEn: 'Mean Arterial Pressure (MAP)',
        value: '54',
        unit: 'mmHg',
        reference: '65–85',
        status: 'critical',
      },
      {
        id: 'r_radial_spo2',
        labelFa: 'اشباع اکسیژن رادیال راست (مغز)',
        labelEn: 'Right Radial SpO₂ (Cerebral)',
        value: '78',
        unit: '%',
        reference: '92–98',
        status: 'critical',
      },
      {
        id: 'lactate',
        labelFa: 'لاکتات شریانی',
        labelEn: 'Serum Lactate',
        value: '6.4',
        unit: 'mmol/L',
        reference: '0.6–1.8',
        status: 'critical',
      },
      {
        id: 'ecmo_flow',
        labelFa: 'جریان پمپ اکمو',
        labelEn: 'ECMO Blood Flow',
        value: '2.2',
        unit: 'L/min',
        reference: '3.8–4.8',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'مکانیسم پاتوفیزیولوژیک اولیه بروز ادم ریوی برق‌آسا و هیپوکسمی مغزی (دست راست) در این بیمار تحت اکموی فمورال VA-ECMO چیست؟',
    interpretationPromptEn:
      'What is the primary pathophysiologic mechanism of fulminant pulmonary edema and right-radial cerebral hypoxemia following femoral VA-ECMO?',
    interpretationOptions: [
      {
        id: 'retrograde_afterload_harlequin',
        isCorrect: true,
        labelFa:
          'افترلود معکوس شریانی اکمو مانع تخلیه بطن چپ شده و فشار دیاستولی را بالا می‌برد؛ خون بدون اکسیژن ریه معیوب توسط قلب بومی به شریان براکیوسفالیک رانده می‌شود (سندرم نورث-سوت/هارلکین)',
        labelEn:
          'Retrograde arterial ECMO flow increases LV afterload causing severe LV distension/stasis, while stunned LV ejects poorly oxygenated blood into the brachiocephalic trunk, creating differential hypoxemia',
        rationaleFa:
          'کاملاً درست است. در اکموی فمورال، ورود پرفشار خون خلاف جهت به آئورت مانع باز شدن دریچه آئورت و سبب اتساع حاد بطن چپ، افزایش فشار گوه ریه و ادم حاد می‌شود. همزمان اگر ریه‌ها معیوب باشند، خروجی قلب ضعیف خون هیپوکسیک را به مغز و دست راست می‌فرستد در حالی که نیمه تحتانی بدن با خون اکمو پرفیوز می‌شود.',
        rationaleEn:
          'Precisely correct. Femoral VA-ECMO sends retrograde blood up the aorta, increasing LV afterload to the point where the aortic valve stays closed, causing massive LV distension, thrombus risk, and alveolar flooding. Simultaneously, poorly oxygenated blood from damaged native lungs perfuses the coronaries and right brachiocephalic artery (Harlequin syndrome).',
      },
      {
        id: 'hypovolemic_tamponade',
        isCorrect: false,
        labelFa:
          'هیپوولمی شدید ناشی از نشت مویرگی با کلاپس وریدی و تمپوناد حاد پریکارد',
        labelEn:
          'Severe hypovolemia from capillary leak causing venous collapse and acute pericardial tamponade',
        rationaleFa:
          'نادرست است؛ فشار PCWP برابر ۲۶ نشان‌دهنده احتقان شدید و افزایش فشار پرشدگی بطن چپ است، نه هیپوولمی.',
        rationaleEn:
          'Incorrect. A PCWP of 26 mmHg reflects massive left heart volume/pressure overload, not hypovolemia.',
      },
      {
        id: 'vasodilatory_septic_collapse',
        isCorrect: false,
        labelFa:
          'شوک وازوپلاژیک ناشی از عفونت کاتتر با کاهش مقاومت سیستمیک و فلوی برگشتی',
        labelEn:
          'Vasoplegic shock from acute catheter sepsis with drop in systemic vascular resistance and circuit backflow',
        rationaleFa:
          'نادرست است؛ سپسیس کاتتر در لحظه شروع اکمو علت افزایش بار ناگهانی بطن چپ و تفاوت اکسیژن‌رسانی دست راست نیست.',
        rationaleEn:
          'Incorrect. Catheter sepsis does not explain acute retrograde LV distension or differential upper/lower body oxygenation.',
      },
      {
        id: 'systemic_air_embolism',
        isCorrect: false,
        labelFa:
          'آمبولی حاد هوایی در کانول وریدی منجر به بلوک کامل خروجی بطن راست',
        labelEn:
          'Acute massive air embolism in the venous cannula causing complete right ventricular outflow block',
        rationaleFa:
          'نادرست است؛ آمبولی هوا در کانول وریدی موجب قطع ناگهانی مدار و کاویتاسیون می‌شود، نه اتساع تدریجی بطن چپ و پرفیوژن افتراقی.',
        rationaleEn:
          'Incorrect. Massive venous air creates circuit chatter and cavitation, not retrograde LV afterload distension and Harlequin physiology.',
      },
    ],
    strategyPromptFa:
      'بسته نجات فوری برای تخلیه بطن چپ (LV Unloading) و رفع هیپوکسمی مغزی در این بیمار کدام است؟',
    strategyPromptEn:
      'What is the emergent salvage bundle to decompress the left ventricle and correct cerebral differential hypoxemia?',
    strategyOptions: [
      {
        id: 'ecpella_impella_distal_perfusion',
        isCorrect: true,
        labelFa:
          'ونتینگ فوری بطن چپ با پمپ میکروآگزیال ایمپلا (پروتکل ECPELLA) یا سپتوستومی + کاتتر پرفیوژن دیستال شریان فمورال + تنظیم اکسیژناسیون ریوی یا تبدیل به VAV-ECMO',
        labelEn:
          'Immediate mechanical LV unloading via microaxial pump (Impella / ECPELLA protocol) or atrial septostomy + distal femoral perfusion cannula + pulmonary recruitment or VAV-ECMO conversion',
        rationaleFa:
          'کاملاً درست است. پروتکل ECPELLA مستقیماً خون بطن چپ را به آئورت هدایت کرده، PCWP را از ۲۶ به زیر ۱۶ رسانده و از ترومبوز بطنی پیشگیری می‌کند. کاتتر پرفیوژن دیستال مانع ایسکمی پای کانوله شده و مانیتورینگ شریان رادیال راست سلامت مغز را تضمین می‌کند.',
        rationaleEn:
          'Precisely correct. Mechanical venting via an Impella (ECPELLA) actively clears the left ventricle into the ascending aorta, dropping PCWP below 16 mmHg, opening the aortic valve, and venting pulmonary edema. A distal perfusion catheter prevents leg ischemia and right radial monitoring guides VAV conversion if Harlequin syndrome persists.',
      },
      {
        id: 'high_dose_phenylephrine_only',
        isCorrect: false,
        labelFa:
          'افزایش دوز فنیل‌افرین جهت بالا بردن مقاومت عروقی و متوقف کردن اینوتروپ‌ها',
        labelEn:
          'High-dose phenylephrine to raise systemic vascular resistance and completely stop all inotropes',
        rationaleFa:
          'نادرست و مرگبار؛ افزایش افترلود با فنیل‌افرین فشار بطن چپ را بیشتر کرده و خروجی قلب را کاملاً مسدود می‌کند.',
        rationaleEn:
          'Dangerous error. Phenylephrine drastically increases SVR, worsens LV distension, and solidifies aortic valve closure.',
      },
      {
        id: 'rapid_crystalloid_bolus_3l',
        isCorrect: false,
        labelFa:
          'تزریق سریع ۳ لیتر نرمال سالین برای بالا بردن حجم و پر کردن کانولای شریانی',
        labelEn:
          'Rapid infusion of 3 L normal saline to expand circulating volume and fill the arterial cannula',
        rationaleFa:
          'نادرست و خطرناک؛ بیمار دارای ادم ریوی شدید و PCWP برابر ۲۶ است و بولوس مایع منجر به نارسایی حاد احتقانی و آسفکسی می‌شود.',
        rationaleEn:
          'Lethal error. The patient has florid pulmonary edema and PCWP 26; crystalloid loading triggers fatal alveolar drowning.',
      },
      {
        id: 'immediate_decannulation',
        isCorrect: false,
        labelFa:
          'خروج فوری کانولاهای اکمو در بالین و تکیه صرف بر شوک الکتریکی متناوب',
        labelEn:
          'Immediate bedside decannulation and reliance solely on intermittent synchronized cardioversion',
        rationaleFa:
          'نادرست؛ بیمار ایندکس قلبی ۱٫۳ دارد و قطع زودهنگام اکمو مرگ فوری ناشی از ایست قلبی شوک کاردیوژنیک را در پی دارد.',
        rationaleEn:
          'Fatal mistake. With a native CI of 1.3, emergency decannulation causes immediate circulatory collapse and asystolic arrest.',
      },
    ],
    titration: {
      modeLabelFa: 'پروتکل ترکیبی ECPELLA و اکسیژناسیون افتراقی',
      modeLabelEn: 'ECPELLA Unloading & Differential Perfusion Protocol',
      primaryMetricLabelFa: 'ایندکس قلبی موثر (CI)',
      primaryMetricLabelEn: 'Effective Cardiac Index (CI)',
      primaryMetricShort: 'CI',
      primaryMetricUnit: 'L/min/m²',
      primaryMetricDecimals: 1,
      primaryAxisMin: 1.0,
      primaryAxisMax: 4.0,
      primaryAxisMid: 2.5,
      baselinePrimaryMetric: 1.3,
      secondaryMetricLabelFa: 'فشار گوه مویرگی ریه و انتهای دیاستول بطن چپ (PCWP)',
      secondaryMetricLabelEn: 'Pulmonary Capillary Wedge / LV EDP (PCWP)',
      secondaryMetricShort: 'PCWP',
      secondaryMetricUnit: 'mmHg',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 6,
      secondaryAxisMax: 32,
      secondaryAxisMid: 16,
      baselineSecondaryMetric: 26,
      clinicalIndexLabelFa: 'شاخص پرفیوژن مغزی-احتقان ریوی',
      clinicalIndexLabelEn: 'Cerebro-Pulmonary Decompression Index',
      primaryControl: {
        labelFa: 'جریان پمپ اکمو (ECMO Flow)',
        labelEn: 'VA-ECMO Pump Flow',
        unit: 'L/min',
        min: 1.5,
        max: 5.5,
        step: 0.1,
        initial: 2.2,
        targetMin: 3.8,
        targetMax: 4.6,
        optimal: 4.2,
        decimals: 1,
      },
      secondaryControl: {
        labelFa: 'سطح تخلیه بطن چپ ایمپلا (Impella Venting Level)',
        labelEn: 'Impella LV Venting Level',
        unit: 'P-Level',
        min: 0,
        max: 9,
        step: 1,
        initial: 1,
        targetMin: 6,
        targetMax: 8,
        optimal: 7,
        decimals: 0,
      },
      targetPrimaryMin: 2.2,
      targetPrimaryMax: 3.2,
      targetSecondaryMin: 10,
      targetSecondaryMax: 16,
      targetGoalFa:
        'هدف: تثبیت ایندکس قلبی موثر در ۲٫۲ تا ۳٫۲ L/min/m² با فلوی اکمو، و کاهش PCWP به ۱۰ تا ۱۶ mmHg با ونتینگ ایمپلا P6–P8',
      targetGoalEn:
        'Target: Effective CI 2.2–3.2 L/min/m² via ECMO flow + PCWP 10–16 mmHg via Impella P6–P8 venting',
      lowPrimaryNoteFa:
        'هشدار: فلوی ناکافی اکمو (<3.8 L/min)؛ پرفیوژن بافتی مختل و هیپوکسی سیستمیک ادامه دارد.',
      lowPrimaryNoteEn:
        'Hazard: Inadequate ECMO flow (<3.8 L/min); tissues remain in hypoperfused lactic shock.',
      targetNoteFa:
        'محدوده ایمن: تخلیه کامل بطن چپ، رفع ادم ریه و اکسیژناسیون یکنواخت مغز و اندام‌ها.',
      targetNoteEn:
        'Target Window: Decompressed LV, resolved pulmonary edema, and uniform cerebral/systemic perfusion.',
      highPrimaryNoteFa:
        'خطر: فلوی بیش از حد اکمو (>4.6 L/min) افترلود را تشدید کرده و سندرم هارلکین را عمیق‌تر می‌کند.',
      highPrimaryNoteEn:
        'Critical: Excessive ECMO flow (>4.6 L/min) creates overwhelming retrograde afterload and worsens differential hypoxemia.',
      lowSecondaryNoteFa:
        'هشدار: ونتینگ بیش از حد (>P8) و افت PCWP به زیر ۱۰ خطر پدیده ساکشن (Suction Events) و کلاپس سپتوم بطنی دارد.',
      lowSecondaryNoteEn:
        'Hazard: Excessive venting (>P8) drops PCWP < 10 mmHg, causing suction alarms, hemolysis, and septal shift.',
      highSecondaryNoteFa:
        'خطر: ونتینگ ناکافی بطن چپ (<P6)؛ فشار PCWP بالای ۱۶ باقی مانده و احتقان آلوئولی ریوی رخ می‌دهد.',
      highSecondaryNoteEn:
        'Warning: Inadequate LV venting (<P6); PCWP remains elevated >16 mmHg with persistent alveolar flooding.',
      extraHazardNoteFa:
        'هشدار بحرانی: عدم تعادل فلو و ونتینگ؛ خطر ایسکمی مغزی، ترومبوز داخل بطنی یا شنت معکوس!',
      extraHazardNoteEn:
        'Critical Hazard: Flow-venting mismatch; severe risk of Harlequin hypoxemia or intraventricular thrombosis!',
    },
    reassessmentPromptFa:
      'اقدام ضروری در معاینه بالینی و پروسیجر تکمیلی برای پیشگیری از عوارض ایسکمیک اندام تحتانی و مغزی در این بیمار کدام است؟',
    reassessmentPromptEn:
      'What essential procedure and bedside monitoring must be verified to prevent lower-limb ischemia and cerebral infarction?',
    reassessmentOptions: [
      {
        id: 'distal_cannula_and_radial_abg',
        isCorrect: true,
        labelFa:
          'تعبیه فوری کاتتر پرفیوژن دیستال در شریان فمورال سطحی جهت پیشگیری از ایسکمی اندام تحتانی + پایش مداوم ABG شریان رادیال راست (پایش مغزی)',
        labelEn:
          'Immediate placement of an antegrade distal perfusion catheter in the superficial femoral artery + continuous right radial arterial line ABG monitoring',
        rationaleFa:
          'کاملاً درست است. کانولای شریانی بزرگ فمورال جریان دیستال پا را مسدود می‌کند و بدون کاتتر پرفیوژن دیستال، خطر قطع عضو بالاست. همچنین شریان رادیال راست تنها معیار دقیق خون‌رسانی به مغز در برابر سندرم هارلکین است.',
        rationaleEn:
          'Precisely correct. The large arterial cannula occludes antegrade femoral flow; a dedicated distal perfusion cannula is mandatory to prevent limb loss. The right radial line is the true sentry for cerebral oxygenation against Harlequin hypoxemia.',
      },
      {
        id: 'ice_bath_lower_extremity',
        isCorrect: false,
        labelFa:
          'قرار دادن اندام تحتانی در حمام یخ برای به حداقل رساندن نیاز متابولیک سلول‌های پا',
        labelEn:
          'Immersion of the cannulated leg in an ice bath to minimize local cellular metabolic demand',
        rationaleFa:
          'نادرست و مخرب؛ سرما وازوکانستریکشن را تشدید کرده و به نکروز سریع بافت‌های پا می‌انجامد.',
        rationaleEn:
          'Dangerous error. Cold application triggers severe vasoconstriction and accelerates irreversible limb gangrene.',
      },
      {
        id: 'stop_anticoagulation_completely',
        isCorrect: false,
        labelFa:
          'قطع کامل تمام داروهای ضد انعقاد جهت پرهیز از خونریزی در محل کانولاسیون فمورال',
        labelEn:
          'Complete discontinuation of all anticoagulation to avoid groin hematoma at cannula sites',
        rationaleFa:
          'نادرست و مرگبار؛ در حضور ایمپلا و مدار اکمو، قطع ضد انعقاد سبب لخته شدن آنی پمپ و ترومبوز کشنده می‌شود.',
        rationaleEn:
          'Lethal error. Stopping anticoagulation causes catastrophic pump thrombosis in the Impella and oxygenator membrane.',
      },
      {
        id: 'blind_left_ventricle_needle_aspiration',
        isCorrect: false,
        labelFa:
          'آسپیراسیون سوزنی از راه پوست قفسه سینه برای خالی کردن بطن چپ به صورت کورکورانه',
        labelEn:
          'Blind transthoracic percutaneous needle aspiration to manually empty the left ventricular cavity',
        rationaleFa:
          'نادرست و به شدت خطرناک؛ آسپیراسیون سوزنی قفسه سینه سبب پارگی دیواره قلب و تمپوناد حاد می‌شود.',
        rationaleEn:
          'Absurd and lethal. Blind transthoracic needle puncture causes ventricular laceration and fatal hemopericardium.',
      },
    ],
    pearlFa:
      'مروارید بالینی اکموی VA: در کانولاسیون فمورال همواره سه‌گانه طلایی رعایت شود: ۱) خط شریانی رادیال راست برای کشف زودهنگام هیپوکسمی مغزی (هارلکین)؛ ۲) کاتتر پرفیوژن دیستال برای نجات پا؛ ۳) ونتینگ مکانیکی فعال بطن چپ (ECPELLA) برای مهار ادم ریه و حفظ باز شدن دریچه آئورت.',
    pearlEn:
      'VA-ECMO Clinical Pearl: Peripheral femoral VA-ECMO demands the golden triad: 1) Right radial arterial line to detect upper-body Harlequin hypoxemia; 2) Antegrade distal perfusion cannula to prevent limb loss; 3) Active LV unloading (ECPELLA/septostomy) to abolish alveolar flooding and intraventricular stasis thrombus.',
  },

  severe_ards_vv_ecmo: {
    id: 'severe_ards_vv_ecmo',
    code: 'CC-02',
    index: 1,
    category: 'ecmo_life_support',
    primarySystem: 'respiratory',
    targetAnatomyId: 'alveoli',
    targetScale: 'micro',
    titleFa:
      'سندرم زجر تنفسی فوق‌انکساری (ARDS) و اکموی وریدی-وریدی (VV-ECMO) — تهویه استراحت ریه و مهار آلکالوز حاد مغزی (PaO₂ 48 · PaCO₂ 76)',
    titleEn:
      'Refractory Hypoxemic ARDS on VV-ECMO — Ultra-Protective Lung Rest & Sweep Gas Alkalosis Guard (PaO₂ 48, PaCO₂ 76)',
    subtitleFa:
      'کانولاسیون فمورو-ژوگولار VV-ECMO + تهویه فوق‌محافظتی (Pplat ≤ 24) + تیتراسیون سوئیپ گاز با پیشگیری از وازوکانستریکشن عروق مغزی',
    subtitleEn:
      'Femoro-Jugular VV-ECMO + Ultra-Protective Lung Rest (Pplat ≤ 24, DP ≤ 10) + Sweep Gas PaCO₂ Titration & Recirculation Guard',
    patientProfileFa:
      'زن ۲۹ ساله · پنومونی ویروسی حاد · نسبت P/F برابر 48 · فشار پلاتو 36 cmH₂O · اسیدوز تنفسی شدید pH 7.12 · باروترومای قریب‌الوقوع',
    patientProfileEn:
      '29yo Female · Viral ARDS · PaO₂/FiO₂ 48 · Pplat 36 cmH₂O · Severe Respiratory Acidosis pH 7.12, PaCO₂ 76 · Imminent Barotrauma',
    clinicalSummaryFa:
      'بیمار ۲۹ ساله با پنومونی شدید ویروسی و ARDS شدید با وجود تهویه در وضعیت پرون و بلاک عصبی-عضلانی دارای PaO₂ برابر ۴۸ mmHg و اسیدوز تنفسی شدید (PaCO₂ 76 mmHg) است. برای پرهیز از آسیب کشنده ریه ناشی از ونتیلاتور (VILI)، کانولاسیون VV-ECMO آغاز شده است. افت ناگهانی PaCO₂ با جریان زیاد سوئیپ گاز می‌تواند منجر به ایسکمی مغزی شود.',
    clinicalSummaryEn:
      'A 29-year-old female with severe ARDS refractory to prone positioning and neuromuscular blockade has PaO₂ 48 mmHg and PaCO₂ 76 mmHg (pH 7.12) at Pplat 36 cmH₂O. VV-ECMO is initiated to achieve ultra-protective lung rest. Rapid PaCO₂ clearance via excessive sweep gas risks cerebral vasoconstriction, seizure, and intracranial hemorrhage.',
    telemetryValues: [
      {
        id: 'pao2',
        labelFa: 'فشار اکسیژن شریانی (PaO₂)',
        labelEn: 'Arterial Oxygen Tension (PaO₂)',
        value: '48',
        unit: 'mmHg',
        reference: '75–100',
        status: 'critical',
      },
      {
        id: 'paco2',
        labelFa: 'فشار دی‌اکسید کربن (PaCO₂)',
        labelEn: 'Arterial Carbon Dioxide (PaCO₂)',
        value: '76',
        unit: 'mmHg',
        reference: '35–45',
        status: 'critical',
      },
      {
        id: 'ph',
        labelFa: 'اسیدیته شریانی (pH)',
        labelEn: 'Arterial pH',
        value: '7.12',
        unit: '',
        reference: '7.35–7.45',
        status: 'critical',
      },
      {
        id: 'pplat',
        labelFa: 'فشار پلاتو راه هوایی (Pplat)',
        labelEn: 'Airway Plateau Pressure (Pplat)',
        value: '36',
        unit: 'cmH₂O',
        reference: '< 28',
        status: 'critical',
      },
      {
        id: 'vv_flow',
        labelFa: 'جریان خون مدار اکمو',
        labelEn: 'VV-ECMO Blood Flow',
        value: '2.4',
        unit: 'L/min',
        reference: '4.0–5.2',
        status: 'caution',
      },
      {
        id: 'sweep_gas',
        labelFa: 'جریان سوئیپ گاز (Sweep Gas)',
        labelEn: 'Sweep Gas Flow',
        value: '2.0',
        unit: 'L/min',
        reference: '4.0–7.0',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'اصلی‌ترین اصل فیزیولوژیک در تنظیم ونتیلاتور و اکسیژناتور غشایی پس از استقرار VV-ECMO چیست؟',
    interpretationPromptEn:
      'What is the core physiologic principle governing mechanical ventilation and membrane lung control upon initiating VV-ECMO?',
    interpretationOptions: [
      {
        id: 'ultraprotective_rest_gradual_paco2',
        isCorrect: true,
        labelFa:
          'کاهش فوری پارامترهای ونتیلاتور به سطح استراحت فوق‌محافظتی (Pplat ≤ 24، Vt 2–4 mL/kg) جهت توقف آسیب VILI، و پاکسازی آرام PaCO₂ با سوئیپ گاز برای پرهیز از انقباض عروق مغزی',
        labelEn:
          'Immediate ventilator reduction to ultra-protective lung rest (Pplat ≤ 24, Vt 2–4 mL/kg) to halt VILI, plus gradual PaCO₂ clearance via sweep gas to prevent cerebral vasoconstriction',
        rationaleFa:
          'کاملاً درست است. هدف VV-ECMO این است که ونتیلاتور به حالت استراحت برود تا پارانشیم ریه بهبود یابد. کاهش اکیداً ناگهانی PaCO₂ (بیش از ۱۰-۱۵ mmHg در ساعت) باعث آلکالوز سریع مایع مغزی-نخاعی، اسپاسم عروق مغز و ترومبوز یا تشنج می‌شود.',
        rationaleEn:
          'Precisely correct. VV-ECMO enables "lung rest" (Pplat ≤ 24 cmH₂O, driving pressure ≤ 10 cmH₂O). Sweep gas clears CO₂ rapidly; however, precipitous PaCO₂ drops trigger cerebral vasoconstriction, reduced cerebral blood flow, and catastrophic neurological injury.',
      },
      {
        id: 'hyperventilate_lungs_with_100_fio2',
        isCorrect: false,
        labelFa:
          'افزایش حجم جاری ونتیلاتور به ۱۰ mL/kg برای باز نگه‌داشتن حبابچه‌ها همراه با اکمو',
        labelEn:
          'Increasing mechanical tidal volume to 10 mL/kg to keep alveoli mechanically recruited alongside ECMO',
        rationaleFa:
          'نادرست و کشنده؛ تهویه با حجم ۱۰ mL/kg در ARDS شدید سبب پارگی حبابچه‌ها، باروتروما و تشدید آسیب ولوباروترومایی می‌شود.',
        rationaleEn:
          'Deadly error. Pushing 10 mL/kg tidal volumes into an ARDS "baby lung" causes pneumothorax and fatal volutrauma.',
      },
      {
        id: 'zero_peep_protocol',
        isCorrect: false,
        labelFa:
          'کاهش PEEP به صفر تا هیچ فشاری به مویرگ‌های ریوی وارد نشود',
        labelEn:
          'Dropping PEEP to zero so no positive pressure is exerted on pulmonary capillaries',
        rationaleFa:
          'نادرست؛ قطع کامل PEEP سبب کلاپس کامل حبابچه‌ها (آتلکتازی وسیع) و ترومای برشی حین باز و بسته شدن مکرر می‌شود.',
        rationaleEn:
          'Incorrect. Zero PEEP triggers widespread atelectrauma and complete lung derecruitment.',
      },
      {
        id: 'hypercapnia_goal_over_100',
        isCorrect: false,
        labelFa:
          'قطع کامل سوئیپ گاز برای نگه داشتن PaCO₂ بالای ۱۰۰ جهت افزایش اتساع عروق کرونر',
        labelEn:
          'Turning off sweep gas entirely to maintain PaCO₂ > 100 mmHg for coronary vasodilation',
        rationaleFa:
          'نادرست و خطرناک؛ اسیدوز تنفسی شدید با pH کمتر از ۷٫۰۰ منجر به آریتمی‌های کشنده قلبی و وازوپلژی مقاوم می‌شود.',
        rationaleEn:
          'Dangerous error. PaCO₂ > 100 mmHg triggers profound acidosis (pH < 7.00), myocardial depression, and refractory shock.',
      },
    ],
    strategyPromptFa:
      'استراتژی تنظیمی بهینه برای فلوی خون مدار و سوئیپ گاز در این مرحله کدام است؟',
    strategyPromptEn:
      'What is the optimal titration strategy for ECMO blood flow and sweep gas in this phase?',
    strategyOptions: [
      {
        id: 'titrate_flow_pao2_and_sweep_paco2',
        isCorrect: true,
        labelFa:
          'افزایش فلوی خون مدار به ۴٫۲ تا ۵٫۰ L/min جهت تامین اکسیژناسیون بافتی (PaO₂ 65–90) + تیتراسیون محتاطانه سوئیپ گاز به ۴٫۵ تا ۶٫۰ L/min برای تثبیت PaCO₂ در ۳۸ تا ۴۸ mmHg',
        labelEn:
          'Increase circuit blood flow to 4.2–5.0 L/min to guarantee systemic oxygenation (PaO₂ 65–90) + cautious sweep gas titration to 4.5–6.0 L/min to stabilize PaCO₂ at 38–48 mmHg',
        rationaleFa:
          'کاملاً درست است. در VV-ECMO، اکسیژناسیون تابع مستقیم فلوی خون مدار است (باید حدود ۶۰٪ برون‌ده قلبی باشد)؛ در حالی که کلیرانس CO₂ مستقیماً با فلوی سوئیپ گاز کنترل می‌شود.',
        rationaleEn:
          'Precisely correct. In VV-ECMO, PaO₂ depends primarily on circuit blood flow (aiming for ~60% of native cardiac output), whereas PaCO₂ is exquisitely sensitive to sweep gas flow.',
      },
      {
        id: 'maximum_sweep_15_low_flow_1',
        isCorrect: false,
        labelFa:
          'حداکثر کردن سوئیپ گاز روی ۱۵ L/min و کاهش فلوی خون مدار به ۱٫۰ L/min',
        labelEn:
          'Maximal sweep gas at 15 L/min with circuit blood flow dialed down to 1.0 L/min',
        rationaleFa:
          'نادرست؛ فلوی خون ۱ لیتر نمی‌تواند اکسیژن کافی به بیمار با ARDS شدید برساند و بیمار دچار هیپوکسی کشنده می‌شود.',
        rationaleEn:
          'Incorrect. Circuit blood flow of 1.0 L/min cannot deliver sufficient dissolved oxygen, leaving the patient profoundly hypoxic.',
      },
      {
        id: 'high_frequency_oscillation_only',
        isCorrect: false,
        labelFa:
          'متوقف کردن کامل اکمو و اتصال بیمار به دستگاه ونتیلاتور نوسانی با فرکانس بالا (HFOV)',
        labelEn:
          'Stopping ECMO completely and switching the patient to high-frequency oscillatory ventilation (HFOV)',
        rationaleFa:
          'نادرست؛ مطالعات بزرگ (OSCILLATE) نشان داده‌اند HFOV در ARDS مرگ‌ومیر را افزایش می‌دهد و نباید جایگزین اکمو شود.',
        rationaleEn:
          'Incorrect. Clinical trials demonstrate HFOV increases mortality in adult severe ARDS; ECMO should not be aborted.',
      },
      {
        id: 'hemodilution_target_hgb_6',
        isCorrect: false,
        labelFa:
          'رقیق‌سازی خون با نرمال سالین برای رساندن هموگلوبین به ۶ جهت کاهش ویسکوزیته مدار',
        labelEn:
          'Hemodilution with normal saline to target hemoglobin of 6 g/dL to lower circuit viscosity',
        rationaleFa:
          'نادرست و آسیب‌رسان؛ در بیماران تحت اکمو، ظرفیت حمل اکسیژن وابسته به هموگلوبین کافی (حداقل ۷ تا ۸) است.',
        rationaleEn:
          'Hazardous error. Lowering hemoglobin to 6 severely reduces arterial oxygen content (CaO₂) in hypoxemic patients.',
      },
    ],
    titration: {
      modeLabelFa: 'پروتکل استراحت ریه و کلیرانس دی‌اکسید کربن مدار',
      modeLabelEn: 'Ultra-Protective Lung Rest & Sweep Gas Clearance Protocol',
      primaryMetricLabelFa: 'فشار اکسیژن شریانی بیمار (PaO₂)',
      primaryMetricLabelEn: 'Arterial Oxygen Tension (PaO₂)',
      primaryMetricShort: 'PaO₂',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 35,
      primaryAxisMax: 120,
      primaryAxisMid: 75,
      baselinePrimaryMetric: 48,
      secondaryMetricLabelFa: 'فشار دی‌اکسید کربن شریانی (PaCO₂)',
      secondaryMetricLabelEn: 'Arterial Carbon Dioxide Tension (PaCO₂)',
      secondaryMetricShort: 'PaCO₂',
      secondaryMetricUnit: 'mmHg',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 25,
      secondaryAxisMax: 90,
      secondaryAxisMid: 45,
      baselineSecondaryMetric: 76,
      clinicalIndexLabelFa: 'شاخص تعادل تبادل گاز و محافظت عصبی',
      clinicalIndexLabelEn: 'Neuro-Pulmonary Gas Exchange Index',
      primaryControl: {
        labelFa: 'جریان خون پمپ مدار (ECMO Blood Flow)',
        labelEn: 'Circuit Blood Flow',
        unit: 'L/min',
        min: 2.0,
        max: 6.0,
        step: 0.1,
        initial: 2.4,
        targetMin: 4.2,
        targetMax: 5.0,
        optimal: 4.6,
        decimals: 1,
      },
      secondaryControl: {
        labelFa: 'جریان گاز سوئیپ (Sweep Gas Flow)',
        labelEn: 'Sweep Gas Flow',
        unit: 'L/min',
        min: 1.0,
        max: 10.0,
        step: 0.5,
        initial: 2.0,
        targetMin: 4.5,
        targetMax: 6.5,
        optimal: 5.5,
        decimals: 1,
      },
      targetPrimaryMin: 65,
      targetPrimaryMax: 90,
      targetSecondaryMin: 38,
      targetSecondaryMax: 48,
      targetGoalFa:
        'هدف: رساندن PaO₂ به ۶۵ تا ۹۰ mmHg با فلوی پمپ ۴٫۲ تا ۵٫۰ L/min، و کنترل PaCO₂ در ۳۸ تا ۴۸ mmHg با سوئیپ گاز ۴٫۵ تا ۶٫۵ L/min',
      targetGoalEn:
        'Target: PaO₂ 65–90 mmHg via blood flow 4.2–5.0 L/min + PaCO₂ 38–48 mmHg via sweep gas 4.5–6.5 L/min',
      lowPrimaryNoteFa:
        'هشدار: فلوی ناکافی مدار (<4.2 L/min)؛ اکسیژناسیون ناقص و هیپوکسمی شدید نسجی (PaO₂ < 65).',
      lowPrimaryNoteEn:
        'Hazard: Sub-therapeutic blood flow (<4.2 L/min); patient remains hypoxemic with PaO₂ < 65 mmHg.',
      targetNoteFa:
        'محدوده بهینه: اکسیژناسیون بافتی مطلوب، تهویه استراحت بدون آسیب و تعادل اسید و باز.',
      targetNoteEn:
        'Optimal Window: Restful mechanical ventilation, protected brain perfusion, and normalized PaCO₂.',
      highPrimaryNoteFa:
        'خطر: فلوی بیش از حد مدار (>5.0 L/min) خطر کاویتاسیون خط وریدی و تخریب گلبول‌های قرمز (همولیز) دارد.',
      highPrimaryNoteEn:
        'Warning: Excessive flow (>5.0 L/min) risks venous drainage chatter, cavitation, and shear-induced hemolysis.',
      lowSecondaryNoteFa:
        'خطر: سوئیپ گاز بیش از حد (>6.5 L/min) سبب هیپوکاپنی حاد (PaCO₂ < 38)، آلکالوز شدید و انقباض عروق مغز می‌شود.',
      lowSecondaryNoteEn:
        'Critical: Excessive sweep gas (>6.5 L/min) triggers acute hypocapnia (PaCO₂ < 38), cerebral vasoconstriction, and ischemia.',
      highSecondaryNoteFa:
        'هشدار: سوئیپ گاز ناکافی (<4.5 L/min)؛ اسیدوز تنفسی و هیپرکاپنی شدید (PaCO₂ > 48) ادامه دارد.',
      highSecondaryNoteEn:
        'Warning: Inadequate sweep gas (<4.5 L/min); hypercapnia and respiratory acidosis persist (PaCO₂ > 48).',
      extraHazardNoteFa:
        'هشدار: عدم توازن گاز؛ خطر تشنج، خونریزی داخل مغزی یا آسیب ناشی از کاویتاسیون لوله وریدی!',
      extraHazardNoteEn:
        'Critical Hazard: Gas dysregulation; risk of acute seizure, cerebral vasoconstriction, or circuit cavitation!',
    },
    reassessmentPromptFa:
      'جهت پیشگیری از افت کارایی اکمو در اثر پدیده چرخش مجدد (Recirculation)، چه بررسی تصویری و فاصله‌گذاری الزامی است؟',
    reassessmentPromptEn:
      'To prevent ECMO inefficiency caused by circuit recirculation, what cannula verification is mandatory?',
    reassessmentOptions: [
      {
        id: 'verify_cannula_distance_10_15cm',
        isCorrect: true,
        labelFa:
          'بررسی موقعیت رادیوگرافی/اکوکاردیوگرافی نوک کانولای درناژ فمورال در ورید اجوف تحتانی و نوک کانولای ری‌اینفیوژن ژوگولار در دهلیز راست با حفظ فاصله حداقل ۱۰ تا ۱۵ سانتی‌متر',
        labelEn:
          'Confirm on chest X-ray/echocardiography that the femoral drainage tip in IVC and internal jugular return tip in right atrium maintain at least 10–15 cm separation',
        rationaleFa:
          'کاملاً درست است. اگر نوک کانولای ورود و خروج بیش از حد به هم نزدیک باشند، خون اکسیژن‌دار بلافاصله توسط کانولای مکش کشیده شده و بدون رسیدن به بافت‌ها دور می‌زند (Recirculation). حفظ فاصله حداقل ۱۰-۱۵ سانتی‌متر مانع این پدیده است.',
        rationaleEn:
          'Precisely correct. When cannula tips are too close, freshly oxygenated blood from the return cannula is immediately sucked back into the drainage cannula (recirculation), starving systemic tissues of oxygen.',
      },
      {
        id: 'place_both_tips_in_left_ventricle',
        isCorrect: false,
        labelFa:
          'هدایت هر دو کانولا به داخل بطن چپ برای تخلیه مستقیم حفرات قلب چپ',
        labelEn:
          'Advancing both cannulae directly into the left ventricle for direct left-sided chamber emptying',
        rationaleFa:
          'نادرست و مهلک؛ کانولاسیون VV-ECMO سیستم وریدی است و ورود به بطن چپ منجر به پارگی دیواره و آمبولی سیستمیک می‌شود.',
        rationaleEn:
          'Fatal error. VV-ECMO is an exclusively venous circuit; cannulating the left ventricle causes catastrophic perforation.',
      },
      {
        id: 'clamp_drainage_line_hourly',
        isCorrect: false,
        labelFa:
          'کلمپ کردن خط مکش به مدت ۵ دقیقه در هر ساعت برای بازنشانی فشار مدار',
        labelEn:
          'Clamping the venous drainage line for 5 minutes every hour to reset circuit pressures',
        rationaleFa:
          'نادرست و خطرناک؛ کلمپ کردن مدار حین کار پمپ منجر به لخته شدن آنی اکسیژناتور و ایست تنفسی می‌شود.',
        rationaleEn:
          'Disastrous error. Clamping lines during active ECMO pumping causes sudden cavitation, clotting, and acute hypoxia.',
      },
      {
        id: 'flush_circuit_with_air',
        isCorrect: false,
        labelFa:
          'تزریق ۵۰ سی‌سی هوا به پورت شستشو جهت پاک کردن میکروترومبوس‌ها',
        labelEn:
          'Injecting 50 mL of room air into flush ports to blow out microthrombi from the membrane',
        rationaleFa:
          'نادرست و کشنده؛ تزریق هوا به مدار باعث آمبولی شدید گازی و مرگ آنی می‌شود.',
        rationaleEn:
          'Lethal error. Injecting air into an active ECMO circuit triggers massive air embolism and cardiac arrest.',
      },
    ],
    pearlFa:
      'مروارید بالینی اکموی VV: اکسیژن در VV-ECMO به فلوی خون وابسته است و CO₂ به سوئیپ گاز. هرگز PaCO₂ را با سوئیپ بالا به سرعت پایین نیاورید؛ افت سریع CO₂ عامل اصلی خونریزی داخل جمجمه و تشنج‌های مخفی ایسکمیک است. هدف تهویه استراحت کامل ریه با فشار رانش (Driving Pressure) کمتر از ۱۰ cmH₂O است.',
    pearlEn:
      'VV-ECMO Clinical Pearl: Blood flow drives oxygenation; sweep gas drives ventilation. Never normalize chronic hypercapnia rapidly—precipitous drops in PaCO₂ provoke severe cerebral vasoconstriction and intracranial hemorrhage. Target ultra-protective lung rest with driving pressure < 10 cmH₂O.',
  },

  post_cardiac_arrest_ttm: {
    id: 'post_cardiac_arrest_ttm',
    code: 'CC-03',
    index: 2,
    category: 'resuscitation_pcas',
    primarySystem: 'nervous',
    targetAnatomyId: 'brainstem',
    targetScale: 'macro',
    titleFa:
      'سندرم پس از ایست قلبی (PCAS) و مدیریت دمای هدفمند (TTM) — مهار لرز، پرهیز از هیپراکسی و شوک بازگرمایش (Core Temp 38.8 · MAP 58)',
    titleEn:
      'Post-Cardiac Arrest Syndrome (PCAS) & Targeted Temperature Management (TTM) — Shivering Control, Hyperoxia Avoidance & Rewarming Guard (Core Temp 38.8, MAP 58)',
    subtitleFa:
      'هدف‌گذاری دقیق دمایی ۳۵٫۵°C با سوند داخل عروقی + پروتکل ضدلرز BSAS + مهار هایپراکسی اکسیداتیو و مانیتورینگ تشنج مداوم cEEG',
    subtitleEn:
      'Endovascular Targeted Temperature (35.5°C) + Bedside Shivering Assessment Scale (BSAS) + Normoxic FiO₂ Titration + cEEG Monitoring',
    patientProfileFa:
      'مرد ۶۱ ساله · احیا پس از ۲۲ دقیقه فیبریلاسیون بطنی (ROSC) · کمای عمیق GCS 3T · فشار خون متوسط ۵۸ · دمای بدن ۳۸٫۸°C (تب ایسکمیک)',
    patientProfileEn:
      '61yo Male · 22-min Out-of-Hospital VF Arrest (ROSC) · Comatose GCS 3T · MAP 58 mmHg · Febrile 38.8°C · Ischemic Reperfusion Stun',
    clinicalSummaryFa:
      'بیمار ۶۱ ساله پس از ۲۲ دقیقه احیای قلبی ریوی ناشی از آریتمی بطنی به گردش خون خودبه‌خودی (ROSC) رسیده است اما در وضعیت کمای عمیق قرار دارد. دمای مرکزی بدن به ۳۸٫۸ درجه افزایش یافته و بیمار دارای لرز شدید عضلانی، هیپوپرفیوژن مغزی (MAP 58) و اشباع اکسیژن ۱۰۰٪ ناشی از FiO₂ 100% (سمیت ناشی از رادیکال‌های آزاد اکسیژن) است.',
    clinicalSummaryEn:
      'A 61-year-old male post-ROSC following 22-min VF arrest remains deeply comatose. Fever (38.8°C) dramatically escalates cerebral metabolic rate of oxygen (CMRO₂). MAP is 58 mmHg and 100% FiO₂ causes severe oxidative neurotoxicity (PaO₂ 340 mmHg).',
    telemetryValues: [
      {
        id: 'core_temp',
        labelFa: 'دمای مرکزی بدن (Core Temp)',
        labelEn: 'Core Temperature',
        value: '38.8',
        unit: '°C',
        reference: '36.0–37.5',
        status: 'critical',
      },
      {
        id: 'map',
        labelFa: 'فشار متوسط شریانی (MAP)',
        labelEn: 'Mean Arterial Pressure (MAP)',
        value: '58',
        unit: 'mmHg',
        reference: '75–90',
        status: 'critical',
      },
      {
        id: 'pao2',
        labelFa: 'فشار اکسیژن شریانی (PaO₂)',
        labelEn: 'Arterial PaO₂ (Hyperoxia)',
        value: '340',
        unit: 'mmHg',
        reference: '75–100',
        status: 'critical',
      },
      {
        id: 'bsas',
        labelFa: 'امتیاز لرز بالینی (BSAS)',
        labelEn: 'Bedside Shivering Score (BSAS)',
        value: '3 / 3',
        unit: '',
        reference: '0',
        status: 'critical',
      },
      {
        id: 'eeg',
        labelFa: 'مانیتورینگ امواج مغزی (cEEG)',
        labelEn: 'Continuous EEG Status',
        value: 'Burst Suppression / Spikes',
        unit: '',
        reference: 'Continuous Normal',
        status: 'critical',
      },
      {
        id: 'serum_k',
        labelFa: 'پتاسیم سرم',
        labelEn: 'Serum Potassium',
        value: '4.6',
        unit: 'mEq/L',
        reference: '3.5–5.0',
        status: 'normal',
      },
    ],
    interpretationPromptFa:
      'چرا تب، هیپراکسی مفرط (PaO₂ 340) و لرز پس از احیای قلبی موجب آسیب فاجعه‌بار نورولوژیک در مغز ایسکمیک می‌شوند؟',
    interpretationPromptEn:
      'Why do post-cardiac arrest hyperthermia, extreme hyperoxia (PaO₂ 340), and active shivering exacerbate secondary neurological injury?',
    interpretationOptions: [
      {
        id: 'fever_hyperoxia_shivering_metabolism',
        isCorrect: true,
        labelFa:
          'تب مصرف اکسیژن مغز را به شدت بالا می‌برد، هیپراکسی به تولید انبوه رادیکال‌های آزاد اکسیژن و سمیت ناشی از پرفیوژن مجدد دامن می‌زند و لرز مصرف اکسیژن کل بدن را تا ۳۰۰٪ افزایش می‌دهد',
        labelEn:
          'Fever doubles cerebral metabolic oxygen consumption (CMRO₂), hyperoxia generates cytotoxic reactive oxygen species (ROS), and shivering spikes whole-body oxygen consumption by up to 300%',
        rationaleFa:
          'کاملاً درست است. به ازای هر ۱ درجه افزایش دمای بدن بالای ۳۷، سرعت متابولیسم مغز ۶ تا ۱۰ درصد بالا می‌رود. هیپراکسی (PaO₂ > 200–300) به جای فایده، پراکسیداسیون چربی‌های غشای نورون‌ها را تشدید می‌کند و لرز ذخایر گلوکز و اکسیژن را خالی می‌نماید.',
        rationaleEn:
          'Precisely correct. Hyperthermia drives cerebral metabolic demand during microvascular no-reflow; extreme hyperoxia accelerates mitochondrial free-radical cascades and lipid peroxidation; and shivering causes severe metabolic stress and metabolic acidosis.',
      },
      {
        id: 'low_viscosity_leads_to_aneurysm',
        isCorrect: false,
        labelFa:
          'تب ویسکوزیته خون را به شدت پایین آورده و منجر به پارگی آنوریسم مغزی می‌شود',
        labelEn:
          'Fever excessively thins the blood, causing spontaneous intracranial aneurysmal rupture',
        rationaleFa:
          'نادرست؛ تب حاد ویسکوزیته خون را پایین نمی‌آورد و پاتوفیزیولوژی آسیب ثانویه ناشی از تقاضای متابولیک نورون‌هاست.',
        rationaleEn:
          'Incorrect. Acute fever does not thin blood into causing aneurysms; secondary brain injury is metabolic and oxidative.',
      },
      {
        id: 'hyperoxia_protects_neurons_completely',
        isCorrect: false,
        labelFa:
          'هیپراکسی با PaO₂ بالای ۳۰۰ برای تمام بافت‌های مغزی کاملاً محافظت‌کننده است و نباید کاهش یابد',
        labelEn:
          'Hyperoxia with PaO₂ > 300 mmHg is strictly neuroprotective and must be maintained unconditionally',
        rationaleFa:
          'نادرست و تاریخ‌گذشته؛ گایدلاین‌های نوین احیا (ILCOR/AHA) اکیداً توصیه به کاهش FiO₂ برای پرهیز از هیپراکسی دارند.',
        rationaleEn:
          'Dangerous misconception. Landmark resuscitation trials prove supranormal PaO₂ (> 200–300 mmHg) causes severe microvascular vasoconstriction and neuronal apoptosis.',
      },
      {
        id: 'shivering_promotes_cardiac_output',
        isCorrect: false,
        labelFa:
          'لرز شدید خروجی قلب را تقویت کرده و باید بدون مداخله باقی بماند',
        labelEn:
          'Shivering actively boosts systemic cardiac output and should be encouraged without sedation',
        rationaleFa:
          'نادرست؛ لرز مصرف اکسیژن قلب و عضلات را به شدت بالا برده و به ایسکمی میوکارد و اسیدوز لاکتیک دامن می‌زند.',
        rationaleEn:
          'Incorrect. Shivering spikes systemic oxygen consumption by 200–300%, worsens acidosis, and destabilizes the stunned myocardium.',
      },
    ],
    strategyPromptFa:
      'پکیج درمانی بهینه برای مدیریت دما، اکسیژناسیون و فشار خون در این بیمار کما کدام است؟',
    strategyPromptEn:
      'What is the optimal bundle for temperature management, oxygenation, and hemodynamics in this comatose patient?',
    strategyOptions: [
      {
        id: 'ttm_35_5_normoxia_norepi_bsas',
        isCorrect: true,
        labelFa:
          'هدف‌گذاری دقیق دمای ۳۵٫۰ تا ۳۶٫۰°C با کاتتر اندوواسکولار + تیتراسیون FiO₂ برای رسیدن به نرموکسی (PaO₂ 75–100، SpO₂ 94–98%) + نوراپی‌نفرین برای حفظ MAP بین ۷۸ تا ۹۲ mmHg + پروتکل پله‌ای ضد لرز',
        labelEn:
          'Strict TTM 35.0–36.0°C via endovascular catheter + FiO₂ titration for normoxia (PaO₂ 75–100, SpO₂ 94–98%) + Norepinephrine to maintain MAP 78–92 mmHg + Stepwise anti-shivering protocol',
        rationaleFa:
          'کاملاً درست است. پروتکل TTM دما را در محدوده هدف ۳۵-۳۶ تثبیت می‌کند؛ پرهیز از هیپراکسی و هیپوکسی نورون‌ها را حفظ می‌کند؛ MAP بالاتر از ۷۵-۸۰ برای غلبه بر اختلال خودتنظیمی عروق مغز ضروری است و مهار لرز با سداسیون و منیزیم بازده را تضمین می‌کند.',
        rationaleEn:
          'Precisely correct. High-fidelity PCAS care requires target temperature 35.0–36.0°C, normoxia (avoiding both hypoxia and hyperoxia), augmented MAP (78–92 mmHg to ensure cerebral perfusion pressure across impaired autoregulation), and structured shivering suppression.',
      },
      {
        id: 'rapid_ice_pack_sub_30_deep_hypothermia',
        isCorrect: false,
        labelFa:
          'خنک کردن فوق‌عمیق تا زیر ۳۰ درجه با بسته‌های یخ روی کل بدن بدون پایش دما',
        labelEn:
          'Deep unmonitored hypothermia below 30°C using surface ice packs on the entire body',
        rationaleFa:
          'نادرست و مرگبار؛ دمای زیر ۳۰ درجه منجر به آریتمی‌های بطنی کشنده، کواگولوپاتی و ایست قلبی مجدد می‌شود.',
        rationaleEn:
          'Fatal error. Temperatures below 30°C provoke intractable ventricular arrhythmias, coagulopathy, and recurrent arrest.',
      },
      {
        id: 'pure_vasodilator_therapy',
        isCorrect: false,
        labelFa:
          'تزریق نیتروپروساید برای رساندن فشار خون به ۵۰ جهت کاهش کار قلب',
        labelEn:
          'Nitroprusside infusion to lower MAP to 50 mmHg to unload myocardial oxygen demand',
        rationaleFa:
          'نادرست؛ فشار خون پایین (MAP 50) منجر به ایسکمی شدید مغزی و مرگ حتمی سلول‌های قشر مغز می‌شود.',
        rationaleEn:
          'Disastrous error. Cerebral autoregulation is right-shifted post-arrest; MAP 50 results in catastrophic cerebral infarction.',
      },
      {
        id: 'stop_all_sedation_immediately',
        isCorrect: false,
        labelFa:
          'قطع فوری تمام آرام‌بخش‌ها برای بیدار کردن سریع بیمار در ساعت اول',
        labelEn:
          'Abrupt cessation of all sedation to immediately wake the patient within the first hour',
        rationaleFa:
          'نادرست؛ در فاز حاد TTM قطع آرام‌بخش سبب تحریک شدید، لرز مهارنشدنی، هیپرتانسیون و بازگشت آریتمی می‌شود.',
        rationaleEn:
          'Hazardous error. Abrupt sedation withdrawal during active cooling precipitates severe shivering, sympathetic surge, and cerebral herniation.',
      },
    ],
    titration: {
      modeLabelFa: 'پروتکل TTM، مهار لرز و اکسیژناسیون محافظ مغز',
      modeLabelEn: 'Targeted Temperature, Shivering & Neuro-Perfusion Protocol',
      primaryMetricLabelFa: 'دمای مرکزی بدن (Core Temperature)',
      primaryMetricLabelEn: 'Core Body Temperature',
      primaryMetricShort: 'Core Temp',
      primaryMetricUnit: '°C',
      primaryMetricDecimals: 1,
      primaryAxisMin: 32.0,
      primaryAxisMax: 40.0,
      primaryAxisMid: 36.0,
      baselinePrimaryMetric: 38.8,
      secondaryMetricLabelFa: 'فشار متوسط شریانی پرفیوژن مغز (MAP)',
      secondaryMetricLabelEn: 'Cerebral Perfusion MAP',
      secondaryMetricShort: 'MAP',
      secondaryMetricUnit: 'mmHg',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 50,
      secondaryAxisMax: 110,
      secondaryAxisMid: 80,
      baselineSecondaryMetric: 58,
      clinicalIndexLabelFa: 'شاخص پرفیوژن و متابولیسم مغز (CMRO₂)',
      clinicalIndexLabelEn: 'Neuro-Metabolic Protection Index',
      primaryControl: {
        labelFa: 'قدرت دستگاه خنک‌کننده درون‌عروقی (TTM Cooling Power)',
        labelEn: 'Endovascular Cooling Intensity',
        unit: '%',
        min: 0,
        max: 100,
        step: 1,
        initial: 20,
        targetMin: 68,
        targetMax: 82,
        optimal: 75,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'دوز انفوزیون نوراپی‌نفرین (Norepinephrine Titration)',
        labelEn: 'Norepinephrine Infusion Rate',
        unit: 'mcg/kg/min',
        min: 0.0,
        max: 1.5,
        step: 0.05,
        initial: 0.15,
        targetMin: 0.45,
        targetMax: 0.75,
        optimal: 0.6,
        decimals: 2,
      },
      targetPrimaryMin: 35.0,
      targetPrimaryMax: 36.2,
      targetSecondaryMin: 78,
      targetSecondaryMax: 92,
      targetGoalFa:
        'هدف: رساندن دمای مرکزی به ۳۵٫۰ تا ۳۶٫۲°C با قدرت خنک‌کننده ۶۸ تا ۸۲٪، و ارتقای MAP به ۷۸ تا ۹۲ mmHg با نوراپی‌نفرین ۰٫۴۵ تا ۰٫۷۵ mcg/kg/min',
      targetGoalEn:
        'Target: Core Temp 35.0–36.2°C via cooling 68–82% + MAP 78–92 mmHg via Norepinephrine 0.45–0.75 mcg/kg/min',
      lowPrimaryNoteFa:
        'خطر: خنک‌سازی افراطی (<35°C) خطر آریتمی بطنی، برادی‌کاردی و کواگولوپاتی به همراه دارد.',
      lowPrimaryNoteEn:
        'Warning: Overshoot hypothermia (<35°C) precipitates ventricular arrhythmias, bradycardia, and coagulopathy.',
      targetNoteFa:
        'محدوده ایمن: مهار کامل تقاضای متابولیک، حفظ فشار پرفیوژن قشر مغز و حفاظت علیه تشنج.',
      targetNoteEn:
        'Target Window: Suppressed metabolic demand, restored cerebral perfusion pressure, and seizure control.',
      highPrimaryNoteFa:
        'هشدار: توان خنک‌کننده کم (<68%)؛ تب ایسکمیک (>36.2°C) و افزایش تقاضای متابولیک مغز ادامه دارد.',
      highPrimaryNoteEn:
        'Hazard: Insufficient cooling (<68%); fever (>36.2°C) and elevated CMRO₂ accelerate ischemic neuronal death.',
      lowSecondaryNoteFa:
        'هشدار: دوز نوراپی‌نفرین ناکافی (<0.45)؛ فشار MAP زیر ۷۸ منجر به ایسکمی مغزی می‌شود.',
      lowSecondaryNoteEn:
        'Warning: Inadequate pressor (<0.45); MAP < 78 mmHg risks inadequate cerebral perfusion pressure.',
      highSecondaryNoteFa:
        'خطر: دوز بیش از حد نوراپی‌نفرین (>0.75) سبب بار اضافی بعد از بار قلب و ایسکمی عروق خونی احشایی می‌شود.',
      highSecondaryNoteEn:
        'Hazard: Excessive pressor (>0.75) spikes SVR, strains stunned myocardium, and causes visceral ischemia.',
      extraHazardNoteFa:
        'هشدار بحرانی: شوک دمایی و وازوموتور؛ خطر انفارکتوس مغزی مجدد یا فیبریلاسیون بطنی!',
      extraHazardNoteEn:
        'Critical Hazard: Thermal and hemodynamic collapse; imminent risk of recurrent arrest or irreversible coma!',
    },
    reassessmentPromptFa:
      'در مرحله بازگرمایش پس از ۲۴ ساعت TTM، کدام سرعت و پایش الکتروفیزیولوژیک جهت جلوگیری از ادم حاد مغز الزامی است؟',
    reassessmentPromptEn:
      'During the rewarming phase after 24h of TTM, what rewarming rate and electrophysiologic monitoring are mandatory?',
    reassessmentOptions: [
      {
        id: 'controlled_rewarming_025_and_ceeg',
        isCorrect: true,
        labelFa:
          'بازگرمایش فوق‌العاده کنترل‌شده و آرام با سرعت حداکثر ۰٫۱۵ تا ۰٫۲۵°C بر ساعت همراه با مانیتورینگ مداوم cEEG برای تشخیص صرع مداوم مخفی (Non-convulsive Status Epilepticus)',
        labelEn:
          'Strictly controlled slow rewarming at ≤ 0.15–0.25°C/h with continuous cEEG monitoring to detect non-convulsive status epilepticus',
        rationaleFa:
          'کاملاً درست است. بازگرمایش سریع سبب گشاد شدن ناگهانی عروق محیطی، افت شدید فشار خون، هایپرکالمی ناشی از بازگشت پتاسیم به خارج سلول و ادم بازگشتی مغز می‌شود. صرع مخفی در ۳۰٪ بیماران رخ می‌دهد و فقط با cEEG کشف می‌شود.',
        rationaleEn:
          'Precisely correct. Rapid rewarming triggers peripheral vasodilation, rebound cerebral edema, and lethal hyperkalemia. Continuous cEEG is mandatory because non-convulsive status epilepticus occurs in up to 30% of post-arrest patients.',
      },
      {
        id: 'rapid_rewarming_heating_blankets_2h',
        isCorrect: false,
        labelFa:
          'گرم کردن سریع در عرض ۲ ساعت با پتوهای برقی برای به حداقل رساندن زمان بیهوشی',
        labelEn:
          'Rapid rewarming within 2 hours using maximal forced-air blankets to shorten unconsciousness',
        rationaleFa:
          'نادرست و مرگبار؛ گرم کردن سریع با پتوهای هوای گرم منجر به کلاپس قلبی-عروقی و شیفت کشنده پتاسیم می‌شود.',
        rationaleEn:
          'Lethal error. Rapid surface rewarming triggers profound vasoplegic collapse, rebound hyperthermia, and fatal brain swelling.',
      },
      {
        id: 'prophylactic_paralysis_for_14_days',
        isCorrect: false,
        labelFa:
          'فلج کردن کامل بیمار با داروهای بلوک عصبی-عضلانی به مدت ۱۴ روز متوالی',
        labelEn:
          'Continuous neuromuscular blockade paralysis for 14 consecutive days',
        rationaleFa:
          'نادرست؛ فلج طولانی‌مدت مانع معاینه نورولوژیک شده و میوپاتی ناتوان‌کننده بیمارستانی ایجاد می‌کند.',
        rationaleEn:
          'Incorrect. Prolonged paralysis causes critical illness myopathy and conceals clinical neurological progression.',
      },
      {
        id: 'hyperventilate_to_paco2_20',
        isCorrect: false,
        labelFa:
          'هیپرونتیلاسیون اجباری برای رساندن PaCO₂ به ۲۰ mmHg جهت انقباض حداکثری عروق مغز',
        labelEn:
          'Forced hyperventilation to PaCO₂ 20 mmHg to maximally constrict all cerebral vessels',
        rationaleFa:
          'نادرست؛ هیپوکاپنی شدید (PaCO₂ 20) منجر به ایسکمی ثانویه شدید قشر مغز می‌شود.',
        rationaleEn:
          'Hazardous error. Extreme hyperventilation (PaCO₂ 20) induces profound cerebral vasoconstriction and causes ischemic stroke.',
      },
    ],
    pearlFa:
      'مروارید بالینی TTM پس از احیا: در بیمار کماتوز پس از احیا، هدف پیشگیری از تب ( دمای بالای ۳۷٫۵) و هدف‌گذاری ۳۵-۳۶ درجه با بازگرمایش فوق‌العاده آهسته (کمتر از ۰٫۲۵ درجه در ساعت) است. هیپراکسی (PaO₂ بالای ۲۰۰) سم عصب است؛ FiO₂ را سریعاً به اشباع ۹۴-۹۸٪ کاهش دهید. مانیتورینگ cEEG برای شناسایی تشنج‌های خاموش غیرقابل چشم‌پوشی است.',
    pearlEn:
      'Post-Arrest TTM Clinical Pearl: The modern mandate is prevention of fever and precise targeted normothermia/hypothermia (35–36°C) followed by ultra-slow rewarming (<0.25°C/h). Hyperoxia is neurotoxic; titrate FiO₂ to SpO₂ 94–98%. Continuous cEEG is mandatory as silent status epilepticus strikes nearly a third of comatose survivors.',
  },

  septic_mods_crrt_citrate: {
    id: 'septic_mods_crrt_citrate',
    code: 'CC-04',
    index: 3,
    category: 'mods_crrt',
    primarySystem: 'urinary',
    targetAnatomyId: 'glomerulus',
    targetScale: 'micro',
    titleFa:
      'نارسایی چندعضوی (MODS) در شوک سپتیک و CRRT با سیترات — مهار تجمع سیترات و حفظ کلسیم یونیزه (iCa 0.82 · Lactate 7.8)',
    titleEn:
      'Septic Multi-Organ Dysfunction Syndrome (MODS) & Citrate-RCA CRRT — Citrate Accumulation "Lock" Guard & Ionized Calcium Titration (iCa 0.82, Lactate 7.8)',
    subtitleFa:
      'دیالیز مداوم CVVHDF با ضد انعقاد منطقه‌ای سیترات + مانیتورینگ دقیق نسبت کلسیم توتال به یونیزه (T/I < 2.5) + جایگزینی دقیق کلسیم سیستمیک',
    subtitleEn:
      'High-Dose CVVHDF with Regional Citrate Anticoagulation (RCA) + Total-to-Ionized Calcium Ratio Guard (T/I < 2.5) + Systemic Post-Filter CaCl₂ Infusion',
    patientProfileFa:
      'مرد ۴۷ ساله · سپسیس شدید ادراری با سپسیس ریوی · شوک وازوپلژیک با نورآدرنالین ۰٫۵ · اولیگوری کامل AKI KDIGO-3 · کراتینین 4.8 · اسیدوز متابولیک pH 7.14',
    patientProfileEn:
      '47yo Male · Urosepsis-Induced Septic Shock & MODS · Vasoplegia on High-Dose Pressor · Anuric KDIGO-3 AKI · Creatinine 4.8 · Lactic Acidosis pH 7.14',
    clinicalSummaryFa:
      'بیمار ۴۷ ساله با شوک سپتیک، ادم ریوی ARDS و نارسایی حاد کلیه (MODS دوعضوی پیشرونده) دارای اسیدوز شدید (pH 7.14، لاکتات 7.8) و اولیگوری مقاوم است. همودیالیز مداوم وریدی-وریدی (CVVHDF) با ضد انعقاد سیترات منطقه‌ای (RCA) شروع شده است. اختلال عملکرد کبد بیمار خطر شکست متابولیسم سیترات (Citrate Lock) و افت کشنده کلسیم یونیزه سیستمیک را به همراه دارد.',
    clinicalSummaryEn:
      'A 47-year-old male with septic shock and multiorgan failure (ARDS + anuric AKI KDIGO-3) has severe metabolic acidosis (pH 7.14, lactate 7.8). Continuous veno-venous hemodiafiltration (CVVHDF) with regional citrate anticoagulation (RCA) is instituted; hepatic hypoperfusion creates high risk for citrate accumulation ("citrate lock"), hypocalcemic shock, and refractory vasoplegia.',
    telemetryValues: [
      {
        id: 'circuit_ica',
        labelFa: 'کلسیم یونیزه مدار (پس از فیلتر)',
        labelEn: 'Circuit Post-Filter iCa²⁺',
        value: '0.72',
        unit: 'mmol/L',
        reference: '0.25–0.35',
        status: 'critical',
      },
      {
        id: 'systemic_ica',
        labelFa: 'کلسیم یونیزه سیستمیک بیمار',
        labelEn: 'Systemic Patient iCa²⁺',
        value: '0.82',
        unit: 'mmol/L',
        reference: '1.12–1.28',
        status: 'critical',
      },
      {
        id: 'ti_ratio',
        labelFa: 'نسبت کلسیم توتال به یونیزه (T/I)',
        labelEn: 'Total / Ionized Calcium Ratio',
        value: '2.9',
        unit: '',
        reference: '< 2.5',
        status: 'critical',
      },
      {
        id: 'ph',
        labelFa: 'اسیدیته شریانی (pH)',
        labelEn: 'Arterial pH',
        value: '7.14',
        unit: '',
        reference: '7.35–7.45',
        status: 'critical',
      },
      {
        id: 'serum_lactate',
        labelFa: 'لاکتات سرم',
        labelEn: 'Serum Lactate',
        value: '7.8',
        unit: 'mmol/L',
        reference: '0.6–1.8',
        status: 'critical',
      },
      {
        id: 'tmp',
        labelFa: 'فشار غشایی فیلتر (TMP)',
        labelEn: 'Transmembrane Pressure (TMP)',
        value: '190',
        unit: 'mmHg',
        reference: '80–180',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'پاتوفیزیولوژی نسبت کلسیم توتال به یونیزه ۲٫۹ (بیش از ۲٫۵) در بیمار تحت CRRT با سیترات و عارضه بالینی آن چیست؟',
    interpretationPromptEn:
      'What is the pathophysiologic significance of a total-to-ionized calcium ratio of 2.9 (>2.5) during citrate CRRT, and what is its clinical consequence?',
    interpretationOptions: [
      {
        id: 'citrate_accumulation_toxic_lock',
        isCorrect: true,
        labelFa:
          'نشان‌دهنده تجمع سیترات سمی (Citrate Accumulation / Citrate Lock) ناشی از ناتوانی کبد در متابولیزه کردن سیترات به بی‌کربنات است که منجر به کلاته شدن کلسیم سیستمیک، هیپوکلسیمی شدید و اسیدوز مقاوم می‌شود',
        labelEn:
          'Diagnostic of Citrate Accumulation ("Citrate Lock") due to impaired hepatic conversion of citrate into bicarbonate, causing progressive systemic hypocalcemia, widening anion gap, and myocardial depression',
        rationaleFa:
          'کاملاً درست است. سیترات با کلاته کردن کلسیم مانع انعقاد مدار می‌شود. در کبد سالم، هر مولکول سیترات به ۳ مولکول بی‌کربنات تبدیل می‌شود. در شوک و ایسکمی کبد، سیترات متابولیزه نشده و در خون متصل به کلسیم می‌ماند؛ در نتیجه کلسیم توتال بالا اما کلسیم آزاد (یونیزه) به شدت پایین می‌آید (نسبت بالای ۲٫۵).',
        rationaleEn:
          'Precisely correct. Regional citrate anticoagulation works by chelating calcium in the circuit. If the shocked liver cannot metabolize citrate into bicarbonate via the Krebs cycle, circulating citrate-calcium complexes accumulate. Total calcium rises while active ionized calcium plummets, producing a T/I ratio > 2.5, worsening metabolic acidosis, and myocardial depression.',
      },
      {
        id: 'hypercalcemic_crisis',
        isCorrect: false,
        labelFa:
          'بحران هیپرکلسمی ناشی از ترشح نابجای PTH از غدد پاراتیروئید که نیازمند فوروزماید است',
        labelEn:
          'Primary hypercalcemic crisis from parathyroid storm requiring forced saline diuresis',
        rationaleFa:
          'نادرست؛ کلسیم یونیزه بیمار ۰٫۸۲ (هیپوکلسیمی شدید) است و مشکل عدم دسترسی به کلسیم آزاد به دلیل کلاتاسیون با سیترات است.',
        rationaleEn:
          'Incorrect. The systemic ionized calcium is 0.82 mmol/L (severe hypocalcemia), not hypercalcemia.',
      },
      {
        id: 'simple_filter_clotting_without_systemic_effects',
        isCorrect: false,
        labelFa:
          'لخته شدن ساده غشای فیلتر بدون هیچ گونه اثر روی سیستم گردش خون بیمار',
        labelEn:
          'Benign filter pore clotting without any systemic metabolic or hemodynamic consequences',
        rationaleFa:
          'نادرست؛ تجمع سیترات یک فوریت سیستمیک متابولیک است که سبب افت انقباض‌پذیری قلب و کلاپس عروقی می‌شود.',
        rationaleEn:
          'Incorrect. Citrate accumulation is a life-threatening systemic toxic state affecting cellular signaling and vascular tone.',
      },
      {
        id: 'hypernatremic_dehydration',
        isCorrect: false,
        labelFa:
          'کم‌آبی شدید داخل سلولی ناشی از دفع آب آزاد توسط پمپ اولترافیلتراسیون',
        labelEn:
          'Severe intracellular dehydration caused by excessive free water extraction by the ultrafiltrate pump',
        rationaleFa:
          'نادرست؛ نسبت T/I شاخص اختصاصی متابولیسم سیترات است و ربطی به کم‌آبی ندارد.',
        rationaleEn:
          'Incorrect. The Total:Ionized Calcium ratio is the pathognomonic diagnostic index of citrate metabolism, unrelated to dehydration.',
      },
    ],
    strategyPromptFa:
      'استراتژی اصلاحی فوری برای متوقف کردن مسمومیت با سیترات و حفظ ضد انعقاد ایمن مدار چیست؟',
    strategyPromptEn:
      'What is the emergent management bundle to reverse citrate accumulation while maintaining safe circuit anticoagulation?',
    strategyOptions: [
      {
        id: 'titrate_citrate_circuit_and_infuse_systemic_cacl2',
        isCorrect: true,
        labelFa:
          'کاهش یا تنظیم دوز سیترات قبل از فیلتر برای رساندن کلسیم مدار به ۰٫۲۵–۰٫۳۵ mmol/L + افزایش اینفیوژن جبرانی کلرید کلسیم در خط مرکزی سیستمیک برای رسیدن به iCa برابر ۱٫۱۲–۱٫۲۶ + بالا بردن دیالیزیت جهت خروج بیشتر کمپلکس سیترات-کلسیم',
        labelEn:
          'Optimize pre-filter citrate to achieve circuit post-filter iCa²⁺ 0.25–0.35 mmol/L + augment systemic central venous CaCl₂ infusion targeting systemic iCa²⁺ 1.12–1.26 mmol/L + increase dialysate flow to clear citrate complexes',
        rationaleFa:
          'کاملاً درست است. کلسیم مدار باید بین ۰٫۲۵ تا ۰٫۳۵ باشد تا فیلتر لخته نشود؛ همزمان تزریق کلسیم وریدی سیستمیک کلسیم بیمار را در ۱٫۱۲-۱٫۲۶ حفظ می‌کند. بالا بردن فلوی دیالیزیت پاکسازی خونی کمپلکس‌های سیترات-کلسیم را تسریع کرده و نسبت T/I را به زیر ۲٫۵ بازمی‌گرداند.',
        rationaleEn:
          'Precisely correct. The circuit post-filter iCa²⁺ must be kept at 0.25–0.35 mmol/L to prevent circuit clotting, while systemic calcium chloride infusion restores patient iCa²⁺ to 1.12–1.26 mmol/L. Increasing dialysate flow maximizes diffusive clearance of calcium-citrate complexes across the effluent.',
      },
      {
        id: 'switch_to_bolus_unfractionated_heparin_30000u',
        isCorrect: false,
        labelFa:
          'تزریق بولوس ۳۰ هزار واحد هپارین و قطع کامل تمام املاح کلسیم',
        labelEn:
          'Immediate 30,000 unit IV heparin bolus with total cessation of all calcium supplementation',
        rationaleFa:
          'نادرست و فاجعه‌بار؛ این کار سبب خونریزی وسیع و مرگ فوری بیمار از شوک هیپوکلسیمیک می‌شود.',
        rationaleEn:
          'Disastrous error. Massive heparin bolusing in septic MODS triggers lethal bleeding, while stopping calcium worsens fatal hypocalcemia.',
      },
      {
        id: 'rapid_sodium_bicarbonate_push_500meq',
        isCorrect: false,
        labelFa:
          'تزریق سریع ۵۰۰ میلی‌اکی‌والان بی‌کربنات سدیم برای خنثی کردن اسیدوز',
        labelEn:
          'Rapid intravenous push of 500 mEq sodium bicarbonate to chemically neutralize the acidosis',
        rationaleFa:
          'نادرست؛ بی‌کربنات بولوس کلسیم یونیزه را با آلکالوز ناگهانی به شدت پایین‌تر می‌برد و هیپوکلسیمی را تشدید می‌کند.',
        rationaleEn:
          'Hazardous error. Bolus bicarbonate further suppresses ionized calcium by shifting it onto albumin, triggering cardiac arrest.',
      },
      {
        id: 'stop_crrt_permanently',
        isCorrect: false,
        labelFa:
          'خاموش کردن همیشگی دستگاه CRRT و بازگشت به دیالیز صفاقی دستی',
        labelEn:
          'Permanent shutdown of CRRT and conversion to manual peritoneal dialysis',
        rationaleFa:
          'نادرست؛ بیمار شوک سپتیک با آنوری کامل و اسیدوز pH 7.14 دارد و قطع CRRT منجر به مرگ ناشی از احتقان ریوی و اورمی می‌شود.',
        rationaleEn:
          'Fatal error. Stopping renal replacement in anuric septic shock causes lethal uremic encephalopathy and hyperkalemic arrest.',
      },
    ],
    titration: {
      modeLabelFa: 'پروتکل تیتر سیترات مدار و جبران کلسیم سیستمیک (RCA Protocol)',
      modeLabelEn: 'Circuit Citrate Anticoagulation & Systemic Calcium Protocol',
      primaryMetricLabelFa: 'کلسیم یونیزه پس از فیلتر مدار (Circuit iCa²⁺)',
      primaryMetricLabelEn: 'Circuit Post-Filter Ionized Calcium',
      primaryMetricShort: 'Circuit iCa',
      primaryMetricUnit: 'mmol/L',
      primaryMetricDecimals: 2,
      primaryAxisMin: 0.15,
      primaryAxisMax: 0.85,
      primaryAxisMid: 0.3,
      baselinePrimaryMetric: 0.72,
      secondaryMetricLabelFa: 'کلسیم یونیزه سیستمیک بیمار (Systemic iCa²⁺)',
      secondaryMetricLabelEn: 'Patient Systemic Ionized Calcium',
      secondaryMetricShort: 'Systemic iCa',
      secondaryMetricUnit: 'mmol/L',
      secondaryMetricDecimals: 2,
      secondaryAxisMin: 0.7,
      secondaryAxisMax: 1.5,
      secondaryAxisMid: 1.2,
      baselineSecondaryMetric: 0.82,
      clinicalIndexLabelFa: 'شاخص ضد انعقاد و مهار Citrate Lock',
      clinicalIndexLabelEn: 'RCA Circuit-Systemic Homeostasis Index',
      primaryControl: {
        labelFa: 'دوز سیترات قبل از فیلتر (Pre-Filter Citrate Dose)',
        labelEn: 'Pre-Filter Citrate Infusion Rate',
        unit: 'mmol/L blood',
        min: 1.5,
        max: 5.0,
        step: 0.1,
        initial: 1.8,
        targetMin: 2.8,
        targetMax: 3.6,
        optimal: 3.2,
        decimals: 1,
      },
      secondaryControl: {
        labelFa: 'نرخ اینفیوژن کلرید کلسیم سیستمیک (Systemic CaCl₂ Rate)',
        labelEn: 'Systemic Calcium Chloride Infusion',
        unit: 'mmol/h',
        min: 0.5,
        max: 3.5,
        step: 0.1,
        initial: 0.8,
        targetMin: 1.8,
        targetMax: 2.4,
        optimal: 2.1,
        decimals: 1,
      },
      targetPrimaryMin: 0.25,
      targetPrimaryMax: 0.35,
      targetSecondaryMin: 1.12,
      targetSecondaryMax: 1.26,
      targetGoalFa:
        'هدف: مهار انعقاد مدار با رساندن کلسیم مدار به ۰٫۲۵ تا ۰٫۳۵ mmol/L با سیترات ۲٫۸ تا ۳٫۶، و تثبیت کلسیم بیمار در ۱٫۱۲ تا ۱٫۲۶ mmol/L با CaCl₂ ۱٫۸ تا ۲٫۴ mmol/h',
      targetGoalEn:
        'Target: Circuit iCa²⁺ 0.25–0.35 mmol/L via citrate 2.8–3.6 + Systemic iCa²⁺ 1.12–1.26 mmol/L via CaCl₂ 1.8–2.4 mmol/h',
      lowPrimaryNoteFa:
        'هشدار: دوز بالای سیترات (>3.6)؛ افت بیش از حد کلسیم مدار (<0.25) و تشدید اضافه بار سیترات (Citrate Lock).',
      lowPrimaryNoteEn:
        'Critical: Over-citration (>3.6) drives circuit iCa²⁺ < 0.25 mmol/L and precipitates severe citrate lock and metabolic alkalosis.',
      targetNoteFa:
        'محدوده ایمن: محافظت کامل از طول عمر فیلتر، نسبت T/I زیر ۲٫۵ و همودینامیک باثبات بیمار.',
      targetNoteEn:
        'Target Window: Maximized filter lifespan, T/I ratio < 2.5, and stabilized cardiovascular contractility.',
      highPrimaryNoteFa:
        'خطر: دوز سیترات ناکافی (<2.8)؛ کلسیم مدار بالای ۰٫۳۵ باقی مانده و لخته شدن زودرس فیلتر حتمی است.',
      highPrimaryNoteEn:
        'Warning: Under-citration (<2.8); circuit iCa²⁺ remains elevated >0.35 mmol/L, causing premature filter clotting.',
      lowSecondaryNoteFa:
        'خطر: جبران کلسیم ناکافی (<1.8)؛ بیمار در هیپوکلسیمی سیستمیک شدید (iCa < 1.12) و افت انقباض قلب باقی می‌ماند.',
      lowSecondaryNoteEn:
        'Hazard: Inadequate calcium replacement (<1.8); patient suffers systemic hypocalcemia (iCa²⁺ < 1.12) and hypotension.',
      highSecondaryNoteFa:
        'هشدار: تزریق بیش از حد کلسیم (>2.4) خطر هایپرکلسیمی، کلسیفیکاسیون بافتی و آریتمی قلبی ایجاد می‌کند.',
      highSecondaryNoteEn:
        'Warning: Excessive calcium infusion (>2.4) triggers hypercalcemia, tissue calciphylaxis, and arrhythmias.',
      extraHazardNoteFa:
        'هشدار بحرانی: عدم تعادل سیترات و کلسیم؛ خطر مهار حاد میوکارد، ترومبوز فیلتر یا توقف قلبی!',
      extraHazardNoteEn:
        'Critical Hazard: Citrate-calcium dysregulation; risk of myocardial depression, filter thrombosis, or asystole!',
    },
    reassessmentPromptFa:
      'در مانیتورینگ آزمایشگاهی بیمار تحت CRRT با سیترات، کدام فواصل آزمایش و پایش فسفر جهت پیشگیری از عوارض الزامی است؟',
    reassessmentPromptEn:
      'In laboratory monitoring of citrate CRRT, what testing interval and electrolyte surveillance are mandatory?',
    reassessmentOptions: [
      {
        id: 'serial_abg_ica_q4h_and_phosphate',
        isCorrect: true,
        labelFa:
          'اندازه‌گیری گازهای خون و کلسیم یونیزه (مدار و سیستمیک) هر ۲ تا ۴ ساعت در فاز شروع و هر ۶ ساعت پس از تثبیت + پایش روزانه فسفر سرم و افزودن فسفات به سرم جهت پرهیز از هیپوفسفاتمی شدید ناشی از دیالیز',
        labelEn:
          'Serial circuit and systemic iCa²⁺ testing every 2–4 hours during titration and q6h thereafter + daily serum phosphate checks with IV replacement to prevent severe CRRT-induced hypophosphatemia',
        rationaleFa:
          'کاملاً درست است. تغییرات حاد در کلیرانس کبد می‌تواند سریعاً تعادل سیترات را به هم بزند، بنابراین پایش مکرر iCa²⁺ الزامی است. همچنین فیلترهای نوین CRRT فسفر را با سرعت بالا پاکسازی می‌کنند که بدون جایگزینی منجر به ضعف شدید عضلات تنفسی و شکست جدا شدن از ونتیلاتور می‌شود.',
        rationaleEn:
          'Precisely correct. Hepatic perfusion swings can abruptly destabilize citrate metabolism, requiring frequent iCa²⁺ reassessment. Continuous high-volume CRRT rapidly leaches phosphate; proactive phosphate repletion prevents respiratory muscle weakness and weaning failure.',
      },
      {
        id: 'no_labs_until_48h',
        isCorrect: false,
        labelFa:
          'نیازی به تکرار آزمایش نیست و بررسی بعد از ۴۸ ساعت کامل انجام شود',
        labelEn:
          'No laboratory testing needed until 48 hours of continuous filter operation have elapsed',
        rationaleFa:
          'نادرست و خطرناک؛ عدم آزمایش کلسیم برای ۴۸ ساعت قطعاً به ایست قلبی ناشی از اختلال کلسیم می‌انجامد.',
        rationaleEn:
          'Lethal error. Blind operation of citrate CRRT for 48 hours invites unrecognized fatal hypocalcemia or citrate lock.',
      },
      {
        id: 'stop_all_nutrition',
        isCorrect: false,
        labelFa:
          'قطع کامل تغذیه وریدی و روده‌ای برای جلوگیری از بار روی فیلتر دیالیز',
        labelEn:
          'Complete starvation and stopping all enteral/parenteral nutrition to minimize filter solute load',
        rationaleFa:
          'نادرست؛ بیمار سپسیس دچار هایپرکاتابولیسم شدید است و گرسنگی دادن سبب ضعف سیستم ایمنی و افزایش مرگ‌ومیر می‌شود.',
        rationaleEn:
          'Incorrect. Septic MODS is hypercatabolic; starving the patient causes immune exhaustion and muscle wasting.',
      },
      {
        id: 'drain_all_blood_daily',
        isCorrect: false,
        labelFa:
          'تخلیه روزانه کل خون مدار دستگاه به سطل زباله و ترانسفوزیون خون تازه به جای آن',
        labelEn:
          'Daily discarding of all blood remaining in the circuit tubing into biohazard waste and replacing with packed RBCs',
        rationaleFa:
          'نادرست و بی‌معنی؛ مدار در زمان تعویض فیلتر بازگردانی (Rinseback) می‌شود و دور ریختن خون سبب کم‌خونی شدید می‌شود.',
        rationaleEn:
          'Absurd and harmful. Discarding circuit volume daily without rinseback inflicts iatrogenic severe anemia.',
      },
    ],
    pearlFa:
      'مروارید بالینی CRRT با سیترات: ضد انعقاد با سیترات استاندارد طلایی طول عمر فیلتر است؛ اما کبد باید آن را بسوزاند. نسبت کلسیم تام به یونیزه (Total Ca / Ionized Ca) بالای ۲٫۵ نشان‌دهنده قطعی تجمع سیترات سمی (Citrate Lock) است. در این حالت باید دوز سیترات کم و دیالیزیت افزایش یابد تا کمپلکس دفع شود و کلسیم سیستمیک در ۱٫۱۲–۱٫۲۶ حفظ گردد.',
    pearlEn:
      'Citrate CRRT Clinical Pearl: Regional citrate anticoagulation is the gold standard for circuit patency without systemic bleeding. However, when hepatic perfusion falters, citrate cannot be cleared. A Total-to-Ionized Calcium ratio > 2.5 is the diagnostic hallmark of Citrate Accumulation ("Citrate Lock"). Lower citrate, increase dialysate clearance, and maintain systemic iCa²⁺ at 1.12–1.26 mmol/L.',
  },

  neurogenic_donor_optimization: {
    id: 'neurogenic_donor_optimization',
    code: 'CC-05',
    index: 4,
    category: 'donor_neurogenic',
    primarySystem: 'endocrine',
    targetAnatomyId: 'pituitary',
    targetScale: 'meso',
    titleFa:
      'طوفان اتونوم، مرگ مغزی و احیای اهداکننده عضو — درمان جایگزینی هورمونی سه‌گانه و مهار دیابت بی‌مزه (UOP 5.6 · SBP 74)',
    titleEn:
      'Brain Death Autonomic Storm & Organ Donor Optimization — Triple Hormone Replacement & Diabetes Insipidus Control (UOP 5.6, SBP 74)',
    subtitleFa:
      'مهار کلاپس وازوموتور پس از طوفان سمپاتیک + درمان هورمونی چهارگانه (وازوپرسین، لووتیروکسین، استروئید، انسولین) + محافظت آلوگرافت ریه و کلیه',
    subtitleEn:
      'Post-Herniation Vasomotor Collapse + Quadruple Hormone Resuscitation (Low-Dose Vasopressin, T4, Methylprednisolone, Insulin) + Lung-Protective Donorship',
    patientProfileFa:
      'زن ۳۶ ساله · خونریزی فاجعه‌بار ساب‌آراکنوئید (SAH) با مرگ ساقه مغز تایید شده · خانواده متمایل به اهدای عضو · کلاپس وازوپلژیک · پلی‌اوری دیابت بی‌مزه UOP 5.6 mL/kg/h',
    patientProfileEn:
      '36yo Female · Ruptured Aneurysmal SAH · Brain Death Formally Certified · Family Consented for Multiorgan Donation · Neurogenic Vasoplegia & Central DI',
    clinicalSummaryFa:
      'بیمار ۳۶ ساله به دنبال خونریزی شدید ناشی از آنوریسم مغزی و فتق ساقه مغز دچار مرگ مغزی قطعی شده است. پس از طوفان اولیه سمپاتیک، اتونوم مرکزی فروریخته و بیمار دچار وازودیلاتاسیون شدید، هیپوترمی و قطع کامل ترشح وازوپرسین (دیابت بی‌مزه مرکزی با ادرار رقیق ۵٫۶ mL/kg/h و سدیم ۱۶۱ mEq/L) شده است. هدف حفظ عملکرد پیوند قلب، ریه‌ها، کبد و کلیه‌هاست.',
    clinicalSummaryEn:
      'A 36-year-old female post-brainstem herniation from ruptured aneurysmal SAH is certified brain-dead with family consenting to multiorgan donation. Loss of hypothalamic-pituitary control triggers profound vasoplegia, hypothermia, thyroid axis collapse, and severe central diabetes insipidus with polyuria 5.6 mL/kg/h and Na⁺ 161 mEq/L.',
    telemetryValues: [
      {
        id: 'uop',
        labelFa: 'برون‌ده ادراری ساعتی (UOP)',
        labelEn: 'Hourly Urine Output (UOP)',
        value: '5.6',
        unit: 'mL/kg/h',
        reference: '1.0–2.5',
        status: 'critical',
      },
      {
        id: 'serum_na',
        labelFa: 'سدیم سرم (Hypernatremia)',
        labelEn: 'Serum Sodium (Central DI)',
        value: '161',
        unit: 'mEq/L',
        reference: '135–145',
        status: 'critical',
      },
      {
        id: 'map',
        labelFa: 'فشار متوسط شریانی (MAP)',
        labelEn: 'Mean Arterial Pressure (MAP)',
        value: '52',
        unit: 'mmHg',
        reference: '65–85',
        status: 'critical',
      },
      {
        id: 'free_t4',
        labelFa: 'تیروکسین آزاد (Free T4)',
        labelEn: 'Serum Free T4',
        value: '0.3',
        unit: 'ng/dL',
        reference: '0.8–1.8',
        status: 'critical',
      },
      {
        id: 'core_temp',
        labelFa: 'دمای مرکزی بدن (Poikilothermia)',
        labelEn: 'Core Temperature',
        value: '34.2',
        unit: '°C',
        reference: '36.0–37.5',
        status: 'caution',
      },
      {
        id: 'pf_ratio',
        labelFa: 'نسبت PaO₂/FiO₂ اهداکننده ریه',
        labelEn: 'Donor Lung PaO₂/FiO₂',
        value: '240',
        unit: 'mmHg',
        reference: '> 300',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'مکانیسم بیولوژیک کلاپس سریع همودینامیک و پلی‌اوری شدید در بیماران مرگ مغزی پس از فتق ساقه مغز چیست؟',
    interpretationPromptEn:
      'What is the pathophysiologic mechanism of acute cardiovascular collapse and massive polyuria following brainstem herniation and brain death?',
    interpretationOptions: [
      {
        id: 'sympathetic_loss_and_pituitary_infarction',
        isCorrect: true,
        labelFa:
          'قطع سیگنال‌های سمپاتیک بصل‌النخاع منجر به از بین رفتن تون عروقی و اتساع شدید محیطی می‌شود، و انفارکتوس هیپوتالاموس-هیپوفیز ترشح ADH را متوقف کرده و دیابت بی‌مزه مرکزی با دفع انبوه آب و هایپرناترمی ایجاد می‌کند',
        labelEn:
          'Loss of medullary sympathetic outflow causes profound vasoplegia, while ischemic necrosis of the hypothalamic-pituitary axis halts vasopressin (ADH) secretion, triggering massive Central Diabetes Insipidus and severe hypernatremic dehydration',
        rationaleFa:
          'کاملاً درست است. به دنبال فتق ساقه مغز، ابتدا طوفان کاتکولامینی (Autonomic Storm) و سپس تخریب کامل مراکز اتونوم رخ می‌دهد. نتیجه آن کلاپس وازوموتور، از بین رفتن کنترل دمای بدن (پویکیلودرمی)، و توقف کامل هورمون‌های هیپوفیز (ADH، TSH، ACTH) است که در صورت عدم مداخله باعث تخریب اندام‌های پیوندی می‌شود.',
        rationaleEn:
          'Precisely correct. Brainstem herniation triggers a transient massive sympathetic discharge followed by absolute sympathetic denervation (vasoplegia). Concomitantly, pituitary infarction abolishes vasopressin, T3/T4, and cortisol, causing life-threatening central DI (water diuresis), hypothermia, and metabolic arrest.',
      },
      {
        id: 'acute_tubular_necrosis_with_water_retention',
        isCorrect: false,
        labelFa:
          'نکروز حاد توبولار کلیه با احتباس شدید آب و سموم اورمیک در خون',
        labelEn:
          'Acute tubular necrosis causing severe oliguric fluid retention and uremia',
        rationaleFa:
          'نادرست؛ بیمار دارای خروجی ادرار ۵٫۶ mL/kg/h (پلی‌اوری شدید به علت نبود ADH) است، نه احتباس آب.',
        rationaleEn:
          'Incorrect. The patient is profoundly polyuric (5.6 mL/kg/h) due to complete lack of ADH, not in oliguric renal failure.',
      },
      {
        id: 'septic_endocarditis_destruction',
        isCorrect: false,
        labelFa:
          'اندوکاردیت حاد باکتریال با تخریب کامل دریچه‌های قلب در عرض چند ساعت',
        labelEn:
          'Acute fulminant bacterial endocarditis destroying heart valves within hours',
        rationaleFa:
          'نادرست؛ علت نارسایی قلبی و وازوموتور مرگ مغزی ایسکمیک است، نه عفونت میکروبی دریچه‌های قلب.',
        rationaleEn:
          'Incorrect. The hemodynamic collapse is neuroendocrine and neurovascular in origin, not infective endocarditis.',
      },
      {
        id: 'adrenal_medullary_adenoma',
        isCorrect: false,
        labelFa:
          'آدنوم فعال مدولای غده فوق کلیه با ترشح مداوم و کنترل‌نشده آدرنالین',
        labelEn:
          'Active adrenal medullary adenoma causing uncontrolled adrenaline storm',
        rationaleFa:
          'نادرست؛ بیمار در فاز کلاپس وازوپلژیک و افت فشار خون (MAP 52) ناشی از مهار سمپاتیک است.',
        rationaleEn:
          'Incorrect. After the initial autonomic storm, sympathetic tone collapses completely, leaving profound vasoplegia.',
      },
    ],
    strategyPromptFa:
      'پکیج درمانی بهینه احیا و بهینه‌سازی اهداکننده عضو جهت نجات قلب، ریه، کبد و کلیه‌ها کدام است؟',
    strategyPromptEn:
      'What is the optimal deceased-donor resuscitation bundle to preserve heart, lung, liver, and kidney allografts?',
    strategyOptions: [
      {
        id: 'quadruple_hormone_and_protective_fluids',
        isCorrect: true,
        labelFa:
          'درمان جایگزینی هورمونی چهارگانه (وازوپرسین با دوز کم برای کنترل DI و ارتقای تون عروق + T4 یا لووتیروکسین داخل وریدی + متیل‌پردنیزولون + انسولین) همراه با تهویه محافظتی ریه و پرهیز از اضافه بار مایع',
        labelEn:
          'Quadruple hormone resuscitation (low-dose vasopressin for DI and vascular tone + IV levothyroxine/T4 + methylprednisolone + insulin) with lung-protective ventilation and fluid-restrictive resuscitation',
        rationaleFa:
          'کاملاً درست است. پروتکل بین‌المللی احیای اهداکننده مبتنی بر جایگزینی هورمونی چهارگانه است: وازوپرسین (۰٫۵ تا ۲٫۴ U/h) دیابت بی‌مزه را مهار و تون عروق را بازمی‌گرداند؛ T4 قدرت پمپاژ میوکارد را احیا می‌کند؛ استروئید طوفان سایتوکینی مرگ مغزی را خاموش می‌کند؛ و محدود کردن مایعات از ادم ریه و رد پیوند آلوگرافت ریه جلوگیری می‌کند.',
        rationaleEn:
          'Precisely correct. The deceased donor resuscitation bundle requires quadruple hormone replacement therapy: low-dose vasopressin (controls DI and restores SVR without intense splanchnic constriction), IV T4 (reverses myocardial stun), high-dose methylprednisolone (blunts inflammatory cascade), and insulin. Restrictive fluids preserve donor lung viability.',
      },
      {
        id: 'fluid_overload_10l_crystalloids',
        isCorrect: false,
        labelFa:
          'تزریق سریع ۱۰ لیتر سرم نمکی برای جبران فوری ادرار بدون هیچ داروی هورمونی',
        labelEn:
          'Rapid aggressive infusion of 10 L normal saline to match urine losses without hormone replacement',
        rationaleFa:
          'نادرست و مخرب؛ بارگیری ۱۰ لیتر مایع سبب ادم ریوی شدید، نارسایی حاد پیوند ریه و آسیب به کبد پیوندی می‌شود.',
        rationaleEn:
          'Catastrophic error. 10 L of crystalloids floods the lungs, rendering donor lungs permanently un-transplantable.',
      },
      {
        id: 'high_dose_epinephrine_alone',
        isCorrect: false,
        labelFa:
          'تنها تجویز اپی‌نفرین با دوز فوق‌العاده بالا بدون تجویز وازوپرسین یا هورمون',
        labelEn:
          'High-dose epinephrine infusion alone without vasopressin or hormonal replacement',
        rationaleFa:
          'نادرست؛ دوز بالای کاتکولامول‌ها سبب وازوکانستریکشن شدید عروق کرونر و مزانتریک شده و پیوند قلب و کبد را می‌سوزاند.',
        rationaleEn:
          'Harmful mistake. Megadose catecholamines induce intense myocardial necrosis and visceral vasoconstriction, ruining organ grafts.',
      },
      {
        id: 'stop_all_monitors_and_extubate',
        isCorrect: false,
        labelFa:
          'اکستوباسیون فوری و خاموش کردن مانیتورها به دلیل احراز مرگ مغزی',
        labelEn:
          'Immediate extubation and turning off all monitors once brain death is certified',
        rationaleFa:
          'نادرست؛ در فرآیند اهدای عضو، اکسیژناسیون و پرفیوژن مکانیکی تا زمان حضور در اتاق عمل پیوند باید دقیقاً حفظ شود.',
        rationaleEn:
          'Disastrous error. The donor must be actively supported with mechanical ventilation and ICU care until organ procurement.',
      },
    ],
    titration: {
      modeLabelFa: 'پروتکل درمان هورمونی و احیای اهداکننده عضو (Donor Care)',
      modeLabelEn: 'Hormonal Resuscitation & Multi-Organ Donor Protocol',
      primaryMetricLabelFa: 'برون‌ده ادراری ساعتی کنترل دیابت بی‌مزه (UOP)',
      primaryMetricLabelEn: 'Hourly Urine Output / Central DI Control',
      primaryMetricShort: 'UOP',
      primaryMetricUnit: 'mL/kg/h',
      primaryMetricDecimals: 1,
      primaryAxisMin: 0.2,
      primaryAxisMax: 6.5,
      primaryAxisMid: 2.0,
      baselinePrimaryMetric: 5.6,
      secondaryMetricLabelFa: 'فشار متوسط شریانی پرفیوژن آلوگرافت‌ها (MAP)',
      secondaryMetricLabelEn: 'Allograft Perfusion MAP',
      secondaryMetricShort: 'MAP',
      secondaryMetricUnit: 'mmHg',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 45,
      secondaryAxisMax: 105,
      secondaryAxisMid: 75,
      baselineSecondaryMetric: 52,
      clinicalIndexLabelFa: 'شاخص نگهداری و بقای آلوگرافت‌های پیوندی',
      clinicalIndexLabelEn: 'Allograft Viability & Endocrine Homeostasis Index',
      primaryControl: {
        labelFa: 'دوز انفوزیون پیوسته وازوپرسین (Vasopressin Infusion)',
        labelEn: 'Vasopressin Infusion Rate',
        unit: 'U/h',
        min: 0.0,
        max: 3.5,
        step: 0.1,
        initial: 0.3,
        targetMin: 1.4,
        targetMax: 2.2,
        optimal: 1.8,
        decimals: 1,
      },
      secondaryControl: {
        labelFa: 'پکیج هورمونی T4، متیل‌پردنیزولون و اینوتروپ (Hormone Bundle)',
        labelEn: 'T4 + Steroid + Hemodynamic Support',
        unit: '%',
        min: 0,
        max: 100,
        step: 1,
        initial: 25,
        targetMin: 75,
        targetMax: 92,
        optimal: 85,
        decimals: 0,
      },
      targetPrimaryMin: 1.0,
      targetPrimaryMax: 2.5,
      targetSecondaryMin: 68,
      targetSecondaryMax: 84,
      targetGoalFa:
        'هدف: کنترل پلی‌اوری دیابت بی‌مزه و رساندن UOP به ۱٫۰ تا ۲٫۵ mL/kg/h با وازوپرسین ۱٫۴ تا ۲٫۲ U/h، و تثبیت MAP در ۶۸ تا ۸۴ mmHg با پکیج هورمونی ۷۵ تا ۹۲٪',
      targetGoalEn:
        'Target: Control central DI to UOP 1.0–2.5 mL/kg/h via Vasopressin 1.4–2.2 U/h + MAP 68–84 mmHg via Hormone Bundle 75–92%',
      lowPrimaryNoteFa:
        'خطر: دوز بالای وازوپرسین (>2.2 U/h) سبب اولیگوری (<1.0)، انقباض بیش از حد عروق احشایی و ایسکمی کبد پیوندی می‌شود.',
      lowPrimaryNoteEn:
        'Critical: Excessive vasopressin (>2.2 U/h) causes oliguria (<1.0), splanchnic vasoconstriction, and ischemic liver graft injury.',
      targetNoteFa:
        'محدوده بهینه: هومئوستاز کامل غددی، حفظ همودینامیک با حداقل وازوپریسر و سلامت کامل قلب، ریه و کلیه‌ها.',
      targetNoteEn:
        'Optimal Window: Restored endocrine axis, preserved donor lungs and kidneys, and stable allograft perfusion.',
      highPrimaryNoteFa:
        'هشدار: وازوپرسین ناکافی (<1.4 U/h)؛ دیابت بی‌مزه کنترل‌نشده (UOP > 2.5)، دفع حجم و هایپرناترمی شدید آلوگرافت‌ها را تخریب می‌کند.',
      highPrimaryNoteEn:
        'Warning: Inadequate vasopressin (<1.4 U/h); uncontrolled central DI (UOP > 2.5) and hypernatremic dehydration damage kidney/liver grafts.',
      lowSecondaryNoteFa:
        'هشدار: حمایت هورمونی-همودینامیک ناکافی (<75%)؛ کلاپس عروقی و پرفیوژن ناکافی اندام‌ها.',
      lowSecondaryNoteEn:
        'Warning: Sub-therapeutic hormone bundle (<75%); persistent hypotension impairs organ recovery.',
      highSecondaryNoteFa:
        'هشدار: حمایت بیش از حد (>92%) با فشار خون بالا می‌تواند باعث ادم ریوی نوروژنیک و رد پیوند ریه شود.',
      highSecondaryNoteEn:
        'Hazard: Excessive support (>92%) triggers hypertension and damages capillary membranes in donor lungs.',
      extraHazardNoteFa:
        'هشدار بحرانی: عدم تعادل هورمونی؛ خطر از دست رفتن قطعی آلوگرافت‌های پیوندی!',
      extraHazardNoteEn:
        'Critical Hazard: Endocrine and hemodynamic collapse; irreversible loss of donor transplant organs!',
    },
    reassessmentPromptFa:
      'کدام استراتژی تصحیح سدیم سرم و مایع‌درمانی جهت پیشگیری از نارسایی اولیه پیوند کبد و کلیه (Primary Non-Function) الزامی است؟',
    reassessmentPromptEn:
      'What serum sodium management and fluid strategy are mandatory to prevent allograft Primary Non-Function in liver and kidney recipients?',
    reassessmentOptions: [
      {
        id: 'hypotonic_d5w_and_sodium_under_150',
        isCorrect: true,
        labelFa:
          'تجویز مایعات هیپوتونیک (دکستروز ۵٪ در آب یا نیم‌سالین) برای کاهش تدریجی و حفظ سدیم سرم زیر ۱۵۰ mEq/L جهت پیشگیری از شوک اسموتیک و نارسایی اولیه پیوند کبد و کلیه',
        labelEn:
          'Administer hypotonic fluids (D5W or half-normal saline) to gradually lower and maintain donor serum sodium < 150 mEq/L to prevent graft Primary Non-Function',
        rationaleFa:
          'کاملاً درست است. سدیم سرم اهداکننده بالاتر از ۱۵۵ mEq/L یک ریسک‌فاکتور مستقل بسیار قوی برای شکست پیوند و نارسایی اولیه آلوگرافت کبد و کلیه (Primary Non-Function) است. با مایعات هیپوتونیک و وازوپرسین، سدیم به آرامی در محدوده ۱۳۵ تا ۱۵۰ تثبیت می‌شود.',
        rationaleEn:
          'Precisely correct. Donor serum sodium > 155 mEq/L is an independent predictor of allograft Primary Non-Function, especially in liver and renal transplants. Gradual correction with D5W and vasopressin targeting sodium 135–150 mEq/L ensures recipient graft survival.',
      },
      {
        id: 'hypertonic_3_percent_saline_boluses',
        isCorrect: false,
        labelFa:
          'تزریق بولوس سالین ۳٪ هایپرتونیک برای بالا بردن سدیم سرم به بالای ۱۷۵ mEq/L',
        labelEn:
          'Boluses of 3% hypertonic saline to elevate serum sodium above 175 mEq/L',
        rationaleFa:
          'نادرست و مخرب؛ سدیم بالای ۱۷۵ موجب مرگ سلول‌های اندام‌های پیوندی و رد قطعی کلیه و کبد می‌شود.',
        rationaleEn:
          'Disastrous error. Pushing sodium > 175 mEq/L induces severe osmotic cell lysis and renders organs un-transplantable.',
      },
      {
        id: 'aggressive_fluid_removal_with_high_dose_lasix',
        isCorrect: false,
        labelFa:
          'تزریق دوز بالای لازیکس جهت افزایش بیشتر خروجی ادرار به بالای ۱۰ لیتر در روز',
        labelEn:
          'High-dose loop diuretics to intentionally drive urine output above 10 liters per day',
        rationaleFa:
          'نادرست؛ بیمار خود دچار دیابت بی‌مزه با ادرار ۵٫۶ است و لازیکس بیمار را به کلاپس هیپوولمیک مرگبار می‌برد.',
        rationaleEn:
          'Lethal error. The patient already has polyuria from lack of ADH; diuretics cause fatal exsanguinating dehydration.',
      },
      {
        id: 'cold_storage_before_surgery',
        isCorrect: false,
        labelFa:
          'نگهداری بیمار در اتاق عمل زیر آب یخ برای ۴۸ ساعت قبل از برداشت عضو',
        labelEn:
          'Placing the donor in an ice water pool for 48 hours prior to surgical organ procurement',
        rationaleFa:
          'نادرست؛ سرد کردن بدن اهداکننده پیش از کلمپ کردن عروق در اتاق عمل ممنوع است و سبب آریتمی و ایست قلبی می‌شود.',
        rationaleEn:
          'Absurd error. Donor core temperature must be actively kept warm (36–37.5°C) until cross-clamp in the operating theater.',
      },
    ],
    pearlFa:
      'مروارید بالینی احیای اهداکننده عضو: در بیمار مرگ مغزی، درمان هورمونی چهارگانه (وازوپرسین دوز کم، T4، متیل‌پردنیزولون و انسولین) استاندارد نجات آلوگرافت‌هاست. سدیم سرم اهداکننده را حتماً زیر ۱۵۰ mEq/L نگه دارید زیرا هایپرناترمی بالا عامل اصلی نارسایی زودهنگام کبد پیوندی است. مایع‌درمانی محدود با PEEP کافی، امکان پیوند دو ریه سالم را مهیا می‌سازد.',
    pearlEn:
      'Organ Donor Resuscitation Clinical Pearl: Quadruple hormone replacement (low-dose vasopressin, T4, high-dose steroid, insulin) is the cornerstone of multiorgan preservation. Rigorously maintain donor serum sodium < 150 mEq/L with hypotonic fluids to prevent liver/kidney Primary Non-Function. Fluid-restrictive ventilation saves lungs for transplantation.',
  },
};

export const CRITICAL_CARE_MODS_CASE_LIST: readonly CriticalCareModsCaseSpec[] =
  CRITICAL_CARE_MODS_CASE_IDS.map((id) => CRITICAL_CARE_MODS_CASES[id]);

function roundTo(value: number, decimals: number): number {
  if (!Number.isFinite(value)) return 0;
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function clampControlValue(
  ctrl: CriticalCareControlSpec,
  rawValue: number,
): number {
  if (!Number.isFinite(rawValue)) return ctrl.initial;
  const stepped =
    Math.round((rawValue - ctrl.min) / ctrl.step) * ctrl.step + ctrl.min;
  return roundTo(Math.max(ctrl.min, Math.min(ctrl.max, stepped)), ctrl.decimals);
}

export function simulateCriticalCareModsTelemetry(
  spec: CriticalCareModsCaseSpec,
  rawPrimary: number,
  rawSecondary: number,
): CriticalCareTelemetrySimulation {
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

  if (spec.id === 'refractory_cardiogenic_va_ecmo') {
    // Primary: ECMO Blood Flow (1.5..5.5 L/min, opt 4.2)
    // Secondary: Impella Venting Level (0..9 P-level, opt 7)
    const flowGain = (Math.min(5.0, primaryControlValue) / 4.2) * 1.35;
    const ventingBonus = (Math.min(8, secondaryControlValue) / 7) * 0.15;
    const harlequinDrop =
      primaryControlValue > 4.6 ? (primaryControlValue - 4.6) * 0.4 : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(
        1.0,
        Math.min(3.8, 1.3 + flowGain + ventingBonus - harlequinDrop),
      ),
      1,
    );
    // At opt (4.2, 7): 1.3 + 1.35 + 0.15 = 2.8 L/min/m² (target 2.2–3.2)

    const ventDrop =
      (Math.min(8, secondaryControlValue) / 7) * 13.5;
    const afterloadRise =
      primaryControlValue >= 4.0 ? (primaryControlValue - 4.0) * 2.2 : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(6, Math.min(32, 26 - ventDrop + afterloadRise)),
      0,
    );
    // At opt (4.2, 7): 26 - 13.5 + 0.44 = 13 mmHg (target 10–16)

    clinicalIndexText =
      secondaryControlValue < 6 || predictedSecondaryMetric > 16
        ? 'LV DISTENSION / EDEMA!'
        : primaryControlValue < 3.8
          ? 'SYSTEMIC HYPOPERFUSION!'
          : primaryControlValue > 4.6
            ? 'HARLEQUIN SYNDROME RISK!'
            : secondaryControlValue > 8
              ? 'IMPELLA SUCTION ALARM!'
              : 'ECPELLA Decompressed';

    extraHazard =
      primaryControlValue < 3.8 ||
      primaryControlValue > 4.6 ||
      secondaryControlValue < 6 ||
      secondaryControlValue > 8;
  } else if (spec.id === 'severe_ards_vv_ecmo') {
    // Primary: Circuit Blood Flow (2.0..6.0 L/min, opt 4.6)
    // Secondary: Sweep Gas Flow (1.0..10.0 L/min, opt 5.5)
    const bloodO2Gain =
      (Math.min(5.2, primaryControlValue) / 4.6) * 32;
    const sweepRecruit = (Math.min(7.0, secondaryControlValue) / 5.5) * 3;

    predictedPrimaryMetric = roundTo(
      Math.max(35, Math.min(115, 48 + bloodO2Gain + sweepRecruit)),
      0,
    );
    // At opt (4.6, 5.5): 48 + 32 + 3 = 83 mmHg (target 65–90)

    const co2Clearance =
      (Math.min(7.0, secondaryControlValue) / 5.5) * 32;
    const flowCo2Help = (Math.min(5.0, primaryControlValue) / 4.6) * 2;

    predictedSecondaryMetric = roundTo(
      Math.max(25, Math.min(88, 76 - co2Clearance - flowCo2Help)),
      0,
    );
    // At opt (4.6, 5.5): 76 - 32 - 2 = 42 mmHg (target 38–48)

    clinicalIndexText =
      secondaryControlValue > 6.5 || predictedSecondaryMetric < 38
        ? 'RAPID ALKALOSIS / SEIZURE!'
        : predictedPrimaryMetric < 65
          ? 'SEVERE HYPOXEMIA!'
          : predictedSecondaryMetric > 48
            ? 'ACUTE RESPIRATORY ACIDOSIS!'
            : primaryControlValue > 5.0
              ? 'DRAINAGE CHATTER / CAVITATION!'
              : 'Restful Normocapnia';

    extraHazard =
      primaryControlValue < 4.2 ||
      primaryControlValue > 5.0 ||
      secondaryControlValue < 4.5 ||
      secondaryControlValue > 6.5;
  } else if (spec.id === 'post_cardiac_arrest_ttm') {
    // Primary: Endovascular Cooling Power (0..100 %, opt 75)
    // Secondary: Norepinephrine Titration (0.0..1.5 mcg/kg/min, opt 0.6)
    const tempDrop = (Math.min(85, primaryControlValue) / 75) * 3.3;

    predictedPrimaryMetric = roundTo(
      Math.max(32.0, Math.min(39.5, 38.8 - tempDrop)),
      1,
    );
    // At opt (75, 0.6): 38.8 - 3.3 = 35.5 °C (target 35.0–36.2)

    const mapPressorGain =
      (Math.min(0.85, secondaryControlValue) / 0.6) * 27;
    const tempVasomotor =
      primaryControlValue >= 60 ? (primaryControlValue - 60) * 0.08 : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(50, Math.min(110, 58 + mapPressorGain + tempVasomotor)),
      0,
    );
    // At opt (75, 0.6): 58 + 27 + 1.2 = 86 mmHg (target 78–92)

    clinicalIndexText =
      primaryControlValue < 68 || predictedPrimaryMetric > 36.2
        ? 'FEVER / METABOLIC SURGE!'
        : predictedSecondaryMetric < 78
          ? 'CEREBRAL HYPOPERFUSION!'
          : predictedPrimaryMetric < 35.0
            ? 'OVERSHOOT HYPOTHERMIA!'
            : secondaryControlValue > 0.75
              ? 'EXCESSIVE SVR / AFTERLOAD!'
              : 'Target TTM & Perfusion';

    extraHazard =
      primaryControlValue < 68 ||
      primaryControlValue > 82 ||
      secondaryControlValue < 0.45 ||
      secondaryControlValue > 0.75;
  } else if (spec.id === 'septic_mods_crrt_citrate') {
    // Primary: Pre-Filter Citrate Dose (1.5..5.0 mmol/L blood, opt 3.2)
    // Secondary: Systemic CaCl2 Infusion (0.5..3.5 mmol/h, opt 2.1)
    const chelation =
      (Math.min(3.8, primaryControlValue) / 3.2) * 0.42;

    predictedPrimaryMetric = roundTo(
      Math.max(0.18, Math.min(0.85, 0.72 - chelation)),
      2,
    );
    // At opt (3.2, 2.1): 0.72 - 0.42 = 0.30 mmol/L (target 0.25–0.35)

    const caReplacement =
      (Math.min(2.6, secondaryControlValue) / 2.1) * 0.40;
    const citrateOverloadDrop =
      primaryControlValue > 3.6 ? (primaryControlValue - 3.6) * 0.08 : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(
        0.65,
        Math.min(1.48, 0.82 + caReplacement - citrateOverloadDrop),
      ),
      2,
    );
    // At opt (3.2, 2.1): 0.82 + 0.40 - 0 = 1.22 mmol/L (target 1.12–1.26)

    clinicalIndexText =
      primaryControlValue > 3.6 || predictedSecondaryMetric < 1.12
        ? 'CITRATE LOCK / HYPOCALCEMIA!'
        : predictedPrimaryMetric > 0.35
          ? 'FILTER CLOTTING IMMINENT!'
          : predictedSecondaryMetric > 1.26
            ? 'HYPERCALCEMIA / ARRHYTHMIA!'
            : primaryControlValue < 2.8
              ? 'SUB-THERAPEUTIC CHELATION!'
              : 'RCA Citrate Balanced';

    extraHazard =
      primaryControlValue < 2.8 ||
      primaryControlValue > 3.6 ||
      secondaryControlValue < 1.8 ||
      secondaryControlValue > 2.4;
  } else {
    // neurogenic_donor_optimization
    // Primary: Vasopressin Infusion (0.0..3.5 U/h, opt 1.8)
    // Secondary: Hormone Replacement Bundle (0..100 %, opt 85)
    const diControlDrop =
      (Math.min(2.4, primaryControlValue) / 1.8) * 3.8;

    predictedPrimaryMetric = roundTo(
      Math.max(0.4, Math.min(6.2, 5.6 - diControlDrop)),
      1,
    );
    // At opt (1.8, 85): 5.6 - 3.8 = 1.8 mL/kg/h (target 1.0–2.5)

    const mapHormoneGain =
      (Math.min(95, secondaryControlValue) / 85) * 19;
    const avpPressorSupport =
      (Math.min(2.4, primaryControlValue) / 1.8) * 6;

    predictedSecondaryMetric = roundTo(
      Math.max(45, Math.min(105, 52 + mapHormoneGain + avpPressorSupport)),
      0,
    );
    // At opt (1.8, 85): 52 + 19 + 6 = 77 mmHg (target 68–84)

    clinicalIndexText =
      primaryControlValue < 1.4 || predictedPrimaryMetric > 2.5
        ? 'UNCONTROLLED DIABETES INSIPIDUS!'
        : predictedSecondaryMetric < 68
          ? 'VASOMOTOR COLLAPSE!'
          : primaryControlValue > 2.2
            ? 'SPLANCHNIC VASOCONSTRICTION!'
            : secondaryControlValue > 92
              ? 'PULMONARY EDEMA RISK!'
              : 'Allografts Optimized';

    extraHazard =
      primaryControlValue < 1.4 ||
      primaryControlValue > 2.2 ||
      secondaryControlValue < 75 ||
      secondaryControlValue > 92;
  }

  let primaryZone: CriticalCarePrimaryZone = 'target';
  if (predictedPrimaryMetric < spec.titration.targetPrimaryMin) {
    primaryZone = 'low_hazard';
  } else if (predictedPrimaryMetric > spec.titration.targetPrimaryMax) {
    primaryZone = 'high_hazard';
  }

  let secondaryZone: CriticalCareSecondaryZone = 'target';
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

  // Deterministic 12-hour dual-channel trajectories (25 samples: 0h..12h)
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
    const easeP = 1 - Math.exp(-3.2 * progress);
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

    const easeS = 1 - Math.exp(-3.5 * progress);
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

export function getClinicalCriticalCareModsCaseSpec(
  caseId: CriticalCareModsCaseId,
): CriticalCareModsCaseSpec {
  return CRITICAL_CARE_MODS_CASES[caseId];
}

export function createInitialClinicalCriticalCareModsState(): ClinicalCriticalCareModsState {
  return {
    view: 'hub',
    activeCaseId: null,
    activeRun: null,
    lastResult: null,
    caseResults: {},
  };
}

export function openClinicalCriticalCareModsCase(
  state: ClinicalCriticalCareModsState,
  caseId: CriticalCareModsCaseId,
): ClinicalCriticalCareModsState {
  const spec = getClinicalCriticalCareModsCaseSpec(caseId);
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

export function submitClinicalCriticalCareModsInterpretation(
  state: ClinicalCriticalCareModsState,
  optionId: string,
): ClinicalCriticalCareModsState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getClinicalCriticalCareModsCaseSpec(run.caseId);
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

export function submitClinicalCriticalCareModsStrategy(
  state: ClinicalCriticalCareModsState,
  optionId: string,
): ClinicalCriticalCareModsState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getClinicalCriticalCareModsCaseSpec(run.caseId);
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

export function setClinicalCriticalCareModsPrimary(
  state: ClinicalCriticalCareModsState,
  rawValue: number,
): ClinicalCriticalCareModsState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getClinicalCriticalCareModsCaseSpec(run.caseId);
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

export function setClinicalCriticalCareModsSecondary(
  state: ClinicalCriticalCareModsState,
  rawValue: number,
): ClinicalCriticalCareModsState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getClinicalCriticalCareModsCaseSpec(run.caseId);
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

export function selectClinicalCriticalCareModsReassessment(
  state: ClinicalCriticalCareModsState,
  optionId: string,
): ClinicalCriticalCareModsState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getClinicalCriticalCareModsCaseSpec(run.caseId);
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

export function submitClinicalCriticalCareModsStabilization(
  state: ClinicalCriticalCareModsState,
): ClinicalCriticalCareModsState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }

  const spec = getClinicalCriticalCareModsCaseSpec(run.caseId);
  const sim = simulateCriticalCareModsTelemetry(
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
          'هر دو کانال مراقبت‌های ویژه و همودینامیک در محدوده ایمن تثبیت شدند! پیش از ثبت نهایی، اقدام پیگیری بالینی را انتخاب کنید.',
        feedbackEn:
          'Both critical care and hemodynamic channels are inside the safe window! Select the bedside follow-up action before confirming.',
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

  const result: CriticalCareModsCaseResult = {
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
  const mergedBest: CriticalCareModsCaseResult =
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

export function tickClinicalCriticalCareModsCase(
  state: ClinicalCriticalCareModsState,
  deltaSeconds: number,
): ClinicalCriticalCareModsState {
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

export function returnToClinicalCriticalCareModsHub(
  state: ClinicalCriticalCareModsState,
): ClinicalCriticalCareModsState {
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

export function openClinicalCriticalCareModsCompleteView(
  state: ClinicalCriticalCareModsState,
): ClinicalCriticalCareModsState {
  const summary = computeClinicalCriticalCareModsSummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalCriticalCareModsSummary(
  state: ClinicalCriticalCareModsState,
): ClinicalCriticalCareModsSummary {
  const totalCases = CRITICAL_CARE_MODS_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let stabPrecSum = 0;

  for (const id of CRITICAL_CARE_MODS_CASE_IDS) {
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

  let rank: CriticalCareModsRank = 'critical_care_intern';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'master_critical_care_fellow';
  } else if (isComplete && totalStars >= 11) {
    rank = 'resuscitation_director';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'ecmo_fellow';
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
