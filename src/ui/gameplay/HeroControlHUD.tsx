import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  Anchor,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Brain,
  Check,
  ChevronDown,
  ChevronUp,
  CircleDot,
  Clock,
  Compass,
  Crosshair,
  Dna,
  Droplets,
  Flag,
  Flame,
  HeartPulse,
  Lock,
  Radar,
  Shield,
  ShieldAlert,
  Sparkles,
  Trophy,
  User,
  Wind,
  Zap,
} from 'lucide-react';
import { useGameStore } from '../../core/gameStore';
import { computeHallOfFame } from '../../gameplay/hallOfFame';
import {
  HERO_CONFIGS,
  HERO_LIST,
  type HeroType,
  heroArenaRuntimeStats,
  heroInputState,
  resetHeroInputState,
} from '../../gameplay/heroTypes';
import {
  type BossId,
  type OxygenStage,
  requestPlateletAnchorSnap,
} from '../../gameplay/missionTypes';
import { hasAffordableSkillUpgrade } from '../../gameplay/skillTree';
import { computeXpProgress } from '../../gameplay/traineeProfile';
import { LANGUAGE_META, t } from '../../i18n/translations';
import GuideCompanionBubble from './GuideCompanionBubble';
import MissionResultModal from './MissionResultModal';

const BOSS_IDS: readonly BossId[] = [
  'thrombus_clot',
  'coronary_plaque',
  'cytokine_storm',
];

const JOYSTICK_RADIUS_PX = 56; // 112px diameter outer ring
const KNOB_MAX_TRAVEL_PX = 36;
const ABILITY_RING_RADIUS = 28;
const ABILITY_RING_CIRCUMFERENCE = 2 * Math.PI * ABILITY_RING_RADIUS;

const HERO_THEME: Record<
  HeroType,
  {
    activePill: string;
    ringStroke: string;
    knobBg: string;
    knobBorder: string;
    abilityReady: string;
    abilityActive: string;
    accentText: string;
  }
> = {
  rbc: {
    activePill:
      'border-rose-400/75 bg-rose-500/25 text-rose-50 shadow-[0_0_16px_rgba(239,68,68,0.28)]',
    ringStroke: '#ef4444',
    knobBg: 'bg-rose-500/35',
    knobBorder: 'border-rose-300/80 shadow-[0_0_20px_rgba(239,68,68,0.45)]',
    abilityReady:
      'border-rose-400/80 bg-rose-500/25 text-rose-50 shadow-[0_0_28px_rgba(239,68,68,0.38)] hover:bg-rose-500/35',
    abilityActive:
      'border-amber-300 bg-rose-500/45 text-white shadow-[0_0_34px_rgba(251,191,36,0.55)]',
    accentText: 'text-rose-300',
  },
  wbc: {
    activePill:
      'border-sky-400/75 bg-sky-500/25 text-sky-50 shadow-[0_0_16px_rgba(56,189,248,0.28)]',
    ringStroke: '#38bdf8',
    knobBg: 'bg-sky-400/35',
    knobBorder: 'border-sky-300/85 shadow-[0_0_20px_rgba(56,189,248,0.48)]',
    abilityReady:
      'border-sky-400/80 bg-sky-500/25 text-sky-50 shadow-[0_0_28px_rgba(56,189,248,0.38)] hover:bg-sky-500/35',
    abilityActive:
      'border-cyan-200 bg-sky-400/45 text-white shadow-[0_0_34px_rgba(56,189,248,0.62)]',
    accentText: 'text-sky-300',
  },
  platelet: {
    activePill:
      'border-amber-400/75 bg-amber-500/25 text-amber-50 shadow-[0_0_16px_rgba(245,158,11,0.28)]',
    ringStroke: '#f59e0b',
    knobBg: 'bg-amber-400/35',
    knobBorder: 'border-amber-300/85 shadow-[0_0_20px_rgba(245,158,11,0.48)]',
    abilityReady:
      'border-amber-400/80 bg-amber-500/25 text-amber-50 shadow-[0_0_28px_rgba(245,158,11,0.38)] hover:bg-amber-500/35',
    abilityActive:
      'border-yellow-200 bg-amber-500/45 text-white shadow-[0_0_34px_rgba(251,191,36,0.6)]',
    accentText: 'text-amber-300',
  },
};

function HeroSwitchIcon({
  hero,
  className,
}: {
  hero: HeroType;
  className?: string;
}) {
  if (hero === 'rbc') {
    return <CircleDot className={className} aria-hidden="true" />;
  }
  if (hero === 'wbc') {
    return <Shield className={className} aria-hidden="true" />;
  }
  return <Sparkles className={className} aria-hidden="true" />;
}

function HeroAbilityIcon({
  hero,
  className,
}: {
  hero: HeroType;
  className?: string;
}) {
  if (hero === 'rbc') {
    return <Zap className={className} aria-hidden="true" />;
  }
  if (hero === 'wbc') {
    return <Radar className={className} aria-hidden="true" />;
  }
  return <Anchor className={className} aria-hidden="true" />;
}

function MissionStageIcon({
  stage,
  className,
}: {
  stage: OxygenStage;
  className?: string;
}) {
  if (stage === 'lungs_pickup') {
    return <Wind className={className} aria-hidden="true" />;
  }
  if (stage === 'heart_valves') {
    return <HeartPulse className={className} aria-hidden="true" />;
  }
  return <Brain className={className} aria-hidden="true" />;
}

export function HeroControlHUD() {
  const activeGameMode = useGameStore((state) => state.activeGameMode);
  const screen = useGameStore((state) => state.screen);
  const selectedHero = useGameStore((state) => state.selectedHero);
  const activeHeroMission = useGameStore((state) => state.activeHeroMission);
  const selectedBossId = useGameStore((state) => state.selectedBossId);
  const oxygenMission = useGameStore((state) => state.oxygenMission);
  const immuneMission = useGameStore((state) => state.immuneMission);
  const plateletMission = useGameStore((state) => state.plateletMission);
  const waveDefenseMission = useGameStore((state) => state.waveDefenseMission);
  const bossFightMission = useGameStore((state) => state.bossFightMission);
  const abcdeMission = useGameStore((state) => state.abcdeMission);
  const cprAedMission = useGameStore((state) => state.cprAedMission);
  const bioPoints = useGameStore((state) => state.bioPoints);
  const skillLevels = useGameStore((state) => state.skillLevels);
  const isSkillTreeOpen = useGameStore((state) => state.isSkillTreeOpen);
  const traineeProfile = useGameStore((state) => state.traineeProfile);
  const isProfileModalOpen = useGameStore((state) => state.isProfileModalOpen);
  const isHallOfFameOpen = useGameStore((state) => state.isHallOfFameOpen);
  const language = useGameStore((state) => state.language);
  const setSelectedHero = useGameStore((state) => state.setSelectedHero);
  const exitHeroArena = useGameStore((state) => state.exitHeroArena);
  const startOxygenMission = useGameStore((state) => state.startOxygenMission);
  const startImmuneMission = useGameStore((state) => state.startImmuneMission);
  const startPlateletMission = useGameStore(
    (state) => state.startPlateletMission,
  );
  const startWaveDefenseMission = useGameStore(
    (state) => state.startWaveDefenseMission,
  );
  const startBossFightMission = useGameStore(
    (state) => state.startBossFightMission,
  );
  const startAbcdeMission = useGameStore((state) => state.startAbcdeMission);
  const startCprAedMission = useGameStore((state) => state.startCprAedMission);
  const setFreeRoamMission = useGameStore((state) => state.setFreeRoamMission);
  const setSkillTreeOpen = useGameStore((state) => state.setSkillTreeOpen);
  const setProfileModalOpen = useGameStore(
    (state) => state.setProfileModalOpen,
  );
  const setHallOfFameOpen = useGameStore((state) => state.setHallOfFameOpen);

  const canUpgradeSkills = hasAffordableSkillUpgrade(bioPoints, skillLevels);
  const traineeLevel = computeXpProgress(traineeProfile.xp).level;
  const hofSummary = computeHallOfFame(traineeProfile, skillLevels, bioPoints);

  const isActive = activeGameMode === 'hero_arena' && screen === 'playing';
  const isFreeRoam = activeHeroMission === 'free_roam';
  const isOxygenMission = activeHeroMission === 'oxygen_courier';
  const isImmuneMission = activeHeroMission === 'immune_patrol';
  const isPlateletMission = activeHeroMission === 'platelet_rescue';
  const isWaveDefenseMission = activeHeroMission === 'wave_defense';
  const isBossFightMission = activeHeroMission === 'boss_fight';
  const isAbcdeMission = activeHeroMission === 'abcde';
  const isCprAedMission = activeHeroMission === 'cpr_aed';
  const isMissionPlaying =
    isOxygenMission && oxygenMission.status === 'playing';
  const isImmunePlaying =
    isImmuneMission && immuneMission.status === 'playing';
  const isPlateletPlaying =
    isPlateletMission && plateletMission.status === 'playing';
  const isWaveDefensePlaying =
    isWaveDefenseMission && waveDefenseMission.status === 'playing';
  const isBossFightPlaying =
    isBossFightMission && bossFightMission.status === 'playing';
  const isAbcdePlaying = isAbcdeMission && abcdeMission.status === 'playing';
  const isCprAedPlaying = isCprAedMission && cprAedMission.status === 'playing';
  const isMissionEnded =
    (isOxygenMission &&
      (oxygenMission.status === 'victory' || oxygenMission.status === 'timeout')) ||
    (isImmuneMission &&
      (immuneMission.status === 'victory' || immuneMission.status === 'timeout')) ||
    (isPlateletMission &&
      (plateletMission.status === 'victory' ||
        plateletMission.status === 'timeout')) ||
    (isWaveDefenseMission &&
      (waveDefenseMission.status === 'victory' ||
        waveDefenseMission.status === 'timeout')) ||
    (isBossFightMission &&
      (bossFightMission.status === 'victory' ||
        bossFightMission.status === 'timeout')) ||
    (isAbcdeMission &&
      (abcdeMission.status === 'victory' || abcdeMission.status === 'timeout')) ||
    (isCprAedMission &&
      (cprAedMission.status === 'victory' || cprAedMission.status === 'timeout'));
  const dir = LANGUAGE_META[language].dir;
  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  // Virtual thumbstick state & pointer tracking
  const joystickRef = useRef<HTMLDivElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const stickVecRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [isDraggingStick, setIsDraggingStick] = useState(false);

  // Boost / brake button press state
  const touchForwardRef = useRef<number>(0);
  const [throttleUi, setThrottleUi] = useState<number>(0);

  // Keyboard tracking refs (zero React re-renders per keypress)
  const keysHeldRef = useRef<Set<string>>(new Set());
  const touchAbilityRef = useRef<boolean>(false);

  // Sampled live HUD telemetry (updated at ~15Hz so React stays ultra-light)
  const [hudTelemetry, setHudTelemetry] = useState({
    speedMmPerSec: 22,
    cooldownRemaining: 0,
    cooldownDuration: HERO_CONFIGS.wbc.abilityCooldownSec,
    abilityActiveRatio: 0,
  });

  const syncCombinedInput = useCallback(() => {
    const keys = keysHeldRef.current;

    let keyX = 0;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) keyX -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) keyX += 1;

    let keyY = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) keyY += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) keyY -= 1;

    let keyForward = 0;
    if (keys.has('ShiftLeft') || keys.has('ShiftRight') || keys.has('KeyE')) {
      keyForward += 1;
    }
    if (keys.has('ControlLeft') || keys.has('KeyQ') || keys.has('KeyC')) {
      keyForward -= 1;
    }

    const stickX = stickVecRef.current.x;
    const stickY = stickVecRef.current.y;

    const combinedX =
      Math.abs(stickX) > 0.01 ? stickX : keyX;
    const combinedY =
      Math.abs(stickY) > 0.01 ? stickY : keyY;

    // Normalize diagonal keyboard vector so diagonals aren't faster
    const mag = Math.hypot(combinedX, combinedY);
    if (mag > 1) {
      heroInputState.moveX = combinedX / mag;
      heroInputState.moveY = combinedY / mag;
    } else {
      heroInputState.moveX = combinedX;
      heroInputState.moveY = combinedY;
    }

    heroInputState.forward =
      touchForwardRef.current !== 0 ? touchForwardRef.current : keyForward;

    heroInputState.abilityPressed =
      touchAbilityRef.current || keys.has('Space');
  }, []);

  // Poll lightweight runtime stats at ~15Hz for speed & SVG cooldown ring
  useEffect(() => {
    if (!isActive) return;

    const intervalId = window.setInterval(() => {
      setHudTelemetry((prev) => {
        const nextSpeed = heroArenaRuntimeStats.speedMmPerSec;
        const nextCd = Math.round(heroArenaRuntimeStats.cooldownRemaining * 20) / 20;
        const nextDur = heroArenaRuntimeStats.cooldownDuration;
        const nextAct = Math.round(heroArenaRuntimeStats.abilityActiveRatio * 20) / 20;
        if (
          prev.speedMmPerSec === nextSpeed &&
          prev.cooldownRemaining === nextCd &&
          prev.cooldownDuration === nextDur &&
          prev.abilityActiveRatio === nextAct
        ) {
          return prev;
        }
        return {
          speedMmPerSec: nextSpeed,
          cooldownRemaining: nextCd,
          cooldownDuration: nextDur,
          abilityActiveRatio: nextAct,
        };
      });
    }, 66);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [isActive]);

  // Desktop WASD / Arrow Keys / Space / 1-2-3 / Escape keyboard wiring
  useEffect(() => {
    if (!isActive || isMissionEnded || isSkillTreeOpen || isProfileModalOpen) {
      keysHeldRef.current.clear();
      stickVecRef.current.x = 0;
      stickVecRef.current.y = 0;
      touchForwardRef.current = 0;
      touchAbilityRef.current = false;
      resetHeroInputState();
      return;
    }

    const handledCodes = new Set([
      'KeyW',
      'KeyA',
      'KeyS',
      'KeyD',
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
      'Space',
      'ShiftLeft',
      'ShiftRight',
      'ControlLeft',
      'KeyE',
      'KeyQ',
      'KeyC',
    ]);

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (event.code === 'Escape') {
        exitHeroArena();
        return;
      }
      if (
        !isImmuneMission &&
        !isPlateletMission &&
        !isWaveDefenseMission &&
        event.code === 'Digit1'
      ) {
        setSelectedHero('rbc');
        return;
      }
      if (
        !isOxygenMission &&
        !isAbcdeMission &&
        !isCprAedMission &&
        !isPlateletMission &&
        event.code === 'Digit2'
      ) {
        setSelectedHero('wbc');
        return;
      }
      if ((isFreeRoam || isPlateletMission) && event.code === 'Digit3') {
        setSelectedHero('platelet');
        return;
      }

      if (handledCodes.has(event.code)) {
        if (
          event.code === 'Space' ||
          event.code.startsWith('Arrow')
        ) {
          event.preventDefault();
        }
        keysHeldRef.current.add(event.code);
        syncCombinedInput();
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (keysHeldRef.current.delete(event.code)) {
        syncCombinedInput();
      }
    };

    const handleWindowBlur = () => {
      keysHeldRef.current.clear();
      stickVecRef.current.x = 0;
      stickVecRef.current.y = 0;
      touchForwardRef.current = 0;
      touchAbilityRef.current = false;
      activePointerIdRef.current = null;
      setKnobOffset({ x: 0, y: 0 });
      setIsDraggingStick(false);
      setThrottleUi(0);
      resetHeroInputState();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleWindowBlur);
      keysHeldRef.current.clear();
      resetHeroInputState();
    };
  }, [
    isActive,
    isAbcdeMission,
    isCprAedMission,
    isFreeRoam,
    isImmuneMission,
    isMissionEnded,
    isOxygenMission,
    isPlateletMission,
    isWaveDefenseMission,
    isProfileModalOpen,
    isSkillTreeOpen,
    exitHeroArena,
    setSelectedHero,
    syncCombinedInput,
  ]);

  // Virtual Thumbstick pointer handlers (multi-touch safe via setPointerCapture)
  const updateJoystickFromClient = useCallback(
    (clientX: number, clientY: number) => {
      const el = joystickRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width * 0.5;
      const centerY = rect.top + rect.height * 0.5;

      let dx = clientX - centerX;
      let dy = clientY - centerY;
      const dist = Math.hypot(dx, dy);

      if (dist > KNOB_MAX_TRAVEL_PX) {
        const scale = KNOB_MAX_TRAVEL_PX / dist;
        dx *= scale;
        dy *= scale;
      }

      const normX = dx / KNOB_MAX_TRAVEL_PX;
      const normY = -dy / KNOB_MAX_TRAVEL_PX; // Dragging up -> +Y upward climb in 3D vessel

      stickVecRef.current.x = Math.abs(normX) < 0.05 ? 0 : normX;
      stickVecRef.current.y = Math.abs(normY) < 0.05 ? 0 : normY;
      setKnobOffset({ x: dx, y: dy });
      syncCombinedInput();
    },
    [syncCombinedInput],
  );

  const handleStickPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== null) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    activePointerIdRef.current = event.pointerId;
    setIsDraggingStick(true);
    updateJoystickFromClient(event.clientX, event.clientY);
  };

  const handleStickPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== event.pointerId) return;
    event.preventDefault();
    updateJoystickFromClient(event.clientX, event.clientY);
  };

  const handleStickRelease = (event: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== event.pointerId) return;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    activePointerIdRef.current = null;
    stickVecRef.current.x = 0;
    stickVecRef.current.y = 0;
    setKnobOffset({ x: 0, y: 0 });
    setIsDraggingStick(false);
    syncCombinedInput();
  };

  const handleThrottleStart = (
    value: number,
    event: React.PointerEvent<HTMLButtonElement>,
  ) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    touchForwardRef.current = value;
    setThrottleUi(value);
    syncCombinedInput();
  };

  const handleThrottleEnd = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    touchForwardRef.current = 0;
    setThrottleUi(0);
    syncCombinedInput();
  };

  const handleAbilityDown = (event: React.PointerEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    touchAbilityRef.current = true;
    syncCombinedInput();
  };

  const handleAbilityUp = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    touchAbilityRef.current = false;
    syncCombinedInput();
  };

  if (!isActive) {
    return null;
  }

  const theme = HERO_THEME[selectedHero];
  const isAbilityActive = hudTelemetry.abilityActiveRatio > 0.02;
  const isCoolingDown = hudTelemetry.cooldownRemaining > 0.05 && !isAbilityActive;
  const cooldownProgress =
    hudTelemetry.cooldownDuration > 0
      ? Math.min(
          1,
          Math.max(
            0,
            1 - hudTelemetry.cooldownRemaining / hudTelemetry.cooldownDuration,
          ),
        )
      : 1;
  const ringDashOffset = ABILITY_RING_CIRCUMFERENCE * (1 - cooldownProgress);

  const timerColorClass =
    oxygenMission.timeRemaining < 8
      ? 'text-rose-400'
      : oxygenMission.timeRemaining < 15
        ? 'text-amber-300'
        : 'text-slate-100';

  const stageProgressText =
    oxygenMission.stage === 'lungs_pickup'
      ? `${t(language, 'mission.progress.o2')} ${oxygenMission.o2Collected}/${oxygenMission.o2Target}`
      : oxygenMission.stage === 'heart_valves'
        ? `${t(language, 'mission.progress.valve')} ${oxygenMission.valvesPassed}/${oxygenMission.valvesTarget}`
        : `${t(language, 'mission.progress.delivery')} ${oxygenMission.deliveriesDone}/${oxygenMission.deliveriesTarget} · ${
            oxygenMission.deliveriesDone === 0
              ? t(language, 'mission.target.brain')
              : t(language, 'mission.target.muscles')
          }`;

  const feedbackCue =
    language === 'fa'
      ? oxygenMission.feedbackTextFa
      : oxygenMission.feedbackTextEn;

  const isNegativeCue =
    feedbackCue.includes('-2s') ||
    feedbackCue.includes('بسته') ||
    feedbackCue.includes('Closed');

  const immuneTimerColorClass =
    immuneMission.timeRemaining < 8
      ? 'text-rose-400'
      : immuneMission.timeRemaining < 15
        ? 'text-amber-300'
        : 'text-slate-100';

  const tissueHealthBarColor =
    immuneMission.tissueHealth >= 70
      ? 'bg-emerald-400'
      : immuneMission.tissueHealth >= 40
        ? 'bg-amber-400'
        : 'bg-rose-500';

  const tissueHealthTextColor =
    immuneMission.tissueHealth >= 70
      ? 'text-emerald-300'
      : immuneMission.tissueHealth >= 40
        ? 'text-amber-300'
        : 'text-rose-400';

  const immuneFeedbackCue =
    language === 'fa'
      ? immuneMission.feedbackTextFa
      : immuneMission.feedbackTextEn;

  const isImmuneWarningCue =
    immuneFeedbackCue.includes('ویروس') ||
    immuneFeedbackCue.includes('Virus') ||
    immuneFeedbackCue.includes('آسیب') ||
    immuneFeedbackCue.includes('Compromised');

  const isEngulfReadyPulse =
    (isImmunePlaying && immuneMission.hasNearbyTarget && !isCoolingDown) ||
    (isWaveDefensePlaying &&
      waveDefenseMission.hasNearbyTarget &&
      !isCoolingDown);

  const organHealthBarColor =
    waveDefenseMission.organHealth >= 70
      ? 'bg-emerald-400'
      : waveDefenseMission.organHealth >= 40
        ? 'bg-amber-400'
        : 'bg-rose-500';

  const organHealthTextColor =
    waveDefenseMission.organHealth >= 70
      ? 'text-emerald-300'
      : waveDefenseMission.organHealth >= 40
        ? 'text-amber-300'
        : 'text-rose-400';

  const waveTitleLabel =
    language === 'fa'
      ? waveDefenseMission.waveTitleFa
      : waveDefenseMission.waveTitleEn;

  const waveFeedbackCue =
    language === 'fa'
      ? waveDefenseMission.feedbackTextFa
      : waveDefenseMission.feedbackTextEn;

  const isWaveCapsuleOrClearCue =
    waveFeedbackCue.includes('کپسول') ||
    waveFeedbackCue.includes('Capsule') ||
    waveFeedbackCue.includes('پاکسازی شد') ||
    waveFeedbackCue.includes('Cleared');

  const isWaveDamageCue =
    waveFeedbackCue.includes('آسیب') ||
    waveFeedbackCue.includes('Breach') ||
    waveFeedbackCue.includes('کم');

  const plateletTimerColorClass =
    plateletMission.timeRemaining < 8
      ? 'text-rose-400'
      : plateletMission.timeRemaining < 15
        ? 'text-amber-300'
        : 'text-slate-100';

  const bloodVolBarColor =
    plateletMission.bloodVolume < 40 ? 'bg-amber-400' : 'bg-rose-500';

  const bloodVolTextColor =
    plateletMission.bloodVolume < 40 ? 'text-amber-300' : 'text-rose-300';

  const plateletFeedbackCue =
    language === 'fa'
      ? plateletMission.feedbackTextFa
      : plateletMission.feedbackTextEn;

  const isPlateletWarningCue =
    plateletFeedbackCue.includes('بحرانی') ||
    plateletFeedbackCue.includes('Critical') ||
    plateletFeedbackCue.includes('تمام') ||
    plateletFeedbackCue.includes('Expired');

  const isFibrinSealReadyPulse =
    isPlateletPlaying &&
    plateletMission.stage === 'fibrin_weave' &&
    plateletMission.inAnchorRange &&
    !isCoolingDown;

  const isBossActionReadyPulse =
    isBossFightPlaying &&
    bossFightMission.hasActionTarget &&
    !isCoolingDown;

  const bossActionPrompt =
    language === 'fa'
      ? bossFightMission.actionPromptFa
      : bossFightMission.actionPromptEn;

  const bossMechanismHint =
    language === 'fa'
      ? bossFightMission.mechanismHintFa
      : bossFightMission.mechanismHintEn;

  const bossFeedbackCue =
    language === 'fa'
      ? bossFightMission.feedbackTextFa
      : bossFightMission.feedbackTextEn;

  const bossTimerColorClass =
    bossFightMission.timeRemaining < 10
      ? 'text-rose-400'
      : bossFightMission.timeRemaining < 20
        ? 'text-amber-300'
        : 'text-slate-100';

  const bossIntegrityColorClass =
    bossFightMission.vesselIntegrity >= 70
      ? 'text-emerald-300'
      : bossFightMission.vesselIntegrity >= 40
        ? 'text-amber-300'
        : 'text-rose-400';

  const bossShieldLabel =
    bossFightMission.phaseState === 'vulnerable'
      ? t(language, 'mission.boss.phase.vulnerable')
      : bossFightMission.bossId === 'coronary_plaque'
        ? t(language, 'mission.boss.shield.plaque')
        : bossFightMission.bossId === 'cytokine_storm'
          ? t(language, 'mission.boss.shield.storm')
          : t(language, 'mission.boss.shield.fibrin');

  const bossShieldBarColor =
    bossFightMission.phaseState === 'vulnerable'
      ? 'bg-emerald-400'
      : bossFightMission.phaseState === 'storm_surge'
        ? 'bg-violet-400'
        : bossFightMission.bossId === 'coronary_plaque'
          ? 'bg-amber-400'
          : 'bg-cyan-400';

  const isBossWarningCue =
    bossFeedbackCue.includes('هشدار') ||
    bossFeedbackCue.includes('پارگی') ||
    bossFeedbackCue.includes('طوفان') ||
    bossFeedbackCue.includes('محافظت') ||
    bossFeedbackCue.includes('Surge') ||
    bossFeedbackCue.includes('Rupture') ||
    bossFeedbackCue.includes('Blocked');

  const abcdeTimerColorClass =
    abcdeMission.timeRemaining < 10
      ? 'text-rose-400'
      : abcdeMission.timeRemaining < 20
        ? 'text-amber-300'
        : 'text-slate-100';

  const abcdeO2BarColor =
    abcdeMission.brainOxygenation >= 65
      ? 'bg-emerald-400'
      : abcdeMission.brainOxygenation >= 35
        ? 'bg-amber-400'
        : 'bg-rose-500';

  const abcdeO2TextColor =
    abcdeMission.brainOxygenation >= 65
      ? 'text-emerald-300'
      : abcdeMission.brainOxygenation >= 35
        ? 'text-amber-300'
        : 'text-rose-400';

  const abcdeFeedbackCue =
    language === 'fa'
      ? abcdeMission.feedbackTextFa
      : abcdeMission.feedbackTextEn;

  const isAbcdeWarningCue =
    abcdeFeedbackCue.includes('عبور') ||
    abcdeFeedbackCue.includes('هیپوکسی') ||
    abcdeFeedbackCue.includes('تمام') ||
    abcdeFeedbackCue.includes('Steer') ||
    abcdeFeedbackCue.includes('hypoxia') ||
    abcdeFeedbackCue.includes('Expired');

  return (
    <div
      dir={dir}
      className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between select-none"
    >
      {/* Top Bar + Optional Ultra-Slim Mission Strip */}
      <div className="pointer-events-none flex w-full flex-col items-center gap-1.5 px-[max(0.75rem,env(safe-area-inset-left,0px))] pt-[max(0.65rem,env(safe-area-inset-top,0px))] sm:px-5 sm:pt-4">
        {/* Top Slim Bar: Exit + Mission Mode Switcher + 3-Hero Switcher + Velocity */}
        <header className="pointer-events-none flex w-full items-center justify-between gap-2">
          {/* Back to Simulator Button */}
          <button
            type="button"
            onClick={exitHeroArena}
            aria-label={t(language, 'heroArena.exitAria')}
            className="pointer-events-auto inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/15 bg-[#120710]/85 px-3 text-xs font-bold text-slate-100 shadow-lg transition-all duration-150 hover:border-rose-400/55 hover:bg-[#1f0b18]/90 hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            <BackIcon className="h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
            <span>{t(language, 'heroArena.exit')}</span>
          </button>

          {/* Center Cluster: Mode/Mission Pill Strip + Desktop Hero Switcher */}
          <div className="pointer-events-none flex min-w-0 flex-1 items-center justify-center gap-2">
            {/* Horizontally Scrollable 3-Tab Mission Switcher (Free Roam | Oxygen Courier | Immune Patrol) */}
            <div
              role="radiogroup"
              aria-label={t(language, 'mission.modeSwitcherAria')}
              className="no-scrollbar pointer-events-auto inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl border border-white/15 bg-[#120710]/85 p-1 shadow-xl [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            >
              <button
                type="button"
                role="radio"
                aria-checked={isFreeRoam}
                onClick={setFreeRoamMission}
                className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-1 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400 sm:px-3 ${
                  isFreeRoam
                    ? 'border-cyan-400/70 bg-cyan-500/20 text-cyan-50 shadow-[0_0_14px_rgba(34,211,238,0.25)]'
                    : 'border-transparent text-slate-300 hover:bg-white/[0.07] hover:text-white'
                }`}
              >
                <Compass
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isFreeRoam ? 'text-cyan-300' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span>{t(language, 'mission.freeRoam')}</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={isOxygenMission}
                onClick={() => {
                  if (!isMissionPlaying) {
                    startOxygenMission();
                  }
                }}
                className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-1 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-rose-400 sm:px-3 ${
                  isOxygenMission
                    ? 'border-rose-400/75 bg-rose-500/25 text-rose-50 shadow-[0_0_16px_rgba(244,63,94,0.3)]'
                    : 'border-transparent text-slate-300 hover:bg-white/[0.07] hover:text-white'
                }`}
              >
                <Flag
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isOxygenMission ? 'text-rose-300' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span>{t(language, 'mission.oxygenCourier')}</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={isImmuneMission}
                onClick={() => {
                  if (!isImmunePlaying) {
                    startImmuneMission();
                  }
                }}
                className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-1 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-400 sm:px-3 ${
                  isImmuneMission
                    ? 'border-sky-400/75 bg-sky-500/25 text-sky-50 shadow-[0_0_16px_rgba(56,189,248,0.3)]'
                    : 'border-transparent text-slate-300 hover:bg-white/[0.07] hover:text-white'
                }`}
              >
                <Shield
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isImmuneMission ? 'text-sky-300' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span>{t(language, 'mission.immunePatrol')}</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={isPlateletMission}
                onClick={() => {
                  if (!isPlateletPlaying) {
                    startPlateletMission();
                  }
                }}
                className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-1 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-400 sm:px-3 ${
                  isPlateletMission
                    ? 'border-amber-400/75 bg-amber-500/25 text-amber-50 shadow-[0_0_16px_rgba(245,158,11,0.32)]'
                    : 'border-transparent text-slate-300 hover:bg-white/[0.07] hover:text-white'
                }`}
              >
                <Sparkles
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isPlateletMission ? 'text-amber-300' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span>{t(language, 'mission.plateletRescueShort')}</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={isWaveDefenseMission}
                onClick={() => {
                  if (!isWaveDefensePlaying) {
                    startWaveDefenseMission();
                  }
                }}
                className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-1 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-400 sm:px-3 ${
                  isWaveDefenseMission
                    ? 'border-emerald-400/75 bg-emerald-500/25 text-emerald-50 shadow-[0_0_16px_rgba(16,185,129,0.32)]'
                    : 'border-transparent text-slate-300 hover:bg-white/[0.07] hover:text-white'
                }`}
              >
                <Radar
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isWaveDefenseMission ? 'text-emerald-300' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span>{t(language, 'mission.waveDefense')}</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={isBossFightMission}
                onClick={() => {
                  if (!isBossFightPlaying) {
                    startBossFightMission();
                  }
                }}
                className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-1 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-rose-400 sm:px-3 ${
                  isBossFightMission
                    ? 'border-rose-400/75 bg-rose-500/25 text-rose-50 shadow-[0_0_16px_rgba(244,63,94,0.35)]'
                    : 'border-transparent text-slate-300 hover:bg-white/[0.07] hover:text-white'
                }`}
              >
                <Flame
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isBossFightMission ? 'text-rose-300' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span>{t(language, 'mission.bossFight')}</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={isAbcdeMission}
                onClick={() => {
                  if (!isAbcdePlaying) {
                    startAbcdeMission();
                  }
                }}
                className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-1 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400 sm:px-3 ${
                  isAbcdeMission
                    ? 'border-cyan-400/75 bg-cyan-500/25 text-cyan-50 shadow-[0_0_16px_rgba(34,211,238,0.32)]'
                    : 'border-transparent text-slate-300 hover:bg-white/[0.07] hover:text-white'
                }`}
              >
                <HeartPulse
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isAbcdeMission ? 'text-cyan-300' : 'text-slate-400'
                  }`}
                  aria-hidden="true"
                />
                <span>{t(language, 'mission.abcde')}</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={isCprAedMission}
                onClick={() => {
                  if (!isCprAedPlaying) startCprAedMission();
                }}
                className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-1 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-rose-400 sm:px-3 ${
                  isCprAedMission
                    ? 'border-rose-400/75 bg-rose-500/25 text-rose-50 shadow-[0_0_16px_rgba(244,63,94,0.32)]'
                    : 'border-transparent text-slate-300 hover:bg-white/[0.07] hover:text-white'
                }`}
              >
                <HeartPulse className="h-3.5 w-3.5 shrink-0 text-rose-300" aria-hidden="true" />
                <span>{t(language, 'mission.cprAed')}</span>
              </button>
            </div>

            {/* Compact 3-Hero Instant Switcher Pills (lg+ inline; locked per active mission) */}
            <div
              role="radiogroup"
              aria-label={t(language, 'heroArena.switcherAria')}
              className="pointer-events-auto hidden max-w-full shrink-0 items-center gap-1 overflow-x-auto rounded-2xl border border-white/15 bg-[#120710]/85 p-1 shadow-xl lg:inline-flex"
            >
              {HERO_LIST.map((hero) => {
                const isSelected = selectedHero === hero.id;
                const isLockedOut =
                  (isOxygenMission && hero.id !== 'rbc') ||
                  (isAbcdeMission && hero.id !== 'rbc') ||
                  (isCprAedMission && hero.id !== 'rbc') ||
                  (isImmuneMission && hero.id !== 'wbc') ||
                  (isWaveDefenseMission && hero.id !== 'wbc') ||
                  (isPlateletMission && hero.id !== 'platelet');
                const lockHint = isPlateletMission
                  ? t(language, 'mission.platelet.lockedHeroHint')
                  : isWaveDefenseMission
                    ? t(language, 'mission.wave.lockedHeroHint')
                    : isImmuneMission
                      ? t(language, 'mission.immune.lockedHeroHint')
                      : isAbcdeMission
                        ? t(language, 'mission.abcde.lockedHeroHint')
                        : isCprAedMission
                          ? t(language, 'mission.cprAed.lockedHeroHint')
                        : t(language, 'mission.lockedHeroHint');
                const itemTheme = HERO_THEME[hero.id];
                return (
                  <button
                    key={hero.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={isLockedOut}
                    title={isLockedOut ? lockHint : undefined}
                    onClick={() => {
                      if (!isLockedOut) setSelectedHero(hero.id);
                    }}
                    className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-1 text-xs font-bold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400 xl:px-3 ${
                      isLockedOut
                        ? 'cursor-not-allowed border-transparent text-slate-500 opacity-45'
                        : isSelected
                          ? `${itemTheme.activePill} active:scale-95`
                          : 'border-transparent text-slate-300 hover:bg-white/[0.07] hover:text-white active:scale-95'
                    }`}
                  >
                    {isLockedOut ? (
                      <Lock className="h-3 w-3 shrink-0 text-slate-500" aria-hidden="true" />
                    ) : (
                      <HeroSwitchIcon
                        hero={hero.id}
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isSelected ? itemTheme.accentText : 'text-slate-400'
                        }`}
                      />
                    )}
                    <span>{t(language, `heroArena.hero.${hero.id}.short`)}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Skills & Bio Points Button + Speed & Active Role Readout */}
          <div className="pointer-events-none flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setProfileModalOpen(true)}
              title={t(language, 'profileTitle')}
              aria-label={t(language, 'profileOpenAria')}
              aria-haspopup="dialog"
              aria-expanded={isProfileModalOpen}
              className="pointer-events-auto inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-violet-400/45 bg-[#120710]/85 px-2.5 text-xs font-bold text-violet-100 shadow-lg transition-all duration-150 hover:border-violet-300/75 hover:bg-violet-950/75 hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
            >
              <User
                className="h-3.5 w-3.5 shrink-0 text-violet-300"
                aria-hidden="true"
              />
              <span
                dir="ltr"
                className="font-mono text-[11px] font-extrabold tabular-nums text-violet-200"
              >
                {t(language, 'levelShort')} {traineeLevel}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSkillTreeOpen(true)}
              title={t(language, 'skillTreeTitle')}
              aria-label={t(language, 'skillTreeOpenAria')}
              aria-haspopup="dialog"
              aria-expanded={isSkillTreeOpen}
              className={`pointer-events-auto relative inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 text-xs font-bold shadow-lg transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 sm:px-3 ${
                canUpgradeSkills
                  ? 'border-emerald-400/65 bg-emerald-950/75 text-emerald-50 shadow-[0_0_18px_rgba(16,185,129,0.28)] hover:border-emerald-300 hover:bg-emerald-900/80'
                  : 'border-white/15 bg-[#120710]/85 text-slate-100 hover:border-cyan-400/50 hover:text-white'
              }`}
            >
              <Dna
                className={`h-3.5 w-3.5 shrink-0 ${
                  canUpgradeSkills ? 'text-emerald-300' : 'text-cyan-300'
                }`}
                aria-hidden="true"
              />
              <span className="hidden sm:inline">
                {t(language, 'skillsBtnShort')}
              </span>
              <span
                dir="ltr"
                className="rounded-md bg-black/35 px-1.5 py-0.5 font-mono text-[11px] font-extrabold tabular-nums text-amber-200"
              >
                {bioPoints} {t(language, 'bpUnit')}
              </span>
              {canUpgradeSkills && (
                <span
                  aria-hidden="true"
                  className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]"
                />
              )}
            </button>

            {/* Phase 70: Hall of Fame & Medals Compact Trophy Pill */}
            <button
              type="button"
              onClick={() => setHallOfFameOpen(true)}
              title={t(language, 'hallOfFameTitle')}
              aria-label={t(language, 'hallOfFameTitle')}
              aria-haspopup="dialog"
              aria-expanded={isHallOfFameOpen}
              className="pointer-events-auto inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-amber-400/45 bg-[#120710]/85 px-2.5 text-xs font-bold text-amber-100 shadow-lg transition-all duration-150 hover:border-amber-300/75 hover:bg-amber-950/75 hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            >
              <Trophy
                className="h-3.5 w-3.5 shrink-0 text-amber-300"
                aria-hidden="true"
              />
              <span
                dir="ltr"
                className="font-mono text-[11px] font-extrabold tabular-nums text-amber-200"
              >
                {hofSummary.unlockedCount}/8
              </span>
            </button>

            <div className="pointer-events-auto hidden shrink-0 items-center gap-2 rounded-xl border border-white/15 bg-[#120710]/85 px-3 py-2 text-xs shadow-lg xl:flex">
              <span className={`font-semibold whitespace-nowrap ${theme.accentText}`}>
                {t(language, `heroArena.hero.${selectedHero}.role`)}
              </span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span
                dir="ltr"
                className="font-mono text-xs font-bold tabular-nums text-slate-100 whitespace-nowrap"
              >
                {hudTelemetry.speedMmPerSec} {t(language, 'heroArena.speedUnit')}
              </span>
            </div>
          </div>
        </header>

        {/* Mobile/Tablet 3-Hero Switcher Row (Free Roam only on < lg screens) */}
        {isFreeRoam && (
          <div className="pointer-events-none flex w-full justify-center lg:hidden">
            <div
              role="radiogroup"
              aria-label={t(language, 'heroArena.switcherAria')}
              className="no-scrollbar pointer-events-auto inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-2xl border border-white/15 bg-[#120710]/85 p-1 shadow-xl [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            >
              {HERO_LIST.map((hero) => {
                const isSelected = selectedHero === hero.id;
                const itemTheme = HERO_THEME[hero.id];
                return (
                  <button
                    key={hero.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedHero(hero.id)}
                    className={`inline-flex min-h-[32px] shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border px-2.5 py-1 text-[11px] font-bold transition-all duration-150 active:scale-95 ${
                      isSelected
                        ? itemTheme.activePill
                        : 'border-transparent text-slate-300 hover:bg-white/[0.07] hover:text-white'
                    }`}
                  >
                    <HeroSwitchIcon
                      hero={hero.id}
                      className={`h-3.5 w-3.5 shrink-0 ${
                        isSelected ? itemTheme.accentText : 'text-slate-400'
                      }`}
                    />
                    <span>{t(language, `heroArena.hero.${hero.id}.short`)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Phase 62: ONE Ultra-Slim Translucent Mission Objective Strip (never blocks center 3D tunnel) */}
        {isMissionPlaying && (
          <div className="pointer-events-none flex w-full flex-col items-center gap-1.5">
            <div className="pointer-events-auto inline-flex max-w-[96vw] items-center gap-2 rounded-xl border border-white/10 bg-slate-950/75 px-3 py-1.5 text-xs shadow-lg backdrop-blur-xl sm:gap-3 sm:px-4">
              {/* Countdown Timer */}
              <div className="inline-flex shrink-0 items-center gap-1">
                <Clock
                  className={`h-3.5 w-3.5 shrink-0 ${timerColorClass}`}
                  aria-hidden="true"
                />
                <span
                  dir="ltr"
                  className={`font-mono text-xs font-extrabold tabular-nums whitespace-nowrap ${timerColorClass}`}
                >
                  {oxygenMission.timeRemaining.toFixed(1)}s
                </span>
              </div>

              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>

              {/* Current Stage Icon & Label */}
              <div className="inline-flex min-w-0 items-center gap-1.5">
                <MissionStageIcon
                  stage={oxygenMission.stage}
                  className={`h-3.5 w-3.5 shrink-0 ${
                    oxygenMission.stage === 'lungs_pickup'
                      ? 'text-sky-300'
                      : oxygenMission.stage === 'heart_valves'
                        ? 'text-rose-300'
                        : 'text-emerald-300'
                  }`}
                />
                <span className="truncate font-semibold text-slate-100">
                  {t(language, `mission.stage.${oxygenMission.stage}`)}
                </span>
              </div>

              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>

              {/* Stage Progress Counter */}
              <span className="shrink-0 font-mono text-xs font-bold tabular-nums text-cyan-200 whitespace-nowrap">
                {stageProgressText}
              </span>

              {/* Live Score (sm+) */}
              <span
                aria-hidden="true"
                className="hidden text-slate-600 sm:inline"
              >
                ·
              </span>
              <span
                dir="ltr"
                className="hidden shrink-0 font-mono text-xs font-bold tabular-nums text-amber-200 whitespace-nowrap sm:inline"
              >
                {oxygenMission.score}
              </span>
            </div>

            {/* Tiny Transient Center-Top Feedback Cue (+O₂!, +3s!, Brain Delivered!) */}
            {feedbackCue.length > 0 && (
              <div
                aria-live="polite"
                className={`pointer-events-none inline-flex items-center rounded-lg border px-2.5 py-0.5 text-[11px] font-bold shadow-md ${
                  isNegativeCue
                    ? 'border-rose-400/50 bg-rose-950/85 text-rose-100'
                    : 'border-cyan-400/45 bg-slate-950/80 text-cyan-100'
                }`}
              >
                <span>{feedbackCue}</span>
              </div>
            )}
          </div>
        )}

        {/* Phase 63: ONE Ultra-Slim Translucent Immune Patrol Objective Bar */}
        {isImmunePlaying && (
          <div className="pointer-events-none flex w-full flex-col items-center gap-1.5">
            <div className="pointer-events-auto inline-flex max-w-[96vw] items-center gap-2 rounded-xl border border-white/12 bg-slate-950/82 px-2.5 py-1.5 text-xs shadow-lg sm:gap-3 sm:px-4">
              {/* Countdown Timer */}
              <div className="inline-flex shrink-0 items-center gap-1">
                <Clock
                  className={`h-3.5 w-3.5 shrink-0 ${immuneTimerColorClass}`}
                  aria-hidden="true"
                />
                <span
                  dir="ltr"
                  className={`font-mono text-xs font-extrabold tabular-nums whitespace-nowrap ${immuneTimerColorClass}`}
                >
                  {immuneMission.timeRemaining.toFixed(1)}s
                </span>
              </div>

              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>

              {/* Tissue Health % Bar */}
              <div
                title={t(language, 'mission.immune.tissueHealth')}
                className="inline-flex shrink-0 items-center gap-1.5"
              >
                <Activity
                  className={`h-3.5 w-3.5 shrink-0 ${tissueHealthTextColor}`}
                  aria-hidden="true"
                />
                <span className="hidden text-[11px] font-semibold text-slate-300 md:inline">
                  {t(language, 'mission.immune.tissueHealth')}
                </span>
                <div className="h-1.5 w-11 overflow-hidden rounded-full bg-slate-800 sm:w-16">
                  <div
                    style={{ width: `${Math.max(0, Math.min(100, immuneMission.tissueHealth))}%` }}
                    className={`h-full rounded-full transition-[width] duration-150 ${tissueHealthBarColor}`}
                  />
                </div>
                <span
                  dir="ltr"
                  className={`font-mono text-[11px] font-extrabold tabular-nums whitespace-nowrap ${tissueHealthTextColor}`}
                >
                  {immuneMission.tissueHealth}%
                </span>
              </div>

              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>

              {/* Eliminated Counter (e.g. 3/8) + Wave Label */}
              <div className="inline-flex min-w-0 items-center gap-1.5">
                <Crosshair
                  className={`h-3.5 w-3.5 shrink-0 ${
                    immuneMission.stage === 'bacteria_wave'
                      ? 'text-lime-400'
                      : 'text-fuchsia-400'
                  }`}
                  aria-hidden="true"
                />
                <span className="hidden truncate text-[11px] font-semibold text-slate-200 sm:inline">
                  {t(language, `mission.immune.stage.${immuneMission.stage}`)}
                </span>
                <span
                  dir="ltr"
                  className="shrink-0 font-mono text-xs font-extrabold tabular-nums text-cyan-200 whitespace-nowrap"
                >
                  {immuneMission.eliminated}/{immuneMission.targetTotal}
                </span>
              </div>

              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>

              {/* Tiny Rotating Chemotaxis Radar Compass Arrow */}
              <div
                title={t(language, 'mission.immune.chemotaxis')}
                aria-label={t(language, 'mission.immune.chemotaxis')}
                className="inline-flex shrink-0 items-center gap-1.5"
              >
                <div
                  className={`relative flex h-6 w-6 items-center justify-center rounded-full border transition-colors duration-150 ${
                    immuneMission.hasNearbyTarget
                      ? 'border-emerald-400/90 bg-emerald-500/25 shadow-[0_0_12px_rgba(16,185,129,0.55)]'
                      : 'border-sky-400/55 bg-sky-500/15'
                  }`}
                >
                  <ArrowUp
                    aria-hidden="true"
                    style={{
                      transform: `rotate(${immuneMission.radarAngleRad}rad)`,
                    }}
                    className={`h-3.5 w-3.5 transition-transform duration-75 ${
                      immuneMission.hasNearbyTarget
                        ? 'text-emerald-300'
                        : 'text-amber-300'
                    }`}
                  />
                </div>
                <span className="hidden text-[11px] font-semibold text-sky-200 lg:inline">
                  {t(language, 'mission.immune.chemotaxis')}
                </span>
              </div>

              {/* Live Score & Combo (sm+) */}
              <span
                aria-hidden="true"
                className="hidden text-slate-600 sm:inline"
              >
                ·
              </span>
              <span
                dir="ltr"
                className="hidden shrink-0 font-mono text-xs font-bold tabular-nums text-amber-200 whitespace-nowrap sm:inline"
              >
                {immuneMission.score}
                {immuneMission.combo > 1 ? ` ×${immuneMission.combo}` : ''}
              </span>
            </div>

            {/* Tiny Transient Feedback Cue (Phagocytosis! / Virus Wave Incoming!) */}
            {immuneFeedbackCue.length > 0 && (
              <div
                aria-live="polite"
                className={`pointer-events-none inline-flex items-center rounded-lg border px-2.5 py-0.5 text-[11px] font-bold shadow-md ${
                  isImmuneWarningCue
                    ? 'border-fuchsia-400/55 bg-fuchsia-950/85 text-fuchsia-100'
                    : 'border-emerald-400/50 bg-slate-950/85 text-emerald-100'
                }`}
              >
                <span>{immuneFeedbackCue}</span>
              </div>
            )}
          </div>
        )}

        {/* Phase 64: ONE Ultra-Slim Translucent Platelet Rescue Objective Strip */}
        {isPlateletPlaying && (
          <div className="pointer-events-none flex w-full flex-col items-center gap-1.5">
            <div className="pointer-events-auto inline-flex max-w-[96vw] items-center gap-2 rounded-xl border border-white/12 bg-slate-950/82 px-2.5 py-1.5 text-xs shadow-lg sm:gap-3 sm:px-4">
              {/* Countdown Timer */}
              <div className="inline-flex shrink-0 items-center gap-1">
                <Clock
                  className={`h-3.5 w-3.5 shrink-0 ${plateletTimerColorClass}`}
                  aria-hidden="true"
                />
                <span
                  dir="ltr"
                  className={`font-mono text-xs font-extrabold tabular-nums whitespace-nowrap ${plateletTimerColorClass}`}
                >
                  {plateletMission.timeRemaining.toFixed(1)}s
                </span>
              </div>

              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>

              {/* Blood Volume % Bar (crimson -> amber when < 40%) */}
              <div
                title={t(language, 'mission.platelet.bloodVolume')}
                className="inline-flex shrink-0 items-center gap-1.5"
              >
                <Droplets
                  className={`h-3.5 w-3.5 shrink-0 ${bloodVolTextColor}`}
                  aria-hidden="true"
                />
                <span className="hidden text-[11px] font-semibold text-slate-300 md:inline">
                  {t(language, 'mission.platelet.bloodVolume')}
                </span>
                <div className="h-1.5 w-11 overflow-hidden rounded-full bg-slate-800 sm:w-16">
                  <div
                    style={{
                      width: `${Math.max(0, Math.min(100, plateletMission.bloodVolume))}%`,
                    }}
                    className={`h-full rounded-full transition-[width,background-color] duration-150 ${bloodVolBarColor}`}
                  />
                </div>
                <span
                  dir="ltr"
                  className={`font-mono text-[11px] font-extrabold tabular-nums whitespace-nowrap ${bloodVolTextColor}`}
                >
                  {plateletMission.bloodVolume}%
                </span>
              </div>

              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>

              {/* Stage Progress: Breach Distance (Stage 1) OR Fibrin 3/6 + 6 Interactive Golden Segment Dots (Stage 2) */}
              {plateletMission.stage === 'rush_to_breach' ? (
                <div className="inline-flex min-w-0 items-center gap-1.5">
                  <Sparkles
                    className="h-3.5 w-3.5 shrink-0 text-amber-300"
                    aria-hidden="true"
                  />
                  <span className="truncate text-[11px] font-semibold text-slate-200">
                    {t(language, 'mission.platelet.distance')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-xs font-extrabold tabular-nums text-amber-200 whitespace-nowrap"
                  >
                    {plateletMission.distanceToBreach}m
                  </span>
                </div>
              ) : (
                <div className="inline-flex shrink-0 items-center gap-1.5">
                  <Anchor
                    className="h-3.5 w-3.5 shrink-0 text-amber-300"
                    aria-hidden="true"
                  />
                  <span className="text-[11px] font-semibold text-amber-100 whitespace-nowrap">
                    {t(language, 'mission.platelet.fibrin')}
                  </span>
                  <span
                    dir="ltr"
                    className="font-mono text-xs font-extrabold tabular-nums text-amber-300 whitespace-nowrap"
                  >
                    {plateletMission.strandsConnected}/{plateletMission.strandsTarget}
                  </span>

                  {/* 6 Tiny Golden Segment Dots + Fast Touch-Puzzle Assist Button on Active Node */}
                  <div
                    dir="ltr"
                    className="inline-flex items-center gap-1 ps-0.5"
                  >
                    {Array.from(
                      { length: plateletMission.strandsTarget },
                      (_, idx) => {
                        const isSealed = idx < plateletMission.strandsConnected;
                        const isActiveNode =
                          !isSealed && idx === plateletMission.activeNodeIndex;
                        if (isActiveNode) {
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => requestPlateletAnchorSnap()}
                              aria-label={`${t(language, 'mission.platelet.tapNodeAria')} ${idx + 1}`}
                              title={t(language, 'mission.platelet.sealPrompt')}
                              className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full border border-cyan-300 bg-amber-400/35 px-1 font-mono text-[10px] font-extrabold text-amber-50 shadow-[0_0_12px_rgba(251,191,36,0.7)] transition-transform duration-100 hover:bg-amber-400/55 active:scale-90"
                            >
                              {idx + 1}
                            </button>
                          );
                        }
                        return (
                          <span
                            key={idx}
                            aria-hidden="true"
                            className={`h-2 w-2 rounded-full border transition-all duration-150 ${
                              isSealed
                                ? 'border-amber-200 bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.75)]'
                                : 'border-amber-400/25 bg-slate-700'
                            }`}
                          />
                        );
                      },
                    )}
                  </div>
                </div>
              )}

              {/* Live Score (sm+) */}
              <span
                aria-hidden="true"
                className="hidden text-slate-600 sm:inline"
              >
                ·
              </span>
              <span
                dir="ltr"
                className="hidden shrink-0 font-mono text-xs font-bold tabular-nums text-amber-200 whitespace-nowrap sm:inline"
              >
                {plateletMission.score}
              </span>
            </div>

            {/* Tiny Transient Feedback Cue (Breach Reached! / Fibrin Strand Sealed! / Hemorrhage Sealed!) */}
            {plateletFeedbackCue.length > 0 && (
              <div
                aria-live="polite"
                className={`pointer-events-none inline-flex items-center rounded-lg border px-2.5 py-0.5 text-[11px] font-bold shadow-md ${
                  isPlateletWarningCue
                    ? 'border-rose-400/55 bg-rose-950/85 text-rose-100'
                    : 'border-amber-400/50 bg-slate-950/85 text-amber-100'
                }`}
              >
                <span>{plateletFeedbackCue}</span>
              </div>
            )}
          </div>
        )}

        {/* Phase 67: ONE Ultra-Slim Translucent Pathogen Wave Defense Objective Bar */}
        {isWaveDefensePlaying && (
          <div className="pointer-events-none flex w-full flex-col items-center gap-1.5">
            <div className="pointer-events-auto inline-flex max-w-[96vw] items-center gap-2 rounded-xl border border-white/12 bg-slate-950/82 px-2.5 py-1.5 text-xs shadow-lg sm:gap-3 sm:px-4">
              {/* Wave Badge (Wave X/4 + short clinical wave name) */}
              <div className="inline-flex min-w-0 items-center gap-1.5">
                <Radar
                  className={`h-3.5 w-3.5 shrink-0 ${
                    waveDefenseMission.currentWave === 1
                      ? 'text-violet-300'
                      : waveDefenseMission.currentWave === 2
                        ? 'text-rose-300'
                        : waveDefenseMission.currentWave === 3
                          ? 'text-lime-300'
                          : 'text-amber-300'
                  }`}
                  aria-hidden="true"
                />
                <span
                  dir="ltr"
                  className="shrink-0 rounded-md bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[11px] font-extrabold tabular-nums text-emerald-200 whitespace-nowrap"
                >
                  {t(language, 'mission.wave.label')} {waveDefenseMission.currentWave}/
                  {waveDefenseMission.totalWaves}
                </span>
                <span className="hidden truncate text-[11px] font-semibold text-slate-200 sm:inline">
                  {waveTitleLabel}
                </span>
              </div>

              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>

              {/* Organ Health % Bar */}
              <div
                title={t(language, 'mission.wave.organHealth')}
                className="inline-flex shrink-0 items-center gap-1.5"
              >
                <Activity
                  className={`h-3.5 w-3.5 shrink-0 ${organHealthTextColor}`}
                  aria-hidden="true"
                />
                <span className="hidden text-[11px] font-semibold text-slate-300 md:inline">
                  {t(language, 'mission.wave.organHealth')}
                </span>
                <div className="h-1.5 w-11 overflow-hidden rounded-full bg-slate-800 sm:w-16">
                  <div
                    style={{
                      width: `${Math.max(0, Math.min(100, waveDefenseMission.organHealth))}%`,
                    }}
                    className={`h-full rounded-full transition-[width,background-color] duration-150 ${organHealthBarColor}`}
                  />
                </div>
                <span
                  dir="ltr"
                  className={`font-mono text-[11px] font-extrabold tabular-nums whitespace-nowrap ${organHealthTextColor}`}
                >
                  {waveDefenseMission.organHealth}%
                </span>
              </div>

              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>

              {/* Remaining Pathogens Count */}
              <div
                title={t(language, 'mission.wave.remaining')}
                className="inline-flex shrink-0 items-center gap-1"
              >
                <Crosshair
                  className="h-3.5 w-3.5 shrink-0 text-cyan-300"
                  aria-hidden="true"
                />
                <span
                  dir="ltr"
                  className="font-mono text-xs font-extrabold tabular-nums text-cyan-200 whitespace-nowrap"
                >
                  {waveDefenseMission.waveRemaining}/{waveDefenseMission.waveTotal}
                </span>
              </div>

              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>

              {/* Rotating Chemotaxis Radar Compass Arrow */}
              <div
                title={t(language, 'mission.immune.chemotaxis')}
                aria-label={t(language, 'mission.immune.chemotaxis')}
                className="inline-flex shrink-0 items-center gap-1.5"
              >
                <div
                  className={`relative flex h-6 w-6 items-center justify-center rounded-full border transition-colors duration-150 ${
                    waveDefenseMission.hasNearbyTarget
                      ? 'border-emerald-400/90 bg-emerald-500/25 shadow-[0_0_12px_rgba(16,185,129,0.55)]'
                      : 'border-sky-400/55 bg-sky-500/15'
                  }`}
                >
                  <ArrowUp
                    aria-hidden="true"
                    style={{
                      transform: `rotate(${waveDefenseMission.radarAngleRad}rad)`,
                    }}
                    className={`h-3.5 w-3.5 transition-transform duration-75 ${
                      waveDefenseMission.hasNearbyTarget
                        ? 'text-emerald-300'
                        : 'text-amber-300'
                    }`}
                  />
                </div>
              </div>

              {/* Live Score & Combo (sm+) */}
              <span
                aria-hidden="true"
                className="hidden text-slate-600 sm:inline"
              >
                ·
              </span>
              <span
                dir="ltr"
                className="hidden shrink-0 font-mono text-xs font-bold tabular-nums text-amber-200 whitespace-nowrap sm:inline"
              >
                {waveDefenseMission.score}
                {waveDefenseMission.combo > 1 ? ` ×${waveDefenseMission.combo}` : ''}
              </span>
            </div>

            {/* Intermission Breather Pill OR Transient Combat Feedback Cue */}
            {waveDefenseMission.isIntermission ? (
              <div
                role="status"
                aria-live="polite"
                className="pointer-events-none inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/55 bg-emerald-950/90 px-3 py-1 text-[11px] font-bold text-emerald-100 shadow-lg"
              >
                <Sparkles
                  className="h-3.5 w-3.5 shrink-0 text-emerald-300"
                  aria-hidden="true"
                />
                <span>{t(language, 'mission.wave.intermission')}</span>
              </div>
            ) : (
              waveFeedbackCue.length > 0 && (
                <div
                  aria-live="polite"
                  className={`pointer-events-none inline-flex items-center rounded-lg border px-2.5 py-0.5 text-[11px] font-bold shadow-md ${
                    isWaveDamageCue
                      ? 'border-rose-400/55 bg-rose-950/85 text-rose-100'
                      : isWaveCapsuleOrClearCue
                        ? 'border-amber-400/55 bg-amber-950/85 text-amber-100'
                        : 'border-emerald-400/50 bg-slate-950/85 text-emerald-100'
                  }`}
                >
                  <span>{waveFeedbackCue}</span>
                </div>
              )
            )}
          </div>
        )}

        {/* Phase 68: ONE Ultra-Slim Translucent Biological Boss Fight HUD Strip */}
        {isBossFightPlaying && (
          <div className="pointer-events-none flex w-full flex-col items-center gap-1.5">
            <div className="pointer-events-auto flex max-w-[96vw] flex-wrap items-center justify-center gap-2 rounded-xl border border-white/12 bg-slate-950/82 px-2.5 py-1.5 text-xs shadow-lg sm:gap-3 sm:px-3.5">
              {/* Tiny 3-Pill Boss Switcher */}
              <div
                role="radiogroup"
                aria-label={t(language, 'mission.bossFightTitle')}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/10 bg-black/35 p-0.5"
              >
                {BOSS_IDS.map((bossIdOption) => {
                  const isCurrentBoss = selectedBossId === bossIdOption;
                  return (
                    <button
                      key={bossIdOption}
                      type="button"
                      role="radio"
                      aria-checked={isCurrentBoss}
                      onClick={() => {
                        if (!isCurrentBoss) {
                          startBossFightMission(bossIdOption);
                        }
                      }}
                      className={`whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-bold transition-all active:scale-95 ${
                        isCurrentBoss
                          ? 'bg-rose-500/35 text-rose-50 shadow-[0_0_10px_rgba(244,63,94,0.35)]'
                          : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'
                      }`}
                    >
                      {t(language, `mission.boss.${bossIdOption}.short`)}
                    </button>
                  );
                })}
              </div>

              {/* Boss HP Bar (Crimson-Rose) */}
              <div
                title={t(language, 'mission.boss.bossHp')}
                className="inline-flex shrink-0 items-center gap-1.5"
              >
                <ShieldAlert
                  className="h-3.5 w-3.5 shrink-0 text-rose-400"
                  aria-hidden="true"
                />
                <span className="hidden text-[11px] font-semibold text-rose-200 md:inline">
                  {t(language, 'mission.boss.bossHp')}
                </span>
                <div className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-800 sm:w-20">
                  <div
                    style={{
                      width: `${Math.max(0, Math.min(100, bossFightMission.bossHp))}%`,
                    }}
                    className="h-full rounded-full bg-gradient-to-r from-rose-600 to-rose-400 transition-[width] duration-150"
                  />
                </div>
                <span
                  dir="ltr"
                  className="font-mono text-[11px] font-extrabold tabular-nums text-rose-300 whitespace-nowrap"
                >
                  {bossFightMission.bossHp}%
                </span>
              </div>

              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>

              {/* Shield / Mechanism Bar */}
              <div className="inline-flex shrink-0 items-center gap-1.5">
                <span
                  className={`text-[11px] font-bold whitespace-nowrap ${
                    bossFightMission.phaseState === 'vulnerable'
                      ? 'text-emerald-300'
                      : bossFightMission.phaseState === 'storm_surge'
                        ? 'text-violet-300'
                        : 'text-cyan-200'
                  }`}
                >
                  {bossShieldLabel}
                </span>
                <div className="h-1.5 w-12 overflow-hidden rounded-full bg-slate-800 sm:w-16">
                  <div
                    style={{
                      width: `${Math.max(0, Math.min(100, bossFightMission.phaseState === 'vulnerable' ? 100 : bossFightMission.shieldHp))}%`,
                    }}
                    className={`h-full rounded-full transition-[width,background-color] duration-150 ${bossShieldBarColor}`}
                  />
                </div>
              </div>

              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>

              {/* Vessel Integrity % */}
              <div
                title={t(language, 'mission.boss.vesselIntegrity')}
                className="inline-flex shrink-0 items-center gap-1"
              >
                <Activity
                  className={`h-3.5 w-3.5 shrink-0 ${bossIntegrityColorClass}`}
                  aria-hidden="true"
                />
                <span className="hidden text-[11px] font-semibold text-slate-300 lg:inline">
                  {t(language, 'mission.boss.vesselIntegrity')}
                </span>
                <span
                  dir="ltr"
                  className={`font-mono text-[11px] font-extrabold tabular-nums whitespace-nowrap ${bossIntegrityColorClass}`}
                >
                  {bossFightMission.vesselIntegrity}%
                </span>
              </div>

              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>

              {/* Timer */}
              <div className="inline-flex shrink-0 items-center gap-1">
                <Clock
                  className={`h-3.5 w-3.5 shrink-0 ${bossTimerColorClass}`}
                  aria-hidden="true"
                />
                <span
                  dir="ltr"
                  className={`font-mono text-xs font-extrabold tabular-nums whitespace-nowrap ${bossTimerColorClass}`}
                >
                  {bossFightMission.timeRemaining.toFixed(1)}s
                </span>
              </div>
            </div>

            {/* Live 1-line Physiological Mechanism Hint */}
            <div className="pointer-events-none flex flex-wrap items-center justify-center gap-1.5">
              <div className="inline-flex items-center rounded-lg border border-cyan-400/30 bg-slate-950/80 px-3 py-0.5 text-[11px] font-semibold text-cyan-100 shadow-md">
                <span>{bossMechanismHint}</span>
              </div>
              {bossFeedbackCue.length > 0 && (
                <div
                  aria-live="polite"
                  className={`inline-flex items-center rounded-lg border px-2.5 py-0.5 text-[11px] font-bold shadow-md ${
                    isBossWarningCue
                      ? 'border-rose-400/55 bg-rose-950/90 text-rose-100'
                      : 'border-emerald-400/55 bg-emerald-950/90 text-emerald-100'
                  }`}
                >
                  <span>{bossFeedbackCue}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Phase 72: ONE Ultra-Slim Translucent 60-Second Golden Minute (ABCDE) HUD Strip */}
        {isAbcdePlaying && (
          <div className="pointer-events-none flex w-full flex-col items-center gap-1.5">
            <div className="pointer-events-auto flex max-w-[96vw] flex-wrap items-center justify-center gap-2 rounded-xl border border-white/12 bg-slate-950/82 px-2.5 py-1.5 text-xs shadow-lg backdrop-blur-xl sm:gap-3 sm:px-4">
              {/* Countdown Timer */}
              <div className="inline-flex shrink-0 items-center gap-1">
                <Clock
                  className={`h-3.5 w-3.5 shrink-0 ${abcdeTimerColorClass}`}
                  aria-hidden="true"
                />
                <span
                  dir="ltr"
                  className={`font-mono text-xs font-extrabold tabular-nums whitespace-nowrap ${abcdeTimerColorClass}`}
                >
                  {abcdeMission.timeRemaining.toFixed(1)}s
                </span>
              </div>

              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>

              {/* Brain Oxygenation % Bar */}
              <div
                title={t(language, 'mission.abcde.brainO2')}
                className="inline-flex shrink-0 items-center gap-1.5"
              >
                <Brain
                  className={`h-3.5 w-3.5 shrink-0 ${abcdeO2TextColor}`}
                  aria-hidden="true"
                />
                <span className="hidden text-[11px] font-semibold text-slate-300 md:inline">
                  {t(language, 'mission.abcde.brainO2')}
                </span>
                <div className="h-1.5 w-12 overflow-hidden rounded-full bg-slate-800 sm:w-16">
                  <div
                    style={{
                      width: `${Math.max(0, Math.min(100, abcdeMission.brainOxygenation))}%`,
                    }}
                    className={`h-full rounded-full transition-[width,background-color] duration-150 ${abcdeO2BarColor}`}
                  />
                </div>
                <span
                  dir="ltr"
                  className={`font-mono text-[11px] font-extrabold tabular-nums whitespace-nowrap ${abcdeO2TextColor}`}
                >
                  {Math.round(abcdeMission.brainOxygenation)}%
                </span>
              </div>

              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>

              {/* Ordered A-B-C-D-E Step Badges */}
              <div
                dir="ltr"
                className="inline-flex shrink-0 items-center gap-1"
              >
                {(['A', 'B', 'C', 'D', 'E'] as const).map((letter, idx) => {
                  const done = idx < abcdeMission.checksCompleted;
                  const active = idx === abcdeMission.checksCompleted;
                  return (
                    <span
                      key={letter}
                      className={`inline-flex h-5 min-w-[20px] items-center justify-center rounded-md border px-1 font-mono text-[11px] font-extrabold transition-all ${
                        done
                          ? 'border-emerald-400/70 bg-emerald-500/25 text-emerald-200'
                          : active
                            ? 'animate-pulse border-cyan-300/85 bg-cyan-500/30 text-white shadow-[0_0_10px_rgba(34,211,238,0.45)]'
                            : 'border-white/10 bg-slate-900/75 text-slate-500'
                      }`}
                    >
                      {done ? (
                        <Check className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        letter
                      )}
                    </span>
                  );
                })}
              </div>

              <span
                aria-hidden="true"
                className="hidden text-slate-600 sm:inline"
              >
                ·
              </span>

              {/* Active Stage Label */}
              <span className="hidden truncate text-[11px] font-semibold text-cyan-100 sm:inline">
                {t(language, `mission.abcde.stage.${abcdeMission.stage}`)}
              </span>

              {/* Live Score (md+) */}
              <span
                aria-hidden="true"
                className="hidden text-slate-600 md:inline"
              >
                ·
              </span>
              <span
                dir="ltr"
                className="hidden shrink-0 font-mono text-xs font-bold tabular-nums text-amber-200 whitespace-nowrap md:inline"
              >
                {abcdeMission.score}
              </span>
            </div>

            {abcdeFeedbackCue.length > 0 && (
              <div
                aria-live="polite"
                className={`pointer-events-none inline-flex items-center rounded-lg border px-2.5 py-0.5 text-[11px] font-bold shadow-md ${
                  isAbcdeWarningCue
                    ? 'border-rose-400/55 bg-rose-950/90 text-rose-100'
                    : 'border-cyan-400/50 bg-slate-950/85 text-cyan-100'
                }`}
              >
                <span>{abcdeFeedbackCue}</span>
              </div>
            )}
          </div>
        )}

        {isCprAedPlaying && (
          <div className="pointer-events-none flex w-full flex-col items-center gap-1.5">
            <div className="pointer-events-auto flex max-w-[96vw] flex-wrap items-center justify-center gap-2 rounded-xl border border-rose-300/25 bg-slate-950/85 px-3 py-2 text-xs shadow-lg backdrop-blur-xl sm:gap-3 sm:px-4">
              <span dir="ltr" className={`inline-flex items-center gap-1 font-mono font-extrabold tabular-nums ${cprAedMission.timeRemaining < 15 ? 'text-rose-300' : 'text-slate-100'}`}>
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {cprAedMission.timeRemaining.toFixed(1)}s
              </span>
              <span className="font-semibold text-rose-100">{t(language, `mission.cprAed.stage.${cprAedMission.stage}`)}</span>
              <span className="text-slate-500">·</span>
              <span dir="ltr" className="font-mono font-bold tabular-nums text-cyan-100">
                {cprAedMission.compressionCount}/{cprAedMission.compressionTarget}
              </span>
              <span className="hidden text-slate-300 sm:inline">{t(language, 'mission.cprAed.compressions')}</span>
              <span className="text-slate-500">·</span>
              <span className="text-emerald-200">{t(language, 'mission.cprAed.perfusion')} {cprAedMission.patientPerfusion}%</span>
              <span className="hidden text-slate-500 md:inline">·</span>
              <span className="hidden text-amber-200 md:inline">{t(language, 'mission.cprAed.quality')} {cprAedMission.compressionQuality}%</span>
              <span className="hidden font-mono font-bold text-amber-200 md:inline">{cprAedMission.score}</span>
            </div>
            {cprAedMission.feedbackTextFa && (
              <div aria-live="polite" className="pointer-events-none inline-flex max-w-[96vw] items-center rounded-lg border border-rose-300/30 bg-slate-950/90 px-3 py-1 text-center text-[11px] font-bold text-rose-100 shadow-md">
                {language === 'fa' ? cprAedMission.feedbackTextFa : cprAedMission.feedbackTextEn}
              </div>
            )}
            <span className="pointer-events-none text-[10px] font-semibold text-slate-300/90">{t(language, 'mission.cprAed.actionHint')}</span>
          </div>
        )}

        {/* Mobile Compact Speed Strip (Free Roam only on < xl screens) */}
        {isFreeRoam && (
          <div className="pointer-events-none flex justify-center xl:hidden">
            <div className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-[#120710]/80 px-2.5 py-0.5 text-[11px]">
              <span className={`font-semibold ${theme.accentText}`}>
                {t(language, `heroArena.hero.${selectedHero}.role`)}
              </span>
              <span aria-hidden="true" className="text-slate-600">
                ·
              </span>
              <span dir="ltr" className="font-mono font-bold tabular-nums text-slate-100">
                {hudTelemetry.speedMmPerSec} {t(language, 'heroArena.speedUnit')}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Controls Row: Bottom-Start Thumbstick + Bottom-End Ability & Throttle Cluster */}
      <div
        className="pointer-events-none mt-auto flex w-full items-end justify-between px-4 pb-5 sm:px-7 sm:pb-7"
        style={{
          paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom, 0px))',
        }}
      >
        {/* Bottom-Start (RTL-aware): Virtual Thumbstick */}
        <div className="pointer-events-none flex flex-col items-center gap-2">
          <div
            ref={joystickRef}
            role="slider"
            aria-label={t(language, 'heroArena.joystickAria')}
            aria-valuetext={`${Math.round(knobOffset.x)}, ${Math.round(-knobOffset.y)}`}
            tabIndex={0}
            onPointerDown={handleStickPointerDown}
            onPointerMove={handleStickPointerMove}
            onPointerUp={handleStickRelease}
            onPointerCancel={handleStickRelease}
            style={{
              width: `${JOYSTICK_RADIUS_PX * 2}px`,
              height: `${JOYSTICK_RADIUS_PX * 2}px`,
              touchAction: 'none',
            }}
            className={`pointer-events-auto relative flex items-center justify-center rounded-full border bg-[#0f0814]/75 shadow-[0_12px_32px_rgba(0,0,0,0.55)] transition-colors duration-150 ${
              isDraggingStick
                ? 'border-cyan-300/65'
                : 'border-white/20 hover:border-white/35'
            }`}
          >
            {/* Subtle directional crosshairs */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-full border border-dashed border-white/10"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1.5 h-1.5 w-1.5 rounded-full bg-white/25"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-1.5 h-1.5 w-1.5 rounded-full bg-white/25"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-1.5 h-1.5 w-1.5 rounded-full bg-white/25"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-1.5 h-1.5 w-1.5 rounded-full bg-white/25"
            />

            {/* Draggable Glowing Thumb Knob */}
            <div
              aria-hidden="true"
              style={{
                transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
              }}
              className={`pointer-events-none flex h-12 w-12 items-center justify-center rounded-full border-2 transition-colors duration-150 ${theme.knobBg} ${theme.knobBorder}`}
            >
              <div className="h-3.5 w-3.5 rounded-full bg-white/85" />
            </div>
          </div>

          <p className="text-[11px] font-medium text-slate-300/90 sm:hidden">
            {t(language, 'heroArena.joystickHint')}
          </p>
          <p className="hidden text-[11px] font-medium text-slate-300/85 sm:block">
            {t(language, 'heroArena.desktopHint')}
          </p>
        </div>

        {/* Bottom-End (RTL-aware): Forward Boost / Brake Pill + Glowing 64px Ability Button */}
        <div className="pointer-events-none flex flex-col items-center gap-3">
          {/* Compact Forward Boost / Brake Segmented Pill */}
          <div className="pointer-events-auto inline-flex items-center gap-1 rounded-2xl border border-white/15 bg-[#120710]/85 p-1 shadow-xl">
            <button
              type="button"
              onPointerDown={(e) => handleThrottleStart(1, e)}
              onPointerUp={handleThrottleEnd}
              onPointerCancel={handleThrottleEnd}
              style={{ touchAction: 'none' }}
              className={`inline-flex min-h-[38px] items-center gap-1 whitespace-nowrap rounded-xl border px-3 py-1 text-xs font-bold transition-all duration-150 active:scale-95 ${
                throttleUi > 0
                  ? 'border-emerald-400/80 bg-emerald-500/30 text-emerald-50 shadow-[0_0_16px_rgba(16,185,129,0.35)]'
                  : 'border-transparent text-slate-200 hover:bg-white/[0.07]'
              }`}
            >
              <ChevronUp className="h-3.5 w-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
              <span>{t(language, 'heroArena.boost')}</span>
            </button>

            <button
              type="button"
              onPointerDown={(e) => handleThrottleStart(-1, e)}
              onPointerUp={handleThrottleEnd}
              onPointerCancel={handleThrottleEnd}
              style={{ touchAction: 'none' }}
              className={`inline-flex min-h-[38px] items-center gap-1 whitespace-nowrap rounded-xl border px-3 py-1 text-xs font-bold transition-all duration-150 active:scale-95 ${
                throttleUi < 0
                  ? 'border-amber-400/80 bg-amber-500/30 text-amber-50 shadow-[0_0_16px_rgba(245,158,11,0.35)]'
                  : 'border-transparent text-slate-200 hover:bg-white/[0.07]'
              }`}
            >
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
              <span>{t(language, 'heroArena.brake')}</span>
            </button>
          </div>

          {/* Glowing 64px Ability Circle with Cooldown Ring + Emerald Engulf / Gold Seal Fibrin Pulse */}
          <div className="pointer-events-none flex flex-col items-center gap-1.5">
            <button
              type="button"
              onPointerDown={handleAbilityDown}
              onPointerUp={handleAbilityUp}
              onPointerCancel={handleAbilityUp}
              aria-label={
                isBossActionReadyPulse && bossActionPrompt
                  ? bossActionPrompt
                  : isFibrinSealReadyPulse
                    ? t(language, 'mission.platelet.sealPrompt')
                    : isEngulfReadyPulse
                      ? t(language, 'mission.immune.engulfPrompt')
                      : t(language, `heroArena.hero.${selectedHero}.ability`)
              }
              style={{ touchAction: 'none' }}
              className={`pointer-events-auto relative flex h-16 w-16 items-center justify-center rounded-full border-2 transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                isBossActionReadyPulse
                  ? 'animate-pulse border-cyan-300 bg-cyan-500/45 text-white shadow-[0_0_36px_rgba(34,211,238,0.85)] ring-4 ring-cyan-400/40'
                  : isFibrinSealReadyPulse
                    ? 'animate-pulse border-amber-300 bg-amber-500/45 text-white shadow-[0_0_36px_rgba(251,191,36,0.82)] ring-4 ring-amber-400/40'
                    : isEngulfReadyPulse
                      ? 'animate-pulse border-emerald-300 bg-emerald-500/40 text-white shadow-[0_0_36px_rgba(16,185,129,0.75)] ring-4 ring-emerald-400/35'
                      : isAbilityActive
                        ? theme.abilityActive
                        : isCoolingDown
                          ? 'border-white/15 bg-[#120710]/85 text-slate-400'
                          : theme.abilityReady
              }`}
            >
              {/* SVG Cooldown Progress Ring */}
              <svg
                aria-hidden="true"
                viewBox="0 0 64 64"
                className="pointer-events-none absolute -inset-[2px] h-[64px] w-[64px] -rotate-90"
              >
                <circle
                  cx="32"
                  cy="32"
                  r={ABILITY_RING_RADIUS}
                  fill="none"
                  stroke="rgba(255,255,255,0.12)"
                  strokeWidth="3"
                />
                <circle
                  cx="32"
                  cy="32"
                  r={ABILITY_RING_RADIUS}
                  fill="none"
                  stroke={
                    isBossActionReadyPulse
                      ? '#22d3ee'
                      : isFibrinSealReadyPulse
                        ? '#fde047'
                        : isEngulfReadyPulse
                          ? '#10b981'
                          : theme.ringStroke
                  }
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeDasharray={ABILITY_RING_CIRCUMFERENCE}
                  strokeDashoffset={ringDashOffset}
                  className="transition-[stroke-dashoffset] duration-75"
                />
              </svg>

              {isCoolingDown ? (
                <span
                  dir="ltr"
                  className="font-mono text-sm font-extrabold tabular-nums text-slate-200"
                >
                  {hudTelemetry.cooldownRemaining.toFixed(1)}s
                </span>
              ) : (
                <HeroAbilityIcon
                  hero={selectedHero}
                  className="h-6 w-6 shrink-0"
                />
              )}
            </button>

            <div className="flex flex-col items-center text-center">
              <span
                className={`whitespace-nowrap rounded-lg px-2.5 py-0.5 text-[11px] font-bold transition-colors ${
                  isBossActionReadyPulse
                    ? 'border border-cyan-300/75 bg-cyan-950/90 text-cyan-50 shadow-[0_0_16px_rgba(34,211,238,0.55)]'
                    : isFibrinSealReadyPulse
                      ? 'border border-amber-300/70 bg-amber-950/90 text-amber-100 shadow-[0_0_16px_rgba(251,191,36,0.5)]'
                      : isEngulfReadyPulse
                        ? 'border border-emerald-400/60 bg-emerald-950/90 text-emerald-100 shadow-[0_0_16px_rgba(16,185,129,0.45)]'
                        : 'bg-[#120710]/80 text-slate-100'
                }`}
              >
                {isBossActionReadyPulse && bossActionPrompt
                  ? bossActionPrompt
                  : isFibrinSealReadyPulse
                    ? t(language, 'mission.platelet.sealPrompt')
                    : isEngulfReadyPulse
                      ? t(language, 'mission.immune.engulfPrompt')
                      : t(language, `heroArena.hero.${selectedHero}.ability`)}
              </span>
              <span
                className={`mt-0.5 text-[10px] font-semibold ${
                  isBossActionReadyPulse
                    ? 'text-cyan-300'
                    : isFibrinSealReadyPulse
                      ? 'text-amber-300'
                      : isEngulfReadyPulse
                        ? 'text-emerald-300'
                        : theme.accentText
                }`}
              >
                {isAbilityActive
                  ? t(language, 'heroArena.abilityActive')
                  : isCoolingDown
                    ? `${hudTelemetry.cooldownRemaining.toFixed(1)}s`
                    : t(language, 'heroArena.abilityReady')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Phase 69: Smart Companion Guide WBC Bubble (Neutro) */}
      <GuideCompanionBubble />

      {/* Phase 62: Mission Result Modal (z-50 on Victory or Timeout) */}
      <MissionResultModal />
    </div>
  );
}

export default HeroControlHUD;
