import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Compass, Ear, Eye, Timer, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { useGameStore } from '../../core/gameStore';
import {
  SENSORY_HABITS,
  simulateSensoryHealth,
  type SensorySimInput,
} from '../../gameplay/sensoryHealthEngine';
import { useV2ExpansionStore, v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function SensoryHealthModal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const habitsDone = useV2ExpansionStore((s) => s.progress.sensoryHabitsDone);

  const [tab, setTab] = useState<'sim' | 'habits'>('sim');
  const [input, setInput] = useState<SensorySimInput>({
    screenHoursDay: 7,
    screenDistanceCm: 42,
    headphoneDb: 82,
    audioHoursDay: 2,
  });
  const [eyeBreakSec, setEyeBreakSec] = useState<number | null>(null);

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const sim = useMemo(() => simulateSensoryHealth(input), [input]);

  useEffect(() => {
    if (eyeBreakSec === null) return undefined;
    if (eyeBreakSec <= 0) {
      v2ExpansionStore.triggerVisualPulse('heal', 1200);
      if (soundEnabled) bioAudioEngine.playUiTone(620, 'sine', 0.14, 0.05);
      setEyeBreakSec(null);
      return undefined;
    }
    const id = window.setTimeout(() => setEyeBreakSec((s) => (s !== null ? s - 1 : null)), 1000);
    return () => window.clearTimeout(id);
  }, [eyeBreakSec, soundEnabled]);

  const hearingColor =
    sim.hearingRisk === 'safe'
      ? '#34d399'
      : sim.hearingRisk === 'caution'
        ? '#f59e0b'
        : '#f43f5e';

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v3SensoryTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-amber-400/35 bg-[#141108]/95 shadow-[0_24px_64px_rgba(2,6,23,0.9)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-amber-950/70 to-slate-900/75 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-300">
              <Eye className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                {t(language, 'v3SensoryTitle')}
              </h2>
              <p className="text-xs text-amber-200/80">
                {t(language, 'v3SensorySubtitle')}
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
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-2.5">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('sim')}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                tab === 'sim'
                  ? 'bg-amber-500/25 text-amber-100 ring-1 ring-amber-400/50'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Ear className="h-3.5 w-3.5" />
              <span>{isFa ? 'شبیه‌ساز فشار چشم و دسی‌بل گوش' : 'Eye & Hearing dB Sim'}</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('habits')}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                tab === 'habits'
                  ? 'bg-emerald-500/25 text-emerald-100 ring-1 ring-emerald-400/50'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {isFa
                ? `عادت‌های محافظ بینایی/شنوایی (${habitsDone.length}/${SENSORY_HABITS.length})`
                : `Sensory Habits (${habitsDone.length}/${SENSORY_HABITS.length})`}
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              bioAudioEngine.unlock();
              setEyeBreakSec((prev) => (prev === null ? 20 : null));
            }}
            className="flex items-center gap-1.5 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25"
          >
            <Timer className="h-3.5 w-3.5" />
            <span>
              {eyeBreakSec !== null
                ? isFa
                  ? `نگاه به دوردست: ${eyeBreakSec} ثانیه`
                  : `Look 6m away: ${eyeBreakSec}s`
                : isFa
                  ? 'استراحت چشم ۲۰-۲۰-۲۰'
                  : 'Start 20-20-20 Break'}
            </span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'sim' ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900/75 p-4 lg:col-span-6">
                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">{isFa ? 'ساعات صفحه نمایش در روز' : 'Daily Screen Hours'}</span>
                    <span className="text-amber-300">{input.screenHoursDay} h</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={14}
                    step={0.5}
                    value={input.screenHoursDay}
                    onChange={(e) => setInput((p) => ({ ...p, screenHoursDay: Number(e.target.value) }))}
                    className="w-full accent-amber-400"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">{isFa ? 'فاصله چشم تا صفحه (سانتی‌متر)' : 'Eye-to-Screen Distance (cm)'}</span>
                    <span className="text-cyan-300">{input.screenDistanceCm} cm</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={80}
                    step={2}
                    value={input.screenDistanceCm}
                    onChange={(e) => setInput((p) => ({ ...p, screenDistanceCm: Number(e.target.value) }))}
                    className="w-full accent-cyan-400"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">{isFa ? 'بلندی صدای هدفون (دسی‌بل dB)' : 'Headphone Volume (dB)'}</span>
                    <span style={{ color: hearingColor }}>{input.headphoneDb} dB</span>
                  </div>
                  <input
                    type="range"
                    min={60}
                    max={105}
                    step={1}
                    value={input.headphoneDb}
                    onChange={(e) => setInput((p) => ({ ...p, headphoneDb: Number(e.target.value) }))}
                    className="w-full accent-rose-400"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span className="text-slate-200">{isFa ? 'ساعات گوش دادن روزانه' : 'Daily Audio Hours'}</span>
                    <span className="text-emerald-300">{input.audioHoursDay} h</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={8}
                    step={0.5}
                    value={input.audioHoursDay}
                    onChange={(e) => setInput((p) => ({ ...p, audioHoursDay: Number(e.target.value) }))}
                    className="w-full accent-emerald-400"
                  />
                </div>
              </div>

              {/* Right: Live Ciliary & Cochlear Protection Meters */}
              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-amber-400/25 bg-slate-950/80 p-4 lg:col-span-6">
                <div className="space-y-3">
                  <div className="rounded-xl bg-white/5 p-3">
                    <div className="mb-1 flex justify-between text-xs font-bold">
                      <span className="text-amber-200">
                        {isFa ? 'خستگی عضله مژگانی عدسی چشم' : 'Ciliary Eye Lens Fatigue'}
                      </span>
                      <span className="text-amber-300">{sim.ciliaryFatiguePct}%</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        style={{ width: `${sim.ciliaryFatiguePct}%` }}
                        className={`h-full transition-all ${
                          sim.ciliaryFatiguePct < 45
                            ? 'bg-emerald-400'
                            : sim.ciliaryFatiguePct < 70
                              ? 'bg-amber-400'
                              : 'bg-rose-500'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="rounded-xl bg-white/5 p-3">
                    <div className="mb-1 flex justify-between text-xs font-bold">
                      <span className="text-cyan-200">
                        {isFa ? 'ایمنی سلول‌های مویی حلزون گوش' : 'Cochlear Hair-Cell Safety'}
                      </span>
                      <span style={{ color: hearingColor }}>{sim.cochlearSafetyPct}%</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        style={{ width: `${sim.cochlearSafetyPct}%`, backgroundColor: hearingColor }}
                        className="h-full transition-all"
                      />
                    </div>
                    <p className="mt-2 text-[11px] text-slate-300">
                      {isFa
                        ? `سقف ایمن علمی در ${input.headphoneDb} دسی‌بل (استاندارد NIOSH): حدود ${sim.safeAudioMinutes} دقیقه در روز`
                        : `NIOSH safe ceiling at ${input.headphoneDb} dB: ~${sim.safeAudioMinutes} min/day`}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    v2ExpansionStore.flyToOrganTarget('brain', {
                      cutawayAxis: 'sagittal',
                      xrayFocus: true,
                      pulseType: sim.hearingRisk === 'hazard' ? 'shock' : 'neural',
                    })
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg hover:brightness-110"
                >
                  <Compass className="h-4 w-4" />
                  <span>{isFa ? 'نمای سه‌بعدی قشر بینایی و شنوایی مغز' : 'Inspect 3D Visual & Auditory Cortex'}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {SENSORY_HABITS.map((habit) => {
                const done = habitsDone.includes(habit.id);
                return (
                  <button
                    key={habit.id}
                    type="button"
                    onClick={() => {
                      bioAudioEngine.unlock();
                      v2ExpansionStore.toggleSensoryHabit(habit.id);
                      if (!done) {
                        v2ExpansionStore.triggerVisualPulse('heal', 1000);
                        if (soundEnabled) bioAudioEngine.playUiTone(610, 'sine', 0.08, 0.05);
                      }
                    }}
                    className={`flex w-full items-start gap-3 rounded-2xl border p-4 text-start transition ${
                      done
                        ? 'border-amber-400/45 bg-amber-950/35'
                        : 'border-white/10 bg-slate-900/70 hover:bg-white/5'
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${done ? 'text-amber-400' : 'text-slate-500'}`}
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
