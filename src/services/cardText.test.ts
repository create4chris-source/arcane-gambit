import assert from 'node:assert/strict';
import test from 'node:test';
import { fitText, wrapText } from './cardText';

/** A canvas where every letter is half as wide as the text is high. */
const fakeCanvas = () => {
  const ctx = {
    font: '700 20px x',
    measureText: (text: string) => ({ width: text.length * Number(ctx.font.match(/(\d+)px/)![1]) * 0.5 }),
  };
  return ctx as unknown as CanvasRenderingContext2D;
};

test('a long name is written smaller, and only cut when it would be too small to read', () => {
  const ctx = fakeCanvas();
  const font = (size: number) => `700 ${size}px x`;
  assert.equal(fitText(ctx, 'Pip', 340, 38, 26, font), 'Pip');
  assert.equal(ctx.font, font(38));
  assert.equal(fitText(ctx, 'Bramwell Stonehand', 325, 38, 26, font), 'Bramwell Stonehand');
  assert.ok(ctx.measureText('Bramwell Stonehand').width <= 325);
  const cut = fitText(ctx, 'Floor 5 · Archivist Lyra Thorne', 325, 38, 26, font);
  assert.match(cut, /^Floor 5 · Archivist.*…$/);
  assert.ok(ctx.measureText(cut).width <= 325);
});

test('wrapped text keeps every word that fits on the last line', () => {
  const ctx = fakeCanvas(); // 10 pixels a letter
  assert.deepEqual(wrapText(ctx, 'one two three four five six', 140, 2), ['one two three', 'four five six']);
  assert.deepEqual(wrapText(ctx, 'one two three four five six seven', 140, 2), ['one two three', 'four five six…']);
  assert.deepEqual(wrapText(ctx, 'short', 140, 2), ['short']);
});
