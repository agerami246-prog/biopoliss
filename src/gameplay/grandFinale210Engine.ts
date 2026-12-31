// Phase 206-210: Grand Finale 210-Phase Mastery Hall & Offline PNG Certificate Generator
// 100% procedural & offline Canvas renderer (zero external fonts or images).

import type { PersistedV2Progress } from './v2ExpansionStore';

export interface VolumeMasterySummary {
  id: 'vol1' | 'vol2' | 'vol3';
  phasesLabel: string;
  titleFa: string;
  titleEn: string;
  highlightsFa: string;
  highlightsEn: string;
  completionPct: number;
  organTarget: string;
}

export interface GrandMasterySnapshot {
  totalPhasesBuilt: 210;
  masteryScore: number; // 0..100
  rankFa: string;
  rankEn: string;
  unlockedMilestones: number;
  totalMilestones: number;
  volumes: VolumeMasterySummary[];
}

export function computeGrandMastery210(progress: PersistedV2Progress): GrandMasterySnapshot {
  const milestones = [
    progress.autismCalmSessions >= 1,
    progress.spotlightsVisited.length > 0,
    progress.konkoorBestScore > 0,
    progress.completedStoryActs.length > 0,
    progress.dailyStreak >= 1,
    progress.completedMicroQuests.length > 0,
    progress.ergonomicChecksDone.length > 0,
    progress.familyScenariosMastered.length > 0,
    progress.homeKitChecked.length > 0,
    progress.masteredAnatomyIds.length > 0,
    progress.nutritionHabitsDone.length > 0,
    progress.sleepHabitsDone.length > 0,
    progress.neuroMemoryBestLevel >= 1,
    progress.cardioHabitsDone.length > 0,
    progress.microbiomeHabitsDone.length > 0,
    progress.breathCalmCycles >= 1,
    progress.sensoryHabitsDone.length > 0,
    progress.hormoneHabitsDone.length > 0,
    progress.skinHabitsDone.length > 0,
    progress.labQuizSolvedIds.length > 0,
    progress.longevityHabitsDone.length > 0,
    progress.medSafetyHabitsDone.length > 0,
    progress.oralHabitsDone.length > 0,
    progress.envHabitsDone.length > 0,
    progress.classroomSessionsPlayed >= 1,
    progress.lessonPlansBuilt >= 1,
    progress.finaleCertificateIssued >= 1,
  ];

  const unlockedMilestones = milestones.filter(Boolean).length;
  const totalMilestones = milestones.length;
  const rawPct = Math.round((unlockedMilestones / totalMilestones) * 100);
  // Base 18% credit for entering the 210-phase world so first-time visitors feel immediate momentum
  const masteryScore = Math.min(100, Math.max(18, rawPct));

  const vol1Pct = Math.min(
    100,
    35 + progress.spotlightsVisited.length * 6 + progress.masteredAnatomyIds.length * 5,
  );
  const vol2Pct = Math.min(
    100,
    25 + progress.konkoorBestScore * 5 + progress.familyScenariosMastered.length * 10 + progress.classroomSessionsPlayed * 12,
  );
  const vol3Pct = Math.min(100, Math.max(20, rawPct));

  let rankFa = 'کاوشگر نوظهور زیست‌شهر';
  let rankEn = 'BioPolis Rising Explorer';
  if (masteryScore >= 85) {
    rankFa = 'معمار بزرگ ۲۱۰ فاز زیست‌شهر';
    rankEn = 'Grand Architect of BioPolis (210 Phases)';
  } else if (masteryScore >= 60) {
    rankFa = 'استراتژیست ارشد حیات و سلامت';
    rankEn = 'Senior Life & Health Strategist';
  } else if (masteryScore >= 35) {
    rankFa = 'نگهبان آگاه زیست‌شهر';
    rankEn = 'Conscious Guardian of BioPolis';
  }

  return {
    totalPhasesBuilt: 210,
    masteryScore,
    rankFa,
    rankEn,
    unlockedMilestones,
    totalMilestones,
    volumes: [
      {
        id: 'vol1',
        phasesLabel: '1–60',
        titleFa: 'جلد اول: شبیه‌ساز سه‌بعدی ۱۱ دستگاه بدن',
        titleEn: 'Volume 1: 11-System 3D Anatomy Core',
        highlightsFa: 'آناتومی سه‌بعدی مرد و زن، زوم ۳ مقیاسه، ۱۲ صحنه میکروسکوپی و اثر دومینو',
        highlightsEn: 'Male/female 3D anatomy, 3-scale zoom, 12 microscopic scenes & domino engine',
        completionPct: vol1Pct,
        organTarget: 'heart',
      },
      {
        id: 'vol2',
        phasesLabel: '61–100',
        titleFa: 'جلد دوم: قهرمانان سلولی، اورژانس ۱۱۵ و ۲۰ کلینیک تخصصی',
        titleEn: 'Volume 2: Cellular Heroes, Code Red 115 & 20 Clinical Labs',
        highlightsFa: 'مبارزه سلولی، کد قرمز ۱۱۵، ۲۰ آزمایشگاه بالینی فوق‌تخصصی و ECMO/MODS',
        highlightsEn: 'Cellular hero arena, Code Red 115, 20 specialty critical-care labs & ECMO/MODS',
        completionPct: vol2Pct,
        organTarget: 'brain',
      },
      {
        id: 'vol3',
        phasesLabel: '101–210',
        titleFa: 'جلد سوم: دنیای زنده، تندرستی روزمره، آموزش و اتاق فرمان حیات',
        titleEn: 'Volume 3: Living World, Daily Wellness, Education & LifeSync',
        highlightsFa: 'برش سه‌بعدی، دنیای آرام اوتیسم، لیگ کنکور، پل طب سنتی-نوین، ۲۰ آزمایشگاه تندرستی، ژنتیک، واکسن، کلاس تعاملی و اتاق فرمان ۲۴ ساعته',
        highlightsEn: '3D cutaway, Autism Calm World, Exam League, Persian-Modern Bridge, 20 wellness labs, genetics, vaccines, classroom arena & 24h LifeSync',
        completionPct: vol3Pct,
        organTarget: 'lungs',
      },
    ],
  };
}

export function renderOfflineCertificate210DataUrl(options: {
  learnerName: string;
  isFa: boolean;
  snapshot: GrandMasterySnapshot;
}): string | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 760;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Deep BioPolis night gradient background
  const grad = ctx.createLinearGradient(0, 0, 1200, 760);
  grad.addColorStop(0, '#07111f');
  grad.addColorStop(0.5, '#0d1f35');
  grad.addColorStop(1, '#091a26');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1200, 760);

  // Decorative procedural glow orbs
  const orb1 = ctx.createRadialGradient(220, 140, 20, 220, 140, 260);
  orb1.addColorStop(0, 'rgba(56, 189, 248, 0.22)');
  orb1.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = orb1;
  ctx.fillRect(0, 0, 1200, 760);

  const orb2 = ctx.createRadialGradient(980, 620, 20, 980, 620, 280);
  orb2.addColorStop(0, 'rgba(52, 211, 153, 0.22)');
  orb2.addColorStop(1, 'rgba(52, 211, 153, 0)');
  ctx.fillStyle = orb2;
  ctx.fillRect(0, 0, 1200, 760);

  // Gold & emerald double border
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.72)';
  ctx.lineWidth = 4;
  ctx.strokeRect(32, 32, 1136, 696);

  ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(48, 48, 1104, 664);

  const safeName = options.learnerName.trim() || (options.isFa ? 'شهروند افتخاری زیست‌شهر' : 'Honorary BioPolis Explorer');
  const today = new Date().toISOString().slice(0, 10);

  ctx.textAlign = 'center';
  ctx.direction = options.isFa ? 'rtl' : 'ltr';

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    options.isFa ? 'گواهی‌نامه افتخار آکادمی زیست‌شهر (نسخه ۳.۰ — ۲۱۰ فاز کامل)' : 'BIOPOLIS ACADEMY CERTIFICATE OF MASTERY (v3.0 — 210 PHASES)',
    600,
    125,
  );

  ctx.fillStyle = '#94a3b8';
  ctx.font = '22px system-ui, -apple-system, sans-serif';
  ctx.fillText(options.isFa ? 'این نشان با افتخار تقدیم می‌شود به:' : 'Proudly presented to:', 600, 195);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 50px system-ui, -apple-system, sans-serif';
  ctx.fillText(safeName, 600, 275);

  ctx.fillStyle = '#34d399';
  ctx.font = 'bold 30px system-ui, -apple-system, sans-serif';
  ctx.fillText(options.isFa ? options.snapshot.rankFa : options.snapshot.rankEn, 600, 350);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '22px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    options.isFa
      ? `امتیاز تسلط زیست‌شهر: ${options.snapshot.masteryScore}٪  |  نشان‌های فعال: ${options.snapshot.unlockedMilestones} از ${options.snapshot.totalMilestones}`
      : `BioPolis Mastery Score: ${options.snapshot.masteryScore}%  |  Milestones Unlocked: ${options.snapshot.unlockedMilestones}/${options.snapshot.totalMilestones}`,
    600,
    420,
  );

  // Volume badges row
  const badgeXs = [260, 600, 940];
  options.snapshot.volumes.forEach((v, idx) => {
    const cx = badgeXs[idx];
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 2;
    ctx.fillRect(cx - 140, 475, 280, 110);
    ctx.strokeRect(cx - 140, 475, 280, 110);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 20px system-ui, -apple-system, sans-serif';
    ctx.fillText(options.isFa ? `فاز ${v.phasesLabel}` : `Phases ${v.phasesLabel}`, cx, 515);

    ctx.fillStyle = '#f1f5f9';
    ctx.font = 'bold 28px system-ui, -apple-system, sans-serif';
    ctx.fillText(`${v.completionPct}%`, cx, 558);
  });

  ctx.fillStyle = '#94a3b8';
  ctx.font = '18px system-ui, -apple-system, sans-serif';
  ctx.fillText(
    options.isFa
      ? `صدور آفلاین در تاریخ ${today} — شبیه‌ساز سه‌بعدی زیست‌شهر (۱۰۰٪ آفلاین و آموزشی)`
      : `Issued offline on ${today} — BioPolis 3D Living Human Simulator (100% Offline & Educational)`,
    600,
    665,
  );

  return canvas.toDataURL('image/png');
}
