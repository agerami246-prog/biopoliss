# راهنمای جامع عامل هوشمند برای BioPolis (زیست‌شهر)

این مخزن شبیه‌ساز سه‌بعدی تعاملی آناتومی و پزشکی **BioPolis (زیست‌شهر)** است (React + TypeScript + Tailwind CSS + Vanilla Three.js + Web Audio API + Capacitor).

## قوانین پایه (الزامی)
- پیش از شروع هر فاز، فایل‌های `AGENTS.md`، `CURRENT_STATE.md` و `.github/prompts/run-phase.prompt.md` را مطالعه کن.
- **مرحله‌ی الزامی اول هر فاز:** خواندن و به‌کارگیری هر ۴ شخصیت تخصصی در پوشه‌ی `.github/agents/`:
  - `.github/agents/graphics-performance-architect.agent.md` (معمار گرافیک و عملکرد)
  - `.github/agents/art-clinical-director.agent.md` (کارگردان هنری/تخصصی)
  - `.github/agents/mobile-rtl-ux-specialist.agent.md` (متخصص UX موبایل و RTL)
  - `.github/agents/qa-reviewer.agent.md` (بازرس QA)
- **استانداردهای فنی:** ۱۰۰٪ رویه‌ای و آفلاین (بدون `.glb` یا مدیای خارجی)، منطق ماژولار در `src/gameplay/` و UI در `src/ui/gameplay/`، حفظ کامل سازگاری `biopolis_save_v1`، دوزبانه (`fa` RTL / `en` LTR) از طریق `src/i18n/translations.ts`، و پشتیبانی Android Back از طریق `src/core/nativeBridge.ts`.
- **دروازه‌ی تایید نهایی:** سبز کردن `npx tsc --noEmit` و `npm run build`، به‌روزرسانی `CURRENT_STATE.md` (زیر ۴۰ خط) و ذکر نقش هر ۴ شخصیت در گزارش پایان فاز.
