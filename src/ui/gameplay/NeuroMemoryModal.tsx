import { useEffect, useRef, useState } from 'react';
import { BookOpen, Brain, Compass, Play, Sparkles, Trophy, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { useGameStore } from '../../core/gameStore';
import {
  NEUROTRANSMITTER_NODES,
  STUDY_PROTOCOLS,
  generateSynapticSequence,
} from '../../gameplay/neuroMemoryEngine';
import { useV2ExpansionStore, v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function NeuroMemoryModal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const bestLevel = useV2ExpansionStore((s) => s.progress.neuroMemoryBestLevel);

  const [tab, setTab] = useState<'gym' | 'neuro' | 'study'>('gym');
  const [level, setLevel] = useState(1);
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerStep, setPlayerStep] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'showing' | 'input' | 'won' | 'retry'>('idle');
  const [litIdx, setLitIdx] = useState<number | null>(null);
  const timersRef = useRef<number[]>([]);

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const clearTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const startRound = (targetLevel: number) => {
    bioAudioEngine.unlock();
    clearTimers();
    const seq = generateSynapticSequence(targetLevel + 2);
    setLevel(targetLevel);
    setSequence(seq);
    setPlayerStep(0);
    setPhase('showing');
    setLitIdx(null);

    seq.forEach((nodeIdx, step) => {
      const onTimer = window.setTimeout(() => {
        setLitIdx(nodeIdx);
        if (soundEnabled) {
          bioAudioEngine.playUiTone(NEUROTRANSMITTER_NODES[nodeIdx].toneHz, 'sine', 0.14, 0.06);
        }
      }, 350 + step * 680);
      const offTimer = window.setTimeout(() => {
        setLitIdx(null);
      }, 350 + step * 680 + 420);
      timersRef.current.push(onTimer, offTimer);
    });

    const readyTimer = window.setTimeout(() => {
      setLitIdx(null);
      setPhase('input');
    }, 350 + seq.length * 680 + 80);
    timersRef.current.push(readyTimer);
  };

  const handleNodeTap = (nodeIdx: number) => {
    if (phase !== 'input') return;
    bioAudioEngine.unlock();
    setLitIdx(nodeIdx);
    const off = window.setTimeout(() => setLitIdx(null), 220);
    timersRef.current.push(off);

    if (soundEnabled) {
      bioAudioEngine.playUiTone(NEUROTRANSMITTER_NODES[nodeIdx].toneHz, 'sine', 0.1, 0.05);
    }

    if (sequence[playerStep] === nodeIdx) {
      const nextStep = playerStep + 1;
      if (nextStep >= sequence.length) {
        setPhase('won');
        v2ExpansionStore.recordNeuroMemoryBestLevel(level);
        v2ExpansionStore.triggerVisualPulse('neural', 1300);
      } else {
        setPlayerStep(nextStep);
      }
    } else {
      setPhase('retry');
      if (soundEnabled) bioAudioEngine.playUiTone(220, 'triangle', 0.12, 0.05);
    }
  };

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v3NeuroGymTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-fuchsia-400/35 bg-[#120b24]/95 shadow-[0_24px_64px_rgba(2,6,23,0.9)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-fuchsia-950/70 to-slate-900/75 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-fuchsia-500/20 text-fuchsia-300">
              <Brain className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                {t(language, 'v3NeuroGymTitle')}
              </h2>
              <p className="text-xs text-fuchsia-200/80">
                {t(language, 'v3NeuroGymSubtitle')}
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

        {/* Tabs & Best Record */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-2.5">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTab('gym')}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                tab === 'gym'
                  ? 'bg-fuchsia-500/25 text-fuchsia-100 ring-1 ring-fuchsia-400/50'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{isFa ? 'باشگاه حافظه سیناپسی' : 'Synaptic Memory Gym'}</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('neuro')}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                tab === 'neuro'
                  ? 'bg-cyan-500/25 text-cyan-100 ring-1 ring-cyan-400/50'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {isFa ? 'نقشه ۴ انتقال‌دهنده عصبی' : '4 Neurotransmitters'}
            </button>
            <button
              type="button"
              onClick={() => setTab('study')}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                tab === 'study'
                  ? 'bg-amber-500/25 text-amber-100 ring-1 ring-amber-400/50'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>{isFa ? 'پروتکل مطالعه علمی' : 'Science Study Protocols'}</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-amber-400/30 bg-amber-950/35 px-3 py-1 text-xs font-bold text-amber-200">
            <Trophy className="h-3.5 w-3.5 text-amber-400" />
            <span>
              {isFa ? `رکورد سطح حافظه: ${bestLevel}` : `Best Memory Level: ${bestLevel}`}
            </span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'gym' && (
            <div className="mx-auto max-w-xl space-y-4 text-center">
              <p className="text-xs text-slate-300">
                {isFa
                  ? 'الگوی درخشش سیناپس‌ها را با آرامش ببین و به همان ترتیب تکرار کن (تقویت حافظه کاری هیپوکامپ و قشر پیش‌پیشانی بدون تایمر استرس‌زا).'
                  : 'Watch the synaptic glow pattern calmly and repeat it in order (trains prefrontal-hippocampal working memory with zero timer stress).'}
              </p>

              <div className="grid grid-cols-2 gap-3">
                {NEUROTRANSMITTER_NODES.map((node, idx) => {
                  const isLit = litIdx === idx;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      disabled={phase !== 'input'}
                      onClick={() => handleNodeTap(idx)}
                      style={{
                        borderColor: isLit ? node.colorHex : 'rgba(255,255,255,0.12)',
                        backgroundColor: isLit ? `${node.colorHex}38` : 'rgba(15,23,42,0.75)',
                        boxShadow: isLit ? `0 0 28px ${node.colorHex}66` : 'none',
                      }}
                      className="flex min-h-[96px] flex-col items-center justify-center rounded-2xl border-2 p-3 transition-all duration-150 disabled:cursor-default"
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full"
                        style={{ backgroundColor: node.colorHex }}
                      />
                      <span className="mt-2 text-xs font-extrabold text-white">
                        {isFa ? node.nameFa.split('(')[0].trim() : node.nameEn.split('(')[0].trim()}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                {phase === 'idle' && (
                  <button
                    type="button"
                    onClick={() => startRound(1)}
                    className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-500 to-violet-500 px-5 py-2.5 text-xs font-extrabold text-white shadow-lg hover:brightness-110"
                  >
                    <Play className="h-4 w-4" />
                    <span>{isFa ? 'شروع تمرین حافظه (سطح ۱)' : 'Start Memory Training (Level 1)'}</span>
                  </button>
                )}
                {phase === 'showing' && (
                  <span className="text-xs font-bold text-cyan-300">
                    {isFa ? 'با دقت نگاه کن...' : 'Watch the synaptic pattern...'}
                  </span>
                )}
                {phase === 'input' && (
                  <span className="text-xs font-bold text-emerald-300">
                    {isFa
                      ? `نوبت تو! گام ${playerStep + 1} از ${sequence.length}`
                      : `Your turn! Step ${playerStep + 1} of ${sequence.length}`}
                  </span>
                )}
                {phase === 'won' && (
                  <button
                    type="button"
                    onClick={() => startRound(level + 1)}
                    className="rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-extrabold text-slate-950 hover:brightness-110"
                  >
                    {isFa
                      ? `آفرین! ورود به سطح ${level + 1} ←`
                      : `Awesome! Advance to Level ${level + 1} →`}
                  </button>
                )}
                {phase === 'retry' && (
                  <button
                    type="button"
                    onClick={() => startRound(level)}
                    className="rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-extrabold text-slate-950 hover:brightness-110"
                  >
                    {isFa ? `تلاش دوباره سطح ${level}` : `Retry Level ${level}`}
                  </button>
                )}
              </div>
            </div>
          )}

          {tab === 'neuro' && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {NEUROTRANSMITTER_NODES.map((node) => (
                <div
                  key={node.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-slate-900/75 p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: node.colorHex }}
                      />
                      <h3 className="text-sm font-extrabold text-white">
                        {isFa ? node.nameFa : node.nameEn}
                      </h3>
                    </div>
                    <p className="mt-2 text-xs text-slate-300">
                      {isFa ? node.roleFa : node.roleEn}
                    </p>
                    <p className="mt-2 rounded-xl bg-white/5 p-2.5 text-[11px] text-emerald-200">
                      <strong>{isFa ? 'تقویت طبیعی: ' : 'Natural Boost: '}</strong>
                      {isFa ? node.boostActionFa : node.boostActionEn}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      v2ExpansionStore.flyToOrganTarget(node.organTarget, {
                        cutawayAxis: 'sagittal',
                        xrayFocus: true,
                        pulseType: 'neural',
                      })
                    }
                    className="mt-3 flex items-center justify-center gap-1.5 rounded-xl border border-fuchsia-400/35 bg-fuchsia-500/15 px-3 py-1.5 text-xs font-bold text-fuchsia-100 hover:bg-fuchsia-500/25"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    <span>{isFa ? 'مشاهده سه‌بعدی مسیر عصبی' : 'Inspect 3D Neural Pathway'}</span>
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === 'study' && (
            <div className="space-y-3">
              {STUDY_PROTOCOLS.map((proto) => (
                <div
                  key={proto.id}
                  className="rounded-2xl border border-white/10 bg-slate-900/75 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-white">
                      {isFa ? proto.titleFa : proto.titleEn}
                    </h3>
                    <span className="rounded-full bg-amber-500/20 px-3 py-0.5 text-[11px] font-bold text-amber-200">
                      {isFa ? proto.cadenceFa : proto.cadenceEn}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300">
                    {isFa ? proto.neuroscienceFa : proto.neuroscienceEn}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
