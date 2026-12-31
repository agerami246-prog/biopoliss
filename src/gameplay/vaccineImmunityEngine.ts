export interface VaccineSimInput {
  hasMemoryCells: boolean;
  communityCoveragePct: number; // 20 .. 98
  pathogenR0: number; // 2 .. 14
}

export interface AntibodyPoint {
  day: number; // 0 .. 14
  naiveLevel: number; // 0 .. 100
  memoryLevel: number; // 0 .. 100
}

export interface VaccineSimResult {
  herdThresholdPct: number;
  effectiveR: number;
  outbreakContained: boolean;
  responseLatencyDays: number;
  curve: readonly AntibodyPoint[];
}

export function simulateVaccineImmunity(input: VaccineSimInput): VaccineSimResult {
  const coverage = Math.max(20, Math.min(98, Number.isFinite(input.communityCoveragePct) ? input.communityCoveragePct : 75));
  const r0 = Math.max(2, Math.min(14, Number.isFinite(input.pathogenR0) ? input.pathogenR0 : 5));

  const herdThresholdPct = Math.min(95, Math.round((1 - 1 / r0) * 100));
  const effectiveR = Number((r0 * (1 - coverage / 100)).toFixed(2));
  const outbreakContained = effectiveR < 1.0;
  const responseLatencyDays = input.hasMemoryCells ? 2 : 9;

  const days = [0, 2, 4, 6, 8, 10, 12, 14];
  const curve: AntibodyPoint[] = days.map((day) => {
    const naiveLevel = Math.round(
      Math.max(4, Math.min(58, day < 6 ? 4 + day * 1.2 : 12 + (day - 6) * 5.6)),
    );
    const memoryLevel = Math.round(
      Math.max(12, Math.min(98, day < 2 ? 14 + day * 10 : 34 + Math.min(64, (day - 2) * 13))),
    );
    return { day, naiveLevel, memoryLevel };
  });

  return {
    herdThresholdPct,
    effectiveR,
    outbreakContained,
    responseLatencyDays,
    curve,
  };
}
