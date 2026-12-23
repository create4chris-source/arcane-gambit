import test from 'node:test';
import assert from 'node:assert/strict';
import { botAcceptsDraw, botThinkMs } from './botPolicy';
import { hasTimeToThink, TIME_CONTROLS } from './clock';

test('a bot never thinks so long that it loses on time', () => {
  for (const start of [60_000, 180_000, 600_000, 1_800_000]) {
    let left = start;
    for (let plies = 0; plies < 400; plies += 2) {
      const spent = botThinkMs(left, plies, () => 0.999);
      assert.ok(spent <= 6000 && spent <= left * 0.12 + 1, `${spent} ms with ${left} ms left`);
      left -= spent;
    }
    assert.ok(left > 0);
  }
});

test('a bot plays the opening faster than the middlegame', () => {
  assert.ok(botThinkMs(180_000, 2, () => 0.9) < botThinkMs(180_000, 30, () => 0.9));
});

test('a bot takes a draw only after a real game, and only when it stands no better', () => {
  assert.equal(botAcceptsDraw(-500, 10), false);
  assert.equal(botAcceptsDraw(-200, 30), true);
  assert.equal(botAcceptsDraw(0, 30), false);
  assert.equal(botAcceptsDraw(0, 80), true);
  assert.equal(botAcceptsDraw(300, 80), false);
});

test('questions about a move are asked only when there is time to answer them', () => {
  assert.equal(hasTimeToThink('none'), true);
  assert.equal(hasTimeToThink('10+0'), true);
  assert.equal(hasTimeToThink('5+3'), false);
  assert.ok(TIME_CONTROLS.length > 0);
});
