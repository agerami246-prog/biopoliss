import { Compass, GraduationCap, HeartPulse, PlayCircle, ShieldAlert, Sparkles, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { useGameStore } from '../../core/gameStore';
import {
  v2ExpansionStore,
  type UserRoleProfile,
} from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META } from '../../i18n/translations';

export default function RoleOnboardingModal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const roles: readonly {
    id: Exclude<UserRoleProfile, 'unset'>;
    titleFa: string;
    titleEn: string;
    descFa: string;
    descEn: string;
    tone: string;
    icon: typeof Compass;
  }[] = [
    {
      id: 'explorer',
      titleFa: 'دانش‌آموز / کاوشگر بدن زنده',
      titleEn: 'Student / Living Body Explorer',
      descFa: 'برش سه‌بعدی X-Ray، ۲۸ اسپات‌لایت آناتومی و اتاق فرمان ۲۴ ساعته',
      descEn: '3D X-Ray cutaway, 28 anatomy spotlights & 24h LifeSync dial',
      tone: 'border-cyan-400/45 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-100',
      icon: Compass,
    },
    {
      id: 'konkoor_teacher',
      titleFa: 'کنکور و کلاس درس (معلم)',
      titleEn: 'Biology Exam & Classroom (Teacher)',
      descFa: 'لیگ کنکور تجربی، مسابقه تیمی آفلاین و طرح درس ۱۵ تا ۴۵ دقیقه‌ای',
      descEn: 'Biology exam league, offline pass-and-play arena & lesson builder',
      tone: 'border-indigo-400/45 bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-100',
      icon: GraduationCap,
    },
    {
      id: 'clinical_115',
      titleFa: 'اورژانس ۱۱۵، کلینیک و سلامت خانواده',
      titleEn: 'Emergency 115, Clinics & Family Health',
      descFa: 'کمک‌های اولیه خانگی، ۲۰ کلینیک بالینی، تغذیه، دارو و آزمایش خون',
      descEn: 'Home first aid, 20 clinical labs, nutrition, meds & blood tests',
      tone: 'border-emerald-400/45 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-100',
      icon: HeartPulse,
    },
    {
      id: 'autism_calm',
      titleFa: 'دنیای آرام اوتیسم (ویژه والدین و کودک)',
      titleEn: 'Autism Calm World (Parents & Kids)',
      descFa: 'فضای تمام‌تصویری، قفل ضدتایمر و ضدآژیر کد قرمز + قفل خروج والدین',
      descEn: 'Visual-first calm world, zero timers/alarms + Parent Exit Gate',
      tone: 'border-sky-300/50 bg-sky-500/15 hover:bg-sky-500/25 text-sky-100',
      icon: Sparkles,
    },
  ];

  const handleSelectRole = (role: Exclude<UserRoleProfile, 'unset'>) => {
    if (soundEnabled) {
      bioAudioEngine.unlock();
      bioAudioEngine.playUiTone(role === 'autism_calm' ? 396 : 620, 'sine', 0.1, 0.05);
    }
    v2ExpansionStore.setRoleProfile(role);
    v2ExpansionStore.acceptSafetyDisclaimer();
    if (role === 'autism_calm') {
      v2ExpansionStore.setAutismSensoryLock(true);
      v2ExpansionStore.openV2Modal('autism');
      return;
    }
    v2ExpansionStore.closeV2Modal();
  };

  const handleLaunchSponsorDemo = () => {
    v2ExpansionStore.setRoleProfile('explorer');
    v2ExpansionStore.acceptSafetyDisclaimer();
    v2ExpansionStore.openV2Modal('demo');
  };

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/88 p-3 sm:p-5 pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)]"
    >
      <div className="w-full max-w-2xl max-h-[90dvh] overflow-y-auto overflow-x-hidden rounded-2xl border border-cyan-400/40 bg-slate-900/95 text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between gap-3 border-b border-slate-700/70 px-5 py-4">
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-cyan-100">
              {isFa ? 'به زیست‌شهر (نسخه ۳.۰ — ۲۱۰ فاز) خوش آمدید' : 'Welcome to BioPolis (v3.0 — 210 Phases)'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {isFa
                ? 'مسیر شروع خود را انتخاب کنید تا منو متناسب با هدف شما چیده شود (همه بخش‌ها همیشه در دسترس‌اند).'
                : 'Pick your starting path to organize the menu for your goal (all modules remain accessible anytime).'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              v2ExpansionStore.setRoleProfile('explorer');
              v2ExpansionStore.acceptSafetyDisclaimer();
              v2ExpansionStore.closeV2Modal();
            }}
            className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          {/* 4 Role Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {roles.map((r) => {
              const Icon = r.icon;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => handleSelectRole(r.id)}
                  className={`min-h-[84px] rounded-2xl border p-4 text-start transition flex items-start gap-3 ${r.tone}`}
                >
                  <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-950/50 border border-white/15">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm font-bold leading-snug">{isFa ? r.titleFa : r.titleEn}</div>
                    <div className="text-[11px] opacity-85 leading-relaxed">{isFa ? r.descFa : r.descEn}</div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* 3-Minute Sponsor / Judge Showcase Shortcut */}
          <button
            type="button"
            onClick={handleLaunchSponsorDemo}
            className="w-full min-h-[48px] rounded-xl border border-amber-400/45 bg-amber-500/15 hover:bg-amber-500/25 px-4 py-2.5 text-xs font-bold text-amber-100 flex items-center justify-center gap-2 transition"
          >
            <PlayCircle className="h-4 w-4 text-amber-300" />
            {isFa
              ? 'شروع تور نمایشی ۳ دقیقه‌ای ویژه حامیان، مدیران و داوران'
              : 'Launch 3-Minute Guided Showcase Tour (Sponsors & Judges)'}
          </button>

          {/* Scientific & Medical Educational Disclaimer */}
          <div className="rounded-xl border border-slate-700/80 bg-slate-950/75 p-3.5 flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-300 mt-0.5" />
            <p className="text-[11px] text-slate-300 leading-relaxed">
              {isFa
                ? 'شفاف‌سازی علمی و ایمنی: «زیست‌شهر» یک شبیه‌ساز آموزشی-تعاملی مبتنی بر کتب زیست‌شناسی دبیرستان و فیزیولوژی گایتون است و جایگزین تشخیص، تجویز یا مشاوره پزشک و تماس با اورژانس ۱۱۵ نیست.'
                : 'Educational Safety Notice: BioPolis is an interactive educational simulator grounded in standard biology and Guyton physiology curricula. It does not replace medical diagnosis, prescriptions, or emergency services (115/911).'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
