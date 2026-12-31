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
  Gauge,
  Info,
  Minus,
  Play,
  Plus,
  RotateCcw,
  Star,
  Trophy,
  Wind,
  X,
} from 'lucide-react';
import { useGameStore } from '../../core/gameStore';
import {
  ICU_ABG_CASE_LIST,
  type AbgLabValue,
  type IcuAbgCaseSpec,
  type IcuAbgFilterCategory,
  type IcuAbgRank,
  type OxygenationZone,
  type StabilizationZone,
  computeClinicalIcuAbgSummary,
  getIcuAbgCaseSpec,
  simulateAbgVentilation,
} from '../../gameplay/clinicalIcuAbg';
import { LANGUAGE_META, t } from '../../i18n/translations';

const RANK_THEME: Record<
  IcuAbgRank,
  {
    border: string;
    surface: string;
    accent: string;
    iconBg: string;
  }
> = {
  icu_intern: {
    border: 'border-slate-400/35',
    surface: 'bg-slate-800/35',
    accent: 'text-slate-200',
    iconBg: 'border-slate-400/40 bg-slate-500/15 text-slate-200',
  },
  respiratory_fellow: {
    border: 'border-sky-400/45',
    surface: 'bg-sky-950/35',
    accent: 'text-sky-200',
    iconBg: 'border-sky-400/45 bg-sky-500/15 text-sky-200',
  },
  critical_care_specialist: {
    border: 'border-emerald-400/50',
    surface: 'bg-emerald-950/30',
    accent: 'text-emerald-200',
    iconBg: 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200',
  },
  chief_intensivist: {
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

function getAbgStatusClasses(status: AbgLabValue['status']): {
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

function getPhZoneStyle(zone: StabilizationZone): {
  stroke: string;
  text: string;
  border: string;
  glyph: string;
} {
  switch (zone) {
    case 'balanced':
      return {
        stroke: '#34d399',
        text: 'text-emerald-300',
        border: 'border-emerald-400/35 bg-emerald-500/[0.08]',
        glyph: '●',
      };
    case 'alkalemic':
      return {
        stroke: '#fbbf24',
        text: 'text-amber-300',
        border: 'border-amber-400/40 bg-amber-500/[0.08]',
        glyph: '▲',
      };
    default:
      return {
        stroke: '#fb7185',
        text: 'text-rose-300',
        border: 'border-rose-400/40 bg-rose-500/[0.09]',
        glyph: '▼',
      };
  }
}

function getO2ZoneStyle(zone: OxygenationZone): {
  text: string;
  glyph: string;
} {
  switch (zone) {
    case 'target':
      return { text: 'text-emerald-300', glyph: '●' };
    case 'hazard':
      return { text: 'text-amber-300', glyph: '▲' };
    default:
      return { text: 'text-rose-300', glyph: '▼' };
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

function LiveCapnographyAndAcidBaseMonitor({
  spec,
  selectedRr,
  selectedSecondary,
  language,
}: {
  spec: IcuAbgCaseSpec;
  selectedRr: number;
  selectedSecondary: number;
  language: 'fa' | 'en';
}) {
  const sim = useMemo(
    () => simulateAbgVentilation(spec, selectedRr, selectedSecondary),
    [spec, selectedRr, selectedSecondary],
  );
  const phStyle = getPhZoneStyle(sim.phZone);
  const o2Style = getO2ZoneStyle(sim.oxygenZone);

  // SVG Capnograph coordinates: x in [38, 502], y in [14, 114] (0..80 mmHg ETCO2)
  const plotLeft = 38;
  const plotRight = 502;
  const plotTop = 14;
  const plotBottom = 114;
  const plotW = plotRight - plotLeft;
  const plotH = plotBottom - plotTop;

  const yFromEtco2 = (mmHg: number) =>
    plotBottom - (Math.min(80, Math.max(0, mmHg)) / 80) * plotH;

  const normalHighY = yFromEtco2(45);
  const normalLowY = yFromEtco2(32);

  const pathD = sim.capnographPoints
    .map((pt, idx) => {
      const x = plotLeft + (pt.t / 12) * plotW;
      const y = yFromEtco2(pt.etco2);
      return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  const areaD = `${pathD} L${plotRight.toFixed(1)} ${plotBottom.toFixed(1)} L${plotLeft.toFixed(1)} ${plotBottom.toFixed(1)} Z`;

  // Acid-Base pH linear gauge [7.00 .. 7.70]
  const phToPct = (ph: number) =>
    Math.min(100, Math.max(0, ((ph - 7.0) / 0.7) * 100));
  const targetStartPct = phToPct(spec.titration.targetPhMin);
  const targetEndPct = phToPct(spec.titration.targetPhMax);
  const currentPhPct = phToPct(sim.predictedPh);

  let liveNoteFa = spec.titration.balancedNoteFa;
  let liveNoteEn = spec.titration.balancedNoteEn;
  let noteBorder = 'border-emerald-400/35 bg-emerald-500/[0.08]';

  if (sim.phZone === 'acidemic') {
    liveNoteFa = spec.titration.acidemicNoteFa;
    liveNoteEn = spec.titration.acidemicNoteEn;
    noteBorder = 'border-rose-400/40 bg-rose-500/[0.09]';
  } else if (sim.phZone === 'alkalemic') {
    liveNoteFa = spec.titration.alkalemicNoteFa;
    liveNoteEn = spec.titration.alkalemicNoteEn;
    noteBorder = 'border-amber-400/40 bg-amber-500/[0.09]';
  } else if (sim.oxygenZone === 'hypoxemic') {
    liveNoteFa = spec.titration.hypoxemicNoteFa;
    liveNoteEn = spec.titration.hypoxemicNoteEn;
    noteBorder = 'border-rose-400/40 bg-rose-500/[0.09]';
  } else if (sim.oxygenZone === 'hazard') {
    liveNoteFa = spec.titration.secondaryHazardNoteFa;
    liveNoteEn = spec.titration.secondaryHazardNoteEn;
    noteBorder = 'border-amber-400/40 bg-amber-500/[0.09]';
  }

  return (
    <div className="space-y-3 rounded-2xl border border-sky-400/25 bg-[#060d1c] p-3.5 sm:p-4">
      {/* Header row with dual-coded pH & O2 zone text */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-sky-100">
          {t(language, 'clinicalIcuAbg.monitorTitle')}
        </span>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold">
          <span className={`inline-flex items-center gap-1 ${phStyle.text}`}>
            <span aria-hidden="true">{phStyle.glyph}</span>
            <span>{t(language, `clinicalIcuAbg.phZone.${sim.phZone}`)}</span>
          </span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span className={`inline-flex items-center gap-1 ${o2Style.text}`}>
            <span aria-hidden="true">{o2Style.glyph}</span>
            <span>{t(language, `clinicalIcuAbg.o2Zone.${sim.oxygenZone}`)}</span>
          </span>
        </div>
      </div>

      {/* Procedural SVG 12-second Capnography Waveform */}
      <svg
        viewBox="0 0 520 136"
        role="img"
        aria-label={t(language, 'clinicalIcuAbg.monitorTitle')}
        className="block h-32 w-full sm:h-36"
      >
        {/* Reference normocapnia band (32 - 45 mmHg) */}
        <rect
          x={plotLeft}
          y={normalHighY}
          width={plotW}
          height={normalLowY - normalHighY}
          fill="#10b981"
          fillOpacity="0.14"
        />
        <line
          x1={plotLeft}
          y1={normalHighY}
          x2={plotRight}
          y2={normalHighY}
          stroke="#34d399"
          strokeOpacity="0.55"
          strokeDasharray="4 4"
          strokeWidth="1.1"
        />
        <line
          x1={plotLeft}
          y1={normalLowY}
          x2={plotRight}
          y2={normalLowY}
          stroke="#34d399"
          strokeOpacity="0.45"
          strokeDasharray="4 4"
          strokeWidth="1.1"
        />

        {/* Grid axes */}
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

        {/* Capnogram filled area and crisp trace */}
        <path d={areaD} fill={phStyle.stroke} fillOpacity="0.15" />
        <path
          d={pathD}
          fill="none"
          stroke={phStyle.stroke}
          strokeWidth="2.4"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* In-plot label */}
        <text
          x={plotLeft + 6}
          y={plotTop + 11}
          fontSize="9.5"
          fontFamily="monospace"
          fontWeight="600"
          fill="#7dd3fc"
        >
          ETCO₂ CAPNOGRAPHY (mmHg) · {sim.rr} /min
        </text>

        {/* Y-axis ticks */}
        <g fontSize="9.5" fontFamily="monospace" fill="#94a3b8" textAnchor="end">
          <text x={plotLeft - 5} y={plotTop + 4}>
            80
          </text>
          <text x={plotLeft - 5} y={normalHighY + 3}>
            45
          </text>
          <text x={plotLeft - 5} y={normalLowY + 3}>
            32
          </text>
          <text x={plotLeft - 5} y={plotBottom + 3}>
            0
          </text>
        </g>

        {/* X-axis second ticks */}
        <g fontSize="9.5" fontFamily="monospace" fill="#94a3b8" textAnchor="middle">
          {[0, 3, 6, 9, 12].map((sec) => (
            <text
              key={sec}
              x={plotLeft + (sec / 12) * plotW}
              y={plotBottom + 15}
            >
              {sec}s
            </text>
          ))}
        </g>
      </svg>

      {/* Acid-Base Arterial pH Precision Scale (7.00 -> 7.70) */}
      <div dir="ltr" className="space-y-1.5">
        <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
          <span>pH 7.00 (Acidemic)</span>
          <span className="text-emerald-300">
            Target {spec.titration.targetPhMin.toFixed(2)}–
            {spec.titration.targetPhMax.toFixed(2)}
          </span>
          <span>7.70 (Alkalemic)</span>
        </div>
        <div className="relative h-3 overflow-hidden rounded-full border border-white/10 bg-slate-900">
          <div
            className="absolute inset-y-0 bg-emerald-400/35"
            style={{
              left: `${targetStartPct}%`,
              width: `${Math.max(4, targetEndPct - targetStartPct)}%`,
            }}
          />
          <div
            className="absolute top-0 bottom-0 w-1.5 -translate-x-1/2 rounded-full transition-[left] duration-150"
            style={{
              left: `${currentPhPct}%`,
              backgroundColor: phStyle.stroke,
            }}
          />
        </div>
      </div>

      {/* 4-Column Live Predicted Telemetry Strip */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
          <div className="text-[10.5px] text-slate-400">
            {t(language, 'clinicalIcuAbg.predictedPh')}
          </div>
          <div
            dir="ltr"
            className={`mt-0.5 font-mono text-sm font-extrabold tabular-nums ${phStyle.text}`}
          >
            {sim.predictedPh.toFixed(2)}
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
          <div className="text-[10.5px] text-slate-400">
            {t(language, 'clinicalIcuAbg.predictedPaco2')}
          </div>
          <div
            dir="ltr"
            className="mt-0.5 font-mono text-sm font-extrabold tabular-nums text-slate-100"
          >
            {sim.predictedPaCo2.toFixed(1)}{' '}
            <span className="text-[10px] font-normal text-slate-400">mmHg</span>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
          <div className="text-[10.5px] text-slate-400">
            {t(language, 'clinicalIcuAbg.predictedSpo2')}
          </div>
          <div
            dir="ltr"
            className={`mt-0.5 font-mono text-sm font-extrabold tabular-nums ${o2Style.text}`}
          >
            {sim.predictedSpo2}%
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
          <div className="text-[10.5px] text-slate-400">
            {t(language, 'clinicalIcuAbg.minuteVent')}
          </div>
          <div
            dir="ltr"
            className="mt-0.5 font-mono text-sm font-extrabold tabular-nums text-sky-200"
          >
            {sim.minuteVentilationLMin.toFixed(1)}{' '}
            <span className="text-[10px] font-normal text-slate-400">L/min</span>
          </div>
        </div>
      </div>

      {/* Live Physiologic Interpretation Note */}
      <div
        className={`rounded-xl border px-3 py-2 text-xs leading-relaxed text-slate-100 ${noteBorder}`}
      >
        {language === 'fa' ? liveNoteFa : liveNoteEn}
      </div>
    </div>
  );
}

export function ClinicalIcuAbgModal() {
  const isOpen = useGameStore((state) => state.isClinicalIcuAbgOpen);
  const language = useGameStore((state) => state.language);
  const screen = useGameStore((state) => state.screen);
  const icuAbg = useGameStore((state) => state.clinicalIcuAbg);

  const setClinicalIcuAbgOpen = useGameStore(
    (state) => state.setClinicalIcuAbgOpen,
  );
  const openClinicalIcuAbgCase = useGameStore(
    (state) => state.openClinicalIcuAbgCase,
  );
  const submitClinicalIcuAbgInterpretation = useGameStore(
    (state) => state.submitClinicalIcuAbgInterpretation,
  );
  const submitClinicalIcuAbgStrategy = useGameStore(
    (state) => state.submitClinicalIcuAbgStrategy,
  );
  const setClinicalIcuAbgRr = useGameStore(
    (state) => state.setClinicalIcuAbgRr,
  );
  const setClinicalIcuAbgSecondary = useGameStore(
    (state) => state.setClinicalIcuAbgSecondary,
  );
  const selectClinicalIcuAbgReassessment = useGameStore(
    (state) => state.selectClinicalIcuAbgReassessment,
  );
  const submitClinicalIcuAbgStabilization = useGameStore(
    (state) => state.submitClinicalIcuAbgStabilization,
  );
  const tickClinicalIcuAbg = useGameStore((state) => state.tickClinicalIcuAbg);
  const returnToClinicalIcuAbgHub = useGameStore(
    (state) => state.returnToClinicalIcuAbgHub,
  );
  const openClinicalIcuAbgComplete = useGameStore(
    (state) => state.openClinicalIcuAbgComplete,
  );
  const resetClinicalIcuAbg = useGameStore(
    (state) => state.resetClinicalIcuAbg,
  );
  const setScreen = useGameStore((state) => state.setScreen);
  const requestCameraFocus = useGameStore((state) => state.requestCameraFocus);

  const [filterCategory, setFilterCategory] =
    useState<IcuAbgFilterCategory>('all');

  const isCaseTicking =
    isOpen && icuAbg.view === 'case_active' && icuAbg.activeRun !== null;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setClinicalIcuAbgOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, setClinicalIcuAbgOpen]);

  useEffect(() => {
    if (!isCaseTicking) return;

    const intervalId = window.setInterval(() => {
      tickClinicalIcuAbg(1);
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isCaseTicking, icuAbg.activeCaseId, tickClinicalIcuAbg]);

  if (!isOpen) {
    return null;
  }

  const dir = LANGUAGE_META[language].dir;
  const ForwardIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;
  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;
  const summary = computeClinicalIcuAbgSummary(icuAbg);
  const rankTheme = RANK_THEME[summary.rank];

  const activeSpec = icuAbg.activeCaseId
    ? getIcuAbgCaseSpec(icuAbg.activeCaseId)
    : null;
  const activeRun = icuAbg.activeRun;
  const lastResult = icuAbg.lastResult;
  const debriefSpec = lastResult
    ? getIcuAbgCaseSpec(lastResult.caseId)
    : activeSpec;

  const filteredCases =
    filterCategory === 'all'
      ? ICU_ABG_CASE_LIST
      : ICU_ABG_CASE_LIST.filter((item) => item.category === filterCategory);

  const nextOpenCase =
    ICU_ABG_CASE_LIST.find((item) => !icuAbg.caseResults[item.id]) ?? null;

  const handleClose = () => {
    setClinicalIcuAbgOpen(false);
  };

  const handleInspectOrganIn3D = () => {
    if (!debriefSpec) return;
    setClinicalIcuAbgOpen(false);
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
      aria-labelledby="clinical-icu-abg-title"
      onClick={handleClose}
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#050a14]/85 p-[max(0.75rem,env(safe-area-inset-top,0px))] pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] backdrop-blur-sm select-none"
    >
      <section
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[min(92dvh,860px)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-sky-400/30 bg-[#0a1224] text-slate-100 shadow-[0_24px_64px_rgba(2,6,23,0.92)]"
      >
        {/* Sticky Modal Header */}
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-white/10 bg-[#0a1224] px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/35 bg-sky-500/15 text-sky-200">
              <Wind className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="clinical-icu-abg-title"
                className="text-base font-bold tracking-tight text-slate-50 [text-wrap:balance] sm:text-lg"
              >
                {t(language, 'clinicalIcuAbg.title')}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {t(language, 'clinicalIcuAbg.subtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label={t(language, 'clinicalIcuAbg.close')}
            title={t(language, 'clinicalIcuAbg.close')}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 transition-colors duration-150 hover:border-sky-300/45 hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          {/* =============================================================== */}
          {/* VIEW 1: ICU & ABG ROTATION HUB                                  */}
          {/* =============================================================== */}
          {icuAbg.view === 'hub' && (
            <div className="space-y-5">
              {/* 4-Column KPI Strip */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] font-medium text-slate-400">
                    {t(language, 'clinicalIcuAbg.casesCompleted')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-sky-200"
                  >
                    {summary.completedCount}/{summary.totalCases}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] font-medium text-slate-400">
                    {t(language, 'clinicalIcuAbg.totalStars')}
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
                    {t(language, 'clinicalIcuAbg.avgAccuracy')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-emerald-200"
                  >
                    {summary.completedCount > 0
                      ? `${summary.averageInterpretationAccuracy}%`
                      : '—'}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] font-medium text-slate-400">
                    {t(language, 'clinicalIcuAbg.currentRank')}
                  </div>
                  <div
                    className={`mt-1 truncate text-sm font-bold ${rankTheme.accent}`}
                  >
                    {t(language, `clinicalIcuAbg.rank.${summary.rank}.title`)}
                  </div>
                </div>
              </div>

              {/* Overall ICU Progress Bar */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400">
                  <span>{t(language, 'clinicalIcuAbg.labProgress')}</span>
                  <span
                    dir="ltr"
                    className="font-mono tabular-nums text-slate-200"
                  >
                    {summary.completedCount} / {summary.totalCases}
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={t(language, 'clinicalIcuAbg.labProgress')}
                  aria-valuemin={0}
                  aria-valuemax={summary.totalCases}
                  aria-valuenow={summary.completedCount}
                  className="h-1.5 overflow-hidden rounded-full bg-white/10"
                >
                  <div
                    className="h-full rounded-full bg-sky-400 transition-[width] duration-300"
                    style={{
                      width: `${(summary.completedCount / summary.totalCases) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Training Note */}
              <div className="flex items-start gap-2.5 rounded-xl border border-sky-300/20 bg-sky-400/[0.06] px-3.5 py-2.5 text-xs leading-relaxed text-sky-100/90">
                <Gauge
                  className="mt-0.5 h-4 w-4 shrink-0 text-sky-300"
                  aria-hidden="true"
                />
                <p>{t(language, 'clinicalIcuAbg.trainingNote')}</p>
              </div>

              {/* Interactive Filter Controls */}
              <div
                role="tablist"
                aria-label={t(language, 'clinicalIcuAbg.title')}
                className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-slate-950/60 p-1"
              >
                {(
                  [
                    'all',
                    'respiratory_failure',
                    'metabolic_mixed',
                    'critical_hypoxemia',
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
                      className={`min-h-[38px] flex-1 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-400 ${
                        isActive
                          ? 'bg-sky-500/20 text-sky-100 ring-1 ring-inset ring-sky-400/45'
                          : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
                      }`}
                    >
                      {t(language, `clinicalIcuAbg.filter.${category}`)}
                    </button>
                  );
                })}
              </div>

              {/* ICU Patient Cases List */}
              <ol className="divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
                {filteredCases.map((item) => {
                  const best = icuAbg.caseResults[item.id];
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
                              : 'border-sky-400/40 bg-sky-500/15 text-sky-100'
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
                                  : 'font-semibold text-sky-300'
                              }
                            >
                              {isDone
                                ? t(language, 'clinicalIcuAbg.status.completed')
                                : t(language, 'clinicalIcuAbg.status.open')}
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
                          onClick={() => openClinicalIcuAbgCase(item.id)}
                          className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-4 py-2 text-xs font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 active:scale-95 ${
                            isDone
                              ? 'border-white/15 bg-white/[0.05] text-slate-100 hover:border-sky-300/50 hover:bg-white/[0.1]'
                              : 'border-sky-400/60 bg-sky-500/20 text-sky-50 hover:border-sky-300 hover:bg-sky-500/30'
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
                              ? t(language, 'clinicalIcuAbg.retryCase')
                              : t(language, 'clinicalIcuAbg.startCase')}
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
                    onClick={resetClinicalIcuAbg}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-rose-300/45 hover:bg-rose-500/10 hover:text-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
                  >
                    <RotateCcw
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{t(language, 'clinicalIcuAbg.resetLab')}</span>
                  </button>
                ) : (
                  <div />
                )}

                {summary.isComplete ? (
                  <button
                    type="button"
                    onClick={openClinicalIcuAbgComplete}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-amber-300/60 bg-amber-400/20 px-5 py-2 text-xs font-bold text-amber-100 transition-colors hover:border-amber-200 hover:bg-amber-400/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:scale-95"
                  >
                    <Trophy
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{t(language, 'clinicalIcuAbg.viewTranscript')}</span>
                    <ForwardIcon
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                ) : nextOpenCase ? (
                  <button
                    type="button"
                    onClick={() => openClinicalIcuAbgCase(nextOpenCase.id)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-sky-400/65 bg-sky-500/20 px-5 py-2 text-xs font-bold text-sky-50 transition-colors hover:border-sky-300 hover:bg-sky-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 active:scale-95"
                  >
                    <Play
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      {t(language, 'clinicalIcuAbg.startCase')} ({nextOpenCase.code})
                    </span>
                  </button>
                ) : null}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 2: ACTIVE ICU WORKUP (INTERPRET -> STRATEGY -> TITRATE)    */}
          {/* =============================================================== */}
          {icuAbg.view === 'case_active' && activeSpec && activeRun && (
            <div className="space-y-5">
              {/* Case Header & Timer */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-sky-300">
                    <span dir="ltr" className="font-mono">
                      {activeSpec.code}
                    </span>
                    <span aria-hidden="true" className="mx-1.5 text-slate-500">
                      ·
                    </span>
                    <span>
                      {t(language, `clinicalIcuAbg.step.${activeRun.step}`)}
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
                    className="h-3.5 w-3.5 text-sky-300"
                    aria-hidden="true"
                  />
                  <span>{formatDuration(activeRun.elapsedSeconds)}</span>
                </div>
              </div>

              {/* 3-Step Progression Indicator */}
              <div className="grid grid-cols-3 gap-2">
                {(['interpretation', 'strategy', 'titration'] as const).map(
                  (stepId, idx) => {
                    const stepIndex =
                      activeRun.step === 'interpretation'
                        ? 0
                        : activeRun.step === 'strategy'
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
                              ? 'border-sky-400/50 bg-sky-500/15 text-sky-100'
                              : 'border-white/10 bg-white/[0.02] text-slate-500'
                        }`}
                      >
                        <span className="block truncate">
                          {t(language, `clinicalIcuAbg.step.${stepId}`)}
                        </span>
                      </div>
                    );
                  },
                )}
              </div>

              {/* Patient Summary & Baseline ABG Strip */}
              <div className="space-y-3.5 rounded-2xl border border-white/10 bg-white/[0.025] p-4">
                <div className="text-xs font-semibold text-slate-400">
                  {t(language, 'clinicalIcuAbg.patientSummary')}
                </div>
                <p className="text-sm leading-relaxed text-slate-100">
                  {language === 'fa'
                    ? activeSpec.clinicalSummaryFa
                    : activeSpec.clinicalSummaryEn}
                </p>

                <div className="border-t border-white/[0.08] pt-3">
                  <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                    <Activity
                      className="h-3.5 w-3.5 text-sky-300"
                      aria-hidden="true"
                    />
                    <span>{t(language, 'clinicalIcuAbg.abgPanelTitle')}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {activeSpec.abgValues.map((item) => {
                      const style = getAbgStatusClasses(item.status);
                      return (
                        <div
                          key={item.id}
                          className={`rounded-xl border px-3 py-2 ${style.border}`}
                        >
                          <div className="flex items-center justify-between gap-1 text-[10.5px] text-slate-400">
                            <span className="truncate">
                              {language === 'fa' ? item.labelFa : item.labelEn}
                            </span>
                            <span
                              className={`shrink-0 font-semibold ${style.text}`}
                            >
                              {t(
                                language,
                                `clinicalIcuAbg.metricStatus.${item.status}`,
                              )}
                            </span>
                          </div>
                          <div
                            dir="ltr"
                            className="mt-1 flex items-baseline gap-1 font-mono tabular-nums"
                          >
                            <span className="text-sm font-extrabold text-slate-50">
                              {item.value}
                            </span>
                            {item.unit && (
                              <span className="text-[10px] text-slate-400">
                                {item.unit}
                              </span>
                            )}
                          </div>
                          <div
                            dir="ltr"
                            className="mt-0.5 font-mono text-[10px] text-slate-500"
                          >
                            Ref: {item.reference}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Live Clinical Feedback Banner */}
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

              {/* STEP 1: ABG INTERPRETATION */}
              {activeRun.step === 'interpretation' && (
                <div className="space-y-3 border-t border-white/10 pt-4">
                  <h4 className="text-sm font-bold text-slate-50">
                    {language === 'fa'
                      ? activeSpec.interpretationPromptFa
                      : activeSpec.interpretationPromptEn}
                  </h4>
                  <div className="grid gap-2.5">
                    {activeSpec.interpretationOptions.map((option) => {
                      const alreadyTriedWrong =
                        !option.isCorrect &&
                        activeRun.attemptedInterpretationIds.includes(option.id);
                      return (
                        <button
                          key={option.id}
                          type="button"
                          disabled={alreadyTriedWrong}
                          onClick={() =>
                            submitClinicalIcuAbgInterpretation(option.id)
                          }
                          className={`flex min-h-[48px] items-center justify-start rounded-xl border px-4 py-3 text-start text-xs font-semibold leading-relaxed transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                            alreadyTriedWrong
                              ? 'cursor-not-allowed border-rose-400/25 bg-rose-950/20 text-slate-500 line-through'
                              : 'border-white/15 bg-slate-900/80 text-slate-100 hover:border-sky-300/60 hover:bg-sky-500/15 active:scale-[0.99]'
                          }`}
                        >
                          {language === 'fa' ? option.labelFa : option.labelEn}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 2: PHYSIOLOGIC STABILIZATION STRATEGY */}
              {activeRun.step === 'strategy' && (
                <div className="space-y-3 border-t border-white/10 pt-4">
                  <h4 className="text-sm font-bold text-slate-50">
                    {language === 'fa'
                      ? activeSpec.strategyPromptFa
                      : activeSpec.strategyPromptEn}
                  </h4>
                  <div className="grid gap-2.5">
                    {activeSpec.strategyOptions.map((option) => {
                      const alreadyTriedWrong =
                        !option.isCorrect &&
                        activeRun.attemptedStrategyIds.includes(option.id);
                      return (
                        <button
                          key={option.id}
                          type="button"
                          disabled={alreadyTriedWrong}
                          onClick={() => submitClinicalIcuAbgStrategy(option.id)}
                          className={`flex min-h-[48px] items-center justify-start rounded-xl border px-4 py-3 text-start text-xs font-semibold leading-relaxed transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                            alreadyTriedWrong
                              ? 'cursor-not-allowed border-rose-400/25 bg-rose-950/20 text-slate-500 line-through'
                              : 'border-white/15 bg-slate-900/80 text-slate-100 hover:border-sky-300/60 hover:bg-sky-500/15 active:scale-[0.99]'
                          }`}
                        >
                          {language === 'fa' ? option.labelFa : option.labelEn}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 3: LIVE VENTILATOR & OXYGENATION TITRATION */}
              {activeRun.step === 'titration' && (
                <div className="space-y-4 border-t border-white/10 pt-4">
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-slate-50">
                      {language === 'fa'
                        ? activeSpec.titration.modeLabelFa
                        : activeSpec.titration.modeLabelEn}
                    </h4>
                    <p className="text-xs leading-relaxed text-slate-300">
                      <span className="font-semibold text-sky-200">
                        {t(language, 'clinicalIcuAbg.targetWindowLabel')}:{' '}
                      </span>
                      {language === 'fa'
                        ? activeSpec.titration.targetGoalFa
                        : activeSpec.titration.targetGoalEn}
                    </p>
                  </div>

                  {/* Live Capnography & Acid-Base Monitor */}
                  <LiveCapnographyAndAcidBaseMonitor
                    spec={activeSpec}
                    selectedRr={activeRun.selectedRr}
                    selectedSecondary={activeRun.selectedSecondary}
                    language={language}
                  />

                  {/* Dual Interactive Ventilator Parameter Sliders */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    {/* Control 1: Respiratory Rate */}
                    <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[0.025] p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-100">
                          {language === 'fa'
                            ? activeSpec.titration.rrControl.labelFa
                            : activeSpec.titration.rrControl.labelEn}
                        </span>
                        <span
                          dir="ltr"
                          className="font-mono text-sm font-extrabold tabular-nums text-sky-200"
                        >
                          {activeRun.selectedRr}{' '}
                          <span className="text-[11px] font-normal text-slate-400">
                            {activeSpec.titration.rrControl.unit}
                          </span>
                        </span>
                      </div>

                      <div dir="ltr" className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setClinicalIcuAbgRr(
                              activeRun.selectedRr -
                                activeSpec.titration.rrControl.step,
                            )
                          }
                          aria-label={t(
                            language,
                            'clinicalIcuAbg.decreaseControl',
                          )}
                          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-slate-900 text-slate-200 transition-colors hover:border-sky-300/60 hover:bg-sky-500/15 active:scale-95"
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>

                        <input
                          type="range"
                          min={activeSpec.titration.rrControl.min}
                          max={activeSpec.titration.rrControl.max}
                          step={activeSpec.titration.rrControl.step}
                          value={activeRun.selectedRr}
                          aria-label={
                            language === 'fa'
                              ? activeSpec.titration.rrControl.labelFa
                              : activeSpec.titration.rrControl.labelEn
                          }
                          onChange={(event) =>
                            setClinicalIcuAbgRr(Number(event.target.value))
                          }
                          className="h-2 w-full cursor-pointer accent-sky-400"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setClinicalIcuAbgRr(
                              activeRun.selectedRr +
                                activeSpec.titration.rrControl.step,
                            )
                          }
                          aria-label={t(
                            language,
                            'clinicalIcuAbg.increaseControl',
                          )}
                          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-slate-900 text-slate-200 transition-colors hover:border-sky-300/60 hover:bg-sky-500/15 active:scale-95"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div
                        dir="ltr"
                        className="flex items-center justify-between font-mono text-[10px] text-slate-500"
                      >
                        <span>
                          {activeSpec.titration.rrControl.min}{' '}
                          {activeSpec.titration.rrControl.unit}
                        </span>
                        <span>
                          {activeSpec.titration.rrControl.max}{' '}
                          {activeSpec.titration.rrControl.unit}
                        </span>
                      </div>
                    </div>

                    {/* Control 2: FiO2 or PEEP */}
                    <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[0.025] p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-100">
                          {language === 'fa'
                            ? activeSpec.titration.secondaryControl.labelFa
                            : activeSpec.titration.secondaryControl.labelEn}
                        </span>
                        <span
                          dir="ltr"
                          className="font-mono text-sm font-extrabold tabular-nums text-cyan-200"
                        >
                          {activeRun.selectedSecondary}{' '}
                          <span className="text-[11px] font-normal text-slate-400">
                            {activeSpec.titration.secondaryControl.unit}
                          </span>
                        </span>
                      </div>

                      <div dir="ltr" className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setClinicalIcuAbgSecondary(
                              activeRun.selectedSecondary -
                                activeSpec.titration.secondaryControl.step,
                            )
                          }
                          aria-label={t(
                            language,
                            'clinicalIcuAbg.decreaseControl',
                          )}
                          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-slate-900 text-slate-200 transition-colors hover:border-cyan-300/60 hover:bg-cyan-500/15 active:scale-95"
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>

                        <input
                          type="range"
                          min={activeSpec.titration.secondaryControl.min}
                          max={activeSpec.titration.secondaryControl.max}
                          step={activeSpec.titration.secondaryControl.step}
                          value={activeRun.selectedSecondary}
                          aria-label={
                            language === 'fa'
                              ? activeSpec.titration.secondaryControl.labelFa
                              : activeSpec.titration.secondaryControl.labelEn
                          }
                          onChange={(event) =>
                            setClinicalIcuAbgSecondary(
                              Number(event.target.value),
                            )
                          }
                          className="h-2 w-full cursor-pointer accent-cyan-400"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setClinicalIcuAbgSecondary(
                              activeRun.selectedSecondary +
                                activeSpec.titration.secondaryControl.step,
                            )
                          }
                          aria-label={t(
                            language,
                            'clinicalIcuAbg.increaseControl',
                          )}
                          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-slate-900 text-slate-200 transition-colors hover:border-cyan-300/60 hover:bg-cyan-500/15 active:scale-95"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div
                        dir="ltr"
                        className="flex items-center justify-between font-mono text-[10px] text-slate-500"
                      >
                        <span>
                          {activeSpec.titration.secondaryControl.min}{' '}
                          {activeSpec.titration.secondaryControl.unit}
                        </span>
                        <span>
                          {activeSpec.titration.secondaryControl.max}{' '}
                          {activeSpec.titration.secondaryControl.unit}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bedside Reassessment Selection */}
                  <div className="space-y-2.5">
                    <h5 className="text-xs font-bold text-slate-200">
                      {language === 'fa'
                        ? activeSpec.reassessmentPromptFa
                        : activeSpec.reassessmentPromptEn}
                    </h5>
                    <div className="grid gap-2">
                      {activeSpec.reassessmentOptions.map((option) => {
                        const isSelected =
                          activeRun.selectedReassessmentId === option.id;
                        const alreadyTriedWrong =
                          !option.isCorrect &&
                          activeRun.attemptedReassessmentIds.includes(option.id);
                        return (
                          <button
                            key={option.id}
                            type="button"
                            disabled={alreadyTriedWrong}
                            aria-pressed={isSelected}
                            onClick={() =>
                              selectClinicalIcuAbgReassessment(option.id)
                            }
                            className={`flex min-h-[44px] items-center justify-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-start text-xs font-semibold leading-relaxed transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                              alreadyTriedWrong
                                ? 'cursor-not-allowed border-rose-400/25 bg-rose-950/20 text-slate-500 line-through'
                                : isSelected
                                  ? 'border-sky-300/70 bg-sky-500/20 text-sky-50'
                                  : 'border-white/15 bg-slate-900/80 text-slate-200 hover:border-sky-400/45 hover:bg-white/[0.06]'
                            }`}
                          >
                            <ClipboardCheck
                              className={`h-4 w-4 shrink-0 ${
                                isSelected ? 'text-sky-300' : 'text-slate-500'
                              }`}
                              aria-hidden="true"
                            />
                            <span>
                              {language === 'fa'
                                ? option.labelFa
                                : option.labelEn}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Verify & Apply Action Button */}
                  <button
                    type="button"
                    onClick={submitClinicalIcuAbgStabilization}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-emerald-400/65 bg-emerald-500/20 px-5 py-2.5 text-xs font-bold text-emerald-50 transition-colors hover:border-emerald-300 hover:bg-emerald-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 active:scale-[0.99]"
                  >
                    <CheckCircle2
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{t(language, 'clinicalIcuAbg.confirmOrderBtn')}</span>
                  </button>
                </div>
              )}

              {/* Active Case Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-[11px] text-slate-400">
                <button
                  type="button"
                  onClick={returnToClinicalIcuAbgHub}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:border-white/25 hover:text-white"
                >
                  <BackIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t(language, 'clinicalIcuAbg.backToHub')}</span>
                </button>

                <div className="flex items-center gap-3 font-mono tabular-nums">
                  <span>
                    {t(language, 'clinicalIcuAbg.diagnosticMistakes')}:{' '}
                    <strong className="text-slate-200">
                      {activeRun.diagnosticMistakes}
                    </strong>
                  </span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span>
                    {t(language, 'clinicalIcuAbg.titrationMistakes')}:{' '}
                    <strong className="text-slate-200">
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
          {icuAbg.view === 'case_debrief' && lastResult && debriefSpec && (
            <div className="space-y-5">
              <div className="flex flex-col items-center rounded-2xl border border-emerald-400/35 bg-emerald-500/[0.08] px-5 py-5 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-300/45 bg-emerald-400/20 text-emerald-200">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-50 sm:text-lg">
                  {t(language, 'clinicalIcuAbg.debriefTitle')}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {t(language, 'clinicalIcuAbg.debriefSubtitle')}
                </p>
                <div className="mt-4">
                  <StarStrip earned={lastResult.stars} size="lg" />
                </div>
              </div>

              {/* 4-Column Case Metrics */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalIcuAbg.caseScore')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-sky-200"
                  >
                    {lastResult.score}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalIcuAbg.interpretationAccuracy')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-emerald-200"
                  >
                    {lastResult.interpretationAccuracyPercent}%
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalIcuAbg.stabilizationPrecision')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-amber-200"
                  >
                    {lastResult.stabilizationPrecisionPercent}%
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalIcuAbg.finalAbgLabel')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-xs font-extrabold tabular-nums text-slate-100"
                  >
                    pH {lastResult.finalPh.toFixed(2)} · {lastResult.finalSpo2}%
                  </div>
                </div>
              </div>

              {/* Critical Care Pearl */}
              <div className="rounded-2xl border border-sky-400/30 bg-sky-500/[0.07] p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-sky-200">
                  <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t(language, 'clinicalIcuAbg.clinicalPearl')}</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-100">
                  {language === 'fa' ? debriefSpec.pearlFa : debriefSpec.pearlEn}
                </p>
              </div>

              {/* 3D Target Organ Fly-To Button */}
              <button
                type="button"
                onClick={handleInspectOrganIn3D}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-cyan-400/50 bg-cyan-500/15 px-4 py-2.5 text-xs font-bold text-cyan-100 transition-colors hover:border-cyan-300 hover:bg-cyan-500/25 active:scale-[0.99]"
              >
                <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t(language, 'clinicalIcuAbg.inspectOrgan3d')}</span>
              </button>

              {/* Debrief Navigation Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={returnToClinicalIcuAbgHub}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-white/30 hover:text-white"
                >
                  <BackIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t(language, 'clinicalIcuAbg.backToHub')}</span>
                </button>

                {summary.isComplete ? (
                  <button
                    type="button"
                    onClick={openClinicalIcuAbgComplete}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-amber-300/60 bg-amber-400/20 px-5 py-2 text-xs font-bold text-amber-100 transition-colors hover:border-amber-200 hover:bg-amber-400/30 active:scale-95"
                  >
                    <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t(language, 'clinicalIcuAbg.viewTranscript')}</span>
                    <ForwardIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : nextOpenCase ? (
                  <button
                    type="button"
                    onClick={() => openClinicalIcuAbgCase(nextOpenCase.id)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-sky-400/65 bg-sky-500/20 px-5 py-2 text-xs font-bold text-sky-50 transition-colors hover:border-sky-300 hover:bg-sky-500/30 active:scale-95"
                  >
                    <span>
                      {t(language, 'clinicalIcuAbg.nextCase')} ({nextOpenCase.code})
                    </span>
                    <ForwardIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 4: FULL ICU TRANSCRIPT (ALL 5 CASES COMPLETE)              */}
          {/* =============================================================== */}
          {icuAbg.view === 'lab_complete' && (
            <div className="space-y-5">
              <div
                className={`flex flex-col items-center rounded-2xl border px-5 py-5 text-center ${rankTheme.border} ${rankTheme.surface}`}
              >
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${rankTheme.iconBg}`}
                >
                  <Trophy className="h-6 w-6" aria-hidden="true" />
                </div>
                <p className="mt-3 text-xs font-semibold text-slate-300">
                  {t(language, 'clinicalIcuAbg.completeTitle')}
                </p>
                <h3
                  className={`mt-1 text-lg font-extrabold sm:text-xl ${rankTheme.accent}`}
                >
                  {t(language, `clinicalIcuAbg.rank.${summary.rank}.title`)}
                </h3>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-200">
                  {t(language, `clinicalIcuAbg.rank.${summary.rank}.desc`)}
                </p>
              </div>

              {/* 4-Column Overall Summary */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalIcuAbg.totalScore')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-sky-200"
                  >
                    {summary.totalScore}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalIcuAbg.totalStars')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-amber-300"
                  >
                    {summary.totalStars}/{summary.maxStars}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalIcuAbg.interpretationAccuracy')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-emerald-200"
                  >
                    {summary.averageInterpretationAccuracy}%
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalIcuAbg.stabilizationPrecision')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-cyan-200"
                  >
                    {summary.averageStabilizationPrecision}%
                  </div>
                </div>
              </div>

              {/* Case-by-case breakdown */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-300">
                  {t(language, 'clinicalIcuAbg.caseBreakdown')}
                </h4>
                <ol className="divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
                  {ICU_ABG_CASE_LIST.map((item) => {
                    const res = icuAbg.caseResults[item.id];
                    return (
                      <li
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs"
                      >
                        <div className="min-w-0">
                          <span
                            dir="ltr"
                            className="font-mono font-bold text-sky-300"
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
                        </div>
                        {res && (
                          <div className="flex items-center gap-3">
                            <span
                              dir="ltr"
                              className="font-mono text-[11px] tabular-nums text-slate-300"
                            >
                              pH {res.finalPh.toFixed(2)} · {res.score} pts
                            </span>
                            <StarStrip earned={res.stars} size="sm" />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Transcript Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={resetClinicalIcuAbg}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-rose-300/45 hover:bg-rose-500/10 hover:text-rose-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t(language, 'clinicalIcuAbg.resetLab')}</span>
                </button>

                <button
                  type="button"
                  onClick={returnToClinicalIcuAbgHub}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-sky-400/60 bg-sky-500/20 px-5 py-2 text-xs font-bold text-sky-50 transition-colors hover:border-sky-300 hover:bg-sky-500/30 active:scale-95"
                >
                  <BackIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t(language, 'clinicalIcuAbg.backToHub')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default ClinicalIcuAbgModal;
