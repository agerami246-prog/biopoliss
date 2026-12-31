export interface DrugInteractionCase {
  id: string;
  organTarget: string;
  titleFa: string;
  titleEn: string;
  pairFa: string;
  pairEn: string;
  severity: 'caution' | 'high';
  mechanismFa: string;
  mechanismEn: string;
  safeActionFa: string;
  safeActionEn: string;
  organStressPct: number; // visual indicator
}

export interface MedSafetyHabit {
  id: string;
  labelFa: string;
  labelEn: string;
  scienceFa: string;
  scienceEn: string;
}

export const DRUG_INTERACTION_CASES: readonly DrugInteractionCase[] = [
  {
    id: 'int_acetaminophen_double',
    organTarget: 'liver',
    titleFa: 'دوز تکراری استامینوفن در داروهای سرماخوردگی',
    titleEn: 'Hidden Acetaminophen Double-Dosing in Cold Meds',
    pairFa: 'استامینوفن ساده + قرص سرماخوردگی ترکیبی',
    pairEn: 'Plain Acetaminophen + Multi-Symptom Cold Tablets',
    severity: 'high',
    mechanismFa: 'جمع شدن دوزهای پنهان از سقف ایمن کبد عبور کرده و متابولیت سمی NAPQI ذخیره گلوتاتیون کبد را تخلیه می‌کند.',
    mechanismEn: 'Hidden doses exceed hepatic capacity, allowing toxic NAPQI to deplete liver glutathione.',
    safeActionFa: 'همیشه برچسب ترکیبات داروهای OTC را بخوانید و از دوز مجاز روزانه توصیه‌شده پزشک/داروساز فراتر نروید.',
    safeActionEn: 'Always check active-ingredient labels on OTC cold meds and stay strictly within daily limits.',
    organStressPct: 86,
  },
  {
    id: 'int_iron_tea',
    organTarget: 'stomach',
    titleFa: 'مکمل آهن هم‌زمان با چای یا قهوه',
    titleEn: 'Iron Supplements Taken with Tea or Coffee',
    pairFa: 'قرص آهن + چای سیاه / قهوه',
    pairEn: 'Oral Iron + Black Tea / Coffee',
    severity: 'caution',
    mechanismFa: 'تانن‌ها و پلی‌فنول‌های چای و قهوه به آهن می‌چسبند و جذب روده‌ای آن را تا ۶۰٪ کاهش می‌دهند.',
    mechanismEn: 'Tannins and polyphenols chelate iron in the gut, cutting absorption by up to 60%.',
    safeActionFa: 'بین مصرف مکمل آهن و چای/قهوه یا لبنیات حداقل ۲ ساعت فاصله بگذارید؛ ویتامین C جذب آهن را تقویت می‌کند.',
    safeActionEn: 'Separate iron from tea, coffee, or dairy by at least 2 hours; vitamin C enhances absorption.',
    organStressPct: 48,
  },
  {
    id: 'int_nsaid_dehydrated',
    organTarget: 'kidneys',
    titleFa: 'مسکن‌های NSAID (ایبوپروفن/ناپروکسن) با معده خالی یا کم‌آبی',
    titleEn: 'NSAIDs (Ibuprofen/Naproxen) When Dehydrated or Fasting',
    pairFa: 'ایبوپروفن / ژلوفن + کم‌آبی شدید یا معده خالی',
    pairEn: 'NSAIDs + Dehydration or Empty Stomach',
    severity: 'high',
    mechanismFa: 'مهار پروستاگلاندین‌ها هم سد مخاطی معده را تضعیف می‌کند و هم شریان ورودی کلیه را در کم‌آبی تنگ می‌سازد.',
    mechanismEn: 'Prostaglandin inhibition weakens gastric mucus and constricts renal afferent arterioles during dehydration.',
    safeActionFa: 'مسکن‌های NSAID را فقط در صورت نیاز، با غذا و آب کافی، و در بیماران کلیوی/معدی صرفاً با نظر پزشک مصرف کنید.',
    safeActionEn: 'Take NSAIDs only when needed with food and water; consult a clinician if you have kidney or GI risks.',
    organStressPct: 78,
  },
  {
    id: 'int_grapefruit_cyp',
    organTarget: 'liver',
    titleFa: 'آب گریپ‌فروت با برخی داروهای قلب و کلسترول',
    titleEn: 'Grapefruit Juice with Selected Statins & BP Meds',
    pairFa: 'گریپ‌فروت + برخی استاتین‌ها و مسدودکننده‌های کانال کلسیم',
    pairEn: 'Grapefruit + Certain Statins / Calcium-Channel Blockers',
    severity: 'high',
    mechanismFa: 'فورانوکومارین‌های گریپ‌فروت آنزیم روده‌ای CYP3A4 را مهار کرده و غلظت دارو در خون را ناخواسته چند برابر می‌کنند.',
    mechanismEn: 'Grapefruit furanocoumarins inhibit intestinal CYP3A4, unexpectedly multiplying blood drug levels.',
    safeActionFa: 'اگر داروی فشار خون، کلسترول یا ریتم قلب مصرف می‌کنید، تداخل با گریپ‌فروت را از داروساز بپرسید.',
    safeActionEn: 'Ask your pharmacist whether your BP, cholesterol, or heart rhythm medication interacts with grapefruit.',
    organStressPct: 82,
  },
  {
    id: 'int_antibiotic_dairy',
    organTarget: 'stomach',
    titleFa: 'برخی آنتی‌بیوتیک‌ها هم‌زمان با لبنیات و آنتی‌اسید',
    titleEn: 'Selected Antibiotics with Dairy or Calcium Antacids',
    pairFa: 'تتراسایکلین / سیپروفلوکساسین + شیر و مکمل کلسیم',
    pairEn: 'Tetracyclines / Fluoroquinolones + Milk or Calcium',
    severity: 'caution',
    mechanismFa: 'یون‌های کلسیم و منیزیم در معده با دارو کمپلکس نامحلول می‌سازند و اثر درمانی آنتی‌بیوتیک را کم می‌کنند.',
    mechanismEn: 'Calcium and magnesium bind the antibiotic in the gut, sharply lowering therapeutic blood levels.',
    safeActionFa: 'زمان‌بندی مصرف آنتی‌بیوتیک نسبت به شیر، ماست و مکمل‌های معدنی را دقیقاً طبق برگه داروساز رعایت کنید.',
    safeActionEn: 'Space interacting antibiotics 2–4 hours away from dairy, calcium, or antacids per pharmacist guidance.',
    organStressPct: 55,
  },
];

export const MED_SAFETY_HABITS: readonly MedSafetyHabit[] = [
  {
    id: 'med_read_active',
    labelFa: 'بررسی نام ماده مؤثره (نه فقط نام تجاری) پیش از مصرف داروهای بدون نسخه',
    labelEn: 'Check active ingredient names (not just brands) before OTC meds',
    scienceFa: 'جلوگیری از مصرف هم‌زمان دو داروی متفاوت با ماده مؤثره یکسان (مثل استامینوفن یا ایبوپروفن).',
    scienceEn: 'Prevents accidental double-dosing of the same active drug across combination remedies.',
  },
  {
    id: 'med_full_water',
    labelFa: 'بلعیدن قرص‌ها با یک لیوان کامل آب در حالت نشسته یا ایستاده',
    labelEn: 'Swallow tablets with a full glass of water while upright',
    scienceFa: 'از چسبیدن قرص به دیواره مری و ایجاد زخم مری (Pill Esophagitis) جلوگیری می‌کند.',
    scienceEn: 'Prevents tablets from lodging in the esophagus and causing pill esophagitis.',
  },
  {
    id: 'med_updated_list',
    labelFa: 'نگهداری فهرست به‌روز داروها، مکمل‌ها و حساسیت‌های دارویی خانواده',
    labelEn: 'Maintain an up-to-date list of family meds, supplements & allergies',
    scienceFa: 'در مراجعه اورژانسی یا ویزیت پزشک جدید، خطر تداخل دارویی و واکنش آلرژیک را به حداقل می‌رساند.',
    scienceEn: 'Minimizes dangerous drug interactions and allergy errors during clinic or emergency visits.',
  },
];
