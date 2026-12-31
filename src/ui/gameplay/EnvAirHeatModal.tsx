import { useMemo, useState } from 'react';
import { CheckCircle2, CloudSun, Compass, Droplets, ShieldAlert, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { useGameStore } from '../../core/gameStore';
import {
  ENV_HABITS,
  simulateEnvAirHeat,
  type EnvSimInput,
} from '../../gameplay/envAirHeatEngine';
import { useV2ExpansionStore, v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function EnvAirHeatModal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const habitsDone = useV2ExpansionStore((s) => s.progress.envHabitsDone);

  const [tab, setTab] = useState<'sim' | 'habits'>('sim');
  const [input, setInput] = useState<EnvSimInput>({
    aqi: 125,
    ambientTempC: 33,
    outdoorExertion: 'walk',
    maskOrFilterActive: false,
  });

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const sim = useMemo(() => simulateEnvAirHeat(input), [input]);
  const safetyColor =
    sim.outdoorSafety === 'go' ? '#34d399' : sim.outdoorSafety === 'modify' ? '#f59e0b' : '#f43f5e';

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v3EnvShieldTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-teal-400/35 bg-[#071619]/95 shadow-[0_24px_64px_rgba(2,6,23,0.9)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-teal-950/75 to-slate-900/75 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-500/20 text-teal-300">
              <CloudSun className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                {t(language, 'v3EnvShieldTitle')}
              </h2>
              <p className="text-xs text-teal-200/80">
                {t(language, 'v3EnvShieldSubtitle')}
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
                ? 'bg-teal-500/25 text-teal-100 ring-1 ring-teal-400/50'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {isFa ? 'شبیه‌ساز آلودگی هوا (AQI) و گرما' : 'AQI & Heat-Index Sim'}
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
              ? `سپر محیطی (${habitsDone.length}/${ENV_HABITS.length})`
              : `Air & Heat Shield (${habitsDone.length}/${ENV_HABITS.length})`}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'sim' ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900/75 p-4 lg:col-span-6">
                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">{isFa ? 'شاخص کیفیت هوا (AQI / PM2.5)' : 'Air Quality Index (AQI)'}</span>
                    <span className="text-amber-300">AQI {input.aqi}</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={300}
                    step={5}
                    value={input.aqi}
                    onChange={(e) => setInput((p) => ({ ...p, aqi: Number(e.target.value) }))}
                    className="w-full accent-amber-400"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">{isFa ? 'دمای محیط بیرون (°C)' : 'Ambient Temperature (°C)'}</span>
                    <span className="text-rose-300">{input.ambientTempC}°C</span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={48}
                    step={1}
                    value={input.ambientTempC}
                    onChange={(e) => setInput((p) => ({ ...p, ambientTempC: Number(e.target.value) }))}
                    className="w-full accent-rose-400"
                  />
                </div>

                <div>
                  <div className="mb-1.5 text-xs font-bold text-slate-200">
                    {isFa ? 'شدت فعالیت در فضای باز' : 'Outdoor Exertion Level'}
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'rest', fa: 'توقف/کم', en: 'Rest' },
                        { id: 'walk', fa: 'پیاده‌روی', en: 'Walk' },
                        { id: 'intense', fa: 'دویدن سنگین', en: 'Intense' },
                      ] as const
                    ).map((lvl) => (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => setInput((p) => ({ ...p, outdoorExertion: lvl.id }))}
                        className={`rounded-xl py-1.5 text-xs font-bold transition ${
                          input.outdoorExertion === lvl.id
                            ? 'bg-teal-400 text-slate-950'
                            : 'bg-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {isFa ? lvl.fa : lvl.en}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-teal-400/30 bg-teal-950/30 px-3 py-2.5 text-xs font-bold text-teal-100">
                  <span>{isFa ? 'استفاده از ماسک N95/FFP2 یا تصفیه هوا' : 'Sealed N95/FFP2 Mask or HEPA Filter'}</span>
                  <input
                    type="checkbox"
                    checked={input.maskOrFilterActive}
                    onChange={(e) =>
                      setInput((p) => ({ ...p, maskOrFilterActive: e.target.checked }))
                    }
                    className="h-4 w-4 accent-teal-400"
                  />
                </label>
              </div>

              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-teal-400/25 bg-slate-950/80 p-4 lg:col-span-6">
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-xl bg-white/5 p-2.5">
                      <div className="text-[10px] text-slate-400">{isFa ? 'بار ذرات ریه' : 'Alveolar PM'}</div>
                      <div className="text-xs font-extrabold" style={{ color: safetyColor }}>
                        {sim.alveolarPmLoadPct}%
                      </div>
                    </div>
                    <div className="rounded-xl bg-white/5 p-2.5">
                      <div className="text-[10px] text-slate-400">{isFa ? 'فشار گرمایی' : 'Heat Strain'}</div>
                      <div className="text-xs font-extrabold text-rose-300">{sim.heatStrainPct}%</div>
                    </div>
                    <div className="rounded-xl bg-white/5 p-2.5">
                      <div className="flex items-center justify-center gap-0.5 text-[10px] text-slate-400">
                        <Droplets className="h-3 w-3 text-cyan-400" />
                        <span>{isFa ? 'آب ساعتی' : 'Fluid/hr'}</span>
                      </div>
                      <div className="text-xs font-extrabold text-cyan-300">{sim.recommendedFluidMlHr} mL</div>
                    </div>
                  </div>

                  <div
                    className="flex items-start gap-2 rounded-xl border p-3 text-xs leading-relaxed"
                    style={{
                      borderColor: `${safetyColor}66`,
                      backgroundColor: `${safetyColor}18`,
                      color: '#f1f5f9',
                    }}
                  >
                    <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" style={{ color: safetyColor }} />
                    <span>{isFa ? sim.guidanceFa : sim.guidanceEn}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    v2ExpansionStore.flyToOrganTarget('lungs', {
                      cutawayAxis: 'coronal',
                      xrayFocus: true,
                      pulseType: sim.outdoorSafety === 'indoor' ? 'shock' : 'oxygen',
                    })
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-400 to-cyan-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg hover:brightness-110"
                >
                  <Compass className="h-4 w-4" />
                  <span>{isFa ? 'بررسی سه‌بعدی حبابک‌های ریه' : 'Inspect 3D Lung Alveoli'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {ENV_HABITS.map((habit) => {
                const done = habitsDone.includes(habit.id);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => {
                      bioAudioEngine.unlock();
                      v2ExpansionStore.toggleEnvHabit(habit.id);
                      if (!done) {
                        v2ExpansionStore.triggerVisualPulse('oxygen', 1000);
                        if (soundEnabled) bioAudioEngine.playUiTone(610, 'sine', 0.08, 0.05);
                      }
                    }}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-start transition ${
                      done
                        ? 'border-teal-400/45 bg-teal-950/35'
                        : 'border-white/10 bg-slate-900/70 hover:bg-white/5'
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${done ? 'text-teal-400' : 'text-slate-500'}`}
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
