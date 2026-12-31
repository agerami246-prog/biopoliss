import { Dumbbell, Flame, Wind } from 'lucide-react';
import { useGameStore } from '../core/gameStore';
import { physiologyEngine, usePhysiology } from '../core/physiology';
import { getAnatomyById } from '../data/anatomyDB';
import { LANGUAGE_META, t } from '../i18n/translations';

export function MuscularControls() {
  const language = useGameStore((state) => state.language);
  const zoomScale = useGameStore((state) => state.zoomScale);
  const muscularLayerVisible = useGameStore(
    (state) => state.activeLayers.muscular.visible,
  );
  const skeletalLayerVisible = useGameStore(
    (state) => state.activeLayers.skeletal.visible,
  );
  const selectedAnatomyId = useGameStore((state) => state.selectedAnatomyId);
  const setSelectedAnatomyId = useGameStore(
    (state) => state.setSelectedAnatomyId,
  );

  const muscleExertion = usePhysiology((state) => state.muscleExertion);
  const lacticAcid = usePhysiology((state) => state.lacticAcid);
  const muscleEnergy = usePhysiology((state) => state.muscleEnergy);
  const boneCondition = usePhysiology((state) => state.boneCondition);

  const selectedEntry = selectedAnatomyId
    ? getAnatomyById(selectedAnatomyId)
    : undefined;
  const isMuscularSelected = selectedEntry?.systemId === 'muscular';

  if (
    zoomScale !== 'macro' ||
    !muscularLayerVisible ||
    (!isMuscularSelected && muscleExertion === 'rest' && lacticAcid <= 15)
  ) {
    return null;
  }

  const dir = LANGUAGE_META[language].dir;

  const hasExpandedInspector = Boolean(selectedEntry);
  const isSkeletalControlsVisible =
    skeletalLayerVisible &&
    (selectedEntry?.systemId === 'skeletal' || boneCondition !== 'healthy');

  const energyPercent = Math.max(0, Math.min(100, Math.round(muscleEnergy)));
  const lacticPercent = Math.max(0, Math.min(100, Math.round(lacticAcid)));

  const isRecovering = muscleExertion === 'rest' && lacticAcid > 15;
  const isHighLactic = lacticAcid > 35 || muscleExertion === 'fatigue';

  const energyBarClass =
    energyPercent <= 25
      ? 'from-rose-600 via-rose-500 to-amber-400'
      : energyPercent <= 55
        ? 'from-amber-500 via-yellow-400 to-emerald-400'
        : 'from-emerald-500 via-teal-400 to-cyan-300';

  const lacticBarClass = isRecovering
    ? 'from-cyan-500 via-teal-400 to-emerald-400'
    : isHighLactic
      ? 'from-violet-600 via-orange-500 to-amber-400'
      : 'from-rose-500 via-amber-500 to-yellow-300';

  const energyStatusText =
    muscleExertion === 'exercise'
      ? t(language, 'controls.muscular.energy.consuming')
      : isRecovering || (muscleExertion === 'rest' && energyPercent < 98)
        ? t(language, 'controls.muscular.energy.rebuilding')
        : energyPercent <= 30
          ? t(language, 'controls.muscular.energy.depleted')
          : t(language, 'controls.muscular.energy.ready');

  const energyStatusClass =
    energyPercent <= 30
      ? 'text-rose-300'
      : muscleExertion === 'exercise'
        ? 'text-amber-300'
        : 'text-emerald-300';

  const lacticStatusText =
    muscleExertion === 'fatigue'
      ? t(language, 'controls.muscular.lactic.acidosis')
      : isRecovering
        ? t(language, 'controls.muscular.lactic.clearing')
        : isHighLactic
          ? t(language, 'controls.muscular.lactic.high')
          : t(language, 'controls.muscular.lactic.normal');

  const lacticStatusClass =
    muscleExertion === 'fatigue'
      ? 'text-amber-300'
      : isRecovering
        ? 'text-cyan-300'
        : isHighLactic
          ? 'text-orange-300'
          : 'text-slate-300';

  const positionClass = isSkeletalControlsVisible
    ? hasExpandedInspector
      ? 'bottom-[472px] md:bottom-[426px]'
      : 'bottom-[260px] md:bottom-[200px]'
    : hasExpandedInspector
      ? 'bottom-[338px] md:bottom-[292px]'
      : 'bottom-[124px] md:bottom-[64px]';

  return (
    <div
      dir={dir}
      className={`pointer-events-none fixed inset-x-0 z-30 flex justify-center px-3 transition-[bottom] duration-150 md:px-6 lg:ps-[364px] lg:pe-6 ${positionClass}`}
    >
      <section
        aria-label={t(language, 'controls.muscular.aria')}
        className="pointer-events-auto w-full max-w-2xl rounded-2xl border border-rose-400/30 bg-[#0a1224]/92 px-3 py-2.5 text-start text-slate-100 shadow-[0_14px_38px_rgba(2,6,23,0.72)] sm:px-4"
      >
        {/* 3 Compact Thumb-Friendly Muscular Action Buttons */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              physiologyEngine.startExercise();
              setSelectedAnatomyId('myofibril');
            }}
            aria-pressed={muscleExertion === 'exercise'}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-2 text-[10.5px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400 sm:px-2.5 sm:text-xs ${
              muscleExertion === 'exercise'
                ? 'border-rose-400/75 bg-rose-500/25 text-rose-100 ring-1 ring-inset ring-rose-400/45'
                : 'border-rose-400/30 bg-[#050a14]/90 text-rose-200 hover:border-rose-400/60 hover:bg-rose-500/15 hover:text-rose-100'
            }`}
          >
            <Dumbbell className="h-3.5 w-3.5 shrink-0 text-rose-300" aria-hidden="true" />
            <span className="truncate">
              {t(language, 'controls.muscular.exercise')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              physiologyEngine.triggerMuscleFatigue();
              setSelectedAnatomyId('lactic_acid');
            }}
            aria-pressed={muscleExertion === 'fatigue'}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-2 text-[10.5px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 sm:px-2.5 sm:text-xs ${
              muscleExertion === 'fatigue'
                ? 'border-amber-400/75 bg-amber-500/25 text-amber-100 ring-1 ring-inset ring-amber-400/45'
                : 'border-amber-400/30 bg-[#050a14]/90 text-amber-200 hover:border-amber-400/60 hover:bg-amber-500/15 hover:text-amber-100'
            }`}
          >
            <Flame className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
            <span className="truncate">
              {t(language, 'controls.muscular.fatigue')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              physiologyEngine.restAndRecover();
              setSelectedAnatomyId('muscle_fatigue');
            }}
            aria-pressed={isRecovering}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-2 text-[10.5px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 sm:px-2.5 sm:text-xs ${
              isRecovering
                ? 'border-emerald-400/75 bg-emerald-500/25 text-emerald-100 ring-1 ring-inset ring-emerald-400/45'
                : 'border-emerald-400/35 bg-[#050a14]/90 text-emerald-200 hover:border-emerald-400/65 hover:bg-emerald-500/15 hover:text-emerald-100'
            }`}
          >
            <Wind className="h-3.5 w-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
            <span className="truncate">
              {t(language, 'controls.muscular.rest')}
            </span>
          </button>
        </div>

        {/* 2 Sleek Live Mini Progress Bars: Muscle Energy (ATP %) & Lactic Acid (%) */}
        <div className="mt-2.5 grid grid-cols-1 gap-2 border-t border-rose-400/15 pt-2 sm:grid-cols-2 sm:gap-3">
          <div>
            <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
              <div className="flex min-w-0 items-center gap-1.5 font-semibold">
                <span className="shrink-0 text-slate-300">
                  {t(language, 'controls.muscular.energyLabel')}
                </span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span className={`truncate ${energyStatusClass}`}>
                  {energyStatusText}
                </span>
              </div>
              <span
                dir="ltr"
                className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-slate-100"
              >
                {energyPercent}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={t(language, 'controls.muscular.energyLabel')}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={energyPercent}
              className="h-2 w-full overflow-hidden rounded-full bg-[#050a14] ring-1 ring-inset ring-[#1b2a47]"
            >
              <div
                className={`h-full rounded-full bg-gradient-to-l transition-[width] duration-100 ${energyBarClass}`}
                style={{ width: `${Math.max(2, energyPercent)}%` }}
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
              <div className="flex min-w-0 items-center gap-1.5 font-semibold">
                <span className="shrink-0 text-slate-300">
                  {t(language, 'controls.muscular.lacticLabel')}
                </span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span className={`truncate ${lacticStatusClass}`}>
                  {lacticStatusText}
                </span>
              </div>
              <span
                dir="ltr"
                className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-slate-100"
              >
                {lacticPercent}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={t(language, 'controls.muscular.lacticLabel')}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={lacticPercent}
              className="h-2 w-full overflow-hidden rounded-full bg-[#050a14] ring-1 ring-inset ring-[#1b2a47]"
            >
              <div
                className={`h-full rounded-full bg-gradient-to-l transition-[width] duration-100 ${lacticBarClass}`}
                style={{ width: `${Math.max(4, lacticPercent)}%` }}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default MuscularControls;
