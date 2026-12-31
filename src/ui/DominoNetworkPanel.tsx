import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Network,
  X,
} from 'lucide-react';
import {
  type ActiveDominoLink,
  type SystemHealthSnapshot,
  type SystemHealthStatus,
} from '../core/dominoMatrix';
import {
  type AnatomySex,
  type BiologicalSystemId,
  gameStore,
  useGameStore,
} from '../core/gameStore';
import { physiologyEngine } from '../core/physiology';
import { LANGUAGE_META, t } from '../i18n/translations';

const PANEL_POLL_INTERVAL_MS = 165;

export interface DominoNetworkPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

interface DominoMatrixViewState {
  systems: SystemHealthSnapshot[];
  links: ActiveDominoLink[];
}

function resolvePrimaryOrganId(
  systemId: BiologicalSystemId,
  sex: AnatomySex,
): string {
  switch (systemId) {
    case 'integumentary':
      return 'epidermis';
    case 'skeletal':
      return 'spine';
    case 'muscular':
      return 'pectorals';
    case 'circulatory':
      return 'heart';
    case 'respiratory':
      return 'lungs';
    case 'nervous':
      return 'brain';
    case 'digestive':
      return 'stomach';
    case 'urinary':
      return 'kidneys';
    case 'immune':
      return 'lymph_nodes';
    case 'endocrine':
      return 'thyroid';
    case 'reproductive':
      return sex === 'female' ? 'uterus' : 'male_gonads';
  }
}

function getSystemStatusTone(status: SystemHealthStatus): {
  barClass: string;
  valueClass: string;
  statusTextClass: string;
  cardBorderClass: string;
  statusKey: string;
} {
  if (status === 'critical') {
    return {
      barClass: 'bg-rose-500',
      valueClass: 'text-rose-300',
      statusTextClass: 'text-rose-400',
      cardBorderClass:
        'border-rose-500/40 bg-rose-950/20 hover:border-rose-400/70 hover:bg-rose-950/35',
      statusKey: 'dominoStatusCritical',
    };
  }
  if (status === 'strained') {
    return {
      barClass: 'bg-amber-400',
      valueClass: 'text-amber-300',
      statusTextClass: 'text-amber-400',
      cardBorderClass:
        'border-amber-400/35 bg-amber-950/20 hover:border-amber-300/65 hover:bg-amber-950/35',
      statusKey: 'dominoStatusStrained',
    };
  }
  return {
    barClass: 'bg-emerald-400',
    valueClass: 'text-emerald-300',
    statusTextClass: 'text-emerald-400/90',
    cardBorderClass:
      'border-white/[0.07] bg-white/[0.04] hover:border-white/20 hover:bg-white/[0.08]',
    statusKey: 'dominoStatusOptimal',
  };
}

export function DominoNetworkPanel({
  isOpen,
  onClose,
}: DominoNetworkPanelProps) {
  const language = useGameStore((state) => state.language);
  const sex = useGameStore((state) => state.sex);
  const dir = LANGUAGE_META[language].dir;

  const [matrixState, setMatrixState] = useState<DominoMatrixViewState>(() => ({
    systems: physiologyEngine.getSystemHealthMatrix(),
    links: physiologyEngine.getActiveDominoLinks(),
  }));

  const lastPushRef = useRef<number>(0);
  const timeoutRef = useRef<number>(0);
  const latestStateRef = useRef<DominoMatrixViewState>(matrixState);
  latestStateRef.current = matrixState;

  useEffect(() => {
    if (!isOpen) return;

    const syncNow = () => {
      lastPushRef.current = performance.now();
      const nextSystems = physiologyEngine.getSystemHealthMatrix();
      const nextLinks = physiologyEngine.getActiveDominoLinks();
      if (
        nextSystems !== latestStateRef.current.systems ||
        nextLinks !== latestStateRef.current.links
      ) {
        const next = { systems: nextSystems, links: nextLinks };
        latestStateRef.current = next;
        setMatrixState(next);
      }
    };

    syncNow();

    const unsubscribe = physiologyEngine.subscribe(() => {
      const now = performance.now();
      const elapsed = now - lastPushRef.current;

      if (elapsed >= PANEL_POLL_INTERVAL_MS) {
        if (timeoutRef.current) {
          window.clearTimeout(timeoutRef.current);
          timeoutRef.current = 0;
        }
        syncNow();
      } else if (!timeoutRef.current) {
        timeoutRef.current = window.setTimeout(() => {
          timeoutRef.current = 0;
          syncNow();
        }, PANEL_POLL_INTERVAL_MS - elapsed);
      }
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      unsubscribe();
      window.removeEventListener('keydown', handleKeyDown);
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = 0;
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') {
    return null;
  }

  const handleInspectSystem = (systemId: BiologicalSystemId) => {
    const store = gameStore.getState();
    const layer = store.activeLayers[systemId];

    if (!layer.visible) {
      store.toggleLayer(systemId);
    }
    if (layer.opacity < 0.15) {
      store.setLayerOpacity(
        systemId,
        systemId === 'integumentary' ? 0.35 : 1.0,
      );
    }
    if (store.zoomScale !== 'macro') {
      store.setZoomLevel(0.15);
    }
    store.setSelectedAnatomyId(resolvePrimaryOrganId(systemId, sex));
    onClose();
  };

  const healthyCount = matrixState.systems.reduce(
    (count, item) => count + (item.status === 'optimal' ? 1 : 0),
    0,
  );
  const FlowArrow = dir === 'rtl' ? ArrowLeft : ArrowRight;

  return createPortal(
    <div
      dir={dir}
      role="dialog"
      aria-modal="false"
      aria-labelledby="domino-network-panel-title"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(70px+env(safe-area-inset-bottom,0px))] z-40 flex justify-center px-2.5"
    >
      {/* Unified Native-Style Bottom Sheet Container */}
      <section className="pointer-events-auto mx-auto flex max-h-[44dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border-x border-t border-white/12 bg-slate-950/92 pt-2 text-start text-slate-100 shadow-2xl backdrop-blur-2xl">
        {/* Centered Top Drag-Handle Bar */}
        <div
          aria-hidden="true"
          onClick={onClose}
          className="mx-auto mb-2 h-1 w-10 shrink-0 cursor-pointer rounded-full bg-white/20"
        />

        {/* Header */}
        <header className="flex shrink-0 items-center justify-between gap-2.5 border-b border-white/[0.07] px-3.5 pb-2.5 sm:px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.04] text-cyan-300"
            >
              <Network className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="domino-network-panel-title"
                className="truncate text-xs font-bold text-slate-50 sm:text-sm"
              >
                {t(language, 'dominoMatrixTitle')}
              </h2>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-slate-400">
                <span
                  dir="ltr"
                  className={`font-mono font-bold tabular-nums ${
                    healthyCount === 11
                      ? 'text-emerald-300'
                      : healthyCount >= 8
                        ? 'text-amber-300'
                        : 'text-rose-300'
                  }`}
                >
                  {healthyCount}/11
                </span>
                <span>{t(language, 'dominoSystemsHealthy')}</span>
                <span aria-hidden="true">·</span>
                <span>{t(language, 'dominoTapToInspect')}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t(language, 'dominoCloseAria')}
            className="flex min-h-[34px] min-w-[34px] shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.04] text-slate-300 transition-all duration-150 hover:border-white/20 hover:bg-white/[0.08] hover:text-slate-100 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3.5 py-2.5 touch-pan-y sm:px-4">
          {/* Compact 2-Column Grid of All 11 Body Systems */}
          <div className="grid grid-cols-2 gap-2">
            {matrixState.systems.map((item) => {
              const tone = getSystemStatusTone(item.status);
              return (
                <button
                  key={item.systemId}
                  type="button"
                  onClick={() => handleInspectSystem(item.systemId)}
                  className={`group flex min-h-[52px] w-full flex-col justify-between gap-1.5 rounded-xl border px-2.5 py-2 text-start transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${tone.cardBorderClass}`}
                >
                  <div className="flex w-full items-center justify-between gap-1.5">
                    <span className="truncate text-[11px] font-semibold text-slate-100 group-hover:text-cyan-100 sm:text-xs">
                      {t(language, `system.${item.systemId}`)}
                    </span>
                    <div className="flex shrink-0 items-baseline gap-1 whitespace-nowrap">
                      <span
                        className={`text-[10px] font-medium ${tone.statusTextClass}`}
                      >
                        {t(language, tone.statusKey)}
                      </span>
                      <span
                        dir="ltr"
                        className={`font-mono text-[11px] font-bold tabular-nums ${tone.valueClass}`}
                      >
                        {item.health}%
                      </span>
                    </div>
                  </div>

                  {/* Color-coded live health bar */}
                  <div
                    aria-hidden="true"
                    className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]"
                  >
                    <div
                      className={`h-full rounded-full transition-[width] duration-200 ${tone.barClass}`}
                      style={{ width: `${item.health}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Domino Chains Section */}
          <div className="mt-3 border-t border-white/[0.07] pt-3">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                <Activity
                  className="h-3.5 w-3.5 shrink-0 text-cyan-400"
                  aria-hidden="true"
                />
                <span>{t(language, 'dominoActiveChains')}</span>
              </h3>
              <span
                dir="ltr"
                className={`font-mono text-[11px] font-bold tabular-nums ${
                  matrixState.links.length > 0
                    ? 'text-amber-300'
                    : 'text-emerald-300'
                }`}
              >
                {matrixState.links.length}
              </span>
            </div>

            {matrixState.links.length === 0 ? (
              <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.04] px-3 py-2.5 text-xs text-emerald-200">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-emerald-400"
                  aria-hidden="true"
                />
                <span>{t(language, 'dominoAllBalanced')}</span>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {matrixState.links.map((link) => {
                  const isCritical = link.severity === 'critical';
                  const description =
                    language === 'en' ? link.labelEn : link.labelFa;
                  return (
                    <button
                      key={link.id}
                      type="button"
                      onClick={() => handleInspectSystem(link.fromSystem)}
                      className={`flex w-full flex-col gap-1 rounded-xl border px-3 py-2.5 text-start transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                        isCritical
                          ? 'border-rose-500/45 bg-rose-950/25 hover:border-rose-400/70'
                          : 'border-amber-400/35 bg-amber-950/20 hover:border-amber-300/65'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                        <AlertTriangle
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isCritical ? 'text-rose-400' : 'text-amber-400'
                          }`}
                          aria-hidden="true"
                        />
                        <span className="text-slate-100">
                          {t(language, `system.${link.fromSystem}`)}
                        </span>
                        <FlowArrow
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isCritical ? 'text-rose-400' : 'text-amber-300'
                          }`}
                          aria-hidden="true"
                        />
                        <span
                          className={
                            isCritical ? 'text-rose-200' : 'text-amber-200'
                          }
                        >
                          {t(language, `system.${link.toSystem}`)}
                        </span>
                      </div>
                      <p className="text-[11px] leading-relaxed text-slate-300">
                        {description}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>,
    document.body,
  );
}

export default DominoNetworkPanel;
