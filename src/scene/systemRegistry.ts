import * as THREE from 'three';
import {
  type ActiveLayersMap,
  type AnatomySex,
  type BiologicalSystemId,
  type GraphicsQuality,
  gameStore,
} from '../core/gameStore';
import { getAnatomyById } from '../data/anatomyDB';
import {
  buildIntegumentaryMacro,
  updateIntegumentaryMacro,
} from './systems/integumentaryMacro';
import {
  buildIntegumentaryMicro,
  updateIntegumentaryMicro,
} from './systems/integumentaryMicro';
import {
  buildSkeletalAxial,
  updateSkeletalAxial,
} from './systems/skeletalAxial';
import {
  buildSkeletalAppendicular,
  updateSkeletalAppendicular,
} from './systems/skeletalAppendicular';
import {
  buildMuscularMacro,
  updateMuscularMacro,
} from './systems/muscularMacro';
import {
  buildCirculatoryMacro,
  updateCirculatoryMacro,
} from './systems/circulatoryMacro';
import { buildHeartMeso, updateHeartMeso } from './systems/heartMeso';
import {
  buildCirculatoryMicro,
  updateCirculatoryMicro,
} from './systems/circulatoryMicro';
import {
  buildRespiratoryMacro,
  updateRespiratoryMacro,
} from './systems/respiratoryMacro';
import {
  buildRespiratoryMicro,
  updateRespiratoryMicro,
} from './systems/respiratoryMicro';
import {
  buildNervousMacro,
  updateNervousMacro,
} from './systems/nervousMacro';
import {
  buildNervousMicro,
  updateNervousMicro,
} from './systems/nervousMicro';
import {
  buildDigestiveMacro,
  updateDigestiveMacro,
} from './systems/digestiveMacro';
import {
  buildDigestiveMicro,
  updateDigestiveMicro,
} from './systems/digestiveMicro';
import {
  buildUrinaryMacro,
  updateUrinaryMacro,
} from './systems/urinaryMacro';
import {
  buildUrinaryMicro,
  updateUrinaryMicro,
} from './systems/urinaryMicro';
import {
  buildLymphaticMacro,
  updateLymphaticMacro,
} from './systems/lymphaticMacro';
import {
  buildImmuneMicro,
  updateImmuneMicro,
} from './systems/immuneMicro';
import {
  buildEndocrineMacro,
  updateEndocrineMacro,
} from './systems/endocrineMacro';
import {
  buildReproductiveMacro,
  updateReproductiveMacro,
} from './systems/reproductiveMacro';
import { buildBoneMicro, updateBoneMicro } from './systems/boneMicro';
import { buildMuscleMicro, updateMuscleMicro } from './systems/muscleMicro';
import { buildLymphMicro, updateLymphMicro } from './systems/lymphMicro';
import { buildLiverMicro, updateLiverMicro } from './systems/liverMicro';
import {
  buildEndocrineMicro,
  updateEndocrineMicro,
} from './systems/endocrineMicro';
import {
  buildReproductiveMicro,
  updateReproductiveMicro,
} from './systems/reproductiveMicro';

export type SystemId = BiologicalSystemId;
export type QualityLevel = GraphicsQuality;
export type MicroSceneMode =
  | 'circulatory'
  | 'respiratory'
  | 'nervous'
  | 'skin'
  | 'skeletal'
  | 'muscle'
  | 'lymph'
  | 'liver'
  | 'endocrine'
  | 'reproductive';

export interface SceneModuleDefinition {
  id: string;
  systemId: SystemId;
  scale: 'macro' | 'meso' | 'micro';
  /** Whether switching biological sex requires disposing and rebuilding this module (defaults to true). */
  dependsOnSex?: boolean;
  /** Persian label for automatic registration in MicroViewSwitcher */
  microTabLabelFa?: string;
  /** English label for automatic registration in MicroViewSwitcher */
  microTabLabelEn?: string;
  /** Default anatomy ID selected when tapping this Micro switcher tab */
  microDefaultAnatomyId?: string;
  /** Which selectedAnatomyId values activate this Micro view */
  microMatchIds?: string[];
  build: (quality: QualityLevel, sex: AnatomySex) => THREE.Group;
  update: (
    group: THREE.Group,
    dt: number,
    pulse: number,
    selectedAnatomyId: string | null,
  ) => void;
}

export const SKELETAL_MICRO_MATCH_IDS: string[] = [
  'skeletal',
  'skull',
  'spine',
  'ribcage',
  'pelvis',
  'shoulder_girdle',
  'upper_limbs',
  'lower_limbs',
  'femur',
  'osteocyte',
  'osteon',
  'bone',
  'osteoblast',
  'fracture',
  'osteoporosis',
];

export const MUSCLE_MICRO_MATCH_IDS: string[] = [
  'muscular',
  'pectorals',
  'abdominals',
  'deltoids_arms',
  'quadriceps',
  'back_dorsals',
  'sarcomere',
  'myofibril',
  'lactic_acid',
  'muscle_fatigue',
];

export const SKIN_MICRO_MATCH_IDS: string[] = [
  'integumentary',
  'epidermis',
  'dermis',
  'sweat_gland',
];

export const RESPIRATORY_MICRO_MATCH_IDS: string[] = [
  'respiratory',
  'trachea',
  'bronchi',
  'lungs',
  'diaphragm',
  'alveoli',
  'pulmonary_capillary',
  'gas_exchange',
];

export const NERVOUS_MICRO_MATCH_IDS: string[] = [
  'nervous',
  'brain',
  'cerebrum',
  'cerebellum',
  'brainstem',
  'spinal_cord_nerves',
  'neuron_axon',
  'neuron',
  'action_potential',
  'synapse_neurotransmitters',
];

export const CIRCULATORY_MICRO_MATCH_IDS: string[] = [
  'circulatory',
  'cardiovascular',
  'heart',
  'right_atrium',
  'right_ventricle',
  'left_atrium',
  'left_ventricle',
  'heart_valves',
  'aortic_arch',
  'aorta_arteries',
  'vena_cava_veins',
  'carotid_jugular',
  'femoral_vessels',
  'rbc',
  'red_blood_cell',
  'red_blood_cells',
  'wbc',
  'white_blood_cell',
  'white_blood_cells',
  'platelet',
  'platelets',
  'plaque',
  'thrombus',
  'coronary_stent',
];

export const LIVER_MICRO_MATCH_IDS: string[] = [
  'liver',
  'hepatic_lobule',
];

export const DIGESTIVE_MICRO_MATCH_IDS: string[] = [
  'digestive',
  'esophagus',
  'stomach',
  'small_intestine',
  'large_intestine',
  'gallbladder',
  'intestinal_villi',
  'villus_capillary',
  'lacteal',
];

export const URINARY_MICRO_MATCH_IDS: string[] = [
  'urinary',
  'kidneys',
  'ureters',
  'urinary_bladder',
  'glomerulus',
  'loop_of_henle',
  'collecting_duct',
];

export const LYMPH_MICRO_MATCH_IDS: string[] = [
  'immune',
  'lymphatic',
  'spleen',
  'thymus',
  'lymph_nodes',
  'lymph_follicle',
];

export const IMMUNE_MICRO_MATCH_IDS: string[] = [
  'neutrophil',
  'macrophage',
  't_lymphocyte',
  'b_lymphocyte',
  'bacteria_pathogen',
  'virus_pathogen',
  'phagocytosis',
];

export const ENDOCRINE_MICRO_MATCH_IDS: string[] = [
  'endocrine',
  'pituitary',
  'thyroid',
  'adrenal',
  'adrenal_glands',
  'pancreas',
  'adrenaline_hormone',
  'insulin_hormone',
  'thyroid_hormone',
  'testosterone_hormone',
  'estrogen_hormone',
  'progesterone_hormone',
  'endocrine_receptor',
];

export const REPRODUCTIVE_MICRO_MATCH_IDS: string[] = [
  'reproductive',
  'uterus',
  'ovaries',
  'fallopian_tubes',
  'male_gonads',
  'vas_deferens',
  'prostate_gland',
  'ovarian_follicle',
  'seminiferous_tubule',
];

export const SKELETAL_MICRO_ANATOMY_IDS = new Set(SKELETAL_MICRO_MATCH_IDS);
export const MUSCLE_MICRO_ANATOMY_IDS = new Set(MUSCLE_MICRO_MATCH_IDS);
export const SKIN_MICRO_ANATOMY_IDS = new Set(SKIN_MICRO_MATCH_IDS);
export const RESPIRATORY_MICRO_ANATOMY_IDS = new Set(RESPIRATORY_MICRO_MATCH_IDS);
export const NERVOUS_MICRO_ANATOMY_IDS = new Set(NERVOUS_MICRO_MATCH_IDS);
export const CIRCULATORY_MICRO_ANATOMY_IDS = new Set(CIRCULATORY_MICRO_MATCH_IDS);
export const LIVER_MICRO_ANATOMY_IDS = new Set(LIVER_MICRO_MATCH_IDS);
export const DIGESTIVE_MICRO_ANATOMY_IDS = new Set(DIGESTIVE_MICRO_MATCH_IDS);
export const URINARY_MICRO_ANATOMY_IDS = new Set(URINARY_MICRO_MATCH_IDS);
export const LYMPH_MICRO_ANATOMY_IDS = new Set(LYMPH_MICRO_MATCH_IDS);
export const IMMUNE_MICRO_ANATOMY_IDS = new Set(IMMUNE_MICRO_MATCH_IDS);
export const ENDOCRINE_MICRO_ANATOMY_IDS = new Set(ENDOCRINE_MICRO_MATCH_IDS);
export const REPRODUCTIVE_MICRO_ANATOMY_IDS = new Set(
  REPRODUCTIVE_MICRO_MATCH_IDS,
);

export const MICRO_PRIMARY_ANATOMY_ID: Record<string, string> = {
  'micro-skeletal': 'osteocyte',
  'micro-muscle': 'sarcomere',
  muscle: 'sarcomere',
  'micro-nervous': 'neuron_axon',
  'micro-respiratory': 'alveoli',
  'micro-urinary': 'glomerulus',
  'micro-digestive': 'intestinal_villi',
  'micro-liver': 'hepatic_lobule',
  liver: 'hepatic_lobule',
  'micro-integumentary': 'epidermis',
  'micro-circulatory': 'rbc',
  'micro-lymph': 'lymph_follicle',
  lymph: 'lymph_follicle',
  'micro-immune': 'macrophage',
  'micro-endocrine': 'endocrine_receptor',
  endocrine: 'endocrine_receptor',
  'micro-reproductive': 'seminiferous_tubule',
  reproductive: 'seminiferous_tubule',
};

export const MICRO_CELLULAR_IDS_BY_MODULE: Record<string, ReadonlySet<string>> = {
  'micro-skeletal': new Set([
    'osteocyte',
    'osteon',
    'bone',
    'osteoblast',
    'fracture',
    'osteoporosis',
  ]),
  'micro-muscle': new Set([
    'sarcomere',
    'myofibril',
    'lactic_acid',
    'muscle_fatigue',
  ]),
  muscle: new Set([
    'sarcomere',
    'myofibril',
    'lactic_acid',
    'muscle_fatigue',
  ]),
  'micro-nervous': new Set([
    'neuron_axon',
    'neuron',
    'action_potential',
    'synapse_neurotransmitters',
  ]),
  'micro-respiratory': new Set([
    'alveoli',
    'pulmonary_capillary',
    'gas_exchange',
  ]),
  'micro-urinary': new Set([
    'glomerulus',
    'loop_of_henle',
    'collecting_duct',
    'kidney_stone_calculus',
    'renal_hydration_therapy',
  ]),
  'micro-digestive': new Set([
    'intestinal_villi',
    'villus_capillary',
    'lacteal',
  ]),
  'micro-liver': new Set([
    'hepatic_lobule',
  ]),
  liver: new Set([
    'hepatic_lobule',
  ]),
  'micro-integumentary': new Set([
    'epidermis',
    'dermis',
    'sweat_gland',
  ]),
  'micro-circulatory': new Set([
    'rbc',
    'red_blood_cell',
    'red_blood_cells',
    'wbc',
    'white_blood_cell',
    'white_blood_cells',
    'platelet',
    'platelets',
    'plaque',
    'thrombus',
    'coronary_stent',
    'virus',
  ]),
  'micro-lymph': new Set([
    'lymph_follicle',
  ]),
  lymph: new Set([
    'lymph_follicle',
  ]),
  'micro-immune': new Set([
    'neutrophil',
    'macrophage',
    't_lymphocyte',
    'b_lymphocyte',
    'bacteria_pathogen',
    'virus_pathogen',
    'phagocytosis',
  ]),
  'micro-endocrine': new Set([
    'endocrine_receptor',
    'adrenaline_hormone',
    'insulin_hormone',
    'thyroid_hormone',
    'testosterone_hormone',
    'estrogen_hormone',
    'progesterone_hormone',
  ]),
  endocrine: new Set([
    'endocrine_receptor',
    'adrenaline_hormone',
    'insulin_hormone',
    'thyroid_hormone',
    'testosterone_hormone',
    'estrogen_hormone',
    'progesterone_hormone',
  ]),
  'micro-reproductive': new Set([
    'ovarian_follicle',
    'seminiferous_tubule',
  ]),
  reproductive: new Set([
    'ovarian_follicle',
    'seminiferous_tubule',
  ]),
};

export function getMicroPrimaryAnatomyId(
  microModuleId: string | null | undefined,
  sex: AnatomySex = gameStore.getState().sex,
): string {
  if (!microModuleId) return 'rbc';
  if (
    microModuleId === 'micro-reproductive' ||
    microModuleId === 'reproductive'
  ) {
    return sex === 'female' ? 'ovarian_follicle' : 'seminiferous_tubule';
  }
  return MICRO_PRIMARY_ANATOMY_ID[microModuleId] ?? 'rbc';
}

export function isMicroCellularAnatomyId(
  microModuleId: string | null | undefined,
  anatomyId: string | null | undefined,
  sex: AnatomySex = gameStore.getState().sex,
): boolean {
  if (!microModuleId || !anatomyId) return false;
  if (
    microModuleId === 'micro-reproductive' ||
    microModuleId === 'reproductive'
  ) {
    return sex === 'female'
      ? anatomyId === 'ovarian_follicle'
      : anatomyId === 'seminiferous_tubule';
  }
  const set = MICRO_CELLULAR_IDS_BY_MODULE[microModuleId];
  return set ? set.has(anatomyId) : false;
}

/**
 * Central Modular Plugin Registry (Phase 33.5).
 * Adding or upgrading any anatomical system or micro-view in future phases (Phases 34–210)
 * only requires editing its own system file and adding/updating 1 entry here.
 */
export const SCENE_MODULES: readonly SceneModuleDefinition[] = [
  // =========================================================================
  // SCALE 1 — MACRO MODULES
  // =========================================================================
  {
    id: 'macro-integumentary',
    systemId: 'integumentary',
    scale: 'macro',
    dependsOnSex: true,
    build: (quality, sex) => buildIntegumentaryMacro(quality, sex),
    update: (group, dt, pulse) => {
      updateIntegumentaryMacro(group, dt, pulse);
    },
  },
  {
    id: 'macro-skeletal-axial',
    systemId: 'skeletal',
    scale: 'macro',
    dependsOnSex: true,
    build: (quality, sex) => buildSkeletalAxial(quality, sex),
    update: (group, dt, pulse, selectedAnatomyId) => {
      updateSkeletalAxial(group, dt, pulse, selectedAnatomyId);
    },
  },
  {
    id: 'macro-skeletal-appendicular',
    systemId: 'skeletal',
    scale: 'macro',
    dependsOnSex: true,
    build: (quality, sex) => buildSkeletalAppendicular(quality, sex),
    update: (group, dt, pulse, selectedAnatomyId) => {
      updateSkeletalAppendicular(group, dt, pulse, selectedAnatomyId);
    },
  },
  {
    id: 'macro-muscular',
    systemId: 'muscular',
    scale: 'macro',
    dependsOnSex: true,
    build: (quality, sex) => buildMuscularMacro(quality, sex),
    update: (group, dt, pulse, selectedAnatomyId) => {
      updateMuscularMacro(group, dt, pulse, selectedAnatomyId);
    },
  },
  {
    id: 'macro-circulatory',
    systemId: 'circulatory',
    scale: 'macro',
    dependsOnSex: true,
    build: (quality, sex) => buildCirculatoryMacro(quality, sex),
    update: (group, dt, pulse, selectedAnatomyId) => {
      updateCirculatoryMacro(group, dt, pulse, selectedAnatomyId);
    },
  },
  {
    id: 'macro-respiratory',
    systemId: 'respiratory',
    scale: 'macro',
    dependsOnSex: true,
    build: (quality, sex) => buildRespiratoryMacro(quality, sex),
    update: (group, dt, pulse, selectedAnatomyId) => {
      updateRespiratoryMacro(group, dt, pulse, selectedAnatomyId);
    },
  },
  {
    id: 'macro-nervous',
    systemId: 'nervous',
    scale: 'macro',
    dependsOnSex: true,
    build: (quality, sex) => buildNervousMacro(quality, sex),
    update: (group, dt, pulse, selectedAnatomyId) => {
      updateNervousMacro(group, dt, pulse, selectedAnatomyId);
    },
  },
  {
    id: 'macro-digestive',
    systemId: 'digestive',
    scale: 'macro',
    dependsOnSex: true,
    build: (quality, sex) => buildDigestiveMacro(quality, sex),
    update: (group, dt, pulse, selectedAnatomyId) => {
      updateDigestiveMacro(group, dt, pulse, selectedAnatomyId);
    },
  },
  {
    id: 'macro-urinary',
    systemId: 'urinary',
    scale: 'macro',
    dependsOnSex: true,
    build: (quality, sex) => buildUrinaryMacro(quality, sex),
    update: (group, dt, pulse, selectedAnatomyId) => {
      updateUrinaryMacro(group, dt, pulse, selectedAnatomyId);
    },
  },
  {
    id: 'macro-lymphatic',
    systemId: 'immune',
    scale: 'macro',
    dependsOnSex: true,
    build: (quality, sex) => buildLymphaticMacro(quality, sex),
    update: (group, dt, pulse, selectedAnatomyId) => {
      updateLymphaticMacro(group, dt, pulse, selectedAnatomyId);
    },
  },
  {
    id: 'macro-endocrine',
    systemId: 'endocrine',
    scale: 'macro',
    dependsOnSex: true,
    build: (quality, sex) => buildEndocrineMacro(quality, sex),
    update: (group, dt, pulse, selectedAnatomyId) => {
      updateEndocrineMacro(group, dt, pulse, selectedAnatomyId);
    },
  },
  {
    id: 'macro-reproductive',
    systemId: 'reproductive',
    scale: 'macro',
    dependsOnSex: true,
    build: (quality, sex) => buildReproductiveMacro(quality, sex),
    update: (group, dt, pulse, selectedAnatomyId) => {
      updateReproductiveMacro(group, dt, pulse, selectedAnatomyId);
    },
  },

  // =========================================================================
  // SCALE 2 — MESO MODULES
  // =========================================================================
  {
    id: 'meso-circulatory',
    systemId: 'circulatory',
    scale: 'meso',
    dependsOnSex: true,
    build: (quality, sex) => buildHeartMeso(quality, sex),
    update: (group, dt, pulse, selectedAnatomyId) => {
      updateHeartMeso(
        group,
        dt,
        pulse,
        selectedAnatomyId,
        gameStore.getState().heartCutaway,
      );
    },
  },

  // =========================================================================
  // SCALE 3 — MICRO MODULES (Automatically registered in MicroViewSwitcher)
  // =========================================================================
  {
    id: 'micro-skeletal',
    systemId: 'skeletal',
    scale: 'micro',
    dependsOnSex: false,
    microTabLabelFa: 'استخوان',
    microTabLabelEn: 'Bone',
    microDefaultAnatomyId: 'osteocyte',
    microMatchIds: SKELETAL_MICRO_MATCH_IDS,
    build: (quality, sex) => buildBoneMicro(quality, sex),
    update: (group, dt, pulse, selectedAnatomyId) => {
      updateBoneMicro(group, dt, pulse, selectedAnatomyId);
    },
  },
  {
    id: 'micro-muscle',
    systemId: 'muscular',
    scale: 'micro',
    dependsOnSex: false,
    microTabLabelFa: 'عضله',
    microTabLabelEn: 'Muscle',
    microDefaultAnatomyId: 'sarcomere',
    microMatchIds: MUSCLE_MICRO_MATCH_IDS,
    build: (quality, sex) => buildMuscleMicro(quality, sex),
    update: (group, dt, pulse, selectedAnatomyId) => {
      updateMuscleMicro(group, dt, pulse, selectedAnatomyId);
    },
  },
  {
    id: 'micro-circulatory',
    systemId: 'circulatory',
    scale: 'micro',
    dependsOnSex: false,
    microTabLabelFa: 'رگ',
    microTabLabelEn: 'Vessel',
    microDefaultAnatomyId: 'rbc',
    microMatchIds: CIRCULATORY_MICRO_MATCH_IDS,
    build: (quality, sex) => buildCirculatoryMicro(quality, sex),
    update: (group, dt, pulse, selectedAnatomyId) => {
      updateCirculatoryMicro(group, dt, pulse, selectedAnatomyId);
    },
  },
  {
    id: 'micro-respiratory',
    systemId: 'respiratory',
    scale: 'micro',
    dependsOnSex: false,
    microTabLabelFa: 'حبابچه',
    microTabLabelEn: 'Alveoli',
    microDefaultAnatomyId: 'alveoli',
    microMatchIds: RESPIRATORY_MICRO_MATCH_IDS,
    build: (quality, sex) => buildRespiratoryMicro(quality, sex),
    update: (group, dt, pulse, selectedAnatomyId) => {
      updateRespiratoryMicro(group, dt, pulse, selectedAnatomyId);
    },
  },
  {
    id: 'micro-nervous',
    systemId: 'nervous',
    scale: 'micro',
    dependsOnSex: false,
    microTabLabelFa: 'نورون',
    microTabLabelEn: 'Neuron',
    microDefaultAnatomyId: 'neuron_axon',
    microMatchIds: NERVOUS_MICRO_MATCH_IDS,
    build: (quality, sex) => buildNervousMicro(quality, sex),
    update: (group, dt, pulse, selectedAnatomyId) => {
      updateNervousMicro(group, dt, pulse, selectedAnatomyId);
    },
  },
  {
    id: 'micro-integumentary',
    systemId: 'integumentary',
    scale: 'micro',
    dependsOnSex: true,
    microTabLabelFa: 'پوست',
    microTabLabelEn: 'Skin',
    microDefaultAnatomyId: 'epidermis',
    microMatchIds: SKIN_MICRO_MATCH_IDS,
    build: (quality, sex) => buildIntegumentaryMicro(quality, sex),
    update: (group, dt, pulse) => {
      updateIntegumentaryMicro(group, dt, pulse);
    },
  },
  {
    id: 'micro-digestive',
    systemId: 'digestive',
    scale: 'micro',
    dependsOnSex: false,
    microTabLabelFa: 'پرز روده',
    microTabLabelEn: 'Villi',
    microDefaultAnatomyId: 'intestinal_villi',
    microMatchIds: DIGESTIVE_MICRO_MATCH_IDS,
    build: (quality, sex) => buildDigestiveMicro(quality, sex),
    update: (group, dt, pulse, selectedAnatomyId) => {
      updateDigestiveMicro(group, dt, pulse, selectedAnatomyId);
    },
  },
  {
    id: 'micro-liver',
    systemId: 'digestive',
    scale: 'micro',
    dependsOnSex: false,
    microTabLabelFa: 'کبد',
    microTabLabelEn: 'Liver',
    microDefaultAnatomyId: 'hepatic_lobule',
    microMatchIds: LIVER_MICRO_MATCH_IDS,
    build: (quality, sex) => buildLiverMicro(quality, sex),
    update: (group, dt, pulse, selectedAnatomyId) => {
      updateLiverMicro(group, dt, pulse, selectedAnatomyId);
    },
  },
  {
    id: 'micro-urinary',
    systemId: 'urinary',
    scale: 'micro',
    dependsOnSex: false,
    microTabLabelFa: 'نفرون',
    microTabLabelEn: 'Nephron',
    microDefaultAnatomyId: 'glomerulus',
    microMatchIds: URINARY_MICRO_MATCH_IDS,
    build: (quality, sex) => buildUrinaryMicro(quality, sex),
    update: (group, dt, pulse, selectedAnatomyId) => {
      updateUrinaryMicro(group, dt, pulse, selectedAnatomyId);
    },
  },
  {
    id: 'micro-lymph',
    systemId: 'immune',
    scale: 'micro',
    dependsOnSex: false,
    microTabLabelFa: 'لنفاوی',
    microTabLabelEn: 'Lymph',
    microDefaultAnatomyId: 'lymph_follicle',
    microMatchIds: LYMPH_MICRO_MATCH_IDS,
    build: (quality, sex) => buildLymphMicro(quality, sex),
    update: (group, dt, pulse, selectedAnatomyId) => {
      updateLymphMicro(group, dt, pulse, selectedAnatomyId);
    },
  },
  {
    id: 'micro-immune',
    systemId: 'immune',
    scale: 'micro',
    dependsOnSex: false,
    microTabLabelFa: 'سلول ایمنی',
    microTabLabelEn: 'Immune',
    microDefaultAnatomyId: 'macrophage',
    microMatchIds: IMMUNE_MICRO_MATCH_IDS,
    build: (quality, sex) => buildImmuneMicro(quality, sex),
    update: (group, dt, pulse, selectedAnatomyId) => {
      updateImmuneMicro(group, dt, pulse, selectedAnatomyId);
    },
  },
  {
    id: 'micro-endocrine',
    systemId: 'endocrine',
    scale: 'micro',
    dependsOnSex: false,
    microTabLabelFa: 'غدد',
    microTabLabelEn: 'Endocrine',
    microDefaultAnatomyId: 'endocrine_receptor',
    microMatchIds: ENDOCRINE_MICRO_MATCH_IDS,
    build: (quality, sex) => buildEndocrineMicro(quality, sex),
    update: (group, dt, pulse, selectedAnatomyId) => {
      updateEndocrineMicro(group, dt, pulse, selectedAnatomyId);
    },
  },
  {
    id: 'micro-reproductive',
    systemId: 'reproductive',
    scale: 'micro',
    dependsOnSex: true,
    microTabLabelFa: 'تولیدمثل',
    microTabLabelEn: 'Gonad',
    microDefaultAnatomyId: 'seminiferous_tubule',
    microMatchIds: REPRODUCTIVE_MICRO_MATCH_IDS,
    build: (quality, sex) => buildReproductiveMicro(quality, sex),
    update: (group, dt, pulse, selectedAnatomyId) => {
      updateReproductiveMicro(group, dt, pulse, selectedAnatomyId);
    },
  },
];

const MICRO_MODULES = SCENE_MODULES.filter(
  (m): m is SceneModuleDefinition => m.scale === 'micro',
);

export type FallbackSystemId = SystemId | 'cardiovascular' | 'lymphatic';

/**
 * Complete 11-System Cellular Micro Routing:
 * - skeletal -> micro-skeletal (Bone / Osteocytes & Haversian Osteon)
 * - muscular -> micro-muscle (Muscle / Sarcomere & Myofibrils)
 * - nervous -> micro-nervous (Neuron)
 * - respiratory -> micro-respiratory (Alveoli)
 * - urinary -> micro-urinary (Nephron)
 * - digestive -> micro-digestive (Villi) [while selecting 'liver' / 'hepatic_lobule' routes to 'micro-liver']
 * - integumentary -> micro-integumentary (Skin)
 * - immune/lymphatic -> micro-lymph (Lymph Node & Follicle)
 * - circulatory/cardiovascular -> micro-circulatory (Vessel)
 * - endocrine (plus pancreas) -> micro-endocrine (Endocrine Secretory Cell & Hormone Receptors)
 * - reproductive -> micro-reproductive (Sex-Specific Ovarian Follicle / Seminiferous Tubule)
 */
const SYSTEM_TO_MICRO_ID: Record<SystemId, string> = {
  skeletal: 'micro-skeletal',
  muscular: 'micro-muscle',
  nervous: 'micro-nervous',
  respiratory: 'micro-respiratory',
  urinary: 'micro-urinary',
  digestive: 'micro-digestive',
  integumentary: 'micro-integumentary',
  circulatory: 'micro-circulatory',
  immune: 'micro-lymph',
  endocrine: 'micro-endocrine',
  reproductive: 'micro-reproductive',
};

/**
 * Normalizes system identifiers (supporting `'cardiovascular'` -> `'circulatory'` and `'lymphatic'` -> `'immune'`).
 */
export function normalizeSystemId(
  systemId?: string | null,
): SystemId | null {
  if (!systemId) return null;
  if (systemId === 'cardiovascular') return 'circulatory';
  if (systemId === 'lymphatic') return 'immune';
  switch (systemId) {
    case 'integumentary':
    case 'skeletal':
    case 'muscular':
    case 'circulatory':
    case 'respiratory':
    case 'nervous':
    case 'digestive':
    case 'urinary':
    case 'immune':
    case 'endocrine':
    case 'reproductive':
      return systemId;
    default:
      return null;
  }
}

/**
 * Resolves the Micro module ID associated with a biological system.
 */
export function resolveMicroIdForSystem(
  systemId?: FallbackSystemId | string | null,
  layers?: ActiveLayersMap,
  ignoreLayerVisibility = false,
): string | null {
  const normalized = normalizeSystemId(systemId);
  if (!normalized) return null;
  const microId = SYSTEM_TO_MICRO_ID[normalized];
  if (!microId) return null;
  if (
    !ignoreLayerVisibility &&
    layers &&
    layers[normalized] &&
    !layers[normalized].visible
  ) {
    return null;
  }
  return microId;
}

/**
 * Maps any anatomy ID (organ, cell, system, or pathology) to its owning `SystemId`.
 */
export function resolveSystemIdFromAnatomy(
  anatomyId: string | null | undefined,
): SystemId | null {
  if (!anatomyId) return null;

  const directSystem = normalizeSystemId(anatomyId);
  if (directSystem) return directSystem;

  const entry = getAnatomyById(anatomyId);
  if (entry) {
    return normalizeSystemId(entry.systemId);
  }

  for (let i = 0; i < MICRO_MODULES.length; i += 1) {
    const mod = MICRO_MODULES[i];
    if (mod.microMatchIds?.includes(anatomyId)) {
      return mod.systemId;
    }
  }

  return null;
}

/**
 * Resolves the active Micro module ID (`id` in `SCENE_MODULES`) from the current
 * `selectedAnatomyId`, `woundSeverity`, optional layer visibility map, and optional
 * `fallbackSystemId` (e.g., detected from center-screen zoom raycasting).
 *
 * Priority:
 * 1. Explicit `selectedAnatomyId` match (by `microMatchIds` or owning system across all 11 systems).
 * 2. `fallbackSystemId` match (never force-jumps to Heart/Vessel if targeting another system).
 * 3. Active skin wound (`woundSeverity > 0`) when not targeting another system.
 * 4. Circulatory micro vessel tunnel fallback.
 */
export function resolveActiveMicroId(
  selectedAnatomyId: string | null,
  woundSeverity: number,
  layersOrFallback?: ActiveLayersMap | FallbackSystemId | null,
  fallbackSystemId?: FallbackSystemId | null,
): string {
  const layers =
    layersOrFallback && typeof layersOrFallback === 'object'
      ? layersOrFallback
      : undefined;
  const resolvedFallback =
    typeof layersOrFallback === 'string'
      ? layersOrFallback
      : (fallbackSystemId ?? null);

  const isLayerVisible = (sysId: SystemId): boolean =>
    layers ? (layers[sysId]?.visible ?? true) : true;

  // 1. Match explicitly by selectedAnatomyId first (all micro modules & all 11 systems)
  if (selectedAnatomyId !== null) {
    for (let i = 0; i < MICRO_MODULES.length; i += 1) {
      const mod = MICRO_MODULES[i];
      if (mod.microMatchIds?.includes(selectedAnatomyId)) {
        return mod.id;
      }
    }

    const selectedSystemId = resolveSystemIdFromAnatomy(selectedAnatomyId);
    const microBySelectedSystem = resolveMicroIdForSystem(
      selectedSystemId,
      layers,
      true,
    );
    if (microBySelectedSystem) {
      return microBySelectedSystem;
    }
  }

  // 2. Match by fallbackSystemId (e.g., camera aiming at skeletal, muscular, respiratory, nervous, digestive, urinary, immune, integumentary, or cardiovascular)
  const normalizedFallback = normalizeSystemId(resolvedFallback);
  if (normalizedFallback !== null) {
    const microByFallback = resolveMicroIdForSystem(normalizedFallback, layers);
    if (microByFallback) {
      return microByFallback;
    }
  }

  // 3. Active skin wound fallback (only when not targeting another non-skin micro system)
  const isTargetingNonSkinSystem =
    (selectedAnatomyId !== null &&
      resolveSystemIdFromAnatomy(selectedAnatomyId) !== 'integumentary') ||
    (normalizedFallback !== null && normalizedFallback !== 'integumentary');

  if (
    isLayerVisible('integumentary') &&
    woundSeverity > 0 &&
    !isTargetingNonSkinSystem
  ) {
    return 'micro-integumentary';
  }

  // 4. Default to circulatory micro vessel tunnel
  return 'micro-circulatory';
}

/**
 * Maps the active Micro module ID to the legacy `MicroSceneMode` union
 * (`'circulatory' | 'respiratory' | 'nervous' | 'skin' | 'skeletal' | 'muscle' | 'lymph' | 'liver'`) for UI controls.
 */
export function resolveActiveMicroScene(
  selectedAnatomyId: string | null,
  woundSeverity: number,
  layers?: ActiveLayersMap,
  fallbackSystemId?: FallbackSystemId | null,
): MicroSceneMode {
  const activeId = resolveActiveMicroId(
    selectedAnatomyId,
    woundSeverity,
    layers,
    fallbackSystemId,
  );
  switch (activeId) {
    case 'micro-skeletal':
      return 'skeletal';
    case 'micro-muscle':
      return 'muscle';
    case 'micro-lymph':
      return 'lymph';
    case 'micro-liver':
      return 'liver';
    case 'micro-respiratory':
      return 'respiratory';
    case 'micro-nervous':
      return 'nervous';
    case 'micro-integumentary':
      return 'skin';
    case 'micro-endocrine':
      return 'endocrine';
    case 'micro-reproductive':
      return 'reproductive';
    default:
      return 'circulatory';
  }
}
