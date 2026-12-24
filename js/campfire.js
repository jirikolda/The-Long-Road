// The campfire scene: the land of the moment (scene.js), the crew sitting round a fire. Visual only, Math.random is not needed:
// the flames are a function of the frame time.

import { drawCamp } from './scene.js';
import { FX } from './data/weather-data.js';
import { hash2 } from './rng.js';

const COAT = { scout: '#4f8a4a', cook: '#e8e0cc', wright: '#8a5a3a', healer: '#8a5fb0', trader: '#3f78b8', guard: '#b0402f' };
// Sitting, facing right (towards the fire on their right).
const SITTER = [
  '..kkk...',
  '.kkkss..',
  '.kksss..',
  '..cccc..',
  '.ccccss.',
  '.cccccs.',
  '.ccllll.',
  '.lllllll',
];
const WET = new Set(['rain', 'storm']);
const COLD = new Set(['snow', 'blizzard', 'frost']);
const DARK = { dawn: 0.2, morning: 0, noon: 0, afternoon: 0.04, dusk: 0.3, night: 0.55 };

// Where each of n people sits (scene pixels, bottom-left of the sprite). Alternating sides, stepping outwards and forwards.
export function seats(n, W, H) {
  const cx = Math.round(W / 2), base = Math.round(H * 0.8), step = Math.min(14, Math.floor((W / 2 - 12) / Math.ceil(n / 2)));
  return Array.from({ length: n }, (_, i) => {
    const side = i % 2 ? 1 : -1, k = Math.floor(i / 2);
    return { x: cx + side * (14 + k * step) - 8, y: base + (k % 2 ? 9 : 0) - (k > 1 ? 2 : 0), flip: side > 0 };
  }).map((p) => ({ ...p, x: Math.max(0, Math.min(W - 16, p.x)) }));
}

function sitter(c, m, p, cold) {
  const pal = { k: cold ? COAT[m.role] : '#4a3320', s: '#e8b88a', c: COAT[m.role] || '#7b86a0', l: '#3a2a22' };
  c.fillStyle = 'rgba(0,0,0,0.3)'; c.fillRect(p.x, p.y, 16, 2);
  SITTER.forEach((row, r) => {
    for (let q = 0; q < row.length; q++) {
      const col = pal[row[p.flip ? row.length - 1 - q : q]];
      if (!col) continue;
      c.fillStyle = col; c.fillRect(p.x + q * 2, p.y - (SITTER.length - r) * 2, 2, 2);
    }
  });
  c.fillStyle = 'rgba(255,150,50,0.35)'; // the side turned to the fire glows
  c.fillRect(p.flip ? p.x + 2 : p.x + 12, p.y - 10, 2, 8);
}

// A canvas roof on two poles keeps the rain off.
function tarp(c, W, H) {
  const y = Math.round(H * 0.46), x0 = Math.round(W * 0.06), x1 = W - x0;
  c.fillStyle = '#4a3320';
  c.fillRect(x0 + 2, y, 2, Math.round(H * 0.36)); c.fillRect(x1 - 4, y, 2, Math.round(H * 0.36));
  for (let x = x0; x < x1; x++) {
    const dip = Math.round(3 * Math.sin(((x - x0) / (x1 - x0)) * Math.PI)), top = y - 6 + dip;
    c.fillStyle = '#a89878'; c.fillRect(x, top, 1, 4);
    c.fillStyle = '#6f624c'; c.fillRect(x, top + 4, 1, 1);
  }
}

function fire(c, cx, base, t, spec) {
  const fx = FX[spec.weather], lean = fx && fx.vx ? Math.sign(fx.vx) * Math.min(1, Math.abs(fx.vx) / 7) : 0;
  const size = spec.weather === 'blizzard' || spec.weather === 'storm' ? 0.65 : WET.has(spec.weather) ? 0.8 : spec.weather === 'heat' ? 0.7 : 1;
  c.fillStyle = '#6b6660'; for (const dx of [-11, -7, 5, 9]) c.fillRect(cx + dx, base - 1, 3, 3);
  c.fillStyle = '#5a3d24'; for (let i = 0; i < 16; i++) { c.fillRect(cx - 8 + i, base - 3 + (i >> 3), 1, 2); c.fillRect(cx + 7 - i, base - 3 + (i >> 3), 1, 2); }
  for (const [half, height, color] of [[7, 18, '#d8451f'], [5, 13, '#ff8a2a'], [3, 8, '#ffd24a'], [1, 4, '#fff3c0']]) {
    c.fillStyle = color;
    for (let x = -half; x <= half; x++) {
      const wave = 0.75 + 0.18 * Math.sin(t / 110 + x * 1.9) + 0.12 * Math.sin(t / 67 - x * 3.1);
      const h = Math.max(1, Math.round(height * size * wave * (1 - (Math.abs(x) / (half + 1)) ** 2)));
      for (let y = 0; y < h; y++) c.fillRect(cx + x + Math.round(lean * y * 0.6), base - 3 - y, 1, 1);
    }
  }
  for (let i = 0; i < 10; i++) { // sparks
    const age = ((t / (900 + i * 130) + hash2(i, 1, 9)) % 1);
    const x = cx + (hash2(i, 2, 9) - 0.5) * 10 + Math.sin(age * 7 + i) * 3 + lean * age * 26;
    c.fillStyle = age < 0.5 ? '#ffd24a' : '#ff7a2a';
    if (age < 0.85) c.fillRect(Math.round(x), Math.round(base - 14 * size - age * 30), 1, 1);
  }
  for (let i = 0; i < 6; i++) { // smoke
    const age = (t / 4200 + i / 6) % 1;
    c.fillStyle = `rgba(190,190,200,${0.22 * (1 - age)})`;
    const z = 2 + Math.floor(age * 4);
    c.fillRect(Math.round(cx + Math.sin(age * 6 + i) * 3 + lean * age * 40), Math.round(base - 20 * size - age * 38), z, z);
  }
}

// One frame over an already drawn backdrop.
export function paintCamp(canvas, back, spec, crew, t) {
  const c = canvas.getContext('2d'), W = canvas.width, H = canvas.height, cx = Math.round(W / 2), base = Math.round(H * 0.86);
  c.clearRect(0, 0, W, H);
  c.drawImage(back, 0, 0);
  const dark = DARK[spec.phase] || 0;
  const flick = 1 + 0.07 * Math.sin(t / 130) + 0.05 * Math.sin(t / 53);
  const glow = c.createRadialGradient(cx, base - 6, 2, cx, base - 6, W * 0.46 * flick);
  glow.addColorStop(0, `rgba(255,150,40,${0.28 + dark * 0.6})`);
  glow.addColorStop(1, 'rgba(255,120,20,0)');
  c.fillStyle = glow; c.fillRect(0, 0, W, H);
  const where = seats(crew.length, W, H), cold = COLD.has(spec.weather) || spec.biome === 9;
  crew.map((m, i) => [m, where[i]]).sort((a, b) => a[1].y - b[1].y).forEach(([m, p]) => sitter(c, m, p, cold));
  fire(c, cx, base, t, spec);
  if (WET.has(spec.weather)) tarp(c, W, H);
}

export function createCampAnimator(canvas, { still = () => false, layer = () => document.createElement('canvas') } = {}) {
  const back = layer();
  let spec = null, crew = [], raf = 0, last = -1e9;
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (now - last < 90) return; // a flame at about 11 frames a second suits the pixels
    last = now;
    paintCamp(canvas, back, spec, crew, now);
    if (still()) { cancelAnimationFrame(raf); raf = 0; }
  }
  return {
    show(nextSpec, nextCrew) {
      spec = nextSpec; crew = nextCrew;
      back.width = canvas.width; back.height = canvas.height;
      drawCamp(back, spec, DARK[spec.phase] || 0);
      last = -1e9;
      if (!raf) raf = requestAnimationFrame(frame);
    },
    stop() { if (raf) cancelAnimationFrame(raf); raf = 0; },
  };
}
