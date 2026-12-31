import type { BiologicalSystemId } from './gameStore';
import type { PhysiologyEngine } from './physiology';

export type SystemHealthStatus = 'optimal' | 'strained' | 'critical';

export interface SystemHealthSnapshot {
  systemId: BiologicalSystemId;
  health: number;
  status: SystemHealthStatus;
}

export interface ActiveDominoLink {
  id: string;
  fromSystem: BiologicalSystemId;
  toSystem: BiologicalSystemId;
  severity: 'moderate' | 'critical';
  labelFa: string;
  labelEn: string;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function roundTo(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function resolveHealthStatus(health: number): SystemHealthStatus {
  if (health >= 75) return 'optimal';
  if (health >= 45) return 'strained';
  return 'critical';
}

function makeSnapshot(
  systemId: BiologicalSystemId,
  rawHealth: number,
): SystemHealthSnapshot {
  const health = Math.round(clamp(rawHealth, 0, 100));
  return {
    systemId,
    health,
    status: resolveHealthStatus(health),
  };
}

/**
 * Exponentially nudges a value toward a bounded target floor/ceiling with smooth damping.
 */
function pullToward(
  current: number,
  target: number,
  rate: number,
  dt: number,
): number {
  const blend = 1 - Math.exp(-rate * dt);
  return current + (target - current) * blend;
}

/**
 * Computes live 0-100 health scores for all 11 biological systems from the PhysiologyEngine.
 * At healthy baseline homeostasis, all 11 systems evaluate cleanly to 100 ('optimal').
 */
export function computeSystemHealthMatrix(
  engine: PhysiologyEngine,
): SystemHealthSnapshot[] {
  const isArrest =
    engine.ecgRhythm === 'arrest' ||
    engine.status === 'arrest' ||
    engine.bpm <= 0;

  // 1. Integumentary System (Skin barrier, wounds, thermal burn, perfusion, hydration)
  let integumentary = 100;
  if (engine.woundSeverity > 0) {
    integumentary -= engine.woundSeverity * 0.72;
    if (engine.skinCondition === 'burn' && engine.woundSeverity > 10) {
      integumentary -= 10;
    }
  }
  if (isArrest) {
    integumentary -= 45;
  } else if (engine.oxygen < 88) {
    integumentary -= (88 - engine.oxygen) * 0.9;
  }
  if (engine.hydrationLevel < 55) {
    integumentary -= (55 - engine.hydrationLevel) * 0.4;
  }

  // 2. Skeletal System (Bone density, fracture trauma, sex-hormone osteoprotection)
  let skeletal = 100;
  if (engine.boneDensity < 90) {
    skeletal -= (90 - engine.boneDensity) * 1.15;
  }
  if (engine.fractureSeverity > 0) {
    skeletal -= engine.fractureSeverity * 0.65;
  }
  if (engine.sex === 'male' && engine.testosteroneLevel < 45) {
    skeletal -= (45 - engine.testosteroneLevel) * 0.45;
  } else if (engine.sex === 'female' && engine.estrogenLevel < 40) {
    skeletal -= (40 - engine.estrogenLevel) * 0.45;
  }

  // 3. Muscular System (ATP reserves, lactic acidosis, fatigue, oxygenation)
  let muscular = 100;
  if (engine.muscleEnergy < 95) {
    muscular -= (95 - engine.muscleEnergy) * 0.55;
  }
  if (engine.lacticAcid > 12) {
    muscular -= (engine.lacticAcid - 12) * 0.55;
  }
  if (engine.muscleExertion === 'fatigue') {
    muscular -= 10;
  }
  if (engine.cellularEnergy < 65) {
    muscular -= (65 - engine.cellularEnergy) * 0.55;
  }
  if (isArrest) {
    muscular -= 55;
  } else if (engine.oxygen < 86) {
    muscular -= (86 - engine.oxygen) * 1.1;
  }

  // 4. Circulatory System (Cardiac output, rhythm, stenosis, bleeding, viscosity, BP)
  let circulatory = 100;
  if (isArrest) {
    circulatory = 5;
  } else {
    if (engine.cardiacOutputIndex < 95) {
      circulatory -= (95 - engine.cardiacOutputIndex) * 0.75;
    }
    if (engine.vesselObstruction > 10) {
      circulatory -= (engine.vesselObstruction - 10) * 0.45;
    }
    if (engine.vesselTearSeverity > 5) {
      circulatory -= engine.vesselTearSeverity * 0.72;
    }
    if (engine.ecgRhythm === 'arrhythmia') {
      circulatory -= 24;
    }
    if (engine.bloodViscosity > 40) {
      circulatory -= (engine.bloodViscosity - 40) * 0.45;
    }
    if (engine.systolic > 145) {
      circulatory -= (engine.systolic - 145) * 0.45;
    } else if (engine.systolic < 92) {
      circulatory -= (92 - engine.systolic) * 0.9;
    }
    if (engine.bpm > 110) {
      circulatory -= (engine.bpm - 110) * 0.4;
    } else if (engine.bpm < 50) {
      circulatory -= (50 - engine.bpm) * 0.8;
    }
  }

  // 5. Respiratory System (Lung gas-exchange efficiency, SpO2, bronchospasm, smoke, RR)
  let respiratory = 100;
  if (isArrest) {
    respiratory -= 70;
  }
  if (engine.lungEfficiency < 96) {
    respiratory -= (96 - engine.lungEfficiency) * 0.78;
  }
  if (engine.oxygen < 94) {
    respiratory -= (94 - engine.oxygen) * 2.1;
  }
  if (engine.bronchoconstriction > 8) {
    respiratory -= engine.bronchoconstriction * 0.35;
  }
  if (engine.smokeExposure > 10) {
    respiratory -= engine.smokeExposure * 0.25;
  }
  if (engine.respiratoryRate > 22) {
    respiratory -= (engine.respiratoryRate - 22) * 1.0;
  } else if (engine.respiratoryRate < 10 && !isArrest) {
    respiratory -= (10 - engine.respiratoryRate) * 3.0;
  }

  // 6. Nervous System (Cerebral perfusion, autonomic stress, hypoxia, hypoglycemia, hyperpyrexia)
  let nervous = 100;
  if (isArrest) {
    nervous -= 78;
  }
  if (engine.cerebralPerfusion < 92) {
    nervous -= (92 - engine.cerebralPerfusion) * 1.15;
  }
  if (engine.stressLevel > 25) {
    nervous -= (engine.stressLevel - 25) * 0.52;
  }
  if (engine.oxygen < 90) {
    nervous -= (90 - engine.oxygen) * 1.9;
  }
  if (engine.bloodGlucose < 70) {
    nervous -= (70 - engine.bloodGlucose) * 1.1;
  }
  if (engine.temp > 39.0) {
    nervous -= (engine.temp - 39.0) * 12;
  }

  // 7. Digestive System (Motility, glycemic balance, hepatic detox load, metabolic stress)
  let digestive = 100;
  if (isArrest) {
    digestive -= 65;
  }
  if (engine.bloodGlucose > 130) {
    digestive -= (engine.bloodGlucose - 130) * 0.48;
  } else if (engine.bloodGlucose < 72) {
    digestive -= (72 - engine.bloodGlucose) * 1.0;
  }
  if (engine.liverDetoxLoad > 28) {
    digestive -= (engine.liverDetoxLoad - 28) * 0.65;
  }
  if (engine.metabolicStress > 15) {
    digestive -= (engine.metabolicStress - 15) * 0.35;
  }
  if (engine.digestiveActivity < 35 && !isArrest) {
    digestive -= (35 - engine.digestiveActivity) * 0.9;
  }

  // 8. Urinary System (GFR filtration, hydration, nephrolithiasis obstruction, bladder distension)
  let urinary = 100;
  if (isArrest) {
    urinary -= 72;
  }
  if (engine.kidneyStoneSeverity > 5) {
    urinary -= engine.kidneyStoneSeverity * 0.62;
  }
  if (engine.hydrationLevel < 68) {
    urinary -= (68 - engine.hydrationLevel) * 0.85;
  }
  if (engine.renalFiltrationRate < 82) {
    urinary -= (82 - engine.renalFiltrationRate) * 0.85;
  }
  if (engine.bladderFill > 85) {
    urinary -= (engine.bladderFill - 85) * 0.6;
  }

  // 9. Immune & Lymphatic System (Infection load, pathogen count, fever, barrier breach)
  let immune = 100;
  if (isArrest) {
    immune -= 50;
  }
  if (engine.infectionLevel > 8) {
    immune -= engine.infectionLevel * 0.72;
  }
  if (engine.pathogenCount > 5) {
    immune -= Math.min(24, engine.pathogenCount * 0.35);
  }
  if (engine.temp > 38.2) {
    immune -= (engine.temp - 38.2) * 10;
  }
  if (engine.woundSeverity > 50) {
    immune -= (engine.woundSeverity - 50) * 0.35;
  }

  // 10. Endocrine System (Adrenaline surge, thyroid T3/T4 axis, cellular ATP, glycemic control)
  let endocrine = 100;
  if (isArrest) {
    endocrine -= 62;
  }
  if (engine.adrenalineLevel > 30) {
    endocrine -= (engine.adrenalineLevel - 30) * 0.55;
  }
  const thyroidDeviation = Math.abs(engine.thyroidLevel - 50);
  if (thyroidDeviation > 12) {
    endocrine -= (thyroidDeviation - 12) * 1.15;
  }
  if (engine.cellularEnergy < 65) {
    endocrine -= (65 - engine.cellularEnergy) * 0.85;
  }
  if (engine.bloodGlucose > 165) {
    endocrine -= (engine.bloodGlucose - 165) * 0.32;
  }

  // 11. Reproductive System (Sex-specific HPG gonadal hormone balance & systemic stress impact)
  let reproductive = 100;
  if (isArrest) {
    reproductive -= 65;
  }
  if (engine.sex === 'male') {
    if (engine.testosteroneLevel < 62) {
      reproductive -= (62 - engine.testosteroneLevel) * 1.15;
    }
  } else {
    // Normal female cycle ranges down to ~55 in luteal phase; below 45 indicates HPG deficit
    if (engine.estrogenLevel < 45) {
      reproductive -= (45 - engine.estrogenLevel) * 1.5;
    }
    if (engine.progesteroneLevel < 22) {
      reproductive -= (22 - engine.progesteroneLevel) * 1.1;
    }
  }
  if (engine.stressLevel > 70) {
    reproductive -= (engine.stressLevel - 70) * 0.65;
  }
  if (engine.infectionLevel > 65) {
    reproductive -= (engine.infectionLevel - 65) * 0.6;
  }

  return [
    makeSnapshot('integumentary', integumentary),
    makeSnapshot('skeletal', skeletal),
    makeSnapshot('muscular', muscular),
    makeSnapshot('circulatory', circulatory),
    makeSnapshot('respiratory', respiratory),
    makeSnapshot('nervous', nervous),
    makeSnapshot('digestive', digestive),
    makeSnapshot('urinary', urinary),
    makeSnapshot('immune', immune),
    makeSnapshot('endocrine', endocrine),
    makeSnapshot('reproductive', reproductive),
  ];
}

/**
 * Detects live cross-system physiological chain reactions across all 11 systems.
 * Returns an empty array at calm baseline homeostasis.
 */
export function computeActiveDominoLinks(
  engine: PhysiologyEngine,
): ActiveDominoLink[] {
  const links: ActiveDominoLink[] = [];
  const isArrest =
    engine.ecgRhythm === 'arrest' ||
    engine.status === 'arrest' ||
    engine.bpm <= 0;

  // Cardiac Arrest → Multi-Organ Collapse
  if (isArrest) {
    links.push(
      {
        id: 'arrest-to-brain',
        fromSystem: 'circulatory',
        toSystem: 'nervous',
        severity: 'critical',
        labelFa: 'ایست قلبی ← قطع فوری خون‌رسانی مغز و افت هوشیاری',
        labelEn: 'Cardiac Arrest → Immediate Cerebral Hypoperfusion',
      },
      {
        id: 'arrest-to-lungs',
        fromSystem: 'circulatory',
        toSystem: 'respiratory',
        severity: 'critical',
        labelFa: 'ایست قلبی ← توقف گردش ریوی و سقوط اکسیژن خون',
        labelEn: 'Cardiac Arrest → Halted Pulmonary Perfusion & Severe Hypoxia',
      },
      {
        id: 'arrest-to-kidneys',
        fromSystem: 'circulatory',
        toSystem: 'urinary',
        severity: 'critical',
        labelFa: 'ایست قلبی ← فروپاشی فشار فیلتراسیون کلیه‌ها',
        labelEn: 'Cardiac Arrest → Renal Filtration Collapse',
      },
    );
    return links;
  }

  // Integumentary → Urinary & Immune (Severe Skin Burn / Wound)
  if (engine.woundSeverity > 50) {
    const isBurn = engine.skinCondition === 'burn';
    links.push(
      {
        id: 'skin-to-urinary-fluid',
        fromSystem: 'integumentary',
        toSystem: 'urinary',
        severity: engine.woundSeverity > 75 || isBurn ? 'critical' : 'moderate',
        labelFa: isBurn
          ? 'سوختگی شدید پوست ← هدررفت مایعات پلاسما و کم‌آبی'
          : 'زخم عمیق پوست ← نشت مایعات و افت هیدراتاسیون',
        labelEn: isBurn
          ? 'Severe Skin Burn → Plasma Fluid Loss & Dehydration'
          : 'Severe Skin Wound → Fluid Loss & Hydration Drop',
      },
      {
        id: 'skin-to-immune-risk',
        fromSystem: 'integumentary',
        toSystem: 'immune',
        severity: engine.woundSeverity > 75 ? 'critical' : 'moderate',
        labelFa: 'شکست سد دفاعی پوست ← خطر ورود میکروب و بسیج ایمنی',
        labelEn: 'Skin Barrier Breach → Infection Risk & Immune Activation',
      },
    );
  }

  // Skeletal → Circulatory (Bone Fracture Pain & Sympathetic Load)
  if (engine.fractureSeverity > 25) {
    links.push({
      id: 'skeletal-to-circulatory-stress',
      fromSystem: 'skeletal',
      toSystem: 'circulatory',
      severity: engine.fractureSeverity > 70 ? 'critical' : 'moderate',
      labelFa: 'شکستگی استخوان ← واکنش درد و افزایش ضربان قلب',
      labelEn: 'Bone Fracture Trauma → Sympathetic Heart Rate Elevation',
    });
  }

  // Muscular → Respiratory & Digestive/Metabolic
  if (engine.muscleExertion === 'exercise' || engine.lacticAcid > 40) {
    links.push(
      {
        id: 'muscular-to-respiratory-o2',
        fromSystem: 'muscular',
        toSystem: 'respiratory',
        severity: engine.lacticAcid > 75 ? 'critical' : 'moderate',
        labelFa: 'فعالیت شدید عضلات ← افزایش نیاز اکسیژن و تندنفسی',
        labelEn: 'Muscular Exertion → Higher O₂ Demand & Elevated Breathing',
      },
      {
        id: 'muscular-to-digestive-glucose',
        fromSystem: 'muscular',
        toSystem: 'digestive',
        severity: 'moderate',
        labelFa: 'مصرف انرژی عضلانی ← افت قند خون و پاک‌سازی لاکتات در کبد',
        labelEn: 'Muscle Energy Drain → Glucose Use & Hepatic Lactate Clearance',
      },
    );
  }

  // Vessel Tear / Active Bleeding → Brain & Kidneys Hypoperfusion
  if (engine.vesselTearSeverity > 45) {
    const isSevere = engine.vesselTearSeverity > 60;
    links.push(
      {
        id: 'bleeding-to-brain',
        fromSystem: 'circulatory',
        toSystem: 'nervous',
        severity: isSevere ? 'critical' : 'moderate',
        labelFa: 'پارگی رگ و خونریزی ← افت فشار و کاهش خون‌رسانی مغز',
        labelEn: 'Vessel Tear & Bleeding → Cerebral Hypoperfusion',
      },
      {
        id: 'bleeding-to-kidneys',
        fromSystem: 'circulatory',
        toSystem: 'urinary',
        severity: isSevere ? 'critical' : 'moderate',
        labelFa: 'خونریزی فعال ← افت حجم خون و کاهش فیلتراسیون کلیه',
        labelEn: 'Active Bleeding → Lower Renal Perfusion & GFR Drop',
      },
    );
  }

  // Low Cardiac Output → Respiratory
  if (engine.cardiacOutputIndex < 70) {
    links.push({
      id: 'cardiac-to-respiratory-perfusion',
      fromSystem: 'circulatory',
      toSystem: 'respiratory',
      severity: engine.cardiacOutputIndex < 45 ? 'critical' : 'moderate',
      labelFa: 'افت برون‌ده قلبی ← کاهش خون‌رسانی ریوی و تندنفسی جبرانی',
      labelEn: 'Reduced Cardiac Output → Impaired Pulmonary Perfusion',
    });
  }

  // Respiratory Hypoxia → Cardiovascular & Nervous
  if (!engine.oxygenTherapyActive && (engine.oxygen < 94 || engine.lungEfficiency < 75)) {
    links.push({
      id: 'respiratory-to-circulatory-hypoxia',
      fromSystem: 'respiratory',
      toSystem: 'circulatory',
      severity: engine.oxygen < 84 ? 'critical' : 'moderate',
      labelFa: 'کم‌اکسیژنی تنفسی ← افزایش جبرانی ضربان قلب',
      labelEn: 'Respiratory Hypoxia → Compensatory Tachycardia',
    });
  }
  if (engine.oxygen < 89) {
    links.push({
      id: 'respiratory-to-nervous-hypoxia',
      fromSystem: 'respiratory',
      toSystem: 'nervous',
      severity: engine.oxygen < 82 ? 'critical' : 'moderate',
      labelFa: 'افت اکسیژن شریانی ← تنش هیپوکسیک سلول‌های مغز',
      labelEn: 'Arterial Hypoxia → Cerebral Oxygen Strain',
    });
  }

  // Nervous (Ischemia / Acute Stress) → Circulatory, Digestive & Reproductive
  if (engine.neuralCondition === 'ischemia' || engine.cerebralPerfusion < 65) {
    links.push({
      id: 'nervous-to-circulatory-ischemia',
      fromSystem: 'nervous',
      toSystem: 'circulatory',
      severity: 'critical',
      labelFa: 'ایسکمی مغزی ← اختلال تنظیم خودمختار ضربان قلب و فشار',
      labelEn: 'Cerebral Ischemia → Disrupted Autonomic Cardiac Control',
    });
  }
  if (engine.neuralCondition === 'stress' || engine.stressLevel > 55) {
    links.push({
      id: 'nervous-to-digestive-stress',
      fromSystem: 'nervous',
      toSystem: 'digestive',
      severity: engine.stressLevel > 80 ? 'critical' : 'moderate',
      labelFa: 'تحریک شدید سمپاتیک ← مهار حرکات دودی گوارش',
      labelEn: 'Sympathetic Overdrive → Suppressed Digestive Motility',
    });
  }
  if (engine.stressLevel > 75) {
    links.push({
      id: 'nervous-to-reproductive-hpg',
      fromSystem: 'nervous',
      toSystem: 'reproductive',
      severity: 'moderate',
      labelFa: 'استرس پایدار ← سرکوب محور هورمونی تولیدمثل (HPG)',
      labelEn: 'Severe Stress → Suppressed HPG Reproductive Axis',
    });
  }

  // Digestive / Metabolic Overload → Circulatory
  if (
    engine.metabolicStress >= 35 ||
    engine.bloodGlucose > 175 ||
    engine.liverDetoxLoad > 55
  ) {
    links.push({
      id: 'digestive-to-circulatory-metabolic',
      fromSystem: 'digestive',
      toSystem: 'circulatory',
      severity: engine.metabolicStress >= 65 ? 'critical' : 'moderate',
      labelFa: 'فشار متابولیک ← افزایش مقاومت عروق و بار کاری قلب',
      labelEn: 'Metabolic Overload → Higher Vascular Resistance & Cardiac Load',
    });
  }

  // Urinary / Renal Stone & Dehydration → Circulatory
  if (
    engine.kidneyStoneSeverity > 15 ||
    engine.hydrationLevel < 55 ||
    engine.bloodViscosity > 45
  ) {
    links.push({
      id: 'urinary-to-circulatory-viscosity',
      fromSystem: 'urinary',
      toSystem: 'circulatory',
      severity:
        engine.kidneyStoneSeverity > 60 || engine.bloodViscosity > 65
          ? 'critical'
          : 'moderate',
      labelFa: 'کم‌آبی / اختلال کلیوی ← افزایش غلظت خون و فشار بر قلب',
      labelEn: 'Renal/Fluid Deficit → Elevated Blood Viscosity & Cardiac Strain',
    });
  }

  // Immune / Fever → Circulatory, Urinary & Reproductive
  if (engine.infectionLevel > 25 || engine.temp > 38.2) {
    links.push({
      id: 'immune-to-circulatory-fever',
      fromSystem: 'immune',
      toSystem: 'circulatory',
      severity:
        engine.infectionLevel > 75 || engine.temp >= 39.2
          ? 'critical'
          : 'moderate',
      labelFa: 'عفونت و تب ← افزایش ضربان قلب و بار گردش خون',
      labelEn: 'Infection & Fever → Elevated Heart Rate & Cardiac Workload',
    });
  }
  if (engine.temp > 38.4) {
    links.push({
      id: 'immune-to-urinary-dehydration',
      fromSystem: 'immune',
      toSystem: 'urinary',
      severity: engine.temp >= 39.2 ? 'critical' : 'moderate',
      labelFa: 'تب بالا ← تعریق شدید، هدررفت آب و فشار بر کلیه‌ها',
      labelEn: 'High Fever → Accelerated Fluid Loss & Dehydration',
    });
  }
  if (engine.infectionLevel > 70) {
    links.push({
      id: 'immune-to-reproductive-hpg',
      fromSystem: 'immune',
      toSystem: 'reproductive',
      severity: 'moderate',
      labelFa: 'عفونت شدید سیستمیک ← سرکوب موقت هورمون‌های جنسی',
      labelEn: 'Severe Infection → Suppressed HPG Reproductive Hormones',
    });
  }

  // Endocrine → Circulatory, Respiratory & Digestive
  if (engine.adrenalineLevel > 45) {
    links.push({
      id: 'endocrine-to-circulatory-adrenaline',
      fromSystem: 'endocrine',
      toSystem: 'circulatory',
      severity: engine.adrenalineLevel > 80 ? 'critical' : 'moderate',
      labelFa: 'جهش آدرنالین ← افزایش فوری ضربان قلب و فشار شریانی',
      labelEn: 'Adrenaline Surge → Instant Heart Rate & BP Elevation',
    });
  }
  if (engine.adrenalineLevel > 50) {
    links.push({
      id: 'endocrine-to-respiratory-adrenaline',
      fromSystem: 'endocrine',
      toSystem: 'respiratory',
      severity: 'moderate',
      labelFa: 'آدرنالین بالا ← شتاب نرخ تنفس و اتساع راه‌های هوایی',
      labelEn: 'Adrenaline Surge → Elevated Respiratory Rate',
    });
  }
  if (engine.adrenalineLevel > 55) {
    links.push({
      id: 'endocrine-to-digestive-adrenaline',
      fromSystem: 'endocrine',
      toSystem: 'digestive',
      severity: 'moderate',
      labelFa: 'آدرنالین بالا ← کندشدن حرکات دودی و سرکوب گوارش',
      labelEn: 'Adrenaline Surge → Suppressed Digestion & Peristalsis',
    });
  }
  if (engine.thyroidLevel > 72) {
    links.push({
      id: 'endocrine-to-circulatory-thyroid',
      fromSystem: 'endocrine',
      toSystem: 'circulatory',
      severity: 'moderate',
      labelFa: 'پرکاری تیروئید ← شتاب سوخت‌وساز و افزایش ضربان قلب',
      labelEn: 'Hyperthyroidism → Accelerated Metabolism & Elevated HR',
    });
  }

  // Reproductive Sex-Hormone Deficit → Skeletal Protection
  if (
    (engine.sex === 'male' && engine.testosteroneLevel < 45) ||
    (engine.sex === 'female' && engine.estrogenLevel < 40)
  ) {
    links.push({
      id: 'reproductive-to-skeletal-density',
      fromSystem: 'reproductive',
      toSystem: 'skeletal',
      severity: 'moderate',
      labelFa: 'افت هورمون‌های جنسی ← کاهش حفاظت از تراکم استخوان',
      labelEn: 'Sex Hormone Deficit → Reduced Bone Density Protection',
    });
  }

  return links;
}

/**
 * Applies gentle, smoothly damped cross-system physiological couplings across all 11 systems.
 * Strictly a no-op at healthy baseline so homeostasis remains rock-solid at 100% with zero drift.
 */
export function applyWholeBodyDominoCoupling(
  engine: PhysiologyEngine,
  dt: number,
): void {
  const safeDt = clamp(dt, 0, 0.1);
  if (safeDt <= 0) return;

  const isArrest =
    engine.ecgRhythm === 'arrest' ||
    engine.status === 'arrest' ||
    engine.bpm <= 0;

  // 1. Integumentary → Immune & Urinary (severe skin wound / burn fluid loss & infection risk)
  if (engine.woundSeverity > 50) {
    const woundFactor = clamp((engine.woundSeverity - 50) / 50, 0, 1);
    const fluidFloor = engine.skinCondition === 'burn' ? 50 : 58;
    if (engine.hydrationLevel > fluidFloor) {
      engine.hydrationLevel = roundTo(
        clamp(
          pullToward(
            engine.hydrationLevel,
            fluidFloor,
            2.1 * (0.5 + 0.5 * woundFactor),
            safeDt,
          ),
          20,
          100,
        ),
        1,
      );
    }
    if (!engine.isHealingBoosted) {
      const targetImmune = 48 + 24 * woundFactor;
      if (engine.immuneActivation < targetImmune) {
        engine.immuneActivation = roundTo(
          clamp(
            pullToward(
              engine.immuneActivation,
              targetImmune,
              2.2 * (0.4 + 0.6 * woundFactor),
              safeDt,
            ),
            15,
            100,
          ),
          1,
        );
      }
      const targetInfectionRisk = 24 + 22 * woundFactor;
      if (engine.infectionLevel < targetInfectionRisk) {
        engine.infectionLevel = roundTo(
          clamp(
            pullToward(
              engine.infectionLevel,
              targetInfectionRisk,
              1.6 * (0.4 + 0.6 * woundFactor),
              safeDt,
            ),
            0,
            100,
          ),
          1,
        );
      }
    }
  }

  // 2. Immune / High Fever → Cardiovascular & Urinary (accelerated fluid loss & mild cardiac workload)
  if (engine.temp > 38.4) {
    const feverFactor = clamp((engine.temp - 38.4) / 1.4, 0, 1);
    const feverHydrationFloor = 52;
    if (engine.hydrationLevel > feverHydrationFloor) {
      engine.hydrationLevel = roundTo(
        clamp(
          pullToward(
            engine.hydrationLevel,
            feverHydrationFloor,
            1.8 * (0.45 + 0.55 * feverFactor),
            safeDt,
          ),
          20,
          100,
        ),
        1,
      );
    }
    if (!isArrest) {
      const targetFeverBpm = Math.min(148, engine.bpm + 7 + 8 * feverFactor);
      engine.bpm = roundTo(
        clamp(pullToward(engine.bpm, targetFeverBpm, 0.75, safeDt), 0, 220),
        1,
      );
    }
  }

  // 3. Endocrine → Digestive & Reproductive
  if (engine.adrenalineLevel > 55 && !isArrest) {
    const adrFactor = clamp((engine.adrenalineLevel - 55) / 45, 0, 1);
    const suppressedDigestive = 16;
    if (engine.digestiveActivity > suppressedDigestive) {
      engine.digestiveActivity = roundTo(
        clamp(
          pullToward(
            engine.digestiveActivity,
            suppressedDigestive,
            3.8 * (0.45 + 0.55 * adrFactor),
            safeDt,
          ),
          0,
          100,
        ),
        1,
      );
    }
    const adrenalineStressFloor = 58 + 16 * adrFactor;
    if (engine.stressLevel < adrenalineStressFloor) {
      engine.stressLevel = roundTo(
        clamp(
          pullToward(
            engine.stressLevel,
            adrenalineStressFloor,
            2.0 * (0.45 + 0.55 * adrFactor),
            safeDt,
          ),
          0,
          100,
        ),
        1,
      );
    }
  }

  // Sustained severe systemic stress or infection suppresses HPG reproductive axis
  if (engine.stressLevel > 75 || engine.infectionLevel > 70) {
    const stressDrive = clamp((engine.stressLevel - 75) / 25, 0, 1);
    const infectionDrive = clamp((engine.infectionLevel - 70) / 30, 0, 1);
    const hpgFactor = Math.max(stressDrive, infectionDrive);
    const hpgRate = 2.6 * (0.45 + 0.55 * hpgFactor);

    if (engine.sex === 'male') {
      const suppressedT = 34;
      if (engine.testosteroneLevel > suppressedT) {
        engine.testosteroneLevel = roundTo(
          clamp(
            pullToward(engine.testosteroneLevel, suppressedT, hpgRate, safeDt),
            12,
            100,
          ),
          1,
        );
      }
    } else {
      const suppressedE2 = 30;
      if (engine.estrogenLevel > suppressedE2) {
        engine.estrogenLevel = roundTo(
          clamp(
            pullToward(engine.estrogenLevel, suppressedE2, hpgRate, safeDt),
            12,
            100,
          ),
          1,
        );
      }
    }
  }

  // 4. Muscular → Respiratory & Metabolic (intense exertion consumes glucose/ATP & elevates RR/BPM)
  if (
    !isArrest &&
    (engine.muscleExertion === 'exercise' || engine.lacticAcid > 45)
  ) {
    const exertFactor =
      engine.muscleExertion === 'exercise'
        ? 0.65 + 0.35 * clamp(engine.lacticAcid / 100, 0, 1)
        : clamp((engine.lacticAcid - 45) / 55, 0, 1);

    const glucoseFloor = 76;
    if (engine.bloodGlucose > glucoseFloor) {
      engine.bloodGlucose = roundTo(
        clamp(
          pullToward(engine.bloodGlucose, glucoseFloor, 0.35 * exertFactor, safeDt),
          60,
          260,
        ),
        1,
      );
    }

    const energyFloor = 56;
    if (engine.cellularEnergy > energyFloor) {
      engine.cellularEnergy = roundTo(
        clamp(
          pullToward(engine.cellularEnergy, energyFloor, 1.4 * exertFactor, safeDt),
          15,
          100,
        ),
        1,
      );
    }

    const targetExertRR = 23 + 6 * exertFactor;
    if (engine.respiratoryRate < targetExertRR) {
      engine.respiratoryRate = roundTo(
        clamp(
          pullToward(engine.respiratoryRate, targetExertRR, 1.8 * exertFactor, safeDt),
          6,
          42,
        ),
        1,
      );
    }

    const targetExertBpm = 112 + 18 * exertFactor;
    if (engine.bpm < targetExertBpm) {
      engine.bpm = roundTo(
        clamp(
          pullToward(engine.bpm, targetExertBpm, 1.1 * exertFactor, safeDt),
          0,
          220,
        ),
        1,
      );
    }
  }

  // 5. Cardiovascular (Arrest / Severe Bleeding) → Whole-Body Systemic Hypoperfusion
  if (isArrest || engine.vesselTearSeverity > 60) {
    const severityFactor = isArrest
      ? 1.0
      : clamp((engine.vesselTearSeverity - 60) / 40, 0.35, 1.0);

    const o2Floor = isArrest ? 46 : 84;
    if (engine.oxygen > o2Floor) {
      engine.oxygen = roundTo(
        clamp(
          pullToward(
            engine.oxygen,
            o2Floor,
            (isArrest ? 0.9 : 1.5) * severityFactor,
            safeDt,
          ),
          40,
          100,
        ),
        1,
      );
    }

    const gfrFloor = isArrest ? 25 : 46;
    if (engine.renalFiltrationRate > gfrFloor) {
      engine.renalFiltrationRate = roundTo(
        clamp(
          pullToward(
            engine.renalFiltrationRate,
            gfrFloor,
            (isArrest ? 2.6 : 2.2) * severityFactor,
            safeDt,
          ),
          25,
          120,
        ),
        1,
      );
    }

    const energyFloor = isArrest ? 20 : 50;
    if (engine.cellularEnergy > energyFloor) {
      engine.cellularEnergy = roundTo(
        clamp(
          pullToward(
            engine.cellularEnergy,
            energyFloor,
            (isArrest ? 1.8 : 1.6) * severityFactor,
            safeDt,
          ),
          10,
          100,
        ),
        1,
      );
    }

    const brainFloor = isArrest ? 18 : 56;
    if (engine.cerebralPerfusion > brainFloor) {
      engine.cerebralPerfusion = roundTo(
        clamp(
          pullToward(
            engine.cerebralPerfusion,
            brainFloor,
            (isArrest ? 2.2 : 1.9) * severityFactor,
            safeDt,
          ),
          10,
          100,
        ),
        1,
      );
    }
  }
}
