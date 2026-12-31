/**
 * Phase 115: Open Bio-Sandbox Engine
 * Pure coupled physiological simulation allowing free mixing of pathogen load,
 * exercise, stress, and clinical interventions with instant domino feedback.
 */

export interface SandboxInputs {
  pathogenLoad: number; // 0..100
  exerciseIntensity: number; // 0..100
  stressLevel: number; // 0..100
  oxygenSupport: number; // 0..100
  epinephrineDose: number; // 0..100
  antibioticDose: number; // 0..100
  ivFluids: number; // 0..100
}

export interface SandboxVitals {
  hr: number;
  sbp: number;
  dbp: number;
  spo2: number;
  tempC: number;
  immuneActivity: number; // 0..100
  status: 'optimal' | 'strained' | 'critical';
  dominoSummaryFa: string;
  dominoSummaryEn: string;
}

export function createDefaultSandboxInputs(): SandboxInputs {
  return {
    pathogenLoad: 0,
    exerciseIntensity: 15,
    stressLevel: 10,
    oxygenSupport: 0,
    epinephrineDose: 0,
    antibioticDose: 0,
    ivFluids: 0,
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, Number.isFinite(v) ? v : min));
}

export function simulateSandboxVitals(inputs: SandboxInputs): SandboxVitals {
  const effectivePathogen = clamp(
    inputs.pathogenLoad - inputs.antibioticDose * 0.65,
    0,
    100,
  );

  const hr = Math.round(
    clamp(
      68 +
        inputs.exerciseIntensity * 0.72 +
        inputs.stressLevel * 0.35 +
        effectivePathogen * 0.42 +
        inputs.epinephrineDose * 0.55 -
        inputs.ivFluids * 0.12,
      46,
      192,
    ),
  );

  const sbp = Math.round(
    clamp(
      118 +
        inputs.exerciseIntensity * 0.32 +
        inputs.stressLevel * 0.28 +
        inputs.epinephrineDose * 0.48 +
        inputs.ivFluids * 0.22 -
        effectivePathogen * 0.45,
      68,
      205,
    ),
  );

  const dbp = Math.round(clamp(sbp * 0.62, 42, 125));

  const spo2 = Math.round(
    clamp(
      98.5 -
        effectivePathogen * 0.16 -
        Math.max(0, inputs.exerciseIntensity - 75) * 0.12 +
        inputs.oxygenSupport * 0.14,
      74,
      100,
    ),
  );

  const tempC =
    Math.round(
      clamp(
        36.8 + effectivePathogen * 0.032 + inputs.exerciseIntensity * 0.01,
        35.5,
        41.2,
      ) * 10,
    ) / 10;

  const immuneActivity = Math.round(
    clamp(12 + effectivePathogen * 0.78 + inputs.antibioticDose * 0.22, 10, 100),
  );

  let status: 'optimal' | 'strained' | 'critical' = 'optimal';
  if (spo2 < 88 || sbp < 85 || sbp > 180 || hr > 165 || tempC >= 39.8) {
    status = 'critical';
  } else if (spo2 < 94 || hr > 125 || sbp < 98 || sbp > 148 || tempC >= 38.0) {
    status = 'strained';
  }

  let dominoSummaryFa = 'هموستاز پایدار: ۱۱ دستگاه بدن در تعادل کامل کار می‌کنند.';
  let dominoSummaryEn = 'Stable homeostasis: all 11 body systems are in balance.';

  if (status === 'critical') {
    if (effectivePathogen > 55) {
      dominoSummaryFa = 'بحران سپسیس و افت اکسیژن! آنتی‌بیوتیک + اکسیژن + مایعات وریدی را متعادل کنید.';
      dominoSummaryEn = 'Sepsis & hypoxia cascade! Balance antibiotics, oxygen, and IV fluids.';
    } else if (inputs.epinephrineDose > 65) {
      dominoSummaryFa = 'فشار خون و تاکی‌کاردی شدید ناشی از دوز بالای اپی‌نفرین!';
      dominoSummaryEn = 'Severe hypertension & tachycardia from excessive epinephrine!';
    } else {
      dominoSummaryFa = 'فشار بحرانی روی قلب و ریه — شدت بار را کاهش دهید یا اکسیژن اضافه کنید.';
      dominoSummaryEn = 'Critical cardiopulmonary strain — reduce load or add oxygen support.';
    }
  } else if (status === 'strained') {
    dominoSummaryFa = 'پاسخ جبرانی فعال: قلب تندتر می‌تپد و سیستم ایمنی در آماده‌باش است.';
    dominoSummaryEn = 'Compensatory response active: heart rate elevated and immune defense mobilized.';
  }

  return {
    hr,
    sbp,
    dbp,
    spo2,
    tempC,
    immuneActivity,
    status,
    dominoSummaryFa,
    dominoSummaryEn,
  };
}
