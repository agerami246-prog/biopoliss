import type { BiologicalSystemId, ZoomScale } from '../store/gameStore';

export const TRAUMA_BURNS_CASE_IDS = [
  'massive_hemorrhage_mtp',
  'major_thermal_burn_parkland',
  'tension_hemopneumothorax',
  'crush_compartment_syndrome',
  'pelvic_ring_retroperitoneal',
] as const;

export type TraumaBurnsCaseId = (typeof TRAUMA_BURNS_CASE_IDS)[number];

export type TraumaBurnsCategory =
  | 'hemorrhagic_shock'
  | 'burns_airway'
  | 'orthopedic_crush';

export type TraumaBurnsFilterCategory = 'all' | TraumaBurnsCategory;

export type TraumaBurnsView =
  | 'hub'
  | 'case_active'
  | 'case_debrief'
  | 'lab_complete';

export type TraumaBurnsStep =
  | 'interpretation'
  | 'strategy'
  | 'stabilization';

export type TraumaPrimaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type TraumaSecondaryZone = 'low_hazard' | 'target' | 'high_hazard';

export type TraumaBurnsRank =
  | 'trauma_intern'
  | 'resuscitation_fellow'
  | 'trauma_burn_specialist'
  | 'chief_trauma_surgeon';

export interface TraumaBurnsTelemetryMetric {
  id: string;
  labelFa: string;
  labelEn: string;
  value: string;
  unit: string;
  reference: string;
  status: 'normal' | 'caution' | 'critical';
}

export interface TraumaBurnsOptionSpec {
  id: string;
  isCorrect: boolean;
  labelFa: string;
  labelEn: string;
  rationaleFa: string;
  rationaleEn: string;
}

export interface TraumaBurnsControlSpec {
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

export interface TraumaBurnsTitrationSpec {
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
  primaryControl: TraumaBurnsControlSpec;
  secondaryControl: TraumaBurnsControlSpec;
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

export interface TraumaBurnsCaseSpec {
  id: TraumaBurnsCaseId;
  code: string;
  index: number;
  category: TraumaBurnsCategory;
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
  telemetryValues: readonly TraumaBurnsTelemetryMetric[];
  interpretationPromptFa: string;
  interpretationPromptEn: string;
  interpretationOptions: readonly TraumaBurnsOptionSpec[];
  strategyPromptFa: string;
  strategyPromptEn: string;
  strategyOptions: readonly TraumaBurnsOptionSpec[];
  titration: TraumaBurnsTitrationSpec;
  reassessmentPromptFa: string;
  reassessmentPromptEn: string;
  reassessmentOptions: readonly TraumaBurnsOptionSpec[];
  pearlFa: string;
  pearlEn: string;
}

export interface ActiveTraumaBurnsRun {
  caseId: TraumaBurnsCaseId;
  step: TraumaBurnsStep;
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

export interface TraumaBurnsCaseResult {
  caseId: TraumaBurnsCaseId;
  score: number;
  stars: 1 | 2 | 3;
  diagnosticMistakes: number;
  titrationMistakes: number;
  interpretationAccuracyPercent: number;
  resuscitationPrecisionPercent: number;
  finalPrimaryValue: number;
  finalPrimaryLabel: string;
  finalPrimaryUnit: string;
  finalSecondaryValue: number;
  finalSecondaryLabel: string;
  finalSecondaryUnit: string;
  elapsedSeconds: number;
}

export interface ClinicalTraumaBurnsState {
  view: TraumaBurnsView;
  activeCaseId: TraumaBurnsCaseId | null;
  activeRun: ActiveTraumaBurnsRun | null;
  lastResult: TraumaBurnsCaseResult | null;
  caseResults: Partial<Record<TraumaBurnsCaseId, TraumaBurnsCaseResult>>;
}

export interface ClinicalTraumaBurnsSummary {
  completedCount: number;
  totalCases: number;
  isComplete: boolean;
  totalStars: number;
  maxStars: number;
  totalScore: number;
  averageInterpretationAccuracy: number;
  averageResuscitationPrecision: number;
  rank: TraumaBurnsRank;
}

export interface TraumaBurnsTelemetrySimulation {
  primaryControlValue: number;
  secondaryControlValue: number;
  predictedPrimaryMetric: number;
  predictedSecondaryMetric: number;
  clinicalIndexText: string;
  primaryZone: TraumaPrimaryZone;
  secondaryZone: TraumaSecondaryZone;
  extraHazard: boolean;
  organUnstable: boolean;
  isWithinSafeWindow: boolean;
  precisionPercent: number;
  primaryPoints: readonly { h: number; value: number }[];
  secondaryPoints: readonly { h: number; value: number }[];
}

export const TRAUMA_BURNS_CASES: Record<
  TraumaBurnsCaseId,
  TraumaBurnsCaseSpec
> = {
  massive_hemorrhage_mtp: {
    id: 'massive_hemorrhage_mtp',
    code: 'TRM-01',
    index: 0,
    category: 'hemorrhagic_shock',
    primarySystem: 'circulatory',
    targetAnatomyId: 'aorta_arteries',
    targetScale: 'macro',
    titleFa: 'شوک هموراژیک درجه ۴ و کوآگولوپاتی تروما (MAP 48 · INR 2.10)',
    titleEn: 'Class IV Hemorrhagic Shock & Trauma Coagulopathy (MAP 48, INR 2.10)',
    subtitleFa: 'پروتکل تزریق انبوه متعادل ۱:۱:۱ + TXA، گرم‌سازی و جبران کلسیم یونیزه',
    subtitleEn: 'Balanced 1:1:1 Massive Transfusion + TXA, Active Warming & Ionized Calcium',
    patientProfileFa:
      'مرد ۳۴ ساله · تصادف پرانرژی تنه · FAST مثبت · MAP 48 · INR 2.10 · Ca²⁺ 0.86 · دما 34.9°C',
    patientProfileEn:
      '34-year-old Male · High-Energy Blunt Torso Trauma · FAST+ · MAP 48 · INR 2.10 · iCa²⁺ 0.86 · 34.9°C',
    clinicalSummaryFa:
      'بیمار ۳۴ ساله ۴۵ دقیقه پس از تصادف پرانرژی با سونوگرافی FAST مثبت در حفره موریسون، تاکی‌کاردی ۱۳۶، فشار متوسط شریانی ۴۸ mmHg، دمای مرکزی ۳۴٫۹ درجه، اسیدوز متابولیک، INR برابر ۲٫۱۰ و کلسیم یونیزه ۰٫۸۶ mmol/L به اتاق احیای تروما منتقل شده است.',
    clinicalSummaryEn:
      '34-year-old male arrives 45 minutes after a high-speed collision with a positive FAST exam in Morison pouch, HR 136 bpm, MAP 48 mmHg, core temp 34.9°C, metabolic acidosis, INR 2.10, and ionized calcium 0.86 mmol/L.',
    telemetryValues: [
      {
        id: 'map',
        labelFa: 'فشار متوسط (MAP)',
        labelEn: 'Arterial MAP',
        value: '48',
        unit: 'mmHg',
        reference: '65–78',
        status: 'critical',
      },
      {
        id: 'inr',
        labelFa: 'شاخص انعقاد (INR)',
        labelEn: 'Coagulation INR',
        value: '2.10',
        unit: 'ratio',
        reference: '1.00–1.35',
        status: 'critical',
      },
      {
        id: 'ica',
        labelFa: 'کلسیم یونیزه (iCa²⁺)',
        labelEn: 'Ionized Ca²⁺',
        value: '0.86',
        unit: 'mmol/L',
        reference: '1.15–1.30',
        status: 'critical',
      },
      {
        id: 'temp',
        labelFa: 'دمای مرکزی بدن',
        labelEn: 'Core Temperature',
        value: '34.9',
        unit: '°C',
        reference: '36.5–37.5',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'در «الماس مرگبار تروما» (هیپوترمی، اسیدوز، کوآگولوپاتی و هیپوکلسمی)، چرا تزریق چند لیتر نرمال سالین سرد و بی‌توجهی به کلسیم یونیزه در خونریزی حاد فاجعه‌بار است؟',
    interpretationPromptEn:
      'In the trauma lethal diamond (hypothermia, acidosis, coagulopathy, and hypocalcemia), why is infusing liters of cold normal saline while ignoring ionized calcium catastrophic?',
    interpretationOptions: [
      {
        id: 'dilutional_coagulopathy_citrate_chelation_clot_popoff',
        isCorrect: true,
        labelFa:
          'کریستالوئید زیاد فاکتورهای انعقادی را رقیق، هیپوترمی و اسیدوز هیپرکلرمیک را تشدید و لخته اولیه را جدا می‌کند؛ همچنین سیترات موجود در فرآورده‌های خونی کلسیم یونیزه (کوفاکتور حیاتی انعقاد و انقباض میوکارد) را شلاته می‌کند',
        labelEn:
          'Excess crystalloid causes dilutional coagulopathy, hypothermia, hyperchloremic acidosis, and hydrostatic clot disruption, while blood-bank citrate chelates ionized Ca²⁺ essential for clotting and myocardial contractility',
        rationaleFa:
          'دقیق است! کلسیم یونیزه زیر ۰٫۹ mmol/L هم آبشار انعقادی را فلج می‌کند و هم افت شدید برون‌ده قلبی می‌دهد؛ احیای کنترل آسیب بر خون متعادل ۱:۱:۱، TXA و جبران فعال کلسیم استوار است.',
        rationaleEn:
          'Exact! Ionized calcium < 0.9 mmol/L halts enzymatic hemostasis and impairs cardiac output—damage-control resuscitation relies on 1:1:1 blood products, early TXA, warming, and proactive calcium replacement.',
      },
      {
        id: 'saline_strengthens_fibrin_mesh_by_chloride',
        isCorrect: false,
        labelFa:
          'کلراید موجود در نرمال سالین سرد باعث پلیمریزاسیون سریع‌تر فیبرین و توقف خونریزی شریانی می‌شود',
        labelEn:
          'Chloride in cold normal saline accelerates fibrin cross-linking and stops arterial bleeding',
        rationaleFa:
          'نرمال سالین زیاد باعث اسیدوز متابولیک هیپرکلرمیک، رقیق شدن پلاکت/فیبرینوژن و آسیب گلیکوکالیکس عروقی می‌شود.',
        rationaleEn:
          'Large-volume normal saline drives hyperchloremic acidosis, factor dilution, and endothelial glycocalyx shedding.',
      },
      {
        id: 'calcium_only_needed_after_20_units_prbc',
        isCorrect: false,
        labelFa:
          'تجویز کلسیم وریدی فقط پس از تزریق بیش از ۲۰ واحد گلبول قرمز ضرورت دارد و پیش از آن بی‌اثر است',
        labelEn:
          'IV calcium is only necessary after more than 20 units of packed RBCs are transfused',
        rationaleFa:
          'بیمار ترومای شدید اغلب حتی پیش از تزریق خون دچار هیپوکلسمی است و با هر ۲ تا ۴ واحد فرآورده خونی سیتراته باید کلسیم یونیزه پایش و جبران شود.',
        rationaleEn:
          'Severely injured trauma patients are frequently hypocalcemic on arrival and need calcium repletion every 2–4 citrated blood units.',
      },
    ],
    strategyPromptFa:
      'کدام بسته احیای کنترل آسیب (Damage Control Resuscitation) استاندارد طلایی پیش از انتقال فوری به اتاق عمل است؟',
    strategyPromptEn:
      'Select the gold-standard Damage Control Resuscitation (DCR) bundle en route to emergent operative hemorrhage control:',
    strategyOptions: [
      {
        id: 'mtp_111_txa_within_3h_calcium_warming_permissive_map',
        isCorrect: true,
        labelFa:
          'فعال‌سازی پروتکل تزریق انبوه متعادل ۱:۱:۱ (PRBC:FFP:پلاکت) از طریق گرم‌کننده خون + ترانگزامیک اسید (TXA 1g ظرف ۳ ساعت اول) + جبران کلسیم وریدی + هدف فشار خون مجاز (MAP 65–78) تا کنترل جراحی',
        labelEn:
          'Activate balanced 1:1:1 MTP (PRBC:FFP:Platelets) via rapid fluid warmer + IV TXA 1g within 3 hours + proactive IV calcium + permissive hemostatic MAP (65–78 mmHg) until operative source control',
        rationaleFa:
          'انتخاب طلایی! ترکیب ۱:۱:۱، مهار فیبرینولیز با TXA، گرم‌سازی فعال و جبران کلسیم هر چهار ضلع الماس مرگبار را می‌شکند بدون آنکه فشار خون بالا لخته‌ها را جدا کند.',
        rationaleEn:
          'Gold standard! Balanced 1:1:1 transfusion, early antifibrinolytic TXA, active warming, calcium repletion, and permissive MAP break the lethal diamond while preserving primary clots.',
      },
      {
        id: 'infuse_6l_cold_saline_target_map_95',
        isCorrect: false,
        labelFa:
          'تزریق سریع ۶ لیتر نرمال سالین دمای اتاق و نوراپی‌نفرین دوز بالا برای رساندن MAP به بالای ۹۵ mmHg',
        labelEn:
          'Infuse 6 L room-temperature normal saline plus high-dose norepinephrine to push MAP above 95 mmHg',
        rationaleFa:
          'کریستالوئید افراطی و فشار خون بالا (MAP > 85) لخته‌های شکننده داخل شکم را جدا کرده («Pop the Clot») و خونریزی را تشدید می‌کند.',
        rationaleEn:
          'Crystalloid flooding and high MAP (> 85) pop hemostatic clots and worsen dilutional coagulopathy.',
      },
      {
        id: 'prbc_only_without_plasma_or_txa',
        isCorrect: false,
        labelFa:
          'تزریق صرفاً ۱۰ واحد گلبول قرمز متراکم بدون پلاسما، پلاکت، TXA و کلسیم تا رسیدن جواب آزمایش‌ها',
        labelEn:
          'Transfuse 10 units of packed RBCs alone without plasma, platelets, TXA, or calcium pending lab panels',
        rationaleFa:
          'تزریق تک‌بعدی گلبول قرمز بدون پلاسما و پلاکت، کوآگولوپاتی رقیق‌کننده و مسمومیت سیتراتی شدید ایجاد می‌کند.',
        rationaleEn:
          'Unbalanced RBC-only transfusion causes severe dilutional coagulopathy and citrate-induced hypocalcemic arrest.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان بسته‌های متعادل ۱:۱:۱ MTP (حفظ MAP هموستاتیک) و کلسیم گلوکونات/گرم‌سازی + TXA (اصلاح INR بدون تله سیترات)',
      modeLabelEn:
        'Dual Titration: Balanced 1:1:1 MTP Units (Permissive MAP) & IV Calcium + Warming/TXA (INR & Citrate Guard)',
      primaryMetricLabelFa: 'فشار متوسط ۱۲h (MAP)',
      primaryMetricLabelEn: '12h Arterial MAP',
      primaryMetricShort: 'MAP',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 40,
      primaryAxisMax: 105,
      primaryAxisMid: 72,
      baselinePrimaryMetric: 48,
      secondaryMetricLabelFa: 'شاخص انعقاد ۱۲h (INR)',
      secondaryMetricLabelEn: '12h Coagulation INR',
      secondaryMetricShort: 'INR',
      secondaryMetricUnit: 'ratio',
      secondaryMetricDecimals: 2,
      secondaryAxisMin: 0.8,
      secondaryAxisMax: 2.6,
      secondaryAxisMid: 1.7,
      baselineSecondaryMetric: 2.1,
      clinicalIndexLabelFa: 'هموستاز و الماس مرگبار',
      clinicalIndexLabelEn: 'Hemostasis & Lethal Triad',
      primaryControl: {
        labelFa: 'پک‌های متعادل ۱:۱:۱ (MTP)',
        labelEn: 'Balanced 1:1:1 MTP Drive',
        unit: 'units',
        min: 0,
        max: 12,
        step: 1,
        initial: 0,
        targetMin: 5,
        targetMax: 8,
        optimal: 6,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'کلسیم گلوکونات وریدی (+ TXA و گرم‌سازی)',
        labelEn: 'IV Calcium Gluconate (+ TXA & Warming)',
        unit: 'g',
        min: 0,
        max: 8,
        step: 1,
        initial: 0,
        targetMin: 3,
        targetMax: 5,
        optimal: 4,
        decimals: 0,
      },
      targetPrimaryMin: 65,
      targetPrimaryMax: 78,
      targetSecondaryMin: 1.0,
      targetSecondaryMax: 1.35,
      targetGoalFa:
        'تثبیت MAP در پنجره هموستاتیک مجاز ۶۵–۷۸ mmHg (پرهیز از شوک < 65 و جدا شدن لخته > 78) + رساندن INR به ۱٫۰۰–۱٫۳۵ با جبران ۳–۵ گرم کلسیم و TXA',
      targetGoalEn:
        'Hold MAP within the permissive hemostatic window (65–78 mmHg—avoiding shock < 65 and clot pop-off > 78) while restoring INR to 1.00–1.35 with 3–5 g IV calcium & TXA',
      lowPrimaryNoteFa:
        'شوک هموراژیک فعال (MAP < 65)! دوز بسته‌های متعادل ۱:۱:۱ و حمایت کلسیم/گرم‌سازی را افزایش دهید تا پرفیوژن کرونری و مغزی حفظ شود.',
      lowPrimaryNoteEn:
        'Active hemorrhagic shock (MAP < 65 mmHg)! Increase balanced 1:1:1 MTP drive and calcium/warming support to restore organ perfusion.',
      targetNoteFa:
        'احیای کنترل آسیب طلایی! MAP در پنجره هموستاتیک ایمن پایدار است، تله سیترات مهار شده و انعقاد (INR) به محدوده طبیعی بازگشته است.',
      targetNoteEn:
        'Optimal Damage Control Resuscitation! MAP sits safely in the hemostatic target band, citrate hypocalcemia is prevented, and coagulopathy (INR) has resolved.',
      highPrimaryNoteFa:
        'هشدار جدا شدن لخته («Pop the Clot» · MAP > 78)! فشار هیدروستاتیک بالا پیش از کنترل جراحی خونریزی داخلی را دوباره فعال می‌کند؛ حجم تزریق را مهار کنید.',
      highPrimaryNoteEn:
        'Hydrostatic clot pop-off hazard (MAP > 78 mmHg)! Excess arterial pressure dislodges immature hemostatic plugs before OR control—dial back volume.',
      lowSecondaryNoteFa:
        'وضعیت بیش‌انعقادی غیرعادی؛ تعادل فرآورده‌ها و کلسیم را در محدوده هدف حفظ کنید.',
      lowSecondaryNoteEn:
        'Over-corrected coagulation; keep balanced blood products and calcium within target.',
      highSecondaryNoteFa:
        'کوآگولوپاتی تروما همچنان فعال است (INR > 1.35)! بدون جبران کافی کلسیم یونیزه (۳–۵ گرم) و TXA، سیترات فرآورده‌های خونی آبشار انعقاد را مختل نگه می‌دارد.',
      highSecondaryNoteEn:
        'Persistent trauma-induced coagulopathy (INR > 1.35)! Without 3–5 g IV calcium and TXA, citrated blood products perpetuate hypocalcemic coagulopathy.',
      extraHazardNoteFa:
        'هشدار ایمنی MTP! کلسیم زیر ۳ گرم باعث تله سیترات و افت برون‌ده قلبی می‌شود، کلسیم > 6g ریسک هیپرکلسمی/آریتمی دارد و تزریق > 9 واحد خطر رقیق‌سازی و جدا شدن لخته دارد.',
      extraHazardNoteEn:
        'MTP guardrail triggered! < 3 g calcium leaves citrate hypocalcemia active, > 6 g risks hypercalcemic arrhythmia, and > 9 units drives hydrostatic clot disruption.',
    },
    reassessmentPromptFa:
      'پس از کنترل اولیه همودینامیک و انتقال به اتاق عمل، کدام پایش ویسکوالاستیک راهنمای دقیق‌ترین اصلاح هدفمند فیبرینوژن، پلاکت و هیپرفیبرینولیز است؟',
    reassessmentPromptEn:
      'Once initial stabilization and surgical hemostasis begin, which bedside tool best guides targeted fibrinogen, platelet, and antifibrinolytic therapy?',
    reassessmentOptions: [
      {
        id: 'viscoelastic_teg_rotem_and_serial_ica_temp',
        isCorrect: true,
        labelFa:
          'پایش ویسکوالاستیک بالینی (TEG / ROTEM) برای اصلاح هدفمند کرایوپرسیپیتات/پلاکت + کنترل سریالی کلسیم یونیزه (> 1.15 mmol/L)، لاکتات و دمای مرکزی',
        labelEn:
          'Goal-directed viscoelastic hemostatic assays (TEG / ROTEM) for targeted cryoprecipitate/platelets plus serial ionized calcium (> 1.15 mmol/L), lactate, and core temperature checks',
        rationaleFa:
          'دقیق است! TEG/ROTEM کل چرخه تشکیل تا لیز لخته را زنده نشان می‌دهد و از تزریق بی‌رویه یا کمبود فیبرینوژن جلوگیری می‌کند.',
        rationaleEn:
          'Correct! TEG/ROTEM visualizes real-time clot initiation, fibrinogen strength, and lysis, guiding precision blood-product stewardship.',
      },
      {
        id: 'wait_6h_for_routine_pt_stop_warming',
        isCorrect: false,
        labelFa:
          'قطع گرم‌کننده فعال بیمار و انتظار ۶ ساعته برای نتیجه آزمایش‌های انعقادی روتین',
        labelEn:
          'Turn off active patient warming and wait 6 hours for routine coagulation panels',
        rationaleFa:
          'بازگشت هیپوترمی حتی تا ۳۵ درجه فعالیت فاکتورهای انعقادی و پلاکت‌ها را به‌شدت مختل کرده و خونریزی مجدد می‌دهد.',
        rationaleEn:
          'Even mild hypothermia (< 35.5°C) severely impairs coagulation enzymes and platelet aggregation, triggering re-bleeding.',
      },
      {
        id: 'give_txa_bolus_at_8_hours_post_injury',
        isCorrect: false,
        labelFa:
          'تجویز نخستین دوز ترانگزامیک اسید (TXA) در ساعت هشتم پس از تروما به‌صورت روتین',
        labelEn:
          'Start the first empiric dose of tranexamic acid (TXA) 8 hours after injury',
        rationaleFa:
          'بر اساس مطالعه CRASH-2، شروع TXA بیش از ۳ ساعت پس از تروما نه‌تنها سودی ندارد بلکه خطر مرگ ناشی از خونریزی و ترومبوز را افزایش می‌دهد.',
        rationaleEn:
          'Per CRASH-2, starting TXA > 3 hours after injury paradoxically increases bleeding mortality and thrombotic risk.',
      },
    ],
    pearlFa:
      'قانون طلایی احیای کنترل آسیب (DCR): خون کامل یا نسبت ۱:۱:۱ + TXA ظرف ۳ ساعت اول + گرم‌سازی فعال + جبران پیشگیرانه کلسیم یونیزه و هدف MAP مجاز ۶۵–۷۸ تا کنترل جراحی.',
    pearlEn:
      'Damage Control Resuscitation golden rule: 1:1:1 blood products + TXA within 3h + active warming + proactive ionized Ca²⁺ repletion + permissive MAP 65–78 until surgical hemostasis.',
  },

  major_thermal_burn_parkland: {
    id: 'major_thermal_burn_parkland',
    code: 'TRM-02',
    index: 1,
    category: 'burns_airway',
    primarySystem: 'integumentary',
    targetAnatomyId: 'dermis',
    targetScale: 'meso',
    titleFa: 'سوختگی شدید ۴۵٪ TBSA و احیای پارکلند (پیشگیری از Fluid Creep و ACS)',
    titleEn: '45% TBSA Major Thermal Burn & Parkland Titration (Prevent Fluid Creep & ACS)',
    subtitleFa: 'تنظیم رینگر لاکتات بر پایه UOP (۰٫۵–۱ mL/kg/h) + نجات کلوئیدی آلبومین و اسکاروتومی',
    subtitleEn: 'UOP-Guided Lactated Ringer Titration (0.5–1.0 mL/kg/h) + Albumin Rescue & Escharotomy',
    patientProfileFa:
      'بیمار ۴۲ ساله (۸۰ kg) · سوختگی حرارتی ۴۵٪ تنه و اندام · UOP 0.18 mL/kg/h · IAP 14 · Hct 56%',
    patientProfileEn:
      '42-year-old (80 kg) · 45% TBSA Flame Burn · UOP 0.18 mL/kg/h · IAP 14 mmHg · Hct 56%',
    clinicalSummaryFa:
      'بیمار ۴۲ ساله با وزن ۸۰ کیلوگرم دچار سوختگی عمیق ۴۵٪ سطح بدن (TBSA) در قفسه سینه، شکم و ران‌ها در حادثه آتش‌سوزی صنعتی شده است. در ساعت چهارم پس از سوختگی، هماتوکریت ۵۶٪ (هموکانسنتریشن)، برون‌ده ادراری به ۰٫۱۸ mL/kg/h افت کرده و فشار داخل شکم (IAP) ۱۴ mmHg است.',
    clinicalSummaryEn:
      '80 kg 42-year-old sustained a 45% TBSA deep flame burn across torso and thighs. Four hours post-burn, hematocrit is 56% (hemoconcentration), hourly urine output has fallen to 0.18 mL/kg/h, and baseline intra-abdominal pressure (IAP) is 14 mmHg.',
    telemetryValues: [
      {
        id: 'uop',
        labelFa: 'برون‌ده ادراری (UOP)',
        labelEn: 'Hourly Urine Output',
        value: '0.18',
        unit: 'mL/kg/h',
        reference: '0.50–1.00',
        status: 'critical',
      },
      {
        id: 'iap',
        labelFa: 'فشار داخل شکم (IAP)',
        labelEn: 'Intra-Abdominal Pressure',
        value: '14',
        unit: 'mmHg',
        reference: '8–16',
        status: 'caution',
      },
      {
        id: 'tbsa',
        labelFa: 'وسعت سوختگی (TBSA)',
        labelEn: 'Burn Surface (TBSA)',
        value: '45',
        unit: '%',
        reference: 'Major > 20%',
        status: 'critical',
      },
      {
        id: 'hct',
        labelFa: 'هماتوکریت (هموکانسنتریشن)',
        labelEn: 'Hematocrit',
        value: '56',
        unit: '%',
        reference: '38–48',
        status: 'caution',
      },
    ],
    interpretationPromptFa:
      'چرا در سوختگی شدید بالای ۳۰٪ TBSA، فرمول پارکلند (4 mL × kg × %TBSA) تنها یک «نقطه شروع» است و افزایش کورکورانه کریستالوئید منجر به پدیده مرگبار «Fluid Creep» می‌شود؟',
    interpretationPromptEn:
      'In major burns (> 30% TBSA), why is the Parkland formula strictly a starting estimate, and how does blind crystalloid escalation trigger lethal "Fluid Creep"?',
    interpretationOptions: [
      {
        id: 'capillary_leak_edema_acs_requires_uop_titration',
        isCorrect: true,
        labelFa:
          'نشت شدید مویرگی ناشی از سوختگی باعث خروج کریستالوئید اضافی به فضای میان‌بافتی، ادم شدید، سندرم کمپارتمان شکمی (IAP > 20 mmHg) و ادم راه هوایی می‌شود؛ بنابراین سرعت انفوزیون باید ساعتی بر اساس UOP 0.5–1.0 mL/kg/h تیتر شود',
        labelEn:
          'Burn-induced capillary leak shifts excess crystalloid into interstitial tissue, driving abdominal compartment syndrome (IAP > 20 mmHg) and airway edema—so infusion rate must be titrated hourly to UOP 0.5–1.0 mL/kg/h',
        rationaleFa:
          'دقیق است! احیای سوختگی هنر حرکت بر لبه تیغ است: مایع کم باعث شوک سوختگی و AKI می‌شود، و مایع افراطی سندرم کمپارتمان شکمی و نارسایی تنفسی مرگبار ایجاد می‌کند.',
        rationaleEn:
          'Exact! Burn resuscitation walks a razor edge: under-resuscitation causes burn shock/AKI, while fluid creep precipitates abdominal compartment syndrome and ARDS.',
      },
      {
        id: 'push_uop_above_2_ml_kg_h_always_safer',
        isCorrect: false,
        labelFa:
          'بالا بردن برون‌ده ادراری به بالای ۲٫۰ mL/kg/h با انفوزیون سریع رینگر لاکتات همیشه از کلیه و روده محافظت می‌کند',
        labelEn:
          'Pushing urine output above 2.0 mL/kg/h with high-rate crystalloids always protects the kidneys and gut',
        rationaleFa:
          'برون‌ده ادراری بالای ۱٫۰ mL/kg/h نشانه اضافه‌بار مایع است و به جای محافظت، باعث فشار داخل شکم بالا (> 20 mmHg) و ایسکمی کلیوی/روده می‌شود!',
        rationaleEn:
          'UOP > 1.0 mL/kg/h signals over-resuscitation that elevates IAP > 20 mmHg and paradoxically compresses renal and mesenteric perfusion.',
      },
      {
        id: 'use_high_dose_furosemide_to_clear_burn_edema',
        isCorrect: false,
        labelFa:
          'به جای مایع‌درمانی، باید با فوروزماید وریدی ادم پوستی را تخلیه کرد تا هماتوکریت پایین بیاید',
        labelEn:
          'Administer IV furosemide instead of crystalloids to mobilize dermal edema and lower hematocrit',
        rationaleFa:
          'بیمار دچار کاهش شدید حجم داخل عروقی (Hct 56%, UOP 0.18) است؛ دیورتیک در این مرحله شوک هیپوولمیک و نکروز توبولی حاد را تشدید می‌کند.',
        rationaleEn:
          'With Hct 56% and UOP 0.18, the patient is profoundly intravascularly depleted—diuretics accelerate burn-shock collapse.',
      },
    ],
    strategyPromptFa:
      'کدام پروتکل استاندارد برای مهار شوک سوختگی ۴۵٪ TBSA همراه با پیشگیری از سندرم کمپارتمان شکمی و تنگی نفس اسکار حلقوی بهترین است؟',
    strategyPromptEn:
      'Select the optimal burn ICU strategy to reverse 45% TBSA burn shock while preventing abdominal compartment syndrome and chest wall restriction:',
    strategyOptions: [
      {
        id: 'lr_uop_titration_albumin_rescue_escharotomy_iap_watch',
        isCorrect: true,
        labelFa:
          'شروع رینگر لاکتات گرم با تیتر ساعتی برای هدف UOP 0.5–1.0 mL/kg/h + افزودن کلوئید نجات (آلبومین ۵٪) در نیاز بالای مایع + اسکاروتومی حلقوی قفسه سینه در صورت محدودیت تهویه + پایش فشار مثانه (IAP)',
        labelEn:
          'Warm Lactated Ringer titrated hourly to UOP 0.5–1.0 mL/kg/h + 5% albumin colloid rescue when fluid requirements escalate + chest escharotomy if compliance drops + serial bladder IAP monitoring',
        rationaleFa:
          'انتخاب طلایی! افزودن آلبومین ۵٪ در سوختگی‌های وسیع حجم کل کریستالوئید و IAP را کاهش می‌دهد و اسکاروتومی به‌موقع تهویه قفسه سینه را آزاد می‌کند.',
        rationaleEn:
          'Gold standard! Colloid rescue with 5% albumin curbs total crystalloid load and lowers IAP, while timely escharotomy restores chest wall compliance.',
      },
      {
        id: 'normal_saline_1500_ml_h_fixed_24h',
        isCorrect: false,
        labelFa:
          'تثبیت انفوزیون نرمال سالین با نرخ ثابت ۱۵۰۰ mL/h به مدت ۲۴ ساعت بدون توجه به UOP و IAP',
        labelEn:
          'Lock normal saline at a fixed 1500 mL/h for 24 hours regardless of UOP or bladder IAP',
        rationaleFa:
          '۳۶ لیتر نرمال سالین در ۲۴ ساعت باعث سندرم کمپارتمان شکمی برق‌آسا، اسیدوز هیپرکلرمیک و ادم حاد ریه می‌شود.',
        rationaleEn:
          'Fixed 1500 mL/h normal saline delivers 36 L/24h, causing fulminant abdominal compartment syndrome and hyperchloremic acidosis.',
      },
      {
        id: 'prophylactic_systemic_broad_antibiotics_and_ice_packs',
        isCorrect: false,
        labelFa:
          'قرار دادن کیسه یخ روی ۴۵٪ سطح سوختگی و قطع کامل مایعات وریدی در ۸ ساعت اول',
        labelEn:
          'Pack ice directly over the 45% burn surface and withhold IV fluids for the first 8 hours',
        rationaleFa:
          'یخ مستقیم انقباض عروقی ایجاد کرده و عمق سوختگی و هیپوترمی کشنده را تشدید می‌کند و قطع مایع باعث شوک سوختگی مرگبار می‌شود.',
        rationaleEn:
          'Direct ice deepens burn necrosis via vasoconstriction and induces lethal hypothermia, while withholding fluids causes burn-shock arrest.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان رینگر لاکتات ساعتی (UOP 0.50–1.00 mL/kg/h) و حمایت کلوئیدی آلبومین ۵٪ / اسکاروتومی (مهار IAP زیر ۱۶ mmHg)',
      modeLabelEn:
        'Dual Titration: Hourly Lactated Ringer Rate (UOP 0.50–1.00) & 5% Albumin Colloid/Escharotomy Rescue (IAP Guard)',
      primaryMetricLabelFa: 'برون‌ده ادراری ۱۲h (UOP)',
      primaryMetricLabelEn: '12h Hourly Urine Output',
      primaryMetricShort: 'UOP',
      primaryMetricUnit: 'mL/kg/h',
      primaryMetricDecimals: 2,
      primaryAxisMin: 0.0,
      primaryAxisMax: 1.8,
      primaryAxisMid: 0.9,
      baselinePrimaryMetric: 0.18,
      secondaryMetricLabelFa: 'فشار داخل شکم ۱۲h (IAP)',
      secondaryMetricLabelEn: '12h Intra-Abdominal Pressure',
      secondaryMetricShort: 'IAP',
      secondaryMetricUnit: 'mmHg',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 5,
      secondaryAxisMax: 32,
      secondaryAxisMid: 18,
      baselineSecondaryMetric: 14,
      clinicalIndexLabelFa: 'تعادل سوختگی و Fluid Creep',
      clinicalIndexLabelEn: 'Burn Shock vs Fluid Creep',
      primaryControl: {
        labelFa: 'نرخ انفوزیون رینگر لاکتات',
        labelEn: 'Lactated Ringer Infusion Rate',
        unit: 'mL/h',
        min: 200,
        max: 1400,
        step: 100,
        initial: 200,
        targetMin: 600,
        targetMax: 800,
        optimal: 700,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'حمایت کلوئیدی آلبومین ۵٪ و اسکاروتومی',
        labelEn: '5% Albumin Colloid & Escharotomy Rescue',
        unit: '%',
        min: 0,
        max: 100,
        step: 10,
        initial: 0,
        targetMin: 50,
        targetMax: 80,
        optimal: 60,
        decimals: 0,
      },
      targetPrimaryMin: 0.5,
      targetPrimaryMax: 1.0,
      targetSecondaryMin: 8,
      targetSecondaryMax: 16,
      targetGoalFa:
        'تثبیت UOP در بازه طلایی 0.50–1.00 mL/kg/h با رینگر لاکتات کنترل‌شده (600–800 mL/h) + حمایت کلوئیدی آلبومین (50–80%) برای نگه داشتن IAP زیر ۱۶ mmHg بدون Fluid Creep',
      targetGoalEn:
        'Stabilize UOP at 0.50–1.00 mL/kg/h with titrated LR (600–800 mL/h) plus 5% albumin colloid rescue (50–80%) to keep bladder IAP below 16 mmHg and prevent Fluid Creep',
      lowPrimaryNoteFa:
        'شوک سوختگی و اولیگوری فعال (UOP < 0.50)! نرخ رینگر لاکتات و حمایت انکوتیک آلبومین را افزایش دهید تا پرفیوژن کلیوی بازیابی شود.',
      lowPrimaryNoteEn:
        'Active burn shock & oliguria (UOP < 0.50 mL/kg/h)! Increase Lactated Ringer rate and colloid oncotic support to restore renal perfusion.',
      targetNoteFa:
        'احیای سوختگی در تراز دقیق! برون‌ده ادراری در پنجره ۰٫۵–۱٫۰ پایدار است و با حمایت کلوئیدی، فشار داخل شکم بدون Fluid Creep ایمن مانده است.',
      targetNoteEn:
        'Precision burn ICU balance! Urine output sits squarely in 0.50–1.00 mL/kg/h and colloid rescue keeps intra-abdominal pressure safely below the ACS threshold.',
      highPrimaryNoteFa:
        'هشدار اضافه‌بار مایع (Fluid Creep · UOP > 1.00)! سرعت کریستالوئید را ۲۰٪ کاهش دهید تا ادم میان‌بافتی و فشار شکم بالا نرود.',
      highPrimaryNoteEn:
        'Fluid Creep warning (UOP > 1.00 mL/kg/h)! Step down crystalloid infusion by ~20% to prevent runaway tissue edema and abdominal hypertension.',
      lowSecondaryNoteFa:
        'فشار داخل شکم بسیار پایین است؛ حجم را متعادل نگه دارید.',
      lowSecondaryNoteEn:
        'Intra-abdominal pressure is low; maintain balanced resuscitation.',
      highSecondaryNoteFa:
        'خطر سندرم کمپارتمان شکمی (IAP > 16 mmHg)! کریستالوئید افراطی (> 900 mL/h) بدون کلوئید آلبومین باعث ادم احشایی و فشردگی کلیه‌ها می‌شود.',
      highSecondaryNoteEn:
        'Intra-abdominal hypertension / ACS hazard (IAP > 16 mmHg)! High-rate crystalloids (> 900 mL/h) without albumin rescue are driving severe visceral edema.',
      extraHazardNoteFa:
        'هشدار دوگانه سوختگی! نرخ LR بالای ۹۰۰ mL/h پدیده Fluid Creep می‌دهد، نبود حمایت کلوئیدی (< 40%) نشت میان‌بافتی را تشدید می‌کند و کلوئید > 85% خطر ادم ریوی دارد.',
      extraHazardNoteEn:
        'Burn resuscitation guardrail! LR > 900 mL/h triggers Fluid Creep, colloid rescue < 40% leaves interstitial leak unchecked, and > 85% risks hydrostatic overload.',
    },
    reassessmentPromptFa:
      'اگر بیمار سوختگی صورت و تنه دچار خشونت صدا، خلط دودآلود (Carbonaceous Sputum) و کاهش SpO₂ همراه با کربوکسی‌هموگلوبین ۱۸٪ شود، اقدام حیاتی چیست؟',
    reassessmentPromptEn:
      'If this burn patient also exhibits hoarseness, carbonaceous sputum, and 18% carboxyhemoglobin from smoke inhalation, what is the critical bedside intervention?',
    reassessmentOptions: [
      {
        id: 'early_airway_intubation_100_o2_hydroxocobalamin_watch',
        isCorrect: true,
        labelFa:
          'لوله‌گذاری زودهنگام راه هوایی پیش از بسته شدن حنجره بر اثر ادم + اکسیژن ۱۰۰٪ با جریان بالا (برای کاهش نیمه‌عمر COHb) + بررسی مسمومیت سیانید (لاکتات بالا) و هیدروکسوکوبالامین در صورت شک بالینی',
        labelEn:
          'Early definitive intubation before supraglottic edema closes the airway + 100% FiO₂ (accelerating COHb washout) + screen for cyanide toxicity (severe lactic acidosis) and give hydroxocobalamin if suspected',
        rationaleFa:
          'دقیق است! ادم راه هوایی سوختگی در ساعات اول با احیای مایع به‌سرعت تشدید می‌شود؛ اکسیژن ۱۰۰٪ نیمه‌عمر COHb را از ۴ ساعت به ~۶۰ دقیقه می‌رساند.',
        rationaleEn:
          'Correct! Supraglottic burn edema swells rapidly during fluid resuscitation; 100% O₂ cuts COHb half-life sharply while hydroxocobalamin rescues concurrent cyanide poisoning.',
      },
      {
        id: 'trust_normal_pulse_ox_delay_intubation',
        isCorrect: false,
        labelFa:
          'اعتماد کامل به عدد SpO₂ پالس‌اکسیمتر معمولی (۹۸٪) و به تعویق انداختن لوله‌گذاری تا بروز استریدور شدید',
        labelEn:
          'Trust standard pulse oximetry (SpO₂ 98%) and defer intubation until severe stridor develops',
        rationaleFa:
          'پالس‌اکسیمتر استاندارد COHb را از اکسی‌هموگلوبین تفکیک نمی‌کند (SpO₂ کاذب بالا) و انتظار تا استریدور می‌تواند لوله‌گذاری را غیرممکن سازد.',
        rationaleEn:
          'Standard pulse oximetry misreads COHb as oxyhemoglobin, and waiting for stridor risks a catastrophic "cannot intubate" airway.',
      },
      {
        id: 'give_methylene_blue_for_carbon_monoxide',
        isCorrect: false,
        labelFa:
          'تجویز متیلن بلو به عنوان پادزهر اختصاصی مسمومیت با مونوکسید کربن',
        labelEn:
          'Administer IV methylene blue as the specific antidote for carbon monoxide poisoning',
        rationaleFa:
          'متیلن بلو پادزهر مت‌هموگلوبینمی است نه مونوکسید کربن! درمان CO اکسیژن ۱۰۰٪ (و در موارد شدید اتاق فشار بالا) است.',
        rationaleEn:
          'Methylene blue treats methemoglobinemia, not carbon monoxide—CO requires 100% O₂ (and hyperbaric O₂ in severe neurologic/cardiac cases).',
      },
    ],
    pearlFa:
      'قانون طلایی سوختگی شدید: پارکلند فقط نقطه شروع است؛ مایع را ساعتی روی UOP 0.5–1.0 mL/kg/h تیتر کنید، در نیاز بالا آلبومین ۵٪ بیفزایید، IAP را بپایید و راه هوایی استنشاقی را زود ایمن کنید.',
    pearlEn:
      'Major burn golden rule: Parkland is only a starting point—titrate LR hourly to UOP 0.5–1.0 mL/kg/h, deploy 5% albumin rescue against Fluid Creep/ACS, and secure inhalation airways early.',
  },

  tension_hemopneumothorax: {
    id: 'tension_hemopneumothorax',
    code: 'TRM-03',
    index: 2,
    category: 'burns_airway',
    primarySystem: 'respiratory',
    targetAnatomyId: 'lungs',
    targetScale: 'macro',
    titleFa: 'هموپنوموتوراکس فشاری و دکمپرشن قفسه سینه (PaO₂/FiO₂ 132 · MAP 52)',
    titleEn: 'Tension Hemopneumothorax & Chest Decompression (PaO₂/FiO₂ 132, MAP 52)',
    subtitleFa: 'ساکشن کنترل‌شده پلور (−۱۵ تا −۲۵ cmH₂O) برای مهار ادم ریوی بازانبساطی (REPE) + اتوترانسفیوژن',
    subtitleEn: 'Controlled Pleural Suction (−15 to −25 cmH₂O) Guarding Against REPE + Autotransfusion',
    patientProfileFa:
      'مرد ۲۹ ساله · ترومای نافذ همی‌توراکس راست · تخلیه ۱۱۰۰ mL خون · SpO₂ 81% · PaO₂/FiO₂ 132 · MAP 52',
    patientProfileEn:
      '29-year-old Male · Penetrating Right Hemithorax Trauma · 1100 mL Output · PaO₂/FiO₂ 132 · MAP 52',
    clinicalSummaryFa:
      'مرد ۲۹ ساله با ترومای نافذ قفسه سینه راست، غیبت صدای تنفسی، اتساع وریدهای گردن (JVD)، انحراف مدیاستن، SpO₂ برابر ۸۱٪، نسبت PaO₂/FiO₂ برابر ۱۳۲ و MAP برابر ۵۲ mmHg پذیرش شده است. لوله سینه (Tube Thoracostomy) در فضای بین‌دنده‌ای پنجم خط میداگزیلاری تعبیه و ۱۱۰۰ mL خون تخلیه شده است.',
    clinicalSummaryEn:
      '29-year-old male presents with penetrating right chest trauma, absent breath sounds, JVD, mediastinal shift, SpO₂ 81%, PaO₂/FiO₂ 132 mmHg, and MAP 52 mmHg. Emergent 5th-ICS mid-axillary tube thoracostomy drains 1,100 mL of dark blood.',
    telemetryValues: [
      {
        id: 'pf',
        labelFa: 'نسبت PaO₂/FiO₂',
        labelEn: 'PaO₂ / FiO₂ Ratio',
        value: '132',
        unit: 'mmHg',
        reference: '260–380',
        status: 'critical',
      },
      {
        id: 'map',
        labelFa: 'فشار متوسط (MAP)',
        labelEn: 'Arterial MAP',
        value: '52',
        unit: 'mmHg',
        reference: '68–84',
        status: 'critical',
      },
      {
        id: 'drain',
        labelFa: 'خروجی اولیه لوله سینه',
        labelEn: 'Initial Chest Tube Output',
        value: '1100',
        unit: 'mL',
        reference: 'OR > 1500',
        status: 'critical',
      },
      {
        id: 'spo2',
        labelFa: 'اشباع اکسیژن (SpO₂)',
        labelEn: 'Oxygen Saturation',
        value: '81',
        unit: '%',
        reference: '94–100',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'در بیمار با هموپنوموتوراکس فشاری، چگونه فشار مثبت پلور هم‌زمان باعث شوک انسدادی برق‌آسا می‌شود و چرا پس از تخلیه، تنظیم ساکشن خیلی شدید (−۴۰ cmH₂O) خطرناک است؟',
    interpretationPromptEn:
      'In tension hemopneumothorax, how does pleural pressure trigger obstructive shock, and why is cranking wall suction to −40 cmH₂O dangerous after decompression?',
    interpretationOptions: [
      {
        id: 'vena_cava_kinking_obstructive_shock_and_repe_hazard',
        isCorrect: true,
        labelFa:
          'انحراف مدیاستن وریدهای اجوف را خم کرده و بازگشت وریدی به قلب راست را قطع می‌کند؛ پس از تعبیه لوله سینه، ساکشن افراطی (> −25 cmH₂O) با افزایش ناگهانی نفوذپذیری مویرگی ریه باعث «ادم ریوی بازانبساطی» (REPE) و افت شدید اکسیژناسیون می‌شود',
        labelEn:
          'Mediastinal shift kinks the venae cavae and abolishes right-heart venous return; after decompression, excessive suction (> −25 cmH₂O) triggers abrupt capillary-leak Re-Expansion Pulmonary Edema (REPE) and refractory hypoxemia',
        rationaleFa:
          'دقیق است! فشار ساکشن استاندارد −۱۵ تا −۲۰ cmH₂O ریه را ایمن باز می‌کند و بازگشت وریدی را برمی‌گرداند بدون آنکه به اندوتلیوم آلوئولی شوک بازانبساطی وارد کند.',
        rationaleEn:
          'Exact! Standard −15 to −20 cmH₂O suction restores venous return and re-expands the lung smoothly without triggering alveolar-capillary REPE.',
      },
      {
        id: 'suction_minus_40_stops_intercostal_bleeding',
        isCorrect: false,
        labelFa:
          'ساکشن حداکثری −۴۰ cmH₂O با ایجاد خلأ قوی، خونریزی شریان بین‌دنده‌ای را متوقف کرده و ریه را بدون عارضه خشک می‌کند',
        labelEn:
          'Maximum −40 cmH₂O wall suction creates strong vacuum hemostasis that stops intercostal artery bleeding safely',
        rationaleFa:
          'خلأ شدید نه‌تنها خونریزی شریانی را متوقف نمی‌کند، بلکه لخته را می‌کَند و ادم ریوی بازانبساطی (REPE) با مرگ‌ومیر بالا ایجاد می‌نماید.',
        rationaleEn:
          'Excessive vacuum worsens ongoing hemorrhage and triggers high-mortality Re-Expansion Pulmonary Edema (REPE).',
      },
      {
        id: 'wait_for_ct_chest_before_decompression',
        isCorrect: false,
        labelFa:
          'پیش از دکمپرشن سوزنی/انگشتی و لوله سینه، همیشه باید بیمار ناپایدار را برای تأیید به سی‌تی‌اسکن قفسه سینه فرستاد',
        labelEn:
          'Always transport the hypotensive patient to CT chest to confirm tension pneumothorax before decompression',
        rationaleFa:
          'پنوموتوراکس فشاری تشخیص بالینی است؛ فرستادن بیمار با MAP 52 به اتاق سی‌تی‌اسکن منجر به ایست قلبی PEA می‌شود.',
        rationaleEn:
          'Tension pneumothorax is a clinical diagnosis—delaying decompression for CT leads to rapid PEA cardiac arrest.',
      },
    ],
    strategyPromptFa:
      'پس از دکمپرشن فوری در فضای بین‌دنده‌ای چهارم/پنجم خط میداگزیلاری، کدام پروتکل مدیریت لوله سینه و احیای خونریزی هموتوراکس استاندارد است؟',
    strategyPromptEn:
      'Following immediate 4th/5th-ICS mid-axillary decompression, select the standard thoracic trauma stabilization protocol:',
    strategyOptions: [
      {
        id: 'water_seal_20cmh2o_autotransfusion_track_or_triggers',
        isCorrect: true,
        labelFa:
          'اتصال لوله سینه به سیستم واتر سیل با ساکشن کنترل‌شده (−۱۵ تا −۲۵ cmH₂O) + جایگزینی حجم/اتوترانسفیوژن متعادل + پایش دقیق خروجی ساعتی برای معیار توراکوتومی اورژانسی (> 1500 mL اولیه یا > 200 mL/h برای ۲–۴ ساعت)',
        labelEn:
          'Connect chest tube to water-seal at controlled −15 to −25 cmH₂O suction + balanced volume/autotransfusion + track hourly output for emergent thoracotomy triggers (> 1500 mL initial or > 200 mL/h × 2–4h)',
        rationaleFa:
          'انتخاب طلایی! ساکشن استاندارد واتر سیل، اتوترانسفیوژن هوشمند و آماده‌باش جراحی قفسه سینه بر اساس معیارهای کمی، بهترین بقا را رقم می‌زند.',
        rationaleEn:
          'Gold standard! Controlled water-seal suction, balanced volume/autotransfusion, and quantitative thoracotomy criteria maximize survival.',
      },
      {
        id: 'clamp_chest_tube_immediately_to_tamponade_air',
        isCorrect: false,
        labelFa:
          'کلمپ کردن کامل لوله سینه به مدت ۴ ساعت برای ایجاد تامپوناد داخل قفسه سینه',
        labelEn:
          'Clamp the chest tube shut for 4 hours to create internal pleural tamponade',
        rationaleFa:
          'کلمپ کردن لوله سینه در هموپنوموتوراکس فعال باعث بازگشت فوری پنوموتوراکس فشاری و ایست قلبی انسدادی می‌شود!',
        rationaleEn:
          'Clamping an active hemopneumothorax tube immediately recreates tension physiology and obstructive arrest.',
      },
      {
        id: 'high_peep_18_without_chest_tube_suction',
        isCorrect: false,
        labelFa:
          'قطع ساکشن پلور و اعمال PEEP برابر ۱۸ cmH₂O روی ونتیلاتور برای باز کردن ریه جمع‌شده',
        labelEn:
          'Disconnect pleural suction and apply 18 cmH₂O ventilator PEEP to inflate the collapsed lung',
        rationaleFa:
          'فشار مثبت بالا (PEEP 18) بدون تخلیه مؤثر پلور، هوا را با شدت بیشتری به فضای پلور می‌راند و شوک فشاری را مرگبارتر می‌کند.',
        rationaleEn:
          'High ventilator PEEP without effective pleural evacuation forces air into the pleural space and worsens tension shock.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان ساکشن پلور (باز کردن ریه بدون ادم بازانبساطی REPE) و اتوترانسفیوژن/حجم متعادل (بازیابی MAP بدون ادم ریه)',
      modeLabelEn:
        'Dual Titration: Pleural Suction Magnitude (Lung Re-Expansion Without REPE) & Autotransfusion Volume (MAP Guard)',
      primaryMetricLabelFa: 'اکسیژناسیون ۱۲h (PaO₂/FiO₂)',
      primaryMetricLabelEn: '12h PaO₂ / FiO₂ Ratio',
      primaryMetricShort: 'P/F',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 100,
      primaryAxisMax: 420,
      primaryAxisMid: 260,
      baselinePrimaryMetric: 132,
      secondaryMetricLabelFa: 'فشار متوسط ۱۲h (MAP)',
      secondaryMetricLabelEn: '12h Arterial MAP',
      secondaryMetricShort: 'MAP',
      secondaryMetricUnit: 'mmHg',
      secondaryMetricDecimals: 0,
      secondaryAxisMin: 42,
      secondaryAxisMax: 105,
      secondaryAxisMid: 74,
      baselineSecondaryMetric: 52,
      clinicalIndexLabelFa: 'وضعیت پلور و ریه',
      clinicalIndexLabelEn: 'Pleural & Lung Status',
      primaryControl: {
        labelFa: 'مقدار ساکشن منفی لوله سینه (−cmH₂O)',
        labelEn: 'Pleural Negative Suction (−cmH₂O)',
        unit: 'cmH₂O',
        min: 0,
        max: 40,
        step: 5,
        initial: 0,
        targetMin: 15,
        targetMax: 25,
        optimal: 20,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'اتوترانسفیوژن و حجم متعادل',
        labelEn: 'Autotransfusion & Balanced Volume',
        unit: 'mL/kg',
        min: 0,
        max: 45,
        step: 5,
        initial: 0,
        targetMin: 15,
        targetMax: 25,
        optimal: 20,
        decimals: 0,
      },
      targetPrimaryMin: 260,
      targetPrimaryMax: 380,
      targetSecondaryMin: 68,
      targetSecondaryMax: 84,
      targetGoalFa:
        'بازگرداندن PaO₂/FiO₂ به ۲۶۰–۳۸۰ mmHg با ساکشن ایمن ۱۵–۲۵ cmH₂O (پرهیز از REPE در > 25) + جایگزینی حجم ۱۵–۲۵ mL/kg برای تثبیت MAP در ۶۸–۸۴ mmHg',
      targetGoalEn:
        'Restore PaO₂/FiO₂ to 260–380 mmHg using safe −15 to −25 cmH₂O suction (preventing REPE > 25) paired with 15–25 mL/kg autotransfusion/volume for MAP 68–84 mmHg',
      lowPrimaryNoteFa:
        'هیپوکسمی و کلاپس/ادم ریوی (P/F < 260)! اگر ساکشن زیر ۱۵ باشد ریه باز نمی‌شود؛ و اگر بالای ۲۵ باشد ادم ریوی بازانبساطی (REPE) اکسیژناسیون را خراب کرده است.',
      lowPrimaryNoteEn:
        'Refractory hypoxemia (P/F < 260)! Suction < 15 leaves the lung collapsed, while suction > 25 precipitates Re-Expansion Pulmonary Edema (REPE).',
      targetNoteFa:
        'تثبیت دقیق قفسه سینه! ریه بدون REPE کاملاً باز شده، بازگشت وریدی آزاد است و MAP و PaO₂/FiO₂ هر دو در بازه ایمن قرار دارند.',
      targetNoteEn:
        'Optimal thoracic stabilization! The lung has re-expanded smoothly without REPE, venous return is restored, and both P/F and MAP are on target.',
      highPrimaryNoteFa:
        'اکسیژناسیون بسیار بالاست؛ ساکشن و حجم را در محدوده استاندارد نگه دارید.',
      highPrimaryNoteEn:
        'Oxygenation is supranormal; keep pleural suction and volume in the standard target window.',
      lowSecondaryNoteFa:
        'شوک انسدادی/هموراژیک فعال (MAP < 68)! دکمپرشن مؤثر (۱۵–۲۵ cmH₂O) و جایگزینی حجم متعادل (۱۵–۲۵ mL/kg) برای برگرداندن فشار لازم است.',
      lowSecondaryNoteEn:
        'Persistent obstructive/hemorrhagic shock (MAP < 68 mmHg)! Ensure −15 to −25 cmH₂O decompression plus 15–25 mL/kg balanced volume.',
      highSecondaryNoteFa:
        'فشار خون و اضافه‌بار حجمی بیش‌ازحد (MAP > 84)! مایع اضافی (> 30 mL/kg) خونریزی داخل قفسه سینه و ادم ریوی را تشدید می‌کند.',
      highSecondaryNoteEn:
        'Volume overload / hypertension (MAP > 84 mmHg)! Excess fluid (> 30 mL/kg) aggravates thoracic bleeding and hydrostatic lung edema.',
      extraHazardNoteFa:
        'هشدار پلورال! ساکشن < 15 cmH₂O دکمپرشن را ناقص می‌گذارد، ساکشن > 25 cmH₂O ریسک ادم ریوی بازانبساطی (REPE) دارد و حجم > 30 mL/kg ادم ریه ایجاد می‌کند.',
      extraHazardNoteEn:
        'Thoracic guardrail! Suction < 15 leaves tension unresolved, > 25 triggers REPE, and volume > 30 mL/kg drives hydrostatic pulmonary edema.',
    },
    reassessmentPromptFa:
      'اگر در دو ساعت پس از تعبیه لوله سینه، خروجی خون همچنان ۳۲۰ mL در ساعت ادامه یابد و فشار خون مجدداً افت کند، تصمیم قطعی چیست؟',
    reassessmentPromptEn:
      'If chest tube blood drainage persists at 320 mL/hour over the next 2 hours with recurrent hypotension, what is the definitive surgical decision?',
    reassessmentOptions: [
      {
        id: 'emergent_operative_thoracotomy_source_control',
        isCorrect: true,
        labelFa:
          'انتقال فوری به اتاق عمل برای توراکوتومی اورژانسی (معیار > 200 mL/h به مدت ۲–۴ ساعت یا ناپایداری همودینامیک پایدار) جهت بستن منبع خونریزی شریانی/ریوی',
        labelEn:
          'Emergent operative thoracotomy (triggered by > 200 mL/h for 2–4 hours or ongoing hemodynamic instability) for definitive surgical hemostasis',
        rationaleFa:
          'دقیق است! خروجی مداوم بالای ۲۰۰ mL/h نشانه خونریزی شریانی فعال (مانند بین‌دنده‌ای، ماماری داخلی یا هیلوم ریه) است که خودبه‌خود بند نمی‌آید.',
        rationaleEn:
          'Correct! Persistent drainage > 200 mL/h signals active arterial or hilar bleeding that requires direct operative control.',
      },
      {
        id: 'remove_chest_tube_to_stop_blood_loss',
        isCorrect: false,
        labelFa:
          'خارج کردن سریع لوله سینه تا خون بیشتری از بدن بیمار تخلیه نشود',
        labelEn:
          'Pull out the chest tube immediately so blood stops leaving the chest',
        rationaleFa:
          'خارج کردن لوله سینه خونریزی داخلی را متوقف نمی‌کند، بلکه خون در فضای پلور جمع شده و باعث شوک فشاری و مرگ می‌شود.',
        rationaleEn:
          'Removing the tube merely conceals internal bleeding and leads to lethal tension hemothorax.',
      },
      {
        id: 'observe_overnight_with_diuretics',
        isCorrect: false,
        labelFa:
          'تحت‌نظر گرفتن بیمار تا صبح فردا در بخش عمومی همراه با فوروزماید',
        labelEn:
          'Observe overnight on the general ward with IV diuretics',
        rationaleFa:
          'تأخیر در توراکوتومی هنگام خونریزی بالای ۲۰۰ mL/h در ساعت منجر به تخلیه کامل حجم خون و ایست قلبی می‌شود.',
        rationaleEn:
          'Delaying thoracotomy during > 200 mL/h active thoracic bleeding leads rapidly to exsanguination.',
      },
    ],
    pearlFa:
      'قانون طلایی هموپنوموتوراکس: دکمپرشن بالینی فوری بدون انتظار برای CT + ساکشن کنترل‌شده −۱۵ تا −۲۵ cmH₂O (مهار REPE) + توراکوتومی اورژانسی در خروجی اولیه > 1500 mL یا تداوم > 200 mL/h.',
    pearlEn:
      'Hemopneumothorax golden rule: immediate clinical decompression before CT + controlled −15 to −25 cmH₂O suction (avoid REPE) + emergent thoracotomy for > 1500 mL initial or > 200 mL/h persistent bleeding.',
  },

  crush_compartment_syndrome: {
    id: 'crush_compartment_syndrome',
    code: 'TRM-04',
    index: 3,
    category: 'orthopedic_crush',
    primarySystem: 'muscular',
    targetAnatomyId: 'quadriceps',
    targetScale: 'meso',
    titleFa: 'سندرم لهیدگی و کمپارتمان حاد اندام (ΔP 16 mmHg · K⁺ 5.9)',
    titleEn: 'Crush Injury & Acute Compartment Syndrome (ΔP 16 mmHg, K⁺ 5.9)',
    subtitleFa: 'فاشیوتومی کامل هر ۴ کمپارتمان برای بازیابی ΔP ≥ 35 + شستشوی کریستالوئید ضد هیپرکالمی بازپرفیوژن',
    subtitleEn: 'Complete 4-Compartment Fasciotomy (ΔP ≥ 35 mmHg) + Reperfusion Hyperkalemia Washout',
    patientProfileFa:
      'بیمار ۳۶ ساله · ۶ ساعت آوار زلزله روی اندام تحتانی · ICP کمپارتمان 44 (ΔP 16) · K⁺ 5.9 · CK 42,000',
    patientProfileEn:
      '36-year-old · 6h Entrapment Crush Injury · Compartment Pressure 44 (ΔP 16) · K⁺ 5.9 · CK 42,000',
    clinicalSummaryFa:
      'بیمار ۳۶ ساله پس از ۶ ساعت ماندن زیر آوار روی ران و ساق پا آزاد شده است. اندام به‌شدت متورم و سفت (چوبی)، درد مقاوم به مخدر با کشش غیرفعال عضله، فشار دیاستولیک ۶۰ mmHg و فشار داخل کمپارتمان ۴۴ mmHg (فشار پرفیوژن ΔP برابر ۱۶ mmHg)، پتاسیم سرم ۵٫۹ mEq/L و CK برابر ۴۲٬۰۰۰ U/L است.',
    clinicalSummaryEn:
      '36-year-old extricated after 6 hours of lower-extremity entrapment under debris. The limb is rock-hard with opioid-refractory pain on passive stretch, DBP 60 mmHg, compartment pressure 44 mmHg (perfusion pressure ΔP = 16 mmHg), serum K⁺ 5.9 mEq/L, and CK 42,000 U/L.',
    telemetryValues: [
      {
        id: 'deltap',
        labelFa: 'فشار پرفیوژن (ΔP = DBP−ICP)',
        labelEn: 'Perfusion Pressure (ΔP)',
        value: '16',
        unit: 'mmHg',
        reference: '35–60',
        status: 'critical',
      },
      {
        id: 'k',
        labelFa: 'پتاسیم سرم (K⁺)',
        labelEn: 'Serum Potassium (K⁺)',
        value: '5.9',
        unit: 'mEq/L',
        reference: '3.8–4.8',
        status: 'critical',
      },
      {
        id: 'ck',
        labelFa: 'کراتین کیناز (CK)',
        labelEn: 'Creatine Kinase (CK)',
        value: '42k',
        unit: 'U/L',
        reference: '< 200',
        status: 'critical',
      },
      {
        id: 'comp_p',
        labelFa: 'فشار داخل کمپارتمان',
        labelEn: 'Compartment Pressure',
        value: '44',
        unit: 'mmHg',
        reference: '< 20',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'در سندرم کمپارتمان حاد ناشی از لهیدگی، چرا آستانه «ΔP = DBP − ICP_comp ≤ 30 mmHg» معیار حیاتی جراحی است و چرا نباید تا از بین رفتن نبض دیستال صبر کرد؟',
    interpretationPromptEn:
      'In acute compartment syndrome, why is ΔP (DBP − compartment pressure ≤ 30 mmHg) the critical operative trigger rather than waiting for loss of distal arterial pulses?',
    interpretationOptions: [
      {
        id: 'microvascular_collapse_before_pulse_loss_reperfusion_k',
        isCorrect: true,
        labelFa:
          'وقتی ΔP به زیر ۳۰ mmHg می‌افتد، خون‌رسانی مویرگی عضلات متوقف و نکروز عضلانی آغاز می‌شود در حالی که نبض شریان اصلی هنوز ممکن است لمس شود؛ همچنین آزاد شدن کمپارتمان باعث شستشوی ناگهانی پتاسیم و میوگلوبین به گردش خون (سندرم بازپرفیوژن) می‌شود',
        labelEn:
          'When ΔP falls below 30 mmHg, capillary perfusion collapses and myonecrosis begins while major arterial pulses often remain palpable; surgical decompression also flushes potassium and myoglobin into systemic circulation',
        rationaleFa:
          'دقیق است! غیبت نبض نشانه بسیار دیررس و اغلب به‌معنای از دست رفتن اندام است؛ فاشیوتومی کامل باید پیش از افت نبض و همراه با محافظت قلبی-کلیوی از هیپرکالمی بازپرفیوژن انجام شود.',
        rationaleEn:
          'Exact! Pulselessness is a late, limb-threatening sign—complete fasciotomy must happen based on clinical/ΔP criteria paired with proactive hyperkalemia and renal washout protection.',
      },
      {
        id: 'palpable_dorsalis_pedis_rules_out_compartment',
        isCorrect: false,
        labelFa:
          'وجود نبض پشت‌پایی قابل لمس، تشخیص سندرم کمپارتمان را ۱۰۰٪ رد می‌کند و جراحی لازم نیست',
        labelEn:
          'A palpable dorsalis pedis pulse definitively rules out acute compartment syndrome',
        rationaleFa:
          'فشار شریان اصلی (مثلاً ۱۰۰ mmHg) بسیار بالاتر از فشار کمپارتمان (۴۴ mmHg) است، بنابراین نبض باقی می‌ماند در حالی که عضله در حال مردن است!',
        rationaleEn:
          'Systolic arterial pressure (~100 mmHg) vastly exceeds compartment pressure (44 mmHg), so pulses persist even while muscle tissue dies.',
      },
      {
        id: 'elevate_limb_above_heart_and_apply_ice',
        isCorrect: false,
        labelFa:
          'بالا بردن شدید اندام بالای سطح قلب و گذاشتن کیسه یخ فشار کمپارتمان را درمان و ΔP را زیاد می‌کند',
        labelEn:
          'Elevate the limb high above heart level and pack in ice to raise ΔP and cure compartment syndrome',
        rationaleFa:
          'بالا بردن اندام بالای سطح قلب فشار شریانی موضعی را کم کرده و ΔP را باز هم بدتر می‌کند! اندام باید هم‌سطح قلب باشد و هر گچ یا پانسمان تنگ فوراً باز شود.',
        rationaleEn:
          'Elevating the limb above the heart lowers local arterial perfusion pressure and worsens ischemia—keep the limb strictly at heart level until emergent fasciotomy.',
      },
    ],
    strategyPromptFa:
      'کدام بسته درمانی فوری هم اندام را از نکروز و هم قلب و کلیه را از سندرم بازپرفیوژن لهیدگی (Crush Reperfusion) نجات می‌دهد؟',
    strategyPromptEn:
      'Select the optimal emergency orthopedic-trauma bundle to salvage both the limb and systemic cardio-renal stability:',
    strategyOptions: [
      {
        id: 'full_4_compartment_fasciotomy_isotonic_washout_k_guard',
        isCorrect: true,
        labelFa:
          'باز کردن کامل همه پانسمان‌ها + هم‌سطح قلب نگه داشتن اندام + فاشیوتومی جراحی کامل هر ۴ کمپارتمان + شستشوی فعال کریستالوئید بدون پتاسیم (سالین/قلیایی) + محافظت قلبی (کلسیم گلوکونات/انسولین-دکستروز در صورت تغییرات ECG)',
        labelEn:
          'Remove all constrictive dressings + limb at heart level + emergent full 4-compartment fasciotomy + potassium-free isotonic/alkaline crystalloid washout + cardioprotective hyperkalemia readiness (Ca²⁺/insulin-D50)',
        rationaleFa:
          'انتخاب طلایی! فاشیوتومی ناقص (مثلاً فقط ۲ کمپارتمان) باعث نکروز خاموش کمپارتمان‌های باقی‌مانده می‌شود و مایع بدون پتاسیم از سمیت میوگلوبینی و ایست قلبی هیپرکالمیک پیشگیری می‌کند.',
        rationaleEn:
          'Gold standard! Incomplete fasciotomy leaves missed compartments necrotic, while K⁺-free crystalloid washout and membrane stabilization block reperfusion arrest and myoglobin ATN.',
      },
      {
        id: 'lactated_ringer_with_added_kcl_and_wait_12h',
        isCorrect: false,
        labelFa:
          'انفوزیون مایع حاوی پتاسیم (KCl) و انتظار ۱۲ ساعته برای کاهش خودبه‌خودی تورم عضله',
        labelEn:
          'Infuse potassium-supplemented fluids and observe 12 hours for swelling to subside',
        rationaleFa:
          'نکروز غیرقابل برگشت عضله ظرف ۶–۸ ساعت رخ می‌دهد و افزودن پتاسیم به بیمار لهیدگی با K⁺ 5.9 باعث ایست قلبی فوری می‌شود.',
        rationaleEn:
          'Irreversible myonecrosis occurs within 6–8 hours, and adding K⁺ to crush hyperkalemia precipitates ventricular fibrillation.',
      },
      {
        id: 'single_small_skin_incision_without_fascia_release',
        isCorrect: false,
        labelFa:
          'برش کوچک پوستی سطحی بدون باز کردن فاشیای عمقی و بدون مایع‌درمانی کلیوی',
        labelEn:
          'Make a small superficial skin incision without opening deep fascia and restrict IV fluids',
        rationaleFa:
          'فاشیای عمقی غیرقابل ارتجاع عامل اصلی فشار کمپارتمان است؛ بدون آزادسازی کامل هر ۴ کمپارتمان فاشیایی، فشار کاهش نمی‌یابد.',
        rationaleEn:
          'Unyielding deep fascia—not skin alone—creates compartment hypertension; every compartment must be fully released.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان دکمپرشن فاشیوتومی (آزادسازی هر ۴ کمپارتمان برای ΔP ≥ 35) و شستشوی کریستالوئید بدون پتاسیم (مهار پیک K⁺ بازپرفیوژن)',
      modeLabelEn:
        'Dual Titration: Fasciotomy Compartment Release (All 4 for ΔP ≥ 35) & K⁺-Free Crystalloid Washout (Reperfusion K⁺ Guard)',
      primaryMetricLabelFa: 'فشار پرفیوژن ۱۲h (ΔP)',
      primaryMetricLabelEn: '12h Compartment ΔP',
      primaryMetricShort: 'ΔP',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 5,
      primaryAxisMax: 70,
      primaryAxisMid: 38,
      baselinePrimaryMetric: 16,
      secondaryMetricLabelFa: 'پتاسیم سرم ۱۲h (K⁺)',
      secondaryMetricLabelEn: '12h Serum Potassium',
      secondaryMetricShort: 'K⁺',
      secondaryMetricUnit: 'mEq/L',
      secondaryMetricDecimals: 1,
      secondaryAxisMin: 3.0,
      secondaryAxisMax: 7.2,
      secondaryAxisMid: 5.1,
      baselineSecondaryMetric: 5.9,
      clinicalIndexLabelFa: 'وضعیت اندام و بازپرفیوژن',
      clinicalIndexLabelEn: 'Limb & Reperfusion Guard',
      primaryControl: {
        labelFa: 'تعداد کمپارتمان‌های آزادشده (فاشیوتومی)',
        labelEn: 'Fasciotomy Compartments Released',
        unit: 'comp',
        min: 0,
        max: 4,
        step: 1,
        initial: 0,
        targetMin: 4,
        targetMax: 4,
        optimal: 4,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'شستشوی کریستالوئید بدون پتاسیم',
        labelEn: 'K⁺-Free Crystalloid Washout',
        unit: 'mL/h',
        min: 0,
        max: 500,
        step: 50,
        initial: 0,
        targetMin: 200,
        targetMax: 300,
        optimal: 250,
        decimals: 0,
      },
      targetPrimaryMin: 35,
      targetPrimaryMax: 60,
      targetSecondaryMin: 3.8,
      targetSecondaryMax: 4.8,
      targetGoalFa:
        'آزادسازی کامل هر ۴ کمپارتمان فاشیایی برای رساندن ΔP به ۳۵–۶۰ mmHg + شستشوی ۲۰۰–۳۰۰ mL/h کریستالوئید بدون پتاسیم برای کنترل K⁺ بازپرفیوژن در ۳٫۸–۴٫۸ mEq/L',
      targetGoalEn:
        'Release all 4 fascial compartments to restore ΔP to 35–60 mmHg paired with 200–300 mL/h K⁺-free crystalloid washout to control reperfusion K⁺ at 3.8–4.8 mEq/L',
      lowPrimaryNoteFa:
        'ایسکمی و نکروز فعال کمپارتمان (ΔP < 35 mmHg)! آزادسازی ناقص (< 4 کمپارتمان) فشار مویرگی را بسته نگه می‌دارد؛ هر ۴ کمپارتمان را کامل آزاد کنید.',
      lowPrimaryNoteEn:
        'Active compartment myonecrosis (ΔP < 35 mmHg)! Incomplete release (< 4 compartments) leaves deep tissue ischemic—decompress all 4 compartments.',
      targetNoteFa:
        'نجات کامل اندام و کلیه! هر ۴ کمپارتمان آزاد شده‌اند (ΔP ایمن)، پتاسیم بازپرفیوژن پاکسازی شده و میوگلوبین در حال دفع ایمن است.',
      targetNoteEn:
        'Complete limb and cardio-renal salvage! All 4 compartments are decompressed with healthy ΔP, and reperfusion hyperkalemia is smoothly cleared.',
      highPrimaryNoteFa:
        'فشار پرفیوژن بسیار بالاست؛ نرخ مایع را در بازه متعادل نگه دارید.',
      highPrimaryNoteEn:
        'Perfusion pressure is high; maintain balanced fluid washout.',
      lowSecondaryNoteFa:
        'پتاسیم زیر ۳٫۸ افت کرده است؛ سرعت شستشو را متعادل کنید تا هیپوکالمی رخ ندهد.',
      lowSecondaryNoteEn:
        'Potassium dropped below 3.8 mEq/L; ease washout rate to avoid hypokalemia.',
      highSecondaryNoteFa:
        'هشدار هیپرکالمی بازپرفیوژن (K⁺ > 4.8 mEq/L)! آزادسازی عضله لهیده بدون شستشوی کافی (≥ 150 mL/h) موج پتاسیم به قلب می‌فرستد و خطر ایست قلبی دارد.',
      highSecondaryNoteEn:
        'Reperfusion hyperkalemia surge (K⁺ > 4.8 mEq/L)! Decompressing crushed muscle without adequate washout (≥ 150 mL/h) floods the heart with potassium.',
      extraHazardNoteFa:
        'هشدار لهیدگی! فاشیوتومی کمتر از ۴ کمپارتمان نکروز پنهان می‌گذارد، مایع < 150 mL/h شستشوی میوگلوبین/K⁺ را مختل می‌کند و > 350 mL/h خطر ادم حاد ریه دارد.',
      extraHazardNoteEn:
        'Crush syndrome guardrail! Releasing < 4 compartments misses deep necrosis, < 150 mL/h fails to clear myoglobin/K⁺, and > 350 mL/h risks pulmonary edema.',
    },
    reassessmentPromptFa:
      'پس از فاشیوتومی موفق، اگر در مانیتور قلبی موج T بلند و نوک‌تیز همراه با پهن شدن QRS ظاهر شود، نخستین داروی فوری برای محافظت از میوکارد چیست؟',
    reassessmentPromptEn:
      'Minutes after limb decompression, peaked T waves and QRS widening appear on telemetry from reperfusion K⁺ washout—what is the immediate first-line cardioprotective drug?',
    reassessmentOptions: [
      {
        id: 'iv_calcium_gluconate_first_then_insulin_dextrose',
        isCorrect: true,
        labelFa:
          'تزریق فوری کلسیم گلوکونات وریدی برای تثبیت غشای میوکارد (اثر در ۱–۳ دقیقه) و بلافاصله شیفت داخل‌سلولی پتاسیم با انسولین + دکستروز و آلبوترول نبولایز',
        labelEn:
          'Immediate IV calcium gluconate to stabilize myocardial membrane threshold (onset 1–3 min), followed immediately by IV insulin + dextrose and nebulized albuterol to shift K⁺ intracellularly',
        rationaleFa:
          'دقیق است! کلسیم وریدی ظرف چند ثانیه تا ۳ دقیقه قلب را از فیبریلاسیون بطنی نجات می‌دهد تا فرصت اثرگذاری انسولین-دکستروز و دفع کلیوی/دیالیز فراهم شود.',
        rationaleEn:
          'Correct! IV calcium stabilizes myocardial excitability within minutes, buying critical time for insulin-dextrose intracellular shift and renal/dialytic clearance.',
      },
      {
        id: 'oral_kayexalate_alone_no_calcium',
        isCorrect: false,
        labelFa:
          'تجویز پودر رزین خوراکی به‌تنهایی و صبر ۴ ساعته بدون تزریق کلسیم وریدی',
        labelEn:
          'Give oral potassium-binding resin alone and wait 4 hours without IV calcium',
        rationaleFa:
          'رزین‌های گوارشی ساعت‌ها زمان می‌برند و در حضور QRS پهن، عدم تزریق کلسیم فوری به ایست قلبی منتهی می‌شود.',
        rationaleEn:
          'Enteral binders take hours—withholding IV calcium during QRS widening risks immediate cardiac arrest.',
      },
      {
        id: 'close_fasciotomy_wounds_tightly_now',
        isCorrect: false,
        labelFa:
          'بخیه بستن سفت و فوری زخم‌های فاشیوتومی برای جلوگیری از خروج پتاسیم',
        labelEn:
          'Tightly suture the fasciotomy incisions closed to trap potassium in the leg',
        rationaleFa:
          'زخم‌های فاشیوتومی باید باز بمانند (با پانسمان مرطوب یا وکیوم VAC) و تا فروکش کردن تورم در روزهای بعد بسته نشوند.',
        rationaleEn:
          'Fasciotomy wounds must stay open (moist dressing or negative-pressure wound therapy) for delayed closure once edema resolves.',
      },
    ],
    pearlFa:
      'قانون طلایی سندرم لهیدگی و کمپارتمان: منتظر از بین رفتن نبض نمانید؛ ΔP ≤ 30 mmHg فرمان فاشیوتومی کامل هر ۴ کمپارتمان است، هم‌زمان شستشوی بدون پتاسیم و کلسیم محافظ قلب را آماده کنید.',
    pearlEn:
      'Crush & compartment golden rule: never wait for pulselessness—ΔP ≤ 30 mmHg mandates complete 4-compartment fasciotomy paired with K⁺-free crystalloid washout and immediate IV calcium readiness.',
  },

  pelvic_ring_retroperitoneal: {
    id: 'pelvic_ring_retroperitoneal',
    code: 'TRM-05',
    index: 4,
    category: 'hemorrhagic_shock',
    primarySystem: 'skeletal',
    targetAnatomyId: 'pelvis',
    targetScale: 'macro',
    titleFa: 'شکستگی ناپایدار کتاب‌باز لگن و خونریزی رتروپریتوئن (SBP 72 · BD 9.4)',
    titleEn: 'Open-Book Pelvic Ring Fracture & Retroperitoneal Hemorrhage (SBP 72, BD 9.4)',
    subtitleFa: 'بستن بایندر لگنی روی تروکانتر بزرگ + آنژیوامبولیزاسیون و احیای مجاز (SBP 85–100)',
    subtitleEn: 'Greater-Trochanter Pelvic Binder + Angioembolization & Permissive SBP (85–100 mmHg)',
    patientProfileFa:
      'مرد ۲۷ ساله · تصادف موتورسیکلت · شکستگی APC-III لگن · FAST منفی · SBP 72 · کمبود باز (BD) 9.4',
    patientProfileEn:
      '27-year-old Male · Motorcycle Crash · Open-Book APC-III Pelvis · FAST Negative · SBP 72 · Base Deficit 9.4',
    clinicalSummaryFa:
      'موتورسوار ۲۷ ساله پس از برخورد شاخ‌به‌شاخ با دیاستاز ۵ سانتی‌متری سمفیزیس پوبیس (شکستگی ناپایدار کتاب‌باز APC-III)، سونوگرافی FAST شکمی منفی (نبود خون آزاد صفاقی)، فشار سیستولیک ۷۲ mmHg، ضربان قلب ۱۳۴ و کمبود باز شریانی (Base Deficit) برابر ۹٫۴ mEq/L در اتاق تروما است.',
    clinicalSummaryEn:
      '27-year-old motorcyclist presents after a head-on crash with 5 cm pubic symphysis diastasis (APC-III open-book pelvic fracture), negative abdominal FAST, SBP 72 mmHg, HR 134 bpm, and arterial base deficit 9.4 mEq/L.',
    telemetryValues: [
      {
        id: 'sbp',
        labelFa: 'فشار سیستولیک (SBP)',
        labelEn: 'Systolic BP (SBP)',
        value: '72',
        unit: 'mmHg',
        reference: '85–100',
        status: 'critical',
      },
      {
        id: 'bd',
        labelFa: 'کمبود باز شریانی (BD)',
        labelEn: 'Arterial Base Deficit',
        value: '9.4',
        unit: 'mEq/L',
        reference: '1.0–4.0',
        status: 'critical',
      },
      {
        id: 'fast',
        labelFa: 'سونوگرافی شکمی FAST',
        labelEn: 'Abdominal FAST',
        value: 'NEG',
        unit: '',
        reference: 'Retroperit.',
        status: 'caution',
      },
      {
        id: 'diastasis',
        labelFa: 'بازشدگی سمفیزیس پوبیس',
        labelEn: 'Symphysis Diastasis',
        value: '5.0',
        unit: 'cm',
        reference: '< 0.5',
        status: 'critical',
      },
    ],
    interpretationPromptFa:
      'در شکستگی کتاب‌باز لگن با شوک هموراژیک و FAST منفی، منشأ اصلی خونریزی کجاست و محل دقیق قرارگیری بایندر لگنی (Pelvic Binder) کجاست؟',
    interpretationPromptEn:
      'In an open-book pelvic fracture with shock and a negative FAST, what is the primary bleeding source and exact anatomic landmark for pelvic binder placement?',
    interpretationOptions: [
      {
        id: 'retroperitoneal_venous_plexus_and_greater_trochanters',
        isCorrect: true,
        labelFa:
          'خونریزی عمدتاً از شبکه وریدی پره‌ساکرال/استخوانی و شاخه‌های شریان ایلیاک داخلی در فضای رتروپریتوئن (پشت صفاق) است؛ بایندر لگنی باید دقیقاً روی «تروکانترهای بزرگ فمور» بسته شود تا حجم لگن کاهش و تامپوناد مکانیکی ایجاد شود',
        labelEn:
          'Hemorrhage stems primarily from the presacral venous plexus, cancellous bone, and internal iliac branches in the retroperitoneum; the pelvic binder must be centered directly over the greater trochanters to close pelvic volume and tamponade bleeding',
        rationaleFa:
          'دقیق است! فضای رتروپریتوئن می‌تواند بیش از ۴ لیتر خون را پنهان کند (در حالی که FAST صفاقی منفی است)؛ بستن بایندر روی تروکانتر بزرگ و چرخش داخلی پاها حجم لگن را فوری می‌بندد.',
        rationaleEn:
          'Exact! The retroperitoneum can hide > 4 L of blood despite a negative intraperitoneal FAST; centering the binder over the greater trochanters immediately reduces pelvic volume and restores tamponade.',
      },
      {
        id: 'place_binder_high_on_iliac_crests_and_rock_pelvis',
        isCorrect: false,
        labelFa:
          'بایندر را بالا روی ستیغ‌های ایلیاک (کمر) ببندید و برای بررسی ثبات، لگن را چندین بار محکم تکان دهید',
        labelEn:
          'Strap the binder high over the iliac crests and repeatedly rock the pelvis to test mechanical instability',
        rationaleFa:
          'بستن بایندر روی ستیغ ایلیاک لگن را بازتر می‌کند و تکان دادن مکرر لگن (Pelvic Rocking) لخته‌های شکننده وریدی را پاره کرده و خونریزی کشنده می‌دهد!',
        rationaleEn:
          'High placement over the iliac crests worsens pelvic opening, and repeated pelvic rocking shears fragile venous clots.',
      },
      {
        id: 'negative_fast_means_no_internal_hemorrhage',
        isCorrect: false,
        labelFa:
          'منفی بودن FAST به‌معنای نبود خونریزی داخلی است و افت فشار صرفاً به‌علت درد است',
        labelEn:
          'A negative FAST proves there is no significant internal bleeding and hypotension is purely from pain',
        rationaleFa:
          'FAST فضای رتروپریتوئن را ارزیابی نمی‌کند! در شکستگی ناپایدار لگن، FAST منفی همراه با شوک نشانه خونریزی انبوه رتروپریتوئن است.',
        rationaleEn:
          'FAST does not visualize the retroperitoneum—negative FAST with shock in APC-III fracture points straight to massive retroperitoneal bleeding.',
      },
    ],
    strategyPromptFa:
      'کدام مسیر درمانی فوری استاندارد طلایی مدیریت شکستگی ناپایدار لگن با FAST منفی و شوک هموراژیک پایدار است؟',
    strategyPromptEn:
      'Select the gold-standard immediate management pathway for an unstable open-book pelvic fracture with negative FAST and persistent shock:',
    strategyOptions: [
      {
        id: 'trochanteric_binder_blood_resus_and_angio_or_ppp',
        isCorrect: true,
        labelFa:
          'بستن فوری بایندر لگنی روی تروکانتر بزرگ + فعال‌سازی احیای خون متعادل با هدف فشار مجاز (SBP 85–100) + اعزام فوری برای آنژیوامبولیزاسیون شریان ایلیاک داخلی (یا پکینگ پره‌پریتوئن لگنی در صورت ناپایداری شدید)',
        labelEn:
          'Immediate greater-trochanter pelvic binder + balanced blood resuscitation targeting permissive SBP 85–100 mmHg + urgent interventional angioembolization (or preperitoneal pelvic packing if too unstable for IR)',
        rationaleFa:
          'انتخاب طلایی! ترکیب بایندر تروکانتریک، احیای کنترل آسیب و آنژیوامبولیزاسیون/پکینگ لگنی هر دو منبع خونریزی وریدی و شریانی رتروپریتوئن را مهار می‌کند.',
        rationaleEn:
          'Gold standard! Trochanteric binding, damage-control blood resuscitation, and urgent angioembolization or preperitoneal packing control both venous and arterial pelvic hemorrhage.',
      },
      {
        id: 'emergent_exploratory_laparotomy_open_retroperitoneum',
        isCorrect: false,
        labelFa:
          'لاپاراتومی فوری و باز کردن عمدی هماتوم رتروپریتوئن لگن برای پیدا کردن تک‌تک وریدها',
        labelEn:
          'Emergent laparotomy to intentionally open the pelvic retroperitoneal hematoma and search for individual veins',
        rationaleFa:
          'باز کردن هماتوم رتروپریتوئن لگنی تامپوناد طبیعی را از بین می‌برد و خونریزی غیرقابل کنترل از شبکه وریدی پره‌ساکرال با مرگ‌ومیر بسیار بالا ایجاد می‌کند!',
        rationaleEn:
          'Opening a pelvic retroperitoneal hematoma releases vital tamponade and triggers uncontrollable presacral venous exsanguination.',
      },
      {
        id: 'blind_foley_catheter_through_blood_at_meatus',
        isCorrect: false,
        labelFa:
          'تعبیه اجباری سوند فولی حتی در صورت وجود خون در مه‌آی مجرا بدون انجام اورتروگرافی و بدون بایندر لگنی',
        labelEn:
          'Force a Foley catheter despite blood at the urethral meatus and skip the pelvic binder',
        rationaleFa:
          'خون در مه‌آی مجرا در شکستگی لگن نشانه پارگی احتمالی مجرای ادرار است و سونداژ کور می‌تواند پارگی نسبی را کامل کند؛ نخست بایندر و سپس اورتروگرافی رتروگراد (RUG) لازم است.',
        rationaleEn:
          'Blood at the meatus signals potential urethral injury—blind catheterization can convert a partial tear into complete disruption; apply the binder first and obtain a retrograde urethrogram.',
      },
    ],
    titration: {
      modeLabelFa:
        'تیتر هم‌زمان تامپوناد مکانیکی/آنژیوامبولیزاسیون لگن و احیای خون مجاز (SBP 85–100 بدون جدا شدن لخته + کاهش کمبود باز)',
      modeLabelEn:
        'Dual Titration: Trochanteric Binder & Angioembolization Control + Permissive Blood Resuscitation (SBP 85–100 & Base Deficit)',
      primaryMetricLabelFa: 'فشار سیستولیک ۱۲h (SBP)',
      primaryMetricLabelEn: '12h Systolic BP',
      primaryMetricShort: 'SBP',
      primaryMetricUnit: 'mmHg',
      primaryMetricDecimals: 0,
      primaryAxisMin: 60,
      primaryAxisMax: 135,
      primaryAxisMid: 98,
      baselinePrimaryMetric: 72,
      secondaryMetricLabelFa: 'کمبود باز ۱۲h (Base Deficit)',
      secondaryMetricLabelEn: '12h Arterial Base Deficit',
      secondaryMetricShort: 'BD',
      secondaryMetricUnit: 'mEq/L',
      secondaryMetricDecimals: 1,
      secondaryAxisMin: 0.0,
      secondaryAxisMax: 12.0,
      secondaryAxisMid: 6.0,
      baselineSecondaryMetric: 9.4,
      clinicalIndexLabelFa: 'تامپوناد لگن و شوک',
      clinicalIndexLabelEn: 'Pelvic Tamponade Status',
      primaryControl: {
        labelFa: 'مهار بایندر تروکانتریک و آنژیوامبولیزاسیون',
        labelEn: 'Trochanteric Binder & Angio Control',
        unit: '%',
        min: 0,
        max: 100,
        step: 10,
        initial: 0,
        targetMin: 80,
        targetMax: 100,
        optimal: 90,
        decimals: 0,
      },
      secondaryControl: {
        labelFa: 'تزریق خون متعادل مجاز (PRBC/FFP)',
        labelEn: 'Permissive Blood Resuscitation',
        unit: 'units',
        min: 0,
        max: 8,
        step: 1,
        initial: 0,
        targetMin: 3,
        targetMax: 5,
        optimal: 4,
        decimals: 0,
      },
      targetPrimaryMin: 85,
      targetPrimaryMax: 100,
      targetSecondaryMin: 1.0,
      targetSecondaryMax: 4.0,
      targetGoalFa:
        'تثبیت SBP در پنجره مجاز ۸۵–۱۰۰ mmHg با تامپوناد تروکانتریک/آنژیو ≥ 80% + احیای متعادل ۳–۵ واحد خون تا کمبود باز (BD) به زیر 4.0 mEq/L کاهش یابد',
      targetGoalEn:
        'Hold permissive SBP at 85–100 mmHg using ≥ 80% trochanteric binder/angio control plus 3–5 balanced blood units to clear arterial base deficit below 4.0 mEq/L',
      lowPrimaryNoteFa:
        'شوک هموراژیک رتروپریتوئن فعال (SBP < 85)! بدون بستن محکم بایندر روی تروکانتر بزرگ (≥ 80%) و جایگزینی خون متعادل، خونریزی لگنی فشار را پایین نگه می‌دارد.',
      lowPrimaryNoteEn:
        'Active retroperitoneal shock (SBP < 85 mmHg)! Apply full trochanteric binder/angio control (≥ 80%) and balanced blood resuscitation to restore perfusion.',
      targetNoteFa:
        'هموستاز طلایی لگن! حجم لگن بسته و امبولیزه شده، SBP در پنجره مجاز ۸۵–۱۰۰ بدون جدا شدن لخته پایدار است و کمبود باز (BD) رو به نرمال‌شدن است.',
      targetNoteEn:
        'Optimal pelvic hemorrhage control! Pelvic volume is tamponaded and embolized, SBP sits safely in the 85–100 permissive window, and base deficit has cleared.',
      highPrimaryNoteFa:
        'هشدار فشار بیش‌ازحد و پاره شدن لخته رتروپریتوئن (SBP > 100)! حجم تزریق را مهار کنید تا خونریزی شریانی لگن دوباره باز نشود.',
      highPrimaryNoteEn:
        'Clot-dislodging hypertension (SBP > 100 mmHg)! Avoid over-transfusion that pops fragile retroperitoneal clots before definitive pelvic fixation.',
      lowSecondaryNoteFa:
        'کمبود باز کاملاً پاکسازی شده است؛ احیای خون را در بازه هدف نگه دارید.',
      lowSecondaryNoteEn:
        'Base deficit is fully cleared; maintain balanced resuscitation without overshoot.',
      highSecondaryNoteFa:
        'هیپوپرفیوژن بافتی و اسیدوز لاکتیک شدید (BD > 4.0 mEq/L)! کنترل منبع لگنی (بایندر/آنژیو ≥ 80%) و احیای خون کافی برای جبران بدهی اکسیژن بافتی ضروری است.',
      highSecondaryNoteEn:
        'Persistent occult shock (Base Deficit > 4.0 mEq/L)! Achieve ≥ 80% pelvic binder/angio control and 3–5 balanced blood units to repay tissue oxygen debt.',
      extraHazardNoteFa:
        'هشدار لگن ناپایدار! مهار مکانیکی/آنژیو < 70% نشت رتروپریتوئن را باز می‌گذارد و تزریق خون > 6 واحد بدون مهار، خطر پاره شدن لخته (SBP > 100) و رقیق‌سازی دارد.',
      extraHazardNoteEn:
        'Pelvic trauma guardrail! Mechanical/angio control < 70% leaves retroperitoneal hemorrhage active, while > 6 units risks clot-popping hypertension.',
    },
    reassessmentPromptFa:
      'پس از تثبیت اولیه با بایندر تروکانتریک و آنژیوامبولیزاسیون، مهم‌ترین مراقبت پوستی-ارتوپدی در ۲۴ ساعت اول چیست؟',
    reassessmentPromptEn:
      'Following initial trochanteric binding and successful angioembolization, what is the critical 24-hour orthopedic & nursing safety step?',
    reassessmentOptions: [
      {
        id: 'transition_to_definitive_external_fixation_prevent_binder_necrosis',
        isCorrect: true,
        labelFa:
          'برنامه‌ریزی برای تبدیل بایندر به فیکساتور خارجی/تثبیت قطعی ارتوپدی ظرف ۲۴ ساعت (جهت پیشگیری از نکروز فشاری پوست روی تروکانترها) + پایش سریالی لاکتات، BD و هموگلوبین',
        labelEn:
          'Transition from temporary binder to definitive orthopedic fixation/ex-fix within 24 hours (to prevent trochanteric pressure-necrosis skin breakdown) alongside serial base deficit and hemoglobin checks',
        rationaleFa:
          'دقیق است! بایندر لگنی ابزاری نجات‌بخش اما موقت است؛ ماندن طولانی (> 24–36h) باعث نکروز شدید پوستی روی تروکانتر بزرگ می‌شود.',
        rationaleEn:
          'Correct! A pelvic binder is a life-saving bridge—leaving it tight beyond 24–36 hours causes severe trochanteric pressure necrosis.',
      },
      {
        id: 'keep_pelvic_binder_tight_for_3_weeks',
        isCorrect: false,
        labelFa:
          'نگه داشتن بایندر لگنی با حداکثر کشش به مدت ۳ هفته تا جوش خوردن کامل استخوان لگن',
        labelEn:
          'Leave the pelvic binder cinched tight for 3 weeks until full bone healing occurs',
        rationaleFa:
          'فشار مداوم بایندر طی چند روز باعث نکروز عمقی پوست و عفونت شدید زخم روی تروکانترها می‌شود.',
        rationaleEn:
          'Prolonged binder compression causes full-thickness skin necrosis and severe pelvic soft-tissue infection.',
      },
      {
        id: 'remove_binder_immediately_before_ortho_fixation_in_shock',
        isCorrect: false,
        labelFa:
          'باز کردن ناگهانی بایندر ۱۰ دقیقه پس از امبولیزاسیون بدون تثبیت ارتوپدی در حالی که لاکتات هنوز بالاست',
        labelEn:
          'Abruptly release the binder 10 minutes after embolization without orthopedic stabilization while lactate remains elevated',
        rationaleFa:
          'باز کردن زودهنگام بایندر پیش از تثبیت همودینامیک و فیکساسیون، حجم لگن را ناگهان باز کرده و شوک مجدد ایجاد می‌کند.',
        rationaleEn:
          'Premature binder release re-expands pelvic volume and can trigger abrupt recurrent hemorrhagic collapse.',
      },
    ],
    pearlFa:
      'قانون طلایی شکستگی کتاب‌باز لگن: FAST منفی خونریزی رتروپریتوئن را رد نمی‌کند؛ بایندر را دقیقاً روی «تروکانتر بزرگ» ببندید، لگن را تکان ندهید، SBP را در ۸۵–۱۰۰ نگه دارید و سریعاً آنژیوامبولیزاسیون/پکینگ انجام دهید.',
    pearlEn:
      'Open-book pelvis golden rule: negative FAST never rules out retroperitoneal bleeding—center the binder on the greater trochanters, never rock the pelvis, hold permissive SBP 85–100, and move fast to angioembolization/packing.',
  },
};

export const TRAUMA_BURNS_CASE_LIST: readonly TraumaBurnsCaseSpec[] =
  TRAUMA_BURNS_CASE_IDS.map((id) => TRAUMA_BURNS_CASES[id]);

export function getTraumaBurnsCaseSpec(
  caseId: TraumaBurnsCaseId,
): TraumaBurnsCaseSpec {
  return TRAUMA_BURNS_CASES[caseId];
}

export function createInitialClinicalTraumaBurnsState(): ClinicalTraumaBurnsState {
  return {
    view: 'hub',
    activeCaseId: null,
    activeRun: null,
    lastResult: null,
    caseResults: {},
  };
}

function roundTo(value: number, decimals: number): number {
  if (!Number.isFinite(value)) return 0;
  const factor = 10 ** Math.max(0, Math.min(4, Math.floor(decimals)));
  return Math.round(value * factor) / factor;
}

function clampControlValue(
  spec: TraumaBurnsControlSpec,
  rawValue: number,
): number {
  if (!Number.isFinite(rawValue)) return spec.initial;
  const clamped = Math.min(spec.max, Math.max(spec.min, rawValue));
  const safeStep = spec.step > 0 ? spec.step : 1;
  const snapped =
    spec.min + Math.round((clamped - spec.min) / safeStep) * safeStep;
  return roundTo(Math.min(spec.max, Math.max(spec.min, snapped)), spec.decimals);
}

/**
 * Deterministic coupled 12-hour Trauma, Burns & Hemorrhagic Resuscitation physics:
 * - TRM-01: 1:1:1 MTP permissive MAP (65–78) vs clot pop-off & citrate-hypocalcemia INR trap
 * - TRM-02: Parkland LR UOP titration (0.50–1.00) vs Fluid Creep abdominal compartment syndrome (IAP)
 * - TRM-03: Controlled pleural suction (−15 to −25) vs Re-Expansion Pulmonary Edema (REPE) & volume MAP
 * - TRM-04: Complete 4-compartment fasciotomy (ΔP ≥ 35) vs reperfusion K⁺ surge & crystalloid washout
 * - TRM-05: Trochanteric pelvic binder/angio control + permissive SBP (85–100) vs base-deficit clearance
 */
export function simulateTraumaBurnsTelemetry(
  spec: TraumaBurnsCaseSpec,
  rawPrimary: number,
  rawSecondary: number,
): TraumaBurnsTelemetrySimulation {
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
  let clinicalIndexText = 'Monitoring';
  let extraHazard = false;

  if (spec.id === 'massive_hemorrhage_mtp') {
    // Primary: Balanced 1:1:1 MTP units (0..12, opt 6)
    // Secondary: IV Calcium Gluconate + TXA/Warming (0..8 g, opt 4)
    const clotStability = Math.min(1, secondaryControlValue / 4);
    const bleedLeak = (1 - clotStability) * 9;

    predictedPrimaryMetric = roundTo(
      Math.max(
        42,
        Math.min(102, 48 + primaryControlValue * 4.5 - bleedLeak),
      ),
      0,
    );
    // At opt (6, 4): 48 + 27 - 0 = 75 mmHg (target 65–78)

    const citrateTrap =
      primaryControlValue >= 4 && secondaryControlValue < 3
        ? (3 - secondaryControlValue) * 0.28
        : 0;
    const dilutionalPenalty =
      primaryControlValue > 9 ? (primaryControlValue - 9) * 0.14 : 0;
    const hypercalcemiaPenalty =
      secondaryControlValue > 6 ? (secondaryControlValue - 6) * 0.12 : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(
        0.85,
        Math.min(
          2.55,
          2.1 -
            Math.min(8, primaryControlValue) * 0.08 -
            Math.min(5, secondaryControlValue) * 0.11 +
            citrateTrap +
            dilutionalPenalty +
            hypercalcemiaPenalty,
        ),
      ),
      2,
    );
    // At opt (6, 4): 2.10 - 0.48 - 0.44 = 1.18 (target 1.00–1.35)

    clinicalIndexText =
      citrateTrap > 0
        ? 'CITRATE iCa²⁺ TRAP!'
        : predictedPrimaryMetric > 78
          ? 'CLOT POP-OFF!'
          : secondaryControlValue > 6
            ? 'HYPERCALCEMIA!'
            : predictedPrimaryMetric >= 65 &&
                predictedPrimaryMetric <= 78 &&
                predictedSecondaryMetric <= 1.35 &&
                secondaryControlValue >= 3
              ? 'DCR Hemostasis'
              : 'Lethal Triad!';
    extraHazard =
      secondaryControlValue < 3 ||
      secondaryControlValue > 6 ||
      primaryControlValue > 9;
  } else if (spec.id === 'major_thermal_burn_parkland') {
    // Primary: Lactated Ringer rate (200..1400 mL/h, opt 700)
    // Secondary: 5% Albumin Colloid & Escharotomy Rescue (0..100%, opt 60)
    const oncoticSupport = Math.min(1, secondaryControlValue / 60);
    const acsRenalCompression =
      primaryControlValue > 900 ? (primaryControlValue - 900) * 0.0005 : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(
        0.05,
        Math.min(
          1.75,
          0.05 +
            primaryControlValue * 0.00088 +
            oncoticSupport * 0.16 -
            acsRenalCompression,
        ),
      ),
      2,
    );
    // At opt (700, 60): 0.05 + 0.616 + 0.16 = 0.83 mL/kg/h (target 0.50–1.00)

    const fluidCreep = Math.max(0, primaryControlValue - 700) * 0.022;
    const colloidDecongestion = Math.min(80, secondaryControlValue) * 0.075;
    const colloidOverload =
      secondaryControlValue > 85 ? (secondaryControlValue - 85) * 0.25 : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(
        6,
        Math.min(
          31,
          14 +
            (primaryControlValue - 200) * 0.006 +
            fluidCreep -
            colloidDecongestion +
            colloidOverload,
        ),
      ),
      0,
    );
    // At opt (700, 60): 14 + 3 - 4.5 = 12.5 -> 13 mmHg (target 8–16)

    clinicalIndexText =
      predictedSecondaryMetric >= 20
        ? 'ACS · IAP ≥ 20!'
        : primaryControlValue > 900
          ? 'FLUID CREEP!'
          : secondaryControlValue < 40
            ? 'CAPILLARY LEAK!'
            : secondaryControlValue > 85
              ? 'COLLOID OVERLOAD!'
              : predictedPrimaryMetric >= 0.5 &&
                  predictedPrimaryMetric <= 1.0 &&
                  predictedSecondaryMetric <= 16
                ? 'UOP-Guided Burn'
                : 'Burn Shock!';
    extraHazard =
      primaryControlValue > 900 ||
      secondaryControlValue < 40 ||
      secondaryControlValue > 85;
  } else if (spec.id === 'tension_hemopneumothorax') {
    // Primary: Pleural Negative Suction (0..40 cmH2O, opt 20)
    // Secondary: Autotransfusion & Balanced Volume (0..45 mL/kg, opt 20)
    const repePenalty =
      primaryControlValue > 25 ? (primaryControlValue - 25) * 9.5 : 0;
    const edemaVolumePenalty =
      secondaryControlValue > 30 ? (secondaryControlValue - 30) * 5.2 : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(
        105,
        Math.min(
          410,
          132 +
            Math.min(25, primaryControlValue) * 8.4 +
            Math.min(25, secondaryControlValue) * 1.4 -
            repePenalty -
            edemaVolumePenalty,
        ),
      ),
      0,
    );
    // At opt (20, 20): 132 + 168 + 28 = 328 mmHg (target 260–380)

    const tensionDrag =
      primaryControlValue < 15 ? (15 - primaryControlValue) * 1.15 : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(
        44,
        Math.min(
          102,
          52 +
            Math.min(20, primaryControlValue) * 0.65 +
            secondaryControlValue * 0.62 -
            tensionDrag,
        ),
      ),
      0,
    );
    // At opt (20, 20): 52 + 13 + 12.4 = 77 mmHg (target 68–84)

    clinicalIndexText =
      primaryControlValue > 25
        ? 'REPE EDEMA!'
        : primaryControlValue < 15
          ? 'TENSION SHOCK!'
          : secondaryControlValue > 30
            ? 'VOLUME OVERLOAD!'
            : predictedPrimaryMetric >= 260 &&
                predictedSecondaryMetric >= 68 &&
                predictedSecondaryMetric <= 84
              ? 'Lung Re-Expanded'
              : 'Hypoxemic Shock';
    extraHazard =
      primaryControlValue < 15 ||
      primaryControlValue > 25 ||
      secondaryControlValue < 15 ||
      secondaryControlValue > 30;
  } else if (spec.id === 'crush_compartment_syndrome') {
    // Primary: Fasciotomy Compartments Released (0..4, opt 4)
    // Secondary: K+-Free Crystalloid Washout (0..500 mL/h, opt 250)
    const fluidSwellingDrag =
      primaryControlValue < 4 && secondaryControlValue > 200
        ? (secondaryControlValue - 200) * 0.035
        : 0;

    predictedPrimaryMetric = roundTo(
      Math.max(
        8,
        Math.min(
          66,
          16 +
            primaryControlValue * 8.2 +
            Math.min(300, secondaryControlValue) * 0.018 -
            fluidSwellingDrag,
        ),
      ),
      0,
    );
    // At opt (4, 250): 16 + 32.8 + 4.5 = 53 mmHg (target 35–60)

    const reperfusionSurge =
      primaryControlValue >= 3 && secondaryControlValue < 150
        ? (150 - secondaryControlValue) * 0.008
        : 0;
    const missedNecrosisK =
      primaryControlValue < 4 ? (4 - primaryControlValue) * 0.28 : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(
        3.2,
        Math.min(
          7.1,
          5.9 -
            Math.min(350, secondaryControlValue) * 0.0062 +
            reperfusionSurge +
            missedNecrosisK,
        ),
      ),
      1,
    );
    // At opt (4, 250): 5.9 - 1.55 = 4.4 mEq/L (target 3.8–4.8)

    clinicalIndexText =
      primaryControlValue < 4
        ? 'MISSED COMPARTMENT!'
        : reperfusionSurge > 0
          ? 'REPERFUSION K⁺!'
          : secondaryControlValue > 350
            ? 'PULMONARY EDEMA!'
            : predictedPrimaryMetric >= 35 &&
                predictedSecondaryMetric >= 3.8 &&
                predictedSecondaryMetric <= 4.8
              ? 'Limb Salvaged'
              : 'Crush Crisis!';
    extraHazard =
      primaryControlValue < 4 ||
      secondaryControlValue < 150 ||
      secondaryControlValue > 350;
  } else {
    // pelvic_ring_retroperitoneal
    // Primary: Trochanteric Binder & Angio Control (0..100%, opt 90)
    // Secondary: Permissive Blood Resuscitation (0..8 units, opt 4)
    const pelvicTamponade = primaryControlValue / 100;
    const uncontrolledLeak = (1 - pelvicTamponade) * 14;

    predictedPrimaryMetric = roundTo(
      Math.max(
        62,
        Math.min(
          132,
          72 +
            pelvicTamponade * 11 +
            secondaryControlValue * 3.8 -
            uncontrolledLeak,
        ),
      ),
      0,
    );
    // At opt (90, 4): 72 + 9.9 + 15.2 - 1.4 = 96 mmHg (target 85–100)

    const popOffPenalty =
      predictedPrimaryMetric > 102 ? (predictedPrimaryMetric - 102) * 0.22 : 0;

    predictedSecondaryMetric = roundTo(
      Math.max(
        0.5,
        Math.min(
          11.8,
          9.4 -
            pelvicTamponade * 3.8 -
            Math.min(5, secondaryControlValue) * 0.9 +
            popOffPenalty,
        ),
      ),
      1,
    );
    // At opt (90, 4): 9.4 - 3.42 - 3.6 = 2.4 mEq/L (target 1.0–4.0)

    clinicalIndexText =
      primaryControlValue < 70
        ? 'OPEN PELVIC LEAK!'
        : predictedPrimaryMetric > 100
          ? 'CLOT POP-OFF!'
          : secondaryControlValue > 6
            ? 'OVER-TRANSFUSED!'
            : predictedPrimaryMetric >= 85 &&
                predictedPrimaryMetric <= 100 &&
                predictedSecondaryMetric <= 4.0
              ? 'Pelvis Tamponaded'
              : 'Retroperit. Shock!';
    extraHazard =
      primaryControlValue < 70 ||
      secondaryControlValue < 3 ||
      secondaryControlValue > 6;
  }

  let primaryZone: TraumaPrimaryZone = 'target';
  if (predictedPrimaryMetric < spec.titration.targetPrimaryMin) {
    primaryZone = 'low_hazard';
  } else if (predictedPrimaryMetric > spec.titration.targetPrimaryMax) {
    primaryZone = 'high_hazard';
  }

  let secondaryZone: TraumaSecondaryZone = 'target';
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
    organUnstable,
    isWithinSafeWindow,
    precisionPercent,
    primaryPoints,
    secondaryPoints,
  };
}

export function openTraumaBurnsCase(
  state: ClinicalTraumaBurnsState,
  caseId: TraumaBurnsCaseId,
): ClinicalTraumaBurnsState {
  const spec = getTraumaBurnsCaseSpec(caseId);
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

export function submitTraumaBurnsInterpretation(
  state: ClinicalTraumaBurnsState,
  optionId: string,
): ClinicalTraumaBurnsState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'interpretation') {
    return state;
  }

  const spec = getTraumaBurnsCaseSpec(run.caseId);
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

export function submitTraumaBurnsStrategy(
  state: ClinicalTraumaBurnsState,
  optionId: string,
): ClinicalTraumaBurnsState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'strategy') {
    return state;
  }

  const spec = getTraumaBurnsCaseSpec(run.caseId);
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

export function setTraumaBurnsPrimary(
  state: ClinicalTraumaBurnsState,
  rawValue: number,
): ClinicalTraumaBurnsState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getTraumaBurnsCaseSpec(run.caseId);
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

export function setTraumaBurnsSecondary(
  state: ClinicalTraumaBurnsState,
  rawValue: number,
): ClinicalTraumaBurnsState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getTraumaBurnsCaseSpec(run.caseId);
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

export function selectTraumaBurnsReassessment(
  state: ClinicalTraumaBurnsState,
  optionId: string,
): ClinicalTraumaBurnsState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }
  const spec = getTraumaBurnsCaseSpec(run.caseId);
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

export function submitTraumaBurnsStabilization(
  state: ClinicalTraumaBurnsState,
): ClinicalTraumaBurnsState {
  const run = state.activeRun;
  if (state.view !== 'case_active' || !run || run.step !== 'stabilization') {
    return state;
  }

  const spec = getTraumaBurnsCaseSpec(run.caseId);
  const sim = simulateTraumaBurnsTelemetry(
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
          'هر دو کانال تروما و احیا در محدوده ایمن تثبیت شدند! پیش از ثبت نهایی، اقدام پیگیری جراحی-مراقبتی را نیز انتخاب کنید.',
        feedbackEn:
          'Both trauma & resuscitation telemetry channels are inside the safe window! Select the follow-up trauma care protocol before confirming.',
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
  const resuscitationPrecisionPercent = Math.max(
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
    Math.round(resuscitationPrecisionPercent * 1.4) +
    timeBonus -
    totalMistakes * 65;
  const score = Math.max(250, Math.min(1000, rawScore));

  let stars: 1 | 2 | 3 = 1;
  if (totalMistakes === 0 && resuscitationPrecisionPercent >= 85) {
    stars = 3;
  } else if (totalMistakes <= 2 && interpretationAccuracyPercent >= 70) {
    stars = 2;
  }

  const result: TraumaBurnsCaseResult = {
    caseId: run.caseId,
    score,
    stars,
    diagnosticMistakes: run.diagnosticMistakes,
    titrationMistakes: run.titrationMistakes,
    interpretationAccuracyPercent,
    resuscitationPrecisionPercent,
    finalPrimaryValue: sim.predictedPrimaryMetric,
    finalPrimaryLabel: spec.titration.primaryMetricShort,
    finalPrimaryUnit: spec.titration.primaryMetricUnit,
    finalSecondaryValue: sim.predictedSecondaryMetric,
    finalSecondaryLabel: spec.titration.secondaryMetricShort,
    finalSecondaryUnit: spec.titration.secondaryMetricUnit,
    elapsedSeconds: run.elapsedSeconds,
  };

  const prevBest = state.caseResults[run.caseId];
  const mergedBest: TraumaBurnsCaseResult =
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

export function tickTraumaBurnsCase(
  state: ClinicalTraumaBurnsState,
  deltaSeconds: number,
): ClinicalTraumaBurnsState {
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

export function returnToTraumaBurnsHub(
  state: ClinicalTraumaBurnsState,
): ClinicalTraumaBurnsState {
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

export function openTraumaBurnsCompleteView(
  state: ClinicalTraumaBurnsState,
): ClinicalTraumaBurnsState {
  const summary = computeClinicalTraumaBurnsSummary(state);
  if (!summary.isComplete) return state;
  return {
    ...state,
    view: 'lab_complete',
    activeCaseId: null,
    activeRun: null,
  };
}

export function computeClinicalTraumaBurnsSummary(
  state: ClinicalTraumaBurnsState,
): ClinicalTraumaBurnsSummary {
  const totalCases = TRAUMA_BURNS_CASE_IDS.length;
  const maxStars = totalCases * 3;
  let completedCount = 0;
  let totalStars = 0;
  let totalScore = 0;
  let interpAccSum = 0;
  let resusPrecSum = 0;

  for (const id of TRAUMA_BURNS_CASE_IDS) {
    const res = state.caseResults[id];
    if (res) {
      completedCount += 1;
      totalStars += res.stars;
      totalScore += res.score;
      interpAccSum += res.interpretationAccuracyPercent;
      resusPrecSum += res.resuscitationPrecisionPercent;
    }
  }

  const averageInterpretationAccuracy =
    completedCount > 0 ? Math.round(interpAccSum / completedCount) : 0;
  const averageResuscitationPrecision =
    completedCount > 0 ? Math.round(resusPrecSum / completedCount) : 0;
  const isComplete = completedCount === totalCases;

  let rank: TraumaBurnsRank = 'trauma_intern';
  if (isComplete && totalStars >= 14 && averageInterpretationAccuracy >= 92) {
    rank = 'chief_trauma_surgeon';
  } else if (isComplete && totalStars >= 11) {
    rank = 'trauma_burn_specialist';
  } else if (completedCount >= 3 || totalStars >= 6) {
    rank = 'resuscitation_fellow';
  }

  return {
    completedCount,
    totalCases,
    isComplete,
    totalStars,
    maxStars,
    totalScore,
    averageInterpretationAccuracy,
    averageResuscitationPrecision,
    rank,
  };
}
