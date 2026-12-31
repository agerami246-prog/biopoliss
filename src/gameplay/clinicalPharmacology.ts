import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const PHARMACOLOGY_CASE_IDS = [
  'hypertensive_ckd',
  'acute_asthma_beta',
  'afib_anticoag',
  'urosepsis_renal',
  'hepatic_analgesia',
] as const;

export type PharmacologyCaseId = (typeof PHARMACOLOGY_CASE_IDS)[number];

export type PharmacologyCategory =
  | 'cardio_renal'
  | 'acute_therapeutic'
  | 'hepatic_metabolic';

export type PharmacologyFilterCategory = 'all' | PharmacologyCategory;

export type PharmacologyView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type PharmacologyStep = 'audit' | 'mechanism' | 'titration';

export type DoseZone = 'subtherapeutic' | 'therapeutic' | 'toxic';

export type PharmacologyRank =
  | 'pharmacy_intern'
  | 'clinical_pharmacist'
  | 'senior_pharmacologist'
  | 'chief_therapeutics';

export interface ActiveMedicationItem {
  id: string;
  nameFa: string;
  nameEn: string;
  doseFa: string;
  doseEn: string;
  flag: 'routine' | 'caution' | 'hazard';
}

export interface OrganMetricItem {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface PharmacologyOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface DoseTitrationSpec {
  drugNameFa: string;
  drugNameEn: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  initialDose: number;
  therapeuticMin: number;
  therapeuticMax: number;
  optimalDose: number;
  halfLifeHours: number;
  targetEffectFa: string;
  targetEffectEn: string;
  subtherapeuticNoteFa: string;
  subtherapeuticNoteEn: string;
  therapeuticNoteFa: string;
  therapeuticNoteEn: string;
  toxicNoteFa: string;
  toxicNoteEn: string;
}

export interface PharmacologyCaseSpec {
  id: PharmacologyCaseId;
  code: string;
  index: number;
  category: PharmacologyCategory;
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
  allergyNoteFa: string;
  allergyNoteEn: string;
  organMetrics: readonly OrganMetricItem[];
  currentMedications: readonly ActiveMedicationItem[];
  auditPromptFa: string;
  auditPromptEn: string;
  auditOptions: readonly PharmacologyOptionSpec[];
  mechanismPromptFa: string;
  mechanismPromptEn: string;
  mechanismOptions: readonly PharmacologyOptionSpec[];
  titration: DoseTitrationSpec;
  monitoringPromptFa: string;
  monitoringPromptEn: string;
  monitoringOptions: readonly PharmacologyOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActivePharmacologyRun {
  caseId: PharmacologyCaseId;
  step: PharmacologyStep;
  attemptedAuditIds: string[];
  attemptedMechanismIds: string[];
  attemptedMonitoringIds: string[];
  selectedDose: number;
  selectedMonitoringId: string | null;
  safetyMistakes: number;
  titrationMistakes: number;
  feedbackType: 'info' | 'correct' | 'error' | null;
  feedbackFa: string;
  feedbackEn: string;
  elapsedSeconds: number;
}

export interface PharmacologyCaseResult {
  caseId: PharmacologyCaseId;
  score: number;
  stars: 1 | 2 | 3;
  safetyMistakes: number;
  titrationMistakes: number;
  safetyAccuracyPercent: number;
  dosePrecisionPercent: number;
  finalDose: number;
  elapsedSeconds: number;
}

export interface ClinicalPharmacologyState {
  view: PharmacologyView;
  activeCaseId: PharmacologyCaseId | null;
  activeRun: ActivePharmacologyRun | null;
  lastResult: PharmacologyCaseResult | null;
  caseResults: Partial<Record<PharmacologyCaseId, PharmacologyCaseResult>>;
}

export interface ClinicalPharmacologySummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageSafetyAccuracy: number;
  averageDosePrecision: number;
  rank: PharmacologyRank;
}

export interface DoseSimulationResult {
  dose: number;
  zone: DoseZone;
  peakConcentrationPct: number;
  troughConcentrationPct: number;
  precisionPercent: number;
  curvePoints: readonly { hour: number; level: number }[];
}

export const PHARMACOLOGY_CASES: Record<PharmacologyCaseId, PharmacologyCaseSpec> = {
  hypertensive_ckd: {
    id: 'hypertensive_ckd',
    code: 'RX-01',
    index: 0,
    category: 'cardio_renal',
    primarySystem: 'circulatory',
    targetAnatomyId: 'heart',
    targetScale: 'meso',
    titleFa: 'بحران فشار خون در نارسایی کلیه',
    titleEn: 'Hypertensive Crisis in CKD',
    subtitleFa: 'قلب و کلیه · تعدیل دوز و تداخل NSAID',
    subtitleEn: 'Cardio-Renal · Titratable Infusion & NSAID Risk',
    patientProfileFa: 'بیمار ۶۴ ساله · فشار ۱۸۸/۱۰۸ · eGFR 28 · پتاسیم ۵.۳',
    patientProfileEn: '64-year-old · BP 188/108 · eGFR 28 · K⁺ 5.3',
    clinicalSummaryFa:
      'بیمار با سردرد پس‌سری شدید، تنگی نفس خفیف و فشار ۱۸۸/۱۰۸ مراجعه کرده است. طی دو هفته اخیر برای زانودرد خودسرانه ایبوپروفن با دوز بالا مصرف کرده است.',
    clinicalSummaryEn:
      'Presents with severe occipital headache, mild dyspnea, and BP 188/108 mmHg after two weeks of high-dose over-the-counter ibuprofen for knee pain.',
    allergyNoteFa: 'حساسیت به سولفونامیدها (راش پوستی)',
    allergyNoteEn: 'Sulfonamide allergy (cutaneous rash)',
    organMetrics: [
      { id: 'bp', labelFa: 'فشار خون', labelEn: 'Blood Pressure', value: '188/108', unit: 'mmHg', status: 'critical' },
      { id: 'egfr', labelFa: 'عملکرد کلیه', labelEn: 'eGFR', value: '28', unit: 'mL/min', status: 'critical' },
      { id: 'k', labelFa: 'پتاسیم سرم', labelEn: 'Serum K⁺', value: '5.3', unit: 'mEq/L', status: 'caution' },
      { id: 'hr', labelFa: 'ضربان قلب', labelEn: 'Heart Rate', value: '88', unit: 'BPM', status: 'normal' },
    ],
    currentMedications: [
      {
        id: 'ibuprofen',
        nameFa: 'ایبوپروفن (NSAID)',
        nameEn: 'Ibuprofen (NSAID)',
        doseFa: '۸۰۰ میلی‌گرم هر ۸ ساعت',
        doseEn: '800 mg TID (OTC)',
        flag: 'hazard',
      },
      {
        id: 'lisinopril',
        nameFa: 'لیزینوپریل (ACEi)',
        nameEn: 'Lisinopril (ACEi)',
        doseFa: '۲۰ میلی‌گرم روزانه',
        doseEn: '20 mg daily',
        flag: 'caution',
      },
      {
        id: 'spironolactone',
        nameFa: 'اسپیرونولاکتون',
        nameEn: 'Spironolactone',
        doseFa: '۲۵ میلی‌گرم روزانه',
        doseEn: '25 mg daily',
        flag: 'caution',
      },
    ],
    auditPromptFa: 'کدام تداخل دارویی یا منع مصرف، عامل اصلی افت کلیوی و تشدید بحران فشار خون است؟',
    auditPromptEn: 'Which drug interaction or contraindication is driving the renal drop and blood pressure surge?',
    auditOptions: [
      {
        id: 'nsaid_triple_whammy',
        isCorrect: true,
        labelFa: 'ایبوپروفن همراه با ACEi و اسپیرونولاکتون (تنگ شدن شریانچه کلیوی + احتباس آب و پتاسیم)',
        labelEn: 'Ibuprofen + ACEi & Spironolactone (afferent vasoconstriction, sodium retention & K⁺ rise)',
        rationaleFa:
          'دقیق است! NSAID با مهار پروستاگلاندین‌های کلیوی، اثر ضد فشار خون را خنثی کرده و خطر آسیب حاد کلیه و هیپرکالمی را شدیداً بالا می‌برد.',
        rationaleEn:
          'Correct! NSAIDs block renal vasodilatory prostaglandins, blunting antihypertensives while precipitating AKI and hyperkalemia.',
      },
      {
        id: 'sulfa_ccb_cross',
        isCorrect: false,
        labelFa: 'حساسیت به سولفا مانع مطلق تمام مسدودکننده‌های کانال کلسیم است',
        labelEn: 'Sulfa allergy strictly contraindicates all calcium channel blockers',
        rationaleFa:
          'مسدودکننده‌های کانال کلسیم دی‌هیدروپیریدینی ساختار سولفونامیدی ندارند و در حساسیت سولفا ایمن هستند.',
        rationaleEn:
          'Dihydropyridine calcium channel blockers contain no sulfonamide moiety and are safe in sulfa allergy.',
      },
      {
        id: 'lisinopril_time',
        isCorrect: false,
        labelFa: 'زمان مصرف صبحگاهی لیزینوپریل علت اصلی فشار ۱۸۸/۱۰۸ است',
        labelEn: 'Morning dosing of Lisinopril alone explains BP 188/108',
        rationaleFa:
          'زمان مصرف به‌تنهایی باعث افت eGFR به ۲۸ و بحران فشار خون نمی‌شود؛ عامل کلیدی، افزوده شدن NSAID است.',
        rationaleEn:
          'Dosing time alone does not drop eGFR to 28 or trigger hypertensive crisis; high-dose NSAID intake is the driver.',
      },
    ],
    mechanismPromptFa: 'پس از قطع ایبوپروفن، کدام گزینه درمانی ایمن‌ترین کنترل قابل تنظیم فشار را در CKD فراهم می‌کند؟',
    mechanismPromptEn: 'After stopping ibuprofen, which pharmacotherapy offers the safest titratable BP control in CKD?',
    mechanismOptions: [
      {
        id: 'iv_nicardipine',
        isCorrect: true,
        labelFa: 'انفوزیون وریدی نیکاردیپین (مسدودکننده کانال کلسیم قابل تنظیم بدون احتباس پتاسیم)',
        labelEn: 'IV Nicardipine infusion (titratable dihydropyridine CCB without K⁺ retention)',
        rationaleFa:
          'انتخاب عالی! نیکاردیپین با اتساع شریانچه‌ها، کاهش تدریجی و دقیق MAP را بدون تجمع متابولیت سمی کلیوی فراهم می‌کند.',
        rationaleEn:
          'Optimal choice! Nicardipine smoothly dilates arterioles for controlled MAP reduction without renal toxic accumulation.',
      },
      {
        id: 'add_potassium_diuretic',
        isCorrect: false,
        labelFa: 'افزایش دوز اسپیرونولاکتون به ۱۰۰ میلی‌گرم',
        labelEn: 'Escalate Spironolactone to 100 mg daily',
        rationaleFa:
          'خطرناک است! با eGFR 28 و پتاسیم ۵.۳، افزایش اسپیرونولاکتون باعث هیپرکالمی کشنده می‌شود و اثر فوری ندارد.',
        rationaleEn:
          'Unsafe! With eGFR 28 and K⁺ 5.3, escalating spironolactone risks lethal hyperkalemia and lacks acute titration.',
      },
      {
        id: 'high_dose_nitroprusside',
        isCorrect: false,
        labelFa: 'انفوزیون طولانی نیتروپروساید با دوز بالا',
        labelEn: 'Prolonged high-dose IV Sodium Nitroprusside',
        rationaleFa:
          'در نارسایی شدید کلیه (eGFR 28)، متابولیت تیوسیانات نیتروپروساید تجمع یافته و مسمومیت سیانید/تیوسیانات ایجاد می‌کند.',
        rationaleEn:
          'In severe CKD (eGFR 28), nitroprusside accumulates thiocyanate and increases cyanide toxicity risk.',
      },
    ],
    titration: {
      drugNameFa: 'انفوزیون وریدی نیکاردیپین',
      drugNameEn: 'IV Nicardipine Infusion',
      unit: 'mg/hr',
      min: 2,
      max: 15,
      step: 0.5,
      initialDose: 2.5,
      therapeuticMin: 5,
      therapeuticMax: 8.5,
      optimalDose: 6.5,
      halfLifeHours: 1.5,
      targetEffectFa: 'کاهش ایمن ۱۵ تا ۲۰ درصدی فشار متوسط شریانی (MAP) در ساعت اول',
      targetEffectEn: 'Safe 15–20% MAP reduction over the first hour without organ hypoperfusion',
      subtherapeuticNoteFa: 'دوز زیرمحدوده درمانی: فشار همچنان بالای ۱۷۵ باقی می‌ماند و خطر آسیب مغزی-قلبی ادامه دارد.',
      subtherapeuticNoteEn: 'Sub-therapeutic rate: severe hypertension persists (>175 systolic) with ongoing target-organ stress.',
      therapeuticNoteFa: 'محدوده درمانی ایمن: اتساع عروق کنترل‌شده با حفظ خون‌رسانی مغز و کلیه‌ها.',
      therapeuticNoteEn: 'Therapeutic window achieved: smooth arteriolar vasodilation preserving cerebral and renal perfusion.',
      toxicNoteFa: 'هشدار افت ناگهانی فشار! کاهش بیش از ۲۵٪ MAP باعث ایسکمی مغزی و تاکیکاردی بازتابی می‌شود.',
      toxicNoteEn: 'Over-titration hazard! Dropping MAP >25% rapidly risks watershed cerebral ischemia and reflex tachycardia.',
    },
    monitoringPromptFa: 'حیاتی‌ترین پایش بالینی حین انفوزیون چیست؟',
    monitoringPromptEn: 'Select the essential safety monitoring protocol during infusion:',
    monitoringOptions: [
      {
        id: 'serial_map_renal',
        isCorrect: true,
        labelFa: 'پایش مداوم فشار خون/MAP هر ۵ تا ۱۵ دقیقه + برون‌ده ادراری و پتاسیم سرم',
        labelEn: 'Serial BP/MAP every 5–15 min + urine output & serum potassium',
        rationaleFa:
          'دقیق است! پایش دقیق MAP مانع افت شدید خون‌رسانی مغز و کلیه شده و تعقیب پتاسیم ایمنی قلب را تضمین می‌کند.',
        rationaleEn:
          'Correct! Tight MAP surveillance prevents hypoperfusion while renal output and K⁺ checks safeguard heart and kidneys.',
      },
      {
        id: 'weekly_lipid',
        isCorrect: false,
        labelFa: 'چک چربی خون یک ماه بعد بدون پایش مداوم فشار',
        labelEn: 'Routine lipid panel next month without continuous BP tracking',
        rationaleFa:
          'انفوزیون وازودیلاتور وریدی نیازمند پایش دقیقه‌ای فشار خون است؛ تأخیر در پایش می‌تواند به شوک منجر شود.',
        rationaleEn:
          'IV vasodilator infusions require minute-by-minute BP tracking to prevent precipitous hypotension.',
      },
      {
        id: 'daily_hemoglobin_only',
        isCorrect: false,
        labelFa: 'فقط آزمایش هموگلوبین روزانه',
        labelEn: 'Daily hemoglobin check only',
        rationaleFa:
          'هموگلوبین به‌تنهایی تغییرات فوری فشار خون و آسیب حاد کلیه را آشکار نمی‌کند.',
        rationaleEn:
          'Hemoglobin alone misses rapid hemodynamic shifts and acute renal/electrolyte changes.',
      },
    ],
    pearlFa:
      'قانون «تداخل سه‌گانه کلیوی» (Triple Whammy): ترکیب NSAID + مهارکننده ACE/ARB + دیورتیک، جریان خون گلومرولی را به‌شدت افت می‌دهد.',
    pearlEn:
      'Remember the "Renal Triple Whammy": combining an NSAID with an ACEi/ARB and diuretic sharply reduces glomerular filtration.',
  },

  acute_asthma_beta: {
    id: 'acute_asthma_beta',
    code: 'RX-02',
    index: 1,
    category: 'acute_therapeutic',
    primarySystem: 'respiratory',
    targetAnatomyId: 'bronchi',
    targetScale: 'meso',
    titleFa: 'تشدید حاد آسم و تداخل بتابلوکر',
    titleEn: 'Acute Asthma & Beta-Blocker Conflict',
    subtitleFa: 'تنفس و گیرنده‌های بتا-۲ · برونکودیلاتاسیون ایمن',
    subtitleEn: 'Respiratory · β₂-Receptor Pharmacology',
    patientProfileFa: 'بیمار ۲۹ ساله · ویزینگ شدید · SpO₂ 90% · ضربان ۱۱۴',
    patientProfileEn: '29-year-old · Severe wheezing · SpO₂ 90% · HR 114',
    clinicalSummaryFa:
      'بیمار مبتلا به آسم که دو روز پس از شروع داروی جدید برای لرزش دست دچار تنگی نفس پیشرونده، سرفه خشک و افت اکسیژن به ۹۰٪ شده است.',
    clinicalSummaryEn:
      'Patient with known asthma developed progressive dyspnea, diffuse wheezing, and SpO₂ 90% two days after starting a new medication for hand tremor.',
    allergyNoteFa: 'بدون حساسیت دارویی ثبت‌شده',
    allergyNoteEn: 'No known drug allergies',
    organMetrics: [
      { id: 'spo2', labelFa: 'اکسیژن خون', labelEn: 'SpO₂', value: '90', unit: '%', status: 'critical' },
      { id: 'pef', labelFa: 'حداکثر جریان بازدم', labelEn: 'Peak Flow', value: '42', unit: '% pred', status: 'critical' },
      { id: 'hr', labelFa: 'ضربان قلب', labelEn: 'Heart Rate', value: '114', unit: 'BPM', status: 'caution' },
      { id: 'k', labelFa: 'پتاسیم سرم', labelEn: 'Serum K⁺', value: '3.7', unit: 'mEq/L', status: 'normal' },
    ],
    currentMedications: [
      {
        id: 'propranolol',
        nameFa: 'پروپرانولول (بتابلوکر غیرانتخابی)',
        nameEn: 'Propranolol (Non-selective β-blocker)',
        doseFa: '۴۰ میلی‌گرم هر ۱۲ ساعت',
        doseEn: '40 mg BID',
        flag: 'hazard',
      },
      {
        id: 'fluticasone',
        nameFa: 'اسپری فلوتیکازون (کورتون استنشاقی)',
        nameEn: 'Fluticasone Inhaler (ICS)',
        doseFa: '۲۵۰ میکروگرم دو بار در روز',
        doseEn: '250 mcg BID',
        flag: 'routine',
      },
    ],
    auditPromptFa: 'کدام داروی فعلی با فیزیولوژی راه‌های هوایی این بیمار در تضاد مستقیم است؟',
    auditPromptEn: 'Which active medication directly conflicts with this patient’s airway physiology?',
    auditOptions: [
      {
        id: 'propranolol_beta2',
        isCorrect: true,
        labelFa: 'پروپرانولول؛ مسدود کردن گیرنده‌های β₂ برونش باعث برونکواسپاسم شدید و خنثی شدن اسپری نجات می‌شود',
        labelEn: 'Propranolol blocks bronchial β₂ receptors, triggering bronchospasm and blunting rescue inhalers',
        rationaleFa:
          'کاملاً درست! بتابلوکرهای غیرانتخابی (β₁ و β₂) در بیماران آسمی باعث انقباض شدید عضله صاف نایژک‌ها می‌شوند.',
        rationaleEn:
          'Spot on! Non-selective beta-blockers antagonize airway β₂ receptors, causing severe bronchoconstriction.',
      },
      {
        id: 'fluticasone_ics',
        isCorrect: false,
        labelFa: 'اسپری فلوتیکازون علت انقباض ناگهانی برونش‌ها است',
        labelEn: 'Fluticasone inhaler caused the acute bronchospasm',
        rationaleFa:
          'کورتون استنشاقی درمان نگهدارنده ضدالتهاب آسم است و عامل حمله حاد ناشی از بتابلوکر نیست.',
        rationaleEn:
          'Inhaled corticosteroids are foundational anti-inflammatory controller therapy, not the trigger here.',
      },
      {
        id: 'oxygen_suppression',
        isCorrect: false,
        labelFa: 'تجویز اکسیژن در آسم جوان ۲۹ ساله ممنوع است',
        labelEn: 'Supplemental oxygen is contraindicated in acute asthma',
        rationaleFa:
          'برعکس؛ در SpO₂ 90% اکسیژن مکمل برای حفظ اشباع ۹۴–۹۸٪ ضروری است.',
        rationaleEn:
          'Incorrect; with SpO₂ at 90%, supplemental oxygen targeting 94–98% is essential.',
      },
    ],
    mechanismPromptFa: 'بهترین ترکیب دارویی خط اول برای گشاد کردن فوری راه‌های هوایی و مهار التهاب چیست؟',
    mechanismPromptEn: 'Select the optimal first-line pharmacologic mechanism to reopen airways and halt inflammation:',
    mechanismOptions: [
      {
        id: 'saba_steroid',
        isCorrect: true,
        labelFa: 'آگونیست سریع β₂ نبولایز (سالبوتامول/آلبوترول) + کورتیکواستروئید سیستمیک + قطع پروپرانولول',
        labelEn: 'Nebulized Short-Acting β₂-Agonist (Albuterol) + Systemic Corticosteroid + Hold Propranolol',
        rationaleFa:
          'عالی! تحریک گیرنده‌های β₂ با افزایش cAMP عضله صاف برونش را شل می‌کند و کورتون التهاب راه هوایی را کنترل می‌کند.',
        rationaleEn:
          'Optimal! β₂ stimulation raises smooth-muscle cAMP for rapid bronchodilation while steroids suppress airway inflammation.',
      },
      {
        id: 'iv_morphine',
        isCorrect: false,
        labelFa: 'مورفین وریدی برای آرام کردن احساس تنگی نفس',
        labelEn: 'IV Morphine to calm air hunger',
        rationaleFa:
          'خطرناک است! اپیوئیدها مرکز تنفس را تضعیف کرده و آزادسازی هیستامین می‌توانند برونکواسپاسم را تشدید کنند.',
        rationaleEn:
          'Dangerous! Opioids depress respiratory drive and histamine release can worsen bronchospasm.',
      },
      {
        id: 'oral_antihistamine',
        isCorrect: false,
        labelFa: 'فقط قرص آنتی‌هیستامین خوراکی',
        labelEn: 'Oral antihistamine tablet alone',
        rationaleFa:
          'آنتی‌هیستامین‌ها اثر برونکودیلاتوری سریع روی حمله حاد آسم ندارند و تأخیر در درمان خطرناک است.',
        rationaleEn:
          'Antihistamines do not rapidly reverse acute asthmatic bronchospasm.',
      },
    ],
    titration: {
      drugNameFa: 'نبولایزر سالبوتامول (آلبوترول)',
      drugNameEn: 'Nebulized Albuterol (Salbutamol)',
      unit: 'mg/hr',
      min: 0.5,
      max: 10,
      step: 0.5,
      initialDose: 1.0,
      therapeuticMin: 2.5,
      therapeuticMax: 5.0,
      optimalDose: 3.5,
      halfLifeHours: 3.0,
      targetEffectFa: 'اتساع مؤثر برونش‌ها و بالا بردن SpO₂ به ≥۹۵٪ با حفظ پایداری ریتم قلب',
      targetEffectEn: 'Effective bronchodilation raising SpO₂ ≥95% while keeping cardiac rhythm stable',
      subtherapeuticNoteFa: 'دوز ناکافی: عبور هوا همچنان محدود و ویزینگ بازدمی شدید باقی می‌ماند.',
      subtherapeuticNoteEn: 'Sub-therapeutic dose: airflow obstruction and severe expiratory wheezing persist.',
      therapeuticNoteFa: 'محدوده درمانی دقیق: شل شدن عضلات صاف نایژک‌ها و بهبود فوری تبادل اکسیژن.',
      therapeuticNoteEn: 'Therapeutic window: bronchial smooth muscle relaxes cleanly with rapid SpO₂ recovery.',
      toxicNoteFa: 'دوز سمی β₂: تاکیکاردی شدید (>۱۴۵)، لرزش و افت پتاسیم سرم (هیپوکالمی) با خطر آریتمی!',
      toxicNoteEn: 'β₂ toxicity zone: severe tachycardia (>145 BPM), tremor, and intracellular K⁺ shift causing hypokalemia!',
    },
    monitoringPromptFa: 'کدام پایش ایمنی هنگام دریافت دوزهای مکرر آگونیست β₂ ضروری است؟',
    monitoringPromptEn: 'Which safety monitoring is essential during repeated β₂-agonist therapy?',
    monitoringOptions: [
      {
        id: 'spo2_hr_potassium',
        isCorrect: true,
        labelFa: 'پالس اکسیمتری مداوم، ریتم/ضربان قلب (ECG) و پایش پتاسیم سرم (خطر هیپوکالمی)',
        labelEn: 'Continuous SpO₂, heart rate/ECG & serum K⁺ monitoring (hypokalemia risk)',
        rationaleFa:
          'دقیق است! آگونیست‌های β₂ پمپ Na⁺/K⁺-ATPase را فعال کرده و پتاسیم را به داخل سلول می‌برند؛ پایش قلب و پتاسیم کلیدی است.',
        rationaleEn:
          'Correct! β₂-agonists drive K⁺ into cells via Na⁺/K⁺-ATPase; watching SpO₂, heart rhythm, and K⁺ prevents arrhythmia.',
      },
      {
        id: 'serum_bilirubin',
        isCorrect: false,
        labelFa: 'فقط اندازه‌گیری بیلی‌روبین مستقیم',
        labelEn: 'Direct bilirubin level only',
        rationaleFa:
          'بیلی‌روبین شاخص ایمنی فوری برونکودیلاتورهای استنشاقی یا اکسیژناسیون نیست.',
        rationaleEn:
          'Bilirubin does not monitor acute oxygenation or β₂-agonist cardiovascular safety.',
      },
      {
        id: 'urine_calcium',
        isCorrect: false,
        labelFa: 'جمع‌آوری کلسیم ادرار ۲۴ ساعته',
        labelEn: '24-hour urinary calcium collection',
        rationaleFa:
          'در بحران حاد تنفسی ارتباطی با پایش فوری راه هوایی و ریتم قلب ندارد.',
        rationaleEn:
          'Not relevant to acute respiratory distress or β₂-agonist monitoring.',
      },
    ],
    pearlFa:
      'تحریک گیرنده‌های β₂ علاوه بر گشاد کردن برونش‌ها، پتاسیم را به درون سلول‌ها هدایت می‌کند؛ به همین دلیل در دوزهای بالا باید ضربان قلب و K⁺ پایش شود.',
    pearlEn:
      'β₂-receptor activation both dilates bronchioles and shifts potassium intracellularly—always track HR and K⁺ at higher doses.',
  },

  afib_anticoag: {
    id: 'afib_anticoag',
    code: 'RX-03',
    index: 2,
    category: 'cardio_renal',
    primarySystem: 'circulatory',
    targetAnatomyId: 'aorta_arteries',
    targetScale: 'micro',
    titleFa: 'مسمومیت وارفارین و تداخل CYP450',
    titleEn: 'Warfarin Over-Anticoagulation & CYP Audit',
    subtitleFa: 'هموستاز و انعقاد · تنظیم دقیق INR',
    subtitleEn: 'Hemostasis · INR Reversal Window',
    patientProfileFa: 'بیمار ۷۱ ساله · فیبریلاسیون دهلیزی · INR 5.4 · کبودی و خونریزی لثه',
    patientProfileEn: '71-year-old · Atrial Fibrillation · INR 5.4 · Gum bleeding',
    clinicalSummaryFa:
      'بیمار با سابقه فیبریلاسیون دهلیزی تحت درمان وارفارین بوده که ۴ روز پس از شروع آنتی‌بیوتیک برونشیت و مسکن، دچار خونریزی لثه، کبودی وسیع و جهش INR به ۵.۴ شده است.',
    clinicalSummaryEn:
      'Anticoagulated AFib patient developed spontaneous gum bleeding, wide ecchymoses, and an INR spike to 5.4 four days after starting an antibiotic and pain reliever.',
    allergyNoteFa: 'بدون حساسیت دارویی',
    allergyNoteEn: 'No known drug allergies',
    organMetrics: [
      { id: 'inr', labelFa: 'شاخص INR', labelEn: 'INR', value: '5.4', unit: 'ratio', status: 'critical' },
      { id: 'hb', labelFa: 'هموگلوبین', labelEn: 'Hemoglobin', value: '12.6', unit: 'g/dL', status: 'normal' },
      { id: 'plt', labelFa: 'پلاکت خون', labelEn: 'Platelets', value: '215', unit: 'k/µL', status: 'normal' },
      { id: 'egfr', labelFa: 'عملکرد کلیه', labelEn: 'eGFR', value: '68', unit: 'mL/min', status: 'normal' },
    ],
    currentMedications: [
      {
        id: 'warfarin',
        nameFa: 'وارفارین (آنتاگونیست ویتامین K)',
        nameEn: 'Warfarin (VKA)',
        doseFa: '۵ میلی‌گرم روزانه',
        doseEn: '5 mg daily',
        flag: 'caution',
      },
      {
        id: 'clarithromycin',
        nameFa: 'کلاریترومایسین (مهارکننده CYP)',
        nameEn: 'Clarithromycin (CYP Inhibitor)',
        doseFa: '۵۰۰ میلی‌گرم هر ۱۲ ساعت',
        doseEn: '500 mg BID (4 days)',
        flag: 'hazard',
      },
      {
        id: 'naproxen',
        nameFa: 'ناپروکسن (NSAID)',
        nameEn: 'Naproxen (NSAID)',
        doseFa: '۵۰۰ میلی‌گرم هر ۱۲ ساعت',
        doseEn: '500 mg BID',
        flag: 'hazard',
      },
    ],
    auditPromptFa: 'کدام تداخل دارویی علت جهش ناگهانی INR به ۵.۴ و خونریزی مویرگی است؟',
    auditPromptEn: 'Which drug interaction triggered the acute INR surge to 5.4 and bleeding?',
    auditOptions: [
      {
        id: 'cyp_nsaid_bleed',
        isCorrect: true,
        labelFa: 'مهار متابولیسم کبدی وارفارین توسط کلاریترومایسین + تشدید خطر خونریزی گوارشی/پلاکتی با ناپروکسن',
        labelEn: 'Clarithromycin CYP inhibition elevating Warfarin levels + Naproxen platelet/bleeding synergy',
        rationaleFa:
          'دقیق است! ماکرولیدهایی مثل کلاریترومایسین پاکسازی وارفارین را مهار کرده و همراهی NSAID خطر خونریزی شدید را چندبرابر می‌کند.',
        rationaleEn:
          'Correct! Clarithromycin impairs warfarin clearance while NSAIDs disrupt platelet aggregation and gastric mucosa.',
      },
      {
        id: 'low_platelets_hit',
        isCorrect: false,
        labelFa: 'افت شدید پلاکت ناشی از هپارین (HIT)',
        labelEn: 'Heparin-induced thrombocytopenia (HIT)',
        rationaleFa:
          'پلاکت بیمار طبیعی (۲۱۵ هزار) است و بیمار هپارین دریافت نمی‌کند.',
        rationaleEn:
          'Platelets are normal (215k) and the patient is not receiving heparin.',
      },
      {
        id: 'renal_failure_warfarin',
        isCorrect: false,
        labelFa: 'قطع کامل دفع کلیوی وارفارین در eGFR 68',
        labelEn: 'Complete renal excretion failure of Warfarin at eGFR 68',
        rationaleFa:
          'وارفارین عمدتاً از طریق آنزیم‌های CYP کبدی متابولیزه می‌شود و eGFR بیمار نیز ۶۸ (مناسب) است.',
        rationaleEn:
          'Warfarin is hepatically metabolized via CYP enzymes and eGFR 68 is well preserved.',
      },
    ],
    mechanismPromptFa: 'با توجه به INR 5.4 و خونریزی مخاطی خفیف (بدون شوک)، بهترین اقدام فارماکولوژیک چیست؟',
    mechanismPromptEn: 'With INR 5.4 and mild mucosal bleeding (hemodynamically stable), choose the best intervention:',
    mechanismOptions: [
      {
        id: 'hold_warfarin_oral_vitk',
        isCorrect: true,
        labelFa: 'توقف موقت وارفارین + قطع کلاریترومایسین/ناپروکسن + تجویز دوز کم ویتامین K₁ خوراکی',
        labelEn: 'Hold Warfarin + Stop Clarithromycin/Naproxen + Low-dose Oral Vitamin K₁',
        rationaleFa:
          'دقیق است! دوز کم ویتامین K₁ خوراکی سنتز فاکتورهای انعقادی II, VII, IX, X را به‌تدریج بازگردانده و بدون ایجاد لخته ناگهانی INR را اصلاح می‌کند.',
        rationaleEn:
          'Correct! Low-dose oral Vitamin K₁ smoothly restores clotting factors II, VII, IX, and X without over-reversing into clot risk.',
      },
      {
        id: 'double_warfarin',
        isCorrect: false,
        labelFa: 'ادامه وارفارین و افزودن آسپرین برای پیشگیری از سکته',
        labelEn: 'Continue Warfarin and add Aspirin for stroke prevention',
        rationaleFa:
          'فاجعه‌بار است! در INR 5.4 افزودن آسپرین خطر خونریزی مغزی و گوارشی کشنده را شدیداً افزایش می‌دهد.',
        rationaleEn:
          'Hazardous! Adding aspirin at INR 5.4 sharply elevates intracranial and GI hemorrhage risk.',
      },
      {
        id: 'start_iv_heparin',
        isCorrect: false,
        labelFa: 'شروع فوری انفوزیون هپارین وریدی',
        labelEn: 'Initiate immediate IV Heparin bridge',
        rationaleFa:
          'خون بیمار بیش از حد رقیق است (INR 5.4)؛ تجویز ضدانعقاد اضافه خونریزی را تشدید می‌کند.',
        rationaleEn:
          'The patient is already severely over-anticoagulated; adding heparin worsens bleeding.',
      },
    ],
    titration: {
      drugNameFa: 'ویتامین K₁ خوراکی (فیتونادیون)',
      drugNameEn: 'Oral Vitamin K₁ (Phytonadione)',
      unit: 'mg',
      min: 0.5,
      max: 10,
      step: 0.5,
      initialDose: 0.5,
      therapeuticMin: 1.5,
      therapeuticMax: 3.0,
      optimalDose: 2.5,
      halfLifeHours: 6.0,
      targetEffectFa: 'بازگرداندن ایمن INR به محدوده ۲.۰ تا ۳.۰ طی ۲۴ ساعت بدون مقاومت به وارفارین',
      targetEffectEn: 'Gently restore INR toward 2.0–3.0 within 24 hours without warfarin resistance',
      subtherapeuticNoteFa: 'دوز زیرمحدوده: INR همچنان بالای ۴.۵ مانده و خطر خونریزی خودبه‌خودی ادامه دارد.',
      subtherapeuticNoteEn: 'Sub-therapeutic dose: INR remains >4.5 with persistent spontaneous bleeding risk.',
      therapeuticNoteFa: 'محدوده درمانی دقیق: اصلاح ایمن انعقاد با حفظ حفاظت در برابر لخته فیبریلاسیون دهلیزی.',
      therapeuticNoteEn: 'Therapeutic window: controlled hemostatic recovery while preserving AFib stroke protection.',
      toxicNoteFa: 'اصلاح بیش‌ازحد! دوز بالای ویتامین K باعث سقوط INR به زیر ۱.۵، مقاومت چندروزه به وارفارین و خطر لخته مغزی می‌شود.',
      toxicNoteEn: 'Over-reversal risk! High Vitamin K drops INR <1.5, causing prolonged warfarin resistance and AFib clot risk.',
    },
    monitoringPromptFa: 'پایش استاندارد پس از تجویز ویتامین K₁ و قطع تداخل چیست؟',
    monitoringPromptEn: 'Select the required follow-up monitoring after Vitamin K₁ administration:',
    monitoringOptions: [
      {
        id: 'recheck_inr_hb',
        isCorrect: true,
        labelFa: 'تکرار INR ظرف ۱۲ تا ۲۴ ساعت + پایش هموگلوبین و علائم خونریزی فعال',
        labelEn: 'Recheck INR in 12–24 hours + monitor hemoglobin & active bleeding signs',
        rationaleFa:
          'دقیق است! اوج اثر ویتامین K₁ خوراکی در ۱۲ تا ۲۴ ساعت ظاهر می‌شود و تکرار INR تصمیم ازسرگیری وارفارین را هدایت می‌کند.',
        rationaleEn:
          'Correct! Oral Vitamin K₁ peaks over 12–24 hours; repeat INR guides safe warfarin resumption.',
      },
      {
        id: 'check_inr_month',
        isCorrect: false,
        labelFa: 'تکرار INR یک ماه دیگر در ویزیت روتین',
        labelEn: 'Repeat INR in one month at routine visit',
        rationaleFa:
          'در INR بالای ۵، عدم پیگیری ۲۴ ساعته می‌تواند خونریزی پنهان یا افت بیش‌ازحد INR را نادیده بگیرد.',
        rationaleEn:
          'Waiting a month after INR 5.4 misses either ongoing bleeding or over-reversal thromboembolism.',
      },
      {
        id: 'tsh_panel',
        isCorrect: false,
        labelFa: 'فقط آزمایش هورمون تیروئید (TSH)',
        labelEn: 'Thyroid panel (TSH) only',
        rationaleFa:
          'آزمایش تیروئید جایگزین پایش مستقیم شاخص انعقادی INR نیست.',
        rationaleEn:
          'TSH does not track acute coagulation recovery.',
      },
    ],
    pearlFa:
      'وارفارین «پنجره درمانی باریک» دارد: هر داروی مهارکننده CYP450 می‌تواند ظرف چند روز INR را به ناحیه خونریزی پرتاب کند، و دوز بیش‌ازحد ویتامین K خطر لخته را برمی‌گرداند.',
    pearlEn:
      'Warfarin has a narrow therapeutic index: CYP inhibitors rapidly push INR into hemorrhage, while excessive Vitamin K swings patients into thrombosis.',
  },

  urosepsis_renal: {
    id: 'urosepsis_renal',
    code: 'RX-04',
    index: 3,
    category: 'acute_therapeutic',
    primarySystem: 'urinary',
    targetAnatomyId: 'kidneys',
    targetScale: 'meso',
    titleFa: 'اوروسپسیس و تعدیل دوز کلیوی آنتی‌بیوتیک',
    titleEn: 'Urosepsis & Renal Antibiotic Dosing',
    subtitleFa: 'ادراری و ایمنی · حساسیت پنی‌سیلین و eGFR پایین',
    subtitleEn: 'Antimicrobial Stewardship · Renal Adjustment',
    patientProfileFa: 'بیمار ۵۶ ساله · تب ۳۹.۲°C · eGFR 36 · آنافیلاکسی پنی‌سیلین',
    patientProfileEn: '56-year-old · Fever 39.2°C · eGFR 36 · Penicillin Anaphylaxis',
    clinicalSummaryFa:
      'بیمار دیابتی با عفونت شدید مجاری ادراری و علائم سپسیس (فشار ۹۴/۵۸، تب ۳۹.۲، WBC 18,500) بستری شده است. سابقه آنافیلاکسی شدید به پنی‌سیلین ثبت شده است.',
    clinicalSummaryEn:
      'Diabetic patient admitted with febrile urosepsis (BP 94/58, Temp 39.2°C, WBC 18,500) and a documented history of severe penicillin anaphylaxis.',
    allergyNoteFa: 'آنافیلاکسی شدید به پنی‌سیلین (ورم حنجره و افت فشار)',
    allergyNoteEn: 'Severe IgE penicillin anaphylaxis (laryngeal edema & shock)',
    organMetrics: [
      { id: 'temp', labelFa: 'دمای بدن', labelEn: 'Temp', value: '39.2', unit: '°C', status: 'critical' },
      { id: 'egfr', labelFa: 'عملکرد کلیه', labelEn: 'eGFR', value: '36', unit: 'mL/min', status: 'critical' },
      { id: 'bp', labelFa: 'فشار خون', labelEn: 'BP', value: '94/58', unit: 'mmHg', status: 'caution' },
      { id: 'lac', labelFa: 'لاکتات خون', labelEn: 'Lactate', value: '3.1', unit: 'mmol/L', status: 'caution' },
    ],
    currentMedications: [
      {
        id: 'metformin',
        nameFa: 'متفورمین (ضددیابت)',
        nameEn: 'Metformin',
        doseFa: '۱۰۰۰ میلی‌گرم هر ۱۲ ساعت',
        doseEn: '1000 mg BID',
        flag: 'hazard',
      },
      {
        id: 'atorvastatin',
        nameFa: 'آتورواستاتین',
        nameEn: 'Atorvastatin',
        doseFa: '۲۰ میلی‌گرم شبانه',
        doseEn: '20 mg nightly',
        flag: 'routine',
      },
    ],
    auditPromptFa: 'پیش از تجویز آنتی‌بیوتیک، کدام دو ریسک ایمنی باید هم‌زمان مهار شوند؟',
    auditPromptEn: 'Before prescribing antimicrobials, which paired safety risks must be flagged immediately?',
    auditOptions: [
      {
        id: 'pcn_anaphylaxis_metformin',
        isCorrect: true,
        labelFa: 'ممنوعیت پنی‌سیلین‌ها به‌دلیل آنافیلاکسی + توقف فوری متفورمین به‌علت سپسیس و eGFR 36 (خطر اسیدوز لاکتیک)',
        labelEn: 'Avoid penicillins due to anaphylaxis + hold Metformin in sepsis/eGFR 36 (lactic acidosis risk)',
        rationaleFa:
          'عالی! متفورمین در هیپوپرفیوژن سپتیک و افت eGFR باعث اسیدوز لاکتیک خطرناک می‌شود و پنی‌سیلین می‌تواند شوک آنافیلاکسی ایجاد کند.',
        rationaleEn:
          'Exact! Metformin in sepsis with impaired eGFR risks lactic acidosis, and penicillin exposure risks repeat anaphylaxis.',
      },
      {
        id: 'statin_sepsis_allergy',
        isCorrect: false,
        labelFa: 'آتورواستاتین باعث آنافیلاکسی به تمام آنتی‌بیوتیک‌ها می‌شود',
        labelEn: 'Atorvastatin causes anaphylaxis to all antibiotics',
        rationaleFa:
          'استاتین‌ها واکنش متقاطع آنافیلاکتیک با آنتی‌بیوتیک‌ها ندارند؛ ریسک واقعی متفورمین در سپسیس و آلرژی پنی‌سیلین است.',
        rationaleEn:
          'Statins do not cross-react with antibiotics; focus on penicillin anaphylaxis and metformin-associated lactic acidosis.',
      },
      {
        id: 'no_renal_adjust_needed',
        isCorrect: false,
        labelFa: 'در eGFR 36 هیچ نیازی به تعدیل دوز آنتی‌بیوتیک‌های دفع‌شونده از کلیه نیست',
        labelEn: 'No renal dose adjustment is required at eGFR 36',
        rationaleFa:
          'در eGFR زیر ۵۰، دوز کامل آنتی‌بیوتیک‌های کلیوی باعث تجمع سمی و تشنج یا آسیب بیشتر کلیه می‌شود.',
        rationaleEn:
          'Below eGFR 50, unadjusted renally cleared antibiotics accumulate rapidly and cause neuro/nephrotoxicity.',
      },
    ],
    mechanismPromptFa: 'کدام آنتی‌بیوتیک وریدی برای پوشش گرم‌منفی‌های اوروسپسیس در آنافیلاکسی پنی‌سیلین ایمن‌تر است؟',
    mechanismPromptEn: 'Which IV Gram-negative regimen is safest for urosepsis given severe penicillin anaphylaxis?',
    mechanismOptions: [
      {
        id: 'aztreonam_adjusted',
        isCorrect: true,
        labelFa: 'آزترئونام وریدی با دوز تعدیل‌شده کلیوی (مونوباکتام بدون واکنش متقاطع پنی‌سیلین) + قطع متفورمین',
        labelEn: 'Renally-adjusted IV Aztreonam (monobactam with zero penicillin cross-reactivity) + Hold Metformin',
        rationaleFa:
          'دقیق است! آزترئونام پوشش قوی علیه باسیل‌های گرم‌منفی ادراری دارد، فاقد حساسیت متقاطع با پنی‌سیلین است و با تعدیل دوز در CKD ایمن است.',
        rationaleEn:
          'Correct! Aztreonam covers urinary Gram-negative bacilli with virtually zero penicillin cross-reactivity when renally adjusted.',
      },
      {
        id: 'ampicillin_sulbactam',
        isCorrect: false,
        labelFa: 'آمپی‌سیلین-سولباکتام وریدی با دوز کامل',
        labelEn: 'Full-dose IV Ampicillin-Sulbactam',
        rationaleFa:
          'خطر مرگبار! آمپی‌سیلین از خانواده پنی‌سیلین‌هاست و در سابقه آنافیلاکسی شدید کاملاً ممنوع است.',
        rationaleEn:
          'Contraindicated! Ampicillin is a penicillin and risks fatal anaphylaxis here.',
      },
      {
        id: 'oral_nitrofurantoin',
        isCorrect: false,
        labelFa: 'نیتروفورانتوئین خوراکی (درمان سیستیت ساده)',
        labelEn: 'Oral Nitrofurantoin',
        rationaleFa:
          'نیتروفورانتوئین به بافت کلیه و خون نمی‌رسد و در eGFR زیر ۴۵ و سپسیس ناکارآمد و سمی است.',
        rationaleEn:
          'Nitrofurantoin fails to achieve renal/blood levels for urosepsis and is contraindicated in low eGFR.',
      },
    ],
    titration: {
      drugNameFa: 'آزترئونام وریدی (مجموع دوز ۲۴ ساعته در eGFR 36)',
      drugNameEn: 'IV Aztreonam (Total Daily Renal Dose)',
      unit: 'g/day',
      min: 1.0,
      max: 8.0,
      step: 0.5,
      initialDose: 7.0,
      therapeuticMin: 2.5,
      therapeuticMax: 4.0,
      optimalDose: 3.0,
      halfLifeHours: 4.5,
      targetEffectFa: 'حفظ غلظت بالای MIC برای ریشه‌کنی عفونت بدون تجمع سمی در کلیه',
      targetEffectEn: 'Maintain Time > MIC for bacterial clearance without renal trough accumulation',
      subtherapeuticNoteFa: 'دوز زیرمحدوده: غلظت خون زیر MIC می‌افتد و باکتریمی سپتیک کنترل نمی‌شود.',
      subtherapeuticNoteEn: 'Sub-therapeutic dose: concentration drops below MIC, allowing sepsis progression.',
      therapeuticNoteFa: 'دوز تعدیل‌شده ایمن: پوشش مؤثر گرم‌منفی هم‌راستا با کلیرانس کلیوی eGFR 36.',
      therapeuticNoteEn: 'Optimal renal dosing: effective Gram-negative kill matched to eGFR 36 clearance.',
      toxicNoteFa: 'تجمع بیش‌ازحد دوز! با نیمه‌عمر طولانی در CKD، دوز کامل ۶–۸ گرم خطر سمیت عصبی و کلیوی دارد.',
      toxicNoteEn: 'Renal accumulation zone! Prolonged half-life in CKD causes excessive troughs and neuro/renal toxicity.',
    },
    monitoringPromptFa: 'کدام مجموعه آزمایشی روند پاسخ به درمان و ایمنی کلیوی را تأیید می‌کند؟',
    monitoringPromptEn: 'Choose the essential clinical monitoring panel for sepsis and renal dosing:',
    monitoringOptions: [
      {
        id: 'cr_lactate_cultures',
        isCorrect: true,
        labelFa: 'پایش روزانه کراتینین/eGFR، لاکتات خون و نتیجه کشت خون/ادرار برای هدفمندسازی درمان',
        labelEn: 'Serial creatinine/eGFR, blood lactate & blood/urine cultures for de-escalation',
        rationaleFa:
          'دقیق است! افت لاکتات پاسخ همودینامیک را نشان می‌دهد، eGFR تعدیل دوز را هدایت می‌کند و کشت‌ها آنتی‌بیوتیک را دقیق‌تر می‌کنند.',
        rationaleEn:
          'Correct! Falling lactate confirms resuscitation, eGFR guides ongoing dosing, and cultures enable antimicrobial stewardship.',
      },
      {
        id: 'iron_ferritin',
        isCorrect: false,
        labelFa: 'فقط سطح آهن و فریتین سرم',
        labelEn: 'Serum iron and ferritin only',
        rationaleFa:
          'آهن سرم معیار کنترل عفونت حاد یا پاکسازی کلیوی آنتی‌بیوتیک نیست.',
        rationaleEn:
          'Iron studies do not track acute sepsis response or renal clearance.',
      },
      {
        id: 'vitamin_d',
        isCorrect: false,
        labelFa: 'سنجش ویتامین D و کلسیم ناشتا',
        labelEn: 'Fasting Vitamin D and calcium',
        rationaleFa:
          'در مدیریت حاد سپسیس و تعدیل دوز کلیوی اولویت ندارد.',
        rationaleEn:
          'Not relevant to acute urosepsis pharmacology monitoring.',
      },
    ],
    pearlFa:
      'در آنتی‌بیوتیک‌های دفع‌شونده از کلیه، کاهش eGFR نیمه‌عمر دارو را چندبرابر می‌کند؛ دوز بارگیری اولیه ممکن است کامل باشد اما دوز نگهدارنده حتماً باید تعدیل شود.',
    pearlEn:
      'For renally eliminated antibiotics, impaired eGFR prolongs half-life—always adjust maintenance daily dose to avoid toxic accumulation.',
  },

  hepatic_analgesia: {
    id: 'hepatic_analgesia',
    code: 'RX-05',
    index: 4,
    category: 'hepatic_metabolic',
    primarySystem: 'digestive',
    targetAnatomyId: 'liver',
    targetScale: 'meso',
    titleFa: 'آسیب حاد کبدی و پادزهر استامینوفن',
    titleEn: 'Acute Liver Injury & NAC Rescue',
    subtitleFa: 'کبد و متابولیسم · سمیت NAPQI و پادزهر NAC',
    subtitleEn: 'Hepatic Metabolism · NAPQI Toxicity & Antidote',
    patientProfileFa: 'بیمار ۴۴ ساله · ALT 420 · AST 510 · مصرف پنهان ۶ گرم استامینوفن',
    patientProfileEn: '44-year-old · ALT 420 · AST 510 · Hidden 6 g/day Acetaminophen',
    clinicalSummaryFa:
      'بیمار با سابقه التهاب کبدی طی ۴۸ ساعت گذشته برای درد و تب، هم‌زمان قرص استامینوفن و شربت سرماخوردگی ترکیبی مصرف کرده و دچار تهوع، زردی خفیف و جهش آنزیم‌های کبدی شده است.',
    clinicalSummaryEn:
      'Patient with underlying hepatitis took both acetaminophen tablets and a multi-symptom cold syrup for 48 hours, presenting with nausea, mild jaundice, and surging liver enzymes.',
    allergyNoteFa: 'بدون حساسیت دارویی',
    allergyNoteEn: 'No known drug allergies',
    organMetrics: [
      { id: 'alt', labelFa: 'آنزیم ALT', labelEn: 'ALT', value: '420', unit: 'U/L', status: 'critical' },
      { id: 'ast', labelFa: 'آنزیم AST', labelEn: 'AST', value: '510', unit: 'U/L', status: 'critical' },
      { id: 'bili', labelFa: 'بیلی‌روبین کل', labelEn: 'Total Bili', value: '4.8', unit: 'mg/dL', status: 'caution' },
      { id: 'inr', labelFa: 'شاخص INR', labelEn: 'INR', value: '1.6', unit: 'ratio', status: 'caution' },
    ],
    currentMedications: [
      {
        id: 'acetaminophen_tabs',
        nameFa: 'قرص استامینوفن',
        nameEn: 'Acetaminophen Tablets',
        doseFa: '۱۰۰۰ میلی‌گرم هر ۶ ساعت (۴ گرم)',
        doseEn: '1000 mg q6h (4 g/day)',
        flag: 'hazard',
      },
      {
        id: 'cold_syrup',
        nameFa: 'شربت سرماخوردگی ترکیبی (حاوی استامینوفن)',
        nameEn: 'Multi-Symptom Cold Syrup (contains APAP)',
        doseFa: '۲ گرم استامینوفن پنهان اضافی',
        doseEn: '+2 g/day hidden APAP',
        flag: 'hazard',
      },
    ],
    auditPromptFa: 'مکانیسم دقیق سمیت دارویی در کبد این بیمار چیست؟',
    auditPromptEn: 'What is the exact biochemical mechanism of hepatic injury in this regimen?',
    auditOptions: [
      {
        id: 'napqi_glutathione',
        isCorrect: true,
        labelFa: 'مضاعف شدن پنهان استامینوفن (۶ گرم/روز) ← تخلیه گلوتاتیون کبد و تجمع متابولیت سمی NAPQI',
        labelEn: 'Duplicate hidden acetaminophen (6 g/day) depleting hepatic glutathione → toxic NAPQI necrosis',
        rationaleFa:
          'دقیق است! در آسیب کبدی و مصرف بیش از سقف ایمن، مسیر گلوتاتیون اشباع شده و NAPQI به سلول‌های کبدی (هپاتوسیت‌ها) حمله می‌کند.',
        rationaleEn:
          'Correct! Duplicate acetaminophen saturates conjugation pathways, depleting glutathione and allowing NAPQI to injure hepatocytes.',
      },
      {
        id: 'vitamin_c_overload',
        isCorrect: false,
        labelFa: 'سمیت ویتامین C موجود در شربت سرماخوردگی',
        labelEn: 'Vitamin C toxicity inside the cold syrup',
        rationaleFa:
          'ویتامین C عامل نکروز کبدی با AST 510 و افزایش INR نیست؛ مقصر اصلی دوز تجمعی استامینوفن است.',
        rationaleEn:
          'Vitamin C does not cause hepatocellular necrosis with AST 510; duplicate acetaminophen is the culprit.',
      },
      {
        id: 'renal_stone_bili',
        isCorrect: false,
        labelFa: 'سنگ کلیه عامل مستقیم بالا رفتن ALT 420 است',
        labelEn: 'Kidney stones directly raise ALT to 420 U/L',
        rationaleFa:
          'جهش ALT/AST همراه با اختلال INR نشانه مستقیم آسیب پارانشیم کبد است.',
        rationaleEn:
          'Markedly elevated ALT/AST with rising INR specifically indicates acute hepatocellular injury.',
      },
    ],
    mechanismPromptFa: 'کدام مداخله فارماکولوژیک، پادزهر اختصاصی نجات سلول‌های کبدی است؟',
    mechanismPromptEn: 'Which targeted pharmacologic antidote rescues hepatocytes from NAPQI toxicity?',
    mechanismOptions: [
      {
        id: 'iv_nac_protocol',
        isCorrect: true,
        labelFa: 'انفوزیون وریدی ان-استیل‌سیستئین (NAC) برای بازسازی گلوتاتیون + قطع تمام منابع استامینوفن',
        labelEn: 'IV N-Acetylcysteine (NAC) to replenish glutathione + Stop all acetaminophen sources',
        rationaleFa:
          'کاملاً درست! NAC پیش‌ساز سیستئین برای ساخت سریع گلوتاتیون است و NAPQI سمی را به ترکیبات بی‌خطر تبدیل می‌کند.',
        rationaleEn:
          'Spot on! NAC supplies cysteine to rebuild hepatic glutathione stores and detoxify NAPQI rapidly.',
      },
      {
        id: 'high_dose_ibuprofen_liver',
        isCorrect: false,
        labelFa: 'جایگزینی با ایبوپروفن دوز بالا در هپاتیت حاد و INR 1.6',
        labelEn: 'Replace with high-dose Ibuprofen despite hepatitis & INR 1.6',
        rationaleFa:
          'خطرناک است! در اختلال انعقادی کبدی (INR 1.6)، NSAID خطر خونریزی گوارشی و آسیب کلیوی را شدیداً افزایش می‌دهد و پادزهر NAPQI نیست.',
        rationaleEn:
          'Unsafe! NSAIDs heighten GI bleeding and hepatorenal risk in coagulopathic liver injury and do not neutralize NAPQI.',
      },
      {
        id: 'vit_b12_only',
        isCorrect: false,
        labelFa: 'تجویز ویتامین B12 و ترخیص بیمار',
        labelEn: 'Vitamin B12 injection and home discharge',
        rationaleFa:
          'ویتامین B12 هیچ اثری بر خنثی‌سازی NAPQI ندارد و تأخیر در NAC می‌تواند به نارسایی حاد کبد منجر شود.',
        rationaleEn:
          'Vitamin B12 does not detoxify NAPQI; delaying NAC risks fulminant hepatic failure.',
      },
    ],
    titration: {
      drugNameFa: 'دوز بارگیری وریدی ان-استیل‌سیستئین (NAC)',
      drugNameEn: 'IV N-Acetylcysteine (NAC) Loading Dose',
      unit: 'mg/kg',
      min: 50,
      max: 300,
      step: 10,
      initialDose: 70,
      therapeuticMin: 140,
      therapeuticMax: 160,
      optimalDose: 150,
      halfLifeHours: 5.5,
      targetEffectFa: 'تأمین سریع ذخایر گلوتاتیون کبدی (استاندارد ۱۵۰ mg/kg طی ۶۰ دقیقه) با ایمنی همودینامیک',
      targetEffectEn: 'Rapidly restore hepatic glutathione (150 mg/kg loading over 60 min) without infusion reactions',
      subtherapeuticNoteFa: 'دوز زیرمحدوده: گلوتاتیون به‌قدر کافی بازسازی نمی‌شود و نکروز هپاتوسیت‌ها ادامه می‌یابد.',
      subtherapeuticNoteEn: 'Sub-therapeutic loading: insufficient glutathione repletion permits ongoing hepatocyte necrosis.',
      therapeuticNoteFa: 'محدوده درمانی استاندارد (۱۵۰ mg/kg): خنثی‌سازی مؤثر NAPQI و حفاظت از لوبول‌های کبدی.',
      therapeuticNoteEn: 'Therapeutic loading band (~150 mg/kg): effectively detoxifies NAPQI and protects hepatic lobules.',
      toxicNoteFa: 'دوز بیش‌ازحد! خطر شدید واکنش آنافیلاکتوئید (گرگرفتگی، برونکواسپاسم، افت فشار) حین انفوزیون سریع.',
      toxicNoteEn: 'Overdose hazard! High risk of anaphylactoid infusion reaction (flushing, bronchospasm, hypotension).',
    },
    monitoringPromptFa: 'مهم‌ترین پایش بالینی حین و پس از انفوزیون NAC چیست؟',
    monitoringPromptEn: 'Select the critical safety monitoring during and after NAC infusion:',
    monitoringOptions: [
      {
        id: 'lft_inr_anaphylactoid',
        isCorrect: true,
        labelFa: 'پایش روند ALT/AST، شاخص INR، سطح استامینوفن سرم و علائم واکنش آنافیلاکتوئید حین انفوزیون',
        labelEn: 'Serial ALT/AST, INR, plasma acetaminophen level & infusion anaphylactoid watch',
        rationaleFa:
          'عالی! INR بهترین شاخص عملکرد سنتزی کبد است و پایش واکنش آنافیلاکتوئید ایمنی انفوزیون وریدی NAC را تضمین می‌کند.',
        rationaleEn:
          'Optimal! INR reflects synthetic liver recovery while watching for anaphylactoid reactions keeps IV NAC safe.',
      },
      {
        id: 'spirometry_only',
        isCorrect: false,
        labelFa: 'فقط اسپیرومتری هفتگی',
        labelEn: 'Weekly spirometry only',
        rationaleFa:
          'اسپیرومتری وضعیت آنزیم‌های کبدی و انعقاد خون بیمار را مشخص نمی‌کند.',
        rationaleEn:
          'Spirometry does not assess acute hepatocellular or synthetic recovery.',
      },
      {
        id: 'serum_amylase_only',
        isCorrect: false,
        labelFa: 'فقط آمیلاز سرم بدون کنترل INR',
        labelEn: 'Serum amylase only without INR tracking',
        rationaleFa:
          'بدون پیگیری ALT/AST و INR نمی‌توان بهبود یا تشدید نارسایی کبد را تشخیص داد.',
        rationaleEn:
          'Skipping ALT/AST and INR misses hepatic recovery or progression to liver failure.',
      },
    ],
    pearlFa:
      'یکی از شایع‌ترین خطاهای دارویی جهان «مصرف پنهان مضاعف» استامینوفن در شربت‌های سرماخوردگی و مسکن‌های ترکیبی است؛ همیشه فهرست کامل داروهای OTC بیمار را بازبینی کنید.',
    pearlEn:
      'Unintentional duplicate acetaminophen from combination OTC cold products is a leading cause of acute liver injury—always audit OTC meds.',
  },
};

export const PHARMACOLOGY_CASE_LIST: readonly PharmacologyCaseSpec[] =
  PHARMACOLOGY_CASE_IDS.map((id) => PHARMACOLOGY_CASES[id]);

export function getPharmacologyCaseSpec(
  caseId: PharmacologyCaseId,
): PharmacologyCaseSpec {
  return PHARMACOLOGY_CASES[caseId];
}

export function clampDoseForCase(
  spec: PharmacologyCaseSpec,
  rawDose: number,
): number {
  const { min, max, step, initialDose } = spec.titration;
  if (!Number.isFinite(rawDose)) {
    return initialDose;
  }
  const clamped = Math.min(max, Math.max(min, rawDose));
  const snapped = Math.round((clamped - min) / step) * step + min;
  return Math.round(Math.min(max, Math.max(min, snapped)) * 100) / 100;
}

export function simulateDoseResponse(
  spec: PharmacologyCaseSpec,
  rawDose: number,
): DoseSimulationResult {
  const dose = clampDoseForCase(spec, rawDose);
  const {
    therapeuticMin,
    therapeuticMax,
    optimalDose,
    halfLifeHours,
  } = spec.titration;

  let zone: DoseZone = 'therapeutic';
  if (dose < therapeuticMin) {
    zone = 'subtherapeutic';
  } else if (dose > therapeuticMax) {
    zone = 'toxic';
  }

  // Map dose onto a 0..100 normalized concentration scale where:
  // 0..38 = sub-therapeutic, 38..72 = therapeutic window, 72..100 = toxic zone
  const bandSpan = Math.max(0.01, therapeuticMax - therapeuticMin);
  let peakNormalized: number;
  if (dose < therapeuticMin) {
    const ratio = Math.max(0, dose / Math.max(0.01, therapeuticMin));
    peakNormalized = 8 + ratio * 28;
  } else if (dose <= therapeuticMax) {
    const ratio = (dose - therapeuticMin) / bandSpan;
    peakNormalized = 42 + ratio * 26;
  } else {
    const excessSpan = Math.max(0.01, spec.titration.max - therapeuticMax);
    const ratio = Math.min(1, (dose - therapeuticMax) / excessSpan);
    peakNormalized = 74 + ratio * 24;
  }

  const peakConcentrationPct = Math.round(
    Math.min(99, Math.max(5, peakNormalized)),
  );

  // Deterministic 12-hour pharmacokinetic absorption + exponential decay curve
  const kElim = Math.LN2 / Math.max(1, halfLifeHours);
  const curvePoints: { hour: number; level: number }[] = [];
  for (let hour = 0; hour <= 12; hour += 1) {
    const absorption = 1 - Math.exp(-hour * 1.45);
    const elimination = Math.exp(-Math.max(0, hour - 1.2) * kElim * 0.48);
    const rawLevel =
      hour === 0 ? 6 : Math.max(8, peakConcentrationPct * absorption * elimination);
    curvePoints.push({
      hour,
      level: Math.round(Math.min(99, Math.max(5, rawLevel)) * 10) / 10,
    });
  }

  const troughConcentrationPct = Math.round(
    curvePoints[curvePoints.length - 1]?.level ?? peakConcentrationPct * 0.5,
  );

  const halfWindow = Math.max(0.1, (therapeuticMax - therapeuticMin) / 2);
  const distanceFromOptimal = Math.abs(dose - optimalDose);
  let precisionPercent: number;
  if (zone === 'therapeutic') {
    const normalizedError = Math.min(1, distanceFromOptimal / halfWindow);
    precisionPercent = Math.round(100 - normalizedError * 18);
  } else {
    const boundary =
      zone === 'subtherapeutic' ? therapeuticMin : therapeuticMax;
    const overshoot = Math.abs(dose - boundary);
    precisionPercent = Math.max(
      20,
      Math.round(70 - (overshoot / Math.max(0.5, halfWindow)) * 22),
    );
  }

  return {
    dose,
    zone,
    peakConcentrationPct,
    troughConcentrationPct,
    precisionPercent,
    curvePoints,
  };
}

export function createInitialClinicalPharmacologyState(): ClinicalPharmacologyState {
  return {
    view: 'hub',
    activeCaseId: null,
    activeRun: null,
    lastResult: null,
    caseResults: {},
  };
}

export function openPharmacologyCase(
  state: ClinicalPharmacologyState,
  caseId: PharmacologyCaseId,
): ClinicalPharmacologyState {
  const spec = getPharmacologyCaseSpec(caseId);
  return {
    ...state,
    view: 'case_active',
    activeCaseId: caseId,
    lastResult: null,
    activeRun: {
      caseId,
      step: 'audit',
      attemptedAuditIds: [],
      attemptedMechanismIds: [],
      attemptedMonitoringIds: [],
      selectedDose: spec.titration.initialDose,
      selectedMonitoringId: null,
      safetyMistakes: 0,
      titrationMistakes: 0,
      feedbackType: null,
      feedbackFa: '',
      feedbackEn: '',
      elapsedSeconds: 0,
    },
  };
}

export function submitPharmacologyAudit(
  state: ClinicalPharmacologyState,
  optionId: string,
): ClinicalPharmacologyState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'audit') {
    return state;
  }

  const spec = getPharmacologyCaseSpec(run.caseId);
  const option = spec.auditOptions.find((item) => item.id === optionId);
  if (!option) return state;

  if (option.isCorrect) {
    return {
      ...state,
      activeRun: {
        ...run,
        step: 'mechanism',
        attemptedAuditIds: run.attemptedAuditIds.includes(optionId)
          ? run.attemptedAuditIds
          : [...run.attemptedAuditIds, optionId],
        feedbackType: 'correct',
        feedbackFa: option.rationaleFa,
        feedbackEn: option.rationaleEn,
      },
    };
  }

  const alreadyTried = run.attemptedAuditIds.includes(optionId);
  return {
    ...state,
    activeRun: {
      ...run,
      attemptedAuditIds: alreadyTried
        ? run.attemptedAuditIds
        : [...run.attemptedAuditIds, optionId],
      safetyMistakes: alreadyTried ? run.safetyMistakes : run.safetyMistakes + 1,
      feedbackType: 'error',
      feedbackFa: option.rationaleFa,
      feedbackEn: option.rationaleEn,
    },
  };
}

export function submitPharmacologyMechanism(
  state: ClinicalPharmacologyState,
  optionId: string,
): ClinicalPharmacologyState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'mechanism') {
    return state;
  }

  const spec = getPharmacologyCaseSpec(run.caseId);
  const option = spec.mechanismOptions.find((item) => item.id === optionId);
  if (!option) return state;

  if (option.isCorrect) {
    return {
      ...state,
      activeRun: {
        ...run,
        step: 'titration',
        attemptedMechanismIds: run.attemptedMechanismIds.includes(optionId)
          ? run.attemptedMechanismIds
          : [...run.attemptedMechanismIds, optionId],
        feedbackType: 'correct',
        feedbackFa: option.rationaleFa,
        feedbackEn: option.rationaleEn,
      },
    };
  }

  const alreadyTried = run.attemptedMechanismIds.includes(optionId);
  return {
    ...state,
    activeRun: {
      ...run,
      attemptedMechanismIds: alreadyTried
        ? run.attemptedMechanismIds
        : [...run.attemptedMechanismIds, optionId],
      safetyMistakes: alreadyTried ? run.safetyMistakes : run.safetyMistakes + 1,
      feedbackType: 'error',
      feedbackFa: option.rationaleFa,
      feedbackEn: option.rationaleEn,
    },
  };
}

export function setPharmacologyDose(
  state: ClinicalPharmacologyState,
  rawDose: number,
): ClinicalPharmacologyState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'titration') {
    return state;
  }

  const spec = getPharmacologyCaseSpec(run.caseId);
  const nextDose = clampDoseForCase(spec, rawDose);
  if (nextDose === run.selectedDose) {
    return state;
  }

  return {
    ...state,
    activeRun: {
      ...run,
      selectedDose: nextDose,
    },
  };
}

export function selectPharmacologyMonitoring(
  state: ClinicalPharmacologyState,
  optionId: string,
): ClinicalPharmacologyState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'titration') {
    return state;
  }

  const spec = getPharmacologyCaseSpec(run.caseId);
  if (!spec.monitoringOptions.some((item) => item.id === optionId)) {
    return state;
  }

  return {
    ...state,
    activeRun: {
      ...run,
      selectedMonitoringId: optionId,
    },
  };
}

export function submitPharmacologyPrescription(
  state: ClinicalPharmacologyState,
): ClinicalPharmacologyState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'titration') {
    return state;
  }

  const spec = getPharmacologyCaseSpec(run.caseId);
  const sim = simulateDoseResponse(spec, run.selectedDose);

  if (sim.zone !== 'therapeutic') {
    return {
      ...state,
      activeRun: {
        ...run,
        titrationMistakes: run.titrationMistakes + 1,
        feedbackType: 'error',
        feedbackFa:
          sim.zone === 'subtherapeutic'
            ? spec.titration.subtherapeuticNoteFa
            : spec.titration.toxicNoteFa,
        feedbackEn:
          sim.zone === 'subtherapeutic'
            ? spec.titration.subtherapeuticNoteEn
            : spec.titration.toxicNoteEn,
      },
    };
  }

  if (!run.selectedMonitoringId) {
    return {
      ...state,
      activeRun: {
        ...run,
        feedbackType: 'info',
        feedbackFa:
          'دوز در محدوده درمانی ایمن است! پیش از ثبت نسخه، پروتکل پایش ایمنی مناسب را نیز انتخاب کنید.',
        feedbackEn:
          'Dose is inside the therapeutic window! Select the appropriate safety monitoring plan before signing the order.',
      },
    };
  }

  const monitoringOption = spec.monitoringOptions.find(
    (item) => item.id === run.selectedMonitoringId,
  );
  if (!monitoringOption) return state;

  if (!monitoringOption.isCorrect) {
    const alreadyTried = run.attemptedMonitoringIds.includes(monitoringOption.id);
    return {
      ...state,
      activeRun: {
        ...run,
        attemptedMonitoringIds: alreadyTried
          ? run.attemptedMonitoringIds
          : [...run.attemptedMonitoringIds, monitoringOption.id],
        safetyMistakes: alreadyTried
          ? run.safetyMistakes
          : run.safetyMistakes + 1,
        feedbackType: 'error',
        feedbackFa: monitoringOption.rationaleFa,
        feedbackEn: monitoringOption.rationaleEn,
      },
    };
  }

  // Case completed cleanly! Compute score & stars
  const totalMistakes = run.safetyMistakes + run.titrationMistakes;
  const safetyAccuracyPercent = Math.max(
    40,
    Math.min(100, Math.round(100 - run.safetyMistakes * 16)),
  );
  const dosePrecisionPercent = Math.max(
    45,
    Math.min(100, Math.round(sim.precisionPercent - run.titrationMistakes * 12)),
  );
  const timeBonus = Math.max(0, 120 - Math.floor(run.elapsedSeconds * 0.8));
  const rawScore =
    560 +
    Math.round(safetyAccuracyPercent * 1.8) +
    Math.round(dosePrecisionPercent * 1.4) +
    timeBonus -
    totalMistakes * 65;
  const score = Math.max(250, Math.min(1000, rawScore));

  let stars: 1 | 2 | 3 = 1;
  if (totalMistakes === 0 && dosePrecisionPercent >= 85) {
    stars = 3;
  } else if (totalMistakes <= 2 && safetyAccuracyPercent >= 70) {
    stars = 2;
  }

  const result: PharmacologyCaseResult = {
    caseId: run.caseId,
    score,
    stars,
    safetyMistakes: run.safetyMistakes,
    titrationMistakes: run.titrationMistakes,
    safetyAccuracyPercent,
    dosePrecisionPercent,
    finalDose: sim.dose,
    elapsedSeconds: run.elapsedSeconds,
  };

  const prevBest = state.caseResults[run.caseId];
  const mergedBest: PharmacologyCaseResult =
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

export function tickPharmacologyCase(
  state: ClinicalPharmacologyState,
  deltaSeconds: number,
): ClinicalPharmacologyState {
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

export function returnToPharmacologyHub(
  state: ClinicalPharmacologyState,
): ClinicalPharmacologyState {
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

export function openPharmacologyCompleteView(
  state: ClinicalPharmacologyState,
): ClinicalPharmacologyState {
  const summary = computeClinicalPharmacologySummary(state);
  if (!summary.isComplete) {
    return state;
  }
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalPharmacologySummary(
  state: ClinicalPharmacologyState,
): ClinicalPharmacologySummary {
  const totalCases = PHARMACOLOGY_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let safetyAccSum = 0;
  let dosePrecSum = 0;

  for (const id of PHARMACOLOGY_CASE_IDS) {
    const res = state.caseResults[id];
    if (res) {
      completedCount += 1;
      totalStars += res.stars;
      totalScore += res.score;
      safetyAccSum += res.safetyAccuracyPercent;
      dosePrecSum += res.dosePrecisionPercent;
    }
  }

  const averageSafetyAccuracy =
    completedCount > 0 ? Math.round(safetyAccSum / completedCount) : 0;
  const averageDosePrecision =
    completedCount > 0 ? Math.round(dosePrecSum / completedCount) : 0;
  const isComplete = completedCount === totalCases;

  let rank: PharmacologyRank = 'pharmacy_intern';
  if (isComplete && totalStars >= 14 && averageSafetyAccuracy >= 92) {
    rank = 'chief_therapeutics';
  } else if (isComplete && totalStars >= 11) {
    rank = 'senior_pharmacologist';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'clinical_pharmacist';
  }

  return {
    completedCount,
    totalCases,
    isComplete,
    totalStars,
    maxStars,
    totalScore,
    averageSafetyAccuracy,
    averageDosePrecision,
    rank,
  };
}
