import type { LanguageCode } from '../i18n/translations';
import { computeKonkoorRank } from './konkoorBioLeague';
import type { PersistedV2Progress } from './v2ExpansionStore';

/**
 * Phase 117: 100% Offline Procedural Shareable Glory Card Generator (HTML5 Canvas)
 */

export interface GloryCardInput {
  language: LanguageCode;
  playerName: string;
  bioPoints: number;
  progress: PersistedV2Progress;
}

export function renderGloryCardToCanvas(
  canvas: HTMLCanvasElement,
  data: GloryCardInput,
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = 900;
  const h = 1120;
  canvas.width = w;
  canvas.height = h;

  const isFa = data.language === 'fa';
  const rank = computeKonkoorRank(data.progress.konkoorBestScore);

  // 1. Deep Medical Glass Gradient Background
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#040814');
  bg.addColorStop(0.5, '#0b1930');
  bg.addColorStop(1, '#061f28');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // 2. Subtle Glow Orbs
  const orb1 = ctx.createRadialGradient(180, 180, 10, 180, 180, 260);
  orb1.addColorStop(0, 'rgba(34, 211, 238, 0.28)');
  orb1.addColorStop(1, 'rgba(34, 211, 238, 0)');
  ctx.fillStyle = orb1;
  ctx.fillRect(0, 0, w, h);

  const orb2 = ctx.createRadialGradient(740, 880, 10, 740, 880, 300);
  orb2.addColorStop(0, 'rgba(16, 185, 129, 0.25)');
  orb2.addColorStop(1, 'rgba(16, 185, 129, 0)');
  ctx.fillStyle = orb2;
  ctx.fillRect(0, 0, w, h);

  // 3. Glass Frame
  ctx.strokeStyle = 'rgba(34, 211, 238, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(42, 42, w - 84, h - 84, 32);
  ctx.stroke();

  // 4. Header
  ctx.textAlign = 'center';
  ctx.fillStyle = '#22d3ee';
  ctx.font = '700 28px system-ui, sans-serif';
  ctx.fillText(isFa ? 'کارت افتخار زیست‌شهر (BioPolis v2.0)' : 'BIOPOLIS v2.0 — GLORY CARD', w / 2, 125);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '800 50px system-ui, sans-serif';
  ctx.fillText(data.playerName || (isFa ? 'قهرمان زیست‌شهر' : 'BioPolis Hero'), w / 2, 205);

  ctx.fillStyle = '#34d399';
  ctx.font = '600 28px system-ui, sans-serif';
  ctx.fillText(isFa ? rank.titleFa : rank.titleEn, w / 2, 260);

  // 5. Stat Cards Grid (2x2)
  const stats = [
    {
      label: isFa ? 'امتیاز زیستی (BioPoints)' : 'BioPoints',
      value: String(data.bioPoints),
      color: '#22d3ee',
    },
    {
      label: isFa ? 'استریک روزانه (روز)' : 'Daily Streak (Days)',
      value: `${data.progress.dailyStreak} 🔥`,
      color: '#f59e0b',
    },
    {
      label: isFa ? 'رکورد لیگ کنکور' : 'Biology League Best',
      value: String(data.progress.konkoorBestScore),
      color: '#a78bfa',
    },
    {
      label: isFa ? 'نماهای کانونی / داستان' : 'Spotlights / Story Acts',
      value: `${data.progress.spotlightsVisited.length}/28 • ${data.progress.completedStoryActs.length}/5`,
      color: '#34d399',
    },
  ];

  const cardW = 365;
  const cardH = 190;
  const startX = 72;
  const startY = 330;
  const gap = 26;

  stats.forEach((st, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = startX + col * (cardW + gap);
    const y = startY + row * (cardH + gap);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, cardW, cardH, 22);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 22px system-ui, sans-serif';
    ctx.fillText(st.label, x + cardW / 2, y + 66);

    ctx.fillStyle = st.color;
    ctx.font = '800 44px system-ui, sans-serif';
    ctx.fillText(st.value, x + cardW / 2, y + 136);
  });

  // 6. Footer Badge
  ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
  ctx.beginPath();
  ctx.roundRect(90, 810, w - 180, 140, 24);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 26px system-ui, sans-serif';
  ctx.fillText(
    isFa
      ? `آرامش اوتیسم: ${data.progress.autismBreathingCycles} چرخه تنفس | مأموریت‌های امروز: ${data.progress.completedMicroQuests.length}/3`
      : `Calm Breathing: ${data.progress.autismBreathingCycles} cycles | Daily Quests: ${data.progress.completedMicroQuests.length}/3`,
    w / 2,
    890,
  );

  ctx.fillStyle = '#64748b';
  ctx.font = '600 22px system-ui, sans-serif';
  ctx.fillText(
    isFa ? 'شبیه‌ساز تعاملی سه‌بعدی آناتومی و فیزیولوژی — زیست‌شهر' : 'Interactive 3D Anatomy & Physiology Simulator — BioPolis',
    w / 2,
    1025,
  );
}
