import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Eye,
  FileText,
  HeartPulse,
  Skull,
  Zap,
} from 'lucide-react';
import { BIOLOGICAL_SYSTEMS_META, useGameStore } from '../core/gameStore';
import {
  type SystemId,
  physiologyEngine,
  usePhysiology,
} from '../core/physiology';
import { LANGUAGE_META, t } from '../i18n/translations';

const SYSTEM_CHIP_STYLES: Record<SystemId, string> = {
  circulatory: 'border-rose-400/55 bg-rose-500/20 text-rose-100',
  respiratory: 'border-sky-400/50 bg-sky-500/18 text-sky-100',
  nervous: 'border-amber-400/50 bg-amber-500/18 text-amber-100',
  urinary: 'border-cyan-400/45 bg-cyan-500/16 text-cyan-100',
  digestive: 'border-orange-400/45 bg-orange-500/18 text-orange-100',
  immune: 'border-emerald-400/45 bg-emerald-500/16 text-emerald-100',
  endocrine: 'border-fuchsia-400/45 bg-fuchsia-500/16 text-fuchsia-100',
  muscular: 'border-red-400/45 bg-red-500/18 text-red-100',
  skeletal: 'border-slate-300/40 bg-slate-400/15 text-slate-100',
  integumentary: 'border-teal-400/45 bg-teal-500/16 text-teal-100',
  reproductive: 'border-pink-400/45 bg-pink-500/16 text-pink-100',
};

function getSystemAccentHex(systemId: SystemId): string {
  const meta = BIOLOGICAL_SYSTEMS_META.find((item) => item.id === systemId);
  return meta?.accentHex ?? '#f43f5e';
}

export function DeathReportModal() {
  const language = useGameStore((state) => state.language);
  const vitalityPct = usePhysiology((state) => Math.round(state.vitalityScore));
  const isDeceased = usePhysiology((state) => state.isDeceased);
  const deathCause = usePhysiology((state) => state.deathCause);

  const [inspectingBody, setInspectingBody] = useState(false);

  const dir = LANGUAGE_META[language].dir;
  const isRtl = dir === 'rtl';

  useEffect(() => {
    if (!isDeceased) {
      setInspectingBody(false);
    }
  }, [isDeceased]);

  const handleResuscitate = () => {
    setInspectingBody(false);
    physiologyEngine.resuscitateBody();
  };

  // 1. Pre-Collapse Rescue Warning: non-blocking pulsing crimson telemetry pill
  if (!isDeceased && vitalityPct < 65) {
    const scaleRatio = Math.max(0, Math.min(1, vitalityPct / 100));
    const isImminent = vitalityPct <= 25;

    return (
      <div
        dir={dir}
        role="alert"
        aria-live="assertive"
        className="pointer-events-none fixed top-[74px] left-1/2 z-30 w-[min(92vw,340px)] -translate-x-1/2 sm:top-[84px]"
      >
        <div
          className={`flex flex-col gap-1.5 rounded-2xl border px-3.5 py-2.5 backdrop-blur-xl transition-colors duration-150 ${
            isImminent
              ? 'animate-pulse border-rose-400/90 bg-[#260610]/92 shadow-[0_12px_36px_rgba(225,29,72,0.45)]'
              : 'animate-pulse border-rose-500/70 bg-[#1c060e]/88 shadow-[0_10px_28px_rgba(225,29,72,0.32)]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-1.5">
              <AlertTriangle
                className="h-4 w-4 shrink-0 text-rose-400"
                aria-hidden="true"
              />
              <span className="truncate text-xs font-bold text-rose-100">
                {t(language, 'collapseWarningTitle')}
              </span>
            </div>
            <div className="flex shrink-0 items-baseline gap-1.5">
              <span className="text-[11px] font-medium text-rose-200/85">
                {t(language, 'vitalityLabel')}
              </span>
              <span
                dir="ltr"
                className="font-mono text-sm font-bold tabular-nums text-rose-300"
              >
                {vitalityPct}%
              </span>
            </div>
          </div>

          <div className="h-2 w-full overflow-hidden rounded-full bg-rose-950/90">
            <div
              className={`h-full w-full rounded-full bg-gradient-to-r from-rose-600 via-rose-400 to-amber-300 transition-transform duration-150 ${
                isRtl ? 'origin-right' : 'origin-left'
              }`}
              style={{ transform: `scaleX(${scaleRatio})` }}
            />
          </div>
        </div>
      </div>
    );
  }

  // 2. Biological Death States
  if (!isDeceased || !deathCause) {
    return null;
  }

  // 2a. Collapsed floating Resuscitate pill while inspecting the arrested 3D body
  if (inspectingBody) {
    return (
      <div
        dir={dir}
        className="pointer-events-none fixed top-[74px] left-1/2 z-30 flex -translate-x-1/2 items-center gap-2 sm:top-[84px]"
      >
        <button
          type="button"
          onClick={handleResuscitate}
          className="pointer-events-auto inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-full border border-emerald-300/80 bg-gradient-to-r from-emerald-600 to-cyan-600 px-4 py-2 text-xs font-bold text-white shadow-[0_0_28px_rgba(16,185,129,0.52)] transition-all duration-150 hover:scale-[1.02] hover:from-emerald-500 hover:to-cyan-500 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 sm:text-sm"
        >
          <Zap className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{t(language, 'resuscitateBtn')}</span>
        </button>

        <button
          type="button"
          onClick={() => setInspectingBody(false)}
          aria-label={t(language, 'biologicalDeathTitle')}
          title={t(language, 'biologicalDeathTitle')}
          className="pointer-events-auto inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-full border border-rose-400/55 bg-[#19070f]/90 px-3.5 py-2 text-xs font-semibold text-rose-100 shadow-[0_10px_28px_rgba(0,0,0,0.65)] backdrop-blur-md transition-all duration-150 hover:border-rose-300 hover:bg-[#2a0b19] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
        >
          <FileText className="h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
          <span>{t(language, 'biologicalDeathTitle')}</span>
        </button>
      </div>
    );
  }

  // 2b. Full Scientific Post-Mortem Modal (3D scene remains live & visible behind glass backdrop)
  const causeTitle =
    language === 'en' ? deathCause.titleEn : deathCause.titleFa;
  const causeReport =
    language === 'en' ? deathCause.reportEn : deathCause.reportFa;

  return (
    <div
      dir={dir}
      role="dialog"
      aria-modal="true"
      aria-labelledby="biopolis-death-report-title"
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#120308]/58 p-3.5 backdrop-blur-[3px] sm:p-6"
    >
      <section className="flex max-h-[88dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-rose-500/45 bg-[#0e050a]/92 text-start text-slate-100 shadow-[0_28px_80px_rgba(0,0,0,0.88)] backdrop-blur-xl">
        {/* Header: Biological Death Title & Flatline Telemetry */}
        <header className="border-b border-rose-500/25 bg-gradient-to-b from-rose-950/55 to-transparent px-5 py-4 sm:px-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-rose-400/45 bg-rose-500/18 text-rose-300">
              <Skull className="h-5 w-5" aria-hidden="true" />
            </div>

            <div className="min-w-0 flex-1">
              <h2
                id="biopolis-death-report-title"
                className="text-lg font-bold tracking-tight text-rose-50 sm:text-xl"
              >
                {t(language, 'biologicalDeathTitle')}
              </h2>
              <p className="mt-0.5 text-xs font-medium text-rose-200/80 sm:text-[13px]">
                {t(language, 'biologicalDeathSubtitle')}
              </p>

              <div
                dir="ltr"
                className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] font-semibold tabular-nums text-rose-300/90"
              >
                <Activity className="h-3.5 w-3.5 shrink-0 text-rose-400" aria-hidden="true" />
                <span>0 BPM</span>
                <span aria-hidden="true" className="text-rose-500/70">
                  ·
                </span>
                <span>0/0 mmHg</span>
                <span aria-hidden="true" className="text-rose-500/70">
                  ·
                </span>
                <span>0 RR</span>
                <span aria-hidden="true" className="text-rose-500/70">
                  ·
                </span>
                <span>ASYSTOLE</span>
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Scientific Report Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 touch-pan-y sm:px-6 sm:py-5">
          {/* Primary Scientific Cause */}
          <div className="space-y-1.5">
            <div className="text-xs font-semibold text-rose-300/90">
              {t(language, 'primaryCauseLabel')}
            </div>
            <h3 className="text-base font-bold text-white sm:text-[17px]">
              {causeTitle}
            </h3>
            <p className="text-[13px] leading-relaxed text-slate-200/95 sm:text-sm">
              {causeReport}
            </p>
          </div>

          {/* Failed Systems List */}
          {deathCause.failedSystems.length > 0 && (
            <div className="space-y-2 border-t border-rose-500/20 pt-4">
              <div className="flex items-center justify-between gap-2 text-xs font-semibold text-rose-200/90">
                <span>{t(language, 'failedSystemsLabel')}</span>
                <span
                  dir="ltr"
                  className="font-mono text-xs font-bold tabular-nums text-rose-300"
                >
                  {deathCause.failedSystems.length}/11
                </span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {deathCause.failedSystems.map((sysId) => (
                  <span
                    key={sysId}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${SYSTEM_CHIP_STYLES[sysId]}`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: getSystemAccentHex(sysId) }}
                    />
                    <span>{t(language, `system.${sysId}`)}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action Footer: Primary Resuscitate CTA + Secondary Inspect Body */}
        <footer className="flex flex-col-reverse gap-2.5 border-t border-rose-500/25 bg-[#080306]/85 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <button
            type="button"
            onClick={() => setInspectingBody(true)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-rose-400/35 bg-rose-950/35 px-4 py-2 text-xs font-semibold text-rose-100 transition-all duration-150 hover:border-rose-300/65 hover:bg-rose-950/60 hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400 sm:text-sm"
          >
            <Eye className="h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
            <span>{t(language, 'inspectBodyBtn')}</span>
          </button>

          <button
            type="button"
            onClick={handleResuscitate}
            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-emerald-300/70 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 px-5 py-2 text-xs font-bold text-slate-950 shadow-[0_0_28px_rgba(16,185,129,0.48)] transition-all duration-150 hover:scale-[1.01] hover:from-emerald-400 hover:via-teal-400 hover:to-cyan-400 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 sm:flex-initial sm:text-sm"
          >
            <HeartPulse className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t(language, 'resuscitateBtn')}</span>
          </button>
        </footer>
      </section>
    </div>
  );
}

export default DeathReportModal;
