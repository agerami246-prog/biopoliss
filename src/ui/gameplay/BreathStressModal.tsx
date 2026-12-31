import { useEffect, useState } from 'react';
import { Compass, Pause, Play, Wind, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { useGameStore } from '../../core/gameStore';
import {
  BREATH_PROTOCOLS,
  estimateVagalResponse,
  type BreathProtocolId,
} from '../../gameplay/breathStressEngine';
import { useV2ExpansionStore, v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function BreathStressModal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const totalSavedCycles = useV2ExpansionStore((s) => s.progress.breathCalmCycles);

  const [protocolId, setProtocolId] = useState<BreathProtocolId>('physiological_sigh');
  const [running, setRunning] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(3);
  const [sessionCycles, setSessionCycles] = useState(0);

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const protocol =
    BREATH_PROTOCOLS.find((p) => p.id === protocolId) ?? BREATH_PROTOCOLS[0];
  const currentStep = protocol.steps[stepIdx] ?? protocol.steps[0];
  const vagal = estimateVagalResponse(protocol, sessionCycles);

  const handleSelectProtocol = (id: BreathProtocolId) => {
    const next = BREATH_PROTOCOLS.find((p) => p.id === id) ?? BREATH_PROTOCOLS[0];
    setProtocolId(id);
    setRunning(false);
    setStepIdx(0);
    setSecondsLeft(next.steps[0].seconds);
  };

  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        const nextIdx = (stepIdx + 1) % protocol.steps.length;
        setStepIdx(nextIdx);
        if (nextIdx === 0) {
          setSessionCycles((c) => c + 1);
          v2ExpansionStore.recordBreathCalmCycle();
          v2ExpansionStore.triggerVisualPulse('oxygen', 1200);
        }
        if (soundEnabled) {
          const nextPhase = protocol.steps[nextIdx].phase;
          bioAudioEngine.playUiTone(
            nextPhase === 'exhale' ? 396 : nextPhase === 'inhale' ? 528 : 440,
            'sine',
            0.14,
            0.04,
          );
        }
        return protocol.steps[nextIdx].seconds;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, stepIdx, protocol, soundEnabled]);

  const orbScale = running ? currentStep.targetScale : 0.72;

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v3BreathTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-cyan-400/35 bg-[#061522]/95 shadow-[0_24px_64px_rgba(2,6,23,0.9)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-cyan-950/75 to-slate-900/75 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-500/20 text-cyan-300">
              <Wind className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                {t(language, 'v3BreathTitle')}
              </h2>
              <p className="text-xs text-cyan-200/80">
                {t(language, 'v3BreathSubtitle')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => v2ExpansionStore.closeV2Modal()}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/15 hover:text-white"
            aria-label={isFa ? 'بستن' : 'Close'}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {/* Protocol selector */}
          <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
            {BREATH_PROTOCOLS.map((item) => {
              const active = item.id === protocol.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectProtocol(item.id)}
                  className={`rounded-2xl border p-3 text-start transition ${
                    active
                      ? 'border-cyan-400 bg-cyan-500/20 text-white'
                      : 'border-white/10 bg-slate-900/70 text-slate-300 hover:bg-white/5'
                  }`}
                >
                  <div className="text-xs font-extrabold">
                    {isFa ? item.nameFa : item.nameEn}
                  </div>
                  <div className="mt-1 text-[10px] text-slate-300">
                    {isFa ? item.benefitFa : item.benefitEn}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Interactive Breathing Orb */}
            <div className="flex flex-col items-center justify-center rounded-2xl border border-cyan-400/25 bg-slate-950/80 p-6 text-center lg:col-span-6">
              <div className="relative flex h-44 w-44 items-center justify-center">
                <div
                  style={{ transform: `scale(${orbScale})` }}
                  className="flex h-40 w-40 items-center justify-center rounded-full border-2 border-cyan-300/70 bg-gradient-to-br from-cyan-500/35 to-teal-500/20 shadow-[0_0_40px_rgba(34,211,238,0.28)] transition-transform duration-1000 ease-in-out"
                >
                  <div>
                    <div className="text-sm font-extrabold text-white">
                      {running
                        ? isFa
                          ? currentStep.labelFa
                          : currentStep.labelEn
                        : isFa
                          ? 'آماده شروع'
                          : 'Ready'}
                    </div>
                    {running && (
                      <div className="mt-1 text-2xl font-black text-cyan-200">
                        {secondsLeft}s
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  bioAudioEngine.unlock();
                  if (!running) {
                    setStepIdx(0);
                    setSecondsLeft(protocol.steps[0].seconds);
                  }
                  setRunning((r) => !r);
                }}
                className="mt-4 flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-teal-400 px-6 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg hover:brightness-110"
              >
                {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                <span>
                  {running
                    ? isFa
                      ? 'توقف موقت'
                      : 'Pause Pacer'
                    : isFa
                      ? 'شروع تنفس واگال'
                      : 'Start Vagal Pacer'}
                </span>
              </button>
            </div>

            {/* Live Vagal & HRV Telemetry */}
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900/75 p-4 lg:col-span-6">
              <div className="space-y-2.5">
                <h3 className="text-sm font-extrabold text-cyan-200">
                  {isFa ? 'پاسخ فیزیولوژیک عصب واگ و HRV' : 'Live Vagal Nerve & HRV Response'}
                </h3>
                <p className="text-xs leading-relaxed text-slate-300">
                  {isFa ? protocol.scienceFa : protocol.scienceEn}
                </p>

                <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                  <div className="rounded-xl bg-white/5 p-2.5">
                    <div className="text-[10px] text-slate-400">HRV</div>
                    <div className="text-xs font-extrabold text-emerald-300">
                      ~{vagal.estimatedHrvMs} ms
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-2.5">
                    <div className="text-[10px] text-slate-400">{isFa ? 'کاهش نبض' : 'HR Drop'}</div>
                    <div className="text-xs font-extrabold text-cyan-300">
                      −{vagal.estimatedHrDropBpm} bpm
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-2.5">
                    <div className="text-[10px] text-slate-400">{isFa ? 'کل چرخه‌ها' : 'Total Cycles'}</div>
                    <div className="text-xs font-extrabold text-amber-300">
                      {totalSavedCycles}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    v2ExpansionStore.flyToOrganTarget('lungs', {
                      cutawayAxis: 'coronal',
                      xrayFocus: true,
                      pulseType: 'oxygen',
                    })
                  }
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-cyan-500/20 px-3 py-2 text-xs font-bold text-cyan-100 ring-1 ring-cyan-400/40 hover:bg-cyan-500/30"
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>{isFa ? 'نمای سه‌بعدی ریه' : '3D Lungs View'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    v2ExpansionStore.flyToOrganTarget('nerves', {
                      cutawayAxis: 'coronal',
                      xrayFocus: true,
                      pulseType: 'neural',
                    })
                  }
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-teal-500/20 px-3 py-2 text-xs font-bold text-teal-100 ring-1 ring-teal-400/40 hover:bg-teal-500/30"
                >
                  <Compass className="h-3.5 w-3.5" />
                  <span>{isFa ? 'مسیر عصب واگ' : '3D Vagus Nerve'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
