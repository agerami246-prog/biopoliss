import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const ICU_ABG_CASE_IDS = [
  'copd_hypercapnia',
  'dka_kussmaul',
  'ards_hypoxemia',
  'salicylate_mixed',
  'opioid_hypoventilation',
] as const;

export type IcuAbgCaseId = (typeof ICU_ABG_CASE_IDS)[number];

export type IcuAbgCategory =
  | 'respiratory_failure'
  | 'metabolic_mixed'
  | 'critical_hypoxemia';

export type IcuAbgFilterCategory = 'all' | IcuAbgCategory;

export type IcuAbgView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type IcuAbgStep = 'interpretation' | 'strategy' | 'titration';

export type StabilizationZone = 'acidemic' | 'balanced' | 'alkalemic';

export type OxygenationZone = 'hypoxemic' | 'target' | 'hazard';

export type IcuAbgRank =
  | 'icu_intern'
  | 'respiratory_fellow'
  | 'critical_care_specialist'
  | 'chief_intensivist';

export interface AbgLabValue {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface IcuAbgOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface VentilatorControlSpec {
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
}

export interface IcuTitrationSpec {
  modeLabelFa: string;
  modeLabelEn: string;
  baselineHco3: number;
  baselinePaCo2: number;
  baselineRr: number;
  shuntFactor: number;
  /** True when FiO2 > targetMax causes hyperoxia CO2 retention (e.g. COPD) or barotrauma (ARDS PEEP). */
  secondaryKind: 'fio2' | 'peep';
  rrControl: VentilatorControlSpec;
  secondaryControl: VentilatorControlSpec;
  targetPhMin: number;
  targetPhMax: number;
  targetSpo2Min: number;
  targetSpo2Max: number;
  targetGoalFa: string;
  targetGoalEn: string;
  acidemicNoteFa: string;
  acidemicNoteEn: string;
  balancedNoteFa: string;
  balancedNoteEn: string;
  alkalemicNoteFa: string;
  alkalemicNoteEn: string;
  hypoxemicNoteFa: string;
  hypoxemicNoteEn: string;
  secondaryHazardNoteFa: string;
  secondaryHazardNoteEn: string;
}

export interface IcuAbgCaseSpec {
  id: IcuAbgCaseId;
  code: string;
  index: number;
  category: IcuAbgCategory;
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
  abgValues: readonly AbgLabValue[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly IcuAbgOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly IcuAbgOptionSpec[];
  titration: IcuTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly IcuAbgOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActiveIcuAbgRun {
  caseId: IcuAbgCaseId;
  step: IcuAbgStep;
  attemptedInterpretationIds: string[];
  attemptedStrategyIds: string[];
  attemptedReassessmentIds: string[];
  selectedRr: number;
  selectedSecondary: number;
  selectedReassessmentId: string | null;
  diagnosticMistakes: number;
  titrationMistakes: number;
  feedbackType: 'info' | 'correct' | 'error' | null;
  feedbackFa: string;
  feedbackEn: string;
  elapsedSeconds: number;
}

export interface IcuAbgCaseResult {
  caseId: IcuAbgCaseId;
  score: number;
  stars: 1 | 2 | 3;
  diagnosticMistakes: number;
  titrationMistakes: number;
  interpretationAccuracyPercent: number;
  stabilizationPrecisionPercent: number;
  finalPh: number;
  finalPaCo2: number;
  finalSpo2: number;
  elapsedSeconds: number;
}

export interface ClinicalIcuAbgState {
  view: IcuAbgView;
  activeCaseId: IcuAbgCaseId | null;
  activeRun: ActiveIcuAbgRun | null;
  lastResult: IcuAbgCaseResult | null;
  caseResults: Partial<Record<IcuAbgCaseId, IcuAbgCaseResult>>;
}

export interface ClinicalIcuAbgSummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageStabilizationPrecision: number;
  rank: IcuAbgRank;
}

export interface AbgVentilationSimulation {
  rr: number;
  secondaryValue: number;
  predictedPaCo2: number;
  predictedPh: number;
  predictedSpo2: number;
  minuteVentilationLMin: number;
  phZone: StabilizationZone;
  oxygenZone: OxygenationZone;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  capnographPoints: readonly { t: number; etco2: number }[];
}

export const ICU_ABG_CASES: Record<IcuAbgCaseId, IcuAbgCaseSpec> = {
  copd_hypercapnia: {
    id: 'copd_hypercapnia',
    code: 'ICU-01',
    index: 0,
    category: 'respiratory_failure',
    primarySystem: 'respiratory',
    targetAnatomyId: 'alveoli',
    targetScale: 'micro',
    titleFa: 'تشدید حاد COPD و احتباس CO₂',
    titleEn: 'Acute COPD Exacerbation & Hypercapnia',
    subtitleFa: 'اسیدوز تنفسی حاد روی مزمن · هدف SpO₂ ۸۸–۹۲٪',
    subtitleEn: 'Acute-on-Chronic Respiratory Acidosis · Target SpO₂ 88–92%',
    patientProfileFa: 'بیمار ۶۷ ساله · تنگی نفس شدید · pH 7.28 · PaCO₂ 68',
    patientProfileEn: '67-year-old · Severe dyspnea · pH 7.28 · PaCO₂ 68',
    clinicalSummaryFa:
      'بیمار با سابقه COPD پیشرفته و خواب‌آلودگی خفیف به اورژانس آورده شده است. صدای بازدم طولانی با ویزینگ منتشر شنیده می‌شود و دم‌وبازدم کم‌عمق است.',
    clinicalSummaryEn:
      'Patient with advanced COPD arrives mildly somnolent with prolonged expiratory wheezing, shallow breathing, and accessory muscle fatigue.',
    abgValues: [
      { id: 'ph', labelFa: 'pH شریانی', labelEn: 'Arterial pH', value: '7.28', unit: '', reference: '7.35–7.45', status: 'critical' },
      { id: 'paco2', labelFa: 'PaCO₂', labelEn: 'PaCO₂', value: '68', unit: 'mmHg', reference: '35–45', status: 'critical' },
      { id: 'hco3', labelFa: 'بیکربنات HCO₃⁻', labelEn: 'HCO₃⁻', value: '31', unit: 'mEq/L', reference: '22–26', status: 'caution' },
      { id: 'spo2', labelFa: 'اکسیژن SpO₂', labelEn: 'SpO₂', value: '84', unit: '%', reference: '88–92', status: 'critical' },
    ],
    interpretationPromptFa: 'تفسیر دقیق گاز خون شریانی (ABG) این بیمار کدام است؟',
    interpretationPromptEn: 'What is the accurate arterial blood gas (ABG) interpretation?',
    interpretationOptions: [
      {
        id: 'acute_on_chronic_resp_acidosis',
        isCorrect: true,
        labelFa: 'اسیدوز تنفسی حاد روی مزمن (PaCO₂ بسیار بالا، pH پایین و HCO₃⁻ بالارفته به‌عنوان جبران کلیوی مزمن)',
        labelEn: 'Acute-on-chronic respiratory acidosis (marked hypercapnia, acidemia, and elevated HCO₃⁻ from chronic renal compensation)',
        rationaleFa:
          'دقیق است! بالا بودن HCO₃⁻ (۳۱) نشان‌دهنده احتباس مزمن CO₂ است، اما افت pH به ۷.۲۸ ثابت می‌کند که یک تشدید حاد تهویه رخ داده است.',
        rationaleEn:
          'Correct! Elevated HCO₃⁻ (31) reflects chronic CO₂ retention, while the acute pH drop to 7.28 confirms acute ventilatory decompensation.',
      },
      {
        id: 'primary_metabolic_alkalosis',
        isCorrect: false,
        labelFa: 'آلکالوز متابولیک اولیه به‌دلیل HCO₃⁻ برابر ۳۱',
        labelEn: 'Primary metabolic alkalosis due to HCO₃⁻ of 31',
        rationaleFa:
          'pH شریانی ۷.۲۸ (اسیدمیک) است؛ بنابراین اختلال اولیه اسیدوز است و HCO₃⁻ بالا صرفاً جبران کلیوی مزمن محسوب می‌شود.',
        rationaleEn:
          'Arterial pH is 7.28 (acidemic), so acidosis is primary; the elevated HCO₃⁻ is chronic renal compensation.',
      },
      {
        id: 'acute_metabolic_acidosis',
        isCorrect: false,
        labelFa: 'اسیدوز متابولیک حاد با جبران تنفسی ناقص',
        labelEn: 'Acute metabolic acidosis with incomplete respiratory compensation',
        rationaleFa:
          'در اسیدوز متابولیک، HCO₃⁻ پایین می‌افتد و PaCO₂ نیز برای جبران کاهش می‌یابد؛ اینجا هر دو بالا هستند.',
        rationaleEn:
          'In metabolic acidosis, HCO₃⁻ drops and PaCO₂ falls to compensate; here both PaCO₂ and HCO₃⁻ are elevated.',
      },
    ],
    strategyPromptFa: 'ایمن‌ترین راهبرد تثبیت تنفسی و اکسیژن‌رسانی در تشدید حاد COPD چیست؟',
    strategyPromptEn: 'Select the safest oxygenation and ventilatory stabilization strategy for acute COPD:',
    strategyOptions: [
      {
        id: 'niv_controlled_o2',
        isCorrect: true,
        labelFa: 'حمایت تهویه غیرتهاجمی (BiPAP/NIV) برای تخلیه تدریجی CO₂ + اکسیژن کنترل‌شده با هدف SpO₂ ۸۸–۹۲٪',
        labelEn: 'Non-invasive ventilation (BiPAP/NIV) for controlled CO₂ clearance + titrated O₂ targeting SpO₂ 88–92%',
        rationaleFa:
          'انتخاب طلایی! اکسیژن بیش‌ازحد (SpO₂ >95%) با اثر هالدین و تشدید عدم تطابق V/Q، احتباس CO₂ را بدتر می‌کند؛ NIV کار تنفس را کاهش می‌دهد.',
        rationaleEn:
          'Gold standard! Excess oxygen worsens V/Q mismatch and Haldane-effect hypercapnia, while NIV unloads fatigued respiratory muscles.',
      },
      {
        id: 'high_flow_100_o2',
        isCorrect: false,
        labelFa: 'ماسک اکسیژن ۱۰۰٪ با جریان بالا تا رساندن SpO₂ به ۱۰۰٪ بدون حمایت تهویه',
        labelEn: 'Non-rebreather 100% FiO₂ targeting SpO₂ 100% without ventilatory support',
        rationaleFa:
          'خطرناک است! اکسیژن ۱۰۰٪ کنترل‌نشده در COPD پیشرفته باعث تشدید هیپرکاپنی، کما و ایست تنفسی می‌شود.',
        rationaleEn:
          'Hazardous! Uncontrolled 100% O₂ in advanced COPD worsens hypercapnia and precipitates CO₂ narcosis.',
      },
      {
        id: 'rapid_hyperventilation_alkalosis',
        isCorrect: false,
        labelFa: 'افزایش شدید تعداد تنفس برای رساندن فوری PaCO₂ به ۳۲ در ۱۰ دقیقه اول',
        labelEn: 'Aggressive hyperventilation to drop PaCO₂ rapidly to 32 mmHg',
        rationaleFa:
          'کاهش ناگهانی PaCO₂ در بیمار با HCO₃⁻ بالا باعث آلکالوز شدید پس‌از-هیپرکاپنی، افت کلسیم یونیزه و تشنج می‌شود.',
        rationaleEn:
          'Rapidly dropping PaCO₂ with chronically elevated HCO₃⁻ triggers severe post-hypercapnic alkalosis and arrhythmias/seizures.',
      },
    ],
    titration: {
      modeLabelFa: 'حمایت غیرتهاجمی BiPAP · تنظیم تهویه و FiO₂ کنترل‌شده',
      modeLabelEn: 'BiPAP Non-Invasive Support · Controlled Ventilation & FiO₂',
      baselineHco3: 31,
      baselinePaCo2: 68,
      baselineRr: 11,
      shuntFactor: 0.72,
      secondaryKind: 'fio2',
      rrControl: {
        labelFa: 'نرخ تنفس حمایتی (RR)',
        labelEn: 'Backup Respiratory Rate (RR)',
        unit: '/min',
        min: 10,
        max: 26,
        step: 1,
        initial: 11,
        targetMin: 13,
        targetMax: 15,
        optimal: 14,
      },
      secondaryControl: {
        labelFa: 'درصد اکسیژن دمی (FiO₂)',
        labelEn: 'Inspired Oxygen (FiO₂)',
        unit: '%',
        min: 21,
        max: 80,
        step: 2,
        initial: 21,
        targetMin: 27,
        targetMax: 35,
        optimal: 31,
      },
      targetPhMin: 7.34,
      targetPhMax: 7.43,
      targetSpo2Min: 88,
      targetSpo2Max: 92,
      targetGoalFa: 'اصلاح تدریجی pH به ۷.۳۴–۷.۴۲ و حفظ دقیق SpO₂ در محدوده ۸۸ تا ۹۲٪ (پیشگیری از هیپراکسی)',
      targetGoalEn: 'Restore pH smoothly to 7.34–7.42 while keeping SpO₂ strictly within 88–92% (avoid hyperoxia)',
      acidemicNoteFa: 'تهویه ناکافی: PaCO₂ همچنان بالا و pH زیر ۷.۳۴ است؛ کار تنفس و اسیدوز ادامه دارد.',
      acidemicNoteEn: 'Under-ventilated: PaCO₂ remains elevated and pH < 7.34 with persistent respiratory acidosis.',
      balancedNoteFa: 'پنجره تثبیت ایمن COPD: تخلیه کنترل‌شده CO₂ و اکسیژن‌رسانی در محدوده استاندارد ۸۸–۹۲٪.',
      balancedNoteEn: 'Safe COPD stabilization window: controlled CO₂ clearance and guideline SpO₂ 88–92%.',
      alkalemicNoteFa: 'هشدار آلکالوز پس‌از-هیپرکاپنی! تخلیه بیش‌ازحد CO₂ همراه با HCO₃⁻ بالای مزمن باعث pH خطرناک و آریتمی می‌شود.',
      alkalemicNoteEn: 'Post-hypercapnic alkalosis hazard! Excess RR with high chronic HCO₃⁻ spikes pH and risks arrhythmia.',
      hypoxemicNoteFa: 'هیپوکسمی فعال (SpO₂ < 88%): اکسیژن بافتی ناکافی است؛ FiO₂ را به‌تدریج افزایش دهید.',
      hypoxemicNoteEn: 'Active hypoxemia (SpO₂ < 88%): increase FiO₂ carefully toward the 88–92% COPD goal.',
      secondaryHazardNoteFa: 'هشدار هیپراکسی در COPD (SpO₂ > 92%): FiO₂ بالا با اثر هالدین و تشدید عدم تطابق V/Q، احتباس CO₂ را تشدید می‌کند!',
      secondaryHazardNoteEn: 'COPD hyperoxia hazard (SpO₂ > 92%): excessive FiO₂ worsens V/Q mismatch and drives CO₂ retention!',
    },
    reassessmentPromptFa: 'کدام پایش بالینی برای تأیید موفقیت NIV در ساعت اول الزامی است؟',
    reassessmentPromptEn: 'Which bedside reassessment confirms safe NIV response in the first hour?',
    reassessmentOptions: [
      {
        id: 'repeat_abg_mental_status',
        isCorrect: true,
        labelFa: 'تکرار ABG پس از ۳۰ تا ۶۰ دقیقه + پایش سطح هوشیاری و هماهنگی بیمار با دستگاه',
        labelEn: 'Repeat ABG at 30–60 min + track mental status and patient-ventilator synchrony',
        rationaleFa:
          'دقیق است! بهبود pH، کاهش تدریجی PaCO₂ و بیدارتر شدن بیمار در ساعت اول بهترین شاخص موفقیت NIV است.',
        rationaleEn:
          'Correct! Rising pH, falling PaCO₂, and improving alertness within 60 minutes confirm successful NIV.',
      },
      {
        id: 'wait_12h_chest_xray',
        isCorrect: false,
        labelFa: 'صبر کردن ۱۲ ساعته بدون تکرار ABG تا انجام گرافی قفسه سینه فردا',
        labelEn: 'Wait 12 hours for a morning chest X-ray without repeat ABG',
        rationaleFa:
          'تأخیر در پایش ABG در اسیدوز حاد تنفسی می‌تواند افت هوشیاری و نیاز فوری به لوله‌گذاری را از دست بدهد.',
        rationaleEn:
          'Delaying repeat ABG risks missing silent worsening hypercapnia and respiratory arrest.',
      },
      {
        id: 'serum_amylase',
        isCorrect: false,
        labelFa: 'فقط اندازه‌گیری آمیلاز سرم',
        labelEn: 'Serum amylase measurement only',
        rationaleFa:
          'آمیلاز نقشی در پایش پاسخ تهویه‌ای و تبادل گازی COPD ندارد.',
        rationaleEn:
          'Amylase does not track alveolar ventilation or gas exchange.',
      },
    ],
    pearlFa:
      'در بیماران COPD با احتباس مزمن CO₂، هدف SpO₂ همیشه ۸۸ تا ۹۲٪ است؛ بالا بردن غیرضروری اکسیژن، جریان خون را به آلوئول‌های کم‌تهویه منحرف کرده و CO₂ را خطرناک‌تر می‌کند.',
    pearlEn:
      'In chronic CO₂-retaining COPD, target SpO₂ 88–92%: hyperoxia abolishes hypoxic vasoconstriction and increases hypercapnia via the Haldane effect.',
  },

  dka_kussmaul: {
    id: 'dka_kussmaul',
    code: 'ICU-02',
    index: 1,
    category: 'metabolic_mixed',
    primarySystem: 'urinary',
    targetAnatomyId: 'kidneys',
    targetScale: 'meso',
    titleFa: 'اسیدوز متابولیک شدید DKA و تنفس کوسمال',
    titleEn: 'Severe DKA Metabolic Acidosis & Kussmaul Drive',
    subtitleFa: 'فرمول وینتر · حفظ جبران تنفسی حیاتی',
    subtitleEn: 'Winter’s Formula · Preserving Compensatory Ventilation',
    patientProfileFa: 'بیمار ۲۴ ساله · تنفس عمیق ۲۸/min · pH 7.18 · HCO₃⁻ 10',
    patientProfileEn: '24-year-old · Deep breathing 28/min · pH 7.18 · HCO₃⁻ 10',
    clinicalSummaryFa:
      'بیمار دیابتی نوع ۱ با تهوع، کم‌آبی شدید، قند ۴۹۰ و تنفس‌های عمیق و سریع (کوسمال) در بخش مراقبت ویژه بستری شده است. شکاف آنیونی (Anion Gap) برابر ۲۶ است.',
    clinicalSummaryEn:
      'Type 1 diabetic admitted to ICU with severe dehydration, glucose 490 mg/dL, rapid deep Kussmaul respirations, and an elevated anion gap of 26.',
    abgValues: [
      { id: 'ph', labelFa: 'pH شریانی', labelEn: 'Arterial pH', value: '7.18', unit: '', reference: '7.35–7.45', status: 'critical' },
      { id: 'paco2', labelFa: 'PaCO₂', labelEn: 'PaCO₂', value: '24', unit: 'mmHg', reference: '35–45', status: 'caution' },
      { id: 'hco3', labelFa: 'بیکربنات HCO₃⁻', labelEn: 'HCO₃⁻', value: '10', unit: 'mEq/L', reference: '22–26', status: 'critical' },
      { id: 'ag', labelFa: 'شکاف آنیونی (AG)', labelEn: 'Anion Gap', value: '26', unit: 'mEq/L', reference: '8–12', status: 'critical' },
    ],
    interpretationPromptFa: 'بر اساس فرمول وینتر (Expected PaCO₂ = 1.5 × HCO₃⁻ + 8 ± 2)، این ABG چه وضعیتی را نشان می‌دهد؟',
    interpretationPromptEn: 'Using Winter’s formula (Expected PaCO₂ = 1.5 × HCO₃⁻ + 8 ± 2), how do you classify this ABG?',
    interpretationOptions: [
      {
        id: 'hagma_compensated',
        isCorrect: true,
        labelFa: 'اسیدوز متابولیک با شکاف آنیونی بالا (HAGMA) همراه با جبران تنفسی مناسب (PaCO₂ مورد انتظار ۲۳±۲)',
        labelEn: 'High-anion-gap metabolic acidosis (HAGMA) with appropriate respiratory compensation (expected PaCO₂ 23±2)',
        rationaleFa:
          'کاملاً درست! با HCO₃⁻ برابر ۱۰، محدوده جبران تنفسی ۲۱ تا ۲۵ است و PaCO₂ برابر ۲۴ نشان می‌دهد ریه‌ها با حداکثر توان در حال دفاع از pH هستند.',
        rationaleEn:
          'Exact! With HCO₃⁻ = 10, expected PaCO₂ is 21–25 mmHg; PaCO₂ 24 confirms appropriate Kussmaul respiratory compensation.',
      },
      {
        id: 'primary_resp_alkalosis',
        isCorrect: false,
        labelFa: 'آلکالوز تنفسی اولیه به‌دلیل پایین بودن PaCO₂ به ۲۴',
        labelEn: 'Primary respiratory alkalosis because PaCO₂ is low at 24',
        rationaleFa:
          'pH برابر ۷.۱۸ (شدیداً اسیدمیک) است؛ افت PaCO₂ واکنش جبرانی حیاتی در برابر تجمع کتواسیدهاست، نه اختلال اولیه.',
        rationaleEn:
          'pH is severely acidemic (7.18); the low PaCO₂ is life-saving respiratory compensation for ketoacid accumulation.',
      },
      {
        id: 'normal_ag_acidosis',
        isCorrect: false,
        labelFa: 'اسیدوز متابولیک با شکاف آنیونی طبیعی ناشی از اسهال',
        labelEn: 'Normal-anion-gap metabolic acidosis from GI bicarbonate loss',
        rationaleFa:
          'شکاف آنیونی ۲۶ (بسیار بالاتر از ۱۲) نشان‌دهنده تجمع اسیدهای آلی مثل بتاهیدروکسی‌بوتیرات در DKA است.',
        rationaleEn:
          'Anion gap of 26 (>12) points directly to unmeasured organic ketoacids in DKA.',
      },
    ],
    strategyPromptFa: 'اگر بیمار نیاز به حمایت تنفسی پیدا کند، حیاتی‌ترین اصل تنظیم ونتیلاتور در اسیدوز متابولیک شدید چیست؟',
    strategyPromptEn: 'If ventilatory support is required in severe metabolic acidosis, what is the critical physiological rule?',
    strategyOptions: [
      {
        id: 'match_high_minute_ventilation',
        isCorrect: true,
        labelFa: 'حفظ تهویه دقیقه‌ای بالای جبرانی (نرخ تنفس بالا برای نگه داشتن PaCO₂ پایین) هم‌زمان با مایع‌درمانی و انسولین',
        labelEn: 'Match high compensatory minute ventilation (keep PaCO₂ low) while fluids and insulin clear ketoacids',
        rationaleFa:
          'حیاتی و دقیق! پایین آوردن تعداد تنفس به حد نرمال (۱۲–۱۴) باعث جهش ناگهانی PaCO₂ و سقوط مرگبار pH به زیر ۷.۰ و ایست قلبی می‌شود.',
        rationaleEn:
          'Critical insight! Setting a normal RR (12–14) traps CO₂ and plunges arterial pH below 7.0, triggering cardiac arrest.',
      },
      {
        id: 'set_normal_rr_12',
        isCorrect: false,
        labelFa: 'تنظیم نرخ تنفس روی ۱۲ در دقیقه تا PaCO₂ به عدد طبیعی ۴۰ برگردد',
        labelEn: 'Set a standard RR of 12/min to normalize PaCO₂ back to 40 mmHg',
        rationaleFa:
          'فاجعه‌بار است! با HCO₃⁻ برابر ۱۰، اگر PaCO₂ به ۴۰ برسد pH به ۷.۰۲ سقوط کرده و منجر به شوک و ایست قلبی می‌شود.',
        rationaleEn:
          'Lethal trap! With HCO₃⁻ = 10, normalizing PaCO₂ to 40 crashes pH to 7.02 and causes cardiovascular collapse.',
      },
      {
        id: 'sedate_slow_breathing',
        isCorrect: false,
        labelFa: 'تجویز آرام‌بخش قوی برای کند کردن تنفس عمیق کوسمال',
        labelEn: 'Administer heavy sedation to blunt Kussmaul hyperventilation',
        rationaleFa:
          'تضعیف مرکز تنفس در اسیدوز شدید متابولیک، تنها سد دفاعی بدن در برابر اسیدمی کشنده را از بین می‌برد.',
        rationaleEn:
          'Suppressing respiratory drive destroys the patient’s sole acute defense against lethal acidemia.',
      },
    ],
    titration: {
      modeLabelFa: 'تهویه جبرانی اسیدوز متابولیک (حفظ PaCO₂ پایین پس از شروع اصلاح متابولیک)',
      modeLabelEn: 'Compensatory Acidosis Support (Post-Resuscitation HCO₃⁻ 14)',
      baselineHco3: 14,
      baselinePaCo2: 44,
      baselineRr: 14,
      shuntFactor: 0.94,
      secondaryKind: 'fio2',
      rrControl: {
        labelFa: 'نرخ تنفس جبرانی (RR)',
        labelEn: 'Compensatory Respiratory Rate (RR)',
        unit: '/min',
        min: 12,
        max: 34,
        step: 1,
        initial: 14,
        targetMin: 22,
        targetMax: 26,
        optimal: 24,
      },
      secondaryControl: {
        labelFa: 'درصد اکسیژن دمی (FiO₂)',
        labelEn: 'Inspired Oxygen (FiO₂)',
        unit: '%',
        min: 21,
        max: 80,
        step: 5,
        initial: 25,
        targetMin: 30,
        targetMax: 45,
        optimal: 35,
      },
      targetPhMin: 7.28,
      targetPhMax: 7.40,
      targetSpo2Min: 94,
      targetSpo2Max: 100,
      targetGoalFa: 'تأمین تهویه دقیقه‌ای جبرانی برای حفظ pH ≥ 7.28 (PaCO₂ ~24–28) و SpO₂ ۹۴–۹۹٪ بدون هیپراکسی غیرضروری',
      targetGoalEn: 'Match compensatory minute ventilation to keep pH ≥ 7.28 (PaCO₂ ~24–28) and SpO₂ 94–99% without excess FiO₂',
      acidemicNoteFa: 'خطر ایست قلبی اسیدمیک! نرخ تنفس بیش از حد پایین است و حذف CO₂ جبرانی شکست خورده است (pH < 7.28).',
      acidemicNoteEn: 'Severe acidemia danger! Respiratory rate is too low to sustain metabolic compensation (pH < 7.28).',
      balancedNoteFa: 'جبران تنفسی ایمن برقرار شد: PaCO₂ پایین حفظ شده و pH در ناحیه ایمن تا بسته شدن شکاف آنیونی پایدار است.',
      balancedNoteEn: 'Safe compensatory ventilation achieved: PaCO₂ stays low and arterial pH is protected while ketoacids clear.',
      alkalemicNoteFa: 'تهویه بیش‌ازحد (Auto-PEEP): نرخ تنفس بیش‌ازحد بالا زمان بازدم را کوتاه کرده و فشار داخل قفسه سینه را بالا می‌برد.',
      alkalemicNoteEn: 'Over-ventilation / air-trapping risk: excessive RR shortens expiration and triggers auto-PEEP.',
      hypoxemicNoteFa: 'اشباع اکسیژن زیر ۹۴٪ است؛ FiO₂ را کمی افزایش دهید تا اکسیژن‌رسانی بافتی تضمین شود.',
      hypoxemicNoteEn: 'SpO₂ is below 94%; increase FiO₂ slightly to maintain tissue oxygenation.',
      secondaryHazardNoteFa: 'FiO₂ بیش‌ازحد بالا: در ریه سالم بیمار DKA، اکسیژن بالای ۴۵–۵۰٪ غیرضروری بوده و خطر آتلکتازی جذبی دارد.',
      secondaryHazardNoteEn: 'Excessive FiO₂: with healthy lungs in DKA, FiO₂ > 45% adds absorption atelectasis risk without benefit.',
    },
    reassessmentPromptFa: 'حیاتی‌ترین پایش موازی برای کاهش تدریجی حمایت تهویه‌ای در DKA چیست؟',
    reassessmentPromptEn: 'Which serial panel guides safely weaning compensatory ventilation in DKA?',
    reassessmentOptions: [
      {
        id: 'serial_ag_k_bicarb',
        isCorrect: true,
        labelFa: 'پایش هر ۲ ساعت شکاف آنیونی (Anion Gap)، پتاسیم سرم، گلوکز و بیکربنات (HCO₃⁻)',
        labelEn: 'Every-2-hour Anion Gap, serum K⁺, glucose, and HCO₃⁻ tracking',
        rationaleFa:
          'دقیق است! با بسته شدن شکاف آنیونی و بالا آمدن HCO₃⁻ می‌توان به‌تدریج نرخ تنفس را کاهش داد و از افت کشنده پتاسیم جلوگیری کرد.',
        rationaleEn:
          'Correct! Closing the anion gap and rising HCO₃⁻ tell you when to step down ventilation while preventing hypokalemia.',
      },
      {
        id: 'daily_iron_panel',
        isCorrect: false,
        labelFa: 'آزمایش فریتین و آهن روزانه',
        labelEn: 'Daily iron and ferritin panel',
        rationaleFa:
          'فریتین شاخص بحران اسید-باز یا تعادل الکترولیتی DKA نیست.',
        rationaleEn:
          'Iron studies do not track ketoacidosis clearance or potassium shifts.',
      },
      {
        id: 'stop_insulin_at_glucose_250',
        isCorrect: false,
        labelFa: 'قطع فوری انسولین به‌محض رسیدن قند به ۲۵۰ بدون چک شکاف آنیونی',
        labelEn: 'Stop insulin immediately at glucose 250 without checking anion gap',
        rationaleFa:
          'قند زودتر از کتواسیدوز اصلاح می‌شود؛ قطع زودهنگام انسولین باعث بازگشت شدید اسیدوز متابولیک می‌شود.',
        rationaleEn:
          'Glucose normalizes before ketosis clears; stopping insulin early causes rebound ketoacidosis.',
      },
    ],
    pearlFa:
      'فرمول وینتر (PaCO₂ = 1.5 × HCO₃⁻ + 8 ± 2) یکی از کلیدی‌ترین ابزارهای ICU است: هرگز تنفس جبرانی بیمار اسیدوتیک را به نرخ «طبیعی» ۱۲ کاهش ندهید!',
    pearlEn:
      'Winter’s formula (PaCO₂ = 1.5 × HCO₃⁻ + 8 ± 2) saves lives: never dial a severely acidotic patient down to a "normal" respiratory rate of 12.',
  },

  ards_hypoxemia: {
    id: 'ards_hypoxemia',
    code: 'ICU-03',
    index: 2,
    category: 'critical_hypoxemia',
    primarySystem: 'respiratory',
    targetAnatomyId: 'lungs',
    targetScale: 'meso',
    titleFa: 'سندرم زجر تنفسی حاد (ARDS) و محافظت ریه',
    titleEn: 'ARDS Refractory Hypoxemia & Lung Protection',
    subtitleFa: 'شانت آلوئولی · حجم جاری پایین و تیتر PEEP',
    subtitleEn: 'Alveolar Shunt · Low Tidal Volume & PEEP Titration',
    patientProfileFa: 'بیمار ۴۹ ساله · پنومونی دوطرفه · PaO₂/FiO₂ 125 · SpO₂ 85%',
    patientProfileEn: '49-year-old · Bilateral infiltrates · PaO₂/FiO₂ 125 · SpO₂ 85%',
    clinicalSummaryFa:
      'بیمار ۴۸ ساعت پس از پنومونی شدید با کدورت دوطرفه ریه، خشکی پارانشیم ریه (کمپلیانس پایین) و هیپوکسمی مقاوم به اکسیژن معمولی تحت تهویه مکانیکی قرار گرفته است.',
    clinicalSummaryEn:
      'Forty-eight hours into severe pneumonia, the patient develops bilateral alveolar infiltrates, stiff lungs, and shunt-driven hypoxemia refractory to standard oxygen.',
    abgValues: [
      { id: 'ph', labelFa: 'pH شریانی', labelEn: 'Arterial pH', value: '7.31', unit: '', reference: '7.35–7.45', status: 'caution' },
      { id: 'paco2', labelFa: 'PaCO₂', labelEn: 'PaCO₂', value: '50', unit: 'mmHg', reference: '35–45', status: 'caution' },
      { id: 'pao2', labelFa: 'PaO₂ (با FiO₂ 60%)', labelEn: 'PaO₂ (on 60% FiO₂)', value: '75', unit: 'mmHg', reference: '80–100', status: 'critical' },
      { id: 'pf', labelFa: 'نسبت PaO₂/FiO₂', labelEn: 'P/F Ratio', value: '125', unit: 'mmHg', reference: '>300', status: 'critical' },
    ],
    interpretationPromptFa: 'کدام مکانیسم پاتوفیزیولوژیک علت اصلی هیپوکسمی مقاوم (نسبت P/F برابر ۱۲۵) در این بیمار است؟',
    interpretationPromptEn: 'Which pathophysiologic mechanism drives the refractory hypoxemia (P/F ratio 125)?',
    interpretationOptions: [
      {
        id: 'alveolar_shunt_ards',
        isCorrect: true,
        labelFa: 'شانت داخل‌ریوی ناشی از ادم و کلاپس آلوئولی دوطرفه (ARDS متوسط تا شدید)',
        labelEn: 'Intrapulmonary right-to-left shunt from bilateral alveolar edema & collapse (moderate-severe ARDS)',
        rationaleFa:
          'دقیق است! خون از مویرگ‌های اطراف آلوئول‌های پر از مایع و کلاپس‌شده بدون اکسیژن‌گیری عبور می‌کند؛ بنابراین باز نگه داشتن آلوئول‌ها با PEEP کلیدی است.',
        rationaleEn:
          'Exact! Blood perfusing fluid-filled, collapsed alveoli cannot oxygenate; recruiting alveoli with PEEP is essential.',
      },
      {
        id: 'pure_central_apnea',
        isCorrect: false,
        labelFa: 'تنها وقفه تنفسی مرکزی با پارانشیم ریه کاملاً سالم',
        labelEn: 'Pure central hypoventilation with completely normal lung parenchyma',
        rationaleFa:
          'در هیپوونتیلاسیون خالص، گرادیان A-a طبیعی است و نسبت P/F به ۱۲۵ سقوط نمی‌کند.',
        rationaleEn:
          'Pure hypoventilation preserves a normal A-a gradient and does not crash the P/F ratio to 125.',
      },
      {
        id: 'metabolic_alkalosis_shunt',
        isCorrect: false,
        labelFa: 'آلکالوز متابولیک ناشی از استفراغ',
        labelEn: 'Metabolic alkalosis from vomiting',
        rationaleFa:
          'بیمار اسیدمی خفیف (pH 7.31) و نسبت PaO₂/FiO₂ معادل ۱۲۵ دارد که منطبق بر ARDS است.',
        rationaleEn:
          'The patient has mild acidemia (pH 7.31) and a P/F ratio of 125—classic ARDS.',
      },
    ],
    strategyPromptFa: 'کدام پروتکل تهویه مکانیکی بر پایه شواهد (ARDSNet) مرگ‌ومیر را در ARDS کاهش می‌دهد؟',
    strategyPromptEn: 'Which evidence-based ARDSNet ventilation strategy reduces mortality in ARDS?',
    strategyOptions: [
      {
        id: 'low_vt_peep_plateau',
        isCorrect: true,
        labelFa: 'حجم جاری محافظتی پایین (6 mL/kg وزن ایده‌آل) + تنظیم تدریجی PEEP برای باز نگه داشتن آلوئول‌ها + حفظ فشار پلاتو ≤ 30',
        labelEn: 'Lung-protective low tidal volume (6 mL/kg IBW) + titrated PEEP for alveolar recruitment + Plateau pressure ≤ 30 cmH₂O',
        rationaleFa:
          'عالی! حجم جاری پایین از آسیب کششی آلوئول‌ها (Volutrauma) جلوگیری کرده و PEEP مناسب کلاپس بازدمی را مهار می‌کند.',
        rationaleEn:
          'Optimal! Low tidal volume prevents volutrauma while titrated PEEP recruits collapsed alveoli and restores oxygenation.',
      },
      {
        id: 'high_vt_12ml',
        isCorrect: false,
        labelFa: 'حجم جاری بسیار بالا (12 mL/kg) بدون PEEP برای شستن سریع CO₂',
        labelEn: 'High tidal volume (12 mL/kg) with zero PEEP to blow off CO₂',
        rationaleFa:
          'خطرناک است! حجم جاری بالا در ریه سفت ARDS باعث پارگی آلوئول‌ها (باروتروما/ولوتروما) و افزایش مرگ‌ومیر می‌شود.',
        rationaleEn:
          'Harmful! Large tidal volumes overdistend stiff ARDS alveoli, causing ventilator-induced lung injury and higher mortality.',
      },
      {
        id: 'max_peep_24_immediately',
        isCorrect: false,
        labelFa: 'اعمال فوری PEEP برابر ۲۴ cmH₂O بدون پایش فشار خون',
        labelEn: 'Immediately apply 24 cmH₂O PEEP regardless of blood pressure',
        rationaleFa:
          'PEEP بیش‌ازحد بالا بازگشت وریدی به قلب را مسدود کرده، باعث افت شدید فشار خون و پنوموتوراکس می‌شود.',
        rationaleEn:
          'Excessive PEEP impedes venous return, precipitating hypotension and barotrauma.',
      },
    ],
    titration: {
      modeLabelFa: 'تهویه محافظتی ARDSNet (Vt = 6 mL/kg) · تنظیم RR و PEEP',
      modeLabelEn: 'ARDSNet Lung-Protective Mode (Vt = 6 mL/kg) · RR & PEEP Titration',
      baselineHco3: 24,
      baselinePaCo2: 52,
      baselineRr: 16,
      shuntFactor: 0.62,
      secondaryKind: 'peep',
      rrControl: {
        labelFa: 'نرخ تنفس محافظتی (RR)',
        labelEn: 'Protective Respiratory Rate (RR)',
        unit: '/min',
        min: 12,
        max: 34,
        step: 1,
        initial: 16,
        targetMin: 18,
        targetMax: 22,
        optimal: 20,
      },
      secondaryControl: {
        labelFa: 'فشار مثبت انتهای بازدم (PEEP)',
        labelEn: 'Positive End-Expiratory Pressure (PEEP)',
        unit: 'cmH₂O',
        min: 5,
        max: 22,
        step: 1,
        initial: 5,
        targetMin: 10,
        targetMax: 14,
        optimal: 12,
      },
      targetPhMin: 7.32,
      targetPhMax: 7.43,
      targetSpo2Min: 91,
      targetSpo2Max: 97,
      targetGoalFa: 'بازگشایی آلوئول‌ها با PEEP بهینه (۱۰–۱۴ cmH₂O) و نرخ تنفس کافی برای pH ≥ 7.32 و SpO₂ ۹۱–۹۶٪ بدون باروتروما',
      targetGoalEn: 'Recruit alveoli with optimal PEEP (10–14 cmH₂O) and protective RR for pH ≥ 7.32 and SpO₂ 91–96% without barotrauma',
      acidemicNoteFa: 'اسیدوز تنفسی بیش از حد مجاز (pH < 7.32): نرخ تنفس را افزایش دهید تا تهویه دقیقه‌ای با Vt پایین جبران شود.',
      acidemicNoteEn: 'Excessive respiratory acidosis (pH < 7.32): raise RR to compensate for low protective tidal volume.',
      balancedNoteFa: 'تهویه محافظتی بهینه: آلوئول‌ها با PEEP ایمن باز مانده‌اند، SpO₂ پایدار و فشار پلاتو ایمن است.',
      balancedNoteEn: 'Optimal lung protection: alveoli stay recruited with safe PEEP, target SpO₂, and controlled plateau pressure.',
      alkalemicNoteFa: 'تاکینپه و اتو-پیپ! نرخ تنفس بیش‌ازحد بالا به ریه فرصت تخلیه کامل نمی‌دهد و فشار را بالا می‌برد.',
      alkalemicNoteEn: 'Breath-stacking / auto-PEEP risk: excessive RR causes incomplete exhalation and rising airway pressure.',
      hypoxemicNoteFa: 'کلاپس آلوئولی (PEEP پایین): آلوئول‌ها در پایان بازدم بسته می‌شوند و شانت هیپوکسمیک ادامه دارد.',
      hypoxemicNoteEn: 'Alveolar derecruitment (low PEEP): alveoli collapse at end-expiration, sustaining shunt hypoxemia.',
      secondaryHazardNoteFa: 'هشدار باروتروما و افت فشار! PEEP بالای ۱۴ cmH₂O فشار پلاتو را از ۳۰ عبور داده و بازگشت وریدی قلب را مختل می‌کند.',
      secondaryHazardNoteEn: 'Barotrauma & hypotension alert! PEEP > 14 cmH₂O pushes plateau pressure >30 and drops cardiac preload.',
    },
    reassessmentPromptFa: 'حیاتی‌ترین شاخص مکانیکی دستگاه ونتیلاتور که در ARDS باید زیر ۳۰ cmH₂O بماند چیست؟',
    reassessmentPromptEn: 'Which ventilator mechanics measurement must stay ≤ 30 cmH₂O in ARDS?',
    reassessmentOptions: [
      {
        id: 'plateau_driving_pressure',
        isCorrect: true,
        labelFa: 'فشار پلاتو (Plateau Pressure ≤ 30 cmH₂O) + فشار محرکه (Driving Pressure < 15) و فشار خون بیمار',
        labelEn: 'Plateau pressure (≤ 30 cmH₂O) + Driving pressure (< 15 cmH₂O) & hemodynamics',
        rationaleFa:
          'دقیق است! فشار پلاتو معیار مستقیم کشش دیواره آلوئول‌هاست و پایش هم‌زمان فشار خون، ایمنی PEEP را تضمین می‌کند.',
        rationaleEn:
          'Correct! Plateau pressure directly reflects alveolar distension, while blood pressure confirms PEEP tolerance.',
      },
      {
        id: 'peak_pressure_ignore_pplat',
        isCorrect: false,
        labelFa: 'نادیده گرفتن فشار پلاتو و فقط افزایش حجم جاری تا رسیدن SpO₂ به ۱۰۰٪',
        labelEn: 'Ignore plateau pressure and raise tidal volume until SpO₂ reaches 100%',
        rationaleFa:
          'افزایش حجم جاری برای SpO₂ ۱۰۰٪ موجب آسیب کششی مرگبار ریه (VILI) می‌شود؛ در ARDS اشباع ۹۰–۹۵٪ کافی و ایمن‌تر است.',
        rationaleEn:
          'Chasing 100% SpO₂ with high tidal volumes causes severe ventilator-induced lung injury.',
      },
      {
        id: 'urine_glucose_only',
        isCorrect: false,
        labelFa: 'فقط تست قند ادرار',
        labelEn: 'Urine dipstick glucose only',
        rationaleFa:
          'قند ادرار هیچ اطلاعاتی درباره مکانیک ریه یا خطر باروتروما نمی‌دهد.',
        rationaleEn:
          'Urine glucose does not evaluate lung compliance or barotrauma.',
      },
    ],
    pearlFa:
      'در ARDS از ریه با حجم جاری کوچک (6 mL/kg)، فشار پلاتو ≤ 30 cmH₂O و PEEP هدفمند محافظت کنید — «هیپرکاپنی مجاز» (pH ≥ 7.30) بسیار ایمن‌تر از پارگی آلوئول‌هاست.',
    pearlEn:
      'In ARDS, protect alveoli with 6 mL/kg tidal volume, plateau pressure ≤ 30 cmH₂O, and titrated PEEP—permissive hypercapnia is far safer than volutrauma.',
  },

  salicylate_mixed: {
    id: 'salicylate_mixed',
    code: 'ICU-04',
    index: 3,
    category: 'metabolic_mixed',
    primarySystem: 'nervous',
    targetAnatomyId: 'brainstem',
    targetScale: 'meso',
    titleFa: 'اختلال مختلط اسید-باز (مسمومیت سالیسیلات)',
    titleEn: 'Mixed Acid-Base Disorder (Salicylate Toxicity)',
    subtitleFa: 'ساقه مغز و متابولیسم · تشخیص دام pH شبه‌طبیعی',
    subtitleEn: 'Brainstem Drive & Metabolism · Decoding Near-Normal pH',
    patientProfileFa: 'بیمار ۳۵ ساله · وزوز گوش و تاکی‌پنه · pH 7.42 · PaCO₂ 22 · HCO₃⁻ 14',
    patientProfileEn: '35-year-old · Tinnitus & tachypnea · pH 7.42 · PaCO₂ 22 · HCO₃⁻ 14',
    clinicalSummaryFa:
      'بیمار با وزوز گوش، تعریق، سرگیجه و تنفس سریع (۲۸ در دقیقه) پس از مصرف بیش‌ازحد قرص آسپرین مراجعه کرده است. در نگاه اول pH طبیعی (۷.۴۲) به‌نظر می‌رسد اما هر دو شاخص PaCO₂ و HCO₃⁻ به‌شدت پایین هستند!',
    clinicalSummaryEn:
      'Patient presents with tinnitus, diaphoresis, and tachypnea (RR 28) after heavy aspirin ingestion. Arterial pH looks deceptively normal (7.42), yet both PaCO₂ and HCO₃⁻ are markedly depressed.',
    abgValues: [
      { id: 'ph', labelFa: 'pH شریانی', labelEn: 'Arterial pH', value: '7.42', unit: '', reference: '7.35–7.45', status: 'normal' },
      { id: 'paco2', labelFa: 'PaCO₂', labelEn: 'PaCO₂', value: '22', unit: 'mmHg', reference: '35–45', status: 'critical' },
      { id: 'hco3', labelFa: 'بیکربنات HCO₃⁻', labelEn: 'HCO₃⁻', value: '14', unit: 'mEq/L', reference: '22–26', status: 'critical' },
      { id: 'ag', labelFa: 'شکاف آنیونی (AG)', labelEn: 'Anion Gap', value: '24', unit: 'mEq/L', reference: '8–12', status: 'critical' },
    ],
    interpretationPromptFa: 'چرا با وجود pH برابر ۷.۴۲ این بیمار در وضعیت بحرانی است؟ (تفسیر دقیق ABG)',
    interpretationPromptEn: 'Why is this patient critically ill despite a near-normal pH of 7.42?',
    interpretationOptions: [
      {
        id: 'mixed_resp_alk_hagma',
        isCorrect: true,
        labelFa: 'اختلال مختلط: آلکالوز تنفسی اولیه (تحریک مستقیم مرکز تنفس بصل‌النخاع) + اسیدوز متابولیک با شکاف آنیونی بالا (AG 24)',
        labelEn: 'Mixed disorder: Primary respiratory alkalosis (direct medullary stimulation) + High-anion-gap metabolic acidosis (AG 24)',
        rationaleFa:
          'فوق‌العاده! جبران طبیعی بدن هرگز pH را کاملاً به ۷.۴۲ برنمی‌گرداند؛ ترکیب pH طبیعی با PaCO₂ بسیار پایین (۲۲) و AG بالا (۲۴) امضای کلاسیک مسمومیت سالیسیلات است.',
        rationaleEn:
          'Spot on! Compensation rarely normalizes pH completely; normal pH with PaCO₂ 22 and AG 24 is the hallmark mixed disorder of salicylate toxicity.',
      },
      {
        id: 'completely_normal_abg',
        isCorrect: false,
        labelFa: 'گاز خون طبیعی است چون pH در محدوده ۷.۳۵ تا ۷.۴۵ قرار دارد',
        labelEn: 'Normal ABG because pH sits between 7.35 and 7.45',
        rationaleFa:
          'دام کلاسیک بالینی! هرگاه pH طبیعی اما PaCO₂ و HCO₃⁻ هر دو شدیداً غیرطبیعی باشند، یک اختلال مختلط خطرناک پنهان شده است.',
        rationaleEn:
          'Classic clinical trap! A normal pH with severely abnormal PaCO₂ and HCO₃⁻ signals a dangerous mixed acid-base disorder.',
      },
      {
        id: 'pure_respiratory_acidosis',
        isCorrect: false,
        labelFa: 'اسیدوز تنفسی خالص ناشی از ضعف عضلات تنفسی',
        labelEn: 'Pure respiratory acidosis from diaphragmatic weakness',
        rationaleFa:
          'PaCO₂ برابر ۲۲ (بسیار پایین) است نه بالا؛ مرکز تنفس در ساقه مغز به‌شدت تحریک شده است.',
        rationaleEn:
          'PaCO₂ is severely low (22 mmHg), showing intense medullary respiratory stimulation rather than hypoventilation.',
      },
    ],
    strategyPromptFa: 'کدام اقدام برای دفع سالیسیلات و جلوگیری از ورود سم به بافت مغز حیاتی‌ترین است؟',
    strategyPromptEn: 'Which physiologic strategy clears salicylate and keeps the toxin out of brain tissue?',
    strategyOptions: [
      {
        id: 'alkalinize_protect_ventilation',
        isCorrect: true,
        labelFa: 'قلیایی‌سازی خون/ادرار با بیکربنات وریدی (تله یونی در کلیه) + حفظ تهویه بالا تا pH خون هرگز اسیدمیک نشود',
        labelEn: 'IV Sodium Bicarbonate urine/serum alkalinization (ion trapping) + maintain high ventilation so pH never drops acidemic',
        rationaleFa:
          'دقیق است! اگر pH خون اسیدمیک شود، سالیسیلات به فرم غیریونی تبدیل شده و از سد خونی-مغزی عبور می‌کند و باعث ادم مغزی و تشنج کشنده می‌شود.',
        rationaleEn:
          'Exact! Acidemia converts salicylate into its non-ionized form, which crosses the blood-brain barrier and causes fatal neurotoxicity.',
      },
      {
        id: 'intubate_low_rr_sedation',
        isCorrect: false,
        labelFa: 'لوله‌گذاری زودهنگام با نرخ تنفس ۱۲ برای متوقف کردن تاکی‌پنه',
        labelEn: 'Early intubation with standard RR 12 to halt tachypnea',
        rationaleFa:
          'مرگبارترین خطا در مسمومیت سالیسیلات! افت تهویه در حین لوله‌گذاری pH را سقوط داده و سالیسیلات را به داخل مغز می‌راند.',
        rationaleEn:
          'The deadliest pitfall in salicylate toxicity: dropping minute ventilation crashes pH and drives salicylate straight into the brain.',
      },
      {
        id: 'acidify_urine',
        isCorrect: false,
        labelFa: 'اسیدی کردن ادرار برای تسریع دفع آسپرین',
        labelEn: 'Acidify urine to speed aspirin clearance',
        rationaleFa:
          'سالیسیلات اسید ضعیف است؛ برای تله‌اندازی یونی و دفع کلیوی باید ادرار را قلیایی (pH 7.5–8.0) کرد، نه اسیدی.',
        rationaleEn:
          'Salicylate is a weak acid; urinary alkalinization (not acidification) traps it in the renal tubule for excretion.',
      },
    ],
    titration: {
      modeLabelFa: 'حمایت تهویه حفاظتی مغز (پس از شروع انفوزیون بیکربنات · HCO₃⁻ 18)',
      modeLabelEn: 'Neuro-Protective Ventilation Support (Post-Bicarbonate · HCO₃⁻ 18)',
      baselineHco3: 18,
      baselinePaCo2: 38,
      baselineRr: 14,
      shuntFactor: 0.96,
      secondaryKind: 'fio2',
      rrControl: {
        labelFa: 'نرخ تنفس حفاظتی (RR)',
        labelEn: 'Protective Respiratory Rate (RR)',
        unit: '/min',
        min: 12,
        max: 34,
        step: 1,
        initial: 14,
        targetMin: 19,
        targetMax: 23,
        optimal: 21,
      },
      secondaryControl: {
        labelFa: 'درصد اکسیژن دمی (FiO₂)',
        labelEn: 'Inspired Oxygen (FiO₂)',
        unit: '%',
        min: 21,
        max: 70,
        step: 5,
        initial: 21,
        targetMin: 26,
        targetMax: 41,
        optimal: 31,
      },
      targetPhMin: 7.42,
      targetPhMax: 7.52,
      targetSpo2Min: 95,
      targetSpo2Max: 100,
      targetGoalFa: 'حفظ عمدی pH در ناحیه کمی قلیایی (۷.۴۲ تا ۷.۵۲) برای جلوگیری از ورود سالیسیلات به CNS + اکسیژن ۹۵–۹۹٪',
      targetGoalEn: 'Maintain mildly alkalemic arterial pH (7.42–7.52) to block CNS salicylate entry + SpO₂ 95–99%',
      acidemicNoteFa: 'خطر نفوذ مغزی سم! pH زیر ۷.۴۲ فرم غیریونی سالیسیلات را بالا برده و خطر تشنج و کما ایجاد می‌کند.',
      acidemicNoteEn: 'CNS toxin shift alert! pH < 7.42 increases non-ionized salicylate crossing the blood-brain barrier.',
      balancedNoteFa: 'حفاظت عصبی فعال: pH قلیایی کنترل‌شده (۷.۴۲–۷.۵۲) سم را در جریان خون حبس کرده و دفع کلیوی را تسریع می‌کند.',
      balancedNoteEn: 'Neuro-protection active: controlled mild alkalemia (7.42–7.52) keeps salicylate ionized and out of brain tissue.',
      alkalemicNoteFa: 'آلکالوز شدید (pH > 7.52): افزایش بیش‌ازحد pH خطر افت کلسیم یونیزه، تتانی و آریتمی قلبی را بالا می‌برد.',
      alkalemicNoteEn: 'Severe alkalemia (pH > 7.52): excessive pH spikes risk ionized hypocalcemia and cardiac arrhythmias.',
      hypoxemicNoteFa: 'اشباع اکسیژن زیر ۹۵٪ است؛ FiO₂ را کمی بالا ببرید تا اکسیژن‌رسانی مغزی ایمن بماند.',
      hypoxemicNoteEn: 'SpO₂ is under 95%; raise FiO₂ moderately to safeguard cerebral oxygen delivery.',
      secondaryHazardNoteFa: 'FiO₂ بیش‌ازحد بالا: نیازی به اکسیژن بالای ۴۵٪ نیست و باید کمترین FiO₂ مؤثر انتخاب شود.',
      secondaryHazardNoteEn: 'Unnecessary hyperoxia: minimize FiO₂ once SpO₂ is comfortably in the 95–99% range.',
    },
    reassessmentPromptFa: 'کدام پایش آزمایشگاهی حین قلیایی‌سازی در مسمومیت سالیسیلات ضروری است؟',
    reassessmentPromptEn: 'Which monitoring set is mandatory during bicarbonate alkalinization for salicylate toxicity?',
    reassessmentOptions: [
      {
        id: 'serum_ph_urine_ph_k_salicylate',
        isCorrect: true,
        labelFa: 'پایش مکرر pH خون (≤7.55)، pH ادرار (هدف ۷.۵–۸.۰)، پتاسیم سرم و سطح سالیسیلات خون',
        labelEn: 'Serial blood pH (≤7.55), urine pH (target 7.5–8.0), serum K⁺, and salicylate levels',
        rationaleFa:
          'دقیق است! در هیپوکالمی کلیه قادر به قلیایی کردن ادرار نیست؛ بنابراین جبران پتاسیم و پایش سطح سم کلیدی است.',
        rationaleEn:
          'Correct! Hypokalemia blocks urinary alkalinization; tracking K⁺, urine/blood pH, and salicylate level ensures safe clearance.',
      },
      {
        id: 'single_salicylate_discharge',
        isCorrect: false,
        labelFa: 'یک نوبت آزمایش سالیسیلات و ترخیص در صورت طبیعی بودن pH',
        labelEn: 'Single salicylate draw and discharge if initial pH looks normal',
        rationaleFa:
          'جذب قرص‌های انتریک‌کوتد آسپرین می‌تواند ساعت‌ها به تأخیر بیفتد و مسمومیت به‌طور ناگهانی اوج بگیرد.',
        rationaleEn:
          'Enteric-coated aspirin absorbs erratically; levels can surge hours later even if early pH looks benign.',
      },
      {
        id: 'serum_cholesterol',
        isCorrect: false,
        labelFa: 'آزمایش پروفایل چربی خون',
        labelEn: 'Fasting lipid profile',
        rationaleFa:
          'پروفایل چربی نقشی در پایش مسمومیت حاد اسید-باز ندارد.',
        rationaleEn:
          'Lipid panels have no role in acute toxicologic acid-base management.',
      },
    ],
    pearlFa:
      'قانون طلایی مسمومیت سالیسیلات: هرگز به pH طبیعی فریب نخورید، از افت pH به ناحیه اسیدمیک به‌شدت جلوگیری کنید و پتاسیم را برای موفقیت قلیایی‌سازی ادرار جبران نمایید.',
    pearlEn:
      'Salicylate rule: never trust a "normal" pH when PaCO₂ and HCO₃⁻ are both low, prevent acidemia at all costs, and replete K⁺ so kidneys can alkalinize urine.',
  },

  opioid_hypoventilation: {
    id: 'opioid_hypoventilation',
    code: 'ICU-05',
    index: 4,
    category: 'respiratory_failure',
    primarySystem: 'nervous',
    targetAnatomyId: 'bronchi',
    targetScale: 'meso',
    titleFa: 'هیپوونتیلاسیون حاد و اسیدوز تنفسی جبران‌نشده',
    titleEn: 'Acute Uncompensated Respiratory Acidosis',
    subtitleFa: 'تضعیف مرکز تنفس · احیای تهویه و اکسیژن‌رسانی',
    subtitleEn: 'Central Respiratory Depression · Safe Ventilation Recovery',
    patientProfileFa: 'بیمار ۴۲ ساله · تنفس ۶/min · pH 7.20 · PaCO₂ 64 · HCO₃⁻ 24',
    patientProfileEn: '42-year-old · RR 6/min · pH 7.20 · PaCO₂ 64 · HCO₃⁻ 24',
    clinicalSummaryFa:
      'بیمار پس از دریافت دوز بیش‌ازحد مسکن مخدر در بخش ریکاوری دچار کاهش هوشیاری، مردمک‌های سوزنی، تنفس بسیار آهسته (۶ در دقیقه) و افت شدید اکسیژن خون شده است.',
    clinicalSummaryEn:
      'Post-operative patient develops somnolence, pinpoint pupils, bradypnea (RR 6/min), and acute hypoxemia after accidental opioid over-sedation.',
    abgValues: [
      { id: 'ph', labelFa: 'pH شریانی', labelEn: 'Arterial pH', value: '7.20', unit: '', reference: '7.35–7.45', status: 'critical' },
      { id: 'paco2', labelFa: 'PaCO₂', labelEn: 'PaCO₂', value: '64', unit: 'mmHg', reference: '35–45', status: 'critical' },
      { id: 'hco3', labelFa: 'بیکربنات HCO₃⁻', labelEn: 'HCO₃⁻', value: '24', unit: 'mEq/L', reference: '22–26', status: 'normal' },
      { id: 'spo2', labelFa: 'اکسیژن SpO₂', labelEn: 'SpO₂', value: '82', unit: '%', reference: '94–99', status: 'critical' },
    ],
    interpretationPromptFa: 'طبیعی بودن HCO₃⁻ (۲۴) در کنار PaCO₂ برابر ۶۴ و pH معادل ۷.۲۰ چه نکته‌ای را ثابت می‌کند؟',
    interpretationPromptEn: 'What does a normal HCO₃⁻ (24) alongside PaCO₂ 64 and pH 7.20 confirm?',
    interpretationOptions: [
      {
        id: 'acute_uncompensated_resp_acidosis',
        isCorrect: true,
        labelFa: 'اسیدوز تنفسی حاد جبران‌نشده (کلیه‌ها هنوز فرصت ۳–۵ روزه برای افزایش HCO₃⁻ نداشته‌اند)',
        labelEn: 'Acute uncompensated respiratory acidosis (kidneys have not yet had days to raise HCO₃⁻)',
        rationaleFa:
          'دقیق است! در اسیدوز تنفسی حاد، به ازای هر ۱۰ واحد افزایش PaCO₂، بیکربنات تنها حدود ۱ واحد بالا می‌رود؛ بنابراین HCO₃⁻ طبیعی نشان‌دهنده وقوع حاد بحران است.',
        rationaleEn:
          'Correct! In acute respiratory acidosis, HCO₃⁻ rises only ~1 mEq/L per 10 mmHg PaCO₂ increase—confirming an acute ventilatory emergency.',
      },
      {
        id: 'chronic_copd_retention',
        isCorrect: false,
        labelFa: 'احتباس مزمن چندساله CO₂ با جبران کامل کلیوی',
        labelEn: 'Long-standing chronic CO₂ retention with full renal compensation',
        rationaleFa:
          'در احتباس مزمن، کلیه‌ها HCO₃⁻ را بالای ۳۰ می‌برند و pH نزدیک محدوده طبیعی نگه داشته می‌شود.',
        rationaleEn:
          'Chronic CO₂ retention elevates HCO₃⁻ above 30 and keeps pH much closer to normal.',
      },
      {
        id: 'mixed_metabolic_alkalosis',
        isCorrect: false,
        labelFa: 'آلکالوز متابولیک حاد همراه با هیپرونتیلاسیون',
        labelEn: 'Acute metabolic alkalosis with hyperventilation',
        rationaleFa:
          'تعداد تنفس ۶ در دقیقه و PaCO₂ برابر ۶۴ دقیقاً برعکس هیپرونتیلاسیون بوده و اسیدوز تنفسی حاد ایجاد کرده است.',
        rationaleEn:
          'RR 6/min and PaCO₂ 64 represent severe hypoventilation and acute respiratory acidosis.',
      },
    ],
    strategyPromptFa: 'اولویت فوری در احیای تنفسی و فارماکولوژیک این بیمار چیست؟',
    strategyPromptEn: 'What is the immediate airway and pharmacologic priority for this patient?',
    strategyOptions: [
      {
        id: 'ventilate_oxygenate_naloxone',
        isCorrect: true,
        labelFa: 'باز کردن راه هوایی، حمایت فوری تهویه (آمبوبگ/ونتیلاتور) و اکسیژن + تیتر نالوکسان وریدی تا بازگشت تنفس خودبه‌خودی',
        labelEn: 'Open airway, immediate assisted ventilation & oxygen + titrated IV Naloxone to restore respiratory drive',
        rationaleFa:
          'دقیق است! در هیپوونتیلاسیون حاد مخدرها، حمایت فوری تهویه و اکسیژن‌رسانی مانع ایست قلبی هیپوکسیک شده و نالوکسان گیرنده‌های μ را آزاد می‌کند.',
        rationaleEn:
          'Correct! Immediate ventilation prevents hypoxic arrest while titrated naloxone antagonizes medullary μ-opioid receptors.',
      },
      {
        id: 'give_iv_bicarbonate_only',
        isCorrect: false,
        labelFa: 'تجویز بیکربنات وریدی بدون حمایت تهویه برای بالا بردن pH',
        labelEn: 'Administer IV Sodium Bicarbonate without assisting ventilation',
        rationaleFa:
          'خطرناک است! بیکربنات در بدن به CO₂ تبدیل می‌شود و وقتی ریه تهویه نمی‌کند، اسیدوز داخل‌سلولی و مغزی را بدتر می‌کند.',
        rationaleEn:
          'Harmful! Bicarbonate generates extra CO₂; without alveolar ventilation, hypercapnia and intracellular acidosis worsen.',
      },
      {
        id: 'observe_room_air',
        isCorrect: false,
        labelFa: 'تحت‌نظر گرفتن بیمار در هوای اتاق تا دفع خودبه‌خودی دارو',
        labelEn: 'Observe on room air until the opioid clears naturally',
        rationaleFa:
          'با SpO₂ 82% و pH 7.20، تأخیر در تهویه ظرف چند دقیقه به ایست تنفسی و آسیب مغزی منجر می‌شود.',
        rationaleEn:
          'With SpO₂ 82% and pH 7.20, waiting risks imminent hypoxic cardiac arrest.',
      },
    ],
    titration: {
      modeLabelFa: 'حمایت تهویه کمکی حاد · بازگرداندن PaCO₂ و SpO₂ به محدوده فیزیولوژیک',
      modeLabelEn: 'Acute Assisted Ventilation · Restoring Physiologic PaCO₂ & SpO₂',
      baselineHco3: 24,
      baselinePaCo2: 64,
      baselineRr: 8,
      shuntFactor: 0.94,
      secondaryKind: 'fio2',
      rrControl: {
        labelFa: 'نرخ تنفس حمایتی (RR)',
        labelEn: 'Assisted Respiratory Rate (RR)',
        unit: '/min',
        min: 8,
        max: 26,
        step: 1,
        initial: 8,
        targetMin: 12,
        targetMax: 14,
        optimal: 13,
      },
      secondaryControl: {
        labelFa: 'درصد اکسیژن دمی (FiO₂)',
        labelEn: 'Inspired Oxygen (FiO₂)',
        unit: '%',
        min: 21,
        max: 80,
        step: 5,
        initial: 21,
        targetMin: 31,
        targetMax: 51,
        optimal: 36,
      },
      targetPhMin: 7.35,
      targetPhMax: 7.45,
      targetSpo2Min: 95,
      targetSpo2Max: 100,
      targetGoalFa: 'بازگرداندن طبیعی pH به ۷.۳۵–۷.۴۵ (PaCO₂ ~36–44) و اصلاح فوری SpO₂ به ۹۵–۹۹٪',
      targetGoalEn: 'Normalize arterial pH to 7.35–7.45 (PaCO₂ ~36–44) and restore SpO₂ to 95–99%',
      acidemicNoteFa: 'هیپوونتیلاسیون ادامه دارد: PaCO₂ بالای ۴۵ و pH همچنان زیر ۷.۳۵ است؛ نرخ تنفس را افزایش دهید.',
      acidemicNoteEn: 'Persistent hypoventilation: PaCO₂ remains >45 and pH < 7.35; increase assisted RR.',
      balancedNoteFa: 'تهویه فیزیولوژیک بازیابی شد: تبادل CO₂ و اکسیژن در محدوده طبیعی و ایمن قرار دارد.',
      balancedNoteEn: 'Physiologic ventilation restored: arterial pH, PaCO₂, and oxygenation are cleanly normalized.',
      alkalemicNoteFa: 'هیپرونتیلاسیون غیرضروری (pH > 7.45): شستشوی بیش‌ازحد CO₂ باعث انقباض عروق مغزی و سرگیجه می‌شود.',
      alkalemicNoteEn: 'Excessive hyperventilation (pH > 7.45): blowing off too much CO₂ triggers cerebral vasoconstriction.',
      hypoxemicNoteFa: 'هیپوکسمی حاد: FiO₂ را افزایش دهید تا اشباع اکسیژن بالای ۹۵٪ تثبیت شود.',
      hypoxemicNoteEn: 'Acute hypoxemia: raise FiO₂ to secure SpO₂ ≥ 95%.',
      secondaryHazardNoteFa: 'FiO₂ بسیار بالا: پس از اصلاح هیپوکسمی در ریه سالم، اکسیژن بالای ۵۵٪ غیرضروری است.',
      secondaryHazardNoteEn: 'High FiO₂: once hypoxemia resolves in healthy lungs, taper FiO₂ down below 55%.',
    },
    reassessmentPromptFa: 'چرا پایش مداوم پس از بهبود اولیه با نالوکسان ضروری است؟',
    reassessmentPromptEn: 'Why is continuous monitoring mandatory even after initial recovery with naloxone?',
    reassessmentOptions: [
      {
        id: 'capnography_renarcotization',
        isCorrect: true,
        labelFa: 'پایش مداوم کاپنوگرافی (ETCO₂)، تعداد تنفس و هوشیاری به‌مدت ۲–۴ ساعت به‌دلیل کوتاه‌تر بودن نیمه‌عمر نالوکسان (خطر بازگشت تضعیف تنفس)',
        labelEn: 'Continuous ETCO₂ capnography, RR, and sedation checks for 2–4 hours because naloxone wears off faster than many opioids',
        rationaleFa:
          'دقیق است! اثر نالوکسان ظرف ۳۰ تا ۶۰ دقیقه افت می‌کند و اگر مخدر طولانی‌اثر باشد، بیمار مجدداً دچار آپنه می‌شود؛ کاپنوگرافی اولین هشدار را می‌دهد.',
        rationaleEn:
          'Correct! Naloxone lasts 30–60 minutes, shorter than many opioids; continuous ETCO₂ detects re-sedation before SpO₂ even drops.',
      },
      {
        id: 'discharge_immediately_awake',
        isCorrect: false,
        labelFa: 'ترخیص فوری بیمار ۱۰ دقیقه پس از بیدار شدن بدون پایش ETCO₂',
        labelEn: 'Immediate discharge 10 minutes after waking without capnography',
        rationaleFa:
          'خطر مرگبار بازگشت مسمومیت (Re-narcotization) پس از پایان اثر نالوکسان وجود دارد.',
        rationaleEn:
          'High risk of fatal re-narcotization once short-acting naloxone wears off.',
      },
      {
        id: 'only_check_temp',
        isCorrect: false,
        labelFa: 'فقط ثبت دمای بدن هر ۴ ساعت',
        labelEn: 'Check body temperature every 4 hours only',
        rationaleFa:
          'دمای بدن نشانگر بازگشت هیپوونتیلاسیون و احتباس CO₂ نیست.',
        rationaleEn:
          'Temperature does not detect recurrent hypoventilation or hypercapnia.',
      },
    ],
    pearlFa:
      'در اسیدوز تنفسی حاد، درمان واقعی «بازگرداندن تهویه» است نه تزریق بیکربنات؛ و کاپنوگرافی (ETCO₂) بسیار زودتر از پالس‌اکسیمتر، بازگشت هیپوونتیلاسیون را آشکار می‌کند.',
    pearlEn:
      'Treat acute respiratory acidosis with ventilation—never bicarbonate alone—and monitor ETCO₂ capnography to catch recurrent hypoventilation before SpO₂ falls.',
  },
};

export const ICU_ABG_CASE_LIST: readonly IcuAbgCaseSpec[] = ICU_ABG_CASE_IDS.map(
  (id) => ICU_ABG_CASES[id],
);

export function getIcuAbgCaseSpec(caseId: IcuAbgCaseId): IcuAbgCaseSpec {
  return ICU_ABG_CASES[caseId];
}

export function createInitialClinicalIcuAbgState(): ClinicalIcuAbgState {
  return {
    view: 'hub',
    activeCaseId: null,
    activeRun: null,
    lastResult: null,
    caseResults: {},
  };
}

function clampControlValue(control: VentilatorControlSpec, raw: number): number {
  const safe = Number.isFinite(raw) ? raw : control.initial;
  const clamped = Math.min(control.max, Math.max(control.min, safe));
  const steps = Math.round((clamped - control.min) / control.step);
  return Math.round((control.min + steps * control.step) * 100) / 100;
}

/**
 * Deterministic physiological ABG + Capnography simulator using
 * alveolar ventilation inversely governing PaCO2, Henderson-Hasselbalch for pH,
 * and simplified alveolar-arterial oxygenation response.
 */
export function simulateAbgVentilation(
  spec: IcuAbgCaseSpec,
  rawRr: number,
  rawSecondary: number,
): AbgVentilationSimulation {
  const tit = spec.titration;
  const rr = clampControlValue(tit.rrControl, rawRr);
  const secondaryValue = clampControlValue(tit.secondaryControl, rawSecondary);

  // Alveolar ventilation relationship: PaCO2 scales inversely with RR (with mild COPD hyperoxia Haldane drift)
  const baseProduct = tit.baselinePaCo2 * tit.baselineRr;
  const copdHyperoxiaDrift =
    spec.id === 'copd_hypercapnia' && secondaryValue > tit.secondaryControl.targetMax
      ? (secondaryValue - tit.secondaryControl.targetMax) * 0.28
      : 0;
  const predictedPaCo2Raw = baseProduct / Math.max(6, rr) + copdHyperoxiaDrift;
  const predictedPaCo2 = Math.round(
    Math.min(95, Math.max(16, predictedPaCo2Raw)) * 10,
  ) / 10;

  // Henderson-Hasselbalch equation: pH = 6.1 + log10(HCO3 / (0.03 * PaCO2))
  const ratio = Math.max(1, tit.baselineHco3 / (0.03 * predictedPaCo2));
  const predictedPh = Math.round((6.1 + Math.log10(ratio)) * 100) / 100;

  // Oxygenation model (FiO2 or PEEP recruitment)
  let predictedSpo2Raw: number;
  if (tit.secondaryKind === 'peep') {
    // ARDS PEEP recruitment curve: optimal recruitment around 10-14 cmH2O
    const peepGain =
      secondaryValue <= 15
        ? (secondaryValue - 5) * 1.15
        : 11.5 - (secondaryValue - 15) * 0.6;
    const hypoventPenalty = predictedPaCo2 > 55 ? (predictedPaCo2 - 55) * 0.2 : 0;
    predictedSpo2Raw = 85.5 + peepGain - hypoventPenalty;
  } else {
    // FiO2 response modulated by shuntFactor & PaCO2 alveolar gas displacement
    const fio2Delta = secondaryValue - 21;
    const paco2Penalty =
      spec.id === 'opioid_hypoventilation'
        ? Math.max(0, predictedPaCo2 - 40) * 0.42
        : Math.max(0, predictedPaCo2 - 42) * 0.24;
    const baseSpo2 = spec.id === 'copd_hypercapnia' ? 89.8 : 95.5;
    predictedSpo2Raw =
      baseSpo2 + fio2Delta * 0.34 * tit.shuntFactor - paco2Penalty;
  }
  const predictedSpo2 = Math.round(Math.min(100, Math.max(72, predictedSpo2Raw)));

  // Minute ventilation (assuming 0.45 L protective Vt for ARDS, 0.50 L standard)
  const vtLiters = spec.id === 'ards_hypoxemia' ? 0.42 : 0.48;
  const minuteVentilationLMin = Math.round(rr * vtLiters * 10) / 10;

  let phZone: StabilizationZone = 'balanced';
  if (predictedPh < tit.targetPhMin) {
    phZone = 'acidemic';
  } else if (predictedPh > tit.targetPhMax) {
    phZone = 'alkalemic';
  }

  let oxygenZone: OxygenationZone = 'target';
  if (
    predictedSpo2 < tit.targetSpo2Min ||
    secondaryValue < tit.secondaryControl.targetMin
  ) {
    oxygenZone = 'hypoxemic';
  } else if (
    predictedSpo2 > tit.targetSpo2Max ||
    secondaryValue > tit.secondaryControl.targetMax
  ) {
    oxygenZone = 'hazard';
  }

  const rrInTarget =
    rr >= tit.rrControl.targetMin && rr <= tit.rrControl.targetMax;
  const secondaryInTarget =
    secondaryValue >= tit.secondaryControl.targetMin &&
    secondaryValue <= tit.secondaryControl.targetMax;
  const isWithinSafeWindow =
    phZone === 'balanced' &&
    oxygenZone === 'target' &&
    rrInTarget &&
    secondaryInTarget;

  // Precision score 0..100 based on distance to optimal RR and secondary setting
  const rrHalfSpan = Math.max(
    1,
    (tit.rrControl.targetMax - tit.rrControl.targetMin) / 2,
  );
  const secHalfSpan = Math.max(
    1,
    (tit.secondaryControl.targetMax - tit.secondaryControl.targetMin) / 2,
  );
  const rrErr = Math.abs(rr - tit.rrControl.optimal) / (rrHalfSpan * 2);
  const secErr =
    Math.abs(secondaryValue - tit.secondaryControl.optimal) / (secHalfSpan * 2);
  const rawPrecision = Math.round(100 - (rrErr * 28 + secErr * 28));
  const precisionPercent = Math.max(20, Math.min(100, rawPrecision));

  // Build 12-second procedural capnography waveform (32 sample points per breath cycle)
  const etco2Plateau = Math.max(16, Math.min(78, predictedPaCo2 - 3));
  const breathsInWindow = Math.max(1.5, Math.min(6, (rr / 60) * 12));
  const totalSamples = 72;
  const capnographPoints: { t: number; etco2: number }[] = [];
  const isObstructiveSlope = spec.id === 'copd_hypercapnia';

  for (let i = 0; i <= totalSamples; i += 1) {
    const t = (i / totalSamples) * 12;
    const phase = (t * breathsInWindow / 12) % 1;
    let level = 0;
    if (phase < 0.28) {
      // Inspiratory baseline (0 mmHg)
      level = 0;
    } else if (phase < 0.38) {
      // Expiratory upstroke (Phase II)
      const u = (phase - 0.28) / 0.1;
      level = etco2Plateau * (isObstructiveSlope ? u * 0.72 : u * 0.94);
    } else if (phase < 0.84) {
      // Alveolar plateau (Phase III — "shark-fin" upward slope in COPD)
      const u = (phase - 0.38) / 0.46;
      level = isObstructiveSlope
        ? etco2Plateau * (0.72 + u * 0.28)
        : etco2Plateau * (0.94 + u * 0.06);
    } else if (phase < 0.94) {
      // Inspiratory downstroke
      const u = (phase - 0.84) / 0.1;
      level = etco2Plateau * (1 - u);
    } else {
      level = 0;
    }
    capnographPoints.push({
      t: Math.round(t * 100) / 100,
      etco2: Math.round(level * 10) / 10,
    });
  }

  return {
    rr,
    secondaryValue,
    predictedPaCo2,
    predictedPh,
    predictedSpo2,
    minuteVentilationLMin,
    phZone,
    oxygenZone,
    isWithinSafeWindow,
    precisionPercent,
    capnographPoints,
  };
}

export function openIcuAbgCase(
  state: ClinicalIcuAbgState,
  caseId: IcuAbgCaseId,
): ClinicalIcuAbgState {
  const spec = getIcuAbgCaseSpec(caseId);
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
      selectedRr: spec.titration.rrControl.initial,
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

export function submitIcuAbgInterpretation(
  state: ClinicalIcuAbgState,
  optionId: string,
): ClinicalIcuAbgState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getIcuAbgCaseSpec(run.caseId);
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

export function submitIcuAbgStrategy(
  state: ClinicalIcuAbgState,
  optionId: string,
): ClinicalIcuAbgState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getIcuAbgCaseSpec(run.caseId);
  const option = spec.strategyOptions.find((item) => item.id === optionId);
  if (!option) return state;

  if (option.isCorrect) {
    return {
      ...state,
      activeRun: {
        ...run,
        step: 'titration',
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

export function setIcuAbgRr(
  state: ClinicalIcuAbgState,
  rawRr: number,
): ClinicalIcuAbgState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'titration') {
    return state;
  }
  const spec = getIcuAbgCaseSpec(run.caseId);
  const nextRr = clampControlValue(spec.titration.rrControl, rawRr);
  if (nextRr === run.selectedRr) return state;

  return {
    ...state,
    activeRun: {
      ...run,
      selectedRr: nextRr,
    },
  };
}

export function setIcuAbgSecondary(
  state: ClinicalIcuAbgState,
  rawSecondary: number,
): ClinicalIcuAbgState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'titration') {
    return state;
  }
  const spec = getIcuAbgCaseSpec(run.caseId);
  const nextSecondary = clampControlValue(
    spec.titration.secondaryControl,
    rawSecondary,
  );
  if (nextSecondary === run.selectedSecondary) return state;

  return {
    ...state,
    activeRun: {
      ...run,
      selectedSecondary: nextSecondary,
    },
  };
}

export function selectIcuAbgReassessment(
  state: ClinicalIcuAbgState,
  optionId: string,
): ClinicalIcuAbgState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'titration') {
    return state;
  }
  const spec = getIcuAbgCaseSpec(run.caseId);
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

export function submitIcuAbgStabilization(
  state: ClinicalIcuAbgState,
): ClinicalIcuAbgState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'titration') {
    return state;
  }

  const spec = getIcuAbgCaseSpec(run.caseId);
  const sim = simulateAbgVentilation(
    spec,
    run.selectedRr,
    run.selectedSecondary,
  );

  if (!sim.isWithinSafeWindow) {
    let feedbackFa = spec.titration.acidemicNoteFa;
    let feedbackEn = spec.titration.acidemicNoteEn;

    if (sim.phZone === 'acidemic') {
      feedbackFa = spec.titration.acidemicNoteFa;
      feedbackEn = spec.titration.acidemicNoteEn;
    } else if (sim.phZone === 'alkalemic') {
      feedbackFa = spec.titration.alkalemicNoteFa;
      feedbackEn = spec.titration.alkalemicNoteEn;
    } else if (sim.oxygenZone === 'hypoxemic') {
      feedbackFa = spec.titration.hypoxemicNoteFa;
      feedbackEn = spec.titration.hypoxemicNoteEn;
    } else if (sim.oxygenZone === 'hazard') {
      feedbackFa = spec.titration.secondaryHazardNoteFa;
      feedbackEn = spec.titration.secondaryHazardNoteEn;
    } else {
      feedbackFa = spec.titration.targetGoalFa;
      feedbackEn = spec.titration.targetGoalEn;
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
          'تنظیمات ونتیلاتور در پنجره ایمن است! پیش از تثبیت نهایی، پروتکل پایش بالینی مناسب را نیز انتخاب کنید.',
        feedbackEn:
          'Ventilator settings are inside the safe physiological window! Select the bedside reassessment plan before confirming.',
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

  // Stabilization verified! Compute score & stars
  const totalMistakes = run.diagnosticMistakes + run.titrationMistakes;
  const interpretationAccuracyPercent = Math.max(
    40,
    Math.min(100, Math.round(100 - run.diagnosticMistakes * 16)),
  );
  const stabilizationPrecisionPercent = Math.max(
    45,
    Math.min(100, Math.round(sim.precisionPercent - run.titrationMistakes * 12)),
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

  const result: IcuAbgCaseResult = {
    caseId: run.caseId,
    score,
    stars,
    diagnosticMistakes: run.diagnosticMistakes,
    titrationMistakes: run.titrationMistakes,
    interpretationAccuracyPercent,
    stabilizationPrecisionPercent,
    finalPh: sim.predictedPh,
    finalPaCo2: sim.predictedPaCo2,
    finalSpo2: sim.predictedSpo2,
    elapsedSeconds: run.elapsedSeconds,
  };

  const prevBest = state.caseResults[run.caseId];
  const mergedBest: IcuAbgCaseResult =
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

export function tickIcuAbgCase(
  state: ClinicalIcuAbgState,
  deltaSeconds: number,
): ClinicalIcuAbgState {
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

export function returnToIcuAbgHub(
  state: ClinicalIcuAbgState,
): ClinicalIcuAbgState {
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

export function openIcuAbgCompleteView(
  state: ClinicalIcuAbgState,
): ClinicalIcuAbgState {
  const summary = computeClinicalIcuAbgSummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalIcuAbgSummary(
  state: ClinicalIcuAbgState,
): ClinicalIcuAbgSummary {
  const totalCases = ICU_ABG_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let stabPrecSum = 0;

  for (const id of ICU_ABG_CASE_IDS) {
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

  let rank: IcuAbgRank = 'icu_intern';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'chief_intensivist';
  } else if (isComplete && totalStars >= 11) {
    rank = 'critical_care_specialist';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'respiratory_fellow';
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
