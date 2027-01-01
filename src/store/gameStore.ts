import { useSyncExternalStore } from 'react';
import { LANGUAGE_META, type LanguageCode } from '../i18n/translations';
import { bioAudioEngine } from '../core/bioAudio';
import {
  clearPersistedProgress,
  loadPersistedState,
  savePersistedState,
} from '../core/persistence';
import { physiologyEngine } from '../core/physiology';
import type { ActiveGameMode, HeroType } from '../gameplay/heroTypes';
import {
  CODE_RED_ACTIONS,
  type CodeRedActionId,
  type CodeRedPerspective,
} from '../gameplay/codeRedTypes';
import {
  type EmergencyCampaignRank,
  type EmergencyCampaignStageResult,
  type EmergencyCampaignState,
  type EmergencyCampaignSummary,
  type EmergencyCampaignView,
  applyCampaignStageAction,
  computeEmergencyCampaignSummary,
  createInitialEmergencyCampaignState,
  startCampaignStage,
  tickCampaignStage,
} from '../gameplay/emergencyCampaign';
import {
  type ClinicalDiagnosticsState,
  type ClinicalDiagnosticsSummary,
  type DiagnosticCaseId,
  type DiagnosticCaseResult,
  type DiagnosticRank,
  type DiagnosticView,
  computeClinicalDiagnosticsSummary,
  createInitialClinicalDiagnosticsState,
  openDiagnosticCase,
  openDiagnosticsCompleteView,
  orderDiagnosticTest,
  returnToDiagnosticsHub,
  submitDifferentialDiagnosis,
  submitTreatmentPlan,
  tickDiagnosticCase,
} from '../gameplay/clinicalDiagnostics';
import {
  type ClinicalPharmacologyState,
  type ClinicalPharmacologySummary,
  type DoseZone,
  type PharmacologyCaseId,
  type PharmacologyCaseResult,
  type PharmacologyRank,
  type PharmacologyView,
  computeClinicalPharmacologySummary,
  createInitialClinicalPharmacologyState,
  openPharmacologyCase,
  openPharmacologyCompleteView,
  returnToPharmacologyHub,
  selectPharmacologyMonitoring,
  setPharmacologyDose,
  submitPharmacologyAudit,
  submitPharmacologyMechanism,
  submitPharmacologyPrescription,
  tickPharmacologyCase,
} from '../gameplay/clinicalPharmacology';
import {
  type ClinicalIcuAbgState,
  type ClinicalIcuAbgSummary,
  type IcuAbgCaseId,
  type IcuAbgCaseResult,
  type IcuAbgRank,
  type IcuAbgView,
  type OxygenationZone,
  type StabilizationZone,
  computeClinicalIcuAbgSummary,
  createInitialClinicalIcuAbgState,
  openIcuAbgCase,
  openIcuAbgCompleteView,
  returnToIcuAbgHub,
  selectIcuAbgReassessment,
  setIcuAbgRr,
  setIcuAbgSecondary,
  submitIcuAbgInterpretation,
  submitIcuAbgStabilization,
  submitIcuAbgStrategy,
  tickIcuAbgCase,
} from '../gameplay/clinicalIcuAbg';
import {
  type CardiologyEcgCaseId,
  type CardiologyEcgCaseResult,
  type CardiologyEcgRank,
  type CardiologyEcgView,
  type ClinicalCardiologyEcgState,
  type ClinicalCardiologyEcgSummary,
  type PerfusionZone,
  type RhythmStabilityZone,
  computeClinicalCardiologyEcgSummary,
  createInitialClinicalCardiologyEcgState,
  openCardiologyEcgCase,
  openCardiologyEcgCompleteView,
  returnToCardiologyEcgHub,
  selectCardiologyEcgReassessment,
  setCardiologyEcgPrimary,
  setCardiologyEcgSecondary,
  submitCardiologyEcgInterpretation,
  submitCardiologyEcgStabilization,
  submitCardiologyEcgStrategy,
  tickCardiologyEcgCase,
} from '../gameplay/clinicalCardiologyEcg';
import {
  type ClinicalNeuroIcuState,
  type ClinicalNeuroIcuSummary,
  type CppPerfusionZone,
  type IcpComplianceZone,
  type NeuroIcuCaseId,
  type NeuroIcuCaseResult,
  type NeuroIcuRank,
  type NeuroIcuView,
  computeClinicalNeuroIcuSummary,
  createInitialClinicalNeuroIcuState,
  openNeuroIcuCase,
  openNeuroIcuCompleteView,
  returnToNeuroIcuHub,
  selectNeuroIcuReassessment,
  setNeuroIcuPrimary,
  setNeuroIcuSecondary,
  submitNeuroIcuInterpretation,
  submitNeuroIcuStabilization,
  submitNeuroIcuStrategy,
  tickNeuroIcuCase,
} from '../gameplay/clinicalNeuroIcu';
import {
  type ClinicalNephrologyState,
  type ClinicalNephrologySummary,
  type NephrologyCaseId,
  type NephrologyCaseResult,
  type NephrologyRank,
  type NephrologyView,
  type RenalPrimaryZone,
  type UrineOutputZone,
  computeClinicalNephrologySummary,
  createInitialClinicalNephrologyState,
  openNephrologyCase,
  openNephrologyCompleteView,
  returnToNephrologyHub,
  selectNephrologyReassessment,
  setNephrologyPrimary,
  setNephrologySecondary,
  submitNephrologyInterpretation,
  submitNephrologyStabilization,
  submitNephrologyStrategy,
  tickNephrologyCase,
} from '../gameplay/clinicalNephrology';
import {
  type ClinicalEndocrinologyState,
  type ClinicalEndocrinologySummary,
  type EndocrinePrimaryZone,
  type EndocrineSecondaryZone,
  type EndocrinologyCaseId,
  type EndocrinologyCaseResult,
  type EndocrinologyRank,
  type EndocrinologyView,
  computeClinicalEndocrinologySummary,
  createInitialClinicalEndocrinologyState,
  openEndocrinologyCase,
  openEndocrinologyCompleteView,
  returnToEndocrinologyHub,
  selectEndocrinologyReassessment,
  setEndocrinologyPrimary,
  setEndocrinologySecondary,
  submitEndocrinologyInterpretation,
  submitEndocrinologyStabilization,
  submitEndocrinologyStrategy,
  tickEndocrinologyCase,
} from '../gameplay/clinicalEndocrinology';
import {
  type ClinicalHepatologyGiState,
  type ClinicalHepatologyGiSummary,
  type GiPrimaryZone,
  type GiSecondaryZone,
  type HepatologyGiCaseId,
  type HepatologyGiCaseResult,
  type HepatologyGiRank,
  type HepatologyGiView,
  computeClinicalHepatologyGiSummary,
  createInitialClinicalHepatologyGiState,
  openHepatologyGiCase,
  openHepatologyGiCompleteView,
  returnToHepatologyGiHub,
  selectHepatologyGiReassessment,
  setHepatologyGiPrimary,
  setHepatologyGiSecondary,
  submitHepatologyGiInterpretation,
  submitHepatologyGiStabilization,
  submitHepatologyGiStrategy,
  tickHepatologyGiCase,
} from '../gameplay/clinicalHepatologyGi';
import {
  type ClinicalHematologyImmState,
  type ClinicalHematologyImmSummary,
  type HemPrimaryZone,
  type HemSecondaryZone,
  type HematologyImmCaseId,
  type HematologyImmCaseResult,
  type HematologyImmRank,
  type HematologyImmView,
  computeClinicalHematologyImmSummary,
  createInitialClinicalHematologyImmState,
  openHematologyImmCase,
  openHematologyImmCompleteView,
  returnToHematologyImmHub,
  selectHematologyImmReassessment,
  setHematologyImmPrimary,
  setHematologyImmSecondary,
  submitHematologyImmInterpretation,
  submitHematologyImmStabilization,
  submitHematologyImmStrategy,
  tickHematologyImmCase,
} from '../gameplay/clinicalHematologyImm';
import {
  type ClinicalToxicologyState,
  type ClinicalToxicologySummary,
  type ToxPrimaryZone,
  type ToxSecondaryZone,
  type ToxicologyCaseId,
  type ToxicologyCaseResult,
  type ToxicologyRank,
  type ToxicologyView,
  computeClinicalToxicologySummary,
  createInitialClinicalToxicologyState,
  openToxicologyCase,
  openToxicologyCompleteView,
  returnToToxicologyHub,
  selectToxicologyReassessment,
  setToxicologyPrimary,
  setToxicologySecondary,
  submitToxicologyInterpretation,
  submitToxicologyStabilization,
  submitToxicologyStrategy,
  tickToxicologyCase,
} from '../gameplay/clinicalToxicology';
import {
  type ClinicalInfectiousSepsisState,
  type ClinicalInfectiousSepsisSummary,
  type InfPrimaryZone,
  type InfSecondaryZone,
  type InfectiousSepsisCaseId,
  type InfectiousSepsisCaseResult,
  type InfectiousSepsisRank,
  type InfectiousSepsisView,
  computeClinicalInfectiousSepsisSummary,
  createInitialClinicalInfectiousSepsisState,
  openInfectiousSepsisCase,
  openInfectiousSepsisCompleteView,
  returnToInfectiousSepsisHub,
  selectInfectiousSepsisReassessment,
  setInfectiousSepsisPrimary,
  setInfectiousSepsisSecondary,
  submitInfectiousSepsisInterpretation,
  submitInfectiousSepsisStabilization,
  submitInfectiousSepsisStrategy,
  tickInfectiousSepsisCase,
} from '../gameplay/clinicalInfectiousSepsis';
import {
  type ClinicalTraumaBurnsState,
  type ClinicalTraumaBurnsSummary,
  type TraumaBurnsCaseId,
  type TraumaBurnsCaseResult,
  type TraumaBurnsRank,
  type TraumaBurnsView,
  type TraumaPrimaryZone,
  type TraumaSecondaryZone,
  computeClinicalTraumaBurnsSummary,
  createInitialClinicalTraumaBurnsState,
  openTraumaBurnsCase,
  openTraumaBurnsCompleteView,
  returnToTraumaBurnsHub,
  selectTraumaBurnsReassessment,
  setTraumaBurnsPrimary,
  setTraumaBurnsSecondary,
  submitTraumaBurnsInterpretation,
  submitTraumaBurnsStabilization,
  submitTraumaBurnsStrategy,
  tickTraumaBurnsCase,
} from '../gameplay/clinicalTraumaBurns';
import {
  type ClinicalObstetricsState,
  type ClinicalObstetricsSummary,
  type ObPrimaryZone,
  type ObSecondaryZone,
  type ObstetricsCaseId,
  type ObstetricsCaseResult,
  type ObstetricsRank,
  type ObstetricsView,
  computeClinicalObstetricsSummary,
  createInitialClinicalObstetricsState,
  openObstetricsCase,
  openObstetricsCompleteView,
  returnToObstetricsHub,
  selectObstetricsReassessment,
  setObstetricsPrimary,
  setObstetricsSecondary,
  submitObstetricsInterpretation,
  submitObstetricsStabilization,
  submitObstetricsStrategy,
  tickObstetricsCase,
} from '../gameplay/clinicalObstetrics';
import {
  type ClinicalPediatricsNicuState,
  type ClinicalPediatricsNicuSummary,
  type PedPrimaryZone,
  type PedSecondaryZone,
  type PediatricsNicuCaseId,
  type PediatricsNicuCaseResult,
  type PediatricsNicuRank,
  type PediatricsNicuView,
  computeClinicalPediatricsNicuSummary,
  createInitialClinicalPediatricsNicuState,
  openPediatricsNicuCase,
  openPediatricsNicuCompleteView,
  returnToPediatricsNicuHub,
  selectPediatricsNicuReassessment,
  setPediatricsNicuPrimary,
  setPediatricsNicuSecondary,
  submitPediatricsNicuInterpretation,
  submitPediatricsNicuStabilization,
  submitPediatricsNicuStrategy,
  tickPediatricsNicuCase,
} from '../gameplay/clinicalPediatricsNicu';
import {
  type ClinicalPerioperativeAnesthesiaState,
  type ClinicalPerioperativeAnesthesiaSummary,
  type PeriopPrimaryZone,
  type PeriopSecondaryZone,
  type PerioperativeAnesthesiaCaseId,
  type PerioperativeAnesthesiaCaseResult,
  type PerioperativeAnesthesiaRank,
  type PerioperativeAnesthesiaView,
  computeClinicalPerioperativeAnesthesiaSummary,
  createInitialClinicalPerioperativeAnesthesiaState,
  openPerioperativeAnesthesiaCase,
  openPerioperativeAnesthesiaCompleteView,
  returnToPerioperativeAnesthesiaHub,
  selectPerioperativeAnesthesiaReassessment,
  setPerioperativeAnesthesiaPrimary,
  setPerioperativeAnesthesiaSecondary,
  submitPerioperativeAnesthesiaInterpretation,
  submitPerioperativeAnesthesiaStabilization,
  submitPerioperativeAnesthesiaStrategy,
  tickPerioperativeAnesthesiaCase,
} from '../gameplay/clinicalPerioperativeAnesthesia';
import {
  type ClinicalOncologyEmergenciesState,
  type ClinicalOncologyEmergenciesSummary,
  type OncPrimaryZone,
  type OncSecondaryZone,
  type OncologyEmergenciesCaseId,
  type OncologyEmergenciesCaseResult,
  type OncologyEmergenciesRank,
  type OncologyEmergenciesView,
  computeClinicalOncologyEmergenciesSummary,
  createInitialClinicalOncologyEmergenciesState,
  openOncologyEmergenciesCase,
  openOncologyEmergenciesCompleteView,
  returnToOncologyEmergenciesHub,
  selectOncologyEmergenciesReassessment,
  setOncologyEmergenciesPrimary,
  setOncologyEmergenciesSecondary,
  submitOncologyEmergenciesInterpretation,
  submitOncologyEmergenciesStabilization,
  submitOncologyEmergenciesStrategy,
  tickOncologyEmergenciesCase,
} from '../gameplay/clinicalOncologyEmergencies';
import {
  type ClinicalVascularEmergenciesState,
  type ClinicalVascularEmergenciesSummary,
  type VasPrimaryZone,
  type VasSecondaryZone,
  type VascularEmergenciesCaseId,
  type VascularEmergenciesCaseResult,
  type VascularEmergenciesRank,
  type VascularEmergenciesView,
  computeClinicalVascularEmergenciesSummary,
  createInitialClinicalVascularEmergenciesState,
  openVascularEmergenciesCase,
  openVascularEmergenciesCompleteView,
  returnToVascularEmergenciesHub,
  selectVascularEmergenciesReassessment,
  setVascularEmergenciesPrimary,
  setVascularEmergenciesSecondary,
  submitVascularEmergenciesInterpretation,
  submitVascularEmergenciesStabilization,
  submitVascularEmergenciesStrategy,
  tickVascularEmergenciesCase,
} from '../gameplay/clinicalVascularEmergencies';
import {
  type ClinicalEnvironmentalEmergenciesState,
  type ClinicalEnvironmentalEmergenciesSummary,
  type EnvPrimaryZone,
  type EnvSecondaryZone,
  type EnvironmentalEmergenciesCaseId,
  type EnvironmentalEmergenciesCaseResult,
  type EnvironmentalEmergenciesRank,
  type EnvironmentalEmergenciesView,
  computeClinicalEnvironmentalEmergenciesSummary,
  createInitialClinicalEnvironmentalEmergenciesState,
  openEnvironmentalEmergenciesCase,
  openEnvironmentalEmergenciesCompleteView,
  returnToEnvironmentalEmergenciesHub,
  selectEnvironmentalEmergenciesReassessment,
  setEnvironmentalEmergenciesPrimary,
  setEnvironmentalEmergenciesSecondary,
  submitEnvironmentalEmergenciesInterpretation,
  submitEnvironmentalEmergenciesStabilization,
  submitEnvironmentalEmergenciesStrategy,
  tickEnvironmentalEmergenciesCase,
} from '../gameplay/clinicalEnvironmentalEmergencies';
import {
  type AutoimmuneRheumCaseId,
  type AutoimmuneRheumCaseResult,
  type AutoimmuneRheumRank,
  type AutoimmuneRheumView,
  type ClinicalAutoimmuneRheumState,
  type ClinicalAutoimmuneRheumSummary,
  type RheumPrimaryZone,
  type RheumSecondaryZone,
  computeClinicalAutoimmuneRheumSummary,
  createInitialClinicalAutoimmuneRheumState,
  openAutoimmuneRheumCase,
  openAutoimmuneRheumCompleteView,
  returnToAutoimmuneRheumHub,
  selectAutoimmuneRheumReassessment,
  setAutoimmuneRheumPrimary,
  setAutoimmuneRheumSecondary,
  submitAutoimmuneRheumInterpretation,
  submitAutoimmuneRheumStabilization,
  submitAutoimmuneRheumStrategy,
  tickAutoimmuneRheumCase,
} from '../gameplay/clinicalAutoimmuneRheum';
import {
  type ClinicalCriticalCareModsState,
  type CriticalCareModsCaseId,
  computeClinicalCriticalCareModsSummary,
  createInitialClinicalCriticalCareModsState,
  openClinicalCriticalCareModsCase as openCriticalCareModsCaseEngine,
  openClinicalCriticalCareModsCompleteView,
  returnToClinicalCriticalCareModsHub as returnToCriticalCareModsHubEngine,
  selectClinicalCriticalCareModsReassessment as selectCriticalCareModsReassessmentEngine,
  setClinicalCriticalCareModsPrimary as setCriticalCareModsPrimaryEngine,
  setClinicalCriticalCareModsSecondary as setCriticalCareModsSecondaryEngine,
  submitClinicalCriticalCareModsInterpretation as submitCriticalCareModsInterpretationEngine,
  submitClinicalCriticalCareModsStabilization as submitCriticalCareModsStabilizationEngine,
  submitClinicalCriticalCareModsStrategy as submitCriticalCareModsStrategyEngine,
  tickClinicalCriticalCareModsCase,
} from '../gameplay/clinicalCriticalCareMods';
import {
  type ClinicalTransplantImmState,
  type TransplantImmCaseId,
  computeClinicalTransplantImmSummary,
  createInitialClinicalTransplantImmState,
  openClinicalTransplantImmCase as openTransplantImmCaseEngine,
  openClinicalTransplantImmCompleteView,
  returnToClinicalTransplantImmHub as returnToTransplantImmHubEngine,
  selectClinicalTransplantImmReassessment as selectTransplantImmReassessmentEngine,
  setClinicalTransplantImmPrimary as setTransplantImmPrimaryEngine,
  setClinicalTransplantImmSecondary as setTransplantImmSecondaryEngine,
  submitClinicalTransplantImmInterpretation as submitTransplantImmInterpretationEngine,
  submitClinicalTransplantImmStabilization as submitTransplantImmStabilizationEngine,
  submitClinicalTransplantImmStrategy as submitTransplantImmStrategyEngine,
  tickClinicalTransplantImmCase,
} from '../gameplay/clinicalTransplantImm';
import {
  type ClinicalPulmPhState,
  type PulmPhCaseId,
  computeClinicalPulmPhSummary,
  createInitialClinicalPulmPhState,
  openClinicalPulmPhCase as openPulmPhCaseEngine,
  openClinicalPulmPhCompleteView,
  returnToClinicalPulmPhHub as returnToPulmPhHubEngine,
  selectClinicalPulmPhReassessment as selectPulmPhReassessmentEngine,
  setClinicalPulmPhPrimary as setPulmPhPrimaryEngine,
  setClinicalPulmPhSecondary as setPulmPhSecondaryEngine,
  submitClinicalPulmPhInterpretation as submitPulmPhInterpretationEngine,
  submitClinicalPulmPhStabilization as submitPulmPhStabilizationEngine,
  submitClinicalPulmPhStrategy as submitPulmPhStrategyEngine,
  tickClinicalPulmPhCase,
} from '../gameplay/clinicalPulmPh';
import {
  type ClinicalNeuromuscularAutoState,
  type NeuromuscularAutoCaseId,
  computeClinicalNeuromuscularAutoSummary,
  createInitialClinicalNeuromuscularAutoState,
  openClinicalNeuromuscularAutoCase as openNeuromuscularAutoCaseEngine,
  openClinicalNeuromuscularAutoCompleteView,
  returnToClinicalNeuromuscularAutoHub as returnToNeuromuscularAutoHubEngine,
  selectClinicalNeuromuscularAutoReassessment as selectNeuromuscularAutoReassessmentEngine,
  setClinicalNeuromuscularAutoPrimary as setNeuromuscularAutoPrimaryEngine,
  setClinicalNeuromuscularAutoSecondary as setNeuromuscularAutoSecondaryEngine,
  submitClinicalNeuromuscularAutoInterpretation as submitNeuromuscularAutoInterpretationEngine,
  submitClinicalNeuromuscularAutoStabilization as submitNeuromuscularAutoStabilizationEngine,
  submitClinicalNeuromuscularAutoStrategy as submitNeuromuscularAutoStrategyEngine,
  tickClinicalNeuromuscularAutoCase,
} from '../gameplay/clinicalNeuromuscularAuto';
import {
  type ClinicalUrologyPelvicState,
  type UrologyPelvicCaseId,
  computeClinicalUrologyPelvicSummary,
  createInitialClinicalUrologyPelvicState,
  openClinicalUrologyPelvicCase as openUrologyPelvicCaseEngine,
  openClinicalUrologyPelvicCompleteView,
  returnToClinicalUrologyPelvicHub as returnToUrologyPelvicHubEngine,
  selectClinicalUrologyPelvicReassessment as selectUrologyPelvicReassessmentEngine,
  setClinicalUrologyPelvicPrimary as setUrologyPelvicPrimaryEngine,
  setClinicalUrologyPelvicSecondary as setUrologyPelvicSecondaryEngine,
  submitClinicalUrologyPelvicInterpretation as submitUrologyPelvicInterpretationEngine,
  submitClinicalUrologyPelvicStabilization as submitUrologyPelvicStabilizationEngine,
  submitClinicalUrologyPelvicStrategy as submitUrologyPelvicStrategyEngine,
  tickClinicalUrologyPelvicCase,
} from '../gameplay/clinicalUrologyPelvic';
import {
  type ClinicalOphthalmologyEntState,
  type OphthalmologyEntCaseId,
  computeClinicalOphthalmologyEntSummary,
  createInitialClinicalOphthalmologyEntState,
  openClinicalOphthalmologyEntCase as openOphthalmologyEntCaseEngine,
  openClinicalOphthalmologyEntCompleteView,
  returnToClinicalOphthalmologyEntHub as returnToOphthalmologyEntHubEngine,
  selectClinicalOphthalmologyEntReassessment as selectOphthalmologyEntReassessmentEngine,
  setClinicalOphthalmologyEntPrimary as setOphthalmologyEntPrimaryEngine,
  setClinicalOphthalmologyEntSecondary as setOphthalmologyEntSecondaryEngine,
  submitClinicalOphthalmologyEntInterpretation as submitOphthalmologyEntInterpretationEngine,
  submitClinicalOphthalmologyEntStabilization as submitOphthalmologyEntStabilizationEngine,
  submitClinicalOphthalmologyEntStrategy as submitOphthalmologyEntStrategyEngine,
  tickClinicalOphthalmologyEntCase,
} from '../gameplay/clinicalOphthalmologyEnt';
import {
  type ClinicalPsychiatryNeuroState,
  type PsychiatryNeuroCaseId,
  computeClinicalPsychiatryNeuroSummary,
  createInitialClinicalPsychiatryNeuroState,
  openClinicalPsychiatryNeuroCase as openPsychiatryNeuroCaseEngine,
  openClinicalPsychiatryNeuroCompleteView,
  returnToClinicalPsychiatryNeuroHub as returnToPsychiatryNeuroHubEngine,
  selectClinicalPsychiatryNeuroReassessment as selectPsychiatryNeuroReassessmentEngine,
  setClinicalPsychiatryNeuroPrimary as setPsychiatryNeuroPrimaryEngine,
  setClinicalPsychiatryNeuroSecondary as setPsychiatryNeuroSecondaryEngine,
  submitClinicalPsychiatryNeuroInterpretation as submitPsychiatryNeuroInterpretationEngine,
  submitClinicalPsychiatryNeuroStabilization as submitPsychiatryNeuroStabilizationEngine,
  submitClinicalPsychiatryNeuroStrategy as submitPsychiatryNeuroStrategyEngine,
  tickClinicalPsychiatryNeuroCase,
} from '../gameplay/clinicalPsychiatryNeurobehavioral';
import {
  type ClinicalOrthopedicsSpineState,
  type OrthopedicsSpineCaseId,
  computeClinicalOrthopedicsSpineSummary,
  createInitialClinicalOrthopedicsSpineState,
  openClinicalOrthopedicsSpineCase as openOrthopedicsSpineCaseEngine,
  openClinicalOrthopedicsSpineCompleteView,
  returnToClinicalOrthopedicsSpineHub as returnToOrthopedicsSpineHubEngine,
  selectClinicalOrthopedicsSpineReassessment as selectOrthopedicsSpineReassessmentEngine,
  setClinicalOrthopedicsSpinePrimary as setOrthopedicsSpinePrimaryEngine,
  setClinicalOrthopedicsSpineSecondary as setOrthopedicsSpineSecondaryEngine,
  submitClinicalOrthopedicsSpineInterpretation as submitOrthopedicsSpineInterpretationEngine,
  submitClinicalOrthopedicsSpineStabilization as submitOrthopedicsSpineStabilizationEngine,
  submitClinicalOrthopedicsSpineStrategy as submitOrthopedicsSpineStrategyEngine,
  tickClinicalOrthopedicsSpineCase,
} from '../gameplay/clinicalOrthopedicsSpine';
import type { EmergencyActionId } from '../gameplay/emergencyResponseMission';
import {
  type ActiveHeroMission,
  type AbcdeMissionSnapshot,
  type CprAedMissionSnapshot,
  type BossFightSnapshot,
  type BossId,
  type BossPhaseState,
  type ImmuneMissionSnapshot,
  type ImmuneStage,
  type MissionStatus,
  type OxygenMissionSnapshot,
  type OxygenStage,
  type PlateletMissionSnapshot,
  type PlateletStage,
  type WaveDefenseSnapshot,
  createInitialAbcdeMissionSnapshot,
  createInitialCprAedMissionSnapshot,
  createInitialBossFightSnapshot,
  createInitialImmuneMissionSnapshot,
  createInitialOxygenMissionSnapshot,
  createInitialPlateletMissionSnapshot,
  createInitialWaveDefenseSnapshot,
} from '../gameplay/missionTypes';
import {
  SKILL_MAX_LEVEL,
  type SkillBranchId,
  type SkillLevels,
  clampSkillLevel,
  createDefaultSkillLevels,
  getNextSkillCost,
} from '../gameplay/skillTree';
import {
  MAX_ACTIVITY_LOG_ENTRIES,
  type TraineeActivityLogEntry,
  type TraineeClass,
  type TraineeMissionId,
  type TraineeProfile,
  type XpProgressInfo,
  computeMissionXpEarned,
  computeXpProgress,
  createDefaultTraineeProfile,
  sanitizeTraineeProfile,
} from '../gameplay/traineeProfile';

export type {
  ActiveGameMode,
  ActiveHeroMission,
  AbcdeMissionSnapshot,
  CprAedMissionSnapshot,
  BossFightSnapshot,
  BossId,
  BossPhaseState,
  ClinicalDiagnosticsState,
  ClinicalDiagnosticsSummary,
  ClinicalPharmacologyState,
  ClinicalPharmacologySummary,
  ClinicalIcuAbgState,
  ClinicalIcuAbgSummary,
  ClinicalCardiologyEcgState,
  ClinicalCardiologyEcgSummary,
  CardiologyEcgCaseId,
  CardiologyEcgCaseResult,
  CardiologyEcgRank,
  CardiologyEcgView,
  ClinicalNeuroIcuState,
  ClinicalNeuroIcuSummary,
  CppPerfusionZone,
  IcpComplianceZone,
  NeuroIcuCaseId,
  NeuroIcuCaseResult,
  NeuroIcuRank,
  NeuroIcuView,
  ClinicalNephrologyState,
  ClinicalNephrologySummary,
  NephrologyCaseId,
  NephrologyCaseResult,
  NephrologyRank,
  NephrologyView,
  RenalPrimaryZone,
  UrineOutputZone,
  ClinicalEndocrinologyState,
  ClinicalEndocrinologySummary,
  EndocrinePrimaryZone,
  EndocrineSecondaryZone,
  EndocrinologyCaseId,
  EndocrinologyCaseResult,
  EndocrinologyRank,
  EndocrinologyView,
  ClinicalHepatologyGiState,
  ClinicalHepatologyGiSummary,
  GiPrimaryZone,
  GiSecondaryZone,
  HepatologyGiCaseId,
  HepatologyGiCaseResult,
  HepatologyGiRank,
  HepatologyGiView,
  ClinicalHematologyImmState,
  ClinicalHematologyImmSummary,
  HemPrimaryZone,
  HemSecondaryZone,
  HematologyImmCaseId,
  HematologyImmCaseResult,
  HematologyImmRank,
  HematologyImmView,
  ClinicalToxicologyState,
  ClinicalToxicologySummary,
  ToxPrimaryZone,
  ToxSecondaryZone,
  ToxicologyCaseId,
  ToxicologyCaseResult,
  ToxicologyRank,
  ToxicologyView,
  ClinicalInfectiousSepsisState,
  ClinicalInfectiousSepsisSummary,
  InfPrimaryZone,
  InfSecondaryZone,
  InfectiousSepsisCaseId,
  InfectiousSepsisCaseResult,
  InfectiousSepsisRank,
  InfectiousSepsisView,
  ClinicalTraumaBurnsState,
  ClinicalTraumaBurnsSummary,
  TraumaPrimaryZone,
  TraumaSecondaryZone,
  TraumaBurnsCaseId,
  TraumaBurnsCaseResult,
  TraumaBurnsRank,
  TraumaBurnsView,
  ClinicalObstetricsState,
  ClinicalObstetricsSummary,
  ObPrimaryZone,
  ObSecondaryZone,
  ObstetricsCaseId,
  ObstetricsCaseResult,
  ObstetricsRank,
  ObstetricsView,
  ClinicalPediatricsNicuState,
  ClinicalPediatricsNicuSummary,
  PedPrimaryZone,
  PedSecondaryZone,
  PediatricsNicuCaseId,
  PediatricsNicuCaseResult,
  PediatricsNicuRank,
  PediatricsNicuView,
  ClinicalPerioperativeAnesthesiaState,
  ClinicalPerioperativeAnesthesiaSummary,
  PeriopPrimaryZone,
  PeriopSecondaryZone,
  PerioperativeAnesthesiaCaseId,
  PerioperativeAnesthesiaCaseResult,
  PerioperativeAnesthesiaRank,
  PerioperativeAnesthesiaView,
  CodeRedActionId,
  CodeRedPerspective,
  DiagnosticCaseId,
  DiagnosticCaseResult,
  DiagnosticRank,
  DiagnosticView,
  DoseZone,
  IcuAbgCaseId,
  IcuAbgCaseResult,
  IcuAbgRank,
  IcuAbgView,
  OxygenationZone,
  PerfusionZone,
  PharmacologyCaseId,
  PharmacologyCaseResult,
  PharmacologyRank,
  PharmacologyView,
  RhythmStabilityZone,
  StabilizationZone,
  EmergencyCampaignRank,
  EmergencyCampaignStageResult,
  EmergencyCampaignState,
  EmergencyCampaignSummary,
  EmergencyCampaignView,
  HeroType,
  ImmuneMissionSnapshot,
  ImmuneStage,
  LanguageCode,
  MissionStatus,
  OxygenMissionSnapshot,
  OxygenStage,
  PlateletMissionSnapshot,
  PlateletStage,
  SkillBranchId,
  SkillLevels,
  TraineeActivityLogEntry,
  TraineeClass,
  TraineeMissionId,
  TraineeProfile,
  WaveDefenseSnapshot,
  XpProgressInfo,
};

export type GameScreen = 'menu' | 'playing' | 'paused' | 'gameover';

export type GameMode = 'sandbox' | 'challenges' | 'atlas';

export type ExperienceMode = 'explore' | 'lab';

export type OnboardingStep = 0 | 1 | 2 | 3 | 4;

export type AnatomySex = 'male' | 'female';

export type GraphicsQuality = 'low' | 'medium' | 'high';

export type FpsCap = 60 | 30;

export type ZoomScale = 'macro' | 'meso' | 'micro';

export type BiologicalSystemId =
  | 'integumentary'
  | 'skeletal'
  | 'muscular'
  | 'circulatory'
  | 'respiratory'
  | 'nervous'
  | 'digestive'
  | 'urinary'
  | 'immune'
  | 'endocrine'
  | 'reproductive';

export type SystemId = BiologicalSystemId;

export type ScenarioStatus = 'idle' | 'active' | 'won' | 'failed';

export interface LayerState {
  visible: boolean;
  opacity: number;
}

export type ActiveLayersMap = Record<BiologicalSystemId, LayerState>;

export interface CameraFocusRequest {
  anatomyId: string;
  systemId: SystemId;
  targetScale: ZoomScale;
  nonce: number;
}

export interface GameState {
  screen: GameScreen;
  mode: GameMode;
  experienceMode: ExperienceMode;
  sex: AnatomySex;
  language: LanguageCode;
  activeLayers: ActiveLayersMap;
  soundEnabled: boolean;
  soundVolume: number;
  audioHeartbeat: boolean;
  audioBreathing: boolean;
  audioEcgBeep: boolean;
  graphicsQuality: GraphicsQuality;
  selectedAnatomyId: string | null;
  zoomLevel: number;
  zoomScale: ZoomScale;
  heartCutaway: boolean;
  // Phase 54: Clinical Challenges & Scenarios state
  activeScenarioId: string | null;
  scenarioStatus: ScenarioStatus;
  completedScenarios: string[];
  isScenarioModalOpen: boolean;
  // Phase 55: Interactive Anatomy Atlas & 3D Camera Fly-To state
  isAtlasModalOpen: boolean;
  cameraFocusRequest: CameraFocusRequest | null;
  // Phase 57 & Update v1.1: Interactive 5-Step Onboarding Tutorial state
  hasCompletedOnboarding: boolean;
  isOnboardingOpen: boolean;
  onboardingStep: OnboardingStep;
  // Phase 58: Heavy Mobile WebGL Optimization settings
  fpsCap: FpsCap;
  autoOptimizeMobile: boolean;
  showPerformanceStats: boolean;
  // Phase 59: Mutual-Exclusion Drawer & Modal Guard
  isLayerManagerOpen: boolean;
  isInterventionBarOpen: boolean;
  isDominoPanelOpen: boolean;
  isSettingsModalOpen: boolean;
  isMenuDrawerOpen: boolean;
  isEmergencyModalOpen: boolean;
  // Phase 80: 5-Stage Emergency Commando Campaign (session-only, preserves biopolis_save_v1)
  isEmergencyCampaignOpen: boolean;
  emergencyCampaign: EmergencyCampaignState;
  // Phase 81: Chapter 9 Start — Clinical Diagnostics & Differential Clinic (session-only, preserves biopolis_save_v1)
  isClinicalDiagnosticsOpen: boolean;
  clinicalDiagnostics: ClinicalDiagnosticsState;
  // Phase 82: Chapter 9 — Clinical Pharmacology & Safe Prescribing Lab (session-only, preserves biopolis_save_v1)
  isClinicalPharmacologyOpen: boolean;
  clinicalPharmacology: ClinicalPharmacologyState;
  // Phase 83: Chapter 9 — ICU Acid-Base, ABG & Ventilator Stabilization Lab (session-only, preserves biopolis_save_v1)
  isClinicalIcuAbgOpen: boolean;
  clinicalIcuAbg: ClinicalIcuAbgState;
  // Phase 84: Chapter 9 — Clinical Cardiology, Arrhythmia ECG & Hemodynamic Lab (session-only, preserves biopolis_save_v1)
  isClinicalCardiologyEcgOpen: boolean;
  clinicalCardiologyEcg: ClinicalCardiologyEcgState;
  // Phase 85: Chapter 9 — Clinical Neuro-ICU, Stroke & ICP/CPP Stabilization Lab (session-only, preserves biopolis_save_v1)
  isClinicalNeuroIcuOpen: boolean;
  clinicalNeuroIcu: ClinicalNeuroIcuState;
  // Phase 86: Chapter 9 — Clinical Nephrology, Electrolyte & Renal Stabilization Lab (session-only, preserves biopolis_save_v1)
  isClinicalNephrologyOpen: boolean;
  clinicalNephrology: ClinicalNephrologyState;
  // Phase 87: Chapter 9 — Clinical Endocrinology, Hormonal Crisis & Glycemic Stabilization Lab (session-only, preserves biopolis_save_v1)
  isClinicalEndocrinologyOpen: boolean;
  clinicalEndocrinology: ClinicalEndocrinologyState;
  // Phase 88: Chapter 9 — Clinical Gastroenterology, Hepatology & GI Hemorrhage Stabilization Lab (session-only, preserves biopolis_save_v1)
  isClinicalHepatologyGiOpen: boolean;
  clinicalHepatologyGi: ClinicalHepatologyGiState;
  // Phase 89: Chapter 9 — Clinical Hematology, Immunology & Coagulopathy Stabilization Lab (session-only, preserves biopolis_save_v1)
  isClinicalHematologyImmOpen: boolean;
  clinicalHematologyImm: ClinicalHematologyImmState;
  // Phase 90: Chapter 9 — Clinical Toxicology, Toxidromes & Antidote Stabilization Lab (session-only, preserves biopolis_save_v1)
  isClinicalToxicologyOpen: boolean;
  clinicalToxicology: ClinicalToxicologyState;
  // Phase 91: Chapter 10 — Clinical Infectious Disease, Sepsis & Antimicrobial Stewardship Lab (session-only, preserves biopolis_save_v1)
  isClinicalInfectiousSepsisOpen: boolean;
  clinicalInfectiousSepsis: ClinicalInfectiousSepsisState;
  // Phase 92: Chapter 10 — Clinical Trauma, Burns & Hemorrhagic Resuscitation Lab (session-only, preserves biopolis_save_v1)
  isClinicalTraumaBurnsOpen: boolean;
  clinicalTraumaBurns: ClinicalTraumaBurnsState;
  // Phase 93: Chapter 10 — Clinical Obstetrics, Maternal-Fetal & Peripartum Emergencies Lab (session-only, preserves biopolis_save_v1)
  isClinicalObstetricsOpen: boolean;
  clinicalObstetrics: ClinicalObstetricsState;
  // Phase 94: Chapter 10 — Clinical Pediatrics, Neonatology (NICU) & Pediatric Critical Care (PICU) Lab (session-only, preserves biopolis_save_v1)
  isClinicalPediatricsNicuOpen: boolean;
  clinicalPediatricsNicu: ClinicalPediatricsNicuState;
  // Phase 95: Chapter 10 — Clinical Perioperative, Anesthesiology & Surgical Critical Care Lab (session-only, preserves biopolis_save_v1)
  isClinicalPerioperativeAnesthesiaOpen: boolean;
  clinicalPerioperativeAnesthesia: ClinicalPerioperativeAnesthesiaState;
  // Phase 96: Chapter 10 — Clinical Oncology, Tumor Emergencies & Immunotherapy Critical Care Lab (session-only, preserves biopolis_save_v1)
  isClinicalOncologyEmergenciesOpen: boolean;
  clinicalOncologyEmergencies: ClinicalOncologyEmergenciesState;
  // Phase 97: Chapter 10 — Clinical Vascular, Aortic & Acute Ischemic Emergencies Lab (session-only, preserves biopolis_save_v1)
  isClinicalVascularEmergenciesOpen: boolean;
  clinicalVascularEmergencies: ClinicalVascularEmergenciesState;
  // Phase 98: Chapter 10 — Clinical Environmental, Thermal, Submersion & Envenomation Emergencies Lab (session-only, preserves biopolis_save_v1)
  isClinicalEnvironmentalEmergenciesOpen: boolean;
  clinicalEnvironmentalEmergencies: ClinicalEnvironmentalEmergenciesState;
  // Phase 99: Chapter 10 — Clinical Rheumatology, Autoimmune, Severe Cutaneous (SJS/TEN) & HLH Emergencies Lab (session-only, preserves biopolis_save_v1)
  isClinicalAutoimmuneRheumOpen: boolean;
  clinicalAutoimmuneRheum: ClinicalAutoimmuneRheumState;
  // Phase 100: Chapter 10 Finale — Clinical Critical Care, MODS, ECMO & Advanced Resuscitation Lab (session-only, preserves biopolis_save_v1)
  isClinicalCriticalCareModsOpen: boolean;
  clinicalCriticalCareMods: ClinicalCriticalCareModsState;
  // Phase 101: Volume 3 / Chapter 11 Kickoff — Clinical Solid-Organ Transplant, Allograft Rejection & Immunosuppression Lab (session-only, preserves biopolis_save_v1)
  isClinicalTransplantImmOpen: boolean;
  clinicalTransplantImm: ClinicalTransplantImmState;
  // Phase 102: Volume 3 / Chapter 11 — Clinical Pulmonology, Interventional Airway & Pulmonary Hypertension Lab (session-only, preserves biopolis_save_v1)
  isClinicalPulmPhOpen: boolean;
  clinicalPulmPh: ClinicalPulmPhState;
  // Phase 103: Volume 3 / Chapter 11 — Clinical Neuromuscular, Spinal Cord & Autonomic Emergencies Lab (session-only, preserves biopolis_save_v1)
  isClinicalNeuromuscularAutoOpen: boolean;
  clinicalNeuromuscularAuto: ClinicalNeuromuscularAutoState;
  // Phase 104: Volume 3 / Chapter 11 — Clinical Urology, Pelvic & Acute Surgical-Reproductive Emergencies Lab (session-only, preserves biopolis_save_v1)
  isClinicalUrologyPelvicOpen: boolean;
  clinicalUrologyPelvic: ClinicalUrologyPelvicState;
  // Phase 105: Volume 3 / Chapter 11 — Clinical Ophthalmology, ENT & Cranio-Orbital Emergencies Stabilization Lab (session-only, preserves biopolis_save_v1)
  isClinicalOphthalmologyEntOpen: boolean;
  clinicalOphthalmologyEnt: ClinicalOphthalmologyEntState;
  // Phase 106: Volume 3 / Chapter 11 — Clinical Psychiatry, Acute Psychopharmacology & Neuro-Behavioral Emergencies Lab (session-only, preserves biopolis_save_v1)
  isClinicalPsychiatryNeuroOpen: boolean;
  clinicalPsychiatryNeuro: ClinicalPsychiatryNeuroState;
  // Phase 107: Volume 3 / Chapter 11 — Clinical Orthopedics, Bone-Joint Infections & Acute Spine Emergencies Lab (session-only, preserves biopolis_save_v1)
  isClinicalOrthopedicsSpineOpen: boolean;
  clinicalOrthopedicsSpine: ClinicalOrthopedicsSpineState;
  // UX Overhaul Phase 5: One-Tap Zen Mode (Clean Fullscreen 3D View)
  isZenMode: boolean;
  // Phase 61: Chapter 7 Cellular Heroes Direct 3D Control Arena
  activeGameMode: ActiveGameMode;
  selectedHero: HeroType;
  // Phase 62: Chapter 7 Mission 1 — Oxygen Courier
  activeHeroMission: ActiveHeroMission;
  oxygenMission: OxygenMissionSnapshot;
  oxygenMissionRunNonce: number;
  // Phase 63: Chapter 7 Mission 2 — Immune Patrol
  immuneMission: ImmuneMissionSnapshot;
  immuneMissionRunNonce: number;
  // Phase 64: Chapter 7 Mission 3 — Platelet Rescue
  plateletMission: PlateletMissionSnapshot;
  plateletMissionRunNonce: number;
  // Phase 67: Chapter 7 Mission 4 — Pathogen Wave Defense
  waveDefenseMission: WaveDefenseSnapshot;
  waveDefenseMissionRunNonce: number;
  // Phase 68: Chapter 7 Biological Boss Fights
  selectedBossId: BossId;
  bossFightMission: BossFightSnapshot;
  bossFightMissionRunNonce: number;
  // Phase 72: Chapter 8 — 60-Second Golden Minute (ABCDE)
  abcdeMission: AbcdeMissionSnapshot;
  abcdeMissionRunNonce: number;
  cprAedMission: CprAedMissionSnapshot;
  cprAedMissionRunNonce: number;
  // Phase 65: Chapter 7 Bio Skill Tree & Persistent Bio Points
  bioPoints: number;
  lastEarnedBioPoints: number;
  skillLevels: SkillLevels;
  isSkillTreeOpen: boolean;
  // Phase 66: Chapter 7 RPG Trainee Profile & Instructor Activity Log
  traineeProfile: TraineeProfile;
  lastEarnedXp: number;
  justLeveledUp: boolean;
  isProfileModalOpen: boolean;
  // Phase 69: Chapter 7 Smart Companion "Neutro" (Guide White Blood Cell)
  isGuideCompanionEnabled: boolean;
  // Phase 70: Chapter 7 Finale — Hall of Fame & Secret Instructor Transcript
  isHallOfFameOpen: boolean;
  // Phase 71: Chapter 8 Start — Code Red 115 EMS Dual-World state
  codeRedPerspective: CodeRedPerspective;
  activeCodeRedAction: CodeRedActionId | null;
  codeRedDiveNonce: number;
}

export interface GameActions {
  setScreen: (screen: GameScreen) => void;
  setMode: (mode: GameMode) => void;
  setExperienceMode: (mode: ExperienceMode) => void;
  setSex: (sex: AnatomySex) => void;
  setLanguage: (lang: LanguageCode) => void;
  toggleLayer: (systemId: BiologicalSystemId) => void;
  setLayerOpacity: (systemId: BiologicalSystemId, opacity: number) => void;
  toggleSound: () => void;
  setSoundVolume: (volume: number) => void;
  toggleAudioHeartbeat: () => void;
  toggleAudioBreathing: () => void;
  toggleAudioEcgBeep: () => void;
  setGraphicsQuality: (quality: GraphicsQuality) => void;
  setSelectedAnatomyId: (id: string | null) => void;
  setZoomLevel: (val: number) => void;
  toggleHeartCutaway: () => void;
  // Phase 54: Scenario actions
  setScenarioModalOpen: (open: boolean) => void;
  startScenario: (id: string) => void;
  setScenarioStatus: (status: ScenarioStatus) => void;
  markScenarioCompleted: (id: string) => void;
  exitScenario: () => void;
  // Phase 55: Anatomy Atlas & Camera Fly-To actions
  setAtlasModalOpen: (open: boolean) => void;
  requestCameraFocus: (
    anatomyId: string,
    systemId: SystemId,
    targetScale: 'macro' | 'meso' | 'micro',
  ) => void;
  clearCameraFocusRequest: () => void;
  // Phase 57 & Update v1.1: Onboarding Tutorial & Persisted Progress actions
  startOnboarding: () => void;
  setOnboardingStep: (step: OnboardingStep) => void;
  completeOnboarding: () => void;
  skipOnboarding: () => void;
  resetSavedProgress: () => void;
  // Phase 58: Mobile WebGL Performance actions
  setFpsCap: (cap: 60 | 30) => void;
  setAutoOptimizeMobile: (enabled: boolean) => void;
  setShowPerformanceStats: (show: boolean) => void;
  // Phase 59: Mutual-Exclusion Drawer & Modal Guard actions
  setLayerManagerOpen: (open: boolean) => void;
  setInterventionBarOpen: (open: boolean) => void;
  setDominoPanelOpen: (open: boolean) => void;
  setSettingsModalOpen: (open: boolean) => void;
  setMenuDrawerOpen: (open: boolean) => void;
  setEmergencyModalOpen: (open: boolean) => void;
  setEmergencyCampaignOpen: (open: boolean) => void;
  startEmergencyCampaignStage: (stageIndex: number) => void;
  submitEmergencyCampaignAction: (action: EmergencyActionId) => void;
  tickEmergencyCampaign: (deltaSeconds: number) => void;
  returnToEmergencyCampaignHub: () => void;
  openEmergencyCampaignComplete: () => void;
  resetEmergencyCampaign: () => void;
  // Phase 81: Chapter 9 Clinical Diagnostics Clinic actions
  setClinicalDiagnosticsOpen: (open: boolean) => void;
  openClinicalDiagnosticCase: (caseId: DiagnosticCaseId) => void;
  orderClinicalDiagnosticTest: (testId: string) => void;
  submitClinicalDifferential: (optionId: string) => void;
  submitClinicalTreatment: (optionId: string) => void;
  tickClinicalDiagnostics: (deltaSeconds: number) => void;
  returnToClinicalDiagnosticsHub: () => void;
  openClinicalDiagnosticsComplete: () => void;
  resetClinicalDiagnostics: () => void;
  // Phase 82: Chapter 9 Clinical Pharmacology & Safe Prescribing Lab actions
  setClinicalPharmacologyOpen: (open: boolean) => void;
  openClinicalPharmacologyCase: (caseId: PharmacologyCaseId) => void;
  submitClinicalPharmacologyAudit: (optionId: string) => void;
  submitClinicalPharmacologyMechanism: (optionId: string) => void;
  setClinicalPharmacologyDose: (dose: number) => void;
  selectClinicalPharmacologyMonitoring: (optionId: string) => void;
  submitClinicalPharmacologyPrescription: () => void;
  tickClinicalPharmacology: (deltaSeconds: number) => void;
  returnToClinicalPharmacologyHub: () => void;
  openClinicalPharmacologyComplete: () => void;
  resetClinicalPharmacology: () => void;
  // Phase 83: Chapter 9 ICU Acid-Base, ABG & Ventilator Stabilization Lab actions
  setClinicalIcuAbgOpen: (open: boolean) => void;
  openClinicalIcuAbgCase: (caseId: IcuAbgCaseId) => void;
  submitClinicalIcuAbgInterpretation: (optionId: string) => void;
  submitClinicalIcuAbgStrategy: (optionId: string) => void;
  setClinicalIcuAbgRr: (rr: number) => void;
  setClinicalIcuAbgSecondary: (val: number) => void;
  selectClinicalIcuAbgReassessment: (optionId: string) => void;
  submitClinicalIcuAbgStabilization: () => void;
  tickClinicalIcuAbg: (deltaSeconds: number) => void;
  returnToClinicalIcuAbgHub: () => void;
  openClinicalIcuAbgComplete: () => void;
  resetClinicalIcuAbg: () => void;
  // Phase 84: Chapter 9 Clinical Cardiology, Arrhythmia ECG & Hemodynamic Lab actions
  setClinicalCardiologyEcgOpen: (open: boolean) => void;
  openClinicalCardiologyEcgCase: (caseId: CardiologyEcgCaseId) => void;
  submitClinicalCardiologyEcgInterpretation: (optionId: string) => void;
  submitClinicalCardiologyEcgStrategy: (optionId: string) => void;
  setClinicalCardiologyEcgPrimary: (val: number) => void;
  setClinicalCardiologyEcgSecondary: (val: number) => void;
  selectClinicalCardiologyEcgReassessment: (optionId: string) => void;
  submitClinicalCardiologyEcgStabilization: () => void;
  tickClinicalCardiologyEcg: (deltaSeconds: number) => void;
  returnToClinicalCardiologyEcgHub: () => void;
  openClinicalCardiologyEcgComplete: () => void;
  resetClinicalCardiologyEcg: () => void;
  // Phase 85: Chapter 9 Clinical Neuro-ICU, Stroke & ICP/CPP Lab actions
  setClinicalNeuroIcuOpen: (open: boolean) => void;
  openClinicalNeuroIcuCase: (caseId: NeuroIcuCaseId) => void;
  submitClinicalNeuroIcuInterpretation: (optionId: string) => void;
  submitClinicalNeuroIcuStrategy: (optionId: string) => void;
  setClinicalNeuroIcuPrimary: (val: number) => void;
  setClinicalNeuroIcuSecondary: (val: number) => void;
  selectClinicalNeuroIcuReassessment: (optionId: string) => void;
  submitClinicalNeuroIcuStabilization: () => void;
  tickClinicalNeuroIcu: (deltaSeconds: number) => void;
  returnToClinicalNeuroIcuHub: () => void;
  openClinicalNeuroIcuComplete: () => void;
  resetClinicalNeuroIcu: () => void;
  // Phase 86: Chapter 9 Clinical Nephrology, Electrolyte & Renal Stabilization Lab actions
  setClinicalNephrologyOpen: (open: boolean) => void;
  openClinicalNephrologyCase: (caseId: NephrologyCaseId) => void;
  submitClinicalNephrologyInterpretation: (optionId: string) => void;
  submitClinicalNephrologyStrategy: (optionId: string) => void;
  setClinicalNephrologyPrimary: (val: number) => void;
  setClinicalNephrologySecondary: (val: number) => void;
  selectClinicalNephrologyReassessment: (optionId: string) => void;
  submitClinicalNephrologyStabilization: () => void;
  tickClinicalNephrology: (deltaSeconds: number) => void;
  returnToClinicalNephrologyHub: () => void;
  openClinicalNephrologyComplete: () => void;
  resetClinicalNephrology: () => void;
  // Phase 87: Chapter 9 Clinical Endocrinology, Hormonal Crisis & Glycemic Stabilization Lab actions
  setClinicalEndocrinologyOpen: (open: boolean) => void;
  openClinicalEndocrinologyCase: (caseId: EndocrinologyCaseId) => void;
  submitClinicalEndocrinologyInterpretation: (optionId: string) => void;
  submitClinicalEndocrinologyStrategy: (optionId: string) => void;
  setClinicalEndocrinologyPrimary: (val: number) => void;
  setClinicalEndocrinologySecondary: (val: number) => void;
  selectClinicalEndocrinologyReassessment: (optionId: string) => void;
  submitClinicalEndocrinologyStabilization: () => void;
  tickClinicalEndocrinology: (deltaSeconds: number) => void;
  returnToClinicalEndocrinologyHub: () => void;
  openClinicalEndocrinologyComplete: () => void;
  resetClinicalEndocrinology: () => void;
  // Phase 88: Chapter 9 Clinical Gastroenterology, Hepatology & GI Hemorrhage Stabilization Lab actions
  setClinicalHepatologyGiOpen: (open: boolean) => void;
  openClinicalHepatologyGiCase: (caseId: HepatologyGiCaseId) => void;
  submitClinicalHepatologyGiInterpretation: (optionId: string) => void;
  submitClinicalHepatologyGiStrategy: (optionId: string) => void;
  setClinicalHepatologyGiPrimary: (val: number) => void;
  setClinicalHepatologyGiSecondary: (val: number) => void;
  selectClinicalHepatologyGiReassessment: (optionId: string) => void;
  submitClinicalHepatologyGiStabilization: () => void;
  tickClinicalHepatologyGi: (deltaSeconds: number) => void;
  returnToClinicalHepatologyGiHub: () => void;
  openClinicalHepatologyGiComplete: () => void;
  resetClinicalHepatologyGi: () => void;
  // Phase 89: Chapter 9 Clinical Hematology, Immunology & Coagulopathy Stabilization Lab actions
  setClinicalHematologyImmOpen: (open: boolean) => void;
  openClinicalHematologyImmCase: (caseId: HematologyImmCaseId) => void;
  submitClinicalHematologyImmInterpretation: (optionId: string) => void;
  submitClinicalHematologyImmStrategy: (optionId: string) => void;
  setClinicalHematologyImmPrimary: (val: number) => void;
  setClinicalHematologyImmSecondary: (val: number) => void;
  selectClinicalHematologyImmReassessment: (optionId: string) => void;
  submitClinicalHematologyImmStabilization: () => void;
  tickClinicalHematologyImm: (deltaSeconds: number) => void;
  returnToClinicalHematologyImmHub: () => void;
  openClinicalHematologyImmComplete: () => void;
  resetClinicalHematologyImm: () => void;
  // Phase 90: Chapter 9 Clinical Toxicology, Toxidromes & Antidote Stabilization Lab actions
  setClinicalToxicologyOpen: (open: boolean) => void;
  openClinicalToxicologyCase: (caseId: ToxicologyCaseId) => void;
  submitClinicalToxicologyInterpretation: (optionId: string) => void;
  submitClinicalToxicologyStrategy: (optionId: string) => void;
  setClinicalToxicologyPrimary: (val: number) => void;
  setClinicalToxicologySecondary: (val: number) => void;
  selectClinicalToxicologyReassessment: (optionId: string) => void;
  submitClinicalToxicologyStabilization: () => void;
  tickClinicalToxicology: (deltaSeconds: number) => void;
  returnToClinicalToxicologyHub: () => void;
  openClinicalToxicologyComplete: () => void;
  resetClinicalToxicology: () => void;
  // Phase 91: Chapter 10 Clinical Infectious Disease, Sepsis & Antimicrobial Stewardship Lab actions
  setClinicalInfectiousSepsisOpen: (open: boolean) => void;
  openClinicalInfectiousSepsisCase: (caseId: InfectiousSepsisCaseId) => void;
  submitClinicalInfectiousSepsisInterpretation: (optionId: string) => void;
  submitClinicalInfectiousSepsisStrategy: (optionId: string) => void;
  setClinicalInfectiousSepsisPrimary: (val: number) => void;
  setClinicalInfectiousSepsisSecondary: (val: number) => void;
  selectClinicalInfectiousSepsisReassessment: (optionId: string) => void;
  submitClinicalInfectiousSepsisStabilization: () => void;
  tickClinicalInfectiousSepsis: (deltaSeconds: number) => void;
  returnToClinicalInfectiousSepsisHub: () => void;
  openClinicalInfectiousSepsisComplete: () => void;
  resetClinicalInfectiousSepsis: () => void;
  // Phase 92: Chapter 10 Clinical Trauma, Burns & Hemorrhagic Resuscitation Lab actions
  setClinicalTraumaBurnsOpen: (open: boolean) => void;
  openClinicalTraumaBurnsCase: (caseId: TraumaBurnsCaseId) => void;
  submitClinicalTraumaBurnsInterpretation: (optionId: string) => void;
  submitClinicalTraumaBurnsStrategy: (optionId: string) => void;
  setClinicalTraumaBurnsPrimary: (val: number) => void;
  setClinicalTraumaBurnsSecondary: (val: number) => void;
  selectClinicalTraumaBurnsReassessment: (optionId: string) => void;
  submitClinicalTraumaBurnsStabilization: () => void;
  tickClinicalTraumaBurns: (deltaSeconds: number) => void;
  returnToClinicalTraumaBurnsHub: () => void;
  openClinicalTraumaBurnsComplete: () => void;
  resetClinicalTraumaBurns: () => void;
  // Phase 93: Chapter 10 Clinical Obstetrics, Maternal-Fetal & Peripartum Emergencies Lab actions
  setClinicalObstetricsOpen: (open: boolean) => void;
  openClinicalObstetricsCase: (caseId: ObstetricsCaseId) => void;
  submitClinicalObstetricsInterpretation: (optionId: string) => void;
  submitClinicalObstetricsStrategy: (optionId: string) => void;
  setClinicalObstetricsPrimary: (val: number) => void;
  setClinicalObstetricsSecondary: (val: number) => void;
  selectClinicalObstetricsReassessment: (optionId: string) => void;
  submitClinicalObstetricsStabilization: () => void;
  tickClinicalObstetrics: (deltaSeconds: number) => void;
  returnToClinicalObstetricsHub: () => void;
  openClinicalObstetricsComplete: () => void;
  resetClinicalObstetrics: () => void;
  // Phase 94: Chapter 10 Clinical Pediatrics, Neonatology (NICU) & PICU Stabilization Lab actions
  setClinicalPediatricsNicuOpen: (open: boolean) => void;
  openClinicalPediatricsNicuCase: (caseId: PediatricsNicuCaseId) => void;
  submitClinicalPediatricsNicuInterpretation: (optionId: string) => void;
  submitClinicalPediatricsNicuStrategy: (optionId: string) => void;
  setClinicalPediatricsNicuPrimary: (val: number) => void;
  setClinicalPediatricsNicuSecondary: (val: number) => void;
  selectClinicalPediatricsNicuReassessment: (optionId: string) => void;
  submitClinicalPediatricsNicuStabilization: () => void;
  tickClinicalPediatricsNicu: (deltaSeconds: number) => void;
  returnToClinicalPediatricsNicuHub: () => void;
  openClinicalPediatricsNicuComplete: () => void;
  resetClinicalPediatricsNicu: () => void;
  // Phase 95: Chapter 10 Clinical Perioperative, Anesthesiology & Surgical Critical Care Lab actions
  setClinicalPerioperativeAnesthesiaOpen: (open: boolean) => void;
  openClinicalPerioperativeAnesthesiaCase: (caseId: PerioperativeAnesthesiaCaseId) => void;
  submitClinicalPerioperativeAnesthesiaInterpretation: (optionId: string) => void;
  submitClinicalPerioperativeAnesthesiaStrategy: (optionId: string) => void;
  setClinicalPerioperativeAnesthesiaPrimary: (val: number) => void;
  setClinicalPerioperativeAnesthesiaSecondary: (val: number) => void;
  selectClinicalPerioperativeAnesthesiaReassessment: (optionId: string) => void;
  submitClinicalPerioperativeAnesthesiaStabilization: () => void;
  tickClinicalPerioperativeAnesthesia: (deltaSeconds: number) => void;
  returnToClinicalPerioperativeAnesthesiaHub: () => void;
  openClinicalPerioperativeAnesthesiaComplete: () => void;
  resetClinicalPerioperativeAnesthesia: () => void;
  // Phase 96: Chapter 10 Clinical Oncology, Tumor Emergencies & Immunotherapy Critical Care Lab actions
  setClinicalOncologyEmergenciesOpen: (open: boolean) => void;
  openClinicalOncologyEmergenciesCase: (caseId: OncologyEmergenciesCaseId) => void;
  submitClinicalOncologyEmergenciesInterpretation: (optionId: string) => void;
  submitClinicalOncologyEmergenciesStrategy: (optionId: string) => void;
  setClinicalOncologyEmergenciesPrimary: (val: number) => void;
  setClinicalOncologyEmergenciesSecondary: (val: number) => void;
  selectClinicalOncologyEmergenciesReassessment: (optionId: string) => void;
  submitClinicalOncologyEmergenciesStabilization: () => void;
  tickClinicalOncologyEmergencies: (deltaSeconds: number) => void;
  returnToClinicalOncologyEmergenciesHub: () => void;
  openClinicalOncologyEmergenciesComplete: () => void;
  resetClinicalOncologyEmergencies: () => void;
  // Phase 97: Chapter 10 Clinical Vascular, Aortic & Acute Ischemic Emergencies Lab actions
  setClinicalVascularEmergenciesOpen: (open: boolean) => void;
  openClinicalVascularEmergenciesCase: (caseId: VascularEmergenciesCaseId) => void;
  submitClinicalVascularEmergenciesInterpretation: (optionId: string) => void;
  submitClinicalVascularEmergenciesStrategy: (optionId: string) => void;
  setClinicalVascularEmergenciesPrimary: (val: number) => void;
  setClinicalVascularEmergenciesSecondary: (val: number) => void;
  selectClinicalVascularEmergenciesReassessment: (optionId: string) => void;
  submitClinicalVascularEmergenciesStabilization: () => void;
  tickClinicalVascularEmergencies: (deltaSeconds: number) => void;
  returnToClinicalVascularEmergenciesHub: () => void;
  openClinicalVascularEmergenciesComplete: () => void;
  resetClinicalVascularEmergencies: () => void;
  // Phase 98: Chapter 10 Clinical Environmental, Thermal, Submersion & Envenomation Emergencies Lab actions
  setClinicalEnvironmentalEmergenciesOpen: (open: boolean) => void;
  openClinicalEnvironmentalEmergenciesCase: (
    caseId: EnvironmentalEmergenciesCaseId,
  ) => void;
  submitClinicalEnvironmentalEmergenciesInterpretation: (optionId: string) => void;
  submitClinicalEnvironmentalEmergenciesStrategy: (optionId: string) => void;
  setClinicalEnvironmentalEmergenciesPrimary: (val: number) => void;
  setClinicalEnvironmentalEmergenciesSecondary: (val: number) => void;
  selectClinicalEnvironmentalEmergenciesReassessment: (optionId: string) => void;
  submitClinicalEnvironmentalEmergenciesStabilization: () => void;
  tickClinicalEnvironmentalEmergencies: (deltaSeconds: number) => void;
  returnToClinicalEnvironmentalEmergenciesHub: () => void;
  openClinicalEnvironmentalEmergenciesComplete: () => void;
  resetClinicalEnvironmentalEmergencies: () => void;
  // Phase 99: Chapter 10 Clinical Rheumatology, Autoimmune, Severe Cutaneous (SJS/TEN) & HLH Emergencies Lab actions
  setClinicalAutoimmuneRheumOpen: (open: boolean) => void;
  openClinicalAutoimmuneRheumCase: (caseId: AutoimmuneRheumCaseId) => void;
  submitClinicalAutoimmuneRheumInterpretation: (optionId: string) => void;
  submitClinicalAutoimmuneRheumStrategy: (optionId: string) => void;
  setClinicalAutoimmuneRheumPrimary: (val: number) => void;
  setClinicalAutoimmuneRheumSecondary: (val: number) => void;
  selectClinicalAutoimmuneRheumReassessment: (optionId: string) => void;
  submitClinicalAutoimmuneRheumStabilization: () => void;
  tickClinicalAutoimmuneRheum: (deltaSeconds: number) => void;
  returnToClinicalAutoimmuneRheumHub: () => void;
  openClinicalAutoimmuneRheumComplete: () => void;
  resetClinicalAutoimmuneRheum: () => void;
  // Phase 100: Chapter 10 Finale — Clinical Critical Care, MODS, ECMO & Advanced Resuscitation Lab actions
  setClinicalCriticalCareModsOpen: (open: boolean) => void;
  openClinicalCriticalCareModsCase: (caseId: CriticalCareModsCaseId) => void;
  submitClinicalCriticalCareModsInterpretation: (optionId: string) => void;
  submitClinicalCriticalCareModsStrategy: (optionId: string) => void;
  setClinicalCriticalCareModsPrimary: (val: number) => void;
  setClinicalCriticalCareModsSecondary: (val: number) => void;
  selectClinicalCriticalCareModsReassessment: (optionId: string) => void;
  submitClinicalCriticalCareModsStabilization: () => void;
  tickClinicalCriticalCareMods: (deltaSeconds: number) => void;
  returnToClinicalCriticalCareModsHub: () => void;
  openClinicalCriticalCareModsComplete: () => void;
  resetClinicalCriticalCareMods: () => void;
  // Phase 101: Volume 3 / Chapter 11 Kickoff — Clinical Solid-Organ Transplant & Immunosuppression Lab actions
  setClinicalTransplantImmOpen: (open: boolean) => void;
  openClinicalTransplantImmCase: (caseId: TransplantImmCaseId) => void;
  submitClinicalTransplantImmInterpretation: (optionId: string) => void;
  submitClinicalTransplantImmStrategy: (optionId: string) => void;
  setClinicalTransplantImmPrimary: (val: number) => void;
  setClinicalTransplantImmSecondary: (val: number) => void;
  selectClinicalTransplantImmReassessment: (optionId: string) => void;
  submitClinicalTransplantImmStabilization: () => void;
  tickClinicalTransplantImm: (deltaSeconds: number) => void;
  returnToClinicalTransplantImmHub: () => void;
  openClinicalTransplantImmComplete: () => void;
  resetClinicalTransplantImm: () => void;
  // Phase 102: Volume 3 / Chapter 11 — Clinical Pulmonology, Interventional Airway & Pulmonary Hypertension Lab actions
  setClinicalPulmPhOpen: (open: boolean) => void;
  openClinicalPulmPhCase: (caseId: PulmPhCaseId) => void;
  submitClinicalPulmPhInterpretation: (optionId: string) => void;
  submitClinicalPulmPhStrategy: (optionId: string) => void;
  setClinicalPulmPhPrimary: (val: number) => void;
  setClinicalPulmPhSecondary: (val: number) => void;
  selectClinicalPulmPhReassessment: (optionId: string) => void;
  submitClinicalPulmPhStabilization: () => void;
  tickClinicalPulmPh: (deltaSeconds: number) => void;
  returnToClinicalPulmPhHub: () => void;
  openClinicalPulmPhComplete: () => void;
  resetClinicalPulmPh: () => void;
  // Phase 103: Volume 3 / Chapter 11 — Clinical Neuromuscular, Spinal Cord & Autonomic Emergencies Lab actions
  setClinicalNeuromuscularAutoOpen: (open: boolean) => void;
  openClinicalNeuromuscularAutoCase: (caseId: NeuromuscularAutoCaseId) => void;
  submitClinicalNeuromuscularAutoInterpretation: (optionId: string) => void;
  submitClinicalNeuromuscularAutoStrategy: (optionId: string) => void;
  setClinicalNeuromuscularAutoPrimary: (val: number) => void;
  setClinicalNeuromuscularAutoSecondary: (val: number) => void;
  selectClinicalNeuromuscularAutoReassessment: (optionId: string) => void;
  submitClinicalNeuromuscularAutoStabilization: () => void;
  tickClinicalNeuromuscularAuto: (deltaSeconds: number) => void;
  returnToClinicalNeuromuscularAutoHub: () => void;
  openClinicalNeuromuscularAutoComplete: () => void;
  resetClinicalNeuromuscularAuto: () => void;
  // Phase 104: Volume 3 / Chapter 11 — Clinical Urology, Pelvic & Acute Surgical-Reproductive Emergencies Lab actions
  setClinicalUrologyPelvicOpen: (open: boolean) => void;
  openClinicalUrologyPelvicCase: (caseId: UrologyPelvicCaseId) => void;
  submitClinicalUrologyPelvicInterpretation: (optionId: string) => void;
  submitClinicalUrologyPelvicStrategy: (optionId: string) => void;
  setClinicalUrologyPelvicPrimary: (val: number) => void;
  setClinicalUrologyPelvicSecondary: (val: number) => void;
  selectClinicalUrologyPelvicReassessment: (optionId: string) => void;
  submitClinicalUrologyPelvicStabilization: () => void;
  tickClinicalUrologyPelvic: (deltaSeconds: number) => void;
  returnToClinicalUrologyPelvicHub: () => void;
  openClinicalUrologyPelvicComplete: () => void;
  resetClinicalUrologyPelvic: () => void;
  // Phase 105: Volume 3 / Chapter 11 — Clinical Ophthalmology, ENT & Cranio-Orbital Emergencies Lab actions
  setClinicalOphthalmologyEntOpen: (open: boolean) => void;
  openClinicalOphthalmologyEntCase: (caseId: OphthalmologyEntCaseId) => void;
  submitClinicalOphthalmologyEntInterpretation: (optionId: string) => void;
  submitClinicalOphthalmologyEntStrategy: (optionId: string) => void;
  setClinicalOphthalmologyEntPrimary: (val: number) => void;
  setClinicalOphthalmologyEntSecondary: (val: number) => void;
  selectClinicalOphthalmologyEntReassessment: (optionId: string) => void;
  submitClinicalOphthalmologyEntStabilization: () => void;
  tickClinicalOphthalmologyEnt: (deltaSeconds: number) => void;
  returnToClinicalOphthalmologyEntHub: () => void;
  openClinicalOphthalmologyEntComplete: () => void;
  resetClinicalOphthalmologyEnt: () => void;
  // Phase 106: Volume 3 / Chapter 11 — Clinical Psychiatry, Acute Psychopharmacology & Neuro-Behavioral Emergencies Lab actions
  setClinicalPsychiatryNeuroOpen: (open: boolean) => void;
  openClinicalPsychiatryNeuroCase: (caseId: PsychiatryNeuroCaseId) => void;
  submitClinicalPsychiatryNeuroInterpretation: (optionId: string) => void;
  submitClinicalPsychiatryNeuroStrategy: (optionId: string) => void;
  setClinicalPsychiatryNeuroPrimary: (val: number) => void;
  setClinicalPsychiatryNeuroSecondary: (val: number) => void;
  selectClinicalPsychiatryNeuroReassessment: (optionId: string) => void;
  submitClinicalPsychiatryNeuroStabilization: () => void;
  tickClinicalPsychiatryNeuro: (deltaSeconds: number) => void;
  returnToClinicalPsychiatryNeuroHub: () => void;
  openClinicalPsychiatryNeuroComplete: () => void;
  resetClinicalPsychiatryNeuro: () => void;
  // Phase 107: Volume 3 / Chapter 11 — Clinical Orthopedics, Bone-Joint Infections & Acute Spine Emergencies Lab actions
  setClinicalOrthopedicsSpineOpen: (open: boolean) => void;
  openClinicalOrthopedicsSpineCase: (caseId: OrthopedicsSpineCaseId) => void;
  submitClinicalOrthopedicsSpineInterpretation: (optionId: string) => void;
  submitClinicalOrthopedicsSpineStrategy: (optionId: string) => void;
  setClinicalOrthopedicsSpinePrimary: (val: number) => void;
  setClinicalOrthopedicsSpineSecondary: (val: number) => void;
  selectClinicalOrthopedicsSpineReassessment: (optionId: string) => void;
  submitClinicalOrthopedicsSpineStabilization: () => void;
  tickClinicalOrthopedicsSpine: (deltaSeconds: number) => void;
  returnToClinicalOrthopedicsSpineHub: () => void;
  openClinicalOrthopedicsSpineComplete: () => void;
  resetClinicalOrthopedicsSpine: () => void;
  closeAllOverlays: () => void;
  // UX Overhaul Phase 5: One-Tap Zen Mode actions
  setZenMode: (zen: boolean) => void;
  toggleZenMode: () => void;
  // Phase 61: Cellular Heroes Arena actions
  enterHeroArena: (hero?: HeroType) => void;
  exitHeroArena: () => void;
  setSelectedHero: (hero: HeroType) => void;
  // Phase 62: Oxygen Courier Mission actions
  startOxygenMission: () => void;
  setFreeRoamMission: () => void;
  updateOxygenMission: (snapshot: OxygenMissionSnapshot) => void;
  // Phase 63: Immune Patrol Mission actions
  startImmuneMission: () => void;
  updateImmuneMission: (snapshot: ImmuneMissionSnapshot) => void;
  // Phase 64: Platelet Rescue Mission actions
  startPlateletMission: () => void;
  updatePlateletMission: (snapshot: PlateletMissionSnapshot) => void;
  // Phase 67: Pathogen Wave Defense Mission actions
  startWaveDefenseMission: () => void;
  updateWaveDefenseMission: (snapshot: WaveDefenseSnapshot) => void;
  // Phase 68: Biological Boss Fight Mission actions
  startBossFightMission: (bossId?: BossId) => void;
  updateBossFightMission: (snapshot: BossFightSnapshot) => void;
  // Phase 72: 60-Second Golden Minute (ABCDE) actions
  startAbcdeMission: () => void;
  updateAbcdeMission: (snapshot: AbcdeMissionSnapshot) => void;
  startCprAedMission: () => void;
  updateCprAedMission: (snapshot: CprAedMissionSnapshot) => void;
  // Phase 65: Bio Skill Tree actions
  setSkillTreeOpen: (open: boolean) => void;
  awardMissionBioPoints: (score: number, stars: number, isVictory: boolean) => void;
  upgradeSkill: (branchId: SkillBranchId) => boolean;
  // Phase 66: RPG Trainee Profile actions
  setProfileModalOpen: (open: boolean) => void;
  updateTraineeIdentity: (
    displayName: string,
    studentCode: string,
    traineeClass: TraineeClass,
  ) => void;
  recordMissionProgress: (
    missionId: TraineeMissionId,
    score: number,
    stars: 0 | 1 | 2 | 3,
    isVictory: boolean,
    bpEarned: number,
  ) => void;
  // Phase 69: Smart Companion action
  setGuideCompanionEnabled: (enabled: boolean) => void;
  // Phase 70: Hall of Fame action
  setHallOfFameOpen: (open: boolean) => void;
  // Phase 71: Chapter 8 Start — Code Red 115 EMS actions
  enterCodeRed115: () => void;
  exitCodeRed115: () => void;
  triggerCodeRedAction: (actionId: CodeRedActionId) => void;
  setCodeRedPerspective: (perspective: CodeRedPerspective) => void;
  resetStore: () => void;
}

export type GameStore = GameState & GameActions;

export const BIOLOGICAL_SYSTEM_IDS: readonly BiologicalSystemId[] = [
  'integumentary',
  'skeletal',
  'muscular',
  'circulatory',
  'respiratory',
  'nervous',
  'digestive',
  'urinary',
  'immune',
  'endocrine',
  'reproductive',
] as const;

export interface BiologicalSystemMeta {
  id: BiologicalSystemId;
  nameFa: string;
  nameEn: string;
  accentHex: string;
  accentCategory: 'cyan' | 'emerald' | 'crimson';
  defaultOpacity: number;
}

export const BIOLOGICAL_SYSTEMS_META: readonly BiologicalSystemMeta[] = [
  {
    id: 'integumentary',
    nameFa: 'دستگاه پوششی',
    nameEn: 'Integumentary',
    accentHex: '#06b6d4',
    accentCategory: 'cyan',
    defaultOpacity: 0.35,
  },
  {
    id: 'skeletal',
    nameFa: 'دستگاه اسکلتی',
    nameEn: 'Skeletal',
    accentHex: '#22d3ee',
    accentCategory: 'cyan',
    defaultOpacity: 1.0,
  },
  {
    id: 'muscular',
    nameFa: 'دستگاه عضلانی',
    nameEn: 'Muscular',
    accentHex: '#f43f5e',
    accentCategory: 'crimson',
    defaultOpacity: 1.0,
  },
  {
    id: 'circulatory',
    nameFa: 'دستگاه گردش خون',
    nameEn: 'Circulatory',
    accentHex: '#e11d48',
    accentCategory: 'crimson',
    defaultOpacity: 1.0,
  },
  {
    id: 'respiratory',
    nameFa: 'دستگاه تنفسی',
    nameEn: 'Respiratory',
    accentHex: '#06b6d4',
    accentCategory: 'cyan',
    defaultOpacity: 1.0,
  },
  {
    id: 'nervous',
    nameFa: 'دستگاه عصبی',
    nameEn: 'Nervous',
    accentHex: '#38bdf8',
    accentCategory: 'cyan',
    defaultOpacity: 1.0,
  },
  {
    id: 'digestive',
    nameFa: 'دستگاه گوارش',
    nameEn: 'Digestive',
    accentHex: '#10b981',
    accentCategory: 'emerald',
    defaultOpacity: 1.0,
  },
  {
    id: 'urinary',
    nameFa: 'دستگاه ادراری',
    nameEn: 'Urinary',
    accentHex: '#34d399',
    accentCategory: 'emerald',
    defaultOpacity: 1.0,
  },
  {
    id: 'immune',
    nameFa: 'دستگاه ایمنی و لنفاوی',
    nameEn: 'Immune & Lymphatic',
    accentHex: '#10b981',
    accentCategory: 'emerald',
    defaultOpacity: 1.0,
  },
  {
    id: 'endocrine',
    nameFa: 'دستگاه درون‌ریز',
    nameEn: 'Endocrine',
    accentHex: '#14b8a6',
    accentCategory: 'emerald',
    defaultOpacity: 1.0,
  },
  {
    id: 'reproductive',
    nameFa: 'دستگاه تولیدمثل',
    nameEn: 'Reproductive',
    accentHex: '#fb7185',
    accentCategory: 'crimson',
    defaultOpacity: 1.0,
  },
] as const;

export function createDefaultActiveLayers(): ActiveLayersMap {
  return {
    integumentary: { visible: true, opacity: 0.35 },
    skeletal: { visible: true, opacity: 1.0 },
    muscular: { visible: true, opacity: 1.0 },
    circulatory: { visible: true, opacity: 1.0 },
    respiratory: { visible: true, opacity: 1.0 },
    nervous: { visible: true, opacity: 1.0 },
    digestive: { visible: true, opacity: 1.0 },
    urinary: { visible: true, opacity: 1.0 },
    immune: { visible: true, opacity: 1.0 },
    endocrine: { visible: true, opacity: 1.0 },
    reproductive: { visible: true, opacity: 1.0 },
  };
}

export function deriveZoomScale(zoomLevel: number): ZoomScale {
  if (!Number.isFinite(zoomLevel) || zoomLevel <= 0.35) return 'macro';
  if (zoomLevel < 0.8) return 'meso';
  return 'micro';
}

function clampZoomLevel(value: number): number {
  if (Number.isNaN(value)) return 0.15;
  return Math.round(Math.min(1, Math.max(0, value)) * 10000) / 10000;
}

function syncDocumentLanguage(lang: LanguageCode): void {
  if (typeof document !== 'undefined' && document.documentElement) {
    const meta = LANGUAGE_META[lang] ?? LANGUAGE_META.fa;
    document.documentElement.dir = meta.dir;
    document.documentElement.lang = meta.code;
  }
}

interface PersistedAudioPrefs {
  soundEnabled: boolean;
  soundVolume: number;
  audioHeartbeat: boolean;
  audioBreathing: boolean;
  audioEcgBeep: boolean;
}

const DEFAULT_AUDIO_PREFS: PersistedAudioPrefs = {
  soundEnabled: true,
  soundVolume: 0.55,
  audioHeartbeat: true,
  audioBreathing: true,
  audioEcgBeep: true,
};

function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_AUDIO_PREFS.soundVolume;
  return Math.round(Math.min(1, Math.max(0, value)) * 100) / 100;
}

function syncAudioEngineFromPrefs(prefs: PersistedAudioPrefs): void {
  bioAudioEngine.syncConfig({
    enabled: prefs.soundEnabled,
    masterVolume: prefs.soundVolume,
    heartbeatEnabled: prefs.audioHeartbeat,
    breathingEnabled: prefs.audioBreathing,
    ecgBeepEnabled: prefs.audioEcgBeep,
  });
}

function createInitialState(): GameState {
  const defaultZoomLevel = 0.15;
  const persisted = loadPersistedState();
  const initialLang: LanguageCode = persisted.language ?? 'fa';
  const initialSex: AnatomySex = persisted.sex ?? 'male';
  const initialExperienceMode: ExperienceMode =
    persisted.experienceMode ?? 'explore';
  const initialQuality: GraphicsQuality = persisted.quality ?? 'medium';
  const initialAudio: PersistedAudioPrefs = {
    soundEnabled: persisted.soundEnabled ?? DEFAULT_AUDIO_PREFS.soundEnabled,
    soundVolume:
      persisted.soundVolume !== undefined
        ? clampVolume(persisted.soundVolume)
        : DEFAULT_AUDIO_PREFS.soundVolume,
    audioHeartbeat:
      persisted.audioHeartbeat ?? DEFAULT_AUDIO_PREFS.audioHeartbeat,
    audioBreathing:
      persisted.audioBreathing ?? DEFAULT_AUDIO_PREFS.audioBreathing,
    audioEcgBeep: persisted.audioEcgBeep ?? DEFAULT_AUDIO_PREFS.audioEcgBeep,
  };
  const initialCompletedScenarios = persisted.completedScenarios
    ? [...persisted.completedScenarios]
    : [];
  const initialHasCompletedOnboarding =
    persisted.hasCompletedOnboarding ?? false;
  const initialFpsCap: FpsCap = persisted.fpsCap === 30 ? 30 : 60;
  const initialAutoOptimizeMobile = persisted.autoOptimizeMobile ?? true;
  const initialShowPerformanceStats = persisted.showPerformanceStats ?? false;
  const initialBioPoints =
    typeof persisted.bioPoints === 'number' && Number.isFinite(persisted.bioPoints)
      ? Math.max(0, Math.round(persisted.bioPoints))
      : 0;
  const defaults = createDefaultSkillLevels();
  const initialSkillLevels: SkillLevels = persisted.skillLevels
    ? {
        oxygen_speed: clampSkillLevel(persisted.skillLevels.oxygen_speed),
        antibody_power: clampSkillLevel(persisted.skillLevels.antibody_power),
        lung_capacity: clampSkillLevel(persisted.skillLevels.lung_capacity),
      }
    : defaults;
  const initialTraineeProfile: TraineeProfile = persisted.traineeProfile
    ? sanitizeTraineeProfile(persisted.traineeProfile)
    : createDefaultTraineeProfile();
  const initialGuideCompanionEnabled =
    persisted.isGuideCompanionEnabled ?? true;

  syncDocumentLanguage(initialLang);
  syncAudioEngineFromPrefs(initialAudio);

  return {
    screen: 'menu',
    mode: 'sandbox',
    experienceMode: initialExperienceMode,
    sex: initialSex,
    language: initialLang,
    activeLayers: createDefaultActiveLayers(),
    soundEnabled: initialAudio.soundEnabled,
    soundVolume: initialAudio.soundVolume,
    audioHeartbeat: initialAudio.audioHeartbeat,
    audioBreathing: initialAudio.audioBreathing,
    audioEcgBeep: initialAudio.audioEcgBeep,
    graphicsQuality: initialQuality,
    selectedAnatomyId: 'heart',
    zoomLevel: defaultZoomLevel,
    zoomScale: deriveZoomScale(defaultZoomLevel),
    heartCutaway: true,
    activeScenarioId: null,
    scenarioStatus: 'idle',
    completedScenarios: initialCompletedScenarios,
    isScenarioModalOpen: false,
    isAtlasModalOpen: false,
    cameraFocusRequest: null,
    hasCompletedOnboarding: initialHasCompletedOnboarding,
    isOnboardingOpen: false,
    onboardingStep: 0,
    fpsCap: initialFpsCap,
    autoOptimizeMobile: initialAutoOptimizeMobile,
    showPerformanceStats: initialShowPerformanceStats,
    isLayerManagerOpen:
      typeof window !== 'undefined' ? window.innerWidth >= 1280 : false,
    isInterventionBarOpen: false,
    isDominoPanelOpen: false,
    isSettingsModalOpen: false,
    isMenuDrawerOpen: false,
    isEmergencyModalOpen: false,
    isEmergencyCampaignOpen: false,
    emergencyCampaign: createInitialEmergencyCampaignState(),
    isClinicalDiagnosticsOpen: false,
    clinicalDiagnostics: createInitialClinicalDiagnosticsState(),
    isClinicalPharmacologyOpen: false,
    clinicalPharmacology: createInitialClinicalPharmacologyState(),
    isClinicalIcuAbgOpen: false,
    clinicalIcuAbg: createInitialClinicalIcuAbgState(),
    isClinicalCardiologyEcgOpen: false,
    clinicalCardiologyEcg: createInitialClinicalCardiologyEcgState(),
    isClinicalNeuroIcuOpen: false,
    clinicalNeuroIcu: createInitialClinicalNeuroIcuState(),
    isClinicalNephrologyOpen: false,
    clinicalNephrology: createInitialClinicalNephrologyState(),
    isClinicalEndocrinologyOpen: false,
    clinicalEndocrinology: createInitialClinicalEndocrinologyState(),
    isClinicalHepatologyGiOpen: false,
    clinicalHepatologyGi: createInitialClinicalHepatologyGiState(),
    isClinicalHematologyImmOpen: false,
    clinicalHematologyImm: createInitialClinicalHematologyImmState(),
    isClinicalToxicologyOpen: false,
    clinicalToxicology: createInitialClinicalToxicologyState(),
    isClinicalInfectiousSepsisOpen: false,
    clinicalInfectiousSepsis: createInitialClinicalInfectiousSepsisState(),
    isClinicalTraumaBurnsOpen: false,
    clinicalTraumaBurns: createInitialClinicalTraumaBurnsState(),
    isClinicalObstetricsOpen: false,
    clinicalObstetrics: createInitialClinicalObstetricsState(),
    isClinicalPediatricsNicuOpen: false,
    clinicalPediatricsNicu: createInitialClinicalPediatricsNicuState(),
    isClinicalPerioperativeAnesthesiaOpen: false,
    clinicalPerioperativeAnesthesia: createInitialClinicalPerioperativeAnesthesiaState(),
    isClinicalOncologyEmergenciesOpen: false,
    clinicalOncologyEmergencies: createInitialClinicalOncologyEmergenciesState(),
    isClinicalVascularEmergenciesOpen: false,
    clinicalVascularEmergencies: createInitialClinicalVascularEmergenciesState(),
    isClinicalEnvironmentalEmergenciesOpen: false,
    clinicalEnvironmentalEmergencies:
      createInitialClinicalEnvironmentalEmergenciesState(),
    isClinicalAutoimmuneRheumOpen: false,
    clinicalAutoimmuneRheum: createInitialClinicalAutoimmuneRheumState(),
    isClinicalCriticalCareModsOpen: false,
    clinicalCriticalCareMods: createInitialClinicalCriticalCareModsState(),
    isClinicalTransplantImmOpen: false,
    clinicalTransplantImm: createInitialClinicalTransplantImmState(),
    isClinicalPulmPhOpen: false,
    clinicalPulmPh: createInitialClinicalPulmPhState(),
    isClinicalNeuromuscularAutoOpen: false,
    clinicalNeuromuscularAuto: createInitialClinicalNeuromuscularAutoState(),
    isClinicalUrologyPelvicOpen: false,
    clinicalUrologyPelvic: createInitialClinicalUrologyPelvicState(),
    isClinicalOphthalmologyEntOpen: false,
    clinicalOphthalmologyEnt: createInitialClinicalOphthalmologyEntState(),
    isClinicalPsychiatryNeuroOpen: false,
    clinicalPsychiatryNeuro: createInitialClinicalPsychiatryNeuroState(),
    isClinicalOrthopedicsSpineOpen: false,
    clinicalOrthopedicsSpine: createInitialClinicalOrthopedicsSpineState(),
    isZenMode: false,
    activeGameMode: 'simulator',
    selectedHero: 'wbc',
    activeHeroMission: 'free_roam',
    oxygenMission: createInitialOxygenMissionSnapshot('idle'),
    oxygenMissionRunNonce: 0,
    immuneMission: createInitialImmuneMissionSnapshot('idle'),
    immuneMissionRunNonce: 0,
    plateletMission: createInitialPlateletMissionSnapshot('idle'),
    plateletMissionRunNonce: 0,
    waveDefenseMission: createInitialWaveDefenseSnapshot('idle'),
    waveDefenseMissionRunNonce: 0,
    selectedBossId: 'thrombus_clot',
    bossFightMission: createInitialBossFightSnapshot('thrombus_clot', 'idle'),
    bossFightMissionRunNonce: 0,
    abcdeMission: createInitialAbcdeMissionSnapshot('idle'),
    abcdeMissionRunNonce: 0,
    cprAedMission: createInitialCprAedMissionSnapshot('idle'),
    cprAedMissionRunNonce: 0,
    bioPoints: initialBioPoints,
    lastEarnedBioPoints: 0,
    skillLevels: initialSkillLevels,
    isSkillTreeOpen: false,
    traineeProfile: initialTraineeProfile,
    lastEarnedXp: 0,
    justLeveledUp: false,
    isProfileModalOpen: false,
    isGuideCompanionEnabled: initialGuideCompanionEnabled,
    isHallOfFameOpen: false,
    codeRedPerspective: 'external_body',
    activeCodeRedAction: null,
    codeRedDiveNonce: 0,
  };
}

function clampOpacity(value: number): number {
  if (Number.isNaN(value)) return 1.0;
  return Math.round(Math.min(1, Math.max(0, value)) * 100) / 100;
}

type Listener = () => void;

const listeners = new Set<Listener>();

const emitChange = () => {
  listeners.forEach((listener) => listener());
};

let cameraFocusNonceCounter = 0;
let lastAwardedRunKey: string | null = null;
let lastRecordedProgressRunKey: string | null = null;

function getCurrentMissionRunKey(state: GameState): string | null {
  if (state.activeHeroMission === 'oxygen_courier') {
    return `oxygen_courier:${state.oxygenMissionRunNonce}`;
  }
  if (state.activeHeroMission === 'immune_patrol') {
    return `immune_patrol:${state.immuneMissionRunNonce}`;
  }
  if (state.activeHeroMission === 'platelet_rescue') {
    return `platelet_rescue:${state.plateletMissionRunNonce}`;
  }
  if (state.activeHeroMission === 'wave_defense') {
    return `wave_defense:${state.waveDefenseMissionRunNonce}`;
  }
  if (state.activeHeroMission === 'boss_fight') {
    return `boss_fight:${state.selectedBossId}:${state.bossFightMissionRunNonce}`;
  }
  if (state.activeHeroMission === 'abcde') {
    return `abcde:${state.abcdeMissionRunNonce}`;
  }
  if (state.activeHeroMission === 'cpr_aed') {
    return `cpr_aed:${state.cprAedMissionRunNonce}`;
  }
  return null;
}

function computeMissionRewardBioPoints(
  score: number,
  stars: number,
  isVictory: boolean,
): number {
  void stars;
  if (isVictory) {
    return Math.max(40, Math.round(score / 4));
  }
  return 25;
}

const CLOSED_OVERLAYS = {
  isLayerManagerOpen: false,
  isInterventionBarOpen: false,
  isDominoPanelOpen: false,
  isAtlasModalOpen: false,
  isScenarioModalOpen: false,
  isSettingsModalOpen: false,
  isMenuDrawerOpen: false,
  isEmergencyModalOpen: false,
  isEmergencyCampaignOpen: false,
  isClinicalDiagnosticsOpen: false,
  isClinicalPharmacologyOpen: false,
  isClinicalIcuAbgOpen: false,
  isClinicalCardiologyEcgOpen: false,
  isClinicalNeuroIcuOpen: false,
  isClinicalNephrologyOpen: false,
  isClinicalEndocrinologyOpen: false,
  isClinicalHepatologyGiOpen: false,
  isClinicalHematologyImmOpen: false,
  isClinicalToxicologyOpen: false,
  isClinicalInfectiousSepsisOpen: false,
  isClinicalTraumaBurnsOpen: false,
  isClinicalObstetricsOpen: false,
  isClinicalPediatricsNicuOpen: false,
  isClinicalPerioperativeAnesthesiaOpen: false,
  isClinicalOncologyEmergenciesOpen: false,
  isClinicalVascularEmergenciesOpen: false,
  isClinicalEnvironmentalEmergenciesOpen: false,
  isClinicalAutoimmuneRheumOpen: false,
  isClinicalCriticalCareModsOpen: false,
  isClinicalTransplantImmOpen: false,
  isClinicalPulmPhOpen: false,
  isClinicalNeuromuscularAutoOpen: false,
  isClinicalUrologyPelvicOpen: false,
  isClinicalOphthalmologyEntOpen: false,
  isClinicalPsychiatryNeuroOpen: false,
  isClinicalOrthopedicsSpineOpen: false,
  isSkillTreeOpen: false,
  isProfileModalOpen: false,
  isHallOfFameOpen: false,
} as const;

const actions: GameActions = {
  setScreen(screen: GameScreen) {
    if (storeSnapshot.screen === screen) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(screen === 'paused' || screen === 'menu' || screen === 'gameover'
        ? { ...CLOSED_OVERLAYS, isZenMode: false }
        : {}),
      ...(screen === 'menu' || screen === 'gameover'
        ? {
            activeGameMode: 'simulator' as ActiveGameMode,
            activeHeroMission: 'free_roam' as ActiveHeroMission,
            oxygenMission: createInitialOxygenMissionSnapshot('idle'),
            immuneMission: createInitialImmuneMissionSnapshot('idle'),
            plateletMission: createInitialPlateletMissionSnapshot('idle'),
            waveDefenseMission: createInitialWaveDefenseSnapshot('idle'),
            bossFightMission: createInitialBossFightSnapshot(
              storeSnapshot.selectedBossId,
              'idle',
            ),
            abcdeMission: createInitialAbcdeMissionSnapshot('idle'),
          }
        : {}),
      screen,
    };
    if (screen === 'playing') {
      bioAudioEngine.unlock();
    }
    bioAudioEngine.setPlaybackActive(screen === 'playing');
    emitChange();
  },

  setMode(mode: GameMode) {
    if (storeSnapshot.mode === mode) return;
    storeSnapshot = {
      ...storeSnapshot,
      mode,
    };
    emitChange();
  },

  setExperienceMode(experienceMode: ExperienceMode) {
    savePersistedState({ experienceMode });
    if (storeSnapshot.experienceMode === experienceMode) return;
    storeSnapshot = {
      ...storeSnapshot,
      experienceMode,
      ...(experienceMode === 'explore'
        ? {
            isInterventionBarOpen: false,
            isScenarioModalOpen: false,
            isDominoPanelOpen: false,
          }
        : {}),
    };
    emitChange();
  },

  setSex(sex: AnatomySex) {
    savePersistedState({ sex });
    if (storeSnapshot.sex === sex) return;
    storeSnapshot = {
      ...storeSnapshot,
      sex,
    };
    emitChange();
  },

  setLanguage(language: LanguageCode) {
    savePersistedState({ language });
    syncDocumentLanguage(language);
    if (storeSnapshot.language === language) return;
    storeSnapshot = {
      ...storeSnapshot,
      language,
    };
    emitChange();
  },

  toggleLayer(systemId: BiologicalSystemId) {
    const current = storeSnapshot.activeLayers[systemId];
    storeSnapshot = {
      ...storeSnapshot,
      activeLayers: {
        ...storeSnapshot.activeLayers,
        [systemId]: {
          ...current,
          visible: !current.visible,
        },
      },
    };
    emitChange();
  },

  setLayerOpacity(systemId: BiologicalSystemId, opacity: number) {
    const nextOpacity = clampOpacity(opacity);
    const current = storeSnapshot.activeLayers[systemId];
    if (current.opacity === nextOpacity) return;
    storeSnapshot = {
      ...storeSnapshot,
      activeLayers: {
        ...storeSnapshot.activeLayers,
        [systemId]: {
          ...current,
          opacity: nextOpacity,
        },
      },
    };
    emitChange();
  },

  toggleSound() {
    const nextEnabled = !storeSnapshot.soundEnabled;
    storeSnapshot = {
      ...storeSnapshot,
      soundEnabled: nextEnabled,
    };
    const nextPrefs: PersistedAudioPrefs = {
      soundEnabled: storeSnapshot.soundEnabled,
      soundVolume: storeSnapshot.soundVolume,
      audioHeartbeat: storeSnapshot.audioHeartbeat,
      audioBreathing: storeSnapshot.audioBreathing,
      audioEcgBeep: storeSnapshot.audioEcgBeep,
    };
    savePersistedState(nextPrefs);
    syncAudioEngineFromPrefs(nextPrefs);
    emitChange();
  },

  setSoundVolume(volume: number) {
    const nextVolume = clampVolume(volume);
    if (storeSnapshot.soundVolume === nextVolume) return;
    storeSnapshot = {
      ...storeSnapshot,
      soundVolume: nextVolume,
    };
    const nextPrefs: PersistedAudioPrefs = {
      soundEnabled: storeSnapshot.soundEnabled,
      soundVolume: storeSnapshot.soundVolume,
      audioHeartbeat: storeSnapshot.audioHeartbeat,
      audioBreathing: storeSnapshot.audioBreathing,
      audioEcgBeep: storeSnapshot.audioEcgBeep,
    };
    savePersistedState(nextPrefs);
    syncAudioEngineFromPrefs(nextPrefs);
    emitChange();
  },

  toggleAudioHeartbeat() {
    storeSnapshot = {
      ...storeSnapshot,
      audioHeartbeat: !storeSnapshot.audioHeartbeat,
    };
    const nextPrefs: PersistedAudioPrefs = {
      soundEnabled: storeSnapshot.soundEnabled,
      soundVolume: storeSnapshot.soundVolume,
      audioHeartbeat: storeSnapshot.audioHeartbeat,
      audioBreathing: storeSnapshot.audioBreathing,
      audioEcgBeep: storeSnapshot.audioEcgBeep,
    };
    savePersistedState(nextPrefs);
    syncAudioEngineFromPrefs(nextPrefs);
    emitChange();
  },

  toggleAudioBreathing() {
    storeSnapshot = {
      ...storeSnapshot,
      audioBreathing: !storeSnapshot.audioBreathing,
    };
    const nextPrefs: PersistedAudioPrefs = {
      soundEnabled: storeSnapshot.soundEnabled,
      soundVolume: storeSnapshot.soundVolume,
      audioHeartbeat: storeSnapshot.audioHeartbeat,
      audioBreathing: storeSnapshot.audioBreathing,
      audioEcgBeep: storeSnapshot.audioEcgBeep,
    };
    savePersistedState(nextPrefs);
    syncAudioEngineFromPrefs(nextPrefs);
    emitChange();
  },

  toggleAudioEcgBeep() {
    storeSnapshot = {
      ...storeSnapshot,
      audioEcgBeep: !storeSnapshot.audioEcgBeep,
    };
    const nextPrefs: PersistedAudioPrefs = {
      soundEnabled: storeSnapshot.soundEnabled,
      soundVolume: storeSnapshot.soundVolume,
      audioHeartbeat: storeSnapshot.audioHeartbeat,
      audioBreathing: storeSnapshot.audioBreathing,
      audioEcgBeep: storeSnapshot.audioEcgBeep,
    };
    savePersistedState(nextPrefs);
    syncAudioEngineFromPrefs(nextPrefs);
    emitChange();
  },

  setGraphicsQuality(graphicsQuality: GraphicsQuality) {
    savePersistedState({ quality: graphicsQuality });
    if (storeSnapshot.graphicsQuality === graphicsQuality) return;
    storeSnapshot = {
      ...storeSnapshot,
      graphicsQuality,
    };
    emitChange();
  },

  setSelectedAnatomyId(selectedAnatomyId: string | null) {
    if (storeSnapshot.selectedAnatomyId === selectedAnatomyId) return;
    storeSnapshot = {
      ...storeSnapshot,
      selectedAnatomyId,
    };
    emitChange();
  },

  setZoomLevel(val: number) {
    const nextZoomLevel = clampZoomLevel(val);
    const nextZoomScale = deriveZoomScale(nextZoomLevel);
    if (
      storeSnapshot.zoomLevel === nextZoomLevel &&
      storeSnapshot.zoomScale === nextZoomScale
    ) {
      return;
    }
    storeSnapshot = {
      ...storeSnapshot,
      zoomLevel: nextZoomLevel,
      zoomScale: nextZoomScale,
    };
    emitChange();
  },

  toggleHeartCutaway() {
    storeSnapshot = {
      ...storeSnapshot,
      heartCutaway: !storeSnapshot.heartCutaway,
    };
    emitChange();
  },

  setScenarioModalOpen(open: boolean) {
    if (storeSnapshot.isScenarioModalOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isScenarioModalOpen: open,
    };
    emitChange();
  },

  startScenario(id: string) {
    savePersistedState({ experienceMode: 'lab' });
    storeSnapshot = {
      ...storeSnapshot,
      ...CLOSED_OVERLAYS,
      isZenMode: false,
      experienceMode: 'lab',
      activeScenarioId: id,
      scenarioStatus: 'active',
      isScenarioModalOpen: false,
    };
    emitChange();
  },

  setScenarioStatus(status: ScenarioStatus) {
    if (storeSnapshot.scenarioStatus === status) return;
    const prevStatus = storeSnapshot.scenarioStatus;
    storeSnapshot = {
      ...storeSnapshot,
      ...(status === 'failed' || status === 'won' ? { isZenMode: false } : {}),
      scenarioStatus: status,
    };
    if (status === 'won' && prevStatus !== 'won') {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  markScenarioCompleted(id: string) {
    if (storeSnapshot.completedScenarios.includes(id)) return;
    const nextCompleted = [...storeSnapshot.completedScenarios, id];
    storeSnapshot = {
      ...storeSnapshot,
      completedScenarios: nextCompleted,
    };
    savePersistedState({ completedScenarios: nextCompleted });
    emitChange();
  },

  exitScenario() {
    if (
      storeSnapshot.activeScenarioId === null &&
      storeSnapshot.scenarioStatus === 'idle'
    ) {
      return;
    }
    storeSnapshot = {
      ...storeSnapshot,
      activeScenarioId: null,
      scenarioStatus: 'idle',
    };
    emitChange();
  },

  setAtlasModalOpen(open: boolean) {
    if (storeSnapshot.isAtlasModalOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isAtlasModalOpen: open,
    };
    emitChange();
  },

  requestCameraFocus(
    anatomyId: string,
    systemId: SystemId,
    targetScale: 'macro' | 'meso' | 'micro',
  ) {
    cameraFocusNonceCounter += 1;
    storeSnapshot = {
      ...storeSnapshot,
      cameraFocusRequest: {
        anatomyId,
        systemId,
        targetScale,
        nonce: cameraFocusNonceCounter,
      },
    };
    emitChange();
  },

  clearCameraFocusRequest() {
    if (storeSnapshot.cameraFocusRequest === null) return;
    storeSnapshot = {
      ...storeSnapshot,
      cameraFocusRequest: null,
    };
    emitChange();
  },

  startOnboarding() {
    storeSnapshot = {
      ...storeSnapshot,
      ...CLOSED_OVERLAYS,
      isZenMode: false,
      isOnboardingOpen: true,
      onboardingStep: 0,
    };
    emitChange();
  },

  setOnboardingStep(step: OnboardingStep) {
    if (storeSnapshot.onboardingStep === step) return;
    storeSnapshot = {
      ...storeSnapshot,
      onboardingStep: step,
    };
    emitChange();
  },

  completeOnboarding() {
    savePersistedState({ hasCompletedOnboarding: true });
    storeSnapshot = {
      ...storeSnapshot,
      hasCompletedOnboarding: true,
      isOnboardingOpen: false,
      onboardingStep: 0,
    };
    emitChange();
  },

  skipOnboarding() {
    savePersistedState({ hasCompletedOnboarding: true });
    storeSnapshot = {
      ...storeSnapshot,
      hasCompletedOnboarding: true,
      isOnboardingOpen: false,
      onboardingStep: 0,
    };
    emitChange();
  },

  resetSavedProgress() {
    clearPersistedProgress();
    lastAwardedRunKey = null;
    lastRecordedProgressRunKey = null;
    storeSnapshot = {
      ...storeSnapshot,
      completedScenarios: [],
      hasCompletedOnboarding: false,
      isOnboardingOpen: false,
      onboardingStep: 0,
      bioPoints: 0,
      lastEarnedBioPoints: 0,
      skillLevels: createDefaultSkillLevels(),
      traineeProfile: createDefaultTraineeProfile(),
      lastEarnedXp: 0,
      justLeveledUp: false,
    };
    emitChange();
  },

  setFpsCap(fpsCap: 60 | 30) {
    const normalized: FpsCap = fpsCap === 30 ? 30 : 60;
    savePersistedState({ fpsCap: normalized });
    if (storeSnapshot.fpsCap === normalized) return;
    storeSnapshot = {
      ...storeSnapshot,
      fpsCap: normalized,
    };
    emitChange();
  },

  setAutoOptimizeMobile(autoOptimizeMobile: boolean) {
    savePersistedState({ autoOptimizeMobile });
    if (storeSnapshot.autoOptimizeMobile === autoOptimizeMobile) return;
    storeSnapshot = {
      ...storeSnapshot,
      autoOptimizeMobile,
    };
    emitChange();
  },

  setShowPerformanceStats(showPerformanceStats: boolean) {
    savePersistedState({ showPerformanceStats });
    if (storeSnapshot.showPerformanceStats === showPerformanceStats) return;
    storeSnapshot = {
      ...storeSnapshot,
      showPerformanceStats,
    };
    emitChange();
  },

  setLayerManagerOpen(open: boolean) {
    if (storeSnapshot.isLayerManagerOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isLayerManagerOpen: open,
    };
    emitChange();
  },

  setInterventionBarOpen(open: boolean) {
    if (storeSnapshot.isInterventionBarOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isInterventionBarOpen: open,
    };
    emitChange();
  },

  setDominoPanelOpen(open: boolean) {
    if (storeSnapshot.isDominoPanelOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isDominoPanelOpen: open,
    };
    emitChange();
  },

  setSettingsModalOpen(open: boolean) {
    if (storeSnapshot.isSettingsModalOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isSettingsModalOpen: open,
    };
    emitChange();
  },

  setMenuDrawerOpen(open: boolean) {
    if (storeSnapshot.isMenuDrawerOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isMenuDrawerOpen: open,
    };
    emitChange();
  },

  setEmergencyModalOpen(open: boolean) {
    if (storeSnapshot.isEmergencyModalOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isEmergencyModalOpen: open,
    };
    emitChange();
  },

  setEmergencyCampaignOpen(open: boolean) {
    if (storeSnapshot.isEmergencyCampaignOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isEmergencyCampaignOpen: open,
    };
    if (open) {
      bioAudioEngine.unlock();
    }
    emitChange();
  },

  startEmergencyCampaignStage(stageIndex: number) {
    const nextCampaign = startCampaignStage(
      storeSnapshot.emergencyCampaign,
      stageIndex,
    );
    if (nextCampaign === storeSnapshot.emergencyCampaign) return;
    storeSnapshot = {
      ...storeSnapshot,
      emergencyCampaign: nextCampaign,
    };
    bioAudioEngine.unlock();
    emitChange();
  },

  submitEmergencyCampaignAction(action: EmergencyActionId) {
    const prevCampaign = storeSnapshot.emergencyCampaign;
    const prevFeedback = prevCampaign.activeMission?.feedback ?? null;
    const prevMistakes = prevCampaign.activeMission?.mistakes ?? 0;
    const nextCampaign = applyCampaignStageAction(prevCampaign, action);
    if (nextCampaign === prevCampaign) return;

    storeSnapshot = {
      ...storeSnapshot,
      emergencyCampaign: nextCampaign,
    };

    if (storeSnapshot.soundEnabled) {
      if (
        nextCampaign.view === 'stage_result' &&
        nextCampaign.lastStageResult?.outcome === 'success'
      ) {
        bioAudioEngine.playSuccessCue();
      } else if (
        nextCampaign.activeMission &&
        nextCampaign.activeMission.mistakes > prevMistakes
      ) {
        bioAudioEngine.playUiTone(210, 'triangle', 0.14, 0.16);
      } else if (
        nextCampaign.activeMission &&
        nextCampaign.activeMission.feedback === 'correct' &&
        prevFeedback !== 'correct'
      ) {
        bioAudioEngine.playUiTone(620, 'sine', 0.1, 0.11);
      } else if (
        nextCampaign.activeMission &&
        nextCampaign.activeMission.feedback === 'correct'
      ) {
        bioAudioEngine.playUiTone(660, 'sine', 0.1, 0.11);
      }
    }
    emitChange();
  },

  tickEmergencyCampaign(deltaSeconds: number) {
    const prevCampaign = storeSnapshot.emergencyCampaign;
    const nextCampaign = tickCampaignStage(prevCampaign, deltaSeconds);
    if (nextCampaign === prevCampaign) return;
    storeSnapshot = {
      ...storeSnapshot,
      emergencyCampaign: nextCampaign,
    };
    emitChange();
  },

  returnToEmergencyCampaignHub() {
    const prevCampaign = storeSnapshot.emergencyCampaign;
    if (
      prevCampaign.view === 'hub' &&
      prevCampaign.activeMission === null &&
      prevCampaign.lastStageResult === null
    ) {
      return;
    }
    storeSnapshot = {
      ...storeSnapshot,
      emergencyCampaign: {
        ...prevCampaign,
        view: 'hub',
        activeMission: null,
        lastStageResult: null,
      },
    };
    emitChange();
  },

  openEmergencyCampaignComplete() {
    const summary = computeEmergencyCampaignSummary(
      storeSnapshot.emergencyCampaign,
    );
    if (!summary.isComplete) return;
    storeSnapshot = {
      ...storeSnapshot,
      emergencyCampaign: {
        ...storeSnapshot.emergencyCampaign,
        view: 'campaign_complete',
        activeMission: null,
      },
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetEmergencyCampaign() {
    storeSnapshot = {
      ...storeSnapshot,
      emergencyCampaign: createInitialEmergencyCampaignState(),
    };
    emitChange();
  },

  setClinicalDiagnosticsOpen(open: boolean) {
    if (storeSnapshot.isClinicalDiagnosticsOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalDiagnosticsOpen: open,
    };
    if (open) {
      bioAudioEngine.unlock();
    }
    emitChange();
  },

  openClinicalDiagnosticCase(caseId: DiagnosticCaseId) {
    const nextDiagnostics = openDiagnosticCase(
      storeSnapshot.clinicalDiagnostics,
      caseId,
    );
    if (nextDiagnostics === storeSnapshot.clinicalDiagnostics) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalDiagnostics: nextDiagnostics,
    };
    bioAudioEngine.unlock();
    emitChange();
  },

  orderClinicalDiagnosticTest(testId: string) {
    const prev = storeSnapshot.clinicalDiagnostics;
    const next = orderDiagnosticTest(prev, testId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalDiagnostics: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(540, 'sine', 0.08, 0.09);
    }
    emitChange();
  },

  submitClinicalDifferential(optionId: string) {
    const prev = storeSnapshot.clinicalDiagnostics;
    const next = submitDifferentialDiagnosis(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalDiagnostics: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(680, 'sine', 0.12, 0.12);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(220, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalTreatment(optionId: string) {
    const prev = storeSnapshot.clinicalDiagnostics;
    const next = submitTreatmentPlan(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalDiagnostics: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(210, 'triangle', 0.15, 0.15);
      }
    }
    emitChange();
  },

  tickClinicalDiagnostics(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalDiagnostics;
    const next = tickDiagnosticCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalDiagnostics: next,
    };
    emitChange();
  },

  returnToClinicalDiagnosticsHub() {
    const prev = storeSnapshot.clinicalDiagnostics;
    const next = returnToDiagnosticsHub(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalDiagnostics: next,
    };
    emitChange();
  },

  openClinicalDiagnosticsComplete() {
    const summary = computeClinicalDiagnosticsSummary(
      storeSnapshot.clinicalDiagnostics,
    );
    if (!summary.isComplete) return;
    const next = openDiagnosticsCompleteView(storeSnapshot.clinicalDiagnostics);
    storeSnapshot = {
      ...storeSnapshot,
      clinicalDiagnostics: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalDiagnostics() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalDiagnostics: createInitialClinicalDiagnosticsState(),
    };
    emitChange();
  },

  setClinicalPharmacologyOpen(open: boolean) {
    if (storeSnapshot.isClinicalPharmacologyOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalPharmacologyOpen: open,
    };
    if (open) {
      bioAudioEngine.unlock();
    }
    emitChange();
  },

  openClinicalPharmacologyCase(caseId: PharmacologyCaseId) {
    const next = openPharmacologyCase(
      storeSnapshot.clinicalPharmacology,
      caseId,
    );
    if (next === storeSnapshot.clinicalPharmacology) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPharmacology: next,
    };
    bioAudioEngine.unlock();
    emitChange();
  },

  submitClinicalPharmacologyAudit(optionId: string) {
    const prev = storeSnapshot.clinicalPharmacology;
    const next = submitPharmacologyAudit(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPharmacology: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(640, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(220, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalPharmacologyMechanism(optionId: string) {
    const prev = storeSnapshot.clinicalPharmacology;
    const next = submitPharmacologyMechanism(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPharmacology: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(700, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalPharmacologyDose(dose: number) {
    const prev = storeSnapshot.clinicalPharmacology;
    const next = setPharmacologyDose(prev, dose);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPharmacology: next,
    };
    emitChange();
  },

  selectClinicalPharmacologyMonitoring(optionId: string) {
    const prev = storeSnapshot.clinicalPharmacology;
    const next = selectPharmacologyMonitoring(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPharmacology: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(520, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalPharmacologyPrescription() {
    const prev = storeSnapshot.clinicalPharmacology;
    const next = submitPharmacologyPrescription(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPharmacology: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(460, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalPharmacology(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalPharmacology;
    const next = tickPharmacologyCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPharmacology: next,
    };
    emitChange();
  },

  returnToClinicalPharmacologyHub() {
    const prev = storeSnapshot.clinicalPharmacology;
    const next = returnToPharmacologyHub(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPharmacology: next,
    };
    emitChange();
  },

  openClinicalPharmacologyComplete() {
    const summary = computeClinicalPharmacologySummary(
      storeSnapshot.clinicalPharmacology,
    );
    if (!summary.isComplete) return;
    const next = openPharmacologyCompleteView(
      storeSnapshot.clinicalPharmacology,
    );
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPharmacology: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalPharmacology() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPharmacology: createInitialClinicalPharmacologyState(),
    };
    emitChange();
  },

  setClinicalIcuAbgOpen(open: boolean) {
    if (storeSnapshot.isClinicalIcuAbgOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalIcuAbgOpen: open,
    };
    if (open) {
      bioAudioEngine.unlock();
    }
    emitChange();
  },

  openClinicalIcuAbgCase(caseId: IcuAbgCaseId) {
    const next = openIcuAbgCase(storeSnapshot.clinicalIcuAbg, caseId);
    if (next === storeSnapshot.clinicalIcuAbg) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalIcuAbg: next,
    };
    bioAudioEngine.unlock();
    emitChange();
  },

  submitClinicalIcuAbgInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalIcuAbg;
    const next = submitIcuAbgInterpretation(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalIcuAbg: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(650, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(220, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalIcuAbgStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalIcuAbg;
    const next = submitIcuAbgStrategy(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalIcuAbg: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(710, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalIcuAbgRr(rr: number) {
    const prev = storeSnapshot.clinicalIcuAbg;
    const next = setIcuAbgRr(prev, rr);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalIcuAbg: next,
    };
    emitChange();
  },

  setClinicalIcuAbgSecondary(val: number) {
    const prev = storeSnapshot.clinicalIcuAbg;
    const next = setIcuAbgSecondary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalIcuAbg: next,
    };
    emitChange();
  },

  selectClinicalIcuAbgReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalIcuAbg;
    const next = selectIcuAbgReassessment(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalIcuAbg: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(530, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalIcuAbgStabilization() {
    const prev = storeSnapshot.clinicalIcuAbg;
    const next = submitIcuAbgStabilization(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalIcuAbg: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(460, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalIcuAbg(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalIcuAbg;
    const next = tickIcuAbgCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalIcuAbg: next,
    };
    emitChange();
  },

  returnToClinicalIcuAbgHub() {
    const prev = storeSnapshot.clinicalIcuAbg;
    const next = returnToIcuAbgHub(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalIcuAbg: next,
    };
    emitChange();
  },

  openClinicalIcuAbgComplete() {
    const summary = computeClinicalIcuAbgSummary(storeSnapshot.clinicalIcuAbg);
    if (!summary.isComplete) return;
    const next = openIcuAbgCompleteView(storeSnapshot.clinicalIcuAbg);
    storeSnapshot = {
      ...storeSnapshot,
      clinicalIcuAbg: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalIcuAbg() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalIcuAbg: createInitialClinicalIcuAbgState(),
    };
    emitChange();
  },

  setClinicalCardiologyEcgOpen(open: boolean) {
    if (storeSnapshot.isClinicalCardiologyEcgOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalCardiologyEcgOpen: open,
    };
    if (open) {
      bioAudioEngine.unlock();
    }
    emitChange();
  },

  openClinicalCardiologyEcgCase(caseId: CardiologyEcgCaseId) {
    const next = openCardiologyEcgCase(
      storeSnapshot.clinicalCardiologyEcg,
      caseId,
    );
    if (next === storeSnapshot.clinicalCardiologyEcg) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalCardiologyEcg: next,
    };
    bioAudioEngine.unlock();
    emitChange();
  },

  submitClinicalCardiologyEcgInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalCardiologyEcg;
    const next = submitCardiologyEcgInterpretation(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalCardiologyEcg: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(660, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalCardiologyEcgStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalCardiologyEcg;
    const next = submitCardiologyEcgStrategy(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalCardiologyEcg: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(720, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(210, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalCardiologyEcgPrimary(val: number) {
    const prev = storeSnapshot.clinicalCardiologyEcg;
    const next = setCardiologyEcgPrimary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalCardiologyEcg: next,
    };
    emitChange();
  },

  setClinicalCardiologyEcgSecondary(val: number) {
    const prev = storeSnapshot.clinicalCardiologyEcg;
    const next = setCardiologyEcgSecondary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalCardiologyEcg: next,
    };
    emitChange();
  },

  selectClinicalCardiologyEcgReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalCardiologyEcg;
    const next = selectCardiologyEcgReassessment(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalCardiologyEcg: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(540, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalCardiologyEcgStabilization() {
    const prev = storeSnapshot.clinicalCardiologyEcg;
    const next = submitCardiologyEcgStabilization(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalCardiologyEcg: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(465, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalCardiologyEcg(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalCardiologyEcg;
    const next = tickCardiologyEcgCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalCardiologyEcg: next,
    };
    emitChange();
  },

  returnToClinicalCardiologyEcgHub() {
    const prev = storeSnapshot.clinicalCardiologyEcg;
    const next = returnToCardiologyEcgHub(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalCardiologyEcg: next,
    };
    emitChange();
  },

  openClinicalCardiologyEcgComplete() {
    const summary = computeClinicalCardiologyEcgSummary(
      storeSnapshot.clinicalCardiologyEcg,
    );
    if (!summary.isComplete) return;
    const next = openCardiologyEcgCompleteView(
      storeSnapshot.clinicalCardiologyEcg,
    );
    storeSnapshot = {
      ...storeSnapshot,
      clinicalCardiologyEcg: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalCardiologyEcg() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalCardiologyEcg: createInitialClinicalCardiologyEcgState(),
    };
    emitChange();
  },

  setClinicalNeuroIcuOpen(open: boolean) {
    if (storeSnapshot.isClinicalNeuroIcuOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalNeuroIcuOpen: open,
    };
    if (open) {
      bioAudioEngine.unlock();
    }
    emitChange();
  },

  openClinicalNeuroIcuCase(caseId: NeuroIcuCaseId) {
    const next = openNeuroIcuCase(storeSnapshot.clinicalNeuroIcu, caseId);
    if (next === storeSnapshot.clinicalNeuroIcu) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNeuroIcu: next,
    };
    bioAudioEngine.unlock();
    emitChange();
  },

  submitClinicalNeuroIcuInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalNeuroIcu;
    const next = submitNeuroIcuInterpretation(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNeuroIcu: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(660, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalNeuroIcuStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalNeuroIcu;
    const next = submitNeuroIcuStrategy(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNeuroIcu: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(720, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(210, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalNeuroIcuPrimary(val: number) {
    const prev = storeSnapshot.clinicalNeuroIcu;
    const next = setNeuroIcuPrimary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNeuroIcu: next,
    };
    emitChange();
  },

  setClinicalNeuroIcuSecondary(val: number) {
    const prev = storeSnapshot.clinicalNeuroIcu;
    const next = setNeuroIcuSecondary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNeuroIcu: next,
    };
    emitChange();
  },

  selectClinicalNeuroIcuReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalNeuroIcu;
    const next = selectNeuroIcuReassessment(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNeuroIcu: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(540, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalNeuroIcuStabilization() {
    const prev = storeSnapshot.clinicalNeuroIcu;
    const next = submitNeuroIcuStabilization(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNeuroIcu: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(465, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalNeuroIcu(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalNeuroIcu;
    const next = tickNeuroIcuCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNeuroIcu: next,
    };
    emitChange();
  },

  returnToClinicalNeuroIcuHub() {
    const prev = storeSnapshot.clinicalNeuroIcu;
    const next = returnToNeuroIcuHub(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNeuroIcu: next,
    };
    emitChange();
  },

  openClinicalNeuroIcuComplete() {
    const summary = computeClinicalNeuroIcuSummary(
      storeSnapshot.clinicalNeuroIcu,
    );
    if (!summary.isComplete) return;
    const next = openNeuroIcuCompleteView(storeSnapshot.clinicalNeuroIcu);
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNeuroIcu: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalNeuroIcu() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNeuroIcu: createInitialClinicalNeuroIcuState(),
    };
    emitChange();
  },

  setClinicalNephrologyOpen(open: boolean) {
    if (storeSnapshot.isClinicalNephrologyOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalNephrologyOpen: open,
    };
    if (open) {
      bioAudioEngine.unlock();
    }
    emitChange();
  },

  openClinicalNephrologyCase(caseId: NephrologyCaseId) {
    const next = openNephrologyCase(storeSnapshot.clinicalNephrology, caseId);
    if (next === storeSnapshot.clinicalNephrology) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNephrology: next,
    };
    bioAudioEngine.unlock();
    emitChange();
  },

  submitClinicalNephrologyInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalNephrology;
    const next = submitNephrologyInterpretation(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNephrology: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(660, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalNephrologyStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalNephrology;
    const next = submitNephrologyStrategy(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNephrology: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(720, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(210, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalNephrologyPrimary(val: number) {
    const prev = storeSnapshot.clinicalNephrology;
    const next = setNephrologyPrimary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNephrology: next,
    };
    emitChange();
  },

  setClinicalNephrologySecondary(val: number) {
    const prev = storeSnapshot.clinicalNephrology;
    const next = setNephrologySecondary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNephrology: next,
    };
    emitChange();
  },

  selectClinicalNephrologyReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalNephrology;
    const next = selectNephrologyReassessment(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNephrology: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(540, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalNephrologyStabilization() {
    const prev = storeSnapshot.clinicalNephrology;
    const next = submitNephrologyStabilization(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNephrology: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(465, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalNephrology(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalNephrology;
    const next = tickNephrologyCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNephrology: next,
    };
    emitChange();
  },

  returnToClinicalNephrologyHub() {
    const prev = storeSnapshot.clinicalNephrology;
    const next = returnToNephrologyHub(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNephrology: next,
    };
    emitChange();
  },

  openClinicalNephrologyComplete() {
    const summary = computeClinicalNephrologySummary(
      storeSnapshot.clinicalNephrology,
    );
    if (!summary.isComplete) return;
    const next = openNephrologyCompleteView(storeSnapshot.clinicalNephrology);
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNephrology: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalNephrology() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNephrology: createInitialClinicalNephrologyState(),
    };
    emitChange();
  },

  setClinicalEndocrinologyOpen(open: boolean) {
    if (storeSnapshot.isClinicalEndocrinologyOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalEndocrinologyOpen: open,
    };
    if (open) {
      bioAudioEngine.unlock();
    }
    emitChange();
  },

  openClinicalEndocrinologyCase(caseId: EndocrinologyCaseId) {
    const next = openEndocrinologyCase(
      storeSnapshot.clinicalEndocrinology,
      caseId,
    );
    if (next === storeSnapshot.clinicalEndocrinology) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalEndocrinology: next,
    };
    bioAudioEngine.unlock();
    emitChange();
  },

  submitClinicalEndocrinologyInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalEndocrinology;
    const next = submitEndocrinologyInterpretation(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalEndocrinology: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(660, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalEndocrinologyStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalEndocrinology;
    const next = submitEndocrinologyStrategy(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalEndocrinology: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(720, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(210, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalEndocrinologyPrimary(val: number) {
    const prev = storeSnapshot.clinicalEndocrinology;
    const next = setEndocrinologyPrimary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalEndocrinology: next,
    };
    emitChange();
  },

  setClinicalEndocrinologySecondary(val: number) {
    const prev = storeSnapshot.clinicalEndocrinology;
    const next = setEndocrinologySecondary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalEndocrinology: next,
    };
    emitChange();
  },

  selectClinicalEndocrinologyReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalEndocrinology;
    const next = selectEndocrinologyReassessment(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalEndocrinology: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(540, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalEndocrinologyStabilization() {
    const prev = storeSnapshot.clinicalEndocrinology;
    const next = submitEndocrinologyStabilization(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalEndocrinology: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(465, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalEndocrinology(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalEndocrinology;
    const next = tickEndocrinologyCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalEndocrinology: next,
    };
    emitChange();
  },

  returnToClinicalEndocrinologyHub() {
    const prev = storeSnapshot.clinicalEndocrinology;
    const next = returnToEndocrinologyHub(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalEndocrinology: next,
    };
    emitChange();
  },

  openClinicalEndocrinologyComplete() {
    const summary = computeClinicalEndocrinologySummary(
      storeSnapshot.clinicalEndocrinology,
    );
    if (!summary.isComplete) return;
    const next = openEndocrinologyCompleteView(
      storeSnapshot.clinicalEndocrinology,
    );
    storeSnapshot = {
      ...storeSnapshot,
      clinicalEndocrinology: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalEndocrinology() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalEndocrinology: createInitialClinicalEndocrinologyState(),
    };
    emitChange();
  },

  setClinicalHepatologyGiOpen(open: boolean) {
    if (storeSnapshot.isClinicalHepatologyGiOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalHepatologyGiOpen: open,
    };
    if (open) {
      bioAudioEngine.unlock();
    }
    emitChange();
  },

  openClinicalHepatologyGiCase(caseId: HepatologyGiCaseId) {
    const next = openHepatologyGiCase(
      storeSnapshot.clinicalHepatologyGi,
      caseId,
    );
    if (next === storeSnapshot.clinicalHepatologyGi) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalHepatologyGi: next,
    };
    bioAudioEngine.unlock();
    emitChange();
  },

  submitClinicalHepatologyGiInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalHepatologyGi;
    const next = submitHepatologyGiInterpretation(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalHepatologyGi: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(660, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalHepatologyGiStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalHepatologyGi;
    const next = submitHepatologyGiStrategy(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalHepatologyGi: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(720, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(210, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalHepatologyGiPrimary(val: number) {
    const prev = storeSnapshot.clinicalHepatologyGi;
    const next = setHepatologyGiPrimary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalHepatologyGi: next,
    };
    emitChange();
  },

  setClinicalHepatologyGiSecondary(val: number) {
    const prev = storeSnapshot.clinicalHepatologyGi;
    const next = setHepatologyGiSecondary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalHepatologyGi: next,
    };
    emitChange();
  },

  selectClinicalHepatologyGiReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalHepatologyGi;
    const next = selectHepatologyGiReassessment(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalHepatologyGi: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(540, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalHepatologyGiStabilization() {
    const prev = storeSnapshot.clinicalHepatologyGi;
    const next = submitHepatologyGiStabilization(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalHepatologyGi: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(465, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalHepatologyGi(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalHepatologyGi;
    const next = tickHepatologyGiCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalHepatologyGi: next,
    };
    emitChange();
  },

  returnToClinicalHepatologyGiHub() {
    const prev = storeSnapshot.clinicalHepatologyGi;
    const next = returnToHepatologyGiHub(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalHepatologyGi: next,
    };
    emitChange();
  },

  openClinicalHepatologyGiComplete() {
    const summary = computeClinicalHepatologyGiSummary(
      storeSnapshot.clinicalHepatologyGi,
    );
    if (!summary.isComplete) return;
    const next = openHepatologyGiCompleteView(
      storeSnapshot.clinicalHepatologyGi,
    );
    storeSnapshot = {
      ...storeSnapshot,
      clinicalHepatologyGi: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalHepatologyGi() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalHepatologyGi: createInitialClinicalHepatologyGiState(),
    };
    emitChange();
  },

  setClinicalHematologyImmOpen(open: boolean) {
    if (storeSnapshot.isClinicalHematologyImmOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalHematologyImmOpen: open,
    };
    if (open) {
      bioAudioEngine.unlock();
    }
    emitChange();
  },

  openClinicalHematologyImmCase(caseId: HematologyImmCaseId) {
    const next = openHematologyImmCase(
      storeSnapshot.clinicalHematologyImm,
      caseId,
    );
    if (next === storeSnapshot.clinicalHematologyImm) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalHematologyImm: next,
    };
    bioAudioEngine.unlock();
    emitChange();
  },

  submitClinicalHematologyImmInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalHematologyImm;
    const next = submitHematologyImmInterpretation(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalHematologyImm: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(660, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalHematologyImmStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalHematologyImm;
    const next = submitHematologyImmStrategy(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalHematologyImm: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(720, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(210, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalHematologyImmPrimary(val: number) {
    const prev = storeSnapshot.clinicalHematologyImm;
    const next = setHematologyImmPrimary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalHematologyImm: next,
    };
    emitChange();
  },

  setClinicalHematologyImmSecondary(val: number) {
    const prev = storeSnapshot.clinicalHematologyImm;
    const next = setHematologyImmSecondary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalHematologyImm: next,
    };
    emitChange();
  },

  selectClinicalHematologyImmReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalHematologyImm;
    const next = selectHematologyImmReassessment(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalHematologyImm: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(540, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalHematologyImmStabilization() {
    const prev = storeSnapshot.clinicalHematologyImm;
    const next = submitHematologyImmStabilization(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalHematologyImm: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(465, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalHematologyImm(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalHematologyImm;
    const next = tickHematologyImmCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalHematologyImm: next,
    };
    emitChange();
  },

  returnToClinicalHematologyImmHub() {
    const prev = storeSnapshot.clinicalHematologyImm;
    const next = returnToHematologyImmHub(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalHematologyImm: next,
    };
    emitChange();
  },

  openClinicalHematologyImmComplete() {
    const summary = computeClinicalHematologyImmSummary(
      storeSnapshot.clinicalHematologyImm,
    );
    if (!summary.isComplete) return;
    const next = openHematologyImmCompleteView(
      storeSnapshot.clinicalHematologyImm,
    );
    storeSnapshot = {
      ...storeSnapshot,
      clinicalHematologyImm: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalHematologyImm() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalHematologyImm: createInitialClinicalHematologyImmState(),
    };
    emitChange();
  },

  setClinicalToxicologyOpen(open: boolean) {
    if (storeSnapshot.isClinicalToxicologyOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalToxicologyOpen: open,
    };
    if (open) {
      bioAudioEngine.unlock();
    }
    emitChange();
  },

  openClinicalToxicologyCase(caseId: ToxicologyCaseId) {
    const next = openToxicologyCase(
      storeSnapshot.clinicalToxicology,
      caseId,
    );
    if (next === storeSnapshot.clinicalToxicology) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalToxicology: next,
    };
    bioAudioEngine.unlock();
    emitChange();
  },

  submitClinicalToxicologyInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalToxicology;
    const next = submitToxicologyInterpretation(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalToxicology: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(660, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalToxicologyStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalToxicology;
    const next = submitToxicologyStrategy(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalToxicology: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(720, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(210, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalToxicologyPrimary(val: number) {
    const prev = storeSnapshot.clinicalToxicology;
    const next = setToxicologyPrimary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalToxicology: next,
    };
    emitChange();
  },

  setClinicalToxicologySecondary(val: number) {
    const prev = storeSnapshot.clinicalToxicology;
    const next = setToxicologySecondary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalToxicology: next,
    };
    emitChange();
  },

  selectClinicalToxicologyReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalToxicology;
    const next = selectToxicologyReassessment(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalToxicology: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(540, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalToxicologyStabilization() {
    const prev = storeSnapshot.clinicalToxicology;
    const next = submitToxicologyStabilization(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalToxicology: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(465, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalToxicology(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalToxicology;
    const next = tickToxicologyCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalToxicology: next,
    };
    emitChange();
  },

  returnToClinicalToxicologyHub() {
    const prev = storeSnapshot.clinicalToxicology;
    const next = returnToToxicologyHub(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalToxicology: next,
    };
    emitChange();
  },

  openClinicalToxicologyComplete() {
    const summary = computeClinicalToxicologySummary(
      storeSnapshot.clinicalToxicology,
    );
    if (!summary.isComplete) return;
    const next = openToxicologyCompleteView(
      storeSnapshot.clinicalToxicology,
    );
    storeSnapshot = {
      ...storeSnapshot,
      clinicalToxicology: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalToxicology() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalToxicology: createInitialClinicalToxicologyState(),
    };
    emitChange();
  },

  setClinicalInfectiousSepsisOpen(open: boolean) {
    if (storeSnapshot.isClinicalInfectiousSepsisOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalInfectiousSepsisOpen: open,
    };
    if (open) {
      bioAudioEngine.unlock();
    }
    emitChange();
  },

  openClinicalInfectiousSepsisCase(caseId: InfectiousSepsisCaseId) {
    const next = openInfectiousSepsisCase(
      storeSnapshot.clinicalInfectiousSepsis,
      caseId,
    );
    if (next === storeSnapshot.clinicalInfectiousSepsis) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalInfectiousSepsis: next,
    };
    bioAudioEngine.unlock();
    emitChange();
  },

  submitClinicalInfectiousSepsisInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalInfectiousSepsis;
    const next = submitInfectiousSepsisInterpretation(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalInfectiousSepsis: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(660, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalInfectiousSepsisStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalInfectiousSepsis;
    const next = submitInfectiousSepsisStrategy(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalInfectiousSepsis: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(720, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(210, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalInfectiousSepsisPrimary(val: number) {
    const prev = storeSnapshot.clinicalInfectiousSepsis;
    const next = setInfectiousSepsisPrimary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalInfectiousSepsis: next,
    };
    emitChange();
  },

  setClinicalInfectiousSepsisSecondary(val: number) {
    const prev = storeSnapshot.clinicalInfectiousSepsis;
    const next = setInfectiousSepsisSecondary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalInfectiousSepsis: next,
    };
    emitChange();
  },

  selectClinicalInfectiousSepsisReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalInfectiousSepsis;
    const next = selectInfectiousSepsisReassessment(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalInfectiousSepsis: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(540, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalInfectiousSepsisStabilization() {
    const prev = storeSnapshot.clinicalInfectiousSepsis;
    const next = submitInfectiousSepsisStabilization(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalInfectiousSepsis: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(465, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalInfectiousSepsis(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalInfectiousSepsis;
    const next = tickInfectiousSepsisCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalInfectiousSepsis: next,
    };
    emitChange();
  },

  returnToClinicalInfectiousSepsisHub() {
    const prev = storeSnapshot.clinicalInfectiousSepsis;
    const next = returnToInfectiousSepsisHub(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalInfectiousSepsis: next,
    };
    emitChange();
  },

  openClinicalInfectiousSepsisComplete() {
    const summary = computeClinicalInfectiousSepsisSummary(
      storeSnapshot.clinicalInfectiousSepsis,
    );
    if (!summary.isComplete) return;
    const next = openInfectiousSepsisCompleteView(
      storeSnapshot.clinicalInfectiousSepsis,
    );
    storeSnapshot = {
      ...storeSnapshot,
      clinicalInfectiousSepsis: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalInfectiousSepsis() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalInfectiousSepsis: createInitialClinicalInfectiousSepsisState(),
    };
    emitChange();
  },

  setClinicalTraumaBurnsOpen(open: boolean) {
    if (storeSnapshot.isClinicalTraumaBurnsOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalTraumaBurnsOpen: open,
    };
    if (open) {
      bioAudioEngine.unlock();
    }
    emitChange();
  },

  openClinicalTraumaBurnsCase(caseId: TraumaBurnsCaseId) {
    const next = openTraumaBurnsCase(storeSnapshot.clinicalTraumaBurns, caseId);
    if (next === storeSnapshot.clinicalTraumaBurns) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalTraumaBurns: next,
    };
    bioAudioEngine.unlock();
    emitChange();
  },

  submitClinicalTraumaBurnsInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalTraumaBurns;
    const next = submitTraumaBurnsInterpretation(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalTraumaBurns: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(660, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalTraumaBurnsStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalTraumaBurns;
    const next = submitTraumaBurnsStrategy(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalTraumaBurns: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(720, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(210, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalTraumaBurnsPrimary(val: number) {
    const prev = storeSnapshot.clinicalTraumaBurns;
    const next = setTraumaBurnsPrimary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalTraumaBurns: next,
    };
    emitChange();
  },

  setClinicalTraumaBurnsSecondary(val: number) {
    const prev = storeSnapshot.clinicalTraumaBurns;
    const next = setTraumaBurnsSecondary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalTraumaBurns: next,
    };
    emitChange();
  },

  selectClinicalTraumaBurnsReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalTraumaBurns;
    const next = selectTraumaBurnsReassessment(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalTraumaBurns: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(540, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalTraumaBurnsStabilization() {
    const prev = storeSnapshot.clinicalTraumaBurns;
    const next = submitTraumaBurnsStabilization(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalTraumaBurns: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(465, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalTraumaBurns(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalTraumaBurns;
    const next = tickTraumaBurnsCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalTraumaBurns: next,
    };
    emitChange();
  },

  returnToClinicalTraumaBurnsHub() {
    const prev = storeSnapshot.clinicalTraumaBurns;
    const next = returnToTraumaBurnsHub(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalTraumaBurns: next,
    };
    emitChange();
  },

  openClinicalTraumaBurnsComplete() {
    const summary = computeClinicalTraumaBurnsSummary(
      storeSnapshot.clinicalTraumaBurns,
    );
    if (!summary.isComplete) return;
    const next = openTraumaBurnsCompleteView(storeSnapshot.clinicalTraumaBurns);
    storeSnapshot = {
      ...storeSnapshot,
      clinicalTraumaBurns: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalTraumaBurns() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalTraumaBurns: createInitialClinicalTraumaBurnsState(),
    };
    emitChange();
  },

  setClinicalObstetricsOpen(open: boolean) {
    if (storeSnapshot.isClinicalObstetricsOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalObstetricsOpen: open,
    };
    if (open) {
      bioAudioEngine.unlock();
    }
    emitChange();
  },

  openClinicalObstetricsCase(caseId: ObstetricsCaseId) {
    const next = openObstetricsCase(storeSnapshot.clinicalObstetrics, caseId);
    if (next === storeSnapshot.clinicalObstetrics) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalObstetrics: next,
    };
    bioAudioEngine.unlock();
    emitChange();
  },

  submitClinicalObstetricsInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalObstetrics;
    const next = submitObstetricsInterpretation(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalObstetrics: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(660, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalObstetricsStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalObstetrics;
    const next = submitObstetricsStrategy(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalObstetrics: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(720, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(210, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalObstetricsPrimary(val: number) {
    const prev = storeSnapshot.clinicalObstetrics;
    const next = setObstetricsPrimary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalObstetrics: next,
    };
    emitChange();
  },

  setClinicalObstetricsSecondary(val: number) {
    const prev = storeSnapshot.clinicalObstetrics;
    const next = setObstetricsSecondary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalObstetrics: next,
    };
    emitChange();
  },

  selectClinicalObstetricsReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalObstetrics;
    const next = selectObstetricsReassessment(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalObstetrics: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(540, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalObstetricsStabilization() {
    const prev = storeSnapshot.clinicalObstetrics;
    const next = submitObstetricsStabilization(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalObstetrics: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(465, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalObstetrics(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalObstetrics;
    const next = tickObstetricsCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalObstetrics: next,
    };
    emitChange();
  },

  returnToClinicalObstetricsHub() {
    const prev = storeSnapshot.clinicalObstetrics;
    const next = returnToObstetricsHub(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalObstetrics: next,
    };
    emitChange();
  },

  openClinicalObstetricsComplete() {
    const summary = computeClinicalObstetricsSummary(
      storeSnapshot.clinicalObstetrics,
    );
    if (!summary.isComplete) return;
    const next = openObstetricsCompleteView(storeSnapshot.clinicalObstetrics);
    storeSnapshot = {
      ...storeSnapshot,
      clinicalObstetrics: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalObstetrics() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalObstetrics: createInitialClinicalObstetricsState(),
    };
    emitChange();
  },

  setClinicalPediatricsNicuOpen(open: boolean) {
    if (storeSnapshot.isClinicalPediatricsNicuOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalPediatricsNicuOpen: open,
    };
    if (open) {
      bioAudioEngine.unlock();
    }
    emitChange();
  },

  openClinicalPediatricsNicuCase(caseId: PediatricsNicuCaseId) {
    const next = openPediatricsNicuCase(
      storeSnapshot.clinicalPediatricsNicu,
      caseId,
    );
    if (next === storeSnapshot.clinicalPediatricsNicu) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPediatricsNicu: next,
    };
    bioAudioEngine.unlock();
    emitChange();
  },

  submitClinicalPediatricsNicuInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalPediatricsNicu;
    const next = submitPediatricsNicuInterpretation(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPediatricsNicu: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(660, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalPediatricsNicuStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalPediatricsNicu;
    const next = submitPediatricsNicuStrategy(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPediatricsNicu: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(720, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(210, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalPediatricsNicuPrimary(val: number) {
    const prev = storeSnapshot.clinicalPediatricsNicu;
    const next = setPediatricsNicuPrimary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPediatricsNicu: next,
    };
    emitChange();
  },

  setClinicalPediatricsNicuSecondary(val: number) {
    const prev = storeSnapshot.clinicalPediatricsNicu;
    const next = setPediatricsNicuSecondary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPediatricsNicu: next,
    };
    emitChange();
  },

  selectClinicalPediatricsNicuReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalPediatricsNicu;
    const next = selectPediatricsNicuReassessment(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPediatricsNicu: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(540, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalPediatricsNicuStabilization() {
    const prev = storeSnapshot.clinicalPediatricsNicu;
    const next = submitPediatricsNicuStabilization(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPediatricsNicu: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(465, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalPediatricsNicu(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalPediatricsNicu;
    const next = tickPediatricsNicuCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPediatricsNicu: next,
    };
    emitChange();
  },

  returnToClinicalPediatricsNicuHub() {
    const prev = storeSnapshot.clinicalPediatricsNicu;
    const next = returnToPediatricsNicuHub(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPediatricsNicu: next,
    };
    emitChange();
  },

  openClinicalPediatricsNicuComplete() {
    const summary = computeClinicalPediatricsNicuSummary(
      storeSnapshot.clinicalPediatricsNicu,
    );
    if (!summary.isComplete) return;
    const next = openPediatricsNicuCompleteView(
      storeSnapshot.clinicalPediatricsNicu,
    );
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPediatricsNicu: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalPediatricsNicu() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPediatricsNicu: createInitialClinicalPediatricsNicuState(),
    };
    emitChange();
  },

  setClinicalPerioperativeAnesthesiaOpen(open: boolean) {
    if (storeSnapshot.isClinicalPerioperativeAnesthesiaOpen === open && !open) {
      return;
    }
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalPerioperativeAnesthesiaOpen: open,
    };
    if (open) {
      bioAudioEngine.unlock();
    }
    emitChange();
  },

  openClinicalPerioperativeAnesthesiaCase(caseId: PerioperativeAnesthesiaCaseId) {
    const next = openPerioperativeAnesthesiaCase(
      storeSnapshot.clinicalPerioperativeAnesthesia,
      caseId,
    );
    if (next === storeSnapshot.clinicalPerioperativeAnesthesia) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPerioperativeAnesthesia: next,
    };
    bioAudioEngine.unlock();
    emitChange();
  },

  submitClinicalPerioperativeAnesthesiaInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalPerioperativeAnesthesia;
    const next = submitPerioperativeAnesthesiaInterpretation(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPerioperativeAnesthesia: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(660, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalPerioperativeAnesthesiaStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalPerioperativeAnesthesia;
    const next = submitPerioperativeAnesthesiaStrategy(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPerioperativeAnesthesia: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(720, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(210, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalPerioperativeAnesthesiaPrimary(val: number) {
    const prev = storeSnapshot.clinicalPerioperativeAnesthesia;
    const next = setPerioperativeAnesthesiaPrimary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPerioperativeAnesthesia: next,
    };
    emitChange();
  },

  setClinicalPerioperativeAnesthesiaSecondary(val: number) {
    const prev = storeSnapshot.clinicalPerioperativeAnesthesia;
    const next = setPerioperativeAnesthesiaSecondary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPerioperativeAnesthesia: next,
    };
    emitChange();
  },

  selectClinicalPerioperativeAnesthesiaReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalPerioperativeAnesthesia;
    const next = selectPerioperativeAnesthesiaReassessment(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPerioperativeAnesthesia: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(540, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalPerioperativeAnesthesiaStabilization() {
    const prev = storeSnapshot.clinicalPerioperativeAnesthesia;
    const next = submitPerioperativeAnesthesiaStabilization(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPerioperativeAnesthesia: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(465, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalPerioperativeAnesthesia(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalPerioperativeAnesthesia;
    const next = tickPerioperativeAnesthesiaCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPerioperativeAnesthesia: next,
    };
    emitChange();
  },

  returnToClinicalPerioperativeAnesthesiaHub() {
    const prev = storeSnapshot.clinicalPerioperativeAnesthesia;
    const next = returnToPerioperativeAnesthesiaHub(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPerioperativeAnesthesia: next,
    };
    emitChange();
  },

  openClinicalPerioperativeAnesthesiaComplete() {
    const summary = computeClinicalPerioperativeAnesthesiaSummary(
      storeSnapshot.clinicalPerioperativeAnesthesia,
    );
    if (!summary.isComplete) return;
    const next = openPerioperativeAnesthesiaCompleteView(
      storeSnapshot.clinicalPerioperativeAnesthesia,
    );
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPerioperativeAnesthesia: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalPerioperativeAnesthesia() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPerioperativeAnesthesia:
        createInitialClinicalPerioperativeAnesthesiaState(),
    };
    emitChange();
  },

  // Phase 96: Chapter 10 Clinical Oncology, Tumor Emergencies & Immunotherapy Critical Care Lab actions
  setClinicalOncologyEmergenciesOpen(open: boolean) {
    if (storeSnapshot.isClinicalOncologyEmergenciesOpen === open && !open) {
      return;
    }
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalOncologyEmergenciesOpen: open,
    };
    if (open) {
      bioAudioEngine.unlock();
    }
    emitChange();
  },

  openClinicalOncologyEmergenciesCase(caseId: OncologyEmergenciesCaseId) {
    const next = openOncologyEmergenciesCase(
      storeSnapshot.clinicalOncologyEmergencies,
      caseId,
    );
    if (next === storeSnapshot.clinicalOncologyEmergencies) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOncologyEmergencies: next,
    };
    bioAudioEngine.unlock();
    emitChange();
  },

  submitClinicalOncologyEmergenciesInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalOncologyEmergencies;
    const next = submitOncologyEmergenciesInterpretation(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOncologyEmergencies: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(660, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalOncologyEmergenciesStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalOncologyEmergencies;
    const next = submitOncologyEmergenciesStrategy(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOncologyEmergencies: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(720, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(210, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalOncologyEmergenciesPrimary(val: number) {
    const prev = storeSnapshot.clinicalOncologyEmergencies;
    const next = setOncologyEmergenciesPrimary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOncologyEmergencies: next,
    };
    emitChange();
  },

  setClinicalOncologyEmergenciesSecondary(val: number) {
    const prev = storeSnapshot.clinicalOncologyEmergencies;
    const next = setOncologyEmergenciesSecondary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOncologyEmergencies: next,
    };
    emitChange();
  },

  selectClinicalOncologyEmergenciesReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalOncologyEmergencies;
    const next = selectOncologyEmergenciesReassessment(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOncologyEmergencies: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(540, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalOncologyEmergenciesStabilization() {
    const prev = storeSnapshot.clinicalOncologyEmergencies;
    const next = submitOncologyEmergenciesStabilization(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOncologyEmergencies: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(465, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalOncologyEmergencies(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalOncologyEmergencies;
    const next = tickOncologyEmergenciesCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOncologyEmergencies: next,
    };
    emitChange();
  },

  returnToClinicalOncologyEmergenciesHub() {
    const prev = storeSnapshot.clinicalOncologyEmergencies;
    const next = returnToOncologyEmergenciesHub(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOncologyEmergencies: next,
    };
    emitChange();
  },

  openClinicalOncologyEmergenciesComplete() {
    const summary = computeClinicalOncologyEmergenciesSummary(
      storeSnapshot.clinicalOncologyEmergencies,
    );
    if (!summary.isComplete) return;
    const next = openOncologyEmergenciesCompleteView(
      storeSnapshot.clinicalOncologyEmergencies,
    );
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOncologyEmergencies: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalOncologyEmergencies() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOncologyEmergencies:
        createInitialClinicalOncologyEmergenciesState(),
    };
    emitChange();
  },

  // Phase 97: Chapter 10 Clinical Vascular, Aortic & Acute Ischemic Emergencies Lab actions
  setClinicalVascularEmergenciesOpen(open: boolean) {
    if (storeSnapshot.isClinicalVascularEmergenciesOpen === open && !open) {
      return;
    }
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalVascularEmergenciesOpen: open,
    };
    if (open) {
      bioAudioEngine.unlock();
    }
    emitChange();
  },

  openClinicalVascularEmergenciesCase(caseId: VascularEmergenciesCaseId) {
    const next = openVascularEmergenciesCase(
      storeSnapshot.clinicalVascularEmergencies,
      caseId,
    );
    if (next === storeSnapshot.clinicalVascularEmergencies) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalVascularEmergencies: next,
    };
    bioAudioEngine.unlock();
    emitChange();
  },

  submitClinicalVascularEmergenciesInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalVascularEmergencies;
    const next = submitVascularEmergenciesInterpretation(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalVascularEmergencies: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(660, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalVascularEmergenciesStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalVascularEmergencies;
    const next = submitVascularEmergenciesStrategy(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalVascularEmergencies: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(720, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(210, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalVascularEmergenciesPrimary(val: number) {
    const prev = storeSnapshot.clinicalVascularEmergencies;
    const next = setVascularEmergenciesPrimary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalVascularEmergencies: next,
    };
    emitChange();
  },

  setClinicalVascularEmergenciesSecondary(val: number) {
    const prev = storeSnapshot.clinicalVascularEmergencies;
    const next = setVascularEmergenciesSecondary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalVascularEmergencies: next,
    };
    emitChange();
  },

  selectClinicalVascularEmergenciesReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalVascularEmergencies;
    const next = selectVascularEmergenciesReassessment(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalVascularEmergencies: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(540, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalVascularEmergenciesStabilization() {
    const prev = storeSnapshot.clinicalVascularEmergencies;
    const next = submitVascularEmergenciesStabilization(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalVascularEmergencies: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(465, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalVascularEmergencies(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalVascularEmergencies;
    const next = tickVascularEmergenciesCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalVascularEmergencies: next,
    };
    emitChange();
  },

  returnToClinicalVascularEmergenciesHub() {
    const prev = storeSnapshot.clinicalVascularEmergencies;
    const next = returnToVascularEmergenciesHub(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalVascularEmergencies: next,
    };
    emitChange();
  },

  openClinicalVascularEmergenciesComplete() {
    const summary = computeClinicalVascularEmergenciesSummary(
      storeSnapshot.clinicalVascularEmergencies,
    );
    if (!summary.isComplete) return;
    const next = openVascularEmergenciesCompleteView(
      storeSnapshot.clinicalVascularEmergencies,
    );
    storeSnapshot = {
      ...storeSnapshot,
      clinicalVascularEmergencies: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalVascularEmergencies() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalVascularEmergencies:
        createInitialClinicalVascularEmergenciesState(),
    };
    emitChange();
  },

  // Phase 98: Chapter 10 Clinical Environmental, Thermal, Submersion & Envenomation Emergencies Lab actions
  setClinicalEnvironmentalEmergenciesOpen(open: boolean) {
    if (
      storeSnapshot.isClinicalEnvironmentalEmergenciesOpen === open &&
      !open
    ) {
      return;
    }
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalEnvironmentalEmergenciesOpen: open,
    };
    if (open) {
      bioAudioEngine.unlock();
    }
    emitChange();
  },

  openClinicalEnvironmentalEmergenciesCase(
    caseId: EnvironmentalEmergenciesCaseId,
  ) {
    const next = openEnvironmentalEmergenciesCase(
      storeSnapshot.clinicalEnvironmentalEmergencies,
      caseId,
    );
    if (next === storeSnapshot.clinicalEnvironmentalEmergencies) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalEnvironmentalEmergencies: next,
    };
    bioAudioEngine.unlock();
    emitChange();
  },

  submitClinicalEnvironmentalEmergenciesInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalEnvironmentalEmergencies;
    const next = submitEnvironmentalEmergenciesInterpretation(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalEnvironmentalEmergencies: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(660, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalEnvironmentalEmergenciesStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalEnvironmentalEmergencies;
    const next = submitEnvironmentalEmergenciesStrategy(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalEnvironmentalEmergencies: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(720, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(210, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalEnvironmentalEmergenciesPrimary(val: number) {
    const prev = storeSnapshot.clinicalEnvironmentalEmergencies;
    const next = setEnvironmentalEmergenciesPrimary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalEnvironmentalEmergencies: next,
    };
    emitChange();
  },

  setClinicalEnvironmentalEmergenciesSecondary(val: number) {
    const prev = storeSnapshot.clinicalEnvironmentalEmergencies;
    const next = setEnvironmentalEmergenciesSecondary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalEnvironmentalEmergencies: next,
    };
    emitChange();
  },

  selectClinicalEnvironmentalEmergenciesReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalEnvironmentalEmergencies;
    const next = selectEnvironmentalEmergenciesReassessment(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalEnvironmentalEmergencies: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(540, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalEnvironmentalEmergenciesStabilization() {
    const prev = storeSnapshot.clinicalEnvironmentalEmergencies;
    const next = submitEnvironmentalEmergenciesStabilization(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalEnvironmentalEmergencies: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(465, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalEnvironmentalEmergencies(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalEnvironmentalEmergencies;
    const next = tickEnvironmentalEmergenciesCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalEnvironmentalEmergencies: next,
    };
    emitChange();
  },

  returnToClinicalEnvironmentalEmergenciesHub() {
    const prev = storeSnapshot.clinicalEnvironmentalEmergencies;
    const next = returnToEnvironmentalEmergenciesHub(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalEnvironmentalEmergencies: next,
    };
    emitChange();
  },

  openClinicalEnvironmentalEmergenciesComplete() {
    const summary = computeClinicalEnvironmentalEmergenciesSummary(
      storeSnapshot.clinicalEnvironmentalEmergencies,
    );
    if (!summary.isComplete) return;
    const next = openEnvironmentalEmergenciesCompleteView(
      storeSnapshot.clinicalEnvironmentalEmergencies,
    );
    storeSnapshot = {
      ...storeSnapshot,
      clinicalEnvironmentalEmergencies: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalEnvironmentalEmergencies() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalEnvironmentalEmergencies:
        createInitialClinicalEnvironmentalEmergenciesState(),
    };
    emitChange();
  },

  // Phase 99: Chapter 10 Clinical Rheumatology, Autoimmune, Severe Cutaneous (SJS/TEN) & HLH Emergencies Lab actions
  setClinicalAutoimmuneRheumOpen(open: boolean) {
    if (
      storeSnapshot.isClinicalAutoimmuneRheumOpen === open &&
      !open
    ) {
      return;
    }
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalAutoimmuneRheumOpen: open,
    };
    if (open) {
      bioAudioEngine.unlock();
    }
    emitChange();
  },

  openClinicalAutoimmuneRheumCase(caseId: AutoimmuneRheumCaseId) {
    const next = openAutoimmuneRheumCase(
      storeSnapshot.clinicalAutoimmuneRheum,
      caseId,
    );
    if (next === storeSnapshot.clinicalAutoimmuneRheum) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalAutoimmuneRheum: next,
    };
    bioAudioEngine.unlock();
    emitChange();
  },

  submitClinicalAutoimmuneRheumInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalAutoimmuneRheum;
    const next = submitAutoimmuneRheumInterpretation(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalAutoimmuneRheum: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(660, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalAutoimmuneRheumStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalAutoimmuneRheum;
    const next = submitAutoimmuneRheumStrategy(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalAutoimmuneRheum: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(720, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(210, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalAutoimmuneRheumPrimary(val: number) {
    const prev = storeSnapshot.clinicalAutoimmuneRheum;
    const next = setAutoimmuneRheumPrimary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalAutoimmuneRheum: next,
    };
    emitChange();
  },

  setClinicalAutoimmuneRheumSecondary(val: number) {
    const prev = storeSnapshot.clinicalAutoimmuneRheum;
    const next = setAutoimmuneRheumSecondary(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalAutoimmuneRheum: next,
    };
    emitChange();
  },

  selectClinicalAutoimmuneRheumReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalAutoimmuneRheum;
    const next = selectAutoimmuneRheumReassessment(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalAutoimmuneRheum: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(540, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalAutoimmuneRheumStabilization() {
    const prev = storeSnapshot.clinicalAutoimmuneRheum;
    const next = submitAutoimmuneRheumStabilization(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalAutoimmuneRheum: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(465, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalAutoimmuneRheum(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalAutoimmuneRheum;
    const next = tickAutoimmuneRheumCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalAutoimmuneRheum: next,
    };
    emitChange();
  },

  returnToClinicalAutoimmuneRheumHub() {
    const prev = storeSnapshot.clinicalAutoimmuneRheum;
    const next = returnToAutoimmuneRheumHub(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalAutoimmuneRheum: next,
    };
    emitChange();
  },

  openClinicalAutoimmuneRheumComplete() {
    const summary = computeClinicalAutoimmuneRheumSummary(
      storeSnapshot.clinicalAutoimmuneRheum,
    );
    if (!summary.isComplete) return;
    const next = openAutoimmuneRheumCompleteView(
      storeSnapshot.clinicalAutoimmuneRheum,
    );
    storeSnapshot = {
      ...storeSnapshot,
      clinicalAutoimmuneRheum: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalAutoimmuneRheum() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalAutoimmuneRheum:
        createInitialClinicalAutoimmuneRheumState(),
    };
    emitChange();
  },

  // Phase 100: Chapter 10 Finale — Clinical Critical Care, MODS, ECMO & Advanced Resuscitation Lab actions
  setClinicalCriticalCareModsOpen(open: boolean) {
    if (
      storeSnapshot.isClinicalCriticalCareModsOpen === open &&
      !open
    ) {
      return;
    }
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalCriticalCareModsOpen: open,
    };
    if (open) {
      bioAudioEngine.unlock();
    }
    emitChange();
  },

  openClinicalCriticalCareModsCase(caseId: CriticalCareModsCaseId) {
    const next = openCriticalCareModsCaseEngine(
      storeSnapshot.clinicalCriticalCareMods,
      caseId,
    );
    if (next === storeSnapshot.clinicalCriticalCareMods) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalCriticalCareMods: next,
    };
    bioAudioEngine.unlock();
    emitChange();
  },

  submitClinicalCriticalCareModsInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalCriticalCareMods;
    const next = submitCriticalCareModsInterpretationEngine(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalCriticalCareMods: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(660, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalCriticalCareModsStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalCriticalCareMods;
    const next = submitCriticalCareModsStrategyEngine(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalCriticalCareMods: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(720, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(210, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalCriticalCareModsPrimary(val: number) {
    const prev = storeSnapshot.clinicalCriticalCareMods;
    const next = setCriticalCareModsPrimaryEngine(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalCriticalCareMods: next,
    };
    emitChange();
  },

  setClinicalCriticalCareModsSecondary(val: number) {
    const prev = storeSnapshot.clinicalCriticalCareMods;
    const next = setCriticalCareModsSecondaryEngine(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalCriticalCareMods: next,
    };
    emitChange();
  },

  selectClinicalCriticalCareModsReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalCriticalCareMods;
    const next = selectCriticalCareModsReassessmentEngine(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalCriticalCareMods: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(540, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalCriticalCareModsStabilization() {
    const prev = storeSnapshot.clinicalCriticalCareMods;
    const next = submitCriticalCareModsStabilizationEngine(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalCriticalCareMods: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(465, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalCriticalCareMods(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalCriticalCareMods;
    const next = tickClinicalCriticalCareModsCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalCriticalCareMods: next,
    };
    emitChange();
  },

  returnToClinicalCriticalCareModsHub() {
    const prev = storeSnapshot.clinicalCriticalCareMods;
    const next = returnToCriticalCareModsHubEngine(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalCriticalCareMods: next,
    };
    emitChange();
  },

  openClinicalCriticalCareModsComplete() {
    const summary = computeClinicalCriticalCareModsSummary(
      storeSnapshot.clinicalCriticalCareMods,
    );
    if (!summary.isComplete) return;
    const next = openClinicalCriticalCareModsCompleteView(
      storeSnapshot.clinicalCriticalCareMods,
    );
    storeSnapshot = {
      ...storeSnapshot,
      clinicalCriticalCareMods: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalCriticalCareMods() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalCriticalCareMods: createInitialClinicalCriticalCareModsState(),
    };
    emitChange();
  },

  setClinicalTransplantImmOpen(open: boolean) {
    if (storeSnapshot.isClinicalTransplantImmOpen === open && !open) {
      return;
    }
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalTransplantImmOpen: open,
    };
    if (open) {
      bioAudioEngine.unlock();
    }
    emitChange();
  },

  openClinicalTransplantImmCase(caseId: TransplantImmCaseId) {
    const next = openTransplantImmCaseEngine(
      storeSnapshot.clinicalTransplantImm,
      caseId,
    );
    if (next === storeSnapshot.clinicalTransplantImm) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalTransplantImm: next,
    };
    bioAudioEngine.unlock();
    emitChange();
  },

  submitClinicalTransplantImmInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalTransplantImm;
    const next = submitTransplantImmInterpretationEngine(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalTransplantImm: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(650, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(220, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalTransplantImmStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalTransplantImm;
    const next = submitTransplantImmStrategyEngine(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalTransplantImm: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(700, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalTransplantImmPrimary(val: number) {
    const prev = storeSnapshot.clinicalTransplantImm;
    const next = setTransplantImmPrimaryEngine(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalTransplantImm: next,
    };
    emitChange();
  },

  setClinicalTransplantImmSecondary(val: number) {
    const prev = storeSnapshot.clinicalTransplantImm;
    const next = setTransplantImmSecondaryEngine(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalTransplantImm: next,
    };
    emitChange();
  },

  selectClinicalTransplantImmReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalTransplantImm;
    const next = selectTransplantImmReassessmentEngine(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalTransplantImm: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(520, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalTransplantImmStabilization() {
    const prev = storeSnapshot.clinicalTransplantImm;
    const next = submitTransplantImmStabilizationEngine(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalTransplantImm: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(460, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalTransplantImm(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalTransplantImm;
    const next = tickClinicalTransplantImmCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalTransplantImm: next,
    };
    emitChange();
  },

  returnToClinicalTransplantImmHub() {
    const prev = storeSnapshot.clinicalTransplantImm;
    const next = returnToTransplantImmHubEngine(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalTransplantImm: next,
    };
    emitChange();
  },

  openClinicalTransplantImmComplete() {
    const summary = computeClinicalTransplantImmSummary(
      storeSnapshot.clinicalTransplantImm,
    );
    if (!summary.isComplete) return;
    const next = openClinicalTransplantImmCompleteView(
      storeSnapshot.clinicalTransplantImm,
    );
    storeSnapshot = {
      ...storeSnapshot,
      clinicalTransplantImm: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalTransplantImm() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalTransplantImm: createInitialClinicalTransplantImmState(),
    };
    emitChange();
  },

  setClinicalPulmPhOpen(open: boolean) {
    if (storeSnapshot.isClinicalPulmPhOpen === open && !open) {
      return;
    }
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalPulmPhOpen: open,
    };
    if (open) {
      bioAudioEngine.unlock();
    }
    emitChange();
  },

  openClinicalPulmPhCase(caseId: PulmPhCaseId) {
    const next = openPulmPhCaseEngine(storeSnapshot.clinicalPulmPh, caseId);
    if (next === storeSnapshot.clinicalPulmPh) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPulmPh: next,
    };
    bioAudioEngine.unlock();
    emitChange();
  },

  submitClinicalPulmPhInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalPulmPh;
    const next = submitPulmPhInterpretationEngine(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPulmPh: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(650, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(220, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalPulmPhStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalPulmPh;
    const next = submitPulmPhStrategyEngine(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPulmPh: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(700, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalPulmPhPrimary(val: number) {
    const prev = storeSnapshot.clinicalPulmPh;
    const next = setPulmPhPrimaryEngine(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPulmPh: next,
    };
    emitChange();
  },

  setClinicalPulmPhSecondary(val: number) {
    const prev = storeSnapshot.clinicalPulmPh;
    const next = setPulmPhSecondaryEngine(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPulmPh: next,
    };
    emitChange();
  },

  selectClinicalPulmPhReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalPulmPh;
    const next = selectPulmPhReassessmentEngine(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPulmPh: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(520, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalPulmPhStabilization() {
    const prev = storeSnapshot.clinicalPulmPh;
    const next = submitPulmPhStabilizationEngine(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPulmPh: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(460, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalPulmPh(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalPulmPh;
    const next = tickClinicalPulmPhCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPulmPh: next,
    };
    emitChange();
  },

  returnToClinicalPulmPhHub() {
    const prev = storeSnapshot.clinicalPulmPh;
    const next = returnToPulmPhHubEngine(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPulmPh: next,
    };
    emitChange();
  },

  openClinicalPulmPhComplete() {
    const summary = computeClinicalPulmPhSummary(storeSnapshot.clinicalPulmPh);
    if (!summary.isComplete) return;
    const next = openClinicalPulmPhCompleteView(storeSnapshot.clinicalPulmPh);
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPulmPh: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalPulmPh() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPulmPh: createInitialClinicalPulmPhState(),
    };
    emitChange();
  },

  setClinicalNeuromuscularAutoOpen(open: boolean) {
    if (storeSnapshot.isClinicalNeuromuscularAutoOpen === open && !open) {
      return;
    }
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalNeuromuscularAutoOpen: open,
    };
    if (open) {
      bioAudioEngine.unlock();
    }
    emitChange();
  },

  openClinicalNeuromuscularAutoCase(caseId: NeuromuscularAutoCaseId) {
    const next = openNeuromuscularAutoCaseEngine(
      storeSnapshot.clinicalNeuromuscularAuto,
      caseId,
    );
    if (next === storeSnapshot.clinicalNeuromuscularAuto) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNeuromuscularAuto: next,
    };
    bioAudioEngine.unlock();
    emitChange();
  },

  submitClinicalNeuromuscularAutoInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalNeuromuscularAuto;
    const next = submitNeuromuscularAutoInterpretationEngine(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNeuromuscularAuto: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(650, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(220, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalNeuromuscularAutoStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalNeuromuscularAuto;
    const next = submitNeuromuscularAutoStrategyEngine(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNeuromuscularAuto: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(700, 'sine', 0.11, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalNeuromuscularAutoPrimary(val: number) {
    const prev = storeSnapshot.clinicalNeuromuscularAuto;
    const next = setNeuromuscularAutoPrimaryEngine(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNeuromuscularAuto: next,
    };
    emitChange();
  },

  setClinicalNeuromuscularAutoSecondary(val: number) {
    const prev = storeSnapshot.clinicalNeuromuscularAuto;
    const next = setNeuromuscularAutoSecondaryEngine(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNeuromuscularAuto: next,
    };
    emitChange();
  },

  selectClinicalNeuromuscularAutoReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalNeuromuscularAuto;
    const next = selectNeuromuscularAutoReassessmentEngine(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNeuromuscularAuto: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(520, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalNeuromuscularAutoStabilization() {
    const prev = storeSnapshot.clinicalNeuromuscularAuto;
    const next = submitNeuromuscularAutoStabilizationEngine(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNeuromuscularAuto: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(460, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalNeuromuscularAuto(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalNeuromuscularAuto;
    const next = tickClinicalNeuromuscularAutoCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNeuromuscularAuto: next,
    };
    emitChange();
  },

  returnToClinicalNeuromuscularAutoHub() {
    const prev = storeSnapshot.clinicalNeuromuscularAuto;
    const next = returnToNeuromuscularAutoHubEngine(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNeuromuscularAuto: next,
    };
    emitChange();
  },

  openClinicalNeuromuscularAutoComplete() {
    const summary = computeClinicalNeuromuscularAutoSummary(
      storeSnapshot.clinicalNeuromuscularAuto,
    );
    if (!summary.isComplete) return;
    const next = openClinicalNeuromuscularAutoCompleteView(
      storeSnapshot.clinicalNeuromuscularAuto,
    );
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNeuromuscularAuto: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalNeuromuscularAuto() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalNeuromuscularAuto: createInitialClinicalNeuromuscularAutoState(),
    };
    emitChange();
  },

  // Phase 104: Volume 3 / Chapter 11 — Clinical Urology, Pelvic & Acute Surgical-Reproductive Emergencies Lab actions
  setClinicalUrologyPelvicOpen(open: boolean) {
    if (storeSnapshot.isClinicalUrologyPelvicOpen === open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? CLOSED_OVERLAYS : {}),
      isClinicalUrologyPelvicOpen: open,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(open ? 560 : 380, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  openClinicalUrologyPelvicCase(caseId: UrologyPelvicCaseId) {
    const next = openUrologyPelvicCaseEngine(
      storeSnapshot.clinicalUrologyPelvic,
      caseId,
    );
    storeSnapshot = {
      ...storeSnapshot,
      clinicalUrologyPelvic: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(540, 'triangle', 0.07, 0.09);
    }
    emitChange();
  },

  submitClinicalUrologyPelvicInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalUrologyPelvic;
    const next = submitUrologyPelvicInterpretationEngine(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalUrologyPelvic: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(620, 'sine', 0.08, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalUrologyPelvicStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalUrologyPelvic;
    const next = submitUrologyPelvicStrategyEngine(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalUrologyPelvic: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(640, 'sine', 0.08, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalUrologyPelvicPrimary(val: number) {
    const prev = storeSnapshot.clinicalUrologyPelvic;
    const next = setUrologyPelvicPrimaryEngine(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalUrologyPelvic: next,
    };
    emitChange();
  },

  setClinicalUrologyPelvicSecondary(val: number) {
    const prev = storeSnapshot.clinicalUrologyPelvic;
    const next = setUrologyPelvicSecondaryEngine(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalUrologyPelvic: next,
    };
    emitChange();
  },

  selectClinicalUrologyPelvicReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalUrologyPelvic;
    const next = selectUrologyPelvicReassessmentEngine(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalUrologyPelvic: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(520, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalUrologyPelvicStabilization() {
    const prev = storeSnapshot.clinicalUrologyPelvic;
    const next = submitUrologyPelvicStabilizationEngine(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalUrologyPelvic: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(460, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalUrologyPelvic(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalUrologyPelvic;
    const next = tickClinicalUrologyPelvicCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalUrologyPelvic: next,
    };
    emitChange();
  },

  returnToClinicalUrologyPelvicHub() {
    const prev = storeSnapshot.clinicalUrologyPelvic;
    const next = returnToUrologyPelvicHubEngine(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalUrologyPelvic: next,
    };
    emitChange();
  },

  openClinicalUrologyPelvicComplete() {
    const summary = computeClinicalUrologyPelvicSummary(
      storeSnapshot.clinicalUrologyPelvic,
    );
    if (!summary.isComplete) return;
    const next = openClinicalUrologyPelvicCompleteView(
      storeSnapshot.clinicalUrologyPelvic,
    );
    storeSnapshot = {
      ...storeSnapshot,
      clinicalUrologyPelvic: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalUrologyPelvic() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalUrologyPelvic: createInitialClinicalUrologyPelvicState(),
    };
    emitChange();
  },

  // Phase 105: Volume 3 / Chapter 11 — Clinical Ophthalmology, ENT & Cranio-Orbital Emergencies Lab actions
  setClinicalOphthalmologyEntOpen(open: boolean) {
    if (storeSnapshot.isClinicalOphthalmologyEntOpen === open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? CLOSED_OVERLAYS : {}),
      isClinicalOphthalmologyEntOpen: open,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(open ? 560 : 380, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  openClinicalOphthalmologyEntCase(caseId: OphthalmologyEntCaseId) {
    const next = openOphthalmologyEntCaseEngine(
      storeSnapshot.clinicalOphthalmologyEnt,
      caseId,
    );
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOphthalmologyEnt: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(540, 'triangle', 0.07, 0.09);
    }
    emitChange();
  },

  submitClinicalOphthalmologyEntInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalOphthalmologyEnt;
    const next = submitOphthalmologyEntInterpretationEngine(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOphthalmologyEnt: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(620, 'sine', 0.08, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalOphthalmologyEntStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalOphthalmologyEnt;
    const next = submitOphthalmologyEntStrategyEngine(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOphthalmologyEnt: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(640, 'sine', 0.08, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalOphthalmologyEntPrimary(val: number) {
    const prev = storeSnapshot.clinicalOphthalmologyEnt;
    const next = setOphthalmologyEntPrimaryEngine(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOphthalmologyEnt: next,
    };
    emitChange();
  },

  setClinicalOphthalmologyEntSecondary(val: number) {
    const prev = storeSnapshot.clinicalOphthalmologyEnt;
    const next = setOphthalmologyEntSecondaryEngine(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOphthalmologyEnt: next,
    };
    emitChange();
  },

  selectClinicalOphthalmologyEntReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalOphthalmologyEnt;
    const next = selectOphthalmologyEntReassessmentEngine(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOphthalmologyEnt: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(520, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalOphthalmologyEntStabilization() {
    const prev = storeSnapshot.clinicalOphthalmologyEnt;
    const next = submitOphthalmologyEntStabilizationEngine(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOphthalmologyEnt: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(460, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalOphthalmologyEnt(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalOphthalmologyEnt;
    const next = tickClinicalOphthalmologyEntCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOphthalmologyEnt: next,
    };
    emitChange();
  },

  returnToClinicalOphthalmologyEntHub() {
    const prev = storeSnapshot.clinicalOphthalmologyEnt;
    const next = returnToOphthalmologyEntHubEngine(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOphthalmologyEnt: next,
    };
    emitChange();
  },

  openClinicalOphthalmologyEntComplete() {
    const summary = computeClinicalOphthalmologyEntSummary(
      storeSnapshot.clinicalOphthalmologyEnt,
    );
    if (!summary.isComplete) return;
    const next = openClinicalOphthalmologyEntCompleteView(
      storeSnapshot.clinicalOphthalmologyEnt,
    );
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOphthalmologyEnt: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalOphthalmologyEnt() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOphthalmologyEnt: createInitialClinicalOphthalmologyEntState(),
    };
    emitChange();
  },

  // Phase 106: Volume 3 / Chapter 11 — Clinical Psychiatry, Acute Psychopharmacology & Neuro-Behavioral Emergencies Lab actions
  setClinicalPsychiatryNeuroOpen(open: boolean) {
    if (storeSnapshot.isClinicalPsychiatryNeuroOpen === open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalPsychiatryNeuroOpen: open,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(open ? 560 : 380, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  openClinicalPsychiatryNeuroCase(caseId: PsychiatryNeuroCaseId) {
    const next = openPsychiatryNeuroCaseEngine(
      storeSnapshot.clinicalPsychiatryNeuro,
      caseId,
    );
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPsychiatryNeuro: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(540, 'triangle', 0.07, 0.09);
    }
    emitChange();
  },

  submitClinicalPsychiatryNeuroInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalPsychiatryNeuro;
    const next = submitPsychiatryNeuroInterpretationEngine(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPsychiatryNeuro: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(620, 'sine', 0.08, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalPsychiatryNeuroStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalPsychiatryNeuro;
    const next = submitPsychiatryNeuroStrategyEngine(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPsychiatryNeuro: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(640, 'sine', 0.08, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalPsychiatryNeuroPrimary(val: number) {
    const prev = storeSnapshot.clinicalPsychiatryNeuro;
    const next = setPsychiatryNeuroPrimaryEngine(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPsychiatryNeuro: next,
    };
    emitChange();
  },

  setClinicalPsychiatryNeuroSecondary(val: number) {
    const prev = storeSnapshot.clinicalPsychiatryNeuro;
    const next = setPsychiatryNeuroSecondaryEngine(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPsychiatryNeuro: next,
    };
    emitChange();
  },

  selectClinicalPsychiatryNeuroReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalPsychiatryNeuro;
    const next = selectPsychiatryNeuroReassessmentEngine(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPsychiatryNeuro: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(520, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalPsychiatryNeuroStabilization() {
    const prev = storeSnapshot.clinicalPsychiatryNeuro;
    const next = submitPsychiatryNeuroStabilizationEngine(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPsychiatryNeuro: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(460, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalPsychiatryNeuro(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalPsychiatryNeuro;
    const next = tickClinicalPsychiatryNeuroCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPsychiatryNeuro: next,
    };
    emitChange();
  },

  returnToClinicalPsychiatryNeuroHub() {
    const prev = storeSnapshot.clinicalPsychiatryNeuro;
    const next = returnToPsychiatryNeuroHubEngine(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPsychiatryNeuro: next,
    };
    emitChange();
  },

  openClinicalPsychiatryNeuroComplete() {
    const summary = computeClinicalPsychiatryNeuroSummary(
      storeSnapshot.clinicalPsychiatryNeuro,
    );
    if (!summary.isComplete) return;
    const next = openClinicalPsychiatryNeuroCompleteView(
      storeSnapshot.clinicalPsychiatryNeuro,
    );
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPsychiatryNeuro: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalPsychiatryNeuro() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalPsychiatryNeuro: createInitialClinicalPsychiatryNeuroState(),
    };
    emitChange();
  },

  // Phase 107: Volume 3 / Chapter 11 — Clinical Orthopedics, Bone-Joint Infections & Acute Spine Emergencies Lab actions
  setClinicalOrthopedicsSpineOpen(open: boolean) {
    if (storeSnapshot.isClinicalOrthopedicsSpineOpen === open) return;
    if (open) {
      bioAudioEngine.unlock();
    }
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isClinicalOrthopedicsSpineOpen: open,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(open ? 560 : 380, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  openClinicalOrthopedicsSpineCase(caseId: OrthopedicsSpineCaseId) {
    bioAudioEngine.unlock();
    const next = openOrthopedicsSpineCaseEngine(
      storeSnapshot.clinicalOrthopedicsSpine,
      caseId,
    );
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOrthopedicsSpine: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(540, 'triangle', 0.07, 0.09);
    }
    emitChange();
  },

  submitClinicalOrthopedicsSpineInterpretation(optionId: string) {
    const prev = storeSnapshot.clinicalOrthopedicsSpine;
    const next = submitOrthopedicsSpineInterpretationEngine(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOrthopedicsSpine: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(620, 'sine', 0.08, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  submitClinicalOrthopedicsSpineStrategy(optionId: string) {
    const prev = storeSnapshot.clinicalOrthopedicsSpine;
    const next = submitOrthopedicsSpineStrategyEngine(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOrthopedicsSpine: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.activeRun?.feedbackType === 'correct') {
        bioAudioEngine.playUiTone(640, 'sine', 0.08, 0.11);
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(215, 'triangle', 0.14, 0.14);
      }
    }
    emitChange();
  },

  setClinicalOrthopedicsSpinePrimary(val: number) {
    const prev = storeSnapshot.clinicalOrthopedicsSpine;
    const next = setOrthopedicsSpinePrimaryEngine(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOrthopedicsSpine: next,
    };
    emitChange();
  },

  setClinicalOrthopedicsSpineSecondary(val: number) {
    const prev = storeSnapshot.clinicalOrthopedicsSpine;
    const next = setOrthopedicsSpineSecondaryEngine(prev, val);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOrthopedicsSpine: next,
    };
    emitChange();
  },

  selectClinicalOrthopedicsSpineReassessment(optionId: string) {
    const prev = storeSnapshot.clinicalOrthopedicsSpine;
    const next = selectOrthopedicsSpineReassessmentEngine(prev, optionId);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOrthopedicsSpine: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playUiTone(520, 'sine', 0.06, 0.08);
    }
    emitChange();
  },

  submitClinicalOrthopedicsSpineStabilization() {
    const prev = storeSnapshot.clinicalOrthopedicsSpine;
    const next = submitOrthopedicsSpineStabilizationEngine(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOrthopedicsSpine: next,
    };
    if (storeSnapshot.soundEnabled) {
      if (next.view === 'case_debrief') {
        bioAudioEngine.playSuccessCue();
      } else if (next.activeRun?.feedbackType === 'error') {
        bioAudioEngine.playUiTone(205, 'triangle', 0.15, 0.15);
      } else if (next.activeRun?.feedbackType === 'info') {
        bioAudioEngine.playUiTone(460, 'sine', 0.08, 0.09);
      }
    }
    emitChange();
  },

  tickClinicalOrthopedicsSpine(deltaSeconds: number) {
    const prev = storeSnapshot.clinicalOrthopedicsSpine;
    const next = tickClinicalOrthopedicsSpineCase(prev, deltaSeconds);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOrthopedicsSpine: next,
    };
    emitChange();
  },

  returnToClinicalOrthopedicsSpineHub() {
    const prev = storeSnapshot.clinicalOrthopedicsSpine;
    const next = returnToOrthopedicsSpineHubEngine(prev);
    if (next === prev) return;
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOrthopedicsSpine: next,
    };
    emitChange();
  },

  openClinicalOrthopedicsSpineComplete() {
    const summary = computeClinicalOrthopedicsSpineSummary(
      storeSnapshot.clinicalOrthopedicsSpine,
    );
    if (!summary.isComplete) return;
    const next = openClinicalOrthopedicsSpineCompleteView(
      storeSnapshot.clinicalOrthopedicsSpine,
    );
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOrthopedicsSpine: next,
    };
    if (storeSnapshot.soundEnabled) {
      bioAudioEngine.playSuccessCue();
    }
    emitChange();
  },

  resetClinicalOrthopedicsSpine() {
    storeSnapshot = {
      ...storeSnapshot,
      clinicalOrthopedicsSpine: createInitialClinicalOrthopedicsSpineState(),
    };
    emitChange();
  },

  closeAllOverlays() {
    if (
      !storeSnapshot.isLayerManagerOpen &&
      !storeSnapshot.isInterventionBarOpen &&
      !storeSnapshot.isDominoPanelOpen &&
      !storeSnapshot.isAtlasModalOpen &&
      !storeSnapshot.isScenarioModalOpen &&
      !storeSnapshot.isSettingsModalOpen &&
      !storeSnapshot.isMenuDrawerOpen &&
      !storeSnapshot.isEmergencyModalOpen &&
      !storeSnapshot.isEmergencyCampaignOpen &&
      !storeSnapshot.isClinicalDiagnosticsOpen &&
      !storeSnapshot.isClinicalPharmacologyOpen &&
      !storeSnapshot.isClinicalIcuAbgOpen &&
      !storeSnapshot.isClinicalCardiologyEcgOpen &&
      !storeSnapshot.isClinicalNeuroIcuOpen &&
      !storeSnapshot.isClinicalNephrologyOpen &&
      !storeSnapshot.isClinicalEndocrinologyOpen &&
      !storeSnapshot.isClinicalHepatologyGiOpen &&
      !storeSnapshot.isClinicalHematologyImmOpen &&
      !storeSnapshot.isClinicalToxicologyOpen &&
      !storeSnapshot.isClinicalInfectiousSepsisOpen &&
      !storeSnapshot.isClinicalTraumaBurnsOpen &&
      !storeSnapshot.isClinicalObstetricsOpen &&
      !storeSnapshot.isClinicalPediatricsNicuOpen &&
      !storeSnapshot.isClinicalPerioperativeAnesthesiaOpen &&
      !storeSnapshot.isClinicalOncologyEmergenciesOpen &&
      !storeSnapshot.isClinicalVascularEmergenciesOpen &&
      !storeSnapshot.isClinicalEnvironmentalEmergenciesOpen &&
      !storeSnapshot.isClinicalAutoimmuneRheumOpen &&
      !storeSnapshot.isClinicalCriticalCareModsOpen &&
      !storeSnapshot.isClinicalTransplantImmOpen &&
      !storeSnapshot.isClinicalPulmPhOpen &&
      !storeSnapshot.isClinicalNeuromuscularAutoOpen &&
      !storeSnapshot.isClinicalUrologyPelvicOpen &&
      !storeSnapshot.isClinicalOphthalmologyEntOpen &&
      !storeSnapshot.isClinicalPsychiatryNeuroOpen &&
      !storeSnapshot.isClinicalOrthopedicsSpineOpen &&
      !storeSnapshot.isSkillTreeOpen &&
      !storeSnapshot.isProfileModalOpen &&
      !storeSnapshot.isHallOfFameOpen
    ) {
      return;
    }
    storeSnapshot = {
      ...storeSnapshot,
      ...CLOSED_OVERLAYS,
    };
    emitChange();
  },

  setZenMode(zen: boolean) {
    if (storeSnapshot.isZenMode === zen && !zen) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(zen ? CLOSED_OVERLAYS : {}),
      isZenMode: zen,
    };
    emitChange();
  },

  toggleZenMode() {
    const nextZen = !storeSnapshot.isZenMode;
    storeSnapshot = {
      ...storeSnapshot,
      ...(nextZen ? CLOSED_OVERLAYS : {}),
      isZenMode: nextZen,
    };
    emitChange();
  },

  enterHeroArena(hero?: HeroType) {
    const nextHero: HeroType = hero ?? storeSnapshot.selectedHero;
    storeSnapshot = {
      ...storeSnapshot,
      ...CLOSED_OVERLAYS,
      isZenMode: false,
      isOnboardingOpen: false,
      activeGameMode: 'hero_arena',
      selectedHero: nextHero,
      screen: 'playing',
    };
    bioAudioEngine.unlock();
    bioAudioEngine.setPlaybackActive(true);
    emitChange();
  },

  exitHeroArena() {
    if (storeSnapshot.activeGameMode === 'simulator') return;
    storeSnapshot = {
      ...storeSnapshot,
      ...CLOSED_OVERLAYS,
      isZenMode: false,
      activeGameMode: 'simulator',
      activeHeroMission: 'free_roam',
      oxygenMission: createInitialOxygenMissionSnapshot('idle'),
      immuneMission: createInitialImmuneMissionSnapshot('idle'),
      plateletMission: createInitialPlateletMissionSnapshot('idle'),
      waveDefenseMission: createInitialWaveDefenseSnapshot('idle'),
      bossFightMission: createInitialBossFightSnapshot(
        storeSnapshot.selectedBossId,
        'idle',
      ),
      abcdeMission: createInitialAbcdeMissionSnapshot('idle'),
    };
    emitChange();
  },

  enterCodeRed115() {
    storeSnapshot = {
      ...storeSnapshot,
      ...CLOSED_OVERLAYS,
      isZenMode: false,
      isOnboardingOpen: false,
      activeGameMode: 'code_red_115',
      codeRedPerspective: 'external_body',
      activeCodeRedAction: null,
      selectedAnatomyId: null,
      zoomScale: 'macro',
      zoomLevel: 0.05,
      codeRedDiveNonce: storeSnapshot.codeRedDiveNonce + 1,
      screen: 'playing',
    };
    bioAudioEngine.unlock();
    bioAudioEngine.setPlaybackActive(true);
    emitChange();
  },

  exitCodeRed115() {
    if (storeSnapshot.activeGameMode !== 'code_red_115') return;
    storeSnapshot = {
      ...storeSnapshot,
      ...CLOSED_OVERLAYS,
      isZenMode: false,
      activeGameMode: 'simulator',
      codeRedPerspective: 'external_body',
      activeCodeRedAction: null,
      zoomScale: 'macro',
      zoomLevel: 0.05,
      selectedAnatomyId: null,
      codeRedDiveNonce: storeSnapshot.codeRedDiveNonce + 1,
    };
    emitChange();
  },

  triggerCodeRedAction(actionId: CodeRedActionId) {
    const action = CODE_RED_ACTIONS[actionId];
    if (!action) return;

    // Apply real physiological effects cleanly via physiologyEngine
    switch (actionId) {
      case 'oxygen_mask':
        physiologyEngine.applyBronchodilatorAndOxygen();
        if (storeSnapshot.soundEnabled) {
          bioAudioEngine.playSuccessCue();
        }
        break;
      case 'epinephrine_iv':
        physiologyEngine.triggerAdrenalineSurge();
        if (storeSnapshot.soundEnabled) {
          bioAudioEngine.playSuccessCue();
        }
        break;
      case 'chest_compression':
        physiologyEngine.resuscitateBody();
        if (storeSnapshot.soundEnabled) {
          bioAudioEngine.playDefibCue();
        }
        break;
      case 'tourniquet_pressure':
        physiologyEngine.activateCoagulationCascade();
        physiologyEngine.healSkin();
        if (storeSnapshot.soundEnabled) {
          bioAudioEngine.playSuccessCue();
        }
        break;
    }

    storeSnapshot = {
      ...storeSnapshot,
      codeRedPerspective: 'internal_dive',
      activeCodeRedAction: actionId,
      selectedAnatomyId: action.targetAnatomyId,
      zoomScale: 'micro',
      zoomLevel: 0.88,
      codeRedDiveNonce: storeSnapshot.codeRedDiveNonce + 1,
    };
    emitChange();
  },

  setCodeRedPerspective(perspective: CodeRedPerspective) {
    if (storeSnapshot.codeRedPerspective === perspective) return;

    if (perspective === 'external_body') {
      storeSnapshot = {
        ...storeSnapshot,
        codeRedPerspective: 'external_body',
        zoomScale: 'macro',
        zoomLevel: 0.05,
        selectedAnatomyId: null,
        codeRedDiveNonce: storeSnapshot.codeRedDiveNonce + 1,
      };
    } else {
      const activeActionId = storeSnapshot.activeCodeRedAction;
      const targetAnatomy = activeActionId
        ? CODE_RED_ACTIONS[activeActionId].targetAnatomyId
        : 'alveoli';

      storeSnapshot = {
        ...storeSnapshot,
        codeRedPerspective: 'internal_dive',
        selectedAnatomyId: targetAnatomy,
        zoomScale: 'micro',
        zoomLevel: 0.88,
        codeRedDiveNonce: storeSnapshot.codeRedDiveNonce + 1,
      };
    }
    emitChange();
  },

  setSelectedHero(hero: HeroType) {
    if (storeSnapshot.activeHeroMission === 'oxygen_courier' && hero !== 'rbc') {
      return;
    }
    if (storeSnapshot.activeHeroMission === 'abcde' && hero !== 'rbc') {
      return;
    }
    if (storeSnapshot.activeHeroMission === 'immune_patrol' && hero !== 'wbc') {
      return;
    }
    if (
      storeSnapshot.activeHeroMission === 'wave_defense' &&
      hero !== 'wbc'
    ) {
      return;
    }
    if (
      storeSnapshot.activeHeroMission === 'platelet_rescue' &&
      hero !== 'platelet'
    ) {
      return;
    }
    if (storeSnapshot.selectedHero === hero) return;
    storeSnapshot = {
      ...storeSnapshot,
      selectedHero: hero,
    };
    emitChange();
  },

  startOxygenMission() {
    storeSnapshot = {
      ...storeSnapshot,
      ...CLOSED_OVERLAYS,
      isZenMode: false,
      isOnboardingOpen: false,
      screen: 'playing',
      activeGameMode: 'hero_arena',
      selectedHero: 'rbc',
      activeHeroMission: 'oxygen_courier',
      oxygenMission: createInitialOxygenMissionSnapshot('playing'),
      oxygenMissionRunNonce: storeSnapshot.oxygenMissionRunNonce + 1,
      immuneMission: createInitialImmuneMissionSnapshot('idle'),
      plateletMission: createInitialPlateletMissionSnapshot('idle'),
      waveDefenseMission: createInitialWaveDefenseSnapshot('idle'),
      bossFightMission: createInitialBossFightSnapshot(
        storeSnapshot.selectedBossId,
        'idle',
      ),
      abcdeMission: createInitialAbcdeMissionSnapshot('idle'),
      lastEarnedBioPoints: 0,
      lastEarnedXp: 0,
      justLeveledUp: false,
    };
    bioAudioEngine.unlock();
    bioAudioEngine.setPlaybackActive(true);
    emitChange();
  },

  startImmuneMission() {
    storeSnapshot = {
      ...storeSnapshot,
      ...CLOSED_OVERLAYS,
      isZenMode: false,
      isOnboardingOpen: false,
      screen: 'playing',
      activeGameMode: 'hero_arena',
      selectedHero: 'wbc',
      activeHeroMission: 'immune_patrol',
      oxygenMission: createInitialOxygenMissionSnapshot('idle'),
      immuneMission: createInitialImmuneMissionSnapshot('playing'),
      immuneMissionRunNonce: storeSnapshot.immuneMissionRunNonce + 1,
      plateletMission: createInitialPlateletMissionSnapshot('idle'),
      waveDefenseMission: createInitialWaveDefenseSnapshot('idle'),
      bossFightMission: createInitialBossFightSnapshot(
        storeSnapshot.selectedBossId,
        'idle',
      ),
      abcdeMission: createInitialAbcdeMissionSnapshot('idle'),
      lastEarnedBioPoints: 0,
      lastEarnedXp: 0,
      justLeveledUp: false,
    };
    bioAudioEngine.unlock();
    bioAudioEngine.setPlaybackActive(true);
    emitChange();
  },

  startPlateletMission() {
    storeSnapshot = {
      ...storeSnapshot,
      ...CLOSED_OVERLAYS,
      isZenMode: false,
      isOnboardingOpen: false,
      screen: 'playing',
      activeGameMode: 'hero_arena',
      selectedHero: 'platelet',
      activeHeroMission: 'platelet_rescue',
      oxygenMission: createInitialOxygenMissionSnapshot('idle'),
      immuneMission: createInitialImmuneMissionSnapshot('idle'),
      plateletMission: createInitialPlateletMissionSnapshot('playing'),
      plateletMissionRunNonce: storeSnapshot.plateletMissionRunNonce + 1,
      waveDefenseMission: createInitialWaveDefenseSnapshot('idle'),
      bossFightMission: createInitialBossFightSnapshot(
        storeSnapshot.selectedBossId,
        'idle',
      ),
      abcdeMission: createInitialAbcdeMissionSnapshot('idle'),
      lastEarnedBioPoints: 0,
      lastEarnedXp: 0,
      justLeveledUp: false,
    };
    bioAudioEngine.unlock();
    bioAudioEngine.setPlaybackActive(true);
    emitChange();
  },

  startWaveDefenseMission() {
    storeSnapshot = {
      ...storeSnapshot,
      ...CLOSED_OVERLAYS,
      isZenMode: false,
      isOnboardingOpen: false,
      screen: 'playing',
      activeGameMode: 'hero_arena',
      selectedHero: 'wbc',
      activeHeroMission: 'wave_defense',
      oxygenMission: createInitialOxygenMissionSnapshot('idle'),
      immuneMission: createInitialImmuneMissionSnapshot('idle'),
      plateletMission: createInitialPlateletMissionSnapshot('idle'),
      waveDefenseMission: createInitialWaveDefenseSnapshot('playing'),
      waveDefenseMissionRunNonce: storeSnapshot.waveDefenseMissionRunNonce + 1,
      bossFightMission: createInitialBossFightSnapshot(
        storeSnapshot.selectedBossId,
        'idle',
      ),
      abcdeMission: createInitialAbcdeMissionSnapshot('idle'),
      lastEarnedBioPoints: 0,
      lastEarnedXp: 0,
      justLeveledUp: false,
    };
    bioAudioEngine.unlock();
    bioAudioEngine.setPlaybackActive(true);
    emitChange();
  },

  startBossFightMission(bossId?: BossId) {
    const nextBossId: BossId = bossId ?? storeSnapshot.selectedBossId;
    storeSnapshot = {
      ...storeSnapshot,
      ...CLOSED_OVERLAYS,
      isZenMode: false,
      isOnboardingOpen: false,
      screen: 'playing',
      activeGameMode: 'hero_arena',
      selectedHero: 'wbc',
      activeHeroMission: 'boss_fight',
      selectedBossId: nextBossId,
      oxygenMission: createInitialOxygenMissionSnapshot('idle'),
      immuneMission: createInitialImmuneMissionSnapshot('idle'),
      plateletMission: createInitialPlateletMissionSnapshot('idle'),
      waveDefenseMission: createInitialWaveDefenseSnapshot('idle'),
      bossFightMission: createInitialBossFightSnapshot(nextBossId, 'playing'),
      bossFightMissionRunNonce: storeSnapshot.bossFightMissionRunNonce + 1,
      abcdeMission: createInitialAbcdeMissionSnapshot('idle'),
      lastEarnedBioPoints: 0,
      lastEarnedXp: 0,
      justLeveledUp: false,
    };
    bioAudioEngine.unlock();
    bioAudioEngine.setPlaybackActive(true);
    emitChange();
  },

  startAbcdeMission() {
    storeSnapshot = {
      ...storeSnapshot,
      ...CLOSED_OVERLAYS,
      isZenMode: false,
      isOnboardingOpen: false,
      screen: 'playing',
      activeGameMode: 'hero_arena',
      selectedHero: 'rbc',
      activeHeroMission: 'abcde',
      oxygenMission: createInitialOxygenMissionSnapshot('idle'),
      immuneMission: createInitialImmuneMissionSnapshot('idle'),
      plateletMission: createInitialPlateletMissionSnapshot('idle'),
      waveDefenseMission: createInitialWaveDefenseSnapshot('idle'),
      bossFightMission: createInitialBossFightSnapshot(
        storeSnapshot.selectedBossId,
        'idle',
      ),
      abcdeMission: createInitialAbcdeMissionSnapshot('playing'),
      abcdeMissionRunNonce: storeSnapshot.abcdeMissionRunNonce + 1,
      lastEarnedBioPoints: 0,
      lastEarnedXp: 0,
      justLeveledUp: false,
    };
    bioAudioEngine.unlock();
    bioAudioEngine.setPlaybackActive(true);
    emitChange();
  },

  setFreeRoamMission() {
    if (
      storeSnapshot.activeHeroMission === 'free_roam' &&
      storeSnapshot.oxygenMission.status === 'idle' &&
      storeSnapshot.immuneMission.status === 'idle' &&
      storeSnapshot.plateletMission.status === 'idle' &&
      storeSnapshot.waveDefenseMission.status === 'idle' &&
      storeSnapshot.bossFightMission.status === 'idle' &&
      storeSnapshot.abcdeMission.status === 'idle'
    ) {
      return;
    }
    storeSnapshot = {
      ...storeSnapshot,
      activeHeroMission: 'free_roam',
      oxygenMission: createInitialOxygenMissionSnapshot('idle'),
      immuneMission: createInitialImmuneMissionSnapshot('idle'),
      plateletMission: createInitialPlateletMissionSnapshot('idle'),
      waveDefenseMission: createInitialWaveDefenseSnapshot('idle'),
      bossFightMission: createInitialBossFightSnapshot(
        storeSnapshot.selectedBossId,
        'idle',
      ),
      abcdeMission: createInitialAbcdeMissionSnapshot('idle'),
      lastEarnedBioPoints: 0,
      lastEarnedXp: 0,
      justLeveledUp: false,
    };
    emitChange();
  },

  updateOxygenMission(snapshot: OxygenMissionSnapshot) {
    if (storeSnapshot.activeHeroMission !== 'oxygen_courier') return;
    const prevStatus = storeSnapshot.oxygenMission.status;
    let nextBioPoints = storeSnapshot.bioPoints;
    let nextLastEarned = storeSnapshot.lastEarnedBioPoints;
    const runKey = getCurrentMissionRunKey(storeSnapshot);

    if (
      prevStatus === 'playing' &&
      (snapshot.status === 'victory' || snapshot.status === 'timeout') &&
      runKey &&
      lastAwardedRunKey !== runKey
    ) {
      lastAwardedRunKey = runKey;
      const earned = computeMissionRewardBioPoints(
        snapshot.score,
        snapshot.stars,
        snapshot.status === 'victory',
      );
      nextBioPoints = storeSnapshot.bioPoints + earned;
      nextLastEarned = earned;
      savePersistedState({ bioPoints: nextBioPoints });
    }

    storeSnapshot = {
      ...storeSnapshot,
      oxygenMission: snapshot,
      bioPoints: nextBioPoints,
      lastEarnedBioPoints: nextLastEarned,
    };
    emitChange();
  },

  updateImmuneMission(snapshot: ImmuneMissionSnapshot) {
    if (storeSnapshot.activeHeroMission !== 'immune_patrol') return;
    const prevStatus = storeSnapshot.immuneMission.status;
    let nextBioPoints = storeSnapshot.bioPoints;
    let nextLastEarned = storeSnapshot.lastEarnedBioPoints;
    const runKey = getCurrentMissionRunKey(storeSnapshot);

    if (
      prevStatus === 'playing' &&
      (snapshot.status === 'victory' || snapshot.status === 'timeout') &&
      runKey &&
      lastAwardedRunKey !== runKey
    ) {
      lastAwardedRunKey = runKey;
      const earned = computeMissionRewardBioPoints(
        snapshot.score,
        snapshot.stars,
        snapshot.status === 'victory',
      );
      nextBioPoints = storeSnapshot.bioPoints + earned;
      nextLastEarned = earned;
      savePersistedState({ bioPoints: nextBioPoints });
    }

    storeSnapshot = {
      ...storeSnapshot,
      immuneMission: snapshot,
      bioPoints: nextBioPoints,
      lastEarnedBioPoints: nextLastEarned,
    };
    emitChange();
  },

  updatePlateletMission(snapshot: PlateletMissionSnapshot) {
    if (storeSnapshot.activeHeroMission !== 'platelet_rescue') return;
    const prevStatus = storeSnapshot.plateletMission.status;
    let nextBioPoints = storeSnapshot.bioPoints;
    let nextLastEarned = storeSnapshot.lastEarnedBioPoints;
    const runKey = getCurrentMissionRunKey(storeSnapshot);

    if (
      prevStatus === 'playing' &&
      (snapshot.status === 'victory' || snapshot.status === 'timeout') &&
      runKey &&
      lastAwardedRunKey !== runKey
    ) {
      lastAwardedRunKey = runKey;
      const earned = computeMissionRewardBioPoints(
        snapshot.score,
        snapshot.stars,
        snapshot.status === 'victory',
      );
      nextBioPoints = storeSnapshot.bioPoints + earned;
      nextLastEarned = earned;
      savePersistedState({ bioPoints: nextBioPoints });
    }

    storeSnapshot = {
      ...storeSnapshot,
      plateletMission: snapshot,
      bioPoints: nextBioPoints,
      lastEarnedBioPoints: nextLastEarned,
    };
    emitChange();
  },

  updateWaveDefenseMission(snapshot: WaveDefenseSnapshot) {
    if (storeSnapshot.activeHeroMission !== 'wave_defense') return;
    const prevStatus = storeSnapshot.waveDefenseMission.status;
    let nextBioPoints = storeSnapshot.bioPoints;
    let nextLastEarned = storeSnapshot.lastEarnedBioPoints;
    const runKey = getCurrentMissionRunKey(storeSnapshot);

    if (
      prevStatus === 'playing' &&
      (snapshot.status === 'victory' || snapshot.status === 'timeout') &&
      runKey &&
      lastAwardedRunKey !== runKey
    ) {
      lastAwardedRunKey = runKey;
      const earned = computeMissionRewardBioPoints(
        snapshot.score,
        snapshot.stars,
        snapshot.status === 'victory',
      );
      nextBioPoints = storeSnapshot.bioPoints + earned;
      nextLastEarned = earned;
      savePersistedState({ bioPoints: nextBioPoints });
    }

    storeSnapshot = {
      ...storeSnapshot,
      waveDefenseMission: snapshot,
      bioPoints: nextBioPoints,
      lastEarnedBioPoints: nextLastEarned,
    };
    emitChange();
  },

  updateBossFightMission(snapshot: BossFightSnapshot) {
    if (storeSnapshot.activeHeroMission !== 'boss_fight') return;
    const prevStatus = storeSnapshot.bossFightMission.status;
    let nextBioPoints = storeSnapshot.bioPoints;
    let nextLastEarned = storeSnapshot.lastEarnedBioPoints;
    const runKey = getCurrentMissionRunKey(storeSnapshot);

    if (
      prevStatus === 'playing' &&
      (snapshot.status === 'victory' || snapshot.status === 'timeout') &&
      runKey &&
      lastAwardedRunKey !== runKey
    ) {
      lastAwardedRunKey = runKey;
      const earned = computeMissionRewardBioPoints(
        snapshot.score,
        snapshot.stars,
        snapshot.status === 'victory',
      );
      nextBioPoints = storeSnapshot.bioPoints + earned;
      nextLastEarned = earned;
      savePersistedState({ bioPoints: nextBioPoints });
    }

    storeSnapshot = {
      ...storeSnapshot,
      bossFightMission: snapshot,
      bioPoints: nextBioPoints,
      lastEarnedBioPoints: nextLastEarned,
    };
    emitChange();
  },

  updateAbcdeMission(snapshot: AbcdeMissionSnapshot) {
    if (storeSnapshot.activeHeroMission !== 'abcde') return;
    const prevStatus = storeSnapshot.abcdeMission.status;
    let nextBioPoints = storeSnapshot.bioPoints;
    let nextLastEarned = storeSnapshot.lastEarnedBioPoints;
    const runKey = getCurrentMissionRunKey(storeSnapshot);

    if (
      prevStatus === 'playing' &&
      (snapshot.status === 'victory' || snapshot.status === 'timeout') &&
      runKey &&
      lastAwardedRunKey !== runKey
    ) {
      lastAwardedRunKey = runKey;
      const earned = computeMissionRewardBioPoints(
        snapshot.score,
        snapshot.stars,
        snapshot.status === 'victory',
      );
      nextBioPoints = storeSnapshot.bioPoints + earned;
      nextLastEarned = earned;
      savePersistedState({ bioPoints: nextBioPoints });
    }

    storeSnapshot = {
      ...storeSnapshot,
      abcdeMission: snapshot,
      bioPoints: nextBioPoints,
      lastEarnedBioPoints: nextLastEarned,
    };
    emitChange();
  },

  startCprAedMission() {
    storeSnapshot = {
      ...storeSnapshot,
      ...CLOSED_OVERLAYS,
      isZenMode: false,
      isOnboardingOpen: false,
      screen: 'playing',
      activeGameMode: 'hero_arena',
      selectedHero: 'rbc',
      activeHeroMission: 'cpr_aed',
      cprAedMission: createInitialCprAedMissionSnapshot('playing'),
      cprAedMissionRunNonce: storeSnapshot.cprAedMissionRunNonce + 1,
      lastEarnedBioPoints: 0,
      lastEarnedXp: 0,
      justLeveledUp: false,
    };
    bioAudioEngine.unlock();
    bioAudioEngine.setPlaybackActive(true);
    emitChange();
  },

  updateCprAedMission(snapshot: CprAedMissionSnapshot) {
    if (storeSnapshot.activeHeroMission !== 'cpr_aed') return;
    const prevStatus = storeSnapshot.cprAedMission.status;
    let nextBioPoints = storeSnapshot.bioPoints;
    let nextLastEarned = storeSnapshot.lastEarnedBioPoints;
    const runKey = getCurrentMissionRunKey(storeSnapshot);
    if (
      prevStatus === 'playing' &&
      (snapshot.status === 'victory' || snapshot.status === 'timeout') &&
      runKey &&
      lastAwardedRunKey !== runKey
    ) {
      lastAwardedRunKey = runKey;
      const earned = computeMissionRewardBioPoints(
        snapshot.score,
        snapshot.stars,
        snapshot.status === 'victory',
      );
      nextBioPoints += earned;
      nextLastEarned = earned;
      savePersistedState({ bioPoints: nextBioPoints });
    }
    storeSnapshot = {
      ...storeSnapshot,
      cprAedMission: snapshot,
      bioPoints: nextBioPoints,
      lastEarnedBioPoints: nextLastEarned,
    };
    emitChange();
  },

  setSkillTreeOpen(open: boolean) {
    if (storeSnapshot.isSkillTreeOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isSkillTreeOpen: open,
    };
    emitChange();
  },

  awardMissionBioPoints(score: number, stars: number, isVictory: boolean) {
    const runKey = getCurrentMissionRunKey(storeSnapshot);
    if (!runKey || lastAwardedRunKey === runKey) {
      return;
    }
    lastAwardedRunKey = runKey;
    const earned = computeMissionRewardBioPoints(score, stars, isVictory);
    const nextBioPoints = storeSnapshot.bioPoints + earned;
    storeSnapshot = {
      ...storeSnapshot,
      bioPoints: nextBioPoints,
      lastEarnedBioPoints: earned,
    };
    savePersistedState({ bioPoints: nextBioPoints });
    emitChange();
  },

  upgradeSkill(branchId: SkillBranchId): boolean {
    const currentLevel = clampSkillLevel(storeSnapshot.skillLevels[branchId]);
    if (currentLevel >= SKILL_MAX_LEVEL) {
      return false;
    }
    const cost = getNextSkillCost(currentLevel);
    if (cost === null || storeSnapshot.bioPoints < cost) {
      return false;
    }
    const nextBioPoints = storeSnapshot.bioPoints - cost;
    const nextSkillLevels: SkillLevels = {
      ...storeSnapshot.skillLevels,
      [branchId]: currentLevel + 1,
    };
    storeSnapshot = {
      ...storeSnapshot,
      bioPoints: nextBioPoints,
      skillLevels: nextSkillLevels,
    };
    savePersistedState({
      bioPoints: nextBioPoints,
      skillLevels: nextSkillLevels,
    });
    bioAudioEngine.playSuccessCue();
    emitChange();
    return true;
  },

  setProfileModalOpen(open: boolean) {
    if (storeSnapshot.isProfileModalOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isProfileModalOpen: open,
    };
    emitChange();
  },

  setHallOfFameOpen(open: boolean) {
    if (storeSnapshot.isHallOfFameOpen === open && !open) return;
    storeSnapshot = {
      ...storeSnapshot,
      ...(open ? { ...CLOSED_OVERLAYS, isZenMode: false } : {}),
      isHallOfFameOpen: open,
    };
    emitChange();
  },

  updateTraineeIdentity(
    displayName: string,
    studentCode: string,
    traineeClass: TraineeClass,
  ) {
    const nextProfile: TraineeProfile = sanitizeTraineeProfile({
      ...storeSnapshot.traineeProfile,
      displayName: displayName.trim().slice(0, 64),
      studentCode: studentCode.trim().slice(0, 32),
      traineeClass,
    });
    storeSnapshot = {
      ...storeSnapshot,
      traineeProfile: nextProfile,
    };
    savePersistedState({ traineeProfile: nextProfile });
    emitChange();
  },

  recordMissionProgress(
    missionId: TraineeMissionId,
    score: number,
    stars: 0 | 1 | 2 | 3,
    isVictory: boolean,
    bpEarned: number,
  ) {
    const runKey = getCurrentMissionRunKey(storeSnapshot);
    if (!runKey || lastRecordedProgressRunKey === runKey) {
      return;
    }
    lastRecordedProgressRunKey = runKey;

    const prevProfile = storeSnapshot.traineeProfile;
    const prevLevel = computeXpProgress(prevProfile.xp).level;
    const xpEarned = computeMissionXpEarned(score, stars, isVictory);
    const nextXp = prevProfile.xp + xpEarned;
    const nextLevel = computeXpProgress(nextXp).level;
    const justLeveledUp = nextLevel > prevLevel;

    const safeScore = Math.max(0, Math.round(score));
    const safeBp = Math.max(0, Math.round(bpEarned));
    const entry: TraineeActivityLogEntry = {
      id: `${runKey}:${Date.now()}`,
      timestamp: Date.now(),
      missionId,
      outcome: isVictory ? 'victory' : 'timeout',
      score: safeScore,
      stars,
      xpEarned,
      bpEarned: safeBp,
    };

    const nextProfile: TraineeProfile = {
      ...prevProfile,
      xp: nextXp,
      totalMissions: prevProfile.totalMissions + 1,
      victories: prevProfile.victories + (isVictory ? 1 : 0),
      bestScore: Math.max(prevProfile.bestScore, safeScore),
      activityLog: [entry, ...prevProfile.activityLog].slice(
        0,
        MAX_ACTIVITY_LOG_ENTRIES,
      ),
    };

    storeSnapshot = {
      ...storeSnapshot,
      traineeProfile: nextProfile,
      lastEarnedXp: xpEarned,
      justLeveledUp,
    };
    savePersistedState({ traineeProfile: nextProfile });
    emitChange();
  },

  setGuideCompanionEnabled(enabled: boolean) {
    savePersistedState({ isGuideCompanionEnabled: enabled });
    if (storeSnapshot.isGuideCompanionEnabled === enabled) return;
    storeSnapshot = {
      ...storeSnapshot,
      isGuideCompanionEnabled: enabled,
    };
    emitChange();
  },

  resetStore() {
    const persisted = loadPersistedState();
    const preservedLang = storeSnapshot?.language ?? persisted.language ?? 'fa';
    const preservedSex = storeSnapshot?.sex ?? persisted.sex ?? 'male';
    const preservedExperienceMode: ExperienceMode =
      storeSnapshot?.experienceMode ?? persisted.experienceMode ?? 'explore';
    const preservedQuality =
      storeSnapshot?.graphicsQuality ?? persisted.quality ?? 'medium';
    const preservedFpsCap: FpsCap =
      storeSnapshot?.fpsCap ?? (persisted.fpsCap === 30 ? 30 : 60);
    const preservedAutoOptimize =
      storeSnapshot?.autoOptimizeMobile ??
      persisted.autoOptimizeMobile ??
      true;
    const preservedShowPerfStats =
      storeSnapshot?.showPerformanceStats ??
      persisted.showPerformanceStats ??
      false;
    const preservedGuideCompanion =
      storeSnapshot?.isGuideCompanionEnabled ??
      persisted.isGuideCompanionEnabled ??
      true;
    const preservedCompleted =
      storeSnapshot?.completedScenarios ?? persisted.completedScenarios ?? [];
    const preservedOnboarding =
      storeSnapshot?.hasCompletedOnboarding ??
      persisted.hasCompletedOnboarding ??
      false;
    const preservedBioPoints =
      storeSnapshot?.bioPoints ?? persisted.bioPoints ?? 0;
    const preservedSkillLevels =
      storeSnapshot?.skillLevels ??
      persisted.skillLevels ??
      createDefaultSkillLevels();
    const preservedTraineeProfile =
      storeSnapshot?.traineeProfile ??
      (persisted.traineeProfile
        ? sanitizeTraineeProfile(persisted.traineeProfile)
        : createDefaultTraineeProfile());
    const preservedAudio: PersistedAudioPrefs = {
      soundEnabled:
        storeSnapshot?.soundEnabled ?? DEFAULT_AUDIO_PREFS.soundEnabled,
      soundVolume:
        storeSnapshot?.soundVolume ?? DEFAULT_AUDIO_PREFS.soundVolume,
      audioHeartbeat:
        storeSnapshot?.audioHeartbeat ?? DEFAULT_AUDIO_PREFS.audioHeartbeat,
      audioBreathing:
        storeSnapshot?.audioBreathing ?? DEFAULT_AUDIO_PREFS.audioBreathing,
      audioEcgBeep:
        storeSnapshot?.audioEcgBeep ?? DEFAULT_AUDIO_PREFS.audioEcgBeep,
    };
    storeSnapshot = {
      ...createInitialState(),
      language: preservedLang,
      sex: preservedSex,
      experienceMode: preservedExperienceMode,
      graphicsQuality: preservedQuality,
      fpsCap: preservedFpsCap,
      autoOptimizeMobile: preservedAutoOptimize,
      showPerformanceStats: preservedShowPerfStats,
      completedScenarios: preservedCompleted,
      hasCompletedOnboarding: preservedOnboarding,
      bioPoints: preservedBioPoints,
      lastEarnedBioPoints: 0,
      skillLevels: preservedSkillLevels,
      isSkillTreeOpen: false,
      traineeProfile: preservedTraineeProfile,
      lastEarnedXp: 0,
      justLeveledUp: false,
      isProfileModalOpen: false,
      isHallOfFameOpen: false,
      isEmergencyCampaignOpen: false,
      emergencyCampaign: createInitialEmergencyCampaignState(),
      isClinicalDiagnosticsOpen: false,
      clinicalDiagnostics: createInitialClinicalDiagnosticsState(),
      isClinicalPharmacologyOpen: false,
      clinicalPharmacology: createInitialClinicalPharmacologyState(),
      isClinicalIcuAbgOpen: false,
      clinicalIcuAbg: createInitialClinicalIcuAbgState(),
      isClinicalCardiologyEcgOpen: false,
      clinicalCardiologyEcg: createInitialClinicalCardiologyEcgState(),
      isClinicalNeuroIcuOpen: false,
      clinicalNeuroIcu: createInitialClinicalNeuroIcuState(),
      isClinicalNephrologyOpen: false,
      clinicalNephrology: createInitialClinicalNephrologyState(),
      isClinicalEndocrinologyOpen: false,
      clinicalEndocrinology: createInitialClinicalEndocrinologyState(),
      isClinicalHepatologyGiOpen: false,
      clinicalHepatologyGi: createInitialClinicalHepatologyGiState(),
      isClinicalHematologyImmOpen: false,
      clinicalHematologyImm: createInitialClinicalHematologyImmState(),
      isClinicalToxicologyOpen: false,
      clinicalToxicology: createInitialClinicalToxicologyState(),
      isClinicalInfectiousSepsisOpen: false,
      clinicalInfectiousSepsis: createInitialClinicalInfectiousSepsisState(),
      isClinicalTraumaBurnsOpen: false,
      clinicalTraumaBurns: createInitialClinicalTraumaBurnsState(),
      isClinicalObstetricsOpen: false,
      clinicalObstetrics: createInitialClinicalObstetricsState(),
      isClinicalPediatricsNicuOpen: false,
      clinicalPediatricsNicu: createInitialClinicalPediatricsNicuState(),
      isClinicalPerioperativeAnesthesiaOpen: false,
      clinicalPerioperativeAnesthesia: createInitialClinicalPerioperativeAnesthesiaState(),
      isClinicalOncologyEmergenciesOpen: false,
      clinicalOncologyEmergencies: createInitialClinicalOncologyEmergenciesState(),
      isClinicalVascularEmergenciesOpen: false,
      clinicalVascularEmergencies: createInitialClinicalVascularEmergenciesState(),
      isClinicalEnvironmentalEmergenciesOpen: false,
      clinicalEnvironmentalEmergencies:
        createInitialClinicalEnvironmentalEmergenciesState(),
      isClinicalAutoimmuneRheumOpen: false,
      clinicalAutoimmuneRheum:
        createInitialClinicalAutoimmuneRheumState(),
      isClinicalCriticalCareModsOpen: false,
      clinicalCriticalCareMods:
        createInitialClinicalCriticalCareModsState(),
      isClinicalTransplantImmOpen: false,
      clinicalTransplantImm: createInitialClinicalTransplantImmState(),
      isClinicalPulmPhOpen: false,
      clinicalPulmPh: createInitialClinicalPulmPhState(),
      isClinicalNeuromuscularAutoOpen: false,
      clinicalNeuromuscularAuto: createInitialClinicalNeuromuscularAutoState(),
      isClinicalUrologyPelvicOpen: false,
      clinicalUrologyPelvic: createInitialClinicalUrologyPelvicState(),
      isClinicalOphthalmologyEntOpen: false,
      clinicalOphthalmologyEnt: createInitialClinicalOphthalmologyEntState(),
      isClinicalPsychiatryNeuroOpen: false,
      clinicalPsychiatryNeuro: createInitialClinicalPsychiatryNeuroState(),
      isClinicalOrthopedicsSpineOpen: false,
      clinicalOrthopedicsSpine: createInitialClinicalOrthopedicsSpineState(),
      isGuideCompanionEnabled: preservedGuideCompanion,
      isOnboardingOpen: false,
      onboardingStep: 0,
      isZenMode: false,
      activeGameMode: 'simulator',
      codeRedPerspective: 'external_body',
      activeCodeRedAction: null,
      codeRedDiveNonce: 0,
      selectedHero: 'wbc',
      activeHeroMission: 'free_roam',
      oxygenMission: createInitialOxygenMissionSnapshot('idle'),
      oxygenMissionRunNonce: 0,
      immuneMission: createInitialImmuneMissionSnapshot('idle'),
      immuneMissionRunNonce: 0,
      plateletMission: createInitialPlateletMissionSnapshot('idle'),
      plateletMissionRunNonce: 0,
      waveDefenseMission: createInitialWaveDefenseSnapshot('idle'),
      waveDefenseMissionRunNonce: 0,
      selectedBossId: 'thrombus_clot',
      bossFightMission: createInitialBossFightSnapshot('thrombus_clot', 'idle'),
      bossFightMissionRunNonce: 0,
      abcdeMission: createInitialAbcdeMissionSnapshot('idle'),
      abcdeMissionRunNonce: 0,
      soundEnabled: preservedAudio.soundEnabled,
      soundVolume: preservedAudio.soundVolume,
      audioHeartbeat: preservedAudio.audioHeartbeat,
      audioBreathing: preservedAudio.audioBreathing,
      audioEcgBeep: preservedAudio.audioEcgBeep,
      ...actions,
    };
    syncDocumentLanguage(preservedLang);
    syncAudioEngineFromPrefs(preservedAudio);
    bioAudioEngine.setPlaybackActive(false);
    emitChange();
  },
};

let storeSnapshot: GameStore = {
  ...createInitialState(),
  ...actions,
};

export const gameStore = {
  getState: (): GameStore => storeSnapshot,
  subscribe: (listener: Listener): (() => void) => {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};

export function useGameStore(): GameStore;
export function useGameStore<T>(selector: (state: GameStore) => T): T;
export function useGameStore<T>(selector?: (state: GameStore) => T): GameStore | T {
  return useSyncExternalStore(
    gameStore.subscribe,
    () => (selector ? selector(gameStore.getState()) : gameStore.getState()),
    () => (selector ? selector(gameStore.getState()) : gameStore.getState()),
  );
}
