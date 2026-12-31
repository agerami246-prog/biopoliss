import { type FormEvent, useEffect, useState } from 'react';
import {
  Award,
  Check,
  CircleDot,
  ClipboardCheck,
  ClipboardCopy,
  Save,
  Shield,
  Sparkles,
  Star,
  TimerOff,
  Trophy,
  UserCheck,
  X,
} from 'lucide-react';
import { useGameStore } from '../../core/gameStore';
import {
  TRAINEE_CLASSES,
  type TraineeClass,
  type TraineeClassSpec,
  computeTotalSkillLevels,
  computeXpProgress,
  formatEntryTimestamp,
  formatInstructorReport,
  getMissionLabel,
  getTraineeClassSpec,
} from '../../gameplay/traineeProfile';
import { LANGUAGE_META, t } from '../../i18n/translations';

const CLASS_ACCENT_STYLES: Record<
  TraineeClassSpec['accent'],
  {
    badge: string;
    barFill: string;
    cardActive: string;
    iconBox: string;
    text: string;
    lvPill: string;
  }
> = {
  crimson: {
    badge:
      'border-rose-400/50 bg-rose-500/20 text-rose-200 shadow-[0_0_24px_rgba(244,63,94,0.28)]',
    barFill: 'bg-gradient-to-r from-rose-500 to-amber-400',
    cardActive:
      'border-rose-400/75 bg-rose-500/15 shadow-[0_0_20px_rgba(244,63,94,0.22)]',
    iconBox: 'border-rose-400/45 bg-rose-500/20 text-rose-300',
    text: 'text-rose-200',
    lvPill: 'border-rose-400/55 bg-rose-500/20 text-rose-100',
  },
  cyan: {
    badge:
      'border-cyan-400/50 bg-cyan-500/20 text-cyan-200 shadow-[0_0_24px_rgba(6,182,212,0.28)]',
    barFill: 'bg-gradient-to-r from-cyan-500 to-emerald-400',
    cardActive:
      'border-cyan-400/75 bg-cyan-500/15 shadow-[0_0_20px_rgba(6,182,212,0.22)]',
    iconBox: 'border-cyan-400/45 bg-cyan-500/20 text-cyan-300',
    text: 'text-cyan-200',
    lvPill: 'border-cyan-400/55 bg-cyan-500/20 text-cyan-100',
  },
  gold: {
    badge:
      'border-amber-400/50 bg-amber-500/20 text-amber-200 shadow-[0_0_24px_rgba(245,158,11,0.28)]',
    barFill: 'bg-gradient-to-r from-amber-500 to-yellow-300',
    cardActive:
      'border-amber-400/75 bg-amber-500/15 shadow-[0_0_20px_rgba(245,158,11,0.22)]',
    iconBox: 'border-amber-400/45 bg-amber-500/20 text-amber-300',
    text: 'text-amber-200',
    lvPill: 'border-amber-400/55 bg-amber-500/20 text-amber-100',
  },
};

function ClassBadgeIcon({
  icon,
  className,
}: {
  icon: TraineeClassSpec['icon'];
  className?: string;
}) {
  if (icon === 'oxygen') {
    return <CircleDot className={className} aria-hidden="true" />;
  }
  if (icon === 'immune') {
    return <Shield className={className} aria-hidden="true" />;
  }
  return <Sparkles className={className} aria-hidden="true" />;
}

async function copyTextWithFallback(text: string): Promise<boolean> {
  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function TraineeProfileModal() {
  const isProfileModalOpen = useGameStore(
    (state) => state.isProfileModalOpen,
  );
  const traineeProfile = useGameStore((state) => state.traineeProfile);
  const skillLevels = useGameStore((state) => state.skillLevels);
  const bioPoints = useGameStore((state) => state.bioPoints);
  const language = useGameStore((state) => state.language);
  const setProfileModalOpen = useGameStore(
    (state) => state.setProfileModalOpen,
  );
  const updateTraineeIdentity = useGameStore(
    (state) => state.updateTraineeIdentity,
  );

  const [nameInput, setNameInput] = useState(traineeProfile.displayName);
  const [codeInput, setCodeInput] = useState(traineeProfile.studentCode);
  const [selectedClass, setSelectedClass] = useState<TraineeClass>(
    traineeProfile.traineeClass,
  );
  const [savedToast, setSavedToast] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);

  useEffect(() => {
    if (!isProfileModalOpen) return;
    setNameInput(traineeProfile.displayName);
    setCodeInput(traineeProfile.studentCode);
    setSelectedClass(traineeProfile.traineeClass);
    setSavedToast(false);
    setCopiedToast(false);
  }, [
    isProfileModalOpen,
    traineeProfile.displayName,
    traineeProfile.studentCode,
    traineeProfile.traineeClass,
  ]);

  useEffect(() => {
    if (!isProfileModalOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setProfileModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [isProfileModalOpen, setProfileModalOpen]);

  useEffect(() => {
    if (!savedToast) return;
    const id = window.setTimeout(() => setSavedToast(false), 2200);
    return () => window.clearTimeout(id);
  }, [savedToast]);

  useEffect(() => {
    if (!copiedToast) return;
    const id = window.setTimeout(() => setCopiedToast(false), 2200);
    return () => window.clearTimeout(id);
  }, [copiedToast]);

  if (!isProfileModalOpen) {
    return null;
  }

  const dir = LANGUAGE_META[language].dir;
  const xpProgress = computeXpProgress(traineeProfile.xp);
  const activeClassSpec = getTraineeClassSpec(selectedClass);
  const activeTheme = CLASS_ACCENT_STYLES[activeClassSpec.accent];
  const { unlocked, maxTotal } = computeTotalSkillLevels(skillLevels);
  const rankTitle = language === 'fa' ? xpProgress.rankFa : xpProgress.rankEn;

  const handleSaveIdentity = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateTraineeIdentity(nameInput, codeInput, selectedClass);
    setSavedToast(true);
  };

  const handleCopyReport = async () => {
    const draftProfile = {
      ...traineeProfile,
      displayName: nameInput.trim(),
      studentCode: codeInput.trim(),
      traineeClass: selectedClass,
    };
    const report = formatInstructorReport(
      draftProfile,
      skillLevels,
      bioPoints,
      language,
    );
    const copied = await copyTextWithFallback(report);
    if (copied) {
      setCopiedToast(true);
    }
  };

  return (
    <div
      dir={dir}
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'profileDialogAria')}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          setProfileModalOpen(false);
        }
      }}
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-sm select-none sm:p-5"
    >
      <section className="relative flex w-full max-w-2xl max-h-[85dvh] flex-col overflow-y-auto overscroll-contain rounded-3xl border border-white/10 bg-slate-950/92 shadow-[0_28px_80px_rgba(2,6,23,0.9)] backdrop-blur-2xl">
        {/* Sticky RPG Identity Header */}
        <header className="sticky top-0 z-10 border-b border-white/10 bg-slate-950/92 px-4 py-3.5 backdrop-blur-2xl sm:px-6 sm:py-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${activeTheme.badge}`}
              >
                <ClassBadgeIcon
                  icon={activeClassSpec.icon}
                  className="h-6 w-6"
                />
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate text-base font-bold tracking-tight text-slate-50 sm:text-lg">
                    {t(language, 'profileTitle')}
                  </h2>
                  <span
                    dir="ltr"
                    className={`inline-flex items-center rounded-lg border px-2 py-0.5 font-mono text-xs font-extrabold tabular-nums ${activeTheme.lvPill}`}
                  >
                    {t(language, 'levelShort')} {xpProgress.level}
                  </span>
                </div>
                <p className={`mt-0.5 truncate text-xs font-semibold ${activeTheme.text}`}>
                  {rankTitle}
                  <span aria-hidden="true" className="mx-1.5 text-slate-500">
                    ·
                  </span>
                  <span className="text-slate-400">
                    {language === 'fa'
                      ? activeClassSpec.titleFa
                      : activeClassSpec.titleEn}
                  </span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setProfileModalOpen(false)}
              aria-label={t(language, 'profileCloseAria')}
              className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border border-white/15 bg-slate-900/90 text-slate-300 transition-all duration-150 hover:border-white/30 hover:bg-slate-800 hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Smooth XP Progress Bar */}
          <div className="mt-3 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold text-slate-300">
                {t(language, 'profileSubtitle')}
              </span>
              <span
                dir="ltr"
                className="shrink-0 font-mono font-bold tabular-nums text-slate-200"
              >
                {xpProgress.currentLevelXp} / {xpProgress.nextLevelXp}{' '}
                {t(language, 'xpUnit')}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800/90">
              <div
                style={{ width: `${xpProgress.progressPct}%` }}
                className={`h-full rounded-full transition-[width] duration-300 ${activeTheme.barFill}`}
              />
            </div>
          </div>
        </header>

        <div className="space-y-4 p-4 sm:p-6">
          {/* Trainee Identity & Class Form */}
          <form
            onSubmit={handleSaveIdentity}
            className="space-y-3.5 rounded-2xl border border-white/10 bg-slate-900/65 p-4"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block space-y-1.5 text-start">
                <span className="block text-xs font-semibold text-slate-200">
                  {t(language, 'studentNameLabel')}
                </span>
                <input
                  type="text"
                  inputMode="text"
                  maxLength={64}
                  value={nameInput}
                  onChange={(event) => setNameInput(event.target.value)}
                  placeholder={t(language, 'studentNamePlaceholder')}
                  className="select-text min-h-[42px] w-full rounded-xl border border-white/15 bg-slate-950/85 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/70 focus:outline-none focus:ring-1 focus:ring-cyan-400/40"
                />
              </label>

              <label className="block space-y-1.5 text-start">
                <span className="block text-xs font-semibold text-slate-200">
                  {t(language, 'studentIdLabel')}
                </span>
                <input
                  type="text"
                  inputMode="text"
                  dir="ltr"
                  maxLength={32}
                  value={codeInput}
                  onChange={(event) => setCodeInput(event.target.value)}
                  placeholder={t(language, 'studentIdPlaceholder')}
                  className="select-text min-h-[42px] w-full rounded-xl border border-white/15 bg-slate-950/85 px-3 py-2 font-mono text-sm tabular-nums text-cyan-100 placeholder:text-slate-500 focus:border-cyan-400/70 focus:outline-none focus:ring-1 focus:ring-cyan-400/40"
                />
              </label>
            </div>

            {/* 3 Selectable RPG Class Cards */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-slate-200">
                {t(language, 'specialtyClassLabel')}
              </div>
              <div
                role="radiogroup"
                aria-label={t(language, 'specialtyClassLabel')}
                className="grid grid-cols-1 gap-2 sm:grid-cols-3"
              >
                {TRAINEE_CLASSES.map((cls) => {
                  const isSelected = selectedClass === cls.id;
                  const clsTheme = CLASS_ACCENT_STYLES[cls.accent];
                  const title = language === 'fa' ? cls.titleFa : cls.titleEn;
                  const role = language === 'fa' ? cls.roleFa : cls.roleEn;
                  return (
                    <button
                      key={cls.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setSelectedClass(cls.id)}
                      className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-start transition-all duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                        isSelected
                          ? clsTheme.cardActive
                          : 'border-white/10 bg-slate-950/65 hover:border-white/25 hover:bg-slate-900/90'
                      }`}
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                          isSelected
                            ? clsTheme.iconBox
                            : 'border-white/10 bg-slate-900 text-slate-400'
                        }`}
                      >
                        <ClassBadgeIcon icon={cls.icon} className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-slate-100">
                          {title}
                        </div>
                        <div className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-slate-400">
                          {role}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="submit"
                className="inline-flex min-h-[42px] items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-cyan-400/60 bg-cyan-500/20 px-4 py-2 text-xs font-bold text-cyan-50 transition-all duration-150 hover:border-cyan-300 hover:bg-cyan-500/30 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                <Save className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
                <span>{t(language, 'saveProfileBtn')}</span>
              </button>

              {savedToast && (
                <span
                  role="status"
                  aria-live="polite"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/45 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-200"
                >
                  <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{t(language, 'profileSavedToast')}</span>
                </span>
              )}
            </div>
          </form>

          {/* 4 Compact Stats Grid */}
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-slate-900/65 px-3 py-2.5">
              <div className="text-[11px] font-medium text-slate-400">
                {t(language, 'statsMissionsLabel')}
              </div>
              <div
                dir="ltr"
                className="mt-1 font-mono text-lg font-extrabold tabular-nums text-slate-100"
              >
                {traineeProfile.totalMissions}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-slate-900/65 px-3 py-2.5">
              <div className="text-[11px] font-medium text-slate-400">
                {t(language, 'statsVictoriesLabel')}
              </div>
              <div
                dir="ltr"
                className="mt-1 font-mono text-lg font-extrabold tabular-nums text-emerald-300"
              >
                {traineeProfile.victories}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-slate-900/65 px-3 py-2.5">
              <div className="text-[11px] font-medium text-slate-400">
                {t(language, 'statsBestScoreLabel')}
              </div>
              <div
                dir="ltr"
                className="mt-1 font-mono text-lg font-extrabold tabular-nums text-cyan-200"
              >
                {traineeProfile.bestScore}
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-slate-900/65 px-3 py-2.5">
              <div className="text-[11px] font-medium text-slate-400">
                {t(language, 'statsSkillsLabel')}
              </div>
              <div
                dir="ltr"
                className="mt-1 font-mono text-lg font-extrabold tabular-nums text-amber-200"
              >
                {unlocked}/{maxTotal}
              </div>
            </div>
          </div>

          {/* Instructor Activity Log + Copy Report Action */}
          <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900/65 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <UserCheck
                  className="h-4 w-4 shrink-0 text-emerald-300"
                  aria-hidden="true"
                />
                <h3 className="text-sm font-bold text-slate-100">
                  {t(language, 'activityLogTitle')}
                </h3>
                <span
                  dir="ltr"
                  className="font-mono text-xs font-semibold tabular-nums text-slate-400"
                >
                  ({traineeProfile.activityLog.length})
                </span>
              </div>

              <button
                type="button"
                onClick={handleCopyReport}
                className={`inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 ${
                  copiedToast
                    ? 'border-emerald-400/70 bg-emerald-500/20 text-emerald-100 focus-visible:outline-emerald-400'
                    : 'border-amber-400/50 bg-amber-500/15 text-amber-100 hover:border-amber-300 hover:bg-amber-500/25 focus-visible:outline-amber-400'
                }`}
              >
                {copiedToast ? (
                  <>
                    <ClipboardCheck
                      className="h-3.5 w-3.5 shrink-0 text-emerald-300"
                      aria-hidden="true"
                    />
                    <span>{t(language, 'copiedToast')}</span>
                  </>
                ) : (
                  <>
                    <ClipboardCopy
                      className="h-3.5 w-3.5 shrink-0 text-amber-300"
                      aria-hidden="true"
                    />
                    <span>{t(language, 'copyReportBtn')}</span>
                  </>
                )}
              </button>
            </div>

            {traineeProfile.activityLog.length === 0 ? (
              <div className="rounded-xl border border-white/5 bg-slate-950/60 px-3.5 py-5 text-center text-xs leading-6 text-slate-400">
                {t(language, 'activityLogEmpty')}
              </div>
            ) : (
              <ul className="max-h-56 space-y-2 overflow-y-auto overscroll-contain pe-1">
                {traineeProfile.activityLog.map((entry) => {
                  const isWin = entry.outcome === 'victory';
                  const missionLabel = getMissionLabel(
                    entry.missionId,
                    language,
                  );
                  const timeLabel = formatEntryTimestamp(
                    entry.timestamp,
                    language,
                  );
                  return (
                    <li
                      key={entry.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-950/75 px-3 py-2.5 text-xs"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                            isWin
                              ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                              : 'border-rose-400/35 bg-rose-500/15 text-rose-300'
                          }`}
                        >
                          {isWin ? (
                            <Trophy className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <TimerOff className="h-4 w-4" aria-hidden="true" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="truncate font-bold text-slate-100">
                              {missionLabel}
                            </span>
                            <span
                              className={`text-[11px] font-semibold ${
                                isWin ? 'text-emerald-300' : 'text-rose-300'
                              }`}
                            >
                              · {isWin ? t(language, 'outcomeVictory') : t(language, 'outcomeTimeout')}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-400">
                            {timeLabel}
                          </div>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-2.5">
                        <div
                          dir="ltr"
                          aria-label={`${entry.stars}/3`}
                          className="inline-flex items-center gap-0.5 text-amber-300"
                        >
                          {[1, 2, 3].map((idx) => (
                            <Star
                              key={idx}
                              className={`h-3.5 w-3.5 ${
                                entry.stars >= idx
                                  ? 'text-amber-300'
                                  : 'text-slate-700'
                              }`}
                              fill={entry.stars >= idx ? 'currentColor' : 'none'}
                              aria-hidden="true"
                            />
                          ))}
                        </div>

                        <span
                          dir="ltr"
                          className="font-mono text-xs font-bold tabular-nums text-cyan-200"
                        >
                          {entry.score}
                        </span>

                        <span
                          dir="ltr"
                          className="inline-flex items-center gap-1 rounded-md border border-violet-400/30 bg-violet-500/15 px-1.5 py-0.5 font-mono text-[11px] font-extrabold tabular-nums text-violet-200"
                        >
                          <Award className="h-3 w-3 shrink-0" aria-hidden="true" />
                          +{entry.xpEarned} {t(language, 'xpUnit')}
                        </span>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

export default TraineeProfileModal;
