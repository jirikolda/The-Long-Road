// Draws the visit scene (item 14) on a small canvas, one filled pixel at a time. Static: weather particles come from weatherfx.js on a canvas above,
// the ambient animation is item 15. Every random detail is hash2(x, y, seed), so the same moment always paints the same picture.

import { hash2 } from './rng.js';
import { SPR } from './sprites.js';
import { PHASES, LOOK, ROAD_COLOR, ART } from './data/visit-data.js';

export const SCENE_PX = 3; // screen pixels per scene pixel, the same as the weather layer

// ---- Painted art (assets/scene/*.png). While an image is missing or still loading, the code-drawn art below is used instead. ----

const A = { sky: null, biomes: null, wagon: null, town: null };
const ready = (im) => !!im && im.width > 0 && im.height > 0;

// Tests (and anything else with its own pictures) hand in objects with width, height; null removes one.
export function setSceneAssets(o) { Object.assign(A, o); }

// Loads the four pictures once; resolves true when all are there. Call drawScene again afterwards.
export function loadSceneAssets(base = new URL('../assets/scene/', import.meta.url).href) {
  return Promise.all(['sky', 'biomes', 'wagon', 'town'].map((n) => new Promise((done) => {
    const im = new Image();
    im.onload = () => { A[n] = im; done(true); };
    im.onerror = () => done(false);
    im.src = base + n + '.png';
  }))).then((r) => r.every(Boolean));
}

// Draws rows [sy, sy + sh) of a sheet across the whole width, centred when the scene is narrower than the picture and mirrored side by side
// when it is wider (the mirrored joins never show a seam). dh stretches the rows vertically (used to extend the top row of the sky upwards).
function strip(c, img, sy, sh, W, dy, dh = sh) {
  const iw = img.width;
  if (W <= iw) { c.drawImage(img, Math.floor((iw - W) / 2), sy, W, sh, 0, dy, W, dh); return; }
  for (let x = 0, i = 0; x < W; x += iw, i++) {
    const w = Math.min(iw, W - x);
    if (i % 2 === 0) { c.drawImage(img, 0, sy, w, sh, x, dy, w, dh); continue; }
    // In the flipped space a point l lands at x + iw - l, so the visible part [x, x + w) is l in [iw - w, iw): the picture's last w columns.
    c.save(); c.translate(x + iw, 0); c.scale(-1, 1);
    c.drawImage(img, iw - w, sy, w, sh, iw - w, dy, w, dh);
    c.restore();
  }
}

// The wagon as the scene shows it (the map sprite is too small to read here): a canvas cover, a wooden body, a hitch pole and two wheels.
const WAGON = {
  rows: [
    '...oooooooo...',
    '..oTTTTTTTTo..',
    '.oTTtTTTTtTTo.',
    'oTTTTTTTTTTTTo',
    'oTTTTTTTTTTTTo',
    'ookkkkkkkkkkoo',
    'pppkkkkkkkkkk.',
    '..wwww..wwww..',
    '..wyyw..wyyw..',
    '..wwww..wwww..',
  ],
  pal: { o: '#2a1d17', T: '#f1e8d0', t: '#cdbd9a', k: '#7a5532', p: '#4a3320', w: '#2a1d17', y: '#c9a86a' },
};

const lerpHex = (a, b, t) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('');
};

// Draws a sprite from text rows; (x, y) is its bottom-left corner, k the pixel size in scene pixels.
function blit(c, spr, x, y, k = 1, flip = false) {
  const rows = spr.rows, w = rows[0].length, h = rows.length;
  for (let r = 0; r < h; r++) for (let q = 0; q < w; q++) {
    const ch = rows[r][flip ? w - 1 - q : q], col = ch !== '.' && spr.pal[ch];
    if (!col) continue;
    c.fillStyle = col;
    c.fillRect(Math.round(x + q * k), Math.round(y - (h - r) * k), k, k);
  }
}

function disc(c, cx, cy, r, color) {
  c.fillStyle = color;
  for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 1) c.fillRect(cx + x, cy + y, 1, 1);
}

function sky(c, W, H, hor, spec) {
  const phase = PHASES.find((p) => p.id === spec.phase);
  if (ready(A.sky)) {
    const rows = Math.floor(A.sky.height / ART.SKY_ORDER.length), sy = ART.SKY_ORDER.indexOf(spec.phase) * rows;
    // The strip's bottom row sits on the horizon; if the sky is taller than the strip its top row is stretched upwards, if shorter the top is cut.
    if (hor >= rows) { if (hor > rows) strip(c, A.sky, sy, 1, W, 0, hor - rows); strip(c, A.sky, sy, rows, W, hor - rows); }
    else strip(c, A.sky, sy + rows - hor, hor, W, 0);
  } else {
    const bands = Math.max(6, Math.round(hor / 4));
    for (let i = 0; i < bands; i++) {
      c.fillStyle = lerpHex(phase.sky[0], phase.sky[1], i / (bands - 1));
      const y0 = Math.floor((hor * i) / bands), y1 = Math.floor((hor * (i + 1)) / bands);
      c.fillRect(0, y0, W, y1 - y0);
    }
  }
  if (phase.night) {
    for (let i = 0; i < 40; i++) {
      const x = Math.floor(hash2(i, 1, spec.seed) * W), y = Math.floor(hash2(i, 2, spec.seed) * hor * 0.8);
      c.fillStyle = hash2(i, 3, spec.seed) > 0.8 ? '#ffffff' : '#9aa6d8';
      c.fillRect(x, y, 1, 1);
    }
  }
  // Sun by day (6 to 20 h), moon by night (20 to 6 h): both travel along an arc over the horizon.
  const h = spec.hour, day = h >= 6 && h < 20;
  const t = day ? (h - 6) / 14 : ((h - 20 + 24) % 24) / 10;
  const x = Math.round(W * (0.08 + 0.84 * t)), y = Math.round(hor - Math.sin(Math.PI * t) * hor * 0.78) + 2;
  for (const r of [11, 8]) disc(c, x, y, r, day ? 'rgba(255,233,160,0.13)' : 'rgba(200,215,255,0.09)');
  if (day) { disc(c, x, y, 5, '#ffe9a0'); disc(c, x, y, 3, '#fff6cf'); }
  else { disc(c, x, y, 4, '#e8ecf6'); disc(c, x + 2, y - 1, 3, lerpHex(phase.sky[0], phase.sky[1], 0.2)); }
}

const CLOUDY = new Set(['cloud', 'rain', 'storm', 'fog', 'snow', 'blizzard', 'wind']);
function clouds(c, W, hor, spec) {
  if (!CLOUDY.has(spec.weather)) return;
  const dark = spec.weather === 'storm' ? '#3a4058' : spec.weather === 'rain' || spec.weather === 'cloud' ? '#7b86a0' : '#c9d2e2';
  const n = spec.weather === 'wind' ? 3 : 6;
  for (let i = 0; i < n; i++) {
    const w = 14 + Math.floor(hash2(i, 5, spec.seed) * 14), x = Math.floor(hash2(i, 6, spec.seed) * (W + w)) - w, y = 3 + Math.floor(hash2(i, 7, spec.seed) * hor * 0.4);
    c.fillStyle = dark;
    c.fillRect(x + 2, y, w - 4, 3);
    c.fillRect(x, y + 2, w, 3);
    c.fillRect(x + 4, y - 2, Math.floor(w / 2), 3);
  }
}

function far(c, W, hor, look, spec) {
  if (ready(A.biomes)) {
    const rows = Math.floor(A.biomes.height / ART.BIOME_COUNT);
    strip(c, A.biomes, (spec.biome - 1) * rows, rows, W, hor - rows);   // bottom-aligned: the last row is the horizon
    return;
  }
  const seed = spec.seed + spec.biome;
  c.fillStyle = look.far;
  if (look.shape === 'sea') { c.fillRect(0, hor - 6, W, 6); c.fillStyle = '#6aa0d8'; for (let x = 0; x < W; x += 5) c.fillRect(x + Math.floor(hash2(x, 9, seed) * 3), hor - 3, 2, 1); return; }
  if (look.shape === 'sprite') {
    const spr = SPR[look.sprite], k = look.sprite === 'tree' ? 2 : 3, w = spr.rows[0].length * k;
    for (let x = -w / 2, i = 0; x < W; x += w * 0.8, i++) {
      const jitter = Math.floor(hash2(i, 11, seed) * 4);
      blit(c, spr, Math.round(x), hor + jitter - 1, k, hash2(i, 12, seed) > 0.5);
    }
    c.fillStyle = look.far; c.fillRect(0, hor - k - 1, W, k + 1);
    return;
  }
  // 'rolls' and 'dunes': a gently moving silhouette line; dunes are steeper and lighter on top.
  const amp = look.shape === 'dunes' ? 7 : 5, len = look.shape === 'dunes' ? 26 : 36;
  for (let x = 0; x < W; x++) {
    const hgt = Math.round(3 + amp * (0.5 + 0.5 * Math.sin((x / len) * Math.PI * 2 + hash2(0, 13, seed) * 6)) + (look.shape === 'rolls' ? 1.5 * Math.sin(x / 9) : 0));
    c.fillRect(x, hor - hgt, 1, hgt + 1);
  }
}

// A hazy ridge far behind the painted horizon gives the picture depth; its colour sinks into the sky of the hour.
function haze(c, W, hor, look, spec) {
  if (look.shape === 'sea') return;
  const phase = PHASES.find((p) => p.id === spec.phase), seed = spec.seed + spec.biome;
  const tall = look.shape === 'dunes' ? 14 : 20;
  for (const [mix, lift, len] of [[0.25, tall, 23], [0.5, tall - 6, 15]]) {
    c.fillStyle = lerpHex(phase.sky[1], look.far, mix);
    const at = hash2(lift, 71, seed) * 6;
    for (let x = 0; x < W; x++) {
      const h = Math.round(lift + 4 * Math.sin(x / len + at) + 2 * Math.sin(x / 6 + at * 3));
      c.fillRect(x, hor - h, 1, h);
    }
  }
}

function ground(c, W, H, hor, look, spec) {
  const [a, b] = look.ground, deep = lerpHex(b, '#0e1220', 0.28), light = lerpHex(a, '#ffffff', 0.18);
  // Soft bands that darken towards the viewer, each joined to the next by a dithered row.
  const tones = [a, lerpHex(a, b, 0.5), b, lerpHex(b, deep, 0.5), deep], n = H - hor;
  tones.forEach((tone, i) => {
    const y0 = hor + Math.floor((n * i) / tones.length), y1 = hor + Math.floor((n * (i + 1)) / tones.length);
    c.fillStyle = tone; c.fillRect(0, y0, W, y1 - y0);
    if (i) for (let x = (i % 2) * 2; x < W; x += 4) c.fillRect(x, y0 - 1, 2, 1);
  });
  // Speckles: tufts, pebbles, snow glints.
  for (let i = 0; i < W; i++) {
    const x = Math.floor(hash2(i, 21, spec.seed) * W), y = hor + 2 + Math.floor(hash2(i, 22, spec.seed) * (n - 3));
    c.fillStyle = hash2(i, 23, spec.seed) > 0.5 ? deep : light;
    c.fillRect(x, y, 2, 1);
  }
  if (look.pools) {
    for (let i = 0; i < 5; i++) {
      const x = Math.floor(hash2(i, 31, spec.seed) * (W - 18)), y = hor + 3 + Math.floor(hash2(i, 32, spec.seed) * (n - 8));
      c.fillStyle = '#3d5d6a'; c.fillRect(x + 2, y, 12, 1); c.fillRect(x, y + 1, 16, 2); c.fillRect(x + 3, y + 3, 9, 1);
      c.fillStyle = '#7fa8b4'; c.fillRect(x + 4, y + 1, 5, 1);
    }
  }
}

// The road runs across the ground; at a ford a river crosses it first, and the road goes over planks.
function road(c, W, H, hor, look, spec) {
  const y0 = hor + Math.round((H - hor) * 0.36), y1 = y0 + 10, rx = Math.round(W * 0.74);
  if (look.river) {
    // The river widens towards the viewer, so it reads as running water rather than a lake.
    for (let y = hor; y < H; y++) {
      const d = y - hor, w = 6 + Math.round(d * 0.5), x = rx + Math.round(3 * Math.sin(d / 7)) - (w >> 1);
      c.fillStyle = '#4f86c2'; c.fillRect(x, y, w, 1);
      c.fillStyle = '#c9d8a0'; c.fillRect(x - 1, y, 1, 1); c.fillRect(x + w, y, 1, 1);
      if (d % 4 === 2) { c.fillStyle = '#a8d0f0'; c.fillRect(x + 1 + Math.floor(hash2(d, 43, spec.seed) * (w - 4)), y, 3, 1); }
    }
  }
  c.fillStyle = ROAD_COLOR[0]; c.fillRect(0, y0, W, 10);
  c.fillStyle = ROAD_COLOR[1]; c.fillRect(0, y0 + 9, W, 1);
  for (let x = 0; x < W; x += 3) { // ragged verges
    if (hash2(x, 42, spec.seed) > 0.5) c.fillRect(x, y0 - 1, 2, 1);
    if (hash2(x, 44, spec.seed) > 0.5) c.fillRect(x, y1, 2, 1);
  }
  for (let x = 0; x < W; x += 6) c.fillRect(x + Math.floor(hash2(x, 41, spec.seed) * 4), y0 + 2 + (x % 12 ? 1 : 5), 2, 1);
  if (look.river) { // a plank bridge
    c.fillStyle = '#8a6238'; c.fillRect(rx - 14, y0 - 1, 28, 12);
    c.fillStyle = '#5a3d24'; for (let x = rx - 14; x <= rx + 14; x += 4) c.fillRect(x, y0 - 1, 1, 12);
    c.fillRect(rx - 14, y0 - 2, 28, 1); c.fillRect(rx - 14, y0 + 11, 28, 1);
  }
  return { y0, y1 };
}

// Light of the hour laid over the land (not the sky, not the wagon).
const LIGHT = { dawn: 'rgba(255,140,110,0.16)', afternoon: 'rgba(255,190,80,0.08)', dusk: 'rgba(200,70,90,0.22)', night: 'rgba(12,18,70,0.46)' };
function light(c, W, H, hor, spec) {
  const col = LIGHT[spec.phase];
  if (col) { c.fillStyle = col; c.fillRect(0, hor, W, H - hor); }
}

// Grass, stones or drifts along the bottom edge frame the picture; fireflies come out on warm nights.
function foreground(c, W, H, hor, look, spec) {
  const shade = lerpHex(look.ground[1], '#0e1220', spec.night ? 0.65 : 0.42), tip = lerpHex(look.ground[0], '#0e1220', spec.night ? 0.35 : 0);
  const stony = spec.biome === 2 || spec.biome === 5 || spec.biome === 8 || spec.biome === 9;
  for (let i = 0, x = -2; x < W; i++, x += 5 + Math.floor(hash2(i, 81, spec.seed) * 9)) {
    const h = 2 + Math.floor(hash2(i, 82, spec.seed) * 4);
    c.fillStyle = shade;
    if (stony) { c.fillRect(x, H - 2, 6, 2); c.fillRect(x + 1, H - 3, 3, 1); c.fillStyle = tip; c.fillRect(x + 1, H - 3, 2, 1); continue; }
    c.fillRect(x, H - h, 1, h); c.fillRect(x + 2, H - h - 2, 1, h + 2); c.fillRect(x + 4, H - h + 1, 1, h - 1);
    c.fillStyle = tip; c.fillRect(x + 2, H - h - 2, 1, 1);
    if ((spec.biome === 3 || spec.biome === 6) && !spec.night && hash2(i, 83, spec.seed) > 0.6) {
      c.fillStyle = hash2(i, 84, spec.seed) > 0.5 ? '#ffd86a' : '#f4f1e6'; c.fillRect(x + 2, H - h - 3, 2, 2);
    }
  }
  if (spec.night && [1, 3, 4, 7].includes(spec.biome)) {
    for (let i = 0; i < 9; i++) {
      const x = Math.floor(hash2(i, 85, spec.seed) * W), y = hor + Math.floor(hash2(i, 86, spec.seed) * (H - hor - 4));
      c.fillStyle = 'rgba(210,255,120,0.22)'; c.fillRect(x - 1, y - 1, 3, 3);
      c.fillStyle = '#eaff9a'; c.fillRect(x, y, 1, 1);
    }
  }
}

function props(c, W, H, hor, look, spec, rd) {
  const seed = spec.seed;
  for (const name of look.props) {
    const spr = SPR[name], n = name === 'tree' ? 3 : 4;
    for (let i = 0; i < n; i++) {
      const x = Math.floor(hash2(i, 51 + name.length, seed) * (W - 12));
      if (x > W * 0.3 && x < W * 0.7) continue; // keep the middle clear for the caravan
      const y = i % 2 ? rd.y1 + 12 + Math.floor(hash2(i, 61, seed) * 4) : hor + 8 + Math.floor(hash2(i, 62, seed) * 6);
      blit(c, spr, x, Math.min(H - 1, y), name === 'tree' ? 2 : 1);
    }
  }
}

// The painted town (one picture for villages, towns and cities alike) stands on the right with its feet a little below the horizon, the wagon parked on the left.
// Without the picture: houses at twice the sprite size, two in a village, three in a town, four behind a wall in a city.
function townDraw(c, W, hor, spec) {
  if (ready(A.town)) {
    const w = A.town.width, h = A.town.height, x = Math.max(0, W - w - 3);
    c.drawImage(A.town, 0, 0, w, h, x, hor + 9 - h, w, h);
    return;
  }
  const k = 2, n = { village: 2, town: 3, city: 4 }[spec.size] || 3, spr = SPR.town, w = spr.rows[0].length * k;
  const x0 = Math.round(W * 0.44), gap = Math.min(w - 4, Math.floor((W - 4 - x0) / n)), total = n * gap;
  if (spec.size === 'city') { c.fillStyle = '#585b56'; c.fillRect(x0 - 2, hor + 1, Math.min(total + 8, W - x0 + 2), 3); }
  for (let i = 0; i < n; i++) blit(c, spr, x0 + i * gap, hor + 5 + (i % 2) * 2, k, i % 2 === 1);
  if (spec.night) { c.fillStyle = '#ffd36a'; for (let i = 0; i < n; i++) c.fillRect(x0 + i * gap + 5, hor + 5 + (i % 2) * 2 - 6, 2, 2); }
}

// Lamplight in the painted town after dark.
function windows(c, W, hor) {
  if (!ready(A.town)) return;
  const x = Math.max(0, W - A.town.width - 3), y = hor + 9;
  for (const [dx, dy] of [[11, 10], [27, 20], [36, 20], [49, 9], [50, 14]]) {
    c.fillStyle = 'rgba(255,200,80,0.25)'; c.fillRect(x + dx - 1, y - dy - 1, 4, 4);
    c.fillStyle = '#ffd36a'; c.fillRect(x + dx, y - dy, 2, 2);
  }
}

function wagon(c, W, rd, spec, { step = -1, dx = 0 } = {}) {
  const parked = spec.mode === 'town' || spec.mode === 'end', base = rd.y0 + 8, lit = spec.night || ART.LANTERN_PHASES.includes(spec.phase);
  const art = ready(A.wagon), k = 2, spr = WAGON;
  const w = art ? Math.floor(A.wagon.width / ART.WAGON_COLS) : spr.rows[0].length * k, h = art ? A.wagon.height / 2 : spr.rows.length * k;
  const x = Math.max(0, Math.round(W * (parked ? 0.24 : 0.5) - w / 2)) + dx;
  const col = step < 0 ? 0 : ART.WAGON_WALK[step % ART.WAGON_WALK.length]; // step < 0: standing
  if (spec.night) { // a lantern glow around the wagon
    for (const r of [20, 15, 10]) disc(c, x + 3, base - Math.round(h * 0.65), r, 'rgba(255,200,80,0.08)');
  }
  c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x + 1, base, w - 2, 1); c.fillRect(x + 4, base + 1, w - 8, 1);
  if (art) { // cut to the canvas by hand: the wagon starts out left of it when it rolls in
    const cut = Math.max(0, -x);
    if (cut < w) c.drawImage(A.wagon, col * w + cut, lit ? h : 0, w - cut, h, x + cut, base - h, w - cut, h);
    return;
  }
  blit(c, spr, x, base, k);
  if (spec.night) { c.fillStyle = '#ffd36a'; c.fillRect(x + w - 2, base - 8, 2, 2); }
}

function signpost(c, W, rd) {
  const x = Math.round(W * 0.78), y = rd.y0 + 2;
  c.fillStyle = '#4a3320'; c.fillRect(x, y - 16, 2, 16);
  c.fillStyle = '#c9a86a'; c.fillRect(x - 6, y - 15, 9, 3); c.fillRect(x + 1, y - 10, 9, 3);
}

function flag(c, W, rd) {
  const x = Math.round(W * 0.76);
  blit(c, SPR.destFlag, x, rd.y0 + 3, 2);
}

// ---- Arrival (item 19): the people who made it stand by the wagon, with what they carried at their feet ----

const COAT = { scout: '#4f8a4a', cook: '#e8e0cc', wright: '#8a5a3a', healer: '#8a5fb0', trader: '#3f78b8', guard: '#b0402f' };
const PERSON = ['.kk.', '.ss.', 'cccc', 'cccc', 'sccs', '.cc.', '.ll.', '.ll.', 'l..l'];
export const KEEPSAKE = {
  dog:    { rows: ['....b.', 'b...bb', 'bbbbb.', '.bbbb.', '.b..b.'], pal: { b: '#9a6a3c' } },
  letter: { rows: ['wwwww', 'wwrww', 'wwwww'], pal: { w: '#f1e8d0', r: '#c24b32' } },
  rope:   { rows: ['.rrr.', 'r...r', '.rrr.'], pal: { r: '#c9a86a' } },
  herbs:  { rows: ['g.g.g', '.ggg.', '..k..'], pal: { g: '#56a04a', k: '#5a3d24' } },
  key:    { rows: ['yy...', 'y.yyy', 'yy..y'], pal: { y: '#f4c24e' } },
};

const personSprite = (role) => ({ rows: PERSON, pal: { k: '#4a3320', s: '#e8b88a', c: COAT[role] || '#7b86a0', l: '#2a1d17' } });

function arrival(c, W, H, rd, spec) {
  // Just past the wagon team and high enough to stay clear of the caption in the bottom right corner.
  const party = spec.party || [], base = rd.y0 + 3, x0 = Math.round(W * 0.46);
  const gap = Math.max(5, Math.min(8, Math.floor((W * 0.5) / Math.max(1, party.length))));
  party.forEach((role, i) => blit(c, personSprite(role), x0 + i * gap, base - (i % 2)));
  let x = 4;
  for (const id of spec.items || []) {
    const spr = KEEPSAKE[id];
    if (!spr) continue;
    blit(c, spr, x, Math.min(H - 1, rd.y1 + 8));
    x += spr.rows[0].length + 3;
  }
  if (spec.complete) { // bunting over the way in: nobody is missing
    const col = ['#ffc83d', '#c24b32', '#56a04a'], y = Math.round(H * 0.24);
    for (let px = 0, i = 0; px < W; px += 6, i++) { c.fillStyle = col[i % 3]; const sag = Math.round(3 * Math.sin((px / W) * Math.PI)); c.fillRect(px, y + sag, 4, 1); c.fillRect(px + 1, y + sag + 1, 2, 2); }
  }
}

const layout = (canvas, spec) => {
  const c = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
  const look = LOOK[spec.biome] || LOOK[3], hor = Math.round(H * 0.5), y0 = hor + Math.round((H - hor) * 0.36);
  return { c, W, H, look, hor, rd: { y0, y1: y0 + 10 } };
};

// The scene comes in three layers: everything behind the wagon, the wagon, and what stands in front of it.
// Only the wagon moves, so the animator below paints the other two once.
export function drawBack(canvas, spec) {
  const { c, W, H, look, hor, rd } = layout(canvas, spec);
  c.clearRect(0, 0, W, H);
  sky(c, W, H, hor, spec);
  clouds(c, W, hor, spec);
  haze(c, W, hor, look, spec);
  c.globalAlpha = spec.night ? 0.55 : spec.phase === 'dusk' ? 0.8 : 1; // the far row sinks into the dark
  far(c, W, hor, look, spec);
  c.globalAlpha = 1;
  ground(c, W, H, hor, look, spec);
  road(c, W, H, hor, look, spec);
  if (spec.mode === 'town' || spec.mode === 'end') townDraw(c, W, hor, spec);
  else if (!ready(A.biomes)) props(c, W, H, hor, look, spec, rd);
  light(c, W, H, hor, spec);
  if (spec.night && (spec.mode === 'town' || spec.mode === 'end')) windows(c, W, hor);
  if (spec.mode === 'fork') signpost(c, W, rd);
  if (spec.mode === 'end') flag(c, W, rd);
}

export function drawFront(canvas, spec) {
  const { c, W, H, look, hor, rd } = layout(canvas, spec);
  foreground(c, W, H, hor, look, spec);
  if (spec.mode === 'end') arrival(c, W, H, rd, spec);
}

export function drawWagon(canvas, spec, pose) {
  const { c, W, rd } = layout(canvas, spec);
  wagon(c, W, rd, spec, pose);
}

// The backdrop of a camp off the road (js/campfire.js): sky and land, no road or wagon team. `dark` 0..1 dims the land for the hour.
export function drawCamp(canvas, spec, dark) {
  const { c, W, H, look, hor } = layout(canvas, spec);
  c.clearRect(0, 0, W, H);
  sky(c, W, H, hor, spec);
  clouds(c, W, hor, spec);
  haze(c, W, hor, look, spec);
  c.globalAlpha = spec.night ? 0.55 : spec.phase === 'dusk' ? 0.8 : 1;
  far(c, W, hor, look, spec);
  c.globalAlpha = 1;
  ground(c, W, H, hor, look, spec);
  if (spec.weather === 'snow' || spec.weather === 'blizzard') {
    c.fillStyle = 'rgba(245,248,255,0.8)';
    for (let i = 0; i < W * 2; i++) c.fillRect(Math.floor(hash2(i, 91, spec.seed) * W), hor + Math.floor(hash2(i, 92, spec.seed) * (H - hor)), 3, 1);
  }
  if (dark) { c.fillStyle = `rgba(8,12,44,${dark})`; c.fillRect(0, hor, W, H - hor); }
  foreground(c, W, H, hor, look, spec);
}

// Paints the whole scene, still. `canvas` is sized by the caller (see sizeScene); `spec` comes from visit.js `sceneSpec`.
export function drawScene(canvas, spec) {
  drawBack(canvas, spec);
  drawWagon(canvas, spec);
  drawFront(canvas, spec);
}

// The one orchestrated moment: the wagon rolls in when the visit opens, comes to a stop, and the picture holds still.
// With `still` (reduced motion) it is parked from the start.
export function createSceneAnimator(canvas, { still = () => false, layer = () => document.createElement('canvas') } = {}) {
  const back = layer(), front = layer();
  let spec = null, raf = 0, entered = null, last = '';

  function frame(now) {
    raf = 0;
    if (entered === -1) entered = now; // the clock of the roll-in starts at the first painted frame
    const t = entered === null || still() ? 1 : Math.min(1, (now - entered) / ART.ENTER_MS);
    const from = Math.round(canvas.width * 0.5) + 40; // far enough to start off the canvas
    const dx = -Math.round(from * (1 - t) ** 2); // slows down evenly to a stop
    const step = t < 1 ? Math.floor((from + dx) / ART.STRIDE) : -1;
    const key = `${step}:${dx}`;
    if (key !== last) {
      last = key;
      const c = canvas.getContext('2d');
      c.clearRect(0, 0, canvas.width, canvas.height);
      c.drawImage(back, 0, 0);
      drawWagon(canvas, spec, { step, dx });
      c.drawImage(front, 0, 0);
    }
    if (t < 1) request(); else entered = null;
  }
  const request = () => { if (!raf && spec) raf = requestAnimationFrame(frame); };

  return {
    // A new moment to show (or a new size): repaints the still layers.
    set(next) {
      spec = next;
      for (const l of [back, front]) { l.width = canvas.width; l.height = canvas.height; }
      drawBack(back, spec);
      drawFront(front, spec);
      last = '';
      request();
    },
    enter() { entered = -1; request(); },
    stop() { if (raf) cancelAnimationFrame(raf); raf = 0; entered = null; spec = null; },
  };
}

// Matches the canvas pixel grid to its box: SCENE_PX screen pixels per scene pixel. Returns true when the size changed.
export function sizeScene(canvas, cssW, cssH) {
  const w = Math.max(40, Math.ceil(cssW / SCENE_PX)), h = Math.max(30, Math.ceil(cssH / SCENE_PX));
  if (canvas.width === w && canvas.height === h) return false;
  canvas.width = w; canvas.height = h;
  return true;
}
