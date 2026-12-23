# How Arcane Gambit works

React 19, TypeScript, Vite, Tailwind CSS, Three.js, chess.js, Stockfish.js, Motion and vite-plugin-pwa.

## How live games connect

There is no game server. Both phones connect to a few public [Nostr](https://nostr.com) relays, which pass messages along. In games without a clock, the relays also keep each player's latest message for up to ten days, so a friend can pick it up later. Messages are encrypted with a key that exists only in the invite link. Every message carries the whole game, so lost messages and dropped connections repair themselves. The relays are run by volunteers; `npx tsx scripts/check-relays.ts` shows which ones are working.

- **Friends** also get a direct phone-to-phone connection when their networks allow one, so a game survives losing every relay. It shows each phone's internet address to the other, so it is never used with strangers.
- **Strangers** meet in a shared lobby room. The key for their game comes from a key exchange, so nobody else in the lobby can read or join it.
- **Alerts** go through the phone maker's push service. Web pages may not call it, so `api/push.ts` passes the signed request on. It runs on Netlify, with Vercel as a backup. It stores nothing.
- **Weekly lists** are kept by `netlify/board.ts` on the same Netlify site. A player is a nickname, a score and a scrambled form of a secret made on the phone. Scores are counted on the phone, so the server can turn away impossible ones but cannot prove the rest were earned. Weeks older than the last one are deleted.
- **Phone sync** leaves encrypted copies on the same kind of relays. Each phone writes its own copy and merges the others.

The game needs no API keys.

## Languages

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

## Tools for the bots

To pit two bots against each other and check their strength:

```bash
npx tsx scripts/bot-match.ts scholar enchanter 30
```

To measure every bot's rating against Stockfish's own rated levels (slow, let it run):

```bash
npx tsx scripts/calibrateBots.ts play 20 0 1 results.jsonl
npx tsx scripts/calibrateBots.ts fit results.jsonl
```
