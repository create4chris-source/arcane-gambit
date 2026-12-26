import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PUSH_RELAYS } from '../live/push';
import { RELAY_URLS, SPARE_RELAY_URLS } from '../live/relay';
import { STORE_URLS } from '../live/relayStore';
import { CONTENT_POLICY } from './contentPolicy';
import { BOARD_SERVER } from './leaderboard';

test('the page may contact every server the app uses, and no others', () => {
  const allowed = CONTENT_POLICY.match(/connect-src 'self' ([^;]+)/)![1].split(' ');
  const used = [...RELAY_URLS, ...SPARE_RELAY_URLS, ...STORE_URLS, ...PUSH_RELAYS, BOARD_SERVER].map((url) => {
    const { protocol, host } = new URL(url);
    return `${protocol}//${host}`;
  });
  assert.deepEqual(allowed.sort(), [...new Set(used)].sort());
});
