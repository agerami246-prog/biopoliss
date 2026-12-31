import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Eye,
  Info,
  Minus,
  Pill,
  Play,
  Plus,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import { useGameStore } from '../../core/gameStore';
import {
  PHARMACOLOGY_CASE_LIST,
  type ActiveMedicationItem,
  type DoseZone,
  type OrganMetricItem,
  type PharmacologyCaseSpec,
  type PharmacologyFilterCategory,
  type PharmacologyRank,
  computeClinicalPharmacologySummary,
  getPharmacologyCaseSpec,
  simulateDoseResponse,
} from '../../gameplay/clinicalPharmacology';
import { LANGUAGE_META, t } from '../../i18n/translations';

const RANK_THEME: Record<
  PharmacologyRank,
  {
    border: string;
    surface: string;
    accent: string;
    iconBg: string;
  }
> = {
  pharmacy_intern: {
    border: 'border-slate-400/35',
    surface: 'bg-slate-800/35',
    accent: 'text-slate-200',
    iconBg: 'border-slate-400/40 bg-slate-500/15 text-slate-200',
  },
  clinical_pharmacist: {
    border: 'border-indigo-400/45',
    surface: 'bg-indigo-950/35',
    accent: 'text-indigo-200',
    iconBg: 'border-indigo-400/45 bg-indigo-500/15 text-indigo-200',
  },
  senior_pharmacologist: {
    border: 'border-emerald-400/50',
    surface: 'bg-emerald-950/30',
    accent: 'text-emerald-200',
    iconBg: 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200',
  },
  chief_therapeutics: {
    border: 'border-amber-300/60',
    surface: 'bg-amber-500/[0.11]',
    accent: 'text-amber-200',
    iconBg: 'border-amber-300/50 bg-amber-400/20 text-amber-200',
  },
};

function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function getMetricClasses(status: OrganMetricItem['status']): {
  border: string;
  text: string;
} {
  switch (status) {
    case 'critical':
      return {
        border: 'border-rose-400/40 bg-rose-500/[0.08]',
        text: 'text-rose-300',
      };
    case 'caution':
      return {
        border: 'border-amber-400/35 bg-amber-500/[0.07]',
        text: 'text-amber-300',
      };
    default:
      return {
        border: 'border-white/10 bg-white/[0.03]',
        text: 'text-emerald-300',
      };
  }
}

function getMedFlagClasses(flag: ActiveMedicationItem['flag']): {
  text: string;
  rowBorder: string;
} {
  switch (flag) {
    case 'hazard':
      return {
        text: 'text-rose-300',
        rowBorder: 'bg-rose-500/[0.05]',
      };
    case 'caution':
      return {
        text: 'text-amber-300',
        rowBorder: 'bg-amber-500/[0.04]',
      };
    default:
      return {
        text: 'text-slate-400',
        rowBorder: 'bg-transparent',
      };
  }
}

function getZoneTheme(zone: DoseZone): {
  stroke: string;
  dot: string;
  text: string;
  border: string;
  prefix: string;
} {
  switch (zone) {
    case 'therapeutic':
      return {
        stroke: '#34d399',
        dot: '#6ee7b7',
        text: 'text-emerald-300',
        border: 'border-emerald-400/35 bg-emerald-500/[0.08]',
        prefix: '●',
      };
    case 'toxic':
      return {
        stroke: '#fb7185',
        dot: '#fda4af',
        text: 'text-rose-300',
        border: 'border-rose-400/40 bg-rose-500/[0.09]',
        prefix: '▲',
      };
    default:
      return {
        stroke: '#38bdf8',
        dot: '#7dd3fc',
        text: 'text-sky-300',
        border: 'border-sky-400/35 bg-sky-500/[0.08]',
        prefix: '▼',
      };
  }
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

function PharmacokineticWindowChart({
  spec,
  selectedDose,
  language,
}: {
  spec: PharmacologyCaseSpec;
  selectedDose: number;
  language: 'fa' | 'en';
}) {
  const sim = useMemo(
    () => simulateDoseResponse(spec, selectedDose),
    [spec, selectedDose],
  );
  const zoneTheme = getZoneTheme(sim.zone);

  // SVG plot geometry: x in [38, 502], y in [14, 128] (inverted: 100% -> y=14, 0% -> y=128)
  const plotLeft = 38;
  const plotRight = 502;
  const plotTop = 14;
  const plotBottom = 128;
  const plotW = plotRight - plotLeft;
  const plotH = plotBottom - plotTop;

  const yFromLevel = (level: number) =>
    plotBottom - (Math.min(100, Math.max(0, level)) / 100) * plotH;

  const toxicBottomY = yFromLevel(72);
  const therapeuticBottomY = yFromLevel(38);

  const pathD = sim.curvePoints
    .map((pt, idx) => {
      const x = plotLeft + (pt.hour / 12) * plotW;
      const y = yFromLevel(pt.level);
      return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  const areaD = `${pathD} L${plotRight.toFixed(1)} ${plotBottom.toFixed(1)} L${plotLeft.toFixed(1)} ${plotBottom.toFixed(1)} Z`;

  const peakPt = sim.curvePoints.reduce(
    (best, pt) => (pt.level > best.level ? pt : best),
    sim.curvePoints[0],
  );
  const peakX = plotLeft + (peakPt.hour / 12) * plotW;
  const peakY = yFromLevel(peakPt.level);

  const zoneNote =
    sim.zone === 'therapeutic'
      ? language === 'fa'
        ? spec.titration.therapeuticNoteFa
        : spec.titration.therapeuticNoteEn
      : sim.zone === 'toxic'
        ? language === 'fa'
          ? spec.titration.toxicNoteFa
          : spec.titration.toxicNoteEn
        : language === 'fa'
          ? spec.titration.subtherapeuticNoteFa
          : spec.titration.subtherapeuticNoteEn;

  return (
    <div className="space-y-3 rounded-2xl border border-indigo-400/25 bg-[#060d1c] p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-indigo-100">
          {t(language, 'clinicalPharmacology.pkTitle')}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-bold ${zoneTheme.text}`}
        >
          <span aria-hidden="true">{zoneTheme.prefix}</span>
          <span>
            {t(language, `clinicalPharmacology.zoneLabel.${sim.zone}`)}
          </span>
        </span>
      </div>

      <svg
        viewBox="0 0 520 150"
        role="img"
        aria-label={t(language, 'clinicalPharmacology.pkTitle')}
        className="block h-36 w-full sm:h-40"
      >
        {/* Toxic band (72% - 100%) */}
        <rect
          x={plotLeft}
          y={plotTop}
          width={plotW}
          height={toxicBottomY - plotTop}
          fill="#f43f5e"
          fillOpacity="0.14"
        />
        {/* Therapeutic window band (38% - 72%) */}
        <rect
          x={plotLeft}
          y={toxicBottomY}
          width={plotW}
          height={therapeuticBottomY - toxicBottomY}
          fill="#10b981"
          fillOpacity="0.18"
        />
        {/* Sub-therapeutic band (0% - 38%) */}
        <rect
          x={plotLeft}
          y={therapeuticBottomY}
          width={plotW}
          height={plotBottom - therapeuticBottomY}
          fill="#0ea5e9"
          fillOpacity="0.08"
        />

        {/* Band threshold lines */}
        <line
          x1={plotLeft}
          y1={toxicBottomY}
          x2={plotRight}
          y2={toxicBottomY}
          stroke="#fb7185"
          strokeOpacity="0.65"
          strokeDasharray="5 4"
          strokeWidth="1.2"
        />
        <line
          x1={plotLeft}
          y1={therapeuticBottomY}
          x2={plotRight}
          y2={therapeuticBottomY}
          stroke="#34d399"
          strokeOpacity="0.65"
          strokeDasharray="5 4"
          strokeWidth="1.2"
        />
        {/* Axes */}
        <line
          x1={plotLeft}
          y1={plotTop}
          x2={plotLeft}
          y2={plotBottom}
          stroke="#334155"
          strokeWidth="1.2"
        />
        <line
          x1={plotLeft}
          y1={plotBottom}
          x2={plotRight}
          y2={plotBottom}
          stroke="#334155"
          strokeWidth="1.2"
        />

        {/* Shaded PK area + live concentration polyline */}
        <path d={areaD} fill={zoneTheme.stroke} fillOpacity="0.16" />
        <path
          d={pathD}
          fill="none"
          stroke={zoneTheme.stroke}
          strokeWidth="2.6"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Peak concentration indicator */}
        <circle
          cx={peakX}
          cy={peakY}
          r="5"
          fill={zoneTheme.dot}
          stroke="#060d1c"
          strokeWidth="2"
        />

        {/* Band right-edge labels (LTR monospace inside SVG) */}
        <g fontSize="9.5" fontFamily="monospace" fontWeight="600">
          <text x={plotLeft + 6} y={plotTop + 12} fill="#fda4af">
            ▲ TOXIC
          </text>
          <text x={plotLeft + 6} y={toxicBottomY + 14} fill="#6ee7b7">
            ● THERAPEUTIC WINDOW
          </text>
          <text x={plotLeft + 6} y={therapeuticBottomY + 14} fill="#7dd3fc">
            ▼ SUB-THERAPEUTIC
          </text>
        </g>

        {/* Y-axis ticks */}
        <g fontSize="9.5" fontFamily="monospace" fill="#94a3b8" textAnchor="end">
          <text x={plotLeft - 5} y={plotTop + 4}>
            100
          </text>
          <text x={plotLeft - 5} y={toxicBottomY + 3}>
            72
          </text>
          <text x={plotLeft - 5} y={therapeuticBottomY + 3}>
            38
          </text>
          <text x={plotLeft - 5} y={plotBottom + 3}>
            0
          </text>
        </g>

        {/* X-axis hour labels */}
        <g fontSize="9.5" fontFamily="monospace" fill="#94a3b8" textAnchor="middle">
          {[0, 3, 6, 9, 12].map((hr) => (
            <text
              key={hr}
              x={plotLeft + (hr / 12) * plotW}
              y={plotBottom + 15}
            >
              {hr}h
            </text>
          ))}
        </g>
      </svg>

      {/* Live Tabular PK Metrics Strip */}
      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
          <div className="text-[10.5px] text-slate-400">
            {t(language, 'clinicalPharmacology.peakCmax')}
          </div>
          <div
            dir="ltr"
            className={`mt-0.5 font-mono text-sm font-extrabold tabular-nums ${zoneTheme.text}`}
          >
            {sim.peakConcentrationPct}%
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
          <div className="text-[10.5px] text-slate-400">
            {t(language, 'clinicalPharmacology.troughLevel')}
          </div>
          <div
            dir="ltr"
            className="mt-0.5 font-mono text-sm font-extrabold tabular-nums text-slate-100"
          >
            {sim.troughConcentrationPct}%
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
          <div className="text-[10.5px] text-slate-400">
            {t(language, 'clinicalPharmacology.halfLife')}
          </div>
          <div
            dir="ltr"
            className="mt-0.5 font-mono text-sm font-extrabold tabular-nums text-indigo-200"
          >
            {spec.titration.halfLifeHours}h
          </div>
        </div>
      </div>

      {/* Live Dual-Coded Zone Interpretation */}
      <div
        className={`rounded-xl border px-3 py-2 text-xs leading-relaxed ${zoneTheme.border} text-slate-100`}
      >
        {zoneNote}
      </div>
    </div>
  );
}

export function ClinicalPharmacologyModal() {
  const isOpen = useGameStore((state) => state.isClinicalPharmacologyOpen);
  const language = useGameStore((state) => state.language);
  const screen = useGameStore((state) => state.screen);
  const pharmacology = useGameStore((state) => state.clinicalPharmacology);

  const setClinicalPharmacologyOpen = useGameStore(
    (state) => state.setClinicalPharmacologyOpen,
  );
  const openClinicalPharmacologyCase = useGameStore(
    (state) => state.openClinicalPharmacologyCase,
  );
  const submitClinicalPharmacologyAudit = useGameStore(
    (state) => state.submitClinicalPharmacologyAudit,
  );
  const submitClinicalPharmacologyMechanism = useGameStore(
    (state) => state.submitClinicalPharmacologyMechanism,
  );
  const setClinicalPharmacologyDose = useGameStore(
    (state) => state.setClinicalPharmacologyDose,
  );
  const selectClinicalPharmacologyMonitoring = useGameStore(
    (state) => state.selectClinicalPharmacologyMonitoring,
  );
  const submitClinicalPharmacologyPrescription = useGameStore(
    (state) => state.submitClinicalPharmacologyPrescription,
  );
  const tickClinicalPharmacology = useGameStore(
    (state) => state.tickClinicalPharmacology,
  );
  const returnToClinicalPharmacologyHub = useGameStore(
    (state) => state.returnToClinicalPharmacologyHub,
  );
  const openClinicalPharmacologyComplete = useGameStore(
    (state) => state.openClinicalPharmacologyComplete,
  );
  const resetClinicalPharmacology = useGameStore(
    (state) => state.resetClinicalPharmacology,
  );
  const setScreen = useGameStore((state) => state.setScreen);
  const requestCameraFocus = useGameStore((state) => state.requestCameraFocus);

  const [filterCategory, setFilterCategory] =
    useState<PharmacologyFilterCategory>('all');

  const isCaseTicking =
    isOpen &&
    pharmacology.view === 'case_active' &&
    pharmacology.activeRun !== null;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setClinicalPharmacologyOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, setClinicalPharmacologyOpen]);

  useEffect(() => {
    if (!isCaseTicking) return;

    const intervalId = window.setInterval(() => {
      tickClinicalPharmacology(1);
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isCaseTicking, pharmacology.activeCaseId, tickClinicalPharmacology]);

  if (!isOpen) {
    return null;
  }

  const dir = LANGUAGE_META[language].dir;
  const ForwardIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;
  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;
  const summary = computeClinicalPharmacologySummary(pharmacology);
  const rankTheme = RANK_THEME[summary.rank];

  const activeSpec = pharmacology.activeCaseId
    ? getPharmacologyCaseSpec(pharmacology.activeCaseId)
    : null;
  const activeRun = pharmacology.activeRun;
  const lastResult = pharmacology.lastResult;
  const debriefSpec = lastResult
    ? getPharmacologyCaseSpec(lastResult.caseId)
    : activeSpec;

  const filteredCases =
    filterCategory === 'all'
      ? PHARMACOLOGY_CASE_LIST
      : PHARMACOLOGY_CASE_LIST.filter(
          (item) => item.category === filterCategory,
        );

  const nextOpenCase =
    PHARMACOLOGY_CASE_LIST.find(
      (item) => !pharmacology.caseResults[item.id],
    ) ?? null;

  const handleClose = () => {
    setClinicalPharmacologyOpen(false);
  };

  const handleInspectOrganIn3D = () => {
    if (!debriefSpec) return;
    setClinicalPharmacologyOpen(false);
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
      aria-labelledby="clinical-pharmacology-title"
      onClick={handleClose}
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#050a14]/85 p-[max(0.75rem,env(safe-area-inset-top,0px))] pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] backdrop-blur-sm select-none"
    >
      <section
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[min(92dvh,850px)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-indigo-400/30 bg-[#0a1224] text-slate-100 shadow-[0_24px_64px_rgba(2,6,23,0.92)]"
      >
        {/* Sticky Modal Header */}
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-white/10 bg-[#0a1224] px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-400/35 bg-indigo-500/15 text-indigo-200">
              <Pill className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="clinical-pharmacology-title"
                className="text-base font-bold tracking-tight text-slate-50 [text-wrap:balance] sm:text-lg"
              >
                {t(language, 'clinicalPharmacology.title')}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {t(language, 'clinicalPharmacology.subtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label={t(language, 'clinicalPharmacology.close')}
            title={t(language, 'clinicalPharmacology.close')}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 transition-colors duration-150 hover:border-indigo-300/45 hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          {/* =============================================================== */}
          {/* VIEW 1: PHARMACOLOGY LAB HUB                                    */}
          {/* =============================================================== */}
          {pharmacology.view === 'hub' && (
            <div className="space-y-5">
              {/* 4-Column KPI Strip */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] font-medium text-slate-400">
                    {t(language, 'clinicalPharmacology.casesCompleted')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-indigo-200"
                  >
                    {summary.completedCount}/{summary.totalCases}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] font-medium text-slate-400">
                    {t(language, 'clinicalPharmacology.totalStars')}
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
                    {t(language, 'clinicalPharmacology.avgSafety')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-emerald-200"
                  >
                    {summary.completedCount > 0
                      ? `${summary.averageSafetyAccuracy}%`
                      : '—'}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] font-medium text-slate-400">
                    {t(language, 'clinicalPharmacology.currentRank')}
                  </div>
                  <div
                    className={`mt-1 truncate text-sm font-bold ${rankTheme.accent}`}
                  >
                    {t(
                      language,
                      `clinicalPharmacology.rank.${summary.rank}.title`,
                    )}
                  </div>
                </div>
              </div>

              {/* Overall Lab Progress Bar */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400">
                  <span>{t(language, 'clinicalPharmacology.labProgress')}</span>
                  <span
                    dir="ltr"
                    className="font-mono tabular-nums text-slate-200"
                  >
                    {summary.completedCount} / {summary.totalCases}
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={t(language, 'clinicalPharmacology.labProgress')}
                  aria-valuemin={0}
                  aria-valuemax={summary.totalCases}
                  aria-valuenow={summary.completedCount}
                  className="h-1.5 overflow-hidden rounded-full bg-white/10"
                >
                  <div
                    className="h-full rounded-full bg-indigo-400 transition-[width] duration-300"
                    style={{
                      width: `${(summary.completedCount / summary.totalCases) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Training Note */}
              <div className="flex items-start gap-2.5 rounded-xl border border-indigo-300/20 bg-indigo-400/[0.06] px-3.5 py-2.5 text-xs leading-relaxed text-indigo-100/90">
                <SlidersHorizontal
                  className="mt-0.5 h-4 w-4 shrink-0 text-indigo-300"
                  aria-hidden="true"
                />
                <p>{t(language, 'clinicalPharmacology.trainingNote')}</p>
              </div>

              {/* Interactive Filter Controls */}
              <div
                role="tablist"
                aria-label={t(language, 'clinicalPharmacology.title')}
                className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-slate-950/60 p-1"
              >
                {(
                  [
                    'all',
                    'cardio_renal',
                    'acute_therapeutic',
                    'hepatic_metabolic',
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
                      className={`min-h-[38px] flex-1 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-400 ${
                        isActive
                          ? 'bg-indigo-500/20 text-indigo-100 ring-1 ring-inset ring-indigo-400/45'
                          : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
                      }`}
                    >
                      {t(language, `clinicalPharmacology.filter.${category}`)}
                    </button>
                  );
                })}
              </div>

              {/* Patient Medication Charts List */}
              <ol className="divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
                {filteredCases.map((item) => {
                  const best = pharmacology.caseResults[item.id];
                  const isDone = Boolean(best);

                  return (
                    <li
                      key={item.id}
                      className="flex flex-col gap-3 px-4 py-3.5 transition-colors hover:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <div
                          className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border font-mono text-xs font-extrabold tabular-nums ${
                            isDone
                              ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
                              : 'border-indigo-400/40 bg-indigo-500/15 text-indigo-100'
                          }`}
                        >
                          {isDone ? (
                            <CheckCircle2
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                          ) : (
                            <span>0{item.index + 1}</span>
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-400">
                            <span
                              dir="ltr"
                              className="font-mono font-semibold text-slate-300"
                            >
                              {item.code}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {language === 'fa'
                                ? item.subtitleFa
                                : item.subtitleEn}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                isDone
                                  ? 'font-semibold text-emerald-300'
                                  : 'font-semibold text-indigo-300'
                              }
                            >
                              {isDone
                                ? t(
                                    language,
                                    'clinicalPharmacology.status.completed',
                                  )
                                : t(
                                    language,
                                    'clinicalPharmacology.status.open',
                                  )}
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
                          onClick={() => openClinicalPharmacologyCase(item.id)}
                          className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-4 py-2 text-xs font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 active:scale-95 ${
                            isDone
                              ? 'border-white/15 bg-white/[0.05] text-slate-100 hover:border-indigo-300/50 hover:bg-white/[0.1]'
                              : 'border-indigo-400/60 bg-indigo-500/20 text-indigo-50 hover:border-indigo-300 hover:bg-indigo-500/30'
                          }`}
                        >
                          {isDone ? (
                            <RotateCcw
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <Play
                              className="h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span>
                            {isDone
                              ? t(language, 'clinicalPharmacology.retryCase')
                              : t(language, 'clinicalPharmacology.startCase')}
                          </span>
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ol>

              {/* Hub Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-4">
                {summary.completedCount > 0 ? (
                  <button
                    type="button"
                    onClick={resetClinicalPharmacology}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-rose-300/45 hover:bg-rose-500/10 hover:text-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
                  >
                    <RotateCcw
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{t(language, 'clinicalPharmacology.resetLab')}</span>
                  </button>
                ) : (
                  <div />
                )}

                {summary.isComplete ? (
                  <button
                    type="button"
                    onClick={openClinicalPharmacologyComplete}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-amber-300/60 bg-amber-400/20 px-5 py-2 text-xs font-bold text-amber-100 transition-colors hover:border-amber-200 hover:bg-amber-400/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:scale-95"
                  >
                    <Trophy
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      {t(language, 'clinicalPharmacology.viewTranscript')}
                    </span>
                    <ForwardIcon
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                ) : nextOpenCase ? (
                  <button
                    type="button"
                    onClick={() => openClinicalPharmacologyCase(nextOpenCase.id)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-indigo-400/65 bg-indigo-500/20 px-5 py-2 text-xs font-bold text-indigo-50 transition-colors hover:border-indigo-300 hover:bg-indigo-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 active:scale-95"
                  >
                    <Play
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      {t(language, 'clinicalPharmacology.startCase')} (
                      {nextOpenCase.code})
                    </span>
                  </button>
                ) : null}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 2: ACTIVE PRESCRIBING WORKUP (AUDIT -> MECHANISM -> DOSE)  */}
          {/* =============================================================== */}
          {pharmacology.view === 'case_active' && activeSpec && activeRun && (
            <div className="space-y-5">
              {/* Case Header & Timer */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-indigo-300">
                    <span dir="ltr" className="font-mono">
                      {activeSpec.code}
                    </span>
                    <span aria-hidden="true" className="mx-1.5 text-slate-500">
                      ·
                    </span>
                    <span>
                      {t(
                        language,
                        `clinicalPharmacology.step.${activeRun.step}`,
                      )}
                    </span>
                  </p>
                  <h3 className="mt-1 text-base font-bold text-slate-50 sm:text-lg">
                    {language === 'fa'
                      ? activeSpec.titleFa
                      : activeSpec.titleEn}
                  </h3>
                </div>

                <div
                  dir="ltr"
                  className="flex shrink-0 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 font-mono text-xs font-bold tabular-nums text-slate-100"
                >
                  <Clock3
                    className="h-3.5 w-3.5 text-indigo-300"
                    aria-hidden="true"
                  />
                  <span>{formatDuration(activeRun.elapsedSeconds)}</span>
                </div>
              </div>

              {/* 3-Step Progression Indicator (clean horizontal bars) */}
              <div className="grid grid-cols-3 gap-2">
                {(['audit', 'mechanism', 'titration'] as const).map(
                  (stepId, idx) => {
                    const stepIndex =
                      activeRun.step === 'audit'
                        ? 0
                        : activeRun.step === 'mechanism'
                          ? 1
                          : 2;
                    const isCurrent = idx === stepIndex;
                    const isCompleted = idx < stepIndex;
                    return (
                      <div
                        key={stepId}
                        className={`rounded-xl border px-3 py-2 text-[11px] font-semibold ${
                          isCompleted
                            ? 'border-emerald-400/35 bg-emerald-500/[0.08] text-emerald-200'
                            : isCurrent
                              ? 'border-indigo-400/50 bg-indigo-500/15 text-indigo-100'
                              : 'border-white/10 bg-white/[0.02] text-slate-500'
                        }`}
                      >
                        <span className="block truncate">
                          {t(language, `clinicalPharmacology.step.${stepId}`)}
                        </span>
                      </div>
                    );
                  },
                )}
              </div>

              {/* Patient Chart, Organ Metrics, Allergies & Active Medications */}
              <div className="space-y-3.5 rounded-2xl border border-white/10 bg-white/[0.025] p-4">
                <div className="text-xs font-semibold text-slate-400">
                  {t(language, 'clinicalPharmacology.patientSummary')}
                </div>
                <p className="text-sm leading-relaxed text-slate-100">
                  {language === 'fa'
                    ? activeSpec.clinicalSummaryFa
                    : activeSpec.clinicalSummaryEn}
                </p>

                {/* Allergy Note */}
                <div className="flex items-start gap-2 rounded-xl border border-amber-400/25 bg-amber-500/[0.06] px-3 py-2 text-xs text-amber-100">
                  <ShieldAlert
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
                    aria-hidden="true"
                  />
                  <div>
                    <span className="font-semibold text-amber-200">
                      {t(language, 'clinicalPharmacology.allergyLabel')}:{' '}
                    </span>
                    <span>
                      {language === 'fa'
                        ? activeSpec.allergyNoteFa
                        : activeSpec.allergyNoteEn}
                    </span>
                  </div>
                </div>

                {/* Organ Function Metrics Grid */}
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {activeSpec.organMetrics.map((metric) => {
                    const style = getMetricClasses(metric.status);
                    return (
                      <div
                        key={metric.id}
                        className={`rounded-xl border px-3 py-2 ${style.border}`}
                      >
                        <div className="flex items-center justify-between gap-1 text-[10.5px] text-slate-400">
                          <span className="truncate">
                            {language === 'fa'
                              ? metric.labelFa
                              : metric.labelEn}
                          </span>
                          <span className={`shrink-0 font-semibold ${style.text}`}>
                            {t(
                              language,
                              `clinicalPharmacology.metricStatus.${metric.status}`,
                            )}
                          </span>
                        </div>
                        <div
                          dir="ltr"
                          className="mt-1 flex items-baseline gap-1 font-mono tabular-nums"
                        >
                          <span className="text-sm font-extrabold text-slate-50">
                            {metric.value}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {metric.unit}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Active Medications List */}
                <div className="border-t border-white/[0.08] pt-3">
                  <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                    <Activity
                      className="h-3.5 w-3.5 text-indigo-300"
                      aria-hidden="true"
                    />
                    <span>
                      {t(language, 'clinicalPharmacology.activeMedsTitle')}
                    </span>
                  </div>
                  <ul className="divide-y divide-white/[0.07] overflow-hidden rounded-xl border border-white/10">
                    {activeSpec.currentMedications.map((med) => {
                      const medStyle = getMedFlagClasses(med.flag);
                      return (
                        <li
                          key={med.id}
                          className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs ${medStyle.rowBorder}`}
                        >
                          <div className="min-w-0">
                            <span className="font-bold text-slate-100">
                              {language === 'fa' ? med.nameFa : med.nameEn}
                            </span>
                            <span
                              aria-hidden="true"
                              className="mx-1.5 text-slate-600"
                            >
                              ·
                            </span>
                            <span className="text-slate-300">
                              {language === 'fa' ? med.doseFa : med.doseEn}
                            </span>
                          </div>
                          <span
                            className={`shrink-0 text-[11px] font-semibold ${medStyle.text}`}
                          >
                            {t(
                              language,
                              `clinicalPharmacology.medFlag.${med.flag}`,
                            )}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              {/* Clinical Feedback Banner */}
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

              {/* STEP 1: INTERACTION & CONTRAINDICATION AUDIT */}
              {activeRun.step === 'audit' && (
                <div className="space-y-3 border-t border-white/10 pt-4">
                  <h4 className="text-sm font-bold text-slate-50">
                    {language === 'fa'
                      ? activeSpec.auditPromptFa
                      : activeSpec.auditPromptEn}
                  </h4>
                  <div className="grid gap-2.5">
                    {activeSpec.auditOptions.map((option) => {
                      const alreadyTriedWrong =
                        !option.isCorrect &&
                        activeRun.attemptedAuditIds.includes(option.id);

                      return (
                        <button
                          key={option.id}
                          type="button"
                          disabled={alreadyTriedWrong}
                          onClick={() =>
                            submitClinicalPharmacologyAudit(option.id)
                          }
                          className={`flex min-h-[48px] items-center justify-start rounded-xl border px-4 py-3 text-start text-xs font-semibold leading-relaxed transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 ${
                            alreadyTriedWrong
                              ? 'cursor-not-allowed border-rose-400/25 bg-rose-950/20 text-slate-500 line-through'
                              : 'border-white/15 bg-slate-900/80 text-slate-100 hover:border-indigo-300/60 hover:bg-indigo-500/15 active:scale-[0.99]'
                          }`}
                        >
                          {language === 'fa' ? option.labelFa : option.labelEn}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 2: TARGET MECHANISM & SAFE DRUG SELECTION */}
              {activeRun.step === 'mechanism' && (
                <div className="space-y-3 border-t border-indigo-400/25 pt-4">
                  <h4 className="text-sm font-bold text-indigo-100">
                    {language === 'fa'
                      ? activeSpec.mechanismPromptFa
                      : activeSpec.mechanismPromptEn}
                  </h4>
                  <div className="grid gap-2.5">
                    {activeSpec.mechanismOptions.map((option) => {
                      const alreadyTriedWrong =
                        !option.isCorrect &&
                        activeRun.attemptedMechanismIds.includes(option.id);

                      return (
                        <button
                          key={option.id}
                          type="button"
                          disabled={alreadyTriedWrong}
                          onClick={() =>
                            submitClinicalPharmacologyMechanism(option.id)
                          }
                          className={`flex min-h-[48px] items-center justify-start rounded-xl border px-4 py-3 text-start text-xs font-semibold leading-relaxed transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 ${
                            alreadyTriedWrong
                              ? 'cursor-not-allowed border-rose-400/25 bg-rose-950/20 text-slate-500 line-through'
                              : 'border-white/15 bg-slate-900/80 text-slate-100 hover:border-indigo-300/60 hover:bg-indigo-500/15 active:scale-[0.99]'
                          }`}
                        >
                          {language === 'fa' ? option.labelFa : option.labelEn}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 3: INTERACTIVE PK DOSE TITRATION + SAFETY MONITORING */}
              {activeRun.step === 'titration' && (
                <div className="space-y-4 border-t border-emerald-400/25 pt-4">
                  {/* Live Procedural SVG Pharmacokinetic Window Chart */}
                  <PharmacokineticWindowChart
                    spec={activeSpec}
                    selectedDose={activeRun.selectedDose}
                    language={language}
                  />

                  {/* Interactive Dose Slider & Precision Stepper */}
                  <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <label
                          htmlFor="pharmacology-dose-slider"
                          className="block text-xs font-bold text-slate-100"
                        >
                          {language === 'fa'
                            ? activeSpec.titration.drugNameFa
                            : activeSpec.titration.drugNameEn}
                        </label>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          {t(
                            language,
                            'clinicalPharmacology.targetEffectLabel',
                          )}
                          :{' '}
                          {language === 'fa'
                            ? activeSpec.titration.targetEffectFa
                            : activeSpec.titration.targetEffectEn}
                        </p>
                      </div>
                      <div
                        dir="ltr"
                        className="font-mono text-base font-extrabold tabular-nums text-indigo-200"
                      >
                        {activeRun.selectedDose} {activeSpec.titration.unit}
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5" dir="ltr">
                      <button
                        type="button"
                        onClick={() =>
                          setClinicalPharmacologyDose(
                            activeRun.selectedDose - activeSpec.titration.step,
                          )
                        }
                        aria-label="-"
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-slate-900/90 text-slate-200 transition-colors hover:border-indigo-300/60 hover:bg-indigo-500/15 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>

                      <div className="flex-1">
                        <input
                          id="pharmacology-dose-slider"
                          type="range"
                          min={activeSpec.titration.min}
                          max={activeSpec.titration.max}
                          step={activeSpec.titration.step}
                          value={activeRun.selectedDose}
                          onChange={(event) =>
                            setClinicalPharmacologyDose(
                              Number(event.target.value),
                            )
                          }
                          aria-label={t(
                            language,
                            'clinicalPharmacology.doseSliderLabel',
                          )}
                          className="h-2.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-indigo-400"
                        />
                        <div className="mt-1.5 flex items-center justify-between font-mono text-[10.5px] tabular-nums text-slate-400">
                          <span>
                            {activeSpec.titration.min}{' '}
                            {activeSpec.titration.unit}
                          </span>
                          <span>
                            {activeSpec.titration.max}{' '}
                            {activeSpec.titration.unit}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setClinicalPharmacologyDose(
                            activeRun.selectedDose + activeSpec.titration.step,
                          )
                        }
                        aria-label="+"
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-slate-900/90 text-slate-200 transition-colors hover:border-indigo-300/60 hover:bg-indigo-500/15 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {/* Safety Monitoring Selection */}
                  <div className="space-y-2.5">
                    <h4 className="text-sm font-bold text-slate-100">
                      {language === 'fa'
                        ? activeSpec.monitoringPromptFa
                        : activeSpec.monitoringPromptEn}
                    </h4>
                    <div
                      role="radiogroup"
                      aria-label={
                        language === 'fa'
                          ? activeSpec.monitoringPromptFa
                          : activeSpec.monitoringPromptEn
                      }
                      className="grid gap-2"
                    >
                      {activeSpec.monitoringOptions.map((option) => {
                        const isSelected =
                          activeRun.selectedMonitoringId === option.id;
                        const alreadyTriedWrong =
                          !option.isCorrect &&
                          activeRun.attemptedMonitoringIds.includes(option.id);

                        return (
                          <button
                            key={option.id}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            disabled={alreadyTriedWrong}
                            onClick={() =>
                              selectClinicalPharmacologyMonitoring(option.id)
                            }
                            className={`flex min-h-[46px] items-center justify-start rounded-xl border px-4 py-2.5 text-start text-xs font-semibold leading-relaxed transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 ${
                              alreadyTriedWrong
                                ? 'cursor-not-allowed border-rose-400/25 bg-rose-950/20 text-slate-500 line-through'
                                : isSelected
                                  ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-50 ring-1 ring-inset ring-emerald-400/35'
                                  : 'border-white/15 bg-slate-900/80 text-slate-100 hover:border-emerald-300/50 hover:bg-emerald-500/10'
                            }`}
                          >
                            {language === 'fa'
                              ? option.labelFa
                              : option.labelEn}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Primary Sign Order CTA */}
                  <button
                    type="button"
                    onClick={submitClinicalPharmacologyPrescription}
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-emerald-400/65 bg-emerald-500/20 px-5 py-2.5 text-sm font-bold text-emerald-50 transition-colors hover:border-emerald-300 hover:bg-emerald-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 active:scale-[0.99]"
                  >
                    <ClipboardCheck
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      {t(language, 'clinicalPharmacology.signOrderBtn')}
                    </span>
                  </button>
                </div>
              )}

              {/* Active Case Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-4 text-xs text-slate-400">
                <button
                  type="button"
                  onClick={returnToClinicalPharmacologyHub}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-white/15 bg-white/[0.03] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-indigo-300/50 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                >
                  <BackIcon
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{t(language, 'clinicalPharmacology.backToHub')}</span>
                </button>

                <div className="flex items-center gap-3 font-mono tabular-nums">
                  <span>
                    {t(language, 'clinicalPharmacology.safetyMistakes')}:{' '}
                    <strong className="text-slate-100">
                      {activeRun.safetyMistakes}
                    </strong>
                  </span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span>
                    {t(language, 'clinicalPharmacology.titrationMistakes')}:{' '}
                    <strong className="text-slate-100">
                      {activeRun.titrationMistakes}
                    </strong>
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 3: CASE DEBRIEF & 3D ORGAN INSPECTION                      */}
          {/* =============================================================== */}
          {pharmacology.view === 'case_debrief' && lastResult && debriefSpec && (
            <div className="space-y-5">
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-emerald-400/35 bg-emerald-500/[0.07] px-5 py-6 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-400/45 bg-emerald-500/20 text-emerald-200">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-emerald-300">
                    <span dir="ltr" className="font-mono">
                      {debriefSpec.code}
                    </span>
                    <span aria-hidden="true" className="mx-1.5 text-slate-500">
                      ·
                    </span>
                    <span>
                      {language === 'fa'
                        ? debriefSpec.titleFa
                        : debriefSpec.titleEn}
                    </span>
                  </p>
                  <h3 className="mt-1 text-lg font-extrabold text-slate-50 [text-wrap:balance]">
                    {t(language, 'clinicalPharmacology.debriefTitle')}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {t(language, 'clinicalPharmacology.debriefSubtitle')}
                  </p>
                </div>
                <StarStrip earned={lastResult.stars} size="lg" />
              </div>

              {/* 4-Column Result KPI Strip */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalPharmacology.caseScore')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-amber-300"
                  >
                    {lastResult.score}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalPharmacology.safetyAccuracy')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-emerald-300"
                  >
                    {lastResult.safetyAccuracyPercent}%
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalPharmacology.dosePrecision')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-indigo-200"
                  >
                    {lastResult.dosePrecisionPercent}%
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalPharmacology.finalDoseLabel')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-base font-extrabold tabular-nums text-slate-100"
                  >
                    {lastResult.finalDose} {debriefSpec.titration.unit}
                  </div>
                </div>
              </div>

              {/* Pharmacology Pearl */}
              <div className="rounded-2xl border border-indigo-400/25 bg-indigo-500/[0.07] p-4">
                <div className="text-xs font-bold text-indigo-200">
                  {t(language, 'clinicalPharmacology.clinicalPearl')}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                  {language === 'fa' ? debriefSpec.pearlFa : debriefSpec.pearlEn}
                </p>
              </div>

              {/* Direct 3D Organ Inspection Button */}
              <button
                type="button"
                onClick={handleInspectOrganIn3D}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-cyan-400/50 bg-cyan-500/15 px-4 py-2.5 text-xs font-bold text-cyan-100 transition-colors hover:border-cyan-300 hover:bg-cyan-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 active:scale-[0.99]"
              >
                <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {t(language, 'clinicalPharmacology.inspectOrgan3d')}
                </span>
              </button>

              {/* Debrief Navigation Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={returnToClinicalPharmacologyHub}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-indigo-300/50 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
                >
                  <BackIcon
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{t(language, 'clinicalPharmacology.backToHub')}</span>
                </button>

                {summary.isComplete ? (
                  <button
                    type="button"
                    onClick={openClinicalPharmacologyComplete}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-amber-300/60 bg-amber-400/20 px-5 py-2 text-xs font-bold text-amber-100 transition-colors hover:border-amber-200 hover:bg-amber-400/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:scale-95"
                  >
                    <Trophy
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      {t(language, 'clinicalPharmacology.viewTranscript')}
                    </span>
                    <ForwardIcon
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                ) : nextOpenCase ? (
                  <button
                    type="button"
                    onClick={() => openClinicalPharmacologyCase(nextOpenCase.id)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-indigo-400/65 bg-indigo-500/20 px-5 py-2 text-xs font-bold text-indigo-50 transition-colors hover:border-indigo-300 hover:bg-indigo-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 active:scale-95"
                  >
                    <span>
                      {t(language, 'clinicalPharmacology.nextCase')} (
                      {nextOpenCase.code})
                    </span>
                    <ForwardIcon
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                ) : null}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 4: COMPLETE CLINICAL PHARMACOLOGY TRANSCRIPT               */}
          {/* =============================================================== */}
          {pharmacology.view === 'lab_complete' && (
            <div className="space-y-5">
              <div
                className={`flex flex-col items-center gap-3 rounded-2xl border px-5 py-6 text-center ${rankTheme.border} ${rankTheme.surface}`}
              >
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${rankTheme.iconBg}`}
                >
                  <Award className="h-7 w-7" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-slate-50 [text-wrap:balance] sm:text-xl">
                    {t(language, 'clinicalPharmacology.completeTitle')}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {t(language, 'clinicalPharmacology.completeSubtitle')}
                  </p>
                </div>
                <div className={`text-base font-extrabold ${rankTheme.accent}`}>
                  {t(
                    language,
                    `clinicalPharmacology.rank.${summary.rank}.title`,
                  )}
                </div>
                <p className="max-w-lg text-xs leading-relaxed text-slate-300">
                  {t(
                    language,
                    `clinicalPharmacology.rank.${summary.rank}.desc`,
                  )}
                </p>
              </div>

              {/* Transcript KPI Strip */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalPharmacology.totalScore')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-amber-300"
                  >
                    {summary.totalScore}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalPharmacology.totalStars')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-amber-200"
                  >
                    {summary.totalStars}/{summary.maxStars}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalPharmacology.avgSafety')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-emerald-300"
                  >
                    {summary.averageSafetyAccuracy}%
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalPharmacology.dosePrecision')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-indigo-200"
                  >
                    {summary.averageDosePrecision}%
                  </div>
                </div>
              </div>

              {/* Case-by-case breakdown */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-300">
                  {t(language, 'clinicalPharmacology.caseBreakdown')}
                </h4>
                <ol className="divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
                  {PHARMACOLOGY_CASE_LIST.map((item) => {
                    const res = pharmacology.caseResults[item.id];
                    return (
                      <li
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs"
                      >
                        <div className="min-w-0">
                          <span
                            dir="ltr"
                            className="font-mono font-semibold text-indigo-300"
                          >
                            {item.code}
                          </span>
                          <span
                            aria-hidden="true"
                            className="mx-1.5 text-slate-600"
                          >
                            ·
                          </span>
                          <span className="font-bold text-slate-100">
                            {language === 'fa' ? item.titleFa : item.titleEn}
                          </span>
                          {res && (
                            <div
                              dir="ltr"
                              className="mt-0.5 font-mono text-[11px] tabular-nums text-slate-400"
                            >
                              {res.finalDose} {item.titration.unit} ·{' '}
                              {res.safetyAccuracyPercent}% · {res.score} pts
                            </div>
                          )}
                        </div>
                        {res ? <StarStrip earned={res.stars} size="sm" /> : null}
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Transcript Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={resetClinicalPharmacology}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-rose-300/45 hover:bg-rose-500/10 hover:text-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
                >
                  <RotateCcw
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{t(language, 'clinicalPharmacology.resetLab')}</span>
                </button>

                <button
                  type="button"
                  onClick={returnToClinicalPharmacologyHub}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-indigo-400/65 bg-indigo-500/20 px-5 py-2 text-xs font-bold text-indigo-50 transition-colors hover:border-indigo-300 hover:bg-indigo-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 active:scale-95"
                >
                  <BackIcon
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{t(language, 'clinicalPharmacology.backToHub')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default ClinicalPharmacologyModal;
