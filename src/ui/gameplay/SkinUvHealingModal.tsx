import { useMemo, useState } from 'react';
import { CheckCircle2, Compass, Shield, Sun, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { useGameStore } from '../../core/gameStore';
import {
  SKIN_HABITS,
  WOUND_HEALING_STAGES,
  simulateSkinUv,
  type SkinUvSimInput,
} from '../../gameplay/skinUvHealingEngine';
import { useV2ExpansionStore, v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function SkinUvHealingModal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const skinHabitsDone = useV2ExpansionStore((s) => s.progress.skinHabitsDone);

  const [tab, setTab] = useState<'uv' | 'wound' | 'habits'>('uv');
  const [input, setInput] = useState<SkinUvSimInput>({
    uvIndex: 7,
    spf: 30,
    exposureMin: 40,
    barrierHydration: 7,
  });

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const sim = useMemo(() => simulateSkinUv(input), [input]);
  const riskColor =
    sim.dnaRepairLoad === 'low'
      ? '#34d399'
      : sim.dnaRepairLoad === 'moderate'
        ? '#f59e0b'
        : '#f43f5e';

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v3SkinUvTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-orange-400/35 bg-[#171009]/95 shadow-[0_24px_64px_rgba(2,6,23,0.9)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-orange-950/75 to-slate-900/75 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-500/20 text-orange-300">
              <Sun className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                {t(language, 'v3SkinUvTitle')}
              </h2>
              <p className="text-xs text-orange-200/80">
                {t(language, 'v3SkinUvSubtitle')}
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
        <div className="flex flex-wrap gap-2 border-b border-white/10 px-5 py-2.5">
          {(
            [
              { id: 'uv', fa: 'شبیه‌ساز UV و ضدآفتاب SPF', en: 'UV & SPF Photobiology Sim' },
              { id: 'wound', fa: '۴ مرحله ترمیم زخم سلولی', en: '4-Stage Wound Healing' },
              {
                id: 'habits',
                fa: `عادت‌های سد پوستی (${skinHabitsDone.length}/${SKIN_HABITS.length})`,
                en: `Skin Barrier Habits (${skinHabitsDone.length}/${SKIN_HABITS.length})`,
              },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                tab === item.id
                  ? 'bg-orange-500/25 text-orange-100 ring-1 ring-orange-400/50'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {isFa ? item.fa : item.en}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'uv' && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900/75 p-4 lg:col-span-6">
                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">{isFa ? 'شاخص فرابنفش (UV Index)' : 'Ambient UV Index'}</span>
                    <span className="text-orange-300">{input.uvIndex}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={12}
                    step={1}
                    value={input.uvIndex}
                    onChange={(e) => setInput((p) => ({ ...p, uvIndex: Number(e.target.value) }))}
                    className="w-full accent-orange-400"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">{isFa ? 'ضدآفتاب (SPF)' : 'Sunscreen SPF'}</span>
                    <span className="text-cyan-300">
                      {input.spf === 0 ? (isFa ? 'بدون ضدآفتاب' : 'None') : `SPF ${input.spf}`} ({sim.uvbBlockedPct}% UVB)
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[0, 15, 30, 50].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setInput((p) => ({ ...p, spf: val }))}
                        className={`rounded-xl py-1.5 text-xs font-bold transition ${
                          input.spf === val
                            ? 'bg-orange-500 text-slate-950'
                            : 'bg-white/5 text-slate-300 hover:bg-white/10'
                        }`}
                      >
                        {val === 0 ? (isFa ? 'بدون' : '0') : `SPF ${val}`}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">{isFa ? 'مدت قرارگیری در آفتاب (دقیقه)' : 'Sun Exposure (min)'}</span>
                    <span className="text-amber-300">{input.exposureMin} min</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={180}
                    step={5}
                    value={input.exposureMin}
                    onChange={(e) => setInput((p) => ({ ...p, exposureMin: Number(e.target.value) }))}
                    className="w-full accent-amber-400"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">{isFa ? 'آبرسانی و سد لیپیدی پوست' : 'Skin Barrier Hydration'}</span>
                    <span className="text-emerald-300">{input.barrierHydration}/10</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    step={1}
                    value={input.barrierHydration}
                    onChange={(e) => setInput((p) => ({ ...p, barrierHydration: Number(e.target.value) }))}
                    className="w-full accent-emerald-400"
                  />
                </div>
              </div>

              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-orange-400/25 bg-slate-950/80 p-4 lg:col-span-6">
                <div className="space-y-3">
                  <div className="rounded-xl bg-white/5 p-3">
                    <div className="mb-1 flex justify-between text-xs font-bold">
                      <span className="text-orange-200">{isFa ? 'خطر آفتاب‌سوختگی و فشار DNA' : 'Erythema & DNA Load'}</span>
                      <span style={{ color: riskColor }}>{sim.erythemaRiskPct}%</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        style={{ width: `${sim.erythemaRiskPct}%`, backgroundColor: riskColor }}
                        className="h-full transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="rounded-xl bg-white/5 p-2.5">
                      <div className="text-[10px] text-slate-400">{isFa ? 'پنجره ایمن ویتامین D' : 'Safe Vit-D Window'}</div>
                      <div className="text-xs font-extrabold text-amber-300">~{sim.vitaminDWindowMin} min</div>
                    </div>
                    <div className="rounded-xl bg-white/5 p-2.5">
                      <div className="text-[10px] text-slate-400">{isFa ? 'سلامت سد پوستی' : 'Barrier Integrity'}</div>
                      <div className="text-xs font-extrabold text-emerald-300">{sim.barrierIntegrityPct}%</div>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    v2ExpansionStore.flyToOrganTarget('dermis', {
                      pulseType: sim.dnaRepairLoad === 'high' ? 'shock' : 'heal',
                    })
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg hover:brightness-110"
                >
                  <Compass className="h-4 w-4" />
                  <span>{isFa ? 'مشاهده میکروسکوپی لایه‌های پوست در سه‌بعدی' : 'Inspect 3D Dermis & Epidermis'}</span>
                </button>
              </div>
            </div>
          )}

          {tab === 'wound' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {WOUND_HEALING_STAGES.map((stage) => (
                <div
                  key={stage.id}
                  className="rounded-2xl border border-white/10 bg-slate-900/75 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[10px] font-extrabold text-slate-950"
                      style={{ backgroundColor: stage.colorHex }}
                    >
                      {isFa ? stage.windowFa : stage.windowEn}
                    </span>
                    <Shield className="h-4 w-4 text-slate-400" />
                  </div>
                  <h3 className="mt-2 text-xs font-extrabold text-white">
                    {isFa ? stage.titleFa : stage.titleEn}
                  </h3>
                  <p className="mt-1 text-[11px] font-semibold text-cyan-300">
                    {isFa ? stage.cellsFa : stage.cellsEn}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-300">
                    {isFa ? stage.descFa : stage.descEn}
                  </p>
                </div>
              ))}
            </div>
          )}

          {tab === 'habits' && (
            <div className="space-y-3">
              {SKIN_HABITS.map((habit) => {
                const done = skinHabitsDone.includes(habit.id);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => {
                      bioAudioEngine.unlock();
                      v2ExpansionStore.toggleSkinHabit(habit.id);
                      if (!done) {
                        v2ExpansionStore.triggerVisualPulse('heal', 1000);
                        if (soundEnabled) bioAudioEngine.playUiTone(600, 'sine', 0.08, 0.05);
                      }
                    }}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-start transition ${
                      done
                        ? 'border-orange-400/45 bg-orange-950/35'
                        : 'border-white/10 bg-slate-900/70 hover:bg-white/5'
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${done ? 'text-orange-400' : 'text-slate-500'}`}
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
