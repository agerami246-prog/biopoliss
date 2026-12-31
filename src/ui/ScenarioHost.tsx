import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Lightbulb,
  Play,
  RotateCcw,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import {
  BIOLOGICAL_SYSTEMS_META,
  type SystemId,
  gameStore,
  useGameStore,
} from '../core/gameStore';
import { physiologyEngine } from '../core/physiology';
import {
  SCENARIOS,
  type ScenarioConfig,
  type ScenarioDifficulty,
  getNextScenarioId,
  getScenarioById,
} from '../data/scenarios';
import { LANGUAGE_META, t } from '../i18n/translations';

const POLL_INTERVAL_MS = 250; // ~4 Hz polling, zero per-frame React re-renders
const WIN_HOLD_DURATION_MS = 1500;

const SCALE_TO_ZOOM_LEVEL: Record<ScenarioConfig['recommendedScale'], number> = {
  macro: 0.15,
  meso: 0.52,
  micro: 0.88,
};

const DIFFICULTY_STYLES: Record<
  ScenarioDifficulty,
  { badgeClass: string; dotClass: string; labelKey: string }
> = {
  easy: {
    badgeClass: 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200',
    dotClass: 'bg-emerald-400',
    labelKey: 'diffEasy',
  },
  medium: {
    badgeClass: 'border-amber-400/45 bg-amber-500/15 text-amber-200',
    dotClass: 'bg-amber-400',
    labelKey: 'diffMedium',
  },
  hard: {
    badgeClass: 'border-rose-400/45 bg-rose-500/15 text-rose-200',
    dotClass: 'bg-rose-400',
    labelKey: 'diffHard',
  },
};

function getSystemAccentHex(systemId: SystemId): string {
  const meta = BIOLOGICAL_SYSTEMS_META.find((item) => item.id === systemId);
  return meta?.accentHex ?? '#06b6d4';
}

function formatElapsedTime(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function ScenarioHost() {
  const screen = useGameStore((state) => state.screen);
  const language = useGameStore((state) => state.language);
  const activeScenarioId = useGameStore((state) => state.activeScenarioId);
  const scenarioStatus = useGameStore((state) => state.scenarioStatus);
  const completedScenarios = useGameStore((state) => state.completedScenarios);
  const isScenarioModalOpen = useGameStore((state) => state.isScenarioModalOpen);
  const isZenMode = useGameStore((state) => state.isZenMode);

  const setScenarioModalOpen = useGameStore((state) => state.setScenarioModalOpen);
  const setScenarioStatus = useGameStore((state) => state.setScenarioStatus);
  const markScenarioCompleted = useGameStore(
    (state) => state.markScenarioCompleted,
  );
  const exitScenario = useGameStore((state) => state.exitScenario);

  const [showHint, setShowHint] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [stabilizingProgress, setStabilizingProgress] = useState(0);
  const [runNonce, setRunNonce] = useState(0);

  const winHoldMsRef = useRef(0);
  const elapsedMsRef = useRef(0);
  const lastReportedSecRef = useRef(0);

  const dir = LANGUAGE_META[language].dir;
  const isRtl = dir === 'rtl';
  const NextArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const activeScenario = getScenarioById(activeScenarioId);
  const nextScenarioId = activeScenario
    ? getNextScenarioId(activeScenario.id)
    : null;
  const nextScenario = getScenarioById(nextScenarioId);

  const launchScenario = useCallback((scenario: ScenarioConfig) => {
    const store = gameStore.getState();

    // 1. Reset physiology to clean baseline for active sex, then apply clinical crisis
    physiologyEngine.reset(store.sex);
    scenario.setup(physiologyEngine);

    // 2. Switch game state to active challenge play
    store.setMode('challenges');
    store.setScreen('playing');

    // 3. Ensure target system layer is visible & readable
    const focusLayer = store.activeLayers[scenario.focusSystemId];
    if (focusLayer) {
      if (!focusLayer.visible) {
        store.toggleLayer(scenario.focusSystemId);
      }
      if (focusLayer.opacity < 0.25) {
        store.setLayerOpacity(
          scenario.focusSystemId,
          scenario.focusSystemId === 'integumentary' ? 0.35 : 1.0,
        );
      }
    }

    // 4. Focus target anatomy & recommended zoom scale
    store.setSelectedAnatomyId(scenario.focusAnatomyId);
    store.setZoomLevel(SCALE_TO_ZOOM_LEVEL[scenario.recommendedScale]);

    // 5. Reset local HUD counters & activate scenario (closes selection modal)
    winHoldMsRef.current = 0;
    elapsedMsRef.current = 0;
    lastReportedSecRef.current = 0;
    setElapsedSeconds(0);
    setStabilizingProgress(0);
    setShowHint(false);
    setRunNonce((n) => n + 1);

    store.startScenario(scenario.id);
  }, []);

  // Escape key closes the Scenario Selection Modal cleanly
  useEffect(() => {
    if (!isScenarioModalOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setScenarioModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isScenarioModalOpen, setScenarioModalOpen]);

  // Reset local timers if scenario changes externally or exits
  useEffect(() => {
    if (!activeScenarioId || scenarioStatus === 'idle') {
      winHoldMsRef.current = 0;
      elapsedMsRef.current = 0;
      lastReportedSecRef.current = 0;
      setElapsedSeconds(0);
      setStabilizingProgress(0);
      setShowHint(false);
    }
  }, [activeScenarioId, scenarioStatus]);

  // ~4 Hz clinical win/fail polling loop (zero per-frame React re-renders)
  useEffect(() => {
    if (screen !== 'playing' || !activeScenario || scenarioStatus !== 'active') {
      return;
    }

    const intervalId = window.setInterval(() => {
      elapsedMsRef.current += POLL_INTERVAL_MS;
      const wholeSeconds = Math.floor(elapsedMsRef.current / 1000);
      if (wholeSeconds !== lastReportedSecRef.current) {
        lastReportedSecRef.current = wholeSeconds;
        setElapsedSeconds(wholeSeconds);
      }

      // Check biological death / organ collapse first
      if (physiologyEngine.isDeceased) {
        winHoldMsRef.current = 0;
        setStabilizingProgress(0);
        setScenarioStatus('failed');
        return;
      }

      // Check sustained rescue stability (1.5s hold)
      if (activeScenario.checkWin(physiologyEngine)) {
        winHoldMsRef.current = Math.min(
          WIN_HOLD_DURATION_MS,
          winHoldMsRef.current + POLL_INTERVAL_MS,
        );
        const pct = Math.round(
          (winHoldMsRef.current / WIN_HOLD_DURATION_MS) * 100,
        );
        setStabilizingProgress(pct);

        if (winHoldMsRef.current >= WIN_HOLD_DURATION_MS) {
          markScenarioCompleted(activeScenario.id);
          setScenarioStatus('won');
        }
      } else if (winHoldMsRef.current > 0) {
        winHoldMsRef.current = 0;
        setStabilizingProgress(0);
      }
    }, POLL_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [
    screen,
    activeScenario,
    scenarioStatus,
    runNonce,
    setScenarioStatus,
    markScenarioCompleted,
  ]);

  const showActiveHud =
    !isZenMode &&
    screen !== 'menu' &&
    activeScenario !== undefined &&
    scenarioStatus === 'active';

  const showVictoryCard =
    screen !== 'menu' &&
    activeScenario !== undefined &&
    scenarioStatus === 'won';

  const showFailedBar =
    screen !== 'menu' &&
    activeScenario !== undefined &&
    scenarioStatus === 'failed';

  return (
    <>
      {/* 1. Active Scenario Slim Non-Blocking Top-Edge Mini-HUD */}
      {showActiveHud && activeScenario && (
        <div
          dir={dir}
          className="pointer-events-none fixed left-1/2 top-[138px] z-30 w-[min(92vw,520px)] -translate-x-1/2 sm:top-[146px]"
        >
          <section
            aria-label={
              language === 'en'
                ? activeScenario.titleEn
                : activeScenario.titleFa
            }
            className="pointer-events-auto overflow-hidden rounded-2xl border border-white/10 bg-slate-950/92 text-start text-slate-100 shadow-2xl backdrop-blur-2xl"
          >
            {/* Slim Top Row: Title, Difficulty, Timer, Hint & Exit */}
            <div className="flex items-center justify-between gap-2 px-3 py-2">
              <div className="flex min-w-0 items-center gap-2">
                <Target
                  className="h-4 w-4 shrink-0 text-emerald-400"
                  aria-hidden="true"
                />
                <h2 className="truncate text-xs font-bold text-slate-50 sm:text-[13px]">
                  {language === 'en'
                    ? activeScenario.titleEn
                    : activeScenario.titleFa}
                </h2>
                <span
                  className={`hidden shrink-0 items-center gap-1 text-[10.5px] font-bold sm:inline-flex ${
                    activeScenario.difficulty === 'easy'
                      ? 'text-emerald-300'
                      : activeScenario.difficulty === 'medium'
                        ? 'text-amber-300'
                        : 'text-rose-300'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${DIFFICULTY_STYLES[activeScenario.difficulty].dotClass}`}
                  />
                  {t(
                    language,
                    DIFFICULTY_STYLES[activeScenario.difficulty].labelKey,
                  )}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {/* Elapsed Timer */}
                <span
                  dir="ltr"
                  aria-label={t(language, 'scenarioElapsedLabel')}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2 py-1 font-mono text-[11px] font-bold tabular-nums text-cyan-200"
                >
                  <Clock className="h-3 w-3 text-cyan-400" aria-hidden="true" />
                  {formatElapsedTime(elapsedSeconds)}
                </span>

                {/* Collapsible Hint Toggle */}
                <button
                  type="button"
                  onClick={() => setShowHint((prev) => !prev)}
                  aria-expanded={showHint}
                  className={`inline-flex min-h-[32px] items-center gap-1 whitespace-nowrap rounded-lg border px-2 py-1 text-[11px] font-semibold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                    showHint
                      ? 'border-amber-400/70 bg-amber-500/20 text-amber-100'
                      : 'border-white/[0.08] bg-white/[0.04] text-slate-300 hover:border-amber-400/50 hover:text-amber-200'
                  }`}
                >
                  <Lightbulb
                    className="h-3.5 w-3.5 shrink-0 text-amber-300"
                    aria-hidden="true"
                  />
                  <span className="hidden sm:inline">
                    {t(language, 'showHintBtn')}
                  </span>
                </button>

                {/* Exit Scenario Button */}
                <button
                  type="button"
                  onClick={() => exitScenario()}
                  title={t(language, 'exitScenarioBtn')}
                  aria-label={t(language, 'exitScenarioBtn')}
                  className="inline-flex min-h-[32px] items-center gap-1 whitespace-nowrap rounded-lg border border-white/[0.08] bg-white/[0.04] px-2 py-1 text-[11px] font-semibold text-slate-300 transition-all duration-150 hover:border-rose-400/55 hover:bg-rose-500/15 hover:text-rose-200 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
                >
                  <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">
                    {t(language, 'exitScenarioBtn')}
                  </span>
                </button>
              </div>
            </div>

            {/* Live Rescue Goal Strip */}
            <div className="border-t border-white/[0.07] bg-white/[0.02] px-3 py-1.5">
              <p className="text-[11px] leading-relaxed text-slate-200 sm:text-xs">
                <span className="font-bold text-emerald-300">
                  {t(language, 'activeObjectiveLabel')}:
                </span>{' '}
                {language === 'en'
                  ? activeScenario.objectiveEn
                  : activeScenario.objectiveFa}
              </p>

              {/* Collapsible 1-line Subtle Hint */}
              {showHint && (
                <p className="mt-1 flex items-start gap-1.5 border-t border-amber-400/15 pt-1 text-[11px] leading-snug text-amber-200/95">
                  <Lightbulb
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300"
                    aria-hidden="true"
                  />
                  <span>
                    {language === 'en'
                      ? activeScenario.hintEn
                      : activeScenario.hintFa}
                  </span>
                </p>
              )}
            </div>

            {/* Stabilizing Hold Confirmation Bar (1.5s hold) */}
            {stabilizingProgress > 0 && (
              <div className="border-t border-emerald-400/25 bg-emerald-950/40 px-3 py-1">
                <div className="mb-1 flex items-center justify-between gap-2 text-[10px] font-bold text-emerald-200">
                  <span>{t(language, 'scenarioStabilizing')}</span>
                  <span dir="ltr" className="font-mono tabular-nums">
                    {stabilizingProgress}%
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-emerald-950">
                  <div
                    className={`h-full w-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-300 transition-transform duration-150 ${
                      isRtl ? 'origin-right' : 'origin-left'
                    }`}
                    style={{
                      transform: `scaleX(${Math.max(0.05, stabilizingProgress / 100)})`,
                    }}
                  />
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* 2. Victory Card (Patient Stabilized!) */}
      {showVictoryCard && activeScenario && (
        <div
          dir={dir}
          role="dialog"
          aria-modal="true"
          aria-labelledby="biopolis-scenario-won-title"
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md"
        >
          <section className="w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-slate-950/92 text-start text-slate-100 shadow-2xl backdrop-blur-2xl">
            <div className="border-b border-white/[0.07] bg-gradient-to-b from-emerald-500/15 to-transparent px-5 py-5">
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-emerald-300/45 bg-emerald-500/20 text-emerald-300 shadow-[0_0_24px_rgba(16,185,129,0.3)]">
                  <Trophy className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2
                    id="biopolis-scenario-won-title"
                    className="text-base font-extrabold text-emerald-50 sm:text-lg"
                  >
                    {t(language, 'scenarioWonTitle')}
                  </h2>
                  <p className="mt-0.5 text-xs font-semibold text-emerald-300/90">
                    {language === 'en'
                      ? activeScenario.titleEn
                      : activeScenario.titleFa}
                  </p>
                </div>
                <span
                  dir="ltr"
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-white/[0.08] bg-white/[0.04] px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-emerald-200"
                >
                  <Clock className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  {formatElapsedTime(elapsedSeconds)}
                </span>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-slate-200/95">
                {language === 'en'
                  ? activeScenario.objectiveEn
                  : activeScenario.objectiveFa}
              </p>
            </div>

            <footer className="flex flex-wrap items-center justify-end gap-2 bg-white/[0.02] px-5 py-3.5">
              <button
                type="button"
                onClick={() => exitScenario()}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-all duration-150 hover:border-white/20 hover:bg-white/[0.08] hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t(language, 'exitScenarioBtn')}</span>
              </button>

              <button
                type="button"
                onClick={() => launchScenario(activeScenario)}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3.5 py-2 text-xs font-bold text-cyan-100 transition-all duration-150 hover:border-cyan-300 hover:bg-cyan-500/25 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t(language, 'retryScenarioBtn')}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (nextScenario) {
                    launchScenario(nextScenario);
                  } else {
                    exitScenario();
                    setScenarioModalOpen(true);
                  }
                }}
                className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-emerald-400/60 bg-emerald-500/20 px-4 py-2 text-xs font-bold text-emerald-50 transition-all duration-150 hover:border-emerald-300 hover:bg-emerald-500/30 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 sm:flex-initial"
              >
                <span>
                  {nextScenario
                    ? t(language, 'nextScenarioBtn')
                    : t(language, 'challengesTitle')}
                </span>
                <NextArrowIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </button>
            </footer>
          </section>
        </div>
      )}

      {/* 3. Failed Scenario Quick-Retry Strip alongside <DeathReportModal /> */}
      {showFailedBar && activeScenario && (
        <div
          dir={dir}
          role="alert"
          aria-live="assertive"
          className="pointer-events-none fixed bottom-[max(1rem,env(safe-area-inset-bottom,0px))] left-1/2 z-50 w-[min(94vw,540px)] -translate-x-1/2"
        >
          <section className="pointer-events-auto flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-rose-400/50 bg-slate-950/92 px-4 py-3 text-start text-rose-50 shadow-2xl backdrop-blur-2xl">
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <AlertTriangle
                className="h-5 w-5 shrink-0 text-rose-400"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <div className="truncate text-xs font-extrabold text-rose-100 sm:text-sm">
                  {t(language, 'scenarioFailedTitle')}
                </div>
                <div className="truncate text-[11px] text-rose-200/80">
                  {language === 'en'
                    ? activeScenario.titleEn
                    : activeScenario.titleFa}
                </div>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => launchScenario(activeScenario)}
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-emerald-400/60 bg-emerald-500/20 px-3.5 py-1.5 text-xs font-bold text-emerald-100 transition-all duration-150 hover:border-emerald-300 hover:bg-emerald-500/30 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t(language, 'retryScenarioBtn')}</span>
              </button>

              <button
                type="button"
                onClick={() => setScenarioModalOpen(true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 transition-all duration-150 hover:border-white/20 hover:bg-white/[0.08] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
              >
                <Target className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                <span className="hidden sm:inline">
                  {t(language, 'menu.challenges')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => exitScenario()}
                title={t(language, 'exitScenarioBtn')}
                aria-label={t(language, 'exitScenarioBtn')}
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition-all duration-150 hover:border-white/20 hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </section>
        </div>
      )}

      {/* 4. Scenario Selection Modal (renders in 'menu', 'playing', and 'paused') */}
      {isScenarioModalOpen && (
        <div
          dir={dir}
          role="dialog"
          aria-modal="true"
          aria-labelledby="biopolis-challenges-modal-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setScenarioModalOpen(false);
            }
          }}
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-md sm:p-6"
        >
          <section className="flex max-h-[88dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-slate-950/92 text-start text-slate-100 shadow-2xl backdrop-blur-2xl">
            {/* Clean Sticky Modal Header */}
            <header className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-white/[0.07] bg-slate-950/85 px-4 py-3.5 backdrop-blur-xl sm:px-6 sm:py-4">
              <div className="flex min-w-0 items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
                  <Target className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <h2
                      id="biopolis-challenges-modal-title"
                      className="text-base font-extrabold tracking-tight text-slate-50 sm:text-lg"
                    >
                      {t(language, 'challengesTitle')}
                    </h2>
                    <span
                      dir="ltr"
                      className="inline-flex items-center gap-1 font-mono text-xs font-bold tabular-nums text-emerald-300"
                    >
                      <CheckCircle2
                        className="h-3 w-3 text-emerald-400"
                        aria-hidden="true"
                      />
                      {completedScenarios.length}/{SCENARIOS.length}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-300 sm:text-[13px]">
                    {t(language, 'challengesSubtitle')}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setScenarioModalOpen(false)}
                aria-label={t(language, 'challengesCloseAria')}
                className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition-all duration-150 hover:border-white/20 hover:bg-white/[0.08] hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            {/* Scrollable 2-Column Grid of All 8 Clinical Scenarios */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 touch-pan-y sm:px-6 sm:py-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {SCENARIOS.map((scenario) => {
                  const isCompleted = completedScenarios.includes(scenario.id);
                  const isActiveNow =
                    activeScenarioId === scenario.id &&
                    scenarioStatus === 'active';
                  const diffMeta = DIFFICULTY_STYLES[scenario.difficulty];
                  const title =
                    language === 'en' ? scenario.titleEn : scenario.titleFa;
                  const brief =
                    language === 'en' ? scenario.briefEn : scenario.briefFa;
                  const objective =
                    language === 'en'
                      ? scenario.objectiveEn
                      : scenario.objectiveFa;
                  const systemLabel = t(
                    language,
                    `system.${scenario.focusSystemId}`,
                  );
                  const accentHex = getSystemAccentHex(scenario.focusSystemId);

                  return (
                    <article
                      key={scenario.id}
                      className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 transition-all duration-150 ${
                        isActiveNow
                          ? 'border-cyan-400/70 bg-cyan-500/[0.11] ring-1 ring-inset ring-cyan-400/35'
                          : isCompleted
                            ? 'border-emerald-400/45 bg-emerald-500/[0.08] hover:border-emerald-300/65 hover:bg-emerald-500/[0.13]'
                            : 'border-white/[0.07] bg-white/[0.04] hover:border-white/15 hover:bg-white/[0.07]'
                      }`}
                    >
                      <div className="space-y-2">
                        {/* Quiet Unboxed Metadata Kicker: Difficulty · System · Completion */}
                        <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-medium text-slate-400">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-flex items-center gap-1 font-bold ${
                                scenario.difficulty === 'easy'
                                  ? 'text-emerald-300'
                                  : scenario.difficulty === 'medium'
                                    ? 'text-amber-300'
                                    : 'text-rose-300'
                              }`}
                            >
                              <span
                                aria-hidden="true"
                                className={`h-1.5 w-1.5 rounded-full ${diffMeta.dotClass}`}
                              />
                              {t(language, diffMeta.labelKey)}
                            </span>

                            <span aria-hidden="true" className="text-slate-600">
                              ·
                            </span>

                            <span
                              className="font-semibold"
                              style={{ color: accentHex }}
                            >
                              {systemLabel}
                            </span>
                          </div>

                          {isCompleted && (
                            <span className="inline-flex items-center gap-1 font-bold text-emerald-300">
                              <CheckCircle2
                                className="h-3 w-3 text-emerald-400"
                                aria-hidden="true"
                              />
                              {t(language, 'completedBadge')}
                            </span>
                          )}
                        </div>

                        {/* Scenario Title & Clinical Brief */}
                        <h3 className="text-sm font-extrabold text-slate-50 sm:text-[15px]">
                          {title}
                        </h3>
                        <p className="text-xs leading-relaxed text-slate-300/95">
                          {brief}
                        </p>

                        {/* Rescue Goal Box */}
                        <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] px-3 py-2">
                          <div className="text-[10.5px] font-bold text-emerald-300">
                            {t(language, 'activeObjectiveLabel')}
                          </div>
                          <p className="mt-0.5 text-[11px] leading-snug text-slate-200">
                            {objective}
                          </p>
                        </div>
                      </div>

                      {/* Start Challenge CTA */}
                      <button
                        type="button"
                        onClick={() => launchScenario(scenario)}
                        className={`inline-flex min-h-[40px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border px-4 py-2 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                          isCompleted
                            ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-100 hover:border-emerald-300 hover:bg-emerald-500/25'
                            : 'border-cyan-400/55 bg-cyan-500/15 text-cyan-50 hover:border-cyan-300 hover:bg-cyan-500/25'
                        }`}
                      >
                        <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{t(language, 'startScenarioBtn')}</span>
                      </button>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      )}
    </>
  );
}

export default ScenarioHost;
