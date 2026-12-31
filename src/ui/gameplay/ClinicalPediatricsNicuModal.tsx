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
  Thermometer,
  Trophy,
  X,
} from 'lucide-react';
import { useGameStore } from '../../store/gameStore';
import {
  PEDIATRICS_NICU_CASE_LIST,
  type PedPrimaryZone,
  type PedSecondaryZone,
  type PediatricsNicuCaseSpec,
  type PediatricsNicuFilterCategory,
  type PediatricsNicuRank,
  type PediatricsNicuTelemetryMetric,
  computeClinicalPediatricsNicuSummary,
  getPediatricsNicuCaseSpec,
  simulatePediatricsNicuTelemetry,
} from '../../gameplay/clinicalPediatricsNicu';
import { LANGUAGE_META, t } from '../../i18n/translations';

const RANK_THEME: Record<
  PediatricsNicuRank,
  {
    border: string;
    surface: string;
    accent: string;
    iconBg: string;
  }
> = {
  pediatric_intern: {
    border: 'border-slate-400/35',
    surface: 'bg-slate-800/35',
    accent: 'text-slate-200',
    iconBg: 'border-slate-400/40 bg-slate-500/15 text-slate-200',
  },
  nicu_picu_fellow: {
    border: 'border-amber-400/45',
    surface: 'bg-amber-950/30',
    accent: 'text-amber-200',
    iconBg: 'border-amber-400/45 bg-amber-500/15 text-amber-200',
  },
  pediatric_intensivist: {
    border: 'border-emerald-400/50',
    surface: 'bg-emerald-950/30',
    accent: 'text-emerald-200',
    iconBg: 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200',
  },
  chief_pediatrics_nicu: {
    border: 'border-blue-300/60',
    surface: 'bg-blue-500/[0.11]',
    accent: 'text-blue-200',
    iconBg: 'border-blue-300/50 bg-blue-400/20 text-blue-200',
  },
};

function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function formatMetricValue(value: number, decimals: number): string {
  return decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));
}

function getMetricStatusClasses(
  status: PediatricsNicuTelemetryMetric['status'],
): {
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

function getPrimaryZoneStyle(zone: PedPrimaryZone): {
  stroke: string;
  text: string;
  glyph: string;
} {
  switch (zone) {
    case 'target':
      return { stroke: '#34d399', text: 'text-emerald-300', glyph: '●' };
    case 'low_hazard':
      return { stroke: '#f59e0b', text: 'text-amber-300', glyph: '▼' };
    default:
      return { stroke: '#60a5fa', text: 'text-blue-300', glyph: '▲' };
  }
}

function getSecondaryZoneStyle(zone: PedSecondaryZone): {
  stroke: string;
  text: string;
  glyph: string;
} {
  switch (zone) {
    case 'target':
      return { stroke: '#38bdf8', text: 'text-sky-300', glyph: '●' };
    case 'low_hazard':
      return { stroke: '#fbbf24', text: 'text-amber-300', glyph: '▼' };
    default:
      return { stroke: '#fb7185', text: 'text-rose-300', glyph: '▲' };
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
                ? 'border-blue-300/50 bg-blue-400/15 text-blue-300'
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

function LivePediatricsNicuTelemetryMonitor({
  spec,
  selectedPrimary,
  selectedSecondary,
  language,
}: {
  spec: PediatricsNicuCaseSpec;
  selectedPrimary: number;
  selectedSecondary: number;
  language: 'fa' | 'en';
}) {
  const sim = useMemo(
    () =>
      simulatePediatricsNicuTelemetry(spec, selectedPrimary, selectedSecondary),
    [spec, selectedPrimary, selectedSecondary],
  );
  const primaryStyle = getPrimaryZoneStyle(sim.primaryZone);
  const secondaryStyle = getSecondaryZoneStyle(sim.secondaryZone);

  // Dual-channel SVG layout: width 520, height 188
  // Channel 1 (Primary Neonatal/Pediatric Metric over 12h): y in [14, 82]
  // Channel 2 (Coupled Secondary Safety Guard Metric over 12h): y in [98, 164]
  const plotLeft = 48;
  const plotRight = 504;
  const plotW = plotRight - plotLeft;

  const pTop = 14;
  const pBottom = 82;
  const pH = pBottom - pTop;
  const pMin = spec.titration.primaryAxisMin;
  const pMax = spec.titration.primaryAxisMax;
  const pRange = Math.max(0.1, pMax - pMin);
  const yFromPrimary = (val: number) =>
    pBottom - ((Math.min(pMax, Math.max(pMin, val)) - pMin) / pRange) * pH;

  const sTop = 98;
  const sBottom = 164;
  const sH = sBottom - sTop;
  const sMin = spec.titration.secondaryAxisMin;
  const sMax = spec.titration.secondaryAxisMax;
  const sRange = Math.max(0.1, sMax - sMin);
  const yFromSecondary = (val: number) =>
    sBottom - ((Math.min(sMax, Math.max(sMin, val)) - sMin) / sRange) * sH;

  const primaryPathD = sim.primaryPoints
    .map((pt, idx) => {
      const x = plotLeft + (pt.h / 12) * plotW;
      const y = yFromPrimary(pt.value);
      return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  const primaryAreaD = `${primaryPathD} L${plotRight.toFixed(1)} ${pBottom.toFixed(1)} L${plotLeft.toFixed(1)} ${pBottom.toFixed(1)} Z`;

  const secondaryPathD = sim.secondaryPoints
    .map((pt, idx) => {
      const x = plotLeft + (pt.h / 12) * plotW;
      const y = yFromSecondary(pt.value);
      return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');

  const secondaryAreaD = `${secondaryPathD} L${plotRight.toFixed(1)} ${sBottom.toFixed(1)} L${plotLeft.toFixed(1)} ${sBottom.toFixed(1)} Z`;

  const primaryBandTopY = yFromPrimary(spec.titration.targetPrimaryMax);
  const primaryBandBottomY = yFromPrimary(spec.titration.targetPrimaryMin);
  const secondaryBandTopY = yFromSecondary(spec.titration.targetSecondaryMax);
  const secondaryBandBottomY = yFromSecondary(spec.titration.targetSecondaryMin);

  const primaryToPct = (val: number) =>
    Math.min(100, Math.max(0, ((val - pMin) / pRange) * 100));
  const targetStartPct = primaryToPct(spec.titration.targetPrimaryMin);
  const targetEndPct = primaryToPct(spec.titration.targetPrimaryMax);
  const currentPrimaryPct = primaryToPct(sim.predictedPrimaryMetric);

  let liveNoteFa = spec.titration.targetNoteFa;
  let liveNoteEn = spec.titration.targetNoteEn;
  let noteBorder = 'border-emerald-400/35 bg-emerald-500/[0.08]';

  if (sim.primaryZone === 'high_hazard') {
    liveNoteFa = spec.titration.highPrimaryNoteFa;
    liveNoteEn = spec.titration.highPrimaryNoteEn;
    noteBorder = 'border-rose-400/40 bg-rose-500/[0.09]';
  } else if (sim.primaryZone === 'low_hazard') {
    liveNoteFa = spec.titration.lowPrimaryNoteFa;
    liveNoteEn = spec.titration.lowPrimaryNoteEn;
    noteBorder = 'border-amber-400/40 bg-amber-500/[0.09]';
  } else if (sim.secondaryZone === 'low_hazard') {
    liveNoteFa = spec.titration.lowSecondaryNoteFa;
    liveNoteEn = spec.titration.lowSecondaryNoteEn;
    noteBorder = 'border-amber-400/40 bg-amber-500/[0.09]';
  } else if (sim.secondaryZone === 'high_hazard') {
    liveNoteFa = spec.titration.highSecondaryNoteFa;
    liveNoteEn = spec.titration.highSecondaryNoteEn;
    noteBorder = 'border-rose-400/40 bg-rose-500/[0.09]';
  } else if (sim.extraHazard || sim.patientUnstable) {
    liveNoteFa = spec.titration.extraHazardNoteFa;
    liveNoteEn = spec.titration.extraHazardNoteEn;
    noteBorder = 'border-amber-400/40 bg-amber-500/[0.09]';
  }

  const formattedPrimary = formatMetricValue(
    sim.predictedPrimaryMetric,
    spec.titration.primaryMetricDecimals,
  );
  const formattedSecondary = formatMetricValue(
    sim.predictedSecondaryMetric,
    spec.titration.secondaryMetricDecimals,
  );

  return (
    <div className="space-y-3 rounded-2xl border border-blue-400/25 bg-[#060d1c] p-3.5 sm:p-4">
      {/* Header row with dual-coded non-hue-only status */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-blue-100">
          {t(language, 'clinicalPediatricsNicu.monitorTitle')}
        </span>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] font-bold">
          <span
            className={`inline-flex items-center gap-1 ${primaryStyle.text}`}
          >
            <span aria-hidden="true">{primaryStyle.glyph}</span>
            <span>
              {t(
                language,
                `clinicalPediatricsNicu.primaryZone.${sim.primaryZone}`,
              )}
            </span>
          </span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span
            className={`inline-flex items-center gap-1 ${secondaryStyle.text}`}
          >
            <span aria-hidden="true">{secondaryStyle.glyph}</span>
            <span>
              {t(
                language,
                `clinicalPediatricsNicu.secondaryZone.${sim.secondaryZone}`,
              )}
            </span>
          </span>
        </div>
      </div>

      {/* Procedural SVG Dual-Channel 12-Hour NICU/PICU Telemetry */}
      <svg
        viewBox="0 0 520 188"
        role="img"
        aria-label={t(language, 'clinicalPediatricsNicu.monitorTitle')}
        className="block h-44 w-full sm:h-48"
      >
        {/* Subtle vertical 2-hour gridlines */}
        {[2, 4, 6, 8, 10].map((hr) => {
          const x = plotLeft + (hr / 12) * plotW;
          return (
            <line
              key={hr}
              x1={x}
              y1={pTop}
              x2={x}
              y2={sBottom}
              stroke="#1e293b"
              strokeWidth="0.9"
              strokeDasharray="3 3"
            />
          );
        })}

        {/* Safe Primary Target Band */}
        <rect
          x={plotLeft}
          y={primaryBandTopY}
          width={plotW}
          height={Math.max(4, primaryBandBottomY - primaryBandTopY)}
          fill="#10b981"
          fillOpacity="0.14"
        />
        <line
          x1={plotLeft}
          y1={primaryBandTopY}
          x2={plotRight}
          y2={primaryBandTopY}
          stroke="#34d399"
          strokeOpacity="0.5"
          strokeDasharray="4 4"
          strokeWidth="1"
        />
        <line
          x1={plotLeft}
          y1={primaryBandBottomY}
          x2={plotRight}
          y2={primaryBandBottomY}
          stroke="#34d399"
          strokeOpacity="0.5"
          strokeDasharray="4 4"
          strokeWidth="1"
        />

        {/* Primary axes & trajectory */}
        <line
          x1={plotLeft}
          y1={pTop}
          x2={plotLeft}
          y2={pBottom}
          stroke="#334155"
          strokeWidth="1.1"
        />
        <line
          x1={plotLeft}
          y1={pBottom}
          x2={plotRight}
          y2={pBottom}
          stroke="#334155"
          strokeWidth="1.1"
        />
        <path d={primaryAreaD} fill={primaryStyle.stroke} fillOpacity="0.14" />
        <path
          d={primaryPathD}
          fill="none"
          stroke={primaryStyle.stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        <text
          x={plotLeft + 6}
          y={pTop + 10}
          fontSize="9.5"
          fontFamily="monospace"
          fontWeight="700"
          fill="#bfdbfe"
        >
          {spec.titration.primaryMetricShort} · {formattedPrimary}{' '}
          {spec.titration.primaryMetricUnit} (TARGET{' '}
          {formatMetricValue(
            spec.titration.targetPrimaryMin,
            spec.titration.primaryMetricDecimals,
          )}
          –
          {formatMetricValue(
            spec.titration.targetPrimaryMax,
            spec.titration.primaryMetricDecimals,
          )}
          )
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

        {/* Safe Secondary Target Band */}
        <rect
          x={plotLeft}
          y={secondaryBandTopY}
          width={plotW}
          height={Math.max(4, secondaryBandBottomY - secondaryBandTopY)}
          fill="#0ea5e9"
          fillOpacity="0.14"
        />
        <line
          x1={plotLeft}
          y1={secondaryBandTopY}
          x2={plotRight}
          y2={secondaryBandTopY}
          stroke="#38bdf8"
          strokeOpacity="0.45"
          strokeDasharray="4 4"
          strokeWidth="1"
        />
        <line
          x1={plotLeft}
          y1={secondaryBandBottomY}
          x2={plotRight}
          y2={secondaryBandBottomY}
          stroke="#38bdf8"
          strokeOpacity="0.45"
          strokeDasharray="4 4"
          strokeWidth="1"
        />

        {/* Secondary axes & trajectory */}
        <line
          x1={plotLeft}
          y1={sTop}
          x2={plotLeft}
          y2={sBottom}
          stroke="#334155"
          strokeWidth="1.1"
        />
        <line
          x1={plotLeft}
          y1={sBottom}
          x2={plotRight}
          y2={sBottom}
          stroke="#334155"
          strokeWidth="1.1"
        />
        <path
          d={secondaryAreaD}
          fill={secondaryStyle.stroke}
          fillOpacity="0.15"
        />
        <path
          d={secondaryPathD}
          fill="none"
          stroke={secondaryStyle.stroke}
          strokeWidth="2.2"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        <text
          x={plotLeft + 6}
          y={sTop + 10}
          fontSize="9.5"
          fontFamily="monospace"
          fontWeight="700"
          fill="#bae6fd"
        >
          {spec.titration.secondaryMetricShort} · {formattedSecondary}{' '}
          {spec.titration.secondaryMetricUnit} (TARGET{' '}
          {formatMetricValue(
            spec.titration.targetSecondaryMin,
            spec.titration.secondaryMetricDecimals,
          )}
          –
          {formatMetricValue(
            spec.titration.targetSecondaryMax,
            spec.titration.secondaryMetricDecimals,
          )}
          )
        </text>

        {/* Left Y-axis ticks */}
        <g fontSize="9" fontFamily="monospace" fill="#94a3b8" textAnchor="end">
          <text x={plotLeft - 5} y={pTop + 6}>
            {formatMetricValue(pMax, spec.titration.primaryMetricDecimals)}
          </text>
          <text
            x={plotLeft - 5}
            y={yFromPrimary(spec.titration.primaryAxisMid) + 3}
          >
            {formatMetricValue(
              spec.titration.primaryAxisMid,
              spec.titration.primaryMetricDecimals,
            )}
          </text>
          <text x={plotLeft - 5} y={pBottom + 3}>
            {formatMetricValue(pMin, spec.titration.primaryMetricDecimals)}
          </text>
          <text x={plotLeft - 5} y={sTop + 6}>
            {formatMetricValue(sMax, spec.titration.secondaryMetricDecimals)}
          </text>
          <text
            x={plotLeft - 5}
            y={yFromSecondary(spec.titration.secondaryAxisMid) + 3}
          >
            {formatMetricValue(
              spec.titration.secondaryAxisMid,
              spec.titration.secondaryMetricDecimals,
            )}
          </text>
          <text x={plotLeft - 5} y={sBottom + 3}>
            {formatMetricValue(sMin, spec.titration.secondaryMetricDecimals)}
          </text>
        </g>

        {/* X-axis 12-hour ticks */}
        <g
          fontSize="9.5"
          fontFamily="monospace"
          fill="#94a3b8"
          textAnchor="middle"
        >
          {[0, 2, 4, 6, 8, 10, 12].map((hr) => (
            <text
              key={hr}
              x={plotLeft + (hr / 12) * plotW}
              y={sBottom + 16}
            >
              {hr}h
            </text>
          ))}
        </g>
      </svg>

      {/* Primary Target Band Linear Scale */}
      <div dir="ltr" className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-1 font-mono text-[10px] text-slate-400">
          <span>
            {spec.titration.primaryMetricShort}{' '}
            {formatMetricValue(pMin, spec.titration.primaryMetricDecimals)}
          </span>
          <span className="text-emerald-300">
            Target{' '}
            {formatMetricValue(
              spec.titration.targetPrimaryMin,
              spec.titration.primaryMetricDecimals,
            )}
            –
            {formatMetricValue(
              spec.titration.targetPrimaryMax,
              spec.titration.primaryMetricDecimals,
            )}{' '}
            {spec.titration.primaryMetricUnit}
          </span>
          <span>
            {formatMetricValue(pMax, spec.titration.primaryMetricDecimals)}
          </span>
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
              left: `${currentPrimaryPct}%`,
              backgroundColor: primaryStyle.stroke,
            }}
          />
        </div>
      </div>

      {/* 4-Column Live Predicted NICU/PICU Telemetry Strip */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="min-w-0 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
          <div className="truncate text-[10.5px] text-slate-400">
            {language === 'fa'
              ? spec.titration.primaryMetricLabelFa
              : spec.titration.primaryMetricLabelEn}
          </div>
          <div
            dir="ltr"
            className={`mt-0.5 font-mono text-sm font-extrabold tabular-nums ${primaryStyle.text}`}
          >
            {formattedPrimary}{' '}
            <span className="text-[10px] font-normal text-slate-400">
              {spec.titration.primaryMetricUnit}
            </span>
          </div>
        </div>

        <div className="min-w-0 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
          <div className="truncate text-[10.5px] text-slate-400">
            {language === 'fa'
              ? spec.titration.secondaryMetricLabelFa
              : spec.titration.secondaryMetricLabelEn}
          </div>
          <div
            dir="ltr"
            className={`mt-0.5 font-mono text-sm font-extrabold tabular-nums ${secondaryStyle.text}`}
          >
            {formattedSecondary}{' '}
            <span className="text-[10px] font-normal text-slate-400">
              {spec.titration.secondaryMetricUnit}
            </span>
          </div>
        </div>

        <div className="min-w-0 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
          <div className="truncate text-[10.5px] text-slate-400">
            {language === 'fa'
              ? spec.titration.clinicalIndexLabelFa
              : spec.titration.clinicalIndexLabelEn}
          </div>
          <div
            dir="ltr"
            className="mt-0.5 truncate font-mono text-xs font-extrabold tabular-nums text-slate-100"
          >
            {sim.clinicalIndexText}
          </div>
        </div>

        <div className="min-w-0 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
          <div className="truncate text-[10.5px] text-slate-400">
            {t(language, 'clinicalPediatricsNicu.organStatusLabel')}
          </div>
          <div
            className={`mt-0.5 text-xs font-extrabold leading-snug ${
              sim.patientUnstable ? 'text-rose-300' : 'text-emerald-300'
            }`}
          >
            {t(
              language,
              sim.patientUnstable
                ? 'clinicalPediatricsNicu.organUnstable'
                : 'clinicalPediatricsNicu.organStabilized',
            )}
          </div>
        </div>
      </div>

      {/* Live NICU/PICU Clinical Guidance */}
      <div
        className={`rounded-xl border px-3 py-2 text-xs leading-relaxed text-slate-100 ${noteBorder}`}
      >
        {language === 'fa' ? liveNoteFa : liveNoteEn}
      </div>
    </div>
  );
}

export function ClinicalPediatricsNicuModal() {
  const isOpen = useGameStore((state) => state.isClinicalPediatricsNicuOpen);
  const language = useGameStore((state) => state.language);
  const screen = useGameStore((state) => state.screen);
  const pediatricsNicu = useGameStore((state) => state.clinicalPediatricsNicu);

  const setClinicalPediatricsNicuOpen = useGameStore(
    (state) => state.setClinicalPediatricsNicuOpen,
  );
  const openClinicalPediatricsNicuCase = useGameStore(
    (state) => state.openClinicalPediatricsNicuCase,
  );
  const submitClinicalPediatricsNicuInterpretation = useGameStore(
    (state) => state.submitClinicalPediatricsNicuInterpretation,
  );
  const submitClinicalPediatricsNicuStrategy = useGameStore(
    (state) => state.submitClinicalPediatricsNicuStrategy,
  );
  const setClinicalPediatricsNicuPrimary = useGameStore(
    (state) => state.setClinicalPediatricsNicuPrimary,
  );
  const setClinicalPediatricsNicuSecondary = useGameStore(
    (state) => state.setClinicalPediatricsNicuSecondary,
  );
  const selectClinicalPediatricsNicuReassessment = useGameStore(
    (state) => state.selectClinicalPediatricsNicuReassessment,
  );
  const submitClinicalPediatricsNicuStabilization = useGameStore(
    (state) => state.submitClinicalPediatricsNicuStabilization,
  );
  const tickClinicalPediatricsNicu = useGameStore(
    (state) => state.tickClinicalPediatricsNicu,
  );
  const returnToClinicalPediatricsNicuHub = useGameStore(
    (state) => state.returnToClinicalPediatricsNicuHub,
  );
  const openClinicalPediatricsNicuComplete = useGameStore(
    (state) => state.openClinicalPediatricsNicuComplete,
  );
  const resetClinicalPediatricsNicu = useGameStore(
    (state) => state.resetClinicalPediatricsNicu,
  );
  const setScreen = useGameStore((state) => state.setScreen);
  const requestCameraFocus = useGameStore((state) => state.requestCameraFocus);

  const [filterCategory, setFilterCategory] =
    useState<PediatricsNicuFilterCategory>('all');

  const isCaseTicking =
    isOpen &&
    pediatricsNicu.view === 'case_active' &&
    pediatricsNicu.activeRun !== null;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setClinicalPediatricsNicuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, setClinicalPediatricsNicuOpen]);

  useEffect(() => {
    if (!isCaseTicking) return;

    const intervalId = window.setInterval(() => {
      tickClinicalPediatricsNicu(1);
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [isCaseTicking, pediatricsNicu.activeCaseId, tickClinicalPediatricsNicu]);

  if (!isOpen) {
    return null;
  }

  const dir = LANGUAGE_META[language].dir;
  const ForwardIcon = dir === 'rtl' ? ArrowLeft : ArrowRight;
  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;
  const summary = computeClinicalPediatricsNicuSummary(pediatricsNicu);
  const rankTheme = RANK_THEME[summary.rank];

  const activeSpec = pediatricsNicu.activeCaseId
    ? getPediatricsNicuCaseSpec(pediatricsNicu.activeCaseId)
    : null;
  const activeRun = pediatricsNicu.activeRun;
  const lastResult = pediatricsNicu.lastResult;
  const debriefSpec = lastResult
    ? getPediatricsNicuCaseSpec(lastResult.caseId)
    : activeSpec;

  const filteredCases =
    filterCategory === 'all'
      ? PEDIATRICS_NICU_CASE_LIST
      : PEDIATRICS_NICU_CASE_LIST.filter(
          (item) => item.category === filterCategory,
        );

  const nextOpenCase =
    PEDIATRICS_NICU_CASE_LIST.find(
      (item) => !pediatricsNicu.caseResults[item.id],
    ) ?? null;

  const handleClose = () => {
    setClinicalPediatricsNicuOpen(false);
  };

  const handleInspectOrganIn3D = () => {
    if (!debriefSpec) return;
    setClinicalPediatricsNicuOpen(false);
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
      aria-labelledby="clinical-pediatrics-nicu-title"
      onClick={handleClose}
      onPointerDown={(event) => event.stopPropagation()}
      onWheel={(event) => event.stopPropagation()}
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#050a14]/85 pt-[max(0.75rem,env(safe-area-inset-top,0px))] pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] pl-[max(0.75rem,env(safe-area-inset-left,0px))] pr-[max(0.75rem,env(safe-area-inset-right,0px))] backdrop-blur-sm select-none"
    >
      <section
        onClick={(event) => event.stopPropagation()}
        onPointerDown={(event) => event.stopPropagation()}
        onWheel={(event) => event.stopPropagation()}
        className="flex max-h-[min(90dvh,860px)] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-blue-400/30 bg-[#0a1224] text-slate-100 shadow-[0_24px_64px_rgba(2,6,23,0.92)]"
      >
        {/* Sticky Modal Header */}
        <header className="flex shrink-0 items-start justify-between gap-3 border-b border-white/10 bg-[#0a1224] px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-400/35 bg-blue-500/15 text-blue-200">
              <Thermometer className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="clinical-pediatrics-nicu-title"
                className="text-base font-bold tracking-tight text-slate-50 [text-wrap:balance] sm:text-lg"
              >
                {t(language, 'clinicalPediatricsNicu.title')}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {t(language, 'clinicalPediatricsNicu.subtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label={t(language, 'clinicalPediatricsNicu.close')}
            title={t(language, 'clinicalPediatricsNicu.close')}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-slate-300 transition-colors duration-150 hover:border-blue-300/45 hover:bg-white/[0.08] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-x-hidden overflow-y-auto overscroll-contain touch-pan-y px-4 py-4 sm:px-6 sm:py-5">
          {/* VIEW 1: PEDIATRICS, NICU & PICU HUB */}
          {pediatricsNicu.view === 'hub' && (
            <div className="space-y-5">
              {/* 4-Column KPI Strip */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="min-w-0 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="truncate text-[11px] font-medium text-slate-400">
                    {t(language, 'clinicalPediatricsNicu.casesCompleted')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-blue-200"
                  >
                    {summary.completedCount}/{summary.totalCases}
                  </div>
                </div>

                <div className="min-w-0 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="truncate text-[11px] font-medium text-slate-400">
                    {t(language, 'clinicalPediatricsNicu.totalStars')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-amber-300"
                  >
                    {summary.totalStars}/{summary.maxStars}
                  </div>
                </div>

                <div className="min-w-0 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="truncate text-[11px] font-medium text-slate-400">
                    {t(language, 'clinicalPediatricsNicu.avgAccuracy')}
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

                <div className="min-w-0 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="truncate text-[11px] font-medium text-slate-400">
                    {t(language, 'clinicalPediatricsNicu.currentRank')}
                  </div>
                  <div
                    className={`mt-1 truncate text-sm font-bold ${rankTheme.accent}`}
                  >
                    {t(
                      language,
                      `clinicalPediatricsNicu.rank.${summary.rank}.title`,
                    )}
                  </div>
                </div>
              </div>

              {/* Overall Progress Bar */}
              <div>
                <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400">
                  <span>
                    {t(language, 'clinicalPediatricsNicu.labProgress')}
                  </span>
                  <span
                    dir="ltr"
                    className="font-mono tabular-nums text-slate-200"
                  >
                    {summary.completedCount} / {summary.totalCases}
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-label={t(language, 'clinicalPediatricsNicu.labProgress')}
                  aria-valuemin={0}
                  aria-valuemax={summary.totalCases}
                  aria-valuenow={summary.completedCount}
                  className="h-1.5 overflow-hidden rounded-full bg-white/10"
                >
                  <div
                    className="h-full rounded-full bg-blue-400 transition-[width] duration-300"
                    style={{
                      width: `${(summary.completedCount / summary.totalCases) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Training Note */}
              <div className="flex items-start gap-2.5 rounded-xl border border-blue-300/20 bg-blue-400/[0.06] px-3.5 py-2.5 text-xs leading-relaxed text-blue-100/90">
                <Gauge
                  className="mt-0.5 h-4 w-4 shrink-0 text-blue-300"
                  aria-hidden="true"
                />
                <p>{t(language, 'clinicalPediatricsNicu.trainingNote')}</p>
              </div>

              {/* Interactive Filter Controls */}
              <div
                role="tablist"
                aria-label={t(language, 'clinicalPediatricsNicu.title')}
                className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-slate-950/60 p-1 sm:grid-cols-4"
              >
                {(
                  [
                    'all',
                    'neonatal_respiratory',
                    'pediatric_neuro_metabolic',
                    'congenital_shock',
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
                      className={`min-h-[40px] rounded-lg px-2.5 py-1.5 text-center text-xs font-semibold leading-snug transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-400 ${
                        isActive
                          ? 'bg-blue-500/20 text-blue-100 ring-1 ring-inset ring-blue-400/45'
                          : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
                      }`}
                    >
                      {t(
                        language,
                        `clinicalPediatricsNicu.filter.${category}`,
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Pediatrics & NICU Patient Charts List */}
              <ol className="divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
                {filteredCases.map((item) => {
                  const best = pediatricsNicu.caseResults[item.id];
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
                              : 'border-blue-400/40 bg-blue-500/15 text-blue-100'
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
                            <span className="break-words">
                              {language === 'fa'
                                ? item.subtitleFa
                                : item.subtitleEn}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                isDone
                                  ? 'font-semibold text-emerald-300'
                                  : 'font-semibold text-blue-300'
                              }
                            >
                              {isDone
                                ? t(
                                    language,
                                    'clinicalPediatricsNicu.status.completed',
                                  )
                                : t(
                                    language,
                                    'clinicalPediatricsNicu.status.open',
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
                          onClick={() =>
                            openClinicalPediatricsNicuCase(item.id)
                          }
                          className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-4 py-2 text-xs font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 active:scale-95 ${
                            isDone
                              ? 'border-white/15 bg-white/[0.05] text-slate-100 hover:border-blue-300/50 hover:bg-white/[0.1]'
                              : 'border-blue-400/60 bg-blue-500/20 text-blue-50 hover:border-blue-300 hover:bg-blue-500/30'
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
                              ? t(language, 'clinicalPediatricsNicu.retryCase')
                              : t(language, 'clinicalPediatricsNicu.startCase')}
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
                    onClick={resetClinicalPediatricsNicu}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2 text-center text-xs font-semibold leading-snug text-slate-300 transition-colors hover:border-blue-300/45 hover:bg-blue-500/10 hover:text-blue-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
                  >
                    <RotateCcw
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      {t(language, 'clinicalPediatricsNicu.resetLab')}
                    </span>
                  </button>
                ) : (
                  <div />
                )}

                {summary.isComplete ? (
                  <button
                    type="button"
                    onClick={openClinicalPediatricsNicuComplete}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-blue-300/60 bg-blue-400/20 px-5 py-2 text-center text-xs font-bold leading-snug text-blue-100 transition-colors hover:border-blue-200 hover:bg-blue-400/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300 active:scale-95"
                  >
                    <Trophy
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      {t(language, 'clinicalPediatricsNicu.viewTranscript')}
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
                      openClinicalPediatricsNicuCase(nextOpenCase.id)
                    }
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-blue-400/65 bg-blue-500/20 px-5 py-2 text-center text-xs font-bold leading-snug text-blue-50 transition-colors hover:border-blue-300 hover:bg-blue-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 active:scale-95"
                  >
                    <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      {t(language, 'clinicalPediatricsNicu.startCase')} (
                      {nextOpenCase.code})
                    </span>
                  </button>
                ) : null}
              </div>
            </div>
          )}

          {/* VIEW 2: ACTIVE PEDIATRICS / NICU / PICU WORKUP */}
          {pediatricsNicu.view === 'case_active' && activeSpec && activeRun && (
            <div className="space-y-5">
              {/* Case Header & Timer */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-blue-300">
                    <span dir="ltr" className="font-mono">
                      {activeSpec.code}
                    </span>
                    <span aria-hidden="true" className="mx-1.5 text-slate-500">
                      ·
                    </span>
                    <span>
                      {t(
                        language,
                        `clinicalPediatricsNicu.step.${activeRun.step}`,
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
                    className="h-3.5 w-3.5 text-blue-300"
                    aria-hidden="true"
                  />
                  <span>{formatDuration(activeRun.elapsedSeconds)}</span>
                </div>
              </div>

              {/* 3-Step Progression Indicator */}
              <div className="grid grid-cols-3 gap-2">
                {(
                  ['interpretation', 'strategy', 'stabilization'] as const
                ).map((stepId, idx) => {
                  const stepIndex =
                    activeRun.step === 'interpretation'
                      ? 0
                      : activeRun.step === 'strategy'
                        ? 1
                        : 2;
                  const isCurrent = idx === stepIndex;
                  const isCompleted = idx < stepIndex;
                  const label = t(
                    language,
                    `clinicalPediatricsNicu.step.${stepId}`,
                  );
                  return (
                    <div
                      key={stepId}
                      title={label}
                      className={`min-w-0 rounded-xl border px-2.5 py-2 text-[11px] font-semibold ${
                        isCompleted
                          ? 'border-emerald-400/35 bg-emerald-500/[0.08] text-emerald-200'
                          : isCurrent
                            ? 'border-blue-400/50 bg-blue-500/15 text-blue-100'
                            : 'border-white/10 bg-white/[0.02] text-slate-500'
                      }`}
                    >
                      <span className="block truncate">{label}</span>
                    </div>
                  );
                })}
              </div>

              {/* Patient Admission Summary */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.025] p-4">
                <div className="text-[11px] font-bold text-blue-200">
                  {t(language, 'clinicalPediatricsNicu.patientSummary')}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                  {language === 'fa'
                    ? activeSpec.clinicalSummaryFa
                    : activeSpec.clinicalSummaryEn}
                </p>

                {/* Baseline 4-Metric Neonatal/Pediatric Telemetry Panel */}
                <div className="mt-3.5">
                  <div className="mb-2 flex items-center gap-1.5 text-[11px] font-bold text-slate-300">
                    <Activity
                      className="h-3.5 w-3.5 text-blue-300"
                      aria-hidden="true"
                    />
                    <span>
                      {t(
                        language,
                        'clinicalPediatricsNicu.telemetryPanelTitle',
                      )}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {activeSpec.telemetryValues.map((metric) => {
                      const statusClasses = getMetricStatusClasses(
                        metric.status,
                      );
                      return (
                        <div
                          key={metric.id}
                          className={`min-w-0 rounded-xl border px-3 py-2 ${statusClasses.border}`}
                        >
                          <div className="truncate text-[10.5px] text-slate-400">
                            {language === 'fa'
                              ? metric.labelFa
                              : metric.labelEn}
                          </div>
                          <div
                            dir="ltr"
                            className={`mt-0.5 font-mono text-sm font-extrabold tabular-nums ${statusClasses.text}`}
                          >
                            {metric.value}{' '}
                            <span className="text-[10px] font-normal text-slate-400">
                              {metric.unit}
                            </span>
                          </div>
                          <div className="mt-0.5 flex items-center justify-between gap-1 text-[10px] text-slate-400">
                            <span dir="ltr" className="truncate font-mono">
                              {metric.reference}
                            </span>
                            <span
                              className={`shrink-0 font-semibold ${statusClasses.text}`}
                            >
                              {t(
                                language,
                                `clinicalPediatricsNicu.metricStatus.${metric.status}`,
                              )}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Clinical Feedback Banner */}
              {activeRun.feedbackType && (
                <div
                  role="status"
                  className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
                    activeRun.feedbackType === 'correct'
                      ? 'border-emerald-400/40 bg-emerald-500/[0.09] text-emerald-100'
                      : activeRun.feedbackType === 'error'
                        ? 'border-rose-400/40 bg-rose-500/[0.1] text-rose-100'
                        : 'border-sky-400/40 bg-sky-500/[0.09] text-sky-100'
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

              {/* STEP 1: PEDIATRIC / NEONATAL PATHOPHYSIOLOGY ANALYSIS */}
              {activeRun.step === 'interpretation' && (
                <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4">
                  <h4 className="text-xs font-bold leading-relaxed text-slate-100 sm:text-sm">
                    {language === 'fa'
                      ? activeSpec.interpretationPromptFa
                      : activeSpec.interpretationPromptEn}
                  </h4>
                  <div className="grid gap-2.5">
                    {activeSpec.interpretationOptions.map((option) => {
                      const alreadyTriedWrong =
                        !option.isCorrect &&
                        activeRun.attemptedInterpretationIds.includes(
                          option.id,
                        );
                      return (
                        <button
                          key={option.id}
                          type="button"
                          disabled={alreadyTriedWrong}
                          onClick={() =>
                            submitClinicalPediatricsNicuInterpretation(
                              option.id,
                            )
                          }
                          className={`min-h-[48px] w-full rounded-xl border px-3.5 py-2.5 text-start text-xs font-semibold leading-relaxed transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 ${
                            alreadyTriedWrong
                              ? 'cursor-not-allowed border-rose-400/25 bg-rose-950/20 text-slate-500 line-through'
                              : 'border-white/15 bg-slate-900/80 text-slate-100 hover:border-blue-400/55 hover:bg-blue-500/10'
                          }`}
                        >
                          {language === 'fa' ? option.labelFa : option.labelEn}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 2: EMERGENCY NICU / PICU BUNDLE */}
              {activeRun.step === 'strategy' && (
                <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4">
                  <h4 className="text-xs font-bold leading-relaxed text-slate-100 sm:text-sm">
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
                            submitClinicalPediatricsNicuStrategy(option.id)
                          }
                          className={`min-h-[48px] w-full rounded-xl border px-3.5 py-2.5 text-start text-xs font-semibold leading-relaxed transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 ${
                            alreadyTriedWrong
                              ? 'cursor-not-allowed border-rose-400/25 bg-rose-950/20 text-slate-500 line-through'
                              : 'border-white/15 bg-slate-900/80 text-slate-100 hover:border-blue-400/55 hover:bg-blue-500/10'
                          }`}
                        >
                          {language === 'fa' ? option.labelFa : option.labelEn}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* STEP 3: LIVE 12-HOUR NICU/PICU MONITOR & DUAL TITRATION */}
              {activeRun.step === 'stabilization' && (
                <div className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.025] p-4">
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-blue-200 sm:text-sm">
                      {language === 'fa'
                        ? activeSpec.titration.modeLabelFa
                        : activeSpec.titration.modeLabelEn}
                    </h4>
                    <p className="text-xs leading-relaxed text-slate-300">
                      <span className="font-semibold text-slate-200">
                        {t(language, 'clinicalPediatricsNicu.targetGoalLabel')}:
                      </span>{' '}
                      {language === 'fa'
                        ? activeSpec.titration.targetGoalFa
                        : activeSpec.titration.targetGoalEn}
                    </p>
                  </div>

                  {/* Live Dual-Channel Procedural SVG Monitor */}
                  <LivePediatricsNicuTelemetryMonitor
                    spec={activeSpec}
                    selectedPrimary={activeRun.selectedPrimary}
                    selectedSecondary={activeRun.selectedSecondary}
                    language={language}
                  />

                  {/* Dual Titration Controls */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {/* Primary Control */}
                    <div className="min-w-0 space-y-2.5 rounded-xl border border-white/10 bg-slate-950/60 p-3.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="min-w-0 font-bold text-slate-100">
                          {language === 'fa'
                            ? activeSpec.titration.primaryControl.labelFa
                            : activeSpec.titration.primaryControl.labelEn}
                        </span>
                        <span
                          dir="ltr"
                          className="shrink-0 font-mono text-sm font-extrabold tabular-nums text-blue-200"
                        >
                          {formatMetricValue(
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
                            setClinicalPediatricsNicuPrimary(
                              activeRun.selectedPrimary -
                                activeSpec.titration.primaryControl.step,
                            )
                          }
                          aria-label={t(
                            language,
                            'clinicalPediatricsNicu.decreaseControl',
                          )}
                          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-slate-900 text-slate-200 transition-colors hover:border-blue-300/60 hover:bg-blue-500/15 active:scale-95"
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
                            setClinicalPediatricsNicuPrimary(
                              Number(event.target.value),
                            )
                          }
                          className="h-2 min-w-0 flex-1 cursor-pointer accent-blue-400"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setClinicalPediatricsNicuPrimary(
                              activeRun.selectedPrimary +
                                activeSpec.titration.primaryControl.step,
                            )
                          }
                          aria-label={t(
                            language,
                            'clinicalPediatricsNicu.increaseControl',
                          )}
                          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-slate-900 text-slate-200 transition-colors hover:border-blue-300/60 hover:bg-blue-500/15 active:scale-95"
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div
                        dir="ltr"
                        className="flex items-center justify-between font-mono text-[10px] text-slate-500"
                      >
                        <span>
                          {formatMetricValue(
                            activeSpec.titration.primaryControl.min,
                            activeSpec.titration.primaryControl.decimals,
                          )}{' '}
                          {activeSpec.titration.primaryControl.unit}
                        </span>
                        <span>
                          {formatMetricValue(
                            activeSpec.titration.primaryControl.max,
                            activeSpec.titration.primaryControl.decimals,
                          )}{' '}
                          {activeSpec.titration.primaryControl.unit}
                        </span>
                      </div>
                    </div>

                    {/* Secondary Control */}
                    <div className="min-w-0 space-y-2.5 rounded-xl border border-white/10 bg-slate-950/60 p-3.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="min-w-0 font-bold text-slate-100">
                          {language === 'fa'
                            ? activeSpec.titration.secondaryControl.labelFa
                            : activeSpec.titration.secondaryControl.labelEn}
                        </span>
                        <span
                          dir="ltr"
                          className="shrink-0 font-mono text-sm font-extrabold tabular-nums text-sky-200"
                        >
                          {formatMetricValue(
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
                            setClinicalPediatricsNicuSecondary(
                              activeRun.selectedSecondary -
                                activeSpec.titration.secondaryControl.step,
                            )
                          }
                          aria-label={t(
                            language,
                            'clinicalPediatricsNicu.decreaseControl',
                          )}
                          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-slate-900 text-slate-200 transition-colors hover:border-sky-300/60 hover:bg-sky-500/15 active:scale-95"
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
                            setClinicalPediatricsNicuSecondary(
                              Number(event.target.value),
                            )
                          }
                          className="h-2 min-w-0 flex-1 cursor-pointer accent-sky-400"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setClinicalPediatricsNicuSecondary(
                              activeRun.selectedSecondary +
                                activeSpec.titration.secondaryControl.step,
                            )
                          }
                          aria-label={t(
                            language,
                            'clinicalPediatricsNicu.increaseControl',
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
                          {formatMetricValue(
                            activeSpec.titration.secondaryControl.min,
                            activeSpec.titration.secondaryControl.decimals,
                          )}{' '}
                          {activeSpec.titration.secondaryControl.unit}
                        </span>
                        <span>
                          {formatMetricValue(
                            activeSpec.titration.secondaryControl.max,
                            activeSpec.titration.secondaryControl.decimals,
                          )}{' '}
                          {activeSpec.titration.secondaryControl.unit}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bedside Follow-Up Reassessment Selection */}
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
                              selectClinicalPediatricsNicuReassessment(
                                option.id,
                              )
                            }
                            className={`flex min-h-[44px] items-center justify-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-start text-xs font-semibold leading-relaxed transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400 ${
                              alreadyTriedWrong
                                ? 'cursor-not-allowed border-rose-400/25 bg-rose-950/20 text-slate-500 line-through'
                                : isSelected
                                  ? 'border-blue-300/70 bg-blue-500/20 text-blue-50'
                                  : 'border-white/15 bg-slate-900/80 text-slate-200 hover:border-blue-400/45 hover:bg-white/[0.06]'
                            }`}
                          >
                            <ClipboardCheck
                              className={`h-4 w-4 shrink-0 ${
                                isSelected ? 'text-blue-300' : 'text-slate-500'
                              }`}
                              aria-hidden="true"
                            />
                            <span className="min-w-0">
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
                    onClick={submitClinicalPediatricsNicuStabilization}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl border border-blue-400/65 bg-blue-500/20 px-5 py-2.5 text-center text-xs font-bold leading-snug text-blue-50 transition-colors hover:border-blue-300 hover:bg-blue-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300 active:scale-[0.99]"
                  >
                    <CheckCircle2
                      className="h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      {t(language, 'clinicalPediatricsNicu.confirmOrderBtn')}
                    </span>
                  </button>
                </div>
              )}

              {/* Active Case Footer */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-[11px] text-slate-400">
                <button
                  type="button"
                  onClick={returnToClinicalPediatricsNicuHub}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-slate-300 transition-colors hover:border-white/25 hover:text-white"
                >
                  <BackIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {t(language, 'clinicalPediatricsNicu.backToHub')}
                  </span>
                </button>

                <div className="flex flex-wrap items-center gap-2 font-mono tabular-nums">
                  <span>
                    {t(language, 'clinicalPediatricsNicu.diagnosticMistakes')}:{' '}
                    <strong className="text-slate-200">
                      {activeRun.diagnosticMistakes}
                    </strong>
                  </span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span>
                    {t(language, 'clinicalPediatricsNicu.titrationMistakes')}:{' '}
                    <strong className="text-slate-200">
                      {activeRun.titrationMistakes}
                    </strong>
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* VIEW 3: CASE DEBRIEF & 3D TARGET ANATOMY INSPECTION */}
          {pediatricsNicu.view === 'case_debrief' &&
            lastResult &&
            debriefSpec && (
              <div className="space-y-5">
                <div className="flex flex-col items-center rounded-2xl border border-emerald-400/35 bg-emerald-500/[0.08] px-5 py-5 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-emerald-300/45 bg-emerald-400/20 text-emerald-200">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-3 text-base font-bold text-slate-50 sm:text-lg">
                    {t(language, 'clinicalPediatricsNicu.debriefTitle')}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {t(language, 'clinicalPediatricsNicu.debriefSubtitle')}
                  </p>
                  <div className="mt-4">
                    <StarStrip earned={lastResult.stars} size="lg" />
                  </div>
                </div>

                {/* 4-Column Case Metrics */}
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <div className="min-w-0 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                    <div className="truncate text-[11px] text-slate-400">
                      {t(language, 'clinicalPediatricsNicu.caseScore')}
                    </div>
                    <div
                      dir="ltr"
                      className="mt-1 font-mono text-lg font-extrabold tabular-nums text-blue-200"
                    >
                      {lastResult.score}
                    </div>
                  </div>

                  <div className="min-w-0 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                    <div className="truncate text-[11px] text-slate-400">
                      {t(
                        language,
                        'clinicalPediatricsNicu.interpretationAccuracy',
                      )}
                    </div>
                    <div
                      dir="ltr"
                      className="mt-1 font-mono text-lg font-extrabold tabular-nums text-sky-200"
                    >
                      {lastResult.interpretationAccuracyPercent}%
                    </div>
                  </div>

                  <div className="min-w-0 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                    <div className="truncate text-[11px] text-slate-400">
                      {t(
                        language,
                        'clinicalPediatricsNicu.stabilizationPrecision',
                      )}
                    </div>
                    <div
                      dir="ltr"
                      className="mt-1 font-mono text-lg font-extrabold tabular-nums text-emerald-200"
                    >
                      {lastResult.stabilizationPrecisionPercent}%
                    </div>
                  </div>

                  <div className="min-w-0 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                    <div className="truncate text-[11px] text-slate-400">
                      {t(
                        language,
                        'clinicalPediatricsNicu.finalTelemetryLabel',
                      )}
                    </div>
                    <div
                      dir="ltr"
                      className="mt-1 font-mono text-xs font-extrabold tabular-nums text-slate-100"
                    >
                      {lastResult.finalPrimaryLabel}{' '}
                      {formatMetricValue(
                        lastResult.finalPrimaryValue,
                        debriefSpec.titration.primaryMetricDecimals,
                      )}{' '}
                      · {lastResult.finalSecondaryLabel}{' '}
                      {formatMetricValue(
                        lastResult.finalSecondaryValue,
                        debriefSpec.titration.secondaryMetricDecimals,
                      )}
                    </div>
                  </div>
                </div>

                {/* Pediatrics / NICU Clinical Pearl */}
                <div className="rounded-2xl border border-blue-400/30 bg-blue-500/[0.07] p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-200">
                    <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {t(language, 'clinicalPediatricsNicu.clinicalPearl')}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-100">
                    {language === 'fa'
                      ? debriefSpec.pearlFa
                      : debriefSpec.pearlEn}
                  </p>
                </div>

                {/* 3D Target Organ Fly-To Button */}
                <button
                  type="button"
                  onClick={handleInspectOrganIn3D}
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-blue-400/50 bg-blue-500/15 px-4 py-2.5 text-center text-xs font-bold leading-snug text-blue-100 transition-colors hover:border-blue-300 hover:bg-blue-500/25 active:scale-[0.99]"
                >
                  <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {t(language, 'clinicalPediatricsNicu.inspectOrgan3d')}
                  </span>
                </button>

                {/* Debrief Navigation Footer */}
                <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/10 pt-4">
                  <button
                    type="button"
                    onClick={returnToClinicalPediatricsNicuHub}
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-center text-xs font-semibold leading-snug text-slate-200 transition-colors hover:border-white/30 hover:text-white"
                  >
                    <BackIcon
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      {t(language, 'clinicalPediatricsNicu.backToHub')}
                    </span>
                  </button>

                  {summary.isComplete ? (
                    <button
                      type="button"
                      onClick={openClinicalPediatricsNicuComplete}
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-blue-300/60 bg-blue-400/20 px-5 py-2 text-center text-xs font-bold leading-snug text-blue-100 transition-colors hover:border-blue-200 hover:bg-blue-400/30 active:scale-95"
                    >
                      <Trophy
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      <span>
                        {t(language, 'clinicalPediatricsNicu.viewTranscript')}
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
                        openClinicalPediatricsNicuCase(nextOpenCase.id)
                      }
                      className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-blue-400/65 bg-blue-500/20 px-5 py-2 text-center text-xs font-bold leading-snug text-blue-50 transition-colors hover:border-blue-300 hover:bg-blue-500/30 active:scale-95"
                    >
                      <span>
                        {t(language, 'clinicalPediatricsNicu.nextCase')} (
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

          {/* VIEW 4: FULL PEDIATRICS & NICU TRANSCRIPT (ALL 5 CASES COMPLETE) */}
          {pediatricsNicu.view === 'lab_complete' && (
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
                  {t(language, 'clinicalPediatricsNicu.completeTitle')}
                </p>
                <p className="mt-1 max-w-md text-[11px] leading-relaxed text-slate-400">
                  {t(language, 'clinicalPediatricsNicu.completeSubtitle')}
                </p>
                <h3
                  className={`mt-1.5 text-lg font-extrabold sm:text-xl ${rankTheme.accent}`}
                >
                  {t(
                    language,
                    `clinicalPediatricsNicu.rank.${summary.rank}.title`,
                  )}
                </h3>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-200">
                  {t(
                    language,
                    `clinicalPediatricsNicu.rank.${summary.rank}.desc`,
                  )}
                </p>
              </div>

              {/* 4-Column Overall Summary */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="min-w-0 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="truncate text-[11px] text-slate-400">
                    {t(language, 'clinicalPediatricsNicu.totalScore')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-blue-200"
                  >
                    {summary.totalScore}
                  </div>
                </div>

                <div className="min-w-0 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="truncate text-[11px] text-slate-400">
                    {t(language, 'clinicalPediatricsNicu.totalStars')}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-amber-300"
                  >
                    {summary.totalStars}/{summary.maxStars}
                  </div>
                </div>

                <div className="min-w-0 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="truncate text-[11px] text-slate-400">
                    {t(
                      language,
                      'clinicalPediatricsNicu.interpretationAccuracy',
                    )}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-sky-200"
                  >
                    {summary.averageInterpretationAccuracy}%
                  </div>
                </div>

                <div className="min-w-0 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5">
                  <div className="truncate text-[11px] text-slate-400">
                    {t(
                      language,
                      'clinicalPediatricsNicu.stabilizationPrecision',
                    )}
                  </div>
                  <div
                    dir="ltr"
                    className="mt-1 font-mono text-lg font-extrabold tabular-nums text-emerald-200"
                  >
                    {summary.averageStabilizationPrecision}%
                  </div>
                </div>
              </div>

              {/* Case-by-case breakdown */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-300">
                  {t(language, 'clinicalPediatricsNicu.caseBreakdown')}
                </h4>
                <ol className="divide-y divide-white/[0.08] overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]">
                  {PEDIATRICS_NICU_CASE_LIST.map((item) => {
                    const res = pediatricsNicu.caseResults[item.id];
                    return (
                      <li
                        key={item.id}
                        className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs"
                      >
                        <div className="min-w-0">
                          <span
                            dir="ltr"
                            className="font-mono font-bold text-blue-300"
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
                              {res.finalPrimaryLabel}{' '}
                              {formatMetricValue(
                                res.finalPrimaryValue,
                                item.titration.primaryMetricDecimals,
                              )}{' '}
                              · {res.finalSecondaryLabel}{' '}
                              {formatMetricValue(
                                res.finalSecondaryValue,
                                item.titration.secondaryMetricDecimals,
                              )}{' '}
                              · {res.score} pts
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
                  onClick={resetClinicalPediatricsNicu}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-4 py-2 text-center text-xs font-semibold leading-snug text-slate-300 transition-colors hover:border-blue-300/45 hover:bg-blue-500/10 hover:text-blue-100"
                >
                  <RotateCcw
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{t(language, 'clinicalPediatricsNicu.resetLab')}</span>
                </button>

                <button
                  type="button"
                  onClick={returnToClinicalPediatricsNicuHub}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-blue-400/60 bg-blue-500/20 px-5 py-2 text-center text-xs font-bold leading-snug text-blue-50 transition-colors hover:border-blue-300 hover:bg-blue-500/30 active:scale-95"
                >
                  <BackIcon
                    className="h-3.5 w-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    {t(language, 'clinicalPediatricsNicu.backToHub')}
                  </span>
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default ClinicalPediatricsNicuModal;
