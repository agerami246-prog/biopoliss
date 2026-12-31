import { Check } from 'lucide-react';
import { type AnatomySex, useGameStore } from '../core/gameStore';
import { SEX_PROFILE_LIST } from '../data/sexProfiles';
import { LANGUAGE_META, t } from '../i18n/translations';

function AnatomyGlyph({
  sex,
  active,
}: {
  sex: AnatomySex;
  active: boolean;
}) {
  const strokeClass = active
    ? sex === 'male'
      ? 'stroke-cyan-300'
      : 'stroke-rose-300'
    : 'stroke-slate-400 group-hover:stroke-slate-200';

  if (sex === 'male') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className={`h-5 w-5 shrink-0 transition-colors duration-150 ${strokeClass}`}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="10" cy="14" r="5" />
        <path d="M13.6 10.4L19 5" />
        <path d="M14.5 5H19V9.5" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`h-5 w-5 shrink-0 transition-colors duration-150 ${strokeClass}`}
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="9" r="5" />
      <path d="M12 14V21" />
      <path d="M9 18H15" />
    </svg>
  );
}

export default function SexSelector() {
  const sex = useGameStore((state) => state.sex);
  const setSex = useGameStore((state) => state.setSex);
  const language = useGameStore((state) => state.language);
  const dir = LANGUAGE_META[language].dir;

  return (
    <section
      dir={dir}
      aria-label={t(language, 'sex.sectionAria')}
      className="w-full text-start"
    >
      <div className="mb-2.5 flex items-center justify-between text-xs text-slate-400">
        <span className="font-medium text-slate-300">
          {t(language, 'sex.selectBase')}
        </span>
        <span>{t(language, 'sex.activeProfile')}</span>
      </div>

      <div
        role="radiogroup"
        aria-label={t(language, 'sex.radioGroupAria')}
        className="grid grid-cols-2 gap-3"
      >
        {SEX_PROFILE_LIST.map((profile) => {
          const isActive = sex === profile.id;
          const isMale = profile.id === 'male';

          const cardClasses = isActive
            ? isMale
              ? 'border-cyan-400/85 bg-cyan-500/12 shadow-[0_0_24px_rgba(6,182,212,0.22)] ring-1 ring-inset ring-cyan-400/35'
              : 'border-rose-400/85 bg-gradient-to-br from-rose-500/14 via-fuchsia-500/8 to-violet-500/14 shadow-[0_0_24px_rgba(244,63,94,0.22)] ring-1 ring-inset ring-rose-400/35'
            : 'border-[#1b2a47] bg-[#0b1324]/90 hover:border-slate-600 hover:bg-[#101b31]';

          const accentTextClass = isMale ? 'text-cyan-300' : 'text-rose-300';
          const focusRingClass = isMale
            ? 'focus-visible:outline-cyan-400'
            : 'focus-visible:outline-rose-400';

          const labelText = isMale
            ? t(language, 'sex.male', profile.label)
            : t(language, 'sex.female', profile.label);
          const skeletalText = isMale
            ? t(language, 'sex.male.skeletal', profile.skeletalNote)
            : t(language, 'sex.female.skeletal', profile.skeletalNote);
          const hormoneText = isMale
            ? t(language, 'sex.male.hormone', profile.hormoneProfile)
            : t(language, 'sex.female.hormone', profile.hormoneProfile);
          const muscleText = isMale
            ? t(language, 'sex.male.muscle', profile.muscleMassNote)
            : t(language, 'sex.female.muscle', profile.muscleMassNote);

          return (
            <button
              key={profile.id}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => setSex(profile.id)}
              className={`group flex min-h-[138px] flex-col justify-between rounded-xl border p-4 text-start transition-all duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 ${focusRingClass} ${cardClasses}`}
            >
              {/* Card Header */}
              <div className="flex w-full items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <AnatomyGlyph sex={profile.id} active={isActive} />
                  <span
                    className={`text-sm font-bold tracking-tight sm:text-base ${
                      isActive ? 'text-slate-50' : 'text-slate-200'
                    }`}
                  >
                    {labelText}
                  </span>
                </div>

                {isActive ? (
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[11px] font-semibold ${accentTextClass}`}
                  >
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t(language, 'sex.active')}</span>
                  </span>
                ) : (
                  <span className="shrink-0 whitespace-nowrap text-[11px] text-slate-500 transition-colors group-hover:text-slate-300">
                    {t(language, 'sex.select')}
                  </span>
                )}
              </div>

              {/* Compact Tabular Baseline Readout */}
              <div
                dir="ltr"
                className="mt-2.5 flex items-center justify-end gap-2 font-mono text-[11px] tabular-nums text-slate-300"
              >
                <span className={isActive ? accentTextClass : 'text-slate-300'}>
                  {profile.baselineBpm} BPM
                </span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span>{profile.bloodVolumeLiters.toFixed(1)} L</span>
              </div>

              {/* Short Skeletal & Hormonal Baseline Summary */}
              <div className="mt-3 space-y-1.5 border-t border-[#1b2a47]/80 pt-2.5 text-xs leading-snug">
                <p className="text-slate-300">
                  <span className="text-slate-400">
                    {t(language, 'sex.skeletonLabel')}
                  </span>
                  {skeletalText}
                </p>
                <p className={isActive ? accentTextClass : 'text-slate-400'}>
                  <span className="text-slate-400">
                    {t(language, 'sex.hormoneLabel')}
                  </span>
                  {hormoneText}
                </p>
                <p className="text-[11px] text-slate-400">{muscleText}</p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
