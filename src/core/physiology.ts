import { useSyncExternalStore } from 'react';
import type { AnatomySex, BiologicalSystemId } from './gameStore';
import { getSexProfile } from '../data/sexProfiles';
import {
  type ActiveDominoLink,
  type SystemHealthSnapshot,
  applyWholeBodyDominoCoupling,
  computeActiveDominoLinks,
  computeSystemHealthMatrix,
} from './dominoMatrix';

const EMPTY_DOMINO_LINKS: ActiveDominoLink[] = [];
const DOMINO_MATRIX_REFRESH_INTERVAL_SEC = 0.125; // ~8 Hz throttled cache refresh

export type PhysiologyStatus = 'healthy' | 'stressed' | 'critical' | 'arrest';

export type SkinCondition = 'healthy' | 'cut' | 'burn';

export type BoneCondition = 'healthy' | 'fracture' | 'osteoporosis';

export type MuscleExertion = 'rest' | 'exercise' | 'fatigue';

export type CardiacStage = 'atrial_systole' | 'ventricular_systole' | 'diastole';

export type HeartSoundCue = 'lub' | 'dub' | null;

export type RhythmTestMode = 'normal' | 'slow' | 'fast';

export type ECGRhythm = 'normal' | 'arrhythmia' | 'arrest';

export type BreathStage = 'inhale' | 'exhale';

export type RespiratoryCondition = 'healthy' | 'smoke' | 'asthma';

export type NeuralCondition = 'healthy' | 'ischemia' | 'stress' | 'sedated';

export type PathogenType = 'none' | 'bacteria' | 'virus';

export type FemaleCyclePhase = 'follicular' | 'ovulatory' | 'luteal';

export type SystemId = BiologicalSystemId;

export type DeathCauseCode =
  | 'cardiac_arrest'
  | 'brain_death'
  | 'hemorrhagic_shock'
  | 'hypoxic_failure'
  | 'multi_organ_failure';

export interface DeathCauseReport {
  code: DeathCauseCode;
  titleFa: string;
  titleEn: string;
  reportFa: string;
  reportEn: string;
  failedSystems: SystemId[];
}

export interface DominoAlert {
  id: string;
  source:
    | 'respiratory'
    | 'circulatory'
    | 'nervous'
    | 'urinary'
    | 'digestive'
    | 'immune'
    | 'endocrine';
  target:
    | 'respiratory'
    | 'circulatory'
    | 'nervous'
    | 'urinary'
    | 'digestive'
    | 'immune'
    | 'endocrine';
  messageFa: string;
  messageEn?: string;
  severity: 'warning' | 'critical';
}

export interface PhysiologyBaseline {
  bpm: number;
  oxygen: number;
  systolic: number;
  diastolic: number;
  temp: number;
  pH: number;
  hydration: number;
  bloodVolumeLiters: number;
  respiratoryRate: number;
}

export interface PhysiologySnapshot {
  sex: AnatomySex;
  bpm: number;
  oxygen: number;
  systolic: number;
  diastolic: number;
  temp: number;
  pH: number;
  hydration: number;
  bloodVolumeLiters: number;
  targetBpm: number;
  status: PhysiologyStatus;
  pulse: number;
  elapsedTime: number;
  skinCondition: SkinCondition;
  woundSeverity: number;
  isHealingBoosted: boolean;
  boneDensity: number;
  boneCondition: BoneCondition;
  fractureSeverity: number;
  isBoneHealingBoosted: boolean;
  muscleExertion: MuscleExertion;
  lacticAcid: number;
  muscleEnergy: number;
  cardiacPhase: number;
  atrialContraction: number;
  ventricularContraction: number;
  avValvesOpen: number;
  semilunarValvesOpen: number;
  cardiacStage: CardiacStage;
  heartSoundCue: HeartSoundCue;
  rhythmTestMode: RhythmTestMode;
  ecgRhythm: ECGRhythm;
  hypoxiaTestActive: boolean;
  plaqueLevel: number;
  clotSeverity: number;
  stentDeployed: boolean;
  vesselObstruction: number;
  respiratoryRate: number;
  breathPhase: number;
  lungExpansion: number;
  breathStage: BreathStage;
  respiratoryCondition: RespiratoryCondition;
  smokeExposure: number;
  bronchoconstriction: number;
  oxygenTherapyActive: boolean;
  lungEfficiency: number;
  cardiacOutputIndex: number;
  dominoAlerts: DominoAlert[];
  neuralCondition: NeuralCondition;
  cerebralPerfusion: number;
  stressLevel: number;
  digestiveActivity: number;
  peristalsisPhase: number;
  bloodGlucose: number;
  insulinLevel: number;
  bileFlow: number;
  liverDetoxLoad: number;
  hydrationLevel: number;
  renalFiltrationRate: number;
  bladderFill: number;
  kidneyStoneSeverity: number;
  bloodViscosity: number;
  metabolicStress: number;
  infectionLevel: number;
  immuneActivation: number;
  pathogenType: PathogenType;
  pathogenCount: number;
  phagocytosedCount: number;
  vesselTearSeverity: number;
  coagulationProgress: number;
  adrenalineLevel: number;
  thyroidLevel: number;
  cellularEnergy: number;
  testosteroneLevel: number;
  estrogenLevel: number;
  progesteroneLevel: number;
  femaleCyclePhase: FemaleCyclePhase;
  vitalityScore: number;
  isDeceased: boolean;
  deathCause: DeathCauseReport | null;
  peakHealthScore: number;
  isPeakHealth: boolean;
  lungCapacityBonus: number;
  immuneResilience: number;
}

type PhysiologyListener = () => void;

const MAX_DT_SECONDS = 0.1;
const BASELINE_SMOOTHING_RATE = 1.8;
const HYPOXIA_OXYGEN_SMOOTHING_RATE = 3.4;
const HYPOXIA_TARGET_OXYGEN = 76.0;
const NORMAL_TARGET_OXYGEN = 98.0;
const OXYGEN_THERAPY_TARGET_OXYGEN = 99.0;
const SMOKE_TARGET_OXYGEN = 85.0;
const ASTHMA_TARGET_OXYGEN = 79.0;
const TARGET_SMOKE_EXPOSURE = 85;
const TARGET_SMOKE_BRONCHOCONSTRICTION = 35;
const TARGET_ASTHMA_BRONCHOCONSTRICTION = 88;
const RESPIRATORY_PATHOLOGY_SMOOTHING_RATE = 3.8;
const BRONCHODILATOR_RECOVERY_SMOOTHING_RATE = 6.8;
const HYPOXIA_COMPENSATORY_BPM_BUMP = 14;
const HYPOXIA_COMPENSATORY_RR_BUMP = 7.5;
const RESPIRATORY_RATE_SMOOTHING = 2.6;
const ARREST_BREATH_DECAY_RATE = 4.8;
const NATURAL_SKIN_HEAL_RATE = 3;
const BOOSTED_SKIN_HEAL_RATE = 28;
const BURN_MAX_TEMP_DELTA = 0.65;
const DEFAULT_BONE_DENSITY = 96;
const MIN_BONE_DENSITY = 45;
const MAX_BONE_DENSITY = 100;
const OSTEOPOROSIS_BONE_DENSITY = 52;
const TARGET_BOOSTED_BONE_DENSITY = 98;
const NATURAL_FRACTURE_HEAL_RATE = 2;
const BOOSTED_FRACTURE_HEAL_RATE = 26;
const BOOSTED_BONE_DENSITY_RECOVERY_RATE = 14;
const FRACTURE_BPM_STRESS_BUMP = 14;
const FRACTURE_BPM_STRESS_DECAY = 0.55;
const DEFAULT_LACTIC_ACID = 5;
const DEFAULT_MUSCLE_ENERGY = 100;
const EXERCISE_LACTIC_BUILD_RATE = 6;
const EXERCISE_ENERGY_DRAIN_RATE = 5;
const REST_LACTIC_CLEAR_RATE = 18;
const REST_ENERGY_RECOVERY_RATE = 20;
const FATIGUE_LACTIC_CLEAR_RATE = 2;
const FATIGUE_LACTIC_THRESHOLD = 85;
const FATIGUE_ENERGY_THRESHOLD = 15;
const FATIGUE_AUTO_CLEAR_THRESHOLD = 30;
const MUSCLE_OFFSET_SMOOTHING_RATE = 2.1;
const RHYTHM_MODE_SMOOTHING_RATE = 3.2;
const ARREST_BPM_DECAY_RATE = 4.6;
const VASCULAR_PROGRESSION_SMOOTHING_RATE = 4.2;
const STENT_CLEAR_SMOOTHING_RATE = 6.8;
const VASCULAR_VITALS_SMOOTHING_RATE = 4.5;
const TARGET_ATHEROSCLEROSIS_PLAQUE = 75;
const TARGET_THROMBOSIS_CLOT = 88;
const TARGET_STENT_COMPRESSED_PLAQUE = 10;
const DEFAULT_CEREBRAL_PERFUSION = 98;
const ISCHEMIA_TARGET_PERFUSION = 32;
const DEFAULT_STRESS_LEVEL = 12;
const ACUTE_STRESS_TARGET_LEVEL = 90;
const SEDATED_STRESS_TARGET_LEVEL = 10;
const NEURAL_PATHOLOGY_SMOOTHING_RATE = 3.8;
const SEDATIVE_RECOVERY_SMOOTHING_RATE = 6.4;
const DEFAULT_DIGESTIVE_ACTIVITY = 55;
const STRESS_DIGESTIVE_ACTIVITY = 16;
const SEDATED_DIGESTIVE_ACTIVITY = 84;
const MEAL_DIGESTIVE_ACTIVITY_BOOST = 30;
const DIGESTIVE_MOTILITY_SMOOTHING_RATE = 3.6;
const BASELINE_BLOOD_GLUCOSE = 95;
const MIN_BLOOD_GLUCOSE = 60;
const MAX_BLOOD_GLUCOSE = 260;
const HYPERGLYCEMIA_STRESS_THRESHOLD = 180;
const BASELINE_INSULIN_LEVEL = 28;
const BASELINE_BILE_FLOW = 20;
const BASELINE_LIVER_DETOX_LOAD = 12;
const BASELINE_HYDRATION_LEVEL = 80;
const MIN_HYDRATION_LEVEL = 20;
const MAX_HYDRATION_LEVEL = 100;
const HYDRATED_TARGET_LEVEL = 95;
const DEHYDRATED_TARGET_LEVEL = 32;
const BASELINE_RENAL_GFR = 95;
const MIN_RENAL_GFR = 25;
const MAX_RENAL_GFR = 120;
const HYDRATED_TARGET_GFR = 112;
const DEHYDRATED_TARGET_GFR = 45;
const BASELINE_BLADDER_FILL = 28;
const BLADDER_VOID_TARGET = 5;
const RENAL_SMOOTHING_RATE = 2.4;
const BLADDER_VOID_RATE = 46;
const BASELINE_BLOOD_VISCOSITY = 25;
const KIDNEY_STONE_TARGET_SEVERITY = 85;
const KIDNEY_STONE_TARGET_HYDRATION = 38;
const KIDNEY_STONE_TARGET_GFR = 42;
const KIDNEY_STONE_TARGET_VISCOSITY = 72;
const KIDNEY_TREATMENT_TARGET_GFR = 105;
const KIDNEY_STONE_SMOOTHING_RATE = 3.2;
const KIDNEY_STONE_DISSOLVE_SMOOTHING_RATE = 4.2;
const BLOOD_VISCOSITY_SMOOTHING_RATE = 2.8;
const METABOLIC_COUPLING_SMOOTHING_RATE = 2.2;
const BASELINE_IMMUNE_ACTIVATION = 15;
const TARGET_SYSTEMIC_INFECTION = 80;
const TARGET_BACTERIA_INFECTION = 75;
const TARGET_VIRUS_INFECTION = 82;
const TARGET_PEAK_IMMUNE_ACTIVATION = 90;
const TARGET_VIRUS_IMMUNE_ACTIVATION = 95;
const BACTERIA_FEVER_TARGET_TEMP = 38.9;
const VIRUS_FEVER_TARGET_TEMP = 39.3;
const INITIAL_BACTERIA_COUNT = 45;
const INITIAL_VIRUS_COUNT = 50;
const IMMUNE_PROGRESSION_SMOOTHING_RATE = 2.6;
const IMMUNE_CLEARANCE_SMOOTHING_RATE = 4.2;
const IMMUNE_FEVER_SMOOTHING_RATE = 2.4;
const TARGET_VESSEL_TEAR_SEVERITY = 85;
const INITIAL_TEAR_COAGULATION = 10;
const NATURAL_COAGULATION_BUILD_RATE = 2.6;
const CASCADE_COAGULATION_BUILD_RATE = 34;
const CASCADE_TEAR_SEAL_RATE = 38;
const BLEED_VITALS_SMOOTHING_RATE = 3.8;
const BASELINE_ADRENALINE_LEVEL = 12;
const TARGET_ADRENALINE_SURGE = 92;
const ADRENALINE_HOMEOSTASIS_DECAY_RATE = 0.085;
const BASELINE_THYROID_LEVEL = 50;
const TARGET_HYPERTHYROID_LEVEL = 88;
const BASELINE_CELLULAR_ENERGY = 82;
const RESTORED_CELLULAR_ENERGY = 85;
const INSULIN_DOSE_TARGET_LEVEL = 88;
const INSULIN_DOSE_ACTIVE_DURATION = 7.5;
const INSULIN_ALERT_DURATION = 6.0;
const HORMONAL_SMOOTHING_RATE = 3.2;
const HORMONAL_RESTORE_SMOOTHING_RATE = 4.6;
const MALE_BASELINE_TESTOSTERONE = 78;
const MALE_BASELINE_ESTROGEN = 18;
const MALE_BASELINE_PROGESTERONE = 10;
const FEMALE_BASELINE_TESTOSTERONE = 16;
const FEMALE_BASELINE_ESTROGEN = 72;
const FEMALE_BASELINE_PROGESTERONE = 42;
const MALE_DEFICIT_TESTOSTERONE = 22;
const FEMALE_DEFICIT_ESTROGEN = 20;
const FEMALE_DEFICIT_PROGESTERONE = 15;
const FEMALE_CYCLE_ALERT_DURATION = 9.0;
const RESUSCITATION_ALERT_DURATION = 6.5;
const VITALITY_RECOVERY_RATE = 14.0;
const PEAK_HEALTH_THRESHOLD = 75;
const BASELINE_IMMUNE_RESILIENCE = 50;
const PEAK_HEALTH_TARGET_LUNG_BONUS = 22;
const MAX_LUNG_CAPACITY_BONUS = 25;
const PEAK_HEALTH_TARGET_IMMUNE_RESILIENCE = 96;
const PEAK_HEALTH_ALERT_DURATION = 7.5;
const PEAK_HEALTH_SMOOTHING_RATE = 1.65;
const PEAK_HEALTH_TARGET_BPM = 56;
const PEAK_HEALTH_TARGET_RR = 11.5;
const PEAK_HEALTH_TARGET_SYSTOLIC = 110;
const PEAK_HEALTH_TARGET_DIASTOLIC = 70;
const PEAK_HEALTH_TARGET_OXYGEN = 99.6;
const PEAK_HEALTH_TARGET_HYDRATION = 94;
const PEAK_HEALTH_TARGET_CELLULAR_ENERGY = 98;
const PEAK_HEALTH_TARGET_GFR = 112;

const DEATH_CAUSE_REPORTS: Record<
  DeathCauseCode,
  Omit<DeathCauseReport, 'code' | 'failedSystems'>
> = {
  cardiac_arrest: {
    titleFa: 'ایست قلبی-تنفسی و توقف پرفیوژن',
    titleEn: 'Cardiopulmonary Arrest & Perfusion Collapse',
    reportFa:
      'توقف ناگهانی انقباض بطنی (آسیستول) باعث افت فوری برون‌ده قلبی به صفر، قطع گردش ریوی و سقوط شدید اکسیژن‌رسانی به مغز و کلیه‌ها شد؛ در نتیجه آسیب غیرقابل‌برگشت سلولی و فروپاشی زنجیره‌ای اندام‌های حیاتی رخ داد.',
    reportEn:
      'Sudden ventricular asystole dropped cardiac output to zero, halting pulmonary circulation and depriving the brain and kidneys of oxygen, triggering irreversible cellular ischemia and vital organ collapse.',
  },
  brain_death: {
    titleFa: 'مرگ مغزی ناشی از ایسکمی و هیپوکسی حاد',
    titleEn: 'Brain Death via Acute Cerebral Ischemia & Hypoxia',
    reportFa:
      'افت شدید خون‌رسانی مغزی هم‌زمان با کمبود حاد اکسیژن شریانی موجب تخریب نورون‌های ساقه مغز و قطع کنترل خودمختار مراکز تنفس و ضربان قلب گردید که به توقف کامل عملکرد حیاتی انجامید.',
    reportEn:
      'Severe cerebral hypoperfusion combined with acute arterial hypoxia destroyed brainstem neural centers, severing autonomic cardiorespiratory regulation and culminating in biological death.',
  },
  hemorrhagic_shock: {
    titleFa: 'شوک هموراژیک و فروپاشی گردش خون',
    titleEn: 'Hemorrhagic Shock & Circulatory Collapse',
    reportFa:
      'خونریزی کنترل‌نشده و افت شدید فشار خون سیستولیک منجر به کاهش بحرانی حجم در گردش، ناکافی شدن پرفیوژن بافتی، اسیدوز متابولیک و در نهایت ایست ثانویه قلب و اندام‌های حیاتی شد.',
    reportEn:
      'Uncontrolled vascular hemorrhage and extreme systolic hypotension depleted circulating blood volume, causing severe tissue hypoperfusion, metabolic acidosis, and terminal cardiopulmonary arrest.',
  },
  hypoxic_failure: {
    titleFa: 'نارسایی تنفسی حاد و هیپوکسی کشنده',
    titleEn: 'Acute Respiratory Failure & Lethal Hypoxia',
    reportFa:
      'افت طولانی‌مدت و بحرانی اکسیژن خون (SpO₂ < 60%) تولید انرژی سلولی (ATP) را در میوکارد و بافت مغز متوقف کرد و باعث اختلال هدایت الکتریکی قلب و ایست زنجیره‌ای اندام‌ها شد.',
    reportEn:
      'Prolonged critical arterial hypoxemia (SpO₂ < 60%) halted aerobic ATP synthesis across the myocardium and brain, provoking hypoxic cardiac arrest and systemic organ failure.',
  },
  multi_organ_failure: {
    titleFa: 'سندرم نارسایی چنداندامی (MODS)',
    titleEn: 'Multiple Organ Dysfunction Syndrome (MODS)',
    reportFa:
      'تجمع هم‌زمان اختلالات شدید در بیش از چهار دستگاه زیستی، مکانیسم‌های جبرانی هموستاز را از کار انداخت و با واکنش دومینویی مخرب به فروپاشی کامل گردش خون و مرگ بیولوژیک انجامید.',
    reportEn:
      'Simultaneous critical failure across four or more biological systems overwhelmed homeostatic compensation, driving a destructive domino cascade into total circulatory collapse.',
  },
};

const RHYTHM_MODE_TARGET_BPM: Record<Exclude<RhythmTestMode, 'normal'>, number> = {
  slow: 45,
  fast: 130,
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function computeDerivedVesselObstruction(
  plaqueLevel: number,
  clotSeverity: number,
  stentDeployed: boolean,
): number {
  const pNorm = clamp(plaqueLevel / 100, 0, 1);
  const cNorm = clamp(clotSeverity / 100, 0, 1);
  // Combine parietal plaque lumen narrowing with acute intraluminal thrombus blockage
  const combinedNorm = 1 - (1 - pNorm * 0.82) * (1 - cNorm * 0.9);
  const rawObstruction = clamp(combinedNorm * 100, 0, 100);
  // Expandable metallic stent scaffold sharply reopens the lumen bore
  const effectiveObstruction = stentDeployed
    ? rawObstruction * 0.32
    : rawObstruction;
  return roundTo(clamp(effectiveObstruction, 0, 100), 1);
}

function computeDerivedLungEfficiency(
  smokeExposure: number,
  bronchoconstriction: number,
  oxygenTherapyActive: boolean,
): number {
  const smokePenalty = clamp(smokeExposure, 0, 100) * 0.48;
  const bronchoPenalty = clamp(bronchoconstriction, 0, 100) * 0.72;
  const combinedPenalty = Math.max(
    smokePenalty + bronchoPenalty * 0.55,
    bronchoPenalty + smokePenalty * 0.45,
  );
  const rawEfficiency = clamp(100 - combinedPenalty, 5, 100);
  const effectiveEfficiency = oxygenTherapyActive
    ? Math.max(92, rawEfficiency + (100 - rawEfficiency) * 0.85)
    : rawEfficiency;
  return roundTo(clamp(effectiveEfficiency, 0, 100), 1);
}

function computeDerivedCardiacOutputIndex(
  vesselObstruction: number,
  clotSeverity: number,
  ecgRhythm: ECGRhythm,
  status: PhysiologyStatus,
  bpm: number,
): number {
  if (ecgRhythm === 'arrest' || status === 'arrest' || bpm <= 0) {
    return 0;
  }
  const obstructionPenalty = clamp(vesselObstruction, 0, 100) * 0.56;
  const acuteThrombusPenalty =
    clotSeverity > 25 ? (clotSeverity - 25) * 0.24 : 0;
  const arrhythmiaPenalty = ecgRhythm === 'arrhythmia' ? 36 : 0;
  const rawOutput =
    100 - obstructionPenalty - acuteThrombusPenalty - arrhythmiaPenalty;
  return roundTo(clamp(rawOutput, 8, 100), 1);
}

function gaussianWave(x: number, center: number, width: number, amplitude: number): number {
  const delta = (x - center) / width;
  return amplitude * Math.exp(-(delta * delta));
}

/**
 * Phase 24: Clinical P-QRS-T Electrocardiogram (ECG) Waveform Synthesizer.
 * Returns normalized millivolt potential in approximately [-0.45, +1.15].
 */
export function sampleECGVoltage(
  phase: number,
  rhythm: 'normal' | 'arrhythmia' | 'arrest',
  time: number,
): number {
  if (rhythm === 'arrest') {
    // Isoelectric flatline with tiny residual amplifier micro-noise
    const microNoise =
      0.012 * Math.sin(time * 21.3) +
      0.008 * Math.cos(time * 47.9) +
      0.005 * Math.sin(time * 83.1);
    return clamp(microNoise, -0.04, 0.04);
  }

  const normalizedPhase = ((phase % 1) + 1) % 1;

  if (rhythm === 'arrhythmia') {
    // Irregular ectopic rhythm: coarse fibrillatory baseline (missing P-waves),
    // warped QRS timing jitter, and intermittent premature ectopic complexes
    const phaseJitter =
      0.055 * Math.sin(time * 4.3) + 0.032 * Math.cos(time * 7.9 + 1.1);
    const p = ((normalizedPhase + phaseJitter) % 1 + 1) % 1;

    const fibrillatoryBaseline =
      0.055 * Math.sin(time * 19.5) +
      0.04 * Math.cos(time * 31.2 + 0.7) +
      0.028 * Math.sin(time * 49.8);

    const ectopicMod = Math.sin(time * 1.9 + 0.4) * Math.cos(time * 3.1);
    const isEctopicPVC = ectopicMod > 0.48;

    if (isEctopicPVC) {
      // Wide, bizarre Premature Ventricular Contraction (PVC) with discordant T-wave
      const qWave = gaussianWave(p, 0.165, 0.013, -0.22);
      const rWave = gaussianWave(p, 0.198, 0.018, 0.92);
      const sWave = gaussianWave(p, 0.242, 0.022, -0.44);
      const invertedTWave = gaussianWave(p, 0.41, 0.052, -0.24);
      return clamp(
        fibrillatoryBaseline + qWave + rWave + sWave + invertedTWave,
        -0.65,
        1.15,
      );
    }

    const rAmpJitter = 0.86 + 0.18 * Math.sin(time * 5.7);
    const qWave = gaussianWave(p, 0.176, 0.008, -0.15);
    const rWave = gaussianWave(p, 0.2, 0.0105, rAmpJitter);
    const sWave = gaussianWave(p, 0.226, 0.0095, -0.27);
    const tWave = gaussianWave(p, 0.42, 0.04, 0.22);

    return clamp(
      fibrillatoryBaseline + qWave + rWave + sWave + tWave,
      -0.6,
      1.15,
    );
  }

  // Normal Sinus Rhythm (P-QRS-T synced precisely with cardiacPhase):
  // - P wave (~0.10): atrial depolarization
  // - Q dip (~0.176), tall R spike (~0.20), S dip (~0.226): ventricular depolarization (QRS)
  // - T wave (~0.42): ventricular repolarization
  const p = normalizedPhase;
  const pWave = gaussianWave(p, 0.1, 0.025, 0.18);
  const qWave = gaussianWave(p, 0.176, 0.0075, -0.16);
  const rWave = gaussianWave(p, 0.2, 0.0095, 1.0);
  const sWave = gaussianWave(p, 0.226, 0.0085, -0.28);
  const tWave = gaussianWave(p, 0.42, 0.038, 0.28);

  return clamp(pWave + qWave + rWave + sWave + tWave, -0.5, 1.15);
}

function createSexBaseline(sex: AnatomySex): PhysiologyBaseline {
  const profile = getSexProfile(sex);
  const isMale = sex === 'male';

  return {
    bpm: profile.baselineBpm,
    oxygen: 98.0,
    systolic: isMale ? 120 : 116,
    diastolic: isMale ? 80 : 76,
    temp: isMale ? 36.8 : 36.9,
    pH: 7.4,
    hydration: 100,
    bloodVolumeLiters: profile.bloodVolumeLiters,
    respiratoryRate: isMale ? 15 : 16,
  };
}

function evaluatePhysiologyStatus(vitals: {
  bpm: number;
  oxygen: number;
  systolic: number;
  diastolic: number;
  temp: number;
  pH: number;
  hydration: number;
  plaqueLevel?: number;
  clotSeverity?: number;
  stentDeployed?: boolean;
  bronchoconstriction?: number;
  smokeExposure?: number;
  neuralCondition?: NeuralCondition;
  cerebralPerfusion?: number;
  stressLevel?: number;
  bloodGlucose?: number;
  hydrationLevel?: number;
  kidneyStoneSeverity?: number;
  bloodViscosity?: number;
  infectionLevel?: number;
  vesselTearSeverity?: number;
  adrenalineLevel?: number;
  thyroidLevel?: number;
  sexHormoneImbalanceActive?: boolean;
  isPeakHealth?: boolean;
}): PhysiologyStatus {
  const {
    bpm,
    oxygen,
    systolic,
    diastolic,
    temp,
    pH,
    hydration,
    plaqueLevel = 0,
    clotSeverity = 0,
    stentDeployed = false,
    bronchoconstriction = 0,
    smokeExposure = 0,
    neuralCondition = 'healthy',
    cerebralPerfusion = DEFAULT_CEREBRAL_PERFUSION,
    stressLevel = DEFAULT_STRESS_LEVEL,
    bloodGlucose = BASELINE_BLOOD_GLUCOSE,
    hydrationLevel = BASELINE_HYDRATION_LEVEL,
    kidneyStoneSeverity = 0,
    bloodViscosity = BASELINE_BLOOD_VISCOSITY,
    infectionLevel = 0,
    vesselTearSeverity = 0,
    adrenalineLevel = BASELINE_ADRENALINE_LEVEL,
    thyroidLevel = BASELINE_THYROID_LEVEL,
    sexHormoneImbalanceActive = false,
    isPeakHealth = false,
  } = vitals;

  if (
    bpm <= 0 ||
    oxygen < 50 ||
    systolic < 40 ||
    temp < 30.0 ||
    temp > 42.5 ||
    pH < 6.85 ||
    pH > 7.75
  ) {
    return 'arrest';
  }

  if (
    vesselTearSeverity > 55 ||
    infectionLevel > 85 ||
    kidneyStoneSeverity > 60 ||
    neuralCondition === 'ischemia' ||
    cerebralPerfusion < 65 ||
    (!stentDeployed && clotSeverity >= 45) ||
    bronchoconstriction >= 60 ||
    bpm < (isPeakHealth ? 42 : 45) ||
    bpm > 140 ||
    oxygen < 88 ||
    systolic < 80 ||
    systolic > 180 ||
    diastolic < 45 ||
    diastolic > 115 ||
    temp < 35.0 ||
    temp > 39.5 ||
    pH < 7.25 ||
    pH > 7.55 ||
    hydration < 65
  ) {
    return 'critical';
  }

  if (
    vesselTearSeverity > 15 ||
    infectionLevel > 25 ||
    kidneyStoneSeverity > 15 ||
    bloodViscosity > 45 ||
    neuralCondition === 'stress' ||
    stressLevel > 55 ||
    bloodGlucose > HYPERGLYCEMIA_STRESS_THRESHOLD ||
    (!stentDeployed && plaqueLevel >= 35) ||
    bronchoconstriction >= 25 ||
    smokeExposure >= 35 ||
    bpm < (isPeakHealth ? 48 : 55) ||
    bpm > 105 ||
    oxygen < 94 ||
    systolic < 95 ||
    systolic > 140 ||
    diastolic < 60 ||
    diastolic > 90 ||
    temp < 36.1 ||
    temp > 37.6 ||
    pH < 7.35 ||
    pH > 7.45 ||
    hydration < 85 ||
    hydrationLevel < 55 ||
    adrenalineLevel > 45 ||
    thyroidLevel > 72 ||
    thyroidLevel < 30 ||
    sexHormoneImbalanceActive
  ) {
    return 'stressed';
  }

  return 'healthy';
}

function computeCardiacPulse(phase: number): number {
  // Primary systolic upstroke + subtle dicrotic wave in [0, 1]
  const systolicPeak = Math.exp(-(((phase - 0.14) / 0.06) ** 2));
  const dicroticWave = 0.3 * Math.exp(-(((phase - 0.36) / 0.085) ** 2));
  return clamp(systolicPeak + dicroticWave, 0, 1);
}

interface CardiacCycleCurveState {
  atrialContraction: number;
  ventricularContraction: number;
  avValvesOpen: number;
  semilunarValvesOpen: number;
  cardiacStage: CardiacStage;
  heartSoundCue: HeartSoundCue;
}

function computeCardiacCycleBiomechanics(phase: number): CardiacCycleCurveState {
  const p = ((phase % 1) + 1) % 1;

  // Stage 1: Atrial Systole (0.00 - 0.18), peaks smoothly around 0.09
  let atrialContraction = 0;
  if (p < 0.18) {
    const u = p / 0.18;
    atrialContraction = Math.sin(u * Math.PI);
  }

  // Stage 2: Ventricular Systole (0.18 - 0.50), rapid systolic upstroke & relaxation
  let ventricularContraction = 0;
  if (p >= 0.18 && p < 0.5) {
    const u = (p - 0.18) / 0.32;
    ventricularContraction = Math.pow(Math.sin(u * Math.PI), 0.78);
  }

  // AV Valves (Tricuspid & Mitral):
  // Open during diastole & atrial kick, snap shut at S1 "Lub" (~0.18), stay closed through ventricular systole & isovolumetric relaxation (0.18 - 0.55)
  let avValvesOpen = 1;
  if (p >= 0.16 && p < 0.19) {
    avValvesOpen = 1 - smoothstep(0.16, 0.19, p);
  } else if (p >= 0.19 && p < 0.54) {
    avValvesOpen = 0;
  } else if (p >= 0.54 && p < 0.62) {
    avValvesOpen = smoothstep(0.54, 0.62, p);
  } else if (p < 0.16) {
    // Wide open during late atrial kick before S1 closure
    avValvesOpen = 0.92 + 0.08 * Math.sin((p / 0.16) * Math.PI);
  } else {
    avValvesOpen = 1;
  }

  // Semilunar Valves (Pulmonary & Aortic):
  // Open during ventricular ejection (0.20 - 0.48) and snap shut at S2 "Dub" (~0.50)
  let semilunarValvesOpen = 0;
  if (p >= 0.195 && p < 0.24) {
    semilunarValvesOpen = smoothstep(0.195, 0.24, p);
  } else if (p >= 0.24 && p < 0.46) {
    semilunarValvesOpen = 1;
  } else if (p >= 0.46 && p < 0.505) {
    semilunarValvesOpen = 1 - smoothstep(0.46, 0.505, p);
  } else {
    semilunarValvesOpen = 0;
  }

  let cardiacStage: CardiacStage = 'diastole';
  if (p < 0.18) {
    cardiacStage = 'atrial_systole';
  } else if (p < 0.5) {
    cardiacStage = 'ventricular_systole';
  }

  // S1 "lub" cue near 0.18 (AV valve closure) and S2 "dub" cue near 0.50 (Semilunar valve closure)
  let heartSoundCue: HeartSoundCue = null;
  if (p >= 0.165 && p <= 0.245) {
    heartSoundCue = 'lub';
  } else if (p >= 0.485 && p <= 0.565) {
    heartSoundCue = 'dub';
  }

  return {
    atrialContraction: roundTo(clamp(atrialContraction, 0, 1), 3),
    ventricularContraction: roundTo(clamp(ventricularContraction, 0, 1), 3),
    avValvesOpen: roundTo(clamp(avValvesOpen, 0, 1), 3),
    semilunarValvesOpen: roundTo(clamp(semilunarValvesOpen, 0, 1), 3),
    cardiacStage,
    heartSoundCue,
  };
}

export class PhysiologyEngine {
  public sex: AnatomySex;
  public bpm: number;
  public oxygen: number;
  public systolic: number;
  public diastolic: number;
  public temp: number;
  public pH: number;
  public hydration: number;
  public bloodVolumeLiters: number;
  public status: PhysiologyStatus;
  public pulse: number;
  public elapsedTime: number;
  public skinCondition: SkinCondition;
  public woundSeverity: number;
  public isHealingBoosted: boolean;
  public boneDensity: number;
  public boneCondition: BoneCondition;
  public fractureSeverity: number;
  public isBoneHealingBoosted: boolean;
  public muscleExertion: MuscleExertion;
  public lacticAcid: number;
  public muscleEnergy: number;

  // Phase 23: Two-stage cardiac cycle & valve biomechanics state
  public cardiacPhase: number;
  public atrialContraction: number;
  public ventricularContraction: number;
  public avValvesOpen: number;
  public semilunarValvesOpen: number;
  public cardiacStage: CardiacStage;
  public heartSoundCue: HeartSoundCue;
  public rhythmTestMode: RhythmTestMode;

  // Phase 24: ECG rhythm state
  public ecgRhythm: ECGRhythm;

  // Phase 25: Hypoxia test helper state for live RBC oxygenation color shift
  public hypoxiaTestActive: boolean;

  // Phase 26: Vascular pathology & coronary stent intervention state
  public plaqueLevel: number;
  public clotSeverity: number;
  public stentDeployed: boolean;
  public vesselObstruction: number;

  // Phase 27: Respiratory cycle state
  public respiratoryRate: number;
  public breathPhase: number;
  public lungExpansion: number;
  public breathStage: BreathStage;

  // Phase 29: Respiratory pathology & bronchodilator/oxygen therapy intervention state
  public respiratoryCondition: RespiratoryCondition;
  public smokeExposure: number;
  public bronchoconstriction: number;
  public oxygenTherapyActive: boolean;

  // Phase 30: Cardiopulmonary Coupling derived metrics & systemic domino alerts
  public lungEfficiency: number;
  public cardiacOutputIndex: number;
  public dominoAlerts: DominoAlert[];

  // Phase 33: Neurological pathology & autonomic state
  public neuralCondition: NeuralCondition;
  public cerebralPerfusion: number;
  public stressLevel: number;

  // Phase 34: Digestive motility & continuous peristaltic wave state
  public digestiveActivity: number;
  public peristalsisPhase: number;

  // Phase 35: Metabolic, hepatic-pancreatic glucose/insulin, bile & detox state
  public bloodGlucose: number;
  public insulinLevel: number;
  public bileFlow: number;
  public liverDetoxLoad: number;

  // Phase 37: Renal filtration, hydration/dehydration & bladder filling/voiding state
  public hydrationLevel: number;
  public renalFiltrationRate: number;
  public bladderFill: number;

  // Phase 39: Renal stone obstruction & hemoconcentration (blood viscosity) state
  public kidneyStoneSeverity: number;
  public bloodViscosity: number;

  // Phase 40: Unified metabolic-cardiovascular stress index (0-100)
  public metabolicStress: number;

  // Phase 41: Lymphatic & Immune system infection / activation state (0-100)
  public infectionLevel: number;
  public immuneActivation: number;

  // Phase 43: Pathogen invasion, replication & phagocytosis tracking
  public pathogenType: PathogenType;
  public pathogenCount: number;
  public phagocytosedCount: number;

  // Phase 44: Hemostasis, Vessel Wall Tear & Coagulation Cascade state
  public vesselTearSeverity: number;
  public coagulationProgress: number;

  // Phase 46: Hormonal Engine (Adrenaline, Thyroid T3/T4 & Cellular ATP Energy)
  public adrenalineLevel: number;
  public thyroidLevel: number;
  public cellularEnergy: number;

  // Phase 47: Sex-Hormone Profiles (Testosterone, Estrogen, Progesterone & Female Cycle)
  public testosteroneLevel: number;
  public estrogenLevel: number;
  public progesteroneLevel: number;
  public femaleCyclePhase: FemaleCyclePhase;

  // Phase 52: Organ Failure Cascade, Biological Death & CPR Resuscitation state
  public vitalityScore: number;
  public isDeceased: boolean;
  public deathCause: DeathCauseReport | null;

  // Phase 53: Peak Health & Physiological Optimization System
  public peakHealthScore: number;
  public isPeakHealth: boolean;
  public lungCapacityBonus: number;
  public immuneResilience: number;

  private currentBaseline: PhysiologyBaseline;
  private targetBaseline: PhysiologyBaseline;
  private fractureStressBpm: number;
  private muscleBpmOffset: number;
  private muscleTempOffset: number;
  private musclePhOffset: number;
  private rhythmBpmOffset: number;
  private hypoxiaBpmOffset: number;
  private targetPlaqueLevel: number;
  private targetClotSeverity: number;
  private vascularSystolicOffset: number;
  private vascularDiastolicOffset: number;
  private vascularOxygenOffset: number;
  private vascularBpmOffset: number;
  private targetSmokeExposure: number;
  private targetBronchoconstriction: number;
  private respiratoryBpmOffset: number;
  private respiratorySystolicOffset: number;
  private targetCerebralPerfusion: number;
  private targetStressLevel: number;
  private neuralBpmOffset: number;
  private neuralSystolicOffset: number;
  private neuralDiastolicOffset: number;
  private mealActivityBoost: number;
  private glucoseAbsorptionReserve: number;
  private bileSurgeReserve: number;
  private detoxIncomingReserve: number;
  private targetHydrationLevel: number;
  private dehydrationStressActive: boolean;
  private hydrationBoostReserve: number;
  private bladderVoidingActive: boolean;
  private targetKidneyStoneSeverity: number;
  private kidneyStoneTreatmentActive: boolean;
  private renalBpmOffset: number;
  private renalSystolicOffset: number;
  private renalHydrationHudOffset: number;
  private renalBloodVolumeOffset: number;
  private metabolicBpmOffset: number;
  private metabolicSystolicOffset: number;
  private metabolicTempOffset: number;
  private metabolicDominoAlertActive: boolean;
  private targetInfectionLevel: number;
  private targetImmunePeakActivation: number;
  private targetImmuneFeverTemp: number;
  private immuneClearingActive: boolean;
  private immuneBpmOffset: number;
  private immuneTempOffset: number;
  private coagulationCascadeBoosted: boolean;
  private bleedSystolicOffset: number;
  private bleedBpmOffset: number;
  private adrenalineSurgeReserve: number;
  private targetThyroidLevel: number;
  private insulinDoseActive: boolean;
  private insulinDoseTimer: number;
  private insulinDominoAlertTimer: number;
  private endocrineRestoring: boolean;
  private hormonalBpmOffset: number;
  private hormonalSystolicOffset: number;
  private hormonalTempOffset: number;
  private hormonalRrOffset: number;
  private targetTestosteroneLevel: number;
  private targetEstrogenLevel: number;
  private targetProgesteroneLevel: number;
  private sexHormoneImbalanceActive: boolean;
  private femaleCycleActive: boolean;
  private femaleCycleAlertTimer: number;
  private sexHormoneBpmOffset: number;
  private sexHormoneTempOffset: number;
  private cachedHealthMatrix: SystemHealthSnapshot[];
  private cachedDominoLinks: ActiveDominoLink[];
  private lastDominoMatrixRefreshTime: number;
  private isTickingDominoUpdate: boolean;
  private resuscitationAlertTimer: number;
  private targetPeakHealthScore: number;
  private peakHealthBoostActive: boolean;
  private peakHealthAlertTimer: number;
  private healthyActionMomentum: number;
  private peakBpmOffset: number;
  private peakSystolicOffset: number;
  private peakDiastolicOffset: number;
  private peakRrOffset: number;
  private snapshot: PhysiologySnapshot;
  private readonly listeners = new Set<PhysiologyListener>();

  constructor(initialSex: AnatomySex = 'male') {
    const baseline = createSexBaseline(initialSex);
    this.sex = initialSex;
    this.currentBaseline = { ...baseline };
    this.targetBaseline = { ...baseline };

    this.bpm = baseline.bpm;
    this.oxygen = baseline.oxygen;
    this.systolic = baseline.systolic;
    this.diastolic = baseline.diastolic;
    this.temp = baseline.temp;
    this.pH = baseline.pH;
    this.hydration = baseline.hydration;
    this.bloodVolumeLiters = baseline.bloodVolumeLiters;
    this.status = 'healthy';
    this.pulse = 0;
    this.elapsedTime = 0;
    this.cardiacPhase = 0;
    this.atrialContraction = 0;
    this.ventricularContraction = 0;
    this.avValvesOpen = 1;
    this.semilunarValvesOpen = 0;
    this.cardiacStage = 'atrial_systole';
    this.heartSoundCue = null;
    this.rhythmTestMode = 'normal';
    this.ecgRhythm = 'normal';
    this.hypoxiaTestActive = false;
    this.plaqueLevel = 0;
    this.clotSeverity = 0;
    this.stentDeployed = false;
    this.vesselObstruction = 0;
    this.respiratoryRate = baseline.respiratoryRate;
    this.breathPhase = 0;
    this.lungExpansion = 0;
    this.breathStage = 'inhale';
    this.respiratoryCondition = 'healthy';
    this.smokeExposure = 0;
    this.bronchoconstriction = 0;
    this.oxygenTherapyActive = false;
    this.lungEfficiency = 100;
    this.cardiacOutputIndex = 100;
    this.dominoAlerts = [];
    this.neuralCondition = 'healthy';
    this.cerebralPerfusion = DEFAULT_CEREBRAL_PERFUSION;
    this.stressLevel = DEFAULT_STRESS_LEVEL;
    this.targetCerebralPerfusion = DEFAULT_CEREBRAL_PERFUSION;
    this.targetStressLevel = DEFAULT_STRESS_LEVEL;
    this.neuralBpmOffset = 0;
    this.neuralSystolicOffset = 0;
    this.neuralDiastolicOffset = 0;
    this.digestiveActivity = DEFAULT_DIGESTIVE_ACTIVITY;
    this.peristalsisPhase = 0;
    this.bloodGlucose = BASELINE_BLOOD_GLUCOSE;
    this.insulinLevel = BASELINE_INSULIN_LEVEL;
    this.bileFlow = BASELINE_BILE_FLOW;
    this.liverDetoxLoad = BASELINE_LIVER_DETOX_LOAD;
    this.mealActivityBoost = 0;
    this.glucoseAbsorptionReserve = 0;
    this.bileSurgeReserve = 0;
    this.detoxIncomingReserve = 0;
    this.hydrationLevel = BASELINE_HYDRATION_LEVEL;
    this.renalFiltrationRate = BASELINE_RENAL_GFR;
    this.bladderFill = BASELINE_BLADDER_FILL;
    this.kidneyStoneSeverity = 0;
    this.bloodViscosity = BASELINE_BLOOD_VISCOSITY;
    this.metabolicStress = 0;
    this.infectionLevel = 0;
    this.immuneActivation = BASELINE_IMMUNE_ACTIVATION;
    this.pathogenType = 'none';
    this.pathogenCount = 0;
    this.phagocytosedCount = 0;
    this.vesselTearSeverity = 0;
    this.coagulationProgress = 0;
    this.coagulationCascadeBoosted = false;
    this.bleedSystolicOffset = 0;
    this.bleedBpmOffset = 0;
    this.adrenalineLevel = BASELINE_ADRENALINE_LEVEL;
    this.thyroidLevel = BASELINE_THYROID_LEVEL;
    this.cellularEnergy = BASELINE_CELLULAR_ENERGY;
    this.adrenalineSurgeReserve = 0;
    this.targetThyroidLevel = BASELINE_THYROID_LEVEL;
    this.insulinDoseActive = false;
    this.insulinDoseTimer = 0;
    this.insulinDominoAlertTimer = 0;
    this.endocrineRestoring = false;
    this.hormonalBpmOffset = 0;
    this.hormonalSystolicOffset = 0;
    this.hormonalTempOffset = 0;
    this.hormonalRrOffset = 0;
    const isInitialMale = initialSex === 'male';
    this.testosteroneLevel = isInitialMale
      ? MALE_BASELINE_TESTOSTERONE
      : FEMALE_BASELINE_TESTOSTERONE;
    this.estrogenLevel = isInitialMale
      ? MALE_BASELINE_ESTROGEN
      : FEMALE_BASELINE_ESTROGEN;
    this.progesteroneLevel = isInitialMale
      ? MALE_BASELINE_PROGESTERONE
      : FEMALE_BASELINE_PROGESTERONE;
    this.femaleCyclePhase = 'follicular';
    this.targetTestosteroneLevel = this.testosteroneLevel;
    this.targetEstrogenLevel = this.estrogenLevel;
    this.targetProgesteroneLevel = this.progesteroneLevel;
    this.sexHormoneImbalanceActive = false;
    this.femaleCycleActive = false;
    this.femaleCycleAlertTimer = 0;
    this.sexHormoneBpmOffset = 0;
    this.sexHormoneTempOffset = 0;
    this.targetInfectionLevel = 0;
    this.targetImmunePeakActivation = TARGET_PEAK_IMMUNE_ACTIVATION;
    this.targetImmuneFeverTemp = BACTERIA_FEVER_TARGET_TEMP;
    this.immuneClearingActive = false;
    this.immuneBpmOffset = 0;
    this.immuneTempOffset = 0;
    this.targetHydrationLevel = BASELINE_HYDRATION_LEVEL;
    this.dehydrationStressActive = false;
    this.hydrationBoostReserve = 0;
    this.bladderVoidingActive = false;
    this.targetKidneyStoneSeverity = 0;
    this.kidneyStoneTreatmentActive = false;
    this.renalBpmOffset = 0;
    this.renalSystolicOffset = 0;
    this.renalHydrationHudOffset = 0;
    this.renalBloodVolumeOffset = 0;
    this.metabolicBpmOffset = 0;
    this.metabolicSystolicOffset = 0;
    this.metabolicTempOffset = 0;
    this.metabolicDominoAlertActive = false;
    this.targetSmokeExposure = 0;
    this.targetBronchoconstriction = 0;
    this.respiratoryBpmOffset = 0;
    this.respiratorySystolicOffset = 0;
    this.targetPlaqueLevel = 0;
    this.targetClotSeverity = 0;
    this.vascularSystolicOffset = 0;
    this.vascularDiastolicOffset = 0;
    this.vascularOxygenOffset = 0;
    this.vascularBpmOffset = 0;
    this.rhythmBpmOffset = 0;
    this.hypoxiaBpmOffset = 0;
    this.skinCondition = 'healthy';
    this.woundSeverity = 0;
    this.isHealingBoosted = false;
    this.boneDensity = DEFAULT_BONE_DENSITY;
    this.boneCondition = 'healthy';
    this.fractureSeverity = 0;
    this.isBoneHealingBoosted = false;
    this.fractureStressBpm = 0;
    this.muscleExertion = 'rest';
    this.lacticAcid = DEFAULT_LACTIC_ACID;
    this.muscleEnergy = DEFAULT_MUSCLE_ENERGY;
    this.muscleBpmOffset = 0;
    this.muscleTempOffset = 0;
    this.musclePhOffset = 0;
    this.vitalityScore = 100;
    this.isDeceased = false;
    this.deathCause = null;
    this.resuscitationAlertTimer = 0;
    this.peakHealthScore = 0;
    this.isPeakHealth = false;
    this.lungCapacityBonus = 0;
    this.immuneResilience = BASELINE_IMMUNE_RESILIENCE;
    this.targetPeakHealthScore = 0;
    this.peakHealthBoostActive = false;
    this.peakHealthAlertTimer = 0;
    this.healthyActionMomentum = 0;
    this.peakBpmOffset = 0;
    this.peakSystolicOffset = 0;
    this.peakDiastolicOffset = 0;
    this.peakRrOffset = 0;
    this.lastDominoMatrixRefreshTime = -1;
    this.isTickingDominoUpdate = false;
    this.cachedHealthMatrix = computeSystemHealthMatrix(this);
    const initialLinks = computeActiveDominoLinks(this);
    this.cachedDominoLinks =
      initialLinks.length > 0 ? initialLinks : EMPTY_DOMINO_LINKS;

    this.snapshot = this.buildSnapshot();
  }

  public setSexBaseline(sex: AnatomySex): void {
    const nextTarget = createSexBaseline(sex);
    nextTarget.oxygen = this.resolveTargetBaselineOxygen();
    const sexSwitched = this.sex !== sex;
    const hasChanged =
      sexSwitched ||
      this.targetBaseline.bpm !== nextTarget.bpm ||
      this.targetBaseline.bloodVolumeLiters !== nextTarget.bloodVolumeLiters ||
      this.targetBaseline.respiratoryRate !== nextTarget.respiratoryRate;

    this.sex = sex;
    this.targetBaseline = nextTarget;

    if (sexSwitched) {
      const isMale = sex === 'male';
      this.sexHormoneImbalanceActive = false;
      this.femaleCycleActive = false;
      this.femaleCycleAlertTimer = 0;
      this.femaleCyclePhase = 'follicular';
      this.targetTestosteroneLevel = isMale
        ? MALE_BASELINE_TESTOSTERONE
        : FEMALE_BASELINE_TESTOSTERONE;
      this.targetEstrogenLevel = isMale
        ? MALE_BASELINE_ESTROGEN
        : FEMALE_BASELINE_ESTROGEN;
      this.targetProgesteroneLevel = isMale
        ? MALE_BASELINE_PROGESTERONE
        : FEMALE_BASELINE_PROGESTERONE;
      this.testosteroneLevel = this.targetTestosteroneLevel;
      this.estrogenLevel = this.targetEstrogenLevel;
      this.progesteroneLevel = this.targetProgesteroneLevel;
      this.sexHormoneBpmOffset = 0;
      this.sexHormoneTempOffset = 0;
      this.updateCardiopulmonaryCouplingMetrics();
    }

    if (hasChanged) {
      this.snapshot = this.buildSnapshot();
      this.emitChange();
    }
  }

  public setHypoxiaTest(active: boolean): void {
    if (this.hypoxiaTestActive === active) {
      return;
    }
    this.hypoxiaTestActive = active;
    this.targetBaseline.oxygen = this.resolveTargetBaselineOxygen();
    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public addAtherosclerosisPlaque(): void {
    this.stentDeployed = false;
    this.targetPlaqueLevel = TARGET_ATHEROSCLEROSIS_PLAQUE;
    this.plaqueLevel = Math.max(this.plaqueLevel, 46);
    this.vesselObstruction = computeDerivedVesselObstruction(
      this.plaqueLevel,
      this.clotSeverity,
      this.stentDeployed,
    );

    // Elevate systolic by +28 to +35 mmHg and diastolic by +15 to +20 mmHg
    this.vascularSystolicOffset = Math.max(this.vascularSystolicOffset, 29);
    this.vascularDiastolicOffset = Math.max(this.vascularDiastolicOffset, 16);
    this.vascularBpmOffset = Math.max(this.vascularBpmOffset, 8);
    this.systolic = roundTo(
      clamp(
        this.currentBaseline.systolic +
          this.vascularSystolicOffset +
          this.respiratorySystolicOffset,
        0,
        260,
      ),
      1,
    );
    this.diastolic = roundTo(
      clamp(this.currentBaseline.diastolic + this.vascularDiastolicOffset, 0, 160),
      1,
    );
    this.status = this.clotSeverity >= 45 ? 'critical' : 'stressed';
    this.updateCardiopulmonaryCouplingMetrics();

    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public triggerThrombosis(): void {
    this.stentDeployed = false;
    this.targetClotSeverity = TARGET_THROMBOSIS_CLOT;
    this.clotSeverity = TARGET_THROMBOSIS_CLOT;
    if (this.targetPlaqueLevel < 40) {
      this.targetPlaqueLevel = 45;
      this.plaqueLevel = Math.max(this.plaqueLevel, 35);
    }
    this.vesselObstruction = computeDerivedVesselObstruction(
      this.plaqueLevel,
      this.clotSeverity,
      this.stentDeployed,
    );

    // Severe lumen stenosis, high BP spike, pulmonary perfusion drop (Domino Path B), and critical status
    this.vascularSystolicOffset = Math.max(this.vascularSystolicOffset, 54);
    this.vascularDiastolicOffset = Math.max(this.vascularDiastolicOffset, 28);
    this.vascularOxygenOffset = Math.min(this.vascularOxygenOffset, -4.8);
    this.vascularBpmOffset = Math.max(this.vascularBpmOffset, 20);
    this.systolic = roundTo(
      clamp(
        this.currentBaseline.systolic +
          this.vascularSystolicOffset +
          this.respiratorySystolicOffset,
        0,
        260,
      ),
      1,
    );
    this.diastolic = roundTo(
      clamp(this.currentBaseline.diastolic + this.vascularDiastolicOffset, 0, 160),
      1,
    );
    this.oxygen = roundTo(
      clamp(this.currentBaseline.oxygen + this.vascularOxygenOffset, 0, 100),
      1,
    );
    // Domino Path B: Compensatory tachypnea (+4 to +10 /min) from impaired pulmonary perfusion
    this.respiratoryRate = roundTo(
      clamp(
        Math.max(this.respiratoryRate, this.currentBaseline.respiratoryRate + 6.8),
        6,
        42,
      ),
      1,
    );
    this.status = 'critical';
    this.updateCardiopulmonaryCouplingMetrics();

    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public deployStentAndClear(): void {
    this.stentDeployed = true;
    this.targetClotSeverity = 0;
    this.targetPlaqueLevel = TARGET_STENT_COMPRESSED_PLAQUE;
    this.clotSeverity = Math.min(this.clotSeverity, 16);
    this.plaqueLevel = Math.min(this.plaqueLevel, 18);
    this.vesselObstruction = computeDerivedVesselObstruction(
      this.plaqueLevel,
      this.clotSeverity,
      this.stentDeployed,
    );
    this.vascularOxygenOffset = 0;
    if (this.respiratoryCondition === 'healthy' && !this.hypoxiaTestActive) {
      this.oxygen = roundTo(Math.max(this.oxygen, 96.5), 1);
    }
    this.updateCardiopulmonaryCouplingMetrics();

    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public triggerVesselTear(): void {
    this.vesselTearSeverity = TARGET_VESSEL_TEAR_SEVERITY;
    this.coagulationProgress = INITIAL_TEAR_COAGULATION;
    this.coagulationCascadeBoosted = false;

    // Compensatory blood-loss response: mild systolic drop (-8 to -14 mmHg) & tachycardia (+12 to +18 BPM)
    this.bleedSystolicOffset = -11.5;
    this.bleedBpmOffset = 15.0;

    if (this.ecgRhythm !== 'arrest' && this.status !== 'arrest') {
      this.systolic = roundTo(
        clamp(
          this.currentBaseline.systolic +
            this.vascularSystolicOffset +
            this.respiratorySystolicOffset +
            this.neuralSystolicOffset +
            this.renalSystolicOffset +
            this.metabolicSystolicOffset +
            this.bleedSystolicOffset,
          0,
          260,
        ),
        1,
      );
      this.bpm = roundTo(
        clamp(
          this.currentBaseline.bpm +
            this.fractureStressBpm +
            this.muscleBpmOffset +
            this.hypoxiaBpmOffset +
            this.vascularBpmOffset +
            this.respiratoryBpmOffset +
            this.neuralBpmOffset +
            this.renalBpmOffset +
            this.metabolicBpmOffset +
            this.immuneBpmOffset +
            this.bleedBpmOffset +
            this.rhythmBpmOffset,
          0,
          220,
        ),
        1,
      );
      this.status = 'critical';
    }

    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public activateCoagulationCascade(): void {
    if (this.vesselTearSeverity <= 0 && this.coagulationProgress >= 100) {
      return;
    }

    this.coagulationCascadeBoosted = true;
    this.coagulationProgress = Math.max(this.coagulationProgress, 24);
    this.bleedSystolicOffset *= 0.35;
    this.bleedBpmOffset *= 0.35;

    if (this.ecgRhythm !== 'arrest' && this.status !== 'arrest') {
      this.systolic = roundTo(
        clamp(
          this.currentBaseline.systolic +
            this.vascularSystolicOffset +
            this.respiratorySystolicOffset +
            this.neuralSystolicOffset +
            this.renalSystolicOffset +
            this.metabolicSystolicOffset +
            this.bleedSystolicOffset,
          0,
          260,
        ),
        1,
      );
      this.bpm = roundTo(
        clamp(
          this.currentBaseline.bpm +
            this.fractureStressBpm +
            this.muscleBpmOffset +
            this.hypoxiaBpmOffset +
            this.vascularBpmOffset +
            this.respiratoryBpmOffset +
            this.neuralBpmOffset +
            this.renalBpmOffset +
            this.metabolicBpmOffset +
            this.immuneBpmOffset +
            this.bleedBpmOffset +
            this.rhythmBpmOffset,
          0,
          220,
        ),
        1,
      );
      this.status = evaluatePhysiologyStatus({
        bpm: this.bpm,
        oxygen: this.oxygen,
        systolic: this.systolic,
        diastolic: this.diastolic,
        temp: this.temp,
        pH: this.pH,
        hydration: this.hydration,
        plaqueLevel: this.plaqueLevel,
        clotSeverity: this.clotSeverity,
        stentDeployed: this.stentDeployed,
        bronchoconstriction: this.bronchoconstriction,
        smokeExposure: this.smokeExposure,
        neuralCondition: this.neuralCondition,
        cerebralPerfusion: this.cerebralPerfusion,
        stressLevel: this.stressLevel,
        bloodGlucose: this.bloodGlucose,
        hydrationLevel: this.hydrationLevel,
        kidneyStoneSeverity: this.kidneyStoneTreatmentActive
          ? Math.min(this.kidneyStoneSeverity, 50)
          : this.kidneyStoneSeverity,
        bloodViscosity: this.kidneyStoneTreatmentActive
          ? Math.min(this.bloodViscosity, 42)
          : this.bloodViscosity,
        infectionLevel: this.immuneClearingActive
          ? Math.min(this.infectionLevel, 24)
          : this.infectionLevel,
        vesselTearSeverity: Math.min(this.vesselTearSeverity, 45),
      });
    }

    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public setRhythmTestMode(mode: RhythmTestMode): void {
    if (this.rhythmTestMode === mode && this.ecgRhythm === 'normal') {
      return;
    }
    this.ecgRhythm = 'normal';
    this.rhythmTestMode = mode;

    const targetRhythmOffset = this.getTargetRhythmBpmOffset();
    this.rhythmBpmOffset = targetRhythmOffset;
    const nextBpm = roundTo(
      clamp(
        this.currentBaseline.bpm +
          this.fractureStressBpm +
          this.muscleBpmOffset +
          this.hypoxiaBpmOffset +
          this.vascularBpmOffset +
          this.respiratoryBpmOffset +
          this.rhythmBpmOffset,
        0,
        220,
      ),
      1,
    );
    this.bpm = nextBpm;
    this.status = evaluatePhysiologyStatus({
      bpm: this.bpm,
      oxygen: this.oxygen,
      systolic: this.systolic,
      diastolic: this.diastolic,
      temp: this.temp,
      pH: this.pH,
      hydration: this.hydration,
      plaqueLevel: this.plaqueLevel,
      clotSeverity: this.clotSeverity,
      stentDeployed: this.stentDeployed,
      bronchoconstriction: this.bronchoconstriction,
      smokeExposure: this.smokeExposure,
    });
    this.updateCardiopulmonaryCouplingMetrics();

    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public triggerArrhythmia(): void {
    this.ecgRhythm = 'arrhythmia';
    const erraticBpm = roundTo(
      clamp(
        125 +
          11 * Math.sin(this.elapsedTime * 3.7) +
          7 * Math.cos(this.elapsedTime * 6.3 + 1.1),
        110,
        145,
      ),
      1,
    );
    this.bpm = erraticBpm;
    // Domino Path B: Arrhythmia reduces cardiacOutputIndex (< 70), slightly lowering oxygen & elevating respiratoryRate (+4 to +10 /min)
    this.vascularOxygenOffset = Math.min(this.vascularOxygenOffset, -2.6);
    this.oxygen = roundTo(
      clamp(this.currentBaseline.oxygen + this.vascularOxygenOffset, 0, 100),
      1,
    );
    this.respiratoryRate = roundTo(
      clamp(
        Math.max(this.respiratoryRate, this.currentBaseline.respiratoryRate + 5.4),
        6,
        42,
      ),
      1,
    );
    this.status = 'stressed';
    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public triggerCardiacArrest(): void {
    this.ecgRhythm = 'arrest';
    this.status = 'arrest';
    this.cardiacOutputIndex = 0;
    this.pulse = 0;
    this.atrialContraction = 0;
    this.ventricularContraction = 0;
    this.avValvesOpen = 1;
    this.semilunarValvesOpen = 0;
    this.cardiacStage = 'diastole';
    this.heartSoundCue = null;
    this.digestiveActivity = 0;
    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public restoreSinusRhythm(): void {
    if (this.isDeceased) {
      this.resuscitateBody();
      return;
    }

    this.ecgRhythm = 'normal';
    this.rhythmTestMode = 'normal';
    this.rhythmBpmOffset = 0;
    const nextBaseline = createSexBaseline(this.sex);
    nextBaseline.oxygen = this.resolveTargetBaselineOxygen();
    this.targetBaseline = nextBaseline;

    // Defibrillation capture: restore immediate sinus beat & smooth recovery to baseline
    if (this.bpm < 50 || this.bpm > 105) {
      this.currentBaseline.bpm = this.targetBaseline.bpm * 0.92;
      this.bpm = roundTo(this.targetBaseline.bpm * 0.94, 1);
    }
    if (this.respiratoryRate < 10) {
      this.respiratoryRate = roundTo(this.targetBaseline.respiratoryRate, 1);
    }
    if (this.stentDeployed || this.clotSeverity < 20) {
      this.vascularOxygenOffset = 0;
    }
    if (
      this.respiratoryCondition === 'healthy' &&
      !this.hypoxiaTestActive &&
      this.oxygen < 95
    ) {
      this.currentBaseline.oxygen = Math.max(this.currentBaseline.oxygen, 96.5);
      this.oxygen = roundTo(Math.max(this.oxygen, 96.5), 1);
    }

    this.status = evaluatePhysiologyStatus({
      bpm: this.bpm,
      oxygen: this.oxygen,
      systolic: this.systolic,
      diastolic: this.diastolic,
      temp: this.temp,
      pH: this.pH,
      hydration: this.hydration,
      plaqueLevel: this.plaqueLevel,
      clotSeverity: this.clotSeverity,
      stentDeployed: this.stentDeployed,
      bronchoconstriction: this.bronchoconstriction,
      smokeExposure: this.smokeExposure,
    });
    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  /**
   * Phase 52: CPR / Defibrillation & Emergency Stabilization.
   * Reverses biological death, clears acute lethal conditions, restores vital organ perfusion,
   * and emits a live bilingual resuscitation alert.
   */
  public resuscitateBody(): void {
    const baseline = createSexBaseline(this.sex);

    this.isDeceased = false;
    this.deathCause = null;
    this.vitalityScore = 85;
    this.resuscitationAlertTimer = RESUSCITATION_ALERT_DURATION;

    this.targetBaseline = { ...baseline };
    this.currentBaseline = {
      ...baseline,
      bpm: 76,
      oxygen: 97,
      systolic: 118,
      diastolic: 78,
      respiratoryRate: 15,
    };

    // Immediate post-CPR stabilized vitals
    this.ecgRhythm = 'normal';
    this.rhythmTestMode = 'normal';
    this.rhythmBpmOffset = 0;
    this.bpm = 76;
    this.oxygen = 97;
    this.systolic = 118;
    this.diastolic = 78;
    this.respiratoryRate = 15;
    this.temp = baseline.temp;
    this.pH = baseline.pH;
    this.hydration = baseline.hydration;
    this.bloodVolumeLiters = baseline.bloodVolumeLiters;
    this.status = 'healthy';
    this.cardiacPhase = 0.14;
    this.pulse = roundTo(computeCardiacPulse(this.cardiacPhase), 3);
    const cycle = computeCardiacCycleBiomechanics(this.cardiacPhase);
    this.atrialContraction = cycle.atrialContraction;
    this.ventricularContraction = cycle.ventricularContraction;
    this.avValvesOpen = cycle.avValvesOpen;
    this.semilunarValvesOpen = cycle.semilunarValvesOpen;
    this.cardiacStage = cycle.cardiacStage;
    this.heartSoundCue = cycle.heartSoundCue;
    this.breathPhase = 0.2;
    this.lungExpansion = 0.35;
    this.breathStage = 'inhale';

    // Clear acute lethal vascular, hemostatic, respiratory & neurological pathologies
    this.hypoxiaTestActive = false;
    this.hypoxiaBpmOffset = 0;
    this.plaqueLevel = 0;
    this.targetPlaqueLevel = 0;
    this.clotSeverity = 0;
    this.targetClotSeverity = 0;
    this.stentDeployed = false;
    this.vesselObstruction = 0;
    this.vascularSystolicOffset = 0;
    this.vascularDiastolicOffset = 0;
    this.vascularOxygenOffset = 0;
    this.vascularBpmOffset = 0;

    this.vesselTearSeverity = 0;
    this.coagulationProgress = 0;
    this.coagulationCascadeBoosted = false;
    this.bleedSystolicOffset = 0;
    this.bleedBpmOffset = 0;

    this.respiratoryCondition = 'healthy';
    this.smokeExposure = 0;
    this.targetSmokeExposure = 0;
    this.bronchoconstriction = 0;
    this.targetBronchoconstriction = 0;
    this.oxygenTherapyActive = false;
    this.respiratoryBpmOffset = 0;
    this.respiratorySystolicOffset = 0;

    this.neuralCondition = 'healthy';
    this.cerebralPerfusion = DEFAULT_CEREBRAL_PERFUSION;
    this.targetCerebralPerfusion = DEFAULT_CEREBRAL_PERFUSION;
    this.stressLevel = DEFAULT_STRESS_LEVEL;
    this.targetStressLevel = DEFAULT_STRESS_LEVEL;
    this.neuralBpmOffset = 0;
    this.neuralSystolicOffset = 0;
    this.neuralDiastolicOffset = 0;

    // Clear acute toxins, kidney stones, infection & metabolic/endocrine crises
    this.digestiveActivity = DEFAULT_DIGESTIVE_ACTIVITY;
    this.bloodGlucose = BASELINE_BLOOD_GLUCOSE;
    this.insulinLevel = BASELINE_INSULIN_LEVEL;
    this.bileFlow = BASELINE_BILE_FLOW;
    this.liverDetoxLoad = BASELINE_LIVER_DETOX_LOAD;
    this.mealActivityBoost = 0;
    this.glucoseAbsorptionReserve = 0;
    this.bileSurgeReserve = 0;
    this.detoxIncomingReserve = 0;
    this.metabolicStress = 0;
    this.metabolicBpmOffset = 0;
    this.metabolicSystolicOffset = 0;
    this.metabolicTempOffset = 0;
    this.metabolicDominoAlertActive = false;

    this.hydrationLevel = BASELINE_HYDRATION_LEVEL;
    this.targetHydrationLevel = BASELINE_HYDRATION_LEVEL;
    this.dehydrationStressActive = false;
    this.renalFiltrationRate = BASELINE_RENAL_GFR;
    this.kidneyStoneSeverity = 0;
    this.targetKidneyStoneSeverity = 0;
    this.kidneyStoneTreatmentActive = false;
    this.bloodViscosity = BASELINE_BLOOD_VISCOSITY;
    this.renalBpmOffset = 0;
    this.renalSystolicOffset = 0;
    this.renalHydrationHudOffset = 0;
    this.renalBloodVolumeOffset = 0;

    this.infectionLevel = 0;
    this.targetInfectionLevel = 0;
    this.immuneActivation = BASELINE_IMMUNE_ACTIVATION;
    this.pathogenType = 'none';
    this.pathogenCount = 0;
    this.immuneClearingActive = false;
    this.immuneBpmOffset = 0;
    this.immuneTempOffset = 0;

    this.adrenalineLevel = BASELINE_ADRENALINE_LEVEL;
    this.adrenalineSurgeReserve = 0;
    this.thyroidLevel = BASELINE_THYROID_LEVEL;
    this.targetThyroidLevel = BASELINE_THYROID_LEVEL;
    this.cellularEnergy = RESTORED_CELLULAR_ENERGY;
    this.endocrineRestoring = false;
    this.hormonalBpmOffset = 0;
    this.hormonalSystolicOffset = 0;
    this.hormonalTempOffset = 0;
    this.hormonalRrOffset = 0;

    this.skinCondition = 'healthy';
    this.woundSeverity = 0;
    this.isHealingBoosted = false;
    this.fractureSeverity = 0;
    this.fractureStressBpm = 0;
    this.muscleExertion = 'rest';
    this.lacticAcid = DEFAULT_LACTIC_ACID;
    this.muscleEnergy = DEFAULT_MUSCLE_ENERGY;
    this.muscleBpmOffset = 0;
    this.muscleTempOffset = 0;
    this.musclePhOffset = 0;

    this.lungEfficiency = 100;
    this.cardiacOutputIndex = 100;
    this.peakHealthScore = 0;
    this.isPeakHealth = false;
    this.lungCapacityBonus = 0;
    this.immuneResilience = BASELINE_IMMUNE_RESILIENCE;
    this.targetPeakHealthScore = 0;
    this.peakHealthBoostActive = false;
    this.peakHealthAlertTimer = 0;
    this.healthyActionMomentum = 0;
    this.peakBpmOffset = 0;
    this.peakSystolicOffset = 0;
    this.peakDiastolicOffset = 0;
    this.peakRrOffset = 0;
    this.lastDominoMatrixRefreshTime = -1;
    this.refreshDominoMatrixCache(true);
    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  /**
   * Phase 53: Peak Health & Physiological Optimization activation.
   * Clears minor residual fatigue/stress and smoothly conditions resting physiology
   * into an athletic optimal baseline with enhanced lung capacity and immune shield.
   */
  public activatePeakHealth(): void {
    if (
      this.isDeceased ||
      this.ecgRhythm === 'arrest' ||
      this.status === 'arrest'
    ) {
      return;
    }

    // Clear minor residual muscular fatigue and autonomic stress
    if (this.muscleExertion !== 'rest') {
      this.muscleExertion = 'rest';
      this.lacticAcid = DEFAULT_LACTIC_ACID;
      this.muscleEnergy = DEFAULT_MUSCLE_ENERGY;
      this.muscleBpmOffset *= 0.2;
      this.muscleTempOffset *= 0.2;
      this.musclePhOffset *= 0.2;
    }
    if (this.neuralCondition === 'stress' || this.stressLevel > DEFAULT_STRESS_LEVEL) {
      if (this.neuralCondition === 'stress') {
        this.neuralCondition = 'healthy';
      }
      this.targetStressLevel = 8;
      this.stressLevel = Math.min(this.stressLevel, 10);
      if (this.neuralCondition !== 'ischemia') {
        this.neuralBpmOffset *= 0.2;
        this.neuralSystolicOffset *= 0.2;
        this.neuralDiastolicOffset *= 0.2;
      }
    }
    if (this.adrenalineLevel > BASELINE_ADRENALINE_LEVEL && this.adrenalineLevel < 55) {
      this.adrenalineSurgeReserve = 0;
    }
    if (this.smokeExposure < 40 && this.bronchoconstriction < 40) {
      this.targetSmokeExposure = 0;
      this.targetBronchoconstriction = 0;
      this.smokeExposure = Math.min(this.smokeExposure, 5);
      this.bronchoconstriction = Math.min(this.bronchoconstriction, 5);
      this.respiratoryCondition = 'healthy';
      this.respiratoryBpmOffset *= 0.2;
      this.respiratorySystolicOffset *= 0.2;
    }
    if (this.kidneyStoneSeverity <= 5) {
      this.dehydrationStressActive = false;
      this.targetHydrationLevel = Math.max(
        this.targetHydrationLevel,
        PEAK_HEALTH_TARGET_HYDRATION,
      );
      this.hydrationLevel = roundTo(
        clamp(Math.max(this.hydrationLevel, 88), MIN_HYDRATION_LEVEL, MAX_HYDRATION_LEVEL),
        1,
      );
      this.renalBpmOffset *= 0.25;
      this.renalSystolicOffset *= 0.25;
      this.renalHydrationHudOffset *= 0.25;
      this.renalBloodVolumeOffset *= 0.25;
    }

    this.peakHealthBoostActive = true;
    this.targetPeakHealthScore = 100;
    this.healthyActionMomentum = 100;

    if (!this.hasCriticalPathology()) {
      this.peakHealthScore = roundTo(
        clamp(Math.max(this.peakHealthScore, 84), 0, 100),
        1,
      );
      this.isPeakHealth = true;
      this.lungCapacityBonus = roundTo(
        clamp(Math.max(this.lungCapacityBonus, 18), 0, MAX_LUNG_CAPACITY_BONUS),
        1,
      );
      this.immuneResilience = roundTo(
        clamp(Math.max(this.immuneResilience, 88), BASELINE_IMMUNE_RESILIENCE, 100),
        1,
      );
      this.peakHealthAlertTimer = PEAK_HEALTH_ALERT_DURATION;
      this.targetBaseline.oxygen = this.resolveTargetBaselineOxygen();
      this.cellularEnergy = roundTo(
        clamp(Math.max(this.cellularEnergy, 90), 0, 100),
        1,
      );
      this.renalFiltrationRate = roundTo(
        clamp(Math.max(this.renalFiltrationRate, 104), MIN_RENAL_GFR, MAX_RENAL_GFR),
        1,
      );
    }

    this.status = evaluatePhysiologyStatus({
      bpm: this.bpm,
      oxygen: this.oxygen,
      systolic: this.systolic,
      diastolic: this.diastolic,
      temp: this.temp,
      pH: this.pH,
      hydration: this.hydration,
      plaqueLevel: this.plaqueLevel,
      clotSeverity: this.clotSeverity,
      stentDeployed: this.stentDeployed,
      bronchoconstriction: this.bronchoconstriction,
      smokeExposure: this.smokeExposure,
      neuralCondition: this.neuralCondition,
      cerebralPerfusion: this.cerebralPerfusion,
      stressLevel: this.stressLevel,
      bloodGlucose: this.bloodGlucose,
      hydrationLevel: this.hydrationLevel,
      kidneyStoneSeverity: this.kidneyStoneSeverity,
      bloodViscosity: this.bloodViscosity,
      infectionLevel: this.infectionLevel,
      vesselTearSeverity: this.vesselTearSeverity,
      adrenalineLevel: this.adrenalineLevel,
      thyroidLevel: this.thyroidLevel,
      sexHormoneImbalanceActive: this.sexHormoneImbalanceActive,
      isPeakHealth: this.isPeakHealth,
    });

    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public inflictSkinCut(): void {
    this.skinCondition = 'cut';
    this.woundSeverity = 85;
    this.isHealingBoosted = false;
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public inflictSkinBurn(): void {
    this.skinCondition = 'burn';
    this.woundSeverity = 90;
    this.isHealingBoosted = false;
    this.temp = roundTo(
      clamp(this.currentBaseline.temp + BURN_MAX_TEMP_DELTA * 0.9, 28, 43),
      2,
    );
    this.status = evaluatePhysiologyStatus({
      bpm: this.bpm,
      oxygen: this.oxygen,
      systolic: this.systolic,
      diastolic: this.diastolic,
      temp: this.temp,
      pH: this.pH,
      hydration: this.hydration,
      plaqueLevel: this.plaqueLevel,
      clotSeverity: this.clotSeverity,
      stentDeployed: this.stentDeployed,
      bronchoconstriction: this.bronchoconstriction,
      smokeExposure: this.smokeExposure,
    });
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public healSkin(): void {
    if (this.woundSeverity <= 0 && this.skinCondition === 'healthy') {
      return;
    }
    this.isHealingBoosted = true;
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public inflictFracture(): void {
    this.boneCondition = 'fracture';
    this.fractureSeverity = 90;
    this.isBoneHealingBoosted = false;
    this.fractureStressBpm = FRACTURE_BPM_STRESS_BUMP;
    this.bpm = roundTo(
      clamp(
        this.currentBaseline.bpm +
          this.fractureStressBpm +
          this.hypoxiaBpmOffset +
          this.vascularBpmOffset +
          this.respiratoryBpmOffset +
          this.rhythmBpmOffset,
        0,
        220,
      ),
      1,
    );
    this.status = evaluatePhysiologyStatus({
      bpm: this.bpm,
      oxygen: this.oxygen,
      systolic: this.systolic,
      diastolic: this.diastolic,
      temp: this.temp,
      pH: this.pH,
      hydration: this.hydration,
      plaqueLevel: this.plaqueLevel,
      clotSeverity: this.clotSeverity,
      stentDeployed: this.stentDeployed,
      bronchoconstriction: this.bronchoconstriction,
      smokeExposure: this.smokeExposure,
    });
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public triggerOsteoporosis(): void {
    this.boneCondition = 'osteoporosis';
    this.boneDensity = OSTEOPOROSIS_BONE_DENSITY;
    this.isBoneHealingBoosted = false;
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public strengthenBones(): void {
    this.isBoneHealingBoosted = true;
    this.recordHealthyActionBoost(16);
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public startExercise(): void {
    // Give clean headroom if restarting exercise directly from peak fatigue
    if (this.lacticAcid >= FATIGUE_LACTIC_THRESHOLD - 5) {
      this.lacticAcid = 28;
    }
    if (this.muscleEnergy <= FATIGUE_ENERGY_THRESHOLD + 5) {
      this.muscleEnergy = 65;
    }
    this.muscleExertion = 'exercise';
    this.recordHealthyActionBoost(20);
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public triggerMuscleFatigue(): void {
    this.muscleExertion = 'fatigue';
    this.lacticAcid = 85;
    this.muscleEnergy = 22;
    this.muscleBpmOffset = Math.max(this.muscleBpmOffset, 24);
    this.muscleTempOffset = Math.max(this.muscleTempOffset, 0.35);
    this.musclePhOffset = Math.min(this.musclePhOffset, -0.075);
    this.bpm = roundTo(
      clamp(
        this.currentBaseline.bpm +
          this.fractureStressBpm +
          this.muscleBpmOffset +
          this.hypoxiaBpmOffset +
          this.vascularBpmOffset +
          this.respiratoryBpmOffset +
          this.rhythmBpmOffset,
        0,
        220,
      ),
      1,
    );
    this.pH = roundTo(
      clamp(this.currentBaseline.pH + this.musclePhOffset, 6.7, 7.9),
      2,
    );
    this.status = evaluatePhysiologyStatus({
      bpm: this.bpm,
      oxygen: this.oxygen,
      systolic: this.systolic,
      diastolic: this.diastolic,
      temp: this.temp,
      pH: this.pH,
      hydration: this.hydration,
      plaqueLevel: this.plaqueLevel,
      clotSeverity: this.clotSeverity,
      stentDeployed: this.stentDeployed,
      bronchoconstriction: this.bronchoconstriction,
      smokeExposure: this.smokeExposure,
    });
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public restAndRecover(): void {
    this.muscleExertion = 'rest';
    this.recordHealthyActionBoost(22);
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public triggerSmokeExposure(): void {
    this.respiratoryCondition = 'smoke';
    this.oxygenTherapyActive = false;
    this.targetSmokeExposure = TARGET_SMOKE_EXPOSURE;
    this.targetBronchoconstriction = TARGET_SMOKE_BRONCHOCONSTRICTION;
    this.smokeExposure = Math.max(this.smokeExposure, 46);
    this.bronchoconstriction =
      this.bronchoconstriction > 50
        ? TARGET_SMOKE_BRONCHOCONSTRICTION
        : Math.max(this.bronchoconstriction, 22);
    this.lungEfficiency = computeDerivedLungEfficiency(
      this.smokeExposure,
      this.bronchoconstriction,
      this.oxygenTherapyActive,
    );
    this.targetBaseline.oxygen = this.resolveTargetBaselineOxygen();
    this.currentBaseline.oxygen = Math.min(this.currentBaseline.oxygen, 88.2);
    this.oxygen = roundTo(Math.min(this.oxygen, 88.2), 1);
    // Domino Path A: Compensatory tachycardia (+15 to +45 BPM) & mild systolic elevation
    this.respiratoryBpmOffset = Math.max(this.respiratoryBpmOffset, 18);
    this.respiratorySystolicOffset = Math.max(this.respiratorySystolicOffset, 5);
    this.bpm = roundTo(
      clamp(
        this.currentBaseline.bpm +
          this.fractureStressBpm +
          this.muscleBpmOffset +
          this.hypoxiaBpmOffset +
          this.vascularBpmOffset +
          this.respiratoryBpmOffset +
          this.rhythmBpmOffset,
        0,
        220,
      ),
      1,
    );
    this.systolic = roundTo(
      clamp(
        this.currentBaseline.systolic +
          this.vascularSystolicOffset +
          this.respiratorySystolicOffset,
        0,
        260,
      ),
      1,
    );
    this.respiratoryRate = roundTo(Math.max(this.respiratoryRate, 20.5), 1);
    this.status = evaluatePhysiologyStatus({
      bpm: this.bpm,
      oxygen: this.oxygen,
      systolic: this.systolic,
      diastolic: this.diastolic,
      temp: this.temp,
      pH: this.pH,
      hydration: this.hydration,
      plaqueLevel: this.plaqueLevel,
      clotSeverity: this.clotSeverity,
      stentDeployed: this.stentDeployed,
      bronchoconstriction: this.bronchoconstriction,
      smokeExposure: this.smokeExposure,
    });
    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public triggerAsthmaAttack(): void {
    this.respiratoryCondition = 'asthma';
    this.oxygenTherapyActive = false;
    this.targetBronchoconstriction = TARGET_ASTHMA_BRONCHOCONSTRICTION;
    this.bronchoconstriction = Math.max(this.bronchoconstriction, 68);
    this.lungEfficiency = computeDerivedLungEfficiency(
      this.smokeExposure,
      this.bronchoconstriction,
      this.oxygenTherapyActive,
    );
    this.targetBaseline.oxygen = this.resolveTargetBaselineOxygen();
    this.currentBaseline.oxygen = Math.min(this.currentBaseline.oxygen, 79.2);
    this.oxygen = roundTo(Math.min(this.oxygen, 79.2), 1);
    // Domino Path A: Compensatory tachycardia (+15 to +45 BPM) & mild systolic elevation
    this.respiratoryBpmOffset = Math.max(this.respiratoryBpmOffset, 32);
    this.respiratorySystolicOffset = Math.max(this.respiratorySystolicOffset, 9);
    this.bpm = roundTo(
      clamp(
        this.currentBaseline.bpm +
          this.fractureStressBpm +
          this.muscleBpmOffset +
          this.hypoxiaBpmOffset +
          this.vascularBpmOffset +
          this.respiratoryBpmOffset +
          this.rhythmBpmOffset,
        0,
        220,
      ),
      1,
    );
    this.systolic = roundTo(
      clamp(
        this.currentBaseline.systolic +
          this.vascularSystolicOffset +
          this.respiratorySystolicOffset,
        0,
        260,
      ),
      1,
    );
    this.respiratoryRate = roundTo(Math.max(this.respiratoryRate, 25.5), 1);
    this.status = 'critical';
    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public applyBronchodilatorAndOxygen(): void {
    this.oxygenTherapyActive = true;
    this.respiratoryCondition = 'healthy';
    this.targetBronchoconstriction = 0;
    this.targetSmokeExposure = 0;
    this.bronchoconstriction = Math.min(this.bronchoconstriction, 18);
    this.smokeExposure = Math.min(this.smokeExposure, 20);
    this.respiratoryBpmOffset = 0;
    this.respiratorySystolicOffset = 0;
    this.lungEfficiency = computeDerivedLungEfficiency(
      this.smokeExposure,
      this.bronchoconstriction,
      this.oxygenTherapyActive,
    );
    this.targetBaseline.oxygen = OXYGEN_THERAPY_TARGET_OXYGEN;
    this.currentBaseline.oxygen = Math.max(this.currentBaseline.oxygen, 95.5);
    this.oxygen = roundTo(Math.max(this.oxygen, 96.5), 1);
    this.bpm = roundTo(
      clamp(
        this.currentBaseline.bpm +
          this.fractureStressBpm +
          this.muscleBpmOffset +
          this.hypoxiaBpmOffset +
          this.vascularBpmOffset +
          this.rhythmBpmOffset,
        0,
        220,
      ),
      1,
    );
    this.status = evaluatePhysiologyStatus({
      bpm: this.bpm,
      oxygen: this.oxygen,
      systolic: this.systolic,
      diastolic: this.diastolic,
      temp: this.temp,
      pH: this.pH,
      hydration: this.hydration,
      plaqueLevel: this.plaqueLevel,
      clotSeverity: this.clotSeverity,
      stentDeployed: this.stentDeployed,
      bronchoconstriction: this.bronchoconstriction,
      smokeExposure: this.smokeExposure,
      neuralCondition: this.neuralCondition,
      cerebralPerfusion: this.cerebralPerfusion,
      stressLevel: this.stressLevel,
    });
    this.recordHealthyActionBoost(22);
    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public triggerBrainIschemia(): void {
    this.neuralCondition = 'ischemia';
    this.targetCerebralPerfusion = ISCHEMIA_TARGET_PERFUSION;
    this.cerebralPerfusion = Math.min(this.cerebralPerfusion, 54);
    this.targetStressLevel = Math.max(this.targetStressLevel, 42);
    this.stressLevel = Math.max(this.stressLevel, 38);

    // Disrupt autonomic brainstem signaling to the heart (erratic BPM swings / mild arrhythmia pressure)
    const erraticBpmSwing =
      18 +
      11 * Math.sin(this.elapsedTime * 3.8 + 0.4) +
      7 * Math.cos(this.elapsedTime * 6.1);
    this.neuralBpmOffset = erraticBpmSwing;
    this.neuralSystolicOffset = 16;
    this.neuralDiastolicOffset = 9;

    this.bpm = roundTo(
      clamp(
        this.currentBaseline.bpm +
          this.fractureStressBpm +
          this.muscleBpmOffset +
          this.hypoxiaBpmOffset +
          this.vascularBpmOffset +
          this.respiratoryBpmOffset +
          this.neuralBpmOffset +
          this.rhythmBpmOffset,
        0,
        220,
      ),
      1,
    );
    this.systolic = roundTo(
      clamp(
        this.currentBaseline.systolic +
          this.vascularSystolicOffset +
          this.respiratorySystolicOffset +
          this.neuralSystolicOffset,
        0,
        260,
      ),
      1,
    );
    this.diastolic = roundTo(
      clamp(
        this.currentBaseline.diastolic +
          this.vascularDiastolicOffset +
          this.neuralDiastolicOffset,
        0,
        160,
      ),
      1,
    );
    this.status = 'critical';
    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public triggerAcuteStress(): void {
    this.neuralCondition = 'stress';
    this.targetStressLevel = ACUTE_STRESS_TARGET_LEVEL;
    this.stressLevel = Math.max(this.stressLevel, 68);
    if (this.cerebralPerfusion < 88) {
      this.targetCerebralPerfusion = DEFAULT_CEREBRAL_PERFUSION;
      this.cerebralPerfusion = Math.max(this.cerebralPerfusion, 88);
    }

    // Sympathetic overdrive: elevates bpm by +30 to +45, raises systolic BP by +18 to +25 mmHg, accelerates respiratoryRate
    this.neuralBpmOffset = Math.max(this.neuralBpmOffset, 35);
    this.neuralSystolicOffset = Math.max(this.neuralSystolicOffset, 21);
    this.neuralDiastolicOffset = Math.max(this.neuralDiastolicOffset, 10);

    this.bpm = roundTo(
      clamp(
        this.currentBaseline.bpm +
          this.fractureStressBpm +
          this.muscleBpmOffset +
          this.hypoxiaBpmOffset +
          this.vascularBpmOffset +
          this.respiratoryBpmOffset +
          this.neuralBpmOffset +
          this.rhythmBpmOffset,
        0,
        220,
      ),
      1,
    );
    this.systolic = roundTo(
      clamp(
        this.currentBaseline.systolic +
          this.vascularSystolicOffset +
          this.respiratorySystolicOffset +
          this.neuralSystolicOffset,
        0,
        260,
      ),
      1,
    );
    this.diastolic = roundTo(
      clamp(
        this.currentBaseline.diastolic +
          this.vascularDiastolicOffset +
          this.neuralDiastolicOffset,
        0,
        160,
      ),
      1,
    );
    this.respiratoryRate = roundTo(
      clamp(
        Math.max(this.respiratoryRate, this.currentBaseline.respiratoryRate + 7.2),
        6,
        42,
      ),
      1,
    );
    if (this.status !== 'arrest' && this.status !== 'critical') {
      this.status = 'stressed';
    } else if (this.cerebralPerfusion >= 65 && this.clotSeverity < 45 && this.bronchoconstriction < 60 && this.ecgRhythm !== 'arrest') {
      this.status = 'stressed';
    }
    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public applySedativeAndRestore(): void {
    this.neuralCondition = 'sedated';
    this.targetCerebralPerfusion = DEFAULT_CEREBRAL_PERFUSION;
    this.targetStressLevel = SEDATED_STRESS_TARGET_LEVEL;
    this.cerebralPerfusion = Math.max(this.cerebralPerfusion, 82);
    this.stressLevel = Math.min(this.stressLevel, 24);
    this.neuralBpmOffset *= 0.25;
    this.neuralSystolicOffset *= 0.25;
    this.neuralDiastolicOffset *= 0.25;

    this.bpm = roundTo(
      clamp(
        this.currentBaseline.bpm +
          this.fractureStressBpm +
          this.muscleBpmOffset +
          this.hypoxiaBpmOffset +
          this.vascularBpmOffset +
          this.respiratoryBpmOffset +
          this.neuralBpmOffset +
          this.rhythmBpmOffset,
        0,
        220,
      ),
      1,
    );
    this.systolic = roundTo(
      clamp(
        this.currentBaseline.systolic +
          this.vascularSystolicOffset +
          this.respiratorySystolicOffset +
          this.neuralSystolicOffset,
        0,
        260,
      ),
      1,
    );
    this.diastolic = roundTo(
      clamp(
        this.currentBaseline.diastolic +
          this.vascularDiastolicOffset +
          this.neuralDiastolicOffset,
        0,
        160,
      ),
      1,
    );
    this.status = evaluatePhysiologyStatus({
      bpm: this.bpm,
      oxygen: this.oxygen,
      systolic: this.systolic,
      diastolic: this.diastolic,
      temp: this.temp,
      pH: this.pH,
      hydration: this.hydration,
      plaqueLevel: this.plaqueLevel,
      clotSeverity: this.clotSeverity,
      stentDeployed: this.stentDeployed,
      bronchoconstriction: this.bronchoconstriction,
      smokeExposure: this.smokeExposure,
      neuralCondition: this.neuralCondition,
      cerebralPerfusion: this.cerebralPerfusion,
      stressLevel: this.stressLevel,
      bloodGlucose: this.bloodGlucose,
    });
    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public triggerMealDigestion(): void {
    this.mealActivityBoost = Math.max(
      this.mealActivityBoost,
      MEAL_DIGESTIVE_ACTIVITY_BOOST,
    );
    if (this.ecgRhythm !== 'arrest' && this.status !== 'arrest') {
      this.digestiveActivity = roundTo(
        clamp(Math.max(this.digestiveActivity, 68), 0, 100),
        1,
      );
    }

    // Moderate postprandial glucose elevation (~140 mg/dL peak), strong bile surge (~85),
    // and healthy insulin response (~65) guiding glucose back to fasting baseline (~95)
    if (this.bloodGlucose < 142) {
      this.bloodGlucose = roundTo(
        clamp(Math.max(this.bloodGlucose, 128), MIN_BLOOD_GLUCOSE, MAX_BLOOD_GLUCOSE),
        1,
      );
      this.glucoseAbsorptionReserve = Math.max(this.glucoseAbsorptionReserve, 24);
    }
    this.insulinLevel = roundTo(clamp(Math.max(this.insulinLevel, 50), 0, 100), 1);
    this.bileFlow = roundTo(clamp(Math.max(this.bileFlow, 66), 0, 100), 1);
    this.bileSurgeReserve = Math.max(this.bileSurgeReserve, 34);

    if (this.ecgRhythm !== 'arrest' && this.status !== 'arrest') {
      this.status = evaluatePhysiologyStatus({
        bpm: this.bpm,
        oxygen: this.oxygen,
        systolic: this.systolic,
        diastolic: this.diastolic,
        temp: this.temp,
        pH: this.pH,
        hydration: this.hydration,
        plaqueLevel: this.plaqueLevel,
        clotSeverity: this.clotSeverity,
        stentDeployed: this.stentDeployed,
        bronchoconstriction: this.bronchoconstriction,
        smokeExposure: this.smokeExposure,
        neuralCondition: this.neuralCondition,
        cerebralPerfusion: this.cerebralPerfusion,
        stressLevel: this.stressLevel,
        bloodGlucose: this.bloodGlucose,
      });
    }
    this.recordHealthyActionBoost(22);
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public triggerGlucoseSpike(): void {
    this.mealActivityBoost = Math.max(this.mealActivityBoost, 16);
    // Heavy sugar load spiking glucose toward ~220 mg/dL & strong pancreatic insulin surge (~95)
    this.bloodGlucose = roundTo(
      clamp(Math.max(this.bloodGlucose, 192), MIN_BLOOD_GLUCOSE, MAX_BLOOD_GLUCOSE),
      1,
    );
    this.glucoseAbsorptionReserve = Math.max(this.glucoseAbsorptionReserve, 65);
    this.insulinLevel = roundTo(clamp(Math.max(this.insulinLevel, 74), 0, 100), 1);

    if (this.ecgRhythm !== 'arrest' && this.status !== 'arrest') {
      this.status = evaluatePhysiologyStatus({
        bpm: this.bpm,
        oxygen: this.oxygen,
        systolic: this.systolic,
        diastolic: this.diastolic,
        temp: this.temp,
        pH: this.pH,
        hydration: this.hydration,
        plaqueLevel: this.plaqueLevel,
        clotSeverity: this.clotSeverity,
        stentDeployed: this.stentDeployed,
        bronchoconstriction: this.bronchoconstriction,
        smokeExposure: this.smokeExposure,
        neuralCondition: this.neuralCondition,
        cerebralPerfusion: this.cerebralPerfusion,
        stressLevel: this.stressLevel,
        bloodGlucose: this.bloodGlucose,
      });
    }
    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public triggerLiverDetox(): void {
    // Toxin/medication load rising toward ~85 so the liver actively filters & clears back to 12
    this.liverDetoxLoad = roundTo(clamp(Math.max(this.liverDetoxLoad, 64), 0, 100), 1);
    this.detoxIncomingReserve = Math.max(this.detoxIncomingReserve, 36);

    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public triggerHydration(): void {
    this.dehydrationStressActive = false;
    this.targetHydrationLevel = HYDRATED_TARGET_LEVEL;
    this.hydrationBoostReserve = Math.max(this.hydrationBoostReserve, 1.0);
    this.bladderVoidingActive = false;

    // Responsive initial lift while smoothly reaching 95% hydration & ~112 mL/min GFR
    if (this.hydrationLevel < 72) {
      this.hydrationLevel = roundTo(
        clamp(Math.max(this.hydrationLevel + 24, 68), MIN_HYDRATION_LEVEL, MAX_HYDRATION_LEVEL),
        1,
      );
    }
    this.renalBpmOffset *= 0.25;
    this.renalSystolicOffset *= 0.25;
    this.renalHydrationHudOffset *= 0.25;
    this.renalBloodVolumeOffset *= 0.25;

    if (this.ecgRhythm !== 'arrest' && this.status !== 'arrest') {
      this.bpm = roundTo(
        clamp(
          this.currentBaseline.bpm +
            this.fractureStressBpm +
            this.muscleBpmOffset +
            this.hypoxiaBpmOffset +
            this.vascularBpmOffset +
            this.respiratoryBpmOffset +
            this.neuralBpmOffset +
            this.renalBpmOffset +
            this.rhythmBpmOffset,
          0,
          220,
        ),
        1,
      );
      this.systolic = roundTo(
        clamp(
          this.currentBaseline.systolic +
            this.vascularSystolicOffset +
            this.respiratorySystolicOffset +
            this.neuralSystolicOffset +
            this.renalSystolicOffset,
          0,
          260,
        ),
        1,
      );
      this.hydration = roundTo(
        clamp(this.currentBaseline.hydration + this.renalHydrationHudOffset, 0, 100),
        1,
      );
      this.status = evaluatePhysiologyStatus({
        bpm: this.bpm,
        oxygen: this.oxygen,
        systolic: this.systolic,
        diastolic: this.diastolic,
        temp: this.temp,
        pH: this.pH,
        hydration: this.hydration,
        plaqueLevel: this.plaqueLevel,
        clotSeverity: this.clotSeverity,
        stentDeployed: this.stentDeployed,
        bronchoconstriction: this.bronchoconstriction,
        smokeExposure: this.smokeExposure,
        neuralCondition: this.neuralCondition,
        cerebralPerfusion: this.cerebralPerfusion,
        stressLevel: this.stressLevel,
        bloodGlucose: this.bloodGlucose,
        hydrationLevel: this.hydrationLevel,
        kidneyStoneSeverity: this.kidneyStoneSeverity,
        bloodViscosity: this.bloodViscosity,
      });
    }

    this.recordHealthyActionBoost(24);
    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public triggerDehydration(): void {
    this.dehydrationStressActive = true;
    this.kidneyStoneTreatmentActive = false;
    this.targetHydrationLevel = DEHYDRATED_TARGET_LEVEL;
    this.hydrationBoostReserve = 0;

    // Immediate responsive shift into dehydration band while smoothly converging to 32%, GFR 45 & elevated blood viscosity
    this.hydrationLevel = roundTo(
      clamp(Math.min(this.hydrationLevel, 48), MIN_HYDRATION_LEVEL, MAX_HYDRATION_LEVEL),
      1,
    );
    this.renalFiltrationRate = roundTo(
      clamp(Math.min(this.renalFiltrationRate, 62), MIN_RENAL_GFR, MAX_RENAL_GFR),
      1,
    );
    this.bloodViscosity = roundTo(
      clamp(Math.max(this.bloodViscosity, 46), BASELINE_BLOOD_VISCOSITY, 100),
      1,
    );

    // Mild compensatory tachycardia (+10 to +15 BPM) and mild drop in systolic pressure & blood volume
    this.renalBpmOffset = Math.max(this.renalBpmOffset, 12.5);
    if (this.kidneyStoneSeverity <= 15) {
      this.renalSystolicOffset = Math.min(this.renalSystolicOffset, -9.5);
    }
    this.renalHydrationHudOffset = Math.min(this.renalHydrationHudOffset, -22);
    this.renalBloodVolumeOffset = Math.min(this.renalBloodVolumeOffset, -0.35);

    if (this.ecgRhythm !== 'arrest' && this.status !== 'arrest') {
      this.bpm = roundTo(
        clamp(
          this.currentBaseline.bpm +
            this.fractureStressBpm +
            this.muscleBpmOffset +
            this.hypoxiaBpmOffset +
            this.vascularBpmOffset +
            this.respiratoryBpmOffset +
            this.neuralBpmOffset +
            this.renalBpmOffset +
            this.rhythmBpmOffset,
          0,
          220,
        ),
        1,
      );
      this.systolic = roundTo(
        clamp(
          this.currentBaseline.systolic +
            this.vascularSystolicOffset +
            this.respiratorySystolicOffset +
            this.neuralSystolicOffset +
            this.renalSystolicOffset,
          0,
          260,
        ),
        1,
      );
      this.hydration = roundTo(
        clamp(this.currentBaseline.hydration + this.renalHydrationHudOffset, 0, 100),
        1,
      );
      this.bloodVolumeLiters = roundTo(
        Math.max(2.8, this.currentBaseline.bloodVolumeLiters + this.renalBloodVolumeOffset),
        2,
      );
      if (this.status !== 'critical') {
        this.status = 'stressed';
      }
    }

    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public triggerKidneyStone(): void {
    this.kidneyStoneTreatmentActive = false;
    this.targetKidneyStoneSeverity = KIDNEY_STONE_TARGET_SEVERITY;
    this.dehydrationStressActive = true;
    this.targetHydrationLevel = KIDNEY_STONE_TARGET_HYDRATION;
    this.hydrationBoostReserve = 0;

    // Responsive initial surge above critical obstruction threshold (>60) while smoothly reaching 85
    this.kidneyStoneSeverity = roundTo(
      clamp(Math.max(this.kidneyStoneSeverity, 66), 0, 100),
      1,
    );
    this.hydrationLevel = roundTo(
      clamp(Math.min(this.hydrationLevel, 48), MIN_HYDRATION_LEVEL, MAX_HYDRATION_LEVEL),
      1,
    );
    this.renalFiltrationRate = roundTo(
      clamp(Math.min(this.renalFiltrationRate, 56), MIN_RENAL_GFR, MAX_RENAL_GFR),
      1,
    );
    this.bloodViscosity = roundTo(
      clamp(Math.max(this.bloodViscosity, 58), BASELINE_BLOOD_VISCOSITY, 100),
      1,
    );

    // Ureteral obstruction, renal colic & hemoconcentration elevate BPM (+12-18) and systolic BP (+10-15 mmHg)
    this.renalBpmOffset = Math.max(this.renalBpmOffset, 15.5);
    this.renalSystolicOffset = Math.max(this.renalSystolicOffset, 12.5);
    this.renalHydrationHudOffset = Math.min(this.renalHydrationHudOffset, -20);
    this.renalBloodVolumeOffset = Math.min(this.renalBloodVolumeOffset, -0.32);

    if (this.ecgRhythm !== 'arrest' && this.status !== 'arrest') {
      this.bpm = roundTo(
        clamp(
          this.currentBaseline.bpm +
            this.fractureStressBpm +
            this.muscleBpmOffset +
            this.hypoxiaBpmOffset +
            this.vascularBpmOffset +
            this.respiratoryBpmOffset +
            this.neuralBpmOffset +
            this.renalBpmOffset +
            this.rhythmBpmOffset,
          0,
          220,
        ),
        1,
      );
      this.systolic = roundTo(
        clamp(
          this.currentBaseline.systolic +
            this.vascularSystolicOffset +
            this.respiratorySystolicOffset +
            this.neuralSystolicOffset +
            this.renalSystolicOffset,
          0,
          260,
        ),
        1,
      );
      this.hydration = roundTo(
        clamp(this.currentBaseline.hydration + this.renalHydrationHudOffset, 0, 100),
        1,
      );
      this.bloodVolumeLiters = roundTo(
        Math.max(2.8, this.currentBaseline.bloodVolumeLiters + this.renalBloodVolumeOffset),
        2,
      );
      this.status = 'critical';
    }

    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public treatKidneyStoneAndHydrate(): void {
    this.kidneyStoneTreatmentActive = true;
    this.targetKidneyStoneSeverity = 0;
    this.dehydrationStressActive = false;
    this.targetHydrationLevel = HYDRATED_TARGET_LEVEL;
    this.hydrationBoostReserve = Math.max(this.hydrationBoostReserve, 1.0);
    this.bladderVoidingActive = false;

    // Rapid therapeutic hydration + ureteral smooth-muscle relaxation & stone dissolution
    if (this.hydrationLevel < 76) {
      this.hydrationLevel = roundTo(
        clamp(Math.max(this.hydrationLevel + 26, 74), MIN_HYDRATION_LEVEL, MAX_HYDRATION_LEVEL),
        1,
      );
    }
    if (this.kidneyStoneSeverity > 56) {
      this.kidneyStoneSeverity = roundTo(Math.min(this.kidneyStoneSeverity, 56), 1);
    }
    if (this.bloodViscosity > 44) {
      this.bloodViscosity = roundTo(
        clamp(this.bloodViscosity - 16, BASELINE_BLOOD_VISCOSITY, 100),
        1,
      );
    }
    if (this.renalFiltrationRate < 78) {
      this.renalFiltrationRate = roundTo(
        clamp(Math.max(this.renalFiltrationRate + 24, 76), MIN_RENAL_GFR, MAX_RENAL_GFR),
        1,
      );
    }

    this.renalBpmOffset *= 0.22;
    this.renalSystolicOffset *= 0.22;
    this.renalHydrationHudOffset *= 0.22;
    this.renalBloodVolumeOffset *= 0.22;

    if (this.ecgRhythm !== 'arrest' && this.status !== 'arrest') {
      this.bpm = roundTo(
        clamp(
          this.currentBaseline.bpm +
            this.fractureStressBpm +
            this.muscleBpmOffset +
            this.hypoxiaBpmOffset +
            this.vascularBpmOffset +
            this.respiratoryBpmOffset +
            this.neuralBpmOffset +
            this.renalBpmOffset +
            this.rhythmBpmOffset,
          0,
          220,
        ),
        1,
      );
      this.systolic = roundTo(
        clamp(
          this.currentBaseline.systolic +
            this.vascularSystolicOffset +
            this.respiratorySystolicOffset +
            this.neuralSystolicOffset +
            this.renalSystolicOffset,
          0,
          260,
        ),
        1,
      );
      this.hydration = roundTo(
        clamp(this.currentBaseline.hydration + this.renalHydrationHudOffset, 0, 100),
        1,
      );
      this.status = evaluatePhysiologyStatus({
        bpm: this.bpm,
        oxygen: this.oxygen,
        systolic: this.systolic,
        diastolic: this.diastolic,
        temp: this.temp,
        pH: this.pH,
        hydration: this.hydration,
        plaqueLevel: this.plaqueLevel,
        clotSeverity: this.clotSeverity,
        stentDeployed: this.stentDeployed,
        bronchoconstriction: this.bronchoconstriction,
        smokeExposure: this.smokeExposure,
        neuralCondition: this.neuralCondition,
        cerebralPerfusion: this.cerebralPerfusion,
        stressLevel: this.stressLevel,
        bloodGlucose: this.bloodGlucose,
        hydrationLevel: this.hydrationLevel,
        kidneyStoneSeverity: 0,
        bloodViscosity: BASELINE_BLOOD_VISCOSITY,
      });
    }

    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public triggerBladderVoid(): void {
    this.bladderVoidingActive = true;
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public triggerSystemicInfection(): void {
    this.immuneClearingActive = false;
    this.targetInfectionLevel = TARGET_SYSTEMIC_INFECTION;
    this.targetImmunePeakActivation = TARGET_PEAK_IMMUNE_ACTIVATION;
    this.targetImmuneFeverTemp = BACTERIA_FEVER_TARGET_TEMP;
    this.infectionLevel = roundTo(Math.max(this.infectionLevel, 42), 1);
    this.immuneActivation = roundTo(Math.max(this.immuneActivation, 48), 1);

    // Kick off febrile & inflammatory tachycardia response immediately, then ramp smoothly in tick(dt)
    this.immuneTempOffset = Math.max(this.immuneTempOffset, 1.82);
    this.immuneBpmOffset = Math.max(this.immuneBpmOffset, 15.5);

    if (this.ecgRhythm !== 'arrest' && this.status !== 'arrest') {
      this.temp = roundTo(
        clamp(
          this.currentBaseline.temp +
            this.muscleTempOffset +
            this.metabolicTempOffset +
            this.immuneTempOffset,
          28,
          43,
        ),
        2,
      );
      this.bpm = roundTo(
        clamp(
          this.currentBaseline.bpm +
            this.fractureStressBpm +
            this.muscleBpmOffset +
            this.hypoxiaBpmOffset +
            this.vascularBpmOffset +
            this.respiratoryBpmOffset +
            this.neuralBpmOffset +
            this.renalBpmOffset +
            this.metabolicBpmOffset +
            this.immuneBpmOffset +
            this.rhythmBpmOffset,
          0,
          220,
        ),
        1,
      );
      this.status =
        this.infectionLevel > 85
          ? 'critical'
          : this.status === 'critical'
            ? 'critical'
            : 'stressed';
    }

    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public injectBacteria(): void {
    this.immuneClearingActive = false;
    this.pathogenType = 'bacteria';
    this.pathogenCount = INITIAL_BACTERIA_COUNT;
    this.phagocytosedCount = 0;
    this.targetInfectionLevel = TARGET_BACTERIA_INFECTION;
    this.targetImmunePeakActivation = TARGET_PEAK_IMMUNE_ACTIVATION;
    this.targetImmuneFeverTemp = BACTERIA_FEVER_TARGET_TEMP;

    this.infectionLevel = roundTo(Math.max(this.infectionLevel, 42), 1);
    // Start immune activation just under 50 so brief pathogen replication is observable before full mobilization to 90
    this.immuneActivation = roundTo(
      clamp(Math.min(Math.max(this.immuneActivation, 36), 44), 0, 100),
      1,
    );

    // Initiate bacterial fever toward 38.9 °C and tachycardia (+14 to +20 BPM)
    const feverDelta = Math.max(0.8, BACTERIA_FEVER_TARGET_TEMP - this.currentBaseline.temp);
    this.immuneTempOffset = Math.max(this.immuneTempOffset, feverDelta * 0.72);
    this.immuneBpmOffset = Math.max(this.immuneBpmOffset, 15.0);

    if (this.ecgRhythm !== 'arrest' && this.status !== 'arrest') {
      this.temp = roundTo(
        clamp(
          this.currentBaseline.temp +
            this.muscleTempOffset +
            this.metabolicTempOffset +
            this.immuneTempOffset,
          28,
          43,
        ),
        2,
      );
      this.bpm = roundTo(
        clamp(
          this.currentBaseline.bpm +
            this.fractureStressBpm +
            this.muscleBpmOffset +
            this.hypoxiaBpmOffset +
            this.vascularBpmOffset +
            this.respiratoryBpmOffset +
            this.neuralBpmOffset +
            this.renalBpmOffset +
            this.metabolicBpmOffset +
            this.immuneBpmOffset +
            this.rhythmBpmOffset,
          0,
          220,
        ),
        1,
      );
      this.status = this.status === 'critical' ? 'critical' : 'stressed';
    }

    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public injectVirus(): void {
    this.immuneClearingActive = false;
    this.pathogenType = 'virus';
    this.pathogenCount = INITIAL_VIRUS_COUNT;
    this.phagocytosedCount = 0;
    this.targetInfectionLevel = TARGET_VIRUS_INFECTION;
    this.targetImmunePeakActivation = TARGET_VIRUS_IMMUNE_ACTIVATION;
    this.targetImmuneFeverTemp = VIRUS_FEVER_TARGET_TEMP;

    this.infectionLevel = roundTo(Math.max(this.infectionLevel, 48), 1);
    // Start immune activation just under 50 to show viral replication before strong T-cell/B-cell surge toward 95
    this.immuneActivation = roundTo(
      clamp(Math.min(Math.max(this.immuneActivation, 38), 46), 0, 100),
      1,
    );

    // Initiate high viral fever toward 39.3 °C and elevated heart rate (+17 to +22 BPM)
    const feverDelta = Math.max(1.0, VIRUS_FEVER_TARGET_TEMP - this.currentBaseline.temp);
    this.immuneTempOffset = Math.max(this.immuneTempOffset, feverDelta * 0.74);
    this.immuneBpmOffset = Math.max(this.immuneBpmOffset, 17.5);

    if (this.ecgRhythm !== 'arrest' && this.status !== 'arrest') {
      this.temp = roundTo(
        clamp(
          this.currentBaseline.temp +
            this.muscleTempOffset +
            this.metabolicTempOffset +
            this.immuneTempOffset,
          28,
          43,
        ),
        2,
      );
      this.bpm = roundTo(
        clamp(
          this.currentBaseline.bpm +
            this.fractureStressBpm +
            this.muscleBpmOffset +
            this.hypoxiaBpmOffset +
            this.vascularBpmOffset +
            this.respiratoryBpmOffset +
            this.neuralBpmOffset +
            this.renalBpmOffset +
            this.metabolicBpmOffset +
            this.immuneBpmOffset +
            this.rhythmBpmOffset,
          0,
          220,
        ),
        1,
      );
      this.status = this.status === 'critical' ? 'critical' : 'stressed';
    }

    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public recordPhagocytosis(amount = 1): void {
    if (!Number.isFinite(amount) || amount <= 0) {
      return;
    }

    const engulfedDelta = Math.max(1, Math.round(amount));
    this.phagocytosedCount += engulfedDelta;

    if (this.pathogenCount > 0) {
      this.pathogenCount = roundTo(
        clamp(this.pathogenCount - amount, 0, 100),
        1,
      );
    }

    // Smoothly taper infection & fever as pathogen load drops near zero
    if (this.pathogenCount <= 1.2) {
      this.pathogenCount = 0;
      this.pathogenType = 'none';
      this.targetInfectionLevel = 0;
      this.immuneClearingActive = true;
    } else if (this.pathogenCount < 24) {
      const residualRatio = clamp(this.pathogenCount / 24, 0, 1);
      const peakTarget =
        this.pathogenType === 'virus'
          ? TARGET_VIRUS_INFECTION
          : TARGET_BACTERIA_INFECTION;
      this.targetInfectionLevel = Math.min(
        this.targetInfectionLevel,
        roundTo(peakTarget * residualRatio, 1),
      );
    }

    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public resolveInfectionAndBoostImmunity(): void {
    this.immuneClearingActive = true;
    this.targetInfectionLevel = 0;
    this.pathogenCount = 0;
    this.pathogenType = 'none';
    this.targetImmunePeakActivation = TARGET_PEAK_IMMUNE_ACTIVATION;
    this.targetImmuneFeverTemp = BACTERIA_FEVER_TARGET_TEMP;

    if (this.infectionLevel > 28) {
      this.infectionLevel = roundTo(Math.min(this.infectionLevel, 24), 1);
    }
    this.immuneTempOffset *= 0.18;
    this.immuneBpmOffset *= 0.2;

    if (this.ecgRhythm !== 'arrest' && this.status !== 'arrest') {
      this.temp = roundTo(
        clamp(
          Math.min(this.temp, 37.0),
          this.currentBaseline.temp,
          37.05,
        ),
        2,
      );
      this.bpm = roundTo(
        clamp(
          this.currentBaseline.bpm +
            this.fractureStressBpm +
            this.muscleBpmOffset +
            this.hypoxiaBpmOffset +
            this.vascularBpmOffset +
            this.respiratoryBpmOffset +
            this.neuralBpmOffset +
            this.renalBpmOffset +
            this.metabolicBpmOffset +
            this.immuneBpmOffset +
            this.rhythmBpmOffset,
          0,
          220,
        ),
        1,
      );
      this.status = evaluatePhysiologyStatus({
        bpm: this.bpm,
        oxygen: this.oxygen,
        systolic: this.systolic,
        diastolic: this.diastolic,
        temp: this.temp,
        pH: this.pH,
        hydration: this.hydration,
        plaqueLevel: this.plaqueLevel,
        clotSeverity: this.clotSeverity,
        stentDeployed: this.stentDeployed,
        bronchoconstriction: this.bronchoconstriction,
        smokeExposure: this.smokeExposure,
        neuralCondition: this.neuralCondition,
        cerebralPerfusion: this.cerebralPerfusion,
        stressLevel: this.stressLevel,
        bloodGlucose: this.bloodGlucose,
        hydrationLevel: this.hydrationLevel,
        kidneyStoneSeverity: this.kidneyStoneTreatmentActive
          ? Math.min(this.kidneyStoneSeverity, 50)
          : this.kidneyStoneSeverity,
        bloodViscosity: this.kidneyStoneTreatmentActive
          ? Math.min(this.bloodViscosity, 42)
          : this.bloodViscosity,
        infectionLevel: 0,
      });
    }

    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public triggerAdrenalineSurge(): void {
    this.endocrineRestoring = false;
    // Spike adrenaline swiftly toward 92 with slight reserve for smooth peak & homeostatic decay
    this.adrenalineLevel = roundTo(
      clamp(Math.max(this.adrenalineLevel, 86), 0, 100),
      1,
    );
    this.adrenalineSurgeReserve = Math.max(
      this.adrenalineSurgeReserve,
      Math.max(0, TARGET_ADRENALINE_SURGE - this.adrenalineLevel) + 4,
    );

    // Immediate glycogenolysis mobilization (+25 mg/dL blood glucose)
    this.bloodGlucose = roundTo(
      clamp(this.bloodGlucose + 25, MIN_BLOOD_GLUCOSE, MAX_BLOOD_GLUCOSE),
      1,
    );

    // Immediate fight-or-flight cardiorespiratory mobilization (+36 BPM, +22 mmHg systolic, +10 RR)
    this.hormonalBpmOffset = Math.max(
      this.hormonalBpmOffset,
      this.getTargetHormonalBpmOffset(),
    );
    this.hormonalSystolicOffset = Math.max(
      this.hormonalSystolicOffset,
      this.getTargetHormonalSystolicOffset(),
    );
    this.hormonalRrOffset = Math.max(
      this.hormonalRrOffset,
      this.getTargetHormonalRrOffset(),
    );

    if (this.ecgRhythm !== 'arrest' && this.status !== 'arrest') {
      this.bpm = roundTo(
        clamp(
          this.currentBaseline.bpm +
            this.fractureStressBpm +
            this.muscleBpmOffset +
            this.hypoxiaBpmOffset +
            this.vascularBpmOffset +
            this.respiratoryBpmOffset +
            this.neuralBpmOffset +
            this.renalBpmOffset +
            this.metabolicBpmOffset +
            this.immuneBpmOffset +
            this.bleedBpmOffset +
            this.hormonalBpmOffset +
            this.rhythmBpmOffset,
          0,
          220,
        ),
        1,
      );
      this.systolic = roundTo(
        clamp(
          this.currentBaseline.systolic +
            this.vascularSystolicOffset +
            this.respiratorySystolicOffset +
            this.neuralSystolicOffset +
            this.renalSystolicOffset +
            this.metabolicSystolicOffset +
            this.bleedSystolicOffset +
            this.hormonalSystolicOffset,
          0,
          260,
        ),
        1,
      );
      this.respiratoryRate = roundTo(
        clamp(
          Math.max(
            this.respiratoryRate,
            this.currentBaseline.respiratoryRate + this.hormonalRrOffset,
          ),
          6,
          42,
        ),
        1,
      );
      if (this.status !== 'critical') {
        this.status = 'stressed';
      }
    }

    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public injectInsulinDose(): void {
    this.endocrineRestoring = false;
    const wasHyperglycemic = this.bloodGlucose > 140;

    // Raise insulin smoothly toward 88 & engage accelerated cellular glucose uptake
    this.insulinDoseActive = true;
    this.insulinDoseTimer = INSULIN_DOSE_ACTIVE_DURATION;
    this.insulinLevel = roundTo(
      clamp(Math.max(this.insulinLevel, 68), 0, 100),
      1,
    );
    this.glucoseAbsorptionReserve = 0;

    // Begin clearing excess blood glucose back toward healthy 90-100 mg/dL & lift cellular energy
    if (this.bloodGlucose > 115) {
      this.bloodGlucose = roundTo(
        clamp(
          this.bloodGlucose - (this.bloodGlucose - BASELINE_BLOOD_GLUCOSE) * 0.35,
          BASELINE_BLOOD_GLUCOSE,
          MAX_BLOOD_GLUCOSE,
        ),
        1,
      );
    }
    this.cellularEnergy = roundTo(
      clamp(Math.max(this.cellularEnergy + 8, 86), 0, 100),
      1,
    );

    // Calm hyperglycemia metabolic stress
    this.metabolicSystolicOffset *= 0.3;
    if (this.liverDetoxLoad <= 55 && this.bloodViscosity <= 50) {
      this.metabolicDominoAlertActive = false;
    }

    if (wasHyperglycemic) {
      this.insulinDominoAlertTimer = INSULIN_ALERT_DURATION;
    }

    if (this.ecgRhythm !== 'arrest' && this.status !== 'arrest') {
      this.status = evaluatePhysiologyStatus({
        bpm: this.bpm,
        oxygen: this.oxygen,
        systolic: this.systolic,
        diastolic: this.diastolic,
        temp: this.temp,
        pH: this.pH,
        hydration: this.hydration,
        plaqueLevel: this.plaqueLevel,
        clotSeverity: this.clotSeverity,
        stentDeployed: this.stentDeployed,
        bronchoconstriction: this.bronchoconstriction,
        smokeExposure: this.smokeExposure,
        neuralCondition: this.neuralCondition,
        cerebralPerfusion: this.cerebralPerfusion,
        stressLevel: this.stressLevel,
        bloodGlucose: this.bloodGlucose,
        hydrationLevel: this.hydrationLevel,
        kidneyStoneSeverity: this.kidneyStoneTreatmentActive
          ? Math.min(this.kidneyStoneSeverity, 50)
          : this.kidneyStoneSeverity,
        bloodViscosity: this.kidneyStoneTreatmentActive
          ? Math.min(this.bloodViscosity, 42)
          : this.bloodViscosity,
        infectionLevel: this.immuneClearingActive
          ? Math.min(this.infectionLevel, 24)
          : this.infectionLevel,
        vesselTearSeverity: this.coagulationCascadeBoosted
          ? Math.min(this.vesselTearSeverity, 45)
          : this.vesselTearSeverity,
        adrenalineLevel: this.adrenalineLevel,
        thyroidLevel: this.thyroidLevel,
      });
    }

    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public triggerHyperthyroid(): void {
    this.endocrineRestoring = false;
    this.targetThyroidLevel = TARGET_HYPERTHYROID_LEVEL;
    // Responsive initial surge above hyperthyroid threshold (>72) while smoothly rising to 88
    this.thyroidLevel = roundTo(
      clamp(Math.max(this.thyroidLevel, 76), 0, 100),
      1,
    );

    // Initiate basal metabolic rate acceleration (+0.6 to +0.9 °C temp, +16 to +22 BPM, +4 to +6 RR)
    this.hormonalTempOffset = Math.max(
      this.hormonalTempOffset,
      this.getTargetHormonalTempOffset() * 0.78,
    );
    this.hormonalBpmOffset = Math.max(
      this.hormonalBpmOffset,
      this.getTargetHormonalBpmOffset() * 0.78,
    );
    this.hormonalRrOffset = Math.max(
      this.hormonalRrOffset,
      this.getTargetHormonalRrOffset() * 0.78,
    );

    if (this.ecgRhythm !== 'arrest' && this.status !== 'arrest') {
      this.temp = roundTo(
        clamp(
          this.currentBaseline.temp +
            this.muscleTempOffset +
            this.metabolicTempOffset +
            this.immuneTempOffset +
            this.hormonalTempOffset,
          28,
          43,
        ),
        2,
      );
      this.bpm = roundTo(
        clamp(
          this.currentBaseline.bpm +
            this.fractureStressBpm +
            this.muscleBpmOffset +
            this.hypoxiaBpmOffset +
            this.vascularBpmOffset +
            this.respiratoryBpmOffset +
            this.neuralBpmOffset +
            this.renalBpmOffset +
            this.metabolicBpmOffset +
            this.immuneBpmOffset +
            this.bleedBpmOffset +
            this.hormonalBpmOffset +
            this.rhythmBpmOffset,
          0,
          220,
        ),
        1,
      );
      this.respiratoryRate = roundTo(
        clamp(
          Math.max(
            this.respiratoryRate,
            this.currentBaseline.respiratoryRate + this.hormonalRrOffset,
          ),
          6,
          42,
        ),
        1,
      );
      if (this.status !== 'critical') {
        this.status = 'stressed';
      }
    }

    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public restoreHormonalBalance(): void {
    this.endocrineRestoring = true;
    this.adrenalineSurgeReserve = 0;
    this.targetThyroidLevel = BASELINE_THYROID_LEVEL;
    this.insulinDoseActive = false;
    this.insulinDoseTimer = 0;
    this.insulinDominoAlertTimer = 0;
    this.glucoseAbsorptionReserve = 0;

    // Responsive initial normalization toward euthyroid/baseline values while smoothly converging in tick(dt)
    this.adrenalineLevel = roundTo(
      clamp(
        this.adrenalineLevel +
          (BASELINE_ADRENALINE_LEVEL - this.adrenalineLevel) * 0.55,
        0,
        100,
      ),
      1,
    );
    this.thyroidLevel = roundTo(
      clamp(
        this.thyroidLevel + (BASELINE_THYROID_LEVEL - this.thyroidLevel) * 0.55,
        0,
        100,
      ),
      1,
    );
    this.insulinLevel = roundTo(
      clamp(
        this.insulinLevel + (BASELINE_INSULIN_LEVEL - this.insulinLevel) * 0.5,
        0,
        100,
      ),
      1,
    );
    this.bloodGlucose = roundTo(
      clamp(
        this.bloodGlucose + (BASELINE_BLOOD_GLUCOSE - this.bloodGlucose) * 0.55,
        MIN_BLOOD_GLUCOSE,
        MAX_BLOOD_GLUCOSE,
      ),
      1,
    );
    this.cellularEnergy = roundTo(
      clamp(
        this.cellularEnergy +
          (RESTORED_CELLULAR_ENERGY - this.cellularEnergy) * 0.5,
        0,
        100,
      ),
      1,
    );

    // Phase 47: Restore sex-appropriate testosterone, estrogen, progesterone & follicular baseline
    const isMale = this.sex === 'male';
    this.sexHormoneImbalanceActive = false;
    this.femaleCycleActive = false;
    this.femaleCycleAlertTimer = 0;
    this.femaleCyclePhase = 'follicular';
    this.targetTestosteroneLevel = isMale
      ? MALE_BASELINE_TESTOSTERONE
      : FEMALE_BASELINE_TESTOSTERONE;
    this.targetEstrogenLevel = isMale
      ? MALE_BASELINE_ESTROGEN
      : FEMALE_BASELINE_ESTROGEN;
    this.targetProgesteroneLevel = isMale
      ? MALE_BASELINE_PROGESTERONE
      : FEMALE_BASELINE_PROGESTERONE;
    this.testosteroneLevel = roundTo(
      clamp(
        this.testosteroneLevel +
          (this.targetTestosteroneLevel - this.testosteroneLevel) * 0.55,
        0,
        100,
      ),
      1,
    );
    this.estrogenLevel = roundTo(
      clamp(
        this.estrogenLevel +
          (this.targetEstrogenLevel - this.estrogenLevel) * 0.55,
        0,
        100,
      ),
      1,
    );
    this.progesteroneLevel = roundTo(
      clamp(
        this.progesteroneLevel +
          (this.targetProgesteroneLevel - this.progesteroneLevel) * 0.55,
        0,
        100,
      ),
      1,
    );

    this.hormonalBpmOffset *= 0.25;
    this.hormonalSystolicOffset *= 0.25;
    this.hormonalTempOffset *= 0.25;
    this.hormonalRrOffset *= 0.25;
    this.sexHormoneBpmOffset *= 0.25;
    this.sexHormoneTempOffset *= 0.25;

    if (
      this.boneCondition === 'healthy' &&
      this.fractureSeverity === 0 &&
      this.boneDensity < DEFAULT_BONE_DENSITY
    ) {
      this.boneDensity = roundTo(
        clamp(
          this.boneDensity + (DEFAULT_BONE_DENSITY - this.boneDensity) * 0.5,
          MIN_BONE_DENSITY,
          MAX_BONE_DENSITY,
        ),
        1,
      );
    }

    if (this.ecgRhythm !== 'arrest' && this.status !== 'arrest') {
      this.temp = roundTo(
        clamp(
          this.currentBaseline.temp +
            this.muscleTempOffset +
            this.metabolicTempOffset +
            this.immuneTempOffset +
            this.hormonalTempOffset +
            this.sexHormoneTempOffset,
          28,
          43,
        ),
        2,
      );
      this.bpm = roundTo(
        clamp(
          this.currentBaseline.bpm +
            this.fractureStressBpm +
            this.muscleBpmOffset +
            this.hypoxiaBpmOffset +
            this.vascularBpmOffset +
            this.respiratoryBpmOffset +
            this.neuralBpmOffset +
            this.renalBpmOffset +
            this.metabolicBpmOffset +
            this.immuneBpmOffset +
            this.bleedBpmOffset +
            this.hormonalBpmOffset +
            this.sexHormoneBpmOffset +
            this.rhythmBpmOffset,
          0,
          220,
        ),
        1,
      );
      this.systolic = roundTo(
        clamp(
          this.currentBaseline.systolic +
            this.vascularSystolicOffset +
            this.respiratorySystolicOffset +
            this.neuralSystolicOffset +
            this.renalSystolicOffset +
            this.metabolicSystolicOffset +
            this.bleedSystolicOffset +
            this.hormonalSystolicOffset,
          0,
          260,
        ),
        1,
      );
      this.status = evaluatePhysiologyStatus({
        bpm: this.bpm,
        oxygen: this.oxygen,
        systolic: this.systolic,
        diastolic: this.diastolic,
        temp: this.temp,
        pH: this.pH,
        hydration: this.hydration,
        plaqueLevel: this.plaqueLevel,
        clotSeverity: this.clotSeverity,
        stentDeployed: this.stentDeployed,
        bronchoconstriction: this.bronchoconstriction,
        smokeExposure: this.smokeExposure,
        neuralCondition: this.neuralCondition,
        cerebralPerfusion: this.cerebralPerfusion,
        stressLevel: this.stressLevel,
        bloodGlucose: this.bloodGlucose,
        hydrationLevel: this.hydrationLevel,
        kidneyStoneSeverity: this.kidneyStoneTreatmentActive
          ? Math.min(this.kidneyStoneSeverity, 50)
          : this.kidneyStoneSeverity,
        bloodViscosity: this.kidneyStoneTreatmentActive
          ? Math.min(this.bloodViscosity, 42)
          : this.bloodViscosity,
        infectionLevel: this.immuneClearingActive
          ? Math.min(this.infectionLevel, 24)
          : this.infectionLevel,
        vesselTearSeverity: this.coagulationCascadeBoosted
          ? Math.min(this.vesselTearSeverity, 45)
          : this.vesselTearSeverity,
        adrenalineLevel: BASELINE_ADRENALINE_LEVEL,
        thyroidLevel: BASELINE_THYROID_LEVEL,
        sexHormoneImbalanceActive: false,
      });
    }

    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public cycleFemaleHormonePhase(): void {
    if (this.sex !== 'female') {
      return;
    }

    this.endocrineRestoring = false;
    this.sexHormoneImbalanceActive = false;
    this.femaleCycleActive = true;

    const nextPhase: FemaleCyclePhase =
      this.femaleCyclePhase === 'follicular'
        ? 'ovulatory'
        : this.femaleCyclePhase === 'ovulatory'
          ? 'luteal'
          : 'follicular';
    this.femaleCyclePhase = nextPhase;

    if (nextPhase === 'follicular') {
      this.targetEstrogenLevel = 72;
      this.targetProgesteroneLevel = 18;
      this.targetTestosteroneLevel = FEMALE_BASELINE_TESTOSTERONE;
    } else if (nextPhase === 'ovulatory') {
      this.targetEstrogenLevel = 94;
      this.targetProgesteroneLevel = 22;
      this.targetTestosteroneLevel = 18;
    } else {
      this.targetEstrogenLevel = 55;
      this.targetProgesteroneLevel = 88;
      this.targetTestosteroneLevel = 15;
    }

    this.estrogenLevel = roundTo(
      clamp(
        this.estrogenLevel +
          (this.targetEstrogenLevel - this.estrogenLevel) * 0.52,
        0,
        100,
      ),
      1,
    );
    this.progesteroneLevel = roundTo(
      clamp(
        this.progesteroneLevel +
          (this.targetProgesteroneLevel - this.progesteroneLevel) * 0.52,
        0,
        100,
      ),
      1,
    );
    this.testosteroneLevel = roundTo(
      clamp(
        this.testosteroneLevel +
          (this.targetTestosteroneLevel - this.testosteroneLevel) * 0.52,
        0,
        100,
      ),
      1,
    );

    if (nextPhase === 'ovulatory') {
      this.cellularEnergy = roundTo(
        clamp(Math.max(this.cellularEnergy, 86), 0, 100),
        1,
      );
    }

    this.sexHormoneBpmOffset *= 0.25;
    this.sexHormoneTempOffset =
      this.sexHormoneTempOffset +
      (this.getTargetSexHormoneTempOffset() - this.sexHormoneTempOffset) * 0.5;
    this.femaleCycleAlertTimer = FEMALE_CYCLE_ALERT_DURATION;

    if (this.ecgRhythm !== 'arrest' && this.status !== 'arrest') {
      this.temp = roundTo(
        clamp(
          this.currentBaseline.temp +
            this.muscleTempOffset +
            this.metabolicTempOffset +
            this.immuneTempOffset +
            this.hormonalTempOffset +
            this.sexHormoneTempOffset,
          28,
          43,
        ),
        2,
      );
    }

    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public triggerSexHormoneImbalance(): void {
    this.endocrineRestoring = false;
    this.femaleCycleActive = false;
    this.femaleCycleAlertTimer = 0;
    this.sexHormoneImbalanceActive = true;

    if (this.sex === 'male') {
      this.targetTestosteroneLevel = MALE_DEFICIT_TESTOSTERONE;
      this.targetEstrogenLevel = MALE_BASELINE_ESTROGEN;
      this.targetProgesteroneLevel = MALE_BASELINE_PROGESTERONE;
      this.testosteroneLevel = roundTo(
        clamp(
          this.testosteroneLevel +
            (MALE_DEFICIT_TESTOSTERONE - this.testosteroneLevel) * 0.48,
          0,
          100,
        ),
        1,
      );
      this.cellularEnergy = roundTo(
        clamp(this.cellularEnergy - 6, 15, 100),
        1,
      );
      if (this.boneCondition === 'healthy' && !this.isBoneHealingBoosted) {
        this.boneDensity = roundTo(
          clamp(this.boneDensity - 4, 78, MAX_BONE_DENSITY),
          1,
        );
      }
      this.muscleEnergy = roundTo(
        clamp(this.muscleEnergy - 6, 30, 100),
        1,
      );
    } else {
      this.targetEstrogenLevel = FEMALE_DEFICIT_ESTROGEN;
      this.targetProgesteroneLevel = FEMALE_DEFICIT_PROGESTERONE;
      this.targetTestosteroneLevel = 12;
      this.estrogenLevel = roundTo(
        clamp(
          this.estrogenLevel +
            (FEMALE_DEFICIT_ESTROGEN - this.estrogenLevel) * 0.48,
          0,
          100,
        ),
        1,
      );
      this.progesteroneLevel = roundTo(
        clamp(
          this.progesteroneLevel +
            (FEMALE_DEFICIT_PROGESTERONE - this.progesteroneLevel) * 0.48,
          0,
          100,
        ),
        1,
      );
      if (this.boneCondition === 'healthy' && !this.isBoneHealingBoosted) {
        this.boneDensity = roundTo(
          clamp(this.boneDensity - 5, 76, MAX_BONE_DENSITY),
          1,
        );
      }
      this.sexHormoneBpmOffset = Math.max(this.sexHormoneBpmOffset, 6.5);
    }

    if (this.ecgRhythm !== 'arrest' && this.status !== 'arrest') {
      this.bpm = roundTo(
        clamp(
          this.currentBaseline.bpm +
            this.fractureStressBpm +
            this.muscleBpmOffset +
            this.hypoxiaBpmOffset +
            this.vascularBpmOffset +
            this.respiratoryBpmOffset +
            this.neuralBpmOffset +
            this.renalBpmOffset +
            this.metabolicBpmOffset +
            this.immuneBpmOffset +
            this.bleedBpmOffset +
            this.hormonalBpmOffset +
            this.sexHormoneBpmOffset +
            this.rhythmBpmOffset,
          0,
          220,
        ),
        1,
      );
      if (this.status !== 'critical') {
        this.status = 'stressed';
      }
    }

    this.updateCardiopulmonaryCouplingMetrics();
    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public tick(dt: number): void {
    if (!Number.isFinite(dt) || dt <= 0) {
      return;
    }

    const safeDt = Math.min(dt, MAX_DT_SECONDS);
    this.elapsedTime += safeDt;

    // Phase 15: Natural or boosted skin tissue regeneration
    if (this.woundSeverity > 0) {
      const healRate = this.isHealingBoosted
        ? BOOSTED_SKIN_HEAL_RATE
        : NATURAL_SKIN_HEAL_RATE;
      this.woundSeverity = clamp(this.woundSeverity - healRate * safeDt, 0, 100);
      if (this.woundSeverity <= 0.001) {
        this.woundSeverity = 0;
        this.skinCondition = 'healthy';
        this.isHealingBoosted = false;
      }
    }

    // Phase 18: Skeletal fracture callus healing & osteoblast mineralization recovery
    if (this.fractureSeverity > 0) {
      const boneHealRate = this.isBoneHealingBoosted
        ? BOOSTED_FRACTURE_HEAL_RATE
        : NATURAL_FRACTURE_HEAL_RATE;
      this.fractureSeverity = clamp(
        this.fractureSeverity - boneHealRate * safeDt,
        0,
        100,
      );
      if (this.fractureSeverity <= 0.001) {
        this.fractureSeverity = 0;
      }
    }

    if (this.isBoneHealingBoosted && this.boneDensity < TARGET_BOOSTED_BONE_DENSITY) {
      this.boneDensity = clamp(
        this.boneDensity + BOOSTED_BONE_DENSITY_RECOVERY_RATE * safeDt,
        MIN_BONE_DENSITY,
        MAX_BONE_DENSITY,
      );
      if (this.boneDensity >= TARGET_BOOSTED_BONE_DENSITY) {
        this.boneDensity = Math.min(MAX_BONE_DENSITY, Math.max(this.boneDensity, 99));
      }
    }

    if (this.fractureSeverity === 0) {
      if (this.boneDensity >= 90) {
        this.boneCondition = 'healthy';
        if (this.boneDensity >= TARGET_BOOSTED_BONE_DENSITY) {
          this.isBoneHealingBoosted = false;
        }
      } else if (this.boneCondition === 'fracture') {
        this.boneCondition = 'osteoporosis';
      }
    }

    if (this.fractureStressBpm > 0) {
      this.fractureStressBpm *= Math.exp(-FRACTURE_BPM_STRESS_DECAY * safeDt);
      if (this.fractureStressBpm < 0.05) {
        this.fractureStressBpm = 0;
      }
    }

    // Phase 20: Muscular exertion, anaerobic lactic acid buildup, ATP/glycogen & recovery
    if (this.muscleExertion === 'exercise') {
      this.lacticAcid = clamp(
        this.lacticAcid + EXERCISE_LACTIC_BUILD_RATE * safeDt,
        0,
        100,
      );
      this.muscleEnergy = clamp(
        this.muscleEnergy - EXERCISE_ENERGY_DRAIN_RATE * safeDt,
        0,
        100,
      );
      if (
        this.lacticAcid >= FATIGUE_LACTIC_THRESHOLD ||
        this.muscleEnergy <= FATIGUE_ENERGY_THRESHOLD
      ) {
        this.muscleExertion = 'fatigue';
      }
    } else if (this.muscleExertion === 'fatigue') {
      if (this.lacticAcid > DEFAULT_LACTIC_ACID) {
        this.lacticAcid = Math.max(
          DEFAULT_LACTIC_ACID,
          this.lacticAcid - FATIGUE_LACTIC_CLEAR_RATE * safeDt,
        );
      }
      if (this.lacticAcid < FATIGUE_AUTO_CLEAR_THRESHOLD) {
        this.muscleExertion = 'rest';
      }
    } else {
      if (this.lacticAcid > DEFAULT_LACTIC_ACID) {
        this.lacticAcid = Math.max(
          DEFAULT_LACTIC_ACID,
          this.lacticAcid - REST_LACTIC_CLEAR_RATE * safeDt,
        );
      } else if (this.lacticAcid < DEFAULT_LACTIC_ACID) {
        this.lacticAcid = Math.min(
          DEFAULT_LACTIC_ACID,
          this.lacticAcid + REST_LACTIC_CLEAR_RATE * safeDt,
        );
      }
      const maleLowTRecoveryFactor =
        this.sex === 'male' && this.testosteroneLevel < 50 ? 0.55 : 1.0;
      const muscleEnergyCeiling =
        this.sex === 'male' && this.sexHormoneImbalanceActive
          ? 86
          : DEFAULT_MUSCLE_ENERGY;
      if (this.muscleEnergy < muscleEnergyCeiling) {
        this.muscleEnergy = Math.min(
          muscleEnergyCeiling,
          this.muscleEnergy +
            REST_ENERGY_RECOVERY_RATE * maleLowTRecoveryFactor * safeDt,
        );
      } else if (
        this.sex === 'male' &&
        this.sexHormoneImbalanceActive &&
        this.muscleEnergy > muscleEnergyCeiling
      ) {
        this.muscleEnergy = Math.max(
          muscleEnergyCeiling,
          this.muscleEnergy - 1.8 * safeDt,
        );
      }
    }

    const targetMuscleBpmOffset = this.getTargetMuscleBpmOffset();
    const targetMuscleTempOffset = this.getTargetMuscleTempOffset();
    const targetMusclePhOffset = this.getTargetMusclePhOffset();
    const muscleOffsetBlend = 1 - Math.exp(-MUSCLE_OFFSET_SMOOTHING_RATE * safeDt);
    this.muscleBpmOffset +=
      (targetMuscleBpmOffset - this.muscleBpmOffset) * muscleOffsetBlend;
    this.muscleTempOffset +=
      (targetMuscleTempOffset - this.muscleTempOffset) * muscleOffsetBlend;
    this.musclePhOffset +=
      (targetMusclePhOffset - this.musclePhOffset) * muscleOffsetBlend;

    // Phase 26: Smoothly animate plaqueLevel, clotSeverity, and derived vesselObstruction
    const vascularRate = this.stentDeployed
      ? STENT_CLEAR_SMOOTHING_RATE
      : VASCULAR_PROGRESSION_SMOOTHING_RATE;
    const vascularBlend = 1 - Math.exp(-vascularRate * safeDt);
    this.plaqueLevel +=
      (this.targetPlaqueLevel - this.plaqueLevel) * vascularBlend;
    this.clotSeverity +=
      (this.targetClotSeverity - this.clotSeverity) * vascularBlend;

    if (this.stentDeployed && this.clotSeverity > 0) {
      this.clotSeverity = Math.max(0, this.clotSeverity - 28 * safeDt);
    }
    if (Math.abs(this.plaqueLevel - this.targetPlaqueLevel) < 0.05) {
      this.plaqueLevel = this.targetPlaqueLevel;
    }
    if (Math.abs(this.clotSeverity - this.targetClotSeverity) < 0.05) {
      this.clotSeverity = this.targetClotSeverity;
    }
    this.plaqueLevel = clamp(this.plaqueLevel, 0, 100);
    this.clotSeverity = clamp(this.clotSeverity, 0, 100);
    this.vesselObstruction = computeDerivedVesselObstruction(
      this.plaqueLevel,
      this.clotSeverity,
      this.stentDeployed,
    );

    const targetVascularSystolic = this.getTargetVascularSystolicOffset();
    const targetVascularDiastolic = this.getTargetVascularDiastolicOffset();
    const targetVascularOxygen = this.getTargetVascularOxygenOffset();
    const targetVascularBpm = this.getTargetVascularBpmOffset();
    const vascularVitalsBlend =
      1 - Math.exp(-VASCULAR_VITALS_SMOOTHING_RATE * safeDt);
    this.vascularSystolicOffset +=
      (targetVascularSystolic - this.vascularSystolicOffset) *
      vascularVitalsBlend;
    this.vascularDiastolicOffset +=
      (targetVascularDiastolic - this.vascularDiastolicOffset) *
      vascularVitalsBlend;
    this.vascularOxygenOffset +=
      (targetVascularOxygen - this.vascularOxygenOffset) * vascularVitalsBlend;
    this.vascularBpmOffset +=
      (targetVascularBpm - this.vascularBpmOffset) * vascularVitalsBlend;

    // Phase 44: Smooth Hemostasis, Platelet Aggregation & Fibrin Coagulation Cascade
    if (this.coagulationCascadeBoosted) {
      if (this.coagulationProgress < 100) {
        this.coagulationProgress = clamp(
          this.coagulationProgress + CASCADE_COAGULATION_BUILD_RATE * safeDt,
          0,
          100,
        );
      }
      if (this.vesselTearSeverity > 0) {
        this.vesselTearSeverity = clamp(
          this.vesselTearSeverity - CASCADE_TEAR_SEAL_RATE * safeDt,
          0,
          100,
        );
      }
      if (this.vesselTearSeverity <= 0.1) {
        this.vesselTearSeverity = 0;
      }
      if (this.coagulationProgress >= 99.6 && this.vesselTearSeverity === 0) {
        this.coagulationProgress = 100;
        this.coagulationCascadeBoosted = false;
      }
    } else if (
      this.vesselTearSeverity > 0 &&
      this.ecgRhythm !== 'arrest' &&
      this.status !== 'arrest'
    ) {
      // Natural primary & secondary hemostasis slowly recruits platelets & weaves fibrin
      this.coagulationProgress = clamp(
        this.coagulationProgress + NATURAL_COAGULATION_BUILD_RATE * safeDt,
        0,
        100,
      );
      if (this.coagulationProgress > 25) {
        const naturalSealRate =
          0.9 + clamp((this.coagulationProgress - 25) / 75, 0, 1) * 3.8;
        this.vesselTearSeverity = clamp(
          this.vesselTearSeverity - naturalSealRate * safeDt,
          0,
          100,
        );
      }
      if (this.vesselTearSeverity <= 0.1) {
        this.vesselTearSeverity = 0;
        this.coagulationProgress = Math.max(this.coagulationProgress, 98);
      }
    }
    this.vesselTearSeverity = roundTo(this.vesselTearSeverity, 1);
    this.coagulationProgress = roundTo(this.coagulationProgress, 1);

    const bleedVitalsRate = this.coagulationCascadeBoosted
      ? BLEED_VITALS_SMOOTHING_RATE * 1.65
      : BLEED_VITALS_SMOOTHING_RATE;
    const bleedVitalsBlend = 1 - Math.exp(-bleedVitalsRate * safeDt);
    const targetBleedSystolic = this.getTargetBleedSystolicOffset();
    const targetBleedBpm = this.getTargetBleedBpmOffset();
    this.bleedSystolicOffset +=
      (targetBleedSystolic - this.bleedSystolicOffset) * bleedVitalsBlend;
    this.bleedBpmOffset +=
      (targetBleedBpm - this.bleedBpmOffset) * bleedVitalsBlend;
    if (targetBleedSystolic === 0 && Math.abs(this.bleedSystolicOffset) < 0.04) {
      this.bleedSystolicOffset = 0;
    }
    if (targetBleedBpm === 0 && Math.abs(this.bleedBpmOffset) < 0.04) {
      this.bleedBpmOffset = 0;
    }

    // Phase 29: Smoothly animate smokeExposure, bronchoconstriction, and bronchodilator/O2 therapy
    const respPathRate = this.oxygenTherapyActive
      ? BRONCHODILATOR_RECOVERY_SMOOTHING_RATE
      : RESPIRATORY_PATHOLOGY_SMOOTHING_RATE;
    const respPathBlend = 1 - Math.exp(-respPathRate * safeDt);
    this.smokeExposure +=
      (this.targetSmokeExposure - this.smokeExposure) * respPathBlend;
    this.bronchoconstriction +=
      (this.targetBronchoconstriction - this.bronchoconstriction) *
      respPathBlend;

    if (this.oxygenTherapyActive) {
      if (this.smokeExposure > 0) {
        this.smokeExposure = Math.max(0, this.smokeExposure - 24 * safeDt);
      }
      if (this.bronchoconstriction > 0) {
        this.bronchoconstriction = Math.max(
          0,
          this.bronchoconstriction - 28 * safeDt,
        );
      }
    }

    if (Math.abs(this.smokeExposure - this.targetSmokeExposure) < 0.05) {
      this.smokeExposure = this.targetSmokeExposure;
    }
    if (
      Math.abs(this.bronchoconstriction - this.targetBronchoconstriction) < 0.05
    ) {
      this.bronchoconstriction = this.targetBronchoconstriction;
    }
    this.smokeExposure = clamp(this.smokeExposure, 0, 100);
    this.bronchoconstriction = clamp(this.bronchoconstriction, 0, 100);
    this.lungEfficiency = computeDerivedLungEfficiency(
      this.smokeExposure,
      this.bronchoconstriction,
      this.oxygenTherapyActive,
    );

    const targetRespBpm = this.getTargetRespiratoryBpmOffset();
    const targetRespSystolic = this.getTargetRespiratorySystolicOffset();
    this.respiratoryBpmOffset +=
      (targetRespBpm - this.respiratoryBpmOffset) * respPathBlend;
    this.respiratorySystolicOffset +=
      (targetRespSystolic - this.respiratorySystolicOffset) * respPathBlend;

    // Phase 33: Smoothly animate cerebralPerfusion, stressLevel, and autonomic coupling
    const neuralRate =
      this.neuralCondition === 'sedated'
        ? SEDATIVE_RECOVERY_SMOOTHING_RATE
        : NEURAL_PATHOLOGY_SMOOTHING_RATE;
    const neuralBlend = 1 - Math.exp(-neuralRate * safeDt);
    this.cerebralPerfusion +=
      (this.targetCerebralPerfusion - this.cerebralPerfusion) * neuralBlend;
    this.stressLevel +=
      (this.targetStressLevel - this.stressLevel) * neuralBlend;

    if (this.neuralCondition === 'sedated') {
      if (this.cerebralPerfusion < DEFAULT_CEREBRAL_PERFUSION) {
        this.cerebralPerfusion = Math.min(
          DEFAULT_CEREBRAL_PERFUSION,
          this.cerebralPerfusion + 22 * safeDt,
        );
      }
      if (this.stressLevel > SEDATED_STRESS_TARGET_LEVEL) {
        this.stressLevel = Math.max(
          SEDATED_STRESS_TARGET_LEVEL,
          this.stressLevel - 28 * safeDt,
        );
      }
    }

    if (Math.abs(this.cerebralPerfusion - this.targetCerebralPerfusion) < 0.05) {
      this.cerebralPerfusion = this.targetCerebralPerfusion;
    }
    if (Math.abs(this.stressLevel - this.targetStressLevel) < 0.05) {
      this.stressLevel = this.targetStressLevel;
    }
    this.cerebralPerfusion = clamp(this.cerebralPerfusion, 20, 100);
    this.stressLevel = clamp(this.stressLevel, 0, 100);

    // Return neuralCondition from 'sedated' to 'healthy' once cerebralPerfusion and stressLevel have stabilized
    if (
      this.neuralCondition === 'sedated' &&
      this.cerebralPerfusion >= 96.5 &&
      this.stressLevel <= 13.5
    ) {
      this.neuralCondition = 'healthy';
      this.targetStressLevel = DEFAULT_STRESS_LEVEL;
    }

    const targetNeuralBpm = this.getTargetNeuralBpmOffset();
    const targetNeuralSystolic = this.getTargetNeuralSystolicOffset();
    const targetNeuralDiastolic = this.getTargetNeuralDiastolicOffset();
    this.neuralBpmOffset +=
      (targetNeuralBpm - this.neuralBpmOffset) * neuralBlend;
    this.neuralSystolicOffset +=
      (targetNeuralSystolic - this.neuralSystolicOffset) * neuralBlend;
    this.neuralDiastolicOffset +=
      (targetNeuralDiastolic - this.neuralDiastolicOffset) * neuralBlend;

    // Phase 46: Hormonal Engine — Adrenaline homeostasis decay, Thyroid basal metabolism & cardiorespiratory coupling
    if (this.insulinDominoAlertTimer > 0) {
      this.insulinDominoAlertTimer = Math.max(
        0,
        this.insulinDominoAlertTimer - safeDt,
      );
    }

    if (this.ecgRhythm === 'arrest' || this.status === 'arrest') {
      this.adrenalineSurgeReserve = 0;
      this.insulinDoseActive = false;
      this.insulinDoseTimer = 0;
      this.adrenalineLevel = roundTo(
        clamp(this.adrenalineLevel * Math.exp(-1.2 * safeDt), 0, 100),
        1,
      );
    } else {
      // Smoothly deliver acute adrenaline burst reserve, then decay back toward baseline (12) via homeostasis
      if (this.adrenalineSurgeReserve > 0) {
        const surgeStep =
          this.adrenalineSurgeReserve * (1 - Math.exp(-4.5 * safeDt));
        this.adrenalineSurgeReserve = Math.max(
          0,
          this.adrenalineSurgeReserve - surgeStep,
        );
        if (this.adrenalineSurgeReserve < 0.08) {
          this.adrenalineSurgeReserve = 0;
        }
        this.adrenalineLevel = clamp(
          this.adrenalineLevel + surgeStep,
          0,
          TARGET_ADRENALINE_SURGE,
        );
      } else {
        const adrDecayRate = this.endocrineRestoring
          ? HORMONAL_RESTORE_SMOOTHING_RATE
          : ADRENALINE_HOMEOSTASIS_DECAY_RATE;
        const adrBlend = 1 - Math.exp(-adrDecayRate * safeDt);
        this.adrenalineLevel +=
          (BASELINE_ADRENALINE_LEVEL - this.adrenalineLevel) * adrBlend;
        if (Math.abs(this.adrenalineLevel - BASELINE_ADRENALINE_LEVEL) < 0.08) {
          this.adrenalineLevel = BASELINE_ADRENALINE_LEVEL;
        }
      }
      this.adrenalineLevel = roundTo(clamp(this.adrenalineLevel, 0, 100), 1);

      // Smoothly converge thyroidLevel toward targetThyroidLevel (50 euthyroid / 88 hyperthyroid)
      const thyRate = this.endocrineRestoring
        ? HORMONAL_RESTORE_SMOOTHING_RATE
        : HORMONAL_SMOOTHING_RATE;
      const thyBlend = 1 - Math.exp(-thyRate * safeDt);
      this.thyroidLevel +=
        (this.targetThyroidLevel - this.thyroidLevel) * thyBlend;
      if (Math.abs(this.thyroidLevel - this.targetThyroidLevel) < 0.08) {
        this.thyroidLevel = this.targetThyroidLevel;
      }
      this.thyroidLevel = roundTo(clamp(this.thyroidLevel, 0, 100), 1);
    }

    const hormonalVitalsRate = this.endocrineRestoring
      ? HORMONAL_RESTORE_SMOOTHING_RATE
      : HORMONAL_SMOOTHING_RATE;
    const hormonalVitalsBlend = 1 - Math.exp(-hormonalVitalsRate * safeDt);
    const targetHormonalBpm = this.getTargetHormonalBpmOffset();
    const targetHormonalSystolic = this.getTargetHormonalSystolicOffset();
    const targetHormonalTemp = this.getTargetHormonalTempOffset();
    const targetHormonalRr = this.getTargetHormonalRrOffset();
    this.hormonalBpmOffset +=
      (targetHormonalBpm - this.hormonalBpmOffset) * hormonalVitalsBlend;
    this.hormonalSystolicOffset +=
      (targetHormonalSystolic - this.hormonalSystolicOffset) *
      hormonalVitalsBlend;
    this.hormonalTempOffset +=
      (targetHormonalTemp - this.hormonalTempOffset) * hormonalVitalsBlend;
    this.hormonalRrOffset +=
      (targetHormonalRr - this.hormonalRrOffset) * hormonalVitalsBlend;
    if (targetHormonalBpm === 0 && Math.abs(this.hormonalBpmOffset) < 0.04) {
      this.hormonalBpmOffset = 0;
    }
    if (
      targetHormonalSystolic === 0 &&
      Math.abs(this.hormonalSystolicOffset) < 0.04
    ) {
      this.hormonalSystolicOffset = 0;
    }
    if (targetHormonalTemp === 0 && Math.abs(this.hormonalTempOffset) < 0.004) {
      this.hormonalTempOffset = 0;
    }
    if (targetHormonalRr === 0 && Math.abs(this.hormonalRrOffset) < 0.03) {
      this.hormonalRrOffset = 0;
    }

    // Phase 47: Sex-Hormone Profile Convergence, Luteal Thermogenesis, Vascular Stress & Bone Density Coupling
    if (this.femaleCycleAlertTimer > 0) {
      this.femaleCycleAlertTimer = Math.max(
        0,
        this.femaleCycleAlertTimer - safeDt,
      );
    }

    const sexHormoneRate = this.endocrineRestoring
      ? HORMONAL_RESTORE_SMOOTHING_RATE
      : HORMONAL_SMOOTHING_RATE;
    const sexHormoneBlend = 1 - Math.exp(-sexHormoneRate * safeDt);
    this.testosteroneLevel +=
      (this.targetTestosteroneLevel - this.testosteroneLevel) * sexHormoneBlend;
    this.estrogenLevel +=
      (this.targetEstrogenLevel - this.estrogenLevel) * sexHormoneBlend;
    this.progesteroneLevel +=
      (this.targetProgesteroneLevel - this.progesteroneLevel) * sexHormoneBlend;
    if (Math.abs(this.testosteroneLevel - this.targetTestosteroneLevel) < 0.08) {
      this.testosteroneLevel = this.targetTestosteroneLevel;
    }
    if (Math.abs(this.estrogenLevel - this.targetEstrogenLevel) < 0.08) {
      this.estrogenLevel = this.targetEstrogenLevel;
    }
    if (Math.abs(this.progesteroneLevel - this.targetProgesteroneLevel) < 0.08) {
      this.progesteroneLevel = this.targetProgesteroneLevel;
    }
    this.testosteroneLevel = roundTo(clamp(this.testosteroneLevel, 0, 100), 1);
    this.estrogenLevel = roundTo(clamp(this.estrogenLevel, 0, 100), 1);
    this.progesteroneLevel = roundTo(clamp(this.progesteroneLevel, 0, 100), 1);

    const targetSexHormoneBpm = this.getTargetSexHormoneBpmOffset();
    const targetSexHormoneTemp = this.getTargetSexHormoneTempOffset();
    this.sexHormoneBpmOffset +=
      (targetSexHormoneBpm - this.sexHormoneBpmOffset) * sexHormoneBlend;
    this.sexHormoneTempOffset +=
      (targetSexHormoneTemp - this.sexHormoneTempOffset) * sexHormoneBlend;
    if (targetSexHormoneBpm === 0 && Math.abs(this.sexHormoneBpmOffset) < 0.04) {
      this.sexHormoneBpmOffset = 0;
    }
    if (
      targetSexHormoneTemp === 0 &&
      Math.abs(this.sexHormoneTempOffset) < 0.004
    ) {
      this.sexHormoneTempOffset = 0;
    }

    // Subtle bone mineral density coupling with sex hormones (without interfering with skeletal osteoporosis/healing modes)
    if (
      this.boneCondition !== 'osteoporosis' &&
      !this.isBoneHealingBoosted &&
      this.fractureSeverity === 0
    ) {
      if (this.sexHormoneImbalanceActive) {
        const deficitBoneTarget = this.sex === 'female' ? 80 : 84;
        if (this.boneDensity > deficitBoneTarget) {
          this.boneDensity = roundTo(
            Math.max(deficitBoneTarget, this.boneDensity - 1.4 * safeDt),
            1,
          );
        }
      } else if (
        this.boneDensity >= 76 &&
        this.boneDensity < DEFAULT_BONE_DENSITY
      ) {
        const recoverRate = this.endocrineRestoring ? 5.5 : 2.0;
        this.boneDensity = roundTo(
          Math.min(DEFAULT_BONE_DENSITY, this.boneDensity + recoverRate * safeDt),
          1,
        );
      }
    }

    // Phase 53: Peak Health progression, conditioning bonuses & smooth decay
    this.updatePeakHealthConditioning(safeDt);

    this.targetBaseline.oxygen = this.resolveTargetBaselineOxygen();

    // Phase 25: Mild compensatory tachycardia when hypoxia test is active
    const targetHypoxiaBpmOffset = this.getTargetHypoxiaBpmOffset();
    const hypoxiaBlend = 1 - Math.exp(-HYPOXIA_OXYGEN_SMOOTHING_RATE * safeDt);
    this.hypoxiaBpmOffset +=
      (targetHypoxiaBpmOffset - this.hypoxiaBpmOffset) * hypoxiaBlend;

    const targetRhythmOffset = this.getTargetRhythmBpmOffset();
    const rhythmBlend = 1 - Math.exp(-RHYTHM_MODE_SMOOTHING_RATE * safeDt);
    this.rhythmBpmOffset +=
      (targetRhythmOffset - this.rhythmBpmOffset) * rhythmBlend;

    const blend = 1 - Math.exp(-BASELINE_SMOOTHING_RATE * safeDt);
    const oxygenSmoothing = this.oxygenTherapyActive
      ? BRONCHODILATOR_RECOVERY_SMOOTHING_RATE
      : HYPOXIA_OXYGEN_SMOOTHING_RATE;
    const oxygenBlend = 1 - Math.exp(-oxygenSmoothing * safeDt);
    this.currentBaseline.bpm += (this.targetBaseline.bpm - this.currentBaseline.bpm) * blend;
    if (this.ecgRhythm === 'arrest') {
      // Domino Path B: Rapid arterial oxygen decline during cardiac arrest
      this.currentBaseline.oxygen = Math.max(
        42,
        this.currentBaseline.oxygen - 11.5 * safeDt,
      );
    } else {
      this.currentBaseline.oxygen +=
        (this.targetBaseline.oxygen - this.currentBaseline.oxygen) * oxygenBlend;
    }
    this.currentBaseline.systolic +=
      (this.targetBaseline.systolic - this.currentBaseline.systolic) * blend;
    this.currentBaseline.diastolic +=
      (this.targetBaseline.diastolic - this.currentBaseline.diastolic) * blend;
    this.currentBaseline.temp += (this.targetBaseline.temp - this.currentBaseline.temp) * blend;
    this.currentBaseline.pH += (this.targetBaseline.pH - this.currentBaseline.pH) * blend;
    this.currentBaseline.hydration +=
      (this.targetBaseline.hydration - this.currentBaseline.hydration) * blend;
    this.currentBaseline.bloodVolumeLiters +=
      (this.targetBaseline.bloodVolumeLiters - this.currentBaseline.bloodVolumeLiters) * blend;
    this.currentBaseline.respiratoryRate +=
      (this.targetBaseline.respiratoryRate - this.currentBaseline.respiratoryRate) * blend;

    const t = this.elapsedTime;

    // Multi-harmonic autonomic & respiratory micro-variations
    const respiratoryWave = Math.sin(t * 1.45); // ~14 breaths/min (respiratory sinus arrhythmia)
    const mayerWave = Math.sin(t * 0.62 + 0.9); // ~0.1 Hz arterial baroreceptor rhythm
    const slowMetabolicWave = Math.sin(t * 0.21 + 2.1);

    const burnTempOffset =
      this.skinCondition === 'burn'
        ? (this.woundSeverity / 100) * BURN_MAX_TEMP_DELTA
        : 0;

    const rawOxygen =
      this.currentBaseline.oxygen +
      this.vascularOxygenOffset +
      respiratoryWave * 0.25 +
      slowMetabolicWave * 0.15;
    const rawSystolic =
      this.currentBaseline.systolic +
      this.vascularSystolicOffset +
      this.respiratorySystolicOffset +
      this.neuralSystolicOffset +
      this.renalSystolicOffset +
      this.metabolicSystolicOffset +
      this.bleedSystolicOffset +
      this.hormonalSystolicOffset +
      this.peakSystolicOffset +
      mayerWave * 2.0 +
      respiratoryWave * 0.8;
    const rawDiastolic =
      this.currentBaseline.diastolic +
      this.vascularDiastolicOffset +
      this.neuralDiastolicOffset +
      this.peakDiastolicOffset +
      mayerWave * 1.2 +
      slowMetabolicWave * 0.5;
    const rawTemp =
      this.currentBaseline.temp +
      burnTempOffset +
      this.muscleTempOffset +
      this.metabolicTempOffset +
      this.immuneTempOffset +
      this.hormonalTempOffset +
      this.sexHormoneTempOffset +
      slowMetabolicWave * 0.05;
    const rawPh =
      this.currentBaseline.pH +
      this.musclePhOffset +
      respiratoryWave * 0.008 +
      slowMetabolicWave * 0.004;
    const rawHydration =
      this.currentBaseline.hydration +
      this.renalHydrationHudOffset -
      0.15 +
      slowMetabolicWave * 0.15;

    this.oxygen = roundTo(clamp(rawOxygen, 0, 100), 1);
    this.systolic = roundTo(clamp(rawSystolic, 0, 260), 1);
    this.diastolic = roundTo(clamp(rawDiastolic, 0, 160), 1);
    this.temp = roundTo(clamp(rawTemp, 28, 43), 2);
    this.pH = roundTo(clamp(rawPh, 6.7, 7.9), 2);
    this.hydration = roundTo(clamp(rawHydration, 0, 100), 1);
    this.bloodVolumeLiters = roundTo(
      Math.max(2.8, this.currentBaseline.bloodVolumeLiters + this.renalBloodVolumeOffset),
      2,
    );

    if (this.ecgRhythm === 'arrest') {
      // Smoothly drop BPM to 0 and halt cardiac contractions
      const decayedBpm = this.bpm * Math.exp(-ARREST_BPM_DECAY_RATE * safeDt) - 22 * safeDt;
      this.bpm = decayedBpm <= 0.4 ? 0 : roundTo(decayedBpm, 1);
      this.status = 'arrest';
      this.cardiacOutputIndex = 0;
      this.pulse = 0;
      this.atrialContraction = 0;
      this.ventricularContraction = 0;
      this.avValvesOpen = 1;
      this.semilunarValvesOpen = 0;
      this.cardiacStage = 'diastole';
      this.heartSoundCue = null;

      // Phase 27 & 30: Smoothly decay respiratory rate and lungExpansion to 0 during arrest
      const decayedRR =
        this.respiratoryRate * Math.exp(-ARREST_BREATH_DECAY_RATE * safeDt) - 6 * safeDt;
      this.respiratoryRate = decayedRR <= 0.2 ? 0 : roundTo(decayedRR, 1);
      const decayedExpansion =
        this.lungExpansion * Math.exp(-ARREST_BREATH_DECAY_RATE * safeDt) - 0.45 * safeDt;
      this.lungExpansion = decayedExpansion <= 0.002 ? 0 : roundTo(decayedExpansion, 3);
      this.breathStage = 'exhale';
    } else if (this.ecgRhythm === 'arrhythmia') {
      // Elevated erratic BPM (~110-145) with irregular beat-to-beat timing jitter
      const erraticTargetBpm = clamp(
        126 +
          11.5 * Math.sin(t * 3.7) +
          6.5 * Math.cos(t * 6.3 + 1.2) +
          3.5 * Math.sin(t * 11.4),
        110,
        145,
      );
      const arrhythmiaBlend = 1 - Math.exp(-6.5 * safeDt);
      this.bpm = roundTo(
        clamp(this.bpm + (erraticTargetBpm - this.bpm) * arrhythmiaBlend, 110, 145),
        1,
      );
      this.status = this.oxygen < 80 || this.cerebralPerfusion < 65 ? 'critical' : 'stressed';

      const beatsPerSecond = this.bpm / 60;
      const jitterFactor =
        1 + 0.36 * Math.sin(t * 5.3) + 0.24 * Math.cos(t * 9.7 + 0.6);
      this.cardiacPhase =
        (this.cardiacPhase + beatsPerSecond * Math.max(0.35, jitterFactor) * safeDt) % 1;
      this.pulse = roundTo(computeCardiacPulse(this.cardiacPhase), 3);

      const cycle = computeCardiacCycleBiomechanics(this.cardiacPhase);
      this.atrialContraction = cycle.atrialContraction;
      this.ventricularContraction = cycle.ventricularContraction;
      this.avValvesOpen = cycle.avValvesOpen;
      this.semilunarValvesOpen = cycle.semilunarValvesOpen;
      this.cardiacStage = cycle.cardiacStage;
      this.heartSoundCue = cycle.heartSoundCue;

      this.updateRespiratoryCycle(safeDt);
    } else {
      const rawBpm =
        this.currentBaseline.bpm +
        this.fractureStressBpm +
        this.muscleBpmOffset +
        this.hypoxiaBpmOffset +
        this.vascularBpmOffset +
        this.respiratoryBpmOffset +
        this.neuralBpmOffset +
        this.renalBpmOffset +
        this.metabolicBpmOffset +
        this.immuneBpmOffset +
        this.bleedBpmOffset +
        this.hormonalBpmOffset +
        this.sexHormoneBpmOffset +
        this.peakBpmOffset +
        this.rhythmBpmOffset +
        respiratoryWave * 1.4 +
        mayerWave * 0.6;
      this.bpm = roundTo(clamp(rawBpm, 0, 220), 1);

      this.status = evaluatePhysiologyStatus({
        bpm: this.bpm,
        oxygen: this.oxygen,
        systolic: this.systolic,
        diastolic: this.diastolic,
        temp: this.temp,
        pH: this.pH,
        hydration: this.hydration,
        plaqueLevel: this.plaqueLevel,
        clotSeverity: this.clotSeverity,
        stentDeployed: this.stentDeployed,
        bronchoconstriction: this.bronchoconstriction,
        smokeExposure: this.smokeExposure,
        neuralCondition: this.neuralCondition,
        cerebralPerfusion: this.cerebralPerfusion,
        stressLevel: this.stressLevel,
        bloodGlucose: this.bloodGlucose,
        hydrationLevel: this.hydrationLevel,
        kidneyStoneSeverity: this.kidneyStoneTreatmentActive
          ? Math.min(this.kidneyStoneSeverity, 50)
          : this.kidneyStoneSeverity,
        bloodViscosity: this.kidneyStoneTreatmentActive
          ? Math.min(this.bloodViscosity, 42)
          : this.bloodViscosity,
        infectionLevel: this.immuneClearingActive
          ? Math.min(this.infectionLevel, 24)
          : this.infectionLevel,
        vesselTearSeverity: this.coagulationCascadeBoosted
          ? Math.min(this.vesselTearSeverity, 45)
          : this.vesselTearSeverity,
        adrenalineLevel: this.endocrineRestoring
          ? BASELINE_ADRENALINE_LEVEL
          : this.adrenalineLevel,
        thyroidLevel: this.endocrineRestoring
          ? BASELINE_THYROID_LEVEL
          : this.thyroidLevel,
        sexHormoneImbalanceActive: this.endocrineRestoring
          ? false
          : this.sexHormoneImbalanceActive,
        isPeakHealth: this.isPeakHealth,
      });

      if (this.status === 'arrest' || this.bpm <= 0) {
        this.pulse = 0;
        this.atrialContraction = 0;
        this.ventricularContraction = 0;
        this.avValvesOpen = 1;
        this.semilunarValvesOpen = 0;
        this.cardiacStage = 'diastole';
        this.heartSoundCue = null;

        const decayedExpansion =
          this.lungExpansion * Math.exp(-ARREST_BREATH_DECAY_RATE * safeDt) - 0.45 * safeDt;
        this.lungExpansion = decayedExpansion <= 0.002 ? 0 : roundTo(decayedExpansion, 3);
        this.breathStage = 'exhale';
      } else {
        const beatsPerSecond = this.bpm / 60;
        // Mild autonomic beat-to-beat timing jitter during brainstem ischemia
        const ischemicJitter =
          this.cerebralPerfusion < 65
            ? 1 + 0.22 * Math.sin(t * 4.8) + 0.16 * Math.cos(t * 8.1)
            : 1;
        this.cardiacPhase =
          (this.cardiacPhase + beatsPerSecond * Math.max(0.4, ischemicJitter) * safeDt) % 1;
        this.pulse = roundTo(computeCardiacPulse(this.cardiacPhase), 3);

        const cycle = computeCardiacCycleBiomechanics(this.cardiacPhase);
        this.atrialContraction = cycle.atrialContraction;
        this.ventricularContraction = cycle.ventricularContraction;
        this.avValvesOpen = cycle.avValvesOpen;
        this.semilunarValvesOpen = cycle.semilunarValvesOpen;
        this.cardiacStage = cycle.cardiacStage;
        this.heartSoundCue = cycle.heartSoundCue;

        this.updateRespiratoryCycle(safeDt);
      }
    }

    // Phase 35: Smooth metabolic, glucose/insulin, bile flow & hepatic detox homeostasis
    if (this.ecgRhythm === 'arrest' || this.status === 'arrest' || this.bpm <= 0) {
      this.mealActivityBoost = 0;
      this.glucoseAbsorptionReserve = 0;
      this.bileSurgeReserve = 0;
      this.detoxIncomingReserve = 0;
      this.insulinLevel = roundTo(
        clamp(this.insulinLevel * Math.exp(-1.5 * safeDt), 0, 100),
        1,
      );
      this.bileFlow = roundTo(
        clamp(this.bileFlow * Math.exp(-1.8 * safeDt), 0, 100),
        1,
      );
      this.cellularEnergy = roundTo(
        clamp(this.cellularEnergy + (15 - this.cellularEnergy) * (1 - Math.exp(-0.9 * safeDt)), 0, 100),
        1,
      );
    } else {
      if (this.mealActivityBoost > 0) {
        this.mealActivityBoost = Math.max(
          0,
          this.mealActivityBoost - 2.2 * safeDt,
        );
      }

      // Phase 46: Track exogenous insulin dose boost timer
      if (this.insulinDoseTimer > 0) {
        this.insulinDoseTimer = Math.max(0, this.insulinDoseTimer - safeDt);
      }
      if (
        this.insulinDoseActive &&
        this.insulinDoseTimer <= 0 &&
        Math.abs(this.bloodGlucose - BASELINE_BLOOD_GLUCOSE) < 6
      ) {
        this.insulinDoseActive = false;
      }

      // Intestinal glucose absorption + insulin-mediated homeostasis back to 95 mg/dL
      const glucoseAbsorbStep =
        this.glucoseAbsorptionReserve * (1 - Math.exp(-1.2 * safeDt));
      this.glucoseAbsorptionReserve = Math.max(
        0,
        this.glucoseAbsorptionReserve - glucoseAbsorbStep,
      );
      if (this.glucoseAbsorptionReserve < 0.08) {
        this.glucoseAbsorptionReserve = 0;
      }

      const glucoseExcess = Math.max(0, this.bloodGlucose - BASELINE_BLOOD_GLUCOSE);
      const endogenousTargetInsulin =
        glucoseExcess <= 45
          ? BASELINE_INSULIN_LEVEL + (glucoseExcess / 45) * 37
          : clamp(65 + ((glucoseExcess - 45) / 80) * 31, 65, 98);
      const targetInsulin = this.endocrineRestoring
        ? BASELINE_INSULIN_LEVEL
        : this.insulinDoseActive && this.insulinDoseTimer > 0
          ? Math.max(endogenousTargetInsulin, INSULIN_DOSE_TARGET_LEVEL)
          : endogenousTargetInsulin;
      const insulinRate = this.endocrineRestoring
        ? HORMONAL_RESTORE_SMOOTHING_RATE
        : targetInsulin > this.insulinLevel
          ? 2.2
          : 0.42;
      this.insulinLevel +=
        (targetInsulin - this.insulinLevel) * (1 - Math.exp(-insulinRate * safeDt));
      if (
        this.glucoseAbsorptionReserve === 0 &&
        !this.insulinDoseActive &&
        Math.abs(this.insulinLevel - BASELINE_INSULIN_LEVEL) < 0.05 &&
        Math.abs(this.bloodGlucose - BASELINE_BLOOD_GLUCOSE) < 0.1
      ) {
        this.insulinLevel = BASELINE_INSULIN_LEVEL;
      }
      this.insulinLevel = roundTo(clamp(this.insulinLevel, 0, 100), 1);

      const insulinDrive = Math.max(
        0,
        (this.insulinLevel - BASELINE_INSULIN_LEVEL) / 70,
      );
      const glucoseClearanceRate = this.endocrineRestoring
        ? 2.8
        : this.insulinDoseActive
          ? 0.65 + insulinDrive * 0.45
          : 0.09 + insulinDrive * 0.22;
      const glucoseReturnStep =
        (this.bloodGlucose - BASELINE_BLOOD_GLUCOSE) *
        (1 - Math.exp(-glucoseClearanceRate * safeDt));
      this.bloodGlucose = clamp(
        this.bloodGlucose + glucoseAbsorbStep - glucoseReturnStep,
        MIN_BLOOD_GLUCOSE,
        MAX_BLOOD_GLUCOSE,
      );
      if (
        this.glucoseAbsorptionReserve === 0 &&
        Math.abs(this.bloodGlucose - BASELINE_BLOOD_GLUCOSE) < 0.06
      ) {
        this.bloodGlucose = BASELINE_BLOOD_GLUCOSE;
      }
      this.bloodGlucose = roundTo(this.bloodGlucose, 1);

      // Phase 46: Couple insulin + bloodGlucose + thyroidLevel -> cellularEnergy (0-100, baseline 82)
      let targetCellularEnergy = this.endocrineRestoring
        ? RESTORED_CELLULAR_ENERGY
        : BASELINE_CELLULAR_ENERGY;
      if (!this.endocrineRestoring) {
        if (this.insulinDoseActive || this.insulinDoseTimer > 0) {
          targetCellularEnergy = 95;
        } else if (this.insulinLevel > 40 && this.bloodGlucose <= 180) {
          const uptakeEfficiency = clamp((this.insulinLevel - 40) / 48, 0, 1);
          targetCellularEnergy += uptakeEfficiency * 12;
        }
        // Uncontrolled severe hyperglycemia or insulin deficiency starves intracellular glucose uptake
        if (
          !this.insulinDoseActive &&
          this.bloodGlucose > 170 &&
          this.insulinLevel < 62
        ) {
          const hyperDeficit = clamp((this.bloodGlucose - 170) / 80, 0, 1);
          targetCellularEnergy -= hyperDeficit * 26;
        }
        // Hypothyroidism (<35) slows mitochondrial ATP synthesis; mild hyperthyroidism slightly boosts metabolic burn
        if (this.thyroidLevel < 35) {
          const hypoRatio = clamp((35 - this.thyroidLevel) / 35, 0, 1);
          targetCellularEnergy -= hypoRatio * 28;
        } else if (this.thyroidLevel > 68) {
          const hyperRatio = clamp((this.thyroidLevel - 68) / 24, 0, 1);
          targetCellularEnergy += hyperRatio * 6;
        }
        // Phase 47: Sex-hormone coupling to cellular energy (low male T -> -12, female ovulatory peak -> +6, low E2/P4 -> -6)
        if (this.sex === 'male' && this.testosteroneLevel < 55) {
          const tDeficit = clamp(
            (55 - this.testosteroneLevel) / (55 - MALE_DEFICIT_TESTOSTERONE),
            0,
            1,
          );
          targetCellularEnergy -= tDeficit * 12;
        } else if (this.sex === 'female') {
          if (this.femaleCyclePhase === 'ovulatory' && this.estrogenLevel > 80) {
            const ovBoost = clamp((this.estrogenLevel - 80) / 14, 0, 1);
            targetCellularEnergy += ovBoost * 6;
          } else if (this.estrogenLevel < 40) {
            const eDeficit = clamp(
              (40 - this.estrogenLevel) / (40 - FEMALE_DEFICIT_ESTROGEN),
              0,
              1,
            );
            targetCellularEnergy -= eDeficit * 6;
          }
        }
        // Phase 53: Peak Health mitochondrial ATP efficiency bonus -> 98%
        if (this.isPeakHealth) {
          targetCellularEnergy = Math.max(
            targetCellularEnergy,
            PEAK_HEALTH_TARGET_CELLULAR_ENERGY,
          );
        }
      }
      targetCellularEnergy = clamp(targetCellularEnergy, 15, 100);
      const cellEnergyRate = this.endocrineRestoring
        ? HORMONAL_RESTORE_SMOOTHING_RATE
        : 1.8;
      this.cellularEnergy +=
        (targetCellularEnergy - this.cellularEnergy) *
        (1 - Math.exp(-cellEnergyRate * safeDt));
      if (Math.abs(this.cellularEnergy - targetCellularEnergy) < 0.08) {
        this.cellularEnergy = targetCellularEnergy;
      }
      this.cellularEnergy = roundTo(clamp(this.cellularEnergy, 0, 100), 1);

      if (
        this.endocrineRestoring &&
        Math.abs(this.adrenalineLevel - BASELINE_ADRENALINE_LEVEL) < 0.8 &&
        Math.abs(this.thyroidLevel - BASELINE_THYROID_LEVEL) < 0.8 &&
        Math.abs(this.bloodGlucose - BASELINE_BLOOD_GLUCOSE) < 2.0 &&
        Math.abs(this.insulinLevel - BASELINE_INSULIN_LEVEL) < 3.0 &&
        Math.abs(this.testosteroneLevel - this.targetTestosteroneLevel) < 1.0 &&
        Math.abs(this.estrogenLevel - this.targetEstrogenLevel) < 1.0 &&
        Math.abs(this.progesteroneLevel - this.targetProgesteroneLevel) < 1.0
      ) {
        this.endocrineRestoring = false;
      }

      // Gallbladder bile ejection & gradual return to fasting baseline (20)
      const bileInStep = this.bileSurgeReserve * (1 - Math.exp(-1.6 * safeDt));
      this.bileSurgeReserve = Math.max(0, this.bileSurgeReserve - bileInStep);
      if (this.bileSurgeReserve < 0.05) {
        this.bileSurgeReserve = 0;
      }
      const bileDecayStep =
        (this.bileFlow - BASELINE_BILE_FLOW) * (1 - Math.exp(-0.22 * safeDt));
      this.bileFlow = clamp(this.bileFlow + bileInStep - bileDecayStep, 0, 100);
      if (
        this.bileSurgeReserve === 0 &&
        Math.abs(this.bileFlow - BASELINE_BILE_FLOW) < 0.06
      ) {
        this.bileFlow = BASELINE_BILE_FLOW;
      }
      this.bileFlow = roundTo(this.bileFlow, 1);

      // Hepatic toxin/medication filtration & smooth clearance back to baseline (12)
      const detoxInStep =
        this.detoxIncomingReserve * (1 - Math.exp(-1.5 * safeDt));
      this.detoxIncomingReserve = Math.max(
        0,
        this.detoxIncomingReserve - detoxInStep,
      );
      if (this.detoxIncomingReserve < 0.05) {
        this.detoxIncomingReserve = 0;
      }
      const detoxClearStep =
        (this.liverDetoxLoad - BASELINE_LIVER_DETOX_LOAD) *
        (1 - Math.exp(-0.19 * safeDt));
      this.liverDetoxLoad = clamp(
        this.liverDetoxLoad + detoxInStep - detoxClearStep,
        0,
        100,
      );
      if (
        this.detoxIncomingReserve === 0 &&
        Math.abs(this.liverDetoxLoad - BASELINE_LIVER_DETOX_LOAD) < 0.06
      ) {
        this.liverDetoxLoad = BASELINE_LIVER_DETOX_LOAD;
      }
      this.liverDetoxLoad = roundTo(this.liverDetoxLoad, 1);
    }

    // Phase 34 & 35: Autonomic & postprandial digestive motility & continuous peristaltic wave phase
    let targetDigestiveActivity = DEFAULT_DIGESTIVE_ACTIVITY;
    if (this.ecgRhythm === 'arrest' || this.status === 'arrest' || this.bpm <= 0) {
      targetDigestiveActivity = 0;
    } else if (this.neuralCondition === 'sedated') {
      // Parasympathetic rest-and-digest enhancement
      targetDigestiveActivity = SEDATED_DIGESTIVE_ACTIVITY;
    } else if (this.neuralCondition === 'stress' || this.stressLevel > 25) {
      // Sympathetic fight-or-flight inhibition of gastrointestinal motility
      const stressFactor = clamp(
        (this.stressLevel - DEFAULT_STRESS_LEVEL) /
          (ACUTE_STRESS_TARGET_LEVEL - DEFAULT_STRESS_LEVEL),
        0,
        1.1,
      );
      targetDigestiveActivity = clamp(
        DEFAULT_DIGESTIVE_ACTIVITY -
          (DEFAULT_DIGESTIVE_ACTIVITY - STRESS_DIGESTIVE_ACTIVITY) * stressFactor,
        8,
        DEFAULT_DIGESTIVE_ACTIVITY,
      );
    } else if (this.neuralCondition === 'ischemia' || this.cerebralPerfusion < 65) {
      const ischemiaFactor = clamp((95 - this.cerebralPerfusion) / 65, 0, 1);
      targetDigestiveActivity = clamp(
        DEFAULT_DIGESTIVE_ACTIVITY - 30 * ischemiaFactor,
        18,
        DEFAULT_DIGESTIVE_ACTIVITY,
      );
    } else if (this.mealActivityBoost > 0) {
      targetDigestiveActivity = clamp(
        DEFAULT_DIGESTIVE_ACTIVITY + this.mealActivityBoost,
        DEFAULT_DIGESTIVE_ACTIVITY,
        90,
      );
    }

    const digestiveRate =
      this.ecgRhythm === 'arrest' || this.status === 'arrest'
        ? ARREST_BPM_DECAY_RATE
        : DIGESTIVE_MOTILITY_SMOOTHING_RATE;
    const digestiveBlend = 1 - Math.exp(-digestiveRate * safeDt);
    this.digestiveActivity +=
      (targetDigestiveActivity - this.digestiveActivity) * digestiveBlend;
    if (
      (this.ecgRhythm === 'arrest' || this.status === 'arrest') &&
      this.digestiveActivity < 0.4
    ) {
      this.digestiveActivity = 0;
    } else if (Math.abs(this.digestiveActivity - targetDigestiveActivity) < 0.05) {
      this.digestiveActivity = targetDigestiveActivity;
    }
    this.digestiveActivity = roundTo(clamp(this.digestiveActivity, 0, 100), 1);

    if (this.digestiveActivity > 0 && this.ecgRhythm !== 'arrest' && this.status !== 'arrest') {
      const peristalticSpeed = (this.digestiveActivity / DEFAULT_DIGESTIVE_ACTIVITY) * 0.42;
      this.peristalsisPhase = roundTo(this.peristalsisPhase + peristalticSpeed * safeDt, 4);
    }

    // Phase 37 & 39: Renal filtration homeostasis, kidney stone obstruction, blood viscosity & hydration/dehydration coupling
    const hydrationRate = this.kidneyStoneTreatmentActive
      ? 3.8
      : RENAL_SMOOTHING_RATE;
    const renalBlend = 1 - Math.exp(-hydrationRate * safeDt);
    this.hydrationLevel +=
      (this.targetHydrationLevel - this.hydrationLevel) * renalBlend;
    if (Math.abs(this.hydrationLevel - this.targetHydrationLevel) < 0.05) {
      this.hydrationLevel = this.targetHydrationLevel;
    }
    this.hydrationLevel = roundTo(
      clamp(this.hydrationLevel, MIN_HYDRATION_LEVEL, MAX_HYDRATION_LEVEL),
      1,
    );

    if (this.hydrationBoostReserve > 0) {
      this.hydrationBoostReserve = Math.max(
        0,
        this.hydrationBoostReserve - 0.14 * safeDt,
      );
    }

    // Smoothly animate kidneyStoneSeverity (growing on obstruction, smoothly dissolving under hydration/medication relief)
    const stoneRate = this.kidneyStoneTreatmentActive
      ? KIDNEY_STONE_DISSOLVE_SMOOTHING_RATE
      : KIDNEY_STONE_SMOOTHING_RATE;
    const stoneBlend = 1 - Math.exp(-stoneRate * safeDt);
    this.kidneyStoneSeverity +=
      (this.targetKidneyStoneSeverity - this.kidneyStoneSeverity) * stoneBlend;
    if (this.kidneyStoneTreatmentActive && this.kidneyStoneSeverity > 0) {
      this.kidneyStoneSeverity = Math.max(0, this.kidneyStoneSeverity - 26 * safeDt);
    }
    if (Math.abs(this.kidneyStoneSeverity - this.targetKidneyStoneSeverity) < 0.08) {
      this.kidneyStoneSeverity = this.targetKidneyStoneSeverity;
    }
    this.kidneyStoneSeverity = roundTo(clamp(this.kidneyStoneSeverity, 0, 100), 1);

    // Phase 40: Glucose -> Blood Viscosity coupling (+8 to +15 when bloodGlucose > 160 mg/dL)
    const glucoseViscosityBump = this.getTargetGlucoseViscosityBump();

    if (
      this.kidneyStoneTreatmentActive &&
      this.kidneyStoneSeverity <= 0.1 &&
      this.hydrationLevel >= 92 &&
      this.bloodViscosity <= BASELINE_BLOOD_VISCOSITY + glucoseViscosityBump + 1.0
    ) {
      this.kidneyStoneTreatmentActive = false;
    }

    // Smoothly couple hydrationLevel (< 60), kidneyStoneSeverity & hyperglycemia -> bloodViscosity
    let targetBloodViscosity = BASELINE_BLOOD_VISCOSITY;
    if (!this.kidneyStoneTreatmentActive) {
      if (this.hydrationLevel < 60) {
        const dehydrViscRatio = clamp(
          (60 - this.hydrationLevel) / (60 - DEHYDRATED_TARGET_LEVEL),
          0,
          1.15,
        );
        targetBloodViscosity = Math.max(
          targetBloodViscosity,
          BASELINE_BLOOD_VISCOSITY + dehydrViscRatio * 39,
        );
      }
      if (this.kidneyStoneSeverity > 0) {
        const stoneViscRatio = clamp(
          this.kidneyStoneSeverity / KIDNEY_STONE_TARGET_SEVERITY,
          0,
          1.15,
        );
        const stoneTargetVisc =
          BASELINE_BLOOD_VISCOSITY +
          (KIDNEY_STONE_TARGET_VISCOSITY - BASELINE_BLOOD_VISCOSITY) * stoneViscRatio;
        targetBloodViscosity = Math.max(targetBloodViscosity, stoneTargetVisc);
      }
    }
    targetBloodViscosity = clamp(
      targetBloodViscosity + glucoseViscosityBump,
      BASELINE_BLOOD_VISCOSITY,
      100,
    );

    const viscosityRate = this.kidneyStoneTreatmentActive
      ? 4.0
      : BLOOD_VISCOSITY_SMOOTHING_RATE;
    const viscosityBlend = 1 - Math.exp(-viscosityRate * safeDt);
    this.bloodViscosity += (targetBloodViscosity - this.bloodViscosity) * viscosityBlend;
    if (Math.abs(this.bloodViscosity - targetBloodViscosity) < 0.05) {
      this.bloodViscosity = targetBloodViscosity;
    }
    this.bloodViscosity = roundTo(clamp(this.bloodViscosity, 0, 100), 1);

    // Phase 40: Unified Metabolic-Cardiovascular Coupling pass (Glucose, Liver Detox & Viscosity -> Stress & Hemodynamics)
    const metabolicBlend = 1 - Math.exp(-METABOLIC_COUPLING_SMOOTHING_RATE * safeDt);
    const glucoseStress =
      this.bloodGlucose > 150
        ? clamp((this.bloodGlucose - 150) / 85, 0, 1) * 42
        : 0;
    const detoxStress =
      this.liverDetoxLoad > 45
        ? clamp((this.liverDetoxLoad - 45) / 45, 0, 1) * 38
        : 0;
    const viscosityStress =
      this.bloodViscosity > 45
        ? clamp((this.bloodViscosity - 45) / 35, 0, 1) * 40
        : 0;
    const targetMetabolicStress = clamp(
      glucoseStress + detoxStress + viscosityStress,
      0,
      100,
    );
    this.metabolicStress +=
      (targetMetabolicStress - this.metabolicStress) * metabolicBlend;
    if (targetMetabolicStress === 0 && this.metabolicStress < 0.05) {
      this.metabolicStress = 0;
    }
    this.metabolicStress = roundTo(clamp(this.metabolicStress, 0, 100), 1);

    const targetMetabolicBpm = this.getTargetMetabolicBpmOffset();
    const targetMetabolicSystolic = this.getTargetMetabolicSystolicOffset();
    const targetMetabolicTemp = this.getTargetMetabolicTempOffset();
    this.metabolicBpmOffset +=
      (targetMetabolicBpm - this.metabolicBpmOffset) * metabolicBlend;
    this.metabolicSystolicOffset +=
      (targetMetabolicSystolic - this.metabolicSystolicOffset) * metabolicBlend;
    this.metabolicTempOffset +=
      (targetMetabolicTemp - this.metabolicTempOffset) * metabolicBlend;
    if (targetMetabolicBpm === 0 && Math.abs(this.metabolicBpmOffset) < 0.03) {
      this.metabolicBpmOffset = 0;
    }
    if (
      targetMetabolicSystolic === 0 &&
      Math.abs(this.metabolicSystolicOffset) < 0.03
    ) {
      this.metabolicSystolicOffset = 0;
    }
    if (
      targetMetabolicTemp === 0 &&
      Math.abs(this.metabolicTempOffset) < 0.004
    ) {
      this.metabolicTempOffset = 0;
    }

    let targetGfr = BASELINE_RENAL_GFR;
    if (this.ecgRhythm === 'arrest' || this.status === 'arrest' || this.bpm <= 0) {
      // Halted systemic blood flow sharply collapses glomerular filtration toward minimum
      targetGfr = MIN_RENAL_GFR;
    } else {
      const hydratedGfrGoal = this.kidneyStoneTreatmentActive
        ? KIDNEY_TREATMENT_TARGET_GFR
        : HYDRATED_TARGET_GFR;

      if (this.hydrationLevel >= BASELINE_HYDRATION_LEVEL) {
        const overRatio = clamp(
          (this.hydrationLevel - BASELINE_HYDRATION_LEVEL) /
            (HYDRATED_TARGET_LEVEL - BASELINE_HYDRATION_LEVEL),
          0,
          1.2,
        );
        targetGfr =
          BASELINE_RENAL_GFR +
          (hydratedGfrGoal - BASELINE_RENAL_GFR) * overRatio;
      } else {
        const deficitRatio = clamp(
          (BASELINE_HYDRATION_LEVEL - this.hydrationLevel) /
            (BASELINE_HYDRATION_LEVEL - DEHYDRATED_TARGET_LEVEL),
          0,
          1.15,
        );
        targetGfr =
          BASELINE_RENAL_GFR -
          (BASELINE_RENAL_GFR - DEHYDRATED_TARGET_GFR) * deficitRatio;
      }

      // Phase 39: Ureteral obstruction from kidney stone reduces renalFiltrationRate toward 42
      if (this.kidneyStoneSeverity > 0 && !this.kidneyStoneTreatmentActive) {
        const stoneRatio = clamp(
          this.kidneyStoneSeverity / KIDNEY_STONE_TARGET_SEVERITY,
          0,
          1.1,
        );
        const obstructedGfr =
          targetGfr + (KIDNEY_STONE_TARGET_GFR - targetGfr) * stoneRatio;
        targetGfr = Math.min(targetGfr, obstructedGfr);
      }

      // Autonomic & hemodynamic coupling: sympathetic stress or low cardiac output trims renal perfusion
      if (this.neuralCondition === 'stress' || this.stressLevel > 45) {
        const stressFactor = clamp((this.stressLevel - 35) / 55, 0, 1);
        targetGfr -= 14 * stressFactor;
      }
      if (this.cardiacOutputIndex < 75) {
        const outputDeficit = clamp((75 - this.cardiacOutputIndex) / 55, 0, 1);
        targetGfr -= 22 * outputDeficit;
      }
      // Phase 53: Peak Health optimal renal perfusion & filtration (112)
      if (
        this.isPeakHealth &&
        !this.dehydrationStressActive &&
        this.kidneyStoneSeverity <= 5
      ) {
        targetGfr = Math.max(targetGfr, PEAK_HEALTH_TARGET_GFR);
      }
    }
    targetGfr = clamp(targetGfr, MIN_RENAL_GFR, MAX_RENAL_GFR);

    const gfrRate =
      this.ecgRhythm === 'arrest' || this.status === 'arrest'
        ? 3.2
        : this.kidneyStoneTreatmentActive
          ? 3.6
          : RENAL_SMOOTHING_RATE;
    const gfrBlend = 1 - Math.exp(-gfrRate * safeDt);
    this.renalFiltrationRate += (targetGfr - this.renalFiltrationRate) * gfrBlend;
    if (Math.abs(this.renalFiltrationRate - targetGfr) < 0.05) {
      this.renalFiltrationRate = targetGfr;
    }
    this.renalFiltrationRate = roundTo(
      clamp(this.renalFiltrationRate, MIN_RENAL_GFR, MAX_RENAL_GFR),
      1,
    );

    const targetRenalBpm = this.getTargetRenalBpmOffset();
    const targetRenalSystolic = this.getTargetRenalSystolicOffset();
    const targetRenalHydrationHud = this.getTargetRenalHydrationHudOffset();
    const targetRenalBloodVol = this.getTargetRenalBloodVolumeOffset();
    this.renalBpmOffset += (targetRenalBpm - this.renalBpmOffset) * renalBlend;
    this.renalSystolicOffset +=
      (targetRenalSystolic - this.renalSystolicOffset) * renalBlend;
    this.renalHydrationHudOffset +=
      (targetRenalHydrationHud - this.renalHydrationHudOffset) * renalBlend;
    this.renalBloodVolumeOffset +=
      (targetRenalBloodVol - this.renalBloodVolumeOffset) * renalBlend;

    // Bladder voiding or gradual filling proportional to renalFiltrationRate & hydrationLevel
    if (this.bladderVoidingActive) {
      const nextFill = Math.max(
        BLADDER_VOID_TARGET,
        this.bladderFill - BLADDER_VOID_RATE * safeDt,
      );
      this.bladderFill = roundTo(nextFill, 1);
      if (this.bladderFill <= BLADDER_VOID_TARGET + 0.05) {
        this.bladderFill = BLADDER_VOID_TARGET;
        this.bladderVoidingActive = false;
      }
    } else if (
      this.ecgRhythm !== 'arrest' &&
      this.status !== 'arrest' &&
      this.bpm > 0
    ) {
      const gfrNorm = clamp(this.renalFiltrationRate / BASELINE_RENAL_GFR, 0.2, 1.35);
      const hydrationNorm = clamp(
        (this.hydrationLevel - 15) / (BASELINE_HYDRATION_LEVEL - 15),
        0.2,
        1.3,
      );
      const hydrationSurgeMultiplier = 1 + this.hydrationBoostReserve * 1.85;
      const fillRatePerSec =
        0.52 * gfrNorm * hydrationNorm * hydrationSurgeMultiplier;
      this.bladderFill = roundTo(
        clamp(this.bladderFill + fillRatePerSec * safeDt, 0, 100),
        1,
      );
    }

    // Phase 41, 43 & 53: Smooth Immune & Lymphatic Coupling (with Peak Health immuneResilience defense)
    const immuneResilienceFactor = clamp(
      (this.immuneResilience - BASELINE_IMMUNE_RESILIENCE) / 50,
      0,
      1,
    );
    if (this.immuneClearingActive) {
      if (this.pathogenCount > 0) {
        const clearSpeed = 42 * (1 + immuneResilienceFactor * 0.45);
        this.pathogenCount = roundTo(
          Math.max(0, this.pathogenCount - clearSpeed * safeDt),
          1,
        );
      }
      if (this.pathogenCount <= 0.1) {
        this.pathogenCount = 0;
        this.pathogenType = 'none';
      }
    } else if (
      this.pathogenType !== 'none' &&
      this.pathogenCount > 0 &&
      this.ecgRhythm !== 'arrest' &&
      this.status !== 'arrest'
    ) {
      if (this.immuneActivation < 50) {
        // Active pathogens slowly replicate while immune mobilization is still ramping up;
        // high immuneResilience suppresses replication speed substantially
        const lowImmuneFactor = clamp((50 - this.immuneActivation) / 35, 0.25, 1.0);
        const replicationSuppression = 1 - immuneResilienceFactor * 0.65;
        const replicationRate =
          (this.pathogenType === 'virus' ? 3.8 : 3.2) *
          lowImmuneFactor *
          replicationSuppression;
        this.pathogenCount = roundTo(
          clamp(this.pathogenCount + replicationRate * safeDt, 0, 100),
          1,
        );
      } else {
        // Gradual systemic immune clearance accelerated by Peak Health immuneResilience
        const immuneStrength = clamp((this.immuneActivation - 50) / 45, 0.1, 1.15);
        const resilienceClearMultiplier = 1 + immuneResilienceFactor * 1.45;
        const passiveClearRate =
          (this.pathogenType === 'virus' ? 0.95 : 0.85) *
          immuneStrength *
          resilienceClearMultiplier;
        this.pathogenCount = roundTo(
          clamp(this.pathogenCount - passiveClearRate * safeDt, 0, 100),
          1,
        );
      }

      if (this.pathogenCount <= 0.4) {
        this.pathogenCount = 0;
        this.pathogenType = 'none';
        this.targetInfectionLevel = 0;
        this.immuneClearingActive = true;
      } else if (this.pathogenCount < 24) {
        const residualRatio = clamp(this.pathogenCount / 24, 0, 1);
        const peakInf =
          this.pathogenType === 'virus'
            ? TARGET_VIRUS_INFECTION
            : TARGET_BACTERIA_INFECTION;
        this.targetInfectionLevel = Math.min(
          this.targetInfectionLevel,
          roundTo(peakInf * residualRatio, 1),
        );
      }
    }

    const immuneRate = this.immuneClearingActive
      ? IMMUNE_CLEARANCE_SMOOTHING_RATE * (1 + immuneResilienceFactor * 0.35)
      : IMMUNE_PROGRESSION_SMOOTHING_RATE;
    const immuneBlend = 1 - Math.exp(-immuneRate * safeDt);

    this.infectionLevel +=
      (this.targetInfectionLevel - this.infectionLevel) * immuneBlend;
    if (this.immuneClearingActive && this.infectionLevel > 0) {
      this.infectionLevel = Math.max(
        0,
        this.infectionLevel - 24 * (1 + immuneResilienceFactor * 0.4) * safeDt,
      );
    }
    if (Math.abs(this.infectionLevel - this.targetInfectionLevel) < 0.08) {
      this.infectionLevel = this.targetInfectionLevel;
    }
    this.infectionLevel = roundTo(clamp(this.infectionLevel, 0, 100), 1);

    // Dynamic immune mobilization driven by active infectionLevel (90 for bacteria/systemic, 95 for virus)
    const refInfectionScale =
      this.pathogenType === 'virus'
        ? TARGET_VIRUS_INFECTION
        : this.pathogenType === 'bacteria'
          ? TARGET_BACTERIA_INFECTION
          : TARGET_SYSTEMIC_INFECTION;
    const infectionDrive = clamp(this.infectionLevel / refInfectionScale, 0, 1.15);
    const targetImmuneActivation = this.immuneClearingActive
      ? BASELINE_IMMUNE_ACTIVATION + infectionDrive * 22
      : clamp(
          BASELINE_IMMUNE_ACTIVATION +
            (this.targetImmunePeakActivation - BASELINE_IMMUNE_ACTIVATION) *
              infectionDrive,
          BASELINE_IMMUNE_ACTIVATION,
          100,
        );
    // Allow brief observable replication window while immuneActivation crosses 50, then mobilize decisively
    const activationRate = this.immuneClearingActive
      ? IMMUNE_CLEARANCE_SMOOTHING_RATE * 0.9
      : this.pathogenType !== 'none' && this.immuneActivation < 52
        ? 0.55 * (1 + immuneResilienceFactor * 0.85)
        : IMMUNE_PROGRESSION_SMOOTHING_RATE * 0.85 * (1 + immuneResilienceFactor * 0.35);
    const activationBlend = 1 - Math.exp(-activationRate * safeDt);
    this.immuneActivation +=
      (targetImmuneActivation - this.immuneActivation) * activationBlend;
    if (Math.abs(this.immuneActivation - targetImmuneActivation) < 0.08) {
      this.immuneActivation = targetImmuneActivation;
    }
    this.immuneActivation = roundTo(clamp(this.immuneActivation, 0, 100), 1);

    if (
      this.immuneClearingActive &&
      this.infectionLevel <= 0.1 &&
      this.pathogenCount <= 0 &&
      this.immuneActivation <= BASELINE_IMMUNE_ACTIVATION + 0.5
    ) {
      this.immuneClearingActive = false;
    }

    const feverBlend =
      1 -
      Math.exp(
        -(this.immuneClearingActive
          ? IMMUNE_CLEARANCE_SMOOTHING_RATE
          : IMMUNE_FEVER_SMOOTHING_RATE) * safeDt,
      );
    const targetImmuneTemp = this.getTargetImmuneTempOffset();
    const targetImmuneBpm = this.getTargetImmuneBpmOffset();
    this.immuneTempOffset += (targetImmuneTemp - this.immuneTempOffset) * feverBlend;
    this.immuneBpmOffset += (targetImmuneBpm - this.immuneBpmOffset) * feverBlend;
    if (targetImmuneTemp === 0 && Math.abs(this.immuneTempOffset) < 0.005) {
      this.immuneTempOffset = 0;
    }
    if (targetImmuneBpm === 0 && Math.abs(this.immuneBpmOffset) < 0.05) {
      this.immuneBpmOffset = 0;
    }

    // Phase 50: Whole-body 11-system cross-organ domino coupling (damped & zero-drift at baseline)
    applyWholeBodyDominoCoupling(this, safeDt);

    if (this.resuscitationAlertTimer > 0) {
      this.resuscitationAlertTimer = Math.max(
        0,
        this.resuscitationAlertTimer - safeDt,
      );
    }

    this.isTickingDominoUpdate = true;
    this.updateCardiopulmonaryCouplingMetrics();
    this.isTickingDominoUpdate = false;

    // Phase 52: Organ Failure Cascade & Biological Death Progression
    this.updateLethalCascade(safeDt);

    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public reset(sex: AnatomySex): void {
    const baseline = createSexBaseline(sex);

    this.sex = sex;
    this.currentBaseline = { ...baseline };
    this.targetBaseline = { ...baseline };

    this.bpm = baseline.bpm;
    this.oxygen = baseline.oxygen;
    this.systolic = baseline.systolic;
    this.diastolic = baseline.diastolic;
    this.temp = baseline.temp;
    this.pH = baseline.pH;
    this.hydration = baseline.hydration;
    this.bloodVolumeLiters = baseline.bloodVolumeLiters;
    this.status = 'healthy';
    this.pulse = 0;
    this.elapsedTime = 0;
    this.cardiacPhase = 0;
    this.atrialContraction = 0;
    this.ventricularContraction = 0;
    this.avValvesOpen = 1;
    this.semilunarValvesOpen = 0;
    this.cardiacStage = 'atrial_systole';
    this.heartSoundCue = null;
    this.rhythmTestMode = 'normal';
    this.ecgRhythm = 'normal';
    this.hypoxiaTestActive = false;
    this.plaqueLevel = 0;
    this.clotSeverity = 0;
    this.stentDeployed = false;
    this.vesselObstruction = 0;
    this.respiratoryRate = baseline.respiratoryRate;
    this.breathPhase = 0;
    this.lungExpansion = 0;
    this.breathStage = 'inhale';
    this.respiratoryCondition = 'healthy';
    this.smokeExposure = 0;
    this.bronchoconstriction = 0;
    this.oxygenTherapyActive = false;
    this.lungEfficiency = 100;
    this.cardiacOutputIndex = 100;
    this.dominoAlerts = [];
    this.neuralCondition = 'healthy';
    this.cerebralPerfusion = DEFAULT_CEREBRAL_PERFUSION;
    this.stressLevel = DEFAULT_STRESS_LEVEL;
    this.targetCerebralPerfusion = DEFAULT_CEREBRAL_PERFUSION;
    this.targetStressLevel = DEFAULT_STRESS_LEVEL;
    this.neuralBpmOffset = 0;
    this.neuralSystolicOffset = 0;
    this.neuralDiastolicOffset = 0;
    this.digestiveActivity = DEFAULT_DIGESTIVE_ACTIVITY;
    this.peristalsisPhase = 0;
    this.bloodGlucose = BASELINE_BLOOD_GLUCOSE;
    this.insulinLevel = BASELINE_INSULIN_LEVEL;
    this.bileFlow = BASELINE_BILE_FLOW;
    this.liverDetoxLoad = BASELINE_LIVER_DETOX_LOAD;
    this.mealActivityBoost = 0;
    this.glucoseAbsorptionReserve = 0;
    this.bileSurgeReserve = 0;
    this.detoxIncomingReserve = 0;
    this.hydrationLevel = BASELINE_HYDRATION_LEVEL;
    this.renalFiltrationRate = BASELINE_RENAL_GFR;
    this.bladderFill = BASELINE_BLADDER_FILL;
    this.kidneyStoneSeverity = 0;
    this.bloodViscosity = BASELINE_BLOOD_VISCOSITY;
    this.metabolicStress = 0;
    this.infectionLevel = 0;
    this.immuneActivation = BASELINE_IMMUNE_ACTIVATION;
    this.pathogenType = 'none';
    this.pathogenCount = 0;
    this.phagocytosedCount = 0;
    this.vesselTearSeverity = 0;
    this.coagulationProgress = 0;
    this.coagulationCascadeBoosted = false;
    this.bleedSystolicOffset = 0;
    this.bleedBpmOffset = 0;
    this.adrenalineLevel = BASELINE_ADRENALINE_LEVEL;
    this.thyroidLevel = BASELINE_THYROID_LEVEL;
    this.cellularEnergy = BASELINE_CELLULAR_ENERGY;
    this.adrenalineSurgeReserve = 0;
    this.targetThyroidLevel = BASELINE_THYROID_LEVEL;
    this.insulinDoseActive = false;
    this.insulinDoseTimer = 0;
    this.insulinDominoAlertTimer = 0;
    this.endocrineRestoring = false;
    this.hormonalBpmOffset = 0;
    this.hormonalSystolicOffset = 0;
    this.hormonalTempOffset = 0;
    this.hormonalRrOffset = 0;
    const isResetMale = sex === 'male';
    this.testosteroneLevel = isResetMale
      ? MALE_BASELINE_TESTOSTERONE
      : FEMALE_BASELINE_TESTOSTERONE;
    this.estrogenLevel = isResetMale
      ? MALE_BASELINE_ESTROGEN
      : FEMALE_BASELINE_ESTROGEN;
    this.progesteroneLevel = isResetMale
      ? MALE_BASELINE_PROGESTERONE
      : FEMALE_BASELINE_PROGESTERONE;
    this.femaleCyclePhase = 'follicular';
    this.targetTestosteroneLevel = this.testosteroneLevel;
    this.targetEstrogenLevel = this.estrogenLevel;
    this.targetProgesteroneLevel = this.progesteroneLevel;
    this.sexHormoneImbalanceActive = false;
    this.femaleCycleActive = false;
    this.femaleCycleAlertTimer = 0;
    this.sexHormoneBpmOffset = 0;
    this.sexHormoneTempOffset = 0;
    this.targetInfectionLevel = 0;
    this.targetImmunePeakActivation = TARGET_PEAK_IMMUNE_ACTIVATION;
    this.targetImmuneFeverTemp = BACTERIA_FEVER_TARGET_TEMP;
    this.immuneClearingActive = false;
    this.immuneBpmOffset = 0;
    this.immuneTempOffset = 0;
    this.targetHydrationLevel = BASELINE_HYDRATION_LEVEL;
    this.dehydrationStressActive = false;
    this.hydrationBoostReserve = 0;
    this.bladderVoidingActive = false;
    this.targetKidneyStoneSeverity = 0;
    this.kidneyStoneTreatmentActive = false;
    this.renalBpmOffset = 0;
    this.renalSystolicOffset = 0;
    this.renalHydrationHudOffset = 0;
    this.renalBloodVolumeOffset = 0;
    this.metabolicBpmOffset = 0;
    this.metabolicSystolicOffset = 0;
    this.metabolicTempOffset = 0;
    this.metabolicDominoAlertActive = false;
    this.targetSmokeExposure = 0;
    this.targetBronchoconstriction = 0;
    this.respiratoryBpmOffset = 0;
    this.respiratorySystolicOffset = 0;
    this.targetPlaqueLevel = 0;
    this.targetClotSeverity = 0;
    this.vascularSystolicOffset = 0;
    this.vascularDiastolicOffset = 0;
    this.vascularOxygenOffset = 0;
    this.vascularBpmOffset = 0;
    this.rhythmBpmOffset = 0;
    this.hypoxiaBpmOffset = 0;
    this.skinCondition = 'healthy';
    this.woundSeverity = 0;
    this.isHealingBoosted = false;
    this.boneDensity = DEFAULT_BONE_DENSITY;
    this.boneCondition = 'healthy';
    this.fractureSeverity = 0;
    this.isBoneHealingBoosted = false;
    this.fractureStressBpm = 0;
    this.muscleExertion = 'rest';
    this.lacticAcid = DEFAULT_LACTIC_ACID;
    this.muscleEnergy = DEFAULT_MUSCLE_ENERGY;
    this.muscleBpmOffset = 0;
    this.muscleTempOffset = 0;
    this.musclePhOffset = 0;
    this.vitalityScore = 100;
    this.isDeceased = false;
    this.deathCause = null;
    this.resuscitationAlertTimer = 0;
    this.peakHealthScore = 0;
    this.isPeakHealth = false;
    this.lungCapacityBonus = 0;
    this.immuneResilience = BASELINE_IMMUNE_RESILIENCE;
    this.targetPeakHealthScore = 0;
    this.peakHealthBoostActive = false;
    this.peakHealthAlertTimer = 0;
    this.healthyActionMomentum = 0;
    this.peakBpmOffset = 0;
    this.peakSystolicOffset = 0;
    this.peakDiastolicOffset = 0;
    this.peakRrOffset = 0;
    this.lastDominoMatrixRefreshTime = -1;
    this.isTickingDominoUpdate = false;
    this.refreshDominoMatrixCache(true);

    this.snapshot = this.buildSnapshot();
    this.emitChange();
  }

  public getSnapshot = (): PhysiologySnapshot => {
    return this.snapshot;
  };

  public getSystemHealthMatrix = (): SystemHealthSnapshot[] => {
    return this.cachedHealthMatrix;
  };

  public getActiveDominoLinks = (): ActiveDominoLink[] => {
    return this.cachedDominoLinks;
  };

  public subscribe = (listener: PhysiologyListener): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private resolveTargetBaselineOxygen(): number {
    if (this.hypoxiaTestActive) {
      return HYPOXIA_TARGET_OXYGEN;
    }
    if (this.oxygenTherapyActive) {
      return OXYGEN_THERAPY_TARGET_OXYGEN;
    }
    const efficiency = computeDerivedLungEfficiency(
      this.smokeExposure,
      this.bronchoconstriction,
      this.oxygenTherapyActive,
    );
    if (efficiency < 75) {
      // Domino Path A: Drive arterial oxygen down proportional to impaired gas exchange
      const gasExchangePenalty = (75 - efficiency) * 0.52;
      const efficiencyTarget = clamp(NORMAL_TARGET_OXYGEN - gasExchangePenalty, 74.0, 96.0);
      if (this.respiratoryCondition === 'asthma') {
        return Math.min(ASTHMA_TARGET_OXYGEN - 1.2, efficiencyTarget);
      }
      if (this.respiratoryCondition === 'smoke') {
        return Math.min(SMOKE_TARGET_OXYGEN, efficiencyTarget);
      }
      return efficiencyTarget;
    }
    if (this.respiratoryCondition === 'asthma') {
      return ASTHMA_TARGET_OXYGEN;
    }
    if (this.respiratoryCondition === 'smoke') {
      return SMOKE_TARGET_OXYGEN;
    }
    if (this.isPeakHealth) {
      return PEAK_HEALTH_TARGET_OXYGEN;
    }
    return NORMAL_TARGET_OXYGEN;
  }

  private hasCriticalPathology(): boolean {
    return (
      this.isDeceased ||
      this.ecgRhythm === 'arrest' ||
      this.ecgRhythm === 'arrhythmia' ||
      this.status === 'arrest' ||
      this.status === 'critical' ||
      this.oxygen < 90 ||
      this.clotSeverity >= 35 ||
      this.vesselTearSeverity > 25 ||
      this.bronchoconstriction >= 45 ||
      this.neuralCondition === 'ischemia' ||
      this.cerebralPerfusion < 70 ||
      this.kidneyStoneSeverity > 35 ||
      this.infectionLevel > 40 ||
      this.woundSeverity > 50 ||
      this.fractureSeverity > 35
    );
  }

  private hasModeratePeakStressor(): boolean {
    return (
      this.liverDetoxLoad > 45 ||
      this.smokeExposure > 25 ||
      this.hydrationLevel < 58 ||
      this.dehydrationStressActive ||
      this.bloodGlucose > 175 ||
      this.stressLevel > 55 ||
      this.adrenalineLevel > 50 ||
      this.muscleExertion === 'fatigue' ||
      (!this.stentDeployed && this.plaqueLevel > 35) ||
      this.woundSeverity > 15 ||
      this.fractureSeverity > 15 ||
      this.infectionLevel > 18 ||
      this.sexHormoneImbalanceActive
    );
  }

  private recordHealthyActionBoost(scoreBoost: number): void {
    if (
      this.isDeceased ||
      this.ecgRhythm === 'arrest' ||
      this.status === 'arrest' ||
      this.hasCriticalPathology()
    ) {
      return;
    }
    this.targetPeakHealthScore = clamp(
      this.targetPeakHealthScore + scoreBoost,
      0,
      100,
    );
    this.healthyActionMomentum = clamp(
      this.healthyActionMomentum + 38,
      0,
      100,
    );
    this.peakHealthScore = roundTo(
      clamp(
        Math.max(this.peakHealthScore, this.targetPeakHealthScore * 0.45),
        0,
        100,
      ),
      1,
    );
  }

  private updatePeakHealthConditioning(safeDt: number): void {
    if (this.peakHealthAlertTimer > 0) {
      this.peakHealthAlertTimer = Math.max(
        0,
        this.peakHealthAlertTimer - safeDt,
      );
    }

    const criticalPathology = this.hasCriticalPathology();
    const moderateStressor = this.hasModeratePeakStressor();

    let allSystemsOptimal = true;
    for (let i = 0; i < this.cachedHealthMatrix.length; i += 1) {
      if (this.cachedHealthMatrix[i].health < 85) {
        allSystemsOptimal = false;
        break;
      }
    }

    if (this.isDeceased || this.ecgRhythm === 'arrest' || this.status === 'arrest') {
      this.peakHealthBoostActive = false;
      this.healthyActionMomentum = 0;
      this.targetPeakHealthScore = 0;
      this.peakHealthScore = Math.max(0, this.peakHealthScore - 28 * safeDt);
    } else if (criticalPathology) {
      this.peakHealthBoostActive = false;
      this.healthyActionMomentum = 0;
      this.targetPeakHealthScore = 0;
      this.peakHealthScore = Math.max(0, this.peakHealthScore - 14 * safeDt);
    } else if (moderateStressor) {
      this.peakHealthBoostActive = false;
      this.healthyActionMomentum = Math.max(
        0,
        this.healthyActionMomentum - 18 * safeDt,
      );
      this.targetPeakHealthScore = Math.max(
        0,
        this.targetPeakHealthScore - 7.5 * safeDt,
      );
      this.peakHealthScore = Math.max(0, this.peakHealthScore - 6.5 * safeDt);
    } else {
      if (this.peakHealthBoostActive) {
        this.targetPeakHealthScore = 100;
      } else if (allSystemsOptimal && this.healthyActionMomentum > 0) {
        this.targetPeakHealthScore = clamp(
          this.targetPeakHealthScore + 2.2 * safeDt,
          0,
          100,
        );
        this.healthyActionMomentum = Math.max(
          0,
          this.healthyActionMomentum - 2.4 * safeDt,
        );
      }

      const peakBlend = 1 - Math.exp(-PEAK_HEALTH_SMOOTHING_RATE * safeDt);
      this.peakHealthScore +=
        (this.targetPeakHealthScore - this.peakHealthScore) * peakBlend;
      if (Math.abs(this.peakHealthScore - this.targetPeakHealthScore) < 0.06) {
        this.peakHealthScore = this.targetPeakHealthScore;
      }
    }

    this.peakHealthScore = roundTo(clamp(this.peakHealthScore, 0, 100), 1);

    const wasPeakHealth = this.isPeakHealth;
    this.isPeakHealth =
      this.peakHealthScore >= PEAK_HEALTH_THRESHOLD &&
      !this.isDeceased &&
      !criticalPathology;

    if (this.isPeakHealth && !wasPeakHealth) {
      this.peakHealthAlertTimer = PEAK_HEALTH_ALERT_DURATION;
    } else if (!this.isPeakHealth && (this.isDeceased || criticalPathology)) {
      this.peakHealthAlertTimer = 0;
    }

    const scoreRatio = clamp(this.peakHealthScore / 100, 0, 1);
    const targetLungBonus = clamp(
      scoreRatio * PEAK_HEALTH_TARGET_LUNG_BONUS +
        (this.isPeakHealth && this.oxygenTherapyActive ? 3 : 0),
      0,
      MAX_LUNG_CAPACITY_BONUS,
    );
    const targetImmuneResilience = clamp(
      BASELINE_IMMUNE_RESILIENCE +
        scoreRatio *
          (PEAK_HEALTH_TARGET_IMMUNE_RESILIENCE - BASELINE_IMMUNE_RESILIENCE),
      BASELINE_IMMUNE_RESILIENCE,
      100,
    );
    const bonusBlend = 1 - Math.exp(-2.0 * safeDt);
    this.lungCapacityBonus +=
      (targetLungBonus - this.lungCapacityBonus) * bonusBlend;
    this.immuneResilience +=
      (targetImmuneResilience - this.immuneResilience) * bonusBlend;
    if (Math.abs(this.lungCapacityBonus - targetLungBonus) < 0.05) {
      this.lungCapacityBonus = targetLungBonus;
    }
    if (Math.abs(this.immuneResilience - targetImmuneResilience) < 0.05) {
      this.immuneResilience = targetImmuneResilience;
    }
    this.lungCapacityBonus = roundTo(
      clamp(this.lungCapacityBonus, 0, MAX_LUNG_CAPACITY_BONUS),
      1,
    );
    this.immuneResilience = roundTo(
      clamp(this.immuneResilience, BASELINE_IMMUNE_RESILIENCE, 100),
      1,
    );

    const peakStrength = this.isPeakHealth
      ? clamp((this.peakHealthScore - 65) / 35, 0.5, 1)
      : 0;
    const targetPeakBpm =
      peakStrength > 0
        ? (PEAK_HEALTH_TARGET_BPM - this.currentBaseline.bpm) * peakStrength
        : 0;
    const targetPeakSystolic =
      peakStrength > 0
        ? (PEAK_HEALTH_TARGET_SYSTOLIC - this.currentBaseline.systolic) *
          peakStrength
        : 0;
    const targetPeakDiastolic =
      peakStrength > 0
        ? (PEAK_HEALTH_TARGET_DIASTOLIC - this.currentBaseline.diastolic) *
          peakStrength
        : 0;
    const targetPeakRr =
      peakStrength > 0
        ? (PEAK_HEALTH_TARGET_RR - this.currentBaseline.respiratoryRate) *
          peakStrength
        : 0;

    const offsetBlend = 1 - Math.exp(-1.9 * safeDt);
    this.peakBpmOffset += (targetPeakBpm - this.peakBpmOffset) * offsetBlend;
    this.peakSystolicOffset +=
      (targetPeakSystolic - this.peakSystolicOffset) * offsetBlend;
    this.peakDiastolicOffset +=
      (targetPeakDiastolic - this.peakDiastolicOffset) * offsetBlend;
    this.peakRrOffset += (targetPeakRr - this.peakRrOffset) * offsetBlend;

    if (targetPeakBpm === 0 && Math.abs(this.peakBpmOffset) < 0.04) {
      this.peakBpmOffset = 0;
    }
    if (targetPeakSystolic === 0 && Math.abs(this.peakSystolicOffset) < 0.04) {
      this.peakSystolicOffset = 0;
    }
    if (targetPeakDiastolic === 0 && Math.abs(this.peakDiastolicOffset) < 0.04) {
      this.peakDiastolicOffset = 0;
    }
    if (targetPeakRr === 0 && Math.abs(this.peakRrOffset) < 0.03) {
      this.peakRrOffset = 0;
    }

    if (
      this.isPeakHealth &&
      !this.dehydrationStressActive &&
      this.kidneyStoneSeverity <= 5 &&
      this.targetHydrationLevel < PEAK_HEALTH_TARGET_HYDRATION
    ) {
      this.targetHydrationLevel = PEAK_HEALTH_TARGET_HYDRATION;
    }
  }

  private getTargetNeuralBpmOffset(): number {
    if (this.neuralCondition === 'sedated') {
      return 0;
    }
    if (this.neuralCondition === 'ischemia' || this.cerebralPerfusion < 65) {
      const ischemiaSeverity = clamp((90 - this.cerebralPerfusion) / 58, 0.25, 1.1);
      const erraticSwing =
        16 +
        13 * Math.sin(this.elapsedTime * 3.6 + 0.3) +
        8 * Math.cos(this.elapsedTime * 5.9 + 1.1);
      return erraticSwing * ischemiaSeverity;
    }
    if (this.neuralCondition === 'stress' || this.stressLevel > 35) {
      const stressRatio = clamp(
        (this.stressLevel - DEFAULT_STRESS_LEVEL) /
          (ACUTE_STRESS_TARGET_LEVEL - DEFAULT_STRESS_LEVEL),
        0,
        1.15,
      );
      // Sympathetic overdrive: elevates bpm by +30 to +45 at peak stress (90)
      return 38 * stressRatio;
    }
    return 0;
  }

  private getTargetNeuralSystolicOffset(): number {
    if (this.neuralCondition === 'sedated') {
      return 0;
    }
    if (this.neuralCondition === 'ischemia' || this.cerebralPerfusion < 65) {
      const ischemiaSeverity = clamp((90 - this.cerebralPerfusion) / 58, 0.25, 1.1);
      return (16 + 6 * Math.sin(this.elapsedTime * 2.4)) * ischemiaSeverity;
    }
    if (this.neuralCondition === 'stress' || this.stressLevel > 35) {
      const stressRatio = clamp(
        (this.stressLevel - DEFAULT_STRESS_LEVEL) /
          (ACUTE_STRESS_TARGET_LEVEL - DEFAULT_STRESS_LEVEL),
        0,
        1.15,
      );
      // Sympathetic overdrive: raises systolic BP by +18 to +25 mmHg
      return 22 * stressRatio;
    }
    return 0;
  }

  private getTargetNeuralDiastolicOffset(): number {
    if (this.neuralCondition === 'sedated') {
      return 0;
    }
    if (this.neuralCondition === 'ischemia' || this.cerebralPerfusion < 65) {
      const ischemiaSeverity = clamp((90 - this.cerebralPerfusion) / 58, 0.25, 1.1);
      return 9 * ischemiaSeverity;
    }
    if (this.neuralCondition === 'stress' || this.stressLevel > 35) {
      const stressRatio = clamp(
        (this.stressLevel - DEFAULT_STRESS_LEVEL) /
          (ACUTE_STRESS_TARGET_LEVEL - DEFAULT_STRESS_LEVEL),
        0,
        1.15,
      );
      return 11 * stressRatio;
    }
    return 0;
  }

  private getTargetRespiratoryBpmOffset(): number {
    if (this.oxygenTherapyActive) {
      return 0;
    }
    // Domino Path A: When oxygen drops below 94% due to impaired lung efficiency,
    // trigger compensatory tachycardia adding +15 to +45 BPM proportional to hypoxia severity
    if (this.lungEfficiency < 75 || this.respiratoryCondition !== 'healthy') {
      const effectiveOxygen = Math.min(this.oxygen, this.targetBaseline.oxygen);
      if (effectiveOxygen < 94) {
        const hypoxiaSeverity = clamp((94 - effectiveOxygen) / 17.5, 0, 1);
        return 15 + hypoxiaSeverity * 30;
      }
      const bronchoNorm = clamp(this.bronchoconstriction / 100, 0, 1);
      const smokeNorm = clamp(this.smokeExposure / 100, 0, 1);
      return Math.max(bronchoNorm * 22, smokeNorm * 15);
    }
    return 0;
  }

  private getTargetRespiratorySystolicOffset(): number {
    if (this.oxygenTherapyActive) {
      return 0;
    }
    // Domino Path A: Mildly elevate systolic pressure (+4 to +12 mmHg) as the heart works harder during hypoxia
    if (
      (this.lungEfficiency < 75 || this.respiratoryCondition !== 'healthy') &&
      this.oxygen < 94
    ) {
      const hypoxiaSeverity = clamp((94 - this.oxygen) / 18, 0, 1);
      return 4 + hypoxiaSeverity * 8;
    }
    return 0;
  }

  private getTargetVascularSystolicOffset(): number {
    if (this.stentDeployed) {
      return 0;
    }
    const plaqueRatio = clamp(this.plaqueLevel / TARGET_ATHEROSCLEROSIS_PLAQUE, 0, 1.25);
    const clotRatio = clamp(this.clotSeverity / TARGET_THROMBOSIS_CLOT, 0, 1.15);
    // Plaque at 75 elevates systolic by ~32 mmHg (+28 to +35 mmHg); thrombosis spikes higher
    return plaqueRatio * 32 + clotRatio * 34;
  }

  private getTargetVascularDiastolicOffset(): number {
    if (this.stentDeployed) {
      return 0;
    }
    const plaqueRatio = clamp(this.plaqueLevel / TARGET_ATHEROSCLEROSIS_PLAQUE, 0, 1.25);
    const clotRatio = clamp(this.clotSeverity / TARGET_THROMBOSIS_CLOT, 0, 1.15);
    // Plaque at 75 elevates diastolic by ~18 mmHg (+15 to +20 mmHg); thrombosis spikes higher
    return plaqueRatio * 18 + clotRatio * 19;
  }

  private getTargetVascularOxygenOffset(): number {
    // Domino Path B: When cardiacOutputIndex < 70 (from severe vesselObstruction/thrombosis or arrhythmia),
    // impair pulmonary perfusion and slightly lower arterial oxygen
    const outputIndex = computeDerivedCardiacOutputIndex(
      this.vesselObstruction,
      this.clotSeverity,
      this.ecgRhythm,
      this.status,
      this.bpm,
    );
    if (this.ecgRhythm !== 'arrest' && outputIndex < 70) {
      const perfusionDeficit = clamp((70 - outputIndex) / 40, 0, 1);
      const perfusionDrop = -(2.4 + perfusionDeficit * 3.1);
      if (!this.stentDeployed && this.clotSeverity >= 5) {
        const clotRatio = clamp(this.clotSeverity / TARGET_THROMBOSIS_CLOT, 0, 1.15);
        return Math.min(perfusionDrop, -4.8 * clotRatio);
      }
      return perfusionDrop;
    }
    if (this.stentDeployed || this.clotSeverity < 5) {
      return 0;
    }
    const clotRatio = clamp(this.clotSeverity / TARGET_THROMBOSIS_CLOT, 0, 1.15);
    return -4.5 * clotRatio;
  }

  private getTargetVascularBpmOffset(): number {
    if (this.stentDeployed) {
      return 0;
    }
    const plaqueRatio = clamp(this.plaqueLevel / TARGET_ATHEROSCLEROSIS_PLAQUE, 0, 1.25);
    const clotRatio = clamp(this.clotSeverity / TARGET_THROMBOSIS_CLOT, 0, 1.15);
    return plaqueRatio * 8 + clotRatio * 16;
  }

  private getTargetHypoxiaBpmOffset(): number {
    if (!this.hypoxiaTestActive) {
      return 0;
    }
    // Domino Path A: Compensatory tachycardia (+15 to +45 BPM) proportional to hypoxia severity
    const effectiveOxygen = Math.min(this.oxygen, this.targetBaseline.oxygen);
    const hypoxiaSeverity = clamp((94 - effectiveOxygen) / 18, 0, 1);
    return Math.max(HYPOXIA_COMPENSATORY_BPM_BUMP, 15 + hypoxiaSeverity * 22);
  }

  private getTargetRenalBpmOffset(): number {
    if (this.kidneyStoneTreatmentActive) {
      return 0;
    }
    let stoneBpm = 0;
    if (this.kidneyStoneSeverity > 5) {
      const stoneRatio = clamp(
        this.kidneyStoneSeverity / KIDNEY_STONE_TARGET_SEVERITY,
        0,
        1.1,
      );
      // Kidney stone colic + elevated blood viscosity raises BPM by +12 to +18
      stoneBpm = 12 + stoneRatio * 4.8;
    }
    let dehydrationBpm = 0;
    if (this.dehydrationStressActive || this.hydrationLevel < 60) {
      const deficit = clamp(
        (65 - this.hydrationLevel) / (65 - DEHYDRATED_TARGET_LEVEL),
        0,
        1,
      );
      const viscosityExtra = clamp((this.bloodViscosity - 35) / 45, 0, 1) * 2.5;
      // Elevates BPM by +10 to +16 during dehydration & hemoconcentration
      dehydrationBpm = 10 + deficit * 4.5 + viscosityExtra;
    }
    return Math.max(stoneBpm, dehydrationBpm);
  }

  private getTargetRenalSystolicOffset(): number {
    if (this.kidneyStoneTreatmentActive) {
      return 0;
    }
    if (this.kidneyStoneSeverity > 5) {
      const stoneRatio = clamp(
        this.kidneyStoneSeverity / KIDNEY_STONE_TARGET_SEVERITY,
        0,
        1.1,
      );
      // Acute ureteral obstruction, renal colic & high blood viscosity elevate systolic BP by +10 to +15 mmHg
      return 10 + stoneRatio * 3.8;
    }
    if (!this.dehydrationStressActive && this.hydrationLevel >= 60) {
      return 0;
    }
    const deficit = clamp(
      (65 - this.hydrationLevel) / (65 - DEHYDRATED_TARGET_LEVEL),
      0,
      1,
    );
    // Slightly lowers systolic blood pressure (-7 to -11 mmHg) from reduced plasma volume
    return -(7 + deficit * 4);
  }

  private getTargetRenalHydrationHudOffset(): number {
    if (!this.dehydrationStressActive && this.hydrationLevel >= 65) {
      return 0;
    }
    const deficit = clamp(
      (65 - this.hydrationLevel) / (65 - DEHYDRATED_TARGET_LEVEL),
      0,
      1,
    );
    // Keeps VitalsHUD hydration inside the stressed band (~76%) without tripping <65% critical
    return -(12 + deficit * 12);
  }

  private getTargetRenalBloodVolumeOffset(): number {
    if (!this.dehydrationStressActive && this.hydrationLevel >= 60) {
      return 0;
    }
    const deficit = clamp(
      (65 - this.hydrationLevel) / (65 - DEHYDRATED_TARGET_LEVEL),
      0,
      1,
    );
    return -(0.18 + deficit * 0.24);
  }

  private getTargetGlucoseViscosityBump(): number {
    if (this.bloodGlucose <= 160) {
      return 0;
    }
    // Sustained hyperglycemia (> 160 mg/dL) mildly increases bloodViscosity (+8 to +15)
    const rampIn = smoothstep(160, 174, this.bloodGlucose);
    const highRange = clamp((this.bloodGlucose - 174) / 56, 0, 1);
    return rampIn * (8 + highRange * 7);
  }

  private getTargetMetabolicSystolicOffset(): number {
    if (this.bloodGlucose <= 160) {
      return 0;
    }
    // Sustained hyperglycemia (> 160 mg/dL) nudges systolic BP upward (+6 to +10 mmHg)
    const rampIn = smoothstep(160, 174, this.bloodGlucose);
    const highRange = clamp((this.bloodGlucose - 174) / 56, 0, 1);
    return rampIn * (6 + highRange * 4);
  }

  private getTargetMetabolicBpmOffset(): number {
    if (this.liverDetoxLoad <= 50) {
      return 0;
    }
    // Elevated liver toxin load (> 50) mildly elevates BPM (+6 to +12) until cleared
    const rampIn = smoothstep(50, 58, this.liverDetoxLoad);
    const highRange = clamp((this.liverDetoxLoad - 58) / 30, 0, 1);
    return rampIn * (6 + highRange * 6);
  }

  private getTargetMetabolicTempOffset(): number {
    if (this.liverDetoxLoad <= 50) {
      return 0;
    }
    // Elevated liver toxin load (> 50) mildly elevates core temperature (+0.2 to +0.5 °C) until cleared
    const rampIn = smoothstep(50, 58, this.liverDetoxLoad);
    const highRange = clamp((this.liverDetoxLoad - 58) / 30, 0, 1);
    return rampIn * (0.2 + highRange * 0.3);
  }

  private getTargetImmuneTempOffset(): number {
    if (this.immuneClearingActive && this.infectionLevel <= 15) {
      return 0;
    }
    const refInfectionScale =
      this.pathogenType === 'virus'
        ? TARGET_VIRUS_INFECTION
        : this.pathogenType === 'bacteria'
          ? TARGET_BACTERIA_INFECTION
          : TARGET_SYSTEMIC_INFECTION;
    const peakActivation = Math.max(
      TARGET_PEAK_IMMUNE_ACTIVATION,
      this.targetImmunePeakActivation,
    );
    const immuneDrive = clamp(
      Math.max(
        this.infectionLevel / refInfectionScale,
        (this.immuneActivation - BASELINE_IMMUNE_ACTIVATION) /
          (peakActivation - BASELINE_IMMUNE_ACTIVATION),
      ),
      0,
      1.05,
    );
    if (immuneDrive <= 0.04) {
      return 0;
    }
    // Fever response: smoothly elevates core temp toward 38.9 °C (bacteria) or 39.3 °C (virus)
    const desiredPeakDelta = Math.max(
      1.95,
      this.targetImmuneFeverTemp - this.currentBaseline.temp,
    );
    return desiredPeakDelta * immuneDrive;
  }

  private getTargetImmuneBpmOffset(): number {
    if (this.immuneClearingActive && this.infectionLevel <= 15) {
      return 0;
    }
    const refInfectionScale =
      this.pathogenType === 'virus'
        ? TARGET_VIRUS_INFECTION
        : this.pathogenType === 'bacteria'
          ? TARGET_BACTERIA_INFECTION
          : TARGET_SYSTEMIC_INFECTION;
    const peakActivation = Math.max(
      TARGET_PEAK_IMMUNE_ACTIVATION,
      this.targetImmunePeakActivation,
    );
    const immuneDrive = clamp(
      Math.max(
        this.infectionLevel / refInfectionScale,
        (this.immuneActivation - BASELINE_IMMUNE_ACTIVATION) /
          (peakActivation - BASELINE_IMMUNE_ACTIVATION),
      ),
      0,
      1.08,
    );
    if (immuneDrive <= 0.04) {
      return 0;
    }
    // Febrile & inflammatory tachycardia: +14 to +20 BPM for bacteria, +17 to +22 BPM for viral surge
    const peakBpmBump =
      this.pathogenType === 'virus'
        ? 20.0
        : this.pathogenType === 'bacteria'
          ? 17.5
          : 18.5;
    return peakBpmBump * immuneDrive;
  }

  private getTargetBleedSystolicOffset(): number {
    if (this.vesselTearSeverity <= 2) {
      return 0;
    }
    const bleedRatio = clamp(
      this.vesselTearSeverity / TARGET_VESSEL_TEAR_SEVERITY,
      0,
      1.1,
    );
    const cascadeAttenuation = this.coagulationCascadeBoosted ? 0.35 : 1.0;
    // Active bleeding mildly drops systolic BP (-8 to -14 mmHg at peak tear)
    return -11.5 * bleedRatio * cascadeAttenuation;
  }

  private getTargetBleedBpmOffset(): number {
    if (this.vesselTearSeverity <= 2) {
      return 0;
    }
    const bleedRatio = clamp(
      this.vesselTearSeverity / TARGET_VESSEL_TEAR_SEVERITY,
      0,
      1.1,
    );
    const cascadeAttenuation = this.coagulationCascadeBoosted ? 0.35 : 1.0;
    // Compensatory tachycardia during blood loss (+12 to +18 BPM at peak tear)
    return 15.0 * bleedRatio * cascadeAttenuation;
  }

  private getTargetHormonalBpmOffset(): number {
    if (this.endocrineRestoring) {
      return 0;
    }
    const adrRatio = clamp(
      (this.adrenalineLevel - BASELINE_ADRENALINE_LEVEL) /
        (TARGET_ADRENALINE_SURGE - BASELINE_ADRENALINE_LEVEL),
      0,
      1.1,
    );
    // Adrenaline surge boosts BPM by +30 to +42 at peak (92)
    const adrenalineBpm = adrRatio > 0.02 ? adrRatio * 36.0 : 0;

    // Hyperthyroid (>50) raises BPM by +16 to +22 at peak (88); hypothyroid mildly slows BPM
    let thyroidBpm = 0;
    if (this.thyroidLevel > BASELINE_THYROID_LEVEL + 1) {
      const hyperRatio = clamp(
        (this.thyroidLevel - BASELINE_THYROID_LEVEL) /
          (TARGET_HYPERTHYROID_LEVEL - BASELINE_THYROID_LEVEL),
        0,
        1.1,
      );
      thyroidBpm = hyperRatio * 19.0;
    } else if (this.thyroidLevel < BASELINE_THYROID_LEVEL - 1) {
      const hypoRatio = clamp(
        (BASELINE_THYROID_LEVEL - this.thyroidLevel) / BASELINE_THYROID_LEVEL,
        0,
        1,
      );
      thyroidBpm = -hypoRatio * 10.0;
    }

    return adrenalineBpm + thyroidBpm;
  }

  private getTargetHormonalSystolicOffset(): number {
    if (this.endocrineRestoring) {
      return 0;
    }
    const adrRatio = clamp(
      (this.adrenalineLevel - BASELINE_ADRENALINE_LEVEL) /
        (TARGET_ADRENALINE_SURGE - BASELINE_ADRENALINE_LEVEL),
      0,
      1.1,
    );
    // Adrenaline surge boosts systolic BP by +18 to +25 mmHg at peak (92)
    return adrRatio > 0.02 ? adrRatio * 22.0 : 0;
  }

  private getTargetHormonalTempOffset(): number {
    if (this.endocrineRestoring) {
      return 0;
    }
    if (this.thyroidLevel > BASELINE_THYROID_LEVEL + 1) {
      const hyperRatio = clamp(
        (this.thyroidLevel - BASELINE_THYROID_LEVEL) /
          (TARGET_HYPERTHYROID_LEVEL - BASELINE_THYROID_LEVEL),
        0,
        1.1,
      );
      // Hyperthyroidism elevates basal metabolic temp by +0.6 to +0.9 °C at peak (88)
      return hyperRatio * 0.75;
    }
    if (this.thyroidLevel < BASELINE_THYROID_LEVEL - 1) {
      const hypoRatio = clamp(
        (BASELINE_THYROID_LEVEL - this.thyroidLevel) / BASELINE_THYROID_LEVEL,
        0,
        1,
      );
      return -hypoRatio * 0.45;
    }
    return 0;
  }

  private getTargetHormonalRrOffset(): number {
    if (this.endocrineRestoring) {
      return 0;
    }
    const adrRatio = clamp(
      (this.adrenalineLevel - BASELINE_ADRENALINE_LEVEL) /
        (TARGET_ADRENALINE_SURGE - BASELINE_ADRENALINE_LEVEL),
      0,
      1.1,
    );
    // Adrenaline surge boosts respiratoryRate by +8 to +12 at peak (92)
    const adrenalineRr = adrRatio > 0.02 ? adrRatio * 10.0 : 0;

    let thyroidRr = 0;
    if (this.thyroidLevel > BASELINE_THYROID_LEVEL + 1) {
      const hyperRatio = clamp(
        (this.thyroidLevel - BASELINE_THYROID_LEVEL) /
          (TARGET_HYPERTHYROID_LEVEL - BASELINE_THYROID_LEVEL),
        0,
        1.1,
      );
      // Hyperthyroidism boosts respiratoryRate by +4 to +6 at peak (88)
      thyroidRr = hyperRatio * 5.0;
    } else if (this.thyroidLevel < BASELINE_THYROID_LEVEL - 1) {
      const hypoRatio = clamp(
        (BASELINE_THYROID_LEVEL - this.thyroidLevel) / BASELINE_THYROID_LEVEL,
        0,
        1,
      );
      thyroidRr = -hypoRatio * 2.5;
    }

    return adrenalineRr + thyroidRr;
  }

  private getTargetSexHormoneBpmOffset(): number {
    if (this.endocrineRestoring || this.sex !== 'female') {
      return 0;
    }
    // Female low estrogen/progesterone mildly elevates vascular stress (+6 to +10 BPM)
    if (this.sexHormoneImbalanceActive || this.estrogenLevel < 45) {
      const deficitRatio = clamp(
        (45 - this.estrogenLevel) / (45 - FEMALE_DEFICIT_ESTROGEN),
        0,
        1.1,
      );
      return 6.0 + deficitRatio * 2.5;
    }
    return 0;
  }

  private getTargetSexHormoneTempOffset(): number {
    if (
      this.endocrineRestoring ||
      this.sex !== 'female' ||
      this.sexHormoneImbalanceActive ||
      !this.femaleCycleActive
    ) {
      return 0;
    }
    // Follicular baseline (~36.7 °C) -> Luteal progesterone peak (+0.35 °C rise to ~37.1 °C)
    if (this.femaleCyclePhase === 'luteal') {
      const progRatio = clamp((this.progesteroneLevel - 18) / 70, 0, 1);
      return -0.15 + 0.35 * progRatio;
    }
    if (this.femaleCyclePhase === 'ovulatory') {
      return -0.05;
    }
    return -0.15;
  }

  private getTargetRhythmBpmOffset(): number {
    if (this.rhythmTestMode === 'normal') {
      return 0;
    }
    const targetBpm = RHYTHM_MODE_TARGET_BPM[this.rhythmTestMode];
    const basePlusStress =
      this.targetBaseline.bpm +
      this.fractureStressBpm +
      this.getTargetMuscleBpmOffset() +
      this.getTargetHypoxiaBpmOffset() +
      this.getTargetVascularBpmOffset() +
      this.getTargetRespiratoryBpmOffset() +
      this.getTargetNeuralBpmOffset() +
      this.getTargetRenalBpmOffset() +
      this.getTargetMetabolicBpmOffset() +
      this.getTargetImmuneBpmOffset() +
      this.getTargetBleedBpmOffset() +
      this.getTargetHormonalBpmOffset() +
      this.getTargetSexHormoneBpmOffset();
    return targetBpm - basePlusStress;
  }

  private getTargetMuscleBpmOffset(): number {
    const lacticNorm = clamp((this.lacticAcid - DEFAULT_LACTIC_ACID) / 80, 0, 1);
    if (this.muscleExertion === 'exercise') {
      return 38 + lacticNorm * 10;
    }
    if (this.muscleExertion === 'fatigue') {
      return 12 + lacticNorm * 18;
    }
    return lacticNorm * 10;
  }

  private getTargetMuscleTempOffset(): number {
    const lacticNorm = clamp((this.lacticAcid - DEFAULT_LACTIC_ACID) / 80, 0, 1);
    if (this.muscleExertion === 'exercise') {
      return 0.36 + lacticNorm * 0.24;
    }
    if (this.muscleExertion === 'fatigue') {
      return 0.18 + lacticNorm * 0.26;
    }
    return lacticNorm * 0.16;
  }

  private getTargetMusclePhOffset(): number {
    const acidLoad = clamp((this.lacticAcid - 15) / 70, 0, 1);
    return -0.08 * acidLoad;
  }

  private getTargetRespiratoryRate(): number {
    const baseRR = this.currentBaseline.respiratoryRate;
    const lacticNorm = clamp((this.lacticAcid - DEFAULT_LACTIC_ACID) / 80, 0, 1);
    let exerciseBump = 0;
    if (this.muscleExertion === 'exercise') {
      exerciseBump = 9.5 + lacticNorm * 4.5;
    } else if (this.muscleExertion === 'fatigue') {
      exerciseBump = 4.5 + lacticNorm * 6.0;
    } else {
      exerciseBump = lacticNorm * 3.5;
    }

    // Phase 29: Smoke exposure elevates RR to ~22/min (+6.5 above baseline 15-16);
    // Asthma attack raises RR to ~28/min (+12.5 above baseline 15-16)
    let respiratoryPathologyBump = 0;
    if (!this.oxygenTherapyActive) {
      if (this.respiratoryCondition === 'asthma') {
        const bronchoRatio = clamp(
          this.bronchoconstriction / TARGET_ASTHMA_BRONCHOCONSTRICTION,
          0.6,
          1.15,
        );
        respiratoryPathologyBump = 12.5 * bronchoRatio;
      } else if (this.respiratoryCondition === 'smoke') {
        const smokeRatio = clamp(
          this.smokeExposure / TARGET_SMOKE_EXPOSURE,
          0.6,
          1.15,
        );
        respiratoryPathologyBump = 6.5 * smokeRatio;
      }
    }

    const hypoxiaBump = this.hypoxiaTestActive
      ? HYPOXIA_COMPENSATORY_RR_BUMP
      : respiratoryPathologyBump > 0
        ? 0
        : this.oxygen < 94
          ? clamp((94 - this.oxygen) * 0.45, 0, 6)
          : 0;

    // Domino Path B: When cardiacOutputIndex < 70 (from severe vesselObstruction/thrombosis or arrhythmia),
    // trigger compensatory tachypnea elevating respiratoryRate by +4 to +10 /min
    let perfusionTachypneaBump = 0;
    if (this.ecgRhythm !== 'arrest' && this.cardiacOutputIndex < 70) {
      const perfusionDeficit = clamp((70 - this.cardiacOutputIndex) / 40, 0, 1);
      perfusionTachypneaBump = 4 + perfusionDeficit * 6;
    }

    // Phase 33: Autonomic respiratory coupling (acute stress tachypnea vs brainstem ischemia irregular breathing)
    let neuralRespiratoryBump = 0;
    if (this.neuralCondition !== 'sedated') {
      if (this.neuralCondition === 'stress' || this.stressLevel > 35) {
        const stressRatio = clamp(
          (this.stressLevel - DEFAULT_STRESS_LEVEL) /
            (ACUTE_STRESS_TARGET_LEVEL - DEFAULT_STRESS_LEVEL),
          0,
          1.15,
        );
        neuralRespiratoryBump = 7.5 * stressRatio;
      } else if (this.neuralCondition === 'ischemia' || this.cerebralPerfusion < 65) {
        const ischemiaRatio = clamp((90 - this.cerebralPerfusion) / 58, 0.25, 1.1);
        neuralRespiratoryBump =
          (3.2 + 2.8 * Math.sin(this.elapsedTime * 2.1)) * ischemiaRatio;
      }
    }

    return clamp(
      baseRR +
        exerciseBump +
        respiratoryPathologyBump +
        hypoxiaBump +
        perfusionTachypneaBump +
        neuralRespiratoryBump +
        this.hormonalRrOffset +
        this.peakRrOffset,
      6,
      42,
    );
  }

  private updateRespiratoryCycle(safeDt: number): void {
    const targetRR = this.getTargetRespiratoryRate();
    const rrRate =
      this.oxygenTherapyActive || this.neuralCondition === 'sedated'
        ? BRONCHODILATOR_RECOVERY_SMOOTHING_RATE
        : RESPIRATORY_RATE_SMOOTHING;
    const rrBlend = 1 - Math.exp(-rrRate * safeDt);
    this.respiratoryRate = roundTo(
      clamp(this.respiratoryRate + (targetRR - this.respiratoryRate) * rrBlend, 0, 45),
      1,
    );

    const cyclesPerSec = this.respiratoryRate / 60;
    this.breathPhase = (this.breathPhase + cyclesPerSec * safeDt) % 1;

    // Smooth sinusoidal inhale (0 -> 0.5: 0 to 1) & exhale (0.5 -> 1.0: 1 to 0),
    // reducing lungExpansion depth proportionally when bronchoconstriction is high
    // and deepening efficient tidal expansion slightly during Peak Health
    const rawExpansionWave = 0.5 - 0.5 * Math.cos(this.breathPhase * Math.PI * 2);
    const restrictionFactor =
      1 - clamp(this.bronchoconstriction / 100, 0, 1) * 0.58;
    const capacityDepthBoost =
      this.bronchoconstriction < 10
        ? 1 + clamp(this.lungCapacityBonus / 100, 0, 0.25) * 0.4
        : 1;
    const targetExpansion = clamp(
      rawExpansionWave * restrictionFactor * capacityDepthBoost,
      0,
      1,
    );
    const expansionBlend = 1 - Math.exp(-16 * safeDt);
    this.lungExpansion = roundTo(
      clamp(
        this.lungExpansion + (targetExpansion - this.lungExpansion) * expansionBlend,
        0,
        1,
      ),
      3,
    );
    this.breathStage = this.breathPhase < 0.5 ? 'inhale' : 'exhale';
  }

  private updateCardiopulmonaryCouplingMetrics(): void {
    this.lungEfficiency = computeDerivedLungEfficiency(
      this.smokeExposure,
      this.bronchoconstriction,
      this.oxygenTherapyActive,
    );
    this.cardiacOutputIndex = computeDerivedCardiacOutputIndex(
      this.vesselObstruction,
      this.clotSeverity,
      this.ecgRhythm,
      this.status,
      this.bpm,
    );

    if (
      (this.oxygen < 80 ||
        this.neuralCondition === 'ischemia' ||
        this.cerebralPerfusion < 65 ||
        (!this.kidneyStoneTreatmentActive && this.kidneyStoneSeverity > 60) ||
        (!this.coagulationCascadeBoosted && this.vesselTearSeverity > 55)) &&
      this.status !== 'arrest' &&
      this.ecgRhythm !== 'arrest'
    ) {
      this.status = 'critical';
    }

    const nextAlerts: DominoAlert[] = [];

    if (this.ecgRhythm === 'arrest' || this.status === 'arrest') {
      nextAlerts.push({
        id: 'cardiac-arrest-collapse',
        source: 'circulatory',
        target: 'respiratory',
        messageFa: 'ایست قلبی ← توقف خون‌رسانی ریوی و افت سریع اکسیژن',
        messageEn: 'Cardiac Arrest → Halted pulmonary perfusion & rapid SpO₂ drop',
        severity: 'critical',
      });
    } else {
      // Phase 33: Cerebral Ischemia Autonomic Brainstem Signaling Domino Alert
      if (
        this.neuralCondition === 'ischemia' ||
        (this.neuralCondition !== 'sedated' && this.cerebralPerfusion < 65)
      ) {
        nextAlerts.push({
          id: 'cerebral-ischemia-autonomic',
          source: 'nervous',
          target: 'circulatory',
          messageFa:
            'ایسکمی مغزی ← افت خون‌رسانی مغز ← اختلال سیگنال‌دهی به قلب و تنفس',
          messageEn:
            'Cerebral Ischemia → Brain perfusion drop → Disrupted cardiorespiratory signaling',
          severity: 'critical',
        });
      }

      // Domino Path A (Lungs -> Heart & Blood)
      if (
        !this.oxygenTherapyActive &&
        this.lungEfficiency < 75 &&
        this.oxygen < 94
      ) {
        nextAlerts.push({
          id: 'lung-to-heart-hypoxia',
          source: 'respiratory',
          target: 'circulatory',
          messageFa:
            'افت عملکرد ریه ← افت اکسیژن خون ← افزایش جبرانی ضربان قلب',
          messageEn:
            'Impaired lung function → Arterial hypoxia → Compensatory tachycardia',
          severity: this.oxygen < 80 ? 'critical' : 'warning',
        });
      }

      // Domino Path B (Heart & Vessels -> Lungs)
      if (
        this.cardiacOutputIndex < 70 &&
        (!this.stentDeployed || this.ecgRhythm === 'arrhythmia')
      ) {
        nextAlerts.push({
          id: 'heart-to-lung-perfusion',
          source: 'circulatory',
          target: 'respiratory',
          messageFa:
            'اختلال گردش خون ← افت خون‌رسانی ریوی ← افزایش جبرانی نرخ تنفس',
          messageEn:
            'Reduced cardiac output → Impaired pulmonary perfusion → Compensatory tachypnea',
          severity: this.cardiacOutputIndex < 45 ? 'critical' : 'warning',
        });
      }

      // Phase 40: Combined Metabolic Overload Domino Alert (active when >= 2 metabolic stressors overlap, auto-clears once metabolicStress < 25)
      const activeMetabolicStressors =
        (this.bloodGlucose > 160 ? 1 : 0) +
        (this.liverDetoxLoad > 55 ? 1 : 0) +
        (this.bloodViscosity > 50 || this.hydrationLevel < 55 ? 1 : 0);

      if (activeMetabolicStressors >= 2) {
        this.metabolicDominoAlertActive = true;
      } else if (this.metabolicStress < 25) {
        this.metabolicDominoAlertActive = false;
      }

      if (this.metabolicDominoAlertActive) {
        nextAlerts.push({
          id: 'metabolic-cardiovascular-overload',
          source: 'digestive',
          target: 'circulatory',
          messageFa:
            'فشار متابولیک (قند/سموم/غلظت خون) ← افزایش مقاومت عروق ← بالا رفتن فشار خون و بار قلب',
          messageEn:
            'Metabolic Overload (Glucose/Toxins/Viscosity) → Higher Vascular Resistance → Elevated BP & Cardiac Load',
          severity: this.metabolicStress >= 65 ? 'critical' : 'warning',
        });
      }

      // Phase 39: Kidney Stone & Dehydration -> Ureter Obstruction & Low GFR -> High Blood Viscosity & Cardiac Strain
      if (
        !this.kidneyStoneTreatmentActive &&
        (this.kidneyStoneSeverity > 15 || this.targetKidneyStoneSeverity > 15)
      ) {
        nextAlerts.push({
          id: 'kidney-stone-renal-cardiovascular',
          source: 'urinary',
          target: 'circulatory',
          messageFa:
            'سنگ کلیه و کم‌آبی ← انسداد حالب و افت فیلتراسیون ← افزایش غلظت خون و فشار بر قلب',
          messageEn:
            'Kidney Stone & Dehydration → Ureter Obstruction & Low GFR → High Blood Viscosity & Cardiac Strain',
          severity: this.kidneyStoneSeverity > 60 ? 'critical' : 'warning',
        });
      } else if (
        !this.kidneyStoneTreatmentActive &&
        (this.dehydrationStressActive || this.hydrationLevel < 55)
      ) {
        // Phase 37: Dehydration -> Renal Filtration Drop -> Blood Volume & Heart Rate Domino Alert
        nextAlerts.push({
          id: 'dehydration-renal-cardiovascular',
          source: 'urinary',
          target: 'circulatory',
          messageFa:
            'کم‌آبی بدن ← افت فیلتراسیون کلیه ← کاهش حجم خون و افزایش ضربان قلب',
          messageEn:
            'Dehydration → Drop in Renal Filtration → Lower Blood Volume & Elevated Heart Rate',
          severity: 'warning',
        });
      }
      // Phase 41 & 43: Pathogen-specific & systemic immune domino alerts
      if (!this.immuneClearingActive) {
        if (
          this.pathogenType === 'bacteria' &&
          (this.pathogenCount > 0 || this.infectionLevel > 25)
        ) {
          nextAlerts.push({
            id: 'immune-bacterial-invasion',
            source: 'immune',
            target: 'circulatory',
            messageFa:
              'تهاجم باکتری ← تکثیر پاتوژن و بسیج نوتروفیل/ماکروفاژ ← فاگوسیتوز فعال و واکنش تب',
            messageEn:
              'Bacterial Invasion → Pathogen Replication & Neutrophil/Macrophage Chase → Active Phagocytosis & Fever',
            severity: this.infectionLevel > 85 ? 'critical' : 'warning',
          });
        } else if (
          this.pathogenType === 'virus' &&
          (this.pathogenCount > 0 || this.infectionLevel > 25)
        ) {
          nextAlerts.push({
            id: 'immune-viral-invasion',
            source: 'immune',
            target: 'circulatory',
            messageFa:
              'تهاجم ویروس ← فعال‌سازی لنفوسیت‌های T و آنتی‌بادی ← تب بالا و افزایش ضربان قلب',
            messageEn:
              'Viral Invasion → T-Cell & Antibody Mobilization → High Fever & Elevated Heart Rate',
            severity:
              this.infectionLevel > 80 || this.temp >= 39.2
                ? 'critical'
                : 'warning',
          });
        } else if (this.infectionLevel > 25 || this.targetInfectionLevel > 25) {
          nextAlerts.push({
            id: 'immune-infection-fever',
            source: 'immune',
            target: 'circulatory',
            messageFa:
              'عفونت فعال ← تورم گره‌های لنفاوی و بسیج ایمنی ← بروز تب و افزایش ضربان قلب',
            messageEn:
              'Active Infection → Swollen Lymph Nodes & Immune Mobilization → Fever & Elevated Heart Rate',
            severity: this.infectionLevel > 85 ? 'critical' : 'warning',
          });
        }
      }
      // Phase 44: Vessel Wall Tear, Bleeding & Coagulation Cascade Domino Alert
      if (!this.coagulationCascadeBoosted && this.vesselTearSeverity > 10) {
        nextAlerts.push({
          id: 'vessel-tear-coagulation',
          source: 'circulatory',
          target: 'circulatory',
          messageFa:
            'پارگی دیواره رگ ← خونریزی فعال و افت فشار ← فراخوانی پلاکت‌ها و شروع آبشار انعقادی',
          messageEn:
            'Vessel Wall Tear → Active Bleeding & BP Drop → Platelet Recruitment & Coagulation Cascade',
          severity: this.vesselTearSeverity > 55 ? 'critical' : 'warning',
        });
      }

      // Phase 46: Hormonal Engine Domino Alerts (Adrenaline Surge, Insulin Uptake, Hyperthyroidism)
      if (!this.endocrineRestoring) {
        if (this.adrenalineLevel > 45) {
          nextAlerts.push({
            id: 'endocrine-adrenaline-surge',
            source: 'endocrine',
            target: 'circulatory',
            messageFa:
              'ترشح ناگهانی آدرنالین (جنگ یا گریز) ← جهش فوری ضربان قلب، تنفس سریع و آزادسازی قند خون',
            messageEn:
              'Adrenaline Surge (Fight-or-Flight) → Instant Heart Rate & Breathing Spike + Blood Glucose Mobilization',
            severity: 'warning',
          });
        }
        if (this.thyroidLevel > 72) {
          nextAlerts.push({
            id: 'endocrine-hyperthyroid-metabolism',
            source: 'endocrine',
            target: 'circulatory',
            messageFa:
              'پرکاری تیروئید (افزایش T3/T4) ← شتاب متابولیسم پایه ← افزایش دمای بدن و ضربان قلب',
            messageEn:
              'Hyperthyroidism (High T3/T4) → Accelerated Basal Metabolism → Elevated Body Temp & Heart Rate',
            severity: 'warning',
          });
        }
        if (this.insulinDominoAlertTimer > 0) {
          nextAlerts.push({
            id: 'endocrine-insulin-uptake',
            source: 'endocrine',
            target: 'digestive',
            messageFa:
              'تزریق انسولین ← جذب سریع گلوکز توسط سلول‌ها ← افت قند خون و افزایش انرژی سلولی',
            messageEn:
              'Insulin Dose → Rapid Cellular Glucose Uptake → Lower Blood Sugar & Higher Cellular Energy',
            severity: 'warning',
          });
        }

        // Phase 47: Sex-Hormone Imbalance & Female Hormonal Cycle Domino Alerts
        if (this.sexHormoneImbalanceActive) {
          if (this.sex === 'male') {
            nextAlerts.push({
              id: 'endocrine-low-testosterone',
              source: 'endocrine',
              target: 'endocrine',
              messageFa:
                'افت تستوسترون ← کاهش انرژی سلولی و افت تدریجی توده عضلانی و تراکم استخوان',
              messageEn:
                'Low Testosterone → Lower Cellular Energy & Gradual Drop in Muscle Tone & Bone Density',
              severity: 'warning',
            });
          } else {
            nextAlerts.push({
              id: 'endocrine-low-estrogen-progesterone',
              source: 'endocrine',
              target: 'circulatory',
              messageFa:
                'افت استروژن و پروژسترون ← کاهش محافظت تراکم استخوان و افزایش حساسیت عروقی',
              messageEn:
                'Low Estrogen & Progesterone → Reduced Bone Density Protection & Mild Vascular Stress',
              severity: 'warning',
            });
          }
        } else if (this.sex === 'female' && this.femaleCycleAlertTimer > 0) {
          if (this.femaleCyclePhase === 'ovulatory') {
            nextAlerts.push({
              id: 'endocrine-female-ovulatory',
              source: 'endocrine',
              target: 'circulatory',
              messageFa:
                'فاز تخمک‌گذاری ← اوج استروژن و جهش هیپوفیزی LH ← افزایش انرژی سلولی و کشسانی عروق',
              messageEn:
                'Ovulatory Phase → Estrogen Peak & Pituitary LH Surge → Higher Cellular Energy & Vascular Tone',
              severity: 'warning',
            });
          } else if (this.femaleCyclePhase === 'luteal') {
            nextAlerts.push({
              id: 'endocrine-female-luteal',
              source: 'endocrine',
              target: 'endocrine',
              messageFa:
                'فاز لوتئال ← اوج پروژسترون ← پایداری متابولیسم بافتی و افزایش دمای پایه (+۰٫۳۵°C تا ~۳۷٫۱°C)',
              messageEn:
                'Luteal Phase → Progesterone Peak → Stabilized Tissue Metabolism & Basal Temp Rise (+0.35 °C to ~37.1 °C)',
              severity: 'warning',
            });
          } else {
            nextAlerts.push({
              id: 'endocrine-female-follicular',
              source: 'endocrine',
              target: 'endocrine',
              messageFa:
                'فاز فولیکولار ← افزایش تدریجی استروژن، پروژسترون پایین و دمای پایه متعادل (~۳۶٫۷°C)',
              messageEn:
                'Follicular Phase → Rising Estrogen, Low Progesterone & Balanced Basal Temp (~36.7 °C)',
              severity: 'warning',
            });
          }
        }
      }
    }

    // Phase 50: Refresh cached 11-system domino matrix (throttled during 60fps ticks, immediate on direct actions)
    this.refreshDominoMatrixCache(!this.isTickingDominoUpdate);

    let declinedSystemCount = 0;
    for (let i = 0; i < this.cachedHealthMatrix.length; i += 1) {
      if (this.cachedHealthMatrix[i].health < 65) {
        declinedSystemCount += 1;
      }
    }
    if (declinedSystemCount >= 3) {
      nextAlerts.unshift({
        id: 'multi-system-domino-cascade',
        source: 'circulatory',
        target: 'nervous',
        messageFa:
          'واکنش زنجیره‌ای چنددستگاهی فعال شد ← افت هم‌زمان عملکرد چند اندام حیاتی',
        messageEn:
          'Multi-System Domino Cascade Active → Simultaneous Decline Across Vital Organs',
        severity: 'critical',
      });
    }

    if (this.resuscitationAlertTimer > 0 && !this.isDeceased) {
      nextAlerts.unshift({
        id: 'cpr-resuscitation-success',
        source: 'circulatory',
        target: 'nervous',
        messageFa:
          'احیای قلبی-ریوی (CPR) موفق ← بازگشت ریتم سینوسی و خون‌رسانی به اندام‌های حیاتی',
        messageEn:
          'Resuscitation (CPR) Successful → Sinus Rhythm & Vital Organ Perfusion Restored',
        severity: 'warning',
      });
    }

    if (this.peakHealthAlertTimer > 0 && this.isPeakHealth && !this.isDeceased) {
      nextAlerts.unshift({
        id: 'peak-health-achieved',
        source: 'circulatory',
        target: 'immune',
        messageFa:
          'وضعیت اوج سلامت فعال شد ← ضربان استراحت ورزشکاری، ظرفیت ریوی بالا و سپر ایمنی قوی',
        messageEn:
          'Peak Health State Achieved → Athletic Resting HR, High Lung Capacity & Strong Immune Shield',
        severity: 'warning',
      });
    }

    this.dominoAlerts = nextAlerts;
  }

  private lockFlatlineVitals(): void {
    this.vitalityScore = 0;
    this.ecgRhythm = 'arrest';
    this.status = 'arrest';
    this.bpm = 0;
    this.respiratoryRate = 0;
    this.systolic = 0;
    this.diastolic = 0;
    this.cardiacOutputIndex = 0;
    this.pulse = 0;
    this.atrialContraction = 0;
    this.ventricularContraction = 0;
    this.avValvesOpen = 1;
    this.semilunarValvesOpen = 0;
    this.cardiacStage = 'diastole';
    this.heartSoundCue = null;
    this.lungExpansion = 0;
    this.breathStage = 'exhale';
    this.digestiveActivity = 0;
  }

  private updateLethalCascade(safeDt: number): void {
    if (this.isDeceased) {
      this.lockFlatlineVitals();
      return;
    }

    const healthMatrix = this.getSystemHealthMatrix();
    let criticalSystemCount = 0;
    for (let i = 0; i < healthMatrix.length; i += 1) {
      if (healthMatrix[i].health < 45) {
        criticalSystemCount += 1;
      }
    }

    const isCardiacArrest = this.ecgRhythm === 'arrest';
    const isBrainDeathThreat =
      (this.neuralCondition === 'ischemia' || this.cerebralPerfusion < 45) &&
      this.oxygen < 68;
    const isHemorrhagicShock =
      (this.vesselTearSeverity > 65 && !this.coagulationCascadeBoosted) ||
      this.systolic < 70;
    const isHypoxicFailure = this.oxygen < 60;
    const isMultiOrganCollapse = criticalSystemCount >= 4;

    let drainRate = 0;
    let primaryCauseCode: DeathCauseCode | null = null;

    if (isCardiacArrest) {
      drainRate = Math.max(drainRate, 7.5);
      primaryCauseCode = 'cardiac_arrest';
    }
    if (isBrainDeathThreat) {
      drainRate = Math.max(drainRate, 7.3);
      if (!primaryCauseCode) {
        primaryCauseCode = 'brain_death';
      }
    }
    if (isHemorrhagicShock) {
      drainRate = Math.max(drainRate, 7.2);
      if (!primaryCauseCode) {
        primaryCauseCode = 'hemorrhagic_shock';
      }
    }
    if (isHypoxicFailure) {
      drainRate = Math.max(drainRate, 7.2);
      if (!primaryCauseCode) {
        primaryCauseCode = 'hypoxic_failure';
      }
    }
    if (isMultiOrganCollapse) {
      drainRate = Math.max(drainRate, 6.8);
      if (!primaryCauseCode) {
        primaryCauseCode = 'multi_organ_failure';
      }
    }

    if (drainRate > 0) {
      this.vitalityScore = roundTo(
        clamp(this.vitalityScore - drainRate * safeDt, 0, 100),
        2,
      );

      if (this.vitalityScore <= 0) {
        const resolvedCode: DeathCauseCode =
          primaryCauseCode ?? 'multi_organ_failure';
        this.isDeceased = true;
        this.resuscitationAlertTimer = 0;
        this.lockFlatlineVitals();

        // Force fresh matrix evaluation at time of biological death
        this.refreshDominoMatrixCache(true);
        const failedSystems: SystemId[] = this.getSystemHealthMatrix()
          .filter((entry) => entry.health < 50)
          .map((entry) => entry.systemId);

        const template = DEATH_CAUSE_REPORTS[resolvedCode];
        this.deathCause = {
          code: resolvedCode,
          titleFa: template.titleFa,
          titleEn: template.titleEn,
          reportFa: template.reportFa,
          reportEn: template.reportEn,
          failedSystems,
        };

        this.updateCardiopulmonaryCouplingMetrics();
      }
    } else if (this.vitalityScore < 100) {
      const nextVitality = Math.min(
        100,
        this.vitalityScore + VITALITY_RECOVERY_RATE * safeDt,
      );
      this.vitalityScore = nextVitality >= 99.95 ? 100 : roundTo(nextVitality, 2);
    }
  }

  private refreshDominoMatrixCache(force: boolean): void {
    if (
      !force &&
      this.lastDominoMatrixRefreshTime >= 0 &&
      Math.abs(this.elapsedTime - this.lastDominoMatrixRefreshTime) <
        DOMINO_MATRIX_REFRESH_INTERVAL_SEC
    ) {
      return;
    }

    this.lastDominoMatrixRefreshTime = this.elapsedTime;

    const nextMatrix = computeSystemHealthMatrix(this);
    let matrixChanged = nextMatrix.length !== this.cachedHealthMatrix.length;
    if (!matrixChanged) {
      for (let i = 0; i < nextMatrix.length; i += 1) {
        if (
          nextMatrix[i].health !== this.cachedHealthMatrix[i].health ||
          nextMatrix[i].status !== this.cachedHealthMatrix[i].status
        ) {
          matrixChanged = true;
          break;
        }
      }
    }
    if (matrixChanged) {
      this.cachedHealthMatrix = nextMatrix;
    }

    const nextLinks = computeActiveDominoLinks(this);
    const normalizedLinks =
      nextLinks.length > 0 ? nextLinks : EMPTY_DOMINO_LINKS;
    let linksChanged =
      normalizedLinks.length !== this.cachedDominoLinks.length;
    if (!linksChanged) {
      for (let i = 0; i < normalizedLinks.length; i += 1) {
        if (
          normalizedLinks[i].id !== this.cachedDominoLinks[i].id ||
          normalizedLinks[i].severity !== this.cachedDominoLinks[i].severity
        ) {
          linksChanged = true;
          break;
        }
      }
    }
    if (linksChanged) {
      this.cachedDominoLinks = normalizedLinks;
    }
  }

  private buildSnapshot(): PhysiologySnapshot {
    const targetBpm =
      this.ecgRhythm === 'arrest'
        ? 0
        : this.ecgRhythm === 'arrhythmia'
          ? 126
          : roundTo(
              this.targetBaseline.bpm +
                this.getTargetMuscleBpmOffset() +
                this.getTargetHypoxiaBpmOffset() +
                this.getTargetVascularBpmOffset() +
                this.getTargetRespiratoryBpmOffset() +
                this.getTargetNeuralBpmOffset() +
                this.getTargetRenalBpmOffset() +
                this.getTargetMetabolicBpmOffset() +
                this.getTargetImmuneBpmOffset() +
                this.getTargetBleedBpmOffset() +
                this.getTargetHormonalBpmOffset() +
                this.getTargetSexHormoneBpmOffset() +
                this.peakBpmOffset +
                this.getTargetRhythmBpmOffset(),
              1,
            );

    return {
      sex: this.sex,
      bpm: this.bpm,
      oxygen: this.oxygen,
      systolic: this.systolic,
      diastolic: this.diastolic,
      temp: this.temp,
      pH: this.pH,
      hydration: this.hydration,
      bloodVolumeLiters: this.bloodVolumeLiters,
      targetBpm,
      status: this.status,
      pulse: this.pulse,
      elapsedTime: roundTo(this.elapsedTime, 1),
      skinCondition: this.skinCondition,
      woundSeverity: roundTo(this.woundSeverity, 1),
      isHealingBoosted: this.isHealingBoosted,
      boneDensity: roundTo(this.boneDensity, 1),
      boneCondition: this.boneCondition,
      fractureSeverity: roundTo(this.fractureSeverity, 1),
      isBoneHealingBoosted: this.isBoneHealingBoosted,
      muscleExertion: this.muscleExertion,
      lacticAcid: roundTo(this.lacticAcid, 1),
      muscleEnergy: roundTo(this.muscleEnergy, 1),
      cardiacPhase: roundTo(this.cardiacPhase, 3),
      atrialContraction: this.atrialContraction,
      ventricularContraction: this.ventricularContraction,
      avValvesOpen: this.avValvesOpen,
      semilunarValvesOpen: this.semilunarValvesOpen,
      cardiacStage: this.cardiacStage,
      heartSoundCue: this.heartSoundCue,
      rhythmTestMode: this.rhythmTestMode,
      ecgRhythm: this.ecgRhythm,
      hypoxiaTestActive: this.hypoxiaTestActive,
      plaqueLevel: roundTo(this.plaqueLevel, 1),
      clotSeverity: roundTo(this.clotSeverity, 1),
      stentDeployed: this.stentDeployed,
      vesselObstruction: this.vesselObstruction,
      respiratoryRate: this.respiratoryRate,
      breathPhase: roundTo(this.breathPhase, 3),
      lungExpansion: this.lungExpansion,
      breathStage: this.breathStage,
      respiratoryCondition: this.respiratoryCondition,
      smokeExposure: roundTo(this.smokeExposure, 1),
      bronchoconstriction: roundTo(this.bronchoconstriction, 1),
      oxygenTherapyActive: this.oxygenTherapyActive,
      lungEfficiency: this.lungEfficiency,
      cardiacOutputIndex: this.cardiacOutputIndex,
      dominoAlerts: this.dominoAlerts,
      neuralCondition: this.neuralCondition,
      cerebralPerfusion: roundTo(this.cerebralPerfusion, 1),
      stressLevel: roundTo(this.stressLevel, 1),
      digestiveActivity: roundTo(this.digestiveActivity, 1),
      peristalsisPhase: roundTo(this.peristalsisPhase, 3),
      bloodGlucose: roundTo(this.bloodGlucose, 1),
      insulinLevel: roundTo(this.insulinLevel, 1),
      bileFlow: roundTo(this.bileFlow, 1),
      liverDetoxLoad: roundTo(this.liverDetoxLoad, 1),
      hydrationLevel: roundTo(this.hydrationLevel, 1),
      renalFiltrationRate: roundTo(this.renalFiltrationRate, 1),
      bladderFill: roundTo(this.bladderFill, 1),
      kidneyStoneSeverity: roundTo(this.kidneyStoneSeverity, 1),
      bloodViscosity: roundTo(this.bloodViscosity, 1),
      metabolicStress: roundTo(this.metabolicStress, 1),
      infectionLevel: roundTo(this.infectionLevel, 1),
      immuneActivation: roundTo(this.immuneActivation, 1),
      pathogenType: this.pathogenType,
      pathogenCount: roundTo(this.pathogenCount, 1),
      phagocytosedCount: this.phagocytosedCount,
      vesselTearSeverity: roundTo(this.vesselTearSeverity, 1),
      coagulationProgress: roundTo(this.coagulationProgress, 1),
      adrenalineLevel: roundTo(this.adrenalineLevel, 1),
      thyroidLevel: roundTo(this.thyroidLevel, 1),
      cellularEnergy: roundTo(this.cellularEnergy, 1),
      testosteroneLevel: roundTo(this.testosteroneLevel, 1),
      estrogenLevel: roundTo(this.estrogenLevel, 1),
      progesteroneLevel: roundTo(this.progesteroneLevel, 1),
      femaleCyclePhase: this.femaleCyclePhase,
      vitalityScore: roundTo(this.vitalityScore, 1),
      isDeceased: this.isDeceased,
      deathCause: this.deathCause,
      peakHealthScore: roundTo(this.peakHealthScore, 1),
      isPeakHealth: this.isPeakHealth,
      lungCapacityBonus: roundTo(this.lungCapacityBonus, 1),
      immuneResilience: roundTo(this.immuneResilience, 1),
    };
  }

  private emitChange(): void {
    this.listeners.forEach((listener) => listener());
  }
}

export const physiologyEngine = new PhysiologyEngine('male');

export function usePhysiology(): PhysiologySnapshot;
export function usePhysiology<T>(selector: (state: PhysiologySnapshot) => T): T;
export function usePhysiology<T>(
  selector?: (state: PhysiologySnapshot) => T,
): PhysiologySnapshot | T {
  return useSyncExternalStore(
    physiologyEngine.subscribe,
    () => (selector ? selector(physiologyEngine.getSnapshot()) : physiologyEngine.getSnapshot()),
    () => (selector ? selector(physiologyEngine.getSnapshot()) : physiologyEngine.getSnapshot()),
  );
}
