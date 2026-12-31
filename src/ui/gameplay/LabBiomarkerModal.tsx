import { useState } from 'react';
import { AlertCircle, CheckCircle2, Compass, FlaskConical, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { useGameStore } from '../../core/gameStore';
import {
  BIOMARKER_SPECS,
  LAB_LITERACY_QUIZ,
  evaluateBiomarkerZone,
} from '../../gameplay/labBiomarkerEngine';
import { useV2ExpansionStore, v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function LabBiomarkerModal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const solvedQuizIds = useV2ExpansionStore((s) => s.progress.labQuizSolvedIds);

  const [tab, setTab] = useState<'decoder' | 'quiz'>('decoder');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [values, setValues] = useState<Record<string, number>>(() =>
    Object.fromEntries(BIOMARKER_SPECS.map((b) => [b.id, b.defaultVal])),
  );
  const [quizIdx, setQuizIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState<string | null>(null);

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const spec = BIOMARKER_SPECS[selectedIdx];
  const currentVal = values[spec.id] ?? spec.defaultVal;
  const zone = evaluateBiomarkerZone(spec, currentVal);
  const zoneColor = zone === 'optimal' ? '#34d399' : zone === 'low' ? '#38bdf8' : '#f43f5e';

  const optStartPct = ((spec.optLow - spec.min) / (spec.max - spec.min)) * 100;
  const optWidthPct = ((spec.optHigh - spec.optLow) / (spec.max - spec.min)) * 100;
  const markerPct = Math.max(0, Math.min(100, ((currentVal - spec.min) / (spec.max - spec.min)) * 100));

  const quiz = LAB_LITERACY_QUIZ[quizIdx];

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v3LabDecoderTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-sky-400/35 bg-[#071324]/95 shadow-[0_24px_64px_rgba(2,6,23,0.9)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-sky-950/75 to-slate-900/75 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-300">
              <FlaskConical className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                {t(language, 'v3LabDecoderTitle')}
              </h2>
              <p className="text-xs text-sky-200/80">
                {t(language, 'v3LabDecoderSubtitle')}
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
            onClick={() => setTab('decoder')}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              tab === 'decoder'
                ? 'bg-sky-500/25 text-sky-100 ring-1 ring-sky-400/50'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {isFa ? 'رمزگشای ۵ شاخص آزمایش خون' : '5-Biomarker Range Explorer'}
          </button>
          <button
            type="button"
            onClick={() => setTab('quiz')}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
              tab === 'quiz'
                ? 'bg-emerald-500/25 text-emerald-100 ring-1 ring-emerald-400/50'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            {isFa
              ? `آزمون سواد آزمایش (${solvedQuizIds.length}/${LAB_LITERACY_QUIZ.length})`
              : `Lab Literacy Quiz (${solvedQuizIds.length}/${LAB_LITERACY_QUIZ.length})`}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div data-testid="biopolis-safety-banner" className="mb-3 rounded-xl border border-sky-400/40 bg-sky-500/10 px-3.5 py-2 text-[11px] text-sky-100">
            {isFa ? 'بازه مرجع آموزشی (Educational Reference): بازه نرمال واقعی به سن، جنس، کیت آزمایشگاه و نظر پزشک بستگی دارد و نباید مبنای خودتشخیصی باشد.' : 'Educational Reference Range: True normal ranges depend on age, sex, lab assay, and clinical context — never use for self-diagnosis.'}
          </div>
          {tab === 'decoder' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-1.5">
                {BIOMARKER_SPECS.map((b, idx) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedIdx(idx)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                      idx === selectedIdx
                        ? 'border-sky-400 bg-sky-500/25 text-white'
                        : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {isFa ? b.nameFa.split('(')[0].trim() : b.nameEn.split('(')[0].trim()}
                  </button>
                ))}
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-900/75 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-white">
                      {isFa ? spec.nameFa : spec.nameEn}
                    </h3>
                    <p className="mt-1 text-xs text-slate-300">
                      {isFa ? spec.roleFa : spec.roleEn}
                    </p>
                  </div>
                  <div className="text-end">
                    <span className="text-xl font-black" style={{ color: zoneColor }}>
                      {currentVal} {spec.unit}
                    </span>
                    <div className="text-[10px] text-slate-400">
                      {isFa ? 'بازه مرجع آموزشی:' : 'Reference:'} {spec.optLow}–{spec.optHigh} {spec.unit}
                    </div>
                  </div>
                </div>

                {/* Reference Range Bar */}
                <div className="mt-4">
                  <div className="relative h-4 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      style={{ left: `${optStartPct}%`, width: `${optWidthPct}%` }}
                      className="absolute top-0 h-full bg-emerald-500/35"
                    />
                    <div
                      style={{ left: `calc(${markerPct}% - 4px)`, backgroundColor: zoneColor }}
                      className="absolute top-0 h-full w-2 rounded-full shadow"
                    />
                  </div>
                  <input
                    type="range"
                    min={spec.min}
                    max={spec.max}
                    step={spec.step}
                    value={currentVal}
                    onChange={(e) =>
                      setValues((prev) => ({ ...prev, [spec.id]: Number(e.target.value) }))
                    }
                    className="mt-2 w-full accent-sky-400"
                  />
                </div>

                <div className="mt-3 rounded-xl border border-white/10 bg-slate-950/75 p-3 text-xs text-slate-200">
                  {zone === 'optimal'
                    ? isFa
                      ? 'در محدوده مرجع استاندارد آموزشی قرار دارد.'
                      : 'Within standard educational reference range.'
                    : zone === 'low'
                      ? isFa
                        ? spec.lowHintFa
                        : spec.lowHintEn
                      : isFa
                        ? spec.highHintFa
                        : spec.highHintEn}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5 text-[11px] text-amber-200/90">
                    <AlertCircle className="h-4 w-4 shrink-0 text-amber-400" />
                    <span>
                      {isFa
                        ? 'جنبه آموزشی دارد و جایگزین تفسیر پزشک نیست.'
                        : 'Educational tool only; always confirm lab results with a physician.'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      v2ExpansionStore.flyToOrganTarget(spec.organTarget, {
                        cutawayAxis: 'coronal',
                        xrayFocus: true,
                        pulseType: zone === 'optimal' ? 'heal' : 'oxygen',
                      })
                    }
                    className="flex items-center gap-1.5 rounded-xl bg-sky-500 px-4 py-2 text-xs font-extrabold text-slate-950 hover:brightness-110"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    <span>{isFa ? 'مشاهده اندام مرتبط در سه‌بعدی' : 'Inspect Related 3D Organ'}</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-2xl space-y-4">
              <div className="rounded-2xl border border-sky-400/25 bg-slate-900/80 p-5">
                <div className="text-[11px] font-bold text-sky-300">
                  {isFa
                    ? `سؤال ${quizIdx + 1} از ${LAB_LITERACY_QUIZ.length}`
                    : `Question ${quizIdx + 1} of ${LAB_LITERACY_QUIZ.length}`}
                </div>
                <p className="mt-2 text-sm font-extrabold text-white">
                  {isFa ? quiz.questionFa : quiz.questionEn}
                </p>
                <div className="mt-4 space-y-2">
                  {quiz.options.map((opt) => {
                    const isPicked = pickedOpt === opt.id;
                    const isRight = opt.id === quiz.correctId;
                    let cls = 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10';
                    if (pickedOpt !== null) {
                      if (isRight) cls = 'border-emerald-400 bg-emerald-500/20 text-emerald-100';
                      else if (isPicked) cls = 'border-rose-400 bg-rose-500/20 text-rose-100';
                    }
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          if (pickedOpt !== null) return;
                          bioAudioEngine.unlock();
                          setPickedOpt(opt.id);
                          if (isRight) {
                            v2ExpansionStore.recordLabQuizSolved(quiz.id);
                            v2ExpansionStore.triggerVisualPulse('heal', 1100);
                            if (soundEnabled) bioAudioEngine.playUiTone(640, 'sine', 0.09, 0.05);
                          }
                        }}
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
                  <div className="mt-4 rounded-xl border border-cyan-400/30 bg-cyan-950/35 p-3 text-xs text-cyan-100">
                    <p>{isFa ? quiz.noteFa : quiz.noteEn}</p>
                    <button
                      type="button"
                      onClick={() => {
                        setPickedOpt(null);
                        setQuizIdx((prev) => (prev + 1) % LAB_LITERACY_QUIZ.length);
                      }}
                      className="mt-3 rounded-xl bg-sky-500 px-4 py-1.5 text-xs font-extrabold text-slate-950"
                    >
                      {isFa ? 'سؤال بعدی ←' : 'Next Question →'}
                    </button>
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
