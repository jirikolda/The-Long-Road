// Paints the whole world into one RGBA pixel buffer (TILE x TILE pixels per tile).
// No DOM here, so the same code can be tested in Node and drawn to a canvas in the browser.

import { B } from './worldgen.js';
import { hash2 } from './rng.js';
import { SPR } from './sprites.js';

export const TILE = 6;

const PAL_HEX = {
  deep: ['#1d3f6b', '#183759', '#25497a'],
  water: ['#2e6aa3', '#285f94', '#4388bf'],
  sand: ['#dccb8d', '#cfbd7c', '#e8d9a2'],
  plains: ['#79a84f', '#6c9a45', '#8bba5c'],
  forest: ['#3f7240', '#376a3a', '#487c47'],
  desert: ['#dcb663', '#cfa655', '#e6c777'],
  hills: ['#7fa04d', '#729343', '#8fb25a'],
  marsh: ['#56795a', '#4c6e52', '#628767'],
  mountain: ['#857d6e', '#78705f', '#948c7c'],
  snow: ['#dfe7ee', '#cfd9e3', '#f2f6f9'],
};
const BIOME_PAL = ['deep', 'water', 'sand', 'plains', 'forest', 'desert', 'hills', 'marsh', 'mountain', 'snow'];

export const LEGEND = [
  { label: 'Pláně', color: PAL_HEX.plains[0] },
  { label: 'Les', color: PAL_HEX.forest[0] },
  { label: 'Kopce', color: '#8aac55' },
  { label: 'Hory', color: '#a39c8c' },
  { label: 'Sníh', color: PAL_HEX.snow[2] },
  { label: 'Poušť', color: PAL_HEX.desert[0] },
  { label: 'Bažina', color: PAL_HEX.marsh[0] },
  { label: 'Jezero', color: PAL_HEX.water[0] },
  { label: 'Moře', color: PAL_HEX.deep[0] },
  { label: 'Cesta', color: '#d9b97a' },
];

const rgbCache = new Map();
export function rgb(hex) {
  let c = rgbCache.get(hex);
  if (!c) {
    c = [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
    rgbCache.set(hex, c);
  }
  return c;
}
const PAL = {};
for (const k in PAL_HEX) PAL[k] = PAL_HEX[k].map(rgb);

export function buildMapImage(world) {
  const { size, biome, roadMask, elev, seedInt, towns } = world;
  const W = size * TILE;
  const data = new Uint8ClampedArray(W * W * 4);
  const T = TILE;

  const put = (x, y, c, f = 1) => {
    if (x < 0 || y < 0 || x >= W || y >= W) return;
    const o = (y * W + x) * 4;
    data[o] = c[0] * f; data[o + 1] = c[1] * f; data[o + 2] = c[2] * f; data[o + 3] = 255;
  };
  const stamp = (spr, x0, y0, mirror = false) => {
    const rows = spr.rows;
    for (let y = 0; y < rows.length; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        const ch = mirror ? row[row.length - 1 - x] : row[x];
        if (ch === '.') continue;
        const hex = spr.pal[ch];
        if (hex) put(x0 + x, y0 + y, rgb(hex));
      }
    }
  };
  const isWaterAt = (tx, ty) => {
    if (tx < 0 || ty < 0 || tx >= size || ty >= size) return true;
    const b = biome[ty * size + tx];
    return b === B.DEEP || b === B.WATER;
  };

  // Ground colour for every pixel.
  for (let ty = 0; ty < size; ty++) {
    for (let tx = 0; tx < size; tx++) {
      const i = ty * size + tx;
      const b = biome[i];
      const pal = PAL[BIOME_PAL[b]];
      const land = b !== B.DEEP && b !== B.WATER;
      const f = land ? 0.93 + 0.14 * elev[i] : 1;
      for (let py = 0; py < T; py++) {
        for (let px = 0; px < T; px++) {
          const gx = tx * T + px, gy = ty * T + py;
          const r = hash2(gx, gy, seedInt + 7);
          put(gx, gy, r < 0.14 ? pal[1] : r > 0.9 ? pal[2] : pal[0], f);
        }
      }
    }
  }

  // Decoration per tile.
  for (let ty = 0; ty < size; ty++) {
    for (let tx = 0; tx < size; tx++) {
      const i = ty * size + tx;
      const b = biome[i];
      const x0 = tx * T, y0 = ty * T;
      const h = (k) => hash2(tx, ty, seedInt + k);
      if (b === B.WATER || b === B.DEEP) {
        const wave = b === B.DEEP ? [60, 90, 130] : [120, 170, 215];
        if (h(11) < 0.25) {
          const wx = x0 + 1 + ((h(12) * 3) | 0), wy = y0 + 1 + ((h(13) * 4) | 0);
          put(wx, wy, wave); put(wx + 1, wy, wave);
        }
        // Foam where water meets land.
        const foam = [200, 225, 240];
        if (!isWaterAt(tx - 1, ty)) for (let p = 0; p < T; p++) if (hash2(x0, y0 + p, seedInt + 21) < 0.75) put(x0, y0 + p, foam);
        if (!isWaterAt(tx + 1, ty)) for (let p = 0; p < T; p++) if (hash2(x0 + T - 1, y0 + p, seedInt + 22) < 0.75) put(x0 + T - 1, y0 + p, foam);
        if (!isWaterAt(tx, ty - 1)) for (let p = 0; p < T; p++) if (hash2(x0 + p, y0, seedInt + 23) < 0.75) put(x0 + p, y0, foam);
        if (!isWaterAt(tx, ty + 1)) for (let p = 0; p < T; p++) if (hash2(x0 + p, y0 + T - 1, seedInt + 24) < 0.75) put(x0 + p, y0 + T - 1, foam);
      } else if (b === B.FOREST) {
        if (h(31) < 0.88) stamp(SPR.tree, x0, y0 + ((h(32) * 2) | 0) - 1, h(33) < 0.5);
      } else if (b === B.HILLS) {
        if (h(41) < 0.85) stamp(SPR.hill, x0, y0, h(42) < 0.5);
      } else if (b === B.MOUNTAIN) {
        if (((tx + ty) & 1) === 0 || h(53) < 0.2) stamp(SPR.mountain, x0, y0, h(51) < 0.5);
      } else if (b === B.SNOW) {
        if (((tx + ty) & 1) === 0 || h(54) < 0.2) stamp(SPR.snow, x0, y0, h(52) < 0.5);
      } else if (b === B.DESERT) {
        if (h(61) < 0.3) {
          const dx = x0 + 1 + ((h(62) * 2) | 0), dy = y0 + 1 + ((h(63) * 4) | 0);
          const light = PAL.desert[2];
          put(dx, dy + 1, light); put(dx + 1, dy, light); put(dx + 2, dy, light); put(dx + 3, dy + 1, light);
        }
        if (h(64) < 0.035) stamp(SPR.cactus, x0 + 1, y0 + 1);
      } else if (b === B.PLAINS) {
        if (h(71) < 0.25) {
          const gx = x0 + ((h(72) * 5) | 0), gy = y0 + 1 + ((h(73) * 4) | 0);
          put(gx, gy, [88, 138, 62]); put(gx, gy - 1, [88, 138, 62]);
        }
        if (h(74) < 0.04) {
          const fl = [[250, 245, 235], [255, 214, 90], [240, 140, 170]][(h(75) * 3) | 0];
          put(x0 + ((h(76) * 6) | 0), y0 + ((h(77) * 6) | 0), fl);
        }
      } else if (b === B.MARSH) {
        if (h(81) < 0.45) {
          const px = x0 + ((h(82) * 4) | 0), py = y0 + 3 + ((h(83) * 3) | 0);
          put(px, py, [61, 107, 134]); put(px + 1, py, [61, 107, 134]);
        }
        if (h(84) < 0.2) stamp(SPR.reed, x0 + 1, y0 + 1);
      }
    }
  }

  // Roads and bridges: dark edge pass, then lighter centre pass, so tiles join seamlessly.
  const hasRoad = (tx, ty) => tx >= 0 && ty >= 0 && tx < size && ty < size && roadMask[ty * size + tx] > 0;
  const strips = (x0, y0, n, e, s, w, lo, hi, paint) => {
    for (let y = lo; y <= hi; y++) for (let x = lo; x <= hi; x++) paint(x0 + x, y0 + y);
    if (n) for (let y = 0; y < lo; y++) for (let x = lo; x <= hi; x++) paint(x0 + x, y0 + y);
    if (s) for (let y = hi + 1; y < T; y++) for (let x = lo; x <= hi; x++) paint(x0 + x, y0 + y);
    if (w) for (let x = 0; x < lo; x++) for (let y = lo; y <= hi; y++) paint(x0 + x, y0 + y);
    if (e) for (let x = hi + 1; x < T; x++) for (let y = lo; y <= hi; y++) paint(x0 + x, y0 + y);
  };
  const ROAD_EDGE = rgb('#6b4a2a'), BRIDGE_EDGE = rgb('#3b2412');
  for (let pass = 0; pass < 2; pass++) {
    for (let ty = 0; ty < size; ty++) {
      for (let tx = 0; tx < size; tx++) {
        const m = roadMask[ty * size + tx];
        if (!m) continue;
        const n = hasRoad(tx, ty - 1), e = hasRoad(tx + 1, ty), s = hasRoad(tx, ty + 1), w = hasRoad(tx - 1, ty);
        const bridge = m === 2;
        let paint;
        if (pass === 0) {
          const c = bridge ? BRIDGE_EDGE : ROAD_EDGE;
          paint = (x, y) => put(x, y, c);
          strips(tx * T, ty * T, n, e, s, w, 1, 4, paint);
        } else {
          paint = (x, y) => {
            const r = hash2(x, y, seedInt + 91);
            const c = bridge ? (r < 0.5 ? rgb('#b07a43') : rgb('#9a6a38')) : (r < 0.7 ? rgb('#d9b97a') : rgb('#cfa968'));
            put(x, y, c);
          };
          strips(tx * T, ty * T, n, e, s, w, 2, 3, paint);
        }
      }
    }
  }

  // Towns sit on top of everything.
  for (const t of towns) stamp(SPR.town, t.x * T + 3 - 6, t.y * T + 3 - 6);

  return { width: W, height: W, data };
}
