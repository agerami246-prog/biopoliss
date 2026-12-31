import { Activity, AlertTriangle, Sparkles } from 'lucide-react';
import { useGameStore } from '../core/gameStore';
import { physiologyEngine, usePhysiology } from '../core/physiology';
import { getAnatomyById } from '../data/anatomyDB';
import { LANGUAGE_META, t } from '../i18n/translations';

export function SkeletalControls() {
  const language = useGameStore((state) => state.language);
  const zoomScale = useGameStore((state) => state.zoomScale);
  const skeletalLayerVisible = useGameStore(
    (state) => state.activeLayers.skeletal.visible,
  );
  const selectedAnatomyId = useGameStore((state) => state.selectedAnatomyId);
  const setSelectedAnatomyId = useGameStore(
    (state) => state.setSelectedAnatomyId,
  );

  const boneDensity = usePhysiology((state) => state.boneDensity);
  const boneCondition = usePhysiology((state) => state.boneCondition);
  const fractureSeverity = usePhysiology((state) => state.fractureSeverity);
  const isBoneHealingBoosted = usePhysiology(
    (state) => state.isBoneHealingBoosted,
  );

  const selectedEntry = selectedAnatomyId
    ? getAnatomyById(selectedAnatomyId)
    : undefined;
  const isSkeletalSelected = selectedEntry?.systemId === 'skeletal';

  if (
    zoomScale !== 'macro' ||
    !skeletalLayerVisible ||
    (!isSkeletalSelected && boneCondition === 'healthy')
  ) {
    return null;
  }

  const dir = LANGUAGE_META[language].dir;

  const hasExpandedInspector = Boolean(selectedEntry);
  const hasFracture = fractureSeverity > 0;
  const isOsteoporotic = boneDensity < 80;
  const densityPercent = Math.round(boneDensity);
  const healingProgressPercent = hasFracture
    ? Math.max(0, Math.min(100, Math.round(((90 - Math.min(90, fractureSeverity)) / 90) * 100)))
    : 100;

  const densityBarClass = isBoneHealingBoosted && boneDensity < 98
    ? 'from-emerald-500 to-cyan-300'
    : isOsteoporotic
      ? 'from-amber-600 via-amber-500 to-yellow-300'
      : 'from-cyan-500 via-teal-400 to-emerald-400';

  const fractureBarClass = isBoneHealingBoosted
    ? 'from-emerald-500 via-teal-400 to-cyan-300'
    : 'from-rose-600 via-rose-500 to-amber-400';

  const densityStatusText =
    isBoneHealingBoosted && boneDensity < 98
      ? t(language, 'controls.skeletal.status.mineralizing')
      : isOsteoporotic
        ? t(language, 'controls.skeletal.status.osteoporotic')
        : t(language, 'controls.skeletal.status.healthy');

  const densityStatusClass =
    isBoneHealingBoosted && boneDensity < 98
      ? 'text-emerald-300'
      : isOsteoporotic
        ? 'text-amber-300'
        : 'text-cyan-300';

  const positionClass = hasExpandedInspector
    ? 'bottom-[338px] md:bottom-[292px]'
    : 'bottom-[124px] md:bottom-[64px]';

  return (
    <div
      dir={dir}
      className={`pointer-events-none fixed inset-x-0 z-30 flex justify-center px-3 transition-[bottom] duration-150 md:px-6 lg:ps-[364px] lg:pe-6 ${positionClass}`}
    >
      <section
        aria-label={t(language, 'controls.skeletal.aria')}
        className="pointer-events-auto w-full max-w-2xl rounded-2xl border border-cyan-400/30 bg-[#0a1224]/92 px-3 py-2.5 text-start text-slate-100 shadow-[0_14px_38px_rgba(2,6,23,0.72)] sm:px-4"
      >
        {/* 3 Compact Thumb-Friendly Action Buttons */}
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              physiologyEngine.inflictFracture();
              setSelectedAnatomyId('fracture');
            }}
            aria-pressed={boneCondition === 'fracture' && hasFracture}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-2 text-[10.5px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400 sm:px-2.5 sm:text-xs ${
              boneCondition === 'fracture' && hasFracture
                ? 'border-rose-400/70 bg-rose-500/25 text-rose-100 ring-1 ring-inset ring-rose-400/40'
                : 'border-rose-400/30 bg-[#050a14]/90 text-rose-200 hover:border-rose-400/60 hover:bg-rose-500/15 hover:text-rose-100'
            }`}
          >
            <Activity className="h-3.5 w-3.5 shrink-0 text-rose-300" aria-hidden="true" />
            <span className="truncate">
              {t(language, 'controls.skeletal.fracture')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              physiologyEngine.triggerOsteoporosis();
              setSelectedAnatomyId('osteoporosis');
            }}
            aria-pressed={boneCondition === 'osteoporosis'}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-2 text-[10.5px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 sm:px-2.5 sm:text-xs ${
              boneCondition === 'osteoporosis'
                ? 'border-amber-400/70 bg-amber-500/25 text-amber-100 ring-1 ring-inset ring-amber-400/40'
                : 'border-amber-400/30 bg-[#050a14]/90 text-amber-200 hover:border-amber-400/60 hover:bg-amber-500/15 hover:text-amber-100'
            }`}
          >
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
            <span className="truncate">
              {t(language, 'controls.skeletal.osteoporosis')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              physiologyEngine.strengthenBones();
              setSelectedAnatomyId('osteoblast');
            }}
            aria-pressed={isBoneHealingBoosted}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-2 text-[10.5px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 sm:px-2.5 sm:text-xs ${
              isBoneHealingBoosted
                ? 'border-emerald-400/75 bg-emerald-500/25 text-emerald-100 ring-1 ring-inset ring-emerald-400/45'
                : 'border-emerald-400/35 bg-[#050a14]/90 text-emerald-200 hover:border-emerald-400/65 hover:bg-emerald-500/15 hover:text-emerald-100'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
            <span className="truncate">
              {t(language, 'controls.skeletal.calcium')}
            </span>
          </button>
        </div>

        {/* Live Bone Mineral Density Bar & Fracture Repair Progress Bar */}
        <div className="mt-2.5 space-y-2 border-t border-cyan-400/15 pt-2">
          <div>
            <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-1.5 font-semibold">
                <span className="text-slate-300">
                  {t(language, 'controls.skeletal.density')}
                </span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span className={densityStatusClass}>{densityStatusText}</span>
              </div>
              <span
                dir="ltr"
                className="font-mono text-[11px] font-bold tabular-nums text-slate-100"
              >
                {densityPercent}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={t(language, 'controls.skeletal.density')}
              aria-valuemin={45}
              aria-valuemax={100}
              aria-valuenow={densityPercent}
              className="h-2 w-full overflow-hidden rounded-full bg-[#050a14] ring-1 ring-inset ring-[#1b2a47]"
            >
              <div
                className={`h-full rounded-full bg-gradient-to-l transition-[width] duration-100 ${densityBarClass}`}
                style={{ width: `${densityPercent}%` }}
              />
            </div>
          </div>

          {hasFracture && (
            <div>
              <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                <div className="flex items-center gap-1.5 font-semibold">
                  <span className="text-slate-300">
                    {t(language, 'controls.skeletal.healingLabel')}
                  </span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span
                    className={
                      isBoneHealingBoosted ? 'text-emerald-300' : 'text-rose-300'
                    }
                  >
                    {isBoneHealingBoosted
                      ? t(language, 'controls.skeletal.healing.boosted')
                      : t(language, 'controls.skeletal.healing.natural')}
                  </span>
                </div>
                <span
                  dir="ltr"
                  className="font-mono text-[11px] font-bold tabular-nums text-slate-100"
                >
                  {healingProgressPercent}%
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={t(language, 'controls.skeletal.healingLabel')}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={healingProgressPercent}
                className="h-2 w-full overflow-hidden rounded-full bg-[#050a14] ring-1 ring-inset ring-[#1b2a47]"
              >
                <div
                  className={`h-full rounded-full bg-gradient-to-l transition-[width] duration-100 ${fractureBarClass}`}
                  style={{ width: `${Math.max(4, healingProgressPercent)}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default SkeletalControls;
