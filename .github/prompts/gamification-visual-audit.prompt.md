# ممیزی گیمیفیکیشن و «نگو، نشان بده» (Gamification & Visual Audit — BioPolis)

این پرامپت را برای ممیزی و ارتقای مودال‌های بالینی (`src/ui/gameplay/`) و واکنش صحنه‌ی سه‌بعدی (`src/scene/` و `src/gameplay/`) اجرا کن؛ با حفظ کامل موتور ۱۱ دستگاه، `biopolis_save_v1` و بدون رگرسیون در فازهای قبلی.

---

## ۱. نقش‌های الزامی در این ممیزی
پیش از هر ویرایش، فایل‌های زیر را بخوان و هم‌زمان اعمال کن:
- `.github/agents/gamification-squad.md` (**تیم گیمیفیکیشن**: طراح پیشرفت بالینی، متخصص حس بازی و تنش، معمار انگیزش و ریتم)
- `.github/agents/show-dont-tell-squad.md` (**تیم نگو، نشان بده**: Micro-Copy First، بازخورد اندام و SVG، خوانایی غیررنگی)
- `.github/agents/graphics-performance-architect.agent.md` (Zero-Allocation، `SCRATCH_VEC3`/`SCRATCH_COLOR`، `disposeObject3D`، ۱۰۰٪ رویه‌ای)
- `.github/agents/art-clinical-director.agent.md` (زبان Medical Glass، دقت علمی و `src/core/bioAudio.ts`)
- `.github/agents/mobile-rtl-ux-specialist.agent.md` (`360px–430px`، `90dvh`، `stopPropagation`، `translations.ts`، Back/Escape)
- `.github/agents/qa-reviewer.agent.md` (`biopolis_save_v1`، `npx tsc --noEmit`، `npm run build`)

---

## ۲. مأموریت‌های اجرایی ممیزی
1. **پاک‌سازی و فشرده‌سازی متون بالینی (Micro-Copy First):**
   - مودال‌های بالینی هدف را بررسی کن و شرح حال‌ها، راهنماها، گزینه‌ها و پیام‌های خطای طولانی را به **حداکثر ۱ تا ۲ خط کوتاه، اسکن‌پذیر و بالینی** تبدیل کن.
   - تمام کلیدهای کوتاه‌شده را در هر دو زبان فارسی (RTL) و انگلیسی (LTR) داخل `src/i18n/translations.ts` همگام‌سازی کن.
2. **تبدیل توضیح متنی به نشانه‌ی بصری روی اندام و مانیتور (Show, Don't Tell):**
   - به‌جای توضیح متنیِ بهبود یا افت بیمار، واکنش مستقیم را به **مدل سه‌بعدی اندام** (تغییر رنگ پرفیوژن، تپش، انقباض/اتساع، و `organFlyTo` به نقطه بحران متناسب با جنسیت `male`/`female`) و **موج‌های زنده‌ی SVG** متصل کن.
   - تمام شاخص‌های عددی و مانیتورها را به **آیکون وضعیت + فلش روند (`↑`/`↓`/`→`) + `tabular-nums`** مجهز کن تا در کسری از ثانیه و بدون اتکا به رنگِ تنها قابل درک باشند.
3. **افزودن حس بازی، تنش و ریتم بالینی (Game Feel & Progression):**
   - هنگام تیتراسیون و مداخله، **نبض و تغییر رنگ مانیتور حیاتی**، **بیپ هشدار یا تثبیت رویه‌ای (`src/core/bioAudio.ts`)** و **واکنش فیزیکی اندام هدف** را هم‌زمان فعال کن.
   - ریتم «تثبیت اورژانسی ← تشخیص/تیتراسیون سریع ← پاداش نجات» را همراه با رتبه‌بندی شفاف **`S / A / B`** و نشان‌های تخصص تقویت کن، بی‌آن‌که ساختار ذخیره‌ی `biopolis_save_v1` بشکند.

---

## ۳. دروازه‌های غیرقابل‌تخطی و گزارش خروجی
- **صفر تغییر مخرب:** سازگاری کامل `biopolis_save_v1`، نبود `NaN`/`Infinity`، رعایت `SCRATCH_VEC3`/`SCRATCH_COLOR` در حلقه‌ی سه‌بعدی، و `disposeObject3D` در خروج.
- **ارگونومی موبایل:** بدون `overflow-x` در `360px–430px`، بدون همپوشانی مودال و با حفظ `stopPropagation` و Back/Escape (`nativeBridge.ts`).
- **تایید نهایی:** اجرای اجباری و سبز کردن `npx tsc --noEmit` و `npm run build`، و ارائه‌ی گزارش کوتاه شامل:
  - فهرست متون کوتاه‌شده و نشانه‌های بصری/۳D/صوتی اضافه‌شده
  - فایل‌های ویرایش‌شده و نتیجه‌ی بیلد
  - تاییدیه‌ی هر دو تیم (`Gamification Squad` و `Show, Don't Tell Squad`) و ۴ شخصیت اصلی.
