import { useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Droplets,
  Heart,
  Layers,
  RotateCcw,
  Shield,
  Siren,
  Sparkles,
  Syringe,
  User,
  Wind,
  Zap,
} from 'lucide-react';
import { useGameStore } from '../../core/gameStore';
import { physiologyEngine } from '../../core/physiology';
import {
  CODE_RED_ACTIONS,
  CODE_RED_ACTION_LIST,
  type CodeRedActionId,
  type CodeRedPerspective,
} from '../../gameplay/codeRedTypes';
import { LANGUAGE_META, t } from '../../i18n/translations';

const VITALS_POLL_INTERVAL_MS = 160; // ~6 Hz throttled vitals sampling

export default function CodeRedHUD() {
  const language = useGameStore((state) => state.language);
  const activeGameMode = useGameStore((state) => state.activeGameMode);
  const codeRedPerspective = useGameStore((state) => state.codeRedPerspective);
  const activeCodeRedAction = useGameStore((state) => state.activeCodeRedAction);
  const exitCodeRed115 = useGameStore((state) => state.exitCodeRed115);
  const triggerCodeRedAction = useGameStore(
    (state) => state.triggerCodeRedAction,
  );
  const setCodeRedPerspective = useGameStore(
    (state) => state.setCodeRedPerspective,
  );
  const setEmergencyCampaignOpen = useGameStore(
    (state) => state.setEmergencyCampaignOpen,
  );

  const [vitals, setVitals] = useState(() => {
    const snap = physiologyEngine.getSnapshot();
    return {
      bpm: Math.round(snap.bpm),
      oxygen: Math.round(snap.oxygen * 10) / 10,
      systolic: Math.round(snap.systolic),
      status: snap.status,
    };
  });

  useEffect(() => {
    if (activeGameMode !== 'code_red_115') return;

    const intervalId = window.setInterval(() => {
      const snap = physiologyEngine.getSnapshot();
      setVitals({
        bpm: Math.round(snap.bpm),
        oxygen: Math.round(snap.oxygen * 10) / 10,
        systolic: Math.round(snap.systolic),
        status: snap.status,
      });
    }, VITALS_POLL_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [activeGameMode]);

  if (activeGameMode !== 'code_red_115') {
    return null;
  }

  const dir = LANGUAGE_META[language].dir;
  const isRtl = dir === 'rtl';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const currentActionConfig = activeCodeRedAction
    ? CODE_RED_ACTIONS[activeCodeRedAction]
    : CODE_RED_ACTIONS.oxygen_mask;

  const getActionIcon = (id: CodeRedActionId) => {
    switch (id) {
      case 'oxygen_mask':
        return <Wind className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />;
      case 'epinephrine_iv':
        return <Syringe className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />;
      case 'chest_compression':
        return <Zap className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />;
      case 'tourniquet_pressure':
        return <Shield className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />;
    }
  };

  return (
    <div
      dir={dir}
      className="pointer-events-none fixed inset-0 z-30 select-none overflow-hidden"
    >
      {/* ========================================================================= */}
      {/* 1. TOP SLIM EMERGENCY BAR */}
      {/* ========================================================================= */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-30 px-[max(0.5rem,env(safe-area-inset-left,0px))] pt-[max(0.5rem,env(safe-area-inset-top,0px))] sm:px-4 sm:pt-[max(0.75rem,env(safe-area-inset-top,0px))]">
        <header className="pointer-events-auto mx-auto flex w-full max-w-4xl items-center justify-between gap-2 rounded-2xl border border-rose-500/30 bg-slate-950/90 px-3 py-2 text-slate-100 shadow-[0_8px_32px_rgba(225,29,72,0.22)] backdrop-blur-xl sm:px-4 sm:py-2.5">
          {/* Start: Back to Simulator Exit Button */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={exitCodeRed115}
              title={t(language, 'codeRedExitConfirm')}
              aria-label={t(language, 'codeRedExitConfirm')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.06] px-2.5 text-xs font-semibold text-slate-200 transition-all duration-150 hover:border-rose-400/50 hover:bg-rose-500/15 hover:text-white active:scale-95 sm:px-3 sm:text-sm"
            >
              <BackIcon className="h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
              <span>{t(language, 'heroArena.exit')}</span>
            </button>

            {/* Pulsing Code Red Badge */}
            <div className="flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-rose-200 shadow-[0_0_16px_rgba(244,63,94,0.2)]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500" />
              </span>
              <Siren className="h-3.5 w-3.5 shrink-0 text-rose-300" aria-hidden="true" />
              <div className="flex flex-col text-start">
                <span className="text-[11px] font-extrabold tracking-wide text-rose-100 sm:text-xs">
                  {t(language, 'codeRedTitle')}
                </span>
                <span className="hidden text-[9px] font-medium text-rose-300/80 md:inline">
                  {t(language, 'codeRedSubtitle')}
                </span>
              </div>
            </div>
          </div>

          {/* Center: Perspective Switcher Segmented Pill */}
          <div
            role="radiogroup"
            aria-label={t(language, 'codeRedTitle')}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-xl border border-white/10 bg-slate-900/90 p-1 shadow-inner"
          >
            <button
              type="button"
              role="radio"
              aria-checked={codeRedPerspective === 'external_body'}
              onClick={() => setCodeRedPerspective('external_body')}
              className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition-all duration-150 active:scale-95 sm:px-3 ${
                codeRedPerspective === 'external_body'
                  ? 'border border-cyan-400/60 bg-cyan-500/20 text-cyan-100 shadow-[0_0_12px_rgba(6,182,212,0.25)]'
                  : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-200'
              }`}
            >
              <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t(language, 'perspectiveExternal')}</span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={codeRedPerspective === 'internal_dive'}
              onClick={() => setCodeRedPerspective('internal_dive')}
              className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-bold transition-all duration-150 active:scale-95 sm:px-3 ${
                codeRedPerspective === 'internal_dive'
                  ? 'border border-rose-400/60 bg-rose-500/20 text-rose-100 shadow-[0_0_12px_rgba(244,63,94,0.25)]'
                  : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-200'
              }`}
            >
              <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t(language, 'perspectiveInternal')}</span>
            </button>
          </div>

          {/* End: 5-Stage Campaign Launch + Compact Live Vitals */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setEmergencyCampaignOpen(true)}
              aria-haspopup="dialog"
              title={t(language, 'emergencyCampaign.entryTitle')}
              aria-label={t(language, 'emergencyCampaign.entryTitle')}
              className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-amber-400/45 bg-amber-500/15 px-2.5 text-xs font-bold text-amber-100 transition-colors duration-150 hover:border-amber-300 hover:bg-amber-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:scale-95"
            >
              <Shield className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
              <span className="hidden lg:inline">
                {t(language, 'emergencyCampaign.shortBtn')}
              </span>
            </button>

            <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-2 py-1 text-xs sm:px-2.5">
              <Heart className="h-3.5 w-3.5 shrink-0 text-rose-400 animate-pulse" aria-hidden="true" />
              <span className="font-mono font-bold tabular-nums text-slate-100">{vitals.bpm}</span>
              <span className="text-[10px] text-slate-400">BPM</span>
            </div>

            <div className="hidden items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-2 py-1 text-xs min-[430px]:flex sm:px-2.5">
              <Droplets className="h-3.5 w-3.5 shrink-0 text-cyan-400" aria-hidden="true" />
              <span className="font-mono font-bold tabular-nums text-slate-100">{vitals.oxygen}%</span>
              <span className="text-[10px] text-slate-400">SpO₂</span>
            </div>
          </div>
        </header>
      </div>

      {/* ========================================================================= */}
      {/* 2. PERSPECTIVE-AWARE BOTTOM TRAY (Never Blocks Center 3D Viewport) */}
      {/* ========================================================================= */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 px-[max(0.5rem,env(safe-area-inset-left,0px))] pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] sm:px-4 sm:pb-[max(1rem,env(safe-area-inset-bottom,0px))]">
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center">
          {codeRedPerspective === 'external_body' ? (
            /* =================================================================== */
            /* EXTERNAL BODY PERSPECTIVE: 4 EMS INTERVENTIONS GRID */
            /* =================================================================== */
            <section
              aria-label={t(language, 'codeRedActionPrompt')}
              className="pointer-events-auto flex w-full flex-col gap-2 rounded-3xl border border-white/10 bg-slate-950/92 p-3 shadow-[0_16px_48px_rgba(2,6,23,0.7)] backdrop-blur-2xl sm:p-4"
            >
              {/* Subtle Prompt Hint Banner */}
              <div className="flex items-center justify-between gap-2 px-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-300">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0 text-rose-400" aria-hidden="true" />
                  <span>{t(language, 'codeRedActionPrompt')}</span>
                </div>
                <p className="hidden text-[11px] text-slate-300/85 sm:inline">
                  {t(language, 'selectExternalActionHint')}
                </p>
              </div>

              {/* 2x2 on Mobile / 4-Col on Desktop Action Buttons Grid */}
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-2.5">
                {CODE_RED_ACTION_LIST.map((action) => {
                  const isCurrent = activeCodeRedAction === action.id;
                  const title = language === 'fa' ? action.nameFa : action.nameEn;
                  const targetOrgan =
                    language === 'fa' ? action.targetOrganFa : action.targetOrganEn;

                  return (
                    <button
                      key={action.id}
                      type="button"
                      onClick={() => triggerCodeRedAction(action.id)}
                      className={`group relative flex min-h-[58px] flex-col justify-between rounded-2xl border p-2.5 text-start transition-all duration-150 active:scale-95 sm:min-h-[66px] sm:p-3 ${
                        isCurrent
                          ? `${action.accentBorder} bg-white/[0.08] ${action.accentGlow}`
                          : 'border-white/10 bg-white/[0.03] hover:border-white/20 hover:bg-white/[0.06]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <div
                          aria-hidden="true"
                          style={{ color: action.colorHex }}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] transition-transform duration-150 group-hover:scale-110"
                        >
                          {getActionIcon(action.id)}
                        </div>

                        <span
                          className="rounded-md px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider"
                          style={{
                            backgroundColor: `${action.colorHex}22`,
                            color: action.colorHex,
                          }}
                        >
                          115
                        </span>
                      </div>

                      <div className="mt-1.5 min-w-0">
                        <div className="truncate text-xs font-extrabold text-slate-100 sm:text-[13px]">
                          {title}
                        </div>
                        <div className="truncate text-[10px] text-slate-400">
                          {targetOrgan}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ) : (
            /* =================================================================== */
            /* INTERNAL CELLULAR DIVE PERSPECTIVE: LIVE CELLULAR REACTION CARD */
            /* =================================================================== */
            <section
              aria-label={t(language, 'liveCellularReaction')}
              className="pointer-events-auto flex w-full flex-col gap-3 rounded-3xl border border-rose-500/30 bg-slate-950/92 p-3.5 shadow-[0_16px_56px_rgba(225,29,72,0.22)] backdrop-blur-2xl sm:p-4"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    aria-hidden="true"
                    style={{ color: currentActionConfig.colorHex }}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.08]"
                  >
                    {getActionIcon(currentActionConfig.id)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-extrabold text-rose-300">
                        {t(language, 'liveCellularReaction')}
                      </span>
                      <span className="text-[11px] font-medium text-slate-400">
                        {language === 'fa'
                          ? currentActionConfig.targetOrganFa
                          : currentActionConfig.targetOrganEn}
                      </span>
                    </div>
                    <h2 className="mt-0.5 truncate text-sm font-extrabold text-slate-50 sm:text-base">
                      {language === 'fa'
                        ? currentActionConfig.nameFa
                        : currentActionConfig.nameEn}
                    </h2>
                  </div>
                </div>

                {/* Back to External Body Button */}
                <button
                  type="button"
                  onClick={() => setCodeRedPerspective('external_body')}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-2xl border border-cyan-400/50 bg-cyan-500/20 px-4 py-2 text-xs font-extrabold text-cyan-100 shadow-[0_0_20px_rgba(6,182,212,0.2)] transition-all duration-150 hover:border-cyan-300 hover:bg-cyan-500/30 active:scale-95 sm:text-sm"
                >
                  <RotateCcw className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                  <span>{t(language, 'backToBodyBtn')}</span>
                </button>
              </div>

              {/* Live Cellular Reaction Biological Explanation */}
              <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-3 text-xs leading-relaxed text-slate-200 sm:text-sm">
                <p>
                  {language === 'fa'
                    ? currentActionConfig.reactionFa
                    : currentActionConfig.reactionEn}
                </p>
                <div className="mt-2 flex items-center gap-2 text-[11px] font-semibold text-emerald-300">
                  <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
                  <span>
                    {language === 'fa'
                      ? currentActionConfig.vitalImpactFa
                      : currentActionConfig.vitalImpactEn}
                  </span>
                </div>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
