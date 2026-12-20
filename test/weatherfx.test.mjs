import test from 'node:test';
import assert from 'node:assert/strict';
import { createFx } from '../js/weatherfx.js';
import { FX } from '../js/data/weather-data.js';

// A fake canvas and animation clock: frames run at 60 fps of fake time, and fillRect calls are counted per frame.
function rig() {
  const log = { rects: 0, alpha: 0, cleared: 0, pts: [] };
  const ctx = { globalAlpha: 1, fillStyle: '', clearRect() { log.cleared++; }, fillRect(x, y, w) { log.rects++; if (w <= 3) log.pts.push([x, y]); log.alpha = Math.max(log.alpha, ctx.globalAlpha); } };
  const canvas = { width: 0, height: 0, getContext: () => ctx };
  const host = { clientWidth: 390, clientHeight: 700 };
  let queue = null, t = 1000;
  globalThis.requestAnimationFrame = (f) => { queue = f; return 1; };
  globalThis.cancelAnimationFrame = () => { queue = null; };
  globalThis.addEventListener = () => {};
  const run = (ms) => { for (const end = t + ms; t < end; t += 16.7) { const f = queue; if (!f) break; queue = null; f(t); } };
  return { fx: createFx(canvas, host), log, run, canvas, active: () => queue !== null };
}

test('fx: every weather with particles draws something, fading in to full strength', () => {
  for (const [id, cfg] of Object.entries(FX)) {
    if (!cfg) continue;
    const r = rig();
    r.fx.set(id);
    r.run(2000);
    r.log.rects = 0; r.log.alpha = 0;
    r.run(100);
    assert.ok(r.log.rects > 0, `${id} draws`);
    assert.equal(r.log.alpha, 1, `${id} reaches full strength`);
  }
});

test('fx: clear weather stops the loop and leaves nothing drawn; switching fades out and in', () => {
  const r = rig();
  r.fx.set('clear');
  assert.equal(r.active(), false, 'no particles, no loop');
  r.fx.set('rain'); r.run(2000);
  assert.ok(r.active());
  r.fx.set('clear'); r.run(2500);
  assert.equal(r.active(), false, 'rain fades out and the loop stops');
  r.fx.set('snow'); r.run(2000);
  r.log.rects = 0; r.run(100);
  assert.ok(r.log.rects > 0);
});

test('fx: slanted weather covers every corner of the screen, not just the side it leans away from', () => {
  for (const id of ['rain', 'storm', 'snow', 'blizzard', 'sandstorm']) {
    const r = rig();
    r.fx.set(id);
    r.run(2500);
    r.log.pts = [];
    r.run(1500); // about 45 frames
    const W = r.canvas.width, H = r.canvas.height, cw = W * 0.25, ch = H * 0.25;
    const corner = (x0, y0) => r.log.pts.filter(([x, y]) => x >= x0 && x < x0 + cw && y >= y0 && y < y0 + ch).length;
    const corners = { topLeft: corner(0, 0), topRight: corner(W - cw, 0), bottomLeft: corner(0, H - ch), bottomRight: corner(W - cw, H - ch) };
    const max = Math.max(...Object.values(corners));
    for (const [name, n] of Object.entries(corners)) assert.ok(n > max * 0.4, `${id}: ${name} has ${n} (max ${max})`);
  }
});
