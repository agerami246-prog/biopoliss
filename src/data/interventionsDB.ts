import type { BiologicalSystemId } from '../core/gameStore';
import { physiologyEngine } from '../core/physiology';

export type SystemId = BiologicalSystemId;

export type InterventionCategory =
  | 'nutrition'
  | 'medication'
  | 'exercise'
  | 'pathogen'
  | 'toxin'
  | 'obstruction'
  | 'trauma';

export type InterventionPolarity = 'heal' | 'harm';

export interface InterventionItem {
  id: string;
  category: InterventionCategory;
  polarity: InterventionPolarity;
  labelFa: string;
  labelEn: string;
  effectFa: string;
  effectEn: string;
  systemIds: SystemId[];
  focusAnatomyId?: string;
  execute: (engine: typeof physiologyEngine) => void;
}

export const INTERVENTION_CATEGORIES: readonly InterventionCategory[] = [
  'nutrition',
  'medication',
  'exercise',
  'pathogen',
  'toxin',
  'obstruction',
  'trauma',
] as const;

export const INTERVENTIONS_LIST: readonly InterventionItem[] = [
  // ─── 1. Nutrition ──────────────────────────────────────────────────────────
  {
    id: 'hydrate',
    category: 'nutrition',
    polarity: 'heal',
    labelFa: 'آبرسانی و نوشیدن آب',
    labelEn: 'Hydrate (Water Intake)',
    effectFa: 'افزایش آب بدن و تقویت نرخ فیلتراسیون کلیوی (GFR)',
    effectEn: 'Raises body hydration & boosts renal filtration (GFR)',
    systemIds: ['urinary', 'circulatory', 'digestive'],
    focusAnatomyId: 'kidneys',
    execute: (engine) => engine.triggerHydration(),
  },
  {
    id: 'healthy_meal',
    category: 'nutrition',
    polarity: 'heal',
    labelFa: 'وعده غذایی سالم',
    labelEn: 'Healthy Meal',
    effectFa: 'فعال‌سازی حرکات دودی گوارش، جریان صفرا و قند متعادل',
    effectEn: 'Stimulates peristalsis, bile flow & steady blood glucose',
    systemIds: ['digestive', 'endocrine'],
    focusAnatomyId: 'stomach',
    execute: (engine) => engine.triggerMealDigestion(),
  },
  {
    id: 'high_sugar_meal',
    category: 'nutrition',
    polarity: 'harm',
    labelFa: 'وعده پرقند و چرب',
    labelEn: 'High-Sugar / Fat Meal',
    effectFa: 'جهش شدید قند خون (هایپرگلیسمی) و فشار متابولیک',
    effectEn: 'Triggers rapid hyperglycemia & metabolic stress load',
    systemIds: ['digestive', 'endocrine', 'circulatory'],
    focusAnatomyId: 'pancreas',
    execute: (engine) => engine.triggerGlucoseSpike(),
  },
  {
    id: 'calcium_bone_boost',
    category: 'nutrition',
    polarity: 'heal',
    labelFa: 'تقویت کلسیم و استخوان',
    labelEn: 'Calcium & Bone Boost',
    effectFa: 'فعال‌سازی استئوبلاست‌ها برای ترمیم شکستگی و افزایش تراکم',
    effectEn: 'Activates osteoblasts to restore density & heal fractures',
    systemIds: ['skeletal', 'muscular'],
    focusAnatomyId: 'osteoblast',
    execute: (engine) => engine.strengthenBones(),
  },

  // ─── 2. Medication ─────────────────────────────────────────────────────────
  {
    id: 'insulin_dose',
    category: 'medication',
    polarity: 'heal',
    labelFa: 'دوز انسولین',
    labelEn: 'Insulin Dose',
    effectFa: 'کاهش فوری قند خون بالا و افزایش انرژی سلولی (ATP)',
    effectEn: 'Rapidly lowers blood glucose & boosts cellular ATP uptake',
    systemIds: ['endocrine', 'digestive'],
    focusAnatomyId: 'insulin_hormone',
    execute: (engine) => engine.injectInsulinDose(),
  },
  {
    id: 'bronchodilator_o2',
    category: 'medication',
    polarity: 'heal',
    labelFa: 'گشادکننده برونش و اکسیژن',
    labelEn: 'Bronchodilator & O₂',
    effectFa: 'رفع اسپاسم راه‌های هوایی و احیای سریع اکسیژن خون',
    effectEn: 'Relaxes bronchospasm & rapidly restores blood SpO₂',
    systemIds: ['respiratory', 'circulatory'],
    focusAnatomyId: 'bronchodilator_o2',
    execute: (engine) => engine.applyBronchodilatorAndOxygen(),
  },
  {
    id: 'stone_relief_hydrate',
    category: 'medication',
    polarity: 'heal',
    labelFa: 'آبرسانی و دفع سنگ کلیه',
    labelEn: 'Hydrate & Stone Relief',
    effectFa: 'دفع سنگ ادراری، رقیق‌سازی خون و بازگشت عملکرد کلیه',
    effectEn: 'Clears kidney stone, lowers viscosity & restores GFR',
    systemIds: ['urinary', 'circulatory'],
    focusAnatomyId: 'renal_hydration_therapy',
    execute: (engine) => engine.treatKidneyStoneAndHydrate(),
  },
  {
    id: 'clear_infection_antibiotic',
    category: 'medication',
    polarity: 'heal',
    labelFa: 'آنتی‌بیوتیک و پاکسازی عفونت',
    labelEn: 'Clear Infection / Antibiotic',
    effectFa: 'پاکسازی پاتوژن‌ها، فروکش تب و کنترل التهاب ایمنی',
    effectEn: 'Eliminates pathogens, reduces fever & calms infection',
    systemIds: ['immune', 'circulatory'],
    focusAnatomyId: 'lymph_nodes',
    execute: (engine) => engine.resolveInfectionAndBoostImmunity(),
  },
  {
    id: 'coagulate_fibrin',
    category: 'medication',
    polarity: 'heal',
    labelFa: 'انعقاد خون (شبکه فیبرین)',
    labelEn: 'Coagulate (Fibrin)',
    effectFa: 'تسریع آبشار انعقادی برای بستن پارگی دیواره رگ',
    effectEn: 'Accelerates fibrin mesh formation to seal vessel tears',
    systemIds: ['circulatory', 'integumentary'],
    focusAnatomyId: 'fibrin_mesh',
    execute: (engine) => engine.activateCoagulationCascade(),
  },
  {
    id: 'stent_clear_plaque',
    category: 'medication',
    polarity: 'heal',
    labelFa: 'استنت‌گذاری و رفع پلاک',
    labelEn: 'Stent & Clear Plaque',
    effectFa: 'بازگشایی مجرای رگ، پاکسازی لخته و احیای جریان خون',
    effectEn: 'Expands narrowed lumen, clears clots & restores perfusion',
    systemIds: ['circulatory'],
    focusAnatomyId: 'coronary_stent',
    execute: (engine) => engine.deployStentAndClear(),
  },
  {
    id: 'balance_hormones',
    category: 'medication',
    polarity: 'heal',
    labelFa: 'تنظیم و تعادل هورمون‌ها',
    labelEn: 'Balance Hormones',
    effectFa: 'بازگشت آدرنالین، تیروئید و هورمون‌های جنسی به تعادل',
    effectEn: 'Normalizes adrenaline, thyroid & sex hormone profiles',
    systemIds: ['endocrine', 'reproductive'],
    focusAnatomyId: 'thyroid',
    execute: (engine) => engine.restoreHormonalBalance(),
  },
  {
    id: 'calm_sedative',
    category: 'medication',
    polarity: 'heal',
    labelFa: 'آرام‌بخش و احیای عصبی',
    labelEn: 'Calm / Sedative',
    effectFa: 'کاهش استرس سمپاتیک و بازیابی خون‌رسانی مغز',
    effectEn: 'Calms sympathetic overdrive & restores cerebral perfusion',
    systemIds: ['nervous', 'circulatory'],
    focusAnatomyId: 'sedative_neuroprotection',
    execute: (engine) => engine.applySedativeAndRestore(),
  },
  {
    id: 'cpr_defib',
    category: 'medication',
    polarity: 'heal',
    labelFa: 'شوک احیا و بازگشت ریتم',
    labelEn: 'Defibrillation & CPR',
    effectFa: 'احیای قلب از ایست یا آریتمی به ریتم سینوسی پایدار',
    effectEn: 'Restores stable sinus rhythm from arrest or arrhythmia',
    systemIds: ['circulatory', 'respiratory'],
    focusAnatomyId: 'heart',
    execute: (engine) => engine.restoreSinusRhythm(),
  },
  {
    id: 'skin_repair',
    category: 'medication',
    polarity: 'heal',
    labelFa: 'ترمیم بافت پوست',
    labelEn: 'Skin Tissue Repair',
    effectFa: 'تسریع بازسازی اپیدرم و ترمیم زخم و سوختگی',
    effectEn: 'Accelerates epidermal regeneration of cuts & burns',
    systemIds: ['integumentary'],
    focusAnatomyId: 'epidermis',
    execute: (engine) => engine.healSkin(),
  },

  // ─── 3. Exercise ───────────────────────────────────────────────────────────
  {
    id: 'active_exercise',
    category: 'exercise',
    polarity: 'heal',
    labelFa: 'تمرین ورزشی و فعالیت عضلانی',
    labelEn: 'Active Exercise',
    effectFa: 'افزایش ضربان قلب، نرخ تنفس و مصرف انرژی عضلانی',
    effectEn: 'Elevates heart rate, respiration & active ATP expenditure',
    systemIds: ['muscular', 'circulatory', 'respiratory'],
    focusAnatomyId: 'pectorals',
    execute: (engine) => engine.startExercise(),
  },
  {
    id: 'rest_recovery',
    category: 'exercise',
    polarity: 'heal',
    labelFa: 'استراحت و ریکاوری',
    labelEn: 'Rest & Recovery',
    effectFa: 'پاکسازی اسید لاکتیک، بازسازی ATP و آرام‌شدن ضربان',
    effectEn: 'Clears lactic acid, rebuilds ATP & calms heart rate',
    systemIds: ['muscular', 'circulatory', 'nervous'],
    focusAnatomyId: 'myofibril',
    execute: (engine) => engine.restAndRecover(),
  },
  {
    id: 'peak_health_conditioning',
    category: 'exercise',
    polarity: 'heal',
    labelFa: 'بهینه‌سازی (اوج سلامت)',
    labelEn: 'Peak Health Boost',
    effectFa: 'ظرفیت ریوی بالا، ضربان ورزشکاری و ایمنی مقاوم',
    effectEn: 'High lung capacity, athletic HR & strong immunity',
    systemIds: ['circulatory', 'respiratory', 'muscular', 'immune'],
    focusAnatomyId: 'heart',
    execute: (engine) => engine.activatePeakHealth(),
  },
  {
    id: 'muscle_fatigue',
    category: 'exercise',
    polarity: 'harm',
    labelFa: 'خستگی شدید و اسید لاکتیک',
    labelEn: 'Muscle Fatigue',
    effectFa: 'تخلیه ATP عضلات و افت pH بر اثر تجمع لاکتات',
    effectEn: 'Depletes muscle ATP & triggers localized lactic acidosis',
    systemIds: ['muscular', 'circulatory'],
    focusAnatomyId: 'muscle_fatigue',
    execute: (engine) => engine.triggerMuscleFatigue(),
  },

  // ─── 4. Pathogen ───────────────────────────────────────────────────────────
  {
    id: 'inject_bacteria',
    category: 'pathogen',
    polarity: 'harm',
    labelFa: 'تزریق باکتری',
    labelEn: 'Inject Bacteria',
    effectFa: 'ایجاد عفونت باکتریایی، تب و فعال‌سازی نوتروفیل‌ها',
    effectEn: 'Triggers bacterial infection, fever & phagocyte response',
    systemIds: ['immune', 'circulatory'],
    focusAnatomyId: 'bacteria_pathogen',
    execute: (engine) => engine.injectBacteria(),
  },
  {
    id: 'inject_virus',
    category: 'pathogen',
    polarity: 'harm',
    labelFa: 'تزریق ویروس',
    labelEn: 'Inject Virus',
    effectFa: 'تکثیر ویروسی، تب بالا و پاسخ گسترده لنفوسیت‌ها',
    effectEn: 'Triggers viral replication, high fever & lymphocyte surge',
    systemIds: ['immune', 'respiratory'],
    focusAnatomyId: 'virus_pathogen',
    execute: (engine) => engine.injectVirus(),
  },
  {
    id: 'systemic_infection',
    category: 'pathogen',
    polarity: 'harm',
    labelFa: 'عفونت سیستمیک گسترده',
    labelEn: 'Systemic Infection',
    effectFa: 'تهاجم شدید پاتوژن در بدن و واکنش التهابی بحرانی',
    effectEn: 'Widespread systemic infection & acute immune mobilization',
    systemIds: ['immune', 'circulatory', 'respiratory'],
    focusAnatomyId: 'lymph_nodes',
    execute: (engine) => engine.triggerSystemicInfection(),
  },

  // ─── 5. Toxin ──────────────────────────────────────────────────────────────
  {
    id: 'liver_toxin',
    category: 'toxin',
    polarity: 'harm',
    labelFa: 'سم کبدی و مسمومیت',
    labelEn: 'Liver Toxin / Poisoning',
    effectFa: 'افزایش شدید بار سم‌زدایی کبد و فشار متابولیک',
    effectEn: 'Spikes hepatic detox load & systemic metabolic stress',
    systemIds: ['digestive', 'urinary'],
    focusAnatomyId: 'liver',
    execute: (engine) => engine.triggerLiverDetox(),
  },
  {
    id: 'smoke_exposure',
    category: 'toxin',
    polarity: 'harm',
    labelFa: 'استنشاق دود و آلاینده',
    labelEn: 'Smoke Exposure',
    effectFa: 'رسوب دوده در حبابچه‌ها، افت راندمان ریه و کاهش SpO₂',
    effectEn: 'Coats alveoli with smoke tar, lowering efficiency & SpO₂',
    systemIds: ['respiratory', 'circulatory'],
    focusAnatomyId: 'smoke_tar',
    execute: (engine) => engine.triggerSmokeExposure(),
  },
  {
    id: 'severe_dehydration',
    category: 'toxin',
    polarity: 'harm',
    labelFa: 'کم‌آبی شدید بدن',
    labelEn: 'Severe Dehydration',
    effectFa: 'افت آب بدن و فیلتراسیون کلیوی همراه با افزایش غلظت خون',
    effectEn: 'Drops hydration & GFR while raising blood viscosity',
    systemIds: ['urinary', 'circulatory', 'integumentary'],
    focusAnatomyId: 'kidneys',
    execute: (engine) => engine.triggerDehydration(),
  },

  // ─── 6. Obstruction ────────────────────────────────────────────────────────
  {
    id: 'atherosclerosis_plaque',
    category: 'obstruction',
    polarity: 'harm',
    labelFa: 'پلاک تصلب شرایین',
    labelEn: 'Atherosclerosis Plaque',
    effectFa: 'تنگی دیواره رگ، افزایش فشار خون و بار کاری قلب',
    effectEn: 'Narrows arterial lumen, elevating blood pressure & strain',
    systemIds: ['circulatory'],
    focusAnatomyId: 'plaque',
    execute: (engine) => engine.addAtherosclerosisPlaque(),
  },
  {
    id: 'blood_clot',
    category: 'obstruction',
    polarity: 'harm',
    labelFa: 'لخته خون (ترومبوز)',
    labelEn: 'Blood Clot (Thrombosis)',
    effectFa: 'انسداد حاد عروق، جهش فشار و افت شدید برون‌ده قلبی',
    effectEn: 'Acute vascular occlusion causing critical BP & low output',
    systemIds: ['circulatory', 'respiratory'],
    focusAnatomyId: 'thrombus',
    execute: (engine) => engine.triggerThrombosis(),
  },
  {
    id: 'asthma_bronchoconstriction',
    category: 'obstruction',
    polarity: 'harm',
    labelFa: 'تنگی برونش (آسم)',
    labelEn: 'Asthma Bronchoconstriction',
    effectFa: 'اسپاسم حاد مجاری هوایی و افت خطرناک اکسیژن خون',
    effectEn: 'Severe airway constriction causing acute hypoxia',
    systemIds: ['respiratory', 'circulatory'],
    focusAnatomyId: 'asthma_bronchospasm',
    execute: (engine) => engine.triggerAsthmaAttack(),
  },
  {
    id: 'kidney_stone',
    category: 'obstruction',
    polarity: 'harm',
    labelFa: 'سنگ کلیه',
    labelEn: 'Kidney Stone',
    effectFa: 'انسداد مجرای ادراری، افت فیلتراسیون و غلظت بالای خون',
    effectEn: 'Obstructs urinary tract, reducing GFR & thickening blood',
    systemIds: ['urinary', 'circulatory'],
    focusAnatomyId: 'kidney_stone',
    execute: (engine) => engine.triggerKidneyStone(),
  },

  // ─── 7. Trauma ─────────────────────────────────────────────────────────────
  {
    id: 'skin_burn',
    category: 'trauma',
    polarity: 'harm',
    labelFa: 'سوختگی و زخم پوست',
    labelEn: 'Skin Burn / Wound',
    effectFa: 'آسیب حرارتی اپیدرم، افزایش دمای بدن و پاسخ ترمیمی',
    effectEn: 'Inflicts thermal skin injury, raising temp & repair load',
    systemIds: ['integumentary', 'immune'],
    focusAnatomyId: 'epidermis',
    execute: (engine) => engine.inflictSkinBurn(),
  },
  {
    id: 'bone_fracture',
    category: 'trauma',
    polarity: 'harm',
    labelFa: 'شکستگی استخوان',
    labelEn: 'Bone Fracture',
    effectFa: 'ترک ساختاری استخوان، استرس ضربان و آغاز تشکیل کالوس',
    effectEn: 'Structural fracture triggering stress & callus repair',
    systemIds: ['skeletal', 'muscular'],
    focusAnatomyId: 'fracture',
    execute: (engine) => engine.inflictFracture(),
  },
  {
    id: 'vessel_wall_tear',
    category: 'trauma',
    polarity: 'harm',
    labelFa: 'پارگی دیواره رگ',
    labelEn: 'Vessel Wall Tear',
    effectFa: 'خونریزی فعال، افت فشار سیستولیک و تاکی‌کاردی جبرانی',
    effectEn: 'Active hemorrhage causing hypotension & rapid heart rate',
    systemIds: ['circulatory'],
    focusAnatomyId: 'platelets',
    execute: (engine) => engine.triggerVesselTear(),
  },
  {
    id: 'cardiac_arrest',
    category: 'trauma',
    polarity: 'harm',
    labelFa: 'ایست قلبی',
    labelEn: 'Cardiac Arrest',
    effectFa: 'توقف پمپاژ قلب، خط صاف ECG و وضعیت بحرانی فوری',
    effectEn: 'Halts cardiac output with flatline ECG & critical arrest',
    systemIds: ['circulatory', 'respiratory', 'nervous'],
    focusAnatomyId: 'heart',
    execute: (engine) => engine.triggerCardiacArrest(),
  },
  {
    id: 'cerebral_ischemia',
    category: 'trauma',
    polarity: 'harm',
    labelFa: 'سکته مغزی (ایسکمی)',
    labelEn: 'Cerebral Ischemia (Stroke)',
    effectFa: 'افت بحرانی خون‌رسانی مغز و کاهش فعالیت سیناپسی',
    effectEn: 'Critically drops cerebral perfusion & neural signaling',
    systemIds: ['nervous', 'circulatory'],
    focusAnatomyId: 'cerebral_ischemia',
    execute: (engine) => engine.triggerBrainIschemia(),
  },
  {
    id: 'adrenaline_surge',
    category: 'trauma',
    polarity: 'harm',
    labelFa: 'جهش آدرنالین و استرس حاد',
    labelEn: 'Adrenaline Surge / Stress',
    effectFa: 'پاسخ ستیز و گریز با جهش ضربان، فشار خون و تنفس',
    effectEn: 'Fight-or-flight surge spiking BPM, blood pressure & RR',
    systemIds: ['endocrine', 'nervous', 'circulatory'],
    focusAnatomyId: 'adrenaline_hormone',
    execute: (engine) => engine.triggerAdrenalineSurge(),
  },
  {
    id: 'sex_hormone_imbalance',
    category: 'trauma',
    polarity: 'harm',
    labelFa: 'اختلال هورمون‌های جنسی',
    labelEn: 'Sex Hormone Imbalance',
    effectFa: 'افت هورمون‌های تولیدمثل با اثر دومینویی بر استخوان و انرژی',
    effectEn: 'Drops reproductive hormones affecting bone & metabolism',
    systemIds: ['reproductive', 'endocrine', 'skeletal'],
    focusAnatomyId: 'endocrine',
    execute: (engine) => engine.triggerSexHormoneImbalance(),
  },
];

const CORE_FALLBACK_IDS: readonly string[] = [
  'peak_health_conditioning',
  'hydrate',
  'healthy_meal',
  'active_exercise',
  'rest_recovery',
  'asthma_bronchoconstriction',
  'blood_clot',
  'inject_bacteria',
  'adrenaline_surge',
];

export function getInterventionsByCategory(
  category: InterventionCategory,
): InterventionItem[] {
  return INTERVENTIONS_LIST.filter((item) => item.category === category);
}

/**
 * Returns the top context-matched interventions for the user's currently focused
 * organ/system (prioritizing primary system targets with a balanced heal/harm mix),
 * or a curated whole-body core set when no specific system is active.
 */
export function getRecommendedInterventions(
  activeSystemId: SystemId | null,
): InterventionItem[] {
  const isBodyHealthy =
    physiologyEngine.status === 'healthy' && !physiologyEngine.isDeceased;
  const peakHealthItem = INTERVENTIONS_LIST.find(
    (item) => item.id === 'peak_health_conditioning',
  );

  if (!activeSystemId) {
    const ids = isBodyHealthy
      ? CORE_FALLBACK_IDS.slice(0, 8)
      : CORE_FALLBACK_IDS.filter((id) => id !== 'peak_health_conditioning');
    return ids
      .map((id) => INTERVENTIONS_LIST.find((item) => item.id === id))
      .filter((item): item is InterventionItem => Boolean(item));
  }

  const primaryMatches = INTERVENTIONS_LIST.filter(
    (item) => item.systemIds[0] === activeSystemId,
  );
  const secondaryMatches = INTERVENTIONS_LIST.filter(
    (item) =>
      item.systemIds[0] !== activeSystemId &&
      item.systemIds.includes(activeSystemId),
  );

  // Interleave harm & heal within primary matches for immediate cause-and-effect testing
  const combined = [...primaryMatches, ...secondaryMatches];
  const healItems = combined.filter((item) => item.polarity === 'heal');
  const harmItems = combined.filter((item) => item.polarity === 'harm');

  const balanced: InterventionItem[] = [];
  const maxLen = Math.max(healItems.length, harmItems.length);
  for (let i = 0; i < maxLen && balanced.length < 8; i += 1) {
    if (harmItems[i] && balanced.length < 8) {
      balanced.push(harmItems[i]);
    }
    if (healItems[i] && balanced.length < 8) {
      balanced.push(healItems[i]);
    }
  }

  // Ensure even niche systems (e.g., reproductive) always show at least 4 useful actions
  if (balanced.length < 4) {
    for (const fallbackId of CORE_FALLBACK_IDS) {
      if (balanced.length >= 4) break;
      const candidate = INTERVENTIONS_LIST.find((i) => i.id === fallbackId);
      if (candidate && !balanced.some((existing) => existing.id === candidate.id)) {
        balanced.push(candidate);
      }
    }
  }

  // Phase 53: Always surface Peak Health Conditioning in recommended actions when body is healthy
  if (
    isBodyHealthy &&
    peakHealthItem &&
    !balanced.some((item) => item.id === peakHealthItem.id)
  ) {
    if (balanced.length >= 8) {
      balanced.pop();
    }
    balanced.unshift(peakHealthItem);
  }

  return balanced;
}
