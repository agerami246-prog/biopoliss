import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const ENDOCRINOLOGY_CASE_IDS = [
  'hhs_hyperosmolar_crisis',
  'thyroid_storm_crisis',
  'adrenal_crisis_shock',
  'myxedema_coma_crisis',
  'pheochromocytoma_crisis',
] as const;

export type EndocrinologyCaseId = (typeof ENDOCRINOLOGY_CASE_IDS)[number];

export type EndocrinologyCategory =
  | 'glycemic_metabolic'
  | 'thyroid_metabolic'
  | 'adrenal_pituitary';

export type EndocrinologyFilterCategory = 'all' | EndocrinologyCategory;

export type EndocrinologyView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type EndocrinologyStep = 'interpretation' | 'strategy' | 'stabilization';

export type EndocrinePrimaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type EndocrineSecondaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type EndocrinologyRank =
  | 'endocrine_intern'
  | 'metabolic_fellow'
  | 'endocrine_specialist'
  | 'chief_endocrinologist';

export interface EndocrinologyTelemetryMetric {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface EndocrinologyOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface EndocrinologyControlSpec {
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

export interface EndocrinologyTitrationSpec {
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
  primaryControl: EndocrinologyControlSpec;
  secondaryControl: EndocrinologyControlSpec;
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
}

export interface EndocrinologyCaseSpec {
  id: EndocrinologyCaseId;
  code: string;
  index: number;
  category: EndocrinologyCategory;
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
  telemetryValues: readonly EndocrinologyTelemetryMetric[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly EndocrinologyOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly EndocrinologyOptionSpec[];
  titration: EndocrinologyTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly EndocrinologyOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActiveEndocrinologyRun {
  caseId: EndocrinologyCaseId;
  step: EndocrinologyStep;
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

export interface EndocrinologyCaseResult {
  caseId: EndocrinologyCaseId;
  score: number;
  stars: 1 | 2 | 3;
  diagnosticMistakes: number;
  titrationMistakes: number;
  interpretationAccuracyPercent: number;
  endocrinePrecisionPercent: number;
  finalPrimaryValue: number;
  finalPrimaryLabel: string;
  finalPrimaryUnit: string;
  finalSecondaryValue: number;
  finalSecondaryLabel: string;
  finalSecondaryUnit: string;
  elapsedSeconds: number;
}

export interface ClinicalEndocrinologyState {
  view: EndocrinologyView;
  activeCaseId: EndocrinologyCaseId | null;
  activeRun: ActiveEndocrinologyRun | null;
  lastResult: EndocrinologyCaseResult | null;
  caseResults: Partial<Record<EndocrinologyCaseId, EndocrinologyCaseResult>>;
}

export interface ClinicalEndocrinologySummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageEndocrinePrecision: number;
  rank: EndocrinologyRank;
}

export interface EndocrinologyTelemetrySimulation {
  primaryControlValue: number;
  secondaryControlValue: number;
  predictedPrimaryMetric: number;
  predictedSecondaryMetric: number;
  clinicalIndexText: string;
  primaryZone: EndocrinePrimaryZone;
  secondaryZone: EndocrineSecondaryZone;
  axisUnstable: boolean;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  primaryPoints: readonly { h: number; value: number }[];
  secondaryPoints: readonly { h: number; value: number }[];
}

export const ENDOCRINOLOGY_CASES: Record<
  EndocrinologyCaseId,
  EndocrinologyCaseSpec
> = {
  hhs_hyperosmolar_crisis: {
    id: 'hhs_hyperosmolar_crisis',
    code: 'END-01',
    index: 0,
    category: 'glycemic_metabolic',
    primarySystem: 'endocrine',
    targetAnatomyId: 'insulin_hormone',
    targetScale: 'micro',
    titleFa: 'سندرم هیپراسمولار هیپرگلیسمیک (HHS · قند ۷۸۰ و اسمولالیته ۳۴۸)',
    titleEn: 'Hyperosmolar Hyperglycemic State (HHS · Glucose 780, Osm 348)',
    subtitleFa: 'کم‌آبی عمیق و هیپراسمولالیته · احیای حجم پیش از انسولین دوز پایین',
    subtitleEn: 'Severe Hyperosmolar Dehydration · Volume First + Low-Dose Insulin',
    patientProfileFa:
      'بیمار ۷۱ ساله · دیابت نوع ۲ · قند ۷۸۰ mg/dL · اسمولالیته ۳۴۸ · pH 7.34',
    patientProfileEn:
      '71-year-old · Type 2 DM · Glucose 780 mg/dL · Osm 348 · pH 7.34',
    clinicalSummaryFa:
      'بیمار مسن مبتلا به دیابت نوع ۲ پس از یک هفته عفونت تنفسی و کاهش مصرف مایعات با خواب‌آلودگی شدید و کم‌آبی عمیق (کمبود تخمینی ۸ تا ۱۰ لیتر آب) بستری شده است. قند خون ۷۸۰ و اسمولالیته مؤثر سرم ۳۴۸ است اما کتواسیدوز بارز وجود ندارد (pH 7.34).',
    clinicalSummaryEn:
      'Older adult with Type 2 diabetes presents obtunded and profoundly dehydrated (estimated 8–10 L water deficit) after a week of poor intake. Blood glucose is 780 mg/dL and effective serum osmolality is 348 mOsm/kg without severe ketoacidosis (pH 7.34).',
    telemetryValues: [
      {
        id: 'glu',
        labelFa: 'قند خون (Glucose)',
        labelEn: 'Blood Glucose',
        value: '780',
        unit: 'mg/dL',
        reference: '70–140',
        status: 'critical',
      },
      {
        id: 'osm',
        labelFa: 'اسمولالیته مؤثر',
        labelEn: 'Effective Osm',
        value: '348',
        unit: 'mOsm/kg',
        reference: '275–295',
        status: 'critical',
      },
      {
        id: 'k',
        labelFa: 'پتاسیم سرم (K⁺)',
        labelEn: 'Serum K⁺',
        value: '3.7',
        unit: 'mEq/L',
        reference: '3.5–5.0',
        status: 'caution',
      },
      {
        id: 'ph',
        labelFa: 'اسیدیته خون (pH)',
        labelEn: 'Venous pH',
        value: '7.34',
        unit: '',
        reference: '7.35–7.45',
        status: 'normal',
      },
    ],
    interpretationPromptFa:
      'چرا در بحران HHS، احیای حجم داخل‌عروقی با کریستالوئید مقدم بر شروع انفوزیون انسولین (و با دوز پایین‌تر نسبت به DKA) است؟',
    interpretationPromptEn:
      'Why must IV fluid resuscitation precede low-dose insulin infusion in HHS compared with standard DKA management?',
    interpretationOptions: [
      {
        id: 'fluids_first_prevent_vascular_collapse',
        isCorrect: true,
        labelFa:
          'تزریق زودهنگام انسولین دوز بالا پیش از جبران حجم، گلوکز و آب را ناگهانی به داخل سلول می‌کشد و موجب کلاپس عروقی، افت سریع اسمولالیته و ادم مغزی می‌شود',
        labelEn:
          'Starting high-dose insulin before fluid resuscitation shifts glucose and water abruptly intracellularly, triggering vascular collapse and rapid osmotic drops that risk cerebral edema',
        rationaleFa:
          'دقیق است! در HHS خودِ احیای مایع باعث رقیق‌شدن گلوکز و بهبود دفع ادراری قند می‌شود؛ بنابراین ابتدا حجم خون تثبیت و سپس انسولین با دوز ملایم (۰٫۰۵ تا ۰٫۰۸ u/kg/h) تیتر می‌گردد.',
        rationaleEn:
          'Exact! Aggressive volume restoration alone lowers glucose and restores tissue perfusion—allowing gentle low-dose insulin (0.05–0.08 u/kg/h) without vascular crash or cerebral edema.',
      },
      {
        id: 'hhs_requires_double_insulin_bolus',
        isCorrect: false,
        labelFa:
          'در HHS باید بولوس دو برابر انسولین وریدی تزریق کرد تا قند ظرف ۲ ساعت به ۱۰۰ برسد',
        labelEn:
          'Give a double IV insulin bolus to drop blood glucose to 100 mg/dL within 2 hours',
        rationaleFa:
          'سقوط سریع قند و اسمولالیته (بیش از ۳ mOsm/kg در ساعت) موجب ورود ناگهانی آب به مغز و ادم مغزی مرگبار و افت شدید پتاسیم می‌شود.',
        rationaleEn:
          'Dropping glucose and osmolality rapidly (> 3 mOsm/kg/h) precipitates cerebral edema, cardiovascular collapse, and severe hypokalemia.',
      },
      {
        id: 'hhs_has_no_potassium_deficit',
        isCorrect: false,
        labelFa:
          'در HHS کمبود کل پتاسیم بدن وجود ندارد و نیازی به پایش K⁺ هنگام تزریق انسولین نیست',
        labelEn:
          'Total body potassium is normal in HHS, so K⁺ monitoring is unnecessary during insulin therapy',
        rationaleFa:
          'دیورز اسموتیک چندروزه ذخایر پتاسیم بدن را به‌شدت تخلیه کرده است و انسولین می‌تواند K⁺ را به‌سرعت به سطح آریتمی‌زا سقوط دهد.',
        rationaleEn:
          'Prolonged osmotic diuresis depletes total body potassium; insulin rapidly shifts K⁺ intracellularly and can trigger lethal arrhythmia.',
      },
    ],
    strategyPromptFa:
      'ایمن‌ترین بسته درمانی ۱۲ ساعت اول برای تثبیت HHS کدام است؟',
    strategyPromptEn:
      'Select the safest first-12-hour stabilization bundle for severe HHS:',
    strategyOptions: [
      {
        id: 'isotonic_fluid_then_low_dose_insulin_kcl',
        isCorrect: true,
        labelFa:
          'احیای گام‌به‌گام با نرمال سالین ۰٫۹٪ (سپس تغییر به ۰٫۴۵٪ بر اساس سدیم اصلاح‌شده) + جایگزینی پتاسیم + انسولین وریدی دوز پایین با هدف افت تدریجی اسمولالیته (≤ 3 mOsm/kg/h)',
        labelEn:
          'Staged 0.9% saline resuscitation (transitioning to 0.45% by corrected Na⁺) + K⁺ repletion + low-dose IV insulin targeting smooth osmolality decline (≤ 3 mOsm/kg/h)',
        rationaleFa:
          'انتخاب طلایی! ترکیب جبران حجم تدریجی، محافظت از پتاسیم و دوز ملایم انسولین، قند را به محدوده ایمن ۲۰۰–۲۹۰ و اسمولالیته را بدون ادم مغزی پایین می‌آورد.',
        rationaleEn:
          'Gold standard! Staged fluid resuscitation, proactive K⁺ replacement, and gentle insulin bring glucose into 200–290 mg/dL while keeping osmotic shifts brain-safe.',
      },
      {
        id: 'subcutaneous_basal_only_no_fluids',
        isCorrect: false,
        labelFa:
          'تزریق انسولین زیرجلدی طولانی‌اثر بدون سرم وریدی به‌دلیل سن بالای بیمار',
        labelEn:
          'Subcutaneous basal insulin only without IV fluids due to patient age',
        rationaleFa:
          'در کم‌آبی ۸ تا ۱۰ لیتری، جذب زیرجلدی نامطمئن است و بدون احیای مایع، شوک هیپوولمیک و ترومبوز عروقی رخ می‌دهد.',
        rationaleEn:
          'With an 8–10 L deficit, subcutaneous absorption is erratic and omitting IV fluids risks hypovolemic shock and thrombosis.',
      },
      {
        id: 'immediate_free_water_bolus_4l',
        isCorrect: false,
        labelFa:
          'تزریق فوری ۴ لیتر سرم قندی ۵٪ (D5W) ظرف ۲ ساعت برای رقیق کردن خون',
        labelEn:
          'Rapidly infuse 4 L of hypotonic D5W over 2 hours to dilute serum',
        rationaleFa:
          'تزریق سریع مایع هیپوتونیک پیش از تثبیت همودینامیک، قند را بدتر کرده و افت ناگهانی اسمولالیته باعث ادم مغزی می‌شود.',
        rationaleEn:
          'Large early D5W infusions worsen hyperglycemia and risk osmotic cerebral swelling before hemodynamic stability is achieved.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر نرخ احیای کریستالوئید وریدی و دوز ملایم انسولین رگولار در HHS',
      modeLabelEn:
        'Dual Titration: IV Fluid Resuscitation Rate & Low-Dose Regular Insulin',
      primaryMetricLabelFa: 'قند خون (۱۲ ساعت)',
      primaryMetricLabelEn: '12h Blood Glucose',
      primaryMetricShort: 'GLU',
      primaryMetricUnit: 'mg/dL',
      primaryMetricDecimals: 0,
      primaryAxisMin: 80,
      primaryAxisMax: 820,
      primaryAxisMid: 450,
      baselinePrimaryMetric: 780,
      secondaryMetricLabelFa: 'اسمولالیته مؤثر',
      secondaryMetricLabelEn: 'Effective Osm',
      secondaryMetricShort: 'OSM',
      secondaryMetricUnit: 'mOsm/kg',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 270,
      secondaryAxisMax: 360,
      secondaryAxisMid: 315,
      baselineSecondaryMetric: 348,
      clinicalIndexLabelFa: 'سرعت افت اسمولالیته',
      clinicalIndexLabelEn: 'Osm Drop Rate',
      primaryControl: {
        labelFa: 'نرخ احیای کریستالوئید وریدی',
        labelEn: 'IV Fluid Resuscitation Rate',
        unit: 'mL/h',
        min: 0,
        max: 1000,
        step: 100,
        initial: 100,
        targetMin: 500,
        targetMax: 700,
        optimal: 600,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'انسولین رگولار وریدی (دوز ملایم)',
        labelEn: 'Low-Dose IV Regular Insulin',
        unit: 'u/kg/h',
        min: 0,
        max: 0.2,
        step: 0.02,
        initial: 0,
        targetMin: 0.04,
        targetMax: 0.08,
        optimal: 0.06,
        decimals: 2,
      },
      targetPrimaryMin: 200,
      targetPrimaryMax: 290,
      targetSecondaryMin: 294,
      targetSecondaryMax: 318,
      targetGoalFa:
        'رساندن تدریجی قند ۱۲ ساعته به ۲۰۰–۲۹۰ mg/dL و اسمولالیته مؤثر به ۲۹۴–۳۱۸ mOsm/kg با افت ایمن (≤ 3.5 mOsm/kg/h) بدون هیپوگلیسمی یا ادم مغزی',
      targetGoalEn:
        'Lower 12h blood glucose smoothly to 200–290 mg/dL and effective osmolality to 294–318 mOsm/kg without rapid osmotic crash or hypoglycemia',
      lowPrimaryNoteFa:
        'هشدار سقوط بیش‌ازحد قند (< 200 mg/dL)! دوز انسولین بیش‌ازحد تهاجمی است و خطر هیپوگلیسمی و ادم مغزی ایجاد کرده است.',
      lowPrimaryNoteEn:
        'Over-rapid glycemic drop (< 200 mg/dL)! Aggressive insulin risks hypoglycemia and osmotic cerebral edema—reduce insulin infusion.',
      targetNoteFa:
        'تثبیت طلایی HHS! احیای حجم و دوز ملایم انسولین، قند و اسمولالیته را با شیب ایمن و بدون تنش مغزی کنترل کرد.',
      targetNoteEn:
        'Optimal HHS stabilization! Balanced volume restoration and low-dose insulin lowered glucose and osmolality smoothly inside the brain-safe window.',
      highPrimaryNoteFa:
        'هیپرگلیسمی پایدار (> 290 mg/dL): دیورز اسموتیک و کم‌آبی همچنان فعال است؛ احیای مایع و دوز پایه انسولین را افزایش دهید.',
      highPrimaryNoteEn:
        'Persistent hyperglycemia (> 290 mg/dL): osmotic diuresis continues—increase IV fluids and initiate low-dose insulin.',
      lowSecondaryNoteFa:
        'سقوط خطرناک اسمولالیته (< 294 mOsm/kg در ۱۲h)! نرخ تغییر اسمولالیته از سقف ایمن عبور کرده و خطر ادم مغزی بالا رفته است.',
      lowSecondaryNoteEn:
        'Excessive osmolality drop (< 294 mOsm/kg in 12h)! Rapid osmotic shift threatens cerebral edema—ease fluid and insulin rates.',
      highSecondaryNoteFa:
        'هیپراسمولالیته پایدار (> 318 mOsm/kg): اختلال هوشیاری و غلظت خون باقی است؛ احیای حجم وریدی را تقویت کنید.',
      highSecondaryNoteEn:
        'Persistent hyperosmolality (> 318 mOsm/kg): obtundation and thrombosis risk persist—optimize fluid resuscitation.',
    },
    reassessmentPromptFa:
      'هنگامی که قند خون بیمار در طول درمان HHS به ۲۵۰–۳۰۰ mg/dL رسید، مهم‌ترین تغییر در سرم وریدی چیست؟',
    reassessmentPromptEn:
      'Once blood glucose declines to 250–300 mg/dL during HHS stabilization, what IV fluid adjustment is mandatory?',
    reassessmentOptions: [
      {
        id: 'add_dextrose_keep_glucose_200_300',
        isCorrect: true,
        labelFa:
          'افزودن دکستروز ۵٪ (D5) به سرم و کاهش نرخ انسولین برای حفظ قند در ۲۵۰–۳۰۰ تا بازگشت هوشیاری و اسمولالیته < 315 + پایش K⁺ هر ۲ ساعت',
        labelEn:
          'Add 5% dextrose (D5) to IV fluids and reduce insulin to hold glucose at 250–300 mg/dL until mental status and osmolality (< 315) normalize + q2h K⁺ checks',
        rationaleFa:
          'دقیق است! افزودن دکستروز در آستانه ۲۵۰–۳۰۰ از سقوط سریع قند و ادم مغزی جلوگیری می‌کند تا زمان کافی برای تصحیح ایمن اسمولالیته فراهم شود.',
        rationaleEn:
          'Correct! Transitioning to dextrose-containing fluids at 250–300 mg/dL prevents hypoglycemia and abrupt osmotic shifts while mental status clears.',
      },
      {
        id: 'stop_all_fluids_immediately',
        isCorrect: false,
        labelFa:
          'قطع کامل مایعات وریدی و ترخیص فوری بیمار به‌محض رسیدن قند به ۲۸۰',
        labelEn:
          'Stop all IV fluids and discharge immediately once glucose reaches 280 mg/dL',
        rationaleFa:
          'در HHS کمبود کل آب بدن ممکن است ۲۴ تا ۴۸ ساعت برای جبران کامل زمان ببرد و اسمولالیته و سطح هوشیاری باید پیش از توقف درمان طبیعی شوند.',
        rationaleEn:
          'Total body water deficit in HHS takes 24–48 hours to safely replenish; resolution requires normalized osmolality and mental status.',
      },
      {
        id: 'give_bicarbonate_bolus_for_ph_734',
        isCorrect: false,
        labelFa:
          'تزریق ۲ آمپول بی‌کربنات سدیم برای pH 7.34 جهت سرعت بخشیدن به درمان',
        labelEn:
          'Give IV sodium bicarbonate boluses for pH 7.34 to accelerate recovery',
        rationaleFa:
          'بی‌کربنات در pH 7.34 اندیکاسیون ندارد و با بالا بردن سدیم و اسمولالیته، وضعیت HHS و هیپوکالمی را بدتر می‌کند.',
        rationaleEn:
          'Bicarbonate is not indicated at pH 7.34 and worsens hyperosmolality and hypokalemia.',
      },
    ],
    pearlFa:
      'در HHS قانون طلایی «حجم پیش از انسولین» است: با احیای تدریجی مایع، دوز ملایم انسولین (۰٫۰۵–۰٫۰۸ u/kg/h) و افزودن دکستروز در قند ۲۵۰–۳۰۰، اسمولالیته را آهسته و بدون ادم مغزی مهار کنید.',
    pearlEn:
      'In HHS, remember "Fluids First, Gentle Insulin": staged volume restoration, low-dose insulin (0.05–0.08 u/kg/h), and dextrose addition at 250–300 mg/dL prevent cerebral edema.',
  },

  thyroid_storm_crisis: {
    id: 'thyroid_storm_crisis',
    code: 'END-02',
    index: 1,
    category: 'thyroid_metabolic',
    primarySystem: 'endocrine',
    targetAnatomyId: 'thyroid',
    targetScale: 'meso',
    titleFa: 'طوفان تیروئیدی حاد (Thyroid Storm · ضربان ۱۵۸ و تب ۴۰٫۱°C)',
    titleEn: 'Acute Thyroid Storm (Burch-Wartofsky 75 · HR 158, 40.1°C)',
    subtitleFa: 'ترتیب حیاتی PTU پیش از ید · پروپرانولول + هیدروکورتیزون',
    subtitleEn: 'PTU ≥ 1h Before Iodine · Propranolol + Hydrocortisone Blockade',
    patientProfileFa:
      'بیمار ۳۹ ساله · بیماری گریوز · HR 158 bpm · تب ۴۰٫۱°C · Free T3 16.4',
    patientProfileEn:
      '39-year-old · Graves’ disease · HR 158 bpm · Temp 40.1°C · Free T3 16.4',
    clinicalSummaryFa:
      'بیمار مبتلا به پرکاری تیروئید گریوز پس از قطع خودسرانه دارو و ابتلا به عفونت، با بی‌قراری شدید، تب ۴۰٫۱ درجه، تاکی‌کاردی ۱۵۸ ضربه در دقیقه و امتیاز Burch-Wartofsky برابر ۷۵ (طوفان تیروئیدی قطعی) به ICU منتقل شده است.',
    clinicalSummaryEn:
      'Patient with Graves’ disease presents after medication interruption and infection with severe agitation, fever 40.1°C, tachycardia 158 bpm, and a Burch-Wartofsky score of 75 confirming life-threatening Thyroid Storm.',
    telemetryValues: [
      {
        id: 'hr',
        labelFa: 'ضربان قلب (HR)',
        labelEn: 'Heart Rate',
        value: '158',
        unit: 'bpm',
        reference: '60–100',
        status: 'critical',
      },
      {
        id: 'ft3',
        labelFa: 'هورمون Free T3',
        labelEn: 'Free T3',
        value: '16.4',
        unit: 'pg/mL',
        reference: '2.3–4.2',
        status: 'critical',
      },
      {
        id: 'temp',
        labelFa: 'دمای مرکزی',
        labelEn: 'Core Temp',
        value: '40.1',
        unit: '°C',
        reference: '36.5–37.5',
        status: 'critical',
      },
      {
        id: 'bws',
        labelFa: 'امتیاز طوفان (BWS)',
        labelEn: 'BWS Score',
        value: '75',
        unit: 'pts',
        reference: '≥45 Storm',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا تجویز پروپیل‌تیواوراسیل (PTU) باید حداقل ۱ ساعت «پیش» از محلول ید لوگوُل (Lugol / SSKI) انجام شود؟',
    interpretationPromptEn:
      'Why must Propylthiouracil (PTU) be administered at least 1 hour BEFORE Lugol’s iodine (SSKI) in Thyroid Storm?',
    interpretationOptions: [
      {
        id: 'block_synthesis_before_iodine_substrate',
        isCorrect: true,
        labelFa:
          'اگر ید پیش از مهار آنزیم تیروئید پراکسیداز داده شود، غده تیروئید از آن به‌عنوان سوخت جدید برای ساخت هورمون بیشتر استفاده کرده و طوفان تیروئیدی را تشدید می‌کند (اثر Jod-Basedow)',
        labelEn:
          'Giving iodine before blocking thyroid peroxidase provides fresh substrate for new T3/T4 synthesis (Jod-Basedow surge), worsening the storm instead of blocking hormone release',
        rationaleFa:
          'دقیق است! PTU نخست سنتز هورمون جدید (و تبدیل محیطی T4 به T3) را قفل می‌کند؛ آنگاه ۱ ساعت بعد، ید با اثر Wolff-Chaikoff آزادسازی هورمون‌های ذخیره‌شده را متوقف می‌سازد.',
        rationaleEn:
          'Exact! PTU first blocks new synthesis (plus peripheral T4→T3 conversion), allowing Lugol’s iodine 1 hour later to halt preformed hormone release cleanly.',
      },
      {
        id: 'iodine_neutralizes_propranolol',
        isCorrect: false,
        labelFa:
          'ید صرفاً برای خنثی کردن عوارض گوارشی پروپرانولول اضافه می‌شود و ترتیب زمانی آن مهم نیست',
        labelEn:
          'Iodine is added only to soothe GI irritation from propranolol; timing does not matter',
        rationaleFa:
          'ترتیب ۱ ساعته PTU پیش از ید یکی از حیاتی‌ترین قوانین فارماکولوژی غدد است و نادیده گرفتن آن طوفان هورمونی را شعله‌ورتر می‌کند.',
        rationaleEn:
          'The 1-hour PTU-before-iodine sequence is a critical endocrine rule—reversing it fuels fresh thyroid hormone synthesis.',
      },
      {
        id: 'aspirin_is_preferred_antipyretic',
        isCorrect: false,
        labelFa:
          'تجویز آسپرین دوز بالا بهترین روش کاهش تب و مهار تبدیل T4 به T3 در طوفان تیروئیدی است',
        labelEn:
          'High-dose aspirin is the preferred antipyretic to cool Thyroid Storm fever',
        rationaleFa:
          'خطرناک است! سالیسیلات‌ها (آسپرین) هورمون تیروئید را از پروتئین‌های حامل (TBG) جدا کرده و سطح Free T4/T3 را جهشی بالا می‌برند؛ از استامینوفن و خنک‌سازی فیزیکی استفاده کنید.',
        rationaleEn:
          'Contraindicated! Aspirin displaces thyroid hormone from TBG, surging free T4/T3 levels—use acetaminophen and external cooling instead.',
      },
    ],
    strategyPromptFa:
      'کامل‌ترین بسته پنج‌گانه ICU برای مهار فوری طوفان تیروئیدی کدام است؟',
    strategyPromptEn:
      'Select the complete 5-pillar ICU protocol for acute Thyroid Storm:',
    strategyOptions: [
      {
        id: 'ptu_propranolol_hydrocortisone_delayed_iodine_cooling',
        isCorrect: true,
        labelFa:
          'پروپرانولول (مهار آدرنرژیک و T4→T3) + PTU فوری + هیدروکورتیزون وریدی (مهار تبدیل محیطی + پوشش نارسایی آدرنال نسبی) + ید لوگوُل ۱ ساعت بعد + خنک‌سازی با استامینوفن',
        labelEn:
          'Propranolol (adrenergic & T4→T3 blockade) + immediate PTU + IV Hydrocortisone (conversion block & adrenal support) + Lugol’s iodine ≥1h later + cooling/acetaminophen',
        rationaleFa:
          'انتخاب طلایی! این پنج محور هم‌زمان طوفان سمپاتیک قلب، ساخت هورمون جدید، آزادسازی ذخایر و تبدیل محیطی T4 به T3 فعال را مهار می‌کنند.',
        rationaleEn:
          'Gold standard! All 5 pillars simultaneously blunt beta-adrenergic toxicity, halt hormone synthesis and release, and curb peripheral T3 activation.',
      },
      {
        id: 'radioactive_iodine_ablation_today',
        isCorrect: false,
        labelFa:
          'درمان اورژانسی با ید رادیواکتیو (I-131) به‌جای داروهای ضدتیروئید در همان ساعت اول',
        labelEn:
          'Immediate radioactive iodine (I-131) ablation in the first hour instead of antithyroid drugs',
        rationaleFa:
          'ید رادیواکتیو در فاز حاد باعث تیروئیدیت تشعشعی و رهاسازی انبوه هورمون ذخیره‌شده شده و طوفان تیروئیدی را مرگبار می‌کند.',
        rationaleEn:
          'I-131 in acute storm triggers radiation thyroiditis, dumping stored hormone and worsening cardiovascular collapse.',
      },
      {
        id: 'aspirin_and_immediate_iodine_only',
        isCorrect: false,
        labelFa: 'تجویز فوری آسپرین همراه با محلول ید بدون PTU یا بتابلوکر',
        labelEn:
          'Immediate aspirin plus Lugol’s iodine without PTU or beta-blockade',
        rationaleFa:
          'هم آسپرین و هم یدِ پیش از PTU باعث افزایش شدید هورمون آزاد تیروئید و تشدید تاکی‌آریتمی می‌شوند.',
        rationaleEn:
          'Both aspirin and pre-PTU iodine amplify circulating free thyroid hormones and provoke lethal tachyarrhythmia.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر بتابلوک پروپرانولول و بسته مهار سنتز/آزادسازی تیروئید (PTU + هیدروکورتیزون + ید تأخیری)',
      modeLabelEn:
        'Dual Titration: IV Propranolol Beta-Blockade & PTU/Steroid/Delayed-Iodine Blockade',
      primaryMetricLabelFa: 'ضربان قلب (۱۲ ساعت)',
      primaryMetricLabelEn: '12h Heart Rate',
      primaryMetricShort: 'HR',
      primaryMetricUnit: 'bpm',
      primaryMetricDecimals: 0,
      primaryAxisMin: 45,
      primaryAxisMax: 175,
      primaryAxisMid: 110,
      baselinePrimaryMetric: 158,
      secondaryMetricLabelFa: 'هورمون فعال Free T3',
      secondaryMetricLabelEn: 'Active Free T3',
      secondaryMetricShort: 'fT3',
      secondaryMetricUnit: 'pg/mL',
      secondaryMetricDecimals: 1,
      secondaryAxisMin: 2.0,
      secondaryAxisMax: 18.0,
      secondaryAxisMid: 10.0,
      baselineSecondaryMetric: 16.4,
      clinicalIndexLabelFa: 'دمای مرکزی پیش‌بینی',
      clinicalIndexLabelEn: 'Predicted Temp',
      primaryControl: {
        labelFa: 'پروپرانولول وریدی (هر ۴ ساعت)',
        labelEn: 'IV Propranolol (q4h)',
        unit: 'mg',
        min: 0,
        max: 8,
        step: 1,
        initial: 0,
        targetMin: 3,
        targetMax: 5,
        optimal: 4,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'شدت بسته PTU + استروئید + ید تأخیری',
        labelEn: 'PTU + Hydrocortisone + Delayed Iodine',
        unit: '%',
        min: 0,
        max: 100,
        step: 10,
        initial: 10,
        targetMin: 70,
        targetMax: 90,
        optimal: 80,
        decimals: 0,
      },
      targetPrimaryMin: 74,
      targetPrimaryMax: 104,
      targetSecondaryMin: 4.5,
      targetSecondaryMax: 8.6,
      targetGoalFa:
        'مهار ضربان قلب به ۷۴–۱۰۴ bpm (بدون کلاپس کاردیوژنیک) و کاهش Free T3 به ۴٫۵–۸٫۶ pg/mL برای شکستن طوفان متابولیک',
      targetGoalEn:
        'Control heart rate into 74–104 bpm (avoiding cardiogenic collapse) while lowering active Free T3 to 4.5–8.6 pg/mL',
      lowPrimaryNoteFa:
        'هشدار برادی‌کاردی / کلاپس کاردیوژنیک (HR < 74)! دوز بیش‌ازحد پروپرانولول در نارسایی با برون‌ده بالا می‌تواند برون‌ده قلبی را ناگهانی سقوط دهد.',
      lowPrimaryNoteEn:
        'Bradycardia / cardiogenic collapse alert (HR < 74)! Excessive propranolol in thyrotoxic high-output heart failure can crash cardiac output.',
      targetNoteFa:
        'طوفان تیروئیدی مهار شد! ضربان قلب به محدوده ایمن (۷۴–۱۰۴) رسید، سطح Free T3 رو به افت پایدار است و دمای مرکزی پایین آمد.',
      targetNoteEn:
        'Thyroid Storm broken! Heart rate is safely controlled (74–104 bpm), active Free T3 is falling cleanly, and fever is resolving.',
      highPrimaryNoteFa:
        'تاکی‌کاردی شدید همچنان فعال است (HR > 104): خطر نارسایی قلبی و آریتمی بالاست؛ بتابلوک پروپرانولول و بسته ضدتیروئید را افزایش دهید.',
      highPrimaryNoteEn:
        'Persistent thyrotoxic tachycardia (HR > 104): arrhythmia and high-output failure risk remain—increase propranolol and antithyroid blockade.',
      lowSecondaryNoteFa:
        'مهار بیش‌ازحد ناگهانی با دوز افراطی؛ دوز استاندارد ۸۰٪ برای عبور ایمن از ۲۴ ساعت اول کافی است.',
      lowSecondaryNoteEn:
        'Excessive suppression intensity; standard 70–90% protocol coverage safely clears the acute storm.',
      highSecondaryNoteFa:
        'سطح Free T3 همچنان بحرانی است (> 8.6 pg/mL): بتابلوکر به‌تنهایی سنتز هورمون را متوقف نمی‌کند؛ بسته PTU + هیدروکورتیزون + ید تأخیری را تقویت کنید!',
      highSecondaryNoteEn:
        'Active Free T3 remains critically elevated (> 8.6 pg/mL): beta-blockers alone do not stop hormone production—raise PTU/steroid/delayed-iodine blockade!',
    },
    reassessmentPromptFa:
      'کدام پایش بالینی در ۲۴ تا ۴۸ ساعت پس از مهار طوفان تیروئیدی با PTU و پروپرانولول الزامی است؟',
    reassessmentPromptEn:
      'Which bedside surveillance is essential during the 24–48 hours after stabilizing Thyroid Storm on PTU and propranolol?',
    reassessmentOptions: [
      {
        id: 'monitor_cardiac_output_lft_trigger_infection',
        isCorrect: true,
        labelFa:
          'پایش تله‌متری و علائم نارسایی قلبی (تغییر به اسمولول در صورت افت فشار) + بررسی آنزیم‌های کبدی/CBC برای عوارض PTU + درمان عامل محرک (عفونت)',
        labelEn:
          'Continuous cardiac output/telemetry monitoring (switch to esmolol if hypotensive) + baseline LFTs/CBC for PTU safety + treating the precipitating infection',
        rationaleFa:
          'دقیق است! شناسایی و درمان عامل محرک، پایش برون‌ده قلبی و کنترل کبد/نوتروفیل‌ها از بازگشت طوفان و عوارض دارویی جلوگیری می‌کند.',
        rationaleEn:
          'Correct! Eradicating the trigger while monitoring hemodynamics and hepatic/CBC safety prevents storm relapse and drug toxicity.',
      },
      {
        id: 'add_high_dose_aspirin_for_residual_fever',
        isCorrect: false,
        labelFa: 'افزودن آسپرین دوز بالا در صورت باقی ماندن تب ۳۸ درجه',
        labelEn: 'Add high-dose aspirin if low-grade 38°C fever persists',
        rationaleFa:
          'سالیسیلات‌ها در طوفان تیروئیدی مطلقاً ممنوع‌اند زیرا T4/T3 را از پروتئین حامل آزاد کرده و بحران را بازمی‌گردانند.',
        rationaleEn:
          'Salicylates remain strictly contraindicated because they displace thyroid hormone from binding proteins.',
      },
      {
        id: 'stop_antithyroid_as_soon_as_hr_under_100',
        isCorrect: false,
        labelFa: 'قطع کامل PTU و استروئید به‌محض رسیدن ضربان قلب به ۹۸',
        labelEn: 'Stop PTU and steroids immediately once HR drops below 100 bpm',
        rationaleFa:
          'اثر هورمون‌های تیروئیدی روزها باقی می‌ماند؛ قطع زودهنگام داروهای ضدتیروئید باعث بازگشت فوری طوفان می‌شود.',
        rationaleEn:
          'Circulating thyroid hormone persists for days; stopping antithyroid therapy early precipitates rebound Thyroid Storm.',
      },
    ],
    pearlFa:
      'در طوفان تیروئیدی هرگز ید را پیش از PTU ندهید و هرگز برای تب آسپرین تجویز نکنید: ابتدا بتابلوکر + PTU + هیدروکورتیزون، و سپس حداقل ۱ ساعت بعد محلول ید لوگوُل.',
    pearlEn:
      'In Thyroid Storm, never give iodine before PTU and never give aspirin for fever: start beta-blocker + PTU + hydrocortisone first, then Lugol’s iodine ≥ 1 hour later.',
  },

  adrenal_crisis_shock: {
    id: 'adrenal_crisis_shock',
    code: 'END-03',
    index: 2,
    category: 'adrenal_pituitary',
    primarySystem: 'endocrine',
    targetAnatomyId: 'adrenal_glands',
    targetScale: 'meso',
    titleFa: 'بحران حاد آدرنال (شوک آدیسونی مقاوم به وازوپرسور · MAP 53)',
    titleEn: 'Acute Adrenal Crisis (Refractory Addisonian Shock · MAP 53)',
    subtitleFa: 'هیپوناترمی، هایپرکالمی و هیپوگلیسمی · هیدروکورتیزون فوری',
    subtitleEn: 'Hyponatremia, Hyperkalemia & Hypoglycemia · Stat Hydrocortisone',
    patientProfileFa:
      'بیمار ۴۶ ساله · مصرف مزمن پردنیزولون (قطع ناگهانی) · MAP 53 · قند ۵۲ · K⁺ 5.9',
    patientProfileEn:
      '46-year-old · Abrupt steroid stop · MAP 53 · Glucose 52 · K⁺ 5.9',
    clinicalSummaryFa:
      'بیمار با سابقه مصرف طولانی‌مدت کورتون که ۳ روز پیش دارو را قطع کرده و دچار گاستروانتریت شده، با فشار خون ۷۲/۴۴ (MAP 53)، درد شکم، قند ۵۲، سدیم ۱۲۴ و پتاسیم ۵٫۹ مراجعه کرده است. با وجود تزریق ۱ لیتر سرم و شروع نورآدرنالین، فشار خون همچنان مقاوم و پایین است.',
    clinicalSummaryEn:
      'Patient on chronic corticosteroids who abruptly stopped therapy during gastroenteritis arrives in shock (BP 72/44, MAP 53), abdominal pain, glucose 52 mg/dL, Na⁺ 124, and K⁺ 5.9. Hypotension remains refractory despite initial saline and norepinephrine.',
    telemetryValues: [
      {
        id: 'map',
        labelFa: 'فشار متوسط (MAP)',
        labelEn: 'Arterial MAP',
        value: '53',
        unit: 'mmHg',
        reference: '65–85',
        status: 'critical',
      },
      {
        id: 'glu',
        labelFa: 'قند خون (Glucose)',
        labelEn: 'Blood Glucose',
        value: '52',
        unit: 'mg/dL',
        reference: '70–140',
        status: 'critical',
      },
      {
        id: 'k',
        labelFa: 'پتاسیم سرم (K⁺)',
        labelEn: 'Serum K⁺',
        value: '5.9',
        unit: 'mEq/L',
        reference: '3.5–5.0',
        status: 'caution',
      },
      {
        id: 'na',
        labelFa: 'سدیم سرم (Na⁺)',
        labelEn: 'Serum Na⁺',
        value: '124',
        unit: 'mEq/L',
        reference: '135–145',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا شوک در بحران حاد آدرنال به تزریق نورآدرنالین (وازوپرسور) پاسخ نمی‌دهد تا زمانی که هیدروکورتیزون وریدی تزریق شود؟',
    interpretationPromptEn:
      'Why does shock in acute Adrenal Crisis remain refractory to norepinephrine until IV Hydrocortisone is administered?',
    interpretationOptions: [
      {
        id: 'cortisol_permissive_alpha1_receptors',
        isCorrect: true,
        labelFa:
          'کورتیزول اثر «اجازه‌دهنده» (Permissive) برای بیان و حساسیت گیرنده‌های آلفا-۱ عروقی به کاتکول‌آمین‌ها دارد؛ بدون آن عروق به نورآدرنالین پاسخ انقباضی نمی‌دهند',
        labelEn:
          'Cortisol exerts an essential permissive effect on vascular alpha-1 adrenergic receptor expression and catecholamine sensitivity; without it, vessels cannot respond to norepinephrine',
        rationaleFa:
          'دقیق است! هیدروکورتیزون وریدی بلافاصله پاسخ‌دهی عروق به کاتکول‌آمین‌ها را برمی‌گرداند و دوز استرس آن اثر مینرالوکورتیکوئیدی کافی برای اصلاح سدیم و پتاسیم نیز دارد.',
        rationaleEn:
          'Exact! IV hydrocortisone rapidly restores vascular catecholamine responsiveness while stress dosing supplies sufficient mineralocorticoid activity to correct Na⁺ and K⁺.',
      },
      {
        id: 'wait_for_acth_stim_test_first',
        isCorrect: false,
        labelFa:
          'ابتدا باید درمان استروئیدی را ۳ ساعت به تعویق انداخت تا جواب تست تحریک ACTH و کورتیزول صبحگاهی آماده شود',
        labelEn:
          'Delay steroid administration for 3 hours to complete a formal ACTH stimulation test first',
        rationaleFa:
          'قانون طلایی اورژانس غدد: هرگز درمان بحران آدرنال را برای تست تشخیصی به تأخیر نیندازید! خون کورتیزول/ACTH را بگیرید و فوری هیدروکورتیزون تزریق کنید.',
        rationaleEn:
          'Golden endocrine rule: NEVER delay life-saving hydrocortisone for diagnostic testing—draw labs if immediate, then treat STAT!',
      },
      {
        id: 'give_oral_fludrocortisone_only',
        isCorrect: false,
        labelFa:
          'قرص خوراکی فلودروکورتیزون به‌تنهایی بدون هیدروکورتیزون وریدی شوک را ظرف ۱۰ دقیقه درمان می‌کند',
        labelEn:
          'Oral fludrocortisone alone without IV hydrocortisone resolves shock within 10 minutes',
        rationaleFa:
          'فلودروکورتیزون اثر گلوکوکورتیکوئیدی حاد ندارد و در شوک جذب گوارشی مختل است؛ دوز استرس هیدروکورتیزون وریدی هر دو نیاز را پوشش می‌دهد.',
        rationaleEn:
          'Fludrocortisone lacks acute glucocorticoid shock rescue and oral absorption fails in shock; IV stress-dose hydrocortisone covers both pathways.',
      },
    ],
    strategyPromptFa:
      'کدام پروتکل فوری بیشترین شانس بقا را در بحران حاد آدرنال با قند ۵۲ فراهم می‌کند؟',
    strategyPromptEn:
      'Choose the definitive immediate resuscitation bundle for Adrenal Crisis with hypoglycemia (52 mg/dL):',
    strategyOptions: [
      {
        id: 'stat_hydrocortisone_d5ns_volume_dextrose',
        isCorrect: true,
        labelFa:
          'بولوس فوری ۱۰۰ mg هیدروکورتیزون وریدی (ادامه ۲۰۰ mg/24h) + احیای سریع حجم با نرمال سالین حاوی دکستروز (D5NS) + بولوس دکستروز برای قند ۵۲',
        labelEn:
          'STAT IV Hydrocortisone 100 mg bolus (then 200 mg/24h) + isotonic D5NS volume resuscitation + IV dextrose rescue for glucose 52 mg/dL',
        rationaleFa:
          'انتخاب طلایی! ترکیب هیدروکورتیزون دوز استرس، احیای حجم ایزوتونیک و جبران قند، هم‌زمان فشار خون، گلوکز و تعادل Na⁺/K⁺ را احیا می‌کند.',
        rationaleEn:
          'Gold standard! Stress-dose hydrocortisone paired with isotonic D5NS volume resuscitation reverses shock, hypoglycemia, and hyperkalemia together.',
      },
      {
        id: 'escalate_vasopressors_without_steroids',
        isCorrect: false,
        labelFa:
          'افزایش سه برابری دوز نورآدرنالین و افزودن وازوپرسین بدون تزریق کورتیکواستروئید',
        labelEn:
          'Triple norepinephrine and add vasopressin without giving corticosteroids',
        rationaleFa:
          'بدون جایگزینی کورتیزول، شوک آدرنال همچنان مقاوم مانده و بیمار دچار ایسکمی محیطی و ایست قلبی می‌شود.',
        rationaleEn:
          'Without cortisol replacement, vasopressor-refractory shock persists and leads to end-organ ischemia and arrest.',
      },
      {
        id: 'give_insulin_for_hyperkalemia_at_glu_52',
        isCorrect: false,
        labelFa:
          'تزریق ۱۰ واحد انسولین بدون دکستروز برای پایین آوردن پتاسیم ۵٫۹',
        labelEn:
          'Give 10 units IV insulin without dextrose to lower K⁺ 5.9 mEq/L',
        rationaleFa:
          'در قند خون ۵۲ تزریق انسولین مرگبار است؛ خودِ هیدروکورتیزون و احیای حجم پتاسیم را به‌طور ایمن پایین می‌آورد.',
        rationaleEn:
          'Giving insulin at glucose 52 mg/dL causes fatal neuroglycopenia; hydrocortisone and saline safely lower K⁺.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر دوز استرس هیدروکورتیزون وریدی و حجم احیای سالین/دکستروز (D5NS)',
      modeLabelEn:
        'Dual Titration: IV Stress-Dose Hydrocortisone & Isotonic D5NS Volume',
      primaryMetricLabelFa: 'فشار متوسط (MAP)',
      primaryMetricLabelEn: '12h Arterial MAP',
      primaryMetricShort: 'MAP',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 45,
      primaryAxisMax: 105,
      primaryAxisMid: 75,
      baselinePrimaryMetric: 53,
      secondaryMetricLabelFa: 'قند خون (۱۲ ساعت)',
      secondaryMetricLabelEn: '12h Blood Glucose',
      secondaryMetricShort: 'GLU',
      secondaryMetricUnit: 'mg/dL',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 40,
      secondaryAxisMax: 240,
      secondaryAxisMid: 140,
      baselineSecondaryMetric: 52,
      clinicalIndexLabelFa: 'پتاسیم پیش‌بینی‌شده',
      clinicalIndexLabelEn: 'Predicted K⁺',
      primaryControl: {
        labelFa: 'هیدروکورتیزون وریدی (۲۴ ساعته)',
        labelEn: 'IV Hydrocortisone (24h Stress Dose)',
        unit: 'mg/24h',
        min: 0,
        max: 400,
        step: 50,
        initial: 0,
        targetMin: 200,
        targetMax: 300,
        optimal: 200,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'احیای حجم D5NS (۴ ساعت اول)',
        labelEn: 'Isotonic D5NS Resuscitation (first 4h)',
        unit: 'mL',
        min: 0,
        max: 3500,
        step: 250,
        initial: 250,
        targetMin: 1500,
        targetMax: 2500,
        optimal: 2000,
        decimals: 0,
      },
      targetPrimaryMin: 68,
      targetPrimaryMax: 86,
      targetSecondaryMin: 100,
      targetSecondaryMax: 165,
      targetGoalFa:
        'بازیابی فشار شریانی پایدار (MAP ۶۸–۸۶ mmHg) و تصحیح ایمن هیپوگلیسمی (قند ۱۰۰–۱۶۵ mg/dL) بدون اضافه‌بار حجم یا هیپرگلیسمی شدید',
      targetGoalEn:
        'Restore arterial perfusion (MAP 68–86 mmHg) and correct hypoglycemia safely (glucose 100–165 mg/dL) without fluid overload or severe steroid hyperglycemia',
      lowPrimaryNoteFa:
        'شوک آدرنال همچنان پایدار است (MAP < 68)! دوز استرس هیدروکورتیزون و حجم D5NS را افزایش دهید تا پاسخ عروقی برگردد.',
      lowPrimaryNoteEn:
        'Persistent adrenal shock (MAP < 68)! Increase IV stress-dose hydrocortisone and isotonic D5NS volume to restore vascular tone.',
      targetNoteFa:
        'بحران آدرنال با موفقیت مهار شد! MAP در محدوده پرفیوژن ایمن (۶۸–۸۶) پایدار شد، هیپوگلیسمی برطرف گردید و پتاسیم سرم به سطح عادی بازگشت.',
      targetNoteEn:
        'Adrenal Crisis reversed! MAP is anchored safely (68–86 mmHg), hypoglycemia resolved, and hyperkalemia is normalizing.',
      highPrimaryNoteFa:
        'فشار و حجم بیش‌ازحد بالاست (MAP > 86): دوزهای بسیار بالای استروئید و سرم باعث احتباس سدیم، ادم ریوی و صعود تند Na⁺ می‌شود.',
      highPrimaryNoteEn:
        'Excessive volume / steroid pressure (> 86 mmHg): supraphysiologic fluid and steroid load risks pulmonary edema and overly rapid Na⁺ rise.',
      lowSecondaryNoteFa:
        'هیپوگلیسمی همچنان فعال است (قند < 100 mg/dL)! دوز هیدروکورتیزون و سرم حاوی دکستروز (D5NS) را افزایش دهید.',
      lowSecondaryNoteEn:
        'Hypoglycemia persists (< 100 mg/dL)! Increase hydrocortisone and dextrose-containing D5NS support.',
      highSecondaryNoteFa:
        'هیپرگلیسمی ناشی از استروئید و دکستروز افراطی (قند > 165 mg/dL): دوز استروئید را به سطح استاندارد ۲۰۰–۲۵۰ mg/24h تعدیل کنید.',
      highSecondaryNoteEn:
        'Steroid/dextrose hyperglycemia (> 165 mg/dL): moderate hydrocortisone to standard 200–250 mg/24h stress dosing.',
    },
    reassessmentPromptFa:
      'پس از خروج بیمار از شوک آدرنال در ۲۴ ساعت اول، اقدام کلیدی برای پیشگیری از بازگشت بحران چیست؟',
    reassessmentPromptEn:
      'Once adrenal shock resolves after the first 24 hours, what follow-up prevents relapse and iatrogenic harm?',
    reassessmentOptions: [
      {
        id: 'taper_steroids_monitor_na_sick_day_rules',
        isCorrect: true,
        labelFa:
          'پایش سدیم سرم (پرهیز از صعود > 8 mEq/L در ۲۴h) + کاهش تدریجی هیدروکورتیزون طی ۲–۳ روز به دوز نگهدارنده + آموزش «قوانین روز بیماری» (دو تا سه برابر کردن دوز در تب/عفونت)',
        labelEn:
          'Monitor Na⁺ correction rate (≤ 8 mEq/L per 24h) + taper hydrocortisone over 2–3 days to maintenance + educate on "Sick-Day Rules" (2–3× dose during illness)',
        rationaleFa:
          'دقیق است! با برگشت کورتیزول، ADH سرکوب شده و ممکن است سدیم خیلی سریع بالا برود؛ همچنین آموزش قوانین روز بیماری مانع بحران‌های مرگبار آینده می‌شود.',
        rationaleEn:
          'Correct! Cortisol suppresses ADH and can trigger rapid Na⁺ rise, while sick-day dosing education prevents recurrent fatal crises.',
      },
      {
        id: 'stop_steroids_completely_tomorrow',
        isCorrect: false,
        labelFa: 'قطع ناگهانی هیدروکورتیزون فردا صبح برای بررسی محور HPA',
        labelEn: 'Stop hydrocortisone abruptly tomorrow morning to test the HPA axis',
        rationaleFa:
          'قطع ناگهانی استروئید در بیمار سرکوب‌شده محور HPA باعث بازگشت فوری شوک آدرنال می‌شود.',
        rationaleEn:
          'Abrupt steroid withdrawal in HPA-axis suppression immediately precipitates recurrent adrenal shock.',
      },
      {
        id: 'give_potassium_chloride_supplements',
        isCorrect: false,
        labelFa: 'تجویز مکمل کلرید پتاسیم خوراکی به‌دلیل پتاسیم ۵٫۹ اولیه',
        labelEn: 'Administer potassium supplements despite baseline K⁺ 5.9',
        rationaleFa:
          'بیمار در پذیرش دچار هایپرکالمی ۵٫۹ است و نباید پیش از افت واقعی پتاسیم به محدوده پایین مکمل K⁺ بگیرد.',
        rationaleEn:
          'Baseline hyperkalemia (5.9 mEq/L) contraindicates potassium supplementation until K⁺ normalizes.',
      },
    ],
    pearlFa:
      'در شوک مقاوم به وازوپرسور همراه با هیپوناترمی، هایپرکالمی یا هیپوگلیسمی، هرگز منتظر آزمایش نمانید: ۱۰۰ mg هیدروکورتیزون وریدی فوری + احیای D5NS نجات‌بخش است و در روزهای بعد سرعت صعود Na⁺ را پایش کنید.',
    pearlEn:
      'In vasopressor-refractory shock with low Na⁺, high K⁺, or low glucose, never wait for lab confirmation: give STAT IV hydrocortisone 100 mg + D5NS, then guard against overly fast Na⁺ correction.',
  },

  myxedema_coma_crisis: {
    id: 'myxedema_coma_crisis',
    code: 'END-04',
    index: 3,
    category: 'thyroid_metabolic',
    primarySystem: 'endocrine',
    targetAnatomyId: 'thyroid_hormone',
    targetScale: 'micro',
    titleFa: 'کمای میکزدم شدید (دمای ۳۳٫۴°C، برادی‌کاردی ۴۲ و هایپرکاپنی)',
    titleEn: 'Severe Myxedema Coma (Temp 33.4°C, HR 42, Hypercapnia)',
    subtitleFa: 'کورتون پیش از لووتیروکسین وریدی · گرم‌کردن غیرفعال ایمن',
    subtitleEn: 'Empiric Hydrocortisone Before IV T4 · Passive Rewarming Only',
    patientProfileFa:
      'بیمار ۷۶ ساله · کم‌کاری شدید تیروئید · دما ۳۳٫۴°C · HR 42 · TSH 92',
    patientProfileEn:
      '76-year-old · Severe hypothyroidism · Temp 33.4°C · HR 42 · TSH 92',
    clinicalSummaryFa:
      'بیمار سالمند با سابقه تیروئیدکتومی که ماه‌ها لووتیروکسین مصرف نکرده در زمستان با کاهش شدید سطح هوشیاری، دمای مرکزی ۳۳٫۴ درجه، ضربان قلب ۴۲ و احتباس CO₂ (PaCO₂ 62) بستری شده است. TSH برابر ۹۲ و Free T4 تقریباً غیرقابل اندازه‌گیری است.',
    clinicalSummaryEn:
      'Elderly patient months off levothyroxine after thyroidectomy presents in winter obtunded with core temperature 33.4°C, bradycardia 42 bpm, CO₂ retention (PaCO₂ 62 mmHg), TSH 92 mIU/L, and undetectable Free T4.',
    telemetryValues: [
      {
        id: 'temp',
        labelFa: 'دمای مرکزی',
        labelEn: 'Core Temp',
        value: '33.4',
        unit: '°C',
        reference: '36.5–37.5',
        status: 'critical',
      },
      {
        id: 'hr',
        labelFa: 'ضربان قلب (HR)',
        labelEn: 'Heart Rate',
        value: '42',
        unit: 'bpm',
        reference: '60–100',
        status: 'critical',
      },
      {
        id: 'tsh',
        labelFa: 'هورمون TSH',
        labelEn: 'Serum TSH',
        value: '92',
        unit: 'mIU/L',
        reference: '0.4–4.0',
        status: 'critical',
      },
      {
        id: 'paco2',
        labelFa: 'فشار CO₂ (PaCO₂)',
        labelEn: 'Arterial PaCO₂',
        value: '62',
        unit: 'mmHg',
        reference: '35–45',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا در کمای میکزدم تجویز تجربی هیدروکورتیزون وریدی «پیش یا هم‌زمان» با دوز بارگیری لووتیروکسین (T4) الزامی است؟',
    interpretationPromptEn:
      'Why must empiric IV Hydrocortisone be given BEFORE or WITH IV Levothyroxine (T4) in Myxedema Coma?',
    interpretationOptions: [
      {
        id: 't4_accelerates_cortisol_clearance_adrenal_crisis',
        isCorrect: true,
        labelFa:
          'جایگزینی هورمون تیروئید متابولیسم و پاک‌سازی کورتیزول را ناگهانی تسریع می‌کند و در صورت نارسایی آدرنال همراه (مثلاً کم‌کاری هیپوفیز)، موجب بحران آدرنال مرگبار می‌شود',
        labelEn:
          'Restoring thyroid hormone abruptly accelerates cortisol metabolism and clearance, which can precipitate fatal acute adrenal crisis if concomitant adrenal insufficiency exists',
        rationaleFa:
          'دقیق است! همیشه در کمای میکزدم ابتدا نمونه کورتیزول را بگیرید و بی‌درنگ هیدروکورتیزون وریدی را پیش از لووتیروکسین (T4) تزریق کنید.',
        rationaleEn:
          'Exact! Draw baseline cortisol and administer empiric IV hydrocortisone before loading IV levothyroxine to shield against masked adrenal crisis.',
      },
      {
        id: 'steroids_cause_instant_rewarming',
        isCorrect: false,
        labelFa:
          'هیدروکورتیزون تنها برای گرم کردن سریع بیمار از ۳۳٫۴ به ۳۸ درجه ظرف ۱ ساعت استفاده می‌شود',
        labelEn:
          'Hydrocortisone is given solely to rapidly rewarm core temperature to 38°C within 1 hour',
        rationaleFa:
          'گرم‌کردن تهاجمی و سریع در کمای میکزدم ممنوع است و دلیل اصلی هیدروکورتیزون، پیشگیری از بحران حاد آدرنال است.',
        rationaleEn:
          'Rapid active rewarming is contraindicated in myxedema coma; hydrocortisone specifically prevents acute adrenal crisis.',
      },
      {
        id: 'oral_t4_pill_works_faster_than_iv',
        isCorrect: false,
        labelFa:
          'قرص خوراکی لووتیروکسین به‌دلیل ادم روده‌ای سریع‌تر و قابل‌اعتمادتر از فرم وریدی جذب می‌شود',
        labelEn:
          'Oral levothyroxine absorbs faster and more reliably than IV dosing in myxedema coma',
        rationaleFa:
          'ادم میکزدماتوز دیواره روده و ایلئوس جذب خوراکی را به‌شدت مختل می‌کند؛ تجویز وریدی لووتیروکسین در کمای میکزدم استاندارد طلایی است.',
        rationaleEn:
          'Myxedematous gut edema and ileus make enteral absorption unpredictable; IV levothyroxine is mandatory in myxedema coma.',
      },
    ],
    strategyPromptFa:
      'ایمن‌ترین روش گرم‌کردن و احیای هورمونی در این بیمار ۷۶ ساله کدام است؟',
    strategyPromptEn:
      'Select the safest rewarming and hormone-replacement strategy for this 76-year-old patient:',
    strategyOptions: [
      {
        id: 'airway_steroids_iv_t4_passive_rewarming',
        isCorrect: true,
        labelFa:
          'حمایت راه هوایی/ونتیلاسیون برای PaCO₂ 62 + هیدروکورتیزون وریدی فوری + دوز بارگیری تعدیل‌شده لووتیروکسین وریدی (۲۵۰–۳۵۰ mcg در سالمند) + گرم‌کردن غیرفعال با پتو',
        labelEn:
          'Airway/ventilation support for hypercapnia + empiric IV hydrocortisone + cautious elderly IV Levothyroxine load (250–350 mcg) + passive external rewarming with blankets',
        rationaleFa:
          'انتخاب طلایی! گرم‌کردن غیرفعال مانع گشادی ناگهانی عروق محیطی و شوک کلاپس می‌شود و دوز تعدیل‌شده T4 خطر ایسکمی میوکارد را در بیمار ۷۶ ساله کم می‌کند.',
        rationaleEn:
          'Gold standard! Passive rewarming prevents peripheral vasodilation collapse while conservative elderly IV T4 loading avoids myocardial ischemia.',
      },
      {
        id: 'aggressive_active_warming_blankets_and_high_t3',
        isCorrect: false,
        labelFa:
          'گرم‌کردن فعال پرحرارت همراه با دوزهای بالای T3 وریدی برای بازگرداندن دما ظرف ۲ ساعت',
        labelEn:
          'Aggressive active external heating plus high-dose IV T3 to normalize temp in 2 hours',
        rationaleFa:
          'خطرناک است! گرم‌کردن فعال باعث وازودیلاتاسیون شدید محیطی و افت مرگبار فشار خون می‌شود و T3 دوز بالا در سالمند خطر آریتمی و سکته قلبی دارد.',
        rationaleEn:
          'Hazardous! Active external heating causes peripheral vasodilation and vascular collapse, while high-dose T3 risks fatal arrhythmia and MI in older adults.',
      },
      {
        id: 'sedatives_for_agitation_and_wait',
        isCorrect: false,
        labelFa:
          'تجویز آرام‌بخش بنزودیازپینی و صبر برای آزمایش TSH تکرارشده فردا',
        labelEn:
          'Give benzodiazepine sedation and await repeat TSH tomorrow',
        rationaleFa:
          'در کمای میکزدم حساسیت به آرام‌بخش‌ها شدید است و تجویز بنزودیازپین موجب آپنه و ایست تنفسی فوری در PaCO₂ 62 می‌شود.',
        rationaleEn:
          'Myxedema patients are hypersensitive to sedatives; benzodiazepines at PaCO₂ 62 will precipitate respiratory arrest.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر دوز بارگیری لووتیروکسین وریدی (T4) و شدت گرم‌کردن غیرفعال + هیدروکورتیزون',
      modeLabelEn:
        'Dual Titration: IV Levothyroxine (T4) Load & Passive Rewarming / Steroid Support',
      primaryMetricLabelFa: 'دمای مرکزی (۱۲ ساعت)',
      primaryMetricLabelEn: '12h Core Temp',
      primaryMetricShort: 'TEMP',
      primaryMetricUnit: '°C',
      primaryMetricDecimals: 1,
      primaryAxisMin: 32.5,
      primaryAxisMax: 38.5,
      primaryAxisMid: 35.5,
      baselinePrimaryMetric: 33.4,
      secondaryMetricLabelFa: 'ضربان قلب (۱۲ ساعت)',
      secondaryMetricLabelEn: '12h Heart Rate',
      secondaryMetricShort: 'HR',
      secondaryMetricUnit: 'bpm',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 30,
      secondaryAxisMax: 115,
      secondaryAxisMid: 72,
      baselineSecondaryMetric: 42,
      clinicalIndexLabelFa: 'نرخ گرم‌شدن مرکزی',
      clinicalIndexLabelEn: 'Rewarming Rate',
      primaryControl: {
        labelFa: 'دوز بارگیری لووتیروکسین وریدی (T4)',
        labelEn: 'IV Levothyroxine (T4) Load',
        unit: 'mcg',
        min: 0,
        max: 600,
        step: 50,
        initial: 0,
        targetMin: 250,
        targetMax: 350,
        optimal: 300,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'گرم‌کردن غیرفعال + پوشش هیدروکورتیزون',
        labelEn: 'Passive Rewarming + Steroid Protocol',
        unit: '%',
        min: 0,
        max: 100,
        step: 10,
        initial: 10,
        targetMin: 60,
        targetMax: 80,
        optimal: 70,
        decimals: 0,
      },
      targetPrimaryMin: 35.7,
      targetPrimaryMax: 37.0,
      targetSecondaryMin: 62,
      targetSecondaryMax: 88,
      targetGoalFa:
        'بالا بردن تدریجی دمای مرکزی به ۳۵٫۷–۳۷٫۰°C (~0.2–0.3°C/h) و بازیابی ضربان قلب به ۶۲–۸۸ bpm بدون کلاپس وازودیلاتوری یا ایسکمی قلبی',
      targetGoalEn:
        'Gently raise core temperature to 35.7–37.0°C (~0.2–0.3°C/h) and restore heart rate to 62–88 bpm without vasodilatory shock or cardiac ischemia',
      lowPrimaryNoteFa:
        'هیپوترمی شدید همچنان پایدار است (دما < 35.7°C): متابولیسم پایه هنوز احیا نشده؛ دوز بارگیری IV T4 و پوشش غیرفعال+استروئید را افزایش دهید.',
      lowPrimaryNoteEn:
        'Persistent severe hypothermia (< 35.7°C): basal metabolism remains depressed—increase IV T4 load and passive rewarming/steroid support.',
      targetNoteFa:
        'بازیابی ایمن کمای میکزدم! دمای مرکزی آهسته و بدون شوک وازودیلاتوری بالا آمد، ضربان قلب به محدوده ایمن (۶۲–۸۸) رسید و محور آدرنال محافظت شد.',
      targetNoteEn:
        'Safe myxedema coma recovery! Core temperature rose smoothly without vasodilatory shock, heart rate normalized (62–88 bpm), and adrenal reserve is protected.',
      highPrimaryNoteFa:
        'هشدار گرم‌کردن تهاجمی / اضافه‌بار تیروئید (دما > 37.0°C)! گرم‌شدن سریع باعث وازودیلاتاسیون محیطی، کلاپس فشار خون و افزایش تقاضای اکسیژن میوکارد می‌شود.',
      highPrimaryNoteEn:
        'Over-rapid rewarming / T4 overshoot (> 37.0°C)! Aggressive heating triggers peripheral vasodilation shock and myocardial oxygen stress.',
      lowSecondaryNoteFa:
        'برادی‌کاردی همچنان شدید است (HR < 62 bpm): دوز بارگیری IV T4 برای بازیابی برون‌ده قلبی کافی نیست.',
      lowSecondaryNoteEn:
        'Persistent severe bradycardia (< 62 bpm): IV levothyroxine load is insufficient to restore cardiac chronotropy.',
      highSecondaryNoteFa:
        'تاکی‌کاردی و استرس قلبی در بیمار ۷۶ ساله (HR > 88 bpm)! دوز بالای T4 (> 400 mcg) در سالمند خطر آریتمی و انفارکتوس میوکارد را بالا می‌برد.',
      highSecondaryNoteEn:
        'Elderly cardiac stress alert (HR > 88 bpm)! Excess T4 loading (> 400 mcg) risks atrial arrhythmia and myocardial ischemia in older patients.',
    },
    reassessmentPromptFa:
      'مهم‌ترین پایش‌های ۴۸ ساعت اول در بیمار کمای میکزدم تحت درمان با T4 وریدی و هیدروکورتیزون کدام است؟',
    reassessmentPromptEn:
      'Which 48-hour ICU surveillance priorities are essential after initiating IV T4 and hydrocortisone for Myxedema Coma?',
    reassessmentOptions: [
      {
        id: 'telemetry_ischemia_abg_ventilation_cortisol_review',
        isCorrect: true,
        labelFa:
          'تله‌متری قلبی برای کشف آریتمی/ایسکمی ناشی از T4 + پایش ABG و تهویه تا رفع هایپرکاپنی + بررسی جواب کورتیزول پایه پیش از قطع هیدروکورتیزون',
        labelEn:
          'Cardiac telemetry for T4-induced ischemia/arrhythmia + serial ABG/ventilation checks until hypercapnia clears + verifying baseline cortisol before stopping steroids',
        rationaleFa:
          'دقیق است! بهبود تنفس و هوشیاری ممکن است چند روز طول بکشد و قطع هیدروکورتیزون تنها پس از رد قطعی نارسایی آدرنال مجاز است.',
        rationaleEn:
          'Correct! Ventilatory drive recovers gradually over days, and steroids must continue until adrenal insufficiency is definitively excluded.',
      },
      {
        id: 'extubate_at_hour_2_without_abg',
        isCorrect: false,
        labelFa:
          'خارج کردن فوری لوله تراشه در ساعت دوم بدون بررسی PaCO₂ و سطح هوشیاری',
        labelEn:
          'Extubate at hour 2 without checking PaCO₂ or mental status recovery',
        rationaleFa:
          'نارسایی تنفسی هایپرکاپنیک در کمای میکزدم دیرتر از دما بهبود می‌یابد و اکستوباسیون زودهنگام منجر به ایست تنفسی می‌شود.',
        rationaleEn:
          'Hypercapnic respiratory drive recovers slowly; premature extubation risks recurrent respiratory arrest.',
      },
      {
        id: 'infuse_hypotonic_water_for_hyponatremia',
        isCorrect: false,
        labelFa:
          'تزریق سرم هیپوتونیک آزاد برای اصلاح سدیم ۱۲۶ در کمای میکزدم',
        labelEn:
          'Infuse hypotonic free water for myxedema hyponatremia (Na⁺ 126)',
        rationaleFa:
          'کم‌کاری شدید تیروئید باعث احتباس آب آزاد (شبیه SIADH) می‌شود و مایع هیپوتونیک هیپوناترمی و ادم مغزی را تشدید می‌کند.',
        rationaleEn:
          'Severe hypothyroidism impairs free-water clearance; hypotonic fluids worsen hyponatremia and cerebral edema.',
      },
    ],
    pearlFa:
      'در کمای میکزدم چهار اصل حیاتی را رعایت کنید: ۱) حمایت راه هوایی در برابر PaCO₂ بالا، ۲) هیدروکورتیزون وریدی پیش از T4، ۳) دوز بارگیری تعدیل‌شده T4 وریدی در سالمندان، و ۴) گرم‌کردن صرفاً غیرفعال.',
    pearlEn:
      'For Myxedema Coma, uphold four rules: (1) protect hypercapnic ventilation, (2) give IV hydrocortisone before T4, (3) load IV T4 cautiously in older adults, and (4) use passive rewarming only.',
  },

  pheochromocytoma_crisis: {
    id: 'pheochromocytoma_crisis',
    code: 'END-05',
    index: 4,
    category: 'adrenal_pituitary',
    primarySystem: 'endocrine',
    targetAnatomyId: 'adrenaline_hormone',
    targetScale: 'micro',
    titleFa: 'بحران فشار خون فئوکروموسیتوما (BP 234/138 · طوفان کاتکول‌آمین)',
    titleEn: 'Pheochromocytoma Hypertensive Crisis (BP 234/138 · Catecholamine Surge)',
    subtitleFa: 'قانون مطلق آلفابلوک پیش از بتابلوک · مهار انقباض بدون رقیب آلفا-۱',
    subtitleEn: 'Strict Alpha-Before-Beta Rule · Prevent Unopposed Alpha-1 Surge',
    patientProfileFa:
      'بیمار ۴۲ ساله · توده آدرنال · BP 234/138 · HR 132 · متانفرین ۱۴ برابر',
    patientProfileEn:
      '42-year-old · Adrenal mass · BP 234/138 · HR 132 · Metanephrines 14×',
    clinicalSummaryFa:
      'بیمار با سردرد ضربان‌دار، تعریق شدید، تپش قلب و سابقه توده مدولای آدرنال (فئوکروموسیتوما) دچار بحران شدید فشار خون ۲۳۴/۱۳۸ و تاکی‌کاردی ۱۳۲ شده است. ترشح انفجاری آدرنالین و نورآدرنالین انقباض عروقی آلفا-۱ شدید ایجاد کرده است.',
    clinicalSummaryEn:
      'Patient with a known adrenal medullary mass (pheochromocytoma) presents with thunderclap headache, diaphoresis, palpitations, severe hypertensive crisis (234/138 mmHg), and tachycardia (132 bpm) driven by massive catecholamine release.',
    telemetryValues: [
      {
        id: 'sbp',
        labelFa: 'فشار سیستولیک (SBP)',
        labelEn: 'Systolic BP',
        value: '234',
        unit: 'mmHg',
        reference: '110–130',
        status: 'critical',
      },
      {
        id: 'hr',
        labelFa: 'ضربان قلب (HR)',
        labelEn: 'Heart Rate',
        value: '132',
        unit: 'bpm',
        reference: '60–100',
        status: 'critical',
      },
      {
        id: 'metaneph',
        labelFa: 'متانفرین پلاسما',
        labelEn: 'Plasma Metaneph.',
        value: '14×',
        unit: 'ULN',
        reference: '<1× ULN',
        status: 'critical',
      },
      {
        id: 'hct',
        labelFa: 'هماتوکریت (انقباض حجم)',
        labelEn: 'Hematocrit',
        value: '52',
        unit: '%',
        reference: '38–46',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا تجویز یک بتابلوکر (مانند اسمولول یا متوپرولول) «پیش از برقراری آلفابلوک کافی» در بحران فئوکروموسیتوما می‌تواند مرگبار باشد؟',
    interpretationPromptEn:
      'Why is administering a beta-blocker BEFORE achieving adequate alpha-blockade potentially lethal in Pheochromocytoma Crisis?',
    interpretationOptions: [
      {
        id: 'unopposed_alpha1_vasoconstriction_surge',
        isCorrect: true,
        labelFa:
          'بستن گیرنده‌های گشادکننده بتا-۲ در حضور طوفان آدرنالین باعث انقباض شدید و «بدون رقیب» گیرنده‌های آلفا-۱ شده و فشار خون را انفجاری بالا می‌برد (ادم ریوی، خونریزی مغزی و اسپاسم کرونری)',
        labelEn:
          'Blocking beta-2 vasodilation during catecholamine excess leaves alpha-1 vasoconstriction completely unopposed, triggering a paradoxical BP explosion, pulmonary edema, stroke, or coronary spasm',
        rationaleFa:
          'دقیق است! در فئوکروموسیتوما قانون طلایی شکست‌ناپذیر است: ابتدا آلفابلوکر (فنتولامین / نیکاردیپین)، سپس جبران حجم، و تنها پس از آن بتابلوکر برای تاکی‌کاردی رفلکسی.',
        rationaleEn:
          'Exact! The inviolable pheochromocytoma law is ALPHA FIRST (phentolamine / nicardipine), restore constricted volume, and ONLY THEN add beta-blockade for reflex tachycardia.',
      },
      {
        id: 'beta_blockers_increase_metanephrine_excretion',
        isCorrect: false,
        labelFa:
          'بتابلوکرها صرفاً باعث افت قند خفیف می‌شوند و هیچ تأثیری بر فشار خون شریانی ندارند',
        labelEn:
          'Beta-blockers only cause mild hypoglycemia and do not affect arterial blood pressure',
        rationaleFa:
          'بتابلوک بدون پوشش آلفا یکی از مشهورترین خطاهای مرگبار پزشکی است که فشار سیستولیک را به بالای ۲۵۰ میلی‌متر جیوه پرتاب می‌کند.',
        rationaleEn:
          'Unopposed beta-blockade is a classic iatrogenic catastrophe that rockets systolic pressure past 250 mmHg.',
      },
      {
        id: 'alpha_blockers_should_be_avoided_completely',
        isCorrect: false,
        labelFa:
          'آلفابلوکرها در فئوکروموسیتوما ممنوع‌اند و باید فقط از دیورتیک لوپ استفاده کرد',
        labelEn:
          'Alpha-blockers are contraindicated; loop diuretics alone should be used',
        rationaleFa:
          'بیماران فئوکروموسیتوما به‌دلیل انقباض مزمن عروق دچار کمبود شدید حجم داخل‌عروقی هستند (هماتوکریت ۵۲٪)؛ دیورتیک باعث کلاپس شوک می‌شود و آلفابلوکر درمان خط اول است.',
        rationaleEn:
          'Chronic catecholamine vasoconstriction causes severe intravascular volume contraction (Hct 52%); loop diuretics worsen shock, whereas alpha-blockade is first-line.',
      },
    ],
    strategyPromptFa:
      'کامل‌ترین ترتیب درمانی برای مهار ایمن بحران فئوکروموسیتوما (۲۳۴/۱۳۸ و ضربان ۱۳۲) کدام است؟',
    strategyPromptEn:
      'Select the safest sequential stabilization protocol for Pheochromocytoma Crisis (BP 234/138, HR 132):',
    strategyOptions: [
      {
        id: 'iv_alpha_blockade_first_then_esmolol_and_volume',
        isCorrect: true,
        labelFa:
          'ابتدا تیتر آلفابلوکر وریدی (فنتولامین) برای کاهش کنترل‌شده فشار خون (حداکثر ۲۵٪ در ساعت اول) + جبران حجم با سالین، و سپس افزودن اسمولول وریدی برای کنترل ضربان قلب',
        labelEn:
          'First titrate IV alpha-blockade (phentolamine) for controlled BP reduction + cautious volume replacement, THEN add IV esmolol once alpha-blocked to control reflex tachycardia',
        rationaleFa:
          'انتخاب طلایی! در مانیتور مرحله بعد هم به‌صورت زنده خواهید دید که بالا بردن اسمولول بدون آلفابلوک کافی، فشار سیستولیک را ناگهانی جهش می‌دهد!',
        rationaleEn:
          'Gold standard! On the live monitor next, you will see directly how escalating esmolol without adequate alpha-blockade triggers an immediate unopposed-alpha BP spike!',
      },
      {
        id: 'iv_metoprolol_bolus_before_alpha',
        isCorrect: false,
        labelFa:
          'تزریق بولوس وریدی متوپرولول برای کاهش ضربان ۱۳۲ پیش از هرگونه داروی آلفابلوکر',
        labelEn:
          'Give IV metoprolol bolus first to slow HR 132 before any alpha-blocker',
        rationaleFa:
          'تزریق بتابلوکر پیش از آلفابلوک باعث انقباض بدون رقیب آلفا-۱ و جهش مرگبار فشار خون می‌شود!',
        rationaleEn:
          'Pre-alpha beta-blockade triggers unopposed alpha-1 vasoconstriction and lethal hypertensive crisis!',
      },
      {
        id: 'crash_sbp_to_90_with_max_nitroprusside',
        isCorrect: false,
        labelFa:
          'سقوط ناگهانی فشار سیستولیک از ۲۳۴ به ۹۰ ظرف ۱۵ دقیقه با حداکثر دوز وازودیلاتور',
        labelEn:
          'Drop SBP abruptly from 234 to 90 mmHg within 15 minutes using maximal vasodilators',
        rationaleFa:
          'افت بیش‌ازحد و ناگهانی فشار خون در عروق منقبض‌شده و کم‌حجم باعث ایسکمی مغز، قلب و کلیه (کلاپس ارتوستاتیک) می‌شود.',
        rationaleEn:
          'Crashing SBP below autoregulatory thresholds in a volume-contracted patient precipitates cerebral, myocardial, and renal ischemia.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر ترتیبی آلفابلوک وریدی (فنتولامین) و سپس بتابلوک ثانویه (اسمولول)',
      modeLabelEn:
        'Sequential Dual Titration: IV Alpha-Blockade (Phentolamine) First, Then IV Esmolol',
      primaryMetricLabelFa: 'فشار سیستولیک (۱۲ ساعت)',
      primaryMetricLabelEn: '12h Systolic BP',
      primaryMetricShort: 'SBP',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 80,
      primaryAxisMax: 265,
      primaryAxisMid: 170,
      baselinePrimaryMetric: 234,
      secondaryMetricLabelFa: 'ضربان قلب (۱۲ ساعت)',
      secondaryMetricLabelEn: '12h Heart Rate',
      secondaryMetricShort: 'HR',
      secondaryMetricUnit: 'bpm',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 45,
      secondaryAxisMax: 165,
      secondaryAxisMid: 105,
      baselineSecondaryMetric: 132,
      clinicalIndexLabelFa: 'وضعیت گیرنده آلفا-۱',
      clinicalIndexLabelEn: 'Alpha-1 Guard',
      primaryControl: {
        labelFa: 'آلفابلوکر وریدی (فنتولامین · اول)',
        labelEn: 'IV Alpha-Blocker (Phentolamine · FIRST)',
        unit: 'mg/h',
        min: 0,
        max: 20,
        step: 2,
        initial: 0,
        targetMin: 8,
        targetMax: 14,
        optimal: 10,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'بتابلوکر ثانویه (اسمولول · پس از آلفا)',
        labelEn: 'Secondary Beta-Blocker (Esmolol · AFTER Alpha)',
        unit: 'mcg/kg/m',
        min: 0,
        max: 200,
        step: 25,
        initial: 0,
        targetMin: 75,
        targetMax: 125,
        optimal: 100,
        decimals: 0,
      },
      targetPrimaryMin: 125,
      targetPrimaryMax: 155,
      targetSecondaryMin: 70,
      targetSecondaryMax: 96,
      targetGoalFa:
        'ابتدا با آلفابلوکر وریدی فشار سیستولیک را ایمن به ۱۲۵–۱۵۵ mmHg برسانید و پس از پوشش آلفا، با اسمولول ضربان قلب را در ۷۰–۹۶ bpm تثبیت کنید (بدون جهش آلفای بدون رقیب!)',
      targetGoalEn:
        'Establish IV alpha-blockade first to bring SBP safely into 125–155 mmHg, then titrate esmolol to stabilize HR at 70–96 bpm without unopposed alpha surge',
      lowPrimaryNoteFa:
        'هشدار هیپوتانسیون و کلاپس عروقی (SBP < 125)! دوز بالای آلفابلوکر در بستر کم‌حجم باعث افت شدید پرفیوژن مغزی و کلیوی شده است.',
      lowPrimaryNoteEn:
        'Severe hypotension / vascular crash (< 125 mmHg)! Excessive alpha-blockade in a volume-contracted circulation threatens cerebral and renal ischemia.',
      targetNoteFa:
        'تثبیت طلایی فئوکروموسیتوما! آلفابلوک مقدم، فشار خون را ایمن به ۱۲۵–۱۵۵ رساند و اسمولول ثانویه تاکی‌کاردی رفلکسی را بدون اسپاسم عروقی مهار کرد.',
      targetNoteEn:
        'Optimal pheochromocytoma stabilization! Alpha-first blockade lowered SBP cleanly into 125–155 mmHg while secondary esmolol tamed reflex tachycardia safely.',
      highPrimaryNoteFa:
        'هشدار بحران فشار خون / آلفای بدون رقیب (SBP > 155)! یا آلفابلوک ناکافی است یا اسمولول پیش از پوشش آلفا (< 6 mg/h) بالا رفته و انقباض آلفا-۱ را منفجر کرده است!',
      highPrimaryNoteEn:
        'Hypertensive Crisis / Unopposed Alpha Alert (SBP > 155)! Either alpha-blockade is insufficient or esmolol was started before alpha coverage (< 6 mg/h)—raise phentolamine FIRST!',
      lowSecondaryNoteFa:
        'برادی‌کاردی بیش‌ازحد (HR < 70 bpm): دوز اسمولول را کاهش دهید تا برون‌ده قلبی افت نکند.',
      lowSecondaryNoteEn:
        'Excessive beta-blockade (HR < 70 bpm): reduce esmolol infusion to preserve cardiac output.',
      highSecondaryNoteFa:
        'تاکی‌کاردی رفلکسی پایدار (HR > 96 bpm): پس از اطمینان از آلفابلوک کافی (≥ 8 mg/h)، اسمولول وریدی را برای مهار ضربان افزایش دهید.',
      highSecondaryNoteEn:
        'Persistent reflex tachycardia (HR > 96 bpm): once alpha-blockade is established (≥ 8 mg/h), titrate esmolol upward to control heart rate.',
    },
    reassessmentPromptFa:
      'پیش از جراحی برداشتن تومور آدرنال در هفته‌های بعد، کدام آماده‌سازی دارویی و حجمی از شوک مرگبار حین و پس از عمل پیشگیری می‌کند؟',
    reassessmentPromptEn:
      'Before definitive surgical adrenalectomy, what preoperative regimen prevents catastrophic intraoperative crisis and postoperative shock?',
    reassessmentOptions: [
      {
        id: 'preop_alpha_7_14d_high_sodium_fluids_then_beta',
        isCorrect: true,
        labelFa:
          '۷ تا ۱۴ روز آلفابلوک خوراکی (فنوکسی‌بنزامین یا دوکسازوسین) + رژیم پرنمک و مایعات فراوان برای بازسازی حجم خون، و سپس افزودن بتابلوکر در روزهای پایانی پیش از عمل',
        labelEn:
          '7–14 days of oral alpha-blockade (phenoxybenzamine or doxazosin) + high-sodium diet and volume expansion, followed by beta-blockade only after alpha-blockade is established',
        rationaleFa:
          'دقیق است! بازسازی حجم داخل‌عروقی تحت آلفابلوک ۷–۱۴ روزه، از افت مرگبار فشار خون پس از بستن ورید آدرنال در اتاق عمل جلوگیری می‌کند.',
        rationaleEn:
          'Correct! Expanding contracted intravascular volume under 7–14 days of alpha-blockade prevents lethal post-resection hypotension when the adrenal vein is ligated.',
      },
      {
        id: 'immediate_surgery_without_alpha_blockade',
        isCorrect: false,
        labelFa:
          'اعزام فوری به اتاق عمل امشب بدون آلفابلوک یا بازسازی حجم خون',
        labelEn:
          'Proceed to emergency adrenalectomy tonight without preoperative alpha-blockade or volume expansion',
        rationaleFa:
          'دستکاری تومور بدون آلفابلوک قبلی موجب رهاسازی انفجاری کاتکول‌آمین، آریتمی کشنده و مرگ‌ومیر بسیار بالا در اتاق عمل می‌شود.',
        rationaleEn:
          'Tumor manipulation without preoperative alpha-blockade causes catastrophic catecholamine release and high operative mortality.',
      },
      {
        id: 'strict_salt_restriction_and_diuretics_preop',
        isCorrect: false,
        labelFa:
          'محدودیت شدید نمک و تجویز دیورتیک روزانه تا صبح جراحی برای پایین نگه داشتن فشار',
        labelEn:
          'Strict salt restriction and daily diuretics up to surgery morning',
        rationaleFa:
          'تشدید کم‌حجمی پیش از عمل، بلافاصله پس از خارج کردن تومور (حذف منبع کاتکول‌آمین) شوک وازوپلژیک عمیق ایجاد می‌کند.',
        rationaleEn:
          'Depleting volume preoperatively triggers profound refractory hypotension the moment the catecholamine-secreting tumor is removed.',
      },
    ],
    pearlFa:
      'در فئوکروموسیتوما یک قانون شکست‌ناپذیر است: «ابتدا آلفا، سپس حجم، و تنها در آخر بتا». شروع بتابلوکر پیش از آلفابلوک کافی، گیرنده‌های آلفا-۱ را بدون رقیب رها کرده و بحران فشار خون را مرگبار می‌کند.',
    pearlEn:
      'Pheochromocytoma has one inviolable law: "Alpha first, volume expansion second, beta-blockade last." Starting beta-blockers before alpha-blockade unleashes lethal unopposed alpha-1 vasoconstriction.',
  },
};

export const ENDOCRINOLOGY_CASE_LIST: readonly EndocrinologyCaseSpec[] =
  ENDOCRINOLOGY_CASE_IDS.map((id) => ENDOCRINOLOGY_CASES[id]);

export function getEndocrinologyCaseSpec(
  caseId: EndocrinologyCaseId,
): EndocrinologyCaseSpec {
  return ENDOCRINOLOGY_CASES[caseId];
}

export function createInitialClinicalEndocrinologyState(): ClinicalEndocrinologyState {
  return {
    view: 'hub',
    activeCaseId: null,
    activeRun: null,
    lastResult: null,
    caseResults: {},
  };
}

function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

function clampControlValue(
  spec: EndocrinologyControlSpec,
  rawValue: number,
): number {
  if (!Number.isFinite(rawValue)) return spec.initial;
  const clamped = Math.min(spec.max, Math.max(spec.min, rawValue));
  const steps = Math.round((clamped - spec.min) / spec.step);
  return roundTo(
    Math.min(spec.max, Math.max(spec.min, spec.min + steps * spec.step)),
    spec.decimals,
  );
}

/**
 * Deterministic 12-hour hormonal, glycemic & hemodynamic simulation engine
 * for each of the 5 Phase 87 Endocrinology cases. Zero side effects, zero
 * external dependencies, finite-guarded outputs.
 */
export function simulateEndocrinologyTelemetry(
  spec: EndocrinologyCaseSpec,
  rawPrimaryControl: number,
  rawSecondaryControl: number,
): EndocrinologyTelemetrySimulation {
  const primaryControlValue = clampControlValue(
    spec.titration.primaryControl,
    rawPrimaryControl,
  );
  const secondaryControlValue = clampControlValue(
    spec.titration.secondaryControl,
    rawSecondaryControl,
  );

  let predictedPrimaryMetric = spec.titration.baselinePrimaryMetric;
  let predictedSecondaryMetric = spec.titration.baselineSecondaryMetric;
  let clinicalIndexText = '—';
  let extraHazard = false;

  if (spec.id === 'hhs_hyperosmolar_crisis') {
    // Primary control: IV Fluids (0..1000 mL/h, opt 600)
    // Secondary control: Low-Dose IV Regular Insulin (0..0.20 u/kg/h, opt 0.06)
    const fluidDrop = primaryControlValue * 0.42; // at 600 => -252 mg/dL
    const insulinDrop = secondaryControlValue * 4800; // at 0.06 => -288 mg/dL
    predictedPrimaryMetric = roundTo(
      Math.max(85, Math.min(800, 780 - fluidDrop - insulinDrop)),
      0,
    );
    // At opt (600, 0.06): 780 - 252 - 288 = 240 mg/dL (target 200-290)

    const osmFluidDrop = primaryControlValue * 0.045; // at 600 => -27
    const osmInsulinDrop = secondaryControlValue * 250; // at 0.06 => -15
    predictedSecondaryMetric = roundTo(
      Math.max(272, Math.min(356, 348 - osmFluidDrop - osmInsulinDrop)),
      0,
    );
    // At opt (600, 0.06): 348 - 27 - 15 = 306 mOsm/kg (target 294-318)

    const osmDropPerHour = roundTo((348 - predictedSecondaryMetric) / 12, 1);
    clinicalIndexText = `${osmDropPerHour.toFixed(1)} mOsm/h`;
    extraHazard = osmDropPerHour > 4.2 || secondaryControlValue > 0.12;
  } else if (spec.id === 'thyroid_storm_crisis') {
    // Primary control: IV Propranolol (0..8 mg q4h, opt 4)
    // Secondary control: PTU + Hydrocortisone + Delayed Iodine (0..100%, opt 80)
    const betaDrop = primaryControlValue * 11.5; // at 4 => -46 bpm
    const blockDrop = secondaryControlValue * 0.28; // at 80 => -22.4 bpm
    predictedPrimaryMetric = roundTo(
      Math.max(48, Math.min(172, 158 - betaDrop - blockDrop)),
      0,
    );
    // At opt (4, 80): 158 - 46 - 22.4 = 90 bpm (target 74-104)

    const ft3Drop =
      secondaryControlValue * 0.115 + primaryControlValue * 0.25; // at (4, 80) => 9.2 + 1.0 = 10.2
    predictedSecondaryMetric = roundTo(
      Math.max(2.6, Math.min(17.5, 16.4 - ft3Drop)),
      1,
    );
    // At opt (4, 80): 16.4 - 10.2 = 6.2 pg/mL (target 4.5-8.6)

    const predictedTemp = roundTo(
      Math.max(
        36.7,
        Math.min(40.4, 40.1 - secondaryControlValue * 0.029 - primaryControlValue * 0.08),
      ),
      1,
    );
    clinicalIndexText = `${predictedTemp.toFixed(1)} °C`;
    extraHazard = primaryControlValue >= 7 || secondaryControlValue < 50;
  } else if (spec.id === 'adrenal_crisis_shock') {
    // Primary control: IV Hydrocortisone (0..400 mg/24h, opt 200)
    // Secondary control: Isotonic D5NS volume (0..3500 mL, opt 2000)
    const cortisolPermissive = Math.min(1, primaryControlValue / 200);
    const steroidMapGain =
      primaryControlValue <= 250
        ? primaryControlValue * 0.06
        : 15 + (primaryControlValue - 250) * 0.07; // at 200 => +12
    const fluidMapGain =
      (secondaryControlValue / 1000) * (3.5 + 3.0 * cortisolPermissive); // at 2000 + cort=1 => +13
    predictedPrimaryMetric = roundTo(
      Math.max(46, Math.min(102, 53 + steroidMapGain + fluidMapGain)),
      0,
    );
    // At opt (200, 2000): 53 + 12 + 13 = 78 mmHg (target 68-86)

    const gluGain =
      primaryControlValue * 0.18 + secondaryControlValue * 0.022; // at (200, 2000) => 36 + 44 = +80
    predictedSecondaryMetric = roundTo(
      Math.max(44, Math.min(235, 52 + gluGain)),
      0,
    );
    // At opt (200, 2000): 52 + 80 = 132 mg/dL (target 100-165)

    const predictedK = roundTo(
      Math.max(
        3.5,
        Math.min(6.2, 5.9 - primaryControlValue * 0.0045 - secondaryControlValue * 0.00025),
      ),
      1,
    );
    clinicalIndexText = `K⁺ ${predictedK.toFixed(1)} mEq/L`;
    extraHazard = primaryControlValue < 100 || secondaryControlValue > 3000;
  } else if (spec.id === 'myxedema_coma_crisis') {
    // Primary control: IV Levothyroxine load (0..600 mcg, opt 300)
    // Secondary control: Passive Rewarming + Hydrocortisone (0..100%, opt 70)
    const t4Warm = primaryControlValue * 0.0045; // at 300 => +1.35°C
    const passiveWarm = secondaryControlValue * 0.024; // at 70 => +1.68°C
    predictedPrimaryMetric = roundTo(
      Math.max(32.8, Math.min(38.4, 33.4 + t4Warm + passiveWarm)),
      1,
    );
    // At opt (300, 70): 33.4 + 1.35 + 1.68 = 36.4°C (target 35.7-37.0)

    const hrGain =
      primaryControlValue * 0.085 + secondaryControlValue * 0.12; // at (300, 70) => 25.5 + 8.4 = +33.9
    predictedSecondaryMetric = roundTo(
      Math.max(34, Math.min(112, 42 + hrGain)),
      0,
    );
    // At opt (300, 70): 42 + 33.9 = 76 bpm (target 62-88)

    const warmRate = roundTo((predictedPrimaryMetric - 33.4) / 12, 2);
    clinicalIndexText = `+${warmRate.toFixed(2)} °C/h`;
    extraHazard =
      secondaryControlValue >= 90 ||
      primaryControlValue >= 450 ||
      secondaryControlValue < 40;
  } else {
    // pheochromocytoma_crisis
    // Primary control: IV Alpha-Blocker Phentolamine (0..20 mg/h, opt 10)
    // Secondary control: Secondary Beta-Blocker Esmolol (0..200 mcg/kg/min, opt 100)
    const unopposedAlpha =
      secondaryControlValue > 25 && primaryControlValue < 6;
    const unopposedSpike = unopposedAlpha
      ? (secondaryControlValue / 25) * (6 - primaryControlValue) * 2.2
      : 0;
    const alphaDrop = primaryControlValue * 8.6; // at 10 => -86 mmHg
    const secondaryBpMod = unopposedAlpha
      ? 0
      : secondaryControlValue * 0.08; // at 100 => -8 mmHg when alpha-blocked
    predictedPrimaryMetric = roundTo(
      Math.max(
        84,
        Math.min(262, 234 - alphaDrop - secondaryBpMod + unopposedSpike),
      ),
      0,
    );
    // At opt (10, 100): 234 - 86 - 8 = 140 mmHg (target 125-155)
    // At (0, 100): 234 + 4*6*2.2 = 262 mmHg (UNOPPOSED ALPHA SURGE!)

    const reflexTachy = primaryControlValue * 1.4; // alpha blockade causes mild reflex tachycardia
    const esmololHrDrop = secondaryControlValue * 0.62; // at 100 => -62 bpm
    predictedSecondaryMetric = roundTo(
      Math.max(48, Math.min(162, 132 + reflexTachy - esmololHrDrop)),
      0,
    );
    // At opt (10, 100): 132 + 14 - 62 = 84 bpm (target 70-96)

    clinicalIndexText = unopposedAlpha
      ? 'UNOPPOSED α₁!'
      : primaryControlValue >= 8
        ? 'α₁-Blocked'
        : 'Partial α₁';
    extraHazard = unopposedAlpha || primaryControlValue < 6;
  }

  let primaryZone: EndocrinePrimaryZone = 'target';
  if (predictedPrimaryMetric < spec.titration.targetPrimaryMin) {
    primaryZone = 'low_hazard';
  } else if (predictedPrimaryMetric > spec.titration.targetPrimaryMax) {
    primaryZone = 'high_hazard';
  }

  let secondaryZone: EndocrineSecondaryZone = 'target';
  if (predictedSecondaryMetric < spec.titration.targetSecondaryMin) {
    secondaryZone = 'low_hazard';
  } else if (predictedSecondaryMetric > spec.titration.targetSecondaryMax) {
    secondaryZone = 'high_hazard';
  }

  const isWithinSafeWindow =
    primaryZone === 'target' && secondaryZone === 'target' && !extraHazard;
  const axisUnstable = !isWithinSafeWindow;

  // Precision score based on normalized distance from optimal dual controls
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

  // Build deterministic 12-hour dual-channel telemetry curves (25 samples: 0h..12h)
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
    axisUnstable,
    isWithinSafeWindow,
    precisionPercent,
    primaryPoints,
    secondaryPoints,
  };
}

export function openEndocrinologyCase(
  state: ClinicalEndocrinologyState,
  caseId: EndocrinologyCaseId,
): ClinicalEndocrinologyState {
  const spec = getEndocrinologyCaseSpec(caseId);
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

export function submitEndocrinologyInterpretation(
  state: ClinicalEndocrinologyState,
  optionId: string,
): ClinicalEndocrinologyState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getEndocrinologyCaseSpec(run.caseId);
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

export function submitEndocrinologyStrategy(
  state: ClinicalEndocrinologyState,
  optionId: string,
): ClinicalEndocrinologyState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getEndocrinologyCaseSpec(run.caseId);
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

export function setEndocrinologyPrimary(
  state: ClinicalEndocrinologyState,
  rawValue: number,
): ClinicalEndocrinologyState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getEndocrinologyCaseSpec(run.caseId);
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

export function setEndocrinologySecondary(
  state: ClinicalEndocrinologyState,
  rawValue: number,
): ClinicalEndocrinologyState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getEndocrinologyCaseSpec(run.caseId);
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

export function selectEndocrinologyReassessment(
  state: ClinicalEndocrinologyState,
  optionId: string,
): ClinicalEndocrinologyState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getEndocrinologyCaseSpec(run.caseId);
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

export function submitEndocrinologyStabilization(
  state: ClinicalEndocrinologyState,
): ClinicalEndocrinologyState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }

  const spec = getEndocrinologyCaseSpec(run.caseId);
  const sim = simulateEndocrinologyTelemetry(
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
          'محور هورمونی و شاخص‌های متابولیک در پنجره ایمن تثبیت شدند! پیش از ثبت نهایی، پروتکل پایش غدد را نیز انتخاب کنید.',
        feedbackEn:
          'Hormonal and metabolic telemetry are cleanly inside the safe window! Select the endocrine follow-up protocol before confirming.',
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
  const endocrinePrecisionPercent = Math.max(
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
    Math.round(endocrinePrecisionPercent * 1.4) +
    timeBonus -
    totalMistakes * 65;
  const score = Math.max(250, Math.min(1000, rawScore));

  let stars: 1 | 2 | 3 = 1;
  if (totalMistakes === 0 && endocrinePrecisionPercent >= 85) {
    stars = 3;
  } else if (totalMistakes <= 2 && interpretationAccuracyPercent >= 70) {
    stars = 2;
  }

  const result: EndocrinologyCaseResult = {
    caseId: run.caseId,
    score,
    stars,
    diagnosticMistakes: run.diagnosticMistakes,
    titrationMistakes: run.titrationMistakes,
    interpretationAccuracyPercent,
    endocrinePrecisionPercent,
    finalPrimaryValue: sim.predictedPrimaryMetric,
    finalPrimaryLabel: spec.titration.primaryMetricShort,
    finalPrimaryUnit: spec.titration.primaryMetricUnit,
    finalSecondaryValue: sim.predictedSecondaryMetric,
    finalSecondaryLabel: spec.titration.secondaryMetricShort,
    finalSecondaryUnit: spec.titration.secondaryMetricUnit,
    elapsedSeconds: run.elapsedSeconds,
  };

  const prevBest = state.caseResults[run.caseId];
  const mergedBest: EndocrinologyCaseResult =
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

export function tickEndocrinologyCase(
  state: ClinicalEndocrinologyState,
  deltaSeconds: number,
): ClinicalEndocrinologyState {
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

export function returnToEndocrinologyHub(
  state: ClinicalEndocrinologyState,
): ClinicalEndocrinologyState {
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

export function openEndocrinologyCompleteView(
  state: ClinicalEndocrinologyState,
): ClinicalEndocrinologyState {
  const summary = computeClinicalEndocrinologySummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalEndocrinologySummary(
  state: ClinicalEndocrinologyState,
): ClinicalEndocrinologySummary {
  const totalCases = ENDOCRINOLOGY_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let endoPrecSum = 0;

  for (const id of ENDOCRINOLOGY_CASE_IDS) {
    const res = state.caseResults[id];
    if (res) {
      completedCount += 1;
      totalStars += res.stars;
      totalScore += res.score;
      interpAccSum += res.interpretationAccuracyPercent;
      endoPrecSum += res.endocrinePrecisionPercent;
    }
  }

  const averageInterpretationAccuracy =
    completedCount > 0 ? Math.round(interpAccSum / completedCount) : 0;
  const averageEndocrinePrecision =
    completedCount > 0 ? Math.round(endoPrecSum / completedCount) : 0;
  const isComplete = completedCount === totalCases;

  let rank: EndocrinologyRank = 'endocrine_intern';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'chief_endocrinologist';
  } else if (isComplete && totalStars >= 11) {
    rank = 'endocrine_specialist';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'metabolic_fellow';
  }

  return {
    completedCount,
    totalCases,
    isComplete,
    totalStars,
    maxStars,
    totalScore,
    averageInterpretationAccuracy,
    averageEndocrinePrecision,
    rank,
  };
}
