interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export interface InstallState {
  canPrompt: boolean;
  installed: boolean;
}

/** Where the app is open, which decides how it gets onto the phone. */
export type InstallPlace = 'ios' | 'inApp' | 'browser';

export function findInstallPlace(userAgent: string, touchPoints = 0): InstallPlace {
  if (/FBAN|FBAV|FB_IAB|Instagram|musical_ly|BytedanceWebview|Snapchat|; wv\)/i.test(userAgent)) return 'inApp';
  // An iPad calls itself a Mac, but no Mac has a touch screen
  if (/iPhone|iPad|iPod/i.test(userAgent) || (/Macintosh/i.test(userAgent) && touchPoints > 1)) return 'ios';
  return 'browser';
}

// Remembers an installation, for when the site is opened in the browser again
const INSTALLED_KEY = 'arcane_app_installed';
function wasInstalled(): boolean {
  try {
    return localStorage.getItem(INSTALLED_KEY) === '1';
  } catch {
    return false;
  }
}
function rememberInstalled(installed: boolean): void {
  try {
    if (installed) localStorage.setItem(INSTALLED_KEY, '1');
    else localStorage.removeItem(INSTALLED_KEY);
  } catch {
    // only known for this visit
  }
}

// The browser offers installation once, soon after load, so it is kept here for whichever
// screen shows an Install button later.
let deferredPrompt: BeforeInstallPromptEvent | null = null;
let state: InstallState = {
  canPrompt: false,
  installed:
    typeof window !== 'undefined' &&
    (window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
      wasInstalled()),
};
const listeners = new Set<() => void>();

function update(prompt: BeforeInstallPromptEvent | null, installed: boolean): void {
  deferredPrompt = prompt;
  state = { canPrompt: prompt !== null, installed };
  for (const listener of listeners) listener();
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    // Only offered while the app is not installed, so this also notices that it was removed
    rememberInstalled(false);
    update(e as BeforeInstallPromptEvent, false);
  });
  window.addEventListener('appinstalled', () => {
    rememberInstalled(true);
    update(null, true);
  });
}

export function subscribeInstallState(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getInstallState(): InstallState {
  return state;
}

/** Opens the browser's install prompt. Resolves to false when it has none to show. */
export async function promptInstall(): Promise<boolean> {
  const prompt = deferredPrompt;
  if (!prompt) return false;
  await prompt.prompt();
  const { outcome } = await prompt.userChoice;
  // A prompt can only be used once; the browser sends a new event if it can be offered again
  update(null, outcome === 'accepted');
  return true;
}
