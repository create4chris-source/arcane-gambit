// Screenshots of the built app at phone size. Usage: node shoot.mjs [--tap "Button name"]...
import { mkdirSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { preview } from 'vite';
import { cutOff } from '../../../../e2e/cut-off.mjs';

const args = process.argv.slice(2);
const taps = [];
for (let i = 0; i < args.length; i += 2) {
  if (args[i] !== '--tap' || !args[i + 1]) {
    console.error('Usage: node shoot.mjs [--tap "Button name"]...');
    process.exit(2);
  }
  taps.push(args[i + 1]);
}

const out = '.phone-check';
mkdirSync(out, { recursive: true });
const name = taps.join('-').toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'home';
const server = await preview({ preview: { port: 4180 }, logLevel: 'error' });
const browser = await chromium.launch();
let failed = false;

try {
  for (const [label, width, height] of [['upright', 360, 740], ['sideways', 740, 360]]) {
    const page = await browser.newPage({
      viewport: { width, height }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, serviceWorkers: 'block',
    });
    page.setDefaultTimeout(15_000);
    page.on('pageerror', (error) => {
      failed = true;
      console.log(`${label}: page error: ${error.message}`);
    });
    await page.goto(server.resolvedUrls.local[0]);
    for (const tap of taps) {
      // An exact name wins, so "Play" is the tab and not "Play White"
      const find = (exact) => page.getByRole('button', { name: tap, exact }).or(page.getByRole('tab', { name: tap, exact }));
      await find(false).first().waitFor();
      await ((await find(true).count()) ? find(true) : find(false)).first().tap();
    }
    await page.waitForTimeout(2500); // let the 3D board and animations settle
    const file = `${out}/${name}-${label}.png`;
    await page.screenshot({ path: file });
    const cut = await page.evaluate(cutOff);
    if (cut.length) failed = true;
    console.log(`${file}${cut.length ? `: cut off: ${cut.join(', ')}` : ''}`);
    await page.close();
  }
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
