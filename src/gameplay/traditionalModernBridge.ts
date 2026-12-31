import type { SystemId } from '../scene/systemRegistry';
import type { VisualJuicePulseType } from './v2ExpansionStore';

/**
 * Phases 121–127: Volume 3 Kickoff — Scientific Bridge Between Traditional Persian Medicine (Avicenna)
 * and Modern Evidence-Based Physiology ("Show, Don't Tell" 3D-linked modules).
 */

export interface TraditionalModernModule {
  phase: 121 | 122 | 123 | 124 | 125 | 126 | 127;
  id: string;
  anatomyId: string;
  systemId: SystemId;
  scale: 'macro' | 'meso' | 'micro';
  pulseType: VisualJuicePulseType;
  titleFa: string;
  titleEn: string;
  traditionalLensFa: string;
  traditionalLensEn: string;
  modernPhysiologyFa: string;
  modernPhysiologyEn: string;
  safetyNoteFa: string;
  safetyNoteEn: string;
  quizQuestionFa: string;
  quizQuestionEn: string;
  quizOptionsFa: readonly [string, string, string];
  quizOptionsEn: readonly [string, string, string];
  correctIdx: 0 | 1 | 2;
}

export const TRADITIONAL_MODERN_MODULES: readonly TraditionalModernModule[] = [
  {
    phase: 121,
    id: 'tm_121_mizaj_homeostasis',
    anatomyId: 'thyroid',
    systemId: 'endocrine',
    scale: 'macro',
    pulseType: 'oxygen',
    titleFa: 'فاز ۱۲۱: مزاج‌شناسی و هموستاز عصبی-غددی',
    titleEn: 'Phase 121: Temperament (Mizaj) & Neuro-Endocrine Homeostasis',
    traditionalLensFa: 'در طب سنتی، «گرمی و سردی» بیانگر سطح انرژی، سرعت واکنش و گرمازایی پایه فرد است.',
    traditionalLensEn: 'Traditional medicine describes warm/cold traits as baseline energy and thermogenesis.',
    modernPhysiologyFa: 'در فیزیولوژی مدرن، این الگو با نرخ متابولیسم پایه (BMR)، هورمون‌های تیروئید (T3/T4) و تعادل سمپاتیک/پاراسمپاتیک هم‌پوشانی دارد.',
    modernPhysiologyEn: 'Modern physiology maps this to Basal Metabolic Rate (BMR), thyroid hormones (T3/T4), and autonomic tone.',
    safetyNoteFa: 'مزاج‌شناسی جایگزین آزمایش خون TSH یا تشخیص بالینی کم‌کاری/پرکاری تیروئید نیست.',
    safetyNoteEn: 'Temperament profiling never replaces clinical TSH lab testing or endocrine diagnosis.',
    quizQuestionFa: 'کدام محور فیزیولوژیک بیشترین نقش را در تنظیم متابولیسم پایه و گرمازایی بدن دارد؟',
    quizQuestionEn: 'Which physiological axis primarily regulates basal metabolic rate and thermogenesis?',
    quizOptionsFa: [
      'محور هیپوتالاموس-هیپوفیز-تیروئید (T3/T4)',
      'فقط انقباض دریچه میترال',
      'صرفاً ترشح پپسین معده',
    ],
    quizOptionsEn: [
      'Hypothalamic-Pituitary-Thyroid (HPT) axis',
      'Mitral valve closure alone',
      'Gastric pepsin secretion alone',
    ],
    correctIdx: 0,
  },
  {
    phase: 122,
    id: 'tm_122_avicenna_pulse',
    anatomyId: 'heart',
    systemId: 'circulatory',
    scale: 'meso',
    pulseType: 'oxygen',
    titleFa: 'فاز ۱۲۲: نبض‌شناسی قانون ابن‌سینا و همودینامیک مدرن',
    titleEn: 'Phase 122: Avicenna’s Pulse Science & Modern Hemodynamics',
    traditionalLensFa: 'ابن‌سینا ۱۰ ویژگی نبض (سرعت، قوت، انتظام، نرمی و...) را پنجره‌ای به وضعیت قلب و عروق می‌دانست.',
    traditionalLensEn: 'Avicenna classified 10 pulse qualities (rate, strength, regularity) as a window into cardiovascular health.',
    modernPhysiologyFa: 'امروز این شاخص‌ها با حجم ضربه‌ای (Stroke Volume)، مقاومت عروقی، موج فشار شریانی (ABP) و تغییرپذیری ضربان قلب (HRV) اندازه‌گیری می‌شوند.',
    modernPhysiologyEn: 'Modern cardiology quantifies these via Stroke Volume, arterial waveform (ABP), and Heart Rate Variability (HRV).',
    safetyNoteFa: 'در تپش نامنظم یا درد قفسه سینه، نوار قلب ۱۲ لید (ECG) و اورژانس ۱۱۵ اولویت مطلق دارد.',
    safetyNoteEn: 'For irregular palpitations or chest pain, a 12-lead ECG and emergency care are mandatory.',
    quizQuestionFa: 'شاخص مدرن «HRV بالا در حالت استراحت» معمولاً نشانه چیست؟',
    quizQuestionEn: 'What does a healthy, higher resting Heart Rate Variability (HRV) typically indicate?',
    quizOptionsFa: [
      'انعطاف‌پذیری خوب سیستم عصبی خودمختار و تون سالم عصب واگ',
      'توقف کامل گره سینوسی قلب',
      'افت شدید اکسیژن خون در آلوئول‌ها',
    ],
    quizOptionsEn: [
      'Healthy autonomic flexibility and strong vagal tone',
      'Complete sinus node arrest',
      'Severe alveolar hypoxia',
    ],
    correctIdx: 0,
  },
  {
    phase: 123,
    id: 'tm_123_six_essentials',
    anatomyId: 'lungs',
    systemId: 'respiratory',
    scale: 'macro',
    pulseType: 'heal',
    titleFa: 'فاز ۱۲۳: شش اصل حفظ‌الصحه (سته‌ضروریه) و اثر دومینویی',
    titleEn: 'Phase 123: The Six Essentials (Setteh-ye Zaruriyeh) & Domino Effect',
    traditionalLensFa: 'هوای پاک، تغذیه، خواب و بیداری، حرکت و سکون، دفع مواد زائد و آرامش روانی، شش ستون پیشگیری‌اند.',
    traditionalLensEn: 'Clean air, nutrition, sleep-wake rhythm, movement, waste clearance, and emotional balance form the six pillars.',
    modernPhysiologyFa: 'پزشکی سبک زندگی مدرن دقیقاً همین ۶ ستون را بر پایه ریتم شبانه‌روزی (Circadian)، VO₂max، هیدراتاسیون و کنترل التهاب مزمن تأیید می‌کند.',
    modernPhysiologyEn: 'Modern Lifestyle Medicine validates these exact six pillars via circadian biology, VO₂max, and anti-inflammatory pathways.',
    safetyNoteFa: 'اصلاح سبک زندگی بهترین سپر پیشگیری است، اما در بیماری حاد باید کنار درمان استاندارد پزشک اجرا شود.',
    safetyNoteEn: 'Lifestyle pillars excel at prevention and complement—never replace—acute medical treatment.',
    quizQuestionFa: 'اختلال مزمن در خواب (یکی از اصول شش‌گانه) چه اثری بر محور هورمونی می‌گذارد؟',
    quizQuestionEn: 'How does chronic sleep disruption affect neuro-endocrine physiology?',
    quizOptionsFa: [
      'افزایش کورتیزول، مقاومت به انسولین و تضعیف پاسخ ایمنی',
      'افزایش بی‌خطر تولید سورفاکتانت',
      'هیچ اثری بر قند خون یا ایمنی ندارد',
    ],
    quizOptionsEn: [
      'Elevates cortisol, impairs insulin sensitivity, and weakens immunity',
      'Safely boosts surfactant production',
      'Has zero effect on glucose or immunity',
    ],
    correctIdx: 0,
  },
  {
    phase: 124,
    id: 'tm_124_phytotherapy_safety',
    anatomyId: 'stomach',
    systemId: 'digestive',
    scale: 'macro',
    pulseType: 'heal',
    titleFa: 'فاز ۱۲۴: گیاهان دارویی مستند و هشدار تداخل دارویی',
    titleEn: 'Phase 124: Evidence-Based Phytotherapy & Drug Interactions',
    traditionalLensFa: 'گیاهانی مانند زنجبیل، بابونه، زعفران و زیره قرن‌ها برای آرامش گوارش و نشاط استفاده شده‌اند.',
    traditionalLensEn: 'Ginger, chamomile, saffron, and cumin have centuries of traditional digestive and mood use.',
    modernPhysiologyFa: 'ترکیبات فعال مانند جینجرول (ضدتهوع) و کروسین زعفران (آنتی‌اکسیدان) اثر واقعی دارند—و دقیقاً به همین دلیل می‌توانند با داروهایی مثل وارفارین یا SSRI تداخل بدهند!',
    modernPhysiologyEn: 'Bioactive molecules (gingerol, crocin) have real pharmacology—which is why they can interact with warfarin or SSRIs.',
    safetyNoteFa: '«گیاهی بودن» به معنای «بی‌تداخل بودن» نیست؛ مصرف هم‌زمان با رقیق‌کننده‌های خون یا داروهای قلبی نیازمند مشورت پزشک است.',
    safetyNoteEn: '"Natural" does not mean interaction-free; always check herb-drug interactions with a clinician.',
    quizQuestionFa: 'چرا گیاهان دارویی مؤثر می‌توانند با داروهای شیمیایی تداخل داشته باشند؟',
    quizQuestionEn: 'Why can effective medicinal herbs interact with prescription medications?',
    quizOptionsFa: [
      'چون مولکول‌های فعال آن‌ها بر همان آنزیم‌های کبدی (CYP450) و گیرنده‌ها اثر می‌گذارند',
      'چون گیاهان هیچ ماده شیمیایی ندارند',
      'چون فقط در ریه جذب می‌شوند',
    ],
    quizOptionsEn: [
      'Their active compounds share liver CYP450 enzymes and cellular receptors',
      'Because herbs contain no chemical molecules',
      'Because they are absorbed solely in the lungs',
    ],
    correctIdx: 0,
  },
  {
    phase: 125,
    id: 'tm_125_liver_kidney_detox',
    anatomyId: 'hepatic_lobule',
    systemId: 'digestive',
    scale: 'micro',
    pulseType: 'heal',
    titleFa: 'فاز ۱۲۵: حقیقت علمی «پاکسازی» در کبد و کلیه',
    titleEn: 'Phase 125: The Real Science of Liver & Kidney Detoxification',
    traditionalLensFa: 'طب سنتی بر سبک نگه داشتن کبد و پرهیز از پرخوری برای جلوگیری از تجمع مواد زائد تأکید دارد.',
    traditionalLensEn: 'Traditional wisdom emphasizes avoiding dietary overload to protect hepatic vitality.',
    modernPhysiologyFa: 'پاکسازی واقعی توسط آنزیم‌های فاز ۱ و ۲ کبد و فیلتراسیون گلومرولی کلیه انجام می‌شود؛ بهترین کمک به آن‌ها آب کافی، فیبر و پرهیز از سموم و قند اضافی است نه دمنوش‌های افراطی.',
    modernPhysiologyEn: 'True detox is driven by hepatic Phase I/II enzymes and renal filtration—supported by hydration and fiber, not extreme cleanses.',
    safetyNoteFa: 'مصرف بی‌رویه دمنوش‌ها یا مکمل‌های ناشناس می‌تواند باعث آسیب حاد کبدی (DILI) شود.',
    safetyNoteEn: 'Unregulated detox supplements can actually cause drug-induced liver injury (DILI).',
    quizQuestionFa: 'دو اندام اصلی مسئول سم‌زدایی و دفع متابولیت‌های بدن کدام‌اند؟',
    quizQuestionEn: 'Which two organs perform true physiological detoxification and waste excretion?',
    quizOptionsFa: [
      'کبد (آنزیم‌های متابولیک) و کلیه‌ها (فیلتراسیون گلومرولی)',
      'فقط غده تیروئید و طحال',
      'فقط استخوان ران و سارکومر',
    ],
    quizOptionsEn: [
      'Liver (metabolic enzymes) and kidneys (glomerular filtration)',
      'Thyroid and spleen alone',
      'Femur and sarcomeres alone',
    ],
    correctIdx: 0,
  },
  {
    phase: 126,
    id: 'tm_126_gut_brain_vagus',
    anatomyId: 'synapse_neurotransmitters',
    systemId: 'nervous',
    scale: 'micro',
    pulseType: 'neural',
    titleFa: 'فاز ۱۲۶: اعراض نفسانی و محور زنده مغز-روده (عصب واگ)',
    titleEn: 'Phase 126: Emotional States & The Live Gut-Brain Vagus Axis',
    traditionalLensFa: 'حکمای ایرانی ارتباط مستقیم اندوه، خشم و شادی را با کارکرد معده، قلب و هضم گزارش کرده بودند.',
    traditionalLensEn: 'Classical Persian physicians directly linked grief, anger, and calm to digestive and cardiac function.',
    modernPhysiologyFa: 'علوم اعصاب مدرن این پیوند را از طریق عصب واگ (Vagus)، سیستم عصبی روده‌ای و تولید بخش بزرگی از سروتونین در دستگاه گوارش توضیح می‌دهد.',
    modernPhysiologyEn: 'Modern neuroscience explains this via the vagus nerve, enteric nervous system, and gut-derived serotonin.',
    safetyNoteFa: 'تنفس آهسته دیافراگمی و خواب منظم، مستقیم تون پاراسمپاتیک عصب واگ را تقویت می‌کند.',
    safetyNoteEn: 'Slow diaphragmatic breathing directly stimulates calming vagal parasympathetic tone.',
    quizQuestionFa: 'کدام عصب شاهراه اصلی ارتباط دوطرفه بین مغز، قلب و دستگاه گوارش است؟',
    quizQuestionEn: 'Which nerve serves as the main bidirectional highway between brain, heart, and gut?',
    quizOptionsFa: [
      'عصب واگ (زوج دهم مغزی)',
      'عصب بینایی (زوج دوم)',
      'عصب سیاتیک پا',
    ],
    quizOptionsEn: [
      'Vagus nerve (Cranial Nerve X)',
      'Optic nerve (CN II)',
      'Sciatic nerve',
    ],
    correctIdx: 0,
  },
  {
    phase: 127,
    id: 'tm_127_wise_healer_synthesis',
    anatomyId: 'brain',
    systemId: 'nervous',
    scale: 'macro',
    pulseType: 'heal',
    titleFa: 'فاز ۱۲۷: جمع‌بندی «پل دو دانش» و نشان حکیم نوین',
    titleEn: 'Phase 127: Bridge of Two Sciences & Modern Sage Badge',
    traditionalLensFa: 'نگاه کل‌نگر به انسان (بدن، روان و محیط به‌عنوان یک کل به هم پیوسته).',
    traditionalLensEn: 'Holistic view of body, mind, and environment as one interconnected whole.',
    modernPhysiologyFa: 'تلفیق نگاه کل‌نگر پیشگیرانه با پزشکی مبتنی بر شواهد (EBM)، کارآزمایی بالینی و شبیه‌سازی دقیق فیزیولوژی.',
    modernPhysiologyEn: 'Uniting holistic prevention with Evidence-Based Medicine (EBM) and precision physiology.',
    safetyNoteFa: 'بهترین رویکرد علمی: استفاده از پیشگیری کل‌نگر در کنار تشخیص و درمان مستند پزشکی مدرن.',
    safetyNoteEn: 'Best scientific practice: pair holistic prevention with evidence-based clinical diagnostics and care.',
    quizQuestionFa: 'اصل طلایی «پل دو دانش» در زیست‌شهر چیست؟',
    quizQuestionEn: 'What is the golden rule of BioPolis’s Bridge of Two Sciences?',
    quizOptionsFa: [
      'ترکیب پیشگیری کل‌نگر و سبک زندگی سالم با شواهد علمی و فیزیولوژی دقیق مدرن',
      'حذف کامل آزمایش‌های پزشکی و اورژانس',
      'نادیده گرفتن نقش خواب، تغذیه و روان در سلامت',
    ],
    quizOptionsEn: [
      'Combining holistic prevention with rigorous evidence-based modern physiology',
      'Replacing all clinical diagnostics and emergency care',
      'Ignoring sleep, nutrition, and stress in health',
    ],
    correctIdx: 0,
  },
];
