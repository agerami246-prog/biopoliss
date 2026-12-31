import type { CutawayAxis } from './v2ExpansionStore';

export interface AnatomyLayerNode {
  id: string;
  layerIndex: number; // 1 .. 15 (inspired by human-atlas-3d 15-layer taxonomy)
  organTarget: string;
  cutawayPreset: CutawayAxis;
  preferXray: boolean;
  nameFa: string;
  nameEn: string;
  roleFa: string;
  roleEn: string;
  dominoLinkFa: string;
  dominoLinkEn: string;
  colorHex: string;
}

export interface AnatomyMasteryChallenge {
  id: string;
  layerId: string;
  organTarget: string;
  cutawayPreset: CutawayAxis;
  preferXray: boolean;
  clueFa: string;
  clueEn: string;
  options: readonly {
    id: string;
    labelFa: string;
    labelEn: string;
  }[];
  correctOptionId: string;
  explanationFa: string;
  explanationEn: string;
}

export const ANATOMY_15_LAYERS: readonly AnatomyLayerNode[] = [
  {
    id: 'layer_integumentary',
    layerIndex: 1,
    organTarget: 'dermis',
    cutawayPreset: 'off',
    preferXray: false,
    nameFa: 'لایه ۱: پوشش پوستی (سد دفاعی اول)',
    nameEn: 'Layer 1: Integumentary Barrier',
    roleFa: 'تنظیم دما، حس لامسه و نخستین دیوار دفاعی برابر میکروب‌ها',
    roleEn: 'Thermoregulation, touch sensation, and first barrier against pathogens',
    dominoLinkFa: 'آسیب گسترده پوست -> دفع مایعات و افت حجم خون (شوک)',
    dominoLinkEn: 'Extensive skin loss -> fluid evaporation & hypovolemic shock',
    colorHex: '#f59e0b',
  },
  {
    id: 'layer_skeletal',
    layerIndex: 2,
    organTarget: 'skeleton',
    cutawayPreset: 'coronal',
    preferXray: true,
    nameFa: 'لایه ۲: اسکلت و مغز استخوان',
    nameEn: 'Layer 2: Skeletal Frame & Marrow',
    roleFa: 'حفاظت از مغز و قلب، ذخیره کلسیم و کارخانه تولید سلول‌های خونی',
    roleEn: 'Protects vital organs, stores calcium, and produces blood cells',
    dominoLinkFa: 'شکستگی استخوان بلند -> خطر آمبولی چربی به ریه',
    dominoLinkEn: 'Long-bone fracture -> risk of pulmonary fat embolism',
    colorHex: '#e2e8f0',
  },
  {
    id: 'layer_joints',
    layerIndex: 3,
    organTarget: 'spine',
    cutawayPreset: 'sagittal',
    preferXray: true,
    nameFa: 'لایه ۳: کپسول مفاصل و رباط‌ها',
    nameEn: 'Layer 3: Joint Capsules & Ligaments',
    roleFa: 'هدایت دامنه حرکتی ایمن و جذب شوک مکانیکی در ستون فقرات و زانو',
    roleEn: 'Guides safe range of motion and absorbs mechanical shock',
    dominoLinkFa: 'فشار مزمن دیسک -> التهاب ریشه عصب و درد انتشاری',
    dominoLinkEn: 'Chronic disc compression -> nerve-root inflammation & radiculopathy',
    colorHex: '#38bdf8',
  },
  {
    id: 'layer_muscular',
    layerIndex: 4,
    organTarget: 'muscles',
    cutawayPreset: 'axial',
    preferXray: false,
    nameFa: 'لایه ۴: دستگاه عضلانی و سارکومرها',
    nameEn: 'Layer 4: Muscular System & Sarcomeres',
    roleFa: 'تبدیل ATP به نیروی حرکتی، تولید گرما و پمپ وریدی پاها',
    roleEn: 'Converts ATP into motion, generates heat, and aids venous return',
    dominoLinkFa: 'تخریب شدید عضله (رابدومیولیز) -> انسداد لوله‌های کلیوی',
    dominoLinkEn: 'Severe muscle breakdown -> myoglobin renal tubule injury',
    colorHex: '#fb7185',
  },
  {
    id: 'layer_arterial_heart',
    layerIndex: 5,
    organTarget: 'heart',
    cutawayPreset: 'coronal',
    preferXray: true,
    nameFa: 'لایه ۵: قلب و شبکه شریانی',
    nameEn: 'Layer 5: Heart & Arterial Tree',
    roleFa: 'پمپاژ پیوسته خون اکسیژن‌دار به تمام بافت‌های زیست‌شهر',
    roleEn: 'Continuously pumps oxygenated blood across all tissues',
    dominoLinkFa: 'افت برون‌ده قلب -> کاهش پرفیوژن مغز و افت ادرار کلیه',
    dominoLinkEn: 'Drop in cardiac output -> cerebral hypoperfusion & oliguria',
    colorHex: '#ef4444',
  },
  {
    id: 'layer_venous_micro',
    layerIndex: 6,
    organTarget: 'vessels',
    cutawayPreset: 'axial',
    preferXray: true,
    nameFa: 'لایه ۶: شبکه وریدی و مویرگی',
    nameEn: 'Layer 6: Venous & Capillary Microcirculation',
    roleFa: 'تبادل اکسیژن، گلوکز و CO2 در سطح تک‌سلولی و بازگشت خون به قلب',
    roleEn: 'Exchanges O2, glucose, and CO2 at the cellular level',
    dominoLinkFa: 'رکود خون وریدی -> لخته DVT و خطر آمبولی ریه',
    dominoLinkEn: 'Venous stasis -> DVT clot & pulmonary embolism risk',
    colorHex: '#60a5fa',
  },
  {
    id: 'layer_respiratory',
    layerIndex: 7,
    organTarget: 'lungs',
    cutawayPreset: 'coronal',
    preferXray: true,
    nameFa: 'لایه ۷: دستگاه تنفسی و حبابک‌ها',
    nameEn: 'Layer 7: Respiratory Tree & Alveoli',
    roleFa: 'جذب اکسیژن و دفع CO2 برای تنظیم دقیق pH خون (۷.۳۵ تا ۷.۴۵)',
    roleEn: 'Captures O2 and clears CO2 to regulate blood pH (7.35–7.45)',
    dominoLinkFa: 'انسداد راه هوایی -> افت SpO2 و آسیب سریع نورون‌های مغز',
    dominoLinkEn: 'Airway obstruction -> falling SpO2 & rapid neuronal hypoxia',
    colorHex: '#22d3ee',
  },
  {
    id: 'layer_cns',
    layerIndex: 8,
    organTarget: 'brain',
    cutawayPreset: 'sagittal',
    preferXray: true,
    nameFa: 'لایه ۸: دستگاه عصبی مرکزی (مغز و نخاع)',
    nameEn: 'Layer 8: Central Nervous System',
    roleFa: 'فرماندهی شناخت، حرکت، حافظه و مراکز حیاتی ساقه مغز',
    roleEn: 'Commands cognition, motion, memory, and brainstem vitals',
    dominoLinkFa: 'افزایش فشار جمجمه (ICP) -> کاهش فشار خون‌رسانی مغزی (CPP)',
    dominoLinkEn: 'Rising intracranial pressure -> reduced cerebral perfusion pressure',
    colorHex: '#a78bfa',
  },
  {
    id: 'layer_neurovascular',
    layerIndex: 9,
    organTarget: 'nerves',
    cutawayPreset: 'coronal',
    preferXray: true,
    nameFa: 'لایه ۹: اعصاب محیطی و خودکار (سمپاتیک/پاراسمپاتیک)',
    nameEn: 'Layer 9: Peripheral & Autonomic Nerves',
    roleFa: 'انتقال سریع پتانسیل عمل و تنظیم لحظه‌ای ضربان قلب و آرامش',
    roleEn: 'Conducts action potentials and tunes fight-or-flight vs rest',
    dominoLinkFa: 'تحریک مزمن سمپاتیک -> افزایش فشار خون و قند خون',
    dominoLinkEn: 'Chronic sympathetic surge -> elevated blood pressure & glucose',
    colorHex: '#c084fc',
  },
  {
    id: 'layer_digestive',
    layerIndex: 10,
    organTarget: 'stomach',
    cutawayPreset: 'coronal',
    preferXray: false,
    nameFa: 'لایه ۱۰: لوله گوارش و جذب مواد',
    nameEn: 'Layer 10: Gastrointestinal Tract',
    roleFa: 'هضم آنزیمی، جذب ریزمغذی‌ها و میزبانی میکروبیوم مفید',
    roleEn: 'Enzymatic digestion, nutrient absorption, and microbiome hub',
    dominoLinkFa: 'از دست دادن مایعات گوارشی -> عدم تعادل پتاسیم و آریتمی قلب',
    dominoLinkEn: 'GI fluid loss -> potassium imbalance & cardiac arrhythmia',
    colorHex: '#fb923c',
  },
  {
    id: 'layer_hepatobiliary',
    layerIndex: 11,
    organTarget: 'liver',
    cutawayPreset: 'axial',
    preferXray: false,
    nameFa: 'لایه ۱۱: کبد و متابولیسم سم‌زدایی',
    nameEn: 'Layer 11: Hepatobiliary & Detox Axis',
    roleFa: 'پالایش داروها، تولید پروتئین‌های انعقادی و ذخیره گلیکوژن',
    roleEn: 'Detoxifies drugs, synthesizes clotting factors, stores glycogen',
    dominoLinkFa: 'نارسایی کبد -> تجمع آمونیاک و آنسفالوپاتی مغزی',
    dominoLinkEn: 'Liver failure -> ammonia accumulation & hepatic encephalopathy',
    colorHex: '#d97706',
  },
  {
    id: 'layer_urinary',
    layerIndex: 12,
    organTarget: 'kidneys',
    cutawayPreset: 'coronal',
    preferXray: true,
    nameFa: 'لایه ۱۲: کلیه‌ها و تعادل آب و الکترولیت',
    nameEn: 'Layer 12: Renal & Electrolyte Filtration',
    roleFa: 'فیلتراسیون گلومرولی، تنظیم فشار خون (RAAS) و تعادل پتاسیم/سدیم',
    roleEn: 'Glomerular filtration, RAAS blood pressure & electrolyte balance',
    dominoLinkFa: 'احتباس پتاسیم در نارسایی کلیه -> اختلال هدایت الکتریکی قلب',
    dominoLinkEn: 'Renal potassium retention -> dangerous cardiac conduction block',
    colorHex: '#34d399',
  },
  {
    id: 'layer_endocrine',
    layerIndex: 13,
    organTarget: 'endocrine',
    cutawayPreset: 'sagittal',
    preferXray: true,
    nameFa: 'لایه ۱۳: محور غدد درون‌ریز و هورمون‌ها',
    nameEn: 'Layer 13: Endocrine & Hormonal Axis',
    roleFa: 'تنظیم متابولیسم (تیروئید)، قند خون (انسولین) و پاسخ استرس (کورتیزول)',
    roleEn: 'Regulates metabolism (thyroid), glucose (insulin), and stress (cortisol)',
    dominoLinkFa: 'کمبود شدید انسولین -> کتواسیدوز دیابتی و تنفس سریع کوسمال',
    dominoLinkEn: 'Severe insulin deficit -> DKA & compensatory Kussmaul breathing',
    colorHex: '#f472b6',
  },
  {
    id: 'layer_immune_lymph',
    layerIndex: 14,
    organTarget: 'immune',
    cutawayPreset: 'coronal',
    preferXray: true,
    nameFa: 'لایه ۱۴: شبکه لنفاوی و ارتش ایمنی',
    nameEn: 'Layer 14: Lymphatic & Immune Highway',
    roleFa: 'شناسایی پاتوژن‌ها توسط نوتروفیل‌ها و لنفوسیت‌ها و بازگرداندن لنف',
    roleEn: 'Neutrophils & lymphocytes clear pathogens and drain interstitial fluid',
    dominoLinkFa: 'طوفان سیتوکینی کنترل‌نشده -> گشادی عروق و شوک سپتیک',
    dominoLinkEn: 'Unchecked cytokine storm -> vasodilation & septic shock',
    colorHex: '#2dd4bf',
  },
  {
    id: 'layer_airway_ent',
    layerIndex: 15,
    organTarget: 'trachea',
    cutawayPreset: 'sagittal',
    preferXray: true,
    nameFa: 'لایه ۱۵: راه هوایی فوقانی و حنجره',
    nameEn: 'Layer 15: Upper Airway & Larynx',
    roleFa: 'گرم و مرطوب‌سازی هوا، تولید صوت و حفاظت از نای هنگام بلع (اپی‌گلوت)',
    roleEn: 'Conditions air, produces voice, and seals trachea during swallowing',
    dominoLinkFa: 'تورم حنجره در حساسیت -> استریدور و انسداد فوری تنفس',
    dominoLinkEn: 'Laryngeal edema in allergy -> stridor & rapid airway loss',
    colorHex: '#67e8f9',
  },
];

export const ANATOMY_MASTERY_CHALLENGES: readonly AnatomyMasteryChallenge[] = [
  {
    id: 'mc_heart_perfusion',
    layerId: 'layer_arterial_heart',
    organTarget: 'heart',
    cutawayPreset: 'coronal',
    preferXray: true,
    clueFa: 'دوربین سه‌بعدی روی این اندام قفل شده: اگر برون‌ده آن ناگهان افت کند، هم‌زمان فشار خون‌رسانی مغز و برون‌ده ادراری کلیه‌ها کاهش می‌یابد.',
    clueEn: '3D camera locked here: a sudden drop in its output simultaneously cuts cerebral perfusion and renal urine output.',
    options: [
      { id: 'heart', labelFa: 'قلب (پمپ مرکزی شریانی)', labelEn: 'Heart (Central Arterial Pump)' },
      { id: 'stomach', labelFa: 'معده (گوارش اسیدی)', labelEn: 'Stomach (Acid Digestion)' },
      { id: 'dermis', labelFa: 'پوست (سد حرارتی)', labelEn: 'Skin (Thermal Barrier)' },
    ],
    correctOptionId: 'heart',
    explanationFa: 'قلب موتور فشار خون سیستمی (MAP) است و هر افت شدید در آن اثر دومینویی فوری روی مغز و کلیه‌ها می‌گذارد.',
    explanationEn: 'The heart drives systemic MAP; sudden failure triggers an immediate domino drop in brain and kidney perfusion.',
  },
  {
    id: 'mc_kidney_potassium',
    layerId: 'layer_urinary',
    organTarget: 'kidneys',
    cutawayPreset: 'coronal',
    preferXray: true,
    clueFa: 'نمای برش کرونال فعال است: اختلال این اندام باعث تجمع پتاسیم در خون می‌شود که می‌تواند ریتم الکتریکی قلب را متوقف کند.',
    clueEn: 'Coronal cutaway active: failure of this organ retains potassium, threatening cardiac electrical rhythm.',
    options: [
      { id: 'lungs', labelFa: 'ریه‌ها (تبادل گازی)', labelEn: 'Lungs (Gas Exchange)' },
      { id: 'kidneys', labelFa: 'کلیه‌ها (فیلتراسیون الکترولیت)', labelEn: 'Kidneys (Electrolyte Filtration)' },
      { id: 'spine', labelFa: 'ستون فقرات (حفاظت نخاع)', labelEn: 'Spine (Cord Protection)' },
    ],
    correctOptionId: 'kidneys',
    explanationFa: 'کلیه‌ها تنظیم‌کننده اصلی دفع پتاسیم و تعادل آب هستند؛ هایپرکالمی یکی از خطرناک‌ترین دومینوهای کلیوی-قلبی است.',
    explanationEn: 'Kidneys govern potassium excretion; hyperkalemia is a classic renal-to-cardiac domino emergency.',
  },
  {
    id: 'mc_alveoli_ph',
    layerId: 'layer_respiratory',
    organTarget: 'lungs',
    cutawayPreset: 'coronal',
    preferXray: true,
    clueFa: 'در این لایه، میلیون‌ها حبابک با تنظیم سرعت دفع دی‌اکسید کربن، ظرف چند دقیقه pH خون را از اسیدوز نجات می‌دهند.',
    clueEn: 'Millions of alveoli here adjust CO2 clearance within minutes to rescue blood pH from acidosis.',
    options: [
      { id: 'liver', labelFa: 'کبد (سم‌زدایی دارویی)', labelEn: 'Liver (Drug Detox)' },
      { id: 'lungs', labelFa: 'ریه‌ها و حبابک‌ها', labelEn: 'Lungs & Alveoli' },
      { id: 'muscles', labelFa: 'عضلات اسکلتی', labelEn: 'Skeletal Muscles' },
    ],
    correctOptionId: 'lungs',
    explanationFa: 'تهویه ریوی سریع‌ترین خط دفاعی بدن برای دفع CO2 و جبران اسیدوز متابولیک است.',
    explanationEn: 'Pulmonary ventilation is the body’s fastest defense for clearing CO2 and buffering metabolic acidosis.',
  },
  {
    id: 'mc_liver_ammonia',
    layerId: 'layer_hepatobiliary',
    organTarget: 'liver',
    cutawayPreset: 'axial',
    preferXray: false,
    clueFa: 'برش عرضی (Axial) روی این آزمایشگاه شیمیایی متمرکز است: نارسایی آن باعث تجمع آمونیاک و گیجی مغزی می‌شود.',
    clueEn: 'Axial cutaway targets this chemical lab: its failure allows ammonia to build up and trigger brain confusion.',
    options: [
      { id: 'liver', labelFa: 'کبد (چرخه اوره و انعقاد)', labelEn: 'Liver (Urea Cycle & Clotting)' },
      { id: 'trachea', labelFa: 'نای و حنجره', labelEn: 'Trachea & Larynx' },
      { id: 'skeleton', labelFa: 'مغز استخوان', labelEn: 'Bone Marrow' },
    ],
    correctOptionId: 'liver',
    explanationFa: 'کبد آمونیاک سمی را در چرخه اوره خنثی می‌کند و فاکتورهای انعقادی حیاتی می‌سازد.',
    explanationEn: 'The liver neutralizes toxic ammonia via the urea cycle and synthesizes vital clotting factors.',
  },
  {
    id: 'mc_autonomic_vagus',
    layerId: 'layer_neurovascular',
    organTarget: 'nerves',
    cutawayPreset: 'coronal',
    preferXray: true,
    clueFa: 'این شبکه در حالت آرامش (تنفس عمیق) ضربان قلب را کم می‌کند و در خطر ناگهانی آدرنالین و آماده‌باش را فعال می‌سازد.',
    clueEn: 'This network slows heart rate during calm breathing and triggers adrenaline readiness during sudden threat.',
    options: [
      { id: 'nerves', labelFa: 'اعصاب خودکار (سمپاتیک و پاراسمپاتیک)', labelEn: 'Autonomic Nerves (Sympathetic/Parasympathetic)' },
      { id: 'dermis', labelFa: 'لایه درم پوست', labelEn: 'Dermal Skin Layer' },
      { id: 'stomach', labelFa: 'دیواره معده', labelEn: 'Gastric Wall' },
    ],
    correctOptionId: 'nerves',
    explanationFa: 'توازن عصب واگ (پاراسمپاتیک) و سمپاتیک اساس تنظیم لحظه‌ای ضربان قلب، تنفس و آرامش در زیست‌شهر است.',
    explanationEn: 'Vagal parasympathetic and sympathetic balance governs real-time heart rate, breathing, and calm.',
  },
  {
    id: 'mc_spine_disc',
    layerId: 'layer_joints',
    organTarget: 'spine',
    cutawayPreset: 'sagittal',
    preferXray: true,
    clueFa: 'نمای ساژیتال (جانبی) فعال شده: خم کردن ۶۰ درجه سر به سمت موبایل فشار روی دیسک‌های این بخش را تا ۲۷ کیلوگرم بالا می‌برد.',
    clueEn: 'Sagittal cutaway active: tilting the head 60° toward a phone boosts disc load here to ~27 kg.',
    options: [
      { id: 'spine', labelFa: 'ستون فقرات و دیسک‌های بین‌مهره‌ای', labelEn: 'Spine & Intervertebral Discs' },
      { id: 'endocrine', labelFa: 'غده تیروئید', labelEn: 'Thyroid Gland' },
      { id: 'immune', labelFa: 'گره‌های لنفاوی', labelEn: 'Lymph Nodes' },
    ],
    correctOptionId: 'spine',
    explanationFa: 'تنظیم ارگونومی گردن و ستون فقرات یکی از کاربردی‌ترین مهارت‌های روزمره برای پیشگیری از دیسک و سردرد است.',
    explanationEn: 'Protecting cervical and lumbar alignment is a core everyday skill to prevent disc strain.',
  },
];

export function computeMasteryRank(solvedCount: number, totalCount: number): {
  pct: number;
  titleFa: string;
  titleEn: string;
} {
  const safeTotal = Math.max(1, totalCount);
  const pct = Math.min(100, Math.round((solvedCount / safeTotal) * 100));
  if (pct >= 100) {
    return { pct, titleFa: 'استاد بزرگ کالبدشناسی سه‌بعدی', titleEn: 'Grand Master of 3D Anatomy' };
  }
  if (pct >= 65) {
    return { pct, titleFa: 'کاوشگر ارشد ۱۵ لایه بدن', titleEn: 'Senior 15-Layer Explorer' };
  }
  if (pct >= 30) {
    return { pct, titleFa: 'کارآموز دقیق زیست‌شهر', titleEn: 'BioPolis Precision Trainee' };
  }
  return { pct, titleFa: 'تازه‌وارد اتاق تشریح سه‌بعدی', titleEn: '3D Anatomy Initiate' };
}
