# Arcane Gambit: 3D Wizard's Chess

A wizard-themed chess game you can play in 3D or 2D, in the browser or installed on your phone. It works offline.

**Play it:** [arcane-gambit.vercel.app](https://arcane-gambit.vercel.app)

## Features

- **3D and 2D boards.** The 3D board is built with Three.js, with procedural textures and several piece finishes.
- **Six bot opponents from about 450 to 2500+ Elo.** Each has its own name and playing style, from Pip the Apprentice to Aurelius the Eternal. The engine runs in a Web Worker so the board stays smooth while the bot thinks.
- **A coach that talks in plain English.** It labels your moves as they happen, warns you about tactical threats and flags critical positions.
- **Game modes:** a Tower climb, a Grand Prix, an Endgame Dojo, daily and practice puzzles, pass-and-play, and a rivalry mode you can play with a friend over WhatsApp.
- **Post-game review** with a highlight reel and shareable cards.
- **Voice commands** to make moves by speaking.
- **Works offline.** It's a Progressive Web App you can install, and it saves your progress on the device.
- **Procedural sound** made with the Web Audio API, so it needs no audio files.

## Tech stack

React 19, TypeScript, Vite, Tailwind CSS, Three.js, chess.js, Motion and vite-plugin-pwa.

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
npx tsx --test src/chess/*.test.ts
```

The game needs no API keys. `.env.example` comes from the Google AI Studio template, and the game doesn't use it.

## Project structure

```
src/
  chess/       engine, bots, evaluation, game modes, puzzles (with tests)
  components/  React UI: boards, docks, modals, overlays
  hooks/       mode sessions, voice commands, PWA install
  services/    audio, storage, themes, share-card export
  three/       3D piece geometry, materials, textures
```

## Why I built it

I built Arcane Gambit to learn how to build and ship a full app from start to finish. I started it in Google AI Studio and keep improving it with Claude Code. Every push to `main` deploys to Vercel automatically.

## License

[MIT](LICENSE) © 2026 Christian Ekong
