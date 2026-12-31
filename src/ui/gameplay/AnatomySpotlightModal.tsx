import { useMemo, useState } from 'react';
import { CheckCircle2, Compass, Search, Sparkles, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { gameStore, useGameStore } from '../../core/gameStore';
import {
  ANATOMY_SPOTLIGHTS_28,
  type AnatomySpotlightItem,
} from '../../gameplay/anatomySpotlight';
import {
  useV2ExpansionStore,
  v2ExpansionStore,
} from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

const CATEGORIES: readonly { id: 'all' | AnatomySpotlightItem['category']; labelFa: string; labelEn: string }[] = [
  { id: 'all', labelFa: 'همه (۲۸)', labelEn: 'All (28)' },
  { id: 'cardio', labelFa: 'قلب و عروق', labelEn: 'Cardio' },
  { id: 'resp', labelFa: 'تنفس', labelEn: 'Respiratory' },
  { id: 'neuro', labelFa: 'اعصاب', labelEn: 'Neuro' },
  { id: 'renal_gi', labelFa: 'کلیه و گوارش', labelEn: 'Renal & GI' },
  { id: 'musculo', labelFa: 'اسکلت و عضله', labelEn: 'Musculoskeletal' },
  { id: 'immune_endo', labelFa: 'ایمنی و غدد', labelEn: 'Immune & Endo' },
];

export default function AnatomySpotlightModal() {
  const language = useGameStore((s) => s.language);
  const visited = useV2ExpansionStore((s) => s.progress.spotlightsVisited);
  const [category, setCategory] = useState<'all' | AnatomySpotlightItem['category']>('all');
  const [query, setQuery] = useState('');

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ANATOMY_SPOTLIGHTS_28.filter((item) => {
      if (category !== 'all' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.titleFa.toLowerCase().includes(q) ||
        item.titleEn.toLowerCase().includes(q) ||
        item.showHookFa.toLowerCase().includes(q) ||
        item.showHookEn.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  const handleFlyTo = (item: AnatomySpotlightItem) => {
    bioAudioEngine.unlock();
    v2ExpansionStore.recordSpotlightVisit(item.id);
    v2ExpansionStore.triggerVisualPulse(item.pulseType, 1500);
    v2ExpansionStore.closeV2Modal();
    gameStore.getState().setScreen('playing');
    gameStore.getState().requestCameraFocus(item.anatomyId, item.systemId, item.scale);
  };

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v2SpotlightTitle')}
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-cyan-400/35 bg-[#081224]/95 shadow-[0_24px_64px_rgba(2,6,23,0.85)]">
        <div className="flex items-center justify-between border-b border-cyan-400/20 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Compass className="h-5 w-5 text-cyan-300" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold text-slate-50 sm:text-lg">
                {t(language, 'v2SpotlightTitle')}
              </h2>
              <p className="text-xs text-slate-400">
                {isFa
                  ? `${visited.length} از ۲۸ کانون کشف‌شده — یک کلیک برای پرواز سه‌بعدی`
                  : `${visited.length}/28 spotlights explored — 1 tap for 3D fly-to`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => v2ExpansionStore.closeV2Modal()}
            className="rounded-xl border border-slate-700 bg-slate-900/70 p-2 text-slate-300 hover:border-cyan-400/50 hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col gap-2.5 border-b border-slate-800/80 px-4 py-3 sm:px-6">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 ltr:left-3 rtl:right-3" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isFa ? 'جستجوی اندام یا ساختار (مثلاً قلب، سیناپس، نفرون)...' : 'Search organ or structure...'}
              className="w-full rounded-xl border border-slate-700/80 bg-slate-900/80 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-cyan-400 focus:outline-none ltr:pl-9 ltr:pr-3 rtl:pr-9 rtl:pl-3"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${
                  category === cat.id
                    ? 'bg-cyan-500/25 text-cyan-100 border border-cyan-400/50'
                    : 'bg-slate-900/60 text-slate-400 border border-slate-800 hover:text-slate-200'
                }`}
              >
                {isFa ? cat.labelFa : cat.labelEn}
              </button>
            ))}
          </div>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-2.5 overflow-y-auto p-4 sm:grid-cols-2 lg:grid-cols-3 sm:p-6">
          {filtered.map((item) => {
            const isVisited = visited.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleFlyTo(item)}
                className="group flex flex-col justify-between rounded-2xl border border-slate-700/70 bg-slate-900/75 p-3.5 text-start transition-all hover:border-cyan-400/60 hover:bg-slate-800/85"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-bold text-slate-100 group-hover:text-cyan-200">
                      {isFa ? item.titleFa : item.titleEn}
                    </span>
                    {isVisited ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    ) : (
                      <Sparkles className="h-4 w-4 shrink-0 text-cyan-400/70" />
                    )}
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    {isFa ? item.showHookFa : item.showHookEn}
                  </p>
                </div>
                <div className="mt-3 flex items-center justify-between text-[10px]">
                  <span className="rounded-md bg-cyan-500/15 px-2 py-0.5 text-cyan-300">
                    {isFa ? item.refTagFa : item.refTagEn}
                  </span>
                  <span className="font-semibold text-emerald-300">
                    {isFa ? 'پرواز ۳D ←' : '3D Fly-To →'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
