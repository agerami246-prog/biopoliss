import { useState, useSyncExternalStore } from 'react';
import { Activity, Box, Cpu } from 'lucide-react';
import { useGameStore } from '../core/gameStore';
import { LANGUAGE_META } from '../i18n/translations';
import {
  getPerformanceTelemetrySnapshot,
  subscribePerformanceTelemetry,
} from '../scene/LODManager';

function resolveFpsColorClass(fps: number, paused: boolean): string {
  if (paused) return 'text-slate-400';
  if (fps >= 50) return 'text-emerald-300';
  if (fps >= 28) return 'text-cyan-300';
  return 'text-rose-300';
}

export function PerformanceBadge() {
  const language = useGameStore((state) => state.language);
  const dir = LANGUAGE_META[language].dir;
  const stats = useSyncExternalStore(
    subscribePerformanceTelemetry,
    getPerformanceTelemetrySnapshot,
    getPerformanceTelemetrySnapshot,
  );
  const [showDetailedMetrics, setShowDetailedMetrics] = useState(false);

  const fpsColorClass = resolveFpsColorClass(stats.fps, stats.paused);

  return (
    <aside
      dir={dir}
      aria-label="آمار عملکرد و مدیریت حافظه سه‌بعدی"
      className="pointer-events-none fixed bottom-[max(0.75rem,env(safe-area-inset-bottom,0px))] inset-e-2.5 z-20 select-none sm:inset-e-4"
    >
      <button
        type="button"
        dir="ltr"
        onClick={() => setShowDetailedMetrics((prev) => !prev)}
        aria-expanded={showDetailedMetrics}
        aria-label="نمایش جزئیات عملکرد سه‌بعدی (FPS | DC | Geo)"
        className="pointer-events-auto inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-cyan-400/25 bg-[#0a1224]/88 px-2.5 py-1.5 font-mono text-[10px] font-medium tabular-nums text-slate-300 shadow-[0_8px_24px_rgba(2,6,23,0.65)] backdrop-blur-md transition-all duration-150 hover:border-cyan-400/45 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 sm:gap-2.5 sm:px-3 sm:text-[11px]"
      >
        {/* Live FPS (Always visible) */}
        <span className="inline-flex items-center gap-1 whitespace-nowrap">
          <Activity
            className={`h-3 w-3 shrink-0 ${fpsColorClass}`}
            aria-hidden="true"
          />
          <span className={`font-semibold ${fpsColorClass}`}>
            {stats.paused ? '—' : stats.fps}
          </span>
          <span className="text-[9px] tracking-wider text-slate-500">FPS</span>
        </span>

        {/* On tap/click: toggle between compact FPS and FPS | DC (Draw Calls) | Geo (Geometries) */}
        {showDetailedMetrics && (
          <span className="inline-flex items-center gap-2 sm:gap-2.5">
            <span aria-hidden="true" className="h-3 w-px bg-cyan-400/20" />

            <span
              className="inline-flex items-center gap-1 whitespace-nowrap"
              title="Draw Calls (renderer.info.render.calls)"
            >
              <Cpu
                className="h-3 w-3 shrink-0 text-cyan-400/90"
                aria-hidden="true"
              />
              <span className="font-semibold text-cyan-200">
                {stats.drawCalls}
              </span>
              <span className="text-[9px] tracking-wider text-slate-500">
                DC
              </span>
            </span>

            <span aria-hidden="true" className="h-3 w-px bg-cyan-400/20" />

            <span
              className="inline-flex items-center gap-1 whitespace-nowrap"
              title="Geometries in VRAM (renderer.info.memory.geometries)"
            >
              <Box
                className="h-3 w-3 shrink-0 text-emerald-400/90"
                aria-hidden="true"
              />
              <span className="font-semibold text-emerald-200">
                {stats.geometries}
              </span>
              <span className="text-[9px] tracking-wider text-slate-500">
                Geo
              </span>
            </span>
          </span>
        )}
      </button>
    </aside>
  );
}

export default PerformanceBadge;
