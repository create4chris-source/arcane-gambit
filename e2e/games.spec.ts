import { expect, test, type Page } from '@playwright/test';
import { move, myTurn, openApp, square, startBotGame, useFakeRelays } from './helpers';

/** A bot game left unfinished, in a position chosen for the test. */
const saved = (fen: string) => ({
  active_game: {
    fen, pgn: '', mode: 'bot', botId: 'novice', playerColor: 'w', trainingMode: true, openingName: '',
    evalCp: 0, mateIn: null, updatedAt: Date.now(), timeControl: 'none',
    // The app only offers to continue a game that has begun
    moves: [
      {
        ply: 1, color: 'w', san: 'Ke1', uci: 'f1e1', from: 'f1', to: 'e1', piece: 'k', fenBefore: fen, fenAfter: fen, classification: 'good',
        evalBeforeCp: 0, evalAfterCp: 0, cpLoss: 0, accuracy: 100, bestMoveUci: null, bestMoveSan: null, explanation: '',
        isCheck: false, isCheckmate: false, isCastle: false,
      },
    ],
  },
});
/** Whatever Black does here, the king or rook still guards h7, so taking it loses the queen. */
const QUEEN_TRAP = '6kr/p6p/8/8/8/3Q4/8/4K3';

const readGames = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<{ result: string; eloDelta: number }[]>((resolve) => {
        const request = indexedDB.open('arcane_gambit_offline_db', 1);
        request.onsuccess = () => {
          const games = request.result.transaction('kv_store').objectStore('kv_store').get('match_history');
          games.onsuccess = () => resolve(games.result ?? []);
        };
      }),
  );

test('a newcomer says how well they play, and starts against a fair bot', async ({ page }) => {
  await openApp(page);
  await expect(page.getByTestId('level-question')).toBeVisible();
  await page.getByTestId('level-sometimes').click();
  await expect(page.getByTestId('play-bot')).toContainText('Bramwell');
  await expect(page.getByTestId('level-question')).toBeHidden();
  await page.reload();
  await expect(page.getByTestId('play-bot')).toContainText('Bramwell');
  await expect(page.getByTestId('level-question')).toBeHidden();
});

test('a first game: the bot answers a move', async ({ page }) => {
  await openApp(page, { gamesPlayed: 0, elo: 600, levelChosen: true });
  await expect(page.getByTestId('play-bot')).toContainText('Pip');
  await startBotGame(page);
  await move(page, 'e2', 'e4');
  await expect(square(page, 'e4')).toHaveAttribute('aria-label', /white pawn/i);
  await myTurn(page);
});

test('a move that loses the queen is asked about first', async ({ page }) => {
  await openApp(page, {}, saved(`${QUEEN_TRAP} w - - 0 1`));
  await page.getByTestId('resume-saved-match').click();
  await myTurn(page);
  await move(page, 'd3', 'h7');
  await expect(page.getByTestId('safety-prompt')).toBeVisible();
  await page.getByTestId('safety-back').click();
  await expect(square(page, 'd3')).toHaveAttribute('aria-label', /white queen/i);
});

test('a move chosen while the bot thinks is asked about too', async ({ page }) => {
  await openApp(page, { preferences: { instantPremoves: true } }, saved(`${QUEEN_TRAP} b - - 0 1`));
  await page.getByTestId('resume-saved-match').click();
  await expect(square(page, 'd3')).toBeAttached();
  await move(page, 'd3', 'h7');
  await expect(page.getByTestId('safety-prompt')).toBeVisible({ timeout: 15_000 });
  await expect(square(page, 'd3')).toHaveAttribute('aria-label', /white queen/i);
});

test('resigning asks first, counts as a loss, and never leads to a stronger bot', async ({ page }) => {
  await openApp(page, { gamesPlayed: 0, wins: 0, losses: 0, elo: 600, levelChosen: true });
  await startBotGame(page);
  await move(page, 'e2', 'e4');
  await myTurn(page);
  await page.getByTestId('end-game').click();
  await expect(page.getByTestId('end-game')).toHaveText('Really resign?');
  expect(await readGames(page)).toEqual([]);
  await page.getByTestId('end-game').click();
  await expect(page.getByTestId('confirm-dialog')).toContainText('lowers your rating');
  await page.getByTestId('confirm-yes').click();
  await expect(page.getByTestId('game-over-card')).toBeVisible();
  await expect.poll(async () => (await readGames(page)).map((g) => g.result)).toEqual(['loss']);
  expect((await readGames(page))[0].eloDelta).toBeLessThan(0);
  await page.reload();
  await expect(page.getByTestId('play-bot')).toContainText('Pip');
});

test('an unfinished game is still there after the app was closed', async ({ page }) => {
  await openApp(page, {});
  await startBotGame(page);
  await move(page, 'd2', 'd4');
  await myTurn(page);
  await page.reload();
  await page.getByTestId('resume-saved-match').click();
  await expect(square(page, 'd4')).toHaveAttribute('aria-label', /white pawn/i);
  await myTurn(page);
});

test('two phones play a live game', async ({ browser, contextOptions }) => {
  const contexts = [await browser.newContext(contextOptions), await browser.newContext(contextOptions)];
  await useFakeRelays(...contexts);
  const [host, guest] = await Promise.all(contexts.map((c) => c.newPage()));
  await Promise.all([openApp(host, {}), openApp(guest, {})]);
  await host.getByTestId('tab-friends').click();
  await host.getByRole('button', { name: 'Play White' }).click();
  await host.getByTestId('create-live').click();
  await expect(host.getByTestId('live-waiting-card')).toBeVisible();
  const invite = await host.getByTestId('live-share-whatsapp').getAttribute('href');
  const hash = decodeURIComponent(invite ?? '').match(/#live=[\w-]{22}/)?.[0];
  expect(hash).toBeTruthy();
  await guest.goto(`/${hash}`);
  await guest.reload();
  await guest.getByTestId('live-join-button').click();
  await expect(host.getByTestId('live-game-bar')).toBeVisible({ timeout: 20_000 });
  await expect(guest.getByTestId('live-game-bar')).toBeVisible();
  await move(host, 'e2', 'e4');
  await expect(square(guest, 'e4')).toHaveAttribute('aria-label', /white pawn/i);
  await move(guest, 'e7', 'e5');
  await expect(square(host, 'e5')).toHaveAttribute('aria-label', /black pawn/i);
  await guest.getByTestId('live-resign').click();
  await guest.getByTestId('live-resign').click();
  await expect(host.getByTestId('live-game-bar')).toBeHidden();
  await expect(host.getByTestId('live-rematch-bar')).toBeVisible();
  await Promise.all(contexts.map((c) => c.close()));
});

test('a new player sees less, gets a plan they can manage, and can open the rest', async ({ page }) => {
  // 2026-12-23 had a puzzle of the day rated 1567
  await page.clock.setFixedTime(new Date('2026-12-23T12:00:00'));
  await openApp(page, { gamesPlayed: 0, wins: 0, losses: 0, elo: 600, levelChosen: true, puzzleStats: { rating: 600, rated: 0 } });
  await expect(page.getByTestId('segment-tower')).toBeHidden();
  await page.getByTestId('segment-today').click();
  await expect(page.getByTestId('today-puzzles')).toBeVisible();
  await expect(page.getByTestId('today-mistake')).toBeHidden();
  await page.evaluate(() => localStorage.setItem('arcane_language_choice', 'es'));
  await page.reload();
  await page.getByTestId('tab-puzzles').click();
  await expect(page.getByText('Es más difícil que tu nivel')).toBeVisible();
  await page.getByTestId('show-all').click();
  await expect(page.getByTestId('segment-rush')).toBeVisible();
  await page.getByTestId('tab-play').click();
  await expect(page.getByTestId('segment-tower')).toBeVisible();
  await expect(page.getByTestId('show-all')).toBeHidden();
  await page.getByTestId('tab-friends').click();
  await expect(page.getByTestId('create-live')).toBeVisible();
  await expect(page.getByTestId('find-opponent')).toBeHidden();
});
