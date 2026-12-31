import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const INFECTIOUS_SEPSIS_CASE_IDS = [
  'necrotizing_fasciitis_tss',
  'mrsa_endocarditis_sepsis',
  'mdr_pseudomonas_vap',
  'pneumococcal_meningitis',
  'severe_falciparum_malaria',
] as const;

export type InfectiousSepsisCaseId =
  (typeof INFECTIOUS_SEPSIS_CASE_IDS)[number];

export type InfectiousSepsisCategory =
  | 'septic_shock'
  | 'antimicrobial_pk'
  | 'cns_tropical';

export type InfectiousSepsisFilterCategory = 'all' | InfectiousSepsisCategory;

export type InfectiousSepsisView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type InfectiousSepsisStep =
  | 'interpretation'
  | 'strategy'
  | 'stabilization';

export type InfPrimaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type InfSecondaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type InfectiousSepsisRank =
  | 'id_intern'
  | 'stewardship_fellow'
  | 'sepsis_specialist'
  | 'chief_infectious_disease';

export interface InfectiousSepsisTelemetryMetric {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface InfectiousSepsisOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface InfectiousSepsisControlSpec {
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

export interface InfectiousSepsisTitrationSpec {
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
  primaryControl: InfectiousSepsisControlSpec;
  secondaryControl: InfectiousSepsisControlSpec;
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

export interface InfectiousSepsisCaseSpec {
  id: InfectiousSepsisCaseId;
  code: string;
  index: number;
  category: InfectiousSepsisCategory;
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
  telemetryValues: readonly InfectiousSepsisTelemetryMetric[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly InfectiousSepsisOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly InfectiousSepsisOptionSpec[];
  titration: InfectiousSepsisTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly InfectiousSepsisOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActiveInfectiousSepsisRun {
  caseId: InfectiousSepsisCaseId;
  step: InfectiousSepsisStep;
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

export interface InfectiousSepsisCaseResult {
  caseId: InfectiousSepsisCaseId;
  score: number;
  stars: 1 | 2 | 3;
  diagnosticMistakes: number;
  titrationMistakes: number;
  interpretationAccuracyPercent: number;
  stewardshipPrecisionPercent: number;
  finalPrimaryValue: number;
  finalPrimaryLabel: string;
  finalPrimaryUnit: string;
  finalSecondaryValue: number;
  finalSecondaryLabel: string;
  finalSecondaryUnit: string;
  elapsedSeconds: number;
}

export interface ClinicalInfectiousSepsisState {
  view: InfectiousSepsisView;
  activeCaseId: InfectiousSepsisCaseId | null;
  activeRun: ActiveInfectiousSepsisRun | null;
  lastResult: InfectiousSepsisCaseResult | null;
  caseResults: Partial<Record<InfectiousSepsisCaseId, InfectiousSepsisCaseResult>>;
}

export interface ClinicalInfectiousSepsisSummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageStewardshipPrecision: number;
  rank: InfectiousSepsisRank;
}

export interface InfectiousSepsisTelemetrySimulation {
  primaryControlValue: number;
  secondaryControlValue: number;
  predictedPrimaryMetric: number;
  predictedSecondaryMetric: number;
  clinicalIndexText: string;
  primaryZone: InfPrimaryZone;
  secondaryZone: InfSecondaryZone;
  extraHazard: boolean;
  organUnstable: boolean;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  primaryPoints: readonly { h: number; value: number }[];
  secondaryPoints: readonly { h: number; value: number }[];
}

export const INFECTIOUS_SEPSIS_CASES: Record<
  InfectiousSepsisCaseId,
  InfectiousSepsisCaseSpec
> = {
  necrotizing_fasciitis_tss: {
    id: 'necrotizing_fasciitis_tss',
    code: 'INF-01',
    index: 0,
    category: 'septic_shock',
    primarySystem: 'integumentary',
    targetAnatomyId: 'dermis',
    targetScale: 'meso',
    titleFa: 'فاشئیت نکروزان و شوک سمی استرپتوکوکی (MAP 50 · لاکتات 6.2)',
    titleEn: 'Necrotizing Fasciitis & Streptococcal Toxic Shock (MAP 50, Lactate 6.2)',
    subtitleFa: 'دبریدمان جراحی فوری + مهار اگزوتوکسین با کلیندامایسین + تیتر نوراپی‌نفرین',
    subtitleEn: 'Emergent Surgical Debridement + Clindamycin Exotoxin Blockade + Norepinephrine',
    patientProfileFa:
      'مرد ۵۴ ساله دیابتی · درد شدید نامتناسب ساق و تاول‌های خونریزی‌دهنده · MAP 50 · لاکتات 6.2',
    patientProfileEn:
      '54-year-old Diabetic Male · Severe Pain Out of Proportion & Hemorrhagic Bullae · MAP 50 · Lactate 6.2',
    clinicalSummaryFa:
      'بیمار ۵۴ ساله دیابتی ۱۸ ساعت پس از خراش جزئی ساق پا با تب ۳۹٫۶ درجه، اریتم سریع‌گسترش، تاول‌های بنفش خونریزی‌دهنده، درد شدید نامتناسب با ظاهر پوست، کرپیتاسیون خفیف، MAP برابر ۵۰ mmHg و لاکتات ۶٫۲ mmol/L مراجعه کرده است. اسمیر نشان‌دهنده کوکسی‌های گرم مثبت زنجیره‌ای است.',
    clinicalSummaryEn:
      '54-year-old diabetic male presents 18 hours after a minor calf abrasion with fever 39.6°C, rapidly spreading dusky erythema, hemorrhagic bullae, severe pain out of proportion to skin exam, MAP 50 mmHg, and lactate 6.2 mmol/L. Gram stain reveals chains of Gram-positive cocci.',
    telemetryValues: [
      {
        id: 'map',
        labelFa: 'فشار متوسط (MAP)',
        labelEn: 'Arterial MAP',
        value: '50',
        unit: 'mmHg',
        reference: '65–82',
        status: 'critical',
      },
      {
        id: 'lactate',
        labelFa: 'لاکتات شریانی',
        labelEn: 'Arterial Lactate',
        value: '6.2',
        unit: 'mmol/L',
        reference: '< 2.0',
        status: 'critical',
      },
      {
        id: 'wbc',
        labelFa: 'گلبول سفید (WBC)',
        labelEn: 'Leukocytes (WBC)',
        value: '26.4',
        unit: 'K/µL',
        reference: '4.5–11.0',
        status: 'critical',
      },
      {
        id: 'na',
        labelFa: 'سدیم سرم (LRINEC)',
        labelEn: 'Serum Na⁺ (LRINEC)',
        value: '130',
        unit: 'mEq/L',
        reference: '135–145',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'در فاشئیت نکروزان ناشی از استرپتوکوک گروه A با شوک سمی، چرا افزودن کلیندامایسین (یا لینزولید) به پنی‌سیلین/بتالاکتام نقشی حیاتی در نجات بیمار دارد؟',
    interpretationPromptEn:
      'In Group A Streptococcal necrotizing fasciitis with toxic shock, why is adding clindamycin (or linezolid) to beta-lactam therapy essential for survival?',
    interpretationOptions: [
      {
        id: 'ribosomal_50s_exotoxin_suppression_eagle_effect',
        isCorrect: true,
        labelFa:
          'کلیندامایسین با مهار زیرواحد 50S ریبوزوم، سنتز اگزوتوکسین‌های سوپرآنتیژن (SpeA/B) را متوقف می‌کند و بر «اثر ایگل» (کاهش کارایی بتالاکتام در بار باکتریایی انبوه) غلبه می‌نماید',
        labelEn:
          'Clindamycin inhibits the 50S ribosome to halt superantigen exotoxin synthesis (SpeA/B) and overcomes the Eagle effect (reduced beta-lactam efficacy in high-inoculum stationary phase)',
        rationaleFa:
          'دقیق است! در تراکم بالای باکتری داخل فاشیا، باکتری‌ها وارد فاز سکون می‌شوند و بتالاکتام‌ها به‌تنهایی اگزوتوکسین‌های عامل شوک وازوپلژیک را مهار نمی‌کنند.',
        rationaleEn:
          'Exact! In high-inoculum fascial infection, stationary-phase bacteria resist beta-lactams alone, while clindamycin shuts down ribosomal exotoxin production driving vasoplegic shock.',
      },
      {
        id: 'clindamycin_replaces_surgical_debridement',
        isCorrect: false,
        labelFa:
          'کلیندامایسین به‌قدری در بافت نکروزه نفوذ می‌کند که دیگر نیازی به دبریدمان جراحی اورژانسی نیست',
        labelEn:
          'Clindamycin penetrates necrotic fascia so deeply that emergent surgical debridement can be safely avoided',
        rationaleFa:
          'خطای مرگبار! رگ‌های بافت نکروزه ترومبوزه هستند و هیچ آنتی‌بیوتیکی بدون دبریدمان جراحی فوری به کانون مرده نمی‌رسد؛ مرگ‌ومیر بدون جراحی به بالای ۹۰٪ می‌رسد.',
        rationaleEn:
          'Fatal error! Thrombosed vessels wall off necrotic fascia from all IV antibiotics—emergent surgical debridement is non-negotiable.',
      },
      {
        id: 'wait_for_mri_before_antibiotics_and_or',
        isCorrect: false,
        labelFa:
          'پیش از شروع آنتی‌بیوتیک و تماس با جراح، باید ۴ تا ۶ ساعت منتظر انجام MRI کامل اندام ماند',
        labelEn:
          'Delay antibiotics and surgical consultation 4–6 hours to obtain a definitive contrast MRI first',
        rationaleFa:
          'فاشئیت نکروزان یک تشخیص بالینی و جراحی اورژانسی است؛ تأخیر برای MRI باعث گسترش برق‌آسای نکروز و مرگ ناشی از شوک سپتیک می‌شود.',
        rationaleEn:
          'Necrotizing fasciitis is a clinical/surgical emergency—delaying operative exploration for MRI dramatically increases mortality.',
      },
    ],
    strategyPromptFa:
      'کدام بسته درمانی فوری استاندارد طلایی مدیریت فاشئیت نکروزان همراه با شوک سمی است؟',
    strategyPromptEn:
      'Select the gold-standard immediate management bundle for necrotizing soft-tissue infection with toxic shock:',
    strategyOptions: [
      {
        id: 'stat_or_debridement_vanc_piptazo_clinda_vasopressor',
        isCorrect: true,
        labelFa:
          'اعزام فوری به اتاق عمل برای دبریدمان جراحی + پوشش وسیع‌الطیف تجربی (وانکومایسین + پیپراسیلین-تازوباکتام یا مروپنم) + کلیندامایسین وریدی برای مهار اگزوتوکسین + احیای مایع و نوراپی‌نفرین',
        labelEn:
          'Emergent OR surgical debridement + broad-spectrum IV empiric therapy (vancomycin + piperacillin-tazobactam or meropenem) + IV clindamycin for exotoxin suppression + crystalloid & norepinephrine',
        rationaleFa:
          'انتخاب طلایی! کنترل منبع جراحی، پوشش پلی‌میکروبیال و MRSA، مهار سنتز توکسین با کلیندامایسین و حفظ پرفیوژن اندام‌ها هر چهار ستون نجات بیمار را پوشش می‌دهند.',
        rationaleEn:
          'Gold standard! Urgent source control, polymicrobial/MRSA coverage, ribosomal toxin suppression with clindamycin, and MAP-guided hemodynamic rescue.',
      },
      {
        id: 'oral_cephalexin_and_outpatient_observation',
        isCorrect: false,
        labelFa:
          'تجویز سفالکسین خوراکی، بالا نگه‌داشتن اندام و بررسی مجدد ۴۸ ساعت بعد',
        labelEn:
          'Prescribe oral cephalexin, leg elevation, and 48-hour outpatient wound check',
        rationaleFa:
          'این بیمار در شوک سپتیک عمیق (MAP 50، لاکتات 6.2) و فاشئیت نکروزان است؛ درمان سرپایی ظرف چند ساعت به مرگ منجر می‌شود.',
        rationaleEn:
          'With MAP 50 and lactate 6.2 in necrotizing fasciitis, outpatient oral antibiotics are rapidly lethal.',
      },
      {
        id: 'high_dose_steroid_monotherapy_without_surgery',
        isCorrect: false,
        labelFa:
          'تزریق پالس متیل‌پردنیزولون به‌تنهایی جهت کاهش التهاب و درد پوستی بدون جراحی',
        labelEn:
          'Administer high-dose IV methylprednisolone alone to calm inflammation without surgery',
        rationaleFa:
          'کورتیکواستروئید بدون کنترل منبع و آنتی‌بیوتیک، ایمنی سلولی را سرکوب کرده و گسترش نکروز باکتریایی را فاجعه‌بارتر می‌کند.',
        rationaleEn:
          'Steroids alone suppress host defenses and accelerate catastrophic fascial necrosis.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان نوراپی‌نفرین وریدی (حفظ MAP بدون ایسکمی) و کلیندامایسین (مهار اگزوتوکسین و پاکسازی لاکتات)',
      modeLabelEn:
        'Dual Titration: IV Norepinephrine (MAP Without Ischemia) & IV Clindamycin (Exotoxin/Lactate Clearance)',
      primaryMetricLabelFa: 'فشار متوسط ۱۲h (MAP)',
      primaryMetricLabelEn: '12h Arterial MAP',
      primaryMetricShort: 'MAP',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 40,
      primaryAxisMax: 100,
      primaryAxisMid: 70,
      baselinePrimaryMetric: 50,
      secondaryMetricLabelFa: 'لاکتات شریانی ۱۲h',
      secondaryMetricLabelEn: '12h Arterial Lactate',
      secondaryMetricShort: 'Lac',
      secondaryMetricUnit: 'mmol/L',
      secondaryMetricDecimals: 1,
      secondaryAxisMin: 0.5,
      secondaryAxisMax: 8.0,
      secondaryAxisMid: 4.2,
      baselineSecondaryMetric: 6.2,
      clinicalIndexLabelFa: 'پاسخ شوک و توکسین',
      clinicalIndexLabelEn: 'Shock & Exotoxin Status',
      primaryControl: {
        labelFa: 'انفوزیون نوراپی‌نفرین',
        labelEn: 'IV Norepinephrine Infusion',
        unit: 'µg/kg/min',
        min: 0,
        max: 0.6,
        step: 0.05,
        initial: 0,
        targetMin: 0.15,
        targetMax: 0.25,
        optimal: 0.2,
        decimals: 2,
      },
      secondaryControl: {
        labelFa: 'دوز کلیندامایسین وریدی (هر ۸ ساعت)',
        labelEn: 'IV Clindamycin (q8h)',
        unit: 'mg',
        min: 0,
        max: 1200,
        step: 150,
        initial: 0,
        targetMin: 600,
        targetMax: 900,
        optimal: 900,
        decimals: 0,
      },
      targetPrimaryMin: 65,
      targetPrimaryMax: 82,
      targetSecondaryMin: 0.8,
      targetSecondaryMax: 2.2,
      targetGoalFa:
        'تثبیت MAP در بازه ۶۵–۸۲ mmHg با نوراپی‌نفرین ایمن (≤ 0.35 µg/kg/min) + کلیندامایسین 600–900 mg q8h برای خاموش کردن اگزوتوکسین و کاهش لاکتات به زیر 2.2 mmol/L',
      targetGoalEn:
        'Stabilize MAP at 65–82 mmHg on safe norepinephrine (≤ 0.35 µg/kg/min) plus IV clindamycin 600–900 mg q8h to suppress exotoxin and clear lactate below 2.2 mmol/L',
      lowPrimaryNoteFa:
        'شوک وازوپلژیک و هیپوپرفیوژن فعال (MAP < 65)! دوز نوراپی‌نفرین و مهار اگزوتوکسین با کلیندامایسین را بالا ببرید تا خون‌رسانی اندام‌ها بازیابی شود.',
      lowPrimaryNoteEn:
        'Persistent vasoplegic shock (MAP < 65 mmHg)! Titrate norepinephrine upward and ensure clindamycin exotoxin suppression to restore organ perfusion.',
      targetNoteFa:
        'مهار طلایی شوک سمی! اگزوتوکسین با کلیندامایسین خاموش شده، MAP در محدوده بهینه پایدار است و لاکتات شریانی به‌خوبی پاکسازی شده است.',
      targetNoteEn:
        'Optimal toxic-shock stabilization! Exotoxin synthesis is suppressed with clindamycin, MAP is smoothly supported, and arterial lactate has cleared.',
      highPrimaryNoteFa:
        'فشار خون بیش‌ازحد و انقباض عروقی شدید (MAP > 82)! دوز نوراپی‌نفرین را کاهش دهید تا از ایسکمی انگشتان و مزانتریک جلوگیری شود.',
      highPrimaryNoteEn:
        'Excessive vasoconstriction (MAP > 82 mmHg)! Dial back norepinephrine to protect digital and mesenteric microcirculation.',
      lowSecondaryNoteFa:
        'لاکتات بسیار پایین است؛ دوزها را در بازه بالینی متعادل نگه دارید.',
      lowSecondaryNoteEn:
        'Lactate is very low; keep pressor and antimicrobial dosing within target.',
      highSecondaryNoteFa:
        'تداوم اسیدوز لاکتیک و طوفان توکسین (Lactate > 2.2)! بدون کلیندامایسین کافی (600–900 mg q8h) یا در صورت وازوپرسور افراطی، بافت‌ها همچنان در هیپوپرفیوژن می‌مانند.',
      highSecondaryNoteEn:
        'Persistent lactic acidosis (Lactate > 2.2 mmol/L)! Inadequate clindamycin (< 600 mg q8h) leaves superantigen vasoplegia active, or excess pressor is causing microcirculatory ischemia.',
      extraHazardNoteFa:
        'هشدار سمیت/عدم تعادل! کلیندامایسین زیر ۶۰۰ mg اگزوتوکسین را مهار نمی‌کند، بالای ۱۰۵۰ mg ریسک سمیت کبدی/کولیت دارد، و نوراپی‌نفرین > 0.35 µg/kg/min ایسکمی عروقی می‌دهد.',
      extraHazardNoteEn:
        'Safety guardrail triggered! Clindamycin < 600 mg fails to block exotoxin, > 1050 mg raises hepatic/C. diff toxicity, and norepinephrine > 0.35 µg/kg/min risks ischemic necrosis.',
    },
    reassessmentPromptFa:
      'پس از دبریدمان اولیه و تثبیت همودینامیک، مهم‌ترین اقدام جراحی-بالینی در ۲۴ ساعت بعد برای جلوگیری از عود فاشئیت نکروزان چیست؟',
    reassessmentPromptEn:
      'Following initial operative debridement and hemodynamic stabilization, what is the critical 24-hour surgical-ICU step to prevent fatal relapse?',
    reassessmentOptions: [
      {
        id: 'mandatory_24h_second_look_debridement_and_deescalation',
        isCorrect: true,
        labelFa:
          'بازنگری برنامه‌ریزی‌شده در اتاق عمل ظرف ۲۴ ساعت (Second-Look Debridement) برای پاکسازی لبه‌های نکروزه باقی‌مانده + تنظیم آنتی‌بیوتیک بر اساس کشت بافتی',
        labelEn:
          'Mandatory planned OR second-look re-exploration within 24 hours to clear evolving necrotic margins, plus culture-guided antimicrobial de-escalation',
        rationaleFa:
          'دقیق است! نکروز فاشیا اغلب در ۲۴ ساعت اول گسترش می‌یابد و بازنگری برنامه‌ریزی‌شده (Second-Look) همراه با استوارشیپ کشت‌محور استاندارد جهانی است.',
        rationaleEn:
          'Correct! Fascial necrosis frequently evolves over the first 24 hours, making planned OR second-look inspection and culture-directed de-escalation mandatory.',
      },
      {
        id: 'primary_tight_skin_closure_and_stop_antibiotics',
        isCorrect: false,
        labelFa:
          'بخیه بستن کامل و محکم زخم در پایان عمل اول و قطع آنتی‌بیوتیک پس از ۲۴ ساعت',
        labelEn:
          'Perform tight primary skin closure at the first operation and stop all IV antibiotics at 24h',
        rationaleFa:
          'بستن زودهنگام زخم نکروزان محیط بی‌هوازی ایجاد کرده و باکتری‌های باقی‌مانده را به شوک سپتیک برق‌آسا بازمی‌گرداند.',
        rationaleEn:
          'Primary closure traps anaerobic bacteria and necrotic debris, precipitating fulminant recurrent septic shock.',
      },
      {
        id: 'continue_empiric_clindamycin_forever_without_cultures',
        isCorrect: false,
        labelFa:
          'ادامه بی‌تغییر هر سه آنتی‌بیوتیک وسیع‌الطیف به مدت ۶ هفته بدون بررسی نتیجه کشت خون و بافت',
        labelEn:
          'Continue all three broad-spectrum agents unchanged for 6 weeks regardless of tissue culture results',
        rationaleFa:
          'تداوم بی‌دلیل رژیم سه‌گانه وسیع‌الطیف بدون استوارشیپ، خطر کولیت کلستریدیوئیدس دیفیسیل، AKI و مقاومت دارویی را به‌شدت بالا می‌برد.',
        rationaleEn:
          'Failing to de-escalate once cultures return drives C. difficile colitis, nephrotoxicity, and multidrug resistance.',
      },
    ],
    pearlFa:
      'قانون طلایی فاشئیت نکروزان: «جراحی فوری پیش از تصویربرداری» + «بتالاکتام وسیع‌الطیف + کلیندامایسین 600–900 mg q8h برای خاموش کردن کارخانه اگزوتوکسین» و بازنگری ۲۴ ساعته در اتاق عمل.',
    pearlEn:
      'Necrotizing fasciitis golden rule: emergent OR debridement before MRI + broad-spectrum beta-lactam/MRSA coverage + IV clindamycin 600–900 mg q8h to shut down exotoxin synthesis, with planned 24h second-look.',
  },

  mrsa_endocarditis_sepsis: {
    id: 'mrsa_endocarditis_sepsis',
    code: 'INF-02',
    index: 1,
    category: 'antimicrobial_pk',
    primarySystem: 'circulatory',
    targetAnatomyId: 'heart_valves',
    targetScale: 'meso',
    titleFa: 'اندوکاردیت عفونی MRSA و شوک سپتیک (کنترل AUC/MIC وانکومایسین)',
    titleEn: 'MRSA Infective Endocarditis & Septic Shock (Vancomycin AUC/MIC Guard)',
    subtitleFa: 'دوزگذاری دقیق AUC₂₄/MIC وانکومایسین (420–580) + احیای متعادل کریستالوئید بدون AKI',
    subtitleEn: 'AUC₂₄/MIC-Guided Vancomycin (420–580) + Balanced Crystalloid Resuscitation Without AKI',
    patientProfileFa:
      'بیمار ۴۷ ساله · تب ۳۹٫۴ · سوفل نارسایی میترال جدید · کشت خون MRSA مثبت · ScvO₂ 54%',
    patientProfileEn:
      '47-year-old · Fever 39.4°C · New Mitral Regurgitation Murmur · MRSA Bacteremia · ScvO₂ 54%',
    clinicalSummaryFa:
      'بیمار ۴۷ ساله با تب بالا، لرز، سوفل هولوسیستولیک جدید، لکه‌های جین‌وی، افت فشار خون و اشباع اکسیژن ورید مرکزی (ScvO₂) برابر ۵۴٪ در ICU بستری شده است. هر دو بطری کشت خون استافیلوکوک اورئوس مقاوم به متی‌سیلین (MRSA با MIC 1.0 mg/L) نشان می‌دهد و اکوکاردیوگرافی وژتاسیون ۱۱ میلی‌متری دریچه میترال را تأیید می‌کند.',
    clinicalSummaryEn:
      '47-year-old admitted to ICU with high fever, rigors, new holosystolic murmur, Janeway lesions, hypotension, and ScvO₂ 54%. Both blood culture sets grow MRSA (MIC 1.0 mg/L), and echocardiography confirms an 11 mm mobile mitral valve vegetation.',
    telemetryValues: [
      {
        id: 'auc',
        labelFa: 'AUC₂₄/MIC پایه',
        labelEn: 'Baseline AUC₂₄/MIC',
        value: '160',
        unit: 'mg·h/L',
        reference: '420–580',
        status: 'critical',
      },
      {
        id: 'scvo2',
        labelFa: 'اشباع ورید مرکزی (ScvO₂)',
        labelEn: 'Central Venous O₂ (ScvO₂)',
        value: '54',
        unit: '%',
        reference: '70–82',
        status: 'critical',
      },
      {
        id: 'mic',
        labelFa: 'MIC وانکومایسین',
        labelEn: 'MRSA Vancomycin MIC',
        value: '1.0',
        unit: 'mg/L',
        reference: '≤ 1.0',
        status: 'caution',
      },
      {
        id: 'cr',
        labelFa: 'کراتینین پایه',
        labelEn: 'Baseline Creatinine',
        value: '1.3',
        unit: 'mg/dL',
        reference: '0.7–1.2',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'طبق گایدلاین‌های مدرن استوارشیپ آنتی‌بیوتیک در باکتریمی و اندوکاردیت MRSA، چرا پایش «AUC₂₄/MIC در بازه ۴۰۰–۶۰۰» جایگزین هدف سنتی تراف ۱۵–۲۰ شده است؟',
    interpretationPromptEn:
      'Under modern MRSA endocarditis stewardship guidelines, why has AUC₂₄/MIC (400–600 mg·h/L) replaced legacy 15–20 mg/L trough-only vancomycin targeting?',
    interpretationOptions: [
      {
        id: 'auc_400_600_maximizes_kill_cuts_aki',
        isCorrect: true,
        labelFa:
          'AUC₂₄/MIC شاخص دقیق‌تر اثر باکتریسیدال وانکومایسین است و نگه‌داشتن آن زیر ۶۰۰ ضمن ریشه‌کنی وژتاسیون MRSA، خطر آسیب حاد کلیوی (نکروز توبولی ناشی از وانکومایسین) را به‌شدت کاهش می‌دهد',
        labelEn:
          'AUC₂₄/MIC is the true PK/PD driver of MRSA bactericidal clearance; keeping AUC < 600 achieves vegetation sterilization while markedly lowering vancomycin-associated acute kidney injury',
        rationaleFa:
          'دقیق است! بسیاری از بیماران با تراف ۱۵–۲۰ در واقع AUC بالای ۶۰۰–۷۰۰ دارند که بدون افزایش اثر درمانی، مستقیماً باعث سمیت کلیوی شدید می‌شود.',
        rationaleEn:
          'Exact! Targeting troughs of 15–20 frequently produces supratherapeutic AUCs (> 600–700) that drive severe nephrotoxicity without extra bacterial killing.',
      },
      {
        id: 'vanc_trough_28_always_better_for_valves',
        isCorrect: false,
        labelFa:
          'هرچه AUC وانکومایسین بالاتر برود (بالای ۷۵۰)، دریچه قلب سریع‌تر استریل می‌شود و هیچ خطری برای کلیه ندارد',
        labelEn:
          'Higher vancomycin AUC (> 750) always sterilizes heart valves faster with negligible renal toxicity',
        rationaleFa:
          'AUC بالای ۶۰۰ خطر نکروز حاد توبولی (ATN) را تصاعدی بالا می‌برد و نارسایی کلیوی خود باعث تجمع سمی دارو و مرگ‌ومیر در سپسیس می‌شود.',
        rationaleEn:
          'AUC > 600 exponentially increases acute tubular necrosis risk, worsening sepsis mortality.',
      },
      {
        id: 'switch_to_cefazolin_monotherapy_for_mrsa',
        isCorrect: false,
        labelFa:
          'در MRSA بهترین انتخاب جایگزین، تک‌درمانی با سفازولین وریدی است چون سمیت کلیوی ندارد',
        labelEn:
          'Switch immediately to IV cefazolin monotherapy for MRSA because it spares the kidneys',
        rationaleFa:
          'سویه MRSA دارای ژن mecA و پروتئین PBP2a است و نسبت به سفازولین و بتالاکتام‌های استاندارد کاملاً مقاوم است (به‌جز سفتارولین)!',
        rationaleEn:
          'MRSA carries mecA/PBP2a conferring complete resistance to cefazolin and standard beta-lactams.',
      },
    ],
    strategyPromptFa:
      'کدام پروتکل فوری بیشترین ایمنی کلیوی و قدرت ریشه‌کنی را در اندوکاردیت MRSA با شوک سپتیک فراهم می‌کند؟',
    strategyPromptEn:
      'Select the optimal acute Infectious Disease & Sepsis protocol for MRSA mitral endocarditis with septic shock:',
    strategyOptions: [
      {
        id: 'vanc_load_auc_balanced_crystalloid_avoid_piptazo',
        isCorrect: true,
        labelFa:
          'دوز بارگیری وانکومایسین با تیتر AUC/MIC (420–580) + احیای متعادل با کریستالوئید بافرشده (مانند رینگر لاکتات) + پرهیز از ترکیب هم‌زمان وانکومایسین با پیپراسیلین-تازوباکتام و آمینوگلیکوزید غیرضروری + کشت خون کنترلی هر ۴۸ ساعت',
        labelEn:
          'AUC/MIC-guided vancomycin loading & maintenance (420–580) + balanced crystalloid resuscitation + avoid nephrotoxic vancomycin+piperacillin-tazobactam or routine gentamicin + repeat blood cultures q48h',
        rationaleFa:
          'انتخاب طلایی! ترکیب وانکومایسین + پیپراسیلین-تازوباکتام و جنتامایسین ریسک AKI را چندبرابر می‌کند؛ احیای متعادل و کشت‌های سریالی برای اثبات پاکسازی باکتریمی ضروری‌اند.',
        rationaleEn:
          'Gold standard! Avoiding synergistic nephrotoxins (pip-tazo/gentamicin), restoring perfusion with balanced crystalloids, and documenting blood culture clearance every 48h protects both heart and kidneys.',
      },
      {
        id: 'vanc_plus_high_dose_gentamicin_and_diuretics',
        isCorrect: false,
        labelFa:
          'تجویز هم‌زمان وانکومایسین دوز حداکثری + جنتامایسین وریدی + فوروزماید بدون احیای مایع',
        labelEn:
          'Combine maximum-dose vancomycin + IV gentamicin + furosemide while withholding fluids',
        rationaleFa:
          'این ترکیب در بیمار هیپوپرفیوژ (ScvO₂ 54%) تقریباً به‌طور قطعی باعث نارسایی حاد کلیوی شدید و بدتر شدن شوک سپتیک می‌شود.',
        rationaleEn:
          'Stacking gentamicin and loop diuretics onto hypoperfused MRSA sepsis precipitates fulminant AKI and refractory shock.',
      },
      {
        id: 'oral_doxycycline_without_echo_followup',
        isCorrect: false,
        labelFa:
          'شروع داکسی‌سایکلین خوراکی به دلیل نفوذ بافتی بالا و عدم نیاز به درمان وریدی',
        labelEn:
          'Treat with oral doxycycline alone due to high tissue penetration without IV therapy',
        rationaleFa:
          'اندوکاردیت عفونی MRSA نیازمند آنتی‌بیوتیک باکتریسیدال وریدی (وانکومایسین یا داپتومایسین) برای ریشه‌کنی بیوفیلم دریچه‌ای است.',
        rationaleEn:
          'MRSA endocarditis requires bactericidal IV therapy (vancomycin or daptomycin) to clear valvular biofilm.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان دوز وانکومایسین (پنجره AUC₂₄/MIC 420–580) و احیای متعادل کریستالوئید (پرفیوژن ScvO₂ بدون ادم ریه)',
      modeLabelEn:
        'Dual Titration: Vancomycin AUC₂₄/MIC Drive (420–580) & Balanced Crystalloid Resuscitation (ScvO₂ vs Edema)',
      primaryMetricLabelFa: 'شاخص ۱۲h AUC₂₄/MIC',
      primaryMetricLabelEn: '12h Vancomycin AUC₂₄/MIC',
      primaryMetricShort: 'AUC/MIC',
      primaryMetricUnit: 'mg·h/L',
      primaryMetricDecimals: 0,
      primaryAxisMin: 100,
      primaryAxisMax: 800,
      primaryAxisMid: 450,
      baselinePrimaryMetric: 160,
      secondaryMetricLabelFa: 'اکسیژن‌رسانی بافتی (ScvO₂)',
      secondaryMetricLabelEn: '12h Central Venous O₂ (ScvO₂)',
      secondaryMetricShort: 'ScvO₂',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 45,
      secondaryAxisMax: 90,
      secondaryAxisMid: 68,
      baselineSecondaryMetric: 54,
      clinicalIndexLabelFa: 'ایمنی کلیه و پاکسازی MRSA',
      clinicalIndexLabelEn: 'MRSA Kill & Renal Safety',
      primaryControl: {
        labelFa: 'دوز روزانه وانکومایسین وریدی',
        labelEn: 'IV Vancomycin Daily Dose',
        unit: 'mg/kg/d',
        min: 10,
        max: 60,
        step: 5,
        initial: 10,
        targetMin: 30,
        targetMax: 40,
        optimal: 35,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'احیای کریستالوئید متعادل',
        labelEn: 'Balanced Crystalloid Volume',
        unit: 'mL/kg',
        min: 0,
        max: 50,
        step: 5,
        initial: 0,
        targetMin: 25,
        targetMax: 35,
        optimal: 30,
        decimals: 0,
      },
      targetPrimaryMin: 420,
      targetPrimaryMax: 580,
      targetSecondaryMin: 70,
      targetSecondaryMax: 82,
      targetGoalFa:
        'رساندن AUC₂₄/MIC وانکومایسین به پنجره 420–580 mg·h/L (بدون عبور از سقف سمیت کلیوی 600) + احیای کریستالوئید متعادل (25–35 mL/kg) برای تثبیت ScvO₂ در ۷۰–۸۲٪',
      targetGoalEn:
        'Target vancomycin AUC₂₄/MIC within 420–580 mg·h/L (never > 600 nephrotoxicity threshold) paired with 25–35 mL/kg balanced crystalloid to lift ScvO₂ into 70–82%',
      lowPrimaryNoteFa:
        'دوز زیرحد درمانی (AUC/MIC < 420)! باکتریمی MRSA و وژتاسیون میترال پاکسازی نمی‌شود و خطر انتخاب سویه‌های VISA وجود دارد؛ دوز وانکومایسین را افزایش دهید.',
      lowPrimaryNoteEn:
        'Subtherapeutic MRSA exposure (AUC/MIC < 420)! Persistent bacteremia and VISA selection risk—increase vancomycin daily drive.',
      targetNoteFa:
        'دوزگذاری طلایی استوارشیپ! AUC₂₄/MIC دقیقاً در پنجره باکتریسیدال ایمن است، پرفیوژن بافتی (ScvO₂) احیا شده و توبول‌های کلیه محافظت شده‌اند.',
      targetNoteEn:
        'Precision antimicrobial stewardship! Vancomycin AUC₂₄/MIC is right inside the bactericidal safe window with restored ScvO₂ and protected renal tubules.',
      highPrimaryNoteFa:
        'هشدار سمیت کلیوی وانکومایسین (AUC/MIC > 580)! احتمال بالای نکروز حاد توبولی (ATN) — دوز وانکومایسین را کاهش دهید و از احیای مایع کافی مطمئن شوید.',
      highPrimaryNoteEn:
        'Vancomycin nephrotoxicity alert (AUC/MIC > 580)! High risk of acute tubular necrosis—reduce vancomycin dose and ensure adequate renal perfusion.',
      lowSecondaryNoteFa:
        'هیپوپرفیوژن بافتی یا ادم ریوی (ScvO₂ < 70%)! کمبود مایع (< 20 mL/kg) دفع کلیوی دارو را مختل می‌کند و مایع افراطی (> 40 mL/kg) در نارسایی میترال باعث ادم حاد ریه می‌شود.',
      lowSecondaryNoteEn:
        'Tissue hypoperfusion or hydrostatic edema (ScvO₂ < 70%)! Under-resuscitation (< 20 mL/kg) impairs renal clearance, while fluid overload (> 40 mL/kg) worsens mitral-regurgitation pulmonary edema.',
      highSecondaryNoteFa:
        'اشباع ورید مرکزی بسیار بالاست (شانت سپتیک)؛ دوز مایع و آنتی‌بیوتیک را متعادل کنید.',
      highSecondaryNoteEn:
        'Very high ScvO₂ suggests microvascular shunting; keep fluids and vancomycin balanced.',
      extraHazardNoteFa:
        'هشدار دوگانه کلیه/ریه! AUC بالای ۶۰۰ سمیت کلیوی شدید می‌دهد، مایع کمتر از ۲۰ mL/kg هیپوپرفیوژن کلیوی باقی می‌گذارد و مایع بالای ۴۰ mL/kg در نارسایی میترال ادم حاد ریه ایجاد می‌کند.',
      extraHazardNoteEn:
        'Dual renal-pulmonary guardrail! AUC > 600 triggers ATN, < 20 mL/kg leaves prerenal hypoperfusion, and > 40 mL/kg precipitates mitral-regurgitation pulmonary edema.',
    },
    reassessmentPromptFa:
      'اگر ۷۲ ساعت پس از شروع وانکومایسین با AUC مناسب، کشت‌های خون کنترلی همچنان MRSA مثبت باقی بمانند یا MIC به ۲ mg/L برسد، بهترین اقدام تخصصی چیست؟',
    reassessmentPromptEn:
      'If repeat 72-hour blood cultures remain positive for MRSA despite adequate vancomycin AUC—or the MIC rises to 2.0 mg/L—what is the appropriate ID escalation?',
    reassessmentOptions: [
      {
        id: 'switch_to_daptomycin_and_check_surgical_source_tee',
        isCorrect: true,
        labelFa:
          'تغییر درمان به داپتومایسین دوز بالا (8–10 mg/kg/d، با پایش CPK) یا ترکیب نجات + اکوکاردیوگرافی مری (TEE) جهت بررسی آبسه حلقوی/نیاز به جراحی دریچه',
        labelEn:
          'Switch to high-dose IV daptomycin (8–10 mg/kg/d with CPK monitoring) or salvage combination, and perform TEE to evaluate perivalvular abscess or surgical valve indications',
        rationaleFa:
          'دقیق است! باکتریمی پایدار در اندوکاردیت نیازمند جستجوی کانون جراحی (آبسه پاراوالوولار/آمبولی سپتیک) و تغییر به عامل باکتریسیدال جایگزین مانند داپتومایسین است.',
        rationaleEn:
          'Correct! Persistent bacteremia demands both TEE/source-control evaluation for perivalvular abscess and escalation to high-dose daptomycin.',
      },
      {
        id: 'push_vancomycin_auc_to_850',
        isCorrect: false,
        labelFa:
          'افزایش دوز وانکومایسین تا رسیدن به AUC بالای ۸۵۰ برای غلبه بر MIC 2.0',
        labelEn:
          'Push vancomycin dosing to AUC > 850 to overpower the MIC of 2.0 mg/L',
        rationaleFa:
          'در MIC ≥ 2، دستیابی به AUC/MIC ≥ 400 نیازمند AUC ≥ 800 است که سمیت کلیوی فاجعه‌بار ایجاد می‌کند؛ باید آنتی‌بیوتیک را تغییر داد.',
        rationaleEn:
          'At MIC 2.0, chasing AUC/MIC ≥ 400 forces AUC ≥ 800—causing severe nephrotoxicity instead of switching to daptomycin.',
      },
      {
        id: 'use_daptomycin_for_mrsa_pneumonia_too',
        isCorrect: false,
        labelFa:
          'استفاده از داپتومایسین برای درمان هم‌زمان پنومونی شدید MRSA بدون توجه به سورفکتانت ریه',
        labelEn:
          'Rely on daptomycin specifically for concomitant MRSA pneumonia because it concentrates in surfactant',
        rationaleFa:
          'سورفکتانت ریوی داپتومایسین را غیرفعال می‌کند! داپتومایسین برای باکتریمی و اندوکاردیت عالی است اما در پنومونی MRSA ممنوع می‌باشد (در پنومونی از وانکومایسین یا لینزولید استفاده می‌شود).',
        rationaleEn:
          'Pulmonary surfactant inactivates daptomycin! It is ideal for bacteremia/endocarditis, never primary MRSA pneumonia.',
      },
    ],
    pearlFa:
      'قانون طلایی اندوکاردیت MRSA: وانکومایسین را بر پایه «AUC₂₄/MIC در پنجره ۴۰۰–۶۰۰» تیتر کنید، از سموم کلیوی هم‌زمان (پیپراسیلین-تازوباکتام/جنتامایسین) بپرهیزید و در باکتریمی پایدار به داپتومایسین و TEE فکر کنید.',
    pearlEn:
      'MRSA endocarditis golden rule: dose vancomycin by AUC₂₄/MIC (400–600) to avoid ATN, avoid concurrent pip-tazo/gentamicin, and pivot to high-dose daptomycin + TEE if bacteremia persists.',
  },

  mdr_pseudomonas_vap: {
    id: 'mdr_pseudomonas_vap',
    code: 'INF-03',
    index: 2,
    category: 'antimicrobial_pk',
    primarySystem: 'respiratory',
    targetAnatomyId: 'alveoli',
    targetScale: 'micro',
    titleFa: 'پنومونی ونتیلاتوری سودوموناس مقاوم (MDR VAP · بهینه‌سازی fT>MIC)',
    titleEn: 'MDR Pseudomonas Ventilator-Associated Pneumonia (Extended-Infusion fT>MIC)',
    subtitleFa: 'انفوزیون طولانی بتالاکتام (3–4h) برای بهینه‌سازی fT>MIC + پایش سمیت عصبی',
    subtitleEn: 'Extended-Infusion Beta-Lactam (3–4h) to Maximize fT>MIC + Neurotoxicity Ceiling',
    patientProfileFa:
      'بیمار ۶۳ ساله ICU · روز هشتم ونتیلاتور · کشت BAL سودوموناس (MIC 4) · PaO₂/FiO₂ 148',
    patientProfileEn:
      '63-year-old ICU Patient · Ventilator Day 8 · BAL MDR Pseudomonas (MIC 4) · PaO₂/FiO₂ 148',
    clinicalSummaryFa:
      'بیمار ۶۳ ساله پس از ۸ روز تهویه مکانیکی در ICU دچار تب ۳۹٫۱ درجه، ترشحات چرکی فراوان، انفیلتراسیون جدید لوب تحتانی راست و افت شدید نسبت PaO₂/FiO₂ به ۱۴۸ شده است. کشت شستشوی برونکوآلوئولار (BAL) سودوموناس آئروژینوزای مقاوم با MIC مرزی ۴ mg/L نسبت به مروپنم نشان می‌دهد.',
    clinicalSummaryEn:
      '63-year-old on mechanical ventilation for 8 days develops fever 39.1°C, purulent endotracheal secretions, new right lower lobe consolidation, and PaO₂/FiO₂ drop to 148 mmHg. Quantitative BAL grows MDR Pseudomonas aeruginosa with borderline meropenem MIC of 4 mg/L.',
    telemetryValues: [
      {
        id: 'ftmic',
        labelFa: 'شاخص fT > MIC پایه',
        labelEn: 'Baseline fT > MIC',
        value: '32',
        unit: '%',
        reference: '75–98',
        status: 'critical',
      },
      {
        id: 'pfratio',
        labelFa: 'نسبت PaO₂/FiO₂',
        labelEn: 'PaO₂ / FiO₂ Ratio',
        value: '148',
        unit: 'mmHg',
        reference: '245–340',
        status: 'critical',
      },
      {
        id: 'mic',
        labelFa: 'MIC سودوموناس',
        labelEn: 'Pseudomonas MIC',
        value: '4.0',
        unit: 'mg/L',
        reference: '≤ 2.0',
        status: 'caution',
      },
      {
        id: 'crcl',
        labelFa: 'کلیرانس کلیوی (ARC)',
        labelEn: 'Renal CrCl (ARC)',
        value: '138',
        unit: 'mL/min',
        reference: '80–120',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'در بیمار ICU با سودوموناس مقاوم (MIC 4) و افزایش کلیرانس کلیوی (ARC)، چرا تبدیل تزریق ۳۰ دقیقه‌ای مروپنم/سفپیم به «انفوزیون طولانی ۳ تا ۴ ساعته» حیاتی است؟',
    interpretationPromptEn:
      'In an ICU patient with MDR Pseudomonas (MIC 4) and augmented renal clearance (ARC), why is switching meropenem/cefepime from a 30-min bolus to a 3–4 hour extended infusion critical?',
    interpretationOptions: [
      {
        id: 'beta_lactams_time_dependent_ft_gt_mic',
        isCorrect: true,
        labelFa:
          'بتالاکتام‌ها آنتی‌بیوتیک‌های «وابسته به زمان» (fT > MIC) هستند؛ انفوزیون طولانی ۳–۴ ساعته غلظت آزاد دارو را در بخش اعظم فاصله دوز بالای MIC 4 نگه می‌دارد و مانع رشد مجدد سویه‌های مقاوم می‌شود',
        labelEn:
          'Beta-lactams are time-dependent (fT > MIC); a 3–4h extended infusion sustains free drug above the MIC of 4 mg/L across the dosing interval despite ARC, preventing MDR regrowth',
        rationaleFa:
          'دقیق است! در تزریق بولوس ۳۰ دقیقه‌ای همراه با کلیرانس کلیوی بالا، سطح دارو به‌سرعت زیر MIC 4 سقوط می‌کند و حتی با دوزهای بالا، عفونت ریه شکست می‌خورد.',
        rationaleEn:
          'Exact! With augmented renal clearance, rapid 30-min boluses clear quickly and fall below MIC 4 long before the next dose, causing clinical failure.',
      },
      {
        id: 'beta_lactams_need_ultra_high_peak_only',
        isCorrect: false,
        labelFa:
          'بتالاکتام‌ها صرفاً وابسته به اوج غلظت لحظه‌ای (Cmax) هستند و باید ظرف ۵ دقیقه به‌صورت پوش سریع تزریق شوند',
        labelEn:
          'Beta-lactams are strictly peak-dependent (Cmax/MIC) and work best as a rapid 5-minute IV push',
        rationaleFa:
          'وابستگی به اوج (Cmax/MIC) ویژگی آمینوگلیکوزیدهاست نه بتالاکتام‌ها! تزریق سریع بتالاکتام در ARC زمان بالای MIC را به‌شدت کاهش می‌دهد و ریسک تشنج لحظه‌ای را بالا می‌برد.',
        rationaleEn:
          'Cmax/MIC applies to aminoglycosides, not beta-lactams! Rapid push lowers fT > MIC in ARC and spikes CNS seizure risk.',
      },
      {
        id: 'stop_antibiotics_because_mic_4_untreatable',
        isCorrect: false,
        labelFa:
          'چون MIC برابر ۴ است، هیچ روش فارماکودینامیکی برای بتالاکتام مؤثر نیست و باید فقط به اکسپکتورانت اکتفا کرد',
        labelEn:
          'An MIC of 4 mg/L cannot be overcome by PK/PD optimization, so discontinue beta-lactams altogether',
        rationaleFa:
          'بهینه‌سازی فارماکودینامیک (انفوزیون طولانی ۳–۴ ساعته با دوز بهینه ۶ g/d) دقیقاً همان ابزاری است که شکست درمانی در MICهای مرزی را به موفقیت تبدیل می‌کند.',
        rationaleEn:
          'Extended-infusion PK/PD optimization (3–4h infusion at 6 g/d) reliably attains bactericidal fT > MIC targets even at borderline MICs.',
      },
    ],
    strategyPromptFa:
      'کدام پروتکل فوری استوارشیپ ICU برای مدیریت پنومونی ونتیلاتوری سودوموناس مقاوم انتخاب طلایی است؟',
    strategyPromptEn:
      'Select the gold-standard ICU antimicrobial stewardship bundle for MDR Pseudomonas VAP:',
    strategyOptions: [
      {
        id: 'extended_infusion_meropenem_dual_empiric_bal_deescalation',
        isCorrect: true,
        labelFa:
          'انفوزیون طولانی مروپنم (2 g طی ۳ ساعت هر ۸ ساعت؛ ۶ g/d) همراه با پوشش تجربی دوم ضدسودوموناس تا تکمیل آنتی‌بیوگرام + تهویه محافظ ریه و بازنگری ۷۲ ساعته برای کاهش طیف',
        labelEn:
          'Extended-infusion meropenem (2 g over 3h q8h; 6 g/d) + initial dual antipseudomonal coverage pending full susceptibilities + lung-protective ventilation & 72h de-escalation review',
        rationaleFa:
          'انتخاب طلایی! انفوزیون طولانی ۳ ساعته fT>MIC را بهینه می‌کند، دوز بالای ۶٫۵ گرم/روز مهار می‌شود تا تشنج بتالاکتامی رخ ندهد و بازنگری ۷۲ ساعته از مقاومت مضاعف پیشگیری می‌کند.',
        rationaleEn:
          'Gold standard! 3h extended infusion maximizes fT > MIC while staying below the neurotoxicity ceiling, paired with rapid 72h stewardship de-escalation.',
      },
      {
        id: 'meropenem_10g_bolus_plus_routine_21_days',
        isCorrect: false,
        labelFa:
          'تزریق بولوس ۱۰ گرم در روز مروپنم به مدت ۲۱ روز متوالی برای پاکسازی کامل',
        labelEn:
          'Give 10 g/day meropenem as rapid boluses for a mandatory 21-day course',
        rationaleFa:
          'دوز بالای ۶٫۵–۷ گرم/روز ریسک شدید آنسفالوپاتی و تشنج غیرکانوالسیو بتالاکتامی دارد و دوره ۲۱ روزه (به‌جای ۷ روز استاندارد VAP) فقط قارچ و مقاومت کارباپنم ایجاد می‌کند.',
        rationaleEn:
          'Doses > 6.5–7 g/day trigger beta-lactam neurotoxicity/seizures, and 21-day courses (vs 7-day VAP standard) fuel carbapenem resistance without lowering mortality.',
      },
      {
        id: 'vancomycin_monotherapy_for_pseudomonas_vap',
        isCorrect: false,
        labelFa:
          'تک‌درمانی با وانکومایسین وریدی برای پوشش سودوموناس آئروژینوزا',
        labelEn:
          'Treat MDR Pseudomonas VAP with IV vancomycin monotherapy',
        rationaleFa:
          'وانکومایسین فقط روی باکتری‌های گرم مثبت اثر دارد و هیچ اثری روی باسیل گرم منفی سودوموناس ندارد!',
        rationaleEn:
          'Vancomycin is strictly Gram-positive and has zero activity against Gram-negative Pseudomonas aeruginosa.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان مدت انفوزیون طولانی بتالاکتام (ساعت) و دوز کل روزانه برای دستیابی به fT>MIC ≥ 75% بدون سمیت عصبی',
      modeLabelEn:
        'Dual Titration: Extended-Infusion Duration (h) & Daily Meropenem Dose (fT>MIC vs Neurotoxicity)',
      primaryMetricLabelFa: 'شاخص فارماکودینامیک fT>MIC',
      primaryMetricLabelEn: '12h Beta-Lactam fT > MIC',
      primaryMetricShort: 'fT>MIC',
      primaryMetricUnit: '%',
      primaryMetricDecimals: 0,
      primaryAxisMin: 20,
      primaryAxisMax: 100,
      primaryAxisMid: 60,
      baselinePrimaryMetric: 32,
      secondaryMetricLabelFa: 'اکسیژن‌رسانی (PaO₂/FiO₂)',
      secondaryMetricLabelEn: '12h Oxygenation (PaO₂/FiO₂)',
      secondaryMetricShort: 'P/F',
      secondaryMetricUnit: 'mmHg',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 100,
      secondaryAxisMax: 360,
      secondaryAxisMid: 230,
      baselineSecondaryMetric: 148,
      clinicalIndexLabelFa: 'پاسخ PK/PD و سمیت عصبی',
      clinicalIndexLabelEn: 'PK/PD & CNS Safety',
      primaryControl: {
        labelFa: 'مدت هر نوبت انفوزیون بتالاکتام',
        labelEn: 'Infusion Duration per q8h Dose',
        unit: 'h',
        min: 0.5,
        max: 4.0,
        step: 0.5,
        initial: 0.5,
        targetMin: 3.0,
        targetMax: 4.0,
        optimal: 3.0,
        decimals: 1,
      },
      secondaryControl: {
        labelFa: 'دوز روزانه مروپنم وریدی',
        labelEn: 'Daily IV Meropenem Dose',
        unit: 'g/d',
        min: 1.5,
        max: 9.0,
        step: 0.5,
        initial: 1.5,
        targetMin: 4.5,
        targetMax: 6.0,
        optimal: 6.0,
        decimals: 1,
      },
      targetPrimaryMin: 75,
      targetPrimaryMax: 98,
      targetSecondaryMin: 245,
      targetSecondaryMax: 340,
      targetGoalFa:
        'افزایش مدت انفوزیون به 3.0–4.0 ساعت همراه با دوز بهینه 4.5–6.0 g/d برای رساندن fT>MIC به ۷۵–۹۸٪ و بازیابی PaO₂/FiO₂ به ۲۴۵–۳۴۰ بدون عبور از سقف سمیت عصبی (6.5 g/d)',
      targetGoalEn:
        'Extend infusion to 3.0–4.0 h at 4.5–6.0 g/day to drive fT > MIC into 75–98% and restore PaO₂/FiO₂ to 245–340 mmHg without exceeding the 6.5 g/day neurotoxicity ceiling',
      lowPrimaryNoteFa:
        'شکست فارماکودینامیک (fT>MIC < 75%)! تزریق سریع بولوس (0.5–2h) در کلیرانس کلیوی بالا اجازه می‌دهد سودوموناس بین دوزها دوباره رشد کند؛ مدت انفوزیون را به ۳ ساعت افزایش دهید.',
      lowPrimaryNoteEn:
        'PK/PD failure (fT > MIC < 75%)! Short bolus infusions drop below MIC 4 in ARC—extend infusion time to 3.0–4.0 h and optimize daily dose.',
      targetNoteFa:
        'تنظیم طلایی PK/PD! انفوزیون طولانی ۳–۴ ساعته غلظت آزاد دارو را بالای MIC نگه داشته، التهاب آلوئولی فروکش کرده و PaO₂/FiO₂ بدون سمیت عصبی پایدار شده است.',
      targetNoteEn:
        'Optimal PK/PD attainment! Extended infusion maintains bactericidal exposure above MIC 4, resolving alveolar inflammation and restoring PaO₂/FiO₂ without CNS toxicity.',
      highPrimaryNoteFa:
        'fT>MIC در سقف حداکثری است؛ از دوز افراطی بالای 6.5 g/d بپرهیزید.',
      highPrimaryNoteEn:
        'fT > MIC is saturated; avoid pushing daily dose above the 6.5 g/d neurotoxicity ceiling.',
      lowSecondaryNoteFa:
        'هیپوکسمی آلوئولی فعال (P/F < 245)! یا پوشش fT>MIC هنوز ناکافی است یا دوز بیش‌ازحد (> 6.5 g/d) باعث آنسفالوپاتی و اختلال تهویه شده است.',
      lowSecondaryNoteEn:
        'Persistent hypoxemia (PaO₂/FiO₂ < 245)! Either fT > MIC remains under-targeted or excessive beta-lactam dose (> 6.5 g/d) is inducing neurotoxicity.',
      highSecondaryNoteFa:
        'اکسیژن‌رسانی عالی است؛ دوزها را در محدوده ایمن حفظ کنید.',
      highSecondaryNoteEn:
        'Oxygenation has recovered robustly; maintain safe dosing bounds.',
      extraHazardNoteFa:
        'هشدار PK/PD و مغز! مدت انفوزیون کمتر از ۲٫۵ ساعت ریسک رشد مجدد MDR دارد و دوز بالای ۶٫۵ g/d خطر آنسفالوپاتی و تشنج غیرکانوالسیو بتالاکتامی ایجاد می‌کند.',
      extraHazardNoteEn:
        'PK/PD & CNS safety guardrail! Infusion < 2.5h risks MDR regrowth in ARC, while daily doses > 6.5 g/d trigger beta-lactam encephalopathy and non-convulsive seizures.',
    },
    reassessmentPromptFa:
      'پس از تثبیت تنفسی و دریافت جواب آنتی‌بیوگرام با حساسیت تأییدشده، طول دوره استاندارد درمان VAP بدون عارضه (برای جلوگیری از مقاومت دارویی) چند روز است؟',
    reassessmentPromptEn:
      'Once clinically improving with confirmed susceptibilities, what is the evidence-based duration of therapy for uncomplicated VAP to minimize multidrug resistance?',
    reassessmentOptions: [
      {
        id: 'seven_day_course_with_procalcitonin_and_deescalation',
        isCorrect: true,
        labelFa:
          'دوره کوتاه استاندارد ۷ روزه همراه با کاهش طیف (De-escalation) به تک‌داروی مؤثر و پایش روند بالینی و پروکلسی‌تونین',
        labelEn:
          'Standard 7-day antimicrobial course with de-escalation to targeted monotherapy guided by clinical response and procalcitonin trends',
        rationaleFa:
          'دقیق است! کارآزمایی‌های متعدد ICU نشان داده‌اند دوره ۷ روزه در VAP به اندازه ۱۴–۱۵ روز مؤثر است اما نرخ عفونت‌های مقاوم بعدی و سمیت دارویی را به‌شدت کم می‌کند.',
        rationaleEn:
          'Correct! Randomized ICU trials prove 7-day courses match 14-day mortality in VAP while markedly reducing subsequent MDR superinfections.',
      },
      {
        id: 'mandatory_21_days_dual_carbapenem_aminoglycoside',
        isCorrect: false,
        labelFa:
          'ادامه اجباری ۲۱ روزه رژیم دوگانه کارباپنم + آمینوگلیکوزید حتی پس از بهبود کامل بالینی',
        labelEn:
          'Mandatory 21 days of dual carbapenem plus aminoglycoside therapy despite clinical resolution',
        rationaleFa:
          'درمان طولانی بدون اندیکاسیون باعث نارسایی کلیه، اتوتوکسیسیتی و کلونیزاسیون سویه‌های کاملاً مقاوم به کارباپنم (CRPA/CRE) می‌شود.',
        rationaleEn:
          'Prolonged dual therapy causes AKI, ototoxicity, and selects carbapenem-resistant superbugs without survival benefit.',
      },
      {
        id: 'stop_all_antibiotics_at_24_hours_once_fever_drops',
        isCorrect: false,
        labelFa:
          'قطع کامل آنتی‌بیوتیک پس از ۲۴ ساعت به‌محض کاهش یک‌درجه‌ای تب',
        labelEn:
          'Stop all antibiotics at 24 hours as soon as fever dips by 1°C',
        rationaleFa:
          'قطع زودهنگام در روز اول در پنومونی سودوموناسی باعث عود فوری عفونت آلوئولی و شوک سپتیک شدیدتر می‌شود.',
        rationaleEn:
          'Stopping therapy at 24h in Pseudomonas VAP leads to rapid alveolar relapse and recurrent septic shock.',
      },
    ],
    pearlFa:
      'قانون طلایی VAP مقاوم: بتالاکتام‌ها وابسته به زمان (fT > MIC) هستند؛ انفوزیون طولانی ۳–۴ ساعته در کلیرانس کلیوی بالا (ARC) کلید غلبه بر MIC مرزی است، دوز را زیر سقف سمیت عصبی نگه دارید و دوره درمان را ۷ روزه و کشت‌محور تنظیم کنید.',
    pearlEn:
      'MDR VAP golden rule: beta-lactams are time-dependent (fT > MIC)—use 3–4h extended infusions to defeat ARC and borderline MICs, cap dose against CNS toxicity, and de-escalate to a 7-day course.',
  },

  pneumococcal_meningitis: {
    id: 'pneumococcal_meningitis',
    code: 'INF-04',
    index: 3,
    category: 'cns_tropical',
    primarySystem: 'nervous',
    targetAnatomyId: 'brain',
    targetScale: 'meso',
    titleFa: 'مننژیت حاد پنوموکوکی و سپر دگزامتازون (ICP 24 · گلوکز CSF 22)',
    titleEn: 'Acute Pneumococcal Meningitis & Steroid-First Guard (ICP 24, CSF Glu 22)',
    subtitleFa: 'دگزامتازون پیش یا هم‌زمان با سفتریآکسون + وانکومایسین · مهار طوفان لیز دیواره باکتری',
    subtitleEn: 'Dexamethasone Before/With Ceftriaxone + Vancomycin · Blunting Bactericidal Lysis Edema',
    patientProfileFa:
      'بیمار ۳۹ ساله · تب ۳۹٫۸ · سفتی گردن و GCS 11 · CSF WBC 3200 (92% PMN) · ICP 24 mmHg',
    patientProfileEn:
      '39-year-old · Fever 39.8°C · Nuchal Rigidity & GCS 11 · CSF WBC 3200 (92% PMN) · ICP 24 mmHg',
    clinicalSummaryFa:
      'بیمار ۳۹ ساله با سردرد شدید ناگهانی، تب ۳۹٫۸ درجه، فوتوفوبی، سفتی گردن و کاهش سطح هوشیاری (GCS 11) مراجعه کرده است. مایع مغزی-نخاعی کدر با ۳۲۰۰ گلبول سفید (۹۲٪ نوتروفیل)، پروتئین ۲۸۰ mg/dL، گلوکز ۲۲ mg/dL و دیپلوکوک‌های گرم مثبت لانست‌شکل (پنوموکوک) است و ICP به ۲۴ mmHg رسیده است.',
    clinicalSummaryEn:
      '39-year-old presents with acute severe headache, fever 39.8°C, photophobia, nuchal rigidity, and GCS 11. Turbid CSF shows 3,200 WBC/µL (92% PMNs), protein 280 mg/dL, glucose 22 mg/dL, and Gram-positive lancet diplococci (S. pneumoniae); ICP is 24 mmHg.',
    telemetryValues: [
      {
        id: 'icp',
        labelFa: 'فشار داخل جمجمه (ICP)',
        labelEn: 'Intracranial Pressure (ICP)',
        value: '24.0',
        unit: 'mmHg',
        reference: '10–18',
        status: 'critical',
      },
      {
        id: 'steril',
        labelFa: 'پاکسازی CSF پایه',
        labelEn: 'Baseline CSF Clearance',
        value: '22',
        unit: '%',
        reference: '82–98',
        status: 'critical',
      },
      {
        id: 'csf_glu',
        labelFa: 'گلوکز CSF',
        labelEn: 'CSF Glucose',
        value: '22',
        unit: 'mg/dL',
        reference: '> 45',
        status: 'critical',
      },
      {
        id: 'csf_wbc',
        labelFa: 'لکوسیت CSF',
        labelEn: 'CSF WBC Count',
        value: '3200',
        unit: '/µL',
        reference: '< 5',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'در مننژیت حاد پنوموکوکی، چرا دگزامتازون وریدی باید «پیش یا هم‌زمان با نخستین دوز آنتی‌بیوتیک» تزریق شود و چه خطری در دوز افراطی استروئید وجود دارد؟',
    interpretationPromptEn:
      'In acute pneumococcal meningitis, why must IV dexamethasone be given BEFORE or WITH the first antibiotic dose, and what hazard occurs if steroid dosing is excessive?',
    interpretationOptions: [
      {
        id: 'blunts_cell_wall_lysis_storm_excess_tightens_bbb',
        isCorrect: true,
        labelFa:
          'متلاشی شدن سریع دیواره پنوموکوک توسط بتالاکتام، پپتیدوگلیکان و سیتوکین‌های شدید آزاد کرده و ادم مغزی/ICP را شعله‌ور می‌کند؛ دگزامتازون به‌موقع این طوفان را مهار می‌کند، اما دوز افراطی آن سد خونی-مغزی (BBB) را بیش‌ازحد می‌بندد و نفوذ وانکومایسین به CSF را کاهش می‌دهد',
        labelEn:
          'Rapid beta-lactam bacterial lysis releases cell-wall peptidoglycan that spikes cerebral edema and ICP; timely dexamethasone blunts this cytokine storm, whereas excessive steroids tighten the BBB and block vancomycin CSF penetration',
        rationaleFa:
          'دقیق است! تعادل ظریف Neuro-ID دقیقاً همین‌جاست: دگزامتازون ۱۰ mg q6h هم مرگ‌ومیر و ناشنوایی حسی-عصبی را کم می‌کند و هم اجازه می‌دهد دوز مننژیتی سفتریآکسون + وانکومایسین CSF را استریل کند.',
        rationaleEn:
          'Exact! Timely dexamethasone (10 mg q6h) lowers mortality and sensorineural deafness without over-tightening the BBB against meningitic ceftriaxone + vancomycin.',
      },
      {
        id: 'give_steroids_only_after_24h_of_antibiotics',
        isCorrect: false,
        labelFa:
          'دگزامتازون را باید ۲۴ ساعت پس از شروع آنتی‌بیوتیک تجویز کرد تا ابتدا تمام باکتری‌ها لیز شوند',
        labelEn:
          'Withhold dexamethasone until 24 hours after antibiotics so all bacteria lyse first',
        rationaleFa:
          'تأخیر در دگزامتازون پس از شروع لیز باکتریایی هیچ اثری بر پیشگیری از طوفان التهابی اولیه و افزایش مرگبار ICP و آسیب عصب هشتم ندارد.',
        rationaleEn:
          'Giving dexamethasone after antibiotic-induced bacterial lysis has already peaked misses the therapeutic window to prevent cerebral edema and deafness.',
      },
      {
        id: 'delay_antibiotics_for_lp_and_ct_always',
        isCorrect: false,
        labelFa:
          'در هر شرایطی حتی اگر نیاز به CT مغز باشد، باید آنتی‌بیوتیک و دگزامتازون را تا پس از انجام CT و LP به تأخیر انداخت',
        labelEn:
          'Always withhold antibiotics and dexamethasone until both head CT and lumbar puncture are completed',
        rationaleFa:
          'خطای کلاسیک و کشنده! در صورت نیاز به CT پیش از LP، باید فوراً کشت خون گرفته و دگزامتازون + آنتی‌بیوتیک مننژیتی را پیش از اعزام به CT تزریق کرد.',
        rationaleEn:
          'Lethal error! Whenever CT is indicated before LP, draw blood cultures and administer dexamethasone + empiric meningitic antibiotics BEFORE going to CT.',
      },
    ],
    strategyPromptFa:
      'کدام پروتکل تجربی فوری در مننژیت حاد باکتریال بزرگسالان (با شک پنوموکوک مقاوم به پنی‌سیلین) استاندارد طلایی است؟',
    strategyPromptEn:
      'Select the gold-standard empiric regimen for acute adult bacterial meningitis with suspected resistant S. pneumoniae:',
    strategyOptions: [
      {
        id: 'dexamethasone_ceftriaxone_2g_q12h_vancomycin_meningitic',
        isCorrect: true,
        labelFa:
          'دگزامتازون وریدی (10 mg q6h پیش یا هم‌زمان با دوز اول) + سفتریآکسون دوز مننژیتی (2 g هر ۱۲ ساعت) + وانکومایسین وریدی با هدف نفوذ CNS (و افزودن آمپی‌سیلین در سن > ۵۰ سال یا نقص ایمنی)',
        labelEn:
          'IV dexamethasone (10 mg q6h before/with first dose) + meningitic ceftriaxone (2 g q12h) + CNS-dosed IV vancomycin (plus ampicillin if age > 50 or immunocompromised)',
        rationaleFa:
          'انتخاب طلایی! دوز مننژیتی سفتریآکسون (۴ گرم در روز) همراه با وانکومایسین، سویه‌های پنوموکوک مقاوم به سفالوسپورین را پوشش می‌دهد و دگزامتازون از ادم مغزی پیشگیری می‌کند.',
        rationaleEn:
          'Gold standard! High-dose meningitic ceftriaxone (2 g q12h) plus vancomycin covers drug-resistant S. pneumoniae while early dexamethasone protects brain parenchyma.',
      },
      {
        id: 'standard_uti_ceftriaxone_1g_daily_no_vanc',
        isCorrect: false,
        labelFa:
          'سفتریآکسون ۱ گرم روزانه (دوز استاندارد عفونت ادراری) بدون وانکومایسین و بدون دگزامتازون',
        labelEn:
          'Standard UTI-dose ceftriaxone 1 g once daily without vancomycin or dexamethasone',
        rationaleFa:
          'دوز ۱ گرم روزانه سفتریآکسون به غلظت باکتریسیدال در CSF نمی‌رسد، پنوموکوک مقاوم را پوشش نمی‌دهد و نبود دگزامتازون ICP را به بحران می‌کشاند.',
        rationaleEn:
          '1 g daily ceftriaxone fails to reach meningitic CSF levels, misses resistant pneumococci, and omits neuroprotective steroid.',
      },
      {
        id: 'oral_amoxicillin_and_mannitol_only',
        isCorrect: false,
        labelFa:
          'آموکسی‌سیلین خوراکی همراه با مانیتول و پیگیری سرپایی',
        labelEn:
          'Oral amoxicillin plus mannitol with outpatient follow-up',
        rationaleFa:
          'مننژیت باکتریال با GCS 11 و ICP 24 یک اورژانس حیاتی ICU با نیاز فوری به آنتی‌بیوتیک وریدی دوز بالا است.',
        rationaleEn:
          'Bacterial meningitis with GCS 11 and ICP 24 is an ICU emergency requiring immediate high-dose IV therapy.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان دگزامتازون (مهار ادم لیز باکتری بدون بستن BBB) و شدت دوز مننژیتی سفتریآکسون/وانکومایسین (استریلیزاسیون CSF)',
      modeLabelEn:
        'Dual Titration: IV Dexamethasone (Lysis-Edema Control vs BBB Closure) & Meningitic Antibiotic Intensity',
      primaryMetricLabelFa: 'ادم مغزی / ICP در ۱۲h',
      primaryMetricLabelEn: '12h Cerebral Edema / ICP',
      primaryMetricShort: 'ICP',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 1,
      primaryAxisMin: 6,
      primaryAxisMax: 34,
      primaryAxisMid: 20,
      baselinePrimaryMetric: 24.0,
      secondaryMetricLabelFa: 'استریلیزاسیون CSF در ۱۲h',
      secondaryMetricLabelEn: '12h CSF Bacterial Clearance',
      secondaryMetricShort: 'CSF Clr',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 10,
      secondaryAxisMax: 100,
      secondaryAxisMid: 55,
      baselineSecondaryMetric: 22,
      clinicalIndexLabelFa: 'تعادل BBB و التهاب CNS',
      clinicalIndexLabelEn: 'BBB & CNS Inflammation',
      primaryControl: {
        labelFa: 'دوز دگزامتازون وریدی (هر ۶ ساعت)',
        labelEn: 'IV Dexamethasone (q6h)',
        unit: 'mg',
        min: 0,
        max: 20,
        step: 2,
        initial: 0,
        targetMin: 8,
        targetMax: 12,
        optimal: 10,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'شدت دوز مننژیتی سفتریآکسون + وانکومایسین',
        labelEn: 'Meningitic Ceftriaxone + Vanc Intensity',
        unit: '%',
        min: 40,
        max: 140,
        step: 10,
        initial: 40,
        targetMin: 90,
        targetMax: 110,
        optimal: 100,
        decimals: 0,
      },
      targetPrimaryMin: 10,
      targetPrimaryMax: 18,
      targetSecondaryMin: 82,
      targetSecondaryMax: 98,
      targetGoalFa:
        'تنظیم دگزامتازون (8–12 mg q6h) برای کاهش ICP به ۱۰–۱۸ mmHg بدون بستن سد خونی-مغزی + دوز مننژیتی کامل ۹۰–۱۱۰٪ جهت استریلیزاسیون ۸۲–۹۸٪ مایع مغزی-نخاعی',
      targetGoalEn:
        'Titrate IV dexamethasone (8–12 mg q6h) to lower ICP into 10–18 mmHg without over-tightening the BBB, paired with 90–110% meningitic antibiotic dosing for 82–98% CSF sterilization',
      lowPrimaryNoteFa:
        'ICP در محدوده پایین است؛ از دوز افراطی استروئید (> 14 mg) که نفوذ وانکومایسین را مختل می‌کند بپرهیزید.',
      lowPrimaryNoteEn:
        'ICP is low; avoid excess steroid (> 14 mg q6h) that restricts vancomycin entry into CSF.',
      targetNoteFa:
        'مهار طلایی مننژیت پنوموکوکی! طوفان التهابی لیز دیواره باکتری خاموش شده، ICP در محدوده ایمن است و CSF با نفوذ کامل آنتی‌بیوتیک استریل می‌شود.',
      targetNoteEn:
        'Optimal pneumococcal meningitis control! Lysis-induced inflammation is blunted, ICP is safely normalized, and CSF sterilization is achieved.',
      highPrimaryNoteFa:
        'هشدار ادم مغزی و افزایش ICP (> 18 mmHg)! شروع آنتی‌بیوتیک باکتریسیدال بدون دگزامتازون کافی (8–12 mg q6h) باعث طوفان سیتوکین لیز دیواره و جهش خطرناک ICP می‌شود.',
      highPrimaryNoteEn:
        'Cerebral edema & ICP surge (> 18 mmHg)! Giving bactericidal antibiotics without adequate dexamethasone (8–12 mg q6h) triggers a peptidoglycan-lysis ICP spike.',
      lowSecondaryNoteFa:
        'پاکسازی ناکافی CSF (< 82%)! یا دوز مننژیتی آنتی‌بیوتیک ناکافی است (< 90%) یا دگزامتازون افراطی (> 12 mg) سد خونی-مغزی را بسته و جلوی نفوذ وانکومایسین را گرفته است.',
      lowSecondaryNoteEn:
        'Incomplete CSF sterilization (< 82%)! Either meningitic antibiotic intensity is under-dosed (< 90%) or excess steroid (> 12 mg) has tightened the BBB against vancomycin.',
      highSecondaryNoteFa:
        'پاکسازی CSF کامل است؛ از دوز فوق‌العاده بالای آنتی‌بیوتیک (> 120%) برای پیشگیری از سمیت کلیوی/عصبی پرهیز کنید.',
      highSecondaryNoteEn:
        'CSF sterilization is maximal; avoid supratherapeutic dosing (> 120%) to prevent renal/CNS toxicity.',
      extraHazardNoteFa:
        'هشدار تعادل استروئید و BBB! دگزامتازون زیر ۶ mg طوفان لیز ICP ایجاد می‌کند، بالای ۱۴ mg نفوذ وانکومایسین را مسدود می‌کند و دوز آنتی‌بیوتیک > ۱۲۰٪ سمیت دارویی می‌دهد.',
      extraHazardNoteEn:
        'Steroid-BBB guardrail! Dexamethasone < 6 mg allows lysis-induced ICP surge, > 14 mg blocks vancomycin BBB penetration, and antibiotic intensity > 120% causes toxicity.',
    },
    reassessmentPromptFa:
      'اگر کشت CSF پس از ۲۴ ساعت رشد «استرپتوکوک پنومونیه» را تأیید کند، درباره ادامه دگزامتازون و مراقبت‌های حمایتی چه تصمیمی صحیح است؟',
    reassessmentPromptEn:
      'When 24-hour CSF culture confirms Streptococcus pneumoniae, what is the correct decision regarding dexamethasone continuation and supportive care?',
    reassessmentOptions: [
      {
        id: 'continue_dexa_4_days_confirm_susceptibility_droplet_check',
        isCorrect: true,
        labelFa:
          'ادامه دگزامتازون به مدت ۴ روز کامل برای پنوموکوک تأییدشده + بازنگری آنتی‌بیوگرام (قطع وانکومایسین فقط در صورت حساسیت قطعی به سفتریآکسون) + پایش شنوایی و هوشیاری',
        labelEn:
          'Continue IV dexamethasone for a full 4-day course for confirmed S. pneumoniae, tailor vancomycin once ceftriaxone MIC is proven susceptible, and monitor neurologic/hearing recovery',
        rationaleFa:
          'دقیق است! در مننژیت پنوموکوکی ثابت‌شده، ۴ روز دگزامتازون پیامد نورولوژیک را بهبود می‌بخشد؛ در حالی که اگر پاتوژن غیرپنوموکوکی (مثل لیستریا) باشد استروئید قطع می‌شود.',
        rationaleEn:
          'Correct! A 4-day dexamethasone course significantly improves neurologic outcomes in confirmed S. pneumoniae meningitis (whereas it is stopped for pathogens like Listeria).',
      },
      {
        id: 'extend_dexamethasone_to_28_days_for_all_meningitis',
        isCorrect: false,
        labelFa:
          'ادامه دگزامتازون دوز بالا به مدت ۴ هفته کامل تا پایان دوره نقاهت',
        labelEn:
          'Continue high-dose IV dexamethasone for 4 full weeks through recovery',
        rationaleFa:
          'ادامه استروئید بیش از ۴ روز هیچ مزیت اضافه‌ای ندارد و ریسک خونریزی گوارشی، هایپرگلیسمی و عفونت قارچی/ثانویه ICU را بالا می‌برد.',
        rationaleEn:
          'Extending dexamethasone beyond 4 days adds no neurologic benefit and drives GI bleeding, hyperglycemia, and nosocomial superinfection.',
      },
      {
        id: 'stop_vancomycin_before_ceftriaxone_mic_returns',
        isCorrect: false,
        labelFa:
          'قطع فوری وانکومایسین در روز اول پیش از آماده شدن نتیجه MIC سفتریآکسون',
        labelEn:
          'Discontinue vancomycin on day 1 before ceftriaxone MIC susceptibilities return',
        rationaleFa:
          'قطع زودهنگام وانکومایسین پیش از رد مقاومت سفالوسپورینی، در صورت وجود پنوموکوک مقاوم باعث شکست درمانی فاجعه‌بار در CNS می‌شود.',
        rationaleEn:
          'Stopping vancomycin before ceftriaxone susceptibility is confirmed risks lethal CNS failure against resistant pneumococci.',
      },
    ],
    pearlFa:
      'قانون طلایی مننژیت پنوموکوکی: هرگز آنتی‌بیوتیک را به خاطر CT به تأخیر نیندازید؛ دگزامتازون 10 mg q6h را پیش یا هم‌زمان با نخستین دوز سفتریآکسون مننژیتی + وانکومایسین بدهید و ۴ روز ادامه دهید.',
    pearlEn:
      'Pneumococcal meningitis golden rule: never delay therapy for CT; give IV dexamethasone 10 mg q6h before or with high-dose ceftriaxone + vancomycin, and continue steroids 4 days for confirmed S. pneumoniae.',
  },

  severe_falciparum_malaria: {
    id: 'severe_falciparum_malaria',
    code: 'INF-05',
    index: 4,
    category: 'cns_tropical',
    primarySystem: 'circulatory',
    targetAnatomyId: 'rbc',
    targetScale: 'micro',
    titleFa: 'مالاریای شدید فالسیپاروم و هیپوگلیسمی (پارازیتمی 12% · قند 58)',
    titleEn: 'Severe Falciparum Malaria & Hypoglycemia (12% Parasitemia, Glucose 58)',
    subtitleFa: 'آرتسونات وریدی خط اول (2.4 mg/kg) + محافظت دکستروز وریدی + پایش همولیز تأخیری PADH',
    subtitleEn: 'First-Line IV Artesunate (2.4 mg/kg) + Matched IV Dextrose Guard + PADH Surveillance',
    patientProfileFa:
      'مسافر ۳۴ ساله بازگشته از منطقه آندمیک · گیجی مغزی و زردی · پارازیتمی 12.0% · قند خون 58 mg/dL',
    patientProfileEn:
      '34-year-old Returning Traveler · Obtundation & Jaundice · 12.0% Parasitemia · Glucose 58 mg/dL',
    clinicalSummaryFa:
      'مسافر ۳۴ ساله ۱۰ روز پس از بازگشت از سفر به منطقه آندمیک مالاریا بدون پروفیلاکسی، با تب ۴۰٫۱ درجه، گیجی (مالاریای مغزی)، زردی، ادرار تیره، لاکتات ۵٫۴ mmol/L و قند خون ۵۸ mg/dL به اورژانس آورده شده است. گسترش خون محیطی ۱۲٫۰٪ گلبول قرمز آلوده به حلقه‌های پلاسمودیوم فالسیپاروم (همراه با گامتوسیت هلالی) را نشان می‌دهد.',
    clinicalSummaryEn:
      '34-year-old returns 10 days after travel to an endemic region without prophylaxis, presenting with fever 40.1°C, cerebral obtundation, jaundice, dark urine, lactate 5.4 mmol/L, and blood glucose 58 mg/dL. Peripheral blood smear shows 12.0% Plasmodium falciparum ring-stage parasitemia.',
    telemetryValues: [
      {
        id: 'parasitemia',
        labelFa: 'بار انگلی (Parasitemia)',
        labelEn: 'P. falciparum Parasitemia',
        value: '12.0',
        unit: '%',
        reference: '< 2.0',
        status: 'critical',
      },
      {
        id: 'glucose',
        labelFa: 'قند خون (Glucose)',
        labelEn: 'Blood Glucose',
        value: '58',
        unit: 'mg/dL',
        reference: '95–155',
        status: 'critical',
      },
      {
        id: 'hb',
        labelFa: 'هموگلوبین (Hb)',
        labelEn: 'Hemoglobin (Hb)',
        value: '7.4',
        unit: 'g/dL',
        reference: '13.5–17.0',
        status: 'critical',
      },
      {
        id: 'lac',
        labelFa: 'لاکتات شریانی',
        labelEn: 'Arterial Lactate',
        value: '5.4',
        unit: 'mmol/L',
        reference: '< 2.0',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'در مالاریای شدید فالسیپاروم (پارازیتمی ۱۲٪ و درگیری مغزی)، چرا «آرتسونات وریدی» بر کینین وریدی برتری قاطع دارد و علت اصلی هیپوگلیسمی شدید (۵۸ mg/dL) چیست؟',
    interpretationPromptEn:
      'In severe P. falciparum malaria (12% parasitemia with cerebral involvement), why is IV artesunate far superior to IV quinine, and what drives the profound hypoglycemia (58 mg/dL)?',
    interpretationOptions: [
      {
        id: 'artesunate_clears_ring_stages_preventing_sequestration',
        isCorrect: true,
        labelFa:
          'آرتسونات وریدی برخلاف کینین، مراحل جوان «رینگ» انگل را پیش از چسبیدن گلبول‌های قرمز به مویرگ‌های مغز (Sequestration) نابود می‌کند و مرگ‌ومیر را ۳۵٪ کاهش می‌دهد؛ هیپوگلیسمی نیز از مصرف شدید گلوکز توسط انگل و اختلال گلوکونئوژنز کبدی ناشی می‌شود',
        labelEn:
          'Unlike quinine, IV artesunate rapidly kills young ring-stage parasites BEFORE infected RBCs sequester in cerebral capillaries (cutting mortality ~35%); hypoglycemia stems from massive parasite glucose consumption and impaired hepatic gluconeogenesis',
        rationaleFa:
          'دقیق است! کارآزمایی‌های SEAQUAMAT و AQUAMAT برتری قاطع آرتسونات وریدی (2.4 mg/kg در ساعت‌های ۰، ۱۲ و ۲۴) را ثابت کرده‌اند و همچنین آرتسونات برخلاف کینین باعث ترشح افراطی انسولین و آریتمی QT نمی‌شود.',
        rationaleEn:
          'Exact! Landmark trials (SEAQUAMAT/AQUAMAT) proved IV artesunate (2.4 mg/kg at 0, 12, 24h) prevents microvascular sequestration and avoids quinine-induced hyperinsulinemia and QTc arrhythmias.',
      },
      {
        id: 'oral_chloroquine_first_line_severe_falciparum',
        isCorrect: false,
        labelFa:
          'کلروکین خوراکی خط اول درمان مالاریای شدید فالسیپاروم است و نیاز به درمان وریدی نیست',
        labelEn:
          'Oral chloroquine is first-line therapy for severe P. falciparum malaria without IV dosing',
        rationaleFa:
          'خطای مرگبار! تقریباً تمامی سویه‌های فالسیپاروم جهان به کلروکین مقاوم‌اند و در مالاریای شدید/مغزی درمان خوراکی به مرگ سریع منجر می‌شود.',
        rationaleEn:
          'Lethal error! Worldwide P. falciparum is broadly chloroquine-resistant, and severe cerebral malaria demands immediate IV artesunate.',
      },
      {
        id: 'aggressive_bolus_4L_saline_plus_dexamethasone',
        isCorrect: false,
        labelFa:
          'تزریق بولوس ۴ لیتر سرم نمکی همراه با دگزامتازون دوز بالا برای درمان مالاریای مغزی',
        labelEn:
          'Give 4 L rapid normal saline boluses plus high-dose IV dexamethasone for cerebral malaria',
        rationaleFa:
          'در مالاریای شدید، بولوس مایع افراطی باعث ادم حاد ریوی کشنده (ARDS) می‌شود و کارآزمایی‌ها نشان داده‌اند دگزامتازون در مالاریای مغزی مرگ‌ومیر و کما را طولانی‌تر و بدتر می‌کند!',
        rationaleEn:
          'Aggressive fluid boluses precipitate fatal ARDS in severe malaria, and dexamethasone worsens coma duration and GI bleeding in cerebral malaria.',
      },
    ],
    strategyPromptFa:
      'کدام پروتکل فوری استاندارد طلایی مدیریت مالاریای شدید فالسیپاروم با پارازیتمی ۱۲٪ و هیپوگلیسمی است؟',
    strategyPromptEn:
      'Select the gold-standard ICU protocol for severe P. falciparum malaria with 12% parasitemia and hypoglycemia:',
    strategyOptions: [
      {
        id: 'iv_artesunate_24_dextrose_guard_smear_q12h_oral_act_stepdown',
        isCorrect: true,
        labelFa:
          'تزریق فوری آرتسونات وریدی (2.4 mg/kg در ساعت ۰، ۱۲ و ۲۴) + بولوس و انفوزیون کنترل‌شده دکستروز وریدی با پایش قند هر ۲ ساعت + پایش مایع محافظه‌کارانه + تکرار اسمیر خون هر ۱۲ ساعت و تکمیل با دوره کامل خوراکی ACT پس از پارازیتمی < ۱٪',
        labelEn:
          'STAT IV artesunate (2.4 mg/kg at 0, 12, 24h) + IV dextrose rescue & controlled infusion with q2h glucose checks + conservative fluid balance + q12h blood smears, followed by full oral ACT once parasitemia < 1%',
        rationaleFa:
          'انتخاب طلایی! آرتسونات وریدی ظرف ۱۲–۲۴ ساعت بار انگلی را به‌شدت می‌شکند، انفوزیون دکستروز از تشنج و کمای هیپوگلیسمیک پیشگیری می‌کند و تکمیل با دوره خوراکی ACT مانع عود (Recrudescence) می‌شود.',
        rationaleEn:
          'Gold standard! IV artesunate rapidly clears ring parasitemia, matched IV dextrose prevents neuroglycopenic coma, and a full oral ACT follow-on course prevents recrudescence.',
      },
      {
        id: 'iv_artesunate_alone_no_dextrose_no_oral_followup',
        isCorrect: false,
        labelFa:
          'تزریق آرتسونات وریدی بدون اصلاح قند خون و قطع کامل دارو پس از ۲۴ ساعت بدون دوره خوراکی تکمیلی',
        labelEn:
          'Give IV artesunate alone without IV dextrose and stop all antimalarials at 24h without oral follow-on',
        rationaleFa:
          'رها کردن قند ۵۸ باعث آسیب مغزی فوری و ایست تنفسی می‌شود و حذف دوره تکمیلی خوراکی (آرتمتر-لومفانترین یا اتوواکون-پروگوانیل) نرخ عود بالای انگل به جا می‌گذارد.',
        rationaleEn:
          'Uncorrected hypoglycemia (58 mg/dL) causes immediate cerebral injury, and omitting oral follow-on therapy leads to high parasite recrudescence.',
      },
      {
        id: 'primaquine_monotherapy_without_g6pd_check',
        isCorrect: false,
        labelFa:
          'شروع تک‌درمانی با پریماکین خوراکی بدون بررسی G6PD',
        labelEn:
          'Treat acute severe falciparum malaria with oral primaquine monotherapy without checking G6PD',
        rationaleFa:
          'پریماکین برای ریشه‌کنی هیپنوئوزوئیت کبدی P. vivax/ovale است، روی مراحل خونی فالسیپاروم بی‌اثر است و در کمبود G6PD همولیز مرگبار می‌دهد.',
        rationaleEn:
          'Primaquine targets P. vivax/ovale liver hypnozoites, fails against acute blood-stage falciparum, and triggers severe G6PD hemolysis.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان آرتسونات وریدی (پاکسازی سریع رینگ‌های فالسیپاروم) و انفوزیون دکستروز وریدی (حفظ قند ایمن ۹۵–۱۵۵)',
      modeLabelEn:
        'Dual Titration: IV Artesunate Weight-Based Dose (Parasite Clearance) & IV Dextrose Infusion (Glycemic Guard)',
      primaryMetricLabelFa: 'بار انگلی ۱۲h (Parasitemia)',
      primaryMetricLabelEn: '12h Parasitemia Load',
      primaryMetricShort: 'Para',
      primaryMetricUnit: '%',
      primaryMetricDecimals: 1,
      primaryAxisMin: 0,
      primaryAxisMax: 15,
      primaryAxisMid: 7.5,
      baselinePrimaryMetric: 12.0,
      secondaryMetricLabelFa: 'قند خون ۱۲h (Glucose)',
      secondaryMetricLabelEn: '12h Blood Glucose',
      secondaryMetricShort: 'BG',
      secondaryMetricUnit: 'mg/dL',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 35,
      secondaryAxisMax: 240,
      secondaryAxisMid: 138,
      baselineSecondaryMetric: 58,
      clinicalIndexLabelFa: 'پاکسازی گلبول قرمز و قند',
      clinicalIndexLabelEn: 'RBC Clearance & Glycemia',
      primaryControl: {
        labelFa: 'دوز آرتسونات وریدی',
        labelEn: 'IV Artesunate Dose',
        unit: 'mg/kg',
        min: 0,
        max: 4.0,
        step: 0.4,
        initial: 0,
        targetMin: 2.0,
        targetMax: 2.8,
        optimal: 2.4,
        decimals: 1,
      },
      secondaryControl: {
        labelFa: 'انفوزیون دکستروز وریدی',
        labelEn: 'IV Dextrose Maintenance',
        unit: 'g/h',
        min: 0,
        max: 20,
        step: 2,
        initial: 0,
        targetMin: 8,
        targetMax: 12,
        optimal: 10,
        decimals: 0,
      },
      targetPrimaryMin: 0.4,
      targetPrimaryMax: 2.4,
      targetSecondaryMin: 95,
      targetSecondaryMax: 155,
      targetGoalFa:
        'تنظیم آرتسونات وریدی در دوز استاندارد 2.0–2.8 mg/kg (بهینه 2.4 mg/kg) برای شکستن پارازیتمی از ۱۲٪ به زیر ۲٫۴٪ + انفوزیون دکستروز ۸–۱۲ g/h برای تثبیت قند در ۹۵–۱۵۵ mg/dL',
      targetGoalEn:
        'Dose IV artesunate at 2.0–2.8 mg/kg (optimal 2.4 mg/kg) to drop parasitemia from 12% below 2.4%, paired with 8–12 g/h IV dextrose to hold blood glucose in 95–155 mg/dL',
      lowPrimaryNoteFa:
        'پاکسازی کامل انگل حاصل شده اما مراقب دوز افراطی آرتسونات (> 3.2 mg/kg) باشید.',
      lowPrimaryNoteEn:
        'Parasitemia is very low; avoid supratherapeutic artesunate (> 3.2 mg/kg).',
      targetNoteFa:
        'مهار طلایی مالاریای شدید! حلقه‌های فالسیپاروم پیش از انسداد مویرگ‌های مغزی پاکسازی شده‌اند و قند خون با انفوزیون دکستروز در محدوده ایمن تثبیت شده است.',
      targetNoteEn:
        'Optimal severe malaria stabilization! Ring-stage parasitemia has plunged safely below 2.4%, and IV dextrose holds glucose squarely in the neuroprotective window.',
      highPrimaryNoteFa:
        'هایپرپارازیتمی فعال (> 2.4%)! خطر فوری انسداد مویرگ‌های مغزی و اسیدوز کشنده — دوز آرتسونات وریدی را به 2.4 mg/kg برسانید.',
      highPrimaryNoteEn:
        'Active hyperparasitemia (> 2.4%)! High risk of cerebral microvascular sequestration—titrate IV artesunate to 2.4 mg/kg.',
      lowSecondaryNoteFa:
        'هشدار هیپوگلیسمی مغزی (BG < 95 mg/dL)! مصرف گلوکز انگل و اختلال کبدی بیمار را در معرض تشنج و کما قرار داده است؛ انفوزیون دکستروز (8–12 g/h) را افزایش دهید.',
      lowSecondaryNoteEn:
        'Neuroglycopenia alert (BG < 95 mg/dL)! Parasite glucose consumption and hepatic dysfunction threaten seizures/coma—increase IV dextrose infusion into 8–12 g/h.',
      highSecondaryNoteFa:
        'هایپرگلیسمی و بار اسموتیک (BG > 155 mg/dL)! نرخ انفوزیون دکستروز را به ۸–۱۲ g/h کاهش دهید تا از تشدید ادم مغزی جلوگیری شود.',
      highSecondaryNoteEn:
        'Hyperglycemia & osmotic load (BG > 155 mg/dL)! Dial back IV dextrose infusion into 8–12 g/h.',
      extraHazardNoteFa:
        'هشدار دوزاژ آرتسونات/دکستروز! آرتسونات کمتر از 2.0 mg/kg شکست درمانی و بالای 3.2 mg/kg ریسک همولیز تأخیری/سمیت دارد؛ دکستروز را نیز در بازه ایمن ۶–۱۴ g/h نگه دارید.',
      extraHazardNoteEn:
        'Artesunate/dextrose guardrail! Artesunate < 2.0 mg/kg risks treatment failure and > 3.2 mg/kg increases hemolysis/toxicity; keep IV dextrose in 6–14 g/h.',
    },
    reassessmentPromptFa:
      'پس از پاکسازی موفق پارازیتمی و ترخیص بیمار تحت درمان با آرتسونات وریدی، کدام عارضه اختصاصی باید هفتگی تا ۴ هفته (روزهای ۷، ۱۴، ۲۱ و ۲۸) پایش شود؟',
    reassessmentPromptEn:
      'After successful parasitemia clearance following IV artesunate for high-parasitemia malaria, which specific delayed complication requires weekly CBC/hemolysis labs for 4 weeks?',
    reassessmentOptions: [
      {
        id: 'padh_post_artesunate_delayed_hemolysis_weekly_cbc',
        isCorrect: true,
        labelFa:
          'همولیز تأخیری پس از آرتسونات (PADH) ناشی از کوتاه شدن عمر گلبول‌های قرمز «پیت‌شده» توسط طحال — پایش هفتگی هموگلوبین، رتیکولوسیت، LDH و هاپتوگلوبین در هفته‌های ۱ تا ۴',
        labelEn:
          'Post-Artesunate Delayed Hemolysis (PADH) from shortened lifespan of pitted RBCs cleared by the spleen—requiring weekly hemoglobin, reticulocytes, LDH, and haptoglobin for 4 weeks',
        rationaleFa:
          'دقیق است! طحال انگل‌های کشته‌شده را از داخل RBC بیرون می‌کشد (Pitting)؛ این گلبول‌های قرمزِ نجات‌یافته ۱ تا ۳ هفته بعد ناگهان لیز می‌شوند و ممکن است نیاز به تزریق خون داشته باشند.',
        rationaleEn:
          'Correct! Splenic pitting removes dead rings and returns damaged RBCs to circulation, which then synchronously lyse 7–21 days later (PADH).',
      },
      {
        id: 'no_followup_needed_once_smear_negative',
        isCorrect: false,
        labelFa:
          'پس از منفی شدن گسترش خون دیگر هیچ آزمایشی تا یک سال لازم نیست',
        labelEn:
          'No follow-up blood tests are needed for a year once the blood smear turns negative',
        rationaleFa:
          'در پارازیتمی بالای ۵٪، تا ۲۰–۴۰٪ بیماران دچار PADH در روزهای ۷ تا ۲۱ می‌شوند و بدون پایش ممکن است با افت شدید هموگلوبین مراجعه کنند.',
        rationaleEn:
          'Patients with initial parasitemia > 5% have high risk of severe delayed hemolysis (PADH) at days 7–21 if unmonitored.',
      },
      {
        id: 'start_lifetime_warfarin_for_malaria',
        isCorrect: false,
        labelFa:
          'شروع وارفارین مادام‌العمر برای جلوگیری از چسبندگی مجدد گلبول‌های قرمز',
        labelEn:
          'Start lifelong warfarin to prevent recurrent RBC microvascular sequestration',
        rationaleFa:
          'ضدانعقاد نقشی در مالاریا ندارد و در زمینه ترومبوسیتوپنی مالاریا خطر خونریزی مغزی کشنده ایجاد می‌کند.',
        rationaleEn:
          'Anticoagulation has no role in malaria and risks fatal hemorrhage amid malarial thrombocytopenia.',
      },
    ],
    pearlFa:
      'قانون طلایی مالاریای شدید فالسیپاروم: آرتسونات وریدی 2.4 mg/kg خط اول بی‌رقیب است، قند خون را با دکستروز وریدی محافظت کنید، از بولوس مایع افراطی و دگزامتازون بپرهیزید، درمان را با دوره کامل خوراکی ACT تکمیل کنید و تا ۴ هفته مراقب همولیز تأخیری PADH باشید.',
    pearlEn:
      'Severe falciparum malaria golden rule: give STAT IV artesunate 2.4 mg/kg, guard glycemia with IV dextrose, avoid fluid overload and steroids, finish with a full oral ACT course, and monitor weekly for 4 weeks for PADH.',
  },
};

export const INFECTIOUS_SEPSIS_CASE_LIST: readonly InfectiousSepsisCaseSpec[] =
  INFECTIOUS_SEPSIS_CASE_IDS.map((id) => INFECTIOUS_SEPSIS_CASES[id]);

export function getInfectiousSepsisCaseSpec(
  caseId: InfectiousSepsisCaseId,
): InfectiousSepsisCaseSpec {
  return INFECTIOUS_SEPSIS_CASES[caseId];
}

export function createInitialClinicalInfectiousSepsisState(): ClinicalInfectiousSepsisState {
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
  const factor = Math.pow(10, decimals);
  return Math.round(safe * factor) / factor;
}

function clampControlValue(
  control: InfectiousSepsisControlSpec,
  rawValue: number,
): number {
  if (!Number.isFinite(rawValue)) return control.initial;
  const clamped = Math.min(control.max, Math.max(control.min, rawValue));
  const steps = Math.round((clamped - control.min) / control.step);
  const snapped = control.min + steps * control.step;
  return roundTo(
    Math.min(control.max, Math.max(control.min, snapped)),
    control.decimals,
  );
}

/**
 * Deterministic 12-hour coupled Infectious Disease, Sepsis & Antimicrobial PK/PD engine.
 * Models real-world bedside interactions:
 * - INF-01: Norepinephrine MAP vs Clindamycin 50S exotoxin suppression & pressor ischemia
 * - INF-02: Vancomycin AUC24/MIC (420–580) vs Balanced Crystalloid renal perfusion & edema
 * - INF-03: Extended-infusion beta-lactam fT>MIC vs daily dose neurotoxicity ceiling
 * - INF-04: Steroid-first lysis-edema control vs BBB closure blocking vancomycin CSF entry
 * - INF-05: IV Artesunate ring-stage clearance vs matched IV dextrose glycemic protection
 */
export function simulateInfectiousSepsisTelemetry(
  spec: InfectiousSepsisCaseSpec,
  rawPrimary: number,
  rawSecondary: number,
): InfectiousSepsisTelemetrySimulation {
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
  let clinicalIndexText = 'Monitoring';
  let extraHazard = false;

  if (spec.id === 'necrotizing_fasciitis_tss') {
    // Primary: IV Norepinephrine (0..0.60 ug/kg/min, opt 0.20)
    // Secondary: IV Clindamycin q8h (0..1200 mg, opt 900)
    const toxinSuppression = Math.min(1, secondaryControlValue / 900);
    const vasoplegiaDrag = (1 - toxinSuppression) * 14;
    const ischemiaPenalty =
      primaryControlValue > 0.35 ? (primaryControlValue - 0.35) * 6.5 : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(
        42,
        Math.min(
          98,
          50 +
            primaryControlValue * 85 +
            toxinSuppression * 8 -
            vasoplegiaDrag * 0.4,
        ),
      ),
      0,
    );
    // At opt (0.20, 900): 50 + 17 + 8 = 75 mmHg (target 65–82)

    predictedSecondaryMetric = roundTo(
      Math.max(
        0.7,
        Math.min(
          7.8,
          6.2 -
            Math.min(0.25, primaryControlValue) * 11.5 -
            toxinSuppression * 2.4 +
            ischemiaPenalty,
        ),
      ),
      1,
    );
    // At opt (0.20, 900): 6.2 - 2.3 - 2.4 = 1.5 mmol/L (target 0.8–2.2)

    clinicalIndexText =
      secondaryControlValue < 600
        ? 'EXOTOXIN STORM!'
        : primaryControlValue > 0.35
          ? 'PRESSOR ISCHEMIA!'
          : secondaryControlValue > 1050
            ? 'CLINDA OVERDOSE!'
            : predictedPrimaryMetric >= 65 &&
                predictedPrimaryMetric <= 82 &&
                predictedSecondaryMetric <= 2.2
              ? 'Toxin Blocked'
              : 'Vasoplegic Shock';
    extraHazard =
      secondaryControlValue < 600 ||
      secondaryControlValue > 1050 ||
      primaryControlValue > 0.35;
  } else if (spec.id === 'mrsa_endocarditis_sepsis') {
    // Primary: IV Vancomycin daily dose (10..60 mg/kg/d, opt 35)
    // Secondary: Balanced Crystalloid (0..50 mL/kg, opt 30)
    const renalStagnation =
      secondaryControlValue < 20 ? (20 - secondaryControlValue) * 3.5 : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(
        120,
        Math.min(790, 20 + primaryControlValue * 13.8 + renalStagnation),
      ),
      0,
    );
    // At opt (35, 30): 20 + 483 = 503 mg*h/L (target 420–580)

    const overloadDrop =
      secondaryControlValue > 35 ? (secondaryControlValue - 35) * 0.9 : 0;
    const bacteremiaPenalty =
      predictedPrimaryMetric < 420 ? (420 - predictedPrimaryMetric) * 0.035 : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(
        48,
        Math.min(
          88,
          54 +
            Math.min(35, secondaryControlValue) * 0.72 -
            overloadDrop -
            bacteremiaPenalty,
        ),
      ),
      0,
    );
    // At opt (35, 30): 54 + 21.6 = 76% (target 70–82%)

    clinicalIndexText =
      predictedPrimaryMetric > 600
        ? 'AKI · AUC > 600!'
        : secondaryControlValue > 40
          ? 'PULMONARY EDEMA!'
          : secondaryControlValue < 20
            ? 'PRERENAL SHOCK!'
            : predictedPrimaryMetric >= 420 && predictedSecondaryMetric >= 70
              ? 'AUC/MIC Optimal'
              : 'Sub-MIC MRSA!';
    extraHazard =
      predictedPrimaryMetric > 600 ||
      secondaryControlValue < 20 ||
      secondaryControlValue > 40;
  } else if (spec.id === 'mdr_pseudomonas_vap') {
    // Primary: Extended-infusion duration (0.5..4.0 h, opt 3.0)
    // Secondary: Meropenem daily dose (1.5..9.0 g/d, opt 6.0)
    predictedPrimaryMetric = roundTo(
      Math.max(
        24,
        Math.min(
          98,
          22 +
            primaryControlValue * 13.5 +
            Math.min(6.5, secondaryControlValue) * 4.2,
        ),
      ),
      0,
    );
    // At opt (3.0, 6.0): 22 + 40.5 + 25.2 = 88% (target 75–98%)

    const neurotoxPenalty =
      secondaryControlValue > 6.5 ? (secondaryControlValue - 6.5) * 28 : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(
        120,
        Math.min(
          350,
          148 +
            Math.max(0, predictedPrimaryMetric - 35) * 2.65 -
            neurotoxPenalty,
        ),
      ),
      0,
    );
    // At opt (3.0, 6.0): 148 + 53 * 2.65 = 288 mmHg (target 245–340)

    clinicalIndexText =
      secondaryControlValue > 6.5
        ? 'CNS NEUROTOXICITY!'
        : primaryControlValue < 2.5
          ? 'BOLUS ARC DROP!'
          : predictedPrimaryMetric >= 75 && predictedSecondaryMetric >= 245
            ? 'Extended fT>MIC'
            : 'MDR Regrowth!';
    extraHazard = primaryControlValue < 2.5 || secondaryControlValue > 6.5;
  } else if (spec.id === 'pneumococcal_meningitis') {
    // Primary: IV Dexamethasone q6h (0..20 mg, opt 10)
    // Secondary: Meningitic Ceftriaxone+Vanc intensity (40..140%, opt 100)
    const lysisSurge =
      secondaryControlValue >= 80 && primaryControlValue < 6
        ? (6 - primaryControlValue) * 1.45
        : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(
        8,
        Math.min(
          33,
          24 -
            Math.min(12, primaryControlValue) * 0.88 +
            lysisSurge -
            Math.max(0, secondaryControlValue - 40) * 0.03 +
            (primaryControlValue > 14 ? (primaryControlValue - 14) * 0.6 : 0),
        ),
      ),
      1,
    );
    // At opt (10, 100): 24 - 8.8 - 1.8 = 13.4 mmHg (target 10–18)

    const bbbClosurePenalty =
      primaryControlValue > 12 ? (primaryControlValue - 12) * 3.8 : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(
        15,
        Math.min(
          98,
          22 +
            Math.min(70, Math.max(0, secondaryControlValue - 40)) * 1.2 -
            bbbClosurePenalty,
        ),
      ),
      0,
    );
    // At opt (10, 100): 22 + 72 = 94% (target 82–98%)

    clinicalIndexText =
      lysisSurge > 0
        ? 'LYSIS ICP SURGE!'
        : primaryControlValue > 14
          ? 'BBB VANC BLOCK!'
          : secondaryControlValue > 120
            ? 'DRUG TOXICITY!'
            : predictedPrimaryMetric <= 18 && predictedSecondaryMetric >= 82
              ? 'CNS Sterilizing'
              : 'Active Meningitis';
    extraHazard =
      primaryControlValue < 6 ||
      primaryControlValue > 14 ||
      secondaryControlValue < 90 ||
      secondaryControlValue > 120;
  } else {
    // severe_falciparum_malaria
    // Primary: IV Artesunate (0.0..4.0 mg/kg, opt 2.4)
    // Secondary: IV Dextrose Maintenance (0..20 g/h, opt 10)
    predictedPrimaryMetric = roundTo(
      Math.max(
        0.4,
        Math.min(14.5, 12.0 * Math.exp(-0.88 * primaryControlValue)),
      ),
      1,
    );
    // At opt (2.4, 10): 1.4% (target 0.4–2.4%)

    const parasiteGlucoseDrain = predictedPrimaryMetric * 1.4;

    predictedSecondaryMetric = roundTo(
      Math.max(
        38,
        Math.min(
          235,
          58 +
            secondaryControlValue * 6.8 +
            (12.0 - predictedPrimaryMetric) * 1.15 -
            parasiteGlucoseDrain * 0.4,
        ),
      ),
      0,
    );
    // At opt (2.4, 10): 58 + 68 + 12.2 - 0.8 = 137 mg/dL (target 95–155)

    clinicalIndexText =
      predictedSecondaryMetric < 80
        ? 'HYPOGLYCEMIA!'
        : primaryControlValue > 3.2
          ? 'HIGH PADH RISK!'
          : predictedPrimaryMetric <= 2.4 &&
              predictedSecondaryMetric >= 95 &&
              predictedSecondaryMetric <= 155
            ? 'Rings Cleared'
            : 'Sequestration Risk!';
    extraHazard =
      primaryControlValue < 2.0 ||
      primaryControlValue > 3.2 ||
      secondaryControlValue < 6 ||
      secondaryControlValue > 14;
  }

  let primaryZone: InfPrimaryZone = 'target';
  if (predictedPrimaryMetric < spec.titration.targetPrimaryMin) {
    primaryZone = 'low_hazard';
  } else if (predictedPrimaryMetric > spec.titration.targetPrimaryMax) {
    primaryZone = 'high_hazard';
  }

  let secondaryZone: InfSecondaryZone = 'target';
  if (predictedSecondaryMetric < spec.titration.targetSecondaryMin) {
    secondaryZone = 'low_hazard';
  } else if (predictedSecondaryMetric > spec.titration.targetSecondaryMax) {
    secondaryZone = 'high_hazard';
  }

  const isWithinSafeWindow =
    primaryZone === 'target' && secondaryZone === 'target' && !extraHazard;
  const organUnstable = !isWithinSafeWindow;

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
    organUnstable,
    isWithinSafeWindow,
    precisionPercent,
    primaryPoints,
    secondaryPoints,
  };
}

export function openInfectiousSepsisCase(
  state: ClinicalInfectiousSepsisState,
  caseId: InfectiousSepsisCaseId,
): ClinicalInfectiousSepsisState {
  const spec = getInfectiousSepsisCaseSpec(caseId);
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

export function submitInfectiousSepsisInterpretation(
  state: ClinicalInfectiousSepsisState,
  optionId: string,
): ClinicalInfectiousSepsisState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getInfectiousSepsisCaseSpec(run.caseId);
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

export function submitInfectiousSepsisStrategy(
  state: ClinicalInfectiousSepsisState,
  optionId: string,
): ClinicalInfectiousSepsisState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getInfectiousSepsisCaseSpec(run.caseId);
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

export function setInfectiousSepsisPrimary(
  state: ClinicalInfectiousSepsisState,
  rawValue: number,
): ClinicalInfectiousSepsisState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getInfectiousSepsisCaseSpec(run.caseId);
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

export function setInfectiousSepsisSecondary(
  state: ClinicalInfectiousSepsisState,
  rawValue: number,
): ClinicalInfectiousSepsisState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getInfectiousSepsisCaseSpec(run.caseId);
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

export function selectInfectiousSepsisReassessment(
  state: ClinicalInfectiousSepsisState,
  optionId: string,
): ClinicalInfectiousSepsisState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getInfectiousSepsisCaseSpec(run.caseId);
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

export function submitInfectiousSepsisStabilization(
  state: ClinicalInfectiousSepsisState,
): ClinicalInfectiousSepsisState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }

  const spec = getInfectiousSepsisCaseSpec(run.caseId);
  const sim = simulateInfectiousSepsisTelemetry(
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
          'هر دو کانال عفونی و سپسیس در محدوده ایمن تثبیت شدند! پیش از ثبت نهایی، پروتکل استوارشیپ و پیگیری بالینی را نیز انتخاب کنید.',
        feedbackEn:
          'Both infectious disease and sepsis telemetry channels are inside the safe window! Select the stewardship follow-up protocol before confirming.',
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
  const stewardshipPrecisionPercent = Math.max(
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
    Math.round(stewardshipPrecisionPercent * 1.4) +
    timeBonus -
    totalMistakes * 65;
  const score = Math.max(250, Math.min(1000, rawScore));

  let stars: 1 | 2 | 3 = 1;
  if (totalMistakes === 0 && stewardshipPrecisionPercent >= 85) {
    stars = 3;
  } else if (totalMistakes <= 2 && interpretationAccuracyPercent >= 70) {
    stars = 2;
  }

  const result: InfectiousSepsisCaseResult = {
    caseId: run.caseId,
    score,
    stars,
    diagnosticMistakes: run.diagnosticMistakes,
    titrationMistakes: run.titrationMistakes,
    interpretationAccuracyPercent,
    stewardshipPrecisionPercent,
    finalPrimaryValue: sim.predictedPrimaryMetric,
    finalPrimaryLabel: spec.titration.primaryMetricShort,
    finalPrimaryUnit: spec.titration.primaryMetricUnit,
    finalSecondaryValue: sim.predictedSecondaryMetric,
    finalSecondaryLabel: spec.titration.secondaryMetricShort,
    finalSecondaryUnit: spec.titration.secondaryMetricUnit,
    elapsedSeconds: run.elapsedSeconds,
  };

  const prevBest = state.caseResults[run.caseId];
  const mergedBest: InfectiousSepsisCaseResult =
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

export function tickInfectiousSepsisCase(
  state: ClinicalInfectiousSepsisState,
  deltaSeconds: number,
): ClinicalInfectiousSepsisState {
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

export function returnToInfectiousSepsisHub(
  state: ClinicalInfectiousSepsisState,
): ClinicalInfectiousSepsisState {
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

export function openInfectiousSepsisCompleteView(
  state: ClinicalInfectiousSepsisState,
): ClinicalInfectiousSepsisState {
  const summary = computeClinicalInfectiousSepsisSummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalInfectiousSepsisSummary(
  state: ClinicalInfectiousSepsisState,
): ClinicalInfectiousSepsisSummary {
  const totalCases = INFECTIOUS_SEPSIS_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let stewardPrecSum = 0;

  for (const id of INFECTIOUS_SEPSIS_CASE_IDS) {
    const res = state.caseResults[id];
    if (res) {
      completedCount += 1;
      totalStars += res.stars;
      totalScore += res.score;
      interpAccSum += res.interpretationAccuracyPercent;
      stewardPrecSum += res.stewardshipPrecisionPercent;
    }
  }

  const averageInterpretationAccuracy =
    completedCount > 0 ? Math.round(interpAccSum / completedCount) : 0;
  const averageStewardshipPrecision =
    completedCount > 0 ? Math.round(stewardPrecSum / completedCount) : 0;
  const isComplete = completedCount === totalCases;

  let rank: InfectiousSepsisRank = 'id_intern';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'chief_infectious_disease';
  } else if (isComplete && totalStars >= 11) {
    rank = 'sepsis_specialist';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'stewardship_fellow';
  }

  return {
    completedCount,
    totalCases,
    isComplete,
    totalStars,
    maxStars,
    totalScore,
    averageInterpretationAccuracy,
    averageStewardshipPrecision,
    rank,
  };
}
