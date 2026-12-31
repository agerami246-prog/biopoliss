import { useState } from 'react';
import { Award, CheckCircle2, Eye, Flame, X, XCircle } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { gameStore, useGameStore } from '../../core/gameStore';
import {
  KONKOOR_CHALLENGES,
  computeKonkoorRank,
} from '../../gameplay/konkoorBioLeague';
import {
  useV2ExpansionStore,
  v2ExpansionStore,
} from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function KonkoorBioLeagueModal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const bestScore = useV2ExpansionStore((s) => s.progress.konkoorBestScore);

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;
  const challenge = KONKOOR_CHALLENGES[index % KONKOOR_CHALLENGES.length];
  const rank = computeKonkoorRank(Math.max(bestScore, score));

  const handleAnswer = (optIdx: number) => {
    if (selected !== null) return;
    bioAudioEngine.unlock();
    setSelected(optIdx);

    if (optIdx === challenge.correctIndex) {
      const nextCombo = combo + 1;
      const earned = 100 + nextCombo * 25;
      const nextScore = score + earned;
      setCombo(nextCombo);
      setScore(nextScore);
      v2ExpansionStore.recordKonkoorResult(nextScore, 1);
      v2ExpansionStore.triggerVisualPulse('heal', 1100);
      if (soundEnabled) bioAudioEngine.playUiTone(660, 'sine', 0.1, 0.08);
    } else {
      setCombo(0);
      v2ExpansionStore.triggerVisualPulse('shock', 900);
      if (soundEnabled) bioAudioEngine.playUiTone(220, 'triangle', 0.12, 0.07);
    }
  };

  const handleInspect3D = () => {
    v2ExpansionStore.closeV2Modal();
    gameStore.getState().setScreen('playing');
    gameStore
      .getState()
      .requestCameraFocus(challenge.anatomyId, challenge.systemId, challenge.scale);
  };

  const handleNext = () => {
    setSelected(null);
    setIndex((prev) => (prev + 1) % KONKOOR_CHALLENGES.length);
  };

  const options = isFa ? challenge.optionsFa : challenge.optionsEn;

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/78 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v2KonkoorTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-violet-400/40 bg-[#0a1024]/95 shadow-[0_24px_64px_rgba(2,6,23,0.85)]">
        <div className="flex items-center justify-between border-b border-violet-400/20 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Award className="h-5 w-5 text-violet-300" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold text-slate-50 sm:text-lg">
                {t(language, 'v2KonkoorTitle')}
              </h2>
              <p className="text-xs text-violet-200/80">
                {isFa ? rank.titleFa : rank.titleEn} •{' '}
                {isFa ? `رکورد: ${Math.max(bestScore, score)}` : `Best: ${Math.max(bestScore, score)}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => v2ExpansionStore.closeV2Modal()}
            className="rounded-xl border border-slate-700 bg-slate-900/70 p-2 text-slate-300 hover:border-violet-400/50 hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="rounded-lg bg-violet-500/20 px-2.5 py-1 font-semibold text-violet-200">
              {isFa ? `زیست پایه ${challenge.grade}` : `Grade ${challenge.grade} Biology`}
            </span>
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1 font-bold text-amber-300">
                <Flame className="h-3.5 w-3.5" />
                x{Math.max(1, combo)}
              </span>
              <span className="font-bold text-cyan-300">
                {score} {isFa ? 'امتیاز' : 'pts'}
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-700/80 bg-slate-900/75 p-4">
            <p className="text-sm font-bold leading-relaxed text-slate-50">
              {isFa ? challenge.questionFa : challenge.questionEn}
            </p>
            <button
              type="button"
              onClick={handleInspect3D}
              className="mt-3 inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/25"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>
                {isFa ? 'مشاهده مستقیم این ساختار روی بدن سه‌بعدی' : 'Inspect Structure in 3D'}
              </span>
            </button>
          </div>

          <div className="space-y-2">
            {options.map((opt, idx) => {
              const isCorrect = idx === challenge.correctIndex;
              const isPicked = selected === idx;
              let btnClass =
                'border-slate-700/80 bg-slate-900/70 text-slate-200 hover:border-violet-400/60';
              if (selected !== null) {
                if (isCorrect) {
                  btnClass = 'border-emerald-400/70 bg-emerald-500/20 text-emerald-100';
                } else if (isPicked) {
                  btnClass = 'border-rose-400/70 bg-rose-500/20 text-rose-100';
                } else {
                  btnClass = 'border-slate-800 bg-slate-900/40 text-slate-500';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  disabled={selected !== null}
                  onClick={() => handleAnswer(idx)}
                  className={`flex w-full items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-start text-xs font-medium transition-colors ${btnClass}`}
                >
                  <span>{opt}</span>
                  {selected !== null && isCorrect && (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                  )}
                  {selected !== null && isPicked && !isCorrect && (
                    <XCircle className="h-4 w-4 shrink-0 text-rose-300" />
                  )}
                </button>
              );
            })}
          </div>

          {selected !== null && (
            <div className="rounded-2xl border border-emerald-400/35 bg-emerald-950/35 p-4">
              <p className="text-xs leading-relaxed text-emerald-100">
                {isFa ? challenge.visualReasonFa : challenge.visualReasonEn}
              </p>
              <div className="mt-2.5 flex items-center justify-between">
                <span className="text-[11px] text-emerald-300/80">
                  {isFa ? challenge.sourceRefFa : challenge.sourceRefEn}
                </span>
                <button
                  type="button"
                  onClick={handleNext}
                  className="rounded-xl bg-violet-500/30 border border-violet-300/60 px-4 py-1.5 text-xs font-bold text-violet-50 hover:bg-violet-500/45"
                >
                  {isFa ? 'سؤال بعدی ←' : 'Next Challenge →'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
