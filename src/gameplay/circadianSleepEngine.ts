export interface SleepSimInput {
  bedtimeHour: number; // 21 .. 27 (27 = 3:00 AM)
  sleepDurationHours: number; // 4 .. 10
  blueLightBeforeBedMin: number; // 0 .. 120
  lastCaffeineHour: number; // 8 .. 23
}

export type SleepStage = 'awake' | 'rem' | 'light' | 'deep';

export interface HypnogramBlock {
  hourOffset: number;
  stage: SleepStage;
}

export interface SleepSimResult {
  melatoninSuppressionPct: number;
  deepSleepPct: number;
  remSleepPct: number;
  glymphaticClearancePct: number;
  daytimeAlertnessPct: number;
  circadianAlignment: 'aligned' | 'drifted' | 'jetlagged';
  hypnogram: readonly HypnogramBlock[];
}

export interface SleepHabitItem {
  id: string;
  labelFa: string;
  labelEn: string;
  mechanismFa: string;
  mechanismEn: string;
}

export const SLEEP_HABITS: readonly SleepHabitItem[] = [
  {
    id: 'sleep_morning_sun',
    labelFa: '۱۰ دقیقه نور طبیعی صبحگاهی ظرف ۱ ساعت پس از بیداری',
    labelEn: '10 minutes of natural morning light within 1 hour of waking',
    mechanismFa: 'نور صبح هسته سوپراکیاسماتیک (SCN) مغز را کوک کرده و تایمر ترشح ملاتونین شب را تنظیم می‌کند.',
    mechanismEn: 'Morning photons anchor the brain’s SCN clock and set the evening melatonin timer.',
  },
  {
    id: 'sleep_caffeine_cutoff',
    labelFa: 'توقف مصرف کافئین حداقل ۸ ساعت پیش از خواب',
    labelEn: 'Stop caffeine intake at least 8 hours before bedtime',
    mechanismFa: 'نیمه‌عمر کافئین ۵ تا ۷ ساعت است و گیرنده‌های آدنوزین (فشار خواب عمیق N3) را مسدود می‌کند.',
    mechanismEn: 'Caffeine’s 5–7h half-life blocks adenosine receptors needed for N3 deep slow-wave sleep.',
  },
  {
    id: 'sleep_blue_light',
    labelFa: 'کاهش نور آبی موبایل و صفحه نمایش ۶۰ دقیقه قبل از خواب',
    labelEn: 'Dim screens and blue light 60 minutes before bed',
    mechanismFa: 'نور آبی (۴۶۰ نانومتر) به غده صنوبری سیگنال روز می‌دهد و شروع ترشح ملاتونین را به تعویق می‌اندازد.',
    mechanismEn: '460nm blue light signals daytime to the pineal gland, delaying melatonin onset.',
  },
  {
    id: 'sleep_cool_room',
    labelFa: 'نگه داشتن دمای اتاق خواب در محدوده خنک (حدود ۱۸ تا ۲۰ درجه)',
    labelEn: 'Keep the bedroom cool (~18–20°C / 65–68°F)',
    mechanismFa: 'افت حدود ۱ درجه در دمای مرکزی بدن کلید ورود سریع به خواب عمیق و حفظ پیوستگی آن است.',
    mechanismEn: 'A ~1°C core temperature drop triggers faster sleep onset and deeper N3 continuity.',
  },
];

export function formatBedtimeHour(hour24Plus: number): string {
  const normalized = ((Math.round(hour24Plus) % 24) + 24) % 24;
  return `${String(normalized).padStart(2, '0')}:00`;
}

export function simulateCircadianSleep(input: SleepSimInput): SleepSimResult {
  const bedtime = Math.max(21, Math.min(27, Number.isFinite(input.bedtimeHour) ? input.bedtimeHour : 23));
  const duration = Math.max(4, Math.min(10, Number.isFinite(input.sleepDurationHours) ? input.sleepDurationHours : 7.5));
  const blueMin = Math.max(0, Math.min(120, Number.isFinite(input.blueLightBeforeBedMin) ? input.blueLightBeforeBedMin : 30));
  const caffeineHour = Math.max(8, Math.min(23, Number.isFinite(input.lastCaffeineHour) ? input.lastCaffeineHour : 14));

  const hoursBeforeBed = Math.max(0, bedtime - caffeineHour);
  const caffeinePenalty = hoursBeforeBed < 8 ? (8 - hoursBeforeBed) * 5.2 : 0;
  const lateBedPenalty = bedtime > 24 ? (bedtime - 24) * 11 : 0;

  const melatoninSuppressionPct = Math.round(
    Math.min(88, blueMin * 0.42 + lateBedPenalty * 0.75),
  );

  const deepSleepPct = Math.round(
    Math.max(7, Math.min(26, 23 - caffeinePenalty * 0.35 - lateBedPenalty * 0.25 - (duration < 6 ? 5 : 0))),
  );
  const remSleepPct = Math.round(
    Math.max(10, Math.min(27, 24 - Math.max(0, 7.5 - duration) * 4.2 - blueMin * 0.04)),
  );

  const glymphaticClearancePct = Math.round(
    Math.max(20, Math.min(100, deepSleepPct * 3.1 + Math.min(8, duration) * 3.2 - caffeinePenalty * 0.4)),
  );

  const daytimeAlertnessPct = Math.round(
    Math.max(
      18,
      Math.min(
        100,
        (Math.min(8.5, duration) / 8) * 62 +
          (100 - melatoninSuppressionPct) * 0.22 +
          (deepSleepPct / 24) * 20 -
          caffeinePenalty * 0.45,
      ),
    ),
  );

  const circadianAlignment: SleepSimResult['circadianAlignment'] =
    bedtime <= 23.5 && melatoninSuppressionPct <= 25
      ? 'aligned'
      : bedtime <= 25 && melatoninSuppressionPct <= 55
        ? 'drifted'
        : 'jetlagged';

  // Generate 16 half-hour hypnogram blocks representing 8h window
  const totalBlocks = 16;
  const sleepBlocks = Math.min(totalBlocks, Math.round(duration * 2));
  const latencyBlocks = melatoninSuppressionPct > 45 ? 2 : melatoninSuppressionPct > 20 ? 1 : 0;

  const hypnogram: HypnogramBlock[] = [];
  for (let i = 0; i < totalBlocks; i++) {
    let stage: SleepStage = 'awake';
    if (i >= latencyBlocks && i < Math.min(totalBlocks, sleepBlocks + latencyBlocks)) {
      const cyclePos = (i - latencyBlocks) % 3;
      const progress = i / Math.max(1, sleepBlocks);
      if (progress < 0.5 && cyclePos === 1 && deepSleepPct >= 14) {
        stage = 'deep';
      } else if (progress >= 0.45 && cyclePos === 2 && remSleepPct >= 14) {
        stage = 'rem';
      } else {
        stage = 'light';
      }
    }
    hypnogram.push({ hourOffset: i * 0.5, stage });
  }

  return {
    melatoninSuppressionPct,
    deepSleepPct,
    remSleepPct,
    glymphaticClearancePct,
    daytimeAlertnessPct,
    circadianAlignment,
    hypnogram,
  };
}
