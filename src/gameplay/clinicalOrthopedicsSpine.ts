import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const ORTHO_SPINE_CASE_IDS = [
  'fat_embolism_syndrome',
  'septic_arthritis_native_joint',
  'cauda_equina_epidural_abscess',
  'open_fracture_gustilo_iiib',
  'acute_hip_dislocation_avn',
] as const;

export type OrthopedicsSpineCaseId = (typeof ORTHO_SPINE_CASE_IDS)[number];

export type OrthopedicsSpineCategory =
  | 'fat_embolism_trauma'
  | 'bone_joint_infection'
  | 'acute_spine_compression'
  | 'open_fracture_salvage'
  | 'joint_dislocation_avn';

export type OrthopedicsSpineFilterCategory = 'all' | OrthopedicsSpineCategory;

export type OrthopedicsSpineView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type OrthopedicsSpineStep =
  | 'interpretation'
  | 'strategy'
  | 'stabilization';

export type OrthopedicsSpinePrimaryZone =
  | 'low_hazard'
  | 'target'
  | 'high_hazard';

export type OrthopedicsSpineSecondaryZone =
  | 'low_hazard'
  | 'target'
  | 'high_hazard';

export type OrthopedicsSpineRank =
  | 'ortho_trauma_resident'
  | 'limb_spine_fellow'
  | 'musculoskeletal_director'
  | 'chief_orthopedics_spine_specialist';

export interface OrthopedicsSpineTelemetryMetric {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface OrthopedicsSpineOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface OrthopedicsSpineControlSpec {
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

export interface OrthopedicsSpineTitrationSpec {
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
  primaryControl: OrthopedicsSpineControlSpec;
  secondaryControl: OrthopedicsSpineControlSpec;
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

export interface OrthopedicsSpineCaseSpec {
  id: OrthopedicsSpineCaseId;
  code: string;
  index: number;
  category: OrthopedicsSpineCategory;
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
  telemetryValues: readonly OrthopedicsSpineTelemetryMetric[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly OrthopedicsSpineOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly OrthopedicsSpineOptionSpec[];
  titration: OrthopedicsSpineTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly OrthopedicsSpineOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActiveOrthopedicsSpineRun {
  caseId: OrthopedicsSpineCaseId;
  step: OrthopedicsSpineStep;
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

export interface OrthopedicsSpineCaseResult {
  caseId: OrthopedicsSpineCaseId;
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

export interface ClinicalOrthopedicsSpineState {
  view: OrthopedicsSpineView;
  activeCaseId: OrthopedicsSpineCaseId | null;
  activeRun: ActiveOrthopedicsSpineRun | null;
  lastResult: OrthopedicsSpineCaseResult | null;
  caseResults: Partial<
    Record<OrthopedicsSpineCaseId, OrthopedicsSpineCaseResult>
  >;
}

export interface ClinicalOrthopedicsSpineSummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageStabilizationPrecision: number;
  rank: OrthopedicsSpineRank;
}

export interface OrthopedicsSpineTelemetrySimulation {
  primaryControlValue: number;
  secondaryControlValue: number;
  predictedPrimaryMetric: number;
  predictedSecondaryMetric: number;
  clinicalIndexText: string;
  primaryZone: OrthopedicsSpinePrimaryZone;
  secondaryZone: OrthopedicsSpineSecondaryZone;
  extraHazard: boolean;
  organAtRisk: boolean;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  primaryPoints: readonly { h: number; value: number }[];
  secondaryPoints: readonly { h: number; value: number }[];
}

export const ORTHO_SPINE_CASES: Record<
  OrthopedicsSpineCaseId,
  OrthopedicsSpineCaseSpec
> = {
  fat_embolism_syndrome: {
    id: 'fat_embolism_syndrome',
    code: 'OR-01',
    index: 0,
    category: 'fat_embolism_trauma',
    primarySystem: 'skeletal',
    targetAnatomyId: 'fracture',
    targetScale: 'micro',
    titleFa: 'سندرم آمبولی چربی (FES) — شکستگی دوطرفه فمور',
    titleEn: 'Fat Embolism Syndrome (FES) — Bilateral Femoral Fracture',
    subtitleFa: 'تریاد گارد (هیپوکسمی + پتشی + گیجی ۳۶h) · تثبیت زودهنگام',
    subtitleEn: 'Gurd Triad (Hypoxemia + Petechiae + Confusion) · Early Fixation',
    patientProfileFa:
      'جوان ۲۴ ساله، ۳۶ ساعت پس از شکستگی دوطرفه دیافیز فمور: SpO₂ ۸۴٪، پتشی ملتحمه/زیربغل و گیجی حاد.',
    patientProfileEn:
      '24yo male, 36h post bilateral femur shaft fractures: SpO₂ 84%, axillary/conjunctival petechiae & acute confusion.',
    clinicalSummaryFa:
      'گلبول‌های چربی مغز استخوان به مویرگ‌های ریوی و مغزی ریخته و لیپاز اسیدهای چرب آزاد سمی تولید کرده است (ARDS + انسفالوپاتی + پتشی). تثبیت زودهنگام استخوان بدون پرفشاری ریمینگ + اکسیژن و حمایت ریوی حیاتی است.',
    clinicalSummaryEn:
      'Marrow fat globules showered pulmonary/cerebral capillaries; toxic free fatty acids triggered chemical pneumonitis and petechiae. Early atraumatic fixation + lung-protective oxygenation are lifesaving.',
    telemetryValues: [
      {
        id: 'pf_ratio',
        labelFa: 'نسبت PaO₂/FiO₂',
        labelEn: 'PaO₂/FiO₂',
        value: '148',
        unit: 'mmHg',
        reference: '>300',
        status: 'critical',
      },
      {
        id: 'spo2',
        labelFa: 'اشباع اکسیژن',
        labelEn: 'SpO₂',
        value: '84',
        unit: '%',
        reference: '95–99',
        status: 'critical',
      },
      {
        id: 'platelets',
        labelFa: 'پلاکت / پتشی',
        labelEn: 'Platelets',
        value: '96',
        unit: 'k/µL',
        reference: '150–400',
        status: 'caution',
      },
      {
        id: 'gcs',
        labelFa: 'هوشیاری GCS',
        labelEn: 'GCS',
        value: '12',
        unit: '/15',
        reference: '15',
        status: 'caution',
      },
      {
        id: 'temp',
        labelFa: 'دما',
        labelEn: 'Temp',
        value: '38.9',
        unit: '°C',
        reference: '36.5–37.5',
        status: 'caution',
      },
      {
        id: 'lactate',
        labelFa: 'لاکتات',
        labelEn: 'Lactate',
        value: '3.4',
        unit: 'mmol/L',
        reference: '0.5–2.0',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      '۱. پاتوفیزیولوژی اصلی این سندرم ۳۶ ساعت پس از شکستگی فمور چیست؟',
    interpretationPromptEn:
      '1. What drives this acute triad 36h after bilateral femur fractures?',
    interpretationOptions: [
      {
        id: 'fes_ffa_pneumonitis',
        isCorrect: true,
        labelFa:
          'سندرم آمبولی چربی (معیار گارد): آسیب شیمیایی مویرگ ریه با اسیدهای چرب آزاد + انسداد میکروواسکولار مغز و پتشی',
        labelEn:
          'Fat Embolism Syndrome (Gurd triad): free fatty acid endothelial pneumonitis + microvascular cerebral/cutaneous showering',
        rationaleFa:
          'دقیق! رهاسازی گلبول‌های چربی و هیدرولیز به اسیدهای چرب آزاد، تریاد کلاسیک هیپوکسمی، اختلال CNS و پتشی را ایجاد می‌کند.',
        rationaleEn:
          'Spot-on! Marrow fat globules hydrolyzed into free fatty acids produce Gurd’s classic triad of hypoxemia, CNS dysfunction, and petechiae.',
      },
      {
        id: 'heparin_bleed',
        isCorrect: false,
        labelFa:
          'پنوموتوراکس خودبه‌خودی دوطرفه بدون ارتباط با مغز استخوان',
        labelEn:
          'Isolated bilateral spontaneous pneumothorax unrelated to marrow fat',
        rationaleFa:
          'نادرست؛ پتشی ملتحمه/زیربغل همراه با گیجی و هیپوکسمی ۳۶ ساعت پس از شکستگی استخوان بلند، امضای اختصاصی FES است.',
        rationaleEn:
          'Incorrect; axillary/conjunctival petechiae with encephalopathy and hypoxemia 36h post femur fracture is classic FES.',
      },
      {
        id: 'fat_dvt_pe_only',
        isCorrect: false,
        labelFa:
          'ترومبوآمبولی وریدی ساده بدون درگیری اندوتلیوم و مغز',
        labelEn:
          'Simple bland venous thromboembolism without petechiae or CNS shower',
        rationaleFa:
          'ناقص؛ DVT/PE پتشی پوستی و ترومبوسیتوپنی التهابی ۳۶ ساعته با انسفالوپاتی منتشر ایجاد نمی‌کند.',
        rationaleEn:
          'Incomplete; bland VTE does not explain petechial rash and diffuse microvascular encephalopathy.',
      },
    ],
    strategyPromptFa:
      '۲. مؤثرترین بسته درمانی و پیشگیری از تشدید آمبولی چربی کدام است؟',
    strategyPromptEn:
      '2. Select the safest evidence-based rescue and fixation strategy:',
    strategyOptions: [
      {
        id: 'fes_supportive_early_fix',
        isCorrect: true,
        labelFa:
          'تهویه محافظتی ریه (PEEP/O₂) + تثبیت زودهنگام کم‌تهاجمی شکستگی (بدون ریمینگ پرفشار) + مایع‌درمانی متعادل',
        labelEn:
          'Lung-protective O₂/PEEP + early low-pressure fracture stabilization (avoid high-pressure reaming) + euvolemic perfusion',
        rationaleFa:
          'صحیح! درمان قطعی FES حمایتی (اکسیژن/PEEP و ایوولمی) همراه با بی‌حرکتی/تثبیت زودهنگام شکستگی بدون ریمینگ پرفشار است.',
        rationaleEn:
          'Correct! Supportive oxygenation/PEEP, euvolemia, and early unreamed/external stabilization prevent further fat showering.',
      },
      {
        id: 'fes_heparin_steroid_bolus',
        isCorrect: false,
        labelFa:
          'تجویز هپارین درمانی دوز کامل برای حل‌کردن چربی + به تعویق انداختن تثبیت استخوان برای ۷ روز',
        labelEn:
          'Therapeutic IV heparin to dissolve fat globules + delay femur fixation for 7 days',
        rationaleFa:
          'خطرناک! هپارین در FES مؤثر نیست (خطر خونریزی شکستگی دوطرفه فمور) و تأخیر تثبیت ریسک آمبولی مکرر را بالا می‌برد.',
        rationaleEn:
          'Hazardous! Heparin increases bilateral femur hemorrhage without benefit, and delaying fixation worsens ongoing fat embolization.',
      },
      {
        id: 'fes_high_pressure_ream',
        isCorrect: false,
        labelFa:
          'ریمینگ داخل‌مغزی پرفشار دوطرفه هم‌زمان با دوز بالای فوروزماید',
        labelEn:
          'Immediate bilateral high-pressure medullary reaming + aggressive furosemide',
        rationaleFa:
          'ممنوع! ریمینگ پرفشار فشار داخل مدولاری را بالا برده و دوش چربی جدید به ریه می‌فرستد؛ دیورتیک هیپوولمی و انسداد مویرگی را تشدید می‌کند.',
        rationaleEn:
          'Contraindicated! High-pressure reaming spikes intramedullary pressure and drives secondary fat embolization; hypovolemia worsens sludging.',
      },
    ],
    titration: {
      modeLabelFa: 'تیتر محافظتی اکسیژن و پرفیوژن ایوولمیک (۱۲ ساعته)',
      modeLabelEn: 'Lung-Protective FiO₂ & Euvolemic Perfusion Titration (12h)',
      primaryMetricLabelFa: 'شاخص اکسیژناسیون PaO₂/FiO₂',
      primaryMetricLabelEn: 'PaO₂/FiO₂ Ratio',
      primaryMetricShort: 'P/F',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 100,
      primaryAxisMax: 380,
      primaryAxisMid: 240,
      baselinePrimaryMetric: 148,
      secondaryMetricLabelFa: 'شاخص پرفیوژن مغز و کلیرانس',
      secondaryMetricLabelEn: 'Neuro-Perfusion Index',
      secondaryMetricShort: 'Neuro',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 30,
      secondaryAxisMax: 100,
      secondaryAxisMid: 65,
      baselineSecondaryMetric: 52,
      clinicalIndexLabelFa: 'وضعیت ریوی/فمور',
      clinicalIndexLabelEn: 'Pulm/Marrow Index',
      primaryControl: {
        labelFa: 'تنظیم FiO₂ محافظتی (+ PEEP)',
        labelEn: 'Lung-Protective FiO₂ (+PEEP)',
        unit: '%',
        min: 35,
        max: 100,
        step: 5,
        initial: 45,
        targetMin: 55,
        targetMax: 75,
        optimal: 65,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'تثبیت و مایع کریستالوئید متعادل',
        labelEn: 'Euvolemic Crystalloid Flush',
        unit: 'mL/h',
        min: 50,
        max: 250,
        step: 25,
        initial: 75,
        targetMin: 125,
        targetMax: 175,
        optimal: 150,
        decimals: 0,
      },
      targetPrimaryMin: 245,
      targetPrimaryMax: 325,
      targetSecondaryMin: 78,
      targetSecondaryMax: 96,
      targetGoalFa: 'هدف: رساندن PaO₂/FiO₂ به ۲۴۵–۳۲۵ mmHg و پرفیوژن مغزی به ۷۸–۹۶٪ (FiO₂ ۵۵–۷۵٪ و مایع ۱۲۵–۱۷۵ mL/h)',
      targetGoalEn: 'Target: PaO₂/FiO₂ 245–325 mmHg & Neuro-Perfusion 78–96% (FiO₂ 55–75%, Fluid 125–175 mL/h)',
      lowPrimaryNoteFa: 'هیپوکسمی آلوئولی باقی‌مانده؛ FiO₂ را در محدوده ۵۵–۷۵٪ بالا ببرید (از هیپراکسی >۸۰٪ پرهیز کنید).',
      lowPrimaryNoteEn: 'Persistent alveolar hypoxemia; raise FiO₂ into 55–75% (avoid hyperoxic >80% atelectasis).',
      targetNoteFa: 'تعادل ایده‌آل: تبادل گاز ریوی پایدار بدون آتلکتازی جذبی و پرفیوژن ایوولمیک مغز محفوظ.',
      targetNoteEn: 'Optimal balance: gas exchange restored without absorption atelectasis and euvolemic neuro-perfusion intact.',
      highPrimaryNoteFa: 'هیپراکسی و آسیب رادیکال آزاد ریوی؛ FiO₂ را زیر ۷۵٪ نگه دارید.',
      highPrimaryNoteEn: 'Hyperoxic lung injury risk; keep FiO₂ ≤75%.',
      lowSecondaryNoteFa: 'هیپوولمی نسبی و غلظت خون باعث تشدید چسبندگی چربی و گیجی مغزی می‌شود؛ مایع را به ۱۲۵–۱۷۵ mL/h برسانید.',
      lowSecondaryNoteEn: 'Relative hypovolemia worsens fat-globule sludging & cerebral hypoperfusion; target 125–175 mL/h.',
      highSecondaryNoteFa: 'اضافه‌بار مایع ریوی (>۱۷۵ mL/h) ادم آلوئولی ناشی از ARDS چربی را تشدید می‌کند.',
      highSecondaryNoteEn: 'Hydrostatic fluid overload (>175 mL/h) worsens leaky FES pulmonary edema.',
      extraHazardNoteFa: 'گارد ایمنی: از FiO₂ بالای ۸۰٪ (آتلکتازی جذبی) و افراط/کمبود مایع (<۱۱۰ یا >۱۸۵ mL/h) پرهیز کنید.',
      extraHazardNoteEn: 'Safety guard: avoid FiO₂ >80% absorption atelectasis and fluid extremes (<110 or >185 mL/h).',
    },
    reassessmentPromptFa:
      '۳. اقدام پایش بالینی الزامی پس از تثبیت اولیه شکستگی کدام است؟',
    reassessmentPromptEn:
      '3. Select the mandatory post-stabilization bedside safeguard:',
    reassessmentOptions: [
      {
        id: 'fes_serial_abg_neuro_dvt',
        isCorrect: true,
        labelFa:
          'پایش سریالی SpO₂/ABG، وضعیت نورولوژیک و شروع پیشگیری DVT مکانیکی-دارویی پس از هموستاز فمور',
        labelEn:
          'Serial SpO₂/ABG & neuro checks + initiate mechanical/prophylactic DVT prevention once femoral bleeding stabilizes',
        rationaleFa:
          'عالی! پایش تنفسی-مغزی مداوم و پروفیلاکسی استاندارد DVT (پس از کنترل خونریزی) عوارض ثانویه را مهار می‌کند.',
        rationaleEn:
          'Excellent! Ongoing pulmonary/neuro checks and standard VTE prophylaxis prevent secondary deterioration.',
      },
      {
        id: 'fes_stop_o2_immediately',
        isCorrect: false,
        labelFa:
          'قطع فوری اکسیژن و ترخیص به بخش عادی بلافاصله پس از گچ‌گیری موقت',
        labelEn:
          'Discontinue oxygen immediately and transfer out of monitored care',
        rationaleFa:
          'خطرناک؛ اوج التهاب ریوی FES تا ۷۲ ساعت ادامه دارد و نیازمند پایش ICU/مانیتورینگ است.',
        rationaleEn:
          'Unsafe; FES inflammatory lung injury peaks over 48–72h and requires monitored care.',
      },
      {
        id: 'fes_high_dose_methylpred',
        isCorrect: false,
        labelFa:
          'تزریق پالس کورتون دوز بالا به مدت ۱۴ روز با خطر عفونت و هیپرگلیسمی',
        labelEn:
          'Routine 14-day high-dose pulse steroids despite infection and hyperglycemia risk',
        rationaleFa:
          'مناسب نیست؛ کورتون روتین در FES تثبیت‌شده جایگاه قطعی ندارد و ریسک سپسیس و تاخیر ترمیم را بالا می‌برد.',
        rationaleEn:
          'Not indicated; routine prolonged pulse steroids increase infection and impair fracture healing.',
      },
    ],
    pearlFa:
      'مروارید بالینی FES: تریاد هیپوکسمی + پتشی ملتحمه/زیربغل + گیجی ۲۴–۷۲ ساعت بعد از شکستگی استخوان بلند؛ تثبیت زودهنگام کم‌فشار + O₂/PEEP نجات‌بخش است (نه هپارین).',
    pearlEn:
      'FES Pearl: Hypoxemia + petechiae + confusion 24–72h post long-bone fracture = Fat Embolism; treat with early atraumatic fixation + O₂/PEEP, never therapeutic heparin.',
  },

  septic_arthritis_native_joint: {
    id: 'septic_arthritis_native_joint',
    code: 'OR-02',
    index: 1,
    category: 'bone_joint_infection',
    primarySystem: 'immune',
    targetAnatomyId: 'bacteria_pathogen',
    targetScale: 'micro',
    titleFa: 'آرتریت سپتیک زانوی بومی — کندرولیز حاد و سپسیس',
    titleEn: 'Native Knee Septic Arthritis — Acute Chondrolysis',
    subtitleFa: 'WBC مفصلی ۸۴k (>۹۰٪ PMN) · لاواژ فوری + ونکومایسین و سفتریاکسون',
    subtitleEn: 'Synovial WBC 84k (>90% PMN) · Urgent Washout + Vancomycin',
    patientProfileFa:
      'زن ۵۸ ساله با دیابت: تب ۳۹٫۲ درجه، زانوی راست داغ، متورم و قفل‌شده با درد شدید در حرکت غیرفعال.',
    patientProfileEn:
      '58yo diabetic female: Temp 39.2°C, hot swollen right knee locked in slight flexion with excruciating passive ROM pain.',
    clinicalSummaryFa:
      'آسپیراسیون مفصل مایع چرکی با WBC 84,000/µL و ۹۴٪ نوتروفیل نشان داد. آنزیم‌های پروتئولیتیک باکتری و PMN ظرف ۲۴–۴۸ ساعت غضروف هیالین را ذوب می‌کنند. تخلیه/شست‌وشوی فوری اتاق عمل و آنتی‌بیوتیک وریدی ضروری است.',
    clinicalSummaryEn:
      'Arthrocentesis yielded purulent fluid: WBC 84,000/µL (94% PMNs). Bacterial & PMN proteases destroy hyaline cartilage within 24–48h. Emergent surgical drainage + empiric IV antibiotics are mandatory.',
    telemetryValues: [
      {
        id: 'syn_wbc',
        labelFa: 'WBC مایع مفصلی',
        labelEn: 'Synovial WBC',
        value: '84.0',
        unit: 'k/µL',
        reference: '<0.2',
        status: 'critical',
      },
      {
        id: 'pmn_pct',
        labelFa: 'نوتروفیل مفصل',
        labelEn: 'Synovial PMN',
        value: '94',
        unit: '%',
        reference: '<25',
        status: 'critical',
      },
      {
        id: 'crp',
        labelFa: 'CRP سرم',
        labelEn: 'CRP',
        value: '218',
        unit: 'mg/L',
        reference: '<5',
        status: 'critical',
      },
      {
        id: 'temp',
        labelFa: 'دما',
        labelEn: 'Temp',
        value: '39.2',
        unit: '°C',
        reference: '36.5–37.5',
        status: 'caution',
      },
      {
        id: 'egfr',
        labelFa: 'کلیه eGFR',
        labelEn: 'eGFR',
        value: '64',
        unit: 'mL/min',
        reference: '>60',
        status: 'caution',
      },
      {
        id: 'lactate',
        labelFa: 'لاکتات مفصل/سرم',
        labelEn: 'Lactate',
        value: '3.1',
        unit: 'mmol/L',
        reference: '0.5–2.0',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      '۱. علت اصلی تخریب برق‌آسای غضروف مفصل در آرتریت سپتیک چیست؟',
    interpretationPromptEn:
      '1. What causes irreversible joint destruction within 24–48h in native septic arthritis?',
    interpretationOptions: [
      {
        id: 'pmn_protease_chondrolysis',
        isCorrect: true,
        labelFa:
          'تجمع چرک پرفشار و رهاسازی متالوپروتئینازها/الاستاز نوتروفیل‌ها و سموم استافیلوکوکی که غضروف هیالین را ذوب می‌کند',
        labelEn:
          'Pressurized purulent effusion + PMN elastase/MMP proteases & Staph toxins causing rapid irreversible chondrolysis',
        rationaleFa:
          'دقیق! تخلیه نشدن سریع چرک، فشار داخل مفصل و هضم آنزیمی غضروف را در کمتر از ۴۸ ساعت غیرقابل برگشت می‌کند.',
        rationaleEn:
          'Exact! Without urgent decompression/washout, proteolytic enzymes and tamponade destroy articular cartilage rapidly.',
      },
      {
        id: 'gout_crystals_only',
        isCorrect: false,
        labelFa:
          'رسوب خالص کریستال‌های اورات بدون عفونت و بدون نیاز به تخلیه',
        labelEn:
          'Pure gout crystal flare requiring intra-articular steroid without drainage',
        rationaleFa:
          'خطرناک! با WBC 84k و ۹۴٪ PMN و تب ۳۹٫۲ درجه، تا رد کامل عفونت هرگز استروئید مفصلی نزنید.',
        rationaleEn:
          'Dangerous! WBC 84k with 94% PMNs and fever is septic arthritis until proven otherwise—intra-articular steroid is catastrophic.',
      },
      {
        id: 'osteoarthritis_wear',
        isCorrect: false,
        labelFa:
          'ساییدگی مزمن استئوآرتریت ناشی از دیابت',
        labelEn:
          'Chronic mechanical osteoarthritis flare',
        rationaleFa:
          'نادرست؛ استئوآرتریت مایع چرکی ۸۴ هزار و ۹۴٪ PMN و تب سیستمیک ایجاد نمی‌کند.',
        rationaleEn:
          'Incorrect; osteoarthritis presents with non-inflammatory fluid (<2k WBC), not purulent 84k PMN effusion.',
      },
    ],
    strategyPromptFa:
      '۲. استاندارد طلایی درمان اورژانسی این زانوی سپتیک کدام است؟',
    strategyPromptEn:
      '2. Choose the immediate gold-standard surgical and antimicrobial plan:',
    strategyOptions: [
      {
        id: 'arthroscopic_washout_vanc_ceftriaxone',
        isCorrect: true,
        labelFa:
          'لاواژ/آرتروسکوپی فوری اتاق عمل (پس از کشت خون و مفصل) + ونکومایسین و سفتریاکسون وریدی',
        labelEn:
          'Emergent arthroscopic washout/drainage + empiric IV Vancomycin + Ceftriaxone (after synovial & blood cultures)',
        rationaleFa:
          'صحیح! کنترل منبع جراحی (لاواژ) + پوشش هم‌زمان MRSA و گرم‌منفی‌ها غضروف را نجات می‌دهد.',
        rationaleEn:
          'Correct! Surgical source control plus MRSA + Gram-negative coverage halts chondrolysis and bacteremia.',
      },
      {
        id: 'steroid_plus_oral_abx',
        isCorrect: false,
        labelFa:
          'تزریق تریامسینولون داخل مفصل برای کاهش درد + آنتی‌بیوتیک خوراکی سرپایی',
        labelEn:
          'Intra-articular triamcinolone injection + outpatient oral cephalexin',
        rationaleFa:
          'فاجعه بالینی! کورتون مفصلی تکثیر باکتری و تخریب کامل مفصل و شوک سپتیک را رقم می‌زند.',
        rationaleEn:
          'Clinical catastrophe! Intra-articular steroids accelerate septic chondrolysis and systemic sepsis.',
      },
      {
        id: 'delay_drainage_48h',
        isCorrect: false,
        labelFa:
          'شروع آنتی‌بیوتیک خفیف بدون تخلیه مفصل و ارزیابی مجدد ۷۲ ساعت بعد',
        labelEn:
          'Watchful waiting with antibiotics alone and reassess drainage in 72h',
        rationaleFa:
          'نادرست؛ آنتی‌بیوتیک بدون تخلیه مکانیکی چرک نمی‌تواند آنزیم‌های تخریب‌گر غضروف را پاک کند.',
        rationaleEn:
          'Incorrect; antibiotics alone cannot clear proteolytic pus; delayed washout causes permanent joint destruction.',
      },
    ],
    titration: {
      modeLabelFa: 'تیتر پاک‌سازی چرک مفصلی و AUC₂₄/MIC ونکومایسین (۱۲ ساعته)',
      modeLabelEn: 'Arthroscopic Lavage & Vancomycin AUC₂₄/MIC Titration (12h)',
      primaryMetricLabelFa: 'بار التهابی مایع مفصلی',
      primaryMetricLabelEn: 'Synovial WBC Burden',
      primaryMetricShort: 'SynWBC',
      primaryMetricUnit: 'k/µL',
      primaryMetricDecimals: 1,
      primaryAxisMin: 0,
      primaryAxisMax: 95,
      primaryAxisMid: 45,
      baselinePrimaryMetric: 84,
      secondaryMetricLabelFa: 'شاخص حفظ غضروف و کلیه',
      secondaryMetricLabelEn: 'Cartilage & Renal Index',
      secondaryMetricShort: 'Joint',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 25,
      secondaryAxisMax: 100,
      secondaryAxisMid: 62,
      baselineSecondaryMetric: 46,
      clinicalIndexLabelFa: 'پاک‌سازی / سمیت کلیوی',
      clinicalIndexLabelEn: 'Washout / Renal Index',
      primaryControl: {
        labelFa: 'شدت لاواژ و درناژ مفصل',
        labelEn: 'Arthroscopic Washout Efficacy',
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        initial: 25,
        targetMin: 75,
        targetMax: 95,
        optimal: 85,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'هدف AUC₂₄/MIC ونکومایسین',
        labelEn: 'Vancomycin AUC₂₄/MIC',
        unit: 'AUC',
        min: 200,
        max: 750,
        step: 25,
        initial: 250,
        targetMin: 425,
        targetMax: 550,
        optimal: 475,
        decimals: 0,
      },
      targetPrimaryMin: 2,
      targetPrimaryMax: 20,
      targetSecondaryMin: 76,
      targetSecondaryMax: 96,
      targetGoalFa: 'هدف: کاهش WBC مفصلی به ۲–۲۰ k/µL و شاخص غضروف/کلیه ۷۶–۹۶٪ (لاواژ ۷۵–۹۵٪ و AUC ۴۲۵–۵۵۰)',
      targetGoalEn: 'Target: Synovial WBC 2–20 k/µL & Joint/Renal 76–96% (Washout 75–95%, Vanc AUC 425–550)',
      lowPrimaryNoteFa: 'مفصل بیش از حد شسته شد یا دوز بیش از سقف است.',
      lowPrimaryNoteEn: 'Excessive lavage pressure or supratherapeutic washout.',
      targetNoteFa: 'عالی! چرک و پروتئازهای مفصل پاک شده و ونکومایسین در پنجره ایمن بدون سمیت کلیوی قرار دارد.',
      targetNoteEn: 'Optimal! Proteolytic pus cleared and Vancomycin AUC sits cleanly inside the nephro-safe window.',
      highPrimaryNoteFa: 'تخلیه ناکافی! چرک مفصلی (>۲۰ k/µL) همچنان در حال تخریب غضروف است؛ لاواژ را به ۷۵–۹۵٪ برسانید.',
      highPrimaryNoteEn: 'Inadequate source control (>20 k/µL)! Increase washout to 75–95% to halt chondrolysis.',
      lowSecondaryNoteFa: 'خطر غضروف/کلیه: یا لاواژ ناکافی است (<۷۵٪) یا ونکومایسین (>۵۷۵ AUC) سبب AKI شده است.',
      lowSecondaryNoteEn: 'Joint/renal hazard: either incomplete washout (<75%) or Vancomycin AKI (>575 AUC).',
      highSecondaryNoteFa: 'شاخص محافظت در سقف فیزیولوژیک.',
      highSecondaryNoteEn: 'Protection index at ceiling.',
      extraHazardNoteFa: 'گارد ایمنی: AUC ونکومایسین باید بین ۴۲۵–۵۵۰ باشد تا هم MRSA سرکوب شود و هم کلیه از AKI در امان بماند.',
      extraHazardNoteEn: 'Safety guard: keep Vancomycin AUC 425–550 to avoid underdosing (<375) or nephrotoxic AKI (>575).',
    },
    reassessmentPromptFa:
      '۳. اقدام کلیدی پیگیری و توان‌بخشی پس از لاواژ زانو کدام است؟',
    reassessmentPromptEn:
      '3. Select the mandatory post-washout bedside follow-up:',
    reassessmentOptions: [
      {
        id: 'septic_culture_deescalate_rom',
        isCorrect: true,
        labelFa:
          'تعدیل آنتی‌بیوتیک طبق آنتی‌بیوگرام، پایش روزانه Cr/AUC و شروع فیزیوتراپی حرکت تدریجی پس از کنترل درد',
        labelEn:
          'Narrow antibiotics per synovial culture, monitor daily Cr/AUC, and start early gentle ROM once pain/swelling recede',
        rationaleFa:
          'عالی! د-اسکالیشن آنتی‌بیوتیک، پایش کلیوی و حرکت کنترل‌شده از خشکی مفصل و سمیت دارویی جلوگیری می‌کند.',
        rationaleEn:
          'Excellent! Culture-guided de-escalation, renal tracking, and early gentle ROM preserve long-term knee function.',
      },
      {
        id: 'septic_cast_6_weeks',
        isCorrect: false,
        labelFa:
          'گچ‌گیری کامل بی‌حرکت به مدت ۶ هفته و قطع بررسی کشت مایع مفصل',
        labelEn:
          'Rigid full-leg casting for 6 weeks and discard synovial culture results',
        rationaleFa:
          'نادرست؛ بی‌حرکتی طولانی چسبندگی مفصل ایجاد می‌کند و نادیده‌گرفتن کشت مانع درمان دقیق است.',
        rationaleEn:
          'Incorrect; prolonged rigid immobilization causes arthrofibrosis and ignoring cultures risks treatment failure.',
      },
      {
        id: 'septic_stop_abx_48h',
        isCorrect: false,
        labelFa:
          'قطع کامل آنتی‌بیوتیک ظرف ۴۸ ساعت پس از کاهش تب',
        labelEn:
          'Stop all antibiotics at 48 hours as soon as fever defervesces',
        rationaleFa:
          'خطرناک؛ آرتریت سپتیک نیازمند دوره کامل آنتی‌بیوتیک (معمولاً ۲–۴ هفته) برای جلوگیری از عود است.',
        rationaleEn:
          'Hazardous; septic arthritis requires a full 2–4 week antimicrobial course to eradicate synovial infection.',
      },
    ],
    pearlFa:
      'مروارید بالینی آرتریت سپتیک: تا رد عفونت مفصلی هرگز کورتون داخل مفصل تزریق نکنید؛ لاواژ فوری + ونکومایسین با پایش AUC غضروف هیالین و کلیه را هم‌زمان نجات می‌دهد.',
    pearlEn:
      'Septic Arthritis Pearl: Never inject intra-articular steroids before ruling out sepsis; emergent washout + AUC-guided Vancomycin saves both hyaline cartilage and kidneys.',
  },

  cauda_equina_epidural_abscess: {
    id: 'cauda_equina_epidural_abscess',
    code: 'OR-03',
    index: 2,
    category: 'acute_spine_compression',
    primarySystem: 'skeletal',
    targetAnatomyId: 'spine',
    targetScale: 'macro',
    titleFa: 'سندرم دم‌اسب (CES) و آبسه اپیدورال نخاعی',
    titleEn: 'Cauda Equina Syndrome (CES) & Epidural Abscess',
    subtitleFa: 'بی‌حسی زینی + PVR ۷۸۰ mL · لامینکتومی زیر ۲۴h + پرفیوژن نخاع',
    subtitleEn: 'Saddle Anesthesia + PVR 780 mL · <24h Laminectomy + Cord MAP',
    patientProfileFa:
      'مرد ۴۷ ساله با کمردرد تب‌دار، ضعف دوطرفه ساق، بی‌حسی ناحیه زینی، شلی اسفنکتر و PVR ۷۸۰ mL.',
    patientProfileEn:
      '47yo male with febrile back pain, bilateral leg weakness, saddle anesthesia, lax anal tone & post-void residual 780 mL.',
    clinicalSummaryFa:
      'MRI اورژانسی تجمع اپیدورال L3–L5 با فشردگی شدید ریشه‌های دم‌اسب را نشان می‌دهد. تأخیر جراحی بیش از ۲۴–۴۸ ساعت منجر به فلج دائمی مثانه و پا می‌شود؛ افت MAP نیز ایسکمی ریشه‌های فشرده را تشدید می‌کند.',
    clinicalSummaryEn:
      'Emergent MRI shows L3–L5 epidural collection severely compressing the cauda equina. Decompression delayed >24–48h causes permanent sphincter/motor loss; hypotension worsens root ischemia.',
    telemetryValues: [
      {
        id: 'pvr',
        labelFa: 'باقیمانده ادراری PVR',
        labelEn: 'Bladder PVR',
        value: '780',
        unit: 'mL',
        reference: '<100',
        status: 'critical',
      },
      {
        id: 'saddle',
        labelFa: 'حس زینی / اسفنکتر',
        labelEn: 'Saddle / Tone',
        value: 'Absent',
        unit: '',
        reference: 'Intact',
        status: 'critical',
      },
      {
        id: 'map',
        labelFa: 'فشار متوسط MAP',
        labelEn: 'MAP',
        value: '62',
        unit: 'mmHg',
        reference: '80–95',
        status: 'critical',
      },
      {
        id: 'wbc',
        labelFa: 'WBC خون',
        labelEn: 'WBC',
        value: '19.4',
        unit: 'k/µL',
        reference: '4.5–11',
        status: 'caution',
      },
      {
        id: 'esr',
        labelFa: 'ESR',
        labelEn: 'ESR',
        value: '92',
        unit: 'mm/h',
        reference: '<20',
        status: 'caution',
      },
      {
        id: 'motor',
        labelFa: 'قدرت L4–S1',
        labelEn: 'Motor L4–S1',
        value: '2/5',
        unit: 'bilat',
        reference: '5/5',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      '۱. کدام نشانه افتراقی وضعیت این بیمار را به یک اورژانس مطلق جراحی ستون فقرات تبدیل کرده است؟',
    interpretationPromptEn:
      '1. Which hallmark findings define surgical Cauda Equina Syndrome requiring immediate decompression?',
    interpretationOptions: [
      {
        id: 'ces_red_flags',
        isCorrect: true,
        labelFa:
          'تریاد بی‌حسی زینی، اختلال اسفنکتر/احتباس ادراری (PVR ۷۸۰) و ضعف حاد دوطرفه اندام تحتانی ناشی از فشار ریشه‌های S2–S4',
        labelEn:
          'Saddle anesthesia + urinary retention (PVR 780 mL)/sphincter laxity + acute bilateral deficits compressing S2–S4 roots',
        rationaleFa:
          'دقیق! احتباس ادراری همراه با بی‌حسی زینی و ضعف پیشرونده، فشار حاد بر ریشه‌های دم‌اسب را نشان می‌دهد.',
        rationaleEn:
          'Correct! Overflow urinary retention, saddle numbness, and bilateral root deficits indicate acute S2–S4 cauda equina compression.',
      },
      {
        id: 'ces_mechanical_strain',
        isCorrect: false,
        labelFa:
          'گرفتگی عضلانی ساده کمر بدون درگیری ریشه‌های ساکرال',
        labelEn:
          'Simple lumbar paraspinal strain without sacral root compromise',
        rationaleFa:
          'خطرناک! بی‌حسی زینی و PVR ۷۸۰ میلی‌لیتر هرگز با اسپاسم ساده عضلانی توجیه نمی‌شود.',
        rationaleEn:
          'Dangerous! Saddle anesthesia and 780 mL urinary retention cannot be explained by mechanical muscle strain.',
      },
      {
        id: 'ces_peripheral_neuropathy',
        isCorrect: false,
        labelFa:
          'پلی‌نوروپاتی مزمن دیابتی با سیر چندساله',
        labelEn:
          'Chronic symmetric diabetic polyneuropathy',
        rationaleFa:
          'نادرست؛ نوروپاتی دیابتی تب، کمردرد کانونی و احتباس حاد اسفنکتری با جمع‌شدگی اپیدورال ایجاد نمی‌کند.',
        rationaleEn:
          'Incorrect; chronic neuropathy does not cause febrile focal spine pain and acute epidural compression.',
      },
    ],
    strategyPromptFa:
      '۲. اقدام نجات‌بخش فوری برای حفظ کنترل مثانه و عملکرد عصبی کدام است؟',
    strategyPromptEn:
      '2. Choose the immediate spine-salvage intervention:',
    strategyOptions: [
      {
        id: 'ces_emergent_laminectomy_abx_map',
        isCorrect: true,
        labelFa:
          'لامینکتومی و دکمپرشن فوری (<۲۴h) + آنتی‌بیوتیک وسیع‌الطیف (ونکومایسین + سفپیم) + حفظ MAP 80–95 mmHg',
        labelEn:
          'Emergent surgical laminectomy/evacuation (<24h) + IV Vancomycin + Cefepime + maintain spinal perfusion MAP 80–95 mmHg',
        rationaleFa:
          'عالی! رفع فشار مکانیکی زودهنگام زیر ۲۴ ساعت همراه با پوشش اپیدورال و حفظ پرفیوژن نخاع بهترین شانس بهبود اسفنکتر را می‌دهد.',
        rationaleEn:
          'Spot-on! Decompression <24h paired with broad epidural antimicrobials and MAP support maximizes sacral root recovery.',
      },
      {
        id: 'ces_outpatient_mri_steroids',
        isCorrect: false,
        labelFa:
          'ترخیص با مسکن خوراکی، دگزامتازون تک‌درمانی و نوبت MRI سرپایی برای ۳ روز آینده',
        labelEn:
          'Discharge with oral NSAIDs/steroids and schedule outpatient MRI in 72h',
        rationaleFa:
          'فاجعه پزشکی! هر ساعت تأخیر پس از ۲۴–۴۸ ساعت ریسک مثانه نوروژنیک دائمی و پاراپلژی را قطعی می‌کند.',
        rationaleEn:
          'Malpractice-level hazard! Delaying decompression beyond 24–48h locks in permanent bladder and motor paralysis.',
      },
      {
        id: 'ces_lumbar_puncture_first',
        isCorrect: false,
        labelFa:
          'انجام پونکسیون کمری (LP) در محل آبسه L4–L5 پیش از مشاوره جراحی اعصاب',
        labelEn:
          'Perform lumbar puncture directly through L4–L5 before neurosurgical consultation',
        rationaleFa:
          'ممنوع! عبور سوزن از آبسه اپیدورال می‌تواند عفونت را به فضای ساب‌آراکنوئید (مننژیت چرکی) منتقل کند.',
        rationaleEn:
          'Contraindicated! Needling through a lumbar epidural abscess risks seeding purulent meningitis.',
      },
    ],
    titration: {
      modeLabelFa: 'تیتر زمان‌بندی جراحی دکمپرشن و فشار پرفیوژن نخاع (۱۲ ساعته)',
      modeLabelEn: 'Decompression Timing & Spinal Perfusion MAP Titration (12h)',
      primaryMetricLabelFa: 'شانس بازیابی ریشه ساکرال و مثانه',
      primaryMetricLabelEn: 'Sacral & Bladder Recovery',
      primaryMetricShort: 'Sacral',
      primaryMetricUnit: '%',
      primaryMetricDecimals: 0,
      primaryAxisMin: 15,
      primaryAxisMax: 100,
      primaryAxisMid: 55,
      baselinePrimaryMetric: 28,
      secondaryMetricLabelFa: 'شاخص پرفیوژن دم‌اسب',
      secondaryMetricLabelEn: 'Cauda Perfusion Index',
      secondaryMetricShort: 'Perf',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 30,
      secondaryAxisMax: 100,
      secondaryAxisMid: 65,
      baselineSecondaryMetric: 45,
      clinicalIndexLabelFa: 'پنجره دکمپرشن / MAP',
      clinicalIndexLabelEn: 'Decompression / MAP',
      primaryControl: {
        labelFa: 'زمان تا لامینکتومی فوری',
        labelEn: 'Door-to-Laminectomy Time',
        unit: 'h',
        min: 2,
        max: 48,
        step: 2,
        initial: 32,
        targetMin: 4,
        targetMax: 18,
        optimal: 8,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'تنظیم فشار پرفیوژن نخاع (MAP)',
        labelEn: 'Spinal Perfusion MAP',
        unit: 'mmHg',
        min: 55,
        max: 115,
        step: 5,
        initial: 60,
        targetMin: 80,
        targetMax: 95,
        optimal: 85,
        decimals: 0,
      },
      targetPrimaryMin: 76,
      targetPrimaryMax: 96,
      targetSecondaryMin: 78,
      targetSecondaryMax: 96,
      targetGoalFa: 'هدف: بازیابی ساکرال ۷۶–۹۶٪ و پرفیوژن ۷۸–۹۶٪ با جراحی زیر ۴–۱۸h و MAP ۸۰–۹۵ mmHg',
      targetGoalEn: 'Target: Sacral Recovery 76–96% & Perfusion 78–96% via <18h surgery & MAP 80–95 mmHg',
      lowPrimaryNoteFa: 'تأخیر جراحی (>۱۸h) یا افت MAP سبب آسیب ایسکمیک ماندگار به ریشه‌های مثانه شده است؛ زمان جراحی را زیر ۱۸ ساعت بیاورید.',
      lowPrimaryNoteEn: 'Surgical delay (>18h) or low MAP threatens permanent bladder paralysis; expedite decompression ≤18h.',
      targetNoteFa: 'بهینه! دکمپرشن زودهنگام و MAP متعادل بدون خونریزی بستر اپیدورال، ریشه‌های S2–S4 را نجات داد.',
      targetNoteEn: 'Optimal! Early decompression with balanced MAP rescues S2–S4 roots without epidural re-bleeding.',
      highPrimaryNoteFa: 'پاسخ در سقف بهبودی قرار دارد.',
      highPrimaryNoteEn: 'Recovery at upper physiological ceiling.',
      lowSecondaryNoteFa: 'پرفیوژن ناکافی (<۸۰ mmHg) یا فشار بیش از حد (>۹۵ mmHg با خطر هماتوم اپیدورال) ریشه‌ها را تهدید می‌کند.',
      lowSecondaryNoteEn: 'Cord ischemia (<80 mmHg) or epidural re-bleed risk (>95 mmHg) compromises root perfusion.',
      highSecondaryNoteFa: 'پرفیوژن در سقف مطلوب.',
      highSecondaryNoteEn: 'Perfusion at ceiling.',
      extraHazardNoteFa: 'گارد ایمنی: زمان دکمپرشن باید ۴–۱۸h و MAP در ۸۰–۹۵ mmHg بماند (MAP >98 خطر هماتوم پس‌ازلامینکتومی دارد).',
      extraHazardNoteEn: 'Safety guard: keep decompression 4–18h and MAP 80–95 mmHg (MAP >98 risks post-laminectomy epidural hematoma).',
    },
    reassessmentPromptFa:
      '۳. پایش الزامی پس از دکمپرشن فوری در بخش مراقبت ویژه چیست؟',
    reassessmentPromptEn:
      '3. Select the mandatory post-laminectomy bedside check:',
    reassessmentOptions: [
      {
        id: 'ces_foley_pvr_neuro_check',
        isCorrect: true,
        labelFa:
          'سوندگذاری تخلیه مثانه، معاینه ساعتی قدرت حرکتی/حس زینی (هشدار هماتوم اپیدورال) و تکمیل آنتی‌بیوتیک طبق کشت چرک',
        labelEn:
          'Bladder decompression/PVR tracking, hourly neuro/saddle checks (epidural hematoma watch) & culture-guided IV antibiotics',
        rationaleFa:
          'دقیق! بدتر شدن ناگهانی ضعف پس از عمل نشانه هماتوم اپیدورال است که نیاز به بازگشت فوری به اتاق عمل دارد.',
        rationaleEn:
          'Exact! Any acute post-op motor decline signals compressive epidural hematoma requiring immediate re-exploration.',
      },
      {
        id: 'ces_clamp_foley_immediately',
        isCorrect: false,
        labelFa:
          'کشیدن فوری سوند و تشویق به پرشدن مثانه بالای ۱۰۰۰ میلی‌لیتر بدون کنترل PVR',
        labelEn:
          'Remove catheter immediately and allow >1,000 mL bladder distension',
        rationaleFa:
          'خطرناک؛ اتساع بیش از حد مثانه به دترسور آسیب دائمی می‌زند.',
        rationaleEn:
          'Harmful; severe bladder overdistension causes irreversible detrusor myogenic injury.',
      },
      {
        id: 'ces_high_dose_anticoag',
        isCorrect: false,
        labelFa:
          'شروع هپارین درمانی کامل ۲ ساعت بعد از لامینکتومی ستون فقرات',
        labelEn:
          'Start full-dose therapeutic IV heparin 2 hours post laminectomy',
        rationaleFa:
          'ممنوع؛ ضدانعقاد درمانی بلافاصله پس از جراحی ستون فقرات باعث هماتوم اپیدورال فلج‌کننده می‌شود.',
        rationaleEn:
          'Contraindicated; early full anticoagulation after laminectomy precipitates catastrophic epidural hematoma.',
      },
    ],
    pearlFa:
      'مروارید بالینی CES: «کمردرد + بی‌حسی زینی + PVR بالا = لامینکتومی اورژانسی زیر ۲۴h»؛ هرگز LP از روی آبسه نزنید و MAP را برای نجات ریشه‌های ساکرال ۸۰–۹۵ نگه دارید.',
    pearlEn:
      'CES Pearl: Back pain + saddle numbness + high PVR = emergent <24h laminectomy; never LP through an abscess and defend MAP 80–95 mmHg.',
  },

  open_fracture_gustilo_iiib: {
    id: 'open_fracture_gustilo_iiib',
    code: 'OR-04',
    index: 3,
    category: 'open_fracture_salvage',
    primarySystem: 'skeletal',
    targetAnatomyId: 'osteoblast',
    targetScale: 'micro',
    titleFa: 'شکستگی باز تیبا (گاستیلو IIIB) — آلودگی خاکی',
    titleEn: 'Gustilo Type IIIB Open Tibia Fracture — Soil Contamination',
    subtitleFa: 'استخوان اکسپوز + خاک مزرعه · آنتی‌بیوتیک <۶۰m + شست‌وشوی کم‌فشار',
    subtitleEn: 'Exposed Bone + Farm Soil · <60m Abx + Low-Pressure Lavage',
    patientProfileFa:
      'کشاورز ۳۹ ساله، ترومای کشاورزی با ساق پای باز، جداشدگی پریوست استخوان تیبا و آلودگی خاکی شدید.',
    patientProfileEn:
      '39yo farmer after agricultural trauma: 12cm open tibia wound, periosteal stripping, exposed bone & heavy farm soil contamination.',
    clinicalSummaryFa:
      'در شکستگی گاستیلو IIIB فقدان پوشش بافت نرم و آلودگی خاکی خطر استئومیلیت مزمن و گانگرن گازی کلستریدیال را به شدت بالا می‌برد. آنتی‌بیوتیک وریدی زیر ۱ ساعت، پروفیلاکسی کزاز، شست‌وشوی کم‌فشار با حجم بالا و پرهیز از بستن اولیه زخم ضروری است.',
    clinicalSummaryEn:
      'Gustilo IIIB periosteal stripping plus farm soil carries massive osteomyelitis and Clostridial gas-gangrene risk. Golden-hour IV antibiotics, tetanus prophylaxis, high-volume low-pressure irrigation, and delayed closure are essential.',
    telemetryValues: [
      {
        id: 'gustilo_grade',
        labelFa: 'طبقه‌بندی زخم',
        labelEn: 'Gustilo Grade',
        value: 'IIIB',
        unit: '12 cm',
        reference: 'Closed',
        status: 'critical',
      },
      {
        id: 'abx_delay',
        labelFa: 'زمان از حادثه',
        labelEn: 'Injury Time',
        value: '45',
        unit: 'min',
        reference: '<60 min',
        status: 'caution',
      },
      {
        id: 'pedal_pulse',
        labelFa: 'نبض دیستال / ABI',
        labelEn: 'Distal ABI',
        value: '0.96',
        unit: '',
        reference: '>0.90',
        status: 'normal',
      },
      {
        id: 'wbc',
        labelFa: 'WBC',
        labelEn: 'WBC',
        value: '14.8',
        unit: 'k/µL',
        reference: '4.5–11',
        status: 'caution',
      },
      {
        id: 'ck',
        labelFa: 'کراتین‌کیناز CK',
        labelEn: 'Serum CK',
        value: '2,850',
        unit: 'U/L',
        reference: '<200',
        status: 'caution',
      },
      {
        id: 'cr',
        labelFa: 'کراتینین پایه',
        labelEn: 'Creatinine',
        value: '1.0',
        unit: 'mg/dL',
        reference: '0.7–1.2',
        status: 'normal',
      },
    ],
    interpretationPromptFa:
      '۱. چرا گاستیلو IIIB با آلودگی مزرعه نیازمند پروتکل خاص پوشش میکروبی و حفظ پریوست است؟',
    interpretationPromptEn:
      '1. Why does farm-soil Gustilo IIIB require broad anaerobic/Gram-negative coverage and low-pressure lavage?',
    interpretationOptions: [
      {
        id: 'iiib_periosteal_clostridium',
        isCorrect: true,
        labelFa:
          'جداشدگی پریوست خون‌رسانی استئوبلاست‌های سطحی را کاهش داده و خاک مزرعه خطر کلستریدیوم، گرم‌منفی‌ها و کزاز را ایجاد می‌کند',
        labelEn:
          'Periosteal stripping impairs cortical osteoblast perfusion while farm soil risks Clostridial myonecrosis, Gram-negatives & tetanus',
        rationaleFa:
          'دقیق! در آسیب IIIB استخوان بدون پوشش بافت نرم است و شست‌وشوی پرفشار باکتری‌ها را به عمق کانال مدولاری می‌راند.',
        rationaleEn:
          'Spot-on! Exposed devascularized cortex is vulnerable to deep seeding; low-pressure lavage preserves osteoblasts while clearing soil.',
      },
      {
        id: 'iiib_clean_skin_flora_only',
        isCorrect: false,
        labelFa:
          'فقط فلور پوستی سطحی وجود دارد و بستن فوری پوست بهترین محافظ استخوان است',
        labelEn:
          'Only clean skin flora is present; immediate primary skin closure protects bone',
        rationaleFa:
          'فاجعه بالینی! بستن اولیه زخم آلوده به خاک شرایط بی‌هوازی برای گانگرن گازی کلستریدیال ایجاد می‌کند.',
        rationaleEn:
          'Hazardous! Primary closure over farm-contaminated tissue creates anaerobic conditions for Clostridial gas gangrene.',
      },
      {
        id: 'iiib_no_abx_needed',
        isCorrect: false,
        labelFa:
          'آنتی‌بیوتیک باید تا آماده شدن کشت ۷۲ ساعته به تأخیر بیفتد',
        labelEn:
          'Hold antibiotics until 72h wound culture results return',
        rationaleFa:
          'نادرست؛ تأخیر آنتی‌بیوتیک بیش از ۱–۳ ساعت نرخ استئومیلیت و قطع عضو را به شدت بالا می‌برد.',
        rationaleEn:
          'Incorrect; delaying IV antibiotics past 60 minutes sharply increases deep osteomyelitis and nonunion.',
      },
    ],
    strategyPromptFa:
      '۲. بسته طلایی نجات اندام در ساعت اول (Golden Hour) کدام است؟',
    strategyPromptEn:
      '2. Select the golden-hour Gustilo IIIB limb-salvage bundle:',
    strategyOptions: [
      {
        id: 'iiib_cefazolin_gent_pen_tetanus_low_lavage',
        isCorrect: true,
        labelFa:
          'سفازولین + جنتامایسین + پنی‌سیلین G (خاک مزرعه) + کزاز (<۶۰m) + شست‌وشوی کم‌فشار + اکسترنال فیکساتور و پوشش موقت VAC',
        labelEn:
          'IV Cefazolin + Gentamicin + Penicillin G (farm soil) + tetanus (<60m), low-pressure NS lavage, external fixation & VAC (no closure)',
        rationaleFa:
          'صحیح! پوشش سه‌گانه آلودگی کشاورزی، شست‌وشوی کم‌فشار (FLOW trial) و فیکساسیون خارجی بدون بستن اولیه، استاندارد طلایی است.',
        rationaleEn:
          'Correct! Agricultural triple-coverage, low-pressure irrigation (FLOW evidence), external fixation, and VAC prevent gas gangrene.',
      },
      {
        id: 'iiib_high_pressure_pulsatile_close',
        isCorrect: false,
        labelFa:
          'لاواژ پرفشار پالسی و بخیه بستن کامل زخم با گچ‌گیری بسته',
        labelEn:
          'High-pressure pulsatile lavage + tight primary suture closure under full cast',
        rationaleFa:
          'ممنوع! شست‌وشوی پرفشار استئوبلاست‌ها را تخریب و باکتری را به مغز استخوان تزریق می‌کند؛ بخیه نیز سپسیس بی‌هوازی می‌آورد.',
        rationaleEn:
          'Contraindicated! High-pressure lavage drives bacteria into the medullary canal and damages osteoblasts; closure traps anaerobes.',
      },
      {
        id: 'iiib_oral_cipro_only',
        isCorrect: false,
        labelFa:
          'سیپروفلوکساسین خوراکی بدون کزاز و بدون دبریدمان اتاق عمل',
        labelEn:
          'Oral ciprofloxacin alone without tetanus prophylaxis or surgical debridement',
        rationaleFa:
          'ناقص و پرخطر؛ شکستگی IIIB بدون دبریدمان و آنتی‌بیوتیک وریدی فوری منجر به استئومیلیت شدید می‌شود.',
        rationaleEn:
          'Inadequate; IIIB open fractures demand urgent operative debridement, tetanus update, and IV coverage.',
      },
    ],
    titration: {
      modeLabelFa: 'تیتر شست‌وشوی کم‌فشار و پوشش آنتی‌بیوتیکی ایمن (۱۲ ساعته)',
      modeLabelEn: 'Low-Pressure Lavage & Triple Antimicrobial Titration (12h)',
      primaryMetricLabelFa: 'زیست‌پذیری استئوبلاست و بافت نرم',
      primaryMetricLabelEn: 'Osteoblast & Tissue Viability',
      primaryMetricShort: 'Viab',
      primaryMetricUnit: '%',
      primaryMetricDecimals: 0,
      primaryAxisMin: 25,
      primaryAxisMax: 100,
      primaryAxisMid: 62,
      baselinePrimaryMetric: 44,
      secondaryMetricLabelFa: 'ریسک استئومیلیت / جوش‌نخوردن',
      secondaryMetricLabelEn: 'Deep Infection / Nonunion Risk',
      secondaryMetricShort: 'InfRisk',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 0,
      secondaryAxisMax: 65,
      secondaryAxisMid: 32,
      baselineSecondaryMetric: 52,
      clinicalIndexLabelFa: 'بافت استخوان / ریسک کلیه',
      clinicalIndexLabelEn: 'Marrow / Renal Safety',
      primaryControl: {
        labelFa: 'شست‌وشوی کم‌فشار و دبریدمان',
        labelEn: 'Low-Pressure Lavage & Debridement',
        unit: '%',
        min: 10,
        max: 100,
        step: 5,
        initial: 25,
        targetMin: 75,
        targetMax: 90,
        optimal: 85,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'پوشش IV (سفازولین/جنتامایسین/پنی‌سیلین)',
        labelEn: 'IV Abx + Tetanus Bundle',
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        initial: 20,
        targetMin: 75,
        targetMax: 90,
        optimal: 85,
        decimals: 0,
      },
      targetPrimaryMin: 78,
      targetPrimaryMax: 96,
      targetSecondaryMin: 4,
      targetSecondaryMax: 18,
      targetGoalFa: 'هدف: زیست‌پذیری استئوبلاست ۷۸–۹۶٪ و ریسک عفونت ۴–۱۸٪ (لاواژ کم‌فشار ۷۵–۹۰٪ و آنتی‌بیوتیک ۷۵–۹۰٪)',
      targetGoalEn: 'Target: Osteoblast Viability 78–96% & Infection Risk 4–18% (Lavage 75–90%, Abx 75–90%)',
      lowPrimaryNoteFa: 'دبریدمان ناکافی یا فشار شست‌وشوی بیش از ۹۰٪ (آسیب استئوبلاست‌ها) زیست‌پذیری را کاهش داده است.',
      lowPrimaryNoteEn: 'Incomplete debridement (<75%) or excessive pulsatile pressure (>90%) compromises osteoblast viability.',
      targetNoteFa: 'عالی! بافت نکروتیک با فشار ملایم پاک شد، استئوبلاست‌ها حفظ شدند و ریسک عفونت عمقی مهار گردید.',
      targetNoteEn: 'Optimal! Gentle lavage preserved cortical osteoblasts while triple IV prophylaxis suppressed deep infection.',
      highPrimaryNoteFa: 'زیست‌پذیری در سقف ایمن.',
      highPrimaryNoteEn: 'Viability at ceiling.',
      lowSecondaryNoteFa: 'ریسک عفونت در حداقل ایمن.',
      lowSecondaryNoteEn: 'Infection risk minimized.',
      highSecondaryNoteFa: 'ریسک استئومیلیت (>۱۸٪): شست‌وشوی کم‌فشار را ۷۵–۹۰٪ نگه دارید (بالای ۹۲٪ باکتری را به کانال مدولاری می‌راند).',
      highSecondaryNoteEn: 'High osteomyelitis risk (>18%): keep lavage 75–90% (>92% pulsatile jet seeds bacteria deeper) & Abx 75–90%.',
      extraHazardNoteFa: 'گارد ایمنی: از فشار بیش از ۹۲٪ (کاشت مدولاری باکتری) و دوز >۹۲٪ آمینوگلیکوزید (سمیت کلیوی) پرهیز کنید.',
      extraHazardNoteEn: 'Safety guard: avoid >92% high-pressure medullary seeding and >92% aminoglycoside nephrotoxicity.',
    },
    reassessmentPromptFa:
      '۳. برنامه جراحی ترمیمی و پایش بالینی ۴۸–۷۲ ساعت بعد کدام است؟',
    reassessmentPromptEn:
      '3. Select the 48–72h limb-salvage follow-up plan:',
    reassessmentOptions: [
      {
        id: 'iiib_second_look_flap_neurovasc',
        isCorrect: true,
        labelFa:
          'پایش کمپارتمان و نبض دیستال، ارزیابی مجدد اتاق عمل (Second-Look) در ۴۸–۷۲h و پوشش فلاپ عضلانی ظرف ۷ روز',
        labelEn:
          'Serial neurovascular/compartment checks, planned 48–72h second-look debridement & vascularized flap coverage within 7 days',
        rationaleFa:
          'دقیق! پوشش زودهنگام با فلاپ عروقی (تحت نظر ارتوپلاسـتی) ریسک جوش‌نخوردن تیبا را به حداقل می‌رساند.',
        rationaleEn:
          'Exact! Planned second-look and orthoplastic vascularized flap coverage within 7 days optimize tibial union.',
      },
      {
        id: 'iiib_leave_bone_exposed_3w',
        isCorrect: false,
        labelFa:
          'باز گذاشتن استخوان تیبا بدون پانسمان استریل به مدت ۳ هفته',
        labelEn:
          'Leave exposed tibia open to air without coverage for 3 weeks',
        rationaleFa:
          'خطرناک؛ خشک‌شدن کورتکس استخوان باعث نکروز سطحی و عفونت بیمارستانی می‌شود.',
        rationaleEn:
          'Harmful; prolonged bone desiccation causes cortical sequestration and nosocomial superinfection.',
      },
      {
        id: 'iiib_swab_before_debride_only',
        isCorrect: false,
        labelFa:
          'تغییر آنتی‌بیوتیک صرفاً بر اساس سواب سطحی پیش از دبریدمان و قطع بررسی کلیه',
        labelEn:
          'Base therapy only on pre-debridement superficial skin swabs and stop renal labs',
        rationaleFa:
          'نادرست؛ سواب پیش از دبریدمان باکتری عمقی را نشان نمی‌دهد و جنتامایسین نیازمند پایش کراتینین است.',
        rationaleEn:
          'Incorrect; pre-debridement swabs are poorly predictive and gentamicin requires renal monitoring.',
      },
    ],
    pearlFa:
      'مروارید بالینی گاستیلو IIIB: «آنتی‌بیوتیک زیر ۶۰ دقیقه + شست‌وشوی کم‌فشار + هرگز زخم خاکی را اولیه نبندید»؛ در آلودگی مزرعه پنی‌سیلین G و کزاز فراموش نشود.',
    pearlEn:
      'Gustilo IIIB Pearl: IV antibiotics <60 min + low-pressure lavage + never primary close contaminated soil wounds; add Penicillin G & tetanus.',
  },

  acute_hip_dislocation_avn: {
    id: 'acute_hip_dislocation_avn',
    code: 'OR-05',
    index: 4,
    category: 'joint_dislocation_avn',
    primarySystem: 'skeletal',
    targetAnatomyId: 'lower_limbs',
    targetScale: 'macro',
    titleFa: 'دررفتگی خلفی حاد ران — خطر نکروز سر فمور (AVN) و عصب سیاتیک',
    titleEn: 'Acute Posterior Hip Dislocation — Femoral Head AVN & Sciatic Palsy',
    subtitleFa: 'ترومای داشبورد (اندام کوتاه و چرخش داخلی) · جااندازی بسته <۶h',
    subtitleEn: 'Dashboard Trauma (Shortened/IR) · Closed Reduction <6h',
    patientProfileFa:
      'راننده ۳۱ ساله پس از تصادف با داشبورد: پای چپ کوتاه، اداکت و چرخش داخلی (IR) با افتادگی مچ پا (عصب پرونئال).',
    patientProfileEn:
      '31yo driver after dashboard impact: left leg shortened, flexed, adducted, internally rotated with foot drop (peroneal/sciatic stretch).',
    clinicalSummaryFa:
      'پیچ‌خوردگی شریان‌های رتناکولار سر فمور و کشش عصب سیاتیک روی سر فمور دررفته، طی ۶ ساعت خطر نکروز آواسکولار (AVN) را تصاعدی بالا می‌برد. جااندازی بسته زیر آرام‌بخشی/شل‌کنندگی کامل زیر ۶ ساعت و CT پس‌ازجااندازی ضروری است.',
    clinicalSummaryEn:
      'Kinked femoral head retinacular vessels and sciatic nerve tenting trigger exponential AVN risk past 6 hours. Urgent concentric closed reduction <6h under deep procedural relaxation + post-reduction CT are mandatory.',
    telemetryValues: [
      {
        id: 'limb_posture',
        labelFa: 'پوزیشن اندام',
        labelEn: 'Limb Posture',
        value: 'Short + IR',
        unit: '',
        reference: 'Neutral',
        status: 'critical',
      },
      {
        id: 'sciatic_motor',
        labelFa: 'دورسی‌فلکشن مچ',
        labelEn: 'Ankle Dorsiflex',
        value: '1/5',
        unit: 'Foot drop',
        reference: '5/5',
        status: 'critical',
      },
      {
        id: 'time_since_injury',
        labelFa: 'زمان از تروما',
        labelEn: 'Elapsed',
        value: '2.5',
        unit: 'h',
        reference: '<6.0 h',
        status: 'caution',
      },
      {
        id: 'bp',
        labelFa: 'فشار خون',
        labelEn: 'BP',
        value: '124/76',
        unit: 'mmHg',
        reference: '90–130',
        status: 'normal',
      },
      {
        id: 'hr',
        labelFa: 'ضربان قلب',
        labelEn: 'HR',
        value: '112',
        unit: 'bpm',
        reference: '60–100',
        status: 'caution',
      },
      {
        id: 'neck_intact',
        labelFa: 'گرافی گردن فمور',
        labelEn: 'Femoral Neck',
        value: 'Intact',
        unit: '',
        reference: 'No Fx',
        status: 'normal',
      },
    ],
    interpretationPromptFa:
      '۱. چرا دررفتگی حاد ران باید پیش از گذشت ۶ ساعت به‌صورت هم‌مرکز جااندازی شود؟',
    interpretationPromptEn:
      '1. Why is concentric reduction <6 hours critical in posterior hip dislocation?',
    interpretationOptions: [
      {
        id: 'hip_retinacular_kink_avn',
        isCorrect: true,
        labelFa:
          'پیچ‌خوردگی شریان‌های مدیال سیرکومفلکس/رتناکولار باعث ایسکمی سر فمور (AVN تصاعدی >۶h) و کشش مداوم عصب سیاتیک می‌شود',
        labelEn:
          'Retinacular/medial femoral circumflex kinking starves femoral head blood flow (exponential AVN >6h) while tenting the sciatic nerve',
        rationaleFa:
          'دقیق! رهاسازی سریع فشار از رگ‌های رتناکولار و شاخه پرونئال عصب سیاتیک، کلید نجات سر فمور و حرکت مچ پا است.',
        rationaleEn:
          'Spot-on! Rapid decompression untwists retinacular vessels and relieves sciatic nerve traction before permanent AVN or palsy.',
      },
      {
        id: 'hip_can_wait_24h',
        isCorrect: false,
        labelFa:
          'سر فمور جریان خون جانبی قوی دارد و می‌توان جااندازی را ۲۴ ساعت تا نوبت جراحی الکتیو به تعویق انداخت',
        labelEn:
          'Collaterals sustain the femoral head for 24h; defer reduction to elective OR next day',
        rationaleFa:
          'خطرناک! تأخیر بالای ۶–۱۲ ساعت نرخ نکروز آواسکولار سر فمور را از <۵٪ به >۵۰٪ افزایش می‌دهد.',
        rationaleEn:
          'Hazardous! Delaying reduction beyond 6–12h drives femoral head AVN rates steeply upward.',
      },
      {
        id: 'hip_anterior_pattern',
        isCorrect: false,
        labelFa:
          'پوزیشن کوتاه‌شده و چرخش داخلی نشانه دررفتگی قدامی ران و آسیب عصب فمورال است',
        labelEn:
          'Shortened, adducted, internally rotated posture indicates anterior hip dislocation',
        rationaleFa:
          'نادرست؛ دررفتگی قدامی با اَبداکشن و چرخش خارجی (ER) تظاهر می‌یابد؛ کوتاه/اداکت/IR مشخصه‌ی دررفتگی خلفی است.',
        rationaleEn:
          'Incorrect; anterior dislocations present abducted and externally rotated; shortened/adducted/IR is classic posterior dislocation.',
      },
    ],
    strategyPromptFa:
      '۲. ایمن‌ترین روش جااندازی پس از تأیید سالم بودن گردن فمور در رادیوگرافی چیست؟',
    strategyPromptEn:
      '2. Once radiographs rule out an ipsilateral femoral neck fracture, select the safest reduction plan:',
    strategyOptions: [
      {
        id: 'hip_sedation_allis_post_ct',
        isCorrect: true,
        labelFa:
          'آرام‌بخشی/شل‌کنندگی عمیق (با پایش راه هوایی) + مانور آلیس/کاپیتان مورگان زیر ۶h + معاینه سیاتیک و CT پس‌ازجااندازی',
        labelEn:
          'Deep procedural sedation/relaxation (monitored airway) + Allis/Captain Morgan reduction <6h + neuro check & post-reduction CT',
        rationaleFa:
          'صحیح! شل‌کنندگی کافی از شکستگی یاتروژنیک گردن فمور جلوگیری کرده و CT پس از جااندازی قطعات داخل مفصلی را آشکار می‌کند.',
        rationaleEn:
          'Correct! Full muscle relaxation prevents iatrogenic neck fracture, and post-reduction CT detects incarcerated osteochondral fragments.',
      },
      {
        id: 'hip_forceful_awake_traction',
        isCorrect: false,
        labelFa:
          'کشش پرقدرت بدون آرام‌بخشی با وجود اسپاسم شدید عضلات سرینی',
        labelEn:
          'Forceful awake traction against unrelaxed gluteal/iliopsoas spasm',
        rationaleFa:
          'خطرناک! کشش در برابر اسپاسم شدید می‌تواند گردن فمور را بشکند یا عصب سیاتیک را پاره کند.',
        rationaleEn:
          'Dangerous! Pulling against unrelaxed hip musculature risks iatrogenic femoral neck fracture and sciatic traction injury.',
      },
      {
        id: 'hip_weightbear_no_ct',
        isCorrect: false,
        labelFa:
          'جااندازی بدون گرافی/CT کنترل و اجازه راه‌رفتن کامل بلافاصله در اورژانس',
        labelEn:
          'Skip post-reduction imaging and allow immediate full weight-bearing',
        rationaleFa:
          'ممنوع! باقی‌ماندن قطعه استخوانی داخل مفصل یا شکستگی دیواره خلفی استابولوم بدون CT مفصل را نابود می‌کند.',
        rationaleEn:
          'Unsafe! Intra-articular fragments and posterior-wall acetabular instability require post-reduction CT before mobilization.',
      },
    ],
    titration: {
      modeLabelFa: 'تیتر زمان تا جااندازی و عمق شل‌کنندگی عضلانی ایمن (۱۲ ساعته)',
      modeLabelEn: 'Time-to-Reduction & Muscle Relaxation Titration (12h)',
      primaryMetricLabelFa: 'پرفیوژن سر فمور (محافظت از AVN)',
      primaryMetricLabelEn: 'Femoral Head Perfusion',
      primaryMetricShort: 'FHPerf',
      primaryMetricUnit: '%',
      primaryMetricDecimals: 0,
      primaryAxisMin: 20,
      primaryAxisMax: 100,
      primaryAxisMid: 60,
      baselinePrimaryMetric: 38,
      secondaryMetricLabelFa: 'ایمنی عصب سیاتیک و کپسول مفصل',
      secondaryMetricLabelEn: 'Sciatic & Capsule Safety',
      secondaryMetricShort: 'Sciatic',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 30,
      secondaryAxisMax: 100,
      secondaryAxisMid: 65,
      baselineSecondaryMetric: 48,
      clinicalIndexLabelFa: 'زمان AVN / آرام‌بخشی',
      clinicalIndexLabelEn: 'AVN Window / Sedation',
      primaryControl: {
        labelFa: 'زمان تا جااندازی هم‌مرکز',
        labelEn: 'Time-to-Concentric Reduction',
        unit: 'h',
        min: 0.5,
        max: 14.0,
        step: 0.5,
        initial: 7.5,
        targetMin: 1.0,
        targetMax: 5.5,
        optimal: 2.5,
        decimals: 1,
      },
      secondaryControl: {
        labelFa: 'عمق شل‌کنندگی و آرام‌بخشی پروسیجرال',
        labelEn: 'Procedural Muscle Relaxation',
        unit: '%',
        min: 15,
        max: 100,
        step: 5,
        initial: 35,
        targetMin: 65,
        targetMax: 85,
        optimal: 75,
        decimals: 0,
      },
      targetPrimaryMin: 80,
      targetPrimaryMax: 96,
      targetSecondaryMin: 78,
      targetSecondaryMax: 96,
      targetGoalFa: 'هدف: پرفیوژن سر فمور ۸۰–۹۶٪ و ایمنی سیاتیک ۷۸–۹۶٪ (جااندازی ۱.۰–۵.۵h و شل‌کنندگی ۶۵–۸۵٪)',
      targetGoalEn: 'Target: Femoral Head Perfusion 80–96% & Sciatic Safety 78–96% (Reduction 1.0–5.5h, Relaxation 65–85%)',
      lowPrimaryNoteFa: 'تاخیر بالای ۵.۵h یا شل‌کنندگی ناکافی، پرفیوژن سر فمور را تهدید و ریسک AVN را بالا می‌برد؛ زمان جااندازی را زیر ۵.۵h نگه دارید.',
      lowPrimaryNoteEn: 'Delay >5.5h or inadequate relaxation threatens femoral head perfusion and triggers AVN risk; reduce within 1.0–5.5h.',
      targetNoteFa: 'عالی! جااندازی زیر ۶ ساعت با شل‌کنندگی متعادل، خون‌رسانی رتناکولار و عصب سیاتیک را بدون افت فشار/آپنه حفظ کرد.',
      targetNoteEn: 'Optimal! Sub-6h reduction under balanced relaxation restored retinacular perfusion and relieved sciatic tension safely.',
      highPrimaryNoteFa: 'پرفیوژن در سقف مطلوب.',
      highPrimaryNoteEn: 'Perfusion at ceiling.',
      lowSecondaryNoteFa: 'خطر سیاتیک/کپسول: شل‌کنندگی <۶۵٪ ریسک شکستگی گردن فمور و >۸۵٪ ریسک آپنه و هیپوتانسیون آرام‌بخشی دارد.',
      lowSecondaryNoteEn: 'Sciatic/capsule risk: <65% risks neck fracture against spasm; >85% risks sedation apnea/hypotension.',
      highSecondaryNoteFa: 'ایمنی در سقف مطلوب.',
      highSecondaryNoteEn: 'Safety at ceiling.',
      extraHazardNoteFa: 'گارد ایمنی: زمان >۵.۵h ریسک AVN و شل‌کنندگی <۶۵٪ یا >۸۸٪ ریسک آسیب یاتروژنیک/آپنه دارد.',
      extraHazardNoteEn: 'Safety guard: >5.5h spikes AVN risk; relaxation <65% risks iatrogenic fracture, >88% risks apnea/hypotension.',
    },
    reassessmentPromptFa:
      '۳. چک‌لیست اجباری بلافاصله پس از شنیدن صدای جااندازی (Clunk) چیست؟',
    reassessmentPromptEn:
      '3. Select the mandatory immediate post-reduction checklist:',
    reassessmentOptions: [
      {
        id: 'hip_post_neuro_xray_ct_stability',
        isCorrect: true,
        labelFa:
          'معاینه مجدد عصب سیاتیک/پرونئال + گرافی و CT لگن برای تایید هم‌مرکزی، نبود قطعه داخل مفصلی و تست پایداری استابولوم',
        labelEn:
          'Repeat sciatic/peroneal neuro exam + pelvic X-ray/CT confirming concentric reduction, no incarcerated fragments & stability',
        rationaleFa:
          'دقیق! اگر جااندازی ناپایدار باشد یا قطعه استخوانی داخل مفصل گیر افتاده باشد، جراحی باز فوری لازم است.',
        rationaleEn:
          'Exact! Concentric confirmation on CT plus repeat sciatic exam catch incarcerated fragments requiring open retrieval.',
      },
      {
        id: 'hip_repeat_pull_blindly',
        isCorrect: false,
        labelFa:
          'رها کردن بدون گرافی/CT و ترخیص با مسکن قوی با وجود تداوم افتادگی مچ پا',
        labelEn:
          'Skip post-reduction CT and discharge despite persistent foot drop',
        rationaleFa:
          'خطرناک؛ اگر قطعه استخوانی روی عصب یا داخل حفره استابولوم گیر کرده باشد، غفلت منجر به تخریب مفصل و فلج دائمی می‌شود.',
        rationaleEn:
          'Hazardous; missed incarcerated fragments cause rapid post-traumatic arthritis and persistent sciatic palsy.',
      },
      {
        id: 'hip_force_90deg_flexion_adduct',
        isCorrect: false,
        labelFa:
          'خم کردن >۹۰ درجه و اداکشن مکرر ران برای تست مقاومت کپسول خلفی',
        labelEn:
          'Force >90° hip flexion and internal rotation to test capsule limits',
        rationaleFa:
          'ممنوع! این حرکت دقیقاً مکانیسم دررفتگی مجدد خلفی است.',
        rationaleEn:
          'Contraindicated! Flexion + adduction + internal rotation provokes immediate posterior re-dislocation.',
      },
    ],
    pearlFa:
      'مروارید بالینی دررفتگی ران: «سلامت گردن فمور در گرافی -> جااندازی بسته با شل‌کنندگی کامل زیر ۶ ساعت -> معاینه سیاتیک و CT کنترل برای قطعات داخل مفصلی».',
    pearlEn:
      'Hip Dislocation Pearl: Confirm intact femoral neck -> closed reduction <6h under full relaxation -> repeat sciatic exam + post-reduction CT.',
  },
};

export const ORTHO_SPINE_CASE_LIST: readonly OrthopedicsSpineCaseSpec[] =
  ORTHO_SPINE_CASE_IDS.map((id) => ORTHO_SPINE_CASES[id]);

export function getClinicalOrthopedicsSpineCaseSpec(
  caseId: OrthopedicsSpineCaseId,
): OrthopedicsSpineCaseSpec {
  return ORTHO_SPINE_CASES[caseId];
}

export function createInitialClinicalOrthopedicsSpineState(): ClinicalOrthopedicsSpineState {
  return {
    view: 'hub',
    activeCaseId: null,
    activeRun: null,
    lastResult: null,
    caseResults: {},
  };
}

function clampControlValue(
  control: OrthopedicsSpineControlSpec,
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

export function simulateOrthopedicsSpineTelemetry(
  spec: OrthopedicsSpineCaseSpec,
  rawPrimary: number,
  rawSecondary: number,
): OrthopedicsSpineTelemetrySimulation {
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
    case 'fat_embolism_syndrome': {
      // pCtrl: Lung-Protective FiO2 (35 - 100%, target 55 - 75)
      // sCtrl: Euvolemic Crystalloid Flush (50 - 250 mL/h, target 125 - 175)
      const pfGain =
        pCtrl <= 65
          ? (pCtrl - 35) * 4.7
          : 141 + (Math.min(80, pCtrl) - 65) * 1.4;
      const hyperoxiaPenalty = pCtrl > 80 ? (pCtrl - 80) * 3.8 : 0;
      const edemaPenalty = sCtrl > 180 ? (sCtrl - 180) * 1.1 : 0;
      predictedPrimary = clampAxis(
        152 + pfGain - hyperoxiaPenalty - edemaPenalty,
        110,
        365,
      );

      const perfGain =
        sCtrl <= 150
          ? ((sCtrl - 50) / 100) * 42
          : 42 - (sCtrl - 150) * 0.36;
      const hypoxPenalty =
        predictedPrimary < 230 ? (230 - predictedPrimary) * 0.25 : 0;
      predictedSecondary = clampAxis(48 + perfGain - hypoxPenalty, 32, 98);

      if (pCtrl > 80 || sCtrl > 185 || sCtrl < 110) {
        extraHazard = true;
      }
      clinicalIndexText =
        pCtrl > 80
          ? `HYPEROXIC ATELECTASIS · ${Math.round(pCtrl)}%`
          : sCtrl > 185
            ? `FES PULM EDEMA · ${Math.round(sCtrl)} mL/h`
            : sCtrl < 110
              ? `FAT SLUDGING HYPOVOLEMIA · ${Math.round(sCtrl)} mL/h`
              : `P/F ${Math.round(predictedPrimary)} · Neuro ${Math.round(predictedSecondary)}%`;
      break;
    }

    case 'septic_arthritis_native_joint': {
      // pCtrl: Arthroscopic Washout Efficacy (0 - 100%, target 75 - 95)
      // sCtrl: Vancomycin AUC24/MIC (200 - 750, target 425 - 550)
      const washDrop = Math.min(95, pCtrl) * 0.54;
      const abxDrop = Math.min(575, sCtrl) * 0.045;
      predictedPrimary = clampAxis(78 - washDrop - abxDrop, 2, 92);

      const chondroProtect = Math.min(95, pCtrl) * 0.62;
      const aucBonus =
        sCtrl >= 400 && sCtrl <= 575
          ? 16
          : sCtrl < 400
            ? (sCtrl - 200) * 0.05
            : 16 - (sCtrl - 575) * 0.22;
      const overLavPenalty = pCtrl > 95 ? (pCtrl - 95) * 2.4 : 0;
      predictedSecondary = clampAxis(
        20 + chondroProtect + aucBonus - overLavPenalty,
        25,
        98,
      );

      if (pCtrl > 95 || sCtrl > 575 || sCtrl < 375) {
        extraHazard = true;
      }
      clinicalIndexText =
        sCtrl > 575
          ? `VANCOMYCIN AKI RISK · AUC ${Math.round(sCtrl)}`
          : sCtrl < 375
            ? `SUBTHERAPEUTIC MRSA · AUC ${Math.round(sCtrl)}`
            : pCtrl < 75
              ? `CHONDROLYSIS PUS · ${Math.round(pCtrl)}%`
              : `SynWBC ${predictedPrimary.toFixed(1)}k · AUC ${Math.round(sCtrl)}`;
      break;
    }

    case 'cauda_equina_epidural_abscess': {
      // pCtrl: Door-to-Laminectomy Time (2 - 48 h, target 4 - 18)
      // sCtrl: Spinal Perfusion MAP (55 - 115 mmHg, target 80 - 95)
      const timeGain =
        pCtrl <= 18
          ? 72 - Math.max(0, pCtrl - 4) * 1.15
          : Math.max(10, 56 - (pCtrl - 18) * 1.6);
      const mapBonus =
        sCtrl >= 80 && sCtrl <= 95
          ? 21
          : sCtrl < 80
            ? (sCtrl - 55) * 0.6
            : 21 - (sCtrl - 95) * 1.1;
      predictedPrimary = clampAxis(timeGain + mapBonus, 18, 97);

      const mapPerf =
        sCtrl < 80
          ? 35 + ((sCtrl - 55) / 25) * 40
          : sCtrl <= 95
            ? 88 + (1 - Math.abs(sCtrl - 85) / 10) * 6
            : 88 - (sCtrl - 95) * 1.35;
      const delayPenalty = pCtrl > 20 ? (pCtrl - 20) * 0.95 : 0;
      predictedSecondary = clampAxis(mapPerf - delayPenalty, 32, 97);

      if (pCtrl > 18 || sCtrl < 75 || sCtrl > 98) {
        extraHazard = true;
      }
      clinicalIndexText =
        pCtrl > 18
          ? `DELAYED DECOMPRESSION · ${Math.round(pCtrl)}h`
          : sCtrl > 98
            ? `EPIDURAL HEMATOMA RISK · MAP ${Math.round(sCtrl)}`
            : sCtrl < 75
              ? `CORD ISCHEMIA · MAP ${Math.round(sCtrl)}`
              : `Decomp ${Math.round(pCtrl)}h · MAP ${Math.round(sCtrl)}`;
      break;
    }

    case 'open_fracture_gustilo_iiib': {
      // pCtrl: Low-Pressure Lavage & Debridement (10 - 100%, target 75 - 90)
      // sCtrl: IV Abx + Tetanus Bundle (0 - 100%, target 75 - 90)
      const lavageGain =
        pCtrl <= 90 ? pCtrl * 0.72 : 64.8 - (pCtrl - 90) * 2.2;
      const abxBonus = Math.min(90, sCtrl) * 0.26;
      predictedPrimary = clampAxis(7 + lavageGain + abxBonus, 28, 97);

      const lavageDrop = Math.min(90, pCtrl) * 0.3;
      const abxDrop = Math.min(90, sCtrl) * 0.25;
      const pulsatileSeed = pCtrl > 92 ? (pCtrl - 92) * 2.5 : 0;
      const aminoglycosideAki = sCtrl > 92 ? (sCtrl - 92) * 2.2 : 0;
      predictedSecondary = clampAxis(
        58 - lavageDrop - abxDrop + pulsatileSeed + aminoglycosideAki,
        3,
        62,
      );

      if (pCtrl > 92 || sCtrl > 92) {
        extraHazard = true;
      }
      clinicalIndexText =
        pCtrl > 92
          ? `PULSATILE MEDULLARY SEEDING · ${Math.round(pCtrl)}%`
          : sCtrl > 92
            ? `GENTAMICIN AKI RISK · ${Math.round(sCtrl)}%`
            : `Viab ${Math.round(predictedPrimary)}% · InfRisk ${Math.round(predictedSecondary)}%`;
      break;
    }

    case 'acute_hip_dislocation_avn': {
      // pCtrl: Time-to-Concentric Reduction (0.5 - 14.0 h, target 1.0 - 5.5)
      // sCtrl: Procedural Muscle Relaxation (15 - 100%, target 65 - 85)
      const timePreservation =
        pCtrl <= 5.5
          ? 95 - Math.max(0, pCtrl - 1.0) * 3.1
          : Math.max(22, 81 - (pCtrl - 5.5) * 6.8);
      const relaxPenalty =
        sCtrl < 65
          ? (65 - sCtrl) * 0.48
          : sCtrl > 88
            ? (sCtrl - 88) * 1.1
            : 0;
      predictedPrimary = clampAxis(timePreservation - relaxPenalty, 22, 97);

      const relaxSafety =
        sCtrl < 65
          ? 38 + ((sCtrl - 15) / 50) * 34
          : sCtrl <= 85
            ? 88 + (1 - Math.abs(sCtrl - 75) / 10) * 6
            : 88 - (sCtrl - 85) * 1.45;
      const ischemiaStretch = pCtrl > 6.0 ? (pCtrl - 6.0) * 4.5 : 0;
      predictedSecondary = clampAxis(relaxSafety - ischemiaStretch, 32, 97);

      if (pCtrl > 5.5 || sCtrl < 65 || sCtrl > 88) {
        extraHazard = true;
      }
      clinicalIndexText =
        pCtrl > 5.5
          ? `AVN ISCHEMIA WINDOW · ${pCtrl.toFixed(1)}h`
          : sCtrl < 65
            ? `SPASM / NECK FX RISK · ${Math.round(sCtrl)}%`
            : sCtrl > 88
              ? `SEDATION APNEA RISK · ${Math.round(sCtrl)}%`
              : `Reduced ${pCtrl.toFixed(1)}h · FHPerf ${Math.round(predictedPrimary)}%`;
      break;
    }
  }

  let primaryZone: OrthopedicsSpinePrimaryZone = 'target';
  if (predictedPrimary < spec.titration.targetPrimaryMin) {
    primaryZone = 'low_hazard';
  } else if (predictedPrimary > spec.titration.targetPrimaryMax) {
    primaryZone = 'high_hazard';
  }

  let secondaryZone: OrthopedicsSpineSecondaryZone = 'target';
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

  // Deterministic 12-hour trajectory curves (0h to 12h, 13 points)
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

export function openClinicalOrthopedicsSpineCase(
  state: ClinicalOrthopedicsSpineState,
  caseId: OrthopedicsSpineCaseId,
): ClinicalOrthopedicsSpineState {
  const spec = getClinicalOrthopedicsSpineCaseSpec(caseId);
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

export function submitClinicalOrthopedicsSpineInterpretation(
  state: ClinicalOrthopedicsSpineState,
  optionId: string,
): ClinicalOrthopedicsSpineState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getClinicalOrthopedicsSpineCaseSpec(run.caseId);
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

export function submitClinicalOrthopedicsSpineStrategy(
  state: ClinicalOrthopedicsSpineState,
  optionId: string,
): ClinicalOrthopedicsSpineState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getClinicalOrthopedicsSpineCaseSpec(run.caseId);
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

export function setClinicalOrthopedicsSpinePrimary(
  state: ClinicalOrthopedicsSpineState,
  rawValue: number,
): ClinicalOrthopedicsSpineState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getClinicalOrthopedicsSpineCaseSpec(run.caseId);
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

export function setClinicalOrthopedicsSpineSecondary(
  state: ClinicalOrthopedicsSpineState,
  rawValue: number,
): ClinicalOrthopedicsSpineState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getClinicalOrthopedicsSpineCaseSpec(run.caseId);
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

export function selectClinicalOrthopedicsSpineReassessment(
  state: ClinicalOrthopedicsSpineState,
  optionId: string,
): ClinicalOrthopedicsSpineState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getClinicalOrthopedicsSpineCaseSpec(run.caseId);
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

export function submitClinicalOrthopedicsSpineStabilization(
  state: ClinicalOrthopedicsSpineState,
): ClinicalOrthopedicsSpineState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }

  const spec = getClinicalOrthopedicsSpineCaseSpec(run.caseId);
  const sim = simulateOrthopedicsSpineTelemetry(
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
          'هر دو کانال استخوانی و پرفیوژن در پنجره ایمن است! پیش از ثبت، اقدام پایش بالینی را انتخاب کنید.',
        feedbackEn:
          'Both orthopedic and perfusion channels are in the safe window! Select the bedside safeguard before confirming.',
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

  const result: OrthopedicsSpineCaseResult = {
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
  const mergedBest: OrthopedicsSpineCaseResult =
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

export function tickClinicalOrthopedicsSpineCase(
  state: ClinicalOrthopedicsSpineState,
  deltaSeconds: number,
): ClinicalOrthopedicsSpineState {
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

export function returnToClinicalOrthopedicsSpineHub(
  state: ClinicalOrthopedicsSpineState,
): ClinicalOrthopedicsSpineState {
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

export function openClinicalOrthopedicsSpineCompleteView(
  state: ClinicalOrthopedicsSpineState,
): ClinicalOrthopedicsSpineState {
  const summary = computeClinicalOrthopedicsSpineSummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalOrthopedicsSpineSummary(
  state: ClinicalOrthopedicsSpineState,
): ClinicalOrthopedicsSpineSummary {
  const totalCases = ORTHO_SPINE_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let stabPrecSum = 0;

  for (const id of ORTHO_SPINE_CASE_IDS) {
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

  let rank: OrthopedicsSpineRank = 'ortho_trauma_resident';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'chief_orthopedics_spine_specialist';
  } else if (isComplete && totalStars >= 11) {
    rank = 'musculoskeletal_director';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'limb_spine_fellow';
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
