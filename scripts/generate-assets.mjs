// Generates all game art as original pixel-art PNGs into public/assets/.
// No external downloads — everything here is drawn in code and is CC0.
// Run with: npm run assets
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = join(ROOT, 'public', 'assets');

// ---------- minimal PNG encoder (RGBA, no interlace) ----------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function pngChunk(type, data) {
  const out = Buffer.alloc(8 + data.length + 4);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}
function encodePNG(img) {
  const { w, h, d } = img;
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (w * 4 + 1)] = 0; // filter: none
    Buffer.from(d.buffer, y * w * 4, w * 4).copy(raw, y * (w * 4 + 1) + 1);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', deflateSync(raw, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

// ---------- tiny drawing surface ----------
function hex(c) {
  // '#rrggbb' or '#rrggbbaa' -> [r,g,b,a]
  const n = c.replace('#', '');
  return [
    parseInt(n.slice(0, 2), 16),
    parseInt(n.slice(2, 4), 16),
    parseInt(n.slice(4, 6), 16),
    n.length === 8 ? parseInt(n.slice(6, 8), 16) : 255,
  ];
}
class Img {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.d = new Uint8Array(w * h * 4);
  }
  px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = (y * this.w + x) * 4;
    const [r, g, b, a] = typeof c === 'string' ? hex(c) : c;
    if (a === 255) {
      this.d[i] = r; this.d[i + 1] = g; this.d[i + 2] = b; this.d[i + 3] = 255;
    } else {
      const oa = this.d[i + 3] / 255, na = a / 255, out = na + oa * (1 - na);
      if (out <= 0) return;
      this.d[i] = (r * na + this.d[i] * oa * (1 - na)) / out;
      this.d[i + 1] = (g * na + this.d[i + 1] * oa * (1 - na)) / out;
      this.d[i + 2] = (b * na + this.d[i + 2] * oa * (1 - na)) / out;
      this.d[i + 3] = out * 255;
    }
  }
  rect(x, y, w, h, c) {
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) this.px(xx, yy, c);
  }
  hline(x, y, w, c) { this.rect(x, y, w, 1, c); }
  vline(x, y, h, c) { this.rect(x, y, 1, h, c); }
  disc(cx, cy, r, c) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++)
      if (x * x + y * y <= r * r + r * 0.6) this.px(cx + x, cy + y, c);
  }
  ring(cx, cy, r, c) {
    for (let y = -r - 1; y <= r + 1; y++) for (let x = -r - 1; x <= r + 1; x++) {
      const d2 = x * x + y * y;
      if (d2 <= r * r + r * 0.6 && d2 >= (r - 1) * (r - 1)) this.px(cx + x, cy + y, c);
    }
  }
  blit(src, dx, dy) {
    for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
      const i = (y * src.w + x) * 4;
      if (src.d[i + 3] > 0) this.px(dx + x, dy + y, [src.d[i], src.d[i + 1], src.d[i + 2], src.d[i + 3]]);
    }
  }
  scaled(n) {
    const out = new Img(this.w * n, this.h * n);
    for (let y = 0; y < out.h; y++) for (let x = 0; x < out.w; x++) {
      const i = ((y / n | 0) * this.w + (x / n | 0)) * 4, j = (y * out.w + x) * 4;
      out.d[j] = this.d[i]; out.d[j + 1] = this.d[i + 1]; out.d[j + 2] = this.d[i + 2]; out.d[j + 3] = this.d[i + 3];
    }
    return out;
  }
}
function sheet(frames, scale = 2) {
  const fw = frames[0].w, fh = frames[0].h;
  const strip = new Img(fw * frames.length, fh);
  frames.forEach((f, i) => strip.blit(f, i * fw, 0));
  return strip.scaled(scale);
}
function save(rel, img) {
  const file = join(ASSETS, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, encodePNG(img));
  console.log(`wrote ${rel} (${img.w}x${img.h})`);
}

// ---------- palette ----------
const P = {
  skin: '#f2c9a1', skinShade: '#d9a878',
  hair: '#3a2a1e', hairHi: '#5a4230',
  shirt: '#2ec4b6', shirtShade: '#1d8f85',
  skirt: '#e05a6d', skirtShade: '#b04353',
  shoe: '#5c4432',
  frame: '#22335c', lensGlass: '#bfe8ffd0', lensGlow: '#eaffffee', glint: '#ffffff',
  minHair: '#191512', minShirt: '#ffd23f', minShirtShade: '#d9a91f', minShort: '#3d5a80',
  outline: '#26202a',
};

// ---------- Htoo (player) 16x24, facing right ----------
// pose: { bob, legs:'stand'|[frontDx,backDx]|'tuck'|'split', arms:'down'|'run1'|'run2'|'up'|'focus', focus }
function drawHtoo(pose) {
  const g = new Img(16, 24);
  const bob = pose.bob || 0;
  // ponytail (behind, on the left since she faces right)
  g.rect(1, 4 + bob + (pose.tailUp ? -1 : 0), 3, 5, P.hair);
  g.px(1, 9 + bob + (pose.tailUp ? -1 : 0), P.hair);
  // head hair cap
  g.rect(4, 0 + bob, 9, 3, P.hair);
  g.rect(3, 1 + bob, 11, 2, P.hair);
  g.px(5, 0 + bob, P.hairHi); g.px(6, 0 + bob, P.hairHi);
  // face
  g.rect(4, 3 + bob, 9, 6, P.skin);
  // side hair / bangs
  g.rect(3, 3 + bob, 1, 5, P.hair);
  g.rect(4, 3 + bob, 2, 1, P.hair);
  g.rect(11, 3 + bob, 2, 2, P.hair);
  // glasses (rows 5-6)
  const lens = pose.focus ? P.lensGlow : P.lensGlass;
  g.hline(4, 5 + bob, 9, P.frame);
  g.rect(5, 5 + bob, 2, 2, lens);
  g.rect(9, 5 + bob, 2, 2, lens);
  g.px(4, 6 + bob, P.frame); g.px(7, 6 + bob, P.frame); g.px(8, 6 + bob, P.frame); g.px(11, 6 + bob, P.frame);
  g.px(7, 5 + bob, P.frame); g.px(8, 5 + bob, P.frame);
  g.px(6, 5 + bob, P.glint); g.px(10, 5 + bob, P.glint);
  if (pose.focus) { g.px(5, 6 + bob, P.glint); g.px(9, 6 + bob, P.glint); g.px(12, 5 + bob, '#aef4ff'); }
  // mouth
  g.px(9, 8 + bob, P.skinShade);
  // body / shirt
  g.rect(5, 9 + bob, 6, 6, P.shirt);
  g.rect(5, 13 + bob, 6, 2, P.shirtShade);
  // arms
  if (pose.arms === 'up') {
    g.rect(3, 6 + bob, 1, 4, P.shirt); g.px(3, 5 + bob, P.skin);
    g.rect(12, 6 + bob, 1, 4, P.shirt); g.px(12, 5 + bob, P.skin);
  } else if (pose.arms === 'focus') {
    g.rect(3, 10 + bob, 1, 4, P.shirt); g.px(3, 13 + bob, P.skin);
    g.px(12, 9 + bob, P.shirt); g.px(12, 8 + bob, P.skin); g.px(12, 7 + bob, P.skin);
  } else if (pose.arms === 'run1') {
    g.rect(3, 11 + bob, 1, 3, P.shirt); g.px(3, 13 + bob, P.skin);
    g.rect(12, 9 + bob, 1, 3, P.shirt); g.px(12, 11 + bob, P.skin);
  } else if (pose.arms === 'run2') {
    g.rect(3, 9 + bob, 1, 3, P.shirt); g.px(3, 11 + bob, P.skin);
    g.rect(12, 11 + bob, 1, 3, P.shirt); g.px(12, 13 + bob, P.skin);
  } else {
    g.rect(4, 10 + bob, 1, 4, P.shirt); g.px(4, 13 + bob, P.skin);
    g.rect(11, 10 + bob, 1, 4, P.shirt); g.px(11, 13 + bob, P.skin);
  }
  // skirt
  g.rect(5, 15 + bob, 6, 1, P.skirt);
  g.rect(4, 16 + bob, 8, 2, P.skirt);
  g.hline(4, 17 + bob, 8, P.skirtShade);
  // legs + shoes
  if (pose.legs === 'tuck') {
    g.rect(6, 18 + bob, 2, 2, P.skin); g.rect(9, 18 + bob, 2, 2, P.skin);
    g.rect(6, 20 + bob, 2, 2, P.shoe); g.rect(9, 20 + bob, 2, 2, P.shoe);
  } else if (pose.legs === 'split') {
    g.rect(4, 18, 2, 3, P.skin); g.rect(10, 18, 2, 3, P.skin);
    g.rect(4, 21, 2, 2, P.shoe); g.rect(10, 21, 2, 2, P.shoe);
  } else if (Array.isArray(pose.legs)) {
    const [fdx, bdx, raise] = pose.legs;
    g.rect(9 + fdx, 18, 2, 4 - (raise === 'front' ? 2 : 0), P.skin);
    g.rect(9 + fdx, 22 - (raise === 'front' ? 2 : 0), 2, 2, P.shoe);
    g.rect(5 + bdx, 18, 2, 4 - (raise === 'back' ? 2 : 0), P.skin);
    g.rect(5 + bdx, 22 - (raise === 'back' ? 2 : 0), 2, 2, P.shoe);
  } else {
    g.rect(5, 18, 2, 4, P.skin); g.rect(9, 18, 2, 4, P.skin);
    g.rect(5, 22, 2, 2, P.shoe); g.rect(9, 22, 2, 2, P.shoe);
  }
  return g;
}
// frames: 0 idle0, 1 idle1, 2-5 run, 6 jump, 7 fall, 8 focus0, 9 focus1
save('sprites/htoo/htoo.png', sheet([
  drawHtoo({ legs: 'stand', arms: 'down' }),
  drawHtoo({ legs: 'stand', arms: 'down', bob: 1 }),
  drawHtoo({ legs: [1, -1], arms: 'run1', tailUp: true }),
  drawHtoo({ legs: [0, 0, 'back'], arms: 'run2', bob: 1 }),
  drawHtoo({ legs: [-1, 1], arms: 'run2', tailUp: true }),
  drawHtoo({ legs: [0, 0, 'front'], arms: 'run1', bob: 1 }),
  drawHtoo({ legs: 'tuck', arms: 'up', tailUp: true }),
  drawHtoo({ legs: 'split', arms: 'up' }),
  drawHtoo({ legs: 'stand', arms: 'focus', focus: true }),
  drawHtoo({ legs: 'stand', arms: 'focus', focus: true, bob: 1 }),
]));

// ---------- Min 16x24 ----------
function drawMin(pose) {
  const g = new Img(16, 24);
  const bob = pose.bob || 0;
  g.rect(4, 0 + bob, 9, 3, P.minHair);
  g.rect(3, 1 + bob, 11, 3, P.minHair);
  g.px(6, 0 + bob, '#3a332c');
  g.rect(4, 3 + bob, 9, 6, P.skin);
  g.rect(3, 3 + bob, 1, 3, P.minHair);
  g.rect(12, 3 + bob, 1, 3, P.minHair);
  g.rect(4, 3 + bob, 9, 1, P.minHair);
  // eyes
  if (pose.sad) { g.px(6, 6 + bob, P.outline); g.px(10, 6 + bob, P.outline); g.px(9, 8 + bob, P.skinShade); }
  else { g.px(6, 5 + bob, P.outline); g.px(10, 5 + bob, P.outline); g.hline(8, 8 + bob, 2, P.skinShade); }
  // shirt
  g.rect(5, 9 + bob, 6, 6, P.minShirt);
  g.rect(5, 13 + bob, 6, 2, P.minShirtShade);
  // arms
  if (pose.arms === 'up') {
    g.rect(3, 5 + bob, 1, 5, P.minShirt); g.px(3, 4 + bob, P.skin);
    g.rect(12, 5 + bob, 1, 5, P.minShirt); g.px(12, 4 + bob, P.skin);
  } else if (pose.arms === 'half') {
    g.rect(3, 7 + bob, 1, 5, P.minShirt); g.px(3, 6 + bob, P.skin);
    g.rect(12, 7 + bob, 1, 5, P.minShirt); g.px(12, 6 + bob, P.skin);
  } else {
    g.rect(4, 10 + bob, 1, 4, P.minShirt); g.px(4, 13 + bob, P.skin);
    g.rect(11, 10 + bob, 1, 4, P.minShirt); g.px(11, 13 + bob, P.skin);
  }
  // shorts
  g.rect(5, 15 + bob, 6, 3, P.minShort);
  // legs
  g.rect(5, 18, 2, 4, P.skin); g.rect(9, 18, 2, 4, P.skin);
  g.rect(5, 22, 2, 2, P.shoe); g.rect(9, 22, 2, 2, P.shoe);
  return g;
}
// frames: 0 sad0, 1 sad1, 2 cheer0, 3 cheer1
save('sprites/min/min.png', sheet([
  drawMin({ sad: true, arms: 'down' }),
  drawMin({ sad: true, arms: 'down', bob: 1 }),
  drawMin({ arms: 'up' }),
  drawMin({ arms: 'half', bob: 1 }),
]));

// ---------- portraits 24x24 (drawn large, scaled 4x) ----------
function portraitHtoo() {
  const g = new Img(24, 24);
  g.rect(2, 6, 4, 12, P.hair); // ponytail
  g.rect(5, 0, 15, 5, P.hair);
  g.rect(4, 2, 17, 4, P.hair);
  g.px(8, 0, P.hairHi); g.px(9, 0, P.hairHi); g.px(10, 1, P.hairHi);
  g.rect(5, 5, 15, 12, P.skin);
  g.rect(4, 5, 2, 8, P.hair);
  g.rect(19, 5, 2, 6, P.hair);
  g.rect(5, 5, 4, 2, P.hair); g.rect(15, 5, 5, 2, P.hair);
  // glasses
  g.hline(5, 9, 15, P.frame);
  g.rect(6, 9, 4, 4, P.lensGlass); g.rect(14, 9, 4, 4, P.lensGlass);
  g.rect(6, 8, 4, 1, P.frame); g.rect(14, 8, 4, 1, P.frame);
  g.rect(6, 13, 4, 1, P.frame); g.rect(14, 13, 4, 1, P.frame);
  g.vline(5, 9, 4, P.frame); g.vline(10, 9, 4, P.frame);
  g.vline(13, 9, 4, P.frame); g.vline(18, 9, 4, P.frame);
  g.hline(11, 10, 2, P.frame);
  g.px(7, 10, P.glint); g.px(15, 10, P.glint);
  // nose + smile
  g.px(12, 14, P.skinShade);
  g.hline(11, 16, 3, '#b0644a');
  // shoulders
  g.rect(4, 19, 17, 5, P.shirt);
  g.rect(4, 19, 17, 1, P.shirtShade);
  g.rect(10, 17, 5, 2, P.skin);
  return g.scaled(4);
}
function portraitMin(sad) {
  const g = new Img(24, 24);
  g.rect(5, 0, 15, 5, P.minHair);
  g.rect(4, 2, 17, 5, P.minHair);
  g.px(8, 1, '#3a332c'); g.px(9, 1, '#3a332c');
  g.rect(5, 5, 15, 12, P.skin);
  g.rect(4, 5, 2, 6, P.minHair);
  g.rect(19, 5, 2, 6, P.minHair);
  g.rect(5, 5, 15, 2, P.minHair);
  if (sad) {
    g.rect(7, 10, 2, 2, P.outline); g.rect(15, 10, 2, 2, P.outline);
    g.px(6, 9, P.minHair); g.px(16, 9, P.minHair); // worried brows
    g.hline(11, 16, 3, '#b0644a'); g.px(11, 17, '#b0644a');
  } else {
    g.rect(7, 10, 2, 2, P.outline); g.rect(15, 10, 2, 2, P.outline);
    g.hline(10, 16, 5, '#b0644a'); g.px(10, 15, '#b0644a'); g.px(14, 15, '#b0644a');
  }
  g.px(12, 13, P.skinShade);
  g.rect(4, 19, 17, 5, P.minShirt);
  g.rect(4, 19, 17, 1, P.minShirtShade);
  g.rect(10, 17, 5, 2, P.skin);
  return g.scaled(4);
}
save('ui/portrait-htoo.png', portraitHtoo());
save('ui/portrait-min.png', portraitMin(true));
save('ui/portrait-min-happy.png', portraitMin(false));

// ---------- enemies ----------
function drawSlime(squash) {
  const g = new Img(16, 12);
  const top = squash ? 4 : 2, left = squash ? 1 : 2, right = squash ? 15 : 14;
  for (let y = top; y < 12; y++) {
    const t = (y - top) / (12 - top);
    const inset = Math.round((1 - Math.sin(Math.min(1, t * 1.4) * Math.PI / 2)) * 4);
    g.hline(left + inset, y, right - left - inset * 2, '#6ab04c');
    g.px(left + inset, y, '#4a8038'); g.px(right - 1 - inset, y, '#4a8038');
  }
  g.hline(left + 3, top, right - left - 6, '#8fd06f');
  const ey = squash ? 7 : 6;
  g.rect(5, ey, 2, 2, '#ffffff'); g.rect(10, ey, 2, 2, '#ffffff');
  g.px(6, ey + 1, P.outline); g.px(11, ey + 1, P.outline);
  return g;
}
save('enemies/slime.png', sheet([drawSlime(false), drawSlime(true)]));

function drawBat(wingsUp) {
  const g = new Img(16, 12);
  const body = '#6c5ce7', dark = '#4b3fb5';
  g.rect(6, 4, 4, 5, body);
  g.px(6, 3, dark); g.px(9, 3, dark); // ears
  g.px(7, 5, '#ffdd55'); g.px(9, 5, '#ffdd55'); // eyes
  g.px(7, 7, '#ffffff'); // fang
  if (wingsUp) {
    g.rect(2, 1, 4, 2, dark); g.rect(10, 1, 4, 2, dark);
    g.rect(3, 3, 3, 2, body); g.rect(10, 3, 3, 2, body);
  } else {
    g.rect(2, 7, 4, 2, dark); g.rect(10, 7, 4, 2, dark);
    g.rect(3, 5, 3, 2, body); g.rect(10, 5, 3, 2, body);
  }
  return g;
}
save('enemies/bat.png', sheet([drawBat(true), drawBat(false)]));

// ---------- tileset (16 tiles of 16x16, one row) ----------
function tile(fn) { const g = new Img(16, 16); fn(g); return g; }
const noiseAt = (x, y) => ((x * 7 + y * 13 + ((x * y) % 5)) % 11) < 2;
function dirtBody(g, base, dark) {
  g.rect(0, 0, 16, 16, base);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (noiseAt(x, y)) g.px(x, y, dark);
}
const T = [
  tile(g => { // 0 grass top
    dirtBody(g, '#7a5230', '#66422a');
    g.rect(0, 0, 16, 4, '#58b04c');
    g.hline(0, 0, 16, '#79cc66');
    g.px(2, 4, '#58b04c'); g.px(7, 4, '#58b04c'); g.px(12, 4, '#58b04c');
  }),
  tile(g => dirtBody(g, '#7a5230', '#66422a')), // 1 dirt
  tile(g => { // 2 stone
    dirtBody(g, '#8d99ae', '#77839a');
    g.hline(0, 0, 16, '#aab4c4'); g.vline(0, 0, 16, '#aab4c4');
    g.hline(0, 15, 16, '#6a7488'); g.vline(15, 0, 16, '#6a7488');
    g.hline(3, 8, 6, '#77839a');
  }),
  tile(g => dirtBody(g, '#4c5568', '#414a5c')), // 3 dark stone (bg deco)
  tile(g => { // 4 brick
    g.rect(0, 0, 16, 16, '#b3543f');
    for (const y of [0, 5, 10, 15]) g.hline(0, y, 16, '#7e3a2b');
    g.vline(7, 1, 4, '#7e3a2b'); g.vline(3, 6, 4, '#7e3a2b'); g.vline(11, 6, 4, '#7e3a2b'); g.vline(7, 11, 4, '#7e3a2b');
    g.hline(0, 1, 16, '#cf7057');
  }),
  tile(g => { // 5 crate
    g.rect(0, 0, 16, 16, '#c98d4e');
    g.rect(1, 1, 14, 14, '#b3793c');
    g.rect(2, 2, 12, 12, '#c98d4e');
    for (let i = 0; i < 12; i++) { g.px(2 + i, 2 + i, '#a06a30'); g.px(13 - i, 2 + i, '#a06a30'); }
    g.rect(0, 0, 16, 1, '#e0a865'); g.rect(0, 0, 1, 16, '#e0a865');
  }),
  tile(g => { // 6 spikes (tips pointing up)
    for (const sx of [0, 5, 10]) {
      for (let y = 0; y < 10; y++) {
        const half = Math.round((y / 10) * 3);
        g.hline(sx + 2 - half, 6 + y, half * 2 + (y > 2 ? 2 : 1), y < 3 ? '#eef2f6' : '#aeb8c4');
      }
    }
    g.hline(0, 15, 16, '#77839a');
  }),
  tile(g => { // 7 hidden platform (focus-revealed)
    g.rect(0, 0, 16, 16, '#7fe3ff38');
    g.hline(0, 0, 16, '#aef4ffcc'); g.hline(0, 15, 16, '#7fe3ff88');
    g.vline(0, 0, 16, '#aef4ffcc'); g.vline(15, 0, 16, '#7fe3ff88');
    g.px(4, 5, '#ffffffb0'); g.px(11, 9, '#ffffff80'); g.px(7, 12, '#ffffff60');
  }),
  tile(g => { // 8 bridge plank
    g.rect(0, 0, 16, 6, '#a06a30');
    g.hline(0, 0, 16, '#c98d4e');
    g.hline(0, 5, 16, '#7c4f21');
    g.vline(4, 0, 6, '#7c4f21'); g.vline(11, 0, 6, '#7c4f21');
    g.vline(1, 6, 10, '#7c4f21'); g.vline(14, 6, 10, '#7c4f21');
  }),
  tile(g => { // 9 checkpoint (off)
    g.vline(7, 4, 12, '#6a7488'); g.vline(8, 4, 12, '#8d99ae');
    g.rect(5, 14, 6, 2, '#6a7488');
    g.disc(8, 3, 3, '#555f70'); g.disc(8, 3, 2, '#39424f');
  }),
  tile(g => { // 10 checkpoint (lit)
    g.vline(7, 4, 12, '#6a7488'); g.vline(8, 4, 12, '#8d99ae');
    g.rect(5, 14, 6, 2, '#6a7488');
    g.disc(8, 3, 3, '#ffd23f'); g.disc(8, 3, 2, '#fff3b0'); g.px(8, 2, '#ffffff');
  }),
  tile(g => { // 11 mossy stone top (caves)
    dirtBody(g, '#8d99ae', '#77839a');
    g.rect(0, 0, 16, 3, '#4ecdc4');
    g.hline(0, 0, 16, '#8ff0e8');
    g.px(3, 3, '#4ecdc4'); g.px(9, 3, '#4ecdc4'); g.px(14, 3, '#4ecdc4');
  }),
  tile(g => { // 12 pale cliff top (heights)
    dirtBody(g, '#9b8ea4', '#87798f');
    g.rect(0, 0, 16, 3, '#d8cfe0');
    g.hline(0, 0, 16, '#efe9f4');
  }),
  tile(g => dirtBody(g, '#7c6f86', '#6c5f76')), // 13 pale cliff fill
  tile(g => { // 14 tower brick
    g.rect(0, 0, 16, 16, '#5a5f73');
    for (const y of [0, 5, 10, 15]) g.hline(0, y, 16, '#3f4354');
    g.vline(7, 1, 4, '#3f4354'); g.vline(3, 6, 4, '#3f4354'); g.vline(11, 6, 4, '#3f4354'); g.vline(7, 11, 4, '#3f4354');
    g.hline(0, 1, 16, '#767c94');
  }),
  tile(g => { // 15 tower window (deco)
    g.rect(0, 0, 16, 16, '#5a5f73');
    g.rect(4, 3, 8, 10, '#20242f');
    g.rect(5, 4, 6, 8, '#2c3140');
    g.px(6, 5, '#ffd23f60');
  }),
];
save('tiles/tileset.png', sheet(T));

// ---------- flag (16x32) ----------
{
  const g = new Img(16, 32);
  g.vline(3, 2, 29, '#8d99ae'); g.vline(4, 2, 29, '#6a7488');
  g.disc(4, 1, 1, '#ffd23f');
  for (let y = 0; y < 8; y++) g.hline(5, 3 + y, 10 - Math.round(y * 0.9), '#e63946');
  g.hline(5, 3, 10, '#ff6b74');
  save('tiles/flag.png', g.scaled(2));
}

// ---------- cage (24x32) ----------
{
  const g = new Img(24, 32);
  g.rect(1, 2, 22, 28, '#20242fcc');
  g.rect(0, 0, 24, 2, '#8d99ae'); g.rect(0, 30, 24, 2, '#8d99ae');
  g.hline(0, 0, 24, '#aab4c4'); g.hline(0, 31, 24, '#6a7488');
  for (const x of [0, 5, 11, 17, 22]) { g.rect(x, 2, 2, 28, '#8d99ae'); g.vline(x, 2, 28, '#aab4c4'); }
  g.rect(10, 0, 4, 2, '#6a7488'); // hanger plate
  save('sprites/min/cage.png', g.scaled(2));
}

// ---------- items ----------
function drawLens(sparkle) {
  const g = new Img(12, 12);
  g.ring(5, 5, 4, '#22335c');
  g.disc(5, 5, 3, '#7fe3ff');
  g.disc(4, 4, 1, '#d8f8ff');
  const spots = [[9, 1], [1, 3], [9, 9], [2, 9]];
  const [sx, sy] = spots[sparkle % 4];
  g.px(sx, sy, '#ffffff'); g.px(sx - 1, sy, '#aef4ff80'); g.px(sx + 1, sy, '#aef4ff80');
  g.px(sx, sy - 1, '#aef4ff80'); g.px(sx, sy + 1, '#aef4ff80');
  return g;
}
save('items/lens.png', sheet([drawLens(0), drawLens(1), drawLens(2), drawLens(3)]));

// spare glasses = extra life pickup (also the HUD life icon)
{
  const g = new Img(16, 10);
  g.hline(1, 3, 14, P.frame);
  g.ring(4, 5, 3, P.frame); g.disc(4, 5, 2, P.lensGlass);
  g.ring(11, 5, 3, P.frame); g.disc(11, 5, 2, P.lensGlass);
  g.px(3, 4, '#ffffff'); g.px(10, 4, '#ffffff');
  g.hline(7, 4, 2, P.frame);
  save('items/glasses.png', g.scaled(2));
}

// ---------- backgrounds (tileable strips, transparent sky) ----------
function hillsStrip(w, h, color, dark, amp, seedStep) {
  const g = new Img(w, h);
  for (let x = 0; x < w; x++) {
    const t = (x / w) * Math.PI * 2;
    const y = Math.round(h - amp - Math.sin(t * 2) * amp * 0.45 - Math.sin(t * 5 + seedStep) * amp * 0.3);
    for (let yy = Math.max(0, y); yy < h; yy++) g.px(x, yy, yy === Math.max(0, y) ? dark : color);
  }
  return g;
}
save('tiles/hills-far.png', hillsStrip(240, 70, '#79b7a8', '#8fcabb', 22, 1.7).scaled(2));
save('tiles/hills-near.png', hillsStrip(240, 60, '#5d9e6c', '#74b583', 18, 4.2).scaled(2));
{
  const g = new Img(240, 48);
  const cloud = (cx, cy, s) => {
    g.disc(cx, cy, 6 * s, '#ffffffd8'); g.disc(cx + 7 * s, cy + 1, 5 * s, '#ffffffd8');
    g.disc(cx - 7 * s, cy + 2, 4 * s, '#ffffffd8'); g.disc(cx + 2 * s, cy - 3, 4 * s, '#ffffffd8');
  };
  cloud(40, 20, 1); cloud(130, 12, 0.8); cloud(200, 28, 1.1);
  save('tiles/clouds.png', g.scaled(2));
}

console.log('\nAll assets generated into public/assets/.');
