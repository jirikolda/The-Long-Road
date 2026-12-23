// Graphical trophies (task 24). The look comes from the journey key, the metal from the ending. No DOM.

import { hashString, mulberry32 } from './rng.js';

export const SIZE = 32;
export const SHAPES = ['cup', 'star', 'obelisk', 'lantern', 'wheel'];
export const METALS = { // light, mid, dark
  together: ['#fff0a0', '#f4c24e', '#a8741c'],
  all: ['#ffffff', '#c3cbe0', '#737d9c'],
  'one-less': ['#ffc99a', '#cd7f45', '#7d4522'],
  hard: ['#a9b0c0', '#6c7388', '#3c4152'],
};
const GEMS = ['#e2503c', '#3fb6e8', '#56c45a', '#b56ae0', '#f4f0e0'];
const BASES = [['#8a5a34', '#5a3820'], ['#8b90a0', '#565b6c'], ['#3a3f55', '#20263c']];

export function trophySpec(key, ending) {
  const r = mulberry32(hashString(String(key))), pick = (n) => Math.floor(r() * n);
  return {
    shape: SHAPES[pick(SHAPES.length)],
    metal: METALS[ending] ? ending : 'all',
    gem: GEMS[pick(GEMS.length)],
    base: pick(BASES.length),
    width: pick(3), // 0..2 extra pixels on each side
    tall: pick(3),
    band: pick(3), // plinth inlay
  };
}

// Paints on a SIZE x SIZE canvas context. Every shape is symmetric about the middle and stands on the plinth (y 25).
export function paintTrophy(c, spec) {
  const [hi, mid, lo] = METALS[spec.metal], [wood, shade] = BASES[spec.base];
  const box = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  // one metal row, centred: light left edge, dark right edge
  const row = (y, half) => { box(16 - half, y, half * 2, 1, mid); box(16 - half, y, 1, 1, hi); box(15 + half, y, 1, 1, lo); };
  const gem = (x, y) => { box(x, y, 2, 2, spec.gem); box(x, y, 1, 1, '#ffffff'); };
  c.clearRect(0, 0, SIZE, SIZE);
  const w = spec.width, t = spec.tall;
  if (spec.shape === 'cup') {
    const top = 7 - t, half = 6 + w;
    for (let y = top; y < 18; y++) row(y, Math.max(2, half - Math.max(0, y - 13)));
    box(16 - half, top, half * 2, 1, hi);
    for (const x of [16 - half - 3, 16 + half + 1]) { box(x, top + 2, 2, 1, mid); box(x, top + 6, 2, 1, mid); }
    box(16 - half - 3, top + 2, 1, 5, mid); box(18 + half, top + 2, 1, 5, lo);
    for (let y = 18; y < 23; y++) row(y, 2);
    row(23, 4); row(24, 5);
    gem(15, 10);
  } else if (spec.shape === 'star') {
    const top = 2 + (2 - t);
    [1, 1, 2, 2, 8 + w, 7 + w, 5, 4, 5, 5].forEach((h, i) => row(top + i, h));
    for (const [y, x] of [[10, 4], [11, 5]]) { box(16 - x - 1, top + y, 3, 1, mid); box(16 + x - 2, top + y, 3, 1, lo); }
    for (let y = top + 10; y < 23; y++) row(y, 1);
    row(23, 3); row(24, 5);
    gem(15, top + 6);
  } else if (spec.shape === 'obelisk') {
    const top = 5 - t * 2;
    [1, 2, 3].forEach((h, i) => row(top + i, h));
    for (let y = top + 3; y < 23; y++) row(y, 3 + (y > 18 ? 1 : 0) + (w > 1 && y > 13 ? 1 : 0));
    row(23, 6 + w); row(24, 6 + w);
    gem(15, top + 7);
  } else if (spec.shape === 'lantern') {
    const top = 6 - t, half = 5 + w;
    box(13, top - 3, 6, 1, mid); box(13, top - 2, 1, 2, mid); box(18, top - 2, 1, 2, lo);
    row(top, 3); row(top + 1, half); row(top + 2, half + 1);
    for (let y = top + 3; y < 20; y++) { row(y, half); box(17 - half, y, half * 2 - 2, 1, '#ffd96a'); box(15, y, 2, 1, mid); }
    row(20, half + 1); row(21, half);
    for (let y = 22; y < 24; y++) row(y, 2);
    row(24, 5);
    gem(15, 12);
  } else { // wheel
    const R = 8 + w, cy = 23 - R;
    for (let y = -R; y < R; y++) {
      for (let x = -R; x < R; x++) {
        const dx = x + 0.5, dy = y + 0.5, d = Math.hypot(dx, dy);
        const rim = d <= R && d > R - 2.2, spoke = d < R - 2 && (Math.abs(dx) < 1 || Math.abs(dy) < 1 || (t > 0 && Math.abs(Math.abs(dx) - Math.abs(dy)) < 0.8));
        if (rim || spoke || d < 2.6) box(16 + x, cy + y, 1, 1, dx + dy < -4 ? hi : dx + dy > 5 ? lo : mid);
      }
    }
    row(23, 4); row(24, 6);
    gem(15, cy - 1);
  }
  box(7, 25, 18, 2, wood); box(5, 27, 22, 4, wood); box(5, 30, 22, 1, shade); box(26, 27, 1, 4, shade);
  if (spec.band === 0) box(12, 28, 8, 2, mid);
  else if (spec.band === 1) for (const x of [8, 15, 22]) box(x, 28, 2, 2, mid);
  else box(7, 28, 18, 1, lo);
}
