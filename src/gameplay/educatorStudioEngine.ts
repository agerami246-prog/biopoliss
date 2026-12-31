// Phase 202-205: Offline Educator, Researcher & Parent Lesson Studio Engine
// Builds structured 15/30/45-minute 3D guided anatomy tours & printable Markdown plans offline.

export type AudienceTrack = 'middle_school' | 'konkoor_hs' | 'family_health' | 'pre_med';
export type SessionDurationMin = 15 | 30 | 45;

export interface TourStop {
  id: string;
  organTarget: string;
  minuteMark: string;
  titleFa: string;
  titleEn: string;
  showDontTellFa: string;
  showDontTellEn: string;
  discussionPromptFa: string;
  discussionPromptEn: string;
}

export interface LessonBlueprint {
  track: AudienceTrack;
  duration: SessionDurationMin;
  titleFa: string;
  titleEn: string;
  objectiveFa: string;
  objectiveEn: string;
  stops: TourStop[];
}

export const AUDIENCE_TRACKS: readonly {
  id: AudienceTrack;
  labelFa: string;
  labelEn: string;
  badgeFa: string;
  badgeEn: string;
}[] = [
  {
    id: 'middle_school',
    labelFa: 'دانش‌آموز متوسطه اول',
    labelEn: 'Middle School Explorer',
    badgeFa: 'کشف بصری و بازی',
    badgeEn: 'Visual Discovery',
  },
  {
    id: 'konkoor_hs',
    labelFa: 'دبیرستان و کنکور تجربی',
    labelEn: 'High School & Biology Exam',
    badgeFa: 'دهم تا دوازدهم',
    badgeEn: 'Grades 10–12',
  },
  {
    id: 'family_health',
    labelFa: 'خانواده و سلامت روزمره',
    labelEn: 'Family Everyday Wellness',
    badgeFa: 'کاربرد عملی خانه',
    badgeEn: 'Home Practical',
  },
  {
    id: 'pre_med',
    labelFa: 'پیش‌پزشکی و بالینی',
    labelEn: 'Pre-Med & Clinical',
    badgeFa: 'پاتوفیزیولوژی و دومینو',
    badgeEn: 'Pathophysiology',
  },
];

const TRACK_STOPS: Record<AudienceTrack, readonly TourStop[]> = {
  middle_school: [
    {
      id: 'ms_heart',
      organTarget: 'heart',
      minuteMark: '00–05',
      titleFa: 'پمپ خستگی‌ناپذیر قلب',
      titleEn: 'The Tireless Heart Pump',
      showDontTellFa: 'برش سه‌بعدی قلب را فعال کنید و مسیر خون اکسیژن‌دار و کم‌اکسیژن را زنده نشان دهید.',
      showDontTellEn: 'Enable 3D heart cutaway and trace oxygenated vs. deoxygenated blood live.',
      discussionPromptFa: 'چرا هنگام دویدن ضربان قلب سریع‌تر می‌شود؟',
      discussionPromptEn: 'Why does the heart beat faster when you sprint?',
    },
    {
      id: 'ms_lungs',
      organTarget: 'lungs',
      minuteMark: '05–10',
      titleFa: 'درخت تنفسی و حبابک‌ها',
      titleEn: 'Bronchial Tree & Alveoli',
      showDontTellFa: 'زوم میکروسکوپی روی ریه را نشان دهید و حرکت دیافراگم را با تنفس آرام مقایسه کنید.',
      showDontTellEn: 'Zoom into alveoli and compare diaphragm motion during calm vs. shallow breathing.',
      discussionPromptFa: 'هوای آلوده چه تاثیری روی این کیسه‌های هوایی ریز می‌گذارد؟',
      discussionPromptEn: 'How does polluted air affect these tiny air sacs?',
    },
    {
      id: 'ms_brain',
      organTarget: 'brain',
      minuteMark: '10–15',
      titleFa: 'برج مراقبت مغز و خواب',
      titleEn: 'Brain Control Tower & Sleep',
      showDontTellFa: 'روی قشر مغز تمرکز کنید و نشان دهید در خواب شبانه خاطرات چگونه مرتب می‌شوند.',
      showDontTellEn: 'Focus on the cortex and show how overnight sleep organizes new memories.',
      discussionPromptFa: 'اگر دیشب کمتر از ۶ ساعت بخوابیم چه اتفاقی برای یادگیری امروز می‌افتد؟',
      discussionPromptEn: 'What happens to today’s learning if we sleep less than 6 hours?',
    },
    {
      id: 'ms_gut',
      organTarget: 'stomach',
      minuteMark: '15–25',
      titleFa: 'شهر میکروبیوم روده',
      titleEn: 'The Gut Microbiome City',
      showDontTellFa: 'مسیر گوارش را نشان دهید و نقش فیبر غذایی را در تغذیه باکتری‌های مفید توضیح دهید.',
      showDontTellEn: 'Walk through the GI tract and show how dietary fiber feeds beneficial microbes.',
      discussionPromptFa: 'چه غذاهایی به شهر باکتری‌های دوست‌دار بدن کمک می‌کنند؟',
      discussionPromptEn: 'Which foods help our friendly gut bacteria thrive?',
    },
    {
      id: 'ms_immune',
      organTarget: 'immune',
      minuteMark: '25–40',
      titleFa: 'قهرمانان دفاعی و واکسن',
      titleEn: 'Defense Heroes & Vaccines',
      showDontTellFa: 'نوتروفیل‌ها و سلول‌های خاطره را روی صحنه سه‌بعدی نشان دهید و تمرین مسابقه‌ای کلاس را اجرا کنید.',
      showDontTellEn: 'Show neutrophils and memory cells in 3D, then launch a live Classroom Arena round.',
      discussionPromptFa: 'سلول خاطره چطور باعث می‌شود در برخورد دوم سریع‌تر برنده شویم؟',
      discussionPromptEn: 'How do memory cells help us win much faster on the second encounter?',
    },
  ],
  konkoor_hs: [
    {
      id: 'kh_cardio',
      organTarget: 'heart',
      minuteMark: '00–08',
      titleFa: 'چرخه قلبی و نوار قلب (زیست دهم)',
      titleEn: 'Cardiac Cycle & ECG (Grade 10)',
      showDontTellFa: 'هم‌زمانی موج QRS با بسته شدن دریچه‌های دهلیزی-بطنی را در نمای برش قلب بررسی کنید.',
      showDontTellEn: 'Inspect QRS synchronization with AV valve closure in the 3D heart cutaway.',
      discussionPromptFa: 'صدای اول و دوم قلب دقیقاً در کدام نقطه از چرخه تولید می‌شوند؟',
      discussionPromptEn: 'At which exact points in the cycle are S1 and S2 heart sounds produced?',
    },
    {
      id: 'kh_neuro',
      organTarget: 'brain',
      minuteMark: '08–16',
      titleFa: 'پتانسیل عمل و سیناپس (زیست یازدهم)',
      titleEn: 'Action Potential & Synapse (Grade 11)',
      showDontTellFa: 'کانال‌های سدیمی و پتاسیمی و انتقال‌دهنده‌های عصبی را همراه با استودیو مغز نشان دهید.',
      showDontTellEn: 'Demonstrate Na+/K+ channels and neurotransmitter release alongside Neuro Studio.',
      discussionPromptFa: 'نقش غلاف میلین در هدایت جهشی پیام عصبی چیست؟',
      discussionPromptEn: 'How does the myelin sheath accelerate saltatory conduction?',
    },
    {
      id: 'kh_genetics',
      organTarget: 'immune',
      minuteMark: '16–25',
      titleFa: 'رونویسی، ترجمه و جهش (زیست دوازدهم)',
      titleEn: 'Transcription, Translation & Mutations (Grade 12)',
      showDontTellFa: 'با استودیو ژنتیک یک جهش نقطه‌ای در کدون ایجاد کنید و اثر آن بر پروتئین را زنده ببینید.',
      showDontTellEn: 'Trigger a point mutation in Genetics Studio and observe the resulting amino-acid shift.',
      discussionPromptFa: 'تفاوت جهش خاموش و بدمعنی در ساختار نهایی پروتئین چیست؟',
      discussionPromptEn: 'What distinguishes a silent mutation from a missense mutation?',
    },
    {
      id: 'kh_kidney',
      organTarget: 'kidneys',
      minuteMark: '25–35',
      titleFa: 'نفرون، تراوش و بازجذب (زیست دهم)',
      titleEn: 'Nephron Filtration & Reabsorption',
      showDontTellFa: 'روی کلیه زوم کنید و اثر هورمون ADH و آلدوسترون را بر تنظیم آب و سدیم مقایسه کنید.',
      showDontTellEn: 'Zoom into the kidney and compare ADH vs. aldosterone effects on water and sodium.',
      discussionPromptFa: 'در کم‌آبی شدید کدام بخش نفرون بیشترین تغییر نفوذپذیری به آب را دارد؟',
      discussionPromptEn: 'During dehydration, which nephron segment changes water permeability most?',
    },
    {
      id: 'kh_hormone',
      organTarget: 'endocrine',
      minuteMark: '35–45',
      titleFa: 'محورهای هورمونی و بازخورد منفی',
      titleEn: 'Endocrine Axes & Negative Feedback',
      showDontTellFa: 'محور HPA و تیروئید را در آزمایشگاه هورمون‌ها نشان دهید و ۵ تست کنکور زیست را اجرا کنید.',
      showDontTellEn: 'Visualize HPA and thyroid feedback loops, then run 5 timed Biology League questions.',
      discussionPromptFa: 'چرا کمبود ید باعث بزرگ شدن غده تیروئید (گواتر) می‌شود؟',
      discussionPromptEn: 'Why does iodine deficiency trigger compensatory thyroid enlargement?',
    },
  ],
  family_health: [
    {
      id: 'fh_firstaid',
      organTarget: 'lungs',
      minuteMark: '00–08',
      titleFa: 'کمک‌های اولیه خانگی بدون باور غلط',
      titleEn: 'Myth-Free Home First Aid',
      showDontTellFa: 'در آزمایشگاه کمک‌های اولیه، اقدام صحیح سوختگی و خون‌دماغ را در برابر باورهای غلط تمرین کنید.',
      showDontTellEn: 'Practice evidence-based burn and nosebleed care versus common household myths.',
      discussionPromptFa: 'چرا قرار دادن خمیردندان روی سوختگی خطر عفونت را بالا می‌برد؟',
      discussionPromptEn: 'Why does putting toothpaste on a burn worsen tissue injury and infection risk?',
    },
    {
      id: 'fh_nutrition',
      organTarget: 'stomach',
      minuteMark: '08–16',
      titleFa: 'نوسان قند خون و انرژی روزانه',
      titleEn: 'Glycemic Curve & Daily Energy',
      showDontTellFa: 'صبحانه پرقند را با صبحانه پرفیبر و پروتئین روی منحنی ۴ ساعته مقایسه کنید.',
      showDontTellEn: 'Compare a sugary breakfast vs. protein-fiber meal on the 4-hour glycemic curve.',
      discussionPromptFa: 'چطور ترتیب خوردن سالاد و پروتئین قبل از کربوهیدرات افت انرژی بعدازظهر را کم می‌کند؟',
      discussionPromptEn: 'How does eating fiber and protein first soften the afternoon energy crash?',
    },
    {
      id: 'fh_meds',
      organTarget: 'liver',
      minuteMark: '16–25',
      titleFa: 'ایمنی دارو و تداخلات غذایی',
      titleEn: 'Medication Safety & Food Interactions',
      showDontTellFa: 'تداخل گریپ‌فروت، چای پررنگ با قرص آهن و مصرف هم‌زمان مسکن‌ها را زنده نشان دهید.',
      showDontTellEn: 'Demonstrate grapefruit, tea-with-iron, and duplicate NSAID risks live.',
      discussionPromptFa: 'کدام قانون ساده در جعبه داروی خانه از بیشترین اشتباهات پیشگیری می‌کند؟',
      discussionPromptEn: 'Which simple home medicine-cabinet rule prevents the most common errors?',
    },
    {
      id: 'fh_eyes',
      organTarget: 'brain',
      minuteMark: '25–35',
      titleFa: 'قانون ۲۰-۲۰-۲۰ و محافظت شنوایی',
      titleEn: '20-20-20 Eye Rule & Hearing Shield',
      showDontTellFa: 'فشار عضله مژگانی روی عدسی و دسی‌بل هدفون را در استودیو چشم و گوش نشان دهید.',
      showDontTellEn: 'Visualize ciliary muscle strain and safe headphone decibel budgets.',
      discussionPromptFa: 'چه تغییری در نور اتاق و فاصله نمایشگر خستگی چشم بچه‌ها را کم می‌کند؟',
      discussionPromptEn: 'What lighting and distance tweaks reduce children’s evening eye fatigue?',
    },
    {
      id: 'fh_stress',
      organTarget: 'heart',
      minuteMark: '35–45',
      titleFa: 'تنفس هم‌گام خانوادگی و خواب آرام',
      titleEn: 'Family Vagal Breathing & Restful Sleep',
      showDontTellFa: 'یک چرخه ۲ دقیقه‌ای تنفس ۴-۶ را هم‌زمان با دایره زنده انجام دهید و افت ضربان را ببینید.',
      showDontTellEn: 'Run a 2-minute 4-6 breathing cycle together and observe autonomic calming.',
      discussionPromptFa: 'کدام عادت ۱۵ دقیقه‌ای شبانه بیشترین کمک را به خواب آرام خانواده می‌کند؟',
      discussionPromptEn: 'Which 15-minute evening habit best improves your family’s sleep quality?',
    },
  ],
  pre_med: [
    {
      id: 'pm_ecg',
      organTarget: 'heart',
      minuteMark: '00–08',
      titleFa: 'همودینامیک، فشار خون و ایسکمی حاد',
      titleEn: 'Hemodynamics, BP & Acute Ischemia',
      showDontTellFa: 'پرفیوژن کرونری را در نمای سه‌بعدی قلب و آزمایشگاه کاردیولوژی بررسی کنید.',
      showDontTellEn: 'Inspect coronary perfusion in 3D heart view alongside the Cardiology ECG lab.',
      discussionPromptFa: 'چگونه افزایش پس‌بار (Afterload) مصرف اکسیژن میوکارد را تغییر می‌دهد؟',
      discussionPromptEn: 'How does rising afterload alter myocardial oxygen demand?',
    },
    {
      id: 'pm_abg',
      organTarget: 'lungs',
      minuteMark: '08–16',
      titleFa: 'عدم تطابق V/Q و اسید-باز ICU',
      titleEn: 'V/Q Mismatch & ICU Acid-Base',
      showDontTellFa: 'از نمای برش ریه به تحلیل گاز خون شریانی (ABG) و تنظیم ونتیلاتور بروید.',
      showDontTellEn: 'Move from lung cutaway directly to ABG compensation and ventilator settings.',
      discussionPromptFa: 'جبران کلیوی در اسیدوز تنفسی مزمن چه تفاوتی با حالت حاد دارد؟',
      discussionPromptEn: 'How does renal compensation differ between acute and chronic respiratory acidosis?',
    },
    {
      id: 'pm_icp',
      organTarget: 'brain',
      minuteMark: '16–25',
      titleFa: 'دکترین مونرو-کلی و فشار پرفیوژن مغزی',
      titleEn: 'Monro-Kellie & Cerebral Perfusion (CPP)',
      showDontTellFa: 'رابطه CPP = MAP − ICP را روی نمایشگر نورو-ICU و نمای سه‌بعدی مغز نشان دهید.',
      showDontTellEn: 'Illustrate CPP = MAP − ICP on the Neuro-ICU monitor and 3D brain view.',
      discussionPromptFa: 'چرا افت ناگهانی MAP در بیمار با ICP بالا فاجعه‌بار است؟',
      discussionPromptEn: 'Why is sudden hypotension catastrophic when ICP is already elevated?',
    },
    {
      id: 'pm_sepsis',
      organTarget: 'immune',
      minuteMark: '25–35',
      titleFa: 'آبشار سپسیس و دومینوی چندارگانی',
      titleEn: 'Sepsis Cascade & Multi-Organ Domino',
      showDontTellFa: 'گشادشدگی عروقی، نشت مویرگی و اثر دومینویی روی کلیه و کبد را ردیابی کنید.',
      showDontTellEn: 'Trace vasodilation, capillary leak, and downstream renal/hepatic domino effects.',
      discussionPromptFa: 'اولویت‌های ساعت اول مدیریت شوک سپتیک کدام‌اند؟',
      discussionPromptEn: 'What are the hour-one priorities in septic shock resuscitation?',
    },
    {
      id: 'pm_labs',
      organTarget: 'liver',
      minuteMark: '35–45',
      titleFa: 'تفسیر یکپارچه آزمایش خون و فارماکوکینتیک',
      titleEn: 'Integrated Biomarkers & Pharmacokinetics',
      showDontTellFa: 'شاخص‌های HbA1c، LDL و کلیرانس کبدی/کلیوی را در آزمایشگاه زیست‌نشانگر ترکیب کنید.',
      showDontTellEn: 'Synthesize HbA1c, LDL, and hepatic/renal drug clearance in the Biomarker Lab.',
      discussionPromptFa: 'در نارسایی کلیوی کدام تغییر در دوز یا فاصله مصرف دارو ضروری است؟',
      discussionPromptEn: 'In renal impairment, when do you adjust dose vs. dosing interval?',
    },
  ],
};

export function buildLessonBlueprint(track: AudienceTrack, duration: SessionDurationMin): LessonBlueprint {
  const all = TRACK_STOPS[track];
  const count = duration === 15 ? 3 : duration === 30 ? 4 : 5;
  const stops = all.slice(0, count);

  const meta: Record<AudienceTrack, { titleFa: string; titleEn: string; objFa: string; objEn: string }> = {
    middle_school: {
      titleFa: 'طرح درس تعاملی زیست‌شهر — دوره متوسطه اول',
      titleEn: 'BioPolis Interactive Lesson — Middle School',
      objFa: 'ایجاد کنجکاوی علمی با مشاهده زنده اندام‌های سه‌بعدی و پیوند آن‌ها با عادت‌های روزمره',
      objEn: 'Spark scientific curiosity through live 3D organs linked to everyday healthy habits',
    },
    konkoor_hs: {
      titleFa: 'طرح درس مفهومی زیست‌شناسی — دبیرستان و کنکور',
      titleEn: 'Conceptual Biology Lesson — High School & Exam Prep',
      objFa: 'تبدیل حفظیات زیست دهم تا دوازدهم به درک بصری، چرخه‌های فیزیولوژیک و تست‌زنی دقیق',
      objEn: 'Turn rote biology memorization into visual physiological understanding and exam mastery',
    },
    family_health: {
      titleFa: 'کارگاه سلامت خانواده زیست‌شهر',
      titleEn: 'BioPolis Family Wellness Workshop',
      objFa: 'توانمندسازی خانواده در کمک‌های اولیه، تغذیه پایدار، ایمنی دارو و کاهش استرس روزمره',
      objEn: 'Empower families with practical first aid, steady nutrition, medication safety, and calm routines',
    },
    pre_med: {
      titleFa: 'سمینار پاتوفیزیولوژی و دومینوی بالینی',
      titleEn: 'Pathophysiology & Clinical Domino Seminar',
      objFa: 'تحلیل سیستماتیک همودینامیک، گازهای خونی، پرفیوژن مغزی و تداخلات دارویی روی مدل سه‌بعدی',
      objEn: 'Analyze hemodynamics, ABG, cerebral perfusion, and pharmacokinetics on a live 3D model',
    },
  };

  return {
    track,
    duration,
    titleFa: meta[track].titleFa,
    titleEn: meta[track].titleEn,
    objectiveFa: meta[track].objFa,
    objectiveEn: meta[track].objEn,
    stops,
  };
}

export function formatLessonPlanMarkdown(blueprint: LessonBlueprint, isFa: boolean): string {
  const lines: string[] = [];
  lines.push(`# ${isFa ? blueprint.titleFa : blueprint.titleEn} (${blueprint.duration} ${isFa ? 'دقیقه' : 'min'})`);
  lines.push('');
  lines.push(`**${isFa ? 'هدف آموزشی' : 'Learning Objective'}:** ${isFa ? blueprint.objectiveFa : blueprint.objectiveEn}`);
  lines.push('');
  blueprint.stops.forEach((s, idx) => {
    lines.push(`## ${idx + 1}. ${isFa ? s.titleFa : s.titleEn} (${s.minuteMark} ${isFa ? 'دقیقه' : 'min'})`);
    lines.push(`- **${isFa ? 'نگو و نشان بده (۳D)' : 'Show, Don’t Tell (3D)'}:** ${isFa ? s.showDontTellFa : s.showDontTellEn}`);
    lines.push(`- **${isFa ? 'پرسش کلاسی' : 'Discussion Prompt'}:** ${isFa ? s.discussionPromptFa : s.discussionPromptEn}`);
    lines.push('');
  });
  return lines.join('\n');
}
