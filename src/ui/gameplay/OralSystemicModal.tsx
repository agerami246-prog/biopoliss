import { useMemo, useState } from 'react';
import { CheckCircle2, Compass, ShieldCheck, Sparkles, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { useGameStore } from '../../core/gameStore';
import {
  ORAL_HABITS,
  simulateOralSystemic,
  type OralSimInput,
} from '../../gameplay/oralSystemicEngine';
import { useV2ExpansionStore, v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function OralSystemicModal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const habitsDone = useV2ExpansionStore((s) => s.progress.oralHabitsDone);

  const [tab, setTab] = useState<'sim' | 'habits'>('sim');
  const [input, setInput] = useState<OralSimInput>({
    sugarySipFrequencyDay: 2,
    brushPerDay: 2,
    flossDaily: true,
    waterRinseAfterMeals: true,
  });

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const sim = useMemo(() => simulateOralSystemic(input), [input]);
  const statusColor =
    sim.status === 'protected' ? '#34d399' : sim.status === 'demineralizing' ? '#f59e0b' : '#f43f5e';

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v3OralTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-cyan-300/35 bg-[#071521]/95 shadow-[0_24px_64px_rgba(2,6,23,0.9)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-cyan-950/75 to-slate-900/75 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-500/20 text-cyan-300">
              <Sparkles className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                {t(language, 'v3OralTitle')}
              </h2>
              <p className="text-xs text-cyan-200/80">
                {t(language, 'v3OralSubtitle')}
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
                ? 'bg-cyan-500/25 text-cyan-100 ring-1 ring-cyan-400/50'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {isFa ? 'شبیه‌ساز pH مینای دندان (آستانه ۵.۵)' : 'Enamel pH 5.5 Curve Sim'}
          </button>
          <button
            type="button"
            onClick={() => setTab('habits')}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              tab === 'habits'
                ? 'bg-emerald-500/25 text-emerald-100 ring-1 ring-emerald-400/50'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>
              {isFa
                ? `عادت‌های سلامت دهان (${habitsDone.length}/${ORAL_HABITS.length})`
                : `Oral-Systemic Habits (${habitsDone.length}/${ORAL_HABITS.length})`}
            </span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'sim' ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900/75 p-4 lg:col-span-6">
                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">
                      {isFa ? 'دفعات ریزه‌خواری قندی/اسیدی در روز' : 'Sugary/Acidic Sips per Day'}
                    </span>
                    <span className="text-rose-300">{input.sugarySipFrequencyDay}x</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={8}
                    step={1}
                    value={input.sugarySipFrequencyDay}
                    onChange={(e) =>
                      setInput((p) => ({ ...p, sugarySipFrequencyDay: Number(e.target.value) }))
                    }
                    className="w-full accent-rose-400"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">{isFa ? 'مسواک با فلوراید در روز' : 'Fluoride Brushing / Day'}</span>
                    <span className="text-cyan-300">{input.brushPerDay}x</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={2}
                    step={1}
                    value={input.brushPerDay}
                    onChange={(e) => setInput((p) => ({ ...p, brushPerDay: Number(e.target.value) }))}
                    className="w-full accent-cyan-400"
                  />
                </div>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-bold text-slate-200">
                  <span>{isFa ? 'نخ دندان شبانه (حفاظت لثه و عروق)' : 'Nightly Flossing (Gum-Heart Shield)'}</span>
                  <input
                    type="checkbox"
                    checked={input.flossDaily}
                    onChange={(e) => setInput((p) => ({ ...p, flossDaily: e.target.checked }))}
                    className="h-4 w-4 accent-emerald-400"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-bold text-slate-200">
                  <span>{isFa ? 'شستشو با آب ساده پس از خوراکی‌ها' : 'Plain Water Rinse After Meals'}</span>
                  <input
                    type="checkbox"
                    checked={input.waterRinseAfterMeals}
                    onChange={(e) =>
                      setInput((p) => ({ ...p, waterRinseAfterMeals: e.target.checked }))
                    }
                    className="h-4 w-4 accent-cyan-400"
                  />
                </label>
              </div>

              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-cyan-400/25 bg-slate-950/80 p-4 lg:col-span-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-cyan-200">
                      {isFa ? 'کف pH مینای دندان (خطر زیر ۵.۵)' : 'Minimum Enamel pH (Critical < 5.5)'}
                    </span>
                    <span className="text-lg font-black" style={{ color: statusColor }}>
                      pH {sim.minEnamelPh}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-xl bg-white/5 p-2">
                      <div className="text-[10px] text-slate-400">{isFa ? 'حمله اسیدی روزانه' : 'Acid Attack'}</div>
                      <div className="text-xs font-extrabold text-rose-300">{sim.acidAttackMinutesDay} min</div>
                    </div>
                    <div className="rounded-xl bg-white/5 p-2">
                      <div className="text-[10px] text-slate-400">{isFa ? 'بازسازی مینا' : 'Remineralization'}</div>
                      <div className="text-xs font-extrabold text-cyan-300">{sim.enamelReminPct}%</div>
                    </div>
                    <div className="rounded-xl bg-white/5 p-2">
                      <div className="text-[10px] text-slate-400">{isFa ? 'سپر لثه-قلب' : 'Gum-Heart Shield'}</div>
                      <div className="text-xs font-extrabold text-emerald-300">{sim.gumSystemicShieldPct}%</div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    v2ExpansionStore.flyToOrganTarget('heart', {
                      cutawayAxis: 'coronal',
                      xrayFocus: true,
                      pulseType: sim.status === 'protected' ? 'heal' : 'shock',
                    })
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg hover:brightness-110"
                >
                  <Compass className="h-4 w-4" />
                  <span>{isFa ? 'بررسی پیوند التهاب لثه و قلب در سه‌بعدی' : 'Inspect 3D Gum-to-Heart Link'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {ORAL_HABITS.map((habit) => {
                const done = habitsDone.includes(habit.id);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => {
                      bioAudioEngine.unlock();
                      v2ExpansionStore.toggleOralHabit(habit.id);
                      if (!done) {
                        v2ExpansionStore.triggerVisualPulse('heal', 1000);
                        if (soundEnabled) bioAudioEngine.playUiTone(610, 'sine', 0.08, 0.05);
                      }
                    }}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-start transition ${
                      done
                        ? 'border-cyan-400/45 bg-cyan-950/35'
                        : 'border-white/10 bg-slate-900/70 hover:bg-white/5'
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${done ? 'text-cyan-400' : 'text-slate-500'}`}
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
