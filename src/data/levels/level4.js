import { makeGrid } from './builder.js';

// Level 4 — Wind-Bridge Cliffs. The broken bridge: plank hops, a climb
// across the gorge, and windy heights.
const g = makeGrid(120);

g.ground(0, 10);
g.put(2, 12, 'P');
g.put(5, 12, 'o'); g.put(7, 12, 'o');

// the broken wind-bridge
g.plat(11, 14, 4, '-');
g.plat(17, 14, 2, '-');
g.put(15, 12, 'o'); g.put(16, 12, 'o');

g.ground(19, 30);
g.put(24, 13, 'e');
g.put(27, 12, 'o');

// the gorge climb
g.plat(32, 12, 2, 'S');
g.plat(36, 10, 2, 'S');
g.put(33, 11, 'o'); g.put(37, 9, 'o');
g.put(40, 10, 'H'); g.put(41, 10, 'H');
g.put(40, 9, 'h'); g.put(41, 9, 'h');
g.plat(43, 9, 2, 'S');
g.put(43, 8, 'o'); g.put(44, 8, 'g');
g.plat(47, 11, 1, '-');

g.ground(50, 70);
g.put(52, 12, 'o');
g.put(55, 10, 'f');
g.put(58, 13, 'k');
g.put(60, 12, 'o');
g.put(62, 10, 'f');
g.spikes(65, 66);
g.put(68, 12, 'o');

// plank hops over the second gorge
g.plat(72, 13, 1, '-');
g.plat(75, 12, 1, '-');
g.plat(78, 13, 1, '-');
g.put(74, 9, 'f');
g.put(75, 10, 'h');

g.ground(79, 100);
g.put(81, 12, 'o');
g.put(84, 13, 'e');
g.plat(88, 12, 2, 'B');
g.put(88, 11, 'o'); g.put(89, 11, 'o');
g.put(92, 13, 'e');
g.put(95, 12, 'o'); g.put(97, 12, 'o');

// final hop up to the windy plateau
g.plat(102, 13, 1, '-');
g.ground(104, 119, 12);
g.put(107, 10, 'o'); g.put(109, 10, 'o');
g.put(112, 11, 'X');
g.put(115, 10, 'o');

export default {
  name: 'Wind-Bridge Cliffs',
  sky: '#b8d4ea',
  theme: { top: 12, fill: 13 },
  parallax: { hills: true, nearHills: false, clouds: true, farTint: 0xc8d8ec },
  rows: g.rows(),
};
