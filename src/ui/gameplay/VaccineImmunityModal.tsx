import { useMemo, useState } from 'react';
import { Compass, ShieldCheck, X } from 'lucide-react';
import { useGameStore } from '../../core/gameStore';
import {
  simulateVaccineImmunity,
  type VaccineSimInput,
} from '../../gameplay/vaccineImmunityEngine';
import { v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function VaccineImmunityModal() {
  const language = useGameStore((s) => s.language);
  const [input, setInput] = useState<VaccineSimInput>({
    hasMemoryCells: true,
    communityCoveragePct: 82,
    pathogenR0: 5,
  });

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const sim = useMemo(() => simulateVaccineImmunity(input), [input]);

  const naiveLine = useMemo(
    () =>
      sim.curve
        .map((p) => `${(20 + (p.day / 14) * 240).toFixed(1)},${(128 - p.naiveLevel * 1.05).toFixed(1)}`)
        .join(' '),
    [sim.curve],
  );

  const memoryLine = useMemo(
    () =>
      sim.curve
        .map((p) => `${(20 + (p.day / 14) * 240).toFixed(1)},${(128 - p.memoryLevel * 1.05).toFixed(1)}`)
        .join(' '),
    [sim.curve],
  );

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v3VaccineTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-emerald-400/35 bg-[#061714]/95 shadow-[0_24px_64px_rgba(2,6,23,0.9)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-emerald-950/75 to-slate-900/75 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-300">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                {t(language, 'v3VaccineTitle')}
              </h2>
              <p className="text-xs text-emerald-200/80">
                {t(language, 'v3VaccineSubtitle')}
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

        <div className="flex-1 overflow-y-auto p-5">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="space-y-4 rounded-2xl border border-white/10 bg-slate-900/75 p-4 lg:col-span-6">
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-emerald-400/30 bg-emerald-950/35 px-3.5 py-3 text-xs font-bold text-emerald-100">
                <span>
                  {isFa
                    ? 'حضور سلول‌های خاطره B و T (پس از ایمن‌سازی)'
                    : 'Memory B & T Cells Active (Post-Immunization)'}
                </span>
                <input
                  type="checkbox"
                  checked={input.hasMemoryCells}
                  onChange={(e) =>
                    setInput((p) => ({ ...p, hasMemoryCells: e.target.checked }))
                  }
                  className="h-4 w-4 accent-emerald-400"
                />
              </label>

              <div>
                <div className="mb-1 flex justify-between text-xs font-bold">
                  <span className="text-slate-200">
                    {isFa ? 'پوشش ایمنی جامعه (%)' : 'Community Immunity Coverage (%)'}
                  </span>
                  <span className="text-emerald-300">{input.communityCoveragePct}%</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={98}
                  step={1}
                  value={input.communityCoveragePct}
                  onChange={(e) =>
                    setInput((p) => ({ ...p, communityCoveragePct: Number(e.target.value) }))
                  }
                  className="w-full accent-emerald-400"
                />
              </div>

              <div>
                <div className="mb-1 flex justify-between text-xs font-bold">
                  <span className="text-slate-200">
                    {isFa ? 'قدرت سرایت پاتوژن (R₀)' : 'Pathogen Contagiousness (R₀)'}
                  </span>
                  <span className="text-amber-300">R₀ = {input.pathogenR0}</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={14}
                  step={1}
                  value={input.pathogenR0}
                  onChange={(e) =>
                    setInput((p) => ({ ...p, pathogenR0: Number(e.target.value) }))
                  }
                  className="w-full accent-amber-400"
                />
              </div>

              <div className="rounded-xl border border-white/10 bg-slate-950/75 p-3 text-xs text-slate-200">
                {isFa
                  ? `آستانه ایمنی جمعی (1 − 1/R₀) برابر با ${sim.herdThresholdPct}٪ است. با پوشش فعلی، عدد بازتولید مؤثر (R_eff) برابر ${sim.effectiveR} می‌شود.`
                  : `Herd immunity threshold (1 − 1/R₀) is ${sim.herdThresholdPct}%. Current effective reproduction number R_eff = ${sim.effectiveR}.`}
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-emerald-400/25 bg-slate-950/80 p-4 lg:col-span-6">
              <div>
                <div className="mb-2 flex items-center justify-between text-xs font-bold">
                  <span className="text-emerald-200">
                    {isFa ? 'منحنی زنده پاسخ آنتی‌بادی (روز ۰ تا ۱۴)' : 'Live Antibody Kinetics (Days 0–14)'}
                  </span>
                  <span className={sim.outbreakContained ? 'text-emerald-300' : 'text-rose-400'}>
                    {sim.outbreakContained
                      ? isFa
                        ? 'شیوع مهار شد ✓'
                        : 'Outbreak Contained ✓'
                      : isFa
                        ? 'در حال گسترش'
                        : 'Spreading'}
                  </span>
                </div>
                <svg viewBox="0 0 280 140" className="h-36 w-full rounded-xl bg-slate-900/90">
                  <line x1="20" y1="128" x2="260" y2="128" stroke="#334155" strokeWidth="1.5" />
                  <polyline
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="2.2"
                    strokeDasharray="4 3"
                    points={naiveLine}
                  />
                  {input.hasMemoryCells && (
                    <polyline
                      fill="none"
                      stroke="#34d399"
                      strokeWidth="3"
                      strokeLinecap="round"
                      points={memoryLine}
                    />
                  )}
                </svg>
                <div className="mt-1.5 flex justify-between text-[10px] text-slate-300">
                  <span className="text-emerald-300">
                    {isFa ? 'سبز: پاسخ سریع سلول خاطره (۲ روز)' : 'Green: Memory Cell Surge (~2d)'}
                  </span>
                  <span className="text-amber-300">
                    {isFa ? 'زرد: برخورد اول بدون خاطره (۹ روز)' : 'Amber: First Naive Exposure (~9d)'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  v2ExpansionStore.flyToOrganTarget('immune', {
                    cutawayAxis: 'coronal',
                    xrayFocus: true,
                    pulseType: sim.outbreakContained ? 'heal' : 'shock',
                  })
                }
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg hover:brightness-110"
              >
                <Compass className="h-4 w-4" />
                <span>{isFa ? 'مشاهده سه‌بعدی طحال و شبکه ایمنی' : 'Inspect 3D Spleen & Immune Network'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
