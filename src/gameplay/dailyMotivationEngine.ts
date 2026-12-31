import type { BioSkinId } from './v2ExpansionStore';

/**
 * Phase 116: Daily Motivation Engine, Non-P2W Skins & "Science Behind This Stage"
 */

export interface DailyMicroQuest {
  id: string;
  titleFa: string;
  titleEn: string;
  rewardPoints: number;
  targetModal: 'spotlight' | 'konkoor' | 'story';
}

export const DAILY_MICRO_QUESTS: readonly DailyMicroQuest[] = [
  {
    id: 'quest_cutaway',
    titleFa: 'یک برش مقطعی سه‌بعدی (Axial / Sagittal / Coronal) امتحان کن',
    titleEn: 'Try a live 3D Cross-Section Cutaway slice',
    rewardPoints: 50,
    targetModal: 'spotlight',
  },
  {
    id: 'quest_konkoor',
    titleFa: 'یک چالش ترکیبی در لیگ زیست کنکور حل کن',
    titleEn: 'Solve a cross-topic challenge in the Biology League',
    rewardPoints: 75,
    targetModal: 'konkoor',
  },
  {
    id: 'quest_story',
    titleFa: 'یک پرده از داستان «یک روز در زیست‌شهر» را کامل کن',
    titleEn: 'Complete an act in "A Day in BioPolis" Story Mode',
    rewardPoints: 60,
    targetModal: 'story',
  },
];

export interface BioSkinSpec {
  id: BioSkinId;
  nameFa: string;
  nameEn: string;
  unlockHintFa: string;
  unlockHintEn: string;
  accentHex: string;
}

export const BIO_SKINS: readonly BioSkinSpec[] = [
  {
    id: 'medical_glass',
    nameFa: 'شیشه پزشکی کلاسیک (پیش‌فرض)',
    nameEn: 'Classic Medical Glass',
    unlockHintFa: 'باز از ابتدا',
    unlockHintEn: 'Unlocked by default',
    accentHex: '#22d3ee',
  },
  {
    id: 'emerald_vital',
    nameFa: 'نبض زمردی کاوشگر',
    nameEn: 'Emerald Vital Explorer',
    unlockHintFa: 'بازدید از ۳ نمای کانونی آناتومی (فاز ۱۱۰)',
    unlockHintEn: 'Visit 3 Regional Anatomy Spotlights',
    accentHex: '#10b981',
  },
  {
    id: 'golden_immune',
    nameFa: 'گلبول سفید طلایی نخبه',
    nameEn: 'Golden Immune Champion',
    unlockHintFa: 'کسب امتیاز ۳۰۰+ در لیگ زیست کنکور',
    unlockHintEn: 'Score 300+ in the Biology League',
    accentHex: '#f59e0b',
  },
  {
    id: 'calm_pastel',
    nameFa: 'هاله آرامش حسی',
    nameEn: 'Sensory Calm Aura',
    unlockHintFa: 'تکمیل ۳ چرخه تنفس در دنیای آرام اوتیسم',
    unlockHintEn: 'Complete 3 breathing cycles in Autism Calm World',
    accentHex: '#38bdf8',
  },
];

export interface ScienceReferenceItem {
  id: string;
  stageFa: string;
  stageEn: string;
  sourceFa: string;
  sourceEn: string;
  conceptFa: string;
  conceptEn: string;
}

export const SCIENCE_BEHIND_STAGES: readonly ScienceReferenceItem[] = [
  {
    id: 'sci_cardio',
    stageFa: 'برش قلب، ECG و اورژانس ۱۱۵',
    stageEn: 'Heart Cutaway, ECG & 115 EMS',
    sourceFa: 'زیست دهم (فصل ۴) + فیزیولوژی گایتون (فصول ۹ تا ۱۱) + پروتکل AHA/115',
    sourceEn: 'Guyton & Hall Ch. 9–11 + AHA ACLS / 115 EMS Protocol',
    conceptFa: 'هماهنگی گره سینوسی-دهلیزی، چرخه قلبی و رابطه مستقیم برون‌ده قلب با پرفیوژن مغز.',
    conceptEn: 'SA-node pacemaking, cardiac cycle valves, and cerebral perfusion coupling.',
  },
  {
    id: 'sci_resp',
    stageFa: 'آلوئول، سورفاکتانت و تنفس آرام',
    stageEn: 'Alveoli, Surfactant & Calm Breathing',
    sourceFa: 'زیست دهم (فصل ۳) + فیزیولوژی گایتون (فصول ۳۸ تا ۴۱)',
    sourceEn: 'Guyton & Hall Ch. 38–41 (Pulmonary Ventilation & Gas Exchange)',
    conceptFa: 'قانون لاپلاس در حبابک‌ها و اثر تنفس عمیق منظم بر فعال‌سازی عصب واگ و آرامش ضربان قلب.',
    conceptEn: 'Laplace alveolar stability and vagal parasympathetic calming via paced breathing.',
  },
  {
    id: 'sci_neuro',
    stageFa: 'سیناپس، پتانسیل عمل و خواب شبانه',
    stageEn: 'Synapse, Action Potential & Deep Sleep',
    sourceFa: 'زیست یازدهم (فصل ۱) + فیزیولوژی گایتون (فصول ۵ و ۴۶)',
    sourceEn: 'Guyton & Hall Ch. 5 & 46 (Membrane Potentials & Synapses)',
    conceptFa: 'دپلاریزاسیون کانال‌های سدیمی، هدایت جهشی میلین و تثبیت سیناپسی حافظه در خواب.',
    conceptEn: 'Voltage-gated Na⁺ depolarization, saltatory conduction, and sleep memory consolidation.',
  },
  {
    id: 'sci_immune',
    stageFa: 'قهرمانان سلولی و سندباکس پاتوژن',
    stageEn: 'Cellular Heroes & Pathogen Sandbox',
    sourceFa: 'زیست یازدهم (فصل ۵) + فیزیولوژی گایتون (فصل ۳۴)',
    sourceEn: 'Guyton & Hall Ch. 34 (Resistance of the Body to Infection)',
    conceptFa: 'کموتاکسی نوتروفیل‌ها، فاگوسیتوز خط مقدم و مهار اثر دومینویی سپسیس با درمان به‌موقع.',
    conceptEn: 'Neutrophil chemotaxis, front-line phagocytosis, and early sepsis bundle control.',
  },
];
