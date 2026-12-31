import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Ban,
  Bug,
  Check,
  Dumbbell,
  Flame,
  Pill,
  RotateCcw,
  ShieldCheck,
  Skull,
  Stethoscope,
  Target,
  Utensils,
  X,
} from 'lucide-react';
import {
  type BiologicalSystemId,
  gameStore,
  useGameStore,
} from '../core/gameStore';
import { physiologyEngine, usePhysiology } from '../core/physiology';
import { getAnatomyById } from '../data/anatomyDB';
import {
  INTERVENTIONS_LIST,
  type InterventionCategory,
  type InterventionItem,
  getInterventionsByCategory,
  getRecommendedInterventions,
} from '../data/interventionsDB';
import { LANGUAGE_META, t } from '../i18n/translations';
import {
  isHeartMesoAnatomyId,
  resolveActiveMicroId,
} from '../scene/BioScene';

type ActiveTabId = 'recommended' | InterventionCategory;

interface TabMeta {
  id: ActiveTabId;
  labelKey: string;
}

const CATEGORY_TABS: readonly TabMeta[] = [
  { id: 'recommended', labelKey: 'recommendedTab' },
  { id: 'nutrition', labelKey: 'catNutrition' },
  { id: 'medication', labelKey: 'catMedication' },
  { id: 'exercise', labelKey: 'catExercise' },
  { id: 'pathogen', labelKey: 'catPathogen' },
  { id: 'toxin', labelKey: 'catToxin' },
  { id: 'obstruction', labelKey: 'catObstruction' },
  { id: 'trauma', labelKey: 'catTrauma' },
] as const;

function renderTabIcon(tabId: ActiveTabId) {
  const cls = 'h-3.5 w-3.5 shrink-0';
  switch (tabId) {
    case 'recommended':
      return <Target className={cls} aria-hidden="true" />;
    case 'nutrition':
      return <Utensils className={cls} aria-hidden="true" />;
    case 'medication':
      return <Pill className={cls} aria-hidden="true" />;
    case 'exercise':
      return <Dumbbell className={cls} aria-hidden="true" />;
    case 'pathogen':
      return <Bug className={cls} aria-hidden="true" />;
    case 'toxin':
      return <Skull className={cls} aria-hidden="true" />;
    case 'obstruction':
      return <Ban className={cls} aria-hidden="true" />;
    case 'trauma':
      return <Flame className={cls} aria-hidden="true" />;
  }
}

function getTabActiveClass(tabId: ActiveTabId): string {
  switch (tabId) {
    case 'recommended':
      return 'border-cyan-400/70 bg-cyan-500/20 text-cyan-100';
    case 'nutrition':
    case 'medication':
    case 'exercise':
      return 'border-emerald-400/65 bg-emerald-500/20 text-emerald-100';
    case 'pathogen':
    case 'toxin':
    case 'obstruction':
    case 'trauma':
      return 'border-rose-400/65 bg-rose-500/20 text-rose-100';
  }
}

interface FeedbackState {
  id: string;
  text: string;
  polarity: 'heal' | 'harm';
}

const SHORT_EFFECT_MAP: Record<string, { fa: string; en: string }> = {
  hydrate: { fa: '↑ آب بدن و فیلتر کلیه', en: '↑ Hydration & GFR' },
  healthy_meal: { fa: '↑ حرکات گوارش و صفرا', en: '↑ Digestion & bile' },
  high_sugar_meal: { fa: '↑ قند خون و استرس', en: '↑ Glucose & stress' },
  calcium_bone_boost: { fa: '↑ تراکم و ترمیم استخوان', en: '↑ Bone density & repair' },
  insulin_dose: { fa: '↓ قند خون و ↑ انرژی', en: '↓ Glucose & ↑ ATP' },
  bronchodilator_o2: { fa: '↑ اکسیژن و بازشدن برونش', en: '↑ SpO₂ & airways' },
  stone_relief_hydrate: { fa: 'دفع سنگ و رقیق‌سازی خون', en: 'Clear stone & viscosity' },
  clear_infection_antibiotic: { fa: 'ضدعفونت و کاهش تب', en: 'Clear Infection' },
  coagulate_fibrin: { fa: 'انعقاد و بستن پارگی رگ', en: 'Fibrin vessel seal' },
  stent_clear_plaque: { fa: 'بازگشایی رگ و رفع لخته', en: 'Clear plaque & clots' },
  balance_hormones: { fa: 'تعادل آدرنالین و تیروئید', en: 'Balance hormones' },
  calm_sedative: { fa: 'آرام‌سازی و خون‌رسانی مغز', en: 'Calm nerves & perfusion' },
  cpr_defib: { fa: 'احیای قلب و ریتم سینوسی', en: 'Restore sinus rhythm' },
  skin_repair: { fa: 'بازسازی پوست و ترمیم زخم', en: 'Skin wound repair' },
  active_exercise: { fa: '↑ ضربان، تنفس و ATP', en: '↑ BPM, RR & ATP' },
  rest_recovery: { fa: '↓ ضربان و پاکسازی لاکتیک', en: '↓ BPM & clear lactate' },
  peak_health_conditioning: { fa: '↑ ریه، ایمنی و آمادگی', en: '↑ Lung cap & immunity' },
  muscle_fatigue: { fa: '↓ ATP و تجمع لاکتیک', en: '↓ ATP & lactic acid' },
  inject_bacteria: { fa: 'عفونت باکتری و ↑ تب', en: 'Bacteria & ↑ fever' },
  inject_virus: { fa: 'تکثیر ویروس و تب بالا', en: 'Virus & high fever' },
  systemic_infection: { fa: 'عفونت گسترده و التهاب', en: 'Systemic immune crisis' },
  liver_toxin: { fa: 'سم‌زدایی کبد و استرس', en: 'Liver Detox' },
  smoke_exposure: { fa: 'رسوب دوده و ↓ اکسیژن', en: 'Smoke tar & ↓ SpO₂' },
  severe_dehydration: { fa: '↓ آب بدن و ↑ غلظت خون', en: '↓ Hydration & ↑ viscosity' },
  atherosclerosis_plaque: { fa: 'تنگی رگ و ↑ فشار خون', en: 'Narrow vessel & ↑ BP' },
  blood_clot: { fa: 'انسداد رگ و ↑ فشار', en: 'Vessel clot & ↑ BP' },
  asthma_bronchoconstriction: { fa: 'تنگی برونش و ↓ اکسیژن', en: 'Airway spasm & ↓ SpO₂' },
  kidney_stone: { fa: 'انسداد ادراری و ↓ کلیه', en: 'Urinary block & ↓ GFR' },
  skin_burn: { fa: 'سوختگی پوست و ↑ دما', en: 'Skin burn & ↑ temp' },
  bone_fracture: { fa: 'شکستگی و استرس ضربان', en: 'Fracture & ↑ BPM' },
  vessel_wall_tear: { fa: 'خونریزی و ↑ ضربان', en: 'Bleeding & ↑ BPM' },
  cardiac_arrest: { fa: 'ایست قلب و خط صاف ECG', en: 'Flatline ECG & arrest' },
  cerebral_ischemia: { fa: '↓ خون‌رسانی مغز و سیناپس', en: '↓ Brain blood & signals' },
  adrenaline_surge: { fa: '↑ ضربان و فشار', en: '↑ BPM & BP' },
  sex_hormone_imbalance: { fa: '↓ هورمون جنسی و استخوان', en: '↓ Sex hormones & bone' },
};

export function InterventionBar() {
  const language = useGameStore((state) => state.language);
  const sex = useGameStore((state) => state.sex);
  const zoomScale = useGameStore((state) => state.zoomScale);
  const activeLayers = useGameStore((state) => state.activeLayers);
  const selectedAnatomyId = useGameStore((state) => state.selectedAnatomyId);
  const woundSeverity = usePhysiology((state) => state.woundSeverity);

  const isOpen = useGameStore((state) => state.isInterventionBarOpen);
  const setIsOpen = useGameStore((state) => state.setInterventionBarOpen);
  const [activeTab, setActiveTab] = useState<ActiveTabId>('recommended');
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const feedbackTimerRef = useRef<number>(0);

  const dir = LANGUAGE_META[language].dir;

  // Derive active context system based on current zoom scale, micro scene, or selected anatomy
  const activeSystemId: BiologicalSystemId | null = useMemo(() => {
    if (zoomScale === 'meso' && isHeartMesoAnatomyId(selectedAnatomyId)) {
      return 'circulatory';
    }
    if (zoomScale === 'micro') {
      const microId = resolveActiveMicroId(
        selectedAnatomyId,
        woundSeverity,
        activeLayers,
      );
      switch (microId) {
        case 'micro-skeletal':
          return 'skeletal';
        case 'micro-integumentary':
          return 'integumentary';
        case 'micro-respiratory':
          return 'respiratory';
        case 'micro-nervous':
          return 'nervous';
        case 'micro-urinary':
          return 'urinary';
        case 'micro-digestive':
          return 'digestive';
        case 'micro-immune':
          return 'immune';
        case 'micro-circulatory':
        default:
          return 'circulatory';
      }
    }
    if (selectedAnatomyId) {
      const entry = getAnatomyById(selectedAnatomyId);
      if (entry?.systemId) {
        return entry.systemId;
      }
    }
    return null;
  }, [zoomScale, selectedAnatomyId, woundSeverity, activeLayers]);

  const visibleItems: InterventionItem[] = useMemo(() => {
    if (activeTab === 'recommended') {
      return getRecommendedInterventions(activeSystemId);
    }
    return getInterventionsByCategory(activeTab);
  }, [activeTab, activeSystemId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, setIsOpen]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const showTransientFeedback = (next: FeedbackState) => {
    if (feedbackTimerRef.current) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    setFeedback(next);
    feedbackTimerRef.current = window.setTimeout(() => {
      feedbackTimerRef.current = 0;
      setFeedback(null);
    }, 1500);
  };

  const handleExecuteIntervention = (item: InterventionItem) => {
    // 1. Trigger exact physiology engine method
    item.execute(physiologyEngine);

    // 2. Ensure primary target system layer is visible in gameStore
    const store = gameStore.getState();
    const primarySystemId = item.systemIds[0];
    if (primarySystemId) {
      const layer = store.activeLayers[primarySystemId];
      if (!layer.visible) {
        store.toggleLayer(primarySystemId);
      }
      if (layer.opacity < 0.15) {
        store.setLayerOpacity(
          primarySystemId,
          primarySystemId === 'integumentary' ? 0.35 : 1.0,
        );
      }
    }

    // 3. Optionally select primary anatomy ID for immediate context inspection
    if (item.focusAnatomyId) {
      store.setSelectedAnatomyId(item.focusAnatomyId);
    }

    // 4. Crisp non-blocking confirmation feedback
    const itemLabel = language === 'en' ? item.labelEn : item.labelFa;
    showTransientFeedback({
      id: item.id,
      text: `${itemLabel} · ${t(language, 'interventionsApplied')}`,
      polarity: item.polarity,
    });
  };

  const handleStabilizeBody = () => {
    // Reset physiology while strictly preserving current sex, language, and camera position
    physiologyEngine.reset(sex);
    showTransientFeedback({
      id: '__stabilize__',
      text: t(language, 'interventionsStabilized'),
      polarity: 'heal',
    });
  };

  const contextSystemLabel = activeSystemId
    ? t(language, `system.${activeSystemId}`)
    : t(language, 'interventionsWholeBody');

  if (!isOpen) {
    return null;
  }

  return (
    <div
      dir={dir}
      className="pointer-events-none fixed inset-x-0 bottom-[calc(70px+env(safe-area-inset-bottom,0px))] z-40 flex justify-center px-2.5"
    >
      <section
        id="biopolis-intervention-drawer"
        aria-label={t(language, 'interventionsTitle')}
        className="pointer-events-auto mx-auto flex max-h-[44dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border-x border-t border-white/12 bg-slate-950/92 pt-2 text-start text-slate-100 shadow-2xl backdrop-blur-2xl"
      >
        {/* Centered Top Drag-Handle Bar */}
        <div
          aria-hidden="true"
          onClick={() => setIsOpen(false)}
          className="mx-auto mb-2 h-1 w-10 shrink-0 cursor-pointer rounded-full bg-white/20"
        />

        {/* Compact Drawer Header */}
        <header className="flex shrink-0 items-center justify-between gap-2 border-b border-white/[0.07] px-3.5 pb-2.5 sm:px-4">
          <div className="flex min-w-0 items-center gap-2">
            <Stethoscope
              className="h-4 w-4 shrink-0 text-cyan-300"
              aria-hidden="true"
            />
            <h2 className="shrink-0 text-xs font-bold text-slate-50 sm:text-sm">
              {t(language, 'interventionsTitle')}
            </h2>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="truncate text-[11px] font-medium text-cyan-300/90">
              {contextSystemLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label={t(language, 'interventionsCloseAria')}
            className="flex min-h-[34px] min-w-[34px] shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.04] text-slate-300 transition-all duration-150 hover:border-white/20 hover:bg-white/[0.08] hover:text-slate-100 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        {/* Concise 1-Line Helper Hint */}
        <p className="shrink-0 border-b border-white/[0.05] bg-white/[0.02] px-3.5 py-1.5 text-[11px] leading-snug text-slate-300/90 sm:px-4">
          {t(language, 'interventionsHelperHint')}
        </p>

        {/* Horizontal Scrollable Category Tabs */}
        <div className="shrink-0 border-b border-white/[0.07] px-3.5 py-2 sm:px-4">
          <div
            role="tablist"
            aria-label={t(language, 'interventionsTabsAria')}
            className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {CATEGORY_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 sm:text-xs ${
                    isActive
                      ? getTabActiveClass(tab.id)
                      : 'border-white/[0.07] bg-white/[0.04] text-slate-300 hover:border-white/20 hover:bg-white/[0.08] hover:text-slate-100'
                  }`}
                >
                  {renderTabIcon(tab.id)}
                  <span>{t(language, tab.labelKey)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact 2-Column Action Cards */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3.5 py-2.5 touch-pan-y sm:px-4">
          <div className="grid grid-cols-2 gap-2">
            {visibleItems.map((item) => {
              const isHeal = item.polarity === 'heal';
              const isJustApplied = feedback?.id === item.id;
              const label = language === 'en' ? item.labelEn : item.labelFa;
              const fullEffect = language === 'en' ? item.effectEn : item.effectFa;
              const shortCaption =
                SHORT_EFFECT_MAP[item.id]?.[language] ?? fullEffect;

              const cardToneClass = isJustApplied
                ? isHeal
                  ? 'border-cyan-300 bg-cyan-500/20 ring-1 ring-inset ring-cyan-300/60'
                  : 'border-amber-300 bg-amber-500/20 ring-1 ring-inset ring-amber-300/60'
                : 'border-white/[0.07] bg-white/[0.04] hover:border-white/20 hover:bg-white/[0.08]';

              return (
                <button
                  key={item.id}
                  type="button"
                  title={fullEffect}
                  onClick={() => handleExecuteIntervention(item)}
                  className={`group flex min-h-[54px] flex-col justify-between gap-1 rounded-xl border px-2.5 py-2 text-start transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${cardToneClass}`}
                >
                  <div className="flex w-full items-center justify-between gap-1.5">
                    <span
                      className={`truncate text-[11px] font-bold sm:text-xs ${
                        isHeal
                          ? 'text-emerald-100 group-hover:text-cyan-100'
                          : 'text-rose-100 group-hover:text-amber-100'
                      }`}
                    >
                      {label}
                    </span>
                    {isJustApplied ? (
                      <Check
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isHeal ? 'text-cyan-300' : 'text-amber-300'
                        }`}
                        aria-hidden="true"
                      />
                    ) : isHeal ? (
                      <ShieldCheck
                        className="h-3.5 w-3.5 shrink-0 text-emerald-400/85"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertTriangle
                        className="h-3.5 w-3.5 shrink-0 text-amber-400/85"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <p className="w-full truncate text-[10px] leading-snug text-slate-300/90 sm:text-[11px]">
                    {shortCaption}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer: Confirmation Line + Quick Stabilize Body Action */}
        <footer className="flex shrink-0 items-center justify-between gap-2 border-t border-white/[0.07] px-3.5 py-2 sm:px-4">
          <div
            role="status"
            aria-live="polite"
            className="min-w-0 flex-1 truncate text-[11px] font-medium"
          >
            {feedback ? (
              <span
                className={`inline-flex items-center gap-1.5 ${
                  feedback.polarity === 'heal'
                    ? 'text-emerald-300'
                    : 'text-amber-300'
                }`}
              >
                <Check className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{feedback.text}</span>
              </span>
            ) : (
              <span className="text-slate-400">
                <span dir="ltr" className="font-mono font-semibold tabular-nums text-slate-300">
                  {visibleItems.length}/{INTERVENTIONS_LIST.length}
                </span>{' '}
                {t(language, 'interventionsTitle')}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleStabilizeBody}
            className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-[11px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 sm:text-xs ${
              feedback?.id === '__stabilize__'
                ? 'border-emerald-300 bg-emerald-500/25 text-emerald-100'
                : 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200 hover:border-emerald-300 hover:bg-emerald-500/25 hover:text-white'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{t(language, 'stabilizeAllBtn')}</span>
          </button>
        </footer>
      </section>
    </div>
  );
}

export default InterventionBar;
