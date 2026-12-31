import { useState } from 'react';
import { Heart, ShieldCheck, Sparkles, Wind, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { gameStore, useGameStore } from '../../core/gameStore';
import {
  CALM_ACTIVITIES,
  type CalmActivityId,
  buildParentCalmSummary,
} from '../../gameplay/autismCalmWorld';
import {
  useV2ExpansionStore,
  v2ExpansionStore,
} from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function AutismCalmWorldModal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const progress = useV2ExpansionStore((s) => s.progress);
  const sensoryLock = useV2ExpansionStore((s) => s.autismSensoryLock);

  const [tab, setTab] = useState<'play' | 'parents'>('play');
  const [activeId, setActiveId] = useState<CalmActivityId>('calm_breathing');
  const [inhalePhase, setInhalePhase] = useState(true);
  const [parentGateOpen, setParentGateOpen] = useState(false);

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;
  const activeSpec =
    CALM_ACTIVITIES.find((a) => a.id === activeId) ?? CALM_ACTIVITIES[0];
  const parentSummary = buildParentCalmSummary(
    progress.autismCalmSessions,
    progress.autismBreathingCycles,
  );

  const handleGentleTap = () => {
    bioAudioEngine.unlock();
    if (soundEnabled) {
      bioAudioEngine.playUiTone(activeSpec.softToneHz, 'sine', 0.22, 0.04);
    }
    setInhalePhase((prev) => !prev);
    v2ExpansionStore.recordAutismBreath();
  };

  const handleViewIn3D = () => {
    v2ExpansionStore.setAutismSensoryLock(true);
    v2ExpansionStore.closeV2Modal();
    gameStore.getState().setScreen('playing');
    gameStore
      .getState()
      .requestCameraFocus(activeSpec.anatomyId, activeSpec.systemId, activeSpec.scale);
  };

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#07131e]/88 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v2AutismTitle')}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-sky-300/35 bg-[#0b1b2b]/96 shadow-[0_20px_56px_rgba(2,12,24,0.8)]">
        <div className="flex items-center justify-between border-b border-sky-300/20 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-sky-300" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold text-sky-50 sm:text-lg">
                {t(language, 'v2AutismTitle')}
              </h2>
              <p className="text-xs text-sky-200/75">
                {isFa
                  ? 'قفل حسی-آرام فعال: بدون تایمر، بدون آژیر و بدون فشار'
                  : 'Sensory-Safe Lock active: zero timers, zero alarms, zero pressure'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => { if (sensoryLock) { setParentGateOpen(true); } else { v2ExpansionStore.closeV2Modal(); } }}
            className="rounded-xl border border-sky-400/25 bg-slate-900/60 p-2 text-sky-200 hover:bg-sky-900/40"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 border-b border-sky-300/15 px-5 py-2.5">
          <button
            type="button"
            onClick={() => setTab('play')}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'play'
                ? 'bg-sky-400/25 text-sky-100 border border-sky-300/50'
                : 'text-sky-200/70 hover:bg-sky-900/30'
            }`}
          >
            {isFa ? 'فعالیت آرام‌بخش' : 'Calm Activities'}
          </button>
          <button
            type="button"
            onClick={() => setTab('parents')}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              tab === 'parents'
                ? 'bg-teal-400/25 text-teal-100 border border-teal-300/50'
                : 'text-sky-200/70 hover:bg-sky-900/30'
            }`}
          >
            {isFa ? 'پنل والدین و کاردرمانگر' : 'Parent & Therapist Panel'}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'play' ? (
            <div className="flex flex-col items-center gap-5">
              <div className="grid w-full grid-cols-1 gap-2 sm:grid-cols-3">
                {CALM_ACTIVITIES.map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => setActiveId(act.id)}
                    className={`rounded-2xl border p-3 text-start transition-colors ${
                      activeId === act.id
                        ? 'border-sky-300/60 bg-sky-500/20 text-sky-50'
                        : 'border-sky-400/20 bg-slate-900/50 text-sky-200/80 hover:border-sky-300/40'
                    }`}
                  >
                    <div className="text-xs font-bold">
                      {isFa ? act.titleFa : act.titleEn}
                    </div>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleGentleTap}
                className={`flex h-44 w-44 flex-col items-center justify-center rounded-full border-2 transition-all duration-700 ${
                  inhalePhase
                    ? 'scale-105 border-sky-300/70 bg-sky-400/20 shadow-[0_0_40px_rgba(56,189,248,0.28)]'
                    : 'scale-95 border-teal-300/60 bg-teal-400/15 shadow-[0_0_24px_rgba(45,212,191,0.18)]'
                }`}
              >
                {activeId === 'gentle_heartbeat' ? (
                  <Heart className="h-10 w-10 text-sky-200" />
                ) : (
                  <Wind className="h-10 w-10 text-sky-200" />
                )}
                <span className="mt-2 text-sm font-bold text-sky-50">
                  {inhalePhase
                    ? isFa
                      ? 'لمس آرام (دم)'
                      : 'Gentle Tap (Inhale)'
                    : isFa
                      ? 'رهاسازی نرم (بازدم)'
                      : 'Soft Release (Exhale)'}
                </span>
                <span className="mt-1 text-[11px] text-sky-200/80">
                  {progress.autismBreathingCycles} {isFa ? 'چرخه آرام' : 'calm cycles'}
                </span>
              </button>

              <p className="max-w-md text-center text-xs leading-relaxed text-sky-100/85">
                {isFa ? activeSpec.cueFa : activeSpec.cueEn}
              </p>

              <button
                type="button"
                onClick={handleViewIn3D}
                className="inline-flex items-center gap-2 rounded-2xl border border-teal-300/50 bg-teal-500/20 px-4 py-2.5 text-xs font-semibold text-teal-100 hover:bg-teal-500/30"
              >
                <Sparkles className="h-4 w-4" />
                <span>
                  {isFa ? 'نمایش آرام این اندام در صحنه سه‌بعدی' : 'View Gently in 3D Scene'}
                </span>
              </button>
            <button
              type="button"
              onClick={() => v2ExpansionStore.openStoryDirector('autism_blue_bubble')}
              className="min-h-[48px] rounded-2xl border border-sky-300/50 bg-sky-400/20 hover:bg-sky-400/30 px-4 py-2.5 text-xs font-extrabold text-sky-100 transition"
            >
              {isFa ? '🫧 سفر حباب آبی (۵ ایستگاه آرام بدون تایمر)' : '🫧 Blue Bubble Journey (5 Calm Stations)'}
            </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-sky-400/25 bg-slate-900/60 p-4">
                  <div className="text-xs text-sky-200/70">
                    {isFa ? 'جلسات آرامش ثبت‌شده' : 'Calm Sessions'}
                  </div>
                  <div className="mt-1 text-2xl font-extrabold text-sky-100">
                    {parentSummary.totalSessions}
                  </div>
                </div>
                <div className="rounded-2xl border border-teal-400/25 bg-slate-900/60 p-4">
                  <div className="text-xs text-teal-200/70">
                    {isFa ? 'مجموع چرخه‌های تنفس' : 'Total Breath Cycles'}
                  </div>
                  <div className="mt-1 text-2xl font-extrabold text-teal-100">
                    {parentSummary.totalBreathCycles}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-sky-300/25 bg-sky-950/40 p-4 text-xs leading-relaxed text-sky-100">
                {isFa ? parentSummary.recommendationFa : parentSummary.recommendationEn}
              </div>

              <div className="flex items-center justify-between rounded-2xl border border-slate-700/70 bg-slate-900/60 p-3.5">
                <span className="text-xs font-medium text-sky-100">
                  {isFa ? 'قفل حسی-آرام در کل صحنه سه‌بعدی' : 'Global 3D Sensory-Safe Lock'}
                </span>
                <button
                  type="button"
                  onClick={() => v2ExpansionStore.setAutismSensoryLock(!sensoryLock)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                    sensoryLock
                      ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/50'
                      : 'bg-slate-800 text-slate-300 border border-slate-600'
                  }`}
                >
                  {sensoryLock ? (isFa ? 'فعال' : 'Active') : isFa ? 'خاموش' : 'Off'}
                </button>
              </div>
            </div>
          )}
        </div>

        {parentGateOpen && (
          <div className="border-t border-sky-400/30 bg-slate-950/95 px-5 py-4 space-y-2.5">
            <div className="text-xs font-bold text-sky-200">
              {isFa
                ? 'قفل آرام والدین: برای خروج از دنیای آرام اوتیسم، حاصل ۴ + ۳ را انتخاب کنید'
                : 'Parent Exit Gate: To leave Autism Calm World, tap the answer to 4 + 3'}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {[5, 7, 9].map((ans) => (
                <button
                  key={ans}
                  type="button"
                  onClick={() => {
                    if (ans === 7) {
                      v2ExpansionStore.setAutismSensoryLock(false);
                      setParentGateOpen(false);
                      v2ExpansionStore.closeV2Modal();
                    }
                  }}
                  className="min-h-[44px] min-w-[64px] rounded-xl border border-sky-400/40 bg-sky-500/15 px-4 text-sm font-bold text-sky-100 hover:bg-sky-500/25 tabular-nums"
                >
                  {ans}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setParentGateOpen(false)}
                className="min-h-[44px] rounded-xl border border-slate-700 bg-slate-800 px-3 text-xs text-slate-300"
              >
                {isFa ? 'ماندن در دنیای آرام' : 'Stay in Calm World'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
