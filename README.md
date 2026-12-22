# Arcane Gambit: 3D Wizard's Chess

A wizard-themed chess game you can play in 3D or 2D, in the browser or installed on your phone. It works offline.

**Play it:** [create4chris-source.github.io/arcane-gambit](https://create4chris-source.github.io/arcane-gambit/) or [arcane-gambit.vercel.app](https://arcane-gambit.vercel.app)

## Features

- **3D and 2D boards.** The 3D board is built with Three.js, with procedural textures and several piece finishes.
- **Six bot opponents from about 450 to 2500+ Elo.** Each has its own name and playing style, from Pip the Apprentice to Aurelius the Eternal. They play with Stockfish, which runs in a Web Worker so the board stays smooth while the bot thinks.
- **A coach that talks in plain English.** It grades every move with Stockfish as you play it, from Brilliant to Blunder, says why, warns you about tactical threats and flags critical positions.
- **Live games with a friend.** Create an invite and send the link. No account. Play at the same time, or without a clock over several days, with an alert when it's your move. Engine help is switched off for both of you until the game ends.
- **Find an opponent.** Get matched with a stranger for a 10-minute game. No names, no chat.
- **Clocks** from 1 to 30 minutes, with or without added seconds, for bot games, pass-and-play and live games.
- **A plan for each day.** About fifteen minutes, picked from what the player needs most: an old mistake, a few puzzles, an opening line, a game.
- **Opening trainer.** 16 openings, with the replies people play most in 243,000 Lichess games. A line is shown once, then played from memory and repeated just before it would be forgotten.
- **Bots that play like people.** Three [Maia](https://maiachess.com) networks, trained on Lichess games, make the moves and mistakes a person would.
- **A warning before you give a piece away** to a bot. It can be turned off.
- **English, with five more languages to choose from** in Settings: Spanish, Portuguese, French, Indonesian and Hindi. Most lessons are still in English.
- **2,400 puzzles** from the built-in set and the open Lichess database, picked for your puzzle rating or by theme, plus a puzzle of the day.
- **Puzzle Rush** for 3 minutes, 5 minutes or until three mistakes. Send a friend a link with the same puzzles and compare scores.
- **Weekly lists** of the best Rush scores and puzzle ratings. Optional, and the only part of puzzles that needs a connection.
- **16 board colours** in 2D and 3D.
- **Move suggestions** you can turn on against bots. They are never available against another person.
- **Special starts:** shuffled pieces, a pawn battle, a queen or rook ahead, or any position you paste.
- **Statistics and achievements:** rating graph, accuracy, results by colour and opening.
- **Practise your own mistakes.** Positions where you slipped come back as puzzles after 1, 3, 7 and 21 days, and any good move solves them.
- **Game modes:** a Tower climb, a tournament against five bots, opening, attack and endgame lessons, two players on one phone (with each side's pieces facing their player if you like), and a turn-by-turn mode you can play with a friend over WhatsApp.
- **Post-game review** with a highlight reel and shareable cards.
- **Review games from other apps.** Paste a PGN from Chess.com or Lichess and get the same review, free and with no daily limit.
- **Lite graphics** for older phones: a flat board that never loads the 3D code.
- **The same progress on all your phones,** through a private link instead of an account.
- **Backup and restore.** Save your progress to a file and load it on another device.
- **Update notes in the app.** You see what is new and choose when to restart.
- **A path for beginners:** ten steps from the rules, with a small practice board for each, to a first win.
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

To play the built app in a phone-sized browser:

```bash
npx playwright install chromium   # once
npm run build && npm run test:e2e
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

There is no game server. Both phones connect to a few public [Nostr](https://nostr.com) relays, which pass messages along. In games without a clock, the relays also keep each player's latest message for up to ten days, so a friend can pick it up later. Messages are encrypted with a key that exists only in the invite link. Every message carries the whole game, so lost messages and dropped connections repair themselves. The relays are run by volunteers; `npx tsx scripts/check-relays.ts` shows which ones are working.

- **Friends** also get a direct phone-to-phone connection when their networks allow one, so a game survives losing every relay. It shows each phone's internet address to the other, so it is never used with strangers.
- **Strangers** meet in a shared lobby room. The key for their game comes from a key exchange, so nobody else in the lobby can read or join it.
- **Alerts** go through the phone maker's push service. Web pages may not call it, so `api/push.ts` passes the signed request on. It runs on Netlify, with Vercel as a backup. It stores nothing.
- **Weekly lists** are kept by `netlify/board.ts` on the same Netlify site. A player is a nickname, a score and a scrambled form of a secret made on the phone. Scores are counted on the phone, so the server can turn away impossible ones but cannot prove the rest were earned. Weeks older than the last one are deleted.
- **Phone sync** leaves encrypted copies on the same kind of relays. Each phone writes its own copy and merges the others.

The game needs no API keys.

### Languages

The components are written in plain English. `src/i18n/jsx-runtime.ts` sits between React and the page and looks each text up in the language file, so nothing changes for English. To see what a file is missing:

```bash
npx tsx scripts/extract-text.ts missing
```

## Project structure

```
src/
  chess/       engine, bots, evaluation, game modes, puzzles (with tests)
  components/  React UI: boards, docks, modals, overlays
  live/        live games: relays, direct connection, lobby, alerts, rules between two phones (with tests)
  i18n/        languages: one file each, matched to the English text on screen (with tests)
  hooks/       mode sessions, clocks, voice commands, PWA install
  services/    audio, storage, themes, share-card export
  three/       3D piece geometry, materials, textures
```

## Why I built it

I built Arcane Gambit to learn how to build and ship a full app from start to finish. I started it in Google AI Studio and keep improving it with Claude Code. Every push is type-checked and tested on GitHub, and a push to `main` goes live on Vercel and GitHub Pages.

## License

[MIT](LICENSE) © 2026 Christian Ekong

The files in `public/engine/` are an unmodified build of [Stockfish.js](https://github.com/nmrugg/stockfish.js), licensed under the GNU GPL v3. See `public/engine/README.md`.

The networks in `public/maia/` come from the [Maia project](https://github.com/CSSLab/maia-chess) and are licensed under the GNU GPL v3. See `public/maia/README.md`.

Most puzzles come from the [Lichess puzzle database](https://database.lichess.org/#puzzles), which is in the public domain (CC0).
