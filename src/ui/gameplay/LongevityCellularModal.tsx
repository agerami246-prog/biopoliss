import { useMemo, useState } from 'react';
import { CheckCircle2, Compass, Sparkles, X, Zap } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { useGameStore } from '../../core/gameStore';
import {
  LONGEVITY_HABITS,
  simulateCellularLongevity,
  type LongevitySimInput,
} from '../../gameplay/longevityCellularEngine';
import { useV2ExpansionStore, v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function LongevityCellularModal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const longevityHabitsDone = useV2ExpansionStore((s) => s.progress.longevityHabitsDone);

  const [tab, setTab] = useState<'sim' | 'habits'>('sim');
  const [input, setInput] = useState<LongevitySimInput>({
    zone2CardioMinWeek: 120,
    strengthSessionsWeek: 2,
    overnightFastHours: 12,
    sleepAndCalmScore: 7,
  });

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const sim = useMemo(() => simulateCellularLongevity(input), [input]);
  const tierColor =
    sim.tier === 'thriving' ? '#34d399' : sim.tier === 'resilient' ? '#38bdf8' : '#f59e0b';

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v3LongevityTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-emerald-400/35 bg-[#061816]/95 shadow-[0_24px_64px_rgba(2,6,23,0.9)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-emerald-950/75 to-slate-900/75 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-300">
              <Zap className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                {t(language, 'v3LongevityTitle')}
              </h2>
              <p className="text-xs text-emerald-200/80">
                {t(language, 'v3LongevitySubtitle')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => v2ExpansionStore.closeV2Modal()}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/15 hover:text-white"
            aria-label={isFa ? 'بستن' : 'Close'}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-white/10 px-5 py-2.5">
          <button
            type="button"
            onClick={() => setTab('sim')}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              tab === 'sim'
                ? 'bg-emerald-500/25 text-emerald-100 ring-1 ring-emerald-400/50'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{isFa ? 'نیروگاه میتوکندری و اتوفاژی' : 'Mitochondria & Autophagy Sim'}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('habits')}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              tab === 'habits'
                ? 'bg-cyan-500/25 text-cyan-100 ring-1 ring-cyan-400/50'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {isFa
              ? `ستون‌های طول عمر سالم (${longevityHabitsDone.length}/${LONGEVITY_HABITS.length})`
              : `Healthspan Pillars (${longevityHabitsDone.length}/${LONGEVITY_HABITS.length})`}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'sim' ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900/75 p-4 lg:col-span-6">
                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">{isFa ? 'هوازی منطقه ۲ هفتگی (دقیقه)' : 'Zone-2 Cardio (min/wk)'}</span>
                    <span className="text-emerald-300">{input.zone2CardioMinWeek} min</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={240}
                    step={15}
                    value={input.zone2CardioMinWeek}
                    onChange={(e) => setInput((p) => ({ ...p, zone2CardioMinWeek: Number(e.target.value) }))}
                    className="w-full accent-emerald-400"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">{isFa ? 'جلسات تمرین مقاومتی در هفته' : 'Strength Sessions / Week'}</span>
                    <span className="text-cyan-300">{input.strengthSessionsWeek}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={5}
                    step={1}
                    value={input.strengthSessionsWeek}
                    onChange={(e) =>
                      setInput((p) => ({ ...p, strengthSessionsWeek: Number(e.target.value) }))
                    }
                    className="w-full accent-cyan-400"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">{isFa ? 'پنجره استراحت گوارشی شبانه (ساعت)' : 'Overnight Metabolic Rest (h)'}</span>
                    <span className="text-amber-300">{input.overnightFastHours} h</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={16}
                    step={1}
                    value={input.overnightFastHours}
                    onChange={(e) => setInput((p) => ({ ...p, overnightFastHours: Number(e.target.value) }))}
                    className="w-full accent-amber-400"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">{isFa ? 'خواب عمیق و آرامش عصبی (۱ تا ۱۰)' : 'Deep Sleep & Calm (1–10)'}</span>
                    <span className="text-violet-300">{input.sleepAndCalmScore}/10</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    step={1}
                    value={input.sleepAndCalmScore}
                    onChange={(e) => setInput((p) => ({ ...p, sleepAndCalmScore: Number(e.target.value) }))}
                    className="w-full accent-violet-400"
                  />
                </div>
              </div>

              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-400/25 bg-slate-950/80 p-4 lg:col-span-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-200">
                    {isFa ? 'شاخص تاب‌آوری طول عمر سالم (Healthspan)' : 'Cellular Healthspan Index'}
                  </span>
                  <span className="text-lg font-black" style={{ color: tierColor }}>
                    {sim.healthspanIndex}/100
                  </span>
                </div>

                {/* Live Mitochondria SVG */}
                <svg viewBox="0 0 240 84" className="mx-auto h-20 w-full max-w-[260px]">
                  <rect
                    x="14"
                    y="12"
                    width="212"
                    height="60"
                    rx="30"
                    fill="#062c25"
                    stroke={tierColor}
                    strokeWidth="3"
                  />
                  <path
                    d="M36 42 Q50 22 64 42 T92 42 T120 42 T148 42 T176 42 T204 42"
                    fill="none"
                    stroke="#34d399"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-white/5 p-2">
                    <div className="text-[10px] text-slate-400">{isFa ? 'کارایی ATP' : 'Mito ATP'}</div>
                    <div className="text-xs font-extrabold text-emerald-300">{sim.mitochondrialAtpPct}%</div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-2">
                    <div className="text-[10px] text-slate-400">{isFa ? 'پاکسازی اتوفاژی' : 'Autophagy'}</div>
                    <div className="text-xs font-extrabold text-amber-300">{sim.autophagyCleanupPct}%</div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-2">
                    <div className="text-[10px] text-slate-400">{isFa ? 'سپر تلومر' : 'Telomere'}</div>
                    <div className="text-xs font-extrabold text-cyan-300">{sim.telomereShieldPct}%</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    v2ExpansionStore.flyToOrganTarget('muscles', {
                      cutawayAxis: 'axial',
                      pulseType: 'oxygen',
                    })
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg hover:brightness-110"
                >
                  <Compass className="h-4 w-4" />
                  <span>{isFa ? 'نمای سه‌بعدی عضلات و نیروگاه میتوکندری' : 'Inspect 3D Muscle Mitochondria'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {LONGEVITY_HABITS.map((habit) => {
                const done = longevityHabitsDone.includes(habit.id);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => {
                      bioAudioEngine.unlock();
                      v2ExpansionStore.toggleLongevityHabit(habit.id);
                      if (!done) {
                        v2ExpansionStore.triggerVisualPulse('heal', 1000);
                        if (soundEnabled) bioAudioEngine.playUiTone(620, 'sine', 0.08, 0.05);
                      }
                    }}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-start transition ${
                      done
                        ? 'border-emerald-400/45 bg-emerald-950/35'
                        : 'border-white/10 bg-slate-900/70 hover:bg-white/5'
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${done ? 'text-emerald-400' : 'text-slate-500'}`}
                    />
                    <div>
                      <div className="text-xs font-extrabold text-white">
                        {isFa ? habit.labelFa : habit.labelEn}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-300">
                        {isFa ? habit.scienceFa : habit.scienceEn}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
