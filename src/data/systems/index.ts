import type { AnatomySex, BiologicalSystemId } from '../../core/gameStore';

/**
 * Placeholder data contract for Phase 3+ biological system definitions.
 * Each of the 11 biological systems will register its anatomical organs,
 * physiological descriptions, and sex-specific variations inside `src/data/systems/`.
 */
export interface BiologicalSystemModule {
  id: BiologicalSystemId;
  supportedSexes: readonly AnatomySex[];
  organCount: number;
}

export const SYSTEM_DATA_REGISTRY: Partial<Record<BiologicalSystemId, BiologicalSystemModule>> = {};
