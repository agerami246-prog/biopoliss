import { useMemo, useState } from 'react';
import { CheckCircle2, Compass, Sparkles, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { useGameStore } from '../../core/gameStore';
import {
  HORMONE_HABITS,
  simulateHormoneBalance,
  type HormoneSimInput,
} from '../../gameplay/hormoneBalanceEngine';
import { useV2ExpansionStore, v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function HormoneBalanceModal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const habitsDone = useV2ExpansionStore((s) => s.progress.hormoneHabitsDone);

  const [tab, setTab] = useState<'axes' | 'habits'>('axes');
  const [input, setInput] = useState<HormoneSimInput>({
    circadianRegularity: 7,
    sleepQuality: 7,
    nutrientAdequacy: 7,
    chronicStressLoad: 4,
  });

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const sim = useMemo(() => simulateHormoneBalance(input), [input]);

  const statusColor =
    sim.axisStatus === 'harmonized'
      ? '#34d399'
      : sim.axisStatus === 'strained'
        ? '#f59e0b'
        : '#f43f5e';

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v3HormoneTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-pink-400/35 bg-[#160a1c]/95 shadow-[0_24px_64px_rgba(2,6,23,0.9)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-pink-950/70 to-slate-900/75 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-pink-500/20 text-pink-300">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                {t(language, 'v3HormoneTitle')}
              </h2>
              <p className="text-xs text-pink-200/80">
                {t(language, 'v3HormoneSubtitle')}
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
            onClick={() => setTab('axes')}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              tab === 'axes'
                ? 'bg-pink-500/25 text-pink-100 ring-1 ring-pink-400/50'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {isFa ? 'شبیه‌ساز ۴ محور هورمونی' : '4-Axis Endocrine Sim'}
          </button>
          <button
            type="button"
            onClick={() => setTab('habits')}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              tab === 'habits'
                ? 'bg-emerald-500/25 text-emerald-100 ring-1 ring-emerald-400/50'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {isFa
              ? `عادت‌های تعادل هورمونی (${habitsDone.length}/${HORMONE_HABITS.length})`
              : `Hormone Balance Habits (${habitsDone.length}/${HORMONE_HABITS.length})`}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'axes' ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900/75 p-4 lg:col-span-6">
                {(
                  [
                    { key: 'circadianRegularity', fa: 'نظم ساعت خواب و نور صبح', en: 'Circadian Regularity', accent: 'accent-violet-400' },
                    { key: 'sleepQuality', fa: 'کیفیت و عمق خواب شبانه', en: 'Sleep Quality', accent: 'accent-emerald-400' },
                    { key: 'nutrientAdequacy', fa: 'کفایت ریزمغذی‌ها (ید/پروتئین/سلنیوم)', en: 'Nutrient Adequacy', accent: 'accent-cyan-400' },
                    { key: 'chronicStressLoad', fa: 'فشار استرس مزمن (۱ کم تا ۱۰ شدید)', en: 'Chronic Stress Load (1–10)', accent: 'accent-rose-400' },
                  ] as const
                ).map((item) => (
                  <div key={item.key}>
                    <div className="mb-1 flex justify-between text-xs font-bold">
                      <span className="text-slate-200">{isFa ? item.fa : item.en}</span>
                      <span className="text-pink-200">{input[item.key]}/10</span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={10}
                      step={1}
                      value={input[item.key]}
                      onChange={(e) =>
                        setInput((p) => ({ ...p, [item.key]: Number(e.target.value) }))
                      }
                      className={`w-full ${item.accent}`}
                    />
                  </div>
                ))}
              </div>

              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-pink-400/25 bg-slate-950/80 p-4 lg:col-span-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-pink-200">
                    {isFa ? 'هماهنگی محور هیپوتالاموس-هیپوفیز' : 'Hypothalamus-Pituitary Harmony'}
                  </span>
                  <span className="text-sm font-extrabold" style={{ color: statusColor }}>
                    {sim.overallEndocrineScore}/100
                  </span>
                </div>

                <div className="space-y-2.5">
                  {(
                    [
                      { fa: 'آهنگ متابولیسم تیروئید (T3/T4)', en: 'Thyroid Metabolic Pace', val: sim.thyroidPacePct, color: '#38bdf8' },
                      { fa: 'حساسیت گیرنده انسولین', en: 'Insulin Sensitivity', val: sim.insulinSensitivityPct, color: '#34d399' },
                      { fa: 'تعادل ریتم کورتیزول', en: 'Cortisol Rhythm Balance', val: sim.cortisolBalancePct, color: '#f472b6' },
                      { fa: 'بازسازی و هورمون رشد شبانه', en: 'Nocturnal Anabolic Recovery', val: sim.anabolicRecoveryPct, color: '#c084fc' },
                    ] as const
                  ).map((row) => (
                    <div key={row.en}>
                      <div className="mb-1 flex justify-between text-[11px] font-bold">
                        <span className="text-slate-200">{isFa ? row.fa : row.en}</span>
                        <span style={{ color: row.color }}>{row.val}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          style={{ width: `${row.val}%`, backgroundColor: row.color }}
                          className="h-full transition-all"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    v2ExpansionStore.flyToOrganTarget('endocrine', {
                      cutawayAxis: 'sagittal',
                      xrayFocus: true,
                      pulseType: sim.axisStatus === 'harmonized' ? 'heal' : 'shock',
                    })
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-fuchsia-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-lg hover:brightness-110"
                >
                  <Compass className="h-4 w-4" />
                  <span>{isFa ? 'نمای سه‌بعدی غدد درون‌ریز و تیروئید' : 'Inspect 3D Endocrine & Thyroid'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {HORMONE_HABITS.map((habit) => {
                const done = habitsDone.includes(habit.id);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => {
                      bioAudioEngine.unlock();
                      v2ExpansionStore.toggleHormoneHabit(habit.id);
                      if (!done) {
                        v2ExpansionStore.triggerVisualPulse('heal', 1000);
                        if (soundEnabled) bioAudioEngine.playUiTone(610, 'sine', 0.08, 0.05);
                      }
                    }}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-start transition ${
                      done
                        ? 'border-pink-400/45 bg-pink-950/35'
                        : 'border-white/10 bg-slate-900/70 hover:bg-white/5'
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${done ? 'text-pink-400' : 'text-slate-500'}`}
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
