import type { AnatomySex } from '../core/gameStore';

export interface SexProfile {
  id: AnatomySex;
  label: string;
  shortLabel: string;
  baselineBpm: number;
  bloodVolumeLiters: number;
  hormoneProfile: string;
  skeletalNote: string;
  muscleMassNote: string;
}

export const SEX_PROFILES: Readonly<Record<AnatomySex, SexProfile>> = {
  male: {
    id: 'male',
    label: 'کالبد مرد',
    shortLabel: 'مرد',
    baselineBpm: 70,
    bloodVolumeLiters: 5.5,
    hormoneProfile: 'تستوسترون غالب',
    skeletalNote: 'لگن باریک‌تر، شانه پهن‌تر',
    muscleMassNote: 'توده عضلانی پایه بالاتر',
  },
  female: {
    id: 'female',
    label: 'کالبد زن',
    shortLabel: 'زن',
    baselineBpm: 75,
    bloodVolumeLiters: 4.5,
    hormoneProfile: 'استروژن و پروژسترون',
    skeletalNote: 'لگن پهن‌تر با زاویه بازتر',
    muscleMassNote: 'انعطاف بافتی و چرخه هورمونی',
  },
};

export const SEX_PROFILE_LIST: readonly SexProfile[] = [
  SEX_PROFILES.male,
  SEX_PROFILES.female,
];

export function getSexProfile(sex: AnatomySex): SexProfile {
  return SEX_PROFILES[sex];
}
