import { useEffect, useSyncExternalStore } from 'react';
import type { ZoomScale } from '../core/gameStore';

export interface TouchDebugSnapshot {
  lastTouchedTag: string;
  cameraDistance: number;
  mode: ZoomScale;
  microStage: string;
}

type DebugListener = () => void;

const listeners = new Set<DebugListener>();

let snapshot: TouchDebugSnapshot = {
  lastTouchedTag: '-',
  cameraDistance: 0,
  mode: 'macro',
  microStage: 'none',
};

function emitDebugChange(): void {
  listeners.forEach((fn) => fn());
}

export function publishTouchDebugScene(
  cameraDistance: number,
  mode: ZoomScale,
  microStage: string | null,
): void {
  const roundedDist = Number.isFinite(cameraDistance)
    ? Math.round(cameraDistance * 100) / 100
    : 0;
  const nextMicro = microStage && microStage.length > 0 ? microStage : 'none';
  if (
    snapshot.cameraDistance === roundedDist &&
    snapshot.mode === mode &&
    snapshot.microStage === nextMicro
  ) {
    return;
  }
  snapshot = {
    ...snapshot,
    cameraDistance: roundedDist,
    mode,
    microStage: nextMicro,
  };
  emitDebugChange();
}

export function publishTouchDebugTarget(tagLabel: string): void {
  const nextTag = tagLabel || '-';
  if (snapshot.lastTouchedTag === nextTag) return;
  snapshot = {
    ...snapshot,
    lastTouchedTag: nextTag,
  };
  emitDebugChange();
}

function subscribeDebug(listener: DebugListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getDebugSnapshot(): TouchDebugSnapshot {
  return snapshot;
}

function formatTouchedElement(target: EventTarget | null): string {
  if (!(target instanceof Element)) return '-';
  const tag = target.tagName.toUpperCase();
  if (tag === 'CANVAS') return 'CANVAS';
  const role = target.getAttribute('role');
  return role ? `${tag}[${role}]` : tag;
}

/**
 * Tiny non-blocking mobile verification HUD (`pointer-events-none`) displaying:
 * `v3.4.1 | T:<last touched tag> | D:<camera distance> | M:<macro/meso/micro> | Micro:<active stage>`
 */
export function TouchDebugBadge() {
  const state = useSyncExternalStore(
    subscribeDebug,
    getDebugSnapshot,
    getDebugSnapshot,
  );

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      publishTouchDebugTarget(formatTouchedElement(event.target));
    };
    window.addEventListener('pointerdown', handlePointerDown, {
      capture: true,
      passive: true,
    });
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown, true);
    };
  }, []);

  return (
    <div
      dir="ltr"
      aria-hidden="true"
      className="pointer-events-none fixed start-2 top-[max(0.2rem,env(safe-area-inset-top,0px))] z-50 select-none rounded-md border border-cyan-400/25 bg-slate-950/75 px-1.5 py-0.5 font-mono text-[9px] leading-tight text-cyan-200/90 tabular-nums"
    >
      v3.4.1 | T:{state.lastTouchedTag} | D:{state.cameraDistance.toFixed(2)} | M:{state.mode} | Micro:{state.microStage}
    </div>
  );
}

export default TouchDebugBadge;
