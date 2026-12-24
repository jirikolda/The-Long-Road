// The campfire scene: the land of the moment (scene.js), the crew sitting round a fire. Visual only, Math.random is not needed:
// the flames are a function of the frame time.

import { drawCamp, SCENE_PX } from './scene.js';
import { figure, paintFigure, FOLK_W, FOLK_H } from './campfolk.js';
import { FX } from './data/weather-data.js';
import { hash2 } from './rng.js';

const WET = new Set(['rain', 'storm']);
const COLD = new Set(['snow', 'blizzard', 'frost']);
const DARK = { dawn: 0.2, morning: 0, noon: 0, afternoon: 0.04, dusk: 0.3, night: 0.55 };

// The canvas holds two pixels for every scene pixel of the land, so the people can carry more detail than the backdrop.
export function sizeCamp(canvas, cssW, cssH) {
  canvas.width = Math.max(80, Math.ceil(cssW / SCENE_PX) * 2);
  canvas.height = Math.max(60, Math.ceil(cssH / SCENE_PX) * 2);
}

// Where each of n people sits (canvas pixels, bottom-left of the figure). Alternating sides; every second one sits nearer.
export function seats(n, W, H) {
  const cx = Math.round(W / 2), base = Math.round(H * 0.79), per = Math.ceil(n / 2);
  const step = per > 1 ? Math.min(28, Math.floor((cx - FOLK_W - 14) / (per - 1))) : 0;
  return Array.from({ length: n }, (_, i) => {
    const side = i % 2 ? 1 : -1, k = Math.floor(i / 2);
    const x = side < 0 ? cx - 15 - FOLK_W - k * step : cx + 15 + k * step;
    return { x: Math.max(0, Math.min(W - FOLK_W, x)), y: base + (k % 2 ? 22 : 0) - (k > 1 ? 4 : 0), flip: side > 0 };
  });
}

function sitter(c, m, p, spec, t) {
  const cold = COLD.has(spec.weather) || spec.biome === 9, id = m.id || 0;
  c.fillStyle = 'rgba(0,0,0,0.3)';
  const sx = p.x + (p.flip ? FOLK_W - 26 : 0); // the art fills the left 26 columns
  c.fillRect(sx, p.y - 2, 26, 3); c.fillRect(sx + 3, p.y + 1, 20, 1);
  const bob = Math.sin(t / 700 + id * 2.1) > 0.4 ? 1 : 0, art = figure(m, { cold, bob });
  if (art) paintFigure(c, art, p.x, p.y, p.flip, spec.phase === 'night' || spec.phase === 'dusk');
}

// A canvas roof on two poles keeps the rain off.
function tarp(c, W, H) {
  const y = Math.round(H * 0.42), x0 = Math.round(W * 0.06), x1 = W - x0;
  c.fillStyle = '#4a3320';
  c.fillRect(x0 + 4, y - 8, 4, Math.round(H * 0.4)); c.fillRect(x1 - 8, y - 8, 4, Math.round(H * 0.4));
  for (let x = x0; x < x1; x++) {
    const dip = Math.round(3 * Math.sin(((x - x0) / (x1 - x0)) * Math.PI)), top = y - 14 + dip * 2;
    c.fillStyle = '#a89878'; c.fillRect(x, top, 1, 8);
    c.fillStyle = '#6f624c'; c.fillRect(x, top + 8, 1, 2);
  }
}

function fire(c, cx, base, t, spec) {
  const fx = FX[spec.weather], lean = fx && fx.vx ? Math.sign(fx.vx) * Math.min(1, Math.abs(fx.vx) / 7) : 0;
  const size = spec.weather === 'blizzard' || spec.weather === 'storm' ? 0.65 : WET.has(spec.weather) ? 0.8 : spec.weather === 'heat' ? 0.7 : 1;
  for (const [dx, w] of [[-22, 7], [-15, 6], [10, 6], [16, 7]]) {
    c.fillStyle = '#56505a'; c.fillRect(cx + dx, base - 3, w, 6);
    c.fillStyle = '#8a8490'; c.fillRect(cx + dx + 1, base - 4, w - 2, 2);
  }
  for (let i = 0; i < 30; i++) {
    const y = base - 7 + (i >> 3);
    c.fillStyle = '#6b4a2c'; c.fillRect(cx - 15 + i, y, 1, 4); c.fillRect(cx + 14 - i, y, 1, 4);
    c.fillStyle = i % 7 < 2 ? '#ff7a2a' : '#8a6238'; c.fillRect(cx - 15 + i, y, 1, 1);
  }
  for (const [half, height, color] of [[13, 34, '#c8361c'], [10, 27, '#f0661f'], [7, 19, '#ff9a2a'], [4, 12, '#ffd24a'], [2, 6, '#fff3c0']]) {
    c.fillStyle = color;
    for (let x = -half; x <= half; x++) {
      const wave = 0.72 + 0.2 * Math.sin(t / 110 + x * 0.9) + 0.14 * Math.sin(t / 67 - x * 1.7);
      const h = Math.max(1, Math.round(height * size * wave * (1 - (Math.abs(x) / (half + 1)) ** 2)));
      for (let y = 0; y < h; y++) c.fillRect(cx + x + Math.round(lean * y * 0.6 + Math.sin(t / 130 + y / 4) * (y / height) * 2), base - 6 - y, 1, 1);
    }
  }
  for (let i = 0; i < 10; i++) { // sparks
    const age = ((t / (900 + i * 130) + hash2(i, 1, 9)) % 1);
    const x = cx + (hash2(i, 2, 9) - 0.5) * 20 + Math.sin(age * 7 + i) * 3 + lean * age * 52;
    c.fillStyle = age < 0.5 ? '#ffd24a' : '#ff7a2a';
    if (age < 0.85) c.fillRect(Math.round(x), Math.round(base - 28 * size - age * 60), 2, 2);
  }
  for (let i = 0; i < 6; i++) { // smoke
    const age = (t / 4200 + i / 6) % 1;
    c.fillStyle = `rgba(190,190,200,${0.22 * (1 - age)})`;
    const z = 4 + Math.floor(age * 8);
    c.fillRect(Math.round(cx + Math.sin(age * 6 + i) * 3 + lean * age * 80), Math.round(base - 40 * size - age * 76), z, z);
  }
}

// One frame over an already drawn backdrop.
export function paintCamp(canvas, back, spec, crew, t) {
  const c = canvas.getContext('2d'), W = canvas.width, H = canvas.height, cx = Math.round(W / 2), base = Math.round(H * 0.86);
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, W, H);
  c.drawImage(back, 0, 0, W, H);
  const dark = DARK[spec.phase] || 0;
  const flick = 1 + 0.07 * Math.sin(t / 130) + 0.05 * Math.sin(t / 53);
  const glow = c.createRadialGradient(cx, base - 6, 4, cx, base - 6, W * 0.46 * flick);
  glow.addColorStop(0, `rgba(255,150,40,${0.28 + dark * 0.6})`);
  glow.addColorStop(1, 'rgba(255,120,20,0)');
  c.fillStyle = glow; c.fillRect(0, 0, W, H);
  const where = seats(crew.length, W, H);
  crew.map((m, i) => [m, where[i]]).sort((a, b) => a[1].y - b[1].y).forEach(([m, p]) => sitter(c, m, p, spec, t));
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
      back.width = canvas.width / 2; back.height = canvas.height / 2;
      drawCamp(back, spec, DARK[spec.phase] || 0);
      last = -1e9;
      if (!raf) raf = requestAnimationFrame(frame);
    },
    stop() { if (raf) cancelAnimationFrame(raf); raf = 0; },
  };
}
