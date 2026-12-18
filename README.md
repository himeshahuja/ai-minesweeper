# AI Minesweeper

Minesweeper with an AI that only makes moves it can prove are safe.

**Try it:** https://himeshahuja.github.io/ai-minesweeper/

## What you can do

- **Play:** click to open a cell, right-click (or long-press) to flag it, click a number whose flags are all placed to clear around it.
- **AI move** (<kbd>A</kbd>): the AI makes one round of deductions.
- **Auto-solve** (<kbd>S</kbd>): it keeps going until nothing is certain.
- **Board size:** seven presets from 10 × 10 with 15 mines to 40 × 40 with 280. <kbd>N</kbd> starts a new game.

Mines are placed after your first click, never on it or next to it.

## How the AI decides

It uses two rules, and nothing else, so it never guesses:

1. A number with exactly that many hidden neighbours: they are all mines, so flag them.
2. A number that already touches that many proven mines: every other hidden neighbour is safe, so open it.

When neither rule applies anywhere on the board, it stops and says there's no certain move.

## Development

```sh
npm install
npm run dev     # local dev server
npm test        # game and AI tests
npm run build   # production build in dist/
```

- `src/game/minesweeper.ts`: the board, the rules and the AI
- `src/components/Board.tsx`: the grid of cells
- `src/App.tsx`: the toolbar, clock and keyboard shortcuts

Every push to `main` runs the tests, builds the site and publishes it to GitHub Pages.
