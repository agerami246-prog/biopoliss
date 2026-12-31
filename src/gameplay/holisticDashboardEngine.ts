import type { PersistedV2Progress, V2ModalId } from './v2ExpansionStore';

export interface VitalityPillar {
  id: string;
  targetModal: V2ModalId;
  labelFa: string;
  labelEn: string;
  pct: number; // 0 .. 100
  colorHex: string;
}

export interface HolisticVitalityReport {
  pillars: readonly VitalityPillar[];
  overallScore: number; // 0 .. 100
  rankFa: string;
  rankEn: string;
  nextRecommended: VitalityPillar;
}

export function buildHolisticVitalityReport(progress: PersistedV2Progress): HolisticVitalityReport {
  const pct = (val: number, max: number) => Math.min(100, Math.round((val / Math.max(1, max)) * 100));

  const pillars: VitalityPillar[] = [
    {
      id: 'anatomy',
      targetModal: 'anatomyMastery',
      labelFa: 'آناتومی ۱۵ لایه',
      labelEn: '3D Anatomy',
      pct: pct(progress.spotlightsVisited.length + progress.masteredAnatomyIds.length * 2, 12),
      colorHex: '#6366f1',
    },
    {
      id: 'biomechanics',
      targetModal: 'biomechanics',
      labelFa: 'مفاصل و ورزش',
      labelEn: 'Biomechanics',
      pct: pct(progress.ergonomicChecksDone.length, 4),
      colorHex: '#38bdf8',
    },
    {
      id: 'first_aid',
      targetModal: 'familyFirstAid',
      labelFa: 'نجات خانگی',
      labelEn: 'Family Aid',
      pct: pct(progress.familyScenariosMastered.length + progress.homeKitChecked.length, 12),
      colorHex: '#fb7185',
    },
    {
      id: 'nutrition',
      targetModal: 'nutritionLab',
      labelFa: 'تغذیه و قند',
      labelEn: 'Nutrition',
      pct: pct(progress.nutritionHabitsDone.length, 4),
      colorHex: '#34d399',
    },
    {
      id: 'sleep',
      targetModal: 'circadianLab',
      labelFa: 'خواب و ریتم',
      labelEn: 'Sleep',
      pct: pct(progress.sleepHabitsDone.length, 4),
      colorHex: '#a78bfa',
    },
    {
      id: 'brain',
      targetModal: 'neuroMemoryGym',
      labelFa: 'مغز و حافظه',
      labelEn: 'Brain Gym',
      pct: pct(progress.neuroMemoryBestLevel, 5),
      colorHex: '#e879f9',
    },
    {
      id: 'cardio_micro',
      targetModal: 'cardioWellness',
      labelFa: 'قلب و میکروبیوم',
      labelEn: 'Heart & Gut',
      pct: pct(progress.cardioHabitsDone.length + progress.microbiomeHabitsDone.length, 8),
      colorHex: '#f43f5e',
    },
    {
      id: 'calm_sensory',
      targetModal: 'sensoryHealth',
      labelFa: 'تنفس، حس و هورمون',
      labelEn: 'Breath & Axes',
      pct: pct(
        progress.breathCalmCycles +
          progress.sensoryHabitsDone.length +
          progress.hormoneHabitsDone.length,
        10,
      ),
      colorHex: '#2dd4bf',
    },
  ];

  const overallScore = Math.round(
    pillars.reduce((sum, p) => sum + p.pct, 0) / pillars.length,
  );

  let rankFa = 'شهروند تازه‌وارد زیست‌شهر';
  let rankEn = 'BioPolis New Citizen';
  if (overallScore >= 85) {
    rankFa = 'نگهبان اعظم زیست‌شهر (سطح پلاتینیوم)';
    rankEn = 'Grand Bio-Guardian (Platinum)';
  } else if (overallScore >= 60) {
    rankFa = 'متخصص سلامت یکپارچه (سطح طلایی)';
    rankEn = 'Holistic Health Specialist (Gold)';
  } else if (overallScore >= 30) {
    rankFa = 'کاوشگر فعال سلامت (سطح نقره‌ای)';
    rankEn = 'Active Wellness Explorer (Silver)';
  }

  let nextRecommended = pillars[0];
  for (const p of pillars) {
    if (p.pct < nextRecommended.pct) {
      nextRecommended = p;
    }
  }

  return {
    pillars,
    overallScore,
    rankFa,
    rankEn,
    nextRecommended,
  };
}
