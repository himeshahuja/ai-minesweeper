import { useRef } from 'react';
import type { Minesweeper } from '../game/minesweeper';
import { Flag, Mine } from './Icons';

interface Props {
  game: Minesweeper;
  cellSize: number;
  onReveal: (i: number) => void;
  onFlag: (i: number) => void;
}

export default function Board({ game, cellSize, onReveal, onFlag }: Props) {
  const press = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressed = useRef(false);
  const { n, over } = game;

  const cells = [];
  for (let i = 0; i < game.size; i++) {
    let cls = 'cell';
    let content: React.ReactNode = null;
    let label = 'hidden';
    if (over && game.mine[i] && !game.flag[i]) {
      cls += ' open mine'; content = <Mine />; label = 'mine';
    } else if (over && game.flag[i] && !game.mine[i]) {
      cls += ' open'; content = <span style={{ color: 'var(--flag)' }}>×</span>; label = 'wrong flag';
    } else if (game.flag[i]) {
      content = <Flag />; label = 'flagged';
    } else if (game.open[i]) {
      cls += ' open';
      if (game.count[i]) { cls += ` n${game.count[i]}`; content = game.count[i]; }
      label = game.count[i] ? `${game.count[i]}` : 'empty';
    }
    if (over && i === game.hit) cls += ' mine';

    cells.push(
      <button
        key={i}
        className={cls}
        role="gridcell"
        aria-label={label}
        onClick={() => {
          if (longPressed.current) { longPressed.current = false; return; }
          onReveal(i);
        }}
        onContextMenu={(e) => { e.preventDefault(); onFlag(i); }}
        // Long-press to flag on touch screens.
        onTouchStart={() => {
          longPressed.current = false;
          press.current = setTimeout(() => { longPressed.current = true; onFlag(i); }, 350);
        }}
        onTouchEnd={() => clearTimeout(press.current!)}
        onTouchMove={() => clearTimeout(press.current!)}
        onTouchCancel={() => clearTimeout(press.current!)}
      >
        {content}
      </button>,
    );
  }

  return (
    <div className="board-wrap">
      <div
        className="board"
        role="grid"
        aria-label="Minefield"
        style={{ '--cell': `${cellSize}px`, gridTemplateColumns: `repeat(${n}, var(--cell))` } as React.CSSProperties}
      >
        {cells}
      </div>
    </div>
  );
}
