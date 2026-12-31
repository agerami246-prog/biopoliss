export interface EnvSimInput {
  aqi: number; // 20 .. 300
  ambientTempC: number; // 15 .. 48
  outdoorExertion: 'rest' | 'walk' | 'intense';
  maskOrFilterActive: boolean;
}

export interface EnvSimResult {
  alveolarPmLoadPct: number; // 5 .. 100
  recommendedFluidMlHr: number; // 250 .. 1100
  heatStrainPct: number; // 5 .. 100
  outdoorSafety: 'go' | 'modify' | 'indoor';
  guidanceFa: string;
  guidanceEn: string;
}

export interface EnvHabitItem {
  id: string;
  labelFa: string;
  labelEn: string;
  scienceFa: string;
  scienceEn: string;
}

export const ENV_HABITS: readonly EnvHabitItem[] = [
  {
    id: 'env_check_aqi',
    labelFa: 'چک کردن شاخص AQI پیش از دویدن یا ورزش فضای باز در روزهای آلوده',
    labelEn: 'Check AQI before outdoor running on smoggy days',
    scienceFa: 'هنگام ورزش شدید حجم تنفس ۶ تا ۱۰ برابر می‌شود و ذرات PM2.5 عمیق‌تر به حبابک‌های ریه نفوذ می‌کنند.',
    scienceEn: 'Intense exercise increases ventilation 6–10x, pulling PM2.5 deeper into alveoli.',
  },
  {
    id: 'env_n95_seal',
    labelFa: 'استفاده از ماسک استاندارد فیلتردار (N95/FFP2) در AQI بالای ۱۵۰',
    labelEn: 'Use a well-sealed N95/FFP2 respirator when AQI exceeds 150',
    scienceFa: 'ماسک‌های پارچه‌ای ساده ذرات ریز ۲.۵ میکرونی را مهار نمی‌کنند، اما فیلتر الکترواستاتیک N95 تا ۹۵٪ آن‌ها را می‌گیرد.',
    scienceEn: 'Cloth masks miss 2.5-micron particles, whereas sealed N95/FFP2 filters capture ~95%.',
  },
  {
    id: 'env_heat_electrolyte',
    labelFa: 'نوشیدن منظم آب و الکترولیت در هوای بالای ۳۵ درجه پیش از احساس تشنگی شدید',
    labelEn: 'Hydrate with water & electrolytes above 35°C before severe thirst hits',
    scienceFa: 'در گرمای شدید تعریق برای خنک‌سازی بدن می‌تواند بیش از ۱ لیتر در ساعت مایعات و سدیم دفع کند.',
    scienceEn: 'Heavy thermoregulatory sweating in extreme heat can lose >1 L/hr of fluid and sodium.',
  },
];

export function simulateEnvAirHeat(input: EnvSimInput): EnvSimResult {
  const aqi = Math.max(20, Math.min(300, Number.isFinite(input.aqi) ? input.aqi : 85));
  const tempC = Math.max(15, Math.min(48, Number.isFinite(input.ambientTempC) ? input.ambientTempC : 28));
  const ventMult = input.outdoorExertion === 'intense' ? 2.1 : input.outdoorExertion === 'walk' ? 1.3 : 0.85;
  const filterFactor = input.maskOrFilterActive ? 0.25 : 1.0;

  const alveolarPmLoadPct = Math.round(
    Math.max(5, Math.min(100, (aqi / 220) * 65 * ventMult * filterFactor)),
  );

  const heatExcess = Math.max(0, tempC - 24);
  const heatStrainPct = Math.round(
    Math.max(5, Math.min(100, heatExcess * 3.2 * (input.outdoorExertion === 'intense' ? 1.45 : input.outdoorExertion === 'walk' ? 1.1 : 0.75))),
  );

  const recommendedFluidMlHr = Math.round(
    Math.min(1100, Math.max(250, 260 + heatExcess * 24 + (input.outdoorExertion === 'intense' ? 320 : input.outdoorExertion === 'walk' ? 120 : 0))),
  );

  let outdoorSafety: EnvSimResult['outdoorSafety'] = 'go';
  let guidanceFa = 'شرایط هوا و دما برای فعالیت فضای باز مناسب است.';
  let guidanceEn = 'Air quality and temperature are favorable for outdoor activity.';

  if (alveolarPmLoadPct >= 65 || heatStrainPct >= 75 || aqi >= 180 || tempC >= 41) {
    outdoorSafety = 'indoor';
    guidanceFa = 'تمرین سنگین را به فضای بسته با تهویه/تصفیه منتقل کنید و در خروج ضروری از ماسک N95 و آبرسانی پیوسته استفاده کنید.';
    guidanceEn = 'Move strenuous exercise indoors with filtered air; use N95 outdoors and hydrate aggressively.';
  } else if (alveolarPmLoadPct >= 35 || heatStrainPct >= 45 || aqi >= 110 || tempC >= 34) {
    outdoorSafety = 'modify';
    guidanceFa = 'شدت و مدت فعالیت بیرونی را کاهش دهید، ساعت‌های خنک صبح/شب را انتخاب کنید و آب کافی همراه داشته باشید.';
    guidanceEn = 'Scale back outdoor intensity/duration, pick cooler hours, and maintain steady hydration.';
  }

  return {
    alveolarPmLoadPct,
    recommendedFluidMlHr,
    heatStrainPct,
    outdoorSafety,
    guidanceFa,
    guidanceEn,
  };
}
