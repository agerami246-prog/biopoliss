import type { SystemId } from '../core/gameStore';
import type { physiologyEngine } from '../core/physiology';

export type ScenarioDifficulty = 'easy' | 'medium' | 'hard';

export interface ScenarioConfig {
  id: string;
  difficulty: ScenarioDifficulty;
  titleFa: string;
  titleEn: string;
  briefFa: string;
  briefEn: string;
  objectiveFa: string;
  objectiveEn: string;
  hintFa: string;
  hintEn: string;
  focusSystemId: SystemId;
  focusAnatomyId: string;
  recommendedScale: 'macro' | 'meso' | 'micro';
  setup: (engine: typeof physiologyEngine) => void;
  checkWin: (engine: typeof physiologyEngine) => boolean;
}

/**
 * Phase 54: 8 Interactive Clinical Scenarios wired directly to the live
 * PhysiologyEngine for Rescue or Observe-Cascade gameplay (fa / en).
 */
export const SCENARIOS: readonly ScenarioConfig[] = [
  {
    id: 'coronary_obstruction',
    difficulty: 'hard',
    titleFa: 'انسداد کرونری و لخته خون',
    titleEn: 'Coronary Plaque & Thrombosis',
    briefFa:
      'پلاک چربی و ترومبوز حاد مجرای شریان را مسدود کرده‌اند؛ فشار خون به شدت بالا رفته و اکسیژن‌رسانی در حال افت است.',
    briefEn:
      'Atherosclerotic plaque and an acute thrombus have occluded the arterial lumen, driving hypertensive spikes and falling oxygenation.',
    objectiveFa:
      'استنت‌گذاری و رفع انسداد عروق تا تثبیت فشار سیستولیک (≤ 140) و اکسیژن (≥ 95%)',
    objectiveEn:
      'Deploy a stent to clear the clot/plaque and stabilize systolic BP (≤ 140) & SpO₂ (≥ 95%)',
    hintFa:
      'از ابزار «استنت‌گذاری» در نوار عروق میکروسکوپی یا دسته دارو در پنل ابزارها استفاده کنید.',
    hintEn:
      'Use "Deploy Stent" in the micro vessel controls or under Medication in the Tools drawer.',
    focusSystemId: 'circulatory',
    focusAnatomyId: 'thrombus',
    recommendedScale: 'micro',
    setup: (engine) => {
      engine.addAtherosclerosisPlaque();
      engine.triggerThrombosis();
    },
    checkWin: (engine) =>
      !engine.isDeceased &&
      engine.stentDeployed &&
      engine.vesselObstruction <= 25 &&
      engine.clotSeverity <= 15 &&
      engine.oxygen >= 95 &&
      engine.systolic <= 140,
  },
  {
    id: 'acute_asthma',
    difficulty: 'easy',
    titleFa: 'حمله حاد آسم',
    titleEn: 'Acute Asthma Attack',
    briefFa:
      'اسپاسم شدید عضلات صاف برونش‌ها جریان هوا به حبابچه‌ها را محدود کرده و هیپوکسی حاد ایجاد شده است.',
    briefEn:
      'Severe bronchial smooth-muscle spasm is restricting airflow into the alveoli, triggering acute arterial hypoxia.',
    objectiveFa: 'رفع تنگی برونش (≤ 15%) و بازگرداندن اکسیژن خون به 95% یا بالاتر',
    objectiveEn: 'Relieve bronchoconstriction (≤ 15%) and restore blood SpO₂ to ≥ 95%',
    hintFa:
      '«اسپری و اکسیژن (گشادکننده برونش)» را از نوار کنترل تنفسی یا پنل ابزارها اعمال کنید.',
    hintEn:
      'Apply "Inhaler & O₂ (Bronchodilator)" from the respiratory controls or Tools drawer.',
    focusSystemId: 'respiratory',
    focusAnatomyId: 'bronchi',
    recommendedScale: 'micro',
    setup: (engine) => {
      engine.triggerAsthmaAttack();
    },
    checkWin: (engine) =>
      !engine.isDeceased &&
      engine.respiratoryCondition === 'healthy' &&
      engine.bronchoconstriction <= 15 &&
      engine.oxygen >= 95,
  },
  {
    id: 'acute_infection',
    difficulty: 'medium',
    titleFa: 'عفونت حاد باکتریایی و تب',
    titleEn: 'Acute Bacterial Infection & Fever',
    briefFa:
      'تکثیر سریع باکتری‌ها باعث بسیج سیستم ایمنی، التهاب گسترده و تب بالا (~38.9 °C) شده است.',
    briefEn:
      'Rapid bacterial proliferation has triggered intense immune mobilization, systemic inflammation, and high fever (~38.9 °C).',
    objectiveFa: 'پاکسازی عفونت باکتریایی و کاهش دمای بدن به 37.5 °C یا کمتر',
    objectiveEn: 'Clear bacterial pathogens/infection and cool core body temp to ≤ 37.5 °C',
    hintFa:
      'گزینه «پاکسازی و درمان / آنتی‌بیوتیک» را از نوار دستگاه ایمنی یا دسته دارو در ابزارها فعال کنید.',
    hintEn:
      'Activate "Clear & Heal / Antibiotic" in the immune controls or under Medication in Tools.',
    focusSystemId: 'immune',
    focusAnatomyId: 'lymph_nodes',
    recommendedScale: 'macro',
    setup: (engine) => {
      engine.injectBacteria();
    },
    checkWin: (engine) =>
      !engine.isDeceased &&
      engine.infectionLevel <= 20 &&
      engine.pathogenCount <= 5 &&
      engine.temp <= 37.5,
  },
  {
    id: 'severe_dehydration_stone',
    difficulty: 'medium',
    titleFa: 'کم‌آبی شدید و سنگ کلیه',
    titleEn: 'Severe Dehydration & Kidney Stone',
    briefFa:
      'افت شدید آب بدن و انسداد سنگ ادراری موجب غلظت بالای خون و سقوط نرخ فیلتراسیون کلیوی (GFR) شده است.',
    briefEn:
      'Critical dehydration combined with a ureteral stone has thickened the blood and sharply depressed renal filtration (GFR).',
    objectiveFa:
      'دفع سنگ کلیه، بازگرداندن آبرسانی (≥ 75%) و احیای نرخ فیلتراسیون (GFR ≥ 85)',
    objectiveEn:
      'Dissolve the kidney stone, restore hydration (≥ 75%), and recover renal GFR (≥ 85)',
    hintFa:
      'از دکمه «آبرسانی و دارو» در نوار دستگاه ادراری یا «آبرسانی و دفع سنگ کلیه» در ابزارها استفاده کنید.',
    hintEn:
      'Use "Hydrate & Treat" in the urinary bar or "Hydrate & Stone Relief" in the Tools drawer.',
    focusSystemId: 'urinary',
    focusAnatomyId: 'kidneys',
    recommendedScale: 'macro',
    setup: (engine) => {
      engine.triggerDehydration();
      engine.triggerKidneyStone();
    },
    checkWin: (engine) =>
      !engine.isDeceased &&
      engine.kidneyStoneSeverity <= 15 &&
      engine.hydrationLevel >= 75 &&
      engine.renalFiltrationRate >= 85,
  },
  {
    id: 'hyperglycemic_crisis',
    difficulty: 'easy',
    titleFa: 'بحران قند خون (دیابت)',
    titleEn: 'Hyperglycemic Crisis (Diabetes)',
    briefFa:
      'جهش شدید گلوکز خون به بیش از 200 mg/dL فشار متابولیک بالایی ایجاد کرده و جذب انرژی سلولی نیازمند تنظیم فوری است.',
    briefEn:
      'A severe blood glucose surge above 200 mg/dL is elevating metabolic stress and requires immediate insulin-mediated cellular uptake.',
    objectiveFa:
      'تزریق انسولین تا کاهش قند خون به ≤ 125 mg/dL و بالا رفتن انرژی سلولی (≥ 86%)',
    objectiveEn:
      'Administer insulin to bring blood glucose ≤ 125 mg/dL with high cellular energy (≥ 86%)',
    hintFa:
      'دکمه «انسولین» را از نوار دستگاه درون‌ریز یا «دوز انسولین» را از پنل ابزارها بزنید.',
    hintEn:
      'Press "Insulin" in the endocrine control bar or "Insulin Dose" in the Tools drawer.',
    focusSystemId: 'endocrine',
    focusAnatomyId: 'insulin_hormone',
    recommendedScale: 'macro',
    setup: (engine) => {
      engine.triggerGlucoseSpike();
    },
    checkWin: (engine) =>
      !engine.isDeceased &&
      engine.bloodGlucose <= 125 &&
      engine.cellularEnergy >= 86,
  },
  {
    id: 'arterial_hemorrhage',
    difficulty: 'hard',
    titleFa: 'پارگی شریان و خونریزی فعال',
    titleEn: 'Arterial Tear & Hemorrhage',
    briefFa:
      'پارگی دیواره شریان باعث خونریزی فعال، افت فشار سیستولیک و تاکی‌کاردی جبرانی شده است؛ خطر شوک هموراژیک وجود دارد.',
    briefEn:
      'An arterial wall tear is causing active hemorrhage, falling systolic pressure, and compensatory tachycardia with shock risk.',
    objectiveFa:
      'فعال‌سازی آبشار انعقادی (فیبرین ≥ 85%)، بستن پارگی و تثبیت فشار سیستولیک (≥ 100)',
    objectiveEn:
      'Trigger the fibrin coagulation cascade (≥ 85%), seal the tear, and stabilize systolic BP (≥ 100)',
    hintFa:
      'دکمه «انعقاد (فیبرین)» را در نوار عروق میکروسکوپی یا پنل ابزارها فعال کنید.',
    hintEn:
      'Trigger "Coagulate (Fibrin)" in the micro vessel controls or under Medication in Tools.',
    focusSystemId: 'circulatory',
    focusAnatomyId: 'platelet',
    recommendedScale: 'micro',
    setup: (engine) => {
      engine.triggerVesselTear();
    },
    checkWin: (engine) =>
      !engine.isDeceased &&
      engine.vesselTearSeverity <= 15 &&
      engine.coagulationProgress >= 85 &&
      engine.systolic >= 100 &&
      engine.status !== 'critical' &&
      engine.status !== 'arrest',
  },
  {
    id: 'cerebral_ischemia',
    difficulty: 'hard',
    titleFa: 'سکته مغزی (ایسکمی مغز)',
    titleEn: 'Cerebral Ischemia (Stroke)',
    briefFa:
      'افت بحرانی خون‌رسانی مغزی فعالیت سیناپسی را مختل کرده و کنترل خودمختار قلب و تنفس را تهدید می‌کند.',
    briefEn:
      'Critical cerebral hypoperfusion is disrupting synaptic signaling and threatening autonomic cardiopulmonary control.',
    objectiveFa:
      'بازیابی خون‌رسانی مغز (≥ 85%)، تثبیت اکسیژن (≥ 94%) و خروج از وضعیت بحرانی',
    objectiveEn:
      'Restore cerebral perfusion (≥ 85%), stabilize SpO₂ (≥ 94%), and exit critical neural status',
    hintFa:
      'گزینه «آرام‌بخش و احیا» را از نوار دستگاه عصبی یا پنل ابزارها اعمال کنید.',
    hintEn:
      'Apply "Sedative & Restore" from the nervous system controls or the Tools drawer.',
    focusSystemId: 'nervous',
    focusAnatomyId: 'brain',
    recommendedScale: 'macro',
    setup: (engine) => {
      engine.triggerBrainIschemia();
    },
    checkWin: (engine) =>
      !engine.isDeceased &&
      engine.neuralCondition !== 'ischemia' &&
      engine.cerebralPerfusion >= 85 &&
      engine.oxygen >= 94 &&
      engine.status !== 'critical' &&
      engine.status !== 'arrest',
  },
  {
    id: 'hepatic_toxin_overload',
    difficulty: 'medium',
    titleFa: 'مسمومیت حاد کبدی و فشار متابولیک',
    titleEn: 'Acute Toxin & Metabolic Overload',
    briefFa:
      'تجمع هم‌زمان سم کبدی، کم‌آبی و قند خون بالا بار متابولیک شدیدی به کبد، کلیه و گردش خون وارد کرده است.',
    briefEn:
      'Simultaneous hepatic toxin load, dehydration, and hyperglycemia have placed severe metabolic strain on the liver, kidneys, and circulation.',
    objectiveFa:
      'کاهش بار سم‌زدایی کبد (≤ 30%)، آبرسانی (≥ 75%)، کنترل قند (≤ 135) و کاهش فشار متابولیک',
    objectiveEn:
      'Clear liver detox load (≤ 30%), restore hydration (≥ 75%), lower glucose (≤ 135), & reduce metabolic stress',
    hintFa:
      'از پنل ابزارها «آبرسانی» و «دوز انسولین» را اعمال کنید تا در کنار تصفیه کبد، تعادل سیستمیک بازگردد.',
    hintEn:
      'Use "Hydrate" and "Insulin Dose" in the Tools drawer to restore systemic balance while the liver clears toxins.',
    focusSystemId: 'digestive',
    focusAnatomyId: 'liver',
    recommendedScale: 'macro',
    setup: (engine) => {
      engine.triggerLiverDetox();
      engine.triggerDehydration();
      engine.triggerGlucoseSpike();
    },
    checkWin: (engine) =>
      !engine.isDeceased &&
      engine.liverDetoxLoad <= 30 &&
      engine.metabolicStress <= 25 &&
      engine.hydrationLevel >= 75 &&
      engine.bloodGlucose <= 135 &&
      engine.status !== 'critical' &&
      engine.status !== 'arrest',
  },
] as const;

export function getScenarioById(id: string | null): ScenarioConfig | undefined {
  if (!id) return undefined;
  return SCENARIOS.find((scenario) => scenario.id === id);
}

export function getNextScenarioId(currentId: string): string | null {
  const index = SCENARIOS.findIndex((scenario) => scenario.id === currentId);
  if (index < 0 || index >= SCENARIOS.length - 1) {
    return null;
  }
  return SCENARIOS[index + 1].id;
}
