import { useEffect } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock3,
  Lock,
  Play,
  RotateCcw,
  Shield,
  Star,
  TimerOff,
  Trophy,
  X,
} from 'lucide-react';
import { useGameStore } from '../../core/gameStore';
import {
  EMERGENCY_CAMPAIGN_STAGE_LIST,
  type EmergencyCampaignRank,
  computeEmergencyCampaignSummary,
} from '../../gameplay/emergencyCampaign';
import {
  EMERGENCY_MISSION_DURATION_SEC,
  getEmergencyCaseSteps,
} from '../../gameplay/emergencyResponseMission';
import { LANGUAGE_META, t } from '../../i18n/translations';

const RANK_STYLE: Record<
  EmergencyCampaignRank,
  {
    border: string;
    surface: string;
    accent: string;
    iconBg: string;
  }
> = {
  bronze: {
    border: 'border-amber-600/45',
    surface: 'bg-amber-950/25',
    accent: 'text-amber-300',
    iconBg: 'border-amber-500/40 bg-amber-500/15 text-amber-300',
  },
  silver: {
    border: 'border-slate-300/45',
    surface: 'bg-slate-800/35',
    accent: 'text-slate-100',
    iconBg: 'border-slate-300/40 bg-slate-400/15 text-slate-100',
  },
  gold: {
    border: 'border-amber-300/55',
    surface: 'bg-amber-500/[0.11]',
    accent: 'text-amber-200',
    iconBg: 'border-amber-300/50 bg-amber-400/20 text-amber-200',
  },
  platinum: {
    border: 'border-cyan-300/60',
    surface: 'bg-cyan-500/[0.12]',
    accent: 'text-cyan-200',
    iconBg: 'border-cyan-300/55 bg-cyan-400/20 text-cyan-200',
  },
};

function CampaignAcuteMiEcgStrip({ language }: { language: 'fa' | 'en' }) {
  const waveform =
    'M0 28 H22 C28 28 31 22 36 20 C42 18 44 28 50 28 H68 L75 33 L82 3 L89 49 L96 22 H112 C134 22 145 17 166 17 C187 17 192 28 210 28 H560';

  return (
    <div className="rounded-xl border border-rose-300/20 bg-[#06110f] p-3">
      <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-semibold text-rose-100">
        <span>{t(language, 'emergency.ecg.title')}</span>
        <span dir="ltr" className="font-mono text-rose-300">
          ST ↑ · II / V2 / V3
        </span>
      </div>
      <svg
        viewBox="0 0 560 112"
        role="img"
        aria-label={t(language, 'emergency.ecg.aria')}
        className="block h-24 w-full"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern
            id="campaign-acute-mi-ecg-grid"
            width="14"
            height="14"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 14 0 L 0 0 0 14"
              fill="none"
              stroke="#14532d"
              strokeOpacity="0.45"
              strokeWidth="0.7"
            />
          </pattern>
        </defs>
        <rect width="560" height="112" fill="url(#campaign-acute-mi-ecg-grid)" />
        <g fill="#a7f3d0" fontSize="10" fontFamily="monospace">
          <text x="5" y="26">
            II
          </text>
          <text x="5" y="62">
            V2
          </text>
          <text x="5" y="98">
            V3
          </text>
        </g>
        <g
          fill="none"
          stroke="#fb7185"
          strokeWidth="1.7"
          vectorEffect="non-scaling-stroke"
        >
          <path d={waveform} transform="translate(32 0)" />
          <path d={waveform} transform="translate(32 36)" />
          <path d={waveform} transform="translate(32 72)" />
        </g>
      </svg>
      <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
        {t(language, 'emergency.ecg.caption')}
      </p>
    </div>
  );
}

function StarStrip({
  earned,
  size = 'sm',
}: {
  earned: 0 | 1 | 2 | 3;
  size?: 'sm' | 'lg';
}) {
  const boxClass =
    size === 'lg' ? 'h-11 w-11 rounded-xl' : 'h-6 w-6 rounded-md';
  const iconClass = size === 'lg' ? 'h-5 w-5' : 'h-3.5 w-3.5';

  return (
    <div
      dir="ltr"
      aria-label={`${earned} / 3`}
      className={`inline-flex items-center ${size === 'lg' ? 'gap-2.5' : 'gap-1'}`}
    >
      {[1, 2, 3].map((idx) => {
        const active = earned >= idx;
        return (
          <span
            key={idx}
            className={`inline-flex items-center justify-center border ${boxClass} ${
              active
                ? 'border-amber-300/50 bg-amber-400/15 text-amber-300'
                : 'border-white/10 bg-slate-900/70 text-slate-600'
            }`}
          >
            <Star
              className={iconClass}
              fill={active ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </span>
        );
      })}
    </div>
  );
}

export function EmergencyCampaignModal() {
  const isOpen = useGameStore((state) => state.isEmergencyCampaignOpen);
  const language = useGameStore((state) => state.language);
  const campaign = useGameStore((state) => state.emergencyCampaign);
  const setEmergencyCampaignOpen = useGameStore(
    (state) => state.setEmergencyCampaignOpen,
  );
  const startEmergencyCampaignStage = useGameStore(
    (state) => state.startEmergencyCampaignStage,
  );
  const submitEmergencyCampaignAction = useGameStore(
    (state) => state.submitEmergencyCampaignAction,
  );
  const tickEmergencyCampaign = useGameStore(
    (state) => state.tickEmergencyCampaign,
  );
  const returnToEmergencyCampaignHub = useGameStore(
    (state) => state.returnToEmergencyCampaignHub,
  );
  const openEmergencyCampaignComplete = useGameStore(
    (state) => state.openEmergencyCampaignComplete,
  );
  const resetEmergencyCampaign = useGameStore(
    (state) => state.resetEmergencyCampaign,
  );

  const isPlayingStage =
    isOpen &&
    campaign.view === 'stage_playing' &&
    campaign.activeMission?.status === 'playing';

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setEmergencyCampaignOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, setEmergencyCampaignOpen]);

  useEffect(() => {
    if (!isPlayingStage) return;

    const intervalId = window.setInterval(() => {
      tickEmergencyCampaign(1);
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isPlayingStage, campaign.activeStageIndex, tickEmergencyCampaign]);

  if (!isOpen) {
    return null;
  }

  const dir = LANGUAGE_META[language].dir;
  const ForwardIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;
  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;
  const summary = computeEmergencyCampaignSummary(campaign);

  const nextPlayableStageIndex = Math.min(
    EMERGENCY_CAMPAIGN_STAGE_LIST.length - 1,
    Math.max(0, campaign.unlockedStageCount - 1),
  );

  const activeMission = campaign.activeMission;
  const activeSteps = activeMission
    ? getEmergencyCaseSteps(activeMission.caseId)
    : [];
  const currentStep =
    activeMission && activeMission.status === 'playing'
      ? activeSteps[activeMission.stepIndex]
      : undefined;
  const guidanceStep =
    activeMission?.feedback === 'correct'
      ? activeSteps[Math.max(0, activeMission.stepIndex - 1)]
      : undefined;
  const completedStepCount = activeMission
    ? Math.min(activeMission.stepIndex, activeSteps.length)
    : 0;
  const timerPercent = activeMission
    ? Math.max(
        0,
        Math.min(
          100,
          (activeMission.timeRemaining / EMERGENCY_MISSION_DURATION_SEC) * 100,
        ),
      )
    : 100;

  const rankTheme = RANK_STYLE[summary.rank];
  const stageResult = campaign.lastStageResult;
  const hasAnyProgress =
    summary.completedCount > 0 ||
    Object.keys(campaign.stageResults).length > 0;

  const handleClose = () => {
    setEmergencyCampaignOpen(false);
  };

  return (
    <div
      dir={dir}
      role="dialog"
      aria-modal="true"
      aria-labelledby="emergency-campaign-title"
      onClick={handleClose}
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#050a14]/85 p-[max(0.75rem,env(safe-area-inset-top,0px))] pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] backdrop-blur-sm select-none"
    >
      <section
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[min(92dvh,820px)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-cyan-400/25 bg-[#0a1224] text-slate-100 shadow-[0_24px_64px_rgba(2,6,23,0.92)]"
      >
        {/* Sticky Modal Header */}
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-white/10 bg-[#0a1224] px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-400/35 bg-rose-500/15 text-rose-200">
              <Shield className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="emergency-campaign-title"
                className="text-base font-bold tracking-tight text-slate-50 [text-wrap:balance] sm:text-lg"
              >
                {t(language, 'emergencyCampaign.title')}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {t(language, 'emergencyCampaign.subtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label={t(language, 'emergencyCampaign.close')}
            title={t(language, 'emergencyCampaign.close')}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 transition-colors duration-150 hover:border-rose-300/45 hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          {/* =============================================================== */}
          {/* VIEW 1: 5-STAGE CAMPAIGN HUB                                    */}
          {/* =============================================================== */}
          {campaign.view === 'hub' && (
            <div className="space-y-5">
              {/* Campaign Progress Metrics Strip */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] font-medium text-slate-400">
                    {t(language, 'emergencyCampaign.stagesCleared')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-cyan-200"
                  >
                    {summary.completedCount}/{summary.totalStages}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] font-medium text-slate-400">
                    {t(language, 'emergencyCampaign.totalStars')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-amber-300"
                  >
                    {summary.totalStars}/{summary.maxStars}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] font-medium text-slate-400">
                    {t(language, 'emergencyCampaign.totalScore')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-emerald-200"
                  >
                    {summary.totalScore}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] font-medium text-slate-400">
                    {t(language, 'emergencyCampaign.currentRank')}
                  </div>
                  <div
                    className={`mt-1 truncate text-sm font-bold ${
                      summary.isComplete ? rankTheme.accent : 'text-slate-300'
                    }`}
                  >
                    {summary.isComplete
                      ? t(language, `emergencyCampaign.rank.${summary.rank}.title`)
                      : `${Math.round((summary.completedCount / summary.totalStages) * 100)}%`}
                  </div>
                </div>
              </div>

              {/* Overall Campaign Progress Bar */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400">
                  <span>{t(language, 'emergencyCampaign.hubProgress')}</span>
                  <span dir="ltr" className="font-mono tabular-nums text-slate-200">
                    {summary.completedCount} / {summary.totalStages}
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={t(language, 'emergencyCampaign.hubProgress')}
                  aria-valuemin={0}
                  aria-valuemax={summary.totalStages}
                  aria-valuenow={summary.completedCount}
                  className="h-1.5 overflow-hidden rounded-full bg-white/10"
                >
                  <div
                    className="h-full rounded-full bg-cyan-400 transition-[width] duration-300"
                    style={{
                      width: `${(summary.completedCount / summary.totalStages) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Training Note */}
              <div className="flex items-start gap-2.5 rounded-xl border border-amber-300/20 bg-amber-300/[0.06] px-3.5 py-2.5 text-xs leading-relaxed text-amber-100/90">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
                  aria-hidden="true"
                />
                <p>{t(language, 'emergency.trainingNote')}</p>
              </div>

              {/* 5 Ordered Stages List */}
              <ol className="divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
                {EMERGENCY_CAMPAIGN_STAGE_LIST.map((stage) => {
                  const bestResult = campaign.stageResults[stage.caseId];
                  const isCleared = bestResult?.outcome === 'success';
                  const isUnlocked = stage.index < campaign.unlockedStageCount;
                  const isNextTarget =
                    !summary.isComplete &&
                    stage.index === nextPlayableStageIndex;

                  return (
                    <li
                      key={stage.caseId}
                      className={`flex flex-col gap-3 px-4 py-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                        isNextTarget
                          ? 'bg-cyan-500/[0.06]'
                          : isUnlocked
                            ? 'bg-transparent'
                            : 'opacity-65'
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <div
                          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border font-mono text-xs font-extrabold tabular-nums ${
                            isCleared
                              ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
                              : isUnlocked
                                ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-100'
                                : 'border-white/10 bg-slate-900/70 text-slate-500'
                          }`}
                        >
                          {isCleared ? (
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          ) : isUnlocked ? (
                            <span>0{stage.index + 1}</span>
                          ) : (
                            <Lock className="h-4 w-4" aria-hidden="true" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400">
                            <span className="font-mono font-semibold text-slate-300">
                              {t(language, 'emergencyCampaign.stageLabel')}{' '}
                              {stage.index + 1}/5
                            </span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                isCleared
                                  ? 'font-semibold text-emerald-300'
                                  : isUnlocked
                                    ? 'font-semibold text-cyan-300'
                                    : 'text-slate-500'
                              }
                            >
                              {isCleared
                                ? t(language, 'emergencyCampaign.status.completed')
                                : isUnlocked
                                  ? t(language, 'emergencyCampaign.status.ready')
                                  : t(language, 'emergencyCampaign.status.locked')}
                            </span>
                            {isCleared && bestResult && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span
                                  dir="ltr"
                                  className="font-mono font-semibold tabular-nums text-slate-200"
                                >
                                  {bestResult.score} pts
                                </span>
                              </>
                            )}
                          </div>

                          <h3 className="mt-0.5 text-sm font-bold text-slate-50">
                            {t(language, `emergency.case.${stage.caseId}.title`)}
                          </h3>
                          <p className="mt-0.5 text-xs leading-relaxed text-slate-300">
                            {isUnlocked
                              ? t(
                                  language,
                                  `emergency.case.${stage.caseId}.summary`,
                                )
                              : t(language, 'emergencyCampaign.unlockHint')}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                        {isCleared && bestResult ? (
                          <StarStrip earned={bestResult.stars} size="sm" />
                        ) : null}

                        <button
                          type="button"
                          disabled={!isUnlocked}
                          onClick={() => startEmergencyCampaignStage(stage.index)}
                          className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-4 py-2 text-xs font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                            !isUnlocked
                              ? 'cursor-not-allowed border-white/10 bg-slate-900/50 text-slate-500'
                              : isNextTarget
                                ? 'border-cyan-400/65 bg-cyan-500/20 text-cyan-50 hover:border-cyan-300 hover:bg-cyan-500/30 active:scale-95'
                                : 'border-white/15 bg-white/[0.05] text-slate-100 hover:border-cyan-300/50 hover:bg-white/[0.1] active:scale-95'
                          }`}
                        >
                          {isCleared ? (
                            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          ) : isUnlocked ? (
                            <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          )}
                          <span>
                            {isCleared
                              ? t(language, 'emergencyCampaign.retryStage')
                              : isUnlocked
                                ? t(language, 'emergencyCampaign.startStage')
                                : t(language, 'emergencyCampaign.status.locked')}
                          </span>
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ol>

              {/* Hub Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-4">
                {hasAnyProgress ? (
                  <button
                    type="button"
                    onClick={resetEmergencyCampaign}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-rose-300/45 hover:bg-rose-500/10 hover:text-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
                  >
                    <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{t(language, 'emergencyCampaign.resetCampaign')}</span>
                  </button>
                ) : (
                  <div />
                )}

                {summary.isComplete ? (
                  <button
                    type="button"
                    onClick={openEmergencyCampaignComplete}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-amber-300/60 bg-amber-400/20 px-5 py-2 text-xs font-bold text-amber-100 transition-colors hover:border-amber-200 hover:bg-amber-400/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:scale-95"
                  >
                    <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t(language, 'emergencyCampaign.viewFinalRank')}</span>
                    <ForwardIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      startEmergencyCampaignStage(nextPlayableStageIndex)
                    }
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-cyan-400/65 bg-cyan-500/20 px-5 py-2 text-xs font-bold text-cyan-50 transition-colors hover:border-cyan-300 hover:bg-cyan-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 active:scale-95"
                  >
                    <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {summary.completedCount === 0
                        ? t(language, 'emergencyCampaign.startStage')
                        : t(language, 'emergencyCampaign.continueCampaign')}{' '}
                      ({nextPlayableStageIndex + 1}/5)
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 2: ACTIVE STAGE EXECUTION (CONNECTED TO REAL ENGINE)       */}
          {/* =============================================================== */}
          {campaign.view === 'stage_playing' && activeMission && (
            <div className="space-y-4">
              {/* Stage Header & Live Countdown */}
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-cyan-300">
                    <span>
                      {t(language, 'emergencyCampaign.stageLabel')}{' '}
                      {campaign.activeStageIndex + 1}/5
                    </span>
                    <span aria-hidden="true" className="mx-1.5 text-slate-500">
                      ·
                    </span>
                    <span className="text-rose-200">
                      {t(
                        language,
                        `emergency.case.${activeMission.caseId}.title`,
                      )}
                    </span>
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-100">
                    {t(
                      language,
                      `emergency.case.${activeMission.caseId}.patient`,
                    )}
                  </p>
                </div>

                <div
                  dir="ltr"
                  className={`flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 font-mono text-sm font-bold tabular-nums ${
                    activeMission.timeRemaining <= 20
                      ? 'border-rose-400/55 bg-rose-500/15 text-rose-200'
                      : 'border-white/10 bg-white/[0.04] text-slate-100'
                  }`}
                >
                  <Clock3
                    className={`h-4 w-4 shrink-0 ${
                      activeMission.timeRemaining <= 20
                        ? 'text-rose-300'
                        : 'text-amber-300'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{Math.ceil(activeMission.timeRemaining)}s</span>
                </div>
              </div>

              {/* Countdown Bar */}
              <div className="h-1 overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full transition-[width] duration-300 ${
                    activeMission.timeRemaining <= 20
                      ? 'bg-rose-400'
                      : 'bg-amber-300'
                  }`}
                  style={{ width: `${timerPercent}%` }}
                />
              </div>

              {/* Clinical Physiology Indices + Training Score */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(
                  [
                    [
                      'oxygenation',
                      'emergency.index.oxygenation',
                      activeMission.oxygenationIndex,
                    ],
                    [
                      'perfusion',
                      'emergency.index.perfusion',
                      activeMission.perfusionIndex,
                    ],
                    [
                      'stability',
                      'emergency.index.stability',
                      activeMission.stabilityIndex,
                    ],
                  ] as const
                ).map(([indexId, labelKey, value]) => (
                  <div
                    key={indexId}
                    className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-300">
                      <span>{t(language, labelKey)}</span>
                      <span dir="ltr" className="font-mono font-bold tabular-nums">
                        {value}
                      </span>
                    </div>
                    <div
                      role="meter"
                      aria-label={t(language, labelKey)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={value}
                      className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10"
                    >
                      <div
                        className={`h-full rounded-full transition-[width] duration-300 ${
                          value >= 75
                            ? 'bg-emerald-400'
                            : value >= 45
                              ? 'bg-amber-300'
                              : 'bg-rose-400'
                        }`}
                        style={{ width: `${value}%` }}
                      />
                    </div>
                  </div>
                ))}

                <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-300/25 bg-amber-300/[0.07] px-3 py-2">
                  <span className="text-[11px] text-amber-100/85">
                    {t(language, 'emergency.trainingScore')}
                  </span>
                  <span
                    dir="ltr"
                    className="font-mono text-sm font-extrabold tabular-nums text-amber-200"
                  >
                    {activeMission.trainingScore}
                  </span>
                </div>
              </div>

              {/* Acute MI Schematic ECG Strip (Stage 4) */}
              {activeMission.caseId === 'acute_mi' && (
                <CampaignAcuteMiEcgStrip language={language} />
              )}

              {/* Step Progress Bar */}
              <div
                role="progressbar"
                aria-label={t(language, 'emergency.progress')}
                aria-valuemin={0}
                aria-valuemax={activeSteps.length}
                aria-valuenow={completedStepCount}
                className="h-1.5 overflow-hidden rounded-full bg-white/10"
              >
                <div
                  className="h-full rounded-full bg-cyan-400 transition-[width] duration-300"
                  style={{
                    width: `${
                      activeSteps.length > 0
                        ? (completedStepCount / activeSteps.length) * 100
                        : 0
                    }%`,
                  }}
                />
              </div>

              {/* Current Clinical Decision Prompt & Choices */}
              {currentStep && (
                <>
                  <div className="rounded-xl border border-white/10 bg-white/[0.035] p-4">
                    <p className="text-xs font-semibold text-slate-400">
                      {t(language, 'emergency.step')}{' '}
                      <span dir="ltr" className="font-mono tabular-nums">
                        {activeMission.stepIndex + 1}/{activeSteps.length}
                      </span>
                    </p>
                    <p className="mt-1.5 text-sm font-semibold leading-relaxed text-slate-50">
                      {t(language, currentStep.descriptionKey)}
                    </p>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {currentStep.choices.map((action) => (
                      <button
                        key={action}
                        type="button"
                        onClick={() => submitEmergencyCampaignAction(action)}
                        className="flex min-h-[48px] items-center justify-start rounded-xl border border-white/15 bg-slate-900/80 px-4 py-3 text-start text-xs font-semibold leading-relaxed text-slate-100 transition-colors duration-150 hover:border-cyan-300/60 hover:bg-cyan-500/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 active:scale-[0.99]"
                      >
                        {t(language, `emergency.action.${action}`)}
                      </button>
                    ))}
                  </div>
                </>
              )}

              {/* Step Feedback Callout */}
              {activeMission.feedback && (
                <div
                  role="status"
                  className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs leading-relaxed ${
                    activeMission.feedback === 'correct'
                      ? 'border-emerald-400/30 bg-emerald-500/[0.09] text-emerald-100'
                      : 'border-amber-400/30 bg-amber-500/[0.09] text-amber-100'
                  }`}
                >
                  {activeMission.feedback === 'correct' ? (
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300"
                      aria-hidden="true"
                    />
                  ) : (
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
                      aria-hidden="true"
                    />
                  )}
                  <p>
                    {activeMission.feedback === 'correct' && guidanceStep
                      ? t(language, guidanceStep.guidanceKey)
                      : t(
                          language,
                          currentStep?.incorrectGuidanceKey ??
                            'emergency.incorrect',
                        )}
                  </p>
                </div>
              )}

              {/* Live Clinical Consequence Domino */}
              {activeMission.dominoEvents.length > 0 && (
                <section
                  aria-label={t(language, 'emergency.domino.title')}
                  className="space-y-2.5 rounded-xl border border-amber-300/20 bg-amber-500/[0.04] p-3.5"
                >
                  <h3 className="flex items-center gap-2 text-xs font-bold text-amber-200">
                    <AlertTriangle
                      className="h-4 w-4 shrink-0 text-amber-300"
                      aria-hidden="true"
                    />
                    <span>{t(language, 'emergency.domino.title')}</span>
                  </h3>
                  <div className="space-y-2">
                    {activeMission.dominoEvents.map((event) => (
                      <div
                        key={event.id}
                        className="border-t border-white/[0.07] pt-2 first:border-t-0 first:pt-0"
                      >
                        <p className="mb-1.5 text-[11px] font-semibold text-amber-200/80">
                          {t(language, `emergency.domino.${event.trigger}`)}{' '}
                          <span aria-hidden="true">·</span>{' '}
                          {t(language, 'emergency.step')} {event.stepIndex + 1}
                        </p>
                        <ol className="space-y-1">
                          {[1, 2, 3].map((stageNum) => (
                            <li
                              key={stageNum}
                              className="flex items-start gap-2 text-xs leading-relaxed text-slate-200"
                            >
                              <span
                                dir="ltr"
                                className="font-mono text-amber-300"
                              >
                                {stageNum}.
                              </span>
                              <span>
                                {t(
                                  language,
                                  `emergency.domino.${activeMission.caseId}.${stageNum}`,
                                )}
                              </span>
                            </li>
                          ))}
                        </ol>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Stage Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                <p className="text-xs text-slate-400">
                  {t(language, 'emergency.mistakes')}:{' '}
                  <span
                    dir="ltr"
                    className="font-mono font-bold tabular-nums text-slate-200"
                  >
                    {activeMission.mistakes}
                  </span>
                </p>

                <button
                  type="button"
                  onClick={returnToEmergencyCampaignHub}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-cyan-300/45 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                >
                  <BackIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t(language, 'emergencyCampaign.backToHub')}</span>
                </button>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 3: STAGE RESULT SCREEN (STARS + SCORE + NEXT ACTION)       */}
          {/* =============================================================== */}
          {campaign.view === 'stage_result' && stageResult && (
            <div className="space-y-5 text-center">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${
                    stageResult.outcome === 'success'
                      ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-300'
                      : 'border-rose-400/45 bg-rose-500/15 text-rose-300'
                  }`}
                >
                  {stageResult.outcome === 'success' ? (
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  ) : (
                    <TimerOff className="h-6 w-6" aria-hidden="true" />
                  )}
                </div>

                <p className="mt-3 text-xs font-semibold text-slate-400">
                  {t(language, 'emergencyCampaign.stageLabel')}{' '}
                  {stageResult.stageIndex + 1}/5 ·{' '}
                  {t(language, `emergency.case.${stageResult.caseId}.title`)}
                </p>

                <h3
                  className={`mt-1 text-lg font-extrabold tracking-tight [text-wrap:balance] sm:text-xl ${
                    stageResult.outcome === 'success'
                      ? 'text-emerald-200'
                      : 'text-rose-200'
                  }`}
                >
                  {t(
                    language,
                    stageResult.outcome === 'success'
                      ? 'emergencyCampaign.stageClearedTitle'
                      : 'emergencyCampaign.stageTimeoutTitle',
                  )}
                </h3>

                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-300">
                  {stageResult.outcome === 'success'
                    ? summary.isComplete && stageResult.stageIndex === 4
                      ? t(language, 'emergencyCampaign.stageFinalClearedNote')
                      : t(language, 'emergencyCampaign.stageClearedNote')
                    : t(language, 'emergencyCampaign.stageTimeoutNote')}
                </p>

                <div className="mt-4">
                  <StarStrip earned={stageResult.stars} size="lg" />
                </div>
              </div>

              {/* 4-Metric Stage Debrief */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'emergencyCampaign.stageScore')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-cyan-200"
                  >
                    {stageResult.score}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'emergencyCampaign.timeLeft')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-emerald-200"
                  >
                    {stageResult.timeRemaining}s
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'emergency.mistakes')}
                  </div>
                  <div
                    dir="ltr"
                    className={`mt-1 font-mono text-lg font-extrabold tabular-nums ${
                      stageResult.mistakes === 0
                        ? 'text-emerald-200'
                        : 'text-amber-200'
                    }`}
                  >
                    {stageResult.mistakes}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'emergencyCampaign.stability')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-slate-100"
                  >
                    {stageResult.stabilityIndex}%
                  </div>
                </div>
              </div>

              {/* Result Action Buttons */}
              <div className="flex flex-col gap-2.5 border-t border-white/10 pt-4 sm:flex-row sm:justify-center">
                {stageResult.outcome === 'success' &&
                  stageResult.stageIndex <
                    EMERGENCY_CAMPAIGN_STAGE_LIST.length - 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        startEmergencyCampaignStage(stageResult.stageIndex + 1)
                      }
                      className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-cyan-400/65 bg-cyan-500/20 px-5 py-2.5 text-xs font-bold text-cyan-50 transition-colors hover:border-cyan-300 hover:bg-cyan-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 active:scale-95"
                    >
                      <span>{t(language, 'emergencyCampaign.nextStage')}</span>
                      <ForwardIcon
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                    </button>
                  )}

                {stageResult.outcome === 'success' && summary.isComplete && (
                  <button
                    type="button"
                    onClick={openEmergencyCampaignComplete}
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-amber-300/65 bg-amber-400/20 px-5 py-2.5 text-xs font-bold text-amber-100 transition-colors hover:border-amber-200 hover:bg-amber-400/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:scale-95"
                  >
                    <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t(language, 'emergencyCampaign.viewFinalRank')}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    startEmergencyCampaignStage(stageResult.stageIndex)
                  }
                  className={`inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border px-4 py-2.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-95 ${
                    stageResult.outcome === 'timeout'
                      ? 'border-rose-400/60 bg-rose-500/20 text-rose-100 hover:border-rose-300 hover:bg-rose-500/30 focus-visible:outline-rose-300'
                      : 'border-white/15 bg-white/[0.04] text-slate-100 hover:border-cyan-300/50 hover:bg-white/[0.08] focus-visible:outline-cyan-400'
                  }`}
                >
                  <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t(language, 'emergencyCampaign.retryStage')}</span>
                </button>

                <button
                  type="button"
                  onClick={returnToEmergencyCampaignHub}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-white/30 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-200"
                >
                  <BackIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t(language, 'emergencyCampaign.backToHub')}</span>
                </button>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 4: CAMPAIGN COMPLETE & FINAL RANK (BRONZE → PLATINUM)      */}
          {/* =============================================================== */}
          {campaign.view === 'campaign_complete' && (
            <div className="space-y-5">
              {/* Commendation Rank Hero */}
              <div
                className={`rounded-2xl border p-5 text-center ${rankTheme.border} ${rankTheme.surface}`}
              >
                <div className="flex flex-col items-center">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${rankTheme.iconBg}`}
                  >
                    {summary.rank === 'platinum' || summary.rank === 'gold' ? (
                      <Trophy className="h-7 w-7" aria-hidden="true" />
                    ) : (
                      <Award className="h-7 w-7" aria-hidden="true" />
                    )}
                  </div>

                  <p className="mt-3 text-xs font-semibold text-slate-300">
                    {t(language, 'emergencyCampaign.completeTitle')}
                  </p>
                  <h3
                    className={`mt-1 text-2xl font-extrabold tracking-tight [text-wrap:balance] ${rankTheme.accent}`}
                  >
                    {t(language, `emergencyCampaign.rank.${summary.rank}.title`)}
                  </h3>
                  <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-200">
                    {t(language, `emergencyCampaign.rank.${summary.rank}.desc`)}
                  </p>
                </div>
              </div>

              {/* 4-Metric Campaign Totals */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-center">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'emergencyCampaign.totalScore')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-cyan-200"
                  >
                    {summary.totalScore}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-center">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'emergencyCampaign.totalStars')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-amber-300"
                  >
                    {summary.totalStars}/{summary.maxStars}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-center">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'emergencyCampaign.totalMistakes')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-slate-100"
                  >
                    {summary.totalMistakes}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-center">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'emergencyCampaign.avgStability')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-emerald-200"
                  >
                    {summary.averageStability}%
                  </div>
                </div>
              </div>

              {/* 5-Stage Performance Ledger */}
              <div>
                <h4 className="mb-2 text-xs font-bold text-slate-300">
                  {t(language, 'emergencyCampaign.stageBreakdown')}
                </h4>
                <ol className="divide-y divide-white/[0.08] overflow-hidden rounded-xl border border-white/10 bg-white/[0.025]">
                  {EMERGENCY_CAMPAIGN_STAGE_LIST.map((stage) => {
                    const res = campaign.stageResults[stage.caseId];
                    return (
                      <li
                        key={stage.caseId}
                        className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span
                            dir="ltr"
                            className="font-mono text-[11px] font-bold text-slate-400"
                          >
                            0{stage.index + 1}
                          </span>
                          <span className="truncate font-semibold text-slate-100">
                            {t(language, `emergency.case.${stage.caseId}.title`)}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-3">
                          <StarStrip earned={res?.stars ?? 0} size="sm" />
                          <span
                            dir="ltr"
                            className="min-w-[4.5rem] text-end font-mono font-bold tabular-nums text-cyan-200"
                          >
                            {res?.score ?? 0} pts
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Final Footer Actions */}
              <div className="flex flex-col gap-2.5 border-t border-white/10 pt-4 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    resetEmergencyCampaign();
                    startEmergencyCampaignStage(0);
                  }}
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-cyan-400/65 bg-cyan-500/20 px-4 py-2.5 text-xs font-bold text-cyan-50 transition-colors hover:border-cyan-300 hover:bg-cyan-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 active:scale-95"
                >
                  <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t(language, 'emergencyCampaign.resetCampaign')}</span>
                </button>

                <button
                  type="button"
                  onClick={returnToEmergencyCampaignHub}
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-100 transition-colors hover:border-cyan-300/45 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                >
                  <BackIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t(language, 'emergencyCampaign.backToHub')}</span>
                </button>

                <button
                  type="button"
                  onClick={handleClose}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/10 bg-slate-900/70 px-5 py-2.5 text-xs font-semibold text-slate-300 transition-colors hover:border-white/25 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-200"
                >
                  <span>{t(language, 'settings.close')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default EmergencyCampaignModal;
