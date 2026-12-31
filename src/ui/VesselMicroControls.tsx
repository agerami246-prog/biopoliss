import {
  Activity,
  AlertTriangle,
  Droplets,
  Flame,
  Scissors,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useGameStore } from '../core/gameStore';
import { physiologyEngine, usePhysiology } from '../core/physiology';
import { getAnatomyById } from '../data/anatomyDB';
import { LANGUAGE_META, t } from '../i18n/translations';
import { resolveActiveMicroScene } from '../scene/BioScene';

export function VesselMicroControls() {
  const language = useGameStore((state) => state.language);
  const zoomScale = useGameStore((state) => state.zoomScale);
  const activeLayers = useGameStore((state) => state.activeLayers);
  const circulatoryVisible = activeLayers.circulatory.visible;
  const selectedAnatomyId = useGameStore((state) => state.selectedAnatomyId);
  const setSelectedAnatomyId = useGameStore(
    (state) => state.setSelectedAnatomyId,
  );

  const woundSeverity = usePhysiology((state) => state.woundSeverity);
  const hypoxiaTestActive = usePhysiology((state) => state.hypoxiaTestActive);
  const oxygen = usePhysiology((state) => state.oxygen);
  const plaqueLevel = usePhysiology((state) => state.plaqueLevel);
  const clotSeverity = usePhysiology((state) => state.clotSeverity);
  const stentDeployed = usePhysiology((state) => state.stentDeployed);
  const vesselObstruction = usePhysiology((state) => state.vesselObstruction);
  const vesselTearSeverity = usePhysiology((state) => state.vesselTearSeverity);
  const coagulationProgress = usePhysiology(
    (state) => state.coagulationProgress,
  );

  const activeMicro = resolveActiveMicroScene(
    selectedAnatomyId,
    woundSeverity,
    activeLayers,
  );

  if (
    zoomScale !== 'micro' ||
    !circulatoryVisible ||
    activeMicro !== 'circulatory'
  ) {
    return null;
  }

  const dir = LANGUAGE_META[language].dir;

  const hasExpandedInspector = Boolean(
    selectedAnatomyId && getAnatomyById(selectedAnatomyId),
  );

  const positionClass = hasExpandedInspector
    ? 'bottom-[338px] md:bottom-[292px]'
    : 'bottom-[124px] md:bottom-[64px]';

  const isPlaqueActive =
    !stentDeployed && plaqueLevel >= 35 && clotSeverity < 45;
  const isThrombusActive = !stentDeployed && clotSeverity >= 45;
  const isTearActive = vesselTearSeverity > 15;
  const isCoagulatingActive =
    coagulationProgress >= 20 && (vesselTearSeverity > 0 || coagulationProgress < 98);
  const showHemostasisPills =
    vesselTearSeverity > 5 ||
    (coagulationProgress > 15 && coagulationProgress < 98);

  return (
    <div
      dir={dir}
      className={`pointer-events-none fixed inset-x-0 z-30 flex justify-center px-3 transition-[bottom] duration-150 md:px-6 lg:ps-[364px] lg:pe-6 ${positionClass}`}
    >
      <section
        aria-label={t(language, 'controls.vessel.aria')}
        className="pointer-events-auto inline-flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-cyan-400/35 bg-[#0a1224]/92 p-1.5 text-start text-slate-100 shadow-[0_14px_38px_rgba(2,6,23,0.72)]"
      >
        <div
          role="radiogroup"
          aria-label={t(language, 'controls.vessel.oxygenGroupAria')}
          className="inline-flex items-center gap-1.5"
        >
          <button
            type="button"
            role="radio"
            aria-checked={!hypoxiaTestActive}
            onClick={() => {
              physiologyEngine.setHypoxiaTest(false);
              setSelectedAnatomyId('rbc');
            }}
            className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-1 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400 ${
              !hypoxiaTestActive
                ? 'border-rose-400/75 bg-rose-500/25 text-rose-100 ring-1 ring-inset ring-rose-400/45'
                : 'border-transparent bg-[#050a14]/80 text-slate-300 hover:border-rose-400/40 hover:bg-rose-500/10 hover:text-rose-100'
            }`}
          >
            <Droplets
              className="h-3.5 w-3.5 shrink-0 text-rose-400"
              aria-hidden="true"
            />
            <span>{t(language, 'controls.vessel.normalO2')}</span>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={hypoxiaTestActive}
            onClick={() => {
              physiologyEngine.setHypoxiaTest(true);
              setSelectedAnatomyId('rbc');
            }}
            className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-1 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 ${
              hypoxiaTestActive
                ? 'border-violet-400/80 bg-violet-500/25 text-violet-100 ring-1 ring-inset ring-violet-400/50'
                : 'border-transparent bg-[#050a14]/80 text-slate-300 hover:border-violet-400/45 hover:bg-violet-500/15 hover:text-violet-100'
            }`}
          >
            <Activity
              className="h-3.5 w-3.5 shrink-0 text-violet-300"
              aria-hidden="true"
            />
            <span>{t(language, 'controls.vessel.hypoxia')}</span>
          </button>
        </div>

        <span
          dir="ltr"
          title="SpO₂"
          className={`inline-flex h-8 items-center rounded-xl border px-2.5 font-mono text-xs font-bold tabular-nums ${
            oxygen < 88
              ? 'border-violet-400/50 bg-violet-950/60 text-violet-200'
              : 'border-rose-400/40 bg-rose-950/45 text-rose-200'
          }`}
        >
          SpO₂ {oxygen.toFixed(1)}%
        </span>

        <span
          aria-hidden="true"
          className="hidden h-5 w-px bg-slate-700/70 sm:inline-block"
        />

        <div
          role="group"
          aria-label={t(language, 'controls.vessel.pathologyGroupAria')}
          className="inline-flex flex-wrap items-center justify-center gap-1.5"
        >
          <button
            type="button"
            aria-pressed={isPlaqueActive}
            onClick={() => {
              physiologyEngine.addAtherosclerosisPlaque();
              setSelectedAnatomyId('plaque');
            }}
            className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-1 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
              isPlaqueActive
                ? 'border-amber-400/80 bg-amber-500/25 text-amber-100 ring-1 ring-inset ring-amber-400/50'
                : 'border-amber-500/30 bg-[#050a14]/80 text-amber-200/90 hover:border-amber-400/60 hover:bg-amber-500/15 hover:text-amber-100'
            }`}
          >
            <AlertTriangle
              className="h-3.5 w-3.5 shrink-0 text-amber-400"
              aria-hidden="true"
            />
            <span>{t(language, 'controls.vessel.plaque')}</span>
          </button>

          <button
            type="button"
            aria-pressed={isThrombusActive}
            onClick={() => {
              physiologyEngine.triggerThrombosis();
              setSelectedAnatomyId('thrombus');
            }}
            className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-1 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 ${
              isThrombusActive
                ? 'border-red-400/85 bg-red-600/30 text-red-100 ring-1 ring-inset ring-red-400/55'
                : 'border-red-500/30 bg-[#050a14]/80 text-red-200/90 hover:border-red-400/60 hover:bg-red-500/15 hover:text-red-100'
            }`}
          >
            <Flame
              className="h-3.5 w-3.5 shrink-0 text-red-400"
              aria-hidden="true"
            />
            <span>{t(language, 'controls.vessel.clot')}</span>
          </button>

          <button
            type="button"
            aria-pressed={stentDeployed}
            onClick={() => {
              physiologyEngine.deployStentAndClear();
              setSelectedAnatomyId('coronary_stent');
            }}
            className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-1 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
              stentDeployed
                ? 'border-cyan-400/80 bg-cyan-500/25 text-cyan-100 ring-1 ring-inset ring-cyan-400/50'
                : 'border-cyan-500/30 bg-[#050a14]/80 text-cyan-200/90 hover:border-cyan-400/60 hover:bg-cyan-500/15 hover:text-cyan-100'
            }`}
          >
            <ShieldCheck
              className="h-3.5 w-3.5 shrink-0 text-cyan-300"
              aria-hidden="true"
            />
            <span>{t(language, 'controls.vessel.stent')}</span>
          </button>
        </div>

        <span
          aria-hidden="true"
          className="hidden h-5 w-px bg-slate-700/70 sm:inline-block"
        />

        <div
          role="group"
          aria-label={t(language, 'controls.vessel.hemostasisGroupAria')}
          className="inline-flex flex-wrap items-center justify-center gap-1.5"
        >
          <button
            type="button"
            aria-pressed={isTearActive}
            onClick={() => {
              physiologyEngine.triggerVesselTear();
              setSelectedAnatomyId('platelets');
            }}
            className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-1 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 ${
              isTearActive
                ? 'border-orange-400/85 bg-orange-600/30 text-orange-100 ring-1 ring-inset ring-orange-400/55'
                : 'border-orange-500/35 bg-[#050a14]/80 text-orange-200/90 hover:border-orange-400/65 hover:bg-orange-500/15 hover:text-orange-100'
            }`}
          >
            <Scissors
              className="h-3.5 w-3.5 shrink-0 text-orange-400"
              aria-hidden="true"
            />
            <span>{t(language, 'controls.vessel.vesselTear')}</span>
          </button>

          <button
            type="button"
            aria-pressed={isCoagulatingActive}
            onClick={() => {
              physiologyEngine.activateCoagulationCascade();
              setSelectedAnatomyId('fibrin_mesh');
            }}
            className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-1 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300 ${
              isCoagulatingActive
                ? 'border-yellow-300/85 bg-yellow-500/25 text-yellow-100 ring-1 ring-inset ring-yellow-300/50'
                : 'border-yellow-400/35 bg-[#050a14]/80 text-yellow-200/90 hover:border-yellow-300/65 hover:bg-yellow-500/15 hover:text-yellow-100'
            }`}
          >
            <Sparkles
              className="h-3.5 w-3.5 shrink-0 text-yellow-300"
              aria-hidden="true"
            />
            <span>{t(language, 'controls.vessel.coagulate')}</span>
          </button>
        </div>

        {vesselObstruction > 5 && (
          <span
            title={t(language, 'controls.vessel.stenosis')}
            className={`inline-flex h-8 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold tabular-nums ${
              vesselObstruction >= 70
                ? 'border-red-400/65 bg-red-950/75 text-red-200'
                : 'border-amber-400/60 bg-amber-950/70 text-amber-200'
            }`}
          >
            <span>{t(language, 'controls.vessel.stenosis')}</span>
            <span dir="ltr" className="font-mono">
              {Math.round(vesselObstruction)}%
            </span>
          </span>
        )}

        {showHemostasisPills && (
          <div className="inline-flex items-center gap-1.5">
            <span
              title={t(language, 'controls.vessel.bleeding')}
              className={`inline-flex h-8 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold tabular-nums ${
                vesselTearSeverity > 55
                  ? 'border-red-400/70 bg-red-950/75 text-red-200'
                  : 'border-orange-400/55 bg-orange-950/65 text-orange-200'
              }`}
            >
              <span>{t(language, 'controls.vessel.bleeding')}</span>
              <span dir="ltr" className="font-mono">
                {Math.round(vesselTearSeverity)}%
              </span>
            </span>

            <span
              title={t(language, 'controls.vessel.coagulation')}
              className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-yellow-300/55 bg-yellow-950/60 px-2.5 text-xs font-bold text-yellow-100 tabular-nums"
            >
              <span>{t(language, 'controls.vessel.coagulation')}</span>
              <span dir="ltr" className="font-mono">
                {Math.round(coagulationProgress)}%
              </span>
            </span>
          </div>
        )}
      </section>
    </div>
  );
}

export default VesselMicroControls;
