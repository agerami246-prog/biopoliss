import { useMemo, useState } from 'react';
import { CheckCircle2, Copy, Download, Gauge, KeyRound, ShieldCheck, Upload, X } from 'lucide-react';
import { useGameStore } from '../../core/gameStore';
import { computeAdaptiveBalance } from '../../gameplay/adaptiveBalanceEngine';
import {
  type InstitutionalLicenseInfo,
  exportBiopolisSaveJson,
  importBiopolisSaveJson,
  validateInstitutionalCode,
} from '../../gameplay/releaseV2Profile';
import {
  useV2ExpansionStore,
  v2ExpansionStore,
} from '../../gameplay/v2ExpansionStore';
import { LANGUAGE_META, t } from '../../i18n/translations';

export default function ReleaseV2HubModal() {
  const language = useGameStore((s) => s.language);
  const progress = useV2ExpansionStore((s) => s.progress);
  const sensoryLock = useV2ExpansionStore((s) => s.autismSensoryLock);

  const [licenseInput, setLicenseInput] = useState('');
  const [activatedLicense, setActivatedLicense] = useState<InstitutionalLicenseInfo | null>(null);
  const [licenseError, setLicenseError] = useState(false);
  const [importText, setImportText] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const isFa = language === 'fa';
  const dir = LANGUAGE_META[language].dir;

  const balance = useMemo(
    () => computeAdaptiveBalance(progress, sensoryLock),
    [progress, sensoryLock],
  );

  const handleActivateLicense = () => {
    const info = validateInstitutionalCode(licenseInput);
    if (info) {
      setActivatedLicense(info);
      setLicenseError(false);
    } else {
      setActivatedLicense(null);
      setLicenseError(true);
    }
  };

  const handleCopySave = async () => {
    const json = exportBiopolisSaveJson();
    try {
      await navigator.clipboard.writeText(json);
      setToast(isFa ? 'پشتیبان سیو در کلیپ‌بورد کپی شد!' : 'Save backup copied to clipboard!');
    } catch {
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'biopolis_save_v1_backup.json';
      a.click();
      URL.revokeObjectURL(url);
      setToast(isFa ? 'فایل پشتیبان سیو دانلود شد!' : 'Save backup file downloaded!');
    }
  };

  const handleImportSave = () => {
    const ok = importBiopolisSaveJson(importText);
    setToast(
      ok
        ? isFa
          ? 'پشتیبان با موفقیت بازیابی شد! برای اعمال کامل صفحه را تازه‌سازی کنید.'
          : 'Save restored successfully! Refresh to apply all fields.'
        : isFa
          ? 'فرمت JSON نامعتبر است.'
          : 'Invalid JSON format.',
    );
  };

  return (
    <div
      dir={dir}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={t(language, 'v2ReleaseTitle')}
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-emerald-400/35 bg-[#081224]/96 shadow-[0_24px_64px_rgba(2,6,23,0.85)]">
        <div className="flex items-center justify-between border-b border-emerald-400/20 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-emerald-300" aria-hidden="true" />
            <div>
              <h2 className="text-base font-bold text-slate-50 sm:text-lg">
                {t(language, 'v2ReleaseTitle')}
              </h2>
              <p className="text-xs text-emerald-200/80">
                {isFa
                  ? 'بالانس تطبیقی (فاز ۱۱۸) + پشتیبان آفلاین سیو و لایسنس دانشگاه/مدرسه (فاز ۱۲۰)'
                  : 'Adaptive Balance (Ph. 118) + Offline Save Portability & Institutional Codes (Ph. 120)'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => v2ExpansionStore.closeV2Modal()}
            className="rounded-xl border border-slate-700 bg-slate-900/70 p-2 text-slate-300 hover:border-emerald-400/50 hover:text-white"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {/* Phase 118 Adaptive Balance Card */}
          <div className="rounded-2xl border border-cyan-400/30 bg-cyan-950/25 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-extrabold text-cyan-200">
                <Gauge className="h-4 w-4" />
                <span>{isFa ? 'موتور بالانس تطبیقی فعال' : 'Adaptive Balance Director'}</span>
              </div>
              <span className="rounded-lg bg-cyan-500/20 px-2.5 py-0.5 text-[11px] font-bold text-cyan-100">
                {isFa ? balance.tierLabelFa : balance.tierLabelEn}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-200">
              {isFa ? balance.coachingTipFa : balance.coachingTipEn}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2 text-[11px] text-cyan-300">
              <span>XP ×{balance.xpBoostMultiplier}</span>
              <span>•</span>
              <span>
                {isFa ? `ضریب باس: ${balance.bossHpMultiplier}×` : `Boss Scale: ${balance.bossHpMultiplier}×`}
              </span>
            </div>
          </div>

          {/* Phase 120 Institutional License Code */}
          <div className="rounded-2xl border border-slate-700/80 bg-slate-900/75 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-200">
              <KeyRound className="h-4 w-4" />
              <span>
                {isFa ? 'فعال‌سازی کد لایسنس گروهی (دانشگاه / مدرسه / مرکز اوتیسم)' : 'Institutional Group License Activation'}
              </span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={licenseInput}
                onChange={(e) => setLicenseInput(e.target.value)}
                placeholder="EMS115-2026 / BIOEDU-2026 / CALM20-2026"
                className="flex-1 rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs font-mono text-slate-100 placeholder-slate-500 focus:border-amber-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleActivateLicense}
                className="rounded-xl border border-amber-400/50 bg-amber-500/20 px-3.5 py-2 text-xs font-bold text-amber-100 hover:bg-amber-500/30"
              >
                {isFa ? 'بررسی کد' : 'Verify'}
              </button>
            </div>
            {activatedLicense && (
              <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                <span>{isFa ? activatedLicense.labelFa : activatedLicense.labelEn}</span>
              </div>
            )}
            {licenseError && (
              <div className="text-xs text-rose-300">
                {isFa
                  ? 'کد معتبر نیست (پیشوندهای مجاز: EMS115-، BIOEDU-، CALM20-).'
                  : 'Invalid code (valid prefixes: EMS115-, BIOEDU-, CALM20-).'}
              </div>
            )}
          </div>

          {/* Phase 120 Offline Save Backup / Restore */}
          <div className="rounded-2xl border border-slate-700/80 bg-slate-900/75 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-100">
                {isFa ? 'پشتیبان‌گیری و انتقال آفلاین سیو (biopolis_save_v1)' : 'Offline Save Backup & Transfer'}
              </span>
              <button
                type="button"
                onClick={() => void handleCopySave()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-[11px] font-bold text-emerald-200 hover:bg-emerald-500/25"
              >
                <Copy className="h-3.5 w-3.5" />
                <Download className="h-3.5 w-3.5" />
                <span>{isFa ? 'خروجی پشتیبان' : 'Export Save'}</span>
              </button>
            </div>
            <textarea
              rows={3}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder={isFa ? 'کد JSON پشتیبان را برای بازیابی اینجا پیست کنید...' : 'Paste backup JSON here to restore...'}
              className="w-full rounded-xl border border-slate-700 bg-slate-950/80 p-2.5 text-[11px] font-mono text-slate-200 placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleImportSave}
              disabled={!importText.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-400/45 bg-cyan-500/20 px-3.5 py-1.5 text-xs font-bold text-cyan-100 disabled:opacity-40"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{isFa ? 'بازیابی سیو' : 'Restore Save'}</span>
            </button>
          </div>

          {toast && (
            <div className="rounded-xl border border-emerald-400/40 bg-emerald-950/40 px-3.5 py-2 text-xs font-semibold text-emerald-200">
              {toast}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
