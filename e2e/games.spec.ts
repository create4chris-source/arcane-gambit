import { expect, test, type Page } from '@playwright/test';
import { Chess } from 'chess.js';
import { ENDGAME_DOJO_DRILLS } from '../src/chess/dojo';
import { getDailyPuzzleForDate, getLocalDateKey, loadPuzzlePack } from '../src/chess/puzzles';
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
      new Promise<{ mode: string; result: string; resultReason: string; eloDelta: number; unrated?: boolean }[]>((resolve) => {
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
  await expect(page.getByTestId('confirm-dialog')).toContainText('lowers your rating');
  await page.getByRole('button', { name: 'Keep playing' }).click();
  await expect(page.getByTestId('confirm-dialog')).toBeHidden();
  expect(await readGames(page)).toEqual([]);
  await page.getByTestId('end-game').click();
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
  await expect(guest.getByTestId('live-resign')).toHaveText('Tap to confirm');
  // One slip in the menu never ends the game
  await guest.getByTestId('open-menu').click();
  await guest.getByTestId('menu-resign').click();
  await expect(guest.getByTestId('confirm-dialog')).toContainText('It counts as a loss');
  await expect(guest.getByTestId('live-game-bar')).toBeVisible();
  await guest.getByTestId('confirm-yes').click();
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

test('a checkmate is a win: the rating goes up and the bot counts as beaten', async ({ page }) => {
  await openApp(page, { elo: 600, wins: 0 }, saved('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1'));
  await page.getByTestId('resume-saved-match').click();
  await myTurn(page);
  await move(page, 'a1', 'a8');
  await expect(page.getByTestId('game-over-card')).toBeVisible({ timeout: 15_000 });
  const [game] = await readGames(page);
  expect(game.result).toBe('win');
  expect(game.eloDelta).toBeGreaterThan(0);
  await page.reload();
  await expect(page.getByText('Beaten')).toBeVisible();
});

test('the puzzle of the day is solved by tapping its moves', async ({ page }) => {
  await loadPuzzlePack();
  const day = new Date('2026-12-23T12:00:00');
  const puzzle = getDailyPuzzleForDate(getLocalDateKey(day));
  await page.clock.setSystemTime(day);
  await openApp(page, { puzzleStats: { rating: 1400, rated: 20 } });
  await page.getByTestId('tab-puzzles').click();
  await page.getByTestId('daily-puzzle').click();
  // Its moves alternate between the player and the answers of the app
  for (let i = 0; i < puzzle.solutionUci.length; i += 2) {
    const uci = puzzle.solutionUci[i];
    if (i > 0) {
      const answer = puzzle.solutionUci[i - 1].slice(2, 4);
      await expect(square(page, answer)).not.toHaveAttribute('aria-label', /empty/i);
      await page.waitForTimeout(1200);
    } else await page.waitForTimeout(1500);
    await move(page, uci.slice(0, 2), uci.slice(2, 4));
  }
  await expect(page.getByTestId('puzzle-solved-card')).toBeVisible({ timeout: 15_000 });
});

test('an ending can be played against the engine', async ({ page }) => {
  const drill = ENDGAME_DOJO_DRILLS[0];
  await openApp(page, { gamesPlayed: 9 });
  await page.getByTestId('tab-learn').click();
  await page.getByTestId('segment-endgames').click();
  await page.getByTestId(`drill-${drill.id}`).click();
  await expect(page.getByTestId('dojo-banner')).toBeVisible();
  const [first] = new Chess(drill.fen).moves({ verbose: true }).filter((m) => m.piece === 'k');
  await move(page, first.from, first.to);
  await expect(square(page, first.to)).toHaveAttribute('aria-label', /king/i);
});

test('two people share one phone: the names, the winner and the review are right', async ({ page }) => {
  await openApp(page, { rivals: [] });
  await page.getByTestId('tab-friends').click();
  await page.getByTestId('segment-phone').click();
  await page.getByTestId('start-same-phone').click();
  for (const [from, to] of [['f2', 'f3'], ['e7', 'e5'], ['g2', 'g4'], ['d8', 'h4']]) {
    await move(page, from, to);
    await expect(square(page, from)).toHaveAttribute('aria-label', /empty/i);
  }
  await expect(page.getByTestId('game-over-card')).toBeVisible({ timeout: 15_000 });
  const [game] = await readGames(page);
  expect(game.mode).toBe('pass_and_play');
  expect(game.result).toBe('loss'); // counted from White's side
  expect(game.resultReason).toMatch(/^Checkmate\. .+ wins/);
});

test('rewind takes the last turn back and leaves the game unrated', async ({ page }) => {
  await openApp(page, { preferences: { trainingMode: true } }, saved('6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1'));
  await page.getByTestId('resume-saved-match').click();
  await myTurn(page);
  await move(page, 'a1', 'a2');
  await expect(square(page, 'a2')).toHaveAttribute('aria-label', /rook/i);
  await myTurn(page);
  await page.getByRole('button', { name: /take back|rewind|undo/i }).first().click();
  await expect(square(page, 'a1')).toHaveAttribute('aria-label', /rook/i);
  await myTurn(page);
  await move(page, 'a1', 'a8');
  await expect(page.getByTestId('game-over-card')).toBeVisible({ timeout: 15_000 });
  const [game] = await readGames(page);
  expect(game.unrated).toBe(true);
  expect(game.eloDelta).toBe(0);
});

test('the Back button leaves a lesson for the home screen', async ({ page }) => {
  await openApp(page, { gamesPlayed: 9 });
  await page.getByTestId('tab-learn').click();
  await page.getByTestId('segment-traps').click();
  await page.getByTestId('next-lesson').click();
  await expect(page.getByTestId('grimoire-banner')).toBeVisible();
  await page.goBack();
  await expect(page.getByTestId('home')).toBeVisible();
});

test('the page runs only its own code and contacts only known servers', async ({ page }) => {
  const refused: string[] = [];
  page.on('console', (message) => {
    if (message.text().includes('Content Security Policy')) refused.push(message.text());
  });
  await openApp(page, { preferences: { viewMode: '3d' } });
  await startBotGame(page);
  await move(page, 'e2', 'e4');
  await myTurn(page);
  expect(refused, 'a game needs nothing that is blocked').toEqual([]);

  const attack = await page.evaluate(async () => {
    const image = document.createElement('div');
    image.innerHTML = '<img src="data:," onerror="window.hacked = true">';
    const script = document.createElement('script');
    script.textContent = 'window.hacked = true';
    document.body.append(image, script);
    const sent = await fetch('https://example.com/').then(() => true, () => false);
    await new Promise((resolve) => setTimeout(resolve, 300));
    return { hacked: 'hacked' in window, sent };
  });
  expect(attack).toEqual({ hacked: false, sent: false });
  expect(refused.some((text) => text.includes('example.com')), 'it was the policy that stopped the request').toBe(true);
});
