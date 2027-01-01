import { Suspense, lazy, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Pause,
  Pill,
  RotateCcw,
  Settings,
  Target,
  Volume2,
  VolumeX,
  Wind,
  Zap,
} from 'lucide-react';
import { bioAudioEngine } from './core/bioAudio';
import { gameStore, useGameStore } from './core/gameStore';
import { initNativeBridge } from './core/nativeBridge';
import { physiologyEngine } from './core/physiology';
import { SEX_PROFILE_LIST } from './data/sexProfiles';
import { LANGUAGE_META, t } from './i18n/translations';
import BioScene from './scene/BioScene';
import AnatomyAtlasModal from './ui/AnatomyAtlasModal';
import AppMenuDrawer from './ui/AppMenuDrawer';
import ContextualControlsHost from './ui/ContextualControlsHost';
import DominoChainBanner from './ui/DominoChainBanner';
import ECGMonitor from './ui/ECGMonitor';
import InspectorPanel from './ui/InspectorPanel';
import LayerManager from './ui/LayerManager';
import MicroViewSwitcher from './ui/MicroViewSwitcher';
import PauseSettingsModal from './ui/PauseSettingsModal';
import PerformanceBadge from './ui/PerformanceBadge';
import TouchDebugBadge from './ui/TouchDebugBadge';
import ScenarioHost from './ui/ScenarioHost';
import StartMenu from './ui/StartMenu';
import VitalsHUD from './ui/VitalsHUD';
import ZoomHUD from './ui/ZoomHUD';
import BioSkillTreeModal from './ui/gameplay/BioSkillTreeModal';
const ClinicalCardiologyEcgModal = lazy(() => import('./ui/gameplay/ClinicalCardiologyEcgModal'));
const ClinicalDiagnosticsModal = lazy(() => import('./ui/gameplay/ClinicalDiagnosticsModal'));
const ClinicalEndocrinologyModal = lazy(() => import('./ui/gameplay/ClinicalEndocrinologyModal'));
const ClinicalHematologyImmModal = lazy(() => import('./ui/gameplay/ClinicalHematologyImmModal'));
const ClinicalHepatologyGiModal = lazy(() => import('./ui/gameplay/ClinicalHepatologyGiModal'));
const ClinicalIcuAbgModal = lazy(() => import('./ui/gameplay/ClinicalIcuAbgModal'));
const ClinicalNephrologyModal = lazy(() => import('./ui/gameplay/ClinicalNephrologyModal'));
const ClinicalNeuroIcuModal = lazy(() => import('./ui/gameplay/ClinicalNeuroIcuModal'));
const ClinicalPharmacologyModal = lazy(() => import('./ui/gameplay/ClinicalPharmacologyModal'));
const ClinicalToxicologyModal = lazy(() => import('./ui/gameplay/ClinicalToxicologyModal'));
const ClinicalInfectiousSepsisModal = lazy(() => import('./ui/gameplay/ClinicalInfectiousSepsisModal'));
const ClinicalTraumaBurnsModal = lazy(() => import('./ui/gameplay/ClinicalTraumaBurnsModal'));
const ClinicalObstetricsModal = lazy(() => import('./ui/gameplay/ClinicalObstetricsModal'));
const ClinicalOncologyEmergenciesModal = lazy(() => import('./ui/gameplay/ClinicalOncologyEmergenciesModal'));
const ClinicalPediatricsNicuModal = lazy(() => import('./ui/gameplay/ClinicalPediatricsNicuModal'));
const ClinicalPerioperativeAnesthesiaModal = lazy(() => import('./ui/gameplay/ClinicalPerioperativeAnesthesiaModal'));
const ClinicalVascularEmergenciesModal = lazy(() => import('./ui/gameplay/ClinicalVascularEmergenciesModal'));
const ClinicalEnvironmentalEmergenciesModal = lazy(() => import('./ui/gameplay/ClinicalEnvironmentalEmergenciesModal'));
const ClinicalAutoimmuneRheumModal = lazy(() => import('./ui/gameplay/ClinicalAutoimmuneRheumModal'));
const ClinicalCriticalCareModsModal = lazy(() => import('./ui/gameplay/ClinicalCriticalCareModsModal'));
const ClinicalTransplantImmModal = lazy(() => import('./ui/gameplay/ClinicalTransplantImmModal'));
const ClinicalPulmPhModal = lazy(() => import('./ui/gameplay/ClinicalPulmPhModal'));
const ClinicalNeuromuscularAutoModal = lazy(() => import('./ui/gameplay/ClinicalNeuromuscularAutoModal'));
const ClinicalUrologyPelvicModal = lazy(() => import('./ui/gameplay/ClinicalUrologyPelvicModal'));
const ClinicalOphthalmologyEntModal = lazy(() => import('./ui/gameplay/ClinicalOphthalmologyEntModal'));
const ClinicalPsychiatryNeurobehavioralModal = lazy(() => import('./ui/gameplay/ClinicalPsychiatryNeurobehavioralModal'));
const ClinicalOrthopedicsSpineModal = lazy(() => import('./ui/gameplay/ClinicalOrthopedicsSpineModal'));
import CodeRedHUD from './ui/gameplay/CodeRedHUD';
import EmergencyCampaignModal from './ui/gameplay/EmergencyCampaignModal';
import HallOfFameModal from './ui/gameplay/HallOfFameModal';
import HeroControlHUD from './ui/gameplay/HeroControlHUD';
import TraineeProfileModal from './ui/gameplay/TraineeProfileModal';
import { useV2ExpansionStore, v2ExpansionStore } from './gameplay/v2ExpansionStore';
import AnatomyCutawayBar from './ui/gameplay/AnatomyCutawayBar';

const AnatomySpotlightModal = lazy(() => import('./ui/gameplay/AnatomySpotlightModal'));
const AutismCalmWorldModal = lazy(() => import('./ui/gameplay/AutismCalmWorldModal'));
const KonkoorBioLeagueModal = lazy(() => import('./ui/gameplay/KonkoorBioLeagueModal'));
const DayInBioPolisModal = lazy(() => import('./ui/gameplay/DayInBioPolisModal'));
const OpenBioSandboxModal = lazy(() => import('./ui/gameplay/OpenBioSandboxModal'));
const DailyMotivationModal = lazy(() => import('./ui/gameplay/DailyMotivationModal'));
const GloryCardModal = lazy(() => import('./ui/gameplay/GloryCardModal'));
const SponsorDemoModal = lazy(() => import('./ui/gameplay/SponsorDemoModal'));
const ReleaseV2HubModal = lazy(() => import('./ui/gameplay/ReleaseV2HubModal'));
const TraditionalModernBridgeModal = lazy(() => import('./ui/gameplay/TraditionalModernBridgeModal'));
const BiomechanicsSportsModal = lazy(() => import('./ui/gameplay/BiomechanicsSportsModal'));
const FamilyFirstAidModal = lazy(() => import('./ui/gameplay/FamilyFirstAidModal'));
const AnatomyMasteryModal = lazy(() => import('./ui/gameplay/AnatomyMasteryModal'));
const NutritionMetabolicModal = lazy(() => import('./ui/gameplay/NutritionMetabolicModal'));
const CircadianSleepModal = lazy(() => import('./ui/gameplay/CircadianSleepModal'));
const NeuroMemoryModal = lazy(() => import('./ui/gameplay/NeuroMemoryModal'));
const CardioWellnessModal = lazy(() => import('./ui/gameplay/CardioWellnessModal'));
const MicrobiomeImmuneModal = lazy(() => import('./ui/gameplay/MicrobiomeImmuneModal'));
const BreathStressModal = lazy(() => import('./ui/gameplay/BreathStressModal'));
const SensoryHealthModal = lazy(() => import('./ui/gameplay/SensoryHealthModal'));
const HormoneBalanceModal = lazy(() => import('./ui/gameplay/HormoneBalanceModal'));
const HolisticDashboardModal = lazy(() => import('./ui/gameplay/HolisticDashboardModal'));
const SkinUvHealingModal = lazy(() => import('./ui/gameplay/SkinUvHealingModal'));
const LabBiomarkerModal = lazy(() => import('./ui/gameplay/LabBiomarkerModal'));
const LongevityCellularModal = lazy(() => import('./ui/gameplay/LongevityCellularModal'));
const MedicationSafetyModal = lazy(() => import('./ui/gameplay/MedicationSafetyModal'));
const OralSystemicModal = lazy(() => import('./ui/gameplay/OralSystemicModal'));
const EnvAirHeatModal = lazy(() => import('./ui/gameplay/EnvAirHeatModal'));
const GeneticsEpigeneticsModal = lazy(() => import('./ui/gameplay/GeneticsEpigeneticsModal'));
const VaccineImmunityModal = lazy(() => import('./ui/gameplay/VaccineImmunityModal'));
const ClassroomChallengeModal = lazy(() => import('./ui/gameplay/ClassroomChallengeModal'));
const LifeSyncCommandModal = lazy(() => import('./ui/gameplay/LifeSyncCommandModal'));
const EducatorStudioModal = lazy(() => import('./ui/gameplay/EducatorStudioModal'));
const GrandFinale210Modal = lazy(() => import('./ui/gameplay/GrandFinale210Modal'));
const RoleOnboardingModal = lazy(() => import('./ui/gameplay/RoleOnboardingModal'));
const StoryOverlayHUD = lazy(() => import('./ui/gameplay/StoryOverlayHUD'));
const QuickStartRibbon = lazy(() => import('./ui/gameplay/QuickStartRibbon'));
import LazyModalBoundary from './ui/gameplay/LazyModalBoundary';

export default function App() {
  const screen = useGameStore((s) => s.screen);
  const sex = useGameStore((s) => s.sex);
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const activeGameMode = useGameStore((s) => s.activeGameMode);
  const activeScenarioId = useGameStore((s) => s.activeScenarioId);
  const scenarioStatus = useGameStore((s) => s.scenarioStatus);
  const isAtlasModalOpen = useGameStore((s) => s.isAtlasModalOpen);
  const isClinicalPharmacologyOpen = useGameStore((s) => s.isClinicalPharmacologyOpen);
  const isClinicalIcuAbgOpen = useGameStore((s) => s.isClinicalIcuAbgOpen);
  const isClinicalCardiologyEcgOpen = useGameStore((s) => s.isClinicalCardiologyEcgOpen);
  const isSettingsModalOpen = useGameStore((s) => s.isSettingsModalOpen);
  const setScreen = useGameStore((s) => s.setScreen);
  const setSex = useGameStore((s) => s.setSex);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const setScenarioModalOpen = useGameStore((s) => s.setScenarioModalOpen);
  const setAtlasModalOpen = useGameStore((s) => s.setAtlasModalOpen);
  const setClinicalPharmacologyOpen = useGameStore((s) => s.setClinicalPharmacologyOpen);
  const setClinicalIcuAbgOpen = useGameStore((s) => s.setClinicalIcuAbgOpen);
  const setClinicalCardiologyEcgOpen = useGameStore((s) => s.setClinicalCardiologyEcgOpen);
  const setSettingsModalOpen = useGameStore((s) => s.setSettingsModalOpen);
  const resetStore = useGameStore((s) => s.resetStore);

  const activeV2Modal = useV2ExpansionStore((state) => state.activeV2Modal);
  const roleProfile = useV2ExpansionStore((state) => state.progress.roleProfile);
  const safetyAccepted = useV2ExpansionStore((state) => state.progress.safetyDisclaimerAccepted);
  useEffect(() => {
    if (screen === 'playing' && roleProfile === 'unset' && !safetyAccepted && activeV2Modal === 'none') {
      v2ExpansionStore.openV2Modal('roleOnboarding');
    }
  }, [screen, roleProfile, safetyAccepted, activeV2Modal]);
  const dir = LANGUAGE_META[language].dir;

  useEffect(() => {
    const cleanupNativeBridge = initNativeBridge({
      closeTopOverlay: () => {
        if (v2ExpansionStore.closeV2Modal()) {
          return true;
        }
        const s = gameStore.getState();
        if (s.isHallOfFameOpen) {
          s.setHallOfFameOpen(false);
          return true;
        }
        if (s.isProfileModalOpen) {
          s.setProfileModalOpen(false);
          return true;
        }
        if (s.isSkillTreeOpen) {
          s.setSkillTreeOpen(false);
          return true;
        }
        if (s.isMenuDrawerOpen) {
          s.setMenuDrawerOpen(false);
          return true;
        }
        if (s.isEmergencyCampaignOpen) {
          s.setEmergencyCampaignOpen(false);
          return true;
        }
        if (s.isClinicalDiagnosticsOpen) {
          s.setClinicalDiagnosticsOpen(false);
          return true;
        }
        if (s.isClinicalPharmacologyOpen) {
          s.setClinicalPharmacologyOpen(false);
          return true;
        }
        if (s.isClinicalIcuAbgOpen) {
          s.setClinicalIcuAbgOpen(false);
          return true;
        }
        if (s.isClinicalCardiologyEcgOpen) {
          s.setClinicalCardiologyEcgOpen(false);
          return true;
        }
        if (s.isClinicalNeuroIcuOpen) {
          s.setClinicalNeuroIcuOpen(false);
          return true;
        }
        if (s.isClinicalNephrologyOpen) {
          s.setClinicalNephrologyOpen(false);
          return true;
        }
        if (s.isClinicalEndocrinologyOpen) {
          s.setClinicalEndocrinologyOpen(false);
          return true;
        }
        if (s.isClinicalHepatologyGiOpen) {
          s.setClinicalHepatologyGiOpen(false);
          return true;
        }
        if (s.isClinicalHematologyImmOpen) {
          s.setClinicalHematologyImmOpen(false);
          return true;
        }
        if (s.isClinicalToxicologyOpen) {
          s.setClinicalToxicologyOpen(false);
          return true;
        }
        if (s.isClinicalInfectiousSepsisOpen) {
          s.setClinicalInfectiousSepsisOpen(false);
          return true;
        }
        if (s.isClinicalTraumaBurnsOpen) {
          s.setClinicalTraumaBurnsOpen(false);
          return true;
        }
        if (s.isClinicalObstetricsOpen) {
          s.setClinicalObstetricsOpen(false);
          return true;
        }
        if (s.isClinicalPediatricsNicuOpen) {
          s.setClinicalPediatricsNicuOpen(false);
          return true;
        }
        if (s.isClinicalPerioperativeAnesthesiaOpen) {
          s.setClinicalPerioperativeAnesthesiaOpen(false);
          return true;
        }
        if (s.isClinicalOncologyEmergenciesOpen) {
          s.setClinicalOncologyEmergenciesOpen(false);
          return true;
        }
        if (s.isClinicalVascularEmergenciesOpen) {
          s.setClinicalVascularEmergenciesOpen(false);
          return true;
        }
        if (s.isClinicalEnvironmentalEmergenciesOpen) {
          s.setClinicalEnvironmentalEmergenciesOpen(false);
          return true;
        }
        if (s.isClinicalAutoimmuneRheumOpen) {
          s.setClinicalAutoimmuneRheumOpen(false);
          return true;
        }
        if (s.isClinicalCriticalCareModsOpen) {
          s.setClinicalCriticalCareModsOpen(false);
          return true;
        }
        if (s.isClinicalTransplantImmOpen) {
          s.setClinicalTransplantImmOpen(false);
          return true;
        }
        if (s.isClinicalPulmPhOpen) {
          s.setClinicalPulmPhOpen(false);
          return true;
        }
        if (s.isClinicalNeuromuscularAutoOpen) {
          s.setClinicalNeuromuscularAutoOpen(false);
          return true;
        }
        if (s.isClinicalUrologyPelvicOpen) {
          s.setClinicalUrologyPelvicOpen(false);
          return true;
        }
        if (s.isClinicalOphthalmologyEntOpen) {
          s.setClinicalOphthalmologyEntOpen(false);
          return true;
        }
        if (s.isClinicalPsychiatryNeuroOpen) {
          s.setClinicalPsychiatryNeuroOpen(false);
          return true;
        }
        if (s.isClinicalOrthopedicsSpineOpen) {
          s.setClinicalOrthopedicsSpineOpen(false);
          return true;
        }
        if (
          s.isAtlasModalOpen ||
          s.isScenarioModalOpen ||
          s.isSettingsModalOpen ||
          s.isDominoPanelOpen ||
          s.isInterventionBarOpen ||
          s.isLayerManagerOpen ||
          s.isEmergencyModalOpen
        ) {
          s.closeAllOverlays();
          return true;
        }
        if (s.isOnboardingOpen) {
          s.skipOnboarding();
          return true;
        }
        if (s.activeGameMode === 'code_red_115') {
          if (s.codeRedPerspective === 'internal_dive') {
            s.setCodeRedPerspective('external_body');
            return true;
          }
          s.exitCodeRed115();
          return true;
        }
        if (s.activeGameMode === 'hero_arena') {
          s.exitHeroArena();
          return true;
        }
        if (s.screen === 'paused' || s.screen === 'gameover') {
          s.setScreen('menu');
          return true;
        }
        return false;
      },
      returnToMenu: () => {
        const s = gameStore.getState();
        if (s.activeGameMode === 'code_red_115') {
          if (s.codeRedPerspective === 'internal_dive') {
            s.setCodeRedPerspective('external_body');
            return;
          }
          s.exitCodeRed115();
          return;
        }
        if (s.screen === 'playing') {
          s.setScreen('paused');
        } else {
          s.setScreen('menu');
        }
      },
      isPlaying: () => gameStore.getState().screen === 'playing',
    });

    return () => {
      cleanupNativeBridge();
    };
  }, []);

  useEffect(() => {
    physiologyEngine.setSexBaseline(sex);
  }, [sex]);

  useEffect(() => {
    if (screen !== 'playing') {
      return;
    }

    let animationFrameId = 0;
    let lastTimestamp: number | null = null;

    const startTickLoop = () => {
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
      }
      if (document.hidden) {
        lastTimestamp = null;
        return;
      }
      lastTimestamp = null;
      animationFrameId = window.requestAnimationFrame(step);
    };

    const step = (timestamp: number) => {
      if (document.hidden) {
        animationFrameId = 0;
        lastTimestamp = null;
        return;
      }
      if (lastTimestamp !== null) {
        const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.1);
        physiologyEngine.tick(dt);
      }
      lastTimestamp = timestamp;
      animationFrameId = window.requestAnimationFrame(step);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (animationFrameId) {
          window.cancelAnimationFrame(animationFrameId);
          animationFrameId = 0;
        }
        lastTimestamp = null;
      } else {
        startTickLoop();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    startTickLoop();

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
      }
    };
  }, [screen]);

  if (screen === 'menu') {
    return (
      <>
        <StartMenu />
        <ScenarioHost />
        <AnatomyAtlasModal />
        <AppMenuDrawer />
        <TraineeProfileModal />
        <HallOfFameModal />
        <EmergencyCampaignModal />
        <AnatomyCutawayBar />
      <Suspense fallback={null}>
      <ClinicalDiagnosticsModal />
        <ClinicalPharmacologyModal />
        <ClinicalIcuAbgModal />
        <ClinicalCardiologyEcgModal />
        <ClinicalNeuroIcuModal />
        <ClinicalNephrologyModal />
        <ClinicalEndocrinologyModal />
        <ClinicalHepatologyGiModal />
        <ClinicalHematologyImmModal />
        <ClinicalToxicologyModal />
        <ClinicalInfectiousSepsisModal />
        <ClinicalTraumaBurnsModal />
        <ClinicalObstetricsModal />
        <ClinicalPediatricsNicuModal />
        <ClinicalPerioperativeAnesthesiaModal />
        <ClinicalOncologyEmergenciesModal />
        <ClinicalVascularEmergenciesModal />
        <ClinicalEnvironmentalEmergenciesModal />
        <ClinicalAutoimmuneRheumModal />
        <ClinicalCriticalCareModsModal />
        <ClinicalTransplantImmModal />
        <ClinicalPulmPhModal />
        <ClinicalNeuromuscularAutoModal />
        <ClinicalUrologyPelvicModal />
        <ClinicalOphthalmologyEntModal />
        <ClinicalPsychiatryNeurobehavioralModal />
      </Suspense>
      </>
    );
  }

  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  if (screen === 'gameover') {
    return (
      <div
        dir={dir}
        className="flex h-[100dvh] w-screen items-center justify-center overflow-y-auto select-none overscroll-none bg-[#050a14] p-6 text-slate-100"
      >
        <section className="w-full max-w-md rounded-2xl border border-rose-400/35 bg-[#0a1224] p-6 text-center shadow-[0_24px_64px_rgba(2,6,23,0.8)]">
          <h1 className="text-xl font-bold text-rose-200">
            {t(language, 'gameover.title')}
          </h1>
          <p className="mt-2 text-xs leading-6 text-slate-300">
            {t(language, 'gameover.description')}
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                physiologyEngine.reset(sex);
                setScreen('playing');
              }}
              className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-cyan-400/60 bg-cyan-500/15 px-4 py-2 text-xs font-bold text-cyan-100 transition-all duration-150 hover:border-cyan-300 hover:bg-cyan-500/25 active:scale-95"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t(language, 'gameover.restart')}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                resetStore();
                physiologyEngine.reset('male');
              }}
              className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border border-[#1b2a47] bg-[#050a14] px-4 py-2 text-xs font-semibold text-slate-200 transition-all duration-150 hover:border-cyan-400/45 hover:text-cyan-200 active:scale-95"
            >
              <BackIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t(language, 'gameover.backToMenu')}</span>
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div
      dir={dir}
      className="relative h-[100dvh] w-screen overflow-hidden select-none overscroll-none bg-[#050a14] text-slate-100"
    >
      {/* Full-Screen 3D WebGL Renderer Behind HUD */}
      {(screen === 'playing' || screen === 'paused') && <BioScene />}

      {/* Phase 61: Cellular Heroes Direct Control HUD (hides standard simulator HUD while active) */}
      {activeGameMode === 'hero_arena' && <HeroControlHUD />}

      {/* Phase 71: Chapter 8 Start — Code Red 115 EMS Dual-World HUD */}
      {activeGameMode === 'code_red_115' && <CodeRedHUD />}

      {/* Pointer-Transparent Top HUD Overlay Layer with Safe-Area Top Inset */}
      {activeGameMode === 'simulator' && (
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20 px-[max(0.5rem,env(safe-area-inset-left,0px))] pt-[max(0.5rem,env(safe-area-inset-top,0px))] sm:px-4 sm:pt-[max(0.75rem,env(safe-area-inset-top,0px))]">
        <div className="mx-auto flex max-w-[1600px] flex-col items-center gap-1.5">
          {/* Single Slim Top Control Row (min-h-[40px], gap-1.5) */}
          <header className="pointer-events-none flex min-h-[44px] w-full items-center justify-between gap-1.5">
            {/* Start: Compact Back to Menu + Challenges + Atlas Switcher Buttons */}
            <div className="pointer-events-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
              <button
                type="button"
                onClick={() => setScreen('menu')}
                title={t(language, 'menu.backToMainMenu')}
                aria-label={t(language, 'menu.backToMainMenu')}
                className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-cyan-400/25 bg-[#0a1224]/90 px-2.5 text-xs font-semibold text-slate-100 shadow-[0_8px_24px_rgba(2,6,23,0.55)] backdrop-blur-md transition-all duration-150 hover:border-cyan-400/50 hover:text-cyan-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 active:scale-95 sm:px-3"
              >
                <BackIcon className="h-3.5 w-3.5 shrink-0 text-cyan-300" aria-hidden="true" />
                <span className="hidden min-[380px]:inline">{t(language, 'menu.backToMenu')}</span>
              </button>

              <button
                type="button"
                onClick={() => setScenarioModalOpen(true)}
                title={t(language, 'challengesTitle')}
                aria-label={t(language, 'challengesTitle')}
                aria-haspopup="dialog"
                className={`inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 text-xs font-semibold shadow-[0_8px_24px_rgba(2,6,23,0.55)] backdrop-blur-md transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 active:scale-95 sm:px-3 ${
                  activeScenarioId && scenarioStatus === 'active'
                    ? 'border-emerald-400/65 bg-emerald-500/20 text-emerald-100 ring-1 ring-inset ring-emerald-400/35 hover:border-emerald-300 hover:bg-emerald-500/30'
                    : 'border-emerald-400/30 bg-[#0a1224]/90 text-slate-100 hover:border-emerald-400/60 hover:text-emerald-200'
                }`}
              >
                <Target className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
                <span className="hidden sm:inline">{t(language, 'menu.challenges')}</span>
              </button>

              <button
                type="button"
                onClick={() => setAtlasModalOpen(true)}
                title={t(language, 'atlasTitle')}
                aria-label={t(language, 'atlasTitle')}
                aria-haspopup="dialog"
                aria-expanded={isAtlasModalOpen}
                className={`inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 text-xs font-semibold shadow-[0_8px_24px_rgba(2,6,23,0.55)] backdrop-blur-md transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 active:scale-95 sm:px-3 ${
                  isAtlasModalOpen
                    ? 'border-cyan-400/65 bg-cyan-500/20 text-cyan-100 ring-1 ring-inset ring-cyan-400/35 hover:border-cyan-300 hover:bg-cyan-500/30'
                    : 'border-cyan-400/30 bg-[#0a1224]/90 text-slate-100 hover:border-cyan-400/60 hover:text-cyan-200'
                }`}
              >
                <BookOpen className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                <span className="hidden sm:inline">{t(language, 'atlasBtnShort')}</span>
              </button>

              <button
                type="button"
                onClick={() => setClinicalPharmacologyOpen(true)}
                title={t(language, 'clinicalPharmacology.title')}
                aria-label={t(language, 'clinicalPharmacology.title')}
                aria-haspopup="dialog"
                aria-expanded={isClinicalPharmacologyOpen}
                className={`hidden min-h-[40px] min-w-[40px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 text-xs font-semibold shadow-[0_8px_24px_rgba(2,6,23,0.55)] backdrop-blur-md transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 active:scale-95 md:inline-flex sm:px-3 ${
                  isClinicalPharmacologyOpen
                    ? 'border-indigo-400/65 bg-indigo-500/20 text-indigo-100 ring-1 ring-inset ring-indigo-400/35 hover:border-indigo-300 hover:bg-indigo-500/30'
                    : 'border-indigo-400/30 bg-[#0a1224]/90 text-slate-100 hover:border-indigo-400/60 hover:text-indigo-200'
                }`}
              >
                <Pill className="h-4 w-4 shrink-0 text-indigo-300" aria-hidden="true" />
                <span className="hidden lg:inline">{t(language, 'clinicalPharmacology.shortBtn')}</span>
              </button>

              <button
                type="button"
                onClick={() => setClinicalIcuAbgOpen(true)}
                title={t(language, 'clinicalIcuAbg.title')}
                aria-label={t(language, 'clinicalIcuAbg.title')}
                aria-haspopup="dialog"
                aria-expanded={isClinicalIcuAbgOpen}
                className={`hidden min-h-[40px] min-w-[40px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 text-xs font-semibold shadow-[0_8px_24px_rgba(2,6,23,0.55)] backdrop-blur-md transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 active:scale-95 md:inline-flex sm:px-3 ${
                  isClinicalIcuAbgOpen
                    ? 'border-sky-400/65 bg-sky-500/20 text-sky-100 ring-1 ring-inset ring-sky-400/35 hover:border-sky-300 hover:bg-sky-500/30'
                    : 'border-sky-400/30 bg-[#0a1224]/90 text-slate-100 hover:border-sky-400/60 hover:text-sky-200'
                }`}
              >
                <Wind className="h-4 w-4 shrink-0 text-sky-300" aria-hidden="true" />
                <span className="hidden lg:inline">{t(language, 'clinicalIcuAbg.shortBtn')}</span>
              </button>

              <button
                type="button"
                onClick={() => setClinicalCardiologyEcgOpen(true)}
                title={t(language, 'clinicalCardiologyEcg.title')}
                aria-label={t(language, 'clinicalCardiologyEcg.title')}
                aria-haspopup="dialog"
                aria-expanded={isClinicalCardiologyEcgOpen}
                className={`hidden min-h-[40px] min-w-[40px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 text-xs font-semibold shadow-[0_8px_24px_rgba(2,6,23,0.55)] backdrop-blur-md transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-400 active:scale-95 md:inline-flex sm:px-3 ${
                  isClinicalCardiologyEcgOpen
                    ? 'border-fuchsia-400/65 bg-fuchsia-500/20 text-fuchsia-100 ring-1 ring-inset ring-fuchsia-400/35 hover:border-fuchsia-300 hover:bg-fuchsia-500/30'
                    : 'border-fuchsia-400/30 bg-[#0a1224]/90 text-slate-100 hover:border-fuchsia-400/60 hover:text-fuchsia-200'
                }`}
              >
                <Zap className="h-4 w-4 shrink-0 text-fuchsia-300" aria-hidden="true" />
                <span className="hidden xl:inline">{t(language, 'clinicalCardiologyEcg.shortBtn')}</span>
              </button>
            </div>

            {/* Center: Compact [مرد | زن / Male | Female] Segmented Pill */}
            <div
              role="radiogroup"
              aria-label={t(language, 'sex.liveSwitchAria')}
              className="pointer-events-auto inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl border border-cyan-400/25 bg-[#0a1224]/90 p-1 shadow-[0_8px_24px_rgba(2,6,23,0.55)] backdrop-blur-md"
            >
              {SEX_PROFILE_LIST.map((profile) => {
                const isSelected = sex === profile.id;
                const isMale = profile.id === 'male';
                const activeToggleClass = isMale
                  ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-inset ring-cyan-400/55'
                  : 'bg-rose-500/20 text-rose-200 ring-1 ring-inset ring-rose-400/55';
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
                    className={`min-h-[30px] shrink-0 whitespace-nowrap rounded-lg px-2.5 text-xs font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-95 sm:px-3 ${
                      isMale
                        ? 'focus-visible:outline-cyan-400'
                        : 'focus-visible:outline-rose-400'
                    } ${
                      isSelected
                        ? activeToggleClass
                        : 'text-slate-400 hover:bg-[#101b31] hover:text-slate-100'
                    }`}
                  >
                    {shortLabel}
                  </button>
                );
              })}
            </div>

            {/* End: Compact One-Tap Sound Mute/Unmute + Pause / Settings Controls */}
            <div className="pointer-events-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
              <button
                type="button"
                onClick={() => {
                  bioAudioEngine.unlock();
                  toggleSound();
                }}
                aria-pressed={soundEnabled}
                title={
                  soundEnabled
                    ? t(language, 'audioMuteAria')
                    : t(language, 'audioUnmuteAria')
                }
                aria-label={
                  soundEnabled
                    ? t(language, 'audioMuteAria')
                    : t(language, 'audioUnmuteAria')
                }
                className={`inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border shadow-[0_8px_24px_rgba(2,6,23,0.55)] backdrop-blur-md transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 active:scale-95 ${
                  soundEnabled
                    ? 'border-emerald-400/40 bg-[#0a1224]/90 text-emerald-300 hover:border-emerald-300 hover:bg-emerald-500/20'
                    : 'border-slate-500/35 bg-[#0a1224]/90 text-slate-400 hover:border-rose-400/50 hover:text-rose-200'
                }`}
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setScreen('paused')}
                title={t(language, 'menu.pauseAndSettings')}
                aria-label={t(language, 'menu.pauseAndSettings')}
                className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl border border-cyan-400/40 bg-[#0a1224]/90 px-2.5 text-cyan-200 shadow-[0_8px_24px_rgba(2,6,23,0.55)] backdrop-blur-md transition-all duration-150 hover:border-cyan-300 hover:bg-cyan-500/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 active:scale-95"
              >
                <Pause className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span aria-hidden="true" className="h-3 w-px bg-cyan-400/25" />
                <Settings className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </header>

          {/* Directly Below Top Bar: Slim VitalsHUD Strip (transparent pass-through sides) */}
          <div className="pointer-events-none flex w-full justify-center">
            <VitalsHUD />
          </div>

          {/* Directly Beneath VitalsHUD: Slim Collapsible ECG Oscilloscope Monitor (transparent pass-through sides) */}
          <div className="pointer-events-none flex w-full justify-center">
            <ECGMonitor />
          </div>

          {/* Directly Beneath ECGMonitor: Pointer-Transparent Domino Chain Banner */}
          {(screen === 'playing' || screen === 'paused') && (
            <div className="pointer-events-none flex w-full justify-center">
              <DominoChainBanner />
            </div>
          )}
        </div>
      </div>
      )}

      {/* Floating Simulator HUD Panels (hidden during Cellular Hero Arena) */}
      {activeGameMode === 'simulator' && (screen === 'playing' || screen === 'paused') && <ZoomHUD />}
      {activeGameMode === 'simulator' && (screen === 'playing' || screen === 'paused') && <PerformanceBadge />}
      {(screen === 'playing' || screen === 'paused') && <TouchDebugBadge />}
      {activeGameMode === 'simulator' && (screen === 'playing' || screen === 'paused') && <MicroViewSwitcher />}
      {activeGameMode === 'simulator' && (screen === 'playing' || screen === 'paused') && (
        <ContextualControlsHost />
      )}
      {activeGameMode === 'simulator' && (screen === 'playing' || screen === 'paused') && <InspectorPanel />}
      {activeGameMode === 'simulator' && (screen === 'playing' || screen === 'paused') && <LayerManager />}
      {screen === 'paused' && <PauseSettingsModal variant="pause" />}
      {isSettingsModalOpen && (
        <PauseSettingsModal
          variant="settings"
          onClose={() => setSettingsModalOpen(false)}
        />
      )}
      <AppMenuDrawer />
      <BioSkillTreeModal />
      <TraineeProfileModal />
      <HallOfFameModal />
      <EmergencyCampaignModal />
      <Suspense fallback={null}>
      <ClinicalDiagnosticsModal />
      <ClinicalPharmacologyModal />
      <ClinicalIcuAbgModal />
      <ClinicalCardiologyEcgModal />
      <ClinicalNeuroIcuModal />
      <ClinicalNephrologyModal />
      <ClinicalEndocrinologyModal />
      <ClinicalHepatologyGiModal />
      <ClinicalHematologyImmModal />
      <ClinicalToxicologyModal />
      <ClinicalInfectiousSepsisModal />
      <ClinicalTraumaBurnsModal />
      <ClinicalObstetricsModal />
      <ClinicalPediatricsNicuModal />
      <ClinicalPerioperativeAnesthesiaModal />
      <ClinicalOncologyEmergenciesModal />
      <ClinicalVascularEmergenciesModal />
      <ClinicalEnvironmentalEmergenciesModal />
      <ClinicalAutoimmuneRheumModal />
      <ClinicalCriticalCareModsModal />
      <ClinicalTransplantImmModal />
      <ClinicalPulmPhModal />
      <ClinicalNeuromuscularAutoModal />
      <ClinicalUrologyPelvicModal />
      <ClinicalOphthalmologyEntModal />
      <ClinicalPsychiatryNeurobehavioralModal />
      <ClinicalOrthopedicsSpineModal />
        <LazyModalBoundary language={language}>
        {activeV2Modal === 'spotlight' && <AnatomySpotlightModal />}
        {activeV2Modal === 'autism' && <AutismCalmWorldModal />}
        {activeV2Modal === 'konkoor' && <KonkoorBioLeagueModal />}
        {activeV2Modal === 'story' && <DayInBioPolisModal />}
        {activeV2Modal === 'sandbox' && <OpenBioSandboxModal />}
        {activeV2Modal === 'motivation' && <DailyMotivationModal />}
        {activeV2Modal === 'glory' && <GloryCardModal />}
        {activeV2Modal === 'demo' && <SponsorDemoModal />}
        {activeV2Modal === 'release' && <ReleaseV2HubModal />}
        {activeV2Modal === 'bridge' && <TraditionalModernBridgeModal />}
        {activeV2Modal === 'biomechanics' && <BiomechanicsSportsModal />}
        {activeV2Modal === 'familyFirstAid' && <FamilyFirstAidModal />}
        {activeV2Modal === 'anatomyMastery' && <AnatomyMasteryModal />}
        {activeV2Modal === 'nutritionLab' && <NutritionMetabolicModal />}
        {activeV2Modal === 'circadianLab' && <CircadianSleepModal />}
        {activeV2Modal === 'neuroMemoryGym' && <NeuroMemoryModal />}
        {activeV2Modal === 'cardioWellness' && <CardioWellnessModal />}
        {activeV2Modal === 'microbiomeLab' && <MicrobiomeImmuneModal />}
        {activeV2Modal === 'breathStressLab' && <BreathStressModal />}
        {activeV2Modal === 'sensoryHealth' && <SensoryHealthModal />}
        {activeV2Modal === 'hormoneAxis' && <HormoneBalanceModal />}
        {activeV2Modal === 'holisticDashboard' && <HolisticDashboardModal />}
        {activeV2Modal === 'skinUvLab' && <SkinUvHealingModal />}
        {activeV2Modal === 'labDecoder' && <LabBiomarkerModal />}
        {activeV2Modal === 'longevityLab' && <LongevityCellularModal />}
        {activeV2Modal === 'medSafetyLab' && <MedicationSafetyModal />}
        {activeV2Modal === 'oralHealthLab' && <OralSystemicModal />}
        {activeV2Modal === 'envHealthLab' && <EnvAirHeatModal />}
        {activeV2Modal === 'geneticsLab' && <GeneticsEpigeneticsModal />}
        {activeV2Modal === 'vaccineImmunityLab' && <VaccineImmunityModal />}
        {activeV2Modal === 'classroomChallenge' && <ClassroomChallengeModal />}
        {activeV2Modal === 'lifeSyncCommand' && <LifeSyncCommandModal />}
        {activeV2Modal === 'educatorStudio' && <EducatorStudioModal />}
        {activeV2Modal === 'grandFinale210' && <GrandFinale210Modal />}
        {activeV2Modal === 'roleOnboarding' && <RoleOnboardingModal />}
        {activeV2Modal === 'storyDirector' && <StoryOverlayHUD />}
        </LazyModalBoundary>
        <QuickStartRibbon />
      </Suspense>
    </div>
  );
}
