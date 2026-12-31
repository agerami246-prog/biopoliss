import { Eye, RotateCcw, Scissors } from 'lucide-react';
import { useGameStore } from '../../core/gameStore';
import {
  type CutawayAxis,
  useV2ExpansionStore,
  v2ExpansionStore,
} from '../../gameplay/v2ExpansionStore';
import { t } from '../../i18n/translations';

const AXES: readonly { id: CutawayAxis; labelKey: string }[] = [
  { id: 'off', labelKey: 'v2CutawayOff' },
  { id: 'axial', labelKey: 'v2CutawayAxial' },
  { id: 'sagittal', labelKey: 'v2CutawaySagittal' },
  { id: 'coronal', labelKey: 'v2CutawayCoronal' },
];

export default function AnatomyCutawayBar() {
  const language = useGameStore((s) => s.language);
  const screen = useGameStore((s) => s.screen);
  const activeGameMode = useGameStore((s) => s.activeGameMode);
  const cutawayAxis = useV2ExpansionStore((s) => s.cutawayAxis);
  const cutawayOffset = useV2ExpansionStore((s) => s.cutawayOffset);
  const xrayFocus = useV2ExpansionStore((s) => s.xrayFocus);

  if (activeGameMode !== 'simulator' || screen !== 'playing') {
    return null;
  }

  return (
    <div
      className="pointer-events-auto fixed bottom-20 left-1/2 z-30 flex -translate-x-1/2 flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-cyan-400/35 bg-[#081020]/88 px-2.5 py-1.5 shadow-[0_10px_28px_rgba(2,6,23,0.65)] backdrop-blur-md max-w-[94vw]"
      role="region"
      aria-label={t(language, 'v2CutawayTitle')}
    >
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-300 px-1">
        <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">{t(language, 'v2CutawayTitle')}</span>
      </span>

      <div className="flex items-center gap-1">
        {AXES.map((axis) => {
          const active = cutawayAxis === axis.id;
          return (
            <button
              key={axis.id}
              type="button"
              onClick={() => v2ExpansionStore.setCutawayAxis(axis.id)}
              className={`rounded-lg px-2 py-1 text-[11px] font-medium transition-colors ${
                active
                  ? 'bg-cyan-500/30 text-cyan-100 border border-cyan-300/60'
                  : 'text-slate-300 hover:bg-slate-800/80 border border-transparent'
              }`}
            >
              {t(language, axis.labelKey)}
            </button>
          );
        })}
      </div>

      {cutawayAxis !== 'off' && (
        <input
          type="range"
          min={-1}
          max={1}
          step={0.02}
          value={cutawayOffset}
          onChange={(e) => v2ExpansionStore.setCutawayOffset(parseFloat(e.target.value))}
          aria-label={t(language, 'v2CutawaySliceDepth')}
          className="h-1.5 w-24 sm:w-32 cursor-pointer accent-cyan-400"
        />
      )}

      <button
        type="button"
        onClick={() => v2ExpansionStore.toggleXrayFocus()}
        aria-pressed={xrayFocus}
        className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors ${
          xrayFocus
            ? 'border-emerald-400/60 bg-emerald-500/25 text-emerald-100'
            : 'border-slate-600/40 bg-slate-900/60 text-slate-300 hover:border-cyan-400/40'
        }`}
      >
        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{t(language, 'v2XrayFocus')}</span>
      </button>

      {(cutawayAxis !== 'off' || xrayFocus) && (
        <button
          type="button"
          onClick={() => v2ExpansionStore.resetCutaway()}
          title={t(language, 'v2ResetView')}
          aria-label={t(language, 'v2ResetView')}
          className="inline-flex items-center justify-center rounded-lg border border-slate-600/40 bg-slate-900/70 p-1 text-slate-300 hover:border-rose-400/50 hover:text-rose-200"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
