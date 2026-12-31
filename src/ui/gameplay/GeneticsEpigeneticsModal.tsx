import { useMemo, useState } from 'react';
import { Compass, Dna, Sparkles, X } from 'lucide-react';
import { useGameStore } from '../../core/gameStore';
import {
  CODON_MINI_TABLE,
  simulateEpigenetics,
  type EpigeneticSimInput,
} from '../../gameplay/geneticsEpigeneticsEngine';
import { v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function GeneticsEpigeneticsModal() {
  const language = useGameStore((s) => s.language);
  const [tab, setTab] = useState<'epigenetics' | 'codons'>('epigenetics');
  const [input, setInput] = useState<EpigeneticSimInput>({
    folateGreensLevel: 7,
    aerobicActivityLevel: 6,
    oxidativeSmokeUvLoad: 2,
    sleepRepairLevel: 7,
  });

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const sim = useMemo(() => simulateEpigenetics(input), [input]);
  const stateColor =
    sim.state === 'optimal' ? '#34d399' : sim.state === 'balanced' ? '#38bdf8' : '#f43f5e';

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v3GeneticsTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-violet-400/35 bg-[#0c0a21]/95 shadow-[0_24px_64px_rgba(2,6,23,0.9)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-violet-950/75 to-slate-900/75 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-500/20 text-violet-300">
              <Dna className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                {t(language, 'v3GeneticsTitle')}
              </h2>
              <p className="text-xs text-violet-200/80">
                {t(language, 'v3GeneticsSubtitle')}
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
            onClick={() => setTab('epigenetics')}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              tab === 'epigenetics'
                ? 'bg-violet-500/25 text-violet-100 ring-1 ring-violet-400/50'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{isFa ? 'کلیدهای اپی‌ژنتیک و ترمیم DNA' : 'Epigenetic Switches & DNA Repair'}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('codons')}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              tab === 'codons'
                ? 'bg-cyan-500/25 text-cyan-100 ring-1 ring-cyan-400/50'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {isFa ? 'رمزگشای کدون mRNA (زیست دوازدهم)' : 'mRNA Codon Mini-Decoder'}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'epigenetics' ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900/75 p-4 lg:col-span-6">
                {(
                  [
                    { key: 'folateGreensLevel', fa: 'فولات و سبزیجات برگ‌سبز (متیلاسیون سالم)', en: 'Folate & Leafy Greens', accent: 'accent-emerald-400' },
                    { key: 'aerobicActivityLevel', fa: 'فعالیت هوازی (فعال‌سازی هیستون‌های محافظ)', en: 'Aerobic Activity', accent: 'accent-cyan-400' },
                    { key: 'sleepRepairLevel', fa: 'خواب عمیق (ترمیم شبانه DNA)', en: 'Deep Sleep DNA Repair', accent: 'accent-violet-400' },
                    { key: 'oxidativeSmokeUvLoad', fa: 'بار اکسیداتیو (دود سیگار / UV شدید)', en: 'Oxidative Load (Smoke/UV)', accent: 'accent-rose-400' },
                  ] as const
                ).map((item) => (
                  <div key={item.key}>
                    <div className="mb-1 flex justify-between text-xs font-bold">
                      <span className="text-slate-200">{isFa ? item.fa : item.en}</span>
                      <span className="text-violet-200">{input[item.key]}/10</span>
                    </div>
                    <input
                      type="range"
                      min={item.key === 'oxidativeSmokeUvLoad' ? 0 : 1}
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

              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-violet-400/25 bg-slate-950/80 p-4 lg:col-span-6">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-violet-200">
                    {isFa ? 'هماهنگی بیان ژن (اپی‌ژنتیک)' : 'Epigenetic Expression Harmony'}
                  </span>
                  <span className="text-lg font-black" style={{ color: stateColor }}>
                    {sim.epigeneticHarmonyScore}/100
                  </span>
                </div>

                {/* Live DNA Double Helix SVG */}
                <svg viewBox="0 0 240 80" className="mx-auto h-20 w-full max-w-[260px]">
                  <path
                    d="M20 20 Q60 65 120 20 T220 20"
                    fill="none"
                    stroke="#a78bfa"
                    strokeWidth="3"
                  />
                  <path
                    d="M20 60 Q60 15 120 60 T220 60"
                    fill="none"
                    stroke={stateColor}
                    strokeWidth="3"
                  />
                  {[40, 80, 120, 160, 200].map((x) => (
                    <line
                      key={x}
                      x1={x}
                      y1="26"
                      x2={x}
                      y2="54"
                      stroke="rgba(226,232,240,0.45)"
                      strokeWidth="2"
                    />
                  ))}
                </svg>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-white/5 p-2">
                    <div className="text-[10px] text-slate-400">{isFa ? 'ترمیم DNA' : 'DNA Repair'}</div>
                    <div className="text-xs font-extrabold text-emerald-300">{sim.dnaRepairPct}%</div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-2">
                    <div className="text-[10px] text-slate-400">{isFa ? 'ژن آنتی‌اکسیدان' : 'Antioxidant'}</div>
                    <div className="text-xs font-extrabold text-cyan-300">{sim.antioxidantGenesPct}%</div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-2">
                    <div className="text-[10px] text-slate-400">{isFa ? 'مهار التهاب' : 'Anti-Inflam'}</div>
                    <div className="text-xs font-extrabold text-violet-300">{sim.inflammationSilencingPct}%</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    v2ExpansionStore.flyToOrganTarget('immune', {
                      cutawayAxis: 'coronal',
                      xrayFocus: true,
                      pulseType: 'neural',
                    })
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-lg hover:brightness-110"
                >
                  <Compass className="h-4 w-4" />
                  <span>{isFa ? 'نمای سه‌بعدی هسته و دفاع سلولی' : 'Inspect 3D Cellular Defense'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {CODON_MINI_TABLE.map((entry) => (
                <div
                  key={entry.codon}
                  className="rounded-2xl border border-white/10 bg-slate-900/75 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-lg bg-violet-500/25 px-3 py-1 font-mono text-sm font-black text-violet-200">
                      5&apos;–{entry.codon}–3&apos;
                    </span>
                    <span className="text-xs font-extrabold text-cyan-300">
                      {isFa ? entry.aminoFa : entry.aminoEn}
                    </span>
                  </div>
                  <p className="mt-2.5 text-xs text-slate-300">
                    {isFa ? entry.roleFa : entry.roleEn}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
