// Small helper for authoring level grids in code instead of hand-counting
// characters. Each cell is one 32px tile. Legend (parsed by LevelScene):
//   G themed top tile      # themed fill        S stone block
//   B brick                C crate              T tower brick
//   - bridge plank         ^ spikes             H hidden platform (focus)
//   W tower window (deco)  D dark stone (deco)
//   o lens   h hidden lens   g spare glasses (+1 life)
//   e slime  f bat   k checkpoint   P player spawn   X exit flag   M Min's cage
export const ROWS = 17;

export function makeGrid(width) {
  const grid = Array.from({ length: ROWS }, () => Array(width).fill('.'));

  const put = (x, y, ch) => {
    if (x >= 0 && x < width && y >= 0 && y < ROWS) grid[y][x] = ch;
  };

  return {
    width,
    put,
    // solid ground from x0..x1 inclusive: themed top at `top`, fill below
    ground(x0, x1, top = 14) {
      for (let x = x0; x <= x1; x++) {
        put(x, top, 'G');
        for (let y = top + 1; y < ROWS; y++) put(x, y, '#');
      }
    },
    // spikes replacing the top of existing ground
    spikes(x0, x1, top = 14) {
      for (let x = x0; x <= x1; x++) {
        put(x, top, '^');
        for (let y = top + 1; y < ROWS; y++) put(x, y, '#');
      }
    },
    // floating platform, w tiles wide
    plat(x, y, w, ch = 'B') {
      for (let i = 0; i < w; i++) put(x + i, y, ch);
    },
    // vertical stack (e.g. crates), yTop..yTop+h-1
    stack(x, yTop, h, ch = 'C') {
      for (let i = 0; i < h; i++) put(x, yTop + i, ch);
    },
    lensRow(x0, x1, y) {
      for (let x = x0; x <= x1; x++) put(x, y, 'o');
    },
    rows() {
      return grid.map((r) => r.join(''));
    },
  };
}
