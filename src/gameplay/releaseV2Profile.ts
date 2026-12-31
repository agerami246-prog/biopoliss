/**
 * Phase 120: Official v2.0 Release Hub, Offline Save Portability & Institutional License Codes
 * 100% offline-first: exports/imports biopolis_save_v1 safely and validates institutional group codes.
 */

const SAVE_KEY = 'biopolis_save_v1';

export interface InstitutionalLicenseInfo {
  code: string;
  tier: 'university_ems' | 'school_konkoor' | 'autism_clinic';
  labelFa: string;
  labelEn: string;
}

const VALID_PREFIXES: readonly {
  prefix: string;
  tier: InstitutionalLicenseInfo['tier'];
  labelFa: string;
  labelEn: string;
}[] = [
  {
    prefix: 'EMS115-',
    tier: 'university_ems',
    labelFa: 'لایسنس دانشکده فوریت پزشکی و پرستاری',
    labelEn: 'EMS & Nursing Faculty License',
  },
  {
    prefix: 'BIOEDU-',
    tier: 'school_konkoor',
    labelFa: 'لایسنس مدرسه و لیگ زیست کنکور',
    labelEn: 'School & Biology League License',
  },
  {
    prefix: 'CALM20-',
    tier: 'autism_clinic',
    labelFa: 'لایسنس مرکز توانبخشی و دنیای آرام اوتیسم',
    labelEn: 'Autism Therapy Center License',
  },
];

export function validateInstitutionalCode(raw: string): InstitutionalLicenseInfo | null {
  const clean = raw.trim().toUpperCase();
  if (clean.length < 10) return null;
  for (const spec of VALID_PREFIXES) {
    if (clean.startsWith(spec.prefix)) {
      return {
        code: clean,
        tier: spec.tier,
        labelFa: spec.labelFa,
        labelEn: spec.labelEn,
      };
    }
  }
  return null;
}

export function exportBiopolisSaveJson(): string {
  if (typeof window === 'undefined' || !window.localStorage) return '{}';
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    return raw ? JSON.stringify(JSON.parse(raw), null, 2) : '{}';
  } catch {
    return '{}';
  }
}

export function importBiopolisSaveJson(rawJson: string): boolean {
  if (typeof window === 'undefined' || !window.localStorage) return false;
  try {
    const parsed = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return false;
    }
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(parsed));
    return true;
  } catch {
    return false;
  }
}
