import { Eye, EyeOff, Layers, RotateCcw, X } from 'lucide-react';
import {
  BIOLOGICAL_SYSTEMS_META,
  type BiologicalSystemMeta,
  createDefaultActiveLayers,
  useGameStore,
} from '../core/gameStore';
import { getAnatomyById } from '../data/anatomyDB';
import { LANGUAGE_META, t } from '../i18n/translations';

function getAccentTextClass(category: BiologicalSystemMeta['accentCategory']): string {
  switch (category) {
    case 'cyan':
      return 'text-cyan-400';
    case 'emerald':
      return 'text-emerald-400';
    case 'crimson':
      return 'text-rose-400';
  }
}

function getActiveEyeClass(category: BiologicalSystemMeta['accentCategory']): string {
  switch (category) {
    case 'cyan':
      return 'border-cyan-400/50 bg-cyan-500/15 text-cyan-300 hover:border-cyan-300 hover:bg-cyan-500/25';
    case 'emerald':
      return 'border-emerald-400/50 bg-emerald-500/15 text-emerald-300 hover:border-emerald-300 hover:bg-emerald-500/25';
    case 'crimson':
      return 'border-rose-400/50 bg-rose-500/15 text-rose-300 hover:border-rose-300 hover:bg-rose-500/25';
  }
}

function getSliderAccentClass(category: BiologicalSystemMeta['accentCategory']): string {
  switch (category) {
    case 'cyan':
      return 'bio-slider-cyan';
    case 'emerald':
      return 'bio-slider-emerald';
    case 'crimson':
      return 'bio-slider-crimson';
  }
}

export function LayerManager() {
  const language = useGameStore((state) => state.language);
  const activeLayers = useGameStore((state) => state.activeLayers);
  const toggleLayer = useGameStore((state) => state.toggleLayer);
  const setLayerOpacity = useGameStore((state) => state.setLayerOpacity);
  const isOpen = useGameStore((state) => state.isLayerManagerOpen);
  const setIsOpen = useGameStore((state) => state.setLayerManagerOpen);

  const dir = LANGUAGE_META[language].dir;

  const visibleCount = BIOLOGICAL_SYSTEMS_META.reduce(
    (count, system) => count + (activeLayers[system.id].visible ? 1 : 0),
    0,
  );

  const allVisible = visibleCount === BIOLOGICAL_SYSTEMS_META.length;

  const handleShowAll = () => {
    for (const system of BIOLOGICAL_SYSTEMS_META) {
      if (!activeLayers[system.id].visible) {
        toggleLayer(system.id);
      }
    }
  };

  const handleResetLayers = () => {
    const defaults = createDefaultActiveLayers();
    for (const system of BIOLOGICAL_SYSTEMS_META) {
      const target = defaults[system.id];
      const current = activeLayers[system.id];
      if (current.visible !== target.visible) {
        toggleLayer(system.id);
      }
      if (current.opacity !== target.opacity) {
        setLayerOpacity(system.id, target.opacity);
      }
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div
      dir={dir}
      className="pointer-events-none fixed inset-x-0 bottom-[calc(70px+env(safe-area-inset-bottom,0px))] z-40 flex justify-center px-2.5"
    >
      <aside
        id="biopolis-layer-manager-panel"
        aria-label={t(language, 'layers.panelAria')}
        className="pointer-events-auto mx-auto flex max-h-[44dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border-x border-t border-white/12 bg-slate-950/92 pt-2 text-start text-slate-100 shadow-2xl backdrop-blur-2xl"
      >
        {/* Centered Top Drag-Handle Bar */}
        <div
          aria-hidden="true"
          onClick={() => setIsOpen(false)}
          className="mx-auto mb-2 h-1 w-10 shrink-0 cursor-pointer rounded-full bg-white/20"
        />

        {/* Panel Header */}
        <div className="flex shrink-0 items-center justify-between gap-2.5 border-b border-white/[0.07] px-3.5 pb-2.5 sm:px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.04] text-cyan-300"
            >
              <Layers className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-xs font-bold text-slate-50 sm:text-sm">
                {t(language, 'layers.title')}
              </h2>
              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-slate-400">
                <span>{t(language, 'layers.activeSystems')}</span>
                <span aria-hidden="true">·</span>
                <span
                  dir="ltr"
                  className="font-mono font-semibold tabular-nums text-cyan-300"
                >
                  {visibleCount} / {BIOLOGICAL_SYSTEMS_META.length}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-expanded={true}
            aria-controls="biopolis-layer-manager-panel"
            aria-label={t(language, 'layers.collapseAria')}
            className="flex min-h-[34px] min-w-[34px] shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.04] text-slate-400 transition-all duration-150 hover:border-white/20 hover:bg-white/[0.08] hover:text-slate-100 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Concise 1-Line Helper Hint */}
        <p className="shrink-0 border-b border-white/[0.05] bg-white/[0.02] px-3.5 py-1.5 text-[11px] leading-snug text-slate-300/90 sm:px-4">
          {t(language, 'layersHelperHint')}
        </p>

        {/* Quick Utility Actions */}
        <div className="grid shrink-0 grid-cols-2 gap-2 border-b border-white/[0.07] px-3.5 py-2 sm:px-4">
          <button
            type="button"
            onClick={handleShowAll}
            disabled={allVisible}
            className="inline-flex min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-white/[0.07] bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 transition-all duration-150 hover:border-emerald-400/50 hover:text-emerald-200 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-white/[0.07] disabled:hover:text-slate-200"
          >
            <Eye className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
            <span>{t(language, 'layers.showAll')}</span>
          </button>

          <button
            type="button"
            onClick={handleResetLayers}
            className="inline-flex min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-white/[0.07] bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-200 transition-all duration-150 hover:border-cyan-400/50 hover:text-cyan-200 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0 text-cyan-400" aria-hidden="true" />
            <span>{t(language, 'layers.reset')}</span>
          </button>
        </div>

        {/* 11 Biological Systems List */}
        <ul
          aria-label={t(language, 'layers.listAria')}
          className="min-h-0 flex-1 space-y-1.5 overflow-y-auto overscroll-contain px-3.5 py-2.5 touch-pan-y sm:px-4"
        >
          {BIOLOGICAL_SYSTEMS_META.map((system) => {
            const layer = activeLayers[system.id];
            const dbEntry = getAnatomyById(system.id);
            const nameFa = dbEntry?.nameFa ?? system.nameFa;
            const nameEn = dbEntry?.nameEn ?? system.nameEn;
            const primaryLabel =
              language === 'en'
                ? t(language, `system.${system.id}`, nameEn)
                : t(language, `system.${system.id}`, nameFa);
            const secondaryLabel = language === 'en' ? nameFa : nameEn;
            const opacityPercent = Math.round(layer.opacity * 100);

            return (
              <li
                key={system.id}
                className="rounded-xl border border-white/[0.07] bg-white/[0.04] px-2.5 py-2 transition-colors duration-150"
              >
                <div className="flex items-center gap-2.5">
                  {/* Visibility Eye Toggle */}
                  <button
                    type="button"
                    onClick={() => toggleLayer(system.id)}
                    aria-pressed={layer.visible}
                    aria-label={
                      layer.visible
                        ? `${t(language, 'layers.hideSystem')} ${primaryLabel}`
                        : `${t(language, 'layers.showSystem')} ${primaryLabel}`
                    }
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                      layer.visible
                        ? getActiveEyeClass(system.accentCategory)
                        : 'border-white/[0.07] bg-white/[0.03] text-slate-500 hover:border-white/20 hover:text-slate-300'
                    }`}
                  >
                    {layer.visible ? (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>

                  {/* Primary Localized Title + Secondary Subtitle */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span
                        className={`truncate text-xs font-semibold transition-colors duration-150 ${
                          layer.visible ? 'text-slate-100' : 'text-slate-500'
                        }`}
                      >
                        {primaryLabel}
                      </span>
                      <span
                        dir="ltr"
                        className={`shrink-0 font-mono text-[11px] font-semibold tabular-nums transition-colors duration-150 ${
                          layer.visible
                            ? getAccentTextClass(system.accentCategory)
                            : 'text-slate-600'
                        }`}
                      >
                        {opacityPercent}%
                      </span>
                    </div>
                    <p
                      dir={language === 'en' ? 'rtl' : 'ltr'}
                      className={`truncate text-start font-mono text-[10px] transition-colors duration-150 ${
                        layer.visible ? 'text-slate-400' : 'text-slate-600'
                      }`}
                    >
                      {secondaryLabel}
                    </p>
                  </div>
                </div>

                {/* Opacity Slider Row */}
                <div
                  className={`mt-1.5 flex items-center gap-2.5 ps-10 transition-opacity duration-150 ${
                    layer.visible ? 'opacity-100' : 'opacity-45'
                  }`}
                >
                  <label
                    htmlFor={`layer-opacity-${system.id}`}
                    className="sr-only"
                  >
                    {t(language, 'layers.opacityLabel')} {primaryLabel}
                  </label>
                  <input
                    id={`layer-opacity-${system.id}`}
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={opacityPercent}
                    disabled={!layer.visible}
                    onChange={(event) =>
                      setLayerOpacity(
                        system.id,
                        Number.parseInt(event.target.value, 10) / 100,
                      )
                    }
                    aria-label={`${t(language, 'layers.opacityLabel')} ${primaryLabel}`}
                    aria-valuetext={`${opacityPercent} ${t(language, 'zoom.percentUnit')}`}
                    className={`bio-opacity-slider w-full ${getSliderAccentClass(
                      system.accentCategory,
                    )}`}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </aside>
    </div>
  );
}

export default LayerManager;
