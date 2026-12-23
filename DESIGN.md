# Design

The board is the interface. Every part of the app is built like a chessboard: flat squares that touch each other.

## Rules

- **The light square is the chosen one.** A selected tab, a switch that is on, a clock that is running: all are sand with dark ink (`.lit`). Everything else is a dark square.
- **Gold is for the main button.** One per screen, full width, flush with the edge. Gold is also used for stars and for the pawn that marks your place. Nowhere else.
- **Edges touch.** Tiles run to the edge of the phone with a 1px or 2px line of the background between them. No rounded cards, no cards inside cards.
- **Flat colour only.** No gradients, glows, glass or blur. The 3D board and the bot portraits are the only things with light and shadow.
- **Nothing moves the board.** The coach's box keeps its size whatever it says. Notes lie over the edge of the board and never push it.

## Colours

The tokens are in `src/index.css` under `@theme`.

| Name | Value | Use |
| --- | --- | --- |
| void | `#0B0D14` | page |
| edge | `#10131E` | bars and sheets |
| tile, tile-2, raised | dark blues | squares, in turn |
| slate | `#363C4E` | the dark square of the board |
| sand | `#C9BEA7` | the light square: chosen, on |
| ivory, soft, mute | text | main, second, third |
| gold | `#D4AF37` | the main button |
| go, win, danger | green, red | right, gained, lost |

Move grades keep their own colours, listed in `CLASSIFICATION_META`.

## Letters

- **Eczar** for titles, names and results.
- **Anek** for everything else, with tabular figures for numbers.

Both cover Hindi and are served by the app itself. Text is 14px or larger, apart from 13px labels under icons. Do not use Eczar on buttons or labels.

## Icons

`src/components/icons.tsx` holds the whole set: filled, one weight, with chess figures cut from the app's own pieces. Do not add an icon package.

## Parts

| Part | File |
| --- | --- |
| Buttons, rows, sections, switches, choices | `src/components/home/ui.tsx` |
| Coach box, lesson title, buttons under the board | `src/components/GameParts.tsx` |
| Player bar with captured pieces and clock | `src/components/PlayerPlate.tsx` |
| Results and questions | `src/components/Slab.tsx` |
| Long sheets that can be dragged down | `src/components/BottomSheet.tsx` |
| Shared pictures | `src/services/cardCanvas.ts` |

## Motion

Pieces and slabs slide and stop. Nothing bounces.

- One curve: `--ease-out-quint`.
- 160ms for a press, about 200ms for leaving, 340ms for a sheet coming in.
- A pressed tile dims at once. It does not shrink, because its neighbours would show a gap.
- Only `transform` and `opacity` are animated. With reduced motion switched on, things appear in place.

## Sizes

- Phone, upright: the board takes the full width. In a puzzle or lesson it sits right under the title.
- Phone, on its side: coach left, board in the middle, buttons right.
- Desktop: names, board and buttons share one width, with the evaluation bar on the left and a panel on the right.
- Anything you tap is at least 44px.
