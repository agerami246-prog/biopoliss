import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  Bone,
  ChevronDown,
  ChevronUp,
  Droplets,
  Dumbbell,
  Eye,
  Filter,
  Flame,
  FlaskConical,
  Layers,
  Microscope,
  RefreshCw,
  Scale,
  Shield,
  SlidersHorizontal,
  Sparkles,
  Syringe,
  TrendingDown,
  Utensils,
  Wind,
  Zap,
} from 'lucide-react';
import { useGameStore } from '../core/gameStore';
import { physiologyEngine, usePhysiology } from '../core/physiology';
import { getAnatomyById } from '../data/anatomyDB';
import { LANGUAGE_META, t } from '../i18n/translations';
import { isHeartMesoAnatomyId } from '../scene/BioScene';
import {
  SCENE_MODULES,
  type SceneModuleDefinition,
  type SystemId,
  getMicroPrimaryAnatomyId,
  isMicroCellularAnatomyId,
  resolveActiveMicroId,
} from '../scene/systemRegistry';
import AnatomyAtlasModal from './AnatomyAtlasModal';
import BottomDock from './BottomDock';
import DeathReportModal from './DeathReportModal';
import DigestiveControls from './DigestiveControls';
import EndocrineControls from './EndocrineControls';
import HeartMesoControls from './HeartMesoControls';
import InterventionBar from './InterventionBar';
import LymphaticControls from './LymphaticControls';
import MuscularControls from './MuscularControls';
import NervousControls from './NervousControls';
import OnboardingTour from './OnboardingTour';
import RespiratoryControls from './RespiratoryControls';
import ScenarioHost from './ScenarioHost';
import SkeletalControls from './SkeletalControls';
import SkinMicroControls from './SkinMicroControls';
import UrinaryControls from './UrinaryControls';
import VesselMicroControls from './VesselMicroControls';
import ZoomControls from './ZoomControls';

type ActiveControlBarId =
  | 'heart-meso'
  | 'skin-micro'
  | 'vessel-micro'
  | 'respiratory'
  | 'nervous'
  | 'digestive'
  | 'urinary'
  | 'lymphatic'
  | 'endocrine'
  | 'skeletal'
  | 'muscular'
  | null;

const MICRO_TABS: readonly SceneModuleDefinition[] = SCENE_MODULES.filter(
  (m): m is SceneModuleDefinition =>
    m.scale === 'micro' && Boolean(m.microTabLabelFa || m.microTabLabelEn),
);

const REPRODUCTIVE_ORGAN_IDS = new Set<string>([
  'uterus',
  'ovaries',
  'fallopian_tubes',
  'male_gonads',
  'vas_deferens',
  'prostate_gland',
]);

function getMicroTabActiveStyle(systemId: SystemId, tabId?: string): string {
  if (tabId === 'micro-liver') {
    return 'border-amber-400/80 bg-amber-600/25 text-amber-100 ring-1 ring-inset ring-amber-400/50';
  }
  if (tabId === 'micro-lymph') {
    return 'border-emerald-400/80 bg-emerald-500/25 text-emerald-100 ring-1 ring-inset ring-emerald-400/50';
  }
  switch (systemId) {
    case 'skeletal':
      return 'border-slate-300/80 bg-slate-200/20 text-slate-100 ring-1 ring-inset ring-cyan-300/45';
    case 'muscular':
      return 'border-rose-400/80 bg-rose-500/25 text-rose-100 ring-1 ring-inset ring-amber-400/45';
    case 'circulatory':
      return 'border-rose-400/75 bg-rose-500/25 text-rose-100 ring-1 ring-inset ring-rose-400/45';
    case 'respiratory':
      return 'border-cyan-400/80 bg-cyan-500/25 text-cyan-100 ring-1 ring-inset ring-cyan-400/50';
    case 'nervous':
      return 'border-amber-400/80 bg-amber-500/25 text-amber-100 ring-1 ring-inset ring-amber-400/50';
    case 'integumentary':
      return 'border-emerald-400/75 bg-emerald-500/25 text-emerald-100 ring-1 ring-inset ring-emerald-400/45';
    case 'digestive':
      return 'border-amber-400/75 bg-amber-500/20 text-amber-100 ring-1 ring-inset ring-amber-400/45';
    case 'urinary':
      return 'border-sky-400/75 bg-sky-500/25 text-sky-100 ring-1 ring-inset ring-sky-400/45';
    case 'immune':
      return 'border-teal-400/75 bg-teal-500/25 text-teal-100 ring-1 ring-inset ring-teal-400/45';
    case 'endocrine':
      return 'border-violet-400/80 bg-violet-500/25 text-violet-100 ring-1 ring-inset ring-amber-400/50';
    case 'reproductive':
      return 'border-pink-400/80 bg-pink-500/25 text-pink-100 ring-1 ring-inset ring-fuchsia-400/50';
    default:
      return 'border-cyan-400/75 bg-cyan-500/25 text-cyan-100 ring-1 ring-inset ring-cyan-400/45';
  }
}

function renderMicroTabIcon(systemId: SystemId, tabId?: string) {
  if (tabId === 'micro-liver') {
    return (
      <Activity
        className="h-3 w-3 shrink-0 text-amber-300"
        aria-hidden="true"
      />
    );
  }
  if (tabId === 'micro-lymph') {
    return (
      <Shield
        className="h-3 w-3 shrink-0 text-emerald-300"
        aria-hidden="true"
      />
    );
  }
  switch (systemId) {
    case 'skeletal':
      return (
        <Bone
          className="h-3 w-3 shrink-0 text-slate-200"
          aria-hidden="true"
        />
      );
    case 'muscular':
      return (
        <Dumbbell
          className="h-3 w-3 shrink-0 text-rose-300"
          aria-hidden="true"
        />
      );
    case 'circulatory':
      return (
        <Droplets
          className="h-3 w-3 shrink-0 text-rose-400"
          aria-hidden="true"
        />
      );
    case 'respiratory':
      return (
        <Wind
          className="h-3 w-3 shrink-0 text-cyan-300"
          aria-hidden="true"
        />
      );
    case 'nervous':
      return (
        <Zap
          className="h-3 w-3 shrink-0 text-amber-300"
          aria-hidden="true"
        />
      );
    case 'integumentary':
      return (
        <Layers
          className="h-3 w-3 shrink-0 text-emerald-300"
          aria-hidden="true"
        />
      );
    case 'digestive':
      return (
        <Utensils
          className="h-3 w-3 shrink-0 text-amber-300"
          aria-hidden="true"
        />
      );
    case 'urinary':
      return (
        <Filter
          className="h-3 w-3 shrink-0 text-sky-300"
          aria-hidden="true"
        />
      );
    case 'immune':
      return (
        <Shield
          className="h-3 w-3 shrink-0 text-teal-300"
          aria-hidden="true"
        />
      );
    case 'endocrine':
      return (
        <FlaskConical
          className="h-3 w-3 shrink-0 text-violet-300"
          aria-hidden="true"
        />
      );
    case 'reproductive':
      return (
        <Sparkles
          className="h-3 w-3 shrink-0 text-pink-300"
          aria-hidden="true"
        />
      );
    default:
      return (
        <Microscope
          className="h-3 w-3 shrink-0 text-cyan-300"
          aria-hidden="true"
        />
      );
  }
}

function findInspectorCollapseButton(): HTMLButtonElement | null {
  if (typeof document === 'undefined') return null;
  return document.querySelector<HTMLButtonElement>(
    'button[aria-label="Collapse inspector details"], button[aria-label="جمع کردن جزئیات بازرس"], button[aria-label="Expand inspector details"], button[aria-label="باز کردن جزئیات بازرس"]',
  );
}

/**
 * UI/UX Overhaul Phase 4 & 5:
 * - Mounts the unified `<BottomDock />` navigation bar at the bottom (`z-20`).
 * - Positions the collapsed «کنترل‌های این نما ▴» pill and `<InspectorPanel />` cleanly above `<BottomDock />`.
 * - Adds «استخوان / Bone» to the top Micro switcher strip and auto-syncs `selectedAnatomyId` to the active Micro scene's primary entry.
 * - Ensures `<HeartMesoControls />` ONLY appears in Organ/Meso mode when the Heart is actually being shown.
 * - Supports One-Tap Zen Mode (`isZenMode === true`), smoothly hiding all HUD overlays and rendering a single floating pill («نمایش منو» / «Show UI») in the top-end corner (`z-40`).
 */
export function ContextualControlsHost() {
  const language = useGameStore((state) => state.language);
  const experienceMode = useGameStore((state) => state.experienceMode);
  const sex = useGameStore((state) => state.sex);
  const zoomScale = useGameStore((state) => state.zoomScale);
  const activeLayers = useGameStore((state) => state.activeLayers);
  const selectedAnatomyId = useGameStore((state) => state.selectedAnatomyId);
  const showPerformanceStats = useGameStore(
    (state) => state.showPerformanceStats,
  );
  const isZenMode = useGameStore((state) => state.isZenMode);
  const setZenMode = useGameStore((state) => state.setZenMode);
  const setSelectedAnatomyId = useGameStore(
    (state) => state.setSelectedAnatomyId,
  );
  const toggleLayer = useGameStore((state) => state.toggleLayer);

  const isLayerManagerOpen = useGameStore((state) => state.isLayerManagerOpen);
  const isInterventionBarOpen = useGameStore(
    (state) => state.isInterventionBarOpen,
  );
  const isDominoPanelOpen = useGameStore((state) => state.isDominoPanelOpen);
  const isAtlasModalOpen = useGameStore((state) => state.isAtlasModalOpen);
  const isScenarioModalOpen = useGameStore(
    (state) => state.isScenarioModalOpen,
  );
  const isSettingsModalOpen = useGameStore(
    (state) => state.isSettingsModalOpen,
  );

  const dir = LANGUAGE_META[language].dir;

  // Physiology subscriptions for active control bar routing & active pathology indicator dot
  const isDeceased = usePhysiology((state) => state.isDeceased);
  const ecgRhythm = usePhysiology((state) => state.ecgRhythm);
  const hypoxiaTestActive = usePhysiology((state) => state.hypoxiaTestActive);
  const plaqueLevel = usePhysiology((state) => state.plaqueLevel);
  const clotSeverity = usePhysiology((state) => state.clotSeverity);
  const vesselObstruction = usePhysiology((state) => state.vesselObstruction);
  const vesselTearSeverity = usePhysiology((state) => state.vesselTearSeverity);
  const woundSeverity = usePhysiology((state) => state.woundSeverity);
  const boneCondition = usePhysiology((state) => state.boneCondition);
  const fractureSeverity = usePhysiology((state) => state.fractureSeverity);
  const boneDensity = usePhysiology((state) => state.boneDensity);
  const muscleExertion = usePhysiology((state) => state.muscleExertion);
  const lacticAcid = usePhysiology((state) => state.lacticAcid);
  const respiratoryCondition = usePhysiology(
    (state) => state.respiratoryCondition,
  );
  const bronchoconstriction = usePhysiology(
    (state) => state.bronchoconstriction,
  );
  const smokeExposure = usePhysiology((state) => state.smokeExposure);
  const neuralCondition = usePhysiology((state) => state.neuralCondition);
  const cerebralPerfusion = usePhysiology((state) => state.cerebralPerfusion);
  const stressLevel = usePhysiology((state) => state.stressLevel);
  const bloodGlucose = usePhysiology((state) => state.bloodGlucose);
  const liverDetoxLoad = usePhysiology((state) => state.liverDetoxLoad);
  const hydrationLevel = usePhysiology((state) => state.hydrationLevel);
  const bladderFill = usePhysiology((state) => state.bladderFill);
  const kidneyStoneSeverity = usePhysiology(
    (state) => state.kidneyStoneSeverity,
  );
  const bloodViscosity = usePhysiology((state) => state.bloodViscosity);
  const infectionLevel = usePhysiology((state) => state.infectionLevel);
  const pathogenCount = usePhysiology((state) => state.pathogenCount);
  const phagocytosedCount = usePhysiology((state) => state.phagocytosedCount);
  const adrenalineLevel = usePhysiology((state) => state.adrenalineLevel);
  const thyroidLevel = usePhysiology((state) => state.thyroidLevel);
  const insulinLevel = usePhysiology((state) => state.insulinLevel);
  const testosteroneLevel = usePhysiology((state) => state.testosteroneLevel);
  const estrogenLevel = usePhysiology((state) => state.estrogenLevel);
  const progesteroneLevel = usePhysiology((state) => state.progesteroneLevel);
  const femaleCyclePhase = usePhysiology((state) => state.femaleCyclePhase);

  // Automatically exit Zen Mode if a critical DeathReportModal triggers
  useEffect(() => {
    if (isDeceased && isZenMode) {
      setZenMode(false);
    }
  }, [isDeceased, isZenMode, setZenMode]);

  // Collapsed by default so 80%+ of the 3D organ/cell stays completely unobstructed
  const [isTrayExpanded, setIsTrayExpanded] = useState(false);
  const [inspectorHeightPx, setInspectorHeightPx] = useState(0);
  const [hasDismissedInspectHint, setHasDismissedInspectHint] = useState(
    () => selectedAnatomyId !== null || zoomScale !== 'macro',
  );

  useEffect(() => {
    if (
      !hasDismissedInspectHint &&
      (selectedAnatomyId !== null || zoomScale !== 'macro')
    ) {
      setHasDismissedInspectHint(true);
    }
  }, [selectedAnatomyId, zoomScale, hasDismissedInspectHint]);

  const hideInspectHint =
    hasDismissedInspectHint ||
    selectedAnatomyId !== null ||
    zoomScale !== 'macro';

  // Timestamp guard to prevent internal control clicks (which call setSelectedAnatomyId) from auto-expanding InspectorPanel
  const suppressInspectorExpandUntilRef = useRef<number>(0);
  const isTrayExpandedRef = useRef<boolean>(isTrayExpanded);
  isTrayExpandedRef.current = isTrayExpanded;

  const collapseInspectorPanelDom = useCallback(() => {
    const btn = findInspectorCollapseButton();
    if (btn && btn.getAttribute('aria-expanded') === 'true') {
      btn.click();
    }
  }, []);

  // Collapse tray & auto-collapse InspectorPanel when zooming to Meso or Micro so zoom never covers the 3D viewport
  useEffect(() => {
    setIsTrayExpanded(false);
    if (zoomScale === 'meso' || zoomScale === 'micro') {
      suppressInspectorExpandUntilRef.current = performance.now() + 450;
      const raf = window.requestAnimationFrame(() => {
        collapseInspectorPanelDom();
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [zoomScale, collapseInspectorPanelDom]);

  // If selectedAnatomyId changes right after a click inside the Control Tray or Micro Strip, keep InspectorPanel collapsed
  useEffect(() => {
    if (
      isTrayExpandedRef.current ||
      performance.now() < suppressInspectorExpandUntilRef.current
    ) {
      const raf = window.requestAnimationFrame(() => {
        collapseInspectorPanelDom();
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [selectedAnatomyId, collapseInspectorPanelDom]);

  // Mutual Exclusion Observer: track InspectorPanel height, keep it positioned above BottomDock, & collapse Control Tray when user expands InspectorPanel
  useEffect(() => {
    if (typeof document === 'undefined') return;

    let resizeObserver: ResizeObserver | null = null;
    let mutationObserver: MutationObserver | null = null;

    const syncInspectorState = () => {
      const btn = findInspectorCollapseButton();
      const section = btn?.closest('section') as HTMLElement | null;
      const emptyPromptEl = document.querySelector<HTMLElement>(
        'div.fixed.z-30 > div[role="status"][aria-live="polite"]',
      );
      const inspectorWrapper = (section?.parentElement ??
        emptyPromptEl?.parentElement) as HTMLElement | null;

      if (inspectorWrapper) {
        inspectorWrapper.style.bottom =
          'calc(70px + env(safe-area-inset-bottom, 0px))';
      }

      if (section) {
        const rect = section.getBoundingClientRect();
        setInspectorHeightPx(Math.round(rect.height));
      } else {
        setInspectorHeightPx(0);
      }

      if (btn && btn.getAttribute('aria-expanded') === 'true') {
        if (performance.now() < suppressInspectorExpandUntilRef.current) {
          btn.click();
        } else if (isTrayExpandedRef.current) {
          setIsTrayExpanded(false);
        }
      }
    };

    syncInspectorState();

    const btn = findInspectorCollapseButton();
    const section = btn?.closest('section') as HTMLElement | null;

    if (section && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        syncInspectorState();
      });
      resizeObserver.observe(section);
    }

    mutationObserver = new MutationObserver(() => {
      syncInspectorState();
    });

    mutationObserver.observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-expanded'],
      childList: true,
    });

    return () => {
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
    };
  }, [selectedAnatomyId, language, hideInspectHint]);

  // Auto-collapse Control Tray when any primary modal, drawer, Zen Mode, or Explore Mode opens
  useEffect(() => {
    if (
      experienceMode === 'explore' ||
      isZenMode ||
      isInterventionBarOpen ||
      isDominoPanelOpen ||
      isAtlasModalOpen ||
      isScenarioModalOpen ||
      isSettingsModalOpen ||
      (isLayerManagerOpen &&
        typeof window !== 'undefined' &&
        window.innerWidth < 1280)
    ) {
      setIsTrayExpanded(false);
    }
  }, [
    experienceMode,
    isZenMode,
    isInterventionBarOpen,
    isDominoPanelOpen,
    isAtlasModalOpen,
    isScenarioModalOpen,
    isSettingsModalOpen,
    isLayerManagerOpen,
  ]);

  const selectedEntry = selectedAnatomyId
    ? getAnatomyById(selectedAnatomyId)
    : undefined;
  const selectedSystemId = selectedEntry?.systemId;

  const activeMicroId = resolveActiveMicroId(
    selectedAnatomyId,
    woundSeverity,
    activeLayers,
    selectedSystemId ?? 'circulatory',
  );

  // Auto-sync selectedAnatomyId to the active Micro scene's primary entry in anatomyDB.ts
  // whenever in Micro scale so InspectorPanel never shows a stale Macro organ name like "جمجمه".
  useEffect(() => {
    if (zoomScale !== 'micro') return;
    if (!isMicroCellularAnatomyId(activeMicroId, selectedAnatomyId, sex)) {
      const primaryId = getMicroPrimaryAnatomyId(activeMicroId, sex);
      if (selectedAnatomyId !== primaryId) {
        suppressInspectorExpandUntilRef.current = performance.now() + 450;
        setSelectedAnatomyId(primaryId);
      }
    }
  }, [zoomScale, activeMicroId, selectedAnatomyId, sex, setSelectedAnatomyId]);

  const resolveActiveControlBar = (): ActiveControlBarId => {
    // 1. MESO SCALE: ONLY show Heart 4-chamber cutaway controls when the Heart is actually being shown!
    // When another organ (e.g. Skull, Brain, Liver, Lungs, Kidneys, Stomach, etc.) is isolated in Meso mode,
    // route to that isolated organ's system control bar instead.
    if (zoomScale === 'meso') {
      if (isHeartMesoAnatomyId(selectedAnatomyId)) {
        return 'heart-meso';
      }
    }

    // 2. MICRO SCALE: Single active micro view control bar
    if (zoomScale === 'micro') {
      switch (activeMicroId) {
        case 'micro-skeletal':
          return 'skeletal';
        case 'micro-muscle':
          return 'muscular';
        case 'micro-integumentary':
          return 'skin-micro';
        case 'micro-respiratory':
          return 'respiratory';
        case 'micro-nervous':
          return 'nervous';
        case 'micro-digestive':
        case 'micro-liver':
          return 'digestive';
        case 'micro-urinary':
          return 'urinary';
        case 'micro-lymph':
        case 'micro-immune':
          return 'lymphatic';
        case 'micro-endocrine':
        case 'micro-reproductive':
          return 'endocrine';
        case 'micro-circulatory':
        default:
          return 'vessel-micro';
      }
    }

    // 3. MACRO SCALE (or isolated non-heart organ in MESO SCALE): Route to the active system control bar
    const isIsolatedInMeso =
      zoomScale === 'meso' && !isHeartMesoAnatomyId(selectedAnatomyId);
    const isReproductiveOrganSelected =
      selectedAnatomyId !== null &&
      REPRODUCTIVE_ORGAN_IDS.has(selectedAnatomyId);
    const isSexHormoneDeficit =
      sex === 'male'
        ? testosteroneLevel < 50
        : estrogenLevel < 42 && progesteroneLevel < 26;

    // Priority A: Explicitly selected anatomical system
    if (
      (selectedSystemId === 'endocrine' &&
        (isIsolatedInMeso || activeLayers.endocrine.visible)) ||
      (isReproductiveOrganSelected &&
        (isIsolatedInMeso || activeLayers.reproductive.visible))
    ) {
      return 'endocrine';
    }
    if (
      selectedSystemId === 'immune' &&
      (isIsolatedInMeso || activeLayers.immune.visible)
    ) {
      return 'lymphatic';
    }
    if (
      selectedSystemId === 'urinary' &&
      (isIsolatedInMeso || activeLayers.urinary.visible)
    ) {
      return 'urinary';
    }
    if (
      selectedSystemId === 'digestive' &&
      (isIsolatedInMeso || activeLayers.digestive.visible)
    ) {
      return 'digestive';
    }
    if (
      selectedSystemId === 'nervous' &&
      (isIsolatedInMeso || activeLayers.nervous.visible)
    ) {
      return 'nervous';
    }
    if (
      selectedSystemId === 'respiratory' &&
      (isIsolatedInMeso || activeLayers.respiratory.visible)
    ) {
      return 'respiratory';
    }
    if (
      selectedSystemId === 'muscular' &&
      (isIsolatedInMeso || activeLayers.muscular.visible)
    ) {
      return 'muscular';
    }
    if (
      selectedSystemId === 'skeletal' &&
      (isIsolatedInMeso || activeLayers.skeletal.visible)
    ) {
      return 'skeletal';
    }

    if (isIsolatedInMeso) {
      return null;
    }

    // Priority B: Active physiological pathology/exertion on a visible macro layer
    if (
      activeLayers.endocrine.visible &&
      (adrenalineLevel > 35 ||
        thyroidLevel > 68 ||
        isSexHormoneDeficit ||
        (sex === 'female' && femaleCyclePhase !== 'follicular'))
    ) {
      return 'endocrine';
    }
    if (
      activeLayers.immune.visible &&
      (infectionLevel > 15 || pathogenCount > 0 || phagocytosedCount > 0)
    ) {
      return 'lymphatic';
    }
    if (
      activeLayers.urinary.visible &&
      (hydrationLevel < 55 ||
        bladderFill > 75 ||
        kidneyStoneSeverity > 5 ||
        bloodViscosity > 40)
    ) {
      return 'urinary';
    }
    if (
      activeLayers.digestive.visible &&
      (bloodGlucose > 125 || liverDetoxLoad > 35)
    ) {
      return 'digestive';
    }
    if (activeLayers.nervous.visible && neuralCondition !== 'healthy') {
      return 'nervous';
    }
    if (
      activeLayers.respiratory.visible &&
      (respiratoryCondition !== 'healthy' ||
        bronchoconstriction > 5 ||
        smokeExposure > 5)
    ) {
      return 'respiratory';
    }
    if (
      activeLayers.muscular.visible &&
      (muscleExertion !== 'rest' || lacticAcid > 15)
    ) {
      return 'muscular';
    }
    if (activeLayers.skeletal.visible && boneCondition !== 'healthy') {
      return 'skeletal';
    }

    return null;
  };

  const activeControlBar = resolveActiveControlBar();

  const isActivePathologyRunning = (() => {
    switch (activeControlBar) {
      case 'heart-meso':
        return ecgRhythm !== 'normal';
      case 'vessel-micro':
        return (
          hypoxiaTestActive ||
          plaqueLevel >= 35 ||
          clotSeverity >= 45 ||
          vesselObstruction > 5 ||
          vesselTearSeverity > 5
        );
      case 'skin-micro':
        return woundSeverity > 0;
      case 'respiratory':
        return (
          respiratoryCondition !== 'healthy' ||
          bronchoconstriction > 5 ||
          smokeExposure > 5
        );
      case 'nervous':
        return (
          neuralCondition !== 'healthy' ||
          cerebralPerfusion < 90 ||
          stressLevel > 35
        );
      case 'digestive':
        return bloodGlucose > 125 || liverDetoxLoad > 35;
      case 'urinary':
        return (
          hydrationLevel < 55 ||
          bladderFill > 75 ||
          kidneyStoneSeverity > 5 ||
          bloodViscosity > 40
        );
      case 'lymphatic':
        return infectionLevel > 15 || pathogenCount > 0;
      case 'endocrine':
        return (
          adrenalineLevel > 35 ||
          thyroidLevel > 68 ||
          insulinLevel > 60 ||
          (sex === 'male'
            ? testosteroneLevel < 50
            : (estrogenLevel < 42 && progesteroneLevel < 26) ||
              femaleCyclePhase !== 'follicular')
        );
      case 'skeletal':
        return (
          boneCondition !== 'healthy' ||
          fractureSeverity > 0 ||
          boneDensity < 80
        );
      case 'muscular':
        return muscleExertion !== 'rest' || lacticAcid > 15;
      default:
        return false;
    }
  })();

  const renderMicroEndocrineControls = () => {
    const isMale = sex === 'male';
    const isAdrenalineSurge = adrenalineLevel > 45;
    const isInsulinSurge = insulinLevel > 60;
    const isHyperthyroid = thyroidLevel > 68;
    const isSexHormoneDeficit = isMale
      ? testosteroneLevel < 50
      : estrogenLevel < 42 && progesteroneLevel < 26;
    const isBalanced =
      !isAdrenalineSurge &&
      !isHyperthyroid &&
      !isSexHormoneDeficit &&
      adrenalineLevel <= 25 &&
      thyroidLevel >= 38 &&
      thyroidLevel <= 62;
    const activePhaseLabel = t(
      language,
      `controls.endocrine.phase.${femaleCyclePhase}`,
    );

    return (
      <div className="space-y-1.5">
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 sm:gap-2">
          <button
            type="button"
            onClick={() => physiologyEngine.triggerAdrenalineSurge()}
            aria-pressed={isAdrenalineSurge}
            className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 text-[11px] font-bold transition-all duration-150 active:scale-95 sm:text-xs ${
              isAdrenalineSurge
                ? 'border-amber-400/85 bg-amber-500/25 text-amber-100 ring-1 ring-inset ring-amber-400/50'
                : 'border-amber-400/35 bg-[#050a14]/90 text-amber-200 hover:border-amber-400/75 hover:bg-amber-500/15 hover:text-amber-100'
            }`}
          >
            <Zap
              className="h-3.5 w-3.5 shrink-0 text-amber-300"
              aria-hidden="true"
            />
            <span className="truncate">
              {t(language, 'controls.endocrine.adrenaline')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => physiologyEngine.injectInsulinDose()}
            aria-pressed={isInsulinSurge}
            className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 text-[11px] font-bold transition-all duration-150 active:scale-95 sm:text-xs ${
              isInsulinSurge
                ? 'border-cyan-400/85 bg-cyan-500/25 text-cyan-100 ring-1 ring-inset ring-cyan-400/50'
                : 'border-cyan-400/35 bg-[#050a14]/90 text-cyan-200 hover:border-cyan-400/75 hover:bg-cyan-500/15 hover:text-cyan-100'
            }`}
          >
            <Syringe
              className="h-3.5 w-3.5 shrink-0 text-cyan-300"
              aria-hidden="true"
            />
            <span className="truncate">
              {t(language, 'controls.endocrine.insulin')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => physiologyEngine.triggerHyperthyroid()}
            aria-pressed={isHyperthyroid}
            className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 text-[11px] font-bold transition-all duration-150 active:scale-95 sm:text-xs ${
              isHyperthyroid
                ? 'border-rose-400/85 bg-rose-500/25 text-rose-100 ring-1 ring-inset ring-rose-400/50'
                : 'border-rose-400/35 bg-[#050a14]/90 text-rose-200 hover:border-rose-400/75 hover:bg-rose-500/15 hover:text-rose-100'
            }`}
          >
            <Flame
              className="h-3.5 w-3.5 shrink-0 text-rose-300"
              aria-hidden="true"
            />
            <span className="truncate">
              {t(language, 'controls.endocrine.hyperthyroid')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => physiologyEngine.restoreHormonalBalance()}
            aria-pressed={isBalanced}
            className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2 py-1.5 text-[11px] font-bold transition-all duration-150 active:scale-95 sm:text-xs ${
              isBalanced
                ? 'border-emerald-400/80 bg-emerald-500/25 text-emerald-100 ring-1 ring-inset ring-emerald-400/50'
                : 'border-emerald-400/35 bg-[#050a14]/90 text-emerald-200 hover:border-emerald-400/70 hover:bg-emerald-500/15 hover:text-emerald-100'
            }`}
          >
            <Scale
              className="h-3.5 w-3.5 shrink-0 text-emerald-300"
              aria-hidden="true"
            />
            <span className="truncate">
              {t(language, 'controls.endocrine.balance')}
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-1.5 border-t border-white/10 pt-1.5">
          <div className="flex items-center gap-2 text-[11px] text-slate-300">
            <span dir="ltr" className="font-mono font-bold text-amber-300">
              {t(language, 'controls.endocrine.adrenalineLabel')}:{' '}
              {Math.round(adrenalineLevel)}%
            </span>
            <span dir="ltr" className="font-mono font-bold text-sky-300">
              {isMale
                ? `${t(language, 'controls.endocrine.testosteroneLabel')}: ${Math.round(testosteroneLevel)}%`
                : `${t(language, 'controls.endocrine.estrogenLabel')}: ${Math.round(estrogenLevel)}%`}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {!isMale && (
              <button
                type="button"
                onClick={() => physiologyEngine.cycleFemaleHormonePhase()}
                className="inline-flex min-h-[32px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-fuchsia-400/45 bg-[#050a14]/90 px-2.5 py-1 text-[10.5px] font-bold text-fuchsia-200 transition-all duration-150 hover:border-fuchsia-400/80 hover:bg-fuchsia-500/15 active:scale-95"
              >
                <RefreshCw
                  className="h-3 w-3 shrink-0 text-fuchsia-300"
                  aria-hidden="true"
                />
                <span>{t(language, 'controls.endocrine.cyclePhase')}</span>
                <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[9.5px] font-semibold text-white">
                  {activePhaseLabel}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => physiologyEngine.triggerSexHormoneImbalance()}
              aria-pressed={isSexHormoneDeficit}
              className={`inline-flex min-h-[32px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[10.5px] font-bold transition-all duration-150 active:scale-95 ${
                isSexHormoneDeficit
                  ? 'border-violet-400/85 bg-violet-500/25 text-violet-100 ring-1 ring-inset ring-violet-400/50'
                  : 'border-violet-400/35 bg-[#050a14]/90 text-violet-200 hover:border-violet-400/75 hover:bg-violet-500/15 hover:text-violet-100'
              }`}
            >
              <TrendingDown
                className="h-3 w-3 shrink-0 text-violet-300"
                aria-hidden="true"
              />
              <span>{t(language, 'controls.endocrine.hormoneDeficit')}</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  const renderActiveControlBar = () => {
    switch (activeControlBar) {
      case 'heart-meso':
        return <HeartMesoControls />;
      case 'skin-micro':
        return <SkinMicroControls />;
      case 'vessel-micro':
        return <VesselMicroControls />;
      case 'respiratory':
        return <RespiratoryControls />;
      case 'nervous':
        return <NervousControls />;
      case 'digestive':
        return <DigestiveControls />;
      case 'urinary':
        return <UrinaryControls />;
      case 'lymphatic':
        return <LymphaticControls />;
      case 'endocrine':
        return zoomScale === 'micro' ? (
          renderMicroEndocrineControls()
        ) : (
          <EndocrineControls />
        );
      case 'skeletal':
        return <SkeletalControls />;
      case 'muscular':
        return <MuscularControls />;
      default:
        return null;
    }
  };

  const handleExpandTray = () => {
    suppressInspectorExpandUntilRef.current = performance.now() + 450;
    collapseInspectorPanelDom();
    setIsTrayExpanded(true);
  };

  const handleCollapseTray = () => {
    setIsTrayExpanded(false);
  };

  // Position cleanly at bottom-[70px] above BottomDock, or cleanly above InspectorPanel when InspectorPanel is visible
  const trayBottomPx =
    inspectorHeightPx > 0
      ? 70 + inspectorHeightPx + 8
      : !hideInspectHint
        ? 114
        : 70;

  const viewControlsLabel =
    language === 'en' ? 'View Controls' : 'کنترل‌های این نما';

  return (
    <>
      {/* Scoped overrides:
          1. Hide legacy bottom MicroViewSwitcher from App.tsx so the Clean Top Micro-Scene Strip is the sole micro switcher.
          2. Position InspectorPanel cleanly above BottomDock (bottom: calc(70px + env(safe-area-inset-bottom, 0px))).
          3. Hide the "Tap any body part to inspect" hint once the user selects any organ or enters Organ/Cell mode.
          4. Hide developer FPS pill (PerformanceBadge) by default unless showPerformanceStats is enabled in Settings.
          5. Normalize child contextual control bars inside our unified glass tray. */}
      <style>{`
        nav[role="tablist"]:not([data-micro-strip="v2"]) {
          display: none !important;
        }
        div.fixed.z-30:has(> section[aria-label]),
        div.fixed.z-30:has(> div[role="status"][aria-live="polite"]) {
          bottom: calc(70px + env(safe-area-inset-bottom, 0px)) !important;
        }
        ${
          hideInspectHint
            ? `div.fixed.z-30 > div[role="status"][aria-live="polite"] {
          display: none !important;
        }`
            : ''
        }
        ${
          !showPerformanceStats
            ? `aside[aria-label="آمار عملکرد و مدیریت حافظه سه‌بعدی"] {
          display: none !important;
        }`
            : `@media (max-width: 767px) {
          aside[aria-label="آمار عملکرد و مدیریت حافظه سه‌بعدی"] {
            bottom: calc(70px + env(safe-area-inset-bottom, 0px)) !important;
          }
        }`
        }
        .biopolis-unified-tray-body > div {
          position: static !important;
          inset: auto !important;
          width: 100% !important;
          padding: 0 !important;
          margin: 0 !important;
        }
        .biopolis-unified-tray-body > div > section {
          width: 100% !important;
          max-width: none !important;
          border: 0 !important;
          background: transparent !important;
          padding: 0 !important;
          box-shadow: none !important;
        }
      `}</style>

      {/* Ultra-Slim Edge Zoom Rail (w-10) */}
      <ZoomControls />

      {/* Clean Top Micro-Scene Switcher Strip (Micro scale only, shifts cleanly below Row 1 in Explore or Row 2 in Pro Lab) */}
      {zoomScale === 'micro' && (
        <div
          dir={dir}
          className={`pointer-events-none fixed inset-x-0 z-20 flex justify-center px-3 transition-[top] duration-150 ${
            experienceMode === 'explore'
              ? 'top-[calc(56px+env(safe-area-inset-top,0px))]'
              : 'top-[calc(94px+env(safe-area-inset-top,0px))]'
          }`}
        >
          <nav
            data-micro-strip="v2"
            aria-label={t(language, 'micro.switcherAria')}
            role="tablist"
            className="no-scrollbar pointer-events-auto inline-flex h-9 max-w-full flex-nowrap items-center gap-1 overflow-x-auto rounded-full border border-white/10 bg-slate-950/80 px-1.5 py-1 text-start text-slate-100 shadow-[0_10px_28px_rgba(2,6,23,0.72)] backdrop-blur-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {MICRO_TABS.map((tab) => {
              const isActive = activeMicroId === tab.id;
              const activeStyle = getMicroTabActiveStyle(tab.systemId, tab.id);
              const targetAnatomyId =
                tab.id === 'micro-reproductive'
                  ? getMicroPrimaryAnatomyId(tab.id, sex)
                  : (tab.microDefaultAnatomyId ??
                    tab.microMatchIds?.[0] ??
                    tab.systemId);
              const tabLabel =
                language === 'en'
                  ? tab.microTabLabelEn ??
                    t(language, `micro.tab.${tab.systemId}`, tab.microTabLabelFa)
                  : tab.microTabLabelFa ??
                    t(language, `micro.tab.${tab.systemId}`, tab.microTabLabelEn);

              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    suppressInspectorExpandUntilRef.current =
                      performance.now() + 450;
                    if (!activeLayers[tab.systemId].visible) {
                      toggleLayer(tab.systemId);
                    }
                    setSelectedAnatomyId(targetAnatomyId);
                    window.requestAnimationFrame(() => {
                      collapseInspectorPanelDom();
                    });
                  }}
                  className={`inline-flex h-7 shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full border px-2.5 text-[11px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400 sm:px-3 sm:text-xs ${
                    isActive
                      ? activeStyle
                      : 'border-transparent bg-transparent text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {renderMicroTabIcon(tab.systemId, tab.id)}
                  <span>{tabLabel}</span>
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* Unified Collapsible-by-Default Contextual Control Tray (Pro Lab only; hidden in Explore mode) */}
      {experienceMode === 'lab' && activeControlBar !== null && (
        <div
          dir={dir}
          style={{
            bottom: `calc(${trayBottomPx}px + env(safe-area-inset-bottom, 0px))`,
          }}
          className="pointer-events-none fixed inset-x-0 z-30 mx-3 flex justify-center transition-[bottom] duration-150 sm:mx-14 lg:ps-[350px] lg:pe-12"
        >
          {!isTrayExpanded ? (
            /* When Collapsed (Default): Single ultra-slim pill toggle button (~36px height) */
            <button
              type="button"
              onClick={handleExpandTray}
              aria-expanded={false}
              aria-controls="biopolis-contextual-control-tray"
              className="pointer-events-auto inline-flex h-9 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-cyan-400/25 bg-slate-950/80 px-4 text-xs font-bold text-cyan-100 shadow-[0_12px_32px_rgba(2,6,23,0.75)] backdrop-blur-xl transition-all duration-150 hover:border-cyan-400/55 hover:bg-slate-900/90 hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              <SlidersHorizontal
                className="h-3.5 w-3.5 shrink-0 text-cyan-300"
                aria-hidden="true"
              />
              <span>
                {language === 'en'
                  ? 'View Controls ▴'
                  : 'کنترل‌های این نما ▴'}
              </span>
              {isActivePathologyRunning && (
                <span
                  aria-hidden="true"
                  className="relative flex h-2 w-2 shrink-0"
                >
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-80" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-400" />
                </span>
              )}
            </button>
          ) : (
            /* When Expanded: Compact scrollable glass tray (max-h-[34dvh]) with clear collapse header (▾) */
            <section
              id="biopolis-contextual-control-tray"
              aria-label={viewControlsLabel}
              onPointerDownCapture={() => {
                suppressInspectorExpandUntilRef.current =
                  performance.now() + 450;
              }}
              onClickCapture={() => {
                suppressInspectorExpandUntilRef.current =
                  performance.now() + 450;
              }}
              className="pointer-events-auto max-h-[34dvh] w-full max-w-xl overflow-y-auto rounded-2xl border border-white/10 bg-slate-950/90 p-2.5 text-start text-slate-100 shadow-[0_18px_48px_rgba(2,6,23,0.85)] backdrop-blur-xl"
            >
              {/* Compact Tray Header with Collapse Button (▾) */}
              <div className="mb-2 flex items-center justify-between gap-2 border-b border-white/10 pb-1.5">
                <button
                  type="button"
                  onClick={handleCollapseTray}
                  className="inline-flex min-w-0 flex-1 items-center gap-1.5 text-start text-xs font-bold text-cyan-100 transition-colors hover:text-white"
                >
                  <SlidersHorizontal
                    className="h-3.5 w-3.5 shrink-0 text-cyan-300"
                    aria-hidden="true"
                  />
                  <span className="truncate">
                    {language === 'en'
                      ? 'View Controls ▾'
                      : 'کنترل‌های این نما ▾'}
                  </span>
                  {isActivePathologyRunning && (
                    <span
                      aria-hidden="true"
                      className="relative flex h-2 w-2 shrink-0"
                    >
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-80" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-400" />
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleCollapseTray}
                  aria-label={
                    language === 'en'
                      ? 'Collapse view controls'
                      : 'جمع کردن کنترل‌های این نما'
                  }
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-slate-900/80 text-slate-300 transition-all duration-150 hover:border-cyan-400/50 hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400"
                >
                  {isTrayExpanded ? (
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              {/* Active System / Meso / Micro Controls Body */}
              <div className="biopolis-unified-tray-body">
                {renderActiveControlBar()}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Unified Bottom Glassmorphic Navigation Dock (z-20) */}
      <BottomDock />

      <InterventionBar />
      <ScenarioHost />
      <AnatomyAtlasModal />
      <OnboardingTour />
      <DeathReportModal />
    </>
  );
}

export default ContextualControlsHost;
