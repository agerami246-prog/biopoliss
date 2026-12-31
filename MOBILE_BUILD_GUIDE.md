# راهنمای ساخت خروجی موبایل (Android APK/AAB و iOS) | BioPolis Mobile Build Guide

این پروژه با معماری **Capacitor v6**، مسیر دارایی نسبی (`base: './'`)، مدیریت دکمه بازگشت سخت‌افزاری اندروید (`nativeBridge.ts`) و قفل بیداری صفحه (Screen Wake Lock) آماده خروجی بومی **Android** و **iOS** است.

---

## ۱. راهنمای فارسی (Persian Guide)

### پیش‌نیازهای سیستم محلی
- **Node.js 20+** و `npm`
- **Android Studio** (همراه با Android SDK، Build-Tools و JDK 17+) برای خروجی اندروید
- **Xcode 15+** روی macOS (همراه با CocoaPods) برای خروجی iOS

### گام ۱: نصب پکیج‌های Capacitor در محیط محلی (Local Machine)
پس از دانلود یا کلون کردن پروژه روی سیستم خود، در پوشه ریشه پروژه دستور زیر را اجرا کنید:

```bash
npm install
npm install @capacitor/core @capacitor/app @capacitor/splash-screen @capacitor/status-bar
npm install -D @capacitor/cli @capacitor/android @capacitor/ios
```

### گام ۲: ساخت باندل وب و افزودن پلتفرم‌های Android و iOS
فایل تنظیمات `capacitor.config.ts` از قبل در ریشه پروژه پیکربندی شده است (`appId: com.biopolis.anatomy3d`, `webDir: dist`).

```bash
# ۱. ساخت نسخه پروداکشن وب در پوشه dist
npm run build

# ۲. ایجاد پروژه‌های بومی اندروید و iOS (فقط بار اول)
npx cap add android
npx cap add ios

# ۳. همگام‌سازی فایل‌های وب و پلاگین‌ها
npm run cap:sync
```

### گام ۳: اجرا و تست روی گوشی واقعی (Real Device Testing)
- **اندروید:**
  1. دستور `npm run cap:android` را اجرا کنید تا پروژه در **Android Studio** باز شود.
  2. روی گوشی اندرویدی خود **USB Debugging** را فعال کرده و با کابل به سیستم متصل کنید.
  3. از نوار بالای Android Studio گوشی خود را انتخاب کرده و دکمه **Run (▶)** را بزنید.
- **iOS (روی macOS):**
  1. دستور `npm run cap:ios` را اجرا کنید تا پروژه در **Xcode** باز شود.
  2. از بخش **Signing & Capabilities** حساب Apple ID / Team خود را انتخاب کنید و روی آیفون متصل‌شده اجرا بگیرید.

### گام ۴: خروجی گرفتن فایل نصبی امضاشده (Signed Release `.APK` / `.AAB`)
1. در **Android Studio** از منوی بالا به مسیر **Build > Generate Signed App Bundle / APK...** بروید.
2. گزینه **APK** (برای نصب مستقیم و انتشار در کافه‌بازار/مایکت) یا **Android App Bundle (AAB)** (برای Google Play) را انتخاب کنید.
3. یک کلید امضا (**Keystore** / `.jks`) جدید بسازید یا کلید قبلی خود را انتخاب کنید.
4. نوع بیلد را روی **release** قرار دهید و روی **Create** کلیک کنید.
5. فایل نهایی در مسیر زیر تولید می‌شود:
   - `android/app/release/app-release.apk`
   - `android/app/release/app-release.aab`

---

## 2. English Guide (Production Android & iOS Build)

### Prerequisites
- **Node.js 20+** and `npm`
- **Android Studio** (Android SDK Platform 34+, JDK 17+) for Android builds
- **Xcode 15+** on macOS for iOS builds

### Step 1: Install Capacitor Packages Locally
Run the following commands in the project root on your local development machine:

```bash
npm install
npm install @capacitor/core @capacitor/app @capacitor/splash-screen @capacitor/status-bar
npm install -D @capacitor/cli @capacitor/android @capacitor/ios
```

### Step 2: Build Web Assets & Add Native Platforms
`capacitor.config.ts` is pre-configured at the root (`appId: com.biopolis.anatomy3d`, `webDir: dist`, dark `#020617` status/splash screens).

```bash
# Build production web bundle into ./dist
npm run build

# Add Android & iOS native projects (first time only)
npx cap add android
npx cap add ios

# Sync web assets and native configuration
npm run cap:sync
```

### Step 3: Run & Test on a Physical Device
- **Android:** Run `npm run cap:android` to build, sync, and launch **Android Studio**. Connect your Android device with USB Debugging enabled and press **Run (▶)**.
  - *Hardware Back Button:* Automatically handled by `src/core/nativeBridge.ts` — closes any active modal/drawer first (`Atlas`, `Scenarios`, `LayerManager`, `InterventionBar`, `DominoPanel`, `Settings`), pauses active simulation next, and exits cleanly from the Start Menu.
  - *Screen Wake Lock:* Automatically keeps the display awake while inspecting 3D anatomy (`screen === 'playing'`).
- **iOS:** Run `npm run cap:ios` on macOS to open **Xcode**, configure your Signing Team under **Signing & Capabilities**, and deploy to your iPhone/iPad.

### Step 4: Export a Signed Release `.APK` or `.AAB`
1. In **Android Studio**, open **Build > Generate Signed App Bundle / APK...**.
2. Choose **APK** (for direct installation) or **Android App Bundle (.aab)** (for Play Store).
3. Create or select your signing keystore (`.jks`), select the **release** build variant, and click **Create**.
4. Retrieve your signed release artifact from `android/app/release/app-release.apk` (or `.aab`).
