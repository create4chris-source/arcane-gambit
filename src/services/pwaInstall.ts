interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export interface InstallState {
  canPrompt: boolean;
  installed: boolean;
}

// The browser offers installation once, soon after load, so it is kept here for whichever
// screen shows an Install button later.
let deferredPrompt: BeforeInstallPromptEvent | null = null;
let state: InstallState = {
  canPrompt: false,
  installed:
    typeof window !== 'undefined' &&
    (window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true),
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
    update(e as BeforeInstallPromptEvent, false);
  });
  window.addEventListener('appinstalled', () => update(null, true));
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
