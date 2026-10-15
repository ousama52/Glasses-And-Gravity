import { makeGrid } from './builder.js';

// Level 2 — Whispering Woods. Introduces the focus ability:
// hidden platforms bridge gaps too wide to jump, and bats appear.
const g = makeGrid(115);

g.ground(0, 12);
g.put(2, 12, 'P');
g.put(6, 12, 'o'); g.put(8, 12, 'o');

// first lesson: a gap too wide to jump — focus reveals the way
for (let x = 13; x <= 17; x++) g.put(x, 14, 'H');
g.put(15, 12, 'o');

g.ground(18, 58);
g.put(24, 13, 'e');
g.put(30, 10, 'f');
g.stack(33, 12, 2, 'C');

// woodland platforms with a hidden shortcut to spare glasses
g.plat(37, 12, 2, 'B');
g.plat(41, 10, 2, 'B');
g.put(38, 11, 'o'); g.put(42, 9, 'o');
g.put(45, 10, 'H'); g.put(46, 10, 'H');
g.plat(48, 10, 2, 'B');
g.put(48, 9, 'o'); g.put(49, 9, 'g');

g.put(52, 13, 'k');
g.put(55, 12, 'o'); g.put(57, 12, 'o');

// plank hops
g.plat(60, 12, 1, '-');
g.plat(62, 11, 1, '-');
g.put(61, 10, 'o');

g.ground(64, 84);
g.put(67, 12, 'o'); g.put(72, 12, 'o');
g.put(70, 13, 'e'); g.put(75, 13, 'e');
g.put(78, 10, 'f');
// hidden ledge with hidden lenses above the path
g.put(82, 12, 'H'); g.put(83, 12, 'H');
g.put(82, 10, 'h'); g.put(83, 10, 'h');

// second hidden bridge, guarded by a bat
for (let x = 85; x <= 89; x++) g.put(x, 14, 'H');
g.put(87, 10, 'f');
g.put(87, 12, 'o');

g.ground(90, 114);
g.put(93, 13, 'e');
g.put(98, 12, 'o'); g.put(100, 12, 'o'); g.put(102, 12, 'o');
g.put(110, 13, 'X');

export default {
  name: 'Whispering Woods',
  sky: '#9fd6b8',
  theme: { top: 0, fill: 1 },
  parallax: { hills: true, nearHills: true, clouds: true, farTint: 0xa8e0c0, nearTint: 0x86c790 },
  rows: g.rows(),
};
