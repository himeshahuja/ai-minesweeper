import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { Minesweeper, PRESETS } from './game/minesweeper';
import Board from './components/Board';
import { Button, Paper, Tag } from './design';

// Fit the board to both the width and the height of the window.
function cellSize(n: number) {
  const byWidth = (Math.min(window.innerWidth, 760) - 56) / n;
  const byHeight = (window.innerHeight - (window.innerHeight < 820 ? 360 : 470)) / n;
  return Math.max(14, Math.min(42, Math.floor(Math.min(byWidth, byHeight)) - 2));
}

export default function App() {
  const [preset, setPreset] = useState(0);
  const game = useRef(new Minesweeper(...PRESETS[0]));
  const [, redraw] = useReducer((x: number) => x + 1, 0);
  const [auto, setAuto] = useState(false);
  const [stuck, setStuck] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [size, setSize] = useState(() => cellSize(PRESETS[0][0]));

  const g = game.current;

  const newGame = useCallback((p = preset) => {
    game.current = new Minesweeper(...PRESETS[p]);
    setAuto(false);
    setStuck(false);
    setSize(cellSize(PRESETS[p][0]));
    redraw();
  }, [preset]);

  const aiStep = useCallback(() => {
    const progress = game.current.aiStep();
    setStuck(!progress && !game.current.over);
    redraw();
    return progress;
  }, []);

  // The clock ticks while a game is running.
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (!auto) return;
    const t = setInterval(() => { if (!aiStep() || game.current.over) setAuto(false); }, 110);
    return () => clearInterval(t);
  }, [auto, aiStep]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement).tagName === 'SELECT') return;
      const k = e.key.toLowerCase();
      if (k === 'a') aiStep();
      else if (k === 's') setAuto((a) => !a && !game.current.over);
      else if (k === 'n') newGame();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [aiStep, newGame]);

  const seconds = g.first ? 0 : Math.floor(((g.over ? g.endedAt : now) - g.startedAt) / 1000);
  const status = g.outcome === 'won'
    ? { text: `Cleared in ${seconds}s`, kind: 'win' }
    : g.outcome === 'lost'
      ? { text: 'Boom. New game?', kind: 'lose' }
      : { text: stuck ? 'No certain move from here.' : '', kind: '' };

  return (
    <Paper>
      <header className="head">
        <p className="label"><span className="label__mark" />Logic puzzle</p>
        <h1>AI Minesweeper</h1>
        <p className="sub">With an AI that only makes moves it can prove are safe.</p>
      </header>

      <main>
      <div className="toolbar">
        <div className="size">
          <label className="label" htmlFor="size">Board</label>
          <div className="select">
            <select
              id="size"
              className="field__input"
              value={preset}
              onChange={(e) => { const p = +e.target.value; setPreset(p); newGame(p); }}
            >
              {PRESETS.map(([n, m], i) => <option key={i} value={i}>{n} × {n} · {m} mines</option>)}
            </select>
          </div>
        </div>
        <dl className="readout" aria-live="polite">
          <div><dt>Mines</dt><dd>{g.mineCount - g.flags}</dd></div>
          <div><dt>Time</dt><dd>{seconds}</dd></div>
        </dl>
        <div className="actions">
          <Button onClick={aiStep}>AI move</Button>
          <Button variant={auto ? 'primary' : 'secondary'} aria-pressed={auto} onClick={() => setAuto((a) => !a && !g.over)}>Auto-solve</Button>
          <Button variant="secondary" onClick={() => newGame()}>New game</Button>
        </div>
      </div>

      <Board
        game={g}
        cellSize={size}
        onReveal={(i) => {
          if (g.open[i]) g.chord(i); else g.reveal(i);
          if (g.over) setAuto(false);
          setStuck(false);
          redraw();
        }}
        onFlag={(i) => { g.toggleFlag(i); redraw(); }}
      />

      <p className="status" aria-live="polite">
        {status.kind === 'win' ? <Tag variant="final">{status.text}</Tag>
          : status.kind === 'lose' ? <Tag variant="new">{status.text}</Tag>
          : status.text}
      </p>
      <p className="keys">Keys: <kbd>A</kbd> AI move · <kbd>S</kbd> auto-solve · <kbd>N</kbd> new game. Right-click or long-press to flag.</p>
      </main>
    </Paper>
  );
}
