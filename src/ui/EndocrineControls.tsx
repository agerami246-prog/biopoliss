import { Flame, RefreshCw, Scale, Syringe, TrendingDown, Zap } from 'lucide-react';
import { useGameStore } from '../core/gameStore';
import { physiologyEngine, usePhysiology } from '../core/physiology';
import { getAnatomyById } from '../data/anatomyDB';
import { LANGUAGE_META, t } from '../i18n/translations';

const REPRODUCTIVE_ORGAN_IDS = new Set<string>([
  'uterus',
  'ovaries',
  'fallopian_tubes',
  'male_gonads',
  'vas_deferens',
  'prostate_gland',
]);

export function EndocrineControls() {
  const language = useGameStore((state) => state.language);
  const sex = useGameStore((state) => state.sex);
  const zoomScale = useGameStore((state) => state.zoomScale);
  const activeLayers = useGameStore((state) => state.activeLayers);
  const endocrineVisible = activeLayers.endocrine.visible;
  const reproductiveVisible = activeLayers.reproductive.visible;
  const selectedAnatomyId = useGameStore((state) => state.selectedAnatomyId);
  const setSelectedAnatomyId = useGameStore(
    (state) => state.setSelectedAnatomyId,
  );

  const adrenalineLevel = usePhysiology((state) => state.adrenalineLevel);
  const thyroidLevel = usePhysiology((state) => state.thyroidLevel);
  const insulinLevel = usePhysiology((state) => state.insulinLevel);
  const cellularEnergy = usePhysiology((state) => state.cellularEnergy);
  const testosteroneLevel = usePhysiology((state) => state.testosteroneLevel);
  const estrogenLevel = usePhysiology((state) => state.estrogenLevel);
  const progesteroneLevel = usePhysiology((state) => state.progesteroneLevel);
  const femaleCyclePhase = usePhysiology((state) => state.femaleCyclePhase);

  const isReproductiveOrganSelected =
    selectedAnatomyId !== null && REPRODUCTIVE_ORGAN_IDS.has(selectedAnatomyId);
  const canRenderForReproductive =
    reproductiveVisible && isReproductiveOrganSelected;

  if (zoomScale !== 'macro' || (!endocrineVisible && !canRenderForReproductive)) {
    return null;
  }

  const selectedEntry = selectedAnatomyId
    ? getAnatomyById(selectedAnatomyId)
    : undefined;
  const isEndocrineSelected = selectedEntry?.systemId === 'endocrine';

  const isMale = sex === 'male';
  const isSexHormoneDeficit = isMale
    ? testosteroneLevel < 50
    : estrogenLevel < 42 && progesteroneLevel < 26;

  const shouldRender =
    canRenderForReproductive ||
    (endocrineVisible &&
      (isEndocrineSelected ||
        adrenalineLevel > 35 ||
        thyroidLevel > 68 ||
        isSexHormoneDeficit ||
        (!isMale && femaleCyclePhase !== 'follicular')));

  if (!shouldRender) {
    return null;
  }

  const dir = LANGUAGE_META[language].dir;
  const hasExpandedInspector = Boolean(selectedEntry);
  const positionClass = hasExpandedInspector
    ? 'bottom-[338px] md:bottom-[292px]'
    : 'bottom-[124px] md:bottom-[64px]';

  const roundedAdrenaline = Math.max(
    0,
    Math.min(100, Math.round(adrenalineLevel)),
  );
  const roundedThyroid = Math.max(0, Math.min(100, Math.round(thyroidLevel)));
  const roundedEnergy = Math.max(0, Math.min(100, Math.round(cellularEnergy)));
  const roundedT = Math.max(0, Math.min(100, Math.round(testosteroneLevel)));
  const roundedE2 = Math.max(0, Math.min(100, Math.round(estrogenLevel)));
  const roundedP4 = Math.max(0, Math.min(100, Math.round(progesteroneLevel)));

  const isAdrenalineSurge = adrenalineLevel > 45;
  const isInsulinSurge = insulinLevel > 60;
  const isHyperthyroid = thyroidLevel > 68;
  const isBalanced =
    !isAdrenalineSurge &&
    !isHyperthyroid &&
    !isSexHormoneDeficit &&
    adrenalineLevel <= 25 &&
    thyroidLevel >= 38 &&
    thyroidLevel <= 62;

  const activePhaseLabel = t(
    language,
    `controls.endocrine.phase.${femaleCyclePhase}`,
  );

  return (
    <div
      dir={dir}
      className={`pointer-events-none fixed inset-x-0 z-30 flex justify-center px-3 transition-[bottom] duration-150 md:px-6 lg:ps-[364px] lg:pe-6 ${positionClass}`}
    >
      <section
        aria-label={t(language, 'controls.endocrine.aria')}
        className={`pointer-events-auto w-full max-w-2xl rounded-2xl border bg-[#0a1224]/92 px-3 py-2 text-start text-slate-100 shadow-[0_14px_38px_rgba(2,6,23,0.72)] sm:px-4 ${
          isAdrenalineSurge
            ? 'border-amber-400/60'
            : isHyperthyroid
              ? 'border-rose-400/55'
              : isSexHormoneDeficit
                ? 'border-violet-400/60'
                : isInsulinSurge
                  ? 'border-cyan-400/55'
                  : 'border-amber-300/35'
        }`}
      >
        {/* 4 Compact Thumb-Friendly Hormonal Intervention Buttons */}
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              physiologyEngine.triggerAdrenalineSurge();
              setSelectedAnatomyId('adrenaline_hormone');
            }}
            aria-pressed={isAdrenalineSurge}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 text-[11px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 sm:px-2.5 sm:text-xs ${
              isAdrenalineSurge
                ? 'border-amber-400/85 bg-amber-500/25 text-amber-100 ring-1 ring-inset ring-amber-400/50'
                : 'border-amber-400/35 bg-[#050a14]/90 text-amber-200 hover:border-amber-400/75 hover:bg-amber-500/15 hover:text-amber-100'
            }`}
          >
            <Zap
              className="h-3.5 w-3.5 shrink-0 text-amber-300"
              aria-hidden="true"
            />
            <span className="truncate">
              {t(language, 'controls.endocrine.adrenaline')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              physiologyEngine.injectInsulinDose();
              setSelectedAnatomyId('insulin_hormone');
            }}
            aria-pressed={isInsulinSurge}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 text-[11px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 sm:px-2.5 sm:text-xs ${
              isInsulinSurge
                ? 'border-cyan-400/85 bg-cyan-500/25 text-cyan-100 ring-1 ring-inset ring-cyan-400/50'
                : 'border-cyan-400/35 bg-[#050a14]/90 text-cyan-200 hover:border-cyan-400/75 hover:bg-cyan-500/15 hover:text-cyan-100'
            }`}
          >
            <Syringe
              className="h-3.5 w-3.5 shrink-0 text-cyan-300"
              aria-hidden="true"
            />
            <span className="truncate">
              {t(language, 'controls.endocrine.insulin')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              physiologyEngine.triggerHyperthyroid();
              setSelectedAnatomyId('thyroid_hormone');
            }}
            aria-pressed={isHyperthyroid}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 text-[11px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400 sm:px-2.5 sm:text-xs ${
              isHyperthyroid
                ? 'border-rose-400/85 bg-rose-500/25 text-rose-100 ring-1 ring-inset ring-rose-400/50'
                : 'border-rose-400/35 bg-[#050a14]/90 text-rose-200 hover:border-rose-400/75 hover:bg-rose-500/15 hover:text-rose-100'
            }`}
          >
            <Flame
              className="h-3.5 w-3.5 shrink-0 text-rose-300"
              aria-hidden="true"
            />
            <span className="truncate">
              {t(language, 'controls.endocrine.hyperthyroid')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              physiologyEngine.restoreHormonalBalance();
              if (!isReproductiveOrganSelected) {
                setSelectedAnatomyId('pituitary');
              }
            }}
            aria-pressed={isBalanced}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 text-[11px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 sm:px-2.5 sm:text-xs ${
              isBalanced
                ? 'border-emerald-400/80 bg-emerald-500/25 text-emerald-100 ring-1 ring-inset ring-emerald-400/50'
                : 'border-emerald-400/35 bg-[#050a14]/90 text-emerald-200 hover:border-emerald-400/70 hover:bg-emerald-500/15 hover:text-emerald-100'
            }`}
          >
            <Scale
              className="h-3.5 w-3.5 shrink-0 text-emerald-300"
              aria-hidden="true"
            />
            <span className="truncate">
              {t(language, 'controls.endocrine.balance')}
            </span>
          </button>
        </div>

        {/* Slim Live Telemetry Pill Bar: Adrenaline (%), Thyroid (%), Cellular Energy (%) */}
        <div className="mt-1.5 grid grid-cols-3 gap-1.5 border-t border-amber-400/15 pt-1.5 sm:gap-2">
          {/* Adrenaline Level Pill */}
          <div className="rounded-lg border border-slate-700/75 bg-[#050a14]/90 px-2 py-1 sm:px-2.5">
            <div className="mb-1 flex items-center justify-between gap-1 text-[10.5px]">
              <span className="truncate font-semibold text-slate-300">
                {t(language, 'controls.endocrine.adrenalineLabel')}
              </span>
              <span
                dir="ltr"
                className={`shrink-0 font-mono font-bold tabular-nums ${
                  isAdrenalineSurge ? 'text-amber-300' : 'text-slate-200'
                }`}
              >
                {roundedAdrenaline}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={t(language, 'controls.endocrine.adrenalineLabel')}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={roundedAdrenaline}
              className="h-1 w-full overflow-hidden rounded-full bg-slate-900"
            >
              <div
                className={`h-full rounded-full transition-[width] duration-100 ${
                  isAdrenalineSurge
                    ? 'bg-gradient-to-r from-amber-400 via-orange-400 to-yellow-300'
                    : 'bg-gradient-to-r from-amber-500/80 to-amber-300/80'
                }`}
                style={{ width: `${Math.max(4, roundedAdrenaline)}%` }}
              />
            </div>
          </div>

          {/* Thyroid T3/T4 Level Pill */}
          <div className="rounded-lg border border-slate-700/75 bg-[#050a14]/90 px-2 py-1 sm:px-2.5">
            <div className="mb-1 flex items-center justify-between gap-1 text-[10.5px]">
              <span className="truncate font-semibold text-slate-300">
                {t(language, 'controls.endocrine.thyroidLabel')}
              </span>
              <span
                dir="ltr"
                className={`shrink-0 font-mono font-bold tabular-nums ${
                  isHyperthyroid
                    ? 'text-rose-300'
                    : thyroidLevel < 30
                      ? 'text-sky-300'
                      : 'text-emerald-300'
                }`}
              >
                {roundedThyroid}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={t(language, 'controls.endocrine.thyroidLabel')}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={roundedThyroid}
              className="h-1 w-full overflow-hidden rounded-full bg-slate-900"
            >
              <div
                className={`h-full rounded-full transition-[width] duration-100 ${
                  isHyperthyroid
                    ? 'bg-gradient-to-r from-rose-500 to-amber-400'
                    : thyroidLevel < 30
                      ? 'bg-gradient-to-r from-sky-500 to-indigo-400'
                      : 'bg-gradient-to-r from-rose-400/85 to-pink-300/85'
                }`}
                style={{ width: `${Math.max(4, roundedThyroid)}%` }}
              />
            </div>
          </div>

          {/* Cellular Energy Pill */}
          <div className="rounded-lg border border-slate-700/75 bg-[#050a14]/90 px-2 py-1 sm:px-2.5">
            <div className="mb-1 flex items-center justify-between gap-1 text-[10.5px]">
              <span className="truncate font-semibold text-slate-300">
                {t(language, 'controls.endocrine.cellularEnergyLabel')}
              </span>
              <span
                dir="ltr"
                className={`shrink-0 font-mono font-bold tabular-nums ${
                  roundedEnergy < 55
                    ? 'text-amber-300'
                    : roundedEnergy >= 85
                      ? 'text-cyan-300'
                      : 'text-emerald-300'
                }`}
              >
                {roundedEnergy}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={t(language, 'controls.endocrine.cellularEnergyLabel')}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={roundedEnergy}
              className="h-1 w-full overflow-hidden rounded-full bg-slate-900"
            >
              <div
                className={`h-full rounded-full transition-[width] duration-100 ${
                  roundedEnergy < 55
                    ? 'bg-gradient-to-r from-orange-500 to-amber-400'
                    : 'bg-gradient-to-r from-emerald-400 to-cyan-400'
                }`}
                style={{ width: `${Math.max(4, roundedEnergy)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Phase 47: Compact Sex-Aware HPG Hormone Pill Strip (T / E2 / P4) + Context-Smart Controls */}
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 border-t border-indigo-400/20 pt-1.5 sm:flex-nowrap sm:gap-2">
          {/* Sex-Hormone Pill Strip: T / E2 / P4 */}
          <div className="grid min-w-0 flex-1 grid-cols-3 gap-1">
            <button
              type="button"
              onClick={() => setSelectedAnatomyId('testosterone_hormone')}
              className={`flex items-center justify-between gap-1 rounded-lg border px-2 py-1 text-[10.5px] transition-all duration-150 active:scale-95 ${
                selectedAnatomyId === 'testosterone_hormone'
                  ? 'border-indigo-400/80 bg-indigo-500/20 text-indigo-100'
                  : isMale && isSexHormoneDeficit
                    ? 'border-amber-400/50 bg-[#050a14]/90 text-amber-200'
                    : 'border-slate-700/75 bg-[#050a14]/90 text-slate-300 hover:border-indigo-400/55'
              }`}
            >
              <span className="truncate font-semibold">
                {t(language, 'controls.endocrine.testosteroneLabel')}
              </span>
              <span
                dir="ltr"
                className={`shrink-0 font-mono font-bold tabular-nums ${
                  isMale
                    ? isSexHormoneDeficit
                      ? 'text-amber-300'
                      : 'text-sky-300'
                    : 'text-slate-400'
                }`}
              >
                {roundedT}%
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedAnatomyId('estrogen_hormone')}
              className={`flex items-center justify-between gap-1 rounded-lg border px-2 py-1 text-[10.5px] transition-all duration-150 active:scale-95 ${
                selectedAnatomyId === 'estrogen_hormone'
                  ? 'border-pink-400/80 bg-pink-500/20 text-pink-100'
                  : !isMale && isSexHormoneDeficit
                    ? 'border-amber-400/50 bg-[#050a14]/90 text-amber-200'
                    : 'border-slate-700/75 bg-[#050a14]/90 text-slate-300 hover:border-pink-400/55'
              }`}
            >
              <span className="truncate font-semibold">
                {t(language, 'controls.endocrine.estrogenLabel')}
              </span>
              <span
                dir="ltr"
                className={`shrink-0 font-mono font-bold tabular-nums ${
                  !isMale
                    ? isSexHormoneDeficit
                      ? 'text-amber-300'
                      : 'text-pink-300'
                    : 'text-slate-400'
                }`}
              >
                {roundedE2}%
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedAnatomyId('progesterone_hormone')}
              className={`flex items-center justify-between gap-1 rounded-lg border px-2 py-1 text-[10.5px] transition-all duration-150 active:scale-95 ${
                selectedAnatomyId === 'progesterone_hormone'
                  ? 'border-fuchsia-400/80 bg-fuchsia-500/20 text-fuchsia-100'
                  : !isMale && isSexHormoneDeficit
                    ? 'border-amber-400/50 bg-[#050a14]/90 text-amber-200'
                    : 'border-slate-700/75 bg-[#050a14]/90 text-slate-300 hover:border-fuchsia-400/55'
              }`}
            >
              <span className="truncate font-semibold">
                {t(language, 'controls.endocrine.progesteroneLabel')}
              </span>
              <span
                dir="ltr"
                className={`shrink-0 font-mono font-bold tabular-nums ${
                  !isMale
                    ? isSexHormoneDeficit
                      ? 'text-amber-300'
                      : femaleCyclePhase === 'luteal'
                        ? 'text-amber-300'
                        : 'text-fuchsia-300'
                    : 'text-slate-400'
                }`}
              >
                {roundedP4}%
              </span>
            </button>
          </div>

          {/* Context-Smart Sex-Hormone Buttons */}
          <div className="flex shrink-0 items-center gap-1.5">
            {!isMale && (
              <button
                type="button"
                onClick={() => {
                  physiologyEngine.cycleFemaleHormonePhase();
                  if (!isReproductiveOrganSelected) {
                    setSelectedAnatomyId(
                      physiologyEngine.femaleCyclePhase === 'luteal'
                        ? 'progesterone_hormone'
                        : 'estrogen_hormone',
                    );
                  }
                }}
                className={`inline-flex min-h-[34px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-2 py-1 text-[10.5px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-400 sm:px-2.5 sm:text-[11px] ${
                  femaleCyclePhase === 'luteal'
                    ? 'border-amber-400/75 bg-amber-500/20 text-amber-100'
                    : femaleCyclePhase === 'ovulatory'
                      ? 'border-pink-400/80 bg-pink-500/20 text-pink-100'
                      : 'border-fuchsia-400/40 bg-[#050a14]/90 text-fuchsia-200 hover:border-fuchsia-400/75 hover:bg-fuchsia-500/15 hover:text-fuchsia-100'
                }`}
              >
                <RefreshCw
                  className="h-3 w-3 shrink-0 text-fuchsia-300"
                  aria-hidden="true"
                />
                <span>{t(language, 'controls.endocrine.cyclePhase')}</span>
                <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[9.5px] font-semibold text-white">
                  {activePhaseLabel}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                physiologyEngine.triggerSexHormoneImbalance();
                if (!isReproductiveOrganSelected) {
                  setSelectedAnatomyId(
                    isMale ? 'testosterone_hormone' : 'estrogen_hormone',
                  );
                }
              }}
              aria-pressed={isSexHormoneDeficit}
              className={`inline-flex min-h-[34px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-2 py-1 text-[10.5px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 sm:px-2.5 sm:text-[11px] ${
                isSexHormoneDeficit
                  ? 'border-violet-400/85 bg-violet-500/25 text-violet-100 ring-1 ring-inset ring-violet-400/50'
                  : 'border-violet-400/35 bg-[#050a14]/90 text-violet-200 hover:border-violet-400/75 hover:bg-violet-500/15 hover:text-violet-100'
              }`}
            >
              <TrendingDown
                className="h-3 w-3 shrink-0 text-violet-300"
                aria-hidden="true"
              />
              <span>{t(language, 'controls.endocrine.hormoneDeficit')}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export default EndocrineControls;
