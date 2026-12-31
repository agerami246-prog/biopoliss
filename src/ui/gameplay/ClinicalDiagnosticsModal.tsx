import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock3,
  Eye,
  FlaskConical,
  Info,
  Microscope,
  Play,
  RotateCcw,
  Star,
  Stethoscope,
  Trophy,
  X,
} from 'lucide-react';
import { useGameStore } from '../../core/gameStore';
import {
  DIAGNOSTIC_CASE_LIST,
  type DiagnosticFilterCategory,
  type DiagnosticRank,
  type DiagnosticValueStatus,
  type DiagnosticVisualMode,
  computeClinicalDiagnosticsSummary,
  getDiagnosticCaseSpec,
} from '../../gameplay/clinicalDiagnostics';
import { LANGUAGE_META, t } from '../../i18n/translations';

const RANK_THEME: Record<
  DiagnosticRank,
  {
    border: string;
    surface: string;
    accent: string;
    iconBg: string;
  }
> = {
  intern: {
    border: 'border-slate-400/35',
    surface: 'bg-slate-800/35',
    accent: 'text-slate-200',
    iconBg: 'border-slate-400/40 bg-slate-500/15 text-slate-200',
  },
  resident: {
    border: 'border-cyan-400/45',
    surface: 'bg-cyan-950/30',
    accent: 'text-cyan-200',
    iconBg: 'border-cyan-400/45 bg-cyan-500/15 text-cyan-200',
  },
  chief_resident: {
    border: 'border-emerald-400/50',
    surface: 'bg-emerald-950/30',
    accent: 'text-emerald-200',
    iconBg: 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200',
  },
  attending: {
    border: 'border-amber-300/60',
    surface: 'bg-amber-500/[0.11]',
    accent: 'text-amber-200',
    iconBg: 'border-amber-300/50 bg-amber-400/20 text-amber-200',
  },
};

function getStatusClasses(status: DiagnosticValueStatus): {
  text: string;
  border: string;
  bar: string;
} {
  switch (status) {
    case 'critical':
      return {
        text: 'text-rose-300',
        border: 'border-rose-400/40 bg-rose-500/[0.08]',
        bar: 'bg-rose-400',
      };
    case 'elevated':
      return {
        text: 'text-amber-300',
        border: 'border-amber-400/35 bg-amber-500/[0.07]',
        bar: 'bg-amber-300',
      };
    case 'low':
      return {
        text: 'text-sky-300',
        border: 'border-sky-400/35 bg-sky-500/[0.07]',
        bar: 'bg-sky-400',
      };
    default:
      return {
        text: 'text-emerald-300',
        border: 'border-white/10 bg-white/[0.03]',
        bar: 'bg-emerald-400',
      };
  }
}

function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function StarStrip({
  earned,
  size = 'sm',
}: {
  earned: 0 | 1 | 2 | 3;
  size?: 'sm' | 'lg';
}) {
  const boxClass =
    size === 'lg' ? 'h-11 w-11 rounded-xl' : 'h-6 w-6 rounded-md';
  const iconClass = size === 'lg' ? 'h-5 w-5' : 'h-3.5 w-3.5';

  return (
    <div
      dir="ltr"
      aria-label={`${earned} / 3`}
      className={`inline-flex items-center ${size === 'lg' ? 'gap-2.5' : 'gap-1'}`}
    >
      {[1, 2, 3].map((idx) => {
        const active = earned >= idx;
        return (
          <span
            key={idx}
            className={`inline-flex items-center justify-center border ${boxClass} ${
              active
                ? 'border-amber-300/50 bg-amber-400/15 text-amber-300'
                : 'border-white/10 bg-slate-900/70 text-slate-600'
            }`}
          >
            <Star
              className={iconClass}
              fill={active ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </span>
        );
      })}
    </div>
  );
}

function DiagnosticBiomarkerMonitor({
  mode,
  language,
  revealedCount,
}: {
  mode: DiagnosticVisualMode;
  language: 'fa' | 'en';
  revealedCount: number;
}) {
  const title = t(language, `clinicalDiagnostics.visual.${mode}`);

  if (mode === 'acid_base') {
    return (
      <div className="rounded-xl border border-cyan-400/20 bg-[#061117] p-3">
        <div className="mb-2 flex items-center justify-between gap-2 text-[11px] font-semibold text-cyan-100">
          <span>{title}</span>
          <span dir="ltr" className="font-mono text-rose-300">
            pH 7.18 · HCO₃⁻ 11 mEq/L
          </span>
        </div>
        <svg
          viewBox="0 0 520 82"
          role="img"
          aria-label={title}
          className="block h-20 w-full"
        >
          <rect x="20" y="28" width="480" height="14" rx="7" fill="#0f2533" />
          {/* Acidosis zone */}
          <rect x="20" y="28" width="190" height="14" rx="7" fill="#fb7185" fillOpacity="0.4" />
          {/* Normal pH 7.35 - 7.45 */}
          <rect x="235" y="28" width="60" height="14" fill="#34d399" fillOpacity="0.65" />
          {/* Alkalosis zone */}
          <rect x="315" y="28" width="185" height="14" rx="7" fill="#38bdf8" fillOpacity="0.35" />
          {/* Patient Marker at pH 7.18 */}
          <line x1="146" y1="14" x2="146" y2="56" stroke="#fda4af" strokeWidth="2.5" />
          <circle cx="146" cy="35" r="6" fill="#f43f5e" stroke="#fff1f2" strokeWidth="1.5" />
          <g fill="#94a3b8" fontSize="10" fontFamily="monospace">
            <text x="20" y="68">7.00</text>
            <text x="128" y="12" fill="#fda4af">7.18</text>
            <text x="235" y="68" fill="#6ee7b7">7.35–7.45</text>
            <text x="470" y="68">7.60</text>
          </g>
        </svg>
      </div>
    );
  }

  if (mode === 'hyperkalemia_ecg') {
    const peakedWave =
      'M0 44 H22 C27 44 30 39 34 39 C38 39 41 44 46 44 H62 L69 50 L78 14 L87 58 L97 44 H114 L132 8 L149 44 H185';
    return (
      <div className="rounded-xl border border-rose-400/25 bg-[#06110f] p-3">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-semibold text-rose-100">
          <span>{title}</span>
          <span dir="ltr" className="font-mono text-rose-300">
            K⁺ 6.7 · QRS 132ms · T ↑↑
          </span>
        </div>
        <svg
          viewBox="0 0 555 76"
          role="img"
          aria-label={title}
          className="block h-20 w-full"
          preserveAspectRatio="none"
        >
          <defs>
            <pattern id="dx-k-ecg-grid" width="14" height="14" patternUnits="userSpaceOnUse">
              <path
                d="M 14 0 L 0 0 0 14"
                fill="none"
                stroke="#14532d"
                strokeOpacity="0.45"
                strokeWidth="0.7"
              />
            </pattern>
          </defs>
          <rect width="555" height="76" fill="url(#dx-k-ecg-grid)" />
          <g fill="none" stroke="#fb7185" strokeWidth="1.9" vectorEffect="non-scaling-stroke">
            <path d={peakedWave} transform="translate(0 6)" />
            <path d={peakedWave} transform="translate(185 6)" />
            <path d={peakedWave} transform="translate(370 6)" />
          </g>
        </svg>
      </div>
    );
  }

  if (mode === 'spo2_pleth') {
    const pleth =
      'M0 54 C14 54 22 24 34 24 C45 24 52 44 62 39 C71 35 79 54 96 54 H115';
    return (
      <div className="rounded-xl border border-sky-400/25 bg-[#06101a] p-3">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-semibold text-sky-100">
          <span>{title}</span>
          <span dir="ltr" className="font-mono text-rose-300">
            SpO₂ 87% · HR 118 BPM
          </span>
        </div>
        <svg
          viewBox="0 0 460 72"
          role="img"
          aria-label={title}
          className="block h-18 w-full"
          preserveAspectRatio="none"
        >
          <line x1="0" y1="20" x2="460" y2="20" stroke="#1e293b" strokeDasharray="4 4" />
          <line x1="0" y1="54" x2="460" y2="54" stroke="#1e293b" />
          <g fill="none" stroke="#38bdf8" strokeWidth="2" vectorEffect="non-scaling-stroke">
            <path d={pleth} transform="translate(0 0)" />
            <path d={pleth} transform="translate(115 2)" />
            <path d={pleth} transform="translate(230 5)" />
            <path d={pleth} transform="translate(345 7)" />
          </g>
        </svg>
      </div>
    );
  }

  if (mode === 'csf_profile') {
    const bars = [
      { label: 'WBC', value: '1,850/µL', pct: 94, fill: '#fb7185' },
      { label: 'Protein', value: '210 mg/dL', pct: 86, fill: '#fbbf24' },
      { label: 'Glucose', value: '28 mg/dL', pct: 24, fill: '#38bdf8' },
    ];
    return (
      <div className="rounded-xl border border-amber-400/25 bg-[#0c111d] p-3">
        <div className="mb-2 flex items-center justify-between gap-2 text-[11px] font-semibold text-amber-100">
          <span>{title}</span>
          <span dir="ltr" className="font-mono text-amber-300">
            PMN 92% · {revealedCount} labs
          </span>
        </div>
        <div className="space-y-2">
          {bars.map((bar) => (
            <div key={bar.label} className="space-y-1">
              <div
                dir="ltr"
                className="flex items-center justify-between font-mono text-[11px] text-slate-300"
              >
                <span>{bar.label}</span>
                <span className="font-bold text-slate-100">{bar.value}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${bar.pct}%`, backgroundColor: bar.fill }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // hemodynamic_shock
  return (
    <div className="rounded-xl border border-rose-400/25 bg-[#120b16] p-3">
      <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] font-semibold text-rose-100">
        <span>{title}</span>
        <span dir="ltr" className="font-mono text-rose-300">
          BP 78/46 · MAP 57 mmHg
        </span>
      </div>
      <svg
        viewBox="0 0 480 72"
        role="img"
        aria-label={title}
        className="block h-18 w-full"
        preserveAspectRatio="none"
      >
        <line x1="0" y1="22" x2="480" y2="22" stroke="#334155" strokeDasharray="4 4" />
        <path
          d="M0 24 L95 26 L165 36 L250 48 L350 56 L480 60"
          fill="none"
          stroke="#fb7185"
          strokeWidth="2.4"
          vectorEffect="non-scaling-stroke"
        />
        <g fill="#94a3b8" fontSize="10" fontFamily="monospace">
          <text x="6" y="18">MAP 90 (Normal)</text>
          <text x="360" y="50" fill="#fda4af">MAP 57 (Shock)</text>
        </g>
      </svg>
    </div>
  );
}

export function ClinicalDiagnosticsModal() {
  const isOpen = useGameStore((state) => state.isClinicalDiagnosticsOpen);
  const language = useGameStore((state) => state.language);
  const screen = useGameStore((state) => state.screen);
  const diagnostics = useGameStore((state) => state.clinicalDiagnostics);

  const setClinicalDiagnosticsOpen = useGameStore(
    (state) => state.setClinicalDiagnosticsOpen,
  );
  const openClinicalDiagnosticCase = useGameStore(
    (state) => state.openClinicalDiagnosticCase,
  );
  const orderClinicalDiagnosticTest = useGameStore(
    (state) => state.orderClinicalDiagnosticTest,
  );
  const submitClinicalDifferential = useGameStore(
    (state) => state.submitClinicalDifferential,
  );
  const submitClinicalTreatment = useGameStore(
    (state) => state.submitClinicalTreatment,
  );
  const tickClinicalDiagnostics = useGameStore(
    (state) => state.tickClinicalDiagnostics,
  );
  const returnToClinicalDiagnosticsHub = useGameStore(
    (state) => state.returnToClinicalDiagnosticsHub,
  );
  const openClinicalDiagnosticsComplete = useGameStore(
    (state) => state.openClinicalDiagnosticsComplete,
  );
  const resetClinicalDiagnostics = useGameStore(
    (state) => state.resetClinicalDiagnostics,
  );
  const setScreen = useGameStore((state) => state.setScreen);
  const requestCameraFocus = useGameStore((state) => state.requestCameraFocus);

  const [filterCategory, setFilterCategory] =
    useState<DiagnosticFilterCategory>('all');

  const isCaseTicking =
    isOpen && diagnostics.view === 'case_active' && diagnostics.activeRun !== null;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setClinicalDiagnosticsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, setClinicalDiagnosticsOpen]);

  useEffect(() => {
    if (!isCaseTicking) return;

    const intervalId = window.setInterval(() => {
      tickClinicalDiagnostics(1);
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isCaseTicking, diagnostics.activeCaseId, tickClinicalDiagnostics]);

  if (!isOpen) {
    return null;
  }

  const dir = LANGUAGE_META[language].dir;
  const ForwardIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;
  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;
  const summary = computeClinicalDiagnosticsSummary(diagnostics);
  const rankTheme = RANK_THEME[summary.rank];

  const activeSpec = diagnostics.activeCaseId
    ? getDiagnosticCaseSpec(diagnostics.activeCaseId)
    : null;
  const activeRun = diagnostics.activeRun;
  const lastResult = diagnostics.lastResult;
  const debriefSpec = lastResult
    ? getDiagnosticCaseSpec(lastResult.caseId)
    : activeSpec;

  const filteredCases =
    filterCategory === 'all'
      ? DIAGNOSTIC_CASE_LIST
      : DIAGNOSTIC_CASE_LIST.filter((item) => item.category === filterCategory);

  const nextUnsolvedCase =
    DIAGNOSTIC_CASE_LIST.find((item) => !diagnostics.caseResults[item.id]) ??
    null;

  const handleClose = () => {
    setClinicalDiagnosticsOpen(false);
  };

  const handleInspectOrganIn3D = () => {
    if (!debriefSpec) return;
    setClinicalDiagnosticsOpen(false);
    if (screen !== 'playing') {
      setScreen('playing');
    }
    requestCameraFocus(
      debriefSpec.targetAnatomyId,
      debriefSpec.primarySystem,
      debriefSpec.targetScale,
    );
  };

  return (
    <div
      dir={dir}
      role="dialog"
      aria-modal="true"
      aria-labelledby="clinical-diagnostics-title"
      onClick={handleClose}
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#050a14]/85 p-[max(0.75rem,env(safe-area-inset-top,0px))] pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] backdrop-blur-sm select-none"
    >
      <section
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[min(92dvh,840px)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-teal-400/25 bg-[#0a1224] text-slate-100 shadow-[0_24px_64px_rgba(2,6,23,0.92)]"
      >
        {/* Sticky Modal Header */}
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-white/10 bg-[#0a1224] px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-teal-400/35 bg-teal-500/15 text-teal-200">
              <Stethoscope className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="clinical-diagnostics-title"
                className="text-base font-bold tracking-tight text-slate-50 [text-wrap:balance] sm:text-lg"
              >
                {t(language, 'clinicalDiagnostics.title')}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {t(language, 'clinicalDiagnostics.subtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label={t(language, 'clinicalDiagnostics.close')}
            title={t(language, 'clinicalDiagnostics.close')}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 transition-colors duration-150 hover:border-teal-300/45 hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          {/* =============================================================== */}
          {/* VIEW 1: DIAGNOSTIC CLINIC HUB                                   */}
          {/* =============================================================== */}
          {diagnostics.view === 'hub' && (
            <div className="space-y-5">
              {/* 4-Column Clinic KPI Strip */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] font-medium text-slate-400">
                    {t(language, 'clinicalDiagnostics.casesSolved')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-teal-200"
                  >
                    {summary.solvedCount}/{summary.totalCases}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] font-medium text-slate-400">
                    {t(language, 'clinicalDiagnostics.totalStars')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-amber-300"
                  >
                    {summary.totalStars}/{summary.maxStars}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] font-medium text-slate-400">
                    {t(language, 'clinicalDiagnostics.avgAccuracy')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-emerald-200"
                  >
                    {summary.solvedCount > 0 ? `${summary.averageAccuracy}%` : '—'}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] font-medium text-slate-400">
                    {t(language, 'clinicalDiagnostics.currentRank')}
                  </div>
                  <div className={`mt-1 truncate text-sm font-bold ${rankTheme.accent}`}>
                    {t(language, `clinicalDiagnostics.rank.${summary.rank}.title`)}
                  </div>
                </div>
              </div>

              {/* Overall Clinic Progress Bar */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400">
                  <span>{t(language, 'clinicalDiagnostics.clinicProgress')}</span>
                  <span dir="ltr" className="font-mono tabular-nums text-slate-200">
                    {summary.solvedCount} / {summary.totalCases}
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={t(language, 'clinicalDiagnostics.clinicProgress')}
                  aria-valuemin={0}
                  aria-valuemax={summary.totalCases}
                  aria-valuenow={summary.solvedCount}
                  className="h-1.5 overflow-hidden rounded-full bg-white/10"
                >
                  <div
                    className="h-full rounded-full bg-teal-400 transition-[width] duration-300"
                    style={{
                      width: `${(summary.solvedCount / summary.totalCases) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Training Note */}
              <div className="flex items-start gap-2.5 rounded-xl border border-teal-300/20 bg-teal-400/[0.06] px-3.5 py-2.5 text-xs leading-relaxed text-teal-100/90">
                <Microscope
                  className="mt-0.5 h-4 w-4 shrink-0 text-teal-300"
                  aria-hidden="true"
                />
                <p>{t(language, 'clinicalDiagnostics.trainingNote')}</p>
              </div>

              {/* Interactive Filter Controls */}
              <div
                role="tablist"
                aria-label={t(language, 'clinicalDiagnostics.title')}
                className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-slate-950/60 p-1"
              >
                {(
                  [
                    'all',
                    'acute_critical',
                    'organ_metabolic',
                  ] as const
                ).map((category) => {
                  const isActive = filterCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setFilterCategory(category)}
                      className={`min-h-[38px] flex-1 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-teal-400 ${
                        isActive
                          ? 'bg-teal-500/20 text-teal-100 ring-1 ring-inset ring-teal-400/45'
                          : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
                      }`}
                    >
                      {t(language, `clinicalDiagnostics.filter.${category}`)}
                    </button>
                  );
                })}
              </div>

              {/* Patient Cases List */}
              <ol className="divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
                {filteredCases.map((item) => {
                  const best = diagnostics.caseResults[item.id];
                  const isSolved = Boolean(best);

                  return (
                    <li
                      key={item.id}
                      className="flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <div
                          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border font-mono text-xs font-extrabold tabular-nums ${
                            isSolved
                              ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
                              : 'border-teal-400/40 bg-teal-500/15 text-teal-100'
                          }`}
                        >
                          {isSolved ? (
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <span>0{item.index + 1}</span>
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400">
                            <span dir="ltr" className="font-mono font-semibold text-slate-300">
                              {item.code}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {language === 'fa' ? item.subtitleFa : item.subtitleEn}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                isSolved
                                  ? 'font-semibold text-emerald-300'
                                  : 'font-semibold text-teal-300'
                              }
                            >
                              {isSolved
                                ? t(language, 'clinicalDiagnostics.status.solved')
                                : t(language, 'clinicalDiagnostics.status.open')}
                            </span>
                            {best && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span
                                  dir="ltr"
                                  className="font-mono font-semibold tabular-nums text-slate-200"
                                >
                                  {best.score} pts
                                </span>
                              </>
                            )}
                          </div>

                          <h3 className="mt-0.5 text-sm font-bold text-slate-50">
                            {language === 'fa' ? item.titleFa : item.titleEn}
                          </h3>
                          <p className="mt-0.5 text-xs leading-relaxed text-slate-300">
                            {language === 'fa'
                              ? item.patientProfileFa
                              : item.patientProfileEn}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                        {best ? <StarStrip earned={best.stars} size="sm" /> : null}

                        <button
                          type="button"
                          onClick={() => openClinicalDiagnosticCase(item.id)}
                          className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-4 py-2 text-xs font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 active:scale-95 ${
                            isSolved
                              ? 'border-white/15 bg-white/[0.05] text-slate-100 hover:border-teal-300/50 hover:bg-white/[0.1]'
                              : 'border-teal-400/60 bg-teal-500/20 text-teal-50 hover:border-teal-300 hover:bg-teal-500/30'
                          }`}
                        >
                          {isSolved ? (
                            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          ) : (
                            <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          )}
                          <span>
                            {isSolved
                              ? t(language, 'clinicalDiagnostics.reexamineCase')
                              : t(language, 'clinicalDiagnostics.examineCase')}
                          </span>
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ol>

              {/* Hub Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-4">
                {summary.solvedCount > 0 ? (
                  <button
                    type="button"
                    onClick={resetClinicalDiagnostics}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-rose-300/45 hover:bg-rose-500/10 hover:text-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
                  >
                    <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{t(language, 'clinicalDiagnostics.resetClinic')}</span>
                  </button>
                ) : (
                  <div />
                )}

                {summary.isComplete ? (
                  <button
                    type="button"
                    onClick={openClinicalDiagnosticsComplete}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-amber-300/60 bg-amber-400/20 px-5 py-2 text-xs font-bold text-amber-100 transition-colors hover:border-amber-200 hover:bg-amber-400/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:scale-95"
                  >
                    <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t(language, 'clinicalDiagnostics.viewCertificate')}</span>
                    <ForwardIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </button>
                ) : nextUnsolvedCase ? (
                  <button
                    type="button"
                    onClick={() => openClinicalDiagnosticCase(nextUnsolvedCase.id)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-teal-400/65 bg-teal-500/20 px-5 py-2 text-xs font-bold text-teal-50 transition-colors hover:border-teal-300 hover:bg-teal-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 active:scale-95"
                  >
                    <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {t(language, 'clinicalDiagnostics.examineCase')} ({nextUnsolvedCase.code})
                    </span>
                  </button>
                ) : null}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 2: ACTIVE PATIENT WORKUP (LABS + DIFFERENTIAL + TREATMENT) */}
          {/* =============================================================== */}
          {diagnostics.view === 'case_active' && activeSpec && activeRun && (
            <div className="space-y-5">
              {/* Case Header & Elapsed Timer */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-teal-300">
                    <span dir="ltr" className="font-mono">
                      {activeSpec.code}
                    </span>
                    <span aria-hidden="true" className="mx-1.5 text-slate-500">
                      ·
                    </span>
                    <span>
                      {activeRun.stage === 'investigating'
                        ? t(language, 'clinicalDiagnostics.stepInvestigate')
                        : t(language, 'clinicalDiagnostics.stepTreat')}
                    </span>
                  </p>
                  <h3 className="mt-1 text-base font-bold text-slate-50 sm:text-lg">
                    {language === 'fa'
                      ? activeSpec.patientProfileFa
                      : activeSpec.patientProfileEn}
                  </h3>
                </div>

                <div
                  dir="ltr"
                  className="flex shrink-0 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 font-mono text-xs font-bold tabular-nums text-slate-100"
                >
                  <Clock3 className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
                  <span>{formatDuration(activeRun.elapsedSeconds)}</span>
                </div>
              </div>

              {/* Patient History & Live Vitals */}
              <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4">
                <div className="text-xs font-semibold text-slate-400">
                  {t(language, 'clinicalDiagnostics.patientChart')}
                </div>
                <p className="text-sm leading-relaxed text-slate-100">
                  {language === 'fa'
                    ? activeSpec.chiefComplaintFa
                    : activeSpec.chiefComplaintEn}
                </p>
                <p className="text-xs leading-relaxed text-slate-300">
                  {language === 'fa' ? activeSpec.historyFa : activeSpec.historyEn}
                </p>

                {/* Live Vitals Strip */}
                <div className="border-t border-white/[0.08] pt-3">
                  <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                    <Activity className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
                    <span>{t(language, 'clinicalDiagnostics.vitalsTitle')}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                    {activeSpec.vitals.map((vital) => {
                      const style = getStatusClasses(vital.status);
                      return (
                        <div
                          key={vital.id}
                          className={`rounded-xl border px-3 py-2 ${style.border}`}
                        >
                          <div className="flex items-center justify-between gap-1 text-[10.5px] text-slate-400">
                            <span className="truncate">
                              {t(language, `clinicalDiagnostics.vital.${vital.id}`)}
                            </span>
                            <span className={`shrink-0 font-semibold ${style.text}`}>
                              {t(language, `clinicalDiagnostics.statusLabel.${vital.status}`)}
                            </span>
                          </div>
                          <div
                            dir="ltr"
                            className="mt-1 flex items-baseline gap-1 font-mono tabular-nums"
                          >
                            <span className="text-sm font-extrabold text-slate-50">
                              {vital.value}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {vital.unit}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Procedural Biomarker / Waveform Monitor (revealed once 1+ tests ordered) */}
              {activeRun.orderedTestIds.length > 0 && (
                <DiagnosticBiomarkerMonitor
                  mode={activeSpec.visualMode}
                  language={language}
                  revealedCount={activeRun.orderedTestIds.length}
                />
              )}

              {/* Clinical Feedback Callout */}
              {activeRun.feedbackType && (
                <div
                  role="status"
                  className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs leading-relaxed ${
                    activeRun.feedbackType === 'correct'
                      ? 'border-emerald-400/35 bg-emerald-500/[0.09] text-emerald-100'
                      : activeRun.feedbackType === 'error'
                        ? 'border-amber-400/35 bg-amber-500/[0.09] text-amber-100'
                        : 'border-cyan-400/30 bg-cyan-500/[0.08] text-cyan-100'
                  }`}
                >
                  {activeRun.feedbackType === 'correct' ? (
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300"
                      aria-hidden="true"
                    />
                  ) : activeRun.feedbackType === 'error' ? (
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
                      aria-hidden="true"
                    />
                  ) : (
                    <Info
                      className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300"
                      aria-hidden="true"
                    />
                  )}
                  <p>
                    {language === 'fa'
                      ? activeRun.feedbackFa
                      : activeRun.feedbackEn}
                  </p>
                </div>
              )}

              {/* Lab & Bedside Diagnostics Panel */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="flex items-center gap-1.5 text-sm font-bold text-slate-100">
                      <FlaskConical
                        className="h-4 w-4 shrink-0 text-teal-300"
                        aria-hidden="true"
                      />
                      <span>{t(language, 'clinicalDiagnostics.labsTitle')}</span>
                    </h4>
                    <p className="mt-0.5 text-xs text-slate-400">
                      {t(language, 'clinicalDiagnostics.labsHint')}
                    </p>
                  </div>
                  <span
                    dir="ltr"
                    className="font-mono text-xs font-semibold tabular-nums text-slate-300"
                  >
                    {activeRun.orderedTestIds.length}/{activeSpec.tests.length}
                  </span>
                </div>

                <div className="divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.02]">
                  {activeSpec.tests.map((test) => {
                    const isOrdered = activeRun.orderedTestIds.includes(test.id);
                    const statusStyle = getStatusClasses(test.status);

                    return (
                      <div key={test.id} className="p-3.5">
                        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-slate-100 sm:text-sm">
                              {language === 'fa' ? test.nameFa : test.nameEn}
                            </div>
                            {isOrdered ? (
                              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400">
                                <span className={`font-semibold ${statusStyle.text}`}>
                                  {t(
                                    language,
                                    `clinicalDiagnostics.statusLabel.${test.status}`,
                                  )}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="font-semibold text-teal-200">
                                  {t(
                                    language,
                                    `clinicalDiagnostics.yield.${test.yield}`,
                                  )}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span dir="ltr" className="font-mono text-slate-400">
                                  {t(language, 'clinicalDiagnostics.refRange')}:{' '}
                                  {test.refRange}
                                </span>
                              </div>
                            ) : null}
                          </div>

                          {isOrdered ? (
                            <span
                              dir="ltr"
                              className={`shrink-0 font-mono text-xs font-extrabold tabular-nums ${statusStyle.text}`}
                            >
                              {language === 'fa' ? test.valueFa : test.valueEn}
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => orderClinicalDiagnosticTest(test.id)}
                              className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-teal-400/50 bg-teal-500/15 px-3.5 py-2 text-xs font-bold text-teal-100 transition-colors hover:border-teal-300 hover:bg-teal-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 active:scale-95"
                            >
                              <FlaskConical
                                className="h-3.5 w-3.5 shrink-0"
                                aria-hidden="true"
                              />
                              <span>
                                {t(language, 'clinicalDiagnostics.orderTest')}
                              </span>
                            </button>
                          )}
                        </div>

                        {isOrdered && (
                          <div className="mt-2.5 space-y-1.5">
                            <div className="h-1 overflow-hidden rounded-full bg-white/10">
                              <div
                                className={`h-full rounded-full ${statusStyle.bar}`}
                                style={{ width: `${test.meterPercent}%` }}
                              />
                            </div>
                            <p className="text-xs leading-relaxed text-slate-300">
                              {language === 'fa' ? test.summaryFa : test.summaryEn}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Stage 1: Differential Diagnosis OR Stage 2: First-Line Treatment */}
              {activeRun.stage === 'investigating' ? (
                <div className="space-y-3 border-t border-white/10 pt-4">
                  <h4 className="text-sm font-bold text-slate-50">
                    {t(language, 'clinicalDiagnostics.differentialTitle')}
                  </h4>

                  {activeRun.orderedTestIds.length === 0 ? (
                    <p className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3 text-xs leading-relaxed text-slate-300">
                      {t(language, 'clinicalDiagnostics.differentialLockedHint')}
                    </p>
                  ) : (
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {activeSpec.differentials.map((option) => {
                        const alreadyTriedWrong =
                          !option.isCorrect &&
                          activeRun.attemptedDifferentialIds.includes(option.id);

                        return (
                          <button
                            key={option.id}
                            type="button"
                            disabled={alreadyTriedWrong}
                            onClick={() => submitClinicalDifferential(option.id)}
                            className={`flex min-h-[48px] items-center justify-start rounded-xl border px-4 py-3 text-start text-xs font-semibold leading-relaxed transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 ${
                              alreadyTriedWrong
                                ? 'cursor-not-allowed border-rose-400/25 bg-rose-950/20 text-slate-500 line-through'
                                : 'border-white/15 bg-slate-900/80 text-slate-100 hover:border-teal-300/60 hover:bg-teal-500/15 active:scale-[0.99]'
                            }`}
                          >
                            {language === 'fa' ? option.labelFa : option.labelEn}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3 border-t border-emerald-400/25 pt-4">
                  <div>
                    <h4 className="text-sm font-bold text-emerald-200">
                      {t(language, 'clinicalDiagnostics.treatmentTitle')}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {t(language, 'clinicalDiagnostics.treatmentPrompt')}
                    </p>
                  </div>

                  <div className="grid gap-2.5">
                    {activeSpec.treatments.map((option) => {
                      const alreadyTriedWrong =
                        !option.isCorrect &&
                        activeRun.attemptedTreatmentIds.includes(option.id);

                      return (
                        <button
                          key={option.id}
                          type="button"
                          disabled={alreadyTriedWrong}
                          onClick={() => submitClinicalTreatment(option.id)}
                          className={`flex min-h-[48px] items-center justify-start rounded-xl border px-4 py-3 text-start text-xs font-semibold leading-relaxed transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
                            alreadyTriedWrong
                              ? 'cursor-not-allowed border-rose-400/25 bg-rose-950/20 text-slate-500 line-through'
                              : 'border-emerald-400/30 bg-emerald-500/[0.07] text-slate-100 hover:border-emerald-300/70 hover:bg-emerald-500/20 active:scale-[0.99]'
                          }`}
                        >
                          {language === 'fa' ? option.labelFa : option.labelEn}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Active Case Footer */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                  <span>
                    {t(language, 'clinicalDiagnostics.testsOrderedLabel')}:{' '}
                    <span dir="ltr" className="font-mono font-bold tabular-nums text-slate-200">
                      {activeRun.orderedTestIds.length}
                    </span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {t(language, 'clinicalDiagnostics.mistakesLabel')}:{' '}
                    <span dir="ltr" className="font-mono font-bold tabular-nums text-slate-200">
                      {activeRun.diagnosticMistakes + activeRun.treatmentMistakes}
                    </span>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={returnToClinicalDiagnosticsHub}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-teal-300/45 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400"
                >
                  <BackIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t(language, 'clinicalDiagnostics.backToHub')}</span>
                </button>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 3: CASE DEBRIEF + 3D ORGAN INSPECTION                      */}
          {/* =============================================================== */}
          {diagnostics.view === 'case_debrief' && lastResult && debriefSpec && (
            <div className="space-y-5 text-center">
              <div className="flex flex-col items-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/45 bg-emerald-500/15 text-emerald-300">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>

                <p className="mt-3 text-xs font-semibold text-slate-400">
                  <span dir="ltr" className="font-mono">
                    {debriefSpec.code}
                  </span>
                  <span aria-hidden="true" className="mx-1.5">
                    ·
                  </span>
                  <span>
                    {language === 'fa' ? debriefSpec.titleFa : debriefSpec.titleEn}
                  </span>
                </p>

                <h3 className="mt-1 text-lg font-extrabold tracking-tight text-emerald-200 [text-wrap:balance] sm:text-xl">
                  {t(language, 'clinicalDiagnostics.debriefTitle')}
                </h3>

                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-300">
                  {t(language, 'clinicalDiagnostics.debriefSubtitle')}
                </p>

                <div className="mt-4">
                  <StarStrip earned={lastResult.stars} size="lg" />
                </div>
              </div>

              {/* 4-Metric Debrief */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalDiagnostics.caseScore')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-teal-200"
                  >
                    {lastResult.score}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalDiagnostics.accuracy')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-emerald-200"
                  >
                    {lastResult.accuracyPercent}%
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalDiagnostics.efficiency')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-cyan-200"
                  >
                    {lastResult.efficiencyPercent}%
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalDiagnostics.keyFindings')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-amber-200"
                  >
                    {lastResult.keyTestsFound}/{lastResult.totalKeyTests}
                  </div>
                </div>
              </div>

              {/* Clinical Pearl Callout */}
              <div className="rounded-xl border border-teal-300/25 bg-teal-500/[0.07] p-4 text-start">
                <div className="text-xs font-bold text-teal-200">
                  {t(language, 'clinicalDiagnostics.clinicalPearl')}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                  {language === 'fa' ? debriefSpec.pearlFa : debriefSpec.pearlEn}
                </p>
              </div>

              {/* Debrief Actions including 3D Organ Fly-To */}
              <div className="flex flex-col gap-2.5 border-t border-white/10 pt-4 sm:flex-row sm:flex-wrap sm:justify-center">
                <button
                  type="button"
                  onClick={handleInspectOrganIn3D}
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-cyan-400/60 bg-cyan-500/20 px-4 py-2.5 text-xs font-bold text-cyan-50 transition-colors hover:border-cyan-300 hover:bg-cyan-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 active:scale-95"
                >
                  <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t(language, 'clinicalDiagnostics.inspectOrgan3d')}</span>
                </button>

                {summary.isComplete ? (
                  <button
                    type="button"
                    onClick={openClinicalDiagnosticsComplete}
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-amber-300/65 bg-amber-400/20 px-4 py-2.5 text-xs font-bold text-amber-100 transition-colors hover:border-amber-200 hover:bg-amber-400/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:scale-95"
                  >
                    <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t(language, 'clinicalDiagnostics.viewCertificate')}</span>
                  </button>
                ) : nextUnsolvedCase ? (
                  <button
                    type="button"
                    onClick={() => openClinicalDiagnosticCase(nextUnsolvedCase.id)}
                    className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-teal-400/65 bg-teal-500/20 px-4 py-2.5 text-xs font-bold text-teal-50 transition-colors hover:border-teal-300 hover:bg-teal-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 active:scale-95"
                  >
                    <span>{t(language, 'clinicalDiagnostics.nextCase')}</span>
                    <ForwardIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </button>
                ) : null}

                <button
                  type="button"
                  onClick={returnToClinicalDiagnosticsHub}
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2.5 text-xs font-semibold text-slate-200 transition-colors hover:border-white/30 hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-200"
                >
                  <BackIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t(language, 'clinicalDiagnostics.backToHub')}</span>
                </button>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 4: CLINICAL DIAGNOSTICS TRANSCRIPT & RANK                  */}
          {/* =============================================================== */}
          {diagnostics.view === 'clinic_complete' && (
            <div className="space-y-5">
              <div
                className={`rounded-2xl border p-5 text-center ${rankTheme.border} ${rankTheme.surface}`}
              >
                <div
                  className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border ${rankTheme.iconBg}`}
                >
                  <Award className="h-7 w-7" aria-hidden="true" />
                </div>

                <p className="mt-3 text-xs font-semibold text-slate-300">
                  {t(language, 'clinicalDiagnostics.completeTitle')}
                </p>

                <h3
                  className={`mt-1 text-xl font-extrabold tracking-tight sm:text-2xl ${rankTheme.accent}`}
                >
                  {t(language, `clinicalDiagnostics.rank.${summary.rank}.title`)}
                </h3>

                <p className="mx-auto mt-2 max-w-lg text-xs leading-relaxed text-slate-200">
                  {t(language, `clinicalDiagnostics.rank.${summary.rank}.desc`)}
                </p>

                <div className="mt-4 grid grid-cols-3 gap-2.5">
                  <div className="rounded-xl border border-white/10 bg-slate-950/55 px-3 py-2.5">
                    <div className="text-[11px] text-slate-400">
                      {t(language, 'clinicalDiagnostics.totalStars')}
                    </div>
                    <div
                      dir="ltr"
                      className="mt-1 font-mono text-base font-extrabold tabular-nums text-amber-300"
                    >
                      {summary.totalStars}/{summary.maxStars}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-slate-950/55 px-3 py-2.5">
                    <div className="text-[11px] text-slate-400">
                      {t(language, 'clinicalDiagnostics.totalScore')}
                    </div>
                    <div
                      dir="ltr"
                      className="mt-1 font-mono text-base font-extrabold tabular-nums text-teal-200"
                    >
                      {summary.totalScore}
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-slate-950/55 px-3 py-2.5">
                    <div className="text-[11px] text-slate-400">
                      {t(language, 'clinicalDiagnostics.avgAccuracy')}
                    </div>
                    <div
                      dir="ltr"
                      className="mt-1 font-mono text-base font-extrabold tabular-nums text-emerald-200"
                    >
                      {summary.averageAccuracy}%
                    </div>
                  </div>
                </div>
              </div>

              {/* Case-by-Case Breakdown */}
              <div>
                <h4 className="mb-2.5 text-xs font-bold text-slate-300">
                  {t(language, 'clinicalDiagnostics.caseBreakdown')}
                </h4>
                <ol className="divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
                  {DIAGNOSTIC_CASE_LIST.map((item) => {
                    const res = diagnostics.caseResults[item.id];
                    return (
                      <li
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs"
                      >
                        <div className="min-w-0">
                          <span dir="ltr" className="font-mono font-semibold text-teal-300">
                            {item.code}
                          </span>
                          <span aria-hidden="true" className="mx-1.5 text-slate-500">
                            ·
                          </span>
                          <span className="font-bold text-slate-100">
                            {language === 'fa' ? item.titleFa : item.titleEn}
                          </span>
                        </div>

                        {res && (
                          <div className="flex items-center gap-3">
                            <span
                              dir="ltr"
                              className="font-mono font-semibold tabular-nums text-slate-300"
                            >
                              {res.score} pts · {res.accuracyPercent}%
                            </span>
                            <StarStrip earned={res.stars} size="sm" />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={resetClinicalDiagnostics}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-rose-300/45 hover:bg-rose-500/10 hover:text-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t(language, 'clinicalDiagnostics.resetClinic')}</span>
                </button>

                <button
                  type="button"
                  onClick={returnToClinicalDiagnosticsHub}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-teal-400/60 bg-teal-500/20 px-5 py-2 text-xs font-bold text-teal-50 transition-colors hover:border-teal-300 hover:bg-teal-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 active:scale-95"
                >
                  <BackIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t(language, 'clinicalDiagnostics.backToHub')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default ClinicalDiagnosticsModal;
