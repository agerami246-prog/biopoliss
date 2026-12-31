import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const ONCOLOGY_EMERGENCIES_CASE_IDS = [
  'svc_syndrome_airway',
  'malignant_spinal_cord_compression',
  'hypercalcemia_of_malignancy',
  'malignant_pericardial_tamponade',
  'checkpoint_myocarditis_irae',
] as const;

export type OncologyEmergenciesCaseId =
  (typeof ONCOLOGY_EMERGENCIES_CASE_IDS)[number];

export type OncologyEmergenciesCategory =
  | 'structural_compression'
  | 'metabolic_effusion'
  | 'immunotherapy_irae';

export type OncologyEmergenciesFilterCategory =
  | 'all'
  | OncologyEmergenciesCategory;

export type OncologyEmergenciesView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type OncologyEmergenciesStep =
  | 'interpretation'
  | 'strategy'
  | 'stabilization';

export type OncPrimaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type OncSecondaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type OncologyEmergenciesRank =
  | 'oncology_intern'
  | 'hemonc_fellow'
  | 'oncologic_intensivist'
  | 'chief_clinical_oncology';

export interface OncologyEmergenciesTelemetryMetric {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface OncologyEmergenciesOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface OncologyEmergenciesControlSpec {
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

export interface OncologyEmergenciesTitrationSpec {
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
  baselinePrimaryMetric: number;
  secondaryMetricLabelFa: string;
  secondaryMetricLabelEn: string;
  secondaryMetricShort: string;
  secondaryMetricUnit: string;
  secondaryMetricDecimals: number;
  secondaryAxisMin: number;
  secondaryAxisMax: number;
  secondaryAxisMid: number;
  baselineSecondaryMetric: number;
  clinicalIndexLabelFa: string;
  clinicalIndexLabelEn: string;
  primaryControl: OncologyEmergenciesControlSpec;
  secondaryControl: OncologyEmergenciesControlSpec;
  targetPrimaryMin: number;
  targetPrimaryMax: number;
  targetSecondaryMin: number;
  targetSecondaryMax: number;
  targetGoalFa: string;
  targetGoalEn: string;
  lowPrimaryNoteFa: string;
  lowPrimaryNoteEn: string;
  targetNoteFa: string;
  targetNoteEn: string;
  highPrimaryNoteFa: string;
  highPrimaryNoteEn: string;
  lowSecondaryNoteFa: string;
  lowSecondaryNoteEn: string;
  highSecondaryNoteFa: string;
  highSecondaryNoteEn: string;
  extraHazardNoteFa: string;
  extraHazardNoteEn: string;
}

export interface OncologyEmergenciesCaseSpec {
  id: OncologyEmergenciesCaseId;
  code: string;
  index: number;
  category: OncologyEmergenciesCategory;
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
  telemetryValues: readonly OncologyEmergenciesTelemetryMetric[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly OncologyEmergenciesOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly OncologyEmergenciesOptionSpec[];
  titration: OncologyEmergenciesTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly OncologyEmergenciesOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActiveOncologyEmergenciesRun {
  caseId: OncologyEmergenciesCaseId;
  step: OncologyEmergenciesStep;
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

export interface OncologyEmergenciesCaseResult {
  caseId: OncologyEmergenciesCaseId;
  score: number;
  stars: 1 | 2 | 3;
  diagnosticMistakes: number;
  titrationMistakes: number;
  interpretationAccuracyPercent: number;
  stabilizationPrecisionPercent: number;
  finalPrimaryValue: number;
  finalPrimaryLabel: string;
  finalPrimaryUnit: string;
  finalSecondaryValue: number;
  finalSecondaryLabel: string;
  finalSecondaryUnit: string;
  elapsedSeconds: number;
}

export interface ClinicalOncologyEmergenciesState {
  view: OncologyEmergenciesView;
  activeCaseId: OncologyEmergenciesCaseId | null;
  activeRun: ActiveOncologyEmergenciesRun | null;
  lastResult: OncologyEmergenciesCaseResult | null;
  caseResults: Partial<
    Record<OncologyEmergenciesCaseId, OncologyEmergenciesCaseResult>
  >;
}

export interface ClinicalOncologyEmergenciesSummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageStabilizationPrecision: number;
  rank: OncologyEmergenciesRank;
}

export interface OncologyEmergenciesTelemetrySimulation {
  primaryControlValue: number;
  secondaryControlValue: number;
  predictedPrimaryMetric: number;
  predictedSecondaryMetric: number;
  clinicalIndexText: string;
  primaryZone: OncPrimaryZone;
  secondaryZone: OncSecondaryZone;
  extraHazard: boolean;
  patientUnstable: boolean;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  primaryPoints: readonly { h: number; value: number }[];
  secondaryPoints: readonly { h: number; value: number }[];
}

export const ONCOLOGY_EMERGENCIES_CASES: Record<
  OncologyEmergenciesCaseId,
  OncologyEmergenciesCaseSpec
> = {
  svc_syndrome_airway: {
    id: 'svc_syndrome_airway',
    code: 'ONC-01',
    index: 0,
    category: 'structural_compression',
    primarySystem: 'circulatory',
    targetAnatomyId: 'vena_cava_veins',
    targetScale: 'meso',
    titleFa:
      'سندرم ورید اجوف فوقانی (SVC) و انسداد حاد راه هوایی مدیاستن (SVC-P 34 · Patency 38%)',
    titleEn:
      'Superior Vena Cava (SVC) Syndrome & Critical Airway Compression (SVC-P 34, Patency 38%)',
    subtitleFa:
      'استنت اندوواسکولار SVC + بالا آوردن سر (۴۵°) + رگ‌گیری اندام تحتانی و دگزامتازون هدفمند',
    subtitleEn:
      'Endovascular SVC Stenting + HOB 45° + Lower-Extremity IV Access & Targeted Steroid/Biopsy',
    patientProfileFa:
      'بیمار ۵۸ ساله · توده مدیاستن SCLC · تورم و سیانوز صورت/گردن · استریدور دمی · SVC-P 34 · Patency 38%',
    patientProfileEn:
      '58yo · Bulky SCLC Mediastinal Mass · Facial Plethora & Stridor · SVC Pressure 34 · Airway Patency 38%',
    clinicalSummaryFa:
      'بیمار ۵۸ ساله با توده بزرگ مدیاستن فوقانی دچار ادم و احتقان شدید صورت و اندام‌های فوقانی، برجستگی وریدهای گردنی، ارتوپنه شدید (نشانه پمبرتون مثبت) و استریدور پیش‌رونده شده است. فشار ورید اجوف فوقانی ۳۴ mmHg، باز بودن تراشه ۳۸٪ و SpO₂ در حالت نشسته ۸۶٪ است.',
    clinicalSummaryEn:
      'A 58-year-old with a bulky right mediastinal mass presents with acute facial/neck plethora, bilateral upper-extremity venous engorgement, positive Pemberton sign, and progressive inspiratory stridor. Superior vena cava pressure is 34 mmHg, central tracheal patency is 38%, and sitting SpO₂ is 86%.',
    telemetryValues: [
      {
        id: 'svc_p',
        labelFa: 'فشار ورید اجوف فوقانی (SVC-P)',
        labelEn: 'SVC Venous Pressure',
        value: '34',
        unit: 'mmHg',
        reference: '8–16',
        status: 'critical',
      },
      {
        id: 'patency',
        labelFa: 'باز بودن راه هوایی مرکزی',
        labelEn: 'Central Airway Patency',
        value: '38',
        unit: '%',
        reference: '82–98',
        status: 'critical',
      },
      {
        id: 'spo2',
        labelFa: 'اشباع اکسیژن (SpO₂)',
        labelEn: 'Arterial SpO₂',
        value: '86',
        unit: '%',
        reference: '92–99',
        status: 'critical',
      },
      {
        id: 'grade',
        labelFa: 'درجه بالینی سندرم SVC',
        labelEn: 'Yu SVC Clinical Grade',
        value: 'G4',
        unit: 'Grade',
        reference: 'G0–G1',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'کدام یافته بالینی نشان‌دهنده درجه ۴ (تهدیدکننده حیات) سندرم SVC است و چرا تزریق وریدی در اندام فوقانی و خواباندن بیمار خطرناک است؟',
    interpretationPromptEn:
      'Which feature defines life-threatening Grade 4 SVC syndrome, and why are supine positioning and upper-extremity IV lines hazardous?',
    interpretationOptions: [
      {
        id: 'stridor_laryngeal_edema_cerebral_congestion_lower_iv',
        isCorrect: true,
        labelFa:
          'وجود استریدور/فشردگی تراشه یا ادم مغزی نشانگر درجه ۴ است؛ به دلیل انسداد بازگشت وریدی فوقانی، رگ‌گیری اندام فوقانی دارو را به قلب نمی‌رساند (و فشار وریدی را تشدید می‌کند) و خوابیدن کامل راه هوایی را می‌بندد',
        labelEn:
          'Laryngeal edema/tracheal stridor or cerebral edema defines Grade 4 emergency; obstructed upper venous return traps upper-arm IV drugs and worsens cephalic congestion, while supine positioning precipitates acute airway collapse',
        rationaleFa:
          'دقیق است! در انسداد SVC همیشه باید سر بیمار ۳۰–۴۵ درجه بالا باشد و مسیر وریدی حتماً در اندام تحتانی (فمورال/سافنوس) تعبیه شود.',
        rationaleEn:
          'Exact! Maintain 30–45° head-of-bed elevation and establish IV access exclusively in the lower extremities (IVC drainage).',
      },
      {
        id: 'upper_arm_iv_bolus_and_flat_supine_ct',
        isCorrect: false,
        labelFa:
          'باید سریعاً از ورید دست راست بولوس ۱ لیتری سرم زد و بیمار را کاملاً طاق‌باز برای سی‌تی‌اسکن طولانی خواباند',
        labelEn:
          'Give a rapid 1 L fluid bolus via the right antecubital vein and place the patient flat supine for prolonged imaging',
        rationaleFa:
          'تزریق حجم به وریدهای فوقانی پشت انسداد SVC مستقیماً ادم حنجره و فشار داخل جمجمه را بالا می‌برد و خوابیدن کامل بیمار را خفه می‌کند!',
        rationaleEn:
          'Infusing fluid upstream of an obstructed SVC worsens laryngeal/cerebral edema, and lying flat collapses the compressed trachea!',
      },
      {
        id: 'empirical_high_dose_radiation_prior_to_stent_or_diagnosis',
        isCorrect: false,
        labelFa:
          'سندرم SVC با ادم حنجره صرفاً مزمن است و تنها با دیورتیک دوز بالا در بخش عادی برطرف می‌شود',
        labelEn:
          'SVC syndrome with stridor is benign/chronic and resolves with aggressive loop diuretics alone on a general ward',
        rationaleFa:
          'دیورتیک شدید پیش‌بار قلب را در انسداد وریدی نابود و بیمار را دچار شوک می‌کند؛ استریدور نیازمند استنت فوری یا دکمپرسیون است.',
        rationaleEn:
          'Over-diuresis collapses cardiac preload in venous obstruction; Grade 4 stridor requires immediate endovascular stenting/decompression.',
      },
    ],
    strategyPromptFa:
      'بهترین استراتژی فوری نجات برای سندرم SVC درجه ۴ با استریدور و بدون پاتولوژی قطعی قبلی کدام است؟',
    strategyPromptEn:
      'Select the optimal emergency bundle for Grade 4 SVC syndrome with stridor and pending tissue diagnosis:',
    strategyOptions: [
      {
        id: 'hob_elevate_lower_iv_urgent_svc_stent_steroid_biopsy',
        isCorrect: true,
        labelFa:
          'بالا آوردن سر (۴۵°) + اکسیژن + رگ‌گیری اندام تحتانی + استنت‌گذاری اندوواسکولار فوری SVC (رفع انسداد ظرف چند ساعت بدون تخریب بافت بیوپسی) + دگزامتازون ۱۶ mg/d و بیوپسی فوری',
        labelEn:
          'Elevate HOB 45° + O₂ + lower-extremity IV + urgent endovascular SVC stenting (immediate hemodynamic/airway relief without obscuring histology) + targeted IV dexamethasone 16 mg/d & rapid biopsy',
        rationaleFa:
          'انتخاب طلایی انکولوژی اورژانس! استنت اندوواسکولار SVC فشار وریدی و تنگی نفس را فوری برمی‌گرداند و امکان بیوپسی دقیق را پیش از شیمی‌درمانی/رادیوتراپی حفظ می‌کند.',
        rationaleEn:
          'Oncologic emergency gold standard! Endovascular SVC stenting restores venous flow within hours without distorting pathology before urgent biopsy.',
      },
      {
        id: 'blind_mediastinal_radiation_without_biopsy_or_stent',
        isCorrect: false,
        labelFa:
          'شروع رادیوتراپی کور مدیاستن بدون بیوپسی و بدون استنت در حالی که بیمار در حالت طاق‌باز است',
        labelEn:
          'Initiate blind emergent mediastinal radiation without biopsy or stenting while lying flat',
        rationaleFa:
          'رادیوتراپی پیش از بیوپسی در لنفوم/تومورهای حساس بافت پاتولوژی را مخدوش می‌کند و تا روزها تنگی نفس را باز نمی‌کند (و خواباندن کشنده است).',
        rationaleEn:
          'Pre-biopsy radiation obscures histology (especially in lymphoma) and takes days to relieve obstruction while flat positioning is dangerous.',
      },
      {
        id: 'heavy_furosemide_and_deep_sedation_without_airway_plan',
        isCorrect: false,
        labelFa:
          'تزریق فوروزماید ۸۰ mg همراه با میدازولام دوز بالا برای آرام کردن استریدور',
        labelEn:
          'Administer IV furosemide 80 mg plus high-dose midazolam sedation to calm stridor',
        rationaleFa:
          'آرام‌بخش تون عضلانی راه هوایی تحت فشار را از بین می‌برد و باعث آپنه و ایست تنفسی می‌شود!',
        rationaleEn:
          'Sedating a patient with critical mediastinal tracheal compression abolishes airway tone and precipitates fatal respiratory arrest!',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان دکمپرسیون اندوواسکولار SVC + وضعیت‌دهی ۴۵° (کاهش SVC-P به ۸–۱۶) و دگزامتازون/سیتوریداکشن هدفمند (بازگرداندن Patency به ۸۲–۹۸٪)',
      modeLabelEn:
        'Dual Titration: Endovascular SVC Stent / HOB Decompression (SVC-P 8–16 mmHg) & IV Dexamethasone / Cytoreduction (Patency 82–98%)',
      primaryMetricLabelFa: 'فشار ورید اجوف ۱۲h',
      primaryMetricLabelEn: '12h SVC Venous Pressure',
      primaryMetricShort: 'SVC-P',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 4,
      primaryAxisMax: 40,
      primaryAxisMid: 22,
      baselinePrimaryMetric: 34,
      secondaryMetricLabelFa: 'باز بودن راه هوایی ۱۲h',
      secondaryMetricLabelEn: '12h Airway Patency',
      secondaryMetricShort: 'Patency',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 20,
      secondaryAxisMax: 100,
      secondaryAxisMid: 60,
      baselineSecondaryMetric: 38,
      clinicalIndexLabelFa: 'دکمپرسیون مدیاستن',
      clinicalIndexLabelEn: 'SVC Flow & Airway',
      primaryControl: {
        labelFa: 'دکمپرسیون استنت SVC و بالا بودن سر',
        labelEn: 'SVC Stent & HOB Decompression',
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        initial: 0,
        targetMin: 70,
        targetMax: 95,
        optimal: 85,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'دگزامتازون وریدی (کاهش ادم راه هوایی)',
        labelEn: 'IV Dexamethasone Protocol',
        unit: 'mg/d',
        min: 0,
        max: 32,
        step: 2,
        initial: 0,
        targetMin: 12,
        targetMax: 20,
        optimal: 16,
        decimals: 0,
      },
      targetPrimaryMin: 8,
      targetPrimaryMax: 16,
      targetSecondaryMin: 82,
      targetSecondaryMax: 98,
      targetGoalFa:
        'کاهش فشار SVC به ۸–۱۶ mmHg و بازگرداندن راه هوایی مرکزی به ۸۲–۹۸٪ با استنت/وضعیت‌دهی ۷۰–۹۵٪ و دگزامتازون ۱۲–۲۰ mg/d',
      targetGoalEn:
        'Reduce SVC pressure to 8–16 mmHg and restore tracheal patency to 82–98% via 70–95% stent decompression and 12–20 mg/d dexamethasone',
      lowPrimaryNoteFa:
        'کاهش بیش‌ازحد فشار پرشدگی (SVC-P < 8 mmHg)! از بالون‌زدن تهاجمی (>۹۵٪) و دیورتیک بیش‌ازحد پرهیز کنید.',
      lowPrimaryNoteEn:
        'Excessive venous pressure drop (SVC-P < 8 mmHg)! Avoid aggressive over-dilation (>95%) and excessive diuresis.',
      targetNoteFa:
        'جریان ورید اجوف فوقانی برقرار شد! ادم حنجره و صورت رو به کاهش است و راه هوایی با ایمنی باز نگه داشته شده است.',
      targetNoteEn:
        'SVC venous return restored! Facial/laryngeal congestion is resolving and central airway patency is stabilized.',
      highPrimaryNoteFa:
        'احتقان وریدی و فشار بالای SVC ادامه دارد (SVC-P > 16 mmHg)! دکمپرسیون استنت و بالا بودن سر را به ۷۰–۹۵٪ برسانید.',
      highPrimaryNoteEn:
        'Persistent SVC venous hypertension (SVC-P > 16 mmHg)! Advance stent decompression & HOB elevation to 70–95%.',
      lowSecondaryNoteFa:
        'تنگی راه هوایی مرکزی پابرجاست (Patency < 82%)! دکمپرسیون (≥۷۵٪) و دگزامتازون (۱۲–۲۰ mg/d) را تنظیم کنید.',
      lowSecondaryNoteEn:
        'Critical central airway narrowing persists (Patency < 82%)! Titrate decompression (≥75%) and dexamethasone (12–20 mg/d).',
      highSecondaryNoteFa:
        'دوز بسیار بالای استروئید یا دکمپرسیون افراطی ریسک پارگی وریدی یا لیز تومور دارد.',
      highSecondaryNoteEn:
        'Excessive steroid or over-dilation risks venous wall injury or accelerated tumor lysis.',
      extraHazardNoteFa:
        'قید ایمنی انکولوژی فعال شد! استنت > ۹۵٪ ریسک پارگی SVC و دگزامتازون > ۲۲ mg/d ریسک هیپرگلیسمی و مخدوش‌شدن بافت لنفوم دارد.',
      extraHazardNoteEn:
        'Oncology safety guardrail! Stent dilation > 95% risks SVC rupture, while dexamethasone > 22 mg/d risks severe hyperglycemia/biopsy masking.',
    },
    reassessmentPromptFa:
      'پس از باز شدن جریان SVC با استنت، پاتولوژی توده «سرطان ریه سلول کوچک (SCLC)» گزارش می‌شود. قدم بعدی قطعی برای کنترل تومور چیست؟',
    reassessmentPromptEn:
      'Following successful SVC stenting, biopsy confirms Small-Cell Lung Cancer (SCLC). What is the definitive next oncology step?',
    reassessmentOptions: [
      {
        id: 'prompt_platinum_etoposide_chemo_plus_tls_prophylaxis',
        isCorrect: true,
        labelFa:
          'شروع فوری شیمی‌درمانی سیستمیک مبتنی بر پلاتین + اتوپوزید (SCLC بسیار حساس به شیمی‌درمانی است) همراه با پروفیلاکسی سندرم لیز تومور (TLS)',
        labelEn:
          'Initiate prompt platinum-etoposide systemic chemotherapy (SCLC is highly chemosensitive) with Tumor Lysis Syndrome (TLS) prophylaxis',
        rationaleFa:
          'دقیق است! SCLC پاسخ بسیار سریع به شیمی‌درمانی سیستمیک می‌دهد و در توده‌های حجیم هم‌زمان باید ریسک TLS و استنت‌ترومبوز را پایش کرد.',
        rationaleEn:
          'Exact! SCLC shrinks rapidly with platinum-etoposide systemic therapy; monitor closely for TLS and stent patency.',
      },
      {
        id: 'urgent_surgical_pneumonectomy_for_bulky_sclc',
        isCorrect: false,
        labelFa:
          'پنومونکتومی اورژانسی مدیاستن بدون شیمی‌درمانی برای برداشتن توده',
        labelEn:
          'Immediate emergent pneumonectomy and mediastinal resection without chemotherapy',
        rationaleFa:
          'SCLC با درگیری مدیاستن و SVC یک بیماری سیستمیک غیرقابل جراحی است و جراحی تهاجمی مرگ‌ومیر بالایی دارد.',
        rationaleEn:
          'Bulky SCLC with mediastinal/SVC invasion is non-surgical; systemic chemotherapy is the cornerstone of rapid cytoreduction.',
      },
      {
        id: 'discharge_with_oral_furosemide_only',
        isCorrect: false,
        labelFa:
          'ترخیص بیمار با قرص فوروزماید خوراکی بدون درمان انکولوژیک',
        labelEn:
          'Discharge on oral furosemide alone without oncologic therapy',
        rationaleFa:
          'بدون شیمی‌درمانی، توده SCLC به‌سرعت استنت را مجدداً مسدود می‌کند و راه هوایی را می‌بندد.',
        rationaleEn:
          'Without systemic chemotherapy, SCLC rapidly ingrows around the stent and re-occludes the airway.',
      },
    ],
    pearlFa:
      'قانون طلایی سندرم SVC: استریدور/ادم مغزی = درجه ۴ ← سر بالا (۴۵°) + رگ‌گیری فقط در اندام تحتانی + استنت فوری SVC پیش از مخدوش‌شدن بیوپسی + سپس درمان قطعی (شیمی‌درمانی در SCLC/لنفوم).',
    pearlEn:
      'SVC Syndrome golden rule: stridor or cerebral edema = Grade 4 → HOB 45° + lower-extremity IV access ONLY + urgent SVC stenting before biopsy distortion + definitive systemic therapy.',
  },

  malignant_spinal_cord_compression: {
    id: 'malignant_spinal_cord_compression',
    code: 'ONC-02',
    index: 1,
    category: 'structural_compression',
    primarySystem: 'nervous',
    targetAnatomyId: 'spinal_cord_nerves',
    targetScale: 'meso',
    titleFa:
      'فشردگی متاستاتیک اپیدورال نخاع (MESCC) و پاراپارزی حاد سینه‌ای (ECP 38 · Motor 42%)',
    titleEn:
      'Metastatic Epidural Spinal Cord Compression (MESCC) & Acute Paraparesis (ECP 38, Motor 42%)',
    subtitleFa:
      'دگزامتازون وریدی فوری + MRI کامل ستون فقرات + جراحی دکمپرسیو ظرف ۲۴ ساعت پیش از فلج دائمی',
    subtitleEn:
      'Immediate IV Dexamethasone + Whole-Spine MRI + Surgical Decompression Within 24h Before Irreversible Plegia',
    patientProfileFa:
      'بیمار ۶۴ ساله · سرطان پروستات متاستاتیک · کمردرد شبانه ← ضعف پیش‌رونده پاها و احتباس ادرار · سطح حسی T6 · Motor 42%',
    patientProfileEn:
      '64yo · Metastatic Prostate Cancer · Nocturnal Back Pain → Progressive Leg Weakness & Retention · T6 Level',
    clinicalSummaryFa:
      'بیمار ۶۴ ساله مبتلا به سرطان پروستات مقاوم به هورمون پس از ۲ هفته درد موضعی پشت که در حالت درازکش بدتر می‌شد، طی ۱۲ ساعت گذشته دچار ضعف شدید هر دو اندام تحتانی (قدرت ۲/۵)، گزگز از سطح T6 به پایین و احتباس حاد ادرار شده است. فشار اپیدورال کانال نخاع ۳۸ mmHg و شاخص قدرت/پرفیوژن حرکتی ۴۲٪ است.',
    clinicalSummaryEn:
      'A 64-year-old with castration-resistant prostate cancer and two weeks of worsening recumbent thoracic back pain develops acute bilateral lower-extremity weakness (2/5), a T6 sensory level, and urinary retention over 12 hours. Epidural cord pressure is 38 mmHg and motor perfusion score is 42%.',
    telemetryValues: [
      {
        id: 'ecp',
        labelFa: 'فشار اپیدورال نخاع (ECP)',
        labelEn: 'Epidural Cord Pressure',
        value: '38',
        unit: 'mmHg',
        reference: '10–18',
        status: 'critical',
      },
      {
        id: 'motor',
        labelFa: 'پرفیوژن و قدرت حرکتی نخاع',
        labelEn: 'Cord Motor & Perfusion',
        value: '42',
        unit: '%',
        reference: '80–96',
        status: 'critical',
      },
      {
        id: 'pvr',
        labelFa: 'حجم ادرار باقیمانده (PVR)',
        labelEn: 'Post-Void Residual (PVR)',
        value: '680',
        unit: 'mL',
        reference: '<100',
        status: 'critical',
      },
      {
        id: 'window',
        labelFa: 'پنجره طلایی دکمپرسیون',
        labelEn: 'Decompression Window',
        value: '<24h',
        unit: 'hours',
        reference: '<24h',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'مهم‌ترین عامل تعیین‌کننده بازگشت توانایی راه رفتن بیمار در MESCC چیست و چرا پیش از MRI نباید در تزریق دگزامتازون تأخیر کرد؟',
    interpretationPromptEn:
      'What is the single strongest predictor of ambulatory recovery in MESCC, and why must IV dexamethasone be given BEFORE waiting for MRI?',
    interpretationOptions: [
      {
        id: 'pretreatment_neurologic_status_vasogenic_edema_steroid_first',
        isCorrect: true,
        labelFa:
          'وضعیت حرکتی بیمار پیش از شروع درمان (راه رفتن قبل از جراحی/RT) قوی‌ترین پیش‌گویی‌کننده است؛ فشار وریدی اپیدورال ادم وازوژنیک و انفارکتوس نخاع می‌سازد که فقط با تزریق فوری دگزامتازون پیش از MRI متوقف می‌شود',
        labelEn:
          'Pre-treatment neurologic/ambulatory status is the strongest prognostic factor; epidural venous plexus compression triggers vasogenic cord edema and infarction, requiring immediate IV dexamethasone BEFORE MRI completion',
        rationaleFa:
          'دقیق است! هر ساعت تأخیر می‌تواند بیمار را از پاراپارزی قابل برگشت به پاراپلژی دائمی ببرد؛ استروئید بلافاصله به محض شک بالینی تزریق می‌شود.',
        rationaleEn:
          'Exact! Once paraplegia becomes complete >24–48h, recovery plunges—administer IV dexamethasone immediately upon clinical suspicion.',
      },
      {
        id: 'wait_for_mri_and_bone_scan_for_48h_before_steroids',
        isCorrect: false,
        labelFa:
          'باید ۴۸ ساعت تا آماده شدن اسکن استخوان و گزارش رسمی MRI صبر کرد و بدون استروئید مسکن مخدری داد',
        labelEn:
          'Wait 48 hours for a bone scan and formal MRI read before administering steroids, treating pain with opioids only',
        rationaleFa:
          'صبر کردن تا تکمیل تصویربرداری بدون استروئید باعث ایسکمی غیرقابل برگشت نخاع و فلج دائمی می‌شود!',
        rationaleEn:
          'Withholding steroids while awaiting imaging leads to irreversible ischemic cord infarction and permanent paraplegia!',
      },
      {
        id: 'perform_lumbar_puncture_to_rule_out_infection',
        isCorrect: false,
        labelFa:
          'انجام فوری پونکسیون کمری (LP) قبل از تصویربرداری برای بررسی مایع مغزی-نخاعی',
        labelEn:
          'Perform an immediate lumbar puncture (LP) prior to spinal imaging to sample CSF',
        rationaleFa:
          'در فشار متاستاتیک اپیدورال، LP می‌تواند باعث جابه‌جایی فشار («spinal coning») و تشدید ناگهانی فلج شود!',
        rationaleEn:
          'Lumbar puncture below a complete epidural block risks acute downward "spinal coning" and catastrophic neurologic deterioration!',
      },
    ],
    strategyPromptFa:
      'با توجه به MRI تمام ستون فقرات که فشردگی تک‌ناحیه‌ای در T6 در بیمار دارای پیش‌آگهی بقای بیش از ۳ ماه نشان می‌دهد، بهترین درمان ترکیبی چیست؟',
    strategyPromptEn:
      'Whole-spine MRI confirms single-level T6 epidural cord compression in a patient with >3 months life expectancy. Select the gold-standard Patchell protocol:',
    strategyOptions: [
      {
        id: 'dexamethasone_10mg_bolus_16mg_day_plus_surgical_decompression_then_rt',
        isCorrect: true,
        labelFa:
          'بولوس دگزامتازون ۱۰ mg وریدی و سپس ۱۶ mg/day (منقسم) + تثبیت مهره/فولی + دکمپرسیون جراحی مستقیم قدامی-خلفی ظرف ۲۴ ساعت همراه با رادیوتراپی پس از جراحی',
        labelEn:
          'IV Dexamethasone 10 mg bolus then 16 mg/day + Foley/spine precautions + urgent direct circumferential surgical decompression within 24h followed by adjuvant radiotherapy',
        rationaleFa:
          'انتخاب طلایی مطالعه Patchell! در تومورهای جامد (مانند پروستات، پستان، ریه) جراحی دکمپرسیو + رادیوتراپی شانس حفظ و بازگشت راه رفتن را به‌مراتب بیشتر از رادیوتراپی تنها می‌کند.',
        rationaleEn:
          'Patchell trial gold standard! Direct surgical decompression followed by RT yields dramatically higher ambulatory recovery than RT alone in solid-tumor MESCC.',
      },
      {
        id: 'ultra_high_dose_96mg_steroid_and_physical_therapy_only',
        isCorrect: false,
        labelFa:
          'دوز فوق‌بالای دگزامتازون ۹۶ mg/day به تنهایی همراه با فیزیوتراپی فعال بدون جراحی یا رادیوتراپی',
        labelEn:
          'Ultra-high-dose dexamethasone 96 mg/day alone with aggressive physical therapy and no decompression',
        rationaleFa:
          'دوز ۹۶ mg/d عوارض گوارشی و عفونی بسیار شدید دارد و بدون رفع فشار مکانیکی توده استخوانی-اپیدورال، نخاع دچار نکروز می‌شود.',
        rationaleEn:
          '96 mg/day carries severe GI/infectious toxicity without superiority, and un-decompressed bone/tumor causes permanent cord necrosis.',
      },
      {
        id: 'ambulate_patient_to_bathroom_and_schedule_elective_rt_next_week',
        isCorrect: false,
        labelFa:
          'بلند کردن بیمار برای راه رفتن و نوبت‌دهی رادیوتراپی سرپایی برای هفته آینده',
        labelEn:
          'Ambulate the patient and schedule outpatient radiotherapy for next week',
        rationaleFa:
          'تحمل وزن روی مهره آسیب‌دیده خطر کلاپس پاتولوژیک و قطع کامل نخاع دارد و تأخیر یک‌هفته‌ای فلج را دائمی می‌کند!',
        rationaleEn:
          'Axial loading risks pathological vertebral collapse and cord transection, while a 1-week delay seals permanent paraplegia!',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان دگزامتازون وریدی (۱۶ mg/d بدون سمیت گوارشی/قندی دوز فوق‌بالا) و آمادگی/دکمپرسیون جراحی + رادیوتراپی ظرف ۲۴h',
      modeLabelEn:
        'Dual Titration: IV Dexamethasone Protocol (12–24 mg/d) & Urgent Surgical Decompression / Adjuvant RT (75–95%)',
      primaryMetricLabelFa: 'فشار اپیدورال نخاع ۱۲h',
      primaryMetricLabelEn: '12h Epidural Pressure',
      primaryMetricShort: 'ECP',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 6,
      primaryAxisMax: 44,
      primaryAxisMid: 25,
      baselinePrimaryMetric: 38,
      secondaryMetricLabelFa: 'پرفیوژن و قدرت حرکتی ۱۲h',
      secondaryMetricLabelEn: '12h Cord Motor Score',
      secondaryMetricShort: 'Motor',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 25,
      secondaryAxisMax: 100,
      secondaryAxisMid: 62,
      baselineSecondaryMetric: 42,
      clinicalIndexLabelFa: 'حفاظت مدار نخاعی',
      clinicalIndexLabelEn: 'Spinal Cord Rescue',
      primaryControl: {
        labelFa: 'دوز نگهدارنده دگزامتازون وریدی',
        labelEn: 'IV Dexamethasone Maintenance',
        unit: 'mg/d',
        min: 0,
        max: 40,
        step: 2,
        initial: 0,
        targetMin: 12,
        targetMax: 24,
        optimal: 16,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'دکمپرسیون جراحی فوری + رادیوتراپی',
        labelEn: 'Urgent Decompression & RT',
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        initial: 0,
        targetMin: 75,
        targetMax: 95,
        optimal: 85,
        decimals: 0,
      },
      targetPrimaryMin: 10,
      targetPrimaryMax: 18,
      targetSecondaryMin: 80,
      targetSecondaryMax: 96,
      targetGoalFa:
        'کاهش فشار اپیدورال به ۱۰–۱۸ mmHg و رساندن پرفیوژن/قدرت حرکتی به ۸۰–۹۶٪ با دگزامتازون ۱۲–۲۴ mg/d و دکمپرسیون ۷۵–۹۵٪',
      targetGoalEn:
        'Lower epidural cord pressure to 10–18 mmHg and recover motor perfusion to 80–96% via 12–24 mg/d dexamethasone and 75–95% surgical decompression',
      lowPrimaryNoteFa:
        'فشار کانال بسیار افتاده یا دکمپرسیون افراطی باعث ناپایداری ستون فقرات می‌شود.',
      lowPrimaryNoteEn:
        'Over-decompression without instrumented stabilization risks spinal column instability.',
      targetNoteFa:
        'فشردگی نخاع مهار شد! ادم وازوژنیک با دگزامتازون کنترل شده و جراحی دکمپرسیو خون‌رسانی نخاع را در پنجره طلایی نجات داده است.',
      targetNoteEn:
        'Spinal cord compression relieved! Vasogenic edema is controlled and urgent decompression preserved motor pathways.',
      highPrimaryNoteFa:
        'فشار اپیدورال نخاع هنوز بالاست (ECP > 18 mmHg)! دگزامتازون (۱۲–۲۴ mg/d) و دکمپرسیون فوری (۷۵–۹۵٪) را تنظیم کنید.',
      highPrimaryNoteEn:
        'Cord compression persists (ECP > 18 mmHg)! Titrate dexamethasone (12–24 mg/d) and urgent decompression (75–95%).',
      lowSecondaryNoteFa:
        'پرفیوژن حرکتی نخاع زیر ۸۰٪ است! تأخیر در دکمپرسیون یا کمبود استروئید خطر پاراپلژی دائمی دارد.',
      lowSecondaryNoteEn:
        'Motor perfusion remains < 80%! Delaying decompression or under-dosing steroids risks permanent paraplegia.',
      highSecondaryNoteFa:
        'دوز استروئید بالای ۲۴ mg/d خطر زخم گوارشی، روان‌پریشی و هیپرگلیسمی شدید ایجاد می‌کند.',
      highSecondaryNoteEn:
        'Steroids > 24 mg/d heighten GI bleeding, delirium, and severe steroid-induced hyperglycemia.',
      extraHazardNoteFa:
        'قید ایمنی نورو-انکولوژی فعال شد! دگزامتازون خارج از ۱۲–۲۴ mg/d یا دکمپرسیون خارج از ۷۵–۹۵٪ تعادل نخاعی را تهدید می‌کند.',
      extraHazardNoteEn:
        'Neuro-oncology guardrail! Keep dexamethasone within 12–24 mg/d and decompression within 75–95% with spine stabilization.',
    },
    reassessmentPromptFa:
      'چرا باید MRI تمام طول ستون فقرات (گردنی، سینه‌ای و کمری) به جای MRI فقط ناحیه علامت‌دار درخواست شود؟',
    reassessmentPromptEn:
      'Why is an MRI of the ENTIRE spine (cervical, thoracic, and lumbar) mandatory rather than imaging only the symptomatic thoracic segment?',
    reassessmentOptions: [
      {
        id: 'whole_spine_mri_detects_multilevel_asymptomatic_metastases_30_pct',
        isCorrect: true,
        labelFa:
          'تا ۳۰٪ بیماران MESCC هم‌زمان در سطوح دیگر ستون فقرات نیز درگیری اپیدورال بدون علامت دارند که روی میدان رادیوتراپی و تصمیم جراحی اثر می‌گذارد',
        labelEn:
          'Up to 30% of MESCC patients harbor synchronous asymptomatic epidural metastases at other spinal levels, altering radiation fields and surgical planning',
        rationaleFa:
          'دقیق است! تصویربرداری کامل مانع جا افتادن درگیری‌های پنهان گردنی یا کمری و تنظیم دقیق پورتال رادیوتراپی می‌شود.',
        rationaleEn:
          'Exact! Whole-spine MRI captures occult synchronous lesions so radiation portals and stabilization cover all threatened levels.',
      },
      {
        id: 'only_to_measure_brain_metastases',
        isCorrect: false,
        labelFa:
          'تنها برای اندازه‌گیری قد بیمار جهت محاسبه دوز سوند ادراری',
        labelEn:
          'Solely to measure vertebral height for urinary catheter sizing',
        rationaleFa:
          'هدف اصلی یافتن متاستازهای متعدد هم‌زمان (Synchronous lesions) در سایر سطوح نخاعی است.',
        rationaleEn:
          'Whole-spine MRI specifically identifies occult synchronous spinal metastases present in ~30% of patients.',
      },
      {
        id: 'radiographs_alone_are_sufficient_for_epidural_cord',
        isCorrect: false,
        labelFa:
          'رادیوگرافی ساده به تنهایی فشردگی بافت نرم اپیدورال را بهتر از MRI نشان می‌دهد',
        labelEn:
          'Plain spinal X-rays visualize soft-tissue epidural cord compression better than MRI',
        rationaleFa:
          'رادیوگرافی ساده فقط استخوان را نشان می‌دهد و در تشخیص توده اپیدورال و فشردگی نخاع حساسیت بسیار پایینی دارد.',
        rationaleEn:
          'Plain radiographs miss soft-tissue epidural tumor extension and cannot rule out spinal cord compression.',
      },
    ],
    pearlFa:
      'قانون طلایی MESCC: درد شبانه/درازکش ستون فقرات در بیمار سرطانی ← شک فوری + دگزامتازون وریدی پیش از MRI + MRI کل ستون فقرات (۳۰٪ چندسطحی) + جراحی دکمپرسیو ظرف ۲۴ ساعت + رادیوتراپی کمکی.',
    pearlEn:
      'MESCC golden rule: new nocturnal/recumbent back pain in cancer → immediate IV dexamethasone BEFORE MRI + whole-spine MRI (30% multilevel) + surgical decompression <24h + adjuvant RT.',
  },

  hypercalcemia_of_malignancy: {
    id: 'hypercalcemia_of_malignancy',
    code: 'ONC-03',
    index: 2,
    category: 'metabolic_effusion',
    primarySystem: 'skeletal',
    targetAnatomyId: 'osteocyte',
    targetScale: 'micro',
    titleFa:
      'هیپرکلسمی بدخیمی شدید (PTHrP)، کوتاهی QT و نارسایی کلیوی (Ca²⁺ 15.8 · GFR 28)',
    titleEn:
      'Severe Hypercalcemia of Malignancy (PTHrP), Short-QT Lethargy & AKI (Ca²⁺ 15.8, GFR 28)',
    subtitleFa:
      'هیدراتاسیون با نرمال‌سالین برای اصلاح یووولمی + کلسی‌تونین سریع‌الاثر + زولدرونیک اسید (منع لازیکس پیش از هیدراتاسیون)',
    subtitleEn:
      'Normal Saline Volume Restoration + Rapid Calcitonin Bridge + IV Zoledronic Acid (NO Loop Diuretics Before Euvolemia)',
    patientProfileFa:
      'بیمار ۶۱ ساله · کارسینوم سلول سنگفرشی ریه · دهیدراتاسیون و گیجی · Ca²⁺ اصلاح‌شده 15.8 · QTc 328 ms · GFR 28',
    patientProfileEn:
      '61yo · Squamous Cell Lung Carcinoma · Severe Dehydration & Lethargy · Corrected Ca²⁺ 15.8 · QTc 328 ms',
    clinicalSummaryFa:
      'بیمار ۶۱ ساله مبتلا به کارسینوم سلول سنگفرشی ریه با کاهش سطح هوشیاری، پلی‌اوری، تشنگی شدید و یبوست بستری شده است. کلسیم اصلاح‌شده سرم ۱۵٫۸ mg/dL، سطح PTH سرکوب‌شده (۴ pg/mL) با PTHrP بالا، کراتینین ۲٫۴ mg/dL (GFR 28 mL/min) و فاصله QTc در نوار قلب ۳۲۸ ms (کوتاه‌شده) است.',
    clinicalSummaryEn:
      'A 61-year-old with squamous cell lung cancer presents obtunded with polyuria and severe volume depletion. Corrected serum calcium is 15.8 mg/dL, intact PTH is suppressed (4 pg/mL) with elevated PTHrP, eGFR has dropped to 28 mL/min, and ECG shows a shortened QTc of 328 ms.',
    telemetryValues: [
      {
        id: 'ca',
        labelFa: 'کلسیم اصلاح‌شده سرم (Ca²⁺)',
        labelEn: 'Corrected Serum Ca²⁺',
        value: '15.8',
        unit: 'mg/dL',
        reference: '9.2–10.8',
        status: 'critical',
      },
      {
        id: 'gfr',
        labelFa: 'فیلتراسیون کلیوی (GFR)',
        labelEn: 'Renal GFR',
        value: '28',
        unit: 'mL/min',
        reference: '62–92',
        status: 'critical',
      },
      {
        id: 'qtc',
        labelFa: 'فاصله QTc نوار قلب',
        labelEn: 'ECG QTc Interval',
        value: '328',
        unit: 'ms',
        reference: '360–440',
        status: 'caution',
      },
      {
        id: 'pthrp',
        labelFa: 'شاخص PTHrP / PTH',
        labelEn: 'PTH / PTHrP Profile',
        value: 'PTH↓',
        unit: 'Humoral',
        reference: 'Suppressed',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا در بیمار هیپرکلسمیک (Ca²⁺ 15.8) کاهش حجم شدید و افت GFR ایجاد می‌شود و چرا تجویز فوری فوروزماید پیش از جبران مایع خطرناک است؟',
    interpretationPromptEn:
      'Why does severe hypercalcemia cause profound volume depletion and low GFR, and why are early loop diuretics harmful before euvolemia?',
    interpretationOptions: [
      {
        id: 'nephrogenic_di_vasoconstriction_loop_worsens_hypovolemia',
        isCorrect: true,
        labelFa:
          'کلسیم بالا باعث انقباض شریانچه آوران گلومرول و دیابت بی‌مزه نفروژنیک (پلی‌اوری شدید) می‌شود؛ دادن فوروزماید پیش از نرمال‌سالین، دهیدراتاسیون را بدتر، GFR را سقوط و بازجذب لوله‌ای کلسیم را تشدید می‌کند',
        labelEn:
          'Hypercalcemia induces afferent arteriolar vasoconstriction and nephrogenic diabetes insipidus (marked polyuria); giving furosemide prior to normal saline worsens hypovolemia, crashes GFR, and accelerates proximal tubular Ca²⁺ reabsorption',
        rationaleFa:
          'دقیق است! گام اول همیشه جبران حجم با نرمال‌سالین ۰٫۹٪ است تا هم GFR بالا برود و هم دفع ادراری کلسیم آغاز شود.',
        rationaleEn:
          'Exact! Isotonic normal saline restores intravascular volume, reverses renal vasoconstriction, and drives calciuresis before any antiresorptive.',
      },
      {
        id: 'siadh_water_retention_requiring_fluid_restriction',
        isCorrect: false,
        labelFa:
          'هیپرکلسمی از طریق SIADH باعث احتباس آب می‌شود و درمان اول آن محدودیت مایع و فوروزماید فوری است',
        labelEn:
          'Hypercalcemia causes SIADH water overload, making fluid restriction plus immediate furosemide first-line',
        rationaleFa:
          'برعکس! هیپرکلسمی کلیه را به ADH مقاوم می‌کند (دیابت بی‌مزه نفروژنیک) و بیمار به‌شدت کم‌آب است؛ محدودیت مایع کشنده است.',
        rationaleEn:
          'The exact opposite occurs: hypercalcemia causes nephrogenic DI and severe volume depletion—fluid restriction worsens AKI and shock.',
      },
      {
        id: 'calcium_chelates_potassium_to_cause_prolonged_qt',
        isCorrect: false,
        labelFa:
          'کلسیم بالا کانال پتاسیم را باز نگه می‌دارد و به جای کوتاهی QT باعث QT طولانی می‌شود',
        labelEn:
          'Hypercalcemia prolongs the QT interval by delaying ventricular repolarization',
        rationaleFa:
          'هیپرکلسمی مدت پتانسیل عمل را کوتاه می‌کند و یافته کلاسیک آن کوتاهی QT و امواج اسبورن/آریتمی است.',
        rationaleEn:
          'Hypercalcemia shortens phase 2 plateau duration, producing the hallmark shortened QTc interval on ECG.',
      },
    ],
    strategyPromptFa:
      'کدام برنامه درمانی سه‌گانه برای کنترل هم فوری و هم پایدار هیپرکلسمی بدخیمی (۱۵٫۸ mg/dL) استاندارد طلایی است؟',
    strategyPromptEn:
      'Select the gold-standard multi-phase regimen for rapid and sustained control of severe malignancy hypercalcemia (15.8 mg/dL):',
    strategyOptions: [
      {
        id: 'ns_hydration_plus_calcitonin_48h_plus_iv_zoledronic_acid',
        isCorrect: true,
        labelFa:
          '۱) نرمال‌سالین ۰٫۹٪ جریان‌سریع (۲۰۰–۳۰۰ mL/h، با پایش برون‌ده ادرار) + ۲) کلسی‌تونین تزریقی (اثر فوری ظرف ۴–۶ ساعت، تا ۴۸h پیش از تاکی‌فیلاکسی) + ۳) زولدرونیک اسید وریدی (اثر پایدار در ۲–۴ روز، با دوز اصلاح‌شده کلیوی)',
        labelEn:
          '1) IV 0.9% Normal Saline resuscitation (200–300 mL/h targeting UOP) + 2) SubQ/IM Calcitonin (rapid 4–6h drop for 48h bridge before tachyphylaxis) + 3) IV Zoledronic Acid (durable osteoclast block over 2–4 days)',
        rationaleFa:
          'انتخاب طلایی! سالین کلیه را نجات می‌دهد، کلسی‌تونین شکاف زمانی تا اثر بیس‌فسفونات را پر می‌کند و زولدرونیک اسید بازجذب استخوانی PTHrP را پایدار می‌بندد.',
        rationaleEn:
          'Gold standard! Normal saline restores calciuresis, calcitonin bridges the first 48h, and zoledronic acid provides durable osteoclast inhibition.',
      },
      {
        id: 'furosemide_infusion_and_thiazide_diuretic',
        isCorrect: false,
        labelFa:
          'انفوزیون فوروزماید بدون سرم همراه با هیدروکلروتیازید خوراکی',
        labelEn:
          'High-dose furosemide drip without IV saline plus oral hydrochlorothiazide',
        rationaleFa:
          'تیازیدها دفع کلیوی کلسیم را مهار کرده و هیپرکلسمی را بدتر می‌کنند، و لازیکس بدون هیدراتاسیون باعث نکروز توبولی کلیه می‌شود!',
        rationaleEn:
          'Thiazides actively worsen hypercalcemia by increasing distal Ca²⁺ reabsorption, and loop diuretics without saline worsen AKI!',
      },
      {
        id: 'oral_vitamin_d_and_calcium_carbonate_buffer',
        isCorrect: false,
        labelFa:
          'تجویز کربنات کلسیم و ویتامین D فعال برای بافر کردن اسیدوز',
        labelEn:
          'Administer calcium carbonate and calcitriol to stabilize bone mineralization',
        rationaleFa:
          'تجویز کلسیم و ویتامین D سطح کلسیم خون را باز هم بالاتر می‌برد و خطر ایست قلبی دارد!',
        rationaleEn:
          'Adding exogenous calcium or vitamin D fuels hypercalcemic crisis and cardiac arrest!',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان سرعت هیدراتاسیون نرمال‌سالین (اصلاح GFR به ۶۲–۹۲ و جلوگیری از ادم ریوی) و بسته کلسی‌تونین + زولدرونیک اسید (کاهش Ca²⁺ به ۹٫۲–۱۰٫۸)',
      modeLabelEn:
        'Dual Titration: 0.9% Saline Hydration Rate (GFR 62–92 Without Overload) & Calcitonin/Zoledronate Protocol (Ca²⁺ 9.2–10.8 mg/dL)',
      primaryMetricLabelFa: 'کلسیم اصلاح‌شده ۱۲h',
      primaryMetricLabelEn: '12h Corrected Ca²⁺',
      primaryMetricShort: 'Ca²⁺',
      primaryMetricUnit: 'mg/dL',
      primaryMetricDecimals: 1,
      primaryAxisMin: 7.0,
      primaryAxisMax: 17.5,
      primaryAxisMid: 12.2,
      baselinePrimaryMetric: 15.8,
      secondaryMetricLabelFa: 'فیلتراسیون کلیوی ۱۲h',
      secondaryMetricLabelEn: '12h Renal GFR',
      secondaryMetricShort: 'GFR',
      secondaryMetricUnit: 'mL/min',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 15,
      secondaryAxisMax: 105,
      secondaryAxisMid: 60,
      baselineSecondaryMetric: 28,
      clinicalIndexLabelFa: 'دفع کلیوی و مهار استئوکلاست',
      clinicalIndexLabelEn: 'Calciuresis & Bone Guard',
      primaryControl: {
        labelFa: 'نرخ هیدراتاسیون نرمال‌سالین ۰٫۹٪',
        labelEn: '0.9% Normal Saline Rate',
        unit: 'mL/h',
        min: 0,
        max: 400,
        step: 25,
        initial: 0,
        targetMin: 200,
        targetMax: 300,
        optimal: 250,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'بسته کلسی‌تونین + زولدرونیک اسید',
        labelEn: 'Calcitonin + Zoledronate',
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        initial: 0,
        targetMin: 70,
        targetMax: 95,
        optimal: 85,
        decimals: 0,
      },
      targetPrimaryMin: 9.2,
      targetPrimaryMax: 10.8,
      targetSecondaryMin: 62,
      targetSecondaryMax: 92,
      targetGoalFa:
        'رساندن Ca²⁺ به ۹٫۲–۱۰٫۸ mg/dL و بازیابی GFR به ۶۲–۹۲ mL/min با سالین ۲۰۰–۳۰۰ mL/h و کلسی‌تونین/زولدرونیک ۷۰–۹۵٪',
      targetGoalEn:
        'Normalize corrected Ca²⁺ to 9.2–10.8 mg/dL and restore GFR to 62–92 mL/min via 200–300 mL/h 0.9% saline and 70–95% calcitonin/zoledronate',
      lowPrimaryNoteFa:
        'افت سریع کلسیم به زیر ۹٫۲ mg/dL (هیپوکلسمی بیش‌ازحد)! دوز ضدجذب استخوانی را کاهش دهید.',
      lowPrimaryNoteEn:
        'Rapid hypocalcemia (Ca²⁺ < 9.2 mg/dL)! Moderate antiresorptive dosing and check ionized Ca²⁺.',
      targetNoteFa:
        'بحران هیپرکلسمی مهار شد! حجم داخل‌عروقی اصلاح شده، GFR کلیوی بازیابی شده و بازجذب استخوانی بدون سمیت کلیوی مهار گشته است.',
      targetNoteEn:
        'Hypercalcemic crisis resolved! Euvolemia restored GFR and calcitonin + zoledronate safely normalized serum calcium.',
      highPrimaryNoteFa:
        'هیپرکلسمی شدید پایدار است (Ca²⁺ > 10.8 mg/dL)! هیدراتاسیون سالین (۲۰۰–۳۰۰ mL/h) و کلسی‌تونین/زولدرونیک (۷۰–۹۵٪) را تنظیم کنید.',
      highPrimaryNoteEn:
        'Severe hypercalcemia persists (Ca²⁺ > 10.8 mg/dL)! Titrate saline (200–300 mL/h) and calcitonin/zoledronate (70–95%).',
      lowSecondaryNoteFa:
        'افت GFR کلیوی (GFR < 62)! دادن بیس‌فسفونات در کم‌آبی (<۱۵۰ mL/h) ریسک نکروز کلیوی زولدرونیک اسید را بالا می‌برد.',
      lowSecondaryNoteEn:
        'Low renal GFR (< 62 mL/min)! Giving IV bisphosphonates under-hydrated (<150 mL/h) risks zoledronate tubular nephrotoxicity.',
      highSecondaryNoteFa:
        'اضافه‌بار مایع (>۳۲۵ mL/h) در حال ایجاد احتقان عروقی است؛ پس از رسیدن به یووولمی سرعت سالین را کم کنید.',
      highSecondaryNoteEn:
        'Volume overload risk (>325 mL/h)! Taper saline rate once euvolemia and brisk urine output are established.',
      extraHazardNoteFa:
        'قید ایمنی انکولوژی کلیوی فعال شد! سالین زیر ۱۷۵ mL/h همراه با زولدرونیک اسید باعث سمیت کلیوی و بالای ۳۲۵ mL/h باعث ادم ریوی می‌شود.',
      extraHazardNoteEn:
        'Renal-oncology guardrail! Saline < 175 mL/h risks zoledronate nephrotoxicity, whereas > 325 mL/h risks pulmonary edema.',
    },
    reassessmentPromptFa:
      'پس از ۴۸ ساعت، کلسیم به ۱۰٫۲ برگشته اما اثر کلسی‌تونین به دلیل تاکی‌فیلاکسی افت کرده و GFR بیمار همچنان زیر ۳۰ مانده است (کاهش کلیرنس زولدرونیک). گزینه جایگزین ایمن برای مهار استئوکلاست در نارسایی کلیه چیست؟',
    reassessmentPromptEn:
      'At 48 hours, calcitonin tachyphylaxis sets in and CrCl remains <30 mL/min (contraindicating full-dose zoledronic acid). Which osteoclast inhibitor requires NO renal dose adjustment?',
    reassessmentOptions: [
      {
        id: 'subcutaneous_denosumab_rankl_inhibitor_watch_hypocalcemia',
        isCorrect: true,
        labelFa:
          'دنوزوماب زیرجلدی (آنتی‌بادی ضد RANKL که دفع کلیوی ندارد) همراه با پایش دقیق هیپوکلسمی تاخیری در نارسایی کلیه',
        labelEn:
          'Subcutaneous Denosumab (monoclonal anti-RANKL antibody cleared non-renally), closely monitoring for delayed hypocalcemia in CKD/AKI',
        rationaleFa:
          'دقیق است! دنوزوماب برای GFR < 30 بهترین جایگزین بیس‌فسفونات‌هاست، اما در بیماران کلیوی می‌تواند هیپوکلسمی شدید ایجاد کند و نیازمند پایش کلسیم و ویتامین D است.',
        rationaleEn:
          'Exact! Denosumab is cleared by the reticuloendothelial system (non-renal), making it ideal for CrCl <30 while monitoring closely for rebound hypocalcemia.',
      },
      {
        id: 'double_dose_zoledronic_acid_and_hydrochlorothiazide',
        isCorrect: false,
        labelFa:
          'دو برابر کردن دوز زولدرونیک اسید (۸ mg وریدی سریع) همراه با تیازید',
        labelEn:
          'Double IV zoledronic acid (8 mg rapid push) alongside oral hydrochlorothiazide',
        rationaleFa:
          'دوز بالای زولدرونیک اسید در نارسایی کلیه باعث نکروز حاد توبولی غیرقابل برگشت می‌شود و تیازید کلسیم را بالا می‌برد!',
        rationaleEn:
          'High-dose rapid zoledronate in severe renal impairment causes acute tubular necrosis and renal failure!',
      },
      {
        id: 'repeat_calcitonin_at_10x_dose_forever',
        isCorrect: false,
        labelFa:
          'افزایش ۱۰ برابری دوز کلسی‌تونین برای غلبه همیشگی بر تاکی‌فیلاکسی',
        labelEn:
          'Escalate calcitonin 10-fold indefinitely to override receptor downregulation',
        rationaleFa:
          'گیرنده‌های کلسی‌تونین در استئوکلاست‌ها پس از ۴۸ ساعت Down-regulate می‌شوند و افزایش دوز اثر چندانی ندارد.',
        rationaleEn:
          'Calcitonin receptor downregulation (tachyphylaxis) after 48 hours cannot be overcome by escalating doses.',
      },
    ],
    pearlFa:
      'قانون طلایی هیپرکلسمی بدخیمی: ۱) نرمال‌سالین قبل از همه چیز (منع لازیکس تا رسیدن به یووولمی) + ۲) کلسی‌تونین پل ۴۸ ساعته + ۳) زولدرونیک اسید (یا دنوزوماب اگر GFR < 30 باشد).',
    pearlEn:
      'Malignancy hypercalcemia golden rule: 1) Normal saline FIRST (no loop diuretics until euvolemic) + 2) Calcitonin 48h rapid bridge + 3) IV Zoledronic acid (or Denosumab if CrCl <30).',
  },

  malignant_pericardial_tamponade: {
    id: 'malignant_pericardial_tamponade',
    code: 'ONC-04',
    index: 3,
    category: 'metabolic_effusion',
    primarySystem: 'circulatory',
    targetAnatomyId: 'right_ventricle',
    targetScale: 'meso',
    titleFa:
      'تامپوناد قلبی بدخیم، پارادوکس نبضی ۲۶ mmHg و کلاپس دیاستولی بطن راست (IPP 22 · MAP 54)',
    titleEn:
      'Malignant Pericardial Effusion, Tamponade & Pulsus Paradoxus (IPP 22, MAP 54)',
    subtitleFa:
      'پریکاردیوسنتز کنترل‌شده تحت هدایت اکو (پیشگیری از سندرم دکمپرسیون >۱L) + پرهیز از فشار مثبت PEEP',
    subtitleEn:
      'Controlled Echo-Guided Pericardiocentesis (<1 L Initial Drain) + Avoid Pre-Drainage Positive-Pressure PEEP',
    patientProfileFa:
      'بیمار ۵۴ ساله · آدنوکارسینوم ریه · تریاد بک · پارادوکس نبضی ۲۶ mmHg · کلاپس دیاستولی RV · IPP 22 · MAP 54',
    patientProfileEn:
      '54yo · Lung Adenocarcinoma · Beck Triad · Pulsus Paradoxus 26 mmHg · RV Diastolic Collapse · MAP 54',
    clinicalSummaryFa:
      'بیمار ۵۴ ساله مبتلا به آدنوکارسینوم ریه با تنگی نفس شدید، افت فشار خون (MAP 54 mmHg)، وریدهای گردنی متسع، صداهای قلبی گنگ، نبض پارادوکسال ۲۶ mmHg و تناوب الکتریکی در نوار قلب مراجعه کرده است. اکوکاردیوگرافی بالینی افیوژن حلقوی بزرگ همراه با کلاپس دیاستولی بطن راست و فشار داخل پریکارد ۲۲ mmHg را نشان می‌دهد.',
    clinicalSummaryEn:
      'A 54-year-old with lung adenocarcinoma presents with severe dyspnea, MAP 54 mmHg, distended neck veins, muffled heart sounds, 26 mmHg pulsus paradoxus, and electrical alternans. Bedside echocardiography demonstrates a large circumferential pericardial effusion with RV diastolic collapse and intrapericardial pressure of 22 mmHg.',
    telemetryValues: [
      {
        id: 'ipp',
        labelFa: 'فشار داخل پریکارد (IPP)',
        labelEn: 'Intrapericardial Pressure',
        value: '22',
        unit: 'mmHg',
        reference: '2–8',
        status: 'critical',
      },
      {
        id: 'map',
        labelFa: 'فشار شریانی متوسط (MAP)',
        labelEn: 'Mean Arterial Pressure',
        value: '54',
        unit: 'mmHg',
        reference: '68–86',
        status: 'critical',
      },
      {
        id: 'pulsus',
        labelFa: 'نبض پارادوکسال (Pulsus)',
        labelEn: 'Pulsus Paradoxus',
        value: '26',
        unit: 'mmHg',
        reference: '<10',
        status: 'critical',
      },
      {
        id: 'rv',
        labelFa: 'دیاستول بطن راست (RV)',
        labelEn: 'RV Diastolic Filling',
        value: 'Collapse',
        unit: 'Echo',
        reference: 'Full',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا در تامپوناد قلبی بدخیم، انتوباسیون و تهویه با فشار مثبت (PEEP) پیش از تخلیه پریکارد بسیار خطرناک است و نبض پارادوکسال چگونه ایجاد می‌شود؟',
    interpretationPromptEn:
      'Why is positive-pressure intubation (PEEP) prior to pericardial drainage catastrophic in cardiac tamponade, and what causes pulsus paradoxus?',
    interpretationOptions: [
      {
        id: 'ventricular_interdependence_peep_collapses_venous_return',
        isCorrect: true,
        labelFa:
          'محدودیت حجم ثابت پریکارد باعث وابستگی متقابل بطن‌ها (شیفت سپتوم به چپ در دم و افت >۱۰ mmHg فشار سیستولیک) می‌شود؛ فشار مثبت PEEP بازگشت وریدی به بطن راست فشرده‌شده را قطع و بلافاصله ایست قلبی ایجاد می‌کند',
        labelEn:
          'Fixed pericardial constraint drives ventricular interdependence (inspiratory septal shift into LV causing >10 mmHg SBP drop); positive-pressure PEEP crushes already impaired venous return and precipitates immediate PEA arrest',
        rationaleFa:
          'دقیق است! در تامپوناد، حیات بیمار به تنفس خودبه‌خودی (فشار منفی دمی برای کشیدن خون به RV) وابسته است؛ ابتدا زیر بی‌حسی موضعی پریکارد را تخلیه کنید.',
        rationaleEn:
          'Exact! Spontaneous negative inspiratory pressure maintains venous return; drain the pericardium under local anesthesia before any intubation.',
      },
      {
        id: 'high_lv_afterload_relieved_by_deep_propofol_and_peep',
        isCorrect: false,
        labelFa:
          'مشکل اصلی افزایش پس‌بار بطن چپ است که با القای سریع پروپوفول و PEEP ۱۵ cmH₂O بهتر می‌شود',
        labelEn:
          'The core defect is excessive LV afterload that improves with rapid propofol induction and 15 cmH₂O PEEP',
        rationaleFa:
          'پروپوفول تون عروقی و برون‌ده را نابود و PEEP ورید اجوف را می‌بندد و بیمار ظرف ثانیه‌ها دچار ایست PEA می‌شود!',
        rationaleEn:
          'Propofol vasodilation plus high PEEP abolishes RV filling and triggers immediate PEA cardiac arrest!',
      },
      {
        id: 'diuretics_increase_pericardial_resorption_faster_than_drainage',
        isCorrect: false,
        labelFa:
          'تجویز فوری فوروزماید مایع داخل کیسه پریکارد را ظرف چند دقیقه بازجذب می‌کند',
        labelEn:
          'IV furosemide rapidly clears intrapericardial effusion within minutes',
        rationaleFa:
          'دیورتیک پیش‌بار لازم برای پر شدن بطن راست فشرده را پایین می‌آورد و شوک تامپوناد را کشنده‌تر می‌کند.',
        rationaleEn:
          'Diuretics deplete the high filling pressure keeping the compressed RV open, worsening obstructive shock.',
      },
    ],
    strategyPromptFa:
      'بهترین اقدام اورژانسی برای نجات بیمار تامپوناد بدخیم (MAP 54) در حالی که بیمار هوشیار است و افیوژن بدخیم حاد دارد چیست؟',
    strategyPromptEn:
      'Select the life-saving emergency bundle for conscious malignant cardiac tamponade (MAP 54):',
    strategyOptions: [
      {
        id: 'local_anesthesia_echo_pericardiocentesis_staged_drain_gentle_fluid',
        isCorrect: true,
        labelFa:
          'حفظ تنفس خودبه‌خودی + بولوس ملایم مایع (۲۵۰–۵۰۰ mL) / حمایت وازوپرسور در صورت نیاز + پریکاردیوسنتز فوری زیر هدایت اکو با بی‌حسی موضعی و تخلیه مرحله‌ای (حداکثر ۵۰۰–۷۵۰ mL در مرحله اول برای پیشگیری از سندرم دکمپرسیون)',
        labelEn:
          'Preserve spontaneous ventilation + gentle preload bolus (250–500 mL) + immediate echo-guided pericardiocentesis under local anesthesia with staged drainage (≤500–750 mL initially to prevent decompression syndrome)',
        rationaleFa:
          'انتخاب طلایی! تخلیه تدریجی فشار داخل پریکارد را فوری به محدوده طبیعی برمی‌گرداند و هم‌زمان از اتساع ناگهانی بطن راست (سندرم دکمپرسیون پریکارد) پیشگیری می‌کند.',
        rationaleEn:
          'Gold standard! Staged echo-guided drainage normalizes IPP immediately while avoiding abrupt RV overdistension and decompression pulmonary edema.',
      },
      {
        id: 'rsi_intubation_with_high_peep_and_aggressive_furosemide',
        isCorrect: false,
        labelFa:
          'انتوباسیون سریع با پروپوفول + PEEP بالا و تجویز فوروزماید پیش از پونکسیون پریکارد',
        labelEn:
          'Rapid-sequence intubation with propofol + high PEEP and IV furosemide prior to pericardiocentesis',
        rationaleFa:
          'این ترکیب بازگشت وریدی را کاملاً قطع می‌کند و باعث ایست قلبی حین القا می‌شود.',
        rationaleEn:
          'This combination eliminates venous return and causes peri-intubation cardiac arrest.',
      },
      {
        id: 'rapid_drain_1500ml_all_at_once_plus_2L_saline_bolus',
        isCorrect: false,
        labelFa:
          'تخلیه یکباره ۱۵۰۰ mL مایع پریکارد ظرف ۵ دقیقه همراه با ۲ لیتر نرمال‌سالین',
        labelEn:
          'Drain 1,500 mL rapidly in 5 minutes while infusing a 2 L saline bolus',
        rationaleFa:
          'تخلیه سریع حجم‌های بالا (>۱۰۰۰ mL) همراه با بار مایع سنگین باعث سندرم دکمپرسیون پریکارد (نارسایی حاد بطن و ادم ریوی شدید) می‌شود!',
        rationaleEn:
          'Rapid >1,000 mL evacuation plus large fluid loading triggers fatal Pericardial Decompression Syndrome (PDS) and acute pulmonary edema!',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان حجم تخلیه مرحله‌ای پریکاردیوسنتز (رساندن IPP به ۲–۸ بدون سندرم دکمپرسیون) و حمایت ملایم پیش‌بار (MAP 68–86)',
      modeLabelEn:
        'Dual Titration: Staged Echo-Guided Pericardiocentesis Volume (IPP 2–8 mmHg Without PDS) & Gentle Preload Support (MAP 68–86)',
      primaryMetricLabelFa: 'فشار داخل پریکارد ۱۲h',
      primaryMetricLabelEn: '12h Intrapericardial Pressure',
      primaryMetricShort: 'IPP',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 0,
      primaryAxisMax: 28,
      primaryAxisMid: 14,
      baselinePrimaryMetric: 22,
      secondaryMetricLabelFa: 'فشار شریانی متوسط ۱۲h',
      secondaryMetricLabelEn: '12h Mean Arterial Pressure',
      secondaryMetricShort: 'MAP',
      secondaryMetricUnit: 'mmHg',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 40,
      secondaryAxisMax: 105,
      secondaryAxisMid: 72,
      baselineSecondaryMetric: 54,
      clinicalIndexLabelFa: 'تعادل تخلیه و RV',
      clinicalIndexLabelEn: 'Pericardial Decompression',
      primaryControl: {
        labelFa: 'حجم تخلیه مرحله‌ای پریکارد',
        labelEn: 'Staged Pericardial Drainage',
        unit: 'mL',
        min: 0,
        max: 1200,
        step: 50,
        initial: 0,
        targetMin: 350,
        targetMax: 700,
        optimal: 500,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'حمایت ملایم پیش‌بار (مایع ایزوتونیک)',
        labelEn: 'Gentle Preload Support',
        unit: 'mL',
        min: 0,
        max: 1500,
        step: 50,
        initial: 0,
        targetMin: 250,
        targetMax: 600,
        optimal: 400,
        decimals: 0,
      },
      targetPrimaryMin: 2,
      targetPrimaryMax: 8,
      targetSecondaryMin: 68,
      targetSecondaryMax: 86,
      targetGoalFa:
        'کاهش IPP به ۲–۸ mmHg و رساندن MAP به ۶۸–۸۶ mmHg با تخلیه مرحله‌ای ۳۵۰–۷۰۰ mL و حمایت پیش‌بار ۲۵۰–۶۰۰ mL (پرهیز از سندرم دکمپرسیون)',
      targetGoalEn:
        'Lower IPP to 2–8 mmHg and stabilize MAP at 68–86 mmHg with staged 350–700 mL drainage and 250–600 mL preload support',
      lowPrimaryNoteFa:
        'تخلیه بسیار سریع و سنگین (>۷۵۰ mL)! ریسک سندرم دکمپرسیون پریکارد (نارسایی حاد بطن چپ/راست و ادم ریوی) بالاست.',
      lowPrimaryNoteEn:
        'Rapid large-volume evacuation (>750 mL) risks Pericardial Decompression Syndrome (acute ventricular failure/edema)!',
      targetNoteFa:
        'تامپوناد برطرف شد! کلاپس دیاستولی بطن راست باز شده، پارادوکس نبضی رفع شده و همودینامیک بدون سندرم دکمپرسیون پایدار است.',
      targetNoteEn:
        'Tamponade relieved! RV diastolic filling normalized, pulsus paradoxus resolved, and MAP stabilized without decompression syndrome.',
      highPrimaryNoteFa:
        'فشار تامپوناد داخل پریکارد بالاست (IPP > 8 mmHg)! حجم تخلیه پریکاردیوسنتز را به ۳۵۰–۷۰۰ mL برسانید.',
      highPrimaryNoteEn:
        'Tamponade physiology persists (IPP > 8 mmHg)! Drain 350–700 mL via controlled pericardiocentesis.',
      lowSecondaryNoteFa:
        'افت فشار خون شوک انسدادی یا دکمپرسیون حاد (MAP < 68)! یا تخلیه ناکافی است یا تخلیه ناگهانی >۸۰۰ mL / کمبود پیش‌بار رخ داده است.',
      lowSecondaryNoteEn:
        'Hypotension persists (MAP < 68 mmHg)! Either drainage is incomplete, decompression >800 mL stunned RV/LV, or gentle preload (250–600 mL) is needed.',
      highSecondaryNoteFa:
        'اضافه‌بار مایع (>۶۵۰ mL) پس از تخلیه پریکارد فشار پرشدگی بطن راست را بالا می‌برد؛ سرعت مایع را کم کنید.',
      highSecondaryNoteEn:
        'Excessive fluid loading (>650 mL) risks pulmonary edema and RV overdistension.',
      extraHazardNoteFa:
        'قید ایمنی سندرم دکمپرسیون فعال شد! تخلیه اولیه > ۷۵۰ mL خطر نارسایی حاد بطنی و مایع > ۶۵۰ mL خطر ادم ریوی دارد.',
      extraHazardNoteEn:
        'Decompression guardrail! Initial drainage > 750 mL risks PDS shock, and fluid > 650 mL risks pulmonary edema.',
    },
    reassessmentPromptFa:
      'پس از تخلیه موفق ۵۰۰ mL مایع هموراژیک و پایداری بیمار، کاتتر تخلیه قرار داده شد. برای جلوگیری از عود مجدد تامپوناد بدخیم، قدم بعدی چیست؟',
    reassessmentPromptEn:
      'After draining 500 mL of hemorrhagic fluid and stabilizing MAP, a pericardial drain is in place. What prevents recurrent malignant tamponade?',
    reassessmentOptions: [
      {
        id: 'indwelling_drain_until_less_than_30ml_day_plus_window_or_systemic_tx',
        isCorrect: true,
        labelFa:
          'نگهداری کاتتر تخلیه تا کاهش خروجی روزانه (<۳۰–۵۰ mL/24h) + ارزیابی پنجره پریکاردی (Pericardial Window) یا درمان سیستمیک هدفمند آدنوکارسینوم ریه',
        labelEn:
          'Leave pericardial catheter until daily output falls <30–50 mL/24h + evaluate for surgical pericardial window alongside systemic/targeted lung cancer therapy',
        rationaleFa:
          'دقیق است! تخلیه صرفاً یک‌باره در افیوژن بدخیم تا ۶۰٪ عود دارد؛ تخلیه مداوم + درمان تومور/پنجره پریکاردی از تامپوناد مجدد جلوگیری می‌کند.',
        rationaleEn:
          'Exact! Single-tap pericardiocentesis recurs in up to 60% of malignant effusions; extended catheter drainage plus window/systemic therapy prevents recurrence.',
      },
      {
        id: 'pull_catheter_immediately_and_start_warfarin',
        isCorrect: false,
        labelFa:
          'خارج کردن فوری کاتتر در همان لحظه و شروع وارفارین دوز بالا',
        labelEn:
          'Remove the catheter immediately and initiate high-dose warfarin anticoagulation',
        rationaleFa:
          'خروج زودهنگام کاتتر و ضدانعقاد شدید باعث هموپریکارد مجدد و بازگشت تامپوناد کشنده می‌شود.',
        rationaleEn:
          'Immediate catheter removal plus full anticoagulation risks rapid recurrent hemorrhagic tamponade.',
      },
      {
        id: 'infuse_high_peep_18_cmh2o_for_24h',
        isCorrect: false,
        labelFa:
          'قرار دادن بیمار زیر فشار مثبت PEEP 18 cmH₂O به مدت ۲۴ ساعت برای فشردن پریکارد',
        labelEn:
          'Maintain PEEP 18 cmH₂O for 24 hours to tamponade the pericardial space externally',
        rationaleFa:
          'PEEP بالا بازگشت وریدی قلب را مختل و فشار داخل توراکس را بالا می‌برد.',
        rationaleEn:
          'High PEEP impairs venous return and worsens hemodynamic stability.',
      },
    ],
    pearlFa:
      'قانون طلایی تامپوناد بدخیم: حفظ تنفس خودبه‌خودی (پرهیز از انتوباسیون/PEEP پیش از تخلیه) ← پریکاردیوسنتز با هدایت اکو و بی‌حسی موضعی ← تخلیه مرحله‌ای (≤۵۰۰–۷۵۰ mL برای مهار سندرم دکمپرسیون) ← کاتتر ماندگار + پنجره/درمان سیستمیک.',
    pearlEn:
      'Malignant tamponade golden rule: preserve spontaneous breathing (NO pre-drain PEEP) → echo-guided pericardiocentesis under local → staged drainage (≤500–750 mL to avoid PDS) → indwelling drain + window/systemic therapy.',
  },

  checkpoint_myocarditis_irae: {
    id: 'checkpoint_myocarditis_irae',
    code: 'ONC-05',
    index: 4,
    category: 'immunotherapy_irae',
    primarySystem: 'immune',
    targetAnatomyId: 't_lymphocyte',
    targetScale: 'micro',
    titleFa:
      'میوکاردیت برق‌آسای مهارکننده چک‌پوینت ایمنی (ICI) و بلوک قلبی (TnI 92 · AV-Stab 44%)',
    titleEn:
      'Immune Checkpoint Inhibitor (ICI) Fulminant Myocarditis & Heart Block (TnI-Idx 92, AV-Stab 44%)',
    subtitleFa:
      'قطع همیشگی ICI + پالس متیل‌پردنیزولون ۱۰۰۰ mg/d + آباتاسپت / پیسینگ موقت در موارد مقاوم به استروئید',
    subtitleEn:
      'Permanent ICI Cessation + IV Methylprednisolone 1000 mg/d Pulse + Abatacept / Temporary Pacing Rescue',
    patientProfileFa:
      'بیمار ۵۹ ساله · ملانوم تحت نیولوماب + ایپیلیموماب · ضعف و هم‌زمانی میوزیت/پتوز · تروپونین بالا · بلوک AV درجه ۲/کامل',
    patientProfileEn:
      '59yo · Melanoma on Nivolumab + Ipilimumab · Overlap Myositis/Ptosis · Marked Troponin Surge · High-Grade AV Block',
    clinicalSummaryFa:
      'بیمار ۵۹ ساله مبتلا به ملانوم که ۳ هفته پیش درمان ترکیبی نیولوماب (ضد PD-1) و ایپیلیموماب (ضد CTLA-4) را دریافت کرده، با تنگی نفس، افت فشار، دوبینی/پتوز خفیف (تریاد هم‌پوشانی میوکاردیت-میوزیت-میاستنی)، جهش تروپونین سرم (شاخص ۹۲ U) و بلوک دهلیزی-بطنی موبیتز II رو به بلوک کامل (پایداری هدایت ۴۴٪) بستری شده است.',
    clinicalSummaryEn:
      'A 59-year-old with melanoma who started combination nivolumab (anti-PD-1) plus ipilimumab (anti-CTLA-4) 3 weeks ago presents with dyspnea, ptosis/diplopia (myocarditis-myositis-myasthenia overlap), markedly elevated troponin (index 92 U), and Mobitz II progressing to high-grade AV block (conduction stability 44%).',
    telemetryValues: [
      {
        id: 'tni',
        labelFa: 'شاخص التهاب T-Cell و تروپونین',
        labelEn: 'Myocardial TnI / T-Cell Index',
        value: '92',
        unit: 'U',
        reference: '15–32',
        status: 'critical',
      },
      {
        id: 'av_stab',
        labelFa: 'پایداری هدایت AV و برون‌ده',
        labelEn: 'AV Conduction & Stability',
        value: '44',
        unit: '%',
        reference: '82–97',
        status: 'critical',
      },
      {
        id: 'ck',
        labelFa: 'کراتین کیناز هم‌زمان (CK)',
        labelEn: 'Overlap Creatine Kinase (CK)',
        value: '4,850',
        unit: 'U/L',
        reference: '30–200',
        status: 'critical',
      },
      {
        id: 'ecg',
        labelFa: 'الگوی هدایت ECG',
        labelEn: 'ECG Conduction',
        value: 'Mobitz II',
        unit: 'AVB',
        reference: 'Sinus',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'پاتوفیزیولوژی میوکاردیت ناشی از مهارکننده‌های چک‌پوینت ایمنی (ICI) چیست و چرا حتی با کسر جهشی (LVEF) نرمال بسیار مرگبار است؟',
    interpretationPromptEn:
      'What drives ICI-induced fulminant myocarditis, and why does it carry ~40–50% mortality even when initial LVEF appears preserved?',
    interpretationOptions: [
      {
        id: 'cd8_tcell_macrophage_myocardial_infiltration_electrical_block',
        isCorrect: true,
        labelFa:
          'برداشتن ترمز PD-1/CTLA-4 باعث نفوذ مستقیم لنفوسیت‌های T سیتوتوکسیک (CD8⁺) و ماکروفاژها به میوکارد و سیستم هدایتی (گره AV و هیس-پورکنژ) می‌شود و پیش از افت LVEF باعث بلوک کامل قلبی و آریتمی برق‌آسا می‌گردد',
        labelEn:
          'PD-1/CTLA-4 checkpoint release drives cytotoxic CD8⁺ T-cell and macrophage infiltration of both myocardium and the His-Purkinje conduction system, triggering lethal heart block and VT/VF even with preserved LVEF',
        rationaleFa:
          'دقیق است! بیش از ۵۰٪ موارد میوکاردیت ICI در ابتدای کار LVEF نرمال دارند اما به دلیل حمله لنفوسیت‌های T به مسیر هدایت الکتریکی، مرگ ناگهانی رخ می‌دهد.',
        rationaleEn:
          'Exact! Up to half of ICI myocarditis cases initially preserve LVEF, yet T-cell infiltration of the conduction system causes fatal malignant arrhythmias and AV block.',
      },
      {
        id: 'anthracycline_free_radical_cumulative_fibrosis',
        isCorrect: false,
        labelFa:
          'تنها مسمومیت رادیکال آزاد وابسته به دوز تجمعی شبیه دوکسوروبیسین است که فقط با دکسرازوکسان درمان می‌شود',
        labelEn:
          'Purely cumulative free-radical dose toxicity identical to doxorubicin, treated with dexrazoxane',
        rationaleFa:
          'در ICI مکانیسم ایمنی سلولی T-Cell (و نه سمیت تجمعی رادیکال آزاد) طی هفته‌های اول درمان رخ می‌دهد و نیازمند سرکوب سریع ایمنی است.',
        rationaleEn:
          'ICI myocarditis is an acute T-cell-mediated autoimmune attack typically in the first 1–3 cycles, requiring urgent high-dose immunosuppression.',
      },
      {
        id: 'benign_sinus_tachycardia_from_anxiety',
        isCorrect: false,
        labelFa:
          'واکنش اضطرابی خوش‌خیم است و ادامه نیولوماب/ایپیلیموماب بدون استروئید بی‌خطر است',
        labelEn:
          'Benign anxiety tachycardia—continue nivolumab/ipilimumab uninterrupted without steroids',
        rationaleFa:
          'ادامه ICI در میوکاردیت یا بلوک AV کشنده است و باید بلافاصله و برای همیشه قطع شود!',
        rationaleEn:
          'Continuing ICI during myocarditis is catastrophic; ICI must be permanently discontinued immediately!',
      },
    ],
    strategyPromptFa:
      'بهترین پروتکل فوری خط اول (ASCO/ESMO/ESC Cardio-Oncology) برای میوکاردیت ICI گرید ۳–۴ همراه با بلوک AV چیست؟',
    strategyPromptEn:
      'Select the gold-standard ASCO/ESC Cardio-Oncology emergency bundle for Grade 3–4 ICI myocarditis with high-grade AV block:',
    strategyOptions: [
      {
        id: 'hold_ici_methylpred_1000mg_iv_pulse_plus_pacing_abatacept_ready',
        isCorrect: true,
        labelFa:
          'قطع دائم ICI + بستری CCU با تله‌متری و آمادگی پیسینگ موقت + پالس فوری متیل‌پردنیزولون وریدی ۱۰۰۰ mg/day به مدت ۳–۵ روز (و در صورت عدم افت تروپونین ظرف ۲۴–۴۸h، افزودن فوری آباتاسپت / مایکوفنولات)',
        labelEn:
          'Permanently stop ICI + CCU telemetry & temporary pacing readiness + immediate IV methylprednisolone 1000 mg/day pulse × 3–5 days (escalate within 24–48h to Abatacept / MMF if troponin fails to decline)',
        rationaleFa:
          'انتخاب طلایی! پالس ۱۰۰۰ mg متیل‌پردنیزولون طی ۲۴ ساعت اول مرگ‌ومیر قلبی را به‌شدت کاهش می‌دهد و آباتاسپت (CD80/86-CTLA4 آگونیست) لنفوسیت‌های T مهاجم را خاموش می‌کند.',
        rationaleEn:
          'Gold standard! Early 1000 mg IV methylprednisolone pulse sharply cuts MACE, and abatacept (CTLA-4-Ig) directly reverses CD28 co-stimulation in steroid-refractory T-cell infiltration.',
      },
      {
        id: 'low_dose_oral_prednisone_20mg_and_continue_nivolumab',
        isCorrect: false,
        labelFa:
          'تجویز پردنیزون خوراکی دوز پایین (۲۰ mg/day) به‌صورت سرپایی و ادامه نیولوماب',
        labelEn:
          'Prescribe low-dose oral prednisone 20 mg/day outpatient while continuing nivolumab monotherapy',
        rationaleFa:
          'دوز پایین استروئید در میوکاردیت ICI بی‌اثر است و تروپونین و بلوک قلبی طی ۲۴ ساعت به ایست قلبی می‌رسند!',
        rationaleEn:
          'Low-dose oral steroids fail to suppress fulminant myocardial T-cell infiltration, risking sudden fatal cardiac arrest.',
      },
      {
        id: 'infliximab_high_dose_10mg_kg_plus_beta_blocker_bolus',
        isCorrect: false,
        labelFa:
          'تجویز فوری اینفلیکسیماب دوز بالا (۱۰ mg/kg) همراه با بولوس متوپرولول برای بلوک AV',
        labelEn:
          'Administer high-dose infliximab 10 mg/kg alongside IV metoprolol for AV block',
        rationaleFa:
          'فاجعه دوگانه! اینفلیکسیماب (ضد TNF-α) در نارسایی قلبی حاد منع مصرف دارد (تشدید نارسایی و مرگ قلبی) و بتابلوکر بلوک AV درجه ۲ را به آسیستول تبدیل می‌کند!',
        rationaleEn:
          'Double error! High-dose infliximab is contraindicated in acute heart failure/myocarditis, and metoprolol turns Mobitz II block into asystole!',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان پالس متیل‌پردنیزولون وریدی (۸۰۰–۱۱۰۰ mg/d) و بسته خط دوم آباتاسپت/MMF + پیسینگ (کاهش شاخص تروپونین به ۱۵–۳۲ و پایداری AV به ۸۲–۹۷٪)',
      modeLabelEn:
        'Dual Titration: IV Methylprednisolone Pulse (800–1100 mg/d) & Abatacept / Pacing Rescue (TnI-Idx 15–32, AV-Stab 82–97%)',
      primaryMetricLabelFa: 'شاخص تروپونین/T-Cell ۱۲h',
      primaryMetricLabelEn: '12h TnI / T-Cell Index',
      primaryMetricShort: 'TnI-Idx',
      primaryMetricUnit: 'U',
      primaryMetricDecimals: 0,
      primaryAxisMin: 5,
      primaryAxisMax: 100,
      primaryAxisMid: 52,
      baselinePrimaryMetric: 92,
      secondaryMetricLabelFa: 'پایداری هدایت AV ۱۲h',
      secondaryMetricLabelEn: '12h AV Stability',
      secondaryMetricShort: 'AV-Stab',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 25,
      secondaryAxisMax: 100,
      secondaryAxisMid: 62,
      baselineSecondaryMetric: 44,
      clinicalIndexLabelFa: 'مهار لنفوسیت T قلبی',
      clinicalIndexLabelEn: 'Myocardial T-Cell Guard',
      primaryControl: {
        labelFa: 'پالس متیل‌پردنیزولون وریدی',
        labelEn: 'IV Methylprednisolone Pulse',
        unit: 'mg/d',
        min: 0,
        max: 1500,
        step: 100,
        initial: 0,
        targetMin: 800,
        targetMax: 1100,
        optimal: 1000,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'آباتاسپت / MMF و پیسینگ موقت',
        labelEn: 'Abatacept / MMF & Pacing',
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        initial: 0,
        targetMin: 70,
        targetMax: 95,
        optimal: 85,
        decimals: 0,
      },
      targetPrimaryMin: 15,
      targetPrimaryMax: 32,
      targetSecondaryMin: 82,
      targetSecondaryMax: 97,
      targetGoalFa:
        'کاهش شاخص تروپونین/T-Cell به ۱۵–۳۲ U و رساندن پایداری هدایت AV به ۸۲–۹۷٪ با پالس متیل‌پردنیزولون ۸۰۰–۱۱۰۰ mg/d و آباتاسپت/پیسینگ ۷۰–۹۵٪',
      targetGoalEn:
        'Reduce myocardial TnI/T-cell index to 15–32 U and stabilize AV conduction at 82–97% with IV methylprednisolone 800–1100 mg/d and 70–95% abatacept/pacing',
      lowPrimaryNoteFa:
        'سرکوب ایمنی افراطی! دوز بالای ۱۱۵۰ mg/d خطر آریتمی الکترولیتی، احتباس مایع و عفونت فرصت‌طلب را بالا می‌برد.',
      lowPrimaryNoteEn:
        'Excessive steroid pulse (>1150 mg/d) heightens fluid retention, severe hyperglycemia, and opportunistic infection.',
      targetNoteFa:
        'طوفان T-Cell میوکارد مهار شد! تروپونین رو به سقوط است، بلوک هدایت AV تثبیت شده و ریسک مرگ ناگهانی آریتمیک برطرف گردیده است.',
      targetNoteEn:
        'Myocardial T-cell storm quieted! Troponin is falling cleanly and AV conduction/cardiac output are stabilized.',
      highPrimaryNoteFa:
        'التهاب فعال میوکارد و نشت تروپونین ادامه دارد (TnI-Idx > 32 U)! پالس متیل‌پردنیزولون (۸۰۰–۱۱۰۰ mg/d) و آباتاسپت/MMF (۷۰–۹۵٪) را تنظیم کنید.',
      highPrimaryNoteEn:
        'Active myocardial necrosis persists (TnI-Idx > 32 U)! Titrate pulse methylprednisolone (800–1100 mg/d) and abatacept rescue (70–95%).',
      lowSecondaryNoteFa:
        'ناپایداری هدایت AV ادامه دارد (AV-Stab < 82%)! پیسینگ موقت و مهار T-Cell خط دوم (۷۰–۹۵٪) را فعال کنید.',
      lowSecondaryNoteEn:
        'High-grade AV conduction instability persists (AV-Stab < 82%)! Activate temporary pacing and second-line T-cell rescue (70–95%).',
      highSecondaryNoteFa:
        'تحریک یا سرکوب افراطی خارج از پنجره تعادل قلبی است.',
      highSecondaryNoteEn:
        'Keep second-line rescue and pacing within the 70–95% target band.',
      extraHazardNoteFa:
        'قید ایمنی کاردیو-انکولوژی فعال شد! پالس زیر ۸۰۰ mg/d خطر پیشرفت به بلوک کامل قلبی و بالای ۱۱۵۰ mg/d خطر احتباس مایع و آریتمی دارد.',
      extraHazardNoteEn:
        'Cardio-oncology guardrail! Methylprednisolone < 800 mg/d risks refractory heart block; > 1150 mg/d risks volume/metabolic toxicity.',
    },
    reassessmentPromptFa:
      'پس از تثبیت ریتم و افت تروپونین با پالس متیل‌پردنیزولون و آباتاسپت، با توجه به پتوز و CK = 4,850 کدام بررسی هم‌زمان حیاتی است و آیا بیمار می‌تواند دوباره نیولوماب دریافت کند؟',
    reassessmentPromptEn:
      'With troponin declining and rhythm stabilized, what overlapping condition must be evaluated given ptosis + CK 4,850 U/L, and can nivolumab ever be rechallenged?',
    reassessmentOptions: [
      {
        id: 'screen_myositis_myasthenia_overlap_permanent_ici_discontinuation',
        isCorrect: true,
        labelFa:
          'بررسی هم‌پوشانی میاستنی گراویس (آنتی‌بادی AChR / تست عملکرد تنفسی FVC برای خطر نارسایی دیافراگم) و میوزیت، همراه با منع دائم و همیشگی شروع مجدد هر نوع ICI',
        labelEn:
          'Screen for overlapping myasthenia gravis (AChR antibodies & serial NIF/FVC for diaphragmatic failure) and myositis, with PERMANENT discontinuation of all ICI therapy',
        rationaleFa:
          'دقیق است! تریاد «میوکاردیت + میوزیت + میاستنی گراویس» مرگ‌ومیر بالایی در اثر نارسایی تنفسی دیافراگم دارد و در میوکاردیت ICI شروع مجدد ایمونوتراپی مطلقاً ممنوع است.',
        rationaleEn:
          'Exact! The "Triple M" overlap syndrome (myocarditis + myositis + myasthenia) can cause rapid diaphragmatic respiratory arrest, and Grade 3–4 ICI myocarditis mandates permanent ICI cessation.',
      },
      {
        id: 'rechallenge_ipilimumab_next_month_once_troponin_normalizes',
        isCorrect: false,
        labelFa:
          'شروع مجدد ایپیلیموماب با دوز کامل به محض نرمال شدن تروپونین',
        labelEn:
          'Rechallenge full-dose ipilimumab next month once troponin normalizes',
        rationaleFa:
          'شروع مجدد مهارکننده چک‌پوینت پس از میوکاردیت حاد تقریباً همیشه باعث عود برق‌آسا و کشنده می‌شود.',
        rationaleEn:
          'Rechallenging ICI after severe myocarditis carries a prohibitively high rate of fatal recurrent cardiotoxicity.',
      },
      {
        id: 'give_aminoglycosides_and_high_dose_infliximab',
        isCorrect: false,
        labelFa:
          'تجویز آمینوگلیکوزید و اینفلیکسیماب دوز بالا برای درمان پتوز',
        labelEn:
          'Administer IV aminoglycosides and high-dose infliximab to treat ocular ptosis',
        rationaleFa:
          'آمینوگلیکوزیدها بحران میاستنیک و فلج تنفسی را شعله‌ور می‌کنند و اینفلیکسیماب دوز بالا در میوکاردیت ممنوع است!',
        rationaleEn:
          'Aminoglycosides precipitate life-threatening myasthenic respiratory crisis, and high-dose infliximab worsens heart failure!',
      },
    ],
    pearlFa:
      'قانون طلایی میوکاردیت ICI: تروپونین بالا + بلوک AV / پتوز / CK بالا ← شک فوری (حتی با LVEF نرمال) ← قطع دائم ICI + پالس متیل‌پردنیزولون ۱۰۰۰ mg/d + آباتاسپت در موارد مقاوم + غربالگری سندرم هم‌پوشان میوزیت/میاستنی (FVC).',
    pearlEn:
      'ICI myocarditis golden rule: rising troponin + conduction block / ptosis / high CK (even with normal LVEF) → permanent ICI stop + IV methylprednisolone 1000 mg/d + early abatacept + screen for Triple-M myasthenia diaphragm failure.',
  },
};

export const ONCOLOGY_EMERGENCIES_CASE_LIST: readonly OncologyEmergenciesCaseSpec[] =
  ONCOLOGY_EMERGENCIES_CASE_IDS.map((id) => ONCOLOGY_EMERGENCIES_CASES[id]);

export function getOncologyEmergenciesCaseSpec(
  caseId: OncologyEmergenciesCaseId,
): OncologyEmergenciesCaseSpec {
  return ONCOLOGY_EMERGENCIES_CASES[caseId];
}

export function createInitialClinicalOncologyEmergenciesState(): ClinicalOncologyEmergenciesState {
  return {
    view: 'hub',
    activeCaseId: null,
    activeRun: null,
    lastResult: null,
    caseResults: {},
  };
}

function roundTo(val: number, decimals: number): number {
  const safe = Number.isFinite(val) ? val : 0;
  const factor = Math.pow(10, Math.max(0, Math.floor(decimals)));
  return Math.round(safe * factor) / factor;
}

function clampControlValue(
  ctrl: OncologyEmergenciesControlSpec,
  rawValue: number,
): number {
  const safe = Number.isFinite(rawValue) ? rawValue : ctrl.initial;
  const clamped = Math.max(ctrl.min, Math.min(ctrl.max, safe));
  const stepped =
    ctrl.min + Math.round((clamped - ctrl.min) / ctrl.step) * ctrl.step;
  return roundTo(Math.max(ctrl.min, Math.min(ctrl.max, stepped)), ctrl.decimals);
}

export function simulateOncologyEmergenciesTelemetry(
  spec: OncologyEmergenciesCaseSpec,
  rawPrimary: number,
  rawSecondary: number,
): OncologyEmergenciesTelemetrySimulation {
  const primaryControlValue = clampControlValue(
    spec.titration.primaryControl,
    rawPrimary,
  );
  const secondaryControlValue = clampControlValue(
    spec.titration.secondaryControl,
    rawSecondary,
  );

  let predictedPrimaryMetric = spec.titration.baselinePrimaryMetric;
  let predictedSecondaryMetric = spec.titration.baselineSecondaryMetric;
  let clinicalIndexText = 'Stable';
  let extraHazard = false;

  if (spec.id === 'svc_syndrome_airway') {
    // Primary: SVC Stent & HOB Decompression (0..100%, opt 85)
    // Secondary: IV Dexamethasone Protocol (0..32 mg/d, opt 16)
    const stentRelief =
      primaryControlValue <= 85
        ? primaryControlValue * 0.24
        : 20.4 + Math.min(15, primaryControlValue - 85) * 0.08;
    const steroidDrop = Math.min(16, secondaryControlValue) * 0.15;

    predictedPrimaryMetric = roundTo(
      Math.max(4, Math.min(40, 34 - stentRelief - steroidDrop)),
      0,
    );
    // At opt (85, 16): 34 - 20.4 - 2.4 = 11 mmHg (target 8–16)

    const airwayGain =
      primaryControlValue <= 85
        ? primaryControlValue * 0.5
        : 42.5 + (primaryControlValue - 85) * 0.15;
    const steroidAirway =
      secondaryControlValue <= 20
        ? secondaryControlValue * 0.6
        : 12.0 - (secondaryControlValue - 20) * 0.45;

    predictedSecondaryMetric = roundTo(
      Math.max(20, Math.min(100, 38 + airwayGain + steroidAirway)),
      0,
    );
    // At opt (85, 16): 38 + 42.5 + 9.6 = 90% (target 82–98)

    clinicalIndexText =
      primaryControlValue > 95
        ? 'SVC RUPTURE RISK!'
        : secondaryControlValue > 22
          ? 'STEROID / TLS RISK!'
          : predictedPrimaryMetric > 16
            ? 'SVC CONGESTION!'
            : predictedSecondaryMetric < 82
              ? 'STRIDOR NARROWING!'
              : 'SVC Flow Restored';
    extraHazard =
      primaryControlValue < 70 ||
      primaryControlValue > 95 ||
      secondaryControlValue < 12 ||
      secondaryControlValue > 22;
  } else if (spec.id === 'malignant_spinal_cord_compression') {
    // Primary: IV Dexamethasone Maintenance (0..40 mg/d, opt 16)
    // Secondary: Urgent Surgical Decompression & RT (0..100%, opt 85)
    const steroidEdemaDrop =
      primaryControlValue <= 16
        ? primaryControlValue * 0.7
        : 11.2 +
          Math.min(8, primaryControlValue - 16) * 0.12 -
          Math.max(0, primaryControlValue - 26) * 0.15;
    const surgicalCanalRelease =
      secondaryControlValue <= 85
        ? secondaryControlValue * 0.15
        : 12.75 + (secondaryControlValue - 85) * 0.08;

    predictedPrimaryMetric = roundTo(
      Math.max(
        6,
        Math.min(44, 38 - steroidEdemaDrop - surgicalCanalRelease),
      ),
      0,
    );
    // At opt (16, 85): 38 - 11.2 - 12.75 = 14 mmHg (target 10–18)

    const motorRecovery =
      secondaryControlValue <= 85
        ? secondaryControlValue * 0.42
        : 35.7 - (secondaryControlValue - 85) * 0.3;
    const steroidPerfusion =
      primaryControlValue <= 20
        ? primaryControlValue * 0.65
        : 13.0 - (primaryControlValue - 20) * 0.55;

    predictedSecondaryMetric = roundTo(
      Math.max(25, Math.min(100, 42 + motorRecovery + steroidPerfusion)),
      0,
    );
    // At opt (16, 85): 42 + 35.7 + 10.4 = 88% (target 80–96)

    clinicalIndexText =
      primaryControlValue > 24
        ? 'GI / GLUCOSE HAZARD!'
        : secondaryControlValue > 95
          ? 'SPINE INSTABILITY!'
          : predictedPrimaryMetric > 18
            ? 'CORD EDEMA!'
            : predictedSecondaryMetric < 80
              ? 'PARAPARESIS RISK!'
              : 'Cord Decompressed';
    extraHazard =
      primaryControlValue < 12 ||
      primaryControlValue > 24 ||
      secondaryControlValue < 75 ||
      secondaryControlValue > 95;
  } else if (spec.id === 'hypercalcemia_of_malignancy') {
    // Primary: 0.9% Normal Saline Rate (0..400 mL/h, opt 250)
    // Secondary: Calcitonin + Zoledronate Protocol (0..100%, opt 85)
    const salineCalciuresis =
      primaryControlValue <= 250
        ? (primaryControlValue / 250) * 2.8
        : 2.8 + Math.min(100, primaryControlValue - 250) * 0.004;
    const antiresorptiveDrop =
      secondaryControlValue <= 85
        ? (secondaryControlValue / 85) * 3.1
        : 3.1 + (secondaryControlValue - 85) * 0.02;

    predictedPrimaryMetric = roundTo(
      Math.max(
        7.0,
        Math.min(17.5, 15.8 - salineCalciuresis - antiresorptiveDrop),
      ),
      1,
    );
    // At opt (250, 85): 15.8 - 2.8 - 3.1 = 9.9 mg/dL (target 9.2–10.8)

    const renalSalineBoost =
      primaryControlValue <= 275
        ? (primaryControlValue / 250) * 44
        : 48.4 - (primaryControlValue - 275) * 0.18;
    const caVasoconstrictionRelief = (secondaryControlValue / 85) * 6;
    const zoledronateAkiPenalty =
      primaryControlValue < 150 && secondaryControlValue > 50
        ? (150 - primaryControlValue) * 0.16
        : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(
        15,
        Math.min(
          105,
          28 +
            renalSalineBoost +
            caVasoconstrictionRelief -
            zoledronateAkiPenalty,
        ),
      ),
      0,
    );
    // At opt (250, 85): 28 + 44 + 6 = 78 mL/min (target 62–92)

    clinicalIndexText =
      primaryControlValue < 150 && secondaryControlValue > 50
        ? 'ZOLEDRONATE AKI!'
        : primaryControlValue > 325
          ? 'FLUID OVERLOAD!'
          : predictedPrimaryMetric > 10.8
            ? 'HYPERCALCEMIA!'
            : predictedSecondaryMetric < 62
              ? 'LOW GFR!'
              : 'Euvolemic Calciuresis';
    extraHazard =
      primaryControlValue < 175 ||
      primaryControlValue > 325 ||
      secondaryControlValue < 70 ||
      secondaryControlValue > 95;
  } else if (spec.id === 'malignant_pericardial_tamponade') {
    // Primary: Staged Pericardial Drainage (0..1200 mL, opt 500)
    // Secondary: Gentle Preload Support (0..1500 mL, opt 400)
    const drainageDrop =
      primaryControlValue <= 500
        ? (primaryControlValue / 500) * 16.5
        : 16.5 + Math.min(300, primaryControlValue - 500) * 0.008;
    const fluidRebound =
      secondaryControlValue > 700
        ? ((secondaryControlValue - 700) / 500) * 2.5
        : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(0, Math.min(28, 22 - drainageDrop + fluidRebound)),
      0,
    );
    // At opt (500, 400): 22 - 16.5 = 5.5 -> 6 mmHg (target 2–8)

    const strokeVolumeRecovery =
      primaryControlValue <= 550
        ? (primaryControlValue / 500) * 18.0
        : 19.8 - Math.max(0, primaryControlValue - 800) * 0.045;
    const preloadSupport =
      secondaryControlValue <= 600
        ? (secondaryControlValue / 400) * 5.0
        : 7.5 - (secondaryControlValue - 600) * 0.015;

    predictedSecondaryMetric = roundTo(
      Math.max(40, Math.min(105, 54 + strokeVolumeRecovery + preloadSupport)),
      0,
    );
    // At opt (500, 400): 54 + 18 + 5 = 77 mmHg (target 68–86)

    clinicalIndexText =
      primaryControlValue > 750
        ? 'DECOMPRESSION PDS!'
        : secondaryControlValue > 650
          ? 'PULM EDEMA RISK!'
          : predictedPrimaryMetric > 8
            ? 'TAMPONADE RV!'
            : predictedSecondaryMetric < 68
              ? 'LOW OUTPUT!'
              : 'RV Filling Restored';
    extraHazard =
      primaryControlValue < 350 ||
      primaryControlValue > 750 ||
      secondaryControlValue < 200 ||
      secondaryControlValue > 650;
  } else {
    // checkpoint_myocarditis_irae
    // Primary: IV Methylprednisolone Pulse (0..1500 mg/d, opt 1000)
    // Secondary: Abatacept / MMF & Pacing (0..100%, opt 85)
    const steroidPulseSuppression =
      primaryControlValue <= 1000
        ? (primaryControlValue / 1000) * 48
        : 48 + Math.min(300, primaryControlValue - 1000) * 0.01;
    const abataceptTcellBlock = (secondaryControlValue / 85) * 20;

    predictedPrimaryMetric = roundTo(
      Math.max(
        5,
        Math.min(100, 92 - steroidPulseSuppression - abataceptTcellBlock),
      ),
      0,
    );
    // At opt (1000, 85): 92 - 48 - 20 = 24 U (target 15–32)

    const conductionRescue =
      (secondaryControlValue / 85) * 32 -
      Math.max(0, secondaryControlValue - 95) * 0.5;
    const steroidConductionGain =
      primaryControlValue <= 1000
        ? (primaryControlValue / 1000) * 14
        : 14 - (primaryControlValue - 1000) * 0.025;

    predictedSecondaryMetric = roundTo(
      Math.max(25, Math.min(100, 44 + conductionRescue + steroidConductionGain)),
      0,
    );
    // At opt (1000, 85): 44 + 32 + 14 = 90% (target 82–97)

    clinicalIndexText =
      primaryControlValue < 800
        ? 'SUB-PULSE MYOCARDITIS!'
        : primaryControlValue > 1150
          ? 'STEROID TOXICITY!'
          : predictedPrimaryMetric > 32
            ? 'T-CELL NECROSIS!'
            : predictedSecondaryMetric < 82
              ? 'AV BLOCK HAZARD!'
              : 'Myocardium Quieted';
    extraHazard =
      primaryControlValue < 800 ||
      primaryControlValue > 1150 ||
      secondaryControlValue < 70 ||
      secondaryControlValue > 95;
  }

  let primaryZone: OncPrimaryZone = 'target';
  if (predictedPrimaryMetric < spec.titration.targetPrimaryMin) {
    primaryZone = 'low_hazard';
  } else if (predictedPrimaryMetric > spec.titration.targetPrimaryMax) {
    primaryZone = 'high_hazard';
  }

  let secondaryZone: OncSecondaryZone = 'target';
  if (predictedSecondaryMetric < spec.titration.targetSecondaryMin) {
    secondaryZone = 'low_hazard';
  } else if (predictedSecondaryMetric > spec.titration.targetSecondaryMax) {
    secondaryZone = 'high_hazard';
  }

  const isWithinSafeWindow =
    primaryZone === 'target' && secondaryZone === 'target' && !extraHazard;
  const patientUnstable = !isWithinSafeWindow;

  const pSpan = Math.max(
    0.01,
    spec.titration.primaryControl.max - spec.titration.primaryControl.min,
  );
  const sSpan = Math.max(
    0.01,
    spec.titration.secondaryControl.max - spec.titration.secondaryControl.min,
  );
  const pErr =
    Math.abs(primaryControlValue - spec.titration.primaryControl.optimal) /
    pSpan;
  const sErr =
    Math.abs(secondaryControlValue - spec.titration.secondaryControl.optimal) /
    sSpan;
  const precisionPercent = Math.max(
    25,
    Math.min(100, Math.round(100 - (pErr * 58 + sErr * 48))),
  );

  // Deterministic 12-hour dual-channel telemetry trajectories (25 samples: 0h..12h)
  const primaryPoints: { h: number; value: number }[] = [];
  const secondaryPoints: { h: number; value: number }[] = [];
  const baseP = spec.titration.baselinePrimaryMetric;
  const baseS = spec.titration.baselineSecondaryMetric;
  const pMin = spec.titration.primaryAxisMin;
  const pMax = spec.titration.primaryAxisMax;
  const sMin = spec.titration.secondaryAxisMin;
  const sMax = spec.titration.secondaryAxisMax;

  for (let i = 0; i <= 24; i += 1) {
    const h = i * 0.5;
    const progress = h / 12;
    const easeP = 1 - Math.exp(-3.1 * progress);
    const waveP =
      Math.sin(progress * Math.PI * 3) * (pMax - pMin) * 0.012 * progress;
    const instantP = baseP + (predictedPrimaryMetric - baseP) * easeP + waveP;
    primaryPoints.push({
      h: roundTo(h, 2),
      value: roundTo(
        Math.max(pMin, Math.min(pMax, instantP)),
        spec.titration.primaryMetricDecimals + 1,
      ),
    });

    const easeS = 1 - Math.exp(-3.4 * progress);
    const waveS =
      Math.cos(progress * Math.PI * 3.5) * (sMax - sMin) * 0.014 * progress;
    const instantS = baseS + (predictedSecondaryMetric - baseS) * easeS + waveS;
    secondaryPoints.push({
      h: roundTo(h, 2),
      value: roundTo(
        Math.max(sMin, Math.min(sMax, instantS)),
        spec.titration.secondaryMetricDecimals + 1,
      ),
    });
  }

  return {
    primaryControlValue,
    secondaryControlValue,
    predictedPrimaryMetric,
    predictedSecondaryMetric,
    clinicalIndexText,
    primaryZone,
    secondaryZone,
    extraHazard,
    patientUnstable,
    isWithinSafeWindow,
    precisionPercent,
    primaryPoints,
    secondaryPoints,
  };
}

export function openOncologyEmergenciesCase(
  state: ClinicalOncologyEmergenciesState,
  caseId: OncologyEmergenciesCaseId,
): ClinicalOncologyEmergenciesState {
  const spec = getOncologyEmergenciesCaseSpec(caseId);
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

export function submitOncologyEmergenciesInterpretation(
  state: ClinicalOncologyEmergenciesState,
  optionId: string,
): ClinicalOncologyEmergenciesState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getOncologyEmergenciesCaseSpec(run.caseId);
  const option = spec.interpretationOptions.find(
    (item) => item.id === optionId,
  );
  if (!option) return state;

  if (option.isCorrect) {
    return {
      ...state,
      activeRun: {
        ...run,
        step: 'strategy',
        attemptedInterpretationIds: run.attemptedInterpretationIds.includes(
          optionId,
        )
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

export function submitOncologyEmergenciesStrategy(
  state: ClinicalOncologyEmergenciesState,
  optionId: string,
): ClinicalOncologyEmergenciesState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getOncologyEmergenciesCaseSpec(run.caseId);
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

export function setOncologyEmergenciesPrimary(
  state: ClinicalOncologyEmergenciesState,
  rawValue: number,
): ClinicalOncologyEmergenciesState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getOncologyEmergenciesCaseSpec(run.caseId);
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

export function setOncologyEmergenciesSecondary(
  state: ClinicalOncologyEmergenciesState,
  rawValue: number,
): ClinicalOncologyEmergenciesState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getOncologyEmergenciesCaseSpec(run.caseId);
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

export function selectOncologyEmergenciesReassessment(
  state: ClinicalOncologyEmergenciesState,
  optionId: string,
): ClinicalOncologyEmergenciesState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getOncologyEmergenciesCaseSpec(run.caseId);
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

export function submitOncologyEmergenciesStabilization(
  state: ClinicalOncologyEmergenciesState,
): ClinicalOncologyEmergenciesState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }

  const spec = getOncologyEmergenciesCaseSpec(run.caseId);
  const sim = simulateOncologyEmergenciesTelemetry(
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
    } else if (sim.secondaryZone === 'low_hazard') {
      feedbackFa = spec.titration.lowSecondaryNoteFa;
      feedbackEn = spec.titration.lowSecondaryNoteEn;
    } else if (sim.secondaryZone === 'high_hazard') {
      feedbackFa = spec.titration.highSecondaryNoteFa;
      feedbackEn = spec.titration.highSecondaryNoteEn;
    } else if (sim.extraHazard) {
      feedbackFa = spec.titration.extraHazardNoteFa;
      feedbackEn = spec.titration.extraHazardNoteEn;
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
          'هر دو کانال تومور و مراقبت ویژه انکولوژی در محدوده ایمن تثبیت شدند! پیش از ثبت نهایی، اقدام پیگیری بالینی را انتخاب کنید.',
        feedbackEn:
          'Both oncology telemetry channels are inside the safe window! Select the bedside follow-up action before confirming.',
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
  const stabilizationPrecisionPercent = Math.max(
    45,
    Math.min(
      100,
      Math.round(sim.precisionPercent - run.titrationMistakes * 12),
    ),
  );
  const timeBonus = Math.max(0, 120 - Math.floor(run.elapsedSeconds * 0.8));
  const rawScore =
    560 +
    Math.round(interpretationAccuracyPercent * 1.8) +
    Math.round(stabilizationPrecisionPercent * 1.4) +
    timeBonus -
    totalMistakes * 65;
  const score = Math.max(250, Math.min(1000, rawScore));

  let stars: 1 | 2 | 3 = 1;
  if (totalMistakes === 0 && stabilizationPrecisionPercent >= 85) {
    stars = 3;
  } else if (totalMistakes <= 2 && interpretationAccuracyPercent >= 70) {
    stars = 2;
  }

  const result: OncologyEmergenciesCaseResult = {
    caseId: run.caseId,
    score,
    stars,
    diagnosticMistakes: run.diagnosticMistakes,
    titrationMistakes: run.titrationMistakes,
    interpretationAccuracyPercent,
    stabilizationPrecisionPercent,
    finalPrimaryValue: sim.predictedPrimaryMetric,
    finalPrimaryLabel: spec.titration.primaryMetricShort,
    finalPrimaryUnit: spec.titration.primaryMetricUnit,
    finalSecondaryValue: sim.predictedSecondaryMetric,
    finalSecondaryLabel: spec.titration.secondaryMetricShort,
    finalSecondaryUnit: spec.titration.secondaryMetricUnit,
    elapsedSeconds: run.elapsedSeconds,
  };

  const prevBest = state.caseResults[run.caseId];
  const mergedBest: OncologyEmergenciesCaseResult =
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

export function tickOncologyEmergenciesCase(
  state: ClinicalOncologyEmergenciesState,
  deltaSeconds: number,
): ClinicalOncologyEmergenciesState {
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
      elapsedSeconds: Math.min(
        3600,
        state.activeRun.elapsedSeconds + deltaSeconds,
      ),
    },
  };
}

export function returnToOncologyEmergenciesHub(
  state: ClinicalOncologyEmergenciesState,
): ClinicalOncologyEmergenciesState {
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

export function openOncologyEmergenciesCompleteView(
  state: ClinicalOncologyEmergenciesState,
): ClinicalOncologyEmergenciesState {
  const summary = computeClinicalOncologyEmergenciesSummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalOncologyEmergenciesSummary(
  state: ClinicalOncologyEmergenciesState,
): ClinicalOncologyEmergenciesSummary {
  const totalCases = ONCOLOGY_EMERGENCIES_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let stabPrecSum = 0;

  for (const id of ONCOLOGY_EMERGENCIES_CASE_IDS) {
    const res = state.caseResults[id];
    if (res) {
      completedCount += 1;
      totalStars += res.stars;
      totalScore += res.score;
      interpAccSum += res.interpretationAccuracyPercent;
      stabPrecSum += res.stabilizationPrecisionPercent;
    }
  }

  const averageInterpretationAccuracy =
    completedCount > 0 ? Math.round(interpAccSum / completedCount) : 0;
  const averageStabilizationPrecision =
    completedCount > 0 ? Math.round(stabPrecSum / completedCount) : 0;
  const isComplete = completedCount === totalCases;

  let rank: OncologyEmergenciesRank = 'oncology_intern';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'chief_clinical_oncology';
  } else if (isComplete && totalStars >= 11) {
    rank = 'oncologic_intensivist';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'hemonc_fellow';
  }

  return {
    completedCount,
    totalCases,
    isComplete,
    totalStars,
    maxStars,
    totalScore,
    averageInterpretationAccuracy,
    averageStabilizationPrecision,
    rank,
  };
}
