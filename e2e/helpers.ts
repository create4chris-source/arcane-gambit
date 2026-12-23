import { expect, type BrowserContext, type Page } from '@playwright/test';

type Stored = Record<string, unknown>;

/** Opens the app. With `profile`, as someone who has used it before. The flat board is much faster to draw here. */
export async function openApp(page: Page, profile?: Stored, stored: Stored = {}): Promise<void> {
  await page.goto('/');
  await expect(page.getByTestId('home')).toBeVisible();
  if (!profile) return;
  const { preferences, ...rest } = profile;
  const values = {
    profile: { displayName: 'You', elo: 1000, gamesPlayed: 5, wins: 2, draws: 0, losses: 3, ...rest, preferences: { viewMode: '2d', ...(preferences as Stored) } },
    ...stored,
  };
  await page.evaluate(
    (entries) =>
      new Promise<void>((resolve, reject) => {
        const request = indexedDB.open('arcane_gambit_offline_db', 1);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const tx = request.result.transaction('kv_store', 'readwrite');
          for (const [key, value] of entries) tx.objectStore('kv_store').put(value, key);
          tx.oncomplete = () => {
            for (const key of Object.keys(localStorage)) if (key.startsWith('arcane_gambit_v1_')) localStorage.removeItem(key);
            resolve();
          };
        };
      }),
    Object.entries(values),
  );
  await page.reload();
  await expect(page.getByTestId('home')).toBeVisible();
}

/** The squares are real buttons on both boards: behind the picture in 3D, on the board itself in 2D. */
export const square = (page: Page, name: string) => page.locator(`[data-square="${name}"], [data-key-square="${name}"]`).first();

export async function move(page: Page, from: string, to: string): Promise<void> {
  await square(page, from).dispatchEvent('click');
  await square(page, to).dispatchEvent('click');
}

export const myTurn = (page: Page) => expect(page.getByText('Your move', { exact: true })).toBeVisible({ timeout: 15_000 });

export async function startBotGame(page: Page): Promise<void> {
  await page.getByTestId('play-bot').click();
  await page.getByTestId('start-game').click();
  await expect(square(page, 'e2')).toBeAttached();
}

/** Stands in for the public relays, so that the test needs no internet. It passes every message to everyone else. */
export async function useFakeRelays(...contexts: BrowserContext[]): Promise<void> {
  const rooms = new Map<string, Set<(event: unknown) => void>>();
  for (const context of contexts) {
    await context.routeWebSocket(/^wss:/, (socket) => {
      const room = rooms.get(socket.url()) ?? new Set();
      rooms.set(socket.url(), room);
      const pass = (event: unknown) => socket.send(JSON.stringify(['EVENT', 'game', event]));
      room.add(pass);
      socket.onMessage((text) => {
        const [type, event] = JSON.parse(String(text));
        if (type !== 'EVENT') return;
        socket.send(JSON.stringify(['OK', event.id, true, '']));
        for (const other of room) if (other !== pass) other(event);
      });
      socket.onClose(() => room.delete(pass));
    });
  }
}
