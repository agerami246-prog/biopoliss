import { Activity, Eye, HeartOff, Scissors, Zap } from 'lucide-react';
import { useGameStore } from '../core/gameStore';
import {
  physiologyEngine,
  usePhysiology,
  type CardiacStage,
  type RhythmTestMode,
} from '../core/physiology';
import { getAnatomyById } from '../data/anatomyDB';
import { LANGUAGE_META, t } from '../i18n/translations';

const CARDIAC_STAGE_KEYS: Record<CardiacStage, string> = {
  atrial_systole: 'controls.heart.stage.atrial_systole',
  ventricular_systole: 'controls.heart.stage.ventricular_systole',
  diastole: 'controls.heart.stage.diastole',
};

const RHYTHM_MODES: ReadonlyArray<{
  id: RhythmTestMode;
  labelKey: string;
  titleKey: string;
}> = [
  {
    id: 'slow',
    labelKey: 'controls.heart.rhythm.slow',
    titleKey: 'controls.heart.rhythm.slowTitle',
  },
  {
    id: 'normal',
    labelKey: 'controls.heart.rhythm.normal',
    titleKey: 'controls.heart.rhythm.normalTitle',
  },
  {
    id: 'fast',
    labelKey: 'controls.heart.rhythm.fast',
    titleKey: 'controls.heart.rhythm.fastTitle',
  },
];

export function HeartMesoControls() {
  const language = useGameStore((state) => state.language);
  const zoomScale = useGameStore((state) => state.zoomScale);
  const circulatoryVisible = useGameStore(
    (state) => state.activeLayers.circulatory.visible,
  );
  const selectedAnatomyId = useGameStore((state) => state.selectedAnatomyId);
  const heartCutaway = useGameStore((state) => state.heartCutaway);
  const toggleHeartCutaway = useGameStore((state) => state.toggleHeartCutaway);

  const cardiacStage = usePhysiology((state) => state.cardiacStage);
  const heartSoundCue = usePhysiology((state) => state.heartSoundCue);
  const avValvesOpen = usePhysiology((state) => state.avValvesOpen);
  const semilunarValvesOpen = usePhysiology(
    (state) => state.semilunarValvesOpen,
  );
  const rhythmTestMode = usePhysiology((state) => state.rhythmTestMode);
  const ecgRhythm = usePhysiology((state) => state.ecgRhythm);

  if (zoomScale !== 'meso' || !circulatoryVisible) {
    return null;
  }

  const dir = LANGUAGE_META[language].dir;

  const hasExpandedInspector = Boolean(
    selectedAnatomyId && getAnatomyById(selectedAnatomyId),
  );

  const positionClass = hasExpandedInspector
    ? 'bottom-[338px] md:bottom-[292px]'
    : 'bottom-[124px] md:bottom-[64px]';

  const isAvOpen = avValvesOpen >= 0.5;
  const isSemilunarOpen = semilunarValvesOpen >= 0.5;
  const isArrhythmia = ecgRhythm === 'arrhythmia';
  const isArrest = ecgRhythm === 'arrest';

  const stageToneClass = isArrest
    ? 'border-red-500/60 text-red-100 ring-1 ring-inset ring-red-500/35'
    : heartSoundCue === 'lub' || cardiacStage === 'ventricular_systole'
      ? 'border-rose-400/55 text-rose-100 ring-1 ring-inset ring-rose-400/30'
      : heartSoundCue === 'dub' || cardiacStage === 'diastole'
        ? 'border-emerald-400/55 text-emerald-100 ring-1 ring-inset ring-emerald-400/30'
        : 'border-cyan-400/55 text-cyan-100 ring-1 ring-inset ring-cyan-400/30';

  const cutawayLabel = heartCutaway
    ? t(language, 'controls.heart.cutawayOpen')
    : t(language, 'controls.heart.cutawayClosed');

  const stageLabel = isArrest
    ? t(language, 'controls.heart.stage.arrest')
    : t(language, CARDIAC_STAGE_KEYS[cardiacStage]);

  return (
    <div
      dir={dir}
      className={`pointer-events-none fixed inset-x-0 z-30 flex justify-center px-3 transition-[bottom] duration-150 md:px-6 lg:ps-[364px] lg:pe-6 ${positionClass}`}
    >
      <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1.5 sm:gap-2">
        {/* 1. Compact Cutaway Toggle Button */}
        <button
          type="button"
          onClick={toggleHeartCutaway}
          aria-pressed={heartCutaway}
          aria-label={cutawayLabel}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl border px-3.5 py-1.5 text-xs font-bold shadow-[0_14px_38px_rgba(2,6,23,0.72)] transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 ${
            heartCutaway
              ? 'border-cyan-400/55 bg-[#0a1224]/92 text-cyan-100 ring-1 ring-inset ring-cyan-400/35 hover:border-cyan-300 hover:bg-[#0f1c36] focus-visible:outline-cyan-400'
              : 'border-rose-400/55 bg-[#0a1224]/92 text-rose-100 ring-1 ring-inset ring-rose-400/35 hover:border-rose-300 hover:bg-[#1a1026] focus-visible:outline-rose-400'
          }`}
        >
          {heartCutaway ? (
            <Scissors
              className="h-3.5 w-3.5 shrink-0 text-cyan-300"
              aria-hidden="true"
            />
          ) : (
            <Eye
              className="h-3.5 w-3.5 shrink-0 text-rose-300"
              aria-hidden="true"
            />
          )}
          <span>{cutawayLabel}</span>
        </button>

        {/* 2. Live Two-Stage Lub-Dub Cardiac Cycle & Valve Status Indicator */}
        <div
          role="status"
          aria-live="polite"
          aria-label={`${t(language, 'controls.heart.stageAria')}: ${stageLabel}`}
          className={`inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-2xl border bg-[#0a1224]/92 px-3 py-1.5 text-xs font-bold shadow-[0_14px_38px_rgba(2,6,23,0.72)] transition-colors duration-150 ${stageToneClass}`}
        >
          <Activity
            className={`h-3.5 w-3.5 shrink-0 ${
              isArrest
                ? 'text-red-400'
                : cardiacStage === 'ventricular_systole'
                  ? 'text-rose-300'
                  : cardiacStage === 'atrial_systole'
                    ? 'text-cyan-300'
                    : 'text-emerald-300'
            }`}
            aria-hidden="true"
          />
          <span>{stageLabel}</span>

          <span
            aria-hidden="true"
            className="h-3.5 w-px shrink-0 bg-slate-700/80"
          />

          {/* Compact AV & Semilunar Valve State Indicators */}
          <div className="flex items-center gap-2 text-[10.5px] font-semibold">
            <span
              className="inline-flex items-center gap-1"
              title={
                isAvOpen
                  ? t(language, 'controls.heart.valve.avOpenTitle')
                  : t(language, 'controls.heart.valve.avClosedTitle')
              }
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full transition-colors duration-100 ${
                  isAvOpen
                    ? 'bg-cyan-400 ring-2 ring-cyan-400/35'
                    : 'bg-slate-700 ring-1 ring-slate-500/50'
                }`}
              />
              <span className={isAvOpen ? 'text-cyan-200' : 'text-slate-400'}>
                {t(language, 'controls.heart.valve.avLabel')}:
                {isAvOpen
                  ? t(language, 'controls.heart.valve.open')
                  : t(language, 'controls.heart.valve.closed')}
              </span>
            </span>

            <span
              className="inline-flex items-center gap-1"
              title={
                isSemilunarOpen
                  ? t(language, 'controls.heart.valve.semiOpenTitle')
                  : t(language, 'controls.heart.valve.semiClosedTitle')
              }
            >
              <span
                aria-hidden="true"
                className={`h-2 w-2 rounded-full transition-colors duration-100 ${
                  isSemilunarOpen
                    ? 'bg-emerald-400 ring-2 ring-emerald-400/35'
                    : 'bg-slate-700 ring-1 ring-slate-500/50'
                }`}
              />
              <span
                className={
                  isSemilunarOpen ? 'text-emerald-200' : 'text-slate-400'
                }
              >
                {t(language, 'controls.heart.valve.semilunarLabel')}:
                {isSemilunarOpen
                  ? t(language, 'controls.heart.valve.open')
                  : t(language, 'controls.heart.valve.closed')}
              </span>
            </span>
          </div>
        </div>

        {/* 3. Compact 3-Button Rhythm Selector (کند | طبیعی | تند / Slow | Normal | Fast) */}
        <div
          role="radiogroup"
          aria-label={t(language, 'controls.heart.rhythmGroupAria')}
          className="inline-flex min-h-[40px] items-center gap-1 rounded-2xl border border-cyan-400/35 bg-[#0a1224]/92 p-1 shadow-[0_14px_38px_rgba(2,6,23,0.72)]"
        >
          {RHYTHM_MODES.map((modeItem) => {
            const isActive =
              ecgRhythm === 'normal' && rhythmTestMode === modeItem.id;
            return (
              <button
                key={modeItem.id}
                type="button"
                role="radio"
                aria-checked={isActive}
                title={t(language, modeItem.titleKey)}
                onClick={() => physiologyEngine.setRhythmTestMode(modeItem.id)}
                className={`min-h-[32px] shrink-0 whitespace-nowrap rounded-xl px-2.5 py-1 text-xs font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                  isActive
                    ? 'bg-cyan-500/25 text-cyan-100 ring-1 ring-inset ring-cyan-400/60'
                    : 'text-slate-300 hover:bg-[#101b31] hover:text-white'
                }`}
              >
                {t(language, modeItem.labelKey)}
              </button>
            );
          })}
        </div>

        {/* 4. Phase 24: Ultra-Compact Arrhythmia & Cardiac Arrest / CPR Pills */}
        <button
          type="button"
          onClick={() => physiologyEngine.triggerArrhythmia()}
          aria-pressed={isArrhythmia}
          title={t(language, 'controls.heart.arrhythmiaTitle')}
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl border px-3 py-1.5 text-xs font-bold shadow-[0_14px_38px_rgba(2,6,23,0.72)] transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
            isArrhythmia
              ? 'border-amber-400/75 bg-amber-500/25 text-amber-100 ring-1 ring-inset ring-amber-400/50'
              : 'border-amber-400/45 bg-[#0a1224]/92 text-amber-200 hover:border-amber-300 hover:bg-amber-950/60'
          }`}
        >
          <Zap
            className="h-3.5 w-3.5 shrink-0 text-amber-300"
            aria-hidden="true"
          />
          <span>{t(language, 'controls.heart.arrhythmia')}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (isArrest) {
              physiologyEngine.restoreSinusRhythm();
            } else {
              physiologyEngine.triggerCardiacArrest();
            }
          }}
          aria-pressed={isArrest}
          title={
            isArrest
              ? t(language, 'controls.heart.cprTitle')
              : t(language, 'controls.heart.arrestTitle')
          }
          className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-2xl border px-3 py-1.5 text-xs font-bold shadow-[0_14px_38px_rgba(2,6,23,0.72)] transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 ${
            isArrest
              ? 'border-emerald-400/75 bg-emerald-500/25 text-emerald-100 ring-1 ring-inset ring-emerald-400/55 hover:border-emerald-300 hover:bg-emerald-500/35 focus-visible:outline-emerald-400'
              : 'border-red-500/55 bg-[#0a1224]/92 text-red-200 hover:border-red-400 hover:bg-red-950/65 focus-visible:outline-red-400'
          }`}
        >
          {isArrest ? (
            <>
              <Zap
                className="h-3.5 w-3.5 shrink-0 text-emerald-300"
                aria-hidden="true"
              />
              <span>{t(language, 'controls.heart.cpr')}</span>
            </>
          ) : (
            <>
              <HeartOff
                className="h-3.5 w-3.5 shrink-0 text-red-400"
                aria-hidden="true"
              />
              <span>{t(language, 'controls.heart.arrest')}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}

export default HeartMesoControls;
