import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const OBSTETRICS_CASE_IDS = [
  'severe_preeclampsia_eclampsia',
  'postpartum_hemorrhage_atony',
  'amniotic_fluid_embolism',
  'placental_abruption_fetal_distress',
  'peripartum_cardiomyopathy_edema',
] as const;

export type ObstetricsCaseId = (typeof OBSTETRICS_CASE_IDS)[number];

export type ObstetricsCategory =
  | 'hypertensive_neuro'
  | 'hemorrhage_placenta'
  | 'cardiopulmonary_ob';

export type ObstetricsFilterCategory = 'all' | ObstetricsCategory;

export type ObstetricsView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type ObstetricsStep =
  | 'interpretation'
  | 'strategy'
  | 'stabilization';

export type ObPrimaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type ObSecondaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type ObstetricsRank =
  | 'ob_intern'
  | 'peripartum_fellow'
  | 'mfm_specialist'
  | 'chief_maternal_fetal';

export interface ObstetricsTelemetryMetric {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface ObstetricsOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface ObstetricsControlSpec {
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

export interface ObstetricsTitrationSpec {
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
  primaryControl: ObstetricsControlSpec;
  secondaryControl: ObstetricsControlSpec;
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

export interface ObstetricsCaseSpec {
  id: ObstetricsCaseId;
  code: string;
  index: number;
  category: ObstetricsCategory;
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
  telemetryValues: readonly ObstetricsTelemetryMetric[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly ObstetricsOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly ObstetricsOptionSpec[];
  titration: ObstetricsTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly ObstetricsOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActiveObstetricsRun {
  caseId: ObstetricsCaseId;
  step: ObstetricsStep;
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

export interface ObstetricsCaseResult {
  caseId: ObstetricsCaseId;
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

export interface ClinicalObstetricsState {
  view: ObstetricsView;
  activeCaseId: ObstetricsCaseId | null;
  activeRun: ActiveObstetricsRun | null;
  lastResult: ObstetricsCaseResult | null;
  caseResults: Partial<Record<ObstetricsCaseId, ObstetricsCaseResult>>;
}

export interface ClinicalObstetricsSummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageStabilizationPrecision: number;
  rank: ObstetricsRank;
}

export interface ObstetricsTelemetrySimulation {
  primaryControlValue: number;
  secondaryControlValue: number;
  predictedPrimaryMetric: number;
  predictedSecondaryMetric: number;
  clinicalIndexText: string;
  primaryZone: ObPrimaryZone;
  secondaryZone: ObSecondaryZone;
  extraHazard: boolean;
  maternalFetalUnstable: boolean;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  primaryPoints: readonly { h: number; value: number }[];
  secondaryPoints: readonly { h: number; value: number }[];
}

export const OBSTETRICS_CASES: Record<ObstetricsCaseId, ObstetricsCaseSpec> = {
  severe_preeclampsia_eclampsia: {
    id: 'severe_preeclampsia_eclampsia',
    code: 'OBG-01',
    index: 0,
    category: 'hypertensive_neuro',
    primarySystem: 'nervous',
    targetAnatomyId: 'brain',
    targetScale: 'macro',
    titleFa: 'پره‌اکلامپسی شدید / اکلامپسی و مهار مسمومیت منیزیم (SBP 178 · Mg²⁺ 2.0)',
    titleEn: 'Severe Preeclampsia / Eclampsia & Magnesium Toxicity Guard (SBP 178, Mg²⁺ 2.0)',
    subtitleFa: 'کنترل ملایم فشار خون مادر (SBP 135–150) + پروفیلاکسی سولفات منیزیم با پنجره درمانی باریک',
    subtitleEn: 'Controlled Maternal BP Reduction (SBP 135–150) + Narrow-Window IV MgSO₄ Neuroprotection',
    patientProfileFa:
      'زن ۳۱ ساله · G1P0 هفته ۳۵ · فشار 178/114 · سردرد و کلونوس · پلاکت 92k · Mg²⁺ 2.0 · FHR 138',
    patientProfileEn:
      '31-year-old G1P0 at 35w · BP 178/114 mmHg · Headache & Clonus · Plt 92k · Mg²⁺ 2.0 · FHR 138',
    clinicalSummaryFa:
      'مادر ۳۱ ساله باردار هفته ۳۵ با سردرد شدید مقاوم، تاری دید، درد ربع فوقانی راست (RUQ)، کلونوس مچ پا، فشار خون ۱۷۸/۱۱۴ mmHg، پلاکت ۹۲٬۰۰۰ و ضربان قلب جنین ۱۳۸ bpm به زایشگاه اورژانسی منتقل شده است. دوز بارگیری سولفات منیزیم تازه آغاز شده و سطح پایه Mg²⁺ برابر ۲٫۰ mg/dL است.',
    clinicalSummaryEn:
      '31-year-old primigravida at 35 weeks presents to labor triage with refractory headache, visual scotomata, RUQ pain, ankle clonus, BP 178/114 mmHg, platelets 92,000/µL, and fetal heart rate 138 bpm. Magnesium loading has just begun from a baseline serum Mg²⁺ of 2.0 mg/dL.',
    telemetryValues: [
      {
        id: 'sbp',
        labelFa: 'فشار سیستولیک مادر (SBP)',
        labelEn: 'Maternal Systolic BP',
        value: '178',
        unit: 'mmHg',
        reference: '135–150',
        status: 'critical',
      },
      {
        id: 'mg',
        labelFa: 'منیزیم سرم (Mg²⁺)',
        labelEn: 'Serum Magnesium',
        value: '2.0',
        unit: 'mg/dL',
        reference: '4.8–7.2',
        status: 'caution',
      },
      {
        id: 'plt',
        labelFa: 'پلاکت خون (Plt)',
        labelEn: 'Platelet Count',
        value: '92',
        unit: 'k/µL',
        reference: '150–400',
        status: 'critical',
      },
      {
        id: 'fhr',
        labelFa: 'ضربان قلب جنین (FHR)',
        labelEn: 'Fetal Heart Rate',
        value: '138',
        unit: 'bpm',
        reference: '110–160',
        status: 'normal',
      },
    ],
    interpretationPromptFa:
      'در پره‌اکلامپسی شدید (SBP ≥ 160)، چرا هدف کاهش فشار خون مادر «۱۳۵ تا ۱۵۰ mmHg» است و نباید فشار خون را به‌طور تهاجمی به زیر ۱۲۰ mmHg رساند؟',
    interpretationPromptEn:
      'In severe preeclampsia (SBP ≥ 160 mmHg), why is the acute antihypertensive goal 135–150 mmHg rather than aggressively dropping BP below 120 mmHg?',
    interpretationOptions: [
      {
        id: 'prevent_maternal_ich_while_preserving_uteroplacental_flow',
        isCorrect: true,
        labelFa:
          'کاهش فشار زیر ۱۶۰ خطر خونریزی مغزی مادر را مهار می‌کند، اما افت شدید زیر ۱۳۰ به دلیل نبود اتورگولاسیون شریان‌های مارپیچی جفت باعث ایسکمی حاد رحمی-جفتی، برادی‌کاردی جنین و کاهش دفع کلیوی منیزیم می‌شود',
        labelEn:
          'Lowering SBP below 160 prevents maternal intracranial hemorrhage, whereas dropping below 130 impairs pressure-dependent uteroplacental perfusion, causing acute fetal distress and renal Mg²⁺ retention',
        rationaleFa:
          'دقیق است! بستر عروقی جفت به فشار پرفیوژن مادر وابسته است؛ بنابراین در دستورالعمل ACOG هدف کاهش کنترل‌شده به ۱۳۵–۱۵۰ mmHg است نه افت ناگهانی.',
        rationaleEn:
          'Exact! Uteroplacental circulation lacks robust autoregulation—ACOG targets controlled lowering to 135–150 mmHg to protect the maternal brain without starving the placenta.',
      },
      {
        id: 'drop_sbp_below_100_to_cure_preeclampsia',
        isCorrect: false,
        labelFa:
          'رساندن سریع SBP به زیر ۱۰۰ mmHg باعث معکوس شدن فوری آسیب اندوتلیال جفت و درمان قطعی پره‌اکلامپسی می‌شود',
        labelEn:
          'Dropping SBP rapidly below 100 mmHg reverses placental endothelial dysfunction and cures preeclampsia',
        rationaleFa:
          'درمان قطعی پره‌اکلامپسی تنها زایمان و خروج جفت است؛ افت فشار زیر ۱۱۰ باعث افت ناگهانی پرفیوژن جفتی و ایست قلبی جنین می‌شود.',
        rationaleEn:
          'Definitive cure requires delivery of the placenta; precipitous hypotension causes acute placental hypoperfusion and fetal bradycardia.',
      },
      {
        id: 'magnesium_alone_is_first_line_antihypertensive',
        isCorrect: false,
        labelFa:
          'سولفات منیزیم به تنهایی داروی خط اول پایین‌آورنده فشار خون است و نیازی به لابتالول یا نیکاردیپین نیست',
        labelEn:
          'Magnesium sulfate alone is the first-line antihypertensive agent, so labetalol or nicardipine is unnecessary',
        rationaleFa:
          'سولفات منیزیم ضدتشنج انتخابی برای پیشگیری از اکلامپسی است، نه داروی کنترل فشار خون شدید! برای SBP ≥ 160 باید حتماً داروی ضدفشار وریدی ظرف ۳۰–۶۰ دقیقه شروع شود.',
        rationaleEn:
          'MgSO₄ is a neuroprotective anticonvulsant, NOT a primary antihypertensive—severe BP (≥ 160/110) requires dedicated IV labetalol, hydralazine, or nicardipine within 30–60 minutes.',
      },
    ],
    strategyPromptFa:
      'کدام بسته درمانی خط اول برای مهار بحران فشار خون و پیشگیری از تشنج اکلامپسی در این مادر هفته ۳۵ استاندارد طلایی است؟',
    strategyPromptEn:
      'Select the gold-standard first-line bundle to prevent maternal stroke and eclamptic seizures in this 35-week patient:',
    strategyOptions: [
      {
        id: 'iv_labetalol_or_nicardipine_plus_mgso4_and_delivery_plan',
        isCorrect: true,
        labelFa:
          'تجویز فوری لابتالول وریدی (یا نیکاردیپین/نیفدیپین خوراکی سریع) برای هدف SBP 135–150 + بارگیری و نگهداری سولفات منیزیم (هدف Mg²⁺ 4.8–7.2 mg/dL) + برنامه‌ریزی زایمان پس از تثبیت مادر',
        labelEn:
          'Immediate IV labetalol (or nicardipine / immediate-release nifedipine) targeting SBP 135–150 + IV MgSO₄ load & maintenance (target Mg²⁺ 4.8–7.2 mg/dL) + expedited delivery after maternal stabilization',
        rationaleFa:
          'انتخاب طلایی! ترکیب کنترل ایمن فشار خون ظرف ۳۰–۶۰ دقیقه، سولفات منیزیم با پایش رفلکس/تنفس/ادرار و ختم بارداری پس از تثبیت، بالاترین بقا را برای مادر و جنین دارد.',
        rationaleEn:
          'Gold standard! Rapid safe BP control, therapeutic MgSO₄ seizure prophylaxis with bedside DTR/RR/UOP checks, and delivery once stabilized maximize maternal-fetal survival.',
      },
      {
        id: 'iv_ace_inhibitor_and_phenytoin_infusion',
        isCorrect: false,
        labelFa:
          'شروع انفوزیون مهارکننده ACE (انالاپریلات وریدی) همراه با فنی‌توئین وریدی به جای سولفات منیزیم',
        labelEn:
          'Start IV enalaprilat (ACE inhibitor) plus IV phenytoin instead of magnesium sulfate',
        rationaleFa:
          'مهارکننده‌های ACE در بارداری به دلیل آسیب کلیوی جنین و الیگوهیدرآمنیوس مطلقاً ممنوع‌اند، و سولفات منیزیم در پیشگیری از اکلامپسی به‌مراتب برتر از فنی‌توئین و دیازپام است.',
        rationaleEn:
          'ACE inhibitors are strictly contraindicated in pregnancy (fetal renal dysplasia), and MgSO₄ is proven superior to phenytoin and benzodiazepines for eclampsia.',
      },
      {
        id: 'delay_bp_treatment_give_aggressive_saline_bolus',
        isCorrect: false,
        labelFa:
          'تأخیر ۶ ساعته در درمان فشار خون و تزریق ۴ لیتر نرمال سالین سریع برای افزایش ادرار',
        labelEn:
          'Defer antihypertensive therapy for 6 hours while infusing 4 L of rapid normal saline to boost urine output',
        rationaleFa:
          'پره‌اکلامپسی شدید نشت عروقی بالا دارد؛ تزریق حجم زیاد کریستالوئید باعث ادم حاد ریوی کشنده می‌شود و تأخیر در کنترل فشار خطر سکته مغزی مادر را بالا می‌برد.',
        rationaleEn:
          'Severe preeclampsia carries high capillary permeability—fluid flooding precipitates flash pulmonary edema while delayed BP control risks maternal ICH.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان ضدفشار وریدی لابتالول/نیکاردیپین (پنجره SBP 135–150) و انفوزیون سولفات منیزیم (پنجره Mg²⁺ 4.8–7.2 بدون سمیت تنفسی)',
      modeLabelEn:
        'Dual Titration: IV Labetalol/Nicardipine Drive (SBP 135–150) & IV MgSO₄ Maintenance (Mg²⁺ 4.8–7.2 Toxicity Guard)',
      primaryMetricLabelFa: 'فشار سیستولیک ۱۲h (SBP)',
      primaryMetricLabelEn: '12h Maternal SBP',
      primaryMetricShort: 'SBP',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 100,
      primaryAxisMax: 200,
      primaryAxisMid: 150,
      baselinePrimaryMetric: 178,
      secondaryMetricLabelFa: 'منیزیم سرم ۱۲h (Mg²⁺)',
      secondaryMetricLabelEn: '12h Serum Mg²⁺',
      secondaryMetricShort: 'Mg²⁺',
      secondaryMetricUnit: 'mg/dL',
      secondaryMetricDecimals: 1,
      secondaryAxisMin: 1.5,
      secondaryAxisMax: 10.5,
      secondaryAxisMid: 6.0,
      baselineSecondaryMetric: 2.0,
      clinicalIndexLabelFa: 'ایمنی مادر و جفت',
      clinicalIndexLabelEn: 'Maternal-Fetal Guard',
      primaryControl: {
        labelFa: 'دوز ضدفشار وریدی (لابتالول/نیکاردیپین)',
        labelEn: 'IV Antihypertensive Drive (Labetalol/Nicardipine)',
        unit: '%',
        min: 0,
        max: 100,
        step: 10,
        initial: 0,
        targetMin: 50,
        targetMax: 70,
        optimal: 60,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'انفوزیون نگهدارنده سولفات منیزیم (MgSO₄)',
        labelEn: 'IV Magnesium Sulfate Maintenance',
        unit: 'g/h',
        min: 0,
        max: 5.0,
        step: 0.5,
        initial: 0,
        targetMin: 1.5,
        targetMax: 2.5,
        optimal: 2.0,
        decimals: 1,
      },
      targetPrimaryMin: 135,
      targetPrimaryMax: 150,
      targetSecondaryMin: 4.8,
      targetSecondaryMax: 7.2,
      targetGoalFa:
        'تثبیت SBP مادر در بازه ۱۳۵–۱۵۰ mmHg (مهار ICH بدون ایسکمی جفتی) + رساندن Mg²⁺ سرم به ۴٫۸–۷٫۲ mg/dL (انفوزیون ۱٫۵–۲٫۵ g/h) بدون حذف رفلکس و دپرسیون تنفسی',
      targetGoalEn:
        'Hold maternal SBP at 135–150 mmHg (preventing stroke without placental ischemia) while maintaining serum Mg²⁺ at 4.8–7.2 mg/dL (1.5–2.5 g/h) below reflex/respiratory toxicity',
      lowPrimaryNoteFa:
        'هشدار هیپوتانسیون و دیسترس جنینی (SBP < 135)! افت بیش از حد فشار خون پرفیوژن جفت را قطع کرده و دفع کلیوی منیزیم را کاهش می‌دهد؛ دوز ضدفشار را کم کنید.',
      lowPrimaryNoteEn:
        'Uteroplacental hypoperfusion hazard (SBP < 135 mmHg)! Over-lowering maternal BP compromises fetal blood flow and impairs renal Mg²⁺ clearance—dial back antihypertensive.',
      targetNoteFa:
        'تراز طلایی پره‌اکلامپسی! فشار خون مادر در پنجره ایمن ۱۳۵–۱۵۰ پایدار است، پرفیوژن جفت حفظ شده و منیزیم سرم در بازه ضدتشنج ایمن بدون سمیت قرار دارد.',
      targetNoteEn:
        'Optimal preeclampsia balance! Maternal SBP sits safely in 135–150 mmHg, uteroplacental perfusion is preserved, and serum Mg²⁺ provides seizure protection without toxicity.',
      highPrimaryNoteFa:
        'بحران فشار خون شدید مادر (SBP > 150)! خطر خونریزی مغزی و اکلامپسی همچنان بالاست؛ دوز لابتالول/نیکاردیپین وریدی را افزایش دهید.',
      highPrimaryNoteEn:
        'Persistent severe maternal hypertension (SBP > 150 mmHg)! Maternal hemorrhagic stroke risk remains critical—escalate IV labetalol/nicardipine.',
      lowSecondaryNoteFa:
        'سطح منیزیم زیر بازه درمانی (Mg²⁺ < 4.8)! خطر بروز تشنج اکلامپسی فعال است؛ انفوزیون نگهدارنده MgSO₄ را در محدوده ۱٫۵–۲٫۵ g/h تنظیم کنید.',
      lowSecondaryNoteEn:
        'Subtherapeutic serum Mg²⁺ (< 4.8 mg/dL)! Eclamptic seizure risk remains unguarded—increase IV MgSO₄ maintenance into 1.5–2.5 g/h.',
      highSecondaryNoteFa:
        'هشدار مسمومیت منیزیم (Mg²⁺ > 7.2)! حذف رفلکس کشککی و خطر ایست تنفسی در راه است؛ نرخ MgSO₄ را فوری کاهش دهید و کلسیم گلوکونات آماده نگه دارید.',
      highSecondaryNoteEn:
        'Magnesium toxicity hazard (Mg²⁺ > 7.2 mg/dL)! Risk of areflexia and respiratory arrest—reduce MgSO₄ immediately and have IV calcium gluconate ready.',
      extraHazardNoteFa:
        'قید ایمنی پره‌اکلامپسی فعال شد! دوز ضدفشار را در ۵۰–۷۰٪ و نرخ MgSO₄ را در ۱٫۵–۲٫۵ g/h نگه دارید تا همزمان از سکته مادر، ایسکمی جفت و سمیت منیزیم جلوگیری شود.',
      extraHazardNoteEn:
        'Preeclampsia safety guardrail triggered! Keep antihypertensive drive at 50–70% and MgSO₄ at 1.5–2.5 g/h to avoid stroke, placental hypoperfusion, or Mg²⁺ toxicity.',
    },
    reassessmentPromptFa:
      'دو ساعت بعد در پایش بالینی متوجه می‌شوید رفلکس تاندونی عمقی (کشککی) بیمار محو شده و تعداد تنفس به ۹ بار در دقیقه افت کرده است. اقدام فوری و حیاتی کدام است؟',
    reassessmentPromptEn:
      'Two hours later, bedside assessment reveals absent patellar deep tendon reflexes and respiratory rate dropping to 9 breaths/min. What is the immediate life-saving action?',
    reassessmentOptions: [
      {
        id: 'stop_mgso4_give_iv_calcium_gluconate_1g_check_renal',
        isCorrect: true,
        labelFa:
          'قطع فوری انفوزیون سولفات منیزیم + تزریق آهسته کلسیم گلوکونات وریدی (۱ گرم ۱۰٪ طی ۳ دقیقه) + حمایت اکسیژن/راه هوایی و چک اورژانسی سطح منیزیم و کراتینین سرم',
        labelEn:
          'Immediately stop MgSO₄ infusion + administer IV Calcium Gluconate 1 g (10%) slowly over 3 min + support airway/oxygenation and check stat serum Mg²⁺ & creatinine',
        rationaleFa:
          'دقیق است! کلسیم گلوکونات وریدی آنتاگونیست فوری منیزیم در پیوستگاه عصبی-عضلانی و میوکارد است و دپرسیون تنفسی را در چند دقیقه برمی‌گرداند.',
        rationaleEn:
          'Exact! IV calcium gluconate rapidly antagonizes magnesium at the neuromuscular junction and myocardium, reversing respiratory depression.',
      },
      {
        id: 'increase_mgso4_rate_for_presumed_seizure',
        isCorrect: false,
        labelFa:
          'دو برابر کردن سرعت سولفات منیزیم به تصور شروع تشنج مخفی',
        labelEn:
          'Double the MgSO₄ infusion rate assuming an occult subclinical seizure',
        rationaleFa:
          'افزایش منیزیم در بیمار با حذف رفلکس و برادپپنه باعث آپنه کامل و ایست قلبی مرگبار (Mg²⁺ > 12 mg/dL) می‌شود!',
        rationaleEn:
          'Escalating MgSO₄ during areflexia and bradypnea precipitates complete apnea and cardiac arrest.',
      },
      {
        id: 'give_iv_flumazenil_and_continue_mgso4',
        isCorrect: false,
        labelFa:
          'تجویز فلومازنیل وریدی و ادامه انفوزیون سولفات منیزیم با همان سرعت',
        labelEn:
          'Administer IV flumazenil while continuing MgSO₄ at the same rate',
        rationaleFa:
          'فلومازنیل پادزهر بنزودیازپین است و هیچ اثری بر مسمومیت منیزیم ندارد؛ همچنین می‌تواند آستانه تشنج را کاهش دهد.',
        rationaleEn:
          'Flumazenil reverses benzodiazepines—not magnesium—and lowers the seizure threshold.',
      },
    ],
    pearlFa:
      'قانون طلایی پره‌اکلامپسی شدید: SBP را با لابتالول/نیکاردیپین به ۱۳۵–۱۵۰ برسانید (نه پایین‌تر، برای حفظ جفت)، MgSO₄ را در پنجره ۴٫۸–۷٫۲ نگه دارید، و در حذف رفلکس/برادپپنه فوراً MgSO₄ را قطع و کلسیم گلوکونات ۱ گرم تزریق کنید.',
    pearlEn:
      'Severe preeclampsia golden rule: lower SBP gently to 135–150 mmHg to protect brain and placenta, keep Mg²⁺ at 4.8–7.2 mg/dL, and reverse areflexia/bradypnea immediately by stopping MgSO₄ + IV calcium gluconate 1 g.',
  },

  postpartum_hemorrhage_atony: {
    id: 'postpartum_hemorrhage_atony',
    code: 'OBG-02',
    index: 1,
    category: 'hemorrhage_placenta',
    primarySystem: 'reproductive',
    targetAnatomyId: 'uterus',
    targetScale: 'macro',
    titleFa: 'خونریزی شدید پس‌اززایمان (PPH) و آتونی رحم (QBL 1850 mL · SI 1.42)',
    titleEn: 'Severe Postpartum Hemorrhage (PPH) & Uterine Atony (QBL 1850 mL, SI 1.42)',
    subtitleFa: 'بسته یوتروتونیک + ترانگزامیک اسید (WOMAN) + بالن باکری و جبران فیبرینوژن بارداری',
    subtitleEn: 'Uterotonic Bundle + Early TXA (WOMAN Trial) + Bakri Tamponade & Fibrinogen Rescue',
    patientProfileFa:
      'زن ۲۸ ساله · G3P3 · ۲۵ دقیقه پس‌اززایمان · رحم شل (آتونیک) · QBL 1850 mL · SI 1.42 · فیبرینوژن 170',
    patientProfileEn:
      '28-year-old G3P3 · 25 min Post-Delivery · Boggy Uterus · QBL 1850 mL · SI 1.42 · Fibrinogen 170',
    clinicalSummaryFa:
      'مادر ۲۸ ساله پس از زایمان نوزاد ماکروزوم دچار خونریزی مداوم واژینال به حجم اندازه‌گیری‌شده ۱۸۵۰ mL شده است. رحم در لمس شل و بالای ناف قرار دارد، نبض ۱۳۲، فشار سیستولیک ۹۳ mmHg (شاخص شوک مامایی ۱٫۴۲) و فیبرینوژن پلاسما به ۱۷۰ mg/dL سقوط کرده است.',
    clinicalSummaryEn:
      '28-year-old multipara develops brisk bleeding (quantified blood loss 1,850 mL) 25 minutes after delivering a macrosomic infant. Uterine fundus is boggy above the umbilicus, HR 132 bpm, SBP 93 mmHg (Obstetric Shock Index 1.42), and plasma fibrinogen has dropped to 170 mg/dL.',
    telemetryValues: [
      {
        id: 'si',
        labelFa: 'شاخص شوک مامایی (SI)',
        labelEn: 'Obstetric Shock Index',
        value: '1.42',
        unit: 'HR/SBP',
        reference: '0.65–0.90',
        status: 'critical',
      },
      {
        id: 'fib',
        labelFa: 'فیبرینوژن پلاسما',
        labelEn: 'Plasma Fibrinogen',
        value: '170',
        unit: 'mg/dL',
        reference: '260–380',
        status: 'critical',
      },
      {
        id: 'qbl',
        labelFa: 'خونریزی اندازه‌گیری‌شده (QBL)',
        labelEn: 'Quantified Blood Loss',
        value: '1850',
        unit: 'mL',
        reference: '< 1000',
        status: 'critical',
      },
      {
        id: 'hr',
        labelFa: 'ضربان قلب مادر (HR)',
        labelEn: 'Maternal Heart Rate',
        value: '132',
        unit: 'bpm',
        reference: '70–100',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'چرا فیبرینوژن ۱۷۰ mg/dL که در فرد غیرباردار ممکن است خفیف به نظر برسد، در خونریزی پس‌اززایمان (PPH) یک «زنگ خطر بحرانی» و پیش‌بینی‌کننده مستقیم خونریزی کشنده است؟',
    interpretationPromptEn:
      'Why is a plasma fibrinogen of 170 mg/dL—borderline in non-pregnant adults—a critical red flag predicting massive progression in postpartum hemorrhage?',
    interpretationOptions: [
      {
        id: 'pregnancy_baseline_fibrinogen_400_600_below_200_signals_consumption',
        isCorrect: true,
        labelFa:
          'در ترم بارداری فیبرینوژن طبیعی ۴۰۰ تا ۶۰۰ mg/dL است؛ افت به زیر ۲۰۰ mg/dL نشانه مصرف شدید فاکتورهای انعقادی با ارزش اخباری مثبت نزدیک به ۱۰۰٪ برای پیشرفت به PPH شدید بوده و نیاز فوری به کرایوپرسیپیتات/فیبرینوژن دارد',
        labelEn:
          'Term pregnancy baseline fibrinogen is 400–600 mg/dL; a drop below 200 mg/dL carries nearly 100% positive predictive value for severe PPH progression and mandates immediate cryoprecipitate/fibrinogen replacement',
        rationaleFa:
          'دقیق است! در خونریزی مامایی اولین فاکتوری که به حد بحرانی سقوط می‌کند فیبرینوژن است و حفظ آن بالای ۲۵۰ mg/dL همراه با کنترل مکانیکی/دارویی رحم حیاتی است.',
        rationaleEn:
          'Exact! Fibrinogen is the first clotting factor to reach critical depletion in obstetric hemorrhage—restoring it above 250 mg/dL alongside uterine hemostasis is vital.',
      },
      {
        id: 'fibrinogen_is_irrelevant_until_below_50',
        isCorrect: false,
        labelFa:
          'فیبرینوژن تا زمانی که به زیر ۵۰ mg/dL نرسد در هموستاز بستر جفتی نقشی ندارد',
        labelEn:
          'Fibrinogen plays no role in placental-bed hemostasis until it drops below 50 mg/dL',
        rationaleFa:
          'بستر جفتی پس از زایمان جریان خون ۶۰۰–۸۰۰ mL/min دارد؛ فیبرینوژن زیر ۲۰۰ mg/dL لخته پایدار نمی‌سازد و باعث خونریزی غیرقابل مهار می‌شود.',
        rationaleEn:
          'The postpartum placental bed perfuses at 600–800 mL/min—levels below 200 mg/dL fail to form stable fibrin plugs.',
      },
      {
        id: 'shock_index_142_is_normal_physiological_postpartum',
        isCorrect: false,
        labelFa:
          'شاخص شوک ۱٫۴۲ و نبض ۱۳۲ پاسخ طبیعی پس از زایمان است و نیازی به فعال‌سازی پروتکل خونریزی نیست',
        labelEn:
          'A Shock Index of 1.42 and HR 132 bpm are normal postpartum physiology and do not warrant hemorrhage activation',
        rationaleFa:
          'شاخص شوک مامایی طبیعی زیر ۰٫۹ است؛ عدد بالای ۱٫۱ معادل از دست رفتن شدید حجم خون و نیاز فوری به فعال‌سازی بسته PPH و تزریق خون است.',
        rationaleEn:
          'Normal obstetric Shock Index is < 0.9; values > 1.1 indicate major blood loss requiring immediate OB hemorrhage protocol activation.',
      },
    ],
    strategyPromptFa:
      'کدام بسته اقدام هم‌زمان برای مهار آتونی رحم (علت ۱ از ۴T) و بازگرداندن هموستاز در این بیمار استاندارد طلایی است؟',
    strategyPromptEn:
      'Select the gold-standard simultaneous bundle to reverse uterine atony (Tone — 1st of the 4 Ts) and restore hemostasis:',
    strategyOptions: [
      {
        id: 'bimanual_massage_oxytocin_txa_bakri_ob_mtp_cryo',
        isCorrect: true,
        labelFa:
          'ماساژ دو‌دستی رحم + انفوزیون اکسی‌توسین و یوتروتونیک خط دوم + ترانگزامیک اسید ۱ گرم وریدی ظرف ۳ ساعت اول (مطالعه WOMAN) + تامپوناد بالن باکری در صورت تداوم + پروتکل خون مامایی و کرایوپرسیپیتات (هدف فیبرینوژن > 250)',
        labelEn:
          'Bimanual uterine massage + IV oxytocin & 2nd-line uterotonic + IV TXA 1 g within 3h (WOMAN trial) + Bakri balloon tamponade if refractory + OB MTP with cryoprecipitate (target fibrinogen > 250 mg/dL)',
        rationaleFa:
          'انتخاب طلایی! ترکیب کنترل مکانیکی/انقباضی رحم، مهار فیبرینولیز با TXA زودهنگام و جایگزینی هدفمند فیبرینوژن/خون، هم منبع خونریزی و هم کوآگولوپاتی مامایی را مهار می‌کند.',
        rationaleEn:
          'Gold standard! Pairing mechanical/uterotonic tone control with early TXA and fibrinogen-rich blood replacement halts both bleeding and obstetric coagulopathy.',
      },
      {
        id: 'infuse_5l_crystalloid_only_and_observe',
        isCorrect: false,
        labelFa:
          'تزریق ۵ لیتر کریستالوئید سرد بدون یوتروتونیک یا خون و تحت نظر گرفتن تا ۲ ساعت بعد',
        labelEn:
          'Infuse 5 L of cold crystalloid alone without uterotonics or blood products and observe for 2 hours',
        rationaleFa:
          'کریستالوئید زیاد فیبرینوژن باقی‌مانده را رقیق کرده و بدون انقباض رحم، بیمار در عرض دقایقی وارد شوک غیرقابل برگشت می‌شود.',
        rationaleEn:
          'Excess crystalloid dilutes remaining fibrinogen to critical failure while unopposed atony drains the maternal blood volume.',
      },
      {
        id: 'wait_for_crossmatch_before_giving_txa_or_massage',
        isCorrect: false,
        labelFa:
          'صبر کردن تا آماده شدن کامل کراس‌مچ و آزمایش‌های روتین پیش از شروع ماساژ رحم یا TXA',
        labelEn:
          'Wait for full crossmatch and formal lab panels before initiating uterine massage or TXA',
        rationaleFa:
          'در مطالعه WOMAN هر ۱۵ دقیقه تأخیر در تجویز TXA اثربخشی آن را ۱۰٪ کم می‌کند و ماساژ رحم باید در ثانیه اول آغاز شود.',
        rationaleEn:
          'Per the WOMAN trial, every 15-minute delay in TXA cuts survival benefit by 10%, and bimanual compression starts immediately.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان بسته یوتروتونیک/TXA/بالن باکری (مهار شاخص شوک ۰٫۶۵–۰٫۹۰) و پروتکل خون مامایی + کرایوپرسیپیتات (فیبرینوژن ۲۶۰–۳۸۰)',
      modeLabelEn:
        'Dual Titration: Uterotonic + TXA + Bakri Control (Shock Index 0.65–0.90) & OB MTP + Cryoprecipitate (Fibrinogen 260–380)',
      primaryMetricLabelFa: 'شاخص شوک ۱۲h (SI)',
      primaryMetricLabelEn: '12h Obstetric Shock Index',
      primaryMetricShort: 'SI',
      primaryMetricUnit: 'ratio',
      primaryMetricDecimals: 2,
      primaryAxisMin: 0.5,
      primaryAxisMax: 1.8,
      primaryAxisMid: 1.15,
      baselinePrimaryMetric: 1.42,
      secondaryMetricLabelFa: 'فیبرینوژن ۱۲h (Fib)',
      secondaryMetricLabelEn: '12h Plasma Fibrinogen',
      secondaryMetricShort: 'Fib',
      secondaryMetricUnit: 'mg/dL',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 100,
      secondaryAxisMax: 460,
      secondaryAxisMid: 280,
      baselineSecondaryMetric: 170,
      clinicalIndexLabelFa: 'انقباض رحم و هموستاز',
      clinicalIndexLabelEn: 'Uterine Tone & Hemostasis',
      primaryControl: {
        labelFa: 'شدت بسته یوتروتونیک + TXA + بالن باکری',
        labelEn: 'Uterotonic + TXA + Bakri Tamponade Drive',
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
        labelFa: 'واحدهای پروتکل خون مامایی و کرایو (OB MTP)',
        labelEn: 'OB MTP & Cryoprecipitate Support',
        unit: 'units',
        min: 0,
        max: 10,
        step: 1,
        initial: 0,
        targetMin: 4,
        targetMax: 6,
        optimal: 5,
        decimals: 0,
      },
      targetPrimaryMin: 0.65,
      targetPrimaryMax: 0.9,
      targetSecondaryMin: 260,
      targetSecondaryMax: 380,
      targetGoalFa:
        'بازگرداندن شاخص شوک مامایی (SI) به ۰٫۶۵–۰٫۹۰ با انقباض کامل رحم + TXA/باکری (۷۰–۹۰٪) و بالا بردن فیبرینوژن به ۲۶۰–۳۸۰ mg/dL با ۴–۶ واحد حمایت خون و کرایوپرسیپیتات',
      targetGoalEn:
        'Restore Obstetric Shock Index to 0.65–0.90 via full uterotonic/TXA/Bakri tone control (70–90%) while lifting plasma fibrinogen to 260–380 mg/dL with 4–6 OB MTP/cryo units',
      lowPrimaryNoteFa:
        'هشدار اضافه‌بار حجم و تزریق افراطی (SI < 0.65 / TACO)! حمایت خونی را بیش از نیاز افزایش ندهید تا ادم ریوی پس از زایمان ایجاد نشود.',
      lowPrimaryNoteEn:
        'Volume overload / TACO warning (SI < 0.65)! Avoid excessive transfusion once uterine bleeding is controlled.',
      targetNoteFa:
        'خونریزی پس‌اززایمان مهار شد! رحم سفت و منقبض است، شاخص شوک به محدوده طبیعی (< 0.90) برگشته و فیبرینوژن بارداری در سطح هموستاتیک پایدار است.',
      targetNoteEn:
        'Postpartum hemorrhage stabilized! Uterine tone is firm, Obstetric Shock Index is normalized (< 0.90), and plasma fibrinogen sits safely in the hemostatic range.',
      highPrimaryNoteFa:
        'شوک هموراژیک مامایی فعال است (SI > 0.90)! بدون انقباض مؤثر رحم (≥ 70%) و جایگزینی خون، خونریزی بستر جفتی ادامه می‌یابد.',
      highPrimaryNoteEn:
        'Active obstetric hemorrhagic shock (SI > 0.90)! Without effective uterine tone/tamponade (≥ 70%) and blood replacement, placental-bed bleeding continues.',
      lowSecondaryNoteFa:
        'کمبود بحرانی فیبرینوژن (Fib < 260)! خونریزی فعال فیبرینوژن را می‌بلعد؛ هم انقباض رحم و هم واحدهای کرایوپرسیپیتات/خون را افزایش دهید.',
      lowSecondaryNoteEn:
        'Critical hypofibrinogenemia (Fib < 260 mg/dL)! Ongoing bleeding consumes clotting factors—escalate both uterine tone control and cryoprecipitate/MTP units.',
      highSecondaryNoteFa:
        'فزونی تزریق فرآورده‌ها (Fib > 380)! خطر اضافه‌بار گردش خون ناشی از تزریق خون (TACO) و ترومبوز پس‌اززایمان بالا می‌رود؛ واحدهای اضافی را کم کنید.',
      highSecondaryNoteEn:
        'Over-transfusion hazard (Fib > 380 mg/dL)! Excess blood products elevate TACO pulmonary edema and postpartum thrombosis risk—step down units.',
      extraHazardNoteFa:
        'قید ایمنی PPH! بدون مهار رحم (≥ 60%) خونریزی متوقف نمی‌شود و تزریق کمتر از ۳ یا بیشتر از ۷ واحد تعادل همودینامیک/TACO را بر هم می‌زند.',
      extraHazardNoteEn:
        'PPH safety guardrail! Uterine tone control < 60% leaves active hemorrhage unstopped, while < 3 or > 7 units risks hypovolemia or TACO.',
    },
    reassessmentPromptFa:
      'اگر این بیمار سابقه آسم شدید و فشار خون مزمن داشته باشد، کدام انتخاب یوتروتونیک خط دوم ایمن است و کدام دو دارو مطلقاً ممنوع‌اند؟',
    reassessmentPromptEn:
      'If this patient has comorbid severe asthma and chronic hypertension, which second-line uterotonic is safe and which two are contraindicated?',
    reassessmentOptions: [
      {
        id: 'use_misoprostol_bakri_avoid_carboprost_and_methergine',
        isCorrect: true,
        labelFa:
          'استفاده از میزوپروستول (PGE1) + بالن باکری؛ اجتناب مطلق از کاربوپروست (PGF2α — خطر برونکواسپاسم کشنده در آسم) و متیل‌ارگونوین (خطر بحران فشار خون و سکته در هیپرتانسیون)',
        labelEn:
          'Use misoprostol (PGE1) + Bakri balloon; strictly avoid carboprost (15-methyl PGF2α — severe bronchospasm in asthma) and methylergonovine (hypertensive crisis in chronic HTN)',
        rationaleFa:
          'دقیق است! یادآوری طلایی آزمون و بالین مامایی: کاربوپروست در آسم ممنوع (برونکواسپاسم) و متیل‌ارگونوین در فشار خون بالا/پره‌اکلامپسی ممنوع است.',
        rationaleEn:
          'Exact! Classic OB pharmacology guardrail: carboprost is contraindicated in asthma (bronchoconstriction) and methylergonovine is contraindicated in hypertension/preeclampsia.',
      },
      {
        id: 'give_carboprost_im_plus_methylergonovine_iv_bolus',
        isCorrect: false,
        labelFa:
          'تزریق هم‌زمان کاربوپروست عضلانی و بولوس وریدی متیل‌ارگونوین به عنوان امن‌ترین ترکیب',
        labelEn:
          'Give IM carboprost combined with an IV push of methylergonovine as the safest pair',
        rationaleFa:
          'این ترکیب در بیمار مبتلا به آسم و هیپرتانسیون همزمان برونکواسپاسم شدید و بحران فشار خون/ایسکمی کرونری ایجاد می‌کند (ضمن اینکه متیل‌ارگونوین وریدی بولوس نیز ممنوع است).',
        rationaleEn:
          'This combination triggers catastrophic bronchospasm and severe hypertensive crisis—plus IV bolus methylergonovine is itself dangerous.',
      },
      {
        id: 'stop_oxytocin_and_give_iv_terbutaline',
        isCorrect: false,
        labelFa:
          'قطع اکسی‌توسین و تزریق تربوتالین وریدی برای شل کردن رحم',
        labelEn:
          'Stop oxytocin and give IV terbutaline to relax the uterine myometrium',
        rationaleFa:
          'تربوتالین یک توکولیتیک (شل‌کننده رحم) است و آتونی رحم و خونریزی را به‌شدت بدتر می‌کند!',
        rationaleEn:
          'Terbutaline is a tocolytic that relaxes the uterus and catastrophically worsens atonic hemorrhage.',
      },
    ],
    pearlFa:
      'قانون طلایی PPH: ارزیابی ۴T (Tone, Trauma, Tissue, Thrombin)، ماساژ و اکسی‌توسین فوری، TXA 1g ظرف ۳ ساعت اول، حفظ فیبرینوژن > 250 mg/dL، و به خاطر سپردن منع مصرف کاربوپروست در آسم و متیل‌ارگونوین در هیپرتانسیون.',
    pearlEn:
      'PPH golden rule: systematically check the 4 Ts, start massage + oxytocin + TXA 1 g within 3h, keep fibrinogen > 250 mg/dL, and never give carboprost in asthma or methylergonovine in hypertension.',
  },

  amniotic_fluid_embolism: {
    id: 'amniotic_fluid_embolism',
    code: 'OBG-03',
    index: 2,
    category: 'cardiopulmonary_ob',
    primarySystem: 'circulatory',
    targetAnatomyId: 'right_ventricle',
    targetScale: 'macro',
    titleFa: 'آمبولی مایع آمنیوتیک، نارسایی حاد بطن راست و DIC (SpO₂ 78% · MAP 50)',
    titleEn: 'Amniotic Fluid Embolism, Acute RV Failure & DIC (SpO₂ 78%, MAP 50)',
    subtitleFa: 'حمایت بطن راست و گشادکننده عروق ریوی بدون اضافه‌بار حجم + مهار کوآگولوپاتی برق‌آسا',
    subtitleEn: 'Right-Ventricular Support & Pulmonary Vasodilation Without Volume Overload + Fulminant DIC Rescue',
    patientProfileFa:
      'زن ۳۳ ساله · G2P1 حین فاز فعال زایمان · کلاپس ناگهانی · SpO₂ 78% · MAP 50 · PASP 64 · خونریزی IV',
    patientProfileEn:
      '33-year-old G2P1 in Active Labor · Sudden Collapse · SpO₂ 78% · MAP 50 · PASP 64 · Oozing IV Sites',
    clinicalSummaryFa:
      'زن ۳۳ ساله در حین زایمان فعال ناگهان دچار تنگی نفس برق‌آسا، سیانوز، افت اشباع اکسیژن به ۷۸٪، کلاپس همودینامیک (MAP 50 mmHg) و نشت خون از محل رگ‌های محیطی شده است. اکوکاردیوگرافی بالینی (POCUS) اتساع شدید بطن راست (RV) با فشار شریان ریوی ۶۴ mmHg و جابجایی سپتوم به سمت بطن چپ (D-sign) را نشان می‌دهد.',
    clinicalSummaryEn:
      '33-year-old in active labor develops abrupt hypoxia (SpO₂ 78%), cyanosis, hemodynamic collapse (MAP 50 mmHg), and diffuse oozing from venipuncture sites. Bedside POCUS shows acute severe right-ventricular dilation, PASP 64 mmHg, and interventricular septal flattening (D-sign).',
    telemetryValues: [
      {
        id: 'map',
        labelFa: 'فشار متوسط (MAP)',
        labelEn: 'Arterial MAP',
        value: '50',
        unit: 'mmHg',
        reference: '68–82',
        status: 'critical',
      },
      {
        id: 'spo2',
        labelFa: 'اشباع اکسیژن (SpO₂)',
        labelEn: 'Oxygen Saturation',
        value: '78',
        unit: '%',
        reference: '93–98',
        status: 'critical',
      },
      {
        id: 'pasp',
        labelFa: 'فشار شریان ریوی (PASP)',
        labelEn: 'Pulmonary Artery Pressure',
        value: '64',
        unit: 'mmHg',
        reference: '< 35',
        status: 'critical',
      },
      {
        id: 'dic',
        labelFa: 'وضعیت انعقاد (DIC)',
        labelEn: 'Coagulation / DIC',
        value: 'Active',
        unit: 'score 6',
        reference: 'Controlled',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'در فاز حاد آمبولی مایع آمنیوتیک (AFE) با بطن راست متسع و علامت D-sign، چرا تزریق تهاجمی ۴ تا ۵ لیتر مایع وریدی باعث تشدید کلاپس قلبی و مرگ می‌شود؟',
    interpretationPromptEn:
      'In acute amniotic fluid embolism with severe RV dilation and septal D-sign, why does aggressive 4–5 L fluid resuscitation paradoxically worsen cardiovascular collapse?',
    interpretationOptions: [
      {
        id: 'rv_overdistension_septal_shift_impairs_lv_filling_and_coronary_perfusion',
        isCorrect: true,
        labelFa:
          'وازواسپاسم شدید عروق ریوی پس‌بار بطن راست را بالا می‌برد؛ مایع اضافی بطن راست را بیش‌ازحد متسع کرده، سپتوم بین‌بطنی را به داخل بطن چپ هل می‌دهد (وابستگی متقابل بطنی)، پرشدگی بطن چپ را خفه و پرفیوژن کرونری RV را قطع می‌کند',
        labelEn:
          'Acute pulmonary vasospasm spikes RV afterload; excess fluid overdistends the RV, shifts the septum into the LV (ventricular interdependence), chokes LV filling, and collapses RV coronary perfusion',
        rationaleFa:
          'دقیق است! در نارسایی حاد بطن راست ناشی از AFE، مایع زیاد مثل ریختن بار اضافه روی یک پمپ مسدودشده است و هم MAP و هم SpO₂ را سقوط می‌دهد.',
        rationaleEn:
          'Exact! Flooding a failing pressure-overloaded RV shifts the septum leftward, slashing cardiac output and worsening alveolar pulmonary edema.',
      },
      {
        id: 'afe_is_pure_vasoplegia_cured_by_large_saline_boluses',
        isCorrect: false,
        labelFa:
          'آمبولی مایع آمنیوتیک صرفاً وازوپلژی محیطی ساده است و تنها با تزریق سریع ۵ لیتر سالین برطرف می‌شود',
        labelEn:
          'AFE is purely simple peripheral vasodilation best reversed with a rapid 5 L normal saline bolus',
        rationaleFa:
          'AFE یک طوفان آنافیلاکتوئید با وازواسپاسم شدید ریوی، نارسایی حاد بطن راست و DIC برق‌آسا است؛ بولوس ۵ لیتری باعث ایست قلبی سریع می‌شود.',
        rationaleEn:
          'AFE is an anaphylactoid triad of pulmonary hypertension/RV failure, LV dysfunction, and DIC—5 L saline precipitates rapid arrest.',
      },
      {
        id: 'heparin_bolus_dissolves_amniotic_debris_in_lungs',
        isCorrect: false,
        labelFa:
          'تزریق بولوس هپارین با دوز بالا ذرات مایع آمنیوتیک را در عروق ریه حل کرده و خونریزی را متوقف می‌کند',
        labelEn:
          'High-dose IV heparin bolus dissolves amniotic fluid debris in the pulmonary arteries and stops bleeding',
        rationaleFa:
          'بیمار دچار DIC خونریزی‌دهنده شدید است؛ هپارین دوز بالا خونریزی رحمی و داخلی را به فاجعه مرگبار تبدیل می‌کند.',
        rationaleEn:
          'With fulminant consumptive coagulopathy and an open placental bed, therapeutic heparin triggers catastrophic hemorrhage.',
      },
    ],
    strategyPromptFa:
      'کدام استراتژی احیای قلبی-ریوی و انعقادی خط اول برای مهار نارسایی حاد بطن راست و DIC در AFE بهترین است؟',
    strategyPromptEn:
      'Select the optimal cardiopulmonary and hemostatic strategy to stabilize acute RV failure and DIC in AFE:',
    strategyOptions: [
      {
        id: 'rv_inopressors_pulm_vasodilator_cautious_hemostatic_volume_aok',
        isCorrect: true,
        labelFa:
          'اکسیژن ۱۰۰٪ و تهویه محافظتی (پرهیز از PEEP بالا) + حمایت وازوپرسور/اینوتروپ بطن راست (نوراپی‌نفرین + دوبوتامین/میلرینون + نیتریک اکسید استنشاقی یا بسته A-OK) + جایگزینی محتاطانه و محدود فرآورده‌های خونی ۱:۱:۱ و کرایوپرسیپیتات بدون اضافه‌بار RV',
        labelEn:
          '100% O₂ & RV-protective ventilation (avoid high PEEP) + RV inopressor & pulmonary vasodilator support (norepinephrine + dobutamine/iNO ± A-OK adjuncts) + cautious volume-limited 1:1:1 + cryoprecipitate hemostasis',
        rationaleFa:
          'انتخاب طلایی! حفظ MAP برای پرفیوژن کرونری بطن راست، کاهش مقاومت عروق ریوی، محدود کردن حجم مایع و جبران زودهنگام فاکتورهای انعقادی اساس بقای بیمار AFE است.',
        rationaleEn:
          'Gold standard! Supporting RV perfusion pressure, unloading pulmonary vascular resistance, restricting fluid overload, and aggressively treating DIC with blood products saves lives in AFE.',
      },
      {
        id: 'high_peep_18_plus_5l_crystalloid_no_vasopressors',
        isCorrect: false,
        labelFa:
          'اعمال PEEP بالا (۱۸ cmH₂O) به همراه ۵ لیتر کریستالوئید و پرهیز کامل از وازوپرسور',
        labelEn:
          'Apply high PEEP (18 cmH₂O) with 5 L crystalloid while avoiding vasopressors',
        rationaleFa:
          'PEEP بالا پس‌بار بطن راست را بدتر می‌کند و مایع افراطی بدون وازوپرسور پرفیوژن کرونری RV را صفر می‌کند.',
        rationaleEn:
          'High PEEP further elevates RV afterload, while excess crystalloids without pressors eliminate RV coronary perfusion.',
      },
      {
        id: 'systemic_thrombolysis_tpa_during_active_labor',
        isCorrect: false,
        labelFa:
          'تجویز ترومبولیتیک سیستمیک (tPA) حین خونریزی فعال زایمانی و DIC',
        labelEn:
          'Administer systemic thrombolysis (IV tPA) during active labor and DIC',
        rationaleFa:
          'در AFE انسداد ناشی از واکنش آنافیلاکتوئید/واسکولار است و DIC فعال وجود دارد؛ tPA خونریزی کشنده ایجاد می‌کند.',
        rationaleEn:
          'AFE is driven by inflammatory pulmonary vasospasm with active DIC—systemic tPA causes lethal hemorrhage.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان حمایت بطن راست و گشادکننده ریوی (MAP 68–82 و SpO₂ 93–98) با جایگزینی محدود و هدفمند خون/کرایو (مهار اضافه‌بار RV > 2.8 L)',
      modeLabelEn:
        'Dual Titration: RV Inopressor & Pulmonary Vasodilator Support (MAP 68–82, SpO₂ 93–98) & Cautious Hemostatic Volume (RV Guard ≤ 2.8 L)',
      primaryMetricLabelFa: 'فشار متوسط ۱۲h (MAP)',
      primaryMetricLabelEn: '12h Arterial MAP',
      primaryMetricShort: 'MAP',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 40,
      primaryAxisMax: 105,
      primaryAxisMid: 72,
      baselinePrimaryMetric: 50,
      secondaryMetricLabelFa: 'اشباع اکسیژن ۱۲h (SpO₂)',
      secondaryMetricLabelEn: '12h Oxygen Saturation',
      secondaryMetricShort: 'SpO₂',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 70,
      secondaryAxisMax: 100,
      secondaryAxisMid: 85,
      baselineSecondaryMetric: 78,
      clinicalIndexLabelFa: 'بطن راست و اکسیژناسیون',
      clinicalIndexLabelEn: 'RV Load & Oxygenation',
      primaryControl: {
        labelFa: 'حمایت بطن راست و گشادکننده ریوی (Norepi/iNO)',
        labelEn: 'RV Inopressor & Pulmonary Vasodilator Drive',
        unit: '%',
        min: 0,
        max: 100,
        step: 10,
        initial: 0,
        targetMin: 60,
        targetMax: 80,
        optimal: 70,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'حجم احیای هموستاتیک محدود (۱:۱:۱ + کرایو)',
        labelEn: 'Cautious Hemostatic Volume (1:1:1 + Cryo)',
        unit: 'L',
        min: 0,
        max: 6.0,
        step: 0.5,
        initial: 0,
        targetMin: 1.5,
        targetMax: 2.5,
        optimal: 2.0,
        decimals: 1,
      },
      targetPrimaryMin: 68,
      targetPrimaryMax: 82,
      targetSecondaryMin: 93,
      targetSecondaryMax: 98,
      targetGoalFa:
        'تثبیت MAP در ۶۸–۸۲ mmHg و SpO₂ در ۹۳–۹۸٪ با حمایت بطن راست/گشادکننده ریوی (۶۰–۸۰٪) و حجم هموستاتیک کنترل‌شده ۱٫۵–۲٫۵ لیتر (پرهیز از اضافه‌بار RV بالای ۲٫۸ لیتر)',
      targetGoalEn:
        'Restore MAP to 68–82 mmHg and SpO₂ to 93–98% using RV inopressor/pulmonary vasodilator support (60–80%) and cautious hemostatic volume (1.5–2.5 L—never overloading RV > 2.8 L)',
      lowPrimaryNoteFa:
        'کلاپس بطن راست و شوک فعال (MAP < 68)! یا حمایت وازوپرسور/گشادکننده ریوی ناکافی است یا حجم بالای ۲٫۸ لیتر باعث جابجایی سپتوم RV شده است.',
      lowPrimaryNoteEn:
        'Active RV collapse & shock (MAP < 68 mmHg)! Either RV support is insufficient or > 2.8 L volume has triggered RV septal shift—check both controls.',
      targetNoteFa:
        'بحران آمبولی مایع آمنیوتیک مهار شد! فشار پرفیوژن کرونری بطن راست پایدار، اکسیژناسیون در ۹۳–۹۸٪ و بدون اضافه‌بار RV و ادم ریوی تثبیت شده است.',
      targetNoteEn:
        'AFE crisis stabilized! RV coronary perfusion pressure is restored, SpO₂ sits cleanly at 93–98%, and cautious volume avoids RV septal shift or pulmonary flooding.',
      highPrimaryNoteFa:
        'انقباض عروقی وازوپرسور بیش‌ازحد (MAP > 82)! افزایش افراطی پس‌بار سیستمیک و ریوی کار قلب را سنگین می‌کند؛ حمایت پرشور را کمی کاهش دهید.',
      highPrimaryNoteEn:
        'Excessive vasopressor afterload (MAP > 82 mmHg)! Over-constriction increases myocardial oxygen demand—step down support slightly.',
      lowSecondaryNoteFa:
        'هیپوکسمی حاد ادامه دارد (SpO₂ < 93%)! گشادسازی عروق ریوی را تقویت کنید و مراقب باشید حجم بالای ۲٫۸ لیتر ادم ریوی ایجاد نکند.',
      lowSecondaryNoteEn:
        'Persistent acute hypoxemia (SpO₂ < 93%)! Optimize pulmonary vasodilation/RV support and ensure volume stays ≤ 2.5 L to prevent alveolar edema.',
      highSecondaryNoteFa:
        'اشباع اکسیژن در سقف است؛ پارامترهای وازوپرسور را در محدوده هدف متعادل نگه دارید.',
      highSecondaryNoteEn:
        'Oxygenation is maximal; keep RV inopressor support balanced within target.',
      extraHazardNoteFa:
        'هشدار بحرانی بطن راست! حجم بیش از ۳ لیتر باعث اتساع حاد RV و سقوط MAP/SpO₂ می‌شود و حمایت زیر ۵۰٪ یا بالای ۸۵٪ همودینامیک را ناپایدار می‌کند.',
      extraHazardNoteEn:
        'Critical RV guardrail! Volume > 3.0 L triggers RV overdistension and collapse, while RV drive < 50% or > 85% destabilizes hemodynamics.',
    },
    reassessmentPromptFa:
      'اگر با وجود CPR باکیفیت در مادر باردار هفته ≥ ۲۰، بازگشت گردش خون خودبه‌خودی (ROSC) ظرف ۴ دقیقه رخ ندهد، اقدام نجات‌بخش استاندارد در دقیقه ۴ تا ۵ چیست؟',
    reassessmentPromptEn:
      'If return of spontaneous circulation (ROSC) does not occur within 4 minutes of high-quality CPR in a gravid patient ≥ 20 weeks, what is the standard life-saving action by minute 4–5?',
    reassessmentOptions: [
      {
        id: 'perimortem_cesarean_resuscitative_hysterotomy_at_4_5_min',
        isCorrect: true,
        labelFa:
          'انجام سزارین پری‌مورتم (هیستروتومی احیایی / Resuscitative Hysterotomy) بر بالین بیمار ظرف ۴ تا ۵ دقیقه برای آزادسازی فوری فشردگی آئورتوکاوال و نجات مادر و جنین',
        labelEn:
          'Perform bedside Perimortem Cesarean Delivery (Resuscitative Hysterotomy) within 4–5 minutes to immediately relieve aortocaval compression and rescue both mother and fetus',
        rationaleFa:
          'دقیق است! تخلیه رحم در دقیقه ۴–۵ بازگشت وریدی مادر را تا ۶۰–۸۰٪ افزایش می‌دهد و شانس بقای مادر و نوزاد را به‌شدت بالا می‌برد—نباید زمان را برای انتقال به اتاق عمل تلف کرد.',
        rationaleEn:
          'Exact! Bedside resuscitative hysterotomy at 4–5 minutes boosts maternal venous return by up to 60–80%, dramatically improving both maternal and neonatal survival.',
      },
      {
        id: 'continue_supine_cpr_30_min_before_considering_delivery',
        isCorrect: false,
        labelFa:
          'ادامه CPR در وضعیت طاق‌باز کامل به مدت ۳۰ دقیقه و عدم انجام زایمان تا بازگشت نبض مادر',
        labelEn:
          'Continue flat supine CPR for 30 minutes and defer delivery until maternal pulse returns',
        rationaleFa:
          'فشردگی ورید اجوف تحتانی توسط رحم حامله مانع پرشدگی قلب در CPR می‌شود؛ تأخیر بیش از ۵ دقیقه شانس بقای مغزی مادر و جنین را از بین می‌برد.',
        rationaleEn:
          'Aortocaval compression severely impairs CPR venous return; delaying beyond 5 minutes destroys maternal and fetal survival chances.',
      },
      {
        id: 'transfer_to_radiology_for_ct_angiography_during_arrest',
        isCorrect: false,
        labelFa:
          'انتقال بیمار حین ایست قلبی به بخش سی‌تی‌اسکن برای تأیید تشخیص آمبولی',
        labelEn:
          'Transport the arresting patient to CT angiography to confirm the embolism diagnosis',
        rationaleFa:
          'تشخیص AFE بالینی است و انتقال بیمار ناپایدار یا در حال احیا به سی‌تی‌اسکن خطای مرگبار است.',
        rationaleEn:
          'AFE is a clinical diagnosis; moving an arresting patient to radiology is fatal.',
      },
    ],
    pearlFa:
      'قانون طلایی AFE: حمایت تهاجمی بطن راست (نوراپی‌نفرین/اینوتروپ/گشادکننده ریوی)، پرهیز مطلق از اضافه‌بار مایع (> 2.5 L)، اصلاح زودهنگام DIC با ۱:۱:۱ + کرایو، و هیستروتومی احیایی در دقیقه ۴–۵ در صورت ایست قلبی.',
    pearlEn:
      'AFE golden rule: support the failing RV (vasopressors/inotropes/pulmonary vasodilators), strictly avoid fluid overload (> 2.5 L), treat DIC early with 1:1:1 + cryo, and perform bedside resuscitative hysterotomy at 4–5 min if arresting.',
  },

  placental_abruption_fetal_distress: {
    id: 'placental_abruption_fetal_distress',
    code: 'OBG-04',
    index: 3,
    category: 'hemorrhage_placenta',
    primarySystem: 'reproductive',
    targetAnatomyId: 'uterus',
    targetScale: 'meso',
    titleFa: 'دکولمان جفت، فشردگی آئورتوکاوال و دیسترس جنینی (FHR 88 · MAP 58)',
    titleEn: 'Placental Abruption, Aortocaval Compression & Fetal Distress (FHR 88, MAP 58)',
    subtitleFa: 'جابجایی چپ رحم (LUD) + احیای متعادل و تیتر فنیل‌افرین بدون وازواسپاسم شریان رحمی',
    subtitleEn: 'Left Uterine Displacement (LUD) + Balanced Volume & Phenylephrine Guarding Spiral Arteries',
    patientProfileFa:
      'زن ۳۶ ساله · G4P2 هفته ۳۳ · درد شکمی ناگهانی و رحم تخته · خونریزی تیره · MAP 58 · FHR 88 bpm',
    patientProfileEn:
      '36-year-old G4P2 at 33w · Sudden Pain & Woody Uterus · Dark Bleeding · MAP 58 · FHR 88 bpm',
    clinicalSummaryFa:
      'مادر ۳۶ ساله هفته ۳۳ با درد شدید و مداوم شکم، رحم سفت و تتانیک (Woody Uterus) و خونریزی واژینال تیره در وضعیت طاق‌باز پذیرش شده است. فشار متوسط مادر ۵۸ mmHg، هموگلوبین ۸٫۲ g/dL و نوار قلب جنین (CTG) افت طولانی ضربان قلب جنین به ۸۸ bpm (دیسترس حاد) را نشان می‌دهد.',
    clinicalSummaryEn:
      '36-year-old at 33 weeks presents supine with sudden severe abdominal pain, a hypertonic woody uterus, and dark vaginal bleeding. Maternal MAP is 58 mmHg, Hb is 8.2 g/dL, and fetal tracing shows prolonged bradycardia at 88 bpm.',
    telemetryValues: [
      {
        id: 'fhr',
        labelFa: 'ضربان قلب جنین (FHR)',
        labelEn: 'Fetal Heart Rate',
        value: '88',
        unit: 'bpm',
        reference: '115–155',
        status: 'critical',
      },
      {
        id: 'map',
        labelFa: 'فشار متوسط مادر (MAP)',
        labelEn: 'Maternal MAP',
        value: '58',
        unit: 'mmHg',
        reference: '70–88',
        status: 'critical',
      },
      {
        id: 'hb',
        labelFa: 'هموگلوبین مادر (Hb)',
        labelEn: 'Maternal Hemoglobin',
        value: '8.2',
        unit: 'g/dL',
        reference: '10.5–13.5',
        status: 'caution',
      },
      {
        id: 'tone',
        labelFa: 'تون رحم (تاکوسیستول)',
        labelEn: 'Uterine Tone',
        value: 'Woody',
        unit: 'tetanic',
        reference: 'Soft',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'در مادر باردار هفته ۳۳ با دکولمان جفت و دیسترس جنینی (FHR 88)، چرا جابجایی فوری رحم به سمت چپ (Left Uterine Displacement) ضروری است و چرا وازوپرسور دوز بالا (> 60 mcg/min) ضربان جنین را دوباره سقوط می‌دهد؟',
    interpretationPromptEn:
      'In a 33-week placental abruption with fetal bradycardia (FHR 88), why is immediate Left Uterine Displacement (LUD) essential, and why does excessive vasopressor (> 60 mcg/min) worsen fetal heart rate?',
    interpretationOptions: [
      {
        id: 'lud_relieves_ivc_compression_while_excess_alpha_constricts_uterine_arteries',
        isCorrect: true,
        labelFa:
          'در وضعیت طاق‌باز، رحم حامله ورید اجوف تحتانی (IVC) و آئورت را فشرده و برون‌ده قلبی مادر را تا ۳۰٪ کم می‌کند؛ LUD بازگشت وریدی را فوراً آزاد می‌کند، اما دوز بالای آلفا-آگونیست شریان‌های مارپیچی رحم را منقبض کرده و اکسیژن‌رسانی جنین را مختل می‌کند',
        labelEn:
          'Supine positioning compresses the IVC and aorta, cutting maternal cardiac output by up to 30%; LUD immediately restores venous return, while excessive alpha-vasopressor constricts uterine spiral arteries and starves the fetus',
        rationaleFa:
          'دقیق است! احیای داخل‌رحمی (Intrauterine Resuscitation) بر رفع فشردگی آئورتوکاوال، اکسیژن و جایگزینی حجم استوار است—با دوز دقیق و معتدل وازوپرسور.',
        rationaleEn:
          'Exact! Intrauterine resuscitation relies on relieving aortocaval compression, O₂, and volume replacement—using only measured vasopressor titration.',
      },
      {
        id: 'digital_cervical_exam_first_before_ultrasound_or_lud',
        isCorrect: false,
        labelFa:
          'نخستین اقدام باید معاینه انگشتی عمیق دهانه رحم در وضعیت طاق‌باز کامل برای رد جفت سرراهی باشد',
        labelEn:
          'First perform a deep digital vaginal exam while flat supine to rule out placenta previa',
        rationaleFa:
          'معاینه انگشتی واژینال در خونریزی نیمه دوم بارداری پیش از رد سونوگرافیک جفت سرراهی (Placenta Previa) مطلقاً ممنوع است و می‌تواند خونریزی فاجعه‌بار ایجاد کند!',
        rationaleEn:
          'Digital vaginal exam in third-trimester bleeding before ultrasound excludes placenta previa is strictly contraindicated due to torrential hemorrhage risk.',
      },
      {
        id: 'push_maternal_map_above_105_with_high_dose_vasopressor',
        isCorrect: false,
        labelFa:
          'بالا بردن MAP مادر به بالای ۱۰۵ mmHg با وازوپرسور دوز بالا خون‌رسانی جفت را به حداکثر می‌رساند',
        labelEn:
          'Driving maternal MAP above 105 mmHg with high-dose vasopressor maximizes placental blood flow',
        rationaleFa:
          'فشار بیش‌ازحد و انقباض شریان‌های رحمی هم خونریزی پشت جفت (دکولمان) را تشدید می‌کند و هم پرفیوژن جنین را قطع می‌کند.',
        rationaleEn:
          'Excessive pressor vasoconstriction both chokes spiral-artery flow and accelerates retroplacental hematoma expansion.',
      },
    ],
    strategyPromptFa:
      'کدام پروتکل احیای داخل‌رحمی و مامایی پیش از انتقال فوری به اتاق عمل سزارین اورژانسی بهترین است؟',
    strategyPromptEn:
      'Select the optimal intrauterine resuscitation and obstetric protocol while preparing for emergent operative delivery:',
    strategyOptions: [
      {
        id: 'lud_high_flow_o2_two_large_iv_blood_gentle_phenylephrine_emergent_or',
        isCorrect: true,
        labelFa:
          'جابجایی چپ رحم (LUD / پهلوی چپ) + اکسیژن مکمل + دو رگ بزرگ محیطی و احیای متعادل خون/کریستالوئید + تیتر ملایم فنیل‌افرین در حد حفظ MAP 70–88 + آماده‌سازی فوری اتاق عمل سزارین (و پرهیز از معاینه واژینال کور)',
        labelEn:
          'Left Uterine Displacement + supplemental O₂ + dual large-bore IVs with balanced blood/fluid resuscitation + gentle phenylephrine titrated to MAP 70–88 + immediate OR cesarean readiness (no blind vaginal exam)',
        rationaleFa:
          'انتخاب طلایی! رفع فشردگی آئورتوکاوال + احیای حجم و اکسیژن‌رسانی، سریع‌ترین مسیر برای احیای پرفیوژن جفتی تا انجام زایمان اورژانسی است.',
        rationaleEn:
          'Gold standard! LUD plus volume, oxygen, and measured maternal MAP support bridge fetal oxygenation immediately into emergent delivery.',
      },
      {
        id: 'give_oxytocin_high_dose_to_accelerate_contractions',
        isCorrect: false,
        labelFa:
          'تجویز دوز بالای اکسی‌توسین برای افزایش انقباضات رحم تتانیک و انتظار برای زایمان طبیعی',
        labelEn:
          'Infuse high-dose oxytocin to intensify uterine contractions and await vaginal delivery',
        rationaleFa:
          'رحم در دکولمان از قبل تتانیک و هیپرتونیک است؛ اکسی‌توسین با تشدید تاکوسیستول اکسیژن‌رسانی جنین را کاملاً قطع می‌کند.',
        rationaleEn:
          'The abrupted uterus is already hypertonic—oxytocin worsens tachysystole and obliterates remaining fetal oxygenation.',
      },
      {
        id: 'keep_supine_and_start_magnesium_tocolysis_for_48h',
        isCorrect: false,
        labelFa:
          'نگه داشتن بیمار در حالت طاق‌باز و شروع توکولیز ۴۸ ساعته با وجود دیسترس جنینی حاد (FHR 88)',
        labelEn:
          'Keep the patient supine and start 48-hour tocolysis despite acute fetal bradycardia (FHR 88)',
        rationaleFa:
          'توکولیز در دکولمان جفت با ناپایداری مادر یا دیسترس جنینی (Category III) مطلقاً ممنوع است و تنها مرگ جنین و خونریزی مادر را حتمی می‌کند.',
        rationaleEn:
          'Tocolysis is contraindicated in placental abruption with maternal instability or fetal distress—expedited delivery is mandatory.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان LUD + احیای حجم/اکسیژن (بازیابی FHR 115–155) و فنیل‌افرین ملایم (حفظ MAP مادر ۷۰–۸۸ بدون وازواسپاسم شریان مارپیچی)',
      modeLabelEn:
        'Dual Titration: LUD + Volume/O₂ Resuscitation (Recover FHR 115–155) & Gentle Phenylephrine (Maternal MAP 70–88 Guarding Spiral Arteries)',
      primaryMetricLabelFa: 'ضربان جنین ۱۲h (FHR)',
      primaryMetricLabelEn: '12h Fetal Heart Rate',
      primaryMetricShort: 'FHR',
      primaryMetricUnit: 'bpm',
      primaryMetricDecimals: 0,
      primaryAxisMin: 70,
      primaryAxisMax: 180,
      primaryAxisMid: 125,
      baselinePrimaryMetric: 88,
      secondaryMetricLabelFa: 'فشار متوسط مادر ۱۲h (MAP)',
      secondaryMetricLabelEn: '12h Maternal MAP',
      secondaryMetricShort: 'MAP',
      secondaryMetricUnit: 'mmHg',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 48,
      secondaryAxisMax: 112,
      secondaryAxisMid: 80,
      baselineSecondaryMetric: 58,
      clinicalIndexLabelFa: 'پرفیوژن رحمی-جفتی',
      clinicalIndexLabelEn: 'Uteroplacental Flow',
      primaryControl: {
        labelFa: 'جابجایی چپ رحم (LUD) + احیای خون و اکسیژن',
        labelEn: 'Left Uterine Displacement + Blood & O₂ Drive',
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
        labelFa: 'انفوزیون فنیل‌افرین (دوز محافظت شریان رحمی)',
        labelEn: 'Phenylephrine Infusion (Uterine Artery Guard)',
        unit: 'mcg/min',
        min: 0,
        max: 100,
        step: 10,
        initial: 0,
        targetMin: 20,
        targetMax: 50,
        optimal: 30,
        decimals: 0,
      },
      targetPrimaryMin: 115,
      targetPrimaryMax: 155,
      targetSecondaryMin: 70,
      targetSecondaryMax: 88,
      targetGoalFa:
        'بازیابی ضربان قلب جنین (FHR) به بازه سالم ۱۱۵–۱۵۵ bpm و تثبیت MAP مادر در ۷۰–۸۸ mmHg با LUD + احیای حجم (۷۰–۹۰٪) و فنیل‌افرین ملایم ۲۰–۵۰ mcg/min (بدون وازواسپاسم رحمی > 55)',
      targetGoalEn:
        'Recover FHR into the reassuring 115–155 bpm window and stabilize maternal MAP at 70–88 mmHg via LUD + blood/O₂ (70–90%) plus gentle phenylephrine (20–50 mcg/min—avoiding spiral-artery vasospasm > 55)',
      lowPrimaryNoteFa:
        'برادی‌کاردی و دیسترس جنینی فعال (FHR < 115)! یا LUD و احیای حجم ناکافی است یا فنیل‌افرین بالا (> 55 mcg/min) شریان‌های مارپیچی جفت را منقبض کرده است.',
      lowPrimaryNoteEn:
        'Active fetal bradycardia & distress (FHR < 115 bpm)! Either LUD/volume resuscitation is insufficient or high-dose phenylephrine (> 55 mcg/min) is constricting spiral arteries.',
      targetNoteFa:
        'احیای داخل‌رحمی موفق! فشردگی آئورتوکاوال برطرف شده، فشار خون مادر در ۷۰–۸۸ mmHg پایدار است و ضربان جنین به محدوده اطمینان‌بخش برگشته است.',
      targetNoteEn:
        'Successful intrauterine resuscitation! Aortocaval compression is relieved, maternal MAP is steady at 70–88 mmHg, and fetal heart rate has rebounded safely.',
      highPrimaryNoteFa:
        'تاکی‌کاردی جنینی (FHR > 155)! استرس هیپوکسیک یا تحریک بیش‌ازحد؛ احیای حجم و وازوپرسور را در بازه متعادل نگه دارید.',
      highPrimaryNoteEn:
        'Fetal tachycardia (FHR > 155 bpm)! Keep intrauterine resuscitation and pressor drive within target balance.',
      lowSecondaryNoteFa:
        'هیپوتانسیون مادر ادامه دارد (MAP < 70)! بدون بازگشت وریدی کافی (LUD) و حمایت ملایم فنیل‌افرین، پرفیوژن جفت حفظ نمی‌شود.',
      lowSecondaryNoteEn:
        'Persistent maternal hypotension (MAP < 70 mmHg)! Increase LUD/volume resuscitation and gentle phenylephrine support.',
      highSecondaryNoteFa:
        'فشار خون بالای مادر (MAP > 88)! دوز بالای وازوپرسور خونریزی پشت جفت (دکولمان) را تشدید و شریان‌های رحمی را تنگ می‌کند؛ فنیل‌افرین را کاهش دهید.',
      highSecondaryNoteEn:
        'Maternal hypertension hazard (MAP > 88 mmHg)! Excess phenylephrine expands retroplacental bleeding and constricts uterine vessels—step down dose.',
      extraHazardNoteFa:
        'قید ایمنی دکولمان! LUD زیر ۶۰٪ فشردگی IVC را باقی می‌گذارد و فنیل‌افرین بالای ۶۰ mcg/min شریان‌های رحمی را منقبض می‌کند.',
      extraHazardNoteEn:
        'Abruption guardrail! LUD/volume < 60% leaves IVC compressed, while phenylephrine > 60 mcg/min triggers spiral-artery vasospasm.',
    },
    reassessmentPromptFa:
      'اگر گروه خون این مادر Rh منفی (O-) باشد، چه آزمایش و اقدام پیشگیرانه‌ای پس از دکولمان جفت برای جلوگیری از آلوایمونیزاسیون بارداری‌های آینده الزامی است؟',
    reassessmentPromptEn:
      'If this patient is Rh(D)-negative, what diagnostic test and prophylaxis are mandatory after placental abruption to prevent isoimmunization?',
    reassessmentOptions: [
      {
        id: 'kleihauer_betke_and_dosed_rhogam_within_72h',
        isCorrect: true,
        labelFa:
          'انجام تست کلایهاور-بتکه (Kleihauer-Betke) برای سنجش حجم خونریزی جنینی-مادری و تزریق دوز دقیق ایمونوگلوبولین Rh(D) (روگام / RhoGAM) ظرف ۷۲ ساعت',
        labelEn:
          'Perform a Kleihauer-Betke test to quantify fetomaternal hemorrhage and administer appropriately dosed Rh(D) immune globulin (RhoGAM) within 72 hours',
        rationaleFa:
          'دقیق است! در دکولمان جفت حجم خونریزی جنینی-مادری می‌تواند بیش از ۳۰ mL باشد و نیاز به بیش از یک ویال استاندارد ۳۰۰ میکروگرمی روگام دارد که با تست کلایهاور-بتکه محاسبه می‌شود.',
        rationaleEn:
          'Exact! Abruption can cause large fetomaternal hemorrhage exceeding 30 mL; Kleihauer-Betke calculates how many extra 300 µg RhoGAM vials are needed within 72h.',
      },
      {
        id: 'no_rhogam_needed_after_28_weeks',
        isCorrect: false,
        labelFa:
          'پس از هفته ۲۸ بارداری دیگر نیازی به روگام یا تست کلایهاور-بتکه نیست',
        labelEn:
          'No RhoGAM or Kleihauer-Betke testing is needed after 28 weeks gestation',
        rationaleFa:
          'هر رویداد خونریزی جفتی مانند دکولمان در مادر Rh منفی حتی پس از دریافت دوز روتین هفته ۲۸، نیازمند سنجش خونریزی جنینی-مادری و تجویز دوز جبرانی روگام است.',
        rationaleEn:
          'Any third-trimester sensitizing hemorrhage requires Kleihauer-Betke quantification and supplemental RhoGAM even if routine 28-week prophylaxis was given.',
      },
      {
        id: 'give_vitamin_k_instead_of_rhogam',
        isCorrect: false,
        labelFa:
          'تجویز ویتامین K عضلانی به مادر به جای ایمونوگلوبولین Rh(D)',
        labelEn:
          'Administer IM vitamin K to the mother instead of Rh(D) immune globulin',
        rationaleFa:
          'ویتامین K هیچ نقشی در پیشگیری از حساس‌شدن ایمنی Rh ندارد.',
        rationaleEn:
          'Vitamin K provides zero protection against Rh(D) alloimmunization.',
      },
    ],
    pearlFa:
      'قانون طلایی دکولمان جفت: هرگز پیش از سونوگرافی معاینه انگشتی واژینال نکنید؛ فوری LUD + اکسیژن + خون و فنیل‌افرین ملایم (۲۰–۵۰ mcg/min) برقرار کنید، اتاق عمل را آماده سازید، و در مادر Rh منفی کلایهاور-بتکه + روگام را فراموش نکنید.',
    pearlEn:
      'Placental abruption golden rule: never perform a blind digital exam before ultrasound, deploy LUD + O₂ + volume + gentle phenylephrine (20–50 mcg/min), prepare emergent delivery, and order Kleihauer-Betke + RhoGAM in Rh-negative mothers.',
  },

  peripartum_cardiomyopathy_edema: {
    id: 'peripartum_cardiomyopathy_edema',
    code: 'OBG-05',
    index: 4,
    category: 'cardiopulmonary_ob',
    primarySystem: 'circulatory',
    targetAnatomyId: 'left_ventricle',
    targetScale: 'macro',
    titleFa: 'کاردیومیوپاتی پره‌پارتوم و ادم حاد ریوی (LVEF 28% · PaO₂/FiO₂ 148)',
    titleEn: 'Peripartum Cardiomyopathy & Acute Pulmonary Edema (LVEF 28%, PaO₂/FiO₂ 148)',
    subtitleFa: 'کاهش پس‌بار ایمن بارداری (نیتروگلیسیرین/هیدرالازین + NIV) + دیورز کنترل‌شده بدون کلاپس پیش‌بار',
    subtitleEn: 'Pregnancy-Safe Afterload Reduction (IV Nitroglycerin/Hydralazine + NIV) & Controlled Decongestion',
    patientProfileFa:
      'زن ۳۴ ساله · G2P2 · ۱۰ روز پس‌اززایمان · ارتوپنه و خلط کف‌آلود · LVEF 28% · P/F 148 · PCWP 29',
    patientProfileEn:
      '34-year-old G2P2 · Day 10 Postpartum · Pink Frothy Sputum · LVEF 28% · P/F 148 · PCWP 29 mmHg',
    clinicalSummaryFa:
      'مادر ۳۴ ساله ۱۰ روز پس از زایمان با تنگی نفس شدید در حالت درازکش، خلط کف‌آلود صورتی، رال منتشر در هر دو ریه، فشار ۱۵۴/۹۶ mmHg، نسبت PaO₂/FiO₂ برابر ۱۴۸ mmHg، فشار وج مویرگی ریه (PCWP) معادل ۲۹ mmHg و کسر جهشی بطن چپ (LVEF) برابر ۲۸٪ پذیرش شده است.',
    clinicalSummaryEn:
      '34-year-old presents 10 days postpartum with severe orthopnea, pink frothy sputum, diffuse bilateral crackles, BP 154/96 mmHg, PaO₂/FiO₂ 148 mmHg, elevated pulmonary capillary wedge pressure (PCWP 29 mmHg), and echocardiography showing LVEF 28%.',
    telemetryValues: [
      {
        id: 'pf',
        labelFa: 'نسبت PaO₂/FiO₂',
        labelEn: 'PaO₂ / FiO₂ Ratio',
        value: '148',
        unit: 'mmHg',
        reference: '250–340',
        status: 'critical',
      },
      {
        id: 'pcwp',
        labelFa: 'فشار وج ریوی (PCWP)',
        labelEn: 'Pulmonary Wedge (PCWP)',
        value: '29',
        unit: 'mmHg',
        reference: '12–18',
        status: 'critical',
      },
      {
        id: 'lvef',
        labelFa: 'کسر جهشی (LVEF)',
        labelEn: 'Left Ventricular EF',
        value: '28',
        unit: '%',
        reference: '55–70',
        status: 'critical',
      },
      {
        id: 'bnp',
        labelFa: 'نشانگر BNP',
        labelEn: 'Plasma BNP',
        value: '1850',
        unit: 'pg/mL',
        reference: '< 100',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'در ادم حاد ریوی ناشی از کاردیومیوپاتی پره‌پارتوم (LVEF 28%, SBP 154, PCWP 29)، چرا ترکیب کاهش پس‌بار (نیتروگلیسیرین وریدی + تهویه غیرتهاجمی NIV) با دیورتیک لوپ کنترل‌شده بسیار مؤثرتر از دیورز افراطی به‌تنهایی است؟',
    interpretationPromptEn:
      'In acute pulmonary edema from peripartum cardiomyopathy (LVEF 28%, SBP 154, PCWP 29), why is pairing afterload reduction (IV nitroglycerin + NIV) with measured loop diuresis far safer than extreme diuresis alone?',
    interpretationOptions: [
      {
        id: 'vasodilator_niv_unloads_lv_rapidly_while_excess_diuretic_causes_preload_collapse',
        isCorrect: true,
        labelFa:
          'بازتوزیع سریع حجم به ریه ناشی از پس‌بار بالا است؛ وازودیلاتور و NIV سریعاً فشار پرشدگی (PCWP) را می‌شکنند و جریان جلوبرنده LV را زیاد می‌کنند، در حالی که دیورتیک افراطی بدون کنترل پس‌بار باعث کاهش پیش‌بار، هیپوتانسیون و آسیب حاد کلیه می‌شود',
        labelEn:
          'High afterload drives sympathetic fluid redistribution into alveoli; IV vasodilators + NIV rapidly cut PCWP and boost forward LV stroke volume, whereas extreme diuresis alone risks preload collapse and AKI',
        rationaleFa:
          'دقیق است! در ادم ریوی هیپرتنسیو با بطن چپ ضعیف، آزاد کردن پس‌بار و فشار مثبت NIV نفس بیمار را در دقایق اول باز می‌کند و نیاز به دوزهای سمی دیورتیک را کاهش می‌دهد.',
        rationaleEn:
          'Exact! Unloading LV afterload and applying NIV rapidly clears alveolar flooding while measured furosemide achieves safe euvolemia without hypoperfusion.',
      },
      {
        id: 'infuse_2l_normal_saline_to_boost_lvef',
        isCorrect: false,
        labelFa:
          'تزریق ۲ لیتر نرمال سالین سریع برای پر کردن بطن چپ و بالا بردن LVEF از ۲۸٪ به ۵۵٪',
        labelEn:
          'Infuse 2 L of rapid normal saline to stretch the left ventricle and raise LVEF to 55%',
        rationaleFa:
          'بیمار در ادم حاد ریوی با PCWP 29 mmHg قرار دارد؛ مایع اضافی آلوئول‌ها را کاملاً غرق کرده و باعث ایست تنفسی می‌شود.',
        rationaleEn:
          'With PCWP at 29 mmHg and frothy sputum, crystalloid boluses flood the alveoli and precipitate respiratory arrest.',
      },
      {
        id: 'start_high_dose_beta_blocker_bolus_during_flash_edema',
        isCorrect: false,
        labelFa:
          'شروع فوری دوز بالای بتابلوکر وریدی حین ادم ریوی حاد و شوک قلبی قریب‌الوقوع',
        labelEn:
          'Give high-dose IV beta-blocker boluses during acute decompensated pulmonary edema',
        rationaleFa:
          'بتابلوکر در ادم حاد ریوی جبران‌نشده (Wet & Cold / احتقان حاد) با اثر اینوتروپ منفی باعث سقوط شدید برون‌ده قلبی می‌شود و تنها پس از رفع احتقان (Euvolemia) به آرامی آغاز می‌گردد.',
        rationaleEn:
          'Acute beta-blockade during wet decompensated PPCM depresses remaining contractility—initiate slowly only after decongestion.',
      },
    ],
    strategyPromptFa:
      'کدام پروتکل تثبیت حاد برای این بیمار کاردیومیوپاتی پره‌پارتوم (PPCM) استاندارد طلایی است؟',
    strategyPromptEn:
      'Select the gold-standard acute stabilization protocol for this peripartum cardiomyopathy (PPCM) crisis:',
    strategyOptions: [
      {
        id: 'niv_iv_nitroglycerin_titrated_furosemide_anticoag_guard',
        isCorrect: true,
        labelFa:
          'تهویه غیرتهاجمی (BiPAP/CPAP) + نیتروگلیسیرین وریدی/هیدرالازین برای کاهش پس‌بار + فوروزماید وریدی تیترشده (۴۰–۸۰ mg/12h) + پایش دقیق اکو/ترومبوز بطن چپ (و بررسی ضدانعقاد به دلیل LVEF < 35%)',
        labelEn:
          'Non-invasive positive pressure ventilation (BiPAP/CPAP) + IV nitroglycerin/hydralazine afterload unloading + titrated IV furosemide (40–80 mg/12h) + thromboembolism/LV thrombus anticoagulation evaluation (LVEF < 35%)',
        rationaleFa:
          'انتخاب طلایی! PPCM علاوه بر ادم ریوی، به دلیل وضعیت بیش‌انعقادی پس‌اززایمان و LVEF زیر ۳۵٪ ریسک بسیار بالای لخته بطن چپ و آمبولی سیستمیک دارد.',
        rationaleEn:
          'Gold standard! NIV + afterload reduction + measured diuresis clear the lungs, while evaluating anticoagulation protects against postpartum hypercoagulable LV thrombus when LVEF < 35%.',
      },
      {
        id: 'give_furosemide_240mg_bolus_without_niv_or_vasodilator',
        isCorrect: false,
        labelFa:
          'تزریق یکجای ۲۴۰ میلی‌گرم فوروزماید بدون تهویه غیرتهاجمی و بدون کاهش پس‌بار',
        labelEn:
          'Administer a single 240 mg IV furosemide bolus without NIV or vasodilators',
        rationaleFa:
          'دوز افراطی دیورتیک بدون کاهش پس‌بار، هیپوولمی، افت PCWP زیر ۱۰، هیپوتانسیون و آسیب حاد کلیه ایجاد می‌کند در حالی که پس‌بار بالا همچنان بطن چپ را تحت فشار می‌گذارد.',
        rationaleEn:
          'Massive unguided diuresis risks preload collapse and AKI without relieving acute LV afterload mismatch.',
      },
      {
        id: 'discharge_with_oral_nsaids_for_postpartum_pain',
        isCorrect: false,
        labelFa:
          'ترخیص بیمار با دوز بالای NSAID (ایبوپروفن) و مصرف مایعات فراوان برای شیردهی',
        labelEn:
          'Discharge with high-dose NSAIDs and aggressive oral fluid loading for lactation',
        rationaleFa:
          'NSAIDها با احتباس سدیم/آب و افزایش مقاومت عروقی، نارسایی قلبی و ادم ریوی را به‌شدت تشدید می‌کنند.',
        rationaleEn:
          'NSAIDs cause sodium retention and vasoconstriction, sharply worsening heart failure and pulmonary edema.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان کاهش پس‌بار (نیتروگلیسیرین وریدی + NIV) و دیورز لوپ کنترل‌شده (PaO₂/FiO₂ 250–340 و PCWP 12–18 بدون کلاپس پیش‌بار)',
      modeLabelEn:
        'Dual Titration: Afterload Unloading (IV Nitro + NIV) & Controlled IV Furosemide (PaO₂/FiO₂ 250–340 & PCWP 12–18 Preload Guard)',
      primaryMetricLabelFa: 'اکسیژناسیون ۱۲h (P/F)',
      primaryMetricLabelEn: '12h PaO₂/FiO₂ Ratio',
      primaryMetricShort: 'P/F',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 110,
      primaryAxisMax: 380,
      primaryAxisMid: 245,
      baselinePrimaryMetric: 148,
      secondaryMetricLabelFa: 'فشار وج ۱۲h (PCWP)',
      secondaryMetricLabelEn: '12h Wedge Pressure',
      secondaryMetricShort: 'PCWP',
      secondaryMetricUnit: 'mmHg',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 6,
      secondaryAxisMax: 34,
      secondaryAxisMid: 20,
      baselineSecondaryMetric: 29,
      clinicalIndexLabelFa: 'تخلیه ادم و پیش‌بار LV',
      clinicalIndexLabelEn: 'LV Unload & Decongestion',
      primaryControl: {
        labelFa: 'کاهش پس‌بار (نیتروگلیسیرین وریدی + NIV)',
        labelEn: 'Afterload Unloading (IV Nitro + NIV)',
        unit: '%',
        min: 0,
        max: 100,
        step: 10,
        initial: 0,
        targetMin: 60,
        targetMax: 80,
        optimal: 70,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'دوز ۱۲ ساعته فوروزماید وریدی (دیورز)',
        labelEn: '12h IV Furosemide Decongestion Dose',
        unit: 'mg',
        min: 0,
        max: 120,
        step: 20,
        initial: 0,
        targetMin: 40,
        targetMax: 80,
        optimal: 60,
        decimals: 0,
      },
      targetPrimaryMin: 250,
      targetPrimaryMax: 340,
      targetSecondaryMin: 12,
      targetSecondaryMax: 18,
      targetGoalFa:
        'ارتقای PaO₂/FiO₂ به ۲۵۰–۳۴۰ mmHg و کاهش فشار وج ریوی (PCWP) به ۱۲–۱۸ mmHg با کاهش پس‌بار + NIV (۶۰–۸۰٪) و فوروزماید کنترل‌شده ۴۰–۸۰ mg بدون کلاپس پیش‌بار (< 12)',
      targetGoalEn:
        'Lift PaO₂/FiO₂ to 250–340 mmHg and lower PCWP to 12–18 mmHg using afterload unloading + NIV (60–80%) and controlled IV furosemide (40–80 mg) without preload collapse (< 12)',
      lowPrimaryNoteFa:
        'ادم حاد ریوی و هیپوکسمی فعال است (P/F < 250)! شدت کاهش پس‌بار/NIV و دیورز کنترل‌شده را در بازه هدف افزایش دهید.',
      lowPrimaryNoteEn:
        'Active pulmonary edema & hypoxemia (P/F < 250 mmHg)! Escalate afterload unloading/NIV and controlled loop diuresis into target.',
      targetNoteFa:
        'ادم ریوی کاردیومیوپاتی پره‌پارتوم مهار شد! آلوئول‌ها پاک شده‌اند (P/F 250–340) و فشار پرشدگی بطن چپ بدون هیپوولمی در ۱۲–۱۸ mmHg تثبیت شده است.',
      targetNoteEn:
        'PPCM pulmonary edema cleared! Gas exchange is restored (P/F 250–340) and LV filling pressure sits cleanly at 12–18 mmHg without hypoperfusion.',
      highPrimaryNoteFa:
        'تخلیه بسیار شدید؛ مراقب باشید فشار خون و پیش‌بار بطن چپ بیش از حد سقوط نکند.',
      highPrimaryNoteEn:
        'Aggressive unloading; watch carefully that preload and blood pressure do not drop too low.',
      lowSecondaryNoteFa:
        'خطر کلاپس پیش‌بار و هیپوتانسیون (PCWP < 12)! دیورتیک یا وازودیلاتور بیش‌ازحد حجم داخل عروقی را خالی کرده و پرفیوژن کلیه را به خطر انداخته است.',
      lowSecondaryNoteEn:
        'Preload collapse & hypotension hazard (PCWP < 12 mmHg)! Over-diuresis or excessive vasodilation has depleted LV filling—step down dose.',
      highSecondaryNoteFa:
        'احتقان شدید ریوی باقی مانده است (PCWP > 18)! فشار بالای دهلیز چپ همچنان مایع را به آلوئول‌ها می‌راند؛ کاهش پس‌بار و فوروزماید را تنظیم کنید.',
      highSecondaryNoteEn:
        'Persistent alveolar congestion (PCWP > 18 mmHg)! Elevated left atrial pressure continues flooding alveoli—titrate afterload unloading and furosemide.',
      extraHazardNoteFa:
        'قید ایمنی PPCM! کاهش پس‌بار زیر ۵۰٪ یا بالای ۸۵٪ و فوروزماید زیر ۴۰ یا بالای ۸۰ mg تعادل احتقان/پیش‌بار را بر هم می‌زند.',
      extraHazardNoteEn:
        'PPCM guardrail! Keep afterload drive at 50–85% and 12h furosemide at 40–80 mg to prevent persistent edema or preload collapse.',
    },
    reassessmentPromptFa:
      'اگر بیمار کاردیومیوپاتی پره‌پارتوم پیش از زایمان (حین بارداری) تشخیص داده شود، کدام گروه دارویی نارسایی قلبی به دلیل تراتوژن بودن مطلقاً ممنوع است و پس از زایمان در LVEF < 30% چه نکته تکمیلی مهم است؟',
    reassessmentPromptEn:
      'If PPCM is diagnosed antepartum (during pregnancy), which heart-failure drug classes are strictly teratogenic, and what key postpartum consideration applies when LVEF < 30%?',
    reassessmentOptions: [
      {
        id: 'avoid_acei_arb_arni_mra_in_pregnancy_consider_anticoag_postpartum',
        isCorrect: true,
        labelFa:
          'مهارکننده‌های ACE، ARB، ARNI و MRA (اسپیرونولاکتون) در بارداری مطلقاً ممنوع‌اند (آسیب کلیوی جنین) و هیدرالازین + نیترات + بتابلوکر انتخابی جایگزین می‌شوند؛ پس از زایمان در LVEF < 30–35% ضدانعقاد (و بررسی بروموکریپتین طبق پروتکل BOARD) برای پیشگیری از لخته بطن چپ حیاتی است',
        labelEn:
          'ACEi, ARB, ARNI, and MRAs are strictly contraindicated during pregnancy (fetal renal dysplasia)—use hydralazine + nitrates + beta-1 blocker; postpartum with LVEF < 30–35%, anticoagulation (± bromocriptine per BOARD bundle) guards against LV thrombus',
        rationaleFa:
          'دقیق است! بسته BOARD در PPCM پس از زایمان (Bromocriptine، داروهای خوراکی نارسایی قلبی، Anticoagulation، وازودیلاتور و Diuretics) ریسک آمبولی و مرگ را به‌شدت کاهش می‌دهد.',
        rationaleEn:
          'Exact! Avoiding RAAS blockers antenatally protects the fetus, while postpartum GDMT plus anticoagulation (BOARD bundle) prevents catastrophic thromboembolism.',
      },
      {
        id: 'start_sacubitril_valsartan_and_spironolactone_at_30_weeks',
        isCorrect: false,
        labelFa:
          'شروع فوری ساکوبیتریل-والزارتان (ARNI) و اسپیرونولاکتون در هفته ۳۰ بارداری به عنوان خط اول',
        labelEn:
          'Start sacubitril-valsartan (ARNI) and spironolactone immediately at 30 weeks gestation',
        rationaleFa:
          'ARNI و MRA در بارداری تراتوژن‌اند و باعث دیسپلازی کلیوی جنین، آنوری و مرگ جنین می‌شوند.',
        rationaleEn:
          'ARNI and MRAs cause severe fetal renal dysplasia, oligohydramnios, and fetal demise during pregnancy.',
      },
      {
        id: 'no_thrombosis_risk_in_ppcm_stop_all_echo_followup',
        isCorrect: false,
        labelFa:
          'در کاردیومیوپاتی پره‌پارتوم هیچ ریسک ترومبوز بطن چپ وجود ندارد و پیگیری اکوکاردیوگرافی لازم نیست',
        labelEn:
          'PPCM carries no LV thrombus risk and requires no follow-up echocardiography',
        rationaleFa:
          'ترکیب استاز بطن چپ (LVEF < 30%) و هایپرکوآگولابیلیتی پس‌اززایمان بالاترین نرخ ترومبوز بطنی را در میان تمام کاردیومیوپاتی‌ها ایجاد می‌کند.',
        rationaleEn:
          'Combining low LVEF stasis with postpartum hypercoagulability creates one of the highest LV thrombus rates of any cardiomyopathy.',
      },
    ],
    pearlFa:
      'قانون طلایی PPCM: در ادم ریوی حاد NIV + کاهش پس‌بار (نیتروگلیسیرین/هیدرالازین) + دیورز کنترل‌شده را هماهنگ کنید؛ در بارداری از ACEi/ARB/ARNI/MRA بپرهیزید؛ و پس از زایمان در LVEF < 35% ریسک لخته بطن چپ و ضدانعقاد را حتماً بررسی کنید.',
    pearlEn:
      'PPCM golden rule: treat acute pulmonary edema with NIV + afterload unloading + controlled diuresis, strictly avoid ACEi/ARB/ARNI/MRA during pregnancy, and evaluate anticoagulation for LV thrombus risk when LVEF < 35%.',
  },
};

export const OBSTETRICS_CASE_LIST: readonly ObstetricsCaseSpec[] =
  OBSTETRICS_CASE_IDS.map((id) => OBSTETRICS_CASES[id]);

export function getObstetricsCaseSpec(
  caseId: ObstetricsCaseId,
): ObstetricsCaseSpec {
  return OBSTETRICS_CASES[caseId];
}

export function createInitialClinicalObstetricsState(): ClinicalObstetricsState {
  return {
    view: 'hub',
    activeCaseId: null,
    activeRun: null,
    lastResult: null,
    caseResults: {},
  };
}

function roundTo(value: number, decimals: number): number {
  const safe = Number.isFinite(value) ? value : 0;
  const factor = Math.pow(10, Math.max(0, Math.floor(decimals)));
  return Math.round(safe * factor) / factor;
}

function clampControlValue(
  spec: ObstetricsControlSpec,
  rawValue: number,
): number {
  const safe = Number.isFinite(rawValue) ? rawValue : spec.initial;
  const clamped = Math.min(spec.max, Math.max(spec.min, safe));
  const steps = Math.round((clamped - spec.min) / spec.step);
  return roundTo(
    Math.min(spec.max, Math.max(spec.min, spec.min + steps * spec.step)),
    spec.decimals,
  );
}

export function simulateObstetricsTelemetry(
  spec: ObstetricsCaseSpec,
  rawPrimary: number,
  rawSecondary: number,
): ObstetricsTelemetrySimulation {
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

  if (spec.id === 'severe_preeclampsia_eclampsia') {
    // Primary: IV Antihypertensive Drive (0..100%, opt 60)
    // Secondary: IV MgSO4 Maintenance (0..5.0 g/h, opt 2.0)
    predictedPrimaryMetric = roundTo(
      Math.max(
        104,
        Math.min(
          196,
          178 - primaryControlValue * 0.56 - secondaryControlValue * 1.4,
        ),
      ),
      0,
    );
    // At opt (60, 2.0): 178 - 33.6 - 2.8 = 142 mmHg (target 135–150)

    const renalRetentionPenalty =
      predictedPrimaryMetric < 132 ? (132 - predictedPrimaryMetric) * 0.08 : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(
        1.8,
        Math.min(
          10.2,
          2.0 + secondaryControlValue * 1.95 + renalRetentionPenalty,
        ),
      ),
      1,
    );
    // At opt (60, 2.0): 2.0 + 3.9 = 5.9 mg/dL (target 4.8–7.2)

    clinicalIndexText =
      predictedSecondaryMetric > 8.0
        ? 'Mg²⁺ AREFLEXIA!'
        : predictedPrimaryMetric > 155
          ? 'MATERNAL ICH RISK!'
          : predictedPrimaryMetric < 132
            ? 'PLACENTAL HYPOXIA!'
            : predictedSecondaryMetric < 4.8
              ? 'SEIZURE RISK!'
              : 'Brain & Fetus Safe';
    extraHazard =
      primaryControlValue < 40 ||
      primaryControlValue > 80 ||
      secondaryControlValue < 1.5 ||
      secondaryControlValue > 3.0;
  } else if (spec.id === 'postpartum_hemorrhage_atony') {
    // Primary: Uterotonic + TXA + Bakri Drive (0..100%, opt 80)
    // Secondary: OB MTP & Cryoprecipitate Support (0..10 units, opt 5)
    const ongoingBleedPenalty =
      primaryControlValue < 60 ? (60 - primaryControlValue) * 0.005 : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(
        0.55,
        Math.min(
          1.75,
          1.42 -
            primaryControlValue * 0.0042 -
            Math.min(7, secondaryControlValue) * 0.062 +
            ongoingBleedPenalty,
        ),
      ),
      2,
    );
    // At opt (80, 5): 1.42 - 0.336 - 0.310 = 0.77 (target 0.65–0.90)

    const consumptionPenalty =
      primaryControlValue < 60 ? (60 - primaryControlValue) * 1.4 : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(
        110,
        Math.min(
          450,
          170 +
            secondaryControlValue * 26 +
            primaryControlValue * 0.35 -
            consumptionPenalty,
        ),
      ),
      0,
    );
    // At opt (80, 5): 170 + 130 + 28 = 328 mg/dL (target 260–380)

    clinicalIndexText =
      primaryControlValue < 60
        ? 'UTERINE ATONY!'
        : predictedSecondaryMetric < 250
          ? 'LOW FIBRINOGEN!'
          : secondaryControlValue > 7 || predictedSecondaryMetric > 380
            ? 'TACO OVERLOAD!'
            : predictedPrimaryMetric <= 0.9 && predictedPrimaryMetric >= 0.65
              ? 'Uterus Firm & Dry'
              : 'OB Shock Active!';
    extraHazard =
      primaryControlValue < 60 ||
      secondaryControlValue < 3 ||
      secondaryControlValue > 7;
  } else if (spec.id === 'amniotic_fluid_embolism') {
    // Primary: RV Inopressor & Pulmonary Vasodilator (0..100%, opt 70)
    // Secondary: Cautious Hemostatic Volume (0..6.0 L, opt 2.0)
    const rvOverloadPenalty =
      secondaryControlValue > 2.8 ? (secondaryControlValue - 2.8) * 11.5 : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(
        42,
        Math.min(
          102,
          50 +
            primaryControlValue * 0.31 +
            Math.min(2.5, secondaryControlValue) * 2.2 -
            rvOverloadPenalty,
        ),
      ),
      0,
    );
    // At opt (70, 2.0): 50 + 21.7 + 4.4 = 76 mmHg (target 68–82)

    const pulmEdemaPenalty =
      secondaryControlValue > 2.8 ? (secondaryControlValue - 2.8) * 4.8 : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(
        72,
        Math.min(
          100,
          78 +
            primaryControlValue * 0.21 +
            Math.min(2.5, secondaryControlValue) * 1.4 -
            pulmEdemaPenalty,
        ),
      ),
      0,
    );
    // At opt (70, 2.0): 78 + 14.7 + 2.8 = 96% (target 93–98)

    clinicalIndexText =
      secondaryControlValue > 3.0
        ? 'RV SEPTAL SHIFT!'
        : predictedPrimaryMetric < 68
          ? 'RV SHOCK ACTIVE!'
          : predictedSecondaryMetric < 93
            ? 'HYPOXEMIC AFE!'
            : primaryControlValue > 85
              ? 'HIGH AFTERLOAD!'
              : 'RV & O₂ Stabilized';
    extraHazard =
      primaryControlValue < 50 ||
      primaryControlValue > 85 ||
      secondaryControlValue < 1.0 ||
      secondaryControlValue > 3.0;
  } else if (spec.id === 'placental_abruption_fetal_distress') {
    // Primary: Left Uterine Displacement + Blood & O2 (0..100%, opt 80)
    // Secondary: Phenylephrine Infusion (0..100 mcg/min, opt 30)
    const spiralVasospasmPenalty =
      secondaryControlValue > 55 ? (secondaryControlValue - 55) * 0.75 : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(
        74,
        Math.min(
          176,
          88 +
            primaryControlValue * 0.56 +
            Math.min(40, secondaryControlValue) * 0.25 -
            spiralVasospasmPenalty,
        ),
      ),
      0,
    );
    // At opt (80, 30): 88 + 44.8 + 7.5 = 140 bpm (target 115–155)

    predictedSecondaryMetric = roundTo(
      Math.max(
        50,
        Math.min(
          110,
          58 + primaryControlValue * 0.17 + secondaryControlValue * 0.28,
        ),
      ),
      0,
    );
    // At opt (80, 30): 58 + 13.6 + 8.4 = 80 mmHg (target 70–88)

    clinicalIndexText =
      primaryControlValue < 60
        ? 'IVC COMPRESSED!'
        : secondaryControlValue > 60
          ? 'SPIRAL VASOSPASM!'
          : predictedPrimaryMetric < 115
            ? 'FETAL BRADYCARDIA!'
            : predictedSecondaryMetric > 88
              ? 'ABRUPTION BLEED!'
              : 'Cat I FHR Restored';
    extraHazard =
      primaryControlValue < 60 ||
      secondaryControlValue < 10 ||
      secondaryControlValue > 60;
  } else {
    // peripartum_cardiomyopathy_edema
    // Primary: Afterload Unloading IV Nitro + NIV (0..100%, opt 70)
    // Secondary: 12h IV Furosemide Dose (0..120 mg, opt 60)
    const overDiuresisPenalty =
      secondaryControlValue > 90 ? (secondaryControlValue - 90) * 1.4 : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(
        120,
        Math.min(
          370,
          148 +
            primaryControlValue * 1.55 +
            Math.min(80, secondaryControlValue) * 0.72 -
            overDiuresisPenalty,
        ),
      ),
      0,
    );
    // At opt (70, 60): 148 + 108.5 + 43.2 = 300 mmHg (target 250–340)

    predictedSecondaryMetric = roundTo(
      Math.max(
        6,
        Math.min(
          33,
          29 - primaryControlValue * 0.11 - secondaryControlValue * 0.11,
        ),
      ),
      0,
    );
    // At opt (70, 60): 29 - 7.7 - 6.6 = 15 mmHg (target 12–18)

    clinicalIndexText =
      predictedSecondaryMetric < 12
        ? 'PRELOAD COLLAPSE!'
        : predictedSecondaryMetric > 18
          ? 'ALVEOLAR EDEMA!'
          : predictedPrimaryMetric < 250
            ? 'HYPOXIC PPCM!'
            : 'Lungs Clear · Safe';
    extraHazard =
      primaryControlValue < 50 ||
      primaryControlValue > 85 ||
      secondaryControlValue < 40 ||
      secondaryControlValue > 80;
  }

  let primaryZone: ObPrimaryZone = 'target';
  if (predictedPrimaryMetric < spec.titration.targetPrimaryMin) {
    primaryZone = 'low_hazard';
  } else if (predictedPrimaryMetric > spec.titration.targetPrimaryMax) {
    primaryZone = 'high_hazard';
  }

  let secondaryZone: ObSecondaryZone = 'target';
  if (predictedSecondaryMetric < spec.titration.targetSecondaryMin) {
    secondaryZone = 'low_hazard';
  } else if (predictedSecondaryMetric > spec.titration.targetSecondaryMax) {
    secondaryZone = 'high_hazard';
  }

  const isWithinSafeWindow =
    primaryZone === 'target' && secondaryZone === 'target' && !extraHazard;
  const maternalFetalUnstable = !isWithinSafeWindow;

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
    maternalFetalUnstable,
    isWithinSafeWindow,
    precisionPercent,
    primaryPoints,
    secondaryPoints,
  };
}

export function openObstetricsCase(
  state: ClinicalObstetricsState,
  caseId: ObstetricsCaseId,
): ClinicalObstetricsState {
  const spec = getObstetricsCaseSpec(caseId);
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

export function submitObstetricsInterpretation(
  state: ClinicalObstetricsState,
  optionId: string,
): ClinicalObstetricsState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getObstetricsCaseSpec(run.caseId);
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

export function submitObstetricsStrategy(
  state: ClinicalObstetricsState,
  optionId: string,
): ClinicalObstetricsState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getObstetricsCaseSpec(run.caseId);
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

export function setObstetricsPrimary(
  state: ClinicalObstetricsState,
  rawValue: number,
): ClinicalObstetricsState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getObstetricsCaseSpec(run.caseId);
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

export function setObstetricsSecondary(
  state: ClinicalObstetricsState,
  rawValue: number,
): ClinicalObstetricsState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getObstetricsCaseSpec(run.caseId);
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

export function selectObstetricsReassessment(
  state: ClinicalObstetricsState,
  optionId: string,
): ClinicalObstetricsState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getObstetricsCaseSpec(run.caseId);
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

export function submitObstetricsStabilization(
  state: ClinicalObstetricsState,
): ClinicalObstetricsState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }

  const spec = getObstetricsCaseSpec(run.caseId);
  const sim = simulateObstetricsTelemetry(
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
          'هر دو کانال مادر و جنین در محدوده ایمن تثبیت شدند! پیش از ثبت نهایی، اقدام پیگیری مامایی بالینی را نیز انتخاب کنید.',
        feedbackEn:
          'Both maternal-fetal telemetry channels are inside the safe window! Select the bedside obstetric reassessment step before confirming.',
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

  const result: ObstetricsCaseResult = {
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
  const mergedBest: ObstetricsCaseResult =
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

export function tickObstetricsCase(
  state: ClinicalObstetricsState,
  deltaSeconds: number,
): ClinicalObstetricsState {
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

export function returnToObstetricsHub(
  state: ClinicalObstetricsState,
): ClinicalObstetricsState {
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

export function openObstetricsCompleteView(
  state: ClinicalObstetricsState,
): ClinicalObstetricsState {
  const summary = computeClinicalObstetricsSummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalObstetricsSummary(
  state: ClinicalObstetricsState,
): ClinicalObstetricsSummary {
  const totalCases = OBSTETRICS_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let stabPrecSum = 0;

  for (const id of OBSTETRICS_CASE_IDS) {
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

  let rank: ObstetricsRank = 'ob_intern';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'chief_maternal_fetal';
  } else if (isComplete && totalStars >= 11) {
    rank = 'mfm_specialist';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'peripartum_fellow';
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
