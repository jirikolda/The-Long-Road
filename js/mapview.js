// The map canvas: camera, drawing, and pan/zoom/pinch input. What a tap means is up to the caller.

import { TILE } from './mapimage.js';
import { SPR } from './sprites.js';
import { legTile } from './roadgraph.js';
import { caravanXY } from './sim.js';
import { fogImage, isSeen, FOG_RADIUS } from './fog.js';

export const LEVELS = [0.35, 0.7, 1, 2, 3, 4]; // CSS pixels per map pixel
export const DEFAULT_LEVEL = 3;
export const FONT = '"Jersey 10", "Courier New", monospace';

// `state` is the shared view state ({ world, mapCanvas, camX, camY, zoom, follow, forkSel, selected }),
// `getGame` returns the running game ({ g, s, fog, opts }) or null.
export function createMapView({ canvas, stage, state, getGame, onTap, onDrag, onRecenter }) {
  const ctx = canvas.getContext('2d');
  const T = TILE;
  const calm = matchMedia('(prefers-reduced-motion: reduce)'); // no momentum scrolling then
  let dpr = 1, cw = 1, ch = 1, frameId = 0;
  let fogCanvas = null, order = null, orderFor = null;
  const known = (idx) => !getGame() || isSeen(getGame().fog, idx);

  function repaintFog() {
    const game = getGame();
    if (!game) return;
    const size = game.g.size;
    if (!fogCanvas || fogCanvas.width !== size) { fogCanvas = document.createElement('canvas'); fogCanvas.width = fogCanvas.height = size; }
    const img = new ImageData(size, size);
    fogImage(game.fog, img.data);
    fogCanvas.getContext('2d').putImageData(img, 0, 0);
  }

  // ---- Canvas sizing and camera ---------------------------------------------------------

  const zdev = () => state.zoom * dpr;
  const mapSize = () => state.world.size * T;

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1); // 3x screens would paint over twice the pixels for no visible gain
    const r = stage.getBoundingClientRect();
    cw = Math.max(1, Math.round(r.width * dpr));
    ch = Math.max(1, Math.round(r.height * dpr));
    canvas.width = cw; canvas.height = ch;
    if (state.world) clampCam();
    invalidate();
  }

  function clampCam() {
    const z = zdev(), W = mapSize();
    const vw = cw / z, vh = ch / z;
    state.camX = vw >= W ? (W - vw) / 2 : Math.min(Math.max(state.camX, 0), W - vw);
    state.camY = vh >= W ? (W - vh) / 2 : Math.min(Math.max(state.camY, 0), W - vh);
  }

  function zoomAt(fxCss, fyCss, newZoom) {
    const z0 = zdev();
    const mx = state.camX + (fxCss * dpr) / z0, my = state.camY + (fyCss * dpr) / z0;
    state.zoom = Math.min(LEVELS[LEVELS.length - 1], Math.max(LEVELS[0], newZoom));
    const z1 = zdev();
    state.camX = mx - (fxCss * dpr) / z1;
    state.camY = my - (fyCss * dpr) / z1;
    clampCam();
    invalidate();
  }

  function nearestLevelIndex(z) {
    let best = 0;
    for (let i = 1; i < LEVELS.length; i++) if (Math.abs(Math.log(LEVELS[i] / z)) < Math.abs(Math.log(LEVELS[best] / z))) best = i;
    return best;
  }
  function stepZoom(dir, fx, fy) {
    const i = Math.min(LEVELS.length - 1, Math.max(0, nearestLevelIndex(state.zoom) + dir));
    const r = canvas.getBoundingClientRect();
    zoomAt(fx ?? r.width / 2, fy ?? r.height / 2, LEVELS[i]);
    if (state.follow && getGame()) onRecenter();
  }

  function centerOn(tx, ty, fy = 0.5) {
    const z = zdev();
    state.camX = tx * T + 3 - cw / z / 2;
    state.camY = ty * T + 3 - (ch / z) * fy;
    clampCam();
    invalidate();
  }

  // ---- Drawing ----------------------------------------------------------------------------

  function drawSprite(spr, mx, my, flip = false) {
    const z = zdev(), rows = spr.rows, size = Math.ceil(z);
    for (let y = 0; y < rows.length; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        const c = flip ? row[row.length - 1 - x] : row[x];
        if (c === '.') continue;
        ctx.fillStyle = spr.pal[c];
        ctx.fillRect(Math.round((mx + x - state.camX) * z), Math.round((my + y - state.camY) * z), size, size);
      }
    }
  }

  function draw() {
    const w = state.world;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#0f1d33';
    ctx.fillRect(0, 0, cw, ch);
    if (!w) return;

    const z = zdev(), W = mapSize();
    const camX = Math.round(state.camX * z) / z, camY = Math.round(state.camY * z) / z;
    const vw = cw / z, vh = ch / z;
    const sx = Math.max(0, camX), sy = Math.max(0, camY);
    const sw = Math.min(W, camX + vw) - sx, sh = Math.min(W, camY + vh) - sy;
    if (sw > 0 && sh > 0) ctx.drawImage(state.mapCanvas, sx, sy, sw, sh, (sx - camX) * z, (sy - camY) * z, sw * z, sh * z);

    const scr = (mx, my) => [(mx - camX) * z, (my - camY) * z];
    const visible = (mx, my, pad = 20) => mx > camX - pad && my > camY - pad && mx < camX + vw + pad && my < camY + vh + pad;

    const G = getGame();

    // Where the caravan has been.
    if (G) {
      const tr = G.s.trail, d = Math.max(2, Math.ceil(1.5 * z));
      ctx.fillStyle = 'rgba(255,200,61,0.55)';
      for (let i = 0; i < tr.length; i++) {
        const mx = (tr[i] % w.size) * T + 3, my = ((tr[i] / w.size) | 0) * T + 3;
        if (!visible(mx, my, 4)) continue;
        const [x, y] = scr(mx, my);
        ctx.fillRect(Math.round(x - d / 2), Math.round(y - d / 2), d, d);
      }
    }

    // Fog of war: one pixel per tile, only the visible part, scaled up without smoothing.
    if (G && fogCanvas) {
      const x0 = Math.max(0, Math.floor(camX / T)), y0 = Math.max(0, Math.floor(camY / T));
      const x1 = Math.min(w.size, Math.ceil((camX + vw) / T)), y1 = Math.min(w.size, Math.ceil((camY + vh) / T));
      if (x1 > x0 && y1 > y0) ctx.drawImage(fogCanvas, x0, y0, x1 - x0, y1 - y0, (x0 * T - camX) * z, (y0 * T - camY) * z, (x1 - x0) * T * z, (y1 - y0) * T * z);
    }

    // Flags at both ends of the journey (the destination is known even though the land is not).
    const st = w.towns[w.start], de = w.towns[w.dest];
    drawSprite(SPR.startFlag, st.x * T + 5, st.y * T - 8);
    drawSprite(SPR.destFlag, de.x * T + 5, de.y * T - 8);

    if (G) {
      // Roads out of the crossroads, as far as the caravan can see; the chosen one is gold.
      if (G.s.wait && G.opts) {
        const dd = Math.max(3, Math.ceil(3 * z));
        const px = Math.round((cw / dpr < 600 ? 19 : 17) * dpr);
        ctx.font = `400 ${px}px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = Math.round(3 * dpr);
        G.opts.forEach((o, i) => {
          const e = G.g.edges[o.edge], sel = i === state.forkSel;
          const last = Math.min(FOG_RADIUS, e.length);
          for (let k = 1; k <= last; k++) {
            const tl = legTile(e, o.dir, k);
            const [x, y] = scr((tl % w.size) * T + 3, ((tl / w.size) | 0) * T + 3);
            ctx.fillStyle = '#1a1a22';
            ctx.fillRect(Math.round(x - dd / 2) - 1, Math.round(y - dd / 2) - 1, dd + 2, dd + 2);
            ctx.fillStyle = sel ? '#ffc83d' : '#cfe3ff';
            ctx.fillRect(Math.round(x - dd / 2), Math.round(y - dd / 2), dd, dd);
          }
          const tl = legTile(e, o.dir, Math.min(last + 1, e.length));
          const [lx, ly] = scr((tl % w.size) * T + 3, ((tl / w.size) | 0) * T + 3 - 7);
          ctx.strokeStyle = '#0e1220';
          ctx.strokeText(String(i + 1), lx, ly);
          ctx.fillStyle = sel ? '#ffc83d' : '#f3ecd6';
          ctx.fillText(String(i + 1), lx, ly);
        });
      }
      // The caravan itself.
      const c = caravanXY(G.g, G.s);
      drawSprite(SPR.caravan, c.x * T + 3 - 5, c.y * T + 3 - 6);
      if (G.s.wait) {
        const [x0, y0] = scr(c.x * T - 4, c.y * T - 5), [x1, y1] = scr(c.x * T + 10, c.y * T + 5);
        ctx.lineWidth = Math.max(2, Math.round(1.5 * dpr));
        ctx.strokeStyle = '#ffc83d';
        ctx.strokeRect(Math.round(x0), Math.round(y0), Math.round(x1 - x0), Math.round(y1 - y0));
      }
    }

    // Selection brackets.
    if (state.selected >= 0) {
      const t = w.towns[state.selected];
      const [x0, y0] = scr(t.x * T - 4, t.y * T - 4), [x1, y1] = scr(t.x * T + 10, t.y * T + 6);
      ctx.lineWidth = Math.max(2, Math.round(1.5 * dpr));
      ctx.strokeStyle = '#ffc83d';
      ctx.strokeRect(Math.round(x0), Math.round(y0), Math.round(x1 - x0), Math.round(y1 - y0));
    }

    // Town names, busiest towns first, skipping any that would collide.
    if (state.zoom >= 1) {
      const px = Math.round((cw / dpr < 600 ? 19 : 17) * dpr);
      ctx.font = `400 ${px}px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      ctx.lineJoin = 'round';
      ctx.lineWidth = Math.round(3 * dpr);
      const placed = [];
      if (orderFor !== w) { orderFor = w; order = w.towns.map((t, i) => i).sort((a, b) => w.adj[b].length - w.adj[a].length); }
      for (const i of order) {
        const t = w.towns[i];
        if (i !== w.dest && !known(t.idx)) continue;
        const mx = t.x * T + 3, my = t.y * T;
        if (!visible(mx, my, 60)) continue;
        const flagged = i === w.start || i === w.dest;
        const [x0, y0] = scr(mx, my - 7 - (flagged ? 8 : 0));
        let y = y0 - 3 * dpr;
        const tw = ctx.measureText(t.name).width;
        // Keep the label on screen: a town at the map's edge sits at the screen's edge (the camera is clamped to the map).
        const edge = 4 * dpr, half = tw / 2 + 3;
        const x = cw < 2 * (half + edge) ? cw / 2 : Math.min(Math.max(x0, half + edge), cw - half - edge);
        if (y - px < edge) y = scr(mx, my + 9)[1] + px; // no room above the town: put the name below it
        const box = [x - tw / 2 - 3, y - px, x + tw / 2 + 3, y + 3];
        if (placed.some((b) => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])) continue;
        placed.push(box);
        ctx.strokeStyle = '#0e1220';
        ctx.strokeText(t.name, x, y);
        ctx.fillStyle = i === state.selected ? '#ffc83d' : '#f3ecd6';
        ctx.fillText(t.name, x, y);
      }
    }
  }

  // Nothing is painted unless something changed: one frame is requested per change, and momentum keeps asking until it stops.
  function invalidate() { if (!frameId) frameId = requestAnimationFrame(frame); }
  function frame(now) {
    frameId = 0;
    stepFling(now);
    if (stage.classList.contains('visiting')) return; // the map is hidden; closing the visit invalidates again
    draw();
    if (fling) invalidate();
  }

  // ---- Input ------------------------------------------------------------------------------

  const pointers = new Map();
  let drag = null, pinch = null, moved = 0;
  let fling = null; // momentum after a drag: velocity in CSS px per ms
  const dist2 = () => { const [a, b] = [...pointers.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };

  canvas.addEventListener('pointerdown', (e) => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    fling = null;
    if (pointers.size === 1) {
      drag = { x: e.clientX, y: e.clientY, camX: state.camX, camY: state.camY, lx: e.clientX, ly: e.clientY, lt: performance.now(), vx: 0, vy: 0 };
      moved = 0;
    } else if (pointers.size === 2) {
      pinch = { d: dist2(), zoom: state.zoom, mx: 0, my: 0 };
      drag = null;
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      const r = canvas.getBoundingClientRect();
      pinch.mx = (a.x + b.x) / 2 - r.left; pinch.my = (a.y + b.y) / 2 - r.top;
      zoomAt(pinch.mx, pinch.my, pinch.zoom * (dist2() / pinch.d));
      onDrag();
    } else if (drag) {
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      moved = Math.max(moved, Math.hypot(dx, dy));
      if (moved >= 6) { onDrag(); state.follow = false; }
      const now = performance.now(), dt = now - drag.lt;
      if (dt > 0) {
        // Smoothed finger velocity feeds the momentum on release.
        drag.vx = 0.6 * ((e.clientX - drag.lx) / dt) + 0.4 * drag.vx;
        drag.vy = 0.6 * ((e.clientY - drag.ly) / dt) + 0.4 * drag.vy;
        drag.lx = e.clientX; drag.ly = e.clientY; drag.lt = now;
      }
      const z = zdev();
      state.camX = drag.camX - (dx * dpr) / z;
      state.camY = drag.camY - (dy * dpr) / z;
      clampCam();
      invalidate();
    }
  });

  function endPointer(e, cancelled) {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (pinch) {
      if (pointers.size < 2) {
        zoomAt(pinch.mx, pinch.my, LEVELS[nearestLevelIndex(state.zoom)]); // snap to a crisp level
        pinch = null;
      }
      drag = null;
      return;
    }
    if (drag && !cancelled) {
      if (moved < 8) onTap(e.clientX, e.clientY);
      else if (!calm.matches && performance.now() - drag.lt < 80 && Math.hypot(drag.vx, drag.vy) > 0.15) { fling = { vx: drag.vx, vy: drag.vy, t: performance.now() }; invalidate(); }
    }
    drag = null;
  }

  function stepFling(now) {
    if (!fling) return;
    const dt = Math.min(48, now - fling.t);
    fling.t = now;
    const z = zdev();
    state.camX -= (fling.vx * dt * dpr) / z;
    state.camY -= (fling.vy * dt * dpr) / z;
    const bx = state.camX, by = state.camY;
    clampCam();
    if (bx !== state.camX) fling.vx = 0;
    if (by !== state.camY) fling.vy = 0;
    const decay = Math.pow(0.94, dt / 16);
    fling.vx *= decay; fling.vy *= decay;
    invalidate();
    if (Math.hypot(fling.vx, fling.vy) < 0.02) fling = null;
  }
  canvas.addEventListener('pointerup', (e) => endPointer(e, false));
  canvas.addEventListener('pointercancel', (e) => endPointer(e, true));

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const r = canvas.getBoundingClientRect();
    stepZoom(e.deltaY < 0 ? 1 : -1, e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement) return;
    if (e.key === '+' || e.key === '=') stepZoom(1);
    else if (e.key === '-') stepZoom(-1);
    else if (e.key.startsWith('Arrow')) {
      const s = 60 * dpr / zdev();
      if (e.key === 'ArrowLeft') state.camX -= s;
      if (e.key === 'ArrowRight') state.camX += s;
      if (e.key === 'ArrowUp') state.camY -= s;
      if (e.key === 'ArrowDown') state.camY += s;
      clampCam(); invalidate();
    }
  });

  return { invalidate, resize, zoomAt, stepZoom, centerOn, repaintFog };
}
