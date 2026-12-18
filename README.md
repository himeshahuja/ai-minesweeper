<p align="center">
  <img src="public/favicon.svg" alt="" width="72">
</p>

<h1 align="center">AI Minesweeper</h1>

<p align="center">Minesweeper with an AI that only makes moves it can prove are safe.</p>

<p align="center">
  <a href="https://himeshahuja.github.io/ai-minesweeper/"><img src="https://img.shields.io/badge/live_demo-open-CDEB3B?style=flat-square&labelColor=1F3D2B" alt="Live demo"></a>
  <img src="https://img.shields.io/badge/React-1F3D2B?style=flat-square" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-1F3D2B?style=flat-square" alt="TypeScript">
  <img src="https://img.shields.io/badge/tests-Vitest-3A6B4A?style=flat-square" alt="Tested with Vitest">
</p>

<p align="center">
  <img src="docs/demo.gif" alt="After one click on a 15 by 15 board, the AI opens safe cells and flags proven mines one round at a time until no certain move is left" width="100%">
</p>

## Usage

- **Click** a cell to open it, **right-click** (or long-press) to flag it, and click a number whose flags are all placed to clear around it.
- **AI move** (`A`) makes one round of deductions.
- **Auto-solve** (`S`) keeps going until nothing is certain.
- **Board** picks one of seven sizes, from 10 × 10 with 15 mines to 40 × 40 with 280. **New game** (`N`) starts again.
- Mines are placed after your first click, never on it or next to it. If you hit one, it is the cell marked in spark.

## Implementation

The AI uses two rules, and nothing else, so it never guesses (`src/game/minesweeper.ts`):

1. **All mines:** a number with exactly that many hidden neighbours has only mines around it, so flag them.
2. **All safe:** a number that already touches that many proven mines makes every other hidden neighbour safe, so open it.

When neither rule applies anywhere on the board, it stops and says there's no certain move.

- **Proven flags:** the AI tracks which flags it has proven (`proven`), separately from flags you place, so a wrong flag of yours never feeds its deductions.
- **The board** (`src/components/Board.tsx`) is a grid of real buttons with labels for screen readers. Hidden cells are forest tiles and opened cells are paper; the numbers are told apart by their digits, not by colour.
- **Sizing:** cells scale to fit both the width and the height of the window, between 14 and 42 px.

## Development

```sh
npm install
npm run dev     # local dev server
npm test        # game and AI tests
npm run build   # type check, then a production build in dist/
```

| Path | What it holds |
| --- | --- |
| `src/game/minesweeper.ts` | the board, the rules and the AI |
| `src/components/Board.tsx` | the grid of cells |
| `src/App.tsx` | the toolbar, clock and keyboard shortcuts |
| `src/design/` | the Cardstock & Forest components |

Every push to `main` runs the tests, builds the site and publishes it to GitHub Pages.
