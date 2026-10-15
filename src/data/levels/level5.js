import { makeGrid } from './builder.js';

// Level 5 — The Keeper's Tower. The hardest climb, ending at Min's cage.
// No flag here: reaching the cage triggers the rescue.
const g = makeGrid(120);

g.ground(0, 10);
g.put(2, 12, 'P');
g.put(5, 12, 'o'); g.put(7, 12, 'o');

g.spikes(11, 12);
g.ground(13, 24);
g.put(16, 13, 'e');
g.put(20, 10, 'f');
g.put(18, 12, 'o');

// the tower ascent
g.plat(26, 12, 2, 'T');
g.plat(30, 10, 2, 'T');
g.plat(34, 8, 2, 'T');
g.put(27, 11, 'o'); g.put(31, 9, 'o'); g.put(35, 7, 'o');
g.put(37, 5, 'f');
g.put(38, 8, 'H'); g.put(39, 8, 'H');
g.put(38, 6, 'h'); g.put(39, 6, 'h');
g.plat(41, 6, 2, 'T');
g.put(41, 5, 'o'); g.put(42, 5, 'g');

// descent on the far side
g.plat(45, 7, 1, '-');
g.plat(48, 9, 2, 'T');
g.plat(52, 11, 2, 'T');

g.ground(55, 74);
g.put(58, 13, 'k');
g.put(60, 12, 'o');
g.spikes(63, 64);
g.put(66, 12, 'o');
g.put(68, 13, 'e');
g.put(70, 12, 'o');
g.put(72, 9, 'f');

// hidden bridge guarded by a bat
for (let x = 75; x <= 80; x++) g.put(x, 14, 'H');
g.put(77, 9, 'f');
g.put(77, 12, 'h'); g.put(78, 12, 'h');

g.ground(81, 98);
g.put(83, 12, 'o');
g.spikes(86, 87);
g.put(90, 12, 'o');
g.put(92, 13, 'e');
g.put(95, 12, 'o');

// the last steps up to the Keeper's terrace
g.plat(94, 12, 2, 'T');
g.plat(98, 10, 2, 'T');
g.ground(102, 119, 8);
g.put(106, 6, 'W'); g.put(110, 6, 'W');
g.put(105, 7, 'o'); g.put(107, 7, 'o'); g.put(109, 7, 'o');
g.put(114, 7, 'M');

export default {
  name: "The Keeper's Tower",
  sky: '#6a6f85',
  theme: { top: 14, fill: 14 },
  parallax: { hills: false, clouds: true, cloudTint: 0x9298b8 },
  rows: g.rows(),
};
