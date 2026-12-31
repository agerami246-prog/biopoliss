import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Check,
  Compass,
  Cpu,
  Gauge,
  Globe,
  Heart,
  Home,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import { bioAudioEngine } from '../core/bioAudio';
import {
  type FpsCap,
  type GraphicsQuality,
  useGameStore,
} from '../core/gameStore';
import { LANGUAGE_META, t } from '../i18n/translations';

export interface PauseSettingsModalProps {
  variant: 'pause' | 'settings';
  onClose?: () => void;
}

const GRAPHICS_QUALITY_IDS: readonly GraphicsQuality[] = [
  'low',
  'medium',
  'high',
];

const FPS_CAP_OPTIONS: readonly FpsCap[] = [60, 30];

export function PauseSettingsModal({
  variant,
  onClose,
}: PauseSettingsModalProps) {
  const mode = useGameStore((state) => state.mode);
  const sex = useGameStore((state) => state.sex);
  const language = useGameStore((state) => state.language);
  const soundEnabled = useGameStore((state) => state.soundEnabled);
  const soundVolume = useGameStore((state) => state.soundVolume);
  const audioHeartbeat = useGameStore((state) => state.audioHeartbeat);
  const audioBreathing = useGameStore((state) => state.audioBreathing);
  const audioEcgBeep = useGameStore((state) => state.audioEcgBeep);
  const graphicsQuality = useGameStore((state) => state.graphicsQuality);
  const fpsCap = useGameStore((state) => state.fpsCap);
  const autoOptimizeMobile = useGameStore((state) => state.autoOptimizeMobile);
  const showPerformanceStats = useGameStore(
    (state) => state.showPerformanceStats,
  );
  const isGuideCompanionEnabled = useGameStore(
    (state) => state.isGuideCompanionEnabled,
  );
  const setGuideCompanionEnabled = useGameStore(
    (state) => state.setGuideCompanionEnabled,
  );
  const setScreen = useGameStore((state) => state.setScreen);
  const setMode = useGameStore((state) => state.setMode);
  const setSex = useGameStore((state) => state.setSex);
  const setLanguage = useGameStore((state) => state.setLanguage);
  const toggleSound = useGameStore((state) => state.toggleSound);
  const setSoundVolume = useGameStore((state) => state.setSoundVolume);
  const toggleAudioHeartbeat = useGameStore(
    (state) => state.toggleAudioHeartbeat,
  );
  const toggleAudioBreathing = useGameStore(
    (state) => state.toggleAudioBreathing,
  );
  const toggleAudioEcgBeep = useGameStore((state) => state.toggleAudioEcgBeep);
  const setGraphicsQuality = useGameStore((state) => state.setGraphicsQuality);
  const setFpsCap = useGameStore((state) => state.setFpsCap);
  const setAutoOptimizeMobile = useGameStore(
    (state) => state.setAutoOptimizeMobile,
  );
  const setShowPerformanceStats = useGameStore(
    (state) => state.setShowPerformanceStats,
  );
  const setSettingsModalOpen = useGameStore(
    (state) => state.setSettingsModalOpen,
  );
  const startOnboarding = useGameStore((state) => state.startOnboarding);
  const resetSavedProgress = useGameStore((state) => state.resetSavedProgress);
  const resetStore = useGameStore((state) => state.resetStore);

  const [confirmingReset, setConfirmingReset] = useState(false);
  const [progressCleared, setProgressCleared] = useState(false);
  const confirmTimerRef = useRef<number>(0);
  const feedbackTimerRef = useRef<number>(0);

  const isPause = variant === 'pause';
  const dir = LANGUAGE_META[language].dir;

  useEffect(() => {
    return () => {
      if (confirmTimerRef.current) {
        window.clearTimeout(confirmTimerRef.current);
      }
      if (feedbackTimerRef.current) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const handleReplayTutorial = () => {
    startOnboarding();
    if (isPause) {
      setScreen('playing');
    } else {
      setSettingsModalOpen(false);
      onClose?.();
      setScreen('playing');
    }
  };

  const handleResetSavedProgress = () => {
    if (!confirmingReset) {
      setConfirmingReset(true);
      setProgressCleared(false);
      if (confirmTimerRef.current) {
        window.clearTimeout(confirmTimerRef.current);
      }
      confirmTimerRef.current = window.setTimeout(() => {
        confirmTimerRef.current = 0;
        setConfirmingReset(false);
      }, 3500);
      return;
    }

    if (confirmTimerRef.current) {
      window.clearTimeout(confirmTimerRef.current);
      confirmTimerRef.current = 0;
    }
    resetSavedProgress();
    setConfirmingReset(false);
    setProgressCleared(true);
    if (feedbackTimerRef.current) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      feedbackTimerRef.current = 0;
      setProgressCleared(false);
    }, 2500);
  };

  const handleDismiss = () => {
    if (isPause) {
      setScreen('playing');
    } else {
      setSettingsModalOpen(false);
      onClose?.();
    }
  };

  const handleRestartSession = () => {
    const preservedMode = mode;
    const preservedSex = sex;
    const preservedQuality = graphicsQuality;
    const preservedLanguage = language;

    resetStore();
    setMode(preservedMode);
    setSex(preservedSex);
    setLanguage(preservedLanguage);
    setGraphicsQuality(preservedQuality);
    setScreen('playing');
  };

  const handleToggleMasterAudio = () => {
    bioAudioEngine.unlock();
    toggleSound();
  };

  const handleVolumeChange = (nextVolume: number) => {
    bioAudioEngine.unlock();
    setSoundVolume(nextVolume);
  };

  const volumePercent = Math.round(soundVolume * 100);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (isPause) {
          setScreen('playing');
        } else {
          setSettingsModalOpen(false);
          onClose?.();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPause, onClose, setScreen, setSettingsModalOpen]);

  return (
    <div
      dir={dir}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-settings-modal-title"
      onClick={handleDismiss}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-md transition-opacity duration-150 sm:p-4"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-white/10 bg-slate-950/92 text-start text-slate-100 shadow-2xl backdrop-blur-2xl"
      >
        {/* Sticky Modal Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-white/[0.07] bg-slate-950/85 px-5 py-4 backdrop-blur-xl sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <div
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-cyan-300"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="pause-settings-modal-title"
                className="truncate text-base font-bold tracking-tight text-slate-50 sm:text-lg"
              >
                {isPause
                  ? t(language, 'settings.pauseTitle')
                  : t(language, 'settings.title')}
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                {isPause
                  ? t(language, 'settings.pauseSubtitle')
                  : t(language, 'settings.subtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            aria-label={
              isPause
                ? t(language, 'settings.resumeAria')
                : t(language, 'settings.closeAria')
            }
            className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-400 transition-all duration-150 hover:border-white/20 hover:bg-white/[0.08] hover:text-slate-100 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Settings Body */}
        <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-4 touch-pan-y sm:px-6">
          {/* Language Switcher Card (فارسی | EN) */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.04] p-3.5">
            <div className="min-w-0">
              <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-100">
                <Globe
                  className="h-3.5 w-3.5 shrink-0 text-cyan-400"
                  aria-hidden="true"
                />
                <span>{t(language, 'languageLabel')}</span>
              </span>
              <span className="mt-0.5 block text-xs text-slate-400">
                {t(language, 'settings.languageDesc')}
              </span>
            </div>

            <div
              dir="ltr"
              role="radiogroup"
              aria-label={t(language, 'languageLabel')}
              className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-white/10 bg-slate-950/70 p-1"
            >
              <button
                type="button"
                role="radio"
                aria-checked={language === 'fa'}
                onClick={() => setLanguage('fa')}
                className={`min-h-[36px] rounded-lg px-3 py-1 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                  language === 'fa'
                    ? 'border border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                    : 'border border-transparent text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
                }`}
              >
                فارسی
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={language === 'en'}
                onClick={() => setLanguage('en')}
                className={`min-h-[36px] rounded-lg px-3 py-1 font-mono text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                  language === 'en'
                    ? 'border border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                    : 'border border-transparent text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
                }`}
              >
                EN
              </button>
            </div>
          </div>

          {/* Phase 56: Biological Audio Engine Section */}
          <div className="space-y-3 rounded-2xl border border-white/[0.07] bg-white/[0.04] p-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-cyan-300">
                  {soundEnabled ? (
                    <Volume2
                      className="h-3.5 w-3.5 shrink-0 text-emerald-400"
                      aria-hidden="true"
                    />
                  ) : (
                    <VolumeX
                      className="h-3.5 w-3.5 shrink-0 text-slate-400"
                      aria-hidden="true"
                    />
                  )}
                  <span>{t(language, 'audioSectionTitle')}</span>
                </span>
                <span className="mt-0.5 block text-sm font-semibold text-slate-100">
                  {t(language, 'audioMasterLabel')}
                </span>
              </div>

              <div className="flex shrink-0 items-center gap-2.5">
                <span
                  className={`whitespace-nowrap text-xs font-semibold ${
                    soundEnabled ? 'text-emerald-300' : 'text-slate-400'
                  }`}
                >
                  {soundEnabled
                    ? t(language, 'settings.soundOn')
                    : t(language, 'audioMutedShort')}
                </span>

                <button
                  type="button"
                  role="switch"
                  aria-checked={soundEnabled}
                  aria-label={t(language, 'audioMasterLabel')}
                  dir="ltr"
                  onClick={handleToggleMasterAudio}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                    soundEnabled
                      ? 'border-cyan-400/65 bg-cyan-500/25'
                      : 'border-white/10 bg-slate-950/80'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`block h-5 w-5 rounded-full transition-transform duration-150 ease-out ${
                      soundEnabled
                        ? 'translate-x-5 bg-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.65)]'
                        : 'translate-x-0 bg-slate-500'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Master Volume Slider */}
            <div
              className={`space-y-1.5 border-t border-white/[0.07] pt-2.5 transition-opacity duration-150 ${
                soundEnabled ? 'opacity-100' : 'opacity-45'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <label
                  htmlFor="bio-audio-volume-slider"
                  className="font-medium text-slate-300"
                >
                  {t(language, 'audioVolumeLabel')}
                </label>
                <span
                  dir="ltr"
                  className="font-mono text-xs font-bold tabular-nums text-cyan-300"
                >
                  {volumePercent}%
                </span>
              </div>
              <input
                id="bio-audio-volume-slider"
                type="range"
                dir="ltr"
                min={0}
                max={100}
                step={1}
                value={volumePercent}
                disabled={!soundEnabled}
                onChange={(event) =>
                  handleVolumeChange(Number(event.target.value) / 100)
                }
                aria-label={t(language, 'audioVolumeLabel')}
                className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-white/10 accent-cyan-400 disabled:cursor-not-allowed"
              />
            </div>

            {/* 3 Independent Biological Channel Switches */}
            <div
              className={`space-y-2 border-t border-white/[0.07] pt-2.5 transition-opacity duration-150 ${
                soundEnabled ? 'opacity-100' : 'opacity-45'
              }`}
            >
              {/* Channel 1: Heartbeat (Lub-Dub) */}
              <div className="flex min-h-[36px] items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-xs font-medium text-slate-200">
                  <Heart
                    className="h-3.5 w-3.5 shrink-0 text-rose-400"
                    aria-hidden="true"
                  />
                  <span>{t(language, 'audioHeartbeatLabel')}</span>
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={audioHeartbeat}
                  aria-label={t(language, 'audioHeartbeatLabel')}
                  disabled={!soundEnabled}
                  dir="ltr"
                  onClick={() => {
                    bioAudioEngine.unlock();
                    toggleAudioHeartbeat();
                  }}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400 disabled:cursor-not-allowed ${
                    audioHeartbeat && soundEnabled
                      ? 'border-rose-400/65 bg-rose-500/25'
                      : 'border-white/10 bg-slate-950/80'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`block h-4 w-4 rounded-full transition-transform duration-150 ease-out ${
                      audioHeartbeat
                        ? 'translate-x-5 bg-rose-300 shadow-[0_0_8px_rgba(251,113,133,0.6)]'
                        : 'translate-x-0 bg-slate-500'
                    }`}
                  />
                </button>
              </div>

              {/* Channel 2: Lung Breathing */}
              <div className="flex min-h-[36px] items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-xs font-medium text-slate-200">
                  <Wind
                    className="h-3.5 w-3.5 shrink-0 text-cyan-400"
                    aria-hidden="true"
                  />
                  <span>{t(language, 'audioBreathingLabel')}</span>
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={audioBreathing}
                  aria-label={t(language, 'audioBreathingLabel')}
                  disabled={!soundEnabled}
                  dir="ltr"
                  onClick={() => {
                    bioAudioEngine.unlock();
                    toggleAudioBreathing();
                  }}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 disabled:cursor-not-allowed ${
                    audioBreathing && soundEnabled
                      ? 'border-cyan-400/65 bg-cyan-500/25'
                      : 'border-white/10 bg-slate-950/80'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`block h-4 w-4 rounded-full transition-transform duration-150 ease-out ${
                      audioBreathing
                        ? 'translate-x-5 bg-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.6)]'
                        : 'translate-x-0 bg-slate-500'
                    }`}
                  />
                </button>
              </div>

              {/* Channel 3: ECG Monitor Beep */}
              <div className="flex min-h-[36px] items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-xs font-medium text-slate-200">
                  <Activity
                    className="h-3.5 w-3.5 shrink-0 text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>{t(language, 'audioEcgBeepLabel')}</span>
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={audioEcgBeep}
                  aria-label={t(language, 'audioEcgBeepLabel')}
                  disabled={!soundEnabled}
                  dir="ltr"
                  onClick={() => {
                    bioAudioEngine.unlock();
                    toggleAudioEcgBeep();
                  }}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 disabled:cursor-not-allowed ${
                    audioEcgBeep && soundEnabled
                      ? 'border-emerald-400/65 bg-emerald-500/25'
                      : 'border-white/10 bg-slate-950/80'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`block h-4 w-4 rounded-full transition-transform duration-150 ease-out ${
                      audioEcgBeep
                        ? 'translate-x-5 bg-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.6)]'
                        : 'translate-x-0 bg-slate-500'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Graphics Quality Segmented Control Card */}
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.04] p-3.5">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-slate-100">
                {t(language, 'settings.quality')}
              </span>
              <span dir="ltr" className="font-mono text-xs text-cyan-300/90">
                {graphicsQuality}
              </span>
            </div>

            <div
              role="radiogroup"
              aria-label={t(language, 'settings.qualityAria')}
              className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-slate-950/70 p-1"
            >
              {GRAPHICS_QUALITY_IDS.map((qualityId) => {
                const isSelected = graphicsQuality === qualityId;
                return (
                  <button
                    key={qualityId}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setGraphicsQuality(qualityId)}
                    className={`min-h-[40px] rounded-lg px-2 py-2 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                      isSelected
                        ? 'border border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                        : 'border border-transparent text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
                    }`}
                  >
                    {t(language, `settings.quality.${qualityId}`)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Phase 69: Smart Companion Guide WBC (Neutro) Toggle */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.04] p-3.5">
            <div className="min-w-0">
              <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-100">
                <Sparkles
                  className="h-3.5 w-3.5 shrink-0 text-cyan-400"
                  aria-hidden="true"
                />
                <span>{t(language, 'companionToggleLabel')}</span>
              </span>
              <span className="mt-0.5 block text-xs text-slate-400">
                {t(language, 'companionToggleDesc')}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <span
                className={`whitespace-nowrap text-xs font-semibold ${
                  isGuideCompanionEnabled ? 'text-cyan-300' : 'text-slate-400'
                }`}
              >
                {isGuideCompanionEnabled
                  ? t(language, 'settings.soundOn')
                  : t(language, 'settings.soundOff')}
              </span>

              <button
                type="button"
                role="switch"
                aria-checked={isGuideCompanionEnabled}
                aria-label={t(language, 'companionToggleLabel')}
                dir="ltr"
                onClick={() => setGuideCompanionEnabled(!isGuideCompanionEnabled)}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                  isGuideCompanionEnabled
                    ? 'border-cyan-400/65 bg-cyan-500/25'
                    : 'border-white/10 bg-slate-950/80'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`block h-5 w-5 rounded-full transition-transform duration-150 ease-out ${
                    isGuideCompanionEnabled
                      ? 'translate-x-5 bg-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.65)]'
                      : 'translate-x-0 bg-slate-500'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Phase 58: Mobile WebGL Performance Controls */}
          <div className="space-y-3 rounded-2xl border border-white/[0.07] bg-white/[0.04] p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-cyan-300">
              <Cpu
                className="h-3.5 w-3.5 shrink-0 text-cyan-400"
                aria-hidden="true"
              />
              <span>{t(language, 'perfSectionTitle')}</span>
            </div>

            {/* Auto Particle & DPR Scaling Toggle */}
            <div className="flex min-h-[40px] items-center justify-between gap-3">
              <span className="text-xs font-semibold text-slate-200">
                {t(language, 'autoOptimizeLabel')}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={autoOptimizeMobile}
                aria-label={t(language, 'autoOptimizeLabel')}
                dir="ltr"
                onClick={() => setAutoOptimizeMobile(!autoOptimizeMobile)}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                  autoOptimizeMobile
                    ? 'border-cyan-400/65 bg-cyan-500/25'
                    : 'border-white/10 bg-slate-950/80'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`block h-5 w-5 rounded-full transition-transform duration-150 ease-out ${
                    autoOptimizeMobile
                      ? 'translate-x-5 bg-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.65)]'
                      : 'translate-x-0 bg-slate-500'
                  }`}
                />
              </button>
            </div>

            {/* Developer FPS Counter Toggle (Hidden by default) */}
            <div className="flex min-h-[40px] items-center justify-between gap-3 border-t border-white/[0.07] pt-2.5">
              <span className="text-xs font-semibold text-slate-200">
                {t(language, 'showFpsLabel')}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={showPerformanceStats}
                aria-label={t(language, 'showFpsLabel')}
                dir="ltr"
                onClick={() => setShowPerformanceStats(!showPerformanceStats)}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                  showPerformanceStats
                    ? 'border-cyan-400/65 bg-cyan-500/25'
                    : 'border-white/10 bg-slate-950/80'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`block h-5 w-5 rounded-full transition-transform duration-150 ease-out ${
                    showPerformanceStats
                      ? 'translate-x-5 bg-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.65)]'
                      : 'translate-x-0 bg-slate-500'
                  }`}
                />
              </button>
            </div>

            {/* Frame Rate Cap (60 FPS vs 30 FPS Battery Saver) */}
            <div className="space-y-2 border-t border-white/[0.07] pt-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
                  <Gauge
                    className="h-3.5 w-3.5 shrink-0 text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>{t(language, 'fpsCapLabel')}</span>
                </span>
                <span
                  dir="ltr"
                  className="font-mono text-[11px] font-bold tabular-nums text-emerald-300/90"
                >
                  {fpsCap} FPS
                </span>
              </div>

              <div
                role="radiogroup"
                aria-label={t(language, 'fpsCapLabel')}
                className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/10 bg-slate-950/70 p-1"
              >
                {FPS_CAP_OPTIONS.map((cap) => {
                  const isSelected = fpsCap === cap;
                  return (
                    <button
                      key={cap}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setFpsCap(cap)}
                      className={`min-h-[40px] rounded-lg px-2 py-2 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                        isSelected
                          ? cap === 30
                            ? 'border border-emerald-400/50 bg-emerald-500/20 text-emerald-200'
                            : 'border border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                          : 'border border-transparent text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
                      }`}
                    >
                      {t(language, cap === 60 ? 'fps60Label' : 'fps30Label')}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Phase 57: Tutorial Replay & Saved Progress Management */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleReplayTutorial}
              className="flex min-h-[42px] items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-cyan-100 transition-colors duration-150 hover:border-cyan-400/45 hover:bg-cyan-500/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              <Compass
                className="h-3.5 w-3.5 shrink-0 text-cyan-300"
                aria-hidden="true"
              />
              <span>{t(language, 'replayTutorialBtn')}</span>
            </button>

            <button
              type="button"
              onClick={handleResetSavedProgress}
              className={`flex min-h-[42px] items-center justify-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                progressCleared
                  ? 'border-emerald-400/55 bg-emerald-500/15 text-emerald-200 focus-visible:outline-emerald-400'
                  : confirmingReset
                    ? 'border-amber-400/65 bg-amber-500/15 text-amber-100 focus-visible:outline-amber-400'
                    : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-rose-400/45 hover:bg-rose-500/10 hover:text-rose-100 focus-visible:outline-rose-400'
              }`}
            >
              {progressCleared ? (
                <>
                  <Check
                    className="h-3.5 w-3.5 shrink-0 text-emerald-300"
                    aria-hidden="true"
                  />
                  <span>{t(language, 'progressResetDone')}</span>
                </>
              ) : (
                <>
                  <Trash2
                    className={`h-3.5 w-3.5 shrink-0 ${
                      confirmingReset ? 'text-amber-300' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    {confirmingReset
                      ? t(language, 'resetProgressConfirm')
                      : t(language, 'resetProgressBtn')}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Sticky Footer Action Buttons */}
        <div className="border-t border-white/[0.07] bg-slate-950/85 px-5 py-4 backdrop-blur-xl sm:px-6">
          {isPause ? (
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setScreen('playing')}
                className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-2xl border border-cyan-400/55 bg-cyan-500/20 px-5 py-2.5 text-sm font-bold text-cyan-50 transition-all duration-150 hover:border-cyan-300 hover:bg-cyan-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                <Play
                  className="h-4 w-4 shrink-0 text-cyan-300"
                  aria-hidden="true"
                />
                <span>{t(language, 'settings.resume')}</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleRestartSession}
                  className="flex min-h-[42px] items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-100 transition-colors duration-150 hover:border-emerald-400/45 hover:bg-emerald-500/10 hover:text-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400"
                >
                  <RotateCcw
                    className="h-3.5 w-3.5 shrink-0 text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>{t(language, 'settings.restart')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setScreen('menu')}
                  className="flex min-h-[42px] items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-300 transition-colors duration-150 hover:border-rose-400/45 hover:bg-rose-500/10 hover:text-rose-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
                >
                  <Home
                    className="h-3.5 w-3.5 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                  <span>{t(language, 'settings.backToMenu')}</span>
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleDismiss}
              className="flex min-h-[46px] w-full items-center justify-center rounded-2xl border border-cyan-400/55 bg-cyan-500/20 px-5 py-2.5 text-sm font-bold text-cyan-50 transition-all duration-150 hover:border-cyan-300 hover:bg-cyan-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              {t(language, 'settings.close')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export const SettingsModal = PauseSettingsModal;
export default PauseSettingsModal;
