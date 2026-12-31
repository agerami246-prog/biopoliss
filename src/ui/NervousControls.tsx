import { AlertTriangle, ShieldCheck, Zap } from 'lucide-react';
import { useGameStore } from '../core/gameStore';
import { physiologyEngine, usePhysiology } from '../core/physiology';
import { getAnatomyById } from '../data/anatomyDB';
import { LANGUAGE_META, t } from '../i18n/translations';
import {
  NERVOUS_MICRO_ANATOMY_IDS,
  resolveActiveMicroScene,
} from '../scene/BioScene';

// Register Phase 33 nervous pathology & therapy IDs so clicking them in micro mode
// keeps the Nervous Micro (Neuron) scene active.
NERVOUS_MICRO_ANATOMY_IDS.add('cerebral_ischemia');
NERVOUS_MICRO_ANATOMY_IDS.add('neural_stress');
NERVOUS_MICRO_ANATOMY_IDS.add('sedative_neuroprotection');

export function NervousControls() {
  const language = useGameStore((state) => state.language);
  const zoomScale = useGameStore((state) => state.zoomScale);
  const activeLayers = useGameStore((state) => state.activeLayers);
  const nervousVisible = activeLayers.nervous.visible;
  const skeletalVisible = activeLayers.skeletal.visible;
  const muscularVisible = activeLayers.muscular.visible;
  const respiratoryVisible = activeLayers.respiratory.visible;
  const selectedAnatomyId = useGameStore((state) => state.selectedAnatomyId);
  const setSelectedAnatomyId = useGameStore(
    (state) => state.setSelectedAnatomyId,
  );

  const neuralCondition = usePhysiology((state) => state.neuralCondition);
  const cerebralPerfusion = usePhysiology((state) => state.cerebralPerfusion);
  const stressLevel = usePhysiology((state) => state.stressLevel);
  const woundSeverity = usePhysiology((state) => state.woundSeverity);
  const boneCondition = usePhysiology((state) => state.boneCondition);
  const muscleExertion = usePhysiology((state) => state.muscleExertion);
  const lacticAcid = usePhysiology((state) => state.lacticAcid);
  const respiratoryCondition = usePhysiology(
    (state) => state.respiratoryCondition,
  );
  const bronchoconstriction = usePhysiology(
    (state) => state.bronchoconstriction,
  );
  const smokeExposure = usePhysiology((state) => state.smokeExposure);

  if (!nervousVisible) {
    return null;
  }

  const dir = LANGUAGE_META[language].dir;

  const selectedEntry = selectedAnatomyId
    ? getAnatomyById(selectedAnatomyId)
    : undefined;
  const isNervousSelected = selectedEntry?.systemId === 'nervous';

  const activeMicro = resolveActiveMicroScene(
    selectedAnatomyId,
    woundSeverity,
    activeLayers,
  );

  const shouldRenderInMacro =
    zoomScale === 'macro' &&
    (isNervousSelected || neuralCondition !== 'healthy');

  const shouldRenderInMicro =
    zoomScale === 'micro' && activeMicro === 'nervous';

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
    // Sit cleanly above <SkeletalControls />, <MuscularControls />, or <RespiratoryControls /> if active in macro mode
    const isSkeletalControlsVisible =
      skeletalVisible &&
      (selectedEntry?.systemId === 'skeletal' || boneCondition !== 'healthy');
    const isMuscularControlsVisible =
      muscularVisible &&
      (selectedEntry?.systemId === 'muscular' ||
        muscleExertion !== 'rest' ||
        lacticAcid > 15);
    const isRespiratoryControlsVisible =
      respiratoryVisible &&
      (selectedEntry?.systemId === 'respiratory' ||
        respiratoryCondition !== 'healthy' ||
        bronchoconstriction > 5 ||
        smokeExposure > 5);

    const activeMacroPanelsBelow =
      (isSkeletalControlsVisible ? 1 : 0) +
      (isMuscularControlsVisible ? 1 : 0) +
      (isRespiratoryControlsVisible ? 1 : 0);

    if (activeMacroPanelsBelow === 1) {
      positionClass = hasExpandedInspector
        ? 'bottom-[472px] md:bottom-[426px]'
        : 'bottom-[260px] md:bottom-[200px]';
    } else if (activeMacroPanelsBelow === 2) {
      positionClass = hasExpandedInspector
        ? 'bottom-[606px] md:bottom-[560px]'
        : 'bottom-[394px] md:bottom-[334px]';
    } else if (activeMacroPanelsBelow >= 3) {
      positionClass = hasExpandedInspector
        ? 'bottom-[740px] md:bottom-[694px]'
        : 'bottom-[528px] md:bottom-[468px]';
    }
  }

  const showStatusBar = cerebralPerfusion < 90 || stressLevel > 35;
  const perfusionPercent = Math.max(
    0,
    Math.min(100, Math.round(cerebralPerfusion)),
  );
  const stressPercent = Math.max(0, Math.min(100, Math.round(stressLevel)));

  const isIschemiaActive =
    neuralCondition === 'ischemia' ||
    (cerebralPerfusion < 90 &&
      (stressLevel <= 35 || cerebralPerfusion < 75) &&
      neuralCondition !== 'sedated');
  const isStressActive =
    neuralCondition === 'stress' ||
    (stressLevel > 35 && !isIschemiaActive && neuralCondition !== 'sedated');
  const isSedatedActive = neuralCondition === 'sedated';

  const showingPerfusionBar =
    neuralCondition === 'ischemia' ||
    (cerebralPerfusion < 90 && (stressLevel <= 35 || cerebralPerfusion < 75));

  const activeMetricPercent = showingPerfusionBar
    ? perfusionPercent
    : stressPercent;

  const statusBarLabel = showingPerfusionBar
    ? t(language, 'controls.nervous.perfusionLabel')
    : t(language, 'controls.nervous.stressLabel');

  const statusBarGradient = isSedatedActive
    ? 'from-cyan-500 via-teal-400 to-emerald-400'
    : showingPerfusionBar
      ? 'from-rose-600 via-red-500 to-purple-500'
      : 'from-amber-500 via-yellow-400 to-orange-400';

  const statusSummaryText = isSedatedActive
    ? t(language, 'controls.nervous.status.sedated')
    : showingPerfusionBar
      ? `${t(language, 'controls.nervous.status.ischemia')} (${perfusionPercent}%)`
      : `${t(language, 'controls.nervous.status.stress')} (${stressPercent}%)`;

  const statusSummaryClass = isSedatedActive
    ? 'text-cyan-300'
    : showingPerfusionBar
      ? 'text-rose-300'
      : 'text-amber-300';

  return (
    <div
      dir={dir}
      className={`pointer-events-none fixed inset-x-0 z-30 flex justify-center px-3 transition-[bottom] duration-150 md:px-6 lg:ps-[364px] lg:pe-6 ${positionClass}`}
    >
      <section
        aria-label={t(language, 'controls.nervous.aria')}
        className="pointer-events-auto w-full max-w-2xl rounded-2xl border border-amber-400/35 bg-[#0a1224]/92 px-3 py-2 text-start text-slate-100 shadow-[0_14px_38px_rgba(2,6,23,0.72)] sm:px-4"
      >
        {/* 3 Compact Thumb-Friendly Nervous Action Buttons */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              physiologyEngine.triggerBrainIschemia();
              setSelectedAnatomyId('cerebral_ischemia');
            }}
            aria-pressed={isIschemiaActive}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 text-[10.5px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400 sm:px-2.5 sm:text-xs ${
              isIschemiaActive
                ? 'border-rose-400/80 bg-rose-500/25 text-rose-100 ring-1 ring-inset ring-rose-400/50'
                : 'border-rose-400/30 bg-[#050a14]/90 text-rose-200 hover:border-rose-400/65 hover:bg-rose-500/15 hover:text-rose-100'
            }`}
          >
            <AlertTriangle
              className="h-3.5 w-3.5 shrink-0 text-rose-300"
              aria-hidden="true"
            />
            <span className="truncate">
              {t(language, 'controls.nervous.ischemia')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              physiologyEngine.triggerAcuteStress();
              setSelectedAnatomyId('neural_stress');
            }}
            aria-pressed={isStressActive}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 text-[10.5px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 sm:px-2.5 sm:text-xs ${
              isStressActive
                ? 'border-amber-400/75 bg-amber-500/25 text-amber-100 ring-1 ring-inset ring-amber-400/45'
                : 'border-amber-400/35 bg-[#050a14]/90 text-amber-200 hover:border-amber-400/65 hover:bg-amber-500/15 hover:text-amber-100'
            }`}
          >
            <Zap
              className="h-3.5 w-3.5 shrink-0 text-amber-300"
              aria-hidden="true"
            />
            <span className="truncate">
              {t(language, 'controls.nervous.stress')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              physiologyEngine.applySedativeAndRestore();
              setSelectedAnatomyId('sedative_neuroprotection');
            }}
            aria-pressed={isSedatedActive}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 text-[10.5px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 sm:px-2.5 sm:text-xs ${
              isSedatedActive
                ? 'border-cyan-400/80 bg-cyan-500/25 text-cyan-100 ring-1 ring-inset ring-cyan-400/50'
                : 'border-emerald-400/35 bg-[#050a14]/90 text-emerald-200 hover:border-cyan-400/65 hover:bg-cyan-500/15 hover:text-cyan-100'
            }`}
          >
            <ShieldCheck
              className="h-3.5 w-3.5 shrink-0 text-cyan-300"
              aria-hidden="true"
            />
            <span className="truncate">
              {t(language, 'controls.nervous.sedative')}
            </span>
          </button>
        </div>

        {/* Slim Live Pill Bar when cerebralPerfusion < 90 or stressLevel > 35 */}
        {showStatusBar && (
          <div className="mt-2 border-t border-amber-400/15 pt-1.5">
            <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
              <div className="flex min-w-0 items-center gap-1.5 font-semibold">
                <span className="shrink-0 text-slate-300">
                  {statusBarLabel}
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
                {activeMetricPercent}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={statusBarLabel}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={activeMetricPercent}
              className="h-1.5 w-full overflow-hidden rounded-full bg-[#050a14] ring-1 ring-inset ring-[#1b2a47]"
            >
              <div
                className={`h-full rounded-full bg-gradient-to-l transition-[width] duration-100 ${statusBarGradient}`}
                style={{ width: `${Math.max(4, activeMetricPercent)}%` }}
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default NervousControls;
