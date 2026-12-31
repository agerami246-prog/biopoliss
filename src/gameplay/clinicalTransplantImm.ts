import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const TRANSPLANT_IMM_CASE_IDS = [
  'acute_renal_amr_rejection',
  'liver_allograft_hat_ischemia',
  'heart_transplant_pgd_denervated',
  'cni_neurotoxicity_pres_tma',
  'opportunistic_cmv_pneumonitis',
] as const;

export type TransplantImmCaseId = (typeof TRANSPLANT_IMM_CASE_IDS)[number];

export type TransplantImmCategory =
  | 'allograft_rejection'
  | 'vascular_graft'
  | 'immunosuppression_toxicity'
  | 'opportunistic_infection';

export type TransplantImmFilterCategory = 'all' | TransplantImmCategory;

export type TransplantImmView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type TransplantImmStep =
  | 'interpretation'
  | 'strategy'
  | 'stabilization';

export type TransplantPrimaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type TransplantSecondaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type TransplantImmRank =
  | 'transplant_intern'
  | 'allograft_fellow'
  | 'immunogenetics_director'
  | 'chief_transplant_physician';

export interface TransplantTelemetryMetric {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface TransplantOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface TransplantControlSpec {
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

export interface TransplantTitrationSpec {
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
  primaryControl: TransplantControlSpec;
  secondaryControl: TransplantControlSpec;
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

export interface TransplantImmCaseSpec {
  id: TransplantImmCaseId;
  code: string;
  index: number;
  category: TransplantImmCategory;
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
  telemetryValues: readonly TransplantTelemetryMetric[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly TransplantOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly TransplantOptionSpec[];
  titration: TransplantTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly TransplantOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActiveTransplantImmRun {
  caseId: TransplantImmCaseId;
  step: TransplantImmStep;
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

export interface TransplantImmCaseResult {
  caseId: TransplantImmCaseId;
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

export interface ClinicalTransplantImmState {
  view: TransplantImmView;
  activeCaseId: TransplantImmCaseId | null;
  activeRun: ActiveTransplantImmRun | null;
  lastResult: TransplantImmCaseResult | null;
  caseResults: Partial<Record<TransplantImmCaseId, TransplantImmCaseResult>>;
}

export interface ClinicalTransplantImmSummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageStabilizationPrecision: number;
  rank: TransplantImmRank;
}

export interface TransplantTelemetrySimulation {
  primaryControlValue: number;
  secondaryControlValue: number;
  predictedPrimaryMetric: number;
  predictedSecondaryMetric: number;
  clinicalIndexText: string;
  primaryZone: TransplantPrimaryZone;
  secondaryZone: TransplantSecondaryZone;
  extraHazard: boolean;
  graftAtRisk: boolean;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  primaryPoints: readonly { h: number; value: number }[];
  secondaryPoints: readonly { h: number; value: number }[];
}

export const TRANSPLANT_IMM_CASES: Record<
  TransplantImmCaseId,
  TransplantImmCaseSpec
> = {
  acute_renal_amr_rejection: {
    id: 'acute_renal_amr_rejection',
    code: 'TX-01',
    index: 0,
    category: 'allograft_rejection',
    primarySystem: 'urinary',
    targetAnatomyId: 'glomerulus',
    targetScale: 'micro',
    titleFa:
      'رد حاد با واسطه آنتی‌بادی (AMR) در پیوند کلیه — پلاسمافرز، IVIG و مهار سمیت تاکرولیموس (DSA 14.2k · eGFR 21)',
    titleEn:
      'Acute Antibody-Mediated Rejection (AMR) of Kidney Allograft — PLEX, IVIG & Tacrolimus CNI Guard (DSA 14.2k, eGFR 21)',
    subtitleFa:
      'پاکسازی آنتی‌بادی اختصاصی اهداکننده (DSA) با پلاسمافرز (PLEX) + IVIG پس از آفرزیس + تیتراسیون دقیق تاکرولیموس بدون وازوکانستریکشن کلیوی',
    subtitleEn:
      'Donor-Specific Anti-HLA Antibody (DSA) Clearance via PLEX + Post-Apheresis IVIG + Narrow-Window Tacrolimus Trough Titration',
    patientProfileFa:
      'مرد ۴۱ ساله · روز ۱۱ پس از پیوند کلیه · اولیگوری ناگهانی · کراتینین 3.9 mg/dL · بیوپسی C4d مثبت + کاپیلاریت پری‌توبولار · DSA MFI 14,200',
    patientProfileEn:
      '41yo Male · Day 11 Post-Kidney Transplant · Sudden Oliguria · Cr 3.9 mg/dL · Biopsy C4d+ Peritubular Capillaritis · DSA MFI 14,200',
    clinicalSummaryFa:
      'بیمار ۴۱ ساله در روز یازدهم پس از پیوند کلیه دچار افت شدید برون‌ده ادراری و افزایش کراتینین از ۱٫۴ به ۳٫۹ mg/dL شده است. بیوپسی آلوگرافت رسوب خطی C4d در مویرگ‌های پری‌توبولار و میکروترومبوز اندوتلیال را با تیتر بالای آنتی‌بادی ضد HLA اهداکننده (DSA 14.2k MFI) تایید می‌کند. دوز ناکافی ایمونوساپرشن رد پیوند را تشدید و دوز بیش از حد تاکرولیموس باعث وازوکانستریکشن شریانچه آوران و سمیت کلیوی می‌شود.',
    clinicalSummaryEn:
      'A 41-year-old kidney transplant recipient develops abrupt oliguria on post-op day 11 with serum creatinine rising from 1.4 to 3.9 mg/dL. Allograft biopsy confirms linear C4d deposition in peritubular capillaries with microvascular inflammation and high-titer anti-HLA donor-specific antibodies (DSA 14.2k MFI). Under-dosing permits complement-mediated graft loss, while excessive tacrolimus triggers afferent arteriolar vasospasm and CNI nephrotoxicity.',
    telemetryValues: [
      {
        id: 'dsa',
        labelFa: 'بار آنتی‌بادی اهداکننده (DSA)',
        labelEn: 'Donor-Specific Antibody (DSA)',
        value: '14.2',
        unit: 'kMFI',
        reference: '< 3.0',
        status: 'critical',
      },
      {
        id: 'egfr',
        labelFa: 'فیلتراسیون گلومرولی پیوند (eGFR)',
        labelEn: 'Allograft eGFR',
        value: '21',
        unit: 'mL/min',
        reference: '45–75',
        status: 'critical',
      },
      {
        id: 'creatinine',
        labelFa: 'کراتینین سرم',
        labelEn: 'Serum Creatinine',
        value: '3.9',
        unit: 'mg/dL',
        reference: '0.9–1.5',
        status: 'critical',
      },
      {
        id: 'tacrolimus',
        labelFa: 'سطح تراف تاکرولیموس',
        labelEn: 'Tacrolimus Trough',
        value: '4.6',
        unit: 'ng/mL',
        reference: '8.5–11.5',
        status: 'caution',
      },
      {
        id: 'c4d',
        labelFa: 'رنگ‌آمیزی بیوپسی C4d',
        labelEn: 'Biopsy C4d Staining',
        value: '3+ Diff',
        unit: '',
        reference: 'Negative',
        status: 'critical',
      },
      {
        id: 'uop',
        labelFa: 'برون‌ده ادراری ساعتی',
        labelEn: 'Urine Output (UOP)',
        value: '18',
        unit: 'mL/h',
        reference: '> 50',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'یافته بیوپسی C4d مثبت منتشر همراه با تیتر بالای DSA MFI 14,200 نشان‌دهنده کدام مکانیسم ایمونولوژیک رد آلوگرافت است؟',
    interpretationPromptEn:
      'Diffuse linear C4d staining on peritubular capillaries paired with DSA MFI 14,200 confirms which immunologic mechanism of allograft injury?',
    interpretationOptions: [
      {
        id: 'complement_amr_endothelial_injury',
        isCorrect: true,
        labelFa:
          'رد حاد با واسطه آنتی‌بادی (AMR)؛ اتصال آنتی‌بادی‌های ضد HLA اهداکننده به اندوتلیوم عروق پیوند، فعال‌سازی آبشار کلاسیک کمپلمان (C4d) و آسیب میکروواسکولار',
        labelEn:
          'Acute antibody-mediated rejection (AMR): anti-HLA donor-specific antibodies bind graft endothelium, activating classical complement (C4d) and microvascular thrombosis',
        rationaleFa:
          'کاملاً درست است. سه معیار بنف (Banff) برای AMR شامل التهاب میکروواسکولار (گلومرولیت/کاپیلاریت پری‌توبولار)، شواهد تعامل آنتی‌بادی با اندوتلیوم (C4d مثبت خطی) و وجود DSA در گردش است.',
        rationaleEn:
          'Precisely correct. Banff criteria for acute AMR require microvascular inflammation, evidence of antibody-endothelial interaction (linear C4d deposition), and circulating donor-specific anti-HLA antibodies.',
      },
      {
        id: 'pure_polyomavirus_bk_nephropathy',
        isCorrect: false,
        labelFa:
          'نفروپاتی صرفاً ویروسی BK بدون درگیری سیستم هومورال که نیازمند قطع کامل تمام داروهای سرکوبگر ایمنی است',
        labelEn:
          'Isolated BK polyomavirus nephropathy without humoral activation requiring complete cessation of immunosuppression',
        rationaleFa:
          'نادرست است؛ نفروپاتی BK با انکلوزیون‌های هسته‌ای توبولی (SV40+) و معمولاً در ماه‌های بعدی تظاهر می‌یابد و C4d منتشر و DSA بالا ایجاد نمی‌کند.',
        rationaleEn:
          'Incorrect. BK nephropathy shows SV40+ tubular nuclear inclusions later post-transplant and does not produce diffuse C4d staining or DSA 14.2k MFI.',
      },
      {
        id: 'isolated_ureteral_stricture',
        isCorrect: false,
        labelFa:
          'تنگی مکانیکی ساده حالب پیوندی بدون فعال‌سازی ایمنی که صرفاً با سوند ادراری برطرف می‌شود',
        labelEn:
          'Simple mechanical ureteral stricture without immune activation resolvable by Foley irrigation alone',
        rationaleFa:
          'نادرست است؛ انسداد مکانیکی حالب موجب هیدرونفروز می‌شود اما توضیح‌دهنده C4d مثبت منتشر و کاپیلاریت پری‌توبولار نیست.',
        rationaleEn:
          'Incorrect. Ureteral obstruction causes hydronephrosis on ultrasound, not linear C4d complement deposition and DSA elevation.',
      },
      {
        id: 'prerenal_dehydration_only',
        isCorrect: false,
        labelFa:
          'آسیب حاد پره‌رنال ساده ناشی از کم‌آبی خفیف که با یک لیتر سرم نمکی کاملاً طبیعی می‌شود',
        labelEn:
          'Mild prerenal dehydration responsive to a single 1 L crystalloid bolus without immunotherapy',
        rationaleFa:
          'نادرست و خطرناک؛ تاخیر در پاکسازی آنتی‌بادی‌های DSA در AMR حاد به نکروز غیرقابل‌برگشت و از دست رفتن کامل کلیه پیوندی منجر می‌شود.',
        rationaleEn:
          'Dangerous error. Delaying antibody removal in acute AMR leads to irreversible cortical necrosis and graft loss.',
      },
    ],
    strategyPromptFa:
      'بسته درمانی خط اول استاندارد برای نجات آلوگرافت کلیه در رد حاد با واسطه آنتی‌بادی (AMR) کدام است؟',
    strategyPromptEn:
      'What is the first-line salvage bundle for acute antibody-mediated rejection (AMR) of a kidney allograft?',
    strategyOptions: [
      {
        id: 'plex_ivig_steroid_tac_optimization',
        isCorrect: true,
        labelFa:
          'پالس متیل‌پردنیزولون + جلسات پلاسمافرز (PLEX) برای حذف سریع DSA + تزریق IVIG (و ریتوکسیمب در موارد مقاوم) پس از اتمام پلاسمافرز + بهینه‌سازی سطح تاکرولیموس',
        labelEn:
          'Pulse methylprednisolone + therapeutic plasma exchange (PLEX) to deplete DSA + IVIG (and rituximab if refractory) administered after PLEX + optimized tacrolimus trough',
        rationaleFa:
          'کاملاً درست است. PLEX آنتی‌بادی‌های آماده در خون را حذف می‌کند، IVIG تولید مجدد را تعدیل و گیرنده‌های Fc را مهار می‌کند و پالس استروئید همراه با سطح بهینه تاکرولیموس التهاب میکروواسکولار را خاموش می‌سازد.',
        rationaleEn:
          'Precisely correct. PLEX rapidly removes circulating DSAs, post-PLEX IVIG neutralizes residual antibody and blocks Fc receptors, while pulse steroids and target-window tacrolimus halt cellular help.',
      },
      {
        id: 'stop_tacrolimus_add_nsaid',
        isCorrect: false,
        labelFa:
          'قطع فوری تاکرولیموس و تجویز کتورولاک وریدی جهت کاهش التهاب گلومرولی',
        labelEn:
          'Abruptly stop tacrolimus and infuse IV ketorolac to calm glomerular inflammation',
        rationaleFa:
          'نادرست و مهلک؛ NSAIDها باعث وازوکانستریکشن شدید آوران و قطع تاکرولیموس سبب طغیان هم‌زمان رد سلولی و هومورال می‌شود.',
        rationaleEn:
          'Fatal mistake. NSAIDs crush glomerular perfusion while stopping tacrolimus ignites fulminant combined rejection.',
      },
      {
        id: 'high_dose_furosemide_only',
        isCorrect: false,
        labelFa:
          'تزریق ۲۰۰ میلی‌گرم فوروزماید وریدی برای تحریک دیورز بدون پلاسمافرز یا IVIG',
        labelEn:
          'High-dose IV furosemide 200 mg alone to force urine output without PLEX or IVIG',
        rationaleFa:
          'نادرست؛ دیورتیک آنتی‌بادی‌های ضد HLA را پاک نمی‌کند و با ایجاد هیپوولمی، ایسکمی کلیه پیوندی را بدتر می‌کند.',
        rationaleEn:
          'Incorrect. Loop diuretics cannot clear anti-HLA antibodies and worsen ischemic tubular injury.',
      },
      {
        id: 'live_attenuated_vaccine_boost',
        isCorrect: false,
        labelFa:
          'تجویز محرک ایمنی و قطع کامل پردنیزولون برای بازآموزی لنفوسیت‌های B',
        labelEn:
          'Administer immune adjuvants and discontinue steroids to re-educate host B cells',
        rationaleFa:
          'نادرست و فاجعه‌بار؛ تحریک ایمنی یا قطع استروئید موجب انهدام آنی آلوگرافت می‌شود.',
        rationaleEn:
          'Catastrophic error. Immune stimulation accelerates complement-mediated allograft destruction.',
      },
    ],
    titration: {
      modeLabelFa: 'پروتکل پاکسازی آنتی‌بادی PLEX و تیتراسیون تاکرولیموس',
      modeLabelEn: 'PLEX Antibody Clearance & Tacrolimus CNI Guard Protocol',
      primaryMetricLabelFa: 'بار آنتی‌بادی اهداکننده (DSA)',
      primaryMetricLabelEn: 'Donor-Specific Antibody (DSA)',
      primaryMetricShort: 'DSA',
      primaryMetricUnit: 'kMFI',
      primaryMetricDecimals: 1,
      primaryAxisMin: 0,
      primaryAxisMax: 16,
      primaryAxisMid: 8,
      baselinePrimaryMetric: 14.2,
      secondaryMetricLabelFa: 'فیلتراسیون گلومرولی پیوند (eGFR)',
      secondaryMetricLabelEn: 'Allograft eGFR',
      secondaryMetricShort: 'eGFR',
      secondaryMetricUnit: 'mL/min',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 10,
      secondaryAxisMax: 75,
      secondaryAxisMid: 42,
      baselineSecondaryMetric: 21,
      clinicalIndexLabelFa: 'نسبت محافظت اندوتلیوم و ایمنی انعقادی',
      clinicalIndexLabelEn: 'Endothelial Rescue / Coagulation Balance',
      primaryControl: {
        labelFa: 'حجم تعویض پلاسمافرز (PLEX Volume)',
        labelEn: 'PLEX Plasma Exchange Volume',
        unit: 'PV',
        min: 0.5,
        max: 2.5,
        step: 0.1,
        initial: 0.8,
        targetMin: 1.4,
        targetMax: 1.8,
        optimal: 1.6,
        decimals: 1,
      },
      secondaryControl: {
        labelFa: 'هدف تراف تاکرولیموس (Tacrolimus Trough)',
        labelEn: 'Target Tacrolimus Trough',
        unit: 'ng/mL',
        min: 4.0,
        max: 18.0,
        step: 0.5,
        initial: 4.5,
        targetMin: 8.5,
        targetMax: 11.5,
        optimal: 10.0,
        decimals: 1,
      },
      targetPrimaryMin: 1.8,
      targetPrimaryMax: 5.6,
      targetSecondaryMin: 44,
      targetSecondaryMax: 64,
      targetGoalFa:
        'هدف: کاهش بار DSA به ۱٫۸ تا ۵٫۶ kMFI با PLEX برابر ۱٫۴ تا ۱٫۸ حجم پلاسما + بازیابی eGFR به ۴۴ تا ۶۴ mL/min با تاکرولیموس ۸٫۵ تا ۱۱٫۵ ng/mL',
      targetGoalEn:
        'Target: Reduce DSA to 1.8–5.6 kMFI via 1.4–1.8 PV PLEX + restore eGFR to 44–64 mL/min with tacrolimus trough 8.5–11.5 ng/mL',
      lowPrimaryNoteFa:
        'هشدار: تعویض بیش از حد پلاسما (>1.9 PV) فیبرینوژن را تخلیه کرده و ریسک خونریزی شدید محل بیوپسی کلیه و شستشوی IVIG را بالا می‌برد.',
      lowPrimaryNoteEn:
        'Hazard: Excessive exchange (>1.9 PV) depletes fibrinogen (<100 mg/dL), risking biopsy-site hemorrhage and IVIG washout.',
      targetNoteFa:
        'محدوده بهینه: پاکسازی مؤثر DSA، خاموشی آبشار کمپلمان و بازگشت دیورز کلیه پیوندی بدون سمیت CNI.',
      targetNoteEn:
        'Optimal Window: Effective DSA depletion, halted C4d cascade, and recovering allograft eGFR without CNI toxicity.',
      highPrimaryNoteFa:
        'خطر: حجم پلاسمافرز ناکافی (<1.4 PV)؛ تیتر DSA بالای ۵٫۵ kMFI باقی مانده و کاپیلاریت پری‌توبولار ادامه دارد.',
      highPrimaryNoteEn:
        'Critical: Sub-therapeutic PLEX (<1.4 PV); DSA remains >5.5 kMFI with ongoing microvascular thrombosis.',
      lowSecondaryNoteFa:
        'خطر: eGFR همچنان پایین (<44 mL/min) — یا تاکرولیموس بیش از حد (>12 ng/mL) باعث اسپاسم شریانچه آوران شده، یا رد پیوند مهار نشده است.',
      lowSecondaryNoteEn:
        'Warning: eGFR remains <44 mL/min—either supratherapeutic tacrolimus (>12 ng/mL) is causing CNI vasospasm or rejection persists.',
      highSecondaryNoteFa:
        'هشدار: عدم تعادل دوزینگ باعث نوسان بیش از حد همودینامیک گلومرولی شده است.',
      highSecondaryNoteEn:
        'Caution: Dosing imbalance causing excessive glomerular filtration fluctuation.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر سمیت کلیوی تاکرولیموس (TMA) یا تخلیه فاکتورهای انعقادی در PLEX پرفشار!',
      extraHazardNoteEn:
        'Critical Hazard: Risk of tacrolimus CNI nephrotoxicity/TMA or severe PLEX dilutional coagulopathy!',
    },
    reassessmentPromptFa:
      'قانون طلایی زمان‌بندی دارویی و پایش انعقادی حین اجرای پلاسمافرز (PLEX) در این بیمار کدام است؟',
    reassessmentPromptEn:
      'What is the mandatory medication-timing and safety check during therapeutic plasma exchange (PLEX)?',
    reassessmentOptions: [
      {
        id: 'administer_ivig_ritux_after_plex_check_fib',
        isCorrect: true,
        labelFa:
          'تزریق IVIG و ریتوکسیمب حتماً پس از پایان جلسه پلاسمافرز (جهت جلوگیری از شسته شدن دارو) + پایش فیبرینوژن و کلسیم یونیزه در طول آفرزیس',
        labelEn:
          'Infuse IVIG and rituximab strictly after completing each PLEX session (to prevent apheresis drug washout) + monitor fibrinogen and ionized calcium',
        rationaleFa:
          'کاملاً درست است. اگر IVIG یا ریتوکسیمب پیش از PLEX تزریق شوند، دستگاه آفرزیس بخش عمده دارو را از خون خارج می‌کند. همچنین با جایگزینی آلبومین، افت فیبرینوژن پس از بیوپسی کلیه خطر خونریزی جدی دارد.',
        rationaleEn:
          'Precisely correct. Administering IVIG or monoclonal antibodies before PLEX removes the therapeutic agents into the waste bag. Serial fibrinogen checks are critical after a recent graft biopsy.',
      },
      {
        id: 'infuse_ivig_before_plex',
        isCorrect: false,
        labelFa:
          'تزریق کامل IVIG و ریتوکسیمب ۳۰ دقیقه پیش از شروع پلاسمافرز برای مخلوط شدن بهتر',
        labelEn:
          'Infuse full IVIG and rituximab doses 30 minutes prior to starting PLEX for better mixing',
        rationaleFa:
          'نادرست؛ پلاسمافرز ایمونوگلوبولین‌های تازه تزریق‌شده را مستقیماً حذف کرده و درمان را بی‌اثر می‌کند.',
        rationaleEn:
          'Incorrect. PLEX immediately strips freshly infused immunoglobulins from circulation, wasting the therapy.',
      },
      {
        id: 'skip_biopsy_site_monitoring',
        isCorrect: false,
        labelFa:
          'نیازی به بررسی فیبرینوژن یا هماتوم کلیه پیوندی نیست زیرا آفرزیس روی انعقاد اثر ندارد',
        labelEn:
          'Skip fibrinogen and allograft ultrasound checks because plasma exchange does not affect coagulation',
        rationaleFa:
          'نادرست؛ تعویض پلاسما با آلبومین سطح فاکتورهای انعقادی و فیبرینوژن را تا ۵۰–۷۰٪ کاهش می‌دهد.',
        rationaleEn:
          'Incorrect. Albumin-replacement PLEX depletes fibrinogen and clotting factors by 50–70% per session.',
      },
      {
        id: 'double_tacrolimus_without_trough',
        isCorrect: false,
        labelFa:
          'دوبرابر کردن روزانه دوز تاکرولیموس بدون اندازه‌گیری سطح خونی تا زمان افت کراتینین',
        labelEn:
          'Double daily tacrolimus doses empirically without checking blood troughs until creatinine normalizes',
        rationaleFa:
          'نادرست و سمی؛ افزایش بی‌رویه تاکرولیموس موجب نکروز توبولی، TMA و تشدید نارسایی کلیه می‌شود.',
        rationaleEn:
          'Toxic error. Unmonitored tacrolimus escalation provokes severe CNI vasoconstriction and thrombotic microangiopathy.',
      },
    ],
    pearlFa:
      'مروارید بالینی پیوند کلیه: در رد حاد هومورال (AMR) همیشه ترتیب «ابتدا PLEX، سپس IVIG/ریتوکسیمب» را رعایت کنید، فیبرینوژن را پس از بیوپسی پایش نمایید و سطح تاکرولیموس را در پنجره ۸٫۵–۱۱٫۵ ng/mL نگه دارید تا آلوگرافت هم از رد ایمنی و هم از سمیت CNI محفوظ بماند.',
    pearlEn:
      'Renal Transplant Pearl: In acute AMR always sequence "PLEX first, IVIG/rituximab after" to prevent drug washout, track fibrinogen after biopsy, and hold tacrolimus strictly at 8.5–11.5 ng/mL to suppress immunity without triggering CNI nephrotoxicity.',
  },

  liver_allograft_hat_ischemia: {
    id: 'liver_allograft_hat_ischemia',
    code: 'TX-02',
    index: 1,
    category: 'vascular_graft',
    primarySystem: 'digestive',
    targetAnatomyId: 'hepatic_lobule',
    targetScale: 'micro',
    titleFa:
      'ترومبوز زودرس شریان کبدی (HAT) پس از پیوند کبد — نجات مجاری صفراوی و تراز هپارین آناستوموز (HAPI 18% · AST 3420)',
    titleEn:
      'Early Hepatic Artery Thrombosis (HAT) Post-Liver Transplant — Biliary Salvage & Heparin Balance (HAPI 18%, AST 3,420)',
    subtitleFa:
      'بازگشایی عاجل شریان کبدی (ترومبکتومی/اندوواسکولار) + تیتراسیون دقیق هپارین UFH بدون خونریزی آناستوموز روز سوم',
    subtitleEn:
      'Emergent Hepatic Artery Revascularization + Narrow-Window UFH Anticoagulation Guarding Against Day-3 Anastomotic Bleed',
    patientProfileFa:
      'زن ۵۶ ساله · روز ۳ پس از پیوند کبد (OLT) · جهش AST/ALT بالای 3,400 · نبود سیگنال داپلر شریان کبدی · INR 2.9 · لاکتات 4.8',
    patientProfileEn:
      '56yo Female · Post-Op Day 3 Orthotopic Liver Transplant · AST/ALT > 3,400 U/L · Absent Hepatic Artery Doppler · INR 2.9 · Lactate 4.8',
    clinicalSummaryFa:
      'بیمار ۵۶ ساله در روز سوم پس از پیوند کبد دچار افزایش برق‌آسای ترانس‌آمینازها (AST 3,420 U/L) و اسیدوز لاکتیک شده است. سونوگرافی داپلر بالین نبود کامل جریان در شریان کبدی پیوندی را نشان می‌دهد. از آنجا که کبد پیوندی فاقد عروق کلترال است، انسداد شریان کبدی به سرعت سبب نکروز مجاری صفراوی، بیلومای عفونی و نارسایی برق‌آسای گرافت می‌شود.',
    clinicalSummaryEn:
      'On post-op day 3 after orthotopic liver transplantation, a 56-year-old female exhibits an explosive transaminase spike (AST 3,420 U/L) and worsening lactic acidosis. Bedside Doppler confirms complete absence of hepatic arterial flow. Because a transplanted liver lacks collateral arterial vessels, biliary ductal epithelium depends solely on the hepatic artery—making early HAT an immediate surgical emergency.',
    telemetryValues: [
      {
        id: 'hapi',
        labelFa: 'شاخص پرفیوژن شریان کبدی (HAPI)',
        labelEn: 'Hepatic Arterial Perfusion (HAPI)',
        value: '18',
        unit: '%',
        reference: '75–100',
        status: 'critical',
      },
      {
        id: 'ast',
        labelFa: 'آنزیم کبدی AST',
        labelEn: 'Serum AST',
        value: '3420',
        unit: 'U/L',
        reference: '< 120',
        status: 'critical',
      },
      {
        id: 'aptt',
        labelFa: 'زمان انعقادی aPTT',
        labelEn: 'Activated PTT (aPTT)',
        value: '34',
        unit: 'sec',
        reference: '55–72 (UFH)',
        status: 'caution',
      },
      {
        id: 'inr',
        labelFa: 'شاخص انعقادی INR',
        labelEn: 'Prothrombin INR',
        value: '2.9',
        unit: '',
        reference: '1.0–1.5',
        status: 'critical',
      },
      {
        id: 'lactate',
        labelFa: 'لاکتات شریانی',
        labelEn: 'Arterial Lactate',
        value: '4.8',
        unit: 'mmol/L',
        reference: '< 2.0',
        status: 'critical',
      },
      {
        id: 'bilirubin',
        labelFa: 'بیلی‌روبین کل',
        labelEn: 'Total Bilirubin',
        value: '6.2',
        unit: 'mg/dL',
        reference: '< 1.5',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'چرا ترومبوز شریان کبدی (HAT) در کبد پیوندی بسیار مرگبارتر از کبد طبیعی است و کدام ساختار نخستین قربانی ایسکمی است؟',
    interpretationPromptEn:
      'Why is early hepatic artery thrombosis (HAT) uniquely catastrophic in a transplanted liver, and which structure suffers ischemic necrosis first?',
    interpretationOptions: [
      {
        id: 'no_collaterals_biliary_epithelium_necrosis',
        isCorrect: true,
        labelFa:
          'کبد پیوندی تمام عروق کلترال خود را حین جراحی از دست داده و تغذیه درخت صفراوی منحصراً به شریان کبدی وابسته است؛ بنابراین نکروز ایسکمیک مجاری صفراوی، بیلوما و سپسیس صفراوی رخ می‌دهد',
        labelEn:
          'All collateral arteries are severed during transplant and the biliary tree depends exclusively on the hepatic artery; thrombosis causes rapid ischemic cholangiopathy, biliary necrosis, and biloma sepsis',
        rationaleFa:
          'کاملاً درست است. در کبد طبیعی، شبکه کلترال فرنیک و گاسترودئودنال تا حدی خون‌رسانی را جبران می‌کند، اما در پیوند کبد تمام این اتصالات قطع شده‌اند؛ مجاری صفراوی خون ورید پورت دریافت نمی‌کنند و ظرف ساعت‌ها نکروزه می‌شوند.',
        rationaleEn:
          'Precisely correct. Unlike a native liver with rich peri-hilar collaterals, a transplanted liver relies 100% on the reconstructed hepatic artery for biliary blood supply. Portal venous blood alone cannot rescue biliary duct epithelium.',
      },
      {
        id: 'portal_vein_fully_compensates_ducts',
        isCorrect: false,
        labelFa:
          'ورید پورت ۱۰۰٪ خون‌رسانی مجاری صفراوی را تامین می‌کند و HAT یک یافته خوش‌خیم گذرا است',
        labelEn:
          'Portal venous inflow supplies 100% of biliary ducts, making HAT a benign self-limited finding',
        rationaleFa:
          'نادرست و کشنده؛ ورید پورت پارانشیم را تا حدی تغذیه می‌کند اما به هیچ وجه خون‌رسانی مجاری صفراوی را تامین نمی‌کند.',
        rationaleEn:
          'Lethal misconception. Portal flow perfuses hepatocytes partially but cannot oxygenate the biliary tree.',
      },
      {
        id: 'pure_benign_reperfusion_enzyme_bump',
        isCorrect: false,
        labelFa:
          'افزایش AST بالای ۳۴۰۰ در روز سوم صرفاً التهاب خوش‌خیم پس از بیهوشی است و نیاز به مداخله عروقی ندارد',
        labelEn:
          'AST > 3,400 on day 3 with absent arterial Doppler is benign post-anesthesia preservation injury requiring observation only',
        rationaleFa:
          'نادرست؛ نبود سیگنال داپلر شریانی همراه با جهش آنزیم و لاکتات نشانه قطعی ترومبوز شریانی عاجل است.',
        rationaleEn:
          'Incorrect. Absent hepatic arterial Doppler paired with surging transaminases and lactate is emergent graft-threatening HAT.',
      },
      {
        id: 'isolated_gallstone_cholecystitis',
        isCorrect: false,
        labelFa:
          'کله‌سیستیت حاد ناشی از سنگ کیسه صفرای پیوندی که با درمان خوراکی برطرف می‌شود',
        labelEn:
          'Acute calculous cholecystitis of the donor gallbladder treated with oral antibiotics alone',
        rationaleFa:
          'نادرست؛ کیسه صفرای اهداکننده معمولاً حین پیوند کبد برداشته می‌شود و علت فقدان سیگنال شریانی نیست.',
        rationaleEn:
          'Incorrect. Donor cholecystectomy is routinely performed during OLT and cannot explain absent arterial inflow.',
      },
    ],
    strategyPromptFa:
      'اقدام فوری استاندارد برای نجات بیمار و آلوگرافت کبدی در ترومبوز زودرس شریان کبدی (روز سوم) چیست؟',
    strategyPromptEn:
      'What is the immediate gold-standard management strategy for early post-OLT hepatic artery thrombosis (day 3)?',
    strategyOptions: [
      {
        id: 'urgent_revasc_ufh_and_status1a_backup',
        isCorrect: true,
        labelFa:
          'تایید فوری CTA/آنژیوگرافی + ترومبکتومی جراحی یا بازسازی شریانی عاجل + انفوزیون کنترل‌شده هپارین UFH (aPTT 55–72) + ثبت هم‌زمان لیست اورژانسی پیوند مجدد (Status 1A)',
        labelEn:
          'Immediate CTA/angiography + emergent surgical thrombectomy/revascularization + tightly titrated UFH (aPTT 55–72s) + simultaneous urgent retransplant listing (Status 1A)',
        rationaleFa:
          'کاملاً درست است. در HAT زودرس (زیر ۱۴ روز)، تلاش فوری برای ترومبکتومی و اصلاح تنگی آناستوموز همراه با آنتی‌کوآگولاسیون دقیق و ثبت هم‌زمان در لیست Status 1A بالاترین شانس بقای بیمار را فراهم می‌کند.',
        rationaleEn:
          'Precisely correct. Early HAT (<14 days) mandates urgent surgical or hybrid revascularization, carefully bounded UFH to prevent re-occlusion without causing fresh-anastomosis hemorrhage, and immediate Status 1A retransplant listing.',
      },
      {
        id: 'systemic_alteplase_bolus_100mg',
        isCorrect: false,
        labelFa:
          'تزریق سیستمیک ۱۰۰ میلی‌گرم آلتپلاز (tPA) وریدی در روز سوم پس از جراحی بزرگ شکم',
        labelEn:
          'Administer full-dose systemic IV alteplase 100 mg on post-op day 3 after major abdominal transplant surgery',
        rationaleFa:
          'نادرست و مرگبار؛ ترومبولیز سیستمیک در روز سوم پس از پیوند کبد با INR 2.9 منجر به خونریزی مهارناپذیر داخل شکمی و مرگ می‌شود.',
        rationaleEn:
          'Lethal error. Full systemic thrombolysis 72 hours after major transplant surgery causes catastrophic exsanguination.',
      },
      {
        id: 'watchful_waiting_7_days',
        isCorrect: false,
        labelFa:
          'انتظار به مدت یک هفته و تکرار داپلر جهت بررسی تشکیل خودبه‌خودی عروق کلترال',
        labelEn:
          'Observe conservatively for 7 days awaiting spontaneous arterial collateralization',
        rationaleFa:
          'نادرست؛ در عرض ۲۴ تا ۴۸ ساعت بدون جریان شریانی، نکروز کامل مجاری صفراوی و سپسیس کشنده رخ می‌دهد.',
        rationaleEn:
          'Fatal delay. Biliary necrosis and fulminant graft failure ensue within 24–48 hours without arterial inflow.',
      },
      {
        id: 'high_dose_vasopressin_infusion',
        isCorrect: false,
        labelFa:
          'انفوزیون دوز بالای وازوپرسین برای انقباض عروق احشایی و کاهش خونریزی',
        labelEn:
          'High-dose vasopressin infusion to constrict splanchnic vessels and reduce hepatic flow',
        rationaleFa:
          'نادرست؛ وازوپرسین جریان اسپلانکنیک و پرفیوژن پیوند را بیشتر افت می‌دهد و ایسکمی کبد را تسریع می‌کند.',
        rationaleEn:
          'Harmful error. Vasopressin worsens splanchnic vasoconstriction and deepens hepatic graft ischemia.',
      },
    ],
    titration: {
      modeLabelFa: 'بازگشایی جریان شریان کبدی و تیتراسیون ایمن هپارین UFH',
      modeLabelEn: 'Hepatic Artery Revascularization & UFH Patency Protocol',
      primaryMetricLabelFa: 'شاخص پرفیوژن شریان کبدی (HAPI)',
      primaryMetricLabelEn: 'Hepatic Arterial Perfusion Index (HAPI)',
      primaryMetricShort: 'HAPI',
      primaryMetricUnit: '%',
      primaryMetricDecimals: 0,
      primaryAxisMin: 10,
      primaryAxisMax: 115,
      primaryAxisMid: 60,
      baselinePrimaryMetric: 18,
      secondaryMetricLabelFa: 'تعادل ضدانعقادی گرافت (aPTT)',
      secondaryMetricLabelEn: 'Graft Anticoagulation Balance (aPTT)',
      secondaryMetricShort: 'aPTT',
      secondaryMetricUnit: 'sec',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 25,
      secondaryAxisMax: 110,
      secondaryAxisMid: 65,
      baselineSecondaryMetric: 34,
      clinicalIndexLabelFa: 'پرفیوژن صفراوی در برابر ریسک هموپریتوئن',
      clinicalIndexLabelEn: 'Biliary Salvage vs Anastomotic Bleed Risk',
      primaryControl: {
        labelFa: 'بازیابی جریان شریانی (Arterial Flow Restoration)',
        labelEn: 'Arterial Revascularization Flow',
        unit: '%',
        min: 20,
        max: 120,
        step: 5,
        initial: 25,
        targetMin: 75,
        targetMax: 100,
        optimal: 90,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'انفوزیون هپارین UFH (UFH Rate)',
        labelEn: 'IV Unfractionated Heparin (UFH)',
        unit: 'U/kg/h',
        min: 4,
        max: 24,
        step: 1,
        initial: 6,
        targetMin: 12,
        targetMax: 16,
        optimal: 14,
        decimals: 0,
      },
      targetPrimaryMin: 70,
      targetPrimaryMax: 96,
      targetSecondaryMin: 55,
      targetSecondaryMax: 72,
      targetGoalFa:
        'هدف: بازیابی HAPI به ۷۰ تا ۹۶٪ با بازگشایی ۷۵ تا ۱۰۰٪ شریان + تثبیت aPTT در ۵۵ تا ۷۲ ثانیه با هپارین ۱۲ تا ۱۶ U/kg/h',
      targetGoalEn:
        'Target: Restore HAPI to 70–96% via 75–100% arterial flow + hold aPTT at 55–72 sec with UFH 12–16 U/kg/h',
      lowPrimaryNoteFa:
        'خطر: جریان شریانی ناکافی (<72%)؛ مجاری صفراوی همچنان در ایسکمی حاد و خطر نکروز هستند.',
      lowPrimaryNoteEn:
        'Critical: Insufficient arterial inflow (<72%); biliary ductal ischemia and necrosis persist.',
      targetNoteFa:
        'محدوده بهینه: جریان داپلر شریان کبدی پایدار، حفاظت از درخت صفراوی و تعادل انعقادی بدون خونریزی شکمی.',
      targetNoteEn:
        'Optimal Window: Patent arterial Doppler waveform, protected biliary epithelium, and safe hemostatic balance.',
      highPrimaryNoteFa:
        'هشدار: جریان بیش از حد پرفشار (>100%) خطر آسیب برشی سینوزوئیدی و نشت آناستوموز شریانی روز سوم دارد.',
      highPrimaryNoteEn:
        'Hazard: Over-pressurized hyperperfusion (>100%) threatens anastomotic disruption and sinusoidal shear injury.',
      lowSecondaryNoteFa:
        'خطر: هپارین ناکافی (aPTT < 55s)؛ خطر ترومبوز مجدد برق‌آسا در آناستوموز شریان کبدی بالاست.',
      lowSecondaryNoteEn:
        'Warning: Sub-therapeutic UFH (aPTT < 55s); high risk of acute re-thrombosis at the arterial anastomosis.',
      highSecondaryNoteFa:
        'خطر بحرانی: هپارین بیش از حد (aPTT > 72s) در روز سوم پیوند با INR 2.9 موجب هموپریتوئن کشنده می‌شود.',
      highSecondaryNoteEn:
        'Critical: Excessive UFH (aPTT > 72s) on day-3 post-OLT precipitates massive anastomotic hemoperitoneum.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر هموپریتوئن جراحی یا انسداد مجدد شریان کبدی!',
      extraHazardNoteEn:
        'Critical Hazard: Acute risk of surgical hemoperitoneum or rapid hepatic artery re-occlusion!',
    },
    reassessmentPromptFa:
      'کدام اقدام پایشی و پیشگیرانه در ۲۴ ساعت اول پس از بازگشایی شریان کبدی الزامی است؟',
    reassessmentPromptEn:
      'Which bedside surveillance and prophylactic protocol is mandatory over the first 24 hours post-revascularization?',
    reassessmentOptions: [
      {
        id: 'serial_doppler_q6h_abx_status1a',
        isCorrect: true,
        labelFa:
          'سونوگرافی داپلر سریالی هر ۶ تا ۱۲ ساعت (شاخص مقاومت RI 0.55–0.80) + پوشش آنتی‌بیوتیکی وسیع‌الطیف صفراوی + حفظ جایگاه پشتیبان لیست پیوند مجدد',
        labelEn:
          'Serial bedside Doppler ultrasound q6–12h (verifying resistive index 0.55–0.80) + broad-spectrum biliary-coverage antibiotics + maintain Status 1A backup listing',
        rationaleFa:
          'کاملاً درست است. ریسک ترومبوز مجدد و تشکیل بیلومای عفونی بالاست؛ داپلر سریالی و آنتی‌بیوتیک ضد سودومونا/انتروکوک در کنار پایش درن‌های شکمی برای تشخیص خونریزی حیاتی هستند.',
        rationaleEn:
          'Precisely correct. Early re-thrombosis and infected bilomas are leading causes of mortality; serial Doppler checks, biliary-penetrating antibiotics, and drain output checks protect graft survival.',
      },
      {
        id: 'remove_all_drains_discharge_ward',
        isCorrect: false,
        labelFa:
          'خارج کردن تمام درن‌های شکمی و انتقال فوری به بخش عمومی بدون داپلر پیگیری',
        labelEn:
          'Remove all abdominal drains immediately and transfer to general floor without follow-up Doppler',
        rationaleFa:
          'نادرست و خطرناک؛ درن‌های شکمی اولین هشداردهنده خونریزی آناستوموز یا نشت صفرا هستند.',
        rationaleEn:
          'Unsafe error. Surgical drains provide essential early warning of anastomotic hemorrhage or bile leak.',
      },
      {
        id: 'routine_ercp_sphincterotomy_day3',
        isCorrect: false,
        labelFa:
          'انجام ERCP و اسفنکتروتومی تهاجمی در همان ساعت بدون تثبیت انعقادی',
        labelEn:
          'Perform emergent invasive ERCP with sphincterotomy immediately during active coagulopathy',
        rationaleFa:
          'نادرست؛ در حضور INR 2.9 و انفوزیون هپارین، اسفنکتروتومی ریسک خونریزی شدید دارد و درمان اصلی، بازگشت خون شریانی است.',
        rationaleEn:
          'Incorrect. Sphincterotomy under active heparinization and INR 2.9 carries extreme bleeding risk and does not restore arterial perfusion.',
      },
      {
        id: 'stop_all_immunosuppression_permanently',
        isCorrect: false,
        labelFa:
          'قطع دائم تمام داروهای ایمونوساپرشن تا زمان طبیعی شدن AST',
        labelEn:
          'Permanently stop all immunosuppressive therapy until AST returns to baseline',
        rationaleFa:
          'نادرست؛ قطع کامل ایمونوساپرشن به رد حاد سلولی و تخریب مجدد پیوند منجر می‌شود.',
        rationaleEn:
          'Incorrect. Discontinuing immunosuppression invites acute cellular rejection on top of ischemic injury.',
      },
    ],
    pearlFa:
      'مروارید بالینی پیوند کبد: مجاری صفراوی کبد پیوندی هیچ خون‌رسانی کلترالی ندارند؛ هر جهش ناگهانی AST/ALT در ۲ هفته اول نیازمند داپلر فوری شریان کبدی، بازگشایی عاجل عروقی، هپارین کنترل‌شده (aPTT 55–72) و ثبت هم‌زمان Status 1A است.',
    pearlEn:
      'Liver Transplant Pearl: A transplanted biliary tree has zero collateral arterial supply; any early transaminase surge demands immediate Doppler, urgent arterial revascularization, bounded UFH (aPTT 55–72s), and backup Status 1A listing.',
  },

  heart_transplant_pgd_denervated: {
    id: 'heart_transplant_pgd_denervated',
    code: 'TX-03',
    index: 2,
    category: 'vascular_graft',
    primarySystem: 'circulatory',
    targetAnatomyId: 'heart',
    targetScale: 'macro',
    titleFa:
      'نارسایی اولیه گرافت قلب پیوندی (PGD) در قلب عصب‌زدایی‌شده — پیسینگ، ایزوپروترنول و iNO ریوی (HR 58 · CI 1.6 · mPAP 38)',
    titleEn:
      'Primary Graft Dysfunction (PGD) in a Denervated Heart Allograft — Pacing, Isoproterenol & iNO (HR 58, CI 1.6, mPAP 38)',
    subtitleFa:
      'مدیریت قلب پیوندی بدون عصب واگ (مقاوم به آتروپین!) + پیسینگ اپیکاردیال/ایزوپروترنول ۹۵–۱۱۲ bpm + گشادکننده ریوی iNO برای نجات بطن راست',
    subtitleEn:
      'Vagally Denervated Graft Physiology (Atropine-Refractory!) + Chronotropic Support 95–112 bpm + Inhaled Nitric Oxide RV Unloading',
    patientProfileFa:
      'مرد ۴۸ ساله · ۶ ساعت پس از پیوند قلب (زمان ایسکمی سرد ۴٫۴ ساعت) · ضربان ۵۸ bpm · ایندکس قلبی 1.6 · CVP 18 · mPAP 38 mmHg',
    patientProfileEn:
      '48yo Male · 6h Post-Orthotopic Heart Transplant (Cold Ischemia 4.4h) · HR 58 bpm · CI 1.6 L/min/m² · CVP 18 · mPAP 38 mmHg',
    clinicalSummaryFa:
      'بیمار ۴۸ ساله ۶ ساعت پس از پیوند قلب دچار نارسایی اولیه گرافت (PGD) با برادی‌کاردی سینوسی ۵۸ ضربه در دقیقه، افت برون‌ده قلبی (CI 1.6) و فشار بالای شریان ریوی (mPAP 38 mmHg) شده است. قلب پیوندی کاملاً عصب‌زدایی‌شده (Denervated) است؛ بنابراین نسبت به آتروپین بی‌تفاوت بوده و برای حفظ برون‌ده قلبی به ضربان پایه ۹۵–۱۱۰ و کاهش مقاومت عروق ریوی وابسته است.',
    clinicalSummaryEn:
      'Six hours after orthotopic heart transplantation following a 4.4-hour cold ischemic time, a 48-year-old male develops severe primary graft dysfunction with junctional bradycardia (HR 58 bpm), low cardiac index (1.6 L/min/m²), and pulmonary hypertension (mPAP 38 mmHg). Because the transplanted heart is completely denervated, atropine has zero chronotropic effect, and the stiff donor right ventricle requires targeted pulmonary afterload reduction.',
    telemetryValues: [
      {
        id: 'ci',
        labelFa: 'ایندکس قلبی (CI)',
        labelEn: 'Cardiac Index (CI)',
        value: '1.6',
        unit: 'L/min/m²',
        reference: '2.4–3.4',
        status: 'critical',
      },
      {
        id: 'mpap',
        labelFa: 'فشار متوسط شریان ریوی (mPAP)',
        labelEn: 'Mean Pulmonary Artery Pressure',
        value: '38',
        unit: 'mmHg',
        reference: '14–24',
        status: 'critical',
      },
      {
        id: 'hr',
        labelFa: 'ضربان قلب عصب‌زدایی‌شده (HR)',
        labelEn: 'Denervated Graft HR',
        value: '58',
        unit: 'bpm',
        reference: '95–112 (Post-OHT)',
        status: 'critical',
      },
      {
        id: 'cvp',
        labelFa: 'فشار ورید مرکزی (CVP)',
        labelEn: 'Central Venous Pressure (CVP)',
        value: '18',
        unit: 'mmHg',
        reference: '8–12',
        status: 'critical',
      },
      {
        id: 'svo2',
        labelFa: 'اشباع اکسیژن ورید مخلوط (SvO₂)',
        labelEn: 'Mixed Venous O₂ (SvO₂)',
        value: '51',
        unit: '%',
        reference: '65–75',
        status: 'critical',
      },
      {
        id: 'lactate',
        labelFa: 'لاکتات شریانی',
        labelEn: 'Serum Lactate',
        value: '4.4',
        unit: 'mmol/L',
        reference: '< 2.0',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا تجویز آتروپین وریدی برای درمان برادی‌کاردی ۵۸ bpm در این قلب پیوندی بی‌اثر است و علت اصلی نارسایی بطن راست چیست؟',
    interpretationPromptEn:
      'Why does IV atropine fail to treat HR 58 bpm in a newly transplanted heart, and what drives acute donor right ventricular failure?',
    interpretationOptions: [
      {
        id: 'denervated_no_vagal_tone_rv_afterload',
        isCorrect: true,
        labelFa:
          'قطع کامل اعصاب واگ حین پیوند اثر پاراسمپاتولیتیک آتروپین را حذف می‌کند؛ همچنین بطن راست اهداکننده به فشار بالای شریان ریوی گیرنده (mPAP 38) عادت نداشته و دچار نارسایی حاد می‌شود',
        labelEn:
          'Surgical vagal denervation abolishes atropine responsiveness, while the unconditioned donor right ventricle acutely fails against the recipient elevated pulmonary vascular resistance (mPAP 38)',
        rationaleFa:
          'کاملاً درست است. قلب پیوندی تنها به آگونیست‌های مستقیم گیرنده بتا (ایزوپروترنول/اپی‌نفرین) یا پیسینگ اپیکاردیال پاسخ می‌دهد. همزمان بطن راست نازک‌دیواره اهداکننده در برابر PVR بالای گیرنده به سرعت متسع می‌شود.',
        rationaleEn:
          'Precisely correct. Without intact vagal innervation, atropine cannot accelerate the sinus node—direct β-agonists (isoproterenol) or epicardial pacing are required. Meanwhile, a normal donor RV rapidly dilates against chronically elevated recipient pulmonary pressures.',
      },
      {
        id: 'excessive_vagal_hypertonia',
        isCorrect: false,
        labelFa:
          'تحریک بیش از حد عصب واگ اهداکننده که با دوز بالای آتروپین ۳ میلی‌گرم بلافاصله رفع می‌شود',
        labelEn:
          'Hyperactive donor vagal tone immediately reversed by 3 mg IV atropine bolus',
        rationaleFa:
          'نادرست؛ اعصاب اتونوم قلب حین برداشت عضو قطع شده‌اند و آتروپین هیچ اثری بر گره سینوسی پیوند ندارد.',
        rationaleEn:
          'Incorrect. Autonomic nerves are transected during explantation; atropine has zero chronotropic effect.',
      },
      {
        id: 'severe_hypovolemia_low_preload',
        isCorrect: false,
        labelFa:
          'هیپوولمی شدید ناشی از کمبود حجم وریدی که با تزریق سریع ۳ لیتر کریستالوئید برطرف می‌شود',
        labelEn:
          'Severe hypovolemic low preload corrected by rapid infusion of 3 L crystalloid',
        rationaleFa:
          'نادرست و خطرناک؛ CVP برابر ۱۸ نشانه اتساع شدید بطن راست است و بولوس مایع شیفت سپتوم و کلاپس قلب چپ را تشدید می‌کند.',
        rationaleEn:
          'Dangerous error. CVP 18 mmHg signals severe RV volume overload; fluid boluses trigger septal shift and arrest.',
      },
      {
        id: 'beta_blocker_first_line',
        isCorrect: false,
        labelFa:
          'تجویز اسمولول وریدی برای کاهش ضربان به ۴۵ bpm و استراحت میوکارد',
        labelEn:
          'Administer IV esmolol to slow HR to 45 bpm for myocardial rest',
        rationaleFa:
          'نادرست و مرگبار؛ گرافت سفت و ادماتو پس از ایسکمی سرد دارای حجم ضربه‌ای ثابت است و کاهش ضربان به ایست قلبی می‌انجامد.',
        rationaleEn:
          'Fatal error. An edematous post-ischemic graft has a fixed stroke volume and is strictly heart-rate dependent.',
      },
    ],
    strategyPromptFa:
      'بسته حمایت همودینامیک خط اول برای احیای این گرافت قلبی و کاهش افترلود بطن راست کدام است؟',
    strategyPromptEn:
      'What is the first-line hemodynamic salvage bundle for primary graft dysfunction with bradycardia and RV afterload elevation?',
    strategyOptions: [
      {
        id: 'pacing_isoproterenol_ino_milrinone',
        isCorrect: true,
        labelFa:
          'پیسینگ اپیکاردیال / انفوزیون ایزوپروترنول برای هدف ضربان ۹۵–۱۱۲ bpm + نیتریک اکسید استنشاقی (iNO) و میلرینون برای کاهش انتخابی mPAP بدون افت شدید فشار سیستمیک',
        labelEn:
          'Epicardial pacing / isoproterenol titration to HR 95–112 bpm + inhaled nitric oxide (iNO) and milrinone to selectively drop mPAP while preserving systemic coronary perfusion',
        rationaleFa:
          'کاملاً درست است. ایزوپروترنول اثر کرونوتروپ مستقیم و وازودیلاتاسیون ریوی دارد، پیسینگ اپیکاردیال ریتم منظم ایجاد می‌کند و iNO به‌طور انتخابی عروق ریوی را بدون افت فشار سیستمیک باز می‌کند.',
        rationaleEn:
          'Precisely correct. Isoproterenol provides direct β₁/β₂ chronotropy and pulmonary vasodilation, epicardial pacing guarantees rate-dependent cardiac output, and selective inhaled nitric oxide unloads the donor RV.',
      },
      {
        id: 'atropine_and_phenylephrine_bolus',
        isCorrect: false,
        labelFa:
          'تکرار آتروپین وریدی همراه با دوز بالای فنیل‌افرین برای بالا بردن مقاومت عروق ریوی و سیستمیک',
        labelEn:
          'Repeated IV atropine boluses plus high-dose phenylephrine to raise pulmonary and systemic resistance',
        rationaleFa:
          'نادرست؛ آتروپین بی‌اثر است و فنیل‌افرین مقاومت شریان ریوی را تشدید و بطن راست را قفل می‌کند.',
        rationaleEn:
          'Harmful error. Atropine fails in denervated hearts and phenylephrine constricts pulmonary arteries, collapsing the RV.',
      },
      {
        id: 'digoxin_loading_and_fluid_bolus',
        isCorrect: false,
        labelFa:
          'بارگیری دیگوکسین وریدی و تزریق ۲ لیتر سالین برای پر کردن دهلیز راست',
        labelEn:
          'IV digoxin loading plus 2 L saline bolus to fill the right atrium',
        rationaleFa:
          'نادرست؛ دیگوکسین در قلب بدون عصب واگ اثر گره AV ضعیفی دارد و حجم اضافه ادم بطن راست را بدتر می‌کند.',
        rationaleEn:
          'Incorrect. Digoxin relies heavily on vagal pathways and fluid loading worsens acute RV distension.',
      },
      {
        id: 'adenosine_rapid_push',
        isCorrect: false,
        labelFa:
          'تزریق سریع ۱۲ میلی‌گرم آدنوزین وریدی برای بازنشانی گره سینوسی',
        labelEn:
          'Rapid 12 mg IV adenosine push to reset sinus node automaticity',
        rationaleFa:
          'نادرست و بسیار خطرناک؛ قلب پیوندی عصب‌زدایی‌شده نسبت به آدنوزین حساسیت مفرط (Supersensitivity) دارد و حتی دوز معمولی ممکن است آسیستول طولانی ایجاد کند!',
        rationaleEn:
          'Catastrophic error! Denervated heart grafts exhibit extreme adenosine supersensitivity—standard doses trigger prolonged asystole.',
      },
    ],
    titration: {
      modeLabelFa: 'پیسینگ گرافت عصب‌زدایی‌شده و تخلیه فشار ریوی با iNO',
      modeLabelEn: 'Denervated Graft Chronotropy & iNO Pulmonary Unloading',
      primaryMetricLabelFa: 'ایندکس قلبی گرافت (CI)',
      primaryMetricLabelEn: 'Allograft Cardiac Index (CI)',
      primaryMetricShort: 'CI',
      primaryMetricUnit: 'L/min/m²',
      primaryMetricDecimals: 1,
      primaryAxisMin: 1.0,
      primaryAxisMax: 4.0,
      primaryAxisMid: 2.5,
      baselinePrimaryMetric: 1.6,
      secondaryMetricLabelFa: 'فشار متوسط شریان ریوی (mPAP)',
      secondaryMetricLabelEn: 'Mean Pulmonary Artery Pressure (mPAP)',
      secondaryMetricShort: 'mPAP',
      secondaryMetricUnit: 'mmHg',
      secondaryAxisMin: 12,
      secondaryAxisMax: 46,
      secondaryAxisMid: 26,
      secondaryMetricDecimals: 0,
      baselineSecondaryMetric: 38,
      clinicalIndexLabelFa: 'تعادل برون‌ده گرافت و بار بطن راست',
      clinicalIndexLabelEn: 'Graft Output / RV Afterload Index',
      primaryControl: {
        labelFa: 'هدف ضربان پیسینگ / ایزوپروترنول (Target HR)',
        labelEn: 'Pacing / Isoproterenol Target HR',
        unit: 'bpm',
        min: 60,
        max: 135,
        step: 5,
        initial: 65,
        targetMin: 95,
        targetMax: 110,
        optimal: 105,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'نیتریک اکسید استنشاقی (Inhaled NO)',
        labelEn: 'Inhaled Nitric Oxide (iNO)',
        unit: 'ppm',
        min: 0,
        max: 45,
        step: 5,
        initial: 5,
        targetMin: 20,
        targetMax: 30,
        optimal: 25,
        decimals: 0,
      },
      targetPrimaryMin: 2.4,
      targetPrimaryMax: 3.4,
      targetSecondaryMin: 18,
      targetSecondaryMax: 26,
      targetGoalFa:
        'هدف: ارتقای CI به ۲٫۴ تا ۳٫۴ L/min/m² با هدف ضربان ۹۵ تا ۱۱۰ bpm + کاهش mPAP به ۱۸ تا ۲۶ mmHg با iNO برابر ۲۰ تا ۳۰ ppm',
      targetGoalEn:
        'Target: Raise CI to 2.4–3.4 L/min/m² at HR 95–110 bpm + reduce mPAP to 18–26 mmHg with iNO 20–30 ppm',
      lowPrimaryNoteFa:
        'خطر: ضربان پایه ناکافی (<95 bpm)؛ گرافت سفت با حجم ضربه‌ای ثابت در شوک کم‌برون‌ده (CI < 2.4) باقی می‌ماند.',
      lowPrimaryNoteEn:
        'Critical: Insufficient chronotropy (<95 bpm); stiff allograft remains in low-output shock (CI < 2.4).',
      targetNoteFa:
        'محدوده بهینه: برون‌ده قلبی مطلوب، بطن راست تخلیه‌شده و خون‌رسانی کرونری پایدار.',
      targetNoteEn:
        'Optimal Window: Restored cardiac index, decompressed donor RV, and steady coronary perfusion.',
      highPrimaryNoteFa:
        'خطر: تاکی‌کاردی افراطی (>115 bpm) زمان پرشدگی دیاستولی را کوتاه و ایسکمی زیراندوکارد گرافت را تشدید می‌کند.',
      highPrimaryNoteEn:
        'Hazard: Excessive tachycardia (>115 bpm) truncates diastolic filling and provokes subendocardial graft ischemia.',
      lowSecondaryNoteFa:
        'هشدار: دوز بیش از حد iNO (>35 ppm) خطر مت‌هموگلوبینمی و مسمومیت دی‌اکسید نیتروژن (NO₂) ایجاد می‌کند.',
      lowSecondaryNoteEn:
        'Hazard: Excessive iNO (>35 ppm) risks methemoglobinemia and toxic NO₂ airway injury.',
      highSecondaryNoteFa:
        'خطر: iNO ناکافی (<20 ppm)؛ فشار شریان ریوی بالای ۲۶ mmHg باقی مانده و نارسایی بطن راست تشدید می‌شود.',
      highSecondaryNoteEn:
        'Warning: Inadequate iNO (<20 ppm); mPAP stays >26 mmHg with ongoing RV distension.',
      extraHazardNoteFa:
        'هشدار بحرانی: تاکی‌کاردی ایسکمیک یا سمیت مت‌هموگلوبین iNO — نیاز به اصلاح فوری!',
      extraHazardNoteEn:
        'Critical Hazard: Graft demand ischemia or iNO methemoglobin toxicity—adjust immediately!',
    },
    reassessmentPromptFa:
      'کدام قاعده فارماکولوژیک و پایش بالینی در مراقبت از قلب پیوندی تحت iNO الزامی است؟',
    reassessmentPromptEn:
      'Which pharmacologic precaution and bedside monitoring rule is mandatory for a denervated heart on iNO?',
    reassessmentOptions: [
      {
        id: 'avoid_atropine_adenosine_monitor_methgb',
        isCorrect: true,
        labelFa:
          'پرهیز قطعی از آتروپین (بی‌اثر) و دوز معمول آدنوزین (خطر آسیستول)، پایش مت‌هموگلوبین حین iNO و آماده‌باش VA-ECMO در صورت تداوم CI زیر ۲٫۰',
        labelEn:
          'Strictly avoid atropine (ineffective) and standard-dose adenosine (asystole risk), track serial methemoglobin on iNO, and maintain VA-ECMO standby if CI stays <2.0',
        rationaleFa:
          'کاملاً درست است. درک فیزیولوژی قلب عصب‌زدایی‌شده (بی‌اثری آتروپین و حساسیت مفرط به آدنوزین)، پایش مت‌هموگلوبین و تشخیص زودهنگام نیاز به VA-ECMO کلید بقا در PGD است.',
        rationaleEn:
          'Precisely correct. Respecting denervated pharmacology (atropine failure, adenosine supersensitivity), monitoring methemoglobin, and early mechanical support escalation save severe PGD grafts.',
      },
      {
        id: 'abruptly_stop_ino_when_mpap_24',
        isCorrect: false,
        labelFa:
          'قطع ناگهانی iNO در همان لحظه که mPAP به ۲۴ رسید بدون کاهش تدریجی',
        labelEn:
          'Abruptly shut off iNO the moment mPAP reaches 24 mmHg without gradual weaning',
        rationaleFa:
          'نادرست و خطرناک؛ قطع ناگهانی iNO باعث هیپرتانسیون ریوی بازگشتی (Rebound PH) و ایست حاد بطن راست می‌شود.',
        rationaleEn:
          'Dangerous error. Sudden iNO cessation triggers severe rebound pulmonary hypertension and acute RV arrest.',
      },
      {
        id: 'disconnect_epicardial_wires_immediately',
        isCorrect: false,
        labelFa:
          'خارج کردن سیم‌های پیسینگ اپیکاردیال در ساعت ۶ پس از جراحی',
        labelEn:
          'Pull out temporary epicardial pacing wires 6 hours post-transplant',
        rationaleFa:
          'نادرست؛ سیم‌های پیسینگ اپیکاردیال خط نجات حیاتی در اختلال گره سینوسی روزهای اول پیوند هستند.',
        rationaleEn:
          'Incorrect. Temporary epicardial pacing wires are an indispensable safeguard against early sinus node dysfunction.',
      },
      {
        id: 'give_propranolol_for_hr_105',
        isCorrect: false,
        labelFa:
          'تجویز پروپرانولول برای پایین آوردن ضربان ۱۰۵ به ۶۵ bpm',
        labelEn:
          'Administer IV propranolol to bring HR 105 down to 65 bpm',
        rationaleFa:
          'نادرست؛ ضربان ۹۵–۱۱۰ در روز اول پس از پیوند قلب فیزیولوژیک و برای حفظ برون‌ده قلبی ضروری است.',
        rationaleEn:
          'Incorrect. HR 95–110 bpm is the desired physiologic target post-OHT to preserve cardiac output.',
      },
    ],
    pearlFa:
      'مروارید بالینی پیوند قلب: در قلب عصب‌زدایی‌شده، آتروپین بی‌اثر و آدنوزین بشدت خطرناک (آسیستول) است. ضربان هدف روز اول ۹۵–۱۱۲ bpm با پیسینگ/ایزوپروترنول است و iNO باید همیشه به‌صورت تدریجی کم شود تا ری‌باند بطن راست رخ ندهد.',
    pearlEn:
      'Heart Transplant Pearl: Denervated allografts ignore atropine and suffer prolonged asystole from standard adenosine. Target HR 95–112 bpm via pacing/isoproterenol, unload the RV with iNO, and never stop iNO abruptly.',
  },

  cni_neurotoxicity_pres_tma: {
    id: 'cni_neurotoxicity_pres_tma',
    code: 'TX-04',
    index: 3,
    category: 'immunosuppression_toxicity',
    primarySystem: 'nervous',
    targetAnatomyId: 'brain',
    targetScale: 'macro',
    titleFa:
      'سمیت عصبی تاکرولیموس (PRES) و تداخل آزول CYP3A4 — مهار تشنج، فشارخون و میکروآنژیوپاتی (Tac 28.4 · MAP 137)',
    titleEn:
      'Tacrolimus Neurotoxicity (PRES) & CYP3A4 Azole Interaction — Seizure, BP & TMA Rescue (Tac 28.4, MAP 137)',
    subtitleFa:
      'اصلاح تداخل پوزاکونازول-تاکرولیموس و پل ایمونوساپرشن + کاهش کنترل‌شده MAP بدون ایسکمی واترشد + جایگزینی منیزیم و لوتیراستام',
    subtitleEn:
      'Posaconazole-Tacrolimus CYP3A4 Reconciliation + Controlled MAP Reduction Without Watershed Stroke + Mg²⁺ & Levetiracetam',
    patientProfileFa:
      'زن ۳۴ ساله · هفته ۴ پس از پیوند ریه · شروع پوزاکونازول ۵ روز قبل · کوری قشری و تشنج · BP 186/112 · Tac 28.4 ng/mL · پلاکت 48k · Mg 1.1',
    patientProfileEn:
      '34yo Female · Week 4 Post-Lung Transplant · Started Posaconazole 5d Ago · Cortical Blindness & Seizure · BP 186/112 · Tac 28.4 · Plt 48k · Mg 1.1',
    clinicalSummaryFa:
      'بیمار ۳۴ ساله در هفته چهارم پس از پیوند ریه، ۵ روز پس از افزودن پوزاکونازول ضدقارچ، دچار سردرد شدید، کوری قشری دوطرفه، تشنج تونیک-کلونیک و فشار خون ۱۸۶/۱۱۲ (MAP 137) شده است. سطح تاکرولیموس به ۲۸٫۴ ng/mL جهش کرده و شواهد همولیز میکروآنژیوپاتیک (شیستوسیت +۴، LDH 980، پلاکت ۴۸ هزار) همراه با هیپومنیزمی شدید (Mg 1.1) دیده می‌شود.',
    clinicalSummaryEn:
      'Four weeks after lung transplantation—and 5 days after adding posaconazole prophylaxis—a 34-year-old female develops cortical blindness, generalized tonic-clonic seizures, and BP 186/112 mmHg (MAP 137). Tacrolimus trough has surged to 28.4 ng/mL due to potent CYP3A4 inhibition, accompanied by transplant-associated thrombotic microangiopathy (schistocytes 4+, LDH 980, platelets 48k) and severe hypomagnesemia (1.1 mg/dL).',
    telemetryValues: [
      {
        id: 'tac_level',
        labelFa: 'سطح خونی تاکرولیموس',
        labelEn: 'Tacrolimus Trough',
        value: '28.4',
        unit: 'ng/mL',
        reference: '6.0–10.0',
        status: 'critical',
      },
      {
        id: 'map',
        labelFa: 'فشار شریانی متوسط (MAP)',
        labelEn: 'Mean Arterial Pressure (MAP)',
        value: '137',
        unit: 'mmHg',
        reference: '92–108',
        status: 'critical',
      },
      {
        id: 'platelets',
        labelFa: 'پلاکت خون (نشانه TMA)',
        labelEn: 'Platelets (TMA Marker)',
        value: '48',
        unit: '×10³/µL',
        reference: '150–400',
        status: 'critical',
      },
      {
        id: 'ldh',
        labelFa: 'آنزیم همولیز LDH',
        labelEn: 'Hemolysis LDH',
        value: '980',
        unit: 'U/L',
        reference: '120–240',
        status: 'critical',
      },
      {
        id: 'mg',
        labelFa: 'منیزیم سرم (آستانه تشنج)',
        labelEn: 'Serum Magnesium (Mg²⁺)',
        value: '1.1',
        unit: 'mg/dL',
        reference: '1.8–2.4',
        status: 'critical',
      },
      {
        id: 'gcs',
        labelFa: 'وضعیت عصبی / بینایی',
        labelEn: 'Neuro / Visual Exam',
        value: 'Post-ictal',
        unit: '',
        reference: 'Alert',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'کدام فرآیند دارویی-پاتوفیزیولوژیک باعث بروز هم‌زمان کوری قشری، تشنج، فشارخون بحرانی و پلاکت ۴۸ هزار شده است؟',
    interpretationPromptEn:
      'Which pharmacologic-pathophysiologic cascade explains the simultaneous cortical blindness, seizures, severe hypertension, and thrombocytopenia?',
    interpretationOptions: [
      {
        id: 'azole_cyp3a4_tac_pres_tma',
        isCorrect: true,
        labelFa:
          'مهار شدید CYP3A4 توسط پوزاکونازول سطح تاکرولیموس را به محدوده سمی (28.4) رسانده و سبب آسیب اندوتلیال مغزی (سندرم PRES خلفی) و میکروآنژیوپاتی ترومبوتیک ناشی از CNI (TA-TMA) شده است',
        labelEn:
          'Potent CYP3A4 inhibition by posaconazole drove tacrolimus to toxic levels (28.4), triggering endothelial injury, posterior reversible encephalopathy syndrome (PRES), and CNI-induced TMA',
        rationaleFa:
          'کاملاً درست است. آزول‌های ضدقارچ (وریکونازول/پوزاکونازول) مهارکننده قوی CYP3A4 هستند و بدون کاهش ۶۰–۷۵٪ دوز تاکرولیموس، سمیت برق‌آسای عصبی (PRES) و اندوتلیال (TMA) ایجاد می‌کنند.',
        rationaleEn:
          'Precisely correct. Mold-active triazoles potently inhibit CYP3A4/P-gp metabolism of tacrolimus; failing to pre-emptively cut tacrolimus dose by 60–75% precipitates endothelial barrier breakdown (PRES) and microangiopathic hemolysis (TA-TMA).',
      },
      {
        id: 'subtherapeutic_rejection_only',
        isCorrect: false,
        labelFa:
          'دوز ناکافی تاکرولیموس و رد حاد ریه که نیازمند افزایش فوری دوز تاکرولیموس است',
        labelEn:
          'Sub-therapeutic tacrolimus causing acute lung rejection requiring immediate dose escalation',
        rationaleFa:
          'نادرست و فاجعه‌بار؛ سطح ۲۸٫۴ نزدیک به سه برابر حد درمانی است و افزایش دوز سبب خونریزی مغزی و مرگ می‌شود.',
        rationaleEn:
          'Catastrophic error. A trough of 28.4 ng/mL is profoundly toxic; adding more tacrolimus risks fatal cerebral hemorrhage.',
      },
      {
        id: 'benign_migraine_aura',
        isCorrect: false,
        labelFa:
          'اورای میگرن خوش‌خیم بدون ارتباط با داروهای پیوند یا همولیز',
        labelEn:
          'Benign ocular migraine aura unrelated to transplant medications or thrombocytopenia',
        rationaleFa:
          'نادرست؛ شیستوسیت +۴، LDH 980، تشنج و سطح تاکرولیموس ۲۸٫۴ اورژانس سمیت CNI و PRES هستند.',
        rationaleEn:
          'Incorrect. Seizures, severe hypertension, schistocytes, and tacrolimus 28.4 constitute a life-threatening CNI emergency.',
      },
      {
        id: 'opioid_withdrawal_syndrome',
        isCorrect: false,
        labelFa:
          'سندرم ترک اپیوئیدها که با تزریق مرفین برطرف می‌شود',
        labelEn:
          'Acute opioid withdrawal fully reversed by IV morphine infusion',
        rationaleFa:
          'نادرست؛ ترک اپیوئید باعث کوری قشری، همولیز میکروآنژیوپاتیک و تاکرولیموس ۲۸٫۴ نمی‌شود.',
        rationaleEn:
          'Incorrect. Opioid withdrawal does not explain cortical blindness, schistocytic hemolysis, or toxic tacrolimus levels.',
      },
    ],
    strategyPromptFa:
      'استراتژی درمانی ایمن برای کنترل هم‌زمان PRES، سمیت CNI و حفظ پیوند ریه کدام است؟',
    strategyPromptEn:
      'What is the safe management strategy to reverse PRES and CNI-TMA without precipitating lung allograft rejection?',
    strategyOptions: [
      {
        id: 'hold_tac_bridge_nicardipine_levetiracetam_mg',
        isCorrect: true,
        labelFa:
          'توقف موقت تاکرولیموس (تعدیل ۷۰–۹۰٪ + پل ایمونوساپرشن استروئید/تعدیل‌یافته) + کاهش تدریجی MAP (حداکثر ۲۰–۲۵٪) با نیکاردیپین + منیزیم وریدی و لوتیراستام (بدون تداخل CYP3A4)',
        labelEn:
          'Hold/reconcile tacrolimus (70–90% reduction with steroid/non-CNI bridge) + controlled 20–25% MAP lowering via IV nicardipine + IV magnesium & levetiracetam (zero CYP3A4 induction)',
        rationaleFa:
          'کاملاً درست است. نگه داشتن موقت تاکرولیموس با حفظ پوشش پایه ایمونوساپرشن مانع رد ریه می‌شود؛ نیکاردیپین فشار خون را دقیق و بدون افت ناگهانی واترشد کنترل می‌کند و لوتیراستام برخلاف فنی‌توئین، متابولیسم داروهای پیوند را مختل نمی‌کند.',
        rationaleEn:
          'Precisely correct. Holding tacrolimus while maintaining bridge immunosuppression resolves PRES/TMA without lung rejection. Titratable nicardipine prevents watershed hypoperfusion, and levetiracetam controls seizures cleanly without CYP3A4 enzyme induction.',
      },
      {
        id: 'phenytoin_and_drop_map_to_65',
        isCorrect: false,
        labelFa:
          'بارگیری فنی‌توئین وریدی و کاهش سریع MAP از ۱۳۷ به ۶۵ در عرض ۱۰ دقیقه',
        labelEn:
          'IV phenytoin load plus immediate MAP reduction from 137 down to 65 mmHg within 10 minutes',
        rationaleFa:
          'نادرست و آسیب‌رسان؛ افت بیش از ۲۵٪ فشار در PRES موجب سکته ایسکمیک واترشد می‌شود و فنی‌توئین به عنوان القاکننده قوی CYP3A4 تعادل ایمونوساپرشن را برای هفته‌ها برهم می‌زند.',
        rationaleEn:
          'Harmful error. Dropping MAP by >50% causes watershed cerebral infarction, and phenytoin strongly induces CYP3A4, destabilizing transplant drug levels.',
      },
      {
        id: 'continue_tacrolimus_give_platelets',
        isCorrect: false,
        labelFa:
          'ادامه دوز فعلی تاکرولیموس و تزریق ۳ واحد پلاکت برای بالا بردن شمارش پلاکت',
        labelEn:
          'Continue current tacrolimus dose and transfuse 3 units of platelets to correct thrombocytopenia',
        rationaleFa:
          'نادرست و خطرناک؛ ادامه تاکرولیموس سمیت عصبی را تشدید و تزریق پلاکت در TMA ترومبوز میکروواسکولار را شعله‌ور می‌کند.',
        rationaleEn:
          'Dangerous error. Continuing toxic CNI worsens PRES, and platelet transfusion fuels microvascular thrombosis in TMA.',
      },
      {
        id: 'stop_all_transplant_meds_forever',
        isCorrect: false,
        labelFa:
          'قطع ۱۰۰٪ و کامل تمام داروهای پیوند (تاکرولیموس، استروئید و MMF) به‌طور هم‌زمان',
        labelEn:
          'Stop 100% of all transplant immunosuppression (tacrolimus, steroids, and MMF) simultaneously',
        rationaleFa:
          'نادرست؛ قطع ۱۰۰٪ تمام ایمونوساپرشن بدون پل درمانی، در هفته چهارم پیوند ریه به رد حاد برق‌آسا منجر می‌شود.',
        rationaleEn:
          'Unsafe error. Total abrupt immunosuppression withdrawal at week 4 triggers fulminant lung allograft rejection.',
      },
    ],
    titration: {
      modeLabelFa: 'تعدیل تداخل CYP3A4 تاکرولیموس و کنترل تدریجی فشار خون PRES',
      modeLabelEn: 'Tacrolimus CYP3A4 Clearance & Controlled PRES MAP Titration',
      primaryMetricLabelFa: 'سطح پیش‌بینی‌شده تاکرولیموس',
      primaryMetricLabelEn: 'Predicted Tacrolimus Trough',
      primaryMetricShort: 'Tac',
      primaryMetricUnit: 'ng/mL',
      primaryMetricDecimals: 1,
      primaryAxisMin: 2,
      primaryAxisMax: 30,
      primaryAxisMid: 14,
      baselinePrimaryMetric: 28.4,
      secondaryMetricLabelFa: 'فشار شریانی متوسط مغزی (MAP)',
      secondaryMetricLabelEn: 'Mean Arterial Pressure (MAP)',
      secondaryMetricShort: 'MAP',
      secondaryMetricUnit: 'mmHg',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 60,
      secondaryAxisMax: 150,
      secondaryAxisMid: 105,
      baselineSecondaryMetric: 137,
      clinicalIndexLabelFa: 'ایمنی سد خونی-مغزی و محافظت پیوند ریه',
      clinicalIndexLabelEn: 'BBB Neuroprotection / Graft Safety Index',
      primaryControl: {
        labelFa: 'درصد کاهش دوز تاکرولیموس با پل درمانی (CNI Reduction)',
        labelEn: 'Tacrolimus Dose Reduction (with Bridge)',
        unit: '%',
        min: 0,
        max: 100,
        step: 5,
        initial: 15,
        targetMin: 70,
        targetMax: 85,
        optimal: 80,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'انفوزیون نیکاردیپین وریدی (IV Nicardipine)',
        labelEn: 'IV Nicardipine Infusion',
        unit: 'mg/h',
        min: 0,
        max: 15,
        step: 1,
        initial: 1,
        targetMin: 6,
        targetMax: 9,
        optimal: 7,
        decimals: 0,
      },
      targetPrimaryMin: 5.8,
      targetPrimaryMax: 10.2,
      targetSecondaryMin: 92,
      targetSecondaryMax: 108,
      targetGoalFa:
        'هدف: کاهش سطح تاکرولیموس به ۵٫۸ تا ۱۰٫۲ ng/mL با تعدیل ۷۰–۸۵٪ دوز (بدون قطع ۱۰۰٪ پوشش) + کنترل MAP در ۹۲ تا ۱۰۸ mmHg با نیکاردیپین ۶ تا ۹ mg/h',
      targetGoalEn:
        'Target: Bring Tacrolimus to 5.8–10.2 ng/mL via 70–85% reduction (avoiding 100% unbridged withdrawal) + control MAP at 92–108 mmHg via nicardipine 6–9 mg/h',
      lowPrimaryNoteFa:
        'هشدار: قطع بیش از حد (>90%) بدون پل درمانی سطح سرکوب ایمنی را زیر ۶٫۰ می‌برد و ریسک رد حاد پیوند ریه را بالا می‌برد.',
      lowPrimaryNoteEn:
        'Hazard: Unbridged >90% reduction drops CNI protection below 6.0 ng/mL, risking acute lung allograft rejection.',
      targetNoteFa:
        'محدوده بهینه: افت ایمن تاکرولیموس، کاهش کنترل‌شده ۲۰–۲۵٪ فشار خون و برگشت‌پذیری کامل ادم وازوژنیک PRES.',
      targetNoteEn:
        'Optimal Window: Safe tacrolimus clearance, controlled 20–25% MAP reduction, and reversible PRES vasogenic edema.',
      highPrimaryNoteFa:
        'خطر: کاهش دوز ناکافی (<70%)؛ سطح تاکرولیموس بالای ۱۰ باقی مانده و تشنج/همولیز TMA ادامه می‌یابد.',
      highPrimaryNoteEn:
        'Critical: Inadequate dose cut (<70%); toxic tacrolimus (>10 ng/mL) sustains seizures and TMA hemolysis.',
      lowSecondaryNoteFa:
        'خطر: نیکاردیپین بیش از حد (>10 mg/h) MAP را زیر ۹۲ می‌اندازد و در مغز دچار اختلال اتورگولاسیون سکته واترشد ایجاد می‌کند!',
      lowSecondaryNoteEn:
        'Critical: Excessive nicardipine (>10 mg/h) drops MAP <92 mmHg, causing watershed cerebral ischemia in PRES!',
      highSecondaryNoteFa:
        'هشدار: فشار خون همچنان بحرانی (MAP > 108)؛ ادم وازوژنیک پس‌سری و خطر خونریزی داخل مغزی ادامه دارد.',
      highSecondaryNoteEn:
        'Warning: Persistent severe hypertension (MAP > 108 mmHg); occipital edema and hemorrhage risk remain high.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر سکته ایسکمیک واترشد یا رد حاد پیوند ریه بر اثر قطع ۱۰۰٪ بدون پل!',
      extraHazardNoteEn:
        'Critical Hazard: Risk of watershed stroke or unbridged acute lung graft rejection!',
    },
    reassessmentPromptFa:
      'کدام جبران الکترولیتی، ضدتشنج انتخابی و تصویربرداری تاییدکننده برای این بیمار ضروری است؟',
    reassessmentPromptEn:
      'Which electrolyte correction, antiseizure agent, and confirmatory imaging are mandatory for this patient?',
    reassessmentOptions: [
      {
        id: 'iv_magnesium_levetiracetam_mri_flair',
        isCorrect: true,
        labelFa:
          'جبران فوری منیزیم وریدی (Mg > 2.0 mg/dL) + لوتیراستام (فاقد تداخل CYP3A4) + MRI مغز با نمای FLAIR جهت تایید ادم وازوژنیک پس‌سری-آهیانه‌ای و پایش روزانه سطح تاکرولیموس',
        labelEn:
          'Immediate IV magnesium repletion (goal >2.0 mg/dL) + levetiracetam (no CYP3A4 interaction) + brain MRI FLAIR confirming parieto-occipital vasogenic edema + daily tacrolimus troughs',
        rationaleFa:
          'کاملاً درست است. هیپومنیزمی ناشی از تاکرولیموس آستانه تشنج را به‌شدت پایین می‌آورد، لوتیراستام امن‌ترین ضدتشنج در بیماران پیوندی است و MRI FLAIR تشخیص PRES را از سکته ایسکمیک متمایز می‌کند.',
        rationaleEn:
          'Precisely correct. CNI-induced renal magnesium wasting sharply lowers the seizure threshold, levetiracetam avoids CYP3A4 disruption, and MRI FLAIR distinguishes reversible vasogenic PRES edema from acute infarction.',
      },
      {
        id: 'carbamazepine_no_mg_check',
        isCorrect: false,
        labelFa:
          'شروع کاربامازپین خوراکی بدون اصلاح منیزیم و بدون تصویربرداری مغزی',
        labelEn:
          'Start oral carbamazepine without magnesium repletion or neuroimaging',
        rationaleFa:
          'نادرست؛ کاربامازپین القاکننده بسیار قوی CYP3A4 است و سطح ایمونوساپرشن را سقوط می‌دهد؛ اصلاح منیزیم نیز ضروری است.',
        rationaleEn:
          'Incorrect. Carbamazepine is a potent CYP3A4 inducer that crashes immunosuppressant levels, and hypomagnesemia must be corrected.',
      },
      {
        id: 'double_posaconazole_dose',
        isCorrect: false,
        labelFa:
          'دوبرابر کردن دوز پوزاکونازول برای پیشگیری از قارچ مغزی',
        labelEn:
          'Double the posaconazole dose to prevent fungal meningitis',
        rationaleFa:
          'نادرست؛ پوزاکونازول عامل اصلی مهار CYP3A4 و سمیت فعلی تاکرولیموس است.',
        rationaleEn:
          'Incorrect. Posaconazole is the exact CYP3A4 inhibitor driving the current tacrolimus overdose.',
      },
      {
        id: 'lp_before_neuroimaging_plt_48k',
        isCorrect: false,
        labelFa:
          'پونکسیون کمری (LP) فوری پیش از تصویربرداری مغزی در حالی که پلاکت ۴۸ هزار است',
        labelEn:
          'Immediate lumbar puncture before neuroimaging with platelets at 48k and focal visual deficits',
        rationaleFa:
          'نادرست و خطرناک؛ در حضور ادم مغزی، تشنج و ترومبوسیتوپنی زیر ۵۰ هزار، LP بدون تصویربرداری ریسک هرنیاسیون و هماتوم اپیدورال دارد.',
        rationaleEn:
          'Unsafe error. Performing LP prior to imaging with platelets <50k and cerebral edema risks herniation and spinal hematoma.',
      },
    ],
    pearlFa:
      'مروارید بالینی ایمونوساپرشن: هرگاه داروی ضدقارچ آزول (وریکونازول/پوزاکونازول) به بیمار تحت تاکرولیموس اضافه می‌شود، دوز تاکرولیموس باید پیشگیرانه ۶۰–۷۵٪ کاهش یابد. در PRES، منیزیم را اصلاح، لوتیراستام انتخاب و MAP را فقط ۲۰–۲۵٪ پایین بیاورید.',
    pearlEn:
      'Immunosuppression Pearl: Adding mold-active triazoles mandates a preemptive 60–75% tacrolimus dose cut. In CNI-induced PRES, replete magnesium, choose levetiracetam over CYP3A4 inducers, and cap initial MAP lowering at 20–25%.',
  },

  opportunistic_cmv_pneumonitis: {
    id: 'opportunistic_cmv_pneumonitis',
    code: 'TX-05',
    index: 4,
    category: 'opportunistic_infection',
    primarySystem: 'respiratory',
    targetAnatomyId: 'alveoli',
    targetScale: 'micro',
    titleFa:
      'پنومونیت مهاجم CMV در پیوند ریه (D+/R−) — گانسیکلوویر وریدی و تعدیل MMF با مهار نوتروپنی (VL 420k · ANC 1.1)',
    titleEn:
      'Tissue-Invasive CMV Pneumonitis in Lung Transplant (D+/R−) — IV Ganciclovir & MMF Step-Down Guard (VL 420k, ANC 1.1)',
    subtitleFa:
      'درمان ضدویروسی گانسیکلوویر با دوز تنظیم‌شده کلیوی + کاهش پلکانی MMF برای بازگشت ایمنی سلولی بدون نوتروپنی کشنده یا رد حاد',
    subtitleEn:
      'Renally Adjusted IV Ganciclovir Viral Clearance + Stepped MMF Reduction Balancing Neutropenia Guard vs Acute Lung Rejection',
    patientProfileFa:
      'مرد ۵۹ ساله · ماه ۴ پس از پیوند دوطرفه ریه (D+/R−) · قطع زودهنگام پروفیلاکسی · SpO₂ 84% · BAL CMV 420,000 IU/mL · ANC 1.1',
    patientProfileEn:
      '59yo Male · Month 4 Post-Bilateral Lung Transplant (CMV D+/R−) · Early Prophylaxis Stop · SpO₂ 84% · BAL CMV 420,000 IU/mL · ANC 1.1',
    clinicalSummaryFa:
      'بیمار ۵۹ ساله چهار ماه پس از پیوند دوطرفه ریه (اهداکننده CMV مثبت به گیرنده منفی) به‌دنبال قطع زودهنگام والگانسیکلوویر با تب، هیپوکسی (SpO₂ 84%) و کدورت‌های شیشه‌مات دوطرفه مراجعه کرده است. لاواژ برونکوآلوئولار بار ویروسی ۴۲۰,۰۰۰ IU/mL و انکلوزیون‌های هسته‌ای «چشم جغد» را نشان می‌دهد. دوز پایین گانسیکلوویر مقاومت UL97 ایجاد می‌کند و دوز بالای آن همراه با MMF کامل، مغز استخوان را سرکوب و نوتروپنی بحرانی می‌آفریند.',
    clinicalSummaryEn:
      'Four months after bilateral lung transplantation (high-risk CMV Donor+/Recipient− mismatch) following premature prophylaxis cessation, a 59-year-old male presents with fever, hypoxemia (SpO₂ 84%), and bilateral ground-glass infiltrates. BAL confirms 420,000 IU/mL CMV DNA with owl-eye intranuclear inclusions and ANC 1.1 ×10³/µL. Under-dosed ganciclovir selects UL97 resistance, whereas overdosing alongside full-dose mycophenolate causes severe myelosuppression.',
    telemetryValues: [
      {
        id: 'cmv_vl',
        labelFa: 'بار ویروسی CMV (BAL)',
        labelEn: 'BAL CMV Viral Load',
        value: '420k',
        unit: 'IU/mL',
        reference: 'Undetectable',
        status: 'critical',
      },
      {
        id: 'anc',
        labelFa: 'شمارش مطلق نوتروفیل (ANC)',
        labelEn: 'Absolute Neutrophil Count',
        value: '1.1',
        unit: '×10³/µL',
        reference: '2.0–4.5',
        status: 'caution',
      },
      {
        id: 'spo2',
        labelFa: 'اشباع اکسیژن شریانی (SpO₂)',
        labelEn: 'Arterial SpO₂',
        value: '84',
        unit: '%',
        reference: '94–98',
        status: 'critical',
      },
      {
        id: 'crcl',
        labelFa: 'کلیرانس کراتینین (CrCl)',
        labelEn: 'Creatinine Clearance',
        value: '78',
        unit: 'mL/min',
        reference: '> 70',
        status: 'normal',
      },
      {
        id: 'mismatch',
        labelFa: 'وضعیت سرولوژی اهداکننده/گیرنده',
        labelEn: 'Donor/Recipient Serostatus',
        value: 'D+ / R−',
        unit: '',
        reference: 'High Risk',
        status: 'critical',
      },
      {
        id: 'mmf_dose',
        labelFa: 'دوز فعلی مایکوفنولات (MMF)',
        labelEn: 'Current Mycophenolate (MMF)',
        value: '2000',
        unit: 'mg/d',
        reference: 'Step-Down',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا ترکیب سرولوژی اهداکننده مثبت به گیرنده منفی (D+/R−) همراه با قطع زودهنگام پروفیلاکسی بیشترین ریسک پنومونیت مهاجم CMV را دارد؟',
    interpretationPromptEn:
      'Why does CMV Donor+/Recipient− (D+/R−) serostatus combined with early prophylaxis withdrawal carry the highest risk for tissue-invasive CMV pneumonitis?',
    interpretationOptions: [
      {
        id: 'naive_recipient_lacks_cmv_tcells',
        isCorrect: true,
        labelFa:
          'گیرنده فاقد لنفوسیت‌های T خاطره‌ای ضد CMV است و همزمان ایمونوساپرشن قوی پیوند ریه پاسخ ایمنی اولیه را مهار کرده؛ بنابراین ویروس نهفته در بافت ریه اهداکننده به سرعت تکثیر مهاجم می‌یابد',
        labelEn:
          'The CMV-naive recipient lacks preexisting CMV-specific memory T cells while heavy lung-transplant immunosuppression blocks primary immunity, enabling explosive replication of donor-transmitted latent virus',
        rationaleFa:
          'کاملاً درست است. در پیوند ریه (که بالاترین بار لنفوئیدی و بالاترین شدت ایمونوساپرشن را دارد)، گیرنده D+/R− بدون ایمنی خاطره‌ای در برابر ری‌اکتیواسیون ویروس اهداکننده کاملاً بی‌دفاع است و نیازمند حداقل ۶ تا ۱۲ ماه پروفیلاکسی است.',
        rationaleEn:
          'Precisely correct. Lung allografts carry high latent viral loads and require heavy T-cell suppression; CMV-naive recipients lack cytotoxic T-cell memory, necessitating extended 6–12 month antiviral prophylaxis.',
      },
      {
        id: 'donor_antibodies_protect_recipient',
        isCorrect: false,
        labelFa:
          'آنتی‌بادی‌های بافت اهداکننده مصونیت دائمی ایجاد می‌کنند و بار ویروسی ۴۲۰ هزار صرفاً کلونیزاسیون بی‌ضرر است',
        labelEn:
          'Donor tissue antibodies confer lifelong protection, making BAL 420k IU/mL harmless colonization',
        rationaleFa:
          'نادرست؛ وجود هیپوکسی، کدورت‌های شیشه‌مات، بار ویروسی بالا و انکلوزیون چشم جغد تشخیص قطعی پنومونیت مهاجم بافتی CMV است.',
        rationaleEn:
          'Incorrect. Hypoxemia, bilateral infiltrates, 420k viral load, and owl-eye inclusions confirm severe tissue-invasive CMV disease.',
      },
      {
        id: 'pure_bacterial_aspiration',
        isCorrect: false,
        labelFa:
          'پنومونی آسپیراسیون باکتریال ساده بدون نقش پاتوژن ویروسی',
        labelEn:
          'Simple bacterial aspiration pneumonia with no viral pathogenesis',
        rationaleFa:
          'نادرست؛ انکلوزیون‌های هسته‌ای چشم جغد و DNA ویروسی ۴۲۰ هزار IU/mL پاتوگنومونیک CMV هستند.',
        rationaleEn:
          'Incorrect. Owl-eye nuclear inclusions and massive CMV viral load are diagnostic of invasive CMV pneumonitis.',
      },
      {
        id: 'increase_mmf_to_suppress_virus',
        isCorrect: false,
        labelFa:
          'افزایش دوز MMF به ۴۰۰۰ میلی‌گرم برای خاموش کردن التهاب ویروسی',
        labelEn:
          'Double MMF to 4,000 mg/day to suppress viral lung inflammation',
        rationaleFa:
          'نادرست و مهلک؛ افزایش MMF هم تکثیر ویروس را انفجاری می‌کند و هم نوتروپنی شدید مغز استخوان ایجاد می‌نماید.',
        rationaleEn:
          'Lethal error. Escalating MMF worsens viral replication and causes severe bone marrow aplasia.',
      },
    ],
    strategyPromptFa:
      'بسته درمانی استاندارد برای پنومونیت مهاجم بافتی CMV با هیپوکسی (SpO₂ 84%) کدام است؟',
    strategyPromptEn:
      'What is the standard therapeutic bundle for severe tissue-invasive CMV pneumonitis with hypoxemia (SpO₂ 84%)?',
    strategyOptions: [
      {
        id: 'iv_ganciclovir_5mgkg_stepdown_mmf_cmvig',
        isCorrect: true,
        labelFa:
          'گانسیکلوویر وریدی با دوز کامل تنظیم‌شده کلیوی (5 mg/kg هر ۱۲ ساعت) + کاهش پلکانی آنتی‌متابولیت MMF (۵۰–۷۵٪) با حفظ پایه تاکرولیموس/استروئید (+ CMV-IG کمکی در پنومونیت شدید ریه)',
        labelEn:
          'Full renally adjusted IV ganciclovir (5 mg/kg q12h) + stepped 50–75% MMF antimetabolite reduction while keeping baseline tacrolimus/steroids (+ adjunctive CMV-IG in severe lung disease)',
        rationaleFa:
          'کاملاً درست است. در بیماری مهاجم و تهدیدکننده حیات، گانسیکلوویر وریدی (نه خوراکی در فاز حاد هیپوکسیک) به همراه کاهش هوشمند MMF هم ویروس را مهار می‌کند و هم از هم‌افزایی مییلوساپرشن (نوتروپنی) جلوگیری می‌نماید.',
        rationaleEn:
          'Precisely correct. Severe hypoxemic CMV pneumonitis mandates IV ganciclovir 5 mg/kg q12h rather than oral therapy, paired with judicious MMF reduction to restore antiviral T-cell immunity and limit additive myelotoxicity.',
      },
      {
        id: 'oral_acyclovir_and_full_mmf',
        isCorrect: false,
        labelFa:
          'آسیکلوویر خوراکی با حفظ کامل MMF دو هزار میلی‌گرم',
        labelEn:
          'Oral acyclovir while maintaining full-dose MMF 2,000 mg/day',
        rationaleFa:
          'نادرست؛ آسیکلوویر فعالیت موثری علیه CMV ندارد و حفظ MMF کامل هم نوتروپنی و هم شکست درمان ویروسی می‌آورد.',
        rationaleEn:
          'Ineffective error. Acyclovir lacks clinical potency against CMV, and full MMF sustains myelosuppression and viral escape.',
      },
      {
        id: 'half_dose_ganciclovir_to_spare_wbc',
        isCorrect: false,
        labelFa:
          'نصف کردن دوز گانسیکلوویر به ۲٫۵ mg/kg با وجود عملکرد طبیعی کلیه جهت جلوگیری از افت WBC',
        labelEn:
          'Halve IV ganciclovir to 2.5 mg/kg despite normal renal function to spare white blood cells',
        rationaleFa:
          'نادرست و بسیار خطرساز؛ کاهش خودسرانه دوز گانسیکلوویر در کلیه سالم، جهش مقاومت ژن UL97 را القا می‌کند! برای مهار نوتروپنی باید MMF را کم کرد یا G-CSF افزود.',
        rationaleEn:
          'Critical stewardship error! Arbitrarily under-dosing ganciclovir with normal CrCl selects UL97-resistant CMV. Manage neutropenia by cutting MMF or adding G-CSF instead.',
      },
      {
        id: 'pulse_steroid_1000mg_no_antiviral',
        isCorrect: false,
        labelFa:
          'پالس ۱۰۰۰ میلی‌گرم متیل‌پردنیزولون بدون داروی ضدویروس',
        labelEn:
          'Pulse IV methylprednisolone 1,000 mg daily without antiviral therapy',
        rationaleFa:
          'نادرست و مرگبار؛ پالس استروئید بدون ضدویروس باعث پنومونیت نکروزان منتشر CMV و ARDS کشنده می‌شود.',
        rationaleEn:
          'Fatal error. High-dose steroids without ganciclovir unleash fulminant disseminated CMV pneumonitis.',
      },
    ],
    titration: {
      modeLabelFa: 'تیتراسیون ضدویروسی گانسیکلوویر و کاهش پلکانی MMF',
      modeLabelEn: 'IV Ganciclovir Viral Clearance & MMF Step-Down Protocol',
      primaryMetricLabelFa: 'کاهش لگاریتمی بار ویروسی CMV',
      primaryMetricLabelEn: 'CMV Viral Load Log₁₀ Clearance',
      primaryMetricShort: 'ΔCMV',
      primaryMetricUnit: 'log₁₀',
      primaryMetricDecimals: 1,
      primaryAxisMin: 0,
      primaryAxisMax: 4.0,
      primaryAxisMid: 2.0,
      baselinePrimaryMetric: 0.2,
      secondaryMetricLabelFa: 'شمارش مطلق نوتروفیل و ایمنی (ANC)',
      secondaryMetricLabelEn: 'Absolute Neutrophil Recovery (ANC)',
      secondaryMetricShort: 'ANC',
      secondaryMetricUnit: '×10³/µL',
      secondaryMetricDecimals: 1,
      secondaryAxisMin: 0.4,
      secondaryAxisMax: 4.5,
      secondaryAxisMid: 2.2,
      baselineSecondaryMetric: 1.1,
      clinicalIndexLabelFa: 'پاکسازی ویروس در برابر ریسک مقاومت/نوتروپنی',
      clinicalIndexLabelEn: 'Viral Suppression / Marrow & Graft Guard',
      primaryControl: {
        labelFa: 'دوز گانسیکلوویر وریدی (IV Ganciclovir q12h)',
        labelEn: 'IV Ganciclovir Dose (q12h)',
        unit: 'mg/kg',
        min: 1.5,
        max: 7.5,
        step: 0.5,
        initial: 2.5,
        targetMin: 4.5,
        targetMax: 5.5,
        optimal: 5.0,
        decimals: 1,
      },
      secondaryControl: {
        labelFa: 'درصد کاهش پلکانی مایکوفنولات (MMF Step-Down)',
        labelEn: 'Mycophenolate (MMF) Step-Down',
        unit: '%',
        min: 0,
        max: 100,
        step: 10,
        initial: 0,
        targetMin: 50,
        targetMax: 70,
        optimal: 60,
        decimals: 0,
      },
      targetPrimaryMin: 2.2,
      targetPrimaryMax: 3.4,
      targetSecondaryMin: 2.0,
      targetSecondaryMax: 3.6,
      targetGoalFa:
        'هدف: دستیابی به پاکسازی ۲٫۲ تا ۳٫۴ log₁₀ با گانسیکلوویر ۴٫۵ تا ۵٫۵ mg/kg هر ۱۲ ساعت + حفظ ANC در ۲٫۰ تا ۳٫۶ ×10³/µL با کاهش ۵۰–۷۰٪ دوز MMF',
      targetGoalEn:
        'Target: Achieve 2.2–3.4 log₁₀ viral clearance with IV ganciclovir 4.5–5.5 mg/kg q12h + restore ANC to 2.0–3.6 ×10³/µL via 50–70% MMF step-down',
      lowPrimaryNoteFa:
        'خطر: دوز زیرحد گانسیکلوویر (<4.5 mg/kg) پاکسازی ویروس را مختل و جهش مقاومت ژن UL97 را القا می‌کند!',
      lowPrimaryNoteEn:
        'Critical: Sub-therapeutic ganciclovir (<4.5 mg/kg) fails viral clearance and selects UL97 drug resistance!',
      targetNoteFa:
        'محدوده بهینه: پاکسازی سریع CMV، حفظ عملکرد مغز استخوان (ANC ایمن) و پیشگیری از رد حاد پیوند ریه.',
      targetNoteEn:
        'Optimal Window: Rapid CMV viral clearance, protected neutrophil recovery, and stable lung allograft tolerance.',
      highPrimaryNoteFa:
        'خطر: دوز مازاد گانسیکلوویر (>5.5 mg/kg) موجب مییلوساپرشن شدید، افت ANC زیر ۱٫۰ و سپسیس نوتروپنیک می‌شود.',
      highPrimaryNoteEn:
        'Hazard: Supratherapeutic ganciclovir (>5.5 mg/kg) causes profound bone marrow toxicity and neutropenic sepsis.',
      lowSecondaryNoteFa:
        'خطر: ANC زیر ۲٫۰ ×10³/µL باقی مانده است — یا MMF کافی کاهش نیافته یا سمیت مغز استخوان گانسیکلوویر رخ داده است.',
      lowSecondaryNoteEn:
        'Warning: ANC remains <2.0 ×10³/µL—either MMF was not stepped down sufficiently or ganciclovir myelotoxicity is active.',
      highSecondaryNoteFa:
        'هشدار: قطع بیش از حد ایمونوساپرشن (>80%) تعادل تحمل ریه پیوندی را برهم زده و ریسک رد حاد سلولی (ACR) را بالا می‌برد.',
      highSecondaryNoteEn:
        'Hazard: Excessive >80% immunosuppression cut invites rebound acute cellular rejection (ACR) of the lung graft.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر مقاومت ویروسی UL97، سپسیس نوتروپنیک یا رد حاد پیوند ریه!',
      extraHazardNoteEn:
        'Critical Hazard: Risk of UL97 antiviral resistance, neutropenic sepsis, or rebound acute lung rejection!',
    },
    reassessmentPromptFa:
      'معیار استاندارد پایان درمان القایی و پایش مقاومت دارویی در این بیمار چیست؟',
    reassessmentPromptEn:
      'What is the guideline endpoint for induction therapy and resistance surveillance in tissue-invasive CMV disease?',
    reassessmentOptions: [
      {
        id: 'weekly_pcr_two_negatives_ul97_check',
        isCorrect: true,
        labelFa:
          'پایش هفتگی CMV PCR تا ثبت دو آزمایش منفی متوالی (حداقل ۲–۳ هفته درمان) + بررسی جهش مقاومت UL97/UL54 در صورت افت ناکافی بار ویروسی تا روز ۱۴ و افزودن G-CSF به جای کاهش خودسرانه دوز ضدویروس',
        labelEn:
          'Weekly quantitative CMV PCR until two consecutive undetectable results (minimum 2–3 weeks) + UL97/UL54 resistance genotyping if viral load fails to fall >1 log₁₀ by day 14 + G-CSF rather than arbitrary ganciclovir under-dosing',
        rationaleFa:
          'کاملاً درست است. توقف زودرس پیش از دو PCR منفی متوالی باعث عود سریع پنومونیت می‌شود، و در صورت نوتروپنی مقاوم باید از G-CSF استفاده کرد تا دوز درمانی گانسیکلوویر قربانی مقاومت UL97 نشود.',
        rationaleEn:
          'Precisely correct. Two consecutive negative weekly PCRs prevent early relapse, day-14 viral kinetics identify UL97/UL54 mutations early, and G-CSF rescues neutrophils without sacrificing antiviral dosing.',
      },
      {
        id: 'stop_ganciclovir_after_3_days',
        isCorrect: false,
        labelFa:
          'قطع کامل گانسیکلوویر پس از ۳ روز به محض کاهش تب بدون تکرار PCR',
        labelEn:
          'Discontinue ganciclovir after 3 days once fever improves without repeat PCR',
        rationaleFa:
          'نادرست؛ قطع درمان پس از ۳ روز منجر به عود برق‌آسا و مقاومت ویروسی می‌شود.',
        rationaleEn:
          'Incorrect. Stopping at 3 days causes rapid virologic rebound and promotes drug resistance.',
      },
      {
        id: 'ignore_renal_function_changes',
        isCorrect: false,
        labelFa:
          'عدم نیاز به پایش روزانه کراتینین و شمارش سلول‌های خون در طول درمان گانسیکلوویر',
        labelEn:
          'No need to monitor daily creatinine or CBC during IV ganciclovir therapy',
        rationaleFa:
          'نادرست؛ گانسیکلوویر دفع کلیوی دارد و هر افت CrCl بدون تعدیل دوز، سمیت مغز استخوان را تشدید می‌کند.',
        rationaleEn:
          'Incorrect. Ganciclovir is renally cleared; unadjusted dosing during AKI rapidly triggers severe bone marrow failure.',
      },
      {
        id: 'switch_to_oral_amoxicillin',
        isCorrect: false,
        labelFa:
          'جایگزینی گانسیکلوویر با آموکسی‌سیلین خوراکی در روز پنجم',
        labelEn:
          'Switch from IV ganciclovir to oral amoxicillin on day 5',
        rationaleFa:
          'نادرست؛ آنتی‌بیوتیک بتالاکتام هیچ اثری بر ویروس هرپس CMV ندارد.',
        rationaleEn:
          'Incorrect. Beta-lactam antibiotics have zero activity against cytomegalovirus.',
      },
    ],
    pearlFa:
      'مروارید بالینی عفونت پیوند: در پنومونیت مهاجم CMV، هرگز در کلیه سالم دوز گانسیکلوویر را برای حفظ WBC نصف نکنید (خطر جهش UL97!)؛ در عوض MMF را پلکانی کاهش دهید، در صورت نیاز G-CSF اضافه کنید و درمان را تا دو PCR هفتگی منفی متوالی ادامه دهید.',
    pearlEn:
      'Transplant ID Pearl: Never empirically halve ganciclovir in normal renal function to spare neutrophils (induces UL97 resistance); instead step down MMF, use G-CSF support, and treat until two consecutive negative weekly CMV PCRs.',
  },
};

export const TRANSPLANT_IMM_CASE_LIST: readonly TransplantImmCaseSpec[] =
  TRANSPLANT_IMM_CASE_IDS.map((id) => TRANSPLANT_IMM_CASES[id]);

export function getClinicalTransplantImmCaseSpec(
  caseId: TransplantImmCaseId,
): TransplantImmCaseSpec {
  return TRANSPLANT_IMM_CASES[caseId];
}

export function createInitialClinicalTransplantImmState(): ClinicalTransplantImmState {
  return {
    view: 'hub',
    activeCaseId: null,
    activeRun: null,
    lastResult: null,
    caseResults: {},
  };
}

function clampControlValue(spec: TransplantControlSpec, raw: number): number {
  if (!Number.isFinite(raw)) return spec.initial;
  const clamped = Math.min(spec.max, Math.max(spec.min, raw));
  const steps = Math.round((clamped - spec.min) / spec.step);
  const snapped = spec.min + steps * spec.step;
  const factor = Math.pow(10, spec.decimals);
  return Math.min(
    spec.max,
    Math.max(spec.min, Math.round(snapped * factor) / factor),
  );
}

function clampAxis(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export function simulateTransplantImmTelemetry(
  spec: TransplantImmCaseSpec,
  rawPrimary: number,
  rawSecondary: number,
): TransplantTelemetrySimulation {
  const pCtrl = clampControlValue(spec.titration.primaryControl, rawPrimary);
  const sCtrl = clampControlValue(
    spec.titration.secondaryControl,
    rawSecondary,
  );

  let predictedPrimary = spec.titration.baselinePrimaryMetric;
  let predictedSecondary = spec.titration.baselineSecondaryMetric;
  let clinicalIndexText = 'NOMINAL';
  let extraHazard = false;

  switch (spec.id) {
    case 'acute_renal_amr_rejection': {
      // pCtrl: PLEX Volume (0.5 - 2.5 PV, target 1.4 - 1.8)
      // sCtrl: Tacrolimus Trough (4.0 - 18.0 ng/mL, target 8.5 - 11.5)
      const plexClearance = pCtrl * 5.6;
      const tacSuppress = Math.max(0, (sCtrl - 4.5) * 0.22);
      predictedPrimary = clampAxis(
        14.2 - plexClearance - tacSuppress + (pCtrl < 1.2 ? 0.8 : 0),
        0.5,
        15.8,
      );

      const dsaBenefit = Math.max(0, (14.2 - predictedPrimary) * 2.8);
      const tacOptimalBonus =
        sCtrl >= 8.0 && sCtrl <= 12.0
          ? 8
          : sCtrl < 8.0
            ? -(8.0 - sCtrl) * 3.2
            : -(sCtrl - 12.0) * 6.0; // CNI arteriolar vasoconstriction penalty
      const plexCoagPenalty = pCtrl > 1.9 ? (pCtrl - 1.9) * 14 : 0;
      predictedSecondary = clampAxis(
        21 + dsaBenefit + tacOptimalBonus - plexCoagPenalty,
        12,
        72,
      );

      if (pCtrl > 1.9 || sCtrl > 12.5) {
        extraHazard = true;
      }
      const fibEst = Math.max(65, Math.round(290 - pCtrl * 98));
      clinicalIndexText =
        sCtrl > 12.5
          ? `CNI VASOSPASM · Fib ${fibEst}`
          : pCtrl > 1.9
            ? `COAG BLEED · Fib ${fibEst}`
            : `Fib ${fibEst} mg/dL · C4d↓`;
      break;
    }

    case 'liver_allograft_hat_ischemia': {
      // pCtrl: Arterial Flow Restoration (20 - 120%, target 75 - 100%)
      // sCtrl: UFH Rate (4 - 24 U/kg/h, target 12 - 16)
      const reThrombosisPenalty = sCtrl < 11 ? (11 - sCtrl) * 4.5 : 0;
      predictedPrimary = clampAxis(
        18 + (pCtrl - 20) * 0.96 - reThrombosisPenalty,
        12,
        112,
      );

      predictedSecondary = clampAxis(30 + sCtrl * 2.45, 28, 106);

      if (pCtrl > 105 || sCtrl > 17 || sCtrl < 10) {
        extraHazard = true;
      }
      const riEst = Math.max(0.42, Math.min(0.95, 0.92 - (pCtrl / 120) * 0.28));
      clinicalIndexText =
        sCtrl > 17
          ? `HEMOPERITONEUM · RI ${riEst.toFixed(2)}`
          : pCtrl > 105
            ? `HYPERPERFUSION · RI ${riEst.toFixed(2)}`
            : `Doppler RI ${riEst.toFixed(2)}`;
      break;
    }

    case 'heart_transplant_pgd_denervated': {
      // pCtrl: Target HR (60 - 135 bpm, target 95 - 110)
      // sCtrl: iNO (0 - 45 ppm, target 20 - 30)
      const mPapVal = clampAxis(39 - sCtrl * 0.68, 13, 44);
      predictedSecondary = mPapVal;

      const rvUnloadBonus = Math.max(0, (38 - mPapVal) * 0.032);
      const rateGain =
        pCtrl <= 112
          ? (pCtrl - 60) * 0.025
          : (112 - 60) * 0.025 - (pCtrl - 112) * 0.036; // diastolic filling collapse >112
      predictedPrimary = clampAxis(1.2 + rateGain + rvUnloadBonus, 1.1, 3.9);

      if (pCtrl > 115 || sCtrl > 35) {
        extraHazard = true;
      }
      const metHgb = (0.8 + sCtrl * 0.14).toFixed(1);
      clinicalIndexText =
        sCtrl > 35
          ? `MetHb ${metHgb}% TOXIC`
          : pCtrl > 115
            ? `GRAFT ISCHEMIA · MetHb ${metHgb}%`
            : `MetHb ${metHgb}% · RV OK`;
      break;
    }

    case 'cni_neurotoxicity_pres_tma': {
      // pCtrl: Tacrolimus Dose Reduction (0 - 100%, target 70 - 85%)
      // sCtrl: IV Nicardipine (0 - 15 mg/h, target 6 - 9)
      predictedPrimary = clampAxis(28.4 * (1 - pCtrl * 0.0092), 2.5, 29.5);
      predictedSecondary = clampAxis(139 - sCtrl * 5.2, 62, 146);

      if (pCtrl >= 95 || sCtrl > 10) {
        extraHazard = true;
      }
      const mapDropPct = Math.max(
        0,
        Math.round(((137 - predictedSecondary) / 137) * 100),
      );
      clinicalIndexText =
        pCtrl >= 95
          ? `REJECTION RISK · ΔMAP -${mapDropPct}%`
          : sCtrl > 10
            ? `WATERSHED RISK · ΔMAP -${mapDropPct}%`
            : `ΔMAP -${mapDropPct}% · BBB Safe`;
      break;
    }

    case 'opportunistic_cmv_pneumonitis': {
      // pCtrl: IV Ganciclovir (1.5 - 7.5 mg/kg q12h, target 4.5 - 5.5)
      // sCtrl: MMF Step-Down (0 - 100%, target 50 - 70%)
      const mmfImmuneAssist = Math.min(0.6, sCtrl * 0.008);
      predictedPrimary = clampAxis(
        (pCtrl - 1.5) * 0.65 + mmfImmuneAssist,
        0.1,
        3.9,
      );

      const gancMarrowHit = pCtrl > 5.5 ? (pCtrl - 5.5) * 0.95 : 0;
      const overCutSurge = sCtrl > 75 ? (sCtrl - 75) * 0.06 : 0;
      predictedSecondary = clampAxis(
        0.9 + sCtrl * 0.026 + overCutSurge - gancMarrowHit,
        0.4,
        4.4,
      );

      if (pCtrl < 4.5 || pCtrl > 5.5 || sCtrl > 80) {
        extraHazard = true;
      }
      clinicalIndexText =
        pCtrl < 4.5
          ? 'UL97 RESISTANCE RISK'
          : pCtrl > 5.5
            ? 'MARROW APLASIA RISK'
            : sCtrl > 80
              ? 'LUNG ACR REBOUND'
              : 'UL97 Guard · Marrow OK';
      break;
    }
  }

  let primaryZone: TransplantPrimaryZone = 'target';
  if (predictedPrimary < spec.titration.targetPrimaryMin) {
    primaryZone = 'low_hazard';
  } else if (predictedPrimary > spec.titration.targetPrimaryMax) {
    primaryZone = 'high_hazard';
  }

  let secondaryZone: TransplantSecondaryZone = 'target';
  if (predictedSecondary < spec.titration.targetSecondaryMin) {
    secondaryZone = 'low_hazard';
  } else if (predictedSecondary > spec.titration.targetSecondaryMax) {
    secondaryZone = 'high_hazard';
  }

  const primaryCtrlInBand =
    pCtrl >= spec.titration.primaryControl.targetMin &&
    pCtrl <= spec.titration.primaryControl.targetMax;
  const secondaryCtrlInBand =
    sCtrl >= spec.titration.secondaryControl.targetMin &&
    sCtrl <= spec.titration.secondaryControl.targetMax;

  const isWithinSafeWindow =
    primaryZone === 'target' &&
    secondaryZone === 'target' &&
    primaryCtrlInBand &&
    secondaryCtrlInBand &&
    !extraHazard;

  const graftAtRisk = !isWithinSafeWindow;

  const pSpan = Math.max(
    0.1,
    spec.titration.primaryControl.max - spec.titration.primaryControl.min,
  );
  const sSpan = Math.max(
    0.1,
    spec.titration.secondaryControl.max - spec.titration.secondaryControl.min,
  );
  const pDist = Math.abs(pCtrl - spec.titration.primaryControl.optimal) / pSpan;
  const sDist =
    Math.abs(sCtrl - spec.titration.secondaryControl.optimal) / sSpan;
  const precisionPercent = Math.max(
    35,
    Math.min(100, Math.round(100 - (pDist * 48 + sDist * 48))),
  );

  // Build deterministic 12-hour trajectory curves (0h to 12h, 13 points)
  const primaryPoints: { h: number; value: number }[] = [];
  const secondaryPoints: { h: number; value: number }[] = [];
  for (let h = 0; h <= 12; h += 1) {
    const progress = 1 - Math.exp(-h / 3.4);
    const pWave =
      spec.titration.baselinePrimaryMetric +
      (predictedPrimary - spec.titration.baselinePrimaryMetric) * progress;
    const sWave =
      spec.titration.baselineSecondaryMetric +
      (predictedSecondary - spec.titration.baselineSecondaryMetric) * progress;
    primaryPoints.push({
      h,
      value: clampAxis(
        pWave,
        spec.titration.primaryAxisMin,
        spec.titration.primaryAxisMax,
      ),
    });
    secondaryPoints.push({
      h,
      value: clampAxis(
        sWave,
        spec.titration.secondaryAxisMin,
        spec.titration.secondaryAxisMax,
      ),
    });
  }

  return {
    primaryControlValue: pCtrl,
    secondaryControlValue: sCtrl,
    predictedPrimaryMetric: predictedPrimary,
    predictedSecondaryMetric: predictedSecondary,
    clinicalIndexText,
    primaryZone,
    secondaryZone,
    extraHazard,
    graftAtRisk,
    isWithinSafeWindow,
    precisionPercent,
    primaryPoints,
    secondaryPoints,
  };
}

export function openClinicalTransplantImmCase(
  state: ClinicalTransplantImmState,
  caseId: TransplantImmCaseId,
): ClinicalTransplantImmState {
  const spec = getClinicalTransplantImmCaseSpec(caseId);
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

export function submitClinicalTransplantImmInterpretation(
  state: ClinicalTransplantImmState,
  optionId: string,
): ClinicalTransplantImmState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getClinicalTransplantImmCaseSpec(run.caseId);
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

export function submitClinicalTransplantImmStrategy(
  state: ClinicalTransplantImmState,
  optionId: string,
): ClinicalTransplantImmState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getClinicalTransplantImmCaseSpec(run.caseId);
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

export function setClinicalTransplantImmPrimary(
  state: ClinicalTransplantImmState,
  rawValue: number,
): ClinicalTransplantImmState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getClinicalTransplantImmCaseSpec(run.caseId);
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

export function setClinicalTransplantImmSecondary(
  state: ClinicalTransplantImmState,
  rawValue: number,
): ClinicalTransplantImmState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getClinicalTransplantImmCaseSpec(run.caseId);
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

export function selectClinicalTransplantImmReassessment(
  state: ClinicalTransplantImmState,
  optionId: string,
): ClinicalTransplantImmState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getClinicalTransplantImmCaseSpec(run.caseId);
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

export function submitClinicalTransplantImmStabilization(
  state: ClinicalTransplantImmState,
): ClinicalTransplantImmState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }

  const spec = getClinicalTransplantImmCaseSpec(run.caseId);
  const sim = simulateTransplantImmTelemetry(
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
          'هر دو کانال آلوگرافت و ایمونوساپرشن در پنجره ایمن تثبیت شدند! پیش از ثبت نهایی، اقدام پیگیری بالینی را انتخاب کنید.',
        feedbackEn:
          'Both allograft and immunosuppression channels are inside the safe window! Select the bedside follow-up verification before confirming.',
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

  const result: TransplantImmCaseResult = {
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
  const mergedBest: TransplantImmCaseResult =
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

export function tickClinicalTransplantImmCase(
  state: ClinicalTransplantImmState,
  deltaSeconds: number,
): ClinicalTransplantImmState {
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

export function returnToClinicalTransplantImmHub(
  state: ClinicalTransplantImmState,
): ClinicalTransplantImmState {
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

export function openClinicalTransplantImmCompleteView(
  state: ClinicalTransplantImmState,
): ClinicalTransplantImmState {
  const summary = computeClinicalTransplantImmSummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalTransplantImmSummary(
  state: ClinicalTransplantImmState,
): ClinicalTransplantImmSummary {
  const totalCases = TRANSPLANT_IMM_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let stabPrecSum = 0;

  for (const id of TRANSPLANT_IMM_CASE_IDS) {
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

  let rank: TransplantImmRank = 'transplant_intern';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'chief_transplant_physician';
  } else if (isComplete && totalStars >= 11) {
    rank = 'immunogenetics_director';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'allograft_fellow';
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
