import { useState } from 'react';
import { Award, CheckCircle2, Compass, Layers, Sparkles, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { useGameStore } from '../../core/gameStore';
import {
  ANATOMY_15_LAYERS,
  ANATOMY_MASTERY_CHALLENGES,
  computeMasteryRank,
} from '../../gameplay/anatomyMasteryEngine';
import { useV2ExpansionStore, v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function AnatomyMasteryModal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const masteredIds = useV2ExpansionStore((s) => s.progress.masteredAnatomyIds);

  const [tab, setTab] = useState<'layers' | 'arena'>('layers');
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [pickedOptionId, setPickedOptionId] = useState<string | null>(null);
  const [combo, setCombo] = useState(0);

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const challenge = ANATOMY_MASTERY_CHALLENGES[challengeIdx];
  const rank = computeMasteryRank(masteredIds.length, ANATOMY_MASTERY_CHALLENGES.length);

  const handleAnswer = (optionId: string) => {
    if (pickedOptionId !== null) return;
    bioAudioEngine.unlock();
    setPickedOptionId(optionId);
    const isCorrect = optionId === challenge.correctOptionId;
    if (isCorrect) {
      setCombo((c) => c + 1);
      v2ExpansionStore.recordAnatomyMastery(challenge.id);
      v2ExpansionStore.triggerVisualPulse('heal', 1300);
      if (soundEnabled) bioAudioEngine.playUiTone(660, 'sine', 0.1, 0.06);
    } else {
      setCombo(0);
      v2ExpansionStore.triggerVisualPulse('shock', 1000);
      if (soundEnabled) bioAudioEngine.playUiTone(230, 'triangle', 0.1, 0.06);
    }
  };

  const handleNextChallenge = () => {
    setPickedOptionId(null);
    setChallengeIdx((prev) => (prev + 1) % ANATOMY_MASTERY_CHALLENGES.length);
  };

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v3MasteryTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-indigo-400/35 bg-[#081024]/95 shadow-[0_24px_64px_rgba(2,6,23,0.9)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-indigo-950/75 to-slate-900/75 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-500/20 text-indigo-300">
              <Layers className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                {t(language, 'v3MasteryTitle')}
              </h2>
              <p className="text-xs text-indigo-200/80">
                {t(language, 'v3MasterySubtitle')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => v2ExpansionStore.closeV2Modal()}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/15 hover:text-white"
            aria-label={isFa ? 'بستن' : 'Close'}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Rank Banner & Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('layers')}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                tab === 'layers'
                  ? 'bg-indigo-500/25 text-indigo-100 ring-1 ring-indigo-400/50'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>{isFa ? 'کاوشگر ۱۵ لایه بدن' : '15-Layer Atlas Explorer'}</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('arena')}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                tab === 'arena'
                  ? 'bg-amber-500/25 text-amber-100 ring-1 ring-amber-400/50'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{isFa ? 'میدان چالش تشخیص سه‌بعدی' : '3D Identification Arena'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-amber-400/30 bg-amber-950/30 px-3 py-1.5 text-xs">
            <Award className="h-4 w-4 text-amber-400" />
            <span className="font-bold text-amber-100">
              {isFa ? rank.titleFa : rank.titleEn} ({rank.pct}%)
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'layers' ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {ANATOMY_15_LAYERS.map((layer) => (
                <div
                  key={layer.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-slate-900/75 p-3.5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: layer.colorHex }}
                      />
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {layer.cutawayPreset === 'off'
                          ? isFa
                            ? 'نمای کامل'
                            : 'Full View'
                          : `${layer.cutawayPreset.toUpperCase()}${layer.preferXray ? ' + X-RAY' : ''}`}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-xs font-extrabold text-white">
                      {isFa ? layer.nameFa : layer.nameEn}
                    </h3>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                      {isFa ? layer.roleFa : layer.roleEn}
                    </p>
                    <p className="mt-2 rounded-lg bg-white/5 px-2.5 py-1.5 text-[10px] text-cyan-200">
                      {isFa ? layer.dominoLinkFa : layer.dominoLinkEn}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      v2ExpansionStore.flyToOrganTarget(layer.organTarget, {
                        cutawayAxis: layer.cutawayPreset,
                        xrayFocus: layer.preferXray,
                        pulseType: 'neural',
                      })
                    }
                    className="mt-3 flex items-center justify-center gap-1.5 rounded-xl border border-indigo-400/35 bg-indigo-500/15 px-3 py-1.5 text-[11px] font-bold text-indigo-100 transition hover:bg-indigo-500/25"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    <span>{isFa ? 'برش سه‌بعدی و تمرکز' : '3D Cutaway Focus'}</span>
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="mx-auto max-w-2xl space-y-4">
              <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-slate-900/75 px-4 py-3 text-xs">
                <span className="font-bold text-slate-200">
                  {isFa
                    ? `چالش ${challengeIdx + 1} از ${ANATOMY_MASTERY_CHALLENGES.length}`
                    : `Challenge ${challengeIdx + 1} of ${ANATOMY_MASTERY_CHALLENGES.length}`}
                </span>
                <span className="font-extrabold text-amber-300">
                  {isFa ? `کمبوی متوالی: ${combo}×` : `Streak Combo: ${combo}×`}
                </span>
              </div>

              <div className="rounded-2xl border border-indigo-400/30 bg-slate-900/80 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-indigo-500/20 px-2.5 py-1 text-[10px] font-bold text-indigo-200">
                    {isFa ? 'سرنخ دومینویی سه‌بعدی' : '3D Domino Clue'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      v2ExpansionStore.flyToOrganTarget(challenge.organTarget, {
                        cutawayAxis: challenge.cutawayPreset,
                        xrayFocus: challenge.preferXray,
                        pulseType: 'oxygen',
                      })
                    }
                    className="flex items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-3 py-1.5 text-[11px] font-bold text-cyan-200 hover:bg-cyan-500/25"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    <span>{isFa ? 'مشاهده سرنخ در مدل سه‌بعدی' : 'Inspect Clue in 3D'}</span>
                  </button>
                </div>

                <p className="mt-3 text-sm font-bold leading-relaxed text-white">
                  {isFa ? challenge.clueFa : challenge.clueEn}
                </p>

                <div className="mt-4 space-y-2">
                  {challenge.options.map((opt) => {
                    const isPicked = pickedOptionId === opt.id;
                    const isRight = opt.id === challenge.correctOptionId;
                    let cls =
                      'border-white/10 bg-white/5 text-slate-200 hover:border-indigo-400/40 hover:bg-white/10';
                    if (pickedOptionId !== null) {
                      if (isRight) cls = 'border-emerald-400 bg-emerald-500/20 text-emerald-100';
                      else if (isPicked) cls = 'border-rose-400 bg-rose-500/20 text-rose-100';
                    }
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleAnswer(opt.id)}
                        className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-start text-xs font-bold transition ${cls}`}
                      >
                        <span>{isFa ? opt.labelFa : opt.labelEn}</span>
                        {pickedOptionId !== null && isRight && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {pickedOptionId !== null && (
                  <div className="mt-4 rounded-xl border border-cyan-400/30 bg-cyan-950/35 p-3.5 text-xs text-cyan-100">
                    <p>{isFa ? challenge.explanationFa : challenge.explanationEn}</p>
                    <button
                      type="button"
                      onClick={handleNextChallenge}
                      className="mt-3 rounded-xl bg-indigo-500 px-4 py-2 text-xs font-extrabold text-white transition hover:brightness-110"
                    >
                      {isFa ? 'چالش بعدی ←' : 'Next Challenge →'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
