export interface FamilyFirstAidChoice {
  id: string;
  labelFa: string;
  labelEn: string;
  isSafe: boolean;
  isMyth?: boolean;
  tissueSafetyDelta: number; // positive heals, negative harms
  feedbackFa: string;
  feedbackEn: string;
}

export interface FamilyFirstAidScenario {
  id: string;
  organTarget: string;
  titleFa: string;
  titleEn: string;
  situationFa: string;
  situationEn: string;
  redFlagFa: string;
  redFlagEn: string;
  scienceSummaryFa: string;
  scienceSummaryEn: string;
  choices: readonly FamilyFirstAidChoice[];
}

export interface HomeKitItem {
  id: string;
  labelFa: string;
  labelEn: string;
  purposeFa: string;
  purposeEn: string;
}

export const FAMILY_FIRST_AID_SCENARIOS: readonly FamilyFirstAidScenario[] = [
  {
    id: 'kitchen_burn',
    organTarget: 'dermis',
    titleFa: 'سوختگی حرارتی آشپزخانه (آب جوش یا روغن)',
    titleEn: 'Kitchen Thermal Burn (Boiling Water / Oil)',
    situationFa: 'دست کودک یا بزرگسال با آب جوش سوخته، پوست قرمز و دردناک است و تاول کوچکی شکل می‌گیرد.',
    situationEn: 'A hand is scalded by boiling water; the skin is red, painful, and beginning to blister.',
    redFlagFa: 'سوختگی صورت، دست/مفصل، سوختگی وسیع‌تر از کف دست یا تاول‌های بزرگ نیازمند ارزیابی فوری پزشک/اورژانس ۱۱۵ است.',
    redFlagEn: 'Burns on the face, hands/joints, larger than a palm, or deep blistering require urgent medical care.',
    scienceSummaryFa: 'خنک‌سازی ۱۵ تا ۲۰ دقیقه‌ای با آب شیر خنک (نه یخ!) حرارت باقیمانده در لایه درم را تخلیه و عمق آسیب بافتی را متوقف می‌کند.',
    scienceSummaryEn: '15–20 minutes of cool (not icy) running tap water dissipates retained dermal heat and halts deeper tissue necrosis.',
    choices: [
      {
        id: 'burn_water',
        labelFa: 'گرفتن زیر آب خنک جاری (نه یخ) به مدت ۱۵ تا ۲۰ دقیقه و پوشاندن با گاز استریل شل',
        labelEn: 'Hold under cool running tap water (no ice) for 15–20 min and cover loosely with sterile gauze',
        isSafe: true,
        tissueSafetyDelta: 35,
        feedbackFa: 'عالی! آب خنک جاری گرمای محبوس در لایه درم را خارج می‌کند و از عمیق‌تر شدن سوختگی جلوگیری می‌شود.',
        feedbackEn: 'Correct! Cool running water draws heat out of the dermis and prevents deeper tissue injury.',
      },
      {
        id: 'burn_toothpaste',
        labelFa: 'مالیدن خمیردندان، کره یا روغن روی محل سوختگی (باور رایج)',
        labelEn: 'Apply toothpaste, butter, or oil to the burn (Common Myth)',
        isSafe: false,
        isMyth: true,
        tissueSafetyDelta: -30,
        feedbackFa: 'خطرناک! خمیردندان و روغن مثل عایق حرارت را داخل پوست حبس می‌کنند و خطر عفونت شدید را بالا می‌برند.',
        feedbackEn: 'Harmful myth! Toothpaste and butter trap heat inside the tissue and raise infection risk.',
      },
      {
        id: 'burn_pop_blister',
        labelFa: 'ترکاندن تاول و گذاشتن مستقیم قالب یخ روی پوست',
        labelEn: 'Pop the blister and press ice directly on the skin',
        isSafe: false,
        isMyth: true,
        tissueSafetyDelta: -25,
        feedbackFa: 'اشتباه! یخ باعث انقباض شدید عروق و ایسکمی بافت می‌شود و ترکاندن تاول سد دفاعی پوست را از بین می‌برد.',
        feedbackEn: 'Unsafe! Ice causes vasoconstriction/ischemia and popping blisters strips the sterile skin barrier.',
      },
    ],
  },
  {
    id: 'nosebleed_epistaxis',
    organTarget: 'vessels',
    titleFa: 'خونریزی بینی (اپیستاکسی) در خانه یا مدرسه',
    titleEn: 'Nosebleed (Epistaxis) at Home or School',
    situationFa: 'خونریزی ناگهانی از یک سوراخ بینی آغاز شده و فرد مضطرب است.',
    situationEn: 'Sudden bleeding starts from one nostril and the person feels anxious.',
    redFlagFa: 'اگر پس از ۲۰ دقیقه فشار مداوم قطع نشد یا همراه با ضربه شدید سر، تنگی نفس یا مصرف رقیق‌کننده خون بود، به اورژانس مراجعه کنید.',
    redFlagEn: 'Seek urgent care if bleeding persists beyond 20 minutes of firm pressure or follows head trauma.',
    scienceSummaryFa: 'بیش از ۹۰٪ خونریزی‌های بینی از شبکه عروقی قدامی (کیسلباخ) در بخش نرم بینی است و با فشار مستقیم + خم شدن به جلو مهار می‌شود.',
    scienceSummaryEn: 'Over 90% of nosebleeds arise from Kiesselbach’s plexus in the soft anterior nose; leaning forward + pinching stops bleeding safely.',
    choices: [
      {
        id: 'nose_forward_pinch',
        labelFa: 'نشستن، خم شدن ملایم به جلو و فشار مداوم روی بخش نرم پره‌های بینی به مدت ۱۰ تا ۱۵ دقیقه',
        labelEn: 'Sit upright, lean slightly forward, and pinch the soft part of the nose continuously for 10–15 min',
        isSafe: true,
        tissueSafetyDelta: 35,
        feedbackFa: 'دقیقاً درست! خم شدن به جلو از ورود خون به حلق جلوگیری می‌کند و فشار مستقیم باعث تشکیل لخته پایدار می‌شود.',
        feedbackEn: 'Spot on! Leaning forward keeps blood out of the airway while direct pressure promotes clotting.',
      },
      {
        id: 'nose_tilt_back',
        labelFa: 'خم کردن سر به عقب و دراز کشیدن (باور رایج)',
        labelEn: 'Tilt the head far back and lie down (Common Myth)',
        isSafe: false,
        isMyth: true,
        tissueSafetyDelta: -28,
        feedbackFa: 'باور غلط! خم کردن سر به عقب خون را به حلق و معده می‌فرستد و خطر سرفه، تهوع و آسپیراسیون راه هوایی ایجاد می‌کند.',
        feedbackEn: 'Dangerous myth! Tilting back drains blood down the throat, risking coughing, vomiting, or airway aspiration.',
      },
    ],
  },
  {
    id: 'home_choking',
    organTarget: 'trachea',
    titleFa: 'خفگی ناگهانی با لقمه غذا (انسداد کامل راه هوایی)',
    titleEn: 'Sudden Food Choking (Complete Airway Obstruction)',
    situationFa: 'فرد هنگام غذا خوردن دستش را دور گردن گرفته، نمی‌تواند حرف بزند یا سرفه مؤثر بزند و رنگ لب‌ها رو به کبودی است.',
    situationEn: 'Someone clutches their throat while eating, cannot speak or cough forcefully, and lips begin turning bluish.',
    redFlagFa: 'در انسداد کامل بدون صدا، هر ثانیه حیاتی است؛ فوراً با ۱۱۵ تماس بگیرید و هم‌زمان مانور امدادی را اجرا کنید.',
    redFlagEn: 'Silent complete obstruction is immediately life-threatening; call emergency services and act immediately.',
    scienceSummaryFa: 'ضربات بین دو کتف و فشارهای شکمی (مانور هایملیخ) فشار داخل قفسه سینه را ناگهان بالا برده و جسم خارجی را به بیرون پرتاب می‌کنند.',
    scienceSummaryEn: 'Back blows and upward abdominal thrusts (Heimlich) spike intrathoracic pressure to expel the lodged object.',
    choices: [
      {
        id: 'choke_heimlich',
        labelFa: '۵ ضربه محکم بین دو کتف (بدن خم به جلو) و سپس ۵ فشار شکمی رو به داخل و بالا (هایملیخ)',
        labelEn: 'Deliver 5 firm back blows (leaning forward) followed by 5 upward abdominal thrusts (Heimlich)',
        isSafe: true,
        tissueSafetyDelta: 40,
        feedbackFa: 'نجات‌بخش! ایجاد سرفه مصنوعی با فشار دیافراگم، راه نای را باز و اکسیژن‌رسانی مغز را برقرار می‌کند.',
        feedbackEn: 'Lifesaving! Diaphragmatic pressure creates an artificial cough that clears the trachea.',
      },
      {
        id: 'choke_water',
        labelFa: 'دادن لیوان آب یا نان خشک برای پایین دادن لقمه (باور غلط)',
        labelEn: 'Give a glass of water or dry bread to push it down (Myth)',
        isSafe: false,
        isMyth: true,
        tissueSafetyDelta: -35,
        feedbackFa: 'بسیار خطرناک! لقمه در مسیر نای (راه هوایی) گیر کرده نه مری؛ دادن آب یا غذا انسداد را بدتر و کشنده‌تر می‌کند.',
        feedbackEn: 'Critical error! The food blocks the trachea, not the esophagus; liquids worsen suffocation.',
      },
    ],
  },
  {
    id: 'fainting_syncope',
    organTarget: 'brain',
    titleFa: 'غش ناگهانی (سنکوپ وازوواگال) در گرما یا ایستادن طولانی',
    titleEn: 'Sudden Fainting (Vasovagal Syncope)',
    situationFa: 'فرد پس از احساس سرگیجه و سیاهی رفتن چشم زمین افتاده، نفس می‌کشد و نبض دارد اما هنوز کمی گیج است.',
    situationEn: 'After dizziness and tunnel vision, the person faints; they are breathing normally with a pulse but feel weak.',
    redFlagFa: 'اگر ظرف ۱ تا ۲ دقیقه هوشیار نشد، درد قفسه سینه داشت، باردار بود یا هنگام ورزش غش کرد، فوراً با ۱۱۵ تماس بگیرید.',
    redFlagEn: 'Call emergency services if unconscious >1–2 min, pregnant, experiencing chest pain, or collapsed during exertion.',
    scienceSummaryFa: 'افت موقت فشار خون و خون‌رسانی مغز علت سنکوپ است؛ خواباندن به پشت و بالا بردن پاها (۳۰ سانتی‌متر) بازگشت وریدی به قلب و مغز را سریع برمی‌گرداند.',
    scienceSummaryEn: 'Transient cerebral hypoperfusion causes syncope; lying flat and elevating legs ~30 cm restores venous return to heart and brain.',
    choices: [
      {
        id: 'syncope_elevate_legs',
        labelFa: 'خواباندن فرد به پشت، باز کردن یقه، بالا آوردن پاها حدود ۳۰ سانتی‌متر و کنترل تنفس',
        labelEn: 'Lay flat on back, loosen tight clothing, elevate legs ~30 cm, and monitor breathing',
        isSafe: true,
        tissueSafetyDelta: 35,
        feedbackFa: 'عالی! نیروی جاذبه به بازگشت خون به قلب و مغز کمک می‌کند و هوشیاری سریع‌تر برمی‌گردد.',
        feedbackEn: 'Well done! Gravity boosts venous return to the heart and restores cerebral perfusion quickly.',
      },
      {
        id: 'syncope_sit_up_water',
        labelFa: 'فوراً نشاندن فرد و ریختن آب قند در دهان فرد نیمه‌هوشیار',
        labelEn: 'Pull them upright immediately and pour sugary water into their mouth',
        isSafe: false,
        isMyth: true,
        tissueSafetyDelta: -30,
        feedbackFa: 'خطرناک! نشاندن سریع خون مغز را دوباره کم می‌کند و دادن مایعات به فرد نیمه‌هوشیار خطر خفگی (آسپیراسیون) دارد.',
        feedbackEn: 'Unsafe! Sitting up drops cerebral blood flow again, and fluids in a drowsy person risk aspiration.',
      },
    ],
  },
  {
    id: 'bee_sting_allergy',
    organTarget: 'immune',
    titleFa: 'نیش زنبور و پایش علائم حساسیت شدید (آنافیلاکسی)',
    titleEn: 'Bee Sting & Anaphylaxis Red-Flag Check',
    situationFa: 'زنبور روی ساعد نیش زده؛ نیش هنوز داخل پوست است و باید هم مراقب واکنش موضعی و هم علائم خطر بود.',
    situationEn: 'A bee stung the forearm; the stinger remains embedded, requiring local care and systemic red-flag monitoring.',
    redFlagFa: 'تورم لب/زبان، خس‌خس سینه، کهیر سراسری یا سرگیجه نشانه آنافیلاکسی است: تماس فوری ۱۱۵ و تزریق اپی‌نفرین (در صورت وجود).',
    redFlagEn: 'Lip/tongue swelling, wheezing, widespread hives, or dizziness signals anaphylaxis: call emergency services immediately.',
    scienceSummaryFa: 'تراشیدن جانبی نیش با لبه کارت (نه فشردن با موچین) از تخلیه کیسه زهر جلوگیری می‌کند و کمپرس سرد تورم هیستامینی را کاهش می‌دهد.',
    scienceSummaryEn: 'Scraping the stinger sideways with a flat card avoids squeezing the venom sac, and a cold pack blunts histamine swelling.',
    choices: [
      {
        id: 'sting_scrape_ice',
        labelFa: 'خارج کردن نیش با لبه کارت به صورت جانبی، شستشو، کمپرس سرد و پایش دقیق تنفس و تورم',
        labelEn: 'Scrape stinger sideways with a card edge, wash, apply cold compress, and watch for breathing/swelling',
        isSafe: true,
        tissueSafetyDelta: 35,
        feedbackFa: 'درست و علمی! بدون فشردن کیسه زهر، نیش خارج شد و علائم خطر سیستمیک زیر نظر قرار گرفت.',
        feedbackEn: 'Scientifically sound! Venom release is minimized while monitoring for systemic allergic signs.',
      },
      {
        id: 'sting_squeeze',
        labelFa: 'فشردن کیسه نیش با انگشت یا موچین و بی‌توجهی به تنگی نفس خفیف',
        labelEn: 'Pinch the venom sac with tweezers and ignore mild wheezing',
        isSafe: false,
        isMyth: true,
        tissueSafetyDelta: -30,
        feedbackFa: 'اشتباه! فشردن کیسه زهر سم بیشتری وارد بافت می‌کند و نادیده گرفتن خس‌خس سینه می‌تواند به شوک آنافیلاکسی منجر شود.',
        feedbackEn: 'Unsafe! Squeezing injects more venom, and ignoring wheezing can miss rapidly escalating anaphylaxis.',
      },
    ],
  },
  {
    id: 'febrile_seizure',
    organTarget: 'brain',
    titleFa: 'تشنج ناشی از تب بالا در کودک',
    titleEn: 'Pediatric Febrile Seizure Safety',
    situationFa: 'کودک با تب بالا ناگهان دچار لرزش اندام‌ها و کاهش پاسخ‌دهی شده است.',
    situationEn: 'A young child with high fever suddenly develops rhythmic limb shaking and unresponsiveness.',
    redFlagFa: 'اگر تشنج بیش از ۵ دقیقه طول کشید، تکرار شد، تنفس دشوار بود یا اولین بار است، فوراً با ۱۱۵ تماس بگیرید.',
    redFlagEn: 'Call emergency services if seizure lasts >5 min, recurs, impairs breathing, or is the child’s first episode.',
    scienceSummaryFa: 'حفظ ایمنی محیط، خواباندن به پهلو (وضعیت بهبودی) و زمان‌گیری دقیق بدون گذاشتن هیچ شیء در دهان استاندارد طلایی نجات است.',
    scienceSummaryEn: 'Clearing hazards, placing the child on their side, and timing the event without putting anything in the mouth is the gold standard.',
    choices: [
      {
        id: 'seizure_side_time',
        labelFa: 'خواباندن کودک به پهلو روی سطح نرم، دور کردن اجسام سخت، زمان‌گیری و نگذاشتن هیچ چیزی در دهان',
        labelEn: 'Place child gently on their side, clear hard objects, time the episode, and put nothing in the mouth',
        isSafe: true,
        tissueSafetyDelta: 40,
        feedbackFa: 'کاملاً ایمن و مطابق پروتکل! وضعیت پهلو راه هوایی را باز نگه می‌دارد و از آسیب دندانی و خفگی جلوگیری می‌کند.',
        feedbackEn: 'Safe & guideline-aligned! Side positioning protects the airway and prevents dental/choking injury.',
      },
      {
        id: 'seizure_spoon_alcohol',
        labelFa: 'گذاشتن قاشق در دهان برای جلوگیری از گاز گرفتن زبان و پاشویه با الکل (باور خطرناک)',
        labelEn: 'Force a spoon into the mouth and sponge with rubbing alcohol (Dangerous Myth)',
        isSafe: false,
        isMyth: true,
        tissueSafetyDelta: -38,
        feedbackFa: 'خطر جدی! قاشق باعث شکستن دندان و خفگی می‌شود و بخار الکل از راه پوست و ریه کودک مسمومیت شدید ایجاد می‌کند.',
        feedbackEn: 'Severe hazard! Objects in the mouth fracture teeth/block airways, and alcohol sponging causes toxic inhalation.',
      },
    ],
  },
];

export const HOME_FIRST_AID_KIT_ITEMS: readonly HomeKitItem[] = [
  {
    id: 'kit_gauze',
    labelFa: 'گاز استریل و باند کشی تمیز',
    labelEn: 'Sterile Gauze Pads & Elastic Bandage',
    purposeFa: 'پانسمان تمیز زخم و مهار خونریزی با فشار مستقیم',
    purposeEn: 'Clean wound dressing and direct-pressure bleeding control',
  },
  {
    id: 'kit_saline',
    labelFa: 'سرم شستشوی نمکی (نرمال سالین ۰.۹٪)',
    labelEn: '0.9% Normal Saline Rinse',
    purposeFa: 'شستشوی ایمن زخم و چشم بدون آسیب به سلول‌های سالم',
    purposeEn: 'Gentle wound and eye irrigation without harming healthy cells',
  },
  {
    id: 'kit_thermometer',
    labelFa: 'تب‌سنج دیجیتال دقیق',
    labelEn: 'Digital Thermometer',
    purposeFa: 'پایش دقیق تب کودکان و بزرگسالان بدون خطر جیوه',
    purposeEn: 'Accurate fever tracking without mercury exposure',
  },
  {
    id: 'kit_gloves',
    labelFa: 'دستکش یکبارمصرف بدون لاتکس و قیچی پانسمان',
    labelEn: 'Latex-Free Gloves & Trauma Shears',
    purposeFa: 'حفظ بهداشت امدادگر و بریدن ایمن لباس در حوادث',
    purposeEn: 'Rescuer hygiene and safe clothing removal in injuries',
  },
  {
    id: 'kit_coldpack',
    labelFa: 'کمپرس سرد فوری و چسب ضدحساسیت',
    labelEn: 'Instant Cold Pack & Hypoallergenic Tape',
    purposeFa: 'کاهش تورم پیچ‌خوردگی و نیش حشرات',
    purposeEn: 'Reduces swelling in sprains and insect stings',
  },
  {
    id: 'kit_numbers',
    labelFa: 'کارت شماره‌های اضطراری (۱۱۵، مسمومیت، گروه خونی خانواده)',
    labelEn: 'Emergency Card (EMS 115, Poison Control, Blood Types)',
    purposeFa: 'دسترسی فوری در ثانیه‌های بحرانی حتی بدون اینترنت',
    purposeEn: 'Instant access during critical seconds completely offline',
  },
];
