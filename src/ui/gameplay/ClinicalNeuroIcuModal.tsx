import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  Brain,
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
  X,
} from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import {
  NEURO_ICU_CASE_LIST,
  type CppPerfusionZone,
  type IcpComplianceZone,
  type NeuroIcuCaseSpec,
  type NeuroIcuFilterCategory,
  type NeuroIcuRank,
  type NeuroTelemetryMetricValue,
  computeClinicalNeuroIcuSummary,
  getNeuroIcuCaseSpec,
  simulateNeuroIcuTelemetry,
} from '../../gameplay/clinicalNeuroIcu';
import { LANGUAGE_META, t } from '../../i18n/translations';

const RANK_THEME: Record<
  NeuroIcuRank,
  {
    border: string;
    surface: string;
    accent: string;
    iconBg: string;
  }
> = {
  neuro_intern: {
    border: 'border-slate-400/35',
    surface: 'bg-slate-800/35',
    accent: 'text-slate-200',
    iconBg: 'border-slate-400/40 bg-slate-500/15 text-slate-200',
  },
  stroke_fellow: {
    border: 'border-violet-400/45',
    surface: 'bg-violet-950/35',
    accent: 'text-violet-200',
    iconBg: 'border-violet-400/45 bg-violet-500/15 text-violet-200',
  },
  neurocritical_specialist: {
    border: 'border-emerald-400/50',
    surface: 'bg-emerald-950/30',
    accent: 'text-emerald-200',
    iconBg: 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200',
  },
  chief_neurointensivist: {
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

function formatControlValue(value: number, decimals: number): string {
  return decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));
}

function getMetricStatusClasses(status: NeuroTelemetryMetricValue['status']): {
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

function getIcpZoneStyle(zone: IcpComplianceZone): {
  stroke: string;
  text: string;
  glyph: string;
} {
  switch (zone) {
    case 'compliant':
      return { stroke: '#34d399', text: 'text-emerald-300', glyph: '●' };
    case 'overdrained':
      return { stroke: '#fbbf24', text: 'text-amber-300', glyph: '▼' };
    default:
      return { stroke: '#fb7185', text: 'text-rose-300', glyph: '▲' };
  }
}

function getCppZoneStyle(zone: CppPerfusionZone): {
  stroke: string;
  text: string;
  glyph: string;
} {
  switch (zone) {
    case 'target':
      return { stroke: '#a78bfa', text: 'text-emerald-300', glyph: '●' };
    case 'hyperemic':
      return { stroke: '#fbbf24', text: 'text-amber-300', glyph: '▲' };
    default:
      return { stroke: '#fb7185', text: 'text-rose-300', glyph: '▼' };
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

function LiveNeuroIcpCppMonitor({
  spec,
  selectedPrimary,
  selectedSecondary,
  language,
}: {
  spec: NeuroIcuCaseSpec;
  selectedPrimary: number;
  selectedSecondary: number;
  language: 'fa' | 'en';
}) {
  const sim = useMemo(
    () => simulateNeuroIcuTelemetry(spec, selectedPrimary, selectedSecondary),
    [spec, selectedPrimary, selectedSecondary],
  );
  const icpStyle = getIcpZoneStyle(sim.icpZone);
  const cppStyle = getCppZoneStyle(sim.cppZone);

  // Dual-channel SVG layout: width 520, height 186
  // Channel 1 (ICP Compliance P1/P2/P3): y in [14, 82], range [0, 44 mmHg]
  // Channel 2 (CPP Perfusion = MAP - ICP): y in [98, 164], range [20, 145 mmHg]
  const plotLeft = 40;
  const plotRight = 504;
  const plotW = plotRight - plotLeft;

  const icpTop = 14;
  const icpBottom = 82;
  const icpH = icpBottom - icpTop;
  const yFromIcp = (mmHg: number) =>
    icpBottom - (Math.min(44, Math.max(0, mmHg)) / 44) * icpH;

  const cppTop = 98;
  const cppBottom = 164;
  const cppH = cppBottom - cppTop;
  const yFromCpp = (mmHg: number) =>
    cppBottom - ((Math.min(145, Math.max(20, mmHg)) - 20) / 125) * cppH;

  const icpPathD = sim.icpPoints
    .map((pt, idx) => {
      const x = plotLeft + (pt.t / 6) * plotW;
      const y = yFromIcp(pt.mmHg);
      return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  const icpAreaD = `${icpPathD} L${plotRight.toFixed(1)} ${icpBottom.toFixed(1)} L${plotLeft.toFixed(1)} ${icpBottom.toFixed(1)} Z`;

  const cppPathD = sim.cppPoints
    .map((pt, idx) => {
      const x = plotLeft + (pt.t / 6) * plotW;
      const y = yFromCpp(pt.mmHg);
      return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  const cppAreaD = `${cppPathD} L${plotRight.toFixed(1)} ${cppBottom.toFixed(1)} L${plotLeft.toFixed(1)} ${cppBottom.toFixed(1)} Z`;

  const icpBandTopY = yFromIcp(spec.titration.targetIcpMax);
  const icpBandBottomY = yFromIcp(spec.titration.targetIcpMin);
  const cppBandTopY = yFromCpp(spec.titration.targetCppMax);
  const cppBandBottomY = yFromCpp(spec.titration.targetCppMin);

  // Linear CPP gauge [35 .. 130 mmHg]
  const cppToPct = (cpp: number) =>
    Math.min(100, Math.max(0, ((cpp - 35) / 95) * 100));
  const cppTargetStartPct = cppToPct(spec.titration.targetCppMin);
  const cppTargetEndPct = cppToPct(spec.titration.targetCppMax);
  const currentCppPct = cppToPct(sim.predictedCpp);

  let liveNoteFa = spec.titration.compliantNoteFa;
  let liveNoteEn = spec.titration.compliantNoteEn;
  let noteBorder = 'border-emerald-400/35 bg-emerald-500/[0.08]';

  if (sim.icpZone === 'overdrained') {
    liveNoteFa = spec.titration.overdrainedNoteFa;
    liveNoteEn = spec.titration.overdrainedNoteEn;
    noteBorder = 'border-amber-400/40 bg-amber-500/[0.09]';
  } else if (sim.icpZone === 'hypertensive') {
    liveNoteFa = spec.titration.hypertensiveIcpNoteFa;
    liveNoteEn = spec.titration.hypertensiveIcpNoteEn;
    noteBorder = 'border-rose-400/40 bg-rose-500/[0.09]';
  } else if (sim.cppZone === 'ischemic') {
    liveNoteFa = spec.titration.ischemicCppNoteFa;
    liveNoteEn = spec.titration.ischemicCppNoteEn;
    noteBorder = 'border-rose-400/40 bg-rose-500/[0.09]';
  } else if (sim.cppZone === 'hyperemic') {
    liveNoteFa = spec.titration.hyperemicHazardNoteFa;
    liveNoteEn = spec.titration.hyperemicHazardNoteEn;
    noteBorder = 'border-amber-400/40 bg-amber-500/[0.09]';
  }

  return (
    <div className="space-y-3 rounded-2xl border border-violet-400/25 bg-[#060d1c] p-3.5 sm:p-4">
      {/* Header row with dual-coded ICP & CPP status */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-violet-100">
          {t(language, 'clinicalNeuroIcu.monitorTitle')}
        </span>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-bold">
          <span className={`inline-flex items-center gap-1 ${icpStyle.text}`}>
            <span aria-hidden="true">{icpStyle.glyph}</span>
            <span>{t(language, `clinicalNeuroIcu.icpZone.${sim.icpZone}`)}</span>
          </span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span className={`inline-flex items-center gap-1 ${cppStyle.text}`}>
            <span aria-hidden="true">{cppStyle.glyph}</span>
            <span>{t(language, `clinicalNeuroIcu.cppZone.${sim.cppZone}`)}</span>
          </span>
        </div>
      </div>

      {/* Procedural SVG Dual-Channel Telemetry (ICP P1/P2/P3 + CPP Trend) */}
      <svg
        viewBox="0 0 520 186"
        role="img"
        aria-label={t(language, 'clinicalNeuroIcu.monitorTitle')}
        className="block h-44 w-full sm:h-48"
      >
        {/* Subtle vertical 1-second gridlines */}
        {[1, 2, 3, 4, 5].map((sec) => {
          const x = plotLeft + (sec / 6) * plotW;
          return (
            <line
              key={sec}
              x1={x}
              y1={icpTop}
              x2={x}
              y2={cppBottom}
              stroke="#1e293b"
              strokeWidth="0.9"
              strokeDasharray="3 3"
            />
          );
        })}

        {/* Safe ICP target band */}
        <rect
          x={plotLeft}
          y={icpBandTopY}
          width={plotW}
          height={Math.max(4, icpBandBottomY - icpBandTopY)}
          fill="#10b981"
          fillOpacity="0.12"
        />
        <line
          x1={plotLeft}
          y1={icpBandTopY}
          x2={plotRight}
          y2={icpBandTopY}
          stroke="#34d399"
          strokeOpacity="0.55"
          strokeDasharray="4 4"
          strokeWidth="1"
        />

        {/* ICP axes & waveform */}
        <line
          x1={plotLeft}
          y1={icpTop}
          x2={plotLeft}
          y2={icpBottom}
          stroke="#334155"
          strokeWidth="1.1"
        />
        <line
          x1={plotLeft}
          y1={icpBottom}
          x2={plotRight}
          y2={icpBottom}
          stroke="#334155"
          strokeWidth="1.1"
        />
        <path d={icpAreaD} fill={icpStyle.stroke} fillOpacity="0.14" />
        <path
          d={icpPathD}
          fill="none"
          stroke={icpStyle.stroke}
          strokeWidth="2.1"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        <text
          x={plotLeft + 6}
          y={icpTop + 10}
          fontSize="9.5"
          fontFamily="monospace"
          fontWeight="700"
          fill="#c4b5fd"
        >
          ICP WAVE · {sim.predictedIcp} mmHg ·{' '}
          {sim.complianceInverted ? 'P2 > P1 (STIFF)' : 'P1 > P2 (COMPLIANT)'}
        </text>

        {/* Channel divider */}
        <line
          x1={plotLeft}
          y1={90}
          x2={plotRight}
          y2={90}
          stroke="#1e293b"
          strokeWidth="1"
        />

        {/* Target CPP autoregulation band */}
        <rect
          x={plotLeft}
          y={cppBandTopY}
          width={plotW}
          height={Math.max(4, cppBandBottomY - cppBandTopY)}
          fill="#10b981"
          fillOpacity="0.14"
        />
        <line
          x1={plotLeft}
          y1={cppBandTopY}
          x2={plotRight}
          y2={cppBandTopY}
          stroke="#34d399"
          strokeOpacity="0.45"
          strokeDasharray="4 4"
          strokeWidth="1"
        />
        <line
          x1={plotLeft}
          y1={cppBandBottomY}
          x2={plotRight}
          y2={cppBandBottomY}
          stroke="#34d399"
          strokeOpacity="0.45"
          strokeDasharray="4 4"
          strokeWidth="1"
        />

        {/* CPP axes & waveform */}
        <line
          x1={plotLeft}
          y1={cppTop}
          x2={plotLeft}
          y2={cppBottom}
          stroke="#334155"
          strokeWidth="1.1"
        />
        <line
          x1={plotLeft}
          y1={cppBottom}
          x2={plotRight}
          y2={cppBottom}
          stroke="#334155"
          strokeWidth="1.1"
        />

        <path d={cppAreaD} fill={cppStyle.stroke} fillOpacity="0.16" />
        <path
          d={cppPathD}
          fill="none"
          stroke={cppStyle.stroke}
          strokeWidth="2.1"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        <text
          x={plotLeft + 6}
          y={cppTop + 10}
          fontSize="9.5"
          fontFamily="monospace"
          fontWeight="700"
          fill="#6ee7b7"
        >
          CPP = MAP − ICP · {sim.predictedCpp} mmHg (SBP {sim.predictedSbp})
        </text>

        {/* Left Y-axis ticks */}
        <g fontSize="9" fontFamily="monospace" fill="#94a3b8" textAnchor="end">
          <text x={plotLeft - 5} y={icpTop + 6}>
            44
          </text>
          <text x={plotLeft - 5} y={yFromIcp(20) + 3}>
            20
          </text>
          <text x={plotLeft - 5} y={icpBottom + 3}>
            0
          </text>
          <text x={plotLeft - 5} y={cppTop + 6}>
            145
          </text>
          <text x={plotLeft - 5} y={yFromCpp(80) + 3}>
            80
          </text>
          <text x={plotLeft - 5} y={cppBottom + 3}>
            20
          </text>
        </g>

        {/* X-axis second ticks */}
        <g
          fontSize="9.5"
          fontFamily="monospace"
          fill="#94a3b8"
          textAnchor="middle"
        >
          {[0, 1, 2, 3, 4, 5, 6].map((sec) => (
            <text
              key={sec}
              x={plotLeft + (sec / 6) * plotW}
              y={cppBottom + 16}
            >
              {sec}s
            </text>
          ))}
        </g>
      </svg>

      {/* Cerebral Perfusion Pressure (CPP) Target Band Scale */}
      <div dir="ltr" className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-1 font-mono text-[10px] text-slate-400">
          <span>CPP 35 (Ischemia)</span>
          <span className="text-emerald-300">
            Target {spec.titration.targetCppMin}–{spec.titration.targetCppMax}{' '}
            mmHg
          </span>
          <span>130 (Hyperemia)</span>
        </div>
        <div className="relative h-3 overflow-hidden rounded-full border border-white/10 bg-slate-900">
          <div
            className="absolute inset-y-0 bg-emerald-400/35"
            style={{
              left: `${cppTargetStartPct}%`,
              width: `${Math.max(4, cppTargetEndPct - cppTargetStartPct)}%`,
            }}
          />
          <div
            className="absolute top-0 bottom-0 w-1.5 -translate-x-1/2 rounded-full transition-[left] duration-150"
            style={{
              left: `${currentCppPct}%`,
              backgroundColor: cppStyle.stroke,
            }}
          />
        </div>
      </div>

      {/* 4-Column Live Predicted Neuro-Telemetry Strip */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
          <div className="text-[10.5px] text-slate-400">
            {t(language, 'clinicalNeuroIcu.predictedIcp')}
          </div>
          <div
            dir="ltr"
            className={`mt-0.5 font-mono text-sm font-extrabold tabular-nums ${icpStyle.text}`}
          >
            {sim.predictedIcp}{' '}
            <span className="text-[10px] font-normal text-slate-400">mmHg</span>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
          <div className="text-[10.5px] text-slate-400">
            {t(language, 'clinicalNeuroIcu.predictedCpp')}
          </div>
          <div
            dir="ltr"
            className={`mt-0.5 font-mono text-sm font-extrabold tabular-nums ${cppStyle.text}`}
          >
            {sim.predictedCpp}{' '}
            <span className="text-[10px] font-normal text-slate-400">mmHg</span>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
          <div className="text-[10.5px] text-slate-400">
            {t(language, 'clinicalNeuroIcu.predictedMapSbp')}
          </div>
          <div
            dir="ltr"
            className="mt-0.5 font-mono text-sm font-extrabold tabular-nums text-slate-100"
          >
            {sim.predictedMap}{' '}
            <span className="text-[10px] font-normal text-slate-400">
              / {sim.predictedSbp}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
          <div className="text-[10.5px] text-slate-400">
            {t(language, 'clinicalNeuroIcu.complianceLabel')}
          </div>
          <div
            className={`mt-0.5 text-xs font-extrabold leading-snug ${
              sim.complianceInverted ? 'text-rose-300' : 'text-violet-200'
            }`}
          >
            {t(
              language,
              sim.complianceInverted
                ? 'clinicalNeuroIcu.complianceInverted'
                : 'clinicalNeuroIcu.complianceNormal',
            )}
          </div>
        </div>
      </div>

      {/* Live Clinical Neuro-ICU Note */}
      <div
        className={`rounded-xl border px-3 py-2 text-xs leading-relaxed text-slate-100 ${noteBorder}`}
      >
        {language === 'fa' ? liveNoteFa : liveNoteEn}
      </div>
    </div>
  );
}

export function ClinicalNeuroIcuModal() {
  const isOpen = useGameStore((state) => state.isClinicalNeuroIcuOpen);
  const language = useGameStore((state) => state.language);
  const screen = useGameStore((state) => state.screen);
  const neuroIcu = useGameStore((state) => state.clinicalNeuroIcu);

  const setClinicalNeuroIcuOpen = useGameStore(
    (state) => state.setClinicalNeuroIcuOpen,
  );
  const openClinicalNeuroIcuCase = useGameStore(
    (state) => state.openClinicalNeuroIcuCase,
  );
  const submitClinicalNeuroIcuInterpretation = useGameStore(
    (state) => state.submitClinicalNeuroIcuInterpretation,
  );
  const submitClinicalNeuroIcuStrategy = useGameStore(
    (state) => state.submitClinicalNeuroIcuStrategy,
  );
  const setClinicalNeuroIcuPrimary = useGameStore(
    (state) => state.setClinicalNeuroIcuPrimary,
  );
  const setClinicalNeuroIcuSecondary = useGameStore(
    (state) => state.setClinicalNeuroIcuSecondary,
  );
  const selectClinicalNeuroIcuReassessment = useGameStore(
    (state) => state.selectClinicalNeuroIcuReassessment,
  );
  const submitClinicalNeuroIcuStabilization = useGameStore(
    (state) => state.submitClinicalNeuroIcuStabilization,
  );
  const tickClinicalNeuroIcu = useGameStore(
    (state) => state.tickClinicalNeuroIcu,
  );
  const returnToClinicalNeuroIcuHub = useGameStore(
    (state) => state.returnToClinicalNeuroIcuHub,
  );
  const openClinicalNeuroIcuComplete = useGameStore(
    (state) => state.openClinicalNeuroIcuComplete,
  );
  const resetClinicalNeuroIcu = useGameStore(
    (state) => state.resetClinicalNeuroIcu,
  );
  const setScreen = useGameStore((state) => state.setScreen);
  const requestCameraFocus = useGameStore((state) => state.requestCameraFocus);

  const [filterCategory, setFilterCategory] =
    useState<NeuroIcuFilterCategory>('all');

  const isCaseTicking =
    isOpen &&
    neuroIcu.view === 'case_active' &&
    neuroIcu.activeRun !== null;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setClinicalNeuroIcuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, setClinicalNeuroIcuOpen]);

  useEffect(() => {
    if (!isCaseTicking) return;

    const intervalId = window.setInterval(() => {
      tickClinicalNeuroIcu(1);
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isCaseTicking, neuroIcu.activeCaseId, tickClinicalNeuroIcu]);

  if (!isOpen) {
    return null;
  }

  const dir = LANGUAGE_META[language].dir;
  const ForwardIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;
  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;
  const summary = computeClinicalNeuroIcuSummary(neuroIcu);
  const rankTheme = RANK_THEME[summary.rank];

  const activeSpec = neuroIcu.activeCaseId
    ? getNeuroIcuCaseSpec(neuroIcu.activeCaseId)
    : null;
  const activeRun = neuroIcu.activeRun;
  const lastResult = neuroIcu.lastResult;
  const debriefSpec = lastResult
    ? getNeuroIcuCaseSpec(lastResult.caseId)
    : activeSpec;

  const filteredCases =
    filterCategory === 'all'
      ? NEURO_ICU_CASE_LIST
      : NEURO_ICU_CASE_LIST.filter((item) => item.category === filterCategory);

  const nextOpenCase =
    NEURO_ICU_CASE_LIST.find((item) => !neuroIcu.caseResults[item.id]) ?? null;

  const handleClose = () => {
    setClinicalNeuroIcuOpen(false);
  };

  const handleInspectOrganIn3D = () => {
    if (!debriefSpec) return;
    setClinicalNeuroIcuOpen(false);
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
      aria-labelledby="clinical-neuro-icu-title"
      onClick={handleClose}
      onPointerDown={(event) => event.stopPropagation()}
      onWheel={(event) => event.stopPropagation()}
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#050a14]/85 pt-[max(0.75rem,env(safe-area-inset-top,0px))] pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pl-[max(0.75rem,env(safe-area-inset-left,0px))] pr-[max(0.75rem,env(safe-area-inset-right,0px))] backdrop-blur-sm select-none"
    >
      <section
        onClick={(event) => event.stopPropagation()}
        onPointerDown={(event) => event.stopPropagation()}
        onWheel={(event) => event.stopPropagation()}
        className="flex max-h-[min(90dvh,860px)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-violet-400/30 bg-[#0a1224] text-slate-100 shadow-[0_24px_64px_rgba(2,6,23,0.92)]"
      >
        {/* Sticky Modal Header */}
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-white/10 bg-[#0a1224] px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/35 bg-violet-500/15 text-violet-200">
              <Brain className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="clinical-neuro-icu-title"
                className="text-base font-bold tracking-tight text-slate-50 [text-wrap:balance] sm:text-lg"
              >
                {t(language, 'clinicalNeuroIcu.title')}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {t(language, 'clinicalNeuroIcu.subtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label={t(language, 'clinicalNeuroIcu.close')}
            title={t(language, 'clinicalNeuroIcu.close')}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 transition-colors duration-150 hover:border-violet-300/45 hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain touch-pan-y px-4 py-4 sm:px-6 sm:py-5">
          {/* =============================================================== */}
          {/* VIEW 1: NEURO-ICU TELEMETRY HUB                                 */}
          {/* =============================================================== */}
          {neuroIcu.view === 'hub' && (
            <div className="space-y-5">
              {/* 4-Column KPI Strip */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] font-medium text-slate-400">
                    {t(language, 'clinicalNeuroIcu.casesCompleted')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-violet-200"
                  >
                    {summary.completedCount}/{summary.totalCases}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] font-medium text-slate-400">
                    {t(language, 'clinicalNeuroIcu.totalStars')}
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
                    {t(language, 'clinicalNeuroIcu.avgAccuracy')}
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
                    {t(language, 'clinicalNeuroIcu.currentRank')}
                  </div>
                  <div
                    className={`mt-1 truncate text-sm font-bold ${rankTheme.accent}`}
                  >
                    {t(language, `clinicalNeuroIcu.rank.${summary.rank}.title`)}
                  </div>
                </div>
              </div>

              {/* Overall Progress Bar */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400">
                  <span>{t(language, 'clinicalNeuroIcu.labProgress')}</span>
                  <span
                    dir="ltr"
                    className="font-mono tabular-nums text-slate-200"
                  >
                    {summary.completedCount} / {summary.totalCases}
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={t(language, 'clinicalNeuroIcu.labProgress')}
                  aria-valuemin={0}
                  aria-valuemax={summary.totalCases}
                  aria-valuenow={summary.completedCount}
                  className="h-1.5 overflow-hidden rounded-full bg-white/10"
                >
                  <div
                    className="h-full rounded-full bg-violet-400 transition-[width] duration-300"
                    style={{
                      width: `${(summary.completedCount / summary.totalCases) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Training Note */}
              <div className="flex items-start gap-2.5 rounded-xl border border-violet-300/20 bg-violet-400/[0.06] px-3.5 py-2.5 text-xs leading-relaxed text-violet-100/90">
                <Gauge
                  className="mt-0.5 h-4 w-4 shrink-0 text-violet-300"
                  aria-hidden="true"
                />
                <p>{t(language, 'clinicalNeuroIcu.trainingNote')}</p>
              </div>

              {/* Interactive Filter Controls */}
              <div
                role="tablist"
                aria-label={t(language, 'clinicalNeuroIcu.title')}
                className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-slate-950/60 p-1 sm:grid-cols-4"
              >
                {(
                  [
                    'all',
                    'neurovascular',
                    'icp_herniation',
                    'neuro_emergency',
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
                      className={`min-h-[40px] rounded-lg px-2.5 py-1.5 text-center text-xs font-semibold leading-snug transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-violet-400 ${
                        isActive
                          ? 'bg-violet-500/20 text-violet-100 ring-1 ring-inset ring-violet-400/45'
                          : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
                      }`}
                    >
                      {t(language, `clinicalNeuroIcu.filter.${category}`)}
                    </button>
                  );
                })}
              </div>

              {/* Neuro-ICU Patient Charts List */}
              <ol className="divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
                {filteredCases.map((item) => {
                  const best = neuroIcu.caseResults[item.id];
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
                              : 'border-violet-400/40 bg-violet-500/15 text-violet-100'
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
                                  : 'font-semibold text-violet-300'
                              }
                            >
                              {isDone
                                ? t(
                                    language,
                                    'clinicalNeuroIcu.status.completed',
                                  )
                                : t(language, 'clinicalNeuroIcu.status.open')}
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
                          onClick={() => openClinicalNeuroIcuCase(item.id)}
                          className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-4 py-2 text-xs font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 active:scale-95 ${
                            isDone
                              ? 'border-white/15 bg-white/[0.05] text-slate-100 hover:border-violet-300/50 hover:bg-white/[0.1]'
                              : 'border-violet-400/60 bg-violet-500/20 text-violet-50 hover:border-violet-300 hover:bg-violet-500/30'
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
                              ? t(language, 'clinicalNeuroIcu.retryCase')
                              : t(language, 'clinicalNeuroIcu.startCase')}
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
                    onClick={resetClinicalNeuroIcu}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2 text-center text-xs font-semibold leading-snug text-slate-300 transition-colors hover:border-rose-300/45 hover:bg-rose-500/10 hover:text-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
                  >
                    <RotateCcw
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{t(language, 'clinicalNeuroIcu.resetLab')}</span>
                  </button>
                ) : (
                  <div />
                )}

                {summary.isComplete ? (
                  <button
                    type="button"
                    onClick={openClinicalNeuroIcuComplete}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-amber-300/60 bg-amber-400/20 px-5 py-2 text-center text-xs font-bold leading-snug text-amber-100 transition-colors hover:border-amber-200 hover:bg-amber-400/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:scale-95"
                  >
                    <Trophy
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{t(language, 'clinicalNeuroIcu.viewTranscript')}</span>
                    <ForwardIcon
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                ) : nextOpenCase ? (
                  <button
                    type="button"
                    onClick={() => openClinicalNeuroIcuCase(nextOpenCase.id)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-violet-400/65 bg-violet-500/20 px-5 py-2 text-center text-xs font-bold leading-snug text-violet-50 transition-colors hover:border-violet-300 hover:bg-violet-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 active:scale-95"
                  >
                    <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {t(language, 'clinicalNeuroIcu.startCase')} (
                      {nextOpenCase.code})
                    </span>
                  </button>
                ) : null}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 2: ACTIVE NEURO-ICU WORKUP                                 */}
          {/* =============================================================== */}
          {neuroIcu.view === 'case_active' && activeSpec && activeRun && (
            <div className="space-y-5">
              {/* Case Header & Timer */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-violet-300">
                    <span dir="ltr" className="font-mono">
                      {activeSpec.code}
                    </span>
                    <span aria-hidden="true" className="mx-1.5 text-slate-500">
                      ·
                    </span>
                    <span>
                      {t(language, `clinicalNeuroIcu.step.${activeRun.step}`)}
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
                    className="h-3.5 w-3.5 text-violet-300"
                    aria-hidden="true"
                  />
                  <span>{formatDuration(activeRun.elapsedSeconds)}</span>
                </div>
              </div>

              {/* 3-Step Progression Indicator */}
              <div className="grid grid-cols-3 gap-2">
                {(['interpretation', 'strategy', 'stabilization'] as const).map(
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
                        className={`rounded-xl border px-2.5 py-2 text-[11px] font-semibold ${
                          isCompleted
                            ? 'border-emerald-400/35 bg-emerald-500/[0.08] text-emerald-200'
                            : isCurrent
                              ? 'border-violet-400/50 bg-violet-500/15 text-violet-100'
                              : 'border-white/10 bg-white/[0.02] text-slate-500'
                        }`}
                      >
                        <span className="block truncate">
                          {t(language, `clinicalNeuroIcu.step.${stepId}`)}
                        </span>
                      </div>
                    );
                  },
                )}
              </div>

              {/* Patient Summary & Baseline Neuro Telemetry Strip */}
              <div className="space-y-3.5 rounded-2xl border border-white/10 bg-white/[0.025] p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                  <Brain
                    className="h-3.5 w-3.5 text-violet-300"
                    aria-hidden="true"
                  />
                  <span>{t(language, 'clinicalNeuroIcu.patientSummary')}</span>
                </div>
                <p className="text-sm leading-relaxed text-slate-100">
                  {language === 'fa'
                    ? activeSpec.clinicalSummaryFa
                    : activeSpec.clinicalSummaryEn}
                </p>

                <div className="border-t border-white/[0.08] pt-3">
                  <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                    <Activity
                      className="h-3.5 w-3.5 text-violet-300"
                      aria-hidden="true"
                    />
                    <span>
                      {t(language, 'clinicalNeuroIcu.telemetryPanelTitle')}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {activeSpec.telemetryValues.map((item) => {
                      const style = getMetricStatusClasses(item.status);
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
                                `clinicalNeuroIcu.metricStatus.${item.status}`,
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
                        ? 'border-rose-400/40 bg-rose-500/[0.09] text-rose-100'
                        : 'border-sky-400/35 bg-sky-500/[0.09] text-sky-100'
                  }`}
                >
                  {activeRun.feedbackType === 'correct' ? (
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300"
                      aria-hidden="true"
                    />
                  ) : activeRun.feedbackType === 'error' ? (
                    <AlertTriangle
                      className="mt-0.5 h-4 w-4 shrink-0 text-rose-300"
                      aria-hidden="true"
                    />
                  ) : (
                    <Info
                      className="mt-0.5 h-4 w-4 shrink-0 text-sky-300"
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

              {/* STEP 1: NEURO INTERPRETATION */}
              {activeRun.step === 'interpretation' && (
                <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4">
                  <h4 className="text-sm font-bold text-slate-50">
                    {language === 'fa'
                      ? activeSpec.interpretationPromptFa
                      : activeSpec.interpretationPromptEn}
                  </h4>
                  <div className="grid gap-2.5">
                    {activeSpec.interpretationOptions.map((option) => {
                      const alreadyTried =
                        activeRun.attemptedInterpretationIds.includes(
                          option.id,
                        );
                      return (
                        <button
                          key={option.id}
                          type="button"
                          disabled={alreadyTried && !option.isCorrect}
                          onClick={() =>
                            submitClinicalNeuroIcuInterpretation(option.id)
                          }
                          className={`flex min-h-[48px] items-center justify-between gap-3 rounded-xl border px-4 py-3 text-start text-xs font-semibold leading-relaxed transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 ${
                            alreadyTried && !option.isCorrect
                              ? 'cursor-not-allowed border-rose-400/25 bg-rose-950/20 text-slate-500 line-through'
                              : 'border-white/15 bg-slate-900/80 text-slate-100 hover:border-violet-400/60 hover:bg-violet-500/10'
                          }`}
                        >
                          <span>
                            {language === 'fa' ? option.labelFa : option.labelEn}
                          </span>
                          <ForwardIcon
                            className="h-4 w-4 shrink-0 text-slate-400"
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 2: ACUTE NEURO-ICU PROTOCOL */}
              {activeRun.step === 'strategy' && (
                <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4">
                  <h4 className="text-sm font-bold text-slate-50">
                    {language === 'fa'
                      ? activeSpec.strategyPromptFa
                      : activeSpec.strategyPromptEn}
                  </h4>
                  <div className="grid gap-2.5">
                    {activeSpec.strategyOptions.map((option) => {
                      const alreadyTried =
                        activeRun.attemptedStrategyIds.includes(option.id);
                      return (
                        <button
                          key={option.id}
                          type="button"
                          disabled={alreadyTried && !option.isCorrect}
                          onClick={() =>
                            submitClinicalNeuroIcuStrategy(option.id)
                          }
                          className={`flex min-h-[48px] items-center justify-between gap-3 rounded-xl border px-4 py-3 text-start text-xs font-semibold leading-relaxed transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 ${
                            alreadyTried && !option.isCorrect
                              ? 'cursor-not-allowed border-rose-400/25 bg-rose-950/20 text-slate-500 line-through'
                              : 'border-white/15 bg-slate-900/80 text-slate-100 hover:border-violet-400/60 hover:bg-violet-500/10'
                          }`}
                        >
                          <span>
                            {language === 'fa' ? option.labelFa : option.labelEn}
                          </span>
                          <ForwardIcon
                            className="h-4 w-4 shrink-0 text-slate-400"
                            aria-hidden="true"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 3: LIVE DUAL-CHANNEL ICP/CPP TITRATION */}
              {activeRun.step === 'stabilization' && (
                <div className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.025] p-4">
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-slate-50">
                      {language === 'fa'
                        ? activeSpec.titration.modeLabelFa
                        : activeSpec.titration.modeLabelEn}
                    </h4>
                    <p className="text-xs leading-relaxed text-slate-300">
                      <span className="font-semibold text-violet-300">
                        {t(language, 'clinicalNeuroIcu.targetGoalLabel')}:{' '}
                      </span>
                      {language === 'fa'
                        ? activeSpec.titration.targetGoalFa
                        : activeSpec.titration.targetGoalEn}
                    </p>
                  </div>

                  {/* Live Dual-Channel SVG Monitor */}
                  <LiveNeuroIcpCppMonitor
                    spec={activeSpec}
                    selectedPrimary={activeRun.selectedPrimary}
                    selectedSecondary={activeRun.selectedSecondary}
                    language={language}
                  />

                  {/* Dual Interactive Parameter Sliders */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    {/* Primary Neuro Control */}
                    <div className="space-y-2.5 rounded-xl border border-white/10 bg-slate-950/60 p-3.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-slate-100">
                          {language === 'fa'
                            ? activeSpec.titration.primaryControl.labelFa
                            : activeSpec.titration.primaryControl.labelEn}
                        </span>
                        <span
                          dir="ltr"
                          className="shrink-0 font-mono text-sm font-extrabold tabular-nums text-violet-200"
                        >
                          {formatControlValue(
                            activeRun.selectedPrimary,
                            activeSpec.titration.primaryControl.decimals,
                          )}{' '}
                          <span className="text-[10px] font-normal text-slate-400">
                            {activeSpec.titration.primaryControl.unit}
                          </span>
                        </span>
                      </div>

                      <div dir="ltr" className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setClinicalNeuroIcuPrimary(
                              activeRun.selectedPrimary -
                                activeSpec.titration.primaryControl.step,
                            )
                          }
                          aria-label={t(
                            language,
                            'clinicalNeuroIcu.decreaseControl',
                          )}
                          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-slate-900 text-slate-200 transition-colors hover:border-violet-300/60 hover:bg-violet-500/15 active:scale-95"
                        >
                          <Minus className="h-4 w-4" aria-hidden="true" />
                        </button>

                        <input
                          type="range"
                          min={activeSpec.titration.primaryControl.min}
                          max={activeSpec.titration.primaryControl.max}
                          step={activeSpec.titration.primaryControl.step}
                          value={activeRun.selectedPrimary}
                          aria-label={
                            language === 'fa'
                              ? activeSpec.titration.primaryControl.labelFa
                              : activeSpec.titration.primaryControl.labelEn
                          }
                          onChange={(event) =>
                            setClinicalNeuroIcuPrimary(
                              Number(event.target.value),
                            )
                          }
                          className="h-2 w-full cursor-pointer accent-violet-400"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setClinicalNeuroIcuPrimary(
                              activeRun.selectedPrimary +
                                activeSpec.titration.primaryControl.step,
                            )
                          }
                          aria-label={t(
                            language,
                            'clinicalNeuroIcu.increaseControl',
                          )}
                          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-slate-900 text-slate-200 transition-colors hover:border-violet-300/60 hover:bg-violet-500/15 active:scale-95"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div
                        dir="ltr"
                        className="flex items-center justify-between font-mono text-[10px] text-slate-500"
                      >
                        <span>
                          {formatControlValue(
                            activeSpec.titration.primaryControl.min,
                            activeSpec.titration.primaryControl.decimals,
                          )}{' '}
                          {activeSpec.titration.primaryControl.unit}
                        </span>
                        <span>
                          {formatControlValue(
                            activeSpec.titration.primaryControl.max,
                            activeSpec.titration.primaryControl.decimals,
                          )}{' '}
                          {activeSpec.titration.primaryControl.unit}
                        </span>
                      </div>
                    </div>

                    {/* Secondary Neuro Control */}
                    <div className="space-y-2.5 rounded-xl border border-white/10 bg-slate-950/60 p-3.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-slate-100">
                          {language === 'fa'
                            ? activeSpec.titration.secondaryControl.labelFa
                            : activeSpec.titration.secondaryControl.labelEn}
                        </span>
                        <span
                          dir="ltr"
                          className="shrink-0 font-mono text-sm font-extrabold tabular-nums text-cyan-200"
                        >
                          {formatControlValue(
                            activeRun.selectedSecondary,
                            activeSpec.titration.secondaryControl.decimals,
                          )}{' '}
                          <span className="text-[10px] font-normal text-slate-400">
                            {activeSpec.titration.secondaryControl.unit}
                          </span>
                        </span>
                      </div>

                      <div dir="ltr" className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setClinicalNeuroIcuSecondary(
                              activeRun.selectedSecondary -
                                activeSpec.titration.secondaryControl.step,
                            )
                          }
                          aria-label={t(
                            language,
                            'clinicalNeuroIcu.decreaseControl',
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
                            setClinicalNeuroIcuSecondary(
                              Number(event.target.value),
                            )
                          }
                          className="h-2 w-full cursor-pointer accent-cyan-400"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setClinicalNeuroIcuSecondary(
                              activeRun.selectedSecondary +
                                activeSpec.titration.secondaryControl.step,
                            )
                          }
                          aria-label={t(
                            language,
                            'clinicalNeuroIcu.increaseControl',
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
                          {formatControlValue(
                            activeSpec.titration.secondaryControl.min,
                            activeSpec.titration.secondaryControl.decimals,
                          )}{' '}
                          {activeSpec.titration.secondaryControl.unit}
                        </span>
                        <span>
                          {formatControlValue(
                            activeSpec.titration.secondaryControl.max,
                            activeSpec.titration.secondaryControl.decimals,
                          )}{' '}
                          {activeSpec.titration.secondaryControl.unit}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Neuro-ICU Reassessment Selection */}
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
                          activeRun.attemptedReassessmentIds.includes(
                            option.id,
                          );
                        return (
                          <button
                            key={option.id}
                            type="button"
                            disabled={alreadyTriedWrong}
                            aria-pressed={isSelected}
                            onClick={() =>
                              selectClinicalNeuroIcuReassessment(option.id)
                            }
                            className={`flex min-h-[44px] items-center justify-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-start text-xs font-semibold leading-relaxed transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 ${
                              alreadyTriedWrong
                                ? 'cursor-not-allowed border-rose-400/25 bg-rose-950/20 text-slate-500 line-through'
                                : isSelected
                                  ? 'border-violet-300/70 bg-violet-500/20 text-violet-50'
                                  : 'border-white/15 bg-slate-900/80 text-slate-200 hover:border-violet-400/45 hover:bg-white/[0.06]'
                            }`}
                          >
                            <ClipboardCheck
                              className={`h-4 w-4 shrink-0 ${
                                isSelected ? 'text-violet-300' : 'text-slate-500'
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

                  {/* Verify & Stabilize Action Button */}
                  <button
                    type="button"
                    onClick={submitClinicalNeuroIcuStabilization}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/65 bg-emerald-500/20 px-5 py-2.5 text-center text-xs font-bold leading-snug text-emerald-50 transition-colors hover:border-emerald-300 hover:bg-emerald-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 active:scale-[0.99]"
                  >
                    <CheckCircle2
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      {t(language, 'clinicalNeuroIcu.confirmOrderBtn')}
                    </span>
                  </button>
                </div>
              )}

              {/* Active Case Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-[11px] text-slate-400">
                <button
                  type="button"
                  onClick={returnToClinicalNeuroIcuHub}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:border-white/25 hover:text-white"
                >
                  <BackIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t(language, 'clinicalNeuroIcu.backToHub')}</span>
                </button>

                <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums">
                  <span>
                    {t(language, 'clinicalNeuroIcu.diagnosticMistakes')}:{' '}
                    <strong className="text-slate-200">
                      {activeRun.diagnosticMistakes}
                    </strong>
                  </span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span>
                    {t(language, 'clinicalNeuroIcu.titrationMistakes')}:{' '}
                    <strong className="text-slate-200">
                      {activeRun.titrationMistakes}
                    </strong>
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 3: CASE DEBRIEF & 3D NEURO ORGAN INSPECTION                */}
          {/* =============================================================== */}
          {neuroIcu.view === 'case_debrief' && lastResult && debriefSpec && (
            <div className="space-y-5">
              <div className="flex flex-col items-center rounded-2xl border border-emerald-400/35 bg-emerald-500/[0.08] px-5 py-5 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-300/45 bg-emerald-400/20 text-emerald-200">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-50 sm:text-lg">
                  {t(language, 'clinicalNeuroIcu.debriefTitle')}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {t(language, 'clinicalNeuroIcu.debriefSubtitle')}
                </p>
                <div className="mt-4">
                  <StarStrip earned={lastResult.stars} size="lg" />
                </div>
              </div>

              {/* 4-Column Case Metrics */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalNeuroIcu.caseScore')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-violet-200"
                  >
                    {lastResult.score}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalNeuroIcu.interpretationAccuracy')}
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
                    {t(language, 'clinicalNeuroIcu.neuroPrecision')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-amber-200"
                  >
                    {lastResult.neuroPrecisionPercent}%
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalNeuroIcu.finalTelemetryLabel')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-xs font-extrabold tabular-nums text-slate-100"
                  >
                    ICP {lastResult.finalIcp} · CPP {lastResult.finalCpp}
                  </div>
                </div>
              </div>

              {/* Neuro-ICU Pearl */}
              <div className="rounded-2xl border border-violet-400/30 bg-violet-500/[0.07] p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-violet-200">
                  <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t(language, 'clinicalNeuroIcu.clinicalPearl')}</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-100">
                  {language === 'fa' ? debriefSpec.pearlFa : debriefSpec.pearlEn}
                </p>
              </div>

              {/* 3D Target Organ Fly-To Button */}
              <button
                type="button"
                onClick={handleInspectOrganIn3D}
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/50 bg-cyan-500/15 px-4 py-2.5 text-center text-xs font-bold leading-snug text-cyan-100 transition-colors hover:border-cyan-300 hover:bg-cyan-500/25 active:scale-[0.99]"
              >
                <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t(language, 'clinicalNeuroIcu.inspectOrgan3d')}</span>
              </button>

              {/* Debrief Navigation Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={returnToClinicalNeuroIcuHub}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-center text-xs font-semibold leading-snug text-slate-200 transition-colors hover:border-white/30 hover:text-white"
                >
                  <BackIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t(language, 'clinicalNeuroIcu.backToHub')}</span>
                </button>

                {summary.isComplete ? (
                  <button
                    type="button"
                    onClick={openClinicalNeuroIcuComplete}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-amber-300/60 bg-amber-400/20 px-5 py-2 text-center text-xs font-bold leading-snug text-amber-100 transition-colors hover:border-amber-200 hover:bg-amber-400/30 active:scale-95"
                  >
                    <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{t(language, 'clinicalNeuroIcu.viewTranscript')}</span>
                    <ForwardIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </button>
                ) : nextOpenCase ? (
                  <button
                    type="button"
                    onClick={() => openClinicalNeuroIcuCase(nextOpenCase.id)}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-violet-400/65 bg-violet-500/20 px-5 py-2 text-center text-xs font-bold leading-snug text-violet-50 transition-colors hover:border-violet-300 hover:bg-violet-500/30 active:scale-95"
                  >
                    <span>
                      {t(language, 'clinicalNeuroIcu.nextCase')} (
                      {nextOpenCase.code})
                    </span>
                    <ForwardIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 4: FULL NEURO-ICU TRANSCRIPT (ALL 5 CASES COMPLETE)        */}
          {/* =============================================================== */}
          {neuroIcu.view === 'lab_complete' && (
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
                  {t(language, 'clinicalNeuroIcu.completeTitle')}
                </p>
                <p className="mt-1 max-w-md text-[11px] leading-relaxed text-slate-400">
                  {t(language, 'clinicalNeuroIcu.completeSubtitle')}
                </p>
                <h3
                  className={`mt-1.5 text-lg font-extrabold sm:text-xl ${rankTheme.accent}`}
                >
                  {t(language, `clinicalNeuroIcu.rank.${summary.rank}.title`)}
                </h3>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-200">
                  {t(language, `clinicalNeuroIcu.rank.${summary.rank}.desc`)}
                </p>
              </div>

              {/* 4-Column Overall Summary */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalNeuroIcu.totalScore')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-violet-200"
                  >
                    {summary.totalScore}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalNeuroIcu.totalStars')}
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
                    {t(language, 'clinicalNeuroIcu.interpretationAccuracy')}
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
                    {t(language, 'clinicalNeuroIcu.neuroPrecision')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-cyan-200"
                  >
                    {summary.averageNeuroPrecision}%
                  </div>
                </div>
              </div>

              {/* Case-by-case breakdown */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-300">
                  {t(language, 'clinicalNeuroIcu.caseBreakdown')}
                </h4>
                <ol className="divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
                  {NEURO_ICU_CASE_LIST.map((item) => {
                    const res = neuroIcu.caseResults[item.id];
                    return (
                      <li
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs"
                      >
                        <div className="min-w-0">
                          <span
                            dir="ltr"
                            className="font-mono font-bold text-violet-300"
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
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span
                              dir="ltr"
                              className="font-mono text-[11px] tabular-nums text-slate-300"
                            >
                              ICP {res.finalIcp} · CPP {res.finalCpp} ·{' '}
                              {res.score} pts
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
                  onClick={resetClinicalNeuroIcu}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2 text-center text-xs font-semibold leading-snug text-slate-300 transition-colors hover:border-rose-300/45 hover:bg-rose-500/10 hover:text-rose-100"
                >
                  <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t(language, 'clinicalNeuroIcu.resetLab')}</span>
                </button>

                <button
                  type="button"
                  onClick={returnToClinicalNeuroIcuHub}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-violet-400/60 bg-violet-500/20 px-5 py-2 text-center text-xs font-bold leading-snug text-violet-50 transition-colors hover:border-violet-300 hover:bg-violet-500/30 active:scale-95"
                >
                  <BackIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t(language, 'clinicalNeuroIcu.backToHub')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default ClinicalNeuroIcuModal;
