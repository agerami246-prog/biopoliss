import { CheckCircle2, Compass, HeartPulse, Sparkles, X } from 'lucide-react';
import { useGameStore } from '../../core/gameStore';
import { useV2ExpansionStore, v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META } from '../../i18n/translations';

export default function QuickStartRibbon() {
  const language = useGameStore((s) => s.language);
  const screen = useGameStore((s) => s.screen);
  const activeModal = useV2ExpansionStore((s) => s.activeV2Modal);
  const autismLock = useV2ExpansionStore((s) => s.autismSensoryLock);
  const dismissed = useV2ExpansionStore((s) => s.progress.onboardingDismissed);
  const stepsDone = useV2ExpansionStore((s) => s.progress.onboardingStepsDone);
  const roleProfile = useV2ExpansionStore((s) => s.progress.roleProfile);
  const completedStoryEps = useV2ExpansionStore((s) => s.progress.storyProgress.completedEpisodes.filter((id) => id !== 'hook_0_arrival').length);

  // Never show during autism sensory lock, when dismissed, when another modal is open, or before role selection
  if (
    screen !== 'playing' ||
    activeModal !== 'none' ||
    autismLock ||
    dismissed ||
    roleProfile === 'unset' ||
    stepsDone.length >= 3
  ) {
    return null;
  }

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const step1Done = stepsDone.includes('touch_xray');
  const step2Done = stepsDone.includes('first_mission');
  const step3Done = stepsDone.includes('view_command');

  return (
    <div
      dir={dir}
      className="pointer-events-none fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 flex justify-center px-3"
    >
      <div className="pointer-events-auto flex max-w-full items-center gap-1.5 overflow-x-auto rounded-2xl border border-cyan-400/40 bg-slate-950/88 px-2.5 py-1.5 text-slate-100 shadow-2xl">
        <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-cyan-300 px-1.5 shrink-0 tabular-nums">
          <Sparkles className="h-3.5 w-3.5" />
          {isFa ? `شروع سریع (${stepsDone.length}/۳)` : `Quick Start (${stepsDone.length}/3)`}
        </span>

        <button
          type="button"
          onClick={() => {
            if (completedStoryEps >= 5) {
              v2ExpansionStore.openV2Modal(v2ExpansionStore.getTodayDailyShiftModalId());
            } else {
              v2ExpansionStore.openStoryDirector('main_24h');
            }
          }}
          className="min-h-[44px] shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/50 bg-emerald-500/20 hover:bg-emerald-500/30 px-2.5 text-[11px] font-extrabold text-emerald-100 tabular-nums transition"
        >
          <Sparkles className="h-3.5 w-3.5 text-emerald-300" />
          {completedStoryEps === 0
            ? isFa
              ? '▶ برج ساعت بی‌خواب (۳ دقیقه)'
              : '▶ Sleepless Clocktower (3m)'
            : completedStoryEps < 5
              ? isFa
                ? `▶ داستان زیست‌شهر (${completedStoryEps}/۵)`
                : `▶ BioPolis Story (${completedStoryEps}/5)`
              : isFa
                ? '★ شیفت ۳ دقیقه‌ای امروز'
                : '★ Today’s 3m Shift'}
        </button>

        <button
          type="button"
          onClick={() => {
            v2ExpansionStore.completeOnboardingStep('touch_xray');
            v2ExpansionStore.flyToOrganTarget('heart', {
              cutawayAxis: 'coronal',
              xrayFocus: true,
              pulseType: 'oxygen',
            });
          }}
          className={`min-h-[44px] shrink-0 inline-flex items-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-semibold transition ${
            step1Done
              ? 'border-emerald-400/45 bg-emerald-500/20 text-emerald-100'
              : 'border-cyan-400/35 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-100'
          }`}
        >
          {step1Done ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" /> : <Compass className="h-3.5 w-3.5" />}
          {isFa ? '۱. برش X-Ray قلب' : '1. Heart X-Ray'}
        </button>

        <button
          type="button"
          onClick={() => {
            v2ExpansionStore.completeOnboardingStep('first_mission');
            v2ExpansionStore.openV2Modal(roleProfile === 'konkoor_teacher' ? 'konkoor' : 'familyFirstAid');
          }}
          className={`min-h-[44px] shrink-0 inline-flex items-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-semibold transition ${
            step2Done
              ? 'border-emerald-400/45 bg-emerald-500/20 text-emerald-100'
              : 'border-amber-400/35 bg-amber-500/15 hover:bg-amber-500/25 text-amber-100'
          }`}
        >
          {step2Done ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" /> : <HeartPulse className="h-3.5 w-3.5" />}
          {isFa ? '۲. مأموریت ۶۰ ثانیه‌ای' : '2. 60s Mission'}
        </button>

        <button
          type="button"
          onClick={() => {
            v2ExpansionStore.completeOnboardingStep('view_command');
            v2ExpansionStore.openV2Modal('lifeSyncCommand');
          }}
          className={`min-h-[44px] shrink-0 inline-flex items-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-semibold transition ${
            step3Done
              ? 'border-emerald-400/45 bg-emerald-500/20 text-emerald-100'
              : 'border-violet-400/35 bg-violet-500/15 hover:bg-violet-500/25 text-violet-100'
          }`}
        >
          {step3Done ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" /> : <Sparkles className="h-3.5 w-3.5" />}
          {isFa ? '۳. اتاق فرمان ۲۴ ساعته' : '3. 24h LifeSync'}
        </button>

        <button
          type="button"
          onClick={() => v2ExpansionStore.dismissOnboarding()}
          className="min-h-[44px] min-w-[44px] shrink-0 inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-700"
          aria-label={isFa ? 'بستن راهنما' : 'Dismiss Quick Start'}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
