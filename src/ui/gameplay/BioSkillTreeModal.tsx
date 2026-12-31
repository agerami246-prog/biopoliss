import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CircleDot,
  Dna,
  FlaskConical,
  HeartPulse,
  Lock,
  Shield,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { useGameStore } from '../../core/gameStore';
import {
  SKILL_BRANCHES,
  SKILL_MAX_LEVEL,
  type SkillBranchId,
  type SkillBranchSpec,
  clampSkillLevel,
  getNextSkillCost,
} from '../../gameplay/skillTree';
import { LANGUAGE_META, t } from '../../i18n/translations';

const BRANCH_THEME: Record<
  SkillBranchSpec['accent'],
  {
    cardBorder: string;
    iconBox: string;
    pipActive: string;
    pipCurrent: string;
    effectBox: string;
    upgradeReady: string;
    factBox: string;
    factTitle: string;
  }
> = {
  crimson: {
    cardBorder: 'border-rose-400/25 bg-slate-900/75',
    iconBox: 'border-rose-400/40 bg-rose-500/15 text-rose-300',
    pipActive:
      'border-rose-300 bg-rose-500 text-white shadow-[0_0_10px_rgba(244,63,94,0.45)]',
    pipCurrent: 'border-rose-400/60 bg-rose-500/20 text-rose-200',
    effectBox: 'border-rose-400/20 bg-rose-950/30 text-rose-100',
    upgradeReady:
      'border-rose-400/75 bg-rose-500/25 text-rose-50 shadow-[0_0_20px_rgba(244,63,94,0.3)] hover:border-rose-300 hover:bg-rose-500/35 focus-visible:outline-rose-400',
    factBox: 'border-rose-400/25 bg-rose-950/25',
    factTitle: 'text-rose-200',
  },
  cyan: {
    cardBorder: 'border-sky-400/25 bg-slate-900/75',
    iconBox: 'border-sky-400/40 bg-sky-500/15 text-sky-300',
    pipActive:
      'border-sky-300 bg-sky-500 text-white shadow-[0_0_10px_rgba(56,189,248,0.45)]',
    pipCurrent: 'border-sky-400/60 bg-sky-500/20 text-sky-200',
    effectBox: 'border-sky-400/20 bg-sky-950/30 text-sky-100',
    upgradeReady:
      'border-sky-400/75 bg-sky-500/25 text-sky-50 shadow-[0_0_20px_rgba(56,189,248,0.3)] hover:border-sky-300 hover:bg-sky-500/35 focus-visible:outline-sky-400',
    factBox: 'border-sky-400/25 bg-sky-950/25',
    factTitle: 'text-sky-200',
  },
  emerald: {
    cardBorder: 'border-emerald-400/25 bg-slate-900/75',
    iconBox: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
    pipActive:
      'border-emerald-300 bg-emerald-500 text-white shadow-[0_0_10px_rgba(16,185,129,0.45)]',
    pipCurrent: 'border-amber-400/60 bg-amber-500/20 text-amber-200',
    effectBox: 'border-emerald-400/20 bg-emerald-950/30 text-emerald-100',
    upgradeReady:
      'border-emerald-400/75 bg-emerald-500/25 text-emerald-50 shadow-[0_0_20px_rgba(16,185,129,0.3)] hover:border-emerald-300 hover:bg-emerald-500/35 focus-visible:outline-emerald-400',
    factBox: 'border-emerald-400/25 bg-emerald-950/25',
    factTitle: 'text-emerald-200',
  },
};

function BranchIcon({
  branchId,
  className,
}: {
  branchId: SkillBranchId;
  className?: string;
}) {
  if (branchId === 'oxygen_speed') {
    return <CircleDot className={className} aria-hidden="true" />;
  }
  if (branchId === 'antibody_power') {
    return <Shield className={className} aria-hidden="true" />;
  }
  return <HeartPulse className={className} aria-hidden="true" />;
}

export function BioSkillTreeModal() {
  const isSkillTreeOpen = useGameStore((state) => state.isSkillTreeOpen);
  const bioPoints = useGameStore((state) => state.bioPoints);
  const skillLevels = useGameStore((state) => state.skillLevels);
  const language = useGameStore((state) => state.language);
  const setSkillTreeOpen = useGameStore((state) => state.setSkillTreeOpen);
  const upgradeSkill = useGameStore((state) => state.upgradeSkill);

  const [collapsedFacts, setCollapsedFacts] = useState<
    Record<SkillBranchId, boolean>
  >({
    oxygen_speed: false,
    antibody_power: false,
    lung_capacity: false,
  });

  useEffect(() => {
    if (!isSkillTreeOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setSkillTreeOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [isSkillTreeOpen, setSkillTreeOpen]);

  if (!isSkillTreeOpen) {
    return null;
  }

  const dir = LANGUAGE_META[language].dir;
  const bpUnit = t(language, 'bpUnit');

  const toggleFacts = (branchId: SkillBranchId) => {
    setCollapsedFacts((prev) => ({
      ...prev,
      [branchId]: !prev[branchId],
    }));
  };

  return (
    <div
      dir={dir}
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'skillTreeDialogAria')}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          setSkillTreeOpen(false);
        }
      }}
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-sm select-none sm:p-5"
    >
      <section className="relative flex w-full max-w-3xl max-h-[84dvh] flex-col overflow-y-auto overscroll-contain rounded-3xl border border-white/10 bg-slate-950/92 shadow-[0_28px_80px_rgba(2,6,23,0.9)] backdrop-blur-2xl">
        {/* Sticky Medical-Glass Header */}
        <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-white/10 bg-slate-950/92 px-4 py-3.5 backdrop-blur-2xl sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-emerald-400/40 bg-emerald-500/15 text-emerald-300 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
              <Dna className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-base font-bold tracking-tight text-slate-50 sm:text-lg">
                {t(language, 'skillTreeTitle')}
              </h2>
              <p className="truncate text-xs text-slate-400">
                {t(language, 'skillTreeSubtitle')}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {/* Glowing Bio Points (BP) Counter Pill */}
            <div
              title={t(language, 'bioPointsLabel')}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-amber-400/45 bg-amber-500/15 px-3 py-1.5 text-xs font-bold text-amber-100 shadow-[0_0_20px_rgba(245,158,11,0.22)]"
            >
              <Sparkles
                className="h-3.5 w-3.5 shrink-0 text-amber-300"
                aria-hidden="true"
              />
              <span className="hidden text-[11px] font-medium text-amber-200/90 sm:inline">
                {t(language, 'bioPointsLabel')}:
              </span>
              <span
                dir="ltr"
                className="font-mono text-sm font-extrabold tabular-nums text-amber-200"
              >
                {bioPoints} {bpUnit}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setSkillTreeOpen(false)}
              aria-label={t(language, 'skillTreeCloseAria')}
              className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border border-white/15 bg-slate-900/90 text-slate-300 transition-all duration-150 hover:border-white/30 hover:bg-slate-800 hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* 3 Scientific Skill Branches */}
        <div className="grid grid-cols-1 gap-3.5 p-4 sm:p-6">
          {SKILL_BRANCHES.map((branch) => {
            const theme = BRANCH_THEME[branch.accent];
            const level = clampSkillLevel(skillLevels[branch.id]);
            const isMaxed = level >= SKILL_MAX_LEVEL;
            const nextCost = getNextSkillCost(level);
            const nextSpec = isMaxed ? null : branch.levels[level];
            const canAfford = nextCost !== null && bioPoints >= nextCost;
            const isFactsCollapsed = collapsedFacts[branch.id];

            const branchName =
              language === 'fa' ? branch.nameFa : branch.nameEn;
            const branchSubtitle =
              language === 'fa' ? branch.subtitleFa : branch.subtitleEn;

            return (
              <article
                key={branch.id}
                className={`rounded-2xl border p-4 shadow-lg transition-colors ${theme.cardBorder}`}
              >
                {/* Branch Header + Level Pips + Upgrade CTA */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${theme.iconBox}`}
                    >
                      <BranchIcon branchId={branch.id} className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-50 sm:text-base">
                          {branchName}
                        </h3>
                        <span
                          dir="ltr"
                          className="rounded-md border border-white/10 bg-slate-950/75 px-1.5 py-0.5 font-mono text-[11px] font-bold tabular-nums text-slate-300"
                        >
                          {level}/{SKILL_MAX_LEVEL}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {branchSubtitle}
                      </p>

                      {/* 3 Visual Level Pips */}
                      <div
                        className="mt-2.5 flex items-center gap-1.5"
                        aria-label={`${t(language, 'levelLabel')} ${level} / ${SKILL_MAX_LEVEL}`}
                      >
                        {branch.levels.map((lv) => {
                          const unlocked = level >= lv.level;
                          const isNext = !isMaxed && lv.level === level + 1;
                          return (
                            <div
                              key={lv.level}
                              className={`inline-flex h-6 min-w-[32px] items-center justify-center rounded-lg border px-2 font-mono text-[11px] font-extrabold tabular-nums transition-all ${
                                unlocked
                                  ? theme.pipActive
                                  : isNext
                                    ? theme.pipCurrent
                                    : 'border-white/10 bg-slate-950/60 text-slate-500'
                              }`}
                            >
                              {lv.level}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Upgrade / Maxed Action */}
                  <div className="flex shrink-0 items-center sm:justify-end">
                    {isMaxed ? (
                      <div className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-emerald-400/50 bg-emerald-500/20 px-3.5 py-2 text-xs font-bold text-emerald-200">
                        <CheckCircle2
                          className="h-4 w-4 shrink-0 text-emerald-300"
                          aria-hidden="true"
                        />
                        <span>{t(language, 'maxedLabel')}</span>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => upgradeSkill(branch.id)}
                        className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl border px-4 py-2 text-xs font-bold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 sm:w-auto ${
                          canAfford
                            ? `${theme.upgradeReady} active:scale-95`
                            : 'cursor-not-allowed border-white/10 bg-slate-950/75 text-slate-500 opacity-75'
                        }`}
                      >
                        <Zap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{t(language, 'upgradeBtn')}</span>
                        <span
                          dir="ltr"
                          className="rounded-md bg-black/30 px-1.5 py-0.5 font-mono text-[11px] font-extrabold tabular-nums"
                        >
                          {nextCost} {bpUnit}
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Next Level Stat Effect Preview */}
                {nextSpec && (
                  <div
                    className={`mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${theme.effectBox}`}
                  >
                    <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                      <span className="font-semibold text-slate-300">
                        {t(language, 'nextLevelLabel')} (
                        {t(language, 'levelLabel')} {nextSpec.level}):
                      </span>
                      <span className="font-bold text-white">
                        {language === 'fa' ? nextSpec.titleFa : nextSpec.titleEn}
                      </span>
                      <span aria-hidden="true" className="text-slate-500">
                        ·
                      </span>
                      <span className="text-slate-200">
                        {language === 'fa' ? nextSpec.effectFa : nextSpec.effectEn}
                      </span>
                    </div>
                    {!canAfford && (
                      <span className="text-[11px] font-medium text-slate-400">
                        {t(language, 'insufficientBpLabel')}
                      </span>
                    )}
                  </div>
                )}

                {/* Unlocked Science Facts + Locked Teaser Pills */}
                <div className="mt-3 border-t border-white/10 pt-2.5">
                  <button
                    type="button"
                    onClick={() => toggleFacts(branch.id)}
                    aria-expanded={!isFactsCollapsed}
                    className="flex w-full items-center justify-between gap-2 rounded-lg py-1 text-start text-xs font-semibold text-slate-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <FlaskConical
                        className="h-3.5 w-3.5 shrink-0 text-cyan-300"
                        aria-hidden="true"
                      />
                      <span>{t(language, 'unlockedFactLabel')}</span>
                      <span
                        dir="ltr"
                        className="font-mono text-[11px] font-bold tabular-nums text-cyan-200"
                      >
                        ({level}/{SKILL_MAX_LEVEL})
                      </span>
                    </span>
                    {isFactsCollapsed ? (
                      <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    ) : (
                      <ChevronUp className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    )}
                  </button>

                  {!isFactsCollapsed && (
                    <div className="mt-2 space-y-2">
                      {branch.levels.map((lv) => {
                        const isUnlocked = level >= lv.level;
                        const lvTitle =
                          language === 'fa' ? lv.titleFa : lv.titleEn;
                        if (!isUnlocked) {
                          return (
                            <div
                              key={lv.level}
                              className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-950/60 px-3 py-2 text-[11px] text-slate-400"
                            >
                              <span className="inline-flex items-center gap-1.5">
                                <Lock
                                  className="h-3 w-3 shrink-0 text-slate-500"
                                  aria-hidden="true"
                                />
                                <span>
                                  {t(language, 'lockedFactHint').replace(
                                    '{level}',
                                    String(lv.level),
                                  )}
                                </span>
                              </span>
                              <span className="font-medium text-slate-500">
                                {lvTitle}
                              </span>
                            </div>
                          );
                        }
                        return (
                          <div
                            key={lv.level}
                            className={`rounded-xl border px-3 py-2.5 text-start ${theme.factBox}`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                              <span
                                className={`text-xs font-bold ${theme.factTitle}`}
                              >
                                {lv.level}. {lvTitle}
                              </span>
                              <span className="text-[11px] font-medium text-slate-300">
                                {language === 'fa' ? lv.effectFa : lv.effectEn}
                              </span>
                            </div>
                            <p className="mt-1 text-xs leading-6 text-slate-200">
                              {language === 'fa' ? lv.factFa : lv.factEn}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default BioSkillTreeModal;
