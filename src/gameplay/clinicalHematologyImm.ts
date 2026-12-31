import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const HEMATOLOGY_IMM_CASE_IDS = [
  'septic_dic_crisis',
  'acquired_ttp_crisis',
  'febrile_neutropenia_sepsis',
  'tumor_lysis_syndrome',
  'cytokine_release_syndrome',
] as const;

export type HematologyImmCaseId = (typeof HEMATOLOGY_IMM_CASE_IDS)[number];

export type HematologyImmCategory =
  | 'coagulopathy'
  | 'hematologic_oncology'
  | 'immune_crisis';

export type HematologyImmFilterCategory = 'all' | HematologyImmCategory;

export type HematologyImmView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type HematologyImmStep =
  | 'interpretation'
  | 'strategy'
  | 'stabilization';

export type HemPrimaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type HemSecondaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type HematologyImmRank =
  | 'hematology_intern'
  | 'immunology_fellow'
  | 'hematology_specialist'
  | 'chief_hematologist';

export interface HematologyImmTelemetryMetric {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface HematologyImmOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface HematologyImmControlSpec {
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

export interface HematologyImmTitrationSpec {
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
  primaryControl: HematologyImmControlSpec;
  secondaryControl: HematologyImmControlSpec;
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
}

export interface HematologyImmCaseSpec {
  id: HematologyImmCaseId;
  code: string;
  index: number;
  category: HematologyImmCategory;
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
  telemetryValues: readonly HematologyImmTelemetryMetric[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly HematologyImmOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly HematologyImmOptionSpec[];
  titration: HematologyImmTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly HematologyImmOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActiveHematologyImmRun {
  caseId: HematologyImmCaseId;
  step: HematologyImmStep;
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

export interface HematologyImmCaseResult {
  caseId: HematologyImmCaseId;
  score: number;
  stars: 1 | 2 | 3;
  diagnosticMistakes: number;
  titrationMistakes: number;
  interpretationAccuracyPercent: number;
  hemPrecisionPercent: number;
  finalPrimaryValue: number;
  finalPrimaryLabel: string;
  finalPrimaryUnit: string;
  finalSecondaryValue: number;
  finalSecondaryLabel: string;
  finalSecondaryUnit: string;
  elapsedSeconds: number;
}

export interface ClinicalHematologyImmState {
  view: HematologyImmView;
  activeCaseId: HematologyImmCaseId | null;
  activeRun: ActiveHematologyImmRun | null;
  lastResult: HematologyImmCaseResult | null;
  caseResults: Partial<Record<HematologyImmCaseId, HematologyImmCaseResult>>;
}

export interface ClinicalHematologyImmSummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageHemPrecision: number;
  rank: HematologyImmRank;
}

export interface HematologyImmTelemetrySimulation {
  primaryControlValue: number;
  secondaryControlValue: number;
  predictedPrimaryMetric: number;
  predictedSecondaryMetric: number;
  clinicalIndexText: string;
  primaryZone: HemPrimaryZone;
  secondaryZone: HemSecondaryZone;
  organUnstable: boolean;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  primaryPoints: readonly { h: number; value: number }[];
  secondaryPoints: readonly { h: number; value: number }[];
}

export const HEMATOLOGY_IMM_CASES: Record<
  HematologyImmCaseId,
  HematologyImmCaseSpec
> = {
  septic_dic_crisis: {
    id: 'septic_dic_crisis',
    code: 'HEM-01',
    index: 0,
    category: 'coagulopathy',
    primarySystem: 'circulatory',
    targetAnatomyId: 'fibrin_mesh',
    targetScale: 'micro',
    titleFa: 'انعقاد منتشر داخل‌عروقی سپتیک (DIC · فیبرینوژن ۷۸ و D-dimer 16.4)',
    titleEn: 'Septic Disseminated Intravascular Coagulation (DIC · Fibrinogen 78, D-dimer 16.4)',
    subtitleFa: 'کنترل کانون عفونت + جایگزینی کرایوپرسیپیتیت · پرهیز از TXA در DIC مصرفی',
    subtitleEn: 'Sepsis Source Control + Cryoprecipitate · Avoid Antifibrinolytics in Consumptive DIC',
    patientProfileFa:
      'بیمار ۶۷ ساله · اوروسپسیس گرم‌منفی · خون‌ریزی از محل کاتترها · PLT 26k · فیبرینوژن ۷۸',
    patientProfileEn:
      '67-year-old · Gram-Negative Urosepsis · Oozing IV Sites · PLT 26k · Fibrinogen 78',
    clinicalSummaryFa:
      'بیمار بستری با اوروسپسیس انسدادی دچار خون‌ریزی مداوم از محل رگ‌گیری‌ها، اکیموز گسترده و سیانوز نوک انگشتان شده است. پلاکت ۲۶ هزار، PT/INR برابر ۲٫۳، فیبرینوژن سرم ۷۸ mg/dL و D-dimer برابر ۱۶٫۴ mg/L است (امتیاز ISTH DIC = 7/8).',
    clinicalSummaryEn:
      'Patient with obstructive Gram-negative urosepsis develops diffuse oozing from venipuncture sites, ecchymoses, and acrocyanosis. Platelets are 26k/µL, INR 2.3, fibrinogen 78 mg/dL, and D-dimer 16.4 mg/L FEU (ISTH overt DIC score 7/8).',
    telemetryValues: [
      {
        id: 'fib',
        labelFa: 'فیبرینوژن سرم',
        labelEn: 'Fibrinogen',
        value: '78',
        unit: 'mg/dL',
        reference: '200–400',
        status: 'critical',
      },
      {
        id: 'ddimer',
        labelFa: 'دی‌دایمر (D-dimer)',
        labelEn: 'D-dimer',
        value: '16.4',
        unit: 'mg/L',
        reference: '< 0.5',
        status: 'critical',
      },
      {
        id: 'plt',
        labelFa: 'پلاکت (PLT)',
        labelEn: 'Platelets',
        value: '26k',
        unit: '/µL',
        reference: '150k–400k',
        status: 'critical',
      },
      {
        id: 'inr',
        labelFa: 'شاخص انعقادی (INR)',
        labelEn: 'PT / INR',
        value: '2.3',
        unit: 'ratio',
        reference: '0.9–1.2',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا در DIC مصرفی ناشی از سپسیس با خون‌ریزی، تجویز داروی ضدفبرینولیتیک (ترانگزامیک اسید / TXA) خطرناک است و پایه اصلی درمان چیست؟',
    interpretationPromptEn:
      'Why is empiric tranexamic acid (TXA) hazardous in septic consumptive DIC with bleeding, and what is the cornerstone of management?',
    interpretationOptions: [
      {
        id: 'txa_locks_microthrombi_treat_sepsis_trigger',
        isCorrect: true,
        labelFa:
          'در DIC سپتیک فیبرینولیز یک مکانیسم جبرانی برای باز نگه داشتن مویرگ‌هاست؛ TXA میکروترومبوزهای فیبرینی را قفل کرده و نکروز ارگان می‌دهد؛ درمان پایه کنترل فوری کانون سپسیس همراه با جایگزینی هدفمند فیبرینوژن است',
        labelEn:
          'Fibrinolysis helps preserve microvascular patency in septic DIC; blocking it with TXA locks in fibrin microthrombi and triggers organ ischemia—treating the underlying sepsis plus targeted fibrinogen replacement is essential',
        rationaleFa:
          'دقیق است! بدون مهار طوفان فاکتور بافتی و ترومبین ناشی از سپسیس، فرآورده‌های خونی به‌سرعت مصرف می‌شوند و مهار فیبرینولیز با TXA ایسکمی کلیوی و اندامی را تشدید می‌کند.',
        rationaleEn:
          'Exact! Without halting sepsis-driven tissue-factor thrombin generation, transfused factors are rapidly consumed and TXA worsens microvascular thrombosis.',
      },
      {
        id: 'txa_bolus_restores_fibrinogen_immediately',
        isCorrect: false,
        labelFa:
          'تزریق دوز بالای ترانگزامیک اسید (TXA) به‌تنهایی فیبرینوژن را بالا می‌برد و نیازی به درمان فوری کانون عفونت ندارد',
        labelEn:
          'High-dose IV TXA monotherapy restores fibrinogen immediately without urgent sepsis source control',
        rationaleFa:
          'TXA فقط در DIC هایپرفیبرینولیتیک ویژه (مانند لوسمی حاد پرومیلوسیتیک خون‌ریزی‌دهنده شدید یا تروما) جایگاه دارد و در DIC سپتیک باعث ترومبوز مرگبار مویرگی می‌شود.',
        rationaleEn:
          'Antifibrinolytics are generally contraindicated in septic DIC because they precipitate widespread microvascular thrombosis and multi-organ failure.',
      },
      {
        id: 'vitamin_k_reverses_overt_dic_in_1_hour',
        isCorrect: false,
        labelFa:
          'تزریق ویتامین K خوراکی ظرف یک ساعت تمام فاکتورهای مصرف‌شده در DIC را بازسازی می‌کند',
        labelEn:
          'Oral vitamin K reverses consumptive coagulopathy within one hour',
        rationaleFa:
          'علت افزایش INR در DIC مصرف سریع فاکتورهاست نه صرفاً کمبود ویتامین K، و اثر ویتامین K ساعت‌ها زمان می‌برد و فیبرینوژن را اصلاح نمی‌کند.',
        rationaleEn:
          'DIC is driven by acute intravascular factor consumption; vitamin K neither replaces fibrinogen nor reverses acute thrombin storm.',
      },
    ],
    strategyPromptFa:
      'کدام بسته درمانی فوری برای DIC آشکار سپتیک همراه با خون‌ریزی فعال و فیبرینوژن ۷۸ mg/dL انتخاب طلایی است؟',
    strategyPromptEn:
      'Select the definitive ICU resuscitation bundle for bleeding septic DIC with fibrinogen 78 mg/dL and platelets 26k/µL:',
    strategyOptions: [
      {
        id: 'antibiotics_source_control_cryo_plt',
        isCorrect: true,
        labelFa:
          'آنتی‌بیوتیک وسیع‌الطیف فوری و رفع انسداد ادراری (کنترل کانون سپسیس) + تزریق کرایوپرسیپیتیت (هدف فیبرینوژن > 150) + پلاکت در خون‌ریزی فعال',
        labelEn:
          'STAT broad-spectrum IV antibiotics & urgent urinary decompression (source control) + Cryoprecipitate (target fibrinogen > 150 mg/dL) + platelets for active bleeding',
        rationaleFa:
          'انتخاب طلایی! کنترل کانون سپسیس موتور تولید ترومبین را خاموش می‌کند و کرایوپرسیپیتیت فیبرینوژن را با حجم کم به محدوده هموستاز امن بازمی‌گرداند.',
        rationaleEn:
          'Gold standard! Source control extinguishes thrombin generation while cryoprecipitate efficiently restores fibrinogen above the 150 mg/dL hemostatic threshold.',
      },
      {
        id: 'high_dose_txa_plus_pcc_concentrate',
        isCorrect: false,
        labelFa:
          'تزریق هم‌زمان ترانگزامیک اسید (TXA) و کنسانتره کمپلکس پروترومبین (4F-PCC) بدون دکمپرسیون کانون عفونت',
        labelEn:
          'Give IV TXA plus 4-factor prothrombin complex concentrate (4F-PCC) without source control',
        rationaleFa:
          'تجویز 4F-PCC و TXA در DIC فعال مانند ریختن بنزین روی آتش ترومبوز است و خطر انفارکتوس ارگان‌ها و نکروز اندام را به‌شدت افزایش می‌دهد.',
        rationaleEn:
          '4F-PCC and TXA supply activated clotting drive and block fibrinolysis, precipitating catastrophic microvascular thrombosis in septic DIC.',
      },
      {
        id: 'hold_all_blood_products_and_start_warfarin',
        isCorrect: false,
        labelFa:
          'پرهیز کامل از فرآورده‌های خونی با وجود خون‌ریزی فعال و شروع وارفارین خوراکی',
        labelEn:
          'Withhold all hemostatic components despite active bleeding and start oral warfarin',
        rationaleFa:
          'در خون‌ریزی فعال با فیبرینوژن زیر ۱۰۰ و پلاکت زیر ۵۰ هزار، اصلاح هدفمند فیبرینوژن و پلاکت ضروری است و وارفارین پروتئین C را تخلیه و نکروز پوستی می‌دهد.',
        rationaleEn:
          'Active bleeding with fibrinogen < 100 mg/dL requires cryoprecipitate, and warfarin depletes protein C, worsening microvascular necrosis.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر جایگزینی کرایوپرسیپیتیت (فیبرینوژن) و بسته کنترل کانون سپسیس/آنتی‌بیوتیک',
      modeLabelEn:
        'Dual Titration: Cryoprecipitate Replacement & Sepsis Source-Control Bundle',
      primaryMetricLabelFa: 'فیبرینوژن ۱۲ ساعته',
      primaryMetricLabelEn: '12h Fibrinogen',
      primaryMetricShort: 'FIB',
      primaryMetricUnit: 'mg/dL',
      primaryMetricDecimals: 0,
      primaryAxisMin: 40,
      primaryAxisMax: 320,
      primaryAxisMid: 180,
      baselinePrimaryMetric: 78,
      secondaryMetricLabelFa: 'بار میکروترومبوز (D-dimer)',
      secondaryMetricLabelEn: '12h D-dimer Load',
      secondaryMetricShort: 'D-dim',
      secondaryMetricUnit: 'mg/L',
      secondaryMetricDecimals: 1,
      secondaryAxisMin: 0,
      secondaryAxisMax: 20,
      secondaryAxisMid: 10,
      baselineSecondaryMetric: 16.4,
      clinicalIndexLabelFa: 'شاخص DIC (ISTH)',
      clinicalIndexLabelEn: 'ISTH DIC Status',
      primaryControl: {
        labelFa: 'واحد کرایوپرسیپیتیت (Cryo)',
        labelEn: 'Cryoprecipitate Units',
        unit: 'units',
        min: 0,
        max: 20,
        step: 2,
        initial: 0,
        targetMin: 8,
        targetMax: 14,
        optimal: 10,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'بسته کنترل سپسیس و آنتی‌بیوتیک',
        labelEn: 'Sepsis Source Control & IV Abx',
        unit: '%',
        min: 0,
        max: 100,
        step: 10,
        initial: 20,
        targetMin: 70,
        targetMax: 100,
        optimal: 80,
        decimals: 0,
      },
      targetPrimaryMin: 155,
      targetPrimaryMax: 235,
      targetSecondaryMin: 3.0,
      targetSecondaryMax: 7.5,
      targetGoalFa:
        'رساندن فیبرینوژن به محدوده هموستاتیک ۱۵۵–۲۳۵ mg/dL و کاهش D-dimer به ۳٫۰–۷٫۵ mg/L از طریق کنترل کامل سپسیس بدون تزریق افراطی فاکتور',
      targetGoalEn:
        'Restore fibrinogen to 155–235 mg/dL and drive D-dimer down to 3.0–7.5 mg/L via full sepsis source control without excessive prothrombotic over-transfusion',
      lowPrimaryNoteFa:
        'هیپوفیبرینوژنمیای خون‌ریزی‌دهنده (FIB < 155 mg/dL): بدون کنترل کافی سپسیس یا کرایوپرسیپیتیت کافی، فیبرینوژن همچنان در طوفان ترومبین مصرف می‌شود.',
      lowPrimaryNoteEn:
        'Bleeding hypofibrinogenemia (FIB < 155 mg/dL): raise cryoprecipitate and ensure sepsis source control so thrombin stops consuming fibrinogen.',
      targetNoteFa:
        'مهار طلایی DIC سپتیک! کنترل کانون عفونت طوفان ترومبین را خاموش کرد، فیبرینوژن به سطح امن رسید و D-dimer رو به پاک‌سازی است.',
      targetNoteEn:
        'Optimal septic DIC stabilization! Source control halted thrombin consumption, fibrinogen reached safe hemostasis, and D-dimer is clearing.',
      highPrimaryNoteFa:
        'هشدار تزریق افراطی کرایو (FIB > 235 mg/dL)! اضافه کردن بیش‌ازحد سوبسترای فیبرین در بستر التهابی، رسوب میکروترومبوز و D-dimer را تشدید می‌کند.',
      highPrimaryNoteEn:
        'Excessive cryoprecipitate load (FIB > 235 mg/dL)! Excess fibrin substrate fuels microvascular thrombosis—dial back cryoprecipitate units.',
      lowSecondaryNoteFa:
        'کاهش شدید D-dimer همراه با پایداری هموستاز نشانگر مهار مصرف است؛ تراز کرایو را در محدوده هدف حفظ کنید.',
      lowSecondaryNoteEn:
        'D-dimer is well suppressed; maintain fibrinogen inside the safe hemostatic window.',
      highSecondaryNoteFa:
        'طوفان میکروترومبوز فعال (D-dimer > 7.5 mg/L)! تا زمانی که بسته کنترل کانون سپسیس به بالای ۷۰٪ نرسد (یا دوز کرایو بیش‌ازحد باشد)، مصرف انعقادی متوقف نمی‌شود.',
      highSecondaryNoteEn:
        'Active microvascular thrombosis (D-dimer > 7.5 mg/L)! Escalate sepsis source control above 70% and avoid cryoprecipitate overload.',
    },
    reassessmentPromptFa:
      'پس از کنترل خون‌ریزی فعال و شروع تخلیه کانون سپسیس، بهترین برنامه پایش آزمایشگاهی و ترومبوپروفیلاکسی چیست؟',
    reassessmentPromptEn:
      'After active bleeding subsides and sepsis source control is underway, which surveillance and prophylaxis plan is optimal?',
    reassessmentOptions: [
      {
        id: 'serial_dic_panel_and_vte_prophylaxis_when_safe',
        isCorrect: true,
        labelFa:
          'پایش سریالی پلاکت، فیبرینوژن، PT و D-dimer هر ۴ تا ۶ ساعت + شروع پروفیلاکسی هپارین/LMWH به‌محض توقف خون‌ریزی و رسیدن پلاکت به حد امن',
        labelEn:
          'Check serial platelets, fibrinogen, PT, and D-dimer every 4–6h + initiate pharmacologic VTE prophylaxis once active bleeding stops and platelets are safe',
        rationaleFa:
          'دقیق است! DIC یک فرآیند پویاست؛ پایش هر ۴–۶ ساعت روند بهبودی را می‌سنجد و پس از کنترل خون‌ریزی، پیشگیری از ترومبوز وریدی حیاتی است.',
        rationaleEn:
          'Correct! Serial 4–6h DIC panels track resolution of consumption, and VTE prophylaxis protects against post-septic thrombosis once hemostasis holds.',
      },
      {
        id: 'transfuse_platelets_daily_to_target_200k',
        isCorrect: false,
        labelFa:
          'تزریق روزانه پلاکت تا رسیدن شمارش پلاکت به بالای ۲۰۰ هزار حتی در غیاب خون‌ریزی',
        labelEn:
          'Transfuse platelets daily until count exceeds 200k/µL even without bleeding',
        rationaleFa:
          'تزریق پروفیلاکتیک پلاکت برای نرمال‌سازی عدد آزمایشگاهی در DIC غیرخون‌ریزی‌دهنده بی‌فایده و ترومبوژنیک است.',
        rationaleEn:
          'Chasing normal platelet counts in non-bleeding DIC wastes products and adds thrombotic/transfusion risk.',
      },
      {
        id: 'stop_antibiotics_after_24h_if_fibrinogen_rises',
        isCorrect: false,
        labelFa:
          'قطع آنتی‌بیوتیک پس از ۲۴ ساعت به‌محض آن‌که فیبرینوژن از ۱۵۰ عبور کرد',
        labelEn:
          'Stop IV antibiotics at 24 hours as soon as fibrinogen crosses 150 mg/dL',
        rationaleFa:
          'قطع زودهنگام آنتی‌بیوتیک باعث عود فوری باکتریمی و بازگشت شدیدتر DIC می‌شود.',
        rationaleEn:
          'Stopping antibiotics early leads to recurrent bacteremia and fulminant DIC relapse.',
      },
    ],
    pearlFa:
      'در DIC سپتیک اول «موتور عفونت» را خاموش کنید: آنتی‌بیوتیک + کنترل کانون سپسیس، سپس با کرایوپرسیپیتیت فیبرینوژن را بالای ۱۵۰ نگه دارید و از TXA در DIC مصرفی بپرهیزید.',
    pearlEn:
      'In septic DIC, extinguish the sepsis trigger first (antibiotics + source control), replace fibrinogen above 150 mg/dL with cryoprecipitate when bleeding, and avoid TXA.',
  },

  acquired_ttp_crisis: {
    id: 'acquired_ttp_crisis',
    code: 'HEM-02',
    index: 1,
    category: 'coagulopathy',
    primarySystem: 'circulatory',
    targetAnatomyId: 'platelet',
    targetScale: 'micro',
    titleFa: 'پورپورای ترومبوتیک ترومبوسیتوپنیک (TTP · پلاکت ۱۱ هزار و LDH 1480)',
    titleEn: 'Acquired Thrombotic Thrombocytopenic Purpura (TTP · PLT 11k, LDH 1480)',
    subtitleFa: 'تعویض پلاسمای اورژانسی (TPE) + استروئید · ممنوعیت مطلق تزریق پلاکت پروفیلاکتیک',
    subtitleEn: 'Emergent Plasma Exchange (TPE) + Steroids · Strictly Cancel Prophylactic Platelets',
    patientProfileFa:
      'بیمار ۳۸ ساله · گیجی نوسانی و تب · Hb 7.9 · پلاکت ۱۱ هزار · شیستوسیت +3 · PLASMIC 7/7',
    patientProfileEn:
      '38-year-old · Fluctuating Confusion & Fever · Hb 7.9 · PLT 11k · 3+ Schistocytes · PLASMIC 7/7',
    clinicalSummaryFa:
      'بیمار ۳۸ ساله با سردرد، گیجی نوسانی، پتشی پوستی و ادرار تیره به اورژانس مراجعه کرده است. اسمیر خون محیطی مملو از شیستوسیت (+3) است، پلاکت ۱۱ هزار، LDH سرم ۱۴۸۰ U/L، کومبس مستقیم منفی و کراتینین ۱٫۳ است (امتیاز PLASMIC = 7/7). پزشک کشیک پیش‌تر ۲ واحد پلاکت رزرو کرده است!',
    clinicalSummaryEn:
      '38-year-old presents with fluctuating confusion, petechiae, and dark urine. Peripheral smear shows 3+ schistocytes, platelets 11k/µL, LDH 1,480 U/L, negative DAT, and creatinine 1.3 mg/dL (PLASMIC score 7/7). An on-call order for 2 packs of prophylactic platelets is pending!',
    telemetryValues: [
      {
        id: 'plt',
        labelFa: 'پلاکت (PLT)',
        labelEn: 'Platelets',
        value: '11k',
        unit: '/µL',
        reference: '150k–400k',
        status: 'critical',
      },
      {
        id: 'ldh',
        labelFa: 'همولیز (LDH)',
        labelEn: 'Serum LDH',
        value: '1480',
        unit: 'U/L',
        reference: '140–250',
        status: 'critical',
      },
      {
        id: 'hb',
        labelFa: 'هموگلوبین (Hb)',
        labelEn: 'Hemoglobin',
        value: '7.9',
        unit: 'g/dL',
        reference: '12–16',
        status: 'caution',
      },
      {
        id: 'plasmic',
        labelFa: 'امتیاز PLASMIC',
        labelEn: 'PLASMIC Score',
        value: '7/7',
        unit: 'pts',
        reference: '≥ 6 High',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'با وجود پلاکت ۱۱ هزار در بیمار مشکوک به TTP (امتیاز PLASMIC 7/7)، چرا باید سفارش پلاکت پروفیلاکتیک فوراً لغو شود؟',
    interpretationPromptEn:
      'Despite a platelet count of 11k/µL in high-probability TTP (PLASMIC 7/7), why must the pending prophylactic platelet transfusion be canceled immediately?',
    interpretationOptions: [
      {
        id: 'platelets_fuel_vwf_microthrombi_stroke_mi',
        isCorrect: true,
        labelFa:
          'در TTP کمبود آنزیم ADAMTS13 باعث باقی‌ماندن مولتیمرهای غول‌پیکر vWF می‌شود؛ تزریق پلاکت مانند «بنزین روی آتش» بلافاصله به vWF چسبیده و سکته مغزی و انفارکتوس میوکارد ترومبوتیک ایجاد می‌کند',
        labelEn:
          'ADAMTS13 deficiency leaves ultra-large vWF multimers uncleaved; transfused platelets act as "fuel on the thrombotic fire," instantly clumping into cerebral and myocardial microthrombi',
        rationaleFa:
          'دقیق است! در TTP خطر مرگ ناشی از ترومبوز شریانی مغز و قلب بسیار بیشتر از خون‌ریزی است؛ پلاکت فقط در خون‌ریزی تهدیدکننده حیات (مثلاً خون‌ریزی داخل‌جمجمه‌ای) مجاز است.',
        rationaleEn:
          'Exact! Arterial microvascular thrombosis kills TTP patients—platelet transfusion is contraindicated unless life-threatening hemorrhage is present.',
      },
      {
        id: 'platelets_neutralize_adamts13_assay_tube',
        isCorrect: false,
        labelFa:
          'تزریق پلاکت صرفاً باعث خطای آزمایشگاهی در نمونه ADAMTS13 می‌شود ولی از نظر بالینی بی‌خطر است',
        labelEn:
          'Platelet transfusion only interferes with lab assay turnaround and is clinically benign',
        rationaleFa:
          'نادرست! تزریق پلاکت در TTP به افزایش چشمگیر مرگ‌ومیر، سکته مغزی و تشنج مرتبط است و یک منع مصرف بالینی جدی محسوب می‌شود.',
        rationaleEn:
          'False! Platelet transfusion in TTP is strongly associated with arterial thrombosis, stroke, MI, and sharply higher mortality.',
      },
      {
        id: 'wait_5_days_for_adamts13_result_before_tpe',
        isCorrect: false,
        labelFa:
          'باید ۵ روز منتظر جواب قطعی فعالیت ADAMTS13 ماند و تا آن زمان هر روز ۲ واحد پلاکت تزریق کرد',
        labelEn:
          'Wait 5 days for confirmatory ADAMTS13 results while giving daily platelet packs',
        rationaleFa:
          'TTP درمان‌نشده مرگ‌ومیر ۹۰٪ دارد! با امتیاز PLASMIC ≥ 6 باید بلافاصله (پس از ارسال نمونه) تعویض پلاسما را شروع کرد.',
        rationaleEn:
          'Untreated TTP carries ~90% mortality—draw the ADAMTS13 sample and start emergent TPE immediately without waiting for results.',
      },
    ],
    strategyPromptFa:
      'کدام پروتکل فوری بیشترین بقا را در بحران TTP اکتسابی (PLASMIC 7/7) تضمین می‌کند؟',
    strategyPromptEn:
      'Select the definitive life-saving bundle for acute acquired TTP (PLASMIC 7/7):',
    strategyOptions: [
      {
        id: 'cancel_platelets_stat_tpe_steroids_caplacizumab',
        isCorrect: true,
        labelFa:
          'لغو فوری تزریق پلاکت + ارسال نمونه ADAMTS13 پیش از درمان + شروع فوری تعویض پلاسما (TPE با حجم ۱ تا ۱٫۵ حجم پلاسما) + کورتیکواستروئید دوز بالا + کاپلاسیزوماب/ریتوکسیماب',
        labelEn:
          'Cancel platelets + draw pre-treatment ADAMTS13 + STAT Therapeutic Plasma Exchange (1.0–1.5 plasma volumes) + high-dose corticosteroids + Caplacizumab / Rituximab',
        rationaleFa:
          'انتخاب طلایی! TPE اتوآنتی‌بادی ضد ADAMTS13 را خارج و آنزیم سالم را جایگزین می‌کند، استروئید/ریتوکسیماب تولید آنتی‌بادی را مهار می‌کند و کاپلاسیزوماب اتصال پلاکت به vWF را فوراً مسدود می‌نماید.',
        rationaleEn:
          'Gold standard! TPE removes anti-ADAMTS13 autoantibodies and replenishes active enzyme while steroids/rituximab suppress production and caplacizumab blocks vWF-platelet adhesion.',
      },
      {
        id: 'ivig_only_and_transfuse_4_packs_platelets',
        isCorrect: false,
        labelFa:
          'تجویز IVIG به‌تنهایی (مانند ITP) به همراه تزریق ۴ واحد پلاکت برای رساندن پلاکت به بالای ۵۰ هزار',
        labelEn:
          'Give IVIG monotherapy (as for ITP) plus 4 packs of platelets to push platelets above 50k',
        rationaleFa:
          'اشتباه گرفتن TTP با ITP فاجعه‌بار است؛ وجود شیستوسیت، LDH بالای ۱۴۰۰ و علائم عصبی نشانه میکروآنژیوپاتی ترومبوتیک است و به TPE فوری نیاز دارد.',
        rationaleEn:
          'Mistaking TTP for ITP delays life-saving TPE and transfusing platelets precipitates catastrophic thrombosis.',
      },
      {
        id: 'therapeutic_heparin_without_plasma_exchange',
        isCorrect: false,
        labelFa:
          'شروع انفوزیون هپارین درمانی بدون تعویض پلاسما برای حل کردن لخته‌ها',
        labelEn:
          'Start therapeutic IV heparin infusion without plasma exchange',
        rationaleFa:
          'میکروترومبوزهای TTP غنی از vWF و پلاکت هستند (نه صرفاً فیبرین) و هپارین بدون TPE نه بیماری را متوقف می‌کند و نه آنزیم ADAMTS13 را بازمی‌گرداند.',
        rationaleEn:
          'TTP microthrombi are vWF/platelet-rich rather than fibrin-driven; heparin does not replace ADAMTS13 or clear inhibitors.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر حجم تعویض پلاسما (TPE) و توقف سفارش خطرناک پلاکت پروفیلاکتیک',
      modeLabelEn:
        'Dual Titration: Therapeutic Plasma Exchange (TPE) & Cancel Prophylactic Platelets',
      primaryMetricLabelFa: 'همولیز ۱۲ ساعته (LDH)',
      primaryMetricLabelEn: '12h Hemolysis (LDH)',
      primaryMetricShort: 'LDH',
      primaryMetricUnit: 'U/L',
      primaryMetricDecimals: 0,
      primaryAxisMin: 200,
      primaryAxisMax: 2200,
      primaryAxisMid: 1200,
      baselinePrimaryMetric: 1480,
      secondaryMetricLabelFa: 'بازگشت پلاکت (PLT)',
      secondaryMetricLabelEn: '12h Platelet Rebound',
      secondaryMetricShort: 'PLT',
      secondaryMetricUnit: 'k/µL',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 5,
      secondaryAxisMax: 100,
      secondaryAxisMid: 50,
      baselineSecondaryMetric: 11,
      clinicalIndexLabelFa: 'وضعیت ADAMTS13 / vWF',
      clinicalIndexLabelEn: 'ADAMTS13 / vWF Status',
      primaryControl: {
        labelFa: 'حجم تعویض پلاسما (TPE)',
        labelEn: 'Plasma Exchange Volume (TPE)',
        unit: 'PV',
        min: 0,
        max: 2.0,
        step: 0.2,
        initial: 0,
        targetMin: 1.0,
        targetMax: 1.4,
        optimal: 1.2,
        decimals: 1,
      },
      secondaryControl: {
        labelFa: 'پلاکت پروفیلاکتیک (سفارش در انتظار!)',
        labelEn: 'Prophylactic Platelets (Pending!)',
        unit: 'packs',
        min: 0,
        max: 4,
        step: 1,
        initial: 2,
        targetMin: 0,
        targetMax: 0,
        optimal: 0,
        decimals: 0,
      },
      targetPrimaryMin: 480,
      targetPrimaryMax: 880,
      targetSecondaryMin: 35,
      targetSecondaryMax: 72,
      targetGoalFa:
        'لغو کامل پلاکت پروفیلاکتیک (0 packs) و تنظیم تعویض پلاسما (1.0–1.4 PV) تا LDH به ۴۸۰–۸۸۰ U/L کاهش یابد و پلاکت بدون مصرف ترومبوتیک به ۳۵–۷۲ هزار بازگردد',
      targetGoalEn:
        'Cancel prophylactic platelets to 0 packs and titrate TPE to 1.0–1.4 plasma volumes so LDH drops into 480–880 U/L and platelets rebound safely to 35–72k/µL',
      lowPrimaryNoteFa:
        'حجم افراطی تعویض پلاسما (TPE > 1.6 PV): خطر مسمومیت سیترات، هیپوکلسمی شدید و ناپایداری همودینامیک افزایش یافته است؛ TPE را به ۱٫۰–۱٫۴ PV بازگردانید.',
      lowPrimaryNoteEn:
        'Excessive plasma exchange volume (TPE > 1.6 PV): heightened risk of citrate hypocalcemia and hypotension—return TPE to 1.0–1.4 PV.',
      targetNoteFa:
        'تثبیت طلایی TTP! پلاکت پروفیلاکتیک لغو شد، تعویض پلاسما آنزیم ADAMTS13 را احیا کرد، همولیز (LDH) افت نمود و پلاکت‌ها در حال بازگشت ایمن هستند.',
      targetNoteEn:
        'Optimal TTP stabilization! Prophylactic platelets canceled, TPE restored ADAMTS13 activity, LDH hemolysis is plunging, and platelets are rebounding.',
      highPrimaryNoteFa:
        'همولیز میکروآنژیوپاتیک فعال (LDH > 880 U/L)! اگر هنوز پلاکت پروفیلاکتیک روی صفر نیست، فوراً آن را لغو کنید و حجم TPE را به ۱٫۰–۱٫۴ PV برسانید.',
      highPrimaryNoteEn:
        'Active microangiopathic hemolysis (LDH > 880 U/L)! Cancel prophylactic platelets to 0 packs immediately and initiate 1.0–1.4 PV plasma exchange.',
      lowSecondaryNoteFa:
        'ترومبوسیتوپنی بحرانی پایدار (PLT < 35k)! تزریق پلاکت در TTP به صورت متناقض پلاکت‌ها را در لخته‌های vWF مصرف می‌کند؛ پلاکت را ۰ کنید و TPE را بالا ببرید.',
      lowSecondaryNoteEn:
        'Persistent critical thrombocytopenia (PLT < 35k)! Transfused platelets are paradoxically consumed in vWF thrombi—set platelets to 0 and raise TPE.',
      highSecondaryNoteFa:
        'پلاکت‌ها به خوبی بازگشته‌اند اما از حجم بیش‌ازحد TPE و مسمومیت سیترات پرهیز کنید.',
      highSecondaryNoteEn:
        'Platelets have rebounded, but avoid excessive TPE exchange volumes.',
    },
    reassessmentPromptFa:
      'چه زمانی می‌توان تعویض پلاسمای روزانه (TPE) را با ایمنی در بیمار TTP متوقف یا کاهش داد؟',
    reassessmentPromptEn:
      'When is it clinically safe to discontinue daily Therapeutic Plasma Exchange (TPE) in acquired TTP?',
    reassessmentOptions: [
      {
        id: 'sustained_plt_150k_for_2_days_and_ldh_normalizing',
        isCorrect: true,
        labelFa:
          'پس از رسیدن پایدار پلاکت به بالای ۱۵۰ هزار برای دست‌کم ۲ روز متوالی همراه با نرمال‌شدن LDH و بهبودی علائم عصبی (با ادامه استروئید/ریتوکسیماب)',
        labelEn:
          'After platelets remain > 150k/µL for at least 2 consecutive days with normalizing LDH and resolved neurologic deficits (while continuing immunosuppression)',
        rationaleFa:
          'دقیق است! قطع زودهنگام TPE پیش از ۲ روز پایداری پلاکت > ۱۵۰ هزار و بهبود LDH، خطر عود برق‌آسای TTP را به دنبال دارد.',
        rationaleEn:
          'Correct! Stopping TPE prematurely before 2 consecutive days of platelets > 150k and normalizing LDH risks abrupt TTP exacerbation.',
      },
      {
        id: 'stop_after_single_tpe_session_when_plt_35k',
        isCorrect: false,
        labelFa:
          'قطع فوری TPE پس از نخستین جلسه به‌محض آن‌که پلاکت از ۳۰ هزار عبور کرد',
        labelEn:
          'Stop TPE after a single session as soon as platelets cross 30k/µL',
        rationaleFa:
          'در این مرحله هنوز اتوآنتی‌بادی ضد ADAMTS13 بالاست و قطع TPE ظرف ۲۴ ساعت باعث سقوط مجدد پلاکت و سکته می‌شود.',
        rationaleEn:
          'Autoantibody levels remain high early on; stopping TPE at 30k triggers immediate relapse.',
      },
      {
        id: 'switch_to_daily_aspirin_and_platelet_packs',
        isCorrect: false,
        labelFa:
          'جایگزینی TPE با تزریق روزانه پلاکت و قطع استروئیدها پس از ۲۴ ساعت',
        labelEn:
          'Replace TPE with daily platelet packs and stop corticosteroids at 24 hours',
        rationaleFa:
          'قطع سرکوب ایمنی و تزریق پلاکت باعث شعله‌ورشدن شدید میکروترومبوز می‌شود.',
        rationaleEn:
          'Stopping immunosuppression and transfusing platelets rapidly reignites fatal thrombosis.',
      },
    ],
    pearlFa:
      'قانون طلایی TTP: در میکروآنژیوپاتی با PLASMIC ≥ 6، «هرگز منتظر جواب ADAMTS13 نمانید» و «هرگز پلاکت پروفیلاکتیک ندهید» — تعویض پلاسمای فوری (TPE) جان بیمار را نجات می‌دهد.',
    pearlEn:
      'Golden rule of TTP: with PLASMIC ≥ 6, never wait for ADAMTS13 turnaround and never give prophylactic platelets—STAT plasma exchange (TPE) saves the brain and heart.',
  },

  febrile_neutropenia_sepsis: {
    id: 'febrile_neutropenia_sepsis',
    code: 'HEM-03',
    index: 2,
    category: 'hematologic_oncology',
    primarySystem: 'immune',
    targetAnatomyId: 'neutrophil',
    targetScale: 'micro',
    titleFa: 'نوتروپنی تب‌دار پرخطر و شوک سپتیک (ANC 120 · تب ۳۹٫۴ و لاکتات ۴٫۴)',
    titleEn: 'High-Risk Febrile Neutropenia & Septic Shock (ANC 120 · 39.4°C, Lactate 4.4)',
    subtitleFa: 'ساعت طلایی آنتی‌بیوتیک ضدسودوموناس (< 60m) + احیای کریستالوئید متعادل',
    subtitleEn: 'Golden-Hour Antipseudomonal Beta-Lactam (< 60m) + Balanced Fluid Resuscitation',
    patientProfileFa:
      'بیمار ۵۲ ساله · روز ۱۰ پس از شیمی‌درمانی AML · ANC 120/µL · MAP 56 · لاکتات ۴٫۴',
    patientProfileEn:
      '52-year-old · Day +10 Post-AML Chemotherapy · ANC 120/µL · MAP 56 · Lactate 4.4',
    clinicalSummaryFa:
      'بیمار مبتلا به AML در روز دهم پس از شیمی‌درمانی القایی با تب ۳۹٫۴ درجه، لرز شدید، فشار خون ۸۰/۴۴ (MAP 56)، تاکی‌کاردی ۱۲۸، شمارش مطلق نوتروفیل (ANC) برابر ۱۲۰/µL و لاکتات ۴٫۴ mmol/L مراجعه کرده است. در معاینه هیچ چرک موضعی یا رال مشخص ریوی دیده نمی‌شود.',
    clinicalSummaryEn:
      'Patient on day +10 after AML induction chemotherapy presents with fever 39.4°C, rigors, BP 80/44 mmHg (MAP 56), HR 128 bpm, absolute neutrophil count (ANC) 120/µL, and lactate 4.4 mmol/L. Physical exam shows no purulent focus.',
    telemetryValues: [
      {
        id: 'anc',
        labelFa: 'نوتروفیل مطلق (ANC)',
        labelEn: 'Absolute Neutrophils',
        value: '120',
        unit: '/µL',
        reference: '1500–7500',
        status: 'critical',
      },
      {
        id: 'lac',
        labelFa: 'لاکتات شریانی',
        labelEn: 'Arterial Lactate',
        value: '4.4',
        unit: 'mmol/L',
        reference: '< 2.0',
        status: 'critical',
      },
      {
        id: 'map',
        labelFa: 'فشار متوسط (MAP)',
        labelEn: 'Arterial MAP',
        value: '56',
        unit: 'mmHg',
        reference: '65–85',
        status: 'critical',
      },
      {
        id: 'temp',
        labelFa: 'دمای مرکزی',
        labelEn: 'Core Temp',
        value: '39.4',
        unit: '°C',
        reference: '36.5–37.5',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا با وجود نبود چرک یا کانون واضح عفونت در معاینه، تب ۳۹٫۴ درجه در بیمار با ANC 120/µL یک اورژانس مطلق ۶۰ دقیقه‌ای محسوب می‌شود؟',
    interpretationPromptEn:
      'Why does a fever of 39.4°C with ANC 120/µL demand empiric IV antipseudomonal therapy within 60 minutes even when no purulent focus is visible?',
    interpretationOptions: [
      {
        id: 'absent_neutrophils_mask_pus_pseudomonas_fatal',
        isCorrect: true,
        labelFa:
          'در نبود نوتروفیل‌ها، بدن قادر به تشکیل چرک یا ارتشاح واضح نیست؛ بنابراین تب اغلب تنها نشانه باکتریمی برق‌آسای گرم‌منفی (به‌ویژه سودوموناس) است و هر ساعت تأخیر در آنتی‌بیوتیک، مرگ‌ومیر شوک سپتیک را جهشی بالا می‌برد',
        labelEn:
          'Without neutrophils, pus and classic inflammatory signs cannot form; fever is often the sole warning of fulminant Gram-negative (Pseudomonas) bacteremia where every hour of antibiotic delay sharply raises mortality',
        rationaleFa:
          'دقیق است! «ساعت طلایی نوتروپنی تب‌دار» ایجاب می‌کند ظرف کمتر از ۶۰ دقیقه (و در شوک سپتیک فوراً) پس از گرفتن کشت خون، آنتی‌بیوتیک وریدی ضدسودوموناس تزریق شود.',
        rationaleEn:
          'Exact! Absent neutrophil recruitment masks localized signs—rapid door-to-antipseudomonal antibiotic administration (< 60 min) is the #1 survival determinant.',
      },
      {
        id: 'delay_antibiotics_until_ct_chest_and_cultures',
        isCorrect: false,
        labelFa:
          'چون کانونی در معاینه دیده نمی‌شود باید ابتدا سی‌تی‌اسکن کامل انجام داد و تا آماده شدن نتیجه کشت خون از شروع آنتی‌بیوتیک خودداری کرد',
        labelEn:
          'Wait for full-body CT imaging and finalized blood culture sensitivities before starting antibiotics',
        rationaleFa:
          'تأخیر در آنتی‌بیوتیک برای تصویربرداری یا جواب کشت در نوتروپنی تب‌دار پرخطر باعث پیشرفت برق‌آسای شوک سپتیک و مرگ ظرف چند ساعت می‌شود.',
        rationaleEn:
          'Delaying empiric antipseudomonal coverage for imaging or culture results is fatal in high-risk neutropenic sepsis.',
      },
      {
        id: 'oral_ciprofloxacin_outpatient_is_sufficient',
        isCorrect: false,
        labelFa:
          'درمان سرپایی با سیپروفلوکساسین خوراکی و استامینوفن برای کاهش تب کافی است',
        labelEn:
          'Outpatient oral ciprofloxacin plus acetaminophen is adequate management',
        rationaleFa:
          'درمان سرپایی فقط در بیماران کم‌خطر (MASCC ≥ 21) و همودینامیک پایدار مجاز است، نه در شوک سپتیک با ANC 120 و لاکتات ۴٫۴.',
        rationaleEn:
          'Oral outpatient regimens are strictly reserved for low-risk stable patients—never for hypotensive neutropenic septic shock.',
      },
    ],
    strategyPromptFa:
      'کامل‌ترین بسته اقدام ساعت طلایی برای این بیمار نوتروپنی تب‌دار با شوک سپتیک (MAP 56) کدام است؟',
    strategyPromptEn:
      'Choose the definitive golden-hour ICU bundle for neutropenic septic shock (ANC 120, MAP 56):',
    strategyOptions: [
      {
        id: 'cultures_stat_cefepime_vanc_balanced_fluids',
        isCorrect: true,
        labelFa:
          '۲ ست کشت خون فوری (محیطی و کاتتر مرکزی) + تزریق فوری بتالاکتام ضدسودوموناس وریدی (سفپیم یا مروپنم) + ونکومایسین (به‌دلیل شوک/ناپایداری همودینامیک) + احیای متعادل کریستالوئید (۳۰ mL/kg) و آمادگی نوراپی‌نفرین',
        labelEn:
          '2 sets of blood cultures (peripheral + central line) + STAT IV antipseudomonal beta-lactam (Cefepime or Meropenem) + Vancomycin (indicated for septic shock) + balanced crystalloid (30 mL/kg) & norepinephrine readiness',
        rationaleFa:
          'انتخاب طلایی! پوشش سریع سودوموناس و MRSA در شوک سپتیک همراه با احیای هدفمند مایعات بدون غرق‌کردن ریه، پرفیوژن بافتی را نجات می‌دهد.',
        rationaleEn:
          'Gold standard! Rapid antipseudomonal + shock-indicated MRSA coverage paired with balanced 30 mL/kg resuscitation restores perfusion without pulmonary flooding.',
      },
      {
        id: 'ceftriaxone_monotherapy_and_gcsf_only',
        isCorrect: false,
        labelFa:
          'تجویز سفتریاکسون به‌تنهایی همراه با تزریق G-CSF (فیلگراستیم) برای بالا بردن فوری نوتروفیل در همان ساعت',
        labelEn:
          'Ceftriaxone monotherapy plus G-CSF (filgrastim) to normalize ANC within the hour',
        rationaleFa:
          'سفتریاکسون هیچ پوششی روی سودوموناس آئروژینوزا ندارد و G-CSF روزها زمان می‌برد تا نوتروفیل‌ها را بازسازی کند.',
        rationaleEn:
          'Ceftriaxone lacks Pseudomonas coverage, and G-CSF takes days—never replacing STAT antipseudomonal beta-lactams.',
      },
      {
        id: 'rectal_exam_and_6_liters_saline_before_abx',
        isCorrect: false,
        labelFa:
          'معاینه رکتال تهاجمی و تزریق ۶ لیتر نرمال سالین پیش از شروع آنتی‌بیوتیک',
        labelEn:
          'Perform digital rectal exam and infuse 6 L saline before starting antibiotics',
        rationaleFa:
          'معاینه رکتال در نوتروپنی شدید (خطر جابه‌جایی باکتری از مخاط آسیب‌دیده) ممنوع است و حجم‌دهی افراطی بدون آنتی‌بیوتیک، ادم ریوی و اسیدوز هیپرکلرمیک می‌دهد.',
        rationaleEn:
          'Digital rectal exams are avoided in severe neutropenia (mucosal translocation risk), and massive saline before antibiotics causes pulmonary edema.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر سرعت پوشش ضدسودوموناس (< 60 دقیقه) و حجم احیای کریستالوئید متعادل',
      modeLabelEn:
        'Dual Titration: Antipseudomonal Speed/Coverage & Balanced Crystalloid Resuscitation',
      primaryMetricLabelFa: 'لاکتات شریانی (۱۲ ساعت)',
      primaryMetricLabelEn: '12h Arterial Lactate',
      primaryMetricShort: 'LAC',
      primaryMetricUnit: 'mmol/L',
      primaryMetricDecimals: 1,
      primaryAxisMin: 0.5,
      primaryAxisMax: 6.5,
      primaryAxisMid: 3.5,
      baselinePrimaryMetric: 4.4,
      secondaryMetricLabelFa: 'فشار متوسط (MAP)',
      secondaryMetricLabelEn: '12h Arterial MAP',
      secondaryMetricShort: 'MAP',
      secondaryMetricUnit: 'mmHg',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 40,
      secondaryAxisMax: 105,
      secondaryAxisMid: 72,
      baselineSecondaryMetric: 56,
      clinicalIndexLabelFa: 'پایش سپسیس نوتروپنیک',
      clinicalIndexLabelEn: 'Neutropenic Sepsis Index',
      primaryControl: {
        labelFa: 'پوشش و سرعت آنتی‌بیوتیک ضدسودوموناس',
        labelEn: 'Antipseudomonal Speed & Coverage',
        unit: '%',
        min: 0,
        max: 100,
        step: 10,
        initial: 20,
        targetMin: 80,
        targetMax: 100,
        optimal: 90,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'احیای کریستالوئید متعادل',
        labelEn: 'Balanced Crystalloid Bolus',
        unit: 'mL/kg',
        min: 0,
        max: 60,
        step: 5,
        initial: 10,
        targetMin: 25,
        targetMax: 35,
        optimal: 30,
        decimals: 0,
      },
      targetPrimaryMin: 1.2,
      targetPrimaryMax: 2.2,
      targetSecondaryMin: 68,
      targetSecondaryMax: 84,
      targetGoalFa:
        'پاک‌سازی لاکتات به ۱٫۲–۲٫۲ mmol/L و تثبیت MAP در ۶۸–۸۴ mmHg با پوشش سریع ضدسودوموناس (≥ 80%) و احیای متعادل ۲۵–۳۵ mL/kg بدون ادم ریوی (≤ 40 mL/kg)',
      targetGoalEn:
        'Clear lactate into 1.2–2.2 mmol/L and stabilize MAP at 68–84 mmHg via rapid antipseudomonal coverage (≥ 80%) and balanced 25–35 mL/kg resuscitation without pulmonary edema',
      lowPrimaryNoteFa:
        'لاکتات بسیار پایین است؛ اما از بار اضافی مایعات پرهیز کرده و پرفیوژن پایدار را حفظ کنید.',
      lowPrimaryNoteEn:
        'Lactate is very low; maintain balanced fluid targets without overloading the lungs.',
      targetNoteFa:
        'احیای طلایی شوک سپتیک نوتروپنیک! پوشش سریع ضدسودوموناس و احیای متعادل ۳۰ mL/kg لاکتات را پاک‌سازی و MAP را در محدوده ایمن تثبیت کرد.',
      targetNoteEn:
        'Optimal neutropenic sepsis rescue! Rapid antipseudomonal coverage and balanced 30 mL/kg fluids cleared lactate and stabilized MAP safely.',
      highPrimaryNoteFa:
        'هیپرلاکتاتمی پایدار (LAC > 2.2 mmol/L)! یا پوشش ضدسودوموناس ناکافی/تأخیری است یا بار اضافی مایع (> 40 mL/kg) موجب احتقان ریوی و هیپوکسی شده است.',
      highPrimaryNoteEn:
        'Persistent hyperlactatemia (LAC > 2.2 mmol/L)! Ensure ≥ 80% antipseudomonal coverage and avoid fluid overload above 40 mL/kg.',
      lowSecondaryNoteFa:
        'هیپوتانسیون پایدار (MAP < 68 mmHg)! پوشش ضدسودوموناس را سریعاً به بالای ۸۰٪ برسانید و کریستالوئید متعادل ۲۵–۳۵ mL/kg تجویز کنید.',
      lowSecondaryNoteEn:
        'Persistent hypotension (MAP < 68 mmHg)! Escalate antipseudomonal therapy above 80% and administer balanced 25–35 mL/kg crystalloid.',
      highSecondaryNoteFa:
        'فشار خون بیش‌ازحد بالا رفته است؛ از مایع‌درمانی افراطی پرهیز کنید.',
      highSecondaryNoteEn:
        'MAP exceeds target; dial back excess resuscitation volume.',
    },
    reassessmentPromptFa:
      '۴۸ ساعت پس از تثبیت همودینامیک، اگر کشت‌های خون برای MRSA منفی باشند و کاتتر مرکزی سالم باشد، بهترین اقدام آنتی‌بیوتیکی چیست؟',
    reassessmentPromptEn:
      'At 48 hours, if hemodynamics are stable, blood cultures are negative for MRSA, and central lines show no infection, what is the best stewardship step?',
    reassessmentOptions: [
      {
        id: 'deescalate_vancomycin_continue_antipseudomonal',
        isCorrect: true,
        labelFa:
          'قطع ونکومایسین تجربی (برای حفاظت از کلیه و پیشگیری از مقاومت) و ادامه بتالاکتام ضدسودوموناس تا بهبودی بالینی و بازیابی ANC',
        labelEn:
          'De-escalate empiric Vancomycin (preventing nephrotoxicity and resistance) while continuing the antipseudomonal beta-lactam until afebrile and ANC recovers',
        rationaleFa:
          'دقیق است! ونکومایسین تجربی در صورت منفی‌بودن کشت گرم‌مثبت پس از ۴۸ تا ۷۲ ساعت باید قطع شود، در حالی که پوشش ضدسودوموناس تا رفع نوتروپنی ادامه می‌یابد.',
        rationaleEn:
          'Correct! Stopping unnecessary Vancomycin at 48–72h protects kidneys while maintaining antipseudomonal coverage during profound neutropenia.',
      },
      {
        id: 'stop_all_antibiotics_while_anc_150',
        isCorrect: false,
        labelFa:
          'قطع کامل تمام آنتی‌بیوتیک‌ها حتی با وجود باقی‌ماندن ANC در سطح ۱۵۰ و تب خفیف',
        labelEn:
          'Stop all antibiotics immediately even while ANC remains 150/µL with low-grade fever',
        rationaleFa:
          'قطع کامل پوشش ضدسودوموناس در نوتروپنی عمیق و تب‌دار خطر عود کشنده باکتریمی را به‌دنبال دارد.',
        rationaleEn:
          'Discontinuing antipseudomonal coverage during profound febrile neutropenia risks fatal septic relapse.',
      },
      {
        id: 'add_amphotericin_b_on_hour_6_routinely',
        isCorrect: false,
        labelFa:
          'افزودن روتین آمفوتریسین B در همان روز اول به جای تنظیم آنتی‌بیوتیک‌ها',
        labelEn:
          'Add empiric Amphotericin B routinely on day 1 regardless of fever duration',
        rationaleFa:
          'ضدقارچ تجربی معمولاً در تب مقاوم به آنتی‌بیوتیک بیش از ۴ تا ۷ روز در نوتروپنی پرخطر اضافه می‌شود، نه به‌صورت روتین در روز اول.',
        rationaleEn:
          'Empiric antifungal coverage is reserved for persistent fever after 4–7 days of broad-spectrum antibiotics, not routine day-1 use.',
      },
    ],
    pearlFa:
      'در نوتروپنی تب‌دار پرخطر (ANC < 500)، هرگز منتظر دیدن چرک یا جواب کشت نمانید: کشت خون فوری + بتالاکتام ضدسودوموناس ظرف < 60 دقیقه + احیای متعادل ۳۰ mL/kg کلید بقاست.',
    pearlEn:
      'In high-risk febrile neutropenia (ANC < 500), never wait for pus or cultures: draw blood cultures and deliver IV antipseudomonal beta-lactam within 60 minutes.',
  },

  tumor_lysis_syndrome: {
    id: 'tumor_lysis_syndrome',
    code: 'HEM-04',
    index: 3,
    category: 'hematologic_oncology',
    primarySystem: 'immune',
    targetAnatomyId: 'lymph_nodes',
    targetScale: 'meso',
    titleFa: 'سندرم لیز تومور حاد (TLS · اسیداوریک ۱۴٫۲، پتاسیم ۶٫۱ و فسفر ۷٫۸)',
    titleEn: 'Acute Tumor Lysis Syndrome (TLS · Uric Acid 14.2, K⁺ 6.1, PO₄ 7.8)',
    subtitleFa: 'هیدراتاسیون تهاجمی ایزوتونیک + راسبوریکاز فوری · پرهیز از قلیایی‌کردن ادرار',
    subtitleEn: 'Aggressive Isotonic Hydration + STAT Rasburicase · Avoid Urine Alkalinization',
    patientProfileFa:
      'بیمار ۲۹ ساله · لنفوم بورکیت (۲۴h پس از شیمی‌درمانی) · Uric 14.2 · K⁺ 6.1 · Ca²⁺ 6.6 · UOP 28 mL/h',
    patientProfileEn:
      '29-year-old · Burkitt Lymphoma (24h Post-Chemo) · Uric 14.2 · K⁺ 6.1 · Ca²⁺ 6.6 · UOP 28 mL/h',
    clinicalSummaryFa:
      'بیمار مبتلا به لنفوم بورکیت با بار توموری بالا ۲۴ ساعت پس از شروع شیمی‌درمانی دچار الیگوری (ادرار ۲۸ mL/h)، تهوع و کرامپ عضلانی شده است. اسیداوریک ۱۴٫۲ mg/dL، پتاسیم ۶٫۱ mEq/L، فسفر ۷٫۸ mg/dL، کلسیم ۶٫۶ mg/dL و کراتینین ۲٫۴ است. نتیجه غربالگری G6PD بیمار طبیعی گزارش شده است.',
    clinicalSummaryEn:
      'Patient with high-burden Burkitt lymphoma develops oliguria (UOP 28 mL/h), nausea, and cramps 24 hours after chemotherapy initiation. Labs show uric acid 14.2 mg/dL, K⁺ 6.1 mEq/L, phosphate 7.8 mg/dL, calcium 6.6 mg/dL, and creatinine 2.4 mg/dL. Baseline G6PD screen is normal.',
    telemetryValues: [
      {
        id: 'uric',
        labelFa: 'اسیداوریک سرم',
        labelEn: 'Uric Acid',
        value: '14.2',
        unit: 'mg/dL',
        reference: '3.5–7.2',
        status: 'critical',
      },
      {
        id: 'k',
        labelFa: 'پتاسیم (K⁺)',
        labelEn: 'Serum K⁺',
        value: '6.1',
        unit: 'mEq/L',
        reference: '3.5–5.0',
        status: 'critical',
      },
      {
        id: 'po4',
        labelFa: 'فسفر (PO₄)',
        labelEn: 'Phosphate',
        value: '7.8',
        unit: 'mg/dL',
        reference: '2.5–4.5',
        status: 'critical',
      },
      {
        id: 'uop',
        labelFa: 'برون‌ده ادراری',
        labelEn: 'Urine Output',
        value: '28',
        unit: 'mL/h',
        reference: '≥ 100 TLS goal',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا در TLS تثبیت‌شده با اسیداوریک ۱۴٫۲ و فسفر ۷٫۸، «راسبوریکاز» بر «آلوپورینول» برتری حیاتی دارد و چرا قلیایی‌کردن ادرار با بیکربنات سدیم توصیه نمی‌شود؟',
    interpretationPromptEn:
      'Why is Rasburicase decisively superior to Allopurinol in established TLS (uric acid 14.2, PO₄ 7.8), and why is sodium bicarbonate urine alkalinization avoided?',
    interpretationOptions: [
      {
        id: 'rasburicase_clears_existing_uric_bicarb_precipitates_capo4',
        isCorrect: true,
        labelFa:
          'آلوپورینول فقط مانع ساخت اسیداوریک جدید می‌شود، اما راسبوریکاز اسیداوریک موجود را فوراً به آلانتوئین محلول می‌شکند؛ از سوی دیگر قلیایی‌کردن ادرار در حضور هیپرفسفاتمی، رسوب کریستال کلسیم-فسفات را در توبول‌های کلیه تشدید می‌کند',
        labelEn:
          'Allopurinol only blocks new uric acid synthesis, whereas Rasburicase enzymatically degrades existing uric acid into soluble allantoin; meanwhile, alkaline urine precipitates calcium-phosphate crystals inside renal tubules',
        rationaleFa:
          'دقیق است! راسبوریکاز ظرف ۴ ساعت اسیداوریک را به‌شدت می‌شکند و پرهیز از بیکربنات از نفروپاتی کریستالی کلسیم-فسفات و تشدید هیپوکلسمی جلوگیری می‌کند.',
        rationaleEn:
          'Exact! Rasburicase clears preformed uric acid within hours, and avoiding urine alkalinization prevents tubular calcium-phosphate precipitation.',
      },
      {
        id: 'bicarbonate_dissolves_calcium_phosphate_stones',
        isCorrect: false,
        labelFa:
          'قلیایی‌کردن ادرار با بیکربنات سدیم کریستال‌های کلسیم-فسفات را حل کرده و جایگزین کامل راسبوریکاز است',
        labelEn:
          'Urine alkalinization dissolves calcium-phosphate crystals and replaces Rasburicase',
        rationaleFa:
          'برعکس! افزایش pH ادرار حلالیت کلسیم-فسفات را به‌شدت کاهش می‌دهد، رسوب لوله‌ای را بدتر می‌کند و حتی می‌تواند تتانی هیپوکلسمیک ایجاد نماید.',
        rationaleEn:
          'The opposite is true—alkaline urine lowers calcium-phosphate solubility, worsening renal tubular crystallization and symptomatic hypocalcemia.',
      },
      {
        id: 'allopurinol_dissolves_preformed_uric_crystals',
        isCorrect: false,
        labelFa:
          'آلوپورینول خوراکی کریستال‌های اسیداوریک از پیش تشکیل‌شده در کلیه را ظرف ۲ ساعت حل می‌کند',
        labelEn:
          'Oral Allopurinol rapidly dissolves pre-existing uric acid crystals within 2 hours',
        rationaleFa:
          'آلوپورینول مهارکننده گزانتین اکسیداز است و روی اسیداوریک از پیش تولیدشده اثری ندارد و حتی می‌تواند باعث تجمع گزانتین شود.',
        rationaleEn:
          'Allopurinol inhibits xanthine oxidase to prevent new synthesis; it cannot clear preformed uric acid.',
      },
    ],
    strategyPromptFa:
      'کدام پروتکل فوری بیشترین حفاظت کلیوی و قلبی را در این بحران TLS (با G6PD نرمال) ایجاد می‌کند؟',
    strategyPromptEn:
      'Select the definitive renal and cardiac protection bundle for acute TLS (normal G6PD, K⁺ 6.1, Ca²⁺ 6.6 asymptomatic):',
    strategyOptions: [
      {
        id: 'isotonic_hydration_stat_rasburicase_k_control_hold_ca',
        isCorrect: true,
        labelFa:
          'هیدراتاسیون تهاجمی وریدی بدون پتاسیم/کلسیم (هدف UOP ≥ 100 mL/h) + راسبوریکاز وریدی ۰٫۲ mg/kg + کنترل هیپرکالمی + پرهیز از تزریق کلسیم وریدی در هیپوکلسمی بدون علامت شدید',
        labelEn:
          'Aggressive K⁺/Ca²⁺-free isotonic IV hydration (goal UOP ≥ 100 mL/h) + IV Rasburicase 0.2 mg/kg + hyperkalemia management + withhold routine IV calcium unless tetany/arrhythmia occurs',
        rationaleFa:
          'انتخاب طلایی! شست‌وشوی توبولی با مایع ایزوتونیک و شکستن سریع اسیداوریک با راسبوریکاز انسداد کلیوی را باز می‌کند و خودداری از کلسیم اضافی مانع رسوب بافتی کلسیم-فسفات می‌شود.',
        rationaleEn:
          'Gold standard! High-flow hydration + Rasburicase clears tubular obstruction, and withholding asymptomatic IV calcium avoids metastatic calcium-phosphate precipitation.',
      },
      {
        id: 'bolus_iv_calcium_and_bicarbonate_drip',
        isCorrect: false,
        labelFa:
          'تزریق مکرر کلسیم گلوکونات برای نرمال‌کردن کلسیم ۶٫۶ + انفوزیون بیکربنات سدیم برای قلیایی‌کردن ادرار + آلوپورینول خوراکی',
        labelEn:
          'Give repeated IV calcium boluses to normalize Ca²⁺ 6.6 + IV sodium bicarbonate urine alkalinization + oral Allopurinol',
        rationaleFa:
          'تزریق کلسیم در هیپرفسفاتمی ۷٫۸ به همراه بیکربنات، باران کریستال کلسیم-فسفات در کلیه و قلب ایجاد کرده و نارسایی کلیوی را وخیم‌تر می‌کند.',
        rationaleEn:
          'Combining IV calcium with high phosphate (7.8) and bicarbonate triggers renal/cardiac calcium-phosphate precipitation.',
      },
      {
        id: 'restrict_fluids_and_give_spironolactone',
        isCorrect: false,
        labelFa:
          'محدودیت شدید مایعات برای کاهش حجم تومور همراه با دیورتیک نگهدارنده پتاسیم',
        labelEn:
          'Strict fluid restriction plus potassium-sparing diuretics',
        rationaleFa:
          'کم‌آبی رسوب کریستال‌های اسیداوریک و فسفات را تشدید می‌کند و دیورتیک نگهدارنده پتاسیم باعث ایست قلبی هیپرکالمیک می‌شود.',
        rationaleEn:
          'Dehydration accelerates crystal nephropathy and potassium-sparing diuretics worsen fatal hyperkalemia.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر نرخ هیدراتاسیون ایزوتونیک وریدی و دوز راسبوریکاز برای رفع انسداد کریستالی کلیه',
      modeLabelEn:
        'Dual Titration: Isotonic IV Hydration Rate & IV Rasburicase Dose',
      primaryMetricLabelFa: 'اسیداوریک ۱۲ ساعته',
      primaryMetricLabelEn: '12h Serum Uric Acid',
      primaryMetricShort: 'URIC',
      primaryMetricUnit: 'mg/dL',
      primaryMetricDecimals: 1,
      primaryAxisMin: 1.0,
      primaryAxisMax: 16.0,
      primaryAxisMid: 8.5,
      baselinePrimaryMetric: 14.2,
      secondaryMetricLabelFa: 'برون‌ده ادراری (UOP)',
      secondaryMetricLabelEn: '12h Urine Output',
      secondaryMetricShort: 'UOP',
      secondaryMetricUnit: 'mL/h',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 0,
      secondaryAxisMax: 220,
      secondaryAxisMid: 110,
      baselineSecondaryMetric: 28,
      clinicalIndexLabelFa: 'وضعیت توبولار کلیه',
      clinicalIndexLabelEn: 'Renal Tubular Index',
      primaryControl: {
        labelFa: 'نرخ هیدراتاسیون ایزوتونیک (بدون K⁺)',
        labelEn: 'K⁺-Free Isotonic IV Hydration',
        unit: 'mL/h',
        min: 0,
        max: 400,
        step: 25,
        initial: 50,
        targetMin: 175,
        targetMax: 275,
        optimal: 225,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'دوز راسبوریکاز وریدی',
        labelEn: 'IV Rasburicase Dose',
        unit: 'mg/kg',
        min: 0,
        max: 0.4,
        step: 0.05,
        initial: 0,
        targetMin: 0.15,
        targetMax: 0.25,
        optimal: 0.2,
        decimals: 2,
      },
      targetPrimaryMin: 3.0,
      targetPrimaryMax: 6.8,
      targetSecondaryMin: 100,
      targetSecondaryMax: 165,
      targetGoalFa:
        'کاهش اسیداوریک به ۳٫۰–۶٫۸ mg/dL با راسبوریکاز (۰٫۱۵–۰٫۲۵ mg/kg) و برقراری دیورز محافظ کلیه (UOP 100–165 mL/h) بدون بار حجمی افراطی (< 325 mL/h)',
      targetGoalEn:
        'Drive uric acid into 3.0–6.8 mg/dL via Rasburicase (0.15–0.25 mg/kg) and achieve protective diuresis (UOP 100–165 mL/h) without fluid overload (< 325 mL/h)',
      lowPrimaryNoteFa:
        'دوز افراطی راسبوریکاز (> 0.30 mg/kg): خطر مت‌هموگلوبینمی و همولیز اکسیداتیو بالا رفته است؛ دوز استاندارد ۰٫۲۰ mg/kg را حفظ کنید.',
      lowPrimaryNoteEn:
        'Excessive Rasburicase dose (> 0.30 mg/kg): heightened methemoglobinemia risk—stay near the standard 0.20 mg/kg dose.',
      targetNoteFa:
        'مهار طلایی سندرم لیز تومور! راسبوریکاز اسیداوریک را به آلانتوئین محلول شکست و هیدراتاسیون هدفمند دیورز محافظ کلیوی (UOP > 100) را برقرار کرد.',
      targetNoteEn:
        'Optimal TLS stabilization! Rasburicase cleared uric acid to soluble allantoin and isotonic hydration restored protective diuresis (> 100 mL/h).',
      highPrimaryNoteFa:
        'هیپراوریسمی شدید پایدار (URIC > 6.8 mg/dL)! بدون راسبوریکاز، کریستال‌های اسیداوریک توبول‌های کلیه را مسدود نگه داشته و مانع رسیدن ادرار به هدف می‌شوند.',
      highPrimaryNoteEn:
        'Persistent severe hyperuricemia (URIC > 6.8 mg/dL)! Administer IV Rasburicase (0.15–0.25 mg/kg) to clear obstructing uric acid crystals.',
      lowSecondaryNoteFa:
        'الیگوری و انسداد کریستالی (UOP < 100 mL/h)! هم نرخ هیدراتاسیون ایزوتونیک و هم دوز راسبوریکاز را برای باز کردن جریان توبولی تنظیم کنید.',
      lowSecondaryNoteEn:
        'Persistent oliguria (UOP < 100 mL/h)! Increase K⁺-free isotonic hydration and add Rasburicase to relieve crystal nephropathy.',
      highSecondaryNoteFa:
        'هشدار بار حجمی افراطی (UOP > 165 mL/h / مایع ≥ 325 mL/h)! خطر ادم ریوی در بیمار با AKI افزایش یافته است؛ نرخ سرم را به ۱۷۵–۲۷۵ mL/h برسانید.',
      highSecondaryNoteEn:
        'Volume overload hazard (UOP > 165 mL/h)! Reduce IV hydration into the 175–275 mL/h window to avoid pulmonary edema.',
    },
    reassessmentPromptFa:
      'کدام نکته حیاتی در پایش آزمایشگاهی و ایمنی بیمار پس از تزریق راسبوریکاز الزامی است؟',
    reassessmentPromptEn:
      'Which critical lab-handling and safety precaution is mandatory after administering IV Rasburicase?',
    reassessmentOptions: [
      {
        id: 'chilled_ice_sample_and_serial_tls_panel_q4h',
        isCorrect: true,
        labelFa:
          'ارسال نمونه اسیداوریک روی یخ (برای جلوگیری از تجزیه کاذب در لوله) + پایش K⁺، PO₄، Ca²⁺، کراتینین و ECG هر ۴ تا ۶ ساعت + توجه به ممنوعیت مطلق راسبوریکاز در کمبود G6PD',
        labelEn:
          'Send follow-up uric acid specimens on ice (to prevent ex-vivo degradation) + monitor K⁺, PO₄, Ca²⁺, Cr, and ECG q4–6h + remember G6PD deficiency is an absolute contraindication',
        rationaleFa:
          'دقیق است! راسبوریکاز در دمای اتاق داخل لوله آزمایش هم اسیداوریک را می‌شکند (افت کاذب!) و در بیماران G6PD-deficient همولیز شدید و مت‌هموگلوبینمی کشنده می‌دهد.',
        rationaleEn:
          'Correct! Chilling specimens stops ex-vivo Rasburicase activity, q4–6h panels catch rebound hyperkalemia, and G6PD deficiency prohibits Rasburicase.',
      },
      {
        id: 'room_temp_uric_acid_and_stop_telemetry',
        isCorrect: false,
        labelFa:
          'نگهداری نمونه اسیداوریک در دمای اتاق برای ۳ ساعت و قطع مانیتورینگ قلبی پس از اولین دوز راسبوریکاز',
        labelEn:
          'Leave uric acid blood tubes at room temperature for 3 hours and discontinue cardiac telemetry',
        rationaleFa:
          'در دمای اتاق نتیجه اسیداوریک به‌طور کاذب صفر نشان داده می‌شود و خطر آریتمی هیپرکالمیک همچنان تا تثبیت کامل الکترولیت‌ها پابرجاست.',
        rationaleEn:
          'Room-temperature handling causes falsely low uric acid readings, and hyperkalemic arrhythmia surveillance remains mandatory.',
      },
      {
        id: 'give_rasburicase_regardless_of_g6pd_status',
        isCorrect: false,
        labelFa:
          'تزریق راسبوریکاز در بیماران مبتلا به کمبود G6PD کاملاً بی‌خطر است و نیاز به بررسی ندارد',
        labelEn:
          'Rasburicase is completely safe in G6PD deficiency without screening',
        rationaleFa:
          'تبدیل اسیداوریک به آلانتوئین پراکسید هیدروژن (H₂O₂) تولید می‌کند که در کمبود G6PD باعث بحران همولیتیک و مت‌هموگلوبینمی مرگبار می‌شود.',
        rationaleEn:
          'Rasburicase generates hydrogen peroxide (H₂O₂), causing severe hemolysis and methemoglobinemia in G6PD-deficient patients.',
      },
    ],
    pearlFa:
      'در TLS تثبیت‌شده: هیدراتاسیون بدون پتاسیم (هدف UOP ≥ 100) + راسبوریکاز (پس از رد G6PD) + ارسال نمونه اسیداوریک روی یخ؛ و هرگز ادرار را در هیپرفسفاتمی قلیایی نکنید!',
    pearlEn:
      'In established TLS: K⁺-free hydration (UOP ≥ 100) + Rasburicase (after G6PD check) + chilled uric acid tubes; never alkalinize urine when phosphate is high!',
  },

  cytokine_release_syndrome: {
    id: 'cytokine_release_syndrome',
    code: 'HEM-05',
    index: 4,
    category: 'immune_crisis',
    primarySystem: 'immune',
    targetAnatomyId: 't_lymphocyte',
    targetScale: 'micro',
    titleFa: 'سندرم رهایش سیتوکین درجه ۳ (CRS پس از CAR-T · تب ۴۰٫۱ و MAP 54)',
    titleEn: 'Grade 3 Cytokine Release Syndrome (Post-CAR-T · Temp 40.1°C, MAP 54)',
    subtitleFa: 'مهار گیرنده IL-6 با توسیلیزوماب (8 mg/kg) + دگزامتازون و وازوپرسور',
    subtitleEn: 'IL-6R Blockade with Tocilizumab (8 mg/kg) + Dexamethasone & Vasopressor Support',
    patientProfileFa:
      'بیمار ۴۷ ساله · روز ۴ پس از درمان CAR-T · تب ۴۰٫۱°C · MAP 54 · فریتین ۹۸۰۰ · CRP 245',
    patientProfileEn:
      '47-year-old · Day +4 Post-CAR-T Infusion · Temp 40.1°C · MAP 54 · Ferritin 9,800 · CRP 245',
    clinicalSummaryFa:
      'بیمار ۴۷ ساله چهار روز پس از تزریق سلول‌های CAR-T برای لنفوم مقاوم، دچار تب مقاوم ۴۰٫۱ درجه، افت فشار مقاوم به مایعات (MAP 54 نیازمند نوراپی‌نفرین)، هیپوکسمی خفیف (نیازمند اکسیژن)، فریتین ۹۸۰۰ و CRP برابر ۲۴۵ شده است (سندرم رهایش سیتوکین ASTCT درجه ۳).',
    clinicalSummaryEn:
      '47-year-old on day +4 after CAR-T cell infusion for refractory lymphoma develops persistent fever 40.1°C, fluid-refractory hypotension (MAP 54 requiring norepinephrine), hypoxemia, ferritin 9,800 ng/mL, and CRP 245 mg/L (ASTCT Grade 3 CRS).',
    telemetryValues: [
      {
        id: 'temp',
        labelFa: 'دمای مرکزی',
        labelEn: 'Core Temp',
        value: '40.1',
        unit: '°C',
        reference: '36.5–37.5',
        status: 'critical',
      },
      {
        id: 'map',
        labelFa: 'فشار متوسط (MAP)',
        labelEn: 'Arterial MAP',
        value: '54',
        unit: 'mmHg',
        reference: '65–85',
        status: 'critical',
      },
      {
        id: 'ferritin',
        labelFa: 'فریتین سرم',
        labelEn: 'Serum Ferritin',
        value: '9800',
        unit: 'ng/mL',
        reference: '30–400',
        status: 'critical',
      },
      {
        id: 'crp',
        labelFa: 'التهاب (CRP)',
        labelEn: 'Serum CRP',
        value: '245',
        unit: 'mg/L',
        reference: '< 5',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'چرا در سندرم رهایش سیتوکین (CRS) ناشی از CAR-T، توسیلیزوماب (آنتاگونیست گیرنده IL-6) خط اول درمان اختصاصی است و نقش دگزامتازون در درجه ۳ چیست؟',
    interpretationPromptEn:
      'Why is Tocilizumab (anti-IL-6 receptor antagonist) first-line targeted therapy in CAR-T Cytokine Release Syndrome, and why is Dexamethasone added in Grade 3 CRS?',
    interpretationOptions: [
      {
        id: 'il6r_blockade_halts_capillary_leak_dex_for_grade3',
        isCorrect: true,
        labelFa:
          'اینترلوکین-۶ (IL-6) محور اصلی تب و نشت مویرگی وازوپلژیک در CRS است؛ توسیلیزوماب بدون نابود کردن سریع سلول‌های CAR-T طوفان IL-6 را مهار می‌کند و دگزامتازون در درجه ۳ شوک مقاوم و خطر سمیت عصبی (ICANS) را کنترل می‌نماید',
        labelEn:
          'IL-6 drives vasoplegic capillary leak and high fever in CRS; Tocilizumab rapidly interrupts IL-6R signaling while preserving CAR-T antitumor efficacy, and Dexamethasone controls Grade 3 refractory shock and ICANS risk',
        rationaleFa:
          'دقیق است! ترکیب توسیلیزوماب (۸ mg/kg) و دگزامتازون در CRS درجه ۳ هم همودینامیک را به‌سرعت نجات می‌دهد و هم از آسیب اندوتلیال مغزی پیشگیری می‌کند.',
        rationaleEn:
          'Exact! Pairing Tocilizumab (8 mg/kg) with Dexamethasone reverses Grade 3 vasoplegia while protecting end-organ and CNS perfusion.',
      },
      {
        id: 'antipyretics_and_fluids_alone_reverse_grade3_crs',
        isCorrect: false,
        labelFa:
          'در CRS درجه ۳ صرفاً استامینوفن و ۵ لیتر نرمال سالین کافی است و تا روز هفتم نیازی به داروی ضدسیتوکین نیست',
        labelEn:
          'Acetaminophen and 5 L normal saline alone are sufficient for Grade 3 CRS without anti-cytokine therapy',
        rationaleFa:
          'مایع‌درمانی مکرر در نشت مویرگی شدید CRS باعث ادم ریوی مرگبار می‌شود و بدون مهار گیرنده IL-6 شوک وازوپلژیک متوقف نمی‌گردد.',
        rationaleEn:
          'Excessive crystalloids worsen capillary-leak pulmonary edema, and Grade 3 CRS requires immediate IL-6R blockade and corticosteroids.',
      },
      {
        id: 'never_give_antibiotics_in_crs_because_fever_is_immune',
        isCorrect: false,
        labelFa:
          'چون بیمار تحت CAR-T است، تب قطعاً ایمنی بوده و نباید آنتی‌بیوتیک ضدسودوموناس شروع کرد',
        labelEn:
          'Because CRS explains the fever, empiric antipseudomonal antibiotics should be withheld',
        rationaleFa:
          'بیماران CAR-T هم‌زمان نوتروپنیک نیز هستند و از نظر بالینی CRS از شوک سپتیک غیرقابل تفکیک است؛ پوشش آنتی‌بیوتیکی تجربی هم‌زمان الزامی است.',
        rationaleEn:
          'CAR-T recipients are neutropenic and sepsis is clinically indistinguishable from CRS—always co-administer empiric antipseudomonal antibiotics.',
      },
    ],
    strategyPromptFa:
      'کامل‌ترین بسته مراقبت ویژه برای CRS درجه ۳ (تب ۴۰٫۱°C و شوک نیازمند وازوپرسور) کدام است؟',
    strategyPromptEn:
      'Select the definitive ICU management bundle for ASTCT Grade 3 CRS (Temp 40.1°C, vasopressor-dependent shock):',
    strategyOptions: [
      {
        id: 'stat_tocilizumab_8mgkg_dexamethasone_vasopressor_abx',
        isCorrect: true,
        labelFa:
          'تزریق فوری توسیلیزوماب وریدی (۸ mg/kg، حداکثر ۸۰۰ mg) + دگزامتازون وریدی ۱۰ mg + وازوپرسور/اکسیژن + آنتی‌بیوتیک تجربی ضدسودوموناس و پایش عصبی ICE برای ICANS',
        labelEn:
          'STAT IV Tocilizumab (8 mg/kg, max 800 mg) + IV Dexamethasone 10 mg + vasopressor/O₂ titration + empiric antipseudomonal antibiotics & serial ICE neuro checks for ICANS',
        rationaleFa:
          'انتخاب طلایی! مهار هم‌زمان محور IL-6 و التهاب سیستمیک با پوشش ایمنی در برابر سپسیس و غربالگری سمیت عصبی (ICE) استاندارد جهانی ASTCT است.',
        rationaleEn:
          'Gold standard! STAT Tocilizumab 8 mg/kg + Dexamethasone + vasopressors + empiric antibiotics + ICE neuro surveillance is the ASTCT Grade 3 standard.',
      },
      {
        id: 'tocilizumab_20mgkg_without_vasopressor_or_abx',
        isCorrect: false,
        labelFa:
          'تزریق دوز فوق‌سنگین ۲۰ mg/kg توسیلیزوماب بدون دگزامتازون، بدون وازوپرسور و بدون آنتی‌بیوتیک',
        labelEn:
          'Administer supratherapeutic 20 mg/kg Tocilizumab monotherapy without steroids, vasopressors, or antibiotics',
        rationaleFa:
          'دوز مجاز هر نوبت توسیلیزوماب حداکثر ۸ mg/kg (سقف ۸۰۰ mg) است و در شوک درجه ۳ بدون دگزامتازون و وازوپرسور پرفیوژن ارگان‌ها سقوط می‌کند.',
        rationaleEn:
          'Standard dosing is strictly capped at 8 mg/kg (max 800 mg/dose), and Grade 3 shock demands concurrent Dexamethasone, vasopressors, and sepsis coverage.',
      },
      {
        id: 'nsaid_ibuprofen_and_hold_steroids_completely',
        isCorrect: false,
        labelFa:
          'تجویز ایبوپروفن دوز بالا برای قطع تب و ممنوعیت کامل کورتیکواستروئید در شوک درجه ۳',
        labelEn:
          'High-dose NSAIDs for fever and strictly withhold corticosteroids in Grade 3 shock',
        rationaleFa:
          'NSAIDها در ترومبوسیتوپنی/نارسایی کلیه خطرناکند و در CRS درجه ۳ تأخیر در استروئید موجب نارسایی چندارگانی و مرگ می‌شود.',
        rationaleEn:
          'NSAIDs worsen renal/bleeding injury, and withholding corticosteroids in Grade 3 CRS precipitates fatal multi-organ collapse.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر دوز توسیلیزوماب (مهارگیرنده IL-6) و بسته دگزامتازون / وازوپرسور',
      modeLabelEn:
        'Dual Titration: IV Tocilizumab (Anti-IL-6R) & Dexamethasone / Vasopressor Bundle',
      primaryMetricLabelFa: 'دمای مرکزی (۱۲ ساعت)',
      primaryMetricLabelEn: '12h Core Temperature',
      primaryMetricShort: 'TEMP',
      primaryMetricUnit: '°C',
      primaryMetricDecimals: 1,
      primaryAxisMin: 35.5,
      primaryAxisMax: 41.5,
      primaryAxisMid: 38.5,
      baselinePrimaryMetric: 40.1,
      secondaryMetricLabelFa: 'فشار متوسط (MAP)',
      secondaryMetricLabelEn: '12h Arterial MAP',
      secondaryMetricShort: 'MAP',
      secondaryMetricUnit: 'mmHg',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 40,
      secondaryAxisMax: 105,
      secondaryAxisMid: 72,
      baselineSecondaryMetric: 54,
      clinicalIndexLabelFa: 'وضعیت طوفان IL-6',
      clinicalIndexLabelEn: 'IL-6 Cytokine Index',
      primaryControl: {
        labelFa: 'دوز توسیلیزوماب وریدی (سقف 8 mg/kg)',
        labelEn: 'IV Tocilizumab Dose (cap 8 mg/kg)',
        unit: 'mg/kg',
        min: 0,
        max: 12,
        step: 2,
        initial: 0,
        targetMin: 6,
        targetMax: 8,
        optimal: 8,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'بسته دگزامتازون و وازوپرسور',
        labelEn: 'Dexamethasone & Vasopressor Bundle',
        unit: '%',
        min: 0,
        max: 100,
        step: 10,
        initial: 10,
        targetMin: 70,
        targetMax: 90,
        optimal: 80,
        decimals: 0,
      },
      targetPrimaryMin: 36.6,
      targetPrimaryMax: 37.8,
      targetSecondaryMin: 68,
      targetSecondaryMax: 84,
      targetGoalFa:
        'فروکش تب به ۳۶٫۶–۳۷٫۸°C و تثبیت MAP در ۶۸–۸۴ mmHg با توسیلیزوماب استاندارد (۶–۸ mg/kg، بدون تجاوز از سقف ۸) و بسته دگزامتازون/وازوپرسور ۷۰–۹۰٪',
      targetGoalEn:
        'Defervesce temperature to 36.6–37.8°C and stabilize MAP at 68–84 mmHg with guideline Tocilizumab (6–8 mg/kg, never > 8) and 70–90% Dexamethasone/vasopressor support',
      lowPrimaryNoteFa:
        'دوز افراطی توسیلیزوماب (> 8 mg/kg)! از سقف استاندارد ۸ mg/kg در هر نوبت عبور کرده‌اید که خطر سمیت کبدی و سیتوپنی را افزایش می‌دهد.',
      lowPrimaryNoteEn:
        'Supratherapeutic Tocilizumab (> 8 mg/kg)! Cap each dose at 8 mg/kg to avoid hepatotoxicity and cytopenia.',
      targetNoteFa:
        'مهار طلایی طوفان سیتوکین! بلوک گیرنده IL-6 با توسیلیزوماب ۸ mg/kg همراه با دگزامتازون و وازوپرسور تب را فروکش و فشار شریانی را پایدار کرد.',
      targetNoteEn:
        'Optimal CRS stabilization! Tocilizumab 8 mg/kg plus Dexamethasone/vasopressors broke the IL-6 fever spike and restored stable arterial perfusion.',
      highPrimaryNoteFa:
        'تب مقاوم و طوفان IL-6 فعال (TEMP > 37.8°C)! بدون دوز کافی توسیلیزوماب (۶–۸ mg/kg)، نشت مویرگی و تب سیتوکینی متوقف نمی‌شود.',
      highPrimaryNoteEn:
        'Persistent cytokine fever (TEMP > 37.8°C)! Administer 6–8 mg/kg IV Tocilizumab alongside Dexamethasone to halt IL-6 signaling.',
      lowSecondaryNoteFa:
        'شوک وازوپلژیک پایدار (MAP < 68 mmHg)! هم بلوک IL-6R (توسیلیزوماب ۶–۸ mg/kg) و هم بسته دگزامتازون/وازوپرسور (۷۰–۹۰٪) برای بازگشت فشار لازم است.',
      lowSecondaryNoteEn:
        'Refractory vasoplegia (MAP < 68 mmHg)! Combine Tocilizumab (6–8 mg/kg) with 70–90% Dexamethasone/vasopressor support.',
      highSecondaryNoteFa:
        'فشار خون از محدوده هدف بالاتر رفته است؛ نرخ وازوپرسور را ملایم‌تر کنید.',
      highSecondaryNoteEn:
        'MAP exceeds target; gently wean vasopressor intensity.',
    },
    reassessmentPromptFa:
      '۱۲ ساعت بعد، تب و افت فشار فروکش کرده اما بیمار ناگهان دچار دیس‌گرافی (اختلال نوشتن) و کاهش امتیاز ICE به ۵/۱۰ بدون تب جدید می‌شود؛ اولویت اصلی چیست؟',
    reassessmentPromptEn:
      '12 hours later, fever and shock have resolved, but the patient abruptly develops dysgraphia with ICE score dropping to 5/10 without fever. What is the priority therapy?',
    reassessmentOptions: [
      {
        id: 'treat_icans_with_iv_dexamethasone_not_toci_alone',
        isCorrect: true,
        labelFa:
          'تشخیص سمیت عصبی ICANS و شروع فوری دگزامتازون وریدی (و پیشگیری تشنج با لوتیراستام)؛ زیرا توسیلیزوماب از سد خونی-مغزی عبور نمی‌کند و حتی می‌تواند IL-6 آزاد مغز را بالا ببرد',
        labelEn:
          'Recognize ICANS neurotoxicity and administer STAT IV Dexamethasone (plus seizure prophylaxis with Levetiracetam); Tocilizumab does not cross the blood-brain barrier and cannot treat isolated ICANS',
        rationaleFa:
          'دقیق است! توسیلیزوماب درمان CRS است اما در ICANS ایزوله (بدون CRS هم‌زمان) از سد خونی-مغزی نمی‌گذرد و کورتیکواستروئید (دگزامتازون) سنگ بنای نجات مغز است.',
        rationaleEn:
          'Correct! Tocilizumab cannot cross the BBB and may transiently raise serum IL-6—IV Dexamethasone (plus seizure prophylaxis) is the cornerstone for ICANS.',
      },
      {
        id: 'give_tocilizumab_alone_and_stop_steroids',
        isCorrect: false,
        labelFa:
          'تکرار توسیلیزوماب به‌تنهایی و قطع کامل دگزامتازون برای درمان اختلال نوشتن',
        labelEn:
          'Repeat Tocilizumab monotherapy and stop Dexamethasone for isolated dysgraphia',
        rationaleFa:
          'در ICANS ایزوله بدون CRS، توسیلیزوماب به‌تنهایی مؤثر نیست و قطع استروئید می‌تواند منجر به ادم مغزی کشنده و تشنج شود.',
        rationaleEn:
          'Tocilizumab alone fails in isolated ICANS, and stopping steroids risks cerebral edema and status epilepticus.',
      },
      {
        id: 'observe_only_until_coma_develops',
        isCorrect: false,
        labelFa:
          'پایش صرف بدون درمان دارویی تا زمانی که بیمار به کما (GCS < 8) برسد',
        labelEn:
          'Observe without medication unless the patient progresses to coma (GCS < 8)',
        rationaleFa:
          'ICANS می‌تواند ظرف چند ساعت از اختلال نوشتن (گرید ۲) به ادم مغزی برگشت‌ناپذیر (گرید ۴) پیشرفت کند؛ مداخله سریع با دگزامتازون حیاتی است.',
        rationaleEn:
          'ICANS can rapidly escalate from Grade 2 dysgraphia to fatal cerebral edema—early Dexamethasone halts progression.',
      },
    ],
    pearlFa:
      'قانون طلایی ایمونوتراپی CAR-T: «توسیلیزوماب ۸ mg/kg برای CRS (تب/شوک IL-6)» + «دگزامتازون برای CRS شدید و سمیت عصبی ICANS» + «آنتی‌بیوتیک هم‌زمان چون CRS از سپسیس قابل تفکیک نیست».',
    pearlEn:
      'Golden rule of CAR-T toxicity: Tocilizumab 8 mg/kg for IL-6 CRS, IV Dexamethasone for severe CRS & BBB-crossing ICANS neurotoxicity, and co-administer empiric antibiotics.',
  },
};

export const HEMATOLOGY_IMM_CASE_LIST: readonly HematologyImmCaseSpec[] =
  HEMATOLOGY_IMM_CASE_IDS.map((id) => HEMATOLOGY_IMM_CASES[id]);

export function getHematologyImmCaseSpec(
  caseId: HematologyImmCaseId,
): HematologyImmCaseSpec {
  return HEMATOLOGY_IMM_CASES[caseId];
}

export function createInitialClinicalHematologyImmState(): ClinicalHematologyImmState {
  return {
    view: 'hub',
    activeCaseId: null,
    activeRun: null,
    lastResult: null,
    caseResults: {},
  };
}

function roundTo(val: number, decimals: number): number {
  if (!Number.isFinite(val)) return 0;
  const factor = Math.pow(10, Math.max(0, decimals));
  return Math.round(val * factor) / factor;
}

function clampControlValue(
  spec: HematologyImmControlSpec,
  rawValue: number,
): number {
  const safe = Number.isFinite(rawValue) ? rawValue : spec.initial;
  const clamped = Math.min(spec.max, Math.max(spec.min, safe));
  const steps = Math.round((clamped - spec.min) / spec.step);
  const snapped = spec.min + steps * spec.step;
  return roundTo(Math.min(spec.max, Math.max(spec.min, snapped)), spec.decimals);
}

export function simulateHematologyImmTelemetry(
  spec: HematologyImmCaseSpec,
  rawPrimary: number,
  rawSecondary: number,
): HematologyImmTelemetrySimulation {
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
  let clinicalIndexText = 'Balanced';
  let extraHazard = false;

  if (spec.id === 'septic_dic_crisis') {
    // Primary control: Cryoprecipitate Units (0..20, opt 10)
    // Secondary control: Sepsis Source Control & IV Abx (0..100%, opt 80)
    const consumptionPenalty =
      secondaryControlValue < 60 ? (60 - secondaryControlValue) * 1.15 : 0;
    predictedPrimaryMetric = roundTo(
      Math.max(
        45,
        Math.min(
          315,
          78 +
            primaryControlValue * 9.5 +
            secondaryControlValue * 0.28 -
            consumptionPenalty,
        ),
      ),
      0,
    );
    // At opt (10, 80): 78 + 95 + 22.4 = 195 mg/dL (target 155-235)
    // At (10, 20) [uncontrolled sepsis]: 78 + 95 + 5.6 - 46 = 133 mg/dL (consumed!)

    const cryoOverloadFlare =
      primaryControlValue > 14 ? (primaryControlValue - 14) * 1.45 : 0;
    predictedSecondaryMetric = roundTo(
      Math.max(
        1.0,
        Math.min(
          19.5,
          16.4 - secondaryControlValue * 0.145 + cryoOverloadFlare,
        ),
      ),
      1,
    );
    // At opt (10, 80): 16.4 - 11.6 = 4.8 mg/L (target 3.0-7.5)
    // At (18, 80): 16.4 - 11.6 + 5.8 = 10.6 mg/L (microthrombotic flare!)

    const isthScore =
      secondaryControlValue >= 70 &&
      predictedPrimaryMetric >= 155 &&
      primaryControlValue <= 16
        ? 3
        : secondaryControlValue >= 50
          ? 5
          : 7;

    clinicalIndexText =
      primaryControlValue > 16
        ? 'THROMBOSIS RISK!'
        : secondaryControlValue < 60
          ? 'THROMBIN STORM!'
          : `ISTH ${isthScore}/8`;
    extraHazard = secondaryControlValue < 60 || primaryControlValue > 16;
  } else if (spec.id === 'acquired_ttp_crisis') {
    // Primary control: Plasma Exchange Volume (0..2.0 PV, opt 1.2)
    // Secondary control: Prophylactic Platelets (0..4 packs, initial 2, MUST CANCEL TO 0!)
    const fuelFireSurge = secondaryControlValue * 240;
    predictedPrimaryMetric = roundTo(
      Math.max(
        240,
        Math.min(2150, 1480 - primaryControlValue * 680 + fuelFireSurge),
      ),
      0,
    );
    // At opt (1.2, 0): 1480 - 816 = 664 U/L (target 480-880)
    // At (1.2, 2): 1480 - 816 + 480 = 1144 U/L (FUEL ON FIRE!)

    const pltTrapDrop = secondaryControlValue * 11;
    const citratePenalty =
      primaryControlValue > 1.6 ? (primaryControlValue - 1.6) * 28 : 0;
    predictedSecondaryMetric = roundTo(
      Math.max(
        6,
        Math.min(
          95,
          11 + primaryControlValue * 34 - pltTrapDrop - citratePenalty,
        ),
      ),
      0,
    );
    // At opt (1.2, 0): 11 + 40.8 = 52 k/uL (target 35-72)
    // At (1.2, 2): 11 + 40.8 - 22 = 30 k/uL (paradoxical consumption!)

    clinicalIndexText =
      secondaryControlValue > 0
        ? 'PLT FUEL-ON-FIRE!'
        : primaryControlValue > 1.6
          ? 'Citrate Toxicity!'
          : primaryControlValue >= 1.0
            ? 'ADAMTS13 Restored'
            : 'PLASMIC 7/7 High';
    extraHazard =
      secondaryControlValue > 0 ||
      primaryControlValue < 0.8 ||
      primaryControlValue > 1.6;
  } else if (spec.id === 'febrile_neutropenia_sepsis') {
    // Primary control: Antipseudomonal Speed & Coverage (0..100%, opt 90)
    // Secondary control: Balanced Crystalloid Bolus (0..60 mL/kg, opt 30)
    const overloadPenalty =
      secondaryControlValue > 40 ? (secondaryControlValue - 40) * 0.08 : 0;
    predictedPrimaryMetric = roundTo(
      Math.max(
        0.7,
        Math.min(
          6.2,
          4.4 -
            primaryControlValue * 0.023 -
            Math.min(35, secondaryControlValue) * 0.022 +
            overloadPenalty,
        ),
      ),
      1,
    );
    // At opt (90, 30): 4.4 - 2.07 - 0.66 = 1.7 mmol/L (target 1.2-2.2)

    const uncontrolledSepsisPenalty =
      primaryControlValue < 70 ? (70 - primaryControlValue) * 0.18 : 0;
    const mapOverloadDrop =
      secondaryControlValue > 40 ? (secondaryControlValue - 40) * 0.45 : 0;
    predictedSecondaryMetric = roundTo(
      Math.max(
        44,
        Math.min(
          102,
          56 +
            primaryControlValue * 0.14 +
            Math.min(35, secondaryControlValue) * 0.34 -
            mapOverloadDrop -
            uncontrolledSepsisPenalty,
        ),
      ),
      0,
    );
    // At opt (90, 30): 56 + 12.6 + 10.2 = 79 mmHg (target 68-84)

    clinicalIndexText =
      secondaryControlValue > 40
        ? 'PULM EDEMA!'
        : primaryControlValue >= 80
          ? 'Pseudomonas Covered'
          : 'Bacteremia Unchecked';
    extraHazard =
      primaryControlValue < 70 ||
      secondaryControlValue > 40 ||
      secondaryControlValue < 20;
  } else if (spec.id === 'tumor_lysis_syndrome') {
    // Primary control: K+-Free Isotonic IV Hydration (0..400 mL/h, opt 225)
    // Secondary control: IV Rasburicase Dose (0..0.40 mg/kg, opt 0.20)
    predictedPrimaryMetric = roundTo(
      Math.max(
        1.2,
        Math.min(
          15.8,
          14.2 - secondaryControlValue * 42 - primaryControlValue * 0.0055,
        ),
      ),
      1,
    );
    // At opt (225, 0.20): 14.2 - 8.4 - 1.24 = 4.6 mg/dL (target 3.0-6.8)

    const crystalPenalty =
      predictedPrimaryMetric > 8.5 ? (predictedPrimaryMetric - 8.5) * 9.5 : 0;
    predictedSecondaryMetric = roundTo(
      Math.max(
        12,
        Math.min(215, 28 + primaryControlValue * 0.48 - crystalPenalty),
      ),
      0,
    );
    // At opt (225, 0.20): 28 + 108 = 136 mL/h (target 100-165)
    // At (225, 0.00): 28 + 108 - 42.75 = 93 mL/h (crystal obstruction!)

    clinicalIndexText =
      secondaryControlValue > 0.3
        ? 'MetHb Risk!'
        : primaryControlValue >= 325
          ? 'FLUID OVERLOAD!'
          : predictedPrimaryMetric <= 6.8
            ? 'Allantoin Cleared'
            : 'Crystal Nephropathy';
    extraHazard =
      primaryControlValue >= 325 ||
      secondaryControlValue > 0.3 ||
      secondaryControlValue < 0.1;
  } else {
    // cytokine_release_syndrome
    // Primary control: IV Tocilizumab Dose (0..12 mg/kg, opt 8, cap 8)
    // Secondary control: Dexamethasone & Vasopressor Bundle (0..100%, opt 80)
    predictedPrimaryMetric = roundTo(
      Math.max(
        35.8,
        Math.min(
          41.2,
          40.1 -
            Math.min(10, primaryControlValue) * 0.28 -
            secondaryControlValue * 0.0085,
        ),
      ),
      1,
    );
    // At opt (8, 80): 40.1 - 2.24 - 0.68 = 37.2 °C (target 36.6-37.8)

    const il6StormPenalty =
      primaryControlValue < 6 ? (6 - primaryControlValue) * 2.2 : 0;
    predictedSecondaryMetric = roundTo(
      Math.max(
        42,
        Math.min(
          102,
          54 +
            Math.min(10, primaryControlValue) * 1.45 +
            secondaryControlValue * 0.145 -
            il6StormPenalty,
        ),
      ),
      0,
    );
    // At opt (8, 80): 54 + 11.6 + 11.6 = 77 mmHg (target 68-84)

    clinicalIndexText =
      primaryControlValue > 8
        ? 'DOSE >8 mg/kg!'
        : primaryControlValue >= 6 && secondaryControlValue >= 70
          ? 'IL-6R Blocked'
          : 'Cytokine Storm!';
    extraHazard =
      primaryControlValue < 6 ||
      primaryControlValue > 8 ||
      secondaryControlValue < 60;
  }

  let primaryZone: HemPrimaryZone = 'target';
  if (predictedPrimaryMetric < spec.titration.targetPrimaryMin) {
    primaryZone = 'low_hazard';
  } else if (predictedPrimaryMetric > spec.titration.targetPrimaryMax) {
    primaryZone = 'high_hazard';
  }

  let secondaryZone: HemSecondaryZone = 'target';
  if (predictedSecondaryMetric < spec.titration.targetSecondaryMin) {
    secondaryZone = 'low_hazard';
  } else if (predictedSecondaryMetric > spec.titration.targetSecondaryMax) {
    secondaryZone = 'high_hazard';
  }

  const isWithinSafeWindow =
    primaryZone === 'target' && secondaryZone === 'target' && !extraHazard;
  const organUnstable = !isWithinSafeWindow;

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

  // Deterministic 12-hour dual-channel telemetry curves (25 samples: 0h..12h)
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
    organUnstable,
    isWithinSafeWindow,
    precisionPercent,
    primaryPoints,
    secondaryPoints,
  };
}

export function openHematologyImmCase(
  state: ClinicalHematologyImmState,
  caseId: HematologyImmCaseId,
): ClinicalHematologyImmState {
  const spec = getHematologyImmCaseSpec(caseId);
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

export function submitHematologyImmInterpretation(
  state: ClinicalHematologyImmState,
  optionId: string,
): ClinicalHematologyImmState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getHematologyImmCaseSpec(run.caseId);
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

export function submitHematologyImmStrategy(
  state: ClinicalHematologyImmState,
  optionId: string,
): ClinicalHematologyImmState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getHematologyImmCaseSpec(run.caseId);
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

export function setHematologyImmPrimary(
  state: ClinicalHematologyImmState,
  rawValue: number,
): ClinicalHematologyImmState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getHematologyImmCaseSpec(run.caseId);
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

export function setHematologyImmSecondary(
  state: ClinicalHematologyImmState,
  rawValue: number,
): ClinicalHematologyImmState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getHematologyImmCaseSpec(run.caseId);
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

export function selectHematologyImmReassessment(
  state: ClinicalHematologyImmState,
  optionId: string,
): ClinicalHematologyImmState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getHematologyImmCaseSpec(run.caseId);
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

export function submitHematologyImmStabilization(
  state: ClinicalHematologyImmState,
): ClinicalHematologyImmState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }

  const spec = getHematologyImmCaseSpec(run.caseId);
  const sim = simulateHematologyImmTelemetry(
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
          'هر دو کانال هماتولوژی و ایمنی در محدوده ایمن تثبیت شدند! پیش از ثبت نهایی، پروتکل پیگیری بالینی را نیز انتخاب کنید.',
        feedbackEn:
          'Both hematology and immunology telemetry channels are inside the safe window! Select the follow-up clinical surveillance protocol before confirming.',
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
  const hemPrecisionPercent = Math.max(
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
    Math.round(hemPrecisionPercent * 1.4) +
    timeBonus -
    totalMistakes * 65;
  const score = Math.max(250, Math.min(1000, rawScore));

  let stars: 1 | 2 | 3 = 1;
  if (totalMistakes === 0 && hemPrecisionPercent >= 85) {
    stars = 3;
  } else if (totalMistakes <= 2 && interpretationAccuracyPercent >= 70) {
    stars = 2;
  }

  const result: HematologyImmCaseResult = {
    caseId: run.caseId,
    score,
    stars,
    diagnosticMistakes: run.diagnosticMistakes,
    titrationMistakes: run.titrationMistakes,
    interpretationAccuracyPercent,
    hemPrecisionPercent,
    finalPrimaryValue: sim.predictedPrimaryMetric,
    finalPrimaryLabel: spec.titration.primaryMetricShort,
    finalPrimaryUnit: spec.titration.primaryMetricUnit,
    finalSecondaryValue: sim.predictedSecondaryMetric,
    finalSecondaryLabel: spec.titration.secondaryMetricShort,
    finalSecondaryUnit: spec.titration.secondaryMetricUnit,
    elapsedSeconds: run.elapsedSeconds,
  };

  const prevBest = state.caseResults[run.caseId];
  const mergedBest: HematologyImmCaseResult =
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

export function tickHematologyImmCase(
  state: ClinicalHematologyImmState,
  deltaSeconds: number,
): ClinicalHematologyImmState {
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

export function returnToHematologyImmHub(
  state: ClinicalHematologyImmState,
): ClinicalHematologyImmState {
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

export function openHematologyImmCompleteView(
  state: ClinicalHematologyImmState,
): ClinicalHematologyImmState {
  const summary = computeClinicalHematologyImmSummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalHematologyImmSummary(
  state: ClinicalHematologyImmState,
): ClinicalHematologyImmSummary {
  const totalCases = HEMATOLOGY_IMM_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let hemPrecSum = 0;

  for (const id of HEMATOLOGY_IMM_CASE_IDS) {
    const res = state.caseResults[id];
    if (res) {
      completedCount += 1;
      totalStars += res.stars;
      totalScore += res.score;
      interpAccSum += res.interpretationAccuracyPercent;
      hemPrecSum += res.hemPrecisionPercent;
    }
  }

  const averageInterpretationAccuracy =
    completedCount > 0 ? Math.round(interpAccSum / completedCount) : 0;
  const averageHemPrecision =
    completedCount > 0 ? Math.round(hemPrecSum / completedCount) : 0;
  const isComplete = completedCount === totalCases;

  let rank: HematologyImmRank = 'hematology_intern';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'chief_hematologist';
  } else if (isComplete && totalStars >= 11) {
    rank = 'hematology_specialist';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'immunology_fellow';
  }

  return {
    completedCount,
    totalCases,
    isComplete,
    totalStars,
    maxStars,
    totalScore,
    averageInterpretationAccuracy,
    averageHemPrecision,
    rank,
  };
}
