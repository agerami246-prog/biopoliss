import { useEffect, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Award,
  Compass,
  Dna,
  Flag,
  Flame,
  FlaskConical,
  Radar,
  RotateCcw,
  Shield,
  Sparkles,
  Star,
  TimerOff,
  Trophy,
} from 'lucide-react';
import { type BossId, useGameStore } from '../../core/gameStore';
import { hasAffordableSkillUpgrade } from '../../gameplay/skillTree';
import {
  computeMissionXpEarned,
  computeXpProgress,
} from '../../gameplay/traineeProfile';
import { LANGUAGE_META, t } from '../../i18n/translations';

const BOSS_ROTATION: readonly BossId[] = [
  'thrombus_clot',
  'coronary_plaque',
  'cytokine_storm',
];

function getNextBossId(current: BossId): BossId {
  const idx = BOSS_ROTATION.indexOf(current);
  return BOSS_ROTATION[(idx + 1) % BOSS_ROTATION.length];
}

export function MissionResultModal() {
  const activeGameMode = useGameStore((state) => state.activeGameMode);
  const activeHeroMission = useGameStore((state) => state.activeHeroMission);
  const oxygenMission = useGameStore((state) => state.oxygenMission);
  const immuneMission = useGameStore((state) => state.immuneMission);
  const plateletMission = useGameStore((state) => state.plateletMission);
  const waveDefenseMission = useGameStore((state) => state.waveDefenseMission);
  const bossFightMission = useGameStore((state) => state.bossFightMission);
  const abcdeMission = useGameStore((state) => state.abcdeMission);
  const cprAedMission = useGameStore((state) => state.cprAedMission);
  const bioPoints = useGameStore((state) => state.bioPoints);
  const lastEarnedBioPoints = useGameStore(
    (state) => state.lastEarnedBioPoints,
  );
  const traineeProfile = useGameStore((state) => state.traineeProfile);
  const lastEarnedXp = useGameStore((state) => state.lastEarnedXp);
  const justLeveledUp = useGameStore((state) => state.justLeveledUp);
  const skillLevels = useGameStore((state) => state.skillLevels);
  const screen = useGameStore((state) => state.screen);
  const language = useGameStore((state) => state.language);
  const startOxygenMission = useGameStore((state) => state.startOxygenMission);
  const startImmuneMission = useGameStore((state) => state.startImmuneMission);
  const startPlateletMission = useGameStore(
    (state) => state.startPlateletMission,
  );
  const startWaveDefenseMission = useGameStore(
    (state) => state.startWaveDefenseMission,
  );
  const startBossFightMission = useGameStore(
    (state) => state.startBossFightMission,
  );
  const startAbcdeMission = useGameStore((state) => state.startAbcdeMission);
  const startCprAedMission = useGameStore((state) => state.startCprAedMission);
  const setFreeRoamMission = useGameStore((state) => state.setFreeRoamMission);
  const setSkillTreeOpen = useGameStore((state) => state.setSkillTreeOpen);
  const awardMissionBioPoints = useGameStore(
    (state) => state.awardMissionBioPoints,
  );
  const recordMissionProgress = useGameStore(
    (state) => state.recordMissionProgress,
  );

  const canUpgradeSkills = hasAffordableSkillUpgrade(bioPoints, skillLevels);

  const isOxygen = activeHeroMission === 'oxygen_courier';
  const isImmune = activeHeroMission === 'immune_patrol';
  const isPlatelet = activeHeroMission === 'platelet_rescue';
  const isWaveDefense = activeHeroMission === 'wave_defense';
  const isBossFight = activeHeroMission === 'boss_fight';
  const isAbcde = activeHeroMission === 'abcde';
  const isCprAed = activeHeroMission === 'cpr_aed';

  const activeStatus = isCprAed
    ? cprAedMission.status
    : isAbcde
    ? abcdeMission.status
    : isBossFight
      ? bossFightMission.status
      : isPlatelet
        ? plateletMission.status
        : isWaveDefense
          ? waveDefenseMission.status
          : isImmune
            ? immuneMission.status
            : isOxygen
              ? oxygenMission.status
              : 'idle';

  const isVisible =
    screen === 'playing' &&
    activeGameMode === 'hero_arena' &&
    (isOxygen ||
      isImmune ||
      isPlatelet ||
      isWaveDefense ||
      isBossFight ||
      isAbcde ||
      isCprAed) &&
    (activeStatus === 'victory' || activeStatus === 'timeout');

  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!isVisible) {
      setRevealed(false);
      return;
    }
    const rafId = window.requestAnimationFrame(() => {
      setRevealed(true);
    });
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [isVisible, activeStatus, activeHeroMission]);

  const isVictory = activeStatus === 'victory';
  const stars = isCprAed
    ? cprAedMission.stars
    : isAbcde
    ? abcdeMission.stars
    : isBossFight
      ? bossFightMission.stars
      : isPlatelet
        ? plateletMission.stars
        : isWaveDefense
          ? waveDefenseMission.stars
          : isImmune
            ? immuneMission.stars
            : oxygenMission.stars;
  const score = isCprAed
    ? cprAedMission.score
    : isAbcde
    ? abcdeMission.score
    : isBossFight
      ? bossFightMission.score
      : isPlatelet
        ? plateletMission.score
        : isWaveDefense
          ? waveDefenseMission.score
          : isImmune
            ? immuneMission.score
            : oxygenMission.score;
  const timeRemaining = isCprAed
    ? cprAedMission.timeRemaining
    : isAbcde
    ? abcdeMission.timeRemaining
    : isBossFight
      ? bossFightMission.timeRemaining
      : isPlatelet
        ? plateletMission.timeRemaining
        : isImmune
          ? immuneMission.timeRemaining
          : oxygenMission.timeRemaining;
  const tissueHealth = immuneMission.tissueHealth;
  const bloodVolume = plateletMission.bloodVolume;
  const organHealth = waveDefenseMission.organHealth;
  const vesselIntegrity = bossFightMission.vesselIntegrity;
  const brainOxygenation = Math.round(abcdeMission.brainOxygenation);
  const wavesCleared = isVictory
    ? waveDefenseMission.totalWaves
    : Math.max(0, waveDefenseMission.currentWave - 1);

  const earnedBioPoints =
    lastEarnedBioPoints > 0
      ? lastEarnedBioPoints
      : isVictory
        ? Math.max(40, Math.round(score / 4))
        : 25;

  useEffect(() => {
    if (!isVisible) return;
    awardMissionBioPoints(score, stars, isVictory);
    if (
      activeHeroMission === 'oxygen_courier' ||
      activeHeroMission === 'immune_patrol' ||
      activeHeroMission === 'platelet_rescue' ||
      activeHeroMission === 'wave_defense' ||
      activeHeroMission === 'boss_fight' ||
      activeHeroMission === 'abcde' ||
      activeHeroMission === 'cpr_aed'
    ) {
      recordMissionProgress(
        activeHeroMission,
        score,
        stars,
        isVictory,
        earnedBioPoints,
      );
    }
  }, [
    isVisible,
    activeHeroMission,
    score,
    stars,
    isVictory,
    earnedBioPoints,
    awardMissionBioPoints,
    recordMissionProgress,
  ]);

  if (!isVisible) {
    return null;
  }

  const dir = LANGUAGE_META[language].dir;
  const NextBossIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;
  const earnedXp =
    lastEarnedXp > 0
      ? lastEarnedXp
      : computeMissionXpEarned(score, stars, isVictory);
  const xpProgress = computeXpProgress(traineeProfile.xp);

  const bossDisplayName =
    language === 'fa'
      ? bossFightMission.bossNameFa
      : bossFightMission.bossNameEn;

  const missionTitle = isCprAed
    ? t(language, 'mission.cprAed')
    : isAbcde
    ? t(language, 'mission.abcdeTitle')
    : isBossFight
      ? `${t(language, 'mission.bossFightTitle')} · ${bossDisplayName}`
      : isPlatelet
        ? t(language, 'mission.plateletRescue')
        : isWaveDefense
          ? t(language, 'mission.waveDefenseTitle')
          : isImmune
            ? t(language, 'mission.immunePatrol')
            : t(language, 'mission.oxygenCourier');

  const heading = isCprAed
    ? isVictory
      ? t(language, 'mission.cprAed.victoryTitle')
      : t(language, 'mission.cprAed.timeoutTitle')
    : isAbcde
    ? isVictory
      ? t(language, 'mission.abcde.victoryTitle')
      : t(language, 'mission.abcde.timeoutTitle')
    : isBossFight
      ? isVictory
        ? t(language, 'mission.boss.victoryTitle')
        : t(language, 'mission.boss.timeoutTitle')
      : isPlatelet
        ? isVictory
          ? t(language, 'mission.platelet.victoryTitle')
          : t(language, 'mission.platelet.timeoutTitle')
        : isWaveDefense
          ? isVictory
            ? t(language, 'mission.wave.victoryTitle')
            : t(language, 'mission.wave.timeoutTitle')
          : isImmune
            ? isVictory
              ? t(language, 'mission.immune.victoryTitle')
              : t(language, 'mission.immune.timeoutTitle')
            : isVictory
              ? t(language, 'mission.victoryTitle')
              : t(language, 'mission.timeoutTitle');

  const subtitle = isCprAed
    ? isVictory
      ? t(language, 'mission.cprAed.victorySubtitle')
      : t(language, 'mission.cprAed.timeoutSubtitle')
    : isAbcde
    ? isVictory
      ? t(language, 'mission.abcde.victorySubtitle')
      : t(language, 'mission.abcde.timeoutSubtitle')
    : isBossFight
      ? isVictory
        ? t(language, 'mission.boss.victorySubtitle')
        : t(language, 'mission.boss.timeoutSubtitle')
      : isPlatelet
        ? isVictory
          ? t(language, 'mission.platelet.victorySubtitle')
          : t(language, 'mission.platelet.timeoutSubtitle')
        : isWaveDefense
          ? isVictory
            ? t(language, 'mission.wave.victorySubtitle')
            : t(language, 'mission.wave.timeoutSubtitle')
          : isImmune
            ? isVictory
              ? t(language, 'mission.immune.victorySubtitle')
              : t(language, 'mission.immune.timeoutSubtitle')
            : isVictory
              ? t(language, 'mission.victorySubtitle')
              : t(language, 'mission.timeoutSubtitle');

  const scienceFact = isCprAed
    ? t(language, 'mission.cprAed.scienceFact')
    : isAbcde
    ? t(language, 'mission.abcde.scienceFact')
    : isBossFight
      ? t(language, `mission.boss.fact.${bossFightMission.bossId}`)
      : isPlatelet
        ? t(language, 'mission.platelet.scienceFact')
        : isWaveDefense
          ? t(language, 'mission.wave.scienceFact')
          : isImmune
            ? t(language, 'mission.immune.scienceFact')
            : t(language, 'mission.scienceFact');

  const dialogAria = isCprAed
    ? t(language, 'mission.cprAed.resultDialogAria')
    : isAbcde
    ? t(language, 'mission.abcde.resultDialogAria')
    : isBossFight
      ? t(language, 'mission.boss.resultDialogAria')
      : isPlatelet
        ? t(language, 'mission.platelet.resultDialogAria')
        : isWaveDefense
          ? t(language, 'mission.wave.resultDialogAria')
          : isImmune
            ? t(language, 'mission.immune.resultDialogAria')
            : t(language, 'mission.resultDialogAria');

  const handlePlayAgain = isCprAed
    ? startCprAedMission
    : isAbcde
    ? startAbcdeMission
    : isBossFight
      ? () => startBossFightMission(bossFightMission.bossId)
      : isPlatelet
        ? startPlateletMission
        : isWaveDefense
          ? startWaveDefenseMission
          : isImmune
            ? startImmuneMission
            : startOxygenMission;

  const nextBossId = getNextBossId(bossFightMission.bossId);

  return (
    <div
      dir={dir}
      role="dialog"
      aria-modal="true"
      aria-label={dialogAria}
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#050a14]/78 p-4 select-none"
    >
      <section
        className={`w-full max-w-md rounded-2xl border bg-[#0a1224]/95 p-5 text-center shadow-[0_24px_64px_rgba(2,6,23,0.85)] transition-all duration-200 sm:p-6 ${
          isVictory ? 'border-emerald-400/35' : 'border-rose-400/35'
        } ${revealed ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}
      >
        {/* Status Icon + Active Mission Label + Heading */}
        <div className="flex flex-col items-center">
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-slate-900/80 px-2.5 py-0.5 text-[11px] font-bold text-slate-200">
            {isAbcde ? (
              <Activity
                className="h-3.5 w-3.5 shrink-0 text-cyan-300"
                aria-hidden="true"
              />
            ) : isBossFight ? (
              <Flame
                className="h-3.5 w-3.5 shrink-0 text-rose-300"
                aria-hidden="true"
              />
            ) : isPlatelet ? (
              <Sparkles
                className="h-3.5 w-3.5 shrink-0 text-amber-300"
                aria-hidden="true"
              />
            ) : isWaveDefense ? (
              <Radar
                className="h-3.5 w-3.5 shrink-0 text-emerald-300"
                aria-hidden="true"
              />
            ) : isImmune ? (
              <Shield
                className="h-3.5 w-3.5 shrink-0 text-sky-300"
                aria-hidden="true"
              />
            ) : (
              <Flag
                className="h-3.5 w-3.5 shrink-0 text-rose-300"
                aria-hidden="true"
              />
            )}
            <span>{missionTitle}</span>
          </div>

          <div
            className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${
              isVictory
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                : 'border-rose-400/40 bg-rose-500/15 text-rose-300'
            }`}
          >
            {isVictory ? (
              <Trophy className="h-6 w-6" aria-hidden="true" />
            ) : (
              <TimerOff className="h-6 w-6" aria-hidden="true" />
            )}
          </div>

          <h2
            className={`mt-3 text-lg font-bold tracking-tight [text-wrap:balance] sm:text-xl ${
              isVictory ? 'text-emerald-200' : 'text-rose-200'
            }`}
          >
            {heading}
          </h2>

          <p className="mt-1.5 text-xs leading-6 text-slate-300">
            {subtitle}
          </p>
        </div>

        {/* 1-3 Animated Stars Row */}
        <div
          aria-label={`${stars} / 3`}
          className="mt-4 flex items-center justify-center gap-3"
        >
          {[1, 2, 3].map((starIndex) => {
            const earned = isVictory && stars >= starIndex;
            const delayClass =
              starIndex === 1
                ? 'delay-75'
                : starIndex === 2
                  ? 'delay-150'
                  : 'delay-200';
            return (
              <div
                key={starIndex}
                className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-all duration-300 ${delayClass} ${
                  earned
                    ? 'border-amber-300/60 bg-amber-400/15 text-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.3)]'
                    : 'border-white/10 bg-slate-900/70 text-slate-600'
                } ${
                  revealed
                    ? earned
                      ? 'scale-105 opacity-100'
                      : 'scale-100 opacity-75'
                    : 'scale-50 opacity-0'
                }`}
              >
                <Star
                  className="h-6 w-6"
                  fill={earned ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
              </div>
            );
          })}
        </div>

        {/* Final Score, Remaining Time / Waves Cleared & Mission-Specific Vital Readout */}
        <div
          className={`mt-4 grid gap-2.5 ${
            isImmune || isPlatelet || isWaveDefense || isBossFight || isAbcde
              ? 'grid-cols-3'
              : 'grid-cols-2'
          }`}
        >
          <div className="rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2.5">
            <div className="text-[11px] font-medium text-slate-400">
              {t(language, 'mission.scoreLabel')}
            </div>
            <div
              dir="ltr"
              className="mt-0.5 font-mono text-lg font-extrabold tabular-nums text-cyan-200"
            >
              {score}
            </div>
          </div>

          {isWaveDefense ? (
            <div className="rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2.5">
              <div className="text-[11px] font-medium text-slate-400">
                {t(language, 'mission.wave.wavesClearedLabel')}
              </div>
              <div
                dir="ltr"
                className={`mt-0.5 font-mono text-lg font-extrabold tabular-nums ${
                  isVictory ? 'text-emerald-200' : 'text-amber-200'
                }`}
              >
                {wavesCleared}/{waveDefenseMission.totalWaves}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2.5">
              <div className="text-[11px] font-medium text-slate-400">
                {t(language, 'mission.timeLeftLabel')}
              </div>
              <div
                dir="ltr"
                className={`mt-0.5 font-mono text-lg font-extrabold tabular-nums ${
                  timeRemaining <= 0 ? 'text-rose-300' : 'text-emerald-200'
                }`}
              >
                {timeRemaining.toFixed(1)}s
              </div>
            </div>
          )}

          {isImmune && (
            <div className="rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2.5">
              <div className="text-[11px] font-medium text-slate-400">
                {t(language, 'mission.immune.tissueHealth')}
              </div>
              <div
                dir="ltr"
                className={`mt-0.5 font-mono text-lg font-extrabold tabular-nums ${
                  tissueHealth >= 70
                    ? 'text-emerald-200'
                    : tissueHealth >= 40
                      ? 'text-amber-200'
                      : 'text-rose-300'
                }`}
              >
                {tissueHealth}%
              </div>
            </div>
          )}

          {isPlatelet && (
            <div className="rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2.5">
              <div className="text-[11px] font-medium text-slate-400">
                {t(language, 'mission.platelet.bloodVolume')}
              </div>
              <div
                dir="ltr"
                className={`mt-0.5 font-mono text-lg font-extrabold tabular-nums ${
                  bloodVolume >= 75
                    ? 'text-emerald-200'
                    : bloodVolume >= 40
                      ? 'text-rose-300'
                      : 'text-amber-300'
                }`}
              >
                {bloodVolume}%
              </div>
            </div>
          )}

          {isWaveDefense && (
            <div className="rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2.5">
              <div className="text-[11px] font-medium text-slate-400">
                {t(language, 'mission.wave.organHealth')}
              </div>
              <div
                dir="ltr"
                className={`mt-0.5 font-mono text-lg font-extrabold tabular-nums ${
                  organHealth >= 75
                    ? 'text-emerald-200'
                    : organHealth >= 45
                      ? 'text-amber-200'
                      : 'text-rose-300'
                }`}
              >
                {organHealth}%
              </div>
            </div>
          )}

          {isBossFight && (
            <div className="rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2.5">
              <div className="text-[11px] font-medium text-slate-400">
                {t(language, 'mission.boss.vesselIntegrity')}
              </div>
              <div
                dir="ltr"
                className={`mt-0.5 font-mono text-lg font-extrabold tabular-nums ${
                  vesselIntegrity >= 75
                    ? 'text-emerald-200'
                    : vesselIntegrity >= 45
                      ? 'text-amber-200'
                      : 'text-rose-300'
                }`}
              >
                {vesselIntegrity}%
              </div>
            </div>
          )}

          {isAbcde && (
            <div className="rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2.5">
              <div className="text-[11px] font-medium text-slate-400">
                {t(language, 'mission.abcde.brainO2')}
              </div>
              <div
                dir="ltr"
                className={`mt-0.5 font-mono text-lg font-extrabold tabular-nums ${
                  brainOxygenation >= 65
                    ? 'text-emerald-200'
                    : brainOxygenation >= 35
                      ? 'text-amber-200'
                      : 'text-rose-300'
                }`}
              >
                {brainOxygenation}%
              </div>
            </div>
          )}
        </div>

        {/* Bio Points + RPG XP Earned Reward Strip */}
        <div className="mt-3 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-2.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-amber-100">
              <Sparkles
                className="h-4 w-4 shrink-0 text-amber-300"
                aria-hidden="true"
              />
              <span>{t(language, 'earnedPointsLabel')}</span>
            </div>
            <div className="flex items-center gap-2">
              <span
                dir="ltr"
                className="font-mono text-sm font-extrabold tabular-nums text-amber-300"
              >
                +{earnedBioPoints} {t(language, 'bpUnit')}
              </span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span
                dir="ltr"
                className="font-mono text-sm font-extrabold tabular-nums text-violet-300"
              >
                +{earnedXp} {t(language, 'xpUnit')}
              </span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span
                dir="ltr"
                className="font-mono text-[11px] font-bold tabular-nums text-slate-300"
              >
                {bioPoints} {t(language, 'bpUnit')}
              </span>
            </div>
          </div>

          {justLeveledUp && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center justify-between gap-2 rounded-xl border border-violet-400/60 bg-violet-500/20 px-3.5 py-2 text-xs font-bold text-violet-100 shadow-[0_0_24px_rgba(139,92,246,0.35)]"
            >
              <span className="inline-flex items-center gap-2">
                <Award
                  className="h-4 w-4 shrink-0 text-amber-300"
                  aria-hidden="true"
                />
                <span>{t(language, 'levelUpBadge')}</span>
              </span>
              <span
                dir="ltr"
                className="font-mono text-xs font-extrabold tabular-nums text-amber-200"
              >
                {t(language, 'levelShort')} {xpProgress.level} ·{' '}
                {language === 'fa' ? xpProgress.rankFa : xpProgress.rankEn}
              </span>
            </div>
          )}
        </div>

        {/* Bilingual Mission Scientific Fact */}
        <div className="mt-3 rounded-xl border border-cyan-400/20 bg-slate-900/75 p-3.5 text-start">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-cyan-300">
            <FlaskConical className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t(language, 'mission.factLabel')}</span>
          </div>
          <p className="mt-1.5 text-xs leading-6 text-slate-200">
            {scienceFact}
          </p>
        </div>

        {/* Thumb-Friendly Action Buttons: Play Again, Next Boss (if Boss Fight), Skill Tree & Free Roam */}
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={handlePlayAgain}
            className={`flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border px-4 py-2 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 ${
              isAbcde
                ? 'border-cyan-400/65 bg-cyan-500/20 text-cyan-50 hover:border-cyan-300 hover:bg-cyan-500/30 focus-visible:outline-cyan-400'
                : isPlatelet
                  ? 'border-amber-400/65 bg-amber-500/20 text-amber-50 hover:border-amber-300 hover:bg-amber-500/30 focus-visible:outline-amber-400'
                  : isWaveDefense
                    ? 'border-emerald-400/65 bg-emerald-500/20 text-emerald-50 hover:border-emerald-300 hover:bg-emerald-500/30 focus-visible:outline-emerald-400'
                    : isImmune
                      ? 'border-sky-400/65 bg-sky-500/20 text-sky-50 hover:border-sky-300 hover:bg-sky-500/30 focus-visible:outline-sky-400'
                      : 'border-rose-400/65 bg-rose-500/20 text-rose-50 hover:border-rose-300 hover:bg-rose-500/30 focus-visible:outline-rose-400'
            }`}
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t(language, 'mission.playAgain')}</span>
          </button>

          {isBossFight ? (
            <button
              type="button"
              onClick={() => startBossFightMission(nextBossId)}
              className="flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-cyan-400/65 bg-cyan-500/20 px-4 py-2 text-xs font-bold text-cyan-50 transition-all duration-150 hover:border-cyan-300 hover:bg-cyan-500/30 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              <span>
                {t(language, 'mission.boss.nextBoss')} ·{' '}
                {t(language, `mission.boss.${nextBossId}.short`)}
              </span>
              <NextBossIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSkillTreeOpen(true)}
              className={`relative flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border px-4 py-2 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
                canUpgradeSkills
                  ? 'border-emerald-400/75 bg-emerald-500/20 text-emerald-50 shadow-[0_0_20px_rgba(16,185,129,0.28)] hover:border-emerald-300 hover:bg-emerald-500/30'
                  : 'border-emerald-400/35 bg-slate-900/90 text-emerald-100 hover:border-emerald-300/65 hover:bg-slate-800/90'
              }`}
            >
              <Dna className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
              <span>{t(language, 'skillTreeTitle')}</span>
              {canUpgradeSkills && (
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]"
                />
              )}
            </button>
          )}

          {isBossFight && (
            <button
              type="button"
              onClick={() => setSkillTreeOpen(true)}
              className={`relative flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border px-4 py-2 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
                canUpgradeSkills
                  ? 'border-emerald-400/75 bg-emerald-500/20 text-emerald-50 shadow-[0_0_20px_rgba(16,185,129,0.28)] hover:border-emerald-300 hover:bg-emerald-500/30'
                  : 'border-emerald-400/35 bg-slate-900/90 text-emerald-100 hover:border-emerald-300/65 hover:bg-slate-800/90'
              }`}
            >
              <Dna className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
              <span>{t(language, 'skillTreeTitle')}</span>
              {canUpgradeSkills && (
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]"
                />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={setFreeRoamMission}
            className={`flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-cyan-400/35 bg-slate-900/90 px-4 py-2 text-xs font-semibold text-slate-100 transition-all duration-150 hover:border-cyan-300/60 hover:bg-slate-800/90 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
              isBossFight ? '' : 'sm:col-span-2'
            }`}
          >
            <Compass className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
            <span>{t(language, 'mission.backToFreeRoam')}</span>
          </button>
        </div>
      </section>
    </div>
  );
}

export default MissionResultModal;
