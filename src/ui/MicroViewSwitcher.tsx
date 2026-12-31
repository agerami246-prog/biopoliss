import { Droplets, Layers, Microscope, Wind, Zap } from 'lucide-react';
import { useGameStore } from '../core/gameStore';
import { usePhysiology } from '../core/physiology';
import { getAnatomyById } from '../data/anatomyDB';
import { LANGUAGE_META, t } from '../i18n/translations';
import {
  SCENE_MODULES,
  type SceneModuleDefinition,
  type SystemId,
  resolveActiveMicroId,
} from '../scene/systemRegistry';

const MICRO_TABS: readonly SceneModuleDefinition[] = SCENE_MODULES.filter(
  (m): m is SceneModuleDefinition =>
    m.scale === 'micro' && Boolean(m.microTabLabelFa || m.microTabLabelEn),
);

function getTabActiveStyle(systemId: SystemId): string {
  switch (systemId) {
    case 'circulatory':
      return 'border-rose-400/75 bg-rose-500/25 text-rose-100 ring-1 ring-inset ring-rose-400/45';
    case 'respiratory':
      return 'border-cyan-400/80 bg-cyan-500/25 text-cyan-100 ring-1 ring-inset ring-cyan-400/50';
    case 'nervous':
      return 'border-amber-400/80 bg-amber-500/25 text-amber-100 ring-1 ring-inset ring-amber-400/50';
    case 'integumentary':
      return 'border-emerald-400/75 bg-emerald-500/25 text-emerald-100 ring-1 ring-inset ring-emerald-400/45';
    default:
      return 'border-cyan-400/75 bg-cyan-500/25 text-cyan-100 ring-1 ring-inset ring-cyan-400/45';
  }
}

function renderTabIcon(systemId: SystemId) {
  switch (systemId) {
    case 'circulatory':
      return (
        <Droplets
          className="h-3.5 w-3.5 shrink-0 text-rose-400"
          aria-hidden="true"
        />
      );
    case 'respiratory':
      return (
        <Wind
          className="h-3.5 w-3.5 shrink-0 text-cyan-300"
          aria-hidden="true"
        />
      );
    case 'nervous':
      return (
        <Zap
          className="h-3.5 w-3.5 shrink-0 text-amber-300"
          aria-hidden="true"
        />
      );
    case 'integumentary':
      return (
        <Layers
          className="h-3.5 w-3.5 shrink-0 text-emerald-300"
          aria-hidden="true"
        />
      );
    default:
      return (
        <Microscope
          className="h-3.5 w-3.5 shrink-0 text-cyan-300"
          aria-hidden="true"
        />
      );
  }
}

export function MicroViewSwitcher() {
  const language = useGameStore((state) => state.language);
  const zoomScale = useGameStore((state) => state.zoomScale);
  const activeLayers = useGameStore((state) => state.activeLayers);
  const selectedAnatomyId = useGameStore((state) => state.selectedAnatomyId);
  const setSelectedAnatomyId = useGameStore(
    (state) => state.setSelectedAnatomyId,
  );
  const toggleLayer = useGameStore((state) => state.toggleLayer);

  const woundSeverity = usePhysiology((state) => state.woundSeverity);

  if (zoomScale !== 'micro') {
    return null;
  }

  const dir = LANGUAGE_META[language].dir;

  const activeMicroId = resolveActiveMicroId(
    selectedAnatomyId,
    woundSeverity,
    activeLayers,
  );

  const hasExpandedInspector = Boolean(
    selectedAnatomyId && getAnatomyById(selectedAnatomyId),
  );

  const isSkinMicroActive = activeMicroId === 'micro-integumentary';
  const isCircMicroActive = activeMicroId === 'micro-circulatory';

  const hasSkinWoundBar = isSkinMicroActive && woundSeverity > 0;
  const hasMicroControlBar =
    (isCircMicroActive && activeLayers.circulatory.visible) ||
    (isSkinMicroActive && activeLayers.integumentary.visible);

  const positionClass = hasExpandedInspector
    ? !hasMicroControlBar
      ? 'bottom-[338px] md:bottom-[292px]'
      : hasSkinWoundBar
        ? 'bottom-[454px] md:bottom-[408px]'
        : 'bottom-[404px] md:bottom-[358px]'
    : !hasMicroControlBar
      ? 'bottom-[124px] md:bottom-[64px]'
      : hasSkinWoundBar
        ? 'bottom-[240px] md:bottom-[180px]'
        : 'bottom-[190px] md:bottom-[130px]';

  return (
    <div
      dir={dir}
      className={`pointer-events-none fixed inset-x-0 z-30 flex justify-center px-2.5 transition-[bottom] duration-150 md:px-6 lg:ps-[364px] lg:pe-6 ${positionClass}`}
    >
      <nav
        aria-label={t(language, 'micro.switcherAria')}
        role="tablist"
        className="pointer-events-auto inline-flex max-w-full flex-nowrap items-center gap-1 rounded-full border border-cyan-400/35 bg-[#0a1224]/92 p-1 text-start text-slate-100 shadow-[0_12px_32px_rgba(2,6,23,0.75)]"
      >
        {MICRO_TABS.map((tab) => {
          const isActive = activeMicroId === tab.id;
          const activeStyle = getTabActiveStyle(tab.systemId);
          const targetAnatomyId =
            tab.microDefaultAnatomyId ??
            tab.microMatchIds?.[0] ??
            tab.systemId;
          const tabLabel =
            language === 'en'
              ? tab.microTabLabelEn ??
                t(language, `micro.tab.${tab.systemId}`, tab.microTabLabelFa)
              : tab.microTabLabelFa ??
                t(language, `micro.tab.${tab.systemId}`, tab.microTabLabelEn);

          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                if (!activeLayers[tab.systemId].visible) {
                  toggleLayer(tab.systemId);
                }
                setSelectedAnatomyId(targetAnatomyId);
              }}
              className={`inline-flex min-h-[34px] items-center justify-center gap-1 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 sm:min-h-[36px] sm:gap-1.5 sm:px-3 sm:py-1 sm:text-xs ${
                isActive
                  ? activeStyle
                  : 'border-transparent bg-transparent text-slate-300 hover:bg-[#101b31] hover:text-slate-100'
              }`}
            >
              {renderTabIcon(tab.systemId)}
              <span>{tabLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default MicroViewSwitcher;
