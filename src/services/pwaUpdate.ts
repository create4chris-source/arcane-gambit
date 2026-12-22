import { registerSW } from 'virtual:pwa-register';

const UPDATE_CHECK_INTERVAL_MS = 60_000;
const ENGINE_CACHE_DELAY_MS = 20_000;
/** Must match the runtime cache name in vite.config.ts. */
const ENGINE_CACHE = 'stockfish-19';
const ENGINE_FILES = ['engine/stockfish-19-lite-single.js', 'engine/stockfish-19-lite-single.wasm'];

let started = false;
let offlineReady = false;
const listeners = new Set<() => void>();

function markOfflineReady(): void {
  offlineReady = true;
  for (const listener of listeners) listener();
}

/** Reloads into the new version, waiting for the title screen so a game is never interrupted. */
function reloadOnTitleScreen(): void {
  const onTitle = () => document.body.dataset.state === 'title';
  if (onTitle()) {
    window.location.reload();
    return;
  }
  const observer = new MutationObserver(() => {
    if (!onTitle()) return;
    observer.disconnect();
    window.location.reload();
  });
  observer.observe(document.body, { attributes: true, attributeFilter: ['data-state'] });
}

/** Saves the engine for offline play on a first visit, before the service worker handles requests. */
async function cacheEngine(): Promise<void> {
  try {
    const cache = await caches.open(ENGINE_CACHE);
    for (const file of ENGINE_FILES) {
      const url = `${import.meta.env.BASE_URL}${file}`;
      if (!(await cache.match(url))) await cache.add(url);
    }
  } catch {
    // Offline or out of space: the built-in engine still works, and the next launch tries again
  }
}

function start(): void {
  if (started) return;
  started = true;
  try {
    registerSW({
      immediate: true,
      onNeedReload: reloadOnTitleScreen,
      onOfflineReady: markOfflineReady,
      onRegisteredSW(_swUrl, reg) {
        if (!reg) return;
        if (reg.active || reg.installing || reg.waiting) markOfflineReady();
        // An installed app is usually resumed, not reloaded, so the browser never checks by itself
        let lastCheck = Date.now();
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState !== 'visible') return;
          if (Date.now() - lastCheck < UPDATE_CHECK_INTERVAL_MS) return;
          lastCheck = Date.now();
          reg.update().catch(() => {});
        });
        window.setTimeout(() => void cacheEngine(), ENGINE_CACHE_DELAY_MS);
      },
    });
  } catch {
    // Service workers are unavailable in some sandboxes
  }
}

/** Starts the service worker once and reports when the app can run offline. */
export function watchOfflineReady(onReady: () => void): () => void {
  listeners.add(onReady);
  start();
  if (offlineReady) onReady();
  return () => {
    listeners.delete(onReady);
  };
}
