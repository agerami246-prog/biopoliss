// Phase 198-201: LifeSync 24-Hour Whole-Body Circadian & Organ Domino Engine
// 100% procedural & offline — models 8 interconnected organs across a 24h cycle.

export interface LifeSyncInputs {
  sleepHours: number; // 4..10
  morningSunlightMin: number; // 0..60
  mealBalanceScore: number; // 20..100 (low-GI fiber + protein vs refined sugar)
  hydrationLiters: number; // 0.8..3.5
  eveningUnwindMin: number; // 0..60 (vagal breathing / screen-free wind-down)
}

export interface OrganSynergyNode {
  id: string;
  organTarget: string;
  labelFa: string;
  labelEn: string;
  score: number; // 0..100
  angleDeg: number; // position on 24h radial dial
  peakWindowFa: string;
  peakWindowEn: string;
  statusFa: string;
  statusEn: string;
  dominoLinkFa: string;
  dominoLinkEn: string;
  color: string;
}

export interface LifeSyncReport {
  overallVitality: number; // 0..100
  circadianAlignment: number; // 0..100
  autonomicReserve: number; // 0..100
  metabolicStability: number; // 0..100
  tierFa: string;
  tierEn: string;
  topDominoChainFa: string;
  topDominoChainEn: string;
  organs: OrganSynergyNode[];
}

export interface LifeSyncPreset {
  id: string;
  titleFa: string;
  titleEn: string;
  inputs: LifeSyncInputs;
}

export const LIFESYNC_PRESETS: readonly LifeSyncPreset[] = [
  {
    id: 'balanced_day',
    titleFa: 'روز طلایی زیست‌شهر',
    titleEn: 'BioPolis Golden Day',
    inputs: {
      sleepHours: 8,
      morningSunlightMin: 25,
      mealBalanceScore: 86,
      hydrationLiters: 2.4,
      eveningUnwindMin: 30,
    },
  },
  {
    id: 'exam_crunch',
    titleFa: 'شب امتحان و بی‌خوابی',
    titleEn: 'All-Nighter Exam Crunch',
    inputs: {
      sleepHours: 4.5,
      morningSunlightMin: 5,
      mealBalanceScore: 38,
      hydrationLiters: 1.1,
      eveningUnwindMin: 5,
    },
  },
  {
    id: 'desk_worker',
    titleFa: 'روز پرکار پشت میز',
    titleEn: 'Busy Desk Routine',
    inputs: {
      sleepHours: 6.5,
      morningSunlightMin: 10,
      mealBalanceScore: 62,
      hydrationLiters: 1.5,
      eveningUnwindMin: 12,
    },
  },
];

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function evaluateLifeSync24h(inputs: LifeSyncInputs): LifeSyncReport {
  const sleepScore = clamp(100 - Math.abs(inputs.sleepHours - 8) * 18, 20, 100);
  const lightScore = clamp(30 + (inputs.morningSunlightMin / 30) * 70, 30, 100);
  const mealScore = clamp(inputs.mealBalanceScore, 20, 100);
  const hydroScore = clamp(100 - Math.abs(inputs.hydrationLiters - 2.4) * 38, 25, 100);
  const unwindScore = clamp(28 + (inputs.eveningUnwindMin / 35) * 72, 28, 100);

  const brain = Math.round(sleepScore * 0.45 + lightScore * 0.25 + unwindScore * 0.3);
  const heart = Math.round(sleepScore * 0.3 + unwindScore * 0.35 + hydroScore * 0.2 + mealScore * 0.15);
  const lungs = Math.round(unwindScore * 0.45 + lightScore * 0.3 + hydroScore * 0.25);
  const gut = Math.round(mealScore * 0.55 + sleepScore * 0.2 + unwindScore * 0.25);
  const liver = Math.round(mealScore * 0.45 + sleepScore * 0.35 + hydroScore * 0.2);
  const kidneys = Math.round(hydroScore * 0.65 + mealScore * 0.2 + sleepScore * 0.15);
  const immune = Math.round(sleepScore * 0.4 + gut * 0.35 + unwindScore * 0.25);
  const endocrine = Math.round(lightScore * 0.4 + sleepScore * 0.35 + mealScore * 0.25);

  const statusText = (s: number): { fa: string; en: string } => {
    if (s >= 82) return { fa: 'هماهنگی عالی و ذخیره پایدار', en: 'Optimal harmony & strong reserve' };
    if (s >= 64) return { fa: 'پایدار ولی قابل ارتقا', en: 'Stable with room to optimize' };
    return { fa: 'زیر فشار تجمعی — نیازمند ترمیم', en: 'Under cumulative load — needs recovery' };
  };

  const organs: OrganSynergyNode[] = [
    {
      id: 'brain',
      organTarget: 'brain',
      labelFa: 'مغز و پاک‌سازی گلیمفاتیک',
      labelEn: 'Brain & Glymphatic',
      score: brain,
      angleDeg: 0,
      peakWindowFa: '۲۳:۰۰ تا ۰۵:۰۰',
      peakWindowEn: '23:00–05:00',
      statusFa: statusText(brain).fa,
      statusEn: statusText(brain).en,
      dominoLinkFa: 'خواب عمیق + آرام‌سازی شبانه ← تثبیت حافظه و کنترل کورتیزول صبحگاهی',
      dominoLinkEn: 'Deep sleep + evening unwind -> memory consolidation & morning cortisol control',
      color: '#a78bfa',
    },
    {
      id: 'endocrine',
      organTarget: 'endocrine',
      labelFa: 'غدد و ساعت بیولوژیک',
      labelEn: 'Endocrine & Clock',
      score: endocrine,
      angleDeg: 45,
      peakWindowFa: '۰۶:۳۰ تا ۰۹:۰۰',
      peakWindowEn: '06:30–09:00',
      statusFa: statusText(endocrine).fa,
      statusEn: statusText(endocrine).en,
      dominoLinkFa: 'نور صبحگاهی ← تنظیم هسته SCN ← ترشح دقیق ملاتونین ۱۴ ساعت بعد',
      dominoLinkEn: 'Morning light -> SCN clock sync -> timely melatonin release 14h later',
      color: '#f59e0b',
    },
    {
      id: 'heart',
      organTarget: 'heart',
      labelFa: 'قلب و تنوع ضربان (HRV)',
      labelEn: 'Heart & HRV',
      score: heart,
      angleDeg: 90,
      peakWindowFa: '۰۹:۰۰ تا ۱۲:۰۰',
      peakWindowEn: '09:00–12:00',
      statusFa: statusText(heart).fa,
      statusEn: statusText(heart).en,
      dominoLinkFa: 'تنفس واگال + هیدراتاسیون کافی ← کاهش فشار شبانه و ارتقای HRV',
      dominoLinkEn: 'Vagal breathing + hydration -> nocturnal BP dip & higher HRV',
      color: '#fb7185',
    },
    {
      id: 'lungs',
      organTarget: 'lungs',
      labelFa: 'ریه و اکسیژن‌رسانی',
      labelEn: 'Lungs & Oxygenation',
      score: lungs,
      angleDeg: 135,
      peakWindowFa: '۱۲:۰۰ تا ۱۵:۰۰',
      peakWindowEn: '12:00–15:00',
      statusFa: statusText(lungs).fa,
      statusEn: statusText(lungs).en,
      dominoLinkFa: 'ریتم تنفس آرام + رطوبت مخاطی ← تبادل بهینه اکسیژن و آرامش اعصاب',
      dominoLinkEn: 'Calm breathing cadence + moist mucosa -> efficient O2 exchange & calm nerves',
      color: '#38bdf8',
    },
    {
      id: 'gut',
      organTarget: 'stomach',
      labelFa: 'روده و میکروبیوم',
      labelEn: 'Gut & Microbiome',
      score: gut,
      angleDeg: 180,
      peakWindowFa: '۱۲:۳۰ تا ۱۹:۰۰',
      peakWindowEn: '12:30–19:00',
      statusFa: statusText(gut).fa,
      statusEn: statusText(gut).en,
      dominoLinkFa: 'فیبر و قند پایدار ← تولید اسیدهای چرب کوتاه‌زنجیر ← تقویت سد ایمنی',
      dominoLinkEn: 'Fiber & steady glucose -> SCFA production -> stronger immune barrier',
      color: '#34d399',
    },
    {
      id: 'liver',
      organTarget: 'liver',
      labelFa: 'کبد و متابولیسم',
      labelEn: 'Liver & Metabolism',
      score: liver,
      angleDeg: 225,
      peakWindowFa: '۲۰:۰۰ تا ۰۲:۰۰',
      peakWindowEn: '20:00–02:00',
      statusFa: statusText(liver).fa,
      statusEn: statusText(liver).en,
      dominoLinkFa: 'تعادل وعده‌ها + فاصله شام تا خواب ← بازسازی گلیکوژن و سم‌زدایی شبانه',
      dominoLinkEn: 'Balanced meals + dinner-to-sleep gap -> glycogen restore & overnight detox',
      color: '#f97316',
    },
    {
      id: 'kidneys',
      organTarget: 'kidneys',
      labelFa: 'کلیه و تعادل الکترولیت',
      labelEn: 'Kidneys & Fluid Balance',
      score: kidneys,
      angleDeg: 270,
      peakWindowFa: '۱۰:۰۰ تا ۱۸:۰۰',
      peakWindowEn: '10:00–18:00',
      statusFa: statusText(kidneys).fa,
      statusEn: statusText(kidneys).en,
      dominoLinkFa: 'آب‌رسانی پیوسته روزانه ← حفظ حجم پلاسما و کاهش فشار روی گلومرول‌ها',
      dominoLinkEn: 'Steady daytime hydration -> preserved plasma volume & lower glomerular strain',
      color: '#2dd4bf',
    },
    {
      id: 'immune',
      organTarget: 'immune',
      labelFa: 'ایمنی و ترمیم سلولی',
      labelEn: 'Immune & Cellular Repair',
      score: immune,
      angleDeg: 315,
      peakWindowFa: '۲۲:۰۰ تا ۰۴:۰۰',
      peakWindowEn: '22:00–04:00',
      statusFa: statusText(immune).fa,
      statusEn: statusText(immune).en,
      dominoLinkFa: 'خواب کافی + سلامت روده ← هماهنگی لنفوسیت‌های T و کاهش التهاب مزمن',
      dominoLinkEn: 'Adequate sleep + gut integrity -> coordinated T-cells & lower chronic inflammation',
      color: '#60a5fa',
    },
  ];

  const overallVitality = Math.round(organs.reduce((acc, o) => acc + o.score, 0) / organs.length);
  const circadianAlignment = Math.round((lightScore + sleepScore) / 2);
  const autonomicReserve = Math.round((unwindScore + heart) / 2);
  const metabolicStability = Math.round((mealScore + liver) / 2);

  let tierFa = 'هم‌ترازی نیازمند بازتنظیم';
  let tierEn = 'Needs Recalibration';
  if (overallVitality >= 84) {
    tierFa = 'هماهنگی اوج زیست‌شهر';
    tierEn = 'Peak BioPolis Synergy';
  } else if (overallVitality >= 68) {
    tierFa = 'ریتم پایدار و سازنده';
    tierEn = 'Steady Constructive Rhythm';
  }

  const weakest = [...organs].sort((a, b) => a.score - b.score)[0];
  const topDominoChainFa = `نقطه اهرمی امروز: تقویت «${weakest.labelFa}» (${weakest.score}٪) بیشترین اثر دومینویی مثبت را روی کل بدن ایجاد می‌کند.`;
  const topDominoChainEn = `Today's highest-leverage domino: boosting "${weakest.labelEn}" (${weakest.score}%) unlocks the largest body-wide ripple.`;

  return {
    overallVitality,
    circadianAlignment,
    autonomicReserve,
    metabolicStability,
    tierFa,
    tierEn,
    topDominoChainFa,
    topDominoChainEn,
    organs,
  };
}
