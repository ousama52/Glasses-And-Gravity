import { makeGrid } from './builder.js';

// Level 1 — Green Fields. Teaches running, jumping, slimes, lenses,
// checkpoints. No focus ability yet, so no hidden tiles here.
const g = makeGrid(105);

// opening meadow
g.ground(0, 14);
g.put(2, 12, 'P');
g.put(4, 12, 'o'); g.put(6, 12, 'o'); g.put(8, 12, 'o');
g.stack(12, 13, 1, 'C');
g.put(12, 11, 'o');

// first gap
g.ground(18, 30);
g.put(22, 13, 'e');
g.plat(24, 12, 3, 'B');
g.lensRow(24, 26, 10);

// second gap with a plank
g.plat(32, 12, 2, '-');
g.ground(34, 58);
g.put(40, 13, 'e');
g.stack(45, 12, 2, 'C');
g.put(45, 10, 'o');
g.put(50, 13, 'k');
g.put(54, 12, 'o'); g.put(56, 12, 'o');

// third gap (bottomless — careful!)
g.ground(62, 104);
g.lensRow(63, 65, 12);
g.put(68, 13, 'e');

// brick staircase with a spare pair of glasses on top
g.plat(72, 12, 2, 'B');
g.plat(76, 10, 2, 'B');
g.plat(80, 8, 2, 'B');
g.put(73, 11, 'o'); g.put(77, 9, 'o');
g.put(80, 7, 'g'); g.put(81, 7, 'o');

// run to the flag
g.put(88, 13, 'e');
g.put(90, 12, 'o'); g.put(92, 12, 'o'); g.put(94, 12, 'o');
g.put(100, 13, 'X');

export default {
  name: 'Green Fields',
  sky: '#8ed0f0',
  theme: { top: 0, fill: 1 },
  parallax: { hills: true, nearHills: true, clouds: true },
  rows: g.rows(),
};
