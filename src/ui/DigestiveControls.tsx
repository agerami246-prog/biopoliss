import { Flame, ShieldCheck, Utensils } from 'lucide-react';
import { useGameStore } from '../core/gameStore';
import { physiologyEngine, usePhysiology } from '../core/physiology';
import { getAnatomyById } from '../data/anatomyDB';
import { LANGUAGE_META, t } from '../i18n/translations';
import { resolveActiveMicroId } from '../scene/systemRegistry';

export function DigestiveControls() {
  const language = useGameStore((state) => state.language);
  const zoomScale = useGameStore((state) => state.zoomScale);
  const activeLayers = useGameStore((state) => state.activeLayers);
  const digestiveVisible = activeLayers.digestive.visible;
  const selectedAnatomyId = useGameStore((state) => state.selectedAnatomyId);
  const setSelectedAnatomyId = useGameStore(
    (state) => state.setSelectedAnatomyId,
  );

  const bloodGlucose = usePhysiology((state) => state.bloodGlucose);
  const insulinLevel = usePhysiology((state) => state.insulinLevel);
  const bileFlow = usePhysiology((state) => state.bileFlow);
  const liverDetoxLoad = usePhysiology((state) => state.liverDetoxLoad);
  const woundSeverity = usePhysiology((state) => state.woundSeverity);

  if (!digestiveVisible) {
    return null;
  }

  const selectedEntry = selectedAnatomyId
    ? getAnatomyById(selectedAnatomyId)
    : undefined;
  const isDigestiveSelected = selectedEntry?.systemId === 'digestive';

  const activeMicroId = resolveActiveMicroId(
    selectedAnatomyId,
    woundSeverity,
    activeLayers,
  );

  const shouldRenderInMacro =
    zoomScale === 'macro' &&
    (isDigestiveSelected || bloodGlucose > 125 || liverDetoxLoad > 35);
  const shouldRenderInMicro =
    zoomScale === 'micro' && activeMicroId === 'micro-digestive';

  if (!shouldRenderInMacro && !shouldRenderInMicro) {
    return null;
  }

  const dir = LANGUAGE_META[language].dir;
  const hasExpandedInspector = Boolean(selectedEntry);
  const positionClass =
    zoomScale === 'micro'
      ? hasExpandedInspector
        ? 'bottom-[390px] md:bottom-[344px]'
        : 'bottom-[176px] md:bottom-[116px]'
      : hasExpandedInspector
        ? 'bottom-[338px] md:bottom-[292px]'
        : 'bottom-[124px] md:bottom-[64px]';

  const roundedGlucose = Math.round(bloodGlucose);
  const roundedDetox = Math.max(0, Math.min(100, Math.round(liverDetoxLoad)));

  const isMealActive = bileFlow > 40;
  const isGlucoseSpikeActive = bloodGlucose > 165 || insulinLevel > 70;
  const isDetoxActive = liverDetoxLoad > 35;

  const showLivePillBar = bloodGlucose > 110 || liverDetoxLoad > 25;
  const glucoseElevated = bloodGlucose > 125;
  const glucoseHigh = bloodGlucose > 180;
  const glucoseProgress = Math.max(
    4,
    Math.min(100, Math.round(((bloodGlucose - 60) / (260 - 60)) * 100)),
  );

  return (
    <div
      dir={dir}
      className={`pointer-events-none fixed inset-x-0 z-30 flex justify-center px-3 transition-[bottom] duration-150 md:px-6 lg:ps-[364px] lg:pe-6 ${positionClass}`}
    >
      <section
        aria-label={t(language, 'controls.digestive.aria')}
        className="pointer-events-auto w-full max-w-2xl rounded-2xl border border-amber-400/35 bg-[#0a1224]/92 px-3 py-2 text-start text-slate-100 shadow-[0_14px_38px_rgba(2,6,23,0.72)] sm:px-4"
      >
        {/* 3 Compact Thumb-Friendly Digestive & Metabolic Action Buttons */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              physiologyEngine.triggerMealDigestion();
              setSelectedAnatomyId(
                zoomScale === 'micro' ? 'lacteal' : 'stomach',
              );
            }}
            aria-pressed={isMealActive}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 text-[10.5px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 sm:px-2.5 sm:text-xs ${
              isMealActive
                ? 'border-emerald-400/80 bg-emerald-500/25 text-emerald-100 ring-1 ring-inset ring-emerald-400/50'
                : 'border-emerald-400/30 bg-[#050a14]/90 text-emerald-200 hover:border-emerald-400/65 hover:bg-emerald-500/15 hover:text-emerald-100'
            }`}
          >
            <Utensils
              className="h-3.5 w-3.5 shrink-0 text-emerald-300"
              aria-hidden="true"
            />
            <span className="truncate">
              {t(language, 'controls.digestive.meal')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              physiologyEngine.triggerGlucoseSpike();
              setSelectedAnatomyId(
                zoomScale === 'micro' ? 'villus_capillary' : 'pancreas',
              );
            }}
            aria-pressed={isGlucoseSpikeActive}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 text-[10.5px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 sm:px-2.5 sm:text-xs ${
              isGlucoseSpikeActive
                ? 'border-amber-400/80 bg-amber-500/25 text-amber-100 ring-1 ring-inset ring-amber-400/50'
                : 'border-amber-400/35 bg-[#050a14]/90 text-amber-200 hover:border-amber-400/65 hover:bg-amber-500/15 hover:text-amber-100'
            }`}
          >
            <Flame
              className="h-3.5 w-3.5 shrink-0 text-amber-300"
              aria-hidden="true"
            />
            <span className="truncate">
              {t(language, 'controls.digestive.glucoseSpike')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              physiologyEngine.triggerLiverDetox();
              setSelectedAnatomyId('liver');
            }}
            aria-pressed={isDetoxActive}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 text-[10.5px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-400 sm:px-2.5 sm:text-xs ${
              isDetoxActive
                ? 'border-fuchsia-400/80 bg-fuchsia-500/25 text-fuchsia-100 ring-1 ring-inset ring-fuchsia-400/50'
                : 'border-rose-400/35 bg-[#050a14]/90 text-rose-200 hover:border-fuchsia-400/65 hover:bg-fuchsia-500/15 hover:text-fuchsia-100'
            }`}
          >
            <ShieldCheck
              className="h-3.5 w-3.5 shrink-0 text-fuchsia-300"
              aria-hidden="true"
            />
            <span className="truncate">
              {t(language, 'controls.digestive.liverDetox')}
            </span>
          </button>
        </div>

        {/* Slim Live Pill Bar showing Blood Glucose (mg/dL) and Detox Load (%) when elevated */}
        {showLivePillBar && (
          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-amber-400/15 pt-1.5">
            {/* Blood Glucose Pill */}
            <div className="rounded-lg border border-slate-700/70 bg-[#050a14]/90 px-2.5 py-1">
              <div className="mb-1 flex items-center justify-between gap-1.5 text-[10.5px]">
                <span className="truncate font-semibold text-slate-300">
                  {t(language, 'controls.digestive.glucoseLabel')}
                </span>
                <span
                  dir="ltr"
                  className={`shrink-0 font-mono font-bold tabular-nums ${
                    glucoseHigh
                      ? 'text-rose-300'
                      : glucoseElevated
                        ? 'text-amber-300'
                        : 'text-cyan-200'
                  }`}
                >
                  {roundedGlucose} mg/dL
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={t(language, 'controls.digestive.glucoseLabel')}
                aria-valuemin={60}
                aria-valuemax={260}
                aria-valuenow={roundedGlucose}
                className="h-1 w-full overflow-hidden rounded-full bg-slate-900"
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-100 ${
                    glucoseHigh
                      ? 'bg-gradient-to-r from-amber-400 to-rose-500'
                      : glucoseElevated
                        ? 'bg-gradient-to-r from-cyan-400 to-amber-400'
                        : 'bg-gradient-to-r from-emerald-400 to-cyan-400'
                  }`}
                  style={{ width: `${glucoseProgress}%` }}
                />
              </div>
            </div>

            {/* Liver Detox Load Pill */}
            <div className="rounded-lg border border-slate-700/70 bg-[#050a14]/90 px-2.5 py-1">
              <div className="mb-1 flex items-center justify-between gap-1.5 text-[10.5px]">
                <span className="truncate font-semibold text-slate-300">
                  {t(language, 'controls.digestive.detoxLabel')}
                </span>
                <span
                  dir="ltr"
                  className={`shrink-0 font-mono font-bold tabular-nums ${
                    isDetoxActive ? 'text-fuchsia-300' : 'text-emerald-300'
                  }`}
                >
                  {roundedDetox}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={t(language, 'controls.digestive.detoxLabel')}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={roundedDetox}
                className="h-1 w-full overflow-hidden rounded-full bg-slate-900"
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-100 ${
                    isDetoxActive
                      ? 'bg-gradient-to-r from-amber-400 to-fuchsia-500'
                      : 'bg-gradient-to-r from-emerald-500 to-teal-400'
                  }`}
                  style={{ width: `${Math.max(4, roundedDetox)}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default DigestiveControls;
