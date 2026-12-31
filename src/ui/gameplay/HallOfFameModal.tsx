import { type FormEvent, useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  CircleDot,
  ClipboardCheck,
  ClipboardCopy,
  Clock,
  Dna,
  Download,
  FileCode2,
  FileText,
  Flag,
  Flame,
  GraduationCap,
  KeyRound,
  Lock,
  LockOpen,
  Radar,
  RotateCcw,
  Shield,
  Sparkles,
  Star,
  Trophy,
  User,
  Wind,
  X,
} from 'lucide-react';
import { useGameStore } from '../../core/gameStore';
import {
  type MedalId,
  type MedalProgress,
  type MissionRecordSummary,
  buildAcademicTranscriptJson,
  buildAcademicTranscriptText,
  computeHallOfFame,
} from '../../gameplay/hallOfFame';
import {
  SKILL_BRANCHES,
  clampSkillLevel,
} from '../../gameplay/skillTree';
import {
  computeXpProgress,
  formatEntryTimestamp,
  getMissionLabel,
  getTraineeClassSpec,
} from '../../gameplay/traineeProfile';
import { LANGUAGE_META, t } from '../../i18n/translations';

const DEFAULT_INSTRUCTOR_PIN = '1150';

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

function triggerOfflineDownload(
  content: string,
  fileName: string,
  mimeType: string,
) {
  try {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch {
    // Ignore restricted file download errors in iframe
  }
}

function MedalIcon({
  id,
  className,
}: {
  id: MedalId;
  className?: string;
}) {
  switch (id) {
    case 'first_victory':
      return <Flag className={className} aria-hidden="true" />;
    case 'oxygen_ace':
      return <Wind className={className} aria-hidden="true" />;
    case 'immune_shield':
      return <Shield className={className} aria-hidden="true" />;
    case 'fibrin_master':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'wave_victor':
      return <Radar className={className} aria-hidden="true" />;
    case 'boss_slayer':
      return <Flame className={className} aria-hidden="true" />;
    case 'bio_scholar':
      return <Dna className={className} aria-hidden="true" />;
    case 'biopolis_commander':
      return <Award className={className} aria-hidden="true" />;
    default:
      return <Trophy className={className} aria-hidden="true" />;
  }
}

function StarRating({ count }: { count: number }) {
  return (
    <div className="inline-flex items-center gap-0.5" dir="ltr" aria-label={`${count} of 3 stars`}>
      {[1, 2, 3].map((starIdx) => {
        const isFilled = starIdx <= count;
        return (
          <Star
            key={starIdx}
            className={`h-3.5 w-3.5 shrink-0 ${
              isFilled
                ? 'fill-amber-400 text-amber-300 drop-shadow-[0_0_6px_rgba(251,191,36,0.6)]'
                : 'text-slate-600/70'
            }`}
            aria-hidden="true"
          />
        );
      })}
    </div>
  );
}

export function HallOfFameModal() {
  const isHallOfFameOpen = useGameStore((state) => state.isHallOfFameOpen);
  const traineeProfile = useGameStore((state) => state.traineeProfile);
  const skillLevels = useGameStore((state) => state.skillLevels);
  const bioPoints = useGameStore((state) => state.bioPoints);
  const language = useGameStore((state) => state.language);
  const setHallOfFameOpen = useGameStore((state) => state.setHallOfFameOpen);

  const [activeTab, setActiveTab] = useState<'medals' | 'instructor'>('medals');
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [isInstructorUnlocked, setIsInstructorUnlocked] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);
  const [downloadToast, setDownloadToast] = useState(false);

  // Reset PIN gate whenever modal opens or closes
  useEffect(() => {
    if (!isHallOfFameOpen) {
      setIsInstructorUnlocked(false);
      setPinInput('');
      setPinError(false);
      setCopiedToast(false);
      setDownloadToast(false);
      setActiveTab('medals');
    }
  }, [isHallOfFameOpen]);

  // Keyboard Escape listener
  useEffect(() => {
    if (!isHallOfFameOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setHallOfFameOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isHallOfFameOpen, setHallOfFameOpen]);

  if (!isHallOfFameOpen) {
    return null;
  }

  const dir = LANGUAGE_META[language].dir;
  const isRtl = dir === 'rtl';

  const hof = computeHallOfFame(traineeProfile, skillLevels, bioPoints);
  const xpInfo = computeXpProgress(traineeProfile.xp);
  const classSpec = getTraineeClassSpec(traineeProfile.traineeClass);

  const handleClose = () => {
    setHallOfFameOpen(false);
  };

  const handlePinSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (pinInput.trim() === DEFAULT_INSTRUCTOR_PIN) {
      setIsInstructorUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const handleCopyTranscript = async () => {
    const text = buildAcademicTranscriptText(
      traineeProfile,
      skillLevels,
      bioPoints,
      language,
    );
    const ok = await copyTextWithFallback(text);
    if (ok) {
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 2400);
    }
  };

  const handleDownloadTxt = () => {
    const text = buildAcademicTranscriptText(
      traineeProfile,
      skillLevels,
      bioPoints,
      language,
    );
    const studentTag =
      traineeProfile.studentCode.trim() ||
      traineeProfile.displayName.trim() ||
      'trainee';
    const cleanTag = studentTag.replace(/[^a-zA-Z0-9_\u0600-\u06FF]/g, '_');
    triggerOfflineDownload(
      text,
      `BioPolis_Transcript_${cleanTag}.txt`,
      'text/plain;charset=utf-8',
    );
    setDownloadToast(true);
    setTimeout(() => setDownloadToast(false), 2400);
  };

  const handleDownloadJson = () => {
    const jsonStr = buildAcademicTranscriptJson(
      traineeProfile,
      skillLevels,
      bioPoints,
    );
    const studentTag =
      traineeProfile.studentCode.trim() ||
      traineeProfile.displayName.trim() ||
      'trainee';
    const cleanTag = studentTag.replace(/[^a-zA-Z0-9_\u0600-\u06FF]/g, '_');
    triggerOfflineDownload(
      jsonStr,
      `BioPolis_Transcript_${cleanTag}.json`,
      'application/json;charset=utf-8',
    );
    setDownloadToast(true);
    setTimeout(() => setDownloadToast(false), 2400);
  };

  return (
    <div
      dir={dir}
      role="dialog"
      aria-modal="true"
      aria-labelledby="hall-of-fame-title"
      aria-label={t(language, 'hallOfFameDialogAria')}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md transition-opacity duration-200 sm:p-5"
      onClick={handleClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-slate-950/95 text-slate-100 shadow-[0_32px_80px_rgba(2,6,23,0.85)] backdrop-blur-2xl"
      >
        {/* Sticky Header with Title & Tab Switcher */}
        <div className="shrink-0 border-b border-white/[0.08] bg-slate-950/80 px-5 pt-5 pb-3 backdrop-blur-xl">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-amber-400/40 bg-amber-500/15 text-amber-300 shadow-[0_0_22px_rgba(251,191,36,0.22)]">
                <Trophy className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h2
                  id="hall-of-fame-title"
                  className="text-base font-extrabold tracking-tight text-slate-50 sm:text-lg"
                >
                  {t(language, 'hallOfFameTitle')}
                </h2>
                <p className="text-xs text-slate-400">
                  {t(language, 'hallOfFameSubtitle')}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label={t(language, 'hallOfFameCloseAria')}
              className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition-all duration-150 hover:border-white/20 hover:bg-white/[0.08] hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Segmented 2-Tab Navigation */}
          <div
            role="tablist"
            className="mt-4 flex w-full items-center rounded-2xl border border-white/10 bg-slate-900/80 p-1 text-xs font-bold"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'medals'}
              onClick={() => setActiveTab('medals')}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2 transition-all duration-150 active:scale-98 ${
                activeTab === 'medals'
                  ? 'border border-amber-400/50 bg-amber-500/20 text-amber-100 shadow-[0_0_16px_rgba(245,158,11,0.25)]'
                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
              }`}
            >
              <Award className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
              <span>{t(language, 'medalsTab')}</span>
              <span
                dir="ltr"
                className="rounded-md bg-black/40 px-1.5 py-0.5 font-mono text-[11px] font-extrabold text-amber-200"
              >
                {hof.unlockedCount}/8
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'instructor'}
              onClick={() => setActiveTab('instructor')}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl py-2 transition-all duration-150 active:scale-98 ${
                activeTab === 'instructor'
                  ? 'border border-cyan-400/50 bg-cyan-500/20 text-cyan-100 shadow-[0_0_16px_rgba(6,182,212,0.25)]'
                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
              }`}
            >
              {isInstructorUnlocked ? (
                <LockOpen className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
              ) : (
                <Lock className="h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
              )}
              <span>{t(language, 'instructorTab')}</span>
              {isInstructorUnlocked && (
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
              )}
            </button>
          </div>
        </div>

        {/* Scrollable Modal Body */}
        <div className="flex-1 space-y-6 overflow-y-auto overscroll-contain p-5 touch-pan-y">
          {activeTab === 'medals' ? (
            /* ========================================================================= */
            /* TAB 1: PLAYER VIEW — MEDALS & PERSONAL RECORDS                            */
            /* ========================================================================= */
            <div className="space-y-6">
              {/* 3-Tile Summary Strip */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {/* 1. Medals Unlocked */}
                <div className="flex items-center gap-3 rounded-2xl border border-amber-400/30 bg-amber-500/10 p-3.5 shadow-sm">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/20 text-amber-300">
                    <Trophy className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-amber-200/80">
                      {t(language, 'medalsUnlockedCount')}
                    </div>
                    <div
                      dir="ltr"
                      className="text-lg font-black tabular-nums text-amber-100"
                    >
                      {hof.unlockedCount} / {hof.totalCount}
                    </div>
                  </div>
                </div>

                {/* 2. Total Stars */}
                <div className="flex items-center gap-3 rounded-2xl border border-yellow-400/30 bg-yellow-500/10 p-3.5 shadow-sm">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-yellow-400/40 bg-yellow-500/20 text-yellow-300">
                    <Star className="h-5 w-5 fill-yellow-400" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-yellow-200/80">
                      {t(language, 'starsEarnedTotal')}
                    </div>
                    <div
                      dir="ltr"
                      className="text-lg font-black tabular-nums text-yellow-100"
                    >
                      {hof.totalStarsEarned} / 15 ★
                    </div>
                  </div>
                </div>

                {/* 3. Scientific Mastery Gauge */}
                <div className="flex items-center gap-3 rounded-2xl border border-cyan-400/30 bg-cyan-500/10 p-3.5 shadow-sm">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-500/20 text-cyan-300">
                    <GraduationCap className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between text-[11px] font-medium text-cyan-200/80">
                      <span>{t(language, 'scientificMastery')}</span>
                      <span dir="ltr" className="font-mono font-bold text-cyan-100">
                        {hof.scientificMasteryPct}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-900">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-300"
                        style={{ width: `${hof.scientificMasteryPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 8 Medals Responsive Grid */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-300">
                    {t(language, 'medalsUnlockedCount')} ({hof.unlockedCount}/8)
                  </h3>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {hof.medals.map((medal: MedalProgress) => {
                    const isUnlocked = medal.unlocked;
                    const title = language === 'fa' ? medal.titleFa : medal.titleEn;
                    const desc = language === 'fa' ? medal.descFa : medal.descEn;
                    const progressText =
                      language === 'fa'
                        ? medal.progressTextFa
                        : medal.progressTextEn;

                    return (
                      <div
                        key={medal.id}
                        className={`flex items-start gap-3 rounded-2xl border p-3.5 transition-all duration-150 ${
                          isUnlocked
                            ? 'border-amber-400/45 bg-amber-500/[0.08] shadow-[0_0_18px_rgba(245,158,11,0.12)]'
                            : 'border-white/[0.07] bg-white/[0.02] text-slate-400 opacity-60'
                        }`}
                      >
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                            isUnlocked
                              ? 'border-amber-400/60 bg-amber-500/20 text-amber-300 shadow-[0_0_14px_rgba(251,191,36,0.35)]'
                              : 'border-white/10 bg-slate-900/60 text-slate-500'
                          }`}
                        >
                          <MedalIcon id={medal.id} className="h-5 w-5" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`truncate text-xs font-extrabold ${
                                isUnlocked ? 'text-amber-100' : 'text-slate-300'
                              }`}
                            >
                              {title}
                            </span>
                            {isUnlocked ? (
                              <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-amber-400/45 bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                                <span>{progressText}</span>
                              </span>
                            ) : (
                              <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-white/10 bg-slate-900/80 px-1.5 py-0.5 text-[10px] text-slate-400">
                                <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                                <span>{progressText}</span>
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                            {desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Personal Mission Records (All 5 Modes) */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-300">
                  {t(language, 'personalRecordsTitle')}
                </h3>

                <div className="space-y-2.5">
                  {hof.recordsList.map((rec: MissionRecordSummary) => {
                    const missionTitle =
                      language === 'fa' ? rec.titleFa : rec.titleEn;
                    const hasRuns = rec.attempts > 0;

                    return (
                      <div
                        key={rec.missionId}
                        className="flex flex-col justify-between gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-3.5 transition-all duration-150 sm:flex-row sm:items-center"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
                            {rec.missionId === 'oxygen_courier' ? (
                              <Wind className="h-5 w-5" />
                            ) : rec.missionId === 'immune_patrol' ? (
                              <Shield className="h-5 w-5" />
                            ) : rec.missionId === 'platelet_rescue' ? (
                              <Sparkles className="h-5 w-5" />
                            ) : rec.missionId === 'wave_defense' ? (
                              <Radar className="h-5 w-5" />
                            ) : (
                              <Flame className="h-5 w-5" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <h4 className="truncate text-xs font-bold text-slate-100">
                              {missionTitle}
                            </h4>
                            <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-400">
                              {hasRuns ? (
                                <>
                                  <span>
                                    {rec.victories} / {rec.attempts}{' '}
                                    {language === 'fa' ? 'برد' : 'wins'}
                                  </span>
                                  <span aria-hidden="true" className="text-slate-600">
                                    •
                                  </span>
                                  <span className="font-mono text-cyan-300">
                                    {rec.winRatePct}% {t(language, 'winRateLabel')}
                                  </span>
                                </>
                              ) : (
                                <span className="text-slate-500 italic">
                                  {t(language, 'noRecordsYet')}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Stars & Best Score */}
                        <div className="flex shrink-0 items-center justify-between gap-4 border-t border-white/[0.05] pt-2 sm:border-t-0 sm:pt-0">
                          <StarRating count={rec.bestStars} />

                          <div className="text-end">
                            <div className="text-[10px] text-slate-400">
                              {t(language, 'bestScoreLabel')}
                            </div>
                            <div
                              dir="ltr"
                              className="font-mono text-xs font-black tabular-nums text-amber-200"
                            >
                              {rec.bestScore.toLocaleString()}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            /* ========================================================================= */
            /* TAB 2: INSTRUCTOR VIEW — SECRET PIN GATE & ACADEMIC TRANSCRIPT            */
            /* ========================================================================= */
            <div className="space-y-6">
              {!isInstructorUnlocked ? (
                /* PIN Gate Locked Card */
                <div className="mx-auto max-w-md space-y-4 rounded-3xl border border-cyan-400/30 bg-gradient-to-b from-cyan-950/40 via-slate-950/80 to-slate-950 p-6 text-center shadow-xl">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/40 bg-cyan-500/20 text-cyan-300 shadow-[0_0_24px_rgba(6,182,212,0.3)]">
                    <KeyRound className="h-7 w-7" aria-hidden="true" />
                  </div>

                  <div>
                    <h3 className="text-base font-extrabold text-slate-50">
                      {t(language, 'pinLockedTitle')}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-400">
                      {t(language, 'pinLockedDesc')}
                    </p>
                  </div>

                  <form onSubmit={handlePinSubmit} className="space-y-3 pt-2">
                    <div className="relative mx-auto max-w-[200px]">
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={6}
                        value={pinInput}
                        onChange={(e) => {
                          setPinInput(e.target.value);
                          if (pinError) setPinError(false);
                        }}
                        placeholder={t(language, 'pinPlaceholder')}
                        aria-label={t(language, 'instructorPinPrompt')}
                        className={`w-full rounded-2xl border px-4 py-2.5 text-center font-mono text-lg font-bold tracking-widest text-white shadow-inner transition-colors duration-150 focus:outline-none ${
                          pinError
                            ? 'border-rose-400/70 bg-rose-950/40 focus:border-rose-300'
                            : 'border-white/15 bg-slate-900/90 focus:border-cyan-400'
                        }`}
                      />
                    </div>

                    {pinError && (
                      <p className="text-xs font-semibold text-rose-400">
                        {t(language, 'invalidPinMsg')}
                      </p>
                    )}

                    <p className="text-[11px] text-slate-500">
                      {t(language, 'instructorPinPrompt')}
                    </p>

                    <button
                      type="submit"
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-cyan-400/60 bg-cyan-500/25 px-4 py-2.5 text-xs font-bold text-cyan-50 shadow-lg transition-all duration-150 hover:border-cyan-300 hover:bg-cyan-500/35 active:scale-98 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                    >
                      <LockOpen className="h-4 w-4" aria-hidden="true" />
                      <span>{t(language, 'unlockInstructorBtn')}</span>
                    </button>
                  </form>
                </div>
              ) : (
                /* Unlocked Academic Transcript & Export Tools */
                <div className="space-y-6">
                  {/* Status Banner with Relock Action */}
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-200">
                    <div className="flex items-center gap-2">
                      <LockOpen className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
                      <span>{t(language, 'instructorUnlockedBadge')}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setIsInstructorUnlocked(false);
                        setPinInput('');
                      }}
                      className="inline-flex items-center gap-1 text-[11px] text-slate-400 transition-colors hover:text-slate-200"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>{t(language, 'relockBtn')}</span>
                    </button>
                  </div>

                  {/* 3 One-Tap Export Buttons */}
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {/* 1. Copy Full Transcript */}
                    <button
                      type="button"
                      onClick={handleCopyTranscript}
                      className="flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-cyan-400/40 bg-cyan-500/15 px-3 py-2 text-xs font-bold text-cyan-100 shadow transition-all duration-150 hover:border-cyan-300 hover:bg-cyan-500/25 active:scale-98"
                    >
                      {copiedToast ? (
                        <>
                          <ClipboardCheck className="h-4 w-4 text-emerald-300" />
                          <span className="text-emerald-200">
                            {t(language, 'copiedToast')}
                          </span>
                        </>
                      ) : (
                        <>
                          <ClipboardCopy className="h-4 w-4 text-cyan-300" />
                          <span>{t(language, 'copyTranscriptBtn')}</span>
                        </>
                      )}
                    </button>

                    {/* 2. Download TXT */}
                    <button
                      type="button"
                      onClick={handleDownloadTxt}
                      className="flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-bold text-slate-100 shadow transition-all duration-150 hover:border-white/30 hover:bg-white/[0.08] active:scale-98"
                    >
                      <FileText className="h-4 w-4 text-amber-300" />
                      <span>{t(language, 'downloadTxtBtn')}</span>
                    </button>

                    {/* 3. Download JSON */}
                    <button
                      type="button"
                      onClick={handleDownloadJson}
                      className="flex min-h-[44px] items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-bold text-slate-100 shadow transition-all duration-150 hover:border-white/30 hover:bg-white/[0.08] active:scale-98"
                    >
                      <FileCode2 className="h-4 w-4 text-violet-300" />
                      <span>{t(language, 'downloadJsonBtn')}</span>
                    </button>
                  </div>

                  {downloadToast && (
                    <div className="rounded-xl border border-emerald-400/40 bg-emerald-950/80 px-4 py-2 text-center text-xs font-bold text-emerald-200">
                      {t(language, 'downloadedToast')}
                    </div>
                  )}

                  {/* Student Identity Card */}
                  <div className="space-y-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
                    <h4 className="flex items-center gap-2 text-xs font-bold text-slate-300">
                      <User className="h-4 w-4 text-cyan-300" />
                      <span>{t(language, 'studentCardTitle')}</span>
                    </h4>

                    <div className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
                      <div className="rounded-xl border border-white/[0.05] bg-black/30 p-2.5">
                        <span className="text-[10px] text-slate-400">
                          {t(language, 'studentNameLabel')}
                        </span>
                        <div className="truncate font-bold text-slate-100">
                          {traineeProfile.displayName.trim() ||
                            t(language, 'studentCodeUnset')}
                        </div>
                      </div>

                      <div className="rounded-xl border border-white/[0.05] bg-black/30 p-2.5">
                        <span className="text-[10px] text-slate-400">
                          {t(language, 'studentIdLabel')}
                        </span>
                        <div
                          dir="ltr"
                          className="truncate font-mono font-bold text-cyan-200"
                        >
                          {traineeProfile.studentCode.trim() ||
                            t(language, 'studentCodeUnset')}
                        </div>
                      </div>

                      <div className="rounded-xl border border-white/[0.05] bg-black/30 p-2.5">
                        <span className="text-[10px] text-slate-400">
                          {t(language, 'specialtyClassLabel')}
                        </span>
                        <div className="truncate font-bold text-slate-100">
                          {language === 'fa'
                            ? classSpec.titleFa
                            : classSpec.titleEn}
                        </div>
                      </div>

                      <div className="rounded-xl border border-white/[0.05] bg-black/30 p-2.5">
                        <span className="text-[10px] text-slate-400">
                          {t(language, 'levelShort')} / {t(language, 'xpUnit')}
                        </span>
                        <div
                          dir="ltr"
                          className="truncate font-mono font-bold text-violet-200"
                        >
                          Lv. {xpInfo.level} ({traineeProfile.xp} XP)
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Skill Tree Mastery Breakdown (X/9) */}
                  <div className="space-y-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
                    <div className="flex items-center justify-between">
                      <h4 className="flex items-center gap-2 text-xs font-bold text-slate-300">
                        <Dna className="h-4 w-4 text-emerald-300" />
                        <span>{t(language, 'skillBreakdownTitle')}</span>
                      </h4>
                      <span
                        dir="ltr"
                        className="font-mono text-xs font-bold text-emerald-200"
                      >
                        {hof.unlockedSkillsCount} / {hof.maxSkillLevelsCount}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                      {SKILL_BRANCHES.map((b) => {
                        const lv = clampSkillLevel(skillLevels[b.id]);
                        const branchName =
                          language === 'fa' ? b.nameFa : b.nameEn;
                        return (
                          <div
                            key={b.id}
                            className="rounded-xl border border-white/[0.05] bg-black/30 p-2.5 text-xs"
                          >
                            <div className="truncate font-bold text-slate-200">
                              {branchName}
                            </div>
                            <div className="mt-1 flex items-center justify-between">
                              <span
                                dir="ltr"
                                className="font-mono text-[11px] font-bold text-cyan-300"
                              >
                                Lv. {lv} / 3
                              </span>
                              {lv === 3 && (
                                <span className="rounded bg-emerald-500/20 px-1 py-0.5 text-[9px] font-bold text-emerald-200">
                                  {language === 'fa' ? 'تکمیل' : 'Max'}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Chronological Mission Activity Log Table */}
                  <div className="space-y-3 rounded-2xl border border-white/[0.07] bg-white/[0.03] p-4">
                    <h4 className="flex items-center gap-2 text-xs font-bold text-slate-300">
                      <Clock className="h-4 w-4 text-amber-300" />
                      <span>{t(language, 'auditLogTitle')}</span>
                    </h4>

                    {traineeProfile.activityLog.length === 0 ? (
                      <p className="py-4 text-center text-xs text-slate-500">
                        {t(language, 'noRecordsYet')}
                      </p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-start text-[11px]">
                          <thead>
                            <tr className="border-b border-white/[0.08] text-slate-400">
                              <th className="py-2 text-start font-medium">#</th>
                              <th className="py-2 text-start font-medium">
                                {t(language, 'statsMissionsLabel')}
                              </th>
                              <th className="py-2 text-start font-medium">
                                {language === 'fa' ? 'نتیجه' : 'Outcome'}
                              </th>
                              <th className="py-2 text-start font-medium">
                                {language === 'fa' ? 'ستاره' : 'Stars'}
                              </th>
                              <th className="py-2 text-start font-medium">
                                {t(language, 'bestScoreLabel')}
                              </th>
                              <th className="py-2 text-start font-medium">
                                {t(language, 'xpEarnedLabel')}
                              </th>
                              <th className="py-2 text-end font-medium">
                                {language === 'fa' ? 'زمان' : 'Date'}
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/[0.04]">
                            {traineeProfile.activityLog.map((entry, idx) => (
                              <tr
                                key={entry.id}
                                className="transition-colors hover:bg-white/[0.02]"
                              >
                                <td className="py-2 font-mono text-slate-500">
                                  {idx + 1}
                                </td>
                                <td className="py-2 font-bold text-slate-200">
                                  {getMissionLabel(entry.missionId, language)}
                                </td>
                                <td className="py-2">
                                  <span
                                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                      entry.outcome === 'victory'
                                        ? 'bg-emerald-500/20 text-emerald-300'
                                        : 'bg-rose-500/20 text-rose-300'
                                    }`}
                                  >
                                    {entry.outcome === 'victory'
                                      ? t(language, 'outcomeVictory')
                                      : t(language, 'outcomeTimeout')}
                                  </span>
                                </td>
                                <td className="py-2">
                                  <StarRating count={entry.stars} />
                                </td>
                                <td
                                  dir="ltr"
                                  className="py-2 font-mono font-bold text-amber-200 text-start"
                                >
                                  {entry.score.toLocaleString()}
                                </td>
                                <td
                                  dir="ltr"
                                  className="py-2 font-mono font-bold text-cyan-200 text-start"
                                >
                                  +{entry.xpEarned}
                                </td>
                                <td
                                  dir="ltr"
                                  className="py-2 text-end font-mono text-[10px] text-slate-400"
                                >
                                  {formatEntryTimestamp(
                                    entry.timestamp,
                                    language,
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default HallOfFameModal;
