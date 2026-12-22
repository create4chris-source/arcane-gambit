import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { parseBackup } from './backup';
import { compareVersions, CURRENT_RELEASE, releasesAfter } from './releases';
import { DEFAULT_PROFILE } from './storage';

test('the newest release notes match the app version', () => {
  const { version } = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  assert.equal(CURRENT_RELEASE.version, version);
});

test('versions compare by number and only newer notes are offered', () => {
  assert.ok(compareVersions('1.10.0', '1.9.5') > 0);
  assert.equal(compareVersions('1.3', '1.3.0'), 0);
  const notes = [
    { version: '1.5.0', title: 'b', changes: ['x'] },
    { version: '1.4.0', title: 'a', changes: ['y'] },
    { version: '1.3.0', title: 'now', changes: [] },
    { version: 7 },
  ];
  assert.deepEqual(releasesAfter(notes, '1.3.0').map((r) => r.version), ['1.5.0', '1.4.0']);
  assert.deepEqual(releasesAfter({ nope: true }, '1.3.0'), []);
});

const backup = (over: object) =>
  JSON.stringify({
    app: 'arcane-gambit',
    format: 1,
    savedAt: '2026-12-22T00:00:00.000Z',
    profile: { ...DEFAULT_PROFILE, elo: 1307 },
    history: [],
    activeGame: null,
    ...over,
  });

test('a backup keeps the player rating and drops damaged parts', () => {
  assert.equal(parseBackup(backup({})).profile.elo, 1307);
  const damaged = parseBackup(
    backup({
      profile: { ...DEFAULT_PROFILE, elo: 1307, eloHistory: 'oops', preferences: null },
      history: [{ id: 1 }, null],
      activeGame: { fen: 3 },
    }),
  );
  assert.deepEqual(damaged.profile.eloHistory, DEFAULT_PROFILE.eloHistory);
  assert.deepEqual(damaged.profile.preferences, DEFAULT_PROFILE.preferences);
  assert.deepEqual(damaged.history, []);
  assert.equal(damaged.activeGame, null);
});

test('other files are refused with a clear reason', () => {
  assert.throws(() => parseBackup('not json'), /not an Arcane Gambit backup/);
  assert.throws(() => parseBackup('{"app":"other"}'), /not an Arcane Gambit backup/);
  assert.throws(() => parseBackup(backup({ format: 9 })), /newer version/);
  assert.throws(() => parseBackup(backup({ profile: { elo: 'x' } })), /damaged/);
});
