export interface NativeBridgeHandlers {
  closeTopOverlay: () => boolean;
  returnToMenu: () => void;
  isPlaying: () => boolean;
}

interface CapacitorPluginListenerHandle {
  remove?: () => Promise<void> | void;
}

interface CapacitorAppPlugin {
  addListener?: (
    eventName: 'backButton',
    listenerFunc: (event: { canGoBack?: boolean }) => void,
  ) => Promise<CapacitorPluginListenerHandle> | CapacitorPluginListenerHandle;
  exitApp?: () => Promise<void> | void;
}

interface CapacitorGlobal {
  isNativePlatform?: () => boolean;
  Plugins?: {
    App?: CapacitorAppPlugin;
  };
}

interface WakeLockSentinelLike {
  released?: boolean;
  release: () => Promise<void>;
}

interface NavigatorWithWakeLock {
  wakeLock?: {
    request: (type: 'screen') => Promise<WakeLockSentinelLike>;
  };
}

export function isCapacitorNativePlatform(): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  const cap = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
  try {
    return Boolean(cap?.isNativePlatform?.());
  } catch {
    return false;
  }
}

export function initNativeBridge(handlers: NativeBridgeHandlers): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  let disposed = false;
  let backListenerHandle: CapacitorPluginListenerHandle | null = null;
  let wakeLockSentinel: WakeLockSentinelLike | null = null;
  let lastRootBackAt = 0;
  if (isCapacitorNativePlatform()) {
    document.body.dataset.biopolisNative = '1';
  }

  const acquireWakeLockIfPlaying = async (): Promise<void> => {
    if (disposed || document.hidden || !handlers.isPlaying()) {
      return;
    }
    const nav = navigator as unknown as NavigatorWithWakeLock;
    if (!nav.wakeLock?.request) {
      return;
    }
    if (wakeLockSentinel && !wakeLockSentinel.released) {
      return;
    }
    try {
      wakeLockSentinel = await nav.wakeLock.request('screen');
    } catch {
      // Wake Lock may be unsupported or denied in low-battery/background modes
      wakeLockSentinel = null;
    }
  };

  const releaseWakeLock = async (): Promise<void> => {
    if (!wakeLockSentinel) {
      return;
    }
    const current = wakeLockSentinel;
    wakeLockSentinel = null;
    try {
      await current.release();
    } catch {
      // Ignore release errors
    }
  };

  const syncWakeLockState = (): void => {
    if (disposed) {
      return;
    }
    if (!document.hidden && handlers.isPlaying()) {
      void acquireWakeLockIfPlaying();
    } else {
      void releaseWakeLock();
    }
  };

  const handleVisibilityChange = (): void => {
    syncWakeLockState();
  };

  document.addEventListener('visibilitychange', handleVisibilityChange);
  syncWakeLockState();

  const wakeLockCheckInterval = window.setInterval(() => {
    syncWakeLockState();
  }, 2000);

  // Capacitor Android Hardware Back Button Bridge
  const cap = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
  const appPlugin = cap?.Plugins?.App;

  if (isCapacitorNativePlatform() && appPlugin?.addListener) {
    try {
      const maybePromise = appPlugin.addListener('backButton', () => {
        if (disposed) {
          return;
        }
        // 1. First close any open top-level overlay/modal/drawer
        const closedOverlay = handlers.closeTopOverlay();
        if (closedOverlay) {
          return;
        }
        // 2. If playing or in simulation, pause / return gracefully instead of abruptly killing the app
        if (handlers.isPlaying()) {
          handlers.returnToMenu();
          return;
        }
        // 3. Require double-back within 2 seconds on Start Menu to prevent accidental exit
        const now = Date.now();
        if (now - lastRootBackAt > 2000) {
          lastRootBackAt = now;
          return;
        }
        try {
          void appPlugin.exitApp?.();
        } catch {
          // Ignore exit errors
        }
      });

      void Promise.resolve(maybePromise)
        .then((handle) => {
          if (disposed) {
            void handle?.remove?.();
          } else {
            backListenerHandle = handle ?? null;
          }
        })
        .catch(() => {
          // Ignore listener registration failure on non-native environments
        });
    } catch {
      // Ignore unexpected Capacitor runtime errors
    }
  }

  return () => {
    disposed = true;
    window.clearInterval(wakeLockCheckInterval);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    void releaseWakeLock();
    if (backListenerHandle?.remove) {
      try {
        void backListenerHandle.remove();
      } catch {
        // Ignore removal errors
      }
      backListenerHandle = null;
    }
  };
}
