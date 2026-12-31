import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const NEURO_ICU_CASE_IDS = [
  'ischemic_stroke_tpa',
  'ich_bp_reversal',
  'severe_tbi_icp',
  'status_epilepticus',
  'aneurysmal_sah',
] as const;

export type NeuroIcuCaseId = (typeof NEURO_ICU_CASE_IDS)[number];

export type NeuroIcuCategory =
  | 'neurovascular'
  | 'icp_herniation'
  | 'neuro_emergency';

export type NeuroIcuFilterCategory = 'all' | NeuroIcuCategory;

export type NeuroIcuView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type NeuroIcuStep = 'interpretation' | 'strategy' | 'stabilization';

export type IcpComplianceZone = 'overdrained' | 'compliant' | 'hypertensive';

export type CppPerfusionZone = 'ischemic' | 'target' | 'hyperemic';

export type NeuroIcuRank =
  | 'neuro_intern'
  | 'stroke_fellow'
  | 'neurocritical_specialist'
  | 'chief_neurointensivist';

export interface NeuroTelemetryMetricValue {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface NeuroIcuOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface NeuroControlSpec {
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

export interface NeuroTitrationSpec {
  modeLabelFa: string;
  modeLabelEn: string;
  baselineIcp: number;
  baselineMap: number;
  baselineSbp: number;
  baselineGcs: number;
  primaryControl: NeuroControlSpec;
  secondaryControl: NeuroControlSpec;
  targetIcpMin: number;
  targetIcpMax: number;
  targetCppMin: number;
  targetCppMax: number;
  targetSbpMax: number | null;
  targetGoalFa: string;
  targetGoalEn: string;
  overdrainedNoteFa: string;
  overdrainedNoteEn: string;
  compliantNoteFa: string;
  compliantNoteEn: string;
  hypertensiveIcpNoteFa: string;
  hypertensiveIcpNoteEn: string;
  ischemicCppNoteFa: string;
  ischemicCppNoteEn: string;
  hyperemicHazardNoteFa: string;
  hyperemicHazardNoteEn: string;
}

export interface NeuroIcuCaseSpec {
  id: NeuroIcuCaseId;
  code: string;
  index: number;
  category: NeuroIcuCategory;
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
  telemetryValues: readonly NeuroTelemetryMetricValue[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly NeuroIcuOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly NeuroIcuOptionSpec[];
  titration: NeuroTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly NeuroIcuOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActiveNeuroIcuRun {
  caseId: NeuroIcuCaseId;
  step: NeuroIcuStep;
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

export interface NeuroIcuCaseResult {
  caseId: NeuroIcuCaseId;
  score: number;
  stars: 1 | 2 | 3;
  diagnosticMistakes: number;
  titrationMistakes: number;
  interpretationAccuracyPercent: number;
  neuroPrecisionPercent: number;
  finalIcp: number;
  finalCpp: number;
  finalMap: number;
  elapsedSeconds: number;
}

export interface ClinicalNeuroIcuState {
  view: NeuroIcuView;
  activeCaseId: NeuroIcuCaseId | null;
  activeRun: ActiveNeuroIcuRun | null;
  lastResult: NeuroIcuCaseResult | null;
  caseResults: Partial<Record<NeuroIcuCaseId, NeuroIcuCaseResult>>;
}

export interface ClinicalNeuroIcuSummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageNeuroPrecision: number;
  rank: NeuroIcuRank;
}

export interface NeuroTelemetrySimulation {
  primaryValue: number;
  secondaryValue: number;
  predictedIcp: number;
  predictedMap: number;
  predictedSbp: number;
  predictedCpp: number;
  complianceInverted: boolean;
  icpZone: IcpComplianceZone;
  cppZone: CppPerfusionZone;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  icpPoints: readonly { t: number; mmHg: number }[];
  cppPoints: readonly { t: number; mmHg: number }[];
}

export const NEURO_ICU_CASES: Record<NeuroIcuCaseId, NeuroIcuCaseSpec> = {
  ischemic_stroke_tpa: {
    id: 'ischemic_stroke_tpa',
    code: 'NEU-01',
    index: 0,
    category: 'neurovascular',
    primarySystem: 'nervous',
    targetAnatomyId: 'cerebrum',
    targetScale: 'meso',
    titleFa: 'سکته مغزی ایسکمیک حاد (MCA) و کنترل فشار خون ترومبولیز',
    titleEn: 'Acute MCA Ischemic Stroke & Thrombolysis BP Control',
    subtitleFa: 'نجات ناحیه پنومبرا · کاهش کنترل‌شده فشار پیش از tPA',
    subtitleEn: 'Penumbra Preservation · Controlled Pre-tPA BP Reduction',
    patientProfileFa: 'بیمار ۶۴ ساله · همی‌پارزی راست ۹۰ دقیقه · NIHSS 14 · BP 208/112',
    patientProfileEn: '64-year-old · Right hemiparesis 90 min · NIHSS 14 · BP 208/112',
    clinicalSummaryFa:
      'بیمار ۹۰ دقیقه پس از شروع ناگهانی اختلال تکلم (آفازی) و ضعف سمت راست به واحد سکته منتقل شده است. سی‌تی‌اسکن مغز خونریزی را رد کرده و بیمار کاندیدای تزریق وریدی ترومبولیتیک (Alteplase / Tenecteplase) است؛ اما فشار خون ۲۰۸/۱۱۲ مانع شروع ایمن دارو شده است.',
    clinicalSummaryEn:
      'Patient arrives 90 minutes after sudden aphasia and right hemiparesis. Non-contrast CT excludes hemorrhage, making the patient eligible for IV thrombolysis, but BP 208/112 (MAP 144) exceeds the safe 185/110 threshold.',
    telemetryValues: [
      { id: 'bp', labelFa: 'فشار خون (SBP/DBP)', labelEn: 'Blood Pressure', value: '208/112', unit: 'mmHg', reference: '<185/110', status: 'critical' },
      { id: 'nihss', labelFa: 'امتیاز NIHSS', labelEn: 'NIHSS Score', value: '14', unit: 'pts', reference: '0–4 mild', status: 'critical' },
      { id: 'icp', labelFa: 'فشار داخل جمجمه', labelEn: 'Est. ICP', value: '13', unit: 'mmHg', reference: '5–15', status: 'normal' },
      { id: 'glucose', labelFa: 'قند خون مویرگی', labelEn: 'Capillary Glucose', value: '126', unit: 'mg/dL', reference: '70–180', status: 'normal' },
    ],
    interpretationPromptFa: 'چرا کاهش ناگهانی و شدید فشار خون (مثلاً تا ۱۱۰ سیستولیک) در این بیمار خطرناک است؟',
    interpretationPromptEn: 'Why is an abrupt, aggressive drop in systolic BP (e.g., to 110 mmHg) hazardous in acute ischemic stroke?',
    interpretationOptions: [
      {
        id: 'penumbra_collateral_collapse',
        isCorrect: true,
        labelFa: 'ناحیه نیمه‌زنده مغز (Penumbra) فاقد خودتنظیمی عروقی است و برای بقا به فشار پرفیوژن جانبی وابسته است؛ افت شدید فشار، ایسکمی را به انفارکتوس کامل تبدیل می‌کند',
        labelEn: 'The ischemic penumbra loses cerebral autoregulation and relies on collateral perfusion pressure; steep BP drops convert salvageable tissue into core infarct',
        rationaleFa:
          'دقیق است! در سکته ایسکمیک، هدف کاهش فشار فقط تا زیر آستانه ایمن ترومبولیز (<185/110 و حفظ <180/105) بدون سقوط شدید CPP است.',
        rationaleEn:
          'Exact! Thrombolysis requires lowering BP below 185/110 (then keeping <180/105) while avoiding hypotension that collapses collateral penumbral flow.',
      },
      {
        id: 'acute_hydrocephalus_primary',
        isCorrect: false,
        labelFa: 'بیمار دچار هیدروسفالی حاد و فتق مغزی فوری است و تنها نیاز به درناژ بطنی دارد',
        labelEn: 'The primary issue is acute hydrocephalus requiring immediate ventricular drainage',
        rationaleFa:
          'در ۹۰ دقیقه اول سکته ایسکمیک بدون خونریزی، ICP طبیعی (۱۳) است و اولویت، بازگشایی ایمن عروق و حفظ پنومبراست.',
        rationaleEn:
          'At 90 minutes with normal ICP (13 mmHg) and negative CT, the priority is controlled BP titration for reperfusion, not ventricular drainage.',
      },
      {
        id: 'bp_never_treated_tpa',
        isCorrect: false,
        labelFa: 'فشار بالای ۲۰۸/۱۱۲ برای شروع tPA هیچ منعی ندارد و نباید دارو داد',
        labelEn: 'BP 208/112 is completely safe for IV thrombolysis without antihypertensive therapy',
        rationaleFa:
          'تزریق ترومبولیتیک با فشار بالای ۱۸۵/۱۱۰ خطر خونریزی مرگبار داخل مغزی (sICH) را به‌شدت افزایش می‌دهد.',
        rationaleEn:
          'Administering IV thrombolysis above 185/110 dramatically escalates symptomatic intracranial hemorrhage risk.',
      },
    ],
    strategyPromptFa: 'ایمن‌ترین پروتکل دارویی برای آماده کردن فشار خون جهت ترومبولیز چیست؟',
    strategyPromptEn: 'Select the safest antihypertensive protocol to prepare this patient for IV thrombolysis:',
    strategyOptions: [
      {
        id: 'titratable_iv_nicardipine',
        isCorrect: true,
        labelFa: 'انفوزیون قابل‌تنظیم وریدی نیکاردیپین (یا لابتالول IV) با کاهش تدریجی سیستولیک به محدوده ایمن ۱۴۰–۱۷۵ + حفظ حجم مایع ایزوتونیک',
        labelEn: 'Titratable IV nicardipine (or IV labetalol) to ease SBP smoothly into 140–175 mmHg + isotonic euvolemic support',
        rationaleFa:
          'انتخاب طلایی! داروهای وریدی کوتاه‌اثر و قابل‌تیتر مانند نیکاردیپین امکان کنترل دقیق فشار بدون افت ناگهانی پرفیوژن پنومبرا را می‌دهند.',
        rationaleEn:
          'Gold standard! Short-acting titratable IV nicardipine smoothly crosses the 185/110 threshold without unpredictable hypotensive dips.',
      },
      {
        id: 'sublingual_nifedipine_bolus',
        isCorrect: false,
        labelFa: 'کپسول زیرزبانی نیفدیپین برای سقوط فوری فشار ظرف ۵ دقیقه',
        labelEn: 'Sublingual nifedipine capsule for rapid BP drop within 5 minutes',
        rationaleFa:
          'خطرناک است! نیفدیپین زیرزبانی افت فشار غیرقابل‌کنترل و پیش‌بینی‌ناپذیر ایجاد کرده و سکته مغزی را گسترش می‌دهد.',
        rationaleEn:
          'Contraindicated! Sublingual nifedipine triggers precipitous, uncontrollable hypotension and worsens cerebral ischemia.',
      },
      {
        id: 'hypotonic_d5w_bolus',
        isCorrect: false,
        labelFa: 'تزریق سریع سرم هیپوتونیک قندی (D5W) برای کاهش فشار خون',
        labelEn: 'Rapid hypotonic D5W infusion to lower blood pressure',
        rationaleFa:
          'مایعات هیپوتونیک و هیپرگلیسمی هر دو ادم مغزی و آسیب ناحیه ایسکمیک را تشدید می‌کنند.',
        rationaleEn:
          'Hypotonic glucose-containing fluids worsen cerebral edema and ischemic neurotoxicity.',
      },
    ],
    titration: {
      modeLabelFa: 'تیتر نیکاردیپین وریدی و حمایت حجم ایزوتونیک در پنجره ترومبولیز',
      modeLabelEn: 'IV Nicardipine Titration & Isotonic Euvolemic Support (Thrombolysis Window)',
      baselineIcp: 13,
      baselineMap: 144,
      baselineSbp: 208,
      baselineGcs: 13,
      primaryControl: {
        labelFa: 'انفوزیون نیکاردیپین وریدی',
        labelEn: 'IV Nicardipine Infusion',
        unit: 'mg/h',
        min: 0,
        max: 15,
        step: 1,
        initial: 0,
        targetMin: 6,
        targetMax: 10,
        optimal: 8,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'مایع نگهدارنده ایزوتونیک (نرمال سالین)',
        labelEn: 'Isotonic Crystalloid Euvolemia',
        unit: 'mL',
        min: 0,
        max: 1000,
        step: 50,
        initial: 0,
        targetMin: 300,
        targetMax: 600,
        optimal: 450,
        decimals: 0,
      },
      targetIcpMin: 6,
      targetIcpMax: 18,
      targetCppMin: 80,
      targetCppMax: 104,
      targetSbpMax: 180,
      targetGoalFa: 'کاهش ایمن SBP به زیر ۱۸۰ mmHg و تثبیت پرفیوژن پنومبرا (CPP ۸۰–۱۰۴ و ICP ≤ 18 mmHg)',
      targetGoalEn: 'Lower SBP below 180 mmHg while protecting penumbral perfusion (CPP 80–104 & ICP ≤ 18 mmHg)',
      overdrainedNoteFa: 'فشار داخل جمجمه به‌طور غیرعادی افت کرده است؛ حجم پایه را تنظیم کنید.',
      overdrainedNoteEn: 'Intracranial pressure is abnormally low; rebalance isotonic support.',
      compliantNoteFa: 'تعادل ایده‌آل ترومبولیز! فشار سیستولیک زیر آستانه ۱۸۰ تثبیت شده و پرفیوژن پنومبرا بدون خطر خونریزی حفظ شده است.',
      compliantNoteEn: 'Optimal thrombolysis window! SBP is safely below 180 mmHg while collateral penumbral CPP remains protected.',
      hypertensiveIcpNoteFa: 'اضافه‌بار مایع باعث افزایش ادم مغزی و بالا رفتن ICP شده است؛ حجم سرم را به محدوده ایزوولمیک برگردانید.',
      hypertensiveIcpNoteEn: 'Excessive fluid volume is driving cerebral edema and elevating ICP; pull volume back to euvolemia.',
      ischemicCppNoteFa: 'خطر ایسکمی پنومبرا (CPP < 80)! دوز نیکاردیپین بیش‌ازحد بالاست و جریان خون جانبی مغز در حال سقوط است.',
      ischemicCppNoteEn: 'Penumbral ischemia alert (CPP < 80)! Nicardipine is overshooting—reduce infusion to protect collateral flow.',
      hyperemicHazardNoteFa: 'فشار خون هنوز بالای آستانه ایمن ترومبولیز است (SBP > 180 یا CPP > 104): خطر خونریزی مغزی پس از tPA بسیار بالاست!',
      hyperemicHazardNoteEn: 'BP exceeds thrombolysis safety ceiling (SBP > 180 or CPP > 104): high hemorrhagic transformation risk—titrate nicardipine upward!',
    },
    reassessmentPromptFa: 'کدام پروتکل پایش پس از شروع ترومبولیز (tPA) برای کشف زودهنگام خونریزی مغزی الزامی است؟',
    reassessmentPromptEn: 'Which post-thrombolysis monitoring protocol is mandatory to detect early intracranial hemorrhage?',
    reassessmentOptions: [
      {
        id: 'q15m_neuro_bp_checks',
        isCorrect: true,
        labelFa: 'معاینه عصبی (NIHSS/مردمک‌ها) و کنترل فشار خون هر ۱۵ دقیقه در ۲ ساعت اول + سی‌تی‌اسکن فوری در صورت سردرد شدید یا افت هوشیاری',
        labelEn: 'Neuro checks & BP every 15 min for the first 2 hours + stat head CT for acute headache, vomiting, or neurologic decline',
        rationaleFa:
          'دقیق است! پایش هر ۱۵ دقیقه‌ای فشار خون و وضعیت عصبی و حفظ SBP زیر ۱۸۰/۱۰۵ به مدت ۲۴ ساعت ستون ایمنی پس از ترومبولیز است.',
        rationaleEn:
          'Correct! Q15-minute neuro/BP monitoring maintaining <180/105 for 24h enables rapid detection and reversal of post-tPA hemorrhage.',
      },
      {
        id: 'immediate_aspirin_heparin',
        isCorrect: false,
        labelFa: 'شروع فوری آسپیرین و انفوزیون هپارین وریدی هم‌زمان با تزریق tPA',
        labelEn: 'Start aspirin and IV heparin immediately alongside IV alteplase',
        rationaleFa:
          'ممنوع است! داروهای ضدپلاکت و ضدانعقاد تا ۲۴ ساعت پس از ترومبولیز و تأیید عدم خونریزی در سی‌تی کنترلی نباید داده شوند.',
        rationaleEn:
          'Contraindicated! Antithrombotics are withheld for 24 hours until follow-up neuroimaging rules out hemorrhage.',
      },
      {
        id: 'check_bp_next_morning',
        isCorrect: false,
        labelFa: 'کنترل فشار خون تنها یک‌بار در صبح روز بعد',
        labelEn: 'Recheck blood pressure once the following morning',
        rationaleFa:
          'جهش فشار خون در ساعات اول پس از tPA عامل اصلی خونریزی مرگبار مغزی است و نیازمند پایش هر ۱۵ دقیقه است.',
        rationaleEn:
          'Uncontrolled BP spikes in the first hours post-tPA drive fatal hemorrhage; q15m checks are mandatory.',
      },
    ],
    pearlFa:
      'در سکته ایسکمیک کاندیدای ترومبولیز، فشار خون را با داروی وریدی قابل‌تنظیم (نیکاردیپین/لابتالول) به‌آرامی زیر ۱۸۵/۱۱۰ بیاورید و ۲۴ ساعت زیر ۱۸۰/۱۰۵ نگه دارید — بدون سقوط ناگهانی که پنومبرا را نابود کند.',
    pearlEn:
      'For thrombolysis-eligible ischemic stroke, use titratable IV agents to bring BP smoothly below 185/110 and hold <180/105 for 24h—never crashing CPP below penumbral collateral needs.',
  },

  ich_bp_reversal: {
    id: 'ich_bp_reversal',
    code: 'NEU-02',
    index: 1,
    category: 'neurovascular',
    primarySystem: 'nervous',
    targetAnatomyId: 'cerebrum',
    targetScale: 'meso',
    titleFa: 'خونریزی خودبه‌خودی داخل مغزی (ICH) و مهار گسترش هماتوم',
    titleEn: 'Hypertensive Intracerebral Hemorrhage (ICH) & Hematoma Control',
    subtitleFa: 'هدف سیستولیک ۱۴۰ · مهار ادم اطراف هماتوم با سالین هیپرتونیک',
    subtitleEn: 'Target SBP ~140 · Perihematomal Edema Control with Hypertonic Saline',
    patientProfileFa: 'بیمار ۶۸ ساله · سردرد صاعقه‌ای و خواب‌آلودگی · GCS 11 · BP 214/116',
    patientProfileEn: '68-year-old · Thunderclap headache & lethargy · GCS 11 · BP 214/116',
    clinicalSummaryFa:
      'بیمار با سابقه فشار خون کنترل‌نشده و مصرف وارفارین با کاهش سطح هوشیاری (GCS 11) مراجعه کرده است. سی‌تی‌اسکن مغز هماتوم ۲۴ میلی‌لیتری در هسته‌های قاعده‌ای همراه با ادم اطراف آن نشان می‌دهد (ICP 21، فشار خون ۲۱۴/۱۱۶).',
    clinicalSummaryEn:
      'Patient with uncontrolled hypertension presents lethargic (GCS 11). Head CT confirms a 24 mL basal ganglia hemorrhage with surrounding edema, BP 214/116 (MAP 149), and elevated ICP at 21 mmHg.',
    telemetryValues: [
      { id: 'bp', labelFa: 'فشار خون (SBP/DBP)', labelEn: 'Blood Pressure', value: '214/116', unit: 'mmHg', reference: 'Target ~140', status: 'critical' },
      { id: 'icp', labelFa: 'فشار داخل جمجمه', labelEn: 'ICP Level', value: '21', unit: 'mmHg', reference: '≤20', status: 'critical' },
      { id: 'gcs', labelFa: 'مقیاس کمای گلاسکو', labelEn: 'GCS Score', value: '11', unit: 'E3V3M5', reference: '15', status: 'caution' },
      { id: 'inr', labelFa: 'شاخص انعقادی INR', labelEn: 'Coag INR', value: '3.4', unit: 'ratio', reference: '<1.3', status: 'critical' },
    ],
    interpretationPromptFa: 'دو تهدید هم‌زمان و فوری که در ساعات اول این خونریزی مغزی (ICH) مرگبار هستند کدامند؟',
    interpretationPromptEn: 'Which two simultaneous acute threats drive early mortality in this ICH case?',
    interpretationOptions: [
      {
        id: 'hematoma_expansion_and_icp',
        isCorrect: true,
        labelFa: 'گسترش سریع هماتوم (ناشی از فشار خون ۲۱۴ و INR بالا) همراه با افزایش فشار داخل جمجمه (ICP 21) و ادم اطراف هماتوم',
        labelEn: 'Rapid hematoma expansion (driven by SBP 214 + coagulopathy INR 3.4) paired with rising ICP from perihematomal edema',
        rationaleFa:
          'دقیق است! بیشترین گسترش هماتوم در ۶ ساعت اول رخ می‌دهد؛ هم‌زمان کنترل روان فشار سیستولیک به ~۱۴۰ و خنثی‌سازی ضدانعقاد جان بیمار را نجات می‌دهد.',
        rationaleEn:
          'Spot on! Hematoma growth peaks in the first hours; smooth SBP targeting (~140) plus rapid anticoagulation reversal and edema control are vital.',
      },
      {
        id: 'acute_ischemia_needs_tpa',
        isCorrect: false,
        labelFa: 'انسداد شریان مغزی که نیازمند تزریق فوری ترومبولیتیک (tPA) است',
        labelEn: 'Acute arterial occlusion requiring immediate IV thrombolysis (tPA)',
        rationaleFa:
          'تزریق ترومبولیتیک در خونریزی داخل مغزی (ICH) به‌طور مطلق ممنوع و کشنده است!',
        rationaleEn:
          'IV thrombolysis in confirmed intracranial hemorrhage is an absolute lethal contraindication.',
      },
      {
        id: 'benign_migraine_aura',
        isCorrect: false,
        labelFa: 'حمله میگرن ساده بدون نیاز به بستری در Neuro-ICU',
        labelEn: 'Uncomplicated migraine aura requiring outpatient analgesia only',
        rationaleFa:
          'هماتوم ۲۴ میلی‌لیتری، GCS 11 و ICP 21 یک اورژانس بحرانی Neuro-ICU است.',
        rationaleEn:
          'A 24 mL basal ganglia hematoma with GCS 11 and ICP 21 is a high-acuity neurocritical emergency.',
      },
    ],
    strategyPromptFa: 'پروتکل استاندارد و ایمن برای مهار گسترش خونریزی و ادم مغزی در این بیمار کدام است؟',
    strategyPromptEn: 'Choose the evidence-based Neuro-ICU protocol to halt hematoma expansion and control ICP:',
    strategyOptions: [
      {
        id: 'pcc_vitk_nicardipine_hts',
        isCorrect: true,
        labelFa: 'خنثی‌سازی فوری وارفارین (4F-PCC + ویتامین K وریدی) + کاهش روان و پایدار SBP به ۱۳۰–۱۵۰ با نیکاردیپین + سالین هیپرتونیک ۳٪ برای کاهش ICP',
        labelEn: 'Urgent warfarin reversal (4F-PCC + IV Vitamin K) + smooth IV nicardipine targeting SBP 130–150 + 3% hypertonic saline for ICP',
        rationaleFa:
          'انتخاب طلایی! ترکیب PCC سریع، کنترل یکنواخت فشار سیستولیک حدود ۱۴۰ (بدون نوسان شدید یا افت به زیر ۱۱۰) و اسموتراپی، از رشد هماتوم و فتق مغزی جلوگیری می‌کند.',
        rationaleEn:
          'Gold standard! 4F-PCC rapidly normalizes INR while smooth SBP reduction (~140) and hypertonic saline curb both bleeding and mass effect.',
      },
      {
        id: 'crash_sbp_below_100',
        isCorrect: false,
        labelFa: 'رساندن سریع فشار سیستولیک به زیر ۹۵ میلی‌متر جیوه برای توقف کامل خونریزی',
        labelEn: 'Crash systolic BP below 95 mmHg immediately to stop bleeding',
        rationaleFa:
          'خطرناک است! افت بیش‌ازحد فشار سیستولیک به زیر ۱۱۰ در ICH باعث آسیب حاد کلیوی و ایسکمی حاشیه هماتوم می‌شود (کارآزمایی ATACH-2).',
        rationaleEn:
          'Hazardous! Dropping SBP below 110 in acute ICH increases renal injury and perihematomal ischemia without extra benefit.',
      },
      {
        id: 'high_dose_dexamethasone',
        isCorrect: false,
        labelFa: 'تجویز دگزامتازون وریدی با دوز بالا برای جذب سریع خونریزی مغزی',
        labelEn: 'High-dose IV dexamethasone to reabsorb intracerebral blood',
        rationaleFa:
          'کورتیکواستروئیدها در خونریزی مغزی (ICH) بی‌اثرند و خطر عفونت و هیپرگلیسمی را افزایش می‌دهند.',
        rationaleEn:
          'Corticosteroids provide no benefit in ICH and increase infectious and hyperglycemic complications.',
      },
    ],
    titration: {
      modeLabelFa: 'تیتر هم‌زمان نیکاردیپین (هدف SBP ~۱۴۰) و سالین هیپرتونیک ۳٪',
      modeLabelEn: 'Dual Titration: IV Nicardipine (Target SBP ~140) & 3% Hypertonic Saline',
      baselineIcp: 21,
      baselineMap: 149,
      baselineSbp: 214,
      baselineGcs: 11,
      primaryControl: {
        labelFa: 'انفوزیون نیکاردیپین وریدی',
        labelEn: 'IV Nicardipine Infusion',
        unit: 'mg/h',
        min: 0,
        max: 16,
        step: 1,
        initial: 0,
        targetMin: 8,
        targetMax: 12,
        optimal: 10,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'بولوس سالین هیپرتونیک ۳٪ (اسموتراپی)',
        labelEn: '3% Hypertonic Saline Bolus',
        unit: 'mL',
        min: 0,
        max: 300,
        step: 25,
        initial: 0,
        targetMin: 125,
        targetMax: 225,
        optimal: 175,
        decimals: 0,
      },
      targetIcpMin: 6,
      targetIcpMax: 18,
      targetCppMin: 68,
      targetCppMax: 88,
      targetSbpMax: 150,
      targetGoalFa: 'کاهش پایدار SBP به زیر ۱۵۰ (حوالی ۱۴۰)، مهار ICP زیر ۱۸ و حفظ CPP در بازه ۶۸–۸۸ mmHg',
      targetGoalEn: 'Smoothly hold SBP ≤ 150 (near 140), pull ICP ≤ 18, and preserve CPP 68–88 mmHg',
      overdrainedNoteFa: 'اسموتراپی بیش‌ازحد! سدیم سرم به‌سرعت بالا می‌رود و خطر آسیب اسموتیک و هیپرناترمی ایجاد می‌کند.',
      overdrainedNoteEn: 'Excessive osmotherapy! Rapid serum Na⁺ surge risks hypernatremia and osmotic demyelination.',
      compliantNoteFa: 'تثبیت دقیق Neuro-ICU: فشار سیستولیک در ناحیه ~۱۴۰ مهار شد، ادم اطراف هماتوم فروکش کرد و شکل موج P1 > P2 بازگشت.',
      compliantNoteEn: 'Ideal ICH stabilization: SBP is anchored near 140 mmHg, ICP compliance restored (P1 > P2), and CPP is protected.',
      hypertensiveIcpNoteFa: 'فشار داخل جمجمه همچنان بالاست (ICP > 18): سالین هیپرتونیک ۳٪ برای کشیدن آب از بافت ادماتوز ناکافی است.',
      hypertensiveIcpNoteEn: 'Persistent intracranial hypertension (ICP > 18): titrate 3% hypertonic saline upward to relieve perihematomal edema.',
      ischemicCppNoteFa: 'سقوط بیش‌ازحد فشار خون (CPP < 68)! افت شدید فشار باعث ایسکمی حاشیه هماتوم و آسیب کلیه می‌شود؛ نیکاردیپین را کم کنید.',
      ischemicCppNoteEn: 'Excessive BP drop (CPP < 68)! Overshooting threatens perihematomal ischemia and AKI—ease nicardipine back.',
      hyperemicHazardNoteFa: 'خطر گسترش هماتوم (SBP > 150 یا CPP > 88): فشار شریانی هنوز بیش‌ازحد بالاست و خونریزی می‌تواند گسترش یابد!',
      hyperemicHazardNoteEn: 'Hematoma expansion hazard (SBP > 150 or CPP > 88): arterial pressure remains too high—increase nicardipine.',
    },
    reassessmentPromptFa: 'کدام اقدام پایشی پس از تثبیت فشار خون و اسموتراپی در ICH حیاتی است؟',
    reassessmentPromptEn: 'Which bedside reassessment is essential after initial ICH BP control and osmotherapy?',
    reassessmentOptions: [
      {
        id: 'repeat_inr_na_head_ct',
        isCorrect: true,
        labelFa: 'کنترل مجدد INR (پس از ۳۰ دقیقه)، پایش سدیم سرم (هدف Na⁺ ۱۴۵–۱۵۰) و سی‌تی‌اسکن مغز کنترلی در ۶ ساعت برای ارزیابی ثبات حجم هماتوم',
        labelEn: 'Recheck INR at 30 min, monitor serum Na⁺ (target 145–150 mEq/L), and obtain stability head CT at 6h to confirm no hematoma growth',
        rationaleFa:
          'دقیق است! تأیید برگشت INR زیر ۱.۳، کنترل ایمن سدیم سرم و تصویربرداری کنترلی از رشد خاموش هماتوم جلوگیری می‌کند.',
        rationaleEn:
          'Correct! Verifying INR <1.3, tracking serum sodium safely, and repeating CT confirm durable hemostasis.',
      },
      {
        id: 'start_full_enoxaparin_now',
        isCorrect: false,
        labelFa: 'تزریق فوری انوکساپارین درمانی با دوز کامل در ساعت اول',
        labelEn: 'Start therapeutic-dose enoxaparin in the first hour',
        rationaleFa:
          'ضدانعقاد درمانی در خونریزی حاد مغزی باعث گسترش فاجعه‌بار هماتوم می‌شود.',
        rationaleEn:
          'Therapeutic anticoagulation during acute ICH drives catastrophic re-bleeding.',
      },
      {
        id: 'lay_patient_flat_trendelenburg',
        isCorrect: false,
        labelFa: 'قرار دادن بیمار در وضعیت سر به پایین (ترندلنبرگ)',
        labelEn: 'Place the patient head-down in Trendelenburg position',
        rationaleFa:
          'وضعیت سر به پایین تخلیه وریدی ژوگولار را مختل کرده و ICP را به شکل خطرناکی بالا می‌برد؛ زاویه سر تخت باید ۳۰ درجه بالا باشد.',
        rationaleEn:
          'Head-down positioning impairs jugular venous drainage and spikes ICP; elevate head of bed to 30°.',
      },
    ],
    pearlFa:
      'در خونریزی مغزی (ICH)، کاهش روان و بدون نوسان فشار سیستولیک به حدود ۱۴۰ (نه زیر ۱۱۰)، برگشت سریع ضدانعقاد (4F-PCC) و زاویه ۳۰ درجه سر تخت، کلید جلوگیری از گسترش هماتوم هستند.',
    pearlEn:
      'In acute ICH, smooth non-fluctuating SBP control near 140 mmHg (avoiding <110), immediate 4F-PCC reversal, and 30° head elevation are the pillars of survival.',
  },

  severe_tbi_icp: {
    id: 'severe_tbi_icp',
    code: 'NEU-03',
    index: 2,
    category: 'icp_herniation',
    primarySystem: 'nervous',
    targetAnatomyId: 'brain',
    targetScale: 'meso',
    titleFa: 'ترومای شدید مغزی (TBI) و بحران افزایش فشار داخل جمجمه',
    titleEn: 'Severe TBI & Intracranial Hypertension (Monro-Kellie Crisis)',
    subtitleFa: 'وارونگی موج P2 > P1 · تعادل اسموتراپی و حمایت CPP',
    subtitleEn: 'P2 > P1 Compliance Inversion · Osmotherapy + CPP Support',
    patientProfileFa: 'بیمار ۲۷ ساله · تصادف موتور · GCS 7 · ICP 31 mmHg · CPP 59',
    patientProfileEn: '27-year-old · Motorcycle trauma · GCS 7 · ICP 31 mmHg · CPP 59',
    clinicalSummaryFa:
      'بیمار با ترومای شدید سر لوله‌گذاری شده و سنسور پارانشیمی ICP در Neuro-ICU برای وی تعبیه شده است. فشار داخل جمجمه به ۳۱ میلی‌متر جیوه رسیده، موج P2 از P1 بلندتر شده (افت کمپلیانس مغز)، مردمک چپ گشادتر شده و پرفیوژن مغزی (CPP) به ۵۹ سقوط کرده است.',
    clinicalSummaryEn:
      'Intubated severe TBI patient with a parenchymal ICP bolt spikes to ICP 31 mmHg. Waveform shows inverted P2 > P1 compliance, early left anisocoria, MAP 90, and falling cerebral perfusion pressure (CPP 59).',
    telemetryValues: [
      { id: 'icp', labelFa: 'فشار داخل جمجمه', labelEn: 'ICP Bolt', value: '31', unit: 'mmHg', reference: '≤20', status: 'critical' },
      { id: 'cpp', labelFa: 'فشار پرفیوژن (CPP)', labelEn: 'CPP (MAP-ICP)', value: '59', unit: 'mmHg', reference: '60–70', status: 'critical' },
      { id: 'wave', labelFa: 'نسبت موج P2/P1', labelEn: 'P2/P1 Ratio', value: '1.45', unit: 'Inv', reference: '<0.8', status: 'critical' },
      { id: 'gcs', labelFa: 'مقیاس کما (GCS)', labelEn: 'GCS Score', value: '7T', unit: 'Intub', reference: '15', status: 'critical' },
    ],
    interpretationPromptFa: 'بر اساس دکترین مونرو-کلی و فرمول CPP = MAP − ICP، تفسیر دقیق موج P2 > P1 در این بیمار چیست؟',
    interpretationPromptEn: 'Under the Monro-Kellie doctrine and CPP = MAP − ICP, what does an inverted P2 > P1 ICP waveform signify?',
    interpretationOptions: [
      {
        id: 'exhausted_compliance_herniation',
        isCorrect: true,
        labelFa: 'تخلیه کامل ظرفیت جبرانی جمجمه (افت شدید کمپلیانس مغز) و آستانه فتق مغزی — هر افزایش کوچک حجم، ICP را جهشی بالا برده و CPP را قطع می‌کند',
        labelEn: 'Exhausted intracranial compliance nearing herniation—tiny volume increases trigger exponential ICP spikes that crush CPP',
        rationaleFa:
          'دقیق است! در حالت طبیعی موج ضربانی P1 بلندتر از موج جزرومدی P2 است؛ غلبه P2 بر P1 هشدار قرمز سفتی مغز و خطر فتق است.',
        rationaleEn:
          'Exact! Normally percussion wave P1 exceeds tidal wave P2; P2 > P1 signals critically stiff intracranial compliance and imminent herniation.',
      },
      {
        id: 'normal_healthy_waveform',
        isCorrect: false,
        labelFa: 'الگوی کاملاً طبیعی موج مغزی بدون نیاز به مداخله فوری',
        labelEn: 'Normal physiological ICP waveform requiring observation only',
        rationaleFa:
          'ICP برابر ۳۱ و نسبت P2/P1 برابر ۱.۴۵ نشان‌دهنده بحران شدید فشار داخل جمجمه و تهدید فتق آنکال است.',
        rationaleEn:
          'ICP 31 mmHg with P2/P1 1.45 and anisocoria represents life-threatening intracranial hypertension.',
      },
      {
        id: 'pure_hypotension_only',
        isCorrect: false,
        labelFa: 'افت فشار خون ساده بدون هیچ نقشی از ادم مغزی',
        labelEn: 'Simple peripheral hypotension unrelated to cerebral edema',
        rationaleFa:
          'فشار متوسط شریانی (MAP) هنوز ۹۰ است، اما ICP بحرانی ۳۱ باعث سقوط CPP (۹۰ − ۳۱ = ۵۹) شده است.',
        rationaleEn:
          'MAP is 90 mmHg; the crashing CPP (59) is driven primarily by dangerously elevated ICP (31 mmHg).',
      },
    ],
    strategyPromptFa: 'مؤثرترین رویکرد دوگانه خط اول برای شکستن بحران ICP و بازیابی CPP به محدوده ۶۰–۷۰ چیست؟',
    strategyPromptEn: 'Select the strongest first-line dual strategy to break this ICP crisis and restore CPP 60–70 mmHg:',
    strategyOptions: [
      {
        id: 'tier1_hts_and_norepi_cpp',
        isCorrect: true,
        labelFa: 'بالا بردن سر تخت ۳۰ درجه + بولوس اسموتراپی سالین هیپرتونیک (یا مانیتول) برای کاهش فوری ICP + حمایت وازوپرسور (نورآدرنالین) برای حفظ CPP ۶۲–۷۶',
        labelEn: '30° head-of-bed elevation + hypertonic saline osmotherapy to drop ICP + titrated norepinephrine to defend CPP 62–76 mmHg',
        rationaleFa:
          'انتخاب طلایی! اسموتراپی با ایجاد گرادیان اسمزی، آب اضافی پارانشیم مغز را تخلیه می‌کند و نورآدرنالین با حفظ MAP مانع افت ایسکمیک CPP در برابر آرام‌بخشی می‌شود.',
        rationaleEn:
          'Gold standard! Hypertonic saline draws parenchymal edema out rapidly while norepinephrine protects MAP and CPP during deep neuro-sedation.',
      },
      {
        id: 'prolonged_extreme_hyperventilation',
        isCorrect: false,
        labelFa: 'هیپرونتیلاسیون شدید و طولانی (PaCO₂ زیر ۲۰) به عنوان درمان دائمی',
        labelEn: 'Prolonged aggressive hyperventilation (PaCO₂ < 20 mmHg) as definitive therapy',
        rationaleFa:
          'خطرناک است! کاهش شدید و طولانی PaCO₂ باعث انقباض شدید عروق مغزی و ایسکمی گسترده مغز می‌شود.',
        rationaleEn:
          'Prolonged severe hyperventilation induces profound cerebral vasoconstriction and secondary ischemic brain injury.',
      },
      {
        id: 'iv_nitroprusside_lower_map',
        isCorrect: false,
        labelFa: 'انفوزیون نیتروپروساید برای کاهش شدید فشار خون شریانی (MAP به ۵۵)',
        labelEn: 'IV nitroprusside infusion to drop MAP to 55 mmHg',
        rationaleFa:
          'فاجعه‌بار است! کاهش MAP در برابر ICP بالا، فشار پرفیوژن مغز (CPP) را به زیر ۳۰ رسانده و مرگ مغزی ایجاد می‌کند؛ همچنین گشادکننده‌های عروقی حجم خون داخل جمجمه را بیشتر می‌کنند.',
        rationaleEn:
          'Catastrophic! Vasodilators raise cerebral blood volume (raising ICP) while dropping MAP, collapsing CPP into global ischemia.',
      },
    ],
    titration: {
      modeLabelFa: 'مدیریت Monro-Kellie: اسموتراپی سالین هیپرتونیک + نورآدرنالین برای CPP',
      modeLabelEn: 'Monro-Kellie Titration: Hypertonic Saline Osmotherapy & Norepinephrine CPP Support',
      baselineIcp: 31,
      baselineMap: 76,
      baselineSbp: 112,
      baselineGcs: 7,
      primaryControl: {
        labelFa: 'اسموتراپی سالین هیپرتونیک ۳٪',
        labelEn: '3% Hypertonic Saline Osmotherapy',
        unit: 'mL',
        min: 0,
        max: 250,
        step: 25,
        initial: 0,
        targetMin: 125,
        targetMax: 200,
        optimal: 150,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'نورآدرنالین حمایتی (حفظ CPP)',
        labelEn: 'Norepinephrine Support (CPP)',
        unit: 'mcg/kg/min',
        min: 0,
        max: 0.3,
        step: 0.02,
        initial: 0.02,
        targetMin: 0.08,
        targetMax: 0.16,
        optimal: 0.12,
        decimals: 2,
      },
      targetIcpMin: 6,
      targetIcpMax: 20,
      targetCppMin: 62,
      targetCppMax: 76,
      targetSbpMax: null,
      targetGoalFa: 'کاهش ICP به ≤ 20 mmHg (بازیابی موج P1 > P2) و تثبیت هم‌زمان CPP در محدوده ایمن ۶۲–۷۶ mmHg',
      targetGoalEn: 'Drive ICP ≤ 20 mmHg (restore P1 > P2 compliance) while locking CPP cleanly inside 62–76 mmHg',
      overdrainedNoteFa: 'دوز اسموتراپی بیش‌ازحد بالاست! خطر هیپرناترمی شدید (>160) و آسیب اسموتیک کلیه و مغز.',
      overdrainedNoteEn: 'Excessive osmotherapy bolus! Risk of severe hypernatremia (>160 mEq/L) and renal injury.',
      compliantNoteFa: 'بحران ICP مهار شد! شکل موج طبیعی P1 > P2 بازگشت و پرفیوژن مغزی (CPP) دقیقاً در محدوده طلایی قرار دارد.',
      compliantNoteEn: 'ICP crisis broken! Normal P1 > P2 compliance wave restored and CPP is locked in the neuroprotective target band.',
      hypertensiveIcpNoteFa: 'فشار داخل جمجمه همچنان بحرانی است (ICP > 20 · P2 > P1): خطر فتق مغزی بالاست؛ دوز سالین هیپرتونیک را افزایش دهید!',
      hypertensiveIcpNoteEn: 'Refractory intracranial hypertension (ICP > 20 · P2 > P1): herniation risk persists—increase hypertonic saline!',
      ischemicCppNoteFa: 'افت پرفیوژن مغزی (CPP < 62)! مغز آسیب‌دیده دچار ایسکمی ثانویه است؛ نورآدرنالین را برای بالا آوردن MAP تنظیم کنید.',
      ischemicCppNoteEn: 'Cerebral hypoperfusion (CPP < 62)! Secondary ischemia imminent—titrate norepinephrine upward to lift MAP.',
      hyperemicHazardNoteFa: 'CPP بیش‌ازحد بالاست (> 76)! فشار بیش‌ازحد وازوپرسور باعث هایپرمی مغزی، تشدید ادم و خطر ARDS می‌شود.',
      hyperemicHazardNoteEn: 'Excessive CPP (> 76)! Aggressive vasopressors worsen cerebral hyperemia, edema, and ARDS risk—ease norepinephrine back.',
    },
    reassessmentPromptFa: 'در صورت مقاوم ماندن ICP بالای ۲۲ پس از اسموتراپی و آرام‌بخشی، گام پایش و ارتقای بعدی (Tier 2/3) چیست؟',
    reassessmentPromptEn: 'If ICP remains > 22 mmHg despite Tier-1 osmotherapy and sedation, what is the next Neuro-ICU check?',
    reassessmentOptions: [
      {
        id: 'check_na_osmolality_ct_neurosurg',
        isCorrect: true,
        labelFa: 'پایش اسمولالیته/سدیم سرم، اطمینان از عدم انسداد یقه گردنی، تکرار سی‌تی‌اسکن اورژانسی برای ضایعه قابل‌تخلیه و مشاوره جراحی اعصاب (EVD / کرانیوکتومی)',
        labelEn: 'Check serum Na⁺/osmolality, ensure neutral neck alignment without tight collar, repeat stat CT for mass lesion, and consult neurosurgery (EVD / decompression)',
        rationaleFa:
          'دقیق است! رفع علل مکانیکی بازگشت وریدی، کنترل اسمولالیته و شناسایی هماتوم نیازمند تخلیه جراحی از فتق برگشت‌ناپذیر پیشگیری می‌کند.',
        rationaleEn:
          'Correct! Verifying venous outflow, osmotic safety ceiling, and surgical mass lesions prevents irreversible transtentorial herniation.',
      },
      {
        id: 'remove_icp_monitor_immediately',
        isCorrect: false,
        labelFa: 'خارج کردن فوری سنسور ICP برای کم کردن هشدارهای مانیتور',
        labelEn: 'Remove the ICP bolt immediately to silence alarms',
        rationaleFa:
          'خارج کردن مانیتور، پزشک را در برابر افزایش خاموش فشار داخل جمجمه و فتق مغزی نابینا می‌کند.',
        rationaleEn:
          'Removing ICP monitoring blinds the ICU team to recurrent herniation surges.',
      },
      {
        id: 'give_hypotonic_saline_flush',
        isCorrect: false,
        labelFa: 'تزریق سرم نیم‌نرمال (0.45% NaCl) برای کاهش سدیم',
        labelEn: 'Infuse hypotonic 0.45% saline to lower sodium',
        rationaleFa:
          'مایعات هیپوتونیک به درون بافت مغز نفوذ کرده و ادم مغزی را به‌شدت بدتر می‌کنند.',
        rationaleEn:
          'Hypotonic fluids shift free water directly into brain parenchyma and spike ICP.',
      },
    ],
    pearlFa:
      'در ترومای شدید مغزی (TBI)، معادله حیاتی CPP = MAP − ICP است: همیشه ICP را زیر ۲۰ نگه دارید (بازیابی موج P1 > P2 با اسموتراپی) و هم‌زمان CPP را با نورآدرنالین در بازه ۶۰–۷۵ حفظ کنید.',
    pearlEn:
      'In severe TBI, live by CPP = MAP − ICP: pull ICP ≤ 20 mmHg (restoring P1 > P2 compliance via osmotherapy) while defending CPP at 60–75 mmHg without excessive vasopressor overload.',
  },

  status_epilepticus: {
    id: 'status_epilepticus',
    code: 'NEU-04',
    index: 3,
    category: 'neuro_emergency',
    primarySystem: 'nervous',
    targetAnatomyId: 'brainstem',
    targetScale: 'meso',
    titleFa: 'صرع پایدار تشنجی (Status Epilepticus) و حفاظت نورومتابولیک',
    titleEn: 'Refractory Status Epilepticus & Neuro-Metabolic Protection',
    subtitleFa: 'مهار طوفان گلوتامات · تعادل انفوزیون میدازولام و نورموکاپنی',
    subtitleEn: 'Halting Excitotoxicity · Midazolam Infusion & Normocapnic Ventilation',
    patientProfileFa: 'بیمار ۴۱ ساله · تشنج مداوم ۲۵ دقیقه · PaCO₂ 50 · ICP 25 · MAP 104',
    patientProfileEn: '41-year-old · Seizing 25 min · PaCO₂ 50 · ICP 25 · MAP 104',
    clinicalSummaryFa:
      'بیمار با تشنج تونیک-کلونیک مداوم پس از عدم پاسخ به دوزهای اولیه بنزودیازپین و لوتیراستام، در Neuro-ICU لوله‌گذاری شده است. متابولیسم انفجاری مغز و هیپرکاپنی (PaCO₂ 50) باعث اتساع عروق مغزی و جهش ICP به ۲۵ شده است.',
    clinicalSummaryEn:
      'Patient in refractory convulsive status epilepticus despite first- and second-line loads is intubated in Neuro-ICU. Excitotoxic hypermetabolism plus hypercapnia (PaCO₂ 50) dilate cerebral vessels, driving ICP to 25 mmHg.',
    telemetryValues: [
      { id: 'dur', labelFa: 'مدت تشنج فعال', labelEn: 'Seizure Duration', value: '25', unit: 'min', reference: '<5 min', status: 'critical' },
      { id: 'icp', labelFa: 'فشار داخل جمجمه', labelEn: 'Metabolic ICP', value: '25', unit: 'mmHg', reference: '≤20', status: 'critical' },
      { id: 'paco2', labelFa: 'فشار PaCO₂ شریانی', labelEn: 'Arterial PaCO₂', value: '50', unit: 'mmHg', reference: '35–40', status: 'caution' },
      { id: 'lactate', labelFa: 'لاکتات سرم', labelEn: 'Serum Lactate', value: '7.4', unit: 'mmol/L', reference: '<2.0', status: 'critical' },
    ],
    interpretationPromptFa: 'چرا تداوم تشنج بالای ۲۰ دقیقه همراه با هیپرکاپنی (PaCO₂ 50) آسیب عصبی برگشت‌ناپذیر ایجاد می‌کند؟',
    interpretationPromptEn: 'Why does convulsive status epilepticus > 20 min paired with hypercapnia (PaCO₂ 50) drive irreversible neuronal injury?',
    interpretationOptions: [
      {
        id: 'excitotoxicity_hypercapnic_vasodilation',
        isCorrect: true,
        labelFa: 'سمیت تحریکی گلوتامات (ورود کلسیم و تخلیه ATP) همراه با اتساع عروق مغزی ناشی از CO₂ بالا که ICP را افزایش داده و پرفیوژن را مختل می‌کند',
        labelEn: 'Glutamate excitotoxicity (Ca²⁺ overload & ATP depletion) compounded by CO₂-driven cerebral vasodilation raising ICP',
        rationaleFa:
          'دقیق است! هم باید شلیک صرعی را با انفوزیون بیهوشی ضدتشنج خاموش کرد و هم PaCO₂ را به محدوده طبیعی (۳۵–۴۰) برگرداند.',
        rationaleEn:
          'Exact! Both continuous GABAergic seizure suppression and normocapnic ventilation (PaCO₂ 35–40) are required to break the metabolic-ICP spiral.',
      },
      {
        id: 'seizures_self_limit_safe',
        isCorrect: false,
        labelFa: 'تشنج ۲۵ دقیقه‌ای آسیبی به نورون‌ها نمی‌زند و نیازی به درمان وریدی پیوسته ندارد',
        labelEn: 'A 25-minute convulsive seizure is benign and self-limiting without infusion therapy',
        rationaleFa:
          'پس از ۳۰ دقیقه تشنج پیوسته، آسیب ماندگار هیپوکامپ و قشر مغز و نارسایی چندارگانی آغاز می‌شود.',
        rationaleEn:
          'Beyond 30 minutes of continuous status epilepticus, permanent hippocampal and cortical neuronal necrosis accelerates.',
      },
      {
        id: 'pure_psychogenic_hyperventilation',
        isCorrect: false,
        labelFa: 'بیمار دچار هیپرونتیلاسیون شدید با CO₂ بسیار پایین است',
        labelEn: 'Patient is hyperventilating with severe hypocapnia',
        rationaleFa:
          'گاز خون نشان‌دهنده احتباس CO₂ (PaCO₂ 50) و اسیدوز لاکتیک شدید (۷.۴) است، نه هیپوکاپنی.',
        rationaleEn:
          'Blood gas shows hypercapnia (PaCO₂ 50) and severe lactic acidosis (7.4), not hypocapnia.',
      },
    ],
    strategyPromptFa: 'بهترین راهبرد هم‌زمان در مرحله سوم (Refractory Status Epilepticus) برای کنترل تشنج و ICP چیست؟',
    strategyPromptEn: 'Choose the safest Tier-3 Neuro-ICU strategy for refractory status epilepticus with elevated ICP:',
    strategyOptions: [
      {
        id: 'midazolam_infusion_and_normocapnia',
        isCorrect: true,
        labelFa: 'شروع انفوزیون پیوسته میدازولام (با پایش دقیق فشار خون برای جلوگیری از افت MAP) + تنظیم ونتیلاتور روی نورموکاپنی (PaCO₂ ۳۵–۴۰)',
        labelEn: 'Continuous IV midazolam infusion (titrated to avoid hypotension) + lung-protective normocapnic ventilation (PaCO₂ 35–40 mmHg)',
        rationaleFa:
          'انتخاب طلایی! میدازولام با تقویت گیرنده‌های GABA-A تشنج را مهار می‌کند و تنظیم دقیق PaCO₂ بین ۳۵ تا ۴۰، اتساع عروق مغزی و ICP را بدون ایجاد ایسکمی برطرف می‌کند.',
        rationaleEn:
          'Gold standard! Titrated midazolam suppresses cortical burst activity while normocapnia reverses CO₂-mediated ICP elevation without vasoconstrictive ischemia.',
      },
      {
        id: 'neuromuscular_blocker_without_eeg',
        isCorrect: false,
        labelFa: 'تزریق شل‌کننده عضلانی طولانی‌اثر به‌تنهایی بدون داروی ضدتشنج برای توقف حرکات ظاهری',
        labelEn: 'Administer long-acting paralytic alone without anticonvulsants to stop visible shaking',
        rationaleFa:
          'خطرناک است! فلج عضلانی تنها حرکات ظاهری را پنهان می‌کند در حالی که تشنج الکتریکی در مغز ادامه یافته و نورون‌ها را نابود می‌کند.',
        rationaleEn:
          'Dangerous error! Paralytics mask motor convulsions while ongoing electrical status epilepticus destroys cortical neurons.',
      },
      {
        id: 'stop_airway_and_give_oral_pills',
        isCorrect: false,
        labelFa: 'تجویز قرص خوراکی کاربامازپین و قطع حمایت تنفسی',
        labelEn: 'Give oral carbamazepine tablets and withdraw ventilator support',
        rationaleFa:
          'بیمار لوله‌گذاری‌شده در صرع پایدار نیازمند انفوزیون وریدی سریع‌الاثر و حمایت کامل راه هوایی است.',
        rationaleEn:
          'Refractory status epilepticus mandates immediate IV continuous infusion and protected airway ventilation.',
      },
    ],
    titration: {
      modeLabelFa: 'تیتر انفوزیون میدازولام (مهار تشنج) و تنظیم PaCO₂ ونتیلاتور',
      modeLabelEn: 'Dual Titration: IV Midazolam Seizure Suppression & Ventilator Target PaCO₂',
      baselineIcp: 25,
      baselineMap: 104,
      baselineSbp: 146,
      baselineGcs: 6,
      primaryControl: {
        labelFa: 'انفوزیون میدازولام وریدی',
        labelEn: 'IV Midazolam Infusion',
        unit: 'mg/kg/h',
        min: 0,
        max: 0.4,
        step: 0.04,
        initial: 0,
        targetMin: 0.16,
        targetMax: 0.28,
        optimal: 0.2,
        decimals: 2,
      },
      secondaryControl: {
        labelFa: 'تنظیم PaCO₂ هدف ونتیلاتور',
        labelEn: 'Ventilator Target PaCO₂',
        unit: 'mmHg',
        min: 24,
        max: 54,
        step: 2,
        initial: 50,
        targetMin: 34,
        targetMax: 40,
        optimal: 36,
        decimals: 0,
      },
      targetIcpMin: 6,
      targetIcpMax: 18,
      targetCppMin: 62,
      targetCppMax: 78,
      targetSbpMax: null,
      targetGoalFa: 'خاموش‌سازی فعالیت تشنجی با میدازولام ایمن (۰.۱۶–۰.۲۸)، اصلاح PaCO₂ به ۳۴–۴۰ و تثبیت ICP ≤ 18 با CPP ۶۲–۷۸',
      targetGoalEn: 'Halt seizure activity (midazolam 0.16–0.28), normalize PaCO₂ (34–40), and hold ICP ≤ 18 with CPP 62–78 mmHg',
      overdrainedNoteFa: 'انقباض عروقی بیش‌ازحد (هیپوکاپنی شدید)! کاهش PaCO₂ به زیر ۳۰ جریان خون مغزی را به‌شکل خطرناکی کاهش می‌دهد.',
      overdrainedNoteEn: 'Severe hypocapnic vasoconstriction! Driving PaCO₂ < 30 starves cerebral blood flow.',
      compliantNoteFa: 'تشنج و طوفان متابولیک مهار شد! نورموکاپنی و دوز متعادل میدازولام ICP را به زیر ۱۸ رسانده و CPP را کاملاً حفظ کرده‌اند.',
      compliantNoteEn: 'Excitotoxic surge suppressed! Balanced midazolam and normocapnia have normalized ICP ≤ 18 while safeguarding CPP.',
      hypertensiveIcpNoteFa: 'فشار متابولیک/عروقی مغز بالاست (ICP > 18): تشنج هنوز کنترل نشده یا احتباس CO₂ (PaCO₂ > 40) عروق مغزی را گشاد نگه داشته است.',
      hypertensiveIcpNoteEn: 'Metabolic/hypercapnic ICP elevation (> 18): titrate midazolam upward and bring PaCO₂ down into 34–40 mmHg.',
      ischemicCppNoteFa: 'افت پرفیوژن مغزی (CPP < 62)! دوز بیش‌ازحد میدازولام باعث اتساع عروق محیطی و افت فشار خون شده یا هیپوکاپنی عروق مغز را منقبض کرده است.',
      ischemicCppNoteEn: 'Cerebral hypoperfusion (CPP < 62)! Excessive midazolam hypotension or severe hypocapnia is compromising perfusion.',
      hyperemicHazardNoteFa: 'تحریک‌پذیری و جریان خون اضافی (CPP > 78): میدازولام ناکافی است و فعالیت سمپاتیک/تشنجی همچنان ادامه دارد.',
      hyperemicHazardNoteEn: 'Persistent sympathetic/seizure surge (CPP > 78): increase midazolam infusion into the therapeutic range.',
    },
    reassessmentPromptFa: 'کدام ابزار پایش برای اطمینان از توقف کامل «صرع غیرتشنجی پنهان» (NCSE) پس از آرام‌بخشی الزامی است؟',
    reassessmentPromptEn: 'Which monitoring modality is mandatory to verify true termination of non-convulsive status epilepticus (NCSE)?',
    reassessmentOptions: [
      {
        id: 'continuous_eeg_and_electrolytes',
        isCorrect: true,
        labelFa: 'نوار مغزی پیوسته (cEEG) برای رد تشنج الکتریکی پنهان + بررسی قند خون، سدیم، کلسیم و دمای مرکزی بدن',
        labelEn: 'Continuous EEG (cEEG) monitoring to rule out electrographic NCSE + check glucose, Na⁺, Ca²⁺, and core temperature',
        rationaleFa:
          'دقیق است! تا ۵۰٪ بیماران پس از توقف حرکات ظاهری همچنان دچار تشنج الکتریکی پنهان هستند که تنها با cEEG کشف می‌شود.',
        rationaleEn:
          'Correct! Many patients transition into silent electrographic seizures after motor movements stop; cEEG is the gold-standard verification.',
      },
      {
        id: 'visual_observation_only',
        isCorrect: false,
        labelFa: 'تنها نگاه کردن به اندام‌ها برای نبود لرزش ظاهری',
        labelEn: 'Visual inspection of the limbs alone without EEG',
        rationaleFa:
          'در بیمار تحت آرام‌بخشی عمیق، تشنج غیرتشنجی (NCSE) هیچ علامت حرکتی ندارد اما آسیب مغزی را ادامه می‌دهد.',
        rationaleEn:
          'Electrographic NCSE causes silent neuronal injury with zero visible motor convulsions.',
      },
      {
        id: 'abruptly_stop_midazolam_in_10m',
        isCorrect: false,
        labelFa: 'قطع ناگهانی میدازولام پس از ۱۰ دقیقه بدون پوشش ضدتشنج پایه',
        labelEn: 'Abruptly discontinue midazolam after 10 minutes without maintenance antiseizure drugs',
        rationaleFa:
          'قطع ناگهانی انفوزیون قبل از ۲۴ ساعت کنترل بدون پوشش پایه، باعث بازگشت شدیدتر تشنج (Rebound Status) می‌شود.',
        rationaleEn:
          'Abrupt withdrawal without therapeutic maintenance levels triggers severe rebound status epilepticus.',
      },
    ],
    pearlFa:
      'در صرع پایدار مقاوم، کنترل حرکات ظاهری کافی نیست: انفوزیون ضدتشنج را با حفظ فشار خون (CPP) و نورموکاپنی (PaCO₂ ۳۵–۴۰) تیتر کنید و همیشه خاموشی الکتریکی را با cEEG تأیید نمایید.',
    pearlEn:
      'In refractory status epilepticus, stopping convulsions is only half the job: balance IV infusion against MAP/CPP, hold normocapnia (PaCO₂ 35–40), and confirm electrographic control on cEEG.',
  },

  aneurysmal_sah: {
    id: 'aneurysmal_sah',
    code: 'NEU-05',
    index: 4,
    category: 'icp_herniation',
    primarySystem: 'nervous',
    targetAnatomyId: 'cerebellum',
    targetScale: 'meso',
    titleFa: 'خونریزی زیرعنکبوتیه آنوریسمی (SAH)، درن بطنی (EVD) و وازواسپاسم',
    titleEn: 'Aneurysmal Subarachnoid Hemorrhage (SAH): EVD & Vasospasm Defense',
    subtitleFa: 'تنظیم ارتفاع EVD بدون تخلیه بیش‌ازحد · پیشگیری از ایسکمی تأخیری',
    subtitleEn: 'Precision EVD Height Control · Avoiding Over-Drainage & Vasospasm',
    patientProfileFa: 'بیمار ۵۳ ساله · هانت-هس ۳ · هیدروسفالی حاد · ICP 23 · MAP 70',
    patientProfileEn: '53-year-old · Hunt-Hess III · Acute hydrocephalus · ICP 23 · MAP 70',
    clinicalSummaryFa:
      'بیمار پس از کویلینگ موفق آنوریسم شریان رابط خلفی، با خواب‌آلودگی پیشرونده و اتساع بطن‌ها (هیدروسفالی حاد) تحت تعبیه درن بطنی خارجی (EVD) قرار گرفته است. ارتفاع فعلی EVD بیش‌ازحد بالاست (۲۲ cmH₂O) و فشار متوسط شریانی به ۷۰ افت کرده که خطر ایسکمی ناشی از وازواسپاسم را بالا برده است.',
    clinicalSummaryEn:
      'Post-coiling aneurysmal SAH patient develops acute hydrocephalus with an External Ventricular Drain (EVD) currently leveled too high (22 cmH₂O), leaving ICP at 23 mmHg while MAP dips to 70 mmHg (CPP 47), risking delayed cerebral ischemia.',
    telemetryValues: [
      { id: 'icp', labelFa: 'فشار داخل جمجمه', labelEn: 'EVD ICP', value: '23', unit: 'mmHg', reference: '10–18', status: 'critical' },
      { id: 'cpp', labelFa: 'فشار پرفیوژن (CPP)', labelEn: 'CPP Level', value: '47', unit: 'mmHg', reference: '65–80', status: 'critical' },
      { id: 'evd', labelFa: 'ارتفاع فعلی EVD', labelEn: 'EVD Height', value: '22', unit: 'cmH₂O', reference: '10–15', status: 'caution' },
      { id: 'tcd', labelFa: 'سرعت داپلر MCA', labelEn: 'MCA TCD Vel', value: '148', unit: 'cm/s', reference: '<120', status: 'caution' },
    ],
    interpretationPromptFa: 'در تنظیم ارتفاع درن بطنی (EVD) در خونریزی SAH، چرا پایین آوردن افراطی ارتفاع درن (مثلاً به ۰–۵ cmH₂O) خطرناک است؟',
    interpretationPromptEn: 'When leveling an EVD in aneurysmal SAH, why is lowering the drain chamber excessively (0–5 cmH₂O) dangerous?',
    interpretationOptions: [
      {
        id: 'overdrainage_rebleed_herniation',
        isCorrect: true,
        labelFa: 'تخلیه ناگهانی مایع مغزی-نخاعی (Over-drainage) گرادیان فشار دیواره آنوریسم را جهشی بالا برده و باعث پارگی مجدد، هماتوم ساب‌دورال یا فتق روبه‌بالا می‌شود',
        labelEn: 'Rapid CSF over-drainage spikes transmural pressure across fragile vessels, risking re-bleeding, subdural hematoma, or upward herniation',
        rationaleFa:
          'دقیق است! ارتفاع EVD باید دقیقاً در پنجره میانی (۱۰–۱۵ cmH₂O بالای مجرای گوش خارجی) تنظیم شود تا هیدروسفالی تخلیه شود بی‌آنکه تخلیه افراطی رخ دهد.',
        rationaleEn:
          'Exact! Leveling the EVD chamber smoothly at 10–15 cmH₂O above the tragus relieves hydrocephalus while preventing dangerous over-drainage.',
      },
      {
        id: 'lower_evd_always_better',
        isCorrect: false,
        labelFa: 'هرچه ارتفاع EVD به صفر نزدیک‌تر و ICP نزدیک به صفر باشد، ایمن‌تر است',
        labelEn: 'The closer the EVD height and ICP are to 0, the safer the brain becomes',
        rationaleFa:
          'ICP زیر ۸ و تخلیه سریع CSF در SAH می‌تواند باعث افت شدید حجم بطنی و خونریزی ساب‌دورال یا پارگی مجدد شود.',
        rationaleEn:
          'Aggressive drainage to ICP < 8 risks ventricular collapse, subdural bleeding, and aneurysmal re-rupture.',
      },
      {
        id: 'evd_controls_heart_rate',
        isCorrect: false,
        labelFa: 'ارتفاع درن بطنی فقط ضربان قلب را تنظیم می‌کند و اثری بر ICP ندارد',
        labelEn: 'EVD height only adjusts heart rate and has no effect on ICP',
        rationaleFa:
          'ارتفاع مخزن EVD مستقیماً فشار آستانه خروج CSF و در نتیجه فشار داخل جمجمه (ICP) را تعیین می‌کند.',
        rationaleEn:
          'The EVD drip-chamber height directly sets the CSF hydrostatic drainage threshold and ICP.',
      },
    ],
    strategyPromptFa: 'مؤثرترین پروتکل Neuro-ICU برای حل هم‌زمان هیدروسفالی و پیشگیری از وازواسپاسم تأخیری (DCI) چیست؟',
    strategyPromptEn: 'Select the optimal dual Neuro-ICU protocol for hydrocephalus and delayed cerebral ischemia (vasospasm) prevention:',
    strategyOptions: [
      {
        id: 'calibrated_evd_euvolemia_nimodipine',
        isCorrect: true,
        labelFa: 'تنظیم دقیق ارتفاع EVD در ۱۰–۱۵ cmH₂O + حفظ ایزوولمی (نه کم‌آبی) + نیمودیپین خوراکی و بالا آوردن هدفمند MAP برای حفظ CPP ۶۴–۸۲',
        labelEn: 'Calibrate EVD height to 10–15 cmH₂O + maintain strict euvolemia + oral nimodipine & targeted MAP support for CPP 64–82 mmHg',
        rationaleFa:
          'انتخاب طلایی! تخلیه کنترل‌شده هیدروسفالی همراه با نیمودیپین و حفظ پرفیوژن ایزوولمیک بهترین سپر در برابر سکته ناشی از وازواسپاسم است.',
        rationaleEn:
          'Gold standard! Controlled CSF drainage paired with euvolemia, nimodipine, and adequate MAP/CPP protects against vasospasm-induced stroke.',
      },
      {
        id: 'aggressive_diuresis_dehydration',
        isCorrect: false,
        labelFa: 'تجویز دوز بالای فوروزماید برای ایجاد کم‌آبی شدید و کاهش فشار خون به MAP ۵۵',
        labelEn: 'High-dose furosemide diuresis to induce dehydration and lower MAP to 55 mmHg',
        rationaleFa:
          'خطرناک است! کم‌آبی و هیپوتانسیون در SAH مهم‌ترین محرک وازواسپاسم شدید و انفارکتوس مغزی تأخیری هستند.',
        rationaleEn:
          'Hazardous! Hypovolemia and hypotension drastically increase delayed cerebral ischemia and stroke in SAH.',
      },
      {
        id: 'clamp_evd_permanently',
        isCorrect: false,
        labelFa: 'بستن کامل درن بطنی با وجود هیدروسفالی حاد و ICP ۲۳',
        labelEn: 'Clamp the EVD shut despite acute hydrocephalus and ICP 23 mmHg',
        rationaleFa:
          'بستن EVD در هیدروسفالی حاد باعث صعود سریع ICP، افت CPP و فتق مغزی می‌شود.',
        rationaleEn:
          'Clamping the EVD during acute hydrocephalus drives progressive intracranial hypertension and herniation.',
      },
    ],
    titration: {
      modeLabelFa: 'تنظیم ارتفاع درن بطنی (EVD) و حمایت پرفیوژن ایزوولمیک ضدوازواسپاسم',
      modeLabelEn: 'Dual Titration: EVD Chamber Height (cmH₂O) & Vasospasm-Protective MAP Support',
      baselineIcp: 23,
      baselineMap: 70,
      baselineSbp: 102,
      baselineGcs: 11,
      primaryControl: {
        labelFa: 'ارتفاع مخزن درن بطنی (EVD)',
        labelEn: 'EVD Chamber Height (above tragus)',
        unit: 'cmH₂O',
        min: 0,
        max: 25,
        step: 1,
        initial: 22,
        targetMin: 10,
        targetMax: 15,
        optimal: 12,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'هدف فشار متوسط شریانی (حمایت MAP)',
        labelEn: 'Euvolemic MAP Target Support',
        unit: 'mmHg',
        min: 60,
        max: 120,
        step: 5,
        initial: 70,
        targetMin: 80,
        targetMax: 95,
        optimal: 85,
        decimals: 0,
      },
      targetIcpMin: 9,
      targetIcpMax: 18,
      targetCppMin: 64,
      targetCppMax: 82,
      targetSbpMax: null,
      targetGoalFa: 'تنظیم ICP ایمن بین ۹–۱۸ mmHg (بدون تخلیه افراطی) و تثبیت پرفیوژن ضدوازواسپاسم (CPP ۶۴–۸۲ mmHg)',
      targetGoalEn: 'Keep ICP safely at 9–18 mmHg (no over-drainage) while securing vasospasm-protective CPP 64–82 mmHg',
      overdrainedNoteFa: 'هشدار تخلیه بیش‌ازحد EVD (ICP < 9)! ارتفاع مخزن بیش‌ازحد پایین است و خطر هماتوم ساب‌دورال یا خونریزی مجدد ایجاد کرده است.',
      overdrainedNoteEn: 'EVD over-drainage alert (ICP < 9)! Chamber height is too low—raise EVD to prevent re-bleed or subdural hematoma.',
      compliantNoteFa: 'توازن عالی SAH: هیدروسفالی با ایمنی کامل کنترل شده (ICP ۹–۱۸) و پرفیوژن مغزی (CPP) سد محکمی برابر وازواسپاسم ساخته است.',
      compliantNoteEn: 'Optimal SAH balance: hydrocephalus is smoothly drained (ICP 9–18) and CPP robustly protects against delayed vasospasm.',
      hypertensiveIcpNoteFa: 'تخلیه ناکافی CSF (ICP > 18): ارتفاع مخزن EVD هنوز بالاست و هیدروسفالی بر مغز فشار می‌آورد؛ ارتفاع EVD را پایین‌تر بیاورید.',
      hypertensiveIcpNoteEn: 'Under-drained hydrocephalus (ICP > 18): EVD chamber is set too high—lower it toward 10–15 cmH₂O.',
      ischemicCppNoteFa: 'خطر ایسکمی وازواسپاسم (CPP < 64)! فشار متوسط شریانی برای عبور خون از شریان‌های تنگ‌شده ناکافی است؛ حمایت MAP را افزایش دهید.',
      ischemicCppNoteEn: 'Vasospasm ischemia alert (CPP < 64)! Raise euvolemic MAP support to drive blood across narrowed cerebral vessels.',
      hyperemicHazardNoteFa: 'فشار بیش‌ازحد (CPP > 82)! افزایش بیش‌ازحد MAP خطر خونریزی مجدد و ادم ریوی نوروژنیک را بالا می‌برد.',
      hyperemicHazardNoteEn: 'Excessive perfusion pressure (CPP > 82)! Ease MAP support down to avoid re-bleeding and neurogenic pulmonary edema.',
    },
    reassessmentPromptFa: 'کدام برنامه پایش روزانه در روزهای ۳ تا ۱۴ پس از SAH برای کشف زودهنگام وازواسپاسم ضروری است؟',
    reassessmentPromptEn: 'Which routine daily surveillance during days 3–14 post-SAH detects vasospasm early?',
    reassessmentOptions: [
      {
        id: 'tcd_nimodipine_na_neuro_checks',
        isCorrect: true,
        labelFa: 'معاینات عصبی ساعتی، سونوگرافی داپلر ترانس‌کرانیال (TCD) روزانه، ادامه نیمودیپین خوراکی به مدت ۲۱ روز و پایش سدیم (رد SIADH/CSW)',
        labelEn: 'Hourly neuro exams, daily transcranial Doppler (TCD), 21-day oral nimodipine course, and serum Na⁺ checks (screen SIADH / cerebral salt wasting)',
        rationaleFa:
          'دقیق است! اوج وازواسپاسم در روزهای ۴ تا ۱۰ رخ می‌دهد؛ پایش ساعتی عصبی، TCD و نیمودیپین ۲۱ روزه شانس بهبودی بدون معلولیت را به‌شدت بالا می‌برد.',
        rationaleEn:
          'Correct! Vasospasm peaks on days 4–10; hourly neuro exams, TCD trends, euvolemia, and 21-day nimodipine are the standard of care.',
      },
      {
        id: 'stop_nimodipine_day_2',
        isCorrect: false,
        labelFa: 'قطع نیمودیپین در روز دوم پس از بهبود سردرد',
        labelEn: 'Discontinue nimodipine on day 2 once headache improves',
        rationaleFa:
          'پنجره خطر وازواسپاسم تا روز ۱۴ و ۲۱ ادامه دارد و قطع زودهنگام نیمودیپین خطر سکته تأخیری را بالا می‌برد.',
        rationaleEn:
          'Delayed cerebral ischemia risk spans weeks; completing the full 21-day nimodipine course is proven to reduce poor outcomes.',
      },
      {
        id: 'zero_evd_at_foot_of_bed',
        isCorrect: false,
        labelFa: 'تراز کردن سنسور EVD با سطح کف اتاق بدون توجه به تغییر ارتفاع تخت',
        labelEn: 'Keep the EVD transducer leveled to the floor regardless of bed height',
        rationaleFa:
          'مبدل EVD باید پس از هر تغییر زاویه تخت، دقیقاً در سطح مجرای گوش خارجی (Tragus / Foramen of Monro) تراز شود.',
        rationaleEn:
          'The EVD transducer must always be re-leveled to the external auditory meatus (tragus) whenever bed height changes.',
      },
    ],
    pearlFa:
      'در خونریزی SAH، مخزن EVD را همیشه هم‌سطح مجرای گوش خارجی (Tragus) در ۱۰–۱۵ cmH₂O تنظیم کنید تا نه هیدروسفالی بماند و نه تخلیه افراطی رخ دهد — و با ایزوولمی + نیمودیپین ۲۱ روزه برابر وازواسپاسم بجنگید.',
    pearlEn:
      'In aneurysmal SAH, always level the EVD to the tragus at 10–15 cmH₂O to relieve hydrocephalus without over-drainage, while defending against vasospasm with euvolemia and 21-day nimodipine.',
  },
};

export const NEURO_ICU_CASE_LIST: readonly NeuroIcuCaseSpec[] =
  NEURO_ICU_CASE_IDS.map((id) => NEURO_ICU_CASES[id]);

export function getNeuroIcuCaseSpec(id: NeuroIcuCaseId): NeuroIcuCaseSpec {
  return NEURO_ICU_CASES[id];
}

export function createInitialClinicalNeuroIcuState(): ClinicalNeuroIcuState {
  return {
    view: 'hub',
    activeCaseId: null,
    activeRun: null,
    lastResult: null,
    caseResults: {},
  };
}

function clampControlValue(spec: NeuroControlSpec, raw: number): number {
  const safe = Number.isFinite(raw) ? raw : spec.initial;
  const clamped = Math.min(spec.max, Math.max(spec.min, safe));
  const steps = Math.round((clamped - spec.min) / spec.step);
  const snapped = spec.min + steps * spec.step;
  const factor = 10 ** spec.decimals;
  return Math.round(Math.min(spec.max, Math.max(spec.min, snapped)) * factor) / factor;
}

function sampleGaussian(x: number, center: number, width: number): number {
  const z = (x - center) / width;
  return Math.exp(-0.5 * z * z);
}

export function simulateNeuroIcuTelemetry(
  spec: NeuroIcuCaseSpec,
  rawPrimary: number,
  rawSecondary: number,
): NeuroTelemetrySimulation {
  const primaryValue = clampControlValue(spec.titration.primaryControl, rawPrimary);
  const secondaryValue = clampControlValue(spec.titration.secondaryControl, rawSecondary);

  let predictedIcp = spec.titration.baselineIcp;
  let predictedMap = spec.titration.baselineMap;
  let predictedSbp = spec.titration.baselineSbp;
  let hyperosmolarHazard = false;
  let vasoconstrictionHazard = false;

  switch (spec.id) {
    case 'ischemic_stroke_tpa': {
      // primary = IV Nicardipine (mg/h), secondary = Isotonic Crystalloid (mL)
      const volBuffer = (secondaryValue - 450) * 0.012;
      predictedMap = Math.round(
        Math.max(58, Math.min(160, 144 - primaryValue * 5.0 + volBuffer)),
      );
      predictedSbp = Math.round(
        Math.max(92, Math.min(220, 208 - primaryValue * 7.0 + volBuffer * 1.15)),
      );
      const excessFluid = Math.max(0, secondaryValue - 650);
      const lowFluid = Math.max(0, 200 - secondaryValue);
      predictedIcp = Math.round(
        Math.max(8, Math.min(28, 12 + excessFluid * 0.022 + lowFluid * 0.005)),
      );
      break;
    }
    case 'ich_bp_reversal': {
      // primary = IV Nicardipine (mg/h), secondary = 3% Hypertonic Saline (mL)
      predictedMap = Math.round(
        Math.max(54, Math.min(160, 149 - primaryValue * 5.4)),
      );
      predictedSbp = Math.round(
        Math.max(88, Math.min(224, 214 - primaryValue * 7.6)),
      );
      predictedIcp = Math.round(
        Math.max(5, Math.min(30, 21 - secondaryValue * 0.042)),
      );
      if (secondaryValue > 250) {
        hyperosmolarHazard = true;
      }
      break;
    }
    case 'severe_tbi_icp': {
      // primary = 3% Hypertonic Saline (mL), secondary = Norepinephrine (mcg/kg/min)
      predictedIcp = Math.round(
        Math.max(5, Math.min(36, 31 - primaryValue * 0.105)),
      );
      predictedMap = Math.round(
        Math.max(58, Math.min(132, 74 + secondaryValue * 105)),
      );
      predictedSbp = Math.round(predictedMap * 1.42);
      if (primaryValue > 225) {
        hyperosmolarHazard = true;
      }
      break;
    }
    case 'status_epilepticus': {
      // primary = IV Midazolam (mg/kg/h), secondary = Target PaCO2 (mmHg)
      const co2Delta = secondaryValue - 36;
      const co2IcpShift = co2Delta * 0.55;
      predictedIcp = Math.round(
        Math.max(5, Math.min(36, 25 - primaryValue * 52 + co2IcpShift)),
      );
      predictedMap = Math.round(
        Math.max(55, Math.min(128, 104 - primaryValue * 95)),
      );
      predictedSbp = Math.round(predictedMap * 1.4);
      if (secondaryValue < 30) {
        vasoconstrictionHazard = true;
      }
      break;
    }
    case 'aneurysmal_sah': {
      // primary = EVD Height (cmH2O), secondary = Euvolemic MAP Target (mmHg)
      predictedIcp = Math.round(
        Math.max(4, Math.min(32, 4 + primaryValue * 0.85)),
      );
      predictedMap = Math.round(secondaryValue);
      predictedSbp = Math.round(predictedMap * 1.44);
      break;
    }
  }

  const predictedCpp = Math.round(Math.max(20, predictedMap - predictedIcp));
  const complianceInverted = predictedIcp > spec.titration.targetIcpMax;

  let icpZone: IcpComplianceZone = 'compliant';
  if (
    predictedIcp < spec.titration.targetIcpMin ||
    hyperosmolarHazard ||
    vasoconstrictionHazard
  ) {
    icpZone = 'overdrained';
  } else if (predictedIcp > spec.titration.targetIcpMax) {
    icpZone = 'hypertensive';
  }

  let cppZone: CppPerfusionZone = 'target';
  if (predictedCpp < spec.titration.targetCppMin || vasoconstrictionHazard) {
    cppZone = 'ischemic';
  } else if (
    predictedCpp > spec.titration.targetCppMax ||
    (spec.titration.targetSbpMax !== null &&
      predictedSbp > spec.titration.targetSbpMax)
  ) {
    cppZone = 'hyperemic';
  }

  const primaryInTarget =
    primaryValue >= spec.titration.primaryControl.targetMin &&
    primaryValue <= spec.titration.primaryControl.targetMax;
  const secondaryInTarget =
    secondaryValue >= spec.titration.secondaryControl.targetMin &&
    secondaryValue <= spec.titration.secondaryControl.targetMax;

  const isWithinSafeWindow =
    icpZone === 'compliant' &&
    cppZone === 'target' &&
    primaryInTarget &&
    secondaryInTarget;

  // Precision score 0..100 based on distance from optimal dual controls
  const pSpan = Math.max(
    spec.titration.primaryControl.step,
    spec.titration.primaryControl.max - spec.titration.primaryControl.min,
  );
  const sSpan = Math.max(
    spec.titration.secondaryControl.step,
    spec.titration.secondaryControl.max - spec.titration.secondaryControl.min,
  );
  const pNormErr =
    Math.abs(primaryValue - spec.titration.primaryControl.optimal) / pSpan;
  const sNormErr =
    Math.abs(secondaryValue - spec.titration.secondaryControl.optimal) / sSpan;
  const precisionPercent = Math.max(
    10,
    Math.min(100, Math.round(100 - (pNormErr * 55 + sNormErr * 45) * 1.4)),
  );

  // Generate 6-second dual-channel procedural waveforms (121 points, 0.05s step)
  // Channel 1: Intracranial Pressure (ICP) with authentic P1 (percussion), P2 (tidal), P3 (dicrotic) peaks
  // Channel 2: Live Cerebral Perfusion Pressure (CPP = MAP_wave - ICP_wave)
  const totalSamples = 120;
  const durationSec = 6;
  const beatPeriod = 0.85; // ~70 bpm cardiac-coupled neuro-pulsation
  const icpPoints: { t: number; mmHg: number }[] = [];
  const cppPoints: { t: number; mmHg: number }[] = [];

  // Pulse amplitude rises steeply when compliance fails (P2 overtakes P1)
  const stiffnessRatio = Math.max(0, Math.min(1, (predictedIcp - 12) / 18));
  const icpPulseAmp = 2.4 + stiffnessRatio * 6.8;
  const p1Weight = complianceInverted ? 0.58 : 1.0;
  const p2Weight = complianceInverted ? 1.15 : 0.62;
  const p3Weight = 0.36;

  // Arterial pulse pressure scales gently around MAP
  const mapPulseAmp = Math.max(12, Math.min(34, (predictedSbp - predictedMap) * 0.85));

  for (let i = 0; i <= totalSamples; i += 1) {
    const t = (i / totalSamples) * durationSec;
    const phase = (t % beatPeriod) / beatPeriod; // 0..1

    // Slow respiratory respiratory modulation (~0.25 Hz)
    const respWave = 0.55 * Math.sin(2 * Math.PI * 0.25 * t);

    // P1 (0.16), P2 (0.36), P3 (0.58) inside each cardiac cycle
    const p1 = p1Weight * sampleGaussian(phase, 0.16, 0.055);
    const p2 = p2Weight * sampleGaussian(phase, 0.35, 0.075);
    const p3 = p3Weight * sampleGaussian(phase, 0.56, 0.07);
    const icpShape = Math.min(1.25, p1 + p2 + p3) - 0.38;
    const icpInstant = predictedIcp + icpShape * icpPulseAmp + respWave;

    // Arterial pressure wave synchronized slightly ahead of ICP peak
    const artSys = sampleGaussian(phase, 0.15, 0.065);
    const artDic = 0.38 * sampleGaussian(phase, 0.38, 0.085);
    const artShape = Math.min(1.1, artSys + artDic) - 0.36;
    const mapInstant = predictedMap + artShape * mapPulseAmp;
    const cppInstant = mapInstant - icpInstant;

    icpPoints.push({
      t: Math.round(t * 100) / 100,
      mmHg: Math.round(Math.max(1, Math.min(44, icpInstant)) * 10) / 10,
    });
    cppPoints.push({
      t: Math.round(t * 100) / 100,
      mmHg: Math.round(Math.max(20, Math.min(145, cppInstant)) * 10) / 10,
    });
  }

  return {
    primaryValue,
    secondaryValue,
    predictedIcp,
    predictedMap,
    predictedSbp,
    predictedCpp,
    complianceInverted,
    icpZone,
    cppZone,
    isWithinSafeWindow,
    precisionPercent,
    icpPoints,
    cppPoints,
  };
}

export function openNeuroIcuCase(
  state: ClinicalNeuroIcuState,
  caseId: NeuroIcuCaseId,
): ClinicalNeuroIcuState {
  const spec = getNeuroIcuCaseSpec(caseId);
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

export function submitNeuroIcuInterpretation(
  state: ClinicalNeuroIcuState,
  optionId: string,
): ClinicalNeuroIcuState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getNeuroIcuCaseSpec(run.caseId);
  const option = spec.interpretationOptions.find((item) => item.id === optionId);
  if (!option) return state;

  if (option.isCorrect) {
    return {
      ...state,
      activeRun: {
        ...run,
        step: 'strategy',
        attemptedInterpretationIds: run.attemptedInterpretationIds.includes(optionId)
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

export function submitNeuroIcuStrategy(
  state: ClinicalNeuroIcuState,
  optionId: string,
): ClinicalNeuroIcuState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getNeuroIcuCaseSpec(run.caseId);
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

export function setNeuroIcuPrimary(
  state: ClinicalNeuroIcuState,
  rawValue: number,
): ClinicalNeuroIcuState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getNeuroIcuCaseSpec(run.caseId);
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

export function setNeuroIcuSecondary(
  state: ClinicalNeuroIcuState,
  rawValue: number,
): ClinicalNeuroIcuState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getNeuroIcuCaseSpec(run.caseId);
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

export function selectNeuroIcuReassessment(
  state: ClinicalNeuroIcuState,
  optionId: string,
): ClinicalNeuroIcuState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getNeuroIcuCaseSpec(run.caseId);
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

export function submitNeuroIcuStabilization(
  state: ClinicalNeuroIcuState,
): ClinicalNeuroIcuState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }

  const spec = getNeuroIcuCaseSpec(run.caseId);
  const sim = simulateNeuroIcuTelemetry(
    spec,
    run.selectedPrimary,
    run.selectedSecondary,
  );

  if (!sim.isWithinSafeWindow) {
    let feedbackFa = spec.titration.targetGoalFa;
    let feedbackEn = spec.titration.targetGoalEn;

    if (sim.icpZone === 'overdrained') {
      feedbackFa = spec.titration.overdrainedNoteFa;
      feedbackEn = spec.titration.overdrainedNoteEn;
    } else if (sim.icpZone === 'hypertensive') {
      feedbackFa = spec.titration.hypertensiveIcpNoteFa;
      feedbackEn = spec.titration.hypertensiveIcpNoteEn;
    } else if (sim.cppZone === 'ischemic') {
      feedbackFa = spec.titration.ischemicCppNoteFa;
      feedbackEn = spec.titration.ischemicCppNoteEn;
    } else if (sim.cppZone === 'hyperemic') {
      feedbackFa = spec.titration.hyperemicHazardNoteFa;
      feedbackEn = spec.titration.hyperemicHazardNoteEn;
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
          'فشار داخل جمجمه (ICP) و پرفیوژن مغزی (CPP) در محدوده ایمن تثبیت شدند! پیش از ثبت نهایی، پروتکل پایش Neuro-ICU را نیز انتخاب کنید.',
        feedbackEn:
          'ICP and CPP are safely inside the target window! Select the Neuro-ICU reassessment protocol before confirming.',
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
  const neuroPrecisionPercent = Math.max(
    45,
    Math.min(100, Math.round(sim.precisionPercent - run.titrationMistakes * 12)),
  );
  const timeBonus = Math.max(0, 120 - Math.floor(run.elapsedSeconds * 0.8));
  const rawScore =
    560 +
    Math.round(interpretationAccuracyPercent * 1.8) +
    Math.round(neuroPrecisionPercent * 1.4) +
    timeBonus -
    totalMistakes * 65;
  const score = Math.max(250, Math.min(1000, rawScore));

  let stars: 1 | 2 | 3 = 1;
  if (totalMistakes === 0 && neuroPrecisionPercent >= 85) {
    stars = 3;
  } else if (totalMistakes <= 2 && interpretationAccuracyPercent >= 70) {
    stars = 2;
  }

  const result: NeuroIcuCaseResult = {
    caseId: run.caseId,
    score,
    stars,
    diagnosticMistakes: run.diagnosticMistakes,
    titrationMistakes: run.titrationMistakes,
    interpretationAccuracyPercent,
    neuroPrecisionPercent,
    finalIcp: sim.predictedIcp,
    finalCpp: sim.predictedCpp,
    finalMap: sim.predictedMap,
    elapsedSeconds: run.elapsedSeconds,
  };

  const prevBest = state.caseResults[run.caseId];
  const mergedBest: NeuroIcuCaseResult =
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

export function tickNeuroIcuCase(
  state: ClinicalNeuroIcuState,
  deltaSeconds: number,
): ClinicalNeuroIcuState {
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
      elapsedSeconds: Math.min(3600, state.activeRun.elapsedSeconds + deltaSeconds),
    },
  };
}

export function returnToNeuroIcuHub(
  state: ClinicalNeuroIcuState,
): ClinicalNeuroIcuState {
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

export function openNeuroIcuCompleteView(
  state: ClinicalNeuroIcuState,
): ClinicalNeuroIcuState {
  const summary = computeClinicalNeuroIcuSummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalNeuroIcuSummary(
  state: ClinicalNeuroIcuState,
): ClinicalNeuroIcuSummary {
  const totalCases = NEURO_ICU_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let neuroPrecSum = 0;

  for (const id of NEURO_ICU_CASE_IDS) {
    const res = state.caseResults[id];
    if (res) {
      completedCount += 1;
      totalStars += res.stars;
      totalScore += res.score;
      interpAccSum += res.interpretationAccuracyPercent;
      neuroPrecSum += res.neuroPrecisionPercent;
    }
  }

  const averageInterpretationAccuracy =
    completedCount > 0 ? Math.round(interpAccSum / completedCount) : 0;
  const averageNeuroPrecision =
    completedCount > 0 ? Math.round(neuroPrecSum / completedCount) : 0;
  const isComplete = completedCount === totalCases;

  let rank: NeuroIcuRank = 'neuro_intern';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'chief_neurointensivist';
  } else if (isComplete && totalStars >= 11) {
    rank = 'neurocritical_specialist';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'stroke_fellow';
  }

  return {
    completedCount,
    totalCases,
    isComplete,
    totalStars,
    maxStars,
    totalScore,
    averageInterpretationAccuracy,
    averageNeuroPrecision,
    rank,
  };
}
