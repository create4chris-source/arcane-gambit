# Arcane Gambit: 3D Wizard's Chess

A wizard-themed chess game you can play in 3D or 2D, in the browser or installed on your phone. It works offline.

**Play it:** [create4chris-source.github.io/arcane-gambit](https://create4chris-source.github.io/arcane-gambit/) or [arcane-gambit.vercel.app](https://arcane-gambit.vercel.app)

## Features

- **3D and 2D boards.** The 3D board is built with Three.js, with procedural textures and several piece finishes.
- **Six bot opponents from about 450 to 2500+ Elo.** Each has its own name and playing style, from Pip the Apprentice to Aurelius the Eternal. They play with Stockfish, which runs in a Web Worker so the board stays smooth while the bot thinks.
- **A coach that talks in plain English.** It grades every move with Stockfish as you play it, from Brilliant to Blunder, says why, warns you about tactical threats and flags critical positions.
- **Live games with a friend.** Create an invite, send the link, and play at the same time. No account. Engine help is switched off for both of you until the game ends.
- **Clocks** from 3 to 30 minutes for bot games, pass-and-play and live games.
- **Practise your own mistakes.** Positions where you slipped come back as puzzles, and any good move solves them.
- **Game modes:** a Tower climb, a Grand Prix, an Endgame Dojo, daily and practice puzzles, pass-and-play, and a turn-by-turn mode you can play with a friend over WhatsApp.
- **Post-game review** with a highlight reel and shareable cards.
- **Review games from other apps.** Paste a PGN from Chess.com or Lichess and get the same review, free and with no daily limit.
- **Lite graphics** for older phones: a flat board that never loads the 3D code.
- **Backup and restore.** Save your progress to a file and load it on another device.
- **Update notes in the app.** You see what is new and choose when to restart.
- **A beginner guide** with a small practice board for each piece and rule.
- **Voice commands** to make moves by speaking.
- **Keyboard and screen reader support** on both boards, with moves read out as they are played.
- **Works offline,** apart from live games. It's a Progressive Web App you can install, and it saves your progress on the device. No account, no ads.
- **Procedural sound** made with the Web Audio API, so it needs no audio files.

## Tech stack

React 19, TypeScript, Vite, Tailwind CSS, Three.js, chess.js, Stockfish.js, Motion and vite-plugin-pwa.

## Run it locally

You need Node.js 20 or newer.

```bash
git clone https://github.com/create4chris-source/arcane-gambit.git
cd arcane-gambit
npm install
npm run dev
```

Then open http://localhost:3000.

To build for production, run `npm run build`. The output goes to `dist/`.

To run the tests, which use Node's built-in test runner:

```bash
npm test
```

To pit two bots against each other and check their strength:

```bash
npx tsx scripts/bot-match.ts scholar enchanter 30
```

To measure every bot's rating against Stockfish's own rated levels (slow, let it run):

```bash
npx tsx scripts/calibrateBots.ts play 20 0 1 results.jsonl
npx tsx scripts/calibrateBots.ts fit results.jsonl
```

### How live games connect

There is no game server. Both phones connect to a few public [Nostr](https://nostr.com) relays, which pass messages along without storing them. Messages are encrypted with a key that exists only in the invite link. Every message carries the whole game, so lost messages and dropped connections repair themselves. The relays are run by volunteers; `npx tsx scripts/check-relays.ts` shows which ones are working.

The game needs no API keys.

## Project structure

```
src/
  chess/       engine, bots, evaluation, game modes, puzzles (with tests)
  components/  React UI: boards, docks, modals, overlays
  live/        live games: relay connection, game rules between two phones (with tests)
  hooks/       mode sessions, clocks, voice commands, PWA install
  services/    audio, storage, themes, share-card export
  three/       3D piece geometry, materials, textures
```

## Why I built it

I built Arcane Gambit to learn how to build and ship a full app from start to finish. I started it in Google AI Studio and keep improving it with Claude Code. Every push is type-checked and tested on GitHub, and a push to `main` goes live on Vercel and GitHub Pages.

## License

[MIT](LICENSE) © 2026 Christian Ekong

The files in `public/engine/` are an unmodified build of [Stockfish.js](https://github.com/nmrugg/stockfish.js), licensed under the GNU GPL v3. See `public/engine/README.md`.

Most puzzles come from the [Lichess puzzle database](https://database.lichess.org/#puzzles), which is in the public domain (CC0).
