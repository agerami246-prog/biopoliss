import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const DIAGNOSTIC_CASE_IDS = [
  'dka',
  'pulmonary_embolism',
  'bacterial_meningitis',
  'aki_hyperkalemia',
  'anaphylaxis',
] as const;

export type DiagnosticCaseId = (typeof DIAGNOSTIC_CASE_IDS)[number];

export type DiagnosticCaseCategory = 'acute_critical' | 'organ_metabolic';

export type DiagnosticFilterCategory = 'all' | DiagnosticCaseCategory;

export type DiagnosticView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'clinic_complete';

export type DiagnosticStage = 'investigating' | 'treating';

export type DiagnosticValueStatus = 'normal' | 'elevated' | 'low' | 'critical';

export type DiagnosticTestYield = 'key' | 'supportive' | 'rule_out';

export type DiagnosticRank =
  | 'intern'
  | 'resident'
  | 'chief_resident'
  | 'attending';

export type DiagnosticVisualMode =
  | 'acid_base'
  | 'spo2_pleth'
  | 'csf_profile'
  | 'hyperkalemia_ecg'
  | 'hemodynamic_shock';

export interface DiagnosticVitalItem {
  id: 'hr' | 'bp' | 'spo2' | 'temp' | 'rr';
  value: string;
  unit: string;
  status: DiagnosticValueStatus;
}

export interface DiagnosticTestSpec {
  id: string;
  yield: DiagnosticTestYield;
  status: DiagnosticValueStatus;
  valueFa: string;
  valueEn: string;
  refRange: string;
  meterPercent: number;
  nameFa: string;
  nameEn: string;
  summaryFa: string;
  summaryEn: string;
}

export interface DiagnosticOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface DiagnosticCaseSpec {
  id: DiagnosticCaseId;
  code: string;
  index: number;
  category: DiagnosticCaseCategory;
  primarySystem: BiologicalSystemId;
  targetAnatomyId: string;
  targetScale: ZoomScale;
  visualMode: DiagnosticVisualMode;
  titleFa: string;
  titleEn: string;
  subtitleFa: string;
  subtitleEn: string;
  patientProfileFa: string;
  patientProfileEn: string;
  chiefComplaintFa: string;
  chiefComplaintEn: string;
  historyFa: string;
  historyEn: string;
  vitals: readonly DiagnosticVitalItem[];
  tests: readonly DiagnosticTestSpec[];
  differentials: readonly DiagnosticOptionSpec[];
  treatments: readonly DiagnosticOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActiveDiagnosticRun {
  caseId: DiagnosticCaseId;
  stage: DiagnosticStage;
  orderedTestIds: string[];
  attemptedDifferentialIds: string[];
  attemptedTreatmentIds: string[];
  diagnosticMistakes: number;
  treatmentMistakes: number;
  feedbackType: 'info' | 'correct' | 'error' | null;
  feedbackFa: string;
  feedbackEn: string;
  elapsedSeconds: number;
}

export interface DiagnosticCaseResult {
  caseId: DiagnosticCaseId;
  score: number;
  stars: 1 | 2 | 3;
  testsOrdered: number;
  keyTestsFound: number;
  totalKeyTests: number;
  diagnosticMistakes: number;
  treatmentMistakes: number;
  accuracyPercent: number;
  efficiencyPercent: number;
  elapsedSeconds: number;
}

export interface ClinicalDiagnosticsState {
  view: DiagnosticView;
  activeCaseId: DiagnosticCaseId | null;
  activeRun: ActiveDiagnosticRun | null;
  lastResult: DiagnosticCaseResult | null;
  caseResults: Partial<Record<DiagnosticCaseId, DiagnosticCaseResult>>;
}

export interface ClinicalDiagnosticsSummary {
  solvedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageAccuracy: number;
  rank: DiagnosticRank;
}

export const DIAGNOSTIC_CASES: Record<DiagnosticCaseId, DiagnosticCaseSpec> = {
  dka: {
    id: 'dka',
    code: 'DX-01',
    index: 0,
    category: 'organ_metabolic',
    primarySystem: 'endocrine',
    targetAnatomyId: 'pancreas',
    targetScale: 'meso',
    visualMode: 'acid_base',
    titleFa: 'کتواسیدوز دیابتی (DKA)',
    titleEn: 'Diabetic Ketoacidosis (DKA)',
    subtitleFa: 'غدد درون‌ریز · اختلال اسید و باز',
    subtitleEn: 'Endocrine · Acid-Base Crisis',
    patientProfileFa: 'جوان ۲۲ ساله · تشنگی شدید و تنفس عمیق سریع',
    patientProfileEn: '22-year-old · Severe thirst & rapid deep breathing',
    chiefComplaintFa:
      'بیمار با تهوع، درد شکمی منتشر، ضعف شدید و بوی میوه‌ای (استون) در بازدم مراجعه کرده است.',
    chiefComplaintEn:
      'Presents with nausea, diffuse abdominal pain, profound weakness, and a fruity acetone odor on breath.',
    historyFa:
      'سابقه دیابت نوع ۱؛ طی ۳ روز گذشته به‌دلیل سرماخوردگی تزریق انسولین را قطع کرده و دچار پرادراری و کم‌آبی شده است.',
    historyEn:
      'History of Type 1 diabetes; skipped insulin doses for 3 days during a viral illness, developing polyuria and dehydration.',
    vitals: [
      { id: 'hr', value: '122', unit: 'BPM', status: 'elevated' },
      { id: 'bp', value: '96/60', unit: 'mmHg', status: 'low' },
      { id: 'spo2', value: '98', unit: '%', status: 'normal' },
      { id: 'temp', value: '37.4', unit: '°C', status: 'normal' },
      { id: 'rr', value: '28', unit: '/min', status: 'elevated' },
    ],
    tests: [
      {
        id: 'dka_glucose_ketones',
        yield: 'key',
        status: 'critical',
        valueFa: 'قند ۴۸۵ · کتون ۴.۶',
        valueEn: 'BG 485 · Ketones 4.6',
        refRange: '70–110 mg/dL · <0.6 mmol/L',
        meterPercent: 95,
        nameFa: 'قند خون و کتون سرم',
        nameEn: 'Blood Glucose & Ketones',
        summaryFa:
          'هایپرگلیسمی شدید (۴۸۵ mg/dL) همراه با کتونمی بالا (۴.۶ mmol/L)؛ نشانگر کمبود مطلق انسولین.',
        summaryEn:
          'Severe hyperglycemia (485 mg/dL) with high serum ketones (4.6 mmol/L), confirming absolute insulin deficiency.',
      },
      {
        id: 'dka_abg',
        yield: 'key',
        status: 'critical',
        valueFa: 'pH 7.18 · HCO₃ 11',
        valueEn: 'pH 7.18 · HCO₃ 11',
        refRange: 'pH 7.35–7.45 · HCO₃ 22–26',
        meterPercent: 88,
        nameFa: 'گازهای خون شریانی (ABG)',
        nameEn: 'Arterial Blood Gas (ABG)',
        summaryFa:
          'اسیدوز متابولیک شدید با جبران تنفسی (PaCO₂ 24 mmHg — تنفس کوسمول).',
        summaryEn:
          'Severe metabolic acidosis with respiratory compensation (PaCO₂ 24 mmHg — Kussmaul breathing).',
      },
      {
        id: 'dka_electrolytes',
        yield: 'supportive',
        status: 'elevated',
        valueFa: 'K⁺ 5.4 · Na⁺ 131',
        valueEn: 'K⁺ 5.4 · Na⁺ 131',
        refRange: 'K⁺ 3.5–5.0 · Na⁺ 135–145 mEq/L',
        meterPercent: 72,
        nameFa: 'الکترولیت‌ها و عملکرد کلیه',
        nameEn: 'Electrolytes & Renal Panel',
        summaryFa:
          'پتاسیم سرم ظاهراً بالا به‌دلیل جابه‌جایی اسیدوز است؛ ذخایر کل بدن کم بوده و با انسولین افت می‌کند.',
        summaryEn:
          'Serum K⁺ appears elevated from acidemic shift, but total body potassium is depleted and drops with insulin.',
      },
      {
        id: 'dka_ecg',
        yield: 'rule_out',
        status: 'elevated',
        valueFa: 'تاکیکاردی سینوسی ۱۲۲',
        valueEn: 'Sinus Tachycardia 122',
        refRange: '60–100 BPM',
        meterPercent: 64,
        nameFa: 'نوار قلب ۱۲ لید (ECG)',
        nameEn: '12-Lead ECG',
        summaryFa:
          'تاکیکاردی سینوسی بدون صعود قطعه ST؛ برای پایش اثر پتاسیم مفید است.',
        summaryEn:
          'Sinus tachycardia with no ST elevation; helpful baseline for potassium monitoring.',
      },
      {
        id: 'dka_cxr',
        yield: 'rule_out',
        status: 'normal',
        valueFa: 'ریه‌ها شفاف و طبیعی',
        valueEn: 'Clear Lung Fields',
        refRange: 'No infiltrate',
        meterPercent: 20,
        nameFa: 'سمع و رادیوگرافی قفسه سینه',
        nameEn: 'Chest Exam & X-Ray',
        summaryFa:
          'بدون ارتشاح یا ویزینگ؛ تنفس سریع ناشی از اسیدوز متابولیک است نه ذات‌الریه.',
        summaryEn:
          'Clear bilateral lungs without wheezing or infiltrate; tachypnea is acid-base compensation.',
      },
    ],
    differentials: [
      {
        id: 'dka',
        isCorrect: true,
        labelFa: 'کتواسیدوز دیابتی (DKA)',
        labelEn: 'Diabetic Ketoacidosis (DKA)',
        rationaleFa:
          'دقیق است! ترکیب قند خون بالا، کتونمی، اسیدوز متابولیک (pH 7.18) و تنفس کوسمول تشخیص DKA را قطعی می‌کند.',
        rationaleEn:
          'Correct! Severe hyperglycemia, ketonemia, metabolic acidosis (pH 7.18), and Kussmaul breathing confirm DKA.',
      },
      {
        id: 'septic_shock',
        isCorrect: false,
        labelFa: 'شوک سپتیک باکتریایی',
        labelEn: 'Bacterial Septic Shock',
        rationaleFa:
          'بیمار تب بالا یا کانون عفونت ریوی ندارد و کتونمی همراه بوی استون مستقیماً به بحران دیابتی اشاره دارد.',
        rationaleEn:
          'Patient lacks high fever or infectious focus, while high ketones and acetone odor point directly to DKA.',
      },
      {
        id: 'asthma_exacerbation',
        isCorrect: false,
        labelFa: 'حمله حاد آسم',
        labelEn: 'Severe Asthma Attack',
        rationaleFa:
          'SpO₂ طبیعی (۹۸٪) و ریه شفاف است؛ تنفس سریع برای دفع CO₂ و جبران اسیدوز متابولیک رخ داده است.',
        rationaleEn:
          'SpO₂ is normal (98%) and lungs are clear; rapid deep breathing compensates for metabolic acidosis.',
      },
      {
        id: 'acute_gastroenteritis',
        isCorrect: false,
        labelFa: 'گاستروانتریت ساده ویروسی',
        labelEn: 'Simple Viral Gastroenteritis',
        rationaleFa:
          'گاستروانتریت به‌تنهایی باعث قند خون ۴۸۵ و اسیدوز شدید pH 7.18 با کتون بالا نمی‌شود.',
        rationaleEn:
          'Viral gastroenteritis alone does not cause blood glucose of 485 mg/dL or severe ketoacidosis (pH 7.18).',
      },
    ],
    treatments: [
      {
        id: 'iv_saline_insulin',
        isCorrect: true,
        labelFa: 'سرم نرمال سالین وریدی + انسولین رگولار + پایش دقیق پتاسیم',
        labelEn: 'IV Isotonic Saline + Regular Insulin + Close K⁺ Monitoring',
        rationaleFa:
          'پروتکل استاندارد DKA: جبران کم‌آبی، مهار کتوژنز با انسولین وریدی و پایش مداوم پتاسیم برای جلوگیری از آریتمی.',
        rationaleEn:
          'Gold-standard DKA care: restore intravascular volume, halt ketogenesis with IV insulin, and track potassium closely.',
      },
      {
        id: 'oral_glucose',
        isCorrect: false,
        labelFa: 'تجویز محلول قندی خوراکی',
        labelEn: 'Administer Oral Glucose Solution',
        rationaleFa:
          'خطرناک است! قند خون بیمار ۴۸۵ mg/dL است و دریافت قند اضافه هایپراسمولاریته و اسیدوز را تشدید می‌کند.',
        rationaleEn:
          'Harmful! Blood glucose is already 485 mg/dL; giving sugar worsens hyperosmolarity and acidosis.',
      },
      {
        id: 'broad_antibiotics_only',
        isCorrect: false,
        labelFa: 'فقط آنتی‌بیوتیک بدون مایع‌درمانی و انسولین',
        labelEn: 'Antibiotics Only Without Fluids or Insulin',
        rationaleFa:
          'بدون مایع‌درمانی وریدی و انسولین، اسیدوز متابولیک و شوک کم‌حجمی بیمار به‌سرعت تشدید می‌شود.',
        rationaleEn:
          'Without IV fluids and insulin, ketogenesis and hypovolemic collapse rapidly progress.',
      },
    ],
    pearlFa:
      'در DKA تنفس عمیق و سریع (کوسمول) مکانیسم دفاعی ریه برای دفع CO₂ و کاهش اسیدیته خون است؛ در شبیه‌ساز سه‌بعدی می‌توانید لوزالمعده (پانکراس) را بررسی کنید.',
    pearlEn:
      'In DKA, deep rapid Kussmaul breathing is a lung defense to blow off CO₂ and buffer blood acid; inspect the pancreas in the 3D simulator.',
  },

  pulmonary_embolism: {
    id: 'pulmonary_embolism',
    code: 'DX-02',
    index: 1,
    category: 'acute_critical',
    primarySystem: 'respiratory',
    targetAnatomyId: 'lungs',
    targetScale: 'meso',
    visualMode: 'spo2_pleth',
    titleFa: 'آمبولی حاد ریه (PE)',
    titleEn: 'Acute Pulmonary Embolism (PE)',
    subtitleFa: 'تنفس و گردش خون · انسداد شریان ریوی',
    subtitleEn: 'Cardiopulmonary · Pulmonary Artery Obstruction',
    patientProfileFa: 'بیمار ۴۸ ساله · تنگی نفس ناگهانی پس از پرواز طولانی',
    patientProfileEn: '48-year-old · Sudden dyspnea after long-haul flight',
    chiefComplaintFa:
      'درد تیرکشنده قفسه سینه که با دم عمیق بدتر می‌شود، تنگی نفس ناگهانی و تپش قلب.',
    chiefComplaintEn:
      'Sudden sharp pleuritic chest pain worsening on inspiration, acute shortness of breath, and palpitations.',
    historyFa:
      'دیروز پس از پرواز ۱۱ ساعته رسیده است؛ ساق پای راست متورم، گرم و در لمس دردناک است (نشانه DVT).',
    historyEn:
      'Returned yesterday from an 11-hour flight; right calf is asymmetrically swollen, warm, and tender (DVT sign).',
    vitals: [
      { id: 'hr', value: '118', unit: 'BPM', status: 'elevated' },
      { id: 'bp', value: '108/68', unit: 'mmHg', status: 'normal' },
      { id: 'spo2', value: '87', unit: '%', status: 'critical' },
      { id: 'temp', value: '37.2', unit: '°C', status: 'normal' },
      { id: 'rr', value: '26', unit: '/min', status: 'elevated' },
    ],
    tests: [
      {
        id: 'pe_ddimer',
        yield: 'key',
        status: 'critical',
        valueFa: 'D-Dimer 3,420 ng/mL',
        valueEn: 'D-Dimer 3,420 ng/mL',
        refRange: '< 500 ng/mL',
        meterPercent: 94,
        nameFa: 'دی‌دایمر و پروفایل انعقادی',
        nameEn: 'D-Dimer & Coagulation Panel',
        summaryFa:
          'افزایش بسیار شدید D-Dimer نشانگر تخریب فعال فیبرین و وجود لخته بزرگ در عروق است.',
        summaryEn:
          'Markedly elevated D-Dimer reflects active fibrin breakdown from significant thromboembolism.',
      },
      {
        id: 'pe_ctpa',
        yield: 'key',
        status: 'critical',
        valueFa: 'لخته در شریان ریوی راست',
        valueEn: 'Right Pulmonary Artery Clot',
        refRange: 'Patent pulmonary arteries',
        meterPercent: 96,
        nameFa: 'سی‌تی آنژیوگرافی ریه (CTPA)',
        nameEn: 'CT Pulmonary Angiography',
        summaryFa:
          'نقص پرشدگی واضح در شریان اصلی ریه راست و فشار روی بطن راست (تأیید قطعی PE).',
        summaryEn:
          'Clear intraluminal filling defect in right main pulmonary artery with mild RV strain (confirms PE).',
      },
      {
        id: 'pe_abg',
        yield: 'supportive',
        status: 'low',
        valueFa: 'PaO₂ 58 · PaCO₂ 31',
        valueEn: 'PaO₂ 58 · PaCO₂ 31',
        refRange: 'PaO₂ 80–100 · PaCO₂ 35–45',
        meterPercent: 78,
        nameFa: 'گازهای خون شریانی (ABG)',
        nameEn: 'Arterial Blood Gas (ABG)',
        summaryFa:
          'هایپوکسمی واقعی همراه با آلکالوز تنفسی ناشی از هیپرونتیلاسیون و اختلال تهویه/پرفیوژن.',
        summaryEn:
          'True hypoxemia with respiratory alkalosis caused by V/Q mismatch and hyperventilation.',
      },
      {
        id: 'pe_ecg',
        yield: 'supportive',
        status: 'elevated',
        valueFa: 'تاکیکاردی + الگوی S1Q3T3',
        valueEn: 'Sinus Tachy + S1Q3T3',
        refRange: 'Normal sinus rhythm',
        meterPercent: 68,
        nameFa: 'نوار قلب ۱۲ لید (ECG)',
        nameEn: '12-Lead ECG',
        summaryFa:
          'نشانه فشار حاد بطن راست بدون صعود قطعه ST انفارکتوس.',
        summaryEn:
          'Acute right-ventricular strain pattern without STEMI ST elevation.',
      },
      {
        id: 'pe_troponin',
        yield: 'rule_out',
        status: 'elevated',
        valueFa: 'تروپونین ۰.۰۶ ng/mL',
        valueEn: 'Troponin 0.06 ng/mL',
        refRange: '< 0.04 ng/mL',
        meterPercent: 52,
        nameFa: 'تروپونین قلبی (Troponin I)',
        nameEn: 'Cardiac Troponin I',
        summaryFa:
          'افزایش خفیف به‌علت کشش بطن راست (نه انفارکتوس گسترده کرونری).',
        summaryEn:
          'Mildly elevated from right-ventricular wall stretch rather than primary coronary occlusion.',
      },
    ],
    differentials: [
      {
        id: 'pulmonary_embolism',
        isCorrect: true,
        labelFa: 'آمبولی حاد ریه (Pulmonary Embolism)',
        labelEn: 'Acute Pulmonary Embolism (PE)',
        rationaleFa:
          'کاملاً درست! بی‌حرکتی پرواز، تورم ساق پا، افت اکسیژن (۸۷٪)، D-Dimer بالا و CTPA تشخیص آمبولی ریه را قطعی می‌کنند.',
        rationaleEn:
          'Spot on! Post-flight immobilization, calf swelling, SpO₂ 87%, high D-Dimer, and CTPA confirm PE.',
      },
      {
        id: 'pneumothorax',
        isCorrect: false,
        labelFa: 'پنوموتوراکس خودبه‌خودی',
        labelEn: 'Spontaneous Pneumothorax',
        rationaleFa:
          'تورم یک‌طرفه ساق پا و D-Dimer بالای ۳۴۰۰ به منشأ لخته عروقی (DVT → PE) اشاره دارد، نه هوا در فضای جنب.',
        rationaleEn:
          'Unilateral calf swelling and D-Dimer >3,400 point to venous thromboembolism rather than pleural air.',
      },
      {
        id: 'acute_pericarditis',
        isCorrect: false,
        labelFa: 'پریکاردیت حاد',
        labelEn: 'Acute Pericarditis',
        rationaleFa:
          'پریکاردیت به‌تنهایی افت شدید SpO₂ به ۸۷٪ و لخته شریان ریوی ایجاد نمی‌کند.',
        rationaleEn:
          'Pericarditis alone does not produce severe hypoxemia (SpO₂ 87%) or a pulmonary artery filling defect.',
      },
      {
        id: 'copd_flare',
        isCorrect: false,
        labelFa: 'تشدید بیماری مزمن ریه (COPD)',
        labelEn: 'COPD Exacerbation',
        rationaleFa:
          'بیمار سابقه COPD یا احتباس CO₂ ندارد (PaCO₂ پایین است) و لخته شریانی در CTPA دیده می‌شود.',
        rationaleEn:
          'No COPD history or CO₂ retention (PaCO₂ is low), while CTPA directly shows vascular occlusion.',
      },
    ],
    treatments: [
      {
        id: 'o2_anticoagulation',
        isCorrect: true,
        labelFa: 'اکسیژن‌درمانی حمایتی + شروع فوری ضدانعقاد (هپارین)',
        labelEn: 'Supplemental O₂ + Immediate Anticoagulation (Heparin)',
        rationaleFa:
          'اکسیژن هیپوکسی را اصلاح می‌کند و ضدانعقاد از بزرگ‌تر شدن لخته و مهاجرت آمبولی جدید جلوگیری می‌کند.',
        rationaleEn:
          'Oxygen corrects hypoxemia while anticoagulation prevents clot propagation and recurrent emboli.',
      },
      {
        id: 'bronchodilator_only',
        isCorrect: false,
        labelFa: 'فقط اسپری برونکودیلاتور و ترخیص',
        labelEn: 'Bronchodilator Inhaler Only & Discharge',
        rationaleFa:
          'مشکل در انسداد رگ خونی ریه است نه اسپاسم برونش؛ ترخیص بیمار با PE می‌تواند کشنده باشد.',
        rationaleEn:
          'The obstruction is vascular, not bronchospasm; discharging an untreated PE is life-threatening.',
      },
      {
        id: 'nsaids_discharge',
        isCorrect: false,
        labelFa: 'مسکن ضدالتهاب و استراحت مطلق در منزل',
        labelEn: 'Oral NSAIDs & Home Bed Rest',
        rationaleFa:
          'استراحت مطلق بدون ضدانعقاد خطر ترومبوز بیشتر و ایست قلبی ریوی را بالا می‌برد.',
        rationaleEn:
          'Bed rest without anticoagulation dramatically increases risk of fatal clot progression.',
      },
    ],
    pearlFa:
      'آمبولی ریه باعث «عدم تطابق تهویه و خون‌رسانی» (V/Q Mismatch) می‌شود: حبابچه‌ها هوا دارند اما خون به‌علت لخته از مویرگ ریوی عبور نمی‌کند.',
    pearlEn:
      'Pulmonary embolism creates V/Q mismatch: alveoli receive air, but clotted pulmonary arteries block capillary blood perfusion.',
  },

  bacterial_meningitis: {
    id: 'bacterial_meningitis',
    code: 'DX-03',
    index: 2,
    category: 'acute_critical',
    primarySystem: 'nervous',
    targetAnatomyId: 'brain',
    targetScale: 'meso',
    visualMode: 'csf_profile',
    titleFa: 'مننژیت باکتریایی حاد',
    titleEn: 'Acute Bacterial Meningitis',
    subtitleFa: 'عصبی و ایمنی · التهاب پرده‌های مغز',
    subtitleEn: 'Neuro-Immune · Acute Meningeal Infection',
    patientProfileFa: 'دانشجوی ۱۹ ساله · تب ۳۹.۴°C، سردرد شدید و سفتی گردن',
    patientProfileEn: '19-year-old student · Fever 39.4°C, headache & stiff neck',
    chiefComplaintFa:
      'سردرد بسیار شدید ناگهانی، تب بالا، ترس از نور (فتوفوبیا) و ناتوانی در خم کردن گردن به جلو.',
    chiefComplaintEn:
      'Severe acute headache, high fever, intense photophobia, and inability to flex the neck forward.',
    historyFa:
      'ساکن خوابگاه دانشجویی؛ علائم از ۱۸ ساعت پیش شروع شده و طی چند ساعت اخیر دچار خواب‌آلودگی و گیجی خفیف شده است.',
    historyEn:
      'Lives in a college dormitory; symptoms started 18 hours ago and progressed rapidly to drowsiness and mild confusion.',
    vitals: [
      { id: 'hr', value: '112', unit: 'BPM', status: 'elevated' },
      { id: 'bp', value: '104/66', unit: 'mmHg', status: 'normal' },
      { id: 'spo2', value: '97', unit: '%', status: 'normal' },
      { id: 'temp', value: '39.4', unit: '°C', status: 'critical' },
      { id: 'rr', value: '22', unit: '/min', status: 'elevated' },
    ],
    tests: [
      {
        id: 'men_csf',
        yield: 'key',
        status: 'critical',
        valueFa: 'WBC 1,850 · قند ۲۸ · پروتئین ۲۱۰',
        valueEn: 'WBC 1,850 · Glu 28 · Prot 210',
        refRange: 'WBC <5 · Glu >50 · Prot <45',
        meterPercent: 96,
        nameFa: 'پونکسیون کمری و تحلیل CSF',
        nameEn: 'Lumbar Puncture (CSF Analysis)',
        summaryFa:
          'مایع مغزی-نخاعی کدر با غلبه نوتروفیل (۹۲٪)، افت شدید قند و افزایش پروتئین؛ الگوی کلاسیک مننژیت باکتریایی.',
        summaryEn:
          'Turbid CSF with 92% neutrophils, markedly low glucose, and elevated protein—classic bacterial meningitis.',
      },
      {
        id: 'men_cbc_culture',
        yield: 'key',
        status: 'critical',
        valueFa: 'WBC 19,400 · CRP 185',
        valueEn: 'WBC 19,400 · CRP 185',
        refRange: 'WBC 4–11k · CRP <10 mg/L',
        meterPercent: 90,
        nameFa: 'شمارش خون (CBC) و کشت خون',
        nameEn: 'CBC, CRP & Blood Cultures',
        summaryFa:
          'لکوسیتوز شدید با غلبه نوتروفیل و CRP بسیار بالا؛ کشت خون پیش از آنتی‌بیوتیک گرفته شد.',
        summaryEn:
          'Marked neutrophilic leukocytosis and high CRP; blood cultures drawn prior to antibiotics.',
      },
      {
        id: 'men_neuro_exam',
        yield: 'supportive',
        status: 'elevated',
        valueFa: 'برودزینسکی و کرنیگ مثبت',
        valueEn: 'Kernig & Brudzinski (+)',
        refRange: 'Supple neck, negative signs',
        meterPercent: 82,
        nameFa: 'معاینه عصبی و علائم مننژیال',
        nameEn: 'Neuro Exam & Meningeal Signs',
        summaryFa:
          'سفتی شدید گردن و رفلکس مثبت برودزینسکی بدون نقص عصبی کانونی.',
        summaryEn:
          'Marked nuchal rigidity with positive Brudzinski sign and no focal motor deficit.',
      },
      {
        id: 'men_head_ct',
        yield: 'supportive',
        status: 'normal',
        valueFa: 'بدون توده یا جابه‌جایی خط وسط',
        valueEn: 'No Mass / Midline Shift',
        refRange: 'Normal parenchyma',
        meterPercent: 18,
        nameFa: 'سی‌تی اسکن مغز (Head CT)',
        nameEn: 'Non-Contrast Head CT',
        summaryFa:
          'نبود خونریزی یا اثر فشاری را تأیید می‌کند تا پونکسیون کمری با ایمنی انجام شود.',
        summaryEn:
          'Rules out intracranial hemorrhage or mass effect, clearing lumbar puncture safely.',
      },
      {
        id: 'men_urinalysis',
        yield: 'rule_out',
        status: 'normal',
        valueFa: 'ادرار شفاف و طبیعی',
        valueEn: 'Normal Urinalysis',
        refRange: 'Negative nitrites/leukocytes',
        meterPercent: 15,
        nameFa: 'آزمایش کامل ادرار (U/A)',
        nameEn: 'Urinalysis (U/A)',
        summaryFa:
          'بدون عفونت ادراری؛ منشأ تب بالا در دستگاه عصبی مرکزی است.',
        summaryEn:
          'No urinary tract infection; fever originates from the central nervous system.',
      },
    ],
    differentials: [
      {
        id: 'bacterial_meningitis',
        isCorrect: true,
        labelFa: 'مننژیت باکتریایی حاد',
        labelEn: 'Acute Bacterial Meningitis',
        rationaleFa:
          'دقیق است! تب بالا، سفتی گردن، نوتروفیلی شدید در CSF و افت قند مایع مغزی-نخاعی تشخیص را قطعی می‌کند.',
        rationaleEn:
          'Correct! High fever, nuchal rigidity, neutrophilic CSF pleocytosis, and low CSF glucose confirm bacterial meningitis.',
      },
      {
        id: 'migraine_aura',
        isCorrect: false,
        labelFa: 'حمله میگرن کلاسیک',
        labelEn: 'Classic Migraine Attack',
        rationaleFa:
          'میگرن باعث تب ۳۹.۴ درجه، WBC بالای ۱۹ هزار و CSF چرکی نمی‌شود.',
        rationaleEn:
          'Migraine does not cause fever of 39.4°C, WBC 19,400, or purulent neutrophilic CSF.',
      },
      {
        id: 'viral_flu',
        isCorrect: false,
        labelFa: 'آنفلوانزای ویروسی ساده',
        labelEn: 'Uncomplicated Viral Influenza',
        rationaleFa:
          'عفونت ویروسی ساده قند CSF را به ۲۸ کاهش نمی‌دهد و نوتروفیل‌های CSF را به ۱۸۵۰ نمی‌رساند.',
        rationaleEn:
          'Simple influenza does not drop CSF glucose to 28 mg/dL or produce 1,850 CSF neutrophils.',
      },
      {
        id: 'subarachnoid_bleed',
        isCorrect: false,
        labelFa: 'خونریزی زیرعنکبوتیه (SAH)',
        labelEn: 'Subarachnoid Hemorrhage (SAH)',
        rationaleFa:
          'CT مغز خونریزی نشان نداده و تب بالا همراه با چرک باکتریایی در CSF مطرح‌کننده عفونت است.',
        rationaleEn:
          'Head CT shows no hemorrhage, while high fever and purulent CSF indicate bacterial infection.',
      },
    ],
    treatments: [
      {
        id: 'iv_antibiotics_dexamethasone',
        isCorrect: true,
        labelFa: 'آنتی‌بیوتیک وریدی وسیع‌الطیف فوری + دگزامتازون وریدی',
        labelEn: 'Immediate Empiric IV Antibiotics + IV Dexamethasone',
        rationaleFa:
          'هر دقیقه تأخیر در آنتی‌بیوتیک وریدی مرگ‌ومیر را افزایش می‌دهد؛ دگزامتازون التهاب مننژ و آسیب عصبی را می‌کاهد.',
        rationaleEn:
          'Immediate IV antibiotics save brain tissue, while dexamethasone dampens damaging meningeal inflammation.',
      },
      {
        id: 'oral_analgesic_rest',
        isCorrect: false,
        labelFa: 'مسکن خوراکی و استراحت در اتاق تاریک',
        labelEn: 'Oral Painkiller & Dark-Room Rest',
        rationaleFa:
          'بسیار خطرناک است! مننژیت باکتریایی درمان‌نشده طی چند ساعت به ادم مغزی و سپسیس کشنده منجر می‌شود.',
        rationaleEn:
          'Critical error! Untreated bacterial meningitis progresses within hours to cerebral edema and fatal sepsis.',
      },
      {
        id: 'antihistamine_hydration',
        isCorrect: false,
        labelFa: 'آنتی‌هیستامین و مایعات خوراکی',
        labelEn: 'Antihistamines & Oral Fluids',
        rationaleFa:
          'آنتی‌هیستامین هیچ اثری بر عفونت باکتریایی پرده‌های مغز ندارد.',
        rationaleEn:
          'Antihistamines have zero activity against bacterial CNS infection.',
      },
    ],
    pearlFa:
      'باکتری‌ها در مایع مغزی-نخاعی گلوکز را مصرف می‌کنند و نوتروفیل‌ها را فرامی‌خوانند؛ به همین دلیل قند CSF افت کرده و پروتئین بالا می‌رود.',
    pearlEn:
      'Bacteria and recruited neutrophils consume CSF glucose while breaching the blood-brain barrier, lowering glucose and raising protein.',
  },

  aki_hyperkalemia: {
    id: 'aki_hyperkalemia',
    code: 'DX-04',
    index: 3,
    category: 'organ_metabolic',
    primarySystem: 'urinary',
    targetAnatomyId: 'kidneys',
    targetScale: 'meso',
    visualMode: 'hyperkalemia_ecg',
    titleFa: 'نارسایی حاد کلیه و هیپرکالمی',
    titleEn: 'Acute Kidney Injury & Hyperkalemia',
    subtitleFa: 'ادراری و قلب · مسمومیت پتاسیم',
    subtitleEn: 'Renal-Cardiac · Critical Potassium Surge',
    patientProfileFa: 'بیمار ۶۳ ساله · کاهش شدید ادرار، ورم پا و ضعف عضلانی',
    patientProfileEn: '63-year-old · Minimal urine output, edema & weakness',
    chiefComplaintFa:
      'کاهش چشمگیر حجم ادرار طی ۳ روز گذشته، ضعف شدید اندام‌ها، تهوع و کندی ضربان قلب.',
    chiefComplaintEn:
      'Marked drop in urine output over 3 days, profound muscle weakness, nausea, and slowed heartbeat.',
    historyFa:
      'به‌دلیل کمردرد طی یک هفته دوز بالای مسکن‌های ضدالتهاب (NSAID) مصرف کرده و آب کمی نوشیده است.',
    historyEn:
      'Took high-dose NSAIDs for back pain over the past week alongside poor fluid intake.',
    vitals: [
      { id: 'hr', value: '54', unit: 'BPM', status: 'low' },
      { id: 'bp', value: '148/92', unit: 'mmHg', status: 'elevated' },
      { id: 'spo2', value: '95', unit: '%', status: 'normal' },
      { id: 'temp', value: '36.9', unit: '°C', status: 'normal' },
      { id: 'rr', value: '20', unit: '/min', status: 'normal' },
    ],
    tests: [
      {
        id: 'aki_renal_k',
        yield: 'key',
        status: 'critical',
        valueFa: 'K⁺ 6.7 · Cr 4.2 · BUN 68',
        valueEn: 'K⁺ 6.7 · Cr 4.2 · BUN 68',
        refRange: 'K⁺ 3.5–5.0 · Cr 0.7–1.2 mg/dL',
        meterPercent: 95,
        nameFa: 'پانل کلیه و الکترولیت‌ها',
        nameEn: 'Renal Panel & Serum Electrolytes',
        summaryFa:
          'هیپرکالمی بحرانی (۶.۷ mEq/L) همراه با جهش کراتینین (۴.۲) و اوره؛ خطر فوری ایست قلبی!',
        summaryEn:
          'Critical hyperkalemia (6.7 mEq/L) with sharp creatinine (4.2) and BUN rise; imminent arrhythmia risk.',
      },
      {
        id: 'aki_ecg',
        yield: 'key',
        status: 'critical',
        valueFa: 'موج T بلند نوک‌تیز + QRS پهن',
        valueEn: 'Peaked T-Waves + Wide QRS',
        refRange: 'QRS < 120 ms, normal T-wave',
        meterPercent: 92,
        nameFa: 'نوار قلب ۱۲ لید (ECG)',
        nameEn: '12-Lead ECG',
        summaryFa:
          'امواج T خیمه‌ای بلند و پهن شدن QRS (۱۳۲ میلی‌ثانیه)؛ علامت مستقیم مسمومیت پتاسیم روی غشای قلب.',
        summaryEn:
          'Tall tented T-waves with widened QRS (132 ms)—direct cardiac membrane toxicity from hyperkalemia.',
      },
      {
        id: 'aki_ultrasound',
        yield: 'supportive',
        status: 'normal',
        valueFa: 'بدون هیدرونفروز · مثانه خالی',
        valueEn: 'No Hydronephrosis · Empty Bladder',
        refRange: 'No urinary obstruction',
        meterPercent: 25,
        nameFa: 'سونوگرافی کلیه و مثانه',
        nameEn: 'Renal & Bladder Ultrasound',
        summaryFa:
          'انسداد مجاری ادراری رد شد؛ آسیب کلیوی از نوع پیش‌کلیوی/توبولی ناشی از NSAID و کم‌آبی است.',
        summaryEn:
          'Rules out post-renal obstruction; points to NSAID-induced intrinsic/pre-renal kidney injury.',
      },
      {
        id: 'aki_urinalysis',
        yield: 'supportive',
        status: 'elevated',
        valueFa: 'کست‌های گرانولار قهوه‌ای',
        valueEn: 'Muddy Brown Granular Casts',
        refRange: 'No cellular casts',
        meterPercent: 74,
        nameFa: 'آزمایش میکروسکوپی ادرار',
        nameEn: 'Urinalysis & Microscopy',
        summaryFa:
          'کست‌های گرانولار نشانه نکروز حاد توبولی کلیه (ATN) است.',
        summaryEn:
          'Muddy brown granular casts are hallmark findings of acute tubular necrosis (ATN).',
      },
      {
        id: 'aki_glucose',
        yield: 'rule_out',
        status: 'normal',
        valueFa: 'قند خون ۱۰۲ mg/dL',
        valueEn: 'Blood Glucose 102 mg/dL',
        refRange: '70–110 mg/dL',
        meterPercent: 22,
        nameFa: 'قند خون ناشتا / رندوم',
        nameEn: 'Capillary Blood Glucose',
        summaryFa:
          'قند خون طبیعی است و هیپرکالمی ناشی از DKA نیست.',
        summaryEn:
          'Normal glucose rules out diabetic ketoacidosis as the potassium driver.',
      },
    ],
    differentials: [
      {
        id: 'aki_hyperkalemia',
        isCorrect: true,
        labelFa: 'نارسایی حاد کلیه (AKI) همراه با هیپرکالمی بحرانی',
        labelEn: 'Acute Kidney Injury (AKI) with Critical Hyperkalemia',
        rationaleFa:
          'دقیق است! مصرف بالای NSAID، کراتینین ۴.۲، پتاسیم ۶.۷ و امواج T نوک‌تیز ECG تشخیص را قطعی می‌کنند.',
        rationaleEn:
          'Correct! NSAID nephrotoxicity, Cr 4.2, K⁺ 6.7, and peaked T-waves with wide QRS confirm AKI + hyperkalemia.',
      },
      {
        id: 'kidney_stone_colic',
        isCorrect: false,
        labelFa: 'قولنج ساده سنگ کلیه',
        labelEn: 'Uncomplicated Kidney Stone Colic',
        rationaleFa:
          'سونوگرافی انسداد و هیدرونفروز ندارد و درد کولیکی پهلو گزارش نشده است.',
        rationaleEn:
          'Ultrasound shows no hydronephrosis or obstructing stone, and clinical picture is severe tubular injury.',
      },
      {
        id: 'hypoglycemia',
        isCorrect: false,
        labelFa: 'افت شدید قند خون (هیپوگلیسمی)',
        labelEn: 'Severe Hypoglycemia',
        rationaleFa:
          'قند خون ۱۰۲ طبیعی است؛ ضعف عضلانی و برادیکاردی ناشی از پتاسیم ۶.۷ است.',
        rationaleEn:
          'Glucose is normal (102 mg/dL); weakness and bradycardia stem from K⁺ 6.7 mEq/L.',
      },
      {
        id: 'heart_failure_only',
        isCorrect: false,
        labelFa: 'نارسایی مزمن قلبی بدون مشکل کلیوی',
        labelEn: 'Isolated Chronic Heart Failure',
        rationaleFa:
          'جهش کراتینین به ۴.۲، کست‌های ادراری و پتاسیم ۶.۷ منشأ حاد کلیوی را اثبات می‌کند.',
        rationaleEn:
          'Acute creatinine rise to 4.2, granular casts, and K⁺ 6.7 prove primary acute renal failure.',
      },
    ],
    treatments: [
      {
        id: 'calcium_gluconate_shift_k',
        isCorrect: true,
        labelFa: 'کلسیم گلوکونات وریدی (حفاظت قلب) + انسولین/دکستروز + قطع فوری NSAID',
        labelEn: 'IV Calcium Gluconate + Insulin/Dextrose Shift + Stop NSAIDs',
        rationaleFa:
          'عالی! کلسیم فوراً غشای قلب را پایدار می‌کند، انسولین پتاسیم را به درون سلول می‌برد و قطع NSAID از آسیب بیشتر کلیه جلوگیری می‌کند.',
        rationaleEn:
          'Optimal! Calcium stabilizes cardiac membranes immediately, insulin/dextrose shifts K⁺ intracellularly, and stopping NSAIDs protects nephrons.',
      },
      {
        id: 'potassium_supplement',
        isCorrect: false,
        labelFa: 'تزریق سرم حاوی پتاسیم کلراید',
        labelEn: 'Infuse IV Potassium Chloride',
        rationaleFa:
          'فاجعه‌بار است! پتاسیم خون ۶.۷ است و تزریق پتاسیم اضافه باعث فیبریلاسیون بطنی و ایست قلبی فوری می‌شود.',
        rationaleEn:
          'Lethal error! Potassium is already 6.7 mEq/L; adding potassium triggers immediate cardiac arrest.',
      },
      {
        id: 'high_dose_nsaid',
        isCorrect: false,
        labelFa: 'ادامه مسکن NSAID برای درد بیمار',
        labelEn: 'Continue High-Dose NSAIDs',
        rationaleFa:
          'NSAIDها با مهار پروستاگلاندین، شریانچه آوران کلیه را تنگ کرده و نارسایی کلیه را شدیدتر می‌کنند.',
        rationaleEn:
          'NSAIDs constrict renal afferent arterioles by blocking prostaglandins, worsening renal failure.',
      },
    ],
    pearlFa:
      'در نوار قلب هیپرکالمی، اولویت شماره یک «کلسیم گلوکونات وریدی» است تا پیش از افت پتاسیم، غشای میوکارد در برابر ایست قلبی محافظت شود.',
    pearlEn:
      'When hyperkalemia alters the ECG (peaked T-waves/wide QRS), IV calcium gluconate comes first to stabilize the myocardium immediately.',
  },

  anaphylaxis: {
    id: 'anaphylaxis',
    code: 'DX-05',
    index: 4,
    category: 'acute_critical',
    primarySystem: 'immune',
    targetAnatomyId: 'bronchi',
    targetScale: 'meso',
    visualMode: 'hemodynamic_shock',
    titleFa: 'شوک آنافیلاکسی حاد',
    titleEn: 'Acute Anaphylactic Shock',
    subtitleFa: 'ایمنی و راه هوایی · واکنش آلرژیک سیستمیک',
    subtitleEn: 'Immune & Airway · Systemic Mast-Cell Crisis',
    patientProfileFa: 'بیمار ۳۱ ساله · کهیر سراسری، ورم زبان و افت فشار ناگهانی',
    patientProfileEn: '31-year-old · Generalized hives, tongue swelling & hypotension',
    chiefComplaintFa:
      '۱۰ دقیقه پس از صرف غذا دچار خارش و کهیر سراسری، تورم لب و زبان، صدای خس‌خس تنفسی و سرگیجه شدید شده است.',
    chiefComplaintEn:
      'Ten minutes after a meal, developed generalized hives, lip/tongue swelling, hoarse stridor, and severe dizziness.',
    historyFa:
      'سابقه حساسیت شدید به بادام‌زمینی؛ احتمال تماس پنهان در سس غذا وجود دارد و قلم اپی‌نفرین همراه نداشته است.',
    historyEn:
      'Known severe peanut allergy; likely hidden peanut oil in restaurant sauce, without an auto-injector on hand.',
    vitals: [
      { id: 'hr', value: '134', unit: 'BPM', status: 'critical' },
      { id: 'bp', value: '78/46', unit: 'mmHg', status: 'critical' },
      { id: 'spo2', value: '86', unit: '%', status: 'critical' },
      { id: 'temp', value: '36.7', unit: '°C', status: 'normal' },
      { id: 'rr', value: '30', unit: '/min', status: 'critical' },
    ],
    tests: [
      {
        id: 'ana_airway_exam',
        yield: 'key',
        status: 'critical',
        valueFa: 'استریدور دمی + ورم زبان کوچک',
        valueEn: 'Inspiratory Stridor + Uvular Edema',
        refRange: 'Patent airway, clear lungs',
        meterPercent: 98,
        nameFa: 'ارزیابی راه هوایی و سمع ریه',
        nameEn: 'Airway & Lung Auscultation',
        summaryFa:
          'تورم حنجره (استریدور) همراه با ویزینگ منتشر ریوی؛ خطر انسداد کامل راه هوایی در چند دقیقه.',
        summaryEn:
          'Upper airway laryngeal edema (stridor) plus diffuse expiratory wheezing—imminent airway closure.',
      },
      {
        id: 'ana_skin_hemo',
        yield: 'key',
        status: 'critical',
        valueFa: 'کهیر منتشر · فشار ۷۸/۴۶',
        valueEn: 'Diffuse Urticaria · BP 78/46',
        refRange: 'BP ~120/80 · Clear skin',
        meterPercent: 94,
        nameFa: 'معاینه پوست و پرفیوژن عروقی',
        nameEn: 'Skin & Hemodynamic Exam',
        summaryFa:
          'گشادی شدید عروق ناشی از هیستامین (شوک توزیعی) همراه با کهیر سراسری و پرشدگی مویرگی ۴ ثانیه.',
        summaryEn:
          'Histamine-driven distributive vasodilation shock with generalized urticaria and 4-second capillary refill.',
      },
      {
        id: 'ana_oximetry',
        yield: 'supportive',
        status: 'critical',
        valueFa: 'SpO₂ 86% (رو به افت)',
        valueEn: 'SpO₂ 86% (Falling)',
        refRange: '95–100%',
        meterPercent: 86,
        nameFa: 'پالس اکسیمتری پیوسته',
        nameEn: 'Continuous Pulse Oximetry',
        summaryFa:
          'هیپوکسمی حاد به‌علت ادم راه هوایی و برونکواسپاسم هم‌زمان.',
        summaryEn:
          'Acute hypoxemia from combined upper airway swelling and severe bronchospasm.',
      },
      {
        id: 'ana_tryptase',
        yield: 'supportive',
        status: 'elevated',
        valueFa: 'نمونه تریپتاز ارسال شد (آزمایش تأییدی)',
        valueEn: 'Serum Tryptase Drawn (Confirmatory)',
        refRange: '< 11.4 ng/mL (never delay treatment)',
        meterPercent: 70,
        nameFa: 'تریپتاز سرم (آزادسازی ماست‌سل)',
        nameEn: 'Serum Tryptase (Mast-Cell Marker)',
        summaryFa:
          'تشخیص آنافیلاکسی «بالینی» است؛ تریپتاز فقط پس از نجات بیمار برای تأیید آزمایشگاهی بررسی می‌شود.',
        summaryEn:
          'Anaphylaxis is a clinical diagnosis; tryptase confirms mast-cell degranulation later—never delay epinephrine for labs.',
      },
      {
        id: 'ana_ecg',
        yield: 'rule_out',
        status: 'elevated',
        valueFa: 'تاکیکاردی سینوسی ۱۳۴ · بدون ST↑',
        valueEn: 'Sinus Tachy 134 · No ST↑',
        refRange: '60–100 BPM',
        meterPercent: 60,
        nameFa: 'نوار قلب ۱۲ لید (ECG)',
        nameEn: '12-Lead ECG',
        summaryFa:
          'تاکیکاردی جبرانی در پاسخ به افت فشار؛ شواهدی از انفارکتوس قلبی دیده نمی‌شود.',
        summaryEn:
          'Compensatory sinus tachycardia from distributive hypotension; no acute MI pattern.',
      },
    ],
    differentials: [
      {
        id: 'anaphylaxis',
        isCorrect: true,
        labelFa: 'شوک آنافیلاکسی حاد (Anaphylaxis)',
        labelEn: 'Acute Anaphylactic Shock',
        rationaleFa:
          'دقیق است! درگیری هم‌زمان پوست (کهیر/ورم زبان)، راه هوایی (استریدور/ویزینگ) و گردش خون (فشار ۷۸/۴۶) پس از تماس غذایی یعنی آنافیلاکسی.',
        rationaleEn:
          'Correct! Rapid multi-system involvement—skin hives/angioedema, airway stridor, and hypotension after peanut exposure—is classic anaphylaxis.',
      },
      {
        id: 'panic_attack',
        isCorrect: false,
        labelFa: 'حمله اضطراب (پانیک)',
        labelEn: 'Acute Panic Attack',
        rationaleFa:
          'پانیک باعث ورم زبان، کهیر سراسری، SpO₂ ۸۶٪ و افت فشار به ۷۸/۴۶ نمی‌شود.',
        rationaleEn:
          'Panic attacks do not cause tongue edema, diffuse hives, SpO₂ 86%, or shock-level hypotension (78/46).',
      },
      {
        id: 'acute_mi',
        isCorrect: false,
        labelFa: 'سکته حاد قلبی (STEMI)',
        labelEn: 'Acute Myocardial Infarction',
        rationaleFa:
          'نوار قلب صعود ST ندارد و ادم راه هوایی با کهیر پس از آلرژن غذایی کاملاً واکنش ایمنی است.',
        rationaleEn:
          'ECG lacks ST elevation, and acute urticaria plus laryngeal edema after food exposure is immune-mediated.',
      },
      {
        id: 'food_poisoning',
        isCorrect: false,
        labelFa: 'مسمومیت غذایی ساده',
        labelEn: 'Simple Food Poisoning',
        rationaleFa:
          'مسمومیت غذایی طی ۱۰ دقیقه استریدور حنجره و شوک آلرژیک با کهیر سراسری ایجاد نمی‌کند.',
        rationaleEn:
          'Food poisoning does not trigger laryngeal stridor and distributive shock with hives within 10 minutes.',
      },
    ],
    treatments: [
      {
        id: 'im_epinephrine_o2',
        isCorrect: true,
        labelFa: 'اپی‌نفرین عضلانی فوری (عضله ران) + اکسیژن + خواباندن با بالا بردن پاها',
        labelEn: 'Immediate IM Epinephrine (Mid-Thigh) + High-Flow O₂ + Supine Position',
        rationaleFa:
          'نجات‌بخش! اپی‌نفرین عضلانی با اثر آلفا و بتا، عروق را منقبض، برونش‌ها را باز و آزادسازی هیستامین را متوقف می‌کند.',
        rationaleEn:
          'Life-saving! IM epinephrine reverses vasodilation, dilates airways, and blocks further mast-cell histamine release.',
      },
      {
        id: 'oral_antihistamine_wait',
        isCorrect: false,
        labelFa: 'قرص آنتی‌هیستامین خوراکی و ۲۰ دقیقه انتظار',
        labelEn: 'Oral Antihistamine & Observe 20 Minutes',
        rationaleFa:
          'خطر مرگ فوری! آنتی‌هیستامین جلوی شوک و انسداد راه هوایی را نمی‌گیرد و تأخیر در اپی‌نفرین کشنده است.',
        rationaleEn:
          'Fatal delay! Oral antihistamines cannot reverse laryngeal edema or shock—IM epinephrine is mandatory first-line.',
      },
      {
        id: 'cold_compress_only',
        isCorrect: false,
        labelFa: 'کمپرس سرد روی کهیرها و نشاندن عمودی بیمار',
        labelEn: 'Cold Compress & Keep Patient Upright',
        rationaleFa:
          'نشاندن عمودی بیمار در شوک آنافیلاکسی باعث سندرم بطن خالی و ایست قلبی ناگهانی می‌شود.',
        rationaleEn:
          'Keeping a hypotensive anaphylaxis patient upright risks sudden empty-ventricle cardiac arrest.',
      },
    ],
    pearlFa:
      'آنافیلاکسی یک تشخیص بالینی فوری است: هرگز برای آزمایش خون صبر نکنید—اپی‌نفرین عضلانی در سطح قدامی-خارجی ران خط اول نجات است.',
    pearlEn:
      'Anaphylaxis is a clinical emergency: never wait for lab tests—IM epinephrine in the anterolateral thigh is the immediate first-line rescue.',
  },
};

export const DIAGNOSTIC_CASE_LIST: readonly DiagnosticCaseSpec[] =
  DIAGNOSTIC_CASE_IDS.map((id) => DIAGNOSTIC_CASES[id]);

export function getDiagnosticCaseSpec(
  caseId: DiagnosticCaseId,
): DiagnosticCaseSpec {
  return DIAGNOSTIC_CASES[caseId];
}

export function createInitialClinicalDiagnosticsState(): ClinicalDiagnosticsState {
  return {
    view: 'hub',
    activeCaseId: null,
    activeRun: null,
    lastResult: null,
    caseResults: {},
  };
}

export function openDiagnosticCase(
  state: ClinicalDiagnosticsState,
  caseId: DiagnosticCaseId,
): ClinicalDiagnosticsState {
  const spec = DIAGNOSTIC_CASES[caseId];
  if (!spec) {
    return state;
  }

  return {
    ...state,
    view: 'case_active',
    activeCaseId: caseId,
    lastResult: null,
    activeRun: {
      caseId,
      stage: 'investigating',
      orderedTestIds: [],
      attemptedDifferentialIds: [],
      attemptedTreatmentIds: [],
      diagnosticMistakes: 0,
      treatmentMistakes: 0,
      feedbackType: null,
      feedbackFa: '',
      feedbackEn: '',
      elapsedSeconds: 0,
    },
  };
}

export function orderDiagnosticTest(
  state: ClinicalDiagnosticsState,
  testId: string,
): ClinicalDiagnosticsState {
  if (state.view !== 'case_active' || !state.activeRun) {
    return state;
  }
  const spec = DIAGNOSTIC_CASES[state.activeRun.caseId];
  const test = spec.tests.find((item) => item.id === testId);
  if (!test || state.activeRun.orderedTestIds.includes(testId)) {
    return state;
  }

  const nextOrdered = [...state.activeRun.orderedTestIds, testId];

  return {
    ...state,
    activeRun: {
      ...state.activeRun,
      orderedTestIds: nextOrdered,
      feedbackType: 'info',
      feedbackFa: `${test.nameFa}: ${test.summaryFa}`,
      feedbackEn: `${test.nameEn}: ${test.summaryEn}`,
    },
  };
}

export function submitDifferentialDiagnosis(
  state: ClinicalDiagnosticsState,
  optionId: string,
): ClinicalDiagnosticsState {
  if (
    state.view !== 'case_active' ||
    !state.activeRun ||
    state.activeRun.stage !== 'investigating'
  ) {
    return state;
  }

  const spec = DIAGNOSTIC_CASES[state.activeRun.caseId];
  const option = spec.differentials.find((item) => item.id === optionId);
  if (!option) {
    return state;
  }

  const attempted = state.activeRun.attemptedDifferentialIds.includes(optionId)
    ? state.activeRun.attemptedDifferentialIds
    : [...state.activeRun.attemptedDifferentialIds, optionId];

  if (option.isCorrect) {
    return {
      ...state,
      activeRun: {
        ...state.activeRun,
        stage: 'treating',
        attemptedDifferentialIds: attempted,
        feedbackType: 'correct',
        feedbackFa: option.rationaleFa,
        feedbackEn: option.rationaleEn,
      },
    };
  }

  return {
    ...state,
    activeRun: {
      ...state.activeRun,
      attemptedDifferentialIds: attempted,
      diagnosticMistakes: state.activeRun.diagnosticMistakes + 1,
      feedbackType: 'error',
      feedbackFa: option.rationaleFa,
      feedbackEn: option.rationaleEn,
    },
  };
}

export function evaluateDiagnosticRun(
  run: ActiveDiagnosticRun,
): DiagnosticCaseResult {
  const spec = DIAGNOSTIC_CASES[run.caseId];
  const keyTests = spec.tests.filter((item) => item.yield === 'key');
  const totalKeyTests = Math.max(1, keyTests.length);
  const keyTestsFound = keyTests.filter((item) =>
    run.orderedTestIds.includes(item.id),
  ).length;
  const unnecessaryTests = run.orderedTestIds.filter((id) => {
    const found = spec.tests.find((item) => item.id === id);
    return found?.yield === 'rule_out';
  }).length;

  const totalMistakes = Math.max(
    0,
    run.diagnosticMistakes + run.treatmentMistakes,
  );
  const accuracyPercent = Math.max(
    35,
    Math.min(100, Math.round(100 - totalMistakes * 22)),
  );

  // Efficiency rewards identifying key tests without ordering every single rule-out test
  const keyCoverageRatio = keyTestsFound / totalKeyTests;
  const efficiencyRaw = Math.round(
    keyCoverageRatio * 85 + 15 - unnecessaryTests * 12,
  );
  const efficiencyPercent = Math.max(40, Math.min(100, efficiencyRaw));

  const safeElapsed = Number.isFinite(run.elapsedSeconds)
    ? Math.max(1, Math.round(run.elapsedSeconds))
    : 1;
  const speedBonus = Math.max(0, Math.min(120, Math.round(120 - safeElapsed * 0.6)));
  const rawScore =
    520 +
    keyTestsFound * 130 +
    speedBonus -
    totalMistakes * 140 -
    unnecessaryTests * 35;
  const score = Math.max(200, Math.min(1000, Math.round(rawScore)));

  let stars: 1 | 2 | 3 = 1;
  if (totalMistakes === 0 && keyTestsFound >= totalKeyTests && score >= 800) {
    stars = 3;
  } else if (totalMistakes <= 1 && score >= 620) {
    stars = 2;
  }

  return {
    caseId: run.caseId,
    score,
    stars,
    testsOrdered: run.orderedTestIds.length,
    keyTestsFound,
    totalKeyTests,
    diagnosticMistakes: run.diagnosticMistakes,
    treatmentMistakes: run.treatmentMistakes,
    accuracyPercent,
    efficiencyPercent,
    elapsedSeconds: safeElapsed,
  };
}

export function submitTreatmentPlan(
  state: ClinicalDiagnosticsState,
  optionId: string,
): ClinicalDiagnosticsState {
  if (
    state.view !== 'case_active' ||
    !state.activeRun ||
    state.activeRun.stage !== 'treating'
  ) {
    return state;
  }

  const spec = DIAGNOSTIC_CASES[state.activeRun.caseId];
  const option = spec.treatments.find((item) => item.id === optionId);
  if (!option) {
    return state;
  }

  const attempted = state.activeRun.attemptedTreatmentIds.includes(optionId)
    ? state.activeRun.attemptedTreatmentIds
    : [...state.activeRun.attemptedTreatmentIds, optionId];

  if (!option.isCorrect) {
    return {
      ...state,
      activeRun: {
        ...state.activeRun,
        attemptedTreatmentIds: attempted,
        treatmentMistakes: state.activeRun.treatmentMistakes + 1,
        feedbackType: 'error',
        feedbackFa: option.rationaleFa,
        feedbackEn: option.rationaleEn,
      },
    };
  }

  const completedRun: ActiveDiagnosticRun = {
    ...state.activeRun,
    attemptedTreatmentIds: attempted,
    feedbackType: 'correct',
    feedbackFa: option.rationaleFa,
    feedbackEn: option.rationaleEn,
  };

  const result = evaluateDiagnosticRun(completedRun);
  const existing = state.caseResults[result.caseId];
  const shouldUpdateBest =
    !existing ||
    result.stars > existing.stars ||
    (result.stars === existing.stars && result.score >= existing.score);

  const nextCaseResults: ClinicalDiagnosticsState['caseResults'] =
    shouldUpdateBest
      ? {
          ...state.caseResults,
          [result.caseId]: result,
        }
      : state.caseResults;

  return {
    ...state,
    view: 'case_debrief',
    activeRun: completedRun,
    lastResult: result,
    caseResults: nextCaseResults,
  };
}

export function tickDiagnosticCase(
  state: ClinicalDiagnosticsState,
  deltaSeconds: number,
): ClinicalDiagnosticsState {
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
      elapsedSeconds: state.activeRun.elapsedSeconds + deltaSeconds,
    },
  };
}

export function returnToDiagnosticsHub(
  state: ClinicalDiagnosticsState,
): ClinicalDiagnosticsState {
  if (
    state.view === 'hub' &&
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

export function computeDiagnosticRank(
  solvedCount: number,
  totalStars: number,
  averageAccuracy: number,
): DiagnosticRank {
  if (solvedCount >= DIAGNOSTIC_CASE_IDS.length) {
    if (totalStars >= 14 && averageAccuracy >= 95) {
      return 'attending';
    }
    if (totalStars >= 11) {
      return 'chief_resident';
    }
    return 'resident';
  }
  if (solvedCount >= 3) {
    return 'resident';
  }
  return 'intern';
}

export function computeClinicalDiagnosticsSummary(
  state: ClinicalDiagnosticsState,
): ClinicalDiagnosticsSummary {
  const totalCases = DIAGNOSTIC_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let solvedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let accuracySum = 0;

  for (const id of DIAGNOSTIC_CASE_IDS) {
    const res = state.caseResults[id];
    if (res) {
      solvedCount += 1;
      totalStars += res.stars;
      totalScore += res.score;
      accuracySum += res.accuracyPercent;
    }
  }

  const averageAccuracy =
    solvedCount > 0 ? Math.round(accuracySum / solvedCount) : 0;

  return {
    solvedCount,
    totalCases,
    isComplete: solvedCount === totalCases,
    totalStars,
    maxStars,
    totalScore,
    averageAccuracy,
    rank: computeDiagnosticRank(solvedCount, totalStars, averageAccuracy),
  };
}

export function openDiagnosticsCompleteView(
  state: ClinicalDiagnosticsState,
): ClinicalDiagnosticsState {
  const summary = computeClinicalDiagnosticsSummary(state);
  if (!summary.isComplete) {
    return state;
  }
  return {
    ...state,
    view: 'clinic_complete',
    activeRun: null,
  };
}
