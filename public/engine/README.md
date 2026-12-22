# Stockfish

This folder contains an unmodified build of Stockfish.js 19 (lite, single-threaded), copyright
Chess.com, LLC and the Stockfish developers, licensed under the GNU GPL v3. The full licence is in
`Copying.txt`.

- Source of this build: https://github.com/nmrugg/stockfish.js (npm `stockfish@19.0.2`)
- Stockfish: https://github.com/official-stockfish/Stockfish

Arcane Gambit runs it as a separate program in its own Web Worker and talks to it over UCI text
commands. The GPL covers the files in this folder; the rest of the repository is MIT.
`package.json` here only tells Node to treat the script as CommonJS, for the tests.
