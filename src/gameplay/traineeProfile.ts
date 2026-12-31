import type { LanguageCode } from '../i18n/translations';
import {
  SKILL_BRANCHES,
  SKILL_MAX_LEVEL,
  type SkillLevels,
  clampSkillLevel,
} from './skillTree';

export type TraineeClass =
  | 'oxygen_courier'
  | 'immune_guardian'
  | 'hemostasis_medic';

export type TraineeMissionId =
  | 'oxygen_courier'
  | 'immune_patrol'
  | 'platelet_rescue'
  | 'wave_defense'
  | 'boss_fight'
  | 'abcde'
  | 'cpr_aed';

export interface TraineeClassSpec {
  id: TraineeClass;
  icon: 'oxygen' | 'immune' | 'hemostasis';
  accent: 'crimson' | 'cyan' | 'gold';
  accentHex: string;
  titleFa: string;
  titleEn: string;
  roleFa: string;
  roleEn: string;
}

export const TRAINEE_CLASSES: readonly TraineeClassSpec[] = [
  {
    id: 'oxygen_courier',
    icon: 'oxygen',
    accent: 'crimson',
    accentHex: '#f43f5e',
    titleFa: 'پیک اکسیژن',
    titleEn: 'Oxygen Courier',
    roleFa: 'متخصص خون‌رسانی و ریه',
    roleEn: 'Pulmonary & Oxygen Specialist',
  },
  {
    id: 'immune_guardian',
    icon: 'immune',
    accent: 'cyan',
    accentHex: '#06b6d4',
    titleFa: 'محافظ ایمنی',
    titleEn: 'Immune Guardian',
    roleFa: 'فرمانده خط مقدم ایمنی',
    roleEn: 'Frontline Immune Commander',
  },
  {
    id: 'hemostasis_medic',
    icon: 'hemostasis',
    accent: 'gold',
    accentHex: '#f59e0b',
    titleFa: 'تکاور هموستاز',
    titleEn: 'Hemostasis Medic',
    roleFa: 'متخصص ترمیم و انعقاد',
    roleEn: 'Coagulation & Repair Medic',
  },
] as const;

export const MAX_ACTIVITY_LOG_ENTRIES = 40;

export interface TraineeActivityLogEntry {
  id: string;
  timestamp: number;
  missionId: TraineeMissionId;
  outcome: 'victory' | 'timeout';
  score: number;
  stars: 0 | 1 | 2 | 3;
  xpEarned: number;
  bpEarned: number;
}

export interface TraineeProfile {
  displayName: string;
  studentCode: string;
  traineeClass: TraineeClass;
  xp: number;
  totalMissions: number;
  victories: number;
  bestScore: number;
  activityLog: TraineeActivityLogEntry[];
}

export interface XpProgressInfo {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
  rankFa: string;
  rankEn: string;
}

export function isValidTraineeClass(value: unknown): value is TraineeClass {
  return (
    value === 'oxygen_courier' ||
    value === 'immune_guardian' ||
    value === 'hemostasis_medic'
  );
}

export function isValidTraineeMissionId(
  value: unknown,
): value is TraineeMissionId {
  return (
    value === 'oxygen_courier' ||
    value === 'immune_patrol' ||
    value === 'platelet_rescue' ||
    value === 'wave_defense' ||
    value === 'boss_fight' ||
    value === 'abcde'
  );
}

export function getTraineeClassSpec(
  traineeClass: TraineeClass,
): TraineeClassSpec {
  return (
    TRAINEE_CLASSES.find((item) => item.id === traineeClass) ??
    TRAINEE_CLASSES[1]
  );
}

export function createDefaultTraineeProfile(): TraineeProfile {
  return {
    displayName: '',
    studentCode: '',
    traineeClass: 'immune_guardian',
    xp: 0,
    totalMissions: 0,
    victories: 0,
    bestScore: 0,
    activityLog: [],
  };
}

export function sanitizeTraineeProfile(raw: unknown): TraineeProfile {
  const defaults = createDefaultTraineeProfile();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return defaults;
  }

  const record = raw as Record<string, unknown>;
  const displayName =
    typeof record.displayName === 'string'
      ? record.displayName.slice(0, 64)
      : defaults.displayName;
  const studentCode =
    typeof record.studentCode === 'string'
      ? record.studentCode.slice(0, 32)
      : defaults.studentCode;
  const traineeClass: TraineeClass = isValidTraineeClass(record.traineeClass)
    ? record.traineeClass
    : defaults.traineeClass;
  const xp =
    typeof record.xp === 'number' && Number.isFinite(record.xp)
      ? Math.max(0, Math.round(record.xp))
      : 0;
  const totalMissions =
    typeof record.totalMissions === 'number' &&
    Number.isFinite(record.totalMissions)
      ? Math.max(0, Math.floor(record.totalMissions))
      : 0;
  const victories =
    typeof record.victories === 'number' && Number.isFinite(record.victories)
      ? Math.max(0, Math.floor(record.victories))
      : 0;
  const bestScore =
    typeof record.bestScore === 'number' && Number.isFinite(record.bestScore)
      ? Math.max(0, Math.round(record.bestScore))
      : 0;

  const activityLog: TraineeActivityLogEntry[] = [];
  if (Array.isArray(record.activityLog)) {
    for (const item of record.activityLog) {
      if (activityLog.length >= MAX_ACTIVITY_LOG_ENTRIES) break;
      if (!item || typeof item !== 'object' || Array.isArray(item)) continue;
      const entry = item as Record<string, unknown>;
      if (!isValidTraineeMissionId(entry.missionId)) continue;
      const outcome = entry.outcome === 'victory' ? 'victory' : 'timeout';
      const rawStars =
        typeof entry.stars === 'number' && Number.isFinite(entry.stars)
          ? Math.min(3, Math.max(0, Math.floor(entry.stars)))
          : 0;
      const stars = rawStars as 0 | 1 | 2 | 3;
      activityLog.push({
        id:
          typeof entry.id === 'string' && entry.id.length > 0
            ? entry.id.slice(0, 64)
            : `${entry.missionId}_${activityLog.length}`,
        timestamp:
          typeof entry.timestamp === 'number' &&
          Number.isFinite(entry.timestamp)
            ? Math.max(0, Math.floor(entry.timestamp))
            : Date.now(),
        missionId: entry.missionId,
        outcome,
        score:
          typeof entry.score === 'number' && Number.isFinite(entry.score)
            ? Math.max(0, Math.round(entry.score))
            : 0,
        stars,
        xpEarned:
          typeof entry.xpEarned === 'number' && Number.isFinite(entry.xpEarned)
            ? Math.max(0, Math.round(entry.xpEarned))
            : 0,
        bpEarned:
          typeof entry.bpEarned === 'number' && Number.isFinite(entry.bpEarned)
            ? Math.max(0, Math.round(entry.bpEarned))
            : 0,
      });
    }
  }

  return {
    displayName,
    studentCode,
    traineeClass,
    xp,
    totalMissions,
    victories: Math.min(victories, totalMissions > 0 ? totalMissions : victories),
    bestScore,
    activityLog,
  };
}

export function computeMissionXpEarned(
  score: number,
  stars: number,
  isVictory: boolean,
): number {
  if (!isVictory) {
    return 30;
  }
  const clampedStars = Math.min(3, Math.max(0, Math.floor(stars)));
  const safeScore = Math.max(0, score);
  return 70 + clampedStars * 40 + Math.round(safeScore / 12);
}

const LEVEL_THRESHOLDS = [0, 200, 500, 900, 1400] as const;

export function computeXpProgress(xp: number): XpProgressInfo {
  const safeXp = Number.isFinite(xp) ? Math.max(0, Math.floor(xp)) : 0;

  if (safeXp < LEVEL_THRESHOLDS[1]) {
    const currentLevelXp = safeXp;
    const nextLevelXp = 200;
    return {
      level: 1,
      currentLevelXp,
      nextLevelXp,
      progressPct: Math.min(100, Math.round((currentLevelXp / nextLevelXp) * 100)),
      rankFa: 'کارآموز تازه‌نفس',
      rankEn: 'Novice Trainee',
    };
  }

  if (safeXp < LEVEL_THRESHOLDS[2]) {
    const currentLevelXp = safeXp - LEVEL_THRESHOLDS[1];
    const nextLevelXp = 300;
    return {
      level: 2,
      currentLevelXp,
      nextLevelXp,
      progressPct: Math.min(100, Math.round((currentLevelXp / nextLevelXp) * 100)),
      rankFa: 'رزمنده سلولی',
      rankEn: 'Cell Ranger',
    };
  }

  if (safeXp < LEVEL_THRESHOLDS[3]) {
    const currentLevelXp = safeXp - LEVEL_THRESHOLDS[2];
    const nextLevelXp = 400;
    return {
      level: 3,
      currentLevelXp,
      nextLevelXp,
      progressPct: Math.min(100, Math.round((currentLevelXp / nextLevelXp) * 100)),
      rankFa: 'افسر ایمنی',
      rankEn: 'Immune Officer',
    };
  }

  if (safeXp < LEVEL_THRESHOLDS[4]) {
    const currentLevelXp = safeXp - LEVEL_THRESHOLDS[3];
    const nextLevelXp = 500;
    return {
      level: 4,
      currentLevelXp,
      nextLevelXp,
      progressPct: Math.min(100, Math.round((currentLevelXp / nextLevelXp) * 100)),
      rankFa: 'متخصص زیست‌شهر',
      rankEn: 'BioPolis Specialist',
    };
  }

  const aboveLv5 = safeXp - LEVEL_THRESHOLDS[4];
  const extraLevels = Math.floor(aboveLv5 / 500);
  const currentLevelXp = aboveLv5 % 500;
  const nextLevelXp = 500;

  return {
    level: 5 + extraLevels,
    currentLevelXp,
    nextLevelXp,
    progressPct: Math.min(100, Math.round((currentLevelXp / nextLevelXp) * 100)),
    rankFa: 'فرمانده ارشد هموستاز',
    rankEn: 'Master of Homeostasis',
  };
}

export function getMissionLabel(
  missionId: TraineeMissionId,
  lang: LanguageCode,
): string {
  if (missionId === 'oxygen_courier') {
    return lang === 'fa' ? 'پیک اکسیژن' : 'Oxygen Courier';
  }
  if (missionId === 'immune_patrol') {
    return lang === 'fa' ? 'پلیس ایمنی' : 'Immune Patrol';
  }
  if (missionId === 'wave_defense') {
    return lang === 'fa' ? 'دفاع موج پاتوژن‌ها' : 'Pathogen Wave Defense';
  }
  if (missionId === 'boss_fight') {
    return lang === 'fa' ? 'باس‌فایت بیولوژیک' : 'Biological Boss Fight';
  }
  if (missionId === 'abcde') {
    return lang === 'fa' ? 'دقیقه طلایی ABCDE' : 'Golden Minute ABCDE';
  }
  return lang === 'fa' ? 'تیم امداد پلاکت' : 'Platelet Rescue';
}

export function formatEntryTimestamp(
  timestamp: number,
  lang: LanguageCode,
): string {
  try {
    return new Intl.DateTimeFormat(lang === 'fa' ? 'fa-IR' : 'en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp));
  } catch {
    return new Date(timestamp).toISOString().slice(0, 16).replace('T', ' ');
  }
}

export function computeTotalSkillLevels(skillLevels: SkillLevels): {
  unlocked: number;
  maxTotal: number;
} {
  let unlocked = 0;
  for (let i = 0; i < SKILL_BRANCHES.length; i += 1) {
    unlocked += clampSkillLevel(skillLevels[SKILL_BRANCHES[i].id]);
  }
  return {
    unlocked,
    maxTotal: SKILL_BRANCHES.length * SKILL_MAX_LEVEL,
  };
}

export function formatInstructorReport(
  profile: TraineeProfile,
  skillLevels: SkillLevels,
  bioPoints: number,
  lang: LanguageCode,
): string {
  const xpInfo = computeXpProgress(profile.xp);
  const classSpec = getTraineeClassSpec(profile.traineeClass);
  const { unlocked, maxTotal } = computeTotalSkillLevels(skillLevels);
  const name = profile.displayName.trim();
  const code = profile.studentCode.trim();

  if (lang === 'fa') {
    const lines: string[] = [
      '=== گزارش فعالیت کارآموز زیست‌شهر (BioPolis) ===',
      `نام کارآموز: ${name || 'ثبت‌نشده'}`,
      `کد دانشجویی: ${code || 'ثبت‌نشده'}`,
      `کلاس تخصصی: ${classSpec.titleFa} (${classSpec.roleFa})`,
      `سطح و رتبه: سطح ${xpInfo.level} — ${xpInfo.rankFa}`,
      `مجموع تجربه (XP): ${profile.xp} XP`,
      `مأموریت‌ها: ${profile.victories} پیروزی از ${profile.totalMissions} تلاش`,
      `رکورد امتیاز: ${profile.bestScore}`,
      `پیشرفت درخت مهارت: ${unlocked}/${maxTotal} · امتیاز زیستی: ${bioPoints} BP`,
      '',
      '--- سوابق اخیر مأموریت‌ها ---',
    ];

    if (profile.activityLog.length === 0) {
      lines.push('هنوز مأموریتی ثبت نشده است.');
    } else {
      const recent = profile.activityLog.slice(0, 10);
      recent.forEach((entry, index) => {
        const missionTitle = getMissionLabel(entry.missionId, 'fa');
        const outcomeText =
          entry.outcome === 'victory' ? 'پیروزی' : 'پایان زمان';
        const timeText = formatEntryTimestamp(entry.timestamp, 'fa');
        lines.push(
          `${index + 1}. ${missionTitle} | ${outcomeText} | ${entry.stars}/3 ★ | امتیاز: ${entry.score} | +${entry.xpEarned} XP | ${timeText}`,
        );
      });
    }

    return lines.join('\n');
  }

  const lines: string[] = [
    '=== BioPolis Trainee Activity Report ===',
    `Trainee Name: ${name || 'Not set'}`,
    `Student ID: ${code || 'Not set'}`,
    `Specialty Class: ${classSpec.titleEn} (${classSpec.roleEn})`,
    `Level & Rank: Lv. ${xpInfo.level} — ${xpInfo.rankEn}`,
    `Total XP: ${profile.xp} XP`,
    `Missions: ${profile.victories} Victories / ${profile.totalMissions} Attempts`,
    `Best Score: ${profile.bestScore}`,
    `Skill Tree Progress: ${unlocked}/${maxTotal} · Bio Points: ${bioPoints} BP`,
    '',
    '--- Recent Mission Activity Log ---',
  ];

  if (profile.activityLog.length === 0) {
    lines.push('No missions recorded yet.');
  } else {
    const recent = profile.activityLog.slice(0, 10);
    recent.forEach((entry, index) => {
      const missionTitle = getMissionLabel(entry.missionId, 'en');
      const outcomeText = entry.outcome === 'victory' ? 'Victory' : 'Timeout';
      const timeText = formatEntryTimestamp(entry.timestamp, 'en');
      lines.push(
        `${index + 1}. ${missionTitle} | ${outcomeText} | ${entry.stars}/3 ★ | Score: ${entry.score} | +${entry.xpEarned} XP | ${timeText}`,
      );
    });
  }

  return lines.join('\n');
}
