export type BreathProtocolId = 'physiological_sigh' | 'coherent_hrv' | 'box_focus';

export interface BreathStep {
  phase: 'inhale' | 'top_up' | 'hold' | 'exhale' | 'rest';
  seconds: number;
  labelFa: string;
  labelEn: string;
  targetScale: number; // 0.62 .. 1.0
}

export interface BreathProtocol {
  id: BreathProtocolId;
  nameFa: string;
  nameEn: string;
  benefitFa: string;
  benefitEn: string;
  scienceFa: string;
  scienceEn: string;
  hrvGainMs: number;
  hrDropBpm: number;
  steps: readonly BreathStep[];
}

export const BREATH_PROTOCOLS: readonly BreathProtocol[] = [
  {
    id: 'physiological_sigh',
    nameFa: 'آه فیزیولوژیک (ترمز فوری استرس)',
    nameEn: 'Physiological Sigh (Rapid Stress Brake)',
    benefitFa: 'سریع‌ترین روش علمی برای کاهش تپش قلب و تنش عصبی در کمتر از ۱ دقیقه',
    benefitEn: 'Fastest evidence-based way to calm heart rate and acute stress in <1 minute',
    scienceFa: 'دو دم پی‌درپی حبابک‌های جمع‌شده ریه را باز می‌کند و بازدم طولانی عصب واگ (پاراسمپاتیک) را فوراً فعال می‌سازد.',
    scienceEn: 'Double inhale reinflates collapsed alveoli while the long exhale immediately engages the vagus nerve.',
    hrvGainMs: 14,
    hrDropBpm: 9,
    steps: [
      { phase: 'inhale', seconds: 3, labelFa: 'دم عمیق از بینی', labelEn: 'Deep Nasal Inhale', targetScale: 0.88 },
      { phase: 'top_up', seconds: 1, labelFa: 'دم کوتاه تکمیلی', labelEn: 'Short Top-Up Sip', targetScale: 1.0 },
      { phase: 'exhale', seconds: 6, labelFa: 'بازدم آرام و طولانی', labelEn: 'Slow Extended Exhale', targetScale: 0.62 },
    ],
  },
  {
    id: 'coherent_hrv',
    nameFa: 'تنفس هم‌نوا ۵-۵ (اوج HRV قلب)',
    nameEn: 'Coherent 5-5 Breathing (Peak HRV)',
    benefitFa: 'هماهنگی کامل ریتم تنفس، فشار خون و ضربان قلب (۶ نفس در دقیقه)',
    benefitEn: 'Synchronizes respiration, blood pressure baroreflex, and heart rhythm (6 breaths/min)',
    scienceFa: 'ریتم ۵ ثانیه دم و ۵ ثانیه بازدم نوسان سالم ضربان قلب (HRV) و آرامش پایدار سیستم خودکار را به حداکثر می‌رساند.',
    scienceEn: 'A 5s inhale / 5s exhale cadence maximizes heart rate variability (HRV) and autonomic balance.',
    hrvGainMs: 22,
    hrDropBpm: 7,
    steps: [
      { phase: 'inhale', seconds: 5, labelFa: 'دم یکنواخت (۵ ثانیه)', labelEn: 'Smooth Inhale (5s)', targetScale: 1.0 },
      { phase: 'exhale', seconds: 5, labelFa: 'بازدم یکنواخت (۵ ثانیه)', labelEn: 'Smooth Exhale (5s)', targetScale: 0.62 },
    ],
  },
  {
    id: 'box_focus',
    nameFa: 'تنفس جعبه‌ای ۴-۴-۴-۴ (تمرکز قبل از آزمون)',
    nameEn: 'Box Breathing 4-4-4-4 (Pre-Exam Focus)',
    benefitFa: 'ایجاد خونسردی، تمرکز ذهنی و کنترل اضطراب پیش از امتحان یا ارائه',
    benefitEn: 'Builds steady composure and mental clarity before exams, interviews, or emergencies',
    scienceFa: 'نگه‌داشتن ملایم هوا تعادل CO2 خون را پایدار کرده و از تنفس تند و سرگیجه ناشی از اضطراب جلوگیری می‌کند.',
    scienceEn: 'Gentle holds stabilize arterial CO2, preventing hyperventilation and anxiety-driven dizziness.',
    hrvGainMs: 16,
    hrDropBpm: 8,
    steps: [
      { phase: 'inhale', seconds: 4, labelFa: 'دم آرام (۴ ثانیه)', labelEn: 'Calm Inhale (4s)', targetScale: 1.0 },
      { phase: 'hold', seconds: 4, labelFa: 'مکث ملایم (۴ ثانیه)', labelEn: 'Gentle Hold (4s)', targetScale: 1.0 },
      { phase: 'exhale', seconds: 4, labelFa: 'بازدم آرام (۴ ثانیه)', labelEn: 'Calm Exhale (4s)', targetScale: 0.62 },
      { phase: 'rest', seconds: 4, labelFa: 'استراحت کوتاه (۴ ثانیه)', labelEn: 'Soft Rest (4s)', targetScale: 0.62 },
    ],
  },
];

export function estimateVagalResponse(protocol: BreathProtocol, completedCycles: number): {
  estimatedHrvMs: number;
  estimatedHrDropBpm: number;
  vagalCalmPct: number;
} {
  const effective = Math.min(6, Math.max(0, completedCycles));
  const ratio = effective / 6;
  return {
    estimatedHrvMs: Math.round(48 + protocol.hrvGainMs * ratio),
    estimatedHrDropBpm: Math.round(protocol.hrDropBpm * ratio),
    vagalCalmPct: Math.round(35 + ratio * 63),
  };
}
