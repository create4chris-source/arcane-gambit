<div align="center">
  <img alt="" src="public/pwa-192x192.png" width="96">
  <h1>Arcane Gambit</h1>
  <p><b>A free, open-source chess app with a coach that explains every move.</b><br>
  Play in 3D or on a classic board, in the browser or installed on your phone.<br>
  No account, no ads, and it works offline.</p>

[![License: MIT][license-shield]][license-url]
[![Checks][checks-shield]][checks-url]
[![Works offline][pwa-shield]][play-url]

  <a href="https://create4chris-source.github.io/arcane-gambit/"><b>Play now</b></a> &middot;
  <a href="#features">Features</a> &middot;
  <a href="#run-it-yourself">Run it yourself</a> &middot;
  <a href="https://github.com/create4chris-source/arcane-gambit/issues">Report a problem</a>
</div>

---

<a href="https://create4chris-source.github.io/arcane-gambit/"><img alt="Marble chess pieces beside a phone with an Arcane Gambit game in progress" src="public/share.jpg"></a>

## Why play here

Most chess apps want an account first, then show ads or put game review behind a subscription. Arcane Gambit opens straight on the board. It reviews as many games as you like, keeps your progress on your own phone, and still plays when you have no signal.

It suits you if you are learning, playing for fun, or want a chess app whose code you can read and change. If you want rated games against thousands of people, [Lichess](https://lichess.org) is the better place. You can paste those games here to review them.

<table>
  <tr>
    <td width="25%"><img alt="The 3D board" src="store/1-game.jpg"></td>
    <td width="25%"><img alt="The coach commenting on a move" src="store/2-coach.jpg"></td>
    <td width="25%"><img alt="The classic flat board" src="store/3-classic.jpg"></td>
    <td width="25%"><img alt="The plan for today" src="store/4-today.jpg"></td>
  </tr>
</table>

## Features

- **A coach that talks in plain English.** It grades each move as you play it, from Brilliant to Blunder, says why, and warns you before you give a piece away.
- **Your own mistakes come back as puzzles.** Positions where you slipped return after 1, 3, 7 and 21 days until you solve them.
- **Three boards.** A 3D set, a carved 2D set, or the classic flat board, in 16 colours. Switch with one button during a game.
- **Six bots from about 450 to 2500+ Elo.** Three more play like people, with the moves and mistakes a person would make.
- **2,400 puzzles**, picked for your rating or by theme, plus one new puzzle a day and a timed Puzzle Rush.
- **Opening trainer.** 16 openings, with the replies people play most. You see a line once, then play it from memory.
- **Live games with a friend.** Send a link and play, at the same time or over several days. You can also be matched with a stranger, or share one phone.
- **Free game review.** Paste a PGN from Chess.com or Lichess and get the same review, with no daily limit.
- **A path for beginners.** Ten steps from the rules to a first win, then lessons on attacks and endgames.
- **Built for everyone.** English, Spanish, Portuguese, French, Indonesian and Hindi menus, keyboard and screen reader support, voice moves, and a light mode for older phones.

## Install it on your phone

1. Open [the app on GitHub Pages](https://create4chris-source.github.io/arcane-gambit/). If it does not load on your network, use [the copy on Vercel](https://arcane-gambit.vercel.app).
2. Tap **Download app** at the top. Android installs it straight away. An iPhone shows the steps: tap **Share**, then **Add to Home Screen**.

After the first visit it opens without a connection. Only live games, matching with a stranger and the weekly score lists need one.

## Run it yourself

You need Node.js 20 or newer. The game needs no API keys.

```bash
git clone https://github.com/create4chris-source/arcane-gambit.git
cd arcane-gambit
npm install
npm run dev
```

Then open http://localhost:3000. `npm test` runs the tests, and `npm run build` puts a finished copy in `dist/`.

## How it works

It is built with React, TypeScript, Vite, Tailwind CSS and Three.js. Stockfish runs on your own device, and live games pass through public relays as encrypted messages, so there is no game server.

→ [How live games connect, how translations work, and where the code is](docs/how-it-works.md)

## Help out

Found a bug, a wrong translation or a move the coach explained badly? [Open an issue](https://github.com/create4chris-source/arcane-gambit/issues). Pull requests are welcome; run `npm test` first. A star helps other players find the project.

## Why I built it

I built Arcane Gambit to learn how to build and ship a full app from start to finish. I started it in Google AI Studio and keep improving it with Claude Code. Every push is type-checked and tested on GitHub, and a push to `main` goes live on Vercel and GitHub Pages.

## License

[MIT](LICENSE) © 2026 Christian Ekong

The files in `public/engine/` are an unmodified build of [Stockfish.js](https://github.com/nmrugg/stockfish.js), licensed under the GNU GPL v3. See `public/engine/README.md`.

The networks in `public/maia/` come from the [Maia project](https://github.com/CSSLab/maia-chess) and are licensed under the GNU GPL v3. See `public/maia/README.md`.

Most puzzles come from the [Lichess puzzle database](https://database.lichess.org/#puzzles), which is in the public domain (CC0).

[license-shield]: https://img.shields.io/github/license/create4chris-source/arcane-gambit
[license-url]: LICENSE
[checks-shield]: https://github.com/create4chris-source/arcane-gambit/actions/workflows/pages.yml/badge.svg?branch=main
[checks-url]: https://github.com/create4chris-source/arcane-gambit/actions/workflows/pages.yml
[pwa-shield]: https://img.shields.io/badge/works-offline-1b3a8a
[play-url]: https://create4chris-source.github.io/arcane-gambit/
