import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const OPHTHALMOLOGY_ENT_CASE_IDS = [
  'acute_angle_closure_glaucoma',
  'retrobulbar_orbital_compartment',
  'central_retinal_artery_occlusion',
  'ludwigs_angina_deep_neck',
  'posterior_epistaxis_hemorrhage',
] as const;

export type OphthalmologyEntCaseId =
  (typeof OPHTHALMOLOGY_ENT_CASE_IDS)[number];

export type OphthalmologyEntCategory =
  | 'orbital_ocular'
  | 'retinal_vascular'
  | 'deep_neck_airway'
  | 'ent_hemorrhage';

export type OphthalmologyEntFilterCategory = 'all' | OphthalmologyEntCategory;

export type OphthalmologyEntView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type OphthalmologyEntStep =
  | 'interpretation'
  | 'strategy'
  | 'stabilization';

export type OphthalmologyEntPrimaryZone =
  | 'low_hazard'
  | 'target'
  | 'high_hazard';

export type OphthalmologyEntSecondaryZone =
  | 'low_hazard'
  | 'target'
  | 'high_hazard';

export type OphthalmologyEntRank =
  | 'ophthal_ent_resident'
  | 'cranio_orbital_fellow'
  | 'airway_ocular_director'
  | 'chief_ophthalmology_ent_specialist';

export interface OphthalmologyEntTelemetryMetric {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface OphthalmologyEntOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface OphthalmologyEntControlSpec {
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

export interface OphthalmologyEntTitrationSpec {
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
  primaryControl: OphthalmologyEntControlSpec;
  secondaryControl: OphthalmologyEntControlSpec;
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

export interface OphthalmologyEntCaseSpec {
  id: OphthalmologyEntCaseId;
  code: string;
  index: number;
  category: OphthalmologyEntCategory;
  primarySystem: BiologicalSystemId;
  targetAnatomyId: string;
  targetScale: ZoomScale;
  targetSex?: 'male' | 'female';
  titleFa: string;
  titleEn: string;
  subtitleFa: string;
  subtitleEn: string;
  patientProfileFa: string;
  patientProfileEn: string;
  clinicalSummaryFa: string;
  clinicalSummaryEn: string;
  telemetryValues: readonly OphthalmologyEntTelemetryMetric[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly OphthalmologyEntOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly OphthalmologyEntOptionSpec[];
  titration: OphthalmologyEntTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly OphthalmologyEntOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActiveOphthalmologyEntRun {
  caseId: OphthalmologyEntCaseId;
  step: OphthalmologyEntStep;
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

export interface OphthalmologyEntCaseResult {
  caseId: OphthalmologyEntCaseId;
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

export interface ClinicalOphthalmologyEntState {
  view: OphthalmologyEntView;
  activeCaseId: OphthalmologyEntCaseId | null;
  activeRun: ActiveOphthalmologyEntRun | null;
  lastResult: OphthalmologyEntCaseResult | null;
  caseResults: Partial<
    Record<OphthalmologyEntCaseId, OphthalmologyEntCaseResult>
  >;
}

export interface ClinicalOphthalmologyEntSummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageStabilizationPrecision: number;
  rank: OphthalmologyEntRank;
}

export interface OphthalmologyEntTelemetrySimulation {
  primaryControlValue: number;
  secondaryControlValue: number;
  predictedPrimaryMetric: number;
  predictedSecondaryMetric: number;
  clinicalIndexText: string;
  primaryZone: OphthalmologyEntPrimaryZone;
  secondaryZone: OphthalmologyEntSecondaryZone;
  extraHazard: boolean;
  organAtRisk: boolean;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  primaryPoints: readonly { h: number; value: number }[];
  secondaryPoints: readonly { h: number; value: number }[];
}

export const OPHTHALMOLOGY_ENT_CASES: Record<
  OphthalmologyEntCaseId,
  OphthalmologyEntCaseSpec
> = {
  acute_angle_closure_glaucoma: {
    id: 'acute_angle_closure_glaucoma',
    code: 'OE-01',
    index: 0,
    category: 'orbital_ocular',
    primarySystem: 'nervous',
    targetAnatomyId: 'brain',
    targetScale: 'macro',
    titleFa:
      'گلوکوم حاد زاویه بسته (Acute Angle-Closure Glaucoma) — کاهش فوری IOP و گارد ایسکمی اسفنکتر (IOP 62 · OPI 24%)',
    titleEn:
      'Acute Angle-Closure Glaucoma Crisis — Rapid IOP Decompression & Sphincter Ischemia Guard (IOP 62, OPI 24%)',
    subtitleFa:
      'سرکوب تولید زلالیه (تیمولول/بريمونیدین/استازولامید) + مانیتول اسموتیک + پیلوکارپین پس از افت IOP < 40 و ایریدوتومی دوطرفه',
    subtitleEn:
      'Aqueous Suppressants (Timolol/Brimonidine/Acetazolamide) + Osmotic Mannitol + Delayed Pilocarpine (<40 mmHg) & Bilateral LPI',
    patientProfileFa:
      'زن ۶۴ ساله · درد ضربان‌دار یک‌طرفه چشم و هاله رنگین‌کمان · تهوع و استفراغ · قرنیه ادم‌دار و کدر · مردمک نیمه‌گشاد ثابت ۶ میلی‌متری · IOP 62 mmHg',
    patientProfileEn:
      '64yo Female · Unilateral Throbbing Eye Pain & Halos · Nausea/Vomiting · Steamy Cornea · Fixed Mid-Dilated 6 mm Pupil · IOP 62 mmHg',
    clinicalSummaryFa:
      'بیمار ۶۴ ساله پس از نشستن در سالن تاریک با سردرد شدید فرونتال، درد یک‌طرفه چشم چپ، دید تار با هاله‌های رنگین‌کمانی و استفراغ مراجعه کرده است. در معاینه، قرنیه بخارآلود، اتاق قدامی بسیار کم‌عمق، مردمک ۶ میلی‌متری ثابت و فشار داخل چشمی (IOP) ۶۲ mmHg است. انسداد مردمکی (Pupillary Block) مایع زلالیه را پشت عنبیه حبس کرده و عنبیه را روی شبکه ترابکولار هل داده است؛ در IOP بالای ۴۵ mmHg عضله اسفنکتر عنبیه دچار ایسکمی است و تجویز فوری پیلوکارپین پیش از کاهش فشار نه تنها اثر ندارد، بلکه با جابه‌جایی عدسی-عنبیه به جلو زاویه را بسته‌تر می‌کند.',
    clinicalSummaryEn:
      'A 64-year-old woman presents after sitting in a dark theater with severe unilateral ocular pain, rainbow halos, nausea/vomiting, a steamy cornea, shallow anterior chamber, fixed mid-dilated 6 mm pupil, and IOP 62 mmHg. Pupillary block traps aqueous behind the iris (iris bombé), sealing the trabecular meshwork. Above 45 mmHg, sphincter ischemia renders immediate pilocarpine ineffective while paradoxically shifting the lens-iris diaphragm forward.',
    telemetryValues: [
      {
        id: 'iop_oe01',
        labelFa: 'فشار داخل چشمی (IOP)',
        labelEn: 'Intraocular Pressure (IOP)',
        value: '62',
        unit: 'mmHg',
        reference: '10–21',
        status: 'critical',
      },
      {
        id: 'opi_oe01',
        labelFa: 'شاخص پرفیوژن عصب بینایی (OPI)',
        labelEn: 'Optic Perfusion Index',
        value: '24',
        unit: '%',
        reference: '78–96',
        status: 'critical',
      },
      {
        id: 'pupil_oe01',
        labelFa: 'اندازه و واکنش مردمک',
        labelEn: 'Pupil Size & Reactivity',
        value: '6.0 Fixed',
        unit: 'mm',
        reference: '2–4 Reactive',
        status: 'critical',
      },
      {
        id: 'bp_oe01',
        labelFa: 'فشار خون سیستمیک (BP)',
        labelEn: 'Systemic BP',
        value: '148/86',
        unit: 'mmHg',
        reference: '110–140',
        status: 'caution',
      },
      {
        id: 'cornea_oe01',
        labelFa: 'شفافیت قرنیه و اتاق قدامی',
        labelEn: 'Cornea & Anterior Chamber',
        value: 'Edema / Shallow',
        unit: '',
        reference: 'Clear / Deep',
        status: 'critical',
      },
      {
        id: 'creatinine_oe01',
        labelFa: 'کراتینین پایه سرم (Cr)',
        labelEn: 'Baseline Serum Creatinine',
        value: '0.9',
        unit: 'mg/dL',
        reference: '0.6–1.1',
        status: 'normal',
      },
    ],
    interpretationPromptFa:
      'در گلوکوم حاد زاویه بسته با IOP 62 mmHg، چرا نباید درمان را فقط با قطره پیلوکارپین آغاز کرد یا از آتروپین/تروپیکامید استفاده نمود؟',
    interpretationPromptEn:
      'In acute angle-closure glaucoma with IOP 62 mmHg, why must pilocarpine NOT be relied on initially and why are mydriatics contraindicated?',
    interpretationOptions: [
      {
        id: 'sphincter_ischemia_lens_shift_pupillary_block',
        isCorrect: true,
        labelFa:
          'در IOP > 45–50 mmHg اسفنکتر عنبیه ایسکمیک و مقاوم به پیلوکارپین است و پیلوکارپین با کشش جلوبرنده دیافراگم عدسی-عنبیه زاویه را تنگ‌تر می‌کند؛ ابتدا باید با سرکوب‌کننده‌های زلالیه و اسموتیک فشار را به زیر ۴۰ رساند',
        labelEn:
          'At IOP >45–50 mmHg the iris sphincter is ischemic and unresponsive while early pilocarpine shifts the lens-iris diaphragm forward; aqueous suppressants + osmotic agents must lower IOP <40 mmHg first',
        rationaleFa:
          'کاملاً درست است. سرکوب سریع تولید زلالیه و دکمپرسیون اسموتیک پرفیوژن عصب بینایی و اسفنکتر عنبیه را بازمی‌گرداند تا پیلوکارپین در فشار زیر ۴۰ اثر کرده و زاویه را باز کند.',
        rationaleEn:
          'Precisely correct. Lowering IOP below 40 mmHg restores sphincter responsiveness so delayed pilocarpine can pull the peripheral iris away from the trabecular meshwork.',
      },
      {
        id: 'atropine_relaxes_ciliary_block_immediately',
        isCorrect: false,
        labelFa:
          'تجویز قطره آتروپین یا سیکلوپنتولات برای گشادکردن مردمک و شل‌کردن اسپاسم جسم مژگانی',
        labelEn:
          'Instill atropine or cyclopentolate drops to dilate the pupil and relax ciliary spasm',
        rationaleFa:
          'نادرست و فاجعه‌بار؛ میدریاتیک‌ها با ضخیم‌کردن عنبیه در زاویه تنگ، انسداد زاویه و IOP را شدیداً تشدید کرده و موجب کوری دائمی می‌شوند.',
        rationaleEn:
          'Catastrophic error. Mydriatics crowd the peripheral iris into the drainage angle, spiking IOP further toward permanent optic nerve blindness.',
      },
      {
        id: 'oral_steroid_monotherapy_for_uveitis',
        isCorrect: false,
        labelFa:
          'تشخیص یووئیت قدامی ساده و درمان سرپایی با قطره استروئید و پیگیری ۱ هفته‌ای',
        labelEn:
          'Diagnose uncomplicated anterior uveitis and discharge on topical steroids with 1-week follow-up',
        rationaleFa:
          'نادرست و خطرناک؛ تأخیر چندساعته در IOP 62 mmHg باعث آتروفی برگشت‌ناپذیر عصب بینایی می‌شود.',
        rationaleEn:
          'Blinding error. At IOP 62 mmHg, delaying decompression causes irreversible optic neuropathy within hours.',
      },
      {
        id: 'warm_compress_and_patch_eye',
        isCorrect: false,
        labelFa:
          'بستن چشم با پانسمان فشاری و کمپرس گرم تا فروکش‌کردن تهوع و سردرد',
        labelEn:
          'Apply a pressure eye patch and warm compress until nausea and headache subside',
        rationaleFa:
          'نادرست؛ تاریکی پانسمان مردمک را بیشتر گشاد کرده و انسداد مردمکی را بدتر می‌کند.',
        rationaleEn:
          'Harmful error. Occluding the eye induces dark-adaptation mydriasis, worsening pupillary block.',
      },
    ],
    strategyPromptFa:
      'کدام پروتکل چنددارویی فوری استاندارد طلایی برای شکستن حمله گلوکوم حاد زاویه بسته و حفظ عصب بینایی است؟',
    strategyPromptEn:
      'Which immediate multi-agent protocol is the gold standard to break acute angle-closure glaucoma and protect the optic nerve?',
    strategyOptions: [
      {
        id: 'multi_aqueous_suppressant_iv_acetazolamide_mannitol_delayed_pilo',
        isCorrect: true,
        labelFa:
          'خواباندن به پشت + سرکوب‌کننده‌های موضعی زلالیه (تیمولول + بريمونیدین + دورزولامید) + استازولامید ۵۰۰ mg وریدی + مانیتول وریدی (۱ تا ۱٫۷۵ g/kg) و سپس پیلوکارپین ۱–۲٪ پس از افت IOP به زیر ۴۰ mmHg',
        labelEn:
          'Supine positioning + topical aqueous suppressants (timolol + brimonidine + dorzolamide) + IV acetazolamide 500 mg + IV mannitol (1–1.75 g/kg), adding pilocarpine 1–2% once IOP <40 mmHg',
        rationaleFa:
          'کاملاً درست است. ترکیب مهار تولید زلالیه و دهیدراتاسیون اسموتیک زجاجیه سریع‌ترین افت ایمن IOP را ایجاد می‌کند و خواباندن بیمار عدسی را به عقب هدایت می‌کند.',
        rationaleEn:
          'Precisely correct. Combined aqueous suppression plus vitreous dehydration rapidly lowers IOP so subsequent pilocarpine opens the angle safely.',
      },
      {
        id: 'immediate_high_dose_pilocarpine_every_5min_alone',
        isCorrect: false,
        labelFa:
          'تک‌درمانی با پیلوکارپین ۴٪ هر ۵ دقیقه در فشار ۶۲ mmHg بدون استازولامید یا مانیتول',
        labelEn:
          'Monotherapy with 4% pilocarpine every 5 minutes at IOP 62 mmHg without acetazolamide or mannitol',
        rationaleFa:
          'نادرست؛ در IOP 62 mmHg اسفنکتر ایسکمیک پاسخ نمی‌دهد و دوز مکرر پیلوکارپین ۴٪ باعث مسمومیت کولینرژیک و تنگی بیشتر اتاق قدامی می‌شود.',
        rationaleEn:
          'Harmful error. High-concentration pilocarpine fails on an ischemic sphincter, worsens anterior lens shift, and risks systemic cholinergic toxicity.',
      },
      {
        id: 'iv_furosemide_and_morphine_without_eye_drops',
        isCorrect: false,
        labelFa:
          'فقط فوروزماید و مورفین وریدی برای کنترل سردرد و تهوع بدون داروهای چشمی',
        labelEn:
          'Administer IV furosemide and morphine alone for pain/nausea without ophthalmic therapy',
        rationaleFa:
          'نادرست؛ مورفین و فوروزماید زاویه تخلیه را باز نمی‌کنند و فشار داخل چشمی را در سطح تخریب عصب نگه می‌دارند.',
        rationaleEn:
          'Dangerous error. Analgesia alone leaves IOP dangerously elevated and destroys retinal ganglion axons.',
      },
      {
        id: 'urgent_head_mri_before_any_medications',
        isCorrect: false,
        labelFa:
          'ارجاع فوری به MRI مغز پیش از هرگونه داروی کاهنده فشار چشم',
        labelEn:
          'Send the patient for urgent brain MRI before initiating IOP-lowering medications',
        rationaleFa:
          'نادرست؛ علائم کلاسیک چشمی (قرنیه بخارآلود، مردمک ثابت ۶ میلی‌متری، IOP 62) تشخیص را قطعی کرده و تأخیر MRI بینایی را نابود می‌کند.',
        rationaleEn:
          'Critical delay. Classic ocular signs establish angle closure immediately; delaying drops for MRI causes preventable blindness.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتراسیون مانیتول اسموتیک وریدی و شدت سرکوب چندگانه زلالیه طی ۱۲ ساعت',
      modeLabelEn:
        'IV Osmotic Mannitol Dose & Multi-Agent Aqueous Suppression Titration (12h)',
      primaryMetricLabelFa: 'فشار داخل چشمی (IOP)',
      primaryMetricLabelEn: 'Intraocular Pressure (IOP)',
      primaryMetricShort: 'IOP',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 6,
      primaryAxisMax: 66,
      primaryAxisMid: 36,
      baselinePrimaryMetric: 62,
      secondaryMetricLabelFa: 'شاخص پرفیوژن عصب بینایی (OPI)',
      secondaryMetricLabelEn: 'Optic Perfusion Index (OPI)',
      secondaryMetricShort: 'OPI',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 15,
      secondaryAxisMax: 102,
      secondaryAxisMid: 58,
      baselineSecondaryMetric: 24,
      clinicalIndexLabelFa: 'گارد اسفنکتر / تعادل اسموتیک',
      clinicalIndexLabelEn: 'Sphincter / Osmotic Guard',
      primaryControl: {
        labelFa: 'دوز مانیتول وریدی ۲۰٪',
        labelEn: 'IV 20% Mannitol Osmotic Dose',
        unit: 'g/kg',
        min: 0,
        max: 2.5,
        step: 0.25,
        initial: 0.25,
        targetMin: 1.0,
        targetMax: 1.75,
        optimal: 1.25,
        decimals: 2,
      },
      secondaryControl: {
        labelFa: 'شدت سرکوب زلالیه + میوز مرحله‌ای',
        labelEn: 'Aqueous Suppression & Timed Miosis',
        unit: '%',
        min: 20,
        max: 100,
        step: 5,
        initial: 35,
        targetMin: 75,
        targetMax: 95,
        optimal: 85,
        decimals: 0,
      },
      targetPrimaryMin: 12,
      targetPrimaryMax: 20,
      targetSecondaryMin: 78,
      targetSecondaryMax: 96,
      targetGoalFa:
        'هدف: کاهش IOP به ۱۲ تا ۲۰ mmHg با دوز مانیتول ۱٫۰۰ تا ۱٫۷۵ g/kg + رساندن پرفیوژن عصب بینایی (OPI) به ۷۸ تا ۹۶٪ با سرکوب ۷۵ تا ۹۵٪',
      targetGoalEn:
        'Target: Reduce IOP to 12–20 mmHg via 1.00–1.75 g/kg IV mannitol + restore Optic Perfusion (OPI) to 78–96% at 75–95% aqueous blockade',
      lowPrimaryNoteFa:
        'هشدار: افت بیش از حد فشار چشم (<12 mmHg) با دوز بالای مانیتول — خطر هیپوتونی چشمی، ادم ریوی هیپراسمولار و اختلال کلیوی وجود دارد.',
      lowPrimaryNoteEn:
        'Hazard: IOP <12 mmHg with excessive mannitol—risk of ocular hypotony, hyperosmolar pulmonary edema, and osmotic nephrosis.',
      targetNoteFa:
        'محدوده بهینه: شکستن ایمن انسداد مردمکی، بازشدن شبکه ترابکولار و بازگشت کامل پرفیوژن عصب بینایی بدون سمیت اسموتیک.',
      targetNoteEn:
        'Optimal Window: Pupillary block broken safely, trabecular outflow restored, and optic nerve perfusion preserved without osmotic overload.',
      highPrimaryNoteFa:
        'خطر: فشار داخل چشمی بالای ۲۰ mmHg — سرکوب زلالیه یا دوز اسموتیک ناکافی است و ایسکمی عصب بینایی ادامه دارد.',
      highPrimaryNoteEn:
        'Critical: IOP >20 mmHg—inadequate osmotic/aqueous blockade perpetuates optic nerve ischemia.',
      lowSecondaryNoteFa:
        'خطر: پرفیوژن عصب بینایی زیر ۷۸٪ — فشار بالای چشم یا اضافه‌بار مانیتول خون‌رسانی دیسک اپتیک را مختل کرده است.',
      lowSecondaryNoteEn:
        'Critical: Optic Perfusion <78%—elevated IOP or hyperosmolar fluid shifts compromise optic disc blood flow.',
      highSecondaryNoteFa:
        'هشدار: فشار بالا یا تحریک بیش‌ازحد؛ هدف OPI بین ۷۸ تا ۹۶٪ است.',
      highSecondaryNoteEn: 'Caution: Maintain OPI within 78–96%.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر ادم ریوی/هیپراسمولار با مانیتول > 2.0 g/kg یا اسپاسم پارادوکسال پیلوکارپین در سرکوب > 95%!',
      extraHazardNoteEn:
        'Critical Hazard: Risk of mannitol hyperosmolar overload (>2.0 g/kg) or paradoxical lens-iris shift (>95% intensity)!',
    },
    reassessmentPromptFa:
      'پس از کاهش IOP به ۱۶ mmHg و شفاف‌شدن قرنیه، کدام اقدام قطعی برای جلوگیری از عود و محافظت از چشم مقابل الزامی است؟',
    reassessmentPromptEn:
      'Once IOP drops to 16 mmHg and the cornea clears, which definitive procedure is mandatory to prevent recurrence and protect the fellow eye?',
    reassessmentOptions: [
      {
        id: 'bilateral_laser_iridotomy_and_electrolyte_check',
        isCorrect: true,
        labelFa:
          'انجام ایریدوتومی محیطی با لیزر (LPI) روی چشم درگیر و نیز چشم مقابل (به‌دلیل زاویه باریک دوطرفه) + پایش الکترولیت‌ها و کراتینین پس از مانیتول',
        labelEn:
          'Perform laser peripheral iridotomy (LPI) on BOTH the affected eye and the contralateral fellow eye (bilateral narrow angles) + check electrolytes/renal panel post-mannitol',
        rationaleFa:
          'کاملاً درست است. زاویه باریک یک ساختار آناتومیک دوطرفه است و حدود ۵۰٪ بیماران بدون LPI پیشگیرانه در چشم مقابل دچار حمله مشابه می‌شوند.',
        rationaleEn:
          'Precisely correct. Narrow iridocorneal anatomy is bilateral; prophylactic fellow-eye LPI prevents contralateral angle-closure crisis.',
      },
      {
        id: 'stop_all_drops_discharge_without_iridotomy',
        isCorrect: false,
        labelFa:
          'قطع کامل قطره‌ها و ترخیص بدون ایریدوتومی لیزری به‌دلیل نرمال‌شدن موقت IOP',
        labelEn:
          'Discontinue all drops and discharge without laser iridotomy now that IOP normalized',
        rationaleFa:
          'نادرست؛ بدون ایجاد مسیر جایگزین LPI، انسداد مردمکی و حمله مجدد حتمی است.',
        rationaleEn:
          'Unsafe error. Without creating a bypass channel via LPI, pupillary block frequently recurs once medications wear off.',
      },
      {
        id: 'give_topical_atropine_to_prevent_rebound',
        isCorrect: false,
        labelFa:
          'تجویز آتروپین موضعی برای استراحت عنبیه پس از اتمام حمله',
        labelEn:
          'Prescribe topical atropine drops to rest the iris after attack resolution',
        rationaleFa:
          'نادرست؛ آتروپین پیش از LPI حمله زاویه بسته را فوراً بازمی‌گرداند.',
        rationaleEn:
          'Contraindicated error. Mydriasis before definitive LPI precipitates recurrent angle closure.',
      },
      {
        id: 'lpi_only_on_affected_eye_ignore_fellow',
        isCorrect: false,
        labelFa:
          'انجام LPI فقط روی چشم چپ و عدم معاینه گونیوسکوپی چشم راست',
        labelEn:
          'Perform LPI on the affected left eye only and skip gonioscopy of the right eye',
        rationaleFa:
          'نادرست؛ نادیده‌گرفتن چشم مقابل خطر حمله حاد متقابل را بسیار بالا می‌برد.',
        rationaleEn:
          'Incomplete care. Leaving an occludable fellow angle untreated exposes the patient to high-risk contralateral crisis.',
      },
    ],
    pearlFa:
      'مروارید بالینی گلوکوم حاد: «در IOP > 45 اسفنکتر عنبیه ایسکمیک است»—ابتدا با تیمولول، برمونیدین، استازولامید و مانیتول فشار را به زیر ۴۰ بیاورید، سپس پیلوکارپین بزنید و در پایان برای هر دو چشم ایریدوتومی لیزری (LPI) انجام دهید.',
    pearlEn:
      'Angle-Closure Pearl: At IOP >45 mmHg the iris sphincter is ischemic—lower IOP <40 mmHg first with aqueous suppressants and osmotic mannitol, add pilocarpine only after pressure falls, and perform bilateral laser peripheral iridotomy (LPI).',
  },

  retrobulbar_orbital_compartment: {
    id: 'retrobulbar_orbital_compartment',
    code: 'OE-02',
    index: 1,
    category: 'orbital_ocular',
    primarySystem: 'skeletal',
    targetAnatomyId: 'skull',
    targetScale: 'macro',
    titleFa:
      'هماتوم رتربولبار و سندرم کمپارتمان اربیت (Orbital Compartment Syndrome) — کانتوتومی لترال فوری و گارد ۹۰ دقیقه (IOP 54)',
    titleEn:
      'Retrobulbar Hemorrhage & Orbital Compartment Syndrome — Emergent Lateral Canthotomy (<90 min, IOP 54)',
    subtitleFa:
      'کانتوتومی و کانتولیز تحتانی فوری در بستر اورژانس پیش از CT اسکن + ریورس آنتی‌کوآگولانت و کنترل ملایم فشار خون',
    subtitleEn:
      'Immediate Bedside Lateral Canthotomy & Inferior Cantholysis Before CT + Anticoagulation Reversal & Controlled SBP',
    patientProfileFa:
      'مرد ۳۶ ساله · ترومای بلانت کاسه چشم همراه با مصرف آپیکسابان · پروپتوز سفت و شدید · درد مقاوم · RAPD مثبت · دید در حد شمارش انگشت · IOP 54 mmHg · BP 158/94',
    patientProfileEn:
      '36yo Male · Blunt Orbital Trauma on Apixaban · Tense Proptosis & Rock-Hard Globe · RAPD+ · Counting Fingers · IOP 54 mmHg · BP 158/94',
    clinicalSummaryFa:
      'بیمار ۳۶ ساله تحت درمان با آپیکسابان پس از ضربه بلانت به گونه و حدقه با اگزوفتالمی شدید، پلک‌های کشیده و سنگی، هماتوم زیرملتحمه، نقص مردمکی آوران (RAPD+)، کاهش دید به شمارش انگشت و IOP 54 mmHg مراجعه کرده است. کاسه چشم یک جعبه استخوانی بسته است که از جلو با سپتوم اوربیتال و تاندون کانتال محدود می‌شود؛ تجمع خون در پشت کره چشم فشار را از فشار شریان مرکزی شبکیه بالاتر می‌برد و ظرف ۹۰ تا ۱۲۰ دقیقه موجب کوری دائمی می‌شود.',
    clinicalSummaryEn:
      'A 36-year-old man taking apixaban presents after blunt orbital trauma with tense proptosis, a rock-hard globe, relative afferent pupillary defect (RAPD+), vision reduced to counting fingers, and IOP 54 mmHg. Because the bony orbit is bounded anteriorly by the rigid orbital septum and canthal tendons, retrobulbar bleeding creates orbital compartment syndrome that collapses retinal arterial perfusion—causing irreversible blindness within 90–120 minutes.',
    telemetryValues: [
      {
        id: 'iop_oe02',
        labelFa: 'فشار اربیت و چشم (IOP)',
        labelEn: 'Orbital / Intraocular Pressure',
        value: '54',
        unit: 'mmHg',
        reference: '10–21',
        status: 'critical',
      },
      {
        id: 'rapd_oe02',
        labelFa: 'نقص مردمکی آوران (RAPD)',
        labelEn: 'Relative Afferent Defect',
        value: 'Positive +',
        unit: '',
        reference: 'Absent',
        status: 'critical',
      },
      {
        id: 'salvage_oe02',
        labelFa: 'پتانسیل بقای شبکیه',
        labelEn: 'Retinal Viability Index',
        value: '32',
        unit: '%',
        reference: '76–96',
        status: 'critical',
      },
      {
        id: 'sbp_oe02',
        labelFa: 'فشار سیستولیک (SBP)',
        labelEn: 'Systolic Blood Pressure',
        value: '158',
        unit: 'mmHg',
        reference: '115–135',
        status: 'caution',
      },
      {
        id: 'va_oe02',
        labelFa: 'حدت بینایی',
        labelEn: 'Visual Acuity',
        value: 'CF @ 1ft',
        unit: '',
        reference: '20/20',
        status: 'critical',
      },
      {
        id: 'elapsed_oe02',
        labelFa: 'زمان سپری‌شده از تروما',
        labelEn: 'Time Since Trauma',
        value: '35',
        unit: 'min',
        reference: '< 90',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا در سندرم کمپارتمان اربیت با RAPD+ و IOP 54 mmHg، ارسال بیمار به CT اسکن پیش از آزادسازی مکانیکی فشار یک خطای کُشنده برای بینایی است؟',
    interpretationPromptEn:
      'In orbital compartment syndrome with RAPD+ and IOP 54 mmHg, why is sending the patient for CT before mechanical decompression a blinding error?',
    interpretationOptions: [
      {
        id: 'bony_box_90min_ischemia_clinical_diagnosis',
        isCorrect: true,
        labelFa:
          'سندرم کمپارتمان اربیت یک تشخیص بالینی است؛ تداوم فشار بالای ۴۰–۵۰ mmHg در جعبه بسته استخوانی ظرف ۹۰ دقیقه نکروز غیرقابل‌برگشت شبکیه و عصب بینایی می‌دهد و کانتوتومی-کانتولیز باید فوری در بستر انجام شود',
        labelEn:
          'Orbital compartment syndrome is a clinical diagnosis; sustained pressure >40–50 mmHg inside the closed bony orbit causes irreversible retinal/optic nerve infarction within 90 minutes, mandating immediate bedside decompression',
        rationaleFa:
          'کاملاً درست است. قانون طلایی چشم‌پزشکی اورژانس: «هیچ‌گاه برای CT اسکن چشم یا مشاوره تاخیری، کانتوتومی-کانتولیز را عقب نیندازید.»',
        rationaleEn:
          'Precisely correct. Golden rule of ocular trauma: never delay bedside lateral canthotomy/cantholysis for orbital CT imaging.',
      },
      {
        id: 'ct_must_confirm_globe_rupture_before_cut',
        isCorrect: false,
        labelFa:
          'CT اسکن اربیت قبل از هر برش پوستی برای اندازه‌گیری دقیق حجم هماتوم اجباری است',
        labelEn:
          'Orbital CT is mandatory prior to any bedside incision to measure hematoma volume',
        rationaleFa:
          'نادرست؛ در پروپتوز سفت با کاهش دید و RAPD+، تاخیر ۳۰ تا ۴۵ دقیقه‌ای رادیولوژی شانس بازگشت بینایی را از بین می‌برد.',
        rationaleEn:
          'Blinding delay. Waiting 30–45 minutes for CT scanning pushes retinal ischemia past the 90-minute salvage window.',
      },
      {
        id: 'pressure_patch_stops_retrobulbar_bleed',
        isCorrect: false,
        labelFa:
          'گذاشتن پانسمان فشاری روی پلک‌ها برای توقف خونریزی رتربولبار',
        labelEn:
          'Apply a tight compressive bandage over the eyelids to tamponade retrobulbar bleeding',
        rationaleFa:
          'نادرست و فاجعه‌بار؛ فشار خارجی روی کره چشم فشار داخل اربیت را باز هم بالاتر برده و شریان شبکیه را کامل می‌بندد.',
        rationaleEn:
          'Catastrophic error. External globe compression further elevates intraorbital pressure and crushes retinal blood supply.',
      },
      {
        id: 'mannitol_alone_replaces_canthotomy',
        isCorrect: false,
        labelFa:
          'تزریق مانیتول وریدی به‌تنهایی خون داخل اربیت را جذب کرده و نیاز به جراحی را برطرف می‌کند',
        labelEn:
          'IV mannitol alone resorbs retrobulbar blood and eliminates the need for surgical release',
        rationaleFa:
          'نادرست؛ هماتوم حاد حجم ثابت استخوانی را پر کرده و دارو فقط کمک‌کننده موقت است؛ برش لیگامان کانتال تحتانی تنها راه رهایی فوری است.',
        rationaleEn:
          'Inadequate error. Pharmacotherapy cannot decompress an acute retrobulbar hematoma; severing the inferior crus of the lateral canthal tendon is definitive.',
      },
    ],
    strategyPromptFa:
      'کدام اقدام ترکیبی فوری استاندارد طلایی برای آزادسازی کمپارتمان اربیت و حفظ خون‌رسانی شبکیه است؟',
    strategyPromptEn:
      'Which immediate combined intervention is the gold standard to decompress orbital compartment syndrome and preserve retinal perfusion?',
    strategyOptions: [
      {
        id: 'lateral_canthotomy_inferior_cantholysis_reverse_doac',
        isCorrect: true,
        labelFa:
          'برش فوری کانتوتومی لترال و قطع کامل شاخه تحتانی تاندون کانتال لترال (Inferior Cantholysis با حس شل‌شدن پلک تحتانی) + ریورس آپیکسابان (۴F-PCC / آندگزانت) + بالاآوردن سر تخت ۴۵° و کنترل ملایم SBP',
        labelEn:
          'Immediate bedside lateral canthotomy + complete inferior cantholysis (strum & cut inferior crus until lower lid swings freely) + apixaban reversal (4F-PCC/andexanet) + 45° HOB & controlled SBP',
        rationaleFa:
          'کاملاً درست است. قطع شاخه تحتانی تاندون کانتال اجازه می‌دهد کره چشم به جلو حرکت کرده و فشار اربیت به‌طور آنی بیش از ۲۰ تا ۳۰ mmHg سقوط کند.',
        rationaleEn:
          'Precisely correct. Complete inferior cantholysis releases the tethered lower lid, permitting forward globe decompression and immediate IOP drop.',
      },
      {
        id: 'needle_aspiration_behind_globe_blindly',
        isCorrect: false,
        labelFa:
          'واردکردن سوزن ۱۸G به‌طور کور به پشت کره چشم برای آسپیراسیون خون لخته‌شده',
        labelEn:
          'Insert an 18G needle blindly behind the globe to aspirate clotted retrobulbar blood',
        rationaleFa:
          'نادرست و بسیار خطرناک؛ آسپیراسیون کور خطر پارگی کره چشم، آسیب عصب بینایی و خونریزی بیشتر دارد.',
        rationaleEn:
          'Hazardous error. Blind retrobulbar needle insertion risks globe perforation, optic nerve laceration, and fresh arterial bleeding.',
      },
      {
        id: 'wait_for_ophthalmologist_in_or_next_morning',
        isCorrect: false,
        labelFa:
          'انتظار تا صبح فردا برای حضور جراح چشم‌پزشک در اتاق عمل',
        labelEn:
          'Defer decompression until the morning ophthalmic operating room schedule',
        rationaleFa:
          'نادرست؛ ایسکمی شبکیه بیش از ۲ ساعت منجر به کوری دائمی می‌شود.',
        rationaleEn:
          'Irreversible error. Delaying beyond 90–120 minutes produces permanent visual loss.',
      },
      {
        id: 'topical_steroids_and_ice_pack_only',
        isCorrect: false,
        labelFa:
          'کیسه یخ موضعی و قطره دگزامتازون بدون برش کانتال',
        labelEn:
          'Ice packs and topical dexamethasone drops without canthal release',
        rationaleFa:
          'نادرست؛ کمپرس یخ و قطره نمی‌توانند فشار ۵۴ mmHg هماتوم شریانی پشت چشم را کاهش دهند.',
        rationaleEn:
          'Ineffective error. Conservative cooling does not relieve arterial retrobulbar tamponade.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتراسیون زمان رهایی کانتولیز (Door-to-Cantholysis) و فشار خون هدف برای ممانعت از خونریزی مجدد',
      modeLabelEn:
        'Door-to-Cantholysis Decompression Time & Re-Bleed Control SBP Titration',
      primaryMetricLabelFa: 'فشار اربیت / داخل چشمی (IOP)',
      primaryMetricLabelEn: 'Orbital / Intraocular Pressure',
      primaryMetricShort: 'IOP',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 8,
      primaryAxisMax: 60,
      primaryAxisMid: 34,
      baselinePrimaryMetric: 54,
      secondaryMetricLabelFa: 'بقای گانگلیون شبکیه',
      secondaryMetricLabelEn: 'Retinal Ganglion Salvage',
      secondaryMetricShort: 'Salvage',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 20,
      secondaryAxisMax: 100,
      secondaryAxisMid: 60,
      baselineSecondaryMetric: 32,
      clinicalIndexLabelFa: 'گارد ۹۰ دقیقه / خونریزی مجدد',
      clinicalIndexLabelEn: '90-Min Window / Re-Bleed Guard',
      primaryControl: {
        labelFa: 'زمان تا کانتولیز موفق',
        labelEn: 'Door-to-Cantholysis Time',
        unit: 'min',
        min: 10,
        max: 180,
        step: 10,
        initial: 120,
        targetMin: 10,
        targetMax: 60,
        optimal: 30,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'فشار سیستولیک هدف (SBP)',
        labelEn: 'Target Systolic BP (SBP)',
        unit: 'mmHg',
        min: 80,
        max: 175,
        step: 5,
        initial: 160,
        targetMin: 115,
        targetMax: 135,
        optimal: 125,
        decimals: 0,
      },
      targetPrimaryMin: 14,
      targetPrimaryMax: 24,
      targetSecondaryMin: 76,
      targetSecondaryMax: 96,
      targetGoalFa:
        'هدف: کاهش IOP به ۱۴ تا ۲۴ mmHg با انجام کانتولیز در ۱۰ تا ۶۰ دقیقه + حفظ بقای شبکیه بین ۷۶ تا ۹۶٪ با SBP کنترل‌شده ۱۱۵ تا ۱۳۵ mmHg',
      targetGoalEn:
        'Target: Drop IOP to 14–24 mmHg via cantholysis within 10–60 min + achieve 76–96% retinal salvage at controlled SBP 115–135 mmHg',
      lowPrimaryNoteFa:
        'هشدار: IOP زیر ۱۴ mmHg همراه با فشار خون پایین (<105) می‌تواند نشانه پارگی پنهان کره چشم یا هیپوتونی باشد؛ ارزیابی کره را بررسی کنید.',
      lowPrimaryNoteEn:
        'Caution: IOP <14 mmHg with hypotension (<105) warrants ruling out occult globe rupture or hypotony.',
      targetNoteFa:
        'محدوده بهینه: کانتولیز سریع در پنجره طلایی، فشار اربیت آزادشده و تعادل همودینامیک بدون خونریزی مجدد رتربولبار.',
      targetNoteEn:
        'Optimal Window: Rapid inferior cantholysis inside the 90-minute salvage window with controlled SBP preventing orbital re-bleed.',
      highPrimaryNoteFa:
        'خطر: فشار اربیت بالای ۲۴ mmHg — تأخیر کانتولیز یا فشار خون بالای ۱۴۵ mmHg باعث تداوم خونریزی و فشار کمپارتمان شده است.',
      highPrimaryNoteEn:
        'Critical: IOP >24 mmHg—delayed cantholysis or hypertensive re-bleed (SBP >145) sustains compartment tamponade.',
      lowSecondaryNoteFa:
        'خطر: بقای شبکیه زیر ۷۶٪ — گذر از پنجره زمانی >۶۰–۹۰ دقیقه یا هیپوتانسیون (SBP < 105) پرفیوژن شبکیه را تخریب کرده است.',
      lowSecondaryNoteEn:
        'Critical: Retinal salvage <76%—prolonged ischemia (>60–90 min) or low SBP (<105) threatens permanent visual loss.',
      highSecondaryNoteFa:
        'نتیجه عالی شبکیه؛ مقادیر را در پنجره ۷۶–۹۶٪ تثبیت کنید.',
      highSecondaryNoteEn: 'High salvage rate; confirm target window.',
      extraHazardNoteFa:
        'هشدار بحرانی: تاخیر بالای ۷۰ دقیقه (ایسکمی دائمی)، SBP > 145 (خونریزی مجدد رتربولبار) یا SBP < 105 (افت پرفیوژن شبکیه)!',
      extraHazardNoteEn:
        'Critical Hazard: Time >70 min (permanent infarction), SBP >145 (retrobulbar re-bleed), or SBP <105 (retinal hypoperfusion)!',
    },
    reassessmentPromptFa:
      'اگر بلافاصله پس از کانتوتومی و کانتولیز تحتانی، IOP همچنان ۳۴ mmHg بماند و RAPD پابرجا باشد، گام بعدی چیست؟',
    reassessmentPromptEn:
      'If IOP remains 34 mmHg with persistent RAPD immediately after inferior cantholysis, what is the mandatory next step?',
    reassessmentOptions: [
      {
        id: 'superior_cantholysis_and_check_open_globe_protection',
        isCorrect: true,
        labelFa:
          'بررسی لمسی رشته‌های باقی‌مانده و انجام کانتولیز فوقانی (Superior Cantholysis)، عدم پانسمان فشاری چشم، استفاده از شیلد محافظ غیرفشاری و پایش حدت بینایی هر ۱۵ دقیقه',
        labelEn:
          'Sweep for residual tethering bands and perform superior cantholysis, apply a non-compressive protective eye shield (NO pressure patch), and recheck acuity/RAPD q15min',
        rationaleFa:
          'کاملاً درست است. اگر کانتولیز تحتانی کافی نباشد، آزادکردن شاخه فوقانی تاندون کانتال یا بررسی سپتوم اوربیتال فضای بیشتری ایجاد کرده و CT اربیت پس از پایداری بینایی انجام می‌شود.',
        rationaleEn:
          'Precisely correct. If inferior release leaves residual tension, cutting the superior crus decompresses the orbit further; keep the globe shielded without external pressure.',
      },
      {
        id: 'suture_lateral_canthus_closed_immediately',
        isCorrect: false,
        labelFa:
          'بخیه بستن فوری کانتوتومی برای جلوگیری از ظاهر ناخوشایند اسکار پلک',
        labelEn:
          'Suture the lateral canthotomy closed immediately to prevent cosmetic lid scarring',
        rationaleFa:
          'نادرست و فاجعه‌بار؛ بستن محل برش پیش از جذب هماتوم، کمپارتمان اربیت را فورا برمی‌گرداند.',
        rationaleEn:
          'Catastrophic error. Closing the release incision before hematoma resolution re-creates orbital compartment syndrome.',
      },
      {
        id: 'apply_tight_pressure_dressing_overnight',
        isCorrect: false,
        labelFa:
          'گذاشتن پانسمان فشاری سفت روی چشم در طول شب برای مهار خونریزی پوستی',
        labelEn:
          'Place a tight pressure bandage over the eye overnight to control skin oozing',
        rationaleFa:
          'نادرست؛ فشار مستقیم روی کره چشم خون‌رسانی شبکیه را دوباره قطع می‌کند.',
        rationaleEn:
          'Blinding error. External compression re-elevates intraorbital pressure.',
      },
      {
        id: 'skip_anticoagulant_reversal_wait_24h',
        isCorrect: false,
        labelFa:
          'عدم نیاز به ریورس آپیکسابان به‌دلیل نیمه‌عمر کوتاه دارو',
        labelEn:
          'Skip apixaban reversal and observe for 24 hours',
        rationaleFa:
          'نادرست؛ در خونریزی تهدیدکننده بینایی، ریورس فوری آنتی‌کوآگولانت برای پیشگیری از هماتوم راجعه حیاتی است.',
        rationaleEn:
          'Unsafe error. Sight-threatening hemorrhage on DOAC requires urgent reversal.',
      },
    ],
    pearlFa:
      'مروارید بالینی کمپارتمان اربیت: «سندرم کمپارتمان اربیت را با چشم و انگشت تشخیص دهید، نه با CT اسکن»—در پروپتوز سفت با RAPD+ فوراً کانتوتومی-کانتولیز تحتانی را ظرف <90 دقیقه انجام دهید و اگر IOP بالای ۲۵–۳۰ ماند، شاخه فوقانی را هم آزاد کنید.',
    pearlEn:
      'Orbital Compartment Pearl: Diagnose orbital compartment syndrome clinically—never delay bedside lateral canthotomy and inferior cantholysis for CT scanning; finish within 90 minutes and add superior cantholysis if IOP stays >25–30 mmHg.',
  },

  central_retinal_artery_occlusion: {
    id: 'central_retinal_artery_occlusion',
    code: 'OE-03',
    index: 2,
    category: 'retinal_vascular',
    primarySystem: 'circulatory',
    targetAnatomyId: 'carotid_jugular',
    targetScale: 'macro',
    titleFa:
      'انسداد شریان مرکزی شبکیه (CRAO) — معادل سکته چشمی، افت IOP و گارد پرفیوژن شبکیه (OPP 34)',
    titleEn:
      'Central Retinal Artery Occlusion (CRAO) — Ocular Stroke Protocol, IOP Drop & Retinal Perfusion Guard (OPP 34)',
    subtitleFa:
      'اقدام فوری معادل سکته مغزی (CT سر / کاندید tPA زیر ۴٫۵ ساعت) + کاهش فوری IOP و حفظ MAP مجاز + غربالگری آرتریت تمپورال (GCA)',
    subtitleEn:
      'Ocular Stroke Activation (<4.5h CT / IV Alteplase Eval) + Rapid IOP Reduction & Permissive MAP + STAT ESR/CRP to Exclude GCA',
    patientProfileFa:
      'مرد ۷۱ ساله · کاهش ناگهانی و بدون درد بینایی چشم راست (۷۵ دقیقه قبل) · لکه قرمز گیلاسی ماکولا (Cherry-Red Spot) · RAPD+ · BP 102/62 (MAP 75) · IOP 22 mmHg',
    patientProfileEn:
      '71yo Male · Sudden Painless Monocular Vision Loss (75 min ago) · Cherry-Red Macular Spot & Boxcarring · RAPD+ · BP 102/62 (MAP 75) · IOP 22 mmHg',
    clinicalSummaryFa:
      'مرد ۷۱ ساله با سابقه آترواسکلروز کاروتید، ۷۵ دقیقه پیش دچار کوری ناگهانی و بدون درد چشم راست (در حد درک نور) شده است. در فوندوسکوپی شبکیه رنگ‌پریده، لکه قرمز گیلاسی ماکولا و قطعه‌قطعه‌شدن جریان خون در شریانچه‌ها (Boxcarring) دیده می‌شود. فشار خون بیمار اندکی پایین است (MAP 75 و OPP حدود ۳۴ mmHg). شبکیه داخلی بافت مغزی است؛ کاهش سریع IOP در کنار حفظ فشار متوسط شریانی مجاز (افزایش شیب پرفیوژن OPP = MAP − IOP) همراه با بررسی فوری سکته حاد (CT سر و احتمال ترومبولیز) و رد آرتریت تمپورال (GCA) سرنوشت بینایی را تعیین می‌کند.',
    clinicalSummaryEn:
      'A 71-year-old man with carotid atherosclerosis presents 75 minutes after sudden painless right-eye vision loss (light perception). Fundoscopy demonstrates a pale ischemic retina, cherry-red foveal spot, and arteriolar boxcarring; systemic BP is borderline low (MAP 75, estimated OPP 34 mmHg). Because the retina is neural tissue, CRAO is an ocular stroke equivalent: lowering IOP while maintaining permissive systemic MAP boosts trans-retinal perfusion pressure alongside urgent head CT for thrombolysis eligibility and STAT ESR/CRP to exclude Giant Cell Arteritis.',
    telemetryValues: [
      {
        id: 'opp_oe03',
        labelFa: 'فشار پرفیوژن چشمی (OPP)',
        labelEn: 'Ocular Perfusion Pressure',
        value: '34',
        unit: 'mmHg',
        reference: '56–72',
        status: 'critical',
      },
      {
        id: 'map_oe03',
        labelFa: 'فشار متوسط شریانی (MAP)',
        labelEn: 'Mean Arterial Pressure',
        value: '75',
        unit: 'mmHg',
        reference: '90–106',
        status: 'caution',
      },
      {
        id: 'iop_oe03',
        labelFa: 'فشار داخل چشمی (IOP)',
        labelEn: 'Intraocular Pressure',
        value: '22',
        unit: 'mmHg',
        reference: '8–12 (Target)',
        status: 'caution',
      },
      {
        id: 'viability_oe03',
        labelFa: 'بقا و جریان شبکیه داخلی',
        labelEn: 'Inner Retinal Viability',
        value: '36',
        unit: '%',
        reference: '74–94',
        status: 'critical',
      },
      {
        id: 'onset_oe03',
        labelFa: 'زمان از شروع علائم',
        labelEn: 'Symptom Onset Window',
        value: '75',
        unit: 'min',
        reference: '< 270 (4.5h)',
        status: 'caution',
      },
      {
        id: 'esr_oe03',
        labelFa: 'وضعیت غربالگری GCA',
        labelEn: 'GCA Rule-Out Status',
        value: 'Pending ESR/CRP',
        unit: '',
        reference: 'STAT Ordered',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'در CRAO حاد با MAP 75 و IOP 22 mmHg، چرا کاهش شدید فشار خون سیستمیک با داروهای ضدفشار یا نادیده‌گرفتن آرتریت تمپورال (GCA) فاجعه‌بار است؟',
    interpretationPromptEn:
      'In acute CRAO with MAP 75 and IOP 22 mmHg, why are aggressive antihypertensives or skipping Giant Cell Arteritis (GCA) screening catastrophic?',
    interpretationOptions: [
      {
        id: 'opp_gradient_depends_on_map_minus_iop_and_gca_fellow_eye',
        isCorrect: true,
        labelFa:
          'فشار پرفیوژن شبکیه مستقیماً تابع گرادیان (MAP − IOP) است؛ افت فشار سیستمیک خون‌رسانی شبکیه را متوقف می‌کند و اگر علت GCA آرتریتیک باشد، بدون کورتون فوری چشم دوم نیز ظرف چند روز کور می‌شود',
        labelEn:
          'Retinal perfusion depends directly on the (MAP − IOP) gradient so lowering BP worsens macular ischemia, while missed arteritic CRAO (GCA) risks bilateral blindness without immediate high-dose steroids',
        rationaleFa:
          'کاملاً درست است. CRAO هم مانند سکته مغزی نیازمند هیپرتانسیون مجاز، افت هم‌زمان IOP و رد فوری GCA در بیماران بالای ۵۰ سال است.',
        rationaleEn:
          'Precisely correct. Like cerebral ischemic stroke, CRAO mandates permissive perfusion pressure, IOP decompression, and immediate GCA exclusion.',
      },
      {
        id: 'lowering_sbp_below_100_clears_embolus',
        isCorrect: false,
        labelFa:
          'تزریق نیتروگلیسیرین وریدی برای رساندن SBP زیر ۱۰۰ mmHg به‌منظور جلوگیری از وازواسپاسم شبکیه',
        labelEn:
          'Infuse IV nitroglycerin to lower SBP <100 mmHg and relieve retinal vasospasm',
        rationaleFa:
          'نادرست و فاجعه‌بار؛ افت فشار خون شریانی، فشار پرفیوژن چشمی (OPP) را سقوط داده و مرگ نورون‌های شبکیه را تسریع می‌کند.',
        rationaleEn:
          'Blinding error. Systemic hypotension collapses retinal perfusion pressure across the obstructed arterial bed.',
      },
      {
        id: 'cherry_red_spot_means_venous_thrombosis_only',
        isCorrect: false,
        labelFa:
          'وجود لکه قرمز گیلاسی نشانه انسداد ورید مرکزی شبکیه (CRVO) است و نیاز به اورژانس ندارد',
        labelEn:
          'A cherry-red spot indicates central retinal vein occlusion (CRVO) and requires routine outpatient care',
        rationaleFa:
          'نادرست؛ CRVO نمای «خون و رعدوبرق» (Blood and thunder) دارد، در حالی که شبکیه رنگ‌پریده با لکه قرمز گیلاسی نشانه کلاسیک CRAO شریانی است.',
        rationaleEn:
          'Diagnostic error. Pale retina with a cherry-red macula is pathognomonic for arterial CRAO, not hemorrhagic CRVO.',
      },
      {
        id: 'high_flow_o2_alone_without_stroke_workup',
        isCorrect: false,
        labelFa:
          'استنشاق تنفسی داخل کیسه کاغذی برای افزایش CO₂ به‌تنهایی درمان قطعی و کافی است',
        labelEn:
          'Rebreathing into a paper bag to raise CO₂ is sufficient definitive monotherapy',
        rationaleFa:
          'نادرست؛ شواهد کارایی کربوژن یا کیسه کاغذی ضعیف است و جایگزین کد سکته چشمی و بررسی کاروتید/GCA نمی‌شود.',
        rationaleEn:
          'Inadequate error. Paper-bag rebreathing is unvalidated and delays stroke-protocol thrombolysis/vascular evaluation.',
      },
    ],
    strategyPromptFa:
      'کدام بسته مداخله‌ای هم‌زمان در ۷۵ دقیقه نخست CRAO بیشترین شانس نجات شبکیه و پیشگیری از سکته مغزی/چشم دوم را فراهم می‌کند؟',
    strategyPromptEn:
      'Which immediate concurrent bundle at 75 minutes maximizes retinal salvage and prevents subsequent stroke or fellow-eye loss?',
    strategyOptions: [
      {
        id: 'stroke_code_ct_tpa_eval_iop_drop_permissive_map_gca_labs',
        isCorrect: true,
        labelFa:
          'فعال‌سازی کد سکته (CT سر غیرکنتراست و بررسی IV آلتپلاز زیر ۴٫۵ ساعت) + کاهش فوری IOP (استازولامید/تیمولول/ماساژ متناوب چشم) + وضعیت خوابیده و MAP مجاز (۹۰–۱۰۶) + ESR/CRP فوری جهت رد GCA',
        labelEn:
          'Activate Ocular Stroke Code (non-contrast head CT & IV alteplase <4.5h evaluation) + rapid IOP lowering (acetazolamide/timolol/intermittent ocular massage) + supine permissive MAP (90–106) + STAT ESR/CRP',
        rationaleFa:
          'کاملاً درست است. ترکیب افزایش شیب فشار پرفیوژن (بالابردن MAP و پایین‌آوردن IOP)، بررسی ترومبولیز و غربالگری GCA استاندارد روز جهان در مدیریت CRAO است.',
        rationaleEn:
          'Precisely correct. Optimizing the trans-retinal perfusion gradient while evaluating for acute thrombolysis and GCA is the modern standard of care.',
      },
      {
        id: 'aspirin_and_outpatient_carotid_doppler_next_week',
        isCorrect: false,
        labelFa:
          'تجویز آسپرین خوراکی و سونوگرافی داپلر کاروتید به‌صورت سرپایی هفته آینده',
        labelEn:
          'Prescribe aspirin and schedule an outpatient carotid duplex next week',
        rationaleFa:
          'نادرست؛ بیمار در بازه ۴٫۵ ساعته ترومبولیز قرار دارد و خطر سکته مغزی هم‌زمان در ۴۸ ساعت اول بسیار بالاست.',
        rationaleEn:
          'Dangerous delay. Patients within 4.5 hours may qualify for thrombolysis and carry high early risk of concurrent cerebral stroke.',
      },
      {
        id: 'immediate_iv_heparin_bolus_before_head_ct',
        isCorrect: false,
        labelFa:
          'تزریق فوری بولوس هپارین وریدی و آلتپلاز بدون انجام CT سر',
        labelEn:
          'Administer IV heparin bolus and alteplase prior to head CT imaging',
        rationaleFa:
          'نادرست و مرگبار؛ خونریزی داخل مغزی پیش از ترومبولیز باید با CT سر رد شود.',
        rationaleEn:
          'Fatal error. Intracranial hemorrhage must be excluded by head CT before systemic thrombolysis.',
      },
      {
        id: 'vigorous_continuous_eyeball_pressure_15min',
        isCorrect: false,
        labelFa:
          'فشار مداوم و بسیار شدید روی کره چشم به مدت ۱۵ دقیقه بدون رهاسازی',
        labelEn:
          'Apply heavy continuous uninterrupted pressure on the eyeball for 15 minutes',
        rationaleFa:
          'نادرست؛ فشار مداوم جریان خون شبکیه را کامل قطع کرده و رفلاکس وازوواگال شدید (Oculocardiac Reflex) ایجاد می‌کند؛ ماساژ باید متناوب باشد.',
        rationaleEn:
          'Harmful error. Uninterrupted globe compression occludes arterial flow and provokes severe oculocardiac bradycardia.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتراسیون شدت کاهش IOP (دکمپرسیون چشمی) و فشار متوسط شریانی مجاز (MAP)',
      modeLabelEn:
        'IOP Decompression Intensity & Permissive Systemic MAP Titration',
      primaryMetricLabelFa: 'فشار پرفیوژن چشمی (OPP)',
      primaryMetricLabelEn: 'Ocular Perfusion Pressure (OPP)',
      primaryMetricShort: 'OPP',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 25,
      primaryAxisMax: 85,
      primaryAxisMid: 55,
      baselinePrimaryMetric: 34,
      secondaryMetricLabelFa: 'بقا و پرفیوژن شبکیه داخلی',
      secondaryMetricLabelEn: 'Inner Retinal Viability',
      secondaryMetricShort: 'Viability',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 20,
      secondaryAxisMax: 100,
      secondaryAxisMid: 60,
      baselineSecondaryMetric: 36,
      clinicalIndexLabelFa: 'گارد گرادیان OPP / خونریزی',
      clinicalIndexLabelEn: 'OPP Gradient / Hemorrhage Guard',
      primaryControl: {
        labelFa: 'شدت کاهش IOP و ماساژ متناوب',
        labelEn: 'IOP-Lowering & Massage Intensity',
        unit: '%',
        min: 10,
        max: 100,
        step: 5,
        initial: 25,
        targetMin: 70,
        targetMax: 90,
        optimal: 80,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'فشار متوسط شریانی مجاز (MAP)',
        labelEn: 'Permissive Systemic MAP',
        unit: 'mmHg',
        min: 65,
        max: 130,
        step: 3,
        initial: 74,
        targetMin: 90,
        targetMax: 106,
        optimal: 98,
        decimals: 0,
      },
      targetPrimaryMin: 56,
      targetPrimaryMax: 72,
      targetSecondaryMin: 74,
      targetSecondaryMax: 94,
      targetGoalFa:
        'هدف: رساندن فشار پرفیوژن چشمی (OPP) به ۵۶ تا ۷۲ mmHg و بقای شبکیه به ۷۴ تا ۹۴٪ با افت IOP ۷۰ تا ۹۰٪ + MAP مجاز ۹۰ تا ۱۰۶ mmHg',
      targetGoalEn:
        'Target: Raise Ocular Perfusion Pressure (OPP) to 56–72 mmHg & Retinal Viability to 74–94% via 70–90% IOP drop + permissive MAP 90–106 mmHg',
      lowPrimaryNoteFa:
        'خطر: فشار پرفیوژن چشمی زیر ۵۶ mmHg — MAP پایین (<90) یا افت ناکافی IOP (<70%) شبکیه را در ایسکمی نگه می‌دارد.',
      lowPrimaryNoteEn:
        'Critical: OPP <56 mmHg—low MAP (<90) or insufficient IOP lowering (<70%) leaves the inner retina ischemic.',
      targetNoteFa:
        'محدوده بهینه: گرادیان بهینه پرفیوژن شبکیه، جریان جانبی بازشده و آمادگی کامل برای پروتکل سکته چشمی بدون ریسک خونریزی.',
      targetNoteEn:
        'Optimal Window: Strong trans-retinal perfusion gradient, collateral flow preservation, and safe stroke-code readiness.',
      highPrimaryNoteFa:
        'هشدار: OPP بالای ۷۲ mmHg ناشی از هیپرتانسیون شدید (MAP > 115) — خطر استحاله هموراژیک مغزی و محرومیت از tPA!',
      highPrimaryNoteEn:
        'Hazard: OPP >72 mmHg from severe hypertension (MAP >115)—risk of intracranial hemorrhage and tPA exclusion!',
      lowSecondaryNoteFa:
        'خطر: بقای شبکیه زیر ۷۴٪ — فشار خون پایین، تخلیه ناکافی IOP یا آسیب فشاری ماساژ (>95%) پرفیوژن را مختل کرده است.',
      lowSecondaryNoteEn:
        'Critical: Retinal viability <74%—insufficient gradient or excessive globe compression (>95%) impairs recovery.',
      highSecondaryNoteFa:
        'شاخص بالا؛ محدوده ایمن ۷۴–۹۴٪ را حفظ کنید.',
      highSecondaryNoteEn: 'Viability high; keep within 74–94% safe window.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر استحاله هموراژیک (MAP > 115)، ایسکمی افت فشار (MAP < 85) یا رفلاکس اوکولوکاردیاک/تروما (فشار > 95%)!',
      extraHazardNoteEn:
        'Critical Hazard: Risk of hemorrhagic stroke (MAP >115), ischemic collapse (MAP <85), or oculocardiac reflex (>95% compression)!',
    },
    reassessmentPromptFa:
      'اگر سطح ESR و CRP بیمار به‌شدت بالا باشد و بیمار درد شقیقه و کلودیکیشن فک را ذکر کند، کدام اقدام اورژانسی الزامی است؟',
    reassessmentPromptEn:
      'If STAT ESR and CRP return markedly elevated with temporal tenderness and jaw claudication, what emergent intervention is mandatory?',
    reassessmentOptions: [
      {
        id: 'immediate_iv_methylprednisolone_for_gca_save_fellow_eye',
        isCorrect: true,
        labelFa:
          'تجویز فوری متیل‌پردنیزولون وریدی با دوز بالا (۱۰۰۰ mg/day برای ۳ روز) جهت آرتریت سلول ژانت (GCA) پیش از بیوپسی شریان تمپورال برای نجات چشم مقابل + پیگیری هم‌زمان کاروتید و قلب',
        labelEn:
          'Initiate immediate high-dose IV methylprednisolone (1000 mg/day ×3d) for suspected Giant Cell Arteritis BEFORE temporal artery biopsy to save the fellow eye + complete carotid/cardiac workup',
        rationaleFa:
          'کاملاً درست است. در GCA هرگز منتظر نتیجه بیوپسی شریان تمپورال نمی‌مانند؛ کورتون فوری از کوری چشم دوم جلوگیری می‌کند.',
        rationaleEn:
          'Precisely correct. Never delay high-dose corticosteroids for temporal artery biopsy in suspected arteritic CRAO—protecting the fellow eye is urgent.',
      },
      {
        id: 'wait_10_days_for_temporal_biopsy_before_steroids',
        isCorrect: false,
        labelFa:
          'به‌تعویق‌انداختن کورتون به مدت ۱۰ روز تا آماده شدن جواب پاتولوژی بیوپسی شریان تمپورال',
        labelEn:
          'Withhold corticosteroids for 10 days until temporal artery biopsy pathology returns',
        rationaleFa:
          'نادرست و فاجعه‌بار؛ کورتون تا ۲ هفته نتیجه بیوپسی را مخدوش نمی‌کند ولی تاخیر به کوری دوطرفه می‌انجامد.',
        rationaleEn:
          'Blinding error. Corticosteroids do not obscure temporal artery biopsy histology within the first 1–2 weeks, whereas delay causes bilateral blindness.',
      },
      {
        id: 'stop_antiplatelets_discharge_if_vision_unchanged',
        isCorrect: false,
        labelFa:
          'قطع داروهای ضدپلاکت و عدم انجام تصویربرداری مغز یا کاروتید پس از پایداری اولیه',
        labelEn:
          'Stop antiplatelets and omit brain MRI/carotid imaging after initial evaluation',
        rationaleFa:
          'نادرست؛ CRAO یک معادل سکته ایسکمیک با ریسک بالای سکته مغزی راجعه است.',
        rationaleEn:
          'Unsafe error. Non-arteritic CRAO requires full secondary ischemic stroke prevention and vascular imaging.',
      },
      {
        id: 'give_oral_ibuprofen_only_for_jaw_pain',
        isCorrect: false,
        labelFa:
          'تجویز ایبوپروفن خوراکی برای درد فک و شقیقه بدون درمان سیستمیک',
        labelEn:
          'Prescribe oral ibuprofen alone for jaw and temple pain',
        rationaleFa:
          'نادرست؛ NSAIDها هیچ تاثیری بر واسکولیت سلول ژانت ندارند.',
        rationaleEn:
          'Ineffective error. NSAIDs fail to suppress giant cell arteritis.',
      },
    ],
    pearlFa:
      'مروارید بالینی CRAO: «شبکیه بافت مغزی است»—CRAO را مثل کد سکته حاد مدیریت کنید (CT سر و بررسی tPA زیر ۴٫۵ ساعت)، شیب (MAP − IOP) را بالا نگه دارید و در بیماران مسن با ESR/CRP فوری آرتریت تمپورال (GCA) را رد یا فوراً با متیل‌پردنیزولون درمان کنید.',
    pearlEn:
      'CRAO Ocular Stroke Pearl: Retina is brain—activate stroke protocols (<4.5h thrombolysis evaluation), preserve the (MAP − IOP) perfusion gradient, and always rule out Giant Cell Arteritis with STAT ESR/CRP (start high-dose IV steroids immediately if suspected).',
  },

  ludwigs_angina_deep_neck: {
    id: 'ludwigs_angina_deep_neck',
    code: 'OE-04',
    index: 3,
    category: 'deep_neck_airway',
    primarySystem: 'respiratory',
    targetAnatomyId: 'trachea',
    targetScale: 'macro',
    titleFa:
      'آنژین لودویگ و آبسه فضای عمقی گردن (Ludwig’s Angina) — راه هوایی بیدار (Awake Fiberoptic) و گارد CICO (SpO₂ 86%)',
    titleEn:
      'Ludwig’s Angina & Deep Neck Airway Crisis — Awake Fiberoptic / Surgical Airway & CICO Guard (SpO₂ 86%)',
    subtitleFa:
      'حفظ وضعیت نشسته + لوله‌گذاری بیدار فیبراپتیک بینی با آماده‌باش تراکئوستومی (ممنوعیت RSI فلج‌کننده!) + آنتی‌بیوتیک و دگزامتازون',
    subtitleEn:
      'Upright Positioning + Awake Fiberoptic Nasal Intubation with Surgical Airway Standby (NO Paralytic RSI!) + IV Antibiotics & Dexamethasone',
    patientProfileFa:
      'مرد ۴۴ ساله · عفونت دندان آسیاب پایین · تب ۳۹٫۲°C · تورم سفت و چوبی دوطرفه زیرچانه · زبان بالارفته و بیرون‌زده · آبریزش دهان و استریدور دمی · SpO₂ 86%',
    patientProfileEn:
      '44yo Male · Mandibular Molar Infection · Temp 39.2°C · Bilateral Woody Submandibular Induration · Elevated Tongue · Drooling & Inspiratory Stridor · SpO₂ 86%',
    clinicalSummaryFa:
      'مرد ۴۴ ساله سه روز پس از عفونت دندان آسیاب فک پایین با تب بالا، خشونت صدا، آبریزش دهان، تورم سفت و دردناک دوطرفه زیر چانه و بالاآمدن شدید زبان به سمت کام مراجعه کرده است. استریدور دمی و افت اکسیژن (SpO₂ 86%) نشانه تنگی بحرانی راه هوایی فوقانی است. در آنژین لودویگ، ادم فضای ساب‌لینگوال و ساب‌مندیبولار زبان را به عقب رانده است و بیمار تنها به کمک تون عضلات بیدار نفس می‌کشد؛ تزریق شل‌کننده عضلانی برای لوله‌گذاری معمولی (RSI) یا خواباندن بیمار باعث انسداد کامل راه هوایی و وضعیت مرگبار CICO (نه لوله‌گذاری ممکن، نه تهویه با آمبوبگ) می‌شود.',
    clinicalSummaryEn:
      'A 44-year-old man presents 3 days after a mandibular molar infection with fever 39.2°C, drooling, bilateral woody submandibular induration, superiorly displaced tongue, inspiratory stridor, and SpO₂ 86%. Submandibular and sublingual edema pushes the tongue posteriorly against the pharynx; only awake pharyngeal muscle tone keeps the airway open. Administering paralytic RSI or laying the patient supine collapses the supraglottic lumen into a catastrophic cannot-intubate, cannot-oxygenate (CICO) arrest.',
    telemetryValues: [
      {
        id: 'patency_oe04',
        labelFa: 'بازبودن راه هوایی فوقانی',
        labelEn: 'Supraglottic Airway Patency',
        value: '28',
        unit: '%',
        reference: '80–96',
        status: 'critical',
      },
      {
        id: 'spo2_oe04',
        labelFa: 'اشباع اکسیژن شریانی (SpO₂)',
        labelEn: 'Arterial SpO₂',
        value: '86',
        unit: '%',
        reference: '93–99',
        status: 'critical',
      },
      {
        id: 'stridor_oe04',
        labelFa: 'تظاهر تنفسی بالینی',
        labelEn: 'Airway Signs',
        value: 'Stridor / Drool',
        unit: '',
        reference: 'Clear / Silent',
        status: 'critical',
      },
      {
        id: 'temp_oe04',
        labelFa: 'دمای بدن',
        labelEn: 'Core Temperature',
        value: '39.2',
        unit: '°C',
        reference: '36.5–37.5',
        status: 'caution',
      },
      {
        id: 'wbc_oe04',
        labelFa: 'شمارش گلبول سفید (WBC)',
        labelEn: 'WBC Count',
        value: '24.6',
        unit: 'k/µL',
        reference: '4.5–11.0',
        status: 'critical',
      },
      {
        id: 'hr_oe04',
        labelFa: 'ضربان قلب (HR)',
        labelEn: 'Heart Rate',
        value: '128',
        unit: 'bpm',
        reference: '60–100',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'چرا انجام لوله‌گذاری سریع با داروی فلج‌کننده عضلانی (RSI) یا درازکردن بیمار در آنژین لودویگ با استریدور فوق‌العاده خطرناک است؟',
    interpretationPromptEn:
      'Why is paralytic rapid-sequence intubation (RSI) or supine positioning extremely dangerous in Ludwig’s angina with stridor?',
    interpretationOptions: [
      {
        id: 'paralytic_abolishes_awake_tone_causes_cico_collapse',
        isCorrect: true,
        labelFa:
          'فلج عضلانی تون محافظ عضلات حلق و زبان را از بین می‌برد و توده ادماتوز زیرچانه دهان را برای لارنگوسکوپی قفل کرده و هم‌زمان راه تهویه با ماسک را هم می‌بندد (فاجعه CICO)',
        labelEn:
          'Paralytics abolish awake pharyngeal tone while woody submandibular induration blocks oral laryngoscopy and bag-mask ventilation—precipitating an immediate CICO airway arrest',
        rationaleFa:
          'کاملاً درست است. در توده چوبی کف دهان، لارنگوسکوپ مستقیم جا نمی‌گیرد و فلج‌کننده تنفس خودبه‌خودی بیمار را از بین می‌برد.',
        rationaleEn:
          'Precisely correct. Floor-of-mouth induration prevents tongue displacement for direct laryngoscopy while paralysis destroys spontaneous ventilation.',
      },
      {
        id: 'ludwigs_is_viral_and_resolves_with_steam',
        isCorrect: false,
        labelFa:
          'آنژین لودویگ یک التهاب ویروسی خفیف لوزه است که با بخور گرم بهبود می‌یابد',
        labelEn:
          'Ludwig’s angina is a mild viral tonsillitis that resolves with warm humidified steam',
        rationaleFa:
          'نادرست و مرگبار؛ آنژین لودویگ یک سلولیت باکتریایی مهاجم کف دهان با خطر خفگی سریع و مدیاستینیت است.',
        rationaleEn:
          'Lethal error. Ludwig’s angina is a rapidly progressive polymicrobial deep-space cellulitis causing asphyxiation and mediastinitis.',
      },
      {
        id: 'oral_airway_guedel_opens_submandibular_space',
        isCorrect: false,
        labelFa:
          'قراردادن ایروی دهانی (Guedel) در بیمار بیدار تورم زیرچانه را فوراً برطرف می‌کند',
        labelEn:
          'Forcing an oral Guedel airway into an awake patient resolves submandibular swelling',
        rationaleFa:
          'نادرست؛ تحریک مکانیکی حلق با ایروی دهانی باعث لارنگواسپاسم، خونریزی و انسداد ناگهانی می‌شود.',
        rationaleEn:
          'Dangerous error. Gagging and mucosal trauma trigger acute laryngospasm and total airway closure.',
      },
      {
        id: 'ct_neck_supine_first_before_airway',
        isCorrect: false,
        labelFa:
          'خواباندن بیمار به پشت در تونل CT اسکن گردن پیش از تثبیت راه هوایی',
        labelEn:
          'Lay the stridorous patient flat in the CT scanner before securing the airway',
        rationaleFa:
          'نادرست و مرگبار؛ درازکشیدن زبان متورم را با جاذبه روی راه هوایی می‌اندازد و در بخش رادیولوژی ایست تنفسی می‌دهد.',
        rationaleEn:
          'Fatal error. Supine positioning drops the edematous tongue posteriorly, causing respiratory arrest inside the CT suite.',
      },
    ],
    strategyPromptFa:
      'کدام استراتژی تیمی استاندارد طلایی برای ایمن‌سازی راه هوایی و کنترل عفونت در آنژین لودویگ حاد است؟',
    strategyPromptEn:
      'Which coordinated airway and antimicrobial strategy is the gold standard for acute Ludwig’s angina with stridor?',
    strategyOptions: [
      {
        id: 'awake_fiberoptic_surgical_standby_abx_dexamethasone',
        isCorrect: true,
        labelFa:
          'حفظ وضعیت نشسته + آماده‌باش هم‌زمان جراح ENT برای تراکئوستومی بیدار (Double-Setup) + لوله‌گذاری بیدار فیبراپتیک بینی (یا تراکئوستومی بیدار) + آنتی‌بیوتیک وسیع‌الطیف (آمپی‌سیلین-سولباکتام یا سفتریاکسون+مترونیدازول+وانکومایسین) و دگزامتازون ۱۰ mg IV',
        labelEn:
          'Maintain upright posture + double-setup with ENT surgical tracheostomy standby + awake fiberoptic nasotracheal intubation (or awake tracheostomy) + broad-spectrum IV antibiotics (ampicillin-sulbactam ± vancomycin) & IV dexamethasone 10 mg',
        rationaleFa:
          'کاملاً درست است. حفظ تنفس خودبه‌خودی در لوله‌گذاری بیدار فیبراپتیک همراه با آماده‌باش برش جراحی گردن ایمن‌ترین راه برای عبور از انسداد سوپراگلوتیک است.',
        rationaleEn:
          'Precisely correct. Preserving spontaneous ventilation via awake fiberoptic intubation—with surgical airway prepped on the neck—avoids catastrophic CICO collapse.',
      },
      {
        id: 'succinylcholine_rsi_direct_laryngoscopy',
        isCorrect: false,
        labelFa:
          'تزریق سوکسینیل‌کولین و اتومیدات (RSI) و لارنگوسکوپی مستقیم دهانی در بخش اورژانس',
        labelEn:
          'Administer etomidate + succinylcholine RSI for direct oral laryngoscopy',
        rationaleFa:
          'نادرست و مرگبار؛ در خشکی چوبی زیرفکی دهان باز نمی‌شود و فلج تنفسی به مرگ هیپوکسیک می‌انجامد.',
        rationaleEn:
          'Fatal error. Trismus and woody floor-of-mouth induration prevent direct laryngoscopy once neuromuscular tone is abolished.',
      },
      {
        id: 'blind_nasal_intubation_after_propofol_bolus',
        isCorrect: false,
        labelFa:
          'تزریق بولوس پروپوفول ۲۰۰ میلی‌گرم و لوله‌گذاری کور از راه بینی بدون فیبراپتیک',
        labelEn:
          'Give 200 mg IV propofol and attempt blind nasal intubation without fiberoptic guidance',
        rationaleFa:
          'نادرست؛ پروپوفول تنفس خودبه‌خودی را سرکوب کرده و لوله‌گذاری کور خونریزی و ادم را تشدید می‌کند.',
        rationaleEn:
          'Hazardous error. Deep sedation causes apnea while blind instrumentation traumatizes friable infected mucosa.',
      },
      {
        id: 'oral_penicillin_observation_overnight',
        isCorrect: false,
        labelFa:
          'پنی‌سیلین خوراکی و انتظار ۲۴ ساعته در بخش عادی تا کاهش تورم',
        labelEn:
          'Give oral penicillin and observe overnight on a general ward',
        rationaleFa:
          'نادرست؛ بیمار استریدور و SpO₂ 86% دارد و هر لحظه ممکن است دچار خفگی کامل شود.',
        rationaleEn:
          'Lethal error. Inspiratory stridor and desaturation demand immediate airway intervention.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتراسیون ایمن‌سازی راه هوایی بیدار (Awake Airway Control) و حمایت اکسیژناسیون (FiO₂)',
      modeLabelEn:
        'Awake Airway Securing & Edema Control vs Pre-Oxygenation FiO₂ Titration',
      primaryMetricLabelFa: 'بازبودن راه هوایی سوپراگلوتیک',
      primaryMetricLabelEn: 'Supraglottic Airway Patency',
      primaryMetricShort: 'Patency',
      primaryMetricUnit: '%',
      primaryMetricDecimals: 0,
      primaryAxisMin: 15,
      primaryAxisMax: 102,
      primaryAxisMid: 58,
      baselinePrimaryMetric: 28,
      secondaryMetricLabelFa: 'اشباع اکسیژن شریانی (SpO₂)',
      secondaryMetricLabelEn: 'Arterial SpO₂',
      secondaryMetricShort: 'SpO₂',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 72,
      secondaryAxisMax: 100,
      secondaryAxisMid: 86,
      baselineSecondaryMetric: 86,
      clinicalIndexLabelFa: 'گارد CICO / اسپاسم راه هوایی',
      clinicalIndexLabelEn: 'CICO / Laryngospasm Guard',
      primaryControl: {
        labelFa: 'شدت کنترل بیدار و ضدالتهاب راه هوایی',
        labelEn: 'Awake Airway & Edema Control',
        unit: '%',
        min: 20,
        max: 100,
        step: 5,
        initial: 30,
        targetMin: 75,
        targetMax: 95,
        optimal: 85,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'حمایت اکسیژن ورودی (FiO₂)',
        labelEn: 'Delivered FiO₂ Support',
        unit: '%',
        min: 21,
        max: 100,
        step: 5,
        initial: 40,
        targetMin: 70,
        targetMax: 90,
        optimal: 80,
        decimals: 0,
      },
      targetPrimaryMin: 80,
      targetPrimaryMax: 96,
      targetSecondaryMin: 93,
      targetSecondaryMax: 99,
      targetGoalFa:
        'هدف: رساندن بازبودن راه هوایی به ۸۰ تا ۹۶٪ با کنترل بیدار ۷۵ تا ۹۵٪ + تثبیت SpO₂ بین ۹۳ تا ۹۹٪ با FiO₂ بین ۷۰ تا ۹۰٪ بدون تحریک لارنگواسپاسم',
      targetGoalEn:
        'Target: Restore Supraglottic Patency to 80–96% via 75–95% awake airway control + stabilize SpO₂ at 93–99% using 70–90% FiO₂ without laryngospasm',
      lowPrimaryNoteFa:
        'خطر: بازبودن راه هوایی زیر ۸۰٪ — انسداد سوپراگلوتیک برطرف نشده و خطر خفگی CICO هر لحظه جدی است.',
      lowPrimaryNoteEn:
        'Critical: Patency <80%—supraglottic crowding persists with imminent CICO asphyxiation risk.',
      targetNoteFa:
        'محدوده بهینه: راه هوایی بیدار با موفقیت تثبیت شده، اکسیژناسیون شریانی نرمال و بافت حلق بدون خونریزی یا اسپاسم است.',
      targetNoteEn:
        'Optimal Window: Definitive awake airway secured with spontaneous tone preserved, crisp oxygenation, and zero mucosal trauma.',
      highPrimaryNoteFa:
        'هشدار: دستکاری خشن (>95%) خطر خونریزی مخاطی و لارنگواسپاسم حاد ایجاد می‌کند؛ شدت مداخله را متعادل نگه دارید.',
      highPrimaryNoteEn:
        'Hazard: Forceful manipulation (>95%) risks mucosal bleeding and acute laryngospasm.',
      lowSecondaryNoteFa:
        'خطر: SpO₂ زیر ۹۳٪ — اکسیژن ورودی ناکافی است یا راه هوایی هنوز در پنجره ایمن باز نشده است.',
      lowSecondaryNoteEn:
        'Critical: SpO₂ <93%—inadequate FiO₂ or unresolved supraglottic airway obstruction.',
      highSecondaryNoteFa:
        'هشدار: اکسیژن ۱۰۰٪ مداوم بدون تهویه باز می‌تواند احتباس CO₂ را پنهان کند؛ هدف ۹۳–۹۹٪ است.',
      highSecondaryNoteEn:
        'Caution: Keep FiO₂ titrated cleanly so SpO₂ sits at 93–99%.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر انسداد CICO (کنترل < 75%)، لارنگواسپاسم/خونریزی با دستکاری خشن (>95%) یا هیپرکاپنه پنهان!',
      extraHazardNoteEn:
        'Critical Hazard: Risk of CICO collapse (<75% control), airway spasm/bleeding (>95%), or occult hypercapnia!',
    },
    reassessmentPromptFa:
      'پس از ایمن‌سازی قطعی راه هوایی (لوله تراشه/تراکئوستومی) و پایداری SpO₂ 97%، کدام بررسی و اقدام بعدی الزامی است؟',
    reassessmentPromptEn:
      'Once the airway is definitively secured and SpO₂ stabilizes at 97%, what diagnostic and surgical follow-up is mandatory?',
    reassessmentOptions: [
      {
        id: 'contrast_ct_neck_chest_for_mediastinitis_and_dental_drainage',
        isCorrect: true,
        labelFa:
          'اکنون که راه هوایی امن است: انجام CT اسکن با کنتراست گردن و قفسه سینه برای بررسی گسترش عفونت به مدیاستین (Descending Necrotizing Mediastinitis) + کشیدن دندان عامل و درناژ جراحی کانون چرکی',
        labelEn:
          'Now that the airway is secured: obtain contrast CT of the neck & chest to rule out descending necrotizing mediastinitis + perform dental extraction and surgical incision/drainage',
        rationaleFa:
          'کاملاً درست است. عفونت فضای خلفی حلق و کاروتید می‌تواند از طریق فضای خطر (Danger Space) به مدیاستین نزول کند؛ تشخیص با CT پس از ایمن‌شدن لوله جان بیمار را نجات می‌دهد.',
        rationaleEn:
          'Precisely correct. Deep neck infections track down the danger space into the mediastinum; CT imaging is safe ONLY after airway control and guides surgical drainage.',
      },
      {
        id: 'extubate_patient_after_2_hours_in_ed',
        isCorrect: false,
        labelFa:
          'خارج‌کردن لوله تراشه ۲ ساعت بعد پس از پایین‌آمدن تب اولیه',
        labelEn:
          'Extubate the patient 2 hours later once initial fever decreases',
        rationaleFa:
          'نادرست و فاجعه‌بار؛ ادم راه هوایی تا ۴۸–۷۲ ساعت ادامه دارد و اکستوباسیون زودرس بدون تست نشت کاف (Cuff-Leak) به مرگ می‌انجامد.',
        rationaleEn:
          'Lethal error. Supraglottic edema peaks over 24–72 hours; extubation requires clear resolution and a positive cuff-leak test.',
      },
      {
        id: 'avoid_dental_source_control_use_iv_abx_only',
        isCorrect: false,
        labelFa:
          'خودداری از کشیدن دندان آسیاب عفونی و اکتفا به آنتی‌بیوتیک خوراکی',
        labelEn:
          'Defer extraction of the infected molar and switch to oral antibiotics',
        rationaleFa:
          'نادرست؛ حذف کانون عفونت دندانی برای جلوگیری از عود آبسه گردنی ضروری است.',
        rationaleEn:
          'Incomplete care. Persistent odontogenic source perpetuates deep-space abscess formation.',
      },
      {
        id: 'stop_steroids_and_keep_flat_without_icu',
        isCorrect: false,
        labelFa:
          'ترخیص از بخش اورژانس به بخش عادی بدون پایش ICU',
        labelEn:
          'Transfer out of the ICU to an unmonitored general ward',
        rationaleFa:
          'نادرست؛ بیمار نیازمند مراقبت ICU و پایش لوله هوایی تا فروکش‌کردن کامل ادم است.',
        rationaleEn:
          'Unsafe error. Deep neck airway infections mandate ICU monitoring until airway edema resolves.',
      },
    ],
    pearlFa:
      'مروارید بالینی آنژین لودویگ: «در استریدور کف دهان، هرگز بیمار را نخوابانید و با فلج‌کننده RSI نکنید»—با حفظ تنفس خودبه‌خودی، لوله‌گذاری بیدار فیبراپتیک را با آماده‌باش تراکئوستومی انجام دهید و پس از امن‌شدن لوله، با CT گردن-سینه مدیاستینیت نزولی را رد کنید.',
    pearlEn:
      'Ludwig’s Angina Pearl: Never lay the patient supine or give paralytic RSI—secure the airway awake (fiberoptic with surgical airway standby), then image the neck and chest after intubation to catch descending mediastinitis early.',
  },

  posterior_epistaxis_hemorrhage: {
    id: 'posterior_epistaxis_hemorrhage',
    code: 'OE-05',
    index: 4,
    category: 'ent_hemorrhage',
    primarySystem: 'circulatory',
    targetAnatomyId: 'carotid_jugular',
    targetScale: 'macro',
    titleFa:
      'اپیستاکسی خلفی شریانی و خونریزی حلق (Posterior Epistaxis) — تامپوناد دوگانه بالونی و گارد نکروز و آسپیراسیون (BP 82/50)',
    titleEn:
      'Refractory Posterior Epistaxis Hemorrhage — Dual-Balloon Tamponade, Airway & Alar Necrosis Guard (BP 82/50)',
    subtitleFa:
      'محافظت راه هوایی + تامپوناد بالونی خلفی با فشار ایمن (۴۵–۶۵ mmHg) + ریورس وارفارین (۴F-PCC) و هدف SBP مجاز',
    subtitleEn:
      'Airway Protection + Posterior Dual-Balloon Tamponade (45–65 mmHg) + 4F-PCC INR Reversal & Permissive SBP Control',
    patientProfileFa:
      'مرد ۶۸ ساله · مصرف وارفارین (INR 3.4) · خونریزی شریانی شدید دوطرفه از حلق خلفی (شاخه اسفنوپالاتین) · استفراغ خونی · BP 82/50 · HR 126 · Hb 7.9 · SpO₂ 90%',
    patientProfileEn:
      '68yo Male · On Warfarin (INR 3.4) · Brisk Posterior Nasopharyngeal Bleeding (Sphenopalatine) · Hematemesis · BP 82/50 · HR 126 · Hb 7.9 · SpO₂ 90%',
    clinicalSummaryFa:
      'مرد ۶۸ ساله مصرف‌کننده وارفارین (INR 3.4) با خونریزی شدید و مقاوم بینی که با فشار مستقیم پره‌های بینی (پکیج قدامی کیسلباخ) متوقف نشده و خون روشن به‌طور پیوسته از دیواره خلفی حلق سرازیر می‌شود. بیمار دچار تاکی‌کاردی (126)، افت فشار (82/50)، افت هموگلوبین (7.9) و خطر آسپیراسیون خونی است. خونریزی خلفی از شریان اسفنوپالاتین منشأ می‌گیرد و نیازمند تامپوناد بالونی خلفی و ریورس فوری وارفارین است؛ اما بادکردن بیش‌ازحد بالون (>72 mmHg) نکروز پره بینی و کام نرم را رقم می‌زند.',
    clinicalSummaryEn:
      'A 68-year-old man on warfarin (INR 3.4) presents with torrential bilateral epistaxis refractory to anterior pinching and brisk bright-red blood pouring down the posterior pharynx. He is tachycardic (126 bpm), hypotensive (BP 82/50 mmHg), anemic (Hb 7.9 g/dL), and at high risk of blood aspiration (SpO₂ 90%). Posterior sphenopalatine arterial bleeding demands posterior balloon tamponade and urgent INR reversal—but over-inflating the balloon (>72 mmHg) causes alar/palatal necrosis and triggers nasopulmonary reflex hypoxemia.',
    telemetryValues: [
      {
        id: 'bleed_oe05',
        labelFa: 'نرخ خونریزی حلق خلفی',
        labelEn: 'Posterior Bleed Rate',
        value: '28',
        unit: 'mL/min',
        reference: '0–3',
        status: 'critical',
      },
      {
        id: 'bp_oe05',
        labelFa: 'فشار خون شریانی (BP)',
        labelEn: 'Arterial BP',
        value: '82/50',
        unit: 'mmHg',
        reference: '92–108 SBP',
        status: 'critical',
      },
      {
        id: 'inr_oe05',
        labelFa: 'نسبت انعقادی INR',
        labelEn: 'Coagulation INR',
        value: '3.4',
        unit: 'ratio',
        reference: '< 1.4',
        status: 'critical',
      },
      {
        id: 'hb_oe05',
        labelFa: 'هموگلوبین (Hb)',
        labelEn: 'Hemoglobin',
        value: '7.9',
        unit: 'g/dL',
        reference: '> 8.5',
        status: 'critical',
      },
      {
        id: 'spo2_oe05',
        labelFa: 'اشباع اکسیژن (SpO₂)',
        labelEn: 'Arterial SpO₂',
        value: '90',
        unit: '%',
        reference: '94–99',
        status: 'caution',
      },
      {
        id: 'tissue_oe05',
        labelFa: 'پرفیوژن پره بینی و کام',
        labelEn: 'Alar & Palatal Perfusion',
        value: '88',
        unit: '%',
        reference: '76–95',
        status: 'normal',
      },
    ],
    interpretationPromptFa:
      'چرا فشاردادن بخش غضروفی جلو بینی در اپیستاکسی خلفی شکست می‌خورد و چرا بادکردن حداکثری بالون خلفی خطرناک است؟',
    interpretationPromptEn:
      'Why does anterior nasal pinching fail in posterior epistaxis, and why is maximal over-inflation of a posterior balloon hazardous?',
    interpretationOptions: [
      {
        id: 'sphenopalatine_bypass_and_alar_palatal_necrosis_reflex',
        isCorrect: true,
        labelFa:
          'منبع خونریزی شاخه‌های خلفی اسفنوپالاتین در عمق نازوفارنکس است و خون از پشت به حلق می‌ریزد (خطر آسپیراسیون)؛ فشار بالونی بیش‌ازحد (>70 mmHg) با ایسکمی پره بینی/کام نرم نکروز شدید و رفلاکس هیپوکسمیک نازوپولمونر ایجاد می‌کند',
        labelEn:
          'Posterior bleeding arises from sphenopalatine branches deep in the nasopharynx (bypassing anterior Kiesselbach pressure and risking aspiration); over-inflating the cuff (>70 mmHg) causes alar/palatal pressure necrosis and nasopulmonary reflex hypoxemia',
        rationaleFa:
          'کاملاً درست است. بالون خلفی فقط باید تا قطع خونریزی (با آب استریل نه هوا، حدود ۴۵ تا ۶۵ mmHg فشار موضعی) پر شود و پره بینی با پد نرم محافظت گردد.',
        rationaleEn:
          'Precisely correct. Inflate the posterior cuff with sterile saline ONLY until hemostasis is achieved, and pad the alar rim meticulously.',
      },
      {
        id: 'kiesselbach_plexus_is_sole_source_need_cautery_only',
        isCorrect: false,
        labelFa:
          'تمام خونریزی‌های بینی از شبکه کیسلباخ قدامی است و سوزاندن با نیترات نقره روی تیغه قدامی مشکل را حل می‌کند',
        labelEn:
          'All epistaxis originates from anterior Kiesselbach plexus and resolves with blind silver nitrate cautery',
        rationaleFa:
          'نادرست؛ در خونریزی شدید خلفی و INR 3.4، نیترات نقره در خون جاری شسته شده و ناکارآمد است.',
        rationaleEn:
          'Ineffective error. Silver nitrate cannot cauterize actively flowing posterior arterial hemorrhage.',
      },
      {
        id: 'inflate_balloon_with_35ml_air_for_maximum_squeeze',
        isCorrect: false,
        labelFa:
          'پرکردن بالون خلفی با ۳۵ میلی‌لیتر هوا برای ایجاد حداکثر فشار ممکن روی کام',
        labelEn:
          'Inflate the posterior balloon with 35 mL of air for maximal palatal compression',
        rationaleFa:
          'نادرست و آسیب‌زا؛ ۳۵ mL در نازوفارنکس نکروز کام نرم، ایسکمی تیغه بینی و افت شدید اکسیژن ایجاد می‌کند (هوا هم نشت می‌کند؛ همیشه از سرم استریل استفاده کنید).',
        rationaleEn:
          'Destructive error. Massive inflation causes palatal/alar necrosis, and air leaks across cuffs—use titrated sterile saline.',
      },
      {
        id: 'tilt_head_all_the_way_back_to_pool_blood',
        isCorrect: false,
        labelFa:
          'خم‌کردن کامل سر بیمار به عقب تا خون در حلق جمع شده و لخته ببندد',
        labelEn:
          'Hyperextend the neck backward so blood pools in the pharynx to clot',
        rationaleFa:
          'نادرست؛ خم‌کردن سر به عقب خطر خفگی و آسپیراسیون ریوی خون را به‌شدت افزایش می‌دهد.',
        rationaleEn:
          'Dangerous error. Tilting the head back drives blood directly into the airway and stomach.',
      },
    ],
    strategyPromptFa:
      'کدام بسته درمانی فوری استاندارد طلایی برای کنترل همودینامیک، انعقاد و راه هوایی در اپیستاکسی خلفی تهدیدکننده حیات است؟',
    strategyPromptEn:
      'Which immediate rescue bundle is the gold standard for life-threatening posterior epistaxis on warfarin?',
    strategyOptions: [
      {
        id: 'airway_suction_dual_balloon_saline_4fpcc_vitk_ent',
        isCorrect: true,
        labelFa:
          'نشستن به جلو و ساکشن حلق (آماده‌باش لوله‌گذاری در ناتوانی پاک‌سازی راه هوایی) + تامپوناد بالونی خلفی-قدامی با سالین استریل تا هموستاز ایمن + ریورس فوری وارفارین (۴F-PCC + ویتامین K وریدی) + خون/پلاسما با SBP مجاز و هماهنگی ENT/آنژیوامبولیزاسیون',
        labelEn:
          'Upright suction & airway readiness + posterior dual-balloon (or Foley) saline tamponade titrated to hemostasis + 4F-PCC + IV vitamin K INR reversal + balanced blood & permissive SBP with ENT/IR embolization',
        rationaleFa:
          'کاملاً درست است. هم‌زمان‌سازی محافظت راه هوایی، هموستاز مکانیکی با کمترین فشار مؤثر، اصلاح INR و آماده‌سازی برای بستن/امبولیزاسیون شریان اسفنوپالاتین بهترین نتیجه را دارد.',
        rationaleEn:
          'Precisely correct. Pairing airway vigilance, lowest-effective-pressure balloon tamponade, rapid 4F-PCC reversal, and ENT/IR intervention saves both life and nasal tissue.',
      },
      {
        id: 'ffp_only_wait_12h_before_nasal_pack',
        isCorrect: false,
        labelFa:
          'پرهیز از هرگونه پکیج بینی و تزریق آرام FFP در طول ۱۲ ساعت تا نرمال‌شدن INR',
        labelEn:
          'Avoid nasal packing and infuse slow FFP over 12 hours until INR normalizes',
        rationaleFa:
          'نادرست؛ بیمار با BP 82/50 در شوک هموراژیک است و ۴F-PCC طی چند دقیقه INR را اصلاح می‌کند نه FFP آهسته.',
        rationaleEn:
          'Lethal delay. Slow FFP risks volume overload and takes hours, whereas 4F-PCC reverses warfarin within minutes alongside immediate tamponade.',
      },
      {
        id: 'push_norepinephrine_to_sbp_165_with_no_packing',
        isCorrect: false,
        labelFa:
          'شروع نوراپی‌نفرین برای بالابردن فشار سیستولیک به ۱۶۵ mmHg بدون پکیج خلفی',
        labelEn:
          'Start norepinephrine to drive SBP to 165 mmHg without posterior packing',
        rationaleFa:
          'نادرست؛ بالابردن فشار خون به ۱۶۵ خونریزی شریانی اسفنوپالاتین را فوران می‌دهد.',
        rationaleEn:
          'Catastrophic error. Severe hypertension exacerbates brisk arterial nasopharyngeal hemorrhage.',
      },
      {
        id: 'anterior_gauze_only_and_discharge_if_slows',
        isCorrect: false,
        labelFa:
          'گذاشتن یک مش قدامی کوتاه و ترخیص پس از کاهش موقت خونریزی',
        labelEn:
          'Place a short anterior gauze strip and discharge once bleeding slows transiently',
        rationaleFa:
          'نادرست؛ تامپوناد خلفی و INR 3.4 نیازمند بستری مانیتورشده و پیگیری تخصصی است.',
        rationaleEn:
          'Unsafe error. Posterior epistaxis on anticoagulation carries high risk of fatal re-bleeding and apnea.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتراسیون فشار بالون تامپوناد خلفی (هموستاز بدون نکروز) و هدف SBP مجاز',
      modeLabelEn:
        'Posterior Balloon Tamponade Pressure & Permissive SBP Titration',
      primaryMetricLabelFa: 'نرخ خونریزی حلق خلفی',
      primaryMetricLabelEn: 'Posterior Bleed Rate',
      primaryMetricShort: 'Bleed',
      primaryMetricUnit: 'mL/min',
      primaryMetricDecimals: 1,
      primaryAxisMin: 0,
      primaryAxisMax: 32,
      primaryAxisMid: 16,
      baselinePrimaryMetric: 28,
      secondaryMetricLabelFa: 'پرفیوژن پره بینی و کام نرم',
      secondaryMetricLabelEn: 'Alar & Palatal Perfusion',
      secondaryMetricShort: 'Perfusion',
      secondaryMetricUnit: '%',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 35,
      secondaryAxisMax: 100,
      secondaryAxisMid: 68,
      baselineSecondaryMetric: 88,
      clinicalIndexLabelFa: 'گارد نکروز پره / فوران خونریزی',
      clinicalIndexLabelEn: 'Alar Necrosis / Re-Bleed Guard',
      primaryControl: {
        labelFa: 'فشار بالون تامپوناد خلفی',
        labelEn: 'Posterior Balloon Cuff Pressure',
        unit: 'mmHg',
        min: 15,
        max: 100,
        step: 5,
        initial: 25,
        targetMin: 45,
        targetMax: 65,
        optimal: 55,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'فشار سیستولیک مجاز (SBP)',
        labelEn: 'Permissive Target SBP',
        unit: 'mmHg',
        min: 75,
        max: 150,
        step: 5,
        initial: 80,
        targetMin: 92,
        targetMax: 108,
        optimal: 100,
        decimals: 0,
      },
      targetPrimaryMin: 0,
      targetPrimaryMax: 3.0,
      targetSecondaryMin: 76,
      targetSecondaryMax: 95,
      targetGoalFa:
        'هدف: مهار خونریزی حلق خلفی به ۰ تا ۳٫۰ mL/min با فشار بالون ۴۵ تا ۶۵ mmHg + حفظ پرفیوژن پره/کام بین ۷۶ تا ۹۵٪ با SBP مجاز ۹۲ تا ۱۰۸ mmHg',
      targetGoalEn:
        'Target: Control posterior bleeding to 0–3.0 mL/min via 45–65 mmHg cuff pressure + preserve alar/palatal perfusion at 76–95% with permissive SBP 92–108 mmHg',
      lowPrimaryNoteFa:
        'جریان خونریزی مهار شده است.',
      lowPrimaryNoteEn: 'Hemostasis achieved cleanly.',
      targetNoteFa:
        'محدوده بهینه: تامپوناد خلفی کامل با کمترین فشار مؤثر، همودینامیک پایدار و بافت پره بینی و کام نرم بدون ایسکمی.',
      targetNoteEn:
        'Optimal Window: Effective posterior tamponade at minimal cuff pressure with stable permissive perfusion and healthy alar/palatal tissue.',
      highPrimaryNoteFa:
        'خطر: خونریزی فعال بالای ۳ mL/min — فشار بالون ناکافی (<45 mmHg) یا فشار سیستولیک بالا (SBP > 118) باعث شکست تامپوناد شده است.',
      highPrimaryNoteEn:
        'Critical: Active bleeding >3.0 mL/min—insufficient balloon pressure (<45) or hypertensive breakthrough (SBP >118).',
      lowSecondaryNoteFa:
        'خطر: پرفیوژن پره/کام زیر ۷۶٪ — فشار بالون بالای ۷۰ mmHg خطر نکروز پره بینی و کام نرم دارد؛ فشار را کاهش دهید.',
      lowSecondaryNoteEn:
        'Critical: Alar/palatal perfusion <76%—cuff over-inflation (>70 mmHg) causes pressure necrosis; deflate slightly.',
      highSecondaryNoteFa:
        'پرفیوژن عالی؛ تعادل هموستاز را در پنجره ۷۶–۹۵٪ نگه دارید.',
      highSecondaryNoteEn: 'Tissue perfusion high; maintain hemostatic balance.',
      extraHazardNoteFa:
        'هشدار بحرانی: خطر نکروز پره/کام با فشار بالون > 70 mmHg، فوران خونریزی با SBP > 118 یا هیپوپرفیوژن شوک (SBP < 88)!',
      extraHazardNoteEn:
        'Critical Hazard: Risk of alar/palatal necrosis (cuff >70), arterial re-bleed (SBP >118), or shock hypoperfusion (SBP <88)!',
    },
    reassessmentPromptFa:
      'پس از استقرار موفق بالون خلفی و توقف خونریزی، کدام مراقبت بستری طی ۴۸ تا ۷۲ ساعت آینده برای جلوگیری از عوارض مرگبار ضروری است؟',
    reassessmentPromptEn:
      'Following successful posterior balloon tamponade, which inpatient safeguard over the next 48–72 hours is mandatory?',
    reassessmentOptions: [
      {
        id: 'monitored_bed_spo2_alar_bolster_abx_48_72h_ent',
        isCorrect: true,
        labelFa:
          'بستری در بخش مانیتورشده با پالس‌اکسیمتری مداوم (پایش هیپوکسمی/آپنه رفلکس نازوپولمونر) + قرار دادن پد نرم بین گیره لوله و پره بینی + پوشش آنتی‌بیوتیک ضد استاف (پیشگیری از شوک توکسیک) و برنامه‌ریزی تخلیه/جراحی ENT در ۴۸–۷۲ ساعت',
        labelEn:
          'Admit to a monitored bed with continuous pulse oximetry (nasopulmonary reflex hypoxia guard) + pad the alar rim/umbilical clamp + start anti-staphylococcal prophylaxis against TSS and plan ENT removal/ligation at 48–72h',
        rationaleFa:
          'کاملاً درست است. پکیج خلفی دوطرفه در بیماران مسن و قلبی-ریوی می‌تواند هیپوکسمی شبانه و شوک توکسیک استافیلوکوکی ایجاد کند و نیازمند پایش بستری و پد محافظ پره بینی است.',
        rationaleEn:
          'Precisely correct. Bilateral posterior packing mandates inpatient pulse-oximetry monitoring, meticulous alar padding, and anti-staphylococcal coverage until ENT removal or SPA ligation.',
      },
      {
        id: 'discharge_home_with_posterior_balloon_for_7_days',
        isCorrect: false,
        labelFa:
          'ترخیص بیمار به منزل با بالون خلفی بادشده و ویزیت ۷ روز دیگر',
        labelEn:
          'Discharge the patient home with inflated posterior balloon packing for 7-day follow-up',
        rationaleFa:
          'نادرست و خطرناک؛ بیمار با پکیج خلفی به دلیل خطر جابه‌جایی بالون به راه هوایی، آپنه و خونریزی مجدد باید بستری شود.',
        rationaleEn:
          'Unsafe error. Posterior packing requires inpatient monitoring due to airway obstruction, apnea, and re-bleeding risk.',
      },
      {
        id: 'clamp_tube_tightly_against_nostril_skin_without_pad',
        isCorrect: false,
        labelFa:
          'بستن محکم گیره پلاستیکی کاتتر مستقیماً روی پوست پره بینی برای جلوگیری از لغزش',
        labelEn:
          'Clamp the rigid plastic catheter clip directly against the nostril alar skin without padding',
        rationaleFa:
          'نادرست؛ فشار مستقیم گیره ظرف چند ساعت نکروز تمام‌ضخامت پره بینی ایجاد می‌کند.',
        rationaleEn:
          'Damaging error. Unpadded clamp tension causes full-thickness alar pressure necrosis within hours.',
      },
      {
        id: 'restart_full_dose_warfarin_same_evening',
        isCorrect: false,
        labelFa:
          'شروع مجدد وارفارین با دوز کامل در همان شب اول',
        labelEn:
          'Restart full-dose warfarin the very same evening',
        rationaleFa:
          'نادرست؛ بازگرداندن ضدانعقاد پیش از تثبیت قطعی خونریزی فورا هموستاز را می‌شکند.',
        rationaleEn:
          'Premature error. Resuming anticoagulation before durable hemostasis causes massive recurrent bleeding.',
      },
    ],
    pearlFa:
      'مروارید بالینی اپیستاکسی خلفی: «بالون خلفی را با سرم استریل فقط تا توقف خونریزی (۴۵–۶۵ mmHg) باد کنید، نه تا نهایت ظرفیت»—پره بینی را با پد نرم محافظت کنید، INR را با ۴F-PCC اصلاح نمایید و بیمار را در بخش مانیتورشده بستری کنید.',
    pearlEn:
      'Posterior Epistaxis Pearl: Inflate the posterior balloon with sterile saline ONLY until bleeding stops (45–65 mmHg)—never over-inflate; pad the alar rim, reverse warfarin with 4F-PCC, and monitor in-hospital for nasopulmonary hypoxemia.',
  },
};

export const OPHTHALMOLOGY_ENT_CASE_LIST: readonly OphthalmologyEntCaseSpec[] =
  OPHTHALMOLOGY_ENT_CASE_IDS.map((id) => OPHTHALMOLOGY_ENT_CASES[id]);

export function getClinicalOphthalmologyEntCaseSpec(
  caseId: OphthalmologyEntCaseId,
): OphthalmologyEntCaseSpec {
  return OPHTHALMOLOGY_ENT_CASES[caseId];
}

export function createInitialClinicalOphthalmologyEntState(): ClinicalOphthalmologyEntState {
  return {
    view: 'hub',
    activeCaseId: null,
    activeRun: null,
    lastResult: null,
    caseResults: {},
  };
}

function clampControlValue(
  control: OphthalmologyEntControlSpec,
  raw: number,
): number {
  const safe = Number.isFinite(raw) ? raw : control.initial;
  const clamped = Math.min(control.max, Math.max(control.min, safe));
  const steps = Math.round((clamped - control.min) / control.step);
  const snapped = control.min + steps * control.step;
  const factor = Math.pow(10, control.decimals);
  return Math.round(snapped * factor) / factor;
}

function clampAxis(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.min(max, Math.max(min, val));
}

export function simulateOphthalmologyEntTelemetry(
  spec: OphthalmologyEntCaseSpec,
  rawPrimary: number,
  rawSecondary: number,
): OphthalmologyEntTelemetrySimulation {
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
    case 'acute_angle_closure_glaucoma': {
      // pCtrl: IV Mannitol Dose (0 - 2.5 g/kg, target 1.0 - 1.75)
      // sCtrl: Aqueous Suppression & Timed Miosis (20 - 100%, target 75 - 95)
      const mannitolDrop = Math.min(2.0, pCtrl) * 18.5;
      const supprDrop = Math.max(0, sCtrl - 20) * 0.34;
      const paradoxShift = sCtrl > 95 ? (sCtrl - 95) * 2.1 : 0;
      predictedPrimary = clampAxis(
        64 - mannitolDrop - supprDrop + paradoxShift,
        7,
        65,
      );

      const osmOverload = pCtrl > 1.85 ? (pCtrl - 1.85) * 28 : 0;
      const highIopPenalty =
        predictedPrimary > 20 ? (predictedPrimary - 20) * 1.45 : 0;
      const hypotonyPenalty =
        predictedPrimary < 12 ? (12 - predictedPrimary) * 4.2 : 0;
      predictedSecondary = clampAxis(
        92 - highIopPenalty - hypotonyPenalty - osmOverload - paradoxShift * 2,
        18,
        98,
      );

      if (pCtrl > 1.85 || sCtrl > 95 || predictedPrimary > 28) {
        extraHazard = true;
      }
      clinicalIndexText =
        pCtrl > 1.85
          ? `OSMOTIC OVERLOAD · ${pCtrl.toFixed(2)} g/kg`
          : sCtrl > 95
            ? `PARADOXICAL SHIFT · ${Math.round(sCtrl)}%`
            : predictedPrimary > 20
              ? `SPHINCTER ISCHEMIA · IOP ${Math.round(predictedPrimary)}`
              : `Angle Open · IOP ${Math.round(predictedPrimary)}`;
      break;
    }

    case 'retrobulbar_orbital_compartment': {
      // pCtrl: Door-to-Cantholysis Time (10 - 180 min, target 10 - 60)
      // sCtrl: Target SBP (80 - 175 mmHg, target 115 - 135)
      const delayPenalty = pCtrl > 60 ? (pCtrl - 60) * 0.28 : 0;
      const rebleedPenalty = sCtrl > 135 ? (sCtrl - 135) * 0.42 : 0;
      const hypoDrop = sCtrl < 110 ? (110 - sCtrl) * 0.14 : 0;
      predictedPrimary = clampAxis(
        17 + (pCtrl - 10) * 0.06 + delayPenalty + rebleedPenalty - hypoDrop,
        10,
        59,
      );

      const timeLoss = pCtrl > 60 ? (pCtrl - 60) * 0.55 : 0;
      const hypoLoss = sCtrl < 110 ? (110 - sCtrl) * 0.65 : 0;
      const bleedLoss = sCtrl > 140 ? (sCtrl - 140) * 0.5 : 0;
      predictedSecondary = clampAxis(
        93 - timeLoss - hypoLoss - bleedLoss,
        22,
        98,
      );

      if (pCtrl > 65 || sCtrl > 140 || sCtrl < 105) {
        extraHazard = true;
      }
      clinicalIndexText =
        pCtrl > 65
          ? `90-MIN ISCHEMIA RISK · ${Math.round(pCtrl)} min`
          : sCtrl > 140
            ? `RE-BLEED SURGE · SBP ${Math.round(sCtrl)}`
            : sCtrl < 105
              ? `OPTIC HYPOPERFUSION · ${Math.round(sCtrl)}`
              : `Decompressed · ${Math.round(pCtrl)} min`;
      break;
    }

    case 'central_retinal_artery_occlusion': {
      // pCtrl: IOP-Lowering & Massage Intensity (10 - 100%, target 70 - 90)
      // sCtrl: Permissive MAP (65 - 130 mmHg, target 90 - 106)
      const effectiveIopDrop = Math.min(90, pCtrl) * 0.145;
      const currentIop = Math.max(7, 23 - effectiveIopDrop);
      const excessMassage = pCtrl > 95 ? (pCtrl - 95) * 1.4 : 0;
      predictedPrimary = clampAxis(
        sCtrl - currentIop - excessMassage - 24,
        26,
        84,
      );

      const oppGap =
        predictedPrimary < 56 ? (56 - predictedPrimary) * 1.9 : 0;
      const htnPenalty = sCtrl > 115 ? (sCtrl - 115) * 1.4 : 0;
      const traumaPenalty = pCtrl > 95 ? (pCtrl - 95) * 2.8 : 0;
      predictedSecondary = clampAxis(
        91 - oppGap - htnPenalty - traumaPenalty,
        22,
        97,
      );

      if (sCtrl > 115 || sCtrl < 85 || pCtrl > 95) {
        extraHazard = true;
      }
      clinicalIndexText =
        sCtrl > 115
          ? `HEMORRHAGE / NO-TPA · MAP ${Math.round(sCtrl)}`
          : pCtrl > 95
            ? `OCULOCARDIAC REFLEX · ${Math.round(pCtrl)}%`
            : sCtrl < 85
              ? `RETINAL HYPOPERFUSION · ${Math.round(sCtrl)}`
              : `Gradient Optimal · OPP ${Math.round(predictedPrimary)}`;
      break;
    }

    case 'ludwigs_angina_deep_neck': {
      // pCtrl: Awake Airway & Edema Control (20 - 100%, target 75 - 95)
      // sCtrl: FiO2 Support (21 - 100%, target 70 - 90)
      const spasmPenalty = pCtrl > 95 ? (pCtrl - 95) * 4.0 : 0;
      const underControlPenalty = pCtrl < 75 ? (75 - pCtrl) * 1.05 : 0;
      predictedPrimary = clampAxis(
        92 - underControlPenalty - spasmPenalty,
        18,
        98,
      );

      const fio2Gain = Math.min(90, sCtrl) * 0.14;
      const patencyPenalty =
        predictedPrimary < 80 ? (80 - predictedPrimary) * 0.34 : 0;
      const lowO2Penalty = sCtrl < 65 ? (65 - sCtrl) * 0.25 : 0;
      predictedSecondary = clampAxis(
        85.5 + fio2Gain - patencyPenalty - lowO2Penalty,
        74,
        99.5,
      );

      if (pCtrl < 75 || pCtrl > 95 || sCtrl > 95) {
        extraHazard = true;
      }
      clinicalIndexText =
        pCtrl < 75
          ? `CICO COLLAPSE RISK · ${Math.round(pCtrl)}%`
          : pCtrl > 95
            ? `LARYNGOSPASM / BLEED · ${Math.round(pCtrl)}%`
            : sCtrl > 95
              ? `OCCULT HYPERCAPNIA · FiO₂ ${Math.round(sCtrl)}%`
              : `Awake Airway Safe · ${Math.round(predictedPrimary)}%`;
      break;
    }

    case 'posterior_epistaxis_hemorrhage': {
      // pCtrl: Posterior Balloon Cuff Pressure (15 - 100 mmHg, target 45 - 65)
      // sCtrl: Permissive SBP (75 - 150 mmHg, target 92 - 108)
      const underPack = pCtrl < 45 ? (45 - pCtrl) * 0.72 : 0;
      const sbpSurge = sCtrl > 108 ? (sCtrl - 108) * 0.35 : 0;
      predictedPrimary = clampAxis(
        1.1 + underPack + sbpSurge,
        0.2,
        31.5,
      );

      const necrosisPenalty = pCtrl > 65 ? (pCtrl - 65) * 1.55 : 0;
      const shockPenalty = sCtrl < 90 ? (90 - sCtrl) * 0.8 : 0;
      predictedSecondary = clampAxis(
        91 - necrosisPenalty - shockPenalty,
        38,
        98,
      );

      if (pCtrl > 70 || sCtrl > 118 || sCtrl < 88) {
        extraHazard = true;
      }
      clinicalIndexText =
        pCtrl > 70
          ? `ALAR / PALATAL NECROSIS · ${Math.round(pCtrl)} mmHg`
          : sCtrl > 118
            ? `ARTERIAL RE-BLEED · SBP ${Math.round(sCtrl)}`
            : sCtrl < 88
              ? `SHOCK HYPOTENSION · SBP ${Math.round(sCtrl)}`
              : `Tamponade Safe · ${predictedPrimary.toFixed(1)} mL/min`;
      break;
    }
  }

  let primaryZone: OphthalmologyEntPrimaryZone = 'target';
  if (predictedPrimary < spec.titration.targetPrimaryMin) {
    primaryZone = 'low_hazard';
  } else if (predictedPrimary > spec.titration.targetPrimaryMax) {
    primaryZone = 'high_hazard';
  }

  let secondaryZone: OphthalmologyEntSecondaryZone = 'target';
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

  const organAtRisk = !isWithinSafeWindow;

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
    const progress = 1 - Math.exp(-h / 3.2);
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
    organAtRisk,
    isWithinSafeWindow,
    precisionPercent,
    primaryPoints,
    secondaryPoints,
  };
}

export function openClinicalOphthalmologyEntCase(
  state: ClinicalOphthalmologyEntState,
  caseId: OphthalmologyEntCaseId,
): ClinicalOphthalmologyEntState {
  const spec = getClinicalOphthalmologyEntCaseSpec(caseId);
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

export function submitClinicalOphthalmologyEntInterpretation(
  state: ClinicalOphthalmologyEntState,
  optionId: string,
): ClinicalOphthalmologyEntState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getClinicalOphthalmologyEntCaseSpec(run.caseId);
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

export function submitClinicalOphthalmologyEntStrategy(
  state: ClinicalOphthalmologyEntState,
  optionId: string,
): ClinicalOphthalmologyEntState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getClinicalOphthalmologyEntCaseSpec(run.caseId);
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

export function setClinicalOphthalmologyEntPrimary(
  state: ClinicalOphthalmologyEntState,
  rawValue: number,
): ClinicalOphthalmologyEntState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getClinicalOphthalmologyEntCaseSpec(run.caseId);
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

export function setClinicalOphthalmologyEntSecondary(
  state: ClinicalOphthalmologyEntState,
  rawValue: number,
): ClinicalOphthalmologyEntState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getClinicalOphthalmologyEntCaseSpec(run.caseId);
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

export function selectClinicalOphthalmologyEntReassessment(
  state: ClinicalOphthalmologyEntState,
  optionId: string,
): ClinicalOphthalmologyEntState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getClinicalOphthalmologyEntCaseSpec(run.caseId);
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

export function submitClinicalOphthalmologyEntStabilization(
  state: ClinicalOphthalmologyEntState,
): ClinicalOphthalmologyEntState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }

  const spec = getClinicalOphthalmologyEntCaseSpec(run.caseId);
  const sim = simulateOphthalmologyEntTelemetry(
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
          'هر دو کانال چشم‌پزشکی و راه هوایی در پنجره ایمن تثبیت شدند! پیش از ثبت نهایی، اقدام پیگیری بالینی را انتخاب کنید.',
        feedbackEn:
          'Both ocular/airway and perfusion channels are inside the safe window! Select the bedside follow-up safeguard before confirming.',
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

  const result: OphthalmologyEntCaseResult = {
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
  const mergedBest: OphthalmologyEntCaseResult =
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

export function tickClinicalOphthalmologyEntCase(
  state: ClinicalOphthalmologyEntState,
  deltaSeconds: number,
): ClinicalOphthalmologyEntState {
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

export function returnToClinicalOphthalmologyEntHub(
  state: ClinicalOphthalmologyEntState,
): ClinicalOphthalmologyEntState {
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

export function openClinicalOphthalmologyEntCompleteView(
  state: ClinicalOphthalmologyEntState,
): ClinicalOphthalmologyEntState {
  const summary = computeClinicalOphthalmologyEntSummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalOphthalmologyEntSummary(
  state: ClinicalOphthalmologyEntState,
): ClinicalOphthalmologyEntSummary {
  const totalCases = OPHTHALMOLOGY_ENT_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let stabPrecSum = 0;

  for (const id of OPHTHALMOLOGY_ENT_CASE_IDS) {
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

  let rank: OphthalmologyEntRank = 'ophthal_ent_resident';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'chief_ophthalmology_ent_specialist';
  } else if (isComplete && totalStars >= 11) {
    rank = 'airway_ocular_director';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'cranio_orbital_fellow';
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
