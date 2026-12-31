import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  HeartPulse,
  ShieldAlert,
  Sparkles,
  Volume2,
  Wind,
  X,
} from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { useGameStore } from '../../core/gameStore';
import {
  resolveNeutroDialogue,
  sanitizeEffectForSensoryLock,
} from '../../gameplay/story/storyCampaignEngine';
import {
  STORY_CALM_STATIONS,
  STORY_MAIN_EPISODES,
} from '../../gameplay/story/storyEpisodesData';
import type {
  StoryChoiceSpec,
  StoryEpisodeId,
  StorySpeakerId,
} from '../../gameplay/story/storyTypes';
import { useV2ExpansionStore, v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

const SPEAKER_BADGE: Record<StorySpeakerId, { fa: string; en: string; tone: string }> = {
  neutro: { fa: 'نوترو (راهنما)', en: 'Neutro (Guide)', tone: 'text-cyan-300' },
  spark: { fa: 'جرقه (نورون)', en: 'Spark (Neuron)', tone: 'text-amber-300' },
  reddy: { fa: 'رِدی (گلبول قرمز)', en: 'Reddy (RBC)', tone: 'text-rose-300' },
  sentinel: { fa: 'دژبان (نوتروفیل)', en: 'Sentinel (Neutrophil)', tone: 'text-emerald-300' },
};

export default function StoryOverlayHUD() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const activeTrack = useV2ExpansionStore((s) => s.activeStoryTrack);
  const autismLock = useV2ExpansionStore((s) => s.autismSensoryLock);
  const progress = useV2ExpansionStore((s) => s.progress);
  const storyProgress = progress.storyProgress;

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  // Enforce hard autism track isolation whenever autismSensoryLock is active
  const effectiveTrack = autismLock ? 'autism_blue_bubble' : activeTrack;

  const [episodeId, setEpisodeId] = useState<StoryEpisodeId>(storyProgress.currentEpisodeId);
  const [selectedChoice, setSelectedChoice] = useState<StoryChoiceSpec | null>(null);
  const [calmIdx, setCalmIdx] = useState(0);
  const [calmTaps, setCalmTaps] = useState(0);
  const [parentGateOpen, setParentGateOpen] = useState(false);

  const currentEpisode =
    STORY_MAIN_EPISODES.find((e) => e.id === episodeId) ?? STORY_MAIN_EPISODES[0];
  const currentCalm = STORY_CALM_STATIONS[calmIdx] ?? STORY_CALM_STATIONS[0];

  const completedLabIds = useMemo(() => {
    const labs: string[] = [];
    if (progress.sleepHabitsDone.length > 0) labs.push('circadianLab');
    if (progress.microbiomeHabitsDone.length > 0) labs.push('microbiomeLab');
    if (progress.breathCalmCycles > 0) labs.push('breathStressLab');
    if (progress.cardioHabitsDone.length > 0) labs.push('cardioWellness');
    if (progress.classroomSessionsPlayed > 0) labs.push('vaccineImmunityLab');
    return labs;
  }, [progress]);

  const lifeBalanceScore = useMemo(() => {
    const habits =
      progress.nutritionHabitsDone.length +
      progress.sleepHabitsDone.length +
      progress.cardioHabitsDone.length +
      progress.microbiomeHabitsDone.length +
      progress.breathCalmCycles;
    return Math.min(100, 40 + habits * 6);
  }, [progress]);

  const neutroLine = useMemo(() => {
    const slot = selectedChoice ? 'neutro_debrief' : 'neutro_opener';
    return resolveNeutroDialogue(slot, currentEpisode.id, {
      roleProfile: progress.roleProfile,
      autismSensoryLock: autismLock,
      storyFlags: storyProgress.flags,
      completedLabIds,
      lifeBalanceScore,
    });
  }, [
    selectedChoice,
    currentEpisode.id,
    progress.roleProfile,
    autismLock,
    storyProgress.flags,
    completedLabIds,
    lifeBalanceScore,
  ]);

  // Fly live 3D camera directly to the episode's target organ (keeping StoryOverlayHUD floating!)
  useEffect(() => {
    if (effectiveTrack === 'autism_blue_bubble') {
      v2ExpansionStore.flyToOrganTarget(currentCalm.organTarget, {
        cutawayAxis: 'off',
        xrayFocus: false,
        pulseType: 'oxygen',
        closeModal: false,
      });
      return;
    }
    const safeEffect = sanitizeEffectForSensoryLock(currentEpisode.initialEffect, autismLock);
    v2ExpansionStore.flyToOrganTarget(safeEffect.organTarget, {
      cutawayAxis: safeEffect.cutawayAxis,
      xrayFocus: safeEffect.xrayFocus,
      pulseType: safeEffect.pulseType,
      closeModal: false,
    });
  }, [effectiveTrack, currentEpisode.id, currentCalm.id, autismLock]);

  const handleClose = () => {
    if (autismLock) {
      setParentGateOpen(true);
      return;
    }
    v2ExpansionStore.closeV2Modal();
  };

  const handlePickChoice = (choice: StoryChoiceSpec) => {
    const safeEffect = sanitizeEffectForSensoryLock(choice.effect, autismLock);
    setSelectedChoice(choice);
    v2ExpansionStore.recordStoryChoice(currentEpisode.id, choice.id, currentEpisode.rewardBadgeKey, currentEpisode.rewardPoints);
    v2ExpansionStore.flyToOrganTarget(safeEffect.organTarget, {
      cutawayAxis: safeEffect.cutawayAxis,
      xrayFocus: safeEffect.xrayFocus,
      pulseType: safeEffect.pulseType,
      closeModal: false,
    });
    if (soundEnabled) {
      bioAudioEngine.unlock();
      bioAudioEngine.playUiTone(safeEffect.toneHz, choice.isSafeChoice ? 'sine' : 'triangle', 0.14, 0.06);
    }
  };

  const handleAdvanceEpisode = () => {
    if (currentEpisode.choices.length === 0) {
      v2ExpansionStore.completeStoryEpisode(
        currentEpisode.id,
        currentEpisode.rewardBadgeKey,
        currentEpisode.rewardPoints,
        currentEpisode.nextEpisodeId,
      );
    }
    if (currentEpisode.nextEpisodeId) {
      setEpisodeId(currentEpisode.nextEpisodeId);
      setSelectedChoice(null);
    } else {
      v2ExpansionStore.closeV2Modal();
    }
  };

  // === TRACK B: ISOLATED AUTISM BLUE BUBBLE CALM JOURNEY (ZERO TIMERS, ZERO SHOCK, PASTEL) ===
  if (effectiveTrack === 'autism_blue_bubble') {
    const handleGentleInteract = () => {
      const next = calmTaps + 1;
      setCalmTaps(next);
      v2ExpansionStore.completeCalmStation(currentCalm.id);
      v2ExpansionStore.triggerVisualPulse('oxygen', 1400);
      if (soundEnabled) {
        bioAudioEngine.unlock();
        bioAudioEngine.playUiTone(currentCalm.toneHz, 'sine', 0.25, 0.04);
      }
    };

    return (
      <div
        dir={dir}
        className="pointer-events-none fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex justify-center px-3"
      >
        <div className="pointer-events-auto w-full max-w-xl rounded-3xl border border-sky-300/45 bg-[#0a1b2a]/92 p-4 text-sky-50 shadow-2xl space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className="flex h-9 w-9 items-center justify-center rounded-2xl border border-white/20"
                style={{ backgroundColor: `${currentCalm.accentHex}28`, color: currentCalm.accentHex }}
              >
                <Wind className="h-5 w-5" />
              </span>
              <div>
                <div className="text-sm font-extrabold text-sky-100">{t(language, currentCalm.titleKey)}</div>
                <div className="text-[11px] text-sky-300/85 tabular-nums">
                  {isFa ? `ایستگاه آرام ${currentCalm.index} از ۵ — سفر حباب آبی` : `Calm Station ${currentCalm.index} of 5 — Blue Bubble`}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-sky-300/30 bg-slate-900/70 text-sky-200"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="text-xs sm:text-sm text-sky-100/95 leading-relaxed">
            {t(language, currentCalm.promptKey)}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleGentleInteract}
              className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-2xl border border-sky-300/50 bg-sky-400/20 hover:bg-sky-400/30 px-4 text-xs font-bold text-sky-50 transition"
            >
              <Volume2 className="h-4 w-4" />
              {currentCalm.interactionKind === 'guided_breath_4_4'
                ? isFa
                  ? 'دم آرام ۴ ثانیه • بازدم آرام ۴ ثانیه'
                  : 'Gentle Breath: 4s In • 4s Out'
                : isFa
                  ? 'لمس آرام و روشن کردن ستاره'
                  : 'Gentle Tap & Light Up Star'}
            </button>
            <button
              type="button"
              onClick={() => {
                setCalmIdx((prev) => (prev + 1) % STORY_CALM_STATIONS.length);
                setCalmTaps(0);
              }}
              className="min-h-[48px] rounded-2xl border border-emerald-300/40 bg-emerald-400/15 px-4 text-xs font-bold text-emerald-100"
            >
              {isFa ? 'ایستگاه آرام بعدی' : 'Next Calm Stop'}
            </button>
          </div>

          {calmTaps > 0 && (
            <div className="rounded-xl border border-emerald-300/35 bg-emerald-400/15 px-3 py-2 text-xs text-emerald-100 flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0" />
              <span>{t(language, currentCalm.stickerKey)}</span>
            </div>
          )}

          {parentGateOpen && (
            <div className="rounded-2xl border border-sky-300/40 bg-slate-950/95 p-3 space-y-2">
              <div className="text-[11px] font-bold text-sky-200">
                {isFa ? 'قفل آرام والدین: حاصل ۴ + ۳ را انتخاب کنید' : 'Parent Exit Gate: Tap the answer to 4 + 3'}
              </div>
              <div className="flex flex-wrap gap-2">
                {[5, 7, 9].map((ans) => (
                  <button
                    key={ans}
                    type="button"
                    onClick={() => {
                      if (ans === 7) {
                        v2ExpansionStore.setAutismSensoryLock(false);
                        setParentGateOpen(false);
                        v2ExpansionStore.closeV2Modal();
                      }
                    }}
                    className="min-h-[44px] min-w-[56px] rounded-xl border border-sky-300/40 bg-sky-500/20 text-xs font-bold text-sky-100 tabular-nums"
                  >
                    {ans}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setParentGateOpen(false)}
                  className="min-h-[44px] rounded-xl border border-slate-700 bg-slate-800 px-3 text-xs text-slate-300"
                >
                  {isFa ? 'بمانیم' : 'Stay'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // === TRACK A: MAIN 24-HOUR INTERACTIVE STORY OVERLAY (FLOATING OVER LIVE 3D CANVAS) ===
  return (
    <div
      dir={dir}
      className="pointer-events-none fixed inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex flex-col items-center px-3 gap-2"
    >
      {/* Mandatory 115 Safety Banner on Episode 5 */}
      {currentEpisode.showEmergency115Banner && (
        <div className="pointer-events-auto w-full max-w-2xl rounded-xl border border-rose-400/55 bg-rose-950/90 px-3.5 py-2 text-[11px] font-bold text-rose-100 flex items-center gap-2 shadow-lg">
          <ShieldAlert className="h-4 w-4 text-rose-300 shrink-0" />
          <span>{t(language, 'storyEp5SafetyBanner')}</span>
        </div>
      )}

      <div className="pointer-events-auto w-full max-w-2xl max-h-[62dvh] overflow-y-auto overflow-x-hidden rounded-2xl border border-cyan-400/45 bg-slate-950/92 p-4 text-slate-100 shadow-2xl space-y-3">
        {/* Compact Header + Episode Stepper */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-500/20 text-cyan-300">
              <Sparkles className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-extrabold text-cyan-100 truncate">
                {t(language, currentEpisode.titleKey)}
              </div>
              <div className="text-[10px] text-slate-400 truncate tabular-nums">
                {isFa
                  ? `اپیزود ${currentEpisode.index} از ۵ • امتیاز داستان: ${storyProgress.storyPoints}`
                  : `Episode ${currentEpisode.index} of 5 • Story Pts: ${storyProgress.storyPoints}`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                v2ExpansionStore.flyToOrganTarget(currentEpisode.initialEffect.organTarget, {
                  cutawayAxis: currentEpisode.initialEffect.cutawayAxis,
                  xrayFocus: currentEpisode.initialEffect.xrayFocus,
                  pulseType: 'oxygen',
                  closeModal: false,
                })
              }
              className="min-h-[44px] inline-flex items-center gap-1 rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-2.5 text-[11px] font-semibold text-cyan-100"
            >
              <Compass className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{isFa ? 'فوکوس ۳D' : '3D Focus'}</span>
            </button>
            <button
              type="button"
              onClick={handleClose}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800/80 text-slate-300 hover:bg-slate-700"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Episode Quick Jump Pills (Replay Support) */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {STORY_MAIN_EPISODES.map((ep) => {
            const active = ep.id === currentEpisode.id;
            const done = storyProgress.completedEpisodes.includes(ep.id);
            return (
              <button
                key={ep.id}
                type="button"
                onClick={() => {
                  setEpisodeId(ep.id);
                  setSelectedChoice(null);
                }}
                className={`min-h-[36px] shrink-0 rounded-lg border px-2.5 text-[10px] font-bold tabular-nums transition ${
                  active
                    ? 'border-cyan-300 bg-cyan-500/25 text-white'
                    : done
                      ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                      : 'border-slate-700 bg-slate-900/80 text-slate-400'
                }`}
              >
                {ep.index === 0 ? (isFa ? 'قلاب' : 'Hook') : isFa ? `اپیزود ${ep.index}` : `Ep ${ep.index}`}
              </button>
            );
          })}
        </div>

        {/* Neutro Offline AI Adaptive Line */}
        <div className="rounded-xl border border-cyan-400/25 bg-cyan-500/10 px-3 py-2 text-[11px] text-cyan-100 leading-relaxed flex items-start gap-2">
          <HeartPulse className="h-4 w-4 text-cyan-300 shrink-0 mt-0.5" />
          <span>{t(language, neutroLine.i18nKey)}</span>
        </div>

        {/* 2-Line Max Mobile Dialogue Bubbles */}
        <div className="space-y-2">
          {currentEpisode.lines.map((line, idx) => {
            const badge = SPEAKER_BADGE[line.speaker];
            return (
              <div
                key={`${currentEpisode.id}_l_${idx}`}
                className="rounded-xl border border-slate-700/80 bg-slate-900/85 px-3.5 py-2.5 space-y-1"
              >
                <div className={`text-[10px] font-extrabold ${badge.tone}`}>
                  {isFa ? badge.fa : badge.en}
                </div>
                <p className="text-xs text-slate-100 leading-relaxed">{t(language, line.textKey)}</p>
              </div>
            );
          })}
        </div>

        {/* Compressed Game-Time Note on Ep 4 */}
        {currentEpisode.showCompressedTimeNote && (
          <div className="text-[10px] text-amber-200/90 px-1">
            {t(language, 'storyEp4CompressedTimeNote')}
          </div>
        )}

        {/* Branching Choices or Hook Start Button */}
        {currentEpisode.choices.length === 0 ? (
          <button
            type="button"
            onClick={handleAdvanceEpisode}
            className="w-full min-h-[48px] rounded-xl border border-emerald-400/50 bg-emerald-500/20 hover:bg-emerald-500/30 text-xs font-extrabold text-emerald-100 transition"
          >
            {t(language, 'storyHookStartShiftBtn')}
          </button>
        ) : !selectedChoice ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {currentEpisode.choices.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => handlePickChoice(ch)}
                className="min-h-[52px] rounded-xl border border-cyan-400/40 bg-slate-900/90 hover:bg-cyan-500/20 px-3 py-2.5 text-start text-xs font-bold text-cyan-50 transition"
              >
                {t(language, ch.labelKey)}
              </button>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-emerald-400/45 bg-emerald-500/15 p-3 space-y-2.5">
            <div className="flex items-start gap-2 text-xs text-emerald-100 leading-relaxed">
              <CheckCircle2 className="h-4 w-4 text-emerald-300 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">{t(language, selectedChoice.outcomeKey)}</div>
                <div className="text-[11px] text-amber-200 mt-1 tabular-nums">
                  {t(language, currentEpisode.rewardBadgeKey)} (+{currentEpisode.rewardPoints})
                </div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleAdvanceEpisode}
                className="flex-1 min-h-[44px] rounded-xl border border-emerald-400/50 bg-emerald-500/25 hover:bg-emerald-500/35 px-4 text-xs font-extrabold text-white"
              >
                {currentEpisode.nextEpisodeId
                  ? isFa
                    ? 'ادامه به اپیزود بعدی'
                    : 'Continue to Next Episode'
                  : isFa
                    ? 'پایان ۲۴ ساعت و بازگشت به زیست‌شهر'
                    : 'Finish 24h Arc & Return'}
              </button>
              <button
                type="button"
                onClick={() => setSelectedChoice(null)}
                className="min-h-[44px] rounded-xl border border-slate-600 bg-slate-800/80 px-3 text-xs text-slate-200"
              >
                {isFa ? 'آزمایش گزینه دیگر' : 'Try Other Choice'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
