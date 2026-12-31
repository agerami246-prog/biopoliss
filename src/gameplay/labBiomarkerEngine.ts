export interface BiomarkerSpec {
  id: 'hba1c' | 'ldl' | 'hemoglobin' | 'vitd' | 'tsh';
  organTarget: string;
  nameFa: string;
  nameEn: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultVal: number;
  optLow: number;
  optHigh: number;
  roleFa: string;
  roleEn: string;
  lowHintFa: string;
  lowHintEn: string;
  highHintFa: string;
  highHintEn: string;
}

export interface LabQuizItem {
  id: string;
  questionFa: string;
  questionEn: string;
  options: readonly { id: string; fa: string; en: string }[];
  correctId: string;
  noteFa: string;
  noteEn: string;
}

export const BIOMARKER_SPECS: readonly BiomarkerSpec[] = [
  {
    id: 'hba1c',
    organTarget: 'vessels',
    nameFa: 'هموگلوبین A1c (میانگین قند ۳ ماهه)',
    nameEn: 'HbA1c (3-Month Glucose Average)',
    unit: '%',
    min: 4.2,
    max: 9.5,
    step: 0.1,
    defaultVal: 5.3,
    optLow: 4.6,
    optHigh: 5.6,
    roleFa: 'نشان می‌دهد طی ۲ تا ۳ ماه گذشته چه درصدی از هموگلوبین گلبول‌های قرمز با گلوکز پیوند خورده است.',
    roleEn: 'Reflects average blood glucose attached to red blood cell hemoglobin over 2–3 months.',
    lowHintFa: 'بسیار پایین: ممکن است نشانه افت‌های مکرر قند یا کم‌خونی باشد — با پزشک بررسی شود.',
    lowHintEn: 'Unusually low: may reflect frequent hypoglycemia or altered RBC turnover — review with a clinician.',
    highHintFa: '۵.۷ تا ۶.۴٪ پیش‌دیابت و ≥۶.۵٪ محدوده دیابت محسوب می‌شود؛ اصلاح تغذیه و پیگیری پزشکی حیاتی است.',
    highHintEn: '5.7–6.4% signals prediabetes and >=6.5% diabetes range; medical follow-up is essential.',
  },
  {
    id: 'ldl',
    organTarget: 'heart',
    nameFa: 'کلسترول LDL (حامل لیپید به دیواره رگ)',
    nameEn: 'LDL Cholesterol',
    unit: 'mg/dL',
    min: 50,
    max: 220,
    step: 5,
    defaultVal: 95,
    optLow: 55,
    optHigh: 100,
    roleFa: 'ذرات LDL کلسترول را به بافت‌ها می‌برند؛ مقادیر بالا در طول سال‌ها خطر تشکیل پلاک شریانی را بالا می‌برد.',
    roleEn: 'Carries cholesterol to tissues; chronically high levels raise arterial plaque risk.',
    lowHintFa: 'محدوده بسیار پایین معمولاً در درمان‌های پیشگیرانه قلبی هدف‌گذاری می‌شود.',
    lowHintEn: 'Very low values are often targeted in preventive cardiology under physician care.',
    highHintFa: 'افزایش LDL با فیبر محلول، فعالیت هوازی و ارزیابی خطر قلبی توسط پزشک کنترل می‌شود.',
    highHintEn: 'Elevated LDL responds to soluble fiber, aerobic exercise, and physician risk assessment.',
  },
  {
    id: 'hemoglobin',
    organTarget: 'lungs',
    nameFa: 'هموگلوبین خون (Hb — حامل اکسیژن)',
    nameEn: 'Hemoglobin (Hb — Oxygen Carrier)',
    unit: 'g/dL',
    min: 8.5,
    max: 18.5,
    step: 0.2,
    defaultVal: 14.0,
    optLow: 12.2,
    optHigh: 16.5,
    roleFa: 'پروتئین آهن‌دار درون گلبول قرمز که اکسیژن را از حبابک‌های ریه به تمام سلول‌ها می‌رساند.',
    roleEn: 'Iron-rich protein in RBCs that transports oxygen from alveoli to every cell.',
    lowHintFa: 'کاهش Hb نشانه کم‌خونی است و باعث خستگی، رنگ‌پریدگی و تپش قلب در فعالیت می‌شود.',
    lowHintEn: 'Low Hb indicates anemia, causing fatigue, pallor, and exertional palpitations.',
    highHintFa: 'Hb بالا می‌تواند ناشی از کم‌آبی، زندگی در ارتفاع بالا یا سیگار باشد و نیاز به بررسی دارد.',
    highHintEn: 'High Hb can reflect dehydration, high altitude, or smoking — discuss with a clinician.',
  },
  {
    id: 'vitd',
    organTarget: 'skeleton',
    nameFa: 'ویتامین D (25-OH)',
    nameEn: 'Vitamin D (25-OH)',
    unit: 'ng/mL',
    min: 8,
    max: 90,
    step: 1,
    defaultVal: 38,
    optLow: 30,
    optHigh: 60,
    roleFa: 'هورمون-ویتامین کلیدی برای جذب کلسیم استخوان، قدرت عضلانی و تنظیم تعادل سیستم ایمنی.',
    roleEn: 'Essential hormone-vitamin for bone calcium absorption, muscle strength, and immune balance.',
    lowHintFa: 'کمبود ویتامین D بسیار شایع است و باعث ضعف استخوان، خستگی و افت ایمنی می‌شود.',
    lowHintEn: 'Deficiency is very common and contributes to bone loss, fatigue, and lower immune resilience.',
    highHintFa: 'مصرف خودسرانه دوزهای سنگین مکمل بدون آزمایش می‌تواند باعث مسمومیت کلسیمی شود.',
    highHintEn: 'Excessive unsupervised mega-dosing can risk hypercalcemia; test before high-dose supplements.',
  },
  {
    id: 'tsh',
    organTarget: 'endocrine',
    nameFa: 'هورمون TSH (فرمانده هیپوفیز به تیروئید)',
    nameEn: 'TSH (Pituitary Thyroid Signal)',
    unit: 'mIU/L',
    min: 0.2,
    max: 9.0,
    step: 0.1,
    defaultVal: 2.1,
    optLow: 0.5,
    optHigh: 4.2,
    roleFa: 'هیپوفیز با TSH سرعت کار تیروئید را تنظیم می‌کند (رابطه معکوس: کم‌کاری تیروئید -> TSH بالا!).',
    roleEn: 'Pituitary signal regulating thyroid output (inverse feedback: underactive thyroid raises TSH!).',
    lowHintFa: 'TSH خیلی پایین معمولاً نشانه پرکاری تیروئید (تپش قلب، کاهش وزن، بی‌قراری) است.',
    lowHintEn: 'Very low TSH often signals hyperthyroidism (fast pulse, weight loss, heat intolerance).',
    highHintFa: 'TSH بالا معمولاً نشانه کم‌کاری تیروئید (خستگی، سرمایی بودن، کندی متابولیسم) است.',
    highHintEn: 'High TSH typically reflects hypothyroidism (fatigue, cold sensitivity, slower metabolism).',
  },
];

export const LAB_LITERACY_QUIZ: readonly LabQuizItem[] = [
  {
    id: 'lq_hba1c',
    questionFa: 'آزمایش HbA1c میانگین قند خون چه بازه زمانی را نشان می‌دهد؟',
    questionEn: 'What time window of average blood glucose does HbA1c reflect?',
    options: [
      { id: 'a', fa: 'فقط صبح همان روز آزمایش', en: 'Only that morning' },
      { id: 'b', fa: 'حدود ۲ تا ۳ ماه گذشته (عمر گلبول قرمز)', en: 'The past ~2–3 months (RBC lifespan)' },
      { id: 'c', fa: '۲۴ ساعت گذشته', en: 'The past 24 hours' },
    ],
    correctId: 'b',
    noteFa: 'گلبول‌های قرمز حدود ۱۲۰ روز عمر دارند، پس HbA1c حافظه قند ۲ تا ۳ ماهه بدن است.',
    noteEn: 'Red blood cells live ~120 days, making HbA1c a reliable 2–3 month glucose memory.',
  },
  {
    id: 'lq_tsh',
    questionFa: 'در کم‌کاری اولیه تیروئید، معمولاً عدد TSH چه تغییری می‌کند؟',
    questionEn: 'In primary hypothyroidism (underactive thyroid), what usually happens to TSH?',
    options: [
      { id: 'a', fa: 'بالا می‌رود (چون هیپوفیز بیشتر فرمان می‌دهد)', en: 'It rises (pituitary pushes harder)' },
      { id: 'b', fa: 'به صفر می‌رسد', en: 'It drops to zero' },
      { id: 'c', fa: 'هیچ تغییری نمی‌کند', en: 'It stays unchanged' },
    ],
    correctId: 'a',
    noteFa: 'به دلیل بازخورد منفی، وقتی هورمون تیروئید کم است، هیپوفیز TSH بیشتری ترشح می‌کند.',
    noteEn: 'Because of negative feedback, low thyroid hormone causes the pituitary to secrete more TSH.',
  },
  {
    id: 'lq_hb',
    questionFa: 'وظیفه اصلی هموگلوبین (Hb) درون گلبول قرمز چیست؟',
    questionEn: 'What is the primary role of hemoglobin (Hb) inside red blood cells?',
    options: [
      { id: 'a', fa: 'لخته کردن خون در زخم', en: 'Clotting blood at wounds' },
      { id: 'b', fa: 'حمل اکسیژن از ریه‌ها به بافت‌های بدن', en: 'Carrying oxygen from lungs to tissues' },
      { id: 'c', fa: 'هضم چربی‌ها در معده', en: 'Digesting fats in the stomach' },
    ],
    correctId: 'b',
    noteFa: 'هر مولکول هموگلوبین می‌تواند تا ۴ مولکول اکسیژن را با کمک اتم آهن حمل کند.',
    noteEn: 'Each hemoglobin molecule binds up to 4 oxygen molecules via its iron-containing heme groups.',
  },
];

export function evaluateBiomarkerZone(
  spec: BiomarkerSpec,
  value: number,
): 'low' | 'optimal' | 'high' {
  if (value < spec.optLow) return 'low';
  if (value > spec.optHigh) return 'high';
  return 'optimal';
}
