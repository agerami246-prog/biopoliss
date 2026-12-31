import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const PERIOPERATIVE_ANESTHESIA_CASE_IDS = [
  'malignant_hyperthermia_dantrolene',
  'local_anesthetic_toxicity_last',
  'laryngospasm_negative_pressure_edema',
  'postop_massive_pe_rv_failure',
  'abdominal_compartment_ischemia',
] as const;

export type PerioperativeAnesthesiaCaseId =
  (typeof PERIOPERATIVE_ANESTHESIA_CASE_IDS)[number];

export type PerioperativeAnesthesiaCategory =
  | 'or_pharmacologic_crisis'
  | 'airway_hemodynamic_crisis'
  | 'surgical_abdominal_crisis';

export type PerioperativeAnesthesiaFilterCategory =
  | 'all'
  | PerioperativeAnesthesiaCategory;

export type PerioperativeAnesthesiaView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type PerioperativeAnesthesiaStep =
  | 'interpretation'
  | 'strategy'
  | 'stabilization';

export type PeriopPrimaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type PeriopSecondaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type PerioperativeAnesthesiaRank =
  | 'pacu_resident'
  | 'or_anesthesia_fellow'
  | 'surgical_intensivist'
  | 'chief_perioperative_anesthesia';

export interface PerioperativeAnesthesiaTelemetryMetric {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface PerioperativeAnesthesiaOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface PerioperativeAnesthesiaControlSpec {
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

export interface PerioperativeAnesthesiaTitrationSpec {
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
  primaryControl: PerioperativeAnesthesiaControlSpec;
  secondaryControl: PerioperativeAnesthesiaControlSpec;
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

export interface PerioperativeAnesthesiaCaseSpec {
  id: PerioperativeAnesthesiaCaseId;
  code: string;
  index: number;
  category: PerioperativeAnesthesiaCategory;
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
  telemetryValues: readonly PerioperativeAnesthesiaTelemetryMetric[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly PerioperativeAnesthesiaOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly PerioperativeAnesthesiaOptionSpec[];
  titration: PerioperativeAnesthesiaTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly PerioperativeAnesthesiaOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActivePerioperativeAnesthesiaRun {
  caseId: PerioperativeAnesthesiaCaseId;
  step: PerioperativeAnesthesiaStep;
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

export interface PerioperativeAnesthesiaCaseResult {
  caseId: PerioperativeAnesthesiaCaseId;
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

export interface ClinicalPerioperativeAnesthesiaState {
  view: PerioperativeAnesthesiaView;
  activeCaseId: PerioperativeAnesthesiaCaseId | null;
  activeRun: ActivePerioperativeAnesthesiaRun | null;
  lastResult: PerioperativeAnesthesiaCaseResult | null;
  caseResults: Partial<
    Record<PerioperativeAnesthesiaCaseId, PerioperativeAnesthesiaCaseResult>
  >;
}

export interface ClinicalPerioperativeAnesthesiaSummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageStabilizationPrecision: number;
  rank: PerioperativeAnesthesiaRank;
}

export interface PerioperativeAnesthesiaTelemetrySimulation {
  primaryControlValue: number;
  secondaryControlValue: number;
  predictedPrimaryMetric: number;
  predictedSecondaryMetric: number;
  clinicalIndexText: string;
  primaryZone: PeriopPrimaryZone;
  secondaryZone: PeriopSecondaryZone;
  extraHazard: boolean;
  patientUnstable: boolean;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  primaryPoints: readonly { h: number; value: number }[];
  secondaryPoints: readonly { h: number; value: number }[];
}

export const PERIOPERATIVE_ANESTHESIA_CASES: Record<
  PerioperativeAnesthesiaCaseId,
  PerioperativeAnesthesiaCaseSpec
> = {
  malignant_hyperthermia_dantrolene: {
    id: 'malignant_hyperthermia_dantrolene',
    code: 'ANES-01',
    index: 0,
    category: 'or_pharmacologic_crisis',
    primarySystem: 'muscular',
    targetAnatomyId: 'sarcomere',
    targetScale: 'micro',
    titleFa:
      'هیپرترمی بدخیم حین بیهوشی (MH)، طوفان متابولیک و نجات با دانترولن (ETCO₂ 78 · Temp 40.4°C)',
    titleEn:
      'Malignant Hyperthermia (MH), Hypercapnic Storm & Dantrolene Rescue (ETCO₂ 78, Temp 40.4°C)',
    subtitleFa:
      'قطع فوری هوشبر استنشاقی + دانترولن وریدی (مهار RYR1) + تهویه دقیقه‌ای بالا و خنک‌سازی کنترل‌شده',
    subtitleEn:
      'Immediate Volatile Washout + IV Dantrolene (RYR1 Blockade) + High Minute Ventilation & Cooling',
    patientProfileFa:
      'بیمار ۲۹ ساله · جراحی ارتوپدی زیر سووفلوران + سوکسینیل‌کولین · اسپاسم ماستر · ETCO₂ 78 · دما 40.4°C · K⁺ 6.3',
    patientProfileEn:
      '29yo · Orthopedic Surgery on Sevoflurane + Succinylcholine · Masseter Spasm · ETCO₂ 78 · Temp 40.4°C',
    clinicalSummaryFa:
      'بیمار ۲۹ ساله ۲۵ دقیقه پس از القای بیهوشی با سوکسینیل‌کولین و نگهداری با سووفلوران، دچار سفتی شدید فک (اسپاسم ماستر) و انقباض عمومی عضلات شده است. کاپنوگراف جهش سریع ETCO₂ به ۷۸ mmHg، تاکی‌کاردی ۱۳۹ bpm، اسیدوز مخلوط (pH 7.12)، پتاسیم ۶٫۳ mEq/L و صعود سریع دمای مرکزی به ۴۰٫۴°C را نشان می‌دهد.',
    clinicalSummaryEn:
      'Twenty-five minutes after induction with succinylcholine and maintenance on sevoflurane, a 29-year-old orthopedic patient develops masseter rigidity and generalized muscle contracture. Capnography shows surging ETCO₂ at 78 mmHg, HR 139 bpm, mixed acidosis (pH 7.12), K⁺ 6.3 mEq/L, and core temperature climbing rapidly to 40.4°C.',
    telemetryValues: [
      {
        id: 'temp',
        labelFa: 'دمای مرکزی مری (Temp)',
        labelEn: 'Core Esophageal Temp',
        value: '40.4',
        unit: '°C',
        reference: '36.4–37.6',
        status: 'critical',
      },
      {
        id: 'etco2',
        labelFa: 'دی‌اکسیدکربن انتهای بازدم (ETCO₂)',
        labelEn: 'End-Tidal CO₂ (ETCO₂)',
        value: '78',
        unit: 'mmHg',
        reference: '32–42',
        status: 'critical',
      },
      {
        id: 'k',
        labelFa: 'پتاسیم سرم (K⁺)',
        labelEn: 'Serum Potassium (K⁺)',
        value: '6.3',
        unit: 'mEq/L',
        reference: '3.5–5.0',
        status: 'critical',
      },
      {
        id: 'ph',
        labelFa: 'pH شریانی',
        labelEn: 'Arterial pH',
        value: '7.12',
        unit: 'pH',
        reference: '7.35–7.45',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'منشأ سلولی صعود انفجاری ETCO₂ (نخستین علامت حساس) و دمای ۴۰٫۴°C در هیپرترمی بدخیم چیست و کدام مکانیسم آن را متوقف می‌کند؟',
    interpretationPromptEn:
      'What cellular mechanism drives the explosive ETCO₂ surge (earliest sensitive sign) and 40.4°C hyperthermia in MH, and how does dantrolene halt it?',
    interpretationOptions: [
      {
        id: 'ryr1_sarcoplasmic_ca_release_dantrolene_block',
        isCorrect: true,
        labelFa:
          'جهش گیرنده ریانودین (RYR1) در شبکه سارکوپلاسمی باعث خروج مهارنشده Ca²⁺ به سیتوزول سارکومر، انقباض مداوم اکتین-میوزین، مصرف شدید ATP و تولید عظیم CO₂/گرما می‌شود؛ دانترولن کانال RYR1 را مستقیم می‌بندد',
        labelEn:
          'RYR1 receptor mutation triggers uncontrolled sarcoplasmic reticulum Ca²⁺ efflux into the sarcomere, driving sustained actin-myosin cross-bridging, ATP depletion, and massive CO₂/heat generation; dantrolene directly inhibits RYR1',
        rationaleFa:
          'دقیق است! در هیپرترمی بدخیم، صعود ناگهانی ETCO₂ پیش از تب بالا رخ می‌دهد و تنها داروی قطعی بستن کانال RYR1، دانترولن وریدی است.',
        rationaleEn:
          'Exact! Surging ETCO₂ is the earliest sensitive OR indicator before fever peaks, and IV dantrolene is the sole specific RYR1 antagonist.',
      },
      {
        id: 'central_hypothalamic_fever_treated_with_acetaminophen',
        isCorrect: false,
        labelFa:
          'تنظیم مجدد ترموستات هیپوتالاموس توسط پروستاگلاندین E₂ که با استامینوفن وریدی برطرف می‌شود',
        labelEn:
          'Hypothalamic prostaglandin E₂ set-point elevation that resolves with IV acetaminophen',
        rationaleFa:
          'گرمای MH محیطی و ناشی از هیدرولیز مداوم ATP در سارکومر عضله اسکلتی است نه تغییر ترموستات هیپوتالاموس؛ تب‌برهایی مثل استامینوفن کاملاً بی‌اثرند!',
        rationaleEn:
          'MH hyperthermia is peripheral sarcomeric ATP-hydrolysis thermogenesis, not hypothalamic fever—antipyretics like acetaminophen are completely ineffective!',
      },
      {
        id: 'anticholinergic_blockade_treated_with_physostigmine',
        isCorrect: false,
        labelFa:
          'بلوک مرکزی گیرنده‌های موسکارینی که با تزریق فیزوستیگمین برطرف می‌شود',
        labelEn:
          'Central muscarinic receptor blockade reversed by IV physostigmine',
        rationaleFa:
          'سندرم آنتی‌کولینرژیک باعث سفتی سارکومر، رابدومیولیز و جهش ETCO₂ به ۷۸ mmHg نمی‌شود؛ تأخیر در تزریق دانترولن کشنده است.',
        rationaleEn:
          'Anticholinergic toxicity never causes generalized sarcomeric rigidity or an ETCO₂ surge to 78 mmHg—delaying dantrolene is fatal.',
      },
    ],
    strategyPromptFa:
      'نخستین بسته فوری نجات در اتاق عمل (کد MH) شامل کدام اقدامات هم‌زمان است؟',
    strategyPromptEn:
      'Select the immediate life-saving OR Malignant Hyperthermia emergency bundle:',
    strategyOptions: [
      {
        id: 'stop_volatiles_100_o2_dantrolene_cooling_tiva',
        isCorrect: true,
        labelFa:
          'قطع فوری سووفلوران و سوکسینیل‌کولین + هایپرونتیلاسیون با اکسیژن ۱۰۰٪ جریان‌بالا (≥۱۰ L/min) و فیلتر زغالی/تغییر به TIVA + بولوس فوری دانترولن ۲٫۵ mg/kg + خنک‌سازی فعال تا ۳۸°C',
        labelEn:
          'Immediately abort sevoflurane/succinylcholine + hyperventilate with 100% O₂ ≥10 L/min (charcoal filters/clean circuit, switch to TIVA) + immediate IV Dantrolene 2.5 mg/kg bolus + active cooling to 38°C',
        rationaleFa:
          'انتخاب طلایی MHAUS! قطع محرک، شستشوی سریع مدار با O₂ جریان‌بالا، دانترولن ۲٫۵ mg/kg (تکرار تا رفع علائم) و خنک‌سازی کنترل‌شده زنجیره متابولیک را می‌شکند.',
        rationaleEn:
          'MHAUS gold standard! Stopping triggers, high-flow 100% O₂ washout, IV dantrolene 2.5 mg/kg, and active cooling break the hypermetabolic cascade.',
      },
      {
        id: 'continue_sevoflurane_and_give_iv_verapamil',
        isCorrect: false,
        labelFa:
          'کاهش سووفلوران به نصف و تجویز وراپامیل وریدی برای کنترل تاکی‌کاردی همراه با دانترولن',
        labelEn:
          'Halve sevoflurane concentration and administer IV verapamil for tachycardia alongside dantrolene',
        rationaleFa:
          'فاجعه دوگانه! ادامه هوشبر استنشاقی آتش MH را شعله‌ور نگه می‌دارد و ترکیب بلوکر کانال کلسیم (وراپامیل/دیلتیازم) با دانترولن باعث هیپرکالمی کشنده و ایست قلبی می‌شود!',
        rationaleEn:
          'Double catastrophe! Continuing volatiles fuels MH, and combining CCBs (verapamil/diltiazem) with dantrolene precipitates fatal hyperkalemic cardiac arrest!',
      },
      {
        id: 'switch_to_desflurane_and_give_atropine',
        isCorrect: false,
        labelFa:
          'تعویض سووفلوران با دسفلوران و تزریق آتروپین بدون دانترولن',
        labelEn:
          'Switch sevoflurane to desflurane and administer IV atropine without dantrolene',
        rationaleFa:
          'همه هوشبرهای استنشاقی هالوژنه (سووفلوران، دسفلوران، ایزوفلوران) محرک MH هستند و آتروپین تعریق را مهار و دما را بدتر می‌کند.',
        rationaleEn:
          'All halogenated volatile anesthetics (including desflurane) trigger MH, and atropine worsens hyperthermia.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان دوز تجمعی دانترولن وریدی (بستن RYR1 بدون ضعف تنفسی مفرط) و تهویه دقیقه‌ای/خنک‌سازی (دفع CO₂ بدون هیپوکاپنی و هیپوترمی)',
      modeLabelEn:
        'Dual Titration: Cumulative IV Dantrolene (RYR1 Blockade) & Minute Ventilation / Active Cooling (ETCO₂ 32–42 & Temp 36.4–37.6°C)',
      primaryMetricLabelFa: 'دمای مرکزی ۱۲h',
      primaryMetricLabelEn: '12h Core Temperature',
      primaryMetricShort: 'Temp',
      primaryMetricUnit: '°C',
      primaryMetricDecimals: 1,
      primaryAxisMin: 34.0,
      primaryAxisMax: 42.0,
      primaryAxisMid: 38.0,
      baselinePrimaryMetric: 40.4,
      secondaryMetricLabelFa: 'ETCO₂ انتهای بازدم ۱۲h',
      secondaryMetricLabelEn: '12h End-Tidal CO₂',
      secondaryMetricShort: 'ETCO₂',
      secondaryMetricUnit: 'mmHg',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 20,
      secondaryAxisMax: 90,
      secondaryAxisMid: 55,
      baselineSecondaryMetric: 78,
      clinicalIndexLabelFa: 'توازن سارکومر RYR1',
      clinicalIndexLabelEn: 'RYR1 Sarcomere Guard',
      primaryControl: {
        labelFa: 'دوز تجمعی دانترولن وریدی',
        labelEn: 'Cumulative IV Dantrolene',
        unit: 'mg/kg',
        min: 0,
        max: 12,
        step: 0.5,
        initial: 0,
        targetMin: 2.5,
        targetMax: 6.0,
        optimal: 4.0,
        decimals: 1,
      },
      secondaryControl: {
        labelFa: 'تهویه دقیقه‌ای و خنک‌سازی (MV)',
        labelEn: 'Minute Ventilation & Cooling',
        unit: 'L/min',
        min: 6,
        max: 22,
        step: 1,
        initial: 6,
        targetMin: 12,
        targetMax: 16,
        optimal: 14,
        decimals: 0,
      },
      targetPrimaryMin: 36.4,
      targetPrimaryMax: 37.6,
      targetSecondaryMin: 32,
      targetSecondaryMax: 42,
      targetGoalFa:
        'تثبیت دمای مرکزی در ۳۶٫۴–۳۷٫۶°C و ETCO₂ در ۳۲–۴۲ mmHg با دانترولن ۲٫۵–۶٫۰ mg/kg و تهویه دقیقه‌ای ۱۲–۱۶ L/min (بدون هیپوترمی یا سمیت دوز بالا)',
      targetGoalEn:
        'Stabilize core temperature at 36.4–37.6°C and ETCO₂ at 32–42 mmHg with IV dantrolene 2.5–6.0 mg/kg and minute ventilation 12–16 L/min',
      lowPrimaryNoteFa:
        'هیپوترمی بیش‌ازحد (Temp < 36.4°C)! خنک‌سازی تهاجمی پس از مهار RYR1 باعث لرز، کواگولوپاتی و آریتمی می‌شود؛ در ۳۸°C خنک‌سازی فعال را متوقف/کاهش دهید.',
      lowPrimaryNoteEn:
        'Over-cooling hypothermia (Temp < 36.4°C)! Active cooling must stop near 38°C once dantrolene halts thermogenesis to avoid coagulopathy.',
      targetNoteFa:
        'بحران MH مهار شد! کانال‌های RYR1 سارکومر بسته شده‌اند، تولید CO₂ و گرما متوقف شده و بیمار در پنجره ایمن نورموترمی و نورموکاپنی است.',
      targetNoteEn:
        'MH crisis controlled! Sarcomeric RYR1 Ca²⁺ leak is sealed, CO₂/heat generation halted, and normothermia/normocapnia achieved.',
      highPrimaryNoteFa:
        'هیپرترمی و کاتابولیسم فعال (Temp > 37.6°C)! دوز دانترولن را به حداقل ۲٫۵ mg/kg برسانید و تهویه/خنک‌سازی را به ۱۲–۱۶ L/min تنظیم کنید.',
      highPrimaryNoteEn:
        'Active hyperthermia (Temp > 37.6°C)! Titrate IV dantrolene to ≥2.5 mg/kg and ventilation/cooling to 12–16 L/min.',
      lowSecondaryNoteFa:
        'هیپوکاپنی بیش‌ازحد (ETCO₂ < 32 mmHg)! تهویه دقیقه‌ای بسیار بالا (> 16 L/min) پس از اثر دانترولن باعث انقباض عروق مغزی و افت برون‌ده قلبی می‌شود.',
      lowSecondaryNoteEn:
        'Excessive hypocapnia (ETCO₂ < 32 mmHg)! High minute ventilation (>16 L/min) after dantrolene reduces cerebral perfusion and venous return.',
      highSecondaryNoteFa:
        'اسیدوز هیپرکاپنیک مداوم (ETCO₂ > 42 mmHg)! تولید CO₂ سارکومر بالاست؛ دانترولن (≥۲٫۵) و تهویه دقیقه‌ای (۱۲–۱۶) را تنظیم کنید.',
      highSecondaryNoteEn:
        'Persistent hypercapnic acidosis (ETCO₂ > 42 mmHg)! Boost dantrolene (≥2.5 mg/kg) and minute ventilation (12–16 L/min).',
      extraHazardNoteFa:
        'قید ایمنی MHAUS فعال شد! دوز دانترولن بالای ۷٫۵ mg/kg ریسک ضعف شدید عضلات تنفسی دارد و تهویه خارج از ۱۱–۱۷ L/min تعادل اسید-باز/دما را برهم می‌زند.',
      extraHazardNoteEn:
        'MHAUS guardrail active! Dantrolene > 7.5 mg/kg risks respiratory weakness, and ventilation outside 11–17 L/min destabilizes CO₂/temperature.',
    },
    reassessmentPromptFa:
      'با وجود دانترولن، پتاسیم بیمار ۶٫۸ mEq/L با موج T نوک‌تیز شده است. کدام ترکیب دارویی در کنار دانترولن مطلقاً ممنوع است و درمان صحیح هیپرکالمی چیست؟',
    reassessmentPromptEn:
      'Despite dantrolene, serum K⁺ rises to 6.8 mEq/L with peaked T waves. Which drug class is strictly contraindicated with dantrolene, and what is the correct hyperkalemia plan?',
    reassessmentOptions: [
      {
        id: 'avoid_ccbs_give_calcium_chloride_insulin_dextrose',
        isCorrect: true,
        labelFa:
          'کلرید کلسیم وریدی + انسولین/دکستروز + تکرار دانترولن؛ و منع مطلق بلوکرهای کانال کلسیم (وراپامیل/دیلتیازم) به دلیل تشدید هیپرکالمی کشنده و شوک قلبی با دانترولن',
        labelEn:
          'Give IV calcium chloride + insulin/dextrose + repeat dantrolene; STRICTLY AVOID calcium-channel blockers (verapamil/diltiazem), which cause lethal hyperkalemic arrest with dantrolene',
        rationaleFa:
          'دقیق است! تداخل دانترولن و وراپامیل/دیلتیازم باعث هیپرکالمی شدید و دپرسیون میوکارد می‌شود؛ همچنین بیماران MH باید ۲۴–۴۸ ساعت در ICU بمانند چون ۲۵٪ احتمال عود (Recrudescence) دارند.',
        rationaleEn:
          'Exact! Dantrolene + CCBs causes fatal hyperkalemia and myocardial depression; also monitor in ICU 24–48h since ~25% of MH cases recrudesce.',
      },
      {
        id: 'give_iv_diltiazem_and_succinylcholine_drip',
        isCorrect: false,
        labelFa:
          'تزریق وریدی دیلتیازم و ادامه انفوزیون سوکسینیل‌کولین برای کاهش پتاسیم',
        labelEn:
          'Administer IV diltiazem and a succinylcholine infusion to lower serum potassium',
        rationaleFa:
          'هم دیلتیازم با دانترولن تداخل مرگبار دارد و هم سوکسینیل‌کولین با دپلاریزاسیون پتاسیم را باز هم بالا می‌برد!',
        rationaleEn:
          'Both diltiazem (fatal dantrolene interaction) and succinylcholine (potassium efflux) will kill the patient!',
      },
      {
        id: 'extubate_immediately_and_transfer_to_general_ward',
        isCorrect: false,
        labelFa:
          'اکستوباسیون فوری در اتاق عمل و انتقال به بخش عادی جراحی بدون پایش ICU',
        labelEn:
          'Extubate immediately in the OR and transfer to a routine surgical floor without ICU monitoring',
        rationaleFa:
          'حدود ۲۵٪ موارد MH طی ۲۴ تا ۴۸ ساعت اول دچار عود (Recrudescence) می‌شوند و باید در ICU تحت نظر و ادامه دانترولن بمانند.',
        rationaleEn:
          'Roughly 25% of MH episodes recrudesce within 24–48 hours, requiring mandatory ICU observation and maintenance dantrolene.',
      },
    ],
    pearlFa:
      'قانون طلایی هیپرترمی بدخیم: اولین نشانه حساس جهش ETCO₂ است ← قطع فوری هوشبر استنشاقی + اکسیژن ۱۰۰٪ جریان‌بالا + دانترولن ۲٫۵ mg/kg (مهار RYR1) + ممنوعیت مطلق CCB (وراپامیل) + پایش ۲۴–۴۸ ساعته ICU برای مهار عود.',
    pearlEn:
      'MH golden rule: sudden ETCO₂ rise is the earliest red flag → stop volatiles + 100% O₂ high-flow + IV dantrolene 2.5 mg/kg (RYR1 block) + NEVER combine with CCBs + 24–48h ICU watch for recrudescence.',
  },

  local_anesthetic_toxicity_last: {
    id: 'local_anesthetic_toxicity_last',
    code: 'ANES-02',
    index: 1,
    category: 'or_pharmacologic_crisis',
    primarySystem: 'circulatory',
    targetAnatomyId: 'heart',
    targetScale: 'meso',
    titleFa:
      'مسمومیت سیستمیک بی‌حس‌کننده موضعی (LAST)، تشنج و امولسیون لیپید ۲۰٪ (MAP 52 · QRS 146)',
    titleEn:
      'Local Anesthetic Systemic Toxicity (LAST), Seizures & 20% Lipid Emulsion (MAP 52, QRS 146)',
    subtitleFa:
      'نجات فوری با اینترالیپید ۲۰٪ (Lipid Sink) + کاهش بولوس اپی‌نفرین به ≤۱ mcg/kg (پرهیز از دوز ACLS)',
    subtitleEn:
      '20% Intravenous Lipid Emulsion ("Lipid Sink") + Micro-Ephedrine/Epinephrine ≤1 mcg/kg (Avoid 1 mg ACLS)',
    patientProfileFa:
      'بیمار ۴۶ ساله · بلوک شبکه‌بازویی با بوپیواکائین · صدای زنگ گوش ← تشنج تونیک-کلونیک · MAP 52 · QRS 146 ms',
    patientProfileEn:
      '46yo · Brachial Plexus Block with Bupivacaine · Tinnitus → Tonic-Clonic Seizure · MAP 52 · QRS 146 ms',
    clinicalSummaryFa:
      'بیمار ۴۶ ساله حین انجام بلوک عصبی سوپراکلاویکولار با بوپیواکائین ۰٫۵٪ ناگهان از طعم فلزی و وزوز گوش شکایت کرده، دچار تشنج تونیک-کلونیک شده و سپس افت شدید فشار خون (MAP 52 mmHg)، برادی‌کاردی و پهن شدن کمپلکس QRS به ۱۴۶ میلی‌ثانیه رخ داده است.',
    clinicalSummaryEn:
      'During a supraclavicular brachial plexus block with 0.5% bupivacaine, a 46-year-old abruptly reports metallic taste and tinnitus, progresses to a generalized seizure, and develops cardiovascular collapse with MAP 52 mmHg, bradycardia, and QRS widening to 146 ms.',
    telemetryValues: [
      {
        id: 'map',
        labelFa: 'فشار شریانی متوسط (MAP)',
        labelEn: 'Mean Arterial Pressure',
        value: '52',
        unit: 'mmHg',
        reference: '68–86',
        status: 'critical',
      },
      {
        id: 'qrs',
        labelFa: 'پهنای کمپلکس QRS',
        labelEn: 'QRS Duration',
        value: '146',
        unit: 'ms',
        reference: '82–108',
        status: 'critical',
      },
      {
        id: 'hr',
        labelFa: 'ضربان قلب (HR)',
        labelEn: 'Heart Rate',
        value: '46',
        unit: 'bpm',
        reference: '60–100',
        status: 'critical',
      },
      {
        id: 'ph',
        labelFa: 'pH شریانی',
        labelEn: 'Arterial pH',
        value: '7.18',
        unit: 'pH',
        reference: '7.35–7.45',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا بوپیواکائین داخل‌عروقی نسبت به لیدوکائین سمیت قلبی بسیار شدیدتر و مقاوم‌تری ایجاد می‌کند و امولسیون لیپید ۲۰٪ چگونه قلب را نجات می‌دهد؟',
    interpretationPromptEn:
      'Why does intravascular bupivacaine produce severe refractory cardiotoxicity compared to lidocaine, and how does 20% Lipid Emulsion rescue the myocardium?',
    interpretationOptions: [
      {
        id: 'bupivacaine_slow_na_dissociation_lipid_sink_bioenergetics',
        isCorrect: true,
        labelFa:
          'بوپیواکائین بسیار لیپوفیل بوده و به کانال Na⁺ قلب اتصال «ورود سریع، خروج بسیار کُند» دارد و زنجیره تنفسی میتوکندری را مهار می‌کند؛ امولسیون لیپید ۲۰٪ یک «تله لیپیدی (Lipid Sink)» برای بیرون کشیدن دارو و تأمین سوخت اسید چرب میوکارد می‌سازد',
        labelEn:
          'Highly lipophilic bupivacaine exhibits "fast-in, slow-out" cardiac Na⁺-channel block plus mitochondrial inhibition; 20% lipid emulsion creates an intravascular "lipid sink" that shuttles bupivacaine off myocardium and restores fatty-acid ATP bioenergetics',
        rationaleFa:
          'دقیق است! لیپید ۲۰٪ (ILE) با اثر دوگانه Lipid Sink و بازیابی انرژی میوکارد پمپاژ قلب و پهنای QRS را برمی‌گرداند.',
        rationaleEn:
          'Exact! 20% ILE rescues cardiac conduction via both intravascular lipid scavenging and direct cardiotonic fatty-acid substrate delivery.',
      },
      {
        id: 'histamine_mediated_vasodilation_treated_by_high_dose_epinephrine',
        isCorrect: false,
        labelFa:
          'آزادسازی هیستامین از ماست‌سل‌ها که با دوز استاندارد ACLS اپی‌نفرین (۱ mg مکرر) و وازوپرسین درمان می‌شود',
        labelEn:
          'Mast-cell histamine release best treated with standard 1 mg ACLS epinephrine boluses and vasopressin',
        rationaleFa:
          'اپی‌نفرین دوز بالای استاندارد ACLS (۱ mg) و وازوپرسین در LAST با تحریک بیش‌ازحد β/α باعث تاکی‌آریتمی بطنی و خنثی کردن اثر نجات‌بخش لیپید می‌شوند!',
        rationaleEn:
          'Standard 1 mg ACLS epinephrine and vasopressin worsen arrhythmias and impair 20% lipid rescue in LAST!',
      },
      {
        id: 'methemoglobin_oxidation_requiring_methylene_blue',
        isCorrect: false,
        labelFa:
          'اکسیداسیون هموگلوبین به مت‌هموگلوبین توسط بوپیواکائین که نیازمند متیلن بلو است',
        labelEn:
          'Oxidation of hemoglobin to methemoglobin by bupivacaine requiring methylene blue',
        rationaleFa:
          'پریلوکائین و بنزوکائین باعث مت‌هموگلوبینمی می‌شوند، اما کلاپس عصبی-قلبی با تشنج و QRS 146 ms پس از بلوک بوپیواکائین کلاسیک LAST است.',
        rationaleEn:
          'Prilocaine/benzocaine cause methemoglobinemia, whereas acute seizures + wide-QRS collapse during bupivacaine block is classic LAST.',
      },
    ],
    strategyPromptFa:
      'در پروتکل نجات LAST انجمن ASRA، کدام ترکیب دارویی و احیا ایمن و استاندارد طلایی است؟',
    strategyPromptEn:
      'Select the gold-standard ASRA LAST resuscitation and medication protocol:',
    strategyOptions: [
      {
        id: 'ile_20_bolus_infusion_benzo_seizure_micro_epi',
        isCorrect: true,
        labelFa:
          'قطع فوری تزریق + مدیریت راه هوایی/جلوگیری از هیپوکسی و اسیدوز + بولوس لیپید ۲۰٪ (۱٫۵ mL/kg) و انفوزیون ۰٫۲۵ mL/kg/min + بنزودیازپین برای تشنج + کاهش دوز اپی‌نفرین به ≤۱ mcg/kg (پرهیز از پروپوفول و لیدوکائین)',
        labelEn:
          'Stop injection + secure airway (prevent hypoxia/acidosis) + 20% Lipid Emulsion 1.5 mL/kg bolus then 0.25 mL/kg/min infusion + benzodiazepine for seizures + micro-dose epinephrine ≤1 mcg/kg (NO propofol/lidocaine/vasopressin)',
        rationaleFa:
          'انتخاب طلایی ASRA! مهار هیپوکسی/اسیدوز اتصال بوپیواکائین را کم می‌کند، بنزودیازپین تشنج را بی‌خطر قطع می‌کند و اپی‌نفرین میکرو (≤۱ mcg/kg) بدون ایجاد VF فشار خون را بالا می‌آورد.',
        rationaleEn:
          'ASRA gold standard! Preventing acidosis lowers ionized bupivacaine trapping, benzodiazepines safely stop seizures, and micro-epinephrine avoids catecholamine arrhythmias.',
      },
      {
        id: 'propofol_for_seizures_plus_lidocaine_for_qrs_widening',
        isCorrect: false,
        labelFa:
          'استفاده از پروپوفول دوز بالا به جای اینترالیپید برای قطع تشنج + تزریق لیدوکائین برای آریتمی',
        labelEn:
          'Substitute high-dose propofol as the lipid source to stop seizures + IV lidocaine for ventricular ectopy',
        rationaleFa:
          'پروپوفول فقط ۱۰٪ چربی دارد (خیلی کمتر از دوز لیپید ۲۰٪) و سرکوبگر شدید قلب است و لیدوکائین سمیت کانال Na⁺ را دوچندان می‌کند!',
        rationaleEn:
          'Propofol is only 10% lipid and profoundly cardiodepressant, while lidocaine compounds Na⁺-channel toxicity!',
      },
      {
        id: 'repeated_1mg_epinephrine_and_amiodarone_only',
        isCorrect: false,
        labelFa:
          'تزریق مکرر اپی‌نفرین ۱ mg هر ۳ دقیقه همراه با وازوپرسین و پروپرانولول بدون امولسیون لیپید',
        labelEn:
          'Administer repeated 1 mg ACLS epinephrine boluses with vasopressin and propranolol without lipid emulsion',
        rationaleFa:
          'دوز کامل اپی‌نفرین، وازوپرسین و بتابلوکرها در LAST هر سه منع مصرف دارند و پیش‌آگهی احیا را تخریب می‌کنند.',
        rationaleEn:
          'High-dose epinephrine, vasopressin, and β-blockers are all contraindicated in LAST and precipitate refractory arrest.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان انفوزیون امولسیون لیپید ۲۰٪ (جذب بوپیواکائین و تنگی QRS 82–108 ms) و دوز میکرو اپی‌نفرین (MAP 68–86 بدون آریتمی کاتکولامینی)',
      modeLabelEn:
        'Dual Titration: 20% Lipid Emulsion Infusion (QRS Narrowing 82–108 ms) & Micro-Titrated Epinephrine (MAP 68–86 Without Catecholamine VF)',
      primaryMetricLabelFa: 'فشار شریانی متوسط ۱۲h',
      primaryMetricLabelEn: '12h Mean Arterial Pressure',
      primaryMetricShort: 'MAP',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 40,
      primaryAxisMax: 110,
      primaryAxisMid: 75,
      baselinePrimaryMetric: 52,
      secondaryMetricLabelFa: 'پهنای کمپلکس QRS ۱۲h',
      secondaryMetricLabelEn: '12h QRS Duration',
      secondaryMetricShort: 'QRS',
      secondaryMetricUnit: 'ms',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 70,
      secondaryAxisMax: 180,
      secondaryAxisMid: 125,
      baselineSecondaryMetric: 146,
      clinicalIndexLabelFa: 'پایداری هدایت قلبی',
      clinicalIndexLabelEn: 'Cardiac Lipid Rescue',
      primaryControl: {
        labelFa: 'نرخ انفوزیون لیپید ۲۰٪ (ILE)',
        labelEn: '20% Lipid Emulsion Infusion',
        unit: 'mL/kg/m',
        min: 0,
        max: 0.6,
        step: 0.05,
        initial: 0,
        targetMin: 0.2,
        targetMax: 0.35,
        optimal: 0.25,
        decimals: 2,
      },
      secondaryControl: {
        labelFa: 'سقف بولوس اپی‌نفرین (قانون ASRA ≤ 1)',
        labelEn: 'Epinephrine Bolus Cap (ASRA ≤ 1)',
        unit: 'mcg/kg',
        min: 0,
        max: 10,
        step: 0.5,
        initial: 0,
        targetMin: 0.5,
        targetMax: 1.5,
        optimal: 1.0,
        decimals: 1,
      },
      targetPrimaryMin: 68,
      targetPrimaryMax: 86,
      targetSecondaryMin: 82,
      targetSecondaryMax: 108,
      targetGoalFa:
        'رساندن MAP به ۶۸–۸۶ mmHg و باریک کردن QRS به ۸۲–۱۰۸ ms با لیپید ۲۰٪ (۰٫۲۰–۰٫۳۵ mL/kg/min) و اپی‌نفرین میکرو (۰٫۵–۱٫۵ mcg/kg)',
      targetGoalEn:
        'Restore MAP to 68–86 mmHg and narrow QRS to 82–108 ms via 20% ILE (0.20–0.35 mL/kg/min) and micro-dose epinephrine (0.5–1.5 mcg/kg)',
      lowPrimaryNoteFa:
        'شوک قلبی LAST پایدار است (MAP < 68)! یا لیپید ۲۰٪ زیر ۰٫۲۰ است یا دوز سمی اپی‌نفرین (> 2.0 mcg/kg) باعث آریتمی و افت برون‌ده قلبی شده است.',
      lowPrimaryNoteEn:
        'LAST cardiogenic shock persists (MAP < 68 mmHg)! Either 20% ILE is < 0.20 or high-dose epinephrine (> 2.0 mcg/kg) triggered ventricular arrhythmias.',
      targetNoteFa:
        'نجات موفق LAST! لیپید ۲۰٪ بوپیواکائین را از کانال‌های Na⁺ میوکارد پاک کرده، QRS باریک شده و فشار خون بدون آریتمی کاتکولامینی پایدار است.',
      targetNoteEn:
        'Successful LAST rescue! 20% ILE scavenged myocardial bupivacaine, QRS narrowed cleanly, and MAP stabilized without catecholamine toxicity.',
      highPrimaryNoteFa:
        'پرفشاری خون واکنشی (MAP > 86)! دوز لیپید و اپی‌نفرین را در پنجره ASRA نگه دارید.',
      highPrimaryNoteEn:
        'Excess pressor surge (MAP > 86 mmHg)! Keep ILE and epinephrine inside the ASRA target window.',
      lowSecondaryNoteFa:
        'پهنای QRS طبیعی سریع حاصل شد، اما از سقف لیپید و اپی‌نفرین فراتر نروید.',
      lowSecondaryNoteEn:
        'QRS narrowed rapidly; avoid exceeding cumulative lipid or epinephrine ceilings.',
      highSecondaryNoteFa:
        'بلوک کانال Na⁺ قلبی و پهنی QRS ادامه دارد (QRS > 108 ms)! لیپید ۲۰٪ را روی ۰٫۲۰–۰٫۳۵ تنظیم و از اپی‌نفرین > ۲ mcg/kg جداً پرهیز کنید.',
      highSecondaryNoteEn:
        'Persistent myocardial Na⁺-channel block (QRS > 108 ms)! Set 20% ILE to 0.20–0.35 and avoid epinephrine > 2.0 mcg/kg.',
      extraHazardNoteFa:
        'هشدار ایمنی ASRA! اپی‌نفرین بالای ۲٫۰ mcg/kg آریتمی بطنی و لیپید بالای ۰٫۴۰ خطر اضافه بار چربی/پانکراتیت ایجاد می‌کند.',
      extraHazardNoteEn:
        'ASRA guardrail! Epinephrine > 2.0 mcg/kg provokes malignant arrhythmias and 20% ILE > 0.40 risks lipid-overload syndrome.',
    },
    reassessmentPromptFa:
      'پس از برگشت نبض و پایدار شدن QRS، بیمار دوباره دچار دو موج اکتوپی بطنی کوتاه می‌شود. چرا در LAST نباید لیدوکائین یا پروپوفول تزریق شود و حداکثر دوز تجمعی لیپید ۲۰٪ چقدر است؟',
    reassessmentPromptEn:
      'After ROSC and QRS narrowing, brief ventricular ectopy recurs. Why must lidocaine and propofol still be avoided, and what is the cumulative 20% ILE ceiling?',
    reassessmentOptions: [
      {
        id: 'avoid_lidocaine_propofol_respect_12ml_kg_lipid_cap',
        isCorrect: true,
        labelFa:
          'لیدوکائین سمیت کانال Na⁺ را تشدید و پروپوفول میوکارد را سرکوب می‌کند؛ سقف تجمعی لیپید ۲۰٪ حدود ۱۲ mL/kg در ۳۰ دقیقه اول است و بیمار باید ۴–۶ ساعت (پس از کلاپس قلبی) تحت پایش بماند',
        labelEn:
          'Lidocaine adds Na⁺-channel block and propofol depresses contractility; cap cumulative 20% ILE at ~12 mL/kg over the first 30 min and observe ≥4–6 hours after cardiovascular events',
        rationaleFa:
          'دقیق است! رعایت سقف ~۱۲ mL/kg مانع سندرم اضافه‌بار چربی می‌شود و پایش ۴–۶ ساعته عود تاخیری بوپیواکائین بافتی را شکار می‌کند.',
        rationaleEn:
          'Exact! Respecting the ~12 mL/kg ILE ceiling prevents fat-overload syndrome while 4–6h monitoring catches late depot-bupivacaine redistribution.',
      },
      {
        id: 'start_lidocaine_infusion_and_discharge_in_30min',
        isCorrect: false,
        labelFa:
          'شروع انفوزیون لیدوکائین ۱٫۵ mg/kg و ترخیص بیمار پس از ۳۰ دقیقه',
        labelEn:
          'Start an IV lidocaine infusion and discharge the patient 30 minutes later',
        rationaleFa:
          'لیدوکائین یک بی‌حس‌کننده موضعی دیگر است و در LAST مطلقاً ممنوع است؛ ترخیص زودهنگام نیز خطر ایست قلبی تاخیری دارد.',
        rationaleEn:
          'Lidocaine is itself a local anesthetic (strictly contraindicated in LAST), and premature discharge misses delayed toxicity.',
      },
      {
        id: 'infuse_propranolol_and_verapamil_for_ectopy',
        isCorrect: false,
        labelFa:
          'تجویز هم‌زمان پروپرانولول و وراپامیل برای مهار اکتوپی بطنی',
        labelEn:
          'Administer IV propranolol and verapamil together to suppress ventricular ectopy',
        rationaleFa:
          'بتابلوکرها و CCBها انقباض‌پذیری میوکارد مسموم به بوپیواکائین را کاملاً فلج می‌کنند!',
        rationaleEn:
          'Beta-blockers and calcium-channel blockers abolish myocardial contractility in bupivacaine toxicity!',
      },
    ],
    pearlFa:
      'قانون طلایی LAST (ASRA): صدای زنگ گوش/طعم فلزی ← تشنج ← کلاپس QRS پهن: قطع تزریق + محافظت راه هوایی + لیپید ۲۰٪ (بولوس ۱٫۵ و انفوزیون ۰٫۲۵، سقف ۱۲ mL/kg) + بنزودیازپین + اپی‌نفرین میکرو (≤۱ mcg/kg) + ممنوعیت لیدوکائین/پروپوفول/وازوپرسین.',
    pearlEn:
      'ASRA LAST golden rule: tinnitus/metallic taste → seizure → wide-QRS shock: stop injection + airway + 20% ILE (1.5 mL/kg bolus + 0.25/min, ~12 mL/kg max) + benzodiazepine + micro-epinephrine ≤1 mcg/kg + NO lidocaine/propofol/vasopressin.',
  },

  laryngospasm_negative_pressure_edema: {
    id: 'laryngospasm_negative_pressure_edema',
    code: 'ANES-03',
    index: 2,
    category: 'airway_hemodynamic_crisis',
    primarySystem: 'respiratory',
    targetAnatomyId: 'trachea',
    targetScale: 'macro',
    titleFa:
      'لارنگواسپاسم پس از اکستوباسیون و ادم ریوی فشار منفی (NPPE) (Patency 22% · SpO₂ 76%)',
    titleEn:
      'Post-Extubation Laryngospasm & Negative-Pressure Pulmonary Edema (Patency 22%, SpO₂ 76%)',
    subtitleFa:
      'مانور لارسون + CPAP 100% + دوز کوچک پروپوفول/سوکسینیل‌کولین بدون اتساع معده و آسپیراسیون',
    subtitleEn:
      'Larson Maneuver + CPAP + Micro-Propofol / Low-Dose Succinylcholine Without Gastric Insufflation',
    patientProfileFa:
      'بیمار ۲۴ ساله ورزشکار · پس از اکستوباسیون در پلن سبک بیهوشی · تقلای شدید دمی با گلوت بسته · Patency 22% · SpO₂ 76%',
    patientProfileEn:
      '24yo Athletic Male · Light-Plane Extubation · Forceful Inspiration Against Closed Glottis · Patency 22% · SpO₂ 76%',
    clinicalSummaryFa:
      'بیمار ۲۴ ساله جوان و عضلانی بلافاصله پس از کشیدن لوله تراشه در مرحله دوم بیهوشی دچار بسته شدن کامل طناب‌های صوتی (لارنگواسپاسم) شده است. حرکات پارادوکسال قفسه سینه با فشار منفی شدید داخل صدری بدون ورود هوا دیده می‌شود؛ باز بودن گلوت ۲۲٪، SpO₂ به ۷۶٪ سقوط کرده و ترشحات کف‌آلود صورتی در راه هوایی دیده می‌شود.',
    clinicalSummaryEn:
      'Immediately following extubation in Stage II anesthesia, a muscular 24-year-old develops complete vocal cord closure (laryngospasm) with vigorous paradoxical inspiratory efforts against a sealed glottis. Airway patency is 22%, SpO₂ plunges to 76%, and pink frothy secretions appear.',
    telemetryValues: [
      {
        id: 'patency',
        labelFa: 'باز بودن گلوت (Patency)',
        labelEn: 'Glottic Patency',
        value: '22',
        unit: '%',
        reference: '82–98',
        status: 'critical',
      },
      {
        id: 'spo2',
        labelFa: 'اشباع اکسیژن (SpO₂)',
        labelEn: 'Arterial SpO₂',
        value: '76',
        unit: '%',
        reference: '92–99',
        status: 'critical',
      },
      {
        id: 'etco2',
        labelFa: 'موج کاپنوگراف (ETCO₂)',
        labelEn: 'Capnography Trace',
        value: 'Flat',
        unit: 'trace',
        reference: 'Square',
        status: 'critical',
      },
      {
        id: 'hr',
        labelFa: 'ضربان قلب (HR)',
        labelEn: 'Heart Rate',
        value: '132',
        unit: 'bpm',
        reference: '60–100',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چگونه بیمار جوان با طناب‌های صوتی بسته حین لارنگواسپاسم دچار ادم ریوی حاد با خلط صورتی کف‌آلود (NPPE) می‌شود؟',
    interpretationPromptEn:
      'How does a healthy young adult trying to inhale against a closed glottis acutely develop pink frothy Negative-Pressure Pulmonary Edema (NPPE)?',
    interpretationOptions: [
      {
        id: 'mueller_negative_intrathoracic_pressure_capillary_leak',
        isCorrect: true,
        labelFa:
          'تلاش دمی شدید برابر گلوت بسته (مانور مولر) فشار داخل قفسه سینه را به ۵۰− تا ۱۰۰− cmH₂O می‌رساند، بازگشت وریدی به قلب راست را به‌شدت بالا برده و با افت فشار بینابینی آلوئول، گرادیان هیدروستاتیک مایع را به درون آلوئول‌ها می‌مکد',
        labelEn:
          'Forceful inspiration against a closed glottis (Mueller maneuver) creates −50 to −100 cmH₂O intrathoracic pressure, surging venous return into pulmonary capillaries while dropping interstitial pressure, driving massive transudative/hemorrhagic alveolar flooding',
        rationaleFa:
          'دقیق است! مردان جوان عضلانی به دلیل قدرت بالای دیافراگم بیشترین فشار منفی را تولید می‌کنند و مستعدترین گروه برای NPPE نوع I هستند.',
        rationaleEn:
          'Exact! Muscular young adults generate the steepest negative pleural pressures, making them classic candidates for Type I NPPE.',
      },
      {
        id: 'primary_left_ventricular_infarction_from_extubation',
        isCorrect: false,
        labelFa:
          'انفارکتوس وسیع بطن چپ بلافاصله هنگام کشیدن لوله تراشه با فیبریلاسیون دهلیزی',
        labelEn:
          'Acute massive left ventricular myocardial infarction triggered directly by extubation',
        rationaleFa:
          'در بیمار ۲۴ ساله سالم با کاپنوگراف خط صاف پس از اکستوباسیون، ادم ریوی غیرقلبی و ناشی از فشار منفی انسداد راه هوایی است.',
        rationaleEn:
          'In a healthy 24-year-old with flat capnography post-extubation, pulmonary edema is non-cardiogenic hydrostatic NPPE.',
      },
      {
        id: 'anaphylaxis_to_latex_cuff_only',
        isCorrect: false,
        labelFa:
          'آنافیلاکسی تاخیری به کاف لوله تراشه بدون انسداد طناب صوتی',
        labelEn:
          'Delayed anaphylaxis to endotracheal tube cuff material without vocal cord closure',
        rationaleFa:
          'لارنگواسپاسم رفلکس عصب حنجره‌ای فوقانی در پلن سبک بیهوشی بر اثر ترشحات یا تحریک گلوست، نه آنافیلاکسی کاف.',
        rationaleEn:
          'Post-extubation laryngospasm is a superior laryngeal nerve reflex triggered in Stage II anesthesia, not cuff anaphylaxis.',
      },
    ],
    strategyPromptFa:
      'ترتیب گام‌به‌گام طلایی برای شکستن لارنگواسپاسم مقاوم و درمان NPPE چیست؟',
    strategyPromptEn:
      'Select the gold-standard stepwise protocol to break refractory laryngospasm and manage NPPE:',
    strategyOptions: [
      {
        id: 'jaw_thrust_larson_cpap_micro_propofol_succinylcholine_peep',
        isCorrect: true,
        labelFa:
          'مانور Jaw Thrust و فشار نقطه لارسون (پشت نرمه گوش) + CPAP ملایم با O₂ ۱۰۰٪ + ساکشن ترشحات + دوز کم پروپوفول (۰٫۵–۱ mg/kg) و در صورت مقاومت سوکسینیل‌کولین دوز پایین (۰٫۱–۰٫۵ mg/kg IV) + PEEP برای NPPE',
        labelEn:
          'Jaw thrust + Larson notch pressure + gentle 100% O₂ CPAP + suction + micro-propofol (0.5–1 mg/kg), escalating to low-dose succinylcholine (0.1–0.5 mg/kg IV) if refractory + CPAP/PEEP for NPPE',
        rationaleFa:
          'انتخاب طلایی اتاق عمل! باز کردن مکانیکی با لارسون و CPAP ملایم + شل‌کننده/پروپوفول طناب صوتی را باز می‌کند و PEEP آلوئول‌های غرق در ادم را می‌خشکاند.',
        rationaleEn:
          'OR gold standard! Larson maneuver + gentle CPAP + propofol/low-dose succinylcholine breaks glottic spasm while PEEP recruits NPPE alveoli.',
      },
      {
        id: 'force_40_cmh2o_bag_mask_ventilation_without_relaxant',
        isCorrect: false,
        labelFa:
          'فشار آوردن با آمبوبگ با فشار ۴۰ cmH₂O برابر گلوت بسته بدون دارو تا زور هوا تارهای صوتی را باز کند',
        labelEn:
          'Force high-pressure >40 cmH₂O bag-mask breaths against closed vocal cords without pharmacologic relaxation',
        rationaleFa:
          'دمیدن پرفشار برابر گلوت بسته هوا را با فشار به معده می‌فرستد، معده را متسع کرده و خطر رگورژیتاسیون و آسپیراسیون مرگبار ایجاد می‌کند!',
        rationaleEn:
          'Forcing high pressure against a closed glottis insufflates the stomach and provokes catastrophic regurgitation and aspiration!',
      },
      {
        id: 'immediate_high_dose_furosemide_80mg_without_airway_opening',
        isCorrect: false,
        labelFa:
          'تزریق فوری ۸۰ mg فوروزماید بدون باز کردن طناب‌های صوتی و بدون اکسیژن فشار مثبت',
        labelEn:
          'Administer 80 mg IV furosemide immediately without opening vocal cords or applying PEEP',
        rationaleFa:
          'تا وقتی راه هوایی باز نشود بیمار طی ثانیه‌ها دچار ایست هیپوکسیک می‌شود و NPPE با PEEP درمان می‌شود نه دیورز تهاجمی.',
        rationaleEn:
          'Without opening the glottis, hypoxic arrest ensues within seconds—and NPPE responds to PEEP rather than aggressive diuresis.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان پروتکل بازگشایی گلوت/پروپوفول-سوکسینیل‌کولین (۶۰–۸۵٪ بدون آپنه طولانی) و فشار مثبت CPAP/PEEP (۶–۱۰ cmH₂O برای درمان NPPE)',
      modeLabelEn:
        'Dual Titration: Glottic Opening Protocol (60–85% Without Apnea Collapse) & CPAP/PEEP (6–10 cmH₂O for NPPE Recruitment)',
      primaryMetricLabelFa: 'باز بودن گلوت ۱۲h',
      primaryMetricLabelEn: '12h Glottic Patency',
      primaryMetricShort: 'Patency',
      primaryMetricUnit: '%',
      primaryMetricDecimals: 0,
      primaryAxisMin: 10,
      primaryAxisMax: 100,
      primaryAxisMid: 55,
      baselinePrimaryMetric: 22,
      secondaryMetricLabelFa: 'اشباع اکسیژن SpO₂ ۱۲h',
      secondaryMetricLabelEn: '12h Arterial SpO₂',
      secondaryMetricShort: 'SpO₂',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 65,
      secondaryAxisMax: 100,
      secondaryAxisMid: 83,
      baselineSecondaryMetric: 76,
      clinicalIndexLabelFa: 'بازشدن گلوت و NPPE',
      clinicalIndexLabelEn: 'Airway & NPPE Guard',
      primaryControl: {
        labelFa: 'پروتکل بازگشایی گلوت (لارسون/دارو)',
        labelEn: 'Glottic Opening Protocol (Larson/Rx)',
        unit: '%',
        min: 0,
        max: 100,
        step: 10,
        initial: 0,
        targetMin: 60,
        targetMax: 85,
        optimal: 70,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'فشار مثبت CPAP / PEEP',
        labelEn: 'Applied CPAP / PEEP',
        unit: 'cmH₂O',
        min: 0,
        max: 16,
        step: 1,
        initial: 0,
        targetMin: 6,
        targetMax: 10,
        optimal: 8,
        decimals: 0,
      },
      targetPrimaryMin: 82,
      targetPrimaryMax: 98,
      targetSecondaryMin: 92,
      targetSecondaryMax: 99,
      targetGoalFa:
        'رساندن باز بودن گلوت به ۸۲–۹۸٪ و SpO₂ به ۹۲–۹۹٪ با پروتکل بازگشایی ۶۰–۸۵٪ و CPAP/PEEP برابر ۶–۱۰ cmH₂O (بدون اتساع معده یا باروتروما)',
      targetGoalEn:
        'Achieve 82–98% glottic patency and 92–99% SpO₂ with 60–85% glottic-opening protocol and 6–10 cmH₂O CPAP/PEEP',
      lowPrimaryNoteFa:
        'انسداد گلوت فعال است (Patency < 82%)! اعمال فشار مثبت روی گلوت بسته باعث اتساع معده و آسپیراسیون می‌شود؛ پروتکل بازگشایی را به ۶۰–۸۵٪ برسانید.',
      lowPrimaryNoteEn:
        'Glottic obstruction persists (Patency < 82%)! Positive pressure against a closed glottis risks gastric insufflation—advance glottic opening to 60–85%.',
      targetNoteFa:
        'راه هوایی کاملاً باز و NPPE تثبیت شد! طناب‌های صوتی رها شده‌اند و PEEP ۶–۱۰ cmH₂O ادم آلوئولی را بدون افت فشار خون برطرف کرده است.',
      targetNoteEn:
        'Airway patent & NPPE stabilized! Vocal cords relaxed cleanly and 6–10 cmH₂O PEEP cleared alveolar flooding.',
      highPrimaryNoteFa:
        'دوز دارویی بیش‌ازحد (> 85%)! خطر آپنه عمیق و افت فشار خون با پروپوفول یا شل‌کننده اضافی.',
      highPrimaryNoteEn:
        'Excess anesthetic/relaxant depth (>85%) risks prolonged apnea and hypotension.',
      lowSecondaryNoteFa:
        'هیپوکسمی NPPE ادامه دارد (SpO₂ < 92%)! فشار CPAP/PEEP را به ۶–۱۰ cmH₂O برسانید تا آلوئول‌های پر از مایع باز بمانند.',
      lowSecondaryNoteEn:
        'NPPE hypoxemia persists (SpO₂ < 92%)! Titrate CPAP/PEEP to 6–10 cmH₂O to recruit flooded alveoli.',
      highSecondaryNoteFa:
        'اشباع بیشینه برقرار است اما فشار PEEP > 10 cmH₂O خطر باروتروما و افت بازگشت وریدی دارد.',
      highSecondaryNoteEn:
        'PEEP > 10 cmH₂O risks barotrauma and impaired venous return.',
      extraHazardNoteFa:
        'قید ایمنی راه هوایی! پروتکل بازگشایی را در ۶۰–۸۵٪ و CPAP/PEEP را در ۶–۱۰ cmH₂O نگه دارید تا هم گلوت باز شود و هم NPPE بدون آسپیراسیون یا باروتروما برطرف گردد.',
      extraHazardNoteEn:
        'Airway guardrail! Keep glottic protocol at 60–85% and CPAP/PEEP at 6–10 cmH₂O to avoid gastric insufflation or barotrauma.',
    },
    reassessmentPromptFa:
      'پس از باز شدن کامل گلوت و بالا آمدن SpO₂ به ۹۵٪، بیمار در ریکاوری (PACU) هنوز خلط کف‌آلود صورتی و رال دوطرفه دارد. بهترین رویکرد درمانی برای NPPE چیست؟',
    reassessmentPromptEn:
      'Once the glottis opens and SpO₂ rises to 95%, the PACU patient still has pink frothy sputum and bilateral crackles. What is the optimal management of NPPE?',
    reassessmentOptions: [
      {
        id: 'continue_cpap_peep_upright_o2_conservative_fluid',
        isCorrect: true,
        labelFa:
          'ادامه CPAP / NIV با PEEP ملایم (۶–۱۰ cmH₂O)، وضعیت نیمه‌نشسته و اکسیژن مکمل به همراه پایش ۲۴ ساعته؛ NPPE ادم هیدروستاتیک گذراست که بدون نیاز به دیورز شدید خودبه‌خود طی ۱۲–۲۴ ساعت پاک می‌شود',
        labelEn:
          'Maintain CPAP/NIV (PEEP 6–10 cmH₂O), upright positioning, and supplemental O₂ with PACU/ICU observation; NPPE is self-limited non-cardiogenic edema resolving in 12–24h without aggressive diuresis',
        rationaleFa:
          'دقیق است! فشار مثبت انتهای بازدمی گرادیان فیلتراسیون را معکوس کرده و با پایش اشباع اکسیژن ظرف یک شبانه‌روز بهبود کامل رخ می‌دهد.',
        rationaleEn:
          'Exact! Positive airway pressure reverses the transpulmonary fluid gradient, allowing full clearance over 12–24 hours without causing hypovolemia.',
      },
      {
        id: 'aggressive_furosemide_and_dobutamine_for_heart_failure',
        isCorrect: false,
        labelFa:
          'انفوزیون دوبوتامین و دیورز سنگین با فرض نارسایی شدید بطن چپ و ترخیص پس از ۱ ساعت',
        labelEn:
          'Start dobutamine plus aggressive diuresis assuming systolic heart failure and discharge after 1 hour',
        rationaleFa:
          'این بیماران قلب سالم دارند و حجم داخل‌عروقی طبیعی است؛ دیورز سنگین باعث افت فشار و آسیب کلیه می‌شود.',
        rationaleEn:
          'NPPE patients have normal cardiac function—aggressive diuresis induces hypovolemia and hypotension.',
      },
      {
        id: 'immediate_bronchoscopy_and_steroids_for_asthma',
        isCorrect: false,
        labelFa:
          'برونکوسکوپی اورژانس برای شستشوی ریه و دوز بالای استروئید برای آسم',
        labelEn:
          'Perform emergent bronchoalveolar lavage and high-dose steroids for presumed asthma',
        rationaleFa:
          'شستشوی برونش در ادم ریوی هیپوکسی را تشدید می‌کند و استروئید درمان NPPE نیست.',
        rationaleEn:
          'Bronchoalveolar lavage worsens hypoxemia in pulmonary edema and steroids do not resolve hydrostatic NPPE.',
      },
    ],
    pearlFa:
      'قانون طلایی لارنگواسپاسم و NPPE: فشار ندادن آمبوبگ روی گلوت بسته (خطر اتساع معده) ← مانور لارسون + CPAP ملایم + پروپوفول/سوکسینیل‌کولین دوز پایین ← ادامه PEEP ۶–۱۰ cmH₂O در ریکاوری برای پاک‌شدن ۱۲–۲۴ ساعته NPPE.',
    pearlEn:
      'Laryngospasm & NPPE golden rule: never force bag-mask pressure against a closed glottis → Larson notch + gentle CPAP + micro-propofol/low-dose succinylcholine → maintain 6–10 cmH₂O PEEP for 12–24h NPPE clearance.',
  },

  postop_massive_pe_rv_failure: {
    id: 'postop_massive_pe_rv_failure',
    code: 'ANES-04',
    index: 3,
    category: 'airway_hemodynamic_crisis',
    primarySystem: 'circulatory',
    targetAnatomyId: 'right_ventricle',
    targetScale: 'meso',
    titleFa:
      'آمبولی حجیم ریه پس از جراحی، نارسایی حاد بطن راست و کلاپس پره‌لود (RV/LV 1.45 · MAP 56)',
    titleEn:
      'Post-Op Massive Pulmonary Embolism & Acute RV Failure (RV/LV 1.45, MAP 56)',
    subtitleFa:
      'نوراپی‌نفرین برای پرفیوژن کرونری RV + محدودیت شدید مایع (جلوگیری از مارپیچ مرگ بطن راست)',
    subtitleEn:
      'Norepinephrine for RV Coronary Perfusion + Fluid Restriction (Preventing the RV Death Spiral)',
    patientProfileFa:
      'بیمار ۶۲ ساله · روز سوم پس از تعویض مفصل زانو · تنگی نفس ناگهانی · اکو: D-Sign و RV/LV 1.45 · MAP 56 · SpO₂ 84%',
    patientProfileEn:
      '62yo · POD 3 Total Knee Arthroplasty · Acute Syncope · TTE D-Sign (RV/LV 1.45) · MAP 56 · SpO₂ 84%',
    clinicalSummaryFa:
      'بیمار ۶۲ ساله در روز سوم پس از جراحی تعویض مفصل زانو حین بلند شدن از تخت دچار سنکوپ، سیانوز و افت فشار خون (MAP 56 mmHg) شده است. اکوکاردیوگرافی بالینی اتساع شدید بطن راست با جابه‌جایی تیغه بین‌بطنی به چپ (نمای D-Sign، نسبت RV/LV 1.45) را در پی آمبولی زینی‌شکل ریه نشان می‌دهد.',
    clinicalSummaryEn:
      'On postoperative day 3 after total knee arthroplasty, a 62-year-old suffers syncope, cyanosis, and obstructive shock (MAP 56 mmHg). Bedside echocardiography reveals severe RV dilation flattening the interventricular septum (D-sign, RV/LV ratio 1.45) from an acute saddle pulmonary embolism.',
    telemetryValues: [
      {
        id: 'map',
        labelFa: 'فشار شریانی متوسط (MAP)',
        labelEn: 'Mean Arterial Pressure',
        value: '56',
        unit: 'mmHg',
        reference: '67–85',
        status: 'critical',
      },
      {
        id: 'rvlv',
        labelFa: 'نسبت قطر RV / LV',
        labelEn: 'RV / LV Diameter Ratio',
        value: '1.45',
        unit: 'ratio',
        reference: '0.80–1.05',
        status: 'critical',
      },
      {
        id: 'spo2',
        labelFa: 'اشباع اکسیژن (SpO₂)',
        labelEn: 'Oxygen Saturation',
        value: '84',
        unit: '%',
        reference: '≥ 92',
        status: 'critical',
      },
      {
        id: 'lactate',
        labelFa: 'لاکتات شریانی',
        labelEn: 'Arterial Lactate',
        value: '4.9',
        unit: 'mmol/L',
        reference: '< 2.0',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا دادن بولوس‌های بزرگ سرم (مثلاً ۱۵۰۰–۲۰۰۰ mL) در نارسایی حاد بطن راست ناشی از آمبولی حجیم ریه باعث «مارپیچ مرگ بطن راست» و افت شدیدتر فشار خون می‌شود؟',
    interpretationPromptEn:
      'Why do large IV fluid boluses (e.g., 1500–2000 mL) trigger the "RV Death Spiral" and worsen shock in acute massive pulmonary embolism?',
    interpretationOptions: [
      {
        id: 'rv_overdistension_septal_shift_coronary_ischemia',
        isCorrect: true,
        labelFa:
          'مایع اضافی بطن راستِ منقبض‌نشده را بیش‌ازحد متسع کرده، کشش دیواره و نیاز اکسیژن را بالا می‌برد، تیغه بین‌بطنی را به داخل بطن چپ هل می‌دهد (اختلال پرشدن LV) و با بالا بردن فشار پایان دیاستولی RV، پرفیوژن کرونری راست را خفه می‌کند',
        labelEn:
          'Excess volume overstretches the failing RV, worsens tricuspid regurgitation, shifts the interventricular septum further into the LV (crushing LV preload), and raises RV end-diastolic pressure—choking off RV coronary perfusion',
        rationaleFa:
          'دقیق است! بر خلاف شوک سپتیک یا خونریزی، در شوک انسدادی RV مایع زیاد سم قلب راست است؛ نوراپی‌نفرین زودهنگام با بالا بردن فشار آئورت، خون‌رسانی کرونری RV را نجات می‌دهد.',
        rationaleEn:
          'Exact! Unlike hypovolemic shock, excess fluid poisons an afterload-failed RV—early norepinephrine restores aortic-to-RV coronary perfusion pressure.',
      },
      {
        id: 'fluid_bolus_dissolves_thrombus_via_hemodilution',
        isCorrect: false,
        labelFa:
          'رقیق‌سازی خون با ۲ لیتر نرمال سالین لخته زینی‌شکل شریان ریوی را حل می‌کند',
        labelEn:
          'Hemodilution with 2 liters of normal saline dissolves the saddle pulmonary thrombus',
        rationaleFa:
          'نرمال سالین خاصیت فیبرینولیتیک ندارد و اتساع حاد RV با ۲ لیتر مایع به سرعت به ایست قلبی PEA می‌انجامد!',
        rationaleEn:
          'Crystalloids do not lyse clot—2 liters of fluid precipitates immediate PEA arrest in massive PE!',
      },
      {
        id: 'high_peep_ventilation_compresses_pulmonary_embolus',
        isCorrect: false,
        labelFa:
          'اعمال PEEP بالا (۱۸ cmH₂O) مستقیماً لخته را به جلو رانده و مقاومت عروق ریه را صفر می‌کند',
        labelEn:
          'High PEEP (18 cmH₂O) physically pushes the clot forward and eliminates PVR',
        rationaleFa:
          'فشار مثبت و PEEP بالا مویرگ‌های آلوئولی را فشرده کرده، مقاومت عروق ریه (PVR) را بیشتر بالا می‌برد و بازگشت وریدی را قطع می‌کند!',
        rationaleEn:
          'High PEEP compresses alveolar vessels, spikes PVR further, and collapses venous return!',
      },
    ],
    strategyPromptFa:
      'بهترین استراتژی همودینامیک و ریوی در شوک ناشی از آمبولی حجیم ریه پس از جراحی بزرگ چیست؟',
    strategyPromptEn:
      'Select the optimal hemodynamic and reperfusion strategy for post-op massive PE with acute RV shock:',
    strategyOptions: [
      {
        id: 'norepi_fluid_restriction_ino_anticoag_pert_thrombectomy',
        isCorrect: true,
        labelFa:
          'شروع فوری نوراپی‌نفرین (هدف MAP ≥ 68) + محدودیت شدید مایعات (۰–۵۰۰ mL) + وازودیلاتور استنشاقی ریه (iNO/اپوپروستنول) + اکسیژن جریان بالا (بدون انتوباسیون عجولانه) + هپارین و مشاوره PERT برای ترومبکتومی کاتتری/ترومبولیز هدفمند',
        labelEn:
          'Early norepinephrine (MAP ≥ 68) + strict fluid restriction (0–500 mL) + inhaled pulmonary vasodilator (iNO/epoprostenol) + HFNC O₂ (avoid rushing intubation) + UFH & PERT catheter thrombectomy / reduced-dose lysis consult',
        rationaleFa:
          'انتخاب طلایی PERT! حفظ فشار کرونری RV با نوراپی‌نفرین، محافظت از سپتوم با محدودیت مایع، و تخلیه مکانیکی/هدفمند لخته در بیمار تازه جراحی‌شده جان بیمار را نجات می‌دهد.',
        rationaleEn:
          'PERT gold standard! Early norepinephrine protects RV coronary flow, fluid restriction prevents septal shift, and PERT thrombectomy avoids major post-op surgical bleeding.',
      },
      {
        id: 'two_liter_saline_bolus_plus_immediate_rsi_intubation',
        isCorrect: false,
        labelFa:
          'تزریق فوری ۲ لیتر بولوس سالین و انتوباسیون سریع با پروپوفول و PEEP ۱۵',
        labelEn:
          'Give a rapid 2 L saline bolus followed by immediate propofol RSI intubation with PEEP 15',
        rationaleFa:
          'هم مایع ۲ لیتری و هم القای بیهوشی با پروپوفول/فشار مثبت در نارسایی حاد RV تقریباً همیشه منجر به ایست قلبی حین انتوباسیون می‌شود!',
        rationaleEn:
          'Both a 2 L fluid load and propofol/positive-pressure intubation routinely cause immediate peri-intubation cardiac arrest in RV failure!',
      },
      {
        id: 'iv_nitroglycerin_and_furosemide_without_vasopressor',
        isCorrect: false,
        labelFa:
          'انفوزیون نیتروگلیسیرین وریدی و فوروزماید بدون وازوپرسور',
        labelEn:
          'Administer IV nitroglycerin and furosemide without any vasopressor',
        rationaleFa:
          'کاهش ناگهانی فشار سیستمیک با نیتروگلیسیرین در بیمار با MAP 56 پرفیوژن کرونری RV را قطع می‌کند.',
        rationaleEn:
          'Systemic venodilation with nitroglycerin at MAP 56 abolishes RV coronary perfusion.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان نوراپی‌نفرین (حفظ فشار کرونری RV و MAP 67–85 بدون افزایش بیش‌ازحد PVR) و حجم مایع محدود (۰–۵۰۰ mL بدون مارپیچ مرگ RV)',
      modeLabelEn:
        'Dual Titration: Norepinephrine (RV Coronary Perfusion MAP 67–85) & Strict Volume Cap (0–500 mL Preventing RV Death Spiral)',
      primaryMetricLabelFa: 'فشار شریانی متوسط ۱۲h',
      primaryMetricLabelEn: '12h Mean Arterial Pressure',
      primaryMetricShort: 'MAP',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 40,
      primaryAxisMax: 110,
      primaryAxisMid: 75,
      baselinePrimaryMetric: 56,
      secondaryMetricLabelFa: 'نسبت RV / LV اکو ۱۲h',
      secondaryMetricLabelEn: '12h RV / LV Ratio',
      secondaryMetricShort: 'RV/LV',
      secondaryMetricUnit: 'ratio',
      secondaryMetricDecimals: 2,
      secondaryAxisMin: 0.6,
      secondaryAxisMax: 1.8,
      secondaryAxisMid: 1.2,
      baselineSecondaryMetric: 1.45,
      clinicalIndexLabelFa: 'توازن بطن راست',
      clinicalIndexLabelEn: 'RV Septal Guard',
      primaryControl: {
        labelFa: 'دوز انفوزیون نوراپی‌نفرین',
        labelEn: 'Norepinephrine Infusion',
        unit: 'mcg/kg/m',
        min: 0,
        max: 0.4,
        step: 0.02,
        initial: 0,
        targetMin: 0.08,
        targetMax: 0.2,
        optimal: 0.14,
        decimals: 2,
      },
      secondaryControl: {
        labelFa: 'بولوس مایع وریدی (محدودیت پره‌لود)',
        labelEn: 'IV Fluid Load (Preload Cap)',
        unit: 'mL',
        min: 0,
        max: 2500,
        step: 250,
        initial: 0,
        targetMin: 0,
        targetMax: 500,
        optimal: 250,
        decimals: 0,
      },
      targetPrimaryMin: 67,
      targetPrimaryMax: 85,
      targetSecondaryMin: 0.8,
      targetSecondaryMax: 1.05,
      targetGoalFa:
        'تثبیت MAP در ۶۷–۸۵ mmHg و بازگرداندن نسبت RV/LV به ۰٫۸۰–۱٫۰۵ با نوراپی‌نفرین (۰٫۰۸–۰٫۲۰ mcg/kg/min) و محدودیت شدید مایع (۰–۵۰۰ mL)',
      targetGoalEn:
        'Hold MAP at 67–85 mmHg and unload RV/LV ratio to 0.80–1.05 via norepinephrine (0.08–0.20 mcg/kg/min) and fluid restriction (0–500 mL)',
      lowPrimaryNoteFa:
        'کلاپس پرفیوژن بطن راست (MAP < 67)! یا نوراپی‌نفرین ناکافی است (< 0.08) یا بولوس مایع > 500 mL باعث مارپیچ مرگ RV و فشردگی LV شده است.',
      lowPrimaryNoteEn:
        'RV coronary hypoperfusion (MAP < 67 mmHg)! Either norepinephrine is too low (<0.08) or fluid > 500 mL triggered the RV death spiral.',
      targetNoteFa:
        'همودینامیک بطن راست پایدار شد! فشار کرونری RV با نوراپی‌نفرین بازیابی شده و تیغه بین‌بطنی بدون اتساع اضافی مایع به جای خود بازگشته است.',
      targetNoteEn:
        'RV hemodynamics stabilized! Norepinephrine restored RV coronary perfusion while volume restriction resolved septal bowing.',
      highPrimaryNoteFa:
        'افزایش بیش‌ازحد پس‌بار (MAP > 85)! دوز بالای نوراپی‌نفرین مقاومت عروق ریوی (PVR) را نیز بالا می‌برد.',
      highPrimaryNoteEn:
        'Excessive vasoconstriction (MAP > 85 mmHg)! High-dose norepinephrine also raises pulmonary vascular resistance.',
      lowSecondaryNoteFa:
        'تخلیه مناسب بطن راست، اما مراقب هیپوولمی شدید نباشید.',
      lowSecondaryNoteEn: 'RV unloaded cleanly; maintain balanced preload.',
      highSecondaryNoteFa:
        'اتساع شدید بطن راست و D-Sign فعال است (RV/LV > 1.05)! یا مایع بالای ۵۰۰ mL داده شده یا نوراپی‌نفرین خارج از بازه ۰٫۰۸–۰٫۲۰ قرار دارد.',
      highSecondaryNoteEn:
        'Active RV dilation & septal shift (RV/LV > 1.05)! Reduce fluids to ≤500 mL and keep norepinephrine within 0.08–0.20 mcg/kg/min.',
      extraHazardNoteFa:
        'هشدار مارپیچ مرگ RV! در آمبولی حجیم ریه حجم مایع را روی ۰–۵۰۰ mL و نوراپی‌نفرین را روی ۰٫۰۸–۰٫۲۰ نگه دارید.',
      extraHazardNoteEn:
        'RV Death Spiral guardrail! Keep IV fluid bolus ≤ 500 mL and norepinephrine at 0.08–0.20 mcg/kg/min.',
    },
    reassessmentPromptFa:
      'با وجود اکسیژن، بیمار بی‌قرار شده و تیم جراحی پیشنهاد انتوباسیون فوری با دوز کامل القای بیهوشی را می‌دهد. چرا انتوباسیون در نارسایی حاد بطن راست خطری مرگبار دارد و اولویت چیست؟',
    reassessmentPromptEn:
      'The surgical team suggests immediate rapid-sequence intubation for agitation. Why is induction and intubation extraordinarily hazardous in acute RV failure, and what is preferred?',
    reassessmentOptions: [
      {
        id: 'avoid_intubation_hfnc_ino_pressors_ready_if_forced',
        isCorrect: true,
        labelFa:
          'داروهای القا فشار سیستمیک (SVR) را می‌اندازند و تهویه فشار مثبت PVR را بالا برده و بازگشت وریدی RV را قطع و منجر به ایست قلبی می‌شود؛ اولویت با اکسیژن جریان‌بالا (HFNC) + iNO است و در صورت اجبار فقط با وازوپرسور آماده و حداقل PEEP',
        labelEn:
          'Induction drops SVR while positive-pressure ventilation spikes PVR and collapses RV preload—triggering peri-intubation arrest; prioritize HFNC + inhaled pulmonary vasodilator, and if forced, intubate with push-dose pressors & minimal PEEP',
        rationaleFa:
          'دقیق است! اصل «اجتناب از انتوباسیون مگر ناچار باشید» یکی از حیاتی‌ترین قوانین مراقبت ویژه در آمبولی حجیم و هیپرتانسیون ریوی است.',
        rationaleEn:
          'Exact! "Avoid intubation unless failing" is a cardinal rule of acute RV failure resuscitation.',
      },
      {
        id: 'routine_propofol_induction_with_peep_14_for_comfort',
        isCorrect: false,
        labelFa:
          'القای سریع با پروپوفول ۲ mg/kg و تنظیم PEEP روی ۱۴ cmH₂O برای راحتی بیمار',
        labelEn:
          'Perform standard propofol 2 mg/kg induction with PEEP 14 cmH₂O for patient comfort',
        rationaleFa:
          'پروپوفول + PEEP 14 cmH₂O فشار کرونری RV را صفر کرده و موجب ایست قلبی فوری می‌شود.',
        rationaleEn:
          'Propofol plus PEEP 14 obliterates RV preload and coronary perfusion, causing immediate arrest.',
      },
      {
        id: 'stop_anticoagulation_until_day_14_postop',
        isCorrect: false,
        labelFa:
          'قطع کامل ضدانعقاد به مدت ۱۴ روز پس از جراحی حتی در آمبولی حجیم',
        labelEn:
          'Withhold all anticoagulation and mechanical thrombectomy for 14 days post-op',
        rationaleFa:
          'در آمبولی حجیم با شوک، حتی اگر ترومبولیز سیستمیک منع نسبی جراحی داشته باشد، هپارین و ترومبکتومی مکانیکی کاتتری PERT نجات‌بخش است.',
        rationaleEn:
          'Even when systemic thrombolysis carries surgical bleeding risk, PERT catheter thrombectomy and heparin are life-saving.',
      },
    ],
    pearlFa:
      'قانون طلایی شوک بطن راست (PE حجیم): محدودیت شدید مایع (۰–۵۰۰ mL برای مهار مارپیچ مرگ RV) + نوراپی‌نفرین زودهنگام + پرهیز از انتوباسیون مگر در نارسایی قطعی + ارجاع PERT برای ترومبکتومی کاتتری در بیمار تازه جراحی‌شده.',
    pearlEn:
      'Massive PE / RV failure golden rule: restrict fluids (0–500 mL to avoid RV death spiral) + early norepinephrine + avoid peri-intubation arrest + PERT catheter thrombectomy in recent post-op patients.',
  },

  abdominal_compartment_ischemia: {
    id: 'abdominal_compartment_ischemia',
    code: 'ANES-05',
    index: 4,
    category: 'surgical_abdominal_crisis',
    primarySystem: 'digestive',
    targetAnatomyId: 'small_intestine',
    targetScale: 'macro',
    titleFa:
      'سندرم کمپارتمان شکمی (ACS) و ایسکمی مزانتریک پس از لاپاراتومی (IAP 28 · Lactate 6.4)',
    titleEn:
      'Post-Laparotomy Abdominal Compartment Syndrome & Mesenteric Ischemia (IAP 28, Lactate 6.4)',
    subtitleFa:
      'تخلیه جراحی/پزشکی فشار داخل شکم + حفظ فشار پرفیوژن شکمی (APP = MAP − IAP ≥ 60) بدون شوک رپرفیوژن',
    subtitleEn:
      'Decompressive Laparotomy / Medical Unloading + APP ≥ 60 mmHg Guard Against Unclamping Shock',
    patientProfileFa:
      'بیمار ۵۴ ساله · ۱۲ ساعت پس از لاپاراتومی آسیب · الیگوری، فشار پیک راه هوایی ۴۶ · IAP 28 mmHg · لاکتات 6.4',
    patientProfileEn:
      '54yo · 12h Post Damage-Control Laparotomy · Anuria, Peak Airway 46 · Bladder IAP 28 mmHg · Lactate 6.4',
    clinicalSummaryFa:
      'بیمار ۵۴ ساله ۱۲ ساعت پس از بستن اولیه شکم در پی ترومای شدید شکمی و تزریق حجم بالای مایعات، دچار شکم سفت و متسع، آنوری، افزایش فشار پیک ونتیلاتور به ۴۶ cmH₂O و افت فشار خون شده است. فشار مثانه‌ای داخل شکم (IAP) برابر ۲۸ mmHg، MAP برابر ۶۰ mmHg (پس APP تنها ۳۲ mmHg) و لاکتات ۶٫۴ mmol/L است.',
    clinicalSummaryEn:
      'Twelve hours after primary abdominal closure following major trauma resuscitation, a 54-year-old develops a tense distended abdomen, anuria, peak airway pressures spiking to 46 cmH₂O, and hypotension. Bladder intra-abdominal pressure (IAP) is 28 mmHg, MAP is 60 mmHg (APP = 32 mmHg), and arterial lactate is 6.4 mmol/L.',
    telemetryValues: [
      {
        id: 'iap',
        labelFa: 'فشار داخل شکم (IAP)',
        labelEn: 'Intra-Abdominal Pressure (IAP)',
        value: '28',
        unit: 'mmHg',
        reference: '8–14',
        status: 'critical',
      },
      {
        id: 'lactate',
        labelFa: 'لاکتات شریانی',
        labelEn: 'Arterial Lactate',
        value: '6.4',
        unit: 'mmol/L',
        reference: '1.0–2.6',
        status: 'critical',
      },
      {
        id: 'app',
        labelFa: 'فشار پرفیوژن شکمی (APP)',
        labelEn: 'Abdominal Perfusion (APP)',
        value: '32',
        unit: 'mmHg',
        reference: '≥ 60',
        status: 'critical',
      },
      {
        id: 'ppeak',
        labelFa: 'فشار پیک راه هوایی',
        labelEn: 'Peak Airway Pressure',
        value: '46',
        unit: 'cmH₂O',
        reference: '< 30',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'سندرم کمپارتمان شکمی (IAP ≥ 20 mmHg همراه با نارسایی ارگان جدید) چگونه به طور هم‌زمان قلب، ریه، کلیه و روده باریک را مختل می‌کند؟',
    interpretationPromptEn:
      'How does Abdominal Compartment Syndrome (IAP ≥ 20 mmHg with new organ dysfunction) simultaneously compromise the heart, lungs, kidneys, and small bowel?',
    interpretationOptions: [
      {
        id: 'ivc_compression_diaphragm_elevation_low_app_splanchnic_ischemia',
        isCorrect: true,
        labelFa:
          'فشار بالای شکم ورید اجوف تحتانی (IVC) را فشرده و پره‌لود را می‌کاهد، دیافراگم را بالا رانده کمپلیانس ریه را پایین می‌آورد، وریدهای کلیوی را می‌بندد و فشار پرفیوژن شکمی (APP = MAP − IAP) را زیر ۶۰ انداخته موجب ایسکمی مزانتریک می‌شود',
        labelEn:
          'Elevated IAP compresses the IVC (dropping preload), pushes the diaphragm cephalad (spiking airway pressures), obstructs renal venous outflow (anuria), and drops Abdominal Perfusion Pressure (APP = MAP − IAP < 60 mmHg), causing bowel ischemia',
        rationaleFa:
          'دقیق است! معادله کلیدی APP = MAP − IAP است؛ زمانی که IAP از ۲۰–۲۵ بالا برود حتی MAP ۶۰ هم برای خون‌رسانی روده و کلیه کافی نیست.',
        rationaleEn:
          'Exact! The governing equation is APP = MAP − IAP; at IAP 28 mmHg, a MAP of 60 leaves an APP of just 32 mmHg—starving gut and kidneys.',
      },
      {
        id: 'isolated_paralytic_ileus_requiring_neostigmine_only',
        isCorrect: false,
        labelFa:
          'صرفاً ایلئوس فلجی ساده پس از عمل است که با تزریق نئوستیگمین و ۱ لیتر سالین برطرف می‌شود',
        labelEn:
          'Simple postoperative paralytic ileus that resolves with IV neostigmine and a 1 L saline bolus',
        rationaleFa:
          'در ادم احشایی و هماتوم پس از لاپاراتومی، تزریق مایع اضافه ادم جدار روده را بدتر کرده و نئوستیگمین هیچ نقشی در تخلیه کمپارتمان ندارد.',
        rationaleEn:
          'Additional crystalloid worsens visceral edema and IAP, while neostigmine cannot relieve abdominal compartment hypertension.',
      },
      {
        id: 'pulmonary_vasospasm_only_without_venous_compression',
        isCorrect: false,
        labelFa:
          'انقباض اولیه عروق ریوی بدون هیچ تاثیری بر ورید اجوف تحتانی یا شریان مزانتریک',
        labelEn:
          'Isolated pulmonary arterial vasospasm without affecting IVC return or mesenteric perfusion',
        rationaleFa:
          'فشردگی مستقیم IVC، وریدهای کلیوی و مویرگ‌های مزانتریک هسته پاتوفیزیولوژی ACS است.',
        rationaleEn:
          'Direct mechanical compression of IVC, renal veins, and mesenteric beds is the hallmark of ACS.',
      },
    ],
    strategyPromptFa:
      'کدام بسته درمانی هم‌زمان پزشکی و جراحی استاندارد طلایی برای شکستن ACS (IAP 28 و نارسایی ارگان) و پیشگیری از ایسکمی روده است؟',
    strategyPromptEn:
      'Select the gold-standard combined medical and surgical bundle for Grade IV ACS (IAP 28 with organ failure):',
    strategyOptions: [
      {
        id: 'ng_nmb_vasopressor_app_and_emergent_decompressive_laparotomy',
        isCorrect: true,
        labelFa:
          'تخلیه لوله معده/رکتوم + شل‌کننده عضلانی (NMB) برای شل کردن دیواره شکم + توقف مایع اضافی + نوراپی‌نفرین برای حفظ APP ≥ 60 + لاپاراتومی دکمپرسیو اورژانس و بستن موقت شکم (VAC/Bogota)',
        labelEn:
          'NG/rectal decompression + neuromuscular blockade (NMB) to relax abdominal wall + stop fluid creep + norepinephrine for APP ≥ 60 + emergent surgical decompressive laparotomy with temporary closure (VAC/Bogota bag)',
        rationaleFa:
          'انتخاب طلایی WSACS! در ACS درجه IV همراه با آنوری و اسیدوز لاکتیک، دکمپرسیون فوری جراحی با حفظ MAP پیش از بازکردن شکم تنها راه نجات روده و کلیه است.',
        rationaleEn:
          'WSACS gold standard! Grade IV ACS with anuria and lactic acidosis requires emergent decompressive laparotomy protected by pre-decompression MAP support.',
      },
      {
        id: 'high_volume_crystalloid_resuscitation_and_tight_fascial_suture',
        isCorrect: false,
        labelFa:
          'تزریق ۳ لیتر کریستالوئید برای درمان آنوری و بسته نگه داشتن کامل فاسیای شکم تا روز هفتم',
        labelEn:
          'Infuse 3 L crystalloid for anuria while keeping the abdominal fascia tightly closed until day 7',
        rationaleFa:
          'ادامه تزریق مایع با شکم بسته پدیده Fluid Creep را تشدید کرده، IAP را به بالای ۳۵ می‌رساند و به نکروز وسیع روده و مرگ می‌انجامد!',
        rationaleEn:
          'Forcing more crystalloid into a closed tight abdomen drives Fluid Creep, bowel necrosis, and fatal multi-organ failure!',
      },
      {
        id: 'high_dose_furosemide_and_prone_positioning',
        isCorrect: false,
        labelFa:
          'تزریق فوروزماید ۱۰۰ mg و قرار دادن بیمار در وضعیت دمر (Prone) روی شکم',
        labelEn:
          'Give 100 mg IV furosemide and place the patient prone onto the abdomen',
        rationaleFa:
          'خواباندن بیمار روی شکم متورم IAP را بیشتر بالا برده و بازگشت وریدی IVC را کاملاً قطع می‌کند.',
        rationaleEn:
          'Prone positioning externally compresses the abdomen, spiking IAP further and abolishing IVC return.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان سطح دکمپرسیون شکمی (کاهش IAP به ۸–۱۴ mmHg) و هدف MAP حمایتی (۷۵–۹۰ mmHg برای APP ≥ 60 بدون شوک بازشدن شکم)',
      modeLabelEn:
        'Dual Titration: Abdominal Decompression Level (IAP 8–14 mmHg) & MAP Support (75–90 mmHg Guarding APP ≥ 60 & Preventing Unclamping Shock)',
      primaryMetricLabelFa: 'فشار داخل شکم (IAP) ۱۲h',
      primaryMetricLabelEn: '12h Intra-Abdominal Pressure',
      primaryMetricShort: 'IAP',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 4,
      primaryAxisMax: 34,
      primaryAxisMid: 19,
      baselinePrimaryMetric: 28,
      secondaryMetricLabelFa: 'لاکتات شریانی ۱۲h',
      secondaryMetricLabelEn: '12h Arterial Lactate',
      secondaryMetricShort: 'Lactate',
      secondaryMetricUnit: 'mmol/L',
      secondaryMetricDecimals: 1,
      secondaryAxisMin: 0.5,
      secondaryAxisMax: 9.0,
      secondaryAxisMid: 4.8,
      baselineSecondaryMetric: 6.4,
      clinicalIndexLabelFa: 'پرفیوژن شکمی APP',
      clinicalIndexLabelEn: 'APP & Gut Guard',
      primaryControl: {
        labelFa: 'سطح دکمپرسیون پزشکی/جراحی شکم',
        labelEn: 'Medical/Surgical Decompression',
        unit: '%',
        min: 0,
        max: 100,
        step: 10,
        initial: 0,
        targetMin: 70,
        targetMax: 90,
        optimal: 80,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'تنظیم هدف MAP (حمایت APP)',
        labelEn: 'Target MAP Augmentation',
        unit: 'mmHg',
        min: 55,
        max: 105,
        step: 5,
        initial: 60,
        targetMin: 75,
        targetMax: 90,
        optimal: 80,
        decimals: 0,
      },
      targetPrimaryMin: 8,
      targetPrimaryMax: 14,
      targetSecondaryMin: 1.0,
      targetSecondaryMax: 2.6,
      targetGoalFa:
        'کاهش IAP به ۸–۱۴ mmHg و پاک‌سازی لاکتات مزانتریک به ۱٫۰–۲٫۶ mmol/L با دکمپرسیون ۷۰–۹۰٪ و حفظ MAP در ۷۵–۹۰ mmHg (APP ≥ 60 بدون وازواسپاسم یا شوک بازگشایی)',
      targetGoalEn:
        'Reduce IAP to 8–14 mmHg and clear lactate to 1.0–2.6 mmol/L via 70–90% decompression and MAP 75–90 mmHg (protecting APP ≥ 60)',
      lowPrimaryNoteFa:
        'افت فشار بیش‌ازحد شکم؛ مراقب افت ناگهانی پره‌لود و فشار خون هنگام باز کردن سریع فاسیا باشید.',
      lowPrimaryNoteEn:
        'Aggressive rapid decompression requires vigilant preload and vasopressor readiness.',
      targetNoteFa:
        'فشار شکمی آزاد و خون‌رسانی روده برقرار شد! APP بالای ۶۰ mmHg تثبیت شده، جریان ادرار بازگشته و لاکتات مزانتریک در حال پاک‌سازی کامل است.',
      targetNoteEn:
        'Abdominal compartment relieved & mesenteric flow restored! APP exceeds 60 mmHg, urine output resumes, and lactate is clearing cleanly.',
      highPrimaryNoteFa:
        'پرفشاری داخل شکم همچنان فعال است (IAP > 14 mmHg)! دکمپرسیون جراحی/پزشکی را به ۷۰–۹۰٪ برسانید تا IVC و عروق روده آزاد شوند.',
      highPrimaryNoteEn:
        'Intra-abdominal hypertension persists (IAP > 14 mmHg)! Advance decompression to 70–90% to release IVC and gut vessels.',
      lowSecondaryNoteFa:
        'لاکتات به سرعت پاک شد، اما افت فشار حین دکمپرسیون را پایش کنید.',
      lowSecondaryNoteEn: 'Lactate cleared rapidly; monitor hemodynamics closely.',
      highSecondaryNoteFa:
        'اسیدوز لاکتیک و ایسکمی مزانتریک فعال است (Lactate > 2.6)! یا APP ناکافی است (MAP < 75)، یا دکمپرسیون ناگهانی با MAP پایین شوک رپرفیوژن داده، یا MAP > 90 با دوز بالای وازوپرسور عروق روده را منقبض کرده است.',
      highSecondaryNoteEn:
        'Active mesenteric ischemia/lactic acidosis (Lactate > 2.6)! Either APP is low (MAP < 75), rapid decompression with low MAP triggered washout shock, or MAP > 90 caused splanchnic vasospasm.',
      extraHazardNoteFa:
        'قید ایمنی WSACS! دکمپرسیون را در ۷۰–۹۰٪ و MAP را در ۷۵–۹۰ mmHg نگه دارید تا از شوک رپرفیوژن (بازشدن شکم) و وازواسپاسم مزانتریک جلوگیری شود.',
      extraHazardNoteEn:
        'WSACS guardrail! Maintain decompression at 70–90% and MAP at 75–90 mmHg to prevent unclamping washout shock or splanchnic vasospasm.',
    },
    reassessmentPromptFa:
      'لحظه‌ای که جراح فاسیای شکم را در اتاق عمل باز می‌کند، فشار خون ناگهان به ۶۴/۳۸ می‌افتد و ETCO₂ و پتاسیم سرم بالا می‌روند. مکانیسم چیست و چگونه پیشگیری می‌شود؟',
    reassessmentPromptEn:
      'The moment the surgeon opens the tight abdominal fascia, blood pressure abruptly plunges to 64/38 mmHg while ETCO₂ and K⁺ spike. What occurred and how is it prevented?',
    reassessmentOptions: [
      {
        id: 'decompression_hypotension_reperfusion_washout_preload_prep',
        isCorrect: true,
        labelFa:
          'افت ناگهانی مقاومت عروقی و جابه‌جایی حجم همراه با شستشوی رپرفیوژن اسید لاکتیک و پتاسیم از احشای ایسکمیک (Decompression Hypotension)؛ پیشگیری با آماده‌سازی پره‌لود/وازوپرسور پیش از برش و بازگشایی تدریجی',
        labelEn:
          'Sudden release of vascular resistance and venous capacitance pooling plus washout of acidic/hyperkalemic ischemic metabolites ("decompression hypotension"); prevent via pre-incision volume/vasopressor priming and staged release',
        rationaleFa:
          'دقیق است! هماهنگی نزدیک جراح و متخصص بیهوشی پیش از برش فاسیا (آمادگی کلرید کلسیم، بیکربنات، مایع و نوراپی‌نفرین) از ایست قلبی حین دکمپرسیون جلوگیری می‌کند.',
        rationaleEn:
          'Exact! Close anesthesia-surgery coordination before incision (priming pressors, volume, calcium/bicarbonate readiness) prevents peri-decompression arrest.',
      },
      {
        id: 'acute_tension_pneumothorax_from_abdominal_air',
        isCorrect: false,
        labelFa:
          'ورود هوای اتاق از زخم شکم به داخل پلور و ایجاد پنوموتوراکس فشاری',
        labelEn:
          'Room air entering the open abdomen directly creates a tension pneumothorax',
        rationaleFa:
          'برعکس، با باز شدن شکم فشار پیک راه هوایی و کمپلیانس ریه فوراً بهبود می‌یابد؛ افت فشار حاد ناشی از رپرفیوژن و حوضچه شدن خون احشایی است.',
        rationaleEn:
          'Opening the abdomen immediately drops peak airway pressure and improves ventilation—the BP crash is hemodynamic pooling plus reperfusion washout.',
      },
      {
        id: 'tightly_reclose_fascia_immediately_for_another_24h',
        isCorrect: false,
        labelFa:
          'دوختن فوری فاسیا با بخیه محکم به مدت ۲۴ ساعت دیگر',
        labelEn:
          'Immediately suture the fascia tightly closed again for another 24 hours',
        rationaleFa:
          'بستن مجدد شکم ایسکمی روده و کلاپس کلیوی را بازمی‌گرداند و مرگبار است؛ باید با پانسمان موقت VAC باز بماند.',
        rationaleEn:
          'Re-closing the fascia restores lethal visceral ischemia; the abdomen must stay open with temporary VAC/Bogota closure.',
      },
    ],
    pearlFa:
      'قانون طلایی سندرم کمپارتمان شکمی: IAP ≥ 20 + نارسایی ارگان = ACS ← معادله حیاتی APP = MAP − IAP ≥ 60 ← توقف مایع اضافی + NMB + وازوپرسور آماده پیش از لاپاراتومی دکمپرسیو (مهار شوک رپرفیوژن) + بستن موقت شکم.',
    pearlEn:
      'ACS golden rule: IAP ≥ 20 + new organ failure → defend APP = MAP − IAP ≥ 60 → stop fluid creep + NMB + prime pressors/electrolytes before decompressive laparotomy (prevent unclamping shock) + temporary VAC closure.',
  },
};

export const PERIOPERATIVE_ANESTHESIA_CASE_LIST: readonly PerioperativeAnesthesiaCaseSpec[] =
  PERIOPERATIVE_ANESTHESIA_CASE_IDS.map(
    (id) => PERIOPERATIVE_ANESTHESIA_CASES[id],
  );

export function getPerioperativeAnesthesiaCaseSpec(
  caseId: PerioperativeAnesthesiaCaseId,
): PerioperativeAnesthesiaCaseSpec {
  return PERIOPERATIVE_ANESTHESIA_CASES[caseId];
}

export function createInitialClinicalPerioperativeAnesthesiaState(): ClinicalPerioperativeAnesthesiaState {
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
  ctrl: PerioperativeAnesthesiaControlSpec,
  rawValue: number,
): number {
  const safe = Number.isFinite(rawValue) ? rawValue : ctrl.initial;
  const clamped = Math.max(ctrl.min, Math.min(ctrl.max, safe));
  const stepped =
    ctrl.min + Math.round((clamped - ctrl.min) / ctrl.step) * ctrl.step;
  return roundTo(Math.max(ctrl.min, Math.min(ctrl.max, stepped)), ctrl.decimals);
}

export function simulatePerioperativeAnesthesiaTelemetry(
  spec: PerioperativeAnesthesiaCaseSpec,
  rawPrimary: number,
  rawSecondary: number,
): PerioperativeAnesthesiaTelemetrySimulation {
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

  if (spec.id === 'malignant_hyperthermia_dantrolene') {
    // Primary: Cumulative IV Dantrolene (0..12 mg/kg, opt 4.0)
    // Secondary: Minute Ventilation & Active Cooling (6..22 L/min, opt 14)
    const dantroleneRelief =
      primaryControlValue <= 2.5
        ? primaryControlValue * 1.16
        : 2.9 + Math.min(3.5, primaryControlValue - 2.5) * 0.12;

    predictedPrimaryMetric = roundTo(
      Math.max(
        34.0,
        Math.min(
          42.0,
          40.9 - dantroleneRelief - (secondaryControlValue - 6) * 0.1,
        ),
      ),
      1,
    );
    // At opt (4.0, 14): 40.9 - 3.08 - 0.8 = 37.0°C (target 36.4–37.6)

    const co2ProductionDrop =
      primaryControlValue <= 2.5
        ? primaryControlValue * 12.0
        : 30.0 + Math.min(3.5, primaryControlValue - 2.5) * 1.4;

    predictedSecondaryMetric = roundTo(
      Math.max(
        20,
        Math.min(
          90,
          78 - co2ProductionDrop - (secondaryControlValue - 6) * 1.0,
        ),
      ),
      0,
    );
    // At opt (4.0, 14): 78 - 32.1 - 8.0 = 38 mmHg (target 32–42)

    clinicalIndexText =
      primaryControlValue < 2.5
        ? 'RYR1 STORM!'
        : primaryControlValue > 7.5
          ? 'MUSCLE WEAKNESS!'
          : predictedPrimaryMetric < 36.4
            ? 'OVER-COOLING!'
            : predictedSecondaryMetric < 32
              ? 'HYPOCAPNIA!'
              : predictedSecondaryMetric > 42
                ? 'HYPERCAPNIA!'
                : 'RYR1 Sealed';
    extraHazard =
      primaryControlValue < 2.5 ||
      primaryControlValue > 7.5 ||
      secondaryControlValue < 11 ||
      secondaryControlValue > 17;
  } else if (spec.id === 'local_anesthetic_toxicity_last') {
    // Primary: 20% Lipid Emulsion Infusion (0..0.60 mL/kg/min, opt 0.25)
    // Secondary: Micro-Titrated Epinephrine Cap (0..10 mcg/kg, opt 1.0)
    const lipidSink =
      primaryControlValue <= 0.25
        ? primaryControlValue * 92
        : 23 +
          Math.min(0.2, primaryControlValue - 0.25) * 10 -
          Math.max(0, primaryControlValue - 0.45) * 45;
    const epiBoost =
      secondaryControlValue <= 1.5
        ? secondaryControlValue * 6.5
        : 9.75 - (secondaryControlValue - 1.5) * 5.2;

    predictedPrimaryMetric = roundTo(
      Math.max(40, Math.min(110, 51 + lipidSink + epiBoost)),
      0,
    );
    // At opt (0.25, 1.0): 51 + 23 + 6.5 = 81 mmHg (target 68–86)

    const lipidQrsDrop =
      primaryControlValue <= 0.25
        ? primaryControlValue * 204
        : 51 + Math.min(0.15, primaryControlValue - 0.25) * 20;
    const epiArrhythmiaWidening =
      secondaryControlValue > 2.0 ? (secondaryControlValue - 2.0) * 11 : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(
        70,
        Math.min(180, 146 - lipidQrsDrop + epiArrhythmiaWidening),
      ),
      0,
    );
    // At opt (0.25, 1.0): 146 - 51 = 95 ms (target 82–108)

    clinicalIndexText =
      secondaryControlValue > 2.0
        ? 'EPI VF HAZARD!'
        : primaryControlValue > 0.4
          ? 'LIPID OVERLOAD!'
          : predictedSecondaryMetric > 108
            ? 'WIDE QRS BLOCK!'
            : predictedPrimaryMetric < 68
              ? 'LAST SHOCK!'
              : 'Lipid Sink Active';
    extraHazard =
      primaryControlValue < 0.2 ||
      primaryControlValue > 0.4 ||
      secondaryControlValue < 0.5 ||
      secondaryControlValue > 2.0;
  } else if (spec.id === 'laryngospasm_negative_pressure_edema') {
    // Primary: Glottic Opening Protocol (0..100%, opt 70)
    // Secondary: Applied CPAP/PEEP (0..16 cmH2O, opt 8)
    const glotticOpening =
      primaryControlValue <= 70
        ? primaryControlValue * 0.94
        : 65.8 + Math.min(20, primaryControlValue - 70) * 0.3;
    const gastricInsufflationPenalty =
      primaryControlValue < 50 && secondaryControlValue > 6
        ? (secondaryControlValue - 6) * 2.5
        : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(
        10,
        Math.min(
          100,
          22 +
            glotticOpening +
            Math.min(8, secondaryControlValue) * 0.6 -
            gastricInsufflationPenalty,
        ),
      ),
      0,
    );
    // At opt (70, 8): 22 + 65.8 + 4.8 = 93% (target 82–98)

    const peepRecruitment =
      secondaryControlValue <= 10
        ? secondaryControlValue * 1.2
        : 12.0 - (secondaryControlValue - 10) * 1.5;
    const apneaHypo =
      primaryControlValue > 85 ? (primaryControlValue - 85) * 0.45 : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(
        65,
        Math.min(
          99,
          76 + (predictedPrimaryMetric - 22) * 0.15 + peepRecruitment - apneaHypo,
        ),
      ),
      0,
    );
    // At opt (70, 8): 76 + 10.65 + 9.6 = 96% (target 92–99)

    clinicalIndexText =
      primaryControlValue < 50 && secondaryControlValue > 6
        ? 'GASTRIC INSUFFLATION!'
        : primaryControlValue > 85
          ? 'DRUG APNEA!'
          : secondaryControlValue > 10
            ? 'BAROTRAUMA!'
            : predictedPrimaryMetric < 82
              ? 'GLOTTIC SPASM!'
              : predictedSecondaryMetric < 92
                ? 'NPPE HYPOXEMIA!'
                : 'Glottis Open · NPPE Clear';
    extraHazard =
      primaryControlValue < 60 ||
      primaryControlValue > 85 ||
      secondaryControlValue < 6 ||
      secondaryControlValue > 10;
  } else if (spec.id === 'postop_massive_pe_rv_failure') {
    // Primary: Norepinephrine Infusion (0..0.40 mcg/kg/min, opt 0.14)
    // Secondary: IV Fluid Load (0..2500 mL, opt 250)
    const fluidPreloadGain =
      secondaryControlValue <= 500
        ? (secondaryControlValue / 500) * 4.0
        : 4.0 - ((secondaryControlValue - 500) / 500) * 9.5;
    const neGain =
      primaryControlValue <= 0.22
        ? primaryControlValue * 115
        : 25.3 - (primaryControlValue - 0.22) * 40;

    predictedPrimaryMetric = roundTo(
      Math.max(40, Math.min(110, 56 + neGain + fluidPreloadGain)),
      0,
    );
    // At opt (0.14, 250): 56 + 16.1 + 2.0 = 74 mmHg (target 67–85)

    const rvUnload =
      Math.min(0.56, primaryControlValue * 3.9) -
      Math.max(0, primaryControlValue - 0.2) * 2.1;
    const rvOverdistend =
      secondaryControlValue > 500
        ? ((secondaryControlValue - 500) / 500) * 0.22
        : -(secondaryControlValue / 500) * 0.04;

    predictedSecondaryMetric = roundTo(
      Math.max(0.6, Math.min(1.8, 1.45 - rvUnload + rvOverdistend)),
      2,
    );
    // At opt (0.14, 250): 1.45 - 0.546 - 0.02 = 0.88 (target 0.80–1.05)

    clinicalIndexText =
      secondaryControlValue > 500
        ? 'RV DEATH SPIRAL!'
        : primaryControlValue > 0.22
          ? 'PVR VASOSPASM!'
          : predictedPrimaryMetric < 67
            ? 'RV ISCHEMIA!'
            : predictedSecondaryMetric > 1.05
              ? 'D-SIGN SEPTAL SHIFT!'
              : 'RV Unloaded · Stable';
    extraHazard =
      primaryControlValue < 0.08 ||
      primaryControlValue > 0.22 ||
      secondaryControlValue > 500;
  } else {
    // abdominal_compartment_ischemia
    // Primary: Medical/Surgical Decompression (0..100%, opt 80)
    // Secondary: Target MAP Augmentation (55..105 mmHg, opt 80)
    predictedPrimaryMetric = roundTo(
      Math.max(
        4,
        Math.min(
          34,
          28 -
            primaryControlValue * 0.21 +
            (secondaryControlValue > 90 ? (secondaryControlValue - 90) * 0.12 : 0),
        ),
      ),
      0,
    );
    // At opt (80, 80): 28 - 16.8 = 11 mmHg (target 8–14)

    const app = Math.max(20, secondaryControlValue - predictedPrimaryMetric);
    const reperfusionShock =
      primaryControlValue >= 90 && secondaryControlValue < 75
        ? (75 - secondaryControlValue) * 0.14
        : 0;
    const splanchnicVasospasm =
      secondaryControlValue > 90 ? (secondaryControlValue - 90) * 0.18 : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(
        0.5,
        Math.min(
          9.0,
          6.4 -
            Math.min(40, Math.max(0, app - 32)) * 0.13 +
            reperfusionShock +
            splanchnicVasospasm,
        ),
      ),
      1,
    );
    // At opt (80, 80): iap=11, app=69 -> 6.4 - 37*0.13 = 1.6 mmol/L (target 1.0–2.6)

    clinicalIndexText =
      primaryControlValue >= 90 && secondaryControlValue < 75
        ? 'UNCLAMPING SHOCK!'
        : secondaryControlValue > 90
          ? 'GUT VASOSPASM!'
          : predictedPrimaryMetric > 14
            ? `ACS · APP ${Math.round(app)}`
            : predictedSecondaryMetric > 2.6
              ? 'MESENTERIC ISCHEMIA!'
              : `APP ${Math.round(app)} mmHg OK`;
    extraHazard =
      primaryControlValue < 70 ||
      primaryControlValue > 90 ||
      secondaryControlValue < 75 ||
      secondaryControlValue > 90;
  }

  let primaryZone: PeriopPrimaryZone = 'target';
  if (predictedPrimaryMetric < spec.titration.targetPrimaryMin) {
    primaryZone = 'low_hazard';
  } else if (predictedPrimaryMetric > spec.titration.targetPrimaryMax) {
    primaryZone = 'high_hazard';
  }

  let secondaryZone: PeriopSecondaryZone = 'target';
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

export function openPerioperativeAnesthesiaCase(
  state: ClinicalPerioperativeAnesthesiaState,
  caseId: PerioperativeAnesthesiaCaseId,
): ClinicalPerioperativeAnesthesiaState {
  const spec = getPerioperativeAnesthesiaCaseSpec(caseId);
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

export function submitPerioperativeAnesthesiaInterpretation(
  state: ClinicalPerioperativeAnesthesiaState,
  optionId: string,
): ClinicalPerioperativeAnesthesiaState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getPerioperativeAnesthesiaCaseSpec(run.caseId);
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

export function submitPerioperativeAnesthesiaStrategy(
  state: ClinicalPerioperativeAnesthesiaState,
  optionId: string,
): ClinicalPerioperativeAnesthesiaState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getPerioperativeAnesthesiaCaseSpec(run.caseId);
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

export function setPerioperativeAnesthesiaPrimary(
  state: ClinicalPerioperativeAnesthesiaState,
  rawValue: number,
): ClinicalPerioperativeAnesthesiaState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getPerioperativeAnesthesiaCaseSpec(run.caseId);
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

export function setPerioperativeAnesthesiaSecondary(
  state: ClinicalPerioperativeAnesthesiaState,
  rawValue: number,
): ClinicalPerioperativeAnesthesiaState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getPerioperativeAnesthesiaCaseSpec(run.caseId);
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

export function selectPerioperativeAnesthesiaReassessment(
  state: ClinicalPerioperativeAnesthesiaState,
  optionId: string,
): ClinicalPerioperativeAnesthesiaState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getPerioperativeAnesthesiaCaseSpec(run.caseId);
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

export function submitPerioperativeAnesthesiaStabilization(
  state: ClinicalPerioperativeAnesthesiaState,
): ClinicalPerioperativeAnesthesiaState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }

  const spec = getPerioperativeAnesthesiaCaseSpec(run.caseId);
  const sim = simulatePerioperativeAnesthesiaTelemetry(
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
          'هر دو کانال اتاق عمل و مراقبت ویژه جراحی در محدوده ایمن تثبیت شدند! پیش از ثبت نهایی، اقدام پیگیری بالینی را انتخاب کنید.',
        feedbackEn:
          'Both OR/SICU telemetry channels are inside the safe window! Select the bedside follow-up action before confirming.',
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

  const result: PerioperativeAnesthesiaCaseResult = {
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
  const mergedBest: PerioperativeAnesthesiaCaseResult =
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

export function tickPerioperativeAnesthesiaCase(
  state: ClinicalPerioperativeAnesthesiaState,
  deltaSeconds: number,
): ClinicalPerioperativeAnesthesiaState {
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

export function returnToPerioperativeAnesthesiaHub(
  state: ClinicalPerioperativeAnesthesiaState,
): ClinicalPerioperativeAnesthesiaState {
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

export function openPerioperativeAnesthesiaCompleteView(
  state: ClinicalPerioperativeAnesthesiaState,
): ClinicalPerioperativeAnesthesiaState {
  const summary = computeClinicalPerioperativeAnesthesiaSummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalPerioperativeAnesthesiaSummary(
  state: ClinicalPerioperativeAnesthesiaState,
): ClinicalPerioperativeAnesthesiaSummary {
  const totalCases = PERIOPERATIVE_ANESTHESIA_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let stabPrecSum = 0;

  for (const id of PERIOPERATIVE_ANESTHESIA_CASE_IDS) {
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

  let rank: PerioperativeAnesthesiaRank = 'pacu_resident';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'chief_perioperative_anesthesia';
  } else if (isComplete && totalStars >= 11) {
    rank = 'surgical_intensivist';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'or_anesthesia_fellow';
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
