import { useCallback, useEffect, useRef, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { useGameStore } from '../../core/gameStore';
import {
  type CompanionDialogue,
  type CompanionEventId,
  type CompanionMood,
  getCompanionDialogue,
  IDLE_SCIENCE_TIPS_COUNT,
} from '../../gameplay/guideCompanion';
import { LANGUAGE_META, t } from '../../i18n/translations';

interface NeutroAvatarProps {
  mood: CompanionMood;
  size?: number;
  className?: string;
}

export function NeutroAvatar({
  mood,
  size = 36,
  className = '',
}: NeutroAvatarProps) {
  const glowColor =
    mood === 'alert'
      ? 'rgba(245, 158, 11, 0.45)'
      : mood === 'proud'
        ? 'rgba(16, 185, 129, 0.45)'
        : 'rgba(34, 211, 238, 0.45)';

  const ringBorderColor =
    mood === 'alert'
      ? '#f59e0b'
      : mood === 'proud'
        ? '#10b981'
        : '#38bdf8';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 transition-transform duration-200 ${className}`}
      style={{
        filter: `drop-shadow(0 0 8px ${glowColor})`,
      }}
      aria-hidden="true"
    >
      <defs>
        {/* Soft radial cytoplasm gradient */}
        <radialGradient
          id="neutroCytoplasm"
          cx="38%"
          cy="35%"
          r="65%"
          fx="35%"
          fy="30%"
        >
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#bae6fd" />
        </radialGradient>

        {/* 3-Lobed Nucleus Azure Gradient */}
        <linearGradient id="neutroNucleus" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>

        {/* Mood Aura Glow Filter */}
        <filter id="neutroGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>

      {/* Gentle Pulsing Pseudopod Membrane Outline */}
      <path
        d="M24 4.5 C33.5 3.5 42.5 11 43.5 21.5 C44.5 31.5 37.5 41.5 27 43.5 C16 45.5 5.5 38 4.5 27 C3.5 15.5 13.5 5.5 24 4.5 Z"
        fill="url(#neutroCytoplasm)"
        stroke={ringBorderColor}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Characteristic 3-Lobed Neutrophil Segmented Nucleus (Polymorphonuclear) */}
      <g opacity="0.82" filter="url(#neutroGlow)">
        {/* Thin connecting chromatin strands */}
        <path
          d="M18.5 23.5 Q22 21 27.5 23"
          stroke="url(#neutroNucleus)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M27.5 23 Q25.5 29 23 32"
          stroke="url(#neutroNucleus)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Lobe 1 (Left-Mid) */}
        <ellipse
          cx="17"
          cy="23"
          rx="4.2"
          ry="3.6"
          transform="rotate(-15 17 23)"
          fill="url(#neutroNucleus)"
        />
        {/* Lobe 2 (Right-Mid) */}
        <ellipse
          cx="28"
          cy="22.5"
          rx="4"
          ry="3.4"
          transform="rotate(20 28 22.5)"
          fill="url(#neutroNucleus)"
        />
        {/* Lobe 3 (Bottom-Center) */}
        <ellipse
          cx="22.5"
          cy="32"
          rx="4.6"
          ry="3.8"
          fill="url(#neutroNucleus)"
        />
      </g>

      {/* Expressive Friendly Facial Eyes based on Companion Mood */}
      {mood === 'cheerful' && (
        <g>
          {/* Smiling curved eye arcs */}
          <path
            d="M15 16 Q18 13 21 16"
            stroke="#0f172a"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M27 16 Q30 13 33 16"
            stroke="#0f172a"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
          {/* Pink cheek blush dots */}
          <circle cx="13" cy="20" r="2.2" fill="#f472b6" opacity="0.65" />
          <circle cx="35" cy="20" r="2.2" fill="#f472b6" opacity="0.65" />
          {/* Gentle happy mouth curve */}
          <path
            d="M22 22 Q24 24.5 26 22"
            stroke="#0f172a"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {mood === 'alert' && (
        <g>
          {/* Wide focused eyes with small gleam */}
          <circle cx="18" cy="15.5" r="3.4" fill="#0f172a" />
          <circle cx="17.2" cy="14.5" r="1.2" fill="#ffffff" />
          <circle cx="30" cy="15.5" r="3.4" fill="#0f172a" />
          <circle cx="29.2" cy="14.5" r="1.2" fill="#ffffff" />
          {/* Alert furrowed eyebrow angles */}
          <path
            d="M14.5 12 L20.5 13.5"
            stroke="#b45309"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <path
            d="M33.5 12 L27.5 13.5"
            stroke="#b45309"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          {/* Small rounded alert mouth (O shape) */}
          <ellipse
            cx="24"
            cy="21.5"
            rx="1.6"
            ry="2.4"
            fill="#0f172a"
          />
        </g>
      )}

      {mood === 'proud' && (
        <g>
          {/* Sparkly proud eyes */}
          <path
            d="M15 16.5 Q18 14 21 16.5"
            stroke="#0f172a"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M27 16.5 Q30 14 33 16.5"
            stroke="#0f172a"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
          {/* 4-point sparkle gleam near right eye */}
          <path
            d="M36 10 L37 13 L40 14 L37 15 L36 18 L35 15 L32 14 L35 13 Z"
            fill="#34d399"
          />
          {/* Warm smile */}
          <path
            d="M20.5 22 Q24 25.5 27.5 22"
            stroke="#0f172a"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {mood === 'science' && (
        <g>
          {/* Bright curious eyes */}
          <circle cx="18" cy="15" r="3.5" fill="#0f172a" />
          <circle cx="16.8" cy="13.8" r="1.3" fill="#ffffff" />
          <circle cx="30" cy="15" r="3.5" fill="#0f172a" />
          <circle cx="28.8" cy="13.8" r="1.3" fill="#ffffff" />
          {/* Cute thin scientist specs/monocle rim */}
          <circle
            cx="18"
            cy="15"
            r="4.8"
            stroke="#06b6d4"
            strokeWidth="1.4"
            fill="rgba(6,182,212,0.15)"
          />
          <circle
            cx="30"
            cy="15"
            r="4.8"
            stroke="#06b6d4"
            strokeWidth="1.4"
            fill="rgba(6,182,212,0.15)"
          />
          <path
            d="M22.8 15 Q24 14 25.2 15"
            stroke="#06b6d4"
            strokeWidth="1.4"
            fill="none"
          />
          {/* Inquisitive little smile */}
          <path
            d="M21.5 22.5 Q24 24.5 26.5 22.5"
            stroke="#0f172a"
            strokeWidth="1.6"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}
    </svg>
  );
}

const BUBBLE_THEME: Record<
  CompanionMood,
  {
    borderClass: string;
    shadowClass: string;
    accentClass: string;
    glowDotClass: string;
  }
> = {
  cheerful: {
    borderClass: 'border-cyan-400/50 bg-[#0c1824]/92',
    shadowClass: 'shadow-[0_4px_24px_rgba(34,211,238,0.22)]',
    accentClass: 'text-cyan-300',
    glowDotClass: 'bg-cyan-400',
  },
  alert: {
    borderClass: 'border-amber-400/55 bg-[#1b140b]/92',
    shadowClass: 'shadow-[0_4px_24px_rgba(245,158,11,0.25)]',
    accentClass: 'text-amber-300',
    glowDotClass: 'bg-amber-400',
  },
  proud: {
    borderClass: 'border-emerald-400/50 bg-[#0c1c16]/92',
    shadowClass: 'shadow-[0_4px_24px_rgba(16,185,129,0.24)]',
    accentClass: 'text-emerald-300',
    glowDotClass: 'bg-emerald-400',
  },
  science: {
    borderClass: 'border-sky-400/50 bg-[#0d182b]/92',
    shadowClass: 'shadow-[0_4px_24px_rgba(56,189,248,0.25)]',
    accentClass: 'text-sky-300',
    glowDotClass: 'bg-sky-400',
  },
};

const COOLDOWN_MS = 2800;
const AUTO_HIDE_MS = 5500;

export function GuideCompanionBubble() {
  const activeGameMode = useGameStore((state) => state.activeGameMode);
  const screen = useGameStore((state) => state.screen);
  const language = useGameStore((state) => state.language);
  const isGuideCompanionEnabled = useGameStore(
    (state) => state.isGuideCompanionEnabled,
  );
  const activeHeroMission = useGameStore((state) => state.activeHeroMission);
  const selectedBossId = useGameStore((state) => state.selectedBossId);
  const oxygenMission = useGameStore((state) => state.oxygenMission);
  const immuneMission = useGameStore((state) => state.immuneMission);
  const plateletMission = useGameStore((state) => state.plateletMission);
  const waveDefenseMission = useGameStore((state) => state.waveDefenseMission);
  const bossFightMission = useGameStore((state) => state.bossFightMission);

  // Active mission status for mutual exclusion with MissionResultModal
  const isOxygen = activeHeroMission === 'oxygen_courier';
  const isImmune = activeHeroMission === 'immune_patrol';
  const isPlatelet = activeHeroMission === 'platelet_rescue';
  const isWave = activeHeroMission === 'wave_defense';
  const isBoss = activeHeroMission === 'boss_fight';

  const activeMissionStatus = isBoss
    ? bossFightMission.status
    : isPlatelet
      ? plateletMission.status
      : isWave
        ? waveDefenseMission.status
        : isImmune
          ? immuneMission.status
          : isOxygen
            ? oxygenMission.status
            : 'idle';

  const isMissionEnded =
    activeMissionStatus === 'victory' || activeMissionStatus === 'timeout';

  // Dialogue & UI visibility state
  const [currentDialogue, setCurrentDialogue] =
    useState<CompanionDialogue | null>(() =>
      getCompanionDialogue('start_free_roam'),
    );
  const [isExpanded, setIsExpanded] = useState<boolean>(true);

  // Cooldown & event tracking refs
  const lastTriggerTimeRef = useRef<number>(0);
  const lastEventIdRef = useRef<CompanionEventId | null>(null);
  const autoHideTimerRef = useRef<number>(0);
  const tipIndexRef = useRef<number>(0);

  // Transition tracking refs
  const prevMissionRef = useRef<string>(activeHeroMission);
  const prevBossRef = useRef<string>(selectedBossId);
  const prevOxygenStageRef = useRef<string>(oxygenMission.stage);
  const prevImmuneStageRef = useRef<string>(immuneMission.stage);
  const prevPlateletStageRef = useRef<string>(plateletMission.stage);
  const prevWaveDefenseWaveRef = useRef<number>(waveDefenseMission.currentWave);
  const prevBossPhaseRef = useRef<string>(bossFightMission.phaseState);
  const prevHealthLowRef = useRef<boolean>(false);
  const prevVictoryRef = useRef<boolean>(false);

  const dir = LANGUAGE_META[language].dir;

  const triggerDialogue = useCallback(
    (eventId: CompanionEventId, forcePriority = false) => {
      const now = Date.now();
      const elapsed = now - lastTriggerTimeRef.current;

      // Anti-spam cooldown check (priority events like victory or storm surge bypass)
      if (!forcePriority && elapsed < COOLDOWN_MS && lastEventIdRef.current === eventId) {
        return;
      }
      if (!forcePriority && elapsed < 1600) {
        return;
      }

      lastTriggerTimeRef.current = now;
      lastEventIdRef.current = eventId;

      let dialogue: CompanionDialogue;
      if (eventId === 'idle_science_tip') {
        dialogue = getCompanionDialogue(eventId, tipIndexRef.current);
      } else {
        dialogue = getCompanionDialogue(eventId);
      }

      setCurrentDialogue(dialogue);
      setIsExpanded(true);

      // Auto-collapse after 5.5s
      if (autoHideTimerRef.current) {
        window.clearTimeout(autoHideTimerRef.current);
      }
      autoHideTimerRef.current = window.setTimeout(() => {
        setIsExpanded(false);
      }, AUTO_HIDE_MS);
    },
    [],
  );

  // Reactive Context-Aware Event Watcher
  useEffect(() => {
    if (!isGuideCompanionEnabled || activeGameMode !== 'hero_arena') {
      return;
    }

    // 1. Mission / Boss Switch Detection
    const missionChanged = prevMissionRef.current !== activeHeroMission;
    const bossChanged = prevBossRef.current !== selectedBossId;

    if (missionChanged || (activeHeroMission === 'boss_fight' && bossChanged)) {
      prevMissionRef.current = activeHeroMission;
      prevBossRef.current = selectedBossId;
      prevOxygenStageRef.current = oxygenMission.stage;
      prevImmuneStageRef.current = immuneMission.stage;
      prevPlateletStageRef.current = plateletMission.stage;
      prevWaveDefenseWaveRef.current = waveDefenseMission.currentWave;
      prevBossPhaseRef.current = bossFightMission.phaseState;
      prevHealthLowRef.current = false;
      prevVictoryRef.current = false;

      if (activeHeroMission === 'free_roam') {
        triggerDialogue('start_free_roam');
      } else if (activeHeroMission === 'oxygen_courier') {
        triggerDialogue('start_oxygen');
      } else if (activeHeroMission === 'immune_patrol') {
        triggerDialogue('start_immune');
      } else if (activeHeroMission === 'platelet_rescue') {
        triggerDialogue('start_platelet');
      } else if (activeHeroMission === 'wave_defense') {
        triggerDialogue('start_wave');
      } else if (activeHeroMission === 'boss_fight') {
        if (selectedBossId === 'coronary_plaque') {
          triggerDialogue('start_boss_plaque');
        } else if (selectedBossId === 'cytokine_storm') {
          triggerDialogue('start_boss_cytokine');
        } else {
          triggerDialogue('start_boss_thrombus');
        }
      }
      return;
    }

    // 2. Victory Trigger
    const isNowVictory = activeMissionStatus === 'victory';
    if (isNowVictory && !prevVictoryRef.current) {
      prevVictoryRef.current = true;
      triggerDialogue('victory_cheer', true);
      return;
    }

    // 3. Oxygen Mission Stage Transitions
    if (activeHeroMission === 'oxygen_courier' && oxygenMission.status === 'playing') {
      if (
        oxygenMission.stage === 'heart_valves' &&
        prevOxygenStageRef.current !== 'heart_valves'
      ) {
        prevOxygenStageRef.current = 'heart_valves';
        triggerDialogue('oxygen_valves');
        return;
      }
      if (
        oxygenMission.stage === 'organ_delivery' &&
        prevOxygenStageRef.current !== 'organ_delivery'
      ) {
        prevOxygenStageRef.current = 'organ_delivery';
        triggerDialogue('oxygen_delivery');
        return;
      }
    }

    // 4. Immune Patrol Stage Transitions
    if (activeHeroMission === 'immune_patrol' && immuneMission.status === 'playing') {
      if (
        immuneMission.stage === 'virus_wave' &&
        prevImmuneStageRef.current !== 'virus_wave'
      ) {
        prevImmuneStageRef.current = 'virus_wave';
        triggerDialogue('immune_virus_wave');
        return;
      }
    }

    // 5. Platelet Rescue Stage Transitions
    if (activeHeroMission === 'platelet_rescue' && plateletMission.status === 'playing') {
      if (
        plateletMission.stage === 'fibrin_weave' &&
        prevPlateletStageRef.current !== 'fibrin_weave'
      ) {
        prevPlateletStageRef.current = 'fibrin_weave';
        triggerDialogue('platelet_weave');
        return;
      }
    }

    // 6. Wave Defense Wave Transitions
    if (activeHeroMission === 'wave_defense' && waveDefenseMission.status === 'playing') {
      if (
        waveDefenseMission.currentWave === 3 &&
        !waveDefenseMission.isIntermission &&
        prevWaveDefenseWaveRef.current !== 3
      ) {
        prevWaveDefenseWaveRef.current = 3;
        triggerDialogue('wave_armored');
        return;
      }
    }

    // 7. Boss Fight Phase Transitions
    if (activeHeroMission === 'boss_fight' && bossFightMission.status === 'playing') {
      if (
        bossFightMission.phaseState === 'storm_surge' &&
        prevBossPhaseRef.current !== 'storm_surge'
      ) {
        prevBossPhaseRef.current = 'storm_surge';
        triggerDialogue('boss_storm_surge', true);
        return;
      }
      if (
        bossFightMission.phaseState === 'vulnerable' &&
        prevBossPhaseRef.current !== 'vulnerable'
      ) {
        prevBossPhaseRef.current = 'vulnerable';
        triggerDialogue('boss_vulnerable');
        return;
      }
      prevBossPhaseRef.current = bossFightMission.phaseState;
    }

    // 8. Low Health Critical Warning (< 40%)
    let currentHealth = 100;
    let isPlayingCheck = false;
    if (activeHeroMission === 'immune_patrol' && immuneMission.status === 'playing') {
      currentHealth = immuneMission.tissueHealth;
      isPlayingCheck = true;
    } else if (
      activeHeroMission === 'platelet_rescue' &&
      plateletMission.status === 'playing'
    ) {
      currentHealth = plateletMission.bloodVolume;
      isPlayingCheck = true;
    } else if (
      activeHeroMission === 'wave_defense' &&
      waveDefenseMission.status === 'playing'
    ) {
      currentHealth = waveDefenseMission.organHealth;
      isPlayingCheck = true;
    } else if (
      activeHeroMission === 'boss_fight' &&
      bossFightMission.status === 'playing'
    ) {
      currentHealth = bossFightMission.vesselIntegrity;
      isPlayingCheck = true;
    }

    if (isPlayingCheck && currentHealth < 40 && !prevHealthLowRef.current) {
      prevHealthLowRef.current = true;
      triggerDialogue('low_health_warning', true);
      return;
    }
    if (currentHealth >= 45) {
      prevHealthLowRef.current = false;
    }
  }, [
    activeGameMode,
    activeHeroMission,
    activeMissionStatus,
    bossFightMission.phaseState,
    bossFightMission.status,
    bossFightMission.vesselIntegrity,
    immuneMission.stage,
    immuneMission.status,
    immuneMission.tissueHealth,
    isGuideCompanionEnabled,
    oxygenMission.stage,
    oxygenMission.status,
    plateletMission.bloodVolume,
    plateletMission.stage,
    plateletMission.status,
    selectedBossId,
    triggerDialogue,
    waveDefenseMission.currentWave,
    waveDefenseMission.isIntermission,
    waveDefenseMission.organHealth,
    waveDefenseMission.status,
  ]);

  // Cleanup auto-hide timer on unmount
  useEffect(() => {
    return () => {
      if (autoHideTimerRef.current) {
        window.clearTimeout(autoHideTimerRef.current);
      }
    };
  }, []);

  // Cycle science tip on manual avatar / badge tap
  const handleTapTip = () => {
    tipIndexRef.current = (tipIndexRef.current + 1) % IDLE_SCIENCE_TIPS_COUNT;
    triggerDialogue('idle_science_tip', true);
  };

  const handleDismissBubble = (event: React.MouseEvent) => {
    event.stopPropagation();
    setIsExpanded(false);
    if (autoHideTimerRef.current) {
      window.clearTimeout(autoHideTimerRef.current);
    }
  };

  // Render guard: only in active Hero Arena when enabled and playing
  if (
    !isGuideCompanionEnabled ||
    activeGameMode !== 'hero_arena' ||
    screen !== 'playing' ||
    isMissionEnded ||
    !currentDialogue
  ) {
    return null;
  }

  const theme = BUBBLE_THEME[currentDialogue.mood];
  const lineText =
    language === 'fa' ? currentDialogue.textFa : currentDialogue.textEn;
  const tipTag =
    language === 'fa' ? currentDialogue.tipTagFa : currentDialogue.tipTagEn;

  return (
    <aside
      dir={dir}
      aria-label={t(language, 'companionAria')}
      className="pointer-events-none fixed inset-x-0 bottom-[max(0.6rem,env(safe-area-inset-bottom,0px))] z-30 flex justify-center px-3 select-none"
    >
      {isExpanded ? (
        /* Full Speech Bubble Mode (compact, responsive, non-blocking) */
        <div
          role="region"
          aria-live="polite"
          className={`pointer-events-auto relative flex max-w-[min(340px,calc(100vw-190px))] sm:max-w-[400px] items-start gap-2.5 rounded-2xl border px-3 py-2 text-xs shadow-2xl backdrop-blur-2xl transition-all duration-300 ease-out sm:px-3.5 sm:py-2.5 ${theme.borderClass} ${theme.shadowClass}`}
        >
          {/* Tappable Neutro Avatar */}
          <button
            type="button"
            onClick={handleTapTip}
            title={t(language, 'companionTapHint')}
            aria-label={`${t(language, 'companionName')} — ${t(language, 'companionTapHint')}`}
            className="group relative -mt-0.5 shrink-0 rounded-full transition-transform duration-150 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400"
          >
            <NeutroAvatar mood={currentDialogue.mood} size={36} />
            <span
              className={`absolute -top-0.5 -end-0.5 h-2 w-2 rounded-full ring-2 ring-slate-950 ${theme.glowDotClass}`}
            />
          </button>

          {/* Dialogue Text Content */}
          <div className="flex-1 min-w-0 pr-1">
            <div className="flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className={`text-[11px] font-bold truncate ${theme.accentClass}`}>
                  {t(language, 'companionName')}
                </span>
                {tipTag && (
                  <>
                    <span aria-hidden="true" className="text-slate-600 text-[10px]">
                      ·
                    </span>
                    <span className="text-[10px] font-medium text-slate-300 truncate">
                      {tipTag}
                    </span>
                  </>
                )}
              </div>

              {/* Tiny Dismiss Button */}
              <button
                type="button"
                onClick={handleDismissBubble}
                title={t(language, 'companionDismissAria')}
                aria-label={t(language, 'companionDismissAria')}
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-white/10 hover:text-white active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-1 text-[11px] font-medium leading-relaxed text-slate-100 sm:text-xs">
              {lineText}
            </p>

            {/* Tap Hint Kicker */}
            <div className="mt-1 flex items-center justify-between">
              <button
                type="button"
                onClick={handleTapTip}
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-400 hover:text-cyan-200 transition-colors"
              >
                <Sparkles className="h-2.5 w-2.5 shrink-0 text-cyan-300" aria-hidden="true" />
                <span>{t(language, 'companionTapHint')}</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Collapsed Floating Neutro Badge Mode (36px badge) */
        <button
          type="button"
          onClick={handleTapTip}
          title={t(language, 'companionTapHint')}
          aria-label={`${t(language, 'companionName')} — ${t(language, 'companionTapHint')}`}
          className="pointer-events-auto group relative flex h-10 w-10 items-center justify-center rounded-full border border-cyan-400/55 bg-slate-950/88 shadow-[0_0_18px_rgba(34,211,238,0.35)] backdrop-blur-xl transition-all duration-200 hover:scale-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
        >
          <NeutroAvatar mood={currentDialogue.mood} size={32} />
          <span className="absolute -top-0.5 -end-0.5 flex h-2.5 w-2.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-cyan-300 ring-2 ring-slate-950" />
          </span>
        </button>
      )}
    </aside>
  );
}

export default GuideCompanionBubble;
