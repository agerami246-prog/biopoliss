import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Microscope, Navigation, Search, X, ZoomIn } from 'lucide-react';
import {
  BIOLOGICAL_SYSTEMS_META,
  type SystemId,
  type ZoomScale,
  gameStore,
  useGameStore,
} from '../core/gameStore';
import {
  ANATOMY_DB,
  type AnatomyEntry,
  getLocalizedAnatomy,
} from '../data/anatomyDB';
import { LANGUAGE_META, t } from '../i18n/translations';
import { SCENE_MODULES } from '../scene/systemRegistry';

// Registered systems that have a dedicated Micro-scale module in SCENE_MODULES
const MICRO_REGISTERED_SYSTEMS = new Set<SystemId>(
  SCENE_MODULES.filter((mod) => mod.scale === 'micro').map((mod) => mod.systemId),
);

// All microMatchIds declared across SCENE_MODULES
const SCENE_MICRO_MATCH_IDS = new Set<string>(
  SCENE_MODULES.flatMap((mod) => (mod.scale === 'micro' && mod.microMatchIds ? mod.microMatchIds : [])),
);

// Heart cutaway structures routed directly to Meso (4-chamber Heart cutaway)
const MESO_HEART_CUTAWAY_IDS = new Set<string>([
  'right_atrium',
  'right_ventricle',
  'left_atrium',
  'left_ventricle',
  'heart_valves',
  'aortic_arch',
]);

// Microscopic cellular, histological, and vascular-lumen entries routed to Micro scale
const MICRO_STRUCTURAL_IDS = new Set<string>([
  // Integumentary micro
  'epidermis',
  'dermis',
  'sweat_gland',
  // Circulatory vessel micro
  'rbc',
  'platelet',
  'platelets',
  'fibrin_mesh',
  'plaque',
  'thrombus',
  'coronary_stent',
  // Respiratory alveoli micro
  'alveoli',
  'pulmonary_capillary',
  'gas_exchange',
  // Nervous neuron/synapse micro
  'neuron_axon',
  'action_potential',
  'synapse_neurotransmitters',
  // Digestive villi micro
  'intestinal_villi',
  'villus_capillary',
  'lacteal',
  // Urinary nephron micro
  'glomerulus',
  'loop_of_henle',
  'collecting_duct',
  // Immune cellular defense micro
  'wbc',
  'neutrophil',
  'macrophage',
  't_lymphocyte',
  'b_lymphocyte',
  'bacteria_pathogen',
  'virus_pathogen',
  'phagocytosis',
  'virus',
]);

const SYSTEM_ACCENT_MAP: Record<SystemId, string> = BIOLOGICAL_SYSTEMS_META.reduce(
  (acc, item) => {
    acc[item.id] = item.accentHex;
    return acc;
  },
  {} as Record<SystemId, string>,
);

const SCALE_TEXT_CLASS: Record<ZoomScale, string> = {
  macro: 'text-cyan-300',
  meso: 'text-rose-300',
  micro: 'text-emerald-300',
};

const SCALE_LABEL_KEY: Record<ZoomScale, string> = {
  macro: 'atlasScaleMacro',
  meso: 'atlasScaleMeso',
  micro: 'atlasScaleMicro',
};

function normalizeBilingualQuery(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ى/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/ۀ/g, 'ه')
    .replace(/ة/g, 'ه')
    .replace(/[\u064b-\u065f\u0670]/g, '')
    .replace(/\u200c/g, ' ')
    .replace(/\s+/g, ' ');
}

export function inferAnatomyTargetScale(entry: AnatomyEntry): ZoomScale {
  if (MESO_HEART_CUTAWAY_IDS.has(entry.id)) {
    return 'meso';
  }

  if (MICRO_REGISTERED_SYSTEMS.has(entry.systemId)) {
    if (
      MICRO_STRUCTURAL_IDS.has(entry.id) ||
      (entry.category === 'cell' && SCENE_MICRO_MATCH_IDS.has(entry.id)) ||
      entry.category === 'cell'
    ) {
      return 'micro';
    }
  }

  return 'macro';
}

type AtlasTab = 'all' | 'organs' | 'micro';

// Condition/therapy entries marked category:'organ' in anatomyDB that are not anatomical organs
const NON_ORGAN_CONDITION_IDS = new Set<string>([
  'fracture',
  'osteoporosis',
  'muscle_fatigue',
  'bronchodilator_o2',
  'sedative_neuroprotection',
  'renal_hydration_therapy',
  'phagocytosis',
  'coronary_stent',
]);

interface CuratedMicroSceneSpec {
  moduleId: string;
  anatomyId: string;
  femaleAnatomyId?: string;
  tabLabelFa: string;
  tabLabelEn: string;
}

const CURATED_12_MICRO_SCENES: readonly CuratedMicroSceneSpec[] = [
  {
    moduleId: 'micro-circulatory',
    anatomyId: 'rbc',
    tabLabelFa: 'رگ و جریان خون',
    tabLabelEn: 'Vessel',
  },
  {
    moduleId: 'micro-respiratory',
    anatomyId: 'alveoli',
    tabLabelFa: 'حبابچه ریوی',
    tabLabelEn: 'Alveoli',
  },
  {
    moduleId: 'micro-nervous',
    anatomyId: 'neuron_axon',
    tabLabelFa: 'نورون و سیناپس',
    tabLabelEn: 'Neuron',
  },
  {
    moduleId: 'micro-integumentary',
    anatomyId: 'epidermis',
    tabLabelFa: 'بافت پوست',
    tabLabelEn: 'Skin',
  },
  {
    moduleId: 'micro-digestive',
    anatomyId: 'intestinal_villi',
    tabLabelFa: 'پرزهای روده',
    tabLabelEn: 'Villi',
  },
  {
    moduleId: 'micro-urinary',
    anatomyId: 'glomerulus',
    tabLabelFa: 'نفرون کلیه',
    tabLabelEn: 'Nephron',
  },
  {
    moduleId: 'micro-skeletal',
    anatomyId: 'osteocyte',
    tabLabelFa: 'بافت استخوان',
    tabLabelEn: 'Bone',
  },
  {
    moduleId: 'micro-muscle',
    anatomyId: 'sarcomere',
    tabLabelFa: 'تارچه عضلانی',
    tabLabelEn: 'Muscle',
  },
  {
    moduleId: 'micro-lymph',
    anatomyId: 'lymph_follicle',
    tabLabelFa: 'گره لنفاوی و ایمنی',
    tabLabelEn: 'Lymph',
  },
  {
    moduleId: 'micro-liver',
    anatomyId: 'hepatic_lobule',
    tabLabelFa: 'لبول کبدی',
    tabLabelEn: 'Liver',
  },
  {
    moduleId: 'micro-endocrine',
    anatomyId: 'endocrine_receptor',
    tabLabelFa: 'سلول غدد درون‌ریز',
    tabLabelEn: 'Endocrine',
  },
  {
    moduleId: 'micro-reproductive',
    anatomyId: 'seminiferous_tubule',
    femaleAnatomyId: 'ovarian_follicle',
    tabLabelFa: 'بافت تولیدمثل',
    tabLabelEn: 'Reproductive',
  },
] as const;

interface IndexedAtlasItem {
  entry: AnatomyEntry;
  targetScale: ZoomScale;
  isZoomableOrgan: boolean;
  microTagFa?: string;
  microTagEn?: string;
  nameFaNorm: string;
  nameEnNorm: string;
  latinNorm: string;
  summaryFaNorm: string;
  summaryEnNorm: string;
  systemFaNorm: string;
  systemEnNorm: string;
  idNorm: string;
  microTagNorm: string;
}

function buildIndexedItem(
  entry: AnatomyEntry,
  overrideScale?: ZoomScale,
  microTagFa?: string,
  microTagEn?: string,
): IndexedAtlasItem {
  const targetScale = overrideScale ?? inferAnatomyTargetScale(entry);
  const isZoomableOrgan =
    entry.category === 'organ' &&
    targetScale !== 'micro' &&
    !NON_ORGAN_CONDITION_IDS.has(entry.id);

  return {
    entry,
    targetScale,
    isZoomableOrgan,
    microTagFa,
    microTagEn,
    nameFaNorm: normalizeBilingualQuery(entry.nameFa),
    nameEnNorm: normalizeBilingualQuery(entry.nameEn),
    latinNorm: normalizeBilingualQuery(entry.latinName ?? ''),
    summaryFaNorm: normalizeBilingualQuery(entry.shortSummary),
    summaryEnNorm: normalizeBilingualQuery(entry.summaryEn ?? ''),
    systemFaNorm: normalizeBilingualQuery(t('fa', `system.${entry.systemId}`)),
    systemEnNorm: normalizeBilingualQuery(t('en', `system.${entry.systemId}`)),
    idNorm: normalizeBilingualQuery(entry.id.replace(/_/g, ' ')),
    microTagNorm: normalizeBilingualQuery(
      `${microTagFa ?? ''} ${microTagEn ?? ''}`,
    ),
  };
}

const INDEXED_ATLAS_ENTRIES: readonly IndexedAtlasItem[] = Object.values(
  ANATOMY_DB,
).map((entry) => buildIndexedItem(entry));

const INDEXED_3D_ORGAN_ENTRIES: readonly IndexedAtlasItem[] =
  INDEXED_ATLAS_ENTRIES.filter((item) => item.isZoomableOrgan);

function scoreSearchMatch(item: IndexedAtlasItem, normQuery: string): number {
  if (!normQuery) return 1;
  if (
    item.nameFaNorm === normQuery ||
    item.nameEnNorm === normQuery ||
    item.latinNorm === normQuery
  ) {
    return 100;
  }
  if (
    item.nameFaNorm.startsWith(normQuery) ||
    item.nameEnNorm.startsWith(normQuery) ||
    item.latinNorm.startsWith(normQuery)
  ) {
    return 80;
  }
  if (
    item.nameFaNorm.includes(normQuery) ||
    item.nameEnNorm.includes(normQuery) ||
    item.latinNorm.includes(normQuery) ||
    item.idNorm.includes(normQuery) ||
    item.microTagNorm.includes(normQuery)
  ) {
    return 60;
  }
  if (
    item.systemFaNorm.includes(normQuery) ||
    item.systemEnNorm.includes(normQuery)
  ) {
    return 40;
  }
  if (
    item.summaryFaNorm.includes(normQuery) ||
    item.summaryEnNorm.includes(normQuery)
  ) {
    return 20;
  }
  return 0;
}

function filterAndScoreEntries(
  items: readonly IndexedAtlasItem[],
  normQuery: string,
): IndexedAtlasItem[] {
  if (!normQuery) {
    return [...items];
  }
  const scored: { item: IndexedAtlasItem; score: number }[] = [];
  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    const score = scoreSearchMatch(item, normQuery);
    if (score > 0) {
      scored.push({ item, score });
    }
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.map((entry) => entry.item);
}

export function AnatomyAtlasModal() {
  const isAtlasModalOpen = useGameStore((state) => state.isAtlasModalOpen);
  const language = useGameStore((state) => state.language);
  const sex = useGameStore((state) => state.sex);
  const selectedAnatomyId = useGameStore((state) => state.selectedAnatomyId);
  const setAtlasModalOpen = useGameStore((state) => state.setAtlasModalOpen);

  const [query, setQuery] = useState('');
  const [atlasTab, setAtlasTab] = useState<AtlasTab>('all');
  const [selectedSystem, setSelectedSystem] = useState<'all' | SystemId>('all');
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const dir = LANGUAGE_META[language].dir;

  // Close on Escape and gently focus search input on fine-pointer desktop devices
  useEffect(() => {
    if (!isAtlasModalOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setAtlasModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: fine)').matches
    ) {
      window.requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isAtlasModalOpen, setAtlasModalOpen]);

  const normalizedQuery = useMemo(
    () => normalizeBilingualQuery(query),
    [query],
  );

  // Curated 12 procedural Micro scenes resolved dynamically for current sex
  const curatedMicroItems = useMemo(() => {
    const items: IndexedAtlasItem[] = [];
    for (const spec of CURATED_12_MICRO_SCENES) {
      const targetId =
        sex === 'female' && spec.femaleAnatomyId
          ? spec.femaleAnatomyId
          : spec.anatomyId;
      const entry = ANATOMY_DB[targetId];
      if (entry) {
        items.push(
          buildIndexedItem(entry, 'micro', spec.tabLabelFa, spec.tabLabelEn),
        );
      }
    }
    return items;
  }, [sex]);

  // Compute query-matched lists per Atlas category tab so counts stay accurate
  const matchedAllEntries = useMemo(
    () => filterAndScoreEntries(INDEXED_ATLAS_ENTRIES, normalizedQuery),
    [normalizedQuery],
  );
  const matchedOrganEntries = useMemo(
    () => filterAndScoreEntries(INDEXED_3D_ORGAN_ENTRIES, normalizedQuery),
    [normalizedQuery],
  );
  const matchedMicroEntries = useMemo(
    () => filterAndScoreEntries(curatedMicroItems, normalizedQuery),
    [curatedMicroItems, normalizedQuery],
  );

  const queryMatchedEntries = useMemo(() => {
    if (atlasTab === 'organs') return matchedOrganEntries;
    if (atlasTab === 'micro') return matchedMicroEntries;
    return matchedAllEntries;
  }, [atlasTab, matchedAllEntries, matchedOrganEntries, matchedMicroEntries]);

  // Per-system live counts for the current query & active Atlas tab
  const systemCounts = useMemo(() => {
    const counts: Record<SystemId, number> = {
      integumentary: 0,
      skeletal: 0,
      muscular: 0,
      circulatory: 0,
      respiratory: 0,
      nervous: 0,
      digestive: 0,
      urinary: 0,
      immune: 0,
      endocrine: 0,
      reproductive: 0,
    };
    for (let i = 0; i < queryMatchedEntries.length; i += 1) {
      counts[queryMatchedEntries[i].entry.systemId] += 1;
    }
    return counts;
  }, [queryMatchedEntries]);

  // Final filtered list after applying active system tab
  const visibleEntries = useMemo(() => {
    if (selectedSystem === 'all') {
      return queryMatchedEntries;
    }
    return queryMatchedEntries.filter(
      (item) => item.entry.systemId === selectedSystem,
    );
  }, [queryMatchedEntries, selectedSystem]);

  const handleFlyTo = useCallback((item: IndexedAtlasItem) => {
    const { entry, targetScale } = item;
    const store = gameStore.getState();

    // 1. Close Atlas modal immediately
    store.setAtlasModalOpen(false);

    // 2. Switch game state to playing if currently in menu or paused
    if (store.screen === 'menu') {
      store.setMode('atlas');
      store.setScreen('playing');
    } else if (store.screen === 'paused') {
      store.setScreen('playing');
    }

    // 3. Auto-match anatomical sex if flying directly to a sex-specific reproductive organ
    if (
      (entry.sexSpecific === 'male' || entry.sexSpecific === 'female') &&
      store.sex !== entry.sexSpecific
    ) {
      store.setSex(entry.sexSpecific);
    }

    // 4. Ensure target system layer is visible and opacity >= 0.85
    const layer = store.activeLayers[entry.systemId];
    if (layer) {
      if (!layer.visible) {
        store.toggleLayer(entry.systemId);
      }
      if (layer.opacity < 0.85) {
        store.setLayerOpacity(
          entry.systemId,
          entry.systemId === 'integumentary' ? 0.9 : 1.0,
        );
      }
    }

    // 5. Select target anatomy so InspectorPanel displays full scientific details immediately
    store.setSelectedAnatomyId(entry.id);

    // 6. Dispatch direct 3D camera fly-to request
    store.requestCameraFocus(entry.id, entry.systemId, targetScale);
  }, []);

  if (!isAtlasModalOpen) {
    return null;
  }

  return (
    <div
      dir={dir}
      role="dialog"
      aria-modal="true"
      aria-labelledby="biopolis-atlas-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          setAtlasModalOpen(false);
        }
      }}
      className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-md sm:p-6"
    >
      <section className="flex max-h-[88dvh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-white/10 bg-slate-950/92 text-start text-slate-100 shadow-2xl backdrop-blur-2xl">
        {/* Clean Sticky Header */}
        <header className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-white/[0.07] bg-slate-950/85 px-4 py-3.5 backdrop-blur-xl sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/35 bg-cyan-500/15 text-cyan-300">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="biopolis-atlas-modal-title"
                  className="text-base font-extrabold tracking-tight text-slate-50 sm:text-lg"
                >
                  {t(language, 'atlasTitle')}
                </h2>
                <span
                  dir="ltr"
                  className="font-mono text-xs font-semibold tabular-nums text-cyan-300/90"
                >
                  {visibleEntries.length}/{queryMatchedEntries.length}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-200">
                  {t(language, 'atlasSummaryBadge')}
                </span>
              </div>
              <p className="mt-0.5 text-xs leading-relaxed text-slate-300 sm:text-[13px]">
                {t(language, 'atlasSubtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAtlasModalOpen(false)}
            aria-label={t(language, 'atlasCloseAria')}
            className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition-all duration-150 hover:border-white/20 hover:bg-white/[0.08] hover:text-white active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        {/* Bilingual Search Bar + 3-Tab Showcase Filter + 11-System Filter Controls */}
        <div className="space-y-2.5 border-b border-white/[0.07] bg-white/[0.02] px-4 py-3 sm:px-6">
          {/* Instant Bilingual Search Input */}
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute inset-s-3.5 h-4 w-4 text-cyan-400/80"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t(language, 'atlasSearchPlaceholder')}
              aria-label={t(language, 'atlasSearchPlaceholder')}
              className="min-h-[42px] w-full rounded-2xl border border-white/10 bg-white/[0.04] ps-10 pe-10 text-xs text-slate-100 placeholder:text-slate-400 transition-colors duration-150 focus:border-cyan-400/65 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 sm:min-h-[44px] sm:text-sm"
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  searchInputRef.current?.focus();
                }}
                aria-label={t(language, 'atlasClearSearchAria')}
                className="absolute inset-e-2 flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 transition-all hover:bg-white/10 hover:text-slate-100 active:scale-95 focus-visible:outline-2 focus-visible:outline-cyan-400"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* 3-Tab Segmented Showcase Filter: All / 3D Organs / 12 Micro Cells */}
          <div
            role="tablist"
            aria-label={`${t(language, 'atlasTabAll')} / ${t(language, 'atlasTabOrgans')} / ${t(language, 'atlasTabMicro')}`}
            className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-slate-950/75 p-1"
          >
            {(
              [
                {
                  id: 'all' as AtlasTab,
                  labelKey: 'atlasTabAll',
                  count: matchedAllEntries.length,
                  activeClass:
                    'border-cyan-400/65 bg-cyan-500/20 text-cyan-100',
                  Icon: BookOpen,
                  iconClass: 'text-cyan-300',
                },
                {
                  id: 'organs' as AtlasTab,
                  labelKey: 'atlasTabOrgans',
                  count: matchedOrganEntries.length,
                  activeClass:
                    'border-sky-400/65 bg-sky-500/20 text-sky-100',
                  Icon: ZoomIn,
                  iconClass: 'text-sky-300',
                },
                {
                  id: 'micro' as AtlasTab,
                  labelKey: 'atlasTabMicro',
                  count: matchedMicroEntries.length,
                  activeClass:
                    'border-emerald-400/65 bg-emerald-500/20 text-emerald-100',
                  Icon: Microscope,
                  iconClass: 'text-emerald-300',
                },
              ] as const
            ).map(({ id, labelKey, count, activeClass, Icon, iconClass }) => {
              const isSelected = atlasTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setAtlasTab(id)}
                  className={`inline-flex min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border px-2 py-1 text-[11px] font-bold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400 sm:text-xs ${
                    isSelected
                      ? activeClass
                      : 'border-transparent text-slate-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <Icon
                    className={`hidden h-3.5 w-3.5 shrink-0 sm:inline ${
                      isSelected ? iconClass : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{t(language, labelKey)}</span>
                  <span
                    dir="ltr"
                    className="font-mono text-[10.5px] tabular-nums opacity-80"
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Horizontal Scrollable System Filter Controls with Live Counts */}
          <div
            role="tablist"
            aria-label={t(language, 'atlasSystemsFilterAria')}
            className="flex items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:thin]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedSystem === 'all'}
              onClick={() => setSelectedSystem('all')}
              className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400 ${
                selectedSystem === 'all'
                  ? 'border-cyan-400/65 bg-cyan-500/20 text-cyan-100'
                  : 'border-white/[0.07] bg-white/[0.04] text-slate-300 hover:border-white/15 hover:bg-white/[0.08] hover:text-slate-100'
              }`}
            >
              <span>{t(language, 'atlasAllSystems')}</span>
              <span
                dir="ltr"
                className="font-mono text-[11px] tabular-nums opacity-80"
              >
                {queryMatchedEntries.length}
              </span>
            </button>

            {BIOLOGICAL_SYSTEMS_META.map((sys) => {
              const isActive = selectedSystem === sys.id;
              const count = systemCounts[sys.id];
              return (
                <button
                  key={sys.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedSystem(sys.id)}
                  className={`inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-cyan-400 ${
                    isActive
                      ? 'border-cyan-400/65 bg-cyan-500/20 text-cyan-100'
                      : count === 0
                        ? 'border-white/[0.04] bg-white/[0.02] text-slate-500 hover:border-white/10 hover:text-slate-300'
                        : 'border-white/[0.07] bg-white/[0.04] text-slate-300 hover:border-white/15 hover:bg-white/[0.08] hover:text-slate-100'
                  }`}
                >
                  <span>{t(language, `system.${sys.id}`)}</span>
                  <span
                    dir="ltr"
                    className="font-mono text-[11px] tabular-nums opacity-75"
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact 2-Column Scrollable Anatomy Cards */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-4 py-4 touch-pan-y sm:px-6">
          {visibleEntries.length === 0 ? (
            <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/[0.07] bg-white/[0.04] text-slate-400">
                <Search className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="text-sm font-semibold text-slate-300">
                {t(language, 'atlasNoResults')}
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setAtlasTab('all');
                  setSelectedSystem('all');
                }}
                className="inline-flex min-h-[40px] items-center justify-center rounded-xl border border-cyan-400/50 bg-cyan-500/15 px-4 py-1.5 text-xs font-bold text-cyan-100 transition-all hover:border-cyan-300 hover:bg-cyan-500/25 active:scale-95 focus-visible:outline-2 focus-visible:outline-cyan-400"
              >
                {t(language, 'atlasResetFilters')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {visibleEntries.map((item) => {
                const { entry, targetScale, isZoomableOrgan, microTagFa, microTagEn } =
                  item;
                const localized = getLocalizedAnatomy(entry, language);
                const isSelected = selectedAnatomyId === entry.id;
                const accentHex = SYSTEM_ACCENT_MAP[entry.systemId] ?? '#06b6d4';
                const microBadgeLabel =
                  atlasTab === 'micro'
                    ? language === 'en'
                      ? microTagEn
                      : microTagFa
                    : undefined;

                return (
                  <article
                    key={`${atlasTab}-${entry.id}`}
                    onClick={() => handleFlyTo(item)}
                    className={`group flex cursor-pointer flex-col justify-between gap-2.5 rounded-2xl border p-3.5 transition-all duration-150 ${
                      isSelected
                        ? 'border-cyan-400/70 bg-cyan-500/[0.12] ring-1 ring-inset ring-cyan-400/30'
                        : 'border-white/[0.07] bg-white/[0.04] hover:border-white/15 hover:bg-white/[0.07]'
                    }`}
                  >
                    <div className="space-y-1.5">
                      {/* Quiet unboxed metadata line: System · Scale · Sex (if specific) · Zoomable */}
                      <div className="flex flex-wrap items-center justify-between gap-1.5 text-[11px] font-medium text-slate-400">
                        <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                          <span
                            className="font-semibold"
                            style={{ color: accentHex }}
                          >
                            {t(language, `system.${entry.systemId}`)}
                          </span>
                          <span aria-hidden="true" className="text-slate-600">
                            ·
                          </span>
                          <span
                            className={`font-semibold ${SCALE_TEXT_CLASS[targetScale]}`}
                          >
                            {microBadgeLabel ?? t(language, SCALE_LABEL_KEY[targetScale])}
                          </span>
                          {(entry.sexSpecific === 'male' ||
                            entry.sexSpecific === 'female') && (
                            <>
                              <span aria-hidden="true" className="text-slate-600">
                                ·
                              </span>
                              <span className="text-slate-300">
                                {entry.sexSpecific === 'male'
                                  ? t(language, 'sex.male.short')
                                  : t(language, 'sex.female.short')}
                              </span>
                            </>
                          )}
                        </div>

                        {isZoomableOrgan && (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-md border border-sky-400/30 bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-sky-200">
                            <ZoomIn className="h-2.5 w-2.5 shrink-0 text-sky-300" aria-hidden="true" />
                            <span>{t(language, 'zoomableBadge')}</span>
                          </span>
                        )}
                      </div>

                      {/* Primary Title + Bilingual / Latin Subtitle */}
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-slate-50 group-hover:text-cyan-100">
                          {localized.title}
                        </h3>
                        {localized.subtitle && (
                          <p
                            dir={language === 'en' ? 'rtl' : 'ltr'}
                            className="mt-0.5 truncate text-start font-mono text-[11px] text-cyan-300/80"
                          >
                            {localized.subtitle}
                          </p>
                        )}
                      </div>

                      {/* 1-Line Summary */}
                      <p className="line-clamp-1 text-xs text-slate-300/90">
                        {localized.summary}
                      </p>
                    </div>

                    {/* Direct Fly-To Action */}
                    <div className="flex items-center justify-end pt-0.5">
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleFlyTo(item);
                        }}
                        className="inline-flex min-h-[38px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-cyan-400/45 bg-cyan-500/15 px-3 py-1.5 text-xs font-bold text-cyan-100 transition-all duration-150 hover:border-cyan-300 hover:bg-cyan-500/25 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                      >
                        <Navigation
                          className="h-3.5 w-3.5 shrink-0 text-cyan-300"
                          aria-hidden="true"
                        />
                        <span>{t(language, 'atlasFlyToBtn')}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default AnatomyAtlasModal;
