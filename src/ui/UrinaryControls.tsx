import { AlertTriangle, Droplets, Hexagon, Waves } from 'lucide-react';
import { useGameStore } from '../core/gameStore';
import { physiologyEngine, usePhysiology } from '../core/physiology';
import { getAnatomyById } from '../data/anatomyDB';
import { LANGUAGE_META, t } from '../i18n/translations';
import { resolveActiveMicroId } from '../scene/systemRegistry';

export function UrinaryControls() {
  const language = useGameStore((state) => state.language);
  const zoomScale = useGameStore((state) => state.zoomScale);
  const activeLayers = useGameStore((state) => state.activeLayers);
  const urinaryVisible = activeLayers.urinary.visible;
  const selectedAnatomyId = useGameStore((state) => state.selectedAnatomyId);
  const setSelectedAnatomyId = useGameStore(
    (state) => state.setSelectedAnatomyId,
  );

  const hydrationLevel = usePhysiology((state) => state.hydrationLevel);
  const renalFiltrationRate = usePhysiology(
    (state) => state.renalFiltrationRate,
  );
  const bladderFill = usePhysiology((state) => state.bladderFill);
  const kidneyStoneSeverity = usePhysiology(
    (state) => state.kidneyStoneSeverity,
  );
  const bloodViscosity = usePhysiology((state) => state.bloodViscosity);
  const woundSeverity = usePhysiology((state) => state.woundSeverity);

  if (!urinaryVisible) {
    return null;
  }

  const selectedEntry = selectedAnatomyId
    ? getAnatomyById(selectedAnatomyId)
    : undefined;
  const isUrinarySelected = selectedEntry?.systemId === 'urinary';

  const activeMicroId = resolveActiveMicroId(
    selectedAnatomyId,
    woundSeverity,
    activeLayers,
  );

  const shouldRenderInMacro =
    zoomScale === 'macro' &&
    (isUrinarySelected ||
      hydrationLevel < 55 ||
      bladderFill > 75 ||
      kidneyStoneSeverity > 5 ||
      bloodViscosity > 40);
  const shouldRenderInMicro =
    zoomScale === 'micro' && activeMicroId === 'micro-urinary';

  if (!shouldRenderInMacro && !shouldRenderInMicro) {
    return null;
  }

  const dir = LANGUAGE_META[language].dir;
  const isMacro = zoomScale === 'macro';
  const hasExpandedInspector = Boolean(selectedEntry);
  const positionClass =
    zoomScale === 'micro'
      ? hasExpandedInspector
        ? 'bottom-[390px] md:bottom-[344px]'
        : 'bottom-[176px] md:bottom-[116px]'
      : hasExpandedInspector
        ? 'bottom-[338px] md:bottom-[292px]'
        : 'bottom-[124px] md:bottom-[64px]';

  const roundedHydration = Math.max(
    0,
    Math.min(100, Math.round(hydrationLevel)),
  );
  const roundedGfr = Math.max(
    25,
    Math.min(120, Math.round(renalFiltrationRate)),
  );
  const roundedBladder = Math.max(0, Math.min(100, Math.round(bladderFill)));
  const roundedViscosity = Math.max(
    0,
    Math.min(100, Math.round(bloodViscosity)),
  );
  const roundedStone = Math.max(
    0,
    Math.min(100, Math.round(kidneyStoneSeverity)),
  );

  const isStoneActive = kidneyStoneSeverity > 10;
  const isHighViscosity = bloodViscosity > 40;
  const showPathologyTelemetry = isHighViscosity || isStoneActive;
  const isHydratedActive = hydrationLevel >= 88 && kidneyStoneSeverity <= 5;
  const isDehydratedActive = hydrationLevel < 55 && !isStoneActive;
  const isBladderFull = bladderFill > 75;
  const gfrProgress = Math.max(
    6,
    Math.min(100, Math.round(((renalFiltrationRate - 25) / (120 - 25)) * 100)),
  );

  return (
    <div
      dir={dir}
      className={`pointer-events-none fixed inset-x-0 z-30 flex justify-center px-3 transition-[bottom] duration-150 md:px-6 lg:ps-[364px] lg:pe-6 ${positionClass}`}
    >
      <section
        aria-label={t(language, 'controls.urinary.aria')}
        className={`pointer-events-auto w-full max-w-2xl rounded-2xl border bg-[#0a1224]/92 px-3 py-2 text-start text-slate-100 shadow-[0_14px_38px_rgba(2,6,23,0.72)] sm:px-4 ${
          isStoneActive ? 'border-rose-400/50' : 'border-amber-400/35'
        }`}
      >
        {/* Compact Thumb-Friendly Renal Interaction Buttons */}
        <div
          className={`grid gap-1.5 sm:gap-2 ${
            isMacro ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'
          }`}
        >
          {/* Kidney Stone */}
          <button
            type="button"
            onClick={() => {
              physiologyEngine.triggerKidneyStone();
              setSelectedAnatomyId('kidney_stone');
            }}
            aria-pressed={isStoneActive}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 text-[10.5px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400 sm:px-2.5 sm:text-xs ${
              isStoneActive
                ? 'border-rose-400/85 bg-rose-500/25 text-rose-100 ring-1 ring-inset ring-rose-400/50'
                : 'border-rose-400/35 bg-[#050a14]/90 text-rose-200 hover:border-rose-400/70 hover:bg-rose-500/15 hover:text-rose-100'
            }`}
          >
            <Hexagon
              className="h-3.5 w-3.5 shrink-0 text-rose-300"
              aria-hidden="true"
            />
            <span className="truncate">
              {t(language, 'controls.urinary.kidneyStone')}
            </span>
          </button>

          {/* Dehydration */}
          <button
            type="button"
            onClick={() => {
              physiologyEngine.triggerDehydration();
              setSelectedAnatomyId('kidneys');
            }}
            aria-pressed={isDehydratedActive}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 text-[10.5px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 sm:px-2.5 sm:text-xs ${
              isDehydratedActive
                ? 'border-amber-400/80 bg-amber-500/25 text-amber-100 ring-1 ring-inset ring-amber-400/50'
                : 'border-amber-400/35 bg-[#050a14]/90 text-amber-200 hover:border-amber-400/65 hover:bg-amber-500/15 hover:text-amber-100'
            }`}
          >
            <AlertTriangle
              className="h-3.5 w-3.5 shrink-0 text-amber-300"
              aria-hidden="true"
            />
            <span className="truncate">
              {t(language, 'controls.urinary.dehydration')}
            </span>
          </button>

          {/* Hydrate & Treat */}
          <button
            type="button"
            onClick={() => {
              physiologyEngine.treatKidneyStoneAndHydrate();
              setSelectedAnatomyId('renal_hydration_therapy');
            }}
            aria-pressed={isHydratedActive}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 text-[10.5px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 sm:px-2.5 sm:text-xs ${
              isHydratedActive
                ? 'border-cyan-400/80 bg-cyan-500/25 text-cyan-100 ring-1 ring-inset ring-cyan-400/50'
                : 'border-cyan-400/35 bg-[#050a14]/90 text-cyan-200 hover:border-cyan-400/70 hover:bg-cyan-500/15 hover:text-cyan-100'
            }`}
          >
            <Droplets
              className="h-3.5 w-3.5 shrink-0 text-cyan-300"
              aria-hidden="true"
            />
            <span className="truncate">
              {t(language, 'controls.urinary.treatAndHydrate')}
            </span>
          </button>

          {/* Void Bladder (Macro View) */}
          {isMacro && (
            <button
              type="button"
              onClick={() => {
                physiologyEngine.triggerBladderVoid();
                setSelectedAnatomyId('urinary_bladder');
              }}
              aria-pressed={bladderFill <= 8}
              className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 text-[10.5px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 sm:px-2.5 sm:text-xs ${
                isBladderFull
                  ? 'border-orange-400/80 bg-orange-500/25 text-orange-100 ring-1 ring-inset ring-orange-400/50'
                  : 'border-emerald-400/35 bg-[#050a14]/90 text-emerald-200 hover:border-emerald-400/65 hover:bg-emerald-500/15 hover:text-emerald-100'
              }`}
            >
              <Waves
                className={`h-3.5 w-3.5 shrink-0 ${
                  isBladderFull ? 'text-orange-300' : 'text-emerald-300'
                }`}
                aria-hidden="true"
              />
              <span className="truncate">
                {t(language, 'controls.urinary.voidShort')}
              </span>
            </button>
          )}
        </div>

        {/* Slim Live Pill Bar: shows Blood Viscosity (%) & Stone Obstruction (%) alongside Hydration/GFR/Bladder */}
        <div
          className={`mt-2 grid gap-1.5 border-t border-amber-400/15 pt-1.5 sm:gap-2 ${
            showPathologyTelemetry ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3'
          }`}
        >
          {/* Hydration Pill */}
          <div className="rounded-lg border border-slate-700/70 bg-[#050a14]/90 px-2 py-1 sm:px-2.5">
            <div className="mb-1 flex items-center justify-between gap-1 text-[10px] sm:text-[10.5px]">
              <span className="truncate font-semibold text-slate-300">
                {t(language, 'controls.urinary.hydrationLabel')}
              </span>
              <span
                dir="ltr"
                className={`shrink-0 font-mono font-bold tabular-nums ${
                  hydrationLevel < 55
                    ? 'text-amber-300'
                    : isHydratedActive
                      ? 'text-cyan-300'
                      : 'text-sky-200'
                }`}
              >
                {roundedHydration}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={t(language, 'controls.urinary.hydrationLabel')}
              aria-valuemin={20}
              aria-valuemax={100}
              aria-valuenow={roundedHydration}
              className="h-1 w-full overflow-hidden rounded-full bg-slate-900"
            >
              <div
                className={`h-full rounded-full transition-[width] duration-100 ${
                  hydrationLevel < 55
                    ? 'bg-gradient-to-r from-rose-500 to-amber-400'
                    : 'bg-gradient-to-r from-sky-400 to-cyan-300'
                }`}
                style={{ width: `${Math.max(6, roundedHydration)}%` }}
              />
            </div>
          </div>

          {/* Blood Viscosity Pill (shown whenever bloodViscosity > 40 or kidneyStoneSeverity > 10) */}
          {showPathologyTelemetry && (
            <div className="rounded-lg border border-rose-500/35 bg-[#050a14]/90 px-2 py-1 sm:px-2.5">
              <div className="mb-1 flex items-center justify-between gap-1 text-[10px] sm:text-[10.5px]">
                <span className="truncate font-semibold text-rose-200">
                  {t(language, 'controls.urinary.viscosityLabel')}
                </span>
                <span
                  dir="ltr"
                  className={`shrink-0 font-mono font-bold tabular-nums ${
                    bloodViscosity > 55 ? 'text-rose-300' : 'text-amber-300'
                  }`}
                >
                  {roundedViscosity}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={t(language, 'controls.urinary.viscosityLabel')}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={roundedViscosity}
                className="h-1 w-full overflow-hidden rounded-full bg-slate-900"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-500 transition-[width] duration-100"
                  style={{ width: `${Math.max(8, roundedViscosity)}%` }}
                />
              </div>
            </div>
          )}

          {/* Stone Obstruction Pill (when active) OR GFR Pill */}
          {showPathologyTelemetry && isStoneActive && (
            <div className="rounded-lg border border-orange-500/40 bg-[#050a14]/90 px-2 py-1 sm:px-2.5">
              <div className="mb-1 flex items-center justify-between gap-1 text-[10px] sm:text-[10.5px]">
                <span className="truncate font-semibold text-amber-200">
                  {t(language, 'controls.urinary.stoneLabel')}
                </span>
                <span
                  dir="ltr"
                  className={`shrink-0 font-mono font-bold tabular-nums ${
                    kidneyStoneSeverity > 60
                      ? 'text-rose-300'
                      : 'text-amber-300'
                  }`}
                >
                  {roundedStone}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={t(language, 'controls.urinary.stoneLabel')}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={roundedStone}
                className="h-1 w-full overflow-hidden rounded-full bg-slate-900"
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 transition-[width] duration-100"
                  style={{ width: `${Math.max(6, roundedStone)}%` }}
                />
              </div>
            </div>
          )}

          {/* GFR Pill */}
          <div className="rounded-lg border border-slate-700/70 bg-[#050a14]/90 px-2 py-1 sm:px-2.5">
            <div className="mb-1 flex items-center justify-between gap-1 text-[10px] sm:text-[10.5px]">
              <span className="truncate font-semibold text-slate-300">
                {t(language, 'controls.urinary.gfrLabel')}
              </span>
              <span
                dir="ltr"
                className={`shrink-0 font-mono font-bold tabular-nums ${
                  renalFiltrationRate < 60
                    ? 'text-amber-300'
                    : 'text-emerald-300'
                }`}
              >
                {roundedGfr}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={t(language, 'controls.urinary.gfrLabel')}
              aria-valuemin={25}
              aria-valuemax={120}
              aria-valuenow={roundedGfr}
              className="h-1 w-full overflow-hidden rounded-full bg-slate-900"
            >
              <div
                className={`h-full rounded-full transition-[width] duration-100 ${
                  renalFiltrationRate < 60
                    ? 'bg-gradient-to-r from-amber-500 to-orange-400'
                    : 'bg-gradient-to-r from-emerald-400 to-cyan-400'
                }`}
                style={{ width: `${gfrProgress}%` }}
              />
            </div>
          </div>

          {/* Bladder Fill Pill (shown when not replaced by Stone Obstruction in 4-pill pathology bar) */}
          {!(showPathologyTelemetry && isStoneActive) && (
            <div className="rounded-lg border border-slate-700/70 bg-[#050a14]/90 px-2 py-1 sm:px-2.5">
              <div className="mb-1 flex items-center justify-between gap-1 text-[10px] sm:text-[10.5px]">
                <span className="truncate font-semibold text-slate-300">
                  {t(language, 'controls.urinary.bladderLabel')}
                </span>
                <span
                  dir="ltr"
                  className={`shrink-0 font-mono font-bold tabular-nums ${
                    isBladderFull ? 'text-orange-300' : 'text-amber-200'
                  }`}
                >
                  {roundedBladder}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={t(language, 'controls.urinary.bladderLabel')}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={roundedBladder}
                className="h-1 w-full overflow-hidden rounded-full bg-slate-900"
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-100 ${
                    isBladderFull
                      ? 'bg-gradient-to-r from-amber-400 to-orange-500'
                      : 'bg-gradient-to-r from-yellow-300 to-amber-400'
                  }`}
                  style={{ width: `${Math.max(4, roundedBladder)}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default UrinaryControls;
