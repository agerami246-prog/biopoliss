import { useMemo, useState } from 'react';
import { Activity, CheckCircle2, Compass, Dumbbell, ShieldCheck, Sliders, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { useGameStore } from '../../core/gameStore';
import {
  ERGONOMIC_MICRO_CHECKS,
  JOINT_ANCHOR_CATALOG,
  WORKOUT_PRESETS,
  evaluatePostureAndSports,
  type PostureSimulationInput,
} from '../../gameplay/biomechanicsSportsEngine';
import { useV2ExpansionStore, v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

type TabId = 'simulator' | 'joints' | 'ergonomics';

export default function BiomechanicsSportsModal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const ergonomicChecksDone = useV2ExpansionStore((s) => s.progress.ergonomicChecksDone);

  const [tab, setTab] = useState<TabId>('simulator');
  const [simInput, setSimInput] = useState<PostureSimulationInput>({
    neckTiltDeg: 30,
    trunkFlexDeg: 18,
    exerciseMets: 6,
    durationMin: 20,
  });

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const result = useMemo(() => evaluatePostureAndSports(simInput), [simInput]);

  const neckColor =
    result.cervicalRisk === 'optimal'
      ? '#34d399'
      : result.cervicalRisk === 'caution'
        ? '#f59e0b'
        : '#f43f5e';
  const lumbarColor =
    result.lumbarRisk === 'optimal'
      ? '#34d399'
      : result.lumbarRisk === 'caution'
        ? '#f59e0b'
        : '#f43f5e';

  const applyPreset = (presetInput: PostureSimulationInput) => {
    bioAudioEngine.unlock();
    setSimInput(presetInput);
    if (soundEnabled) bioAudioEngine.playUiTone(520, 'sine', 0.08, 0.05);
    v2ExpansionStore.triggerVisualPulse(
      presetInput.neckTiltDeg > 35 ? 'shock' : 'oxygen',
      1100,
    );
  };

  const handleToggleErgo = (id: string) => {
    bioAudioEngine.unlock();
    const wasDone = ergonomicChecksDone.includes(id);
    v2ExpansionStore.toggleErgonomicCheck(id);
    if (!wasDone) {
      v2ExpansionStore.triggerVisualPulse('heal', 1100);
      if (soundEnabled) bioAudioEngine.playUiTone(640, 'sine', 0.09, 0.06);
    }
  };

  // SVG spine posture preview coordinates
  const neckRad = (simInput.neckTiltDeg * Math.PI) / 180;
  const trunkRad = (simInput.trunkFlexDeg * Math.PI) / 180;
  const hipX = 85;
  const hipY = 128;
  const shoulderX = hipX + Math.sin(trunkRad) * 56;
  const shoulderY = hipY - Math.cos(trunkRad) * 56;
  const headX = shoulderX + Math.sin(trunkRad + neckRad) * 28;
  const headY = shoulderY - Math.cos(trunkRad + neckRad) * 28;

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v3BioMechTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-sky-400/35 bg-[#071326]/95 shadow-[0_24px_64px_rgba(2,6,23,0.9)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-sky-950/70 to-slate-900/70 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-300">
              <Dumbbell className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                {t(language, 'v3BioMechTitle')}
              </h2>
              <p className="text-xs text-sky-200/80">
                {t(language, 'v3BioMechSubtitle')}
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
        <div className="flex flex-wrap gap-2 border-b border-white/10 px-5 py-2.5">
          {(
            [
              { id: 'simulator', icon: Sliders, labelFa: 'شبیه‌ساز زنده ستون فقرات و ورزش', labelEn: 'Live Spine & Sports Sim' },
              { id: 'joints', icon: Compass, labelFa: 'اطلس سه‌بعدی مفاصل (۶ لنگر)', labelEn: '3D Joint Anchors (6)' },
              {
                id: 'ergonomics',
                icon: ShieldCheck,
                labelFa: `چک ارگونومی روزمره (${ergonomicChecksDone.length}/${ERGONOMIC_MICRO_CHECKS.length})`,
                labelEn: `Daily Ergonomics (${ergonomicChecksDone.length}/${ERGONOMIC_MICRO_CHECKS.length})`,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                  active
                    ? 'bg-sky-500/25 text-sky-200 ring-1 ring-sky-400/50'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isFa ? item.labelFa : item.labelEn}</span>
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'simulator' && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
              {/* Left: Presets + Sliders */}
              <div className="space-y-4 lg:col-span-7">
                <div className="flex flex-wrap gap-1.5">
                  {WORKOUT_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => applyPreset(preset.input)}
                      className="rounded-xl border border-sky-400/30 bg-sky-950/50 px-3 py-1.5 text-[11px] font-bold text-sky-100 transition hover:bg-sky-500/25"
                    >
                      {isFa ? preset.labelFa : preset.labelEn}
                    </button>
                  ))}
                </div>

                <div className="space-y-3 rounded-2xl border border-white/10 bg-slate-900/65 p-4">
                  {/* Neck Tilt */}
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-bold">
                      <span className="text-slate-200">
                        {isFa ? 'زاویه خم شدن گردن (Text Neck)' : 'Cervical Neck Tilt'}
                      </span>
                      <span style={{ color: neckColor }}>
                        {simInput.neckTiltDeg}° — {result.cervicalLoadKg} kg
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={60}
                      step={1}
                      value={simInput.neckTiltDeg}
                      onChange={(e) =>
                        setSimInput((prev) => ({ ...prev, neckTiltDeg: Number(e.target.value) }))
                      }
                      className="w-full accent-sky-400"
                    />
                  </div>

                  {/* Trunk Flexion */}
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-bold">
                      <span className="text-slate-200">
                        {isFa ? 'خمیدگی کمر هنگام بلند کردن بار' : 'Lumbar Trunk Flexion'}
                      </span>
                      <span style={{ color: lumbarColor }}>
                        {simInput.trunkFlexDeg}° — {result.lumbarShearN} N
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={75}
                      step={1}
                      value={simInput.trunkFlexDeg}
                      onChange={(e) =>
                        setSimInput((prev) => ({ ...prev, trunkFlexDeg: Number(e.target.value) }))
                      }
                      className="w-full accent-amber-400"
                    />
                  </div>

                  {/* Exercise Intensity */}
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-bold">
                      <span className="text-slate-200">
                        {isFa ? 'شدت فعالیت بدنی (METs)' : 'Exercise Intensity (METs)'}
                      </span>
                      <span className="text-emerald-300">
                        {simInput.exerciseMets} MET • {result.estimatedHeartRate} bpm
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={14}
                      step={0.5}
                      value={simInput.exerciseMets}
                      onChange={(e) =>
                        setSimInput((prev) => ({ ...prev, exerciseMets: Number(e.target.value) }))
                      }
                      className="w-full accent-emerald-400"
                    />
                  </div>

                  {/* Duration */}
                  <div>
                    <div className="mb-1 flex justify-between text-xs font-bold">
                      <span className="text-slate-200">
                        {isFa ? 'مدت فعالیت (دقیقه)' : 'Activity Duration (min)'}
                      </span>
                      <span className="text-cyan-300">
                        {simInput.durationMin} {isFa ? 'دقیقه' : 'min'}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={60}
                      step={1}
                      value={simInput.durationMin}
                      onChange={(e) =>
                        setSimInput((prev) => ({ ...prev, durationMin: Number(e.target.value) }))
                      }
                      className="w-full accent-cyan-400"
                    />
                  </div>
                </div>

                {/* Energy System Split Bar */}
                <div className="rounded-2xl border border-white/10 bg-slate-900/65 p-4">
                  <div className="mb-2 flex items-center justify-between text-xs font-bold text-slate-200">
                    <span className="flex items-center gap-1.5">
                      <Activity className="h-4 w-4 text-emerald-400" />
                      {isFa ? 'سهم دستگاه‌های تولید انرژی عضله' : 'Muscle Energy Systems Split'}
                    </span>
                    <span className="text-[11px] text-cyan-300">
                      VO₂ ≈ {result.estimatedVo2MlKgMin} mL/kg/min
                    </span>
                  </div>
                  <div className="flex h-3.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      style={{ width: `${result.atpPcrPct}%` }}
                      className="bg-rose-500 transition-all"
                      title="ATP-PCr"
                    />
                    <div
                      style={{ width: `${result.glycolyticPct}%` }}
                      className="bg-amber-400 transition-all"
                      title="Glycolytic"
                    />
                    <div
                      style={{ width: `${result.oxidativePct}%` }}
                      className="bg-emerald-400 transition-all"
                      title="Oxidative"
                    />
                  </div>
                  <div className="mt-2 flex flex-wrap justify-between gap-2 text-[11px] text-slate-300">
                    <span className="text-rose-300">ATP-PCr: {result.atpPcrPct}%</span>
                    <span className="text-amber-300">
                      {isFa ? 'گلیکولیتیک' : 'Glycolytic'}: {result.glycolyticPct}%
                    </span>
                    <span className="text-emerald-300">
                      {isFa ? 'هوازی' : 'Oxidative'}: {result.oxidativePct}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Right: Live Force-Vector SVG + 3D Inspect */}
              <div className="flex flex-col justify-between gap-3 rounded-2xl border border-sky-400/25 bg-slate-950/75 p-4 lg:col-span-5">
                <div className="text-center">
                  <div className="mb-2 text-xs font-bold text-sky-200">
                    {isFa ? 'نمای زنده بردار فشار ستون فقرات' : 'Live Spine Force-Vector Diagram'}
                  </div>
                  <svg viewBox="0 0 210 160" className="mx-auto h-40 w-full max-w-[230px]">
                    <line x1="25" y1="145" x2="185" y2="145" stroke="#334155" strokeWidth="2" />
                    {/* Pelvis */}
                    <circle cx={hipX} cy={hipY} r="7" fill={lumbarColor} />
                    {/* Trunk */}
                    <line
                      x1={hipX}
                      y1={hipY}
                      x2={shoulderX}
                      y2={shoulderY}
                      stroke={lumbarColor}
                      strokeWidth="6"
                      strokeLinecap="round"
                    />
                    {/* Neck */}
                    <line
                      x1={shoulderX}
                      y1={shoulderY}
                      x2={headX}
                      y2={headY}
                      stroke={neckColor}
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                    {/* Head */}
                    <circle cx={headX} cy={headY} r="13" fill="#0f172a" stroke={neckColor} strokeWidth="3" />
                    {/* Gravity force arrow */}
                    <line
                      x1={headX}
                      y1={headY + 14}
                      x2={headX}
                      y2={Math.min(140, headY + 24 + simInput.neckTiltDeg * 0.6)}
                      stroke="#f43f5e"
                      strokeWidth="2.5"
                      strokeDasharray="3 2"
                    />
                  </svg>
                </div>

                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="rounded-xl bg-white/5 p-2.5">
                    <div className="text-[10px] text-slate-400">
                      {isFa ? 'تار عضلانی غالب' : 'Dominant Fiber'}
                    </div>
                    <div className="mt-0.5 text-xs font-extrabold text-white">
                      {result.dominantFiber === 'type2x'
                        ? isFa
                          ? 'نوع IIx (انفجاری)'
                          : 'Type IIx (Power)'
                        : result.dominantFiber === 'type2a'
                          ? isFa
                            ? 'نوع IIa (سرعتی-استقامتی)'
                            : 'Type IIa (Hybrid)'
                          : isFa
                            ? 'نوع I (استقامتی)'
                            : 'Type I (Endurance)'}
                    </div>
                  </div>
                  <div className="rounded-xl bg-white/5 p-2.5">
                    <div className="text-[10px] text-slate-400">
                      {isFa ? 'شاخص خستگی بافت' : 'Tissue Fatigue'}
                    </div>
                    <div className="mt-0.5 text-xs font-extrabold text-amber-300">
                      {result.fatigueIndex}%
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    v2ExpansionStore.flyToOrganTarget('spine', {
                      cutawayAxis: 'sagittal',
                      xrayFocus: true,
                      pulseType: result.cervicalRisk === 'overload' ? 'shock' : 'heal',
                    })
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-500 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg transition hover:brightness-110"
                >
                  <Compass className="h-4 w-4" />
                  <span>
                    {isFa
                      ? 'مشاهده سه‌بعدی ستون فقرات با برش ساژیتال'
                      : 'Inspect 3D Spine in Sagittal Cutaway'}
                  </span>
                </button>
              </div>
            </div>
          )}

          {tab === 'joints' && (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {JOINT_ANCHOR_CATALOG.map((joint) => (
                <div
                  key={joint.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-slate-900/70 p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-extrabold text-white">
                        {isFa ? joint.nameFa : joint.nameEn}
                      </h3>
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-bold text-slate-950"
                        style={{ backgroundColor: joint.accentColor }}
                      >
                        ROM {joint.romDegrees}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-sky-300">
                      {isFa ? joint.jointTypeFa : joint.jointTypeEn}
                    </p>
                    <p className="mt-2 text-xs text-slate-300">
                      <strong className="text-slate-100">
                        {isFa ? 'ساختارهای کلیدی: ' : 'Key Structures: '}
                      </strong>
                      {isFa ? joint.keyStructuresFa : joint.keyStructuresEn}
                    </p>
                    <p className="mt-1.5 text-xs text-rose-200/90">
                      <strong className="text-rose-300">
                        {isFa ? 'آسیب رایج: ' : 'Common Injury: '}
                      </strong>
                      {isFa ? joint.commonInjuryFa : joint.commonInjuryEn}
                    </p>
                    <p className="mt-1.5 text-xs text-emerald-200/90">
                      <strong className="text-emerald-300">
                        {isFa ? 'پیشگیری: ' : 'Prevention: '}
                      </strong>
                      {isFa ? joint.preventionTipFa : joint.preventionTipEn}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      v2ExpansionStore.flyToOrganTarget(joint.organTarget, {
                        cutawayAxis: joint.cutawayPreset,
                        xrayFocus: true,
                        pulseType: 'oxygen',
                      })
                    }
                    className="mt-3 flex items-center justify-center gap-1.5 rounded-xl border border-sky-400/35 bg-sky-500/15 px-3 py-2 text-xs font-bold text-sky-100 transition hover:bg-sky-500/25"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    <span>{isFa ? 'پرواز دوربین سه‌بعدی + برش' : '3D Camera Fly-To + Cutaway'}</span>
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === 'ergonomics' && (
            <div className="space-y-3">
              {ERGONOMIC_MICRO_CHECKS.map((item) => {
                const done = ergonomicChecksDone.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 transition sm:flex-row sm:items-center ${
                      done
                        ? 'border-emerald-400/40 bg-emerald-950/35'
                        : 'border-white/10 bg-slate-900/70'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <CheckCircle2
                          className={`h-4 w-4 ${done ? 'text-emerald-400' : 'text-slate-500'}`}
                        />
                        <h3 className="text-sm font-bold text-white">
                          {isFa ? item.promptFa : item.promptEn}
                        </h3>
                      </div>
                      <p className="mt-1 text-xs text-slate-300">
                        {isFa ? item.fixFa : item.fixEn}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleToggleErgo(item.id)}
                        className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                          done
                            ? 'bg-emerald-500/25 text-emerald-200'
                            : 'bg-sky-500 text-slate-950 hover:brightness-110'
                        }`}
                      >
                        {done
                          ? isFa
                            ? 'انجام شد ✓'
                            : 'Completed ✓'
                          : isFa
                            ? `تأیید (+${item.xpReward} XP)`
                            : `Apply (+${item.xpReward} XP)`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
