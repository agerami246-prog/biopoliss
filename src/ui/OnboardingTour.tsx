import { useEffect } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpLeft,
  ArrowUpRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  FlaskConical,
  Layers,
  Menu,
  Sparkles,
  ZoomIn,
} from 'lucide-react';
import { type OnboardingStep, useGameStore } from '../core/gameStore';
import { usePhysiology } from '../core/physiology';
import { LANGUAGE_META, t } from '../i18n/translations';

type OnboardingStepIndex = OnboardingStep;

interface TourStepConfig {
  step: OnboardingStepIndex;
  titleKey: string;
  descKey: string;
  cueKey: string;
  badgeTone: string;
}

const TOUR_STEPS: readonly TourStepConfig[] = [
  {
    step: 0,
    titleKey: 'tourStep1Title',
    descKey: 'tourStep1Desc',
    cueKey: 'tourStep1Cue',
    badgeTone: 'border-cyan-400/45 bg-cyan-500/15 text-cyan-200',
  },
  {
    step: 1,
    titleKey: 'tourStep2Title',
    descKey: 'tourStep2Desc',
    cueKey: 'tourStep2Cue',
    badgeTone: 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200',
  },
  {
    step: 2,
    titleKey: 'tourStep3Title',
    descKey: 'tourStep3Desc',
    cueKey: 'tourStep3Cue',
    badgeTone: 'border-sky-400/45 bg-sky-500/15 text-sky-200',
  },
  {
    step: 3,
    titleKey: 'tourStep4Title',
    descKey: 'tourStep4Desc',
    cueKey: 'tourStep4Cue',
    badgeTone: 'border-teal-400/45 bg-teal-500/15 text-teal-200',
  },
  {
    step: 4,
    titleKey: 'tourStep5Title',
    descKey: 'tourStep5Desc',
    cueKey: 'tourStep5Cue',
    badgeTone: 'border-indigo-400/45 bg-indigo-500/15 text-indigo-200',
  },
] as const;

function renderStepCueIcons(step: OnboardingStepIndex, isRtl: boolean) {
  const EndSideArrow = isRtl ? ArrowLeft : ArrowRight;
  const StartTopCornerArrow = isRtl ? ArrowUpRight : ArrowUpLeft;
  switch (step) {
    case 0:
      return (
        <>
          <EndSideArrow className="h-3.5 w-3.5 shrink-0 text-cyan-300" aria-hidden="true" />
          <ZoomIn className="h-3.5 w-3.5 shrink-0 text-cyan-300" aria-hidden="true" />
        </>
      );
    case 1:
      return (
        <>
          <Layers className="h-3.5 w-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
          <ArrowDown className="h-3.5 w-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
        </>
      );
    case 2:
      return (
        <>
          <BookOpen className="h-3.5 w-3.5 shrink-0 text-sky-300" aria-hidden="true" />
          <Compass className="h-3.5 w-3.5 shrink-0 text-sky-300" aria-hidden="true" />
        </>
      );
    case 3:
      return (
        <>
          <FlaskConical className="h-3.5 w-3.5 shrink-0 text-teal-300" aria-hidden="true" />
          <StartTopCornerArrow className="h-3.5 w-3.5 shrink-0 text-teal-300" aria-hidden="true" />
        </>
      );
    case 4:
    default:
      return (
        <>
          <Menu className="h-3.5 w-3.5 shrink-0 text-indigo-300" aria-hidden="true" />
          <Eye className="h-3.5 w-3.5 shrink-0 text-indigo-300" aria-hidden="true" />
        </>
      );
  }
}

export function OnboardingTour() {
  const screen = useGameStore((state) => state.screen);
  const language = useGameStore((state) => state.language);
  const hasCompletedOnboarding = useGameStore(
    (state) => state.hasCompletedOnboarding,
  );
  const isOnboardingOpen = useGameStore((state) => state.isOnboardingOpen);
  const onboardingStep = useGameStore((state) => state.onboardingStep);
  const isScenarioModalOpen = useGameStore(
    (state) => state.isScenarioModalOpen,
  );
  const isAtlasModalOpen = useGameStore((state) => state.isAtlasModalOpen);
  const activeScenarioId = useGameStore((state) => state.activeScenarioId);
  const isZenMode = useGameStore((state) => state.isZenMode);

  const startOnboarding = useGameStore((state) => state.startOnboarding);
  const setOnboardingStep = useGameStore((state) => state.setOnboardingStep);
  const completeOnboarding = useGameStore((state) => state.completeOnboarding);
  const skipOnboarding = useGameStore((state) => state.skipOnboarding);

  const isDeceased = usePhysiology((state) => state.isDeceased);

  // Auto-open on first live play session when no blocking modal or scenario is active
  useEffect(() => {
    if (
      screen === 'playing' &&
      !hasCompletedOnboarding &&
      !isOnboardingOpen &&
      !isScenarioModalOpen &&
      !isAtlasModalOpen &&
      activeScenarioId === null &&
      !isDeceased &&
      !isZenMode
    ) {
      startOnboarding();
    }
  }, [
    screen,
    hasCompletedOnboarding,
    isOnboardingOpen,
    isScenarioModalOpen,
    isAtlasModalOpen,
    activeScenarioId,
    isDeceased,
    isZenMode,
    startOnboarding,
  ]);

  const isVisible =
    isOnboardingOpen &&
    screen === 'playing' &&
    !isScenarioModalOpen &&
    !isAtlasModalOpen &&
    !isDeceased &&
    !isZenMode;

  // Allow Escape key to skip cleanly while open
  useEffect(() => {
    if (!isVisible) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        skipOnboarding();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isVisible, skipOnboarding]);

  if (!isVisible) {
    return null;
  }

  const dir = LANGUAGE_META[language].dir;
  const isRtl = dir === 'rtl';
  const currentStep = TOUR_STEPS[onboardingStep] ?? TOUR_STEPS[0];
  const isLastStep = onboardingStep === 4;

  const NextIcon = isRtl ? ChevronLeft : ChevronRight;
  const PrevIcon = isRtl ? ChevronRight : ChevronLeft;

  const handleNext = () => {
    if (onboardingStep < 4) {
      setOnboardingStep((onboardingStep + 1) as OnboardingStepIndex);
    } else {
      completeOnboarding();
    }
  };

  const handlePrev = () => {
    if (onboardingStep > 0) {
      setOnboardingStep((onboardingStep - 1) as OnboardingStepIndex);
    }
  };

  return (
    <div
      dir={dir}
      className="pointer-events-none fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom,0px))] z-50 flex justify-center px-3 sm:bottom-[82px] sm:px-4"
    >
      <section
        role="dialog"
        aria-modal="false"
        aria-label={t(language, 'tourDialogAria')}
        className="pointer-events-auto w-full max-w-[430px] overflow-hidden rounded-3xl border border-white/10 bg-slate-950/92 text-start text-slate-100 shadow-2xl backdrop-blur-2xl"
      >
        <div className="p-4 sm:p-5">
          {/* Top Row: Directional HUD Zone Cue + Step Progress Pills */}
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex min-w-0 items-center gap-1.5 rounded-xl border px-2.5 py-1 text-[11px] font-semibold ${currentStep.badgeTone}`}
            >
              {renderStepCueIcons(currentStep.step, isRtl)}
              <span className="truncate">{t(language, currentStep.cueKey)}</span>
            </span>

            <div className="flex shrink-0 items-center gap-2">
              <div
                aria-hidden="true"
                className="flex items-center gap-1"
              >
                {TOUR_STEPS.map((item) => {
                  const isActive = item.step === onboardingStep;
                  const isDone = item.step < onboardingStep;
                  return (
                    <button
                      key={item.step}
                      type="button"
                      tabIndex={-1}
                      onClick={() => setOnboardingStep(item.step)}
                      className={`h-1.5 rounded-full transition-all duration-150 ${
                        isActive
                          ? 'w-5 bg-gradient-to-r from-emerald-400 to-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.6)]'
                          : isDone
                            ? 'w-2 bg-emerald-400/65 hover:bg-emerald-300'
                            : 'w-2 bg-white/20 hover:bg-white/40'
                      }`}
                    />
                  );
                })}
              </div>

              <span
                dir="ltr"
                className="rounded-lg border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] font-bold tabular-nums text-cyan-200"
              >
                {onboardingStep + 1} / 5
              </span>
            </div>
          </div>

          {/* Step Title & Concise Description */}
          <div className="mt-3 rounded-2xl border border-white/[0.07] bg-white/[0.04] p-3.5 space-y-1.5">
            <h2 className="text-sm font-bold leading-snug text-slate-50 sm:text-[15px]">
              {t(language, currentStep.titleKey)}
            </h2>
            <p className="text-xs leading-relaxed text-slate-300 sm:text-[12.5px]">
              {t(language, currentStep.descKey)}
            </p>
          </div>

          {/* Footer Controls */}
          <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
            <button
              type="button"
              onClick={skipOnboarding}
              className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-xl border border-transparent px-3 py-1.5 text-xs font-semibold text-slate-400 transition-all duration-150 hover:border-white/10 hover:bg-white/[0.04] hover:text-slate-100 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              {t(language, 'tourSkip')}
            </button>

            <div className="flex items-center gap-2">
              {onboardingStep > 0 && (
                <button
                  type="button"
                  onClick={handlePrev}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1 whitespace-nowrap rounded-xl border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 transition-all duration-150 hover:border-white/20 hover:bg-white/[0.08] hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                >
                  <PrevIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t(language, 'tourPrev')}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-emerald-300/65 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 px-4 py-1.5 text-xs font-bold text-slate-950 shadow-[0_0_22px_rgba(16,185,129,0.42)] transition-all duration-150 hover:brightness-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
              >
                {isLastStep ? (
                  <>
                    <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{t(language, 'tourFinish')}</span>
                  </>
                ) : (
                  <>
                    <span>{t(language, 'tourNext')}</span>
                    <NextIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default OnboardingTour;
