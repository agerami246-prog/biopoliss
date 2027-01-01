import { type KeyboardEvent, type PointerEvent, useRef } from 'react';
import { HeartPulse, Microscope, Minus, Plus, User } from 'lucide-react';
import { type ZoomScale, useGameStore } from '../core/gameStore';
import { LANGUAGE_META, t } from '../i18n/translations';

interface ScaleDisplayMeta {
  badgeKey: string;
  accentTextClass: string;
  accentBorderClass: string;
  fillClass: string;
}

const SCALE_DISPLAY_META: Record<ZoomScale, ScaleDisplayMeta> = {
  macro: {
    badgeKey: 'zoom.scale.macro.full',
    accentTextClass: 'text-cyan-200',
    accentBorderClass: 'border-cyan-400/50',
    fillClass: 'from-cyan-500 to-cyan-300',
  },
  meso: {
    badgeKey: 'zoom.scale.meso.full',
    accentTextClass: 'text-rose-200',
    accentBorderClass: 'border-rose-400/50',
    fillClass: 'from-cyan-400 via-rose-400 to-rose-300',
  },
  micro: {
    badgeKey: 'zoom.scale.micro.full',
    accentTextClass: 'text-emerald-200',
    accentBorderClass: 'border-emerald-400/50',
    fillClass: 'from-cyan-400 via-emerald-400 to-emerald-300',
  },
};

interface QuickJumpPreset {
  scale: ZoomScale;
  shortKey: string;
  fullKey: string;
  targetZoom: number;
  activeClass: string;
}

const QUICK_JUMP_PRESETS: readonly QuickJumpPreset[] = [
  {
    scale: 'macro',
    shortKey: 'zoom.scale.macro.short',
    fullKey: 'zoom.scale.macro.full',
    targetZoom: 0.15,
    activeClass:
      'border-cyan-400/60 bg-cyan-500/20 text-cyan-100 ring-1 ring-inset ring-cyan-400/35',
  },
  {
    scale: 'meso',
    shortKey: 'zoom.scale.meso.short',
    fullKey: 'zoom.scale.meso.full',
    targetZoom: 0.52,
    activeClass:
      'border-rose-400/60 bg-rose-500/20 text-rose-100 ring-1 ring-inset ring-rose-400/35',
  },
  {
    scale: 'micro',
    shortKey: 'zoom.scale.micro.short',
    fullKey: 'zoom.scale.micro.full',
    targetZoom: 0.88,
    activeClass:
      'border-emerald-400/60 bg-emerald-500/20 text-emerald-100 ring-1 ring-inset ring-emerald-400/35',
  },
] as const;

function ScaleIcon({ scale }: { scale: ZoomScale }) {
  switch (scale) {
    case 'macro':
      return <User className="h-3 w-3 shrink-0 text-cyan-300" aria-hidden="true" />;
    case 'meso':
      return (
        <HeartPulse className="h-3 w-3 shrink-0 text-rose-300" aria-hidden="true" />
      );
    case 'micro':
      return (
        <Microscope
          className="h-3 w-3 shrink-0 text-emerald-300"
          aria-hidden="true"
        />
      );
  }
}

export function ZoomHUD() {
  const language = useGameStore((state) => state.language);
  const zoomLevel = useGameStore((state) => state.zoomLevel);
  const zoomScale = useGameStore((state) => state.zoomScale);
  const setZoomLevel = useGameStore((state) => state.setZoomLevel);

  const dir = LANGUAGE_META[language].dir;

  const trackRef = useRef<HTMLDivElement | null>(null);
  const scaleMeta = SCALE_DISPLAY_META[zoomScale];
  const scaleBadgeLabel = t(language, scaleMeta.badgeKey);
  const zoomPercent = Math.round(zoomLevel * 100);

  const updateZoomFromClientY = (clientY: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    if (rect.height <= 0) return;
    // Bottom of track = 0 (Macro), Top of track = 1 (Micro)
    const ratio = (rect.bottom - clientY) / rect.height;
    setZoomLevel(Math.min(1, Math.max(0, ratio)));
  };

  const handleTrackPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    updateZoomFromClientY(event.clientY);
  };

  const handleTrackPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    updateZoomFromClientY(event.clientY);
  };

  const handleTrackPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleSliderKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 0.1 : 0.04;
    switch (event.key) {
      case 'ArrowUp':
      case 'ArrowRight':
        event.preventDefault();
        setZoomLevel(zoomLevel + step);
        break;
      case 'ArrowDown':
      case 'ArrowLeft':
        event.preventDefault();
        setZoomLevel(zoomLevel - step);
        break;
      case 'PageUp':
        event.preventDefault();
        setZoomLevel(zoomLevel + 0.15);
        break;
      case 'PageDown':
        event.preventDefault();
        setZoomLevel(zoomLevel - 0.15);
        break;
      case 'Home':
        event.preventDefault();
        setZoomLevel(0);
        break;
      case 'End':
        event.preventDefault();
        setZoomLevel(1);
        break;
    }
  };

  return (
    <aside
      dir={dir}
      aria-label={t(language, 'zoom.ariaLabel')}
      className="pointer-events-none fixed inset-e-1.5 top-[43%] z-20 flex -translate-y-1/2 flex-col items-center sm:inset-e-4 sm:top-[calc(50%+12px)]"
    >
      {/* Slim Vertical Zoom Rail + Compact Percentage + 3 Short-Label Preset Buttons */}
      <div className="pointer-events-auto flex w-11 flex-col items-center gap-1 rounded-2xl border border-cyan-400/25 bg-[#0a1224]/88 p-1 shadow-[0_14px_36px_rgba(2,6,23,0.72)] backdrop-blur-md sm:w-14 sm:gap-2 sm:p-2">
        {/* Compact Percentage Indicator Inside Top of Rail */}
        <div
          role="status"
          aria-live="polite"
          aria-label={`${scaleBadgeLabel}, ${zoomPercent} ${t(language, 'zoom.percentUnit')}`}
          dir="ltr"
          className={`w-full pt-0.5 text-center font-mono text-[10px] font-bold tabular-nums leading-none ${scaleMeta.accentTextClass}`}
        >
          {zoomPercent}%
        </div>

        {/* Step Zoom-In Button */}
        <button
          type="button"
          onClick={() => setZoomLevel(zoomLevel + 0.1)}
          disabled={zoomLevel >= 0.999}
          aria-label={t(language, 'zoom.zoomIn')}
          title={t(language, 'zoom.zoomIn')}
          className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-[#1b2a47] bg-[#050a14] text-slate-300 transition-all duration-150 hover:border-cyan-400/50 hover:text-cyan-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-[38px] sm:min-w-[38px]"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        {/* Sleek Vertical Zoom Slider (0 = Macro Bottom, 1 = Micro Top) */}
        <div className="flex w-full justify-center py-0.5">
          <div
            ref={trackRef}
            role="slider"
            tabIndex={0}
            aria-label={t(language, 'zoom.sliderAria')}
            aria-orientation="vertical"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={zoomPercent}
            aria-valuetext={`${scaleBadgeLabel}, ${zoomPercent} ${t(language, 'zoom.percentUnit')}`}
            onPointerDown={handleTrackPointerDown}
            onPointerMove={handleTrackPointerMove}
            onPointerUp={handleTrackPointerUp}
            onPointerCancel={handleTrackPointerUp}
            onKeyDown={handleSliderKeyDown}
            className="relative flex h-16 w-8 cursor-ns-resize touch-none items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 sm:h-28 sm:w-9"
          >
            {/* Background Rail */}
            <div className="relative h-full w-1.5 overflow-hidden rounded-full bg-[#1b2a47]">
              {/* Active Gradient Fill */}
              <div
                className={`absolute inset-x-0 bottom-0 rounded-full bg-gradient-to-t ${scaleMeta.fillClass}`}
                style={{ height: `${zoomPercent}%` }}
              />
            </div>

            {/* Subtle 0.35 (Meso) and 0.80 (Micro) Scale Boundary Ticks */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-1 h-px bg-slate-500/55"
              style={{ bottom: '35%' }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-1 h-px bg-slate-500/55"
              style={{ bottom: '80%' }}
            />

            {/* Tactile Slider Thumb */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute left-1/2 h-3.5 w-3.5 -translate-x-1/2 translate-y-1/2 rounded-full border-2 bg-slate-50 shadow-[0_0_10px_rgba(6,182,212,0.55)] transition-transform duration-100 sm:h-4 sm:w-4 ${scaleMeta.accentBorderClass}`}
              style={{ bottom: `${zoomPercent}%` }}
            />
          </div>
        </div>

        {/* Step Zoom-Out Button */}
        <button
          type="button"
          onClick={() => setZoomLevel(zoomLevel - 0.1)}
          disabled={zoomLevel <= 0.001}
          aria-label={t(language, 'zoom.zoomOut')}
          title={t(language, 'zoom.zoomOut')}
          className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border border-[#1b2a47] bg-[#050a14] text-slate-300 transition-all duration-150 hover:border-cyan-400/50 hover:text-cyan-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 sm:min-h-[38px] sm:min-w-[38px]"
        >
          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        {/* Hairline Divider */}
        <div aria-hidden="true" className="h-px w-full bg-[#1b2a47]" />

        {/* 3 Compact Icon + Short-Label Preset Buttons */}
        <div
          role="group"
          aria-label={t(language, 'zoom.quickJumpAria')}
          className="flex w-full flex-col gap-1"
        >
          {QUICK_JUMP_PRESETS.map((preset) => {
            const isActive = zoomScale === preset.scale;
            const shortLabel = t(language, preset.shortKey);
            const fullLabel = t(language, preset.fullKey);
            return (
              <button
                key={preset.scale}
                type="button"
                aria-pressed={isActive}
                aria-label={fullLabel}
                title={fullLabel}
                onClick={() => setZoomLevel(preset.targetZoom)}
                className={`flex min-h-[34px] w-full flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-lg border px-0.5 py-1 text-[9px] font-semibold leading-none transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 active:scale-95 sm:min-h-[38px] sm:text-[10px] ${
                  isActive
                    ? preset.activeClass
                    : 'border-[#1b2a47] bg-[#050a14]/85 text-slate-300 hover:border-cyan-400/40 hover:bg-[#101b31] hover:text-slate-100'
                }`}
              >
                <ScaleIcon scale={preset.scale} />
                <span>{shortLabel}</span>
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

export default ZoomHUD;
