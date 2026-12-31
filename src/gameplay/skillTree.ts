export type SkillBranchId = 'oxygen_speed' | 'antibody_power' | 'lung_capacity';

export type SkillLevels = Record<SkillBranchId, number>;

export const SKILL_MAX_LEVEL = 3;

export const SKILL_LEVEL_COSTS: readonly [number, number, number] = [
  150,
  300,
  500,
] as const;

export interface SkillLevelSpec {
  level: 1 | 2 | 3;
  cost: number;
  titleFa: string;
  titleEn: string;
  effectFa: string;
  effectEn: string;
  factFa: string;
  factEn: string;
}

export interface SkillBranchSpec {
  id: SkillBranchId;
  nameFa: string;
  nameEn: string;
  subtitleFa: string;
  subtitleEn: string;
  accent: 'crimson' | 'cyan' | 'emerald';
  levels: readonly [SkillLevelSpec, SkillLevelSpec, SkillLevelSpec];
}

export interface SkillModifiers {
  rbcSpeedMult: number;
  rbcBoostCooldownMult: number;
  valveBonusSeconds: number;
  o2PickupRadiusMult: number;
  wbcRangeMult: number;
  wbcTissueHealMult: number;
  wbcTissueDrainMult: number;
  abilityCooldownMult: number;
  bonusSeconds: number;
  drainReductionMult: number;
  plateletRangeMult: number;
}

export function createDefaultSkillLevels(): SkillLevels {
  return {
    oxygen_speed: 0,
    antibody_power: 0,
    lung_capacity: 0,
  };
}

export function clampSkillLevel(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return 0;
  }
  return Math.min(SKILL_MAX_LEVEL, Math.max(0, Math.floor(value)));
}

export const SKILL_BRANCHES: readonly SkillBranchSpec[] = [
  {
    id: 'oxygen_speed',
    nameFa: 'سرعت اکسیژن‌رسانی',
    nameEn: 'Oxygen Delivery Speed',
    subtitleFa: 'گلبول قرمز · حمل O₂ و عبور از قلب',
    subtitleEn: 'Red Blood Cell · O₂ Transport & Valve Flow',
    accent: 'crimson',
    levels: [
      {
        level: 1,
        cost: 150,
        titleFa: 'هموگلوبین پرظرفیت',
        titleEn: 'High-Affinity Hemoglobin',
        effectFa: '+۱۵٪ سرعت گلبول قرمز و توربوی جریان سریع‌تر',
        effectEn: '+15% RBC speed & faster Flow Boost',
        factFa:
          'هر گلبول قرمز حدود ۲۷۰ میلیون مولکول هموگلوبین دارد و شکل مقعرالطرفین آن سطح تماس با اکسیژن را به حداکثر می‌رساند.',
        factEn:
          'Each red blood cell holds ~270 million hemoglobin molecules; its biconcave disc shape maximizes oxygen diffusion.',
      },
      {
        level: 2,
        cost: 300,
        titleFa: 'جریان آرام شریانی',
        titleEn: 'Laminar Arterial Flow',
        effectFa: '+۲۵٪ سرعت گلبول قرمز و +۱ ثانیه پاداش عبور از دریچه',
        effectEn: '+25% RBC speed & +1s valve pass bonus',
        factFa:
          'گلبول‌های قرمز انعطاف‌پذیرند و می‌توانند از مویرگ‌هایی باریک‌تر از قطر خودشان عبور کنند.',
        factEn:
          'Red blood cells deform elastically to squeeze through capillaries narrower than their own diameter.',
      },
      {
        level: 3,
        cost: 500,
        titleFa: 'توربوی ۲و۳-بی‌پی‌جی',
        titleEn: '2,3-BPG Oxygen Release',
        effectFa: '+۳۵٪ سرعت گلبول قرمز و شعاع جذب O₂ گسترده‌تر',
        effectEn: '+35% RBC speed & wider O₂ pickup radius',
        factFa:
          'مولکول ۲و۳-بی‌پی‌جی در عضلات فعال باعث می‌شود هموگلوبین اکسیژن را دقیقاً جایی که نیاز بیشتر است سریع‌تر آزاد کند.',
        factEn:
          '2,3-BPG prompts hemoglobin to unload oxygen faster inside actively working muscles and brain tissue.',
      },
    ],
  },
  {
    id: 'antibody_power',
    nameFa: 'قدرت آنتی‌بادی و ایمنی',
    nameEn: 'Antibody & Immune Power',
    subtitleFa: 'نوتروفیل · کموتاکسی و فاگوسیتوز',
    subtitleEn: 'Neutrophil · Chemotaxis & Phagocytosis',
    accent: 'cyan',
    levels: [
      {
        level: 1,
        cost: 150,
        titleFa: 'ردیابی کموتاکسی',
        titleEn: 'Enhanced Chemotaxis',
        effectFa: '+۲۰٪ برد ضربه فاگوسیتوز',
        effectEn: '+20% phagocytosis strike range',
        factFa:
          'نوتروفیل‌ها با گیرنده‌های شیمیایی سطح غشا، رد مولکول‌های التهابی باکتری را تا قلب بافت عفونی دنبال می‌کنند.',
        factEn:
          'Neutrophils use surface chemokine receptors to track inflammatory gradients directly to infection sites.',
      },
      {
        level: 2,
        cost: 300,
        titleFa: 'نشانه‌گذاری اپسونین',
        titleEn: 'Opsonin Antibody Tagging',
        effectFa: '+۲۵٪ ترمیم بافت هنگام بلع و کاهش افت سلامت بافت',
        effectEn: '+25% tissue recovery on engulf & slower tissue drain',
        factFa:
          'آنتی‌بادی‌ها با چسبیدن به سطح پاتوژن (اپسونیزاسیون)، آن را برای بلع سریع‌تر توسط گلبول سفید علامت‌گذاری می‌کنند.',
        factEn:
          'Antibodies coat pathogens (opsonization), tagging them for rapid recognition and engulfment by phagocytes.',
      },
      {
        level: 3,
        cost: 500,
        titleFa: 'تور نوتروفیلی (NETs)',
        titleEn: 'Neutrophil Extracellular Traps',
        effectFa: '+۳۵٪ شعاع پالس و بازیابی سریع‌تر قدرت ویژه',
        effectEn: '+35% pulse radius & faster ability cooldown',
        factFa:
          'نوتروفیل‌ها در عفونت‌های شدید می‌توانند توری از رشته‌های DNA به نام NETs پرتاب کنند تا باکتری‌ها را در جا متوقف کنند.',
        factEn:
          'In severe infections, neutrophils can cast DNA webs called NETs to immobilize and neutralize bacteria.',
      },
    ],
  },
  {
    id: 'lung_capacity',
    nameFa: 'ظرفیت ریه و هموستاز',
    nameEn: 'Lung Capacity & Hemostasis',
    subtitleFa: 'ریه و پلاکت · زمان ماموریت و مهار خونریزی',
    subtitleEn: 'Lungs & Platelet · Timer & Hemostasis',
    accent: 'emerald',
    levels: [
      {
        level: 1,
        cost: 150,
        titleFa: 'حجم جاری بیشتر',
        titleEn: 'Deeper Tidal Volume',
        effectFa: '+۵ ثانیه زمان ماموریت و ۱۵٪ کاهش خونریزی پارگی رگ',
        effectEn: '+5s mission timer & -15% vessel tear blood drain',
        factFa:
          'سطح کل حبابچه‌های دو ریه انسان حدود ۷۰ متر مربع است — تقریباً به‌اندازه یک زمین تنیس!',
        factEn:
          'The total surface area of human lung alveoli is roughly 70 m²—nearly the size of a tennis court.',
      },
      {
        level: 2,
        cost: 300,
        titleFa: 'سورفاکتانت ریوی',
        titleEn: 'Pulmonary Surfactant',
        effectFa: '+۹ ثانیه زمان ماموریت و برد گسترده‌تر اتصال فیبرین پلاکت',
        effectEn: '+9s mission timer & wider Platelet fibrin anchor range',
        factFa:
          'ماده سورفاکتانت با کاهش کشش سطحی، مانع چسبیدن دیواره حبابچه‌ها به هم هنگام بازدم می‌شود.',
        factEn:
          'Pulmonary surfactant reduces surface tension so tiny alveoli stay open during exhalation.',
      },
      {
        level: 3,
        cost: 500,
        titleFa: 'آبشار انعقادی سریع',
        titleEn: 'Rapid Coagulation Cascade',
        effectFa: '+۱۴ ثانیه زمان ماموریت و ۳۰٪ کاهش خونریزی',
        effectEn: '+14s mission timer & -30% blood drain',
        factFa:
          'فاکتور فون ویلبراند مثل یک پل زیستی عمل می‌کند و پلاکت‌ها را حتی در جریان پرسرعت خون به محل پارگی رگ می‌چسباند.',
        factEn:
          'von Willebrand factor acts as a molecular bridge anchoring platelets to torn vessels even under high blood flow.',
      },
    ],
  },
] as const;

export function getNextSkillCost(currentLevel: number): number | null {
  const clamped = clampSkillLevel(currentLevel);
  if (clamped >= SKILL_MAX_LEVEL) {
    return null;
  }
  return SKILL_LEVEL_COSTS[clamped];
}

export function hasAffordableSkillUpgrade(
  bioPoints: number,
  levels: SkillLevels,
): boolean {
  for (let i = 0; i < SKILL_BRANCHES.length; i += 1) {
    const branchId = SKILL_BRANCHES[i].id;
    const nextCost = getNextSkillCost(levels[branchId]);
    if (nextCost !== null && bioPoints >= nextCost) {
      return true;
    }
  }
  return false;
}

export function createDefaultSkillModifiers(): SkillModifiers {
  return {
    rbcSpeedMult: 1,
    rbcBoostCooldownMult: 1,
    valveBonusSeconds: 0,
    o2PickupRadiusMult: 1,
    wbcRangeMult: 1,
    wbcTissueHealMult: 1,
    wbcTissueDrainMult: 1,
    abilityCooldownMult: 1,
    bonusSeconds: 0,
    drainReductionMult: 1,
    plateletRangeMult: 1,
  };
}

/**
 * Zero-allocation in-place modifier computation for WebGL render & mission loops.
 */
export function fillSkillModifiers(
  levels: SkillLevels,
  out: SkillModifiers,
): SkillModifiers {
  const oxLv = clampSkillLevel(levels.oxygen_speed);
  const abLv = clampSkillLevel(levels.antibody_power);
  const lcLv = clampSkillLevel(levels.lung_capacity);

  out.rbcSpeedMult =
    oxLv >= 3 ? 1.35 : oxLv === 2 ? 1.25 : oxLv === 1 ? 1.15 : 1.0;
  out.rbcBoostCooldownMult = oxLv >= 1 ? 0.82 : 1.0;
  out.valveBonusSeconds = oxLv >= 2 ? 1 : 0;
  out.o2PickupRadiusMult = oxLv >= 3 ? 1.28 : 1.0;

  out.wbcRangeMult = abLv >= 3 ? 1.35 : abLv >= 1 ? 1.2 : 1.0;
  out.wbcTissueHealMult = abLv >= 2 ? 1.25 : 1.0;
  out.wbcTissueDrainMult = abLv >= 2 ? 0.8 : 1.0;
  out.abilityCooldownMult = abLv >= 3 ? 0.78 : 1.0;

  out.bonusSeconds =
    lcLv >= 3 ? 14 : lcLv === 2 ? 9 : lcLv === 1 ? 5 : 0;
  out.drainReductionMult =
    lcLv >= 3 ? 0.7 : lcLv >= 1 ? 0.85 : 1.0;
  out.plateletRangeMult = lcLv >= 2 ? 1.28 : 1.0;

  return out;
}

export function computeSkillModifiers(levels: SkillLevels): SkillModifiers {
  return fillSkillModifiers(levels, createDefaultSkillModifiers());
}
