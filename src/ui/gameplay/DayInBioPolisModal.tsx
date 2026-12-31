import { useState } from 'react';
import { BookOpen, CheckCircle2, Compass, Sparkles, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { gameStore, useGameStore } from '../../core/gameStore';
import { DAY_IN_BIOPOLIS_ACTS } from '../../gameplay/dayInBioPolisStory';
import {
  useV2ExpansionStore,
  v2ExpansionStore,
} from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

const SPEAKER_META = {
  rbc: { fa: 'گلبول قرمز (RBC)', en: 'Red Blood Cell', color: 'text-rose-300 border-rose-400/40 bg-rose-500/15' },
  neutrophil: { fa: 'نوتروفیل (خط مقدم)', en: 'Neutrophil', color: 'text-cyan-300 border-cyan-400/40 bg-cyan-500/15' },
  platelet: { fa: 'پلاکت (تعمیرکار)', en: 'Platelet', color: 'text-amber-300 border-amber-400/40 bg-amber-500/15' },
} as const;

export default function DayInBioPolisModal() {
  const language = useGameStore((s) => s.language);
  const completedActs = useV2ExpansionStore((s) => s.progress.completedStoryActs);
  const [actIdx, setActIdx] = useState(0);

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;
  const act = DAY_IN_BIOPOLIS_ACTS[actIdx];

  const handleExperienceAct = () => {
    bioAudioEngine.unlock();
    v2ExpansionStore.completeStoryAct(act.id);
    v2ExpansionStore.triggerVisualPulse(act.pulseType, 1600);
    v2ExpansionStore.closeV2Modal();
    gameStore.getState().setScreen('playing');
    gameStore.getState().requestCameraFocus(act.anatomyId, act.systemId, act.scale);
  };

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/78 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v2StoryTitle')}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-amber-400/35 bg-[#0a1224]/95 shadow-[0_24px_64px_rgba(2,6,23,0.85)]">
        <div className="flex items-center justify-between border-b border-amber-400/20 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-amber-300" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold text-slate-50 sm:text-lg">
                {t(language, 'v2StoryTitle')}
              </h2>
              <p className="text-xs text-amber-200/80">
                {isFa
                  ? `${completedActs.length} از ۵ پرده کامل‌شده — روایت زنده ۱۱ دستگاه بدن`
                  : `${completedActs.length}/5 acts completed — live 24-hour body journey`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => v2ExpansionStore.closeV2Modal()}
            className="rounded-xl border border-slate-700 bg-slate-900/70 p-2 text-slate-300 hover:border-amber-400/50 hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-1.5 overflow-x-auto border-b border-slate-800 px-5 py-2.5">
          {DAY_IN_BIOPOLIS_ACTS.map((item, i) => {
            const done = completedActs.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActIdx(i)}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  actIdx === i
                    ? 'border-amber-400/60 bg-amber-500/20 text-amber-100'
                    : 'border-slate-700/70 bg-slate-900/60 text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>{item.timeLabel}</span>
                {done && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
              </button>
            );
          })}
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-slate-50">
              {isFa ? act.titleFa : act.titleEn}
            </h3>
            <span className="rounded-lg bg-amber-500/20 px-2.5 py-1 text-xs font-bold text-amber-200">
              {act.timeLabel}
            </span>
          </div>

          <div className="space-y-2.5">
            {act.dialogues.map((line, idx) => {
              const meta = SPEAKER_META[line.speaker];
              return (
                <div
                  key={idx}
                  className={`rounded-2xl border p-3.5 ${meta.color}`}
                >
                  <div className="text-[11px] font-extrabold opacity-90">
                    {isFa ? meta.fa : meta.en}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-100">
                    {isFa ? line.textFa : line.textEn}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="rounded-2xl border border-emerald-400/30 bg-emerald-950/30 p-3.5 text-xs text-emerald-100">
            <span className="font-bold text-emerald-300">
              {isFa ? 'نکته کلیدی: ' : 'Key Takeaway: '}
            </span>
            {isFa ? act.takeawayFa : act.takeawayEn}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={handleExperienceAct}
              className="inline-flex items-center gap-2 rounded-2xl border border-cyan-300/60 bg-cyan-500/25 px-4 py-2.5 text-xs font-bold text-cyan-50 hover:bg-cyan-500/35"
            >
              <Compass className="h-4 w-4" />
              <span>
                {isFa ? 'مشاهده زنده در صحنه سه‌بعدی و ثبت پرده' : 'Experience Live in 3D & Complete Act'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                v2ExpansionStore.completeStoryAct(act.id);
                setActIdx((prev) => (prev + 1) % DAY_IN_BIOPOLIS_ACTS.length);
              }}
              className="inline-flex items-center gap-1.5 rounded-2xl border border-amber-400/40 bg-amber-500/15 px-3.5 py-2.5 text-xs font-semibold text-amber-100 hover:bg-amber-500/25"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{isFa ? 'پرده بعدی' : 'Next Act'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
