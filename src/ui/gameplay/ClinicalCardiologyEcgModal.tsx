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
  HeartPulse,
  Info,
  Minus,
  Play,
  Plus,
  RotateCcw,
  Star,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { useGameStore } from '../../core/gameStore';
import {
  CARDIOLOGY_ECG_CASE_LIST,
  type CardiologyEcgCaseSpec,
  type CardiologyEcgFilterCategory,
  type CardiologyEcgRank,
  type PerfusionZone,
  type RhythmStabilityZone,
  type TelemetryMetricValue,
  computeClinicalCardiologyEcgSummary,
  getCardiologyEcgCaseSpec,
  simulateCardiologyTelemetry,
} from '../../gameplay/clinicalCardiologyEcg';
import { LANGUAGE_META, t } from '../../i18n/translations';

const RANK_THEME: Record<
  CardiologyEcgRank,
  {
    border: string;
    surface: string;
    accent: string;
    iconBg: string;
  }
> = {
  cardiology_intern: {
    border: 'border-slate-400/35',
    surface: 'bg-slate-800/35',
    accent: 'text-slate-200',
    iconBg: 'border-slate-400/40 bg-slate-500/15 text-slate-200',
  },
  ccu_fellow: {
    border: 'border-fuchsia-400/45',
    surface: 'bg-fuchsia-950/35',
    accent: 'text-fuchsia-200',
    iconBg: 'border-fuchsia-400/45 bg-fuchsia-500/15 text-fuchsia-200',
  },
  electrophysiology_specialist: {
    border: 'border-emerald-400/50',
    surface: 'bg-emerald-950/30',
    accent: 'text-emerald-200',
    iconBg: 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200',
  },
  chief_cardiologist: {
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

function getMetricStatusClasses(status: TelemetryMetricValue['status']): {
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

function getRhythmZoneStyle(zone: RhythmStabilityZone): {
  stroke: string;
  text: string;
  glyph: string;
} {
  switch (zone) {
    case 'controlled':
      return { stroke: '#34d399', text: 'text-emerald-300', glyph: '●' };
    case 'unstable_high':
      return { stroke: '#fbbf24', text: 'text-amber-300', glyph: '▲' };
    default:
      return { stroke: '#fb7185', text: 'text-rose-300', glyph: '▼' };
  }
}

function getPerfusionZoneStyle(zone: PerfusionZone): {
  stroke: string;
  text: string;
  glyph: string;
} {
  switch (zone) {
    case 'target':
      return { stroke: '#38bdf8', text: 'text-emerald-300', glyph: '●' };
    case 'overload_ischemia':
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

function LiveEcgAndHemodynamicMonitor({
  spec,
  selectedPrimary,
  selectedSecondary,
  language,
}: {
  spec: CardiologyEcgCaseSpec;
  selectedPrimary: number;
  selectedSecondary: number;
  language: 'fa' | 'en';
}) {
  const sim = useMemo(
    () => simulateCardiologyTelemetry(spec, selectedPrimary, selectedSecondary),
    [spec, selectedPrimary, selectedSecondary],
  );
  const rhythmStyle = getRhythmZoneStyle(sim.rhythmZone);
  const perfusionStyle = getPerfusionZoneStyle(sim.perfusionZone);

  // Dual-channel SVG layout: width 520, height 182
  // Channel 1 (ECG Lead II): y in [14, 82], range [-0.7, 1.4 mV]
  // Channel 2 (Arterial Line ABP): y in [98, 162], range [20, 180 mmHg]
  const plotLeft = 38;
  const plotRight = 504;
  const plotW = plotRight - plotLeft;

  const ecgTop = 14;
  const ecgBottom = 82;
  const ecgH = ecgBottom - ecgTop;
  const yFromMv = (mv: number) =>
    ecgBottom - ((Math.min(1.4, Math.max(-0.7, mv)) + 0.7) / 2.1) * ecgH;

  const abpTop = 98;
  const abpBottom = 162;
  const abpH = abpBottom - abpTop;
  const yFromMmHg = (mmHg: number) =>
    abpBottom - ((Math.min(180, Math.max(20, mmHg)) - 20) / 160) * abpH;

  const ecgPathD = sim.ecgPoints
    .map((pt, idx) => {
      const x = plotLeft + (pt.t / 6) * plotW;
      const y = yFromMv(pt.mv);
      return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  const abpPathD = sim.abpPoints
    .map((pt, idx) => {
      const x = plotLeft + (pt.t / 6) * plotW;
      const y = yFromMmHg(pt.mmHg);
      return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  const abpAreaD = `${abpPathD} L${plotRight.toFixed(1)} ${abpBottom.toFixed(1)} L${plotLeft.toFixed(1)} ${abpBottom.toFixed(1)} Z`;

  const mapBandTopY = yFromMmHg(spec.titration.targetMapMax);
  const mapBandBottomY = yFromMmHg(spec.titration.targetMapMin);

  // Linear MAP gauge [40 .. 135 mmHg]
  const mapToPct = (map: number) =>
    Math.min(100, Math.max(0, ((map - 40) / 95) * 100));
  const mapTargetStartPct = mapToPct(spec.titration.targetMapMin);
  const mapTargetEndPct = mapToPct(spec.titration.targetMapMax);
  const currentMapPct = mapToPct(sim.predictedMap);

  let liveNoteFa = spec.titration.controlledNoteFa;
  let liveNoteEn = spec.titration.controlledNoteEn;
  let noteBorder = 'border-emerald-400/35 bg-emerald-500/[0.08]';

  if (sim.rhythmZone === 'unstable_low') {
    liveNoteFa = spec.titration.lowRhythmNoteFa;
    liveNoteEn = spec.titration.lowRhythmNoteEn;
    noteBorder = 'border-rose-400/40 bg-rose-500/[0.09]';
  } else if (sim.rhythmZone === 'unstable_high') {
    liveNoteFa = spec.titration.highRhythmNoteFa;
    liveNoteEn = spec.titration.highRhythmNoteEn;
    noteBorder = 'border-amber-400/40 bg-amber-500/[0.09]';
  } else if (sim.perfusionZone === 'hypoperfused') {
    liveNoteFa = spec.titration.hypoperfusedNoteFa;
    liveNoteEn = spec.titration.hypoperfusedNoteEn;
    noteBorder = 'border-rose-400/40 bg-rose-500/[0.09]';
  } else if (sim.perfusionZone === 'overload_ischemia') {
    liveNoteFa = spec.titration.overloadHazardNoteFa;
    liveNoteEn = spec.titration.overloadHazardNoteEn;
    noteBorder = 'border-amber-400/40 bg-amber-500/[0.09]';
  }

  return (
    <div className="space-y-3 rounded-2xl border border-fuchsia-400/25 bg-[#060d1c] p-3.5 sm:p-4">
      {/* Header row with dual-coded Rhythm & Perfusion status */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-fuchsia-100">
          {t(language, 'clinicalCardiologyEcg.monitorTitle')}
        </span>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold">
          <span className={`inline-flex items-center gap-1 ${rhythmStyle.text}`}>
            <span aria-hidden="true">{rhythmStyle.glyph}</span>
            <span>
              {t(language, `clinicalCardiologyEcg.rhythmZone.${sim.rhythmZone}`)}
            </span>
          </span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span
            className={`inline-flex items-center gap-1 ${perfusionStyle.text}`}
          >
            <span aria-hidden="true">{perfusionStyle.glyph}</span>
            <span>
              {t(
                language,
                `clinicalCardiologyEcg.perfusionZone.${sim.perfusionZone}`,
              )}
            </span>
          </span>
        </div>
      </div>

      {/* Procedural SVG Dual-Channel Telemetry (Lead II ECG + Arterial Line ABP) */}
      <svg
        viewBox="0 0 520 182"
        role="img"
        aria-label={t(language, 'clinicalCardiologyEcg.monitorTitle')}
        className="block h-44 w-full sm:h-48"
      >
        {/* Subtle vertical 1-second gridlines */}
        {[1, 2, 3, 4, 5].map((sec) => {
          const x = plotLeft + (sec / 6) * plotW;
          return (
            <line
              key={sec}
              x1={x}
              y1={ecgTop}
              x2={x}
              y2={abpBottom}
              stroke="#1e293b"
              strokeWidth="0.9"
              strokeDasharray="3 3"
            />
          );
        })}

        {/* ECG baseline & channel border */}
        <line
          x1={plotLeft}
          y1={yFromMv(0)}
          x2={plotRight}
          y2={yFromMv(0)}
          stroke="#1e293b"
          strokeWidth="1"
        />
        <line
          x1={plotLeft}
          y1={ecgTop}
          x2={plotLeft}
          y2={ecgBottom}
          stroke="#334155"
          strokeWidth="1.1"
        />

        {/* Lead II ECG phosphor waveform */}
        <path
          d={ecgPathD}
          fill="none"
          stroke={rhythmStyle.stroke}
          strokeWidth="2.1"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        <text
          x={plotLeft + 6}
          y={ecgTop + 10}
          fontSize="9.5"
          fontFamily="monospace"
          fontWeight="700"
          fill="#6ee7b7"
        >
          ECG LEAD II · {sim.predictedHr} BPM
          {spec.id === 'chb_bradycardia'
            ? sim.captureAchieved
              ? ' · 1:1 CAPTURE'
              : ' · NO CAPTURE'
            : ''}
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

        {/* Target MAP band in Arterial Line channel */}
        <rect
          x={plotLeft}
          y={mapBandTopY}
          width={plotW}
          height={Math.max(4, mapBandBottomY - mapBandTopY)}
          fill="#10b981"
          fillOpacity="0.14"
        />
        <line
          x1={plotLeft}
          y1={mapBandTopY}
          x2={plotRight}
          y2={mapBandTopY}
          stroke="#34d399"
          strokeOpacity="0.45"
          strokeDasharray="4 4"
          strokeWidth="1"
        />
        <line
          x1={plotLeft}
          y1={mapBandBottomY}
          x2={plotRight}
          y2={mapBandBottomY}
          stroke="#34d399"
          strokeOpacity="0.45"
          strokeDasharray="4 4"
          strokeWidth="1"
        />

        {/* ABP axes & trace */}
        <line
          x1={plotLeft}
          y1={abpTop}
          x2={plotLeft}
          y2={abpBottom}
          stroke="#334155"
          strokeWidth="1.1"
        />
        <line
          x1={plotLeft}
          y1={abpBottom}
          x2={plotRight}
          y2={abpBottom}
          stroke="#334155"
          strokeWidth="1.1"
        />

        <path d={abpAreaD} fill={perfusionStyle.stroke} fillOpacity="0.16" />
        <path
          d={abpPathD}
          fill="none"
          stroke={perfusionStyle.stroke}
          strokeWidth="2.1"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        <text
          x={plotLeft + 6}
          y={abpTop + 10}
          fontSize="9.5"
          fontFamily="monospace"
          fontWeight="700"
          fill="#fda4af"
        >
          ART LINE (mmHg) · {sim.predictedSbp}/{sim.predictedDbp} (MAP{' '}
          {sim.predictedMap})
        </text>

        {/* Left Y-axis ticks */}
        <g fontSize="9" fontFamily="monospace" fill="#94a3b8" textAnchor="end">
          <text x={plotLeft - 5} y={ecgTop + 6}>
            +1.4
          </text>
          <text x={plotLeft - 5} y={yFromMv(0) + 3}>
            0 mV
          </text>
          <text x={plotLeft - 5} y={abpTop + 6}>
            180
          </text>
          <text x={plotLeft - 5} y={yFromMmHg(90) + 3}>
            90
          </text>
          <text x={plotLeft - 5} y={abpBottom + 3}>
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
              y={abpBottom + 15}
            >
              {sec}s
            </text>
          ))}
        </g>
      </svg>

      {/* Mean Arterial Pressure (MAP) Target Band Scale */}
      <div dir="ltr" className="space-y-1.5">
        <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
          <span>MAP 40 (Shock)</span>
          <span className="text-emerald-300">
            Target {spec.titration.targetMapMin}–{spec.titration.targetMapMax}{' '}
            mmHg
          </span>
          <span>135 (Hypertensive)</span>
        </div>
        <div className="relative h-3 overflow-hidden rounded-full border border-white/10 bg-slate-900">
          <div
            className="absolute inset-y-0 bg-emerald-400/35"
            style={{
              left: `${mapTargetStartPct}%`,
              width: `${Math.max(4, mapTargetEndPct - mapTargetStartPct)}%`,
            }}
          />
          <div
            className="absolute top-0 bottom-0 w-1.5 -translate-x-1/2 rounded-full transition-[left] duration-150"
            style={{
              left: `${currentMapPct}%`,
              backgroundColor: perfusionStyle.stroke,
            }}
          />
        </div>
      </div>

      {/* 4-Column Live Predicted Hemodynamic Strip */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
          <div className="text-[10.5px] text-slate-400">
            {t(language, 'clinicalCardiologyEcg.predictedHr')}
          </div>
          <div
            dir="ltr"
            className={`mt-0.5 font-mono text-sm font-extrabold tabular-nums ${rhythmStyle.text}`}
          >
            {sim.predictedHr}{' '}
            <span className="text-[10px] font-normal text-slate-400">bpm</span>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
          <div className="text-[10.5px] text-slate-400">
            {t(language, 'clinicalCardiologyEcg.predictedMap')}
          </div>
          <div
            dir="ltr"
            className={`mt-0.5 font-mono text-sm font-extrabold tabular-nums ${perfusionStyle.text}`}
          >
            {sim.predictedMap}{' '}
            <span className="text-[10px] font-normal text-slate-400">mmHg</span>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
          <div className="text-[10.5px] text-slate-400">
            {t(language, 'clinicalCardiologyEcg.predictedBp')}
          </div>
          <div
            dir="ltr"
            className="mt-0.5 font-mono text-sm font-extrabold tabular-nums text-slate-100"
          >
            {sim.predictedSbp}/{sim.predictedDbp}
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
          <div className="text-[10.5px] text-slate-400">
            {t(language, 'clinicalCardiologyEcg.predictedCo')}
          </div>
          <div
            dir="ltr"
            className="mt-0.5 font-mono text-sm font-extrabold tabular-nums text-fuchsia-200"
          >
            {sim.predictedCo.toFixed(1)}{' '}
            <span className="text-[10px] font-normal text-slate-400">L/min</span>
          </div>
        </div>
      </div>

      {/* Live Clinical Hemodynamic Note */}
      <div
        className={`rounded-xl border px-3 py-2 text-xs leading-relaxed text-slate-100 ${noteBorder}`}
      >
        {language === 'fa' ? liveNoteFa : liveNoteEn}
      </div>
    </div>
  );
}

export function ClinicalCardiologyEcgModal() {
  const isOpen = useGameStore((state) => state.isClinicalCardiologyEcgOpen);
  const language = useGameStore((state) => state.language);
  const screen = useGameStore((state) => state.screen);
  const cardiology = useGameStore((state) => state.clinicalCardiologyEcg);

  const setClinicalCardiologyEcgOpen = useGameStore(
    (state) => state.setClinicalCardiologyEcgOpen,
  );
  const openClinicalCardiologyEcgCase = useGameStore(
    (state) => state.openClinicalCardiologyEcgCase,
  );
  const submitClinicalCardiologyEcgInterpretation = useGameStore(
    (state) => state.submitClinicalCardiologyEcgInterpretation,
  );
  const submitClinicalCardiologyEcgStrategy = useGameStore(
    (state) => state.submitClinicalCardiologyEcgStrategy,
  );
  const setClinicalCardiologyEcgPrimary = useGameStore(
    (state) => state.setClinicalCardiologyEcgPrimary,
  );
  const setClinicalCardiologyEcgSecondary = useGameStore(
    (state) => state.setClinicalCardiologyEcgSecondary,
  );
  const selectClinicalCardiologyEcgReassessment = useGameStore(
    (state) => state.selectClinicalCardiologyEcgReassessment,
  );
  const submitClinicalCardiologyEcgStabilization = useGameStore(
    (state) => state.submitClinicalCardiologyEcgStabilization,
  );
  const tickClinicalCardiologyEcg = useGameStore(
    (state) => state.tickClinicalCardiologyEcg,
  );
  const returnToClinicalCardiologyEcgHub = useGameStore(
    (state) => state.returnToClinicalCardiologyEcgHub,
  );
  const openClinicalCardiologyEcgComplete = useGameStore(
    (state) => state.openClinicalCardiologyEcgComplete,
  );
  const resetClinicalCardiologyEcg = useGameStore(
    (state) => state.resetClinicalCardiologyEcg,
  );
  const setScreen = useGameStore((state) => state.setScreen);
  const requestCameraFocus = useGameStore((state) => state.requestCameraFocus);

  const [filterCategory, setFilterCategory] =
    useState<CardiologyEcgFilterCategory>('all');

  const isCaseTicking =
    isOpen &&
    cardiology.view === 'case_active' &&
    cardiology.activeRun !== null;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setClinicalCardiologyEcgOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, setClinicalCardiologyEcgOpen]);

  useEffect(() => {
    if (!isCaseTicking) return;

    const intervalId = window.setInterval(() => {
      tickClinicalCardiologyEcg(1);
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isCaseTicking, cardiology.activeCaseId, tickClinicalCardiologyEcg]);

  if (!isOpen) {
    return null;
  }

  const dir = LANGUAGE_META[language].dir;
  const ForwardIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;
  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;
  const summary = computeClinicalCardiologyEcgSummary(cardiology);
  const rankTheme = RANK_THEME[summary.rank];

  const activeSpec = cardiology.activeCaseId
    ? getCardiologyEcgCaseSpec(cardiology.activeCaseId)
    : null;
  const activeRun = cardiology.activeRun;
  const lastResult = cardiology.lastResult;
  const debriefSpec = lastResult
    ? getCardiologyEcgCaseSpec(lastResult.caseId)
    : activeSpec;

  const filteredCases =
    filterCategory === 'all'
      ? CARDIOLOGY_ECG_CASE_LIST
      : CARDIOLOGY_ECG_CASE_LIST.filter(
          (item) => item.category === filterCategory,
        );

  const nextOpenCase =
    CARDIOLOGY_ECG_CASE_LIST.find((item) => !cardiology.caseResults[item.id]) ??
    null;

  const handleClose = () => {
    setClinicalCardiologyEcgOpen(false);
  };

  const handleInspectOrganIn3D = () => {
    if (!debriefSpec) return;
    setClinicalCardiologyEcgOpen(false);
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
      aria-labelledby="clinical-cardiology-ecg-title"
      onClick={handleClose}
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#050a14]/85 p-[max(0.75rem,env(safe-area-inset-top,0px))] pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] backdrop-blur-sm select-none"
    >
      <section
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[min(92dvh,860px)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-fuchsia-400/30 bg-[#0a1224] text-slate-100 shadow-[0_24px_64px_rgba(2,6,23,0.92)]"
      >
        {/* Sticky Modal Header */}
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-white/10 bg-[#0a1224] px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-fuchsia-400/35 bg-fuchsia-500/15 text-fuchsia-200">
              <Zap className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="clinical-cardiology-ecg-title"
                className="text-base font-bold tracking-tight text-slate-50 [text-wrap:balance] sm:text-lg"
              >
                {t(language, 'clinicalCardiologyEcg.title')}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {t(language, 'clinicalCardiologyEcg.subtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label={t(language, 'clinicalCardiologyEcg.close')}
            title={t(language, 'clinicalCardiologyEcg.close')}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 transition-colors duration-150 hover:border-fuchsia-300/45 hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          {/* =============================================================== */}
          {/* VIEW 1: CARDIOLOGY & CCU TELEMETRY HUB                          */}
          {/* =============================================================== */}
          {cardiology.view === 'hub' && (
            <div className="space-y-5">
              {/* 4-Column KPI Strip */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] font-medium text-slate-400">
                    {t(language, 'clinicalCardiologyEcg.casesCompleted')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-fuchsia-200"
                  >
                    {summary.completedCount}/{summary.totalCases}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] font-medium text-slate-400">
                    {t(language, 'clinicalCardiologyEcg.totalStars')}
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
                    {t(language, 'clinicalCardiologyEcg.avgAccuracy')}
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
                    {t(language, 'clinicalCardiologyEcg.currentRank')}
                  </div>
                  <div
                    className={`mt-1 truncate text-sm font-bold ${rankTheme.accent}`}
                  >
                    {t(
                      language,
                      `clinicalCardiologyEcg.rank.${summary.rank}.title`,
                    )}
                  </div>
                </div>
              </div>

              {/* Overall CCU Progress Bar */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400">
                  <span>{t(language, 'clinicalCardiologyEcg.labProgress')}</span>
                  <span
                    dir="ltr"
                    className="font-mono tabular-nums text-slate-200"
                  >
                    {summary.completedCount} / {summary.totalCases}
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={t(language, 'clinicalCardiologyEcg.labProgress')}
                  aria-valuemin={0}
                  aria-valuemax={summary.totalCases}
                  aria-valuenow={summary.completedCount}
                  className="h-1.5 overflow-hidden rounded-full bg-white/10"
                >
                  <div
                    className="h-full rounded-full bg-fuchsia-400 transition-[width] duration-300"
                    style={{
                      width: `${(summary.completedCount / summary.totalCases) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Training Note */}
              <div className="flex items-start gap-2.5 rounded-xl border border-fuchsia-300/20 bg-fuchsia-400/[0.06] px-3.5 py-2.5 text-xs leading-relaxed text-fuchsia-100/90">
                <Gauge
                  className="mt-0.5 h-4 w-4 shrink-0 text-fuchsia-300"
                  aria-hidden="true"
                />
                <p>{t(language, 'clinicalCardiologyEcg.trainingNote')}</p>
              </div>

              {/* Interactive Filter Controls */}
              <div
                role="tablist"
                aria-label={t(language, 'clinicalCardiologyEcg.title')}
                className="flex flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-slate-950/60 p-1"
              >
                {(
                  [
                    'all',
                    'tachyarrhythmia',
                    'conduction_block',
                    'hemodynamic_shock',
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
                      className={`min-h-[38px] flex-1 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-fuchsia-400 ${
                        isActive
                          ? 'bg-fuchsia-500/20 text-fuchsia-100 ring-1 ring-inset ring-fuchsia-400/45'
                          : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
                      }`}
                    >
                      {t(language, `clinicalCardiologyEcg.filter.${category}`)}
                    </button>
                  );
                })}
              </div>

              {/* CCU Patient Cases List */}
              <ol className="divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
                {filteredCases.map((item) => {
                  const best = cardiology.caseResults[item.id];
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
                              : 'border-fuchsia-400/40 bg-fuchsia-500/15 text-fuchsia-100'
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
                                  : 'font-semibold text-fuchsia-300'
                              }
                            >
                              {isDone
                                ? t(
                                    language,
                                    'clinicalCardiologyEcg.status.completed',
                                  )
                                : t(
                                    language,
                                    'clinicalCardiologyEcg.status.open',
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
                          onClick={() => openClinicalCardiologyEcgCase(item.id)}
                          className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-4 py-2 text-xs font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-400 active:scale-95 ${
                            isDone
                              ? 'border-white/15 bg-white/[0.05] text-slate-100 hover:border-fuchsia-300/50 hover:bg-white/[0.1]'
                              : 'border-fuchsia-400/60 bg-fuchsia-500/20 text-fuchsia-50 hover:border-fuchsia-300 hover:bg-fuchsia-500/30'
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
                              ? t(language, 'clinicalCardiologyEcg.retryCase')
                              : t(language, 'clinicalCardiologyEcg.startCase')}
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
                    onClick={resetClinicalCardiologyEcg}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-rose-300/45 hover:bg-rose-500/10 hover:text-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
                  >
                    <RotateCcw
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{t(language, 'clinicalCardiologyEcg.resetLab')}</span>
                  </button>
                ) : (
                  <div />
                )}

                {summary.isComplete ? (
                  <button
                    type="button"
                    onClick={openClinicalCardiologyEcgComplete}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-amber-300/60 bg-amber-400/20 px-5 py-2 text-xs font-bold text-amber-100 transition-colors hover:border-amber-200 hover:bg-amber-400/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:scale-95"
                  >
                    <Trophy
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      {t(language, 'clinicalCardiologyEcg.viewTranscript')}
                    </span>
                    <ForwardIcon
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </button>
                ) : nextOpenCase ? (
                  <button
                    type="button"
                    onClick={() =>
                      openClinicalCardiologyEcgCase(nextOpenCase.id)
                    }
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-fuchsia-400/65 bg-fuchsia-500/20 px-5 py-2 text-xs font-bold text-fuchsia-50 transition-colors hover:border-fuchsia-300 hover:bg-fuchsia-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-400 active:scale-95"
                  >
                    <Play
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      {t(language, 'clinicalCardiologyEcg.startCase')} (
                      {nextOpenCase.code})
                    </span>
                  </button>
                ) : null}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 2: ACTIVE CCU WORKUP (ECG -> STRATEGY -> STABILIZATION)    */}
          {/* =============================================================== */}
          {cardiology.view === 'case_active' && activeSpec && activeRun && (
            <div className="space-y-5">
              {/* Case Header & Timer */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-fuchsia-300">
                    <span dir="ltr" className="font-mono">
                      {activeSpec.code}
                    </span>
                    <span aria-hidden="true" className="mx-1.5 text-slate-500">
                      ·
                    </span>
                    <span>
                      {t(
                        language,
                        `clinicalCardiologyEcg.step.${activeRun.step}`,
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
                    className="h-3.5 w-3.5 text-fuchsia-300"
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
                        className={`rounded-xl border px-3 py-2 text-[11px] font-semibold ${
                          isCompleted
                            ? 'border-emerald-400/35 bg-emerald-500/[0.08] text-emerald-200'
                            : isCurrent
                              ? 'border-fuchsia-400/50 bg-fuchsia-500/15 text-fuchsia-100'
                              : 'border-white/10 bg-white/[0.02] text-slate-500'
                        }`}
                      >
                        <span className="block truncate">
                          {t(language, `clinicalCardiologyEcg.step.${stepId}`)}
                        </span>
                      </div>
                    );
                  },
                )}
              </div>

              {/* Patient Summary & Baseline Telemetry Strip */}
              <div className="space-y-3.5 rounded-2xl border border-white/10 bg-white/[0.025] p-4">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-400">
                  <HeartPulse
                    className="h-3.5 w-3.5 text-fuchsia-300"
                    aria-hidden="true"
                  />
                  <span>
                    {t(language, 'clinicalCardiologyEcg.patientSummary')}
                  </span>
                </div>
                <p className="text-sm leading-relaxed text-slate-100">
                  {language === 'fa'
                    ? activeSpec.clinicalSummaryFa
                    : activeSpec.clinicalSummaryEn}
                </p>

                <div className="border-t border-white/[0.08] pt-3">
                  <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
                    <Activity
                      className="h-3.5 w-3.5 text-fuchsia-300"
                      aria-hidden="true"
                    />
                    <span>
                      {t(language, 'clinicalCardiologyEcg.telemetryPanelTitle')}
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
                                `clinicalCardiologyEcg.metricStatus.${item.status}`,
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

              {/* STEP 1: ECG & HEMODYNAMIC INTERPRETATION */}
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
                            submitClinicalCardiologyEcgInterpretation(option.id)
                          }
                          className={`flex min-h-[48px] items-center justify-start rounded-xl border px-4 py-3 text-start text-xs font-semibold leading-relaxed transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-400 ${
                            alreadyTriedWrong
                              ? 'cursor-not-allowed border-rose-400/25 bg-rose-950/20 text-slate-500 line-through'
                              : 'border-white/15 bg-slate-900/80 text-slate-100 hover:border-fuchsia-300/60 hover:bg-fuchsia-500/15 active:scale-[0.99]'
                          }`}
                        >
                          {language === 'fa' ? option.labelFa : option.labelEn}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 2: ACUTE STABILIZATION STRATEGY */}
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
                          onClick={() =>
                            submitClinicalCardiologyEcgStrategy(option.id)
                          }
                          className={`flex min-h-[48px] items-center justify-start rounded-xl border px-4 py-3 text-start text-xs font-semibold leading-relaxed transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-400 ${
                            alreadyTriedWrong
                              ? 'cursor-not-allowed border-rose-400/25 bg-rose-950/20 text-slate-500 line-through'
                              : 'border-white/15 bg-slate-900/80 text-slate-100 hover:border-fuchsia-300/60 hover:bg-fuchsia-500/15 active:scale-[0.99]'
                          }`}
                        >
                          {language === 'fa' ? option.labelFa : option.labelEn}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 3: LIVE DUAL-CHANNEL ECG + HEMODYNAMIC TITRATION */}
              {activeRun.step === 'stabilization' && (
                <div className="space-y-4 border-t border-white/10 pt-4">
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-slate-50">
                      {language === 'fa'
                        ? activeSpec.titration.modeLabelFa
                        : activeSpec.titration.modeLabelEn}
                    </h4>
                    <p className="text-xs leading-relaxed text-slate-300">
                      <span className="font-semibold text-fuchsia-200">
                        {t(language, 'clinicalCardiologyEcg.targetGoalLabel')}:{' '}
                      </span>
                      {language === 'fa'
                        ? activeSpec.titration.targetGoalFa
                        : activeSpec.titration.targetGoalEn}
                    </p>
                  </div>

                  {/* Live Procedural Dual-Channel ECG + Arterial Pressure Monitor */}
                  <LiveEcgAndHemodynamicMonitor
                    spec={activeSpec}
                    selectedPrimary={activeRun.selectedPrimary}
                    selectedSecondary={activeRun.selectedSecondary}
                    language={language}
                  />

                  {/* Dual Interactive CCU Controls */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    {/* Primary Control */}
                    <div className="space-y-2.5 rounded-2xl border border-white/10 bg-white/[0.025] p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-100">
                          {language === 'fa'
                            ? activeSpec.titration.primaryControl.labelFa
                            : activeSpec.titration.primaryControl.labelEn}
                        </span>
                        <span
                          dir="ltr"
                          className="font-mono text-sm font-extrabold tabular-nums text-fuchsia-200"
                        >
                          {formatControlValue(
                            activeRun.selectedPrimary,
                            activeSpec.titration.primaryControl.decimals,
                          )}{' '}
                          <span className="text-[11px] font-normal text-slate-400">
                            {activeSpec.titration.primaryControl.unit}
                          </span>
                        </span>
                      </div>

                      <div dir="ltr" className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setClinicalCardiologyEcgPrimary(
                              activeRun.selectedPrimary -
                                activeSpec.titration.primaryControl.step,
                            )
                          }
                          aria-label={t(
                            language,
                            'clinicalCardiologyEcg.decreaseControl',
                          )}
                          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-slate-900 text-slate-200 transition-colors hover:border-fuchsia-300/60 hover:bg-fuchsia-500/15 active:scale-95"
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
                            setClinicalCardiologyEcgPrimary(
                              Number(event.target.value),
                            )
                          }
                          className="h-2 w-full cursor-pointer accent-fuchsia-400"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setClinicalCardiologyEcgPrimary(
                              activeRun.selectedPrimary +
                                activeSpec.titration.primaryControl.step,
                            )
                          }
                          aria-label={t(
                            language,
                            'clinicalCardiologyEcg.increaseControl',
                          )}
                          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-slate-900 text-slate-200 transition-colors hover:border-fuchsia-300/60 hover:bg-fuchsia-500/15 active:scale-95"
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

                    {/* Secondary Control */}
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
                          {formatControlValue(
                            activeRun.selectedSecondary,
                            activeSpec.titration.secondaryControl.decimals,
                          )}{' '}
                          <span className="text-[11px] font-normal text-slate-400">
                            {activeSpec.titration.secondaryControl.unit}
                          </span>
                        </span>
                      </div>

                      <div dir="ltr" className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setClinicalCardiologyEcgSecondary(
                              activeRun.selectedSecondary -
                                activeSpec.titration.secondaryControl.step,
                            )
                          }
                          aria-label={t(
                            language,
                            'clinicalCardiologyEcg.decreaseControl',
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
                            setClinicalCardiologyEcgSecondary(
                              Number(event.target.value),
                            )
                          }
                          className="h-2 w-full cursor-pointer accent-cyan-400"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setClinicalCardiologyEcgSecondary(
                              activeRun.selectedSecondary +
                                activeSpec.titration.secondaryControl.step,
                            )
                          }
                          aria-label={t(
                            language,
                            'clinicalCardiologyEcg.increaseControl',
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

                  {/* CCU Reassessment Selection */}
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
                              selectClinicalCardiologyEcgReassessment(option.id)
                            }
                            className={`flex min-h-[44px] items-center justify-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-start text-xs font-semibold leading-relaxed transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-400 ${
                              alreadyTriedWrong
                                ? 'cursor-not-allowed border-rose-400/25 bg-rose-950/20 text-slate-500 line-through'
                                : isSelected
                                  ? 'border-fuchsia-300/70 bg-fuchsia-500/20 text-fuchsia-50'
                                  : 'border-white/15 bg-slate-900/80 text-slate-200 hover:border-fuchsia-400/45 hover:bg-white/[0.06]'
                            }`}
                          >
                            <ClipboardCheck
                              className={`h-4 w-4 shrink-0 ${
                                isSelected ? 'text-fuchsia-300' : 'text-slate-500'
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
                    onClick={submitClinicalCardiologyEcgStabilization}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-emerald-400/65 bg-emerald-500/20 px-5 py-2.5 text-xs font-bold text-emerald-50 transition-colors hover:border-emerald-300 hover:bg-emerald-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 active:scale-[0.99]"
                  >
                    <CheckCircle2
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      {t(language, 'clinicalCardiologyEcg.confirmOrderBtn')}
                    </span>
                  </button>
                </div>
              )}

              {/* Active Case Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-[11px] text-slate-400">
                <button
                  type="button"
                  onClick={returnToClinicalCardiologyEcgHub}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:border-white/25 hover:text-white"
                >
                  <BackIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t(language, 'clinicalCardiologyEcg.backToHub')}</span>
                </button>

                <div className="flex items-center gap-3 font-mono tabular-nums">
                  <span>
                    {t(language, 'clinicalCardiologyEcg.diagnosticMistakes')}:{' '}
                    <strong className="text-slate-200">
                      {activeRun.diagnosticMistakes}
                    </strong>
                  </span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span>
                    {t(language, 'clinicalCardiologyEcg.titrationMistakes')}:{' '}
                    <strong className="text-slate-200">
                      {activeRun.titrationMistakes}
                    </strong>
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 3: CASE DEBRIEF & 3D CARDIAC ORGAN INSPECTION              */}
          {/* =============================================================== */}
          {cardiology.view === 'case_debrief' && lastResult && debriefSpec && (
            <div className="space-y-5">
              <div className="flex flex-col items-center rounded-2xl border border-emerald-400/35 bg-emerald-500/[0.08] px-5 py-5 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-300/45 bg-emerald-400/20 text-emerald-200">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="mt-3 text-base font-bold text-slate-50 sm:text-lg">
                  {t(language, 'clinicalCardiologyEcg.debriefTitle')}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">
                  {t(language, 'clinicalCardiologyEcg.debriefSubtitle')}
                </p>
                <div className="mt-4">
                  <StarStrip earned={lastResult.stars} size="lg" />
                </div>
              </div>

              {/* 4-Column Case Metrics */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalCardiologyEcg.caseScore')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-fuchsia-200"
                  >
                    {lastResult.score}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalCardiologyEcg.interpretationAccuracy')}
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
                    {t(language, 'clinicalCardiologyEcg.hemodynamicPrecision')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-amber-200"
                  >
                    {lastResult.hemodynamicPrecisionPercent}%
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalCardiologyEcg.finalTelemetryLabel')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-xs font-extrabold tabular-nums text-slate-100"
                  >
                    HR {lastResult.finalHr} · MAP {lastResult.finalMap}
                  </div>
                </div>
              </div>

              {/* Cardiology Pearl */}
              <div className="rounded-2xl border border-fuchsia-400/30 bg-fuchsia-500/[0.07] p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-fuchsia-200">
                  <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t(language, 'clinicalCardiologyEcg.clinicalPearl')}</span>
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
                <span>
                  {t(language, 'clinicalCardiologyEcg.inspectOrgan3d')}
                </span>
              </button>

              {/* Debrief Navigation Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-4">
                <button
                  type="button"
                  onClick={returnToClinicalCardiologyEcgHub}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-semibold text-slate-200 transition-colors hover:border-white/30 hover:text-white"
                >
                  <BackIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t(language, 'clinicalCardiologyEcg.backToHub')}</span>
                </button>

                {summary.isComplete ? (
                  <button
                    type="button"
                    onClick={openClinicalCardiologyEcgComplete}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-amber-300/60 bg-amber-400/20 px-5 py-2 text-xs font-bold text-amber-100 transition-colors hover:border-amber-200 hover:bg-amber-400/30 active:scale-95"
                  >
                    <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {t(language, 'clinicalCardiologyEcg.viewTranscript')}
                    </span>
                    <ForwardIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : nextOpenCase ? (
                  <button
                    type="button"
                    onClick={() =>
                      openClinicalCardiologyEcgCase(nextOpenCase.id)
                    }
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-fuchsia-400/65 bg-fuchsia-500/20 px-5 py-2 text-xs font-bold text-fuchsia-50 transition-colors hover:border-fuchsia-300 hover:bg-fuchsia-500/30 active:scale-95"
                  >
                    <span>
                      {t(language, 'clinicalCardiologyEcg.nextCase')} (
                      {nextOpenCase.code})
                    </span>
                    <ForwardIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            </div>
          )}

          {/* =============================================================== */}
          {/* VIEW 4: FULL CARDIOLOGY TRANSCRIPT (ALL 5 CASES COMPLETE)       */}
          {/* =============================================================== */}
          {cardiology.view === 'lab_complete' && (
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
                  {t(language, 'clinicalCardiologyEcg.completeTitle')}
                </p>
                <h3
                  className={`mt-1 text-lg font-extrabold sm:text-xl ${rankTheme.accent}`}
                >
                  {t(
                    language,
                    `clinicalCardiologyEcg.rank.${summary.rank}.title`,
                  )}
                </h3>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-200">
                  {t(
                    language,
                    `clinicalCardiologyEcg.rank.${summary.rank}.desc`,
                  )}
                </p>
              </div>

              {/* 4-Column Overall Summary */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalCardiologyEcg.totalScore')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-fuchsia-200"
                  >
                    {summary.totalScore}
                  </div>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="text-[11px] text-slate-400">
                    {t(language, 'clinicalCardiologyEcg.totalStars')}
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
                    {t(language, 'clinicalCardiologyEcg.interpretationAccuracy')}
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
                    {t(language, 'clinicalCardiologyEcg.hemodynamicPrecision')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-cyan-200"
                  >
                    {summary.averageHemodynamicPrecision}%
                  </div>
                </div>
              </div>

              {/* Case-by-case breakdown */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-300">
                  {t(language, 'clinicalCardiologyEcg.caseBreakdown')}
                </h4>
                <ol className="divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
                  {CARDIOLOGY_ECG_CASE_LIST.map((item) => {
                    const res = cardiology.caseResults[item.id];
                    return (
                      <li
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs"
                      >
                        <div className="min-w-0">
                          <span
                            dir="ltr"
                            className="font-mono font-bold text-fuchsia-300"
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
                              HR {res.finalHr} · MAP {res.finalMap} ·{' '}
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
                  onClick={resetClinicalCardiologyEcg}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-slate-300 transition-colors hover:border-rose-300/45 hover:bg-rose-500/10 hover:text-rose-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t(language, 'clinicalCardiologyEcg.resetLab')}</span>
                </button>

                <button
                  type="button"
                  onClick={returnToClinicalCardiologyEcgHub}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-fuchsia-400/60 bg-fuchsia-500/20 px-5 py-2 text-xs font-bold text-fuchsia-50 transition-colors hover:border-fuchsia-300 hover:bg-fuchsia-500/30 active:scale-95"
                >
                  <BackIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t(language, 'clinicalCardiologyEcg.backToHub')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default ClinicalCardiologyEcgModal;
