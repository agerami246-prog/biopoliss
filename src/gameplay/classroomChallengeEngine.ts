export interface ClassroomQuestion {
  id: string;
  organTarget: string;
  categoryFa: string;
  categoryEn: string;
  promptFa: string;
  promptEn: string;
  options: readonly { id: string; fa: string; en: string }[];
  correctId: string;
  factFa: string;
  factEn: string;
}

export const CLASSROOM_ROUNDS: readonly ClassroomQuestion[] = [
  {
    id: 'cr_1',
    organTarget: 'spine',
    categoryFa: 'بیومکانیک',
    categoryEn: 'Biomechanics',
    promptFa: 'خم کردن ۶۰ درجه سر روی موبایل، فشار روی دیسک‌های گردن را حدوداً به چند کیلوگرم می‌رساند؟',
    promptEn: 'Tilting your head 60° toward a phone raises cervical spine load to roughly how many kg?',
    options: [
      { id: 'a', fa: 'حدود ۵ کیلوگرم (بدون تغییر)', en: 'About 5 kg (unchanged)' },
      { id: 'b', fa: 'حدود ۲۷ کیلوگرم (بیش از ۵ برابر!)', en: 'About 27 kg (over 5x!)' },
      { id: 'c', fa: 'حدود ۱۰ کیلوگرم', en: 'About 10 kg' },
    ],
    correctId: 'b',
    factFa: 'بالا آوردن موبایل هم‌سطح چشم یکی از ساده‌ترین راه‌ها برای جلوگیری از دیسک گردن است.',
    factEn: 'Raising screens to eye level is one of the easiest ways to protect cervical discs.',
  },
  {
    id: 'cr_2',
    organTarget: 'dermis',
    categoryFa: 'نجات خانگی',
    categoryEn: 'First Aid',
    promptFa: 'اولین و علمی‌ترین اقدام برای سوختگی سطحی دست با آب جوش در آشپزخانه چیست؟',
    promptEn: 'What is the #1 evidence-based first action for a minor boiling-water kitchen burn?',
    options: [
      { id: 'a', fa: 'مالیدن خمیردندان یا کره', en: 'Apply toothpaste or butter' },
      { id: 'b', fa: 'گرفتن زیر آب خنک جاری ۱۵ تا ۲۰ دقیقه', en: 'Cool running tap water for 15–20 min' },
      { id: 'c', fa: 'گذاشتن مستقیم یخ و ترکاندن تاول', en: 'Press ice directly & pop the blister' },
    ],
    correctId: 'b',
    factFa: 'آب خنک جاری حرارت محبوس در لایه درم را خارج و از عمیق‌تر شدن سوختگی جلوگیری می‌کند.',
    factEn: 'Cool running water pulls trapped heat out of the dermis and halts deeper tissue damage.',
  },
  {
    id: 'cr_3',
    organTarget: 'lungs',
    categoryFa: 'تنفس و آرامش',
    categoryEn: 'Breath & Calm',
    promptFa: 'کدام الگوی تنفسی سریع‌ترین ترمز علمی برای کاهش تپش قلب و استرس حاد است؟',
    promptEn: 'Which breathing pattern is the fastest physiological brake for acute stress and racing pulse?',
    options: [
      { id: 'a', fa: 'آه فیزیولوژیک (دو دم پی‌درپی + بازدم طولانی)', en: 'Physiological Sigh (double inhale + long exhale)' },
      { id: 'b', fa: 'تنفس تند و سطحی از دهان', en: 'Rapid shallow mouth breathing' },
      { id: 'c', fa: 'حبس طولانی نفس تا سرگیجه', en: 'Holding breath until dizzy' },
    ],
    correctId: 'a',
    factFa: 'بازدم طولانی‌تر از دم، عصب واگ (پاراسمپاتیک) را فعال کرده و ضربان قلب را فوری آرام می‌کند.',
    factEn: 'An extended exhale engages the vagus nerve and slows heart rate within seconds.',
  },
  {
    id: 'cr_4',
    organTarget: 'brain',
    categoryFa: 'خواب و حافظه',
    categoryEn: 'Sleep & Memory',
    promptFa: 'کدام عامل شبانه بیشترین سرکوب را روی ترشح ملاتونین از غده صنوبری ایجاد می‌کند؟',
    promptEn: 'Which evening factor most strongly suppresses pineal melatonin secretion?',
    options: [
      { id: 'a', fa: 'اتاق خنک ۱۸ تا ۲۰ درجه', en: 'A cool 18–20°C bedroom' },
      { id: 'b', fa: 'نور آبی پرنور موبایل پیش از خواب', en: 'Bright blue-light phone screens before bed' },
      { id: 'c', fa: 'مطالعه ۱۰ دقیقه‌ای کتاب کاغذی با نور ملایم', en: 'Reading a paper book in dim warm light' },
    ],
    correctId: 'b',
    factFa: 'نور آبی ۴۶۰ نانومتر به هسته ساعت بیولوژیک مغز سیگنال روز می‌دهد و خواب عمیق را به تعویق می‌اندازد.',
    factEn: '460nm blue light tricks the brain’s SCN clock into thinking it is daytime.',
  },
  {
    id: 'cr_5',
    organTarget: 'stomach',
    categoryFa: 'ایمنی دارو',
    categoryEn: 'Med Safety',
    promptFa: 'مصرف هم‌زمان قرص آهن با کدام نوشیدنی، جذب آن را تا ۶۰٪ کاهش می‌دهد؟',
    promptEn: 'Taking oral iron simultaneously with which beverage cuts absorption by up to 60%?',
    options: [
      { id: 'a', fa: 'آب پرتقال طبیعی (ویتامین C)', en: 'Fresh orange juice (Vitamin C)' },
      { id: 'b', fa: 'چای سیاه یا قهوه (تانن و پلی‌فنول)', en: 'Black tea or coffee (tannins)' },
      { id: 'c', fa: 'آب ساده', en: 'Plain water' },
    ],
    correctId: 'b',
    factFa: 'بهتر است بین مکمل آهن و چای/قهوه حداقل ۲ ساعت فاصله بگذارید.',
    factEn: 'Separate iron supplements from tea or coffee by at least 2 hours.',
  },
  {
    id: 'cr_6',
    organTarget: 'immune',
    categoryFa: 'ایمنی‌شناسی',
    categoryEn: 'Immunology',
    promptFa: 'مزیت اصلی سلول‌های خاطره B و T پس از واکسیناسیون چیست؟',
    promptEn: 'What is the main advantage of memory B and T cells after immunization?',
    options: [
      { id: 'a', fa: 'پاسخ آنتی‌بادی بسیار سریع‌تر و قوی‌تر در برخورد واقعی', en: 'Much faster, stronger antibody surge upon real exposure' },
      { id: 'b', fa: 'حذف نیاز به خواب و تغذیه', en: 'Eliminating the need for sleep or nutrition' },
      { id: 'c', fa: 'جایگزینی گلبول‌های قرمز خون', en: 'Replacing red blood cells' },
    ],
    correctId: 'a',
    factFa: 'سلول‌های خاطره زمان پاسخ دفاعی را از حدود ۹ روز به ۱ تا ۲ روز کاهش می‌دهند.',
    factEn: 'Memory cells cut defense latency from ~9 days down to 1–2 days.',
  },
];
