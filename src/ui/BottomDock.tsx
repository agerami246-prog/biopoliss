import { BookOpen, Layers, Stethoscope, Target } from 'lucide-react';
import {
  BIOLOGICAL_SYSTEMS_META,
  useGameStore,
} from '../core/gameStore';
import { LANGUAGE_META, t } from '../i18n/translations';

export function BottomDock() {
  const language = useGameStore((state) => state.language);
  const experienceMode = useGameStore((state) => state.experienceMode);
  const activeLayers = useGameStore((state) => state.activeLayers);
  const isLayerManagerOpen = useGameStore((state) => state.isLayerManagerOpen);
  const isInterventionBarOpen = useGameStore(
    (state) => state.isInterventionBarOpen,
  );
  const isAtlasModalOpen = useGameStore((state) => state.isAtlasModalOpen);
  const isScenarioModalOpen = useGameStore(
    (state) => state.isScenarioModalOpen,
  );
  const activeScenarioId = useGameStore((state) => state.activeScenarioId);
  const scenarioStatus = useGameStore((state) => state.scenarioStatus);
  const isZenMode = useGameStore((state) => state.isZenMode);

  const setLayerManagerOpen = useGameStore(
    (state) => state.setLayerManagerOpen,
  );
  const setInterventionBarOpen = useGameStore(
    (state) => state.setInterventionBarOpen,
  );
  const setAtlasModalOpen = useGameStore((state) => state.setAtlasModalOpen);
  const setScenarioModalOpen = useGameStore(
    (state) => state.setScenarioModalOpen,
  );

  const dir = LANGUAGE_META[language].dir;

  if (isZenMode) {
    return null;
  }

  const visibleCount = BIOLOGICAL_SYSTEMS_META.reduce(
    (count, system) => count + (activeLayers[system.id].visible ? 1 : 0),
    0,
  );
  const totalSystems = BIOLOGICAL_SYSTEMS_META.length;
  const isChallengeActive =
    Boolean(activeScenarioId) && scenarioStatus === 'active';

  const isExploreMode = experienceMode === 'explore';

  return (
    <nav
      dir={dir}
      aria-label={t(language, 'dock.ariaLabel')}
      className="pointer-events-none fixed inset-x-0 bottom-2 z-20 px-3 transition-opacity duration-200"
      style={{
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      <div
        className={`pointer-events-auto mx-auto grid gap-1 rounded-2xl border border-white/10 bg-slate-950/85 px-1.5 py-1.5 shadow-2xl backdrop-blur-xl ${
          isExploreMode ? 'max-w-xs grid-cols-2' : 'max-w-md grid-cols-4'
        }`}
      >
        {/* 1. لایه‌ها / Layers */}
        <button
          type="button"
          onClick={() => setLayerManagerOpen(!isLayerManagerOpen)}
          aria-expanded={isLayerManagerOpen}
          aria-controls="biopolis-layer-manager-panel"
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-1 text-[11px] font-semibold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400 ${
            isLayerManagerOpen
              ? 'bg-cyan-500/20 text-cyan-100 ring-1 ring-inset ring-cyan-400/50'
              : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'
          }`}
        >
          <span className="flex items-center gap-1">
            <Layers
              className={`h-4 w-4 shrink-0 ${
                isLayerManagerOpen ? 'text-cyan-300' : 'text-cyan-400'
              }`}
              aria-hidden="true"
            />
            <span
              dir="ltr"
              className="font-mono text-[10px] font-bold tabular-nums text-cyan-300/90"
            >
              {visibleCount}/{totalSystems}
            </span>
          </span>
          <span className="truncate leading-tight">
            {t(language, 'dock.layers')}
          </span>
        </button>

        {/* 2. ابزارها / Tools (Pro Lab only) */}
        {!isExploreMode && (
          <button
            type="button"
            onClick={() => setInterventionBarOpen(!isInterventionBarOpen)}
            aria-expanded={isInterventionBarOpen}
            aria-controls="biopolis-intervention-drawer"
            className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-1 text-[11px] font-semibold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400 ${
              isInterventionBarOpen
                ? 'bg-cyan-500/20 text-cyan-100 ring-1 ring-inset ring-cyan-400/50'
                : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'
            }`}
          >
            <Stethoscope
              className={`h-4 w-4 shrink-0 ${
                isInterventionBarOpen ? 'text-cyan-300' : 'text-emerald-400'
              }`}
              aria-hidden="true"
            />
            <span className="truncate leading-tight">
              {t(language, 'dock.tools')}
            </span>
          </button>
        )}

        {/* 3. اطلس / Atlas */}
        <button
          type="button"
          onClick={() => setAtlasModalOpen(!isAtlasModalOpen)}
          aria-expanded={isAtlasModalOpen}
          aria-haspopup="dialog"
          className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-1 text-[11px] font-semibold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400 ${
            isAtlasModalOpen
              ? 'bg-cyan-500/20 text-cyan-100 ring-1 ring-inset ring-cyan-400/50'
              : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'
          }`}
        >
          <BookOpen
            className={`h-4 w-4 shrink-0 ${
              isAtlasModalOpen ? 'text-cyan-300' : 'text-cyan-400'
            }`}
            aria-hidden="true"
          />
          <span className="truncate leading-tight">
            {t(language, 'dock.atlas')}
          </span>
        </button>

        {/* 4. چالش‌ها / Challenges (Pro Lab only) */}
        {!isExploreMode && (
          <button
            type="button"
            onClick={() => setScenarioModalOpen(!isScenarioModalOpen)}
            aria-expanded={isScenarioModalOpen}
            aria-haspopup="dialog"
            className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-1.5 py-1 text-[11px] font-semibold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-400 ${
              isScenarioModalOpen || isChallengeActive
                ? 'bg-emerald-500/20 text-emerald-100 ring-1 ring-inset ring-emerald-400/50'
                : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'
            }`}
          >
            <Target
              className={`h-4 w-4 shrink-0 ${
                isScenarioModalOpen || isChallengeActive
                  ? 'text-emerald-300'
                  : 'text-amber-400'
              }`}
              aria-hidden="true"
            />
            <span className="truncate leading-tight">
              {t(language, 'dock.challenges')}
            </span>
          </button>
        )}
      </div>
    </nav>
  );
}

export default BottomDock;
