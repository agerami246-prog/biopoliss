export interface NeurotransmitterNode {
  id: 'dopamine' | 'acetylcholine' | 'gaba' | 'cortisol';
  organTarget: string;
  nameFa: string;
  nameEn: string;
  roleFa: string;
  roleEn: string;
  boostActionFa: string;
  boostActionEn: string;
  colorHex: string;
  toneHz: number;
}

export interface StudyProtocolCard {
  id: string;
  titleFa: string;
  titleEn: string;
  cadenceFa: string;
  cadenceEn: string;
  neuroscienceFa: string;
  neuroscienceEn: string;
}

export const NEUROTRANSMITTER_NODES: readonly NeurotransmitterNode[] = [
  {
    id: 'dopamine',
    organTarget: 'brain',
    nameFa: 'دوپامین (انگیزه و پاداش)',
    nameEn: 'Dopamine (Drive & Motivation)',
    roleFa: 'موتور شروع کار، پیش‌بینی پاداش و پایداری در مسیر یادگیری',
    roleEn: 'Drives initiation, reward prediction, and sustained effort',
    boostActionFa: 'تقسیم هدف بزرگ به قدم‌های ۱۰ دقیقه‌ای قابل تیک زدن',
    boostActionEn: 'Break big goals into 10-minute completable milestones',
    colorHex: '#f59e0b',
    toneHz: 440,
  },
  {
    id: 'acetylcholine',
    organTarget: 'brain',
    nameFa: 'استیل‌کولین (نورافکن تمرکز)',
    nameEn: 'Acetylcholine (Focus Spotlight)',
    roleFa: 'برچسب‌گذاری سیناپس‌های فعال برای تثبیت یادگیری و نوروپلاستیسیتی',
    roleEn: 'Tags active synapses for neuroplasticity and sharp focus',
    boostActionFa: 'تک‌تک انجام دادن کارها بدون جابه‌جایی سریع بین اعلان‌ها',
    boostActionEn: 'Single-tasking with phone notifications silenced',
    colorHex: '#38bdf8',
    toneHz: 523.25,
  },
  {
    id: 'gaba',
    organTarget: 'nerves',
    nameFa: 'گابا (ترمز آرامش عصبی)',
    nameEn: 'GABA (Neural Calm Brake)',
    roleFa: 'مهار شلوغی ذهنی و اضطراب برای دسترسی به حافظه بلندمدت',
    roleEn: 'Quiets neural noise and anxiety to unlock recall',
    boostActionFa: 'بازدم طولانی‌تر از دم (۴ ثانیه دم، ۶ ثانیه بازدم)',
    boostActionEn: 'Extended exhale breathing (4s inhale, 6s exhale)',
    colorHex: '#34d399',
    toneHz: 587.33,
  },
  {
    id: 'cortisol',
    organTarget: 'endocrine',
    nameFa: 'کورتیزول متعادل (هوشیاری بهینه)',
    nameEn: 'Balanced Cortisol (Optimal Alertness)',
    roleFa: 'در حد متعادل هوشیاری می‌دهد اما در استرس مزمن هیپوکامپ را تضعیف می‌کند',
    roleEn: 'Supports morning alertness, but chronic excess impairs the hippocampus',
    boostActionFa: 'استراحت ۵ دقیقه‌ای بدون اسکرول بعد از هر بلوک مطالعه',
    boostActionEn: '5-minute screen-free rest breaks between focus blocks',
    colorHex: '#c084fc',
    toneHz: 659.25,
  },
];

export const STUDY_PROTOCOLS: readonly StudyProtocolCard[] = [
  {
    id: 'proto_active_recall',
    titleFa: 'بازیابی فعال (Active Recall)',
    titleEn: 'Active Recall Testing',
    cadenceFa: 'بستن کتاب و توضیح مفهوم با زبان خودت در ۲ دقیقه',
    cadenceEn: 'Close the book and explain the concept from memory in 2 min',
    neuroscienceFa: 'تلاش مغز برای بیرون کشیدن اطلاعات، مسیر سیناپسی هیپوکامپ به قشر مغز را ۲ تا ۳ برابر قوی‌تر از روخوانی می‌کند.',
    neuroscienceEn: 'Retrieving from memory strengthens hippocampal-cortical synapses 2–3x more than rereading.',
  },
  {
    id: 'proto_spaced_rep',
    titleFa: 'مرور با فاصله زمانی (Spaced Repetition)',
    titleEn: 'Spaced Repetition Intervals',
    cadenceFa: 'مرور در روز ۱ ← روز ۳ ← روز ۷ ← روز ۲۱',
    cadenceEn: 'Review on Day 1 → Day 3 → Day 7 → Day 21',
    neuroscienceFa: 'مرور درست پیش از نقطه فراموشی (منحنی ابینگهاوس) حافظه را به لایه ماندگار منتقل می‌کند.',
    neuroscienceEn: 'Reviewing right before the Ebbinghaus forgetting dip locks concepts into long-term memory.',
  },
  {
    id: 'proto_sleep_consolidate',
    titleFa: 'تثبیت شبانه در خواب (Sleep Consolidation)',
    titleEn: 'Overnight Sleep Consolidation',
    cadenceFa: 'مرور ۱۰ دقیقه‌ای نکات کلیدی ۱ ساعت قبل از خواب + ۷.۵ ساعت خواب',
    cadenceEn: '10-min key recap 1 hour before bed + 7.5h sleep',
    neuroscienceFa: 'در خواب عمیق و REM، هیپوکامپ اطلاعات روز را با سرعت بالا در قشر مغز بازپخش و بایگانی می‌کند.',
    neuroscienceEn: 'During N3 and REM sleep, the hippocampus replays daytime learning into cortical storage.',
  },
];

export function generateSynapticSequence(length: number): number[] {
  const safeLen = Math.max(2, Math.min(10, Math.round(length)));
  const seq: number[] = [];
  for (let i = 0; i < safeLen; i++) {
    seq.push(Math.floor(Math.random() * 4));
  }
  return seq;
}
