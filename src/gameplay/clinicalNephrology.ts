import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const NEPHROLOGY_CASE_IDS = [
  'severe_hyperkalemia_ecg',
  'symptomatic_hyponatremia_ods',
  'prerenal_septic_aki',
  'cardiorenal_volume_overload',
  'rhabdomyolysis_atn_crisis',
] as const;

export type NephrologyCaseId = (typeof NEPHROLOGY_CASE_IDS)[number];

export type NephrologyCategory =
  | 'electrolyte_crisis'
  | 'aki_perfusion'
  | 'volume_dialysis';

export type NephrologyFilterCategory = 'all' | NephrologyCategory;

export type NephrologyView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type NephrologyStep = 'interpretation' | 'strategy' | 'stabilization';

export type RenalPrimaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type UrineOutputZone = 'oliguric' | 'target' | 'polyuric_hazard';

export type NephrologyRank =
  | 'renal_intern'
  | 'electrolyte_fellow'
  | 'nephrology_specialist'
  | 'chief_nephrologist';

export interface NephrologyTelemetryMetric {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface NephrologyOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface NephrologyControlSpec {
  labelFa: string;
  labelEn: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  initial: number;
  targetMin: number;
  targetMax: number;
  optimal: number;
  decimals: number;
}

export interface NephrologyTitrationSpec {
  modeLabelFa: string;
  modeLabelEn: string;
  primaryMetricLabelFa: string;
  primaryMetricLabelEn: string;
  primaryMetricShort: string;
  primaryMetricUnit: string;
  primaryMetricDecimals: number;
  primaryAxisMin: number;
  primaryAxisMax: number;
  primaryAxisMid: number;
  uopAxisMax: number;
  baselinePrimaryMetric: number;
  baselineUop: number;
  secondaryIndexLabelFa: string;
  secondaryIndexLabelEn: string;
  primaryControl: NephrologyControlSpec;
  secondaryControl: NephrologyControlSpec;
  targetPrimaryMin: number;
  targetPrimaryMax: number;
  targetUopMin: number;
  targetUopMax: number;
  targetGoalFa: string;
  targetGoalEn: string;
  lowPrimaryNoteFa: string;
  lowPrimaryNoteEn: string;
  targetNoteFa: string;
  targetNoteEn: string;
  highPrimaryNoteFa: string;
  highPrimaryNoteEn: string;
  oliguricNoteFa: string;
  oliguricNoteEn: string;
  polyuricNoteFa: string;
  polyuricNoteEn: string;
}

export interface NephrologyCaseSpec {
  id: NephrologyCaseId;
  code: string;
  index: number;
  category: NephrologyCategory;
  primarySystem: BiologicalSystemId;
  targetAnatomyId: string;
  targetScale: ZoomScale;
  titleFa: string;
  titleEn: string;
  subtitleFa: string;
  subtitleEn: string;
  patientProfileFa: string;
  patientProfileEn: string;
  clinicalSummaryFa: string;
  clinicalSummaryEn: string;
  telemetryValues: readonly NephrologyTelemetryMetric[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly NephrologyOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly NephrologyOptionSpec[];
  titration: NephrologyTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly NephrologyOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActiveNephrologyRun {
  caseId: NephrologyCaseId;
  step: NephrologyStep;
  attemptedInterpretationIds: string[];
  attemptedStrategyIds: string[];
  attemptedReassessmentIds: string[];
  selectedPrimary: number;
  selectedSecondary: number;
  selectedReassessmentId: string | null;
  diagnosticMistakes: number;
  titrationMistakes: number;
  feedbackType: 'info' | 'correct' | 'error' | null;
  feedbackFa: string;
  feedbackEn: string;
  elapsedSeconds: number;
}

export interface NephrologyCaseResult {
  caseId: NephrologyCaseId;
  score: number;
  stars: 1 | 2 | 3;
  diagnosticMistakes: number;
  titrationMistakes: number;
  interpretationAccuracyPercent: number;
  renalPrecisionPercent: number;
  finalPrimaryValue: number;
  finalPrimaryLabel: string;
  finalPrimaryUnit: string;
  finalUop: number;
  elapsedSeconds: number;
}

export interface ClinicalNephrologyState {
  view: NephrologyView;
  activeCaseId: NephrologyCaseId | null;
  activeRun: ActiveNephrologyRun | null;
  lastResult: NephrologyCaseResult | null;
  caseResults: Partial<Record<NephrologyCaseId, NephrologyCaseResult>>;
}

export interface ClinicalNephrologySummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageRenalPrecision: number;
  rank: NephrologyRank;
}

export interface NephrologyTelemetrySimulation {
  primaryControlValue: number;
  secondaryControlValue: number;
  predictedPrimaryMetric: number;
  predictedUop: number;
  secondaryIndexText: string;
  primaryZone: RenalPrimaryZone;
  uopZone: UrineOutputZone;
  nephronStressed: boolean;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  primaryPoints: readonly { h: number; value: number }[];
  uopPoints: readonly { h: number; mlh: number }[];
}

export const NEPHROLOGY_CASES: Record<NephrologyCaseId, NephrologyCaseSpec> = {
  severe_hyperkalemia_ecg: {
    id: 'severe_hyperkalemia_ecg',
    code: 'NEP-01',
    index: 0,
    category: 'electrolyte_crisis',
    primarySystem: 'urinary',
    targetAnatomyId: 'glomerulus',
    targetScale: 'micro',
    titleFa: 'هایپرکالمی بحرانی با سمیت قلبی (K⁺ 7.1) و پاک‌سازی کلیوی',
    titleEn: 'Critical Hyperkalemia with ECG Toxicity (K⁺ 7.1) & Clearance',
    subtitleFa: 'موج T خیمه‌ای و QRS پهن · تثبیت میوکارد و شیفت داخل‌سلولی پتاسیم',
    subtitleEn: 'Peaked T & Widened QRS · Membrane Stabilization + K⁺ Shift',
    patientProfileFa: 'بیمار ۶۲ ساله · CKD مرحله ۴ · K⁺ 7.1 mEq/L · QRS 134 ms',
    patientProfileEn: '62-year-old · CKD Stage 4 · K⁺ 7.1 mEq/L · QRS 134 ms',
    clinicalSummaryFa:
      'بیمار با نارسایی مزمن کلیه پس از شروع هم‌زمان اسپیرونولاکتون و ایبوپروفن با ضعف شدید عضلانی و برادی‌کاردی مراجعه کرده است. نوار قلب امواج T بلند و خیمه‌ای همراه با پهن‌شدگی QRS (۱۳۴ میلی‌ثانیه) نشان می‌دهد و پتاسیم سرم به ۷٫۱ رسیده است.',
    clinicalSummaryEn:
      'Patient with CKD Stage 4 presents with profound weakness and bradycardia after starting spironolactone plus NSAIDs. ECG shows tall peaked T waves with QRS widening (134 ms) and critical serum K⁺ of 7.1 mEq/L.',
    telemetryValues: [
      { id: 'k', labelFa: 'پتاسیم سرم (K⁺)', labelEn: 'Serum K⁺', value: '7.1', unit: 'mEq/L', reference: '3.5–5.0', status: 'critical' },
      { id: 'qrs', labelFa: 'پهنای QRS', labelEn: 'ECG QRS', value: '134', unit: 'ms', reference: '<110', status: 'critical' },
      { id: 'egfr', labelFa: 'فیلتراسیون (eGFR)', labelEn: 'Est. GFR', value: '24', unit: 'mL/min', reference: '>60', status: 'caution' },
      { id: 'uop', labelFa: 'برون‌ده ادراری', labelEn: 'Urine Output', value: '22', unit: 'mL/h', reference: '≥40', status: 'caution' },
    ],
    interpretationPromptFa: 'چرا تزریق وریدی گلوکونات کلسیم ۱۰٪ نخستین گام نجات‌بخش پیش از انسولین و دیورتیک در این بیمار است؟',
    interpretationPromptEn: 'Why must IV 10% Calcium Gluconate be administered FIRST before insulin or diuretics in this patient?',
    interpretationOptions: [
      {
        id: 'calcium_stabilizes_myocardium',
        isCorrect: true,
        labelFa: 'کلسیم بدون کاهش سطح پتاسیم خون، آستانه تحریک‌پذیری غشای میوکارد را ظرف ۲ دقیقه بالا می‌برد و مانع فیبریلاسیون بطنی و ایست قلبی می‌شود',
        labelEn: 'Calcium raises the cardiac threshold potential within 2 minutes to stabilize myocardial membranes against ventricular fibrillation without lowering serum K⁺',
        rationaleFa:
          'دقیق است! گلوکونات کلسیم غشای قلب را فوری در برابر مسمومیت پتاسیم ایمن می‌کند تا فرصت کافی برای شیفت داخل‌سلولی (انسولین+گلوکز) و دفع کلیوی فراهم شود.',
        rationaleEn:
          'Exact! IV calcium protects against lethal arrhythmia within minutes, buying time for intracellular K⁺ shifting and renal/dialytic elimination.',
      },
      {
        id: 'calcium_excretes_potassium_urine',
        isCorrect: false,
        labelFa: 'کلسیم به‌طور مستقیم پتاسیم را ظرف ۵ دقیقه از طریق ادرار دفع می‌کند',
        labelEn: 'IV calcium directly eliminates serum potassium in urine within 5 minutes',
        rationaleFa:
          'کلسیم هیچ تغییری در غلظت پتاسیم سرم ایجاد نمی‌کند؛ نقش آن صرفاً حفاظت الکتریکی غشای قلب است.',
        rationaleEn:
          'Calcium does not reduce total body or serum potassium; its sole acute role is myocardial membrane stabilization.',
      },
      {
        id: 'oral_binder_alone_enough',
        isCorrect: false,
        labelFa: 'تجویز یک داروی متصل‌شونده خوراکی به پتاسیم به‌تنهایی برای QRS پهن کافی است',
        labelEn: 'An oral potassium binder alone is sufficient despite widened QRS',
        rationaleFa:
          'بایندرهای گوارشی ساعت‌ها برای اثرگذاری زمان می‌خواهند و در حضور تغییرات QRS بیمار ممکن است ظرف دقایقی دچار ایست قلبی شود.',
        rationaleEn:
          'GI potassium binders take hours to act—relying on them alone with QRS widening risks imminent cardiac arrest.',
      },
    ],
    strategyPromptFa: 'کامل‌ترین بسته سه‌گانه درمانی پس از تثبیت غشای قلب با کلسیم وریدی کدام است؟',
    strategyPromptEn: 'Select the complete three-pillar hyperkalemia bundle following IV calcium stabilization:',
    strategyOptions: [
      {
        id: 'insulin_dextrose_and_loop_clearance',
        isCorrect: true,
        labelFa: 'شیفت داخل‌سلولی با انسولین رگولار وریدی + دکستروز ۵۰٪ (و نبولایزر آلبوترول) + دفع نهایی با دیورتیک لوپ وریدی / بایندر (یا دیالیز اورژانسی در صورت آنوری)',
        labelEn: 'Intracellular shift via IV regular insulin + D50W dextrose (plus nebulized albuterol) + elimination via IV loop diuretic / binder (or urgent dialysis if anuric)',
        rationaleFa:
          'انتخاب طلایی! ترکیب شیفت سریع به داخل سلول و برقراری دیورز پتاسیم‌دفع‌کننده، پتاسیم سرم را پایدار به زیر ۵٫۱ میلی‌اکی‌والان بر لیتر می‌رساند.',
        rationaleEn:
          'Gold standard! Pairing rapid intracellular redistribution with true renal potassium clearance lowers K⁺ safely and durably.',
      },
      {
        id: 'insulin_without_dextrose_ckd',
        isCorrect: false,
        labelFa: 'تزریق ۱۵ واحد انسولین وریدی بدون دکستروز در بیمار CKD برای کاهش سریع‌تر پتاسیم',
        labelEn: 'Give 15 units IV insulin without dextrose in CKD to shift K⁺ faster',
        rationaleFa:
          'خطرناک است! کلیه آسیب‌دیده پاک‌سازی انسولین را کند می‌کند و تزریق انسولین بدون دکستروز باعث هیپوگلیسمی شدید و آسیب مغزی می‌شود.',
        rationaleEn:
          'Hazardous! Impaired renal insulin clearance causes severe, prolonged hypoglycemia when dextrose is omitted.',
      },
      {
        id: 'continue_spironolactone_add_kcl',
        isCorrect: false,
        labelFa: 'ادامه اسپیرونولاکتون همراه با سرم حاوی کلرید پتاسیم برای محافظت کلیه',
        labelEn: 'Continue spironolactone and infuse KCl-containing maintenance fluids',
        rationaleFa:
          'اسپیرونولاکتون و NSAIDها عوامل مستقیم تشدید هایپرکالمی هستند و باید فوراً قطع شوند.',
        rationaleEn:
          'Spironolactone and NSAIDs directly block renal K⁺ excretion and must be discontinued immediately.',
      },
    ],
    titration: {
      modeLabelFa: 'تیتر پروتکل انسولین/دکستروز (شیفت) و فوروزماید وریدی (دفع کلیوی)',
      modeLabelEn: 'Dual Titration: IV Insulin Shift Protocol & IV Furosemide Renal Clearance',
      primaryMetricLabelFa: 'پتاسیم سرم (۱۲ ساعت)',
      primaryMetricLabelEn: '12h Serum K⁺',
      primaryMetricShort: 'K⁺',
      primaryMetricUnit: 'mEq/L',
      primaryMetricDecimals: 1,
      primaryAxisMin: 2.5,
      primaryAxisMax: 8.0,
      primaryAxisMid: 5.0,
      uopAxisMax: 240,
      baselinePrimaryMetric: 7.1,
      baselineUop: 22,
      secondaryIndexLabelFa: 'پهنای QRS پیش‌بینی‌شده',
      secondaryIndexLabelEn: 'Predicted QRS',
      primaryControl: {
        labelFa: 'انسولین رگولار وریدی (+ D50W)',
        labelEn: 'IV Regular Insulin (+ D50W)',
        unit: 'units',
        min: 0,
        max: 15,
        step: 1,
        initial: 0,
        targetMin: 8,
        targetMax: 12,
        optimal: 10,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'فوروزماید وریدی (دفع کلیوی K⁺)',
        labelEn: 'IV Furosemide (K⁺ Excretion)',
        unit: 'mg',
        min: 0,
        max: 160,
        step: 20,
        initial: 0,
        targetMin: 60,
        targetMax: 100,
        optimal: 80,
        decimals: 0,
      },
      targetPrimaryMin: 3.8,
      targetPrimaryMax: 5.1,
      targetUopMin: 60,
      targetUopMax: 150,
      targetGoalFa: 'کاهش ایمن پتاسیم سرم به ۳٫۸–۵٫۱ mEq/L و برقراری دیورز کلیوی پایدار (UOP ۶۰–۱۵۰ mL/h) بدون هیپوگلیسمی یا افت شدید حجم',
      targetGoalEn: 'Lower serum K⁺ safely to 3.8–5.1 mEq/L while achieving steady renal excretion (UOP 60–150 mL/h) without hypoglycemia or volume crash',
      lowPrimaryNoteFa: 'هشدار افت بیش‌ازحد پتاسیم / هیپوگلیسمی! دوز انسولین یا دیورتیک بیش‌ازحد بالاست و خطر هیپوکالمی و قند خون بحرانی ایجاد کرده است.',
      lowPrimaryNoteEn: 'Hypokalemic / hypoglycemia overshoot! Excessive insulin or diuretic dose risks severe hypoglycemia and rebound arrhythmia.',
      targetNoteFa: 'تثبیت طلایی هایپرکالمی! پتاسیم سرم به محدوده ایمن (۳٫۸–۵٫۱) برگشت، پهنای QRS عادی شد و دفع کلیوی پایدار برقرار است.',
      targetNoteEn: 'Optimal hyperkalemia reversal! Serum K⁺ is anchored inside 3.8–5.1 mEq/L, QRS narrowed, and sustained renal excretion is active.',
      highPrimaryNoteFa: 'پتاسیم سرم همچنان بالاست (K⁺ > 5.1): خطر آریتمی قلبی و بازگشت QRS پهن باقی است؛ انسولین و فوروزماید را تنظیم کنید.',
      highPrimaryNoteEn: 'Persistent hyperkalemia (K⁺ > 5.1): cardiac toxicity remains active—titrate insulin shift and loop diuretic clearance upward.',
      oliguricNoteFa: 'برون‌ده ادراری ناکافی (< 60 mL/h): بدون دفع واقعی پتاسیم در ادرار، پس از پایان اثر انسولین پتاسیم دوباره جهش می‌کند!',
      oliguricNoteEn: 'Insufficient urine output (< 60 mL/h): without true renal excretion, serum K⁺ will rebound once insulin wears off!',
      polyuricNoteFa: 'دیورز بیش‌ازحد تهاجمی (> 150 mL/h): دوز بالای فوروزماید باعث کاهش حجم داخل‌عروقی و تشدید نارسایی پیش‌کلیوی می‌شود.',
      polyuricNoteEn: 'Excessive diuresis (> 150 mL/h): aggressive loop dosing threatens intravascular depletion and worsening prerenal AKI.',
    },
    reassessmentPromptFa: 'مهم‌ترین پایش بالینی در ۴ تا ۶ ساعت پس از تزریق انسولین/دکستروز در بیمار کلیوی (CKD) چیست؟',
    reassessmentPromptEn: 'Which bedside surveillance is mandatory during the 4–6 hours after IV insulin/dextrose in CKD?',
    reassessmentOptions: [
      {
        id: 'serial_glucose_k_ecg_checks',
        isCorrect: true,
        labelFa: 'کنترل قند خون مویرگی هر ۳۰ تا ۶۰ دقیقه تا ۶ ساعت (کشف هیپوگلیسمی تأخیری) + تکرار K⁺ و نوار قلب در ۱–۲ ساعت',
        labelEn: 'Capillary glucose checks every 30–60 min for 6h (catching delayed CKD hypoglycemia) + repeat serum K⁺ and ECG at 1–2h',
        rationaleFa:
          'دقیق است! در بیماران کلیوی نیمه‌عمر انسولین طولانی می‌شود و هیپوگلیسمی تأخیری شایع‌ترین عارضه درمان هایپرکالمی است.',
        rationaleEn:
          'Correct! Delayed insulin clearance in CKD makes frequent 6-hour glucose checks alongside repeat K⁺ and ECG essential.',
      },
      {
        id: 'stop_ecg_telemetry_immediately',
        isCorrect: false,
        labelFa: 'قطع فوری تله‌متری قلبی پس از دوز اول کلسیم بدون تکرار آزمایش پتاسیم',
        labelEn: 'Discontinue cardiac telemetry immediately after the first calcium dose',
        rationaleFa:
          'اثر کلسیم تنها ۳۰ تا ۶۰ دقیقه پایدار است و قطع مانیتورینگ پیش از افت واقعی K⁺ بسیار خطرناک است.',
        rationaleEn:
          'IV calcium protects the myocardium for only 30–60 minutes; continuous telemetry is required until K⁺ safely normalizes.',
      },
      {
        id: 'restart_nsaid_for_pain',
        isCorrect: false,
        labelFa: 'شروع مجدد ایبوپروفن و اسپیرونولاکتون از عصر همان روز',
        labelEn: 'Resume ibuprofen and spironolactone the same evening',
        rationaleFa:
          'بازگرداندن داروهای مهارکننده دفع پتاسیم و پرفیوژن کلیوی، بحران هایپرکالمی را فوراً برمی‌گرداند.',
        rationaleEn:
          'Reintroducing NSAIDs and potassium-sparing agents will rapidly precipitate recurrent lethal hyperkalemia.',
      },
    ],
    pearlFa:
      'در هایپرکالمی همراه با تغییرات ECG، قانون سه‌گانه طلایی را به یاد بسپارید: ۱) تثبیت غشای قلب با کلسیم، ۲) شیفت با انسولین+دکستروز و پایش ۶ ساعته قند خون در CKD، و ۳) دفع واقعی پتاسیم از بدن.',
    pearlEn:
      'For hyperkalemia with ECG changes, execute the triad: (1) IV calcium to protect the heart, (2) insulin + dextrose with 6-hour glucose checks in CKD, and (3) true renal or dialytic K⁺ elimination.',
  },

  symptomatic_hyponatremia_ods: {
    id: 'symptomatic_hyponatremia_ods',
    code: 'NEP-02',
    index: 1,
    category: 'electrolyte_crisis',
    primarySystem: 'urinary',
    targetAnatomyId: 'collecting_duct',
    targetScale: 'micro',
    titleFa: 'هیپوناترمی شدید علامت‌دار (Na⁺ 114) و مهار دمیلیناسیون اسموتیک (ODS)',
    titleEn: 'Severe Symptomatic Hyponatremia (Na⁺ 114) & ODS Prevention',
    subtitleFa: 'تنظیم سالین هیپرتونیک ۳٪ · سقف ایمن ۸ mEq/L در ۲۴ ساعت',
    subtitleEn: 'Controlled 3% Hypertonic Saline · Strict ≤ 8 mEq/L per 24h Ceiling',
    patientProfileFa: 'بیمار ۵۸ ساله · گیجی و تهوع شدید · Na⁺ 114 · Urine Osm 540 (SIADH)',
    patientProfileEn: '58-year-old · Confusion & nausea · Na⁺ 114 · Urine Osm 540 (SIADH)',
    clinicalSummaryFa:
      'بیمار با هیپوناترمی شدید تحت‌حاد ناشی از ترشح نامتناسب هورمون ضدادراری (SIADH) با گیجی، سردرد و آستانه تشنج بستری شده است. سدیم سرم ۱۱۴ و اسمولالیته ادرار ۵۴۰ است (فعالیت شدید کانال‌های آکوآپورین-۲ در مجرای جمع‌کننده).',
    clinicalSummaryEn:
      'Patient with severe subacute SIADH hyponatremia presents confused and nauseated at seizure threshold. Serum Na⁺ is 114 mEq/L with inappropriately concentrated urine (540 mOsm/kg) from collecting-duct aquaporin-2 activation.',
    telemetryValues: [
      { id: 'na', labelFa: 'سدیم سرم (Na⁺)', labelEn: 'Serum Na⁺', value: '114', unit: 'mEq/L', reference: '135–145', status: 'critical' },
      { id: 's_osm', labelFa: 'اسمولالیته سرم', labelEn: 'Serum Osm', value: '242', unit: 'mOsm/kg', reference: '275–295', status: 'critical' },
      { id: 'u_osm', labelFa: 'اسمولالیته ادرار', labelEn: 'Urine Osm', value: '540', unit: 'mOsm/kg', reference: '<100 dilute', status: 'caution' },
      { id: 'uop', labelFa: 'برون‌ده ادراری', labelEn: 'Urine Output', value: '34', unit: 'mL/h', reference: '40–100', status: 'normal' },
    ],
    interpretationPromptFa: 'چرا بالا بردن سریع سدیم سرم (مثلاً بیش از ۱۲ میلی‌اکی‌والان در ۲۴ ساعت اول) در این بیمار فاجعه‌بار است؟',
    interpretationPromptEn: 'Why is rapid sodium overcorrection (e.g., > 12 mEq/L in the first 24 hours) catastrophic in chronic/subacute hyponatremia?',
    interpretationOptions: [
      {
        id: 'osmotic_demyelination_syndrome',
        isCorrect: true,
        labelFa: 'سلول‌های مغزی با از دست دادن اسمولیت‌های داخلی به Na⁺ پایین عادت کرده‌اند؛ صعود تند سدیم آب را ناگهانی از آستروسیت‌ها می‌کشد و سندرم دمیلیناسیون اسموتیک (ODS) برگشت‌ناپذیر می‌سازد',
        labelEn: 'Brain cells have adapted by shedding organic osmolytes; rapid Na⁺ elevation pulls water abruptly out of astrocytes, causing irreversible Osmotic Demyelination Syndrome (ODS)',
        rationaleFa:
          'دقیق است! در هیپوناترمی شدید علامت‌دار، افزایش کنترل‌شده ۴ تا ۶ واحدی برای رفع ادم مغزی کافی است و سقف ایمن ۲۴ ساعته نباید از ۸ mEq/L عبور کند.',
        rationaleEn:
          'Exact! A controlled 4–6 mEq/L rise relieves cerebral edema safely, while capping 24-hour correction at ≤ 8 mEq/L prevents fatal pontine myelinolysis.',
      },
      {
        id: 'causes_immediate_kidney_stones',
        isCorrect: false,
        labelFa: 'بالا رفتن سریع سدیم تنها باعث تشکیل سنگ اگزالات کلسیم در حالب می‌شود',
        labelEn: 'Rapid Na⁺ correction only precipitates ureteral calcium oxalate stones',
        rationaleFa:
          'تهدید مرگبار اصلاح سریع هیپوناترمی، آسیب دائمی ساقه مغز و فلج چهاراندام ناشی از ODS است.',
        rationaleEn:
          'The lethal complication of rapid Na⁺ overcorrection is permanent neurologic injury from Osmotic Demyelination Syndrome.',
      },
      {
        id: 'normal_saline_always_raises_na_in_siadh',
        isCorrect: false,
        labelFa: 'تزریق سریع سرم نرمال سالین (0.9%) همیشه در SIADH ایمن‌ترین و مؤثرترین روش افزایش سدیم است',
        labelEn: 'Rapid 0.9% normal saline is always the safest way to raise Na⁺ in SIADH',
        rationaleFa:
          'در SIADH با اسمولالیته ادرار ۵۴۰ (بیشتر از سالین ۳۰۸)، کلیه سدیم سرم را دفع و آب آزاد آن را نگه می‌دارد و Na⁺ می‌تواند حتی بدتر سقوط کند (پدیده نمک‌زدایی)!',
        rationaleEn:
          'When urine osmolality (540) exceeds 0.9% saline (308), the kidneys excrete the sodium and retain free water—worsening hyponatremia!',
      },
    ],
    strategyPromptFa: 'ایمن‌ترین پروتکل تثبیت سدیم سرم و مهار خطر جهش ناگهانی ادرار رقیق (آکوآرز) در ۲۴ ساعت اول کدام است؟',
    strategyPromptEn: 'Choose the safest 24-hour stabilization protocol to relieve symptoms while blocking runaway aquaresis:',
    strategyOptions: [
      {
        id: 'controlled_3pct_and_ddavp_clamp',
        isCorrect: true,
        labelFa: 'تنظیم دقیق سالین هیپرتونیک ۳٪ (هدف صعود کنترل‌شده ۵–۸ mEq/L در ۲۴ ساعت) + محدودیت مایعات / مهار آکوآرز (در صورت نیاز DDAVP Clamp)',
        labelEn: 'Titrated 3% hypertonic saline targeting a smooth +5 to +8 mEq/L rise over 24h + fluid restriction / aquaresis brake (DDAVP clamp if needed)',
        rationaleFa:
          'انتخاب طلایی! ترکیب سالین ۳٪ کنترل‌شده با مهار ادرار رقیق ناگهانی، هم تشنج و ادم مغزی را مهار می‌کند و هم مانع عبور از سقف ایمن ODS می‌شود.',
        rationaleEn:
          'Gold standard! Controlled 3% NaCl paired with aquaresis clamping resolves cerebral edema without breaching the 8 mEq/L ODS ceiling.',
      },
      {
        id: 'push_na_to_135_today',
        isCorrect: false,
        labelFa: 'انفوزیون پرسرعت سالین ۳٪ برای رساندن سدیم از ۱۱۴ به ۱۳۵ ظرف ۱۲ ساعت',
        labelEn: 'High-rate 3% saline infusion to normalize Na⁺ from 114 to 135 within 12 hours',
        rationaleFa:
          'صعود ۲۱ واحدی سدیم در یک روز تقریباً به‌طور قطع موجب دمیلیناسیون پل مغزی (ODS) مرگبار می‌شود!',
        rationaleEn:
          'A 21 mEq/L surge in one day carries extreme risk of catastrophic Osmotic Demyelination Syndrome!',
      },
      {
        id: 'infuse_d5w_water_bolus',
        isCorrect: false,
        labelFa: 'تزریق ۲ لیتر سرم قندی ۵٪ (D5W) برای رقیق‌تر کردن خون',
        labelEn: 'Infuse 2 L of hypotonic D5W to dilute plasma further',
        rationaleFa:
          'تزریق آب آزاد در Na⁺ 114 ادم مغزی را تشدید کرده و منجر به تشنج و فتق مغزی می‌شود.',
        rationaleEn:
          'Hypotonic free water worsens cerebral edema and precipitates fatal herniation at Na⁺ 114.',
      },
    ],
    titration: {
      modeLabelFa: 'تیتر سالین هیپرتونیک ۳٪ و مهار آکوآرز (سقف ایمن ΔNa⁺ ≤ 8 در ۲۴ ساعت)',
      modeLabelEn: 'Dual Titration: 3% Hypertonic Saline Rate & Free-Water / DDAVP Aquaresis Brake',
      primaryMetricLabelFa: 'سدیم سرم ۲۴ ساعته',
      primaryMetricLabelEn: '24h Serum Na⁺',
      primaryMetricShort: 'Na⁺',
      primaryMetricUnit: 'mEq/L',
      primaryMetricDecimals: 1,
      primaryAxisMin: 110,
      primaryAxisMax: 132,
      primaryAxisMid: 121,
      uopAxisMax: 240,
      baselinePrimaryMetric: 114.0,
      baselineUop: 34,
      secondaryIndexLabelFa: 'تغییر ۲۴ ساعته (ΔNa⁺)',
      secondaryIndexLabelEn: '24h ΔNa⁺ Shift',
      primaryControl: {
        labelFa: 'نرخ سالین هیپرتونیک ۳٪',
        labelEn: '3% Hypertonic Saline Rate',
        unit: 'mL/h',
        min: 0,
        max: 60,
        step: 5,
        initial: 0,
        targetMin: 20,
        targetMax: 35,
        optimal: 25,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'مهار آب آزاد / ترمز DDAVP',
        labelEn: 'Aquaresis Brake (DDAVP / Restrict)',
        unit: '%',
        min: 0,
        max: 100,
        step: 10,
        initial: 10,
        targetMin: 50,
        targetMax: 80,
        optimal: 70,
        decimals: 0,
      },
      targetPrimaryMin: 118.5,
      targetPrimaryMax: 122.0,
      targetUopMin: 40,
      targetUopMax: 110,
      targetGoalFa: 'صعود ایمن سدیم به ۱۱۸٫۵–۱۲۲ mEq/L (یعنی ΔNa⁺ بین ۴٫۵ تا ۸ در ۲۴ ساعت) و کنترل ادرار در ۴۰–۱۱۰ mL/h بدون آکوآرز انفجاری',
      targetGoalEn: 'Lift 24h Na⁺ smoothly into 118.5–122.0 mEq/L (ΔNa⁺ +4.5 to +8) while keeping urine output at 40–110 mL/h without runaway aquaresis',
      lowPrimaryNoteFa: 'اصلاح ناکافی سدیم (Na⁺ < 118.5): ادم مغزی و خطر تشنج همچنان باقی است؛ نرخ سالین هیپرتونیک ۳٪ را افزایش دهید.',
      lowPrimaryNoteEn: 'Under-corrected hyponatremia (Na⁺ < 118.5): cerebral edema and seizure risk persist—increase 3% saline rate.',
      targetNoteFa: 'تثبیت ایده‌آل اسموتیک! سدیم سرم به شکل کنترل‌شده (+۵ تا +۸ در ۲۴ ساعت) بالا آمد و مغز از هر دو خطر ادم و ODS محافظت شد.',
      targetNoteEn: 'Ideal osmotic control! Serum Na⁺ rose safely by +5 to +8 mEq/L with stable urine output—avoiding both seizures and ODS.',
      highPrimaryNoteFa: 'خطر قرمز دمیلیناسیون اسموتیک (ODS · ΔNa⁺ > 8)! سرعت صعود سدیم از سقف ایمن ۲۴ ساعته عبور کرده است؛ سالین ۳٪ را کم و ترمز آکوآرز را تقویت کنید!',
      highPrimaryNoteEn: 'ODS Overcorrection Alert (ΔNa⁺ > 8/24h)! Na⁺ is surging past the safe ceiling—lower 3% saline and strengthen the aquaresis brake!',
      oliguricNoteFa: 'ترمز بیش‌ازحد مایعات/DDAVP باعث احتباس آب (UOP < 40 mL/h) شده و مانع پاک‌سازی ایمن آب آزاد می‌شود.',
      oliguricNoteEn: 'Excessive ADH clamping (UOP < 40 mL/h) is causing free-water retention—ease the brake slightly.',
      polyuricNoteFa: 'هشدار آکوآرز ناگهانی (UOP > 110 mL/h)! دفع ناگهانی ادرار رقیق سدیم سرم را به‌طور غیرقابل‌کنترل جهش می‌دهد؛ ترمز DDAVP را بالا ببرید!',
      polyuricNoteEn: 'Runaway aquaresis alert (UOP > 110 mL/h)! Dilute water diuresis will spike serum Na⁺ into ODS—increase the DDAVP brake!',
    },
    reassessmentPromptFa: 'در صورت مشاهده ادرار رقیق بالای ۱۵۰ mL/h و رسیدن ΔNa⁺ به +۹ در ساعت ۱۴، اقدام نجات‌بخش فوری چیست؟',
    reassessmentPromptEn: 'If dilute urine surges > 150 mL/h and ΔNa⁺ hits +9 mEq/L at hour 14, what is the immediate rescue protocol?',
    reassessmentOptions: [
      {
        id: 'stop_3pct_give_ddavp_and_d5w',
        isCorrect: true,
        labelFa: 'قطع فوری سالین ۳٪ + تزریق DDAVP وریدی (مهار آکوآرز) + انفوزیون کنترل‌شده D5W برای بازگرداندن Na⁺ به زیر سقف +۸ در ۲۴ ساعت + چک Na⁺ هر ۲ ساعت',
        labelEn: 'Stop 3% saline immediately + give IV DDAVP (halt aquaresis) + controlled D5W re-lowering back below the +8 mEq/L ceiling + q2h Na⁺ checks',
        rationaleFa:
          'دقیق است! «بازگرداندن فعال سدیم» (Re-lowering) با DDAVP و D5W در همان ۲۴ ساعت اول می‌تواند از بروز ODS جلوگیری کند.',
        rationaleEn:
          'Correct! Active re-lowering with IV DDAVP plus D5W prevents permanent osmotic demyelination when overcorrection is caught early.',
      },
      {
        id: 'double_3pct_saline_rate',
        isCorrect: false,
        labelFa: 'دو برابر کردن نرخ سالین ۳٪ برای جبران حجم ادرار',
        labelEn: 'Double the 3% saline rate to replace urine volume',
        rationaleFa:
          'ادامه سالین ۳٪ در حین آکوآرز، سدیم سرم را جهشی بالا برده و باعث آسیب دائمی ساقه مغز می‌شود.',
        rationaleEn:
          'Continuing hypertonic saline during brisk aquaresis rockets serum Na⁺ into lethal ODS.',
      },
      {
        id: 'recheck_na_next_week',
        isCorrect: false,
        labelFa: 'صبر کردن تا هفته آینده برای تکرار آزمایش سدیم',
        labelEn: 'Wait until next week to recheck serum sodium',
        rationaleFa:
          'در هیپوناترمی شدید، پایش سدیم سرم هر ۲ تا ۴ ساعت و ثبت ساعتی برون‌ده ادراری الزامی است.',
        rationaleEn:
          'Severe hyponatremia mandates q2–4h serum Na⁺ labs and strict hourly urine output tracking.',
      },
    ],
    pearlFa:
      'در هیپوناترمی شدید (Na⁺ < 120)، قانون طلایی «حداکثر ۶ تا ۸ میلی‌اکی‌والان در ۲۴ ساعت» است: با سالین ۳٪ کنترل‌شده ادم مغزی را مهار کنید و در صورت جهش ادرار رقیق، فوری با DDAVP + D5W ترمز بگیرید.',
    pearlEn:
      'In severe hyponatremia (< 120 mEq/L), live by the ≤ 6–8 mEq/L per 24h ceiling: treat cerebral edema smoothly with 3% saline and rescue runaway aquaresis immediately with DDAVP + D5W.',
  },

  prerenal_septic_aki: {
    id: 'prerenal_septic_aki',
    code: 'NEP-03',
    index: 2,
    category: 'aki_perfusion',
    primarySystem: 'urinary',
    targetAnatomyId: 'kidneys',
    targetScale: 'meso',
    titleFa: 'آسیب حاد کلیوی سپتیک/پیش‌کلیوی (AKI Stage 2) و نجات نفرون',
    titleEn: 'Septic Prerenal AKI (Stage 2) & Nephron Perfusion Rescue',
    subtitleFa: 'FENa 0.4% و الیگوری · کریستالوئید متعادل + هدف MAP کلیوی',
    subtitleEn: 'FENa 0.4% & Oliguria · Balanced Crystalloid + Renal MAP Target',
    patientProfileFa: 'بیمار ۵۵ ساله · یوروسپسیس · Cr 2.4 (پایه 0.9) · MAP 58 · UOP 16 mL/h',
    patientProfileEn: '55-year-old · Urosepsis · Cr 2.4 (base 0.9) · MAP 58 · UOP 16 mL/h',
    clinicalSummaryFa:
      'بیمار با عفونت ادراری پیشرفته (یوروسپسیس) دچار افت فشار خون (MAP 58) و کاهش شدید برون‌ده ادراری (۱۶ میلی‌لیتر در ساعت) شده است. کراتینین از ۰٫۹ به ۲٫۴ جهش کرده و FENa برابر ۰٫۴٪ است که نشان می‌دهد نفرون‌ها هنوز زنده هستند اما در آستانه نکروز توبولی حاد (ATN) قرار دارند.',
    clinicalSummaryEn:
      'Patient with urosepsis develops hypotension (MAP 58 mmHg) and oliguria (16 mL/h). Serum creatinine surged from 0.9 to 2.4 mg/dL with FENa 0.4%, signaling viable nephrons on the brink of ischemic Acute Tubular Necrosis (ATN).',
    telemetryValues: [
      { id: 'cr', labelFa: 'کراتینین سرم', labelEn: 'Serum Cr', value: '2.4', unit: 'mg/dL', reference: '0.7–1.2', status: 'critical' },
      { id: 'fena', labelFa: 'کسر دفع سدیم (FENa)', labelEn: 'FENa Index', value: '0.4', unit: '%', reference: '<1% Prerenal', status: 'caution' },
      { id: 'map', labelFa: 'فشار متوسط (MAP)', labelEn: 'Arterial MAP', value: '58', unit: 'mmHg', reference: '65–75', status: 'critical' },
      { id: 'uop', labelFa: 'برون‌ده ادراری', labelEn: 'Urine Output', value: '16', unit: 'mL/h', reference: '≥40', status: 'critical' },
    ],
    interpretationPromptFa: 'یافته هم‌زمان FENa برابر ۰٫۴٪ و MAP 58 چه پیامی درباره وضعیت پاتوفیزیولوژیک گلومرول و توبول‌ها دارد؟',
    interpretationPromptEn: 'What does the combination of FENa 0.4% and MAP 58 mmHg reveal about glomerular and tubular physiology?',
    interpretationOptions: [
      {
        id: 'prerenal_hypoperfusion_reversible',
        isCorrect: true,
        labelFa: 'توبول‌های کلیه هنوز سالم‌اند و به‌شدت در حال بازجذب سدیم برای حفظ حجم هستند؛ اما فشار فیلتراسیون گلومرولی سقوط کرده و بدون احیای سریع پرفیوژن به ATN ایسکمیک تبدیل می‌شود',
        labelEn: 'Tubular reabsorption remains intact (avid Na⁺ conservation), but glomerular filtration pressure has collapsed—requiring rapid perfusion rescue before ischemic ATN sets in',
        rationaleFa:
          'دقیق است! پنجره طلایی در AKI پیش‌کلیوی بازیابی پیش‌بار و MAP در محدوده ۶۵ تا ۷۵ پیش از مرگ سلول‌های توبولی است.',
        rationaleEn:
          'Exact! Low FENa (<1%) means nephrons are still salvageable if intravascular preload and MAP 65–75 mmHg are restored promptly.',
      },
      {
        id: 'established_irreversible_esrd',
        isCorrect: false,
        labelFa: 'بیمار دچار نارسایی مزمن غیرقابل‌برگشت کلیه است و احیای همودینامیک هیچ اثری بر فیلتراسیون ندارد',
        labelEn: 'This represents irreversible ESRD unaffected by hemodynamic resuscitation',
        rationaleFa:
          'کراتینین پایه ۰٫۹ و FENa زیر ۱٪ کاملاً به نفع آسیب حاد و برگشت‌پذیر پیش‌کلیوی است.',
        rationaleEn:
          'Baseline Cr 0.9 and FENa 0.4% confirm acute, potentially reversible prerenal hypoperfusion.',
      },
      {
        id: 'needs_high_dose_furosemide_first',
        isCorrect: false,
        labelFa: 'اولین اقدام، تزریق دوز بالای فوروزماید برای مجبور کردن کلیه کم‌خون به تولید ادرار است',
        labelEn: 'First-line therapy is high-dose furosemide to force urine out of a hypoperfused kidney',
        rationaleFa:
          'تزریق دیورتیک در بیمار کم‌حجم و هیپوتانسیو، حجم خون و پرفیوژن کلیه را بدتر کرده و مستقیماً باعث نکروز توبولی می‌شود!',
        rationaleEn:
          'Diuretics in a volume-depleted hypotensive patient worsen renal ischemia and accelerate tubular necrosis!',
      },
    ],
    strategyPromptFa: 'بهترین راهبرد محافظت از نفرون (Renal Protection) در این AKI سپتیک کدام است؟',
    strategyPromptEn: 'Select the optimal nephron-protective resuscitation strategy for septic prerenal AKI:',
    strategyOptions: [
      {
        id: 'balanced_crystalloid_norepi_hold_nephrotoxins',
        isCorrect: true,
        labelFa: 'احیای حجم با کریستالوئید متعادل (رینگر لاکتات / پلاسمالایت) + تیتر نورآدرنالین برای هدف MAP ۶۵–۷۵ + قطع فوری داروهای نفروتوکسیک (NSAID/ACEi)',
        labelEn: 'Balanced crystalloid resuscitation (Lactated Ringer’s / Plasma-Lyte) + norepinephrine targeting MAP 65–75 mmHg + immediate nephrotoxin hold',
        rationaleFa:
          'انتخاب طلایی! کریستالوئید متعادل از اسیدوز هیپرکلرمیک و انقباض شریانچه آوران (برخلاف حجم بالای 0.9% NaCl) جلوگیری کرده و MAP ایمن فیلتراسیون گلومرولی را برمی‌گرداند.',
        rationaleEn:
          'Gold standard! Balanced crystalloids avoid hyperchloremic afferent arteriolar vasoconstriction while MAP 65–75 mmHg restores glomerular filtration.',
      },
      {
        id: 'low_dose_renal_dopamine_only',
        isCorrect: false,
        labelFa: 'انفوزیون «دوز کلیوی» دوپامین به‌عنوان تنها درمان بدون اصلاح حجم مایع',
        labelEn: 'Low-dose "renal dopamine" alone without volume or MAP resuscitation',
        rationaleFa:
          'مطالعات بالینی نشان داده‌اند دوز پایین دوپامین از AKI پیشگیری نمی‌کند و تنها خطر تاکی‌آریتمی و ایسکمی روده را بالا می‌برد.',
        rationaleEn:
          'Clinical trials conclusively show low-dose dopamine fails to prevent AKI and increases tachyarrhythmia risk.',
      },
      {
        id: 'massive_6l_normal_saline_push',
        isCorrect: false,
        labelFa: 'تزریق ۶ لیتر سرم نرمال سالین ۰٫۹٪ بدون بررسی احتقان ریوی و کلیوی',
        labelEn: 'Push 6 L of 0.9% normal saline without reassessing venous congestion',
        rationaleFa:
          'اضافه‌بار مایع و کلر بالا باعث ادم بینابینی کلیه (کپسول سفت کلیه)، اسیدوز هیپرکلرمیک و افت شدیدتر GFR می‌شود.',
        rationaleEn:
          'Excessive chloride-rich fluid causes renal interstitial edema inside the tight renal capsule and worsens AKI.',
      },
    ],
    titration: {
      modeLabelFa: 'تیتر احیای کریستالوئید متعادل و هدف MAP با نورآدرنالین (بازیابی eGFR)',
      modeLabelEn: 'Dual Titration: Balanced Crystalloid Volume & Norepinephrine MAP Target',
      primaryMetricLabelFa: 'فیلتراسیون (eGFR)',
      primaryMetricLabelEn: 'Predicted eGFR',
      primaryMetricShort: 'eGFR',
      primaryMetricUnit: 'mL/min',
      primaryMetricDecimals: 0,
      primaryAxisMin: 10,
      primaryAxisMax: 105,
      primaryAxisMid: 55,
      uopAxisMax: 200,
      baselinePrimaryMetric: 28,
      baselineUop: 16,
      secondaryIndexLabelFa: 'فشار پرفیوژن کلیه',
      secondaryIndexLabelEn: 'Renal Perfusion',
      primaryControl: {
        labelFa: 'کریستالوئید متعادل (رینگر لاکتات)',
        labelEn: 'Balanced Crystalloid (LR)',
        unit: 'mL',
        min: 0,
        max: 3000,
        step: 250,
        initial: 250,
        targetMin: 1250,
        targetMax: 2000,
        optimal: 1500,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'هدف MAP با نورآدرنالین',
        labelEn: 'Norepinephrine MAP Target',
        unit: 'mmHg',
        min: 55,
        max: 95,
        step: 5,
        initial: 60,
        targetMin: 65,
        targetMax: 75,
        optimal: 70,
        decimals: 0,
      },
      targetPrimaryMin: 56,
      targetPrimaryMax: 96,
      targetUopMin: 55,
      targetUopMax: 135,
      targetGoalFa: 'بازیابی فیلتراسیون گلومرولی (eGFR ۵۶–۹۶ mL/min) و خروج از الیگوری (UOP ۵۵–۱۳۵ mL/h) بدون اضافه‌بار حجم یا تنگی بیش‌ازحد عروق کلیوی',
      targetGoalEn: 'Restore glomerular filtration (eGFR 56–96 mL/min) and reverse oliguria (UOP 55–135 mL/h) without fluid overload or excess vasoconstriction',
      lowPrimaryNoteFa: 'پرفیوژن کلیوی ناکافی (eGFR < 56): پیش‌بار یا فشار شریانی برای فیلتراسیون گلومرولی کم است — یا اضافه‌بار مایع/تنگی عروقی باعث افت فیلتراسیون شده است!',
      lowPrimaryNoteEn: 'Inadequate renal filtration (eGFR < 56): insufficient preload/MAP—or excessive fluid congestion / vasoconstriction—is limiting GFR!',
      targetNoteFa: 'پرفیوژن نفرون بازیابی شد! گلومرول با فشار ایمن فیلتر می‌کند، الیگوری برطرف شد و روند کراتینین رو به بهبود است.',
      targetNoteEn: 'Nephron perfusion rescued! Glomerular filtration pressure is restored, oliguria resolved, and ATN averted.',
      highPrimaryNoteFa: 'فشار وازوپرسور بیش‌ازحد بالاست: MAP بالای ۸۰ خطر آریتمی و ایسکمی میکروسیرکولاسیون کلیه را افزایش می‌دهد.',
      highPrimaryNoteEn: 'Excessive vasopressor drive: driving MAP > 80 mmHg increases arrhythmia and renal microcirculatory constriction risk.',
      oliguricNoteFa: 'الیگوری پایدار (UOP < 55 mL/h): جریان ادرار هنوز زیر آستانه ایمن ۰٫۵ mL/kg/h است؛ حجم متعادل و MAP هدف را تنظیم کنید.',
      oliguricNoteEn: 'Persistent oliguria (UOP < 55 mL/h): urine flow remains below protective thresholds—optimize balanced volume and MAP.',
      polyuricNoteFa: 'اضافه‌بار مایع وریدی (UOP > 135 یا حجم > 2250 mL): تزریق بی‌رویه سرم خطر ادم ریوی و احتقان کپسول کلیه را بالا می‌برد.',
      polyuricNoteEn: 'Fluid overload warning (> 2250 mL): excessive volume drives pulmonary edema and renal venous congestion.',
    },
    reassessmentPromptFa: 'کدام برنامه پایش ۲۴ ساعته برای اطمینان از بهبود پایدار AKI و ایمنی دارویی ضروری است؟',
    reassessmentPromptEn: 'Which 24-hour reassessment ensures durable AKI recovery and medication safety?',
    reassessmentOptions: [
      {
        id: 'hourly_uop_daily_cr_renal_dose_abx',
        isCorrect: true,
        labelFa: 'ثبت ساعتی برون‌ده ادراری (هدف ≥ 0.5 mL/kg/h)، روند روزانه Cr/K⁺/بیکربنات، تنظیم دوز آنتی‌بیوتیک بر پایه GFR و ارزیابی پویای پاسخ به مایع',
        labelEn: 'Strict hourly urine output (≥ 0.5 mL/kg/h), daily Cr/K⁺/bicarbonate trends, renal-adjusted antibiotic dosing, and dynamic fluid-responsiveness checks',
        rationaleFa:
          'دقیق است! پایش ساعتی ادرار همراه با تعدیل دوز آنتی‌بیوتیک‌ها (مانند وانکومایسین/بتالاکتام‌ها) مانع سمیت ثانویه توبولی می‌شود.',
        rationaleEn:
          'Correct! Hourly UOP tracking plus renal antimicrobial dose adjustment prevents secondary drug-induced nephrotoxicity.',
      },
      {
        id: 'add_contrast_ct_daily_and_nsaid',
        isCorrect: false,
        labelFa: 'تجویز مسکن NSAID همراه با تکرار روزانه ماده حاجب یددار بدون هیدراتاسیون',
        labelEn: 'Give scheduled NSAIDs and daily IV iodinated contrast without prophylaxis',
        rationaleFa:
          'NSAIDها با مهار پروستاگلاندین‌ها شریانچه آوران را منقبض کرده و AKI را به‌شدت تشدید می‌کنند.',
        rationaleEn:
          'NSAIDs block vasodilatory prostaglandins in the afferent arteriole, crashing GFR in septic AKI.',
      },
      {
        id: 'remove_foley_ignore_output',
        isCorrect: false,
        labelFa: 'توقف کامل ثبت میزان ادرار پس از اولین لیتر سرم',
        labelEn: 'Stop tracking urine output after the first liter of fluid',
        rationaleFa:
          'روند ساعتی ادرار حساس‌ترین شاخص بالینی پاسخ نفرون و کشف زودهنگام تبدیل به ATN است.',
        rationaleEn:
          'Hourly urine output is the earliest bedside indicator of nephron recovery versus progression to ATN.',
      },
    ],
    pearlFa:
      'در AKI سپتیک پیش‌کلیوی (FENa < 1%)، سه کلید طلایی عبارت‌اند از: کریستالوئید متعادل به اندازه کافی (نه اضافه‌بار)، هدف MAP ۶۵–۷۵ با نورآدرنالین، و قطع فوری نفروتوکسین‌ها.',
    pearlEn:
      'In septic prerenal AKI (FENa < 1%), protect nephrons with balanced crystalloids (avoiding overload), norepinephrine targeting MAP 65–75 mmHg, and strict nephrotoxin avoidance.',
  },

  cardiorenal_volume_overload: {
    id: 'cardiorenal_volume_overload',
    code: 'NEP-04',
    index: 3,
    category: 'volume_dialysis',
    primarySystem: 'urinary',
    targetAnatomyId: 'loop_of_henle',
    targetScale: 'micro',
    titleFa: 'سندرم کاردیورنال حاد (Type 1) و شکستن مقاومت دیورتیکی قوس هنله',
    titleEn: 'Acute Cardiorenal Syndrome (Type 1) & Diuretic Resistance',
    subtitleFa: 'احتقان وریدی کلیه (CVP 19) · بلوک ترتیبی نفرون (لوپ + تیازید)',
    subtitleEn: 'Renal Venous Congestion (CVP 19) · Sequential Nephron Blockade',
    patientProfileFa: 'بیمار ۷۱ ساله · نارسایی قلبی حاد · CVP 19 · Urine Na⁺ 28 · +4.8 L',
    patientProfileEn: '71-year-old · Acute ADHF · CVP 19 · Spot Urine Na⁺ 28 · +4.8 L',
    clinicalSummaryFa:
      'بیمار با نارسایی قلبی جبران‌نشده و اضافه‌بار ۴٫۸ لیتری مایع، رغم دریافت بولوس‌های معمولی فوروزماید، همچنان دچار تنگی نفس، ادم و افزایش کراتینین (eGFR 34) است. سدیم ادرار نقطه‌ای ۲۸ و فشار وریدی مرکزی (CVP) برابر ۱۹ میلی‌متر جیوه است.',
    clinicalSummaryEn:
      'Patient with acute decompensated heart failure (+4.8 L volume overload) remains congested with worsening eGFR (34 mL/min) despite standard furosemide boluses. CVP is 19 mmHg and 2-hour spot urine Na⁺ is only 28 mEq/L.',
    telemetryValues: [
      { id: 'cvp', labelFa: 'فشار وریدی (CVP)', labelEn: 'Central Venous CVP', value: '19', unit: 'mmHg', reference: '4–8', status: 'critical' },
      { id: 'una', labelFa: 'سدیم ادرار نقطه‌ای', labelEn: 'Spot Urine Na⁺', value: '28', unit: 'mEq/L', reference: '>50–70', status: 'critical' },
      { id: 'egfr', labelFa: 'فیلتراسیون (eGFR)', labelEn: 'Est. GFR', value: '34', unit: 'mL/min', reference: '>60', status: 'caution' },
      { id: 'bal', labelFa: 'تراز مایعات', labelEn: 'Net Balance', value: '+4.8', unit: 'L', reference: 'Euvolemic', status: 'critical' },
    ],
    interpretationPromptFa: 'عامل اصلی افت eGFR و مقاومت به دوز معمولی فوروزماید در سندرم کاردیورنال حاد (Type 1) چیست؟',
    interpretationPromptEn: 'What primarily drives falling eGFR and diuretic resistance in Type 1 Acute Cardiorenal Syndrome?',
    interpretationOptions: [
      {
        id: 'renal_venous_congestion_and_distal_rebound',
        isCorrect: true,
        labelFa: 'فشار بالای ورید کلیوی (CVP 19) گرادیان فیلتراسیون گلومرول (MAP − CVP) را خفه کرده و هیپرتروفی توبول دور سدیم فرارکرده از قوس هنله را دوباره جذب می‌کند',
        labelEn: 'High renal venous pressure (CVP 19) chokes the trans-glomerular gradient (MAP − CVP), while hypertrophied distal tubules reclaim Na⁺ escaping the Loop of Henle',
        rationaleFa:
          'دقیق است! برخلاف تصور قدیمی، «تخلیه مؤثر احتقان وریدی» فشار روی کپسول کلیه را کاهش داده و فیلتراسیون کلیه را بهبود می‌بخشد.',
        rationaleEn:
          'Exact! Relieving renal venous congestion restores the trans-renal perfusion gradient—aggressive yet controlled natriuresis actually rescues GFR.',
      },
      {
        id: 'severe_dehydration_needs_3l_saline',
        isCorrect: false,
        labelFa: 'بیمار دچار کم‌آبی شدید است و باید فوری ۳ لیتر سرم نمکی تزریق شود',
        labelEn: 'The patient is severely dehydrated and needs 3 L of IV saline immediately',
        rationaleFa:
          'با CVP 19 و تراز مایع +۴٫۸ لیتر، تزریق سرم باعث ادم حاد ریوی مرگبار و خفگی بیشتر کلیه‌ها می‌شود!',
        rationaleEn:
          'With CVP 19 and +4.8 L overload, IV saline triggers flash pulmonary edema and worsens renal venous congestion!',
      },
      {
        id: 'stop_all_diuretics_for_cr_bump',
        isCorrect: false,
        labelFa: 'با هر افزایش جزئی کراتینین باید تمام دیورتیک‌ها را کاملاً قطع کرد',
        labelEn: 'All diuretics must be stopped completely at the slightest creatinine rise',
        rationaleFa:
          'قطع زودهنگام دیورتیک در بیمار محتقن (CVP 19) احتقان کلیوی و مرگ‌ومیر قلبی را به‌شدت افزایش می‌دهد.',
        rationaleEn:
          'Withholding diuretics while severely congested leaves renal venous pressure high and worsens mortality.',
      },
    ],
    strategyPromptFa: 'مؤثرترین استراتژی برای شکستن مقاومت دیورتیکی (Urine Na⁺ 28) و تخلیه ایمن احتقان کدام است؟',
    strategyPromptEn: 'Select the strongest strategy to overcome loop diuretic resistance (spot urine Na⁺ 28 mEq/L):',
    strategyOptions: [
      {
        id: 'escalated_iv_loop_plus_thiazide_blockade',
        isCorrect: true,
        labelFa: 'تشدید انفوزیون وریدی دیورتیک لوپ (فوروزماید بر کانال NKCC2 قوس هنله) همراه با بلوک ترتیبی توبول دور (کلروتیازید وریدی یا متولازون) با هدف UOP ۱۲۰–۲۴۰ mL/h',
        labelEn: 'Escalated IV loop diuretic infusion (NKCC2 blockade) paired with sequential distal blockade (IV chlorothiazide or metolazone) targeting UOP 120–240 mL/h',
        rationaleFa:
          'انتخاب طلایی! ترکیب بلوک قوس هنله و توبول پیچ‌خورده دور، ناتریورز را چندبرابر کرده، CVP را پایین می‌آورد و فیلتراسیون گلومرولی را آزاد می‌کند.',
        rationaleEn:
          'Gold standard! Sequential nephron blockade shuts down distal sodium escape, drops CVP, and relieves renal venous congestion.',
      },
      {
        id: 'oral_low_dose_furosemide_20mg',
        isCorrect: false,
        labelFa: 'تجویز قرص خوراکی ۲۰ میلی‌گرمی فوروزماید یک‌بار در روز',
        labelEn: 'Give low-dose 20 mg oral furosemide once daily',
        rationaleFa:
          'ادم دیواره روده جذب خوراکی فوروزماید را مختل کرده و دوز ۲۰ میلی‌گرم هرگز به آستانه ناتریورتیک قوس هنله در eGFR 34 نمی‌رسد.',
        rationaleEn:
          'Gut wall edema impairs oral absorption, and 20 mg fails to reach the loop diuretic ceiling threshold at eGFR 34.',
      },
      {
        id: 'high_dose_nsaid_for_edema',
        isCorrect: false,
        labelFa: 'افزودن دوز بالای ناپروکسن برای کاهش التهاب دیواره رگ‌ها',
        labelEn: 'Add high-dose naproxen to reduce vascular inflammation',
        rationaleFa:
          'NSAIDها اثر دیورتیک‌های لوپ را خنثی کرده و احتباس سدیم و نارسایی قلبی-کلیوی را تشدید می‌کنند.',
        rationaleEn:
          'NSAIDs directly blunt loop diuretic efficacy and precipitate acute decompensated heart failure and AKI.',
      },
    ],
    titration: {
      modeLabelFa: 'بلوک ترتیبی نفرون: انفوزیون فوروزماید وریدی + کلروتیازید توبول دور',
      modeLabelEn: 'Sequential Nephron Blockade: IV Furosemide Infusion + IV Chlorothiazide',
      primaryMetricLabelFa: 'بازیابی eGFR (رفع احتقان)',
      primaryMetricLabelEn: 'Decongested eGFR',
      primaryMetricShort: 'eGFR',
      primaryMetricUnit: 'mL/min',
      primaryMetricDecimals: 0,
      primaryAxisMin: 15,
      primaryAxisMax: 80,
      primaryAxisMid: 48,
      uopAxisMax: 360,
      baselinePrimaryMetric: 34,
      baselineUop: 42,
      secondaryIndexLabelFa: 'تخمین CVP (احتقان)',
      secondaryIndexLabelEn: 'Predicted CVP',
      primaryControl: {
        labelFa: 'انفوزیون فوروزماید وریدی',
        labelEn: 'IV Furosemide Infusion',
        unit: 'mg/h',
        min: 0,
        max: 30,
        step: 2.5,
        initial: 2.5,
        targetMin: 10,
        targetMax: 17.5,
        optimal: 15,
        decimals: 1,
      },
      secondaryControl: {
        labelFa: 'کلروتیازید وریدی (بلوک توبول دور)',
        labelEn: 'IV Chlorothiazide (Distal Block)',
        unit: 'mg',
        min: 0,
        max: 1000,
        step: 125,
        initial: 0,
        targetMin: 250,
        targetMax: 500,
        optimal: 375,
        decimals: 0,
      },
      targetPrimaryMin: 44,
      targetPrimaryMax: 68,
      targetUopMin: 120,
      targetUopMax: 240,
      targetGoalFa: 'کاهش احتقان وریدی کلیه برای ارتقای eGFR به ۴۴–۶۸ mL/min و ناتریورز ایمن (UOP ۱۲۰–۲۴۰ mL/h) بدون تخلیه شدید حجم و هیپوکالمی',
      targetGoalEn: 'Decongest renal veins to lift eGFR to 44–68 mL/min with controlled natriuresis (UOP 120–240 mL/h) without hypovolemic crash',
      lowPrimaryNoteFa: 'فیلتراسیون کلیه هنوز تحت فشار است (eGFR < 44): یا احتقان وریدی (CVP) تخلیه نشده، یا دیورز افراطی باعث افت پیش‌بار شده است.',
      lowPrimaryNoteEn: 'Renal filtration remains impaired (eGFR < 44): either venous congestion persists or over-diuresis has depleted intravascular preload.',
      targetNoteFa: 'تخلیه طلایی کاردیورنال! فشار وریدی کلیه (CVP) پایین آمد، مقاومت دیورتیکی شکسته شد و eGFR به‌طور محسوسی بهبود یافت.',
      targetNoteEn: 'Optimal cardiorenal decongestion! CVP dropped, diuretic resistance broke cleanly, and glomerular filtration improved.',
      highPrimaryNoteFa: 'روند فیلتراسیون بالاست اما مراقب افت الکترولیت‌ها باشید.',
      highPrimaryNoteEn: 'Filtration is brisk—watch closely for electrolyte depletion.',
      oliguricNoteFa: 'ناتریورز ناکافی (UOP < 120 mL/h): مقاومت دیورتیکی هنوز نشکسته است؛ انفوزیون فوروزماید و دوز کلروتیازید را افزایش دهید.',
      oliguricNoteEn: 'Subtherapeutic natriuresis (UOP < 120 mL/h): loop resistance persists—escalate furosemide infusion and distal blockade.',
      polyuricNoteFa: 'دیورز بیش‌ازحد شدید (UOP > 240 mL/h)! خطر هیپوکالمی شدید، آلکالوز انقباضی و سقوط ناگهانی فشار خون؛ دوز دیورتیک‌ها را ملایم‌تر کنید.',
      polyuricNoteEn: 'Excessive diuresis (UOP > 240 mL/h)! Risk of profound hypokalemia, contraction alkalosis, and hypotension—step diuretics back.',
    },
    reassessmentPromptFa: 'کدام الگوی پایش حین بلوک ترتیبی نفرون (لوپ + تیازید) برای حفظ ایمنی قلب و کلیه الزامی است؟',
    reassessmentPromptEn: 'Which monitoring routine is mandatory during sequential nephron blockade (loop + thiazide)?',
    reassessmentOptions: [
      {
        id: 'spot_una_k_mg_daily_weight',
        isCorrect: true,
        labelFa: 'چک سدیم ادرار ۲ ساعته (هدف > 50–70 mEq/L)، پایش مکرر پتاسیم و منیزیم سرم با جبران فعال، وزن روزانه و توقف تیازید پس از دستیابی به یوولمی',
        labelEn: '2-hour spot urine Na⁺ (> 50–70 mEq/L), frequent K⁺ & Mg²⁺ monitoring with aggressive repletion, daily weights, and stepping off thiazide at euvolemia',
        rationaleFa:
          'دقیق است! بلوک ترتیبی نفرون دفع پتاسیم و منیزیم را به‌شدت افزایش می‌دهد و پایش فعال الکترولیت‌ها مانع آریتمی بطنی (Torsades) می‌شود.',
        rationaleEn:
          'Correct! Sequential blockade drives heavy kaliuresis and magnesiuria; active electrolyte repletion prevents lethal ventricular arrhythmias.',
      },
      {
        id: 'never_check_potassium_or_magnesium',
        isCorrect: false,
        labelFa: 'عدم نیاز به چک پتاسیم و منیزیم زیرا بیماران کلیوی هرگز دچار هیپوکالمی نمی‌شوند',
        labelEn: 'No need to check K⁺ or Mg²⁺ since renal patients never develop hypokalemia',
        rationaleFa:
          'ترکیب فوروزماید و کلروتیازید می‌تواند ظرف چند ساعت پتاسیم و منیزیم را به سطوح آریتمی‌زا سقوط دهد.',
        rationaleEn:
          'Combined loop + thiazide blockade can rapidly crash K⁺ and Mg²⁺ to arrhythmogenic levels.',
      },
      {
        id: 'give_extra_dietary_salt_bolus',
        isCorrect: false,
        labelFa: 'تجویز رژیم پرنمک برای جبران سدیم ادرار',
        labelEn: 'Prescribe a high-salt diet to replace urinary sodium',
        rationaleFa:
          'ورود مجدد سدیم بالا احتقان قلبی-کلیوی و ادم ریوی را بازمی‌گرداند.',
        rationaleEn:
          'High sodium intake directly reverses decongestion and worsens pulmonary edema.',
      },
    ],
    pearlFa:
      'در سندرم کاردیورنال حاد، احتقان وریدی (CVP بالا) دشمن اصلی کلیه است؛ با بلوک ترتیبی قوس هنله + توبول دور، سدیم ادرار ۲ ساعته (>50–70) را هدف بگیرید و پتاسیم/منیزیم را هوشیارانه جبران کنید.',
    pearlEn:
      'In acute cardiorenal syndrome, renal venous congestion is the prime enemy: overcome loop resistance with sequential distal blockade, track 2h spot urine Na⁺ (>50–70), and aggressively replete K⁺ and Mg²⁺.',
  },

  rhabdomyolysis_atn_crisis: {
    id: 'rhabdomyolysis_atn_crisis',
    code: 'NEP-05',
    index: 4,
    category: 'aki_perfusion',
    primarySystem: 'urinary',
    targetAnatomyId: 'ureters',
    targetScale: 'meso',
    titleFa: 'رابدومیولیز شدید، میوگلوبینوری و پیشگیری از نکروز توبولی (ATN)',
    titleEn: 'Severe Rhabdomyolysis, Myoglobinuria & ATN Prevention',
    subtitleFa: 'CK 48,000 و ادرار اسیدی (pH 5.2) · شستشوی توبولی و قلیایی‌سازی ادرار',
    subtitleEn: 'CK 48,000 & Acidic Urine (pH 5.2) · High-Flow Washout + Alkalinization',
    patientProfileFa: 'بیمار ۳۴ ساله · آسیب لهیدگی · CK 48,000 U/L · Urine pH 5.2 · UOP 24',
    patientProfileEn: '34-year-old · Crush injury · CK 48,000 U/L · Urine pH 5.2 · UOP 24',
    clinicalSummaryFa:
      'بیمار پس از آسیب لهیدگی عضلانی با ادرار تیره چای‌رنگ، کراتین کیناز ۴۸٬۰۰۰ و پتاسیم ۵٫۶ بستری شده است. pH ادرار ۵٫۲ (اسیدی) و جریان ادرار ۲۴ میلی‌لیتر در ساعت است؛ میوگلوبین آزادشده در حال رسوب به شکل سیلندرهای مسدودکننده در توبول‌های کلیه است.',
    clinicalSummaryEn:
      'Patient following crush injury presents with tea-colored urine, CK 48,000 U/L, K⁺ 5.6 mEq/L, acidic urine pH 5.2, and oliguria (24 mL/h). Filtered myoglobin is precipitating into obstructive tubular pigment casts.',
    telemetryValues: [
      { id: 'ck', labelFa: 'آنزیم CK سرم', labelEn: 'Serum CK', value: '48k', unit: 'U/L', reference: '<200', status: 'critical' },
      { id: 'uph', labelFa: 'pH ادرار', labelEn: 'Urine pH', value: '5.2', unit: 'pH', reference: '≥6.5 goal', status: 'critical' },
      { id: 'k', labelFa: 'پتاسیم سرم (K⁺)', labelEn: 'Serum K⁺', value: '5.6', unit: 'mEq/L', reference: '3.5–5.0', status: 'caution' },
      { id: 'uop', labelFa: 'برون‌ده ادراری', labelEn: 'Urine Output', value: '24', unit: 'mL/h', reference: '200–300', status: 'critical' },
    ],
    interpretationPromptFa: 'چرا ادرار اسیدی (pH 5.2) همراه با الیگوری در رابدومیولیز باعث نابودی سریع توبول‌های کلیه (ATN) می‌شود؟',
    interpretationPromptEn: 'Why does acidic urine (pH 5.2) combined with oliguria rapidly trigger Acute Tubular Necrosis in rhabdomyolysis?',
    interpretationOptions: [
      {
        id: 'acidic_myoglobin_cast_and_oxidative_toxicity',
        isCorrect: true,
        labelFa: 'در محیط اسیدی (pH < 6.0)، میوگلوبین با پروتئین تام-هورسفال رسوب کرده و سیلندرهای مسدودکننده توبولی می‌سازد و با آزادسازی رادیکال‌های آزاد آهن به سلول‌های توبولی آسیب مستقیم می‌زند',
        labelEn: 'In acidic urine (pH < 6.0), myoglobin precipitates with Tamm-Horsfall protein into obstructive casts and releases iron-driven free radicals causing direct tubular necrosis',
        rationaleFa:
          'دقیق است! افزایش سریع جریان ادرار (۲۰۰ تا ۳۰۰ mL/h) میوگلوبین را شستشو می‌دهد و رساندن pH ادرار به ≥ ۶٫۵ حلالیت پیگمان هم را به‌شدت افزایش می‌دهد.',
        rationaleEn:
          'Exact! High tubular flow (200–300 mL/h) flushes pigment load while urine alkalinization (pH ≥ 6.5) prevents Tamm-Horsfall cast precipitation.',
      },
      {
        id: 'ck_molecule_blocks_ureter_directly',
        isCorrect: false,
        labelFa: 'مولکول آنزیم CK مستقیماً به سنگ جامد در مثانه تبدیل می‌شود',
        labelEn: 'Creatine kinase enzymes directly crystallize into solid bladder stones',
        rationaleFa:
          'آنزیم CK تنها نشانگر شدت تخریب عضله است؛ عامل سمی برای نفرون‌ها «میوگلوبین» و کاهش حجم داخل‌عروقی ناشی از ادم عضله است.',
        rationaleEn:
          'CK marks muscle breakdown severity; the actual nephrotoxin is filtered myoglobin combined with third-space hypovolemia.',
      },
      {
        id: 'restrict_fluids_to_rest_kidneys',
        isCorrect: false,
        labelFa: 'محدودیت شدید مایعات برای «استراحت دادن» به کلیه‌ها بهترین راه محافظت است',
        labelEn: 'Strict fluid restriction to "rest the kidneys" prevents pigment injury',
        rationaleFa:
          'محدودیت مایعات ادرار را غلیظ‌تر کرده و انسداد توبولی با سیلندرهای میوگلوبین را قطعی می‌کند!',
        rationaleEn:
          'Fluid restriction concentrates tubular myoglobin and accelerates complete intratubular cast obstruction!',
      },
    ],
    strategyPromptFa: 'مؤثرترین پروتکل نجات کلیه برای شستشوی میوگلوبین و جلوگیری از دیالیز دائمی چیست؟',
    strategyPromptEn: 'Select the optimal renal-rescue protocol to flush myoglobin and prevent dialysis-dependent ATN:',
    strategyOptions: [
      {
        id: 'brisk_crystalloid_plus_bicarb_alkalinization',
        isCorrect: true,
        labelFa: 'احیای سریع و هدفمند با کریستالوئید ایزوتونیک (هدف UOP ۲۰۰–۳۰۰ mL/h) + تیتر ایمن بی‌کربنات سدیم وریدی برای حفظ pH ادرار ۶٫۵ تا ۷٫۳ (با پایش کلسیم و pH خون)',
        labelEn: 'Brisk isotonic crystalloid infusion targeting UOP 200–300 mL/h + titrated IV sodium bicarbonate to hold urine pH 6.5–7.3 (monitoring Ca²⁺ & blood pH)',
        rationaleFa:
          'انتخاب طلایی! ترکیب جریان بالای شستشوی توبولی و قلیایی‌سازی کنترل‌شده ادرار، رسوب میوگلوبین را متوقف کرده و هم‌زمان به مهار هایپرکالمی کمک می‌کند.',
        rationaleEn:
          'Gold standard! Brisk tubular washout plus controlled urine alkalinization prevents heme cast plugging while helping buffer hyperkalemia.',
      },
      {
        id: 'give_calcium_and_acidify_urine',
        isCorrect: false,
        labelFa: 'اسیدی کردن بیشتر ادرار با کلرید آمونیوم و تزریق روتین کلسیم بدون تغییرات ECG',
        labelEn: 'Acidify urine further and give routine IV calcium despite normal ECG',
        rationaleFa:
          'اسیدی کردن ادرار رسوب میوگلوبین را فاجعه‌بار می‌کند و تزریق غیرضروری کلسیم در رابدومیولیز باعث رسوب کلسیم در عضلات آسیب‌دیده و هیپرکلسمی تأخیری می‌شود.',
        rationaleEn:
          'Urine acidification worsens cast precipitation, and routine calcium (without hyperkalemic ECG toxicity or tetany) deposits in injured muscle.',
      },
      {
        id: 'mannitol_without_fluid_resuscitation',
        isCorrect: false,
        labelFa: 'تزریق دوز بالای مانیتول بدون احیای مایع در بیمار الیگوریک',
        labelEn: 'High-dose mannitol without prior volume resuscitation in an oliguric patient',
        rationaleFa:
          'مانیتول در بیمار کم‌حجم یا آنوریک باعث آسیب اسموتیک نفرون و اضافه‌بار حجمی خطرناک می‌شود.',
        rationaleEn:
          'Mannitol in an under-resuscitated or oliguric patient risks osmotic nephrosis and pulmonary edema.',
      },
    ],
    titration: {
      modeLabelFa: 'تیتر شستشوی توبولی (کریستالوئید ایزوتونیک) و قلیایی‌سازی ادرار (بی‌کربنات)',
      modeLabelEn: 'Dual Titration: Isotonic Washout Flow & IV Sodium Bicarbonate Alkalinization',
      primaryMetricLabelFa: 'pH ادرار (حلالیت پیگمان)',
      primaryMetricLabelEn: 'Predicted Urine pH',
      primaryMetricShort: 'U-pH',
      primaryMetricUnit: 'pH',
      primaryMetricDecimals: 2,
      primaryAxisMin: 4.8,
      primaryAxisMax: 8.0,
      primaryAxisMid: 6.5,
      uopAxisMax: 420,
      baselinePrimaryMetric: 5.2,
      baselineUop: 24,
      secondaryIndexLabelFa: 'خطر رسوب سیلندر هم',
      secondaryIndexLabelEn: 'Heme Cast Risk',
      primaryControl: {
        labelFa: 'نرخ انفوزیون کریستالوئید ایزوتونیک',
        labelEn: 'Isotonic Crystalloid Flow',
        unit: 'mL/h',
        min: 0,
        max: 500,
        step: 50,
        initial: 50,
        targetMin: 250,
        targetMax: 350,
        optimal: 300,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'بی‌کربنات سدیم وریدی (قلیایی‌سازی)',
        labelEn: 'IV Sodium Bicarbonate',
        unit: 'mEq',
        min: 0,
        max: 200,
        step: 25,
        initial: 0,
        targetMin: 75,
        targetMax: 125,
        optimal: 100,
        decimals: 0,
      },
      targetPrimaryMin: 6.5,
      targetPrimaryMax: 7.3,
      targetUopMin: 190,
      targetUopMax: 300,
      targetGoalFa: 'قلیایی‌سازی ایمن ادرار به pH ۶٫۵–۷٫۳ و برقراری جریان شستشوی توبولی ۱۹۰–۳۰۰ mL/h بدون آلکالمی شدید یا ادم ریوی',
      targetGoalEn: 'Alkalinize urine safely to pH 6.5–7.3 while sustaining tubular washout flow at 190–300 mL/h without severe alkalemia or pulmonary edema',
      lowPrimaryNoteFa: 'ادرار همچنان اسیدی است (U-pH < 6.5): سیلندرهای میوگلوبین در توبول‌ها رسوب می‌کنند؛ بی‌کربنات سدیم را برای رسیدن به ≥ ۶٫۵ افزایش دهید.',
      lowPrimaryNoteEn: 'Urine remains acidic (pH < 6.5): myoglobin pigment casts are precipitating—titrate IV bicarbonate upward toward ≥ 6.5.',
      targetNoteFa: 'شستشوی کامل نفرون! ادرار در محدوده قلیایی ایمن (۶٫۵–۷٫۳) شفاف شد و جریان ۲۰۰–۳۰۰ mL/h میوگلوبین را بدون خطر ادم ریوی پاک‌سازی می‌کند.',
      targetNoteEn: 'Optimal tubular washout! Urine pH is cleanly alkalinized (6.5–7.3) and brisk flow (190–300 mL/h) is flushing myoglobin safely.',
      highPrimaryNoteFa: 'آلکالوز متابولیک بیش‌ازحد (U-pH > 7.3)! بی‌کربنات زیاد کلسیم یونیزه خون را سقوط داده و خطر تتانی و آریتمی ایجاد می‌کند.',
      highPrimaryNoteEn: 'Excessive alkalinization (U-pH > 7.3)! Over-dosing bicarbonate crashes ionized Ca²⁺ and risks tetany—ease bicarbonate back.',
      oliguricNoteFa: 'جریان شستشوی توبولی ناکافی (< 190 mL/h): میوگلوبین در توبول‌ها غلیظ مانده است؛ نرخ کریستالوئید ایزوتونیک را افزایش دهید.',
      oliguricNoteEn: 'Insufficient tubular flush (< 190 mL/h): myoglobin remains concentrated—increase isotonic crystalloid flow.',
      polyuricNoteFa: 'حجم سرم بیش‌ازحد تهاجمی (UOP > 300 mL/h): خطر ادم ریوی و سندرم کمپارتمان افزایش یافته است؛ نرخ سرم را به محدوده هدف برگردانید.',
      polyuricNoteEn: 'Excessive fluid rate (UOP > 300 mL/h): high risk of pulmonary edema and compartment swelling—pull crystalloid flow back.',
    },
    reassessmentPromptFa: 'کدام معیار توقف و پایش در حین قلیایی‌سازی ادرار برای رابدومیولیز ضروری است؟',
    reassessmentPromptEn: 'Which safety surveillance and stopping rule is essential during urine alkalinization for rhabdomyolysis?',
    reassessmentOptions: [
      {
        id: 'track_ck_k_ca_and_arterial_ph_ceiling',
        isCorrect: true,
        labelFa: 'پایش ساعتی ادرار (۲۰۰–۳۰۰ mL/h)، روند CK، پتاسیم و کلسیم یونیزه + قطع بی‌کربنات در صورت عبور pH شریانی از ۷٫۵۰ یا عدم پاسخ pH ادرار پس از ۴–۶ ساعت',
        labelEn: 'Hourly UOP (200–300 mL/h), serial CK, K⁺ & ionized Ca²⁺ + stop bicarbonate if arterial pH exceeds 7.50 or urine pH fails to rise after 4–6h',
        rationaleFa:
          'دقیق است! پایش سقف pH شریانی (<7.50)، کلسیم یونیزه و پتاسیم سرم از آلکالمی شدید و تتانی جلوگیری کرده و ایمنی شستشوی توبولی را تضمین می‌کند.',
        rationaleEn:
          'Correct! Guarding arterial pH (< 7.50), ionized calcium, and K⁺ prevents severe alkalemia and ensures safe myoglobin clearance.',
      },
      {
        id: 'keep_bicarb_until_blood_ph_765',
        isCorrect: false,
        labelFa: 'ادامه بی‌کربنات تا رساندن pH خون شریانی به ۷٫۶۵',
        labelEn: 'Continue IV bicarbonate until arterial blood pH reaches 7.65',
        rationaleFa:
          'آلکالمی شدید (pH > 7.55) باعث هیپوکلسمی شدید، تشنج و آریتمی قلبی مرگبار می‌شود.',
        rationaleEn:
          'Severe alkalemia (pH > 7.55) triggers acute hypocalcemic tetany, seizures, and malignant arrhythmias.',
      },
      {
        id: 'ignore_compartment_syndrome_pain',
        isCorrect: false,
        labelFa: 'بی‌توجهی به سفتی پیشرونده عضله و درد شدید اندام در بیمار لهیدگی',
        labelEn: 'Ignore worsening limb tightness and escalating pain after crush injury',
        rationaleFa:
          'سندرم کمپارتمان منبع مداوم تخریب عضله و جهش CK/پتاسیم است و نیازمند ارزیابی فوری جراحی (فاشیوتومی) است.',
        rationaleEn:
          'Compartment syndrome fuels ongoing rhabdomyolysis and hyperkalemia and demands urgent surgical evaluation.',
      },
    ],
    pearlFa:
      'در رابدومیولیز شدید، سریع‌ترین و مؤثرترین محافظ کلیه شستشوی زودهنگام با کریستالوئید (هدف UOP ۲۰۰–۳۰۰ mL/h) و حفظ pH ادرار ≥ ۶٫۵ است — با توقف بی‌کربنات اگر pH خون از ۷٫۵۰ گذشت.',
    pearlEn:
      'In severe rhabdomyolysis, early high-flow crystalloid washout (UOP 200–300 mL/h) plus urine pH ≥ 6.5 prevents myoglobin cast ATN—always capping arterial pH below 7.50.',
  },
};

export const NEPHROLOGY_CASE_LIST: readonly NephrologyCaseSpec[] =
  NEPHROLOGY_CASE_IDS.map((id) => NEPHROLOGY_CASES[id]);

export function getNephrologyCaseSpec(id: NephrologyCaseId): NephrologyCaseSpec {
  return NEPHROLOGY_CASES[id];
}

export function createInitialClinicalNephrologyState(): ClinicalNephrologyState {
  return {
    view: 'hub',
    activeCaseId: null,
    activeRun: null,
    lastResult: null,
    caseResults: {},
  };
}

function clampControlValue(spec: NephrologyControlSpec, raw: number): number {
  const safe = Number.isFinite(raw) ? raw : spec.initial;
  const clamped = Math.min(spec.max, Math.max(spec.min, safe));
  const steps = Math.round((clamped - spec.min) / spec.step);
  const snapped = spec.min + steps * spec.step;
  const factor = 10 ** spec.decimals;
  return (
    Math.round(Math.min(spec.max, Math.max(spec.min, snapped)) * factor) /
    factor
  );
}

function roundTo(val: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(val * factor) / factor;
}

export function simulateNephrologyTelemetry(
  spec: NephrologyCaseSpec,
  rawPrimary: number,
  rawSecondary: number,
): NephrologyTelemetrySimulation {
  const primaryControlValue = clampControlValue(
    spec.titration.primaryControl,
    rawPrimary,
  );
  const secondaryControlValue = clampControlValue(
    spec.titration.secondaryControl,
    rawSecondary,
  );

  let predictedPrimaryMetric = spec.titration.baselinePrimaryMetric;
  let predictedUop = spec.titration.baselineUop;
  let secondaryIndexText = '—';
  let extraHighPrimaryHazard = false;
  let extraLowPrimaryHazard = false;

  switch (spec.id) {
    case 'severe_hyperkalemia_ecg': {
      // primary = IV Regular Insulin (units), secondary = IV Furosemide (mg)
      const shiftDrop = primaryControlValue * 0.145;
      const excretionDrop = secondaryControlValue * 0.0155;
      predictedPrimaryMetric = roundTo(
        Math.max(2.6, Math.min(7.8, 7.1 - shiftDrop - excretionDrop)),
        1,
      );
      predictedUop = Math.round(
        Math.max(18, Math.min(230, 22 + secondaryControlValue * 1.15)),
      );
      const qrsMs = Math.round(
        Math.max(88, Math.min(160, 88 + Math.max(0, predictedPrimaryMetric - 4.6) * 18.5)),
      );
      secondaryIndexText = `${qrsMs} ms`;
      if (primaryControlValue > 13) {
        extraLowPrimaryHazard = true;
      }
      break;
    }
    case 'symptomatic_hyponatremia_ods': {
      // primary = 3% Hypertonic Saline (mL/h), secondary = Aquaresis Brake (%)
      const salineRise = primaryControlValue * 0.225;
      const aquaresisFactor = Math.max(0, 50 - secondaryControlValue) * 0.11;
      const clampSuppression = Math.max(0, secondaryControlValue - 80) * 0.07;
      const deltaNa = Math.max(
        -1.5,
        Math.min(17.5, salineRise + aquaresisFactor - clampSuppression),
      );
      predictedPrimaryMetric = roundTo(
        Math.max(111, Math.min(131.5, 114.0 + deltaNa)),
        1,
      );
      predictedUop = Math.round(
        Math.max(
          18,
          Math.min(235, 165 - secondaryControlValue * 1.35 + primaryControlValue * 0.3),
        ),
      );
      const signedDelta = roundTo(predictedPrimaryMetric - 114.0, 1);
      secondaryIndexText = `${signedDelta >= 0 ? '+' : ''}${signedDelta.toFixed(1)} / 24h`;
      if (signedDelta > 8.0) {
        extraHighPrimaryHazard = true;
      }
      break;
    }
    case 'prerenal_septic_aki': {
      // primary = Balanced Crystalloid (mL), secondary = Norepinephrine MAP Target (mmHg)
      const volGain = Math.min(1750, primaryControlValue) * 0.022;
      const volCongestionPenalty = Math.max(0, primaryControlValue - 2100) * 0.028;
      const mapGain = Math.min(18, Math.max(0, secondaryControlValue - 55)) * 1.45;
      const mapVasoconstrictPenalty = Math.max(0, secondaryControlValue - 78) * 1.65;
      predictedPrimaryMetric = Math.round(
        Math.max(
          16,
          Math.min(
            98,
            24 + volGain + mapGain - volCongestionPenalty - mapVasoconstrictPenalty,
          ),
        ),
      );
      predictedUop = Math.round(
        Math.max(
          12,
          Math.min(
            195,
            14 +
              primaryControlValue * 0.042 +
              Math.max(0, secondaryControlValue - 55) * 1.45 -
              Math.max(0, secondaryControlValue - 82) * 1.8,
          ),
        ),
      );
      secondaryIndexText = `MAP ${secondaryControlValue} mmHg`;
      if (secondaryControlValue > 80) {
        extraHighPrimaryHazard = true;
      }
      break;
    }
    case 'cardiorenal_volume_overload': {
      // primary = IV Furosemide (mg/h), secondary = IV Chlorothiazide (mg)
      const decongestionPower =
        primaryControlValue * 1.25 + secondaryControlValue * 0.032;
      const overDiuresisPenalty =
        Math.max(0, primaryControlValue - 19) * 1.9 +
        Math.max(0, secondaryControlValue - 550) * 0.042;
      predictedPrimaryMetric = Math.round(
        Math.max(20, Math.min(76, 30 + decongestionPower - overDiuresisPenalty)),
      );
      predictedUop = Math.round(
        Math.max(
          28,
          Math.min(350, 34 + primaryControlValue * 7.2 + secondaryControlValue * 0.145),
        ),
      );
      const predictedCvp = Math.round(
        Math.max(2, Math.min(22, 20 - (predictedUop - 34) * 0.072)),
      );
      secondaryIndexText = `CVP ${predictedCvp} mmHg`;
      break;
    }
    case 'rhabdomyolysis_atn_crisis': {
      // primary = Isotonic Crystalloid Flow (mL/h), secondary = IV Sodium Bicarbonate (mEq)
      const flowDilutionShift = Math.min(350, primaryControlValue) * 0.0012;
      const bicarbShift = secondaryControlValue * 0.0124;
      predictedPrimaryMetric = roundTo(
        Math.max(5.0, Math.min(7.95, 5.3 + flowDilutionShift + bicarbShift)),
        2,
      );
      predictedUop = Math.round(
        Math.max(
          20,
          Math.min(410, 22 + primaryControlValue * 0.74 + secondaryControlValue * 0.12),
        ),
      );
      if (predictedPrimaryMetric < 6.5 || predictedUop < 190) {
        secondaryIndexText = 'HIGH';
      } else if (predictedPrimaryMetric > 7.3) {
        secondaryIndexText = 'ALKALEMIA';
      } else {
        secondaryIndexText = 'LOW / CLEAR';
      }
      break;
    }
  }

  let primaryZone: RenalPrimaryZone = 'target';
  if (
    predictedPrimaryMetric < spec.titration.targetPrimaryMin ||
    extraLowPrimaryHazard
  ) {
    primaryZone = 'low_hazard';
  } else if (
    predictedPrimaryMetric > spec.titration.targetPrimaryMax ||
    extraHighPrimaryHazard
  ) {
    primaryZone = 'high_hazard';
  }

  let uopZone: UrineOutputZone = 'target';
  if (predictedUop < spec.titration.targetUopMin) {
    uopZone = 'oliguric';
  } else if (predictedUop > spec.titration.targetUopMax) {
    uopZone = 'polyuric_hazard';
  }

  const primaryInTarget =
    primaryControlValue >= spec.titration.primaryControl.targetMin &&
    primaryControlValue <= spec.titration.primaryControl.targetMax;
  const secondaryInTarget =
    secondaryControlValue >= spec.titration.secondaryControl.targetMin &&
    secondaryControlValue <= spec.titration.secondaryControl.targetMax;

  const isWithinSafeWindow =
    primaryZone === 'target' &&
    uopZone === 'target' &&
    primaryInTarget &&
    secondaryInTarget;

  const nephronStressed = !isWithinSafeWindow;

  const pSpan = Math.max(
    spec.titration.primaryControl.step,
    spec.titration.primaryControl.max - spec.titration.primaryControl.min,
  );
  const sSpan = Math.max(
    spec.titration.secondaryControl.step,
    spec.titration.secondaryControl.max - spec.titration.secondaryControl.min,
  );
  const pNormErr =
    Math.abs(primaryControlValue - spec.titration.primaryControl.optimal) / pSpan;
  const sNormErr =
    Math.abs(secondaryControlValue - spec.titration.secondaryControl.optimal) /
    sSpan;
  const precisionPercent = Math.max(
    10,
    Math.min(100, Math.round(100 - (pNormErr * 55 + sNormErr * 45) * 1.4)),
  );

  // Generate smooth 12-hour procedural curves (49 samples, 0.25h steps)
  const totalSamples = 48;
  const durationHours = 12;
  const primaryPoints: { h: number; value: number }[] = [];
  const uopPoints: { h: number; mlh: number }[] = [];

  const baseP = spec.titration.baselinePrimaryMetric;
  const baseU = spec.titration.baselineUop;
  const pMin = spec.titration.primaryAxisMin;
  const pMax = spec.titration.primaryAxisMax;
  const uMax = spec.titration.uopAxisMax;

  for (let i = 0; i <= totalSamples; i += 1) {
    const h = (i / totalSamples) * durationHours;
    const progress = h / durationHours; // 0..1

    // Physiological relaxation kinetics: insulin shifts fast early, renal recovery builds smoothly
    let curveProgress = 1 - Math.exp(-3.1 * progress);
    if (spec.id === 'severe_hyperkalemia_ecg') {
      // Early insulin dip around h=2..4, followed by loop excretion stabilization or rebound if oliguric
      const earlyShift =
        primaryControlValue * 0.145 * Math.sin(Math.min(1, progress * 1.8) * Math.PI * 0.5);
      const reboundPenalty =
        uopZone === 'oliguric' && progress > 0.35
          ? (progress - 0.35) * 1.15
          : 0;
      const steadyDelta = predictedPrimaryMetric - baseP;
      const instantP =
        baseP +
        steadyDelta * curveProgress -
        earlyShift * 0.18 * Math.exp(-2.2 * progress) +
        reboundPenalty;
      primaryPoints.push({
        h: roundTo(h, 2),
        value: roundTo(Math.max(pMin, Math.min(pMax, instantP)), 2),
      });
    } else if (spec.id === 'symptomatic_hyponatremia_ods') {
      // Linear-smooth 24h Na trajectory shown over first 12h + projected slope
      curveProgress = 0.22 * (1 - Math.exp(-5.0 * progress)) + 0.78 * progress;
      const instantP = baseP + (predictedPrimaryMetric - baseP) * curveProgress;
      primaryPoints.push({
        h: roundTo(h, 2),
        value: roundTo(Math.max(pMin, Math.min(pMax, instantP)), 2),
      });
    } else {
      const microRipple = Math.sin(progress * Math.PI * 3) * (pMax - pMin) * 0.008;
      const instantP =
        baseP + (predictedPrimaryMetric - baseP) * curveProgress + microRipple;
      primaryPoints.push({
        h: roundTo(h, 2),
        value: roundTo(Math.max(pMin, Math.min(pMax, instantP)), 2),
      });
    }

    const uopProgress = 1 - Math.exp(-3.6 * progress);
    const uopWave = Math.sin(progress * Math.PI * 4) * 3.5;
    const instantUop = baseU + (predictedUop - baseU) * uopProgress + uopWave * progress;
    uopPoints.push({
      h: roundTo(h, 2),
      mlh: roundTo(Math.max(5, Math.min(uMax, instantUop)), 1),
    });
  }

  return {
    primaryControlValue,
    secondaryControlValue,
    predictedPrimaryMetric,
    predictedUop,
    secondaryIndexText,
    primaryZone,
    uopZone,
    nephronStressed,
    isWithinSafeWindow,
    precisionPercent,
    primaryPoints,
    uopPoints,
  };
}

export function openNephrologyCase(
  state: ClinicalNephrologyState,
  caseId: NephrologyCaseId,
): ClinicalNephrologyState {
  const spec = getNephrologyCaseSpec(caseId);
  return {
    ...state,
    view: 'case_active',
    activeCaseId: caseId,
    lastResult: null,
    activeRun: {
      caseId,
      step: 'interpretation',
      attemptedInterpretationIds: [],
      attemptedStrategyIds: [],
      attemptedReassessmentIds: [],
      selectedPrimary: spec.titration.primaryControl.initial,
      selectedSecondary: spec.titration.secondaryControl.initial,
      selectedReassessmentId: null,
      diagnosticMistakes: 0,
      titrationMistakes: 0,
      feedbackType: null,
      feedbackFa: '',
      feedbackEn: '',
      elapsedSeconds: 0,
    },
  };
}

export function submitNephrologyInterpretation(
  state: ClinicalNephrologyState,
  optionId: string,
): ClinicalNephrologyState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getNephrologyCaseSpec(run.caseId);
  const option = spec.interpretationOptions.find((item) => item.id === optionId);
  if (!option) return state;

  if (option.isCorrect) {
    return {
      ...state,
      activeRun: {
        ...run,
        step: 'strategy',
        attemptedInterpretationIds: run.attemptedInterpretationIds.includes(optionId)
          ? run.attemptedInterpretationIds
          : [...run.attemptedInterpretationIds, optionId],
        feedbackType: 'correct',
        feedbackFa: option.rationaleFa,
        feedbackEn: option.rationaleEn,
      },
    };
  }

  const alreadyTried = run.attemptedInterpretationIds.includes(optionId);
  return {
    ...state,
    activeRun: {
      ...run,
      attemptedInterpretationIds: alreadyTried
        ? run.attemptedInterpretationIds
        : [...run.attemptedInterpretationIds, optionId],
      diagnosticMistakes: alreadyTried
        ? run.diagnosticMistakes
        : run.diagnosticMistakes + 1,
      feedbackType: 'error',
      feedbackFa: option.rationaleFa,
      feedbackEn: option.rationaleEn,
    },
  };
}

export function submitNephrologyStrategy(
  state: ClinicalNephrologyState,
  optionId: string,
): ClinicalNephrologyState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getNephrologyCaseSpec(run.caseId);
  const option = spec.strategyOptions.find((item) => item.id === optionId);
  if (!option) return state;

  if (option.isCorrect) {
    return {
      ...state,
      activeRun: {
        ...run,
        step: 'stabilization',
        attemptedStrategyIds: run.attemptedStrategyIds.includes(optionId)
          ? run.attemptedStrategyIds
          : [...run.attemptedStrategyIds, optionId],
        feedbackType: 'correct',
        feedbackFa: option.rationaleFa,
        feedbackEn: option.rationaleEn,
      },
    };
  }

  const alreadyTried = run.attemptedStrategyIds.includes(optionId);
  return {
    ...state,
    activeRun: {
      ...run,
      attemptedStrategyIds: alreadyTried
        ? run.attemptedStrategyIds
        : [...run.attemptedStrategyIds, optionId],
      diagnosticMistakes: alreadyTried
        ? run.diagnosticMistakes
        : run.diagnosticMistakes + 1,
      feedbackType: 'error',
      feedbackFa: option.rationaleFa,
      feedbackEn: option.rationaleEn,
    },
  };
}

export function setNephrologyPrimary(
  state: ClinicalNephrologyState,
  rawValue: number,
): ClinicalNephrologyState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getNephrologyCaseSpec(run.caseId);
  const nextVal = clampControlValue(spec.titration.primaryControl, rawValue);
  if (nextVal === run.selectedPrimary) return state;

  return {
    ...state,
    activeRun: {
      ...run,
      selectedPrimary: nextVal,
    },
  };
}

export function setNephrologySecondary(
  state: ClinicalNephrologyState,
  rawValue: number,
): ClinicalNephrologyState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getNephrologyCaseSpec(run.caseId);
  const nextVal = clampControlValue(spec.titration.secondaryControl, rawValue);
  if (nextVal === run.selectedSecondary) return state;

  return {
    ...state,
    activeRun: {
      ...run,
      selectedSecondary: nextVal,
    },
  };
}

export function selectNephrologyReassessment(
  state: ClinicalNephrologyState,
  optionId: string,
): ClinicalNephrologyState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getNephrologyCaseSpec(run.caseId);
  if (!spec.reassessmentOptions.some((item) => item.id === optionId)) {
    return state;
  }
  return {
    ...state,
    activeRun: {
      ...run,
      selectedReassessmentId: optionId,
    },
  };
}

export function submitNephrologyStabilization(
  state: ClinicalNephrologyState,
): ClinicalNephrologyState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }

  const spec = getNephrologyCaseSpec(run.caseId);
  const sim = simulateNephrologyTelemetry(
    spec,
    run.selectedPrimary,
    run.selectedSecondary,
  );

  if (!sim.isWithinSafeWindow) {
    let feedbackFa = spec.titration.targetGoalFa;
    let feedbackEn = spec.titration.targetGoalEn;

    if (sim.primaryZone === 'high_hazard') {
      feedbackFa = spec.titration.highPrimaryNoteFa;
      feedbackEn = spec.titration.highPrimaryNoteEn;
    } else if (sim.primaryZone === 'low_hazard') {
      feedbackFa = spec.titration.lowPrimaryNoteFa;
      feedbackEn = spec.titration.lowPrimaryNoteEn;
    } else if (sim.uopZone === 'oliguric') {
      feedbackFa = spec.titration.oliguricNoteFa;
      feedbackEn = spec.titration.oliguricNoteEn;
    } else if (sim.uopZone === 'polyuric_hazard') {
      feedbackFa = spec.titration.polyuricNoteFa;
      feedbackEn = spec.titration.polyuricNoteEn;
    }

    return {
      ...state,
      activeRun: {
        ...run,
        titrationMistakes: run.titrationMistakes + 1,
        feedbackType: 'error',
        feedbackFa,
        feedbackEn,
      },
    };
  }

  if (!run.selectedReassessmentId) {
    return {
      ...state,
      activeRun: {
        ...run,
        feedbackType: 'info',
        feedbackFa:
          'الکترولیت‌ها و برون‌ده کلیوی در محدوده ایمن تثبیت شدند! پیش از ثبت نهایی، پروتکل پایش نفرولوژی را نیز انتخاب کنید.',
        feedbackEn:
          'Electrolytes and renal output are cleanly inside the target window! Select the nephrology monitoring protocol before confirming.',
      },
    };
  }

  const reassessment = spec.reassessmentOptions.find(
    (item) => item.id === run.selectedReassessmentId,
  );
  if (!reassessment) return state;

  if (!reassessment.isCorrect) {
    const alreadyTried = run.attemptedReassessmentIds.includes(reassessment.id);
    return {
      ...state,
      activeRun: {
        ...run,
        attemptedReassessmentIds: alreadyTried
          ? run.attemptedReassessmentIds
          : [...run.attemptedReassessmentIds, reassessment.id],
        diagnosticMistakes: alreadyTried
          ? run.diagnosticMistakes
          : run.diagnosticMistakes + 1,
        feedbackType: 'error',
        feedbackFa: reassessment.rationaleFa,
        feedbackEn: reassessment.rationaleEn,
      },
    };
  }

  const totalMistakes = run.diagnosticMistakes + run.titrationMistakes;
  const interpretationAccuracyPercent = Math.max(
    40,
    Math.min(100, Math.round(100 - run.diagnosticMistakes * 16)),
  );
  const renalPrecisionPercent = Math.max(
    45,
    Math.min(100, Math.round(sim.precisionPercent - run.titrationMistakes * 12)),
  );
  const timeBonus = Math.max(0, 120 - Math.floor(run.elapsedSeconds * 0.8));
  const rawScore =
    560 +
    Math.round(interpretationAccuracyPercent * 1.8) +
    Math.round(renalPrecisionPercent * 1.4) +
    timeBonus -
    totalMistakes * 65;
  const score = Math.max(250, Math.min(1000, rawScore));

  let stars: 1 | 2 | 3 = 1;
  if (totalMistakes === 0 && renalPrecisionPercent >= 85) {
    stars = 3;
  } else if (totalMistakes <= 2 && interpretationAccuracyPercent >= 70) {
    stars = 2;
  }

  const result: NephrologyCaseResult = {
    caseId: run.caseId,
    score,
    stars,
    diagnosticMistakes: run.diagnosticMistakes,
    titrationMistakes: run.titrationMistakes,
    interpretationAccuracyPercent,
    renalPrecisionPercent,
    finalPrimaryValue: sim.predictedPrimaryMetric,
    finalPrimaryLabel: spec.titration.primaryMetricShort,
    finalPrimaryUnit: spec.titration.primaryMetricUnit,
    finalUop: sim.predictedUop,
    elapsedSeconds: run.elapsedSeconds,
  };

  const prevBest = state.caseResults[run.caseId];
  const mergedBest: NephrologyCaseResult =
    prevBest && prevBest.score > result.score ? prevBest : result;

  return {
    ...state,
    view: 'case_debrief',
    activeRun: null,
    lastResult: result,
    caseResults: {
      ...state.caseResults,
      [run.caseId]: mergedBest,
    },
  };
}

export function tickNephrologyCase(
  state: ClinicalNephrologyState,
  deltaSeconds: number,
): ClinicalNephrologyState {
  if (
    state.view !== 'case_active' ||
    !state.activeRun ||
    !Number.isFinite(deltaSeconds) ||
    deltaSeconds <= 0
  ) {
    return state;
  }
  return {
    ...state,
    activeRun: {
      ...state.activeRun,
      elapsedSeconds: Math.min(3600, state.activeRun.elapsedSeconds + deltaSeconds),
    },
  };
}

export function returnToNephrologyHub(
  state: ClinicalNephrologyState,
): ClinicalNephrologyState {
  if (
    state.view === 'hub' &&
    state.activeCaseId === null &&
    state.activeRun === null &&
    state.lastResult === null
  ) {
    return state;
  }
  return {
    ...state,
    view: 'hub',
    activeCaseId: null,
    activeRun: null,
    lastResult: null,
  };
}

export function openNephrologyCompleteView(
  state: ClinicalNephrologyState,
): ClinicalNephrologyState {
  const summary = computeClinicalNephrologySummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalNephrologySummary(
  state: ClinicalNephrologyState,
): ClinicalNephrologySummary {
  const totalCases = NEPHROLOGY_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let renalPrecSum = 0;

  for (const id of NEPHROLOGY_CASE_IDS) {
    const res = state.caseResults[id];
    if (res) {
      completedCount += 1;
      totalStars += res.stars;
      totalScore += res.score;
      interpAccSum += res.interpretationAccuracyPercent;
      renalPrecSum += res.renalPrecisionPercent;
    }
  }

  const averageInterpretationAccuracy =
    completedCount > 0 ? Math.round(interpAccSum / completedCount) : 0;
  const averageRenalPrecision =
    completedCount > 0 ? Math.round(renalPrecSum / completedCount) : 0;
  const isComplete = completedCount === totalCases;

  let rank: NephrologyRank = 'renal_intern';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'chief_nephrologist';
  } else if (isComplete && totalStars >= 11) {
    rank = 'nephrology_specialist';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'electrolyte_fellow';
  }

  return {
    completedCount,
    totalCases,
    isComplete,
    totalStars,
    maxStars,
    totalScore,
    averageInterpretationAccuracy,
    averageRenalPrecision,
    rank,
  };
}
