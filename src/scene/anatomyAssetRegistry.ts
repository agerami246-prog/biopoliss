// BioPolis v3.4 — Zero-Allocation Anatomical Asset Registry & Loader Contract
// Defines the shared coordinate contract, standardized child mesh naming keys for
// the first 5 locked organs, seamless procedural fallback when offline .glb files
// are not yet bundled in public/models/, and deterministic VRAM disposal.

import type * as THREE from 'three';
import { disposeObject3D } from './disposeUtils';

export const ANATOMICAL_COORDINATE_CONTRACT = {
  superiorAxis: '+Y',
  inferiorAxis: '-Y',
  anteriorAxis: '+Z',
  posteriorAxis: '-Z',
  anatomicalLeftAxis: '+X',
  anatomicalRightAxis: '-X',
  handedness: 'right-handed',
  units: 'meters',
} as const;

export type LockedOrganAssetId = 'heart' | 'lungs' | 'brain' | 'digestive' | 'kidney';

export interface OrganAssetEntry {
  readonly id: LockedOrganAssetId;
  readonly systemId: string;
  readonly glbPath: string; // Optional offline path under public/models/
  readonly proceduralModuleKey: string;
  readonly coordinateContract: typeof ANATOMICAL_COORDINATE_CONTRACT;
  readonly standardizedMeshNames: readonly string[];
  readonly accuracyLocks: readonly string[];
}

export const LOCKED_ORGAN_ASSET_REGISTRY: Readonly<Record<LockedOrganAssetId, OrganAssetEntry>> = {
  heart: {
    id: 'heart',
    systemId: 'circulatory',
    glbPath: './models/heart.glb',
    proceduralModuleKey: 'systems/heartMeso',
    coordinateContract: ANATOMICAL_COORDINATE_CONTRACT,
    standardizedMeshNames: [
      'HeartPulseGroup',
      'RightAtriumGroup',
      'RightVentricleGroup',
      'RightVentricleThinWallRim',
      'LeftAtriumGroup',
      'LeftVentricleGroup',
      'LeftVentricleThickWallRim',
      'PulmonaryTrunkGroup',
      'PulmonaryVein_0',
      'PulmonaryVein_1',
      'PulmonaryVein_2',
      'PulmonaryVein_3',
    ],
    accuracyLocks: [
      'lv_to_rv_wall_thickness_ratio_3_to_1',
      'apex_tilted_inferior_left_anterior',
      'four_pulmonary_veins_into_left_atrium',
    ],
  },
  lungs: {
    id: 'lungs',
    systemId: 'respiratory',
    glbPath: './models/lungs.glb',
    proceduralModuleKey: 'systems/respiratoryMacro',
    coordinateContract: ANATOMICAL_COORDINATE_CONTRACT,
    standardizedMeshNames: [
      'BronchialTreePivot',
      'RightMainBronchus_25deg',
      'LeftMainBronchus_45deg',
      'RightLung_3Lobes',
      'LeftLung_2Lobes_CardiacNotch',
      'DiaphragmDome',
    ],
    accuracyLocks: [
      'right_lung_3_lobes_left_lung_2_lobes',
      'left_cardiac_notch_present',
      'bronchi_angles_right_25deg_left_45deg',
    ],
  },
  brain: {
    id: 'brain',
    systemId: 'nervous',
    glbPath: './models/brain.glb',
    proceduralModuleKey: 'systems/nervousMacro',
    coordinateContract: ANATOMICAL_COORDINATE_CONTRACT,
    standardizedMeshNames: [
      'CerebrumLeftHemisphere',
      'CerebrumRightHemisphere',
      'Cerebellum',
      'Brainstem',
      'PituitaryGland',
      'PinealGland',
    ],
    accuracyLocks: [
      'anterior_frontal_lobe_plus_z',
      'superior_cortex_plus_y',
      'brainstem_inferior_midline',
    ],
  },
  digestive: {
    id: 'digestive',
    systemId: 'digestive',
    glbPath: './models/digestive.glb',
    proceduralModuleKey: 'systems/digestiveMacro',
    coordinateContract: ANATOMICAL_COORDINATE_CONTRACT,
    standardizedMeshNames: [
      'LiverRightLobe',
      'LiverLeftLobe',
      'Stomach',
      'Pancreas',
      'Duodenum',
      'Gallbladder',
    ],
    accuracyLocks: [
      'liver_dominant_right_upper_quadrant_minus_x',
      'stomach_left_upper_quadrant_plus_x',
      'retroperitoneal_pancreas_posterior_to_stomach',
    ],
  },
  kidney: {
    id: 'kidney',
    systemId: 'urinary',
    glbPath: './models/kidney.glb',
    proceduralModuleKey: 'systems/urinaryMacro',
    coordinateContract: ANATOMICAL_COORDINATE_CONTRACT,
    standardizedMeshNames: [
      'LeftKidneyPivot',
      'RightKidneyPivot',
      'LeftUreter',
      'RightUreter',
      'UrinaryBladder',
    ],
    accuracyLocks: [
      'right_kidney_lower_than_left_kidney_minus_y',
      'retroperitoneal_posterior_offset_minus_z',
      'hilum_facing_midline',
    ],
  },
} as const;

export const LOCKED_ORGAN_IDS: readonly LockedOrganAssetId[] = [
  'heart',
  'lungs',
  'brain',
  'digestive',
  'kidney',
] as const;

export interface OrganAssetLoadResult<T extends THREE.Object3D = THREE.Object3D> {
  organId: LockedOrganAssetId;
  source: 'glb' | 'procedural';
  object: T;
  dispose: () => void;
}

/**
 * Lightweight lazy availability probe for optional offline .glb organ assets.
 * Returns false silently when public/models/<organ>.glb is not yet bundled,
 * keeping BioPolis 100% procedural & offline with zero entry bundle bloat.
 */
export async function probeOfflineGlbAsset(
  organId: LockedOrganAssetId,
): Promise<boolean> {
  if (typeof fetch !== 'function') return false;
  const entry = LOCKED_ORGAN_ASSET_REGISTRY[organId];
  try {
    const res = await fetch(entry.glbPath, { method: 'HEAD' });
    return res.ok;
  } catch {
    return false;
  }
}

/**
 * Wraps an active procedural or loaded organ root with a deterministic disposal
 * handle backed by `disposeObject3D` so switching organs releases all GPU memory.
 */
export function registerManagedOrganAsset<T extends THREE.Object3D>(
  organId: LockedOrganAssetId,
  object: T,
  source: 'glb' | 'procedural',
): OrganAssetLoadResult<T> {
  object.userData.lockedOrganAssetId = organId;
  object.userData.coordinateContract = ANATOMICAL_COORDINATE_CONTRACT;
  let disposed = false;

  return {
    organId,
    source,
    object,
    dispose: () => {
      if (disposed) return;
      disposed = true;
      disposeObject3D(object);
    },
  };
}

/**
 * Safe batch disposal helper when transitioning between organ focus views.
 */
export function disposeOrganAssetHandle(
  handle: OrganAssetLoadResult | null | undefined,
): void {
  if (!handle) return;
  handle.dispose();
}
