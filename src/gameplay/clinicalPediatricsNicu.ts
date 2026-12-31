import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const PEDIATRICS_NICU_CASE_IDS = [
  'preterm_rds_surfactant',
  'severe_croup_stridor',
  'pediatric_dka_cerebral_edema',
  'neonatal_hyperbilirubinemia_kernicterus',
  'ductal_dependent_chd_pge1',
] as const;

export type PediatricsNicuCaseId = (typeof PEDIATRICS_NICU_CASE_IDS)[number];

export type PediatricsNicuCategory =
  | 'neonatal_respiratory'
  | 'pediatric_neuro_metabolic'
  | 'congenital_shock';

export type PediatricsNicuFilterCategory = 'all' | PediatricsNicuCategory;

export type PediatricsNicuView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type PediatricsNicuStep =
  | 'interpretation'
  | 'strategy'
  | 'stabilization';

export type PedPrimaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type PedSecondaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type PediatricsNicuRank =
  | 'pediatric_intern'
  | 'nicu_picu_fellow'
  | 'pediatric_intensivist'
  | 'chief_pediatrics_nicu';

export interface PediatricsNicuTelemetryMetric {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface PediatricsNicuOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface PediatricsNicuControlSpec {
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

export interface PediatricsNicuTitrationSpec {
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
  primaryControl: PediatricsNicuControlSpec;
  secondaryControl: PediatricsNicuControlSpec;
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

export interface PediatricsNicuCaseSpec {
  id: PediatricsNicuCaseId;
  code: string;
  index: number;
  category: PediatricsNicuCategory;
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
  telemetryValues: readonly PediatricsNicuTelemetryMetric[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly PediatricsNicuOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly PediatricsNicuOptionSpec[];
  titration: PediatricsNicuTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly PediatricsNicuOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActivePediatricsNicuRun {
  caseId: PediatricsNicuCaseId;
  step: PediatricsNicuStep;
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

export interface PediatricsNicuCaseResult {
  caseId: PediatricsNicuCaseId;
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

export interface ClinicalPediatricsNicuState {
  view: PediatricsNicuView;
  activeCaseId: PediatricsNicuCaseId | null;
  activeRun: ActivePediatricsNicuRun | null;
  lastResult: PediatricsNicuCaseResult | null;
  caseResults: Partial<Record<PediatricsNicuCaseId, PediatricsNicuCaseResult>>;
}

export interface ClinicalPediatricsNicuSummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageStabilizationPrecision: number;
  rank: PediatricsNicuRank;
}

export interface PediatricsNicuTelemetrySimulation {
  primaryControlValue: number;
  secondaryControlValue: number;
  predictedPrimaryMetric: number;
  predictedSecondaryMetric: number;
  clinicalIndexText: string;
  primaryZone: PedPrimaryZone;
  secondaryZone: PedSecondaryZone;
  extraHazard: boolean;
  patientUnstable: boolean;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  primaryPoints: readonly { h: number; value: number }[];
  secondaryPoints: readonly { h: number; value: number }[];
}

export const PEDIATRICS_NICU_CASES: Record<
  PediatricsNicuCaseId,
  PediatricsNicuCaseSpec
> = {
  preterm_rds_surfactant: {
    id: 'preterm_rds_surfactant',
    code: 'PED-01',
    index: 0,
    category: 'neonatal_respiratory',
    primarySystem: 'respiratory',
    targetAnatomyId: 'alveoli',
    targetScale: 'micro',
    titleFa:
      'سندرم دیسترس تنفسی نوزاد نارس (RDS)، سورفاکتانت و مهار ROP (SpO₂ 81% · PaCO₂ 64)',
    titleEn:
      'Preterm Neonatal RDS, CPAP/Surfactant & ROP Oxygen Guard (SpO₂ 81%, PaCO₂ 64)',
    subtitleFa:
      'پنجره باریک اشباع اکسیژن پیش‌مجرایی ۹۱–۹۵٪ + CPAP بینی و سورفاکتانت بدون باروتروما',
    subtitleEn:
      'Narrow 91–95% Pre-Ductal SpO₂ Window + Nasal CPAP/Surfactant Without Barotrauma',
    patientProfileFa:
      'نوزاد نارس ۲۸ هفته · وزن ۱٫۱ kg · سن ۴۵ دقیقه · گرانتینگ و رترکشن · SpO₂ 81% · PaCO₂ 64',
    patientProfileEn:
      '28-week Preterm Neonate · 1.1 kg · 45 min Old · Grunting & Retractions · SpO₂ 81% · PaCO₂ 64',
    clinicalSummaryFa:
      'نوزاد نارس متولد هفته ۲۸ بارداری با وزن ۱۱۰۰ گرم و ۴۵ دقیقه پس از تولد دچار ناله بازدمی (گرانتینگ)، پرش پره‌های بینی و کشیدگی شدید بین‌دنده‌ای شده است. عکس قفسه سینه نمای «شیشه مات» (Ground-Glass) با ایربرونکوگرام نشان می‌دهد؛ SpO₂ پیش‌مجرایی دست راست ۸۱٪ و PaCO₂ برابر ۶۴ mmHg است.',
    clinicalSummaryEn:
      'A 28-week, 1.1 kg preterm neonate develops expiratory grunting, nasal flaring, and marked subcostal retractions 45 minutes after birth. Chest radiograph reveals diffuse ground-glass reticulogranular opacities with air bronchograms; right-hand pre-ductal SpO₂ is 81% and PaCO₂ is 64 mmHg.',
    telemetryValues: [
      {
        id: 'spo2',
        labelFa: 'SpO₂ پیش‌مجرایی (دست راست)',
        labelEn: 'Pre-Ductal SpO₂',
        value: '81',
        unit: '%',
        reference: '91–95',
        status: 'critical',
      },
      {
        id: 'paco2',
        labelFa: 'فشار دی‌اکسید کربن (PaCO₂)',
        labelEn: 'Arterial PaCO₂',
        value: '64',
        unit: 'mmHg',
        reference: '45–55',
        status: 'critical',
      },
      {
        id: 'rr',
        labelFa: 'تعداد تنفس نوزاد (RR)',
        labelEn: 'Neonatal Resp Rate',
        value: '74',
        unit: '/min',
        reference: '40–60',
        status: 'caution',
      },
      {
        id: 'temp',
        labelFa: 'دمای مرکزی انکوباتور',
        labelEn: 'Core Temperature',
        value: '36.6',
        unit: '°C',
        reference: '36.5–37.5',
        status: 'normal',
      },
    ],
    interpretationPromptFa:
      'در نوزاد نارس ۲۸ هفته مبتلا به RDS، چرا هدف SpO₂ پیش‌مجرایی دقیقاً «۹۱ تا ۹۵٪» است و نباید نوزاد را با اکسیژن ۱۰۰٪ به SpO₂ ۹۹–۱۰۰٪ رساند؟',
    interpretationPromptEn:
      'In a 28-week preterm infant with RDS, why must pre-ductal SpO₂ be strictly maintained at 91–95% rather than targeting 99–100% with high FiO₂?',
    interpretationOptions: [
      {
        id: 'laplace_surfactant_collapse_and_rop_hyperoxia_vs_nec_hypoxia',
        isCorrect: true,
        labelFa:
          'کمبود سورفاکتانت کشش سطحی آلوئول را بالا برده و باعث آتلکتازی می‌شود (قانون لاپلاس)؛ اکسیژن بیش‌ازحد (SpO₂ > 95%) با تولید رادیکال آزاد باعث رتینوپاتی نوزادان (ROP) و دیسپلازی ریوی (BPD) می‌شود و SpO₂ < 90% مرگ‌ومیر و NEC را بالا می‌برد',
        labelEn:
          'Surfactant deficiency elevates alveolar surface tension causing collapse (Laplace law); hyperoxia (SpO₂ > 95%) triggers free-radical Retinopathy of Prematurity (ROP) and BPD, while SpO₂ < 90% increases mortality and NEC',
        rationaleFa:
          'دقیق است! کارآزمایی‌های SUPPORT و BOOST-II نشان دادند پنجره ۹۱–۹۵٪ بهترین تعادل میان بقا و پیشگیری از کوری ناشی از ROP در نوزادان نارس است.',
        rationaleEn:
          'Exact! The SUPPORT and BOOST-II trials proved that a 91–95% SpO₂ target minimizes both ROP blindness/BPD and hypoxia-associated mortality/NEC.',
      },
      {
        id: 'keep_spo2_100_to_accelerate_retinal_vascularization',
        isCorrect: false,
        labelFa:
          'رساندن SpO₂ به ۱۰۰٪ با FiO₂ صددرصد باعث بلوغ سریع‌تر عروق شبکیه و جلوگیری از ROP می‌شود',
        labelEn:
          'Targeting SpO₂ 100% on 100% FiO₂ accelerates normal retinal vascular maturation and prevents ROP',
        rationaleFa:
          'برعکس! هیپراکسی باعث توقف رشد عروق شبکیه (فاز ۱ ROP) و سپس نئوواسکولاریزاسیون غیرطبیعی و جداشدگی شبکیه (کوری) می‌شود.',
        rationaleEn:
          'The opposite is true—hyperoxia arrests retinal VEGF signaling (Phase 1 ROP), provoking pathologic neovascularization and retinal detachment.',
      },
      {
        id: 'hyperventilate_to_paco2_25_to_open_alveoli',
        isCorrect: false,
        labelFa:
          'هیپرونتیلاسیون تهاجمی برای رساندن PaCO₂ به زیر ۳۰ mmHg بهترین راه محافظت از مغز نوزاد نارس است',
        labelEn:
          'Aggressive hyperventilation to PaCO₂ < 30 mmHg best protects the preterm infant brain',
        rationaleFa:
          'هیپوکاربی (PaCO₂ < 35) باعث انقباض شدید عروق مغزی نوزاد نارس و لوکومالاسی پری‌ونتریکولار (PVL) و فلج مغزی می‌شود؛ در NICU هیپرکاپنی مجاز (۴۵–۵۵) هدف ایمن است.',
        rationaleEn:
          'Hypocarbia (PaCO₂ < 35 mmHg) induces cerebral vasoconstriction and periventricular leukomalacia (PVL); permissive hypercapnia (45–55 mmHg) is neuroprotective.',
      },
    ],
    strategyPromptFa:
      'کدام بسته درمانی خط اول در NICU برای باز نگه داشتن آلوئول‌های کلاپس‌شده و کاهش نیاز به تهویه مکانیکی تهاجمی استاندارد طلایی است؟',
    strategyPromptEn:
      'Select the gold-standard first-line NICU bundle to recruit collapsed alveoli while minimizing invasive ventilator-induced lung injury:',
    strategyOptions: [
      {
        id: 'early_nasal_cpap_lisa_surfactant_blended_o2',
        isCorrect: true,
        labelFa:
          'شروع فوری CPAP بینی (۵ تا ۷ cmH₂O) + تجویز سورفاکتانت داخل‌تراشه (روش LISA/INSURE) + مخلوط‌کن هوا/اکسیژن (Blender) با تیتر FiO₂ برای هدف SpO₂ 91–95% و PaCO₂ 45–55',
        labelEn:
          'Immediate nasal CPAP (5–7 cmH₂O) + minimally invasive surfactant (LISA/INSURE) + air-oxygen blender titrated to pre-ductal SpO₂ 91–95% and permissive PaCO₂ 45–55 mmHg',
        rationaleFa:
          'انتخاب طلایی! CPAP با حفظ FRC و سورفاکتانت با کاهش کشش سطحی، آلوئول‌ها را بدون آسیب باروترومای ونتیلاتور باز نگه می‌دارند.',
        rationaleEn:
          'Gold standard! Nasal CPAP preserves FRC while exogenous surfactant lowers surface tension, preventing barotrauma and BPD.',
      },
      {
        id: 'high_pressure_cpap_12_with_100_unblended_o2',
        isCorrect: false,
        labelFa:
          'تنظیم CPAP روی ۱۲ cmH₂O همراه با اکسیژن ۱۰۰٪ خالص بدون بلندر تا ۱۲ ساعت',
        labelEn:
          'Set nasal CPAP to 12 cmH₂O with unblended 100% oxygen for 12 hours',
        rationaleFa:
          'فشار CPAP بیش از ۸–۹ cmH₂O در نوزاد نارس باعث پنوموتوراکس فشاری و افت بازگشت وریدی می‌شود و FiO₂ 100% خطر ROP را به‌شدت افزایش می‌دهد.',
        rationaleEn:
          'CPAP > 8–9 cmH₂O risks tension pneumothorax and reduced venous return, while unblended 100% O₂ drives severe ROP.',
      },
      {
        id: 'iv_furosemide_and_room_air_only_without_cpap',
        isCorrect: false,
        labelFa:
          'تجویز فوروزماید وریدی و هوای اتاق (FiO₂ 21%) بدون CPAP یا سورفاکتانت',
        labelEn:
          'Give IV furosemide and room air (21% FiO₂) alone without CPAP or surfactant',
        rationaleFa:
          'مشکل اصلی در RDS کمبود سورفاکتانت و کلاپس آلوئولی است نه اضافه‌بار مایع؛ رها کردن نوزاد بدون CPAP باعث هیپوکسی شدید و ایست تنفسی می‌شود.',
        rationaleEn:
          'RDS is a surfactant-deficiency atelectasis disorder, not primary fluid overload—omitting CPAP leads to severe hypoxemia and apnea.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان فشار CPAP بینی/سورفاکتانت (بازکردن آلوئول و PaCO₂ 45–55 بدون پنوموتوراکس) و مخلوط‌کن FiO₂ (پنجره SpO₂ 91–95% بدون ROP)',
      modeLabelEn:
        'Dual Titration: Nasal CPAP Recruitment (PaCO₂ 45–55 Without Air Leak) & Blended FiO₂ (SpO₂ 91–95% ROP Guard)',
      primaryMetricLabelFa: 'SpO₂ پیش‌مجرایی ۱۲h',
      primaryMetricLabelEn: '12h Pre-Ductal SpO₂',
      primaryMetricShort: 'SpO₂',
      primaryMetricUnit: '%',
      primaryMetricDecimals: 0,
      primaryAxisMin: 75,
      primaryAxisMax: 100,
      primaryAxisMid: 88,
      baselinePrimaryMetric: 81,
      secondaryMetricLabelFa: 'فشار PaCO₂ نوزاد ۱۲h',
      secondaryMetricLabelEn: '12h Neonatal PaCO₂',
      secondaryMetricShort: 'PaCO₂',
      secondaryMetricUnit: 'mmHg',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 30,
      secondaryAxisMax: 80,
      secondaryAxisMid: 55,
      baselineSecondaryMetric: 64,
      clinicalIndexLabelFa: 'ایمنی آلوئول و شبکیه',
      clinicalIndexLabelEn: 'Alveolar & ROP Guard',
      primaryControl: {
        labelFa: 'فشار CPAP بینی (+ سورفاکتانت)',
        labelEn: 'Nasal CPAP Pressure (+ Surfactant)',
        unit: 'cmH₂O',
        min: 0,
        max: 12,
        step: 1,
        initial: 0,
        targetMin: 5,
        targetMax: 7,
        optimal: 6,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'درصد اکسیژن بلندر (FiO₂)',
        labelEn: 'Blended Oxygen (FiO₂)',
        unit: '%',
        min: 21,
        max: 100,
        step: 5,
        initial: 21,
        targetMin: 35,
        targetMax: 50,
        optimal: 40,
        decimals: 0,
      },
      targetPrimaryMin: 91,
      targetPrimaryMax: 95,
      targetSecondaryMin: 45,
      targetSecondaryMax: 55,
      targetGoalFa:
        'تثبیت SpO₂ پیش‌مجرایی در بازه باریک ۹۱–۹۵٪ (جلوگیری از هیپوکسی و ROP) همراه با PaCO₂ مجاز ۴۵–۵۵ mmHg (CPAP ۵–۷ cmH₂O و FiO₂ ۳۵–۵۰٪)',
      targetGoalEn:
        'Hold pre-ductal SpO₂ strictly inside 91–95% (preventing hypoxia & ROP) and permissive PaCO₂ at 45–55 mmHg via CPAP 5–7 cmH₂O and blended FiO₂ 35–50%',
      lowPrimaryNoteFa:
        'هیپوکسمی نوزادی فعال (SpO₂ < 91%)! خطر افزایش مقاومت عروق ریوی (PPHN)، NEC و آسیب مغزی بالاست؛ CPAP را به ۵–۷ cmH₂O و FiO₂ را به ۳۵–۵۰٪ برسانید.',
      lowPrimaryNoteEn:
        'Neonatal hypoxemia active (SpO₂ < 91%)! Risk of PPHN, NEC, and hypoxic brain injury—bring CPAP to 5–7 cmH₂O and blended FiO₂ to 35–50%.',
      targetNoteFa:
        'تراز طلایی NICU! آلوئول‌ها با CPAP و سورفاکتانت باز مانده‌اند، SpO₂ پیش‌مجرایی در پنجره ایمن ۹۱–۹۵٪ (بدون ROP) است و PaCO₂ در بازه محافظ مغز قرار دارد.',
      targetNoteEn:
        'Optimal NICU lung-protective balance! Alveoli are recruited without air leak, pre-ductal SpO₂ sits in 91–95% (ROP-safe), and PaCO₂ protects cerebral perfusion.',
      highPrimaryNoteFa:
        'هشدار هیپراکسی و رتینوپاتی نوزادان (SpO₂ > 95% — ROP)! رادیکال‌های آزاد به عروق شبکیه و ریه نارس آسیب می‌زنند؛ فوراً FiO₂ بلندر را کاهش دهید.',
      highPrimaryNoteEn:
        'Hyperoxia & ROP hazard (SpO₂ > 95%)! Excess oxygen radicals injure preterm retinal vessels and lungs—immediately wean blended FiO₂.',
      lowSecondaryNoteFa:
        'هشدار هیپوکاربی مغزی (PaCO₂ < 45)! دفع بیش‌ازحد CO₂ عروق مغزی نوزاد نارس را منقبض و خطر PVL ایجاد می‌کند.',
      lowSecondaryNoteEn:
        'Cerebral hypocarbia warning (PaCO₂ < 45 mmHg)! Excessive CO₂ washout vasoconstricts preterm cerebral arteries and risks PVL.',
      highSecondaryNoteFa:
        'هایپرکاپنی و اسیدوز تنفسی (PaCO₂ > 55)! یا CPAP برای باز کردن آلوئول ناکافی است (< 5) یا فشار بیش‌ازحد (> 8) باعث اتساع فضای مرده و پنوموتوراکس شده است.',
      highSecondaryNoteEn:
        'Hypercapnia / respiratory acidosis (PaCO₂ > 55 mmHg)! Either CPAP is too low (< 5) to recruit alveoli or overdistension (> 8) is raising dead space/air-leak risk.',
      extraHazardNoteFa:
        'قید ایمنی NICU فعال شد! فشار CPAP بالای ۸ cmH₂O خطر پنوموتوراکس فشاری و FiO₂ بالای ۵۵٪ خطر مسمومیت اکسیژن/ROP دارد.',
      extraHazardNoteEn:
        'NICU safety guardrail triggered! CPAP > 8 cmH₂O risks tension pneumothorax and FiO₂ > 55% elevates ROP oxygen toxicity.',
    },
    reassessmentPromptFa:
      'سه ساعت بعد نوزاد ناگهان دچار افت شدید SpO₂ به ۶۸٪، برادی‌کاردی، جابجایی صداهای قلبی به چپ و ترانس‌ایلومیناسیون بسیار روشن در نیم‌قفسه سینه راست می‌شود. اقدام فوری نجات‌بخش کدام است؟',
    reassessmentPromptEn:
      'Three hours later, the infant acutely desaturates to SpO₂ 68% with bradycardia, shifted heart sounds, and bright right hemithorax transillumination. What is the immediate life-saving intervention?',
    reassessmentOptions: [
      {
        id: 'immediate_needle_thoracentesis_for_tension_pneumothorax',
        isCorrect: true,
        labelFa:
          'دکمپرسیون فوری سوزنی قفسه سینه راست (توراسنتز سوزنی در فضای بین‌دنده‌ای ۲ خط میدکلاویکولار یا فضای ۴ زیربغلی قدامی) برای پنوموتوراکس فشاری و سپس چست‌تیوب نوزادی',
        labelEn:
          'Immediate needle thoracentesis of the right chest (2nd ICS midclavicular or 4th ICS anterior axillary line) for tension pneumothorax followed by neonatal chest tube',
        rationaleFa:
          'دقیق است! ترانس‌ایلومیناسیون مثبت همراه با کلاپس حاد در نوزاد تحت CPAP تشخیص بالینی پنوموتوراکس فشاری است که نیازمند تخلیه فوری سوزنی بدون معطلی برای رادیوگرافی است.',
        rationaleEn:
          'Exact! Bright transillumination with abrupt cardiorespiratory collapse on CPAP is tension pneumothorax—decompress immediately by needle without delaying for X-ray.',
      },
      {
        id: 'escalate_cpap_to_12_and_wait_for_xray',
        isCorrect: false,
        labelFa:
          'افزایش فشار CPAP به ۱۲ cmH₂O و انتظار ۲۰ دقیقه‌ای برای تأیید عکس قفسه سینه',
        labelEn:
          'Escalate CPAP to 12 cmH₂O and wait 20 minutes for a confirmatory chest radiograph',
        rationaleFa:
          'افزایش فشار مثبت در پنوموتوراکس فشاری هوای بیشتری وارد فضای جنب کرده و باعث کلاپس کامل بازگشت وریدی و ایست قلبی فوری می‌شود!',
        rationaleEn:
          'Higher positive pressure pumps more air into the pleural space, accelerating obstructive cardiac arrest!',
      },
      {
        id: 'give_iv_indomethacin_for_presumed_pda',
        isCorrect: false,
        labelFa:
          'تجویز ایندومتاسین وریدی با فرض باز بودن مجرای شریانی (PDA)',
        labelEn:
          'Administer IV indomethacin assuming a patent ductus arteriosus',
        rationaleFa:
          'ایندومتاسین کمکی به پنوموتوراکس فشاری نمی‌کند و تأخیر در تخلیه هوای جنب کشنده است.',
        rationaleEn:
          'Indomethacin does not treat tension pneumothorax; delaying pleural decompression is fatal.',
      },
    ],
    pearlFa:
      'قانون طلایی NICU در RDS نوزاد نارس: CPAP ۵–۷ + سورفاکتانت (LISA/INSURE)، حفظ دقیق SpO₂ پیش‌مجرایی در ۹۱–۹۵٪ (نه ۹۹٪ به دلیل ROP)، PaCO₂ مجاز ۴۵–۵۵ (پرهیز از PVL) و تخلیه فوری سوزنی در ترانس‌ایلومیناسیون مثبت پنوموتوراکس.',
    pearlEn:
      'NICU RDS golden rule: CPAP 5–7 cmH₂O + LISA/INSURE surfactant, keep pre-ductal SpO₂ strictly 91–95% (avoiding ROP), allow PaCO₂ 45–55 mmHg (preventing PVL), and immediately needle-decompress positive transillumination pneumothorax.',
  },

  severe_croup_stridor: {
    id: 'severe_croup_stridor',
    code: 'PED-02',
    index: 1,
    category: 'neonatal_respiratory',
    primarySystem: 'respiratory',
    targetAnatomyId: 'trachea',
    targetScale: 'macro',
    titleFa:
      'کروپ شدید ویروسی، استریدور در استراحت و مهار ریباند اپی‌نفرین (Patency 38% · HR 164)',
    titleEn:
      'Severe Viral Croup, Rest Stridor & Epinephrine Rebound Guard (Patency 38%, HR 164)',
    subtitleFa:
      'اپی‌نفرین نبولایز سریع + دگزامتازون ۰٫۶ mg/kg برای جلوگیری از انسداد مجدد ساب‌گلوتیک',
    subtitleEn:
      'Rapid Nebulized Epinephrine + Dexamethasone 0.6 mg/kg Bridge to Prevent Subglottic Rebound',
    patientProfileFa:
      'کودک ۲۰ ماهه · وزن ۱۲ kg · سرفه پارس‌مانند · استریدور واضح در استراحت · نمره وستلی ۹ · HR 164 · SpO₂ 91%',
    patientProfileEn:
      '20-month Toddler · 12 kg · Barking Cough · Loud Stridor at Rest · Westley 9 · HR 164 · SpO₂ 91%',
    clinicalSummaryFa:
      'کودک ۲۰ ماهه با تب خفیف، سرفه پارس‌مانند (شبیه فک دریایی)، استریدور دمی بلند در حالت استراحت، کشیدگی شدید بالای جناغ و بی‌قراری به اورژانس کودکان آورده شده است. مجرای ساب‌گلوتیک کودک تنها ۳۸٪ باز است (نمره وستلی ۹ از ۱۷) و نبض به ۱۶۴ ضربه در دقیقه رسیده است.',
    clinicalSummaryEn:
      'A 20-month-old toddler presents to pediatric emergency with low-grade fever, seal-like barking cough, loud inspiratory stridor at rest, suprasternal retractions, and agitation. Subglottic airway patency is narrowed to 38% (Westley Croup Score 9/17) with tachycardia at 164 bpm.',
    telemetryValues: [
      {
        id: 'patency',
        labelFa: 'باز بودن مجرای ساب‌گلوتیک',
        labelEn: 'Subglottic Patency',
        value: '38',
        unit: '%',
        reference: '78–95',
        status: 'critical',
      },
      {
        id: 'hr',
        labelFa: 'ضربان قلب کودک (HR)',
        labelEn: 'Pediatric Heart Rate',
        value: '164',
        unit: 'bpm',
        reference: '108–138',
        status: 'critical',
      },
      {
        id: 'westley',
        labelFa: 'نمره شدت کروپ (Westley)',
        labelEn: 'Westley Croup Score',
        value: '9',
        unit: '/17',
        reference: '≤ 2',
        status: 'critical',
      },
      {
        id: 'spo2',
        labelFa: 'اشباع اکسیژن (SpO₂)',
        labelEn: 'Oxygen Saturation',
        value: '91',
        unit: '%',
        reference: '≥ 95',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا در کودک ۲۰ ماهه تنها «۱ میلی‌متر» تورم حلقوی در ناحیه ساب‌گلوتیک (غضروف کریکوئید) موجب انسداد بحرانی راه هوایی و استریدور شدید در استراحت می‌شود؟',
    interpretationPromptEn:
      'Why does just 1 mm of circumferential subglottic edema at the cricoid ring trigger severe airway obstruction and rest stridor in a 20-month-old toddler?',
    interpretationOptions: [
      {
        id: 'poiseuille_fourth_power_cricoid_narrowing',
        isCorrect: true,
        labelFa:
          'بر اساس قانون پوازی (مقاومت متناسب با عکس توان چهارم شعاع: R ∝ 1/r⁴)، چون حلقه غضروفی کریکوئید باریک‌ترین و غیرقابل‌اتساع‌ترین بخش راه هوایی کودک است (~۴–۵ mm)، ۱ میلی‌متر ادم شعاع را نزدیک به نصف و مقاومت جریان هوا را تا ۱۶ برابر افزایش می‌دهد',
        labelEn:
          'By Poiseuille law (resistance R ∝ 1/r⁴), the rigid cricoid ring is the narrowest pediatric airway segment (~4–5 mm); 1 mm of edema halves the radius and increases airflow resistance up to 16-fold',
        rationaleFa:
          'دقیق است! همچنین گریه و بی‌قراری کودک جریان هوا را متلاطم (Turbulent) کرده و مقاومت را باز هم چند برابر می‌کند؛ بنابراین آرام نگه داشتن کودک در آغوش والدین بخشی از درمان حیاتی است.',
        rationaleEn:
          'Exact! Agitation and crying convert laminar flow to turbulent flow, compounding resistance—keeping the toddler calm in the parent’s arms is mandatory.',
      },
      {
        id: 'croup_is_lower_alveolar_bronchospasm_like_asthma',
        isCorrect: false,
        labelFa:
          'کروپ صرفاً انقباض عضلات صاف برونشیول‌های انتهایی است و سالبوتامول خط اول درمان آن است',
        labelEn:
          'Croup is purely distal bronchiolar smooth-muscle spasm, making albuterol first-line therapy',
        rationaleFa:
          'انسداد کروپ در راه هوایی فوقانی (حنجره و ساب‌گلوتیک) است نه برونشیول‌ها؛ سالبوتامول بی‌اثر است و بی‌قراری ناشی از آن استریدور را بدتر می‌کند.',
        rationaleEn:
          'Croup obstructs the upper subglottic trachea—not distal bronchioles—so albuterol is ineffective and may worsen tachycardia/agitation.',
      },
      {
        id: 'immediate_tongue_depressor_exam_to_rule_out_tonsillitis',
        isCorrect: false,
        labelFa:
          'معاینه تهاجمی حلق با آبسلانگ و گرفتن سواب فوری حلق پیش از هر دارویی ضروری است',
        labelEn:
          'Forceful throat examination with a tongue depressor and throat swab must precede any medication',
        rationaleFa:
          'تحریک حلق و گریه شدید کودک در انسداد فوقانی (کروپ شدید یا اپی‌گلوتیت) می‌تواند باعث اسپاسم حنجره و انسداد کامل کشنده راه هوایی شود!',
        rationaleEn:
          'Forcing a throat exam provokes crying and laryngospasm, risking complete acute airway obstruction!',
      },
    ],
    strategyPromptFa:
      'کدام ترکیب دارویی و حمایتی استاندارد طلایی برای باز کردن سریع مجرای ساب‌گلوتیک و جلوگیری از بازگشت استریدور پس از ۲ ساعت است؟',
    strategyPromptEn:
      'Select the gold-standard pediatric bundle to rapidly shrink subglottic edema and prevent rebound obstruction after 2 hours:',
    strategyOptions: [
      {
        id: 'calm_child_nebulized_epinephrine_plus_dexamethasone_06',
        isCorrect: true,
        labelFa:
          'حفظ آرامش کودک در آغوش والدین + اپی‌نفرین نبولایز (انقباض عروقی α₁ سریع ظرف ۱۰ دقیقه) + دگزامتازون تک‌دوز ۰٫۶ mg/kg (اثر ضدالتهابی ماندگار طی ۲–۶ ساعت برای مهار ریباند) + اکسیژن مرطوب',
        labelEn:
          'Keep child calm with parent + Nebulized Epinephrine (rapid α₁ mucosal vasoconstriction within 10 min) + single-dose Dexamethasone 0.6 mg/kg (sustained anti-inflammatory bridge preventing rebound) + humidified O₂',
        rationaleFa:
          'انتخاب طلایی! اپی‌نفرین نبولایز فوراً تورم ساب‌گلوتیک را می‌خواباند اما اثرش ۲ ساعته است؛ دگزامتازون ۰٫۶ mg/kg پل ضدالتهابی ماندگار می‌سازد تا استریدور برنگردد.',
        rationaleEn:
          'Gold standard! Nebulized epinephrine buys immediate airway opening (~2h duration) while dexamethasone 0.6 mg/kg bridges sustained mucosal resolution.',
      },
      {
        id: 'nebulized_epinephrine_alone_without_steroids',
        isCorrect: false,
        labelFa:
          'تجویز اپی‌نفرین نبولایز به تنهایی بدون کورتیکواستروئید و ترخیص فوری پس از ۱۵ دقیقه',
        labelEn:
          'Give nebulized epinephrine alone without steroids and discharge immediately after 15 minutes',
        rationaleFa:
          'با پایان اثر ۲ ساعته اپی‌نفرین بدون دگزامتازون، ادم ساب‌گلوتیک به‌شدت برمی‌گردد (Rebound Stridor) و کودک ممکن است در خانه دچار خفگی شود!',
        rationaleEn:
          'Without dexamethasone, subglottic edema violently rebounds as epinephrine wears off at 2 hours!',
      },
      {
        id: 'iv_ceftriaxone_and_sedative_midazolam_bolus',
        isCorrect: false,
        labelFa:
          'تزریق وریدی سفتریاکسون و بولوس میدازولام برای آرام کردن کودک',
        labelEn:
          'Administer IV ceftriaxone and an IV midazolam bolus to sedate the toddler',
        rationaleFa:
          'کروپ یک عفونت ویروسی (پاراآنفولانزا) است و آرام‌بخش‌هایی مانند میدازولام با تضعیف درایو تنفسی در راه هوایی تنگ باعث ایست تنفسی ناگهانی می‌شوند!',
        rationaleEn:
          'Croup is viral (parainfluenza), and sedatives like midazolam depress respiratory drive across a critical stenosis, precipitating respiratory arrest!',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان اپی‌نفرین نبولایز (بازکردن ساب‌گلوتیک ۷۸–۹۵٪ بدون تاکی‌کاردی سمی) و دگزامتازون ۰٫۴۵–۰٫۷۵ mg/kg (جلوگیری از ریباند ۲ ساعته)',
      modeLabelEn:
        'Dual Titration: Nebulized Epinephrine Drive (78–95% Patency Without β₁ Tachycardia) & Dexamethasone 0.45–0.75 mg/kg (Rebound Guard)',
      primaryMetricLabelFa: 'باز بودن مجرای هوا ۱۲h',
      primaryMetricLabelEn: '12h Subglottic Patency',
      primaryMetricShort: 'Airway',
      primaryMetricUnit: '%',
      primaryMetricDecimals: 0,
      primaryAxisMin: 25,
      primaryAxisMax: 100,
      primaryAxisMid: 62,
      baselinePrimaryMetric: 38,
      secondaryMetricLabelFa: 'ضربان قلب کودک ۱۲h',
      secondaryMetricLabelEn: '12h Pediatric HR',
      secondaryMetricShort: 'HR',
      secondaryMetricUnit: 'bpm',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 90,
      secondaryAxisMax: 210,
      secondaryAxisMid: 150,
      baselineSecondaryMetric: 164,
      clinicalIndexLabelFa: 'وضعیت ساب‌گلوتیک',
      clinicalIndexLabelEn: 'Subglottic Guard',
      primaryControl: {
        labelFa: 'شدت درمان اپی‌نفرین نبولایز (α₁)',
        labelEn: 'Nebulized Epinephrine Drive (α₁)',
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
        labelFa: 'دوز دگزامتازون سیستمیک (PO/IM/IV)',
        labelEn: 'Systemic Dexamethasone Dose',
        unit: 'mg/kg',
        min: 0,
        max: 1.2,
        step: 0.15,
        initial: 0,
        targetMin: 0.45,
        targetMax: 0.75,
        optimal: 0.6,
        decimals: 2,
      },
      targetPrimaryMin: 78,
      targetPrimaryMax: 95,
      targetSecondaryMin: 108,
      targetSecondaryMax: 138,
      targetGoalFa:
        'بازگرداندن باز بودن مجرای ساب‌گلوتیک به ۷۸–۹۵٪ و آرام کردن ضربان قلب کودک در ۱۰۸–۱۳۸ bpm با اپی‌نفرین نبولایز (۶۰–۸۰٪) و دگزامتازون ۰٫۴۵–۰٫۷۵ mg/kg',
      targetGoalEn:
        'Restore subglottic patency to 78–95% and normalize toddler HR to 108–138 bpm using nebulized epinephrine (60–80%) bridged by dexamethasone 0.45–0.75 mg/kg',
      lowPrimaryNoteFa:
        'انسداد ساب‌گلوتیک یا ریباند استریدور فعال است (Patency < 78%)! بدون هم‌زمانی اپی‌نفرین نبولایز (۶۰–۸۰٪) و دگزامتازون (≥ 0.45 mg/kg) مجرای هوا دوباره بسته می‌شود.',
      lowPrimaryNoteEn:
        'Subglottic obstruction or rebound stridor active (Patency < 78%)! Both nebulized epinephrine (60–80%) and dexamethasone (≥ 0.45 mg/kg) are required to hold the airway open.',
      targetNoteFa:
        'راه هوایی فوقانی کودک ایمن شد! استریدور در استراحت برطرف شده، پل دگزامتازون مانع ریباند ۲ ساعته شده و ضربان قلب در محدوده آرام کودک قرار دارد.',
      targetNoteEn:
        'Pediatric upper airway stabilized! Rest stridor has resolved, dexamethasone bridges against 2-hour rebound, and toddler heart rate is calmly normalized.',
      highPrimaryNoteFa:
        'تحریک بیش‌ازحد دارویی! دوز اپی‌نفرین را بیش از ۸۰٪ نبرید تا تاکی‌کاردی β₁ ایجاد نشود.',
      highPrimaryNoteEn:
        'Excess adrenergic stimulation! Avoid pushing nebulized epinephrine above 80% to prevent β₁ tachycardia.',
      lowSecondaryNoteFa:
        'هشدار خستگی تنفسی و برادی‌کاردی (HR < 108)! در کودک دچار استریدور، افت ضربان قلب زنگ خطر ایست تنفسی قریب‌الوقوع است.',
      lowSecondaryNoteEn:
        'Respiratory fatigue / pre-arrest bradycardia warning (HR < 108 bpm) in a toddler with airway distress!',
      highSecondaryNoteFa:
        'تاکی‌کاردی شدید کودک (HR > 138)! یا به دلیل هیپوکسی/ریباند ناشی از نبود دگزامتازون است، یا به دلیل سمیت β₁ اپی‌نفرین بالای ۸۰٪.',
      highSecondaryNoteEn:
        'Marked pediatric tachycardia (HR > 138 bpm)! Driven either by rebound hypoxia (missing dexamethasone) or β₁ epinephrine excess (> 80%).',
      extraHazardNoteFa:
        'قید ایمنی کروپ! اپی‌نفرین را در ۶۰–۸۰٪ و دگزامتازون را در ۰٫۴۵–۰٫۷۵ mg/kg تنظیم کنید تا هم ریباند ساب‌گلوتیک و هم تاکی‌کاردی سمی مهار شود.',
      extraHazardNoteEn:
        'Croup safety guardrail! Keep epinephrine at 60–80% and dexamethasone at 0.45–0.75 mg/kg to prevent both rebound stridor and adrenergic toxicity.',
    },
    reassessmentPromptFa:
      '۴۵ دقیقه پس از اپی‌نفرین نبولایز و دگزامتازون ۰٫۶ mg/kg، استریدور در استراحت کودک کاملاً برطرف شده و والدین اصرار دارند همین الان به خانه برگردند. قانون الزامی ترخیص در اورژانس کودکان چیست؟',
    reassessmentPromptEn:
      '45 minutes after nebulized epinephrine and dexamethasone 0.6 mg/kg, rest stridor has completely resolved and parents ask to leave immediately. What is the mandatory pediatric ED disposition rule?',
    reassessmentOptions: [
      {
        id: 'observe_2_to_4_hours_post_epinephrine_for_rebound',
        isCorrect: true,
        labelFa:
          'تحت نظر نگه داشتن کودک در اورژانس به مدت حداقل ۲ تا ۴ ساعت پس از آخرین دوز اپی‌نفرین نبولایز تا اطمینان از عدم بازگشت (Rebound) استریدور در استراحت پیش از ترخیص ایمن',
        labelEn:
          'Observe the child in the ED for at least 2–4 hours after the last nebulized epinephrine dose to verify absence of rebound stridor at rest before safe discharge',
        rationaleFa:
          'دقیق است! اثر موضعی اپی‌نفرین طی ۲ ساعت تمام می‌شود و پیش از شروع کامل اثر دگزامتازون ممکن است استریدور برگردد؛ پایش ۲ تا ۴ ساعته قانون استاندارد اورژانس اطفال است.',
        rationaleEn:
          'Exact! Epinephrine wears off within ~2 hours—mandatory 2–4 hour observation ensures dexamethasone has taken hold with zero rebound stridor.',
      },
      {
        id: 'discharge_immediately_with_home_epinephrine_nebulizer',
        isCorrect: false,
        labelFa:
          'ترخیص فوری کودک پس از ۴۵ دقیقه بدون نیاز به پایش بیشتر چون صداهای تنفسی فعلاً صاف است',
        labelEn:
          'Discharge immediately at 45 minutes since breath sounds are currently clear',
        rationaleFa:
          'ترخیص زیر ۲ ساعت پس از اپی‌نفرین نبولایز خطرناک است؛ بسیاری از موارد ریباند شدید در ساعت دوم رخ می‌دهند.',
        rationaleEn:
          'Discharging < 2 hours post-epinephrine is unsafe—rebound subglottic obstruction peaks around hour 2.',
      },
      {
        id: 'intubate_electively_for_24_hours_despite_resolution',
        isCorrect: false,
        labelFa:
          'لوله‌گذاری تراشه (انتوباسیون) انتخابی به مدت ۲۴ ساعت با وجود برطرف شدن کامل استریدور',
        labelEn:
          'Perform elective endotracheal intubation for 24 hours despite complete symptom resolution',
        rationaleFa:
          'انتوباسیون در کروپ تنها برای نارسایی تنفسی مقاوم است؛ انتوباسیون غیرضروری خود باعث آسیب و تنگی ساب‌گلوتیک می‌شود.',
        rationaleEn:
          'Intubation is reserved for refractory respiratory failure—unnecessary intubation worsens subglottic trauma.',
      },
    ],
    pearlFa:
      'قانون طلایی کروپ شدید: آرامش کودک در آغوش والدین (ممنوعیت معاینه تهاجمی حلق) + اپی‌نفرین نبولایز + دگزامتازون ۰٫۶ mg/kg + پایش الزامی ۲ تا ۴ ساعته پس از اپی‌نفرین برای رد ریباند.',
    pearlEn:
      'Severe croup golden rule: keep toddler calm (no throat-swab agitation) + nebulized epinephrine + dexamethasone 0.6 mg/kg + mandatory 2–4h post-epinephrine observation for rebound.',
  },

  pediatric_dka_cerebral_edema: {
    id: 'pediatric_dka_cerebral_edema',
    code: 'PED-03',
    index: 2,
    category: 'pediatric_neuro_metabolic',
    primarySystem: 'nervous',
    targetAnatomyId: 'brain',
    targetScale: 'macro',
    titleFa:
      'کتواسیدوز دیابتی کودکان (DKA) و مهار ادم مغزی اسموتیک (pH 7.06 · Glu 540)',
    titleEn:
      'Pediatric DKA & Cerebral Edema Osmolarity Guard (Venous pH 7.06, Glu 540)',
    subtitleFa:
      'انسولین پیوسته ۰٫۰۵–۰٫۱۰ U/kg/h بدون بولوس + مایع‌درمانی تدریجی ایزوتونیک (افت قند ۵۰–۸۵ mg/dL/h)',
    subtitleEn:
      'Continuous 0.05–0.10 U/kg/h Insulin (Zero Bolus) + Gentle Isotonic Fluids (50–85 mg/dL/h Drop)',
    patientProfileFa:
      'کودک ۸ ساله · وزن ۲۵ kg · دیابت تیپ ۱ جدید · تنفس کوسمول · GCS 13 · pH 7.06 · قند 540 · بتاهیدروکسی ۶٫۸',
    patientProfileEn:
      '8-year-old · 25 kg · New-Onset T1DM · Kussmaul Breathing · GCS 13 · pH 7.06 · Glucose 540',
    clinicalSummaryFa:
      'کودک ۸ ساله با وزن ۲۵ کیلوگرم با سابقه ۵ روزه پرادراری، پرنوشی، استفراغ و تنفس عمیق کوسمول در PICU بستری شده است. قند خون ۵۴۰ mg/dL، pH وریدی ۷٫۰۶، بتاهیدروکسی‌بوتیرات ۶٫۸ mmol/L، سدیم تصحیح‌شده ۱۳۹ mEq/L و GCS برابر ۱۳ است. بولوس اولیه ۱۰ mL/kg نرمال سالین طی ۱ ساعت اول تازه تکمیل شده است.',
    clinicalSummaryEn:
      'An 8-year-old (25 kg) with new-onset T1DM is admitted to PICU with Kussmaul respirations, vomiting, and GCS 13. Glucose is 540 mg/dL, venous pH 7.06, β-hydroxybutyrate 6.8 mmol/L, and corrected Na⁺ 139 mEq/L. An initial 10 mL/kg isotonic bolus over hour 1 has just completed.',
    telemetryValues: [
      {
        id: 'ph',
        labelFa: 'pH خون وریدی',
        labelEn: 'Venous pH',
        value: '7.06',
        unit: 'pH',
        reference: '7.26–7.38',
        status: 'critical',
      },
      {
        id: 'glu',
        labelFa: 'قند خون اولیه (Glu)',
        labelEn: 'Baseline Glucose',
        value: '540',
        unit: 'mg/dL',
        reference: 'Drop 50–85/h',
        status: 'critical',
      },
      {
        id: 'bhb',
        labelFa: 'بتاهیدروکسی‌بوتیرات',
        labelEn: 'β-Hydroxybutyrate',
        value: '6.8',
        unit: 'mmol/L',
        reference: '< 0.6',
        status: 'critical',
      },
      {
        id: 'na',
        labelFa: 'سدیم تصحیح‌شده (Na⁺)',
        labelEn: 'Corrected Sodium',
        value: '139',
        unit: 'mEq/L',
        reference: '135–145',
        status: 'normal',
      },
    ],
    interpretationPromptFa:
      'در DKA کودکان (برخلاف برخی پروتکل‌های قدیمی بزرگسالان)، چرا «بولوس وریدی انسولین» و «افت سریع قند بیش از ۱۰۰ mg/dL/h» مطلقاً خطرناک است؟',
    interpretationPromptEn:
      'In pediatric DKA, why is an IV insulin bolus strictly contraindicated and why must serum glucose drop smoothly (< 100 mg/dL/h) without abrupt osmolar shifts?',
    interpretationOptions: [
      {
        id: 'rapid_osmolar_drop_precipitates_fatal_cerebral_edema',
        isCorrect: true,
        labelFa:
          'مغز کودک دارای اسمول‌های درون‌سلولی حفاظتی است؛ بولوس انسولین، مایع‌درمانی تهاجمی یا بی‌کربنات باعث افت برق‌آسای اسمولالیته سرم و ورود سریع آب به نورون‌ها شده و «ادم مغزی کشنده DKA» (مرگ‌ومیر ۲۵٪) ایجاد می‌کند',
        labelEn:
          'The pediatric brain accumulates idiogenic osmoles during DKA; IV insulin boluses, rapid fluid flooding, or bicarbonate plunge serum osmolality too fast, driving free water into neurons and causing fatal DKA cerebral edema (~25% mortality)',
        rationaleFa:
          'دقیق است! ادم مغزی عامل اصلی مرگ‌ومیر در DKA کودکان است (۰٫۵ تا ۱٪ موارد). کلید پیشگیری: بدون بولوس انسولین، شروع انسولین پس از ساعت اول مایع‌درمانی، و اصلاح تدریجی طی ۴۸ ساعت.',
        rationaleEn:
          'Exact! Cerebral edema is the #1 killer in pediatric DKA—prevented by zero insulin bolus, starting infusion after initial 1h fluid expansion, and slow 48-hour osmolar correction.',
      },
      {
        id: 'children_are_resistant_to_insulin_bolus_need_bicarbonate',
        isCorrect: false,
        labelFa:
          'کودکان به انسولین مقاوم‌اند و باید با بولوس بی‌کربنات سدیم pH را ظرف ۳۰ دقیقه به ۷٫۴۰ رساند',
        labelEn:
          'Children are insulin-resistant and require IV sodium bicarbonate boluses to raise pH to 7.40 within 30 minutes',
        rationaleFa:
          'بی‌کربنات وریدی در DKA کودکان با ایجاد اسیدوز پارادوکسال مایع مغزی-نخاعی (CSF) یکی از قوی‌ترین عوامل خطر مستقل ادم مغزی و مرگ است!',
        rationaleEn:
          'IV bicarbonate causes paradoxical CNS acidosis and is a major independent risk factor for fatal pediatric DKA cerebral edema!',
      },
      {
        id: 'stop_insulin_once_glucose_reaches_250',
        isCorrect: false,
        labelFa:
          'به محض رسیدن قند به ۲۵۰ mg/dL باید انفوزیون انسولین را فوراً قطع کرد حتی اگر آنیون‌گپ هنوز باز باشد',
        labelEn:
          'Immediately stop insulin infusion once glucose reaches 250 mg/dL even while the anion gap remains wide',
        rationaleFa:
          'برای بستن آنیون‌گپ و پاک‌سازی کتون‌ها انسولین باید ادامه یابد؛ در قند ۲۵۰–۳۰۰ mg/dL باید دکستروز (سیستم Two-Bag) اضافه شود نه اینکه انسولین قطع گردد!',
        rationaleEn:
          'Insulin is needed to clear ketones and close the anion gap—add dextrose (Two-Bag system) around 250–300 mg/dL rather than stopping insulin!',
      },
    ],
    strategyPromptFa:
      'کدام پروتکل PICU برای پاک‌سازی ایمن کتواسیدوز بدون تحریک ادم مغزی استاندارد طلایی (ISPAD / PECARN) است؟',
    strategyPromptEn:
      'Select the gold-standard ISPAD/PECARN PICU protocol to clear ketoacidosis without provoking cerebral edema:',
    strategyOptions: [
      {
        id: 'continuous_insulin_005_010_no_bolus_gentle_isotonic_two_bag',
        isCorrect: true,
        labelFa:
          'انفوزیون پیوسته انسولین رگولار ۰٫۰۵ تا ۰٫۱۰ U/kg/h (بدون بولوس) + جایگزینی تدریجی مایع ایزوتونیک طی ۴۸ ساعت (۴–۶ mL/kg/h با پتاسیم پس از ادرار) + افزودن دکستروز با سیستم Two-Bag در قند ۲۵۰–۳۰۰ + چک عصبی ساعتی',
        labelEn:
          'Continuous regular insulin 0.05–0.10 U/kg/h (NO bolus) + slow 48-hour isotonic fluid replacement (4–6 mL/kg/h with K⁺ once voiding) + Two-Bag dextrose at glucose 250–300 + hourly neuro checks',
        rationaleFa:
          'انتخاب طلایی! پروتکل ISPAD و سیستم Two-Bag سرعت افت قند را در بازه ایمن ۵۰–۸۵ mg/dL/h نگه داشته و کتواسیدوز را بدون تکان اسموتیک مغز درمان می‌کند.',
        rationaleEn:
          'Gold standard! Continuous low-dose insulin + slow 48h isotonic hydration + Two-Bag dextrose keep glucose decline inside 50–85 mg/dL/h while safely closing the anion gap.',
      },
      {
        id: 'insulin_bolus_02_plus_half_normal_saline_12_ml_kg_h',
        isCorrect: false,
        labelFa:
          'بولوس وریدی ۰٫۲ U/kg انسولین + انفوزیون ۱۲ mL/kg/h نیم‌نرمال سالین هیپوتونیک',
        labelEn:
          'IV insulin bolus 0.2 U/kg + rapid 12 mL/kg/h hypotonic 0.45% saline',
        rationaleFa:
          'این ترکیب قند و سدیم را به‌طور فاجعه‌باری پایین آورده و ظرف چند ساعت فتق ساقه مغز ناشی از ادم مغزی ایجاد می‌کند!',
        rationaleEn:
          'This combination crashes plasma osmolality and precipitates brainstem herniation from acute cerebral edema!',
      },
      {
        id: 'oral_rehydration_and_subcutaneous_basal_insulin_only',
        isCorrect: false,
        labelFa:
          'مایع‌درمانی خوراکی و تزریق زیرجلدی انسولین طولانی‌اثر در pH ۷٫۰۶ و GCS ۱۳',
        labelEn:
          'Oral rehydration and subcutaneous basal insulin alone for pH 7.06 and GCS 13',
        rationaleFa:
          'در DKA شدید با pH < 7.1 و کاهش سطح هوشیاری (GCS 13)، جذب زیرجلدی نامطمئن است و مایع خوراکی خطر آسپیراسیون دارد.',
        rationaleEn:
          'Severe DKA (pH < 7.1, GCS 13) requires monitored IV insulin and IV fluids; oral fluids risk aspiration.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان انفوزیون پیوسته انسولین بدون بولوس (اصلاح pH 7.26–7.38) و مایع‌درمانی ایزوتونیک ۴۸ ساعته (نرخ افت قند ایمن ۵۰–۸۵ mg/dL/h)',
      modeLabelEn:
        'Dual Titration: Continuous IV Insulin (pH 7.26–7.38) & Slow Isotonic Fluids (Safe 50–85 mg/dL/h Glucose Drop)',
      primaryMetricLabelFa: 'pH وریدی ۱۲h کودک',
      primaryMetricLabelEn: '12h Pediatric Venous pH',
      primaryMetricShort: 'pH',
      primaryMetricUnit: 'pH',
      primaryMetricDecimals: 2,
      primaryAxisMin: 6.95,
      primaryAxisMax: 7.5,
      primaryAxisMid: 7.22,
      baselinePrimaryMetric: 7.06,
      secondaryMetricLabelFa: 'سرعت افت قند خون',
      secondaryMetricLabelEn: 'Hourly Glucose Drop',
      secondaryMetricShort: 'ΔGlu',
      secondaryMetricUnit: 'mg/dL/h',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 0,
      secondaryAxisMax: 160,
      secondaryAxisMid: 80,
      baselineSecondaryMetric: 0,
      clinicalIndexLabelFa: 'ایمنی اسموتیک مغز',
      clinicalIndexLabelEn: 'Brain Osmolar Guard',
      primaryControl: {
        labelFa: 'انفوزیون پیوسته انسولین (بدون بولوس)',
        labelEn: 'Continuous IV Insulin (No Bolus)',
        unit: 'U/kg/h',
        min: 0,
        max: 0.2,
        step: 0.01,
        initial: 0,
        targetMin: 0.05,
        targetMax: 0.1,
        optimal: 0.08,
        decimals: 2,
      },
      secondaryControl: {
        labelFa: 'مایع‌درمانی ایزوتونیک ۴۸ ساعته',
        labelEn: '48h Isotonic Rehydration Rate',
        unit: 'mL/kg/h',
        min: 0,
        max: 12,
        step: 1,
        initial: 0,
        targetMin: 4,
        targetMax: 6,
        optimal: 5,
        decimals: 0,
      },
      targetPrimaryMin: 7.26,
      targetPrimaryMax: 7.38,
      targetSecondaryMin: 50,
      targetSecondaryMax: 85,
      targetGoalFa:
        'اصلاح ایمن pH وریدی به ۷٫۲۶–۷٫۳۸ همراه با کنترل سرعت افت قند در بازه ۵۰–۸۵ mg/dL/h (انسولین ۰٫۰۵–۰٫۱۰ U/kg/h و مایع ایزوتونیک ۴–۶ mL/kg/h) برای مهار ادم مغزی',
      targetGoalEn:
        'Safely raise venous pH to 7.26–7.38 while capping glucose fall at 50–85 mg/dL/h (insulin 0.05–0.10 U/kg/h + isotonic fluid 4–6 mL/kg/h) to prevent cerebral edema',
      lowPrimaryNoteFa:
        'اسیدوز متابولیک شدید باقی مانده (pH < 7.26)! تولید کتون‌ها ادامه دارد؛ انسولین پیوسته را به ۰٫۰۶–۰٫۱۰ U/kg/h و مایع ایزوتونیک را به ۴–۶ mL/kg/h برسانید.',
      lowPrimaryNoteEn:
        'Severe ketoacidosis persists (pH < 7.26)! Ketogenesis remains active—titrate continuous insulin to 0.06–0.10 U/kg/h and isotonic fluids to 4–6 mL/kg/h.',
      targetNoteFa:
        'تراز طلایی PICU در DKA! کتواسیدوز با سرعت ایمن در حال بسته شدن است و شیب افت قند زیر ۹۰ mg/dL/h مانع ادم مغزی اسموتیک می‌شود.',
      targetNoteEn:
        'Optimal pediatric DKA balance! Venous pH is steadily correcting while a gentle < 90 mg/dL/h glucose slope safeguards the brain from osmotic edema.',
      highPrimaryNoteFa:
        'تغییر بیش‌ازحد سریع pH/اسمولالیته (pH > 7.38)! نرخ انسولین یا مایع تهاجمی است؛ دوز را کاهش دهید.',
      highPrimaryNoteEn:
        'Overly aggressive pH/osmolar shift (pH > 7.38)! Step down insulin or fluid rate to protect cerebral osmoregulation.',
      lowSecondaryNoteFa:
        'پاک‌سازی قند و کتون ناکافی است (ΔGlu < 50 mg/dL/h)! انسولین پیوسته و مایع پایه ایزوتونیک را به محدوده درمانی برسانید.',
      lowSecondaryNoteEn:
        'Insufficient glycemic/ketone clearance (ΔGlu < 50 mg/dL/h)! Bring insulin and isotonic hydration into the therapeutic band.',
      highSecondaryNoteFa:
        'هشدار بحرانی ادم مغزی اسموتیک (ΔGlu > 85 mg/dL/h)! افت برق‌آسای قند آب را به داخل مغز کودک می‌کشد؛ فوراً نرخ انسولین (≤ 0.10) و مایع (≤ 6) را کم کنید!',
      highSecondaryNoteEn:
        'CRITICAL CEREBRAL EDEMA HAZARD (ΔGlu > 85 mg/dL/h)! Rapid osmolar crash drives water into neurons—immediately reduce insulin (≤ 0.10) and fluid rate (≤ 6)!',
      extraHazardNoteFa:
        'قید ایمنی DKA کودکان! انسولین بالای ۰٫۱۰ U/kg/h یا مایع بالای ۷ mL/kg/h خطر ادم مغزی و هیپوکالمی شدید را بالا می‌برد.',
      extraHazardNoteEn:
        'Pediatric DKA safety guardrail! Insulin > 0.10 U/kg/h or fluids > 7 mL/kg/h sharply elevate cerebral edema and severe hypokalemia risk.',
    },
    reassessmentPromptFa:
      'در ساعت ۴ درمان، کودک ناگهان دچار سردرد شدید، استفراغ، افت ناگهانی ضربان قلب از ۱۳۶ به ۷۴ (برادی‌کاردی نسبی)، افزایش فشار خون و خواب‌آلودگی می‌شود. اقدام فوری و حیاتی کدام است؟',
    reassessmentPromptEn:
      'At hour 4 of therapy, the child abruptly develops severe headache, vomiting, HR dropping from 136 to 74 bpm (Cushing bradycardia), hypertension, and lethargy. What is the immediate life-saving action?',
    reassessmentOptions: [
      {
        id: 'immediate_iv_hypertonic_saline_3_or_mannitol_before_ct',
        isCorrect: true,
        labelFa:
          'تزریق فوری سالین هیپرتونیک ۳٪ وریدی (۳–۵ mL/kg طی ۱۰–۱۵ دقیقه) یا مانیتول (۰٫۵–۱ g/kg) + کاهش نرخ مایع به یک‌سوم + بالا بردن سر تخت ۳۰ درجه — بدون معطلی برای سی‌تی‌اسکن مغز!',
        labelEn:
          'Immediate IV 3% Hypertonic Saline (3–5 mL/kg over 10–15 min) or IV Mannitol (0.5–1 g/kg) + cut fluid rate by one-third + elevate head of bed 30° — NEVER delay treatment for head CT!',
        rationaleFa:
          'دقیق است! ادم مغزی DKA یک تشخیص بالینی اورژانسی است (تریاد کوشینگ + سردرد/لتارژی)؛ درمان هیپراسمولار باید در همان دقیقه اول کنار تخت آغاز شود و سی‌تی‌اسکن تنها پس از تثبیت انجام گیرد.',
        rationaleEn:
          'Exact! Pediatric DKA cerebral edema is a clinical bedside emergency—give hyperosmolar therapy (3% NaCl or mannitol) immediately before any neuroimaging.',
      },
      {
        id: 'send_to_ct_scanner_first_before_giving_osmolar_therapy',
        isCorrect: false,
        labelFa:
          'انتقال فوری کودک به بخش سی‌تی‌اسکن و به تعویق انداختن سالین هیپرتونیک تا آماده شدن گزارش رادیولوژی',
        labelEn:
          'Transport immediately to CT scanner and hold hypertonic saline until radiology confirms edema',
        rationaleFa:
          'انتظار برای سی‌تی‌اسکن در کودک دارای تریاد کوشینگ و فتق قریب‌الوقوع یکی از علل کلاسیک مرگ قابل پیشگیری در DKA اطفال است!',
        rationaleEn:
          'Delaying hyperosmolar therapy for CT in Cushing triad leads to fatal herniation in the scanner!',
      },
      {
        id: 'give_iv_bicarbonate_and_double_fluid_rate',
        isCorrect: false,
        labelFa:
          'تزریق بی‌کربنات وریدی و دو برابر کردن سرعت مایع برای شست‌وشوی سریع‌تر کتون‌ها',
        labelEn:
          'Give IV sodium bicarbonate and double the fluid infusion rate to wash out ketones',
        rationaleFa:
          'بی‌کربنات و مایع اضافه ادم مغزی را به‌شدت تشدید و فتق مغزی را قطعی می‌کنند!',
        rationaleEn:
          'Both bicarbonate and extra fluids catastrophically worsen cerebral edema and herniation!',
      },
    ],
    pearlFa:
      'قانون طلایی DKA کودکان: هرگز بولوس انسولین یا بی‌کربنات ندهید؛ انسولین پیوسته ۰٫۰۵–۰٫۱۰ U/kg/h، مایع ایزوتونیک ۴۸ ساعته، افت قند ۵۰–۸۵ mg/dL/h، و در سردرد + برادی‌کاردی نسبی فوراً سالین ۳٪ یا مانیتول پیش از سی‌تی تزریق کنید.',
    pearlEn:
      'Pediatric DKA golden rule: never give insulin bolus or bicarbonate; run continuous insulin 0.05–0.10 U/kg/h + 48h isotonic fluids (ΔGlu 50–85/h), and treat headache + relative bradycardia immediately with 3% NaCl or mannitol before CT.',
  },

  neonatal_hyperbilirubinemia_kernicterus: {
    id: 'neonatal_hyperbilirubinemia_kernicterus',
    code: 'PED-04',
    index: 3,
    category: 'pediatric_neuro_metabolic',
    primarySystem: 'digestive',
    targetAnatomyId: 'liver',
    targetScale: 'macro',
    titleFa:
      'هیپربیلی‌روبینمی شدید نوزادی (همولیز DAT+) و مهار کرن‌ایکتروس (TSB 23.8 · Na⁺ 146)',
    titleEn:
      'Severe Neonatal Hyperbilirubinemia (DAT+) & Kernicterus Guard (TSB 23.8, Na⁺ 146)',
    subtitleFa:
      'فتوتراپی فشرده آبی (۴۶۰–۴۹۰ nm) + IVIG و جبران تبخیر نامحسوس بدون هیپرناترمی یا اضافه‌بار مایع',
    subtitleEn:
      'Intensive Blue-LED Phototherapy + IVIG Paired With Fluid Balance (Preventing Hypernatremia)',
    patientProfileFa:
      'نوزاد ترم ۶۴ ساعته · ۳٫۴ kg · ناسازگاری Rh/ABO (کومبس مثبت) · TSB 23.8 · گریه زیر · Na⁺ 146 · دهیدراسیون ۹٪',
    patientProfileEn:
      '64-hour Term Newborn · 3.4 kg · DAT+ Rh/ABO Hemolysis · TSB 23.8 · High-Pitched Cry · Na⁺ 146',
    clinicalSummaryFa:
      'نوزاد ترم ۶۴ ساعته با وزن ۳٫۴ کیلوگرم و آزمایش کومبس مستقیم مثبت (همولیز ایزوایمیون ABO/Rh) با زردی شدید تا کف پا، بی‌حالی، شیرخوردن ضعیف، گریه با فرکانس بالا (High-pitched cry) و ۹٪ کاهش وزن به NICU ارجاع شده است. بیلی‌روبین تام سرم (TSB) برابر ۲۳٫۸ mg/dL (بالای آستانه تعویض خون) و سدیم سرم ۱۴۶ mEq/L است.',
    clinicalSummaryEn:
      'A 64-hour-old term newborn (3.4 kg) with DAT-positive ABO/Rh isoimmune hemolysis presents with deep jaundice to the soles, lethargy, poor feeding, high-pitched cry, and 9% weight loss. Total serum bilirubin (TSB) is 23.8 mg/dL (above exchange threshold) and serum Na⁺ is 146 mEq/L.',
    telemetryValues: [
      {
        id: 'tsb',
        labelFa: 'بیلی‌روبین تام سرم (TSB)',
        labelEn: 'Total Serum Bilirubin',
        value: '23.8',
        unit: 'mg/dL',
        reference: '12.5–16.5',
        status: 'critical',
      },
      {
        id: 'na',
        labelFa: 'سدیم سرم نوزاد (Na⁺)',
        labelEn: 'Neonatal Serum Na⁺',
        value: '146',
        unit: 'mEq/L',
        reference: '136–143',
        status: 'caution',
      },
      {
        id: 'retic',
        labelFa: 'رتیکولوسیت (همولیز)',
        labelEn: 'Reticulocyte Count',
        value: '11.0',
        unit: '%',
        reference: '< 6.0',
        status: 'critical',
      },
      {
        id: 'direct',
        labelFa: 'بیلی‌روبین مستقیم',
        labelEn: 'Direct Bilirubin',
        value: '0.8',
        unit: 'mg/dL',
        reference: '< 1.5',
        status: 'normal',
      },
    ],
    interpretationPromptFa:
      'چرا بیلی‌روبین غیرمستقیم (غیرکونژوگه) آزاد در این نوزاد از سد خونی-مغزی عبور کرده و باعث «کرن‌ایکتروس» (آسیب دائمی مغز) می‌شود، و فتوتراپی آبی چگونه آن را دفع می‌کند؟',
    interpretationPromptEn:
      'Why does unbound unconjugated bilirubin cross the newborn blood-brain barrier to cause kernicterus, and how does blue-LED phototherapy eliminate it?',
    interpretationOptions: [
      {
        id: 'lipid_soluble_basal_ganglia_lumirubin_photoisomerization',
        isCorrect: true,
        labelFa:
          'بیلی‌روبین غیرمستقیم محلول در چربی است؛ وقتی از ظرفیت اتصال آلبومین فراتر رود در عقده‌های قاعده‌ای (گلوبوس پالیدوس) و هسته‌های شنوایی ساقه مغز رسوب می‌کند. نور آبی ۴۶۰–۴۹۰ nm آن را به ایزومر «لومی‌روبین» محلول در آب تبدیل می‌کند که بدون نیاز به کونژوگاسیون کبدی از صفرا و ادرار دفع می‌شود',
        labelEn:
          'Lipid-soluble unconjugated bilirubin exceeding albumin binding deposits in the basal ganglia (globus pallidus) and auditory brainstem nuclei; 460–490 nm blue light converts it into water-soluble lumirubin excreted directly in bile and urine without hepatic conjugation',
        rationaleFa:
          'دقیق است! از آنجا که فتوتراپی دفع آب نامحسوس پوستی را افزایش می‌دهد و لومی‌روبین از صفرا/ادرار دفع می‌شود، جبران دقیق مایعات همراه با فتوتراپی برای جلوگیری از هیپرناترمی و بازجذب روده‌ای-کبدی الزامی است.',
        rationaleEn:
          'Exact! Because intensive phototherapy raises transepidermal water loss and lumirubin clears via bile/urine, paired hydration prevents both hypernatremia and enterohepatic recirculation.',
      },
      {
        id: 'direct_bilirubin_causes_kernicterus_and_uv_light_destroys_it',
        isCorrect: false,
        labelFa:
          'بیلی‌روبین مستقیم (کونژوگه) عامل کرن‌ایکتروس است و اشعه فرابنفش (UV) در کبد آن را می‌سوزاند',
        labelEn:
          'Conjugated (direct) bilirubin causes kernicterus and UV radiation destroys it in the liver',
        rationaleFa:
          'برعکس! بیلی‌روبین مستقیم محلول در آب است و از BBB عبور نمی‌کند؛ فتوتراپی نیز با نور آبی مرئی ۴۶۰–۴۹۰ nm (نه UV) عمل می‌کند.',
        rationaleEn:
          'Incorrect—water-soluble direct bilirubin does not cause kernicterus, and phototherapy uses visible 460–490 nm blue LED light, not UV.',
      },
      {
        id: 'give_ceftriaxone_to_enhance_albumin_binding',
        isCorrect: false,
        labelFa:
          'تجویز سفتریاکسون وریدی باعث تقویت اتصال بیلی‌روبین به آلبومین و محافظت از مغز نوزاد می‌شود',
        labelEn:
          'IV ceftriaxone strengthens bilirubin-albumin binding and protects the newborn brain',
        rationaleFa:
          'هشدار کلاسیک فارماکولوژی نوزادان! سفتریاکسون و سولفونامیدها بیلی‌روبین را از آلبومین جابجا (Displace) کرده و باعث کرن‌ایکتروس برق‌آسا می‌شوند؛ در نوزاد زرد مطلقاً ممنوع‌اند!',
        rationaleEn:
          'Classic neonatal pharmacology trap! Ceftriaxone and sulfonamides displace bilirubin from albumin, precipitating kernicterus—strictly contraindicated in jaundiced neonates!',
      },
    ],
    strategyPromptFa:
      'کدام بسته درمانی فوری (AAP 2022) برای کاهش برق‌آسای TSB و مهار همولیز ایزوایمیون در این نوزاد کومبس‌مثبت استاندارد طلایی است؟',
    strategyPromptEn:
      'Select the gold-standard AAP 2022 escalation bundle to rapidly drop TSB and block isoimmune hemolysis in this DAT-positive newborn:',
    strategyOptions: [
      {
        id: 'intensive_double_blue_phototherapy_iv_hydration_ivig_exchange_ready',
        isCorrect: true,
        labelFa:
          'فتوتراپی فشرده دوطرفه LED آبی (≥ ۳۰ µW/cm²/nm با حداکثر سطح پوست و محافظ چشم) + هیدراسیون وریدی و تغذیه (۱۳۰–۱۶۰ mL/kg/day) + تجویز IVIG (۰٫۵–۱ g/kg) برای مهار همولیز DAT+ + آماده‌سازی فوری تعویض خون دوحجمی',
        labelEn:
          'Intensive double-surface blue-LED phototherapy (≥ 30 µW/cm²/nm, maximal skin exposure + eye shields) + IV hydration (130–160 mL/kg/day) + IVIG 0.5–1 g/kg for DAT+ hemolysis + immediate prep for double-volume exchange transfusion',
        rationaleFa:
          'انتخاب طلایی! ترکیب فتوتراپی فشرده با IVIG (مهار گیرنده‌های Fc ماکروفاژ طحالی)، جبران دقیق مایعات و آماده نگه داشتن خون کراس‌مچ برای تعویض، خطر کرن‌ایکتروس را به حداقل می‌رساند.',
        rationaleEn:
          'Gold standard! Intensive blue phototherapy + IVIG (blocking splenic Fc-mediated hemolysis) + matched hydration + exchange readiness prevent irreversible kernicterus.',
      },
      {
        id: 'place_near_sunny_window_and_recheck_tsb_tomorrow',
        isCorrect: false,
        labelFa:
          'قرار دادن نوزاد کنار پنجره آفتابی اتاق و تکرار آزمایش بیلی‌روبین ۲۴ ساعت بعد',
        labelEn:
          'Place the newborn near a sunlit window and recheck TSB in 24 hours',
        rationaleFa:
          'نور آفتاب مستقیم غیرقابل‌تنظیم بوده و خطر سوختگی و هیپرترمی دارد؛ در TSB ۲۳٫۸ با گریه زیر، تأخیر چند ساعته موجب کرن‌ایکتروس دائمی می‌شود!',
        rationaleEn:
          'Sunlight is unsafe/unreliable, and delaying treatment at TSB 23.8 mg/dL with high-pitched cry risks permanent kernicterus!',
      },
      {
        id: 'start_ceftriaxone_and_restrict_fluids_to_60',
        isCorrect: false,
        labelFa:
          'شروع سفتریاکسون وریدی و محدودیت مایعات به ۶۰ mL/kg/day زیر فتوتراپی شدید',
        labelEn:
          'Start IV ceftriaxone and restrict fluids to 60 mL/kg/day under high-intensity phototherapy',
        rationaleFa:
          'سفتریاکسون بیلی‌روبین آزاد را افزایش می‌دهد و محدودیت مایعات زیر فتوتراپی باعث دهیدراسیون هیپرناترمیک شدید و افزایش بازجذب بیلی‌روبین می‌شود!',
        rationaleEn:
          'Ceftriaxone displaces bilirubin from albumin while fluid restriction under phototherapy provokes severe hypernatremic dehydration!',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان تابش فتوتراپی LED آبی (کاهش TSB به ۱۲٫۵–۱۶٫۵ mg/dL) و مایع‌درمانی جبرانی (جبران تبخیر نامحسوس و حفظ Na⁺ ۱۳۶–۱۴۳ mEq/L)',
      modeLabelEn:
        'Dual Titration: Blue-LED Phototherapy Irradiance (TSB 12.5–16.5 mg/dL) & IV Hydration (Countering Insensible Water Loss, Na⁺ 136–143)',
      primaryMetricLabelFa: 'بیلی‌روبین ۱۲h (TSB)',
      primaryMetricLabelEn: '12h Total Bilirubin',
      primaryMetricShort: 'TSB',
      primaryMetricUnit: 'mg/dL',
      primaryMetricDecimals: 1,
      primaryAxisMin: 8,
      primaryAxisMax: 26,
      primaryAxisMid: 17,
      baselinePrimaryMetric: 23.8,
      secondaryMetricLabelFa: 'سدیم سرم ۱۲h (Na⁺)',
      secondaryMetricLabelEn: '12h Serum Sodium',
      secondaryMetricShort: 'Na⁺',
      secondaryMetricUnit: 'mEq/L',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 126,
      secondaryAxisMax: 154,
      secondaryAxisMid: 140,
      baselineSecondaryMetric: 146,
      clinicalIndexLabelFa: 'ایمنی مغز و الکترولیت',
      clinicalIndexLabelEn: 'Kernicterus & Na⁺ Guard',
      primaryControl: {
        labelFa: 'شدت تابش فتوتراپی آبی (۴۶۰–۴۹۰ nm)',
        labelEn: 'Blue-LED Phototherapy Irradiance',
        unit: 'µW/cm²',
        min: 0,
        max: 60,
        step: 5,
        initial: 0,
        targetMin: 35,
        targetMax: 45,
        optimal: 40,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'مایع‌درمانی پایه + جبران تبخیر',
        labelEn: 'Maintenance + Deficit IV Hydration',
        unit: 'mL/kg/d',
        min: 60,
        max: 220,
        step: 10,
        initial: 60,
        targetMin: 130,
        targetMax: 160,
        optimal: 150,
        decimals: 0,
      },
      targetPrimaryMin: 12.5,
      targetPrimaryMax: 16.5,
      targetSecondaryMin: 136,
      targetSecondaryMax: 143,
      targetGoalFa:
        'کاهش ایمن TSB به ۱۲٫۵–۱۶٫۵ mg/dL با فتوتراپی فشرده ۳۵–۴۵ µW/cm²/nm و تنظیم مایعات در ۱۳۰–۱۶۰ mL/kg/day برای حفظ سدیم در ۱۳۶–۱۴۳ mEq/L',
      targetGoalEn:
        'Lower TSB safely into 12.5–16.5 mg/dL with intensive 35–45 µW/cm²/nm phototherapy while titrating fluids to 130–160 mL/kg/day to hold Na⁺ at 136–143 mEq/L',
      lowPrimaryNoteFa:
        'شدت تابش بیش از حد نیاز (TSB < 12.5)! تابش بالای ۵۰ µW/cm²/nm باعث هیپرترمی نوزاد و اتلاف شدید آب پوستی می‌شود؛ شدت را در ۳۵–۴۵ تنظیم کنید.',
      lowPrimaryNoteEn:
        'Excessive irradiance (> 50 µW/cm²/nm)! Over-irradiating risks neonatal hyperthermia and severe transepidermal water loss—keep irradiance at 35–45.',
      targetNoteFa:
        'پاک‌سازی طلایی بیلی‌روبین! TSB با سرعت ایمن از آستانه کرن‌ایکتروس پایین آمده و جبران دقیق تبخیر نامحسوس سدیم نوزاد را در محدوده طبیعی نگه داشته است.',
      targetNoteEn:
        'Optimal bilirubin clearance! TSB has dropped safely below kernicterus danger while matched hydration offsets insensible phototherapy water loss.',
      highPrimaryNoteFa:
        'خطر فعال کرن‌ایکتروس (TSB > 16.5 mg/dL)! همولیز DAT+ بیلی‌روبین را بالا نگه داشته است؛ فتوتراپی فشرده آبی (۳۵–۴۵) و هیدراسیون (۱۳۰–۱۶۰) را بالا ببرید.',
      highPrimaryNoteEn:
        'Active kernicterus threat (TSB > 16.5 mg/dL)! DAT+ hemolysis keeps bilirubin toxic—increase blue-LED irradiance (35–45) and hydration (130–160).',
      lowSecondaryNoteFa:
        'هشدار هیپوناترمی رقتی و اضافه‌بار مایع نوزاد (Na⁺ < 136)! مایع بالای ۱۷۰ mL/kg/day در نوزاد باعث ادم و باز ماندن PDA می‌شود؛ مایع را کم کنید.',
      lowSecondaryNoteEn:
        'Dilutional hyponatremia / neonatal fluid overload (Na⁺ < 136 mEq/L)! Excess fluids (> 170 mL/kg/d) risk edema and symptomatic PDA—reduce fluid rate.',
      highSecondaryNoteFa:
        'هشدار دهیدراسیون هیپرناترمیک زیر فتوتراپی (Na⁺ > 143)! فتوتراپی تبخیر پوستی را بالا می‌برد؛ مایعات را به ۱۳۰–۱۶۰ mL/kg/day افزایش دهید.',
      highSecondaryNoteEn:
        'Hypernatremic dehydration under phototherapy (Na⁺ > 143 mEq/L)! Phototherapy accelerates transepidermal water loss—increase hydration into 130–160 mL/kg/day.',
      extraHazardNoteFa:
        'قید ایمنی NICU! تابش فتوتراپی را در ۳۵–۴۵ µW/cm²/nm و مایعات را در ۱۳۰–۱۶۰ mL/kg/day تنظیم کنید تا از هیپرترمی، هیپرناترمی و اضافه‌بار مایع جلوگیری شود.',
      extraHazardNoteEn:
        'NICU safety guardrail! Hold phototherapy at 35–45 µW/cm²/nm and fluids at 130–160 mL/kg/day to prevent hyperthermia, hypernatremia, or fluid overload.',
    },
    reassessmentPromptFa:
      'با وجود ۲ ساعت فتوتراپی فشرده دوطرفه و IVIG، نوزاد دچار قوس برداشتن کمر و گردن به عقب (اپیستوتونوس/رتروکولیس)، آپنه و افزایش TSB به ۲۵٫۴ mg/dL می‌شود. اقدام فوری و قطعی کدام است؟',
    reassessmentPromptEn:
      'Despite 2 hours of intensive double phototherapy and IVIG, the newborn develops retrocollis/opisthotonus, apneic spells, and TSB climbs to 25.4 mg/dL. What is the immediate definitive intervention?',
    reassessmentOptions: [
      {
        id: 'immediate_double_volume_exchange_transfusion',
        isCorrect: true,
        labelFa:
          'انجام فوری «تعویض خون دوحجمی» (Double-Volume Exchange Transfusion — 160 mL/kg) هم‌زمان با ادامه فتوتراپی فشرده برای حذف فوری بیلی‌روبین آزاد و آنتی‌بادی‌های مادری',
        labelEn:
          'Perform immediate Double-Volume Exchange Transfusion (160 mL/kg) while continuing intensive phototherapy to rapidly remove free bilirubin and maternal alloantibodies',
        rationaleFa:
          'دقیق است! بروز علائم حاد آنسفالوپاتی بیلی‌روبینی (اپیستوتونوس، رتروکولیس، آپنه) اندیکاسیون مطلق و فوری تعویض خون دوحجمی بدون هیچ‌گونه تأخیر است.',
        rationaleEn:
          'Exact! Signs of acute bilirubin encephalopathy (opisthotonus, retrocollis, apnea) mandate immediate double-volume exchange transfusion without delay.',
      },
      {
        id: 'continue_phototherapy_alone_for_another_12_hours',
        isCorrect: false,
        labelFa:
          'ادامه فتوتراپی به تنهایی به مدت ۱۲ ساعت دیگر و صبر کردن برای پاسخ آزمایشگاهی',
        labelEn:
          'Continue phototherapy alone for another 12 hours and await lab trends',
        rationaleFa:
          'اپیستوتونوس نشانه شروع آسیب نورون‌های عقده‌های قاعده‌ای است؛ تأخیر ۱۲ ساعته منجر به کرن‌ایکتروس دائمی، ناشنوایی حسی-عصبی و فلج مغزی می‌شود.',
        rationaleEn:
          'Opisthotonus signals active basal-ganglia neurotoxicity—waiting 12 hours guarantees irreversible kernicterus.',
      },
      {
        id: 'stop_phototherapy_and_give_oral_phenobarbital',
        isCorrect: false,
        labelFa:
          'قطع فتوتراپی و شروع فنوباربیتال خوراکی برای القای آنزیم کبدی UGT1A1',
        labelEn:
          'Stop phototherapy and give oral phenobarbital to induce hepatic UGT1A1',
        rationaleFa:
          'القای آنزیمی فنوباربیتال چند روز طول می‌کشد و در اورژانس آنسفالوپاتی حاد بیلی‌روبینی کاملاً بی‌اثر و خطرناک است.',
        rationaleEn:
          'Phenobarbital enzyme induction takes days and has no role in acute bilirubin encephalopathy.',
      },
    ],
    pearlFa:
      'قانون طلایی زردی شدید نوزادی: فتوتراپی فشرده LED آبی (۴۶۰–۴۹۰ nm) + جبران تبخیر نامحسوس (جلوگیری از هیپرناترمی) + IVIG در DAT+ + منع مطلق سفتریاکسون + تعویض خون فوری دوحجمی در هر نشانه اپیستوتونوس یا شکست کاهش TSB.',
    pearlEn:
      'Neonatal hyperbilirubinemia golden rule: intensive blue-LED phototherapy + matched hydration (preventing hypernatremia) + IVIG for DAT+ hemolysis + never give ceftriaxone + immediate double-volume exchange for acute bilirubin encephalopathy.',
  },

  ductal_dependent_chd_pge1: {
    id: 'ductal_dependent_chd_pge1',
    code: 'PED-05',
    index: 4,
    category: 'congenital_shock',
    primarySystem: 'circulatory',
    targetAnatomyId: 'aortic_arch',
    targetScale: 'macro',
    titleFa:
      'بیماری قلبی مادرزادی وابسته به مجرا (PDA) و پروستاگلاندین E₁ (MAP 34 · Lactate 8.4)',
    titleEn:
      'Ductal-Dependent Congenital Heart Shock & PGE₁ Apnea Guard (MAP 34, Lactate 8.4)',
    subtitleFa:
      'بازگشایی مجرای شریانی با PGE₁ (۰٫۰۵–۰٫۱۰ mcg/kg/min) + کاهش FiO₂ به هوای اتاق برای مهار دزدی ریوی',
    subtitleEn:
      'IV Prostaglandin E₁ Reopening (0.05–0.10 mcg/kg/min) + Weaning FiO₂ to Room Air (Qp:Qs Balance)',
    patientProfileFa:
      'نوزاد ۵ روزه · ۳٫۲ kg · رنگ خاکستری · نبود نبض فمورال · SpO₂ دست 94% / پا 76% · MAP 34 · لاکتات 8.4',
    patientProfileEn:
      '5-day Newborn · 3.2 kg · Gray Shock · Absent Femoral Pulses · Pre 94% / Post 76% SpO₂ · MAP 34',
    clinicalSummaryFa:
      'نوزاد ۵ روزه‌ای که در بدو تولد سالم ترخیص شده بود ناگهان با رنگ‌پریدگی خاکستری، تاکی‌پنه، بزرگ شدن کبد، نبود نبض‌های فمورال، فشار متوسط شریانی ۳۴ mmHg و لاکتات ۸٫۴ mmol/L به اورژانس آورده شده است. تفاوت اشباع اکسیژن دست راست (۹۴٪) و پا (۷۶٪) مطرح‌کننده کوآرکتاسیون بحرانی آئورت / سندرم قلب چپ هیپوپلاستیک است؛ تیم تریاژ پیش از شما FiO₂ را روی ۶۰٪ گذاشته است.',
    clinicalSummaryEn:
      'A 5-day-old newborn discharged healthy at birth suddenly presents in gray cardiogenic shock with tachypnea, hepatomegaly, absent femoral pulses, MAP 34 mmHg, and lactate 8.4 mmol/L. Differential cyanosis (right hand SpO₂ 94% vs foot 76%) indicates ductal-dependent critical coarctation/HLHS; triage placed the baby on 60% FiO₂.',
    telemetryValues: [
      {
        id: 'map',
        labelFa: 'فشار متوسط (MAP)',
        labelEn: 'Systemic MAP',
        value: '34',
        unit: 'mmHg',
        reference: '46–58',
        status: 'critical',
      },
      {
        id: 'post_spo2',
        labelFa: 'SpO₂ پس‌مجرایی (پا)',
        labelEn: 'Post-Ductal SpO₂',
        value: '70',
        unit: '%',
        reference: '78–86',
        status: 'critical',
      },
      {
        id: 'lactate',
        labelFa: 'لاکتات شریانی',
        labelEn: 'Arterial Lactate',
        value: '8.4',
        unit: 'mmol/L',
        reference: '< 2.0',
        status: 'critical',
      },
      {
        id: 'diff',
        labelFa: 'اختلاف SpO₂ دست و پا',
        labelEn: 'Pre/Post SpO₂ Gradient',
        value: '18',
        unit: '%',
        reference: '< 3%',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'چرا این نوزاد ۵ روزه ناگهان وارد شوک کاردیوژنیک شده و چرا اکسیژن ۶۰–۱۰۰٪ که تیم تریاژ وصل کرده برای او «بسیار خطرناک» است؟',
    interpretationPromptEn:
      'Why did this 5-day-old abruptly collapse into cardiogenic shock, and why is the 60–100% FiO₂ started in triage actively dangerous here?',
    interpretationOptions: [
      {
        id: 'pda_closure_plus_o2_constricts_ductus_and_pulmonary_steal',
        isCorrect: true,
        labelFa:
          'بسته شدن فیزیولوژیک مجرای شریانی (PDA) در روزهای ۳ تا ۷ جریان خون سیستمیک را قطع کرده است؛ اکسیژن بالا هم مستقیماً انقباض مجرای شریانی را تشدید می‌کند و هم با افت مقاومت عروق ریوی (PVR) خون را به ریه منحرف و شوک سیستمیک (Pulmonary Overcirculation) را بدتر می‌کند',
        labelEn:
          'Physiologic closure of the ductus arteriosus on days 3–7 cut off systemic blood flow; high FiO₂ directly constricts the ductus AND drops pulmonary vascular resistance (PVR), stealing systemic flow into the lungs (pulmonary overcirculation)',
        rationaleFa:
          'دقیق است! در ضایعات وابسته به مجرا، پس از شروع PGE₁ باید FiO₂ را به سمت هوای اتاق (۲۱–۳۰٪) پایین آورد تا SpO₂ در محدوده متعادل ۷۸–۸۶٪ (تعادل Qp:Qs) حفظ شود.',
        rationaleEn:
          'Exact! In ductal-dependent systemic lesions, pairing PGE₁ with room-air/low FiO₂ (targeting SpO₂ 78–86%) maintains balanced Qp:Qs and protects systemic MAP.',
      },
      {
        id: 'give_100_oxygen_to_keep_spo2_above_98',
        isCorrect: false,
        labelFa:
          'اکسیژن ۱۰۰٪ با باز نگه داشتن مجرای شریانی باعث بالا رفتن فشار آئورت و بهبود نبض فمورال می‌شود',
        labelEn:
          '100% oxygen dilates the ductus arteriosus and restores femoral pulses',
        rationaleFa:
          'برعکس! اکسیژن محرک فیزیولوژیک بسته شدن مجرای شریانی است و مقاومت ریوی را کاهش داده و خون سیستمیک را می‌دزدد!',
        rationaleEn:
          'The opposite occurs—oxygen is the primary physiologic trigger for ductal closure and worsens systemic steal!',
      },
      {
        id: 'give_iv_ibuprofen_to_close_shunt',
        isCorrect: false,
        labelFa:
          'تجویز ایبوپروفن یا ایندومتاسین وریدی برای بستن کامل مجرای شریانی و کاهش کار قلب ضروری است',
        labelEn:
          'Give IV ibuprofen or indomethacin to close the ductus arteriosus completely',
        rationaleFa:
          'ایبوپروفن و ایندومتاسین مهارکننده پروستاگلاندین‌اند و بستن PDA در این نوزاد باعث ایست قلبی فوری می‌شود!',
        rationaleEn:
          'NSAIDs inhibit prostaglandins and close the life-sustaining ductus—immediately lethal in ductal-dependent CHD!',
      },
    ],
    strategyPromptFa:
      'کدام بسته درمانی فوری در اورژانس و NICU برای بازگشایی مجرای شریانی و احیای پرفیوژن اندام‌ها استاندارد طلایی است؟',
    strategyPromptEn:
      'Select the gold-standard NICU/PICU emergency bundle to reopen the ductus arteriosus and restore systemic organ perfusion:',
    strategyOptions: [
      {
        id: 'iv_pge1_alprostadil_wean_fio2_gentle_aliquots_airway_ready',
        isCorrect: true,
        labelFa:
          'شروع فوری انفوزیون پروستاگلاندین E₁ (آلپروستادیل ۰٫۰۵–۰٫۱۰ mcg/kg/min) + کاهش FiO₂ به هوای اتاق (۲۱–۳۰٪ با هدف SpO₂ متعادل ۷۸–۸۶٪) + مایع‌درمانی محتاطانه (۵–۱۰ mL/kg) + آماده‌باش کامل تجهیزات انتوباسیون برای آپنه ناشی از PGE₁',
        labelEn:
          'Immediate IV Prostaglandin E₁ (Alprostadil 0.05–0.10 mcg/kg/min) + wean FiO₂ to room air (21–30%, balanced SpO₂ 78–86%) + cautious 5–10 mL/kg aliquots + bedside intubation readiness for PGE₁ apnea',
        rationaleFa:
          'انتخاب طلایی! نوزاد زیر ۲ هفته با شوک ناشناخته تا رد قطعی بیماری مادرزادی قلبی باید همزمان پوشش سپسیس و PGE₁ دریافت کند و FiO₂ اضافی قطع گردد.',
        rationaleEn:
          'Gold standard! Any shocked neonate < 2 weeks warrants immediate empiric PGE₁ alongside low FiO₂ (Qp:Qs balance) and apnea airway readiness.',
      },
      {
        id: 'rapid_60_ml_kg_saline_bolus_and_100_o2',
        isCorrect: false,
        labelFa:
          'تزریق سریع ۶۰ mL/kg نرمال سالین همراه با اکسیژن ۱۰۰٪ بدون شروع PGE₁ تا انجام اکو فردا',
        labelEn:
          'Infuse 60 mL/kg rapid saline boluses plus 100% O₂ and defer PGE₁ until echocardiogram tomorrow',
        rationaleFa:
          'در شوک کاردیوژنیک وابسته به مجرا، بولوس‌های سنگین مایع و اکسیژن ۱۰۰٪ بدون PGE₁ باعث ادم حاد ریوی، کلاپس کامل و مرگ در چند ساعت می‌شود!',
        rationaleEn:
          'Heavy fluid flooding + 100% O₂ without PGE₁ precipitates flash pulmonary edema and fatal shock within hours!',
      },
      {
        id: 'iv_epinephrine_high_dose_only_no_pge1',
        isCorrect: false,
        labelFa:
          'شروع دوز بالای اپی‌نفرین وریدی بدون PGE₁ برای بالا بردن فشار خون محیطی',
        labelEn:
          'Run high-dose IV epinephrine alone without PGE₁ to force peripheral BP higher',
        rationaleFa:
          'اپی‌نفرین دوز بالا بدون باز کردن مجرای شریانی، پس‌بار (SVR) را بالا برده و پرفیوژن پایین‌تنه و میوکارد را بدتر می‌کند.',
        rationaleEn:
          'High-dose vasoconstrictors against a closed ductus spike SVR and worsen systemic and coronary ischemia.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان انفوزیون PGE₁ (بازکردن مجرا و MAP ۴۶–۵۸ بدون افت فشار/آپنه سمی) و کاهش FiO₂ به ۲۱–۳۰٪ (مهار دزدی ریوی و SpO₂ ۷۸–۸۶٪)',
      modeLabelEn:
        'Dual Titration: IV Prostaglandin E₁ (MAP 46–58 Without Vasoplegia) & FiO₂ Weaning to 21–30% (Balanced Post-Ductal SpO₂ 78–86%)',
      primaryMetricLabelFa: 'فشار متوسط ۱۲h (MAP)',
      primaryMetricLabelEn: '12h Systemic MAP',
      primaryMetricShort: 'MAP',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 25,
      primaryAxisMax: 68,
      primaryAxisMid: 46,
      baselinePrimaryMetric: 34,
      secondaryMetricLabelFa: 'SpO₂ پس‌مجرایی ۱۲h',
      secondaryMetricLabelEn: '12h Post-Ductal SpO₂',
      secondaryMetricShort: 'SpO₂',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 60,
      secondaryAxisMax: 100,
      secondaryAxisMid: 80,
      baselineSecondaryMetric: 70,
      clinicalIndexLabelFa: 'تعادل PDA و Qp:Qs',
      clinicalIndexLabelEn: 'PDA & Qp:Qs Balance',
      primaryControl: {
        labelFa: 'انفوزیون پروستاگلاندین E₁ (آلپروستادیل)',
        labelEn: 'IV Prostaglandin E₁ (Alprostadil)',
        unit: 'mcg/kg/m',
        min: 0,
        max: 0.15,
        step: 0.01,
        initial: 0,
        targetMin: 0.05,
        targetMax: 0.1,
        optimal: 0.07,
        decimals: 2,
      },
      secondaryControl: {
        labelFa: 'درصد اکسیژن تجویزی (FiO₂ — کاهش به هوای اتاق)',
        labelEn: 'Delivered FiO₂ (Wean Toward Room Air)',
        unit: '%',
        min: 21,
        max: 100,
        step: 5,
        initial: 60,
        targetMin: 21,
        targetMax: 30,
        optimal: 21,
        decimals: 0,
      },
      targetPrimaryMin: 46,
      targetPrimaryMax: 58,
      targetSecondaryMin: 78,
      targetSecondaryMax: 86,
      targetGoalFa:
        'بازگرداندن MAP سیستمیک به ۴۶–۵۸ mmHg و SpO₂ پس‌مجرایی متعادل به ۷۸–۸۶٪ با انفوزیون PGE₁ (۰٫۰۵–۰٫۱۰ mcg/kg/min) و کاهش FiO₂ به هوای اتاق (۲۱–۳۰٪)',
      targetGoalEn:
        'Restore systemic MAP to 46–58 mmHg and balanced post-ductal SpO₂ to 78–86% by running IV PGE₁ (0.05–0.10 mcg/kg/min) while weaning FiO₂ down to room air (21–30%)',
      lowPrimaryNoteFa:
        'شوک سیستمیک و بسته بودن مجرا (MAP < 46)! یا دوز PGE₁ ناکافی است (< 0.05)، یا FiO₂ بالا (> 35%) جریان را به ریه می‌دزدد، یا PGE₁ بالای ۰٫۱۰ باعث وازودیلاتاسیون شده است.',
      lowPrimaryNoteEn:
        'Systemic shock / ductal compromise (MAP < 46 mmHg)! Either PGE₁ is too low (< 0.05), excess FiO₂ (> 35%) is stealing flow to the lungs, or PGE₁ > 0.10 causes vasodilation.',
      targetNoteFa:
        'تراز طلایی قلب نوزادان! مجرای شریانی باز شده، نبض فمورال برگشته، تعادل جریان ریوی به سیستمیک (Qp:Qs ≈ 1) برقرار و لاکتات در حال پاک‌سازی است.',
      targetNoteEn:
        'Optimal neonatal cardiac balance! The ductus arteriosus is patent, femoral pulses have returned, Qp:Qs is balanced, and systemic lactate is clearing.',
      highPrimaryNoteFa:
        'فشار بیش‌ازحد سیستمیک (MAP > 58)! پس‌بار بالا جریان را به ریه هدایت می‌کند؛ دوز PGE₁ را متعادل کنید.',
      highPrimaryNoteEn:
        'Elevated systemic MAP (> 58 mmHg)! Excess afterload shunts flow into the pulmonary bed—balance PGE₁ titration.',
      lowSecondaryNoteFa:
        'هیپوکسمی پس‌مجرایی (SpO₂ < 78%)! مجرای شریانی هنوز به‌طور کامل باز نشده است؛ PGE₁ را در ۰٫۰۵–۰٫۱۰ mcg/kg/min تنظیم کنید.',
      lowSecondaryNoteEn:
        'Post-ductal hypoxemia (SpO₂ < 78%)! The ductus is not fully reopened yet—titrate PGE₁ into 0.05–0.10 mcg/kg/min.',
      highSecondaryNoteFa:
        'هشدار دزدی ریوی (Pulmonary Overcirculation — SpO₂ > 86%)! اکسیژن اضافی مقاومت ریوی را انداخته و خون را از آئورت می‌دزدد؛ فوراً FiO₂ را به ۲۱–۳۰٪ کاهش دهید!',
      highSecondaryNoteEn:
        'Pulmonary overcirculation hazard (SpO₂ > 86%)! High FiO₂ drops PVR and steals systemic cardiac output—immediately wean FiO₂ down to 21–30%!',
      extraHazardNoteFa:
        'قید ایمنی قلب نوزادان! دوز PGE₁ را در ۰٫۰۵–۰٫۱۰ mcg/kg/min نگه دارید (بالاتر خطر آپنه و هیپوتانسیون شدید) و FiO₂ را زیر ۳۵٪ پایین بیاورید.',
      extraHazardNoteEn:
        'Neonatal cardiac guardrail! Keep PGE₁ inside 0.05–0.10 mcg/kg/min (higher spikes apnea/hypotension) and wean FiO₂ below 35%.',
    },
    reassessmentPromptFa:
      '۲۰ دقیقه پس از شروع انفوزیون PGE₁ (۰٫۰۷ mcg/kg/min)، نبض‌های فمورال نوزاد برمی‌گردند اما نوزاد دچار وقفه‌های تنفسی ۲۰ ثانیه‌ای (آپنه) با برادی‌کاردی می‌شود. اقدام صحیح کدام است؟',
    reassessmentPromptEn:
      'Twenty minutes after starting IV PGE₁ (0.07 mcg/kg/min), femoral pulses return, but the neonate develops recurrent 20-second apneic pauses with bradycardia. What is the correct response?',
    reassessmentOptions: [
      {
        id: 'continue_pge1_support_airway_intubate_do_not_stop',
        isCorrect: true,
        labelFa:
          'هرگز PGE₁ را قطع نکنید (قطع آن مجرا را دوباره بسته و کشنده است)؛ راه هوایی نوزاد را با تهویه فشار مثبت/انتوباسیون ایمن کنید و پس از تأیید باز بودن مجرا در اکو، دوز نگهداری را به حداقل مؤثر تنظیم نمایید',
        labelEn:
          'NEVER stop PGE₁ (stopping re-closes the ductus and triggers lethal shock); secure the airway with PPV/intubation and later titrate to the lowest effective maintenance dose once echo confirms ductal patency',
        rationaleFa:
          'دقیق است! آپنه عارضه شناخته‌شده PGE₁ در ۱۲–۱۵٪ نوزادان است؛ مدیریت آن حمایت راه هوایی/انتوباسیون (به‌ویژه پیش از اعزام) است، نه قطع داروی حیات‌بخش!',
        rationaleEn:
          'Exact! Apnea occurs in 12–15% of neonates on PGE₁—manage the airway (especially prior to transport), NEVER discontinue life-sustaining prostaglandin!',
      },
      {
        id: 'stop_pge1_immediately_and_give_naloxone',
        isCorrect: false,
        labelFa:
          'قطع فوری انفوزیون PGE₁ و تزریق نالوکسان وریدی برای تحریک مرکز تنفس',
        labelEn:
          'Stop PGE₁ immediately and administer IV naloxone to stimulate breathing',
        rationaleFa:
          'نیمه‌عمر PGE₁ کمتر از ۱ دقیقه است؛ قطع آن باعث بسته شدن سریع مجرا و بازگشت شوک کاردیوژنیک مرگبار می‌شود و نالوکسان پادزهر اپیوئید است نه پروستاگلاندین!',
        rationaleEn:
          'PGE₁ half-life is under 1 minute—stopping it triggers abrupt ductal closure and lethal collapse, and naloxone does not reverse PGE₁ apnea!',
      },
      {
        id: 'increase_fio2_to_100_to_stop_apnea',
        isCorrect: false,
        labelFa:
          'بالا بردن FiO₂ به ۱۰۰٪ بدون حمایت تنفسی برای تحریک تنفس نوزاد',
        labelEn:
          'Increase FiO₂ to 100% without airway support to stimulate spontaneous breathing',
        rationaleFa:
          'اکسیژن ۱۰۰٪ نه تنها آپنه ناشی از PGE₁ را درمان نمی‌کند بلکه دوباره باعث انقباض مجرا و دزدی ریوی می‌شود!',
        rationaleEn:
          '100% oxygen does not treat PGE₁ apnea and triggers ductal constriction plus pulmonary steal!',
      },
    ],
    pearlFa:
      'قانون طلایی شوک نوزاد ۵ روزه (CHD وابسته به مجرا): شروع فوری PGE₁ (۰٫۰۵–۰٫۱۰ mcg/kg/min)، کاهش FiO₂ به هوای اتاق ۲۱–۳۰٪ (هدف SpO₂ متعادل ۷۸–۸۶٪ برای جلوگیری از دزدی ریوی)، و در آپنه ناشی از PGE₁ حمایت راه هوایی/انتوباسیون بدون قطع PGE₁.',
    pearlEn:
      'Ductal-dependent CHD golden rule: start IV PGE₁ (0.05–0.10 mcg/kg/min) immediately, wean FiO₂ down to room air 21–30% (balanced SpO₂ 78–86%), and treat PGE₁ apnea with airway support/intubation—NEVER stop PGE₁.',
  },
};

export const PEDIATRICS_NICU_CASE_LIST: readonly PediatricsNicuCaseSpec[] =
  PEDIATRICS_NICU_CASE_IDS.map((id) => PEDIATRICS_NICU_CASES[id]);

export function getPediatricsNicuCaseSpec(
  caseId: PediatricsNicuCaseId,
): PediatricsNicuCaseSpec {
  return PEDIATRICS_NICU_CASES[caseId];
}

export function createInitialClinicalPediatricsNicuState(): ClinicalPediatricsNicuState {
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
  ctrl: PediatricsNicuControlSpec,
  rawValue: number,
): number {
  const safe = Number.isFinite(rawValue) ? rawValue : ctrl.initial;
  const clamped = Math.max(ctrl.min, Math.min(ctrl.max, safe));
  const stepped =
    ctrl.min + Math.round((clamped - ctrl.min) / ctrl.step) * ctrl.step;
  return roundTo(Math.max(ctrl.min, Math.min(ctrl.max, stepped)), ctrl.decimals);
}

export function simulatePediatricsNicuTelemetry(
  spec: PediatricsNicuCaseSpec,
  rawPrimary: number,
  rawSecondary: number,
): PediatricsNicuTelemetrySimulation {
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

  if (spec.id === 'preterm_rds_surfactant') {
    // Primary: Nasal CPAP (+Surfactant) (0..12 cmH2O, opt 6)
    // Secondary: Blended FiO2 (21..100%, opt 40)
    const baroPenalty =
      primaryControlValue > 9 ? (primaryControlValue - 9) * 2.8 : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(
        75,
        Math.min(
          100,
          81.5 +
            Math.min(7, primaryControlValue) * 1.35 +
            (secondaryControlValue - 21) * 0.18 -
            baroPenalty,
        ),
      ),
      0,
    );
    // At opt (6, 40): 81.5 + 8.1 + 3.42 = 93% (target 91–95)

    const overDistendCo2 =
      primaryControlValue > 8 ? (primaryControlValue - 8) * 6.5 : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(
        30,
        Math.min(
          80,
          68 - Math.min(8, primaryControlValue) * 3.1 + overDistendCo2,
        ),
      ),
      0,
    );
    // At opt (6, 40): 68 - 18.6 = 49 mmHg (target 45–55)

    clinicalIndexText =
      primaryControlValue > 8
        ? 'PNEUMOTHORAX!'
        : predictedPrimaryMetric > 95
          ? 'ROP HYPEROXIA!'
          : predictedPrimaryMetric < 91
            ? 'RDS HYPOXEMIA!'
            : predictedSecondaryMetric < 45
              ? 'PVL HYPOCARBIA!'
              : predictedSecondaryMetric > 55
                ? 'HYPERCAPNIA!'
                : 'Alveoli & ROP Safe';
    extraHazard =
      primaryControlValue < 4 ||
      primaryControlValue > 8 ||
      secondaryControlValue > 55;
  } else if (spec.id === 'severe_croup_stridor') {
    // Primary: Nebulized Epinephrine Drive (0..100%, opt 70)
    // Secondary: Systemic Dexamethasone (0..1.2 mg/kg, opt 0.60)
    const reboundDrop =
      secondaryControlValue < 0.45 ? (0.45 - secondaryControlValue) * 58 : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(
        25,
        Math.min(
          100,
          38 +
            Math.min(80, primaryControlValue) * 0.56 +
            Math.min(0.65, secondaryControlValue) * 20 -
            reboundDrop,
        ),
      ),
      0,
    );
    // At opt (70, 0.60): 38 + 39.2 + 12.0 = 89% (target 78–95)

    const epiTachy =
      primaryControlValue > 80 ? (primaryControlValue - 80) * 2.1 : 0;
    const steroidExcess =
      secondaryControlValue > 0.9 ? (secondaryControlValue - 0.9) * 45 : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(
        90,
        Math.min(
          210,
          166 -
            Math.min(75, primaryControlValue) * 0.52 -
            Math.min(0.6, secondaryControlValue) * 14 +
            reboundDrop * 0.95 +
            epiTachy +
            steroidExcess,
        ),
      ),
      0,
    );
    // At opt (70, 0.60): 166 - 36.4 - 8.4 = 121 bpm (target 108–138)

    clinicalIndexText =
      secondaryControlValue < 0.45 && primaryControlValue >= 40
        ? 'REBOUND STRIDOR!'
        : primaryControlValue > 85
          ? 'EPI TACHYCARDIA!'
          : predictedPrimaryMetric < 78
            ? 'AIRWAY OBSTRUCTED!'
            : predictedSecondaryMetric > 138
              ? 'STRESS TACHY!'
              : 'Subglottic Patent';
    extraHazard =
      primaryControlValue < 50 ||
      primaryControlValue > 85 ||
      secondaryControlValue < 0.45 ||
      secondaryControlValue > 0.9;
  } else if (spec.id === 'pediatric_dka_cerebral_edema') {
    // Primary: Continuous IV Insulin (0..0.20 U/kg/h, opt 0.08)
    // Secondary: 48h Isotonic Fluids (0..12 mL/kg/h, opt 5)
    const insFactor =
      Math.min(0.1, primaryControlValue) * 2.2 +
      Math.max(0, primaryControlValue - 0.1) * 1.0;

    predictedPrimaryMetric = roundTo(
      Math.max(
        6.95,
        Math.min(
          7.5,
          7.06 + insFactor + Math.min(6, secondaryControlValue) * 0.017,
        ),
      ),
      2,
    );
    // At opt (0.08, 5): 7.06 + 0.176 + 0.085 = 7.32 (target 7.26–7.38)

    predictedSecondaryMetric = roundTo(
      Math.max(
        0,
        Math.min(
          160,
          primaryControlValue * 620 + secondaryControlValue * 3.8,
        ),
      ),
      0,
    );
    // At opt (0.08, 5): 49.6 + 19.0 = 69 mg/dL/h (target 50–85)

    clinicalIndexText =
      predictedSecondaryMetric > 85
        ? 'CEREBRAL EDEMA!'
        : primaryControlValue > 0.1
          ? 'OSMOLAR CRASH!'
          : predictedPrimaryMetric < 7.26
            ? 'KETOSIS ACTIVE!'
            : secondaryControlValue > 7
              ? 'FLUID FLOOD!'
              : 'Brain Osmolar Safe';
    extraHazard =
      primaryControlValue < 0.05 ||
      primaryControlValue > 0.1 ||
      secondaryControlValue < 4 ||
      secondaryControlValue > 7;
  } else if (spec.id === 'neonatal_hyperbilirubinemia_kernicterus') {
    // Primary: Blue-LED Phototherapy Irradiance (0..60 uW/cm2/nm, opt 40)
    // Secondary: Maintenance + Deficit IV Hydration (60..220 mL/kg/d, opt 150)
    const dehydPenalty =
      secondaryControlValue < 110 ? (110 - secondaryControlValue) * 0.035 : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(
        8,
        Math.min(
          26,
          23.8 -
            Math.min(50, primaryControlValue) * 0.2 -
            Math.min(160, Math.max(0, secondaryControlValue - 60)) * 0.016 +
            dehydPenalty,
        ),
      ),
      1,
    );
    // At opt (40, 150): 23.8 - 8.0 - 1.44 = 14.4 mg/dL (target 12.5–16.5)

    const photoLoss = primaryControlValue * 0.14;

    predictedSecondaryMetric = roundTo(
      Math.max(
        126,
        Math.min(
          154,
          146 + photoLoss - (secondaryControlValue - 60) * 0.13,
        ),
      ),
      0,
    );
    // At opt (40, 150): 146 + 5.6 - 11.7 = 140 mEq/L (target 136–143)

    clinicalIndexText =
      predictedPrimaryMetric > 16.5
        ? 'KERNICTERUS RISK!'
        : predictedSecondaryMetric > 143
          ? 'HYPERNATREMIA!'
          : predictedSecondaryMetric < 136
            ? 'FLUID OVERLOAD!'
            : primaryControlValue > 50
              ? 'HYPERTHERMIA!'
              : 'Bili & Na⁺ Safe';
    extraHazard =
      primaryControlValue < 30 ||
      primaryControlValue > 50 ||
      secondaryControlValue < 120 ||
      secondaryControlValue > 170;
  } else {
    // ductal_dependent_chd_pge1
    // Primary: IV Prostaglandin E1 (0..0.15 mcg/kg/min, opt 0.07)
    // Secondary: Delivered FiO2 (21..100%, initial 60, opt 21)
    const o2StealPenalty =
      secondaryControlValue > 35 ? (secondaryControlValue - 35) * 0.22 : 0;
    const pgeHypoPenalty =
      primaryControlValue > 0.1 ? (primaryControlValue - 0.1) * 320 : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(
        25,
        Math.min(
          68,
          34 +
            Math.min(0.1, primaryControlValue) * 260 -
            o2StealPenalty -
            pgeHypoPenalty,
        ),
      ),
      0,
    );
    // At opt (0.07, 21): 34 + 18.2 = 52 mmHg (target 46–58)

    predictedSecondaryMetric = roundTo(
      Math.max(
        60,
        Math.min(
          100,
          70 +
            Math.min(0.1, primaryControlValue) * 170 +
            (secondaryControlValue - 21) * 0.22,
        ),
      ),
      0,
    );
    // At opt (0.07, 21): 70 + 11.9 = 82% (target 78–86)

    clinicalIndexText =
      secondaryControlValue > 35
        ? 'PULMONARY STEAL!'
        : primaryControlValue > 0.1
          ? 'PGE₁ APNEA/HYPO!'
          : predictedPrimaryMetric < 46
            ? 'DUCTAL CLOSURE!'
            : predictedSecondaryMetric > 86
              ? 'Qp:Qs OVERFLOW!'
              : 'PDA Open · Balanced';
    extraHazard =
      primaryControlValue < 0.04 ||
      primaryControlValue > 0.1 ||
      secondaryControlValue > 35;
  }

  let primaryZone: PedPrimaryZone = 'target';
  if (predictedPrimaryMetric < spec.titration.targetPrimaryMin) {
    primaryZone = 'low_hazard';
  } else if (predictedPrimaryMetric > spec.titration.targetPrimaryMax) {
    primaryZone = 'high_hazard';
  }

  let secondaryZone: PedSecondaryZone = 'target';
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

export function openPediatricsNicuCase(
  state: ClinicalPediatricsNicuState,
  caseId: PediatricsNicuCaseId,
): ClinicalPediatricsNicuState {
  const spec = getPediatricsNicuCaseSpec(caseId);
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

export function submitPediatricsNicuInterpretation(
  state: ClinicalPediatricsNicuState,
  optionId: string,
): ClinicalPediatricsNicuState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getPediatricsNicuCaseSpec(run.caseId);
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

export function submitPediatricsNicuStrategy(
  state: ClinicalPediatricsNicuState,
  optionId: string,
): ClinicalPediatricsNicuState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getPediatricsNicuCaseSpec(run.caseId);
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

export function setPediatricsNicuPrimary(
  state: ClinicalPediatricsNicuState,
  rawValue: number,
): ClinicalPediatricsNicuState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getPediatricsNicuCaseSpec(run.caseId);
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

export function setPediatricsNicuSecondary(
  state: ClinicalPediatricsNicuState,
  rawValue: number,
): ClinicalPediatricsNicuState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getPediatricsNicuCaseSpec(run.caseId);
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

export function selectPediatricsNicuReassessment(
  state: ClinicalPediatricsNicuState,
  optionId: string,
): ClinicalPediatricsNicuState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getPediatricsNicuCaseSpec(run.caseId);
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

export function submitPediatricsNicuStabilization(
  state: ClinicalPediatricsNicuState,
): ClinicalPediatricsNicuState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }

  const spec = getPediatricsNicuCaseSpec(run.caseId);
  const sim = simulatePediatricsNicuTelemetry(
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
          'هر دو کانال نوزاد/کودک در محدوده ایمن تثبیت شدند! پیش از ثبت نهایی، اقدام پیگیری بالینی NICU/PICU را نیز انتخاب کنید.',
        feedbackEn:
          'Both pediatric/neonatal telemetry channels are inside the safe window! Select the bedside NICU/PICU reassessment action before confirming.',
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

  const result: PediatricsNicuCaseResult = {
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
  const mergedBest: PediatricsNicuCaseResult =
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

export function tickPediatricsNicuCase(
  state: ClinicalPediatricsNicuState,
  deltaSeconds: number,
): ClinicalPediatricsNicuState {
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

export function returnToPediatricsNicuHub(
  state: ClinicalPediatricsNicuState,
): ClinicalPediatricsNicuState {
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

export function openPediatricsNicuCompleteView(
  state: ClinicalPediatricsNicuState,
): ClinicalPediatricsNicuState {
  const summary = computeClinicalPediatricsNicuSummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalPediatricsNicuSummary(
  state: ClinicalPediatricsNicuState,
): ClinicalPediatricsNicuSummary {
  const totalCases = PEDIATRICS_NICU_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let stabPrecSum = 0;

  for (const id of PEDIATRICS_NICU_CASE_IDS) {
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

  let rank: PediatricsNicuRank = 'pediatric_intern';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'chief_pediatrics_nicu';
  } else if (isComplete && totalStars >= 11) {
    rank = 'pediatric_intensivist';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'nicu_picu_fellow';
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
