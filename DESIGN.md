# Design

A real chess set on a dark blue table: pearl, midnight blue, polished stone and gold. The app should feel like something you can pick up.

## Rules

- **Pieces are objects.** The flat board, the 3D board, the page tops and the shared pictures all show one carved set. Flat outlines are only for boards the size of a stamp, for captured pieces, and for the Classic board, which players pick when they want the plain green board of other chess apps.
- **Pieces stay in their square.** No piece may hide the square behind it, on the flat boards or from the usual 3D camera. Tall pieces get a shorter stem, never a smaller head.
- **Gold and dark blue.** No cream, sand or beige, and no purple. White is a cool pearl.
- **Gold means "press this" or "you are here".** One metal button per screen (`.metal`), plus the board frame, the place you are in and what you have won.
- **Blocks stand up, grooves go in.** A thing you can press is a block (`.slab`, `.stone`, `.metal`) with light on its top edge, and it sinks when pressed. A thing that holds a choice or your text is a groove (`.well`).
- **The chosen one is lit** (`.lit`): brighter blue with gold letters. Never colour alone; the control also says so to a screen reader.
- **Nothing covers the board, nothing moves it.** Live messages (move grades, the coach, warnings) appear in the strip at the top, which keeps its size whatever it says. After a checkmate the animation plays to the end before the result card opens.
- **The board is the biggest thing on the screen.** On an upright phone it runs from edge to edge. Every other row is narrower (12px free on each side) and slim: strip 48px (64px in lessons), player 44px, moves 40px, buttons 50px. Height that is left becomes a gap between the strip and the board, never a bigger row.
- **Long words open with a tap.** The strip shows one line (two in lessons). If more is said, it gets an arrow and opens in full as a card.
- **Pop-ups are small cards in the middle** (`Dialog`, `Slab`), 25rem wide at most. Nothing slides up from the bottom.
- **Lesson words never cover a piece** (`squareLabels.ts`). A word stands in its marked square when that is empty, or in the empty square next to it. The marked colour lies under the piece.
- **Arrows and lines are painted on the board.** They lie over the colours of the squares and under every piece. An arrow to a piece that can be taken stops beside it.
- **Move grades sit on the piece** (`GradeMark`), in the corner of its square, with the same sign and colour in the strip.
- **Rows that belong together share one panel** (`.list`, `.dock`) with a thin line between them. No piles of loose boxes. Players sit straight on the table, and their clock is the only solid thing in the row.
- **Not used:** glass, blur, neon glow, gradient letters, coloured side stripes, small capital labels over headings, icons in tinted boxes.

## Colours

The tokens are in `src/index.css` under `@theme`.

| Name | Value | Use |
| --- | --- | --- |
| void, edge | `#050c25`, `#081132` | page |
| tile, tile-2, raised | `#0e1b4c`, `#12255f`, `#183480` | blocks |
| slate | `#2245a4` | lit blocks |
| ivory, soft, mute | `#EEF3FF`, `#c0d1fa`, `#91a5de` | main, second and third text |
| gold, gold-hi | `#e9b108`, `#FFD978` | main button, chosen, won |
| go, win, danger | green, red | right, gained, lost |

Move grades keep their own colours, listed in `CLASSIFICATION_META`.

## Letters

Eczar for headings and names, Anek for everything else. Body text is 15px or more, and nothing is under 13px. Numbers that change use tabular figures.

## Pictures

All rendered from the same models and lit from the upper left. They live in `src/art`.

| Folder | What |
| --- | --- |
| `pieces` | the twelve pieces of the flat board (`PieceArt`) |
| `gold` | solid gold figures that start a row or a page (`Gold`); `-off` files are the blue ones in the bottom menu |
| `scenes` | the wide pictures at the top of a page (`Scene`) |
| `board` | `stone` is the house board; `relief` puts the same stone over any other board colour |

The 3D board builds the same shapes in `src/three/pieceGeometry.ts`. The carved heads of the rook, bishop and knight are packed in `src/three/carvedHeads.ts`.

Small controls use the line icons in `icons.tsx`.

## Motion

- A press sinks the block at once and lets it rise in about 200ms.
- A chosen piece lifts off its square; the squares it can reach get a gold bead.
- Each piece moves its own way: the rook slides slowly, the knight jumps, the queen sweeps with a trail.
- A new game sets the pieces down from the middle outwards, in about half a second. It never blocks the first move.
- The last ten seconds on your own clock tick, with one warning at twenty.
- A page picture settles once when the page opens. Nothing loops.
- With reduced motion on, things fade or change at once.

## Sizes

Touch targets are 44px or more; a control may be drawn smaller if its press area is not (`.speech-action`). Check 320, 360 and 390px wide phones, landscape, 768px and 1440px. Held upright, the carved board keeps 4px on each side for its gold frame and the Classic board has none.

Pictures are saved with full colour and sharp edges. Do not soften or grey them again in CSS.

## Defaults

Games against bots start at 10 minutes each, and the player picks the time and side on the card before every game. Threats are off until the player turns them on.
