import { useMemo, useState } from 'react';
import { Award, Compass, Download, Sparkles, Trophy, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { useGameStore } from '../../core/gameStore';
import {
  computeGrandMastery210,
  renderOfflineCertificate210DataUrl,
} from '../../gameplay/grandFinale210Engine';
import { exportOfflineDataUrlPng } from '../../gameplay/offlineExport';
import { useV2ExpansionStore, v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function GrandFinale210Modal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const progress = useV2ExpansionStore((s) => s.progress);
  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const [learnerName, setLearnerName] = useState('');
  const [certPreviewUrl, setCertPreviewUrl] = useState<string | null>(null);

  const snapshot = useMemo(() => computeGrandMastery210(progress), [progress]);

  const handleGenerateCertificate = () => {
    const dataUrl = renderOfflineCertificate210DataUrl({
      learnerName,
      isFa,
      snapshot,
    });
    if (!dataUrl) return;
    setCertPreviewUrl(dataUrl);
    v2ExpansionStore.recordFinaleCertificateIssued();
    v2ExpansionStore.triggerVisualPulse('heal', 1800);
    if (soundEnabled) { bioAudioEngine.unlock(); bioAudioEngine.playUiTone(740, 'sine', 0.12, 0.06); }
  };

  const handleDownloadCertificate = () => {
    if (!certPreviewUrl) return;
    void exportOfflineDataUrlPng(
      certPreviewUrl,
      'biopolis-v3-210-certificate.png',
      isFa ? 'گواهی‌نامه زیست‌شهر' : 'BioPolis Certificate',
    );
  };

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-3 sm:p-5"
    >
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl border border-amber-400/45 bg-slate-900/95 text-slate-100 shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-amber-500/25 bg-slate-900/95 px-5 py-4 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 border border-amber-400/50">
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-amber-100">{t(language, 'v3Finale210Title')}</h2>
              <p className="text-xs text-slate-400">{t(language, 'v3Finale210Subtitle')}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => v2ExpansionStore.closeV2Modal()}
            className="rounded-lg border border-slate-700 bg-slate-800/80 p-2 text-slate-300 hover:bg-slate-700"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Hero Banner */}
          <div className="rounded-2xl border border-amber-400/35 bg-gradient-to-br from-amber-500/15 via-slate-900 to-emerald-500/15 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 px-2.5 py-0.5 text-[11px] font-bold text-amber-200">
                <Sparkles className="h-3.5 w-3.5" />
                {isFa ? '۲۱۰ فاز از ۲۱۰ فاز پیاده‌سازی شد — نسخه ۳.۰ نهایی' : '210 / 210 Phases Complete — v3.0 Final'}
              </div>
              <h3 className="text-lg font-extrabold text-white">
                {isFa ? snapshot.rankFa : snapshot.rankEn}
              </h3>
              <p className="text-xs text-slate-300">
                {isFa
                  ? `امتیاز تسلط فعلی شما: ${snapshot.masteryScore}٪ (${snapshot.unlockedMilestones} از ${snapshot.totalMilestones} نقطه عطف فعال)`
                  : `Your current mastery score: ${snapshot.masteryScore}% (${snapshot.unlockedMilestones} of ${snapshot.totalMilestones} milestones unlocked)`}
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                v2ExpansionStore.flyToOrganTarget('heart', {
                  cutawayAxis: 'coronal',
                  xrayFocus: true,
                  pulseType: 'oxygen',
                })
              }
              className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/45 bg-emerald-500/20 px-4 py-2.5 text-xs font-bold text-emerald-100 hover:bg-emerald-500/30"
            >
              <Compass className="h-4 w-4" />
              {isFa ? 'پرواز افتخار سه‌بعدی با X-Ray' : '3D Victory X-Ray Fly-Through'}
            </button>
          </div>

          {/* 3 Volumes Mastery Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {snapshot.volumes.map((vol) => (
              <div
                key={vol.id}
                className="rounded-xl border border-slate-700/80 bg-slate-950/70 p-3.5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-cyan-300">
                      {isFa ? `فاز ${vol.phasesLabel}` : `Phases ${vol.phasesLabel}`}
                    </span>
                    <span className="font-bold text-emerald-300">{vol.completionPct}%</span>
                  </div>
                  <div className="text-xs font-bold text-slate-100">
                    {isFa ? vol.titleFa : vol.titleEn}
                  </div>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {isFa ? vol.highlightsFa : vol.highlightsEn}
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400"
                      style={{ width: `${vol.completionPct}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => v2ExpansionStore.flyToOrganTarget(vol.organTarget)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 py-1.5 text-[11px] font-semibold text-slate-200 hover:bg-slate-800"
                  >
                    {isFa ? 'مشاهده در صحنه سه‌بعدی' : 'Inspect in 3D Scene'}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Offline PNG Certificate Builder */}
          <div className="rounded-2xl border border-amber-400/30 bg-slate-950/75 p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-200">
              <Award className="h-4 w-4" />
              {isFa ? 'صدور گواهی‌نامه تصویری آفلاین (PNG)' : 'Generate Offline Completion Certificate (PNG)'}
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={learnerName}
                onChange={(e) => setLearnerName(e.target.value)}
                placeholder={isFa ? 'نام و نام خانوادگی شما برای درج روی گواهی...' : 'Enter your name for the certificate...'}
                className="flex-1 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-amber-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleGenerateCertificate}
                className="rounded-xl border border-amber-400/50 bg-amber-500/20 px-4 py-2 text-xs font-bold text-amber-100 hover:bg-amber-500/30"
              >
                {isFa ? 'ساخت گواهی‌نامه زنده' : 'Render Certificate'}
              </button>
              {certPreviewUrl && (
                <button
                  type="button"
                  onClick={handleDownloadCertificate}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-400/50 bg-emerald-500/20 px-4 py-2 text-xs font-bold text-emerald-100 hover:bg-emerald-500/30"
                >
                  <Download className="h-3.5 w-3.5" />
                  {isFa ? 'دانلود PNG' : 'Download PNG'}
                </button>
              )}
            </div>

            {certPreviewUrl && (
              <div className="mt-3 overflow-hidden rounded-xl border border-amber-400/40 bg-slate-950">
                <img
                  src={certPreviewUrl}
                  alt={isFa ? 'پیش‌نمایش گواهی‌نامه زیست‌شهر' : 'BioPolis Certificate Preview'}
                  className="w-full h-auto"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
