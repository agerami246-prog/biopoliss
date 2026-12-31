import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Compass, Leaf, Microscope, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { gameStore, useGameStore } from '../../core/gameStore';
import { TRADITIONAL_MODERN_MODULES } from '../../gameplay/traditionalModernBridge';
import { v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function TraditionalModernBridgeModal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);

  const [modIdx, setModIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;
  const mod = TRADITIONAL_MODERN_MODULES[modIdx];

  const handleSelectModule = (idx: number) => {
    setModIdx(idx);
    setPicked(null);
  };

  const handleAnswer = (optIdx: number) => {
    if (picked !== null) return;
    bioAudioEngine.unlock();
    setPicked(optIdx);
    if (optIdx === mod.correctIdx) {
      if (!solvedIds.includes(mod.id)) {
        setSolvedIds((prev) => [...prev, mod.id]);
      }
      v2ExpansionStore.triggerVisualPulse('heal', 1100);
      if (soundEnabled) bioAudioEngine.playUiTone(620, 'sine', 0.1, 0.07);
    } else if (soundEnabled) {
      bioAudioEngine.playUiTone(240, 'triangle', 0.1, 0.06);
    }
  };

  const handleFly3D = () => {
    v2ExpansionStore.triggerVisualPulse(mod.pulseType, 1500);
    v2ExpansionStore.closeV2Modal();
    gameStore.getState().setScreen('playing');
    gameStore.getState().requestCameraFocus(mod.anatomyId, mod.systemId, mod.scale);
  };

  const options = isFa ? mod.quizOptionsFa : mod.quizOptionsEn;

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v3BridgeTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-emerald-400/40 bg-[#071520]/96 shadow-[0_24px_64px_rgba(2,6,23,0.88)]">
        <div className="flex items-center justify-between border-b border-emerald-400/20 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Leaf className="h-5 w-5 text-emerald-300" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold text-slate-50 sm:text-lg">
                {t(language, 'v3BridgeTitle')}
              </h2>
              <p className="text-xs text-emerald-200/80">
                {isFa
                  ? `جلد سوم (فازهای ۱۲۱ تا ۱۲۷) — ${solvedIds.length} از ۷ پل علمی تکمیل‌شده`
                  : `Volume 3 (Phases 121–127) — ${solvedIds.length}/7 scientific bridges mastered`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => v2ExpansionStore.closeV2Modal()}
            className="rounded-xl border border-slate-700 bg-slate-900/70 p-2 text-slate-300 hover:border-emerald-400/50 hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-1.5 overflow-x-auto border-b border-slate-800 px-5 py-2.5">
          {TRADITIONAL_MODERN_MODULES.map((m, idx) => {
            const done = solvedIds.includes(m.id);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleSelectModule(idx)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                  idx === modIdx
                    ? 'border-emerald-400/65 bg-emerald-500/25 text-emerald-50'
                    : 'border-slate-700/70 bg-slate-900/65 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>{isFa ? `فاز ${m.phase}` : `Ph. ${m.phase}`}</span>
                {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />}
              </button>
            );
          })}
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div data-testid="biopolis-safety-banner" className="mb-3 rounded-xl border border-lime-400/40 bg-lime-500/10 px-3.5 py-2 text-[11px] text-lime-100 flex flex-wrap items-center gap-2">
            <span className="font-bold">{isFa ? 'سطح‌بندی شفاف شواهد:' : '3-Tier Evidence Labels:'}</span>
            <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-[10px]">{isFa ? '۱. تاییدشده در فیزیولوژی نوین' : '1. Modern Clinical Evidence'}</span>
            <span className="rounded-md bg-cyan-500/20 px-2 py-0.5 text-[10px]">{isFa ? '۲. مکمل سبک زندگی و پیشگیری' : '2. Lifestyle Complement'}</span>
            <span className="rounded-md bg-amber-500/20 px-2 py-0.5 text-[10px]">{isFa ? '۳. دیدگاه تاریخی طب سنتی (غیرجایگزین درمان)' : '3. Historical Persian Medicine (Non-Replacement)'}</span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-extrabold text-slate-50 sm:text-base">
              {isFa ? mod.titleFa : mod.titleEn}
            </h3>
            <button
              type="button"
              onClick={handleFly3D}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/50 bg-cyan-500/20 px-3 py-1.5 text-xs font-bold text-cyan-100 hover:bg-cyan-500/30"
            >
              <Compass className="h-3.5 w-3.5" />
              <span>{isFa ? 'نمایش اندام مرتبط در ۳D' : 'Inspect Organ in 3D'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <div className="rounded-2xl border border-amber-400/30 bg-amber-950/25 p-4">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold text-amber-300">
                <Leaf className="h-4 w-4" />
                <span>{isFa ? 'نگاه حکمت و طب سنتی ایرانی' : 'Classical Traditional Lens'}</span>
              </div>
              <p className="text-xs leading-relaxed text-amber-50/90">
                {isFa ? mod.traditionalLensFa : mod.traditionalLensEn}
              </p>
            </div>

            <div className="rounded-2xl border border-cyan-400/30 bg-cyan-950/25 p-4">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-extrabold text-cyan-300">
                <Microscope className="h-4 w-4" />
                <span>{isFa ? 'تبیین فیزیولوژی مدرن (EBM)' : 'Modern Evidence-Based Physiology'}</span>
              </div>
              <p className="text-xs leading-relaxed text-cyan-50/90">
                {isFa ? mod.modernPhysiologyFa : mod.modernPhysiologyEn}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-2xl border border-rose-400/30 bg-rose-950/25 p-3.5 text-xs text-rose-100">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
            <span>{isFa ? mod.safetyNoteFa : mod.safetyNoteEn}</span>
          </div>

          <div className="rounded-2xl border border-slate-700/80 bg-slate-900/75 p-4 space-y-2.5">
            <div className="text-xs font-bold text-slate-100">
              {isFa ? mod.quizQuestionFa : mod.quizQuestionEn}
            </div>
            <div className="space-y-2">
              {options.map((opt, idx) => {
                const isCorrect = idx === mod.correctIdx;
                const isSelected = picked === idx;
                let cls = 'border-slate-700 bg-slate-950/60 text-slate-200 hover:border-emerald-400/50';
                if (picked !== null) {
                  if (isCorrect) cls = 'border-emerald-400/70 bg-emerald-500/20 text-emerald-100';
                  else if (isSelected) cls = 'border-rose-400/70 bg-rose-500/20 text-rose-100';
                  else cls = 'border-slate-800 bg-slate-950/40 text-slate-500';
                }
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={picked !== null}
                    onClick={() => handleAnswer(idx)}
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-start text-xs font-medium transition-colors ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
