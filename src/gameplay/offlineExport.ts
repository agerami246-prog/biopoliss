// Offline Export Utility — Safe for Desktop Web, Mobile PWA & Android Capacitor WebView
// Avoids silent <a download> failures inside Android WebView by falling back to Web Share API.

export async function exportOfflineDataUrlPng(dataUrl: string, filename: string, title: string): Promise<boolean> {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;

  // Prefer native Share Sheet on mobile WebView / Capacitor when supported
  try {
    const nav = navigator as Navigator & {
      canShare?: (data: ShareData) => boolean;
      share?: (data: ShareData) => Promise<void>;
    };
    const isTouchMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (isTouchMobile && typeof nav.share === 'function' && typeof fetch === 'function') {
      const res = await fetch(dataUrl);
      const blob = await res.blob();
      const file = new File([blob], filename, { type: 'image/png' });
      if (!nav.canShare || nav.canShare({ files: [file] })) {
        await nav.share({ title, files: [file] });
        return true;
      }
    }
  } catch {
    // Fall through cleanly to anchor download
  }

  try {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return true;
  } catch {
    return false;
  }
}

export async function exportOfflineTextFile(
  content: string,
  filename: string,
  mimeType: string,
  title: string,
): Promise<boolean> {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;

  try {
    const nav = navigator as Navigator & {
      canShare?: (data: ShareData) => boolean;
      share?: (data: ShareData) => Promise<void>;
    };
    const isTouchMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    if (isTouchMobile && typeof nav.share === 'function') {
      const blob = new Blob([content], { type: mimeType });
      const file = new File([blob], filename, { type: mimeType });
      if (!nav.canShare || nav.canShare({ files: [file] })) {
        await nav.share({ title, files: [file] });
        return true;
      }
    }
  } catch {
    // Fall through to Blob download
  }

  try {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}
