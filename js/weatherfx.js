// Animated weather over the map: a low-resolution canvas (3 screen px per pixel, so it matches the pixel art),
// particles drawn as small squares. Visual only: it uses Math.random on purpose and never touches the simulation.
// Respects prefers-reduced-motion (draws nothing; the badge and the colour wash still show the weather).

import { FX } from './data/weather-data.js';

const PX = 3;           // screen pixels per fx pixel
const FRAME_MS = 1000 / 30;
const FADE_MS = 900;

export function createFx(canvas, host) {
  const c = canvas.getContext('2d');
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)');
  let W = 0, H = 0, cfg = null, next = null, parts = [], alpha = 0, flash = 0, flashAt = 0, raf = 0, last = 0, acc = 0, id = null;

  const rnd = (a, b) => a + Math.random() * (b - a);
  const col = (a) => `rgba(${a[0]},${a[1]},${a[2]},${a[3]})`;
  // Particles are born upstream of the screen: the source rectangle is the screen grown, on the side the weather
  // comes from, by the distance a particle drifts while crossing it. So slanted rain covers the far corners too.
  let src = { x0: 0, x1: 0, y0: 0, y1: 0 };
  function sourceRect(f) {
    const vx = f.vx || 0, vy = f.vy || 0, PAD = 8;
    const T = Math.min(Math.abs(vy) > 0.05 ? H / Math.abs(vy) : Infinity, Math.abs(vx) > 0.05 ? W / Math.abs(vx) : Infinity);
    const ex = Number.isFinite(T) ? Math.abs(vx) * T : 0, ey = Number.isFinite(T) ? Math.abs(vy) * T : 0;
    return {
      x0: vx > 0 ? -ex - PAD : vx < 0 ? 0 : -PAD, x1: vx < 0 ? W + ex + PAD : vx > 0 ? W : W + PAD,
      y0: vy > 0 ? -ey - PAD : vy < 0 ? 0 : -PAD, y1: vy < 0 ? H + ey + PAD : vy > 0 ? H : H + PAD,
    };
  }
  const inScreen = (x, y) => x >= 0 && x < W && y >= 0 && y < H;
  // Particle count scales with the screen area (a 390x700 phone is the baseline) and with the larger source area,
  // so the density you see stays the same however far the rain slants.
  const countFor = (f) => {
    const area = ((src.x1 - src.x0) * (src.y1 - src.y0)) / (W * H);
    return Math.max(1, Math.round(f.n * Math.min(2.5, (W * H) / (130 * 233)) * area));
  };

  function spawn(f, anywhere) {
    const p = { x: rnd(0, W), y: rnd(0, H), ph: rnd(0, 6.28) };
    if (f.kind === 'mist') { p.w = rnd(30, 70); p.h = rnd(6, 14); p.x = rnd(-p.w, W); p.s = rnd(0.5, 1.5); return p; }
    if (f.kind === 'glint') { p.t = rnd(0, 1); return p; }
    if (f.kind === 'rain' || f.kind === 'streak') p.s = rnd(0.8, 1.25);
    else { p.s = rnd(0.6, 1.4); p.big = Math.random() < 0.4; }
    // Anywhere in the source rectangle at first; later only in the part outside the screen (where weather enters from).
    for (let i = 0; i < 12; i++) {
      p.x = rnd(src.x0, src.x1); p.y = rnd(src.y0, src.y1);
      if (anywhere || !inScreen(p.x, p.y)) break;
    }
    return p;
  }

  function build() {
    parts = [];
    if (!cfg) return;
    src = cfg.kind === 'mist' || cfg.kind === 'glint' ? { x0: 0, x1: W, y0: 0, y1: H } : sourceRect(cfg);
    for (let i = 0, n = countFor(cfg); i < n; i++) parts.push(spawn(cfg, true));
  }

  function resize() {
    const w = Math.max(1, Math.ceil(host.clientWidth / PX)), h = Math.max(1, Math.ceil(host.clientHeight / PX));
    if (w === W && h === H) return;
    W = canvas.width = w; H = canvas.height = h;
    build();
  }

  function step(f, p) {
    const vx = f.vx || 0, vy = f.vy || 0, k = p.s || 1;
    if (f.kind === 'glint') { p.t += 0.02; return; }
    p.x += vx * k + (f.drift ? Math.sin(p.ph += 0.05) * f.drift : 0);
    p.y += vy * k;
    if (f.kind === 'mist') { if (p.x > W) p.x = -p.w; else if (p.x < -p.w) p.x = W; return; }
    if ((vx < 0 && p.x < -8) || (vx > 0 && p.x > W + 8) || (vy > 0 && p.y > H + 8) || (vy < 0 && p.y < -8)) Object.assign(p, spawn(f, false));
  }

  function draw(f, p) {
    const x = p.x | 0, y = p.y | 0;
    switch (f.kind) {
      case 'rain': case 'streak': {
        const L = Math.round(f.len * (p.s || 1)), mag = Math.hypot(f.vx || 0, f.vy || 0.01) || 1;
        for (let i = 0; i < L; i++) c.fillRect(Math.round(x - ((f.vx || 0) / mag) * i), Math.round(y - ((f.vy || 0) / mag) * i), 1, 1);
        break;
      }
      case 'flake': case 'dust': { const z = p.big ? 3 : 2; c.fillRect(x, y, z, z); break; }
      case 'mist': c.fillRect(x, y, p.w | 0, p.h | 0); break;
      case 'glint': {
        const a = Math.sin(p.t * 3.1 + p.ph) * 0.5 + 0.5;
        if (a > 0.7) { c.fillRect(x, y, 1, 1); if (a > 0.9) { c.fillRect(x - 1, y, 3, 1); c.fillRect(x, y - 1, 1, 3); } }
        break;
      }
    }
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!last) { last = now; return; } // the first frame only sets the clock (rAF timestamps are the one time base used)
    acc += Math.max(0, now - last); last = now;
    if (acc < FRAME_MS) return;
    if (canvas.offsetParent === null) { acc = 0; return; } // hidden layer: nothing to paint
    const dt = Math.min(acc, 100); acc = 0;
    // Cross-fade: fade the old weather out, swap, fade the new one in.
    if (next !== undefined && next !== null && next !== cfg) {
      alpha -= dt / FADE_MS;
      if (alpha <= 0) { alpha = 0; cfg = next === 'none' ? null : next; next = null; build(); }
    } else if (cfg && alpha < 1) alpha = Math.min(1, alpha + dt / FADE_MS);
    c.clearRect(0, 0, W, H);
    if (!cfg) { if (!next) stop(); return; }
    c.globalAlpha = alpha;
    c.fillStyle = col(cfg.color);
    for (const p of cfg.kind === 'mist' ? parts.slice().sort((a, b) => a.s - b.s) : parts) { step(cfg, p); draw(cfg, p); }
    if (cfg.flash) {
      flashAt -= dt;
      if (flashAt <= 0) { flash = 0.5; flashAt = rnd(3500, 9000); }
      if (flash > 0.02) { c.fillStyle = `rgba(255,255,255,${flash})`; c.fillRect(0, 0, W, H); flash *= 0.8; }
    }
    c.globalAlpha = 1;
  }

  function start() { if (!raf) { last = 0; acc = 0; raf = requestAnimationFrame(frame); } }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; c.clearRect(0, 0, W, H); }

  // Switch to a weather id (null or one without particles clears the layer).
  function set(weatherId) {
    if (weatherId === id) return;
    id = weatherId;
    const f = FX[weatherId] || null;
    if (reduced && reduced.matches) { cfg = null; stop(); return; }
    if (!f && !cfg) { stop(); return; }
    if (!cfg) { cfg = f; build(); alpha = 0; start(); } // nothing showing yet: fade straight in
    else { next = f || 'none'; start(); }
  }

  resize();
  if (typeof ResizeObserver === 'function') new ResizeObserver(resize).observe(host);
  else addEventListener('resize', resize);
  return { set, resize };
}
