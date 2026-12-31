// BioPolis v3.3 — 20-Phase Mobile & Export Optimization Profile (Phases 211–230)
// Pure TypeScript, zero React/Three.js imports, zero per-frame allocations.

export type MobilePerfTier = 'low' | 'mid' | 'high';

export interface MobileRuntimeProfile {
  tier: MobilePerfTier;
  isTouchDevice: boolean;
  isNativeWebView: boolean;
  reducedMotion: boolean;
  maxPixelRatio: number;
  targetFps: number;
  instanceBudgetScale: number;
  shadowsEnabled: boolean;
  backdropBlurEnabled: boolean;
  maxActiveParticles: number;
  safeAreaMinTouchPx: 44;
  offlineExportReady: boolean;
}

export interface MobileOptimizationPhaseItem {
  phase: number;
  area: 'apk' | 'webgl' | 'memory' | 'ux' | 'offline';
  titleFa: string;
  titleEn: string;
  status: 'applied';
}

export const MOBILE_OPTIMIZATION_PHASES_20: readonly MobileOptimizationPhaseItem[] = [
  { phase: 211, area: 'apk', titleFa: 'قفل هم‌زمانی و جلوگیری از بیلدهای تکراری گیت‌هاب', titleEn: 'GitHub Actions concurrency guard', status: 'applied' },
  { phase: 212, area: 'apk', titleFa: 'کش هوشمند npm و Gradle برای بیلد سریع APK', titleEn: 'npm & Gradle CI caching', status: 'applied' },
  { phase: 213, area: 'apk', titleFa: 'تنظیم سقف تایم‌اوت ۲۵ دقیقه و حافظه JVM', titleEn: '25m timeout & Gradle JVM tuning', status: 'applied' },
  { phase: 214, area: 'apk', titleFa: 'حالت انتخاب خروجی debug یا release-unsigned', titleEn: 'Selectable APK build variant', status: 'applied' },
  { phase: 215, area: 'apk', titleFa: 'سقف نگه‌داری ۱۴ روزه آرتیفکت و تایید فایل APK', titleEn: 'APK artifact verification & retention', status: 'applied' },
  { phase: 216, area: 'apk', titleFa: 'فعال‌سازی R8 fullMode برای کاهش حجم APK', titleEn: 'R8 fullMode shrink tuning', status: 'applied' },
  { phase: 217, area: 'offline', titleFa: 'حذف فونت خارجی مسدودکننده از index.html', titleEn: 'Removed render-blocking external fonts', status: 'applied' },
  { phase: 218, area: 'offline', titleFa: 'آیکون برداری آفلاین SVG و مانیفست کامل PWA', titleEn: 'Offline vector SVG icon & PWA manifest', status: 'applied' },
  { phase: 219, area: 'offline', titleFa: 'Service Worker کش‌آفلاین ویژه مرورگر موبایل', titleEn: 'Web-only offline Service Worker', status: 'applied' },
  { phase: 220, area: 'offline', titleFa: 'تفکیک چانک data-story و es2020 در Vite', titleEn: 'Vite es2020 & data-story chunk split', status: 'applied' },
  { phase: 221, area: 'apk', titleFa: 'سخت‌سازی Capacitor (WebView 90+ و حذف لاگ)', titleEn: 'Hardened Capacitor production config', status: 'applied' },
  { phase: 222, area: 'webgl', titleFa: 'کاهش خودکار DPR روی گوشی‌های اقتصادی و میان‌رده', titleEn: 'Adaptive DPR cap by hardware tier', status: 'applied' },
  { phase: 223, area: 'webgl', titleFa: 'توقف حلقه WebGL پشت مودال‌های تمام‌صفحه', titleEn: 'WebGL render pause behind opaque modals', status: 'applied' },
  { phase: 224, area: 'webgl', titleFa: 'سایه‌زنی و ذرات مقیاس‌پذیر برای جلوگیری از داغی', titleEn: 'Tiered shadow & particle thermal budgets', status: 'applied' },
  { phase: 225, area: 'memory', titleFa: 'حذف backdrop-blur سنگین در WebView بومی اندروید', titleEn: 'Disabled heavy backdrop blur on native WebView', status: 'applied' },
  { phase: 226, area: 'memory', titleFa: 'ذخیره دوکلیدی آفلاین با بازیابی خودکار بکاپ', titleEn: 'Dual-key offline save backup recovery', status: 'applied' },
  { phase: 227, area: 'memory', titleFa: 'حفاظت خطای بارگذاری چانک با LazyModalBoundary', titleEn: 'Offline-safe LazyModalBoundary recovery', status: 'applied' },
  { phase: 228, area: 'ux', titleFa: 'قفل دوضربه‌ای دکمه بازگشت اندروید در صفحه اصلی', titleEn: 'Android double-back-to-exit guard', status: 'applied' },
  { phase: 229, area: 'ux', titleFa: 'بهینه‌سازی اسلایدرهای لمسی با هدف ۴۴ پیکسل', titleEn: '44px touch-friendly slider hit targets', status: 'applied' },
  { phase: 230, area: 'ux', titleFa: 'پشتیبانی کامل safe-area، قفل زوم ناخواسته و حرکت کاهش‌یافته', titleEn: 'Safe-area, zoom lock & reduced-motion polish', status: 'applied' },
];

export function detectMobileRuntimeProfile(): MobileRuntimeProfile {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      tier: 'mid',
      isTouchDevice: false,
      isNativeWebView: false,
      reducedMotion: false,
      maxPixelRatio: 1.5,
      targetFps: 60,
      instanceBudgetScale: 0.85,
      shadowsEnabled: true,
      backdropBlurEnabled: true,
      maxActiveParticles: 240,
      safeAreaMinTouchPx: 44,
      offlineExportReady: true,
    };
  }

  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : 4;
  const memGb = typeof nav.deviceMemory === 'number' ? nav.deviceMemory : 4;
  const isTouchDevice =
    'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth <= 900;
  const isNativeWebView =
    typeof document !== 'undefined' && document.body?.dataset?.biopolisNative === '1';
  const reducedMotion = Boolean(
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  );

  let tier: MobilePerfTier = 'high';
  if (cores <= 4 || memGb <= 3 || (isNativeWebView && memGb <= 4)) {
    tier = 'low';
  } else if (isTouchDevice || cores <= 6 || memGb <= 6) {
    tier = 'mid';
  }

  if (tier === 'low') {
    return {
      tier,
      isTouchDevice,
      isNativeWebView,
      reducedMotion,
      maxPixelRatio: 1.25,
      targetFps: 45,
      instanceBudgetScale: 0.55,
      shadowsEnabled: false,
      backdropBlurEnabled: false,
      maxActiveParticles: 120,
      safeAreaMinTouchPx: 44,
      offlineExportReady: true,
    };
  }

  if (tier === 'mid') {
    return {
      tier,
      isTouchDevice,
      isNativeWebView,
      reducedMotion,
      maxPixelRatio: 1.5,
      targetFps: 60,
      instanceBudgetScale: 0.78,
      shadowsEnabled: true,
      backdropBlurEnabled: !isNativeWebView,
      maxActiveParticles: 220,
      safeAreaMinTouchPx: 44,
      offlineExportReady: true,
    };
  }

  return {
    tier,
    isTouchDevice,
    isNativeWebView,
    reducedMotion,
    maxPixelRatio: 2.0,
    targetFps: 60,
    instanceBudgetScale: 1.0,
    shadowsEnabled: true,
    backdropBlurEnabled: !isNativeWebView,
    maxActiveParticles: 360,
    safeAreaMinTouchPx: 44,
    offlineExportReady: true,
  };
}
