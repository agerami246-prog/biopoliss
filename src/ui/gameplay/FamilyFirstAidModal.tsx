import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Compass, HeartHandshake, ShieldAlert, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { useGameStore } from '../../core/gameStore';
import {
  FAMILY_FIRST_AID_SCENARIOS,
  HOME_FIRST_AID_KIT_ITEMS,
  type FamilyFirstAidChoice,
} from '../../gameplay/familyFirstAidEngine';
import { useV2ExpansionStore, v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function FamilyFirstAidModal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const masteredIds = useV2ExpansionStore((s) => s.progress.familyScenariosMastered);
  const kitChecked = useV2ExpansionStore((s) => s.progress.homeKitChecked);

  const [view, setView] = useState<'scenarios' | 'kit'>('scenarios');
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [pickedChoice, setPickedChoice] = useState<FamilyFirstAidChoice | null>(null);
  const [tissueSafety, setTissueSafety] = useState(60);

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;
  const scenario = FAMILY_FIRST_AID_SCENARIOS[scenarioIdx];

  const handleSelectScenario = (idx: number) => {
    setScenarioIdx(idx);
    setPickedChoice(null);
    setTissueSafety(60);
  };

  const handleChoose = (choice: FamilyFirstAidChoice) => {
    bioAudioEngine.unlock();
    setPickedChoice(choice);
    const nextSafety = Math.max(10, Math.min(100, 60 + choice.tissueSafetyDelta));
    setTissueSafety(nextSafety);

    if (choice.isSafe) {
      v2ExpansionStore.recordFamilyScenarioMastered(scenario.id);
      v2ExpansionStore.triggerVisualPulse('heal', 1400);
      if (soundEnabled) bioAudioEngine.playUiTone(640, 'sine', 0.1, 0.06);
    } else {
      v2ExpansionStore.triggerVisualPulse('shock', 1200);
      if (soundEnabled) bioAudioEngine.playUiTone(210, 'sawtooth', 0.12, 0.06);
    }
  };

  const kitPct = Math.round((kitChecked.length / HOME_FIRST_AID_KIT_ITEMS.length) * 100);

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v3FamilyAidTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-rose-400/35 bg-[#0a1222]/95 shadow-[0_24px_64px_rgba(2,6,23,0.9)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-rose-950/65 to-slate-900/70 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-300">
              <HeartHandshake className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                {t(language, 'v3FamilyAidTitle')}
              </h2>
              <p className="text-xs text-rose-200/80">
                {t(language, 'v3FamilyAidSubtitle')}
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

        {/* Mode Switch */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-2.5">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setView('scenarios')}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                view === 'scenarios'
                  ? 'bg-rose-500/25 text-rose-100 ring-1 ring-rose-400/50'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {isFa
                ? `سناریوهای خانگی (${masteredIds.length}/${FAMILY_FIRST_AID_SCENARIOS.length})`
                : `Home Scenarios (${masteredIds.length}/${FAMILY_FIRST_AID_SCENARIOS.length})`}
            </button>
            <button
              type="button"
              onClick={() => setView('kit')}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                view === 'kit'
                  ? 'bg-emerald-500/25 text-emerald-100 ring-1 ring-emerald-400/50'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {isFa ? `چک‌لیست جعبه کمک‌های اولیه (${kitPct}%)` : `Home First-Aid Kit (${kitPct}%)`}
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div data-testid="biopolis-safety-banner" className="mb-3 rounded-xl border border-rose-400/50 bg-rose-500/15 px-3.5 py-2 text-[11px] font-semibold text-rose-100">
            {isFa ? 'هشدار ایمنی: در بحران واقعی، اولین اقدام تماس با اورژانس ۱۱۵ است؛ این محیط صرفاً تمرین آموزشی کمک‌های اولیه عمومی است.' : 'Safety Notice: In any real emergency, call 115 / 911 immediately. This module is strictly for educational first-aid practice.'}
          </div>
          {view === 'scenarios' ? (
            <div className="space-y-4">
              {/* Scenario selector pills */}
              <div className="flex flex-wrap gap-1.5">
                {FAMILY_FIRST_AID_SCENARIOS.map((item, idx) => {
                  const isMastered = masteredIds.includes(item.id);
                  const active = idx === scenarioIdx;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectScenario(idx)}
                      className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                        active
                          ? 'border-rose-400 bg-rose-500/25 text-white'
                          : isMastered
                            ? 'border-emerald-400/35 bg-emerald-950/30 text-emerald-200'
                            : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {isMastered && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                      <span>{isFa ? item.titleFa.split('(')[0].trim() : item.titleEn.split('(')[0].trim()}</span>
                    </button>
                  );
                })}
              </div>

              {/* Active Scenario Card */}
              <div className="rounded-2xl border border-white/10 bg-slate-900/75 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-extrabold text-white">
                      {isFa ? scenario.titleFa : scenario.titleEn}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-200">
                      {isFa ? scenario.situationFa : scenario.situationEn}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      v2ExpansionStore.flyToOrganTarget(scenario.organTarget, {
                        pulseType: 'oxygen',
                      })
                    }
                    className="flex shrink-0 items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-cyan-500/15 px-3 py-1.5 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    <span>{isFa ? 'دیدن بافت در سه‌بعدی' : 'Inspect 3D Tissue'}</span>
                  </button>
                </div>

                {/* Live Tissue Safety Meter ("Show, Don't Tell") */}
                <div className="mt-4 rounded-xl bg-slate-950/80 p-3">
                  <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-300">
                      {isFa ? 'شاخص زنده ایمنی بافت و راه هوایی' : 'Live Tissue & Airway Safety Index'}
                    </span>
                    <span
                      className={
                        tissueSafety >= 80
                          ? 'text-emerald-400'
                          : tissueSafety <= 40
                            ? 'text-rose-400'
                            : 'text-amber-300'
                      }
                    >
                      {tissueSafety}%
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      style={{ width: `${tissueSafety}%` }}
                      className={`h-full transition-all duration-500 ${
                        tissueSafety >= 80
                          ? 'bg-emerald-400'
                          : tissueSafety <= 40
                            ? 'bg-rose-500'
                            : 'bg-amber-400'
                      }`}
                    />
                  </div>
                </div>

                {/* Choices: Myth vs Science */}
                <div className="mt-4 space-y-2">
                  {scenario.choices.map((choice) => {
                    const selected = pickedChoice?.id === choice.id;
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => handleChoose(choice)}
                        className={`w-full rounded-xl border p-3 text-start text-xs font-semibold transition ${
                          selected
                            ? choice.isSafe
                              ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                              : 'border-rose-400 bg-rose-500/20 text-rose-100'
                            : 'border-white/10 bg-white/5 text-slate-200 hover:border-white/25 hover:bg-white/10'
                        }`}
                      >
                        {isFa ? choice.labelFa : choice.labelEn}
                      </button>
                    );
                  })}
                </div>

                {pickedChoice && (
                  <div
                    className={`mt-4 rounded-2xl border p-3.5 text-xs leading-relaxed ${
                      pickedChoice.isSafe
                        ? 'border-emerald-400/40 bg-emerald-950/45 text-emerald-100'
                        : 'border-rose-400/40 bg-rose-950/45 text-rose-100'
                    }`}
                  >
                    <div className="font-extrabold">
                      {isFa ? pickedChoice.feedbackFa : pickedChoice.feedbackEn}
                    </div>
                    <p className="mt-2 text-slate-200">
                      <strong className="text-cyan-300">
                        {isFa ? 'چرا؟ (علم پشت صحنه): ' : 'Why? (Science Behind It): '}
                      </strong>
                      {isFa ? scenario.scienceSummaryFa : scenario.scienceSummaryEn}
                    </p>
                  </div>
                )}

                {/* Red Flag Banner */}
                <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-400/30 bg-amber-950/35 p-3 text-[11px] text-amber-100">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <div>
                    <strong className="text-amber-300">
                      {isFa ? 'علائم خطر و تماس با ۱۱۵: ' : 'Red Flags & Emergency Care: '}
                    </strong>
                    {isFa ? scenario.redFlagFa : scenario.redFlagEn}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-950/30 p-3 text-xs text-emerald-100">
                <AlertTriangle className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>
                  {isFa
                    ? 'اقلام موجود در جعبه کمک‌های اولیه منزل خود را تیک بزنید؛ وضعیت آمادگی شما به‌صورت آفلاین ذخیره می‌شود.'
                    : 'Check off items currently stocked in your home first-aid kit; your readiness score saves offline.'}
                </span>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {HOME_FIRST_AID_KIT_ITEMS.map((item) => {
                  const checked = kitChecked.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        bioAudioEngine.unlock();
                        v2ExpansionStore.toggleHomeKitItem(item.id);
                        if (soundEnabled) bioAudioEngine.playUiTone(540, 'sine', 0.07, 0.05);
                      }}
                      className={`flex items-start gap-3 rounded-2xl border p-3.5 text-start transition ${
                        checked
                          ? 'border-emerald-400/45 bg-emerald-950/35'
                          : 'border-white/10 bg-slate-900/70 hover:bg-white/5'
                      }`}
                    >
                      <CheckCircle2
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          checked ? 'text-emerald-400' : 'text-slate-500'
                        }`}
                      />
                      <div>
                        <div className="text-xs font-extrabold text-white">
                          {isFa ? item.labelFa : item.labelEn}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-300">
                          {isFa ? item.purposeFa : item.purposeEn}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
