import { Bug, ShieldAlert, ShieldCheck, Sparkles } from 'lucide-react';
import { useGameStore } from '../core/gameStore';
import { physiologyEngine, usePhysiology } from '../core/physiology';
import { getAnatomyById } from '../data/anatomyDB';
import { LANGUAGE_META, t } from '../i18n/translations';
import { resolveActiveMicroId } from '../scene/systemRegistry';

export function LymphaticControls() {
  const language = useGameStore((state) => state.language);
  const zoomScale = useGameStore((state) => state.zoomScale);
  const activeLayers = useGameStore((state) => state.activeLayers);
  const immuneVisible = activeLayers.immune.visible;
  const selectedAnatomyId = useGameStore((state) => state.selectedAnatomyId);
  const setSelectedAnatomyId = useGameStore(
    (state) => state.setSelectedAnatomyId,
  );

  const infectionLevel = usePhysiology((state) => state.infectionLevel);
  const immuneActivation = usePhysiology((state) => state.immuneActivation);
  const pathogenType = usePhysiology((state) => state.pathogenType);
  const pathogenCount = usePhysiology((state) => state.pathogenCount);
  const phagocytosedCount = usePhysiology((state) => state.phagocytosedCount);
  const woundSeverity = usePhysiology((state) => state.woundSeverity);

  if (!immuneVisible) {
    return null;
  }

  const selectedEntry = selectedAnatomyId
    ? getAnatomyById(selectedAnatomyId)
    : undefined;
  const isImmuneSelected = selectedEntry?.systemId === 'immune';

  const activeMicroId = resolveActiveMicroId(
    selectedAnatomyId,
    woundSeverity,
    activeLayers,
  );

  const shouldRenderInMacro =
    zoomScale === 'macro' &&
    (isImmuneSelected ||
      infectionLevel > 15 ||
      pathogenCount > 0 ||
      phagocytosedCount > 0);
  const shouldRenderInMicro =
    zoomScale === 'micro' && activeMicroId === 'micro-immune';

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

  const roundedInfection = Math.max(
    0,
    Math.min(100, Math.round(infectionLevel)),
  );
  const roundedImmune = Math.max(
    0,
    Math.min(100, Math.round(immuneActivation)),
  );
  const roundedPathogens = Math.max(
    0,
    Math.min(100, Math.round(pathogenCount)),
  );

  const isBacteriaActive = pathogenType === 'bacteria' && pathogenCount > 0;
  const isVirusActive = pathogenType === 'virus' && pathogenCount > 0;
  const isInfectionActive = infectionLevel > 15 || pathogenCount > 0;
  const isImmuneElevated = immuneActivation > 35;
  const showPathogenPillBar = pathogenCount > 0 || phagocytosedCount > 0;
  const showInfectionPillBar = infectionLevel > 5 || immuneActivation > 20;

  return (
    <div
      dir={dir}
      className={`pointer-events-none fixed inset-x-0 z-30 flex justify-center px-3 transition-[bottom] duration-150 md:px-6 lg:ps-[364px] lg:pe-6 ${positionClass}`}
    >
      <section
        aria-label={t(language, 'controls.lymphatic.aria')}
        className={`pointer-events-auto w-full max-w-2xl rounded-2xl border bg-[#0a1224]/92 px-3 py-2 text-start text-slate-100 shadow-[0_14px_38px_rgba(2,6,23,0.72)] sm:px-4 ${
          isVirusActive
            ? 'border-rose-400/55'
            : isBacteriaActive
              ? 'border-lime-400/55'
              : isInfectionActive
                ? 'border-pink-400/50'
                : 'border-emerald-400/35'
        }`}
      >
        {/* 3 Compact Thumb-Friendly Phase 43 Immune & Pathogen Action Buttons */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              physiologyEngine.injectBacteria();
              setSelectedAnatomyId('bacteria_pathogen');
            }}
            aria-pressed={isBacteriaActive}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 text-[11px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-400 sm:px-2.5 sm:text-xs ${
              isBacteriaActive
                ? 'border-lime-400/85 bg-lime-500/25 text-lime-100 ring-1 ring-inset ring-lime-400/50'
                : 'border-lime-400/35 bg-[#050a14]/90 text-lime-200 hover:border-lime-400/75 hover:bg-lime-500/15 hover:text-lime-100'
            }`}
          >
            <Bug
              className="h-3.5 w-3.5 shrink-0 text-lime-300"
              aria-hidden="true"
            />
            <span className="truncate">
              {t(language, 'controls.lymphatic.injectBacteria')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              physiologyEngine.injectVirus();
              setSelectedAnatomyId('virus_pathogen');
            }}
            aria-pressed={isVirusActive}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 text-[11px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400 sm:px-2.5 sm:text-xs ${
              isVirusActive
                ? 'border-rose-400/85 bg-rose-500/25 text-rose-100 ring-1 ring-inset ring-rose-400/50'
                : 'border-rose-400/35 bg-[#050a14]/90 text-rose-200 hover:border-rose-400/75 hover:bg-rose-500/15 hover:text-rose-100'
            }`}
          >
            <ShieldAlert
              className="h-3.5 w-3.5 shrink-0 text-rose-300"
              aria-hidden="true"
            />
            <span className="truncate">
              {t(language, 'controls.lymphatic.injectVirus')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              physiologyEngine.resolveInfectionAndBoostImmunity();
              setSelectedAnatomyId('phagocytosis');
            }}
            aria-pressed={!isInfectionActive && immuneActivation <= 20}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 text-[11px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 sm:px-2.5 sm:text-xs ${
              !isInfectionActive
                ? 'border-emerald-400/80 bg-emerald-500/25 text-emerald-100 ring-1 ring-inset ring-emerald-400/50'
                : 'border-emerald-400/35 bg-[#050a14]/90 text-emerald-200 hover:border-emerald-400/70 hover:bg-emerald-500/15 hover:text-emerald-100'
            }`}
          >
            <ShieldCheck
              className="h-3.5 w-3.5 shrink-0 text-emerald-300"
              aria-hidden="true"
            />
            <span className="truncate">
              {t(language, 'controls.lymphatic.clearAndHeal')}
            </span>
          </button>
        </div>

        {/* Phase 43 Slim Live Pill Bar: Pathogens & Engulfed (Phagocytosed) Counters */}
        {showPathogenPillBar && (
          <div className="mt-2 grid grid-cols-2 gap-2 border-t border-emerald-400/15 pt-1.5">
            {/* Active Pathogens Pill */}
            <div className="rounded-lg border border-slate-700/75 bg-[#050a14]/90 px-2.5 py-1">
              <div className="mb-1 flex items-center justify-between gap-1.5 text-[10.5px]">
                <span className="truncate font-semibold text-slate-300">
                  {t(language, 'controls.lymphatic.pathogensLabel')}
                </span>
                <span
                  dir="ltr"
                  className={`shrink-0 font-mono font-bold tabular-nums ${
                    isVirusActive
                      ? 'text-rose-300'
                      : isBacteriaActive
                        ? 'text-lime-300'
                        : 'text-emerald-300'
                  }`}
                >
                  {roundedPathogens}
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={t(language, 'controls.lymphatic.pathogensLabel')}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={roundedPathogens}
                className="h-1 w-full overflow-hidden rounded-full bg-slate-900"
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-100 ${
                    isVirusActive
                      ? 'bg-gradient-to-r from-rose-500 to-fuchsia-500'
                      : isBacteriaActive
                        ? 'bg-gradient-to-r from-lime-400 to-amber-400'
                        : 'bg-gradient-to-r from-emerald-400 to-teal-400'
                  }`}
                  style={{ width: `${roundedPathogens > 0 ? Math.max(4, roundedPathogens) : 0}%` }}
                />
              </div>
            </div>

            {/* Engulfed / Phagocytosed Counter Pill */}
            <div className="flex items-center justify-between gap-2 rounded-lg border border-cyan-500/35 bg-[#050a14]/90 px-2.5 py-1">
              <span className="inline-flex min-w-0 items-center gap-1 text-[10.5px] font-semibold text-cyan-200">
                <Sparkles
                  className="h-3 w-3 shrink-0 text-amber-300"
                  aria-hidden="true"
                />
                <span className="truncate">
                  {t(language, 'controls.lymphatic.engulfedLabel')}
                </span>
              </span>
              <span
                dir="ltr"
                className="shrink-0 rounded-md bg-cyan-500/15 px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums text-amber-300"
              >
                {phagocytosedCount}
              </span>
            </div>
          </div>
        )}

        {/* Slim Live Pill Bar showing Infection (%) and Immune Response (%) when active */}
        {showInfectionPillBar && (
          <div className="mt-1.5 grid grid-cols-2 gap-2 border-t border-emerald-400/10 pt-1.5">
            {/* Infection Level Pill */}
            <div className="rounded-lg border border-slate-700/70 bg-[#050a14]/90 px-2.5 py-1">
              <div className="mb-1 flex items-center justify-between gap-1.5 text-[10.5px]">
                <span className="truncate font-semibold text-slate-300">
                  {t(language, 'controls.lymphatic.infectionLabel')}
                </span>
                <span
                  dir="ltr"
                  className={`shrink-0 font-mono font-bold tabular-nums ${
                    infectionLevel > 60
                      ? 'text-pink-300'
                      : isInfectionActive
                        ? 'text-amber-300'
                        : 'text-emerald-300'
                  }`}
                >
                  {roundedInfection}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={t(language, 'controls.lymphatic.infectionLabel')}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={roundedInfection}
                className="h-1 w-full overflow-hidden rounded-full bg-slate-900"
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-100 ${
                    infectionLevel > 60
                      ? 'bg-gradient-to-r from-amber-400 via-pink-500 to-rose-500'
                      : isInfectionActive
                        ? 'bg-gradient-to-r from-amber-400 to-orange-500'
                        : 'bg-gradient-to-r from-emerald-400 to-teal-400'
                  }`}
                  style={{ width: `${Math.max(4, roundedInfection)}%` }}
                />
              </div>
            </div>

            {/* Immune Response Pill */}
            <div className="rounded-lg border border-slate-700/70 bg-[#050a14]/90 px-2.5 py-1">
              <div className="mb-1 flex items-center justify-between gap-1.5 text-[10.5px]">
                <span className="truncate font-semibold text-slate-300">
                  {t(language, 'controls.lymphatic.immuneLabel')}
                </span>
                <span
                  dir="ltr"
                  className={`shrink-0 font-mono font-bold tabular-nums ${
                    isImmuneElevated ? 'text-amber-300' : 'text-emerald-300'
                  }`}
                >
                  {roundedImmune}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={t(language, 'controls.lymphatic.immuneLabel')}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={roundedImmune}
                className="h-1 w-full overflow-hidden rounded-full bg-slate-900"
              >
                <div
                  className={`h-full rounded-full transition-[width] duration-100 ${
                    isImmuneElevated
                      ? 'bg-gradient-to-r from-emerald-400 via-amber-400 to-pink-500'
                      : 'bg-gradient-to-r from-emerald-500 to-lime-400'
                  }`}
                  style={{ width: `${Math.max(6, roundedImmune)}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default LymphaticControls;
