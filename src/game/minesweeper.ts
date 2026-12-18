// Board presets from the original game: size cycles 10 → 40, mines scale with it.
export const PRESETS: readonly [number, number][] = [[10, 15], [15, 35], [20, 60], [25, 95], [30, 135], [35, 200], [40, 280]];

export type Outcome = 'playing' | 'won' | 'lost';

/** One game of Minesweeper on an n × n board, cells indexed row-major. */
export class Minesweeper {
  readonly n: number;
  readonly mineCount: number;
  readonly mine: Uint8Array;
  readonly count: Uint8Array;
  readonly open: Uint8Array;
  readonly flag: Uint8Array;
  /** Mines the AI has deduced. */
  readonly proven: Uint8Array;
  first = true;
  outcome: Outcome = 'playing';
  opened = 0;
  hit = -1;
  startedAt = 0;
  endedAt = 0;

  constructor(n: number, mineCount: number, private rand: () => number = Math.random) {
    this.n = n;
    this.mineCount = mineCount;
    const total = n * n;
    this.mine = new Uint8Array(total);
    this.count = new Uint8Array(total);
    this.open = new Uint8Array(total);
    this.flag = new Uint8Array(total);
    this.proven = new Uint8Array(total);
  }

  get over() { return this.outcome !== 'playing'; }
  get size() { return this.n * this.n; }
  get flags() { return this.flag.reduce((s, f) => s + f, 0); }

  neighbors(i: number): number[] {
    const { n } = this;
    const r = Math.floor(i / n);
    const c = i % n;
    const out: number[] = [];
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const rr = r + dr;
        const cc = c + dc;
        if (rr >= 0 && rr < n && cc >= 0 && cc < n) out.push(rr * n + cc);
      }
    }
    return out;
  }

  // Mines are placed after the first click, never on or next to it.
  private placeMines(safe: number) {
    const banned = new Set([safe, ...this.neighbors(safe)]);
    const pool: number[] = [];
    for (let i = 0; i < this.size; i++) if (!banned.has(i)) pool.push(i);
    for (let k = 0; k < this.mineCount; k++) {
      const j = k + Math.floor(this.rand() * (pool.length - k));
      [pool[k], pool[j]] = [pool[j], pool[k]];
      this.mine[pool[k]] = 1;
    }
    for (let i = 0; i < this.size; i++) this.count[i] = this.neighbors(i).filter((j) => this.mine[j]).length;
    this.startedAt = Date.now();
  }

  reveal(i: number) {
    if (this.over || this.open[i] || this.flag[i]) return;
    if (this.first) { this.first = false; this.placeMines(i); }
    if (this.mine[i]) { this.end('lost', i); return; }
    const stack = [i];
    while (stack.length) {
      const j = stack.pop()!;
      if (this.open[j] || this.flag[j]) continue;
      this.open[j] = 1;
      this.opened++;
      if (this.count[j] === 0) for (const k of this.neighbors(j)) if (!this.open[k]) stack.push(k);
    }
    if (this.opened === this.size - this.mineCount) this.end('won');
  }

  /** Clicking a revealed number whose flags are all placed clears the rest. */
  chord(i: number) {
    const nb = this.neighbors(i);
    if (nb.filter((j) => this.flag[j]).length !== this.count[i]) return;
    for (const j of nb) this.reveal(j);
  }

  toggleFlag(i: number) {
    if (this.over || this.open[i]) return;
    this.flag[i] ^= 1;
    if (!this.flag[i]) this.proven[i] = 0;
  }

  private end(outcome: Outcome, hit = -1) {
    this.outcome = outcome;
    this.hit = hit;
    this.endedAt = Date.now();
    if (outcome === 'won') for (let i = 0; i < this.size; i++) if (this.mine[i]) this.flag[i] = 1;
  }

  /**
   * One round of the AI, with the same two rules as the original Python version:
   *  1. A number with exactly that many hidden neighbours: they're all mines.
   *  2. A number whose proven mines already match it: every other neighbour is safe.
   * Returns whether it found anything to do.
   */
  aiStep(): boolean {
    if (this.over) return false;
    if (this.first) {
      const mid = Math.floor(this.n / 2);
      this.reveal(mid * this.n + mid);
      return true;
    }

    let progress = false;
    for (let i = 0; i < this.size; i++) {
      if (!this.open[i] || !this.count[i]) continue;
      const hidden = this.neighbors(i).filter((j) => !this.open[j]);
      if (hidden.length !== this.count[i]) continue;
      for (const j of hidden) {
        if (!this.proven[j]) { this.proven[j] = 1; progress = true; }
        this.flag[j] = 1;
      }
    }
    for (let i = 0; i < this.size && !this.over; i++) {
      if (!this.open[i] || !this.count[i]) continue;
      const nb = this.neighbors(i);
      if (nb.filter((j) => this.proven[j]).length !== this.count[i]) continue;
      for (const j of nb) {
        if (!this.open[j] && !this.proven[j]) {
          this.flag[j] = 0;
          this.reveal(j);
          progress = true;
        }
      }
    }
    return progress;
  }
}
