import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Mark native Capacitor runtime early so CSS can disable expensive backdrop blur on budget Android GPUs
const isNative = (() => {
  try {
    const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
    return Boolean(cap?.isNativePlatform?.());
  } catch {
    return false;
  }
})();

if (typeof document !== 'undefined' && isNative) {
  document.body.dataset.biopolisNative = '1';
}

// Register lightweight offline Service Worker ONLY on web/PWA (never inside native Capacitor APK)
if (typeof window !== 'undefined' && !isNative && 'serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
  window.addEventListener(
    'load',
    () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Offline SW optional in restricted contexts
      });
    },
    { once: true },
  );
}

createRoot(document.getElementById('root')!).render(<App />);
