# Arcane Gambit

3D and 2D chess for phones: React 19, TypeScript, Vite, Tailwind 4, Three.js, Stockfish in a worker. An installable web app that works offline. `README.md` explains the features and how live games connect.

## The owner works from a phone

- Sessions run in the cloud and are read on a small screen. Keep replies short. Never ask the owner to run a terminal command or open localhost.
- Show visual changes as screenshots, using the `phone-check` skill.
- Design for a 360px wide touch screen first, then sideways (740x360), then desktop.

## Commands

| Task | Command |
|---|---|
| Install | `npx --yes bun@1.5.0 install --frozen-lockfile` |
| Rules, puzzles, sync, translations | `npm test` (about 25 s) |
| Types and production build | `npm run build` |
| Phone browser tests | `npm run test:e2e` (tests `dist/`, so build first) |
| Missing translations | `npx tsx scripts/extract-text.ts missing` |

Add packages with `npx --yes bun@1.5.0 add`. CI and Vercel install from `bun.lock`; do not commit `package-lock.json`.

## Where things are

- `src/chess/`: rules, bots, puzzles and review, with tests beside each file. No React here.
- `src/App.tsx` (3,500 lines) and `src/components/ChessScene3D.tsx` (4,300 lines): search for the part you need instead of reading them whole. Put new features in their own component or hook.
- `src/components/home/`: the five tabs. `src/live/`: games between two phones. `src/services/storage.ts`: saved progress.
- `api/` and `netlify/`: alerts and weekly lists. Netlify is published by hand (see `netlify.toml`).

## Rules

- **A push to `main` goes live** on Vercel and GitHub Pages. Work on a branch, and merge only when the owner says so.
- Players' progress exists only on their phones. A change to what is saved must still load the old format, with a test for it.
- Never give engine help in a live game between two people.
- The game must work offline, apart from live games and weekly lists.
- Lite graphics must never load the 3D code.
- Components are written in plain English and translated by `src/i18n`. Do not add wrapper calls around text.
- Every button needs an accessible name. The browser tests and screen readers both depend on it.
- `public/engine/` and `public/maia/` are unmodified GPL files. Do not edit them.

## Before saying it is done

1. For a bug, first write a test that fails because of it.
2. Run `npm test`, `npm run build` and `npm run test:e2e`.
3. If the screen changed, look at it with `phone-check`.
4. Report what passed, and anything you could not check.

Emulated phones miss real touch feel, heat, sound and slow graphics chips. Say so when a change depends on them.
