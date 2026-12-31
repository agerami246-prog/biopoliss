import type { SystemId } from '../scene/systemRegistry';
import type { VisualJuicePulseType } from './v2ExpansionStore';

/**
 * Phase 113: "A Day in BioPolis" Story Mode & Cellular Dialogues
 * Connects all 11 organ systems across 5 lively 24-hour acts with humorous,
 * punchy scientific banter between RBC, Neutrophil, and Platelet.
 */

export interface StoryDialogueLine {
  speaker: 'rbc' | 'neutrophil' | 'platelet';
  textFa: string;
  textEn: string;
}

export interface StoryAct {
  id: string;
  timeLabel: string;
  titleFa: string;
  titleEn: string;
  anatomyId: string;
  systemId: SystemId;
  scale: 'macro' | 'meso' | 'micro';
  pulseType: VisualJuicePulseType;
  dialogues: readonly StoryDialogueLine[];
  takeawayFa: string;
  takeawayEn: string;
}

export const DAY_IN_BIOPOLIS_ACTS: readonly StoryAct[] = [
  {
    id: 'act_01_wakeup',
    timeLabel: '07:00',
    titleFa: 'بیدارباش صبحگاهی و موج کورتیزول',
    titleEn: '07:00 Morning Wake-Up & Cortisol Surge',
    anatomyId: 'pituitary',
    systemId: 'endocrine',
    scale: 'macro',
    pulseType: 'neural',
    dialogues: [
      {
        speaker: 'rbc',
        textFa: 'هی بچه‌ها! ساعت ۷ شد؛ هیپوفیز فرمان کورتیزول داد، موتور متابولیسم روشنه!',
        textEn: 'Rise and shine! Pituitary fired the cortisol wave—metabolism is spinning up!',
      },
      {
        speaker: 'neutrophil',
        textFa: 'گشت صبحگاهی منم شروع شد. تا این لحظه هیچ ویروس متجاوزی تو مسیر دیده نشده.',
        textEn: 'Morning patrol active. All vessels clear of viral intruders so far.',
      },
    ],
    takeawayFa: 'محور هیپوتالاموس-هیپوفیز-آدرنال با نور صبح، هوشیاری و قند خون را برای شروع روز بالا می‌برد.',
    takeawayEn: 'Morning light activates the HPA axis, boosting alertness and glucose availability.',
  },
  {
    id: 'act_02_sprint',
    timeLabel: '09:30',
    titleFa: 'دویدن سریع و جهش اکسیژن‌رسانی',
    titleEn: '09:30 Sprint & Oxygen Turbo Surge',
    anatomyId: 'heart',
    systemId: 'circulatory',
    scale: 'meso',
    pulseType: 'oxygen',
    dialogues: [
      {
        speaker: 'rbc',
        textFa: 'وای! ضربان رفت روی ۱۴۵! دو برابر سریع‌تر باید اکسیژن برسونیم به ماهیچه‌ها!',
        textEn: 'Whoa! Heart rate hit 145—double-time oxygen delivery to the leg muscles!',
      },
      {
        speaker: 'platelet',
        textFa: 'کمربندتون رو ببندید، فشار جریان تو آئورت مثل ترن هوایی شده!',
        textEn: 'Buckle up—aortic flow velocity feels like a roller coaster right now!',
      },
    ],
    takeawayFa: 'ورزش هم‌زمان برون‌ده قلب، تهویه ریه‌ها و گشادشدن رگ‌های عضلانی را هماهنگ می‌کند.',
    takeawayEn: 'Exercise synchronizes cardiac output, alveolar ventilation, and muscle vasodilation.',
  },
  {
    id: 'act_03_lunch',
    timeLabel: '13:00',
    titleFa: 'ناهار و موج هوشمند انسولین',
    titleEn: '13:00 Lunch & Smart Insulin Wave',
    anatomyId: 'hepatic_lobule',
    systemId: 'digestive',
    scale: 'micro',
    pulseType: 'heal',
    dialogues: [
      {
        speaker: 'rbc',
        textFa: 'بوی گلوکز تازه از ورید باب میاد! لوزالمعده کلیدهای انسولین رو پخش کرد.',
        textEn: 'Fresh glucose arriving via the portal vein! Pancreas just released insulin keys.',
      },
      {
        speaker: 'platelet',
        textFa: 'کبد مثل یه انبار هوشمند داره اضافه‌ها رو به‌صورت گلیکوژن قفل می‌کنه.',
        textEn: 'The liver is storing the surplus neatly as glycogen for later energy.',
      },
    ],
    takeawayFa: 'دستگاه گوارش، پانکراس و کبد قند خون را بدون نوسان خطرناک به انرژی پایدار تبدیل می‌کنند.',
    takeawayEn: 'Gut, pancreas, and liver convert meals into steady energy without glucose spikes.',
  },
  {
    id: 'act_04_virus',
    timeLabel: '17:00',
    titleFa: 'شبیخون ویروسی و دفاع خط مقدم',
    titleEn: '17:00 Viral Ambush & Front-Line Defense',
    anatomyId: 'bacteria_pathogen',
    systemId: 'lymphatic',
    scale: 'micro',
    pulseType: 'shock',
    dialogues: [
      {
        speaker: 'neutrophil',
        textFa: 'آژیر سیتوکینی! یه دسته مهاجم از راه تنفس وارد شدن — نوبت فاگوسیتوز من رسید!',
        textEn: 'Cytokine alert! Pathogens breached the airway—time for front-line phagocytosis!',
      },
      {
        speaker: 'platelet',
        textFa: 'منم کنار دیواره رگ آماده‌ام تا هر خراش کوچیکی رو در چند ثانیه ببندم.',
        textEn: 'I am standing by the vessel wall to seal any micro-breach in seconds.',
      },
    ],
    takeawayFa: 'پاسخ ایمنی ذاتی در دقیقه‌های اول مهاجم را مهار می‌کند و پیام را به گره‌های لنفی می‌رساند.',
    takeawayEn: 'Innate immunity contains invaders immediately while priming adaptive lymph nodes.',
  },
  {
    id: 'act_05_sleep',
    timeLabel: '23:00',
    titleFa: 'خواب عمیق و بازسازی شبانه مغز',
    titleEn: '23:00 Deep Sleep & Synaptic Repair',
    anatomyId: 'synapse_neurotransmitters',
    systemId: 'nervous',
    scale: 'micro',
    pulseType: 'heal',
    dialogues: [
      {
        speaker: 'rbc',
        textFa: 'ضربان برگشت روی ۵۸. نوبت پاکسازی مغز و تثبیت چیزهایی که امروز یاد گرفتیم!',
        textEn: 'Heart rate settled to 58. Time for brain cleanup and locking in today’s memories!',
      },
      {
        speaker: 'neutrophil',
        textFa: 'شیفت شب آرومه. فردا با انرژی کامل دوباره برمی‌گردیم زیست‌شهر!',
        textEn: 'Night shift is peaceful. See you tomorrow with full energy in BioPolis!',
      },
    ],
    takeawayFa: 'خواب عمیق حافظه را در سیناپس‌ها تثبیت می‌کند و هورمون رشد بافت‌ها را ترمیم می‌کند.',
    takeawayEn: 'Deep sleep consolidates synaptic memory and triggers nocturnal tissue repair.',
  },
];
