import assert from 'node:assert/strict';
import { test } from 'node:test';
import { evaluatePlayedMove } from './engine';
import { parseImportedGame, reviewImportedGame } from './importGame';

const CHESS_COM = `[Event "Live Chess"]
[Site "Chess.com"]
[White "ada"]
[Black "bola"]
[Result "1-0"]
[TimeControl "600"]

1. e4 {[%clk 0:09:58.1]} 1... e5 {[%clk 0:09:55]} 2. Bc4 {[%clk 0:09:50]} 2... Nc6 {[%clk 0:09:51]} 3. Qh5 {[%clk 0:09:44]} 3... Nf6 {[%clk 0:09:40]} 4. Qxf7# {[%clk 0:09:41]} 1-0`;

const LICHESS = `[Event "Rated Blitz game"]
[Site "https://lichess.org/abcdefgh"]
[White "chidi"]
[Black "dayo"]
[Result "0-1"]

1. d4 { [%eval 0.2] [%clk 0:03:00] } 1... d5 { [%eval 0.2] } 2. c4 $1 (2. Nf3 Nf6 3. e3) 2... e6 0-1`;

test('reads a Chess.com game with clock notes', () => {
  const game = parseImportedGame(CHESS_COM);
  assert.equal(game.moves.length, 7);
  assert.equal(game.result, 'win');
  assert.equal(game.resultReason, 'Checkmate · ada wins');
});

test('reads a Lichess game with evaluations and a side line', () => {
  const game = parseImportedGame(LICHESS);
  assert.deepEqual(game.moves.map((m) => m.san), ['d4', 'd5', 'c4', 'e6']);
  assert.equal(game.result, 'loss');
  assert.equal(game.blackName, 'dayo');
});

test('takes the first game from a file with several, and plain moves without headers', () => {
  assert.equal(parseImportedGame(`${CHESS_COM}\n\n${LICHESS}`).whiteName, 'ada');
  const bare = parseImportedGame('1. e4 e5 2. Nf3');
  assert.equal(bare.moves.length, 3);
  assert.equal(bare.resultReason, 'Unfinished game');
});

test('explains input it cannot use', () => {
  assert.throws(() => parseImportedGame('  '), /Paste a game/);
  assert.throws(() => parseImportedGame('https://www.chess.com/game/live/123'), /That is a link/);
  assert.throws(() => parseImportedGame('1. e4 e5 2. Ke4'), /Could not read/);
  assert.throws(() => parseImportedGame('hello there'), /Could not read|no moves/);
});

test('grades every move and can be cancelled', async () => {
  const game = parseImportedGame(CHESS_COM);
  const evaluate = async (a: string, b: string, c: string, d: string[]) => evaluatePlayedMove(a, b, c, d);
  const seen: number[] = [];
  const summary = await reviewImportedGame(game, 'b', evaluate, (done) => seen.push(done), () => false);
  assert.equal(summary?.moves.length, 7);
  assert.equal(summary?.botName, 'ada');
  assert.equal(summary?.moves[6].isCheckmate, true);
  assert.equal(summary?.eloDelta, 0);
  assert.deepEqual(seen, [1, 2, 3, 4, 5, 6, 7]);
  assert.equal(await reviewImportedGame(game, 'w', evaluate, () => {}, () => seen.length > 0), null);
});
