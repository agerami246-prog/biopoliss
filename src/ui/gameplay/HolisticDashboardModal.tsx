import { useMemo } from 'react';
import { ArrowRight, Award, Compass, Sparkles, X } from 'lucide-react';
import { useGameStore } from '../../core/gameStore';
import { buildHolisticVitalityReport } from '../../gameplay/holisticDashboardEngine';
import { useV2ExpansionStore, v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function HolisticDashboardModal() {
  const language = useGameStore((s) => s.language);
  const progress = useV2ExpansionStore((s) => s.progress);

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const report = useMemo(() => buildHolisticVitalityReport(progress), [progress]);

  // Build 8-axis radar polygon points centered at (110, 110), radius 80
  const radarPolygon = useMemo(() => {
    const cx = 110;
    const cy = 110;
    const maxR = 78;
    return report.pillars
      .map((p, idx) => {
        const angle = (idx / report.pillars.length) * Math.PI * 2 - Math.PI / 2;
        const r = 14 + (p.pct / 100) * (maxR - 14);
        return `${(cx + Math.cos(angle) * r).toFixed(1)},${(cy + Math.sin(angle) * r).toFixed(1)}`;
      })
      .join(' ');
  }, [report.pillars]);

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v3DashboardTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-cyan-400/40 bg-[#061121]/95 shadow-[0_24px_64px_rgba(2,6,23,0.92)]">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-cyan-950/80 via-indigo-950/75 to-slate-900/80 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-500/20 text-cyan-300">
              <Award className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                {t(language, 'v3DashboardTitle')}
              </h2>
              <p className="text-xs text-cyan-200/80">
                {t(language, 'v3DashboardSubtitle')}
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

        <div className="flex-1 overflow-y-auto p-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Left: 8-Pillar Vitality Radar + Overall Rank */}
            <div className="flex flex-col items-center justify-between rounded-2xl border border-cyan-400/25 bg-slate-950/80 p-5 text-center lg:col-span-5">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-extrabold text-amber-200">
                  <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                  <span>{isFa ? report.rankFa : report.rankEn}</span>
                </div>
                <div className="mt-2 text-3xl font-black text-white">
                  {report.overallScore}
                  <span className="text-sm font-bold text-cyan-300">/100</span>
                </div>
              </div>

              <svg viewBox="0 0 220 220" className="my-2 h-52 w-52">
                {[26, 52, 78].map((r) => (
                  <circle
                    key={r}
                    cx="110"
                    cy="110"
                    r={r}
                    fill="none"
                    stroke="rgba(148,163,184,0.22)"
                    strokeWidth="1"
                  />
                ))}
                {report.pillars.map((p, idx) => {
                  const angle = (idx / report.pillars.length) * Math.PI * 2 - Math.PI / 2;
                  return (
                    <line
                      key={p.id}
                      x1="110"
                      y1="110"
                      x2={(110 + Math.cos(angle) * 78).toFixed(1)}
                      y2={(110 + Math.sin(angle) * 78).toFixed(1)}
                      stroke="rgba(148,163,184,0.2)"
                      strokeWidth="1"
                    />
                  );
                })}
                <polygon
                  points={radarPolygon}
                  fill="rgba(34,211,238,0.28)"
                  stroke="#22d3ee"
                  strokeWidth="2.5"
                />
              </svg>

              {/* Smart Next Best Action */}
              <div className="w-full rounded-xl border border-emerald-400/30 bg-emerald-950/35 p-3 text-start">
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                  {isFa ? 'پیشنهاد هوشمند قدم بعدی' : 'Smart Next Best Action'}
                </div>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-white">
                    {isFa
                      ? `تقویت ستون «${report.nextRecommended.labelFa}» (${report.nextRecommended.pct}%)`
                      : `Boost "${report.nextRecommended.labelEn}" (${report.nextRecommended.pct}%)`}
                  </span>
                  <button
                    type="button"
                    onClick={() => v2ExpansionStore.openV2Modal(report.nextRecommended.targetModal)}
                    className="flex shrink-0 items-center gap-1 rounded-lg bg-emerald-400 px-3 py-1.5 text-[11px] font-extrabold text-slate-950 hover:brightness-110"
                  >
                    <span>{isFa ? 'ورود' : 'Go'}</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right: 8 Interactive Pillar Cards */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-7">
              {report.pillars.map((pillar) => (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => v2ExpansionStore.openV2Modal(pillar.targetModal)}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-slate-900/75 p-3.5 text-start transition hover:border-cyan-400/45 hover:bg-slate-800/80"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-white">
                      {isFa ? pillar.labelFa : pillar.labelEn}
                    </span>
                    <span className="text-xs font-black" style={{ color: pillar.colorHex }}>
                      {pillar.pct}%
                    </span>
                  </div>
                  <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      style={{ width: `${pillar.pct}%`, backgroundColor: pillar.colorHex }}
                      className="h-full transition-all"
                    />
                  </div>
                  <div className="mt-2 flex items-center gap-1 text-[10px] font-bold text-slate-400">
                    <Compass className="h-3 w-3 text-cyan-400" />
                    <span>{isFa ? 'کلیک برای تمرین و ارتقا' : 'Tap to train & boost'}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
