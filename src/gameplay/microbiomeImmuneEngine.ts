export interface MicrobiomeSimInput {
  plantDiversityWeek: number; // 2 .. 35 distinct plants/week
  fermentedServingsWeek: number; // 0 .. 14
  ultraProcessedLevel: number; // 0 .. 10
  recentUnneededAntibiotic: boolean;
}

export interface MicrobiomeSimResult {
  diversityPct: number; // 20 .. 98
  butyrateShieldPct: number; // 18 .. 98
  gutBrainTonePct: number; // 25 .. 96
  mucosalImmunityPct: number; // 22 .. 98
  ecosystemState: 'thriving' | 'fragile' | 'dysbiosis';
}

export interface MicrobiomeHabitItem {
  id: string;
  labelFa: string;
  labelEn: string;
  scienceFa: string;
  scienceEn: string;
}

export const MICROBIOME_HABITS: readonly MicrobiomeHabitItem[] = [
  {
    id: 'micro_30_plants',
    labelFa: 'تنوع گیاهی هفتگی (هدف ۱۵ تا ۳۰ نوع سبزی، حبوبات، مغزها و ادویه)',
    labelEn: 'Weekly plant diversity (aim for 15–30 veggies, legumes, nuts, spices)',
    scienceFa: 'هر گیاه فیبر پری‌بیوتیک متفاوتی دارد که گونه‌های مفید متفاوتی از باکتری‌های روده را تغذیه می‌کند.',
    scienceEn: 'Each plant supplies distinct prebiotic fibers that nourish diverse beneficial microbes.',
  },
  {
    id: 'micro_fermented',
    labelFa: 'گنجاندن خوراکی‌های تخمیری طبیعی (ماست پروبیوتیک، دوغ کفیر، ترشی طبیعی)',
    labelEn: 'Include natural fermented foods (live yogurt, kefir, traditional ferments)',
    scienceFa: 'غذاهای تخمیری تنوع میکروبیوم را بالا برده و شاخص‌های التهابی خون را کاهش می‌دهند.',
    scienceEn: 'Fermented foods increase microbial diversity and reduce systemic inflammatory markers.',
  },
  {
    id: 'micro_antibiotic_steward',
    labelFa: 'پرهیز کامل از مصرف خودسرانه آنتی‌بیوتیک در سرماخوردگی ویروسی',
    labelEn: 'Never self-prescribe antibiotics for viral colds',
    scienceFa: 'آنتی‌بیوتیک روی ویروس اثر ندارد اما کلنی‌های مفید روده را تا هفته‌ها تخریب و مقاومت میکروبی ایجاد می‌کند.',
    scienceEn: 'Antibiotics cannot treat viruses, yet wipe out protective gut flora and drive resistance.',
  },
  {
    id: 'micro_sleep_stress',
    labelFa: 'پشتیبانی از محور روده-مغز با خواب منظم و آرامش عصبی',
    labelEn: 'Support the gut-brain axis with consistent sleep and calm',
    scienceFa: 'حدود ۹۰٪ سروتونین بدن در روده ساخته می‌شود و عصب واگ دوطرفه روده و مغز را متصل می‌کند.',
    scienceEn: 'Roughly 90% of bodily serotonin is produced in the gut, linked to the brain via the vagus nerve.',
  },
];

export function simulateMicrobiomeImmune(input: MicrobiomeSimInput): MicrobiomeSimResult {
  const plants = Math.max(2, Math.min(35, Number.isFinite(input.plantDiversityWeek) ? input.plantDiversityWeek : 14));
  const fermented = Math.max(0, Math.min(14, Number.isFinite(input.fermentedServingsWeek) ? input.fermentedServingsWeek : 4));
  const processed = Math.max(0, Math.min(10, Number.isFinite(input.ultraProcessedLevel) ? input.ultraProcessedLevel : 3));
  const abxPenalty = input.recentUnneededAntibiotic ? 26 : 0;

  const diversityPct = Math.round(
    Math.max(20, Math.min(98, 34 + plants * 1.65 + fermented * 1.5 - processed * 3.1 - abxPenalty)),
  );
  const butyrateShieldPct = Math.round(
    Math.max(18, Math.min(98, 28 + plants * 1.8 + fermented * 1.2 - processed * 3.4 - abxPenalty * 0.85)),
  );
  const gutBrainTonePct = Math.round(
    Math.max(25, Math.min(96, diversityPct * 0.55 + butyrateShieldPct * 0.45)),
  );
  const mucosalImmunityPct = Math.round(
    Math.max(22, Math.min(98, butyrateShieldPct * 0.6 + diversityPct * 0.4)),
  );

  const ecosystemState: MicrobiomeSimResult['ecosystemState'] =
    diversityPct >= 72 && butyrateShieldPct >= 70
      ? 'thriving'
      : diversityPct >= 48
        ? 'fragile'
        : 'dysbiosis';

  return {
    diversityPct,
    butyrateShieldPct,
    gutBrainTonePct,
    mucosalImmunityPct,
    ecosystemState,
  };
}
