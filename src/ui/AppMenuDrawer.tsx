import { useEffect, useState } from 'react';
import {
  Activity,
  Atom,
  Award,
  Baby,
  Bandage,
  Biohazard,
  Bone,
  Brain,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Cpu,
  Droplets,
  Eye,
  Flame,
  Gamepad2,
  Globe,
  HeartHandshake,
  HeartPulse,
  HelpCircle,
  Home,
  Info,
  Menu,
  Microscope,
  Pill,
  Play,
  Settings,
  Shield,
  ShieldAlert,
  ShieldPlus,
  Siren,
  Snowflake,
  Sparkles,
  Stethoscope,
  Syringe,
  Thermometer,
  Trophy,
  User,
  Volume2,
  VolumeX,
  Wind,
  X,
  Zap,
} from 'lucide-react';
import { bioAudioEngine } from '../core/bioAudio';
import { useGameStore } from '../core/gameStore';
import { computeClinicalCardiologyEcgSummary } from '../gameplay/clinicalCardiologyEcg';
import { computeClinicalDiagnosticsSummary } from '../gameplay/clinicalDiagnostics';
import { computeClinicalEndocrinologySummary } from '../gameplay/clinicalEndocrinology';
import { computeClinicalHematologyImmSummary } from '../gameplay/clinicalHematologyImm';
import { computeClinicalHepatologyGiSummary } from '../gameplay/clinicalHepatologyGi';
import { computeClinicalIcuAbgSummary } from '../gameplay/clinicalIcuAbg';
import { computeClinicalNephrologySummary } from '../gameplay/clinicalNephrology';
import { computeClinicalNeuroIcuSummary } from '../gameplay/clinicalNeuroIcu';
import { computeClinicalPharmacologySummary } from '../gameplay/clinicalPharmacology';
import { computeClinicalToxicologySummary } from '../gameplay/clinicalToxicology';
import { computeClinicalInfectiousSepsisSummary } from '../gameplay/clinicalInfectiousSepsis';
import { computeClinicalTraumaBurnsSummary } from '../gameplay/clinicalTraumaBurns';
import { computeClinicalObstetricsSummary } from '../gameplay/clinicalObstetrics';
import { computeClinicalOncologyEmergenciesSummary } from '../gameplay/clinicalOncologyEmergencies';
import { computeClinicalPediatricsNicuSummary } from '../gameplay/clinicalPediatricsNicu';
import { computeClinicalPerioperativeAnesthesiaSummary } from '../gameplay/clinicalPerioperativeAnesthesia';
import { computeClinicalVascularEmergenciesSummary } from '../gameplay/clinicalVascularEmergencies';
import { computeClinicalEnvironmentalEmergenciesSummary } from '../gameplay/clinicalEnvironmentalEmergencies';
import { computeClinicalAutoimmuneRheumSummary } from '../gameplay/clinicalAutoimmuneRheum';
import { computeClinicalCriticalCareModsSummary } from '../gameplay/clinicalCriticalCareMods';
import { computeClinicalTransplantImmSummary } from '../gameplay/clinicalTransplantImm';
import { computeClinicalPulmPhSummary } from '../gameplay/clinicalPulmPh';
import { computeClinicalNeuromuscularAutoSummary } from '../gameplay/clinicalNeuromuscularAuto';
import { computeClinicalUrologyPelvicSummary } from '../gameplay/clinicalUrologyPelvic';
import { computeClinicalOphthalmologyEntSummary } from '../gameplay/clinicalOphthalmologyEnt';
import { computeClinicalPsychiatryNeuroSummary } from '../gameplay/clinicalPsychiatryNeurobehavioral';
import { computeClinicalOrthopedicsSpineSummary } from '../gameplay/clinicalOrthopedicsSpine';
import { computeEmergencyCampaignSummary } from '../gameplay/emergencyCampaign';
import { computeHallOfFame } from '../gameplay/hallOfFame';
import {
  computeXpProgress,
  getTraineeClassSpec,
} from '../gameplay/traineeProfile';
import { LANGUAGE_META, t } from '../i18n/translations';
import { useV2ExpansionStore, v2ExpansionStore, type V2ModalId } from '../gameplay/v2ExpansionStore';

export function AppMenuDrawer() {
  const isMenuDrawerOpen = useGameStore((state) => state.isMenuDrawerOpen);
  const screen = useGameStore((state) => state.screen);
  const language = useGameStore((state) => state.language);
  const activeDaysCount = useV2ExpansionStore((state) => state.progress.activeDaysCalendar.length);
  const roleProfile = useV2ExpansionStore((state) => state.progress.roleProfile);
  const [hubTab, setHubTab] = useState<'explore' | 'play' | 'labs' | 'school'>(() => {
    if (roleProfile === 'konkoor_teacher' || roleProfile === 'autism_calm') return 'school';
    if (roleProfile === 'clinical_115') return 'labs';
    return 'explore';
  });
  const soundEnabled = useGameStore((state) => state.soundEnabled);

  const setMenuDrawerOpen = useGameStore((state) => state.setMenuDrawerOpen);
  const setLanguage = useGameStore((state) => state.setLanguage);
  const toggleSound = useGameStore((state) => state.toggleSound);
  const setSettingsModalOpen = useGameStore(
    (state) => state.setSettingsModalOpen,
  );
  const startOnboarding = useGameStore((state) => state.startOnboarding);
  const setScreen = useGameStore((state) => state.setScreen);
  const activeGameMode = useGameStore((state) => state.activeGameMode);
  const enterHeroArena = useGameStore((state) => state.enterHeroArena);
  const exitHeroArena = useGameStore((state) => state.exitHeroArena);
  const enterCodeRed115 = useGameStore((state) => state.enterCodeRed115);
  const exitCodeRed115 = useGameStore((state) => state.exitCodeRed115);
  const traineeProfile = useGameStore((state) => state.traineeProfile);
  const skillLevels = useGameStore((state) => state.skillLevels);
  const bioPoints = useGameStore((state) => state.bioPoints);
  const setProfileModalOpen = useGameStore(
    (state) => state.setProfileModalOpen,
  );
  const setHallOfFameOpen = useGameStore((state) => state.setHallOfFameOpen);
  const emergencyCampaign = useGameStore((state) => state.emergencyCampaign);
  const setEmergencyCampaignOpen = useGameStore(
    (state) => state.setEmergencyCampaignOpen,
  );
  const clinicalDiagnostics = useGameStore((state) => state.clinicalDiagnostics);
  const setClinicalDiagnosticsOpen = useGameStore(
    (state) => state.setClinicalDiagnosticsOpen,
  );
  const clinicalPharmacology = useGameStore(
    (state) => state.clinicalPharmacology,
  );
  const setClinicalPharmacologyOpen = useGameStore(
    (state) => state.setClinicalPharmacologyOpen,
  );
  const clinicalIcuAbg = useGameStore((state) => state.clinicalIcuAbg);
  const setClinicalIcuAbgOpen = useGameStore(
    (state) => state.setClinicalIcuAbgOpen,
  );
  const clinicalCardiologyEcg = useGameStore(
    (state) => state.clinicalCardiologyEcg,
  );
  const setClinicalCardiologyEcgOpen = useGameStore(
    (state) => state.setClinicalCardiologyEcgOpen,
  );
  const clinicalNeuroIcu = useGameStore((state) => state.clinicalNeuroIcu);
  const setClinicalNeuroIcuOpen = useGameStore(
    (state) => state.setClinicalNeuroIcuOpen,
  );
  const clinicalNephrology = useGameStore((state) => state.clinicalNephrology);
  const setClinicalNephrologyOpen = useGameStore(
    (state) => state.setClinicalNephrologyOpen,
  );
  const clinicalEndocrinology = useGameStore(
    (state) => state.clinicalEndocrinology,
  );
  const setClinicalEndocrinologyOpen = useGameStore(
    (state) => state.setClinicalEndocrinologyOpen,
  );
  const clinicalHepatologyGi = useGameStore(
    (state) => state.clinicalHepatologyGi,
  );
  const setClinicalHepatologyGiOpen = useGameStore(
    (state) => state.setClinicalHepatologyGiOpen,
  );
  const clinicalHematologyImm = useGameStore(
    (state) => state.clinicalHematologyImm,
  );
  const setClinicalHematologyImmOpen = useGameStore(
    (state) => state.setClinicalHematologyImmOpen,
  );
  const clinicalToxicology = useGameStore(
    (state) => state.clinicalToxicology,
  );
  const setClinicalToxicologyOpen = useGameStore(
    (state) => state.setClinicalToxicologyOpen,
  );
  const clinicalInfectiousSepsis = useGameStore(
    (state) => state.clinicalInfectiousSepsis,
  );
  const setClinicalInfectiousSepsisOpen = useGameStore(
    (state) => state.setClinicalInfectiousSepsisOpen,
  );
  const clinicalTraumaBurns = useGameStore(
    (state) => state.clinicalTraumaBurns,
  );
  const setClinicalTraumaBurnsOpen = useGameStore(
    (state) => state.setClinicalTraumaBurnsOpen,
  );
  const clinicalObstetrics = useGameStore((state) => state.clinicalObstetrics);
  const setClinicalObstetricsOpen = useGameStore(
    (state) => state.setClinicalObstetricsOpen,
  );
  const clinicalPediatricsNicu = useGameStore(
    (state) => state.clinicalPediatricsNicu,
  );
  const setClinicalPediatricsNicuOpen = useGameStore(
    (state) => state.setClinicalPediatricsNicuOpen,
  );
  const clinicalPerioperativeAnesthesia = useGameStore(
    (state) => state.clinicalPerioperativeAnesthesia,
  );
  const setClinicalPerioperativeAnesthesiaOpen = useGameStore(
    (state) => state.setClinicalPerioperativeAnesthesiaOpen,
  );
  const clinicalOncologyEmergencies = useGameStore(
    (state) => state.clinicalOncologyEmergencies,
  );
  const setClinicalOncologyEmergenciesOpen = useGameStore(
    (state) => state.setClinicalOncologyEmergenciesOpen,
  );
  const clinicalVascularEmergencies = useGameStore(
    (state) => state.clinicalVascularEmergencies,
  );
  const setClinicalVascularEmergenciesOpen = useGameStore(
    (state) => state.setClinicalVascularEmergenciesOpen,
  );
  const clinicalEnvironmentalEmergencies = useGameStore(
    (state) => state.clinicalEnvironmentalEmergencies,
  );
  const setClinicalEnvironmentalEmergenciesOpen = useGameStore(
    (state) => state.setClinicalEnvironmentalEmergenciesOpen,
  );
  const clinicalAutoimmuneRheum = useGameStore(
    (state) => state.clinicalAutoimmuneRheum,
  );
  const setClinicalAutoimmuneRheumOpen = useGameStore(
    (state) => state.setClinicalAutoimmuneRheumOpen,
  );
  const clinicalCriticalCareMods = useGameStore(
    (state) => state.clinicalCriticalCareMods,
  );
  const setClinicalCriticalCareModsOpen = useGameStore(
    (state) => state.setClinicalCriticalCareModsOpen,
  );
  const clinicalTransplantImm = useGameStore(
    (state) => state.clinicalTransplantImm,
  );
  const setClinicalTransplantImmOpen = useGameStore(
    (state) => state.setClinicalTransplantImmOpen,
  );
  const clinicalPulmPh = useGameStore((state) => state.clinicalPulmPh);
  const setClinicalPulmPhOpen = useGameStore(
    (state) => state.setClinicalPulmPhOpen,
  );
  const clinicalNeuromuscularAuto = useGameStore(
    (state) => state.clinicalNeuromuscularAuto,
  );
  const setClinicalNeuromuscularAutoOpen = useGameStore(
    (state) => state.setClinicalNeuromuscularAutoOpen,
  );
  const clinicalUrologyPelvic = useGameStore(
    (state) => state.clinicalUrologyPelvic,
  );
  const setClinicalUrologyPelvicOpen = useGameStore(
    (state) => state.setClinicalUrologyPelvicOpen,
  );
  const clinicalOphthalmologyEnt = useGameStore(
    (state) => state.clinicalOphthalmologyEnt,
  );
  const setClinicalOphthalmologyEntOpen = useGameStore(
    (state) => state.setClinicalOphthalmologyEntOpen,
  );
  const clinicalPsychiatryNeuro = useGameStore(
    (state) => state.clinicalPsychiatryNeuro,
  );
  const setClinicalPsychiatryNeuroOpen = useGameStore(
    (state) => state.setClinicalPsychiatryNeuroOpen,
  );
  const clinicalOrthopedicsSpine = useGameStore(
    (state) => state.clinicalOrthopedicsSpine,
  );
  const setClinicalOrthopedicsSpineOpen = useGameStore(
    (state) => state.setClinicalOrthopedicsSpineOpen,
  );

  const [aboutExpanded, setAboutExpanded] = useState(false);
  const [creditsExpanded, setCreditsExpanded] = useState(false);

  const traineeXpInfo = computeXpProgress(traineeProfile.xp);
  const traineeClassSpec = getTraineeClassSpec(traineeProfile.traineeClass);
  const hofSummary = computeHallOfFame(traineeProfile, skillLevels, bioPoints);
  const campaignSummary = computeEmergencyCampaignSummary(emergencyCampaign);
  const diagnosticsSummary = computeClinicalDiagnosticsSummary(clinicalDiagnostics);
  const pharmacologySummary = computeClinicalPharmacologySummary(clinicalPharmacology);
  const icuAbgSummary = computeClinicalIcuAbgSummary(clinicalIcuAbg);
  const cardiologySummary = computeClinicalCardiologyEcgSummary(
    clinicalCardiologyEcg,
  );
  const neuroIcuSummary = computeClinicalNeuroIcuSummary(clinicalNeuroIcu);
  const nephrologySummary = computeClinicalNephrologySummary(clinicalNephrology);
  const endocrinologySummary = computeClinicalEndocrinologySummary(
    clinicalEndocrinology,
  );
  const hepatologyGiSummary = computeClinicalHepatologyGiSummary(
    clinicalHepatologyGi,
  );
  const hematologyImmSummary = computeClinicalHematologyImmSummary(
    clinicalHematologyImm,
  );
  const toxicologySummary = computeClinicalToxicologySummary(
    clinicalToxicology,
  );
  const infectiousSepsisSummary = computeClinicalInfectiousSepsisSummary(
    clinicalInfectiousSepsis,
  );
  const traumaBurnsSummary = computeClinicalTraumaBurnsSummary(
    clinicalTraumaBurns,
  );
  const obstetricsSummary = computeClinicalObstetricsSummary(
    clinicalObstetrics,
  );
  const pediatricsNicuSummary = computeClinicalPediatricsNicuSummary(
    clinicalPediatricsNicu,
  );
  const perioperativeAnesthesiaSummary =
    computeClinicalPerioperativeAnesthesiaSummary(
      clinicalPerioperativeAnesthesia,
    );
  const oncologyEmergenciesSummary =
    computeClinicalOncologyEmergenciesSummary(clinicalOncologyEmergencies);
  const vascularEmergenciesSummary =
    computeClinicalVascularEmergenciesSummary(clinicalVascularEmergencies);
  const environmentalEmergenciesSummary =
    computeClinicalEnvironmentalEmergenciesSummary(
      clinicalEnvironmentalEmergencies,
    );
  const autoimmuneRheumSummary =
    computeClinicalAutoimmuneRheumSummary(
      clinicalAutoimmuneRheum,
    );
  const criticalCareModsSummary =
    computeClinicalCriticalCareModsSummary(
      clinicalCriticalCareMods,
    );
  const transplantImmSummary =
    computeClinicalTransplantImmSummary(clinicalTransplantImm);
  const pulmPhSummary = computeClinicalPulmPhSummary(clinicalPulmPh);
  const neuromuscularAutoSummary = computeClinicalNeuromuscularAutoSummary(
    clinicalNeuromuscularAuto,
  );
  const urologyPelvicSummary = computeClinicalUrologyPelvicSummary(
    clinicalUrologyPelvic,
  );
  const ophthalmologyEntSummary = computeClinicalOphthalmologyEntSummary(
    clinicalOphthalmologyEnt,
  );
  const psychiatryNeuroSummary = computeClinicalPsychiatryNeuroSummary(
    clinicalPsychiatryNeuro,
  );
  const orthopedicsSpineSummary = computeClinicalOrthopedicsSpineSummary(
    clinicalOrthopedicsSpine,
  );

  const dir = LANGUAGE_META[language].dir;
  const isRtl = dir === 'rtl';
  const ForwardChevron = isRtl ? ChevronLeft : ChevronRight;

  useEffect(() => {
    if (!isMenuDrawerOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuDrawerOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isMenuDrawerOpen, setMenuDrawerOpen]);

  if (!isMenuDrawerOpen) {
    return null;
  }

  const handleClose = () => {
    setMenuDrawerOpen(false);
  };

  const handleOpenSettings = () => {
    setMenuDrawerOpen(false);
    setSettingsModalOpen(true);
  };

  const handleOpenQuickGuide = () => {
    setMenuDrawerOpen(false);
    if (screen !== 'playing') {
      setScreen('playing');
    }
    startOnboarding();
  };

  const handleToggleSound = () => {
    bioAudioEngine.unlock();
    toggleSound();
  };

  const handleResume = () => {
    setMenuDrawerOpen(false);
    if (screen !== 'playing') {
      setScreen('playing');
    }
  };

  const handleBackToMainMenu = () => {
    setMenuDrawerOpen(false);
    setScreen('menu');
  };

  const handleToggleHeroArena = () => {
    setMenuDrawerOpen(false);
    if (activeGameMode === 'hero_arena') {
      exitHeroArena();
    } else {
      enterHeroArena('wbc');
    }
  };

  const handleToggleCodeRed115 = () => {
    setMenuDrawerOpen(false);
    if (activeGameMode === 'code_red_115') {
      exitCodeRed115();
    } else {
      enterCodeRed115();
    }
  };

  const handleOpenProfile = () => {
    setMenuDrawerOpen(false);
    setProfileModalOpen(true);
  };

  const handleOpenHallOfFame = () => {
    setMenuDrawerOpen(false);
    setHallOfFameOpen(true);
  };

  const handleOpenEmergencyCampaign = () => {
    setMenuDrawerOpen(false);
    setEmergencyCampaignOpen(true);
  };

  const handleOpenClinicalDiagnostics = () => {
    setMenuDrawerOpen(false);
    setClinicalDiagnosticsOpen(true);
  };

  const handleOpenClinicalPharmacology = () => {
    setMenuDrawerOpen(false);
    setClinicalPharmacologyOpen(true);
  };

  const handleOpenClinicalIcuAbg = () => {
    setMenuDrawerOpen(false);
    setClinicalIcuAbgOpen(true);
  };

  const handleOpenClinicalCardiologyEcg = () => {
    setMenuDrawerOpen(false);
    setClinicalCardiologyEcgOpen(true);
  };

  const handleOpenClinicalNeuroIcu = () => {
    setMenuDrawerOpen(false);
    setClinicalNeuroIcuOpen(true);
  };

  const handleOpenClinicalNephrology = () => {
    setMenuDrawerOpen(false);
    setClinicalNephrologyOpen(true);
  };

  const handleOpenClinicalEndocrinology = () => {
    setMenuDrawerOpen(false);
    setClinicalEndocrinologyOpen(true);
  };

  const handleOpenClinicalHepatologyGi = () => {
    setMenuDrawerOpen(false);
    setClinicalHepatologyGiOpen(true);
  };

  const handleOpenClinicalHematologyImm = () => {
    setMenuDrawerOpen(false);
    setClinicalHematologyImmOpen(true);
  };

  const handleOpenClinicalToxicology = () => {
    setMenuDrawerOpen(false);
    setClinicalToxicologyOpen(true);
  };

  const handleOpenClinicalInfectiousSepsis = () => {
    setMenuDrawerOpen(false);
    setClinicalInfectiousSepsisOpen(true);
  };

  const handleOpenClinicalTraumaBurns = () => {
    setMenuDrawerOpen(false);
    setClinicalTraumaBurnsOpen(true);
  };

  const handleOpenClinicalObstetrics = () => {
    setMenuDrawerOpen(false);
    setClinicalObstetricsOpen(true);
  };

  const handleOpenClinicalPediatricsNicu = () => {
    setMenuDrawerOpen(false);
    setClinicalPediatricsNicuOpen(true);
  };

  const handleOpenClinicalPerioperativeAnesthesia = () => {
    setMenuDrawerOpen(false);
    setClinicalPerioperativeAnesthesiaOpen(true);
  };

  const handleOpenClinicalOncologyEmergencies = () => {
    setMenuDrawerOpen(false);
    setClinicalOncologyEmergenciesOpen(true);
  };

  const handleOpenClinicalVascularEmergencies = () => {
    setMenuDrawerOpen(false);
    setClinicalVascularEmergenciesOpen(true);
  };

  const handleOpenClinicalEnvironmentalEmergencies = () => {
    setMenuDrawerOpen(false);
    setClinicalEnvironmentalEmergenciesOpen(true);
  };

  const handleOpenClinicalAutoimmuneRheum = () => {
    setMenuDrawerOpen(false);
    setClinicalAutoimmuneRheumOpen(true);
  };

  const handleOpenClinicalCriticalCareMods = () => {
    setMenuDrawerOpen(false);
    setClinicalCriticalCareModsOpen(true);
  };

  const handleOpenClinicalTransplantImm = () => {
    setMenuDrawerOpen(false);
    setClinicalTransplantImmOpen(true);
  };

  const handleOpenClinicalPulmPh = () => {
    setMenuDrawerOpen(false);
    setClinicalPulmPhOpen(true);
  };

  const handleOpenClinicalNeuromuscularAuto = () => {
    setMenuDrawerOpen(false);
    setClinicalNeuromuscularAutoOpen(true);
  };

  const handleOpenClinicalUrologyPelvic = () => {
    setMenuDrawerOpen(false);
    setClinicalUrologyPelvicOpen(true);
  };

  const handleOpenClinicalOphthalmologyEnt = () => {
    setMenuDrawerOpen(false);
    setClinicalOphthalmologyEntOpen(true);
  };

  const handleOpenClinicalPsychiatryNeuro = () => {
    setMenuDrawerOpen(false);
    setClinicalPsychiatryNeuroOpen(true);
  };

  const handleOpenClinicalOrthopedicsSpine = () => {
    bioAudioEngine.unlock();
    setMenuDrawerOpen(false);
    setClinicalOrthopedicsSpineOpen(true);
  };

  const featurePills =
    language === 'fa'
      ? ['۱۱ دستگاه زیستی', '۳ مقیاس زوم', 'کالبد مرد و زن', 'موتور صوتی وب']
      : ['11 Systems', '3 Zoom Scales', 'Male & Female', 'Web Audio'];

  return (
    <div
      dir={dir}
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-menu-drawer-title"
      onClick={handleClose}
      className="fixed inset-0 z-50 flex bg-slate-950/75 backdrop-blur-md transition-opacity duration-200"
    >
      {/* Slide-Over Hamburger Menu Panel (Right edge in RTL, Left edge in LTR) */}
      <aside
        onClick={(event) => event.stopPropagation()}
        className={`relative flex h-[100dvh] w-full max-w-[360px] flex-col justify-between overflow-hidden bg-slate-950/95 text-start text-slate-100 shadow-2xl backdrop-blur-2xl pt-[max(0.75rem,env(safe-area-inset-top,0px))] pb-[max(1rem,env(safe-area-inset-bottom,0px))] transition-transform duration-200 ${
          isRtl
            ? 'ms-0 me-auto border-l border-white/10'
            : 'ms-0 me-auto border-r border-white/10'
        }`}
      >
        {/* Top Drawer Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/[0.07] px-5 pb-3.5 pt-2">
          <div className="flex min-w-0 items-center gap-3">
            <div
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300 shadow-[0_0_18px_rgba(6,182,212,0.18)]"
            >
              <Menu className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="app-menu-drawer-title"
                className="truncate text-base font-bold tracking-tight text-slate-50"
              >
                {t(language, 'menuDrawerTitle')}
              </h2>
              <p className="truncate text-xs text-slate-400">
                {t(language, 'app.subtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label={t(language, 'settings.close')}
            className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition-all duration-150 hover:border-white/20 hover:bg-white/[0.08] hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Drawer Body */}
        <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 py-4 touch-pan-y">
          {/* BioPolis v3.1 — 4-Tab Organized Hub + Today's 3-Minute Shift + Role Switcher */}
          <section className="rounded-2xl border border-cyan-400/35 bg-gradient-to-b from-cyan-950/50 to-slate-900/75 p-3 space-y-2.5 overflow-x-hidden">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-cyan-300">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t(language, 'v2HubHeader')}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMenuDrawerOpen(false);
                  v2ExpansionStore.openV2Modal('roleOnboarding');
                }}
                className="min-h-[36px] rounded-lg border border-cyan-400/35 bg-cyan-500/15 px-2.5 text-[10px] font-bold text-cyan-100 hover:bg-cyan-500/25"
              >
                {t(language, 'v3ChangeRoleBtn')}
              </button>
            </div>

            {/* Today's 3-Minute Daily Shift (Non-punitive Monthly Active Days) */}
            <button
              type="button"
              onClick={() => {
                setMenuDrawerOpen(false);
                v2ExpansionStore.openV2Modal(v2ExpansionStore.getTodayDailyShiftModalId());
              }}
              className="w-full min-h-[48px] flex items-center justify-between gap-2 rounded-xl border border-amber-400/45 bg-amber-500/15 hover:bg-amber-500/25 px-3 py-2 text-start transition"
            >
              <div>
                <div className="text-xs font-extrabold text-amber-100">{t(language, 'v3DailyShiftBadge')}</div>
                <div className="text-[10px] text-amber-200/80 tabular-nums">
                  {language === 'fa'
                    ? `تقویم تندرستی بدون تنبیه: ${activeDaysCount} روز فعال ثبت‌شده`
                    : `Stress-free monthly calendar: ${activeDaysCount} active days logged`}
                </div>
              </div>
              <span className="shrink-0 rounded-lg bg-amber-400/20 px-2 py-1 text-[10px] font-bold text-amber-200">
                {language === 'fa' ? 'شروع ۳ دقیقه‌ای' : '3m Start'}
              </span>
            </button>

            {/* 4 Primary Category Tabs (Zero Button Wall) */}
            <div className="grid grid-cols-2 gap-1.5" role="tablist">
              {(
                [
                  { id: 'explore', labelKey: 'v3TabExplore' },
                  { id: 'play', labelKey: 'v3TabPlay' },
                  { id: 'labs', labelKey: 'v3TabLabs' },
                  { id: 'school', labelKey: 'v3TabSchool' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={hubTab === tab.id}
                  onClick={() => setHubTab(tab.id)}
                  className={`min-h-[44px] rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition ${
                    hubTab === tab.id
                      ? 'border-cyan-300 bg-cyan-500/25 text-white'
                      : 'border-slate-700/80 bg-slate-950/60 text-slate-300 hover:bg-slate-800/70'
                  }`}
                >
                  {t(language, tab.labelKey)}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-1.5">
              {(
                [
                  { id: 'holisticDashboard', tab: 'explore', titleKey: 'v3DashboardTitle', subKey: 'v3DashboardSubtitle', tone: 'border-cyan-300/60 bg-cyan-950/50 hover:bg-cyan-500/20 text-cyan-50' },
                  { id: 'spotlight', tab: 'explore', titleKey: 'v2SpotlightTitle', subKey: 'v2SpotlightSubtitle', tone: 'border-cyan-400/35 hover:bg-cyan-500/15 text-cyan-100' },
                  { id: 'anatomyMastery', tab: 'explore', titleKey: 'v3MasteryTitle', subKey: 'v3MasterySubtitle', tone: 'border-indigo-400/35 hover:bg-indigo-500/15 text-indigo-100' },
                  { id: 'biomechanics', tab: 'explore', titleKey: 'v3BioMechTitle', subKey: 'v3BioMechSubtitle', tone: 'border-sky-400/35 hover:bg-sky-500/15 text-sky-100' },
                  { id: 'sandbox', tab: 'explore', titleKey: 'v2SandboxTitle', subKey: 'v2SandboxSubtitle', tone: 'border-emerald-400/35 hover:bg-emerald-500/15 text-emerald-100' },
                  { id: 'demo', tab: 'explore', titleKey: 'v2DemoTitle', subKey: 'v2DemoSubtitle', tone: 'border-cyan-300/35 hover:bg-cyan-500/15 text-cyan-100' },

                  { id: 'storyDirector', tab: 'play', titleKey: 'storyDirectorCardTitle', subKey: 'storyDirectorCardSubtitle', tone: 'border-emerald-400/60 bg-emerald-950/50 hover:bg-emerald-500/20 text-emerald-50' },
                  { id: 'lifeSyncCommand', tab: 'play', titleKey: 'v3LifeSyncTitle', subKey: 'v3LifeSyncSubtitle', tone: 'border-cyan-400/45 hover:bg-cyan-500/15 text-cyan-100' },
                  { id: 'familyFirstAid', tab: 'play', titleKey: 'v3FamilyAidTitle', subKey: 'v3FamilyAidSubtitle', tone: 'border-rose-400/35 hover:bg-rose-500/15 text-rose-100' },
                  { id: 'story', tab: 'play', titleKey: 'v2StoryTitle', subKey: 'v2StorySubtitle', tone: 'border-amber-400/35 hover:bg-amber-500/15 text-amber-100' },
                  { id: 'motivation', tab: 'play', titleKey: 'v2MotivationTitle', subKey: 'v2MotivationSubtitle', tone: 'border-teal-400/35 hover:bg-teal-500/15 text-teal-100' },
                  { id: 'glory', tab: 'play', titleKey: 'v2GloryCardTitle', subKey: 'v2GloryCardSubtitle', tone: 'border-yellow-400/35 hover:bg-yellow-500/15 text-yellow-100' },
                  { id: 'grandFinale210', tab: 'play', titleKey: 'v3Finale210Title', subKey: 'v3Finale210Subtitle', tone: 'border-amber-400/50 hover:bg-amber-500/20 text-amber-100' },

                  { id: 'nutritionLab', tab: 'labs', titleKey: 'v3NutritionTitle', subKey: 'v3NutritionSubtitle', tone: 'border-emerald-400/35 hover:bg-emerald-500/15 text-emerald-100' },
                  { id: 'circadianLab', tab: 'labs', titleKey: 'v3SleepTitle', subKey: 'v3SleepSubtitle', tone: 'border-violet-400/35 hover:bg-violet-500/15 text-violet-100' },
                  { id: 'neuroMemoryGym', tab: 'labs', titleKey: 'v3NeuroGymTitle', subKey: 'v3NeuroGymSubtitle', tone: 'border-fuchsia-400/35 hover:bg-fuchsia-500/15 text-fuchsia-100' },
                  { id: 'cardioWellness', tab: 'labs', titleKey: 'v3CardioTitle', subKey: 'v3CardioSubtitle', tone: 'border-rose-400/35 hover:bg-rose-500/15 text-rose-100' },
                  { id: 'microbiomeLab', tab: 'labs', titleKey: 'v3MicrobiomeTitle', subKey: 'v3MicrobiomeSubtitle', tone: 'border-teal-400/35 hover:bg-teal-500/15 text-teal-100' },
                  { id: 'breathStressLab', tab: 'labs', titleKey: 'v3BreathTitle', subKey: 'v3BreathSubtitle', tone: 'border-cyan-400/35 hover:bg-cyan-500/15 text-cyan-100' },
                  { id: 'sensoryHealth', tab: 'labs', titleKey: 'v3SensoryTitle', subKey: 'v3SensorySubtitle', tone: 'border-amber-400/35 hover:bg-amber-500/15 text-amber-100' },
                  { id: 'hormoneAxis', tab: 'labs', titleKey: 'v3HormoneTitle', subKey: 'v3HormoneSubtitle', tone: 'border-pink-400/35 hover:bg-pink-500/15 text-pink-100' },
                  { id: 'skinUvLab', tab: 'labs', titleKey: 'v3SkinUvTitle', subKey: 'v3SkinUvSubtitle', tone: 'border-orange-400/35 hover:bg-orange-500/15 text-orange-100' },
                  { id: 'labDecoder', tab: 'labs', titleKey: 'v3LabDecoderTitle', subKey: 'v3LabDecoderSubtitle', tone: 'border-sky-400/35 hover:bg-sky-500/15 text-sky-100' },
                  { id: 'longevityLab', tab: 'labs', titleKey: 'v3LongevityTitle', subKey: 'v3LongevitySubtitle', tone: 'border-emerald-400/35 hover:bg-emerald-500/15 text-emerald-100' },
                  { id: 'medSafetyLab', tab: 'labs', titleKey: 'v3MedSafetyTitle', subKey: 'v3MedSafetySubtitle', tone: 'border-amber-400/35 hover:bg-amber-500/15 text-amber-100' },
                  { id: 'oralHealthLab', tab: 'labs', titleKey: 'v3OralTitle', subKey: 'v3OralSubtitle', tone: 'border-cyan-300/35 hover:bg-cyan-500/15 text-cyan-100' },
                  { id: 'envHealthLab', tab: 'labs', titleKey: 'v3EnvShieldTitle', subKey: 'v3EnvShieldSubtitle', tone: 'border-teal-400/35 hover:bg-teal-500/15 text-teal-100' },
                  { id: 'geneticsLab', tab: 'labs', titleKey: 'v3GeneticsTitle', subKey: 'v3GeneticsSubtitle', tone: 'border-fuchsia-400/35 hover:bg-fuchsia-500/15 text-fuchsia-100' },
                  { id: 'vaccineImmunityLab', tab: 'labs', titleKey: 'v3VaccineTitle', subKey: 'v3VaccineSubtitle', tone: 'border-sky-400/35 hover:bg-sky-500/15 text-sky-100' },
                  { id: 'bridge', tab: 'labs', titleKey: 'v3BridgeTitle', subKey: 'v3BridgeSubtitle', tone: 'border-lime-400/35 hover:bg-lime-500/15 text-lime-100' },

                  { id: 'autism', tab: 'school', titleKey: 'v2AutismTitle', subKey: 'v2AutismSubtitle', tone: 'border-sky-300/50 bg-sky-950/40 hover:bg-sky-500/20 text-sky-100' },
                  { id: 'konkoor', tab: 'school', titleKey: 'v2KonkoorTitle', subKey: 'v2KonkoorSubtitle', tone: 'border-violet-400/35 hover:bg-violet-500/15 text-violet-100' },
                  { id: 'classroomChallenge', tab: 'school', titleKey: 'v3ClassroomTitle', subKey: 'v3ClassroomSubtitle', tone: 'border-amber-300/35 hover:bg-amber-500/15 text-amber-100' },
                  { id: 'educatorStudio', tab: 'school', titleKey: 'v3EducatorTitle', subKey: 'v3EducatorSubtitle', tone: 'border-indigo-400/35 hover:bg-indigo-500/15 text-indigo-100' },
                  { id: 'release', tab: 'school', titleKey: 'v2ReleaseTitle', subKey: 'v2ReleaseSubtitle', tone: 'border-emerald-300/35 hover:bg-emerald-500/15 text-emerald-100' },
                ] as readonly { id: V2ModalId; tab: 'explore' | 'play' | 'labs' | 'school'; titleKey: string; subKey: string; tone: string }[]
              )
                .filter((entry) => entry.tab === hubTab)
                .map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => {
                      setMenuDrawerOpen(false);
                      if (entry.id === 'storyDirector') {
                        v2ExpansionStore.openStoryDirector('main_24h');
                      } else {
                        v2ExpansionStore.openV2Modal(entry.id);
                      }
                    }}
                    className={`min-h-[48px] flex flex-col justify-center rounded-xl border bg-slate-950/65 px-3 py-2 text-start transition-colors ${entry.tone}`}
                  >
                    <span className="text-xs font-bold flex items-center justify-between gap-1.5">
                      <span>{t(language, entry.titleKey)}</span>
                      {(['circadianLab', 'microbiomeLab', 'breathStressLab', 'vaccineImmunityLab', 'cardioWellness'] as const).includes(entry.id as never) && (
                        <span className="shrink-0 rounded-md bg-emerald-500/20 border border-emerald-400/35 px-1.5 py-0.5 text-[9px] font-bold text-emerald-200">
                          {language === 'fa' ? 'مرتبط با داستان' : 'Story Linked'}
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 text-[10px] text-slate-400">{t(language, entry.subKey)}</span>
                  </button>
                ))}
            </div>

            <div className="rounded-xl border border-slate-700/70 bg-slate-950/65 px-3 py-2 text-[10px] text-slate-400 leading-relaxed">
              {language === 'fa'
                ? 'منابع پایه: زیست‌شناسی دهم تا دوازدهم و فیزیولوژی گایتون. شبیه‌ساز آموزشی است و جایگزین پزشک یا اورژانس ۱۱۵ نیست.'
                : 'Sources: Standard Biology Curriculum & Guyton Physiology. Educational simulator only; not a substitute for medical care or 115/911.'}
            </div>
          </section>
          {/* 1. Quick Controls: Language Segmented Toggle + Sound Quick Toggle */}
          <div className="space-y-3 rounded-2xl border border-white/[0.07] bg-white/[0.04] p-3.5">
            {/* Language Row */}
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                <Globe
                  className="h-4 w-4 shrink-0 text-cyan-400"
                  aria-hidden="true"
                />
                <span>{t(language, 'languageLabel')}</span>
              </span>

              <div
                dir="ltr"
                role="radiogroup"
                aria-label={t(language, 'languageLabel')}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-white/10 bg-slate-950/75 p-1"
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={language === 'fa'}
                  onClick={() => setLanguage('fa')}
                  className={`min-h-[32px] rounded-lg px-2.5 py-1 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400 ${
                    language === 'fa'
                      ? 'border border-cyan-400/50 bg-cyan-500/20 text-cyan-100'
                      : 'border border-transparent text-slate-400 hover:bg-white/[0.06] hover:text-slate-100'
                  }`}
                >
                  فارسی
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={language === 'en'}
                  onClick={() => setLanguage('en')}
                  className={`min-h-[32px] rounded-lg px-2.5 py-1 font-mono text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400 ${
                    language === 'en'
                      ? 'border border-cyan-400/50 bg-cyan-500/20 text-cyan-100'
                      : 'border border-transparent text-slate-400 hover:bg-white/[0.06] hover:text-slate-100'
                  }`}
                >
                  EN
                </button>
              </div>
            </div>

            <div className="h-px w-full bg-white/[0.07]" aria-hidden="true" />

            {/* Sound Quick Toggle Row */}
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                {soundEnabled ? (
                  <Volume2
                    className="h-4 w-4 shrink-0 text-emerald-400"
                    aria-hidden="true"
                  />
                ) : (
                  <VolumeX
                    className="h-4 w-4 shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                )}
                <span>{t(language, 'audioMasterLabel')}</span>
              </span>

              <button
                type="button"
                onClick={handleToggleSound}
                aria-pressed={soundEnabled}
                aria-label={
                  soundEnabled
                    ? t(language, 'audioMuteAria')
                    : t(language, 'audioUnmuteAria')
                }
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400 ${
                  soundEnabled
                    ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                    : 'border-white/10 bg-slate-950/75 text-slate-400 hover:border-rose-400/40 hover:text-rose-200'
                }`}
              >
                <span aria-hidden="true">{soundEnabled ? '🔊' : '🔇'}</span>
                <span>
                  {soundEnabled
                    ? t(language, 'settings.soundOn')
                    : t(language, 'settings.soundOff')}
                </span>
              </button>
            </div>
          </div>

          {/* 1b. Phase 61: Cellular Heroes (Direct 3D Control) Entry */}
          <button
            type="button"
            onClick={handleToggleHeroArena}
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-rose-400/35 bg-gradient-to-l from-rose-500/15 to-sky-500/10 p-3.5 text-start transition-all duration-150 hover:border-rose-300/70 hover:from-rose-500/25 hover:to-sky-500/20 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-400/40 bg-rose-500/20 text-rose-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Gamepad2 className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-slate-50">
                  {activeGameMode === 'hero_arena'
                    ? t(language, 'heroArena.drawerExit')
                    : t(language, 'heroArena.entryTitle')}
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'heroArena.entrySubtitle')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-rose-300 transition-transform duration-150 group-hover:text-rose-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 71: Chapter 8 Start — Code Red 115 (EMS Dual-World Emergency) Entry */}
          <button
            type="button"
            onClick={handleToggleCodeRed115}
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-rose-500/40 bg-gradient-to-l from-rose-500/20 to-rose-950/40 p-3.5 text-start transition-all duration-150 hover:border-rose-400 hover:from-rose-500/30 hover:to-rose-900/40 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-400/50 bg-rose-500/25 text-rose-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Siren className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-slate-50">
                  {activeGameMode === 'code_red_115'
                    ? t(language, 'codeRedExitConfirm')
                    : t(language, 'codeRedEntryButton')}
                </div>
                <p className="mt-0.5 truncate text-xs text-rose-200/85">
                  {t(language, 'codeRedEntrySubtitle')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-rose-300 transition-transform duration-150 group-hover:text-rose-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 80: 5-Stage Emergency Commando Campaign Entry */}
          <button
            type="button"
            onClick={handleOpenEmergencyCampaign}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-amber-400/35 bg-amber-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-amber-300/70 hover:bg-amber-500/[0.15] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/20 text-amber-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Shield className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'emergencyCampaign.entryTitle')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-amber-200"
                  >
                    {campaignSummary.completedCount}/{campaignSummary.totalStages}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'emergencyCampaign.entrySubtitle')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-amber-300 transition-transform duration-150 group-hover:text-amber-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 81: Chapter 9 Clinical Diagnostics Clinic Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalDiagnostics}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-teal-400/35 bg-teal-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-teal-300/70 hover:bg-teal-500/[0.15] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-teal-400/40 bg-teal-500/20 text-teal-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Stethoscope className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalDiagnostics.entryTitle')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-teal-200"
                  >
                    {diagnosticsSummary.solvedCount}/{diagnosticsSummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalDiagnostics.entrySubtitle')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-teal-300 transition-transform duration-150 group-hover:text-teal-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 82: Chapter 9 Clinical Pharmacology & Safe Prescribing Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalPharmacology}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-indigo-400/35 bg-indigo-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-indigo-300/70 hover:bg-indigo-500/[0.15] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-400/40 bg-indigo-500/20 text-indigo-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Pill className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalPharmacology.entryTitle')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-indigo-200"
                  >
                    {pharmacologySummary.completedCount}/{pharmacologySummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalPharmacology.entrySubtitle')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-indigo-300 transition-transform duration-150 group-hover:text-indigo-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 83: Chapter 9 ICU Acid-Base, ABG & Ventilator Stabilization Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalIcuAbg}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-sky-400/35 bg-sky-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-sky-300/70 hover:bg-sky-500/[0.15] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/40 bg-sky-500/20 text-sky-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Wind className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalIcuAbg.entryTitle')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-sky-200"
                  >
                    {icuAbgSummary.completedCount}/{icuAbgSummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalIcuAbg.entrySubtitle')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-sky-300 transition-transform duration-150 group-hover:text-sky-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 84: Chapter 9 Clinical Cardiology, Arrhythmia ECG & Hemodynamic Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalCardiologyEcg}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-fuchsia-400/35 bg-fuchsia-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-fuchsia-300/70 hover:bg-fuchsia-500/[0.15] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-fuchsia-400/40 bg-fuchsia-500/20 text-fuchsia-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Zap className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalCardiologyEcg.entryTitle')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-fuchsia-200"
                  >
                    {cardiologySummary.completedCount}/{cardiologySummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalCardiologyEcg.entrySubtitle')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-fuchsia-300 transition-transform duration-150 group-hover:text-fuchsia-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 85: Chapter 9 Clinical Neuro-ICU, Stroke & ICP/CPP Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalNeuroIcu}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-violet-400/35 bg-violet-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-violet-300/70 hover:bg-violet-500/[0.15] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/40 bg-violet-500/20 text-violet-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Brain className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalNeuroIcu.entryTitle')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-violet-200"
                  >
                    {neuroIcuSummary.completedCount}/{neuroIcuSummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalNeuroIcu.entrySubtitle')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-violet-300 transition-transform duration-150 group-hover:text-violet-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 86: Chapter 9 Clinical Nephrology, Electrolyte & Renal Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalNephrology}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-emerald-400/35 bg-emerald-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-emerald-300/70 hover:bg-emerald-500/[0.15] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-500/20 text-emerald-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Droplets className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalNephrology.entryTitle')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-emerald-200"
                  >
                    {nephrologySummary.completedCount}/{nephrologySummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalNephrology.entrySubtitle')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-emerald-300 transition-transform duration-150 group-hover:text-emerald-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 87: Chapter 9 Clinical Endocrinology, Hormonal Crisis & Glycemic Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalEndocrinology}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-amber-400/35 bg-amber-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-amber-300/70 hover:bg-amber-500/[0.15] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/20 text-amber-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Flame className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalEndocrinology.entryTitle')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-amber-200"
                  >
                    {endocrinologySummary.completedCount}/{endocrinologySummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalEndocrinology.entrySubtitle')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-amber-300 transition-transform duration-150 group-hover:text-amber-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 88: Chapter 9 Clinical Gastroenterology, Hepatology & GI Hemorrhage Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalHepatologyGi}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-orange-400/35 bg-orange-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-orange-300/70 hover:bg-orange-500/[0.15] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-400/40 bg-orange-500/20 text-orange-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Syringe className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalHepatologyGi.entryTitle')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-orange-200"
                  >
                    {hepatologyGiSummary.completedCount}/{hepatologyGiSummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalHepatologyGi.entrySubtitle')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-orange-300 transition-transform duration-150 group-hover:text-orange-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 89: Chapter 9 Clinical Hematology, Immunology & Coagulopathy Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalHematologyImm}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-rose-400/35 bg-rose-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-rose-300/70 hover:bg-rose-500/[0.15] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-400/40 bg-rose-500/20 text-rose-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Microscope className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalHematologyImm.entryTitle')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-rose-200"
                  >
                    {hematologyImmSummary.completedCount}/{hematologyImmSummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalHematologyImm.entrySubtitle')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-rose-300 transition-transform duration-150 group-hover:text-rose-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 90: Chapter 9 Clinical Toxicology, Toxidromes & Antidote Stabilization Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalToxicology}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-lime-400/35 bg-lime-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-lime-300/70 hover:bg-lime-500/[0.15] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-lime-400/40 bg-lime-500/20 text-lime-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Biohazard className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalToxicology.entryTitle')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-lime-200"
                  >
                    {toxicologySummary.completedCount}/{toxicologySummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalToxicology.entrySubtitle')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-lime-300 transition-transform duration-150 group-hover:text-lime-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 91: Chapter 10 Clinical Infectious Disease, Sepsis & Antimicrobial Stewardship Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalInfectiousSepsis}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-cyan-400/35 bg-cyan-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-cyan-300/70 hover:bg-cyan-500/[0.15] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-500/20 text-cyan-200 transition-transform duration-150 group-hover:scale-105"
              >
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalInfectiousSepsis.entryTitle')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-cyan-200"
                  >
                    {infectiousSepsisSummary.completedCount}/{infectiousSepsisSummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalInfectiousSepsis.entrySubtitle')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-cyan-300 transition-transform duration-150 group-hover:text-cyan-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 92: Chapter 10 Clinical Trauma, Burns & Hemorrhagic Resuscitation Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalTraumaBurns}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-red-400/35 bg-red-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-red-300/70 hover:bg-red-500/[0.15] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-400/40 bg-red-500/20 text-red-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Bandage className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalTraumaBurns.entryTitle')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-red-200"
                  >
                    {traumaBurnsSummary.completedCount}/{traumaBurnsSummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalTraumaBurns.entrySubtitle')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-red-300 transition-transform duration-150 group-hover:text-red-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 93: Chapter 10 Clinical Obstetrics, Maternal-Fetal & Peripartum Emergencies Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalObstetrics}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-pink-400/35 bg-pink-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-pink-300/70 hover:bg-pink-500/[0.15] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-pink-400/40 bg-pink-500/20 text-pink-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Baby className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalObstetrics.entryTitle')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-pink-200"
                  >
                    {obstetricsSummary.completedCount}/{obstetricsSummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalObstetrics.entrySubtitle')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-pink-300 transition-transform duration-150 group-hover:text-pink-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 94: Chapter 10 Clinical Pediatrics, Neonatology (NICU) & PICU Stabilization Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalPediatricsNicu}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-blue-400/35 bg-blue-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-blue-300/70 hover:bg-blue-500/[0.15] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-400/40 bg-blue-500/20 text-blue-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Thermometer className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalPediatricsNicu.entryTitle')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-blue-200"
                  >
                    {pediatricsNicuSummary.completedCount}/{pediatricsNicuSummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalPediatricsNicu.entrySubtitle')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-blue-300 transition-transform duration-150 group-hover:text-blue-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 95: Chapter 10 Clinical Perioperative, Anesthesiology & Surgical Critical Care Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalPerioperativeAnesthesia}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-purple-400/35 bg-purple-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-purple-300/70 hover:bg-purple-500/[0.15] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-purple-400/40 bg-purple-500/20 text-purple-200 transition-transform duration-150 group-hover:scale-105"
              >
                <ShieldPlus className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalPerioperativeAnesthesia.entryTitle')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-purple-200"
                  >
                    {perioperativeAnesthesiaSummary.completedCount}/
                    {perioperativeAnesthesiaSummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalPerioperativeAnesthesia.entrySubtitle')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-purple-300 transition-transform duration-150 group-hover:text-purple-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 96: Chapter 10 Clinical Oncology, Tumor Emergencies & Immunotherapy Critical Care Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalOncologyEmergencies}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-yellow-400/35 bg-yellow-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-yellow-300/70 hover:bg-yellow-500/[0.15] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-yellow-400/40 bg-yellow-500/20 text-yellow-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Atom className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalOncologyEmergencies.entryTitle')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-yellow-200"
                  >
                    {oncologyEmergenciesSummary.completedCount}/
                    {oncologyEmergenciesSummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalOncologyEmergencies.entrySubtitle')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-yellow-300 transition-transform duration-150 group-hover:text-yellow-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 97: Chapter 10 Clinical Vascular, Aortic & Acute Ischemic Emergencies Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalVascularEmergencies}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-teal-400/35 bg-teal-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-teal-300/70 hover:bg-teal-500/[0.15] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-teal-400/40 bg-teal-500/20 text-teal-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Activity className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalVascularEmergencies.entryTitle')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-teal-200"
                  >
                    {vascularEmergenciesSummary.completedCount}/
                    {vascularEmergenciesSummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalVascularEmergencies.entrySubtitle')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-teal-300 transition-transform duration-150 group-hover:text-teal-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 98: Chapter 10 Clinical Environmental, Thermal, Submersion & Envenomation Emergencies Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalEnvironmentalEmergencies}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-cyan-400/35 bg-cyan-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-cyan-300/70 hover:bg-cyan-500/[0.15] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-500/20 text-cyan-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Snowflake className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalEnvironmentalEmergencies.entryTitle')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-cyan-200"
                  >
                    {environmentalEmergenciesSummary.completedCount}/
                    {environmentalEmergenciesSummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(
                    language,
                    'clinicalEnvironmentalEmergencies.entrySubtitle',
                  )}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-cyan-300 transition-transform duration-150 group-hover:text-cyan-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 99: Chapter 10 Clinical Rheumatology, Autoimmune, Severe Cutaneous (SJS/TEN) & HLH Emergencies Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalAutoimmuneRheum}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-fuchsia-400/35 bg-fuchsia-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-fuchsia-300/70 hover:bg-fuchsia-500/[0.15] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-fuchsia-400/40 bg-fuchsia-500/20 text-fuchsia-200 transition-transform duration-150 group-hover:scale-105"
              >
                <ShieldAlert className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalAutoimmuneRheum.title')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-fuchsia-200"
                  >
                    {autoimmuneRheumSummary.completedCount}/
                    {autoimmuneRheumSummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalAutoimmuneRheum.drawerDesc')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-fuchsia-300 transition-transform duration-150 group-hover:text-fuchsia-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 100: Chapter 10 Finale — Clinical Critical Care, MODS, ECMO & Advanced Resuscitation Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalCriticalCareMods}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-amber-300/40 bg-gradient-to-l from-cyan-500/[0.14] to-amber-500/[0.10] p-3.5 text-start transition-all duration-150 hover:border-amber-200/75 hover:from-cyan-500/[0.22] hover:to-amber-500/[0.18] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-300/45 bg-amber-400/20 text-amber-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Cpu className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalCriticalCareMods.title')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-amber-200"
                  >
                    {criticalCareModsSummary.completedCount}/
                    {criticalCareModsSummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalCriticalCareMods.drawerDesc')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-amber-300 transition-transform duration-150 group-hover:text-amber-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 101: Volume 3 / Chapter 11 Kickoff — Clinical Solid-Organ Transplant, Allograft Rejection & Immunosuppression Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalTransplantImm}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-teal-400/40 bg-gradient-to-l from-teal-500/[0.14] to-emerald-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-teal-300/75 hover:from-teal-500/[0.22] hover:to-emerald-500/[0.16] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-teal-400/45 bg-teal-500/20 text-teal-200 transition-transform duration-150 group-hover:scale-105"
              >
                <HeartHandshake className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalTransplantImm.title')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-teal-200"
                  >
                    {transplantImmSummary.completedCount}/
                    {transplantImmSummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalTransplantImm.drawerDesc')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-teal-300 transition-transform duration-150 group-hover:text-teal-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 102: Volume 3 / Chapter 11 — Clinical Pulmonology, Interventional Airway & Pulmonary Hypertension Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalPulmPh}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-sky-400/40 bg-gradient-to-l from-sky-500/[0.14] to-cyan-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-sky-300/75 hover:from-sky-500/[0.22] hover:to-cyan-500/[0.16] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/45 bg-sky-500/20 text-sky-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Wind className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalPulmPh.title')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-sky-200"
                  >
                    {pulmPhSummary.completedCount}/{pulmPhSummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalPulmPh.drawerDesc')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-sky-300 transition-transform duration-150 group-hover:text-sky-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 103: Volume 3 / Chapter 11 — Clinical Neuromuscular, Spinal Cord & Autonomic Emergencies Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalNeuromuscularAuto}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-violet-400/40 bg-gradient-to-l from-violet-500/[0.14] to-indigo-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-violet-300/75 hover:from-violet-500/[0.22] hover:to-indigo-500/[0.16] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/45 bg-violet-500/20 text-violet-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Zap className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalNeuromuscularAuto.title')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-violet-200"
                  >
                    {neuromuscularAutoSummary.completedCount}/
                    {neuromuscularAutoSummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalNeuromuscularAuto.drawerDesc')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-violet-300 transition-transform duration-150 group-hover:text-violet-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 104: Volume 3 / Chapter 11 — Clinical Urology, Pelvic & Acute Surgical-Reproductive Emergencies Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalUrologyPelvic}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-blue-400/40 bg-gradient-to-l from-blue-500/[0.14] to-cyan-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-blue-300/75 hover:from-blue-500/[0.22] hover:to-cyan-500/[0.16] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-400/45 bg-blue-500/20 text-blue-200 transition-transform duration-150 group-hover:scale-105"
              >
                <HeartPulse className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalUrologyPelvic.title')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-blue-200"
                  >
                    {urologyPelvicSummary.completedCount}/
                    {urologyPelvicSummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalUrologyPelvic.drawerDesc')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-blue-300 transition-transform duration-150 group-hover:text-blue-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 105: Volume 3 / Chapter 11 — Clinical Ophthalmology, ENT & Cranio-Orbital Emergencies Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalOphthalmologyEnt}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-emerald-400/40 bg-gradient-to-l from-emerald-500/[0.14] to-teal-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-emerald-300/75 hover:from-emerald-500/[0.22] hover:to-teal-500/[0.16] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-400/45 bg-emerald-500/20 text-emerald-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Eye className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalOphthalmologyEnt.title')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-emerald-200"
                  >
                    {ophthalmologyEntSummary.completedCount}/
                    {ophthalmologyEntSummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalOphthalmologyEnt.drawerDesc')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-emerald-300 transition-transform duration-150 group-hover:text-emerald-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 106: Volume 3 / Chapter 11 — Clinical Psychiatry, Acute Psychopharmacology & Neuro-Behavioral Emergencies Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalPsychiatryNeuro}
            aria-haspopup="dialog"
            className="group flex w-full min-h-[44px] items-center justify-between gap-3 rounded-2xl border border-indigo-400/40 bg-gradient-to-l from-indigo-500/[0.14] to-violet-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-indigo-300/75 hover:from-indigo-500/[0.22] hover:to-violet-500/[0.16] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-400/45 bg-indigo-500/20 text-indigo-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Brain className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalPsychiatryNeuro.title')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-indigo-200"
                  >
                    {psychiatryNeuroSummary.completedCount}/
                    {psychiatryNeuroSummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalPsychiatryNeuro.drawerDesc')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-indigo-300 transition-transform duration-150 group-hover:text-indigo-200"
              aria-hidden="true"
            />
          </button>

          {/* Phase 107: Volume 3 / Chapter 11 — Clinical Orthopedics, Bone-Joint Infections & Acute Spine Emergencies Lab Entry */}
          <button
            type="button"
            onClick={handleOpenClinicalOrthopedicsSpine}
            aria-haspopup="dialog"
            className="group flex w-full min-h-[44px] items-center justify-between gap-3 rounded-2xl border border-amber-400/40 bg-gradient-to-l from-amber-500/[0.14] to-emerald-500/[0.08] p-3.5 text-start transition-all duration-150 hover:border-amber-300/75 hover:from-amber-500/[0.22] hover:to-emerald-500/[0.16] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-400/45 bg-amber-500/20 text-amber-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Bone className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'clinicalOrthopedicsSpine.title')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-amber-200"
                  >
                    {orthopedicsSpineSummary.completedCount}/
                    {orthopedicsSpineSummary.totalCases}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {t(language, 'clinicalOrthopedicsSpine.drawerDesc')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-amber-300 transition-transform duration-150 group-hover:text-amber-200"
              aria-hidden="true"
            />
          </button>

          {/* 1c. Phase 66: RPG Trainee Profile Card */}
          <button
            type="button"
            onClick={handleOpenProfile}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-violet-400/35 bg-gradient-to-l from-violet-500/15 to-cyan-500/10 p-3.5 text-start transition-all duration-150 hover:border-violet-300/70 hover:from-violet-500/25 hover:to-cyan-500/20 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/40 bg-violet-500/20 text-violet-200 transition-transform duration-150 group-hover:scale-105"
              >
                <User className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'profileDrawerTitle')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 rounded-md border border-violet-400/45 bg-violet-500/20 px-1.5 py-0.5 font-mono text-[11px] font-extrabold tabular-nums text-violet-100"
                  >
                    {t(language, 'levelShort')} {traineeXpInfo.level}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  {traineeProfile.studentCode.trim() ? (
                    <span dir="ltr" className="font-mono text-cyan-200">
                      #{traineeProfile.studentCode.trim()}
                    </span>
                  ) : (
                    <span>
                      {language === 'fa'
                        ? traineeClassSpec.titleFa
                        : traineeClassSpec.titleEn}
                    </span>
                  )}
                  <span aria-hidden="true" className="mx-1.5 text-slate-500">
                    ·
                  </span>
                  <span>
                    {language === 'fa'
                      ? traineeXpInfo.rankFa
                      : traineeXpInfo.rankEn}
                  </span>
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-violet-300 transition-transform duration-150 group-hover:text-violet-200"
              aria-hidden="true"
            />
          </button>

          {/* 1d. Phase 70: Hall of Fame & Secret Instructor Transcript */}
          <button
            type="button"
            onClick={handleOpenHallOfFame}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-amber-400/35 bg-gradient-to-l from-amber-500/15 via-yellow-500/10 to-cyan-500/10 p-3.5 text-start transition-all duration-150 hover:border-amber-300/70 hover:from-amber-500/25 hover:to-cyan-500/20 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/20 text-amber-200 transition-transform duration-150 group-hover:scale-105 shadow-[0_0_18px_rgba(251,191,36,0.2)]"
              >
                <Trophy className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="truncate text-sm font-bold text-slate-50">
                    {t(language, 'hallOfFameDrawerBtn')}
                  </span>
                  <span
                    dir="ltr"
                    className="shrink-0 rounded-md border border-amber-400/45 bg-amber-500/20 px-1.5 py-0.5 font-mono text-[11px] font-extrabold tabular-nums text-amber-100"
                  >
                    🏆 {hofSummary.unlockedCount}/8
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-300/85">
                  <span>{t(language, 'hallOfFameDrawerSubtitle')}</span>
                  <span aria-hidden="true" className="mx-1.5 text-slate-500">
                    ·
                  </span>
                  <span className="text-cyan-200">
                    {hofSummary.scientificMasteryPct}% {t(language, 'scientificMastery')}
                  </span>
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-amber-300 transition-transform duration-150 group-hover:text-amber-200"
              aria-hidden="true"
            />
          </button>

          {/* 2. Settings (with prominent Gear Icon ⚙️) */}
          <button
            type="button"
            onClick={handleOpenSettings}
            aria-haspopup="dialog"
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.04] p-3.5 text-start transition-all duration-150 hover:border-cyan-400/40 hover:bg-white/[0.08] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300 transition-transform duration-200 group-hover:rotate-45"
              >
                <Settings className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-sm font-bold text-slate-100 group-hover:text-white">
                  <span>{t(language, 'settings.title')}</span>
                  <span aria-hidden="true" className="text-xs">
                    ⚙️
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-400">
                  {t(language, 'settings.subtitle')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 group-hover:text-cyan-300"
              aria-hidden="true"
            />
          </button>

          {/* 2b. Quick Guide / راهنمای سریع (?) */}
          <button
            type="button"
            onClick={handleOpenQuickGuide}
            className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.04] p-3.5 text-start transition-all duration-150 hover:border-sky-400/40 hover:bg-white/[0.08] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/15 text-sky-300"
              >
                <HelpCircle className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-sm font-bold text-slate-100 group-hover:text-white">
                  <span>{t(language, 'guideButton')}</span>
                  <span
                    aria-hidden="true"
                    className="rounded border border-sky-400/30 bg-sky-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-200"
                  >
                    ?
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-400">
                  {t(language, 'guideButtonDesc')}
                </p>
              </div>
            </div>

            <ForwardChevron
              className="h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 group-hover:text-sky-300"
              aria-hidden="true"
            />
          </button>

          {/* 3. About BioPolis (Collapsible Accordion) */}
          <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.04]">
            <button
              type="button"
              onClick={() => setAboutExpanded((prev) => !prev)}
              aria-expanded={aboutExpanded}
              className="flex w-full items-center justify-between gap-3 p-3.5 text-start transition-colors duration-150 hover:bg-white/[0.04] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-cyan-400"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300"
                >
                  <Info className="h-4 w-4" />
                </div>
                <span className="truncate text-sm font-bold text-slate-100">
                  {t(language, 'aboutTitle')}
                </span>
              </div>
              {aboutExpanded ? (
                <ChevronUp
                  className="h-4 w-4 shrink-0 text-emerald-300"
                  aria-hidden="true"
                />
              ) : (
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-slate-400"
                  aria-hidden="true"
                />
              )}
            </button>

            {aboutExpanded && (
              <div className="space-y-3 border-t border-white/[0.07] px-3.5 pb-3.5 pt-3">
                <p className="text-xs leading-relaxed text-slate-300">
                  {t(language, 'aboutBody')}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {featurePills.map((pill) => (
                    <span
                      key={pill}
                      className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/25 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-200"
                    >
                      <Sparkles
                        className="h-3 w-3 shrink-0 text-cyan-300"
                        aria-hidden="true"
                      />
                      <span>{pill}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 4. End Credits / تیتراژ پایانی (Collapsible Accordion) */}
          <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.04]">
            <button
              type="button"
              onClick={() => setCreditsExpanded((prev) => !prev)}
              aria-expanded={creditsExpanded}
              className="flex w-full items-center justify-between gap-3 p-3.5 text-start transition-colors duration-150 hover:bg-white/[0.04] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-cyan-400"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-500/15 text-amber-300"
                >
                  <Award className="h-4 w-4" />
                </div>
                <span className="truncate text-sm font-bold text-slate-100">
                  {t(language, 'creditsTitle')}
                </span>
              </div>
              {creditsExpanded ? (
                <ChevronUp
                  className="h-4 w-4 shrink-0 text-amber-300"
                  aria-hidden="true"
                />
              ) : (
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-slate-400"
                  aria-hidden="true"
                />
              )}
            </button>

            {creditsExpanded && (
              <div className="space-y-2.5 border-t border-white/[0.07] px-3.5 pb-3.5 pt-3 text-xs">
                {/* Created & Developed by */}
                <div className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-slate-950/60 px-3 py-2">
                  <span className="flex items-center gap-1.5 text-slate-400">
                    <User
                      className="h-3.5 w-3.5 shrink-0 text-amber-300"
                      aria-hidden="true"
                    />
                    <span>{t(language, 'creditsCreatorLabel')}</span>
                  </span>
                  <span className="font-bold text-amber-200">
                    {t(language, 'creditsCreatorName')}
                  </span>
                </div>

                {/* Simulation Engine */}
                <div className="space-y-1 rounded-xl border border-white/[0.06] bg-slate-950/60 px-3 py-2">
                  <span className="flex items-center gap-1.5 text-slate-400">
                    <Cpu
                      className="h-3.5 w-3.5 shrink-0 text-cyan-300"
                      aria-hidden="true"
                    />
                    <span>{t(language, 'creditsEngineLabel')}</span>
                  </span>
                  <p
                    dir="ltr"
                    className="font-mono text-[11px] font-semibold text-cyan-200"
                  >
                    React • TypeScript • Vanilla Three.js • Web Audio API
                  </p>
                </div>

                {/* Version */}
                <div className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.06] bg-slate-950/60 px-3 py-2">
                  <span className="text-slate-400">
                    {t(language, 'creditsVersionLabel')}
                  </span>
                  <span
                    dir="ltr"
                    className="font-mono text-[11px] font-bold text-emerald-300"
                  >
                    v1.1 — BioPolis زیست‌شهر
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* 5. In-Game Actions (visible ONLY when screen === 'playing') */}
          {screen === 'playing' && (
            <div className="space-y-2 rounded-2xl border border-white/[0.07] bg-white/[0.04] p-3.5">
              <button
                type="button"
                onClick={handleResume}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/55 bg-cyan-500/20 px-4 py-2 text-xs font-bold text-cyan-50 transition-all duration-150 hover:border-cyan-300 hover:bg-cyan-500/30 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                <Play
                  className="h-4 w-4 shrink-0 text-cyan-300"
                  aria-hidden="true"
                />
                <span>{t(language, 'settings.resume')}</span>
              </button>

              <button
                type="button"
                onClick={handleBackToMainMenu}
                className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-slate-950/70 px-4 py-2 text-xs font-semibold text-slate-200 transition-all duration-150 hover:border-rose-400/45 hover:bg-rose-500/15 hover:text-rose-100 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
              >
                <Home
                  className="h-3.5 w-3.5 shrink-0 text-slate-400"
                  aria-hidden="true"
                />
                <span>{t(language, 'menu.backToMainMenu')}</span>
              </button>
            </div>
          )}
        </div>

        {/* Bottom Subtle Brand Footer */}
        <div className="shrink-0 border-t border-white/[0.07] px-5 pt-3 text-center text-[11px] text-slate-400">
          <span>{t(language, 'app.title')}</span>
          <span aria-hidden="true" className="mx-1.5 text-slate-600">
            •
          </span>
          <span>{t(language, 'creditsCreatorName')}</span>
        </div>
      </aside>
    </div>
  );
}

export default AppMenuDrawer;
