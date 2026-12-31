import type { CutawayAxis } from './v2ExpansionStore';

export interface JointAnchorProfile {
  id: string;
  organTarget: string;
  cutawayPreset: CutawayAxis;
  nameFa: string;
  nameEn: string;
  jointTypeFa: string;
  jointTypeEn: string;
  romDegrees: string;
  keyStructuresFa: string;
  keyStructuresEn: string;
  commonInjuryFa: string;
  commonInjuryEn: string;
  preventionTipFa: string;
  preventionTipEn: string;
  accentColor: string;
}

export interface PostureSimulationInput {
  neckTiltDeg: number; // 0 .. 60
  trunkFlexDeg: number; // 0 .. 75
  exerciseMets: number; // 1 .. 14
  durationMin: number; // 1 .. 60
}

export interface PostureSimulationResult {
  cervicalLoadKg: number;
  cervicalRisk: 'optimal' | 'caution' | 'overload';
  lumbarShearN: number;
  lumbarRisk: 'optimal' | 'caution' | 'overload';
  estimatedHeartRate: number;
  estimatedVo2MlKgMin: number;
  atpPcrPct: number;
  glycolyticPct: number;
  oxidativePct: number;
  dominantFiber: 'type1' | 'type2a' | 'type2x';
  fatigueIndex: number; // 0 .. 100
}

export interface WorkoutPreset {
  id: string;
  labelFa: string;
  labelEn: string;
  input: PostureSimulationInput;
  summaryFa: string;
  summaryEn: string;
}

export interface ErgonomicCheckItem {
  id: string;
  promptFa: string;
  promptEn: string;
  fixFa: string;
  fixEn: string;
  organTarget: string;
  xpReward: number;
}

export const JOINT_ANCHOR_CATALOG: readonly JointAnchorProfile[] = [
  {
    id: 'cervical_spine',
    organTarget: 'spine',
    cutawayPreset: 'sagittal',
    nameFa: 'ستون فقرات گردنی (C1–C7)',
    nameEn: 'Cervical Spine (C1–C7)',
    jointTypeFa: 'مفصل غضروفی و محوری',
    jointTypeEn: 'Cartilaginous & Pivot Joint',
    romDegrees: '0°–60°',
    keyStructuresFa: 'مهره‌های اطلس و آکسیس، دیسک‌های بین‌مهره‌ای، عضله ذوزنقه‌ای',
    keyStructuresEn: 'Atlas/Axis vertebrae, intervertebral discs, trapezius',
    commonInjuryFa: 'سندرم گردن پیامکی (Text Neck) و فتق دیسک گردنی',
    commonInjuryEn: 'Text Neck syndrome & cervical disc herniation',
    preventionTipFa: 'صفحه موبایل را هم‌سطح چشم بالا بیاورید و هر ۳۰ دقیقه کشش چانه (Chin Tuck) انجام دهید.',
    preventionTipEn: 'Raise phone screens to eye level and perform gentle chin-tuck resets every 30 minutes.',
    accentColor: '#38bdf8',
  },
  {
    id: 'lumbar_spine',
    organTarget: 'spine',
    cutawayPreset: 'sagittal',
    nameFa: 'ستون فقرات کمری (L1–L5)',
    nameEn: 'Lumbar Spine (L1–L5)',
    jointTypeFa: 'مفصل دیسکی تحمل‌کننده وزن',
    jointTypeEn: 'Weight-Bearing Intervertebral Joint',
    romDegrees: '0°–75°',
    keyStructuresFa: 'هسته پالپوزوس دیسک، عضلات راست‌کننده ستون فقرات، عصب سیاتیک',
    keyStructuresEn: 'Nucleus pulposus, erector spinae, sciatic nerve roots',
    commonInjuryFa: 'بیرون‌زدگی دیسک L4–L5 در بلند کردن اجسام با کمر خمیده',
    commonInjuryEn: 'L4–L5 disc bulge from lifting with a rounded back',
    preventionTipFa: 'برای بلند کردن اجسام از مفصل ران و زانو خم شوید و تنه را نزدیک بار نگه دارید.',
    preventionTipEn: 'Hinge at the hips and knees when lifting, keeping the load close to your center of gravity.',
    accentColor: '#f59e0b',
  },
  {
    id: 'shoulder_rotator',
    organTarget: 'skeleton',
    cutawayPreset: 'coronal',
    nameFa: 'مفصل شانه و روتاتور کاف',
    nameEn: 'Glenohumeral Joint & Rotator Cuff',
    jointTypeFa: 'گوی و کاسه‌ای (پرتحرک‌ترین مفصل)',
    jointTypeEn: 'Ball-and-Socket (Highest Mobility)',
    romDegrees: '0°–180°',
    keyStructuresFa: 'تاندون‌های فوق‌خاری و تحت‌خاری، لابروم گلنوئید، بورس ساب‌آکرومیال',
    keyStructuresEn: 'Supraspinatus/infraspinatus tendons, glenoid labrum, subacromial bursa',
    commonInjuryFa: 'گیرکردگی شانه (Impingement) در حرکات بالای سر بدون گرم‌کردن',
    commonInjuryEn: 'Subacromial impingement from unprimed overhead loading',
    preventionTipFa: 'پیش از تمرین بالاتنه، چرخش خارجی شانه و ثبات کتف را با کش سبک فعال کنید.',
    preventionTipEn: 'Activate scapular stabilizers and external rotators before overhead training.',
    accentColor: '#a78bfa',
  },
  {
    id: 'knee_acl_meniscus',
    organTarget: 'muscles',
    cutawayPreset: 'axial',
    nameFa: 'مفصل زانو (رباط صلیبی و مینیسک)',
    nameEn: 'Knee Joint (ACL & Meniscus)',
    jointTypeFa: 'لولایی اصلاح‌شده با چرخش جزئی',
    jointTypeEn: 'Modified Hinge Joint',
    romDegrees: '0°–135°',
    keyStructuresFa: 'رباط صلیبی قدامی (ACL)، مینیسک داخلی/خارجی، عضله چهارسر و همسترینگ',
    keyStructuresEn: 'Anterior cruciate ligament (ACL), medial/lateral menisci, quadriceps & hamstrings',
    commonInjuryFa: 'پارگی ACL در فرود ناگهانی با چرخش داخلی زانو (Valgus Collapse)',
    commonInjuryEn: 'Non-contact ACL tear during valgus landing collapse',
    preventionTipFa: 'هنگام پرش و اسکوات، زانو را هم‌راستای پنجه پا نگه دارید و همسترینگ را تقویت کنید.',
    preventionTipEn: 'Track knees over toes on squats/landings and balance hamstring-to-quad strength.',
    accentColor: '#34d399',
  },
  {
    id: 'hip_pelvis',
    organTarget: 'skeleton',
    cutawayPreset: 'coronal',
    nameFa: 'مفصل ران و کمربند لگنی',
    nameEn: 'Hip Joint & Pelvic Girdle',
    jointTypeFa: 'گوی و کاسه‌ای عمیق (پایداری بالا)',
    jointTypeEn: 'Deep Ball-and-Socket (High Stability)',
    romDegrees: '0°–125°',
    keyStructuresFa: 'سر استخوان ران، حفره استابولوم، عضلات سرینی میانی و پسواس',
    keyStructuresEn: 'Femoral head, acetabulum, gluteus medius & iliopsoas',
    commonInjuryFa: 'کوتاهی فلکسور ران و ضعف سرینی ناشی از نشستن طولانی',
    commonInjuryEn: 'Hip flexor tightness & gluteal inhibition from prolonged sitting',
    preventionTipFa: 'هر ۴۵ دقیقه ۲ دقیقه راه بروید و کشش جلوی ران و پل باسن انجام دهید.',
    preventionTipEn: 'Stand and walk for 2 minutes every 45 minutes; pair hip-flexor stretches with glute bridges.',
    accentColor: '#fb7185',
  },
  {
    id: 'ankle_achilles',
    organTarget: 'muscles',
    cutawayPreset: 'sagittal',
    nameFa: 'مچ پا و تاندون آشیل',
    nameEn: 'Ankle Complex & Achilles Tendon',
    jointTypeFa: 'مفصل قرقره‌ای و زیرقابی',
    jointTypeEn: 'Talocrural Hinge & Subtalar Joint',
    romDegrees: '20° DF / 50° PF',
    keyStructuresFa: 'تاندون آشیل، رباط ATFL خارجی، عضلات دوقلو و نعلی',
    keyStructuresEn: 'Achilles tendon, lateral ATFL ligament, gastrocnemius & soleus',
    commonInjuryFa: 'پیچ‌خوردگی خارجی مچ پا و تاندینوپاتی آشیل در افزایش ناگهانی دویدن',
    commonInjuryEn: 'Lateral ankle inversion sprain & Achilles tendinopathy from abrupt volume spikes',
    preventionTipFa: 'حجم دویدن هفتگی را بیش از ۱۰٪ افزایش ندهید و تمرین تعادل تک‌پا را در برنامه بگذارید.',
    preventionTipEn: 'Limit weekly running volume increases to <=10% and train single-leg proprioception.',
    accentColor: '#2dd4bf',
  },
];

export const WORKOUT_PRESETS: readonly WorkoutPreset[] = [
  {
    id: 'desk_text_neck',
    labelFa: 'پشت میز و موبایل (Text Neck)',
    labelEn: 'Desk & Text Neck',
    input: { neckTiltDeg: 45, trunkFlexDeg: 25, exerciseMets: 1.5, durationMin: 45 },
    summaryFa: 'خمیدگی ۴۵ درجه گردن فشار روی مهره‌های C5–C7 را بیش از ۴ برابر می‌کند.',
    summaryEn: 'A 45° neck tilt multiplies cervical disc load by more than 4x.',
  },
  {
    id: 'sprint_100m',
    labelFa: 'دوی سرعت ۱۰۰ متر (بی‌هوازی)',
    labelEn: '100m Sprint (Anaerobic)',
    input: { neckTiltDeg: 10, trunkFlexDeg: 18, exerciseMets: 13, durationMin: 1 },
    summaryFa: 'حداکثر توان سیستم فسفاژن (ATP-PCr) و تارهای تندانقباض نوع IIx.',
    summaryEn: 'Peak ATP-PCr phosphagen output recruiting fast-twitch Type IIx fibers.',
  },
  {
    id: 'endurance_run',
    labelFa: 'دویدن استقامتی ۳۰ دقیقه (هوازی)',
    labelEn: '30-Min Aerobic Run',
    input: { neckTiltDeg: 8, trunkFlexDeg: 10, exerciseMets: 8.5, durationMin: 30 },
    summaryFa: 'غلبه سیستم هوازی میتوکندریایی و تارهای استقامتی نوع I با اکسیژن‌رسانی پایدار.',
    summaryEn: 'Mitochondrial oxidative dominance with Type I slow-twitch endurance fibers.',
  },
  {
    id: 'proper_rehab',
    labelFa: 'وضعیت ارگونومیک و بازتوانی ایده‌آل',
    labelEn: 'Ideal Ergonomic Posture',
    input: { neckTiltDeg: 5, trunkFlexDeg: 8, exerciseMets: 3.5, durationMin: 15 },
    summaryFa: 'کمترین تنش برشی روی دیسک‌های گردن و کمر همراه با گردش خون فعال.',
    summaryEn: 'Minimal cervical and lumbar disc shear with active restorative blood flow.',
  },
];

export const ERGONOMIC_MICRO_CHECKS: readonly ErgonomicCheckItem[] = [
  {
    id: 'ergo_screen',
    promptFa: 'لبه بالایی مانیتور یا موبایل هم‌سطح چشم است؟',
    promptEn: 'Is the top of your screen at eye level?',
    fixFa: 'با بالا آوردن صفحه، فشار ۲۲ کیلوگرمی از روی دیسک گردن به ۵ کیلوگرم کاهش می‌یابد.',
    fixEn: 'Raising the screen drops cervical spine load from ~22 kg down to 5 kg.',
    organTarget: 'spine',
    xpReward: 40,
  },
  {
    id: 'ergo_lift',
    promptFa: 'در بلند کردن بار سنگین، زانوها خم و کمر صاف می‌ماند؟',
    promptEn: 'Do you bend at hips/knees with a neutral spine when lifting?',
    fixFa: 'لولای لگن نیروی برشی روی دیسک L4-L5 را تا ۶۰٪ کم می‌کند.',
    fixEn: 'Hip-hinging cuts shear stress on the L4-L5 disc by up to 60%.',
    organTarget: 'spine',
    xpReward: 45,
  },
  {
    id: 'ergo_hydration',
    promptFa: 'هنگام تمرین هوازی بالای ۳۰ دقیقه، آب و الکترولیت جایگزین می‌شود؟',
    promptEn: 'Are fluids & electrolytes replenished during >30 min aerobic sessions?',
    fixFa: 'حفظ حجم پلاسما از جهش ضربان قلب (Cardiac Drift) و گرفتگی عضله جلوگیری می‌کند.',
    fixEn: 'Maintaining plasma volume prevents cardiac drift and muscle cramping.',
    organTarget: 'heart',
    xpReward: 35,
  },
  {
    id: 'ergo_knee_track',
    promptFa: 'در اسکوات و فرود، زانوها به سمت داخل جمع نمی‌شوند؟',
    promptEn: 'Do knees stay aligned over toes without inward valgus collapse?',
    fixFa: 'هم‌راستایی زانو و پنجه، رباط صلیبی قدامی (ACL) را از کشش ناگهانی حفظ می‌کند.',
    fixEn: 'Neutral knee tracking shields the ACL from high-torque shear.',
    organTarget: 'muscles',
    xpReward: 40,
  },
];

/**
 * Pure biomechanics & sports physiology calculation (Hansraj cervical model + simplified lumbar lever + ACSM MET/VO2).
 */
export function evaluatePostureAndSports(input: PostureSimulationInput): PostureSimulationResult {
  const neckDeg = Math.max(0, Math.min(60, Number.isFinite(input.neckTiltDeg) ? input.neckTiltDeg : 0));
  const trunkDeg = Math.max(0, Math.min(75, Number.isFinite(input.trunkFlexDeg) ? input.trunkFlexDeg : 0));
  const mets = Math.max(1, Math.min(14, Number.isFinite(input.exerciseMets) ? input.exerciseMets : 1));
  const durationMin = Math.max(1, Math.min(60, Number.isFinite(input.durationMin) ? input.durationMin : 1));

  // Cervical load: 5 kg at 0 deg up to ~27 kg at 60 deg
  const cervicalLoadKg = Number((5 + 22 * Math.sin((neckDeg * Math.PI) / 120)).toFixed(1));
  const cervicalRisk: PostureSimulationResult['cervicalRisk'] =
    cervicalLoadKg <= 11 ? 'optimal' : cervicalLoadKg <= 18 ? 'caution' : 'overload';

  // Lumbar compressive/shear approximation (N): ~450N upright up to ~2600N deep flexion
  const lumbarShearN = Math.round(450 + 2150 * Math.sin((trunkDeg * Math.PI) / 150));
  const lumbarRisk: PostureSimulationResult['lumbarRisk'] =
    lumbarShearN <= 1050 ? 'optimal' : lumbarShearN <= 1750 ? 'caution' : 'overload';

  // ACSM VO2 ~ METs * 3.5 mL/kg/min
  const estimatedVo2MlKgMin = Number((mets * 3.5).toFixed(1));
  const estimatedHeartRate = Math.min(192, Math.round(64 + (mets - 1) * 9.6));

  // Energy system contribution based on intensity (METs) and duration
  let atpPcrPct = 10;
  let glycolyticPct = 20;
  let oxidativePct = 70;

  if (durationMin <= 2 && mets >= 10) {
    atpPcrPct = 62;
    glycolyticPct = 30;
    oxidativePct = 8;
  } else if (durationMin <= 5 && mets >= 7) {
    atpPcrPct = 22;
    glycolyticPct = 56;
    oxidativePct = 22;
  } else if (mets >= 9) {
    atpPcrPct = 12;
    glycolyticPct = 43;
    oxidativePct = 45;
  } else {
    atpPcrPct = Math.max(4, Math.round(14 - durationMin * 0.15));
    glycolyticPct = Math.max(8, Math.round(mets * 2.2));
    oxidativePct = Math.max(10, 100 - atpPcrPct - glycolyticPct);
  }

  const dominantFiber: PostureSimulationResult['dominantFiber'] =
    atpPcrPct >= 45 ? 'type2x' : glycolyticPct >= 42 ? 'type2a' : 'type1';

  const mechanicalStrain = (cervicalLoadKg / 27) * 30 + (lumbarShearN / 2600) * 30;
  const metabolicStrain = ((mets / 14) * 0.65 + (durationMin / 60) * 0.35) * 40;
  const fatigueIndex = Math.min(100, Math.max(5, Math.round(mechanicalStrain + metabolicStrain)));

  return {
    cervicalLoadKg,
    cervicalRisk,
    lumbarShearN,
    lumbarRisk,
    estimatedHeartRate,
    estimatedVo2MlKgMin,
    atpPcrPct,
    glycolyticPct,
    oxidativePct,
    dominantFiber,
    fatigueIndex,
  };
}
