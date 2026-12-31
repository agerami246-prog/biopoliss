import { useState } from 'react';
import { Compass, Film, Play, Sparkles, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { gameStore, useGameStore } from '../../core/gameStore';
import {
  SPONSOR_DEMO_STOPS,
  type DemoTourStop,
} from '../../gameplay/sponsorDemoTour';
import { v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function SponsorDemoModal() {
  const language = useGameStore((s) => s.language);
  const [selectedIdx, setSelectedIdx] = useState(0);

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;
  const activeStop = SPONSOR_DEMO_STOPS[selectedIdx];

  const launchStopIn3D = (stop: DemoTourStop) => {
    bioAudioEngine.unlock();
    v2ExpansionStore.setCutawayAxis(stop.cutawayAxis);
    if (v2ExpansionStore.getState().xrayFocus !== stop.xrayFocus) {
      v2ExpansionStore.toggleXrayFocus();
    }
    v2ExpansionStore.triggerVisualPulse(stop.pulseType, 1800);
    v2ExpansionStore.closeV2Modal();
    gameStore.getState().setScreen('playing');
    gameStore.getState().requestCameraFocus(stop.anatomyId, stop.systemId, stop.scale);
  };

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v2DemoTitle')}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-cyan-400/40 bg-[#081224]/96 shadow-[0_24px_64px_rgba(2,6,23,0.85)]">
        <div className="flex items-center justify-between border-b border-cyan-400/20 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Film className="h-5 w-5 text-cyan-300" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold text-slate-50 sm:text-lg">
                {t(language, 'v2DemoTitle')}
              </h2>
              <p className="text-xs text-cyan-200/80">
                {isFa
                  ? '۵ ایستگاه منتخب (مجموع ۳ دقیقه) برای ارائه به اسپانسر، داوران جشنواره و فروشگاه‌ها'
                  : '5 curated showcase stops (3 min total) for sponsors, judges & store previews'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => v2ExpansionStore.closeV2Modal()}
            className="rounded-xl border border-slate-700 bg-slate-900/70 p-2 text-slate-300 hover:border-cyan-400/50 hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {SPONSOR_DEMO_STOPS.map((stop, idx) => {
            const active = idx === selectedIdx;
            return (
              <div
                key={stop.id}
                onClick={() => setSelectedIdx(idx)}
                className={`cursor-pointer rounded-2xl border p-4 transition-all ${
                  active
                    ? 'border-cyan-400/65 bg-cyan-950/35'
                    : 'border-slate-800 bg-slate-900/65 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-100">
                    {isFa ? stop.titleFa : stop.titleEn}
                  </span>
                  <span className="rounded-lg bg-slate-800 px-2 py-0.5 text-[11px] font-mono text-cyan-300">
                    {stop.durationSec}s
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {isFa ? stop.highlightFa : stop.highlightEn}
                </p>
                {active && (
                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        launchStopIn3D(stop);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/60 bg-emerald-500/25 px-3.5 py-1.5 text-xs font-bold text-emerald-50 hover:bg-emerald-500/35"
                    >
                      <Play className="h-3.5 w-3.5" />
                      <span>{isFa ? 'اجرای زنده این صحنه در ۳D' : 'Launch Live in 3D'}</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex items-center justify-between rounded-2xl border border-amber-400/30 bg-amber-950/25 p-3.5">
            <div className="flex items-center gap-2 text-xs text-amber-100">
              <Sparkles className="h-4 w-4 shrink-0 text-amber-300" />
              <span>
                {isFa
                  ? 'آماده اجرا: با انتخاب هر ایستگاه، برش مقطعی و دوربین به‌طور خودکار تنظیم می‌شود.'
                  : 'Ready to present: cutaway planes & camera fly-to configure automatically per stop.'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => launchStopIn3D(activeStop)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-cyan-500/30 border border-cyan-300/60 px-3.5 py-2 text-xs font-bold text-cyan-50 hover:bg-cyan-500/40"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>{isFa ? 'شروع دمو' : 'Start Demo'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
