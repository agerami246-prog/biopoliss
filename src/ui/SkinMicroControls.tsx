import { Flame, Scissors, Sparkles } from 'lucide-react';
import { useGameStore } from '../core/gameStore';
import { physiologyEngine, usePhysiology } from '../core/physiology';
import { getAnatomyById } from '../data/anatomyDB';
import { LANGUAGE_META, t } from '../i18n/translations';
import { resolveActiveMicroScene } from '../scene/BioScene';

export function SkinMicroControls() {
  const language = useGameStore((state) => state.language);
  const zoomScale = useGameStore((state) => state.zoomScale);
  const activeLayers = useGameStore((state) => state.activeLayers);
  const skinLayerVisible = activeLayers.integumentary.visible;
  const selectedAnatomyId = useGameStore((state) => state.selectedAnatomyId);
  const setSelectedAnatomyId = useGameStore((state) => state.setSelectedAnatomyId);

  const skinCondition = usePhysiology((state) => state.skinCondition);
  const woundSeverity = usePhysiology((state) => state.woundSeverity);
  const isHealingBoosted = usePhysiology((state) => state.isHealingBoosted);

  const activeMicro = resolveActiveMicroScene(
    selectedAnatomyId,
    woundSeverity,
    activeLayers,
  );

  if (zoomScale !== 'micro' || !skinLayerVisible || activeMicro !== 'skin') {
    return null;
  }

  const dir = LANGUAGE_META[language].dir;

  const hasExpandedInspector = Boolean(
    selectedAnatomyId && getAnatomyById(selectedAnatomyId),
  );
  const hasWound = woundSeverity > 0;
  const severityPercent = Math.round(woundSeverity);
  const isCut = skinCondition === 'cut';
  const isBurn = skinCondition === 'burn';

  const progressBarClass = isHealingBoosted
    ? 'from-emerald-500 to-cyan-300'
    : isBurn
      ? 'from-amber-500 via-orange-500 to-rose-500'
      : 'from-rose-600 via-rose-500 to-pink-400';

  const positionClass = hasExpandedInspector
    ? 'bottom-[338px] md:bottom-[292px]'
    : 'bottom-[124px] md:bottom-[64px]';

  return (
    <div
      dir={dir}
      className={`pointer-events-none fixed inset-x-0 z-30 flex justify-center px-3 transition-[bottom] duration-150 md:px-6 lg:ps-[364px] lg:pe-6 ${positionClass}`}
    >
      <section
        aria-label={t(language, 'controls.skin.aria')}
        className="pointer-events-auto w-full max-w-2xl rounded-2xl border border-cyan-400/30 bg-[#0a1224]/92 px-3 py-2.5 text-start text-slate-100 shadow-[0_14px_38px_rgba(2,6,23,0.72)] sm:px-4"
      >
        {/* 3 Compact Thumb-Friendly Action Buttons */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => {
              physiologyEngine.inflictSkinCut();
              setSelectedAnatomyId('epidermis');
            }}
            aria-pressed={isCut && hasWound}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-2 text-[11px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400 sm:text-xs ${
              isCut && hasWound
                ? 'border-rose-400/70 bg-rose-500/25 text-rose-100 ring-1 ring-inset ring-rose-400/40'
                : 'border-rose-400/30 bg-[#050a14]/90 text-rose-200 hover:border-rose-400/60 hover:bg-rose-500/15 hover:text-rose-100'
            }`}
          >
            <Scissors className="h-3.5 w-3.5 shrink-0 text-rose-300" aria-hidden="true" />
            <span className="truncate">{t(language, 'controls.skin.cut')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              physiologyEngine.inflictSkinBurn();
              setSelectedAnatomyId('dermis');
            }}
            aria-pressed={isBurn && hasWound}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-2 text-[11px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 sm:text-xs ${
              isBurn && hasWound
                ? 'border-amber-400/70 bg-amber-500/25 text-amber-100 ring-1 ring-inset ring-amber-400/40'
                : 'border-amber-400/30 bg-[#050a14]/90 text-amber-200 hover:border-amber-400/60 hover:bg-amber-500/15 hover:text-amber-100'
            }`}
          >
            <Flame className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
            <span className="truncate">{t(language, 'controls.skin.burn')}</span>
          </button>

          <button
            type="button"
            onClick={() => physiologyEngine.healSkin()}
            disabled={!hasWound}
            aria-pressed={isHealingBoosted && hasWound}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-2 text-[11px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 disabled:cursor-not-allowed disabled:opacity-45 sm:text-xs ${
              isHealingBoosted && hasWound
                ? 'border-emerald-400/75 bg-emerald-500/25 text-emerald-100 ring-1 ring-inset ring-emerald-400/45'
                : 'border-emerald-400/35 bg-[#050a14]/90 text-emerald-200 hover:border-emerald-400/65 hover:bg-emerald-500/15 hover:text-emerald-100 disabled:hover:border-emerald-400/35 disabled:hover:bg-[#050a14]/90'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
            <span className="truncate">{t(language, 'controls.skin.heal')}</span>
          </button>
        </div>

        {/* Sleek Live Repair Progress Bar when Wound Severity > 0 */}
        {hasWound && (
          <div className="mt-2.5 border-t border-cyan-400/15 pt-2">
            <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-1.5 font-semibold">
                <span className="text-slate-300">
                  {t(language, 'controls.skin.severity')}
                </span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span
                  className={
                    isHealingBoosted
                      ? 'text-emerald-300'
                      : isBurn
                        ? 'text-amber-300'
                        : 'text-rose-300'
                  }
                >
                  {t(language, 'controls.skin.healing')}
                </span>
              </div>
              <span
                dir="ltr"
                className="font-mono text-[11px] font-bold tabular-nums text-slate-100"
              >
                {severityPercent}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={t(language, 'controls.skin.severity')}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={severityPercent}
              className="h-2 w-full overflow-hidden rounded-full bg-[#050a14] ring-1 ring-inset ring-[#1b2a47]"
            >
              <div
                className={`h-full rounded-full bg-gradient-to-l transition-[width] duration-100 ${progressBarClass}`}
                style={{ width: `${severityPercent}%` }}
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default SkinMicroControls;
