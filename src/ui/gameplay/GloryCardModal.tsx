import { useEffect, useRef, useState } from 'react';
import { Download, Share2, Trophy, X } from 'lucide-react';
import { useGameStore } from '../../core/gameStore';
import { renderGloryCardToCanvas } from '../../gameplay/gloryCardGenerator';
import {
  useV2ExpansionStore,
  v2ExpansionStore,
} from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function GloryCardModal() {
  const language = useGameStore((s) => s.language);
  const bioPoints = useGameStore((s) => s.bioPoints);
  const traineeProfile = useGameStore((s) => s.traineeProfile);
  const progress = useV2ExpansionStore((s) => s.progress);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  useEffect(() => {
    if (!canvasRef.current) return;
    renderGloryCardToCanvas(canvasRef.current, {
      language,
      playerName: traineeProfile?.displayName || (isFa ? 'قهرمان زیست‌شهر' : 'BioPolis Hero'),
      bioPoints,
      progress,
    });
  }, [language, traineeProfile, bioPoints, progress, isFa]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'biopolis-glory-card.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
    setStatusMsg(isFa ? 'کارت افتخار با موفقیت دانلود شد!' : 'Glory Card downloaded!');
  };

  const handleShare = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/png'),
      );
      if (blob && navigator.share) {
        const file = new File([blob], 'biopolis-glory-card.png', { type: 'image/png' });
        await navigator.share({
          title: isFa ? 'کارت افتخار زیست‌شهر' : 'BioPolis Glory Card',
          files: [file],
        });
        setStatusMsg(isFa ? 'با موفقیت به اشتراک گذاشته شد!' : 'Shared successfully!');
        return;
      }
    } catch {
      // Fallback to download
    }
    handleDownload();
  };

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v2GloryCardTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-amber-400/40 bg-[#081224]/96 shadow-[0_24px_64px_rgba(2,6,23,0.85)]">
        <div className="flex items-center justify-between border-b border-amber-400/20 px-5 py-4">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-300" aria-hidden="true" />
            <h2 className="text-base font-bold text-slate-50">
              {t(language, 'v2GloryCardTitle')}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => v2ExpansionStore.closeV2Modal()}
            className="rounded-xl border border-slate-700 bg-slate-900/70 p-2 text-slate-300 hover:border-amber-400/50 hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-1 flex-col items-center gap-4 overflow-y-auto p-5">
          <canvas
            ref={canvasRef}
            className="max-h-[55vh] w-auto rounded-2xl border border-cyan-400/30 shadow-lg"
          />

          {statusMsg && (
            <div className="text-xs font-semibold text-emerald-300">{statusMsg}</div>
          )}

          <div className="flex w-full gap-2.5">
            <button
              type="button"
              onClick={handleDownload}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border border-cyan-400/50 bg-cyan-500/20 px-4 py-2.5 text-xs font-bold text-cyan-50 hover:bg-cyan-500/30"
            >
              <Download className="h-4 w-4" />
              <span>{isFa ? 'دانلود تصویر PNG' : 'Download PNG'}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleShare()}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl border border-amber-400/50 bg-amber-500/20 px-4 py-2.5 text-xs font-bold text-amber-50 hover:bg-amber-500/30"
            >
              <Share2 className="h-4 w-4" />
              <span>{isFa ? 'اشتراک‌گذاری' : 'Share'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
