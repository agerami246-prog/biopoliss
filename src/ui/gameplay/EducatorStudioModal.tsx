import { useMemo, useState } from 'react';
import { BookOpen, Compass, Copy, Download, GraduationCap, X } from 'lucide-react';
import { bioAudioEngine } from '../../core/bioAudio';
import { useGameStore } from '../../core/gameStore';
import {
  AUDIENCE_TRACKS,
  buildLessonBlueprint,
  formatLessonPlanMarkdown,
  type AudienceTrack,
  type SessionDurationMin,
} from '../../gameplay/educatorStudioEngine';
import { exportOfflineTextFile } from '../../gameplay/offlineExport';
import { useV2ExpansionStore, v2ExpansionStore } from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function EducatorStudioModal() {
  const language = useGameStore((s) => s.language);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const plansBuilt = useV2ExpansionStore((s) => s.progress.lessonPlansBuilt);
  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const [track, setTrack] = useState<AudienceTrack>('konkoor_hs');
  const [duration, setDuration] = useState<SessionDurationMin>(30);
  const [copied, setCopied] = useState(false);

  const blueprint = useMemo(() => buildLessonBlueprint(track, duration), [track, duration]);
  const markdown = useMemo(() => formatLessonPlanMarkdown(blueprint, isFa), [blueprint, isFa]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      v2ExpansionStore.recordLessonPlanBuilt();
      if (soundEnabled) { bioAudioEngine.unlock(); bioAudioEngine.playUiTone(660, 'sine', 0.09, 0.05); }
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadMd = () => {
    void exportOfflineTextFile(
      markdown,
      `biopolis-lesson-${track}-${duration}m.md`,
      'text/markdown;charset=utf-8',
      isFa ? blueprint.titleFa : blueprint.titleEn,
    );
    v2ExpansionStore.recordLessonPlanBuilt();
    if (soundEnabled) { bioAudioEngine.unlock(); bioAudioEngine.playUiTone(660, 'sine', 0.09, 0.05); }
  };

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-3 sm:p-5"
    >
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl border border-indigo-400/35 bg-slate-900/95 text-slate-100 shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-700/70 bg-slate-900/95 px-5 py-4 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-400/40">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-indigo-100">{t(language, 'v3EducatorTitle')}</h2>
              <p className="text-xs text-slate-400">{t(language, 'v3EducatorSubtitle')}</p>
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
          {/* Audience Track & Duration Selector */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-8 grid grid-cols-2 gap-2">
              {AUDIENCE_TRACKS.map((item) => {
                const active = track === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTrack(item.id)}
                    className={`rounded-xl border p-3 text-start transition ${
                      active
                        ? 'border-indigo-400 bg-indigo-500/20 text-indigo-100'
                        : 'border-slate-700/80 bg-slate-950/60 text-slate-300 hover:bg-slate-800/70'
                    }`}
                  >
                    <div className="text-xs font-bold">{isFa ? item.labelFa : item.labelEn}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{isFa ? item.badgeFa : item.badgeEn}</div>
                  </button>
                );
              })}
            </div>

            <div className="md:col-span-4 rounded-xl border border-slate-700/80 bg-slate-950/60 p-3 flex flex-col justify-between gap-2">
              <div className="text-xs font-semibold text-slate-300">
                {isFa ? 'مدت جلسه آموزشی' : 'Session Length'}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {([15, 30, 45] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setDuration(m)}
                    className={`rounded-lg py-1.5 text-xs font-bold border transition ${
                      duration === m
                        ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                        : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {m} {isFa ? 'دقیقه' : 'm'}
                  </button>
                ))}
              </div>
              <div className="text-[11px] text-slate-400">
                {isFa ? `طرح درس‌های صادرشده شما: ${plansBuilt}` : `Lesson plans exported: ${plansBuilt}`}
              </div>
            </div>
          </div>

          {/* Objective Banner */}
          <div className="rounded-xl border border-indigo-400/30 bg-indigo-500/10 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-sm font-bold text-indigo-100 flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-indigo-300" />
                {isFa ? blueprint.titleFa : blueprint.titleEn}
              </div>
              <p className="text-xs text-slate-300 mt-1">
                {isFa ? blueprint.objectiveFa : blueprint.objectiveEn}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-400/40 bg-indigo-500/20 px-3 py-1.5 text-xs font-semibold text-indigo-100 hover:bg-indigo-500/30"
              >
                <Copy className="h-3.5 w-3.5" />
                {copied ? (isFa ? 'کپی شد!' : 'Copied!') : isFa ? 'کپی طرح درس' : 'Copy Plan'}
              </button>
              <button
                type="button"
                onClick={handleDownloadMd}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/40 bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-500/30"
              >
                <Download className="h-3.5 w-3.5" />
                {isFa ? 'دانلود آفلاین (.md)' : 'Offline Export (.md)'}
              </button>
            </div>
          </div>

          {/* Guided 3D Tour Stops */}
          <div className="space-y-2.5">
            {blueprint.stops.map((stop, idx) => (
              <div
                key={stop.id}
                className="rounded-xl border border-slate-700/80 bg-slate-950/70 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-indigo-500/25 border border-indigo-400/40 px-2 py-0.5 text-[11px] font-bold text-indigo-200">
                      {idx + 1} • {stop.minuteMark} {isFa ? 'دقیقه' : 'min'}
                    </span>
                    <span className="text-sm font-bold text-slate-100">
                      {isFa ? stop.titleFa : stop.titleEn}
                    </span>
                  </div>
                  <p className="text-xs text-cyan-200/90">
                    {isFa ? stop.showDontTellFa : stop.showDontTellEn}
                  </p>
                  <p className="text-xs text-amber-200/85">
                    {isFa ? `پرسش کلاسی: ${stop.discussionPromptFa}` : `Prompt: ${stop.discussionPromptEn}`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    v2ExpansionStore.flyToOrganTarget(stop.organTarget, {
                      pulseType: 'oxygen',
                    })
                  }
                  className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-2 text-xs font-semibold text-cyan-100 hover:bg-cyan-500/25"
                >
                  <Compass className="h-3.5 w-3.5" />
                  {isFa ? 'نمایش زنده سه‌بعدی' : 'Show Live 3D'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
