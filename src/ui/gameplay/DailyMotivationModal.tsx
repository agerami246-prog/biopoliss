import { useState } from 'react';
import { BookMarked, CheckCircle2, Flame, Lock, Palette, Sparkles, X } from 'lucide-react';
import { useGameStore } from '../../core/gameStore';
import {
  BIO_SKINS,
  DAILY_MICRO_QUESTS,
  SCIENCE_BEHIND_STAGES,
} from '../../gameplay/dailyMotivationEngine';
import {
  useV2ExpansionStore,
  v2ExpansionStore,
} from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function DailyMotivationModal() {
  const language = useGameStore((s) => s.language);
  const progress = useV2ExpansionStore((s) => s.progress);
  const [tab, setTab] = useState<'quests' | 'skins' | 'science'>('quests');

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/78 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v2MotivationTitle')}
    >
      <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-cyan-400/35 bg-[#081224]/95 shadow-[0_24px_64px_rgba(2,6,23,0.85)]">
        <div className="flex items-center justify-between border-b border-cyan-400/20 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Flame className="h-5 w-5 text-amber-400" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold text-slate-50 sm:text-lg">
                {t(language, 'v2MotivationTitle')}
              </h2>
              <p className="text-xs text-amber-200/85">
                {isFa
                  ? `استریک فعال: ${progress.dailyStreak} روز پیاپی | مأموریت‌های امروز: ${progress.completedMicroQuests.length}/3`
                  : `Active Streak: ${progress.dailyStreak} days | Today’s Quests: ${progress.completedMicroQuests.length}/3`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => v2ExpansionStore.closeV2Modal()}
            className="rounded-xl border border-slate-700 bg-slate-900/70 p-2 text-slate-300 hover:border-cyan-400/50 hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-2 border-b border-slate-800 px-5 py-2.5">
          <button
            type="button"
            onClick={() => setTab('quests')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold ${
              tab === 'quests'
                ? 'bg-amber-500/25 text-amber-100 border border-amber-400/50'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{isFa ? 'مأموریت‌های ۲ دقیقه‌ای' : '2-Min Quests'}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('skins')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold ${
              tab === 'skins'
                ? 'bg-cyan-500/25 text-cyan-100 border border-cyan-400/50'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Palette className="h-3.5 w-3.5" />
            <span>{isFa ? 'پوسته‌های غیر P2W' : 'Skill Skins'}</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('science')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold ${
              tab === 'science'
                ? 'bg-emerald-500/25 text-emerald-100 border border-emerald-400/50'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookMarked className="h-3.5 w-3.5" />
            <span>{isFa ? 'علم پشت مراحل' : 'Science Behind Stages'}</span>
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {tab === 'quests' &&
            DAILY_MICRO_QUESTS.map((q) => {
              const done = progress.completedMicroQuests.includes(q.id);
              return (
                <div
                  key={q.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-700/80 bg-slate-900/75 p-4"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-100">
                      {isFa ? q.titleFa : q.titleEn}
                    </div>
                    <div className="mt-1 text-[11px] text-amber-300">
                      +{q.rewardPoints} BioPoints
                    </div>
                  </div>
                  {done ? (
                    <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-500/20 px-3 py-1.5 text-xs font-bold text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" />
                      {isFa ? 'تکمیل شد' : 'Done'}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => v2ExpansionStore.openV2Modal(q.targetModal)}
                      className="shrink-0 rounded-xl border border-cyan-400/50 bg-cyan-500/20 px-3 py-1.5 text-xs font-bold text-cyan-100 hover:bg-cyan-500/30"
                    >
                      {isFa ? 'شروع' : 'Go'}
                    </button>
                  )}
                </div>
              );
            })}

          {tab === 'skins' &&
            BIO_SKINS.map((skin) => {
              const unlocked = progress.unlockedSkins.includes(skin.id);
              const active = progress.activeSkin === skin.id;
              return (
                <div
                  key={skin.id}
                  className="flex items-center justify-between gap-3 rounded-2xl border border-slate-700/80 bg-slate-900/75 p-4"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="h-7 w-7 shrink-0 rounded-full border border-white/20"
                      style={{ backgroundColor: skin.accentHex }}
                    />
                    <div>
                      <div className="text-xs font-bold text-slate-100">
                        {isFa ? skin.nameFa : skin.nameEn}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-400">
                        {isFa ? skin.unlockHintFa : skin.unlockHintEn}
                      </div>
                    </div>
                  </div>
                  {unlocked ? (
                    <button
                      type="button"
                      onClick={() => v2ExpansionStore.setActiveSkin(skin.id)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                        active
                          ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/50'
                          : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                      }`}
                    >
                      {active ? (isFa ? 'فعال' : 'Active') : isFa ? 'انتخاب' : 'Equip'}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                      <Lock className="h-3.5 w-3.5" />
                      {isFa ? 'قفل' : 'Locked'}
                    </span>
                  )}
                </div>
              );
            })}

          {tab === 'science' &&
            SCIENCE_BEHIND_STAGES.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl border border-emerald-400/25 bg-slate-900/75 p-4"
              >
                <div className="text-xs font-extrabold text-emerald-300">
                  {isFa ? item.stageFa : item.stageEn}
                </div>
                <div className="mt-1 text-[11px] font-semibold text-cyan-200">
                  {isFa ? item.sourceFa : item.sourceEn}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {isFa ? item.conceptFa : item.conceptEn}
                </p>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
