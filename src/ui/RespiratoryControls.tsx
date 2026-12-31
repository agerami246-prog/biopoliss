import { Activity, CloudFog, Wind } from 'lucide-react';
import { useGameStore } from '../core/gameStore';
import { physiologyEngine, usePhysiology } from '../core/physiology';
import { getAnatomyById } from '../data/anatomyDB';
import { LANGUAGE_META, t } from '../i18n/translations';
import {
  RESPIRATORY_MICRO_ANATOMY_IDS,
  resolveActiveMicroScene,
} from '../scene/BioScene';

// Register Phase 29 respiratory pathology & therapy IDs so clicking them in micro mode
// keeps the Respiratory Micro (Alveoli) scene active.
RESPIRATORY_MICRO_ANATOMY_IDS.add('smoke_tar');
RESPIRATORY_MICRO_ANATOMY_IDS.add('asthma_bronchospasm');
RESPIRATORY_MICRO_ANATOMY_IDS.add('bronchodilator_o2');

export function RespiratoryControls() {
  const language = useGameStore((state) => state.language);
  const zoomScale = useGameStore((state) => state.zoomScale);
  const activeLayers = useGameStore((state) => state.activeLayers);
  const respiratoryVisible = activeLayers.respiratory.visible;
  const skeletalVisible = activeLayers.skeletal.visible;
  const muscularVisible = activeLayers.muscular.visible;
  const selectedAnatomyId = useGameStore((state) => state.selectedAnatomyId);
  const setSelectedAnatomyId = useGameStore(
    (state) => state.setSelectedAnatomyId,
  );

  const respiratoryCondition = usePhysiology(
    (state) => state.respiratoryCondition,
  );
  const smokeExposure = usePhysiology((state) => state.smokeExposure);
  const bronchoconstriction = usePhysiology(
    (state) => state.bronchoconstriction,
  );
  const oxygenTherapyActive = usePhysiology(
    (state) => state.oxygenTherapyActive,
  );
  const woundSeverity = usePhysiology((state) => state.woundSeverity);
  const boneCondition = usePhysiology((state) => state.boneCondition);
  const muscleExertion = usePhysiology((state) => state.muscleExertion);
  const lacticAcid = usePhysiology((state) => state.lacticAcid);

  if (!respiratoryVisible) {
    return null;
  }

  const dir = LANGUAGE_META[language].dir;

  const selectedEntry = selectedAnatomyId
    ? getAnatomyById(selectedAnatomyId)
    : undefined;
  const isRespiratorySelected = selectedEntry?.systemId === 'respiratory';

  const activeMicro = resolveActiveMicroScene(
    selectedAnatomyId,
    woundSeverity,
    activeLayers,
  );

  const shouldRenderInMacro =
    zoomScale === 'macro' &&
    (isRespiratorySelected ||
      respiratoryCondition !== 'healthy' ||
      bronchoconstriction > 5 ||
      smokeExposure > 5);

  const shouldRenderInMicro =
    zoomScale === 'micro' && activeMicro === 'respiratory';

  if (!shouldRenderInMacro && !shouldRenderInMicro) {
    return null;
  }

  const hasExpandedInspector = Boolean(selectedEntry);

  let positionClass = hasExpandedInspector
    ? 'bottom-[338px] md:bottom-[292px]'
    : 'bottom-[124px] md:bottom-[64px]';

  if (zoomScale === 'micro') {
    // Sit cleanly above <MicroViewSwitcher /> in micro mode with zero overlap
    positionClass = hasExpandedInspector
      ? 'bottom-[390px] md:bottom-[344px]'
      : 'bottom-[176px] md:bottom-[116px]';
  } else {
    // Sit cleanly above <SkeletalControls /> or <MuscularControls /> if either is active in macro mode
    const isSkeletalControlsVisible =
      skeletalVisible &&
      (selectedEntry?.systemId === 'skeletal' || boneCondition !== 'healthy');
    const isMuscularControlsVisible =
      muscularVisible &&
      (selectedEntry?.systemId === 'muscular' ||
        muscleExertion !== 'rest' ||
        lacticAcid > 15);
    const activeMacroPanelsBelow =
      (isSkeletalControlsVisible ? 1 : 0) + (isMuscularControlsVisible ? 1 : 0);

    if (activeMacroPanelsBelow === 1) {
      positionClass = hasExpandedInspector
        ? 'bottom-[472px] md:bottom-[426px]'
        : 'bottom-[260px] md:bottom-[200px]';
    } else if (activeMacroPanelsBelow >= 2) {
      positionClass = hasExpandedInspector
        ? 'bottom-[606px] md:bottom-[560px]'
        : 'bottom-[394px] md:bottom-[334px]';
    }
  }

  const showStatusBar = bronchoconstriction > 5 || smokeExposure > 5;
  const bronchoPercent = Math.max(
    0,
    Math.min(100, Math.round(bronchoconstriction)),
  );
  const smokePercent = Math.max(0, Math.min(100, Math.round(smokeExposure)));
  const combinedSeverityPercent = Math.max(bronchoPercent, smokePercent);

  const isSmokeActive =
    respiratoryCondition === 'smoke' ||
    (smokeExposure > 35 && bronchoconstriction < 55 && !oxygenTherapyActive);
  const isAsthmaActive =
    respiratoryCondition === 'asthma' ||
    (bronchoconstriction >= 55 && !oxygenTherapyActive);

  const statusBarGradient = oxygenTherapyActive
    ? 'from-cyan-500 via-teal-400 to-emerald-400'
    : isAsthmaActive
      ? 'from-rose-600 via-red-500 to-amber-400'
      : 'from-slate-500 via-amber-500 to-orange-400';

  const statusSummaryText = oxygenTherapyActive
    ? t(language, 'controls.respiratory.status.clearing')
    : isAsthmaActive
      ? `${t(language, 'controls.respiratory.status.asthma')} (${bronchoPercent}%)`
      : `${t(language, 'controls.respiratory.status.smoke')} (${smokePercent}%) · ${t(language, 'controls.respiratory.status.constriction')} (${bronchoPercent}%)`;

  const statusSummaryClass = oxygenTherapyActive
    ? 'text-cyan-300'
    : isAsthmaActive
      ? 'text-rose-300'
      : 'text-amber-300';

  return (
    <div
      dir={dir}
      className={`pointer-events-none fixed inset-x-0 z-30 flex justify-center px-3 transition-[bottom] duration-150 md:px-6 lg:ps-[364px] lg:pe-6 ${positionClass}`}
    >
      <section
        aria-label={t(language, 'controls.respiratory.aria')}
        className="pointer-events-auto w-full max-w-2xl rounded-2xl border border-cyan-400/35 bg-[#0a1224]/92 px-3 py-2 text-start text-slate-100 shadow-[0_14px_38px_rgba(2,6,23,0.72)] sm:px-4"
      >
        {/* 3 Compact Thumb-Friendly Respiratory Action Buttons */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              physiologyEngine.triggerSmokeExposure();
              setSelectedAnatomyId('smoke_tar');
            }}
            aria-pressed={isSmokeActive}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 text-[10.5px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 sm:px-2.5 sm:text-xs ${
              isSmokeActive
                ? 'border-amber-400/75 bg-amber-500/25 text-amber-100 ring-1 ring-inset ring-amber-400/45'
                : 'border-slate-500/40 bg-[#050a14]/90 text-slate-200 hover:border-amber-400/55 hover:bg-amber-500/15 hover:text-amber-100'
            }`}
          >
            <CloudFog
              className="h-3.5 w-3.5 shrink-0 text-amber-300"
              aria-hidden="true"
            />
            <span className="truncate">
              {t(language, 'controls.respiratory.smoke')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              physiologyEngine.triggerAsthmaAttack();
              setSelectedAnatomyId('asthma_bronchospasm');
            }}
            aria-pressed={isAsthmaActive}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 text-[10.5px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400 sm:px-2.5 sm:text-xs ${
              isAsthmaActive
                ? 'border-rose-400/80 bg-rose-500/25 text-rose-100 ring-1 ring-inset ring-rose-400/50'
                : 'border-rose-400/30 bg-[#050a14]/90 text-rose-200 hover:border-rose-400/65 hover:bg-rose-500/15 hover:text-rose-100'
            }`}
          >
            <Activity
              className="h-3.5 w-3.5 shrink-0 text-rose-300"
              aria-hidden="true"
            />
            <span className="truncate">
              {t(language, 'controls.respiratory.asthma')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              physiologyEngine.applyBronchodilatorAndOxygen();
              setSelectedAnatomyId('bronchodilator_o2');
            }}
            aria-pressed={oxygenTherapyActive}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 text-[10.5px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 sm:px-2.5 sm:text-xs ${
              oxygenTherapyActive
                ? 'border-cyan-400/80 bg-cyan-500/25 text-cyan-100 ring-1 ring-inset ring-cyan-400/50'
                : 'border-emerald-400/35 bg-[#050a14]/90 text-emerald-200 hover:border-cyan-400/65 hover:bg-cyan-500/15 hover:text-cyan-100'
            }`}
          >
            <Wind
              className="h-3.5 w-3.5 shrink-0 text-cyan-300"
              aria-hidden="true"
            />
            <span className="truncate">
              {t(language, 'controls.respiratory.bronchodilator')}
            </span>
          </button>
        </div>

        {/* Slim Live Status Bar when bronchoconstriction > 5 or smokeExposure > 5 */}
        {showStatusBar && (
          <div className="mt-2 border-t border-cyan-400/15 pt-1.5">
            <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
              <div className="flex min-w-0 items-center gap-1.5 font-semibold">
                <span className="shrink-0 text-slate-300">
                  {t(language, 'controls.respiratory.statusLabel')}
                </span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span className={`truncate ${statusSummaryClass}`}>
                  {statusSummaryText}
                </span>
              </div>
              <span
                dir="ltr"
                className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-slate-100"
              >
                {combinedSeverityPercent}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={t(language, 'controls.respiratory.statusLabel')}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={combinedSeverityPercent}
              className="h-1.5 w-full overflow-hidden rounded-full bg-[#050a14] ring-1 ring-inset ring-[#1b2a47]"
            >
              <div
                className={`h-full rounded-full bg-gradient-to-l transition-[width] duration-100 ${statusBarGradient}`}
                style={{ width: `${Math.max(4, combinedSeverityPercent)}%` }}
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default RespiratoryControls;
