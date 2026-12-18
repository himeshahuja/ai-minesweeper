import { describe, expect, it } from 'vitest';
import { Minesweeper } from '../src/game/minesweeper';

function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

describe('Minesweeper', () => {
  it('never puts a mine on or next to the first click', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const g = new Minesweeper(10, 15, rng(seed));
      g.reveal(44);
      expect(g.mine[44]).toBe(0);
      for (const j of g.neighbors(44)) expect(g.mine[j]).toBe(0);
      expect(g.mine.reduce((s, m) => s + m, 0)).toBe(15);
      expect(g.outcome).not.toBe('lost');
    }
  });

  it('counts neighbouring mines', () => {
    const g = new Minesweeper(10, 15, rng(3));
    g.reveal(0);
    for (let i = 0; i < g.size; i++) {
      expect(g.count[i]).toBe(g.neighbors(i).filter((j) => g.mine[j]).length);
    }
  });

  it('only ever makes safe moves', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const g = new Minesweeper(15, 35, rng(seed));
      while (g.aiStep()) { /* keep going */ }
      expect(g.outcome).not.toBe('lost');
      for (let i = 0; i < g.size; i++) if (g.proven[i]) expect(g.mine[i]).toBe(1);
    }
  });

  it('wins when every safe cell is open', () => {
    const g = new Minesweeper(10, 15, rng(9));
    g.reveal(0);
    for (let i = 0; i < g.size; i++) if (!g.mine[i]) g.reveal(i);
    expect(g.outcome).toBe('won');
  });
});
