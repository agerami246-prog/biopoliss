import { useEffect, useRef, useState } from 'react';
import { Link2 } from 'lucide-react';
import { useGameStore } from '../core/gameStore';
import { type DominoAlert, physiologyEngine } from '../core/physiology';
import { LANGUAGE_META, t } from '../i18n/translations';

const DOMINO_POLL_INTERVAL_MS = 180; // ~5.5 Hz throttled UI polling

function extractPrimaryAlert(alerts: DominoAlert[]): DominoAlert | null {
  if (alerts.length === 0) return null;
  return (
    alerts.find((alert) => alert.severity === 'critical') ?? alerts[0] ?? null
  );
}

function areAlertsEqual(
  a: DominoAlert | null,
  b: DominoAlert | null,
): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return (
    a.id === b.id &&
    a.severity === b.severity &&
    a.messageFa === b.messageFa &&
    a.messageEn === b.messageEn
  );
}

export default function DominoChainBanner() {
  const language = useGameStore((state) => state.language);
  const dir = LANGUAGE_META[language].dir;

  const [primaryAlert, setPrimaryAlert] = useState<DominoAlert | null>(() =>
    extractPrimaryAlert(physiologyEngine.getSnapshot().dominoAlerts),
  );
  const lastPushRef = useRef<number>(0);
  const timeoutRef = useRef<number>(0);
  const latestAlertRef = useRef<DominoAlert | null>(primaryAlert);
  latestAlertRef.current = primaryAlert;

  useEffect(() => {
    const syncNow = () => {
      lastPushRef.current = performance.now();
      const next = extractPrimaryAlert(
        physiologyEngine.getSnapshot().dominoAlerts,
      );
      if (!areAlertsEqual(latestAlertRef.current, next)) {
        latestAlertRef.current = next;
        setPrimaryAlert(next);
      }
    };

    const unsubscribe = physiologyEngine.subscribe(() => {
      const now = performance.now();
      const elapsed = now - lastPushRef.current;

      if (elapsed >= DOMINO_POLL_INTERVAL_MS) {
        if (timeoutRef.current) {
          window.clearTimeout(timeoutRef.current);
          timeoutRef.current = 0;
        }
        syncNow();
      } else if (!timeoutRef.current) {
        timeoutRef.current = window.setTimeout(() => {
          timeoutRef.current = 0;
          syncNow();
        }, DOMINO_POLL_INTERVAL_MS - elapsed);
      }
    });

    return () => {
      unsubscribe();
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
        timeoutRef.current = 0;
      }
    };
  }, []);

  if (!primaryAlert) {
    return null;
  }

  const isCritical = primaryAlert.severity === 'critical';
  const alertMessage =
    language === 'en'
      ? primaryAlert.messageEn ?? primaryAlert.messageFa
      : primaryAlert.messageFa;

  return (
    <div
      dir={dir}
      role="status"
      aria-live="polite"
      className={`pointer-events-none inline-flex max-w-full items-center gap-1.5 overflow-hidden whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md transition-colors duration-200 ${
        isCritical
          ? 'animate-pulse border-rose-500/75 bg-[#190814]/88 text-rose-100 shadow-[0_6px_22px_rgba(244,63,94,0.28)]'
          : 'animate-pulse border-amber-400/70 bg-[#171108]/88 text-amber-100 shadow-[0_6px_22px_rgba(245,158,11,0.22)]'
      }`}
    >
      <Link2
        className={`h-3.5 w-3.5 shrink-0 ${
          isCritical ? 'text-rose-400' : 'text-amber-300'
        }`}
        aria-hidden="true"
      />
      <span
        className={`shrink-0 font-bold ${
          isCritical ? 'text-rose-300' : 'text-amber-300'
        }`}
      >
        {t(language, 'domino.label')}
      </span>
      <span className="truncate">{alertMessage}</span>
    </div>
  );
}
