export interface EpigeneticSimInput {
  folateGreensLevel: number; // 1 .. 10
  aerobicActivityLevel: number; // 1 .. 10
  oxidativeSmokeUvLoad: number; // 0 .. 10
  sleepRepairLevel: number; // 1 .. 10
}

export interface EpigeneticSimResult {
  dnaRepairPct: number; // 25 .. 98
  antioxidantGenesPct: number; // 25 .. 98
  inflammationSilencingPct: number; // 20 .. 98
  epigeneticHarmonyScore: number; // 25 .. 100
  state: 'optimal' | 'balanced' | 'stressed';
}

export interface CodonEntry {
  codon: string;
  aminoFa: string;
  aminoEn: string;
  roleFa: string;
  roleEn: string;
}

export const CODON_MINI_TABLE: readonly CodonEntry[] = [
  {
    codon: 'AUG',
    aminoFa: 'متیونین (کدون آغاز)',
    aminoEn: 'Methionine (Start Codon)',
    roleFa: 'نقطه شروع ترجمه پروتئین روی ریبوزوم در تمام سلول‌ها',
    roleEn: 'Universal translation start signal on the ribosome',
  },
  {
    codon: 'GGU',
    aminoFa: 'گلیسین (ساختار کلاژن)',
    aminoEn: 'Glycine (Collagen Backbone)',
    roleFa: 'کوچک‌ترین آمینواسید؛ هر سومین واحد در مارپیچ کلاژن پوست و مفصل',
    roleEn: 'Smallest amino acid; every third residue in skin/joint collagen',
  },
  {
    codon: 'UGG',
    aminoFa: 'تریپتوفان (پیش‌ساز سروتونین و ملاتونین)',
    aminoEn: 'Tryptophan (Serotonin/Melatonin Precursor)',
    roleFa: 'آمینواسید ضروری برای تنظیم خلق‌وخو و ساعت خواب شبانه',
    roleEn: 'Essential amino acid feeding serotonin and sleep melatonin synthesis',
  },
  {
    codon: 'UAA',
    aminoFa: 'کدون پایان (Stop)',
    aminoEn: 'Stop Codon (Termination)',
    roleFa: 'فرمان رهاسازی زنجیره پروتئینی کامل‌شده از ریبوزوم',
    roleEn: 'Signals the ribosome to release the finished polypeptide chain',
  },
];

export function simulateEpigenetics(input: EpigeneticSimInput): EpigeneticSimResult {
  const folate = Math.max(1, Math.min(10, Number.isFinite(input.folateGreensLevel) ? input.folateGreensLevel : 7));
  const aero = Math.max(1, Math.min(10, Number.isFinite(input.aerobicActivityLevel) ? input.aerobicActivityLevel : 6));
  const ox = Math.max(0, Math.min(10, Number.isFinite(input.oxidativeSmokeUvLoad) ? input.oxidativeSmokeUvLoad : 2));
  const sleep = Math.max(1, Math.min(10, Number.isFinite(input.sleepRepairLevel) ? input.sleepRepairLevel : 7));

  const dnaRepairPct = Math.round(
    Math.max(25, Math.min(98, 42 + sleep * 4.2 + folate * 2.5 - ox * 3.8)),
  );
  const antioxidantGenesPct = Math.round(
    Math.max(25, Math.min(98, 36 + aero * 3.8 + folate * 3.2 - ox * 2.6)),
  );
  const inflammationSilencingPct = Math.round(
    Math.max(20, Math.min(98, 40 + aero * 3.2 + sleep * 3.0 - ox * 4.0)),
  );

  const epigeneticHarmonyScore = Math.round(
    (dnaRepairPct + antioxidantGenesPct + inflammationSilencingPct) / 3,
  );

  const state: EpigeneticSimResult['state'] =
    epigeneticHarmonyScore >= 75 ? 'optimal' : epigeneticHarmonyScore >= 55 ? 'balanced' : 'stressed';

  return {
    dnaRepairPct,
    antioxidantGenesPct,
    inflammationSilencingPct,
    epigeneticHarmonyScore,
    state,
  };
}
