import { useEffect, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Microscope,
  ScanSearch,
  X,
} from 'lucide-react';
import { useGameStore } from '../core/gameStore';
import {
  type AnatomyCategory,
  getAnatomyById,
  getLocalizedAnatomy,
} from '../data/anatomyDB';
import { LANGUAGE_META, t } from '../i18n/translations';

type InspectorTab = 'summary' | 'clinical';

const CATEGORY_BADGE_META: Record<
  AnatomyCategory,
  { key: string; badgeClass: string }
> = {
  system: {
    key: 'inspector.category.system',
    badgeClass: 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200',
  },
  organ: {
    key: 'inspector.category.organ',
    badgeClass: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200',
  },
  cell: {
    key: 'inspector.category.cell',
    badgeClass: 'border-sky-400/40 bg-sky-500/15 text-sky-200',
  },
  pathogen: {
    key: 'inspector.category.pathogen',
    badgeClass: 'border-rose-400/45 bg-rose-500/15 text-rose-200',
  },
};

const SEX_TAG_META: Record<'male' | 'female', { key: string; tagClass: string }> = {
  male: {
    key: 'inspector.sexTag.male',
    tagClass: 'border-cyan-400/35 bg-cyan-500/10 text-cyan-200',
  },
  female: {
    key: 'inspector.sexTag.female',
    tagClass: 'border-rose-400/35 bg-rose-500/10 text-rose-200',
  },
};

export function InspectorPanel() {
  const language = useGameStore((state) => state.language);
  const selectedAnatomyId = useGameStore((state) => state.selectedAnatomyId);
  const setSelectedAnatomyId = useGameStore((state) => state.setSelectedAnatomyId);

  const dir = LANGUAGE_META[language].dir;

  const [activeTab, setActiveTab] = useState<InspectorTab>('summary');
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    if (selectedAnatomyId) {
      setIsCollapsed(false);
    }
  }, [selectedAnatomyId]);

  const entry = selectedAnatomyId ? getAnatomyById(selectedAnatomyId) : undefined;
  const localized = entry ? getLocalizedAnatomy(entry, language) : undefined;

  return (
    <div
      dir={dir}
      className="pointer-events-none fixed inset-x-0 bottom-[calc(70px+env(safe-area-inset-bottom,0px))] z-30 flex justify-center px-2.5"
    >
      {entry && localized ? (
        <section
          aria-label={`${t(language, 'inspector.panelAria')}: ${localized.title}`}
          className="pointer-events-auto mx-auto flex max-h-[34dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border-x border-t border-white/12 bg-slate-950/92 pt-2 text-start text-slate-100 shadow-2xl backdrop-blur-2xl transition-all duration-150"
        >
          {/* Centered Top Drag-Handle Bar */}
          <div
            aria-hidden="true"
            onClick={() => setIsCollapsed((prev) => !prev)}
            className="mx-auto mb-2 h-1 w-10 shrink-0 cursor-pointer rounded-full bg-white/20"
          />

          {/* Header: Localized Title, Subtitle, Category Badge, Collapse Toggle & Close Button */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/[0.07] px-3.5 pb-2 sm:px-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <h2 className="truncate text-xs font-bold tracking-tight text-slate-50 sm:text-sm">
                  {localized.title}
                </h2>
                <span
                  className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-md border px-2 py-0.5 text-[10px] font-semibold sm:text-[11px] ${CATEGORY_BADGE_META[entry.category].badgeClass}`}
                >
                  {t(language, CATEGORY_BADGE_META[entry.category].key)}
                </span>
              </div>
              {localized.subtitle && !isCollapsed && (
                <p
                  dir={language === 'en' ? 'rtl' : 'ltr'}
                  className="mt-0.5 truncate text-start font-mono text-[10px] text-slate-400 sm:text-[11px]"
                >
                  {localized.subtitle}
                </p>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsCollapsed((prev) => !prev)}
                aria-expanded={!isCollapsed}
                aria-label={
                  isCollapsed
                    ? language === 'en'
                      ? 'Expand inspector details'
                      : 'باز کردن جزئیات بازرس'
                    : language === 'en'
                      ? 'Collapse inspector details'
                      : 'جمع کردن جزئیات بازرس'
                }
                className="flex min-h-[34px] min-w-[34px] shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.04] text-slate-300 transition-all duration-150 hover:border-white/20 hover:bg-white/[0.08] hover:text-slate-100 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                {isCollapsed ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setSelectedAnatomyId(null)}
                aria-label={t(language, 'inspector.closeAria')}
                className="flex min-h-[34px] min-w-[34px] shrink-0 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.04] text-slate-400 transition-all duration-150 hover:border-white/20 hover:bg-white/[0.08] hover:text-slate-100 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {!isCollapsed && (
            <>
              {/* Unified 2-Tab Switcher */}
              <div className="shrink-0 border-b border-white/[0.07] px-3.5 py-1.5 sm:px-4">
                <div
                  role="tablist"
                  aria-label={t(language, 'inspector.tabsAria')}
                  className="grid grid-cols-2 gap-1.5 rounded-xl border border-white/[0.07] bg-white/[0.04] p-1"
                >
                  <button
                    id="inspector-tab-summary"
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'summary'}
                    aria-controls="inspector-panel-summary"
                    onClick={() => setActiveTab('summary')}
                    className={`inline-flex min-h-[34px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-semibold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                      activeTab === 'summary'
                        ? 'bg-cyan-500/20 text-cyan-100 ring-1 ring-inset ring-cyan-400/50'
                        : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-200'
                    }`}
                  >
                    <BookOpen className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{t(language, 'inspector.tab.summary')}</span>
                  </button>

                  <button
                    id="inspector-tab-clinical"
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'clinical'}
                    aria-controls="inspector-panel-clinical"
                    onClick={() => setActiveTab('clinical')}
                    className={`inline-flex min-h-[34px] items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-semibold transition-all duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 ${
                      activeTab === 'clinical'
                        ? 'bg-emerald-500/20 text-emerald-100 ring-1 ring-inset ring-emerald-400/50'
                        : 'text-slate-400 hover:bg-white/[0.06] hover:text-slate-200'
                    }`}
                  >
                    <Microscope className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{t(language, 'inspector.tab.clinical')}</span>
                  </button>
                </div>
              </div>

              {/* Tab Content Body */}
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3.5 py-2.5 touch-pan-y sm:px-4 sm:py-3">
                {activeTab === 'summary' ? (
                  <div
                    id="inspector-panel-summary"
                    role="tabpanel"
                    aria-labelledby="inspector-tab-summary"
                    className="rounded-xl border border-white/[0.07] bg-white/[0.04] p-2.5"
                  >
                    <p className="text-xs leading-6 text-slate-200 sm:text-[13px] sm:leading-7">
                      {localized.summary}
                    </p>
                  </div>
                ) : (
                  <div
                    id="inspector-panel-clinical"
                    role="tabpanel"
                    aria-labelledby="inspector-tab-clinical"
                    className="space-y-2 rounded-xl border border-white/[0.07] bg-white/[0.04] p-2.5"
                  >
                    {(entry.sexSpecific === 'male' || entry.sexSpecific === 'female') && (
                      <div className="flex items-center">
                        <span
                          className={`inline-flex items-center whitespace-nowrap rounded-md border px-2 py-0.5 text-[11px] font-medium ${SEX_TAG_META[entry.sexSpecific].tagClass}`}
                        >
                          {t(language, SEX_TAG_META[entry.sexSpecific].key)}
                        </span>
                      </div>
                    )}
                    <p className="text-xs leading-6 text-slate-200 sm:text-[13px] sm:leading-7">
                      {localized.details}
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </section>
      ) : (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-auto inline-flex max-w-full items-center gap-2 rounded-full border border-white/12 bg-slate-950/92 px-3.5 py-1.5 text-[11px] font-medium text-slate-300 shadow-2xl backdrop-blur-2xl sm:px-4 sm:py-2 sm:text-xs"
        >
          <ScanSearch className="h-3.5 w-3.5 shrink-0 text-cyan-400" aria-hidden="true" />
          <span className="truncate">{t(language, 'inspector.emptyPrompt')}</span>
        </div>
      )}
    </div>
  );
}

export default InspectorPanel;
