import type { SystemId } from '../scene/systemRegistry';

/**
 * Phase 112: Konkoor Experimental Biology League (Grades 10–12)
 * Visual 3D-linked cross-topic challenges ("نکات ترکیبی زیست کنکور") with combo multiplier.
 */

export type KonkoorGrade = '10' | '11' | '12';

export interface KonkoorChallenge {
  id: string;
  grade: KonkoorGrade;
  anatomyId: string;
  systemId: SystemId;
  scale: 'macro' | 'meso' | 'micro';
  questionFa: string;
  questionEn: string;
  optionsFa: readonly [string, string, string, string];
  optionsEn: readonly [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  visualReasonFa: string;
  visualReasonEn: string;
  sourceRefFa: string;
  sourceRefEn: string;
}

export const KONKOOR_CHALLENGES: readonly KonkoorChallenge[] = [
  {
    id: 'k10_heart_valve',
    grade: '10',
    anatomyId: 'heart',
    systemId: 'circulatory',
    scale: 'meso',
    questionFa: 'در لحظه شنیدن صدای اول قلب (پوم)، کدام حالت در دریچه‌های قلب سه‌بعدی دیده می‌شود؟',
    questionEn: 'At the moment of the first heart sound (S1), which valve state occurs in the 3D heart?',
    optionsFa: [
      'بسته شدن ناگهانی دریچه‌های دهلیزی-بطنی (میترال و سه‌لختی)',
      'بسته شدن دریچه‌های سینی آئورتی و ششی',
      'باز شدن هم‌زمان تمام دریچه‌ها در استراحت عمومی',
      'انقباض دهلیزها پیش از ورود خون به بطن‌ها',
    ],
    optionsEn: [
      'Closure of AV valves (mitral and tricuspid)',
      'Closure of aortic and pulmonary semilunar valves',
      'Simultaneous opening of all four valves',
      'Atrial contraction prior to ventricular filling',
    ],
    correctIndex: 0,
    visualReasonFa: 'با شروع انقباض بطن‌ها، فشار خون بطن بالا رفته و دریچه‌های دهلیزی-بطنی را می‌بندد تا خون به دهلیز برنگردد.',
    visualReasonEn: 'Ventricular systole raises pressure, snapping the AV valves shut to prevent backflow.',
    sourceRefFa: 'زیست‌شناسی دهم — فصل ۴ (گردش مواد)',
    sourceRefEn: 'Biology Grade 10 — Ch. 4',
  },
  {
    id: 'k10_alveoli_surfactant',
    grade: '10',
    anatomyId: 'alveoli',
    systemId: 'respiratory',
    scale: 'micro',
    questionFa: 'نقش اصلی سورفاکتانت ترشح‌شده از یاخته‌های نوع دوم در حبابک‌های ریه چیست؟',
    questionEn: 'What is the primary role of surfactant secreted by Type II alveolar cells?',
    optionsFa: [
      'افزایش کشش سطحی آب درون حبابک',
      'کاهش کشش سطحی و جلوگیری از روی‌هم‌خوابیدن حبابک‌ها',
      'انتقال فعال اکسیژن به درون هموگلوبین',
      'تولید مستقیم کربنیک انیدراز در پلاسما',
    ],
    optionsEn: [
      'Increasing alveolar water surface tension',
      'Reducing surface tension to prevent alveolar collapse',
      'Actively pumping oxygen into hemoglobin',
      'Synthesizing plasma carbonic anhydrase',
    ],
    correctIndex: 1,
    visualReasonFa: 'سورفاکتانت بین مولکول‌های آب سطح حبابک قرار می‌گیرد و باز شدن ریه در دم را بسیار آسان می‌کند.',
    visualReasonEn: 'Surfactant disrupts water surface tension, making alveolar inflation effortless.',
    sourceRefFa: 'زیست‌شناسی دهم — فصل ۳ (تبادلات گازی)',
    sourceRefEn: 'Biology Grade 10 — Ch. 3',
  },
  {
    id: 'k10_glomerulus_filtration',
    grade: '10',
    anatomyId: 'glomerulus',
    systemId: 'urinary',
    scale: 'micro',
    questionFa: 'در کلافک (گلومرول) کلیه سالم، کدام ماده به‌طور طبیعی وارد کپسول بومن نمی‌شود؟',
    questionEn: 'In a healthy renal glomerulus, which component normally does NOT filter into Bowman’s capsule?',
    optionsFa: [
      'گلوکز و آمینواسیدها',
      'اوره و یون سدیم',
      'پروتئین‌های درشت پلاسما و یاخته‌های خونی',
      'آب و بیکربنات',
    ],
    optionsEn: [
      'Glucose and amino acids',
      'Urea and sodium ions',
      'Large plasma proteins and blood cells',
      'Water and bicarbonate',
    ],
    correctIndex: 2,
    visualReasonFa: 'غشای پایه و شکاف‌های پودوسیتی مانند صافی دقیق عمل می‌کنند و مانع خروج پروتئین‌های درشت و گلبول‌ها می‌شوند.',
    visualReasonEn: 'The basement membrane and podocyte slits retain large proteins and blood cells.',
    sourceRefFa: 'زیست‌شناسی دهم — فصل ۵ (تنظیم اسمزی)',
    sourceRefEn: 'Biology Grade 10 — Ch. 5',
  },
  {
    id: 'k11_action_potential',
    grade: '11',
    anatomyId: 'action_potential',
    systemId: 'nervous',
    scale: 'micro',
    questionFa: 'در مرحله بالا رفتن منحنی پتانسیل عمل آکسون (دپلاریزاسیون)، کدام کانال‌ها باز می‌شوند؟',
    questionEn: 'During the rapid upstroke (depolarization) of an axon action potential, which channels open?',
    optionsFa: [
      'کانال‌های دریچه‌دار پتاسیمی و خروج K⁺',
      'کانال‌های دریچه‌دار سدیمی و ورود سریع Na⁺ به داخل یاخته',
      'پمپ سدیم-پتاسیم با مصرف دو ATP',
      'کانال‌های نشتی کلر در غشای میلین',
    ],
    optionsEn: [
      'Voltage-gated K⁺ channels causing efflux',
      'Voltage-gated Na⁺ channels causing rapid Na⁺ influx',
      'Na⁺/K⁺-ATPase pump reversing polarity',
      'Chloride leak channels along myelin',
    ],
    correctIndex: 1,
    visualReasonFa: 'ورود ناگهانی یون‌های مثبت سدیم، پتانسیل داخل غشا را از حدود ۷۰- میلی‌ولت به ۳۰+ میلی‌ولت می‌رساند.',
    visualReasonEn: 'Rapid Na⁺ influx flips intracellular potential from ~−70 mV toward +30 mV.',
    sourceRefFa: 'زیست‌شناسی یازدهم — فصل ۱ (تنظیم عصبی)',
    sourceRefEn: 'Biology Grade 11 — Ch. 1',
  },
  {
    id: 'k11_sarcomere_calcium',
    grade: '11',
    anatomyId: 'sarcomere',
    systemId: 'muscular',
    scale: 'micro',
    questionFa: 'در انقباض سارکومر ماهیچه اسکلتی، طول کدام بخش‌ها کوتاه شده و کدام ثابت می‌ماند؟',
    questionEn: 'During skeletal muscle sarcomere contraction, what shortens and what stays constant?',
    optionsFa: [
      'فاصله دو خط Z کوتاه می‌شود، اما طول خود رشته‌های اکتین و میوزین ثابت می‌ماند',
      'رشته‌های میوزین کوتاه می‌شوند و خط Z ثابت می‌ماند',
      'هر دو رشته اکتین و میوزین به نصف طول خود می‌رسند',
      'فقط نوار A کوتاه می‌شود و نوار I بزرگ‌تر می‌شود',
    ],
    optionsEn: [
      'Z-line distance shortens while actin & myosin filament lengths stay constant',
      'Myosin filaments shorten while Z-lines stay fixed',
      'Both actin and myosin shrink by half',
      'Only the A-band shortens while I-band widens',
    ],
    correctIndex: 0,
    visualReasonFa: 'رشته‌های اکتین روی میوزین می‌لغزند؛ خطوط Z به هم نزدیک می‌شوند اما طول واقعی پروتئین‌ها تغییری نمی‌کند.',
    visualReasonEn: 'Actin slides over myosin pulling Z-lines closer without shortening the filaments themselves.',
    sourceRefFa: 'زیست‌شناسی یازدهم — فصل ۳ (دستگاه حرکتی)',
    sourceRefEn: 'Biology Grade 11 — Ch. 3',
  },
  {
    id: 'k12_atp_aerobic',
    grade: '12',
    anatomyId: 'hepatic_lobule',
    systemId: 'digestive',
    scale: 'micro',
    questionFa: 'نکته ترکیبی دوازدهم + دهم: در تنفس هوازی یاخته‌های کبدی، بیشترین مقدار ATP در کدام مرحله تولید می‌شود؟',
    questionEn: 'Cross-topic Grade 12: In aerobic respiration of hepatocytes, where is the most ATP synthesized?',
    optionsFa: [
      'قندکافت (گلیکولیز) در سیتوپلاسم',
      'تخمیر لاکتیکی در نبود اکسیژن',
      'زنجیره انتقال الکترون و اکسایش-فسفریلاسیون در غشای درونی میتوکندری',
      'تبدیل پیرووات به استیل کوآنزیم A',
    ],
    optionsEn: [
      'Glycolysis in the cytosol',
      'Lactic fermentation without oxygen',
      'Electron transport chain & oxidative phosphorylation on inner mitochondrial membrane',
      'Pyruvate oxidation to Acetyl-CoA',
    ],
    correctIndex: 2,
    visualReasonFa: 'شیب پروتون (H⁺) در غشای درونی میتوکندری موتور ATP-سنتاز را می‌چرخاند و بیشترین انرژی یاخته‌ای را می‌سازد.',
    visualReasonEn: 'The inner-membrane proton gradient drives ATP synthase for maximum cellular energy yield.',
    sourceRefFa: 'زیست‌شناسی دوازدهم — فصل ۵ (از ماده به انرژی)',
    sourceRefEn: 'Biology Grade 12 — Ch. 5',
  },
];

export function computeKonkoorRank(score: number): { titleFa: string; titleEn: string } {
  if (score >= 500) return { titleFa: 'رتبه تک‌رقمی زیست‌شهر', titleEn: 'Top-Rank BioPolis Scholar' };
  if (score >= 300) return { titleFa: 'نخبه نکات ترکیبی', titleEn: 'Cross-Topic Ace' };
  if (score >= 150) return { titleFa: 'پژوهشگر پرتلاش', titleEn: 'Rising Bio Explorer' };
  return { titleFa: 'شروع‌کننده لیگ کنکور', titleEn: 'League Challenger' };
}
