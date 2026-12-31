export type HeroType = 'rbc' | 'wbc' | 'platelet';

export type ActiveGameMode = 'simulator' | 'hero_arena' | 'code_red_115';

export interface HeroConfig {
  id: HeroType;
  nameFa: string;
  nameEn: string;
  shortNameFa: string;
  shortNameEn: string;
  roleFa: string;
  roleEn: string;
  abilityFa: string;
  abilityEn: string;
  colorHex: string;
  secondaryHex: string;
  emissiveHex: string;
  /** Base forward cruising speed in tunnel units/sec */
  baseSpeed: number;
  /** Peak forward speed during boost / ability burst */
  maxSpeed: number;
  /** Cross-sectional lateral steering speed (X/Y) */
  lateralSpeed: number;
  /** Agility & banking responsiveness (0-1) */
  mobility: number;
  /** Hero ability cooldown duration in seconds */
  abilityCooldownSec: number;
  /** Active visual/physics duration of ability in seconds */
  abilityDurationSec: number;
}

export const HERO_CONFIGS: Record<HeroType, HeroConfig> = {
  rbc: {
    id: 'rbc',
    nameFa: 'گلبول قرمز (پیک اکسیژن)',
    nameEn: 'Red Blood Cell (Oxygen Courier)',
    shortNameFa: 'گلبول قرمز',
    shortNameEn: 'Red Blood Cell',
    roleFa: 'پیک اکسیژن',
    roleEn: 'Oxygen Courier',
    abilityFa: 'توربو جریان خون',
    abilityEn: 'Flow Boost',
    colorHex: '#ef4444',
    secondaryHex: '#fca5a5',
    emissiveHex: '#b91c1c',
    baseSpeed: 12.0,
    maxSpeed: 25.0,
    lateralSpeed: 5.8,
    mobility: 0.88,
    abilityCooldownSec: 3.4,
    abilityDurationSec: 1.6,
  },
  wbc: {
    id: 'wbc',
    nameFa: 'نوتروفیل (پلیس ایمنی)',
    nameEn: 'Neutrophil (Immune Patrol)',
    shortNameFa: 'نوتروفیل',
    shortNameEn: 'Neutrophil',
    roleFa: 'پلیس ایمنی',
    roleEn: 'Immune Patrol',
    abilityFa: 'پالس کموتاکسی و بلع',
    abilityEn: 'Chemotaxis Pulse',
    colorHex: '#38bdf8',
    secondaryHex: '#e2e8f0',
    emissiveHex: '#0284c7',
    baseSpeed: 9.4,
    maxSpeed: 18.0,
    lateralSpeed: 5.0,
    mobility: 0.78,
    abilityCooldownSec: 3.8,
    abilityDurationSec: 1.5,
  },
  platelet: {
    id: 'platelet',
    nameFa: 'پلاکت (تیم امداد)',
    nameEn: 'Platelet (Repair Medic)',
    shortNameFa: 'پلاکت',
    shortNameEn: 'Platelet',
    roleFa: 'تیم امداد',
    roleEn: 'Repair Medic',
    abilityFa: 'رشته فیبرین',
    abilityEn: 'Fibrin Anchor',
    colorHex: '#f59e0b',
    secondaryHex: '#fde68a',
    emissiveHex: '#b45309',
    baseSpeed: 10.6,
    maxSpeed: 17.5,
    lateralSpeed: 6.6,
    mobility: 0.96,
    abilityCooldownSec: 3.6,
    abilityDurationSec: 1.75,
  },
};

export const HERO_LIST: readonly HeroConfig[] = [
  HERO_CONFIGS.rbc,
  HERO_CONFIGS.wbc,
  HERO_CONFIGS.platelet,
] as const;

/**
 * Mutable ref-friendly input state shared between HeroControlHUD and BioScene
 * to guarantee zero per-frame object allocations in the WebGL loop.
 */
export interface HeroInputState {
  /** Horizontal steering inside vessel cross-section (-1..1) */
  moveX: number;
  /** Vertical steering inside vessel cross-section (-1..1) */
  moveY: number;
  /** Forward throttle modifier (-1 = brake, 0 = natural cruise, +1 = boost) */
  forward: number;
  /** Edge/level trigger for hero special ability */
  abilityPressed: boolean;
}

/**
 * Mutable live telemetry updated by cellularHeroScene and sampled smoothly by HeroControlHUD.
 */
export interface HeroArenaRuntimeStats {
  /** Simulated arterial flow velocity in mm/s */
  speedMmPerSec: number;
  /** Normalized speed ratio (0..1) */
  speedRatio: number;
  /** Remaining cooldown in seconds (0 = ready) */
  cooldownRemaining: number;
  /** Total cooldown duration for current hero in seconds */
  cooldownDuration: number;
  /** Active ability progress (0 = inactive, >0..1 = active) */
  abilityActiveRatio: number;
  /** Distance traveled inside vessel corridor (mm) */
  distanceMm: number;
}

export function createHeroInputState(): HeroInputState {
  return {
    moveX: 0,
    moveY: 0,
    forward: 0,
    abilityPressed: false,
  };
}

/** Shared zero-allocation mutable input ref for Phase 61+ Cellular Hero control */
export const heroInputState: HeroInputState = createHeroInputState();

/** Shared zero-allocation runtime stats updated in Three.js loop and read by HUD */
export const heroArenaRuntimeStats: HeroArenaRuntimeStats = {
  speedMmPerSec: 18,
  speedRatio: 0.4,
  cooldownRemaining: 0,
  cooldownDuration: HERO_CONFIGS.wbc.abilityCooldownSec,
  abilityActiveRatio: 0,
  distanceMm: 0,
};

export function resetHeroInputState(): void {
  heroInputState.moveX = 0;
  heroInputState.moveY = 0;
  heroInputState.forward = 0;
  heroInputState.abilityPressed = false;
}

export function resetHeroArenaRuntimeStats(hero: HeroType = 'wbc'): void {
  const cfg = HERO_CONFIGS[hero];
  heroArenaRuntimeStats.speedMmPerSec = Math.round(cfg.baseSpeed * 2.2);
  heroArenaRuntimeStats.speedRatio = 0.42;
  heroArenaRuntimeStats.cooldownRemaining = 0;
  heroArenaRuntimeStats.cooldownDuration = cfg.abilityCooldownSec;
  heroArenaRuntimeStats.abilityActiveRatio = 0;
  heroArenaRuntimeStats.distanceMm = 0;
}
