import { useMemo, useState } from 'react';
import { CheckCircle2, Compass, Moon, Sparkles, Sun, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { useGameStore } from '../../core/gameStore';
import {
  SLEEP_HABITS,
  formatBedtimeHour,
  simulateCircadianSleep,
  type SleepSimInput,
  type SleepStage,
} from '../../gameplay/circadianSleepEngine';
import { useV2ExpansionStore, v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

const STAGE_Y: Record<SleepStage, number> = {
  awake: 24,
  rem: 54,
  light: 86,
  deep: 118,
};

const STAGE_COLOR: Record<SleepStage, string> = {
  awake: '#fb7185',
  rem: '#c084fc',
  light: '#38bdf8',
  deep: '#34d399',
};

export default function CircadianSleepModal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const sleepHabitsDone = useV2ExpansionStore((s) => s.progress.sleepHabitsDone);

  const [tab, setTab] = useState<'sim' | 'hygiene'>('sim');
  const [input, setInput] = useState<SleepSimInput>({
    bedtimeHour: 23,
    sleepDurationHours: 7.5,
    blueLightBeforeBedMin: 25,
    lastCaffeineHour: 14,
  });

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const sim = useMemo(() => simulateCircadianSleep(input), [input]);

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v3SleepTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-violet-400/35 bg-[#0a0f26]/95 shadow-[0_24px_64px_rgba(2,6,23,0.9)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-violet-950/75 to-slate-900/75 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-500/20 text-violet-300">
              <Moon className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                {t(language, 'v3SleepTitle')}
              </h2>
              <p className="text-xs text-violet-200/80">
                {t(language, 'v3SleepSubtitle')}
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
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              tab === 'sim'
                ? 'bg-violet-500/25 text-violet-100 ring-1 ring-violet-400/50'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {isFa ? 'شبیه‌ساز معماری خواب و ملاتونین' : 'Sleep Architecture & Melatonin Sim'}
          </button>
          <button
            type="button"
            onClick={() => setTab('hygiene')}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              tab === 'hygiene'
                ? 'bg-indigo-500/25 text-indigo-100 ring-1 ring-indigo-400/50'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {isFa
              ? `تنظیم ساعت بیولوژیک (${sleepHabitsDone.length}/${SLEEP_HABITS.length})`
              : `Circadian Reset (${sleepHabitsDone.length}/${SLEEP_HABITS.length})`}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'sim' ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900/70 p-4 lg:col-span-6">
                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">{isFa ? 'ساعت رفتن به رختخواب' : 'Bedtime'}</span>
                    <span className="text-violet-300">{formatBedtimeHour(input.bedtimeHour)}</span>
                  </div>
                  <input
                    type="range"
                    min={21}
                    max={27}
                    step={0.5}
                    value={input.bedtimeHour}
                    onChange={(e) => setInput((p) => ({ ...p, bedtimeHour: Number(e.target.value) }))}
                    className="w-full accent-violet-400"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">{isFa ? 'مدت خواب شبانه' : 'Sleep Duration'}</span>
                    <span className="text-emerald-300">
                      {input.sleepDurationHours.toFixed(1)} {isFa ? 'ساعت' : 'hrs'}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={10}
                    step={0.5}
                    value={input.sleepDurationHours}
                    onChange={(e) =>
                      setInput((p) => ({ ...p, sleepDurationHours: Number(e.target.value) }))
                    }
                    className="w-full accent-emerald-400"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">
                      {isFa ? 'نور آبی موبایل پیش از خواب (دقیقه)' : 'Pre-Bed Blue-Light Screen (min)'}
                    </span>
                    <span className="text-sky-300">{input.blueLightBeforeBedMin} min</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={120}
                    step={5}
                    value={input.blueLightBeforeBedMin}
                    onChange={(e) =>
                      setInput((p) => ({ ...p, blueLightBeforeBedMin: Number(e.target.value) }))
                    }
                    className="w-full accent-sky-400"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">
                      {isFa ? 'آخرین ساعت مصرف قهوه / چای پررنگ' : 'Last Caffeine Hour'}
                    </span>
                    <span className="text-amber-300">{formatBedtimeHour(input.lastCaffeineHour)}</span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={23}
                    step={1}
                    value={input.lastCaffeineHour}
                    onChange={(e) =>
                      setInput((p) => ({ ...p, lastCaffeineHour: Number(e.target.value) }))
                    }
                    className="w-full accent-amber-400"
                  />
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setInput({
                        bedtimeHour: 22.5,
                        sleepDurationHours: 8,
                        blueLightBeforeBedMin: 0,
                        lastCaffeineHour: 13,
                      })
                    }
                    className="flex items-center gap-1 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-1.5 text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/25"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{isFa ? 'حالت ایده‌آل بازسازی مغز' : 'Optimal Brain Recovery'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setInput({
                        bedtimeHour: 26,
                        sleepDurationHours: 5,
                        blueLightBeforeBedMin: 90,
                        lastCaffeineHour: 21,
                      })
                    }
                    className="flex items-center gap-1 rounded-xl border border-rose-400/35 bg-rose-500/15 px-3 py-1.5 text-[11px] font-bold text-rose-200 hover:bg-rose-500/25"
                  >
                    <Sun className="h-3.5 w-3.5" />
                    <span>{isFa ? 'شب بیداری و اسکرول' : 'Late Scroll Night'}</span>
                  </button>
                </div>
              </div>

              {/* Right: Live Hypnogram SVG + Glymphatic Metrics */}
              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-violet-400/25 bg-slate-950/80 p-4 lg:col-span-6">
                <div>
                  <div className="mb-2 flex items-center justify-between text-xs font-bold">
                    <span className="text-violet-200">
                      {isFa ? 'هیپنوگرام زنده مراحل خواب' : 'Live Sleep-Stage Hypnogram'}
                    </span>
                    <span className="text-[11px] text-emerald-300">
                      {isFa
                        ? `پاکسازی گلیمفاتیک مغز: ${sim.glymphaticClearancePct}%`
                        : `Brain Glymphatic Wash: ${sim.glymphaticClearancePct}%`}
                    </span>
                  </div>
                  <svg viewBox="0 0 280 140" className="h-36 w-full rounded-xl bg-slate-900/90">
                    {sim.hypnogram.map((blk, i) => {
                      const x = 14 + i * 16;
                      const y = STAGE_Y[blk.stage];
                      return (
                        <rect
                          key={blk.hourOffset}
                          x={x}
                          y={y}
                          width="13"
                          height={132 - y}
                          rx="3"
                          fill={STAGE_COLOR[blk.stage]}
                          opacity="0.88"
                        />
                      );
                    })}
                  </svg>
                  <div className="mt-1.5 flex flex-wrap justify-between gap-2 text-[10px] text-slate-300">
                    <span className="text-emerald-300">
                      {isFa ? `خواب عمیق N3: ${sim.deepSleepPct}%` : `Deep N3: ${sim.deepSleepPct}%`}
                    </span>
                    <span className="text-purple-300">REM: {sim.remSleepPct}%</span>
                    <span className="text-rose-300">
                      {isFa
                        ? `سرکوب ملاتونین: ${sim.melatoninSuppressionPct}%`
                        : `Melatonin Drop: ${sim.melatoninSuppressionPct}%`}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="rounded-xl bg-white/5 p-2.5">
                    <div className="text-[10px] text-slate-400">
                      {isFa ? 'هوشیاری فردا' : 'Next-Day Alertness'}
                    </div>
                    <div className="mt-0.5 text-sm font-extrabold text-cyan-300">
                      {sim.daytimeAlertnessPct}%
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-2.5">
                    <div className="text-[10px] text-slate-400">
                      {isFa ? 'هم‌ترازی ساعت بدن' : 'Circadian Alignment'}
                    </div>
                    <div className="mt-0.5 text-xs font-extrabold text-violet-200">
                      {sim.circadianAlignment === 'aligned'
                        ? isFa
                          ? 'هم‌تراز و سالم'
                          : 'Aligned'
                        : sim.circadianAlignment === 'drifted'
                          ? isFa
                            ? 'انحراف خفیف'
                            : 'Drifted'
                          : isFa
                            ? 'جت‌لگ اجتماعی'
                            : 'Social Jetlag'}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    v2ExpansionStore.flyToOrganTarget('brain', {
                      cutawayAxis: 'sagittal',
                      xrayFocus: true,
                      pulseType: sim.circadianAlignment === 'aligned' ? 'neural' : 'shock',
                    })
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-lg transition hover:brightness-110"
                >
                  <Compass className="h-4 w-4" />
                  <span>
                    {isFa
                      ? 'مشاهده سه‌بعدی مغز و هسته ساعت بیولوژیک'
                      : 'Inspect 3D Brain & Circadian Clock'}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {SLEEP_HABITS.map((habit) => {
                const done = sleepHabitsDone.includes(habit.id);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => {
                      bioAudioEngine.unlock();
                      v2ExpansionStore.toggleSleepHabit(habit.id);
                      if (!done) {
                        v2ExpansionStore.triggerVisualPulse('neural', 1000);
                        if (soundEnabled) bioAudioEngine.playUiTone(580, 'sine', 0.08, 0.05);
                      }
                    }}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-start transition ${
                      done
                        ? 'border-violet-400/45 bg-violet-950/35'
                        : 'border-white/10 bg-slate-900/70 hover:bg-white/5'
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${done ? 'text-violet-400' : 'text-slate-500'}`}
                    />
                    <div>
                      <div className="text-xs font-extrabold text-white">
                        {isFa ? habit.labelFa : habit.labelEn}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-300">
                        {isFa ? habit.mechanismFa : habit.mechanismEn}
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
