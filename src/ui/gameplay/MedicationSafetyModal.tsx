import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Compass, Pill, ShieldCheck, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { useGameStore } from '../../core/gameStore';
import {
  DRUG_INTERACTION_CASES,
  MED_SAFETY_HABITS,
} from '../../gameplay/medicationSafetyEngine';
import { useV2ExpansionStore, v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function MedicationSafetyModal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const habitsDone = useV2ExpansionStore((s) => s.progress.medSafetyHabitsDone);

  const [tab, setTab] = useState<'cases' | 'habits'>('cases');
  const [caseIdx, setCaseIdx] = useState(0);

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;
  const activeCase = DRUG_INTERACTION_CASES[caseIdx];

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v3MedSafetyTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-amber-400/35 bg-[#151008]/95 shadow-[0_24px_64px_rgba(2,6,23,0.9)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-amber-950/75 to-slate-900/75 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-300">
              <Pill className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                {t(language, 'v3MedSafetyTitle')}
              </h2>
              <p className="text-xs text-amber-200/80">
                {t(language, 'v3MedSafetySubtitle')}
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

        {/* Tabs */}
        <div className="flex gap-2 border-b border-white/10 px-5 py-2.5">
          <button
            type="button"
            onClick={() => setTab('cases')}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              tab === 'cases'
                ? 'bg-amber-500/25 text-amber-100 ring-1 ring-amber-400/50'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {isFa ? '۵ تداخل مهم دارو و غذا' : '5 Key Drug-Food Interactions'}
          </button>
          <button
            type="button"
            onClick={() => setTab('habits')}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              tab === 'habits'
                ? 'bg-emerald-500/25 text-emerald-100 ring-1 ring-emerald-400/50'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>
              {isFa
                ? `عادت‌های ایمنی دارو (${habitsDone.length}/${MED_SAFETY_HABITS.length})`
                : `Medication Safety Habits (${habitsDone.length}/${MED_SAFETY_HABITS.length})`}
            </span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div data-testid="biopolis-safety-banner" className="mb-3 rounded-xl border border-amber-400/45 bg-amber-500/10 px-3.5 py-2 text-[11px] text-amber-100">
            {isFa ? 'مدل شبیه‌سازی آموزشی: هرگز دوز دارو را بدون مشورت پزشک یا داروساز تغییر ندهید و از خوددرمانی بپرهیزید.' : 'Educational Simulation Model: Never adjust medication doses or self-medicate without consulting a physician or pharmacist.'}
          </div>
          {tab === 'cases' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {DRUG_INTERACTION_CASES.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCaseIdx(idx)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                      idx === caseIdx
                        ? 'border-amber-400 bg-amber-500/25 text-white'
                        : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {isFa ? item.titleFa.split('(')[0].trim() : item.titleEn.split('(')[0].trim()}
                  </button>
                ))}
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-900/80 p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                        activeCase.severity === 'high'
                          ? 'bg-rose-500/25 text-rose-200'
                          : 'bg-amber-500/25 text-amber-200'
                      }`}
                    >
                      {activeCase.severity === 'high'
                        ? isFa
                          ? 'هشدار ایمنی بالا'
                          : 'High Caution'
                        : isFa
                          ? 'تداخل جذب'
                          : 'Absorption Alert'}
                    </span>
                    <h3 className="mt-2 text-sm font-extrabold text-white">
                      {isFa ? activeCase.titleFa : activeCase.titleEn}
                    </h3>
                    <p className="mt-1 text-xs font-bold text-amber-300">
                      {isFa ? activeCase.pairFa : activeCase.pairEn}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      v2ExpansionStore.flyToOrganTarget(activeCase.organTarget, {
                        cutawayAxis: 'axial',
                        xrayFocus: true,
                        pulseType: activeCase.severity === 'high' ? 'shock' : 'oxygen',
                      })
                    }
                    className="flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:brightness-110"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    <span>{isFa ? 'دیدن اندام درگیر در سه‌بعدی' : 'Inspect Affected 3D Organ'}</span>
                  </button>
                </div>

                {/* Organ Stress Bar */}
                <div className="mt-4 rounded-xl bg-slate-950/75 p-3">
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-300">
                      {isFa ? 'بار متابولیک / مخاطی روی اندام هدف' : 'Metabolic / Mucosal Organ Load'}
                    </span>
                    <span className={activeCase.severity === 'high' ? 'text-rose-400' : 'text-amber-300'}>
                      {activeCase.organStressPct}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      style={{ width: `${activeCase.organStressPct}%` }}
                      className={`h-full transition-all ${
                        activeCase.severity === 'high' ? 'bg-rose-500' : 'bg-amber-400'
                      }`}
                    />
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-slate-200">
                  <strong className="text-cyan-300">{isFa ? 'مکانیسم زیستی: ' : 'Mechanism: '}</strong>
                  {isFa ? activeCase.mechanismFa : activeCase.mechanismEn}
                </p>
                <p className="mt-2 rounded-xl border border-emerald-400/30 bg-emerald-950/35 p-3 text-xs text-emerald-100">
                  <strong className="text-emerald-300">{isFa ? 'اقدام ایمن: ' : 'Safe Practice: '}</strong>
                  {isFa ? activeCase.safeActionFa : activeCase.safeActionEn}
                </p>

                <div className="mt-3 flex items-center gap-2 text-[11px] text-slate-400">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span>
                    {isFa
                      ? 'آموزشی است؛ هرگز داروی تجویزی را بدون مشورت پزشک یا داروساز قطع یا تغییر ندهید.'
                      : 'Educational only; never start, stop, or alter prescribed medicines without a doctor or pharmacist.'}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {MED_SAFETY_HABITS.map((habit) => {
                const done = habitsDone.includes(habit.id);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => {
                      bioAudioEngine.unlock();
                      v2ExpansionStore.toggleMedSafetyHabit(habit.id);
                      if (!done) {
                        v2ExpansionStore.triggerVisualPulse('heal', 1000);
                        if (soundEnabled) bioAudioEngine.playUiTone(610, 'sine', 0.08, 0.05);
                      }
                    }}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-start transition ${
                      done
                        ? 'border-emerald-400/45 bg-emerald-950/35'
                        : 'border-white/10 bg-slate-900/70 hover:bg-white/5'
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${done ? 'text-emerald-400' : 'text-slate-500'}`}
                    />
                    <div>
                      <div className="text-xs font-extrabold text-white">
                        {isFa ? habit.labelFa : habit.labelEn}
                      </div>
                      <div className="mt-1 text-[11px] text-slate-300">
                        {isFa ? habit.scienceFa : habit.scienceEn}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
