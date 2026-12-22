import { expect, test, type Page } from '@playwright/test';
import { cutOff } from './cut-off.mjs';

const TABS = ['Play', 'Puzzles', 'Learn', 'Friends', 'You'];

let crashes: string[];

test.beforeEach(async ({ page }) => {
  crashes = [];
  page.on('pageerror', (error) => crashes.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
});

test.afterEach(() => {
  expect(crashes, 'errors thrown by the page').toEqual([]);
});

const openTab = (page: Page, name: string) =>
  page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name }).tap();

async function startBotGame(page: Page) {
  await page.getByRole('button', { name: /^Play against Pip/ }).tap();
  await expect(page.getByRole('navigation', { name: 'Game controls' })).toBeVisible();
}

const square = (page: Page, name: string) => page.locator(`button[data-square="${name}"]`);

/** Black pieces still on the squares they started from. */
const blackAtHome = (page: Page) =>
  page.locator('button[data-square$="7"][aria-label*="Black"], button[data-square$="8"][aria-label*="Black"]').count();

test('every page fits a 360px screen', async ({ page }) => {
  for (const tab of TABS) {
    await openTab(page, tab);
    const sections = page.getByRole('tablist', { name: tab }).getByRole('tab');
    for (let i = 0; i < Math.max(await sections.count(), 1); i++) {
      if (await sections.count()) {
        await sections.nth(i).tap();
        await expect(sections.nth(i)).toHaveAttribute('aria-selected', 'true');
      }
      await expect.poll(() => page.evaluate(cutOff), { message: `cut off in ${tab}, section ${i + 1}` }).toEqual([]);
    }
  }
});

test('a move on the flat board gets a reply from the bot', async ({ page }) => {
  await startBotGame(page);
  await page.getByRole('button', { name: 'Switch to the flat board' }).tap();
  await expect(square(page, 'e2')).toHaveAccessibleName(/White pawn/);

  await square(page, 'e2').tap();
  await expect(square(page, 'e4')).toHaveAccessibleName(/can move here/);
  await square(page, 'e4').tap();

  await expect(square(page, 'e4')).toHaveAccessibleName(/White pawn/);
  await expect(square(page, 'e2')).toHaveAccessibleName(/empty/);
  await expect.poll(() => blackAtHome(page), { message: 'the bot moves' }).toBe(15);
});

test('the 3D board draws and plays a move', async ({ page }) => {
  await startBotGame(page);
  const canvas = page.locator('canvas').first();
  await expect(canvas).toBeVisible();
  // A blank canvas compresses to almost nothing
  await expect.poll(async () => (await canvas.screenshot()).length, { message: 'the board is drawn' }).toBeGreaterThan(60_000);

  const cell = (name: string) => page.getByRole('gridcell', { name: new RegExp(`^${name}, `) });
  await cell('e2').focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await expect(cell('e4')).toHaveAccessibleName(/White pawn/);
});

test('the game controls stay on screen with the phone sideways', async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 360 });
  await startBotGame(page);
  await expect(page.getByRole('button', { name: 'Open the game menu' })).toBeInViewport({ ratio: 1 });
});

test('progress survives closing the app', async ({ page }) => {
  await openTab(page, 'You');
  const name = page.getByRole('textbox', { name: 'Your name' });
  await name.fill('Ada');
  await name.blur();
  await page.waitForFunction(() => Object.values(localStorage).some((value) => value.includes('Ada')));
  await page.reload();
  await openTab(page, 'You');
  await expect(name).toHaveValue('Ada');
});

test('the app opens without a connection', async ({ page, context }) => {
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('button', { name: /^Play against Pip/ })).toBeVisible();
});
