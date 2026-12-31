import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronUp,
  Compass,
  Droplets,
  Eye,
  FlaskConical,
  Gauge,
  Heart,
  Link2,
  Maximize2,
  Menu,
  Network,
  Shield,
  Sparkles,
  Thermometer,
  Wind,
  X,
} from 'lucide-react';
import { useGameStore } from '../core/gameStore';
import {
  type DominoAlert,
  type PhysiologySnapshot,
  type PhysiologyStatus,
  physiologyEngine,
} from '../core/physiology';
import { SEX_PROFILE_LIST } from '../data/sexProfiles';
import { LANGUAGE_META, type LanguageCode, t } from '../i18n/translations';
import DominoNetworkPanel from './DominoNetworkPanel';
import ECGMonitor from './ECGMonitor';

const VITALS_POLL_INTERVAL_MS = 165; // ~6 Hz throttled UI polling

interface DisplayedVitalsState {
  bpm: number;
  oxygenTenths: number;
  systolic: number;
  diastolic: number;
  tempTenths: number;
  phHundredths: number;
  hydration: number;
  respiratoryRate: number;
  status: PhysiologyStatus;
  pulseStep: number;
  bloodGlucose: number;
  bloodViscosity: number;
  liverDetoxLoad: number;
  metabolicStress: number;
  hasHighGlucose: boolean;
  hasHighViscosity: boolean;
  hasHighDetox: boolean;
  healthySystemsCount: number;
  criticalSystemsCount: number;
  activeDominoCount: number;
  isPeakHealth: boolean;
  lungCapacityBonus: number;
  immuneResilience: number;
  primaryDominoId: string | null;
  primaryDominoSeverity: DominoAlert['severity'] | null;
  primaryDominoMessageFa: string;
  primaryDominoMessageEn: string;
}

function extractDisplayedVitals(snap: PhysiologySnapshot): DisplayedVitalsState {
  const matrix = physiologyEngine.getSystemHealthMatrix();
  const activeLinks = physiologyEngine.getActiveDominoLinks();
  let healthySystemsCount = 0;
  let criticalSystemsCount = 0;
  for (let i = 0; i < matrix.length; i += 1) {
    if (matrix[i].status === 'optimal') {
      healthySystemsCount += 1;
    } else if (matrix[i].status === 'critical') {
      criticalSystemsCount += 1;
    }
  }

  const primaryAlert =
    snap.dominoAlerts.find((alert) => alert.severity === 'critical') ??
    snap.dominoAlerts[0] ??
    null;

  return {
    bpm: Math.round(snap.bpm),
    oxygenTenths: Math.round(snap.oxygen * 10) / 10,
    systolic: Math.round(snap.systolic),
    diastolic: Math.round(snap.diastolic),
    tempTenths: Math.round(snap.temp * 10) / 10,
    phHundredths: Math.round(snap.pH * 100) / 100,
    hydration: Math.min(100, Math.max(0, Math.round(snap.hydration))),
    respiratoryRate: Math.max(0, Math.round(snap.respiratoryRate)),
    status: snap.status,
    pulseStep: Math.round(snap.pulse * 8) / 8,
    bloodGlucose: Math.round(snap.bloodGlucose),
    bloodViscosity: Math.round(snap.bloodViscosity),
    liverDetoxLoad: Math.round(snap.liverDetoxLoad),
    metabolicStress: Math.round(snap.metabolicStress),
    hasHighGlucose: snap.bloodGlucose > 145,
    hasHighViscosity: snap.bloodViscosity > 45,
    hasHighDetox: snap.liverDetoxLoad > 45,
    healthySystemsCount,
    criticalSystemsCount,
    activeDominoCount: activeLinks.length,
    isPeakHealth: snap.isPeakHealth,
    lungCapacityBonus: Math.round(snap.lungCapacityBonus),
    immuneResilience: Math.round(snap.immuneResilience),
    primaryDominoId: primaryAlert ? primaryAlert.id : null,
    primaryDominoSeverity: primaryAlert ? primaryAlert.severity : null,
    primaryDominoMessageFa: primaryAlert ? primaryAlert.messageFa : '',
    primaryDominoMessageEn: primaryAlert
      ? (primaryAlert.messageEn ?? primaryAlert.messageFa)
      : '',
  };
}

function areDisplayedVitalsEqual(
  a: DisplayedVitalsState,
  b: DisplayedVitalsState,
): boolean {
  return (
    a.bpm === b.bpm &&
    a.oxygenTenths === b.oxygenTenths &&
    a.systolic === b.systolic &&
    a.diastolic === b.diastolic &&
    a.tempTenths === b.tempTenths &&
    a.phHundredths === b.phHundredths &&
    a.hydration === b.hydration &&
    a.respiratoryRate === b.respiratoryRate &&
    a.status === b.status &&
    a.pulseStep === b.pulseStep &&
    a.bloodGlucose === b.bloodGlucose &&
    a.bloodViscosity === b.bloodViscosity &&
    a.liverDetoxLoad === b.liverDetoxLoad &&
    a.metabolicStress === b.metabolicStress &&
    a.hasHighGlucose === b.hasHighGlucose &&
    a.hasHighViscosity === b.hasHighViscosity &&
    a.hasHighDetox === b.hasHighDetox &&
    a.healthySystemsCount === b.healthySystemsCount &&
    a.criticalSystemsCount === b.criticalSystemsCount &&
    a.activeDominoCount === b.activeDominoCount &&
    a.isPeakHealth === b.isPeakHealth &&
    a.lungCapacityBonus === b.lungCapacityBonus &&
    a.immuneResilience === b.immuneResilience &&
    a.primaryDominoId === b.primaryDominoId &&
    a.primaryDominoSeverity === b.primaryDominoSeverity &&
    a.primaryDominoMessageFa === b.primaryDominoMessageFa &&
    a.primaryDominoMessageEn === b.primaryDominoMessageEn
  );
}

/**
 * Throttles physiologyEngine state updates to ~165ms (~6 Hz) and skips React state updates
 * when rounded displayed values haven't changed.
 */
function useThrottledVitals(): DisplayedVitalsState {
  const [vitals, setVitals] = useState<DisplayedVitalsState>(() =>
    extractDisplayedVitals(physiologyEngine.getSnapshot()),
  );
  const lastPushTimeRef = useRef<number>(0);
  const timeoutRef = useRef<number>(0);
  const latestVitalsRef = useRef<DisplayedVitalsState>(vitals);
  latestVitalsRef.current = vitals;

  useEffect(() => {
    const syncNow = () => {
      lastPushTimeRef.current = performance.now();
      const next = extractDisplayedVitals(physiologyEngine.getSnapshot());
      if (!areDisplayedVitalsEqual(latestVitalsRef.current, next)) {
        latestVitalsRef.current = next;
        setVitals(next);
      }
    };

    const unsubscribe = physiologyEngine.subscribe(() => {
      const now = performance.now();
      const elapsed = now - lastPushTimeRef.current;

      if (elapsed >= VITALS_POLL_INTERVAL_MS) {
        if (timeoutRef.current) {
          window.clearTimeout(timeoutRef.current);
          timeoutRef.current = 0;
        }
        syncNow();
      } else if (!timeoutRef.current) {
        timeoutRef.current = window.setTimeout(() => {
          timeoutRef.current = 0;
          syncNow();
        }, VITALS_POLL_INTERVAL_MS - elapsed);
      }
    });

    return () => {
      unsubscribe();
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = 0;
      }
    };
  }, []);

  return vitals;
}

interface StatusPresentation {
  labelKey: string;
  containerClass: string;
  dotClass: string;
}

const STATUS_META: Record<PhysiologyStatus, StatusPresentation> = {
  healthy: {
    labelKey: 'vitals.status.healthy',
    containerClass: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-200',
    dotClass: 'bg-emerald-400',
  },
  stressed: {
    labelKey: 'vitals.status.stressed',
    containerClass: 'border-amber-400/35 bg-amber-500/15 text-amber-200',
    dotClass: 'bg-amber-400',
  },
  critical: {
    labelKey: 'vitals.status.critical',
    containerClass: 'border-rose-400/40 bg-rose-500/15 text-rose-200',
    dotClass: 'bg-rose-400',
  },
  arrest: {
    labelKey: 'vitals.status.arrest',
    containerClass: 'border-red-500/50 bg-red-600/20 text-red-100',
    dotClass: 'bg-red-500',
  },
};

function getOxygenTone(
  oxygen: number,
  lang: LanguageCode,
): {
  valueClass: string;
  iconClass: string;
  labelTone: string;
} {
  if (oxygen < 88) {
    return {
      valueClass: 'text-rose-300',
      iconClass: 'text-rose-400',
      labelTone: t(lang, 'vitals.oxygen.severeHypoxia'),
    };
  }
  if (oxygen < 94) {
    return {
      valueClass: 'text-amber-300',
      iconClass: 'text-amber-400',
      labelTone: t(lang, 'vitals.oxygen.mildHypoxia'),
    };
  }
  return {
    valueClass: 'text-emerald-300',
    iconClass: 'text-emerald-400',
    labelTone: t(lang, 'vitals.oxygen.optimal'),
  };
}

function getBpmTone(
  bpm: number,
  status: PhysiologyStatus,
  isPeakHealth: boolean,
): {
  valueClass: string;
  heartFill: string;
  glowColor: string;
} {
  if (status === 'arrest' || bpm <= 0) {
    return {
      valueClass: 'text-red-300',
      heartFill: '#ef4444',
      glowColor: 'rgba(239, 68, 68, 0.35)',
    };
  }
  if (bpm < (isPeakHealth ? 42 : 45) || bpm > 140) {
    return {
      valueClass: 'text-rose-300',
      heartFill: '#f43f5e',
      glowColor: 'rgba(244, 63, 94, 0.55)',
    };
  }
  if (isPeakHealth && bpm >= 48 && bpm <= 64) {
    return {
      valueClass: 'text-emerald-300',
      heartFill: '#34d399',
      glowColor: 'rgba(52, 211, 153, 0.55)',
    };
  }
  if (bpm < (isPeakHealth ? 48 : 55) || bpm > 105) {
    return {
      valueClass: 'text-amber-300',
      heartFill: '#f59e0b',
      glowColor: 'rgba(245, 158, 11, 0.5)',
    };
  }
  return {
    valueClass: 'text-rose-200',
    heartFill: '#fb7185',
    glowColor: 'rgba(251, 113, 133, 0.55)',
  };
}

function getBloodPressureTone(
  systolic: number,
  diastolic: number,
): {
  valueClass: string;
  iconClass: string;
} {
  if (systolic < 80 || systolic > 180 || diastolic < 45 || diastolic > 115) {
    return { valueClass: 'text-rose-300', iconClass: 'text-rose-400' };
  }
  if (systolic < 95 || systolic > 140 || diastolic < 60 || diastolic > 90) {
    return { valueClass: 'text-amber-300', iconClass: 'text-amber-400' };
  }
  return { valueClass: 'text-slate-100', iconClass: 'text-cyan-400' };
}

function getTempTone(temp: number): {
  valueClass: string;
  iconClass: string;
} {
  if (temp < 35.0 || temp > 39.5) {
    return { valueClass: 'text-rose-300', iconClass: 'text-rose-400' };
  }
  if (temp < 36.1 || temp > 37.6) {
    return { valueClass: 'text-amber-300', iconClass: 'text-amber-400' };
  }
  return { valueClass: 'text-amber-200', iconClass: 'text-amber-400' };
}

function getPhTone(pH: number): string {
  if (pH < 7.25 || pH > 7.55) {
    return 'text-rose-300';
  }
  if (pH < 7.35 || pH > 7.45) {
    return 'text-amber-300';
  }
  return 'text-emerald-300';
}

function getHydrationTone(hydration: number): {
  textClass: string;
  barClass: string;
} {
  if (hydration < 65) {
    return { textClass: 'text-rose-300', barClass: 'bg-rose-400' };
  }
  if (hydration < 85) {
    return { textClass: 'text-amber-300', barClass: 'bg-amber-400' };
  }
  return { textClass: 'text-sky-300', barClass: 'bg-sky-400' };
}

function getRespiratoryRateTone(
  rr: number,
  status: PhysiologyStatus,
  isPeakHealth: boolean,
): string {
  if (status === 'arrest' || rr <= 0) {
    return 'text-red-300';
  }
  if (rr < 10 || rr > 28) {
    return 'text-rose-300';
  }
  if (isPeakHealth && rr >= 10 && rr <= 14) {
    return 'text-emerald-300';
  }
  if (rr < 12 || rr > 20) {
    return 'text-amber-300';
  }
  return 'text-cyan-300';
}

export function VitalsHUD() {
  const language = useGameStore((state) => state.language);
  const screen = useGameStore((state) => state.screen);
  const experienceMode = useGameStore((state) => state.experienceMode);
  const sex = useGameStore((state) => state.sex);
  const zoomScale = useGameStore((state) => state.zoomScale);
  const isDominoPanelOpen = useGameStore((state) => state.isDominoPanelOpen);
  const isLayerManagerOpen = useGameStore((state) => state.isLayerManagerOpen);
  const isInterventionBarOpen = useGameStore(
    (state) => state.isInterventionBarOpen,
  );
  const isAtlasModalOpen = useGameStore((state) => state.isAtlasModalOpen);
  const isScenarioModalOpen = useGameStore((state) => state.isScenarioModalOpen);
  const isSettingsModalOpen = useGameStore((state) => state.isSettingsModalOpen);
  const isMenuDrawerOpen = useGameStore((state) => state.isMenuDrawerOpen);
  const isZenMode = useGameStore((state) => state.isZenMode);

  const setExperienceMode = useGameStore((state) => state.setExperienceMode);
  const setSex = useGameStore((state) => state.setSex);
  const setDominoPanelOpen = useGameStore((state) => state.setDominoPanelOpen);
  const setInterventionBarOpen = useGameStore(
    (state) => state.setInterventionBarOpen,
  );
  const setLayerManagerOpen = useGameStore((state) => state.setLayerManagerOpen);
  const setMenuDrawerOpen = useGameStore((state) => state.setMenuDrawerOpen);
  const setZenMode = useGameStore((state) => state.setZenMode);

  const dir = LANGUAGE_META[language].dir;

  const {
    bpm,
    oxygenTenths: oxygen,
    systolic,
    diastolic,
    tempTenths: temp,
    phHundredths: pH,
    hydration: clampedHydration,
    respiratoryRate: roundedRR,
    status,
    pulseStep: pulse,
    bloodGlucose,
    bloodViscosity,
    liverDetoxLoad,
    metabolicStress,
    hasHighGlucose,
    hasHighViscosity,
    hasHighDetox,
    healthySystemsCount,
    criticalSystemsCount,
    activeDominoCount,
    isPeakHealth,
    lungCapacityBonus,
    immuneResilience,
    primaryDominoId,
    primaryDominoSeverity,
    primaryDominoMessageFa,
    primaryDominoMessageEn,
  } = useThrottledVitals();

  // Hide legacy standalone header and legacy DominoChainBanner row in App.tsx
  const containerRef = useRef<HTMLElement | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [isEcgExpanded, setIsEcgExpanded] = useState(false);
  const [dismissedDominoId, setDismissedDominoId] = useState<string | null>(
    null,
  );
  const [isDominoToastExpanded, setIsDominoToastExpanded] = useState(false);

  useEffect(() => {
    setIsDominoToastExpanded(false);
  }, [primaryDominoId]);

  useEffect(() => {
    const parentRow = containerRef.current?.parentElement;
    const prevHeader = parentRow?.previousElementSibling as HTMLElement | null;
    const ecgRow = parentRow?.nextElementSibling as HTMLElement | null;
    const legacyDominoRow = ecgRow?.nextElementSibling as HTMLElement | null;
    if (prevHeader && prevHeader.tagName === 'HEADER') {
      prevHeader.style.display = 'none';
    }
    if (legacyDominoRow) {
      legacyDominoRow.style.display = 'none';
    }
    return () => {
      if (prevHeader && prevHeader.tagName === 'HEADER') {
        prevHeader.style.display = '';
      }
      if (legacyDominoRow) {
        legacyDominoRow.style.display = '';
      }
    };
  }, []);

  // Auto-dismiss Vitals dropdown & floating ECG overlay if any primary drawer, modal, Zen Mode, or Explore Mode opens
  useEffect(() => {
    if (
      experienceMode === 'explore' ||
      isZenMode ||
      isMenuDrawerOpen ||
      isDominoPanelOpen ||
      isInterventionBarOpen ||
      isAtlasModalOpen ||
      isScenarioModalOpen ||
      isSettingsModalOpen ||
      screen !== 'playing' ||
      (isLayerManagerOpen &&
        typeof window !== 'undefined' &&
        window.innerWidth < 1280)
    ) {
      setDetailsOpen(false);
      if (
        experienceMode === 'explore' ||
        isZenMode ||
        isMenuDrawerOpen ||
        isAtlasModalOpen ||
        isScenarioModalOpen ||
        isSettingsModalOpen ||
        screen !== 'playing'
      ) {
        setIsEcgExpanded(false);
      }
    }
  }, [
    experienceMode,
    isZenMode,
    isMenuDrawerOpen,
    isDominoPanelOpen,
    isInterventionBarOpen,
    isAtlasModalOpen,
    isScenarioModalOpen,
    isSettingsModalOpen,
    isLayerManagerOpen,
    screen,
  ]);

  useEffect(() => {
    if (!detailsOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setDetailsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDetailsOpen(false);
      }
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [detailsOpen]);

  const statusMeta = STATUS_META[status];
  const statusLabel = t(language, statusMeta.labelKey);
  const bpmTone = getBpmTone(bpm, status, isPeakHealth);
  const oxygenTone = getOxygenTone(oxygen, language);
  const bpTone = getBloodPressureTone(systolic, diastolic);
  const tempTone = getTempTone(temp);
  const phTextClass = getPhTone(pH);
  const hydrationTone = getHydrationTone(clampedHydration);
  const rrTextClass = getRespiratoryRateTone(roundedRR, status, isPeakHealth);

  const heartScale = status === 'arrest' ? 0.92 : 1 + pulse * 0.22;
  const ringScale = 0.85 + pulse * 0.7;
  const ringOpacity = status === 'arrest' ? 0 : 0.12 + pulse * 0.48;

  const showMetabolicPill =
    hasHighGlucose || hasHighViscosity || hasHighDetox;
  const activeMetabolicCount =
    (hasHighGlucose ? 1 : 0) +
    (hasHighViscosity ? 1 : 0) +
    (hasHighDetox ? 1 : 0);
  const isMetabolicOverload = activeMetabolicCount >= 2 || metabolicStress >= 50;

  const hasActiveDomino = activeDominoCount > 0 || healthySystemsCount < 11;
  const isDominoCritical =
    criticalSystemsCount > 0 || healthySystemsCount <= 8;
  const dominoPillClass = isDominoPanelOpen
    ? 'bg-cyan-500/25 text-cyan-100 ring-1 ring-inset ring-cyan-400/50'
    : !hasActiveDomino
      ? 'bg-emerald-500/12 text-emerald-200 ring-1 ring-inset ring-emerald-400/30 hover:bg-emerald-500/20'
      : isDominoCritical
        ? 'bg-rose-500/20 text-rose-100 ring-1 ring-inset ring-rose-400/50 hover:bg-rose-500/30'
        : 'bg-amber-500/18 text-amber-100 ring-1 ring-inset ring-amber-400/45 hover:bg-amber-500/25';

  const handleToggleDetails = () => {
    const next = !detailsOpen;
    if (next) {
      setIsEcgExpanded(false);
      setDominoPanelOpen(false);
      setInterventionBarOpen(false);
      if (typeof window !== 'undefined' && window.innerWidth < 1280) {
        setLayerManagerOpen(false);
      }
    }
    setDetailsOpen(next);
  };

  const handleToggleEcg = () => {
    const next = !isEcgExpanded;
    if (next) {
      setDetailsOpen(false);
      setDominoPanelOpen(false);
    }
    setIsEcgExpanded(next);
  };

  const handleToggleDominoPanel = () => {
    setDetailsOpen(false);
    setIsEcgExpanded(false);
    setDominoPanelOpen(!isDominoPanelOpen);
  };

  const handleEnterZenMode = () => {
    setDetailsOpen(false);
    setIsEcgExpanded(false);
    setZenMode(true);
  };

  return (
    <section
      ref={containerRef}
      dir={dir}
      aria-label={t(language, 'vitals.ariaLabel')}
      aria-hidden={isZenMode}
      className={`relative flex w-full max-w-2xl flex-col items-center gap-1 transition-all duration-200 ${
        isZenMode
          ? 'pointer-events-none invisible -translate-y-2 opacity-0'
          : 'visible translate-y-0 opacity-100'
      }`}
    >
      {/* ROW 1: Compact 40px Header Bar (Hamburger Menu ☰ + Segmented مرد/زن Pill + Zen Mode Eye Button) */}
      <div className="flex h-[40px] w-full items-center justify-between gap-1.5 rounded-xl border border-white/10 bg-slate-950/75 px-2 shadow-lg backdrop-blur-xl sm:px-2.5">
        {/* Start: Hamburger Menu (☰) Button */}
        <button
          type="button"
          onClick={() => {
            setDetailsOpen(false);
            setIsEcgExpanded(false);
            setMenuDrawerOpen(!isMenuDrawerOpen);
          }}
          aria-haspopup="dialog"
          aria-expanded={isMenuDrawerOpen}
          title={t(language, 'menuDrawerTitle')}
          aria-label={t(language, 'menuDrawerTitle')}
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-200 transition-colors duration-150 hover:bg-white/10 hover:text-cyan-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400 active:scale-95"
        >
          <Menu className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
        </button>

        {/* Center: Compact Explore/Lab Mode Pill + Segmented مرد/زن Pill */}
        <div className="flex min-w-0 items-center gap-1 sm:gap-2">
          {/* Explore / Pro Lab Toggle Pill */}
          <div
            role="radiogroup"
            aria-label={`${t(language, 'modeExplore')} / ${t(language, 'modeLab')}`}
            className="inline-flex h-7 shrink-0 items-center gap-0.5 rounded-lg bg-white/[0.06] p-0.5 ring-1 ring-inset ring-white/10"
          >
            <button
              type="button"
              role="radio"
              aria-checked={experienceMode === 'explore'}
              onClick={() => setExperienceMode('explore')}
              title={t(language, 'modeExploreDesc')}
              className={`inline-flex h-6 shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-1.5 text-[10px] font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400 active:scale-95 sm:px-2 sm:text-[11px] ${
                experienceMode === 'explore'
                  ? 'bg-cyan-500/25 text-cyan-100 shadow-sm ring-1 ring-inset ring-cyan-400/40'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Compass className="hidden h-3 w-3 shrink-0 text-cyan-300 sm:inline" aria-hidden="true" />
              <span>{t(language, 'modeExplore')}</span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={experienceMode === 'lab'}
              onClick={() => setExperienceMode('lab')}
              title={t(language, 'modeLabDesc')}
              className={`inline-flex h-6 shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-1.5 text-[10px] font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-emerald-400 active:scale-95 sm:px-2 sm:text-[11px] ${
                experienceMode === 'lab'
                  ? 'bg-emerald-500/25 text-emerald-100 shadow-sm ring-1 ring-inset ring-emerald-400/40'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <FlaskConical className="hidden h-3 w-3 shrink-0 text-emerald-300 sm:inline" aria-hidden="true" />
              <span>{t(language, 'modeLab')}</span>
            </button>
          </div>

          {/* Segmented مرد / زن (Male / Female) Toggle Pill */}
          <div
            role="radiogroup"
            aria-label={t(language, 'sex.liveSwitchAria')}
            className="inline-flex h-7 shrink-0 items-center gap-0.5 rounded-lg bg-white/[0.06] p-0.5 ring-1 ring-inset ring-white/10"
          >
            {SEX_PROFILE_LIST.map((profile) => {
              const isSelected = sex === profile.id;
              const isMale = profile.id === 'male';
              const activeToggleClass = isMale
                ? 'bg-cyan-500/25 text-cyan-100 shadow-sm ring-1 ring-inset ring-cyan-400/40'
                : 'bg-rose-500/25 text-rose-100 shadow-sm ring-1 ring-inset ring-rose-400/40';
              const shortLabel = isMale
                ? t(language, 'sex.male.short', profile.shortLabel)
                : t(language, 'sex.female.short', profile.shortLabel);
              return (
                <button
                  key={profile.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSex(profile.id)}
                  className={`h-6 shrink-0 whitespace-nowrap rounded-md px-1.5 text-[10.5px] font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 active:scale-95 sm:px-2.5 sm:text-[11px] ${
                    isMale
                      ? 'focus-visible:outline-cyan-400'
                      : 'focus-visible:outline-rose-400'
                  } ${
                    isSelected
                      ? activeToggleClass
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* End: One-Tap Zen Mode (Eye / Clean View) Icon Button */}
        <button
          type="button"
          onClick={handleEnterZenMode}
          title={t(language, 'zenModeEnter')}
          aria-label={t(language, 'zenModeEnter')}
          className="inline-flex h-7 shrink-0 items-center justify-center gap-1 rounded-lg px-1.5 text-slate-300 transition-colors duration-150 hover:bg-white/10 hover:text-cyan-200 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400 active:scale-95"
        >
          <Eye className="h-3.5 w-3.5 shrink-0 text-cyan-300" aria-hidden="true" />
          <Maximize2 className="hidden h-3 w-3 shrink-0 text-slate-400 sm:inline" aria-hidden="true" />
        </button>
      </div>

      {/* ROW 2: Single-Line Compact Vitals Strip (~36px height) + Floating Overlays (Pro Lab only) */}
      {experienceMode === 'lab' && (
      <div className="relative w-full">
        <div className="flex h-[36px] w-full items-center justify-between gap-1 rounded-xl border border-white/10 bg-slate-950/75 px-2 text-xs text-slate-100 shadow-lg backdrop-blur-xl sm:gap-2 sm:px-2.5">
          {/* Interactive Vitals Readout Strip (BPM, SpO2, BP, Temp + Subtle Status / Peak Health Dot) */}
          <button
            type="button"
            onClick={handleToggleDetails}
            aria-expanded={detailsOpen}
            aria-controls="vitals-hud-details-dropdown"
            title={t(language, 'vitals.fullMonitoring')}
            className="flex h-7 min-w-0 flex-1 items-center justify-between gap-1 rounded-lg px-1 text-left transition-colors duration-150 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400"
          >
            {/* Color-coded status dot + ultra-compact Peak Health indicator */}
            <span
              aria-live="polite"
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap"
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 shrink-0 rounded-full ${
                  isPeakHealth
                    ? 'bg-emerald-400 ring-2 ring-amber-300/60'
                    : statusMeta.dotClass
                }`}
                style={{
                  transform: `scale(${status === 'arrest' ? 0.85 : 0.9 + pulse * 0.25})`,
                  opacity: status === 'arrest' ? 0.55 : 0.75 + pulse * 0.25,
                }}
              />
              {isPeakHealth ? (
                <span
                  title={`${t(language, 'peakHealthBadge')} (+${lungCapacityBonus}% ${t(language, 'lungCapacityShort')} · ${immuneResilience}% ${t(language, 'immuneShieldShort')})`}
                  className="inline-flex items-center gap-0.5 rounded bg-emerald-500/15 px-1 py-0.5 text-[9.5px] font-bold text-amber-200 ring-1 ring-inset ring-emerald-400/30"
                >
                  <Sparkles className="h-2.5 w-2.5 shrink-0 text-amber-300" aria-hidden="true" />
                  <span className="hidden min-[400px]:inline">
                    {t(language, 'peakHealthBadge')}
                  </span>
                </span>
              ) : (
                <span className="hidden max-w-[64px] truncate text-[10.5px] font-semibold text-slate-300 sm:inline sm:max-w-none">
                  {statusLabel}
                </span>
              )}
            </span>

            {/* Single-line tabular-nums strip: BPM | SpO2 | BP | Temp */}
            <span className="flex min-w-0 flex-1 items-center justify-evenly gap-1 font-mono text-[11px] font-bold tabular-nums sm:text-xs">
              <span
                dir="ltr"
                className="inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap sm:gap-1"
                title={t(language, 'vitals.bpmTitle')}
              >
                <Heart
                  className="h-3 w-3 shrink-0"
                  style={{
                    color: bpmTone.heartFill,
                    fill: bpmTone.heartFill,
                    transform: `scale(${heartScale})`,
                  }}
                  aria-hidden="true"
                />
                <span className={bpmTone.valueClass}>{bpm}</span>
              </span>

              <span aria-hidden="true" className="h-3 w-px shrink-0 bg-white/10" />

              <span
                dir="ltr"
                className="inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap"
                title={oxygenTone.labelTone}
              >
                <span className={`text-[9.5px] font-semibold ${oxygenTone.iconClass}`}>
                  O₂
                </span>
                <span className={oxygenTone.valueClass}>{Math.round(oxygen)}%</span>
              </span>

              <span aria-hidden="true" className="h-3 w-px shrink-0 bg-white/10" />

              <span
                dir="ltr"
                className={`shrink-0 whitespace-nowrap ${bpTone.valueClass}`}
                title={t(language, 'vitals.bpTitle')}
              >
                {systolic}/{diastolic}
              </span>

              <span aria-hidden="true" className="h-3 w-px shrink-0 bg-white/10" />

              <span
                dir="ltr"
                className={`shrink-0 whitespace-nowrap ${tempTone.valueClass}`}
                title={t(language, 'vitals.tempTitle')}
              >
                {temp.toFixed(1)}°
              </span>
            </span>

            {detailsOpen ? (
              <ChevronUp
                className="h-3 w-3 shrink-0 text-cyan-300"
                aria-hidden="true"
              />
            ) : (
              <ChevronDown
                className="h-3 w-3 shrink-0 text-slate-400"
                aria-hidden="true"
              />
            )}
          </button>

          {/* Compact 11/11 Domino Network Pill + Small ECG Toggle Pill (ECG ▾) */}
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={handleToggleDominoPanel}
              aria-expanded={isDominoPanelOpen}
              aria-label={t(language, 'dominoOpenAria')}
              title={t(language, 'dominoMatrixTitle')}
              className={`inline-flex h-6.5 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-2 text-[10.5px] font-bold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400 active:scale-95 ${dominoPillClass}`}
            >
              <Network className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span dir="ltr" className="font-mono tabular-nums">
                {healthySystemsCount}/11
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleEcg}
              aria-expanded={isEcgExpanded}
              aria-label={
                isEcgExpanded
                  ? t(language, 'ecg.collapseAria')
                  : t(language, 'ecg.expandAria')
              }
              title={
                isEcgExpanded
                  ? t(language, 'ecg.collapseTitle')
                  : t(language, 'ecg.expandTitle')
              }
              className={`inline-flex h-6.5 shrink-0 items-center gap-0.5 whitespace-nowrap rounded-lg px-2 font-mono text-[10.5px] font-bold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400 active:scale-95 ${
                isEcgExpanded
                  ? 'bg-emerald-500/20 text-emerald-200 ring-1 ring-inset ring-emerald-400/45'
                  : 'bg-white/[0.07] text-slate-200 ring-1 ring-inset ring-white/10 hover:bg-white/15 hover:text-white'
              }`}
            >
              <Activity
                className="h-3 w-3 shrink-0 text-emerald-400"
                aria-hidden="true"
              />
              <span dir="ltr">ECG</span>
              {isEcgExpanded ? (
                <ChevronUp className="h-3 w-3 shrink-0 text-emerald-300" aria-hidden="true" />
              ) : (
                <ChevronDown className="h-3 w-3 shrink-0 text-slate-400" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Floating Translucent Live ECG Monitor Drawer (Collapsed by default; absolute overlay so expanding NEVER pushes HUD down) */}
        {isEcgExpanded && (
          <div className="pointer-events-auto absolute inset-x-0 top-[calc(100%+4px)] z-30 flex justify-center">
            <ECGMonitor
              expanded={isEcgExpanded}
              onToggleExpand={setIsEcgExpanded}
              hideCollapsedPill={true}
            />
          </div>
        )}

        {/* Floating Vitals Details Dropdown Overlay (RR, pH, Hydration, Peak Health & Metabolic Load) */}
        {detailsOpen && (
          <div
            id="vitals-hud-details-dropdown"
            className="pointer-events-auto absolute inset-x-0 top-[calc(100%+4px)] z-30 rounded-2xl border border-white/10 bg-slate-950/90 p-3 text-slate-100 shadow-2xl backdrop-blur-xl"
          >
            <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-white/10 pb-2">
              <span className="text-[11px] font-bold text-slate-200">
                {t(language, 'vitals.fullMonitoring')}
              </span>
              <div className="flex items-center gap-1.5">
                {isPeakHealth && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                    <Sparkles className="h-2.5 w-2.5 text-amber-300" aria-hidden="true" />
                    <span>{t(language, 'peakHealthBadge')}</span>
                    <span dir="ltr" className="font-mono text-emerald-300">
                      +{lungCapacityBonus}%
                    </span>
                    <Shield className="h-2.5 w-2.5 text-amber-300" aria-hidden="true" />
                    <span dir="ltr" className="font-mono text-amber-300">
                      {immuneResilience}%
                    </span>
                  </span>
                )}
                <span
                  className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border px-2 py-0.5 text-[10px] font-bold ${statusMeta.containerClass}`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${statusMeta.dotClass}`}
                  />
                  <span>{statusLabel}</span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {/* BPM */}
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-2.5 py-1.5">
                <div
                  aria-hidden="true"
                  className="relative flex h-5 w-5 shrink-0 items-center justify-center"
                >
                  <span
                    className="absolute h-4 w-4 rounded-full"
                    style={{
                      backgroundColor: bpmTone.glowColor,
                      transform: `scale(${ringScale})`,
                      opacity: ringOpacity,
                    }}
                  />
                  <Heart
                    className="relative h-3.5 w-3.5"
                    style={{
                      color: bpmTone.heartFill,
                      fill: bpmTone.heartFill,
                      transform: `scale(${heartScale})`,
                    }}
                  />
                </div>
                <div className="min-w-0 leading-tight">
                  <span className="block text-[10px] text-slate-400">
                    {t(language, 'vitals.bpm')}
                  </span>
                  <div className="mt-0.5 flex items-baseline gap-1">
                    <span
                      dir="ltr"
                      className={`font-mono text-xs font-bold tabular-nums ${bpmTone.valueClass}`}
                    >
                      {bpm}
                    </span>
                    <span dir="ltr" className="font-mono text-[9px] text-slate-500">
                      BPM
                    </span>
                  </div>
                </div>
              </div>

              {/* SpO2 */}
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-2.5 py-1.5">
                <Wind
                  className={`h-3.5 w-3.5 shrink-0 ${oxygenTone.iconClass}`}
                  aria-hidden="true"
                />
                <div className="min-w-0 leading-tight">
                  <span className="block text-[10px] text-slate-400">
                    {t(language, 'vitals.spo2')}
                  </span>
                  <div className="mt-0.5 flex items-baseline gap-1">
                    <span
                      dir="ltr"
                      className={`font-mono text-xs font-bold tabular-nums ${oxygenTone.valueClass}`}
                    >
                      {oxygen.toFixed(1)}%
                    </span>
                    <span dir="ltr" className="font-mono text-[9px] text-slate-500">
                      SpO₂
                    </span>
                  </div>
                </div>
              </div>

              {/* BP */}
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-2.5 py-1.5">
                <Gauge
                  className={`h-3.5 w-3.5 shrink-0 ${bpTone.iconClass}`}
                  aria-hidden="true"
                />
                <div className="min-w-0 leading-tight">
                  <span className="block text-[10px] text-slate-400">
                    {t(language, 'vitals.bp')}
                  </span>
                  <div className="mt-0.5 flex items-baseline gap-1">
                    <span
                      dir="ltr"
                      className={`font-mono text-xs font-bold tabular-nums ${bpTone.valueClass}`}
                    >
                      {systolic}/{diastolic}
                    </span>
                    <span dir="ltr" className="font-mono text-[9px] text-slate-500">
                      mmHg
                    </span>
                  </div>
                </div>
              </div>

              {/* Temperature */}
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-2.5 py-1.5">
                <Thermometer
                  className={`h-3.5 w-3.5 shrink-0 ${tempTone.iconClass}`}
                  aria-hidden="true"
                />
                <div className="min-w-0 leading-tight">
                  <span className="block text-[10px] text-slate-400">
                    {t(language, 'vitals.temp')}
                  </span>
                  <div className="mt-0.5 flex items-baseline gap-1">
                    <span
                      dir="ltr"
                      className={`font-mono text-xs font-bold tabular-nums ${tempTone.valueClass}`}
                    >
                      {temp.toFixed(1)}°C
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* RR, pH & H₂O Hydration */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-white/10 pt-2.5 text-xs">
              <div className="flex items-center gap-1.5">
                <Wind
                  className="h-3.5 w-3.5 shrink-0 text-cyan-400"
                  aria-hidden="true"
                />
                <span className="text-[11px] text-slate-400">
                  {t(language, 'vitals.rr')}
                </span>
                <span
                  dir="ltr"
                  className={`font-mono text-xs font-bold tabular-nums ${rrTextClass}`}
                >
                  {roundedRR} /min
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <FlaskConical
                  className="h-3.5 w-3.5 shrink-0 text-emerald-400"
                  aria-hidden="true"
                />
                <span className="text-[11px] text-slate-400">
                  {t(language, 'vitals.ph')}
                </span>
                <span
                  dir="ltr"
                  className={`font-mono text-xs font-bold tabular-nums ${phTextClass}`}
                >
                  {pH.toFixed(2)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Droplets
                  className="h-3.5 w-3.5 shrink-0 text-sky-400"
                  aria-hidden="true"
                />
                <span className="text-[11px] text-slate-400">
                  {t(language, 'vitals.hydrationH2O')}
                </span>
                <span
                  dir="ltr"
                  className={`font-mono text-xs font-bold tabular-nums ${hydrationTone.textClass}`}
                >
                  {clampedHydration}%
                </span>
                <div
                  aria-hidden="true"
                  className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-800"
                >
                  <div
                    className={`h-full rounded-full transition-[width] duration-150 ${hydrationTone.barClass}`}
                    style={{ width: `${clampedHydration}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Phase 40: Metabolic Load inside details when active */}
            {showMetabolicPill && (
              <div
                className={`mt-2 flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1 text-[10.5px] font-semibold ${
                  isMetabolicOverload
                    ? 'border-rose-400/35 bg-rose-950/50 text-rose-100'
                    : 'border-amber-400/35 bg-amber-950/50 text-amber-100'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Activity
                    className={`h-3 w-3 shrink-0 ${
                      isMetabolicOverload ? 'text-rose-400' : 'text-amber-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{t(language, 'vitals.metabolicLoad')}:</span>
                </span>
                <span className="inline-flex items-center gap-2 font-mono tabular-nums">
                  {hasHighGlucose && (
                    <span className="text-amber-300">
                      {t(language, 'vitals.highGlucoseShort')} {bloodGlucose}
                    </span>
                  )}
                  {hasHighViscosity && (
                    <span className="text-rose-300">
                      {t(language, 'vitals.highViscosityShort')} {bloodViscosity}%
                    </span>
                  )}
                  {hasHighDetox && (
                    <span className="text-fuchsia-300">
                      {t(language, 'vitals.toxinLoadShort')} {liverDetoxLoad}%
                    </span>
                  )}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
      )}

      {/* Non-Overlapping Domino Alert Toast (Pro Lab only) */}
      {experienceMode === 'lab' &&
        primaryDominoId !== null &&
        dismissedDominoId !== primaryDominoId && (
        <div
          className={`pointer-events-none flex w-full justify-center ${
            zoomScale === 'micro' ? 'mt-11' : 'mt-0.5'
          }`}
        >
          <div
            dir={dir}
            role="status"
            aria-live="polite"
            className={`pointer-events-auto mx-12 inline-flex max-w-[calc(100vw-6rem)] items-center gap-1.5 border px-2.5 py-1 text-[11px] font-semibold backdrop-blur-xl transition-all duration-150 ${
              isDominoToastExpanded ? 'rounded-2xl' : 'rounded-full'
            } ${
              primaryDominoSeverity === 'critical'
                ? 'border-amber-400/75 bg-amber-950/90 text-amber-100 ring-1 ring-inset ring-rose-400/40 shadow-[0_8px_24px_rgba(245,158,11,0.28)]'
                : 'border-amber-400/60 bg-amber-950/85 text-amber-100 shadow-[0_8px_24px_rgba(245,158,11,0.22)]'
            }`}
          >
            <button
              type="button"
              onClick={() => setIsDominoToastExpanded((prev) => !prev)}
              aria-expanded={isDominoToastExpanded}
              title={
                language === 'en'
                  ? 'Tap to expand or collapse domino alert'
                  : 'برای باز یا بسته کردن هشدار دومینویی بزنید'
              }
              className="flex min-w-0 flex-1 items-center gap-1.5 text-start focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-300"
            >
              <Link2
                className={`h-3.5 w-3.5 shrink-0 ${
                  primaryDominoSeverity === 'critical'
                    ? 'text-rose-400'
                    : 'text-amber-300'
                }`}
                aria-hidden="true"
              />
              <span className="shrink-0 font-bold text-amber-300">
                {t(language, 'domino.label')}
              </span>
              <span
                className={
                  isDominoToastExpanded
                    ? 'whitespace-normal leading-snug text-amber-50'
                    : 'truncate whitespace-nowrap text-amber-50'
                }
              >
                {language === 'en'
                  ? primaryDominoMessageEn
                  : primaryDominoMessageFa}
              </span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setDismissedDominoId(primaryDominoId);
              }}
              aria-label={
                language === 'en'
                  ? 'Dismiss domino alert'
                  : 'بستن هشدار اثر دومینویی'
              }
              title={
                language === 'en'
                  ? 'Dismiss domino alert'
                  : 'بستن هشدار اثر دومینویی'
              }
              className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-amber-200/80 transition-colors hover:bg-white/15 hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-amber-300"
            >
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Phase 50: Collapsible Bilingual 11-System Domino Network Overlay */}
      <DominoNetworkPanel
        isOpen={isDominoPanelOpen}
        onClose={() => setDominoPanelOpen(false)}
      />
    </section>
  );
}

export default VitalsHUD;
