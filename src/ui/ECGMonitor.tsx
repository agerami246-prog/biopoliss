import { useEffect, useRef, useState } from 'react';
import { Activity, ChevronDown, ChevronUp, X } from 'lucide-react';
import { useGameStore } from '../core/gameStore';
import {
  physiologyEngine,
  sampleECGVoltage,
  usePhysiology,
  type ECGRhythm,
  type MuscleExertion,
  type PhysiologyStatus,
  type RhythmTestMode,
} from '../core/physiology';
import { LANGUAGE_META, t } from '../i18n/translations';

type ECGTraceTheme = 'emerald' | 'amber' | 'crimson';

interface RhythmPresentation {
  tagKey:
    | 'ecg.rhythm.normal'
    | 'ecg.rhythm.tachycardia'
    | 'ecg.rhythm.arrhythmia'
    | 'ecg.rhythm.arrest';
  theme: ECGTraceTheme;
  strokeHex: string;
  glowRgba: string;
  badgeClass: string;
  dotClass: string;
}

export interface ECGMonitorProps {
  /** Optional controlled expanded state when hosted inside VitalsHUD */
  expanded?: boolean;
  /** Optional callback to toggle or close the expanded overlay */
  onToggleExpand?: (nextExpanded: boolean) => void;
  /** When true, hides the standalone collapsed pill (used when VitalsHUD renders its own inline ECG pill in Row 2) */
  hideCollapsedPill?: boolean;
}

const BUFFER_SIZE = 240;
const SWEEP_SAMPLES_PER_SECOND = 62;
const ERASER_GAP_SAMPLES = 12;

export function resolveRhythmPresentation(params: {
  ecgRhythm: ECGRhythm;
  status: PhysiologyStatus;
  bpm: number;
  muscleExertion: MuscleExertion;
  rhythmTestMode: RhythmTestMode;
}): RhythmPresentation {
  const { ecgRhythm, status, bpm, muscleExertion, rhythmTestMode } = params;

  if (ecgRhythm === 'arrest' || status === 'arrest' || bpm <= 0) {
    return {
      tagKey: 'ecg.rhythm.arrest',
      theme: 'crimson',
      strokeHex: '#ef4444',
      glowRgba: 'rgba(239, 68, 68, 0.78)',
      badgeClass:
        'border-red-500/45 bg-red-950/75 text-red-200 ring-1 ring-inset ring-red-500/30',
      dotClass: 'bg-red-500',
    };
  }

  if (ecgRhythm === 'arrhythmia') {
    return {
      tagKey: 'ecg.rhythm.arrhythmia',
      theme: 'amber',
      strokeHex: '#f59e0b',
      glowRgba: 'rgba(245, 158, 11, 0.75)',
      badgeClass:
        'border-amber-400/45 bg-amber-950/70 text-amber-200 ring-1 ring-inset ring-amber-400/25',
      dotClass: 'bg-amber-400',
    };
  }

  if (
    muscleExertion === 'exercise' ||
    muscleExertion === 'fatigue' ||
    rhythmTestMode === 'fast' ||
    bpm > 105
  ) {
    return {
      tagKey: 'ecg.rhythm.tachycardia',
      theme: 'amber',
      strokeHex: '#f59e0b',
      glowRgba: 'rgba(245, 158, 11, 0.75)',
      badgeClass:
        'border-amber-400/45 bg-amber-950/70 text-amber-200 ring-1 ring-inset ring-amber-400/25',
      dotClass: 'bg-amber-400',
    };
  }

  return {
    tagKey: 'ecg.rhythm.normal',
    theme: 'emerald',
    strokeHex: '#10b981',
    glowRgba: 'rgba(16, 185, 129, 0.75)',
    badgeClass:
      'border-emerald-400/40 bg-emerald-950/65 text-emerald-200 ring-1 ring-inset ring-emerald-400/20',
    dotClass: 'bg-emerald-400',
  };
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  if (hex === '#ef4444') return { r: 239, g: 68, b: 68 };
  if (hex === '#f59e0b') return { r: 245, g: 158, b: 11 };
  return { r: 16, g: 185, b: 129 };
}

export function ECGMonitor({
  expanded,
  onToggleExpand,
  hideCollapsedPill = true,
}: ECGMonitorProps = {}) {
  const screen = useGameStore((state) => state.screen);
  const language = useGameStore((state) => state.language);
  const dir = LANGUAGE_META[language].dir;

  const bpm = usePhysiology((state) => state.bpm);
  const status = usePhysiology((state) => state.status);
  const ecgRhythm = usePhysiology((state) => state.ecgRhythm);
  const muscleExertion = usePhysiology((state) => state.muscleExertion);
  const rhythmTestMode = usePhysiology((state) => state.rhythmTestMode);

  // Collapsed by default on mobile & desktop so 3D character head and neck are 100% unobstructed
  const [internalExpanded, setInternalExpanded] = useState(false);
  const isExpanded =
    typeof expanded === 'boolean' ? expanded : internalExpanded;

  const handleSetExpanded = (next: boolean) => {
    if (onToggleExpand) {
      onToggleExpand(next);
    } else {
      setInternalExpanded(next);
    }
  };

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bufferRef = useRef<Float32Array>(new Float32Array(BUFFER_SIZE));
  const headFloatRef = useRef<number>(0);
  const headIndexRef = useRef<number>(0);
  const prevPhaseRef = useRef<number>(physiologyEngine.cardiacPhase);
  const prevTimeRef = useRef<number>(physiologyEngine.elapsedTime);
  const initializedRef = useRef<boolean>(false);

  const presentation = resolveRhythmPresentation({
    ecgRhythm,
    status,
    bpm,
    muscleExertion,
    rhythmTestMode,
  });

  const rhythmTagLabel = t(language, presentation.tagKey);

  // Pre-seed waveform buffer on first mount so the monitor starts with a clean trace
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const buf = bufferRef.current;
    const snap = physiologyEngine.getSnapshot();
    const beatsPerSec = Math.max(0, snap.bpm) / 60;

    for (let i = 0; i < BUFFER_SIZE; i++) {
      const timeOffset = (i - BUFFER_SIZE) / SWEEP_SAMPLES_PER_SECOND;
      const sampleTime = Math.max(0, snap.elapsedTime + timeOffset);
      const samplePhase =
        (((snap.cardiacPhase + timeOffset * beatsPerSec) % 1) + 1) % 1;
      buf[i] = sampleECGVoltage(samplePhase, snap.ecgRhythm, sampleTime);
    }

    headIndexRef.current = BUFFER_SIZE - 1;
    headFloatRef.current = BUFFER_SIZE - 1;
    prevPhaseRef.current = snap.cardiacPhase;
    prevTimeRef.current = snap.elapsedTime;
  }, []);

  // Re-sync phase & time references when expanding so there is no jump
  useEffect(() => {
    if (!isExpanded) return;
    const snap = physiologyEngine.getSnapshot();
    prevPhaseRef.current = snap.cardiacPhase;
    prevTimeRef.current = snap.elapsedTime;
  }, [isExpanded]);

  // High-DPI ResizeObserver + window resize for crisp oscilloscope grid & trace rendering
  useEffect(() => {
    if (!isExpanded) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const updateCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetWidth = Math.max(1, Math.round(rect.width * dpr));
      const targetHeight = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
      }
    };

    updateCanvasSize();

    const observer = new ResizeObserver(updateCanvasSize);
    observer.observe(canvas);
    window.addEventListener('resize', updateCanvasSize);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', updateCanvasSize);
    };
  }, [isExpanded]);

  // Real-time oscilloscope canvas sweep loop (freezes cleanly when screen === 'paused')
  useEffect(() => {
    if (!isExpanded) return;

    let rafId = 0;
    let lastFrameTs: number | null = null;

    const renderFrame = (timestamp: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const width = canvas.width / dpr;
          const height = canvas.height / dpr;

          // Advance sweep buffer only when simulation is actively playing
          if (screen !== 'paused' && lastFrameTs !== null) {
            const frameDt = Math.min((timestamp - lastFrameTs) / 1000, 0.1);
            if (frameDt > 0) {
              const currentPhase = physiologyEngine.cardiacPhase;
              const currentTime = physiologyEngine.elapsedTime;
              const currentRhythm = physiologyEngine.ecgRhythm;

              const prevPhase = prevPhaseRef.current;
              const prevTime = prevTimeRef.current;

              let phaseSpan = currentPhase - prevPhase;
              if (phaseSpan < -0.35) {
                phaseSpan += 1;
              } else if (phaseSpan < 0) {
                phaseSpan = 0;
              }
              const timeSpan = Math.max(0, currentTime - prevTime);

              const prevHeadFloat = headFloatRef.current;
              const nextHeadFloat =
                prevHeadFloat + frameDt * SWEEP_SAMPLES_PER_SECOND;
              const stepsToAdvance = Math.max(
                0,
                Math.floor(nextHeadFloat) - Math.floor(prevHeadFloat),
              );

              if (stepsToAdvance > 0) {
                const buf = bufferRef.current;
                const clampedSteps = Math.min(stepsToAdvance, 16);
                const subSamplesPerSlot = 5;

                for (let s = 1; s <= clampedSteps; s++) {
                  const slotStartFrac = (s - 1) / clampedSteps;
                  const slotEndFrac = s / clampedSteps;

                  // Sub-sample inside each buffer slot and pick peak voltage excursion
                  // so sharp R-wave spikes (~0.20 phase) never alias between frames
                  let peakSample = 0;
                  let maxAbs = -1;

                  for (let sub = 0; sub <= subSamplesPerSlot; sub++) {
                    const u =
                      slotStartFrac +
                      (slotEndFrac - slotStartFrac) * (sub / subSamplesPerSlot);
                    const interpPhase = (prevPhase + phaseSpan * u) % 1;
                    const interpTime = prevTime + timeSpan * u;
                    const v = sampleECGVoltage(
                      interpPhase,
                      currentRhythm,
                      interpTime,
                    );
                    const absV = Math.abs(v);
                    if (absV > maxAbs) {
                      maxAbs = absV;
                      peakSample = v;
                    }
                  }

                  headIndexRef.current =
                    (headIndexRef.current + 1) % BUFFER_SIZE;
                  buf[headIndexRef.current] = peakSample;
                }
              }

              headFloatRef.current = nextHeadFloat % BUFFER_SIZE;
              prevPhaseRef.current = currentPhase;
              prevTimeRef.current = currentTime;
            }
          }

          lastFrameTs = timestamp;

          // Draw clinical oscilloscope grid + phosphor trace
          ctx.save();
          ctx.scale(dpr, dpr);
          ctx.clearRect(0, 0, width, height);

          // 1. Subtle dark medical grid
          const minorGrid = 9;
          const majorGrid = 27;

          ctx.lineWidth = 0.6;
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.06)';
          ctx.beginPath();
          for (let x = 0; x <= width; x += minorGrid) {
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
          }
          for (let y = 0; y <= height; y += minorGrid) {
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
          }
          ctx.stroke();

          ctx.lineWidth = 0.85;
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.11)';
          ctx.beginPath();
          for (let x = 0; x <= width; x += majorGrid) {
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
          }
          for (let y = 0; y <= height; y += majorGrid) {
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
          }
          ctx.stroke();

          // Isoelectric baseline reference inside unobstructed waveform band
          const baselineY = height * 0.64;
          const voltageScaleY = height * 0.46;

          ctx.lineWidth = 0.8;
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.15)';
          ctx.beginPath();
          ctx.moveTo(0, baselineY);
          ctx.lineTo(width, baselineY);
          ctx.stroke();

          // 2. Active trace theme & pulsing crimson arrest effect
          const liveSnap = physiologyEngine.getSnapshot();
          const livePres = resolveRhythmPresentation({
            ecgRhythm: liveSnap.ecgRhythm,
            status: liveSnap.status,
            bpm: liveSnap.bpm,
            muscleExertion: liveSnap.muscleExertion,
            rhythmTestMode: liveSnap.rhythmTestMode,
          });
          const rgb = hexToRgb(livePres.strokeHex);

          const isArrestFlatline = livePres.theme === 'crimson';
          const arrestPulse = isArrestFlatline
            ? 0.52 + 0.48 * (0.5 + 0.5 * Math.sin(timestamp * 0.0085))
            : 1;

          const buf = bufferRef.current;
          const headIdx = headIndexRef.current;

          // Render segmented phosphor trail with high-contrast luminous line
          const segmentCount = 6;
          const activeSamples = BUFFER_SIZE - ERASER_GAP_SAMPLES;
          const samplesPerSegment = Math.ceil(activeSamples / segmentCount);

          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';

          for (let seg = 0; seg < segmentCount; seg++) {
            const ageStart = seg * samplesPerSegment;
            const ageEnd = Math.min(
              activeSamples - 1,
              (seg + 1) * samplesPerSegment,
            );
            if (ageStart >= ageEnd) continue;

            const freshness = 1 - seg / segmentCount;
            const alpha =
              (0.24 + 0.76 * Math.pow(freshness, 1.25)) * arrestPulse;
            const traceLineWidth = seg === 0 ? 2.15 : seg === 1 ? 1.9 : 1.75;

            ctx.beginPath();
            let hasMoved = false;

            for (let age = ageStart; age <= ageEnd; age++) {
              const idx = (headIdx - age + BUFFER_SIZE) % BUFFER_SIZE;
              const nextIdx =
                (headIdx - (age + 1) + BUFFER_SIZE) % BUFFER_SIZE;

              // Do not draw across the right-edge wrap boundary
              if (age < ageEnd && nextIdx > idx) {
                const xCurr = (idx / (BUFFER_SIZE - 1)) * width;
                const yCurr = baselineY - buf[idx] * voltageScaleY;
                if (!hasMoved) {
                  ctx.moveTo(xCurr, yCurr);
                } else {
                  ctx.lineTo(xCurr, yCurr);
                }
                ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha.toFixed(3)})`;
                ctx.lineWidth = traceLineWidth;
                if (seg <= 1) {
                  ctx.shadowColor = livePres.glowRgba;
                  ctx.shadowBlur = seg === 0 ? 7 : 3.5;
                } else {
                  ctx.shadowBlur = 0;
                }
                ctx.stroke();
                ctx.beginPath();
                hasMoved = false;
                continue;
              }

              const x = (idx / (BUFFER_SIZE - 1)) * width;
              const y = baselineY - buf[idx] * voltageScaleY;

              if (!hasMoved) {
                ctx.moveTo(x, y);
                hasMoved = true;
              } else {
                ctx.lineTo(x, y);
              }
            }

            if (hasMoved) {
              ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha.toFixed(3)})`;
              ctx.lineWidth = traceLineWidth;
              if (seg <= 1) {
                ctx.shadowColor = livePres.glowRgba;
                ctx.shadowBlur = seg === 0 ? 7 : 3.5;
              } else {
                ctx.shadowBlur = 0;
              }
              ctx.stroke();
            }
          }

          // 3. Phosphor-style glowing sweep cursor dot at current head position
          const cursorX = (headIdx / (BUFFER_SIZE - 1)) * width;
          const cursorY = baselineY - buf[headIdx] * voltageScaleY;

          const grad = ctx.createLinearGradient(cursorX - 6, 0, cursorX + 2, 0);
          grad.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0)`);
          grad.addColorStop(
            1,
            `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${(0.2 * arrestPulse).toFixed(3)})`,
          );
          ctx.fillStyle = grad;
          ctx.shadowBlur = 0;
          ctx.fillRect(Math.max(0, cursorX - 6), 0, 8, height);

          ctx.beginPath();
          ctx.arc(cursorX, cursorY, 2.5, 0, Math.PI * 2);
          ctx.fillStyle = '#ffffff';
          ctx.shadowColor = livePres.strokeHex;
          ctx.shadowBlur = 8;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(cursorX, cursorY, 4.2, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${(0.48 * arrestPulse).toFixed(3)})`;
          ctx.fill();

          ctx.restore();
        }
      }

      rafId = window.requestAnimationFrame(renderFrame);
    };

    rafId = window.requestAnimationFrame(renderFrame);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [isExpanded, screen]);

  // Collapsed by default: when hosted inside VitalsHUD (or standalone in App.tsx with hideCollapsedPill), render nothing so Row 2 ECG pill controls it cleanly
  if (!isExpanded) {
    if (hideCollapsedPill) {
      return null;
    }
    return (
      <div dir={dir} className="pointer-events-none flex justify-center">
        <button
          type="button"
          onClick={() => handleSetExpanded(true)}
          aria-expanded={false}
          aria-label={t(language, 'ecg.expandAria')}
          title={t(language, 'ecg.expandTitle')}
          className="pointer-events-auto inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 whitespace-nowrap rounded-lg border border-white/10 bg-slate-950/80 px-3 text-[11px] font-semibold text-slate-200 shadow-lg backdrop-blur-xl transition-all duration-150 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 active:scale-95"
        >
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${presentation.dotClass}`}
          />
          <Activity className="h-3 w-3 shrink-0 text-emerald-400" aria-hidden="true" />
          <span dir="ltr" className="font-mono text-[10.5px] font-bold">
            ECG
          </span>
          <ChevronDown className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <section
      dir={dir}
      aria-label={t(language, 'ecg.ariaLabel')}
      onClick={() => handleSetExpanded(false)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
          e.preventDefault();
          handleSetExpanded(false);
        }
      }}
      title={t(language, 'ecg.collapseTitle')}
      className="pointer-events-auto group relative flex h-[56px] w-full max-w-md cursor-pointer flex-col overflow-hidden rounded-xl border border-white/10 bg-slate-950/85 shadow-2xl backdrop-blur-xl transition-all duration-150 hover:border-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 sm:h-[60px] lg:max-w-[540px]"
    >
      {/* Subtle Top Overlay Bar: Rhythm Status + Lead II + Collapse Tap Indicator */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex h-5 items-center justify-between px-2.5 pt-1">
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            aria-live="polite"
            className="inline-flex items-center gap-1 whitespace-nowrap rounded bg-slate-900/80 px-1.5 py-0.5 text-[9.5px] font-semibold leading-none text-slate-200 ring-1 ring-inset ring-white/10"
          >
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${presentation.dotClass}`}
            />
            <span className="truncate">{rhythmTagLabel}</span>
          </span>

          <span
            dir="ltr"
            className="font-mono text-[8.5px] font-semibold tracking-wider text-slate-400/80"
          >
            LEAD II · {Math.round(bpm)} BPM
          </span>
        </div>

        <span className="inline-flex items-center gap-0.5 rounded bg-white/5 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-slate-300 transition-colors group-hover:bg-white/10 group-hover:text-white">
          <span dir="ltr">ECG</span>
          <ChevronUp className="h-2.5 w-2.5 shrink-0 text-slate-400" aria-hidden="true" />
          <X className="hidden h-2.5 w-2.5 shrink-0 text-slate-400 sm:inline" aria-hidden="true" />
        </span>
      </div>

      {/* Crisp High-DPI HTML5 Canvas Oscilloscope Sweep */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none block h-full w-full"
      />
    </section>
  );
}

export default ECGMonitor;
