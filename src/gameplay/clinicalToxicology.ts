import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const TOXICOLOGY_CASE_IDS = [
  'organophosphate_cholinergic',
  'tca_sodium_channel_toxicity',
  'ccb_refractory_shock',
  'methanol_toxic_alcohol',
  'methemoglobinemia_cyanosis',
] as const;

export type ToxicologyCaseId = (typeof TOXICOLOGY_CASE_IDS)[number];

export type ToxicologyCategory =
  | 'neuro_toxidrome'
  | 'cardio_toxidrome'
  | 'metabolic_toxidrome';

export type ToxicologyFilterCategory = 'all' | ToxicologyCategory;

export type ToxicologyView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type ToxicologyStep =
  | 'interpretation'
  | 'strategy'
  | 'stabilization';

export type ToxPrimaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type ToxSecondaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type ToxicologyRank =
  | 'toxicology_intern'
  | 'poison_control_fellow'
  | 'clinical_toxicologist'
  | 'chief_toxicologist';

export interface ToxicologyTelemetryMetric {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface ToxicologyOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface ToxicologyControlSpec {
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

export interface ToxicologyTitrationSpec {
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
  primaryControl: ToxicologyControlSpec;
  secondaryControl: ToxicologyControlSpec;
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

export interface ToxicologyCaseSpec {
  id: ToxicologyCaseId;
  code: string;
  index: number;
  category: ToxicologyCategory;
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
  telemetryValues: readonly ToxicologyTelemetryMetric[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly ToxicologyOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly ToxicologyOptionSpec[];
  titration: ToxicologyTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly ToxicologyOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActiveToxicologyRun {
  caseId: ToxicologyCaseId;
  step: ToxicologyStep;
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

export interface ToxicologyCaseResult {
  caseId: ToxicologyCaseId;
  score: number;
  stars: 1 | 2 | 3;
  diagnosticMistakes: number;
  titrationMistakes: number;
  interpretationAccuracyPercent: number;
  toxPrecisionPercent: number;
  finalPrimaryValue: number;
  finalPrimaryLabel: string;
  finalPrimaryUnit: string;
  finalSecondaryValue: number;
  finalSecondaryLabel: string;
  finalSecondaryUnit: string;
  elapsedSeconds: number;
}

export interface ClinicalToxicologyState {
  view: ToxicologyView;
  activeCaseId: ToxicologyCaseId | null;
  activeRun: ActiveToxicologyRun | null;
  lastResult: ToxicologyCaseResult | null;
  caseResults: Partial<Record<ToxicologyCaseId, ToxicologyCaseResult>>;
}

export interface ClinicalToxicologySummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageToxPrecision: number;
  rank: ToxicologyRank;
}

export interface ToxicologyTelemetrySimulation {
  primaryControlValue: number;
  secondaryControlValue: number;
  predictedPrimaryMetric: number;
  predictedSecondaryMetric: number;
  clinicalIndexText: string;
  primaryZone: ToxPrimaryZone;
  secondaryZone: ToxSecondaryZone;
  extraHazard: boolean;
  organUnstable: boolean;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  primaryPoints: readonly { h: number; value: number }[];
  secondaryPoints: readonly { h: number; value: number }[];
}

export const TOXICOLOGY_CASES: Record<ToxicologyCaseId, ToxicologyCaseSpec> = {
  organophosphate_cholinergic: {
    id: 'organophosphate_cholinergic',
    code: 'TOX-01',
    index: 0,
    category: 'neuro_toxidrome',
    primarySystem: 'nervous',
    targetAnatomyId: 'synapse_neurotransmitters',
    targetScale: 'micro',
    titleFa: 'مسمومیت ارگانوفسفره و طوفان کولینرژیک (SpO₂ 84% · برونکوره شدید)',
    titleEn: 'Organophosphate Cholinergic Crisis (DUMBELS · SpO₂ 84%, Bronchorrhea)',
    subtitleFa: 'تیتر آتروپین برای خشک کردن ترشحات ریه + پرالیدوکسیم (2-PAM) پیش از پیری آنزیم',
    subtitleEn: 'Titrate Atropine to Clear Bronchorrhea + Early Pralidoxime (2-PAM) Before Aging',
    patientProfileFa:
      'کشاورز ۴۱ ساله · پاشش سم حشره‌کش · مردمک ته‌سنجاقی · برونکوره و فاسیکولاسیون · HR 46',
    patientProfileEn:
      '41-year-old Farmer · Pesticide Exposure · Pinpoint Pupils · Bronchorrhea & Fasciculations · HR 46',
    clinicalSummaryFa:
      'کشاورز ۴۱ ساله پس از تماس شدید پوستی و استنشاقی با سم ارگانوفسفره با تعریق فراوان، ترشحات حجیم برونشی (برونکوره)، ویزینگ، برادی‌کاردی ۴۶، مردمک‌های ۱ میلی‌متری، فاسیکولاسیون عضلانی و SpO₂ برابر ۸۴٪ به اورژانس منتقل شده است. فعالیت استیل‌کولین‌استراز RBC تنها ۱۸٪ است.',
    clinicalSummaryEn:
      '41-year-old farmer exposed to agricultural organophosphate presents with profuse diaphoresis, copious frothy bronchorrhea, diffuse wheezing, HR 46 bpm, 1 mm pinpoint pupils, diffuse muscle fasciculations, and SpO₂ 84%. RBC acetylcholinesterase activity is depressed to 18%.',
    telemetryValues: [
      {
        id: 'spo2',
        labelFa: 'اشباع اکسیژن (SpO₂)',
        labelEn: 'Pulse Ox (SpO₂)',
        value: '84',
        unit: '%',
        reference: '94–100',
        status: 'critical',
      },
      {
        id: 'ache',
        labelFa: 'فعالیت AChE',
        labelEn: 'RBC AChE Activity',
        value: '18',
        unit: '%',
        reference: '80–100',
        status: 'critical',
      },
      {
        id: 'hr',
        labelFa: 'ضربان قلب (HR)',
        labelEn: 'Heart Rate',
        value: '46',
        unit: 'bpm',
        reference: '60–100',
        status: 'caution',
      },
      {
        id: 'pupils',
        labelFa: 'قطر مردمک',
        labelEn: 'Pupil Size',
        value: '1.0',
        unit: 'mm',
        reference: '2.5–4.5',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'در بحران کولینرژیک ناشی از ارگانوفسفره، مهم‌ترین شاخص بالینی هدف برای تیتر دوز آتروپین چیست و چرا آتروپین به‌تنهایی برای ضعف دیافراگم کافی نیست؟',
    interpretationPromptEn:
      'In acute organophosphate poisoning, what is the true clinical endpoint for atropine titration, and why can atropine alone not reverse diaphragmatic paralysis?',
    interpretationOptions: [
      {
        id: 'dry_secretions_muscarinic_only_need_2pam',
        isCorrect: true,
        labelFa:
          'هدف آتروپین خشک شدن ترشحات ریوی و بهبود اکسیژن‌رسانی (نه گشاد شدن مردمک) است؛ آتروپین فقط گیرنده‌های موسکارینی را مهار می‌کند و برای رفع فلج نیکوتینی عضلات تنفسی، پرالیدوکسیم (2-PAM) ضروری است',
        labelEn:
          'Atropine is titrated to clear lung secretions and restore oxygenation—NOT pupil dilation; atropine only blocks muscarinic receptors, so pralidoxime (2-PAM) is required to rescue nicotinic neuromuscular paralysis',
        rationaleFa:
          'دقیق است! «خفگی در ترشحات برونشی» نخستین عامل مرگ فوری است (درمان با آتروپین)، اما فاسیکولاسیون و فلج نیکوتینی دیافراگم تنها با احیای آنزیم AChE توسط 2-PAM برطرف می‌شود.',
        rationaleEn:
          'Exact! Drowning in bronchorrhea kills first (reversed by atropine), while nicotinic fasciculations and respiratory muscle paralysis require early 2-PAM reactivation of AChE.',
      },
      {
        id: 'titrate_atropine_until_pupils_8mm_only',
        isCorrect: false,
        labelFa:
          'آتروپین را باید آن‌قدر بالا برد تا مردمک‌ها به ۸ میلی‌متر برسند و دیگر نیازی به پرالیدوکسیم (2-PAM) نیست',
        labelEn:
          'Escalate atropine solely until pupils dilate to 8 mm and omit pralidoxime (2-PAM)',
        rationaleFa:
          'تکیه بر قطر مردمک باعث مسمومیت شدید آنتی‌کولینرژیک و دلیریوم می‌شود، و حذف 2-PAM بیمار را در معرض فلج تنفسی نیکوتینی و «پیری دائمی» آنزیم قرار می‌دهد.',
        rationaleEn:
          'Chasing pupil dilation causes severe anticholinergic delirium/tachycardia, while omitting 2-PAM leaves nicotinic paralysis unchecked and allows irreversible AChE aging.',
      },
      {
        id: 'succinylcholine_rsi_without_atropine',
        isCorrect: false,
        labelFa:
          'ابتدا باید بدون آتروپین، بیمار را با سوکسینیل‌کولین لوله‌گذاری کرد تا فاسیکولاسیون‌ها متوقف شود',
        labelEn:
          'Intubate immediately with succinylcholine before atropine to halt fasciculations',
        rationaleFa:
          'سوکسینیل‌کولین توسط کولین‌استراز پلاسما متابولیزه می‌شود و در مسمومیت ارگانوفسفره باعث فلج بسیار طولانی‌مدت می‌شود؛ همچنین لوله‌گذاری در هیپوکسی بدون خشک کردن ریه خطر ایست قلبی دارد.',
        rationaleEn:
          'Succinylcholine is degraded by butyrylcholinesterase and causes prolonged paralysis in organophosphate toxicity; oxygenate and atropinize first.',
      },
    ],
    strategyPromptFa:
      'کدام پروتکل فوری بیشترین ایمنی را هم برای کادر درمان و هم برای نجات بیمار در مسمومیت ارگانوفسفره تضمین می‌کند؟',
    strategyPromptEn:
      'Select the definitive emergency toxicology bundle protecting both staff and patient in acute organophosphate poisoning:',
    strategyOptions: [
      {
        id: 'ppe_decon_atropine_doubling_2pam_benzo',
        isCorrect: true,
        labelFa:
          'پوشش حفاظتی (PPE) و آلودگی‌زدایی فوری لباس و پوست + دوزهای دوبرارونده آتروپین وریدی تا خشک شدن ریه + انفوزیون زودهنگام پرالیدوکسیم (2-PAM) + بنزودیازپین در صورت تشنج',
        labelEn:
          'Staff PPE & immediate clothing/skin decontamination + escalating IV atropine to dry lung secretions + early IV pralidoxime (2-PAM) + benzodiazepines for seizures/agitation',
        rationaleFa:
          'انتخاب طلایی! آلودگی‌زدایی از جذب مداوم پوستی و مسمومیت ثانویه پرسنل جلوگیری می‌کند، آتروپین راه هوایی را نجات می‌دهد و 2-PAM پیش از پیری آنزیم، AChE را آزاد می‌کند.',
        rationaleEn:
          'Gold standard! Decontamination stops ongoing dermal absorption and secondary staff exposure, atropine clears bronchorrhea, and early 2-PAM regenerates AChE before aging.',
      },
      {
        id: 'physostigmine_plus_beta_blocker',
        isCorrect: false,
        labelFa:
          'تزریق فیزوستیگمین وریدی و بتابلوکر برای کنترل ترشحات و فاسیکولاسیون',
        labelEn:
          'Administer IV physostigmine plus a beta-blocker to calm secretions and tremor',
        rationaleFa:
          'فیزوستیگمین خودش مهارکننده کولین‌استراز است و طوفان کولینرژیک را فاجعه‌بارتر می‌کند! بتابلوکر نیز برادی‌کاردی و برونکواسپاسم را تشدید می‌نماید.',
        rationaleEn:
          'Physostigmine is itself a cholinesterase inhibitor and catastrophically worsens cholinergic toxicity; beta-blockers worsen bradycardia and bronchospasm.',
      },
      {
        id: 'activated_charcoal_only_watchful_waiting',
        isCorrect: false,
        labelFa:
          'صرفاً تجویز زغال فعال خوراکی و پایش بدون پادزهر وریدی در ۶ ساعت اول',
        labelEn:
          'Give oral activated charcoal alone and observe for 6 hours before antidotes',
        rationaleFa:
          'در بیمار با SpO₂ 84% و برونکوره فعال، تأخیر در آتروپین به ایست تنفسی ظرف چند دقیقه منجر می‌شود و زغال فعال خوراکی در راه هوایی ناامن خطر آسپیراسیون کشنده دارد.',
        rationaleEn:
          'Withholding atropine at SpO₂ 84% leads to rapid respiratory arrest, and oral charcoal risks fatal aspiration with an unprotected airway.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان آتروپین وریدی (موسکارینی) و پرالیدوکسیم 2-PAM (احیای نیکوتینی AChE)',
      modeLabelEn:
        'Dual Antidote Titration: IV Atropine (Muscarinic) & Pralidoxime 2-PAM (Nicotinic AChE)',
      primaryMetricLabelFa: 'اکسیژن‌رسانی ۱۲h (SpO₂)',
      primaryMetricLabelEn: '12h Oxygenation (SpO₂)',
      primaryMetricShort: 'SpO₂',
      primaryMetricUnit: '%',
      primaryMetricDecimals: 0,
      primaryAxisMin: 75,
      primaryAxisMax: 100,
      primaryAxisMid: 88,
      baselinePrimaryMetric: 84,
      secondaryMetricLabelFa: 'احیای آنزیم AChE',
      secondaryMetricLabelEn: '12h AChE Reactivation',
      secondaryMetricShort: 'AChE',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 10,
      secondaryAxisMax: 100,
      secondaryAxisMid: 55,
      baselineSecondaryMetric: 18,
      clinicalIndexLabelFa: 'وضعیت سیناپس کولینرژیک',
      clinicalIndexLabelEn: 'Cholinergic Synapse',
      primaryControl: {
        labelFa: 'دوز تجمعی آتروپین وریدی',
        labelEn: 'Cumulative IV Atropine',
        unit: 'mg',
        min: 0,
        max: 20,
        step: 1,
        initial: 0,
        targetMin: 6,
        targetMax: 12,
        optimal: 8,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'انفوزیون پرالیدوکسیم (2-PAM)',
        labelEn: 'IV Pralidoxime (2-PAM)',
        unit: 'mg/h',
        min: 0,
        max: 1000,
        step: 100,
        initial: 0,
        targetMin: 500,
        targetMax: 700,
        optimal: 600,
        decimals: 0,
      },
      targetPrimaryMin: 94,
      targetPrimaryMax: 99,
      targetSecondaryMin: 65,
      targetSecondaryMax: 90,
      targetGoalFa:
        'تنظیم آتروپین (6–12 mg) برای خشک کردن برونکوره (SpO₂ 94–99%) بدون دلیریوم آنتی‌کولینرژیک + انفوزیون 2-PAM (500–700 mg/h) برای احیای AChE به ۶۵–۹۰٪',
      targetGoalEn:
        'Titrate IV atropine (6–12 mg) to clear bronchorrhea (SpO₂ 94–99%) without anticholinergic delirium, plus 2-PAM (500–700 mg/h) to restore AChE to 65–90%',
      lowPrimaryNoteFa:
        'برونکوره و هیپوکسی فعال (SpO₂ < 94%)! دوز آتروپین ناکافی است و ترشحات موسکارینی همچنان آلوئول‌ها را پر کرده‌اند؛ آتروپین را افزایش دهید.',
      lowPrimaryNoteEn:
        'Active bronchorrhea & hypoxia (SpO₂ < 94%)! Atropine is under-dosed—escalate IV atropine until lung fields dry and oxygenation recovers.',
      targetNoteFa:
        'مهار طلایی طوفان کولینرژیک! ترشحات ریوی خشک شده، اکسیژن‌رسانی پایدار است و پرالیدوکسیم فعالیت استیل‌کولین‌استراز نیکوتینی را احیا کرده است.',
      targetNoteEn:
        'Optimal cholinergic rescue! Lungs are dry with stable SpO₂, and early 2-PAM has reactivated AChE to reverse nicotinic diaphragmatic weakness.',
      highPrimaryNoteFa:
        'اشباع اکسیژن کامل است اما مراقب دوز افراطی آتروپین و تاکی‌کاردی/دلیریوم آنتی‌کولینرژیک باشید.',
      highPrimaryNoteEn:
        'Oxygenation is high, but monitor closely against excessive atropine toxicity.',
      lowSecondaryNoteFa:
        'فلج نیکوتینی و خطر پیری آنزیم (AChE < 65%)! حتی اگر آتروپین ریه را خشک کند، بدون 2-PAM (500–700 mg/h) ضعف دیافراگم و فاسیکولاسیون ادامه می‌یابد.',
      lowSecondaryNoteEn:
        'Nicotinic paralysis & AChE aging risk (AChE < 65%)! Atropine cannot fix diaphragmatic weakness—titrate IV 2-PAM into 500–700 mg/h.',
      highSecondaryNoteFa:
        'احیای آنزیم کامل است؛ از نرخ انفوزیون افراطی پرالیدوکسیم (> 800 mg/h) که لارنگواسپاسم و هیپرتانسیون می‌دهد بپرهیزید.',
      highSecondaryNoteEn:
        'Enzyme activity recovered; avoid excessive 2-PAM infusion rates (> 800 mg/h) that risk laryngospasm and hypertension.',
      extraHazardNoteFa:
        'هشدار سمیت پادزهر! آتروپین بالای ۱۴ mg باعث دلیریوم آنتی‌کولینرژیک و تاکی‌کاردی شدید، و 2-PAM بالای ۸۰۰ mg/h باعث لارنگواسپاسم/هیپرتانسیون می‌شود؛ هر دو دوز را به بازه هدف بازگردانید.',
      extraHazardNoteEn:
        'Antidote toxicity warning! Atropine > 14 mg precipitates anticholinergic delirium/tachycardia, while 2-PAM > 800 mg/h risks laryngospasm/hypertension—bring both into target range.',
    },
    reassessmentPromptFa:
      'پس از تثبیت اولیه در ۱۲ ساعت اول، چرا بیمار مسموم با ارگانوفسفره باید دست‌کم ۲۴ تا ۴۸ ساعت پس از بهبودی اولیه همچنان در ICU پایش شود؟',
    reassessmentPromptEn:
      'After initial stabilization in the first 12 hours, why must organophosphate poisoning patients remain under close ICU monitoring for 24–48+ hours?',
    reassessmentOptions: [
      {
        id: 'intermediate_syndrome_and_lipophilic_redistribution',
        isCorrect: true,
        labelFa:
          'به دلیل خطر «سندرم بینابینی» (ضعف تأخیری عضلات پروگزیمال و دیافراگم ۲۴–۹۶ ساعت بعد) و بازآزادسازی تدریجی سموم محلول در چربی از بافت آدیپوز',
        labelEn:
          'Risk of Intermediate Syndrome (delayed proximal/diaphragmatic respiratory paralysis at 24–96h) and prolonged redistribution of lipophilic organophosphates from adipose stores',
        rationaleFa:
          'دقیق است! بسیاری از ارگانوفسفره‌های محلول در چربی طی روزها از چربی بدن آزاد می‌شوند و سندرم بینابینی می‌تواند ناگهان نیاز به حمایت تنفسی ایجاد کند.',
        rationaleEn:
          'Correct! Lipophilic organophosphates leach from fat stores over days, and Intermediate Syndrome can cause abrupt delayed respiratory failure.',
      },
      {
        id: 'discharge_immediately_once_spo2_hits_95',
        isCorrect: false,
        labelFa:
          'به‌محض رسیدن SpO₂ به ۹۵٪ می‌توان آتروپین را ناگهان قطع و بیمار را همان روز ترخیص کرد',
        labelEn:
          'Abruptly stop atropine and discharge home the same day once SpO₂ reaches 95%',
        rationaleFa:
          'قطع ناگهانی آتروپین و ترخیص زودهنگام باعث بازگشت مرگبار برونکوره و نارسایی تنفسی تأخیری در منزل می‌شود.',
        rationaleEn:
          'Abruptly stopping atropine risks fulminant recurrent bronchorrhea and respiratory arrest after discharge.',
      },
      {
        id: 'start_oral_donepezil_to_rebuild_synapses',
        isCorrect: false,
        labelFa:
          'شروع دونپزیل خوراکی برای بازسازی سریع‌تر گیرنده‌های استیل‌کولین مغز',
        labelEn:
          'Start oral donepezil to accelerate cerebral acetylcholine receptor recovery',
        rationaleFa:
          'دونپزیل خود مهارکننده استیل‌کولین‌استراز است و مسمومیت کولینرژیک را دوباره شعله‌ور می‌سازد.',
        rationaleEn:
          'Donepezil is a cholinesterase inhibitor and directly worsens cholinergic toxicity.',
      },
    ],
    pearlFa:
      'قانون طلایی ارگانوفسفره: «آتروپین برای خشک کردن ریه (نه گشاد کردن مردمک)» و «پرالیدوکسیم (2-PAM) زودهنگام برای نجات دیافراگم پیش از پیری آنزیم AChE»؛ ایمنی پرسنل و آلودگی‌زدایی در اولویت نخست است.',
    pearlEn:
      'Organophosphate golden rule: titrate atropine to dry lung secretions (never pupil size) and give early pralidoxime (2-PAM) before AChE aging to save the diaphragm.',
  },

  tca_sodium_channel_toxicity: {
    id: 'tca_sodium_channel_toxicity',
    code: 'TOX-02',
    index: 1,
    category: 'cardio_toxidrome',
    primarySystem: 'circulatory',
    targetAnatomyId: 'left_ventricle',
    targetScale: 'meso',
    titleFa: 'مسمومیت ضدافسردگی سه‌حلقه‌ای (TCA · QRS 156 ms و موج R در aVR)',
    titleEn: 'Tricyclic Antidepressant (TCA) Na⁺-Channel Toxicity (QRS 156 ms, R in aVR)',
    subtitleFa: 'بی‌کربنات سدیم هایپرتونیک (بار سدیم + آلکالینیزاسیون) · پرهیز از کلاس Ia/Ic و فلومازنیل',
    subtitleEn: 'Hypertonic Sodium Bicarbonate (Na⁺ Load + pH 7.48–7.55) · Avoid Procainamide & Flumazenil',
    patientProfileFa:
      'بیمار ۲۹ ساله · مصرف عمدی آمی‌تریپتیلین · خواب‌آلود و پوست خشک · QRS 156 ms · pH 7.26',
    patientProfileEn:
      '29-year-old · Amitriptyline Overdose · Somnolent & Dry Skin · QRS 156 ms · pH 7.26',
    clinicalSummaryFa:
      'بیمار ۲۹ ساله ۲ ساعت پس از مصرف مقدار زیاد قرص آمی‌تریپتیلین با گیجی، تاکی‌کاردی سینوسی ۱۳۴، فشار خون ۸۶/۵۲، خشکی مخاط و مردمک‌های گشاد مراجعه کرده است. نوار قلب کمپلکس QRS پهن به عرض ۱۵۶ میلی‌ثانیه و موج R برجسته ۵ میلی‌متری در لید aVR نشان می‌دهد و گاز خون شریانی pH برابر ۷٫۲۶ دارد.',
    clinicalSummaryEn:
      '29-year-old arrives 2 hours after massive amitriptyline ingestion with somnolence, sinus tachycardia 134 bpm, BP 86/52 mmHg, dry flushed skin, and dilated pupils. ECG shows markedly widened QRS 156 ms with a 5 mm terminal R wave in lead aVR; arterial pH is 7.26.',
    telemetryValues: [
      {
        id: 'qrs',
        labelFa: 'عرض کمپلکس QRS',
        labelEn: 'ECG QRS Width',
        value: '156',
        unit: 'ms',
        reference: '< 100',
        status: 'critical',
      },
      {
        id: 'ph',
        labelFa: 'اسیدیته شریانی (pH)',
        labelEn: 'Arterial pH',
        value: '7.26',
        unit: '',
        reference: '7.35–7.45',
        status: 'critical',
      },
      {
        id: 'ravr',
        labelFa: 'موج R در aVR',
        labelEn: 'Terminal R in aVR',
        value: '5.0',
        unit: 'mm',
        reference: '< 3.0',
        status: 'critical',
      },
      {
        id: 'bp',
        labelFa: 'فشار خون',
        labelEn: 'Blood Pressure',
        value: '86/52',
        unit: 'mmHg',
        reference: '110/70',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا QRS بالای ۱۰۰ میلی‌ثانیه و pH 7.26 در مسمومیت TCA یک هشدار قرمز فوری است و بی‌کربنات سدیم (NaHCO₃) با چه مکانیسم دوگانه‌ای قلب را نجات می‌دهد؟',
    interpretationPromptEn:
      'Why are QRS > 100 ms and pH 7.26 immediate red flags in TCA overdose, and by what dual mechanism does hypertonic sodium bicarbonate (NaHCO₃) rescue the myocardium?',
    interpretationOptions: [
      {
        id: 'na_load_overcomes_block_alkalosis_binds_tca',
        isCorrect: true,
        labelFa:
          'اسیدمی باعث افزایش شکل آزاد و فعال TCA می‌شود که کانال‌های سریع سدیم میوکارد را قفل کرده و آریتمی بطنی و تشنج می‌دهد؛ NaHCO₃ هم با «بار سدیم بالا» بر انسداد کانال سدیم غلبه می‌کند و هم با «قلیایی کردن خون (pH 7.48–7.55)» اتصال TCA به پروتئین پلاسما را بالا می‌برد',
        labelEn:
          'Acidemia increases unbound active TCA that blocks cardiac fast Na⁺ channels (risking VT/VF & seizures); hypertonic NaHCO₃ both supplies a high extracellular Na⁺ gradient to overcome channel blockade and alkalinizes serum (pH 7.48–7.55) to boost TCA protein binding',
        rationaleFa:
          'دقیق است! هر دو اثر ضروری‌اند: به همین دلیل صرفاً هیپرونتیلاسیون بدون بار سدیم کافی، انسداد کانال سدیم میوکارد را به‌طور کامل باز نمی‌کند.',
        rationaleEn:
          'Exact! Both extracellular sodium loading and serum alkalinization work synergistically—hyperventilation alone without Na⁺ loading cannot fully narrow the QRS.',
      },
      {
        id: 'tca_blocks_potassium_give_procainamide',
        isCorrect: false,
        labelFa:
          'پهن شدن QRS ناشی از کمبود پتاسیم است و بهترین دارو برای باریک کردن QRS تزریق پروکائین‌آمید (کلاس Ia) است',
        labelEn:
          'QRS widening reflects hypokalemia and should be treated immediately with IV procainamide (Class Ia)',
        rationaleFa:
          'خطای مرگبار! داروهای کلاس Ia و Ic (پروکائین‌آمید، فلکاینید) خودشان مهارکننده کانال سدیم هستند و QRS را پهن‌تر کرده و فیبریلاسیون بطنی ایجاد می‌کنند.',
        rationaleEn:
          'Lethal error! Class Ia/Ic antiarrhythmics (procainamide, flecainide) are sodium-channel blockers that synergize with TCA to trigger fatal ventricular fibrillation.',
      },
      {
        id: 'give_flumazenil_and_physostigmine_for_somnolence',
        isCorrect: false,
        labelFa:
          'برای بیدار کردن بیمار و رفع علائم آنتی‌کولینرژیک باید فوراً فلومازنیل و فیزوستیگمین تزریق کرد',
        labelEn:
          'Administer IV flumazenil and physostigmine immediately to reverse sedation and anticholinergic signs',
        rationaleFa:
          'هر دو در مسمومیت TCA به‌شدت ممنوع هستند! فلومازنیل آستانه تشنج را می‌شکند و تشنج مقاوم ایجاد می‌کند، و فیزوستیگمین در QRS پهن باعث آسیستولی و ایست قلبی می‌شود.',
        rationaleEn:
          'Both are strictly contraindicated in TCA overdose! Flumazenil precipitates refractory status epilepticus, and physostigmine triggers asystole.',
      },
    ],
    strategyPromptFa:
      'کدام پروتکل فوری برای تثبیت این بیمار مسموم با آمی‌تریپتیلین و QRS 156 ms انتخاب طلایی است؟',
    strategyPromptEn:
      'Select the definitive acute CCU/Toxicology protocol for amitriptyline overdose with QRS 156 ms and pH 7.26:',
    strategyOptions: [
      {
        id: 'nahco3_bolus_infusion_controlled_vent_benzo_norepi',
        isCorrect: true,
        labelFa:
          'بولوس‌های وریدی بی‌کربنات سدیم هایپرتونیک (۱–۲ mEq/kg) و سپس انفوزیون تا باریک شدن QRS + حمایت تنفسی هدفمند بدون هیپرونتیلاسیون افراطی (هدف pH 7.48–7.55) + بنزودیازپین در صورت تشنج + نوراپی‌نفرین برای افت فشار مقاوم',
        labelEn:
          'IV hypertonic NaHCO₃ boluses (1–2 mEq/kg) then infusion to narrow QRS + controlled ventilation (target pH 7.48–7.55 without extreme alkalemia) + benzodiazepines for seizures + norepinephrine for refractory hypotension',
        rationaleFa:
          'انتخاب طلایی! NaHCO₃ سریعاً هدایت بطنی را بازیابی می‌کند، پایش دقیق pH مانع آلکالوز شدید (> 7.55) می‌شود و در صورت تداوم افت فشار یا آریتمی مقاوم می‌توان از امولسیون چربی (Intralipid) و لیدوکائین بهره برد.',
        rationaleEn:
          'Gold standard! Hypertonic NaHCO₃ rapidly restores fast Na⁺ conduction while capping pH ≤ 7.55 avoids severe alkalemia; norepinephrine and benzodiazepines protect perfusion and the brain.',
      },
      {
        id: 'amiodarone_infusion_plus_sodium_restriction',
        isCorrect: false,
        labelFa:
          'انفوزیون آمیودارون برای پیشگیری از آریتمی و محدودیت سدیم جهت جلوگیری از ادم',
        labelEn:
          'Start IV amiodarone prophylaxis and strict sodium restriction to prevent edema',
        rationaleFa:
          'آمیودارون فاصله QT و انسداد هدایتی را بدتر می‌کند و محدودیت سدیم دقیقاً خلاف درمان نجات‌بخش بار سدیم در مسمومیت TCA است.',
        rationaleEn:
          'Amiodarone worsens conduction delay and QT prolongation, and restricting sodium withholds the exact antidote needed for Na⁺-channel blockade.',
      },
      {
        id: 'aggressive_hyperventilation_to_ph_768_only',
        isCorrect: false,
        labelFa:
          'لوله‌گذاری و هیپرونتیلاسیون شدید (RR 26) برای رساندن pH به ۷٫۶۸ بدون تزریق بی‌کربنات سدیم',
        labelEn:
          'Hyperventilate aggressively (RR 26/min) to drive pH to 7.68 without giving NaHCO₃',
        rationaleFa:
          'آلکالوز شدید بالای ۷٫۵۵ باعث انقباض عروق مغزی، افت کلسیم یونیزه و تشنج می‌شود و نبود بار سدیم، QRS را به‌طور کامل اصلاح نمی‌کند.',
        rationaleEn:
          'Extreme alkalemia (pH > 7.55) causes cerebral vasoconstriction, ionized hypocalcemia, and seizures while failing to deliver extracellular Na⁺ loading.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر بی‌کربنات سدیم هایپرتونیک (NaHCO₃) و نرخ تهویه تنفسی برای باریک کردن QRS بدون آلکالوز خطرناک',
      modeLabelEn:
        'Dual Titration: Hypertonic NaHCO₃ Loading & Controlled Ventilation (QRS vs pH Ceiling)',
      primaryMetricLabelFa: 'عرض QRS در ۱۲h',
      primaryMetricLabelEn: '12h QRS Duration',
      primaryMetricShort: 'QRS',
      primaryMetricUnit: 'ms',
      primaryMetricDecimals: 0,
      primaryAxisMin: 70,
      primaryAxisMax: 180,
      primaryAxisMid: 125,
      baselinePrimaryMetric: 156,
      secondaryMetricLabelFa: 'اسیدیته شریانی (pH)',
      secondaryMetricLabelEn: '12h Arterial pH',
      secondaryMetricShort: 'pH',
      secondaryMetricUnit: '',
      secondaryMetricDecimals: 2,
      secondaryAxisMin: 7.15,
      secondaryAxisMax: 7.7,
      secondaryAxisMid: 7.42,
      baselineSecondaryMetric: 7.26,
      clinicalIndexLabelFa: 'هدایت کانال سدیم قلب',
      clinicalIndexLabelEn: 'Cardiac Na⁺ Conduction',
      primaryControl: {
        labelFa: 'بار بی‌کربنات سدیم (NaHCO₃)',
        labelEn: 'IV Sodium Bicarbonate Load',
        unit: 'mEq',
        min: 0,
        max: 200,
        step: 10,
        initial: 0,
        targetMin: 100,
        targetMax: 150,
        optimal: 120,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'نرخ تهویه ونتیلاتور (RR)',
        labelEn: 'Ventilator Rate (RR)',
        unit: '/min',
        min: 10,
        max: 26,
        step: 2,
        initial: 12,
        targetMin: 16,
        targetMax: 20,
        optimal: 18,
        decimals: 0,
      },
      targetPrimaryMin: 82,
      targetPrimaryMax: 108,
      targetSecondaryMin: 7.48,
      targetSecondaryMax: 7.55,
      targetGoalFa:
        'باریک کردن QRS به زیر ۱۰۸ ms (محدوده ۸۲–۱۰۸ ms) با بار NaHCO₃ کافی و نگه داشتن pH شریانی دقیقاً در پنجره قلیایی امن ۷٫۴۸–۷٫۵۵ بدون عبور از سقف ۷٫۵۵',
      targetGoalEn:
        'Narrow QRS into 82–108 ms with adequate hypertonic NaHCO₃ loading while holding arterial pH inside the safe alkalinization window of 7.48–7.55 (never > 7.55)',
      lowPrimaryNoteFa:
        'QRS باریک شده اما دوز بیش‌ازحد بی‌کربنات سدیم و تهویه، خطر آلکالوز شدید و افت پتاسیم را بالا برده است.',
      lowPrimaryNoteEn:
        'QRS is narrow, but excessive NaHCO₃ or ventilation threatens severe alkalemia and hypokalemia.',
      targetNoteFa:
        'تثبیت طلایی کانال سدیم قلب! QRS به محدوده ایمن برگشته، موج R در aVR فروکش کرده و pH دقیقاً در بازه محافظتی ۷٫۴۸–۷٫۵۵ قرار دارد.',
      targetNoteEn:
        'Optimal cardiac Na⁺-channel rescue! QRS has narrowed safely below 108 ms with arterial pH tightly controlled inside 7.48–7.55.',
      highPrimaryNoteFa:
        'انسداد شدید کانال سدیم قلب (QRS > 108 ms)! خطر فوری تاکی‌کاردی و فیبریلاسیون بطنی — دوز بی‌کربنات سدیم (NaHCO₃) را افزایش دهید.',
      highPrimaryNoteEn:
        'Severe cardiac Na⁺-channel blockade (QRS > 108 ms)! High risk of VT/VF—escalate hypertonic NaHCO₃ loading.',
      lowSecondaryNoteFa:
        'اسیدمی یا قلیایی‌شدن ناکافی (pH < 7.48)! TCA آزاد همچنان بالاست و ریسک تشنج و آریتمی پابرجاست؛ بی‌کربنات و نرخ تنفس را بالا ببرید.',
      lowSecondaryNoteEn:
        'Insufficient serum alkalinization (pH < 7.48)! Unbound active TCA remains elevated—titrate NaHCO₃ and ventilator rate upward.',
      highSecondaryNoteFa:
        'هشدار آلکالوز شدید خطرناک (pH > 7.55)! افزایش بیش‌ازحد pH باعث انقباض عروق مغزی، هیپوکلسمی یونیزه و افت رهایش اکسیژن می‌شود؛ نرخ تنفس یا بی‌کربنات را کاهش دهید.',
      highSecondaryNoteEn:
        'Severe alkalemia hazard (pH > 7.55)! Excess alkalinization triggers cerebral vasoconstriction, ionized hypocalcemia, and impaired O₂ unloading—dial back RR or NaHCO₃.',
      extraHazardNoteFa:
        'هشدار تعادل سدیم و تهویه! برای باز کردن کانال سدیم به دست‌کم ۸۰ mEq بی‌کربنات سدیم نیاز است و نباید RR را از ۲۲/min بالاتر برد.',
      extraHazardNoteEn:
        'Sodium-ventilation mismatch! At least 80 mEq of NaHCO₃ is needed to overcome Na⁺-channel blockade without hyperventilating above 22 breaths/min.',
    },
    reassessmentPromptFa:
      'پس از باریک شدن QRS با انفوزیون NaHCO₃، کدام اختلال الکترولیتی ناشی از قلیایی کردن خون باید هر ۲ ساعت پایش و جبران شود تا از تورساد دپوانت جلوگیری گردد؟',
    reassessmentPromptEn:
      'Once QRS narrows on a NaHCO₃ infusion, which alkalinization-induced electrolyte shift must be monitored every 2 hours and replaced to prevent Torsades de Pointes?',
    reassessmentOptions: [
      {
        id: 'monitor_potassium_and_ionized_calcium_q2h',
        isCorrect: true,
        labelFa:
          'پایش سریالی پتاسیم سرم (شیفت به داخل سلول و هیپوکالمی ناشی از آلکالوز) همراه با کلسیم یونیزه و سدیم، و اصلاح پتاسیم به > 4.0 mEq/L',
        labelEn:
          'Serial serum potassium (intracellular shift from alkalinization causing hypokalemia), ionized calcium, and sodium checks every 2h—repleting K⁺ > 4.0 mEq/L',
        rationaleFa:
          'دقیق است! آلکالوز متابولیک پتاسیم را به داخل سلول می‌راند و هیپوکالمی روی زمینه QT طولانی ناشی از TCA می‌تواند تورساد دپوانت مرگبار ایجاد کند.',
        rationaleEn:
          'Correct! Alkalinization shifts K⁺ intracellularly; hypokalemia on top of TCA-induced QTc prolongation precipitates Torsades de Pointes.',
      },
      {
        id: 'give_furosemide_without_potassium_replacement',
        isCorrect: false,
        labelFa:
          'تزریق فوروزماید برای دفع سریع‌تر TCA از کلیه بدون جایگزینی پتاسیم',
        labelEn:
          'Give IV furosemide for forced diuresis of TCA without potassium replacement',
        rationaleFa:
          'TCAها اتصال پروتئینی بسیار بالا و حجم توزیع وسیع دارند (با دیورز دفع نمی‌شوند) و فوروزماید هیپوکالمی و افت فشار خون را تشدید می‌کند.',
        rationaleEn:
          'TCAs are highly protein-bound with huge volume of distribution—forced diuresis fails and worsens hypokalemia and hypotension.',
      },
      {
        id: 'stop_ecg_telemetry_after_first_narrow_qrs',
        isCorrect: false,
        labelFa:
          'قطع مانیتورینگ قلبی پس از اولین نوار قلب با QRS زیر ۱۰۰ میلی‌ثانیه',
        labelEn:
          'Discontinue cardiac telemetry after the first ECG shows QRS < 100 ms',
        rationaleFa:
          'به دلیل کندی تخلیه معده (اثر آنتی‌کولینرژیک TCA)، جذب تأخیری دارو می‌تواند ساعت‌ها بعد باعث بازگشت پهن‌شدن QRS و تشنج شود.',
        rationaleEn:
          'Anticholinergic ileus causes delayed GI absorption and rebound QRS widening hours later—continuous telemetry is mandatory.',
      },
    ],
    pearlFa:
      'قانون طلایی مسمومیت TCA: در QRS > 100 ms، بی‌کربنات سدیم هایپرتونیک پادزهر اول است (بار سدیم + هدف pH 7.48–7.55)، پتاسیم را بالای ۴ نگه دارید و هرگز پروکائین‌آمید، فلومازنیل یا فیزوستیگمین ندهید.',
    pearlEn:
      'TCA golden rule: hypertonic NaHCO₃ is first-line for QRS > 100 ms (Na⁺ load + target pH 7.48–7.55); replace K⁺ > 4.0 and strictly avoid Class Ia/Ic agents, flumazenil, and physostigmine.',
  },

  ccb_refractory_shock: {
    id: 'ccb_refractory_shock',
    code: 'TOX-03',
    index: 2,
    category: 'cardio_toxidrome',
    primarySystem: 'circulatory',
    targetAnatomyId: 'heart',
    targetScale: 'meso',
    titleFa: 'شوک مقاوم مسمومیت بلوکر کانال کلسیم (CCB · MAP 48 و قند ۲۶۸)',
    titleEn: 'Calcium Channel Blocker (CCB) Refractory Shock (MAP 48, Glucose 268)',
    subtitleFa: 'انسولین دوز بالا همراه با اوگلیسمی (HIET) + محافظت دکستروز وریدی و پتاسیم',
    subtitleEn: 'High-Dose Insulin Euglycemia Therapy (HIET) + Matched IV Dextrose Protection',
    patientProfileFa:
      'بیمار ۵۸ ساله · مصرف بالای وراپامیل/آملودیپین · MAP 48 · HR 52 · قند سرم ۲۶۸ mg/dL',
    patientProfileEn:
      '58-year-old · Massive Verapamil/Amlodipine Overdose · MAP 48 · HR 52 · Glucose 268 mg/dL',
    clinicalSummaryFa:
      'بیمار ۵۸ ساله پس از مصرف عمدی دوز بالای وراپامیل آهسته‌رهش با شوک عمیق (فشار ۷۰/۳۸، MAP 48)، برادی‌کاردی ۵۲ و لاکتات ۴٫۶ به ICU منتقل شده است. با وجود تزریق کلسیم کلراید و نوراپی‌نفرین، فشار خون همچنان پایین است. قند خون تصادفی بیمار ۲۶۸ mg/dL و بدون سابقه دیابت است.',
    clinicalSummaryEn:
      '58-year-old presents after massive sustained-release verapamil overdose with refractory shock (BP 70/38, MAP 48 mmHg), bradycardia 52 bpm, and lactate 4.6 mmol/L despite IV calcium chloride and norepinephrine. Serum glucose is 268 mg/dL with no history of diabetes.',
    telemetryValues: [
      {
        id: 'map',
        labelFa: 'فشار متوسط (MAP)',
        labelEn: 'Arterial MAP',
        value: '48',
        unit: 'mmHg',
        reference: '65–85',
        status: 'critical',
      },
      {
        id: 'bg',
        labelFa: 'قند خون (Glucose)',
        labelEn: 'Serum Glucose',
        value: '268',
        unit: 'mg/dL',
        reference: '70–140',
        status: 'critical',
      },
      {
        id: 'hr',
        labelFa: 'ضربان قلب (HR)',
        labelEn: 'Heart Rate',
        value: '52',
        unit: 'bpm',
        reference: '60–100',
        status: 'caution',
      },
      {
        id: 'lac',
        labelFa: 'لاکتات شریانی',
        labelEn: 'Arterial Lactate',
        value: '4.6',
        unit: 'mmol/L',
        reference: '< 2.0',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'چرا قند خون ۲۶۸ mg/dL یک سرنخ کلیدی برای مسمومیت شدید بلوکر کانال کلسیم (CCB) است و انسولین دوز بالا (HIET) چگونه قلب در حال شوک را نجات می‌دهد؟',
    interpretationPromptEn:
      'Why is hyperglycemia (268 mg/dL) a hallmark of severe CCB toxicity, and how does High-Dose Insulin Euglycemia Therapy (HIET) rescue the failing myocardium?',
    interpretationOptions: [
      {
        id: 'pancreatic_ca_block_hiet_myocardial_inotropy',
        isCorrect: true,
        labelFa:
          'بلوکرهای کانال کلسیم با مسدود کردن کانال‌های کلسیمی سلول‌های بتای پانکراس، ترشح انسولین را مهار می‌کنند (هایپرگلیسمی) و میوکارد در شوک برای تولید انرژی به ورود گلوکز وابسته به انسولین نیاز دارد؛ HIET یک اینوتروپ قوی متابولیک و بهبوددهنده پرفیوژن عروقی است',
        labelEn:
          'CCBs block L-type Ca²⁺ channels on pancreatic β-cells (suppressing endogenous insulin → hyperglycemia) while stressed myocardium switches to glucose metabolism; HIET restores glucose uptake, acts as a potent positive inotrope, and improves microvascular perfusion',
        rationaleFa:
          'دقیق است! هایپرگلیسمی هم شاخص شدت مسمومیت CCB است (برخلاف بتابلوکر که بیشتر هیپوگلیسمی می‌دهد) و هم نشان می‌دهد قلب گرسنه گلوکز است؛ HIET باید زود شروع شود زیرا ۳۰–۶۰ دقیقه طول می‌کشد تا به اوج اثر اینوتروپیک برسد.',
        rationaleEn:
          'Exact! Hyperglycemia correlates with CCB severity and signals myocardial glucose starvation; start HIET early because full inotropic rescue takes 30–60 minutes.',
      },
      {
        id: 'hyperglycemia_means_dka_avoid_dextrose',
        isCorrect: false,
        labelFa:
          'قند ۲۶۸ نشانگر کتواسیدوز دیابتی هم‌زمان است و باید انسولین دوز پایین (0.1 U/kg/h) بدون دکستروز داد تا قند به ۸۰ برسد',
        labelEn:
          'Glucose 268 indicates concurrent DKA—give low-dose insulin (0.1 U/kg/h) without dextrose',
        rationaleFa:
          'دوز ۰٫۱ واحد/کیلوگرم/ساعت هیچ اثر اینوتروپیک در شوک CCB ندارد! درمان HIET نیازمند ۱۰ تا ۵۰ برابر دوز معمول انسولین (۱ تا ۱۰ U/kg/h) همراه با پایش قند و دکستروز است.',
        rationaleEn:
          'Standard DKA dosing (0.1 U/kg/h) provides zero inotropic rescue in CCB shock—HIET requires 10–50× higher insulin doses paired with IV dextrose.',
      },
      {
        id: 'atropine_monotherapy_reverses_ccb_shock',
        isCorrect: false,
        labelFa:
          'تزریق مکرر آتروپین به‌تنهایی کانال‌های کلسیم نوع L را باز کرده و شوک وراپامیل را درمان می‌کند',
        labelEn:
          'Repeated IV atropine monotherapy reopens myocardial L-type calcium channels',
        rationaleFa:
          'آتروپین اثر بسیار گذرا و ضعیفی در مسمومیت شدید CCB دارد و بر مهار مستقیم کانال‌های کلسیم میوکارد و عروق بی‌اثر است.',
        rationaleEn:
          'Atropine rarely reverses severe CCB bradycardia or cardiogenic shock because L-type calcium channels remain directly blocked.',
      },
    ],
    strategyPromptFa:
      'کدام بسته درمانی ICU بیشترین شانس بقا را در شوک مقاوم به وازوپرسور ناشی از مسمومیت وراپامیل فراهم می‌کند؟',
    strategyPromptEn:
      'Choose the definitive ICU resuscitation protocol for vasopressor-refractory verapamil CCB shock:',
    strategyOptions: [
      {
        id: 'hiet_dextrose_potassium_calcium_norepi',
        isCorrect: true,
        labelFa:
          'شروع فوری انسولین دوز بالا (HIET: بولوس 1 U/kg و سپس انفوزیون تیترشونده 1–10 U/kg/h) + انفوزیون دکستروز وریدی هم‌زمان برای حفظ قند ۱۱۰–۱۸۵ + کلسیم وریدی + نوراپی‌نفرین + پایش پتاسیم (حفظ > 3.0)',
        labelEn:
          'Initiate High-Dose Insulin (HIET: 1 U/kg bolus then 1–10 U/kg/h titration) + paired IV Dextrose (keep glucose 110–185 mg/dL) + IV Calcium + Norepinephrine + K⁺ protection (> 3.0 mEq/L)',
        rationaleFa:
          'انتخاب طلایی! ترکیب HIET با دکستروز متوازن برون‌ده قلبی و MAP را بالا می‌برد بدون آن‌که بیمار دچار هیپوگلیسمی مغزی مرگبار شود.',
        rationaleEn:
          'Gold standard! Matched HIET + IV dextrose boosts myocardial contractility and MAP while protecting the brain from iatrogenic hypoglycemia.',
      },
      {
        id: 'massive_fluid_bolus_6l_and_dopamine_only',
        isCorrect: false,
        labelFa:
          'تزریق ۶ لیتر نرمال سالین سریع و دوپامین بدون شروع HIET',
        labelEn:
          'Infuse 6 liters of rapid normal saline plus dopamine without starting HIET',
        rationaleFa:
          'در شوک کاردیوژنیک ناشی از وراپامیل، بار مایع افراطی بلافاصله ادم ریوی شدید ایجاد می‌کند و دوپامین خطر آریتمی را بالا می‌برد بدون آن‌که متابولیسم قلب را نجات دهد.',
        rationaleEn:
          'Aggressive fluid boluses precipitate fulminant pulmonary edema in CCB cardiogenic shock, and dopamine worsens arrhythmias without metabolic inotropic rescue.',
      },
      {
        id: 'hiet_without_dextrose_until_glucose_50',
        isCorrect: false,
        labelFa:
          'شروع انسولین دوز بالا (5 U/kg/h) و خودداری کامل از دکستروز تا زمانی که قند به زیر ۵۰ برسد',
        labelEn:
          'Run HIET at 5 U/kg/h and withhold IV dextrose until capillary glucose drops below 50 mg/dL',
        rationaleFa:
          'این کار فاجعه نوروگلیکوپنیک، تشنج و مرگ مغزی ایجاد می‌کند! دوز بالای انسولین ساعت‌ها در بافت باقی می‌ماند و پشتیبانی فعال دکستروز را از ابتدا می‌طلبد.',
        rationaleEn:
          'Waiting for glucose < 50 mg/dL causes catastrophic neuroglycopenic seizures and brain injury—proactive matched dextrose is mandatory.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان انسولین دوز بالا (HIET) برای احیای MAP و انفوزیون دکستروز برای پیشگیری از هیپوگلیسمی',
      modeLabelEn:
        'Dual Titration: High-Dose Insulin (HIET) for MAP Rescue & Paired IV Dextrose Euglycemia',
      primaryMetricLabelFa: 'فشار متوسط ۱۲h (MAP)',
      primaryMetricLabelEn: '12h Arterial MAP',
      primaryMetricShort: 'MAP',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 35,
      primaryAxisMax: 105,
      primaryAxisMid: 70,
      baselinePrimaryMetric: 48,
      secondaryMetricLabelFa: 'قند خون ۱۲h (Glucose)',
      secondaryMetricLabelEn: '12h Blood Glucose',
      secondaryMetricShort: 'BG',
      secondaryMetricUnit: 'mg/dL',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 30,
      secondaryAxisMax: 320,
      secondaryAxisMid: 175,
      baselineSecondaryMetric: 268,
      clinicalIndexLabelFa: 'اینوتروپی و اوگلیسمی',
      clinicalIndexLabelEn: 'Inotropy / Euglycemia',
      primaryControl: {
        labelFa: 'انفوزیون انسولین دوز بالا (HIET)',
        labelEn: 'High-Dose Insulin (HIET)',
        unit: 'U/kg/h',
        min: 0,
        max: 10,
        step: 0.5,
        initial: 0,
        targetMin: 2.0,
        targetMax: 4.5,
        optimal: 3.0,
        decimals: 1,
      },
      secondaryControl: {
        labelFa: 'انفوزیون دکستروز وریدی (D50W)',
        labelEn: 'IV Dextrose Support',
        unit: 'g/kg/h',
        min: 0,
        max: 1.0,
        step: 0.1,
        initial: 0.0,
        targetMin: 0.4,
        targetMax: 0.7,
        optimal: 0.5,
        decimals: 1,
      },
      targetPrimaryMin: 68,
      targetPrimaryMax: 84,
      targetSecondaryMin: 110,
      targetSecondaryMax: 185,
      targetGoalFa:
        'بالا بردن HIET (2.0–4.5 U/kg/h) برای بازگرداندن MAP به ۶۸–۸۴ mmHg و تنظیم هم‌زمان دکستروز وریدی (0.4–0.7 g/kg/h) تا قند خون در بازه امن ۱۱۰–۱۸۵ mg/dL بماند',
      targetGoalEn:
        'Titrate HIET (2.0–4.5 U/kg/h) to restore MAP to 68–84 mmHg while pairing IV Dextrose (0.4–0.7 g/kg/h) so blood glucose stays safely within 110–185 mg/dL',
      lowPrimaryNoteFa:
        'شوک مقاوم بلوکر کانال کلسیم (MAP < 68 mmHg)! دوز HIET برای احیای انقباض میوکارد کافی نیست (یا هیپوگلیسمی شدید خون‌رسانی را مختل کرده است).',
      lowPrimaryNoteEn:
        'Refractory CCB cardiogenic shock (MAP < 68 mmHg)! Escalate HIET for inotropic rescue and protect blood glucose.',
      targetNoteFa:
        'احیای طلایی با HIET! انقباض میوکارد و فشار متوسط شریانی (MAP) تثبیت شدند و قند خون در محدوده اوگلیسمی ایمن قرار دارد.',
      targetNoteEn:
        'Optimal HIET stabilization! Myocardial contractility and MAP recovered into target while paired IV dextrose maintains safe euglycemia.',
      highPrimaryNoteFa:
        'دوز افراطی انسولین (MAP > 84 یا HIET > 6 U/kg/h): خطر هیپوکالمی شدید و اضافه‌بار حجمی بالا رفته است؛ دوز HIET را متعادل کنید.',
      highPrimaryNoteEn:
        'Excessive HIET dosing (MAP > 84 or HIET > 6 U/kg/h): heightened risk of severe hypokalemia and fluid overload—titrate HIET down.',
      lowSecondaryNoteFa:
        'هشدار هیپوگلیسمی بحرانی (BG < 110 mg/dL)! دوز بالای انسولین بدون دکستروز کافی مغز را در معرض تشنج و آسیب نوروگلیکوپنیک قرار می‌دهد؛ دکستروز وریدی را افزایش دهید.',
      lowSecondaryNoteEn:
        'Critical iatrogenic hypoglycemia (BG < 110 mg/dL)! Escalate IV dextrose infusion immediately to match HIET and prevent neuroglycopenic seizures.',
      highSecondaryNoteFa:
        'هایپرگلیسمی پایدار ناشی از مهار پانکراس (BG > 185 mg/dL)! یا دوز HIET هنوز پایین است یا دکستروز بیش‌ازحد تزریق می‌شود.',
      highSecondaryNoteEn:
        'Persistent hyperglycemia (BG > 185 mg/dL)! Either HIET is still too low or IV dextrose exceeds metabolic demand.',
      extraHazardNoteFa:
        'هشدار هیپوکالمی و اضافه‌بار حجمی (HIET > 6.0 U/kg/h)! دوز انسولین را به زیر ۶ واحد/کیلوگرم/ساعت بازگردانید و پتاسیم سرم را پایش کنید.',
      extraHazardNoteEn:
        'Hypokalemia & volume-overload hazard (HIET > 6.0 U/kg/h)! Dial back insulin infusion below 6.0 U/kg/h and monitor K⁺.',
    },
    reassessmentPromptFa:
      'پس از تثبیت همودینامیک با HIET در مسمومیت وراپامیل آهسته‌رهش، چه اقدام حیاتی پس از قطع انسولین دوز بالا و در پایش الکترولیت‌ها لازم است؟',
    reassessmentPromptEn:
      'After stabilizing sustained-release verapamil shock on HIET, what critical safety protocol applies to potassium management and post-HIET glucose monitoring?',
    reassessmentOptions: [
      {
        id: 'continue_dextrose_24h_after_hiet_and_gentle_k_repletion',
        isCorrect: true,
        labelFa:
          'ادامه پایش قند خون و نیاز احتمالی به دکستروز تا ۲۴ ساعت پس از قطع HIET (به دلیل نیمه‌عمر بافتی طولانی انسولین دوز بالا) + جایگزینی محتاطانه پتاسیم (فقط در K⁺ < 3.0) برای جلوگیری از هایپرکالمی بازگشتی',
        labelEn:
          'Continue capillary glucose monitoring & dextrose support up to 24h after stopping HIET (prolonged tissue insulin clearance) + gentle K⁺ replacement (only if K⁺ < 3.0) to avoid rebound hyperkalemia',
        rationaleFa:
          'دقیق است! افت پتاسیم در HIET ناشی از شیفت داخل‌سلولی است نه کمبود کل بدن؛ تزریق افراطی پتاسیم پس از قطع انسولین باعث هایپرکالمی بازگشتی می‌شود و خطر هیپوگلیسمی تا یک شبانه‌روز پس از توقف HIET باقی می‌ماند.',
        rationaleEn:
          'Correct! HIET shifts K⁺ intracellularly rather than depleting total stores (over-repletion causes rebound hyperkalemia), and prolonged insulin clearance risks delayed hypoglycemia for 24h.',
      },
      {
        id: 'stop_dextrose_immediately_when_hiet_turns_off',
        isCorrect: false,
        labelFa:
          'قطع هم‌زمان دکستروز و توقف چک قند خون در همان دقیقه قطع پمپ انسولین',
        labelEn:
          'Stop dextrose and discontinue glucose checks the exact minute HIET is turned off',
        rationaleFa:
          'انسولین دوز بالا تا ساعت‌ها پس از خاموش کردن پمپ از بافت‌ها آزاد می‌شود و قطع ناگهانی دکستروز منجر به هیپوگلیسمی شدید تأخیری می‌شود.',
        rationaleEn:
          'High-dose insulin exhibits prolonged depot-like clearance—stopping dextrose abruptly causes severe delayed hypoglycemia.',
      },
      {
        id: 'push_aggressive_kcl_to_target_55',
        isCorrect: false,
        labelFa:
          'تزریق تهاجمی پتاسیم کلراید تا رساندن پتاسیم به ۵٫۵ mEq/L در طول انفوزیون HIET',
        labelEn:
          'Aggressively infuse KCl to push serum potassium up to 5.5 mEq/L during HIET',
        rationaleFa:
          'هنگام قطع انسولین، تمام پتاسیم داخل‌سلولی به خون برمی‌گردد و باعث هایپرکالمی کشنده و ایست قلبی می‌شود.',
        rationaleEn:
          'When HIET ends, intracellular potassium shifts back into serum, causing lethal rebound hyperkalemia.',
      },
    ],
    pearlFa:
      'قانون طلایی شوک CCB: قند خون بالا نشانه شدت مسمومیت وراپامیل/آملودیپین است؛ HIET (انسولین دوز بالا + دکستروز هم‌زمان) اینوتروپ متابولیک نجات‌بخش است و پایش قند تا ۲۴ ساعت پس از قطع آن ادامه دارد.',
    pearlEn:
      'CCB shock golden rule: hyperglycemia signals severe toxicity; High-Dose Insulin Euglycemia Therapy (HIET + matched dextrose) rescues cardiac contractility, with glucose monitoring continued 24h post-HIET.',
  },

  methanol_toxic_alcohol: {
    id: 'methanol_toxic_alcohol',
    code: 'TOX-04',
    index: 3,
    category: 'metabolic_toxidrome',
    primarySystem: 'urinary',
    targetAnatomyId: 'kidneys',
    targetScale: 'meso',
    titleFa: 'مسمومیت متانول («دید طوفان برف» · شکاف اسمولار ۴۲ و pH 7.09)',
    titleEn: 'Methanol Toxic Alcohol Poisoning ("Snowstorm" Vision · Osm Gap 42, pH 7.09)',
    subtitleFa: 'فومپیزول (مهار ADH) + همودیالیز اورژانسی و فولات · هشدار شستشوی فومپیزول در دیالیز',
    subtitleEn: 'STAT Fomepizole (ADH Blockade) + Emergent Hemodialysis & Folate · Dialysis Washout Trap',
    patientProfileFa:
      'بیمار ۳۴ ساله · مصرف مشروب دست‌ساز · تاری دید برفکی · pH 7.09 · AG 31 · Osm Gap 42',
    patientProfileEn:
      '34-year-old · Illicit Alcohol Ingestion · "Snowstorm" Vision · pH 7.09 · AG 31 · Osm Gap 42',
    clinicalSummaryFa:
      'بیمار ۳۴ ساله ۱۸ ساعت پس از مصرف الکل نامعتبر با تهوع، تنفس سریع کاسمول و شکایت از «دید طوفان برف» (تاری دید شدید دوطرفه) به اورژانس مراجعه کرده است. آزمایش خون نشانگر اسیدوز متابولیک شدید با شکاف آنیونی بالا (pH 7.09، بی‌کربنات ۷، AG 31)، شکاف اسمولار ۴۲ mOsm/kg و فورمات سرم ۱۸٫۵ mmol/L است.',
    clinicalSummaryEn:
      '34-year-old arrives 18 hours after ingesting illicit alcohol with Kussmaul respirations and bilateral "snowstorm" blurred vision. Labs reveal severe high-anion-gap metabolic acidosis (pH 7.09, HCO₃⁻ 7, AG 31 mEq/L), osmolar gap 42 mOsm/kg, and serum formate 18.5 mmol/L.',
    telemetryValues: [
      {
        id: 'formate',
        labelFa: 'فورمات سرم (Formate)',
        labelEn: 'Serum Formate',
        value: '18.5',
        unit: 'mmol/L',
        reference: '< 0.5',
        status: 'critical',
      },
      {
        id: 'ag',
        labelFa: 'شکاف آنیونی (AG)',
        labelEn: 'Anion Gap (AG)',
        value: '31',
        unit: 'mEq/L',
        reference: '8–12',
        status: 'critical',
      },
      {
        id: 'osmgap',
        labelFa: 'شکاف اسمولار',
        labelEn: 'Osmolar Gap',
        value: '42',
        unit: 'mOsm/kg',
        reference: '< 10',
        status: 'critical',
      },
      {
        id: 'ph',
        labelFa: 'اسیدیته شریانی (pH)',
        labelEn: 'Arterial pH',
        value: '7.09',
        unit: '',
        reference: '7.35–7.45',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'در مسمومیت متانول، کدام متابولیت عامل اصلی نابینایی شبکیه و نکروز عقده‌های قاعده‌ای مغز است و چرا هم «فومپیزول» و هم «همودیالیز» در این بیمار (pH 7.09 و اختلال دید) هر دو الزامی هستند؟',
    interpretationPromptEn:
      'In methanol poisoning, which metabolite drives retinal blindness and putaminal necrosis, and why are BOTH fomepizole AND emergent hemodialysis mandatory here (pH 7.09 + visual deficits)?',
    interpretationOptions: [
      {
        id: 'formic_acid_via_adh_needs_fomepizole_and_hd',
        isCorrect: true,
        labelFa:
          'متانول توسط الکل‌دهیدروژناز (ADH) به «اسید فورمیک (فورمات)» تبدیل می‌شود که سیتوکروم اکسیداز عصب بینایی را مسموم می‌کند؛ فومپیزول تولید فورمات جدید را متوقف می‌کند و همودیالیز اورژانسی متانول و فورمات تجمع‌یافته را سریعاً پاک‌سازی می‌نماید',
        labelEn:
          'Alcohol dehydrogenase (ADH) converts methanol into formic acid (formate), poisoning optic-nerve cytochrome oxidase; fomepizole halts new formate synthesis while emergent hemodialysis rapidly clears existing methanol and toxic formate',
        rationaleFa:
          'دقیق است! با وجود اختلال بینایی و pH < 7.25، فومپیزول به‌تنهایی نیمه‌عمر متانول را به بیش از ۵۰ ساعت می‌رساند و فورمات از پیش ساخته‌شده را پاک نمی‌کند؛ همودیالیز فوری بینایی و جان بیمار را نجات می‌دهد.',
        rationaleEn:
          'Exact! With visual symptoms and pH < 7.25, fomepizole alone stops new conversion but leaves methanol half-life > 50h and existing formate uncleared—emergent HD is essential.',
      },
      {
        id: 'oxalate_crystals_only_treat_with_calcium',
        isCorrect: false,
        labelFa:
          'عامل اصلی آسیب بینایی رسوب کریستال‌های اگزالات کلسیم در شبکیه است و تزریق کلسیم وریدی جایگزین دیالیز می‌شود',
        labelEn:
          'Retinal injury is caused by calcium oxalate crystals, which IV calcium resolves without hemodialysis',
        rationaleFa:
          'اسید اگزالیک متابولیت «اتیلن‌گلیکول» (ضدیخ) است نه متانول! متابولیت سمی متانول «اسید فورمیک» است و درمان قطعی آن فومپیزول + همودیالیز + فولات است.',
        rationaleEn:
          'Calcium oxalate crystals come from ethylene glycol, not methanol; methanol produces formic acid and requires fomepizole + hemodialysis + folate.',
      },
      {
        id: 'fomepizole_monotherapy_clears_formate_in_2h',
        isCorrect: false,
        labelFa:
          'تزریق یک دوز فومپیزول به‌تنهایی تمام اسید فورمیک موجود در خون را ظرف ۲ ساعت خنثی می‌کند و نیازی به همودیالیز نیست',
        labelEn:
          'A single dose of fomepizole neutralizes existing serum formate within 2 hours without needing hemodialysis',
        rationaleFa:
          'فومپیزول فقط آنزیم ADH را مهار می‌کند و هیچ تأثیری روی پاک‌سازی فورمات از پیش تولیدشده ندارد؛ در اختلال بینایی و pH 7.09 دیالیز فوری اندیکاسیون مطلق دارد.',
        rationaleEn:
          'Fomepizole blocks ADH but does not clear pre-existing formate—visual impairment and pH 7.09 are absolute indications for emergent hemodialysis.',
      },
    ],
    strategyPromptFa:
      'کدام پروتکل فوری برای نجات عصب بینایی و مهار اسیدوز متابولیک در این مسمومیت متانول انتخاب طلایی است؟',
    strategyPromptEn:
      'Select the definitive emergency toxicology bundle to save vision and reverse severe HAGMA in acute methanol poisoning:',
    strategyOptions: [
      {
        id: 'fomepizole_stat_emergent_hd_folate_nahco3',
        isCorrect: true,
        labelFa:
          'بارگیری فوری فومپیزول وریدی (15 mg/kg) + همودیالیز متناوب اورژانسی (با دوز تقویتی فومپیزول حین دیالیز) + فولینیک اسید/فولات وریدی (تبدیل فورمات به CO₂) + بی‌کربنات سدیم برای pH < 7.30',
        labelEn:
          'STAT IV Fomepizole loading (15 mg/kg) + Emergent intermittent Hemodialysis (with supplemental intra-dialytic fomepizole dosing) + IV Leucovorin/Folate (accelerates formate metabolism) + NaHCO₃ for pH < 7.30',
        rationaleFa:
          'انتخاب طلایی! فولات کوفاکتور تبدیل فورمات به CO₂ و آب است، قلیایی‌کردن خون ورود اسید فورمیک غیریونیزه به عصب بینایی را کم می‌کند و همودیالیز با فومپیزول کافی متانول و فورمات را پاک می‌سازد.',
        rationaleEn:
          'Gold standard! Folate catalyzes formate breakdown to CO₂/water, NaHCO₃ traps formate in ionized form outside the optic nerve, and HD + fomepizole rapidly clears the toxin.',
      },
      {
        id: 'crrt_only_without_adh_blockade',
        isCorrect: false,
        labelFa:
          'شروع دیالیز کند مداوم (CRRT) بدون فومپیزول و بدون فولات',
        labelEn:
          'Start slow continuous CRRT without fomepizole or folate',
        rationaleFa:
          'همودیالیز متناوب (IHD) بسیار سریع‌تر از CRRT متانول را پاک می‌کند و بدون مهار ADH توسط فومپیزول، کبد همچنان فورمات سمی تولید می‌کند.',
        rationaleEn:
          'Intermittent hemodialysis clears methanol far faster than CRRT, and omitting ADH blockade allows ongoing hepatic formate synthesis.',
      },
      {
        id: 'activated_charcoal_and_gastric_lavage_at_18h',
        isCorrect: false,
        labelFa:
          'شستشوی معده و زغال فعال در ساعت ۱۸ بدون فومپیزول و دیالیز',
        labelEn:
          'Perform gastric lavage and give activated charcoal at 18 hours without fomepizole or HD',
        rationaleFa:
          'الکل‌های سمی ظرف ۳۰ دقیقه جذب می‌شوند و به زغال فعال نمی‌چسبند! شستشوی معده در ساعت ۱۸ کاملاً بی‌اثر و پرخطر است.',
        rationaleEn:
          'Toxic alcohols absorb within 30 minutes and do not bind activated charcoal—gastric decontamination at 18h is futile.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر فومپیزول (مهار ADH) و جریان همودیالیز اورژانسی · پرهیز از شستشوی فومپیزول در جریان افراطی دیالیز',
      modeLabelEn:
        'Dual Titration: IV Fomepizole (ADH Blockade) & Emergent Hemodialysis Flow (Dialysis Washout Guard)',
      primaryMetricLabelFa: 'فورمات سرم ۱۲h',
      primaryMetricLabelEn: '12h Serum Formate',
      primaryMetricShort: 'Form',
      primaryMetricUnit: 'mmol/L',
      primaryMetricDecimals: 1,
      primaryAxisMin: 0,
      primaryAxisMax: 24,
      primaryAxisMid: 12,
      baselinePrimaryMetric: 18.5,
      secondaryMetricLabelFa: 'شکاف آنیونی ۱۲h (AG)',
      secondaryMetricLabelEn: '12h Anion Gap (AG)',
      secondaryMetricShort: 'AG',
      secondaryMetricUnit: 'mEq/L',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 8,
      secondaryAxisMax: 36,
      secondaryAxisMid: 22,
      baselineSecondaryMetric: 31,
      clinicalIndexLabelFa: 'حفاظت عصب بینایی',
      clinicalIndexLabelEn: 'Optic Nerve Safety',
      primaryControl: {
        labelFa: 'دوز فومپیزول وریدی (ADH Block)',
        labelEn: 'IV Fomepizole Dose',
        unit: 'mg/kg',
        min: 0,
        max: 25,
        step: 2.5,
        initial: 0,
        targetMin: 12.5,
        targetMax: 17.5,
        optimal: 15,
        decimals: 1,
      },
      secondaryControl: {
        labelFa: 'جریان خون همودیالیز (IHD)',
        labelEn: 'Hemodialysis Blood Flow',
        unit: 'mL/min',
        min: 0,
        max: 400,
        step: 50,
        initial: 0,
        targetMin: 250,
        targetMax: 350,
        optimal: 300,
        decimals: 0,
      },
      targetPrimaryMin: 0.5,
      targetPrimaryMax: 4.5,
      targetSecondaryMin: 10,
      targetSecondaryMax: 15,
      targetGoalFa:
        'تنظیم فومپیزول (12.5–17.5 mg/kg) و جریان همودیالیز (250–350 mL/min) تا فورمات سرم به ۰٫۵–۴٫۵ mmol/L و شکاف آنیونی (AG) به ۱۰–۱۵ mEq/L پاک‌سازی شوند',
      targetGoalEn:
        'Titrate IV fomepizole (12.5–17.5 mg/kg) and emergent hemodialysis flow (250–350 mL/min) to clear serum formate into 0.5–4.5 mmol/L and close anion gap to 10–15 mEq/L',
      lowPrimaryNoteFa:
        'فورمات کاملاً پاک شده است؛ مراقب باشید دوز فومپیزول از سقف ۲۰ mg/kg فراتر نرود.',
      lowPrimaryNoteEn:
        'Formate is cleared; keep fomepizole inside the standard 12.5–17.5 mg/kg dosing band.',
      targetNoteFa:
        'پاک‌سازی طلایی متانول! آنزیم ADH به‌طور کامل مهار شده، همودیالیز اسید فورمیک را خارج کرده و شکاف آنیونی و خطر نابینایی مهار شده‌اند.',
      targetNoteEn:
        'Optimal methanol detoxification! ADH is fully inhibited, hemodialysis cleared toxic formate, and the anion gap has closed—protecting retinal vision.',
      highPrimaryNoteFa:
        'سمیت فعال اسید فورمیک و خطر نابینایی (Formate > 4.5 mmol/L)! هم فومپیزول کافی (≥ 12.5 mg/kg) و هم همودیالیز مؤثر (250–350 mL/min) لازم است؛ در جریان ۴۰۰ بدون افزایش فومپیزول، دارو شسته می‌شود!',
      highPrimaryNoteEn:
        'Active formate retinal toxicity (Formate > 4.5 mmol/L)! Ensure both adequate fomepizole (12.5–17.5 mg/kg) and HD flow (250–350 mL/min)—high flow (400) washes out under-dosed fomepizole!',
      lowSecondaryNoteFa:
        'شکاف آنیونی به محدوده طبیعی رسیده است؛ تعادل فومپیزول و جریان دیالیز را حفظ کنید.',
      lowSecondaryNoteEn:
        'Anion gap has normalized; keep fomepizole and dialysis flow within target bounds.',
      highSecondaryNoteFa:
        'اسیدوز متابولیک شدید پابرجاست (AG > 15 mEq/L)! جریان همودیالیز و مهار ADH با فومپیزول را هم‌زمان به محدوده هدف برسانید.',
      highSecondaryNoteEn:
        'Severe HAGMA persists (AG > 15 mEq/L)! Escalate both hemodialysis clearance and ADH blockade into target range.',
      extraHazardNoteFa:
        'هشدار شستشوی دیالیزی یا دوز نامتوازن! فومپیزول خودش دیالیزپذیر است (در جریان 400 mL/min با دوز پایین شسته می‌شود) و دوز > 20 mg/kg غیراستاندارد است؛ فومپیزول ۱۵ و دیالیز ۳۰۰ تنظیم کنید.',
      extraHazardNoteEn:
        'Dialysis washout or dosing error! Fomepizole is dialyzable (washed out at 400 mL/min if under-dosed) and > 20 mg/kg exceeds protocol—target 15 mg/kg and 300 mL/min.',
    },
    reassessmentPromptFa:
      'معیار استاندارد قطع همودیالیز اورژانسی و فومپیزول در مسمومیت شدید متانول چیست؟',
    reassessmentPromptEn:
      'What is the established clinical criterion to safely stop emergent hemodialysis and fomepizole in severe methanol poisoning?',
    reassessmentOptions: [
      {
        id: 'methanol_under_20_resolved_acidosis_and_osm_gap',
        isCorrect: true,
        labelFa:
          'رسیدن غلظت متانول سرم به زیر ۲۰ mg/dL (یا طبیعی شدن کامل شکاف اسمولار و اسیدوز/AG بدون بازگشت پس از ۲ ساعت توقف دیالیز) همراه با بهبود وضعیت بالینی',
        labelEn:
          'Serum methanol < 20 mg/dL (or complete resolution of osmolar gap & HAGMA without rebound 2h post-HD) alongside clinical stability',
        rationaleFa:
          'دقیق است! قطع زودهنگام دیالیز در حالی که هنوز متانول یا اسیدوز باقی مانده، باعث بازگشت مجدد تولید فورمات و پیشرفت آسیب عصب بینایی می‌شود.',
        rationaleEn:
          'Correct! Stopping HD early before methanol falls below 20 mg/dL and acidosis resolves allows rebound formate toxicity and progressive blindness.',
      },
      {
        id: 'stop_hd_after_60_minutes_if_bp_normal',
        isCorrect: false,
        labelFa:
          'قطع همودیالیز پس از ۶۰ دقیقه به‌محض آن‌که فشار خون طبیعی بود',
        labelEn:
          'Stop hemodialysis after 60 minutes as soon as blood pressure is stable',
        rationaleFa:
          'یک ساعت دیالیز تنها بخش کوچکی از متانول را خارج می‌کند و بیمار همچنان در معرض نابینایی و اسیدوز شدید خواهد بود.',
        rationaleEn:
          '60 minutes of HD leaves massive toxic alcohol levels in circulation, risking blindness and recurrent acidosis.',
      },
      {
        id: 'switch_to_oral_disulfiram_for_prevention',
        isCorrect: false,
        labelFa:
          'شروع دی‌سولفیرام برای مهار آلدهیددهیدروژناز در روز نخست',
        labelEn:
          'Start oral disulfiram on day 1 to inhibit aldehyde dehydrogenase',
        rationaleFa:
          'مهار آلدهیددهیدروژناز باعث تجمع فرمالدئید سمی می‌شود و در مسمومیت متانول به‌شدت زیان‌بار است.',
        rationaleEn:
          'Inhibiting aldehyde dehydrogenase accumulates toxic formaldehyde and worsens methanol toxicity.',
      },
    ],
    pearlFa:
      'قانون طلایی متانول: «دید طوفان برف + شکاف اسمولار + HAGMA» یعنی فومپیزول فوری + همودیالیز اورژانسی + فولات؛ به یاد داشته باشید فومپیزول دیالیزپذیر است و حین همودیالیز باید هر ۴ ساعت تکرار شود.',
    pearlEn:
      'Methanol golden rule: "snowstorm" vision + osmolar gap + HAGMA mandates STAT fomepizole + emergent intermittent hemodialysis + folate—and remember to redose dialyzable fomepizole every 4h during HD.',
  },

  methemoglobinemia_cyanosis: {
    id: 'methemoglobinemia_cyanosis',
    code: 'TOX-05',
    index: 4,
    category: 'metabolic_toxidrome',
    primarySystem: 'circulatory',
    targetAnatomyId: 'rbc',
    targetScale: 'micro',
    titleFa: 'مت‌هموگلوبینمی شدید ناشی از بنزوکائین («خون شکلاتی» · MetHb 42% · SpO₂ 85%)',
    titleEn: 'Severe Benzocaine Methemoglobinemia ("Chocolate Blood" · MetHb 42%, SpO₂ 85%)',
    subtitleFa: 'متیلن بلو وریدی (1–2 mg/kg) + اکسیژن جریان بالا · هشدار اکسیداسیون متناقض و G6PD',
    subtitleEn: 'IV Methylene Blue (1–2 mg/kg) + High-Flow O₂ · Paradoxical Oxidation & G6PD Guard',
    patientProfileFa:
      'بیمار ۴۷ ساله · پس از اسپری بنزوکائین TEE · سیانوز خاکستری · SpO₂ ثابت ۸۵٪ · PaO₂ 285',
    patientProfileEn:
      '47-year-old · Post-TEE Topical Benzocaine · Slate-Gray Cyanosis · Fixed SpO₂ 85% · PaO₂ 285',
    clinicalSummaryFa:
      'بیمار ۴۷ ساله ۱۵ دقیقه پس از اکوکاردیوگرافی از راه مری (TEE) با بی‌حسی موضعی بنزوکائین دچار تنگی نفس، سردرد، گیجی و سیانوز خاکستری‌رنگ شده است. با وجود اکسیژن ۱۰۰٪، پالس‌اکسیمتر روی ۸۵٪ قفل شده ولی در ABG فشار PaO₂ برابر ۲۸۵ mmHg و رنگ خون شریانی «قهوه‌ای شکلاتی» است. کو-اکسیمتری MetHb برابر ۴۲٪ و اکسی‌هموگلوبین عملکردی (FO₂Hb) ۵۶٪ نشان می‌دهد.',
    clinicalSummaryEn:
      '47-year-old develops dyspnea, dizziness, and slate-gray cyanosis 15 minutes after transesophageal echocardiography using topical benzocaine spray. Despite 100% oxygen, pulse oximetry stays locked at 85% while ABG shows PaO₂ 285 mmHg and dark chocolate-brown arterial blood. Co-oximetry confirms MetHb 42% and functional oxyhemoglobin (FO₂Hb) 56%.',
    telemetryValues: [
      {
        id: 'methb',
        labelFa: 'مت‌هموگلوبین (MetHb)',
        labelEn: 'Co-Ox MetHb',
        value: '42.0',
        unit: '%',
        reference: '< 1.5',
        status: 'critical',
      },
      {
        id: 'fo2hb',
        labelFa: 'اکسی‌هموگلوبین (FO₂Hb)',
        labelEn: 'Functional O₂Hb',
        value: '56',
        unit: '%',
        reference: '94–99',
        status: 'critical',
      },
      {
        id: 'spo2',
        labelFa: 'پالس‌اکسیمتر (SpO₂)',
        labelEn: 'Pulse Ox (SpO₂)',
        value: '85',
        unit: '%',
        reference: 'Sat Gap!',
        status: 'critical',
      },
      {
        id: 'pao2',
        labelFa: 'فشار اکسیژن (PaO₂)',
        labelEn: 'Arterial PaO₂',
        value: '285',
        unit: 'mmHg',
        reference: '80–100',
        status: 'normal',
      },
    ],
    interpretationPromptFa:
      'چرا در این بیمار با وجود PaO₂ 285 mmHg، پالس‌اکسیمتر روی ۸۵٪ قفل شده و خون به رنگ شکلاتی است، و چرا دوزهای بیش‌ازحد متیلن بلو (> 4 mg/kg) به شکل متناقض خطرناک می‌شوند؟',
    interpretationPromptEn:
      'Why is pulse oximetry locked near 85% with chocolate-brown blood despite PaO₂ 285 mmHg, and why do excessive methylene blue doses (> 4 mg/kg) paradoxically worsen toxicity?',
    interpretationOptions: [
      {
        id: 'fe3_saturation_gap_and_paradoxical_mb_oxidation',
        isCorrect: true,
        labelFa:
          'بنزوکائین آهن هموگلوبین را از Fe²⁺ به Fe³⁺ (MetHb) اکسید کرده که قادر به حمل O₂ نیست و جذب نور مساوی در دو طول موج ایجاد می‌کند (قفل SpO₂ روی ~۸۵٪)؛ متیلن بلو در دوز ۱–۲ mg/kg به لوکومتیلن بلو تبدیل و آهن را احیا می‌کند اما در دوزهای بالا (> 4 mg/kg) خودش هموگلوبین را اکسید و خطر سندرم سروتونین (مهار MAO-A) ایجاد می‌کند',
        labelEn:
          'Benzocaine oxidizes heme iron (Fe²⁺ → Fe³⁺ MetHb), which cannot carry O₂ and absorbs red/infrared light equally (locking SpO₂ ~85%); methylene blue (1–2 mg/kg) reduces Fe³⁺ via NADPH/leucomethylene blue, whereas high doses (> 4 mg/kg) paradoxically oxidize Hb and trigger MAO-A serotonin syndrome',
        rationaleFa:
          'دقیق است! «شکاف اشباع اکسیژن» (PaO₂ بالا ولی SpO₂ ثابت ~۸۵٪) و خون شکلاتی علامت پاتوگنومونیک مت‌هموگلوبینمی است، و رعایت سقف دوز متیلن بلو (و غربالگری G6PD و مصرف SSRI) حیاتی است.',
        rationaleEn:
          'Exact! The classic saturation gap (high PaO₂, fixed ~85% SpO₂) + chocolate blood diagnoses MetHb; staying within 1–2 mg/kg avoids paradoxical oxidation and MAO-A serotonin toxicity.',
      },
      {
        id: 'cyanide_poisoning_causes_chocolate_blood_85',
        isCorrect: false,
        labelFa:
          'این تابلو ناشی از مسمومیت سیانید از اسپری بی‌حسی است و باید متیلن بلو را با دوز ۶ mg/kg تزریق کرد',
        labelEn:
          'This reflects cyanide toxicity from topical spray and requires 6 mg/kg IV methylene blue',
        rationaleFa:
          'بنزوکائین عامل کلاسیک مت‌هموگلوبینمی است نه سیانید، و دوز ۶ mg/kg متیلن بلو باعث اکسیداسیون متناقض، همولیز و سمیت شدید سروتونینی می‌شود.',
        rationaleEn:
          'Benzocaine triggers methemoglobinemia, not cyanide toxicity—and 6 mg/kg methylene blue causes paradoxical MetHb rebound and hemolysis.',
      },
      {
        id: 'high_pao2_means_no_hypoxia_observe_only',
        isCorrect: false,
        labelFa:
          'چون PaO₂ برابر ۲۸۵ است بافت‌ها اکسیژن کافی دارند و نیازی به پادزهر نیست',
        labelEn:
          'Because arterial PaO₂ is 285 mmHg, tissue oxygen delivery is intact and no antidote is needed',
        rationaleFa:
          'اکسیژن محلول در پلاسما (PaO₂) تنها کسر ناچیزی از حمل اکسیژن است؛ با MetHb 42% حمل اکسیژن توسط هموگلوبین سقوط کرده و منحنی تجزیه به چپ شیفت یافته و بیمار در خطر اسیدوز لاکتیک، تشنج و ایست قلبی است.',
        rationaleEn:
          'Dissolved plasma O₂ cannot sustain tissues when 42% of hemoglobin is oxidized and remaining Hb is left-shifted—STAT antidote therapy is life-saving.',
      },
    ],
    strategyPromptFa:
      'کدام پروتکل فوری برای نجات این بیمار بدون سابقه کمبود G6PD با MetHb 42% انتخاب طلایی است؟',
    strategyPromptEn:
      'Select the definitive emergency toxicology protocol for symptomatic MetHb 42% (G6PD-normal):',
    strategyOptions: [
      {
        id: 'stop_benzocaine_high_fio2_mb_1_2_mgkg_slow_iv',
        isCorrect: true,
        labelFa:
          'توقف عامل اکسیدان + اکسیژن ۱۰۰٪ جریان بالا + تزریق آهسته وریدی متیلن بلو ۱ تا ۲ mg/kg طی ۵ دقیقه (پس از بررسی G6PD و داروهای سروتونرژیک؛ در کمبود G6PD جایگزینی با ویتامین C دوز بالا)',
        labelEn:
          'Stop oxidizing agent + 100% high-flow O₂ + slow IV Methylene Blue 1–2 mg/kg over 5 min (after screening for G6PD deficiency & serotonergic drugs; use high-dose IV Ascorbic Acid if G6PD-deficient)',
        rationaleFa:
          'انتخاب طلایی! متیلن بلو طی ۳۰ تا ۶۰ دقیقه سطح MetHb را به‌شدت کاهش می‌دهد و اکسیژن ۱۰۰٪ اکسیژن محلول پلاسما و اشباع هموگلوبین احیاشده را به حداکثر می‌رساند.',
        rationaleEn:
          'Gold standard! IV methylene blue (1–2 mg/kg) rapidly reduces MetHb within 30–60 minutes while 100% FiO₂ maximizes dissolved and functional oxygen delivery.',
      },
      {
        id: 'methylene_blue_6mgkg_bolus_room_air',
        isCorrect: false,
        labelFa:
          'تزریق یکجای ۶ mg/kg متیلن بلو در هوای اتاق بدون اکسیژن مکمل',
        labelEn:
          'Push 6 mg/kg methylene blue bolus on room air without supplemental oxygen',
        rationaleFa:
          'دوز ۶ mg/kg از آستانه سمیت عبور کرده و خودش مت‌هموگلوبینمی متناقض و همولیز ایجاد می‌کند، و حذف اکسیژن کمکی هیپوکسی بافتی را تشدید می‌نماید.',
        rationaleEn:
          'Doses > 4 mg/kg paradoxically oxidize hemoglobin and cause hemolysis, while omitting high-flow O₂ worsens tissue hypoxia.',
      },
      {
        id: 'hyperbaric_co_only_no_methylene_blue',
        isCorrect: false,
        labelFa:
          'صرفاً تجویز فوروزماید و منتظر ماندن ۲۴ ساعته برای احیای خودبه‌خودی آنزیم سیتوکروم b5',
        labelEn:
          'Give furosemide alone and wait 24 hours for spontaneous cytochrome b5 reductase recovery',
        rationaleFa:
          'در MetHb > 30% (یا علائم هیپوکسی در > 20%)، صبر کردن ۲۴ ساعته باعث ایسکمی قلبی، تشنج و مرگ می‌شود.',
        rationaleEn:
          'At MetHb 42% with symptoms, waiting for spontaneous enzymatic reduction risks myocardial ischemia, seizures, and cardiac arrest.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر متیلن بلو وریدی (پنجره احیا بدون اکسیداسیون متناقض) و اکسیژن مکمل (FiO₂)',
      modeLabelEn:
        'Dual Titration: IV Methylene Blue (Avoid Paradoxical >3.5 mg/kg) & High-Flow FiO₂',
      primaryMetricLabelFa: 'مت‌هموگلوبین ۱۲h (MetHb)',
      primaryMetricLabelEn: '12h Methemoglobin',
      primaryMetricShort: 'MetHb',
      primaryMetricUnit: '%',
      primaryMetricDecimals: 1,
      primaryAxisMin: 0,
      primaryAxisMax: 55,
      primaryAxisMid: 28,
      baselinePrimaryMetric: 42.0,
      secondaryMetricLabelFa: 'اکسی‌هموگلوبین عملکردی',
      secondaryMetricLabelEn: '12h Functional O₂Hb',
      secondaryMetricShort: 'FO₂Hb',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 45,
      secondaryAxisMax: 100,
      secondaryAxisMid: 72,
      baselineSecondaryMetric: 56,
      clinicalIndexLabelFa: 'تعادل Fe²⁺ / Fe³⁺ هموگلوبین',
      clinicalIndexLabelEn: 'Heme Fe²⁺/Fe³⁺ State',
      primaryControl: {
        labelFa: 'دوز متیلن بلو وریدی',
        labelEn: 'IV Methylene Blue Dose',
        unit: 'mg/kg',
        min: 0,
        max: 7.0,
        step: 0.5,
        initial: 0,
        targetMin: 1.0,
        targetMax: 2.5,
        optimal: 1.5,
        decimals: 1,
      },
      secondaryControl: {
        labelFa: 'کسر اکسیژن دمی (FiO₂)',
        labelEn: 'Supplemental FiO₂',
        unit: '%',
        min: 20,
        max: 100,
        step: 10,
        initial: 20,
        targetMin: 80,
        targetMax: 100,
        optimal: 100,
        decimals: 0,
      },
      targetPrimaryMin: 1.5,
      targetPrimaryMax: 9.0,
      targetSecondaryMin: 88,
      targetSecondaryMax: 97,
      targetGoalFa:
        'تنظیم متیلن بلو در پنجره ایمن ۱٫۰–۲٫۵ mg/kg (بدون ورود به محدوده اکسیداسیون متناقض > 3.5 mg/kg) همراه با FiO₂ ۸۰–۱۰۰٪ تا MetHb به زیر ۹٪ و FO₂Hb به ۸۸–۹۷٪ برسند',
      targetGoalEn:
        'Titrate IV methylene blue inside 1.0–2.5 mg/kg (avoiding paradoxical oxidation > 3.5 mg/kg) plus FiO₂ 80–100% to drop MetHb to 1.5–9.0% and restore FO₂Hb to 88–97%',
      lowPrimaryNoteFa:
        'مت‌هموگلوبین به سطح پایه طبیعی رسیده است؛ از افزایش بیش‌ازحد دوز متیلن بلو خودداری کنید.',
      lowPrimaryNoteEn:
        'Methemoglobin has returned to baseline; avoid escalating methylene blue further.',
      targetNoteFa:
        'احیای طلایی هموگلوبین! متیلن بلو آهن Fe³⁺ را به Fe²⁺ بازگرداند، رنگ خون روشن شد، MetHb زیر ۹٪ سقوط کرد و اکسی‌هموگلوبین عملکردی تثبیت گردید.',
      targetNoteEn:
        'Optimal heme reduction! Methylene blue restored Fe³⁺ back to oxygen-carrying Fe²⁺, MetHb plunged below 9%, and functional oxyhemoglobin is stabilized.',
      highPrimaryNoteFa:
        'مت‌هموگلوبینمی بحرانی (MetHb > 9%)! اگر دوز متیلن بلو زیر ۱ mg/kg است آن را بالا ببرید، و اگر بالای ۳٫۵ mg/kg است فوراً کاهش دهید زیرا خود متیلن بلو در دوز بالا باعث اکسیداسیون متناقض و همولیز می‌شود!',
      highPrimaryNoteEn:
        'Critical MetHb (> 9%)! If methylene blue is < 1.0 mg/kg, raise it; if > 3.5 mg/kg, dial it DOWN—excess methylene blue paradoxically oxidizes Hb and risks serotonin syndrome!',
      lowSecondaryNoteFa:
        'اکسی‌هموگلوبین عملکردی ناکافی (FO₂Hb < 88%)! هم به دوز صحیح متیلن بلو (1.0–2.5 mg/kg) و هم به اکسیژن جریان بالا (FiO₂ 80–100%) نیاز است.',
      lowSecondaryNoteEn:
        'Insufficient functional oxyhemoglobin (FO₂Hb < 88%)! Ensure both target methylene blue (1.0–2.5 mg/kg) and high-flow supplemental oxygen (FiO₂ 80–100%).',
      highSecondaryNoteFa:
        'اکسی‌هموگلوبین عملکردی عالی است؛ از دوز افراطی متیلن بلو بپرهیزید.',
      highSecondaryNoteEn:
        'Functional oxyhemoglobin is excellent; avoid excessive methylene blue dosing.',
      extraHazardNoteFa:
        'هشدار سمیت متیلن بلو یا اکسیژن ناکافی! دوزهای > 3.5 mg/kg خطر اکسیداسیون متناقض و سندرم سروتونین (مهار MAO-A) دارند و FiO₂ باید ≥ 80% باشد.',
      extraHazardNoteEn:
        'Methylene blue toxicity or low-FiO₂ warning! Doses > 3.5 mg/kg risk paradoxical oxidation & MAO-A serotonin syndrome, and FiO₂ must be ≥ 80%.',
    },
    reassessmentPromptFa:
      'اگر ۳۰ دقیقه پس از تزریق متیلن بلو ۱٫۵ mg/kg سطح MetHb کاهش نیابد یا همولیز حاد با اجسام هاینز (Heinz bodies) ظاهر شود، کدام علت زمینه‌ای و درمان جایگزین باید فوراً مطرح گردد؟',
    reassessmentPromptEn:
      'If MetHb fails to fall 30 minutes after IV methylene blue 1.5 mg/kg or acute Heinz-body hemolysis develops, which underlying defect and rescue therapy must be considered?',
    reassessmentOptions: [
      {
        id: 'g6pd_deficiency_switch_to_iv_ascorbic_acid_or_exchange',
        isCorrect: true,
        labelFa:
          'کمبود آنزیم G6PD (نبود NADPH برای فعال‌سازی متیلن بلو)؛ توقف فوری متیلن بلو و جایگزینی با ویتامین C دوز بالای وریدی (Ascorbic Acid) و در موارد مقاوم تعویض خون (Exchange Transfusion)',
        labelEn:
          'G6PD deficiency (lack of NADPH needed to convert methylene blue to leucomethylene blue); stop methylene blue immediately and treat with high-dose IV Ascorbic Acid or exchange transfusion',
        rationaleFa:
          'دقیق است! در بیماران G6PD، متیلن بلو نه‌تنها بی‌اثر است بلکه همولیز اکسیداتیو شدید ایجاد می‌کند؛ ویتامین C وریدی یا تعویض خون درمان نجات‌بخش جایگزین است.',
        rationaleEn:
          'Correct! Without G6PD-derived NADPH, methylene blue cannot reduce MetHb and precipitates oxidative hemolysis—switch to IV ascorbic acid or exchange transfusion.',
      },
      {
        id: 'triple_methylene_blue_to_7_mgkg',
        isCorrect: false,
        labelFa:
          'سه‌برابر کردن دوز متیلن بلو به ۷ mg/kg برای غلبه بر مقاومت',
        labelEn:
          'Triple the methylene blue dose to 7 mg/kg to overcome resistance',
        rationaleFa:
          'افزایش دوز متیلن بلو در کمبود G6PD همولیز مرگبار و افزایش متناقض MetHb را به‌شدت تشدید می‌کند.',
        rationaleEn:
          'Escalating methylene blue in G6PD deficiency triggers catastrophic hemolysis and paradoxical methemoglobinemia.',
      },
      {
        id: 'reapply_benzocaine_to_calm_dyspnea',
        isCorrect: false,
        labelFa:
          'تکرار اسپری بی‌حسی موضعی بنزوکائین برای کاهش احساس تنگی نفس گلو',
        labelEn:
          'Reapply topical benzocaine spray to relieve throat dyspnea',
        rationaleFa:
          'بنزوکائین عامل اصلی بحران است و تکرار آن سطح MetHb را به محدوده کشنده (> 70%) می‌رساند.',
        rationaleEn:
          'Benzocaine is the offending oxidant—re-exposure pushes MetHb toward lethal levels (> 70%).',
      },
    ],
    pearlFa:
      'قانون طلایی مت‌هموگلوبینمی: خون شکلاتی + SpO₂ قفل روی ۸۵٪ با PaO₂ بالا = کو-اکسیمتری و متیلن بلو وریدی (۱–۲ mg/kg)؛ از دوز > 3.5 mg/kg (اکسیداسیون متناقض و مهار MAO-A) و مصرف در G6PD بپرهیزید.',
    pearlEn:
      'Methemoglobinemia golden rule: chocolate blood + fixed 85% SpO₂ despite high PaO₂ = co-oximetry + IV methylene blue (1–2 mg/kg); guard against > 3.5 mg/kg paradoxical oxidation, SSRI serotonin syndrome, and G6PD deficiency.',
  },
};

export const TOXICOLOGY_CASE_LIST: readonly ToxicologyCaseSpec[] =
  TOXICOLOGY_CASE_IDS.map((id) => TOXICOLOGY_CASES[id]);

export function getToxicologyCaseSpec(id: ToxicologyCaseId): ToxicologyCaseSpec {
  return TOXICOLOGY_CASES[id];
}

export function createInitialClinicalToxicologyState(): ClinicalToxicologyState {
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
  spec: ToxicologyControlSpec,
  rawValue: number,
): number {
  const safe = Number.isFinite(rawValue) ? rawValue : spec.initial;
  const clamped = Math.min(spec.max, Math.max(spec.min, safe));
  const steps = Math.round((clamped - spec.min) / spec.step);
  const snapped = spec.min + steps * spec.step;
  return roundTo(Math.min(spec.max, Math.max(spec.min, snapped)), spec.decimals);
}

export function simulateToxicologyTelemetry(
  spec: ToxicologyCaseSpec,
  rawPrimary: number,
  rawSecondary: number,
): ToxicologyTelemetrySimulation {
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
  let clinicalIndexText = 'Balanced';
  let extraHazard = false;

  if (spec.id === 'organophosphate_cholinergic') {
    // Primary control: Cumulative IV Atropine (0..20 mg, opt 8)
    // Secondary control: IV Pralidoxime 2-PAM (0..1000 mg/h, opt 600)
    const deliriumPenalty =
      primaryControlValue > 14 ? (primaryControlValue - 14) * 1.1 : 0;
    predictedPrimaryMetric = roundTo(
      Math.max(
        76,
        Math.min(
          99,
          84 +
            Math.min(12, primaryControlValue) * 1.15 +
            Math.min(600, secondaryControlValue) * 0.0055 -
            deliriumPenalty,
        ),
      ),
      0,
    );
    // At opt (8, 600): 84 + 9.2 + 3.3 = 97% (target 94-99%)

    const pamInfusionPenalty =
      secondaryControlValue > 800 ? (secondaryControlValue - 800) * 0.06 : 0;
    predictedSecondaryMetric = roundTo(
      Math.max(
        12,
        Math.min(
          98,
          18 +
            Math.min(700, secondaryControlValue) * 0.092 +
            Math.min(10, primaryControlValue) * 0.65 -
            pamInfusionPenalty,
        ),
      ),
      0,
    );
    // At opt (8, 600): 18 + 55.2 + 5.2 = 78% (target 65-90%)

    clinicalIndexText =
      primaryControlValue > 14
        ? 'DELIRIUM / HR>150!'
        : secondaryControlValue > 800
          ? '2-PAM LARYNGOSPASM!'
          : secondaryControlValue < 400
            ? 'AChE AGING RISK!'
            : primaryControlValue >= 6
              ? 'Lungs Dry · AChE OK'
              : 'Bronchorrhea Storm';
    extraHazard =
      primaryControlValue > 14 ||
      secondaryControlValue < 400 ||
      secondaryControlValue > 800;
  } else if (spec.id === 'tca_sodium_channel_toxicity') {
    // Primary control: IV Sodium Bicarbonate Load (0..200 mEq, opt 120)
    // Secondary control: Ventilator Rate RR (10..26 /min, opt 18)
    predictedPrimaryMetric = roundTo(
      Math.max(
        76,
        Math.min(
          178,
          156 -
            primaryControlValue * 0.43 -
            Math.max(0, secondaryControlValue - 12) * 1.4,
        ),
      ),
      0,
    );
    // At opt (120, 18): 156 - 51.6 - 8.4 = 96 ms (target 82-108 ms)

    predictedSecondaryMetric = roundTo(
      Math.max(
        7.16,
        Math.min(
          7.68,
          7.26 +
            primaryControlValue * 0.0014 +
            (secondaryControlValue - 12) * 0.0145,
        ),
      ),
      2,
    );
    // At opt (120, 18): 7.26 + 0.168 + 0.087 = 7.52 (target 7.48-7.55)

    clinicalIndexText =
      predictedSecondaryMetric > 7.55
        ? 'ALKALEMIA > 7.55!'
        : primaryControlValue < 80
          ? 'LOW Na⁺ LOAD!'
          : predictedPrimaryMetric <= 108 && predictedSecondaryMetric >= 7.48
            ? 'Na⁺ Channel Open'
            : 'QRS VT/VF Risk!';
    extraHazard =
      primaryControlValue < 80 ||
      predictedSecondaryMetric > 7.55 ||
      secondaryControlValue > 22;
  } else if (spec.id === 'ccb_refractory_shock') {
    // Primary control: High-Dose Insulin HIET (0..10 U/kg/h, opt 3.0)
    // Secondary control: IV Dextrose Support (0..1.0 g/kg/h, opt 0.5)
    predictedSecondaryMetric = roundTo(
      Math.max(
        32,
        Math.min(
          315,
          268 - primaryControlValue * 68 + secondaryControlValue * 170,
        ),
      ),
      0,
    );
    // At opt (3.0, 0.5): 268 - 204 + 85 = 149 mg/dL (target 110-185)
    // At (3.0, 0.0): 64 mg/dL (critical hypoglycemia!)

    const hypoKPenalty =
      primaryControlValue > 6.0 ? (primaryControlValue - 6.0) * 3.5 : 0;
    const neuroglycopeniaDrop =
      predictedSecondaryMetric < 75 ? (75 - predictedSecondaryMetric) * 0.25 : 0;
    predictedPrimaryMetric = roundTo(
      Math.max(
        38,
        Math.min(
          102,
          48 +
            Math.min(5.5, primaryControlValue) * 9.5 -
            hypoKPenalty -
            neuroglycopeniaDrop,
        ),
      ),
      0,
    );
    // At opt (3.0, 0.5): 48 + 28.5 = 77 mmHg (target 68-84)

    clinicalIndexText =
      predictedSecondaryMetric < 90
        ? 'HYPOGLYCEMIA!'
        : primaryControlValue > 6.0
          ? 'HYPOKALEMIA RISK!'
          : predictedPrimaryMetric >= 68 &&
              predictedPrimaryMetric <= 84 &&
              predictedSecondaryMetric <= 185
            ? 'HIET Euglycemic'
            : 'CCB Shock Active';
    extraHazard =
      primaryControlValue > 6.0 ||
      predictedSecondaryMetric < 110 ||
      predictedSecondaryMetric > 185;
  } else if (spec.id === 'methanol_toxic_alcohol') {
    // Primary control: IV Fomepizole Dose (0..25 mg/kg, opt 15)
    // Secondary control: Hemodialysis Blood Flow (0..400 mL/min, opt 300)
    const washoutRebound =
      secondaryControlValue >= 400 && primaryControlValue < 15 ? 4.2 : 0;
    const unblockedAdh =
      primaryControlValue < 10
        ? (10 - primaryControlValue) * 0.35 * (secondaryControlValue / 300)
        : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(
        0.8,
        Math.min(
          23.5,
          18.5 -
            Math.min(17.5, primaryControlValue) * 0.62 -
            secondaryControlValue * 0.026 +
            unblockedAdh +
            washoutRebound,
        ),
      ),
      1,
    );
    // At opt (15, 300): 18.5 - 9.3 - 7.8 = 1.4 mmol/L (target 0.5-4.5)

    predictedSecondaryMetric = roundTo(
      Math.max(
        10,
        Math.min(
          35,
          31 -
            Math.min(17.5, primaryControlValue) * 0.58 -
            secondaryControlValue * 0.035 +
            washoutRebound * 1.1,
        ),
      ),
      0,
    );
    // At opt (15, 300): 31 - 8.7 - 10.5 = 12 mEq/L (target 10-15)

    clinicalIndexText =
      washoutRebound > 0
        ? 'FOMEPIZOLE WASHOUT!'
        : primaryControlValue > 20
          ? 'DOSE > 20 mg/kg!'
          : primaryControlValue < 10
            ? 'ADH UNBLOCKED!'
            : secondaryControlValue < 200
              ? 'HD REQUIRED!'
              : 'Retina Protected';
    extraHazard =
      primaryControlValue < 10 ||
      primaryControlValue > 20 ||
      secondaryControlValue < 200 ||
      washoutRebound > 0;
  } else {
    // methemoglobinemia_cyanosis
    // Primary control: IV Methylene Blue (0..7.0 mg/kg, opt 1.5)
    // Secondary control: Supplemental FiO2 (20..100 %, opt 100)
    const effectiveReduction =
      38.5 * (1 - Math.exp(-2.05 * primaryControlValue));
    const paradoxOxidation =
      primaryControlValue > 3.5 ? (primaryControlValue - 3.5) * 7.5 : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(
        1.6,
        Math.min(52.0, 42.0 - effectiveReduction + paradoxOxidation),
      ),
      1,
    );
    // At opt (1.5, 100): 42.0 - 36.73 = 5.3% (target 1.5-9.0%)
    // At (5.0, 100): 3.5 + 11.25 = 14.8% (paradoxical oxidation!)

    const lowFio2Penalty =
      (100 - secondaryControlValue) *
      0.14 *
      Math.max(0, 1 - predictedPrimaryMetric / 42);
    predictedSecondaryMetric = roundTo(
      Math.max(
        46,
        Math.min(98, 98 - predictedPrimaryMetric - lowFio2Penalty),
      ),
      0,
    );
    // At init (0, 20): 98 - 42 - 0 = 56% (matches baseline!)
    // At opt (1.5, 100): 98 - 5.3 = 93% (target 88-97%)

    clinicalIndexText =
      primaryControlValue > 3.5
        ? 'PARADOX / MAO-A!'
        : predictedPrimaryMetric > 9.0
          ? 'Sat Gap · MetHb!'
          : secondaryControlValue < 80
            ? 'LOW FiO₂ SUPPORT'
            : 'Fe²⁺ Restored';
    extraHazard = primaryControlValue > 3.5 || secondaryControlValue < 80;
  }

  let primaryZone: ToxPrimaryZone = 'target';
  if (predictedPrimaryMetric < spec.titration.targetPrimaryMin) {
    primaryZone = 'low_hazard';
  } else if (predictedPrimaryMetric > spec.titration.targetPrimaryMax) {
    primaryZone = 'high_hazard';
  }

  let secondaryZone: ToxSecondaryZone = 'target';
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

  // Deterministic 12-hour dual-channel telemetry curves (25 samples: 0h..12h)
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

export function openToxicologyCase(
  state: ClinicalToxicologyState,
  caseId: ToxicologyCaseId,
): ClinicalToxicologyState {
  const spec = getToxicologyCaseSpec(caseId);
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

export function submitToxicologyInterpretation(
  state: ClinicalToxicologyState,
  optionId: string,
): ClinicalToxicologyState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getToxicologyCaseSpec(run.caseId);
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

export function submitToxicologyStrategy(
  state: ClinicalToxicologyState,
  optionId: string,
): ClinicalToxicologyState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getToxicologyCaseSpec(run.caseId);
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

export function setToxicologyPrimary(
  state: ClinicalToxicologyState,
  rawValue: number,
): ClinicalToxicologyState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getToxicologyCaseSpec(run.caseId);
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

export function setToxicologySecondary(
  state: ClinicalToxicologyState,
  rawValue: number,
): ClinicalToxicologyState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getToxicologyCaseSpec(run.caseId);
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

export function selectToxicologyReassessment(
  state: ClinicalToxicologyState,
  optionId: string,
): ClinicalToxicologyState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getToxicologyCaseSpec(run.caseId);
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

export function submitToxicologyStabilization(
  state: ClinicalToxicologyState,
): ClinicalToxicologyState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }

  const spec = getToxicologyCaseSpec(run.caseId);
  const sim = simulateToxicologyTelemetry(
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
          'هر دو کانال سم‌شناسی و پادزهر در محدوده ایمن تثبیت شدند! پیش از ثبت نهایی، پروتکل پیگیری بالینی را نیز انتخاب کنید.',
        feedbackEn:
          'Both toxicology and antidote telemetry channels are inside the safe window! Select the follow-up clinical surveillance protocol before confirming.',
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
  const toxPrecisionPercent = Math.max(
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
    Math.round(toxPrecisionPercent * 1.4) +
    timeBonus -
    totalMistakes * 65;
  const score = Math.max(250, Math.min(1000, rawScore));

  let stars: 1 | 2 | 3 = 1;
  if (totalMistakes === 0 && toxPrecisionPercent >= 85) {
    stars = 3;
  } else if (totalMistakes <= 2 && interpretationAccuracyPercent >= 70) {
    stars = 2;
  }

  const result: ToxicologyCaseResult = {
    caseId: run.caseId,
    score,
    stars,
    diagnosticMistakes: run.diagnosticMistakes,
    titrationMistakes: run.titrationMistakes,
    interpretationAccuracyPercent,
    toxPrecisionPercent,
    finalPrimaryValue: sim.predictedPrimaryMetric,
    finalPrimaryLabel: spec.titration.primaryMetricShort,
    finalPrimaryUnit: spec.titration.primaryMetricUnit,
    finalSecondaryValue: sim.predictedSecondaryMetric,
    finalSecondaryLabel: spec.titration.secondaryMetricShort,
    finalSecondaryUnit: spec.titration.secondaryMetricUnit,
    elapsedSeconds: run.elapsedSeconds,
  };

  const prevBest = state.caseResults[run.caseId];
  const mergedBest: ToxicologyCaseResult =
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

export function tickToxicologyCase(
  state: ClinicalToxicologyState,
  deltaSeconds: number,
): ClinicalToxicologyState {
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

export function returnToToxicologyHub(
  state: ClinicalToxicologyState,
): ClinicalToxicologyState {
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

export function openToxicologyCompleteView(
  state: ClinicalToxicologyState,
): ClinicalToxicologyState {
  const summary = computeClinicalToxicologySummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalToxicologySummary(
  state: ClinicalToxicologyState,
): ClinicalToxicologySummary {
  const totalCases = TOXICOLOGY_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let toxPrecSum = 0;

  for (const id of TOXICOLOGY_CASE_IDS) {
    const res = state.caseResults[id];
    if (res) {
      completedCount += 1;
      totalStars += res.stars;
      totalScore += res.score;
      interpAccSum += res.interpretationAccuracyPercent;
      toxPrecSum += res.toxPrecisionPercent;
    }
  }

  const averageInterpretationAccuracy =
    completedCount > 0 ? Math.round(interpAccSum / completedCount) : 0;
  const averageToxPrecision =
    completedCount > 0 ? Math.round(toxPrecSum / completedCount) : 0;
  const isComplete = completedCount === totalCases;

  let rank: ToxicologyRank = 'toxicology_intern';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'chief_toxicologist';
  } else if (isComplete && totalStars >= 11) {
    rank = 'clinical_toxicologist';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'poison_control_fellow';
  }

  return {
    completedCount,
    totalCases,
    isComplete,
    totalStars,
    maxStars,
    totalScore,
    averageInterpretationAccuracy,
    averageToxPrecision,
    rank,
  };
}
