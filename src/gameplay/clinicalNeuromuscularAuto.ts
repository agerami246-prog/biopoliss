import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const NEUROMUSCULAR_AUTO_CASE_IDS = [
  'myasthenic_crisis_nmj',
  'gbs_diaphragmatic_dysautonomia',
  'cervical_sci_neurogenic_shock',
  'tetanus_autonomic_spasm_storm',
  'acute_intermittent_porphyria_crisis',
] as const;

export type NeuromuscularAutoCaseId =
  (typeof NEUROMUSCULAR_AUTO_CASE_IDS)[number];

export type NeuromuscularAutoCategory =
  | 'nmj_transmission'
  | 'peripheral_neuropathy'
  | 'spinal_autonomic'
  | 'toxin_metabolic';

export type NeuromuscularAutoFilterCategory = 'all' | NeuromuscularAutoCategory;

export type NeuromuscularAutoView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type NeuromuscularAutoStep =
  | 'interpretation'
  | 'strategy'
  | 'stabilization';

export type NeuromuscularAutoPrimaryZone =
  | 'low_hazard'
  | 'target'
  | 'high_hazard';

export type NeuromuscularAutoSecondaryZone =
  | 'low_hazard'
  | 'target'
  | 'high_hazard';

export type NeuromuscularAutoRank =
  | 'neuro_resident'
  | 'nmj_fellow'
  | 'spinal_autonomic_director'
  | 'chief_neuromuscular_specialist';

export interface NeuromuscularAutoTelemetryMetric {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface NeuromuscularAutoOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface NeuromuscularAutoControlSpec {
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

export interface NeuromuscularAutoTitrationSpec {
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
  primaryControl: NeuromuscularAutoControlSpec;
  secondaryControl: NeuromuscularAutoControlSpec;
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

export interface NeuromuscularAutoCaseSpec {
  id: NeuromuscularAutoCaseId;
  code: string;
  index: number;
  category: NeuromuscularAutoCategory;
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
  telemetryValues: readonly NeuromuscularAutoTelemetryMetric[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly NeuromuscularAutoOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly NeuromuscularAutoOptionSpec[];
  titration: NeuromuscularAutoTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly NeuromuscularAutoOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActiveNeuromuscularAutoRun {
  caseId: NeuromuscularAutoCaseId;
  step: NeuromuscularAutoStep;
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

export interface NeuromuscularAutoCaseResult {
  caseId: NeuromuscularAutoCaseId;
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

export interface ClinicalNeuromuscularAutoState {
  view: NeuromuscularAutoView;
  activeCaseId: NeuromuscularAutoCaseId | null;
  activeRun: ActiveNeuromuscularAutoRun | null;
  lastResult: NeuromuscularAutoCaseResult | null;
  caseResults: Partial<
    Record<NeuromuscularAutoCaseId, NeuromuscularAutoCaseResult>
  >;
}

export interface ClinicalNeuromuscularAutoSummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageStabilizationPrecision: number;
  rank: NeuromuscularAutoRank;
}

export interface NeuromuscularAutoTelemetrySimulation {
  primaryControlValue: number;
  secondaryControlValue: number;
  predictedPrimaryMetric: number;
  predictedSecondaryMetric: number;
  clinicalIndexText: string;
  primaryZone: NeuromuscularAutoPrimaryZone;
  secondaryZone: NeuromuscularAutoSecondaryZone;
  extraHazard: boolean;
  neuralAtRisk: boolean;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  primaryPoints: readonly { h: number; value: number }[];
  secondaryPoints: readonly { h: number; value: number }[];
}

export const NEUROMUSCULAR_AUTO_CASES: Record<
  NeuromuscularAutoCaseId,
  NeuromuscularAutoCaseSpec
> = {
  myasthenic_crisis_nmj: {
    id: 'myasthenic_crisis_nmj',
    code: 'NM-01',
    index: 0,
    category: 'nmj_transmission',
    primarySystem: 'nervous',
    targetAnatomyId: 'synapse_neurotransmitters',
    targetScale: 'micro',
    titleFa:
      'بحران میاستنیک (Myasthenic Crisis) — پلاسمافرزیس و گارد بحران کولینرژیک پیریدوستیگمین (|NIF| 16 · FVC 13)',
    titleEn:
      'Myasthenic Crisis (AChR-Ab+) — Therapeutic PLEX & Pyridostigmine Cholinergic-Secretion Guard (|NIF| 16, FVC 13)',
    subtitleFa:
      'محافظت زودهنگام راه‌هوایی + پلاسمافرزیس هدفمند (1.0–1.5 PV) + تعلیق پیریدوستیگمین حین تهویه مکانیکی و پرهیز از فلوروکینولون/منیزیم',
    subtitleEn:
      'Early Airway Protection + Targeted PLEX (1.0–1.5 PV) + Holding Pyridostigmine While Intubated & Trigger Avoidance',
    patientProfileFa:
      'زن ۴۲ ساله · میاستنی گراویس AChR+ · مصرف سیپروفلوکساسین برای عفونت ادراری · دیسفاژی و سرفه ضعیف · FVC 13 mL/kg · NIF −16 cmH₂O · PaCO₂ 51',
    patientProfileEn:
      '42yo Female · AChR-Ab+ Myasthenia Gravis · Recent Ciprofloxacin · Dysphagia & Weak Cough · FVC 13 mL/kg · NIF −16 cmH₂O · PaCO₂ 51',
    clinicalSummaryFa:
      'بیمار ۴۲ ساله مبتلا به میاستنی گراویس پس از دریافت سیپروفلوکساسین دچار افت پیشرونده قدرت بولبار و دیافراگم شده است (FVC 13 mL/kg، NIF −16 cmH₂O و افزایش PaCO₂ به ۵۱ mmHg). در اتصال عصبی-عضلانی (NMJ)، آنتی‌بادی‌های ضد گیرنده نیکوتینی استیل‌کولین با تخریب کمپلمانی گیرنده‌های پس‌سیناپسی، حاشیه ایمنی پتانسیل صفحه انتهایی را از بین برده‌اند. تداوم دوز بالای پیریدوستیگمین در بیمار اینتوبه علاوه بر برونکوره شدید و پلاگ موکوسی می‌تواند بحران کولینرژیک ایجاد کند.',
    clinicalSummaryEn:
      'A 42-year-old woman with AChR-antibody-positive myasthenia gravis deteriorates after ciprofloxacin therapy into hypercapnic diaphragmatic fatigue (FVC 13 mL/kg, NIF −16 cmH₂O, PaCO₂ 51 mmHg). Complement-mediated lysis of postsynaptic nicotinic ACh receptors collapses the neuromuscular junction safety factor. Continuing high-dose pyridostigmine once intubated floods airways with muscarinic secretions and risks cholinergic depolarizing blockade.',
    telemetryValues: [
      {
        id: 'nif',
        labelFa: 'حداکثر فشار دمی (|NIF|)',
        labelEn: 'Neg Inspiratory Force (|NIF|)',
        value: '16',
        unit: 'cmH₂O',
        reference: '> 30',
        status: 'critical',
      },
      {
        id: 'fvc',
        labelFa: 'ظرفیت حیاتی اجباری (FVC)',
        labelEn: 'Forced Vital Capacity (FVC)',
        value: '13',
        unit: 'mL/kg',
        reference: '> 20',
        status: 'critical',
      },
      {
        id: 'paco2',
        labelFa: 'دی‌اکسیدکربن شریانی (PaCO₂)',
        labelEn: 'Arterial PaCO₂',
        value: '51',
        unit: 'mmHg',
        reference: '35–45',
        status: 'critical',
      },
      {
        id: 'spo2',
        labelFa: 'اشباع اکسیژن (SpO₂)',
        labelEn: 'Arterial SpO₂',
        value: '91',
        unit: '%',
        reference: '94–99',
        status: 'caution',
      },
      {
        id: 'achr_ab',
        labelFa: 'تیتر آنتی‌بادی AChR',
        labelEn: 'AChR Autoantibody Titer',
        value: '28.4',
        unit: 'nmol/L',
        reference: '< 0.5',
        status: 'critical',
      },
      {
        id: 'secretions',
        labelFa: 'وضعیت ترشحات بولبار',
        labelEn: 'Bulbar Airway Clearance',
        value: 'Weak / Pooled',
        unit: '',
        reference: 'Intact',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'مکانیسم اصلی نارسایی تنفسی در بحران میاستنیک چیست و چرا اتکا به پالس‌اکسیمتری (SpO₂ 91%) تا لحظه افت شدید آن یک تله مرگبار است؟',
    interpretationPromptEn:
      'What drives respiratory collapse in myasthenic crisis, and why is waiting for SpO₂ to crash a classic fatal ICU trap?',
    interpretationOptions: [
      {
        id: 'postsynaptic_achr_loss_hypercapnia_first',
        isCorrect: true,
        labelFa:
          'تخریب کمپلمانی گیرنده‌های پس‌سیناپسی AChR (تشدیدشده با فلوروکینولون)؛ نارسایی پمپ دیافراگم با افت FVC (<20) و |NIF| (<30) و هیپرکاپنه رخ می‌دهد درحالی‌که SpO₂ تا لحظه ایست تنفسی نزدیک نرمال می‌ماند',
        labelEn:
          'Complement-mediated postsynaptic AChR destruction (worsened by fluoroquinolones); ventilatory pump failure drops FVC (<20) & |NIF| (<30) with hypercapnia while SpO₂ stays falsely reassuring until arrest',
        rationaleFa:
          'کاملاً درست است. در ضعف عصبی-عضلانی، پارانشیم ریه سالم است؛ بنابراین هیپوکسمی بسیار دیر رخ می‌دهد و معیار طلایی تصمیم‌گیری «قانون ۲۰-۳۰-۴۰» (FVC < 20، |NIF| < 30، PEmax < 40) است.',
        rationaleEn:
          'Precisely correct. Because lung parenchyma is normal, desaturation occurs dangerously late—bedside ventilatory mechanics (the 20-30-40 rule: FVC <20, |NIF| <30, PEmax <40) govern timely airway rescue.',
      },
      {
        id: 'presynaptic_calcium_channel_surplus',
        isCorrect: false,
        labelFa:
          'ترشح بیش از حد استیل‌کولین در انتهای پیش‌سیناپسی که باعث اسپاسم شدید دیافراگم و آلکالوز تنفسی می‌شود',
        labelEn:
          'Excessive presynaptic acetylcholine surge causing diaphragmatic tetany and respiratory alkalosis',
        rationaleFa:
          'نادرست؛ میاستنی گراویس بیماری پس‌سیناپسی کمبود گیرنده AChR است و منجر به هیپوونتیلاسیون هیپرکاپنیک (PaCO₂ 51) می‌شود.',
        rationaleEn:
          'Incorrect. Myasthenia gravis impairs postsynaptic AChR signaling, causing flaccid hypoventilation and rising PaCO₂.',
      },
      {
        id: 'primary_alveolar_fibrosis_shunt',
        isCorrect: false,
        labelFa:
          'فیبروز حاد غشای آلوئولی-مویرگی ناشی از آنتی‌بیوتیک که صرفاً با افزایش FiO₂ و بدون بررسی NIF برطرف می‌شود',
        labelEn:
          'Acute antibiotic-induced alveolar fibrosis corrected simply by raising FiO₂ without monitoring NIF',
        rationaleFa:
          'نادرست؛ اکسیژن کمکی تنها هیپوکسمی را پنهان می‌کند در حالی که احتباس CO₂ به کما و ایست تنفسی می‌انجامد.',
        rationaleEn:
          'Dangerous error. Supplemental oxygen masks worsening hypercapnia until sudden respiratory arrest.',
      },
      {
        id: 'isolated_anxiety_hyperventilation',
        isCorrect: false,
        labelFa:
          'تنگی نفس اضطرابی ساده که با دوز بالای دیازپام و منیزیم سولفات وریدی آرام می‌شود',
        labelEn:
          'Simple anxiety dyspnea best managed with IV benzodiazepines and IV magnesium sulfate',
        rationaleFa:
          'نادرست و مرگبار؛ منیزیم سولفات با مهار کانال‌های کلسیم پیش‌سیناپسی و دیازپام با سرکوب مرکز تنفس، بحران میاستنیک را فاجعه‌بار می‌کنند.',
        rationaleEn:
          'Fatal error. Magnesium blocks presynaptic ACh release and benzodiazepines depress respiratory drive in MG crisis.',
      },
    ],
    strategyPromptFa:
      'کدام بسته درمانی فوری، استاندارد طلایی نجات بیمار در بحران میاستنیک با FVC 13 و NIF −16 است؟',
    strategyPromptEn:
      'Which immediate ICU bundle is the gold standard for myasthenic crisis with FVC 13 mL/kg and NIF −16 cmH₂O?',
    strategyOptions: [
      {
        id: 'elective_intubation_plex_hold_pyridostigmine',
        isCorrect: true,
        labelFa:
          'اینتوباسیون زودهنگام و ایمن (پرهیز از سوکسینیل‌کولین/آمینوگلیکوزید/منیزیم) + شروع فوری پلاسمافرزیس (PLEX) یا IVIG + قطع موقت پیریدوستیگمین حین تهویه مکانیکی',
        labelEn:
          'Early controlled intubation (avoiding succinylcholine, aminoglycosides, fluoroquinolones & Mg²⁺) + urgent PLEX or IVIG + temporarily hold pyridostigmine while ventilated',
        rationaleFa:
          'کاملاً درست است. PLEX سریع‌ترین پاک‌سازی آنتی‌بادی AChR را فراهم می‌کند و تعلیق موقت پیریدوستیگمین حین اینتوباسیون از برونکوره کولینرژیک، پلاگ راه هوایی و برادی‌کاردی جلوگیری می‌کند.',
        rationaleEn:
          'Precisely correct. Urgent PLEX rapidly clears circulating AChR antibodies, while holding pyridostigmine during mechanical ventilation prevents cholinergic bronchorrhea and mucus plugging.',
      },
      {
        id: 'triple_pyridostigmine_plus_high_pulse_steroid_only',
        isCorrect: false,
        labelFa:
          'سه برابر کردن دوز پیریدوستیگمین خوراکی همراه با بولوس ۱ گرمی متیل‌پردنیزولون بدون محافظت راه هوایی',
        labelEn:
          'Triple oral pyridostigmine plus 1 g IV methylprednisolone pulse without securing the airway',
        rationaleFa:
          'نادرست و پرخطر؛ استروئید دوز بالا در روزهای اول می‌تواند «افت پارادوکسال استروئیدی» (Steroid Dip) ایجاد کند و دوز بالای پیریدوستیگمین بحران کولینرژیک و آسپیراسیون می‌آورد.',
        rationaleEn:
          'Hazardous error. High-dose steroids alone precipitate early "steroid dip" worsening, and excessive pyridostigmine causes cholinergic bronchorrhea.',
      },
      {
        id: 'succinylcholine_rsi_and_gentamicin',
        isCorrect: false,
        labelFa:
          'اینتوباسیون سریع با سوکسینیل‌کولین استاندارد و تعویض آنتی‌بیوتیک به جنتامایسین وریدی',
        labelEn:
          'Standard succinylcholine RSI and switching urinary coverage to IV gentamicin',
        rationaleFa:
          'نادرست؛ در میاستنی پاسخ به سوکسینیل‌کولین غیرقابل‌پیش‌بینی (مقاومت و بلوک طولانی فاز II) است و آمینوگلیکوزیدها (جنتامایسین) بلوک NMJ را تشدید می‌کنند.',
        rationaleEn:
          'Unsafe error. MG patients exhibit unpredictable prolonged phase-II block with succinylcholine, and aminoglycosides severely worsen NMJ blockade.',
      },
      {
        id: 'iv_magnesium_and_beta_blocker',
        isCorrect: false,
        labelFa:
          'انفوزیون منیزیم سولفات ۴ گرم و پروپرانولول وریدی برای کنترل تاکی‌کاردی',
        labelEn:
          'Infuse 4 g IV magnesium sulfate and IV propranolol to treat sinus tachycardia',
        rationaleFa:
          'نادرست و مهلک؛ هم منیزیم و هم بتابلوکرها انتقال عصبی-عضلانی را مختل کرده و فلج کامل تنفسی ایجاد می‌کنند.',
        rationaleEn:
          'Lethal error. Both magnesium sulfate and beta-blockers exacerbate neuromuscular transmission failure.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتراسیون حجم پلاسمافرزیس (PLEX) و تعلیق ایمن پیریدوستیگمین حین تهویه',
      modeLabelEn:
        'Therapeutic PLEX Exchange Volume & Ventilated Pyridostigmine Hold Protocol',
      primaryMetricLabelFa: 'نیروی دمی دیافراگم (|NIF|)',
      primaryMetricLabelEn: 'Diaphragmatic Force (|NIF|)',
      primaryMetricShort: '|NIF|',
      primaryMetricUnit: 'cmH₂O',
      primaryMetricDecimals: 0,
      primaryAxisMin: 10,
      primaryAxisMax: 60,
      primaryAxisMid: 35,
      baselinePrimaryMetric: 16,
      secondaryMetricLabelFa: 'شاخص ایمنی ترشحات و NMJ',
      secondaryMetricLabelEn: 'Airway Secretion & NMJ Safety',
      secondaryMetricShort: 'NMJ-Safe',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 30,
      secondaryAxisMax: 100,
      secondaryAxisMid: 65,
      baselineSecondaryMetric: 46,
      clinicalIndexLabelFa: 'گارد بحران کولینرژیک / کوآگولوپاتی PLEX',
      clinicalIndexLabelEn: 'Cholinergic / PLEX Fibrinogen Guard',
      primaryControl: {
        labelFa: 'حجم تعویض پلاسمافرزیس (PLEX)',
        labelEn: 'PLEX Plasma Exchange Volume',
        unit: 'PV',
        min: 0.4,
        max: 2.0,
        step: 0.1,
        initial: 0.5,
        targetMin: 1.0,
        targetMax: 1.5,
        optimal: 1.2,
        decimals: 1,
      },
      secondaryControl: {
        labelFa: 'دوز پیریدوستیگمین حین تهویه',
        labelEn: 'Pyridostigmine Dose (Intubated)',
        unit: 'mg/6h',
        min: 0,
        max: 120,
        step: 10,
        initial: 90,
        targetMin: 0,
        targetMax: 20,
        optimal: 0,
        decimals: 0,
      },
      targetPrimaryMin: 32,
      targetPrimaryMax: 48,
      targetSecondaryMin: 80,
      targetSecondaryMax: 96,
      targetGoalFa:
        'هدف: بازیابی |NIF| به ۳۲ تا ۴۸ cmH₂O با PLEX به‌میزان ۱٫۰ تا ۱٫۵ حجم پلاسما + شاخص ایمنی NMJ بین ۸۰ تا ۹۶٪ با تعلیق/حداقل پیریدوستیگمین (۰ تا ۲۰ mg/6h)',
      targetGoalEn:
        'Target: Restore |NIF| to 32–48 cmH₂O with 1.0–1.5 PV PLEX + maintain NMJ/Airway Safety at 80–96% by holding/minimizing pyridostigmine (0–20 mg/6h)',
      lowPrimaryNoteFa:
        'خطر: نیروی دمی |NIF| همچنان ضعیف (<32 cmH₂O) — حجم پلاسمافرزیس برای پاک‌سازی آنتی‌بادی AChR ناکافی است یا دوز بالای پیریدوستیگمین بلوک دپلاریزان ایجاد کرده است.',
      lowPrimaryNoteEn:
        'Critical: |NIF| remains weak (<32 cmH₂O)—PLEX clearance is insufficient or excess pyridostigmine is causing cholinergic neuromuscular block.',
      targetNoteFa:
        'محدوده بهینه: پاک‌سازی مؤثر آنتی‌بادی AChR، بازگشت قدرت دیافراگم و راه‌هوایی خشک و عاری از بحران کولینرژیک.',
      targetNoteEn:
        'Optimal Window: Effective AChR-Ab clearance, recovered diaphragmatic inspiratory force, and dry secretions free of cholinergic crisis.',
      highPrimaryNoteFa:
        'هشدار: پاک‌سازی بیش‌ازحد پلاسما (>1.5 PV) موجب افت فیبرینوژن، کوآگولوپاتی رقیق‌شدگی و ناپایداری همودینامیک می‌شود.',
      highPrimaryNoteEn:
        'Hazard: Excessive plasma exchange (>1.5 PV) depletes fibrinogen, causing dilutional coagulopathy and hypotension.',
      lowSecondaryNoteFa:
        'خطر: شاخص ایمنی NMJ زیر ۸۰٪ — تداوم پیریدوستیگمین >20 mg/6h حین تهویه مکانیکی برونکوره شدید، اسپاسم برونش و بحران کولینرژیک ایجاد کرده است.',
      lowSecondaryNoteEn:
        'Hazard: Airway/NMJ Safety <80%—continuing pyridostigmine >20 mg/6h during ventilation triggers muscarinic bronchorrhea and mucus plugging.',
      highSecondaryNoteFa:
        'هشدار: تعادل دوز نیازمند بازبینی بالینی است.',
      highSecondaryNoteEn: 'Caution: Re-check titration balance.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر کوآگولوپاتی/افت فیبرینوژن PLEX (>1.6 PV) یا برونکوره کولینرژیک پیریدوستیگمین (>30 mg/6h)!',
      extraHazardNoteEn:
        'Critical Hazard: Risk of PLEX dilutional coagulopathy (>1.6 PV) or pyridostigmine cholinergic bronchorrhea (>30 mg/6h)!',
    },
    reassessmentPromptFa:
      'کدام گام بالینی پیش از اکستوباسیون و جداسازی از ونتیلاتور در بیمار بحران میاستنیک ضروری است؟',
    reassessmentPromptEn:
      'Which bedside verification is mandatory before extubating a stabilized myasthenic crisis patient?',
    reassessmentOptions: [
      {
        id: 'verify_fvc_nif_resume_low_pyridostigmine_check_fibrinogen',
        isCorrect: true,
        labelFa:
          'تأیید پایدار FVC > 20 mL/kg، |NIF| > 30 cmH₂O و سرفه مؤثر در آزمون تنفس خودبه‌خودی (SBT) + پایش فیبرینوژن/کلسیم پس از PLEX + شروع مجدد تدریجی پیریدوستیگمین درست پیش از اکستوباسیون',
        labelEn:
          'Confirm sustained FVC >20 mL/kg, |NIF| >30 cmH₂O, and strong cough on SBT + verify post-PLEX fibrinogen/iCa²⁺ + cautiously restart pyridostigmine just prior to extubation',
        rationaleFa:
          'کاملاً درست است. ارزیابی مکانیک تنفسی و قدرت بولبار پیش از اکستوباسیون مانع ری‌اینتوباسیون پرخطر می‌شود و پایش فیبرینوژن/کلسیم یونیزه ایمنی جلسات PLEX را تضمین می‌کند.',
        rationaleEn:
          'Precisely correct. Confirming sustained FVC/NIF and bulbar cough prevents failed extubation, while checking fibrinogen/iCa²⁺ safeguards repeated PLEX sessions.',
      },
      {
        id: 'give_ivig_immediately_before_next_plex',
        isCorrect: false,
        labelFa:
          'تزریق IVIG بلافاصله پیش از جلسه بعدی پلاسمافرزیس جهت هم‌افزایی دوگانه',
        labelEn:
          'Infuse IVIG immediately prior to the next PLEX session for synergistic stacking',
        rationaleFa:
          'نادرست؛ پلاسمافرزیس بلافاصله IVIG تزریق‌شده را از گردش خون شستشو داده و بی‌اثر می‌کند.',
        rationaleEn:
          'Ineffective error. Performing PLEX after IVIG washes out the infused immunoglobulin.',
      },
      {
        id: 'extubate_on_spo2_only_while_fvc_14',
        isCorrect: false,
        labelFa:
          'اکستوباسیون صرفاً بر اساس SpO₂ 97% با وجود FVC 14 mL/kg و عدم توانایی بالا نگه داشتن سر',
        labelEn:
          'Extubate based solely on SpO₂ 97% despite FVC 14 mL/kg and persistent neck-flexor weakness',
        rationaleFa:
          'نادرست؛ ضعف فلکسورهای گردن با ضعف دیافراگم همبستگی مستقیم دارد و اکستوباسیون زودرس به ایست تنفسی می‌انجامد.',
        rationaleEn:
          'Dangerous error. Neck-flexor weakness tightly tracks diaphragmatic fatigue and predicts immediate post-extubation failure.',
      },
      {
        id: 'resume_ciprofloxacin_for_uti',
        isCorrect: false,
        labelFa:
          'ادامه سیپروفلوکساسین به مدت ۷ روز پس از اکستوباسیون برای تکمیل دوره عفونت ادراری',
        labelEn:
          'Resume ciprofloxacin for 7 days post-extubation to finish UTI treatment',
        rationaleFa:
          'نادرست؛ فلوروکینولون‌ها دارای هشدار جعبه سیاه در میاستنی گراویس هستند و بحران را بلافاصله برمی‌گردانند.',
        rationaleEn:
          'Contraindicated. Fluoroquinolones carry a boxed warning in MG and will rapidly trigger relapse.',
      },
    ],
    pearlFa:
      'مروارید بالینی اتصال عصبی-عضلانی: در بحران میاستنیک «پالس‌اکسیمتری دیر هشدار می‌دهد»—بر اساس قانون ۲۰-۳۰-۴۰ (FVC < 20، |NIF| < 30) زود اینتوبه کنید، حین تهویه مکانیکی پیریدوستیگمین را موقتاً قطع کنید تا برونکوره کولینرژیک ایجاد نشود، و هرگز از فلوروکینولون، آمینوگلیکوزید یا منیزیم استفاده نکنید.',
    pearlEn:
      'Neuromuscular Junction Pearl: Pulse oximetry fails late in myasthenic crisis—use the 20-30-40 rule (FVC <20, |NIF| <30) for early airway protection, hold pyridostigmine while intubated to prevent cholinergic bronchorrhea, and never administer fluoroquinolones, aminoglycosides, or magnesium.',
  },

  gbs_diaphragmatic_dysautonomia: {
    id: 'gbs_diaphragmatic_dysautonomia',
    code: 'NM-02',
    index: 1,
    category: 'peripheral_neuropathy',
    primarySystem: 'nervous',
    targetAnatomyId: 'neuron_axon',
    targetScale: 'micro',
    titleFa:
      'سندرم گیلن‌باره (AIDP) با نارسایی دیافراگم و دیس‌اتونومی شدید — IVIG و گارد شوک اتونومیک (FVC 16 · BP 210↔74)',
    titleEn:
      'Guillain-Barré Syndrome (AIDP) Diaphragmatic Failure & Severe Dysautonomia — IVIG & Autonomic Guard (FVC 16, BP 210↔74)',
    subtitleFa:
      'ایمونومدولاسیون IVIG (0.4 g/kg/d) + مهار کوتاه‌اثر نوسان فشار اتونومیک بدون سوکسینیل‌کولین (هایپرکالمی) یا ضد‌فشار طولانی‌اثر',
    subtitleEn:
      'IVIG (0.4 g/kg/d) + Ultra-Short-Acting Autonomic BP Titration Avoiding Succinylcholine Hyperkalemia & Long-Acting Collapse',
    patientProfileFa:
      'مرد ۳۴ ساله · ۲ هفته پس از گاستروانتریت کامپیلوباکتر · ضعف بالارونده بدون رفلکس (آرفلکسی) · CSF پروتئین 168 / WBC 2 · FVC 16 · نوسان BP 210/115 تا 74/42',
    patientProfileEn:
      '34yo Male · 2 Weeks Post-Campylobacter · Ascending Areflexic Weakness · CSF Protein 168 / WBC 2 · FVC 16 · Labile BP 210/115 ↔ 74/42',
    clinicalSummaryFa:
      'بیمار ۳۴ ساله دو هفته پس از اسهال حاد دچار ضعف پیشرونده بالارونده اندام‌ها، آرفلکسی، افت سریع ظرفیت حیاتی (FVC 16 mL/kg) و تفکیک آلبومینوسیتولوژیک در مایع مغزی-نخاعی شده است. هم‌زمان، دمیلیناسیون رشته‌های بارورسپتور اتونومیک باعث جهش‌های فشار خون تا 210/115 و سپس افت ناگهانی فشار به 74/42 همراه با مکث‌های سینوسی شده است. در این بیماران، گیرنده‌های ACh خارج‌اتصالی ناشی از دنرواسیون باعث می‌شود سوکسینیل‌کولین یک موج مهلک پتاسیم و ایست قلبی ایجاد کند.',
    clinicalSummaryEn:
      'A 34-year-old man develops ascending areflexic paralysis 2 weeks after Campylobacter enteritis with CSF albuminocytologic dissociation (protein 168 mg/dL, WBC 2) and rapidly dropping FVC (16 mL/kg). Demyelination of autonomic baroreflex afferents causes violent BP swings (210/115 ↔ 74/42 mmHg) and sinus pauses. Extrajunctional AChR upregulation makes succinylcholine lethal via massive hyperkalemic cardiac arrest.',
    telemetryValues: [
      {
        id: 'fvc_gbs',
        labelFa: 'ظرفیت حیاتی (FVC)',
        labelEn: 'Forced Vital Capacity (FVC)',
        value: '16',
        unit: 'mL/kg',
        reference: '> 20',
        status: 'critical',
      },
      {
        id: 'bp_swing',
        labelFa: 'نوسان فشار اتونومیک',
        labelEn: 'Autonomic BP Lability',
        value: '210↔74',
        unit: 'mmHg',
        reference: 'Stable',
        status: 'critical',
      },
      {
        id: 'map_gbs',
        labelFa: 'فشار متوسط شریانی (MAP)',
        labelEn: 'Mean Arterial Pressure',
        value: '128',
        unit: 'mmHg',
        reference: '78–98',
        status: 'critical',
      },
      {
        id: 'nif_gbs',
        labelFa: 'فشار دمی منفی (|NIF|)',
        labelEn: 'Neg Inspiratory Force',
        value: '21',
        unit: 'cmH₂O',
        reference: '> 30',
        status: 'critical',
      },
      {
        id: 'csf_prot',
        labelFa: 'پروتئین / گلبول سفید CSF',
        labelEn: 'CSF Protein / WBC',
        value: '168 / 2',
        unit: 'mg/dL',
        reference: '< 45 / < 5',
        status: 'caution',
      },
      {
        id: 'rhythm_gbs',
        labelFa: 'پایش ریتم اتونومیک',
        labelEn: 'Autonomic ECG Telemetry',
        value: 'Sinus Pauses',
        unit: '',
        reference: 'NSR',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'چرا تجویز سوکسینیل‌کولین هنگام اینتوباسیون یا استفاده از ضدفشارهای طولانی‌اثر (مثل هیدرالازین/کلونیدین) در سندرم گیلن‌باره فاجعه‌بار است؟',
    interpretationPromptEn:
      'Why are succinylcholine during intubation and long-acting antihypertensives (e.g., hydralazine/clonidine) catastrophic in severe GBS?',
    interpretationOptions: [
      {
        id: 'denervation_hyperkalemia_and_autonomic_rebound_collapse',
        isCorrect: true,
        labelFa:
          'دنرواسیون عضلانی باعث افزایش گیرنده‌های ACh خارج‌اتصالی و هایپرکالمی برق‌آسا با سوکسینیل‌کولین می‌شود؛ همچنین در دیس‌اتونومی، ضدفشار طولانی‌اثر هنگام تغییر فاز به هیپوتانسیون باعث شوک و آسیستول غیرقابل‌کنترل می‌گردد',
        labelEn:
          'Denervation upregulates extrajunctional AChRs causing lethal succinylcholine hyperkalemic arrest, while long-acting antihypertensives precipitate uncorrectable shock/asystole when autonomic tone swings low',
        rationaleFa:
          'کاملاً درست است. در گیلن‌باره برای RSI باید از روکورونیوم (غیر دپلاریزان) یا اینتوباسیون بیدار استفاده شود و برای نوسان فشار تنها از داروهای فوق‌کوتاه‌اثر تیترپذیر (نیکاردیپین/اسمولول) با سقف محافظه‌کارانه استفاده گردد.',
        rationaleEn:
          'Precisely correct. Non-depolarizing RSI (rocuronium) avoids hyperkalemic arrest, and ultra-short-acting titratable infusions protect against abrupt autonomic hypotension.',
      },
      {
        id: 'succinylcholine_cures_demyelination',
        isCorrect: false,
        labelFa:
          'سوکسینیل‌کولین کاملاً بی‌خطر است و ضدفشارهای طولانی‌اثر بهترین راه رساندن فشار به 90/60 هستند',
        labelEn:
          'Succinylcholine is safe in GBS and long-acting vasodilators targeting BP 90/60 stabilize baroreceptors',
        rationaleFa:
          'نادرست و مرگبار؛ سوکسینیل‌کولین در نوروپاتی دنرواسیونی ممنوع مطلق است و افت فشار تا 90/60 در دیس‌اتونومی منجر به ایست قلبی می‌شود.',
        rationaleEn:
          'Lethal error. Succinylcholine is strictly contraindicated in denervating neuropathies and aggressive BP lowering triggers cardiovascular collapse.',
      },
      {
        id: 'oral_steroids_first_line_for_gbs',
        isCorrect: false,
        labelFa:
          'کورتیکواستروئید خوراکی یا وریدی خط اول درمان گیلن‌باره است و نیازی به IVIG یا PLEX نیست',
        labelEn:
          'High-dose IV corticosteroids alone are first-line therapy for GBS, making IVIG unnecessary',
        rationaleFa:
          'نادرست؛ کارآزمایی‌های بالینی نشان داده‌اند که استروئیدها به تنهایی در GBS بی‌اثر (و حتی مضر) هستند؛ تنها IVIG یا PLEX مؤثرند.',
        rationaleEn:
          'Evidence-based error. Corticosteroids alone have no benefit (and may worsen outcomes) in GBS; IVIG or PLEX are the only proven disease-modifying therapies.',
      },
      {
        id: 'csf_protein_rules_out_neuropathy',
        isCorrect: false,
        labelFa:
          'بالا بودن پروتئین CSF با گلبول سفید ۲ نشانه مننژیت چرکی است نه گیلن‌باره',
        labelEn:
          'High CSF protein with WBC 2 indicates bacterial meningitis rather than Guillain-Barré syndrome',
        rationaleFa:
          'نادرست؛ تفکیک آلبومینوسیتولوژیک (پروتئین بالا با WBC < 5) نشانه کلاسیک التهاب ریشه‌های عصبی در GBS است.',
        rationaleEn:
          'Incorrect. Albuminocytologic dissociation (elevated protein with normal WBC) is the classic hallmark of GBS.',
      },
    ],
    strategyPromptFa:
      'کدام بسته درمانی استاندارد طلایی برای مهار هم‌زمان دمیلیناسیون عصبی، راه‌هوایی و دیس‌اتونومی گیلن‌باره است؟',
    strategyPromptEn:
      'Which ICU bundle is the gold standard to stabilize demyelination, airway fatigue, and autonomic swings in GBS?',
    strategyOptions: [
      {
        id: 'ivig_rocuronium_airway_short_acting_bp',
        isCorrect: true,
        labelFa:
          'محافظت زودهنگام راه‌هوایی با روکورونیوم (بدون سوکسینیل‌کولین) + IVIG با دوز 0.4 g/kg/day (برای ۵ روز) + کنترل ملایم و کوتاه‌اثر فشار خون (سقف SBP 135–155) + آماده‌باش پیسینگ/آتروپین برای مکث سینوسی',
        labelEn:
          'Early airway protection with rocuronium (zero succinylcholine) + IVIG 0.4 g/kg/day (×5d) + cautious short-acting BP ceiling (SBP 135–155) + atropine/pacing readiness for vagal pauses',
        rationaleFa:
          'کاملاً درست است. IVIG (یا PLEX) پاسخ ایمنی ضد گانگلیوزید را مهار می‌کند، دوز 0.4 g/kg/day از هایپرویسکوزیتی و ترومبوز پیشگیری می‌کند و سقف ملایم SBP 135–155 مانع سقوط ناگهانی فشار اتونومیک می‌شود.',
        rationaleEn:
          'Precisely correct. IVIG 0.4 g/kg/day halts anti-ganglioside demyelination without osmotic/thrombotic overload, while a conservative SBP 135–155 ceiling prevents autonomic rebound shock.',
      },
      {
        id: 'methylprednisolone_pulse_and_oral_clonidine',
        isCorrect: false,
        labelFa:
          'پالس متیل‌پردنیزولون ۱ گرم + کلونیدین خوراکی جهت پایین آوردن سریع فشار زیر 110 mmHg',
        labelEn:
          'IV methylprednisolone 1 g pulse plus oral clonidine to drive SBP rapidly below 110 mmHg',
        rationaleFa:
          'نادرست؛ استروئید در GBS بی‌اثر است و کلونیدین طولانی‌اثر باعث برادی‌کاردی شدید و کلاپس فشار خون در چرخه دیس‌اتونومی می‌شود.',
        rationaleEn:
          'Harmful error. Steroids fail in GBS and clonidine precipitates profound bradycardia and refractory hypotension.',
      },
      {
        id: 'double_dose_ivig_plus_simultaneous_plex',
        isCorrect: false,
        labelFa:
          'تزریق دو برابر دوز IVIG (0.8 g/kg/day) همراه با پلاسمافرزیس هم‌زمان جهت اثر سریع‌تر',
        labelEn:
          'Double-dose IVIG (0.8 g/kg/day) combined simultaneously with daily PLEX',
        rationaleFa:
          'نادرست؛ دوز بالای IVIG خطر ترومبوز، سکته و نارسایی حاد کلیه اسموتیک دارد و ترکیب هم‌زمان با PLEX برتری نداشته و IVIG را می‌شوید.',
        rationaleEn:
          'Hazardous error. Excessive IVIG rates risk thromboembolism/AKI, and PLEX following IVIG simply removes the infused IgG.',
      },
      {
        id: 'delay_intubation_until_cyanosis',
        isCorrect: false,
        labelFa:
          'صبر کردن تا افت SpO₂ زیر ۸۰٪ و سپس اینتوباسیون اورژانسی با سوکسینیل‌کولین',
        labelEn:
          'Defer intubation until SpO₂ drops below 80%, then intubate emergently with succinylcholine',
        rationaleFa:
          'نادرست و فاجعه‌بار؛ هم تأخیر در اینتوباسیون و هم سوکسینیل‌کولین در GBS مرگبارند.',
        rationaleEn:
          'Catastrophic error. Waiting for cyanosis and using succinylcholine causes hyperkalemic anoxic arrest.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتراسیون نرخ ایمونومدولاسیون IVIG و سقف کوتاه‌اثر فشار اتونومیک (SBP)',
      modeLabelEn:
        'IVIG Immunomodulation Dosing & Short-Acting Autonomic SBP Ceiling Protocol',
      primaryMetricLabelFa: 'ظرفیت حیاتی پیش‌بینی‌شده (FVC)',
      primaryMetricLabelEn: 'Predicted Vital Capacity (FVC)',
      primaryMetricShort: 'FVC',
      primaryMetricUnit: 'mL/kg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 10,
      primaryAxisMax: 42,
      primaryAxisMid: 26,
      baselinePrimaryMetric: 16,
      secondaryMetricLabelFa: 'ثبات فشار اتونومیک (MAP)',
      secondaryMetricLabelEn: 'Autonomic MAP Stability',
      secondaryMetricShort: 'MAP',
      secondaryMetricUnit: 'mmHg',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 55,
      secondaryAxisMax: 150,
      secondaryAxisMid: 102,
      baselineSecondaryMetric: 128,
      clinicalIndexLabelFa: 'گارد هایپرویسکوزیتی IVIG / سقوط اتونومیک',
      clinicalIndexLabelEn: 'IVIG Viscosity / Autonomic Swing Guard',
      primaryControl: {
        labelFa: 'نرخ تزریق IVIG روزانه',
        labelEn: 'Daily IVIG Dose Rate',
        unit: 'g/kg/d',
        min: 0.1,
        max: 0.8,
        step: 0.05,
        initial: 0.15,
        targetMin: 0.35,
        targetMax: 0.45,
        optimal: 0.4,
        decimals: 2,
      },
      secondaryControl: {
        labelFa: 'سقف کوتاه‌اثر فشار اتونومیک (SBP)',
        labelEn: 'Short-Acting Autonomic SBP Target',
        unit: 'mmHg',
        min: 95,
        max: 200,
        step: 5,
        initial: 190,
        targetMin: 135,
        targetMax: 155,
        optimal: 145,
        decimals: 0,
      },
      targetPrimaryMin: 24,
      targetPrimaryMax: 34,
      targetSecondaryMin: 78,
      targetSecondaryMax: 98,
      targetGoalFa:
        'هدف: بازیابی FVC به ۲۴ تا ۳۴ mL/kg با IVIG ۰٫۳۵ تا ۰٫۴۵ g/kg/d + تثبیت MAP در ۷۸ تا ۹۸ mmHg با سقف ملایم SBP ۱۳۵ تا ۱۵۵ mmHg',
      targetGoalEn:
        'Target: Restore FVC to 24–34 mL/kg with IVIG 0.35–0.45 g/kg/d + stabilize MAP at 78–98 mmHg via cautious SBP ceiling 135–155 mmHg',
      lowPrimaryNoteFa:
        'خطر: ظرفیت حیاتی زیر ۲۴ mL/kg — دوز IVIG برای مهار دمیلیناسیون ناکافی است یا افت فشار اتونومیک (<125) یا هایپرویسکوزیتی (>0.55) روند بهبود را مختل کرده است.',
      lowPrimaryNoteEn:
        'Critical: FVC <24 mL/kg—sub-therapeutic IVIG dosing, autonomic hypotension (<125), or IVIG hyperviscosity (>0.55) is stalling neural recovery.',
      targetNoteFa:
        'محدوده بهینه: توقف پیشروی دمیلیناسیون آکسونی، ثبات همودینامیک اتونومیک و ایمنی کلیوی-ترومبوتیک کامل.',
      targetNoteEn:
        'Optimal Window: Halted axonal/myelin injury, buffered autonomic MAP stability, and zero IVIG thrombotic/renal toxicity.',
      highPrimaryNoteFa:
        'هشدار: نرخ بیش‌ازحد تزریق IVIG خطر ترومبوز عروقی و آسیب کلیوی اسموتیک را افزایش می‌دهد.',
      highPrimaryNoteEn:
        'Hazard: Excessive IVIG infusion rate risks arterial/venous thrombosis and osmotic AKI.',
      lowSecondaryNoteFa:
        'خطر: MAP زیر ۷۸ mmHg — کاهش تهاجمی فشار (<125 mmHg) در دیس‌اتونومی GBS باعث سقوط ناگهانی فشار خون، ایسکمی ساقه مغز و مکث سینوسی می‌شود.',
      lowSecondaryNoteEn:
        'Critical: MAP <78 mmHg—over-aggressive BP lowering (<125 mmHg) in GBS dysautonomia triggers abrupt hypotension and vagal arrest.',
      highSecondaryNoteFa:
        'خطر: MAP بالای ۹۸ mmHg — طوفان سمپاتیک اتونومیک مهار نشده و خطر خونریزی مغزی و ادم ریوی نوروژنیک وجود دارد.',
      highSecondaryNoteEn:
        'Critical: MAP >98 mmHg—uncontrolled sympathetic surge risks hemorrhagic stroke and neurogenic pulmonary edema.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر ترومبوز/آسیب کلیوی IVIG (>0.55 g/kg/d) یا کلاپس اتونومیک (SBP < 125) یا بحران فشار خون (>165)!',
      extraHazardNoteEn:
        'Critical Hazard: Risk of IVIG thrombosis/AKI (>0.55 g/kg/d), autonomic collapse (SBP <125), or hypertensive crisis (>165)!',
    },
    reassessmentPromptFa:
      'کدام اقدام پایش و مراقبت حیاتی در ICU برای جلوگیری از مرگ ناگهانی بیماران گیلن‌باره حین ساکشن و بستری الزامی است؟',
    reassessmentPromptEn:
      'Which mandatory ICU bedside safeguard prevents sudden death during routine care in severe GBS?',
    reassessmentOptions: [
      {
        id: 'telemetry_atropine_suction_dvt_prophylaxis_serial_fvc',
        isCorrect: true,
        labelFa:
          'پایش مداوم تله‌متری قلبی + پره‌اکسیژناسیون و آماده‌باش آتروپین/پیسینگ پیش از ساکشن تراشه (جلوگیری از آسیستول واگال) + پروفیلاکسی DVT و چک سریالی کراتینین/الکترولیت حین IVIG',
        labelEn:
          'Continuous ECG telemetry + pre-oxygenation and bedside atropine/pacing readiness prior to tracheal suctioning (vagal asystole guard) + DVT prophylaxis and serial renal/Na⁺ checks during IVIG',
        rationaleFa:
          'کاملاً درست است. ساکشن تراشه در دیس‌اتونومی GBS محرک کلاسیک رفلکس واگال و آسیستول ناگهانی است و بی‌حرکتی + IVIG خطر آمبولی ریه و هایپوناترمی کاذب/واقعی را بالا می‌برد.',
        rationaleEn:
          'Precisely correct. Endotracheal suctioning commonly provokes vagal asystole in GBS dysautonomia, and immobilization plus IVIG mandates DVT prophylaxis and renal/sodium monitoring.',
      },
      {
        id: 'stop_telemetry_once_ivig_started',
        isCorrect: false,
        labelFa:
          'قطع مانیتورینگ ECG و انتقال به بخش عمومی ۲ ساعت پس از شروع اولین دوز IVIG',
        labelEn:
          'Discontinue cardiac telemetry and transfer to general ward 2 hours after starting IVIG',
        rationaleFa:
          'نادرست و خطرناک؛ دیس‌اتونومی و خطر آریتمی/آسیستول ممکن است تا هفته‌ها و حتی در فاز شروع بهبودی تداوم یابد.',
        rationaleEn:
          'Unsafe error. Life-threatening dysautonomia and asystole persist throughout the acute phase despite IVIG initiation.',
      },
      {
        id: 'deep_suction_without_preoxygenation',
        isCorrect: false,
        labelFa:
          'ساکشن عمیق و طولانی تراشه بدون پره‌اکسیژناسیون و تجویز بتابلوکر طولانی‌اثر برای مکث سینوسی',
        labelEn:
          'Prolonged deep suctioning without pre-oxygenation plus long-acting beta-blocker for sinus pauses',
        rationaleFa:
          'نادرست و مرگبار؛ هیپوکسی حین ساکشن و بتابلوکر طولانی‌اثر باعث آسیستول کامل می‌شوند.',
        rationaleEn:
          'Fatal error. Suction hypoxia combined with beta-blockade precipitates complete vagal cardiac arrest.',
      },
      {
        id: 'withhold_dvt_prophylaxis_due_to_csf',
        isCorrect: false,
        labelFa:
          'عدم تجویز پروفیلاکسی DVT (هپارین زیرجلدی یا جوراب پنوماتیک) به دلیل انجام پونکسیون کمری',
        labelEn:
          'Withhold all pharmacologic and mechanical DVT prophylaxis indefinitely after diagnostic LP',
        rationaleFa:
          'نادرست؛ آمبولی ریه یکی از علل اصلی مرگ قابل‌پیشگیری در بیماران بی‌حرکت GBS است و پروفیلاکسی مکانیکی فوری و دارویی پس از ایمن‌شدن LP حیاتی است.',
        rationaleEn:
          'Harmful error. Pulmonary embolism is a leading preventable cause of death in immobilized GBS patients.',
      },
    ],
    pearlFa:
      'مروارید بالینی گیلن‌باره: هرگز در GBS سوکسینیل‌کولین تزریق نکنید (هایپرکالمی دنرواسیونی) و استروئید خط اول نیست. دوز استاندارد IVIG برابر 0.4 g/kg/day است و فشار اتونومیک را تنها با داروهای فوق‌کوتاه‌اثر و سقف محافظه‌کارانه مهار کنید تا در چرخش واگال دچار آسیستول نشود.',
    pearlEn:
      'GBS Critical Care Pearl: Never use succinylcholine (denervation hyperkalemia) and never treat with steroids alone. Give IVIG 0.4 g/kg/day, buffer labile autonomic BP gently with ultra-short-acting infusions, and guard every tracheal suction against vagal asystole.',
  },

  cervical_sci_neurogenic_shock: {
    id: 'cervical_sci_neurogenic_shock',
    code: 'NM-03',
    index: 2,
    category: 'spinal_autonomic',
    primarySystem: 'nervous',
    targetAnatomyId: 'spinal_cord_nerves',
    targetScale: 'meso',
    titleFa:
      'آسیب حاد نخاع گردنی (C5 ASIA-A) و شوک نوروژنیک — حفظ MAP 85–90 و پرفیوژن نخاع (MAP 53 · HR 44)',
    titleEn:
      'Acute Cervical Spinal Cord Injury (C5) & Neurogenic Shock — MAP 85–90 Spinal Perfusion Protocol (MAP 53, HR 44)',
    subtitleFa:
      'نوراپی‌نفرین (آلفا-۱ + بتا-۱) برای SCPP ≥ 68 و شکستن برادی‌کاردی واگال بدون اضافه‌بار مایع و ادم ریوی/نخاعی',
    subtitleEn:
      'Norepinephrine (α₁+β₁) Targeting MAP 85–90 & Vagal Bradycardia Rescue Without Fluid-Overload Cord/Pulmonary Edema',
    patientProfileFa:
      'مرد ۲۷ ساله · شیرجه در آب کم‌عمق · شکستگی مهره C5 · تتراپلژی · اندام‌های گرم و خشک · BP 74/42 (MAP 53) · HR 44 bpm · SpO₂ 94%',
    patientProfileEn:
      '27yo Male · Shallow-Water Diving Injury · C5 Fracture · Tetraplegia · Warm Pink Skin · BP 74/42 (MAP 53) · HR 44 bpm · SpO₂ 94%',
    clinicalSummaryFa:
      'مرد ۲۷ ساله پس از شیرجه در آب کم‌عمق دچار شکستگی مهره C5 و آسیب کامل نخاع گردنی شده است. پس از رد خونریزی داخلی در FAST و سی‌تی‌اسکن، بیمار دارای فشار خون 74/42 (MAP 53)، ضربان قلب ۴۴ و پوست گرم و خشک است (شوک نوروژنیک). قطع مسیرهای سمپاتیک نزولی بالای سطح T6 باعث وازودیلاتاسیون وسیع و حذف تحریک رشته‌های تسریع‌کننده قلبی (T1–T4) با غلبه مطلق عصب واگ شده است. حفظ MAP در محدوده 85–90 mmHg برای نجات پنومبرای ایسکمیک نخاع حیاتی است.',
    clinicalSummaryEn:
      'A 27-year-old man sustains a C5 cervical fracture with tetraplegia after a diving accident. With hemorrhage excluded on trauma imaging, he presents warm and vasodilated with BP 74/42 (MAP 53) and HR 44 bpm—classic neurogenic shock. Descending sympathetic disruption above T6 abolishes vasomotor tone and T1–T4 cardiac accelerator input, leaving unopposed vagal bradycardia. Sustaining MAP 85–90 mmHg is essential to preserve the ischemic spinal cord penumbra.',
    telemetryValues: [
      {
        id: 'map_sci',
        labelFa: 'فشار متوسط شریانی (MAP)',
        labelEn: 'Systemic MAP',
        value: '53',
        unit: 'mmHg',
        reference: '84–92',
        status: 'critical',
      },
      {
        id: 'scpp',
        labelFa: 'فشار پرفیوژن نخاع (SCPP)',
        labelEn: 'Spinal Cord Perfusion (SCPP)',
        value: '41',
        unit: 'mmHg',
        reference: '68–78',
        status: 'critical',
      },
      {
        id: 'hr_sci',
        labelFa: 'ضربان قلب واگال (HR)',
        labelEn: 'Vagal Heart Rate (HR)',
        value: '44',
        unit: 'bpm',
        reference: '62–88',
        status: 'critical',
      },
      {
        id: 'skin_perf',
        labelFa: 'پرفیوژن پوستی اندام‌ها',
        labelEn: 'Peripheral Skin Exam',
        value: 'Warm / Pink',
        unit: '',
        reference: 'Distributive',
        status: 'caution',
      },
      {
        id: 'spo2_sci',
        labelFa: 'اشباع اکسیژن (SpO₂)',
        labelEn: 'Arterial SpO₂',
        value: '94',
        unit: '%',
        reference: '> 94',
        status: 'normal',
      },
      {
        id: 'level_sci',
        labelFa: 'سطح آسیب عصبی',
        labelEn: 'Neurologic Injury Level',
        value: 'C5 ASIA-A',
        unit: '',
        reference: 'Above T6',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'چه تفاوت فیزیولوژیک کلیدی بین «شوک نوروژنیک» در آسیب C5 و «شوک هموراژیک» وجود دارد و چرا فنیل‌افرین خالص انتخاب نامناسبی برای آسیب گردنی است؟',
    interpretationPromptEn:
      'How does cervical (C5) neurogenic shock differ physiologically from hemorrhagic shock, and why is pure phenylephrine suboptimal here?',
    interpretationOptions: [
      {
        id: 'sympathetic_t1_t6_loss_warm_bradycardia_phenylephrine_worsens_hr',
        isCorrect: true,
        labelFa:
          'قطع رشته‌های سمپاتیک بالای T6 و اعصاب تسریع‌کننده قلبی (T1–T4) باعث افت فشار با پوست گرم و برادی‌کاردی (HR 44) می‌شود؛ فنیل‌افرین خالص (α₁ محض) با رفلکس بارورسپتور برادی‌کاردی را تشدید و برون‌ده را بدتر می‌کند',
        labelEn:
          'Loss of T1–T6 sympathetic vasomotor and cardiac accelerator outflow causes warm distributive hypotension with vagal bradycardia (HR 44); pure α₁ phenylephrine worsens reflex bradycardia',
        rationaleFa:
          'کاملاً درست است. در آسیب گردنی و توراسیک فوقانی (بالای T6)، به وازوپرسوری با هر دو اثر α₁ (تنگ‌کننده عروق) و β₁ (کرونوتروپ/اینوتروپ) یعنی نوراپی‌نفرین نیاز است.',
        rationaleEn:
          'Precisely correct. Cervical and upper thoracic (above T6) SCI requires combined α₁ vasoconstriction and β₁ chronotropic support—making norepinephrine the agent of choice.',
      },
      {
        id: 'neurogenic_shock_is_cold_tachycardic_vasoconstricted',
        isCorrect: false,
        labelFa:
          'شوک نوروژنیک با پوست سرد، تعریق شدید و تاکی‌کاردی 145 مشخص می‌شود و صرفاً با ۵ لیتر سرم نمکی درمان می‌گردد',
        labelEn:
          'Neurogenic shock presents with cold clammy skin and HR 145, cured solely by 5 L rapid crystalloid boluses',
        rationaleFa:
          'نادرست؛ پوست سرد و تاکی‌کاردی ویژگی شوک هموراژیک است و تزریق ۵ لیتر سرم در شوک نوروژنیک بدون وازوپرسور باعث ادم ریوی حاد و ادم نخاعی می‌شود.',
        rationaleEn:
          'Incorrect. Cold tachycardic shock is hemorrhagic; flooding neurogenic shock with 5 L crystalloid causes pulmonary and spinal cord edema.',
      },
      {
        id: 'spinal_shock_means_hypotension',
        isCorrect: false,
        labelFa:
          'شوک نوروژنیک و شوک نخاعی (Spinal Shock) یکسان هستند و هدف MAP برای پیشگیری از خونریزی باید زیر 60 mmHg باشد',
        labelEn:
          'Neurogenic shock and spinal shock are identical, and MAP should be kept below 60 mmHg to limit cord swelling',
        rationaleFa:
          'نادرست؛ شوک نخاعی (Spinal Shock) به آرفلکسی موقت زیر سطح آسیب گفته می‌شود و پایین نگه داشتن MAP زیر 60 باعث انفارکتوس ثانویه نخاع می‌شود.',
        rationaleEn:
          'Critical error. Spinal shock is transient areflexia below the lesion; allowing MAP <60 mmHg causes devastating secondary ischemic cord necrosis.',
      },
      {
        id: 'parasympathetic_nerves_originate_t1_t4',
        isCorrect: false,
        labelFa:
          'آسیب C5 عصب واگ (کرانیال X) را قطع می‌کند و موجب تاکی‌کاردی مقاوم به درمان می‌گردد',
        labelEn:
          'C5 injury severs the vagus nerve (CN X), leaving unopposed sympathetic tachycardia',
        rationaleFa:
          'نادرست؛ عصب واگ مستقیماً از ساقه مغز خارج می‌شود و در آسیب C5 کاملاً سالم می‌ماند، در نتیجه غلبه واگال باعث برادی‌کاردی 44 می‌شود.',
        rationaleEn:
          'Anatomically reversed. The vagus nerve exits the brainstem above C5 and remains intact, producing unopposed parasympathetic bradycardia.',
      },
    ],
    strategyPromptFa:
      'کدام بسته احیای همودینامیک و محافظت نخاع برای آسیب حاد گردنی C5 استاندارد طلایی دستورالعمل‌های جراحی اعصاب است؟',
    strategyPromptEn:
      'Which resuscitation and cord-protection bundle represents the neurosurgical gold standard for acute C5 neurogenic shock?',
    strategyOptions: [
      {
        id: 'norepi_map_85_90_euvolemic_fluids_early_decompression',
        isCorrect: true,
        labelFa:
          'بی‌حرکتی دقیق گردن + انفوزیون نوراپی‌نفرین با هدف MAP 84–92 mmHg (پرفیوژن پنومبرای نخاع) + مایع‌درمانی ایزوولمیک محافظه‌کارانه (100–175 mL/h) + جراحی دکامپرشن زودهنگام (<24h) بدون روتین استروئید دوز بالا',
        labelEn:
          'Strict cervical immobilization + norepinephrine targeting MAP 84–92 mmHg (cord penumbra perfusion) + euvolemic fluids (100–175 mL/h) + urgent surgical decompression (<24h), avoiding routine high-dose steroids',
        rationaleFa:
          'کاملاً درست است. نوراپی‌نفرین با اثر هم‌زمان α₁/β₁ هم فشار پرفیوژن نخاع (SCPP) و هم ضربان قلب را بازمی‌گرداند، مایع متعادل مانع ادم ریوی/نخاعی می‌شود و دستورالعمل‌های مدرن استروئید دوز بالای NASCIS را به علت سپسیس و خونریزی گوارشی توصیه نمی‌کنند.',
        rationaleEn:
          'Precisely correct. Norepinephrine restores both SCPP and heart rate, euvolemic fluid pacing avoids pulmonary/cord edema, and modern guidelines favor early decompression over routine high-dose methylprednisolone.',
      },
      {
        id: 'phenylephrine_plus_6l_saline_plus_mega_steroid',
        isCorrect: false,
        labelFa:
          'انفوزیون فنیل‌افرین دوز بالا + ۶ لیتر نرمال سالین سریع + پالس استروئید دوز بالا با هدف MAP 110',
        labelEn:
          'High-dose phenylephrine + 6 L rapid saline + high-dose steroid bolus targeting MAP 110 mmHg',
        rationaleFa:
          'نادرست؛ فنیل‌افرین برادی‌کاردی را تشدید می‌کند، ۶ لیتر مایع ادم ریوی/نخاعی می‌آورد و MAP بالای 96–100 خطر خونریزی داخل نخاعی دارد.',
        rationaleEn:
          'Harmful error. Phenylephrine worsens bradycardia, massive crystalloids induce edema, and MAP >96–100 risks intramedullary cord hemorrhage.',
      },
      {
        id: 'permissive_hypotension_map_55',
        isCorrect: false,
        labelFa:
          'هیپوتانسیون مجاز (MAP 55 mmHg) جهت کاهش فشار داخل کانال نخاعی بدون وازوپرسور',
        labelEn:
          'Permissive hypotension (MAP 55 mmHg) without vasopressors to avoid cord hyperemia',
        rationaleFa:
          'نادرست و مخرب؛ اتورگولاسیون عروق نخاع در آسیب حاد مختل است و MAP 55 باعث مرگ سریع نورون‌های پنومبرا می‌شود.',
        rationaleEn:
          'Devastating error. Impaired spinal autoregulation means MAP 55 rapidly infarcts salvageable spinal cord tissue.',
      },
      {
        id: 'iv_esmolol_and_furosemide',
        isCorrect: false,
        labelFa:
          'تجویز اسمولول و فوروزماید وریدی برای کنترل رفلکس‌های خودکار',
        labelEn:
          'Administer IV esmolol and furosemide to dampen spinal autonomic reflexes',
        rationaleFa:
          'نادرست و مهلک؛ بتابلوکر در حضور ضربان ۴۴ و فشار ۷۴ بلافاصله باعث آسیستول قلبی می‌شود.',
        rationaleEn:
          'Fatal error. Beta-blockade at HR 44 and BP 74/42 immediately triggers asystolic cardiac arrest.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتراسیون هدف MAP نوراپی‌نفرین (پرفیوژن نخاع) و نرخ ایزوولمیک مایع وریدی',
      modeLabelEn:
        'Norepinephrine MAP Target (Cord Penumbra) & Euvolemic Fluid Pacing Protocol',
      primaryMetricLabelFa: 'فشار پرفیوژن نخاع (SCPP)',
      primaryMetricLabelEn: 'Spinal Cord Perfusion (SCPP)',
      primaryMetricShort: 'SCPP',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 30,
      primaryAxisMax: 90,
      primaryAxisMid: 60,
      baselinePrimaryMetric: 41,
      secondaryMetricLabelFa: 'ضربان قلب / تعادل واگال (HR)',
      secondaryMetricLabelEn: 'Heart Rate / Vagal Balance',
      secondaryMetricShort: 'HR',
      secondaryMetricUnit: 'bpm',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 34,
      secondaryAxisMax: 115,
      secondaryAxisMid: 74,
      baselineSecondaryMetric: 44,
      clinicalIndexLabelFa: 'گارد خونریزی نخاعی / ادم ریوی-نخاعی',
      clinicalIndexLabelEn: 'Cord Hemorrhage / Edema Guard',
      primaryControl: {
        labelFa: 'هدف فشار سیستمیک نوراپی‌نفرین (MAP)',
        labelEn: 'Norepinephrine Target MAP',
        unit: 'mmHg',
        min: 60,
        max: 110,
        step: 2,
        initial: 64,
        targetMin: 84,
        targetMax: 92,
        optimal: 88,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'نرخ انفوزیون کریستالوئید ایزوتونیک',
        labelEn: 'Isotonic Crystalloid Rate',
        unit: 'mL/h',
        min: 50,
        max: 400,
        step: 25,
        initial: 325,
        targetMin: 100,
        targetMax: 175,
        optimal: 125,
        decimals: 0,
      },
      targetPrimaryMin: 68,
      targetPrimaryMax: 78,
      targetSecondaryMin: 62,
      targetSecondaryMax: 88,
      targetGoalFa:
        'هدف: رساندن SCPP به ۶۸ تا ۷۸ mmHg با هدف MAP ۸۴ تا ۹۲ mmHg + بازیابی HR به ۶۲ تا ۸۸ bpm همراه با نرخ مایع ایزوولمیک ۱۰۰ تا ۱۷۵ mL/h',
      targetGoalEn:
        'Target: Raise SCPP to 68–78 mmHg with norepinephrine MAP 84–92 mmHg + restore HR to 62–88 bpm with euvolemic crystalloid 100–175 mL/h',
      lowPrimaryNoteFa:
        'خطر: SCPP زیر ۶۸ mmHg — ایسکمی ثانویه پنومبرای نخاع! یا MAP پایین است (<84) یا اضافه‌بار مایع (>200 mL/h) فشار داخل نخاعی و ادم را بالا برده است.',
      lowPrimaryNoteEn:
        'Critical: SCPP <68 mmHg—secondary spinal cord ischemia! Either MAP is too low (<84) or excess fluid (>200 mL/h) is elevating intraspinal edema.',
      targetNoteFa:
        'محدوده بهینه: پرفیوژن پنومبرای نخاع گردنی تأمین شده، غلبه واگال شکسته و ریه/نخاع از اضافه‌بار مایع مصون هستند.',
      targetNoteEn:
        'Optimal Window: Cervical cord penumbra optimally perfused, vagal bradycardia reversed, and lungs/cord protected from fluid overload.',
      highPrimaryNoteFa:
        'هشدار: MAP بیش‌ازحد (>96 mmHg) خطر خونریزی داخل پارانشیم نخاع (هماتومیلیا) و آریتمی کاتکولامینی را افزایش می‌دهد.',
      highPrimaryNoteEn:
        'Hazard: Excessive MAP (>96 mmHg) risks intramedullary cord hemorrhage (hematomyelia) and catecholamine arrhythmias.',
      lowSecondaryNoteFa:
        'خطر: ضربان قلب زیر ۶۲ bpm — غلبه پاراسمپاتیک واگال همچنان شدید است و خطر آسیستول هنگام ساکشن وجود دارد.',
      lowSecondaryNoteEn:
        'Critical: HR <62 bpm—persistent vagal dominance places the patient at high risk for suction-induced asystole.',
      highSecondaryNoteFa:
        'هشدار: تاکی‌کاردی بالای ۸۸ bpm ناشی از تحریک بیش‌ازحد β₁ و افزایش مصرف اکسیژن میوکارد.',
      highSecondaryNoteEn:
        'Caution: Tachycardia >88 bpm from excessive catecholamine drive.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر ایسکمی نخاع (MAP < 75)، خونریزی داخل نخاعی (MAP > 96) یا ادم ریوی و نخاعی ناشی از مایع >225 mL/h!',
      extraHazardNoteEn:
        'Critical Hazard: Risk of secondary cord ischemia (MAP <75), intramedullary bleed (MAP >96), or fluid-overload cord/pulmonary edema (>225 mL/h)!',
    },
    reassessmentPromptFa:
      'در هفته‌های بعد یا حتی در ICU، اگر بیمار آسیب C5 ناگهان دچار سردرد کوبنده، تعریق صورت، برادی‌کاردی 48 و جهش فشار به 218/114 (دیس‌رفلکسی اتونومیک) شود، نخستین اقدام فوری چیست؟',
    reassessmentPromptEn:
      'If a C5 SCI patient suddenly develops pounding headache, facial flushing, HR 48, and BP 218/114 (Autonomic Dysreflexia), what is the immediate first bedside action?',
    reassessmentOptions: [
      {
        id: 'sit_upright_loosen_clothing_check_foley_bladder_obstruction',
        isCorrect: true,
        labelFa:
          'نشاندن فوری بیمار (بالا بردن سر تخت به ۹۰ درجه برای افت ارتوستاتیک) + باز کردن لباس تنگ و رفع فوری انسداد سوند فولی / اتساع مثانه (شایع‌ترین محرک) و سپس نیتروگلیسیرین موضعی/کوتاه‌اثر در صورت تداوم',
        labelEn:
          'Immediately sit patient upright (orthostatic BP drop) + loosen constrictive clothing + rapidly relieve Foley catheter kink / bladder distension (most common trigger) before short-acting nitrates if persistent',
        rationaleFa:
          'کاملاً درست است. در بیش از ۸۵٪ موارد دیس‌رفلکسی اتونومیک (در آسیب T6 و بالاتر)، محرک یک سوند فولی پیچ‌خورده یا مثانه پر (و سپس ایمپکشن مدفوع) است؛ رفع محرک، فشار را ظرف دقایقی پایین می‌آورد.',
        rationaleEn:
          'Precisely correct. Over 85% of autonomic dysreflexia crises in T6+ injuries stem from bladder distension/kinked Foley catheters; upright positioning plus immediate decompression prevents hemorrhagic stroke.',
      },
      {
        id: 'lay_flat_trendelenburg_and_give_atropine',
        isCorrect: false,
        labelFa:
          'خواباندن کامل بیمار در وضعیت ترندلنبرگ (سر پایین) و تزریق آتروپین وریدی برای ضربان ۴۸',
        labelEn:
          'Place flat in Trendelenburg position and administer IV atropine for HR 48',
        rationaleFa:
          'نادرست و فاجعه‌بار؛ خواباندن سر پایین فشار خون مغزی را بدتر کرده و باعث خونریزی مغزی (ICH) می‌شود و برادی‌کاردی یک پاسخ رفلکسی محافظ به فشار 218 است.',
        rationaleEn:
          'Catastrophic error. Head-down positioning spikes cerebral blood pressure toward ICH, and the bradycardia is a baroreflex response to BP 218/114.',
      },
      {
        id: 'ignore_foley_and_give_iv_norepinephrine',
        isCorrect: false,
        labelFa:
          'افزایش دوز نوراپی‌نفرین بدون معاینه سوند فولی یا مثانه',
        labelEn:
          'Escalate norepinephrine without checking the Foley catheter or bladder',
        rationaleFa:
          'نادرست و مرگبار؛ فشار 218/114 در دیس‌رفلکسی اتونومیک با وازوپرسور به سکته هموراژیک می‌انجامد.',
        rationaleEn:
          'Lethal error. Adding vasopressors during BP 218/114 autonomic dysreflexia causes fatal intracranial hemorrhage.',
      },
      {
        id: 'schedule_elective_bladder_ultrasound_tomorrow',
        isCorrect: false,
        labelFa:
          'ثبت درخواست سونوگرافی غیراورژانسی مثانه برای صبح روز بعد و تجویز استامینوفن برای سردرد',
        labelEn:
          'Order a non-urgent morning bladder ultrasound and give acetaminophen for the headache',
        rationaleFa:
          'نادرست؛ دیس‌رفلکسی اتونومیک یک اورژانس فشار خون تهدیدکننده حیات است و تأخیر موجب تشنج و خونریزی مغزی می‌شود.',
        rationaleEn:
          'Dangerous delay. Autonomic dysreflexia is a life-threatening hypertensive emergency requiring immediate decompression.',
      },
    ],
    pearlFa:
      'مروارید بالینی آسیب نخاع گردنی: شوک نوروژنیک (T6 و بالاتر) با پوست گرم و برادی‌کاردی مشخص می‌شود؛ نوراپی‌نفرین (α₁+β₁) با هدف MAP 85–90 و مایع ایزوولمیک انتخاب اول است. در صورت بروز «دیس‌رفلکسی اتونومیک» (فشار >200 و سردرد)، بلافاصله بیمار را بنشانید و انسداد سوند فولی/مثانه را برطرف کنید.',
    pearlEn:
      'Cervical SCI Pearl: Neurogenic shock (above T6) presents warm and bradycardic—use norepinephrine (α₁+β₁) targeting MAP 85–90 with euvolemic fluids. In acute Autonomic Dysreflexia, sit the patient upright immediately and relieve bladder/Foley obstruction.',
  },

  tetanus_autonomic_spasm_storm: {
    id: 'tetanus_autonomic_spasm_storm',
    code: 'NM-04',
    index: 3,
    category: 'toxin_metabolic',
    primarySystem: 'muscular',
    targetAnatomyId: 'sarcomere',
    targetScale: 'micro',
    titleFa:
      'کزاز ژنرالیزه با اسپاسم اوپیستوتونوس و طوفان اتونومیک — منیزیم سولفات + GABA و گارد سمیت Mg²⁺ (Storm 86 · CK 6,400)',
    titleEn:
      'Generalized Tetanus with Opisthotonic Spasms & Autonomic Storm — IV Magnesium + GABA Titration (Storm 86, CK 6,400)',
    subtitleFa:
      'آنتی‌توکسین انسانی (TIG) + مترونیدازول (پرهیز از پنی‌سیلین) + انفوزیون منیزیم سولفات و بنزودیازپین با پایش رفلکس و Mg²⁺ 4.8–6.8',
    subtitleEn:
      'Human TIG + IV Metronidazole (Avoid Penicillin) + IV Magnesium Sulfate & Benzodiazepine Titration with DTR/Mg²⁺ Guard',
    patientProfileFa:
      'مرد ۵۱ ساله · کارگر کشاورزی واکسینه‌نشده · زخم عمقی پا · تریسموس (قفل فک)، ریسوس ساردونیکوس و اسپاسم حنجره · BP 196↔84 · HR 142 · CK 6,400',
    patientProfileEn:
      '51yo Male · Unvaccinated Farm Worker · Deep Puncture Wound · Trismus, Risus Sardonicus & Laryngospasm · BP 196↔84 · HR 142 · CK 6,400',
    clinicalSummaryFa:
      'مرد ۵۱ ساله واکسینه‌نشده ۱۰ روز پس از زخم عمقی پا دچار قفل‌شدن فک (تریسموس)، لبخند ساردونیک، حملات دردناک اوپیستوتونوس با اسپاسم حنجره، رابدومیولیز (CK 6,400) و نوسان شدید فشار و ضربان قلب (طوفان سمپاتیک کزاز) شده است. سم تتانوسپاسمین پس از انتقال رتروگراد آکسونی به شاخ قدامی نخاع، پروتئین سیناپتوبروین (VAMP) را در نورون‌های مهاری بریده و ترشح GABA و گلایسین را متوقف می‌کند.',
    clinicalSummaryEn:
      'An unvaccinated 51-year-old farm worker develops lockjaw (trismus), risus sardonicus, opisthotonic spasms with laryngospasm, rhabdomyolysis (CK 6,400 U/L), and severe autonomic catecholamine storms (BP 196↔84, HR 142) 10 days after a puncture wound. Retrogradely transported tetanospasmin cleaves synaptobrevin (VAMP) in spinal inhibitory interneurons, shutting off GABA and glycine inhibition.',
    telemetryValues: [
      {
        id: 'storm_idx',
        labelFa: 'شاخص اسپاسم و طوفان اتونومیک',
        labelEn: 'Spasm & Autonomic Storm Index',
        value: '86',
        unit: 'pts',
        reference: '9–30',
        status: 'critical',
      },
      {
        id: 'mg_serum',
        labelFa: 'منیزیم سرم پایه (Mg²⁺)',
        labelEn: 'Baseline Serum Mg²⁺',
        value: '2.0',
        unit: 'mg/dL',
        reference: '4.8–6.8 (Tx)',
        status: 'caution',
      },
      {
        id: 'hr_tet',
        labelFa: 'ضربان طوفان سمپاتیک',
        labelEn: 'Sympathetic Storm HR',
        value: '142',
        unit: 'bpm',
        reference: '60–100',
        status: 'critical',
      },
      {
        id: 'bp_tet',
        labelFa: 'نوسان فشار کاتکولامینی',
        labelEn: 'Autonomic BP Swing',
        value: '196↔84',
        unit: 'mmHg',
        reference: 'Stable',
        status: 'critical',
      },
      {
        id: 'ck_tet',
        labelFa: 'کراتین کیناز (رابدومیولیز)',
        labelEn: 'Creatine Kinase (CK)',
        value: '6,400',
        unit: 'U/L',
        reference: '< 200',
        status: 'critical',
      },
      {
        id: 'airway_tet',
        labelFa: 'خطر لارنگواسپاسم',
        labelEn: 'Laryngospasm Risk',
        value: 'Imminent',
        unit: '',
        reference: 'Secured',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'سم تتانوسپاسمین دقیقاً در کدام سطح سیناپسی عمل می‌کند و چرا مترونیدازول بر پنی‌سیلین G در درمان کزاز ارجحیت دارد؟',
    interpretationPromptEn:
      'At which exact synaptic site does tetanospasmin act, and why is IV metronidazole preferred over penicillin G in tetanus?',
    interpretationOptions: [
      {
        id: 'cleaves_synaptobrevin_blocks_gaba_glycine_penicillin_gaba_antagonist',
        isCorrect: true,
        labelFa:
          'برش پروتئین سیناپتوبروین (VAMP) در اینترنورون‌های مهاری نخاع (سلول‌های رنشاو) و مهار آزادسازی GABA و گلایسین؛ مترونیدازول ارجح است چون پنی‌سیلین G خود آنتاگونیست گیرنده GABA-A بوده و اسپاسم را تشدید می‌کند',
        labelEn:
          'Cleaves synaptobrevin (VAMP) in spinal inhibitory interneurons (Renshaw cells), blocking GABA & glycine release; metronidazole is preferred because penicillin G antagonizes GABA-A receptors and worsens spasms',
        rationaleFa:
          'کاملاً درست است. برخلاف سم بوتولینوم که در صفحه عصبی-عضلانی محیطی فلج شل می‌دهد، تتانوسپاسمین با حذف مهار مرکزی GABA/گلایسین باعث اسپاسم سفت، اوپیستوتونوس و طوفان سمپاتیک می‌شود.',
        rationaleEn:
          'Precisely correct. Unlike peripheral botulinum flaccid paralysis, central tetanospasmin disinhibition triggers rigid spasms and sympathetic surges—and penicillin G counteracts GABA-A inhibition.',
      },
      {
        id: 'blocks_postsynaptic_ach_causing_flaccid_paralysis',
        isCorrect: false,
        labelFa:
          'تخریب گیرنده ACh در عضله اسکلتی که موجب فلج شل بدون اسپاسم و افت فشار ثابت می‌شود',
        labelEn:
          'Postsynaptic AChR blockade causing purely flaccid descending paralysis without rigidity',
        rationaleFa:
          'نادرست؛ این مکانیسم میاستنی گراویس (یا بوتولیسم پیش‌سیناپسی) است، در حالی که کزاز با سفتی عضلانی شدید، تریسموس و طوفان اتونومیک تظاهر می‌کند.',
        rationaleEn:
          'Incorrect. Flaccid paralysis reflects MG or botulism; tetanus produces violent disinhibited muscle rigidity and opisthotonus.',
      },
      {
        id: 'penicillin_neutralizes_bound_tetanospasmin',
        isCorrect: false,
        labelFa:
          'پنی‌سیلین G دوز بالا سم متصل‌شده به نخاع را ظرف یک ساعت خنثی می‌کند و نیازی به TIG نیست',
        labelEn:
          'High-dose penicillin G directly neutralizes CNS-bound tetanospasmin, making TIG unnecessary',
        rationaleFa:
          'نادرست؛ آنتی‌بیوتیک تنها تولید سم جدید توسط کلستریدیوم تتانی را متوقف می‌کند و TIG تنها سم آزاد متصل‌نشده را خنثی می‌سازد.',
        rationaleEn:
          'Incorrect. Antibiotics only eradicate Clostridium tetani bacteria, and human TIG neutralizes unbound toxin before axonal uptake.',
      },
      {
        id: 'pure_autoimmune_demyelination_needing_plex',
        isCorrect: false,
        labelFa:
          'یک نوروپاتی دمیلینه‌کننده خودایمنی که درمان اصلی آن صرفاً پلاسمافرزیس است',
        labelEn:
          'An autoimmune demyelinating neuropathy treated primarily with plasmapheresis',
        rationaleFa:
          'نادرست؛ کزاز ناشی از اگزوتوکسین باکتری کلستریدیوم تتانی است نه دمیلیناسیون خودایمنی.',
        rationaleEn:
          'Incorrect. Tetanus is caused by Clostridium tetani exotoxin, not autoimmune demyelination.',
      },
    ],
    strategyPromptFa:
      'کدام بسته درمانی کامل برای مهار هم‌زمان راه‌هوایی، سم آزاد، اسپاسم اوپیستوتونوس و طوفان اتونومیک کزاز بهترین انتخاب است؟',
    strategyPromptEn:
      'Which comprehensive ICU bundle best controls airway risk, unbound toxin, spasms, and autonomic storms in severe tetanus?',
    strategyOptions: [
      {
        id: 'early_airway_tig_metronidazole_iv_mg_benzo_dark_room',
        isCorrect: true,
        labelFa:
          'محافظت زودهنگام راه‌هوایی (تراکئوستومی/اینتوباسیون) + ایمونوگلوبولین انسانی کزاز (TIG) + مترونیدازول وریدی + تیتراسیون منیزیم سولفات وریدی (آنتاگونیست کلسیم و مهار کاتکولامین) و بنزودیازپین در محیط کم‌نور و آرام',
        labelEn:
          'Early airway security (intubation/tracheostomy) + Human TIG + IV metronidazole + titrated IV magnesium sulfate (presynaptic Ca²⁺/catecholamine block) & IV benzodiazepine in a dark quiet room',
        rationaleFa:
          'کاملاً درست است. منیزیم سولفات هم نیاز به شل‌کننده عضلانی را کم می‌کند و هم طوفان کاتکولامینی اتونومیک را به‌طور مستقیم مهار می‌نماید؛ بنزودیازپین جای خالی اثر GABA-A را پر می‌کند و TIG سم آزاد را خنثی می‌سازد.',
        rationaleEn:
          'Precisely correct. IV magnesium directly blunts catecholamine release and neuromuscular spasms, benzodiazepines restore GABA-A tone, and human TIG neutralizes circulating toxin before CNS binding.',
      },
      {
        id: 'penicillin_g_plus_nonselective_propranolol_only',
        isCorrect: false,
        labelFa:
          'پنی‌سیلین G دوز بالا + پروپرانولول وریدی به تنهایی بدون منیزیم یا بنزودیازپین',
        labelEn:
          'High-dose penicillin G plus IV propranolol alone without magnesium or benzodiazepines',
        rationaleFa:
          'نادرست و مرگبار؛ پروپرانولول در طوفان اتونومیک کزاز با مرگ ناگهانی و ایست قلبی همراه بوده است و پنی‌سیلین GABA را مهار می‌کند.',
        rationaleEn:
          'Fatal error. Propranolol is notoriously linked to sudden cardiac arrest in tetanus autonomic storms, and penicillin antagonizes GABA-A.',
      },
      {
        id: 'delay_tig_until_wound_debridement_finished',
        isCorrect: false,
        labelFa:
          'دبریدمان تهاجمی زخم پیش از تزریق TIG و پرهیز از آرام‌بخشی برای معاینه عصبی ساعتی',
        labelEn:
          'Perform aggressive wound debridement before giving TIG and avoid sedation for hourly neuro checks',
        rationaleFa:
          'نادرست؛ دبریدمان پیش از TIG باعث آزادسازی ناگهانی موج سم به خون می‌شود و تحریک فیزیکی بدون آرام‌بخشی اسپاسم حنجره و خفگی ایجاد می‌کند.',
        rationaleEn:
          'Hazardous error. Always administer TIG before wound debridement to bind released toxin, and minimize stimulation to avoid fatal laryngospasm.',
      },
      {
        id: 'high_dose_morphine_and_no_airway_support',
        isCorrect: false,
        labelFa:
          'ترخیص با دیازپام خوراکی کم‌دوز و بدون پایش راه‌هوایی و منیزیم',
        labelEn:
          'Manage on general ward with low-dose oral diazepam without airway protection or magnesium',
        rationaleFa:
          'نادرست؛ لارنگواسپاسم ناگهانی و طوفان اتونومیک بدون ICU و کنترل راه‌هوایی به‌سرعت کشنده است.',
        rationaleEn:
          'Lethal error. Unprotected laryngospasm and sympathetic storms rapidly cause hypoxic and arrhythmic arrest.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتراسیون انفوزیون منیزیم سولفات وریدی و بنزودیازپین (GABA-A) با پایش سمیت Mg²⁺',
      modeLabelEn:
        'IV Magnesium Sulfate & GABA-A Benzodiazepine Titration with Mg²⁺ Toxicity Guard',
      primaryMetricLabelFa: 'شاخص اسپاسم و طوفان اتونومیک',
      primaryMetricLabelEn: 'Spasm & Autonomic Storm Index',
      primaryMetricShort: 'Storm',
      primaryMetricUnit: 'pts',
      primaryMetricDecimals: 0,
      primaryAxisMin: 0,
      primaryAxisMax: 100,
      primaryAxisMid: 50,
      baselinePrimaryMetric: 76,
      secondaryMetricLabelFa: 'سطح سرمی منیزیم (Mg²⁺)',
      secondaryMetricLabelEn: 'Serum Magnesium (Mg²⁺)',
      secondaryMetricShort: 'Mg²⁺',
      secondaryMetricUnit: 'mg/dL',
      secondaryMetricDecimals: 1,
      secondaryAxisMin: 1.5,
      secondaryAxisMax: 9.5,
      secondaryAxisMid: 5.5,
      baselineSecondaryMetric: 2.0,
      clinicalIndexLabelFa: 'گارد رفلکس تاندونی Mg²⁺ / اسیدوز پروپیلن‌گلیکول',
      clinicalIndexLabelEn: 'Mg²⁺ DTR Block / Propylene-Glycol Guard',
      primaryControl: {
        labelFa: 'انفوزیون منیزیم سولفات وریدی',
        labelEn: 'IV Magnesium Sulfate Infusion',
        unit: 'g/h',
        min: 0.5,
        max: 4.5,
        step: 0.25,
        initial: 0.75,
        targetMin: 2.0,
        targetMax: 3.0,
        optimal: 2.5,
        decimals: 2,
      },
      secondaryControl: {
        labelFa: 'انفوزیون دیازپام / میدازولام (GABA)',
        labelEn: 'IV Benzodiazepine (GABA-A)',
        unit: 'mg/h',
        min: 2,
        max: 24,
        step: 2,
        initial: 4,
        targetMin: 10,
        targetMax: 16,
        optimal: 12,
        decimals: 0,
      },
      targetPrimaryMin: 9,
      targetPrimaryMax: 30,
      targetSecondaryMin: 4.8,
      targetSecondaryMax: 6.8,
      targetGoalFa:
        'هدف: کاهش شاخص اسپاسم/طوفان به ۹ تا ۳۰ با منیزیم ۲٫۰ تا ۳٫۰ g/h + بنزودیازپین ۱۰ تا ۱۶ mg/h درحالی‌که Mg²⁺ سرم در پنجره درمانی ۴٫۸ تا ۶٫۸ mg/dL بماند',
      targetGoalEn:
        'Target: Drop Spasm/Storm index to 9–30 using MgSO₄ 2.0–3.0 g/h + IV benzodiazepine 10–16 mg/h while holding serum Mg²⁺ in the 4.8–6.8 mg/dL therapeutic window',
      lowPrimaryNoteFa:
        'هشدار: سرکوب بیش‌ازحد عصبی-عضلانی (<9 pts) به دلیل دوز سمی منیزیم (>3.25 g/h) یا بنزودیازپین (>18 mg/h) — خطر کما، اسیدوز لاکتیک پروپیلن‌گلیکول و ایست قلبی!',
      lowPrimaryNoteEn:
        'Hazard: Excessive neuromuscular depression (<9 pts) from toxic MgSO₄ (>3.25 g/h) or benzodiazepine (>18 mg/h)—risking propylene-glycol acidosis and arrest.',
      targetNoteFa:
        'محدوده بهینه: اسپاسم اوپیستوتونوس و طوفان کاتکولامینی کنترل شده و منیزیم سرم در بازه درمانی ایمن (با حفظ رفلکس و هدایت قلبی) قرار دارد.',
      targetNoteEn:
        'Optimal Window: Opisthotonic spasms and sympathetic surges controlled with serum Mg²⁺ safely inside the therapeutic range.',
      highPrimaryNoteFa:
        'خطر: شاخص اسپاسم و طوفان اتونومیک بالای ۳۰ — بیمار همچنان در معرض رابدومیولیز شدید، شکستگی مهره و آریتمی سمپاتیک است.',
      highPrimaryNoteEn:
        'Critical: Spasm/Storm index >30—ongoing tetanic spasms risk rhabdomyolysis, vertebral fractures, and sympathetic tachyarrhythmias.',
      lowSecondaryNoteFa:
        'خطر: Mg²⁺ سرم زیر ۴٫۸ mg/dL — سطح درمانی مهار کاتکولامین حاصل نشده است؛ انفوزیون منیزیم سولفات را به ۲٫۰ تا ۳٫۰ g/h برسانید.',
      lowSecondaryNoteEn:
        'Sub-therapeutic: Serum Mg²⁺ <4.8 mg/dL—insufficient catecholamine blockade; titrate MgSO₄ into 2.0–3.0 g/h.',
      highSecondaryNoteFa:
        'خطر بحرانی: هایپرمنیزمی سمی (>6.8 mg/dL) — از دست رفتن رفلکس‌های تاندونی، بلوک قلبی AV و ایست تنفسی-قلبی! فوراً نرخ را کاهش دهید.',
      highSecondaryNoteEn:
        'Critical Toxicity: Hypermagnesemia >6.8 mg/dL—areflexia, AV conduction block, and cardiac arrest! Lower MgSO₄ immediately.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر بلوک قلبی/آرفلکسی منیزیم (>3.25 g/h) یا مسمومیت پروپیلن‌گلیکول بنزودیازپین دوز بالا (>18 mg/h)!',
      extraHazardNoteEn:
        'Critical Hazard: Risk of Mg²⁺ AV-block/areflexia (>3.25 g/h) or high-dose IV benzodiazepine propylene-glycol lactic acidosis (>18 mg/h)!',
    },
    reassessmentPromptFa:
      'کدام دو نکته حیاتی باید در پیگیری بستری و پس از بهبودی بیمار کزاز (برخلاف بسیاری از بیماری‌های عفونی) رعایت شود؟',
    reassessmentPromptEn:
      'Which two essential ICU monitoring and post-recovery steps are mandatory in generalized tetanus?',
    reassessmentOptions: [
      {
        id: 'monitor_patellar_dtr_ca_gluconate_and_full_tdap_series',
        isCorrect: true,
        labelFa:
          'پایش ساعتی رفلکس زانو، برون‌ده ادرار، کلسیم/گپ اسموتیک (آماده‌باش گلوکونات کلسیم به‌عنوان آنتی‌دوت منیزیم) + تزریق کامل دوره واکسن کزاز (Tdap) در عضله جداگانه زیرا ابتلا به کزاز ایمنی ایجاد نمی‌کند',
        labelEn:
          'Monitor hourly patellar DTRs, urine output & osmolal gap (keep IV calcium gluconate ready for Mg²⁺ toxicity) + administer full active tetanus toxoid series at a separate site because clinical tetanus confers NO immunity',
        rationaleFa:
          'کاملاً درست است. دوز کشنده سم تتانوسپاسمین آن‌قدر ناچیز است که سیستم ایمنی را تحریک نمی‌کند؛ بنابراین بیمار بهبودیافته بدون واکسیناسیون کامل دوباره مبتلا می‌شود و گلوکونات کلسیم آنتی‌دوت فوری مسمومیت منیزیم است.',
        rationaleEn:
          'Precisely correct. Because the lethal dose of tetanospasmin is too minute to trigger immunity, survivors require full active vaccination at a separate injection site from TIG, while IV calcium gluconate reverses Mg²⁺ toxicity.',
      },
      {
        id: 'skip_vaccine_because_infection_gives_lifelong_immunity',
        isCorrect: false,
        labelFa:
          'عدم نیاز به واکسیناسیون کزاز پس از بهبودی زیرا ابتلا به بیماری مصونیت مادام‌العمر ایجاد کرده است',
        labelEn:
          'Skip tetanus vaccination after recovery because natural tetanus infection confers lifelong immunity',
        rationaleFa:
          'نادرست؛ یکی از معروف‌ترین قوانین طب عفونی و نورولوژی این است که ابتلا به کزاز هیچ ایمنی فعالی ایجاد نمی‌کند.',
        rationaleEn:
          'Classic board trap. Clinical tetanus does NOT confer immunity; active toxoid vaccination is mandatory.',
      },
      {
        id: 'inject_tig_and_vaccine_in_same_syringe',
        isCorrect: false,
        labelFa:
          'مخلوط کردن TIG و واکسن توکسوئید کزاز در یک سرنگ واحد برای کاهش درد تزریق',
        labelEn:
          'Mix human TIG and tetanus toxoid vaccine in the same syringe to minimize painful injections',
        rationaleFa:
          'نادرست؛ آنتی‌بادی TIG در صورت مخلوط شدن در یک محل، توکسوئید واکسن را خنثی می‌کند و باید در دو عضله متفاوت تزریق شوند.',
        rationaleEn:
          'Incorrect. TIG neutralizes tetanus toxoid if mixed in the same syringe or injected at the same site.',
      },
      {
        id: 'stop_mg_monitoring_when_renal_failure_begins',
        isCorrect: false,
        labelFa:
          'ادامه ثابت انفوزیون منیزیم سولفات با وجود الیگوری ناشی از رابدومیولیز (CK 6,400) بدون چک Mg²⁺',
        labelEn:
          'Continue fixed-rate MgSO₄ despite rhabdomyolysis oliguria without checking serum Mg²⁺',
        rationaleFa:
          'نادرست و مرگبار؛ دفع منیزیم کاملاً کلیوی است و در نارسایی حاد کلیه ناشی از CK 6,400 سریعاً به سطح کشنده می‌رسد.',
        rationaleEn:
          'Fatal error. Magnesium is renally excreted; rhabdomyolysis-induced oliguria causes rapid lethal hypermagnesemia.',
      },
    ],
    pearlFa:
      'مروارید بالینی کزاز: تتانوسپاسمین سیناپتوبروین نورون‌های مهاری GABA/گلایسین را می‌برد؛ مترونیدازول بر پنی‌سیلین ارجح است، منیزیم سولفات (Mg²⁺ 4.8–6.8) طوفان اتونومیک را مهار می‌کند (آنتی‌دوت: کلسیم گلوکونات)، و هرگز فراموش نکنید که ابتلا به کزاز ایمنی ایجاد نمی‌کند و واکسیناسیون کامل الزامی است.',
    pearlEn:
      'Tetanus Critical Care Pearl: Tetanospasmin blocks spinal GABA/glycine release; prefer metronidazole over penicillin G, titrate IV magnesium (4.8–6.8 mg/dL, antidote calcium gluconate) plus benzodiazepines, and vaccinate fully—clinical tetanus confers zero immunity.',
  },

  acute_intermittent_porphyria_crisis: {
    id: 'acute_intermittent_porphyria_crisis',
    code: 'NM-05',
    index: 4,
    category: 'toxin_metabolic',
    primarySystem: 'nervous',
    targetAnatomyId: 'action_potential',
    targetScale: 'micro',
    titleFa:
      'بحران نوروویسرال پورفیری حاد متناوب (AIP) — همین وریدی + دکستروز و گارد ODS هیپوناترمی (PBG 84 · Na⁺ 116)',
    titleEn:
      'Acute Intermittent Porphyria (AIP) Neurovisceral Crisis — IV Hemin + Dextrose & SIADH ODS Guard (PBG 84, Na⁺ 116)',
    subtitleFa:
      'مهار بازخوردی ALAS1 با همین وریدی (3–4 mg/kg/d) + بارگذاری کربوهیدرات و اصلاح کنترل‌شده Na⁺ (≤8 mEq/L/24h) + حذف داروهای پورفیرینوژن',
    subtitleEn:
      'ALAS1 Feedback Suppression via IV Hemin (3–4 mg/kg/d) + Carbohydrate Loading, Cautious Na⁺ Correction (≤8/24h) & Safe Drug Audit',
    patientProfileFa:
      'زن ۲۶ ساله · رژیم روزه‌داری شدید + مصرف کوتریموکسازول · درد شدید شکم با معاینه نرم · ادرار تیره شراب‌گون · نوروپاتی آکسونی حرکتی · Na⁺ 116 · PBG ادرار 84',
    patientProfileEn:
      '26yo Female · Crash Fasting + TMP-SMX · Severe Abdominal Pain (Soft Exam) · Port-Wine Urine · Motor Axonal Neuropathy · Na⁺ 116 · Urine PBG 84',
    clinicalSummaryFa:
      'زن ۲۶ ساله به دنبال روزه‌داری شدید و مصرف سولفونامید (کوتریموکسازول) با درد غیرقابل‌تحمل شکم بدون علائم صفاقی، تاکی‌کاردی (132 bpm)، فشار خون 178/104، ضعف پیشرونده موتور آکسونی، ادرار تیره‌شونده در نور (PBG ادرار 84 mg/L) و هیپوناترمی شدید SIADH (Na⁺ 116 mEq/L) مراجعه کرده است. در نقص آنزیم PBG دآمیناز (HMBS)، القای کبدی آنزیم ALAS1 موجب طغیان نوروتوکسین‌های δ-ALA و PBG و آسیب آکسونی و هیپوتالاموسی می‌شود.',
    clinicalSummaryEn:
      'A 26-year-old woman triggered by crash fasting and sulfonamide (TMP-SMX) exposure presents with severe abdominal pain out of proportion to a benign exam, HR 132, BP 178/104, progressive motor axonal neuropathy, dark port-wine urine (urine PBG 84 mg/L), and severe SIADH hyponatremia (Na⁺ 116 mEq/L). In PBG deaminase (HMBS) deficiency, unchecked hepatic ALAS1 induction floods neurons with neurotoxic δ-ALA and PBG.',
    telemetryValues: [
      {
        id: 'pbg_ala',
        labelFa: 'نوروتوکسین δ-ALA / PBG ادرار',
        labelEn: 'Urinary δ-ALA / PBG Load',
        value: '84',
        unit: 'mg/L',
        reference: '< 4',
        status: 'critical',
      },
      {
        id: 'na_aip',
        labelFa: 'سدیم سرم (SIADH Na⁺)',
        labelEn: 'Serum Sodium (SIADH)',
        value: '116',
        unit: 'mEq/L',
        reference: '121–125 (24h)',
        status: 'critical',
      },
      {
        id: 'hr_aip',
        labelFa: 'ضربان قلب اتونومیک',
        labelEn: 'Autonomic Tachycardia',
        value: '132',
        unit: 'bpm',
        reference: '60–100',
        status: 'critical',
      },
      {
        id: 'bp_aip',
        labelFa: 'فشار خون سمپاتیک',
        labelEn: 'Sympathetic BP',
        value: '178/104',
        unit: 'mmHg',
        reference: '< 140/90',
        status: 'critical',
      },
      {
        id: 'motor_aip',
        labelFa: 'قدرت حرکتی آکسونی',
        labelEn: 'Motor Axonal Strength',
        value: '3/5 Falling',
        unit: '',
        reference: '5/5',
        status: 'critical',
      },
      {
        id: 'urine_aip',
        labelFa: 'رنگ ادرار در نور',
        labelEn: 'Light-Exposed Urine',
        value: 'Port-Wine',
        unit: '',
        reference: 'Clear',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا روزه‌داری شدید و داروهای القاکننده CYP450 (مانند سولفونامید، فنیتوئین و باربیتورات) بحران AIP را شعله‌ور می‌کنند و علت هیپوناترمی Na⁺ 116 چیست؟',
    interpretationPromptEn:
      'Why do fasting and CYP450-inducing drugs (sulfonamides, phenytoin, barbiturates) ignite an AIP neurovisceral crisis, and what drives Na⁺ 116?',
    interpretationOptions: [
      {
        id: 'alas1_induction_delta_ala_neurotoxicity_and_siadh',
        isCorrect: true,
        labelFa:
          'تخلیه مخزن هم کبدی (CYP450) و القای PGC-1α حین ناشتایی باعث جهش آنزیم ALAS1 و انباشت نوروتوکسین δ-ALA/PBG پشت انسداد HMBS می‌شود؛ آسیب هیپوتالاموسی موجب SIADH و هیپوناترمی تشنج‌زا (Na⁺ 116) می‌گردد',
        labelEn:
          'CYP450 heme depletion and fasting-driven PGC-1α massively induce hepatic ALAS1 upstream of blocked HMBS, flooding axons with neurotoxic δ-ALA/PBG while hypothalamic injury triggers SIADH (Na⁺ 116)',
        rationaleFa:
          'کاملاً درست است. δ-ALA مستقیماً به آکسون‌های حرکتی و اتونومیک آسیب می‌رساند و با سرکوب ALAS1 از طریق همین وریدی و گلوکز، تولید آن متوقف می‌شود.',
        rationaleEn:
          'Precisely correct. δ-ALA directly injures motor and autonomic axons; replenishing hepatic heme via IV hemin plus dextrose feedback-represses ALAS1 transcription.',
      },
      {
        id: 'gallstone_peritonitis_needing_laparotomy',
        isCorrect: false,
        labelFa:
          'پریتونیت حاد جراحی که نیازمند لاپاراتومی فوری با بیهوشی باربیتوراتی (تیوپنتال) است',
        labelEn:
          'Acute surgical peritonitis requiring urgent laparotomy under barbiturate (thiopental) anesthesia',
        rationaleFa:
          'نادرست و فاجعه‌بار؛ شکم در AIP نرم است و تیوپنتال/باربیتورات یکی از قوی‌ترین محرک‌های مرگبار ALAS1 و فلج کامل تنفسی است.',
        rationaleEn:
          'Catastrophic trap. AIP mimics an acute abdomen with a soft exam, and barbiturate anesthesia triggers lethal axonal quadriplegia.',
      },
      {
        id: 'pure_iron_deficiency_requiring_sulfonamides',
        isCorrect: false,
        labelFa:
          'کم‌خونی فقر آهن ساده که با ادامه کوتریموکسازول و ناشتایی طولانی‌تر درمان می‌شود',
        labelEn:
          'Simple iron-deficiency crisis treated by continuing TMP-SMX and prolonged fasting',
        rationaleFa:
          'نادرست؛ هم ناشتایی و هم سولفونامیدها محرک‌های مستقیم شعله‌وری بحران AIP هستند.',
        rationaleEn:
          'Harmful error. Both fasting and sulfonamides directly fuel ALAS1 neurotoxin surges.',
      },
      {
        id: 'diabetes_insipidus_hypernatremia',
        isCorrect: false,
        labelFa:
          'دیابت بی‌مزه مرکزی که با آب مقطر هیپوتونیک ۵٪ بدون سدیم درمان می‌شود',
        labelEn:
          'Central diabetes insipidus managed with massive hypotonic free-water infusions',
        rationaleFa:
          'نادرست و مرگبار؛ تزریق آب آزاد هیپوتونیک در SIADH (Na⁺ 116) باعث ادم مغزی فوری و فتق ساقه مغز می‌شود.',
        rationaleEn:
          'Fatal error. Hypotonic free water worsens SIADH hyponatremia (Na⁺ 116) into cerebral edema and herniation.',
      },
    ],
    strategyPromptFa:
      'کدام بسته درمانی استاندارد طلایی برای خاموش کردن بحران AIP و اصلاح ایمن هیپوناترمی Na⁺ 116 بدون دمیلیناسیون اسموتیک (ODS) است؟',
    strategyPromptEn:
      'Which definitive bundle turns off hepatic ALAS1 in AIP while correcting SIADH Na⁺ 116 without osmotic demyelination (ODS)?',
    strategyOptions: [
      {
        id: 'stop_triggers_iv_hemin_dextrose_hypertonic_nacl_cap8_safe_meds',
        isCorrect: true,
        labelFa:
          'قطع فوری کوتریموکسازول/محرک‌ها + همین وریدی (Panhematin 3–4 mg/kg/day حل‌شده در آلبومین از لاین مرکزی) + بارگذاری دکستروز/کربوهیدرات + اصلاح محتاطانه Na⁺ با سالین ۳٪ (حداکثر ۵ تا ۸ mEq/L در ۲۴ ساعت) + داروهای ایمن (مورفین/لوتیراستام/بتابلوکر)',
        labelEn:
          'Stop TMP-SMX immediately + IV Hemin (3–4 mg/kg/d reconstituted in albumin via large/central vein) + IV dextrose loading + cautious 3% NaCl correction (capped at 5–8 mEq/L/24h) + porphyria-safe analgesia/levetiracetam',
        rationaleFa:
          'کاملاً درست است. همین وریدی تنها درمان قطعی مهارکننده ALAS1 در بحران شدید نوروپاتیک است، ترکیب آن با آلبومین از فلبیت و کوآگولوپاتی می‌کاهد و سقف ۸ mEq/L/24h سدیم مانع سندرم دمیلیناسیون اسموتیک (ODS) می‌شود.',
        rationaleEn:
          'Precisely correct. IV hemin in human albumin halts hepatic ALAS1 synthesis while minimizing phlebitis/coagulopathy, dextrose suppresses PGC-1α, and capping Na⁺ rise at ≤8 mEq/L/24h prevents ODS.',
      },
      {
        id: 'phenytoin_for_seizure_plus_rapid_na_135_today',
        isCorrect: false,
        labelFa:
          'تزریق فنیتوئین/والپروات برای پیشگیری از تشنج + بالا بردن سریع Na⁺ به 135 mEq/L ظرف ۱۲ ساعت',
        labelEn:
          'Load IV phenytoin/valproate for seizure prophylaxis plus rapid Na⁺ correction to 135 mEq/L in 12 hours',
        rationaleFa:
          'نادرست و فاجعه‌بار؛ فنیتوئین و والپروات پورفیرینوژن‌های مرگبار هستند (باید لوتیراستام یا گاباپنتین داد) و بالا بردن ۱۹ واحدی Na⁺ باعث دمیلیناسیون پل مغزی (ODS) می‌شود.',
        rationaleEn:
          'Double catastrophe. Phenytoin/valproate violently worsen AIP (use levetiracetam/MgSO₄ instead), and a +19 mEq/L Na⁺ jump induces permanent pontine ODS.',
      },
      {
        id: 'd5w_hypotonic_only_without_hemin',
        isCorrect: false,
        labelFa:
          'تزریق ۴ لیتر سرم قندی ۵٪ رقیق (D5W) بدون سدیم و بدون همین وریدی با وجود نوروپاتی پیشرونده',
        labelEn:
          'Infuse 4 L hypotonic D5W free water without sodium or IV hemin despite progressive motor neuropathy',
        rationaleFa:
          'نادرست و مرگبار؛ آب آزاد D5W سدیم ۱۱۶ را پایین‌تر آورده و تشنج/فتق مغزی ایجاد می‌کند؛ به‌محض بروز نوروپاتی، همین وریدی فوری و غیرقابل‌جایگزین است.',
        rationaleEn:
          'Fatal error. Hypotonic D5W plunges Na⁺ 116 into cerebral herniation, and carbohydrate alone is insufficient once motor neuropathy begins.',
      },
      {
        id: 'carbamazepine_and_high_dose_hemin_6mg',
        isCorrect: false,
        labelFa:
          'تجویز کاربامازپین برای درد نوروپاتیک همراه با دوز بالای همین ۶ mg/kg در رگ محیطی کوچک',
        labelEn:
          'Start carbamazepine for neuropathic pain plus high-dose hemin 6 mg/kg via a small peripheral IV',
        rationaleFa:
          'نادرست؛ کاربامازپین القاکننده شدید CYP450 و ممنوع در AIP است و دوز ۶ mg/kg همین باعث ترومبوفلبیت شدید و کوآگولوپاتی گذرا می‌شود.',
        rationaleEn:
          'Harmful error. Carbamazepine ignites AIP crises, and 6 mg/kg peripheral hemin induces severe chemical thrombophlebitis and coagulopathy.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتراسیون همین وریدی (مهار ALAS1) و سقف ۲۴ ساعته اصلاح سدیم SIADH (گارد ODS)',
      modeLabelEn:
        'IV Hemin ALAS1 Suppression & 24-Hour SIADH Sodium Correction Ceiling (ODS Guard)',
      primaryMetricLabelFa: 'شاخص نوروتوکسین δ-ALA / PBG',
      primaryMetricLabelEn: 'Neurotoxic δ-ALA / PBG Index',
      primaryMetricShort: 'PBG',
      primaryMetricUnit: 'mg/L',
      primaryMetricDecimals: 0,
      primaryAxisMin: 5,
      primaryAxisMax: 95,
      primaryAxisMid: 50,
      baselinePrimaryMetric: 84,
      secondaryMetricLabelFa: 'سدیم سرم پس از اصلاح (Na⁺)',
      secondaryMetricLabelEn: 'Corrected Serum Na⁺',
      secondaryMetricShort: 'Na⁺',
      secondaryMetricUnit: 'mEq/L',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 112,
      secondaryAxisMax: 136,
      secondaryAxisMid: 124,
      baselineSecondaryMetric: 116,
      clinicalIndexLabelFa: 'گارد کوآگولوپاتی همین / دمیلیناسیون ODS',
      clinicalIndexLabelEn: 'Hemin Coagulopathy / ODS Guard',
      primaryControl: {
        labelFa: 'دوز همین وریدی (IV Hemin / Albumin)',
        labelEn: 'IV Hemin (Panhematin) Dose',
        unit: 'mg/kg/d',
        min: 0.5,
        max: 6.0,
        step: 0.5,
        initial: 1.0,
        targetMin: 3.0,
        targetMax: 4.0,
        optimal: 3.5,
        decimals: 1,
      },
      secondaryControl: {
        labelFa: 'افزایش ۲۴ ساعته سدیم (3% NaCl + D10)',
        labelEn: '24h Na⁺ Rise Cap (3% NaCl + D10)',
        unit: 'mEq/L',
        min: 0,
        max: 16,
        step: 1,
        initial: 0,
        targetMin: 5,
        targetMax: 8,
        optimal: 6,
        decimals: 0,
      },
      targetPrimaryMin: 14,
      targetPrimaryMax: 34,
      targetSecondaryMin: 121,
      targetSecondaryMax: 125,
      targetGoalFa:
        'هدف: کاهش PBG به ۱۴ تا ۳۴ mg/L با همین وریدی ۳٫۰ تا ۴٫۰ mg/kg/d + اصلاح ایمن سدیم به ۱۲۱ تا ۱۲۵ mEq/L با سقف افزایش ۵ تا ۸ mEq/L در ۲۴ ساعت',
      targetGoalEn:
        'Target: Drop PBG to 14–34 mg/L with IV hemin 3.0–4.0 mg/kg/d + raise serum Na⁺ safely to 121–125 mEq/L via 5–8 mEq/L/24h cap',
      lowPrimaryNoteFa:
        'هشدار: دوز بیش‌ازحد همین (>4.5 mg/kg/d) موجب کوآگولوپاتی گذرا، ترومبوفلبیت شیمیایی و اضافه‌بار آهن/آسیب کلیوی می‌شود.',
      lowPrimaryNoteEn:
        'Hazard: Excessive hemin dosing (>4.5 mg/kg/d) causes transient coagulopathy, chemical thrombophlebitis, and renal/iron toxicity.',
      targetNoteFa:
        'محدوده بهینه: آنزیم کبدی ALAS1 مهار شده، پیشروی نوروپاتی آکسونی متوقف گردیده و سدیم سرم بدون خطر دمیلیناسیون پل مغزی (ODS) تثبیت شده است.',
      targetNoteEn:
        'Optimal Window: Hepatic ALAS1 repressed, motor axonal injury halted, and SIADH hyponatremia corrected safely below the ODS threshold.',
      highPrimaryNoteFa:
        'خطر: سطح δ-ALA / PBG همچنان بالاست (>34 mg/L) — دوز همین وریدی برای مهار ALAS1 ناکافی است و فلج تنفسی/آکسونی در حال پیشرفت است.',
      highPrimaryNoteEn:
        'Critical: δ-ALA/PBG remains elevated (>34 mg/L)—sub-therapeutic hemin allows ongoing motor axonal paralysis and autonomic storm.',
      lowSecondaryNoteFa:
        'خطر: سدیم سرم زیر ۱۲۱ mEq/L — خطر فوری تشنج هیپوناترمی و ادم مغزی در SIADH! اصلاح محتاطانه با سالین ۳٪ را در محدوده ۵ تا ۸ mEq/L تنظیم کنید.',
      lowSecondaryNoteEn:
        'Critical: Serum Na⁺ <121 mEq/L—imminent hyponatremic seizures and cerebral edema! Titrate cautious 3% NaCl rise to 5–8 mEq/L.',
      highSecondaryNoteFa:
        'خطر بحرانی: اصلاح بیش‌ازحد سریع سدیم (>125 mEq/L در ۲۴ ساعت) موجب سندرم دمیلیناسیون اسموتیک (ODS) و فلج دائمی ساقه مغز می‌شود!',
      highSecondaryNoteEn:
        'Critical ODS Hazard: Rapid Na⁺ over-correction (>125 mEq/L in 24h) precipitates permanent pontine Osmotic Demyelination Syndrome!',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر کوآگولوپاتی/فلبیت همین (>4.5 mg/kg/d) یا سندرم دمیلیناسیون اسموتیک ODS (جهش سدیم >9 mEq/L/24h)!',
      extraHazardNoteEn:
        'Critical Hazard: Risk of hemin coagulopathy/phlebitis (>4.5 mg/kg/d) or Osmotic Demyelination Syndrome (Na⁺ jump >9 mEq/L/24h)!',
    },
    reassessmentPromptFa:
      'کدام اقدام پایش و دارویی ایمن در صورت بروز تشنج یا نیاز به کنترل درد و پیشگیری از عود در بیمار AIP استاندارد طلایی است؟',
    reassessmentPromptEn:
      'Which safe pharmacologic & bedside plan governs seizures, pain, and relapse prevention in Acute Intermittent Porphyria?',
    reassessmentOptions: [
      {
        id: 'levetiracetam_opioids_q4h_na_albumin_hemin_givosiran_consult',
        isCorrect: true,
        labelFa:
          'استفاده از داروهای ایمن (لوتیراستام/بنزودیازپین یا منیزیم برای تشنج، مورفین/فنتانیل برای درد) + چک سدیم هر ۴ ساعت (آماده‌باش دسموپرسین در صورت اصلاح سریع) + پرهیز مادام‌العمر از داروهای پورفیرینوژن و ارزیابی Givosiran در عودهای مکرر',
        labelEn:
          'Use strictly safe agents (levetiracetam/MgSO₄ for seizures, morphine/fentanyl for pain) + check Na⁺ q4h (desmopressin clamp if rising too fast) + lifelong unsafe-drug avoidance & Givosiran evaluation for recurrent attacks',
        rationaleFa:
          'کاملاً درست است. لوتیراستام، مورفین و بتابلوکر در AIP ایمن‌اند، چک ۴ ساعته سدیم از ODS جلوگیری می‌کند و Givosiran (siRNA ضد ALAS1) درمان مدرن پیشگیری در حملات مکرر است.',
        rationaleEn:
          'Precisely correct. Levetiracetam and IV opioids are porphyria-safe, q4h Na⁺ monitoring prevents ODS overshoot, and ALAS1-directed siRNA (Givosiran) prevents recurrent neurovisceral crises.',
      },
      {
        id: 'phenobarbital_and_sulfamethoxazole_prophylaxis',
        isCorrect: false,
        labelFa:
          'تجویز فنوباربیتال برای پیشگیری از تشنج و ادامه پروفیلاکسی سولفونامید',
        labelEn:
          'Start phenobarbital seizure prophylaxis and continue sulfonamide therapy',
        rationaleFa:
          'نادرست و کشنده؛ باربیتورات‌ها و سولفونامیدها شدیدترین القاکننده‌های ALAS1 هستند.',
        rationaleEn:
          'Lethal error. Barbiturates and sulfonamides are among the most potent triggers of fatal AIP attacks.',
      },
      {
        id: 'strict_ketogenic_fasting_diet_on_discharge',
        isCorrect: false,
        labelFa:
          'تجویز رژیم کتوژنیک کم‌کربوهیدرات و روزه‌داری متناوب پس از ترخیص',
        labelEn:
          'Prescribe a strict low-carbohydrate ketogenic fasting diet at discharge',
        rationaleFa:
          'نادرست؛ کمبود کربوهیدرات و ناشتایی با فعال‌سازی PGC-1α فوراً ALAS1 را القا و بحران را برمی‌گرداند.',
        rationaleEn:
          'Harmful error. Fasting and carbohydrate restriction activate PGC-1α and immediately trigger AIP relapses.',
      },
      {
        id: 'stop_fvc_checks_while_weakness_present',
        isCorrect: false,
        labelFa:
          'عدم نیاز به پایش ظرفیت حیاتی (FVC) در طول نوروپاتی حرکتی AIP چون این بیماری هرگز دیافراگم را درگیر نمی‌کند',
        labelEn:
          'Skip bedside FVC checks during AIP motor neuropathy because AIP never affects the diaphragm',
        rationaleFa:
          'نادرست؛ نوروپاتی آکسونی AIP می‌تواند شبیه گیلن‌باره به‌سرعت دیافراگم و عضلات بولبار را فلج کند و نیازمند پایش سریالی FVC است.',
        rationaleEn:
          'Dangerous misconception. AIP motor axonal neuropathy can rapidly mimic GBS with diaphragmatic and bulbar arrest.',
      },
    ],
    pearlFa:
      'مروارید بالینی پورفیری حاد متناوب (AIP): در زن جوان با درد شدید شکم (معاینه نرم)، ادرار شراب‌گون، هیپوناترمی و نوروپاتی حرکتی به AIP شک کنید؛ داروهای القاکننده CYP450 (فنیتوئین، باربیتورات، سولفونامید) را فوراً قطع کنید، همین وریدی (3–4 mg/kg/d) + دکستروز بدهید و اصلاح سدیم SIADH را به ≤8 mEq/L/24h محدود نگه دارید.',
    pearlEn:
      'AIP Critical Care Pearl: Suspect AIP in severe abdominal pain with a soft exam, dark urine, SIADH, and motor neuropathy; eliminate CYP450 triggers (phenytoin, barbiturates, sulfonamides), start IV hemin (3–4 mg/kg/d) + dextrose, and cap Na⁺ rise at ≤8 mEq/L/24h.',
  },
};

export const NEUROMUSCULAR_AUTO_CASE_LIST: readonly NeuromuscularAutoCaseSpec[] =
  NEUROMUSCULAR_AUTO_CASE_IDS.map((id) => NEUROMUSCULAR_AUTO_CASES[id]);

export function getClinicalNeuromuscularAutoCaseSpec(
  caseId: NeuromuscularAutoCaseId,
): NeuromuscularAutoCaseSpec {
  return NEUROMUSCULAR_AUTO_CASES[caseId];
}

export function createInitialClinicalNeuromuscularAutoState(): ClinicalNeuromuscularAutoState {
  return {
    view: 'hub',
    activeCaseId: null,
    activeRun: null,
    lastResult: null,
    caseResults: {},
  };
}

function clampControlValue(
  control: NeuromuscularAutoControlSpec,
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

export function simulateNeuromuscularAutoTelemetry(
  spec: NeuromuscularAutoCaseSpec,
  rawPrimary: number,
  rawSecondary: number,
): NeuromuscularAutoTelemetrySimulation {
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
    case 'myasthenic_crisis_nmj': {
      // pCtrl: PLEX Volume (0.4 - 2.0 PV, target 1.0 - 1.5)
      // sCtrl: Pyridostigmine Dose While Intubated (0 - 120 mg/6h, target 0 - 20)
      const cholBlockPenalty = sCtrl > 30 ? (sCtrl - 30) * 0.18 : 0;
      const overPlexPenalty = pCtrl > 1.6 ? (pCtrl - 1.6) * 18 : 0;
      predictedPrimary = clampAxis(
        12 + pCtrl * 24 - cholBlockPenalty - overPlexPenalty,
        10,
        58,
      );

      const secretionPenalty = sCtrl > 20 ? (sCtrl - 20) * 0.48 : 0;
      const coagPenalty = pCtrl > 1.6 ? (pCtrl - 1.6) * 40 : 0;
      predictedSecondary = clampAxis(
        66 + pCtrl * 20 - secretionPenalty - coagPenalty,
        30,
        98,
      );

      if (pCtrl > 1.6 || sCtrl > 30) {
        extraHazard = true;
      }
      clinicalIndexText =
        sCtrl > 30
          ? `CHOLINERGIC RISK · ${Math.round(sCtrl)} mg`
          : pCtrl > 1.6
            ? `COAGULOPATHY · ${pCtrl.toFixed(1)} PV`
            : `Dry Airway · ${pCtrl.toFixed(1)} PV`;
      break;
    }

    case 'gbs_diaphragmatic_dysautonomia': {
      // pCtrl: IVIG Rate (0.10 - 0.80 g/kg/d, target 0.35 - 0.45)
      // sCtrl: Short-Acting Autonomic SBP Ceiling (95 - 200 mmHg, target 135 - 155)
      const hyperviscosityPenalty = pCtrl > 0.55 ? (pCtrl - 0.55) * 28 : 0;
      const bpCrashPenalty = sCtrl < 125 ? (125 - sCtrl) * 0.25 : 0;
      predictedPrimary = clampAxis(
        15 + pCtrl * 36 - hyperviscosityPenalty - bpCrashPenalty,
        10,
        40,
      );

      const ivigFluidLoad = pCtrl > 0.55 ? (pCtrl - 0.55) * 45 : 0;
      predictedSecondary = clampAxis(sCtrl * 0.61 + ivigFluidLoad, 55, 145);

      if (pCtrl > 0.55 || sCtrl < 125 || sCtrl > 165) {
        extraHazard = true;
      }
      clinicalIndexText =
        pCtrl > 0.55
          ? `IVIG THROMBOSIS · ${pCtrl.toFixed(2)}`
          : sCtrl < 125
            ? `AUTONOMIC COLLAPSE · ${Math.round(sCtrl)}`
            : sCtrl > 165
              ? `SYMPATHETIC SURGE · ${Math.round(sCtrl)}`
              : `Autonomic Buffered · SBP ${Math.round(sCtrl)}`;
      break;
    }

    case 'cervical_sci_neurogenic_shock': {
      // pCtrl: Norepinephrine Target MAP (60 - 110 mmHg, target 84 - 92)
      // sCtrl: Isotonic Crystalloid Rate (50 - 400 mL/h, target 100 - 175)
      const cordEdemaPenalty = sCtrl > 200 ? (sCtrl - 200) * 0.06 : 0;
      const hypoVolPenalty = sCtrl < 75 ? (75 - sCtrl) * 0.14 : 0;
      const hyperMapBleed = pCtrl > 96 ? (pCtrl - 96) * 0.45 : 0;
      predictedPrimary = clampAxis(
        pCtrl - 14 - cordEdemaPenalty - hypoVolPenalty - hyperMapBleed,
        30,
        88,
      );

      const betaStim = (pCtrl - 60) * 1.05;
      const vagalOverload = sCtrl > 225 ? -(sCtrl - 225) * 0.08 : 0;
      predictedSecondary = clampAxis(44 + betaStim + vagalOverload, 36, 112);

      if (pCtrl > 96 || sCtrl > 225 || pCtrl < 75) {
        extraHazard = true;
      }
      clinicalIndexText =
        pCtrl > 96
          ? `CORD HEMORRHAGE · MAP ${Math.round(pCtrl)}`
          : sCtrl > 225
            ? `CORD/LUNG EDEMA · ${Math.round(sCtrl)} mL/h`
            : pCtrl < 75
              ? `CORD ISCHEMIA · MAP ${Math.round(pCtrl)}`
              : `Penumbra Safe · MAP ${Math.round(pCtrl)}`;
      break;
    }

    case 'tetanus_autonomic_spasm_storm': {
      // pCtrl: IV MgSO4 Infusion (0.50 - 4.50 g/h, target 2.00 - 3.00)
      // sCtrl: IV Benzodiazepine GABA Titration (2 - 24 mg/h, target 10 - 16)
      predictedPrimary = clampAxis(68 - pCtrl * 12 - sCtrl * 1.4, 4, 96);
      predictedSecondary = clampAxis(1.8 + pCtrl * 1.65, 1.5, 9.5);

      if (pCtrl > 3.25 || sCtrl > 18) {
        extraHazard = true;
      }
      clinicalIndexText =
        pCtrl > 3.25
          ? `MG²⁺ AV BLOCK · ${predictedSecondary.toFixed(1)}`
          : sCtrl > 18
            ? `PG ACIDOSIS · ${Math.round(sCtrl)} mg/h`
            : `DTR Intact · Mg ${predictedSecondary.toFixed(1)}`;
      break;
    }

    case 'acute_intermittent_porphyria_crisis': {
      // pCtrl: IV Hemin Dose (0.5 - 6.0 mg/kg/d, target 3.0 - 4.0)
      // sCtrl: 24h Na+ Rise Cap (0 - 16 mEq/L, target 5 - 8)
      const dextroseSynergy = sCtrl >= 4 && sCtrl <= 10 ? 8 : 0;
      predictedPrimary = clampAxis(
        88 - pCtrl * 15.5 - dextroseSynergy,
        6,
        94,
      );
      predictedSecondary = clampAxis(116 + sCtrl, 112, 135);

      if (pCtrl > 4.5 || sCtrl > 9) {
        extraHazard = true;
      }
      clinicalIndexText =
        sCtrl > 9
          ? `ODS RISK · ΔNa +${Math.round(sCtrl)}`
          : pCtrl > 4.5
            ? `HEMIN PHLEBITIS · ${pCtrl.toFixed(1)}`
            : `ODS Safe · ΔNa +${Math.round(sCtrl)}`;
      break;
    }
  }

  let primaryZone: NeuromuscularAutoPrimaryZone = 'target';
  if (predictedPrimary < spec.titration.targetPrimaryMin) {
    primaryZone = 'low_hazard';
  } else if (predictedPrimary > spec.titration.targetPrimaryMax) {
    primaryZone = 'high_hazard';
  }

  let secondaryZone: NeuromuscularAutoSecondaryZone = 'target';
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

  const neuralAtRisk = !isWithinSafeWindow;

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
    neuralAtRisk,
    isWithinSafeWindow,
    precisionPercent,
    primaryPoints,
    secondaryPoints,
  };
}

export function openClinicalNeuromuscularAutoCase(
  state: ClinicalNeuromuscularAutoState,
  caseId: NeuromuscularAutoCaseId,
): ClinicalNeuromuscularAutoState {
  const spec = getClinicalNeuromuscularAutoCaseSpec(caseId);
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

export function submitClinicalNeuromuscularAutoInterpretation(
  state: ClinicalNeuromuscularAutoState,
  optionId: string,
): ClinicalNeuromuscularAutoState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getClinicalNeuromuscularAutoCaseSpec(run.caseId);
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

export function submitClinicalNeuromuscularAutoStrategy(
  state: ClinicalNeuromuscularAutoState,
  optionId: string,
): ClinicalNeuromuscularAutoState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getClinicalNeuromuscularAutoCaseSpec(run.caseId);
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

export function setClinicalNeuromuscularAutoPrimary(
  state: ClinicalNeuromuscularAutoState,
  rawValue: number,
): ClinicalNeuromuscularAutoState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getClinicalNeuromuscularAutoCaseSpec(run.caseId);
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

export function setClinicalNeuromuscularAutoSecondary(
  state: ClinicalNeuromuscularAutoState,
  rawValue: number,
): ClinicalNeuromuscularAutoState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getClinicalNeuromuscularAutoCaseSpec(run.caseId);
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

export function selectClinicalNeuromuscularAutoReassessment(
  state: ClinicalNeuromuscularAutoState,
  optionId: string,
): ClinicalNeuromuscularAutoState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getClinicalNeuromuscularAutoCaseSpec(run.caseId);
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

export function submitClinicalNeuromuscularAutoStabilization(
  state: ClinicalNeuromuscularAutoState,
): ClinicalNeuromuscularAutoState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }

  const spec = getClinicalNeuromuscularAutoCaseSpec(run.caseId);
  const sim = simulateNeuromuscularAutoTelemetry(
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
          'هر دو کانال عصبی-عضلانی و اتونومیک در پنجره ایمن تثبیت شدند! پیش از ثبت نهایی، اقدام پیگیری بالینی را انتخاب کنید.',
        feedbackEn:
          'Both neuromuscular and autonomic channels are inside the safe window! Select the bedside follow-up safeguard before confirming.',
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

  const result: NeuromuscularAutoCaseResult = {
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
  const mergedBest: NeuromuscularAutoCaseResult =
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

export function tickClinicalNeuromuscularAutoCase(
  state: ClinicalNeuromuscularAutoState,
  deltaSeconds: number,
): ClinicalNeuromuscularAutoState {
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

export function returnToClinicalNeuromuscularAutoHub(
  state: ClinicalNeuromuscularAutoState,
): ClinicalNeuromuscularAutoState {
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

export function openClinicalNeuromuscularAutoCompleteView(
  state: ClinicalNeuromuscularAutoState,
): ClinicalNeuromuscularAutoState {
  const summary = computeClinicalNeuromuscularAutoSummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalNeuromuscularAutoSummary(
  state: ClinicalNeuromuscularAutoState,
): ClinicalNeuromuscularAutoSummary {
  const totalCases = NEUROMUSCULAR_AUTO_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let stabPrecSum = 0;

  for (const id of NEUROMUSCULAR_AUTO_CASE_IDS) {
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

  let rank: NeuromuscularAutoRank = 'neuro_resident';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'chief_neuromuscular_specialist';
  } else if (isComplete && totalStars >= 11) {
    rank = 'spinal_autonomic_director';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'nmj_fellow';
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
