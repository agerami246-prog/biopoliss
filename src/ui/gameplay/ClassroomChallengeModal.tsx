import { useState } from 'react';
import { CheckCircle2, Compass, RotateCcw, Trophy, Users, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { useGameStore } from '../../core/gameStore';
import { CLASSROOM_ROUNDS } from '../../gameplay/classroomChallengeEngine';
import { useV2ExpansionStore, v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function ClassroomChallengeModal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const totalSessions = useV2ExpansionStore((s) => s.progress.classroomSessionsPlayed);

  const [teamCount, setTeamCount] = useState<2 | 3 | 4>(2);
  const [scores, setScores] = useState<number[]>([0, 0, 0, 0]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [activeTeam, setActiveTeam] = useState(0);
  const [pickedOpt, setPickedOpt] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const round = CLASSROOM_ROUNDS[roundIdx];

  const handleReset = (nextTeamCount: 2 | 3 | 4 = teamCount) => {
    setTeamCount(nextTeamCount);
    setScores([0, 0, 0, 0]);
    setRoundIdx(0);
    setActiveTeam(0);
    setPickedOpt(null);
    setFinished(false);
  };

  const handleAnswer = (optId: string) => {
    if (pickedOpt !== null) return;
    bioAudioEngine.unlock();
    setPickedOpt(optId);
    const isCorrect = optId === round.correctId;
    if (isCorrect) {
      setScores((prev) => prev.map((sc, i) => (i === activeTeam ? sc + 100 : sc)));
      v2ExpansionStore.triggerVisualPulse('heal', 1200);
      if (soundEnabled) bioAudioEngine.playUiTone(660, 'sine', 0.1, 0.06);
    } else if (soundEnabled) {
      bioAudioEngine.playUiTone(230, 'triangle', 0.1, 0.06);
    }
  };

  const handleNext = () => {
    setPickedOpt(null);
    if (roundIdx + 1 >= CLASSROOM_ROUNDS.length) {
      setFinished(true);
      v2ExpansionStore.recordClassroomSession();
    } else {
      setRoundIdx((r) => r + 1);
      setActiveTeam((tIdx) => (tIdx + 1) % teamCount);
    }
  };

  const activeScores = scores.slice(0, teamCount);
  const maxScore = Math.max(...activeScores);

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v3ClassroomTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-yellow-400/35 bg-[#151208]/95 shadow-[0_24px_64px_rgba(2,6,23,0.9)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-yellow-950/70 to-slate-900/75 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-yellow-500/20 text-yellow-300">
              <Users className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                {t(language, 'v3ClassroomTitle')}
              </h2>
              <p className="text-xs text-yellow-200/80">
                {t(language, 'v3ClassroomSubtitle')}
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

        {/* Team Count & Scoreboard */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-slate-300">
              {isFa ? 'تعداد تیم:' : 'Teams:'}
            </span>
            {([2, 3, 4] as const).map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => handleReset(cnt)}
                className={`rounded-lg px-2.5 py-1 text-xs font-extrabold transition ${
                  teamCount === cnt
                    ? 'bg-yellow-400 text-slate-950'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {cnt}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {activeScores.map((sc, idx) => (
              <div
                key={idx}
                className={`rounded-xl border px-3 py-1 text-xs font-bold ${
                  !finished && idx === activeTeam
                    ? 'border-yellow-400 bg-yellow-500/25 text-yellow-100'
                    : 'border-white/10 bg-white/5 text-slate-300'
                }`}
              >
                {isFa ? `تیم ${idx + 1}: ${sc}` : `Team ${idx + 1}: ${sc}`}
              </div>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {finished ? (
            <div className="mx-auto max-w-lg rounded-2xl border border-yellow-400/35 bg-slate-900/80 p-6 text-center">
              <Trophy className="mx-auto h-12 w-12 text-yellow-400" />
              <h3 className="mt-3 text-lg font-black text-white">
                {isFa ? 'پایان مسابقه گروهی زیست‌شهر!' : 'BioPolis Group Challenge Complete!'}
              </h3>
              <p className="mt-1 text-xs text-slate-300">
                {isFa
                  ? `بالاترین امتیاز: ${maxScore} • کل مسابقات برگزارشده: ${totalSessions}`
                  : `Top Score: ${maxScore} • Total Sessions Played: ${totalSessions}`}
              </p>
              <button
                type="button"
                onClick={() => handleReset(teamCount)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-5 py-2.5 text-xs font-extrabold text-slate-950 hover:brightness-110"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{isFa ? 'شروع دور جدید مسابقه' : 'Play Another Round'}</span>
              </button>
            </div>
          ) : (
            <div className="mx-auto max-w-2xl space-y-4">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="rounded-full bg-yellow-500/20 px-3 py-1 text-yellow-200">
                  {isFa
                    ? `نوبت تیم ${activeTeam + 1} • ${round.categoryFa}`
                    : `Team ${activeTeam + 1} Turn • ${round.categoryEn}`}
                </span>
                <span className="text-slate-400">
                  {roundIdx + 1} / {CLASSROOM_ROUNDS.length}
                </span>
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-5">
                <p className="text-sm font-extrabold leading-relaxed text-white">
                  {isFa ? round.promptFa : round.promptEn}
                </p>

                <div className="mt-4 space-y-2">
                  {round.options.map((opt) => {
                    const isPicked = pickedOpt === opt.id;
                    const isRight = opt.id === round.correctId;
                    let cls = 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10';
                    if (pickedOpt !== null) {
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
                        <span>{isFa ? opt.fa : opt.en}</span>
                        {pickedOpt !== null && isRight && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {pickedOpt !== null && (
                  <div className="mt-4 rounded-xl border border-cyan-400/30 bg-cyan-950/35 p-3.5 text-xs text-cyan-100">
                    <p>{isFa ? round.factFa : round.factEn}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={handleNext}
                        className="rounded-xl bg-yellow-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:brightness-110"
                      >
                        {isFa ? 'نوبت تیم بعدی ←' : 'Next Team Turn →'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          v2ExpansionStore.flyToOrganTarget(round.organTarget, {
                            cutawayAxis: 'coronal',
                            xrayFocus: true,
                            pulseType: 'oxygen',
                          })
                        }
                        className="flex items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-3 py-2 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25"
                      >
                        <Compass className="h-3.5 w-3.5" />
                        <span>{isFa ? 'اثبات در مدل سه‌بعدی' : 'Show Proof in 3D'}</span>
                      </button>
                    </div>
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
