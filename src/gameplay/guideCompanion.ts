/**
 * Pure TypeScript Dialogue Engine & Context Script Library for
 * Neutro (نوترو) — the Smart Guide White Blood Cell Companion.
 *
 * Phase 69: Expressive Context-Aware Companion Character delivering
 * crisp, witty, textbook-accurate 1-sentence bilingual micro-dialogues
 * live during Hero Missions & Boss Fights.
 */

export type CompanionMood = 'cheerful' | 'alert' | 'proud' | 'science';

export type CompanionEventId =
  | 'start_free_roam'
  | 'start_oxygen'
  | 'start_immune'
  | 'start_platelet'
  | 'start_wave'
  | 'start_boss_thrombus'
  | 'start_boss_plaque'
  | 'start_boss_cytokine'
  | 'oxygen_valves'
  | 'oxygen_delivery'
  | 'immune_virus_wave'
  | 'platelet_weave'
  | 'wave_armored'
  | 'boss_vulnerable'
  | 'boss_storm_surge'
  | 'low_health_warning'
  | 'victory_cheer'
  | 'idle_science_tip';

export interface CompanionDialogue {
  id: string;
  mood: CompanionMood;
  textFa: string;
  textEn: string;
  tipTagFa?: string;
  tipTagEn?: string;
}

export const IDLE_SCIENCE_TIPS_COUNT = 8;

export const IDLE_SCIENCE_TIPS: readonly CompanionDialogue[] = [
  {
    id: 'tip_hemoglobin',
    mood: 'science',
    tipTagFa: 'ظرفیت خارق‌العاده هموگلوبین',
    tipTagEn: 'Hemoglobin Capacity',
    textFa:
      'هر گلبول قرمز حدود ۲۷۰ میلیون مولکول هموگلوبین داره که هر کدوم ۴ اکسیژن حمل می‌کنن—یعنی بیش از یک میلیارد مولکول O₂ در یک سلول!',
    textEn:
      'Each red blood cell packs ~270 million hemoglobin molecules carrying 4 O₂ each—over a billion oxygen molecules per cell!',
  },
  {
    id: 'tip_alveoli_area',
    mood: 'science',
    tipTagFa: 'سطح تنفسی ریه‌ها',
    tipTagEn: 'Alveolar Surface Area',
    textFa:
      'مساحت کل کیسه‌های هوایی (آلوئول‌های) ریه حدود ۷۰ مترمربعه—به اندازه یک زمین کامل بدمینتون برای تبادل گازها!',
    textEn:
      'The total surface area of your lung alveoli is ~70 m²—about the size of an entire badminton court for gas exchange!',
  },
  {
    id: 'tip_vessel_length',
    mood: 'science',
    tipTagFa: 'طول شبکه عروقی',
    tipTagEn: 'Vascular Highway',
    textFa:
      'اگه همه رگ‌های خونی بدنت رو به هم وصل کنی، ۱۰۰ هزار کیلومتر میشن—دو و نیم بار دور کل کره زمین!',
    textEn:
      'If laid end to end, your blood vessels would span 100,000 km—wrapping around Earth 2.5 times!',
  },
  {
    id: 'tip_neutrophil_nets',
    mood: 'cheerful',
    tipTagFa: 'دام‌های تور نوتروفیل (NETs)',
    tipTagEn: 'Neutrophil Traps (NETs)',
    textFa:
      'نوتروفیل‌ها در لحظات اضطراری تورهای دامی از جنس DNA خود پرتاب می‌کنن تا باکتری‌ها رو بدون فرار گیر بندازن!',
    textEn:
      'In emergencies, neutrophils cast extracellular traps (NETs) made of their own DNA to ensnare microbes!',
  },
  {
    id: 'tip_platelet_lifespan',
    mood: 'science',
    tipTagFa: 'راز طول عمر پلاکت',
    tipTagEn: 'Platelet Lifespan',
    textFa:
      'پلاکت‌ها در واقع تکه‌های سلول مگاکاریوسیت مغز استخوان هستن و عمرشون در خون فقط بین ۸ تا ۱۰ روزه!',
    textEn:
      'Platelets are cell fragments pinched off bone marrow megakaryocytes, living fast for just 8 to 10 days!',
  },
  {
    id: 'tip_liver_detox',
    mood: 'proud',
    tipTagFa: 'پالایشگاه زیستی کبد',
    tipTagEn: 'Hepatic Detox',
    textFa:
      'کبد بیش از ۵۰۰ وظیفه بیوشیمیایی حیاتی داره و در هر دقیقه ۱.۵ لیتر خون رو با لوبول‌های هپاتیک پاکسازی می‌کنه!',
    textEn:
      'Your liver runs over 500 vital biochemical jobs and filters 1.5 liters of blood every single minute!',
  },
  {
    id: 'tip_nerve_speed',
    mood: 'science',
    tipTagFa: 'سرعت پتانسیل عمل',
    tipTagEn: 'Action Potential Speed',
    textFa:
      'پیام‌های عصبی در تارهای میلین‌دار با سرعت خارق‌العاده ۱۲۰ متر بر ثانیه (بیش از ۴۳۰ کیلومتر در ساعت) حرکت می‌کنن!',
    textEn:
      'Nerve impulses sprint along myelinated axons at up to 120 m/s—that is over 430 km/h!',
  },
  {
    id: 'tip_hdl_scavenger',
    mood: 'proud',
    tipTagFa: 'رفتگر طلایی HDL',
    tipTagEn: 'HDL Scavenger Role',
    textFa:
      'لیپوپروتئین HDL مثل رفتگر عروق عمل می‌کنه؛ چربی‌های رسوب‌کرده در دیواره رو برمی‌داره و برای دفع به کبد می‌بره!',
    textEn:
      'HDL cholesterol acts as the vascular scavenger—reversing cholesterol buildup and hauling it to the liver!',
  },
];

export const STATIC_COMPANION_DIALOGUES: Record<
  Exclude<CompanionEventId, 'idle_science_tip'>,
  CompanionDialogue
> = {
  start_free_roam: {
    id: 'start_free_roam',
    mood: 'cheerful',
    textFa:
      'به جریان خون خوش اومدی! با آنالوگ مجازی شناوری کن یا یکی از مأموریت‌های بالا رو انتخاب کن!',
    textEn:
      'Welcome to the bloodstream! Glide with the virtual stick or pick a mission above!',
  },
  start_oxygen: {
    id: 'start_oxygen',
    mood: 'cheerful',
    textFa:
      'بدو پیک اکسیژن! مغز بدون O₂ حتی ۶ ثانیه هم حوصله صبر کردن نداره!',
    textEn:
      'Move it, Oxygen Courier! The brain gets grumpy fast without fresh O₂!',
  },
  oxygen_valves: {
    id: 'oxygen_valves',
    mood: 'alert',
    textFa:
      'دریچه‌های قلب دقیقاً روی ریتم تپش باز و بسته میشن—توربو رو درست لحظه باز شدن بزن!',
    textEn:
      'Heart valves open right on the beat—time your Flow Boost as the leaflets part!',
  },
  oxygen_delivery: {
    id: 'oxygen_delivery',
    mood: 'proud',
    textFa:
      'رسیدیم به مویرگ‌های هدف! اکسیژن‌های پرانرژی رو به سلول‌های گرسنه تحویل بده!',
    textEn:
      'Target capillaries reached! Deliver those high-energy O₂ packages to hungry cells!',
  },
  start_immune: {
    id: 'start_immune',
    mood: 'alert',
    textFa:
      'بوی سیگنال شیمیایی باکتری میاد! فلش کموتاکسی رو دنبال کن و ببلعشون!',
    textEn:
      'I smell bacterial alarm signals! Follow the chemotaxis arrow and engulf them!',
  },
  immune_virus_wave: {
    id: 'immune_virus_wave',
    mood: 'alert',
    textFa:
      'موج ویروس‌ها سر رسید! سرعتشون بالاتره، با فاگوسیتوز سریع قبل از نفوذ به بافت شکارشون کن!',
    textEn:
      'Virus wave incoming! They move faster—engulf them swiftly before they invade host tissue!',
  },
  start_platelet: {
    id: 'start_platelet',
    mood: 'alert',
    textFa:
      'آژیر خونریزی فعال شد! سریع به سمت پارگی بشتاب تا حجم خون افت نکنه!',
    textEn:
      'Hemorrhage alert! Rush to the breach before blood volume drops too low!',
  },
  platelet_weave: {
    id: 'platelet_weave',
    mood: 'science',
    textFa:
      'پارگی رگ پیدا شد! رشته‌های طلایی فیبرین رو بباف تا گلبول‌های قرمز فرار نکنن!',
    textEn:
      'Vessel breach spotted! Weave golden fibrin strands to trap those escaping RBCs!',
  },
  start_wave: {
    id: 'start_wave',
    mood: 'alert',
    textFa:
      'عفونت تنفسی آغاز شد! ۴ موج پاتوژن در راهند؛ سد ایمنی رو محکم نگه دار!',
    textEn:
      'Respiratory invasion underway! 4 waves of pathogens ahead—hold the immune barrier!',
  },
  wave_armored: {
    id: 'wave_armored',
    mood: 'alert',
    textFa:
      'حواست باشه! این باکتری‌ها کپسول زرهی دارن—ضربه اول زره رو می‌شکنه، ضربه دوم کارشون تمومه!',
    textEn:
      'Watch out! Encapsulated bacteria need two hits—crack the capsule first, then engulf!',
  },
  start_boss_thrombus: {
    id: 'start_boss_thrombus',
    mood: 'alert',
    textFa:
      'لخته خونی مسیر رو بسته! با گوی‌های پلاسمین (tPA) شبکه فیبرینی رو حل کن!',
    textEn:
      'Thrombus clot is blocking the vessel! Use Plasmin (tPA) nodes to dissolve fibrin mesh!',
  },
  start_boss_plaque: {
    id: 'start_boss_plaque',
    mood: 'alert',
    textFa:
      'دیواره رگ پر از رسوب چربیه! گوی‌های سبز HDL رو جمع کن تا پلاک ذوب بشه!',
    textEn:
      'Vessel wall clogged with fatty deposits! Collect green HDL orbs to melt the plaque!',
  },
  start_boss_cytokine: {
    id: 'start_boss_cytokine',
    mood: 'alert',
    textFa:
      'هشدار طوفان سیتوکینی! مراقب موج التهاب باش و اول گوی آرام‌بخش IL-10 رو فعال کن!',
    textEn:
      'Cytokine Storm warning! Beware inflammation surges and trigger calming IL-10 first!',
  },
  boss_vulnerable: {
    id: 'boss_vulnerable',
    mood: 'proud',
    textFa:
      'آفرین! سپر بیولوژیک شکست—الان وقت ضربه به هسته‌ست!',
    textEn:
      'Nice work! Biological shield down—strike the core while it is vulnerable!',
  },
  boss_storm_surge: {
    id: 'boss_storm_surge',
    mood: 'alert',
    textFa:
      'الان حمله نکن! در اوج طوفان سیتوکینی، حمله کردن التهاب رو بیشتر می‌کنه—اول گوی آبی IL-10 رو بگیر!',
    textEn:
      'Hold fire! Striking during Cytokine Surge fuels inflammation—grab the calming IL-10 orb first!',
  },
  low_health_warning: {
    id: 'low_health_warning',
    mood: 'alert',
    textFa:
      'وضعیت بحرانی شد! سلامت بافت زیر ۴۰ درصده، فوری اهداف نزدیک رو مهار کن!',
    textEn:
      'Critical condition! Vital health dropped below 40%—intercept immediate threats now!',
  },
  victory_cheer: {
    id: 'victory_cheer',
    mood: 'proud',
    textFa:
      'محشره! هموستاز زیستی حفظ شد و بافت نجات پیدا کرد—افتخار جامعه سلولی هستی!',
    textEn:
      'Brilliant! Homeostasis restored and tissue saved—you are the pride of the cellular realm!',
  },
};

/**
 * Returns a crisp bilingual dialogue for a specific live gameplay event.
 */
export function getCompanionDialogue(
  eventId: CompanionEventId,
  tipIndex = 0,
): CompanionDialogue {
  if (eventId === 'idle_science_tip') {
    const safeIndex =
      ((tipIndex % IDLE_SCIENCE_TIPS_COUNT) + IDLE_SCIENCE_TIPS_COUNT) %
      IDLE_SCIENCE_TIPS_COUNT;
    return IDLE_SCIENCE_TIPS[safeIndex];
  }
  return STATIC_COMPANION_DIALOGUES[eventId];
}
