import { useMemo, useState } from 'react';
import { CheckCircle2, Compass, Droplets, Flame, Utensils, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { useGameStore } from '../../core/gameStore';
import {
  MEAL_PRESETS,
  NUTRITION_HABITS,
  simulateMetabolicMeal,
  type MealSimInput,
} from '../../gameplay/nutritionMetabolicEngine';
import { useV2ExpansionStore, v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function NutritionMetabolicModal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const habitsDone = useV2ExpansionStore((s) => s.progress.nutritionHabitsDone);

  const [tab, setTab] = useState<'curve' | 'habits'>('curve');
  const [mealInput, setMealInput] = useState<MealSimInput>({
    simpleCarbsG: 42,
    proteinG: 30,
    fiberG: 10,
    waterLitersDay: 2.2,
  });

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const sim = useMemo(() => simulateMetabolicMeal(mealInput), [mealInput]);

  // Build SVG polyline for 4-hour blood glucose (60..240 mg/dL mapped to y=135..15)
  const glucosePolyline = useMemo(() => {
    return sim.points
      .map((p) => {
        const x = 22 + (p.hour / 4) * 236;
        const y = 135 - ((p.glucoseMgDl - 60) / 180) * 120;
        return `${x.toFixed(1)},${Math.max(12, Math.min(138, y)).toFixed(1)}`;
      })
      .join(' ');
  }, [sim.points]);

  const insulinPolyline = useMemo(() => {
    return sim.points
      .map((p) => {
        const x = 22 + (p.hour / 4) * 236;
        const y = 135 - (p.insulinIndex / 100) * 105;
        return `${x.toFixed(1)},${Math.max(15, Math.min(138, y)).toFixed(1)}`;
      })
      .join(' ');
  }, [sim.points]);

  const curveColor =
    sim.crashRisk === 'stable'
      ? '#34d399'
      : sim.crashRisk === 'mild_dip'
        ? '#f59e0b'
        : '#f43f5e';

  const applyPreset = (input: MealSimInput) => {
    bioAudioEngine.unlock();
    setMealInput(input);
    const preview = simulateMetabolicMeal(input);
    v2ExpansionStore.triggerVisualPulse(
      preview.crashRisk === 'reactive_crash' ? 'shock' : 'heal',
      1100,
    );
    if (soundEnabled) bioAudioEngine.playUiTone(540, 'sine', 0.08, 0.05);
  };

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v3NutritionTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-emerald-400/35 bg-[#07161e]/95 shadow-[0_24px_64px_rgba(2,6,23,0.9)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-emerald-950/75 to-slate-900/75 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-300">
              <Utensils className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                {t(language, 'v3NutritionTitle')}
              </h2>
              <p className="text-xs text-emerald-200/80">
                {t(language, 'v3NutritionSubtitle')}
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
            onClick={() => setTab('curve')}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              tab === 'curve'
                ? 'bg-emerald-500/25 text-emerald-100 ring-1 ring-emerald-400/50'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {isFa ? 'شبیه‌ساز منحنی قند و انسولین (۴ ساعته)' : '4-Hour Glucose & Insulin Sim'}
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
              ? `عادت‌های طلایی متابولیسم (${habitsDone.length}/${NUTRITION_HABITS.length})`
              : `Metabolic Habits (${habitsDone.length}/${NUTRITION_HABITS.length})`}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'curve' ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* Presets + Sliders */}
              <div className="space-y-4 lg:col-span-6">
                <div className="flex flex-wrap gap-1.5">
                  {MEAL_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset.input)}
                      className="rounded-xl border border-emerald-400/30 bg-emerald-950/45 px-2.5 py-1.5 text-[11px] font-bold text-emerald-100 transition hover:bg-emerald-500/25"
                    >
                      {isFa ? preset.labelFa : preset.labelEn}
                    </button>
                  ))}
                </div>

                <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900/70 p-4">
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-bold">
                      <span className="text-slate-200">
                        {isFa ? 'کربوهیدرات ساده / قند (گرم)' : 'Simple Carbs / Sugar (g)'}
                      </span>
                      <span className="text-rose-300">{mealInput.simpleCarbsG} g</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={120}
                      step={2}
                      value={mealInput.simpleCarbsG}
                      onChange={(e) =>
                        setMealInput((p) => ({ ...p, simpleCarbsG: Number(e.target.value) }))
                      }
                      className="w-full accent-rose-400"
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex justify-between text-xs font-bold">
                      <span className="text-slate-200">
                        {isFa ? 'پروتئین (گرم)' : 'Protein (g)'}
                      </span>
                      <span className="text-amber-300">{mealInput.proteinG} g</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={70}
                      step={1}
                      value={mealInput.proteinG}
                      onChange={(e) =>
                        setMealInput((p) => ({ ...p, proteinG: Number(e.target.value) }))
                      }
                      className="w-full accent-amber-400"
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex justify-between text-xs font-bold">
                      <span className="text-slate-200">
                        {isFa ? 'فیبر غذایی (گرم)' : 'Dietary Fiber (g)'}
                      </span>
                      <span className="text-emerald-300">{mealInput.fiberG} g</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={30}
                      step={1}
                      value={mealInput.fiberG}
                      onChange={(e) =>
                        setMealInput((p) => ({ ...p, fiberG: Number(e.target.value) }))
                      }
                      className="w-full accent-emerald-400"
                    />
                  </div>

                  <div>
                    <div className="mb-1 flex justify-between text-xs font-bold">
                      <span className="flex items-center gap-1 text-slate-200">
                        <Droplets className="h-3.5 w-3.5 text-cyan-400" />
                        {isFa ? 'آب روزانه (لیتر)' : 'Daily Water Intake (L)'}
                      </span>
                      <span className="text-cyan-300">{mealInput.waterLitersDay.toFixed(1)} L</span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={4}
                      step={0.1}
                      value={mealInput.waterLitersDay}
                      onChange={(e) =>
                        setMealInput((p) => ({ ...p, waterLitersDay: Number(e.target.value) }))
                      }
                      className="w-full accent-cyan-400"
                    />
                  </div>
                </div>
              </div>

              {/* Right: Dual-Channel SVG Curve + 3D Inspect */}
              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-400/25 bg-slate-950/80 p-4 lg:col-span-6">
                <div>
                  <div className="mb-2 flex items-center justify-between text-xs font-bold">
                    <span className="text-emerald-200">
                      {isFa ? 'پاسخ زنده قند خون و انسولین (۰ تا ۴ ساعت)' : 'Live 4h Glucose & Insulin Response'}
                    </span>
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px]" style={{ color: curveColor }}>
                      {isFa ? `امتیاز متابولیک: ${sim.metabolicScore}` : `Metabolic Score: ${sim.metabolicScore}`}
                    </span>
                  </div>
                  <svg viewBox="0 0 280 155" className="h-40 w-full rounded-xl bg-slate-900/90">
                    {/* Optimal target band 80-135 mg/dL */}
                    <rect x="22" y="85" width="236" height="36" fill="rgba(52,211,153,0.12)" />
                    <line x1="22" y1="135" x2="258" y2="135" stroke="#334155" strokeWidth="1.5" />
                    <polyline
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="2"
                      strokeDasharray="4 3"
                      points={insulinPolyline}
                    />
                    <polyline
                      fill="none"
                      stroke={curveColor}
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      points={glucosePolyline}
                    />
                  </svg>
                  <div className="mt-1.5 flex justify-between text-[10px] text-slate-400">
                    <span>{isFa ? 'خط پیوسته: گلوکز خون (mg/dL)' : 'Solid: Blood Glucose (mg/dL)'}</span>
                    <span className="text-sky-300">{isFa ? 'خط‌چین: موج انسولین' : 'Dashed: Insulin Wave'}</span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-white/5 p-2">
                    <div className="text-[10px] text-slate-400">{isFa ? 'اوج قند' : 'Peak Glucose'}</div>
                    <div className="text-xs font-extrabold" style={{ color: curveColor }}>
                      {sim.peakGlucose} mg/dL
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-2">
                    <div className="text-[10px] text-slate-400">{isFa ? 'پایداری سیری' : 'Satiety'}</div>
                    <div className="text-xs font-extrabold text-amber-300">
                      {sim.satietyHours} {isFa ? 'ساعت' : 'hrs'}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-2">
                    <div className="text-[10px] text-slate-400">{isFa ? 'هیدراتاسیون' : 'Hydration'}</div>
                    <div className="text-xs font-extrabold text-cyan-300">
                      {sim.hydrationStatus === 'optimal'
                        ? isFa
                          ? 'ایده‌آل'
                          : 'Optimal'
                        : sim.hydrationStatus === 'borderline'
                          ? isFa
                            ? 'لب‌مرز'
                            : 'Borderline'
                          : isFa
                            ? 'کم‌آب'
                            : 'Low'}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      v2ExpansionStore.flyToOrganTarget('liver', {
                        cutawayAxis: 'axial',
                        pulseType: sim.crashRisk === 'stable' ? 'heal' : 'shock',
                      })
                    }
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500/20 px-3 py-2 text-xs font-bold text-emerald-100 ring-1 ring-emerald-400/40 hover:bg-emerald-500/30"
                  >
                    <Flame className="h-3.5 w-3.5" />
                    <span>{isFa ? 'نمای سه‌بعدی کبد' : '3D Liver View'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      v2ExpansionStore.flyToOrganTarget('kidneys', {
                        cutawayAxis: 'coronal',
                        xrayFocus: true,
                        pulseType: 'oxygen',
                      })
                    }
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-cyan-500/20 px-3 py-2 text-xs font-bold text-cyan-100 ring-1 ring-cyan-400/40 hover:bg-cyan-500/30"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    <span>{isFa ? 'نمای سه‌بعدی کلیه' : '3D Kidney View'}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {NUTRITION_HABITS.map((habit) => {
                const done = habitsDone.includes(habit.id);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => {
                      bioAudioEngine.unlock();
                      v2ExpansionStore.toggleNutritionHabit(habit.id);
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
