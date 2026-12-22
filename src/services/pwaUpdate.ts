import { CURRENT_RELEASE, compareVersions, releasesAfter, type Release } from './releases';

const UPDATE_CHECK_INTERVAL_MS = 60_000;
const UPDATE_CHECK_TIMEOUT_MS = 20_000;
const ENGINE_CACHE_DELAY_MS = 20_000;
/** Must match the runtime cache name in vite.config.ts. */
const ENGINE_CACHE = 'stockfish-19';
const ENGINE_FILES = ['engine/stockfish-19-lite-single.js', 'engine/stockfish-19-lite-single.wasm'];
/** Tells public/sw-update.js that this version asks the player before updating. */
const PROMPT_CACHE = 'update-prompt';
const SEEN_VERSION_KEY = 'arcane_gambit_seen_version';

export interface UpdateState {
  /** 'ready' means downloaded and waiting for the player to restart. */
  status: 'idle' | 'ready';
  /** What the waiting version brings. Empty when it has no release notes. */
  releases: Release[];
}

let started = false;
let offlineReady = false;
let restarting = false;
let registration: ServiceWorkerRegistration | null = null;
let state: UpdateState = { status: 'idle', releases: [] };
const offlineListeners = new Set<() => void>();
const updateListeners = new Set<() => void>();

function markOfflineReady(): void {
  offlineReady = true;
  for (const listener of offlineListeners) listener();
}

async function markUpdateReady(): Promise<void> {
  let releases: Release[] = [];
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}releases.json`, { cache: 'no-store' });
    releases = releasesAfter(await res.json(), CURRENT_RELEASE.version);
  } catch {
    // Offline: the update can still be offered, just without its notes
  }
  state = { status: 'ready', releases };
  for (const listener of updateListeners) listener();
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

async function start(): Promise<void> {
  if (started || !import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  started = true;
  const worker = navigator.serviceWorker;
  let controlled = Boolean(worker.controller);
  worker.addEventListener('controllerchange', () => {
    if (!controlled) {
      controlled = true; // first install taking over, not an update
      return;
    }
    if (restarting) window.location.reload();
    else reloadOnTitleScreen(); // updated from another tab
  });

  try {
    await caches.open(PROMPT_CACHE);
    const reg = await worker.register(`${import.meta.env.BASE_URL}sw.js`, {
      scope: import.meta.env.BASE_URL,
      updateViaCache: 'none',
    });
    registration = reg;
    if (reg.active) markOfflineReady();
    if (reg.waiting && worker.controller) void markUpdateReady();

    const watch = (incoming: ServiceWorker | null) => {
      incoming?.addEventListener('statechange', () => {
        if (incoming.state !== 'installed') return;
        markOfflineReady();
        if (worker.controller) void markUpdateReady();
      });
    };
    watch(reg.installing);
    reg.addEventListener('updatefound', () => watch(reg.installing));

    // An installed app is usually resumed, not reloaded, so the browser never checks by itself
    let lastCheck = Date.now();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible') return;
      if (Date.now() - lastCheck < UPDATE_CHECK_INTERVAL_MS) return;
      lastCheck = Date.now();
      reg.update().catch(() => {});
    });
    window.setTimeout(() => void cacheEngine(), ENGINE_CACHE_DELAY_MS);
  } catch {
    // Service workers are unavailable in some browsers and private windows
  }
}

/** Starts the service worker once and reports when the app can run offline. */
export function watchOfflineReady(onReady: () => void): () => void {
  offlineListeners.add(onReady);
  void start();
  if (offlineReady) onReady();
  return () => {
    offlineListeners.delete(onReady);
  };
}

export function subscribeUpdateState(listener: () => void): () => void {
  updateListeners.add(listener);
  return () => {
    updateListeners.delete(listener);
  };
}

export function getUpdateState(): UpdateState {
  return state;
}

/** Restarts into the downloaded version. */
export function applyUpdate(): void {
  if (state.releases[0]) markVersionSeen(state.releases[0].version);
  restarting = true;
  const waiting = registration?.waiting;
  if (waiting) waiting.postMessage({ type: 'SKIP_WAITING' });
  else window.location.reload();
}

export function markVersionSeen(version: string = CURRENT_RELEASE.version): void {
  try {
    localStorage.setItem(SEEN_VERSION_KEY, version);
  } catch {
    // Storage is blocked: the notes may show again, which is harmless
  }
}

/** True when a returning player is on a version whose notes they have not seen. */
export function hasUnseenRelease(isReturningPlayer: boolean): boolean {
  try {
    const seen = localStorage.getItem(SEEN_VERSION_KEY);
    if (seen === null) return isReturningPlayer;
    return compareVersions(CURRENT_RELEASE.version, seen) > 0;
  } catch {
    return false;
  }
}

export type UpdateCheckResult = 'current' | 'updating' | 'failed' | 'unreachable' | 'unsupported';

/** Asks the server for a new version now. `onFailed` runs if a download starts but cannot finish. */
export async function checkForUpdate(onFailed: () => void): Promise<UpdateCheckResult> {
  const reg = registration;
  if (!reg) return 'unsupported';
  try {
    await Promise.race([
      reg.update(),
      new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Update check timed out')), UPDATE_CHECK_TIMEOUT_MS);
      }),
    ]);
  } catch {
    return 'unreachable';
  }
  const incoming = reg.installing;
  if (!incoming) return reg.waiting ? 'updating' : 'current';
  incoming.addEventListener('statechange', () => {
    if (incoming.state === 'redundant') onFailed();
  });
  return 'updating';
}
