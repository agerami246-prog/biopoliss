import { useMemo, useState } from 'react';
import { Activity, FlaskConical, RotateCcw, Sparkles, X } from 'lucide-react';
import { useGameStore } from '../../core/gameStore';
import {
  type SandboxInputs,
  createDefaultSandboxInputs,
  simulateSandboxVitals,
} from '../../gameplay/openBioSandbox';
import { v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

const SLIDER_SPECS: readonly {
  key: keyof SandboxInputs;
  labelFa: string;
  labelEn: string;
  accent: string;
}[] = [
  { key: 'pathogenLoad', labelFa: 'بار پاتوژن (باکتری/ویروس)', labelEn: 'Pathogen Load', accent: 'accent-rose-400' },
  { key: 'exerciseIntensity', labelFa: 'شدت ورزش', labelEn: 'Exercise Intensity', accent: 'accent-amber-400' },
  { key: 'stressLevel', labelFa: 'استرس و آدرنالین', labelEn: 'Stress / Adrenaline', accent: 'accent-orange-400' },
  { key: 'oxygenSupport', labelFa: 'اکسیژن کمکی (O₂)', labelEn: 'Oxygen Support (O₂)', accent: 'accent-cyan-400' },
  { key: 'antibioticDose', labelFa: 'آنتی‌بیوتیک هدفمند', labelEn: 'Targeted Antibiotic', accent: 'accent-emerald-400' },
  { key: 'ivFluids', labelFa: 'سرم و مایعات وریدی', labelEn: 'IV Fluids', accent: 'accent-sky-400' },
  { key: 'epinephrineDose', labelFa: 'دوز اپی‌نفرین', labelEn: 'Epinephrine Dose', accent: 'accent-violet-400' },
];

export default function OpenBioSandboxModal() {
  const language = useGameStore((s) => s.language);
  const [inputs, setInputs] = useState<SandboxInputs>(() => createDefaultSandboxInputs());

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;
  const vitals = useMemo(() => simulateSandboxVitals(inputs), [inputs]);

  const statusColor =
    vitals.status === 'critical'
      ? 'border-rose-400/60 bg-rose-950/45 text-rose-200'
      : vitals.status === 'strained'
        ? 'border-amber-400/50 bg-amber-950/35 text-amber-200'
        : 'border-emerald-400/50 bg-emerald-950/35 text-emerald-200';

  const handleApplyPulse = () => {
    v2ExpansionStore.triggerVisualPulse(
      vitals.status === 'critical' ? 'shock' : vitals.status === 'optimal' ? 'heal' : 'oxygen',
      1500,
    );
    v2ExpansionStore.closeV2Modal();
  };

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/78 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v2SandboxTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-emerald-400/35 bg-[#071422]/96 shadow-[0_24px_64px_rgba(2,6,23,0.85)]">
        <div className="flex items-center justify-between border-b border-emerald-400/20 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <FlaskConical className="h-5 w-5 text-emerald-300" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold text-slate-50 sm:text-lg">
                {t(language, 'v2SandboxTitle')}
              </h2>
              <p className="text-xs text-emerald-200/75">
                {isFa
                  ? 'ترکیب آزاد پاتوژن، ورزش و دارو — مشاهده واکنش زنجیره‌ای زنده'
                  : 'Freely mix pathogens, exercise & drugs — watch live domino responses'}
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

        <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-5 md:grid-cols-2">
          <div className="space-y-3">
            {SLIDER_SPECS.map((spec) => (
              <div
                key={spec.key}
                className="rounded-2xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">
                    {isFa ? spec.labelFa : spec.labelEn}
                  </span>
                  <span className="font-mono text-cyan-300">{inputs[spec.key]}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={inputs[spec.key]}
                  onChange={(e) =>
                    setInputs((prev) => ({
                      ...prev,
                      [spec.key]: Number(e.target.value),
                    }))
                  }
                  className={`mt-1.5 h-1.5 w-full cursor-pointer ${spec.accent}`}
                />
              </div>
            ))}
          </div>

          <div className="flex flex-col justify-between gap-4">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="text-[11px] text-slate-400">HR (bpm)</div>
                <div className="mt-1 text-2xl font-extrabold text-rose-300">{vitals.hr}</div>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="text-[11px] text-slate-400">SpO₂ (%)</div>
                <div className="mt-1 text-2xl font-extrabold text-cyan-300">{vitals.spo2}%</div>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="text-[11px] text-slate-400">BP (mmHg)</div>
                <div className="mt-1 text-xl font-extrabold text-amber-200">
                  {vitals.sbp}/{vitals.dbp}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-3">
                <div className="text-[11px] text-slate-400">
                  {isFa ? 'دما / ایمنی' : 'Temp / Immune'}
                </div>
                <div className="mt-1 text-lg font-extrabold text-emerald-300">
                  {vitals.tempC}°C • {vitals.immuneActivity}%
                </div>
              </div>
            </div>

            <div className={`rounded-2xl border p-3.5 text-xs leading-relaxed ${statusColor}`}>
              <div className="mb-1 flex items-center gap-1.5 font-bold">
                <Activity className="h-4 w-4" />
                <span>{isFa ? 'واکنش دومینویی زنده' : 'Live Domino Reaction'}</span>
              </div>
              {isFa ? vitals.dominoSummaryFa : vitals.dominoSummaryEn}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleApplyPulse}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-2xl border border-emerald-400/60 bg-emerald-500/25 px-4 py-2.5 text-xs font-bold text-emerald-50 hover:bg-emerald-500/35"
              >
                <Sparkles className="h-4 w-4" />
                <span>{isFa ? 'نمایش موج اثر روی بدن ۳D' : 'Show Effect on 3D Body'}</span>
              </button>
              <button
                type="button"
                onClick={() => setInputs(createDefaultSandboxInputs())}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-slate-700 bg-slate-900/80 px-3.5 py-2.5 text-xs font-semibold text-slate-300 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{isFa ? 'ریست نرمال' : 'Reset'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
