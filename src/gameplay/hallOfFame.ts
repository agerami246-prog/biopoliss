import type { LanguageCode } from '../i18n/translations';
import {
  SKILL_BRANCHES,
  type SkillLevels,
  clampSkillLevel,
} from './skillTree';
import {
  type TraineeActivityLogEntry,
  type TraineeMissionId,
  type TraineeProfile,
  computeTotalSkillLevels,
  computeXpProgress,
  formatEntryTimestamp,
  getMissionLabel,
  getTraineeClassSpec,
} from './traineeProfile';

export type MedalId =
  | 'first_victory'
  | 'oxygen_ace'
  | 'immune_shield'
  | 'fibrin_master'
  | 'wave_victor'
  | 'boss_slayer'
  | 'bio_scholar'
  | 'biopolis_commander';

export interface MedalDefinition {
  id: MedalId;
  titleFa: string;
  titleEn: string;
  descFa: string;
  descEn: string;
  icon: 'first_victory' | 'oxygen_ace' | 'immune_shield' | 'fibrin_master' | 'wave_victor' | 'boss_slayer' | 'bio_scholar' | 'biopolis_commander';
}

export interface MedalProgress extends MedalDefinition {
  unlocked: boolean;
  progressTextFa: string;
  progressTextEn: string;
}

export interface MissionRecordSummary {
  missionId: TraineeMissionId;
  titleFa: string;
  titleEn: string;
  attempts: number;
  victories: number;
  bestScore: number;
  bestStars: 0 | 1 | 2 | 3;
  winRatePct: number;
}

export interface HallOfFameData {
  medals: MedalProgress[];
  unlockedCount: number;
  totalCount: number;
  records: Record<TraineeMissionId, MissionRecordSummary>;
  recordsList: MissionRecordSummary[];
  totalStarsEarned: number;
  scientificMasteryPct: number;
  unlockedSkillsCount: number;
  maxSkillLevelsCount: number;
}

export const MEDAL_DEFINITIONS: readonly MedalDefinition[] = [
  {
    id: 'first_victory',
    titleFa: 'اولین پیروزی سلولی',
    titleEn: 'First Cellular Victory',
    descFa: 'کسب اولین پیروزی در یکی از ۵ مأموریت قهرمانان سلولی زیست‌شهر',
    descEn: 'Win any 1 Cellular Heroes mission in BioPolis',
    icon: 'first_victory',
  },
  {
    id: 'oxygen_ace',
    titleFa: 'پیک طلایی اکسیژن',
    titleEn: 'Golden Oxygen Ace',
    descFa: 'کسب امتیاز کامل و ۳ ستاره طلایی در مأموریت پیک اکسیژن',
    descEn: 'Earn a full 3★ rating on the Oxygen Courier mission',
    icon: 'oxygen_ace',
  },
  {
    id: 'immune_shield',
    titleFa: 'سپر ایمنی',
    titleEn: 'Immune Shield',
    descFa: 'کسب امتیاز کامل و ۳ ستاره طلایی در مأموریت پلیس ایمنی',
    descEn: 'Earn a full 3★ rating on the Immune Patrol mission',
    icon: 'immune_shield',
  },
  {
    id: 'fibrin_master',
    titleFa: 'استاد هموستاز',
    titleEn: 'Hemostasis Master',
    descFa: 'کسب امتیاز کامل و ۳ ستاره طلایی در مأموریت تیم امداد پلاکت',
    descEn: 'Earn a full 3★ rating on the Platelet Rescue mission',
    icon: 'fibrin_master',
  },
  {
    id: 'wave_victor',
    titleFa: 'فاتح امواج پاتوژن',
    titleEn: 'Wave Defense Victor',
    descFa: 'دفاع پیروزمندانه در برابر تمامی امواج مهاجم پاتوژن‌ها',
    descEn: 'Successfully defend the organ and win Pathogen Wave Defense',
    icon: 'wave_victor',
  },
  {
    id: 'boss_slayer',
    titleFa: 'شکارچی غول‌های بیولوژیک',
    titleEn: 'Boss Slayer',
    descFa: 'شکست دادن یکی از غول‌های بیولوژیک (لخته، پلاک یا طوفان سیتوکین)',
    descEn: 'Defeat any biological boss (Thrombus, Plaque, or Cytokine Storm)',
    icon: 'boss_slayer',
  },
  {
    id: 'bio_scholar',
    titleFa: 'پژوهشگر درخت مهارت',
    titleEn: 'Bio Skill Scholar',
    descFa: 'ارتقا و تسلط بر حداقل ۵ سطح در شاخه‌های درخت مهارت‌های زیستی',
    descEn: 'Unlock 5 or more physiological upgrades across the Bio Skill Tree',
    icon: 'bio_scholar',
  },
  {
    id: 'biopolis_commander',
    titleFa: 'فرمانده زیست‌شهر',
    titleEn: 'BioPolis Commander',
    descFa: 'رسیدن به سطح ۴ کارآموزی یا کسب حداقل ۵ پیروزی کل در شبیه‌ساز',
    descEn: 'Reach Trainee Level 4+ or accumulate 5+ total mission victories',
    icon: 'biopolis_commander',
  },
] as const;

export const CHAPTER7_MISSION_IDS: readonly TraineeMissionId[] = [
  'oxygen_courier',
  'immune_patrol',
  'platelet_rescue',
  'wave_defense',
  'boss_fight',
] as const;

export function computeHallOfFame(
  profile: TraineeProfile,
  skillLevels: SkillLevels,
  bioPoints: number,
): HallOfFameData {
  void bioPoints;
  const activityLog = profile.activityLog ?? [];
  const { unlocked: unlockedSkillsCount, maxTotal: maxSkillLevelsCount } =
    computeTotalSkillLevels(skillLevels);
  const traineeXpInfo = computeXpProgress(profile.xp);
  const traineeLevel = traineeXpInfo.level;

  // 1. Compute per-mission record summaries across the 5 Chapter 7 modes
  const recordsMap: Record<TraineeMissionId, MissionRecordSummary> = {
    oxygen_courier: {
      missionId: 'oxygen_courier',
      titleFa: 'پیک اکسیژن',
      titleEn: 'Oxygen Courier',
      attempts: 0,
      victories: 0,
      bestScore: 0,
      bestStars: 0,
      winRatePct: 0,
    },
    immune_patrol: {
      missionId: 'immune_patrol',
      titleFa: 'پلیس ایمنی',
      titleEn: 'Immune Patrol',
      attempts: 0,
      victories: 0,
      bestScore: 0,
      bestStars: 0,
      winRatePct: 0,
    },
    platelet_rescue: {
      missionId: 'platelet_rescue',
      titleFa: 'تیم امداد پلاکت',
      titleEn: 'Platelet Rescue',
      attempts: 0,
      victories: 0,
      bestScore: 0,
      bestStars: 0,
      winRatePct: 0,
    },
    wave_defense: {
      missionId: 'wave_defense',
      titleFa: 'دفاع موج پاتوژن‌ها',
      titleEn: 'Pathogen Wave Defense',
      attempts: 0,
      victories: 0,
      bestScore: 0,
      bestStars: 0,
      winRatePct: 0,
    },
    boss_fight: {
      missionId: 'boss_fight',
      titleFa: 'باس‌فایت بیولوژیک',
      titleEn: 'Biological Boss Fight',
      attempts: 0,
      victories: 0,
      bestScore: 0,
      bestStars: 0,
      winRatePct: 0,
    },
    abcde: {
      missionId: 'abcde',
      titleFa: 'دقیقه طلایی ABCDE',
      titleEn: 'ABCDE Golden Minute',
      attempts: 0,
      victories: 0,
      bestScore: 0,
      bestStars: 0,
      winRatePct: 0,
    },
    cpr_aed: {
      missionId: 'cpr_aed',
      titleFa: 'احیا و شوک (CPR / AED)',
      titleEn: 'CPR & AED Resuscitation',
      attempts: 0,
      victories: 0,
      bestScore: 0,
      bestStars: 0,
      winRatePct: 0,
    },
  };

  for (let i = 0; i < activityLog.length; i += 1) {
    const entry = activityLog[i];
    const rec = recordsMap[entry.missionId];
    if (rec) {
      rec.attempts += 1;
      if (entry.outcome === 'victory') {
        rec.victories += 1;
      }
      if (entry.score > rec.bestScore) {
        rec.bestScore = entry.score;
      }
      if (entry.stars > rec.bestStars) {
        rec.bestStars = entry.stars;
      }
    }
  }

  // Calculate win rate percentage for each
  for (let i = 0; i < CHAPTER7_MISSION_IDS.length; i += 1) {
    const mId = CHAPTER7_MISSION_IDS[i];
    const rec = recordsMap[mId];
    rec.winRatePct =
      rec.attempts > 0 ? Math.round((rec.victories / rec.attempts) * 100) : 0;
  }

  // Total stars earned across the 5 missions (max 15)
  let totalStarsEarned = 0;
  for (let i = 0; i < CHAPTER7_MISSION_IDS.length; i += 1) {
    totalStarsEarned += recordsMap[CHAPTER7_MISSION_IDS[i]].bestStars;
  }

  // 2. Evaluate each of the 8 Medals
  const medals: MedalProgress[] = [];

  for (let i = 0; i < MEDAL_DEFINITIONS.length; i += 1) {
    const def = MEDAL_DEFINITIONS[i];
    let unlocked = false;
    let progressTextFa = '';
    let progressTextEn = '';

    if (def.id === 'first_victory') {
      const wins = profile.victories;
      unlocked = wins >= 1;
      progressTextFa = unlocked ? 'تکمیل شد' : `${Math.min(1, wins)}/۱ پیروزی`;
      progressTextEn = unlocked ? 'Completed' : `${Math.min(1, wins)}/1 win`;
    } else if (def.id === 'oxygen_ace') {
      const stars = recordsMap.oxygen_courier.bestStars;
      unlocked = stars === 3;
      progressTextFa = unlocked ? '۳ ستاره کسب شد' : `بهترین: ${stars}/۳ ★`;
      progressTextEn = unlocked ? '3★ Achieved' : `Best: ${stars}/3 ★`;
    } else if (def.id === 'immune_shield') {
      const stars = recordsMap.immune_patrol.bestStars;
      unlocked = stars === 3;
      progressTextFa = unlocked ? '۳ ستاره کسب شد' : `بهترین: ${stars}/۳ ★`;
      progressTextEn = unlocked ? '3★ Achieved' : `Best: ${stars}/3 ★`;
    } else if (def.id === 'fibrin_master') {
      const stars = recordsMap.platelet_rescue.bestStars;
      unlocked = stars === 3;
      progressTextFa = unlocked ? '۳ ستاره کسب شد' : `بهترین: ${stars}/۳ ★`;
      progressTextEn = unlocked ? '3★ Achieved' : `Best: ${stars}/3 ★`;
    } else if (def.id === 'wave_victor') {
      const wins = recordsMap.wave_defense.victories;
      unlocked = wins >= 1;
      progressTextFa = unlocked ? 'تکمیل شد' : `${wins}/۱ پیروزی`;
      progressTextEn = unlocked ? 'Completed' : `${wins}/1 victory`;
    } else if (def.id === 'boss_slayer') {
      const wins = recordsMap.boss_fight.victories;
      unlocked = wins >= 1;
      progressTextFa = unlocked ? 'تکمیل شد' : `${wins}/۱ پیروزی`;
      progressTextEn = unlocked ? 'Completed' : `${wins}/1 victory`;
    } else if (def.id === 'bio_scholar') {
      unlocked = unlockedSkillsCount >= 5;
      progressTextFa = unlocked
        ? `${unlockedSkillsCount}/${maxSkillLevelsCount} سطح`
        : `${unlockedSkillsCount}/۵ سطح`;
      progressTextEn = unlocked
        ? `${unlockedSkillsCount}/${maxSkillLevelsCount} levels`
        : `${unlockedSkillsCount}/5 levels`;
    } else if (def.id === 'biopolis_commander') {
      unlocked = traineeLevel >= 4 || profile.victories >= 5;
      progressTextFa = unlocked
        ? `سطح ${traineeLevel} · ${profile.victories} پیروزی`
        : `سطح ${traineeLevel}/۴ یا ${profile.victories}/۵ پیروزی`;
      progressTextEn = unlocked
        ? `Lv. ${traineeLevel} · ${profile.victories} wins`
        : `Lv. ${traineeLevel}/4 or ${profile.victories}/5 wins`;
    }

    medals.push({
      ...def,
      unlocked,
      progressTextFa,
      progressTextEn,
    });
  }

  let unlockedCount = 0;
  for (let i = 0; i < medals.length; i += 1) {
    if (medals[i].unlocked) unlockedCount += 1;
  }

  // 3. Scientific Mastery Index: Weighted composite (40% Stars, 35% Skills, 25% Overall Win Rate)
  const starPct = (totalStarsEarned / 15) * 100;
  const skillPct = (unlockedSkillsCount / maxSkillLevelsCount) * 100;
  const overallWinRatePct =
    profile.totalMissions > 0
      ? (profile.victories / profile.totalMissions) * 100
      : 0;

  const rawMastery = 0.4 * starPct + 0.35 * skillPct + 0.25 * overallWinRatePct;
  const scientificMasteryPct = Math.min(
    100,
    Math.max(0, Math.round(rawMastery)),
  );

  const recordsList = CHAPTER7_MISSION_IDS.map((id) => recordsMap[id]);

  return {
    medals,
    unlockedCount,
    totalCount: medals.length,
    records: recordsMap,
    recordsList,
    totalStarsEarned,
    scientificMasteryPct,
    unlockedSkillsCount,
    maxSkillLevelsCount,
  };
}

export function buildAcademicTranscriptText(
  profile: TraineeProfile,
  skillLevels: SkillLevels,
  bioPoints: number,
  lang: LanguageCode,
): string {
  const hof = computeHallOfFame(profile, skillLevels, bioPoints);
  const xpInfo = computeXpProgress(profile.xp);
  const classSpec = getTraineeClassSpec(profile.traineeClass);
  const name = profile.displayName.trim() || (lang === 'fa' ? 'ثبت‌نشده' : 'Not Registered');
  const code = profile.studentCode.trim() || (lang === 'fa' ? 'ثبت‌نشده' : 'Not Set');
  const nowIso = new Date().toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  if (lang === 'fa') {
    const lines: string[] = [
      '================================================================',
      '          دانشگاه زیست‌شهر (BioPolis Medical Simulator)         ',
      '        کارنامه رسمی و محرمانه ارزشیابی کارآموزی فیزیولوژی       ',
      '================================================================',
      `تاریخ صدور: ${nowIso}`,
      'وضعیت امنیتی: محرمانه - مخصوص استاد ناظر (Authorized Instructor View)',
      '',
      '[۱. مشخصات هویتی و ثبت‌نام کارآموز]',
      '----------------------------------------------------------------',
      `نام کارآموز:        ${name}`,
      `کد دانشجویی:        ${code}`,
      `کلاس تخصصی:         ${classSpec.titleFa} (${classSpec.roleFa})`,
      `سطح و رتبه مهارت:   سطح ${xpInfo.level} — ${xpInfo.rankFa}`,
      `مجموع تجربه (XP):   ${profile.xp.toLocaleString('fa-IR')} XP`,
      `امتیاز زیستی ذخیره: ${bioPoints.toLocaleString('fa-IR')} BP`,
      '',
      '[۲. شاخص کلیدی تسلط علمی (Scientific Mastery Index)]',
      '----------------------------------------------------------------',
      `شاخص تسلط علمی:     ${hof.scientificMasteryPct}٪ از ۱۰۰٪`,
      `مدال‌های افتخار:    ${hof.unlockedCount} از ${hof.totalCount} مدال`,
      `مجموع ستاره‌ها:     ${hof.totalStarsEarned} از ۱۵ ★`,
      `نرخ موفقیت کل:      ${profile.victories} پیروزی از ${profile.totalMissions} تلاش (${
        profile.totalMissions > 0
          ? Math.round((profile.victories / profile.totalMissions) * 100)
          : 0
      }٪)`,
      `رکورد بیشترین امتیاز: ${profile.bestScore.toLocaleString('fa-IR')}`,
      '',
      '[۳. جدول رکوردهای مأموریت‌های ۵ گانه فصل ۷]',
      '----------------------------------------------------------------',
      'مأموریت                 تلاش    پیروزی    بهترین امتیاز    ستاره    نرخ برد',
      '----------------------------------------------------------------',
    ];

    for (let i = 0; i < hof.recordsList.length; i += 1) {
      const r = hof.recordsList[i];
      const namePadded = r.titleFa.padEnd(20, ' ');
      const attPadded = String(r.attempts).padEnd(6, ' ');
      const vicPadded = String(r.victories).padEnd(8, ' ');
      const scorePadded = r.bestScore.toLocaleString('fa-IR').padEnd(14, ' ');
      const starsText = `${r.bestStars}/۳ ★`.padEnd(9, ' ');
      const winRateText = `${r.winRatePct}٪`;
      lines.push(`${namePadded} ${attPadded} ${vicPadded} ${scorePadded} ${starsText} ${winRateText}`);
    }

    lines.push(
      '',
      `[۴. ارزیابی درخت مهارت‌های زیستی (${hof.unlockedSkillsCount}/${hof.maxSkillLevelsCount})]`,
      '----------------------------------------------------------------',
    );

    for (let i = 0; i < SKILL_BRANCHES.length; i += 1) {
      const b = SKILL_BRANCHES[i];
      const lv = clampSkillLevel(skillLevels[b.id]);
      const statusText = lv === 3 ? '(تکمیل شده)' : '';
      lines.push(`- ${b.nameFa}: سطح ${lv} از ۳ ${statusText}`);
    }

    lines.push(
      '',
      '[۵. جدول سوابق زمانی مأموریت‌ها و تصمیم‌گیری‌های کارآموز]',
      '----------------------------------------------------------------',
    );

    if (profile.activityLog.length === 0) {
      lines.push('هنوز مأموریتی ثبت نشده است.');
    } else {
      lines.push(
        'ردیف   مأموریت              نتیجه        ستاره    امتیاز    +XP     زمان ثبت',
        '----------------------------------------------------------------',
      );
      profile.activityLog.forEach((entry, idx) => {
        const rowNum = String(idx + 1).padStart(2, '0');
        const mLabel = getMissionLabel(entry.missionId, 'fa').padEnd(18, ' ');
        const outcome = (entry.outcome === 'victory' ? 'پیروزی' : 'تلاش مجدد').padEnd(10, ' ');
        const star = `${entry.stars}/۳ ★`.padEnd(8, ' ');
        const sc = String(entry.score).padEnd(8, ' ');
        const xp = `+${entry.xpEarned}`.padEnd(7, ' ');
        const time = formatEntryTimestamp(entry.timestamp, 'fa');
        lines.push(`${rowNum}     ${mLabel} ${outcome} ${star} ${sc} ${xp} ${time}`);
      });
    }

    lines.push(
      '',
      '================================================================',
      'تأییدیه: این کارنامه به صورت برون‌خط توسط شبیه‌ساز زیست‌شهر صادر گردیده است.',
      '================================================================',
    );

    return lines.join('\n');
  }

  // English Transcript
  const lines: string[] = [
    '================================================================',
    '         BIOPOLIS VIRTUAL MEDICAL & PHYSIOLOGY SIMULATOR        ',
    '        OFFICIAL INSTRUCTOR TRANSCRIPT & ACADEMIC AUDIT         ',
    '================================================================',
    `Issued At: ${nowIso}`,
    'Security Level: Confidential - Authorized Instructor Official View',
    '',
    '[1. Trainee Identity & Enrollment]',
    '----------------------------------------------------------------',
    `Trainee Name:       ${name}`,
    `Student ID:         ${code}`,
    `Specialty Class:    ${classSpec.titleEn} (${classSpec.roleEn})`,
    `Rank & Level:       Lv. ${xpInfo.level} — ${xpInfo.rankEn}`,
    `Total XP:           ${profile.xp.toLocaleString('en-US')} XP`,
    `Current Bio Points: ${bioPoints.toLocaleString('en-US')} BP`,
    '',
    '[2. Scientific Mastery Index (SMI)]',
    '----------------------------------------------------------------',
    `Mastery Score:      ${hof.scientificMasteryPct}% / 100%`,
    `Medals Unlocked:    ${hof.unlockedCount} / ${hof.totalCount} Medals`,
    `Total Stars:        ${hof.totalStarsEarned} / 15 ★`,
    `Overall Win Rate:   ${profile.victories} Victories / ${profile.totalMissions} Attempts (${
      profile.totalMissions > 0
        ? Math.round((profile.victories / profile.totalMissions) * 100)
        : 0
    }%)`,
    `Best Score Record:  ${profile.bestScore.toLocaleString('en-US')}`,
    '',
    '[3. 5-Mission Personal Records Summary]',
    '----------------------------------------------------------------',
    'Mission                 Attempts   Wins     Best Score     Stars    Win Rate',
    '----------------------------------------------------------------',
  ];

  for (let i = 0; i < hof.recordsList.length; i += 1) {
    const r = hof.recordsList[i];
    const namePadded = r.titleEn.padEnd(22, ' ');
    const attPadded = String(r.attempts).padEnd(9, ' ');
    const vicPadded = String(r.victories).padEnd(8, ' ');
    const scorePadded = r.bestScore.toLocaleString('en-US').padEnd(14, ' ');
    const starsText = `${r.bestStars}/3 ★`.padEnd(9, ' ');
    const winRateText = `${r.winRatePct}%`;
    lines.push(`${namePadded} ${attPadded} ${vicPadded} ${scorePadded} ${starsText} ${winRateText}`);
  }

  lines.push(
    '',
    `[4. Physiological Skill Tree Mastery (${hof.unlockedSkillsCount}/${hof.maxSkillLevelsCount})]`,
    '----------------------------------------------------------------',
  );

  for (let i = 0; i < SKILL_BRANCHES.length; i += 1) {
    const b = SKILL_BRANCHES[i];
    const lv = clampSkillLevel(skillLevels[b.id]);
    const statusText = lv === 3 ? '(Mastered)' : '';
    lines.push(`- ${b.nameEn}: Lv. ${lv} / 3 ${statusText}`);
  }

  lines.push(
    '',
    '[5. Chronological Mission & Decision Audit Log]',
    '----------------------------------------------------------------',
  );

  if (profile.activityLog.length === 0) {
    lines.push('No missions recorded yet.');
  } else {
    lines.push(
      '#   Mission              Outcome      Stars    Score     +XP     Timestamp',
      '----------------------------------------------------------------',
    );
    profile.activityLog.forEach((entry, idx) => {
      const rowNum = String(idx + 1).padStart(2, '0');
      const mLabel = getMissionLabel(entry.missionId, 'en').padEnd(19, ' ');
      const outcome = (entry.outcome === 'victory' ? 'Victory' : 'Retry').padEnd(11, ' ');
      const star = `${entry.stars}/3 ★`.padEnd(8, ' ');
      const sc = String(entry.score).padEnd(9, ' ');
      const xp = `+${entry.xpEarned}`.padEnd(7, ' ');
      const time = formatEntryTimestamp(entry.timestamp, 'en');
      lines.push(`${rowNum}  ${mLabel} ${outcome} ${star} ${sc} ${xp} ${time}`);
    });
  }

  lines.push(
    '',
    '================================================================',
    'Authentication: Verified by BioPolis Offline Physiology Simulation Engine.',
    '================================================================',
  );

  return lines.join('\n');
}

export function buildAcademicTranscriptJson(
  profile: TraineeProfile,
  skillLevels: SkillLevels,
  bioPoints: number,
): string {
  const hof = computeHallOfFame(profile, skillLevels, bioPoints);
  const xpInfo = computeXpProgress(profile.xp);
  const classSpec = getTraineeClassSpec(profile.traineeClass);

  const payload = {
    institution: 'BioPolis Human Anatomy & Physiology Simulator',
    academicDocType: 'Official Trainee & Instructor Audit Transcript',
    generatedAt: new Date().toISOString(),
    traineeIdentity: {
      displayName: profile.displayName.trim() || null,
      studentCode: profile.studentCode.trim() || null,
      specialtyClass: {
        id: classSpec.id,
        titleFa: classSpec.titleFa,
        titleEn: classSpec.titleEn,
        roleFa: classSpec.roleFa,
        roleEn: classSpec.roleEn,
      },
      level: xpInfo.level,
      rankFa: xpInfo.rankFa,
      rankEn: xpInfo.rankEn,
      xp: profile.xp,
      bioPoints,
    },
    scientificMastery: {
      indexPct: hof.scientificMasteryPct,
      totalStarsEarned: hof.totalStarsEarned,
      maxPossibleStars: 15,
      medalsUnlockedCount: hof.unlockedCount,
      totalMedalsCount: hof.totalCount,
      totalMissions: profile.totalMissions,
      victories: profile.victories,
      overallWinRatePct:
        profile.totalMissions > 0
          ? Math.round((profile.victories / profile.totalMissions) * 100)
          : 0,
      bestScore: profile.bestScore,
    },
    medals: hof.medals.map((m) => ({
      id: m.id,
      titleFa: m.titleFa,
      titleEn: m.titleEn,
      descFa: m.descFa,
      descEn: m.descEn,
      unlocked: m.unlocked,
      progressTextFa: m.progressTextFa,
      progressTextEn: m.progressTextEn,
    })),
    personalMissionRecords: hof.recordsList.map((r) => ({
      missionId: r.missionId,
      titleFa: r.titleFa,
      titleEn: r.titleEn,
      attempts: r.attempts,
      victories: r.victories,
      bestScore: r.bestScore,
      bestStars: r.bestStars,
      winRatePct: r.winRatePct,
    })),
    skillTreeMastery: {
      unlockedLevels: hof.unlockedSkillsCount,
      maxPossibleLevels: hof.maxSkillLevelsCount,
      branches: SKILL_BRANCHES.map((b) => ({
        id: b.id,
        nameFa: b.nameFa,
        nameEn: b.nameEn,
        level: clampSkillLevel(skillLevels[b.id]),
        maxLevel: 3,
      })),
    },
    activityLog: (profile.activityLog ?? []).map((entry) => ({
      id: entry.id,
      timestamp: entry.timestamp,
      dateFormatted: new Date(entry.timestamp).toISOString(),
      missionId: entry.missionId,
      outcome: entry.outcome,
      stars: entry.stars,
      score: entry.score,
      xpEarned: entry.xpEarned,
      bpEarned: entry.bpEarned,
    })),
  };

  return JSON.stringify(payload, null, 2);
}
