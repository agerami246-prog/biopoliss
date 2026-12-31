import { useMemo, useState } from 'react';
import { CheckCircle2, Compass, Shield, Sparkles, Sprout, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { useGameStore } from '../../core/gameStore';
import {
  MICROBIOME_HABITS,
  simulateMicrobiomeImmune,
  type MicrobiomeSimInput,
} from '../../gameplay/microbiomeImmuneEngine';
import { useV2ExpansionStore, v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function MicrobiomeImmuneModal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const habitsDone = useV2ExpansionStore((s) => s.progress.microbiomeHabitsDone);

  const [tab, setTab] = useState<'eco' | 'habits'>('eco');
  const [input, setInput] = useState<MicrobiomeSimInput>({
    plantDiversityWeek: 16,
    fermentedServingsWeek: 5,
    ultraProcessedLevel: 3,
    recentUnneededAntibiotic: false,
  });

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const sim = useMemo(() => simulateMicrobiomeImmune(input), [input]);

  const barrierColor =
    sim.ecosystemState === 'thriving'
      ? '#34d399'
      : sim.ecosystemState === 'fragile'
        ? '#f59e0b'
        : '#f43f5e';

  // Tight-junction gap widens when butyrate shield drops
  const junctionGap = Math.max(2, Math.round((100 - sim.butyrateShieldPct) * 0.16));

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v3MicrobiomeTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-teal-400/35 bg-[#07181a]/95 shadow-[0_24px_64px_rgba(2,6,23,0.9)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-teal-950/75 to-slate-900/75 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-teal-500/20 text-teal-300">
              <Sprout className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                {t(language, 'v3MicrobiomeTitle')}
              </h2>
              <p className="text-xs text-teal-200/80">
                {t(language, 'v3MicrobiomeSubtitle')}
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
            onClick={() => setTab('eco')}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              tab === 'eco'
                ? 'bg-teal-500/25 text-teal-100 ring-1 ring-teal-400/50'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{isFa ? 'شبیه‌ساز زنده میکروبیوم و ایمنی' : 'Live Microbiome & Immunity Sim'}</span>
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
            <Shield className="h-3.5 w-3.5" />
            <span>
              {isFa
                ? `مراقبت از میکروبیوم (${habitsDone.length}/${MICROBIOME_HABITS.length})`
                : `Microbiome Care (${habitsDone.length}/${MICROBIOME_HABITS.length})`}
            </span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'eco' ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900/75 p-4 lg:col-span-6">
                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">
                      {isFa ? 'تنوع گیاهی هفتگی (تعداد گیاه مختلف)' : 'Weekly Plant Diversity'}
                    </span>
                    <span className="text-emerald-300">{input.plantDiversityWeek}</span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={35}
                    step={1}
                    value={input.plantDiversityWeek}
                    onChange={(e) =>
                      setInput((p) => ({ ...p, plantDiversityWeek: Number(e.target.value) }))
                    }
                    className="w-full accent-emerald-400"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">
                      {isFa ? 'وعده خوراکی تخمیری در هفته (ماست/کفیر)' : 'Fermented Servings / Week'}
                    </span>
                    <span className="text-teal-300">{input.fermentedServingsWeek}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={14}
                    step={1}
                    value={input.fermentedServingsWeek}
                    onChange={(e) =>
                      setInput((p) => ({ ...p, fermentedServingsWeek: Number(e.target.value) }))
                    }
                    className="w-full accent-teal-400"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">
                      {isFa ? 'غذاهای فوق‌فرآوری‌شده و شکر (۰ تا ۱۰)' : 'Ultra-Processed Foods (0–10)'}
                    </span>
                    <span className="text-amber-300">{input.ultraProcessedLevel}/10</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={1}
                    value={input.ultraProcessedLevel}
                    onChange={(e) =>
                      setInput((p) => ({ ...p, ultraProcessedLevel: Number(e.target.value) }))
                    }
                    className="w-full accent-amber-400"
                  />
                </div>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-rose-400/30 bg-rose-950/30 px-3 py-2.5 text-xs font-bold text-rose-100">
                  <span>
                    {isFa
                      ? 'مصرف خودسرانه آنتی‌بیوتیک در ویروس اخیر'
                      : 'Recent Unneeded Antibiotic for a Viral Cold'}
                  </span>
                  <input
                    type="checkbox"
                    checked={input.recentUnneededAntibiotic}
                    onChange={(e) =>
                      setInput((p) => ({ ...p, recentUnneededAntibiotic: e.target.checked }))
                    }
                    className="h-4 w-4 accent-rose-500"
                  />
                </label>
              </div>

              {/* Right: Epithelial Tight-Junction Barrier SVG */}
              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-teal-400/25 bg-slate-950/80 p-4 lg:col-span-6">
                <div>
                  <div className="mb-2 flex items-center justify-between text-xs font-bold">
                    <span className="text-teal-200">
                      {isFa ? 'سد سلولی دیواره روده و کلنی مفید' : 'Intestinal Barrier & Beneficial Flora'}
                    </span>
                    <span style={{ color: barrierColor }}>
                      {sim.ecosystemState === 'thriving'
                        ? isFa
                          ? 'اکوسیستم پویا'
                          : 'Thriving'
                        : sim.ecosystemState === 'fragile'
                          ? isFa
                            ? 'شکننده'
                            : 'Fragile'
                          : isFa
                            ? 'دیس‌بیوز (تضعیف‌شده)'
                            : 'Dysbiosis'}
                    </span>
                  </div>
                  <svg viewBox="0 0 280 120" className="h-32 w-full rounded-xl bg-slate-900/90">
                    {/* Beneficial microbes floating above mucus layer */}
                    {Array.from({ length: Math.max(3, Math.round(sim.diversityPct / 8)) }).map(
                      (_, idx) => (
                        <circle
                          key={idx}
                          cx={24 + ((idx * 37) % 232)}
                          cy={18 + ((idx * 19) % 26)}
                          r={4 + (idx % 3)}
                          fill={idx % 2 === 0 ? '#2dd4bf' : '#34d399'}
                          opacity="0.85"
                        />
                      ),
                    )}
                    {/* Mucus protective band */}
                    <rect
                      x="12"
                      y="52"
                      width="256"
                      height={Math.max(4, Math.round(sim.butyrateShieldPct * 0.14))}
                      rx="4"
                      fill="rgba(45,212,191,0.28)"
                    />
                    {/* Epithelial barrier cells with dynamic tight-junction spacing */}
                    {[0, 1, 2, 3, 4, 5].map((cell) => {
                      const cellWidth = 36;
                      const x = 14 + cell * (cellWidth + junctionGap);
                      return (
                        <rect
                          key={cell}
                          x={x}
                          y="72"
                          width={cellWidth}
                          height="36"
                          rx="6"
                          fill="#0f2933"
                          stroke={barrierColor}
                          strokeWidth="2"
                        />
                      );
                    })}
                  </svg>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-white/5 p-2">
                    <div className="text-[10px] text-slate-400">{isFa ? 'تنوع میکروبی' : 'Diversity'}</div>
                    <div className="text-xs font-extrabold text-teal-300">{sim.diversityPct}%</div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-2">
                    <div className="text-[10px] text-slate-400">{isFa ? 'سپر بوتیرات' : 'Butyrate Shield'}</div>
                    <div className="text-xs font-extrabold text-emerald-300">{sim.butyrateShieldPct}%</div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-2">
                    <div className="text-[10px] text-slate-400">{isFa ? 'ایمنی مخاطی' : 'Mucosal Defense'}</div>
                    <div className="text-xs font-extrabold text-cyan-300">{sim.mucosalImmunityPct}%</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      v2ExpansionStore.flyToOrganTarget('stomach', {
                        cutawayAxis: 'coronal',
                        pulseType: sim.ecosystemState === 'thriving' ? 'heal' : 'shock',
                      })
                    }
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-teal-500/20 px-3 py-2 text-xs font-bold text-teal-100 ring-1 ring-teal-400/40 hover:bg-teal-500/30"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    <span>{isFa ? 'نمای سه‌بعدی گوارش' : '3D GI Tract'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      v2ExpansionStore.flyToOrganTarget('immune', {
                        cutawayAxis: 'coronal',
                        xrayFocus: true,
                        pulseType: 'oxygen',
                      })
                    }
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500/20 px-3 py-2 text-xs font-bold text-emerald-100 ring-1 ring-emerald-400/40 hover:bg-emerald-500/30"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    <span>{isFa ? 'نمای سه‌بعدی ایمنی' : '3D Immune Hub'}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {MICROBIOME_HABITS.map((habit) => {
                const done = habitsDone.includes(habit.id);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => {
                      bioAudioEngine.unlock();
                      v2ExpansionStore.toggleMicrobiomeHabit(habit.id);
                      if (!done) {
                        v2ExpansionStore.triggerVisualPulse('heal', 1000);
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
