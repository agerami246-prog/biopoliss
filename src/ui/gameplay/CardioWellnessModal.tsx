import { useMemo, useState } from 'react';
import { Activity, CheckCircle2, Compass, HeartPulse, ShieldCheck, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { useGameStore } from '../../core/gameStore';
import {
  CARDIO_HABITS,
  simulateCardioWellness,
  type CardioSimInput,
} from '../../gameplay/cardioWellnessEngine';
import { useV2ExpansionStore, v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function CardioWellnessModal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const cardioHabitsDone = useV2ExpansionStore((s) => s.progress.cardioHabitsDone);

  const [tab, setTab] = useState<'sim' | 'habits'>('sim');
  const [input, setInput] = useState<CardioSimInput>({
    sodiumGramsDay: 2.5,
    aerobicMinWeek: 120,
    stressLevel: 4,
    potassiumGreensServings: 3,
  });

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const sim = useMemo(() => simulateCardioWellness(input), [input]);

  const statusColor =
    sim.bpCategory === 'optimal'
      ? '#34d399'
      : sim.bpCategory === 'elevated'
        ? '#f59e0b'
        : '#f43f5e';

  // Arterial lumen radius scales smoothly with elasticity (26..44)
  const lumenRadius = 22 + (sim.arterialElasticityPct / 100) * 22;

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v3CardioTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-rose-400/35 bg-[#160b14]/95 shadow-[0_24px_64px_rgba(2,6,23,0.9)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-rose-950/75 to-slate-900/75 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-300">
              <HeartPulse className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                {t(language, 'v3CardioTitle')}
              </h2>
              <p className="text-xs text-rose-200/80">
                {t(language, 'v3CardioSubtitle')}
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
                ? 'bg-rose-500/25 text-rose-100 ring-1 ring-rose-400/50'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Activity className="h-3.5 w-3.5" />
            <span>{isFa ? 'شبیه‌ساز زنده فشار خون و شریان' : 'Live BP & Artery Sim'}</span>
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
                ? `عادت‌های محافظ قلب (${cardioHabitsDone.length}/${CARDIO_HABITS.length})`
                : `Heart-Protective Habits (${cardioHabitsDone.length}/${CARDIO_HABITS.length})`}
            </span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'sim' ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900/75 p-4 lg:col-span-6">
                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">{isFa ? 'مصرف روزانه سدیم (گرم)' : 'Daily Sodium (g)'}</span>
                    <span className="text-rose-300">{input.sodiumGramsDay.toFixed(1)} g</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={7}
                    step={0.2}
                    value={input.sodiumGramsDay}
                    onChange={(e) => setInput((p) => ({ ...p, sodiumGramsDay: Number(e.target.value) }))}
                    className="w-full accent-rose-400"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">
                      {isFa ? 'ورزش هوازی هفتگی (دقیقه)' : 'Weekly Aerobic Activity (min)'}
                    </span>
                    <span className="text-emerald-300">{input.aerobicMinWeek} min</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={300}
                    step={15}
                    value={input.aerobicMinWeek}
                    onChange={(e) => setInput((p) => ({ ...p, aerobicMinWeek: Number(e.target.value) }))}
                    className="w-full accent-emerald-400"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">{isFa ? 'سطح استرس مزمن (۱ تا ۱۰)' : 'Chronic Stress (1–10)'}</span>
                    <span className="text-amber-300">{input.stressLevel}/10</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    step={1}
                    value={input.stressLevel}
                    onChange={(e) => setInput((p) => ({ ...p, stressLevel: Number(e.target.value) }))}
                    className="w-full accent-amber-400"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">
                      {isFa ? 'وعده سبزیجات/میوه پتاسیم‌دار روزانه' : 'Daily Potassium Greens Servings'}
                    </span>
                    <span className="text-cyan-300">{input.potassiumGreensServings}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={6}
                    step={1}
                    value={input.potassiumGreensServings}
                    onChange={(e) =>
                      setInput((p) => ({ ...p, potassiumGreensServings: Number(e.target.value) }))
                    }
                    className="w-full accent-cyan-400"
                  />
                </div>
              </div>

              {/* Right: Live Arterial Cross-Section SVG */}
              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-rose-400/25 bg-slate-950/80 p-4 lg:col-span-6">
                <div className="text-center">
                  <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
                    <span className="text-rose-200">
                      {isFa ? 'نمای مقطعی زنده شریان و جریان خون' : 'Live Arterial Lumen Cross-Section'}
                    </span>
                    <span className="font-extrabold" style={{ color: statusColor }}>
                      {sim.systolicMmHg}/{sim.diastolicMmHg} mmHg
                    </span>
                  </div>
                  <svg viewBox="0 0 220 130" className="mx-auto h-32 w-full max-w-[230px]">
                    {/* Outer arterial wall */}
                    <circle cx="110" cy="65" r="52" fill="#3b0d1b" stroke={statusColor} strokeWidth="5" />
                    {/* Inner open lumen */}
                    <circle
                      cx="110"
                      cy="65"
                      r={lumenRadius}
                      fill="rgba(244,63,94,0.28)"
                      stroke="#fb7185"
                      strokeWidth="2"
                    />
                    {/* Red blood cells inside lumen */}
                    <circle cx="100" cy="60" r="6" fill="#ef4444" />
                    <circle cx="118" cy="70" r="6" fill="#ef4444" />
                    <circle cx="112" cy="52" r="5" fill="#f87171" />
                  </svg>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-white/5 p-2">
                    <div className="text-[10px] text-slate-400">{isFa ? 'نبض استراحت' : 'Resting HR'}</div>
                    <div className="text-xs font-extrabold text-rose-200">{sim.restingHrBpm} bpm</div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-2">
                    <div className="text-[10px] text-slate-400">{isFa ? 'کشسانی رگ' : 'Elasticity'}</div>
                    <div className="text-xs font-extrabold text-emerald-300">{sim.arterialElasticityPct}%</div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-2">
                    <div className="text-[10px] text-slate-400">{isFa ? 'امتیاز عروقی' : 'Vascular Score'}</div>
                    <div className="text-xs font-extrabold" style={{ color: statusColor }}>
                      {sim.vascularScore}/100
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      v2ExpansionStore.flyToOrganTarget('heart', {
                        cutawayAxis: 'coronal',
                        xrayFocus: true,
                        pulseType: sim.bpCategory === 'optimal' ? 'heal' : 'shock',
                      })
                    }
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-rose-500/20 px-3 py-2 text-xs font-bold text-rose-100 ring-1 ring-rose-400/40 hover:bg-rose-500/30"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    <span>{isFa ? 'نمای سه‌بعدی قلب' : '3D Heart Cutaway'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      v2ExpansionStore.flyToOrganTarget('vessels', {
                        cutawayAxis: 'axial',
                        xrayFocus: true,
                        pulseType: 'oxygen',
                      })
                    }
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-cyan-500/20 px-3 py-2 text-xs font-bold text-cyan-100 ring-1 ring-cyan-400/40 hover:bg-cyan-500/30"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    <span>{isFa ? 'شبکه شریانی آئورت' : '3D Aorta & Vessels'}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {CARDIO_HABITS.map((habit) => {
                const done = cardioHabitsDone.includes(habit.id);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => {
                      bioAudioEngine.unlock();
                      v2ExpansionStore.toggleCardioHabit(habit.id);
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
