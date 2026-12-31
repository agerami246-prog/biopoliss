import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  HeartPulse,
  RotateCcw,
  X,
} from 'lucide-react';
import { useGameStore } from '../core/gameStore';
import {
  type EmergencyActionId,
  type EmergencyCaseId,
  type EmergencyMissionState,
  EMERGENCY_MISSION_DURATION_SEC,
  createEmergencyMission,
  getEmergencyCaseSteps,
  submitEmergencyAction,
  tickEmergencyMission,
} from '../gameplay/emergencyResponseMission';
import { LANGUAGE_META, t } from '../i18n/translations';

interface EmergencyResponseModalProps {
  onClose: () => void;
}

const EMERGENCY_CASES: readonly EmergencyCaseId[] = [
  'asthma',
  'choking',
  'arterial_bleeding',
  'acute_mi',
  'stroke_fast',
  'shock',
  'trauma_splint',
];

function AcuteMiEcgStrip({ language }: { language: 'fa' | 'en' }) {
  const waveform = 'M0 28 H22 C28 28 31 22 36 20 C42 18 44 28 50 28 H68 L75 33 L82 3 L89 49 L96 22 H112 C134 22 145 17 166 17 C187 17 192 28 210 28 H560';

  return (
    <div className="rounded-lg border border-rose-300/20 bg-[#06110f] p-2.5">
      <div className="mb-1 flex items-center justify-between gap-2 text-[10px] font-semibold text-rose-100">
        <span>{t(language, 'emergency.ecg.title')}</span>
        <span dir="ltr" className="font-mono text-rose-300">ST ↑ · II / V2 / V3</span>
      </div>
      <svg
        viewBox="0 0 560 112"
        role="img"
        aria-label={t(language, 'emergency.ecg.aria')}
        className="block h-24 w-full"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern id="acute-mi-ecg-grid" width="14" height="14" patternUnits="userSpaceOnUse">
            <path d="M 14 0 L 0 0 0 14" fill="none" stroke="#14532d" strokeOpacity="0.45" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="560" height="112" fill="url(#acute-mi-ecg-grid)" />
        <g fill="#a7f3d0" fontSize="10" fontFamily="monospace">
          <text x="5" y="26">II</text>
          <text x="5" y="62">V2</text>
          <text x="5" y="98">V3</text>
        </g>
        <g fill="none" stroke="#fb7185" strokeWidth="1.7" vectorEffect="non-scaling-stroke">
          <path d={waveform} transform="translate(32 0)" />
          <path d={waveform} transform="translate(32 36)" />
          <path d={waveform} transform="translate(32 72)" />
        </g>
      </svg>
      <p className="mt-1 text-[10px] leading-relaxed text-slate-400">
        {t(language, 'emergency.ecg.caption')}
      </p>
    </div>
  );
}

export default function EmergencyResponseModal({ onClose }: EmergencyResponseModalProps) {
  const language = useGameStore((state) => state.language);
  const [mission, setMission] = useState<EmergencyMissionState | null>(null);
  const dir = LANGUAGE_META[language].dir;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (!mission || mission.status !== 'playing') {
      return;
    }

    const intervalId = window.setInterval(() => {
      setMission((current) =>
        current ? tickEmergencyMission(current, 1) : current,
      );
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [mission?.caseId, mission?.status]);

  const startCase = (caseId: EmergencyCaseId) => {
    setMission(createEmergencyMission(caseId));
  };

  const currentSteps = mission ? getEmergencyCaseSteps(mission.caseId) : [];
  const currentStep = mission?.status === 'playing'
    ? currentSteps[mission.stepIndex]
    : undefined;
  const completedSteps = mission
    ? Math.min(mission.stepIndex, currentSteps.length)
    : 0;
  const timerPercent = mission
    ? Math.max(0, Math.min(100, (mission.timeRemaining / EMERGENCY_MISSION_DURATION_SEC) * 100))
    : 100;
  const guidanceStep = mission?.feedback === 'correct'
    ? currentSteps[Math.max(0, mission.stepIndex - 1)]
    : undefined;

  const chooseAction = (action: EmergencyActionId) => {
    setMission((current) =>
      current ? submitEmergencyAction(current, action) : current,
    );
  };

  return (
    <div
      dir={dir}
      role="dialog"
      aria-modal="true"
      aria-labelledby="emergency-response-title"
      onClick={onClose}
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#050a14]/85 p-[max(0.75rem,env(safe-area-inset-top,0px))] pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] backdrop-blur-sm"
    >
      <section
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[min(90dvh,760px)] w-full max-w-xl flex-col overflow-y-auto overscroll-contain rounded-2xl border border-rose-300/25 bg-[#0a1224] shadow-[0_24px_64px_rgba(2,6,23,0.9)]"
      >
        <header className="sticky top-0 z-10 flex shrink-0 items-start justify-between gap-4 border-b border-white/10 bg-[#0a1224] px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-300/30 bg-rose-400/10 text-rose-200">
              <HeartPulse className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 id="emergency-response-title" className="text-base font-bold text-slate-50 sm:text-lg">
                {t(language, 'emergency.title')}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {t(language, 'emergency.subtitle')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t(language, 'emergency.close')}
            title={t(language, 'emergency.close')}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 text-slate-300 transition-colors hover:border-rose-300/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 px-4 py-4 sm:px-6 sm:py-5">
          {!mission ? (
            <>
              <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-300/20 bg-amber-300/[0.07] p-3 text-xs leading-relaxed text-amber-100/90">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                <p>{t(language, 'emergency.trainingNote')}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {EMERGENCY_CASES.map((caseId) => (
                  <button
                    key={caseId}
                    type="button"
                    onClick={() => startCase(caseId)}
                    className="flex min-h-32 flex-col items-start justify-between rounded-xl border border-white/10 bg-white/[0.035] p-4 text-start transition-colors hover:border-rose-300/45 hover:bg-rose-300/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-rose-300/25 bg-rose-300/[0.08] text-rose-200">
                      <Activity className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="mt-4">
                      <span className="block text-sm font-bold text-slate-50">
                        {t(language, `emergency.case.${caseId}.title`)}
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-slate-300">
                        {t(language, `emergency.case.${caseId}.summary`)}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase text-rose-200/80">
                    {t(language, `emergency.case.${mission.caseId}.title`)}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-100">
                    {t(language, `emergency.case.${mission.caseId}.patient`)}
                  </p>
                </div>
                <div dir="ltr" className="flex shrink-0 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-2 font-mono text-sm tabular-nums text-slate-100">
                  <Clock3 className="h-4 w-4 text-amber-300" aria-hidden="true" />
                  <span>{Math.ceil(mission.timeRemaining)}s</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {([
                  ['oxygenation', 'emergency.index.oxygenation', mission.oxygenationIndex],
                  ['perfusion', 'emergency.index.perfusion', mission.perfusionIndex],
                  ['stability', 'emergency.index.stability', mission.stabilityIndex],
                ] as const).map(([indexId, labelKey, value]) => (
                  <div key={indexId} className="rounded-lg border border-white/10 bg-white/[0.035] px-3 py-2">
                    <div className="flex items-center justify-between gap-2 text-[10px] text-slate-300">
                      <span>{t(language, labelKey)}</span>
                      <span dir="ltr" className="font-mono tabular-nums">{value}</span>
                    </div>
                    <div
                      role="meter"
                      aria-label={t(language, labelKey)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={value}
                      className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10"
                    >
                      <div
                        className="h-full rounded-full bg-rose-300 transition-[width] duration-300"
                        style={{ width: `${value}%` }}
                      />
                    </div>
                  </div>
                ))}
                <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-300/20 bg-amber-300/[0.06] px-3 py-2">
                  <span className="text-[10px] text-amber-100/80">{t(language, 'emergency.trainingScore')}</span>
                  <span dir="ltr" className="font-mono text-sm font-bold tabular-nums text-amber-100">
                    {mission.trainingScore}
                  </span>
                </div>
              </div>

              {mission.caseId === 'acute_mi' && (
                <AcuteMiEcgStrip language={language} />
              )}

              <div
                role="progressbar"
                aria-label={t(language, 'emergency.progress')}
                aria-valuemin={0}
                aria-valuemax={currentSteps.length}
                aria-valuenow={completedSteps}
                className="h-1.5 overflow-hidden rounded-full bg-white/10"
              >
                <div
                  className="h-full rounded-full bg-rose-300 transition-[width] duration-300"
                  style={{ width: `${(completedSteps / currentSteps.length) * 100}%` }}
                />
              </div>

              {mission.status === 'playing' && currentStep ? (
                <>
                  <div className="rounded-xl border border-white/10 bg-white/[0.035] p-3.5 sm:p-4">
                    <p className="text-[11px] font-semibold text-slate-400">
                      {t(language, 'emergency.step')} {mission.stepIndex + 1}/{currentSteps.length}
                    </p>
                    <p className="mt-1.5 text-sm font-semibold leading-relaxed text-slate-50">
                      {t(language, currentStep.descriptionKey)}
                    </p>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {currentStep.choices.map((action) => (
                      <button
                        key={action}
                        type="button"
                        onClick={() => chooseAction(action)}
                        className="flex min-h-11 items-center gap-2 rounded-lg border border-white/10 bg-slate-900/70 px-3 py-2.5 text-start text-xs font-semibold leading-relaxed text-slate-100 transition-colors hover:border-rose-300/45 hover:bg-rose-300/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
                      >
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-rose-300" aria-hidden="true" />
                        {t(language, `emergency.action.${action}`)}
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <div
                  role="status"
                  className={`rounded-xl border p-4 ${
                    mission.status === 'success'
                      ? 'border-emerald-300/25 bg-emerald-300/[0.07]'
                      : 'border-rose-300/25 bg-rose-300/[0.07]'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {mission.status === 'success' ? (
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" aria-hidden="true" />
                    ) : (
                      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-300" aria-hidden="true" />
                    )}
                    <div>
                      <p className="text-sm font-bold text-slate-50">
                        {t(language, mission.status === 'success' ? 'emergency.success' : 'emergency.timeout')}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">
                        {t(language, mission.status === 'success' ? 'emergency.completeNote' : 'emergency.timeoutNote')}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {mission.feedback && mission.status === 'playing' && (
                <div
                  role="status"
                  className={`flex items-start gap-2 rounded-lg px-3 py-2.5 text-xs leading-relaxed ${
                    mission.feedback === 'correct'
                      ? 'bg-emerald-300/[0.08] text-emerald-100'
                      : 'bg-amber-300/[0.08] text-amber-100'
                  }`}
                >
                  {mission.feedback === 'correct' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  )}
                  <p>
                    {mission.feedback === 'correct' && guidanceStep
                      ? t(language, guidanceStep.guidanceKey)
                      : t(language, currentStep?.incorrectGuidanceKey ?? 'emergency.incorrect')}
                  </p>
                </div>
              )}

              {mission.dominoEvents.length > 0 && (
                <section aria-label={t(language, 'emergency.domino.title')} className="space-y-2 border-s-2 border-amber-300/40 ps-3">
                  <h3 className="flex items-center gap-2 text-xs font-bold text-amber-100">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
                    {t(language, 'emergency.domino.title')}
                  </h3>
                  {mission.dominoEvents.map((event) => (
                    <div key={event.id} className="rounded-lg border border-amber-300/15 bg-amber-300/[0.035] p-3">
                      <p className="mb-2 text-[10px] font-semibold text-amber-100/75">
                        {t(language, `emergency.domino.${event.trigger}`)} · {t(language, 'emergency.step')} {event.stepIndex + 1}
                      </p>
                      <ol className="space-y-1.5">
                        {[1, 2, 3].map((stage) => (
                          <li key={stage} className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-200">
                            <span dir="ltr" className="mt-px font-mono text-amber-300">{stage}.</span>
                            <span>{t(language, `emergency.domino.${mission.caseId}.${event.trigger}.${stage}`)}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  ))}
                </section>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
                <p className="text-[11px] text-slate-400">
                  {t(language, 'emergency.mistakes')}: {mission.mistakes}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setMission(null)}
                    className="inline-flex min-h-10 items-center justify-center rounded-lg border border-white/10 px-3 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-200"
                  >
                    {t(language, 'emergency.chooseCase')}
                  </button>
                  {mission.status !== 'playing' && (
                    <button
                      type="button"
                      onClick={() => startCase(mission.caseId)}
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-rose-300/35 bg-rose-300/[0.08] px-3 text-xs font-bold text-rose-100 transition-colors hover:bg-rose-300/[0.15] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      {t(language, 'emergency.retry')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}