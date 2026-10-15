import { makeGrid } from './builder.js';

// Level 3 — Stone Hollows. Dark caves: spikes, more bats, mossy stone.
const g = makeGrid(115);

// stalactite decorations along the ceiling
[[5, 2], [12, 1], [20, 2], [30, 1], [38, 2], [50, 2], [60, 1],
 [70, 2], [85, 1], [95, 2], [105, 1]].forEach(([x, y]) => g.put(x, y, 'D'));

g.ground(0, 20);
g.put(2, 12, 'P');
g.put(6, 12, 'o'); g.put(8, 12, 'o'); g.put(10, 12, 'o');

g.spikes(21, 22);
g.ground(23, 40);
g.put(28, 13, 'e');
g.put(34, 10, 'f');
g.put(31, 12, 'o'); g.put(33, 12, 'o');

// crate up to a stone ledge
g.stack(38, 12, 2, 'C');
g.plat(43, 11, 3, 'S');
g.put(44, 10, 'o'); g.put(45, 10, 'o');

g.ground(41, 60);
g.put(48, 13, 'k');
g.spikes(53, 54);
g.put(56, 9, 'f');
g.spikes(58, 59);

// hidden bridge over a chasm, with hidden lenses
for (let x = 61; x <= 64; x++) g.put(x, 14, 'H');
g.put(62, 12, 'h'); g.put(63, 12, 'h');

g.ground(65, 88);
g.put(70, 9, 'f');
g.put(75, 13, 'e');
g.plat(72, 12, 2, 'S');
g.plat(77, 10, 2, 'S');
g.put(73, 11, 'o');
g.put(78, 9, 'g');
g.put(80, 10, 'f');
g.put(84, 12, 'o'); g.put(86, 12, 'o');

g.ground(89, 114);
g.spikes(90, 91);
g.put(96, 12, 'o'); g.put(98, 12, 'o');
g.put(100, 13, 'e');
g.put(103, 12, 'o');
g.put(105, 10, 'f');
g.put(110, 13, 'X');

export default {
  name: 'Stone Hollows',
  sky: '#2b3242',
  theme: { top: 11, fill: 3 },
  parallax: { hills: false, clouds: false },
  rows: g.rows(),
};
