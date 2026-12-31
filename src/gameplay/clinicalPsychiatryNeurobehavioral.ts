import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const PSYCHIATRY_NEURO_CASE_IDS = [
  'neuroleptic_malignant_syndrome',
  'serotonin_syndrome_hunter',
  'alcohol_withdrawal_delirium_tremens',
  'lithium_toxicity_nephrogenic_di',
  'malignant_catatonia_autonomic',
] as const;

export type PsychiatryNeuroCaseId = (typeof PSYCHIATRY_NEURO_CASE_IDS)[number];

export type PsychiatryNeuroCategory =
  | 'neuroleptic_hyperthermia'
  | 'serotonergic_crisis'
  | 'withdrawal_delirium'
  | 'mood_stabilizer_toxicity'
  | 'catatonia_autonomic';

export type PsychiatryNeuroFilterCategory = 'all' | PsychiatryNeuroCategory;

export type PsychiatryNeuroView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type PsychiatryNeuroStep =
  | 'interpretation'
  | 'strategy'
  | 'stabilization';

export type PsychiatryNeuroPrimaryZone =
  | 'low_hazard'
  | 'target'
  | 'high_hazard';

export type PsychiatryNeuroSecondaryZone =
  | 'low_hazard'
  | 'target'
  | 'high_hazard';

export type PsychiatryNeuroRank =
  | 'psych_emergency_resident'
  | 'neurobehavioral_fellow'
  | 'acute_psychopharmacology_director'
  | 'chief_psychiatry_neuro_specialist';

export interface PsychiatryNeuroTelemetryMetric {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface PsychiatryNeuroOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface PsychiatryNeuroControlSpec {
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

export interface PsychiatryNeuroTitrationSpec {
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
  primaryControl: PsychiatryNeuroControlSpec;
  secondaryControl: PsychiatryNeuroControlSpec;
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

export interface PsychiatryNeuroCaseSpec {
  id: PsychiatryNeuroCaseId;
  code: string;
  index: number;
  category: PsychiatryNeuroCategory;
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
  telemetryValues: readonly PsychiatryNeuroTelemetryMetric[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly PsychiatryNeuroOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly PsychiatryNeuroOptionSpec[];
  titration: PsychiatryNeuroTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly PsychiatryNeuroOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActivePsychiatryNeuroRun {
  caseId: PsychiatryNeuroCaseId;
  step: PsychiatryNeuroStep;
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

export interface PsychiatryNeuroCaseResult {
  caseId: PsychiatryNeuroCaseId;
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

export interface ClinicalPsychiatryNeuroState {
  view: PsychiatryNeuroView;
  activeCaseId: PsychiatryNeuroCaseId | null;
  activeRun: ActivePsychiatryNeuroRun | null;
  lastResult: PsychiatryNeuroCaseResult | null;
  caseResults: Partial<
    Record<PsychiatryNeuroCaseId, PsychiatryNeuroCaseResult>
  >;
}

export interface ClinicalPsychiatryNeuroSummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageStabilizationPrecision: number;
  rank: PsychiatryNeuroRank;
}

export interface PsychiatryNeuroTelemetrySimulation {
  primaryControlValue: number;
  secondaryControlValue: number;
  predictedPrimaryMetric: number;
  predictedSecondaryMetric: number;
  clinicalIndexText: string;
  primaryZone: PsychiatryNeuroPrimaryZone;
  secondaryZone: PsychiatryNeuroSecondaryZone;
  extraHazard: boolean;
  organAtRisk: boolean;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  primaryPoints: readonly { h: number; value: number }[];
  secondaryPoints: readonly { h: number; value: number }[];
}

export const PSYCHIATRY_NEURO_CASES: Record<
  PsychiatryNeuroCaseId,
  PsychiatryNeuroCaseSpec
> = {
  neuroleptic_malignant_syndrome: {
    id: 'neuroleptic_malignant_syndrome',
    code: 'PB-01',
    index: 0,
    category: 'neuroleptic_hyperthermia',
    primarySystem: 'muscular',
    targetAnatomyId: 'sarcomere',
    targetScale: 'micro',
    titleFa:
      'سندرم بدخیم نورولپتیک (NMS) — توقف آنتی‌سایکوتیک، دانترولن/بروموکریپتین و محافظت کلیه (Temp 40.3°C · CK 21,400)',
    titleEn:
      'Neuroleptic Malignant Syndrome (NMS) — D2 Rescue, Dantrolene & Rhabdomyolysis Guard (40.3°C, CK 21,400)',
    subtitleFa:
      'انسداد ناگهانی گیرنده D2 مرکزی + سفتی لوله‌سربی سارکومر، تب بالا، ناپایداری اتونوم و گارد نکروز توبولی ناشی از میوگلوبینوری',
    subtitleEn:
      'Acute Central D2 Blockade + Lead-Pipe Sarcomere Rigidity, Autonomic Storm & Myoglobinuric ATN Prevention',
    patientProfileFa:
      'مرد ۳۴ ساله، ۷۲ ساعت پس از افزایش سریع دوز هالوپریدول تزریقی و فلوفنازین دپو دچار تب ۴۰٫۳ درجه، گیجی، سفتی شدید لوله‌سربی و ادرار قهوه‌ای تیره شده است.',
    patientProfileEn:
      '34yo male, 72h after rapid IM haloperidol + fluphenazine decanoate escalation, presents with 40.3°C fever, mutism, diffuse lead-pipe rigidity, and dark tea-colored urine.',
    clinicalSummaryFa:
      'سفتی منتشر بدون کلونوس یا هایپررفلکسی (برخلاف سندرم سروتونین)، ناپایداری فشار خون ۱۶۸/۱۰۲، تاکیکاردی ۱۳۲ و CK سرم ۲۱,۴۰۰ U/L مطرح‌کننده NMS است. استمرار نورولپتیک یا مهار فیزیکی کشنده است.',
    clinicalSummaryEn:
      'Generalized lead-pipe rigidity WITHOUT clonus/hyperreflexia (distinguishing from serotonin syndrome), labile BP 168/102, HR 132, and CK 21,400 U/L confirm severe NMS. Continuing antipsychotics or physical restraints is lethal.',
    telemetryValues: [
      {
        id: 'nms_temp',
        labelFa: 'دمای مرکزی (Temp)',
        labelEn: 'Core Temp',
        value: '40.3',
        unit: '°C',
        reference: '36.6–37.8 °C',
        status: 'critical',
      },
      {
        id: 'nms_ck',
        labelFa: 'کراتین کیناز (CK)',
        labelEn: 'Serum CK',
        value: '21,400',
        unit: 'U/L',
        reference: '< 200 U/L',
        status: 'critical',
      },
      {
        id: 'nms_bp',
        labelFa: 'فشار خون ناپایدار',
        labelEn: 'Labile BP',
        value: '168/102',
        unit: 'mmHg',
        reference: '110–135 / 70–85',
        status: 'critical',
      },
      {
        id: 'nms_hr',
        labelFa: 'ضربان قلب (HR)',
        labelEn: 'Heart Rate',
        value: '132',
        unit: 'bpm',
        reference: '60–100 bpm',
        status: 'caution',
      },
      {
        id: 'nms_cr',
        labelFa: 'کراتینین سرم (Cr)',
        labelEn: 'Creatinine',
        value: '1.9',
        unit: 'mg/dL',
        reference: '0.7–1.2 mg/dL',
        status: 'caution',
      },
      {
        id: 'nms_wbc',
        labelFa: 'لکوسیتوز (WBC)',
        labelEn: 'WBC Count',
        value: '17.8',
        unit: '×10³/µL',
        reference: '4.5–11.0',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'کدام سازوکار پاتوفیزیولوژیک، هم‌زمانی تب ۴۰٫۳ درجه، سفتی لوله‌سربی (بدون کلونوس) و افزایش شدید CK را در این بیمار توضیح می‌دهد؟',
    interpretationPromptEn:
      'Which pathophysiological mechanism best explains 40.3°C hyperthermia, lead-pipe rigidity (without clonus), autonomic lability, and CK 21,400 U/L?',
    interpretationOptions: [
      {
        id: 'd2_blockade_sarcomere_ca_rhabdo',
        isCorrect: true,
        labelFa:
          'انسداد شدید گیرنده دوپامین D2 در هیپوتالاموس و جسم مخطط همراه با آزادسازی مفرط کلسیم سارکوپلاسمی عضله اسکلتی، گرمازایی متابولیک و رابدومیولیز',
        labelEn:
          'Idiosyncratic central dopamine D2 blockade (hypothalamus & nigrostriatal pathways) coupled with unrestrained skeletal muscle Ca²⁺ release, thermogenesis, and rhabdomyolysis',
        rationaleFa:
          'کاملاً درست است. برخلاف سندرم سروتونین که با کلونوس و هایپررفلکسی سریع (طی ساعات) بروز می‌کند، NMS طی روزها با سفتی لوله‌سربی، برادی‌کینزی، لکوسیتوز و CK بسیار بالا تظاهر می‌یابد.',
        rationaleEn:
          'Spot-on. Unlike rapid-onset serotonin syndrome (clonus + hyperreflexia), NMS evolves over days from D2 antagonism with lead-pipe rigidity, leukocytosis, autonomic lability, and massive CK elevation.',
      },
      {
        id: 'anticholinergic_toxidrome_only',
        isCorrect: false,
        labelFa:
          'مسمومیت آنتی‌کولینرژیک خالص با پوست خشک و میدریاز بدون تغییر تون عضلانی',
        labelEn:
          'Pure anticholinergic toxidrome causing dry skin and mydriasis without rigidity or CK rise',
        rationaleFa:
          'نادرست؛ سمیت آنتی‌کولینرژیک با پوست خشک و احتباس ادراری همراه است و سفتی لوله‌سربی یا CK 21,400 ایجاد نمی‌کند.',
        rationaleEn:
          'Incorrect. Anticholinergic toxicity causes anhidrosis and ileus/urinary retention—not lead-pipe rigidity, diaphoresis, or CK >20,000.',
      },
      {
        id: 'serotonin_5ht2a_clonus_storm',
        isCorrect: false,
        labelFa:
          'سندرم سروتونین ناشی از فعال‌سازی گیرنده 5-HT₂A با کلونوس خودبه‌خودی مچ پا و اسهال',
        labelEn:
          '5-HT₂A serotonin toxicity characterized by inducible ankle clonus, hyperreflexia, and hyperactive bowel sounds',
        rationaleFa:
          'نادرست؛ بیمار آنتی‌سایکوتیک D2-بلوکر دریافت کرده و سفتی لوله‌سربی و هیپورفلکسی دارد، نه کلونوس سروتونرژیک.',
        rationaleEn:
          'Incorrect. Exposure is high-potency D2 antagonists and the exam shows lead-pipe rigidity/bradyreflexia rather than clonus.',
      },
      {
        id: 'primary_bacterial_meningitis_only',
        isCorrect: false,
        labelFa:
          'مننژیت باکتریال اولیه بدون ارتباط با داروهای آنتی‌سایکوتیک',
        labelEn:
          'Isolated community-acquired bacterial meningitis unrelated to antipsychotic escalation',
        rationaleFa:
          'نادرست؛ گرچه مننژیت باید در تشخیص افتراقی باشد، سفتی منتشر لوله‌سربی اندام‌ها و CK 21,400 پس از هالوپریدول نشانه کلاسیک NMS است.',
        rationaleEn:
          'Incorrect. While CNS infection is on the differential, diffuse limb lead-pipe rigidity and CK 21,400 following IM haloperidol are classic for NMS.',
      },
    ],
    strategyPromptFa:
      'اولویت نخستین بسته درمان اورژانسی NMS شدید (Temp 40.3°C، سفتی لوله‌سربی و CK 21,400) کدام است؟',
    strategyPromptEn:
      'What is the mandatory first-line acute management bundle for severe NMS (40.3°C, rigidity, CK 21,400)?',
    strategyOptions: [
      {
        id: 'stop_d2_dantrolene_bromocriptine_cooling_fluids',
        isCorrect: true,
        labelFa:
          'قطع فوری تمام داروهای مسدودکننده D2 + شروع دانترولن وریدی (مهار آزادسازی Ca²⁺ عضلانی) و بروموکریپتین (آگونیست D2) + خنک‌سازی فعال و هیدراتاسیون ایزوتونیک تهاجمی',
        labelEn:
          'Immediate discontinuation of all D2 blockers + IV Dantrolene (RYR1 Ca²⁺ inhibition) & Bromocriptine (D2 agonism) + active cooling and aggressive isotonic crystalloid renal flush',
        rationaleFa:
          'کاملاً درست است. قطع عامل مسبب همراه با ترکیب دانترولن (شل‌کننده مستقیم سارکومر) و بروموکریپتین (احیای تون دوپامینی) و حفاظت کلیوی، مرگ‌ومیر NMS شدید را به‌شدت کاهش می‌دهد.',
        rationaleEn:
          'Correct. Stopping all antipsychotics while combining Dantrolene (direct sarcomere Ca²⁺ release block) with Bromocriptine (restoring D2 tone) and vigorous hydration prevents renal failure and death.',
      },
      {
        id: 'switch_haloperidol_to_risperidone',
        isCorrect: false,
        labelFa:
          'تعویض فوری هالوپریدول با ریسپریدون خوراکی برای کنترل بی‌قراری بیمار',
        labelEn:
          'Immediately switch haloperidol to oral risperidone to maintain psychiatric control',
        rationaleFa:
          'نادرست و خطرناک؛ تمام آنتاگونیست‌های D2 از جمله آتیپیک‌ها در فاز حاد NMS کنتراندیکه هستند و بحران را تشدید می‌کنند.',
        rationaleEn:
          'Dangerous error. ALL D2 antagonists—including atypical antipsychotics—must be held immediately during acute NMS.',
      },
      {
        id: 'acetaminophen_and_physical_restraints',
        isCorrect: false,
        labelFa:
          'تجویز استامینوفن، مهار فیزیکی اندام‌ها و تأخیر در مایع‌درمانی تا آماده شدن کشت خون',
        labelEn:
          'Administer acetaminophen monotherapy, apply physical restraints, and hold fluids pending blood cultures',
        rationaleFa:
          'نادرست؛ مهار فیزیکی رابدومیولیز را تشدید می‌کند و استامینوفن در تب عضلانی-دوپامینی NMS ناکارآمد است.',
        rationaleEn:
          'Harmful error. Physical restraints worsen rhabdomyolysis and antipyretics fail against peripheral muscle thermogenesis.',
      },
      {
        id: 'succinylcholine_without_dantrolene',
        isCorrect: false,
        labelFa:
          'تزریق سوکسینیل‌کولین بدون مایع‌درمانی برای رفع سریع سفتی عضلانی',
        labelEn:
          'Administer succinylcholine without fluids to rapidly abolish muscle rigidity',
        rationaleFa:
          'نادرست و مهلک؛ سوکسینیل‌کولین در رابدومیولیز فعال باعث هیپرکالمی کشنده و ایست قلبی می‌شود.',
        rationaleEn:
          'Lethal error. Succinylcholine in active rhabdomyolysis triggers catastrophic hyperkalemic cardiac arrest.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتراسیون ترکیبی دانترولن/بروموکریپتین و شست‌وشوی کلیوی کریستالوئیدی + خنک‌سازی',
      modeLabelEn:
        'Dantrolene / Bromocriptine D2-Rescue & Isotonic Renal Flush / Cooling Titration',
      primaryMetricLabelFa: 'دمای مرکزی پیش‌بینی‌شده',
      primaryMetricLabelEn: 'Predicted Core Temp',
      primaryMetricShort: 'Temp',
      primaryMetricUnit: '°C',
      primaryMetricDecimals: 1,
      primaryAxisMin: 35.5,
      primaryAxisMax: 41.5,
      primaryAxisMid: 38.5,
      baselinePrimaryMetric: 40.3,
      secondaryMetricLabelFa: 'شاخص محافظت کلیه و کاهش CK',
      secondaryMetricLabelEn: 'Renal & CK Clearance Index',
      secondaryMetricShort: 'Renal',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 20,
      secondaryAxisMax: 100,
      secondaryAxisMid: 60,
      baselineSecondaryMetric: 44,
      clinicalIndexLabelFa: 'گارد سارکومر / میوگلوبینوری',
      clinicalIndexLabelEn: 'Sarcomere / Myoglobin ATN Guard',
      primaryControl: {
        labelFa: 'شدت درمان دانترولن + بروموکریپتین',
        labelEn: 'Dantrolene + Bromocriptine Intensity',
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        initial: 20,
        targetMin: 75,
        targetMax: 95,
        optimal: 85,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'نرخ مایع ایزوتونیک و خنک‌سازی',
        labelEn: 'Isotonic Renal Flush & Cooling Rate',
        unit: 'mL/h',
        min: 50,
        max: 400,
        step: 25,
        initial: 75,
        targetMin: 200,
        targetMax: 300,
        optimal: 250,
        decimals: 0,
      },
      targetPrimaryMin: 36.6,
      targetPrimaryMax: 37.8,
      targetSecondaryMin: 78,
      targetSecondaryMax: 96,
      targetGoalFa:
        'هدف: کاهش دمای مرکزی به ۳۶٫۶ تا ۳۷٫۸ °C (دانترولن/بروموکریپتین ۷۵–۹۵٪) + شاخص محافظت کلیه ۷۸–۹۶٪ (هیدراتاسیون ۲۰۰–۳۰۰ mL/h)',
      targetGoalEn:
        'Target: Lower Core Temp to 36.6–37.8 °C (Dantrolene/Bromocriptine 75–95%) + achieve 78–96% Renal/CK Protection (200–300 mL/h)',
      lowPrimaryNoteFa:
        'هشدار: افت دما به زیر ۳۶٫۶ °C — خنک‌سازی تهاجمی و دوز بالا باعث هیپوترمی واکنشی و لرز مجدد می‌شود.',
      lowPrimaryNoteEn:
        'Caution: Core Temp < 36.6 °C—excessive active cooling triggers rebound shivering and hypothermia.',
      targetNoteFa:
        'پنجره طلایی NMS: شل‌شدگی پیشرونده سارکومر، افت کنترل‌شده دما به محدوده فیزیولوژیک و برون‌ده ادراری محافظ کلیه (>200 mL/h).',
      targetNoteEn:
        'Optimal NMS Window: Progressive sarcomere relaxation, controlled normothermia, and robust myoglobinuric renal clearance.',
      highPrimaryNoteFa:
        'خطر: تب بالای ۳۷٫۸ °C — شدت ناکافی دانترولن/بروموکریپتین (<75%) یا خنک‌سازی ناکافی تداوم رابدومیولیز دارد.',
      highPrimaryNoteEn:
        'Critical: Hyperthermia > 37.8 °C—insufficient Dantrolene/Bromocriptine (<75%) or cooling permits ongoing rhabdomyolysis.',
      lowSecondaryNoteFa:
        'خطر: محافظت کلیه زیر ۷۸٪ — هیدراتاسیون کمتر از ۲۰۰ mL/h خطر نکروز توبولی حاد (ATN) ناشی از میوگلوبین را بالا می‌برد.',
      lowSecondaryNoteEn:
        'Critical: Renal protection < 78%—hydration below 200 mL/h risks myoglobinuric acute tubular necrosis.',
      highSecondaryNoteFa:
        'هشدار: مازاد مایع/سرکوب بیش‌ازحد (>325 mL/h) خطر ادم ریوی و افت فشار بروموکریپتین ایجاد می‌کند.',
      highSecondaryNoteEn:
        'Caution: Excess fluid (>325 mL/h) or maximal blockade risks pulmonary edema and bromocriptine hypotension.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر هپاتوتوکسیسیتی/هیپوترمی با دوز ۱۰۰٪ یا احتباس مایع (>325 mL/h) و آسیب کلیوی در <175 mL/h!',
      extraHazardNoteEn:
        'Critical Hazard: Risk of overshoot hypothermia/hepatotoxicity at 100%, volume overload >325 mL/h, or ATN <175 mL/h!',
    },
    reassessmentPromptFa:
      'پس از تثبیت کامل علائم حیاتی و پاک‌سازی CK، چه زمانی و چگونه می‌توان درمان روان‌پزشکی بیمار را از سر گرفت؟',
    reassessmentPromptEn:
      'After complete resolution of fever, rigidity, and CK normalization, what is the safest strategy for psychiatric re-challenge?',
    reassessmentOptions: [
      {
        id: 'wait_2_weeks_low_potency_atypical_ck_watch',
        isCorrect: true,
        labelFa:
          'تداوم بروموکریپتین/دانترولن تا رفع کامل علائم و سپس وقفه دست‌کم ۲ هفته‌ای پیش از شروع بسیار تدریجی آنتی‌سایکوتیک آتیپیک کم‌قدرت (مانند کوئتیاپین یا کلوزاپین) همراه با پایش سریال CK و دما',
        labelEn:
          'Maintain supportive/antidote taper until full recovery, wait at least 2 weeks drug-free, then slowly titrate a low-potency atypical agent (e.g., quetiapine/clozapine) with serial CK & temperature checks',
        rationaleFa:
          'کاملاً درست است. بازگشت زودهنگام (زیر ۲ هفته) یا بازگشت به آنتی‌سایکوتیک پرقدرت تیپیک بیشترین نرخ عود NMS را دارد.',
        rationaleEn:
          'Precisely right. Waiting ≥2 weeks post-recovery and selecting a low-potency atypical agent with close CK surveillance minimizes NMS recurrence.',
      },
      {
        id: 'restart_haloperidol_depot_next_morning',
        isCorrect: false,
        labelFa:
          'تزریق مجدد دوز نگهداری هالوپریدول دپو در صبح روز بعد به‌محض افت تب',
        labelEn:
          'Re-administer depot haloperidol the very next morning once fever subsides',
        rationaleFa:
          'نادرست و خطرناک؛ داروهای دپو و پرقدرت تیپیک فورا موجب عود شدید و کشنده NMS می‌شوند.',
        rationaleEn:
          'Dangerous error. Early re-challenge—especially with depot high-potency D2 blockers—triggers severe NMS relapse.',
      },
      {
        id: 'discharge_immediately_without_renal_check',
        isCorrect: false,
        labelFa:
          'ترخیص همان روز بدون پیگیری کراتینین، الکترولیت‌ها و روند نزولی CK',
        labelEn:
          'Discharge the same day without tracking creatinine, potassium, or CK downward trend',
        rationaleFa:
          'نادرست؛ رابدومیولیز تاخیری می‌تواند طی ۴۸ ساعت به هایپرکالمی و نارسایی کلیه منجر شود.',
        rationaleEn:
          'Unsafe error. Delayed myoglobinuric AKI and hyperkalemia require inpatient monitoring until CK trends down safely.',
      },
      {
        id: 'continue_bromocriptine_alone_lifelong',
        isCorrect: false,
        labelFa:
          'تجویز دائمی بروموکریپتین با دوز بالا برای درمان سایکوز زمینه بیمار',
        labelEn:
          'Prescribe lifelong high-dose bromocriptine monotherapy to treat underlying psychosis',
        rationaleFa:
          'نادرست؛ آگونیست‌های دوپامین سایکوز را تشدید می‌کنند و پس از رفع NMS باید تدریجاً قطع شوند.',
        rationaleEn:
          'Incorrect. Dopamine agonists worsen psychosis and must be tapered once NMS fully resolves.',
      },
    ],
    pearlFa:
      'مروارید بالینی NMS: سفتی «لوله‌سربی» و سیر آهسته‌تر همراه با لکوسیتوز و CK بسیار بالا، NMS را از کلونوس سریع سندرم سروتونین متمایز می‌کند؛ دانترولن + بروموکریپتین + هیدراتاسیون تهاجمی و ۲ هفته فاصله تا داروی کم‌قدرت آتیپیک جان بیمار را نجات می‌دهد.',
    pearlEn:
      'NMS Clinical Pearl: Lead-pipe rigidity, bradyreflexia, leukocytosis, and sky-high CK separate NMS from hyperreflexic clonus in Serotonin Syndrome; combine D2 cessation, Dantrolene + Bromocriptine, vigorous renal flush, and a ≥2-week washout.',
  },

  serotonin_syndrome_hunter: {
    id: 'serotonin_syndrome_hunter',
    code: 'PB-02',
    index: 1,
    category: 'serotonergic_crisis',
    primarySystem: 'nervous',
    targetAnatomyId: 'synapse_neurotransmitters',
    targetScale: 'micro',
    targetSex: 'female',
    titleFa:
      'سندرم سروتونین شدید (معیار هانتر) — بنزودیازپین + سیپروهپتادین و گارد تب عضلانی (Temp 39.9°C · کلونوس ۴+)',
    titleEn:
      'Severe Serotonin Syndrome (Hunter Criteria) — Benzodiazepines, Cyproheptadine & Neuromuscular Control (39.9°C)',
    subtitleFa:
      'تداخل SSRI + لینزولید (مهار MAO-A)، کلونوس القایی/چشمی، هایپررفلکسی، بی‌قراری و تب کشنده ناشی از فعالیت عضلانی',
    subtitleEn:
      'SSRI + Linezolid (MAO-A Inhibition) Toxicity, Ocular/Ankle Clonus, 4+ Hyperreflexia & Sedation-First Normothermia',
    patientProfileFa:
      'خانم ۲۹ ساله تحت درمان با سرترالین، ۲۴ ساعت پس از شروع آنتی‌بیوتیک لینزولید دچار تعریق شدید، بی‌قراری، کلونوس خودبه‌خودی مچ پا، کلونوس چشمی، دمای ۳۹٫۹ و HR 138 شده است.',
    patientProfileEn:
      '29yo female taking sertraline develops profuse diaphoresis, agitation, ocular & inducible ankle clonus, 4+ lower-limb hyperreflexia, Temp 39.9°C, and HR 138 within 24h of starting linezolid.',
    clinicalSummaryFa:
      'مصرف هم‌زمان عامل سروتونرژیک و مهارکننده MAO-A (لینزولید) با معیارهای هانتر (کلونوس خودبه‌خودی + بی‌قراری/تعریق + تب) تشخیص قطعی سندرم سروتونین را می‌دهد. تب‌برها بدون اثرند.',
    clinicalSummaryEn:
      'Sertraline + linezolid (reversible MAO-A inhibitor) with spontaneous/ocular clonus, diaphoresis, and 39.9°C fever meets Hunter Serotonin Toxicity Criteria. Antipyretics are futile because thermogenesis is neuromuscular.',
    telemetryValues: [
      {
        id: 'ss_temp',
        labelFa: 'دمای مرکزی (Temp)',
        labelEn: 'Core Temp',
        value: '39.9',
        unit: '°C',
        reference: '36.6–37.7 °C',
        status: 'critical',
      },
      {
        id: 'ss_clonus',
        labelFa: 'رفلکس و کلونوس (Hunter)',
        labelEn: 'Clonus / Reflexes',
        value: '4+ / Clonus',
        unit: 'LE > UE',
        reference: '2+ / Absent',
        status: 'critical',
      },
      {
        id: 'ss_hr',
        labelFa: 'ضربان قلب (HR)',
        labelEn: 'Heart Rate',
        value: '138',
        unit: 'bpm',
        reference: '60–100 bpm',
        status: 'critical',
      },
      {
        id: 'ss_bp',
        labelFa: 'فشار خون (BP)',
        labelEn: 'Blood Pressure',
        value: '172/98',
        unit: 'mmHg',
        reference: '110–130 / 70–85',
        status: 'caution',
      },
      {
        id: 'ss_ck',
        labelFa: 'کراتین کیناز (CK)',
        labelEn: 'Serum CK',
        value: '3,400',
        unit: 'U/L',
        reference: '< 200 U/L',
        status: 'caution',
      },
      {
        id: 'ss_bowel',
        labelFa: 'صداهای روده و مردمک',
        labelEn: 'Bowel & Pupils',
        value: 'Hyperactive',
        unit: 'Mydriasis',
        reference: 'Normoactive',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا کلونوس القایی/چشمی، هایپررفلکسی و صداهای روده پرکار طی ۲۴ ساعت پس از افزودن لینزولید به سرترالین رخ داده و چرا استامینوفن تب را پایین نمی‌آورد؟',
    interpretationPromptEn:
      'Why did clonus, 4+ hyperreflexia, and hyperactive bowel sounds erupt within 24h of adding linezolid to sertraline, and why do antipyretics fail?',
    interpretationOptions: [
      {
        id: 'ssri_maoi_5ht2a_muscular_heat',
        isCorrect: true,
        labelFa:
          'لینزولید با مهار MAO-A تخریب سروتونین سیناپسی را مسدود کرده و تحریک مفرط 5-HT₂A و 5-HT₁A موجب کلونوس عضلانی و تب محیطی (بدون تغییر نقطه تنظیم هیپوتالاموس) شده است',
        labelEn:
          'Linezolid inhibits MAO-A degradation alongside SSRI reuptake blockade, driving massive 5-HT₂A/5-HT₁A neuromuscular hyperactivity and peripheral muscle thermogenesis (not a hypothalamic setpoint shift)',
        rationaleFa:
          'کاملاً درست است. از آنجا که گرما ناشی از انقباض مداوم عضلانی است نه پیروژن‌های هیپوتالاموس، استامینوفن/NSAID بی‌اثرند و درمان اصلی آرام‌سازی نوروماسکولار است.',
        rationaleEn:
          'Exact physiology. Because hyperthermia stems from violent muscle hyperactivity rather than PGE₂ hypothalamic resetting, antipyretics fail and neuromuscular sedation is primary.',
      },
      {
        id: 'linezolid_allergic_anaphylaxis',
        isCorrect: false,
        labelFa:
          'واکنش آنافیلاکسی IgE-محور به لینزولید با تب و انقباض برونش',
        labelEn:
          'IgE-mediated anaphylactic shock to linezolid causing bronchospasm and warm flushing',
        rationaleFa:
          'نادرست؛ فشار خون بیمار بالاست (172/98) و تظاهر غالب کلونوس و هایپررفلکسی است، نه کهیر و هیپوتانسیون آنافیلاکتیک.',
        rationaleEn:
          'Incorrect. BP is elevated (172/98) with prominent clonus/hyperreflexia, not urticarial hypotension.',
      },
      {
        id: 'hypocalcemic_tetany_from_sepsis',
        isCorrect: false,
        labelFa:
          'تتانی هیپوکلسمیک ساده بدون ارتباط با سرترالین',
        labelEn:
          'Isolated hypocalcemic tetany unrelated to sertraline-linezolid interaction',
        rationaleFa:
          'نادرست؛ وجود کلونوس چشمی، تعریق، میدریاز و همزمانی SSRI + لینزولید معیارهای هانتر را برای سندرم سروتونین کامل می‌کند.',
        rationaleEn:
          'Incorrect. Ocular clonus, diaphoresis, mydriasis, and SSRI+linezolid exposure fulfill Hunter Criteria for Serotonin Syndrome.',
      },
      {
        id: 'late_onset_nms_from_sertraline',
        isCorrect: false,
        labelFa:
          'سندرم بدخیم نورولپتیک ناشی از انسداد گیرنده D2 توسط سرترالین',
        labelEn:
          'Neuroleptic malignant syndrome from direct D2 receptor blockade by sertraline',
        rationaleFa:
          'نادرست؛ کلونوس و هایپررفلکسی سریع مشخصه‌ی سندرم سروتونین است، در حالی که NMS با سفتی لوله‌سربی و هیپورفلکسی ظاهر می‌شود.',
        rationaleEn:
          'Incorrect. Hyperreflexia, clonus, and rapid onset (<24h) define Serotonin Syndrome rather than D2-antagonist NMS.',
      },
    ],
    strategyPromptFa:
      'کدام بسته درمانی فوری برای شکستن طوفان 5-HT₂A و مهار تب ۳۹٫۹ درجه در این بیمار استاندارد طلایی است؟',
    strategyPromptEn:
      'Which acute protocol is the gold standard to break the 5-HT₂A storm and lower the 39.9°C temperature safely?',
    strategyOptions: [
      {
        id: 'stop_5ht_benzo_cyproheptadine_cooling',
        isCorrect: true,
        labelFa:
          'قطع فوری سرترالین و جایگزینی لینزولید + تجویز بنزودیازپین وریدی (دیازپام/لورازپام) برای مهار کلونوس + سیپروهپتادین (آنتاگونیست 5-HT₂A) + خنک‌سازی تبخیری و سرم‌تراپی',
        labelEn:
          'Stop sertraline & switch off linezolid + IV Benzodiazepines (diazepam/lorazepam) for agitation/clonus + Cyproheptadine (5-HT₂A antagonist) + evaporative cooling and IV fluids',
        rationaleFa:
          'کاملاً درست است. بنزودیازپین‌ها فعالیت عضلانی و گرمازایی را خاموش می‌کنند و سیپروهپتادین مستقیماً گیرنده‌های 5-HT₂A را مسدود می‌نماید.',
        rationaleEn:
          'Correct. Benzodiazepines blunt neuromuscular thermogenesis and autonomic surge, while cyproheptadine directly antagonizes 5-HT₂A receptors.',
      },
      {
        id: 'haloperidol_plus_acetaminophen',
        isCorrect: false,
        labelFa:
          'تزریق هالوپریدول وریدی برای کنترل بی‌قراری به همراه استامینوفن وریدی',
        labelEn:
          'Administer IV haloperidol for agitation plus IV acetaminophen for fever',
        rationaleFa:
          'نادرست و خطرناک؛ هالوپریدول با اثر آنتی‌کولینرژیک تعریق خنک‌کننده را مهار کرده و خطر تبدیل به NMS و دیستونی حاد را ایجاد می‌کند.',
        rationaleEn:
          'Harmful error. Haloperidol impairs sweating via anticholinergic effects and can precipitate overlapping NMS or acute dystonia.',
      },
      {
        id: 'bromocriptine_loading_dose',
        isCorrect: false,
        labelFa:
          'تجویز دوز بالای بروموکریپتین برای درمان اشتباهی NMS',
        labelEn:
          'Administer high-dose bromocriptine assuming Neuroleptic Malignant Syndrome',
        rationaleFa:
          'نادرست؛ بروموکریپتین دارای فعالیت سروتونرژیک است و سندرم سروتونین را به‌شدت بدتر می‌کند!',
        rationaleEn:
          'Dangerous error. Bromocriptine has pro-serotonergic properties and can catastrophically worsen Serotonin Syndrome!',
      },
      {
        id: 'propranolol_only_without_sedation',
        isCorrect: false,
        labelFa:
          'تجویز پروپرانولول خالص بدون بنزودیازپین برای پایین آوردن ضربان ۱۳۸',
        labelEn:
          'Give propranolol monotherapy without benzodiazepines to lower HR 138',
        rationaleFa:
          'نادرست؛ بتابلاکر تاکیکاردی را می‌پوشاند، کلونوس عضلانی را مهار نمی‌کند و می‌تواند افت فشار و رفلکس تاکی‌کاردی ناپایدار بدهد.',
        rationaleEn:
          'Incorrect. Beta-blockade masks tachycardia without halting neuromuscular thermogenesis and risks unstable hypotension.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتراسیون بنزودیازپین وریدی + بلوک 5-HT₂A سیپروهپتادین و خنک‌سازی تبخیری',
      modeLabelEn:
        'IV Benzodiazepine + Cyproheptadine 5-HT₂A Blockade & Evaporative Cooling Titration',
      primaryMetricLabelFa: 'دمای مرکزی پیش‌بینی‌شده',
      primaryMetricLabelEn: 'Predicted Core Temp',
      primaryMetricShort: 'Temp',
      primaryMetricUnit: '°C',
      primaryMetricDecimals: 1,
      primaryAxisMin: 35.5,
      primaryAxisMax: 41.0,
      primaryAxisMid: 38.2,
      baselinePrimaryMetric: 39.9,
      secondaryMetricLabelFa: 'کنترل کلونوس و آرام‌سازی نوروماسکولار',
      secondaryMetricLabelEn: 'Clonus & Neuromuscular Control',
      secondaryMetricShort: 'Control',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 20,
      secondaryAxisMax: 100,
      secondaryAxisMid: 60,
      baselineSecondaryMetric: 36,
      clinicalIndexLabelFa: 'گارد مهار کلونوس / آپنه سدیشن',
      clinicalIndexLabelEn: 'Clonus Control / Sedation Apnea Guard',
      primaryControl: {
        labelFa: 'دوز بنزودیازپین + سیپروهپتادین',
        labelEn: 'Benzodiazepine + Cyproheptadine Blockade',
        unit: '%',
        min: 10,
        max: 100,
        step: 5,
        initial: 20,
        targetMin: 75,
        targetMax: 95,
        optimal: 85,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'نرخ مایع و خنک‌سازی تبخیری',
        labelEn: 'IV Hydration & Evaporative Cooling',
        unit: 'mL/h',
        min: 50,
        max: 300,
        step: 25,
        initial: 75,
        targetMin: 150,
        targetMax: 225,
        optimal: 175,
        decimals: 0,
      },
      targetPrimaryMin: 36.6,
      targetPrimaryMax: 37.7,
      targetSecondaryMin: 78,
      targetSecondaryMax: 96,
      targetGoalFa:
        'هدف: کنترل دمای مرکزی به ۳۶٫۶ تا ۳۷٫۷ °C (بلوک ۷۵–۹۵٪) + مهار کلونوس در ۷۸–۹۶٪ با خنک‌سازی و سرم ۱۵۰–۲۲۵ mL/h',
      targetGoalEn:
        'Target: Reduce Core Temp to 36.6–37.7 °C (75–95% blockade) + achieve 78–96% clonus control with 150–225 mL/h cooling/fluids',
      lowPrimaryNoteFa:
        'هشدار: افت دما به زیر ۳۶٫۶ °C در اثر خنک‌سازی بیش‌ازحد.',
      lowPrimaryNoteEn:
        'Caution: Core Temp < 36.6 °C due to excessive cooling.',
      targetNoteFa:
        'پنجره ایمن: کلونوس مچ پا و چشم خاموش شده، بیمار آرام و بیدار‌پذیر با تنفس خودبه‌خودی مؤثر و دمای طبیعی است.',
      targetNoteEn:
        'Safe Window: Ocular and ankle clonus abated, patient calmly sedated with intact airway drive and normal core temperature.',
      highPrimaryNoteFa:
        'خطر: تب بالای ۳۷٫۷ °C — بنزودیازپین و بلوک 5-HT₂A (<75%) برای توقف گرمازایی کلونوس کافی نیست.',
      highPrimaryNoteEn:
        'Critical: Temp > 37.7 °C—insufficient benzodiazepine/cyproheptadine (<75%) allows persistent clonus thermogenesis.',
      lowSecondaryNoteFa:
        'خطر: کنترل کلونوس زیر ۷۸٪ — انقباضات مداوم عضلانی خطر رابدومیولیز و اسیدوز لاکتیک دارد.',
      lowSecondaryNoteEn:
        'Critical: Clonus control < 78%—persistent neuromuscular hyperactivity risks rhabdomyolysis and lactic acidosis.',
      highSecondaryNoteFa:
        'خطر: سدیشن ۱۰۰٪ (>95%) خطر سرکوب تنفسی، هیپوونتیلاسیون و احتباس CO₂ ایجاد می‌کند.',
      highSecondaryNoteEn:
        'Critical Hazard: Over-sedation (>95%) risks hypoventilation and respiratory arrest without airway protection.',
      extraHazardNoteFa:
        'هشدار بحرانی: سدیشن بیش‌ازحد (>95%) تهدید آپنه دارد و مایع <125 یا >250 mL/h تعادل همودینامیک را مختل می‌کند!',
      extraHazardNoteEn:
        'Critical Hazard: Over-sedation (>95%) risks respiratory arrest; hydration <125 or >250 mL/h impairs perfusion/volume balance!',
    },
    reassessmentPromptFa:
      'اگر با وجود بنزودیازپین و سیپروهپتادین، تب بیمار به بالای ۴۱٫۱ درجه برسد یا سفتی قفسه سینه تهویه را مختل کند، کدام اقدام حیاتی الزامی است؟',
    reassessmentPromptEn:
      'If hyperthermia climbs >41.1°C or chest-wall rigidity compromises ventilation despite benzodiazepines and cyproheptadine, what urgent step is mandatory?',
    reassessmentOptions: [
      {
        id: 'early_intubation_nondepolarizing_nmb_rocuronium',
        isCorrect: true,
        labelFa:
          'لوله‌گذاری فوری تراشه با شل‌کننده عضلانی غیردپلاریزان (روکورونیوم یا وکورونیوم)—با پرهیز اکید از سوکسینیل‌کولین به دلیل خطر ایست قلبی هیپرکالمیک',
        labelEn:
          'Urgent endotracheal intubation with a NON-depolarizing neuromuscular blocker (rocuronium or vecuronium)—strictly avoiding succinylcholine due to hyperkalemic arrest risk',
        rationaleFa:
          'کاملاً درست است. شل‌کننده‌های غیردپلاریزان فوری منبع تولید گرمای عضلانی را خاموش می‌کنند، در حالی که سوکسینیل‌کولین در رابدومیولیز می‌تواند هایپرکالمی کشنده بدهد.',
        rationaleEn:
          'Precisely right. Non-depolarizing paralysis immediately halts lethal muscular heat production while avoiding succinylcholine-induced hyperkalemia.',
      },
      {
        id: 'rsi_with_high_dose_succinylcholine',
        isCorrect: false,
        labelFa:
          'لوله‌گذاری با سوکسینیل‌کولین برای تسهیل سریع انتوباسیون در حضور CK 3,400',
        labelEn:
          'Use succinylcholine for rapid sequence intubation despite CK 3,400 U/L',
        rationaleFa:
          'نادرست و مهلک؛ سوکسینیل‌کولین در زمینه آسیب عضلانی و هیپرترمی موجب رهایش ناگهانی پتاسیم و فیبریلاسیون بطنی می‌شود.',
        rationaleEn:
          'Lethal error. Succinylcholine in neuromuscular thermogenesis risks massive K⁺ efflux and cardiac arrest.',
      },
      {
        id: 'give_iv_acetaminophen_and_wait_6h',
        isCorrect: false,
        labelFa:
          'تجویز استامینوفن وریدی و انتظار ۶ ساعته تا اثرگذاری خنک‌کننده',
        labelEn:
          'Administer IV acetaminophen and observe for 6 hours before escalating airway',
        rationaleFa:
          'نادرست؛ تب بالای ۴۱٫۱ درجه در سندرم سروتونین ظرف دقایق به DIC و آسیب غیرقابل‌برگشت مغزی می‌انجامد.',
        rationaleEn:
          'Fatal delay. Core temperature >41.1°C rapidly causes DIC and irreversible CNS injury if paralysis is delayed.',
      },
      {
        id: 'add_fentanyl_infusion_for_shivering',
        isCorrect: false,
        labelFa:
          'شروع انفوزیون فنتانیل یا پتیدین (مپریدین) برای مهار لرز',
        labelEn:
          'Start fentanyl or meperidine infusion to suppress shivering',
        rationaleFa:
          'نادرست و خطرناک؛ اوپیوئیدهای فنیل‌پیپریدینی مانند مپریدین و فنتانیل خود سروتونرژیک هستند و طوفان سروتونین را تشدید می‌کنند!',
        rationaleEn:
          'Dangerous error. Phenylpiperidine opioids (meperidine, fentanyl) have serotonergic activity and worsen toxicity.',
      },
    ],
    pearlFa:
      'مروارید بالینی سندرم سروتونین: کلونوس (چشمی و مچ پا) کلید تشخیصی معیار هانتر است؛ لینزولید یک مهارکننده MAO-A است؛ تب‌برها بی‌اثرند؛ بنزودیازپین + سیپروهپتادین خط اول هستند و در موارد مقاوم >41.1°C انتوباسیون با روکورونیوم (نه سوکسینیل‌کولین) نجات‌بخش است.',
    pearlEn:
      'Serotonin Syndrome Pearl: Ocular/ankle clonus defines Hunter Criteria; linezolid acts as an MAO-A inhibitor; antipyretics fail; treat with benzodiazepines + cyproheptadine and escalate to rocuronium (never succinylcholine) if >41.1°C.',
  },

  alcohol_withdrawal_delirium_tremens: {
    id: 'alcohol_withdrawal_delirium_tremens',
    code: 'PB-03',
    index: 2,
    category: 'withdrawal_delirium',
    primarySystem: 'nervous',
    targetAnatomyId: 'brain',
    targetScale: 'macro',
    titleFa:
      'دلیریوم ترمنس و ترک شدید الکل (CIWA-Ar 28) — تیامین پیش از گلوکز، دیازپام تیترشده و گارد دپرسیون تنفسی',
    titleEn:
      'Severe Alcohol Withdrawal & Delirium Tremens (CIWA-Ar 28) — Thiamine-First, Diazepam Titration & Airway Guard',
    subtitleFa:
      'کاهش گیرنده GABA_A و طوفان تحریکی NMDA، توهمات بینایی، اتونومیک استورم و پیشگیری از انسفالوپاتی ورنیکه و ایست تنفسی',
    subtitleEn:
      'GABA_A Downregulation & NMDA Excitatory Storm, Autonomic Surge, Wernicke Prevention & Benzo-Refractory Protocol',
    patientProfileFa:
      'مرد ۵۲ ساله، ۷۲ ساعت پس از بستری بدون مصرف الکل دچار توهمات بینایی و لمسی، لرزش شدید، گیجی کامل (CIWA-Ar 28)، تب ۳۸٫۶ درجه، HR 136 و BP 184/106 شده است.',
    patientProfileEn:
      '52yo male, 72h after abrupt ethanol cessation, develops vivid visual/tactile hallucinations, severe tremor, disorientation (CIWA-Ar 28), Temp 38.6°C, HR 136, and BP 184/106.',
    clinicalSummaryFa:
      'ترک شدید الکل پس از ۴۸–۷۲ ساعت به دلیریوم ترمنس (DT) می‌رسد که با مرگ‌ومیر ناشی از تشنج، آریتمی و هیپرترمی همراه است. منیزیم ۱٫۲ و پتاسیم ۳٫۰ mEq/L نیز نیازمند جبران فوری‌اند.',
    clinicalSummaryEn:
      'At 72h post-cessation, severe withdrawal progresses to Delirium Tremens (DT) with high mortality from seizures, arrhythmias, and autonomic collapse. Concomitant Mg²⁺ 1.2 and K⁺ 3.0 mEq/L demand correction.',
    telemetryValues: [
      {
        id: 'dt_ciwa',
        labelFa: 'امتیاز CIWA-Ar',
        labelEn: 'CIWA-Ar Score',
        value: '28',
        unit: 'pts',
        reference: '< 8 pts',
        status: 'critical',
      },
      {
        id: 'dt_bp',
        labelFa: 'فشار خون (BP)',
        labelEn: 'Blood Pressure',
        value: '184/106',
        unit: 'mmHg',
        reference: '110–135 / 70–85',
        status: 'critical',
      },
      {
        id: 'dt_hr',
        labelFa: 'ضربان قلب (HR)',
        labelEn: 'Heart Rate',
        value: '136',
        unit: 'bpm',
        reference: '60–100 bpm',
        status: 'critical',
      },
      {
        id: 'dt_mg',
        labelFa: 'منیزیم سرم (Mg²⁺)',
        labelEn: 'Serum Mg²⁺',
        value: '1.2',
        unit: 'mEq/L',
        reference: '1.7–2.4 mEq/L',
        status: 'caution',
      },
      {
        id: 'dt_k',
        labelFa: 'پتاسیم سرم (K⁺)',
        labelEn: 'Serum K⁺',
        value: '3.0',
        unit: 'mEq/L',
        reference: '3.5–5.0 mEq/L',
        status: 'caution',
      },
      {
        id: 'dt_spo2',
        labelFa: 'اشباع اکسیژن (SpO₂)',
        labelEn: 'Pulse Ox SpO₂',
        value: '96',
        unit: '%',
        reference: '94–99 %',
        status: 'normal',
      },
    ],
    interpretationPromptFa:
      'مکانیسم نوروشیمیایی اصلی دلیریوم ترمنس و دلیل ضرورت حیاتی تزریق تیامین وریدی پیش از سرم دکستروز چیست؟',
    interpretationPromptEn:
      'What neurochemical mechanism drives Delirium Tremens, and why must high-dose IV thiamine precede dextrose administration?',
    interpretationOptions: [
      {
        id: 'gaba_down_nmda_up_thiamine_wernicke',
        isCorrect: true,
        labelFa:
          'تضعیف گیرنده‌های مهاری GABA_A و بیش‌فعالی تحریکی گلوتامات/NMDA؛ و تزریق دکستروز پیش از تیامین (B1) ذخایر اندک تیامین پیرووات دهیدروژناز را بلعیده و انسفالوپاتی حاد ورنیکه را برمی‌انگیزد',
        labelEn:
          'Chronic GABA_A downregulation plus unopposed NMDA glutamate surge; giving dextrose before thiamine depletes scarce B1 cofactors in pyruvate dehydrogenase, precipitating acute Wernicke encephalopathy',
        rationaleFa:
          'کاملاً درست است. احیای فوری تون GABAergic با بنزودیازپین‌های طولانی‌اثر (یا فنوباربیتال در موارد مقاوم) همراه با تیامین ۵۰۰ mg وریدی پیش از هر گلوکز پایه درمان DT است.',
        rationaleEn:
          'Exact pathophysiology. Restoring GABA_A tone via symptom-triggered IV benzodiazepines (or phenobarbital if refractory) alongside IV thiamine 500 mg prior to glucose prevents seizure and Wernicke injury.',
      },
      {
        id: 'dopamine_deficiency_parkinsonism',
        isCorrect: false,
        labelFa:
          'کمبود حاد دوپامین در جسم سیاه که تنها با لوودوپا درمان می‌شود',
        labelEn:
          'Acute nigrostriatal dopamine deficiency requiring levodopa monotherapy',
        rationaleFa:
          'نادرست؛ در ترک الکل طوفان سمپاتیک و گلوتاماترژیک حاکم است، نه کمبود دوپامین.',
        rationaleEn:
          'Incorrect. Ethanol withdrawal is driven by GABA_A deficit and NMDA/sympathetic excess, not Parkinsonian dopamine loss.',
      },
      {
        id: 'd5w_first_to_correct_ketones',
        isCorrect: false,
        labelFa:
          'شروع بولوس دکستروز ۵۰٪ پیش از تیامین برای توقف سریع کتواسیدوز الکلی',
        labelEn:
          'Push 50% dextrose bolus before thiamine to rapidly halt alcoholic ketoacidosis',
        rationaleFa:
          'نادرست و خطرناک؛ تجویز گلوکز پیش از تیامین باعث تخلیه کامل تیامین و نکروز هموراژیک اجسام پستانی (ورنیکه) می‌شود.',
        rationaleEn:
          'Classic error. Dextrose before thiamine precipitates acute Wernicke encephalopathy.',
      },
      {
        id: 'antipsychotic_haloperidol_primary',
        isCorrect: false,
        labelFa:
          'توهمات بینایی ناشی از اسکیزوفرنی حاد بوده و درمان اصلی هالوپریدول خالص است',
        labelEn:
          'Hallucinations represent acute schizophrenia requiring haloperidol monotherapy',
        rationaleFa:
          'نادرست و خطرناک؛ هالوپریدول آستانه تشنج را پایین آورده و طوفان اتونوم ترک الکل را مهار نمی‌کند.',
        rationaleEn:
          'Dangerous error. Antipsychotics lower seizure threshold and fail to address GABA_A withdrawal physiology.',
      },
    ],
    strategyPromptFa:
      'بهترین پروتکل خط اول برای کنترل CIWA-Ar 28، پیشگیری از تشنج و اصلاح هم‌زمان الکترولیت‌ها کدام است؟',
    strategyPromptEn:
      'Which first-line protocol best stabilizes CIWA-Ar 28, prevents withdrawal seizures, and protects cardiac/CNS integrity?',
    strategyOptions: [
      {
        id: 'iv_thiamine_500_symptom_benzo_mg_k',
        isCorrect: true,
        labelFa:
          'تیامین وریدی ۵۰۰ mg پیش از گلوکز + تیتراسیون علامت‌محور دیازپام (یا لورازپام در اختلال کبدی) تا رسیدن به RASS 0 تا −۱ + جبران منیزیم و پتاسیم',
        labelEn:
          'IV Thiamine 500 mg prior to glucose + symptom-triggered IV Diazepam (or Lorazepam in cirrhosis) to calm RASS 0 to −1 + IV MgSO₄ & K⁺ repletion',
        rationaleFa:
          'کاملاً درست است. دیازپام اثر سریع و نیمه‌عمر طولانی برای خود-تیتر شدن ایمن دارد و جبران منیزیم/پتاسیم از تورساد د پوئنت و تشنج جلوگیری می‌کند.',
        rationaleEn:
          'Correct. Symptom-triggered IV diazepam achieves rapid CNS penetration and smooth self-tapering, while Mg²⁺/K⁺ repletion protects against torsades.',
      },
      {
        id: 'beta_blocker_and_clonidine_monotherapy',
        isCorrect: false,
        labelFa:
          'تجویز پروپرانولول و کلونیدین خالص بدون بنزودیازپین برای کاهش HR 136 و BP 184/106',
        labelEn:
          'Propranolol and clonidine monotherapy without benzodiazepines to lower HR and BP',
        rationaleFa:
          'نادرست؛ کلونیدین و بتابلاکر علائم اتونوم را پنهان می‌کنند اما جلوی تشنج مرگبار و دلیریوم ترمنس را نمی‌گیرند.',
        rationaleEn:
          'Dangerous error. Sympatholytics mask vital signs without preventing withdrawal seizures or progression to DT.',
      },
      {
        id: 'oral_ethanol_drip_instead_of_benzo',
        isCorrect: false,
        labelFa:
          'تجویز اتانول خوراکی در بخش به جای بنزودیازپین‌های استاندارد',
        labelEn:
          'Administer oral hospital ethanol instead of standardized benzodiazepine titration',
        rationaleFa:
          'نادرست؛ اتانول پنجره درمانی بسیار باریک، فارماکوکینتیک غیرقابل‌پیش‌بینی و سمیت گوارشی/کبدی دارد.',
        rationaleEn:
          'Obsolete and unsafe. Ethanol has erratic pharmacokinetics and narrow toxicity margins compared with benzodiazepines.',
      },
      {
        id: 'phenytoin_monotherapy_for_dt',
        isCorrect: false,
        labelFa:
          'لودینگ فنی‌توئین وریدی بدون بنزودیازپین برای پیشگیری از تشنج ترک الکل',
        labelEn:
          'IV phenytoin loading without benzodiazepines to prevent alcohol withdrawal seizures',
        rationaleFa:
          'نادرست؛ فنی‌توئین در تشنج‌های ناشی از ترک الکل (کمبود GABA_A) ناکارآمد است.',
        rationaleEn:
          'Ineffective error. Phenytoin does not prevent or treat GABA_A-withdrawal seizures.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتراسیون علامت‌محور دیازپام وریدی + تیامین و جبران الکترولیت (Mg²⁺ / K⁺)',
      modeLabelEn:
        'Symptom-Triggered IV Diazepam-Eq & Thiamine / Electrolyte Stabilization Titration',
      primaryMetricLabelFa: 'امتیاز پیش‌بینی‌شده CIWA-Ar',
      primaryMetricLabelEn: 'Predicted CIWA-Ar Score',
      primaryMetricShort: 'CIWA',
      primaryMetricUnit: 'pts',
      primaryMetricDecimals: 0,
      primaryAxisMin: 0,
      primaryAxisMax: 36,
      primaryAxisMid: 18,
      baselinePrimaryMetric: 28,
      secondaryMetricLabelFa: 'تهویه و اشباع اکسیژن (SpO₂)',
      secondaryMetricLabelEn: 'Respiratory Drive & SpO₂',
      secondaryMetricShort: 'SpO₂',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 80,
      secondaryAxisMax: 100,
      secondaryAxisMid: 90,
      baselineSecondaryMetric: 96,
      clinicalIndexLabelFa: 'گارد تشنج DT / آپنه بنزودیازپین',
      clinicalIndexLabelEn: 'DT Seizure / Benzo Apnea Guard',
      primaryControl: {
        labelFa: 'دوز تجمعی ۱۲ ساعته معادل دیازپام',
        labelEn: '12h Cumulative IV Diazepam-Eq',
        unit: 'mg',
        min: 0,
        max: 160,
        step: 10,
        initial: 10,
        targetMin: 60,
        targetMax: 110,
        optimal: 80,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'نرخ سرم، تیامین ۵۰۰ و جبران Mg²⁺/K⁺',
        labelEn: 'Thiamine 500 + Mg²⁺/K⁺ Hydration Rate',
        unit: 'mL/h',
        min: 50,
        max: 250,
        step: 25,
        initial: 50,
        targetMin: 125,
        targetMax: 175,
        optimal: 150,
        decimals: 0,
      },
      targetPrimaryMin: 4,
      targetPrimaryMax: 10,
      targetSecondaryMin: 93,
      targetSecondaryMax: 99,
      targetGoalFa:
        'هدف: کاهش CIWA-Ar به ۴ تا ۱۰ امتیاز (دیازپام ۶۰–۱۱۰ mg) + حفظ SpO₂ بین ۹۳ تا ۹۹٪ با تیامین و جبران الکترولیت ۱۲۵–۱۷۵ mL/h',
      targetGoalEn:
        'Target: Lower CIWA-Ar to 4–10 pts (60–110 mg diazepam-eq) + maintain SpO₂ 93–99% with 125–175 mL/h thiamine/electrolyte support',
      lowPrimaryNoteFa:
        'هشدار: سدیشن عمیق (CIWA < 4) — دوز بالای دیازپام خطر سرکوب تنفسی و آسپیراسیون دارد.',
      lowPrimaryNoteEn:
        'Caution: Deep sedation (CIWA < 4)—high benzodiazepine dose risks airway compromise and hypoventilation.',
      targetNoteFa:
        'پنجره ایمن: بیمار آرام و همکار (RASS 0 تا −۱)، لرزش و توهم مهار شده و تنفس خودبه‌خودی ایمن است.',
      targetNoteEn:
        'Safe Window: Calm and rousable (RASS 0 to −1), tremor and hallucinations abated, with preserved ventilatory drive.',
      highPrimaryNoteFa:
        'خطر: CIWA-Ar بالای ۱۰ — دوز ناکافی GABAergic (<60 mg) خطر تداوم دلیریوم ترمنس و تشنج را باقی می‌گذارد.',
      highPrimaryNoteEn:
        'Critical: CIWA-Ar > 10—under-dosed benzodiazepines (<60 mg) leave high risk of withdrawal seizures and DT.',
      lowSecondaryNoteFa:
        'خطر: افت SpO₂ به زیر ۹۳٪ — سدیشن بیش‌ازحد (>120 mg) یا ادم ریوی (>200 mL/h) تهویه را مختل کرده است.',
      lowSecondaryNoteEn:
        'Critical: SpO₂ < 93%—excessive benzodiazepines (>120 mg) or fluid overload (>200 mL/h) is impairing ventilation.',
      highSecondaryNoteFa:
        'اکسیژن‌رسانی پایدار؛ تعادل سدیشن را حفظ کنید.',
      highSecondaryNoteEn: 'Oxygenation optimal; maintain light sedation target.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر آپنه با دیازپام >120 mg یا کمبود تیامین/الکترولیت در مایع <100 mL/h و اضافه‌بار >200 mL/h!',
      extraHazardNoteEn:
        'Critical Hazard: Risk of respiratory depression >120 mg diazepam, electrolyte/Wernicke gap <100 mL/h, or overload >200 mL/h!',
    },
    reassessmentPromptFa:
      'اگر بیمار با وجود دریافت بیش از ۱۲۰ تا ۲۰۰ mg دیازپام همچنان دچار بی‌قراری شدید و ناپایداری اتونوم باشد (Benzo-Refractory DT)، گام استاندارد بعدی چیست؟',
    reassessmentPromptEn:
      'If severe agitation and autonomic instability persist despite >120–200 mg cumulative diazepam (benzo-refractory DT), what is the next standard step?',
    reassessmentOptions: [
      {
        id: 'phenobarbital_escalation_icu_airway_watch',
        isCorrect: true,
        labelFa:
          'انتقال به ICU و افزودن فنوباربیتال وریدی (عملکرد هم‌افزا روی GABA_A + مهار هم‌زمان گیرنده‌های تحریکی AMPA/گلوتامات) همراه با پایش کاپنوگرافی و ادامه تیامین ۵۰۰ mg روزانه',
        labelEn:
          'Transfer to ICU and add IV Phenobarbital (synergistic GABA_A duration + AMPA glutamate inhibition) with continuous capnography/oximetry and continued IV thiamine',
        rationaleFa:
          'کاملاً درست است. در دلیریوم ترمنس مقاوم به بنزودیازپین (کمبود گیرنده GABA_A)، فنوباربیتال با طولانی‌کردن بازشدن کانال کلر و مهار گلوتامات کارایی فوق‌العاده‌ای دارد.',
        rationaleEn:
          'Precisely right. Phenobarbital overcomes benzodiazepine tolerance by prolonging GABA_A channel opening and inhibiting excitatory glutamate signaling.',
      },
      {
        id: 'flumazenil_reversal_and_haloperidol',
        isCorrect: false,
        labelFa:
          'تزریق فلومازنیل برای خنثی‌سازی دیازپام و شروع هالوپریدول دوز بالا',
        labelEn:
          'Administer flumazenil to reverse diazepam and switch to high-dose haloperidol',
        rationaleFa:
          'نادرست و مهلک؛ فلومازنیل در بیمار وابسته به الکل/بنزودیازپین فورا تشنج غیرقابل‌کنترل (Status Epilepticus) ایجاد می‌کند.',
        rationaleEn:
          'Lethal error. Flumazenil precipitates refractory status epilepticus in chronic alcohol/benzodiazepine physiology.',
      },
      {
        id: 'stop_all_sedatives_abruptly',
        isCorrect: false,
        labelFa:
          'قطع کامل تمام آرام‌بخش‌ها و مهار فیزیکی با بند چرمی به تخت',
        labelEn:
          'Stop all sedatives and apply four-point physical restraints until delirium passes',
        rationaleFa:
          'نادرست و خطرناک؛ تقلا علیه مهار فیزیکی بدون کنترل GABAergic به رابدومیولیز، اسیدوز شدید و مرگ می‌انجامد.',
        rationaleEn:
          'Dangerous error. Struggling against restraints during unopposed sympathetic storm triggers lactic acidosis and cardiac arrest.',
      },
      {
        id: 'propofol_without_airway_monitoring',
        isCorrect: false,
        labelFa:
          'شروع انفوزیون پروپوفول در بخش عادی بدون لوله‌گذاری و پایش تنفسی',
        labelEn:
          'Start propofol infusion on an unmonitored floor without airway support',
        rationaleFa:
          'نادرست؛ پروپوفول نیازمند انتوباسیون و پایش ICU است و در بخش عادی مرگبار خواهد بود.',
        rationaleEn:
          'Unsafe error. Propofol requires ICU airway management and mechanical ventilation readiness.',
      },
    ],
    pearlFa:
      'مروارید بالینی دلیریوم ترمنس: «تیامین وریدی همیشه پیش از گلوکز»، تیتراسیون علامت‌محور بنزودیازپین تا آرامش بیدار (RASS 0 تا −۱)، جبران منیزیم/پتاسیم، و افزودن فنوباربیتال در DT مقاوم به بنزودیازپین مرگ‌ومیر را به زیر ۲٪ می‌رساند.',
    pearlEn:
      'Delirium Tremens Pearl: Always give IV thiamine BEFORE dextrose, titrate symptom-triggered benzodiazepines to RASS 0 to −1, replete Mg²⁺/K⁺, and escalate to IV phenobarbital for benzo-refractory withdrawal.',
  },

  lithium_toxicity_nephrogenic_di: {
    id: 'lithium_toxicity_nephrogenic_di',
    code: 'PB-04',
    index: 3,
    category: 'mood_stabilizer_toxicity',
    primarySystem: 'urinary',
    targetAnatomyId: 'collecting_duct',
    targetScale: 'micro',
    targetSex: 'female',
    titleFa:
      'مسمومیت حاد-بر-مزمن لیتیوم و دیابت بی‌مزه نفروژنیک — همودیالیز اورژانسی (EXTRIP) و گارد افت سریع Na⁺',
    titleEn:
      'Acute-on-Chronic Lithium Toxicity & Nephrogenic DI — Emergent Hemodialysis & Controlled Na⁺ Correction (Li⁺ 3.4)',
    subtitleFa:
      'تداخل تیازید/NSAID، انسداد AQP2 در مجرای جمع‌کننده، آتاکسی/لتارژی شدید، هایپرناترمی ۱۵۶ و پایش ریباند لیتیوم پس از دیالیز',
    subtitleEn:
      'Thiazide/NSAID Clearance Drop, Collecting-Duct AQP2 Resistance, Li⁺ 3.4 Neurotoxicity, Na⁺ 156 & Post-HD Rebound Guard',
    patientProfileFa:
      'خانم ۴۸ ساله با اختلال دوقطبی روی لیتیوم ۱۲۰۰ mg/d، ۱۰ روز پس از شروع هیدروکلروتیازید و ایبوپروفن با لرزش خشن، آتاکسی، اختلال تکلم، پلی‌اوری ۴٫۲ L/d، لیتیوم ۳٫۴ mEq/L، سدیم ۱۵۶ و Cr 2.3 مراجعه کرده است.',
    patientProfileEn:
      '48yo female on chronic lithium 1200 mg/d presents 10 days after starting HCTZ + ibuprofen with coarse tremor, ataxia, dysarthria, 4.2 L/d polyuria, serum Li⁺ 3.4 mEq/L, Na⁺ 156 mEq/L, and Cr 2.3 mg/dL.',
    clinicalSummaryFa:
      'در مسمومیت مزمن/حاد-بر-مزمن، لیتیوم در بافت مغز تجمع یافته است. سطح Li⁺ > 2.5 با علائم نوروتوکسیک یا نارسایی کلیه (Cr 2.3) اندیکاسیون قطعی همودیالیز اورژانسی EXTRIP است، در حالی که اصلاح بیش‌ازحد سریع Na⁺ 156 خطر ادم مغزی دارد.',
    clinicalSummaryEn:
      'In acute-on-chronic toxicity, intracellular brain Li⁺ is high. Li⁺ > 2.5 mEq/L with ataxia/dysarthria and AKI (Cr 2.3) meets EXTRIP criteria for emergent hemodialysis—while Na⁺ 156 mEq/L from NDI must not drop faster than 8–10 mEq/L/24h.',
    telemetryValues: [
      {
        id: 'li_level',
        labelFa: 'سطح لیتیوم سرم (Li⁺)',
        labelEn: 'Serum Lithium',
        value: '3.4',
        unit: 'mEq/L',
        reference: '0.6–1.2 mEq/L',
        status: 'critical',
      },
      {
        id: 'li_na',
        labelFa: 'سدیم سرم (Na⁺)',
        labelEn: 'Serum Na⁺',
        value: '156',
        unit: 'mEq/L',
        reference: '135–145 mEq/L',
        status: 'critical',
      },
      {
        id: 'li_cr',
        labelFa: 'کراتینین سرم (Cr)',
        labelEn: 'Creatinine',
        value: '2.3',
        unit: 'mg/dL',
        reference: '0.6–1.1 mg/dL',
        status: 'critical',
      },
      {
        id: 'li_uop',
        labelFa: 'حجم ادرار (NDI)',
        labelEn: 'Urine Output',
        value: '4.2',
        unit: 'L/day',
        reference: '1.0–2.0 L/day',
        status: 'caution',
      },
      {
        id: 'li_neuro',
        labelFa: 'وضعیت عصبی (Ataxia)',
        labelEn: 'Neuro Exam',
        value: 'Ataxia / Dysarthria',
        unit: 'SILENT risk',
        reference: 'Alert / Intact',
        status: 'caution',
      },
      {
        id: 'li_ecg',
        labelFa: 'تغییرات ECG (موج T)',
        labelEn: 'ECG Findings',
        value: 'T-wave flattening',
        unit: 'QTc 468 ms',
        reference: 'Normal T / QTc <450',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا افزودن هیدروکلروتیازید و ایبوپروفن هم‌زمان موجب صعود لیتیوم به ۳٫۴ mEq/L و هایپرناترمی ۱۵۶ شده است؟',
    interpretationPromptEn:
      'How did adding hydrochlorothiazide and ibuprofen simultaneously drive serum lithium to 3.4 mEq/L and sodium to 156 mEq/L?',
    interpretationOptions: [
      {
        id: 'proximal_na_li_reabsorption_aqp2_ndi',
        isCorrect: true,
        labelFa:
          'کاهش GFR ناشی از NSAID همراه با تخلیه حجمی تیازید باعث بازجذب جبرانی سدیم و لیتیوم در توبول پروگزیمال شد و تجمع لیتیوم با ورود از کانال ENaC و کاهش بیان آکوآپورین-۲ (AQP2) دیابت بی‌مزه نفروژنیک و هایپرناترمی ایجاد کرد',
        labelEn:
          'Ibuprofen lowered GFR while thiazide volume contraction triggered avid proximal tubular Na⁺/Li⁺ co-reabsorption; accumulated lithium entered collecting-duct principal cells via ENaC and downregulated AQP2, causing NDI and hypernatremia',
        rationaleFa:
          'کاملاً درست است. کلیه‌ها لیتیوم را مشابه سدیم در توبول پروگزیمال بازجذب می‌کنند؛ کاهش حجم یا مهار پروستاگلاندین دفع کلیوی لیتیوم را فلج می‌کند و مسمومیت خود NDI و کم‌آبی را تشدید می‌نماید.',
        rationaleEn:
          'Spot-on pathophysiology. Proximal tubules handle Li⁺ like Na⁺; NSAID afferent constriction + thiazide hypovolemia trap lithium, while ENaC-mediated AQP2 loss produces profound free-water loss.',
      },
      {
        id: 'hepatic_cyp450_inhibition_by_ibuprofen',
        isCorrect: false,
        labelFa:
          'مهار آنزیم کبدی CYP2D6 توسط ایبوپروفن و توقف متابولیسم کبدی لیتیوم',
        labelEn:
          'Hepatic CYP2D6 enzyme inhibition by ibuprofen halting liver metabolism of lithium',
        rationaleFa:
          'نادرست؛ لیتیوم یک یون معدنی است و هیچ متابولیسم کبدی ندارد—دفع آن ۱۰۰٪ کلیوی است.',
        rationaleEn:
          'Incorrect. Lithium undergoes zero hepatic metabolism and is excreted 100% unchanged by the kidneys.',
      },
      {
        id: 'siadh_water_intoxication_from_lithium',
        isCorrect: false,
        labelFa:
          'ترشح نابجای ADH (SIADH) و رقیق‌شدن شدید سدیم خون',
        labelEn:
          'Syndrome of inappropriate ADH (SIADH) causing dilutional hyponatremia',
        rationaleFa:
          'نادرست؛ لیتیوم برعکس SIADH، مقاومت کلیوی به ADH (دیابت بی‌مزه نفروژنیک) با ادرار رقیق فراوان و هایپرناترمی ۱۵۶ ایجاد می‌کند.',
        rationaleEn:
          'Opposite physiology. Lithium induces ADH resistance (NDI) with polyuria and hypernatremia (156 mEq/L), not SIADH.',
      },
      {
        id: 'acute_cholinergic_crisis_from_hctz',
        isCorrect: false,
        labelFa:
          'بحران کولینرژیک ناشی از هیدروکلروتیازید بدون نقش لیتیوم',
        labelEn:
          'Cholinergic muscarinic crisis from hydrochlorothiazide unrelated to lithium',
        rationaleFa:
          'نادرست؛ آتاکسی، دیزارتری، لرزش خشن و موج T پهن با سطح ۳٫۴ mEq/L نشانه کلاسیک نوروتوکسیسیتی لیتیوم است.',
        rationaleEn:
          'Incorrect. Coarse tremor, ataxia, dysarthria, and Li⁺ 3.4 mEq/L are classic lithium neurotoxicity.',
      },
    ],
    strategyPromptFa:
      'در این بیمار (Li⁺ 3.4 mEq/L، آتاکسی، Cr 2.3 و Na⁺ 156)، بهترین پروتکل درمانی فوری کدام است؟',
    strategyPromptEn:
      'For this patient (Li⁺ 3.4 mEq/L, ataxia/dysarthria, Cr 2.3, Na⁺ 156), which acute management bundle is indicated?',
    strategyOptions: [
      {
        id: 'stop_drugs_09ns_emergent_hemodialysis_controlled_na',
        isCorrect: true,
        labelFa:
          'قطع لیتیوم/HCTZ/ایبوپروفن + احیای حجم با نرمال‌سالین ۰٫۹٪ (توقف بازجذب پروگزیمال Li⁺) + همودیالیز متناوب اورژانسی (EXTRIP) و اصلاح تدریجی آب آزاد برای جلوگیری از افت سریع Na⁺',
        labelEn:
          'Hold lithium/HCTZ/NSAIDs + 0.9% NS volume restoration (halting proximal Li⁺ reabsorption) + Emergent Intermittent Hemodialysis (EXTRIP) + controlled free-water replacement avoiding rapid Na⁺ drop',
        rationaleFa:
          'کاملاً درست است. حجم کوچک توزیع لیتیوم و عدم اتصال به پروتئین، همودیالیز متناوب را بسیار مؤثر می‌سازد و هم‌زمان ۰٫۹٪ NS جریان لوله‌ای را بازمی‌گرداند.',
        rationaleEn:
          'Correct. Lithium has low volume of distribution and zero protein binding, making intermittent hemodialysis the definitive EXTRIP treatment alongside careful isotonic volume support.',
      },
      {
        id: 'furosemide_forced_diuresis_no_hd',
        isCorrect: false,
        labelFa:
          'دیورز اجباری با فوروزماید وریدی بدون دیالیز برای تسریع خروج لیتیوم',
        labelEn:
          'Forced diuresis with IV furosemide alone without hemodialysis',
        rationaleFa:
          'نادرست و خطرناک؛ دیورتیک‌های لوپ دفع آب را بیشتر کرده و با تشدید هیپوولمی، بازجذب پروگزیمال لیتیوم و هایپرناترمی را بدتر می‌کنند.',
        rationaleEn:
          'Harmful error. Loop diuretics worsen hypovolemia and hypernatremia, increasing proximal Li⁺ reabsorption.',
      },
      {
        id: 'rapid_d5w_drop_na_to_138_in_4h',
        isCorrect: false,
        labelFa:
          'تزریق سریع ۵ لیتر دکستروز ۵٪ در ۴ ساعت برای رساندن Na⁺ از ۱۵۶ به ۱۳۸',
        labelEn:
          'Rapidly infuse 5 L of D5W over 4 hours to drop Na⁺ from 156 to 138 mEq/L',
        rationaleFa:
          'نادرست و خطرناک؛ کاهش ناگهانی سدیم در هایپرناترمی مزمن موجب تورم آسموتیک سلول‌های مغزی و ادم مرگبار مغز می‌شود.',
        rationaleEn:
          'Dangerous error. Rapidly dropping chronic hypernatremia (>10 mEq/L/24h) causes severe cerebral edema and herniation.',
      },
      {
        id: 'activated_charcoal_single_dose',
        isCorrect: false,
        labelFa:
          'تجویز ذغال فعال (Activated Charcoal) و انتظار ۲۴ ساعته بدون دیالیز',
        labelEn:
          'Administer activated charcoal and observe for 24 hours without hemodialysis',
        rationaleFa:
          'نادرست؛ ذغال فعال به یون‌های معدنی تک‌ظرفیتی مانند لیتیوم متصل نمی‌شود و تأخیر در دیالیز خطر سندرم مخچه‌ای ماندگار (SILENT) دارد.',
        rationaleEn:
          'Ineffective error. Activated charcoal does not bind lithium ions, and delaying dialysis risks permanent SILENT cerebellar sequelae.',
      },
    ],
    titration: {
      modeLabelFa:
        'تنظیم مدت همودیالیز پاک‌سازی لیتیوم و نرخ نرمال‌سالین/آب آزاد (کنترل افت Na⁺)',
      modeLabelEn:
        'Hemodialysis Clearance Duration & 0.9% NS / Controlled Na⁺ Rate Titration',
      primaryMetricLabelFa: 'لیتیوم سرم پایان شیفت',
      primaryMetricLabelEn: 'Post-Session Serum Li⁺',
      primaryMetricShort: 'Li⁺',
      primaryMetricUnit: 'mEq/L',
      primaryMetricDecimals: 2,
      primaryAxisMin: 0.2,
      primaryAxisMax: 3.6,
      primaryAxisMid: 1.9,
      baselinePrimaryMetric: 3.4,
      secondaryMetricLabelFa: 'سدیم سرم در ۱۲ ساعت (گارد ادم مغزی)',
      secondaryMetricLabelEn: '12h Serum Na⁺ (Cerebral Edema Guard)',
      secondaryMetricShort: 'Na⁺',
      secondaryMetricUnit: 'mEq/L',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 128,
      secondaryAxisMax: 160,
      secondaryAxisMid: 144,
      baselineSecondaryMetric: 156,
      clinicalIndexLabelFa: 'گارد نوروتوکسیسیتی / ادم مغزی Na⁺',
      clinicalIndexLabelEn: 'Li⁺ Clearance / Na⁺ Osmotic Guard',
      primaryControl: {
        labelFa: 'مدت همودیالیز پرسرعت (HD)',
        labelEn: 'High-Flux Hemodialysis Duration',
        unit: 'h',
        min: 0,
        max: 8,
        step: 0.5,
        initial: 0,
        targetMin: 4.0,
        targetMax: 6.0,
        optimal: 5.0,
        decimals: 1,
      },
      secondaryControl: {
        labelFa: 'نرخ ۰٫۹٪ NS + جبران تدریجی آب آزاد',
        labelEn: '0.9% NS + Gentle Free-Water Rate',
        unit: 'mL/h',
        min: 50,
        max: 300,
        step: 25,
        initial: 75,
        targetMin: 150,
        targetMax: 225,
        optimal: 175,
        decimals: 0,
      },
      targetPrimaryMin: 0.5,
      targetPrimaryMax: 1.0,
      targetSecondaryMin: 145,
      targetSecondaryMax: 151,
      targetGoalFa:
        'هدف: کاهش Li⁺ سرم به ۰٫۵۰ تا ۱٫۰۰ mEq/L (دیالیز ۴٫۰–۶٫۰ h) + کاهش کنترل‌شده Na⁺ به ۱۴۵ تا ۱۵۱ mEq/L در ۱۲ ساعت (سرم ۱۵۰–۲۲۵ mL/h)',
      targetGoalEn:
        'Target: Clear Serum Li⁺ to 0.50–1.00 mEq/L (4.0–6.0h HD) + lower Na⁺ gently to 145–151 mEq/L at 12h (150–225 mL/h)',
      lowPrimaryNoteFa:
        'هشدار: پاک‌سازی شدید (<0.50 mEq/L) با دیالیز طولانی‌مدت در حضور افت سریع Na⁺ خطر سندرم عدم‌تعادل دیالیز دارد.',
      lowPrimaryNoteEn:
        'Caution: Very prolonged HD (<0.50 mEq/L) combined with osmotic shifts risks dialysis disequilibrium syndrome.',
      targetNoteFa:
        'پنجره ایمن: پاک‌سازی مؤثر لیتیوم با همودیالیز به زیر ۱٫۰ mEq/L هم‌زمان با کاهش ایمن سدیم بدون خطر ادم مغزی.',
      targetNoteEn:
        'Safe Window: Effective extracorporeal Li⁺ clearance <1.0 mEq/L paired with safe osmotic Na⁺ trajectory protecting brain volume.',
      highPrimaryNoteFa:
        'خطر: لیتیوم سرم بالای ۱٫۰۰ mEq/L — مدت دیالیز (<4.0h) برای پاک‌سازی کافی نبوده و نوروتوکسیسیتی ادامه دارد.',
      highPrimaryNoteEn:
        'Critical: Serum Li⁺ > 1.00 mEq/L—insufficient dialysis (<4.0h) leaves toxic lithium burden.',
      lowSecondaryNoteFa:
        'خطر: افت سریع سدیم به زیر ۱۴۵ mEq/L ظرف ۱۲ ساعت — نرخ بیش‌ازحد مایع (>225 mL/h) خطر ادم مغزی آسموتیک دارد!',
      lowSecondaryNoteEn:
        'Critical: Na⁺ dropped <145 mEq/L within 12h—excess fluid/free-water (>225 mL/h) risks osmotic cerebral edema!',
      highSecondaryNoteFa:
        'خطر: سدیم بالای ۱۵۱ mEq/L — جبران حجم/آب ناکافی (<150 mL/h) باعث تداوم کم‌آبی NDI و هایپرناترمی می‌شود.',
      highSecondaryNoteEn:
        'Critical: Na⁺ > 151 mEq/L—inadequate fluid replacement (<150 mL/h) fails to keep pace with NDI polyuria.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر سندرم عدم‌تعادل دیالیز (>6.5h HD) یا ادم مغزی ناشی از افت سریع Na⁺ (>225 mL/h) یا تداوم کم‌آبی (<125 mL/h)!',
      extraHazardNoteEn:
        'Critical Hazard: Risk of disequilibrium (>6.5h HD), osmotic cerebral edema (>225 mL/h), or NDI dehydration (<125 mL/h)!',
    },
    reassessmentPromptFa:
      'پس از اتمام موفق یک جلسه ۵ ساعته همودیالیز و کاهش لیتیوم به ۰٫۷۵ mEq/L، مهم‌ترین اقدام پایش طی ۱۲ تا ۲۴ ساعت بعد چیست؟',
    reassessmentPromptEn:
      'Immediately after a successful 5h hemodialysis session drops serum Li⁺ to 0.75 mEq/L, what is the critical 12–24h monitoring safeguard?',
    reassessmentOptions: [
      {
        id: 'serial_li_q4_6h_for_intracellular_rebound',
        isCorrect: true,
        labelFa:
          'اندازه‌گیری سریال لیتیوم سرم هر ۴ تا ۶ ساعت به مدت ۲۴ ساعت برای کشف ریباند خروج لیتیوم از بافت مغز/سلول‌ها و تکرار دیالیز در صورت صعود > 1.5 mEq/L، همراه با ادامه پایش برون‌ده ادراری NDI',
        labelEn:
          'Check serial serum Li⁺ every 4–6h for 24h to detect intracellular tissue-compartment rebound (repeat HD if Li⁺ rebounds >1.5 mEq/L) while matching NDI urine output',
        rationaleFa:
          'کاملاً درست است. لیتیوم به آهستگی از فضای داخل‌سلولی خارج می‌شود؛ بنابراین ۶ تا ۱۲ ساعت پس از پایان دیالیز ریباند قابل توجهی رخ می‌دهد.',
        rationaleEn:
          'Precisely right. Because lithium redistributes slowly out of intracellular/brain compartments, serum Li⁺ frequently rebounds 6–12h post-dialysis.',
      },
      {
        id: 'stop_iv_fluids_and_lab_checks_once_li_normal',
        isCorrect: false,
        labelFa:
          'توقف تمام آزمایش‌های لیتیوم و قطع سرم‌تراپی بلافاصله پس از نتیجه ۰٫۷۵',
        labelEn:
          'Stop all lithium levels and IV fluids immediately once post-HD Li⁺ reads 0.75',
        rationaleFa:
          'نادرست؛ سطح بلافاصله پس از دیالیز کاذب‌ پایین است و بدون پایش ریباند و جبران ادرار NDI، سمیت و هایپرناترمی بازمی‌گردد.',
        rationaleEn:
          'Unsafe error. Immediate post-HD levels miss severe intracellular rebound and ongoing NDI free-water losses.',
      },
      {
        id: 'restart_lithium_600_and_hctz_same_day',
        isCorrect: false,
        labelFa:
          'شروع مجدد لیتیوم با نصف دوز و تیازید در همان روز برای پیشگیری از مانیا',
        labelEn:
          'Restart half-dose lithium and hydrochlorothiazide the same day to prevent mania',
        rationaleFa:
          'نادرست؛ لیتیوم تا پاک‌سازی کامل بافتی و بهبود عملکرد کلیه باید کاملاً متوقف بماند و تیازید کنتراندیکه است.',
        rationaleEn:
          'Dangerous error. Lithium must remain held until renal/CNS recovery, and thiazides must stay discontinued.',
      },
      {
        id: 'switch_to_high_dose_nsaid_for_ndi',
        isCorrect: false,
        labelFa:
          'شروع ایندومتاسین با دوز بالا برای درمان دیابت بی‌مزه در حضور Cr 2.3',
        labelEn:
          'Start high-dose indomethacin immediately for NDI despite creatinine 2.3 mg/dL',
        rationaleFa:
          'نادرست؛ NSAIDها در آسیب حاد کلیه (Cr 2.3) GFR را بیشتر سقوط داده و دفع باقیمانده لیتیوم را مسدود می‌کنند.',
        rationaleEn:
          'Harmful error. NSAIDs worsen AKI and block residual renal lithium clearance.',
      },
    ],
    pearlFa:
      'مروارید بالینی مسمومیت لیتیوم: «تیازید + NSAID دشمن کلیوی لیتیوم هستند»؛ در Li⁺ > 2.5 با نوروتوکسیسیتی یا AKI همودیالیز فوری EXTRIP انجام دهید، سدیم NDI را آرام اصلاح کنید و تا ۲۴ ساعت برای ریباند لیتیوم سرم هر ۴–۶ ساعت آزمایش بگیرید.',
    pearlEn:
      'Lithium Toxicity Pearl: HCTZ + NSAIDs cripple renal Li⁺ clearance; use emergent hemodialysis for Li⁺ >2.5 with neurotoxicity/AKI, correct NDI hypernatremia slowly, and draw q4–6h post-HD levels for intracellular rebound.',
  },

  malignant_catatonia_autonomic: {
    id: 'malignant_catatonia_autonomic',
    code: 'PB-05',
    index: 4,
    category: 'catatonia_autonomic',
    primarySystem: 'nervous',
    targetAnatomyId: 'cerebrum',
    targetScale: 'macro',
    titleFa:
      'کاتاتونیای بدخیم و ناپایداری اتونوم (BFCRS 26 · Temp 39.5°C) — چالش لورازپام، ممنوعیت آنتی‌سایکوتیک و آمادگی ECT',
    titleEn:
      'Malignant Catatonia & Autonomic Storm (BFCRS 26, 39.5°C) — High-Dose IV Lorazepam, No-Antipsychotic & ECT Bridge',
    subtitleFa:
      'موتیسم، انعطاف‌پذیری مومی، تب ۳۹٫۵، نوسان شدید فشار خون و هم‌پوشانی مرگبار با NMS در صورت تزریق هالوپریدول',
    subtitleEn:
      'Mutism, Waxy Flexibility, 39.5°C Fever, Labile BP & Lethal NMS Precipitation Risk If Dopamine Blockers Are Given',
    patientProfileFa:
      'آقای ۲۶ ساله پس از یک هفته انزوا و بی‌کلامی، اکنون با بهت کامل، حفظ وضعیت بدنی (Posturing)، انعطاف‌پذیری مومی (BFCRS 26)، تب ۳۹٫۵، فشار متغیر ۱۷۸/۱۰۴ تا ۹۴/۵۸ و HR 138 آورده شده است.',
    patientProfileEn:
      '26yo male progresses from 1 week of withdrawal to stupor, mutism, posturing, waxy flexibility (BFCRS 26), Temp 39.5°C, labile BP 178/104↔94/58, HR 138, and CK 2,900 U/L.',
    clinicalSummaryFa:
      'کاتاتونیای بدخیم یک اورژانس روان‌پزشکی کشنده است. برخلاف انتظار عموم، تزریق آنتی‌سایکوتیک (هالوپریدول) به بیمار کاتاتونیک می‌تواند آن را به NMS مرگبار تبدیل کند؛ درمان فوری چالش لورازپام وریدی دوز بالا و آمادگی ECT است.',
    clinicalSummaryEn:
      'Malignant catatonia is life-threatening. Giving antipsychotics (haloperidol) to a catatonic patient can precipitate lethal NMS; urgent high-dose IV lorazepam and early bilateral ECT readiness are life-saving.',
    telemetryValues: [
      {
        id: 'mc_bfcrs',
        labelFa: 'مقیاس بوش-فرانسیس (BFCRS)',
        labelEn: 'Bush-Francis (BFCRS)',
        value: '26',
        unit: 'pts',
        reference: '0–2 pts',
        status: 'critical',
      },
      {
        id: 'mc_temp',
        labelFa: 'دمای مرکزی (Temp)',
        labelEn: 'Core Temp',
        value: '39.5',
        unit: '°C',
        reference: '36.6–37.6 °C',
        status: 'critical',
      },
      {
        id: 'mc_bp',
        labelFa: 'نوسان اتونوم فشار خون',
        labelEn: 'Labile Autonomic BP',
        value: '178/104 ↔ 94/58',
        unit: 'mmHg',
        reference: 'Stable 110–130',
        status: 'critical',
      },
      {
        id: 'mc_hr',
        labelFa: 'ضربان قلب (HR)',
        labelEn: 'Heart Rate',
        value: '138',
        unit: 'bpm',
        reference: '60–100 bpm',
        status: 'caution',
      },
      {
        id: 'mc_ck',
        labelFa: 'کراتین کیناز (CK)',
        labelEn: 'Serum CK',
        value: '2,900',
        unit: 'U/L',
        reference: '< 200 U/L',
        status: 'caution',
      },
      {
        id: 'mc_sign',
        labelFa: 'علائم حرکتی کاتاتونیا',
        labelEn: 'Motor Signs',
        value: 'Mutism / Waxy Flex',
        unit: 'Posturing',
        reference: 'Spontaneous',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'مبنای نوروبیولوژیک کاتاتونیای بدخیم چیست و چرا تجویز آنتی‌سایکوتیک D2-بلوکر پیش از رفع کاتاتونیا خطای مرگبار محسوب می‌شود؟',
    interpretationPromptEn:
      'What neurobiology drives Malignant Catatonia, and why is administering a D2 antipsychotic before catatonia resolves a potentially fatal error?',
    interpretationOptions: [
      {
        id: 'gaba_frontal_deficit_d2_block_nms_precipitate',
        isCorrect: true,
        labelFa:
          'کاهش شدید تون مهاری GABA-A در مدارهای فرونتال-استریاتال-تالامیک و اختلال تنظیم اتونوم هیپوتالاموس؛ تجویز آنتاگونیست D2 در این وضعیت کاتاتونیا را به سندرم بدخیم نورولپتیک (NMS) کشنده سوق می‌دهد',
        labelEn:
          'Severe fronto-striato-thalamic GABA_A hypoactivity with hypothalamic autonomic collapse; adding D2 antagonists precipitates full-blown lethal Neuroleptic Malignant Syndrome (NMS)',
        rationaleFa:
          'کاملاً درست است. کاتاتونیای بدخیم و NMS بر روی یک طیف بالینی قرار دارند؛ تقویت GABA_A با لورازپام مدار حرکتی را باز کرده و طوفان اتونوم را آرام می‌کند.',
        rationaleEn:
          'Spot-on. Malignant catatonia and NMS lie on a shared neurobiological spectrum; enhancing GABA_A signaling with lorazepam unlocks motor circuits and stabilizes autonomic tone.',
      },
      {
        id: 'hysterical_conversion_only',
        isCorrect: false,
        labelFa:
          'واکنش تبدیلی سایکوژنیک خوش‌خیم که با نادیده‌گرفتن علائم خودبه‌خود برطرف می‌شود',
        labelEn:
          'Benign psychogenic conversion reaction that resolves with reassurance alone',
        rationaleFa:
          'نادرست و مهلک؛ تب ۳۹٫۵، CK 2,900 و فشار نوسانی نشانه اختلال شدید اتونوم مغزی با خطر بالای ایست قلبی و آمبولی ریه است.',
        rationaleEn:
          'Fatal misdiagnosis. Fever 39.5°C, CK 2,900, and labile BP signify life-threatening autonomic dysregulation.',
      },
      {
        id: 'acute_cholinergic_excess_treat_atropine',
        isCorrect: false,
        labelFa:
          'افزایش حاد استیل‌کولین مغزی که نیازمند دوز بالای آتروپین است',
        labelEn:
          'Acute central cholinergic excess requiring high-dose atropine therapy',
        rationaleFa:
          'نادرست؛ آتروپین با ایجاد دلیریوم آنتی‌کولینرژیک و تاکیکاردی وضعیت بیمار را بدتر می‌کند.',
        rationaleEn:
          'Incorrect. High-dose atropine worsens tachycardia, hyperthermia, and delirium.',
      },
      {
        id: 'hyperdopaminergic_schizophrenia_needs_im_haloperidol',
        isCorrect: false,
        labelFa:
          'طوفان دوپامینرژیک که برای گشودن تکلم نیازمند هالوپریدول عضلانی فوری است',
        labelEn:
          'Hyperdopaminergic catatonia requiring immediate IM haloperidol to restore speech',
        rationaleFa:
          'نادرست و مهلک؛ هالوپریدول در کاتاتونیای بدخیم سفتی، تب و احتمال NMS را به‌شدت بالا می‌برد.',
        rationaleEn:
          'Dangerous error. Haloperidol dramatically escalates autonomic instability and precipitates lethal NMS.',
      },
    ],
    strategyPromptFa:
      'بسته درمانی خط اول در کاتاتونیای بدخیم با BFCRS 26 و تب ۳۹٫۵ درجه کدام است؟',
    strategyPromptEn:
      'Which first-line protocol is indicated for Malignant Catatonia with BFCRS 26 and Core Temp 39.5°C?',
    strategyOptions: [
      {
        id: 'hold_d2_high_dose_iv_lorazepam_fluids_dvt_ect',
        isCorrect: true,
        labelFa:
          'حذف کامل تمام آنتاگونیست‌های D2 + شروع چالش و تیتراسیون لورازپام وریدی دوز بالا (۲ mg هر ۴–۶ ساعت) + سرم‌تراپی، پروفیلاکسی ترومبوز (LMWH) و هماهنگی فوری ECT دوطرفه',
        labelEn:
          'Hold all D2 antagonists + high-dose IV Lorazepam challenge/titration (2 mg q4–6h) + IV hydration, DVT prophylaxis (LMWH), and urgent bilateral ECT readiness',
        rationaleFa:
          'کاملاً درست است. حدود ۷۰–۸۰٪ موارد به لورازپام وریدی پاسخ سریع می‌دهند و در کاتاتونیای بدخیم، هماهنگی هم‌زمان ECT ظرف ۲۴–۴۸ ساعت بقای بیمار را تضمین می‌کند.',
        rationaleEn:
          'Correct. High-dose IV lorazepam is diagnostic and therapeutic, while simultaneous ECT mobilization and DVT/fluid protection prevent fatal collapse.',
      },
      {
        id: 'im_olanzapine_plus_haloperidol',
        isCorrect: false,
        labelFa:
          'تزریق ترکیبی اولانزاپین و هالوپریدول عضلانی برای شکستن بهت کاتاتونیک',
        labelEn:
          'Combine IM olanzapine and haloperidol to break catatonic stupor',
        rationaleFa:
          'نادرست و خطرناک؛ آنتاگونیست‌های D2 در کاتاتونیای بدخیم مطلقاً ممنوع هستند.',
        rationaleEn:
          'Contraindicated error. D2 antagonists must be avoided in malignant catatonia.',
      },
      {
        id: 'oral_fluoxetine_and_bedrest_only',
        isCorrect: false,
        labelFa:
          'شروع فلوکستین خوراکی و استراحت مطلق بدون بنزودیازپین و سرم',
        labelEn:
          'Start oral fluoxetine and expectant bed rest without benzodiazepines or IV fluids',
        rationaleFa:
          'نادرست؛ بیمار موتیسم و اختلال بلع دارد، فلوکستین هفته‌ها زمان می‌برد و کاتاتونیای بدخیم ظرف ساعات به مرگ می‌انجامد.',
        rationaleEn:
          'Unsafe delay. Malignant catatonia is rapidly fatal without parenteral benzodiazepines/ECT and volume/DVT protection.',
      },
      {
        id: 'high_dose_lithium_monotherapy',
        isCorrect: false,
        labelFa:
          'لودینگ خوراکی لیتیوم با دوز بالا بدون هیدراتاسیون',
        labelEn:
          'Load high-dose oral lithium without IV hydration or benzodiazepines',
        rationaleFa:
          'نادرست؛ در بیمار دچار کم‌آبی و تب ۳۹٫۵ درجه لودینگ لیتیوم موجب مسمومیت حاد کلیوی و عصبی می‌شود.',
        rationaleEn:
          'Harmful error. Oral lithium loading during fever and dehydration risks acute lithium toxicity.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتراسیون ۱۲ ساعته لورازپام وریدی + تثبیت همودینامیک و دمای اتونوم',
      modeLabelEn:
        '12h High-Dose IV Lorazepam & Autonomic Hydration Stabilization Titration',
      primaryMetricLabelFa: 'امتیاز پیش‌بینی‌شده BFCRS',
      primaryMetricLabelEn: 'Predicted BFCRS Score',
      primaryMetricShort: 'BFCRS',
      primaryMetricUnit: 'pts',
      primaryMetricDecimals: 0,
      primaryAxisMin: 0,
      primaryAxisMax: 30,
      primaryAxisMid: 15,
      baselinePrimaryMetric: 26,
      secondaryMetricLabelFa: 'دمای مرکزی و پایداری اتونوم',
      secondaryMetricLabelEn: 'Core Temp & Autonomic Stability',
      secondaryMetricShort: 'Temp',
      secondaryMetricUnit: '°C',
      secondaryMetricDecimals: 1,
      secondaryAxisMin: 35.8,
      secondaryAxisMax: 40.5,
      secondaryAxisMid: 38.2,
      baselineSecondaryMetric: 39.5,
      clinicalIndexLabelFa: 'گارد کاتاتونیا / دپرسیون تنفسی',
      clinicalIndexLabelEn: 'Catatonia Relief / Sedation Guard',
      primaryControl: {
        labelFa: 'دوز تجمعی ۱۲ ساعته لورازپام وریدی',
        labelEn: '12h Cumulative IV Lorazepam',
        unit: 'mg',
        min: 0,
        max: 24,
        step: 2,
        initial: 2,
        targetMin: 8,
        targetMax: 16,
        optimal: 12,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'حمایت مایع ایزوتونیک و خنک‌سازی',
        labelEn: 'Isotonic Volume & Autonomic Support',
        unit: 'mL/h',
        min: 50,
        max: 250,
        step: 25,
        initial: 75,
        targetMin: 125,
        targetMax: 200,
        optimal: 150,
        decimals: 0,
      },
      targetPrimaryMin: 2,
      targetPrimaryMax: 8,
      targetSecondaryMin: 36.6,
      targetSecondaryMax: 37.6,
      targetGoalFa:
        'هدف: کاهش BFCRS به ۲ تا ۸ امتیاز (لورازپام ۸–۱۶ mg) + نرمال‌شدن دما به ۳۶٫۶ تا ۳۷٫۶ °C با مایع‌درمانی ۱۲۵–۲۰۰ mL/h',
      targetGoalEn:
        'Target: Reduce BFCRS to 2–8 pts (8–16 mg IV lorazepam) + normalize Temp to 36.6–37.6 °C with 125–200 mL/h autonomic support',
      lowPrimaryNoteFa:
        'هشدار: لورازپام بسیار بالا (>18 mg) ممکن است هوشیاری و تنفس را بیش‌ازحد سرکوب کند.',
      lowPrimaryNoteEn:
        'Caution: Very high cumulative lorazepam (>18 mg) risks excessive sedation and hypoventilation.',
      targetNoteFa:
        'پنجره ایمن: پاسخ مثبت بالینی—تکلم و تحرک ارادی بازگشته، انعطاف مومی رفع شده و تب و نوسان فشار مهار شده‌اند.',
      targetNoteEn:
        'Safe Window: Clear Lorazepam Challenge response—spontaneous speech/movement returning, waxy flexibility cleared, and autonomic stability restored.',
      highPrimaryNoteFa:
        'خطر: BFCRS بالای ۸ — دوز ناکافی لورازپام (<8 mg) بیمار را در بهت کاتاتونیک و خطر ترومبوز/آسپیراسیون نگه می‌دارد.',
      highPrimaryNoteEn:
        'Critical: BFCRS > 8—insufficient IV lorazepam (<8 mg) fails to unlock fronto-striatal GABA_A circuits.',
      lowSecondaryNoteFa:
        'هشدار: افت دمای بیش‌ازحد (<36.6 °C) به دنبال خنک‌سازی تهاجمی.',
      lowSecondaryNoteEn:
        'Caution: Mild overshoot hypothermia (<36.6 °C) from aggressive cooling.',
      highSecondaryNoteFa:
        'خطر: تب اتونوم بالای ۳۷٫۶ °C — استمرار کاتاتونیای بدخیم یا کم‌آبی (<125 mL/h)؛ نیاز به تنظیم دوز یا تسریع ECT.',
      highSecondaryNoteEn:
        'Critical: Temp > 37.6 °C—persistent autonomic storm or hypovolemia (<125 mL/h); optimize lorazepam and mobilize ECT.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر سرکوب تنفسی با لورازپام >18 mg یا تداوم کم‌آبی/DVT در <125 mL/h و ادم در >225 mL/h!',
      extraHazardNoteEn:
        'Critical Hazard: Risk of hypoventilation >18 mg lorazepam, dehydration/DVT <125 mL/h, or volume overload >225 mL/h!',
    },
    reassessmentPromptFa:
      'اگر با وجود تیتراسیون دوز بالای لورازپام طی ۲۴ تا ۴۸ ساعت، تب و ناپایداری فشار خون فقط به‌طور جزئی کاهش یابد، کدام اقدام قطعی نجات‌بخش است؟',
    reassessmentPromptEn:
      'If autonomic instability and fever only partially respond after 24–48h of high-dose IV lorazepam, what definitive intervention is life-saving?',
    reassessmentOptions: [
      {
        id: 'emergent_bilateral_ect_with_dvt_nutrition',
        isCorrect: true,
        labelFa:
          'انجام فوری الکتروکانوالسیو تراپی (ECT) دوطرفه در اسرع وقت (با پرهیز از سوکسینیل‌کولین در صورت CK بالا) + ادامه پروفیلاکسی DVT، پیشگیری از زخم فشاری و محافظت تغذیه‌ای',
        labelEn:
          'Proceed immediately to emergent bilateral Electroconvulsive Therapy (ECT, avoiding succinylcholine if CK remains elevated) + continue LMWH DVT prophylaxis and aspiration/nutrition protection',
        rationaleFa:
          'کاملاً درست است. ECT درمان قطعی کاتاتونیای بدخیم مقاوم به لورازپام با نرخ پاسخ فوق‌العاده سریع است و تأخیر در آن مرگ‌ومیر را افزایش می‌دهد.',
        rationaleEn:
          'Precisely right. Emergent bilateral ECT is the definitive life-saving therapy for lorazepam-refractory malignant catatonia.',
      },
      {
        id: 'reintroduce_haloperidol_before_ect',
        isCorrect: false,
        labelFa:
          'تزریق مجدد هالوپریدول پیش از ECT برای آرام‌کردن علائم پس‌زمینه',
        labelEn:
          'Reintroduce IV haloperidol prior to ECT to suppress presumed underlying psychosis',
        rationaleFa:
          'نادرست و مهلک؛ بازگشت آنتی‌سایکوتیک پیش از رفع کامل کاتاتونیای بدخیم بحران NMS را شعله‌ور می‌کند.',
        rationaleEn:
          'Lethal error. Antipsychotics before catatonia resolution risk catastrophic NMS.',
      },
      {
        id: 'stop_lorazepam_and_discharge_outpatient',
        isCorrect: false,
        labelFa:
          'قطع لورازپام و ترخیص برای کلینیک سرپایی دو هفته دیگر',
        labelEn:
          'Discontinue lorazepam and discharge for outpatient psychiatric follow-up in 2 weeks',
        rationaleFa:
          'نادرست؛ قطع ناگهانی لورازپام باعث بازگشت شدید کاتاتونیا و ایست قلبی اتونوم می‌شود.',
        rationaleEn:
          'Fatal error. Abrupt lorazepam cessation causes catastrophic catatonia rebound.',
      },
      {
        id: 'apply_physical_restraints_for_posturing',
        isCorrect: false,
        labelFa:
          'بستن دست‌وپا برای اصلاح وضعیت بدنی (Posturing) بدون ECT',
        labelEn:
          'Apply physical restraints to correct posturing instead of ECT',
        rationaleFa:
          'نادرست؛ مهار فیزیکی ترومبوز، رابدومیولیز و آسیب عضلانی را تشدید می‌کند.',
        rationaleEn:
          'Harmful error. Physical restraints worsen DVT and rhabdomyolysis risk.',
      },
    ],
    pearlFa:
      'مروارید بالینی کاتاتونیای بدخیم: «کاتاتونیا + تب/ناپایداری فشار = اورژانس مطلق»؛ هرگز به بیمار کاتاتونیک هالوپریدول نزنید؛ چالش لورازپام وریدی دوز بالا خط اول و ECT فوری در ۲۴–۴۸ ساعت در موارد مقاوم نجات‌بخش است.',
    pearlEn:
      'Malignant Catatonia Pearl: Catatonia + fever/autonomic lability is a medical emergency—NEVER give D2 antipsychotics; start high-dose IV lorazepam immediately and mobilize emergent ECT within 24–48h if refractory.',
  },
};

export const PSYCHIATRY_NEURO_CASE_LIST: readonly PsychiatryNeuroCaseSpec[] =
  PSYCHIATRY_NEURO_CASE_IDS.map((id) => PSYCHIATRY_NEURO_CASES[id]);

export function getClinicalPsychiatryNeuroCaseSpec(
  caseId: PsychiatryNeuroCaseId,
): PsychiatryNeuroCaseSpec {
  return PSYCHIATRY_NEURO_CASES[caseId];
}

export function createInitialClinicalPsychiatryNeuroState(): ClinicalPsychiatryNeuroState {
  return {
    view: 'hub',
    activeCaseId: null,
    activeRun: null,
    lastResult: null,
    caseResults: {},
  };
}

function clampControlValue(
  control: PsychiatryNeuroControlSpec,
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

export function simulatePsychiatryNeuroTelemetry(
  spec: PsychiatryNeuroCaseSpec,
  rawPrimary: number,
  rawSecondary: number,
): PsychiatryNeuroTelemetrySimulation {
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
    case 'neuroleptic_malignant_syndrome': {
      // pCtrl: Dantrolene + Bromocriptine (0 - 100%, target 75 - 95)
      // sCtrl: Isotonic Renal Flush & Cooling (50 - 400 mL/h, target 200 - 300)
      const dantDrop = Math.min(95, pCtrl) * 0.029;
      const coolDrop = Math.min(300, sCtrl) * 0.0025;
      const reboundShiver = pCtrl > 95 ? (pCtrl - 95) * 0.12 : 0;
      predictedPrimary = clampAxis(
        40.45 - dantDrop - coolDrop - reboundShiver,
        35.5,
        41.4,
      );

      const fluidScore =
        sCtrl < 200
          ? 42 + ((sCtrl - 50) / 150) * 32
          : sCtrl <= 300
            ? 88 + ((sCtrl - 200) / 100) * 6
            : 94 - (sCtrl - 300) * 0.25;
      const d2Penalty = pCtrl < 75 ? (75 - pCtrl) * 0.55 : 0;
      const overPenalty = pCtrl > 95 ? (pCtrl - 95) * 2.5 : 0;
      predictedSecondary = clampAxis(
        fluidScore - d2Penalty - overPenalty,
        22,
        98,
      );

      if (pCtrl > 95 || sCtrl > 325 || sCtrl < 175) {
        extraHazard = true;
      }
      clinicalIndexText =
        sCtrl < 175
          ? `MYOGLOBIN ATN RISK · ${Math.round(sCtrl)} mL/h`
          : sCtrl > 325
            ? `PULM EDEMA OVERLOAD · ${Math.round(sCtrl)} mL/h`
            : pCtrl > 95
              ? `OVERSHOOT / BROMO HYPOTENSION · ${Math.round(pCtrl)}%`
              : `D2 Rescued · ${predictedPrimary.toFixed(1)} °C`;
      break;
    }

    case 'serotonin_syndrome_hunter': {
      // pCtrl: Benzo + Cyproheptadine (10 - 100%, target 75 - 95)
      // sCtrl: Hydration & Evaporative Cooling (50 - 300 mL/h, target 150 - 225)
      const blockDrop = Math.max(0, pCtrl - 10) * 0.032;
      const coolDrop = Math.min(225, sCtrl) * 0.0028;
      predictedPrimary = clampAxis(
        40.15 - blockDrop - coolDrop,
        35.5,
        40.9,
      );

      const sedGain = Math.min(95, pCtrl) * 0.78;
      const apneaPenalty = pCtrl > 95 ? (pCtrl - 95) * 4.5 : 0;
      const fluidPenalty =
        sCtrl < 125
          ? (125 - sCtrl) * 0.35
          : sCtrl > 250
            ? (sCtrl - 250) * 0.45
            : 0;
      predictedSecondary = clampAxis(
        20 + sedGain - apneaPenalty - fluidPenalty,
        20,
        98,
      );

      if (pCtrl > 95 || sCtrl < 125 || sCtrl > 250) {
        extraHazard = true;
      }
      clinicalIndexText =
        pCtrl > 95
          ? `APNEA / SEDATION RISK · ${Math.round(pCtrl)}%`
          : sCtrl < 125
            ? `THERMAL DEHYDRATION · ${Math.round(sCtrl)} mL/h`
            : sCtrl > 250
              ? `FLUID OVERLOAD · ${Math.round(sCtrl)} mL/h`
              : `Clonus Quiet · ${predictedPrimary.toFixed(1)} °C`;
      break;
    }

    case 'alcohol_withdrawal_delirium_tremens': {
      // pCtrl: Diazepam-Eq 12h (0 - 160 mg, target 60 - 110)
      // sCtrl: Thiamine/Mg/K Hydration (50 - 250 mL/h, target 125 - 175)
      const gabaRelief =
        pCtrl <= 60
          ? pCtrl * 0.3
          : 18.0 + (Math.min(115, pCtrl) - 60) * 0.07;
      const lyticBoost = Math.min(175, sCtrl) * 0.015;
      predictedPrimary = clampAxis(
        29.5 - gabaRelief - lyticBoost,
        1,
        35,
      );

      const sedDepress = pCtrl > 110 ? (pCtrl - 110) * 0.24 : 0;
      const dtStress = pCtrl < 50 ? (50 - pCtrl) * 0.05 : 0;
      const overloadDrop = sCtrl > 200 ? (sCtrl - 200) * 0.11 : 0;
      predictedSecondary = clampAxis(
        97.5 - sedDepress - dtStress - overloadDrop,
        80,
        99.5,
      );

      if (pCtrl > 120 || sCtrl < 100 || sCtrl > 200) {
        extraHazard = true;
      }
      clinicalIndexText =
        pCtrl > 120
          ? `BENZO APNEA RISK · ${Math.round(pCtrl)} mg`
          : sCtrl < 100
            ? `WERNICKE / MG GAP · ${Math.round(sCtrl)} mL/h`
            : sCtrl > 200
              ? `VOLUME OVERLOAD · ${Math.round(sCtrl)} mL/h`
              : `RASS 0..-1 · CIWA ${Math.round(predictedPrimary)}`;
      break;
    }

    case 'lithium_toxicity_nephrogenic_di': {
      // pCtrl: HD Duration (0 - 8 h, target 4.0 - 6.0)
      // sCtrl: 0.9% NS + Free-Water Rate (50 - 300 mL/h, target 150 - 225)
      const hdDrop =
        pCtrl <= 3.0
          ? pCtrl * 0.7
          : 2.1 + (Math.min(6.0, pCtrl) - 3.0) * 0.15;
      const extraHd = pCtrl > 6.0 ? (pCtrl - 6.0) * 0.25 : 0;
      const renalWash = Math.min(225, sCtrl) * 0.0011;
      predictedPrimary = clampAxis(
        3.4 - hdDrop - extraHd - renalWash,
        0.25,
        3.55,
      );

      const naShift = (sCtrl - 50) * 0.068;
      predictedSecondary = clampAxis(157.0 - naShift, 130, 159.5);

      if (pCtrl > 6.5 || sCtrl > 225 || sCtrl < 125) {
        extraHazard = true;
      }
      clinicalIndexText =
        pCtrl > 6.5
          ? `DISEQUILIBRIUM RISK · ${pCtrl.toFixed(1)} h HD`
          : sCtrl > 225
            ? `OSMOTIC EDEMA RISK · Na⁺ ${Math.round(predictedSecondary)}`
            : sCtrl < 125
              ? `NDI DEHYDRATION · ${Math.round(sCtrl)} mL/h`
              : `Li⁺ Cleared · ${predictedPrimary.toFixed(2)} mEq/L`;
      break;
    }

    case 'malignant_catatonia_autonomic': {
      // pCtrl: IV Lorazepam 12h (0 - 24 mg, target 8 - 16)
      // sCtrl: Isotonic Volume Support (50 - 250 mL/h, target 125 - 200)
      const loraDrop =
        pCtrl <= 8
          ? pCtrl * 2.28
          : 18.24 + (Math.min(18, pCtrl) - 8) * 0.62;
      const volBoost = Math.min(200, sCtrl) * 0.006;
      predictedPrimary = clampAxis(
        26.8 - loraDrop - volBoost,
        1,
        29,
      );

      const tempDrop =
        pCtrl <= 8
          ? pCtrl * 0.23
          : 1.84 + (Math.min(18, pCtrl) - 8) * 0.07;
      const fluidCooling = Math.min(200, sCtrl) * 0.002;
      const overSedCool = pCtrl > 18 ? (pCtrl - 18) * 0.18 : 0;
      predictedSecondary = clampAxis(
        39.6 - tempDrop - fluidCooling - overSedCool,
        35.8,
        40.4,
      );

      if (pCtrl > 18 || sCtrl < 125 || sCtrl > 225) {
        extraHazard = true;
      }
      clinicalIndexText =
        pCtrl > 18
          ? `AIRWAY SEDATION RISK · ${Math.round(pCtrl)} mg`
          : sCtrl < 125
            ? `DVT / HYPOVOLEMIA · ${Math.round(sCtrl)} mL/h`
            : sCtrl > 225
              ? `FLUID OVERLOAD · ${Math.round(sCtrl)} mL/h`
              : `Catatonia Unlocked · BFCRS ${Math.round(predictedPrimary)}`;
      break;
    }
  }

  let primaryZone: PsychiatryNeuroPrimaryZone = 'target';
  if (predictedPrimary < spec.titration.targetPrimaryMin) {
    primaryZone = 'low_hazard';
  } else if (predictedPrimary > spec.titration.targetPrimaryMax) {
    primaryZone = 'high_hazard';
  }

  let secondaryZone: PsychiatryNeuroSecondaryZone = 'target';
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

export function openClinicalPsychiatryNeuroCase(
  state: ClinicalPsychiatryNeuroState,
  caseId: PsychiatryNeuroCaseId,
): ClinicalPsychiatryNeuroState {
  const spec = getClinicalPsychiatryNeuroCaseSpec(caseId);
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

export function submitClinicalPsychiatryNeuroInterpretation(
  state: ClinicalPsychiatryNeuroState,
  optionId: string,
): ClinicalPsychiatryNeuroState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getClinicalPsychiatryNeuroCaseSpec(run.caseId);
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

export function submitClinicalPsychiatryNeuroStrategy(
  state: ClinicalPsychiatryNeuroState,
  optionId: string,
): ClinicalPsychiatryNeuroState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getClinicalPsychiatryNeuroCaseSpec(run.caseId);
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

export function setClinicalPsychiatryNeuroPrimary(
  state: ClinicalPsychiatryNeuroState,
  rawValue: number,
): ClinicalPsychiatryNeuroState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getClinicalPsychiatryNeuroCaseSpec(run.caseId);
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

export function setClinicalPsychiatryNeuroSecondary(
  state: ClinicalPsychiatryNeuroState,
  rawValue: number,
): ClinicalPsychiatryNeuroState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getClinicalPsychiatryNeuroCaseSpec(run.caseId);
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

export function selectClinicalPsychiatryNeuroReassessment(
  state: ClinicalPsychiatryNeuroState,
  optionId: string,
): ClinicalPsychiatryNeuroState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getClinicalPsychiatryNeuroCaseSpec(run.caseId);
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

export function submitClinicalPsychiatryNeuroStabilization(
  state: ClinicalPsychiatryNeuroState,
): ClinicalPsychiatryNeuroState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }

  const spec = getClinicalPsychiatryNeuroCaseSpec(run.caseId);
  const sim = simulatePsychiatryNeuroTelemetry(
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
          'هر دو کانال نورورفتاری و همودینامیک در پنجره ایمن قرار دارند! پیش از ثبت نهایی، اقدام پایش بالینی را انتخاب کنید.',
        feedbackEn:
          'Both neuro-behavioral and somatic channels are inside the safe window! Select the bedside follow-up safeguard before confirming.',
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

  const result: PsychiatryNeuroCaseResult = {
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
  const mergedBest: PsychiatryNeuroCaseResult =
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

export function tickClinicalPsychiatryNeuroCase(
  state: ClinicalPsychiatryNeuroState,
  deltaSeconds: number,
): ClinicalPsychiatryNeuroState {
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

export function returnToClinicalPsychiatryNeuroHub(
  state: ClinicalPsychiatryNeuroState,
): ClinicalPsychiatryNeuroState {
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

export function openClinicalPsychiatryNeuroCompleteView(
  state: ClinicalPsychiatryNeuroState,
): ClinicalPsychiatryNeuroState {
  const summary = computeClinicalPsychiatryNeuroSummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalPsychiatryNeuroSummary(
  state: ClinicalPsychiatryNeuroState,
): ClinicalPsychiatryNeuroSummary {
  const totalCases = PSYCHIATRY_NEURO_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let stabPrecSum = 0;

  for (const id of PSYCHIATRY_NEURO_CASE_IDS) {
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

  let rank: PsychiatryNeuroRank = 'psych_emergency_resident';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'chief_psychiatry_neuro_specialist';
  } else if (isComplete && totalStars >= 11) {
    rank = 'acute_psychopharmacology_director';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'neurobehavioral_fellow';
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
