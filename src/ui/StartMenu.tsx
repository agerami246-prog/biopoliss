import { Activity, Atom, Baby, Bandage, Biohazard, BookOpen, Brain, Check, Compass, Droplets, Flame, FlaskConical, Gamepad2, HeartPulse, Menu, Microscope, Pill, Play, Shield, ShieldAlert, ShieldPlus, Snowflake, Stethoscope, Syringe, Target, Thermometer, Wind, Zap } from 'lucide-react';
import { type AnatomySex, type ExperienceMode, type GameMode, useGameStore } from '../core/gameStore';
import { SEX_PROFILE_LIST } from '../data/sexProfiles';
import { computeClinicalCardiologyEcgSummary } from '../gameplay/clinicalCardiologyEcg';
import { computeClinicalDiagnosticsSummary } from '../gameplay/clinicalDiagnostics';
import { computeClinicalEndocrinologySummary } from '../gameplay/clinicalEndocrinology';
import { computeClinicalHematologyImmSummary } from '../gameplay/clinicalHematologyImm';
import { computeClinicalHepatologyGiSummary } from '../gameplay/clinicalHepatologyGi';
import { computeClinicalIcuAbgSummary } from '../gameplay/clinicalIcuAbg';
import { computeClinicalInfectiousSepsisSummary } from '../gameplay/clinicalInfectiousSepsis';
import { computeClinicalNephrologySummary } from '../gameplay/clinicalNephrology';
import { computeClinicalNeuroIcuSummary } from '../gameplay/clinicalNeuroIcu';
import { computeClinicalPharmacologySummary } from '../gameplay/clinicalPharmacology';
import { computeClinicalToxicologySummary } from '../gameplay/clinicalToxicology';
import { computeClinicalTraumaBurnsSummary } from '../gameplay/clinicalTraumaBurns';
import { computeClinicalObstetricsSummary } from '../gameplay/clinicalObstetrics';
import { computeClinicalOncologyEmergenciesSummary } from '../gameplay/clinicalOncologyEmergencies';
import { computeClinicalPediatricsNicuSummary } from '../gameplay/clinicalPediatricsNicu';
import { computeClinicalPerioperativeAnesthesiaSummary } from '../gameplay/clinicalPerioperativeAnesthesia';
import { computeClinicalVascularEmergenciesSummary } from '../gameplay/clinicalVascularEmergencies';
import { computeClinicalEnvironmentalEmergenciesSummary } from '../gameplay/clinicalEnvironmentalEmergencies';
import { computeEmergencyCampaignSummary } from '../gameplay/emergencyCampaign';
import { LANGUAGE_META, t } from '../i18n/translations';
import EmergencyResponseModal from './EmergencyResponseModal';
import PauseSettingsModal from './PauseSettingsModal';

function AnatomyGlyph({
  sex,
  active,
}: {
  sex: AnatomySex;
  active: boolean;
}) {
  const strokeClass = active
    ? sex === 'male'
      ? 'stroke-cyan-300'
      : 'stroke-rose-300'
    : 'stroke-slate-400 group-hover:stroke-slate-200';

  if (sex === 'male') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={`h-4 w-4 shrink-0 transition-colors duration-150 sm:h-5 sm:w-5 ${strokeClass}`}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="10" cy="14" r="5" />
        <path d="M13.6 10.4L19 5" />
        <path d="M14.5 5H19V9.5" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`h-4 w-4 shrink-0 transition-colors duration-150 sm:h-5 sm:w-5 ${strokeClass}`}
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="9" r="5" />
      <path d="M12 14V21" />
      <path d="M9 18H15" />
    </svg>
  );
}

export default function StartMenu() {
  const language = useGameStore((state) => state.language);
  const sex = useGameStore((state) => state.sex);
  const experienceMode = useGameStore((state) => state.experienceMode);
  const setSex = useGameStore((state) => state.setSex);
  const setExperienceMode = useGameStore((state) => state.setExperienceMode);
  const setMode = useGameStore((state) => state.setMode);
  const setScreen = useGameStore((state) => state.setScreen);
  const setScenarioModalOpen = useGameStore((state) => state.setScenarioModalOpen);
  const setAtlasModalOpen = useGameStore((state) => state.setAtlasModalOpen);
  const isSettingsModalOpen = useGameStore((state) => state.isSettingsModalOpen);
  const setSettingsModalOpen = useGameStore((state) => state.setSettingsModalOpen);
  const isMenuDrawerOpen = useGameStore((state) => state.isMenuDrawerOpen);
  const setMenuDrawerOpen = useGameStore((state) => state.setMenuDrawerOpen);
  const completedScenarios = useGameStore((state) => state.completedScenarios);
  const enterHeroArena = useGameStore((state) => state.enterHeroArena);
  const isEmergencyModalOpen = useGameStore((state) => state.isEmergencyModalOpen);
  const setEmergencyModalOpen = useGameStore((state) => state.setEmergencyModalOpen);
  const emergencyCampaign = useGameStore((state) => state.emergencyCampaign);
  const setEmergencyCampaignOpen = useGameStore((state) => state.setEmergencyCampaignOpen);
  const clinicalDiagnostics = useGameStore((state) => state.clinicalDiagnostics);
  const setClinicalDiagnosticsOpen = useGameStore((state) => state.setClinicalDiagnosticsOpen);
  const clinicalPharmacology = useGameStore((state) => state.clinicalPharmacology);
  const setClinicalPharmacologyOpen = useGameStore((state) => state.setClinicalPharmacologyOpen);
  const clinicalIcuAbg = useGameStore((state) => state.clinicalIcuAbg);
  const setClinicalIcuAbgOpen = useGameStore((state) => state.setClinicalIcuAbgOpen);
  const clinicalCardiologyEcg = useGameStore((state) => state.clinicalCardiologyEcg);
  const setClinicalCardiologyEcgOpen = useGameStore((state) => state.setClinicalCardiologyEcgOpen);
  const clinicalNeuroIcu = useGameStore((state) => state.clinicalNeuroIcu);
  const setClinicalNeuroIcuOpen = useGameStore((state) => state.setClinicalNeuroIcuOpen);
  const clinicalNephrology = useGameStore((state) => state.clinicalNephrology);
  const setClinicalNephrologyOpen = useGameStore((state) => state.setClinicalNephrologyOpen);
  const clinicalEndocrinology = useGameStore((state) => state.clinicalEndocrinology);
  const setClinicalEndocrinologyOpen = useGameStore((state) => state.setClinicalEndocrinologyOpen);
  const clinicalHepatologyGi = useGameStore((state) => state.clinicalHepatologyGi);
  const setClinicalHepatologyGiOpen = useGameStore((state) => state.setClinicalHepatologyGiOpen);
  const clinicalHematologyImm = useGameStore((state) => state.clinicalHematologyImm);
  const setClinicalHematologyImmOpen = useGameStore((state) => state.setClinicalHematologyImmOpen);
  const clinicalToxicology = useGameStore((state) => state.clinicalToxicology);
  const setClinicalToxicologyOpen = useGameStore((state) => state.setClinicalToxicologyOpen);
  const clinicalInfectiousSepsis = useGameStore((state) => state.clinicalInfectiousSepsis);
  const setClinicalInfectiousSepsisOpen = useGameStore((state) => state.setClinicalInfectiousSepsisOpen);
  const clinicalTraumaBurns = useGameStore((state) => state.clinicalTraumaBurns);
  const setClinicalTraumaBurnsOpen = useGameStore((state) => state.setClinicalTraumaBurnsOpen);
  const clinicalObstetrics = useGameStore((state) => state.clinicalObstetrics);
  const setClinicalObstetricsOpen = useGameStore((state) => state.setClinicalObstetricsOpen);
  const clinicalPediatricsNicu = useGameStore((state) => state.clinicalPediatricsNicu);
  const setClinicalPediatricsNicuOpen = useGameStore((state) => state.setClinicalPediatricsNicuOpen);
  const clinicalPerioperativeAnesthesia = useGameStore((state) => state.clinicalPerioperativeAnesthesia);
  const setClinicalPerioperativeAnesthesiaOpen = useGameStore((state) => state.setClinicalPerioperativeAnesthesiaOpen);
  const clinicalOncologyEmergencies = useGameStore((state) => state.clinicalOncologyEmergencies);
  const setClinicalOncologyEmergenciesOpen = useGameStore((state) => state.setClinicalOncologyEmergenciesOpen);
  const clinicalVascularEmergencies = useGameStore((state) => state.clinicalVascularEmergencies);
  const setClinicalVascularEmergenciesOpen = useGameStore((state) => state.setClinicalVascularEmergenciesOpen);
  const clinicalEnvironmentalEmergencies = useGameStore((state) => state.clinicalEnvironmentalEmergencies);
  const setClinicalEnvironmentalEmergenciesOpen = useGameStore((state) => state.setClinicalEnvironmentalEmergenciesOpen);
  const campaignSummary = computeEmergencyCampaignSummary(emergencyCampaign);
  const diagnosticsSummary = computeClinicalDiagnosticsSummary(clinicalDiagnostics);
  const pharmacologySummary = computeClinicalPharmacologySummary(clinicalPharmacology);
  const icuAbgSummary = computeClinicalIcuAbgSummary(clinicalIcuAbg);
  const cardiologySummary = computeClinicalCardiologyEcgSummary(clinicalCardiologyEcg);
  const neuroIcuSummary = computeClinicalNeuroIcuSummary(clinicalNeuroIcu);
  const nephrologySummary = computeClinicalNephrologySummary(clinicalNephrology);
  const endocrinologySummary = computeClinicalEndocrinologySummary(clinicalEndocrinology);
  const hepatologyGiSummary = computeClinicalHepatologyGiSummary(clinicalHepatologyGi);
  const hematologyImmSummary = computeClinicalHematologyImmSummary(clinicalHematologyImm);
  const toxicologySummary = computeClinicalToxicologySummary(clinicalToxicology);
  const infectiousSepsisSummary = computeClinicalInfectiousSepsisSummary(clinicalInfectiousSepsis);
  const traumaBurnsSummary = computeClinicalTraumaBurnsSummary(clinicalTraumaBurns);
  const obstetricsSummary = computeClinicalObstetricsSummary(clinicalObstetrics);
  const pediatricsNicuSummary = computeClinicalPediatricsNicuSummary(clinicalPediatricsNicu);
  const perioperativeAnesthesiaSummary = computeClinicalPerioperativeAnesthesiaSummary(clinicalPerioperativeAnesthesia);
  const oncologyEmergenciesSummary = computeClinicalOncologyEmergenciesSummary(clinicalOncologyEmergencies);
  const vascularEmergenciesSummary = computeClinicalVascularEmergenciesSummary(clinicalVascularEmergencies);
  const environmentalEmergenciesSummary = computeClinicalEnvironmentalEmergenciesSummary(clinicalEnvironmentalEmergencies);

  const dir = LANGUAGE_META[language].dir;

  const handleEnterMode = (mode: GameMode) => {
    setMode(mode);
    setScreen('playing');
  };

  return (
    <main
      dir={dir}
      className="relative flex min-h-[100dvh] w-full flex-col items-center justify-between overflow-x-hidden overflow-y-auto select-none overscroll-contain bg-slate-950 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom,0px))] text-slate-100 sm:px-8 sm:pb-8"
    >
      {/* Subtle CSS bioluminescent cyan & emerald radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_55%_45%_at_50%_24%,rgba(6,182,212,0.14),transparent_70%),radial-gradient(ellipse_45%_40%_at_72%_78%,rgba(16,185,129,0.10),transparent_72%),radial-gradient(ellipse_40%_35%_at_26%_74%,rgba(6,182,212,0.08),transparent_70%)]"
      />

      {/* Precision anatomical coordinate backdrop */}
      <svg
        aria-hidden="true"
        viewBox="0 0 800 800"
        fill="none"
        className="pointer-events-none fixed left-1/2 top-1/2 h-[640px] w-[640px] -translate-x-1/2 -translate-y-1/2 opacity-25 sm:h-[820px] sm:w-[820px]"
      >
        <circle cx="400" cy="400" r="210" stroke="#06b6d4" strokeOpacity="0.22" strokeWidth="1" />
        <circle
          cx="400"
          cy="400"
          r="305"
          stroke="#10b981"
          strokeOpacity="0.16"
          strokeWidth="1"
          strokeDasharray="4 8"
        />
        <circle cx="400" cy="400" r="390" stroke="#1e293b" strokeOpacity="0.7" strokeWidth="1" />
        <line x1="400" y1="30" x2="400" y2="770" stroke="#1e293b" strokeOpacity="0.55" strokeWidth="1" />
        <line x1="30" y1="400" x2="770" y2="400" stroke="#1e293b" strokeOpacity="0.55" strokeWidth="1" />
      </svg>

      {/* Top Utility Bar in Normal Flex Document Flow (Single clean Hamburger Menu button ☰) */}
      <header className="relative z-20 flex w-full max-w-2xl shrink-0 items-center justify-between gap-2 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2 sm:pt-5">
        <button
          type="button"
          onClick={() => setMenuDrawerOpen(!isMenuDrawerOpen)}
          aria-haspopup="dialog"
          aria-expanded={isMenuDrawerOpen}
          aria-label={t(language, 'menuDrawerTitle')}
          title={t(language, 'menuDrawerTitle')}
          className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] px-3 text-slate-200 backdrop-blur-xl transition-all duration-150 hover:border-cyan-400/40 hover:bg-white/[0.10] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 active:scale-95"
        >
          <Menu className="h-5 w-5 shrink-0 text-cyan-300" aria-hidden="true" />
        </button>
      </header>

      {/* Center Content Column in clean vertical flex flow */}
      <div className="relative z-10 my-auto flex w-full max-w-lg flex-col items-center py-2 text-center sm:py-4">
        {/* Clean Unboxed Metadata Kicker */}
        <p className="text-xs font-semibold tracking-wide text-cyan-300/90">
          <span>{t(language, 'app.tag.interactive3d')}</span>
          <span aria-hidden="true" className="mx-2 text-slate-600">
            ·
          </span>
          <span>{t(language, 'app.tag.systemsCount')}</span>
        </p>

        <h1 className="mt-2.5 text-4xl font-extrabold tracking-tight text-slate-50 [text-wrap:balance] sm:mt-3.5 sm:text-6xl">
          {t(language, 'app.title')}
        </h1>

        <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-300 [text-wrap:balance] sm:mt-3 sm:text-base">
          {t(language, 'app.subtitle')}
        </p>

        <div
          aria-hidden="true"
          className="mt-3.5 h-px w-24 bg-gradient-to-l from-transparent via-cyan-400/45 to-transparent sm:mt-5"
        />

        {/* Male / Female Anatomy Selector Cards (Unified Medical-Glass Polish) */}
        <section
          dir={dir}
          aria-label={t(language, 'sex.sectionAria')}
          className="mt-4 w-full text-start sm:mt-5"
        >
          <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
            <span className="font-medium text-slate-300">
              {t(language, 'sex.selectBase')}
            </span>
            <span>{t(language, 'sex.activeProfile')}</span>
          </div>

          <div
            role="radiogroup"
            aria-label={t(language, 'sex.radioGroupAria')}
            className="grid grid-cols-2 gap-2.5 sm:gap-3"
          >
            {SEX_PROFILE_LIST.map((profile) => {
              const isActive = sex === profile.id;
              const isMale = profile.id === 'male';

              const cardClasses = isActive
                ? isMale
                  ? 'border-cyan-400/75 bg-cyan-500/[0.11] shadow-[0_0_24px_rgba(6,182,212,0.18)] ring-1 ring-inset ring-cyan-400/30'
                  : 'border-rose-400/75 bg-rose-500/[0.11] shadow-[0_0_24px_rgba(244,63,94,0.18)] ring-1 ring-inset ring-rose-400/30'
                : 'border-white/10 bg-white/[0.04] hover:border-white/20 hover:bg-white/[0.07]';

              const accentTextClass = isMale ? 'text-cyan-300' : 'text-rose-300';
              const focusRingClass = isMale
                ? 'focus-visible:outline-cyan-400'
                : 'focus-visible:outline-rose-400';

              const labelText = isMale
                ? t(language, 'sex.male', profile.label)
                : t(language, 'sex.female', profile.label);
              const skeletalText = isMale
                ? t(language, 'sex.male.skeletal', profile.skeletalNote)
                : t(language, 'sex.female.skeletal', profile.skeletalNote);
              const hormoneText = isMale
                ? t(language, 'sex.male.hormone', profile.hormoneProfile)
                : t(language, 'sex.female.hormone', profile.hormoneProfile);
              const muscleText = isMale
                ? t(language, 'sex.male.muscle', profile.muscleMassNote)
                : t(language, 'sex.female.muscle', profile.muscleMassNote);

              return (
                <button
                  key={profile.id}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  onClick={() => setSex(profile.id)}
                  className={`group flex min-h-[124px] flex-col justify-between rounded-2xl border p-3 text-start backdrop-blur-xl transition-all duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 sm:min-h-[136px] sm:p-4 ${focusRingClass} ${cardClasses}`}
                >
                  {/* Card Header */}
                  <div className="flex w-full items-start justify-between gap-1.5">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <AnatomyGlyph sex={profile.id} active={isActive} />
                      <span
                        className={`truncate text-xs font-bold tracking-tight sm:text-base ${
                          isActive ? 'text-slate-50' : 'text-slate-200'
                        }`}
                      >
                        {labelText}
                      </span>
                    </div>

                    {isActive ? (
                      <span
                        className={`inline-flex shrink-0 items-center gap-0.5 whitespace-nowrap text-[10.5px] font-semibold sm:text-[11px] ${accentTextClass}`}
                      >
                        <Check className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                        <span>{t(language, 'sex.active')}</span>
                      </span>
                    ) : (
                      <span className="shrink-0 whitespace-nowrap text-[10.5px] text-slate-500 transition-colors group-hover:text-slate-300 sm:text-[11px]">
                        {t(language, 'sex.select')}
                      </span>
                    )}
                  </div>

                  {/* Compact Tabular Baseline Readout */}
                  <div
                    dir="ltr"
                    className="mt-2 flex items-center justify-end gap-1.5 font-mono text-[10.5px] tabular-nums text-slate-300 sm:text-[11px]"
                  >
                    <span className={isActive ? accentTextClass : 'text-slate-300'}>
                      {profile.baselineBpm} BPM
                    </span>
                    <span aria-hidden="true" className="text-slate-600">
                      ·
                    </span>
                    <span>{profile.bloodVolumeLiters.toFixed(1)} L</span>
                  </div>

                  {/* Short Skeletal & Hormonal Baseline Summary */}
                  <div className="mt-2 space-y-1 border-t border-white/[0.08] pt-2 text-[11px] leading-snug sm:mt-2.5 sm:text-xs">
                    <p className="text-slate-300">
                      <span className="text-slate-400">
                        {t(language, 'sex.skeletonLabel')}
                      </span>
                      {skeletalText}
                    </p>
                    <p className={isActive ? accentTextClass : 'text-slate-400'}>
                      <span className="text-slate-400">
                        {t(language, 'sex.hormoneLabel')}
                      </span>
                      {hormoneText}
                    </p>
                    <p className="text-[10.5px] text-slate-400 sm:text-[11px]">{muscleText}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Primary & Secondary Action Buttons */}
        <nav
          aria-label={t(language, 'menu.navAria')}
          className="mt-4 flex w-full flex-col gap-2.5 sm:mt-5 sm:gap-3"
        >
          {/* Explore vs Pro Lab Mode Segmented Selector */}
          <div className="flex flex-col items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.03] px-3 py-2.5 backdrop-blur-xl">
            <div
              role="radiogroup"
              aria-label={`${t(language, 'modeExplore')} / ${t(language, 'modeLab')}`}
              className="grid w-full grid-cols-2 gap-1 rounded-xl border border-white/10 bg-slate-950/70 p-1"
            >
              {(
                [
                  {
                    id: 'explore' as ExperienceMode,
                    labelKey: 'modeExplore',
                    Icon: Compass,
                    activeClass:
                      'border-cyan-400/60 bg-cyan-500/20 text-cyan-100 shadow-[0_0_16px_rgba(6,182,212,0.18)]',
                    iconClass: 'text-cyan-300',
                  },
                  {
                    id: 'lab' as ExperienceMode,
                    labelKey: 'modeLab',
                    Icon: FlaskConical,
                    activeClass:
                      'border-emerald-400/60 bg-emerald-500/20 text-emerald-100 shadow-[0_0_16px_rgba(16,185,129,0.18)]',
                    iconClass: 'text-emerald-300',
                  },
                ] as const
              ).map(({ id, labelKey, Icon, activeClass, iconClass }) => {
                const isSelected = experienceMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setExperienceMode(id)}
                    className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-1 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400 sm:text-sm ${
                      isSelected
                        ? activeClass
                        : 'border-transparent text-slate-400 hover:bg-white/[0.05] hover:text-slate-100'
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 shrink-0 ${isSelected ? iconClass : 'text-slate-400'}`}
                      aria-hidden="true"
                    />
                    <span>{t(language, labelKey)}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] leading-snug text-slate-300/90">
              {t(
                language,
                experienceMode === 'explore' ? 'modeExploreDesc' : 'modeLabDesc',
              )}
            </p>
          </div>

          {/* Primary Glowing Start Simulation CTA */}
          <button
            type="button"
            onClick={() => handleEnterMode('sandbox')}
            className="group flex min-h-[50px] w-full items-center justify-center gap-3 whitespace-nowrap rounded-2xl border border-cyan-400/60 bg-cyan-500/15 px-6 py-2.5 text-base font-bold text-cyan-50 shadow-[0_0_28px_rgba(6,182,212,0.18)] backdrop-blur-xl transition-all duration-150 ease-out hover:-translate-y-0.5 hover:border-cyan-300 hover:bg-cyan-500/25 hover:shadow-[0_0_32px_rgba(6,182,212,0.28)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 active:scale-95 sm:min-h-[54px]"
          >
            <Play
              className="h-4 w-4 shrink-0 text-cyan-300 transition-transform duration-150 group-hover:scale-110"
              aria-hidden="true"
            />
            <span>{t(language, 'menu.play')}</span>
          </button>

          {/* Phase 61: Cellular Heroes (Direct 3D Control) Entry Card */}
          <button
            type="button"
            onClick={() => enterHeroArena('wbc')}
            className="group flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-rose-400/45 bg-gradient-to-l from-rose-500/[0.16] via-slate-900/75 to-sky-500/[0.14] px-4 py-2.5 text-start shadow-[0_0_24px_rgba(244,63,94,0.14)] backdrop-blur-xl transition-all duration-150 ease-out hover:-translate-y-0.5 hover:border-rose-300/80 hover:from-rose-500/25 hover:to-sky-500/22 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400 active:scale-95"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-400/40 bg-rose-500/20 text-rose-200 transition-transform duration-150 group-hover:scale-105"
              >
                <Gamepad2 className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-slate-50 sm:text-[15px]">
                  {t(language, 'heroArena.entryTitle')}
                </div>
                <p className="mt-0.5 truncate text-[11px] text-slate-300/90">
                  {t(language, 'heroArena.entrySubtitle')}
                </p>
              </div>
            </div>
            <Play
              className="h-4 w-4 shrink-0 text-rose-300 transition-transform duration-150 group-hover:scale-110"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => setEmergencyModalOpen(true)}
            aria-haspopup="dialog"
            className="group flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-rose-300/30 bg-rose-300/[0.06] px-4 py-2.5 text-start transition-all duration-150 hover:border-rose-300/60 hover:bg-rose-300/[0.1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300 active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-300/30 bg-rose-300/[0.08] text-rose-200">
                <HeartPulse className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold leading-snug text-slate-50">
                  {t(language, 'emergency.entryTitle')}
                </span>
                <span className="mt-0.5 block text-[11px] leading-snug text-slate-300">
                  {t(language, 'emergency.entrySubtitle')}
                </span>
              </span>
            </div>
            <Play className="h-4 w-4 shrink-0 text-rose-200 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>

          {/* Phase 80: 5-Stage Emergency Campaign Entry */}
          <button
            type="button"
            onClick={() => setEmergencyCampaignOpen(true)}
            aria-haspopup="dialog"
            className="group flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-amber-300/35 bg-amber-400/[0.06] px-4 py-2.5 text-start transition-all duration-150 hover:border-amber-300/65 hover:bg-amber-400/[0.11] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-300/35 bg-amber-400/10 text-amber-200">
                <Shield className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-sm font-bold leading-snug text-slate-50">
                  <span className="truncate">
                    {t(language, 'emergencyCampaign.entryTitle')}
                  </span>
                  {campaignSummary.completedCount > 0 && (
                    <span
                      dir="ltr"
                      className="shrink-0 font-mono text-xs font-bold tabular-nums text-amber-300"
                    >
                      {campaignSummary.completedCount}/{campaignSummary.totalStages}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-[11px] leading-snug text-slate-300">
                  {t(language, 'emergencyCampaign.entrySubtitle')}
                </span>
              </span>
            </div>
            <Play className="h-4 w-4 shrink-0 text-amber-200 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>

          {/* Phase 81: Chapter 9 Clinical Diagnostics Clinic Entry */}
          <button
            type="button"
            onClick={() => setClinicalDiagnosticsOpen(true)}
            aria-haspopup="dialog"
            className="group flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-teal-400/35 bg-teal-500/[0.07] px-4 py-2.5 text-start transition-all duration-150 hover:border-teal-300/65 hover:bg-teal-500/[0.13] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-teal-300/35 bg-teal-400/15 text-teal-200">
                <Stethoscope className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-sm font-bold leading-snug text-slate-50">
                  <span className="truncate">
                    {t(language, 'clinicalDiagnostics.entryTitle')}
                  </span>
                  {diagnosticsSummary.solvedCount > 0 && (
                    <span
                      dir="ltr"
                      className="shrink-0 font-mono text-xs font-bold tabular-nums text-teal-300"
                    >
                      {diagnosticsSummary.solvedCount}/{diagnosticsSummary.totalCases}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-[11px] leading-snug text-slate-300">
                  {t(language, 'clinicalDiagnostics.entrySubtitle')}
                </span>
              </span>
            </div>
            <Play className="h-4 w-4 shrink-0 text-teal-200 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>

          {/* Phase 82: Chapter 9 Clinical Pharmacology & Safe Prescribing Lab Entry */}
          <button
            type="button"
            onClick={() => setClinicalPharmacologyOpen(true)}
            aria-haspopup="dialog"
            className="group flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-indigo-400/35 bg-indigo-500/[0.08] px-4 py-2.5 text-start transition-all duration-150 hover:border-indigo-300/65 hover:bg-indigo-500/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300 active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-indigo-300/35 bg-indigo-400/15 text-indigo-200">
                <Pill className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-sm font-bold leading-snug text-slate-50">
                  <span className="truncate">
                    {t(language, 'clinicalPharmacology.entryTitle')}
                  </span>
                  {pharmacologySummary.completedCount > 0 && (
                    <span
                      dir="ltr"
                      className="shrink-0 font-mono text-xs font-bold tabular-nums text-indigo-300"
                    >
                      {pharmacologySummary.completedCount}/{pharmacologySummary.totalCases}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-[11px] leading-snug text-slate-300">
                  {t(language, 'clinicalPharmacology.entrySubtitle')}
                </span>
              </span>
            </div>
            <Play className="h-4 w-4 shrink-0 text-indigo-200 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>

          {/* Phase 83: Chapter 9 ICU Acid-Base, ABG & Ventilator Stabilization Lab Entry */}
          <button
            type="button"
            onClick={() => setClinicalIcuAbgOpen(true)}
            aria-haspopup="dialog"
            className="group flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-sky-400/35 bg-sky-500/[0.08] px-4 py-2.5 text-start transition-all duration-150 hover:border-sky-300/65 hover:bg-sky-500/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-300/35 bg-sky-400/15 text-sky-200">
                <Wind className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-sm font-bold leading-snug text-slate-50">
                  <span className="truncate">
                    {t(language, 'clinicalIcuAbg.entryTitle')}
                  </span>
                  {icuAbgSummary.completedCount > 0 && (
                    <span
                      dir="ltr"
                      className="shrink-0 font-mono text-xs font-bold tabular-nums text-sky-300"
                    >
                      {icuAbgSummary.completedCount}/{icuAbgSummary.totalCases}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-[11px] leading-snug text-slate-300">
                  {t(language, 'clinicalIcuAbg.entrySubtitle')}
                </span>
              </span>
            </div>
            <Play className="h-4 w-4 shrink-0 text-sky-200 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>

          {/* Phase 84: Chapter 9 Clinical Cardiology, Arrhythmia ECG & Hemodynamic Lab Entry */}
          <button
            type="button"
            onClick={() => setClinicalCardiologyEcgOpen(true)}
            aria-haspopup="dialog"
            className="group flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-fuchsia-400/35 bg-fuchsia-500/[0.08] px-4 py-2.5 text-start transition-all duration-150 hover:border-fuchsia-300/65 hover:bg-fuchsia-500/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-300 active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-fuchsia-300/35 bg-fuchsia-400/15 text-fuchsia-200">
                <Zap className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-sm font-bold leading-snug text-slate-50">
                  <span className="truncate">
                    {t(language, 'clinicalCardiologyEcg.entryTitle')}
                  </span>
                  {cardiologySummary.completedCount > 0 && (
                    <span
                      dir="ltr"
                      className="shrink-0 font-mono text-xs font-bold tabular-nums text-fuchsia-300"
                    >
                      {cardiologySummary.completedCount}/{cardiologySummary.totalCases}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-[11px] leading-snug text-slate-300">
                  {t(language, 'clinicalCardiologyEcg.entrySubtitle')}
                </span>
              </span>
            </div>
            <Play className="h-4 w-4 shrink-0 text-fuchsia-200 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>

          {/* Phase 85: Chapter 9 Clinical Neuro-ICU, Stroke & ICP/CPP Lab Entry */}
          <button
            type="button"
            onClick={() => setClinicalNeuroIcuOpen(true)}
            aria-haspopup="dialog"
            className="group flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-violet-400/35 bg-violet-500/[0.08] px-4 py-2.5 text-start transition-all duration-150 hover:border-violet-300/65 hover:bg-violet-500/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-300/35 bg-violet-400/15 text-violet-200">
                <Brain className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-sm font-bold leading-snug text-slate-50">
                  <span className="truncate">
                    {t(language, 'clinicalNeuroIcu.entryTitle')}
                  </span>
                  {neuroIcuSummary.completedCount > 0 && (
                    <span
                      dir="ltr"
                      className="shrink-0 font-mono text-xs font-bold tabular-nums text-violet-300"
                    >
                      {neuroIcuSummary.completedCount}/{neuroIcuSummary.totalCases}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-[11px] leading-snug text-slate-300">
                  {t(language, 'clinicalNeuroIcu.entrySubtitle')}
                </span>
              </span>
            </div>
            <Play className="h-4 w-4 shrink-0 text-violet-200 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>

          {/* Phase 86: Chapter 9 Clinical Nephrology, Electrolyte & Renal Lab Entry */}
          <button
            type="button"
            onClick={() => setClinicalNephrologyOpen(true)}
            aria-haspopup="dialog"
            className="group flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-emerald-400/35 bg-emerald-500/[0.08] px-4 py-2.5 text-start transition-all duration-150 hover:border-emerald-300/65 hover:bg-emerald-500/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-300/35 bg-emerald-400/15 text-emerald-200">
                <Droplets className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-sm font-bold leading-snug text-slate-50">
                  <span className="truncate">
                    {t(language, 'clinicalNephrology.entryTitle')}
                  </span>
                  {nephrologySummary.completedCount > 0 && (
                    <span
                      dir="ltr"
                      className="shrink-0 font-mono text-xs font-bold tabular-nums text-emerald-300"
                    >
                      {nephrologySummary.completedCount}/{nephrologySummary.totalCases}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-[11px] leading-snug text-slate-300">
                  {t(language, 'clinicalNephrology.entrySubtitle')}
                </span>
              </span>
            </div>
            <Play className="h-4 w-4 shrink-0 text-emerald-200 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>

          {/* Phase 87: Chapter 9 Clinical Endocrinology, Hormonal Crisis & Glycemic Lab Entry */}
          <button
            type="button"
            onClick={() => setClinicalEndocrinologyOpen(true)}
            aria-haspopup="dialog"
            className="group flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-amber-400/35 bg-amber-500/[0.08] px-4 py-2.5 text-start transition-all duration-150 hover:border-amber-300/65 hover:bg-amber-500/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-300/35 bg-amber-400/15 text-amber-200">
                <Flame className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-sm font-bold leading-snug text-slate-50">
                  <span className="truncate">
                    {t(language, 'clinicalEndocrinology.entryTitle')}
                  </span>
                  {endocrinologySummary.completedCount > 0 && (
                    <span
                      dir="ltr"
                      className="shrink-0 font-mono text-xs font-bold tabular-nums text-amber-300"
                    >
                      {endocrinologySummary.completedCount}/{endocrinologySummary.totalCases}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-[11px] leading-snug text-slate-300">
                  {t(language, 'clinicalEndocrinology.entrySubtitle')}
                </span>
              </span>
            </div>
            <Play className="h-4 w-4 shrink-0 text-amber-200 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>

          {/* Phase 88: Chapter 9 Clinical Gastroenterology, Hepatology & GI Hemorrhage Lab Entry */}
          <button
            type="button"
            onClick={() => setClinicalHepatologyGiOpen(true)}
            aria-haspopup="dialog"
            className="group flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-orange-400/35 bg-orange-500/[0.08] px-4 py-2.5 text-start transition-all duration-150 hover:border-orange-300/65 hover:bg-orange-500/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300 active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-300/35 bg-orange-400/15 text-orange-200">
                <Syringe className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-sm font-bold leading-snug text-slate-50">
                  <span className="truncate">
                    {t(language, 'clinicalHepatologyGi.entryTitle')}
                  </span>
                  {hepatologyGiSummary.completedCount > 0 && (
                    <span
                      dir="ltr"
                      className="shrink-0 font-mono text-xs font-bold tabular-nums text-orange-300"
                    >
                      {hepatologyGiSummary.completedCount}/{hepatologyGiSummary.totalCases}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-[11px] leading-snug text-slate-300">
                  {t(language, 'clinicalHepatologyGi.entrySubtitle')}
                </span>
              </span>
            </div>
            <Play className="h-4 w-4 shrink-0 text-orange-200 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>

          {/* Phase 89: Chapter 9 Clinical Hematology, Immunology & Coagulopathy Lab Entry */}
          <button
            type="button"
            onClick={() => setClinicalHematologyImmOpen(true)}
            aria-haspopup="dialog"
            className="group flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-rose-400/35 bg-rose-500/[0.08] px-4 py-2.5 text-start transition-all duration-150 hover:border-rose-300/65 hover:bg-rose-500/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-300 active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-300/35 bg-rose-400/15 text-rose-200">
                <Microscope className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-sm font-bold leading-snug text-slate-50">
                  <span className="truncate">
                    {t(language, 'clinicalHematologyImm.entryTitle')}
                  </span>
                  {hematologyImmSummary.completedCount > 0 && (
                    <span
                      dir="ltr"
                      className="shrink-0 font-mono text-xs font-bold tabular-nums text-rose-300"
                    >
                      {hematologyImmSummary.completedCount}/{hematologyImmSummary.totalCases}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-[11px] leading-snug text-slate-300">
                  {t(language, 'clinicalHematologyImm.entrySubtitle')}
                </span>
              </span>
            </div>
            <Play className="h-4 w-4 shrink-0 text-rose-200 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>

          {/* Phase 90: Chapter 9 Clinical Toxicology, Toxidromes & Antidote Stabilization Lab Entry */}
          <button
            type="button"
            onClick={() => setClinicalToxicologyOpen(true)}
            aria-haspopup="dialog"
            className="group flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-lime-400/35 bg-lime-500/[0.08] px-4 py-2.5 text-start transition-all duration-150 hover:border-lime-300/65 hover:bg-lime-500/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300 active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-lime-300/35 bg-lime-400/15 text-lime-200">
                <Biohazard className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-sm font-bold leading-snug text-slate-50">
                  <span className="truncate">
                    {t(language, 'clinicalToxicology.entryTitle')}
                  </span>
                  {toxicologySummary.completedCount > 0 && (
                    <span
                      dir="ltr"
                      className="shrink-0 font-mono text-xs font-bold tabular-nums text-lime-300"
                    >
                      {toxicologySummary.completedCount}/{toxicologySummary.totalCases}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-[11px] leading-snug text-slate-300">
                  {t(language, 'clinicalToxicology.entrySubtitle')}
                </span>
              </span>
            </div>
            <Play className="h-4 w-4 shrink-0 text-lime-200 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>

          {/* Phase 91: Chapter 10 Clinical Infectious Disease, Sepsis & Antimicrobial Stewardship Lab Entry */}
          <button
            type="button"
            onClick={() => setClinicalInfectiousSepsisOpen(true)}
            aria-haspopup="dialog"
            className="group flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-cyan-400/35 bg-cyan-500/[0.08] px-4 py-2.5 text-start transition-all duration-150 hover:border-cyan-300/65 hover:bg-cyan-500/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-300/35 bg-cyan-400/15 text-cyan-200">
                <ShieldAlert className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-sm font-bold leading-snug text-slate-50">
                  <span className="truncate">
                    {t(language, 'clinicalInfectiousSepsis.entryTitle')}
                  </span>
                  {infectiousSepsisSummary.completedCount > 0 && (
                    <span
                      dir="ltr"
                      className="shrink-0 font-mono text-xs font-bold tabular-nums text-cyan-300"
                    >
                      {infectiousSepsisSummary.completedCount}/{infectiousSepsisSummary.totalCases}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-[11px] leading-snug text-slate-300">
                  {t(language, 'clinicalInfectiousSepsis.entrySubtitle')}
                </span>
              </span>
            </div>
            <Play className="h-4 w-4 shrink-0 text-cyan-200 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>

          {/* Phase 92: Chapter 10 Clinical Trauma, Burns & Hemorrhagic Resuscitation Lab Entry */}
          <button
            type="button"
            onClick={() => setClinicalTraumaBurnsOpen(true)}
            aria-haspopup="dialog"
            className="group flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-red-400/35 bg-red-500/[0.08] px-4 py-2.5 text-start transition-all duration-150 hover:border-red-300/65 hover:bg-red-500/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-300 active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-300/35 bg-red-400/15 text-red-200">
                <Bandage className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-sm font-bold leading-snug text-slate-50">
                  <span className="truncate">
                    {t(language, 'clinicalTraumaBurns.entryTitle')}
                  </span>
                  {traumaBurnsSummary.completedCount > 0 && (
                    <span
                      dir="ltr"
                      className="shrink-0 font-mono text-xs font-bold tabular-nums text-red-300"
                    >
                      {traumaBurnsSummary.completedCount}/{traumaBurnsSummary.totalCases}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-[11px] leading-snug text-slate-300">
                  {t(language, 'clinicalTraumaBurns.entrySubtitle')}
                </span>
              </span>
            </div>
            <Play className="h-4 w-4 shrink-0 text-red-200 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>

          {/* Phase 93: Chapter 10 Clinical Obstetrics, Maternal-Fetal & Peripartum Emergencies Lab Entry */}
          <button
            type="button"
            onClick={() => setClinicalObstetricsOpen(true)}
            aria-haspopup="dialog"
            className="group flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-pink-400/35 bg-pink-500/[0.08] px-4 py-2.5 text-start transition-all duration-150 hover:border-pink-300/65 hover:bg-pink-500/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-300 active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-pink-300/35 bg-pink-400/15 text-pink-200">
                <Baby className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-sm font-bold leading-snug text-slate-50">
                  <span className="truncate">
                    {t(language, 'clinicalObstetrics.entryTitle')}
                  </span>
                  {obstetricsSummary.completedCount > 0 && (
                    <span
                      dir="ltr"
                      className="shrink-0 font-mono text-xs font-bold tabular-nums text-pink-300"
                    >
                      {obstetricsSummary.completedCount}/{obstetricsSummary.totalCases}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-[11px] leading-snug text-slate-300">
                  {t(language, 'clinicalObstetrics.entrySubtitle')}
                </span>
              </span>
            </div>
            <Play className="h-4 w-4 shrink-0 text-pink-200 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>

          {/* Phase 94: Chapter 10 Clinical Pediatrics, Neonatology (NICU) & PICU Stabilization Lab Entry */}
          <button
            type="button"
            onClick={() => setClinicalPediatricsNicuOpen(true)}
            aria-haspopup="dialog"
            className="group flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-blue-400/35 bg-blue-500/[0.08] px-4 py-2.5 text-start transition-all duration-150 hover:border-blue-300/65 hover:bg-blue-500/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300 active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-300/35 bg-blue-400/15 text-blue-200">
                <Thermometer className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-sm font-bold leading-snug text-slate-50">
                  <span className="truncate">
                    {t(language, 'clinicalPediatricsNicu.entryTitle')}
                  </span>
                  {pediatricsNicuSummary.completedCount > 0 && (
                    <span
                      dir="ltr"
                      className="shrink-0 font-mono text-xs font-bold tabular-nums text-blue-300"
                    >
                      {pediatricsNicuSummary.completedCount}/{pediatricsNicuSummary.totalCases}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-[11px] leading-snug text-slate-300">
                  {t(language, 'clinicalPediatricsNicu.entrySubtitle')}
                </span>
              </span>
            </div>
            <Play className="h-4 w-4 shrink-0 text-blue-200 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>

          {/* Phase 95: Chapter 10 Clinical Perioperative, Anesthesiology & Surgical Critical Care Lab Entry */}
          <button
            type="button"
            onClick={() => setClinicalPerioperativeAnesthesiaOpen(true)}
            aria-haspopup="dialog"
            className="group flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-purple-400/35 bg-purple-500/[0.08] px-4 py-2.5 text-start transition-all duration-150 hover:border-purple-300/65 hover:bg-purple-500/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-300 active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-purple-300/35 bg-purple-400/15 text-purple-200">
                <ShieldPlus className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-sm font-bold leading-snug text-slate-50">
                  <span className="truncate">
                    {t(language, 'clinicalPerioperativeAnesthesia.entryTitle')}
                  </span>
                  {perioperativeAnesthesiaSummary.completedCount > 0 && (
                    <span
                      dir="ltr"
                      className="shrink-0 font-mono text-xs font-bold tabular-nums text-purple-300"
                    >
                      {perioperativeAnesthesiaSummary.completedCount}/{perioperativeAnesthesiaSummary.totalCases}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-[11px] leading-snug text-slate-300">
                  {t(language, 'clinicalPerioperativeAnesthesia.entrySubtitle')}
                </span>
              </span>
            </div>
            <Play className="h-4 w-4 shrink-0 text-purple-200 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>

          {/* Phase 96: Chapter 10 Clinical Oncology, Tumor Emergencies & Immunotherapy Critical Care Lab Entry */}
          <button
            type="button"
            onClick={() => setClinicalOncologyEmergenciesOpen(true)}
            aria-haspopup="dialog"
            className="group flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-yellow-400/35 bg-yellow-500/[0.08] px-4 py-2.5 text-start transition-all duration-150 hover:border-yellow-300/65 hover:bg-yellow-500/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300 active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-yellow-300/35 bg-yellow-400/15 text-yellow-200">
                <Atom className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-sm font-bold leading-snug text-slate-50">
                  <span className="truncate">
                    {t(language, 'clinicalOncologyEmergencies.entryTitle')}
                  </span>
                  {oncologyEmergenciesSummary.completedCount > 0 && (
                    <span
                      dir="ltr"
                      className="shrink-0 font-mono text-xs font-bold tabular-nums text-yellow-300"
                    >
                      {oncologyEmergenciesSummary.completedCount}/{oncologyEmergenciesSummary.totalCases}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-[11px] leading-snug text-slate-300">
                  {t(language, 'clinicalOncologyEmergencies.entrySubtitle')}
                </span>
              </span>
            </div>
            <Play className="h-4 w-4 shrink-0 text-yellow-200 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>

          {/* Phase 97: Chapter 10 Clinical Vascular, Aortic & Acute Ischemic Emergencies Lab Entry */}
          <button
            type="button"
            onClick={() => setClinicalVascularEmergenciesOpen(true)}
            aria-haspopup="dialog"
            className="group flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-teal-400/35 bg-teal-500/[0.08] px-4 py-2.5 text-start transition-all duration-150 hover:border-teal-300/65 hover:bg-teal-500/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-300 active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-teal-300/35 bg-teal-400/15 text-teal-200">
                <Activity className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-sm font-bold leading-snug text-slate-50">
                  <span className="truncate">
                    {t(language, 'clinicalVascularEmergencies.entryTitle')}
                  </span>
                  {vascularEmergenciesSummary.completedCount > 0 && (
                    <span
                      dir="ltr"
                      className="shrink-0 font-mono text-xs font-bold tabular-nums text-teal-300"
                    >
                      {vascularEmergenciesSummary.completedCount}/{vascularEmergenciesSummary.totalCases}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-[11px] leading-snug text-slate-300">
                  {t(language, 'clinicalVascularEmergencies.entrySubtitle')}
                </span>
              </span>
            </div>
            <Play className="h-4 w-4 shrink-0 text-teal-200 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>

          {/* Phase 98: Chapter 10 Clinical Environmental, Thermal, Submersion & Envenomation Emergencies Lab Entry */}
          <button
            type="button"
            onClick={() => setClinicalEnvironmentalEmergenciesOpen(true)}
            aria-haspopup="dialog"
            className="group flex min-h-[56px] w-full items-center justify-between gap-3 rounded-2xl border border-cyan-400/35 bg-cyan-500/[0.08] px-4 py-2.5 text-start transition-all duration-150 hover:border-cyan-300/65 hover:bg-cyan-500/[0.14] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 active:scale-[0.99]"
          >
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-300/35 bg-cyan-400/15 text-cyan-200">
                <Snowflake className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-sm font-bold leading-snug text-slate-50">
                  <span className="truncate">
                    {t(language, 'clinicalEnvironmentalEmergencies.entryTitle')}
                  </span>
                  {environmentalEmergenciesSummary.completedCount > 0 && (
                    <span
                      dir="ltr"
                      className="shrink-0 font-mono text-xs font-bold tabular-nums text-cyan-300"
                    >
                      {environmentalEmergenciesSummary.completedCount}/{environmentalEmergenciesSummary.totalCases}
                    </span>
                  )}
                </span>
                <span className="mt-0.5 block truncate text-[11px] leading-snug text-slate-300">
                  {t(language, 'clinicalEnvironmentalEmergencies.entrySubtitle')}
                </span>
              </span>
            </div>
            <Play className="h-4 w-4 shrink-0 text-cyan-200 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>

          {/* Secondary Actions (Challenges & Anatomy Atlas) */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setScenarioModalOpen(true)}
              aria-haspopup="dialog"
              className="group flex min-h-[48px] w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-2.5 text-sm font-semibold text-slate-100 backdrop-blur-xl transition-all duration-150 ease-out hover:-translate-y-0.5 hover:border-emerald-400/45 hover:bg-white/[0.08] hover:text-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 active:scale-95 sm:min-h-[50px] sm:text-base"
            >
              <Target
                className="h-4 w-4 shrink-0 text-emerald-400 transition-transform duration-150 group-hover:scale-110"
                aria-hidden="true"
              />
              <span>{t(language, 'menu.challenges')}</span>
              {completedScenarios.length > 0 && (
                <span
                  dir="ltr"
                  className="font-mono text-xs font-bold tabular-nums text-emerald-300"
                >
                  {completedScenarios.length}/8
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setAtlasModalOpen(true)}
              aria-haspopup="dialog"
              className="group flex min-h-[48px] w-full items-center justify-center gap-2.5 whitespace-nowrap rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-2.5 text-sm font-semibold text-slate-100 backdrop-blur-xl transition-all duration-150 ease-out hover:-translate-y-0.5 hover:border-cyan-400/45 hover:bg-white/[0.08] hover:text-cyan-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 active:scale-95 sm:min-h-[50px] sm:text-base"
            >
              <BookOpen
                className="h-4 w-4 shrink-0 text-cyan-400 transition-transform duration-150 group-hover:scale-110"
                aria-hidden="true"
              />
              <span>{t(language, 'menu.atlas')}</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Footer in normal flex document flow */}
      <footer className="relative z-10 mt-2 flex shrink-0 items-center justify-center gap-2 pt-2 text-xs text-slate-400">
        <span>{t(language, 'app.footer.dualModel')}</span>
        <span aria-hidden="true" className="text-slate-600">
          ·
        </span>
        <span>{t(language, 'app.footer.layerControl')}</span>
      </footer>

      {isEmergencyModalOpen && (
        <EmergencyResponseModal onClose={() => setEmergencyModalOpen(false)} />
      )}

      {isSettingsModalOpen && (
        <PauseSettingsModal
          variant="settings"
          onClose={() => setSettingsModalOpen(false)}
        />
      )}
    </main>
  );
}

