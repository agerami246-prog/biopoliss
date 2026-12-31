import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const CARDIOLOGY_ECG_CASE_IDS = [
  'svt_reentry',
  'afib_rvr_hf',
  'chb_bradycardia',
  'cardiogenic_shock_mi',
  'septic_vasoplegia',
] as const;

export type CardiologyEcgCaseId = (typeof CARDIOLOGY_ECG_CASE_IDS)[number];

export type CardiologyEcgCategory =
  | 'tachyarrhythmia'
  | 'conduction_block'
  | 'hemodynamic_shock';

export type CardiologyEcgFilterCategory = 'all' | CardiologyEcgCategory;

export type CardiologyEcgView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type CardiologyEcgStep = 'interpretation' | 'strategy' | 'stabilization';

export type RhythmStabilityZone = 'unstable_low' | 'controlled' | 'unstable_high';

export type PerfusionZone = 'hypoperfused' | 'target' | 'overload_ischemia';

export type CardiologyEcgRank =
  | 'cardiology_intern'
  | 'ccu_fellow'
  | 'electrophysiology_specialist'
  | 'chief_cardiologist';

export type EcgWaveformPattern =
  | 'svt'
  | 'afib'
  | 'complete_block'
  | 'stemi'
  | 'sinus_tach';

export interface TelemetryMetricValue {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface CardiologyEcgOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface HemodynamicControlSpec {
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

export interface CardiologyTitrationSpec {
  modeLabelFa: string;
  modeLabelEn: string;
  waveformPattern: EcgWaveformPattern;
  baselineHr: number;
  baselineMap: number;
  baselinePulsePressure: number;
  baselineCo: number;
  primaryControl: HemodynamicControlSpec;
  secondaryControl: HemodynamicControlSpec;
  targetHrMin: number;
  targetHrMax: number;
  targetMapMin: number;
  targetMapMax: number;
  targetGoalFa: string;
  targetGoalEn: string;
  lowRhythmNoteFa: string;
  lowRhythmNoteEn: string;
  controlledNoteFa: string;
  controlledNoteEn: string;
  highRhythmNoteFa: string;
  highRhythmNoteEn: string;
  hypoperfusedNoteFa: string;
  hypoperfusedNoteEn: string;
  overloadHazardNoteFa: string;
  overloadHazardNoteEn: string;
}

export interface CardiologyEcgCaseSpec {
  id: CardiologyEcgCaseId;
  code: string;
  index: number;
  category: CardiologyEcgCategory;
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
  telemetryValues: readonly TelemetryMetricValue[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly CardiologyEcgOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly CardiologyEcgOptionSpec[];
  titration: CardiologyTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly CardiologyEcgOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActiveCardiologyEcgRun {
  caseId: CardiologyEcgCaseId;
  step: CardiologyEcgStep;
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

export interface CardiologyEcgCaseResult {
  caseId: CardiologyEcgCaseId;
  score: number;
  stars: 1 | 2 | 3;
  diagnosticMistakes: number;
  titrationMistakes: number;
  interpretationAccuracyPercent: number;
  hemodynamicPrecisionPercent: number;
  finalHr: number;
  finalMap: number;
  finalCo: number;
  elapsedSeconds: number;
}

export interface ClinicalCardiologyEcgState {
  view: CardiologyEcgView;
  activeCaseId: CardiologyEcgCaseId | null;
  activeRun: ActiveCardiologyEcgRun | null;
  lastResult: CardiologyEcgCaseResult | null;
  caseResults: Partial<Record<CardiologyEcgCaseId, CardiologyEcgCaseResult>>;
}

export interface ClinicalCardiologyEcgSummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageHemodynamicPrecision: number;
  rank: CardiologyEcgRank;
}

export interface CardiologyTelemetrySimulation {
  primaryValue: number;
  secondaryValue: number;
  predictedHr: number;
  predictedSbp: number;
  predictedDbp: number;
  predictedMap: number;
  predictedCo: number;
  captureAchieved: boolean;
  rhythmZone: RhythmStabilityZone;
  perfusionZone: PerfusionZone;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  ecgPoints: readonly { t: number; mv: number }[];
  abpPoints: readonly { t: number; mmHg: number }[];
}

export const CARDIOLOGY_ECG_CASES: Record<
  CardiologyEcgCaseId,
  CardiologyEcgCaseSpec
> = {
  svt_reentry: {
    id: 'svt_reentry',
    code: 'CAR-01',
    index: 0,
    category: 'tachyarrhythmia',
    primarySystem: 'circulatory',
    targetAnatomyId: 'right_atrium',
    targetScale: 'meso',
    titleFa: 'تاکی‌کاردی فوق‌بطنی حمله‌ای (SVT / AVNRT)',
    titleEn: 'Paroxysmal Supraventricular Tachycardia (SVT)',
    subtitleFa: 'کمپلکس QRS باریک و منظم · مهار مدار چرخشی گره AV',
    subtitleEn: 'Regular Narrow-Complex Tachycardia · AV-Nodal Reentry Block',
    patientProfileFa: 'بیمار ۲۹ ساله · تپش قلب ناگهانی · HR 188 · MAP 80',
    patientProfileEn: '29-year-old · Sudden palpitations · HR 188 · MAP 80',
    clinicalSummaryFa:
      'بیمار با شروع ناگهانی تپش قلب شدید، اضطراب و سبکی سر خفیف مراجعه کرده است. بیمار هوشیار و بدون درد قفسه سینه است؛ نوار قلب ریتم منظم با کمپلکس‌های QRS باریک (۸۴ میلی‌ثانیه) بدون موج P مشخص نشان می‌دهد.',
    clinicalSummaryEn:
      'Alert patient presents with abrupt-onset palpitations and mild lightheadedness without chest pain. Lead II shows a regular narrow-complex rhythm (QRS 84 ms) at 188 bpm with buried retrograde P waves.',
    telemetryValues: [
      { id: 'hr', labelFa: 'ضربان قلب (HR)', labelEn: 'Heart Rate', value: '188', unit: 'bpm', reference: '60–100', status: 'critical' },
      { id: 'qrs', labelFa: 'عرض QRS', labelEn: 'QRS Width', value: '84', unit: 'ms', reference: '<120', status: 'normal' },
      { id: 'bp', labelFa: 'فشار خون (MAP)', labelEn: 'BP (MAP)', value: '104/68', unit: '80', reference: 'MAP ≥65', status: 'normal' },
      { id: 'lactate', labelFa: 'لاکتات سرم', labelEn: 'Serum Lactate', value: '1.6', unit: 'mmol/L', reference: '<2.0', status: 'normal' },
    ],
    interpretationPromptFa: 'تفسیر دقیق نوار قلب و وضعیت همودینامیک این بیمار کدام است؟',
    interpretationPromptEn: 'What is the accurate ECG and hemodynamic classification for this patient?',
    interpretationOptions: [
      {
        id: 'stable_avnrt_svt',
        isCorrect: true,
        labelFa: 'تاکی‌کاردی فوق‌بطنی منظم با QRS باریک (AVNRT) و همودینامیک پایدار',
        labelEn: 'Hemodynamically stable regular narrow-complex SVT (AVNRT)',
        rationaleFa:
          'دقیق است! سرعت ۱۸۸، نظم کامل R-R، QRS باریک زیر ۱۲۰ میلی‌ثانیه و فشار خون پایدار بدون علائم شوک، الگوی کلاسیک SVT پایدار است.',
        rationaleEn:
          'Exact! Regular 188 bpm narrow-complex rhythm with preserved perfusion (MAP 80, alert) is classic stable SVT.',
      },
      {
        id: 'unstable_vtach',
        isCorrect: false,
        labelFa: 'تاکی‌کاردی بطنی ناپایدار (VT) با کمپلکس پهن',
        labelEn: 'Hemodynamically unstable wide-complex ventricular tachycardia (VT)',
        rationaleFa:
          'عرض QRS برابر ۸۴ میلی‌ثانیه (باریک) است و بیمار دچار افت فشار یا کاهش هوشیاری نیست؛ بنابراین VT ناپایدار مطرح نیست.',
        rationaleEn:
          'QRS duration is narrow (84 ms) and perfusion is intact, ruling out unstable wide-complex VT.',
      },
      {
        id: 'complete_heart_block',
        isCorrect: false,
        labelFa: 'بلوک کامل دهلیزی-بطنی (درجه ۳)',
        labelEn: 'Third-degree (complete) AV heart block',
        rationaleFa:
          'بلوک کامل قلبی باعث برادی‌کاردی شدید (معمولاً ۳۰ تا ۴۵) می‌شود، نه تاکی‌کاردی ۱۸۸ در دقیقه.',
        rationaleEn:
          'Complete AV block produces severe bradycardia (30–45 bpm), not a 188 bpm narrow tachycardia.',
      },
    ],
    strategyPromptFa: 'اولین رویکرد گام‌به‌گام ایمن برای شکستن مدار چرخشی SVT در بیمار پایدار چیست؟',
    strategyPromptEn: 'Select the safest stepwise first-line protocol to terminate stable SVT:',
    strategyOptions: [
      {
        id: 'vagal_then_adenosine',
        isCorrect: true,
        labelFa: 'مانور واگال اصلاح‌شده (Modified Valsalva) و در صورت تداوم، تزریق سریع وریدی آدنوزین (یا مهار ایمن گره AV)',
        labelEn: 'Modified Valsalva vagal maneuver, followed by rapid IV adenosine / titrated AV-nodal blockade if persistent',
        rationaleFa:
          'انتخاب طلایی! مانور واگال اصلاح‌شده غیرتهاجمی است و بلوک موقت گره AV با آدنوزین یا کنترل‌کننده گره AV، مدار چرخشی را با کمترین عارضه قطع می‌کند.',
        rationaleEn:
          'Gold standard! Modified Valsalva and transient AV-nodal blockade break the reentry circuit safely without unnecessary sedation/shock.',
      },
      {
        id: 'unsynchronized_defib_200j',
        isCorrect: false,
        labelFa: 'دفیبریلاسیون غیرهمگام (Unsynchronized) ۲۰۰ ژول در بیمار کاملاً بیدار',
        labelEn: 'Unsynchronized 200 J defibrillation in a fully awake patient',
        rationaleFa:
          'خطرناک است! شوک غیرهمگام در بیمار دارای نبض می‌تواند روی موج T بیفتد (پدیده R-on-T) و فیبریلاسیون بطنی ایجاد کند.',
        rationaleEn:
          'Hazardous! Unsynchronized shocks risk R-on-T ventricular fibrillation and are contraindicated in awake stable SVT.',
      },
      {
        id: 'iv_epinephrine_bolus',
        isCorrect: false,
        labelFa: 'تزریق بولوس اپی‌نفرین وریدی برای بالا بردن فشار',
        labelEn: 'IV epinephrine bolus to elevate blood pressure',
        rationaleFa:
          'اپی‌نفرین با تحریک بتا-۱، سرعت هدایت گره AV را بیشتر کرده و آریتمی را تشدید می‌کند.',
        rationaleEn:
          'Epinephrine accelerates AV conduction and worsens tachyarrhythmia and myocardial oxygen demand.',
      },
    ],
    titration: {
      modeLabelFa: 'مهار کنترل‌شده گره AV و حمایت پیش‌بار در SVT مقاوم به مانور واگال',
      modeLabelEn: 'Controlled AV-Nodal Suppression & Preload Support in Refractory SVT',
      waveformPattern: 'svt',
      baselineHr: 188,
      baselineMap: 74,
      baselinePulsePressure: 34,
      baselineCo: 4.3,
      primaryControl: {
        labelFa: 'انفوزیون کنترل گره AV (اسمولول)',
        labelEn: 'AV-Nodal Esmolol Infusion',
        unit: 'mcg/kg/min',
        min: 0,
        max: 200,
        step: 10,
        initial: 0,
        targetMin: 60,
        targetMax: 110,
        optimal: 80,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'حمایت مایع کریستالوئید متعادل',
        labelEn: 'Balanced Crystalloid Support',
        unit: 'mL',
        min: 0,
        max: 1200,
        step: 50,
        initial: 0,
        targetMin: 250,
        targetMax: 550,
        optimal: 400,
        decimals: 0,
      },
      targetHrMin: 68,
      targetHrMax: 98,
      targetMapMin: 72,
      targetMapMax: 94,
      targetGoalFa: 'بازگشت ایمن به ریتم سینوسی کنترل‌شده (HR ۶۸–۹۸) و حفظ فشار متوسط شریانی (MAP ۷۲–۹۴ mmHg)',
      targetGoalEn: 'Restore controlled sinus rate (HR 68–98 bpm) while preserving MAP 72–94 mmHg without hypotension',
      lowRhythmNoteFa: 'بلوک بیش‌ازحد گره AV! دوز بالای بتابلوکر باعث برادی‌کاردی و افت برون‌ده قلبی شده است.',
      lowRhythmNoteEn: 'Excessive AV-nodal suppression! High beta-blocker dose is triggering symptomatic bradycardia.',
      controlledNoteFa: 'ریتم سینوسی منظم و همودینامیک پایدار برقرار شد؛ زمان پرشدن دیاستولی بطن‌ها بهینه است.',
      controlledNoteEn: 'Organized sinus rhythm and smooth arterial perfusion restored with optimal diastolic filling.',
      highRhythmNoteFa: 'تاکی‌کاردی فوق‌بطنی همچنان فعال است (HR > 98): زمان پرشدن دیاستولی کوتاه مانده و دوز کنترل ریتم ناکافی است.',
      highRhythmNoteEn: 'SVT remains active (HR > 98): diastolic filling is truncated; titrate AV-nodal blockade upward.',
      hypoperfusedNoteFa: 'افت فشار خون (MAP < 72): بلوکر بتا بدون جبران مناسب پیش‌بار باعث افت فشار شده است؛ مایع متعادل را تنظیم کنید.',
      hypoperfusedNoteEn: 'Hypotension alert (MAP < 72): beta-blockade with low preload drops perfusion; add balanced crystalloid.',
      overloadHazardNoteFa: 'حجم مایع بیش‌ازحد! انفوزیون بالای ۵۵۰ میلی‌لیتر بدون نیاز در بیمار جوان باعث احتقان و فشار پرشدن اضافی می‌شود.',
      overloadHazardNoteEn: 'Excessive fluid load! Unnecessary volume > 550 mL raises filling pressures without benefit.',
    },
    reassessmentPromptFa: 'کدام پایش فوری پس از تبدیل SVT به ریتم سینوسی الزامی است؟',
    reassessmentPromptEn: 'Which post-conversion check is essential immediately after terminating SVT?',
    reassessmentOptions: [
      {
        id: 'twelve_lead_wpw_check',
        isCorrect: true,
        labelFa: 'ثبت نوار قلب ۱۲ لید کامل پس از تبدیل برای بررسی موج دلتا (سندرم WPW) و پایش پیوسته فشار خون',
        labelEn: 'Obtain a post-conversion 12-lead ECG to screen for delta waves (WPW pre-excitation) + continuous BP telemetry',
        rationaleFa:
          'دقیق است! بررسی وجود مسیر فرعی (WPW) پس از بازگشت ریتم سینوسی برای پیشگیری از تجویز داروهای خطرناک در مراجعات بعدی حیاتی است.',
        rationaleEn:
          'Correct! Inspecting the sinus 12-lead ECG for a short PR / delta wave guides safe long-term antiarrhythmic therapy.',
      },
      {
        id: 'immediate_discharge_no_ecg',
        isCorrect: false,
        labelFa: 'ترخیص فوری بدون ثبت نوار قلب پس از تبدیل',
        labelEn: 'Immediate discharge without a post-conversion 12-lead ECG',
        rationaleFa:
          'بدون نوار ۱۲ لید در ریتم سینوسی، سندرم پیش‌تحریکی (WPW) و تغییرات ایسکمیک پنهان می‌مانند.',
        rationaleEn:
          'Skipping the post-conversion 12-lead risks missing pre-excitation (WPW) or latent ischemia.',
      },
      {
        id: 'fasting_lipid_panel_stat',
        isCorrect: false,
        labelFa: 'فقط اندازه‌گیری کلسترول ناشتا در اورژانس',
        labelEn: 'Order a stat fasting lipid panel only',
        rationaleFa:
          'پروفایل لیپید نقشی در پایش حاد الکتروفیزیولوژی یا پایداری ریتم SVT ندارد.',
        rationaleEn:
          'Lipid levels do not evaluate acute cardiac conduction or rhythm stability.',
      },
    ],
    pearlFa:
      'در SVT منظم با همودینامیک پایدار، ابتدا مانور واگال اصلاح‌شده (با بالا آوردن پاها) و سپس مهار ایمن گره AV خط اول است — همیشه پس از بازگشت ریتم سینوسی، نوار ۱۲ لید را برای موج دلتا (WPW) بررسی کنید.',
    pearlEn:
      'For stable regular SVT, start with a Modified Valsalva maneuver followed by AV-nodal blockade—and always inspect the post-conversion 12-lead ECG for WPW delta waves.',
  },

  afib_rvr_hf: {
    id: 'afib_rvr_hf',
    code: 'CAR-02',
    index: 1,
    category: 'tachyarrhythmia',
    primarySystem: 'circulatory',
    targetAnatomyId: 'left_atrium',
    targetScale: 'meso',
    titleFa: 'فیبریلاسیون دهلیزی با پاسخ بطنی سریع و ادم ریوی',
    titleEn: 'Atrial Fibrillation with RVR & Hypertensive Pulmonary Edema',
    subtitleFa: 'ریتم کاملاً نامنظم · کنترل سرعت بطنی + کاهش پس‌بار',
    subtitleEn: 'Irregularly Irregular Rhythm · Rate Control + Afterload Unloading',
    patientProfileFa: 'بیمار ۷۱ ساله · تنگی نفس حاد · HR 152 نامنظم · BP 168/98',
    patientProfileEn: '71-year-old · Acute dyspnea · Irregular HR 152 · BP 168/98',
    clinicalSummaryFa:
      'بیمار با سابقه پرفشاری خون و نارسایی قلبی با ارتوپنه شدید، کراکل در قاعده هر دو ریه و ریتم کاملاً نامنظم بدون موج P (فیبریلاسیون دهلیزی با پاسخ بطنی ۱۵۲) به CCU منتقل شده است. فشار خون ۱۶۸/۹۸ (MAP 121) است.',
    clinicalSummaryEn:
      'Patient with hypertension and heart failure arrives with severe orthopnea, bilateral basal crackles, BP 168/98 (MAP 121), and an irregularly irregular narrow rhythm at 152 bpm without discernible P waves.',
    telemetryValues: [
      { id: 'hr', labelFa: 'پاسخ بطنی (HR)', labelEn: 'Ventricular Rate', value: '152', unit: 'bpm', reference: '60–110', status: 'critical' },
      { id: 'rhythm', labelFa: 'الگوی R-R', labelEn: 'R-R Pattern', value: 'Irreg', unit: 'No P', reference: 'Regular', status: 'critical' },
      { id: 'bp', labelFa: 'فشار خون (MAP)', labelEn: 'BP (MAP)', value: '168/98', unit: '121', reference: 'MAP 70–95', status: 'critical' },
      { id: 'bnp', labelFa: 'بیومارکر BNP', labelEn: 'BNP Level', value: '1420', unit: 'pg/mL', reference: '<100', status: 'critical' },
    ],
    interpretationPromptFa: 'کدام تفسیر پاتوفیزیولوژیک دقیقاً بحران هم‌زمان این بیمار را توضیح می‌دهد؟',
    interpretationPromptEn: 'Which pathophysiologic assessment accurately explains this patient’s acute crisis?',
    interpretationOptions: [
      {
        id: 'afib_rvr_afterload_edema',
        isCorrect: true,
        labelFa: 'فیبریلاسیون دهلیزی با RVR (حذف انقباض دهلیزی + کوتاهی دیاستول) همراه با جهش پس‌بار و ادم ریوی حاد',
        labelEn: 'AFib with RVR (loss of atrial kick + short diastole) compounded by hypertensive afterload-driven pulmonary edema',
        rationaleFa:
          'دقیق است! سرعت ۱۵۲ فرصت پرشدن بطن چپ را می‌گیرد و فشار بالای ۱۶۸/۹۸ پس‌بار را بالا برده و مایع را به درون آلوئول‌ها می‌راند.',
        rationaleEn:
          'Spot on! Rapid irregular rate truncates ventricular filling while MAP 121 imposes heavy afterload, driving acute pulmonary congestion.',
      },
      {
        id: 'sinus_brady_hypovolemia',
        isCorrect: false,
        labelFa: 'برادی‌کاردی سینوسی و کم‌آبی شدید نیازمند ۲ لیتر سرم سریع',
        labelEn: 'Sinus bradycardia with hypovolemia requiring rapid 2L fluid bolus',
        rationaleFa:
          'بیمار تاکی‌کاردی نامنظم (۱۵۲) و اضافه بار مایع در ریه دارد؛ سرم سریع ادم ریوی را کشنده می‌کند.',
        rationaleEn:
          'The patient is in rapid AFib with acute pulmonary edema; rapid fluids would catastrophically worsen hypoxia.',
      },
      {
        id: 'first_degree_av_block',
        isCorrect: false,
        labelFa: 'بلوک درجه ۱ دهلیزی-بطنی خوش‌خیم با موج P طبیعی',
        labelEn: 'Benign first-degree AV block with normal sinus P waves',
        rationaleFa:
          'در این نوار موج P وجود ندارد و فواصل R-R کاملاً نامنظم هستند که مشخصه AFib است.',
        rationaleEn:
          'Absent P waves and irregularly irregular R-R intervals are the hallmark of atrial fibrillation, not 1st-degree AV block.',
      },
    ],
    strategyPromptFa: 'ایمن‌ترین راهبرد دارویی هم‌زمان برای مهار RVR و تخلیه ادم ریوی در این بیمار چیست؟',
    strategyPromptEn: 'Which combined pharmacologic strategy safely controls RVR and unloads acute pulmonary edema?',
    strategyOptions: [
      {
        id: 'controlled_rate_and_vasodilator',
        isCorrect: true,
        labelFa: 'کنترل تدریجی پاسخ بطنی (هدف HR زیر ۱۱۰) + گشادکننده عروقی وریدی (نیتروگلیسیرین) برای کاهش سریع پس‌بار و پیش‌بار',
        labelEn: 'Gentle ventricular rate control (target HR < 110) + titrated IV nitroglycerin to rapidly reduce preload & afterload',
        rationaleFa:
          'عالی! کاهش پس‌بار با نیتروگلیسیرین هم ادم ریوی را سریع باز می‌کند و هم بار کاری بطن چپ را می‌کاهد؛ هم‌زمان کنترل ایمن ضربان، پرشدن دیاستولی را بازیابی می‌کند.',
        rationaleEn:
          'Optimal! IV nitroglycerin rapidly unloads left-ventricular filling pressures while gentle rate control restores diastolic filling.',
      },
      {
        id: 'aggressive_verapamil_bolus',
        isCorrect: false,
        labelFa: 'تزریق بولوس سنگین وراپامیل (مهارکننده کلسیم غیر دی‌هیدروپیریدینی) در نارسایی حاد جبران‌نشده',
        labelEn: 'High-dose IV verapamil bolus in acute decompensated heart failure',
        rationaleFa:
          'خطرناک است! بلوکرهای کلسیم با اثر اینوتروپیک منفی قوی در ادم ریوی حاد می‌توانند شوک کاردیوژنیک ایجاد کنند.',
        rationaleEn:
          'Hazardous! Strong negative inotropes like verapamil can precipitate cardiogenic shock in acute decompensated heart failure.',
      },
      {
        id: 'immediate_cardioversion_unknown_onset',
        isCorrect: false,
        labelFa: 'کاردیوورژن فوری بدون بررسی مدت شروع AFib و بدون ضدانعقاد در بیمار با فشار بالا',
        labelEn: 'Immediate cardioversion without assessing AFib duration or anticoagulation status',
        rationaleFa:
          'در AFib با مدت نامشخص یا بالای ۴۸ ساعت در بیمار بدون شوک، کاردیوورژن بدون ضدانعقاد خطر آمبولی مغزی (سکته) دارد.',
        rationaleEn:
          'Without hemodynamic collapse, un-anticoagulated cardioversion of AFib > 48h/unknown duration carries major thromboembolic stroke risk.',
      },
    ],
    titration: {
      modeLabelFa: 'تیتر هم‌زمان کنترل ریتم دهلیزی و کاهش پس‌بار با نیتروگلیسیرین',
      modeLabelEn: 'Dual Titration: Ventricular Rate Control & IV Nitroglycerin Unloading',
      waveformPattern: 'afib',
      baselineHr: 152,
      baselineMap: 121,
      baselinePulsePressure: 70,
      baselineCo: 3.7,
      primaryControl: {
        labelFa: 'انفوزیون کنترل ریتم (آمیودارون/دوز کنترل)',
        labelEn: 'IV Rate-Control Infusion',
        unit: 'mg/h',
        min: 0,
        max: 80,
        step: 5,
        initial: 0,
        targetMin: 30,
        targetMax: 50,
        optimal: 40,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'گشادکننده عروقی (نیتروگلیسیرین IV)',
        labelEn: 'IV Nitroglycerin Infusion',
        unit: 'mcg/min',
        min: 0,
        max: 120,
        step: 10,
        initial: 0,
        targetMin: 30,
        targetMax: 60,
        optimal: 50,
        decimals: 0,
      },
      targetHrMin: 76,
      targetHrMax: 106,
      targetMapMin: 76,
      targetMapMax: 96,
      targetGoalFa: 'کاهش ایمن پاسخ بطنی به ۷۶–۱۰۶ bpm و تخلیه پس‌بار تا MAP ۷۶–۹۶ mmHg بدون افت فشار ناگهانی',
      targetGoalEn: 'Bring ventricular rate smoothly to 76–106 bpm and unload MAP to 76–96 mmHg without hypotension',
      lowRhythmNoteFa: 'سرکوب بیش‌ازحد ضربان (HR < 76): در نارسایی حاد، افت بیش‌ازحد ضربان برون‌ده قلبی را کاهش می‌دهد.',
      lowRhythmNoteEn: 'Over-suppressed rate (HR < 76): overly aggressive rate drop reduces cardiac output in acute HF.',
      controlledNoteFa: 'توازن عالی CCU: پاسخ بطنی مهار شده و کاهش پس‌بار فشار مویرگی ریه را به ناحیه ایمن رسانده است.',
      controlledNoteEn: 'Optimal CCU balance: ventricular response is controlled and afterload unloading relieves pulmonary congestion.',
      highRhythmNoteFa: 'پاسخ بطنی همچنان سریع است (HR > 106): پرشدن بطن چپ ناقص مانده و تنگی نفس ادامه دارد.',
      highRhythmNoteEn: 'Persistent RVR (HR > 106): rapid irregular beats still impair left-ventricular filling.',
      hypoperfusedNoteFa: 'افت فشار ناشی از نیتروگلیسیرین (MAP < 76)! دوز گشادکننده عروقی بیش‌ازحد بالا بوده و پرفیوژن کلیه/کرونر را تهدید می‌کند.',
      hypoperfusedNoteEn: 'Vasodilator hypotension (MAP < 76)! Reduce nitroglycerin to protect coronary and renal perfusion.',
      overloadHazardNoteFa: 'فشار پس‌بار همچنان بحرانی است (MAP > 96): نیتروگلیسیرین ناکافی است و ادم ریوی پابرجاست.',
      overloadHazardNoteEn: 'Severe afterload persists (MAP > 96): increase nitroglycerin to relieve hypertensive pulmonary edema.',
    },
    reassessmentPromptFa: 'کدام اقدام پایشی برای تکمیل ایمنی درمانی در AFib با ادم ریوی ضروری است؟',
    reassessmentPromptEn: 'Which reassessment step is essential to complete safe management of AFib with HF?',
    reassessmentOptions: [
      {
        id: 'cha2ds2_electrolytes_uo',
        isCorrect: true,
        labelFa: 'ارزیابی امتیاز خطر سکته (CHA₂DS₂-VASc) برای ضدانعقاد + پایش پتاسیم/منیزیم و برون‌ده ادراری',
        labelEn: 'Assess stroke risk (CHA₂DS₂-VASc) for anticoagulation + monitor K⁺/Mg²⁺ and urine output',
        rationaleFa:
          'دقیق است! اصلاح الکترولیت‌ها، ارزیابی دیورز و برنامه‌ریزی ضدانعقاد از بازگشت آریتمی و سکته آمبولیک جلوگیری می‌کند.',
        rationaleEn:
          'Correct! Correcting K⁺/Mg²⁺, tracking decongestion, and guiding anticoagulation prevent recurrence and stroke.',
      },
      {
        id: 'stop_oxygen_monitoring',
        isCorrect: false,
        labelFa: 'قطع مانیتورینگ SpO₂ و تله‌متری قلبی پس از ۵ دقیقه',
        labelEn: 'Discontinue telemetry and SpO₂ monitoring after 5 minutes',
        rationaleFa:
          'تغییرات سریع فشار خون و ریتم در نارسایی حاد قلبی نیازمند تله‌متری پیوسته در CCU است.',
        rationaleEn:
          'Acute decompensated heart failure with vasoactive infusions mandates continuous telemetry and SpO₂.',
      },
      {
        id: 'oral_iron_only',
        isCorrect: false,
        labelFa: 'تنها شروع قرص آهن خوراکی',
        labelEn: 'Start oral iron supplementation only',
        rationaleFa:
          'قرص آهن خوراکی هیچ نقشی در پایش حاد ادم ریوی یا ریتم فیبریلاسیون دهلیزی ندارد.',
        rationaleEn:
          'Oral iron does not address acute arrhythmias, anticoagulation, or pulmonary congestion.',
      },
    ],
    pearlFa:
      'در فیبریلاسیون دهلیزی همراه با ادم ریوی پرفشار، کنترل «ملایم» سرعت بطنی (هدف زیر ۱۱۰) هم‌زمان با کاهش پس‌بار (نیتروگلیسیرین) بسیار ایمن‌تر از داروهای اینوتروپ منفی قوی است.',
    pearlEn:
      'In AFib with RVR and hypertensive pulmonary edema, gentle rate control (<110 bpm) paired with vasodilator afterload reduction outperforms negative inotropes.',
  },

  chb_bradycardia: {
    id: 'chb_bradycardia',
    code: 'CAR-03',
    index: 2,
    category: 'conduction_block',
    primarySystem: 'circulatory',
    targetAnatomyId: 'heart',
    targetScale: 'meso',
    titleFa: 'بلوک کامل قلبی (درجه ۳) و پیس‌میکر جلدی',
    titleEn: 'Complete Heart Block (3rd-Degree AVB) & Transcutaneous Pacing',
    subtitleFa: 'جدایی کامل دهلیز و بطن · دستیابی به Electrical Capture',
    subtitleEn: 'AV Dissociation · Achieving 1:1 Transcutaneous Capture',
    patientProfileFa: 'بیمار ۷۶ ساله · پیش‌سنکوپ و تعریق سرد · HR 34 · MAP 54',
    patientProfileEn: '76-year-old · Presyncope & diaphoresis · HR 34 · MAP 54',
    clinicalSummaryFa:
      'بیمار با سرگیجه شدید، تعریق سرد و افت فشار خون (۷۴/۴۴) به اورژانس منتقل شده است. در مانیتور قلبی، امواج P با ریتم منظم ۸۴ در دقیقه می‌زنند اما هیچ ارتباطی با کمپلکس‌های پهن و کند بطنی (۳۴ در دقیقه) ندارند.',
    clinicalSummaryEn:
      'Patient arrives diaphoretic and lightheaded with BP 74/44 (MAP 54). Telemetry reveals regular P waves at 84 bpm marching completely independently of a wide ventricular escape rhythm at 34 bpm.',
    telemetryValues: [
      { id: 'hr', labelFa: 'ضربان بطنی (Escape)', labelEn: 'Ventricular Rate', value: '34', unit: 'bpm', reference: '60–100', status: 'critical' },
      { id: 'pr', labelFa: 'ارتباط P با QRS', labelEn: 'AV Relationship', value: 'Dissoc', unit: '3° AVB', reference: '1:1 PR', status: 'critical' },
      { id: 'bp', labelFa: 'فشار خون (MAP)', labelEn: 'BP (MAP)', value: '74/44', unit: '54', reference: 'MAP ≥65', status: 'critical' },
      { id: 'co', labelFa: 'برون‌ده قلبی (CO)', labelEn: 'Cardiac Output', value: '2.4', unit: 'L/min', reference: '4.0–6.5', status: 'critical' },
    ],
    interpretationPromptFa: 'تشخیص دقیق این الگوی هدایتی قلب و خطر فوری آن چیست؟',
    interpretationPromptEn: 'Identify this conduction disorder and its immediate hemodynamic threat:',
    interpretationOptions: [
      {
        id: 'third_degree_chb_unstable',
        isCorrect: true,
        labelFa: 'بلوک کامل دهلیزی-بطنی (درجه ۳) با ریتم فرار بطنی ناپایدار و افت پرفیوژن (خطر ایست بطنی)',
        labelEn: 'Complete (3rd-degree) AV block with unstable ventricular escape rhythm and hypoperfusion (asystole risk)',
        rationaleFa:
          'دقیق است! قطع کامل هدایت بین دهلیز و بطن با ریتم فرار پهن ۳۴ در دقیقه به آتروپین پاسخ مطمئن نمی‌دهد و نیازمند پیس‌میکر فوری است.',
        rationaleEn:
          'Exact! Complete AV dissociation with a wide infranodal escape rhythm at 34 bpm threatens asystole and requires immediate pacing.',
      },
      {
        id: 'athletic_sinus_brady',
        isCorrect: false,
        labelFa: 'برادی‌کاردی سینوسی فیزیولوژیک ورزشکاران بدون نیاز به درمان',
        labelEn: 'Benign athletic sinus bradycardia requiring observation only',
        rationaleFa:
          'بیمار دچار افت فشار (MAP 54)، تعریق سرد و جدایی کامل امواج P و QRS است؛ این یک فوریت حیاتی است.',
        rationaleEn:
          'Hypotension, diaphoresis, and AV dissociation define life-threatening complete heart block, not athletic physiology.',
      },
      {
        id: 'atrial_flutter_2to1',
        isCorrect: false,
        labelFa: 'فلاتر دهلیزی با هدایت ۲ به ۱',
        labelEn: 'Atrial flutter with 2:1 conduction',
        rationaleFa:
          'فلاتر دهلیزی با هدایت ۲ به ۱ معمولاً ضربان بطنی حدود ۱۵۰ در دقیقه دارد، نه برادی‌کاردی ۳۴ با جدایی AV.',
        rationaleEn:
          '2:1 atrial flutter produces a ventricular rate near 150 bpm, not a 34 bpm dissociated escape rhythm.',
      },
    ],
    strategyPromptFa: 'مؤثرترین اقدام فوری برای برقراری برون‌ده قلبی در بلوک کامل با ریتم فرار پهن چیست؟',
    strategyPromptEn: 'Which immediate intervention reliably restores perfusion in symptomatic 3rd-degree AV block?',
    strategyOptions: [
      {
        id: 'immediate_tcp_pacing',
        isCorrect: true,
        labelFa: 'پیس‌میکر جلدی فوری (Transcutaneous Pacing) با تنظیم نرخ مناسب و بالا بردن جریان (mA) تا دستیابی به Capture کامل + آماده‌سازی پیس دائم/وریدی',
        labelEn: 'Immediate transcutaneous pacing (TCP): set target rate and titrate current (mA) to achieve 1:1 electrical & mechanical capture',
        rationaleFa:
          'انتخاب طلایی! در بلوک زیرگرهی (QRS پهن)، آتروپین غالباً بی‌اثر است و پیس‌میکر جلدی سریع‌ترین پل نجات‌بخش به پیس‌میکر وریدی است.',
        rationaleEn:
          'Gold standard! Infranodal complete heart block rarely responds to atropine; TCP immediately restores rate and cardiac output.',
      },
      {
        id: 'iv_metoprolol_slow_p',
        isCorrect: false,
        labelFa: 'تزریق متوپرولول وریدی برای کند کردن امواج P دهلیزی',
        labelEn: 'IV metoprolol to slow down the atrial P waves',
        rationaleFa:
          'فاجعه‌بار است! بتابلوکر در بلوک کامل قلبی ریتم فرار بطنی را متوقف کرده و باعث آسیستول فوری می‌شود.',
        rationaleEn:
          'Lethal error! Beta-blockers suppress ventricular escape pacemakers and precipitate immediate asystole.',
      },
      {
        id: 'wait_oral_atropine',
        isCorrect: false,
        labelFa: 'انتظار ۶۰ دقیقه‌ای و تکرار بی‌وقفه آتروپین بدون آماده‌سازی پیس‌میکر',
        labelEn: 'Wait 60 minutes repeating atropine without preparing pacing pads',
        rationaleFa:
          'در بلوک کامل با QRS پهن و افت فشار، اتلاف وقت با آتروپین منجر به ایست قلبی می‌شود.',
        rationaleEn:
          'Delaying pacing in hypotensive complete heart block risks abrupt cardiac arrest.',
      },
    ],
    titration: {
      modeLabelFa: 'تنظیم پیس‌میکر جلدی (TCP): نرخ ضربان (bpm) و جریان تسخیر (mA)',
      modeLabelEn: 'Transcutaneous Pacing (TCP): Target Rate (bpm) & Capture Current (mA)',
      waveformPattern: 'complete_block',
      baselineHr: 34,
      baselineMap: 54,
      baselinePulsePressure: 30,
      baselineCo: 2.4,
      primaryControl: {
        labelFa: 'نرخ پیس‌میکر (Pacing Rate)',
        labelEn: 'Pacing Rate',
        unit: 'bpm',
        min: 35,
        max: 110,
        step: 5,
        initial: 40,
        targetMin: 65,
        targetMax: 80,
        optimal: 70,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'شدت جریان تحریکی (Output Current)',
        labelEn: 'Pacing Current (Output)',
        unit: 'mA',
        min: 10,
        max: 120,
        step: 5,
        initial: 20,
        targetMin: 60,
        targetMax: 85,
        optimal: 70,
        decimals: 0,
      },
      targetHrMin: 65,
      targetHrMax: 80,
      targetMapMin: 68,
      targetMapMax: 92,
      targetGoalFa: 'دستیابی به Capture کامل ۱:۱ با جریان ایمن (۶۰–۸۵ mA) و نرخ ۶۵–۸۰ bpm برای بازیابی MAP ≥ 68 mmHg',
      targetGoalEn: 'Achieve 1:1 capture with safe current (60–85 mA) at 65–80 bpm to restore MAP ≥ 68 mmHg',
      lowRhythmNoteFa: 'فقدان Capture یا نرخ بیش‌ازحد پایین! تا زمانی که جریان به آستانه ۶۰ mA نرسد، بطن‌ها روی ریتم فرار خطرناک ۳۴ می‌مانند.',
      lowRhythmNoteEn: 'Loss of capture or rate too low! Below the 60 mA capture threshold, ventricles remain stuck at the 34 bpm escape rate.',
      controlledNoteFa: 'تسخیر کامل الکتریکی و مکانیکی (1:1 Capture) برقرار شد: نبض فمورال و فشار خون شریانی به‌خوبی بازگشتند.',
      controlledNoteEn: 'Consistent 1:1 electrical & mechanical capture achieved: arterial pulse wave and MAP are safely restored.',
      highRhythmNoteFa: 'نرخ پیس بیش‌ازحد بالاست (HR > 80): در بیمار مسن با بلوک کامل، نرخ بالای ۸۰ مصرف اکسیژن میوکارد را بی‌جهت بالا می‌برد.',
      highRhythmNoteEn: 'Pacing rate too high (> 80 bpm): unnecessary tachycardia increases myocardial oxygen demand.',
      hypoperfusedNoteFa: 'عدم تسخیر مکانیکی (MAP < 68): شدت جریان (mA) زیر آستانه ۶۰ میلی‌آمپر است و پیس‌میکر بطن را تحریک نمی‌کند!',
      hypoperfusedNoteEn: 'No mechanical capture (MAP < 68): current is below the 60 mA capture threshold—titrate output upward!',
      overloadHazardNoteFa: 'جریان بیش‌ازحد بالا (> 85 mA): تحریک دردناک عضلات قفسه سینه و خطر آسیب سوختگی پوستی بدون سود همودینامیک بیشتر.',
      overloadHazardNoteEn: 'Excessive current (> 85 mA): severe skeletal muscle contraction and discomfort beyond the 10% safety margin.',
    },
    reassessmentPromptFa: 'چگونه از «تسخیر مکانیکی واقعی» (Mechanical Capture) پیس‌میکر مطمئن می‌شوید؟',
    reassessmentPromptEn: 'How do you confirm true mechanical capture rather than mere electrical pacing spikes?',
    reassessmentOptions: [
      {
        id: 'femoral_pulse_and_abp_match',
        isCorrect: true,
        labelFa: 'لمس هم‌زمان نبض مرکزی (فمورال/کاروتید) یا تطابق ۱:۱ موج فشار شریانی با هر کمپلکس پیس‌شده + بررسی علل برگشت‌پذیر (هیپرکالمی/ایسکمی)',
        labelEn: 'Palpate central pulse (femoral) or verify 1:1 arterial waveform match with every paced QRS + screen reversible causes (K⁺/MI)',
        rationaleFa:
          'دقیق است! آرتیفکت پیس‌میکر روی مانیتور می‌تواند گمراه‌کننده باشد؛ تنها تطابق نبض واقعی/موج شریانی و بالا آمدن MAP تسخیر مکانیکی را اثبات می‌کند.',
        rationaleEn:
          'Correct! Electrical spikes alone can mimic QRS; matching central pulse or arterial pressure waves confirms real mechanical output.',
      },
      {
        id: 'trust_ecg_spikes_only',
        isCorrect: false,
        labelFa: 'تنها دیدن خط عمودی اسپایک پیس‌میکر روی صفحه بدون چک کردن نبض یا فشار',
        labelEn: 'Rely solely on visible pacing spikes on the ECG without checking pulse or BP',
        rationaleFa:
          'اسپایک پیس‌میکر بدون انقباض بطنی (False Capture) باعث ادامه شوک و مرگ بیمار می‌شود.',
        rationaleEn:
          'Pacing spikes without ventricular depolarization or pulse (failure to capture) leave the patient in shock.',
      },
      {
        id: 'turn_off_sedation_and_pads',
        isCorrect: false,
        labelFa: 'جدا کردن پدهای پیس‌میکر پس از ۱۰ ثانیه برای استراحت بیمار',
        labelEn: 'Remove pacing pads after 10 seconds to let the heart rest',
        rationaleFa:
          'قطع پیس‌میکر در بلوک کامل وابسته به پیس باعث بازگشت فوری برادی‌کاردی ۳۴ یا آسیستول می‌شود.',
        rationaleEn:
          'Interrupting pacing in pacemaker-dependent complete heart block causes immediate recurrent collapse.',
      },
    ],
    pearlFa:
      'در پیس‌میکر جلدی (TCP)، همیشه آستانه جریان (mA) را تا ایجاد کمپلکس QRS پهن پس از هر اسپایک بالا ببرید، ۱۰٪ حاشیه ایمنی بیفزایید و حتماً نبض مرکزی/موج شریانی را برای اثبات تسخیر مکانیکی لمس کنید.',
    pearlEn:
      'During transcutaneous pacing, increase current until every spike captures a wide QRS, add a ~10% safety margin, and always verify mechanical capture via central pulse or arterial line.',
  },

  cardiogenic_shock_mi: {
    id: 'cardiogenic_shock_mi',
    code: 'CAR-04',
    index: 3,
    category: 'hemodynamic_shock',
    primarySystem: 'circulatory',
    targetAnatomyId: 'left_ventricle',
    targetScale: 'meso',
    titleFa: 'سکته قدامی (STEMI) و شوک کاردیوژنیک (Wet & Cold)',
    titleEn: 'Anterior STEMI with Cardiogenic Shock (Wet & Cold)',
    subtitleFa: 'بالا رفتن ST در V1–V4 · توازن اینوتروپ و وازوپرسور',
    subtitleEn: 'Anterior ST Elevation · Balancing Inotrope & Vasopressor',
    patientProfileFa: 'بیمار ۶۲ ساله · اندام‌های سرد و کراکل ریوی · HR 118 · MAP 60',
    patientProfileEn: '62-year-old · Cold extremities & crackles · HR 118 · MAP 60',
    clinicalSummaryFa:
      'بیمار با درد شدید قفسه سینه و بالا رفتن قطعه ST در لیدهای قدامی به CCU منتقل شده است. اندام‌ها سرد و مرطوب، فشار خون ۷۸/۵۱ (MAP 60)، شاخص قلبی ۱.۶ و هر دو ریه دارای کراکل احتقانی هستند.',
    clinicalSummaryEn:
      'Patient with anterior STEMI arrives cold, clammy, and congested with bilateral crackles, BP 78/51 (MAP 60), HR 118, and low cardiac output (2.8 L/min) from acute left-ventricular pump failure.',
    telemetryValues: [
      { id: 'hr', labelFa: 'ضربان قلب (HR)', labelEn: 'Heart Rate', value: '118', unit: 'bpm', reference: '60–100', status: 'caution' },
      { id: 'st', labelFa: 'قطعه ST قدامی', labelEn: 'Anterior ST', value: '+3.5', unit: 'mm', reference: '0 mm', status: 'critical' },
      { id: 'bp', labelFa: 'فشار خون (MAP)', labelEn: 'BP (MAP)', value: '78/51', unit: '60', reference: 'MAP ≥65', status: 'critical' },
      { id: 'co', labelFa: 'برون‌ده قلبی (CO)', labelEn: 'Cardiac Output', value: '2.8', unit: 'L/min', reference: '4.0–6.5', status: 'critical' },
    ],
    interpretationPromptFa: 'پروفایل همودینامیک فورستر (Forrester) این بیمار کدام است؟',
    interpretationPromptEn: 'Which Forrester hemodynamic profile describes this patient?',
    interpretationOptions: [
      {
        id: 'wet_and_cold_cardiogenic',
        isCorrect: true,
        labelFa: 'شوک کاردیوژنیک «مرطوب و سرد» (Wet & Cold): نارسایی پمپ بطن چپ، برون‌ده قلبی پایین و فشار پرشدن ریوی بالا',
        labelEn: '“Wet & Cold” cardiogenic shock: severe LV pump failure, low cardiac output, and elevated pulmonary filling pressure',
        rationaleFa:
          'دقیق است! ترکیب اندام‌های سرد/افت MAP (پرفیوژن پایین) همراه با کراکل دوطرفه (احتقان ریوی) پروفایل پرخطر Wet & Cold است.',
        rationaleEn:
          'Exact! Cold hypoperfused extremities plus bilateral pulmonary crackles define high-risk Wet & Cold cardiogenic shock.',
      },
      {
        id: 'warm_and_dry_normal',
        isCorrect: false,
        labelFa: 'پروفایل «گرم و خشک» (طبیعی) نیازمند مایع‌درمانی ۳ لیتری',
        labelEn: '“Warm & Dry” compensated profile requiring 3 L rapid crystalloid',
        rationaleFa:
          'تزریق ۳ لیتر سرم به بطن چپ آسیب‌دیده با کراکل ریوی، بیمار را فوراً دچار ادم ریوی کشنده می‌کند.',
        rationaleEn:
          'Large fluid boluses into a failing, congested left ventricle rapidly precipitate fatal pulmonary edema.',
      },
      {
        id: 'anaphylactic_vasodilation',
        isCorrect: false,
        labelFa: 'شوک آنافیلاکتیک با گشادی عروق محیطی و پوست گرم',
        labelEn: 'Anaphylactic distributive shock with warm flushed skin',
        rationaleFa:
          'بالا رفتن ST به میزان ۳.۵ میلی‌متر، اندام‌های سرد و برون‌ده قلبی ۲.۸ نشانه نارسایی حاد پمپ قلب است.',
        rationaleEn:
          'Marked ST elevation, cold vasoconstricted skin, and low CO point to primary myocardial pump failure.',
      },
    ],
    strategyPromptFa: 'ایمن‌ترین پل دارویی همودینامیک هم‌زمان با اعزام فوری به آنژیوگرافی (Primary PCI) چیست؟',
    strategyPromptEn: 'Which hemodynamic bridge safely stabilizes perfusion en route to emergent Primary PCI?',
    strategyOptions: [
      {
        id: 'norepi_plus_titrated_dobutamine',
        isCorrect: true,
        labelFa: 'نوراپی‌نفرین با دوز کنترل‌شده (حفظ MAP ≥ 65 برای پرفیوژن کرونری) + دوبوتامین ملایم برای تقویت قدرت انقباض بطن چپ بدون تاکی‌کاردی شدید',
        labelEn: 'Titrated norepinephrine (protect coronary perfusion MAP ≥ 65) + low-to-moderate dobutamine inotropy without excessive tachycardia',
        rationaleFa:
          'انتخاب طلایی! نوراپی‌نفرین فشار پرفیوژن عروق کرونر را نگه می‌دارد (با آریتمی‌زایی کمتر از دوپامین) و دوبوتامین کنترل‌شده برون‌ده قلبی را بالا می‌برد.',
        rationaleEn:
          'Gold standard! Norepinephrine defends coronary perfusion with less arrhythmia than dopamine, while careful dobutamine augments contractility.',
      },
      {
        id: 'high_dose_phenylephrine_only',
        isCorrect: false,
        labelFa: 'فنیل‌افرین با دوز حداکثری (منقبض‌کننده خالص آلفا) برای رساندن فشار به ۱۶۰/۱۰۰',
        labelEn: 'Max-dose phenylephrine (pure alpha vasoconstrictor) targeting BP 160/100',
        rationaleFa:
          'خطرناک است! انقباض شدید شریانی پس‌بار را بالا برده، بطن چپ زخمی را متوقف می‌کند و برون‌ده قلبی را سقوط می‌دهد.',
        rationaleEn:
          'Harmful! Pure alpha vasoconstriction spikes afterload and further crushes stroke volume in a failing ventricle.',
      },
      {
        id: 'iv_beta_blocker_immediately',
        isCorrect: false,
        labelFa: 'تزریق بتابلوکر وریدی فوری برای کاهش ضربان قلب ۱۱۸ در بیمار دچار شوک',
        labelEn: 'Immediate IV beta-blocker to slow HR 118 during active shock',
        rationaleFa:
          'بتابلوکر در شوک کاردیوژنیک فعال کاملاً ممنوع است؛ تاکی‌کاردی ۱۱۸ مکانیسم جبرانی بدن برای حفظ برون‌ده است.',
        rationaleEn:
          'IV beta-blockers are strictly contraindicated in active cardiogenic shock and worsen pump collapse.',
      },
    ],
    titration: {
      modeLabelFa: 'توازن حیاتی اینوتروپ (دوبوتامین) و وازوپرسور (نوراپی‌نفرین) در شوک کاردیوژنیک',
      modeLabelEn: 'Cardiogenic Shock Bridge: Titrating Dobutamine Inotropy & Norepinephrine MAP',
      waveformPattern: 'stemi',
      baselineHr: 112,
      baselineMap: 56,
      baselinePulsePressure: 26,
      baselineCo: 2.8,
      primaryControl: {
        labelFa: 'اینوتروپ دوبوتامین (Dobutamine)',
        labelEn: 'IV Dobutamine (Inotrope)',
        unit: 'mcg/kg/min',
        min: 0,
        max: 15,
        step: 1,
        initial: 0,
        targetMin: 4,
        targetMax: 8,
        optimal: 6,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'وازوپرسور نوراپی‌نفرین (NE)',
        labelEn: 'IV Norepinephrine (Vasopressor)',
        unit: 'mcg/kg/min',
        min: 0,
        max: 0.4,
        step: 0.02,
        initial: 0,
        targetMin: 0.08,
        targetMax: 0.18,
        optimal: 0.12,
        decimals: 2,
      },
      targetHrMin: 92,
      targetHrMax: 126,
      targetMapMin: 66,
      targetMapMax: 82,
      targetGoalFa: 'ارتقای برون‌ده قلبی (CO ≥ 4.0 L/min) با دوبوتامین ملایم و حفظ MAP کرونری در ۶۶–۸۲ mmHg بدون تاکی‌کاردی ایسکمیک',
      targetGoalEn: 'Lift cardiac output (CO ≥ 4.0 L/min) with balanced dobutamine while holding coronary MAP 66–82 mmHg without severe tachycardia',
      lowRhythmNoteFa: 'دوبوتامین ناکافی است: قدرت انقباض بطن چپ همچنان ضعیف بوده و برون‌ده قلبی زیر ۴.۰ L/min مانده است.',
      lowRhythmNoteEn: 'Insufficient inotropy: LV contractility remains depressed with cardiac output below 4.0 L/min.',
      controlledNoteFa: 'پرفیوژن کرونری و برون‌ده قلبی تثبیت شد: بیمار آماده انتقال ایمن به اتاق آنژیوگرافی (Primary PCI) است.',
      controlledNoteEn: 'Coronary perfusion and forward flow stabilized: patient is safely bridged to Primary PCI.',
      highRhythmNoteFa: 'هشدار ایسکمی و آریتمی! دوز بالای دوبوتامین (> 8) ضربان قلب را از ۱۲۶ عبور داده و مصرف اکسیژن میوکارد را خطرناک کرده است.',
      highRhythmNoteEn: 'Ischemia & VT hazard! High dobutamine (> 8) pushes HR > 126, worsening myocardial oxygen demand.',
      hypoperfusedNoteFa: 'افت فشار کرونری (MAP < 66): بدون نوراپی‌نفرین کافی، عروق کرونر و مغز خون‌رسانی ناکافی دارند.',
      hypoperfusedNoteEn: 'Coronary hypoperfusion (MAP < 66): titrate norepinephrine to defend MAP ≥ 66 mmHg.',
      overloadHazardNoteFa: 'انقباض عروقی بیش‌ازحد (MAP > 82): دوز بالای نوراپی‌نفرین پس‌بار را بالا برده و حجم ضربه‌ای بطن چپ را می‌کاهد!',
      overloadHazardNoteEn: 'Excessive afterload (MAP > 82): high-dose norepinephrine increases SVR and impairs failing LV ejection!',
    },
    reassessmentPromptFa: 'کدام مداخله قطعی و پایش آزمایشگاهی مسیر بقا در شوک کاردیوژنیک ناشی از STEMI را تعیین می‌کند؟',
    reassessmentPromptEn: 'Which definitive intervention and serial biomarker track survival in STEMI cardiogenic shock?',
    reassessmentOptions: [
      {
        id: 'emergent_pci_lactate_scvo2',
        isCorrect: true,
        labelFa: 'بازگشایی اورژانسی رگ کرونر (Primary PCI) + پایش سریال لاکتات، برون‌ده ادراری و اکوی کنار تخت',
        labelEn: 'Emergent coronary revascularization (Primary PCI) + serial lactate, urine output, and bedside echocardiography',
        rationaleFa:
          'دقیق است! داروهای وازواکتیو تنها «پل» هستند؛ باز کردن رگ مسدود و پایش پاکسازی لاکتات، عامل اصلی کاهش مرگ‌ومیر است.',
        rationaleEn:
          'Correct! Vasoactives only bridge perfusion; rapid culprit-vessel PCI and serial lactate clearance drive survival.',
      },
      {
        id: 'delay_angiography_7_days',
        isCorrect: false,
        labelFa: 'به تعویق انداختن آنژیوگرافی به مدت یک هفته تا آرام شدن درد',
        labelEn: 'Defer coronary angiography for 7 days until chest pain subsides',
        rationaleFa:
          'در شوک کاردیوژنیک ناشی از STEMI، هر دقیقه تأخیر در خون‌رسانی مجدد باعث نکروز گسترده‌تر میوکارد می‌شود.',
        rationaleEn:
          'In STEMI cardiogenic shock, delaying revascularization causes irreversible myocardial necrosis and mortality.',
      },
      {
        id: 'routine_thyroid_ultrasound',
        isCorrect: false,
        labelFa: 'فقط سونوگرافی غده تیروئید',
        labelEn: 'Perform a routine thyroid ultrasound only',
        rationaleFa:
          'سونوگرافی تیروئید ارتباطی با بازگشایی کرونری یا پایش شوک کاردیوژنیک ندارد.',
        rationaleEn:
          'Thyroid imaging does not assess coronary occlusion or shock resuscitation.',
      },
    ],
    pearlFa:
      'در شوک کاردیوژنیک، هدف MAP معمولاً ۶۵–۷۵ mmHg است نه فشار بالا: دوز اضافی وازوپرسور پس‌بار را افزایش می‌دهد و دوز اضافی اینوتروپ با تاکی‌کاردی ایسکمی را تشدید می‌کند.',
    pearlEn:
      'In cardiogenic shock, aim for MAP ~65–75 mmHg rather than high BP: excess vasopressor raises afterload while excess inotrope drives ischemic tachycardia.',
  },

  septic_vasoplegia: {
    id: 'septic_vasoplegia',
    code: 'CAR-05',
    index: 4,
    category: 'hemodynamic_shock',
    primarySystem: 'circulatory',
    targetAnatomyId: 'aorta_arteries',
    targetScale: 'meso',
    titleFa: 'شوک سپتیک گرم و وازوپلژی عروقی (Distributive Shock)',
    titleEn: 'Warm Septic Shock & Systemic Vasoplegia',
    subtitleFa: 'مقاومت عروقی بسیار پایین · احیای مایع هدفمند + نوراپی‌نفرین',
    subtitleEn: 'Severe Low SVR · Targeted Crystalloid + First-Line Norepinephrine',
    patientProfileFa: 'بیمار ۵۴ ساله · تب ۳۹.۴ و پوست گرم · HR 126 · BP 76/40 (MAP 52)',
    patientProfileEn: '54-year-old · Fever 39.4°C & warm skin · HR 126 · BP 76/40 (MAP 52)',
    clinicalSummaryFa:
      'بیمار با عفونت شدید شکمی، تب بالا، اندام‌های گرم، فشار نبض پهن (۷۶/۴۰ با MAP 52)، تاکی‌کاردی سینوسی ۱۲۶ و لاکتات ۴.۴ در بخش مراقبت ویژه بستری است. مقاومت عروق محیطی (SVR) به‌شدت سقوط کرده است.',
    clinicalSummaryEn:
      'Patient with abdominal sepsis develops fever 39.4°C, warm flushed extremities, wide pulse pressure (76/40, MAP 52), sinus tachycardia 126 bpm, and lactate 4.4 mmol/L from profound cytokine-mediated vasoplegia.',
    telemetryValues: [
      { id: 'hr', labelFa: 'ضربان قلب (HR)', labelEn: 'Heart Rate', value: '126', unit: 'bpm', reference: '60–100', status: 'critical' },
      { id: 'bp', labelFa: 'فشار خون (MAP)', labelEn: 'BP (MAP)', value: '76/40', unit: '52', reference: 'MAP ≥65', status: 'critical' },
      { id: 'svr', labelFa: 'مقاومت عروق (SVR)', labelEn: 'Systemic SVR', value: '520', unit: 'dyn', reference: '800–1200', status: 'critical' },
      { id: 'lactate', labelFa: 'لاکتات شریانی', labelEn: 'Arterial Lactate', value: '4.4', unit: 'mmol/L', reference: '<2.0', status: 'critical' },
    ],
    interpretationPromptFa: 'علت اصلی سقوط فشار دیاستولی (۴۰) و فشار نبض پهن در این بیمار کدام است؟',
    interpretationPromptEn: 'What drives the collapsed diastolic BP (40 mmHg) and wide pulse pressure here?',
    interpretationOptions: [
      {
        id: 'vasoplegic_distributive_shock',
        isCorrect: true,
        labelFa: 'شوک توزیعی (سپتیک): گشادی شدید شریانچه‌ها (افت SVR) و نشت مویرگی با کاهش نسبی پیش‌بار',
        labelEn: 'Distributive septic shock: profound arteriolar vasodilation (low SVR) plus capillary-leak relative hypovolemia',
        rationaleFa:
          'دقیق است! واسطه‌های التهابی (نیتریک اکساید) عروق محیطی را گشاد می‌کنند؛ فشار دیاستولی سقوط می‌کند و قلب برای جبران، تندتر می‌تپد.',
        rationaleEn:
          'Exact! Inflammatory mediators trigger severe arteriolar vasodilation, collapsing diastolic tone and driving compensatory tachycardia.',
      },
      {
        id: 'pure_cardiac_tamponade',
        isCorrect: false,
        labelFa: 'فقط تامپوناد قلبی با فشار نبض بسیار باریک و SVR بالا',
        labelEn: 'Isolated cardiac tamponade with narrow pulse pressure and high SVR',
        rationaleFa:
          'در تامپوناد و شوک کاردیوژنیک فشار نبض باریک و پوست سرد است؛ اینجا پوست گرم، SVR برابر ۵۲۰ و فشار نبض پهن است.',
        rationaleEn:
          'Tamponade causes narrow pulse pressure and high SVR; warm skin and SVR 520 define distributive vasoplegia.',
      },
      {
        id: 'hypertensive_urgency',
        isCorrect: false,
        labelFa: 'بحران افزایش فشار خون شریانی',
        labelEn: 'Hypertensive urgency',
        rationaleFa:
          'MAP برابر ۵۲ میلی‌متر جیوه است که نشانه افت شدید پرفیوژن اندام‌های حیاتی (شوک) است.',
        rationaleEn:
          'MAP 52 mmHg represents critical shock hypoperfusion, the opposite of hypertensive urgency.',
      },
    ],
    strategyPromptFa: 'بر اساس راهنمای بین‌المللی Surviving Sepsis، ستون اصلی احیای همودینامیک در ساعت اول چیست؟',
    strategyPromptEn: 'Per Surviving Sepsis guidelines, what is the cornerstone 1-hour hemodynamic resuscitation bundle?',
    strategyOptions: [
      {
        id: 'balanced_crystalloid_plus_norepi',
        isCorrect: true,
        labelFa: 'احیای هدفمند با کریستالوئید متعادل (~30 mL/kg) + شروع به‌موقع نوراپی‌نفرین به‌عنوان وازوپرسور خط اول برای هدف MAP ≥ 65 mmHg (همراه آنتی‌بیوتیک فوری)',
        labelEn: 'Targeted balanced crystalloid (~30 mL/kg) + early first-line norepinephrine targeting MAP ≥ 65 mmHg (alongside rapid antibiotics)',
        rationaleFa:
          'انتخاب طلایی! ترکیب پر کردن بستر عروقی و بازیابی تون شریانچه‌ها با نوراپی‌نفرین، پرفیوژن کلیه و مغز را بدون غرقاب کردن ریه احیا می‌کند.',
        rationaleEn:
          'Gold standard! Restoring intravascular preload plus arteriolar tone with norepinephrine protects organ perfusion without fluid overload.',
      },
      {
        id: 'fluid_only_8_liters',
        isCorrect: false,
        labelFa: 'تزریق ۸ لیتر سرم بدون شروع وازوپرسور با وجود افت شدید دیاستول (۴۰)',
        labelEn: 'Infuse 8 liters of fluid without starting vasopressors despite DBP 40',
        rationaleFa:
          'خطرناک است! فشار دیاستولی ۴۰ نشانه وازوپلژی شدید است؛ مایع بیش‌ازحد بدون وازوپرسور باعث ادم شدید ریه (ARDS) و سندرم کمپارتمان می‌شود.',
        rationaleEn:
          'Harmful! DBP 40 signals profound vasoplegia; excessive fluids without norepinephrine cause ARDS and tissue edema.',
      },
      {
        id: 'iv_nitroprusside_vasodilator',
        isCorrect: false,
        labelFa: 'شروع نیتروپروساید وریدی برای کاهش بیشتر مقاومت عروق',
        labelEn: 'Start IV nitroprusside to lower vascular resistance further',
        rationaleFa:
          'گشادکننده‌های عروقی در شوک سپتیک وازوپلژیک باعث کلاپس فوری گردش خون می‌شوند.',
        rationaleEn:
          'Vasodilators worsen vasoplegic hypotension and trigger immediate circulatory arrest.',
      },
    ],
    titration: {
      modeLabelFa: 'احیای دوگانه شوک سپتیک: کریستالوئید متعادل (mL/kg) و نوراپی‌نفرین خط اول',
      modeLabelEn: 'Septic Shock Resuscitation: Balanced Crystalloid (mL/kg) & First-Line Norepinephrine',
      waveformPattern: 'sinus_tach',
      baselineHr: 126,
      baselineMap: 50,
      baselinePulsePressure: 38,
      baselineCo: 5.9,
      primaryControl: {
        labelFa: 'احیای مایع کریستالوئید متعادل',
        labelEn: 'Balanced Crystalloid Resuscitation',
        unit: 'mL/kg',
        min: 0,
        max: 55,
        step: 5,
        initial: 5,
        targetMin: 25,
        targetMax: 35,
        optimal: 30,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'وازوپرسور نوراپی‌نفرین (NE)',
        labelEn: 'IV Norepinephrine (First-Line)',
        unit: 'mcg/kg/min',
        min: 0,
        max: 0.45,
        step: 0.03,
        initial: 0,
        targetMin: 0.12,
        targetMax: 0.24,
        optimal: 0.18,
        decimals: 2,
      },
      targetHrMin: 82,
      targetHrMax: 108,
      targetMapMin: 66,
      targetMapMax: 80,
      targetGoalFa: 'رساندن MAP به ۶۶–۸۰ mmHg و کاهش تاکی‌کاردی جبرانی به ≤ ۱۰۸ bpm با ترکیب ایمن مایع (۲۵–۳۵ mL/kg) و نوراپی‌نفرین',
      targetGoalEn: 'Restore MAP to 66–80 mmHg and calm compensatory HR ≤ 108 bpm with 25–35 mL/kg crystalloid + titrated norepinephrine',
      lowRhythmNoteFa: 'احیای حجم ناکافی است: با وجود وازوپرسور، پیش‌بار پایین مانده و تاکی‌کاردی جبرانی (HR > 108) پابرجاست.',
      lowRhythmNoteEn: 'Under-resuscitated preload: intravascular volume remains depleted with persistent compensatory tachycardia.',
      controlledNoteFa: 'شوک سپتیک مهار شد: تون عروقی و پیش‌بار متعادل‌اند، MAP پایدار شده و نبض جبرانی آرام گرفته است.',
      controlledNoteEn: 'Septic shock stabilized: preload and arteriolar tone are balanced, MAP is ≥ 66 mmHg, and tachycardia is settling.',
      highRhythmNoteFa: 'هشدار اضافه بار مایع (> 35 mL/kg)! تزریق مایع بیش‌ازحد در نشت مویرگی سپسیس باعث ادم ریوی و افت اکسیژن‌رسانی می‌شود.',
      highRhythmNoteEn: 'Fluid overload alert (> 35 mL/kg)! Excess volume leaks into alveoli during sepsis, risking pulmonary edema.',
      hypoperfusedNoteFa: 'وازوپلژی فعال (MAP < 66): تون شریانچه‌ها همچنان سقوط کرده و کلیه‌ها و مغز در خطر ایسکمی هستند؛ نوراپی‌نفرین را تیتر کنید.',
      hypoperfusedNoteEn: 'Active vasoplegia (MAP < 66): arteriolar tone remains collapsed—titrate norepinephrine upward toward MAP ≥ 66.',
      overloadHazardNoteFa: 'انقباض عروقی افراطی (MAP > 80 / NE بالا): دوز بیش‌ازحد وازوپرسور خطر ایسکمی انگشتان، روده و آریتمی را بالا می‌برد!',
      overloadHazardNoteEn: 'Excessive vasoconstriction (MAP > 80): unnecessary high-dose norepinephrine risks digital and mesenteric ischemia!',
    },
    reassessmentPromptFa: 'کدام شاخص‌های بالینی بهترین معیار پاسخ به احیا و توقف مایع اضافی در شوک سپتیک هستند؟',
    reassessmentPromptEn: 'Which dynamic endpoints confirm resuscitation response and prevent fluid overload in sepsis?',
    reassessmentOptions: [
      {
        id: 'lactate_clearance_cap_refill_uo',
        isCorrect: true,
        labelFa: 'پاکسازی سریال لاکتات + زمان پرشدن مویرگی (< 3 ثانیه) + برون‌ده ادراری ≥ 0.5 mL/kg/h و آزمون پویای پاسخ به مایع',
        labelEn: 'Serial lactate clearance + capillary refill time (< 3s) + urine output ≥ 0.5 mL/kg/h & dynamic fluid-responsiveness checks',
        rationaleFa:
          'دقیق است! ترکیب پاکسازی لاکتات، زمان پرشدن مویرگی (مطالعه ANDROMEDA-SHOCK) و برون‌ده ادراری دقیق‌ترین راهنمای پایان احیای مایع است.',
        rationaleEn:
          'Correct! Lactate clearance, capillary refill time, urine output, and dynamic preload checks guide safe resuscitation.',
      },
      {
        id: 'chase_map_110_forever',
        isCorrect: false,
        labelFa: 'بالا بردن مداوم نوراپی‌نفرین تا رسیدن MAP به ۱۱۰ در همه بیماران',
        labelEn: 'Push norepinephrine continuously to maintain MAP 110 in all patients',
        rationaleFa:
          'هدف‌گذاری MAP بالای ۸۵ در شوک سپتیک بدون مزیت بقا، بروز فیبریلاسیون دهلیزی و ایسکمی محیطی را افزایش می‌دهد.',
        rationaleEn:
          'Targeting MAP > 85 increases arrhythmia and ischemic complications without improving survival.',
      },
      {
        id: 'single_temperature_check',
        isCorrect: false,
        labelFa: 'تنها اندازه‌گیری دمای بدن بدون پایش لاکتات و ادرار',
        labelEn: 'Check body temperature alone without lactate or urine output',
        rationaleFa:
          'دمای بدن شاخص پرفیوژن بافتی یا کفایت برون‌ده قلبی در شوک سپتیک نیست.',
        rationaleEn:
          'Temperature alone does not measure tissue oxygen delivery or end-organ perfusion.',
      },
    ],
    pearlFa:
      'در شوک سپتیک با فشار دیاستولی بسیار پایین (≤ 40 mmHg)، شروع زودهنگام نوراپی‌نفرین هم‌زمان با کریستالوئید متعادل (حدود 30 mL/kg) از افت طولانی‌مدت پرفیوژن اندام‌ها و اضافه بار مایع جلوگیری می‌کند.',
    pearlEn:
      'In septic shock with profound diastolic hypotension (DBP ≤ 40 mmHg), pairing early norepinephrine with targeted balanced crystalloids (~30 mL/kg) prevents both prolonged hypoperfusion and fluid overload.',
  },
};

export const CARDIOLOGY_ECG_CASE_LIST: readonly CardiologyEcgCaseSpec[] =
  CARDIOLOGY_ECG_CASE_IDS.map((id) => CARDIOLOGY_ECG_CASES[id]);

export function getCardiologyEcgCaseSpec(
  caseId: CardiologyEcgCaseId,
): CardiologyEcgCaseSpec {
  return CARDIOLOGY_ECG_CASES[caseId];
}

export function createInitialClinicalCardiologyEcgState(): ClinicalCardiologyEcgState {
  return {
    view: 'hub',
    activeCaseId: null,
    activeRun: null,
    lastResult: null,
    caseResults: {},
  };
}

function clampControlValue(
  control: HemodynamicControlSpec,
  rawValue: number,
): number {
  const safeRaw = Number.isFinite(rawValue) ? rawValue : control.initial;
  const clamped = Math.min(control.max, Math.max(control.min, safeRaw));
  const steps = Math.round((clamped - control.min) / control.step);
  const snapped = control.min + steps * control.step;
  const factor = Math.pow(10, control.decimals);
  return Math.round(
    Math.min(control.max, Math.max(control.min, snapped)) * factor,
  ) / factor;
}

function sampleGaussian(x: number, center: number, width: number): number {
  const z = (x - center) / width;
  return Math.exp(-0.5 * z * z);
}

/**
 * Deterministic physiology & dual-channel procedural waveform simulator
 * (Lead II ECG + Arterial Line ABP over a 6-second sweep).
 */
export function simulateCardiologyTelemetry(
  spec: CardiologyEcgCaseSpec,
  rawPrimary: number,
  rawSecondary: number,
): CardiologyTelemetrySimulation {
  const tit = spec.titration;
  const primaryValue = clampControlValue(tit.primaryControl, rawPrimary);
  const secondaryValue = clampControlValue(tit.secondaryControl, rawSecondary);

  let predictedHr = tit.baselineHr;
  let predictedMap = tit.baselineMap;
  let predictedPulsePressure = tit.baselinePulsePressure;
  let predictedCo = tit.baselineCo;
  let captureAchieved = true;
  let rhythmZone: RhythmStabilityZone = 'controlled';
  let perfusionZone: PerfusionZone = 'target';

  if (spec.id === 'svt_reentry') {
    // Primary: Esmolol (0..200 mcg/kg/min), Secondary: Crystalloid (0..1200 mL)
    if (primaryValue < 55) {
      // SVT circuit not yet broken — mild slowing only
      predictedHr = Math.round(188 - primaryValue * 0.72);
    } else {
      // Sinus conversion achieved around >= 60 mcg/kg/min
      const over = primaryValue - 60;
      predictedHr = Math.round(Math.max(46, 94 - over * 0.36));
    }
    const betaDrop = primaryValue * 0.085;
    const fluidLift = Math.min(26, secondaryValue * 0.038);
    predictedMap = Math.round(Math.max(54, Math.min(112, 74 - betaDrop + fluidLift)));
    predictedPulsePressure = Math.round(
      Math.max(24, Math.min(52, 34 + (predictedHr < 110 ? 10 : 0) + secondaryValue * 0.008)),
    );
    predictedCo =
      Math.round(
        Math.max(
          2.6,
          Math.min(6.4, (predictedHr < 110 ? 5.2 : 4.1) - (predictedHr < 60 ? 1.2 : 0) + fluidLift * 0.025),
        ) * 10,
      ) / 10;

    if (predictedHr < tit.targetHrMin) rhythmZone = 'unstable_low';
    else if (predictedHr > tit.targetHrMax) rhythmZone = 'unstable_high';

    if (predictedMap < tit.targetMapMin) perfusionZone = 'hypoperfused';
    else if (secondaryValue > tit.secondaryControl.targetMax || predictedMap > tit.targetMapMax) {
      perfusionZone = 'overload_ischemia';
    }
  } else if (spec.id === 'afib_rvr_hf') {
    // Primary: IV Rate control (0..80 mg/h), Secondary: IV Nitroglycerin (0..120 mcg/min)
    predictedHr = Math.round(Math.max(54, Math.min(156, 152 - primaryValue * 1.48)));
    predictedMap = Math.round(
      Math.max(56, Math.min(126, 121 - secondaryValue * 0.68 - primaryValue * 0.06)),
    );
    predictedPulsePressure = Math.round(
      Math.max(26, Math.min(72, 70 - secondaryValue * 0.25)),
    );
    const rateBenefit = predictedHr <= 110 && predictedHr >= 72 ? 1.1 : 0;
    const unloadBenefit = secondaryValue >= 30 && secondaryValue <= 65 ? 0.6 : 0;
    predictedCo =
      Math.round(
        Math.max(
          2.4,
          Math.min(5.8, 3.6 + rateBenefit + unloadBenefit - (predictedMap < 70 ? 0.9 : 0)),
        ) * 10,
      ) / 10;

    if (predictedHr < tit.targetHrMin) rhythmZone = 'unstable_low';
    else if (predictedHr > tit.targetHrMax) rhythmZone = 'unstable_high';

    if (predictedMap < tit.targetMapMin) perfusionZone = 'hypoperfused';
    else if (predictedMap > tit.targetMapMax) perfusionZone = 'overload_ischemia';
  } else if (spec.id === 'chb_bradycardia') {
    // Primary: Pacing Rate (35..110 bpm), Secondary: Output Current (10..120 mA)
    captureAchieved = secondaryValue >= 60;
    predictedHr = captureAchieved ? Math.round(primaryValue) : 34;
    const rateFactor = (predictedHr - 34) * 0.62;
    predictedMap = Math.round(
      Math.max(48, Math.min(104, 54 + (captureAchieved ? rateFactor : 0))),
    );
    predictedPulsePressure = Math.round(
      Math.max(24, Math.min(54, 30 + (captureAchieved ? 14 : 0))),
    );
    predictedCo =
      Math.round(
        Math.max(2.2, Math.min(6.0, 2.4 + (captureAchieved ? (predictedHr - 34) * 0.068 : 0))) *
          10,
      ) / 10;

    if (!captureAchieved || predictedHr < tit.targetHrMin) rhythmZone = 'unstable_low';
    else if (predictedHr > tit.targetHrMax) rhythmZone = 'unstable_high';

    if (!captureAchieved || predictedMap < tit.targetMapMin) perfusionZone = 'hypoperfused';
    else if (secondaryValue > tit.secondaryControl.targetMax) {
      perfusionZone = 'overload_ischemia';
    }
  } else if (spec.id === 'cardiogenic_shock_mi') {
    // Primary: Dobutamine (0..15 mcg/kg/min), Secondary: Norepinephrine (0..0.40 mcg/kg/min)
    predictedHr = Math.round(
      Math.max(88, Math.min(156, 108 + primaryValue * 2.2 + secondaryValue * 18)),
    );
    const dobCoGain = Math.min(2.2, primaryValue * 0.27);
    const neAfterloadPenalty = Math.max(0, (secondaryValue - 0.18) * 3.8);
    predictedCo =
      Math.round(Math.max(2.2, Math.min(5.6, 2.8 + dobCoGain - neAfterloadPenalty)) * 10) / 10;

    // Dobutamine mild vasodilation balanced by norepinephrine
    predictedMap = Math.round(
      Math.max(
        48,
        Math.min(106, 56 + secondaryValue * 145 + dobCoGain * 2.4 - primaryValue * 0.45),
      ),
    );
    predictedPulsePressure = Math.round(
      Math.max(20, Math.min(50, 24 + (predictedCo - 2.6) * 8.5)),
    );

    if (primaryValue < tit.primaryControl.targetMin || predictedCo < 4.0) {
      rhythmZone = 'unstable_low';
    } else if (
      primaryValue > tit.primaryControl.targetMax ||
      predictedHr > tit.targetHrMax
    ) {
      rhythmZone = 'unstable_high';
    }

    if (predictedMap < tit.targetMapMin) perfusionZone = 'hypoperfused';
    else if (
      secondaryValue > tit.secondaryControl.targetMax ||
      predictedMap > tit.targetMapMax
    ) {
      perfusionZone = 'overload_ischemia';
    }
  } else {
    // septic_vasoplegia
    // Primary: Crystalloid (0..55 mL/kg), Secondary: Norepinephrine (0..0.45 mcg/kg/min)
    const fluidProgress = Math.min(35, primaryValue);
    predictedHr = Math.round(
      Math.max(78, Math.min(136, 128 - fluidProgress * 0.9 + Math.max(0, secondaryValue - 0.24) * 45)),
    );
    predictedMap = Math.round(
      Math.max(46, Math.min(104, 48 + fluidProgress * 0.26 + secondaryValue * 108)),
    );
    predictedPulsePressure = Math.round(
      Math.max(26, Math.min(58, 42 - secondaryValue * 24 + fluidProgress * 0.18)),
    );
    predictedCo =
      Math.round(
        Math.max(3.8, Math.min(7.4, 5.4 + fluidProgress * 0.03 - Math.max(0, secondaryValue - 0.26) * 4.5)) *
          10,
      ) / 10;

    if (primaryValue < tit.primaryControl.targetMin || predictedHr > tit.targetHrMax) {
      rhythmZone = 'unstable_low';
    } else if (primaryValue > tit.primaryControl.targetMax) {
      rhythmZone = 'unstable_high';
    }

    if (predictedMap < tit.targetMapMin) perfusionZone = 'hypoperfused';
    else if (
      secondaryValue > tit.secondaryControl.targetMax ||
      predictedMap > tit.targetMapMax
    ) {
      perfusionZone = 'overload_ischemia';
    }
  }

  const predictedDbp = Math.max(
    30,
    Math.round(predictedMap - predictedPulsePressure / 3),
  );
  const predictedSbp = Math.max(
    predictedDbp + 14,
    Math.round(predictedDbp + predictedPulsePressure),
  );

  const primaryInTarget =
    primaryValue >= tit.primaryControl.targetMin &&
    primaryValue <= tit.primaryControl.targetMax;
  const secondaryInTarget =
    secondaryValue >= tit.secondaryControl.targetMin &&
    secondaryValue <= tit.secondaryControl.targetMax;

  const isWithinSafeWindow =
    rhythmZone === 'controlled' &&
    perfusionZone === 'target' &&
    primaryInTarget &&
    secondaryInTarget &&
    captureAchieved;

  const primHalfSpan = Math.max(
    0.01,
    (tit.primaryControl.targetMax - tit.primaryControl.targetMin) / 2,
  );
  const secHalfSpan = Math.max(
    0.01,
    (tit.secondaryControl.targetMax - tit.secondaryControl.targetMin) / 2,
  );
  const primErr = Math.abs(primaryValue - tit.primaryControl.optimal) / (primHalfSpan * 2);
  const secErr = Math.abs(secondaryValue - tit.secondaryControl.optimal) / (secHalfSpan * 2);
  const rawPrecision = Math.round(100 - (primErr * 28 + secErr * 28));
  const precisionPercent = Math.max(20, Math.min(100, rawPrecision));

  // Build 6-second procedural dual-channel telemetry (ECG Lead II + Arterial Line ABP)
  const windowSeconds = 6;
  const totalSamples = 180;
  const ecgPoints: { t: number; mv: number }[] = [];
  const abpPoints: { t: number; mmHg: number }[] = [];

  const rrBase = 60 / Math.max(30, predictedHr);
  const isAfib = tit.waveformPattern === 'afib';
  const isChb = tit.waveformPattern === 'complete_block';
  const isStemi = tit.waveformPattern === 'stemi';
  const isSvtActive = tit.waveformPattern === 'svt' && predictedHr > 125;

  // Precompute beat timestamps for the 6-second window (supports irregular AFib intervals)
  const beatTimes: number[] = [];
  let cursor = 0.22;
  let beatIdx = 0;
  while (cursor < windowSeconds + 0.5 && beatIdx < 32) {
    beatTimes.push(cursor);
    const jitter = isAfib
      ? 1 + 0.26 * Math.sin(beatIdx * 2.3 + 0.7) + 0.14 * Math.cos(beatIdx * 3.7)
      : 1;
    cursor += Math.max(0.24, rrBase * jitter);
    beatIdx += 1;
  }

  for (let i = 0; i <= totalSamples; i += 1) {
    const t = (i / totalSamples) * windowSeconds;
    let mv = 0;

    // Baseline fibrillatory waves for AFib
    if (isAfib) {
      mv += 0.055 * Math.sin(t * 36) + 0.035 * Math.cos(t * 53 + 1.1);
    }

    // Dissociated independent atrial P waves at 84 bpm in Complete Heart Block
    if (isChb) {
      const atrialCycle = 60 / 84;
      const atrialPhase = ((t + 0.12) % atrialCycle) / atrialCycle;
      mv += 0.16 * sampleGaussian(atrialPhase, 0.2, 0.045);
    }

    // Find nearest ventricular beat for QRS-T & ABP pulse
    let abpLevel = predictedDbp;
    for (let b = 0; b < beatTimes.length; b += 1) {
      const dt = t - beatTimes[b];
      if (dt < -0.22 || dt > 0.75) continue;

      if (isChb && captureAchieved) {
        // Sharp vertical pacing spike immediately before wide paced QRS
        mv += 0.95 * sampleGaussian(dt, -0.025, 0.008);
        mv -= 0.18 * sampleGaussian(dt, 0.01, 0.015);
        mv += 1.05 * sampleGaussian(dt, 0.045, 0.026);
        mv -= 0.32 * sampleGaussian(dt, 0.095, 0.025);
        mv -= 0.22 * sampleGaussian(dt, 0.26, 0.055);
      } else if (isChb && !captureAchieved) {
        // Slow wide ventricular escape beat + uncaptured small spike
        mv += 0.42 * sampleGaussian(dt, -0.14, 0.008);
        mv += 0.85 * sampleGaussian(dt, 0.04, 0.036);
        mv -= 0.28 * sampleGaussian(dt, 0.11, 0.032);
        mv -= 0.24 * sampleGaussian(dt, 0.28, 0.06);
      } else {
        // Standard P (when sinus) + QRS + T morphology
        if (!isAfib && !isSvtActive) {
          mv += 0.15 * sampleGaussian(dt, -0.12, 0.024);
        }
        mv -= 0.14 * sampleGaussian(dt, -0.02, 0.01);
        mv += 1.18 * sampleGaussian(dt, 0.0, 0.013);
        mv -= 0.24 * sampleGaussian(dt, 0.024, 0.012);

        if (isStemi) {
          // Tombstone anterior ST-segment elevation blending into T wave
          mv += 0.42 * sampleGaussian(dt, 0.11, 0.055);
          mv += 0.34 * sampleGaussian(dt, 0.21, 0.055);
        } else {
          mv += 0.28 * sampleGaussian(dt, 0.2, 0.048);
        }
      }

      // Arterial pressure pulse delayed ~0.11s after QRS depolarization
      const pulseDt = dt - 0.11;
      if (pulseDt >= 0 && pulseDt < rrBase * 1.1) {
        const upstroke = sampleGaussian(pulseDt, 0.075, 0.048);
        const dicrotic = 0.36 * sampleGaussian(pulseDt, 0.22, 0.055);
        const runoff =
          pulseDt > 0.22
            ? Math.max(0, 0.32 * Math.exp(-(pulseDt - 0.22) * 3.8))
            : 0;
        const pulseWave = Math.min(1, upstroke + dicrotic + runoff);
        const beatAbp = predictedDbp + predictedPulsePressure * pulseWave;
        if (beatAbp > abpLevel) {
          abpLevel = beatAbp;
        }
      }
    }

    ecgPoints.push({
      t: Math.round(t * 100) / 100,
      mv: Math.round(Math.max(-0.8, Math.min(1.5, mv)) * 100) / 100,
    });
    abpPoints.push({
      t: Math.round(t * 100) / 100,
      mmHg: Math.round(Math.max(25, Math.min(185, abpLevel)) * 10) / 10,
    });
  }

  return {
    primaryValue,
    secondaryValue,
    predictedHr,
    predictedSbp,
    predictedDbp,
    predictedMap,
    predictedCo,
    captureAchieved,
    rhythmZone,
    perfusionZone,
    isWithinSafeWindow,
    precisionPercent,
    ecgPoints,
    abpPoints,
  };
}

export function openCardiologyEcgCase(
  state: ClinicalCardiologyEcgState,
  caseId: CardiologyEcgCaseId,
): ClinicalCardiologyEcgState {
  const spec = getCardiologyEcgCaseSpec(caseId);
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

export function submitCardiologyEcgInterpretation(
  state: ClinicalCardiologyEcgState,
  optionId: string,
): ClinicalCardiologyEcgState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getCardiologyEcgCaseSpec(run.caseId);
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

export function submitCardiologyEcgStrategy(
  state: ClinicalCardiologyEcgState,
  optionId: string,
): ClinicalCardiologyEcgState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getCardiologyEcgCaseSpec(run.caseId);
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

export function setCardiologyEcgPrimary(
  state: ClinicalCardiologyEcgState,
  rawValue: number,
): ClinicalCardiologyEcgState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getCardiologyEcgCaseSpec(run.caseId);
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

export function setCardiologyEcgSecondary(
  state: ClinicalCardiologyEcgState,
  rawValue: number,
): ClinicalCardiologyEcgState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getCardiologyEcgCaseSpec(run.caseId);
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

export function selectCardiologyEcgReassessment(
  state: ClinicalCardiologyEcgState,
  optionId: string,
): ClinicalCardiologyEcgState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getCardiologyEcgCaseSpec(run.caseId);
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

export function submitCardiologyEcgStabilization(
  state: ClinicalCardiologyEcgState,
): ClinicalCardiologyEcgState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }

  const spec = getCardiologyEcgCaseSpec(run.caseId);
  const sim = simulateCardiologyTelemetry(
    spec,
    run.selectedPrimary,
    run.selectedSecondary,
  );

  if (!sim.isWithinSafeWindow) {
    let feedbackFa = spec.titration.targetGoalFa;
    let feedbackEn = spec.titration.targetGoalEn;

    if (sim.rhythmZone === 'unstable_low') {
      feedbackFa = spec.titration.lowRhythmNoteFa;
      feedbackEn = spec.titration.lowRhythmNoteEn;
    } else if (sim.rhythmZone === 'unstable_high') {
      feedbackFa = spec.titration.highRhythmNoteFa;
      feedbackEn = spec.titration.highRhythmNoteEn;
    } else if (sim.perfusionZone === 'hypoperfused') {
      feedbackFa = spec.titration.hypoperfusedNoteFa;
      feedbackEn = spec.titration.hypoperfusedNoteEn;
    } else if (sim.perfusionZone === 'overload_ischemia') {
      feedbackFa = spec.titration.overloadHazardNoteFa;
      feedbackEn = spec.titration.overloadHazardNoteEn;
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
          'ریتم و همودینامیک در محدوده ایمن تثبیت شد! پیش از تأیید نهایی، پروتکل پایش CCU مناسب را نیز انتخاب کنید.',
        feedbackEn:
          'Rhythm and perfusion are inside the safe window! Select the CCU reassessment protocol before confirming.',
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
  const hemodynamicPrecisionPercent = Math.max(
    45,
    Math.min(100, Math.round(sim.precisionPercent - run.titrationMistakes * 12)),
  );
  const timeBonus = Math.max(0, 120 - Math.floor(run.elapsedSeconds * 0.8));
  const rawScore =
    560 +
    Math.round(interpretationAccuracyPercent * 1.8) +
    Math.round(hemodynamicPrecisionPercent * 1.4) +
    timeBonus -
    totalMistakes * 65;
  const score = Math.max(250, Math.min(1000, rawScore));

  let stars: 1 | 2 | 3 = 1;
  if (totalMistakes === 0 && hemodynamicPrecisionPercent >= 85) {
    stars = 3;
  } else if (totalMistakes <= 2 && interpretationAccuracyPercent >= 70) {
    stars = 2;
  }

  const result: CardiologyEcgCaseResult = {
    caseId: run.caseId,
    score,
    stars,
    diagnosticMistakes: run.diagnosticMistakes,
    titrationMistakes: run.titrationMistakes,
    interpretationAccuracyPercent,
    hemodynamicPrecisionPercent,
    finalHr: sim.predictedHr,
    finalMap: sim.predictedMap,
    finalCo: sim.predictedCo,
    elapsedSeconds: run.elapsedSeconds,
  };

  const prevBest = state.caseResults[run.caseId];
  const mergedBest: CardiologyEcgCaseResult =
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

export function tickCardiologyEcgCase(
  state: ClinicalCardiologyEcgState,
  deltaSeconds: number,
): ClinicalCardiologyEcgState {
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

export function returnToCardiologyEcgHub(
  state: ClinicalCardiologyEcgState,
): ClinicalCardiologyEcgState {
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

export function openCardiologyEcgCompleteView(
  state: ClinicalCardiologyEcgState,
): ClinicalCardiologyEcgState {
  const summary = computeClinicalCardiologyEcgSummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalCardiologyEcgSummary(
  state: ClinicalCardiologyEcgState,
): ClinicalCardiologyEcgSummary {
  const totalCases = CARDIOLOGY_ECG_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let hemoPrecSum = 0;

  for (const id of CARDIOLOGY_ECG_CASE_IDS) {
    const res = state.caseResults[id];
    if (res) {
      completedCount += 1;
      totalStars += res.stars;
      totalScore += res.score;
      interpAccSum += res.interpretationAccuracyPercent;
      hemoPrecSum += res.hemodynamicPrecisionPercent;
    }
  }

  const averageInterpretationAccuracy =
    completedCount > 0 ? Math.round(interpAccSum / completedCount) : 0;
  const averageHemodynamicPrecision =
    completedCount > 0 ? Math.round(hemoPrecSum / completedCount) : 0;
  const isComplete = completedCount === totalCases;

  let rank: CardiologyEcgRank = 'cardiology_intern';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'chief_cardiologist';
  } else if (isComplete && totalStars >= 11) {
    rank = 'electrophysiology_specialist';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'ccu_fellow';
  }

  return {
    completedCount,
    totalCases,
    isComplete,
    totalStars,
    maxStars,
    totalScore,
    averageInterpretationAccuracy,
    averageHemodynamicPrecision,
    rank,
  };
}
