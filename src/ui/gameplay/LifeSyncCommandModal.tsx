import { useMemo, useState } from 'react';
import { Clock, Compass, Sparkles, Sun, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { useGameStore } from '../../core/gameStore';
import {
  evaluateLifeSync24h,
  LIFESYNC_PRESETS,
  type LifeSyncInputs,
} from '../../gameplay/lifeSyncCommandEngine';
import { v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function LifeSyncCommandModal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const [inputs, setInputs] = useState<LifeSyncInputs>(LIFESYNC_PRESETS[0].inputs);
  const [selectedOrganId, setSelectedOrganId] = useState<string>('brain');

  const report = useMemo(() => evaluateLifeSync24h(inputs), [inputs]);
  const selectedOrgan = report.organs.find((o) => o.id === selectedOrganId) ?? report.organs[0];

  const applyPreset = (presetInputs: LifeSyncInputs) => {
    setInputs(presetInputs);
    if (soundEnabled) { bioAudioEngine.unlock(); bioAudioEngine.playUiTone(660, 'sine', 0.09, 0.05); }
  };

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-3 sm:p-5"
    >
      <div className="w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-2xl border border-cyan-400/35 bg-slate-900/95 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-700/70 bg-slate-900/95 px-5 py-4 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-400/40">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-cyan-100">{t(language, 'v3LifeSyncTitle')}</h2>
              <p className="text-xs text-slate-400">{t(language, 'v3LifeSyncSubtitle')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => v2ExpansionStore.closeV2Modal()}
            className="rounded-lg border border-slate-700 bg-slate-800/80 p-2 text-slate-300 hover:bg-slate-700"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Presets */}
          <div className="flex flex-wrap items-center gap-2">
            {LIFESYNC_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => applyPreset(p.inputs)}
                className="rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-500/20 transition"
              >
                {isFa ? p.titleFa : p.titleEn}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left: Live 24h Radial Organ Dial SVG */}
            <div className="lg:col-span-6 rounded-2xl border border-slate-700/70 bg-slate-950/70 p-4 flex flex-col items-center">
              <div className="flex items-center justify-between w-full mb-2">
                <span className="text-xs font-semibold text-cyan-300 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  {isFa ? 'صفحه زنده هماهنگی ۲۴ ساعته ۸ اندام' : 'Live 24-Hour 8-Organ Synergy Dial'}
                </span>
                <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-0.5 text-xs font-bold text-emerald-200">
                  {report.overallVitality}% — {isFa ? report.tierFa : report.tierEn}
                </span>
              </div>

              <svg viewBox="0 0 340 340" className="w-full max-w-[320px] h-auto">
                <circle cx="170" cy="170" r="132" fill="none" stroke="rgba(56,189,248,0.18)" strokeWidth="1.5" strokeDasharray="4 4" />
                <circle cx="170" cy="170" r="92" fill="none" stroke="rgba(148,163,184,0.18)" strokeWidth="1" />
                <circle cx="170" cy="170" r="46" fill="rgba(15,23,42,0.9)" stroke="rgba(56,189,248,0.45)" strokeWidth="2" />
                <text x="170" y="165" textAnchor="middle" fill="#e2e8f0" fontSize="22" fontWeight="bold">
                  {report.overallVitality}%
                </text>
                <text x="170" y="185" textAnchor="middle" fill="#38bdf8" fontSize="10">
                  {isFa ? 'تراز حیات' : 'LifeSync'}
                </text>

                {report.organs.map((organ) => {
                  const rad = ((organ.angleDeg - 90) * Math.PI) / 180;
                  const dist = 58 + (organ.score / 100) * 74;
                  const x = 170 + Math.cos(rad) * dist;
                  const y = 170 + Math.sin(rad) * dist;
                  const lx = 170 + Math.cos(rad) * 148;
                  const ly = 170 + Math.sin(rad) * 148;
                  const active = organ.id === selectedOrgan.id;
                  return (
                    <g
                      key={organ.id}
                      onClick={() => setSelectedOrganId(organ.id)}
                      className="cursor-pointer"
                    >
                      <line
                        x1="170"
                        y1="170"
                        x2={x}
                        y2={y}
                        stroke={organ.color}
                        strokeOpacity={active ? 0.95 : 0.45}
                        strokeWidth={active ? 3 : 1.5}
                      />
                      <circle
                        cx={x}
                        cy={y}
                        r={active ? 11 : 8}
                        fill={organ.color}
                        stroke="#0f172a"
                        strokeWidth="2"
                      />
                      <text
                        x={lx}
                        y={ly + 3}
                        textAnchor="middle"
                        fill={active ? '#f8fafc' : '#94a3b8'}
                        fontSize="9.5"
                        fontWeight={active ? 'bold' : 'normal'}
                      >
                        {organ.score}%
                      </text>
                    </g>
                  );
                })}
              </svg>

              {/* Selected Organ Domino Card */}
              <div className="mt-3 w-full rounded-xl border border-slate-700/80 bg-slate-900/90 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-bold text-sm" style={{ color: selectedOrgan.color }}>
                    {isFa ? selectedOrgan.labelFa : selectedOrgan.labelEn} ({selectedOrgan.score}%)
                  </div>
                  <span className="text-[11px] text-slate-400">
                    {isFa ? `اوج فعالیت: ${selectedOrgan.peakWindowFa}` : `Peak: ${selectedOrgan.peakWindowEn}`}
                  </span>
                </div>
                <p className="text-xs text-slate-200">{isFa ? selectedOrgan.statusFa : selectedOrgan.statusEn}</p>
                <p className="text-xs text-cyan-200/90">{isFa ? selectedOrgan.dominoLinkFa : selectedOrgan.dominoLinkEn}</p>
                <button
                  type="button"
                  onClick={() =>
                    v2ExpansionStore.flyToOrganTarget(selectedOrgan.organTarget, {
                      pulseType: 'oxygen',
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/25"
                >
                  <Compass className="h-3.5 w-3.5" />
                  {isFa ? 'پرواز دوربین سه‌بعدی به این اندام' : 'Fly 3D Camera to Organ'}
                </button>
              </div>
            </div>

            {/* Right: 5 Daily Levers + KPI Metrics */}
            <div className="lg:col-span-6 space-y-4">
              <div className="grid grid-cols-3 gap-2.5">
                <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-3 text-center">
                  <div className="text-[11px] text-amber-200">{isFa ? 'تراز شبانه‌روزی' : 'Circadian'}</div>
                  <div className="text-lg font-bold text-amber-100">{report.circadianAlignment}%</div>
                </div>
                <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-center">
                  <div className="text-[11px] text-rose-200">{isFa ? 'ذخیره اتونوم' : 'Autonomic'}</div>
                  <div className="text-lg font-bold text-rose-100">{report.autonomicReserve}%</div>
                </div>
                <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3 text-center">
                  <div className="text-[11px] text-emerald-200">{isFa ? 'ثبات متابولیک' : 'Metabolic'}</div>
                  <div className="text-lg font-bold text-emerald-100">{report.metabolicStability}%</div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-700/70 bg-slate-950/60 p-4 space-y-3.5">
                <div className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Sun className="h-4 w-4 text-amber-300" />
                  {isFa ? 'اهرم‌های زنده روزانه را تغییر دهید و اثر دومینو را ببینید:' : 'Adjust daily levers to see live whole-body ripples:'}
                </div>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{isFa ? 'خواب شبانه' : 'Night Sleep'}</span>
                    <span className="font-bold text-violet-300">{inputs.sleepHours.toFixed(1)} {isFa ? 'ساعت' : 'hrs'}</span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={10}
                    step={0.5}
                    value={inputs.sleepHours}
                    onChange={(e) => setInputs((p) => ({ ...p, sleepHours: Number(e.target.value) }))}
                    className="w-full accent-violet-400"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{isFa ? 'نور طبیعی صبحگاهی و تحرک' : 'Morning Sunlight & Movement'}</span>
                    <span className="font-bold text-amber-300">{inputs.morningSunlightMin} {isFa ? 'دقیقه' : 'min'}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={60}
                    step={5}
                    value={inputs.morningSunlightMin}
                    onChange={(e) => setInputs((p) => ({ ...p, morningSunlightMin: Number(e.target.value) }))}
                    className="w-full accent-amber-400"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{isFa ? 'تعادل فیبر و پروتئین وعده‌ها' : 'Fiber & Glycemic Meal Balance'}</span>
                    <span className="font-bold text-emerald-300">{inputs.mealBalanceScore}%</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={100}
                    step={2}
                    value={inputs.mealBalanceScore}
                    onChange={(e) => setInputs((p) => ({ ...p, mealBalanceScore: Number(e.target.value) }))}
                    className="w-full accent-emerald-400"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{isFa ? 'آب‌رسانی روزانه' : 'Daily Hydration'}</span>
                    <span className="font-bold text-teal-300">{inputs.hydrationLiters.toFixed(1)} {isFa ? 'لیتر' : 'L'}</span>
                  </div>
                  <input
                    type="range"
                    min={0.8}
                    max={3.5}
                    step={0.1}
                    value={inputs.hydrationLiters}
                    onChange={(e) => setInputs((p) => ({ ...p, hydrationLiters: Number(e.target.value) }))}
                    className="w-full accent-teal-400"
                  />
                </label>

                <label className="block space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>{isFa ? 'آرام‌سازی واگال شبانه (بدون نمایشگر)' : 'Evening Vagal Unwind (Screen-Free)'}</span>
                    <span className="font-bold text-sky-300">{inputs.eveningUnwindMin} {isFa ? 'دقیقه' : 'min'}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={60}
                    step={5}
                    value={inputs.eveningUnwindMin}
                    onChange={(e) => setInputs((p) => ({ ...p, eveningUnwindMin: Number(e.target.value) }))}
                    className="w-full accent-sky-400"
                  />
                </label>
              </div>

              <div className="rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3.5 text-xs text-emerald-100 leading-relaxed">
                {isFa ? report.topDominoChainFa : report.topDominoChainEn}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
