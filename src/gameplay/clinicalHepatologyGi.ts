import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const HEPATOLOGY_GI_CASE_IDS = [
  'variceal_gi_bleed',
  'hepatic_encephalopathy',
  'acetaminophen_alf',
  'severe_acute_pancreatitis',
  'acute_ascending_cholangitis',
] as const;

export type HepatologyGiCaseId = (typeof HEPATOLOGY_GI_CASE_IDS)[number];

export type HepatologyGiCategory =
  | 'gi_hemorrhage'
  | 'hepatic_failure'
  | 'pancreatobiliary';

export type HepatologyGiFilterCategory = 'all' | HepatologyGiCategory;

export type HepatologyGiView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type HepatologyGiStep = 'interpretation' | 'strategy' | 'stabilization';

export type GiPrimaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type GiSecondaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type HepatologyGiRank =
  | 'gi_intern'
  | 'hepatology_fellow'
  | 'gi_specialist'
  | 'chief_gastroenterologist';

export interface HepatologyGiTelemetryMetric {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface HepatologyGiOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface HepatologyGiControlSpec {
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

export interface HepatologyGiTitrationSpec {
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
  primaryControl: HepatologyGiControlSpec;
  secondaryControl: HepatologyGiControlSpec;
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

export interface HepatologyGiCaseSpec {
  id: HepatologyGiCaseId;
  code: string;
  index: number;
  category: HepatologyGiCategory;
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
  telemetryValues: readonly HepatologyGiTelemetryMetric[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly HepatologyGiOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly HepatologyGiOptionSpec[];
  titration: HepatologyGiTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly HepatologyGiOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActiveHepatologyGiRun {
  caseId: HepatologyGiCaseId;
  step: HepatologyGiStep;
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

export interface HepatologyGiCaseResult {
  caseId: HepatologyGiCaseId;
  score: number;
  stars: 1 | 2 | 3;
  diagnosticMistakes: number;
  titrationMistakes: number;
  interpretationAccuracyPercent: number;
  giPrecisionPercent: number;
  finalPrimaryValue: number;
  finalPrimaryLabel: string;
  finalPrimaryUnit: string;
  finalSecondaryValue: number;
  finalSecondaryLabel: string;
  finalSecondaryUnit: string;
  elapsedSeconds: number;
}

export interface ClinicalHepatologyGiState {
  view: HepatologyGiView;
  activeCaseId: HepatologyGiCaseId | null;
  activeRun: ActiveHepatologyGiRun | null;
  lastResult: HepatologyGiCaseResult | null;
  caseResults: Partial<Record<HepatologyGiCaseId, HepatologyGiCaseResult>>;
}

export interface ClinicalHepatologyGiSummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageGiPrecision: number;
  rank: HepatologyGiRank;
}

export interface HepatologyGiTelemetrySimulation {
  primaryControlValue: number;
  secondaryControlValue: number;
  predictedPrimaryMetric: number;
  predictedSecondaryMetric: number;
  clinicalIndexText: string;
  primaryZone: GiPrimaryZone;
  secondaryZone: GiSecondaryZone;
  organUnstable: boolean;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  primaryPoints: readonly { h: number; value: number }[];
  secondaryPoints: readonly { h: number; value: number }[];
}

export const HEPATOLOGY_GI_CASES: Record<
  HepatologyGiCaseId,
  HepatologyGiCaseSpec
> = {
  variceal_gi_bleed: {
    id: 'variceal_gi_bleed',
    code: 'GI-01',
    index: 0,
    category: 'gi_hemorrhage',
    primarySystem: 'digestive',
    targetAnatomyId: 'esophagus',
    targetScale: 'meso',
    titleFa: 'خونریزی حاد واریس مری (پرفشاری پورت · Hb 6.8 و HVPG 21)',
    titleEn: 'Acute Esophageal Variceal Hemorrhage (Portal HTN · Hb 6.8, HVPG 21)',
    subtitleFa: 'ترانسفیوژن محدودکننده + اوکتروتاید وازواکتیو + سفتریاکسون',
    subtitleEn: 'Restrictive Transfusion · Octreotide Vasoconstriction + Ceftriaxone',
    patientProfileFa:
      'بیمار ۵۶ ساله · سیروز جبران‌نشده · هماتمز حجیم · Hb 6.8 · MAP 56',
    patientProfileEn:
      '56-year-old · Decompensated Cirrhosis · Hematemesis · Hb 6.8 · MAP 56',
    clinicalSummaryFa:
      'بیمار مبتلا به سیروز کبدی و آسیت با استفراغ خونی روشن حجیم (هماتمز)، تاکی‌کاردی ۱۲۲، فشار خون ۸۲/۴۴ و هموگلوبین ۶٫۸ g/dL به اورژانس آورده شده است. گرادیان فشار ورید پورت (HVPG) برابر ۲۱ mmHg برآورد می‌شود و تیم آندوسکوپی در حال آماده‌سازی برای بستن واریس (EVL) است.',
    clinicalSummaryEn:
      'Patient with cirrhosis and ascites presents with brisk hematemesis, tachycardia 122 bpm, BP 82/44 mmHg, and hemoglobin 6.8 g/dL. Estimated hepatic venous pressure gradient (HVPG) is 21 mmHg while urgent endoscopy (EVL) is being mobilized.',
    telemetryValues: [
      {
        id: 'hb',
        labelFa: 'هموگلوبین (Hb)',
        labelEn: 'Hemoglobin',
        value: '6.8',
        unit: 'g/dL',
        reference: '7–9 target',
        status: 'critical',
      },
      {
        id: 'hvpg',
        labelFa: 'فشار پورت (HVPG)',
        labelEn: 'Portal HVPG',
        value: '21',
        unit: 'mmHg',
        reference: '< 12 safe',
        status: 'critical',
      },
      {
        id: 'map',
        labelFa: 'فشار متوسط (MAP)',
        labelEn: 'Arterial MAP',
        value: '56',
        unit: 'mmHg',
        reference: '65–80',
        status: 'caution',
      },
      {
        id: 'plt',
        labelFa: 'پلاکت (PLT)',
        labelEn: 'Platelets',
        value: '68k',
        unit: '/µL',
        reference: '150k–400k',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا در خونریزی حاد واریس مری باید استراتژی تزریق خون محدودکننده (هدف Hb 7 تا 8.5) به‌کار برد و از تزریق خون افراطی (Hb > 9.5) پرهیز کرد؟',
    interpretationPromptEn:
      'Why is a restrictive red-cell transfusion target (Hb 7.0–8.5 g/dL) critical in acute variceal hemorrhage rather than liberal transfusion above 9.5 g/dL?',
    interpretationOptions: [
      {
        id: 'overtransfusion_spikes_portal_hvpg',
        isCorrect: true,
        labelFa:
          'تزریق حجم اضافی خون، فشار ورید پورت (HVPG) را به‌سرعت بالا می‌برد، لخته شکننده واریسی را می‌کند و خطر خونریزی مجدد مرگبار را افزایش می‌دهد',
        labelEn:
          'Over-transfusion expands splanchnic volume, acutely spikes portal venous pressure (HVPG), dislodges fragile variceal clots, and triggers catastrophic rebleeding',
        rationaleFa:
          'دقیق است! در بیماران سیروتیک، هر واحد خون اضافی بیش از هدف ۷–۸٫۵ فشار پورت را جهشی افزایش داده و شکست کنترل خونریزی و مرگ‌ومیر را بالا می‌برد.',
        rationaleEn:
          'Exact! Liberal transfusion increases HVPG rebound and early variceal rebleeding—restrictive transfusion improves survival in cirrhotic variceal bleeding.',
      },
      {
        id: 'transfuse_to_hb_12_for_oxygen',
        isCorrect: false,
        labelFa:
          'باید سریعاً ۵ واحد گلبول قرمز تزریق کرد تا هموگلوبین به بالای ۱۲ برسد و خونریزی خودبه‌خود بند بیاید',
        labelEn:
          'Rapidly transfuse 5 units of PRBCs to reach Hb > 12 g/dL so bleeding stops spontaneously',
        rationaleFa:
          'تزریق تهاجمی خون در واریس مری یک خطای کلاسیک است که فشار پورت را تشدید کرده و موجب انفجار مجدد واریس می‌شود.',
        rationaleEn:
          'Aggressive volume expansion spikes HVPG and worsens variceal hemorrhage and mortality.',
      },
      {
        id: 'ffp_alone_stops_variceal_bleed',
        isCorrect: false,
        labelFa:
          'تزریق پلاسمای تازه منجمد (FFP) به‌تنهایی بدون داروی وازواکتیو فشار پورت را به زیر ۱۲ می‌رساند',
        labelEn:
          'Fresh frozen plasma (FFP) alone lowers portal pressure below 12 mmHg without vasoactive drugs',
        rationaleFa:
          'FFP نه تنها فشار پورت را کم نمی‌کند، بلکه با افزایش حجم داخل‌عروقی HVPG را بالا برده و جایگزین اوکتروتاید یا آندوسکوپی نیست.',
        rationaleEn:
          'FFP increases volume load and portal pressure without correcting cirrhotic rebalanced hemostasis or replacing vasoactive therapy.',
      },
    ],
    strategyPromptFa:
      'کامل‌ترین بسته اورژانسی پیش از آندوسکوپی (EGD < 12h) در خونریزی واریس مری کدام است؟',
    strategyPromptEn:
      'Select the definitive pre-endoscopy bundle (EGD within 12h) for acute variceal hemorrhage:',
    strategyOptions: [
      {
        id: 'octreotide_ceftriaxone_restrictive_rbc_egd',
        isCorrect: true,
        labelFa:
          'انفوزیون فوری اوکتروتاید (یا ترلیپرسین) برای کاهش جریان احشایی + آنتی‌بیوتیک پروفیلاکتیک سفتریاکسون وریدی + ترانسفیوژن محدودکننده + آماده‌سازی EGD و لیگاسیون باند (EVL)',
        labelEn:
          'STAT IV Octreotide (or Terlipressin) splanchnic vasoconstriction + prophylactic IV Ceftriaxone + restrictive PRBC transfusion + urgent EGD band ligation (EVL)',
        rationaleFa:
          'انتخاب طلایی! اوکتروتاید فشار پورت را پایین می‌آورد، سفتریاکسون از عفونت باکتریایی/SBP و خونریزی مجدد پیشگیری می‌کند و EVL واریس را می‌بندد.',
        rationaleEn:
          'Gold standard! Vasoactive therapy lowers HVPG, IV ceftriaxone cuts infection and rebleeding mortality, and urgent EVL achieves hemostasis.',
      },
      {
        id: 'ppi_only_and_oral_beta_blocker',
        isCorrect: false,
        labelFa:
          'شروع فوری پروپرانولول خوراکی دوز بالا در حین شوک همراه با مهارکننده پمپ پروتون بدون اوکتروتاید',
        labelEn:
          'Start high-dose oral propranolol during active shock plus PPI without octreotide',
        rationaleFa:
          'بتابلوکر غیرانتخابی در خونریزی حاد و افت فشار خون مطلقاً ممنوع است و پس از تثبیت کامل برای پیشگیری ثانویه شروع می‌شود.',
        rationaleEn:
          'Non-selective beta-blockers worsen hypotension during acute hemorrhage and must be held until bleeding and shock are stabilized.',
      },
      {
        id: 'delay_antibiotics_until_cultures',
        isCorrect: false,
        labelFa:
          'به تعویق انداختن آنتی‌بیوتیک تا زمان مثبت شدن کشت خون و تزریق ۴ لیتر نرمال سالین سریع',
        labelEn:
          'Hold antibiotics until blood cultures turn positive and infuse 4 L rapid saline',
        rationaleFa:
          'تأخیر در سفتریاکسون پروفیلاکتیک و حجم‌دهی افراطی سالین، هم خطر سپسیس و هم فشار پورت و آسیت را تشدید می‌کنند.',
        rationaleEn:
          'Delaying prophylactic ceftriaxone increases mortality, and excessive crystalloid expands portal pressure and ascites.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر ترانسفیوژن محدودکننده گلبول قرمز (PRBC) و انفوزیون اوکتروتاید وریدی',
      modeLabelEn:
        'Dual Titration: Restrictive PRBC Transfusion & IV Octreotide Infusion',
      primaryMetricLabelFa: 'هموگلوبین ۱۲ ساعته',
      primaryMetricLabelEn: '12h Hemoglobin',
      primaryMetricShort: 'Hb',
      primaryMetricUnit: 'g/dL',
      primaryMetricDecimals: 1,
      primaryAxisMin: 5.0,
      primaryAxisMax: 12.0,
      primaryAxisMid: 8.5,
      baselinePrimaryMetric: 6.8,
      secondaryMetricLabelFa: 'گرادیان فشار پورت',
      secondaryMetricLabelEn: 'Portal HVPG',
      secondaryMetricShort: 'HVPG',
      secondaryMetricUnit: 'mmHg',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 6,
      secondaryAxisMax: 28,
      secondaryAxisMid: 17,
      baselineSecondaryMetric: 21,
      clinicalIndexLabelFa: 'وضعیت جریان پورت',
      clinicalIndexLabelEn: 'Portal Pressure Index',
      primaryControl: {
        labelFa: 'واحد گلبول قرمز تزریقی (PRBC)',
        labelEn: 'Packed RBC Transfusion',
        unit: 'units',
        min: 0,
        max: 6,
        step: 1,
        initial: 0,
        targetMin: 1,
        targetMax: 3,
        optimal: 2,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'انفوزیون اوکتروتاید وریدی',
        labelEn: 'IV Octreotide Infusion',
        unit: 'mcg/h',
        min: 0,
        max: 100,
        step: 10,
        initial: 0,
        targetMin: 40,
        targetMax: 60,
        optimal: 50,
        decimals: 0,
      },
      targetPrimaryMin: 7.3,
      targetPrimaryMax: 8.8,
      targetSecondaryMin: 10,
      targetSecondaryMax: 15,
      targetGoalFa:
        'رساندن هموگلوبین به محدوده محدودکننده ۷٫۳–۸٫۸ g/dL و کاهش HVPG به ۱۰–۱۵ mmHg بدون افزایش حجم و جهش فشار پورت (PRBC < 4)',
      targetGoalEn:
        'Restore hemoglobin into the restrictive 7.3–8.8 g/dL band and lower portal HVPG to 10–15 mmHg without over-transfusion rebleed surge (PRBC < 4)',
      lowPrimaryNoteFa:
        'کم‌خونی شدید پایدار (Hb < 7.3 g/dL): اکسیژن‌رسانی بافتی ناکافی است؛ ۱ تا ۲ واحد PRBC و اوکتروتاید برای توقف نشت پورت تجویز کنید.',
      lowPrimaryNoteEn:
        'Persistent critical anemia (Hb < 7.3 g/dL): tissue oxygen delivery is threatened—administer restrictive PRBCs plus octreotide.',
      targetNoteFa:
        'کنترل طلایی خونریزی واریسی! هموگلوبین در محدوده ایمن محدودکننده و فشار پورت (HVPG) با اوکتروتاید به سطح پایدار برای EVL رسید.',
      targetNoteEn:
        'Optimal variceal hemostasis bridge! Hemoglobin sits cleanly in the restrictive window and portal HVPG is safely blunted for EVL.',
      highPrimaryNoteFa:
        'هشدار ترانسفیوژن افراطی (Hb > 8.8 g/dL)! تزریق خون بیش‌ازحد فشار ورید پورت (HVPG) را جهشی بالا برده و خطر خونریزی مجدد واریس را ایجاد کرده است!',
      highPrimaryNoteEn:
        'Over-transfusion hazard (Hb > 8.8 g/dL)! Excess blood volume spikes portal HVPG and threatens catastrophic variceal rebleeding—reduce PRBC units!',
      lowSecondaryNoteFa:
        'دوز افراطی وازواکتیو (HVPG < 10): جریان خون احشایی بیش‌ازحد محدود شده است؛ نرخ استاندارد ۵۰ mcg/h اوکتروتاید را حفظ کنید.',
      lowSecondaryNoteEn:
        'Excessive splanchnic vasoconstriction (HVPG < 10): return octreotide toward the standard 50 mcg/h infusion.',
      highSecondaryNoteFa:
        'پرفشاری پورت کنترل‌نشده (HVPG > 15 mmHg)! بدون انفوزیون کافی اوکتروتاید (یا با ترانسفیوژن افراطی) واریس همچنان تحت فشار خونریزی قرار دارد.',
      highSecondaryNoteEn:
        'Uncontrolled portal hypertension (HVPG > 15 mmHg)! Raise IV octreotide and avoid over-transfusion to decompress the varices.',
    },
    reassessmentPromptFa:
      'پس از موفقیت لیگاسیون باند آندوسکوپیک (EVL) و تثبیت همودینامیک، مهم‌ترین اقدام در ۲۴ تا ۷۲ ساعت آینده چیست؟',
    reassessmentPromptEn:
      'After successful endoscopic variceal band ligation (EVL) and hemodynamic stability, which post-hemostasis plan is mandatory?',
    reassessmentOptions: [
      {
        id: 'continue_octreotide_ceftriaxone_plan_nsbb',
        isCorrect: true,
        labelFa:
          'ادامه انفوزیون اوکتروتاید به مدت ۲–۵ روز + تکمیل دوره ۵–۷ روزه آنتی‌بیوتیک + شروع تدریجی بتابلوکر غیرانتخابی (کارودیلول/پروپرانولول) پس از قطع وازواکتیو',
        labelEn:
          'Continue IV octreotide for 2–5 days + complete 5–7 days of prophylactic antibiotics + initiate non-selective beta-blocker once vasoactive infusion stops',
        rationaleFa:
          'دقیق است! تداوم ۲ تا ۵ روزه اوکتروتاید و تکمیل آنتی‌بیوتیک از خونریزی مجدد زودرس و عفونت سیروتیک جلوگیری می‌کند.',
        rationaleEn:
          'Correct! Maintaining octreotide for 2–5 days, finishing antibiotics, and transitioning to NSBB prevents early rebleeding.',
      },
      {
        id: 'stop_octreotide_immediately_post_egd',
        isCorrect: false,
        labelFa:
          'قطع فوری اوکتروتاید و سفتریاکسون بلافاصله هنگام خروج آندوسکوپ از مری',
        labelEn:
          'Stop octreotide and ceftriaxone immediately as the endoscope is withdrawn',
        rationaleFa:
          'قطع زودهنگام داروی وازواکتیو و آنتی‌بیوتیک، خطر بازگشت خونریزی در ۴۸ ساعت طلایی پس از EVL را به‌شدت افزایش می‌دهد.',
        rationaleEn:
          'Stopping vasoactive therapy and antibiotics immediately after EVL sharply raises early rebleeding and sepsis risk.',
      },
      {
        id: 'start_therapeutic_heparin_for_cirrhosis',
        isCorrect: false,
        labelFa:
          'شروع انفوزیون هپارین درمانی برای پیشگیری از ترومبوز پورت در همان روز خونریزی فعال',
        labelEn:
          'Start therapeutic IV heparin infusion on the same day of active variceal hemorrhage',
        rationaleFa:
          'ضدانعقاد درمانی در بحبوحه خونریزی فعال واریسی مطلقاً ممنوع و تهدیدکننده حیات است.',
        rationaleEn:
          'Therapeutic anticoagulation during acute variceal hemorrhage is contraindicated and risks exsanguination.',
      },
    ],
    pearlFa:
      'در خونریزی واریس مری قانون سه‌گانه «ترانسفیوژن محدودکننده (Hb 7–8.5) + اوکتروتاید فوری + سفتریاکسون» پیش از EVL، فشار پورت را مهار و بقا را تضمین می‌کند.',
    pearlEn:
      'In acute variceal bleeding, remember the triad before EVL: restrictive PRBCs (Hb 7–8.5), STAT octreotide, and IV ceftriaxone to prevent portal surge and rebleeding.',
  },

  hepatic_encephalopathy: {
    id: 'hepatic_encephalopathy',
    code: 'GI-02',
    index: 1,
    category: 'hepatic_failure',
    primarySystem: 'digestive',
    targetAnatomyId: 'hepatic_lobule',
    targetScale: 'micro',
    titleFa: 'انسفالوپاتی کبدی درجه ۳ و هیپرآمونمی (NH₃ 148 · GCS 9)',
    titleEn: 'Grade III Hepatic Encephalopathy & Hyperammonemia (NH₃ 148 · GCS 9)',
    subtitleFa: 'تله‌اندازی آمونیاک با لاکتولوز + ریفاکسیمین · پرهیز از کم‌آبی/هیپرناترمی',
    subtitleEn: 'Lactulose Ammonia Trapping + Rifaximin · Avoid Dehydration & Hypernatremia',
    patientProfileFa:
      'بیمار ۶۲ ساله · سیروز الکلی · خواب‌آلودگی عمیق (GCS 9) · استریکسیس · NH₃ 148',
    patientProfileEn:
      '62-year-old · Cirrhosis · Somnolent (GCS 9) · Asterixis · NH₃ 148 µmol/L',
    clinicalSummaryFa:
      'بیمار مبتلا به سیروز کبدی با گیجی شدید، خواب‌آلودگی عمیق (معیار West Haven درجه ۳، GCS 9) و لرزش بال‌زدن دست‌ها (Asterixis) بستری شده است. آمونیاک سرم ۱۴۸، پتاسیم ۳٫۱ و سدیم ۱۴۰ mEq/L است؛ بیمار پس از مصرف دیورتیک دچار یبوست و کم‌آبی خفیف شده است.',
    clinicalSummaryEn:
      'Patient with cirrhosis arrives confused and somnolent (West Haven Grade III, GCS 9) with prominent asterixis. Serum ammonia is 148 µmol/L, potassium 3.1 mEq/L, and sodium 140 mEq/L following diuretic use and constipation.',
    telemetryValues: [
      {
        id: 'nh3',
        labelFa: 'آمونیاک سرم (NH₃)',
        labelEn: 'Serum Ammonia',
        value: '148',
        unit: 'µmol/L',
        reference: '15–45',
        status: 'critical',
      },
      {
        id: 'gcs',
        labelFa: 'سطح هوشیاری (GCS)',
        labelEn: 'GCS Alertness',
        value: '9',
        unit: '/15',
        reference: '15 normal',
        status: 'critical',
      },
      {
        id: 'k',
        labelFa: 'پتاسیم سرم (K⁺)',
        labelEn: 'Serum K⁺',
        value: '3.1',
        unit: 'mEq/L',
        reference: '3.5–5.0',
        status: 'caution',
      },
      {
        id: 'na',
        labelFa: 'سدیم سرم (Na⁺)',
        labelEn: 'Serum Na⁺',
        value: '140',
        unit: 'mEq/L',
        reference: '135–145',
        status: 'normal',
      },
    ],
    interpretationPromptFa:
      'لاکتولوز چگونه آمونیاک مغزی را کاهش می‌دهد و چرا اصلاح هم‌زمان هیپوکالمی (K⁺ 3.1) در این بیمار حیاتی است؟',
    interpretationPromptEn:
      'How does lactulose clear systemic ammonia, and why is correcting concurrent hypokalemia (K⁺ 3.1) essential in hepatic encephalopathy?',
    interpretationOptions: [
      {
        id: 'colon_acidification_nh4_trap_and_renal_ammoniagenesis',
        isCorrect: true,
        labelFa:
          'لاکتولوز با اسیدی‌کردن کولون، گاز NH₃ قابل‌جذب را به یون غیرقابل‌جذب NH₄⁺ تله می‌اندازد؛ و هیپوکالمی با تحریک تولید آمونیاک کلیوی و آلکالوز متابولیک، ورود NH₃ به مغز را تشدید می‌کند',
        labelEn:
          'Lactulose acidifies the colon to trap absorbable NH₃ as non-absorbable NH₄⁺, while hypokalemia stimulates renal ammoniagenesis and metabolic alkalosis that drives NH₃ across the blood-brain barrier',
        rationaleFa:
          'دقیق است! هم‌افزایی اسیدی‌کردن لومن روده (تله NH₄⁺) و اصلاح کمبود پتاسیم و کم‌آبی، عبور آمونیاک از سد خونی-مغزی را متوقف می‌کند.',
        rationaleEn:
          'Exact! Colonic NH₄⁺ trapping paired with potassium repletion halts both gut absorption and renal ammonia generation.',
      },
      {
        id: 'lactulose_is_absorbed_into_liver',
        isCorrect: false,
        labelFa:
          'لاکتولوز از روده باریک جذب خون شده و مستقیماً در هپاتوسیت‌ها آمونیاک را به اوره تبدیل می‌کند',
        labelEn:
          'Lactulose is absorbed into portal blood and directly activates hepatic urea cycle enzymes',
        rationaleFa:
          'لاکتولوز دی‌ساکارید غیرقابل‌جذب است که توسط فلور کولون به اسیدهای آلی تخمیر می‌شود و اثر خود را صرفاً درون لومن روده بزرگ اعمال می‌کند.',
        rationaleEn:
          'Lactulose is a non-absorbable disaccharide fermented by colonic bacteria to acidify stool and trap NH₄⁺ inside the gut lumen.',
      },
      {
        id: 'strict_zero_protein_diet_prevents_coma',
        isCorrect: false,
        labelFa:
          'قطع کامل پروتئین غذایی برای یک هفته بهترین روش حذف آمونیاک در سیروز است',
        labelEn:
          'Strict zero-protein diet for one week is the optimal method to clear ammonia in cirrhosis',
        rationaleFa:
          'محدودیت شدید پروتئین باعث کاتابولیسم عضلانی و سارکوپنی شده و خودِ تجزیه عضله آمونیاک خون را بدتر می‌کند.',
        rationaleEn:
          'Protein restriction accelerates muscle wasting (sarcopenia), which impairs peripheral ammonia clearance and worsens encephalopathy.',
      },
    ],
    strategyPromptFa:
      'ایمن‌ترین و مؤثرترین بسته درمانی در انسفالوپاتی کبدی درجه ۳ با K⁺ 3.1 کدام است؟',
    strategyPromptEn:
      'Select the safest, guideline-directed ICU treatment bundle for Grade III Hepatic Encephalopathy with K⁺ 3.1:',
    strategyOptions: [
      {
        id: 'titrated_lactulose_rifaximin_kcl_precipitant_workup',
        isCorrect: true,
        labelFa:
          'لاکتولوز تیترشده (هدف ۲ تا ۴ اجابت مزاج نرم) + ریفاکسیمین روده‌ای + قطع دیورتیک و اصلاح پتاسیم/مایعات ایزوتونیک + جست‌وجوی عامل محرک (پارا سنتز برای SBP و بررسی خونریزی GI)',
        labelEn:
          'Titrated lactulose (target 2–4 soft stools/day) + gut-selective Rifaximin + hold diuretics & replete K⁺/hydration + full precipitant workup (SBP tap, GI bleed check)',
        rationaleFa:
          'انتخاب طلایی! هدف‌گذاری دقیق لاکتولوز بدون اسهال شدید همراه با اصلاح K⁺ و جست‌وجوی عفونت، هوشیاری را ایمن برمی‌گرداند.',
        rationaleEn:
          'Gold standard! Balanced lactulose titration, rifaximin, potassium/volume restoration, and precipitant hunting clear HE without dehydration.',
      },
      {
        id: 'massive_lactulose_12_stools_and_lorazepam',
        isCorrect: false,
        labelFa:
          'تجویز حداکثر دوز لاکتولوز برای ایجاد ۱۰ تا ۱۲ بار اسهال آبکی + لورازپام وریدی برای آرام‌سازی بی‌قراری',
        labelEn:
          'High-dose lactulose targeting 10–12 watery stools plus IV lorazepam for agitation',
        rationaleFa:
          'دو خطای مرگبار! اسهال افراطی موجب هیپرناترمی و نارسایی کلیه (HRS) می‌شود و بنزودیازپین‌ها کمای کبدی و ایست تنفسی را تشدید می‌کنند.',
        rationaleEn:
          'Doubly hazardous! Over-catharsis causes hypernatremia and HRS, while benzodiazepines precipitate hepatic coma and respiratory arrest.',
      },
      {
        id: 'neomycin_monotherapy_without_fluids',
        isCorrect: false,
        labelFa:
          'تجویز نئومایسین دوز بالا به‌تنهایی بدون لاکتولوز یا اصلاح پتاسیم',
        labelEn:
          'High-dose neomycin monotherapy without lactulose or potassium replacement',
        rationaleFa:
          'نئومایسین خطر سمیت کلیوی و شنوایی بالایی در بیماران سیروتیک دارد و خط اول درمان نیست.',
        rationaleEn:
          'Neomycin carries major nephrotoxicity and ototoxicity risk in cirrhosis and is avoided when lactulose and rifaximin are available.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر دوز لاکتولوز (بدون اسهال کم‌آب‌کننده) و بسته هیدراتاسیون/اصلاح پتاسیم + ریفاکسیمین',
      modeLabelEn:
        'Dual Titration: Lactulose Regimen & Hydration / K⁺ / Rifaximin Support',
      primaryMetricLabelFa: 'آمونیاک سرم (۱۲ ساعت)',
      primaryMetricLabelEn: '12h Serum Ammonia',
      primaryMetricShort: 'NH₃',
      primaryMetricUnit: 'µmol/L',
      primaryMetricDecimals: 0,
      primaryAxisMin: 20,
      primaryAxisMax: 170,
      primaryAxisMid: 95,
      baselinePrimaryMetric: 148,
      secondaryMetricLabelFa: 'هوشیاری (GCS)',
      secondaryMetricLabelEn: 'GCS Alertness',
      secondaryMetricShort: 'GCS',
      secondaryMetricUnit: 'pts',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 6,
      secondaryAxisMax: 15,
      secondaryAxisMid: 11,
      baselineSecondaryMetric: 9,
      clinicalIndexLabelFa: 'سدیم پیش‌بینی (Na⁺)',
      clinicalIndexLabelEn: 'Predicted Serum Na⁺',
      primaryControl: {
        labelFa: 'دوز لاکتولوز (در ۱۲ ساعت)',
        labelEn: 'Lactulose Doses (per 12h)',
        unit: 'doses',
        min: 0,
        max: 6,
        step: 1,
        initial: 0,
        targetMin: 2,
        targetMax: 4,
        optimal: 3,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'پشتیبانی مایعات/K⁺ و ریفاکسیمین',
        labelEn: 'Hydration / K⁺ & Rifaximin Bundle',
        unit: '%',
        min: 0,
        max: 100,
        step: 10,
        initial: 20,
        targetMin: 70,
        targetMax: 90,
        optimal: 80,
        decimals: 0,
      },
      targetPrimaryMin: 40,
      targetPrimaryMax: 72,
      targetSecondaryMin: 13,
      targetSecondaryMax: 15,
      targetGoalFa:
        'کاهش آمونیاک به ۴۰–۷۲ µmol/L و بازگرداندن هوشیاری GCS به ۱۳–۱۵ در حالی که سدیم سرم (Na⁺ ≤ 147) از کم‌آبی اسهالی مصون بماند',
      targetGoalEn:
        'Lower ammonia into 40–72 µmol/L and restore GCS to 13–15 while avoiding lactulose over-catharsis and hypernatremia (Na⁺ ≤ 147)',
      lowPrimaryNoteFa:
        'هشدار اسهال شدید و کم‌آبی (Over-Catharsis)! دوز بیش‌ازحد لاکتولوز باعث هدررفت آب آزاد، هیپرناترمی و افت پرفیوژن کلیوی شده است.',
      lowPrimaryNoteEn:
        'Over-catharsis & dehydration hazard! Excess lactulose causes free-water loss, hypernatremia, and hepatorenal stress—ease lactulose doses.',
      targetNoteFa:
        'تثبیت طلایی انسفالوپاتی کبدی! آمونیاک به‌طور ایمن تخلیه شد، هوشیاری (GCS) برگشت و تعادل آب و سدیم حفظ گردید.',
      targetNoteEn:
        'Optimal HE stabilization! Ammonia is cleared safely, GCS alertness has recovered, and serum sodium remains protected.',
      highPrimaryNoteFa:
        'هیپرآمونمی پایدار (NH₃ > 72 µmol/L): تله‌اندازی آمونیاک در کولون ناکافی است؛ دوز لاکتولوز و بسته ریفاکسیمین/اصلاح K⁺ را افزایش دهید.',
      highPrimaryNoteEn:
        'Persistent hyperammonemia (NH₃ > 72 µmol/L): increase lactulose doses and optimize K⁺/hydration + rifaximin support.',
      lowSecondaryNoteFa:
        'هوشیاری هنوز پایین است (GCS < 13): هم پاک‌سازی آمونیاک و هم جبران مایعات/پتاسیم برای رفع گیجی و جلوگیری از کم‌آبی لازم است.',
      lowSecondaryNoteEn:
        'Alertness remains impaired (GCS < 13): balance lactulose clearance with adequate hydration/K⁺ support to lift encephalopathy.',
      highSecondaryNoteFa:
        'وضعیت هوشیاری در محدوده نرمال است اما مراقب سدیم سرم در برابر اسهال شدید باشید.',
      highSecondaryNoteEn:
        'Alertness is intact, but keep serum sodium safe from over-catharsis.',
    },
    reassessmentPromptFa:
      'پس از بهبود سطح هوشیاری (GCS 14)، کدام اقدام برای پیشگیری از عود انسفالوپاتی کبدی در ترخیص ضروری است؟',
    reassessmentPromptEn:
      'Once mental status clears (GCS 14), which discharge and maintenance plan best prevents recurrent hepatic encephalopathy?',
    reassessmentOptions: [
      {
        id: 'maintenance_lactulose_rifaximin_adequate_protein',
        isCorrect: true,
        labelFa:
          'تداوم لاکتولوز نگهدارنده (۲–۳ اجابت مزاج نرم روزانه) + ریفاکسیمین + تغذیه با پروتئین کافی (۱٫۲–۱٫۵ g/kg/day) و پرهیز از آرام‌بخش‌ها',
        labelEn:
          'Maintenance lactulose (2–3 soft stools/day) + Rifaximin secondary prophylaxis + adequate protein nutrition (1.2–1.5 g/kg/day) and strict sedative avoidance',
        rationaleFa:
          'دقیق است! ترکیب لاکتولوز نگهدارنده، ریفاکسیمین و تغذیه پروتئینی کافی (برای حفظ توده عضلانی پاک‌کننده آمونیاک) میزان بستری مجدد را نصف می‌کند.',
        rationaleEn:
          'Correct! Lactulose + rifaximin plus sufficient dietary protein preserves muscle ammonia metabolism and halves HE readmissions.',
      },
      {
        id: 'check_serial_ammonia_daily_to_guide_lactulose',
        isCorrect: false,
        labelFa:
          'افزایش دوز لاکتولوز صرفاً بر اساس آزمایش روزانه آمونیاک خون حتی در بیمار کاملاً هوشیار با اسهال شدید',
        labelEn:
          'Escalate lactulose based solely on daily blood ammonia levels even if clinically alert with severe diarrhea',
        rationaleFa:
          'درمان انسفالوپاتی کبدی بر اساس «پاسخ بالینی و وضعیت هوشیاری» تیتر می‌شود، نه دنبال کردن کورکورانه عدد آمونیاک سرم.',
        rationaleEn:
          'Treat the patient’s mental status and stool target—never chase serial serum ammonia numbers into dehydration.',
      },
      {
        id: 'prescribe_nightly_zolpidem_for_sleep',
        isCorrect: false,
        labelFa:
          'تجویز زولپیدم یا دیازپام شبانه برای تنظیم اختلال خواب بیمار سیروتیک',
        labelEn:
          'Prescribe nightly zolpidem or diazepam to normalize sleep-wake inversion',
        rationaleFa:
          'داروهای GABAergic در سیروز تجمع یافته و به‌سرعت انسفالوپاتی درجه ۳ و ۴ را بازمی‌گردانند.',
        rationaleEn:
          'GABAergic sedatives accumulate in cirrhosis and rapidly trigger severe recurrent encephalopathy.',
      },
    ],
    pearlFa:
      'در انسفالوپاتی کبدی همیشه «بیمار را درمان کنید، نه صرفاً عدد آمونیاک را»: لاکتولوز به اندازه ۲–۴ اجابت مزاج نرم + اصلاح K⁺ + ریفاکسیمین، و هرگز اجازه ندهید اسهال افراطی سدیم را از ۱۴۷ بالا ببرد.',
    pearlEn:
      'In hepatic encephalopathy, treat mental status—not just ammonia labs: titrate lactulose to 2–4 soft stools, replete K⁺, add rifaximin, and prevent hypernatremic dehydration.',
  },

  acetaminophen_alf: {
    id: 'acetaminophen_alf',
    code: 'GI-03',
    index: 2,
    category: 'hepatic_failure',
    primarySystem: 'digestive',
    targetAnatomyId: 'liver',
    targetScale: 'meso',
    titleFa: 'نارسایی حاد کبدی ناشی از استامینوفن (ALF · INR 3.4 و قند ۵۴)',
    titleEn: 'Acetaminophen-Induced Acute Liver Failure (ALF · INR 3.4, Glucose 54)',
    subtitleFa: 'مسمومیت NAPQI · پادزهر فوری NAC وریدی + حفظ قند خون',
    subtitleEn: 'NAPQI Centrilobular Necrosis · STAT IV N-Acetylcysteine + Euglycemia',
    patientProfileFa:
      'بیمار ۳۱ ساله · مصرف ۲۰ گرم استامینوفن (۱۸ ساعت پیش) · AST 6400 · INR 3.4 · قند ۵۴',
    patientProfileEn:
      '31-year-old · 20 g Acetaminophen (18h ago) · AST 6400 · INR 3.4 · Glucose 54',
    clinicalSummaryFa:
      'بیمار جوان ۱۸ ساعت پس از مصرف حاد ۲۰ گرم استامینوفن با تهوع، درد ربع فوقانی راست، AST 6400، بیلی‌روبین ۴٫۹، INR 3.4، هیپوگلیسمی ۵۴ mg/dL و گیجی خفیف (گرید ۱) به بخش مراقبت‌های ویژه کبد منتقل شده است. هیچ خونریزی فعالی مشاهده نمی‌شود.',
    clinicalSummaryEn:
      'Young adult arrives 18 hours after an acute 20 g acetaminophen ingestion with RUQ pain, AST 6,400 U/L, bilirubin 4.9, INR 3.4, hypoglycemia 54 mg/dL, and Grade I encephalopathy. There is no active clinical bleeding.',
    telemetryValues: [
      {
        id: 'inr',
        labelFa: 'شاخص انعقادی (INR)',
        labelEn: 'Coagulation INR',
        value: '3.4',
        unit: 'ratio',
        reference: '0.9–1.2',
        status: 'critical',
      },
      {
        id: 'glu',
        labelFa: 'قند خون (Glucose)',
        labelEn: 'Blood Glucose',
        value: '54',
        unit: 'mg/dL',
        reference: '70–140',
        status: 'critical',
      },
      {
        id: 'ast',
        labelFa: 'آنزیم کبدی (AST)',
        labelEn: 'Serum AST',
        value: '6400',
        unit: 'U/L',
        reference: '10–40',
        status: 'critical',
      },
      {
        id: 'lac',
        labelFa: 'لاکتات شریانی',
        labelEn: 'Arterial Lactate',
        value: '4.6',
        unit: 'mmol/L',
        reference: '< 2.0',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا با وجود INR 3.4 در نارسایی حاد کبدی (بدون خونریزی فعال)، تزریق پروفیلاکتیک پلاسمای تازه منجمد (FFP) توصیه نمی‌شود؟',
    interpretationPromptEn:
      'Why is prophylactic Fresh Frozen Plasma (FFP) avoided in Acute Liver Failure despite INR 3.4 when there is no active bleeding?',
    interpretationOptions: [
      {
        id: 'ffp_masks_inr_transplant_prognosis_and_adds_volume',
        isCorrect: true,
        labelFa:
          'تزریق FFP شاخص INR را به‌طور مصنوعی پنهان می‌کند (که کلیدی‌ترین معیار King’s College برای تصمیم‌گیری پیوند کبد است) و بدون کاهش خونریزی، بار حجمی و ادم مغزی را تشدید می‌نماید',
        labelEn:
          'FFP artificially masks INR trends—the single most vital prognostic marker for King’s College liver transplant criteria—while adding volume overload and cerebral edema risk',
        rationaleFa:
          'دقیق است! در ALF کاهش هم‌زمان عوامل انعقادی و ضدانعقادی نوعی تعادل جدید ایجاد می‌کند؛ حفظ شفافیت روند INR برای سنجش نیاز فوری به پیوند کبد حیاتی است.',
        rationaleEn:
          'Exact! ALF exhibits rebalanced hemostasis, and preserving an unmasked INR trajectory is critical for urgent liver transplant triage.',
      },
      {
        id: 'ffp_deactivates_nac_antidote',
        isCorrect: false,
        labelFa:
          'پلاسمای تازه منجمد به‌طور شیمیایی مولکول N-استیل‌سیستئین (NAC) را در رگ خنثی می‌کند',
        labelEn:
          'FFP chemically binds and neutralizes IV N-acetylcysteine in circulation',
        rationaleFa:
          'تداخل شیمیایی مستقیم با NAC علت منع مصرف نیست؛ علت اصلی پنهان‌شدن روند INR، خطر بار حجمی/TRALI و نبود فایده در غیاب خونریزی فعال است.',
        rationaleEn:
          'The real hazards are masking INR transplant criteria and causing volume overload/TRALI without preventing bleeding.',
      },
      {
        id: 'inr_34_means_nac_is_too_late',
        isCorrect: false,
        labelFa:
          'وقتی ۱۸ ساعت از مصرف گذشته و INR به ۳٫۴ رسیده، دیگر تزریق NAC هیچ فایده‌ای ندارد',
        labelEn:
          'At 18 hours post-ingestion with INR 3.4, IV NAC is too late to help survival',
        rationaleFa:
          'نادرست! حتی در مراجعات دیرهنگام و نارسایی کبدی تثبیت‌شده، NAC وریدی بقای بدون پیوند را افزایش داده، پرفیوژن میکروسیرکولاسیون را بهبود می‌بخشد و ادم مغزی را کاهش می‌دهد.',
        rationaleEn:
          'False! Late IV NAC still significantly improves transplant-free survival, hepatic microcirculation, and cerebral hemodynamics in established ALF.',
      },
    ],
    strategyPromptFa:
      'کدام پروتکل فوری بیشترین حفاظت را در نارسایی حاد کبدی ناشی از استامینوفن فراهم می‌کند؟',
    strategyPromptEn:
      'Choose the definitive ICU stabilization protocol for acetaminophen-induced ALF with hypoglycemia (54 mg/dL):',
    strategyOptions: [
      {
        id: 'stat_iv_nac_dextrose_infusion_transplant_consult',
        isCorrect: true,
        labelFa:
          'شروع فوری انفوزیون وریدی N-استیل‌سیستئین (دوز بارگیری ۱۵۰ mg/kg و ادامه پروتکل) + اصلاح فوری قند و انفوزیون دکستروز (D10W) + مشاوره فوری مرکز پیوند کبد',
        labelEn:
          'STAT IV N-Acetylcysteine (150 mg/kg load + maintenance) + IV dextrose rescue & continuous D10W infusion + early liver transplant center consultation',
        rationaleFa:
          'انتخاب طلایی! NAC ذخایر گلوتاتیون را برای خنثی‌سازی متابولیت سمی NAPQI احیا می‌کند، دکستروز از آسیب مغزی هیپوگلیسمی جلوگیری می‌کند و پیگیری پیوند زمان طلایی را حفظ می‌نماید.',
        rationaleEn:
          'Gold standard! IV NAC replenishes glutathione to detoxify NAPQI, continuous dextrose prevents neuroglycopenia, and early transplant triage saves lives.',
      },
      {
        id: 'give_6_units_ffp_and_wait_for_level',
        isCorrect: false,
        labelFa:
          'تزریق ۶ واحد FFP برای اصلاح فوری INR و صبر کردن تا آماده شدن جواب سطح خونی استامینوفن پیش از شروع NAC',
        labelEn:
          'Transfuse 6 units of FFP to normalize INR and wait for serum acetaminophen assays before starting NAC',
        rationaleFa:
          'تأخیر در NAC با مرگ هپاتوسیت‌ها همراه است و FFP بدون خونریزی روند پیش‌آگهی INR را مخدوش می‌کند.',
        rationaleEn:
          'Never delay IV NAC in suspected acetaminophen ALF, and avoid prophylactic FFP without active hemorrhage.',
      },
      {
        id: 'activated_charcoal_only_at_18h',
        isCorrect: false,
        labelFa:
          'تجویز ذغال فعال خوراکی به‌تنهایی در ساعت ۱۸ بدون NAC وریدی یا سرم قندی',
        labelEn:
          'Oral activated charcoal alone at 18 hours without IV NAC or dextrose',
        rationaleFa:
          'ذغال فعال فقط در ۱ تا ۴ ساعت اول مؤثر است؛ در ساعت ۱۸ جذب کامل شده و تنها NAC وریدی و حمایت متابولیک نجات‌بخش هستند.',
        rationaleEn:
          'Activated charcoal only works early (1–4h); at 18h with ALF and hypoglycemia, IV NAC and dextrose are mandatory.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر دوز بارگیری پادزهر N-استیل‌سیستئین (NAC) و انفوزیون دکستروز/حمایت متابولیک کبدی',
      modeLabelEn:
        'Dual Titration: IV N-Acetylcysteine (NAC) Loading & IV Dextrose Hepatic Support',
      primaryMetricLabelFa: 'شاخص INR (۱۲ ساعت)',
      primaryMetricLabelEn: '12h Coagulation INR',
      primaryMetricShort: 'INR',
      primaryMetricUnit: 'ratio',
      primaryMetricDecimals: 1,
      primaryAxisMin: 1.0,
      primaryAxisMax: 4.5,
      primaryAxisMid: 2.8,
      baselinePrimaryMetric: 3.4,
      secondaryMetricLabelFa: 'قند خون (Glucose)',
      secondaryMetricLabelEn: 'Blood Glucose',
      secondaryMetricShort: 'GLU',
      secondaryMetricUnit: 'mg/dL',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 40,
      secondaryAxisMax: 240,
      secondaryAxisMid: 140,
      baselineSecondaryMetric: 54,
      clinicalIndexLabelFa: 'سم‌زدایی NAPQI',
      clinicalIndexLabelEn: 'NAPQI Detox Index',
      primaryControl: {
        labelFa: 'دوز بارگیری NAC وریدی',
        labelEn: 'IV N-Acetylcysteine Load',
        unit: 'mg/kg',
        min: 0,
        max: 300,
        step: 25,
        initial: 0,
        targetMin: 125,
        targetMax: 175,
        optimal: 150,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'نرخ انفوزیون دکستروز (D10W)',
        labelEn: 'IV Dextrose (D10W) Rate',
        unit: 'mL/h',
        min: 0,
        max: 200,
        step: 20,
        initial: 20,
        targetMin: 80,
        targetMax: 120,
        optimal: 100,
        decimals: 0,
      },
      targetPrimaryMin: 1.7,
      targetPrimaryMax: 2.4,
      targetSecondaryMin: 100,
      targetSecondaryMax: 155,
      targetGoalFa:
        'خنثی‌سازی NAPQI با دوز استاندارد ۱۲۵–۱۷۵ mg/kg NAC (INR به ۱٫۷–۲٫۴ بدون واکنش آنافیلاکتوئید) و تثبیت قند در ۱۰۰–۱۵۵ mg/dL',
      targetGoalEn:
        'Neutralize NAPQI with standard 125–175 mg/kg IV NAC (INR trending into 1.7–2.4 without anaphylactoid overdose) while holding glucose at 100–155 mg/dL',
      lowPrimaryNoteFa:
        'هشدار دوز افراطی NAC (> 225 mg/kg)! دوز بیش‌ازحد بارگیری خطر واکنش آنافیلاکتوئید، برونکواسپاسم و افت فشار خون ایجاد کرده است.',
      lowPrimaryNoteEn:
        'Excessive NAC loading (> 225 mg/kg)! Overdosing the initial NAC infusion provokes anaphylactoid reactions and hypotension—return toward 150 mg/kg.',
      targetNoteFa:
        'تثبیت طلایی ALF! گلوتاتیون کبدی با NAC احیا شد، روند INR رو به بهبود ایمن است و قند خون بدون هیپوگلیسمی یا هیپرگلیسمی پایدار گردید.',
      targetNoteEn:
        'Optimal ALF stabilization! IV NAC neutralized NAPQI with an improving INR trajectory and steady brain-safe euglycemia.',
      highPrimaryNoteFa:
        'کواگولوپاتی پیشرونده (INR > 2.4): نکروز هپاتوسیتی ناشی از NAPQI ادامه دارد؛ دوز استاندارد بارگیری NAC وریدی (۱۵۰ mg/kg) را تکمیل کنید.',
      highPrimaryNoteEn:
        'Progressive coagulopathy (INR > 2.4): toxic NAPQI hepatocyte injury continues—deliver full 150 mg/kg IV NAC loading.',
      lowSecondaryNoteFa:
        'هیپوگلیسمی خطرناک (GLU < 100 mg/dL)! کبد نارس توان گلوکونئوژنز را از دست داده است؛ نرخ انفوزیون D10W را افزایش دهید تا از آسیب مغزی جلوگیری شود.',
      lowSecondaryNoteEn:
        'Critical hypoglycemia (GLU < 100 mg/dL)! Impaired hepatic gluconeogenesis threatens brain injury—increase IV dextrose support.',
      highSecondaryNoteFa:
        'هیپرگلیسمی (> 155 mg/dL): بار بیش‌ازحد قند و مایع هیپوتونیک می‌تواند ادم مغزی را تشدید کند؛ نرخ دکستروز را تعدیل کنید.',
      highSecondaryNoteEn:
        'Hyperglycemia (> 155 mg/dL): excessive dextrose infusion worsens osmotic stress—dial back D10W rate into target.',
    },
    reassessmentPromptFa:
      'کدام یافته در پایش ۱۲ ساعت آینده نشانه «معیارهای King’s College» برای ارجاع فوری پیوند کبد در مسمومیت استامینوفن است؟',
    reassessmentPromptEn:
      'Which finding over the next 12 hours triggers King’s College Criteria for urgent liver transplant listing in acetaminophen ALF?',
    reassessmentOptions: [
      {
        id: 'kings_college_acidosis_or_inr_creatinine_he',
        isCorrect: true,
        labelFa:
          'pH شریانی < 7.30 پس از احیای مایع، یا هم‌زمانی INR > 6.5 + کراتینین > 3.4 + انسفالوپاتی درجه ۳–۴ (یا لاکتات > 3.5 پس از احیا)',
        labelEn:
          'Arterial pH < 7.30 after fluid resuscitation, or concurrent INR > 6.5 + Cr > 3.4 + Grade III–IV encephalopathy (or post-resuscitation lactate > 3.5)',
        rationaleFa:
          'دقیق است! اسیدوز مقاوم پس از احیا یا سه‌گانه کواگولوپاتی شدید + نارسایی کلیه + انسفالوپاتی پیشرفته، نشانه مرگ‌ومیر بالا بدون پیوند فوری کبد است.',
        rationaleEn:
          'Correct! Persistent acidosis or the triad of INR > 6.5, renal failure, and Grade III–IV HE mandates emergent transplant evaluation.',
      },
      {
        id: 'isolated_ast_drop_means_cured_stop_nac',
        isCorrect: false,
        labelFa:
          'افت سریع AST در روز دوم همیشه نشانه شفای کامل است و می‌توان NAC را بلافاصله قطع کرد حتی اگر INR بالا برود',
        labelEn:
          'A falling AST alone proves recovery, so stop NAC immediately even if INR rises',
        rationaleFa:
          'خطرناک! افت AST هم‌زمان با افزایش INR و بیلی‌روبین می‌تواند نشانه «کبد سوخته» (از دست رفتن توده هپاتوسیت) باشد؛ NAC باید تا بهبود پایدار INR و هوشیاری ادامه یابد.',
        rationaleEn:
          'Pitfall! Falling AST with worsening INR signals massive hepatocyte exhaustion—continue NAC until INR and encephalopathy reliably recover.',
      },
      {
        id: 'start_acetaminophen_for_fever_if_occurs',
        isCorrect: false,
        labelFa:
          'تجویز استامینوفن دوز پایین در صورت بروز تب خفیف ۳۸ درجه در ICU',
        labelEn:
          'Administer low-dose acetaminophen if mild 38°C fever develops in ICU',
        rationaleFa:
          'تجویز هرگونه استامینوفن یا داروهای هپاتوتوکسیک در نارسایی حاد کبدی مطلقاً ممنوع است.',
        rationaleEn:
          'All acetaminophen and hepatotoxins remain strictly contraindicated in Acute Liver Failure.',
      },
    ],
    pearlFa:
      'در نارسایی حاد کبدی استامینوفنی: NAC وریدی را حتی در مراجعات دیرهنگام فوری شروع کنید، با D10W جلوی هیپوگلیسمی را بگیرید و هرگز بدون خونریزی فعال با FFP روند INR پیوندی را پنهان نکنید.',
    pearlEn:
      'In acetaminophen ALF: start IV NAC immediately even late, prevent neuroglycopenia with D10W, and never mask prognostic INR trends with prophylactic FFP.',
  },

  severe_acute_pancreatitis: {
    id: 'severe_acute_pancreatitis',
    code: 'GI-04',
    index: 3,
    category: 'pancreatobiliary',
    primarySystem: 'digestive',
    targetAnatomyId: 'pancreas',
    targetScale: 'meso',
    titleFa: 'پانکراتیت حاد شدید (هموکانسنتراسیون Hct 52% · اُلیگوری ۱۸ mL/h)',
    titleEn: 'Severe Acute Pancreatitis (Hemoconcentration Hct 52% · UOP 18 mL/h)',
    subtitleFa: 'احیای متعادل رینگر لاکتات (WATERFALL) · پرهیز از سندرم کمپارتمان شکمی',
    subtitleEn: 'Goal-Directed Moderate Lactated Ringer’s · Prevent Fluid Overload & ACS',
    patientProfileFa:
      'بیمار ۴۹ ساله · سنگ صفراوی · درد کمربندی شدید · لیپاز ۲۸۰۰ · Hct 52% · BUN 38',
    patientProfileEn:
      '49-year-old · Gallstone Pancreatitis · Lipase 2800 · Hct 52% · BUN 38',
    clinicalSummaryFa:
      'بیمار با درد شدید اپی‌گاستر با انتشار به پشت، تهوع، لیپاز ۲۸۰۰ U/L، هماتوکریت ۵۲٪ (نشانگر نشت گسترده پلاسما به فضای سوم)، BUN 38 و برون‌ده ادراری کاهش‌یافته (۱۸ mL/h) پذیرش شده است. اسکن اولیه نکروز عفونی یا کلانژیت نشان نمی‌دهد.',
    clinicalSummaryEn:
      'Patient presents with severe epigastric pain radiating to the back, lipase 2,800 U/L, hematocrit 52% reflecting third-space sequestration, BUN 38 mg/dL, and oliguria (18 mL/h). Early imaging shows sterile edematous pancreatitis without cholangitis.',
    telemetryValues: [
      {
        id: 'hct',
        labelFa: 'هماتوکریت (Hct)',
        labelEn: 'Hematocrit',
        value: '52',
        unit: '%',
        reference: '38–46',
        status: 'critical',
      },
      {
        id: 'uop',
        labelFa: 'برون‌ده ادراری (UOP)',
        labelEn: 'Urine Output',
        value: '18',
        unit: 'mL/h',
        reference: '≥ 45',
        status: 'critical',
      },
      {
        id: 'bun',
        labelFa: 'اوره خون (BUN)',
        labelEn: 'Serum BUN',
        value: '38',
        unit: 'mg/dL',
        reference: '7–20',
        status: 'caution',
      },
      {
        id: 'lip',
        labelFa: 'لیپاز سرم (Lipase)',
        labelEn: 'Serum Lipase',
        value: '2800',
        unit: 'U/L',
        reference: '< 160',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'بر اساس کارآزمایی WATERFALL و گایدلاین‌های نوین پانکراتیت حاد، چرا «احیای مایع متعادل و هدفمند با رینگر لاکتات» بر مایع‌درمانی تهاجمی و بی‌مهار (۴۰۰–۵۰۰ mL/h) برتری دارد؟',
    interpretationPromptEn:
      'Based on the WATERFALL trial and modern acute pancreatitis guidelines, why is moderate goal-directed Lactated Ringer’s superior to aggressive fluid flooding (400–500 mL/h)?',
    interpretationOptions: [
      {
        id: 'moderate_lr_avoids_pulmonary_edema_and_acs',
        isCorrect: true,
        labelFa:
          'رینگر لاکتات اسیدوز و التهاب SIRS را کاهش می‌دهد و نرخ متعادل (۱٫۵ mL/kg/h) ضمن بازگرداندن پرفیوژن پانکراس، از ادم ریوی، ARDS و سندرم کمپارتمان شکمی (IAP > 20) جلوگیری می‌کند',
        labelEn:
          'Lactated Ringer’s curbs SIRS/acidosis, and moderate goal-directed rates (~1.5 mL/kg/h) restore pancreatic perfusion while preventing pulmonary edema, ARDS, and abdominal compartment syndrome (IAP > 20)',
        rationaleFa:
          'دقیق است! مایع‌درمانی بیش‌ازحد تهاجمی در پانکراتیت حاد مرگ‌ومیر را کم نمی‌کند بلکه باعث اضافه‌بار مایع، نارسایی تنفسی و فشار داخل شکمی بالا (ACS) می‌شود.',
        rationaleEn:
          'Exact! Aggressive flooding increases fluid overload and respiratory/abdominal compartment complications without reducing necrosis.',
      },
      {
        id: 'aggressive_normal_saline_500ml_prevents_necrosis',
        isCorrect: false,
        labelFa:
          'تزریق بی‌وقفه ۵۰۰ mL/h نرمال سالین برای ۴۸ ساعت تنها راه جلوگیری از نکروز پانکراس است',
        labelEn:
          'Continuous 500 mL/h normal saline for 48 hours is the only way to prevent pancreatic necrosis',
        rationaleFa:
          'تزریق حجیم نرمال سالین هم اسیدوز هیپرکلرمیک (تشدیدکننده فعال‌سازی تریپسینوژن) و هم ادم ریوی و کمپارتمان شکمی ایجاد می‌کند.',
        rationaleEn:
          'High-volume normal saline causes hyperchloremic acidosis (which worsens trypsinogen activation) and life-threatening fluid overload.',
      },
      {
        id: 'prophylactic_carbapenem_required_day1',
        isCorrect: false,
        labelFa:
          'در هر پانکراتیت حاد شدید باید از ساعت اول مروپنم پروفیلاکتیک شروع شود حتی بدون شواهد عفونت',
        labelEn:
          'Prophylactic meropenem must be started on hour 1 in all severe acute pancreatitis even when sterile',
        rationaleFa:
          'آنتی‌بیوتیک پروفیلاکتیک در پانکراتیت استریل هیچ نفعی ندارد و صرفاً موجب مقاومت دارویی و عفونت قارچی می‌شود.',
        rationaleEn:
          'Prophylactic antibiotics do not prevent infected necrosis in sterile pancreatitis and promote resistant superinfection.',
      },
    ],
    strategyPromptFa:
      'کامل‌ترین بسته حمایتی ۲۴ ساعت اول در پانکراتیت حاد شدید استریل کدام است؟',
    strategyPromptEn:
      'Select the optimal first-24-hour stabilization bundle for severe sterile acute pancreatitis:',
    strategyOptions: [
      {
        id: 'moderate_lr_multimodal_analgesia_early_enteral',
        isCorrect: true,
        labelFa:
          'احیای هدفمند رینگر لاکتات (۱۵۰–۲۵۰ mL/h با پایش Hct/BUN/UOP) + کنترل درد مؤثر وریدی + آغاز تغذیه روده‌ای زودرس به‌محض تحمل بیمار (پرهیز از آنتی‌بیوتیک غیرضروری)',
        labelEn:
          'Goal-directed moderate Lactated Ringer’s (150–250 mL/h guided by Hct/BUN/UOP) + effective IV analgesia + early enteral nutrition as tolerated (no prophylactic antibiotics)',
        rationaleFa:
          'انتخاب طلایی! ترکیب رینگر لاکتات متعادل، مهار درد و حفظ سد مخاطی روده با تغذیه انترال زودرس، از انتقال باکتری و نارسایی چندارگانی جلوگیری می‌کند.',
        rationaleEn:
          'Gold standard! Moderate LR, effective analgesia, and early enteral feeding preserve gut mucosal barrier integrity and cut organ failure.',
      },
      {
        id: 'strict_npo_for_14_days_and_tpn',
        isCorrect: false,
        labelFa:
          'ناشتا نگه داشتن مطلق بیمار برای ۲ هفته و تغذیه وریدی کامل (TPN) از روز اول',
        labelEn:
          'Keep strict NPO for 14 days and initiate Total Parenteral Nutrition (TPN) on day 1',
        rationaleFa:
          'TPN زودرس و ناشتایی طولانی باعث آتروفی پرزهای روده، عبور باکتری‌ها و عفونت نکروز پانکراس می‌شود.',
        rationaleEn:
          'Prolonged NPO and early TPN promote intestinal mucosal atrophy, bacterial translocation, and infectious complications.',
      },
      {
        id: 'emergent_ercp_without_cholangitis',
        isCorrect: false,
        labelFa:
          'انجام ERCP اورژانسی در همان ۶ ساعت اول در غیاب کلانژیت یا انسداد پایدار مجرای صفراوی',
        labelEn:
          'Perform emergent ERCP within 6 hours despite absence of cholangitis or persistent biliary obstruction',
        rationaleFa:
          'در پانکراتیت صفراوی بدون کلانژیت، ERCP اورژانسی نفعی ندارد و خطر تشدید التهاب پانکراس را بالا می‌برد.',
        rationaleEn:
          'Early ERCP without cholangitis or persistent CBD obstruction does not improve outcomes and increases procedural risk.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر نرخ متعادل رینگر لاکتات (جلوگیری از کمپارتمان شکمی) و بسته کنترل درد/حمایت ارگان‌ها',
      modeLabelEn:
        'Dual Titration: Moderate Lactated Ringer’s Rate & Analgesia / Organ Support',
      primaryMetricLabelFa: 'هماتوکریت (۱۲ ساعت)',
      primaryMetricLabelEn: '12h Hematocrit',
      primaryMetricShort: 'Hct',
      primaryMetricUnit: '%',
      primaryMetricDecimals: 0,
      primaryAxisMin: 30,
      primaryAxisMax: 56,
      primaryAxisMid: 43,
      baselinePrimaryMetric: 52,
      secondaryMetricLabelFa: 'برون‌ده ادراری (UOP)',
      secondaryMetricLabelEn: 'Hourly Urine Output',
      secondaryMetricShort: 'UOP',
      secondaryMetricUnit: 'mL/h',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 0,
      secondaryAxisMax: 130,
      secondaryAxisMid: 65,
      baselineSecondaryMetric: 18,
      clinicalIndexLabelFa: 'فشار داخل شکم (IAP)',
      clinicalIndexLabelEn: 'Intra-Abdominal Pressure',
      primaryControl: {
        labelFa: 'نرخ انفوزیون رینگر لاکتات (LR)',
        labelEn: 'Lactated Ringer’s Infusion Rate',
        unit: 'mL/h',
        min: 0,
        max: 500,
        step: 50,
        initial: 50,
        targetMin: 150,
        targetMax: 250,
        optimal: 200,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'کنترل درد و بسته حمایت ارگان‌ها',
        labelEn: 'Analgesia & Organ-Support Bundle',
        unit: '%',
        min: 0,
        max: 100,
        step: 10,
        initial: 20,
        targetMin: 70,
        targetMax: 90,
        optimal: 80,
        decimals: 0,
      },
      targetPrimaryMin: 39,
      targetPrimaryMax: 45,
      targetSecondaryMin: 45,
      targetSecondaryMax: 88,
      targetGoalFa:
        'رفع هموکانسنتراسیون (Hct به ۳۹–۴۵٪) و احیای ادرار (UOP به ۴۵–۸۸ mL/h) بدون عبور از سقف ایمن مایعات و بروز سندرم کمپارتمان شکمی (IAP < 20 mmHg)',
      targetGoalEn:
        'Resolve hemoconcentration (Hct 39–45%) and restore UOP (45–88 mL/h) while staying within moderate LR limits to avoid Abdominal Compartment Syndrome (IAP < 20)',
      lowPrimaryNoteFa:
        'هشدار اضافه‌بار مایعات و سندرم کمپارتمان شکمی (Hct < 39% · IAP ≥ 20)! تزریق افراطی رینگر لاکتات موجب نشت فضای سوم، ادم ریوی و افت دوباره ادرار شده است.',
      lowPrimaryNoteEn:
        'Fluid overload & Abdominal Compartment Syndrome alert (Hct < 39% · IAP ≥ 20)! Excessive LR triggers third-space edema and renal compression—reduce fluid rate!',
      targetNoteFa:
        'احیای طلایی WATERFALL! غلظت خون (Hct) اصلاح شد، برون‌ده ادراری در پنجره ایمن است و فشار داخل شکمی (IAP) کاملاً تحت کنترل باقی ماند.',
      targetNoteEn:
        'Optimal WATERFALL resuscitation! Hemoconcentration resolved, urine output is restored, and intra-abdominal pressure remains safely controlled.',
      highPrimaryNoteFa:
        'هموکانسنتراسیون پایدار (Hct > 45%): هیپوولمی و خطر نکروز ایسکمیک پانکراس بالاست؛ نرخ رینگر لاکتات را به ۱۵۰–۲۵۰ mL/h برسانید.',
      highPrimaryNoteEn:
        'Persistent hemoconcentration (Hct > 45%): hypovolemia threatens pancreatic necrosis—titrate Lactated Ringer’s toward 150–250 mL/h.',
      lowSecondaryNoteFa:
        'اُلیگوری پایدار (UOP < 45 mL/h): یا مایع‌درمانی ناکافی است و یا اضافه‌بار مایع (LR ≥ 350) با افزایش IAP کلیه‌ها را تحت فشار قرار داده است!',
      lowSecondaryNoteEn:
        'Persistent oliguria (UOP < 45 mL/h): either perfusion is under-resuscitated or fluid flooding (LR ≥ 350) has elevated IAP to compress the kidneys!',
      highSecondaryNoteFa:
        'دیورز بیش‌ازحد؛ نرخ مایع را در محدوده متعادل نگه دارید تا فشار فضای سوم بالا نرود.',
      highSecondaryNoteEn:
        'Excessive diuresis; keep moderate fluid guidance to prevent third-space overload.',
    },
    reassessmentPromptFa:
      'پس از مهار درد و پایداری همودینامیک در ۴۸ ساعت آینده، کدام اقدام برای پیشگیری از عود پانکراتیت صفراوی ضروری است؟',
    reassessmentPromptEn:
      'Once pain and organ perfusion stabilize over 48 hours, which definitive step prevents recurrent gallstone pancreatitis?',
    reassessmentOptions: [
      {
        id: 'early_enteral_diet_and_index_cholecystectomy',
        isCorrect: true,
        labelFa:
          'شروع تغذیه خوراکی/انترال کم‌چرب زودرس + برنامه‌ریزی کله‌سیستکتومی (برداشتن کیسه صفرا) در همان بستری (پس از فروکش التهاب حاد)',
        labelEn:
          'Initiate early oral/enteral feeding + schedule cholecystectomy during the same index admission once acute inflammation resolves',
        rationaleFa:
          'دقیق است! تغذیه روده‌ای زودرس عفونت نکروز را کم می‌کند و کله‌سیستکتومی در همان بستری از عود مکرر و مرگبار پانکراتیت صفراوی جلوگیری می‌نماید.',
        rationaleEn:
          'Correct! Early enteral feeding protects the gut barrier, and same-admission cholecystectomy drastically reduces recurrent biliary attacks.',
      },
      {
        id: 'defer_cholecystectomy_for_6_months',
        isCorrect: false,
        labelFa:
          'ترخیص بیمار بدون جراحی و تعویق ۶ ماهه کله‌سیستکتومی در تمام بیماران پانکراتیت صفراوی',
        labelEn:
          'Discharge without surgical planning and defer cholecystectomy for 6 months',
        rationaleFa:
          'تأخیر طولانی در کله‌سیستکتومی پس از پانکراتیت صفراوی خفیف/بهبودیافته با نرخ بالای عود تا ۳۰٪ در همان هفته‌های اول همراه است.',
        rationaleEn:
          'Deferring cholecystectomy exposes patients to up to 30% early recurrence of gallstone pancreatitis or cholangitis.',
      },
      {
        id: 'start_prophylactic_imipenem_for_14_days',
        isCorrect: false,
        labelFa:
          'شروع ۱۴ روز ایمی‌پنم وریدی با وجود نبود تب، گاز در پانکراس یا کشت مثبت',
        labelEn:
          'Start 14 days of IV imipenem despite no fever, gas, or positive cultures',
        rationaleFa:
          'آنتی‌بیوتیک تنها در صورت اثبات نکروز عفونی یا عفونت خارج‌پانکراسی (مانند کلانژیت) اندیکاسیون دارد.',
        rationaleEn:
          'Antibiotics are reserved strictly for proven infected necrosis or documented extrapancreatic infection.',
      },
    ],
    pearlFa:
      'در پانکراتیت حاد شدید، رینگر لاکتاتِ «متعادل و هدفمند» (پرهیز از سیلاب مایع و IAP ≥ 20)، تغذیه انترال زودرس و پرهیز از آنتی‌بیوتیک پروفیلاکتیک کلید حفظ ارگان‌هاست.',
    pearlEn:
      'In severe acute pancreatitis, moderate goal-directed Lactated Ringer’s (avoiding fluid flooding and ACS), early enteral nutrition, and avoiding prophylactic antibiotics protect organs.',
  },

  acute_ascending_cholangitis: {
    id: 'acute_ascending_cholangitis',
    code: 'GI-05',
    index: 4,
    category: 'pancreatobiliary',
    primarySystem: 'digestive',
    targetAnatomyId: 'gallbladder',
    targetScale: 'meso',
    titleFa: 'کلانژیت حاد صعودی شدید (پنتاد رینولدز · MAP 55 و بیلی‌روبین ۸٫۴)',
    titleEn: 'Severe Acute Ascending Cholangitis (Reynolds Pentad · MAP 55, TBIL 8.4)',
    subtitleFa: 'انسداد چرکی مجرای صفراوی · آنتی‌بیوتیک وسیع‌الطیف + ERCP اورژانسی',
    subtitleEn: 'Purulent Biliary Obstruction · Broad-Spectrum Antibiotics + Urgent ERCP',
    patientProfileFa:
      'بیمار ۶۸ ساله · تب ۳۹٫۶°C · یرقان (TBIL 8.4) · درد RUQ · شوک (MAP 55) · گیجی',
    patientProfileEn:
      '68-year-old · Temp 39.6°C · Jaundice (TBIL 8.4) · RUQ Pain · Shock (MAP 55) · Confusion',
    clinicalSummaryFa:
      'بیمار مسن با پنتاد کامل رینولدز (تب ۳۹٫۶، زردی شدید با بیلی‌روبین کل ۸٫۴، درد ربع فوقانی راست، شوک با MAP 55 و اختلال هوشیاری) مراجعه کرده است. سونوگرافی بالینی اتساع ۱۳ میلی‌متری مجرای مشترک صفراوی (CBD) و سنگ گیرکرده در دیستال آن را نشان می‌دهد (کلانژیت درجه ۳ توکیو).',
    clinicalSummaryEn:
      'Older adult presents with full Reynolds pentad: fever 39.6°C, jaundice (total bilirubin 8.4 mg/dL), RUQ pain, septic shock (MAP 55), and confusion. Bedside ultrasound confirms a 13 mm dilated common bile duct (CBD) with an impacted distal stone (Tokyo Grade III cholangitis).',
    telemetryValues: [
      {
        id: 'map',
        labelFa: 'فشار متوسط (MAP)',
        labelEn: 'Arterial MAP',
        value: '55',
        unit: 'mmHg',
        reference: '65–85',
        status: 'critical',
      },
      {
        id: 'tbil',
        labelFa: 'بیلی‌روبین کل (TBIL)',
        labelEn: 'Total Bilirubin',
        value: '8.4',
        unit: 'mg/dL',
        reference: '0.2–1.2',
        status: 'critical',
      },
      {
        id: 'temp',
        labelFa: 'دمای مرکزی',
        labelEn: 'Core Temp',
        value: '39.6',
        unit: '°C',
        reference: '36.5–37.5',
        status: 'critical',
      },
      {
        id: 'cbd',
        labelFa: 'قطر مجرای CBD',
        labelEn: 'CBD Diameter',
        value: '13',
        unit: 'mm',
        reference: '< 7 mm',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا در کلانژیت حاد صعودی شدید (درجه ۳ با شوک سپتیک)، تزریق آنتی‌بیوتیک وریدی «به‌تنهایی» بدون دکمپرسیون فوری صفراوی (ERCP) با شکست درمان و مرگ‌ومیر بالا همراه است؟',
    interpretationPromptEn:
      'Why do IV antibiotics ALONE without urgent biliary decompression (ERCP) frequently fail in Tokyo Grade III acute ascending cholangitis?',
    interpretationOptions: [
      {
        id: 'high_biliary_pressure_blocks_antibiotic_and_drives_bacteremia',
        isCorrect: true,
        labelFa:
          'فشار بالای مجرای مسدودشده (> 25 cmH₂O) هم ترشح صفراوی آنتی‌بیوتیک‌ها را مسدود می‌کند و هم با رفلکس صفراوی-وریدی (Cholangiovenous Reflux)، باکتری‌های چرکی را پیوسته به جریان خون پمپ می‌نماید',
        labelEn:
          'Elevated intraductal pressure (> 25 cmH₂O) blocks biliary antibiotic excretion and drives continuous cholangiovenous reflux of purulent bacteria straight into the bloodstream',
        rationaleFa:
          'دقیق است! تا زمانی که فشار مجرای صفراوی با ERCP (اسفنکتروتومی/استنت یا برداشتن سنگ) تخلیه نشود، منبع چرکی تحت فشار، شوک سپتیک را مدام تغذیه می‌کند.',
        rationaleEn:
          'Exact! Without source control via urgent ERCP drainage, pressurized infected bile keeps seeding systemic bacteremia and refractory shock.',
      },
      {
        id: 'cholangitis_is_purely_viral_inflammation',
        isCorrect: false,
        labelFa:
          'کلانژیت حاد صعودی یک التهاب ویروسی خودبه‌خودمحدود است و به مداخله صفراوی نیاز ندارد',
        labelEn:
          'Acute ascending cholangitis is a self-limited viral inflammation needing no drainage',
        rationaleFa:
          'کلانژیت حاد یک عفونت باکتریایی شدید (معمولاً E. coli، کلبسیلا، انتروکوک و بی‌هوازی‌ها) روی بستر انسداد مکانیکی است و اورژانس حیاتی محسوب می‌شود.',
        rationaleEn:
          'Ascending cholangitis is a life-threatening polymicrobial bacterial infection behind mechanical obstruction requiring emergent decompression.',
      },
      {
        id: 'oral_ursodiol_dissolves_stone_in_6_hours',
        isCorrect: false,
        labelFa:
          'تجویز خوراکی اورسودئوکسی‌کولیک اسید (UDCA) سنگ گیرکرده در CBD را ظرف ۶ ساعت حل می‌کند',
        labelEn:
          'Oral ursodiol dissolves an impacted common bile duct stone within 6 hours',
        rationaleFa:
          'UDCA ماه‌ها زمان می‌برد و هیچ نقشی در رفع انسداد حاد چرکی کلانژیت ندارد.',
        rationaleEn:
          'Ursodiol takes months and has zero role in acute purulent biliary obstruction.',
      },
    ],
    strategyPromptFa:
      'کدام پروتکل فوری بیشترین نجات‌بخشی را در کلانژیت حاد درجه ۳ (پنتاد رینولدز) ایجاد می‌کند؟',
    strategyPromptEn:
      'Select the definitive emergent protocol for Tokyo Grade III Acute Ascending Cholangitis (Reynolds Pentad):',
    strategyOptions: [
      {
        id: 'sepsis_resus_broad_abx_urgent_ercp_drainage',
        isCorrect: true,
        labelFa:
          'کشت خون + آنتی‌بیوتیک وسیع‌الطیف با پوشش گرم‌منفی/بی‌هوازی (پیپراسیلین-تازوباکتام یا سفپیم + مترونیدازول) + احیای همودینامیک/نورآدرنالین + دکمپرسیون فوری ERCP (< 24h)',
        labelEn:
          'Blood cultures + broad-spectrum biliary-penetrating IV antibiotics (Pip-Tazo or Cefepime + Metronidazole) + sepsis resuscitation/norepinephrine + urgent ERCP decompression (< 24h)',
        rationaleFa:
          'انتخاب طلایی! ترکیب پوشش سریع آنتی‌بیوتیکی، حمایت فشار خون و تخلیه فوری چرک از CBD با ERCP، چرخه رفلکس صفراوی-وریدی و شوک سپتیک را می‌شکند.',
        rationaleEn:
          'Gold standard! Combining empiric Gram-negative/anaerobic antibiotics, shock resuscitation, and urgent ERCP breaks cholangiovenous sepsis.',
      },
      {
        id: 'antibiotics_alone_elective_ercp_next_week',
        isCorrect: false,
        labelFa:
          'درمان با آنتی‌بیوتیک خوراکی و موکول کردن ERCP به هفته آینده به‌صورت سرپایی',
        labelEn:
          'Oral antibiotics alone with elective outpatient ERCP scheduled next week',
        rationaleFa:
          'تأخیر در دکمپرسیون صفراوی در کلانژیت درجه ۳ با شوک سپتیک، مرگ‌ومیر را به‌شدت افزایش می‌دهد.',
        rationaleEn:
          'Delaying biliary decompression in Grade III cholangitis with septic shock dramatically increases mortality.',
      },
      {
        id: 'emergent_open_laparotomy_before_antibiotics',
        isCorrect: false,
        labelFa:
          'انتقال فوری به اتاق عمل جراحی باز شکم بدون تزریق آنتی‌بیوتیک یا تلاش برای ERCP',
        labelEn:
          'Immediate open surgical laparotomy without IV antibiotics or ERCP attempt',
        rationaleFa:
          'جراحی باز در شوک کلانژیت مرگ‌ومیر بسیار بالایی دارد؛ ERCP آندوسکوپیک (و در صورت عدم امکان، درناژ پوستی PTBD) استاندارد طلایی است.',
        rationaleEn:
          'Open surgery in septic cholangitis carries extreme mortality; ERCP (or PTBD if ERCP fails) is first-line source control.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر بسته آنتی‌بیوتیک وسیع‌الطیف/احیای سپسیس و دکمپرسیون صفراوی ERCP',
      modeLabelEn:
        'Dual Titration: Broad-Spectrum IV Antibiotics / Shock Resus & Urgent ERCP Decompression',
      primaryMetricLabelFa: 'فشار متوسط (MAP)',
      primaryMetricLabelEn: '12h Arterial MAP',
      primaryMetricShort: 'MAP',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 40,
      primaryAxisMax: 105,
      primaryAxisMid: 72,
      baselinePrimaryMetric: 55,
      secondaryMetricLabelFa: 'بیلی‌روبین کل (TBIL)',
      secondaryMetricLabelEn: 'Total Bilirubin',
      secondaryMetricShort: 'TBIL',
      secondaryMetricUnit: 'mg/dL',
      secondaryMetricDecimals: 1,
      secondaryAxisMin: 0.5,
      secondaryAxisMax: 10.0,
      secondaryAxisMid: 5.2,
      baselineSecondaryMetric: 8.4,
      clinicalIndexLabelFa: 'فشار مجرای CBD',
      clinicalIndexLabelEn: 'Biliary Duct Pressure',
      primaryControl: {
        labelFa: 'آنتی‌بیوتیک وسیع‌الطیف و احیای شوک',
        labelEn: 'IV Antibiotics & Sepsis Resuscitation',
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
      secondaryControl: {
        labelFa: 'تخلیه و دکمپرسیون صفراوی ERCP',
        labelEn: 'Urgent ERCP Biliary Decompression',
        unit: '%',
        min: 0,
        max: 100,
        step: 10,
        initial: 0,
        targetMin: 70,
        targetMax: 90,
        optimal: 80,
        decimals: 0,
      },
      targetPrimaryMin: 68,
      targetPrimaryMax: 84,
      targetSecondaryMin: 2.6,
      targetSecondaryMax: 4.8,
      targetGoalFa:
        'بازگرداندن MAP به ۶۸–۸۴ mmHg و تخلیه بیلی‌روبین به ۲٫۶–۴٫۸ mg/dL از طریق ترکیب هم‌زمان آنتی‌بیوتیک/احیا و دکمپرسیون ERCP (بدون انسداد باقی‌مانده مجرا)',
      targetGoalEn:
        'Restore MAP into 68–84 mmHg and decompress Total Bilirubin into 2.6–4.8 mg/dL by pairing broad-spectrum resuscitation with urgent ERCP biliary drainage',
      lowPrimaryNoteFa:
        'شوک سپتیک مقاوم (MAP < 68 mmHg)! بدون تخلیه فوری مجرای مسدودشده (ERCP ≥ 50%) و احیای کافی، رفلکس باکتری‌های چرکی مانع بالا آمدن فشار خون می‌شود.',
      lowPrimaryNoteEn:
        'Refractory biliary septic shock (MAP < 68 mmHg)! Without urgent ERCP decompression (≥ 50%) plus antibiotics/resuscitation, trapped pus sustains hypotension.',
      targetNoteFa:
        'کلانژیت شدید مهار شد! دکمپرسیون ERCP فشار مجرای صفراوی را شکسته، بیلی‌روبین در مسیر افت ایمن قرار گرفته و همودینامیک (MAP) تثبیت شد.',
      targetNoteEn:
        'Severe cholangitis controlled! ERCP decompression relieved intraductal pressure, bilirubin is clearing smoothly, and MAP is stabilized.',
      highPrimaryNoteFa:
        'فشار خون بیش‌ازحد بالا (MAP > 84 mmHg): دوز وازوپرسور را پس از دکمپرسیون موفق ERCP تعدیل کنید.',
      highPrimaryNoteEn:
        'Excessive MAP (> 84 mmHg): de-escalate vasopressors once ERCP source control takes effect.',
      lowSecondaryNoteFa:
        'پاک‌سازی سریع بیلی‌روبین؛ مراقب عوارض پانکراتیت پس از ERCP و پایش هموگلوبین باشید.',
      lowSecondaryNoteEn:
        'Rapid bilirubin clearance; monitor for post-ERCP pancreatitis and bleeding.',
      highSecondaryNoteFa:
        'انسداد صفراوی و کلستاز شدید پایدار (TBIL > 4.8 mg/dL)! آنتی‌بیوتیک به‌تنهایی مجرای تحت فشار را باز نمی‌کند؛ دکمپرسیون ERCP را اجرا کنید!',
      highSecondaryNoteEn:
        'Trapped biliary obstruction (TBIL > 4.8 mg/dL)! Antibiotics alone cannot relieve pressurized purulent bile—activate urgent ERCP decompression!',
    },
    reassessmentPromptFa:
      'پس از تخلیه موفق چرک با استنت صفراوی در ERCP و بهبود شوک، مدت استاندارد ادامه آنتی‌بیوتیک پس از کنترل منبع چقدر است؟',
    reassessmentPromptEn:
      'After successful ERCP biliary source control and shock resolution, what is the guideline-recommended antibiotic course and follow-up?',
    reassessmentOptions: [
      {
        id: 'tailor_abx_4_to_7_days_and_plan_cholecystectomy',
        isCorrect: true,
        labelFa:
          'تنظیم آنتی‌بیوتیک بر اساس کشت خون به مدت ۴ تا ۷ روز پس از کنترل منبع ERCP + برنامه‌ریزی کله‌سیستکتومی الکتیو (و خروج استنت) پس از رفع عفونت',
        labelEn:
          'De-escalate antibiotics by blood cultures for 4–7 days post-source control + schedule definitive cholecystectomy and stent removal once recovered',
        rationaleFa:
          'دقیق است! با دکمپرسیون مؤثر ERCP، یک دوره ۴ تا ۷ روزه آنتی‌بیوتیک هدفمند برای مهار باکتریمی کافی است و کله‌سیستکتومی از کلانژیت بعدی پیشگیری می‌کند.',
        rationaleEn:
          'Correct! Once biliary drainage achieves source control, 4–7 days of culture-guided antibiotics clears bacteremia and elective cholecystectomy prevents relapse.',
      },
      {
        id: 'leave_plastic_stent_permanently_forever',
        isCorrect: false,
        labelFa:
          'رها کردن استنت پلاستیکی صفراوی به‌صورت دائمی بدون پیگیری تا آخر عمر',
        labelEn:
          'Leave the temporary plastic biliary stent in permanently without follow-up',
        rationaleFa:
          'استنت پلاستیکی طی ۳ ماه دچار گرفتگی و بیوفیلم باکتریایی شده و باعث بازگشت کلانژیت شدید می‌شود.',
        rationaleEn:
          'Plastic stents occlude within ~3 months and precipitate severe recurrent cholangitis if not removed or exchanged.',
      },
      {
        id: 'stop_antibiotics_after_12_hours_if_afebrile',
        isCorrect: false,
        labelFa:
          'قطع کامل آنتی‌بیوتیک ۱۲ ساعت پس از ERCP به محض کاهش موقت تب',
        labelEn:
          'Stop all antibiotics 12 hours after ERCP as soon as fever dips',
        rationaleFa:
          'در کلانژیت شدید با باکتریمی، قطع ۱۲ ساعته آنتی‌بیوتیک خطر عود سپسیس و آبسه کبدی را به‌شدت افزایش می‌دهد.',
        rationaleEn:
          'Stopping antibiotics at 12 hours in bacteremic cholangitis risks septic relapse and pyogenic liver abscess.',
      },
    ],
    pearlFa:
      'در کلانژیت حاد صعودی (پنتاد رینولدز)، «آنتی‌بیوتیک بدون درناژ کافی نیست»: با ترکیب آنتی‌بیوتیک وسیع‌الطیف و ERCP اورژانسی، فشار مجرای چرکی و رفلکس باکتریایی به خون را بشکنید.',
    pearlEn:
      'In severe ascending cholangitis (Reynolds pentad), antibiotics alone cannot decompress pressurized pus—pair broad-spectrum IV therapy with urgent ERCP source control.',
  },
};

export const HEPATOLOGY_GI_CASE_LIST: readonly HepatologyGiCaseSpec[] =
  HEPATOLOGY_GI_CASE_IDS.map((id) => HEPATOLOGY_GI_CASES[id]);

export function getHepatologyGiCaseSpec(
  caseId: HepatologyGiCaseId,
): HepatologyGiCaseSpec {
  return HEPATOLOGY_GI_CASES[caseId];
}

export function createInitialClinicalHepatologyGiState(): ClinicalHepatologyGiState {
  return {
    view: 'hub',
    activeCaseId: null,
    activeRun: null,
    lastResult: null,
    caseResults: {},
  };
}

function roundTo(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

function clampControlValue(
  control: HepatologyGiControlSpec,
  raw: number,
): number {
  if (!Number.isFinite(raw)) return control.initial;
  const clamped = Math.min(control.max, Math.max(control.min, raw));
  const steps = Math.round((clamped - control.min) / control.step);
  return roundTo(
    Math.min(control.max, Math.max(control.min, control.min + steps * control.step)),
    control.decimals,
  );
}

/**
 * Deterministic 12-hour dual-channel GI & Hepatology physiological simulator.
 * Computes coupled primary & secondary trajectories and clinical safety indices
 * (over-transfusion HVPG surge, lactulose hypernatremia, NAPQI detoxification,
 * WATERFALL abdominal compartment syndrome IAP, and obstructed-CBD biliary pressure).
 */
export function simulateHepatologyGiTelemetry(
  spec: HepatologyGiCaseSpec,
  rawPrimary: number,
  rawSecondary: number,
): HepatologyGiTelemetrySimulation {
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
  let clinicalIndexText = '—';
  let extraHazard = false;

  if (spec.id === 'variceal_gi_bleed') {
    // Primary control: Packed RBC Transfusion (0..6 units, opt 2)
    // Secondary control: IV Octreotide Infusion (0..100 mcg/h, opt 50)
    const overTransfused = primaryControlValue >= 4;
    const bleedLoss = Math.max(0, 0.8 - secondaryControlValue * 0.012);
    predictedPrimaryMetric = roundTo(
      Math.max(
        5.2,
        Math.min(11.8, 6.8 + primaryControlValue * 0.72 - bleedLoss),
      ),
      1,
    );
    // At opt (2, 50): 6.8 + 1.44 - 0.20 = 8.0 g/dL (target 7.3-8.8)

    const portalVolumeSurge = overTransfused
      ? 1.8 + (primaryControlValue - 3) * 4.5
      : primaryControlValue * 0.6;
    const octreotideDrop = secondaryControlValue * 0.19;
    predictedSecondaryMetric = roundTo(
      Math.max(7, Math.min(27, 21 - octreotideDrop + portalVolumeSurge)),
      0,
    );
    // At opt (2, 50): 21 - 9.5 + 1.2 = 13 mmHg (target 10-15)
    // At (4, 50): 21 - 9.5 + 6.3 = 18 mmHg (OVER-TRANSFUSION HVPG SURGE!)

    clinicalIndexText = overTransfused
      ? 'HVPG SURGE!'
      : secondaryControlValue >= 40
        ? 'Portal Controlled'
        : 'High Portal Flow';
    extraHazard = overTransfused || secondaryControlValue < 30;
  } else if (spec.id === 'hepatic_encephalopathy') {
    // Primary control: Lactulose Doses per 12h (0..6, opt 3)
    // Secondary control: Hydration/K+ & Rifaximin Bundle (0..100%, opt 80)
    const nh3Drop = primaryControlValue * 18 + secondaryControlValue * 0.44;
    predictedPrimaryMetric = roundTo(
      Math.max(22, Math.min(165, 148 - nh3Drop)),
      0,
    );
    // At opt (3, 80): 148 - (54 + 35.2) = 59 µmol/L (target 40-72)

    const predictedNa = roundTo(
      Math.max(
        131,
        Math.min(
          158,
          137 + primaryControlValue * 2.4 - secondaryControlValue * 0.06,
        ),
      ),
      0,
    );
    // At opt (3, 80): 137 + 7.2 - 4.8 = 139 mEq/L
    // At (6, 20): 137 + 14.4 - 1.2 = 150 mEq/L (OVER-CATHARSIS HYPERNATREMIA!)

    const dehydrPenalty = predictedNa > 147 ? (predictedNa - 147) * 0.55 : 0;
    predictedSecondaryMetric = roundTo(
      Math.max(
        6,
        Math.min(
          15,
          9 + (148 - predictedPrimaryMetric) * 0.055 - dehydrPenalty,
        ),
      ),
      0,
    );
    // At opt (3, 80): 9 + 89 * 0.055 = 14 (target 13-15)

    clinicalIndexText = `Na⁺ ${predictedNa} mEq/L${predictedNa > 147 ? '!' : ''}`;
    extraHazard =
      primaryControlValue >= 5 ||
      predictedNa > 147 ||
      secondaryControlValue < 60;
  } else if (spec.id === 'acetaminophen_alf') {
    // Primary control: IV NAC Load (0..300 mg/kg, opt 150)
    // Secondary control: IV Dextrose D10W Rate (0..200 mL/h, opt 100)
    const nacEffect = Math.min(200, primaryControlValue) * 0.0082;
    const supportEffect = secondaryControlValue >= 60 ? 0.15 : 0;
    predictedPrimaryMetric = roundTo(
      Math.max(1.1, Math.min(4.4, 3.4 - nacEffect - supportEffect)),
      1,
    );
    // At opt (150, 100): 3.4 - 1.23 - 0.15 = 2.0 (target 1.7-2.4)

    predictedSecondaryMetric = roundTo(
      Math.max(
        42,
        Math.min(
          235,
          54 +
            secondaryControlValue * 0.72 +
            (primaryControlValue >= 100 ? 6 : 0),
        ),
      ),
      0,
    );
    // At opt (150, 100): 54 + 72 + 6 = 132 mg/dL (target 100-155)

    const anaphylactoid = primaryControlValue > 225;
    clinicalIndexText = anaphylactoid
      ? 'Anaphylactoid!'
      : primaryControlValue >= 125
        ? 'NAPQI Cleared'
        : 'NAPQI Toxic';
    extraHazard = primaryControlValue < 100 || anaphylactoid;
  } else if (spec.id === 'severe_acute_pancreatitis') {
    // Primary control: Lactated Ringer's Rate (0..500 mL/h, opt 200)
    // Secondary control: Analgesia & Organ-Support Bundle (0..100%, opt 80)
    predictedPrimaryMetric = roundTo(
      Math.max(
        31,
        Math.min(
          55,
          52 - primaryControlValue * 0.044 - secondaryControlValue * 0.015,
        ),
      ),
      0,
    );
    // At opt (200, 80): 52 - 8.8 - 1.2 = 42% (target 39-45)

    const iap = roundTo(
      Math.max(
        8,
        Math.min(
          28,
          9 +
            (primaryControlValue > 250
              ? 3 + (primaryControlValue - 250) * 0.09
              : primaryControlValue * 0.012),
        ),
      ),
      0,
    );
    // At opt (200): 11 mmHg; at 350: 21 mmHg (ABDOMINAL COMPARTMENT SYNDROME!)
    const acsUopDrop = iap >= 20 ? (iap - 18) * 5.5 : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(
        6,
        Math.min(
          125,
          18 +
            Math.min(250, primaryControlValue) * 0.16 +
            secondaryControlValue * 0.22 -
            acsUopDrop,
        ),
      ),
      0,
    );
    // At opt (200, 80): 18 + 32 + 17.6 = 68 mL/h (target 45-88)

    clinicalIndexText = `IAP ${iap} mmHg${iap >= 20 ? '!' : ''}`;
    extraHazard =
      primaryControlValue >= 350 || iap >= 20 || secondaryControlValue < 60;
  } else {
    // acute_ascending_cholangitis
    // Primary control: IV Antibiotics & Sepsis Resuscitation (0..100%, opt 80)
    // Secondary control: Urgent ERCP Biliary Decompression (0..100%, opt 80)
    const biliaryPressure = roundTo(
      Math.max(10, Math.min(38, 35 - secondaryControlValue * 0.26)),
      0,
    );
    const obstructedPenalty =
      secondaryControlValue < 50 ? (50 - secondaryControlValue) * 0.22 : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(
        44,
        Math.min(
          102,
          55 +
            primaryControlValue * 0.2 +
            secondaryControlValue * 0.065 -
            obstructedPenalty,
        ),
      ),
      0,
    );
    // At opt (80, 80): 55 + 16 + 5.2 = 76 mmHg (target 68-84)
    // At (100, 0) [no ERCP]: 55 + 20 - 11 = 64 mmHg (still hypotensive!)

    predictedSecondaryMetric = roundTo(
      Math.max(
        0.8,
        Math.min(
          9.6,
          8.4 - secondaryControlValue * 0.056 - primaryControlValue * 0.004,
        ),
      ),
      1,
    );
    // At opt (80, 80): 8.4 - 4.48 - 0.32 = 3.6 mg/dL (target 2.6-4.8)

    clinicalIndexText =
      secondaryControlValue < 50
        ? 'DUCT TRAPPED!'
        : `CBD ${biliaryPressure} cmH₂O`;
    extraHazard = secondaryControlValue < 50 || primaryControlValue < 60;
  }

  let primaryZone: GiPrimaryZone = 'target';
  if (predictedPrimaryMetric < spec.titration.targetPrimaryMin) {
    primaryZone = 'low_hazard';
  } else if (predictedPrimaryMetric > spec.titration.targetPrimaryMax) {
    primaryZone = 'high_hazard';
  }

  let secondaryZone: GiSecondaryZone = 'target';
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

  // Build deterministic 12-hour dual-channel telemetry curves (25 samples: 0h..12h)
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

export function openHepatologyGiCase(
  state: ClinicalHepatologyGiState,
  caseId: HepatologyGiCaseId,
): ClinicalHepatologyGiState {
  const spec = getHepatologyGiCaseSpec(caseId);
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

export function submitHepatologyGiInterpretation(
  state: ClinicalHepatologyGiState,
  optionId: string,
): ClinicalHepatologyGiState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getHepatologyGiCaseSpec(run.caseId);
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

export function submitHepatologyGiStrategy(
  state: ClinicalHepatologyGiState,
  optionId: string,
): ClinicalHepatologyGiState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getHepatologyGiCaseSpec(run.caseId);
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

export function setHepatologyGiPrimary(
  state: ClinicalHepatologyGiState,
  rawValue: number,
): ClinicalHepatologyGiState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getHepatologyGiCaseSpec(run.caseId);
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

export function setHepatologyGiSecondary(
  state: ClinicalHepatologyGiState,
  rawValue: number,
): ClinicalHepatologyGiState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getHepatologyGiCaseSpec(run.caseId);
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

export function selectHepatologyGiReassessment(
  state: ClinicalHepatologyGiState,
  optionId: string,
): ClinicalHepatologyGiState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getHepatologyGiCaseSpec(run.caseId);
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

export function submitHepatologyGiStabilization(
  state: ClinicalHepatologyGiState,
): ClinicalHepatologyGiState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }

  const spec = getHepatologyGiCaseSpec(run.caseId);
  const sim = simulateHepatologyGiTelemetry(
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
          'هر دو شاخص گوارشی و کبدی در پنجره ایمن تثبیت شدند! پیش از ثبت نهایی، پروتکل پیگیری بالینی را نیز انتخاب کنید.',
        feedbackEn:
          'Both GI and hepatic telemetry channels are inside the safe window! Select the follow-up clinical surveillance protocol before confirming.',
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
  const giPrecisionPercent = Math.max(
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
    Math.round(giPrecisionPercent * 1.4) +
    timeBonus -
    totalMistakes * 65;
  const score = Math.max(250, Math.min(1000, rawScore));

  let stars: 1 | 2 | 3 = 1;
  if (totalMistakes === 0 && giPrecisionPercent >= 85) {
    stars = 3;
  } else if (totalMistakes <= 2 && interpretationAccuracyPercent >= 70) {
    stars = 2;
  }

  const result: HepatologyGiCaseResult = {
    caseId: run.caseId,
    score,
    stars,
    diagnosticMistakes: run.diagnosticMistakes,
    titrationMistakes: run.titrationMistakes,
    interpretationAccuracyPercent,
    giPrecisionPercent,
    finalPrimaryValue: sim.predictedPrimaryMetric,
    finalPrimaryLabel: spec.titration.primaryMetricShort,
    finalPrimaryUnit: spec.titration.primaryMetricUnit,
    finalSecondaryValue: sim.predictedSecondaryMetric,
    finalSecondaryLabel: spec.titration.secondaryMetricShort,
    finalSecondaryUnit: spec.titration.secondaryMetricUnit,
    elapsedSeconds: run.elapsedSeconds,
  };

  const prevBest = state.caseResults[run.caseId];
  const mergedBest: HepatologyGiCaseResult =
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

export function tickHepatologyGiCase(
  state: ClinicalHepatologyGiState,
  deltaSeconds: number,
): ClinicalHepatologyGiState {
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

export function returnToHepatologyGiHub(
  state: ClinicalHepatologyGiState,
): ClinicalHepatologyGiState {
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

export function openHepatologyGiCompleteView(
  state: ClinicalHepatologyGiState,
): ClinicalHepatologyGiState {
  const summary = computeClinicalHepatologyGiSummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalHepatologyGiSummary(
  state: ClinicalHepatologyGiState,
): ClinicalHepatologyGiSummary {
  const totalCases = HEPATOLOGY_GI_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let giPrecSum = 0;

  for (const id of HEPATOLOGY_GI_CASE_IDS) {
    const res = state.caseResults[id];
    if (res) {
      completedCount += 1;
      totalStars += res.stars;
      totalScore += res.score;
      interpAccSum += res.interpretationAccuracyPercent;
      giPrecSum += res.giPrecisionPercent;
    }
  }

  const averageInterpretationAccuracy =
    completedCount > 0 ? Math.round(interpAccSum / completedCount) : 0;
  const averageGiPrecision =
    completedCount > 0 ? Math.round(giPrecSum / completedCount) : 0;
  const isComplete = completedCount === totalCases;

  let rank: HepatologyGiRank = 'gi_intern';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'chief_gastroenterologist';
  } else if (isComplete && totalStars >= 11) {
    rank = 'gi_specialist';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'hepatology_fellow';
  }

  return {
    completedCount,
    totalCases,
    isComplete,
    totalStars,
    maxStars,
    totalScore,
    averageInterpretationAccuracy,
    averageGiPrecision,
    rank,
  };
}
