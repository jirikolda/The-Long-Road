// Browser side: draws the pre-rendered world to a canvas, handles pan/zoom/tap, and fills the HUD.

import { generateWorld, BIOME_LABEL, B } from './worldgen.js';
import { buildMapImage, TILE } from './mapimage.js';
import { SPR } from './sprites.js';
import { buildGraph, legTile } from './roadgraph.js';
import { newGame, tick, choose, chooseEvent, townDo, townLeave, deckOf, forkOptions, caravanXY, progress, weatherNow, TUNING } from './sim.js';
import { findEvent, describeEvent, describeOutcome } from './events.js';
import { loadState, saveState, BAD_KEY } from './state.js';
import { makeCode, readCode, mergeShelf, needsBackup, noteBackup, cleanCode } from './backup.js';
import { TRAIT_BY_ID, active } from './crew.js';
import { ITEMS } from './data/items-data.js';
import { mountIcons, iconSvg } from './icons.js';
import { createFx } from './weatherfx.js';
import { ROLES, SKILLS } from './data/crew-data.js';
import { SUPPLY, SUPPLY_LABEL, SUPPLY_NOTE } from './data/supplies-data.js';
import { makeFog, revealTrail, revealHeard, revealDest, fogImage, isSeen, FOG_RADIUS } from './fog.js';
import { townInfo, canTown, candidate, tradeGain, rumourText } from './town.js';
import { TOWN, ITEM, ACTIONS, TOWN_TEXT, DEPART } from './data/town-data.js';
import { dayAt, sceneSpec, sceneCaption, sceneLabel, journalLines, digest, byDay, shouldOpen } from './visit.js';
import { endingOf, heirOptions } from './ending.js';
import { addTrophy, loadShelf, journeyKey } from './legacy.js';
import { ENDING_TEXT, STAT_LABELS, TITLES } from './data/ending-data.js';
import { SIZE, trophySpec, paintTrophy } from './trophy.js';
import { roadHint } from './land.js';
import { drawScene, sizeScene, loadSceneAssets, KEEPSAKE } from './scene.js';
import { VISIT, VISIT_TEXT, KIND, LINE_ICONS } from './data/visit-data.js';
import { nextTip, tipText, hintFor, markTip } from './onboarding.js';
import { CREW_SIZE } from './crew.js';
import { TIP_OK } from './data/onboarding-data.js';
import { storyOf, storyFresh } from './story.js';
import { STORY_TITLE } from './data/story-data.js';

const $ = (id) => document.getElementById(id);
mountIcons();
const stage = $('stage'), canvas = $('map'), ctx = canvas.getContext('2d');
const T = TILE;
const wxFx = createFx($('wx-fx'), stage);

const calm = matchMedia('(prefers-reduced-motion: reduce)'); // no momentum scrolling then
const LEVELS = [0.35, 0.7, 1, 2, 3, 4]; // CSS pixels per map pixel
const DEFAULT_LEVEL = 3;
const ROUTE_COLOR = '#ff4d2e';
const WORDS = ['jantar', 'udoli', 'lucerna', 'vres', 'oblak', 'kamen', 'reka', 'brod', 'sokol', 'mlha', 'cesta', 'vitr', 'havran', 'pramen', 'stezka', 'jitro'];
const FONT = '"Jersey 10", "Courier New", monospace';
const CZECH_GLYPHS = 'ĚŠČŘŽÝÁÍÉÚŮĎŤŇěščřžýáíéúůďťň'; // forces the Latin Extended subset to load

// Czech plural forms: 1, 2-4, 5+ (and 0).
const plural = (n, one, few, many) => (n === 1 ? one : n >= 2 && n <= 4 ? few : many);

// Distances are shown in km; one map tile is one km. The unit never needs a Czech plural form.
const KM_PER_TILE = 1;
const km = (tiles) => `${Math.round(tiles * KM_PER_TILE)} km`;

const state = {
  seed: 'long-road',
  world: null,
  mapCanvas: null,
  camX: 0, camY: 0,
  zoom: LEVELS[DEFAULT_LEVEL],
  showRoute: false, showNames: true, showJunctions: false, showFog: true,
  follow: true, forkSel: -1, forkOpen: true, eventSel: -1,
  selected: -1,
};
let dpr = 1, cw = 1, ch = 1, frameId = 0;
let game = null;          // { g: road graph, s: game state, fog, opts: options of the current fork }
let fogCanvas = null, canSave = true, forkKey = '', eventKey = '', townKey = '', noticeTimer = 0, pendingNotice = '', pendingSeed = '', saveWarned = false;
const STEPS_PER_DAY = Math.round(864e5 / TUNING.STEP_MS);
const known = (idx) => !state.showFog || !game || isSeen(game.fog, idx);

const hot = window.claude && window.claude.hot;
const persist = () => { if (hot && hot.snapshot) hot.snapshot(() => ({ seed: state.seed })); };

function readSavedSeed() {
  try { return localStorage.getItem('longroad.seed'); } catch (e) { return null; }
}
function saveSeed(seed) {
  try { localStorage.setItem('longroad.seed', seed); } catch (e) { /* storage unavailable */ }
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
  if (state.follow && game) focusCaravan();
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

  const G = game;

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
  if (G && state.showFog && fogCanvas) {
    const x0 = Math.max(0, Math.floor(camX / T)), y0 = Math.max(0, Math.floor(camY / T));
    const x1 = Math.min(w.size, Math.ceil((camX + vw) / T)), y1 = Math.min(w.size, Math.ceil((camY + vh) / T));
    if (x1 > x0 && y1 > y0) ctx.drawImage(fogCanvas, x0, y0, x1 - x0, y1 - y0, (x0 * T - camX) * z, (y0 * T - camY) * z, (x1 - x0) * T * z, (y1 - y0) * T * z);
  }

  // Sample route: dotted along the road, one dot every second tile.
  if (state.showRoute && w.route) {
    const p = w.route.path, d = Math.max(2, Math.ceil(2 * z));
    for (let i = 0; i < p.length; i += 2) {
      const mx = (p[i] % w.size) * T + 2, my = ((p[i] / w.size) | 0) * T + 2;
      if (!visible(mx, my, 4)) continue;
      const [x, y] = scr(mx, my);
      ctx.fillStyle = 'rgba(30,10,5,0.85)';
      ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, d + 2, d + 2);
      ctx.fillStyle = ROUTE_COLOR;
      ctx.fillRect(Math.round(x), Math.round(y), d, d);
    }
  }

  // Crossroads markers.
  if (state.showJunctions) {
    const d = Math.max(3, Math.ceil(3 * z));
    for (const j of w.junctions) {
      const mx = j.x * T + 3, my = j.y * T + 3;
      if (!visible(mx, my, 4)) continue;
      const [x, y] = scr(mx, my);
      ctx.fillStyle = '#1a1a22';
      ctx.fillRect(Math.round(x - d / 2) - 1, Math.round(y - d / 2) - 1, d + 2, d + 2);
      ctx.fillStyle = '#f4f1e6';
      ctx.fillRect(Math.round(x - d / 2), Math.round(y - d / 2), d, d);
    }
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
  if (state.showNames && state.zoom >= 1) {
    const px = Math.round((cw / dpr < 600 ? 19 : 17) * dpr);
    ctx.font = `400 ${px}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.round(3 * dpr);
    const placed = [];
    const order = w.towns.map((t, i) => i).sort((a, b) => w.adj[b].length - w.adj[a].length);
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

function dismissHint() { clearTimeout(noticeTimer); $('hint').classList.add('gone'); }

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
    dismissHint();
  } else if (drag) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    moved = Math.max(moved, Math.hypot(dx, dy));
    if (moved >= 6) { dismissHint(); state.follow = false; }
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
    if (moved < 8) tap(e.clientX, e.clientY);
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

function tap(clientX, clientY) {
  const w = state.world;
  if (!w) return;
  const r = canvas.getBoundingClientRect();
  const px = clientX - r.left, py = clientY - r.top;
  const z = state.zoom;
  let best = -1, bestD = 34; // generous radius for fingertips
  if (game && ((game.s.wait && state.forkOpen) || game.s.event)) return; // the crossroads and event panels own the screen
  if (game) { // a tap on the caravan opens the crew screen (it wins over a town under it)
    const c = caravanXY(game.g, game.s);
    if (Math.hypot(((c.x * T + 3) - state.camX) * z - px, ((c.y * T + 3) - state.camY) * z - py) < bestD) { setCrew(true); return; }
  }
  w.towns.forEach((t, i) => {
    if (i !== w.dest && !known(t.idx)) return;
    const sx = ((t.x * T + 3) - state.camX) * z * dpr / dpr, sy = ((t.y * T + 1) - state.camY) * z * dpr / dpr;
    const d = Math.hypot(sx - px, sy - py);
    if (d < bestD) { bestD = d; best = i; }
  });
  select(best);
}

function select(i) {
  state.selected = i;
  invalidate();
  const card = $('card');
  if (i < 0) { card.hidden = true; return; }
  const w = state.world, t = w.towns[i];
  $('card-name').textContent = t.name;
  const tag = i === w.start ? ' · Zde karavana vyráží' : i === w.dest ? ' · Zde cesta končí' : '';
  const nr = w.adj[i].length;
  const seen = known(t.idx);
  $('card-sub').textContent = seen ? `${BIOME_LABEL[t.biome]} · ${nr} ${plural(nr, 'cesta', 'cesty', 'cest')}${tag}` : 'Zatím nikdo nezná cestu sem' + tag;
  const list = $('card-roads');
  list.textContent = '';
  (seen ? [...w.adj[i]].sort((a, b) => a.length - b.length).slice(0, 5) : []).forEach((e) => {
    const li = document.createElement('li');
    const a = document.createElement('span'), b = document.createElement('span');
    a.textContent = w.towns[e.to].name;
    b.textContent = km(e.length);
    li.append(a, b);
    list.append(li);
  });
  card.hidden = false;
}

$('card-close').addEventListener('click', () => select(-1));
$('zin').addEventListener('click', () => stepZoom(1));
$('zout').addEventListener('click', () => stepZoom(-1));
$('home').addEventListener('click', () => {
  if (!game) return;
  state.follow = true;
  zoomAt(0, 0, LEVELS[DEFAULT_LEVEL]);
  focusCaravan();
});
$('t-route').addEventListener('change', (e) => { state.showRoute = e.target.checked; invalidate(); });
$('t-names').addEventListener('change', (e) => { state.showNames = e.target.checked; invalidate(); });
$('t-fog').addEventListener('change', (e) => { state.showFog = e.target.checked; invalidate(); });
$('t-junc').addEventListener('change', (e) => { state.showJunctions = e.target.checked; invalidate(); });

// ---- The live game: clock, caravan, fog, crossroads -----------------------------------

const COMPASS = ['východ', 'severovýchod', 'sever', 'severozápad', 'západ', 'jihozápad', 'jih', 'jihovýchod'];
const compass = (dx, dy) => COMPASS[(Math.round(Math.atan2(-dy, dx) / (Math.PI / 4)) + 8) % 8];
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function showNotice(text, ms = 6000) {
  const h = $('hint');
  h.textContent = text;
  h.classList.remove('gone');
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => h.classList.add('gone'), ms);
}

function persistGame() {
  if (!canSave || !game) return;
  if (!saveState(game.s) && !saveWarned) { saveWarned = true; showNotice('Ukládání se nezdařilo, postup zůstane jen v této relaci.', 9000); }
}

function repaintFog() {
  if (!game) return;
  const size = game.g.size;
  if (!fogCanvas || fogCanvas.width !== size) { fogCanvas = document.createElement('canvas'); fogCanvas.width = fogCanvas.height = size; }
  const img = new ImageData(size, size);
  fogImage(game.fog, img.data);
  fogCanvas.getContext('2d').putImageData(img, 0, 0);
}

function focusCaravan() {
  const c = caravanXY(game.g, game.s);
  centerOn(c.x, c.y, game.s.town ? 0.2 : (game.s.wait && state.forkOpen) || game.s.event ? 0.3 : 0.5); // keep the caravan above the crossroads, event and town panels
}

function updateStatus() {
  const s = game.s, day = Math.floor(s.step / STEPS_PER_DAY) + 1;
  const pct = s.arrived ? 100 : Math.round(progress(game.g, s) * 100);
  const txt = s.arrived ? 'Cíl dosažen' : s.town ? 'Stojí ve městě' : s.wait ? 'Čeká na křižovatce' : s.event ? 'Čeká na rozhodnutí' : 'Na cestě';
  $('status').innerHTML = `Den <b>${day}</b> · <b>${pct} %</b> · ${txt}`;
  updateSupplies();
  updateWeather();
}

// The supplies row: food, water, mood, cart, coin. Chips are built once; later calls only touch the changed ones.
const SUPPLY_KEYS = ['food', 'water', 'morale', 'cart', 'coin'];
function updateSupplies() {
  const row = $('res'), r = game.s.res;
  if (!row.children.length) {
    for (const k of SUPPLY_KEYS) {
      const c = document.createElement('span');
      c.dataset.k = k;
      c.append(`${SUPPLY_LABEL[k]} `, document.createElement('b'));
      row.append(c);
    }
  }
  for (const c of row.children) {
    const k = c.dataset.k, v = Math.round(r[k]);
    if (c.dataset.v !== String(v)) { c.dataset.v = String(v); c.lastChild.textContent = String(v); }
    const cls = k === 'coin' ? '' : r[k] <= 0 ? 'out' : r[k] < SUPPLY.LOW ? 'low' : '';
    if (c.className !== cls) c.className = cls;
  }
}

// One line about a store that ran low or out while the game caught up. The worst, latest one wins.
function supplyNotice(prev, next) {
  const marks = next.journal.filter((j) => j.s >= prev.step && (j.t === 'low' || j.t === 'out') && SUPPLY_NOTE[j.t][j.n]);
  const last = marks.filter((j) => j.t === 'out').pop() || marks.pop();
  return last ? SUPPLY_NOTE[last.t][last.n] : '';
}

// The weather badge and the wash over the map. Weather changes only every few hours, so most calls stop at the first line.
function updateWeather() {
  const w = weatherNow(game.g, game.s), el = $('wx');
  if (el.dataset.id === w.id) return;
  el.dataset.id = w.id;
  $('wx-ico').innerHTML = iconSvg(w.icon);
  $('wx-name').textContent = w.cs;
  $('wx-note').textContent = w.note;
  $('wx-tint').style.background = w.tint || 'transparent';
  wxFx.set(w.id);
}

// Real time left (ms) until the crew acts on its own, for something that began at step `since` and waits `delay` steps.
function msLeft(since, delay) {
  const s = game.s;
  return Math.max(0, (since + delay - s.step) * TUNING.STEP_MS - s.clock.carryMs - Math.max(0, Date.now() - s.clock.lastMs));
}
const spanText = (left) => { const m = Math.ceil(left / 60000); return m >= 90 ? Math.round(m / 60) + ' h' : m + ' min'; };

function crewTimerText(since) {
  const left = msLeft(since, TUNING.CREW_DELAY_STEPS);
  return left <= 0 ? 'Posádka se rozhodne každou chvíli.' : `Karavana čeká. Posádka se rozhodne sama za ${spanText(left)}.`;
}

function terrainOf(g, o) {
  const e = g.edges[o.edge], cnt = new Array(10).fill(0);
  for (let k = 1; k <= Math.min(FOG_RADIUS, e.length); k++) cnt[g.biome[legTile(e, o.dir, k)]]++;
  return cnt.map((c, b) => [c, b]).filter((x) => x[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, 2)
    .map((x) => (x[1] === B.WATER ? 'Brod' : BIOME_LABEL[x[1]])).join(', ');
}

function buildForkOptions() {
  const { g, s } = game, w = state.world;
  game.opts = forkOptions(g, s);
  const ul = $('fork-opts');
  ul.textContent = '';
  game.opts.forEach((o, i) => {
    const e = g.edges[o.edge];
    const t0 = legTile(e, o.dir, 0), t1 = legTile(e, o.dir, Math.min(FOG_RADIUS, e.length));
    const dir = compass((t1 % g.size) - (t0 % g.size), ((t1 / g.size) | 0) - ((t0 / g.size) | 0));
    const far = g.nodes[o.to];
    const target = far.kind === 'town' ? (known(far.tile) ? w.towns[far.townId].name : 'neznámé město') : 'další křižovatka';
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-pressed', 'false');
    const a = document.createElement('span'), c = document.createElement('span');
    a.className = 'opt-main';
    a.textContent = `${i + 1}. ${cap(dir)} · ${km(o.length)}`;
    c.className = 'opt-sub';
    c.textContent = `${terrainOf(g, o)} · ${target}`;
    b.append(a, c);
    const hint = roadHint(g, o, FOG_RADIUS);
    if (hint) b.append(mk('span', 'opt-sub', hint));
    b.addEventListener('click', () => {
      state.forkSel = i;
      ul.querySelectorAll('button').forEach((x, j) => x.setAttribute('aria-pressed', String(j === i)));
      $('fork-go').disabled = false;
      invalidate();
    });
    li.append(b);
    ul.append(li);
  });
}

function updateFork() {
  const s = game.s, panel = $('fork');
  if (!s.wait) { forkKey = ''; game.opts = null; state.forkSel = -1; panel.hidden = true; return; }
  const key = s.wait.node + ':' + s.wait.since;
  if (key !== forkKey) {
    forkKey = key;
    state.forkSel = -1;
    state.forkOpen = true;
    select(-1);
    buildForkOptions();
    $('fork-go').disabled = true;
  }
  showHint('fork');
  panel.hidden = false;
  panel.classList.toggle('collapsed', !state.forkOpen);
  $('fork-toggle').setAttribute('aria-expanded', String(state.forkOpen));
  $('fork-toggle').innerHTML = state.forkOpen ? '&#9662;' : '&#9652;';
  $('fork-timer').textContent = crewTimerText(s.wait.since);
}

// A pending event: its text, its choices (pick, then confirm, like a crossroads) and the crew's countdown.
function updateEvent() {
  const s = game.s, panel = $('event');
  const ev = s.event && findEvent(deckOf(game.g), s.event.id);
  if (!ev) { eventKey = ''; state.eventSel = -1; panel.hidden = true; return; }
  const key = s.event.id + ':' + s.event.since;
  if (key !== eventKey) {
    eventKey = key;
    state.eventSel = -1;
    const d = describeEvent(ev, s.crew, { who: s.event.w, who2: s.event.w2 });
    $('event-text').textContent = d.text;
    const ul = $('event-opts');
    ul.textContent = '';
    d.choices.forEach((label, i) => {
      const li = document.createElement('li'), b = document.createElement('button'), a = document.createElement('span');
      b.type = 'button';
      b.setAttribute('aria-pressed', 'false');
      a.className = 'opt-main';
      a.textContent = label;
      b.append(a);
      b.addEventListener('click', () => {
        state.eventSel = i;
        ul.querySelectorAll('button').forEach((x, j) => x.setAttribute('aria-pressed', String(j === i)));
        $('event-go').disabled = false;
        invalidate();
      });
      li.append(b);
      ul.append(li);
    });
    $('event-go').disabled = true;
  }
  showHint('event');
  panel.hidden = false;
  $('event-timer').textContent = crewTimerText(s.event.since);
}

// ---- The town screen: the caravan stops in every town and asks what to do there ------------------

const mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const coins = (n) => `${n} ${plural(n, 'mince', 'mince', 'mincí')}`;
const townName = (id) => state.world.towns[id].name;
const roleOf = (m) => (ROLES[m.role] || { cs: ['', ''] }).cs[m.g === 'f' ? 1 : 0];

function townTimerText(since) {
  const left = msLeft(since, TUNING.TOWN_DELAY_STEPS);
  return left <= 0 ? TOWN_TEXT.soon : `${game.s.town.depart ? DEPART.waiting : TOWN_TEXT.waiting} ${spanText(left)}.`;
}

// A list row: main line, optional sub line, a click handler; disabled rows show why in the sub line.
function townRow(main, sub, onClick, disabled) {
  const li = mk('li'), b = mk('button');
  b.type = 'button';
  b.append(mk('span', 'opt-main', main));
  if (sub) b.append(mk('span', 'opt-sub', sub));
  if (disabled) b.disabled = true; else b.addEventListener('click', onClick);
  li.append(b);
  return li;
}

// Does one action for the player, saves, and repaints. `home` sends the screen back to the menu afterwards.
function townAct(act, msg, home = false) {
  if (!game || !game.s.town) return;
  const n = townDo(game.g, game.s, act);
  if (!n) return;
  if (!n.town.depart) markTip(n, 'town');
  game.s = n;
  persistGame();
  if (home) state.townView = 'menu';
  refreshGame();
  if (msg) showNotice(msg, 5000);
}

const WHY = { coin: TOWN_TEXT.noCoin, full: TOWN_TEXT.full, empty: TOWN_TEXT.none, bad: '' };
function marketRows(g, s, info, t) {
  const rows = [];
  const buy = (k, label) => {
    const act = { a: 'buy', i: k }, c = canTown(g, s, act), p = info.price[k];
    rows.push(townRow(`${label} +${TOWN.BUNDLE}`, c.ok ? coins(p) : c.why === 'full' && k === 'cart' ? TOWN_TEXT.cartOk : WHY[c.why] || coins(p),
      () => townAct(act, `${ITEM[k].cs} +${TOWN.BUNDLE} za ${coins(p)}.`), !c.ok));
  };
  buy('food', ITEM.food.buy); buy('water', ITEM.water.buy);
  if (!t.depart) buy('cart', ITEM.cart.buy); // the wagon sets out whole
  for (const k of ['food', 'water']) {
    const act = { a: 'sell', i: k }, c = canTown(g, s, act), p = info.sell[k];
    rows.push(townRow(`${ITEM[k].sell} −${TOWN.BUNDLE}`, c.ok ? `+${coins(p)}` : WHY[c.why] || '',
      () => townAct(act, `${ITEM[k].cs} −${TOWN.BUNDLE}, utrženo ${coins(p)}.`), !c.ok));
  }
  if (t.depart) return rows;
  const tr = canTown(g, s, { a: 'trade' }), gain = tradeGain(g, s, t.node);
  rows.push(townRow(TOWN_TEXT.trade, tr.ok ? `asi +${coins(gain)}` : TOWN_TEXT.tradeDone,
    () => townAct({ a: 'trade' }, `Zboží z vozu se prodalo: +${coins(gain)}.`), !tr.ok));
  return rows;
}

function restRows(g, s, info) {
  const camp = canTown(g, s, { a: 'camp' }), inn = canTown(g, s, { a: 'inn' });
  return [
    townRow(TOWN_TEXT.camp, camp.ok ? `${TOWN_TEXT.campSub} Nálada +${TOWN.CAMP_MORALE}.` : TOWN_TEXT.campDone,
      () => townAct({ a: 'camp' }, 'Posádka si u hradeb odpočinula.', true), !camp.ok),
    townRow(TOWN_TEXT.inn, inn.ok ? `${coins(info.inn)} · Nálada +${TOWN.INN_MORALE}${s.crew.some((m) => m.hurt) ? ' · Zranění se zahojí' : ''}` : inn.why === 'coin' ? `${TOWN_TEXT.noCoin} (${coins(info.inn)})` : TOWN_TEXT.innDone,
      () => townAct({ a: 'inn' }, 'Noc v hostinci všem prospěla.', true), !inn.ok),
  ];
}

function recruitCard(g, s, info, t) {
  const m = candidate(g, s, t.node), f = m.g === 'f' ? 1 : 0, box = mk('div', 'town-card');
  const head = mk('div', 'crew-name');
  head.append(mk('strong', '', m.name), mk('span', '', roleOf(m)));
  const list = mk('ul', 'crew-traits');
  for (const id of m.traits) {
    const tr = TRAIT_BY_ID.get(id);
    if (!tr) continue;
    const row = mk('li'), b = mk('b', '', tr.cs[f]);
    row.append(b, mk('span', '', ' – ' + tr.desc));
    list.append(row);
  }
  const top = Object.entries(m.skills).filter((x) => x[1] >= 3).sort((a, b) => b[1] - a[1]).map((x) => `${SKILLS[x[0]]} ${x[1]}`).join(', ');
  box.append(head, list);
  if (top) box.append(mk('p', 'town-sub', top));
  const c = canTown(g, s, { a: 'recruit' }), ul = mk('ul', 'fork-opts');
  ul.append(townRow(`${TOWN_TEXT.hire} · ${coins(info.hirePrice)}`, c.ok ? '' : WHY[c.why] || '',
    () => townAct({ a: 'recruit' }, `${m.name} ${f ? 'se připojila' : 'se připojil'} ke karavaně.`, true), !c.ok));
  return [box, ul];
}

function townMenuRows(g, s, info, t) {
  const rows = [], rec = candidate(g, s, t.node), full = active(s.crew).length >= TOWN.CREW_MAX;
  for (const a of ACTIONS) {
    let sub = a.sub, off = false;
    if (a.id === 'recruit') {
      if (full) { sub = TOWN_TEXT.recruitFull; off = true; }
      else if (!rec) { sub = s.towns[t.node] && s.towns[t.node].rec ? TOWN_TEXT.recruitDone : TOWN_TEXT.recruitNone; off = true; }
      else sub = `${roleOf(rec)} hledá práci.`;
    }
    if (a.id === 'rumour') {
      if (t.done.includes('rumour')) { sub = TOWN_TEXT.rumourDone; off = true; }
      else if (canTown(g, s, { a: 'rumour' }).ok) sub = a.sub;
    }
    rows.push(townRow(a.cs, sub, () => {
      if (a.id === 'rumour') townAct({ a: 'rumour' }, '', true);
      else { state.townView = a.id; renderTown(); }
    }, off));
  }
  return rows;
}

// Departure day: everyone who could come along; a tap puts them on the wagon or takes them off.
function pickRows(g, s) {
  return s.pool.map((m) => {
    const on = s.crew.some((c) => c.id === m.id), f = m.g === 'f' ? 1 : 0;
    const traits = m.traits.map((id) => TRAIT_BY_ID.get(id)).filter(Boolean).map((t) => t.cs[f]).join(', ');
    const top = Object.entries(m.skills).filter((x) => x[1] >= 3).sort((a, b) => b[1] - a[1]).map((x) => `${SKILLS[x[0]]} ${x[1]}`).join(', ');
    const act = { a: 'pick', i: m.id };
    const li = townRow(`${m.name} · ${roleOf(m)}`, m.veteran ? DEPART.veteran : [traits, top].filter(Boolean).join(' · '), () => townAct(act), !m.veteran && !canTown(g, s, act).ok);
    li.firstChild.setAttribute('aria-pressed', String(on));
    return li;
  });
}

function departRows(s, t) {
  const open = (view) => () => { state.townView = view; renderTown(); };
  return [
    townRow(`${DEPART.crew} ${s.crew.length}/${CREW_SIZE}`, DEPART.crewSub, open('crew')),
    townRow(ACTIONS.find((a) => a.id === 'market').cs, `Jídlo ${Math.round(s.res.food)} · Voda ${Math.round(s.res.water)}`, open('market')),
    townRow(ACTIONS.find((a) => a.id === 'rumour').cs, t.done.includes('rumour') ? TOWN_TEXT.rumourDone : ACTIONS.find((a) => a.id === 'rumour').sub,
      () => townAct({ a: 'rumour' }, '', true), t.done.includes('rumour')),
  ];
}

function renderTown() {
  const { g, s } = game, t = s.town, info = townInfo(g, t.node, s.crew), body = $('town-body'), view = state.townView || 'menu';
  $('town-title').textContent = townName(t.node);
  $('town-meta').textContent = t.depart ? DEPART.meta : info.size.cs;
  const ready = !t.depart || s.crew.length === CREW_SIZE, go = $('town-go');
  go.disabled = !ready;
  go.textContent = !t.depart ? TOWN_TEXT.leave : ready ? DEPART.go : `${DEPART.more}: ${CREW_SIZE - s.crew.length}`;
  if (t.depart) { $('town-hint').textContent = DEPART.hint; $('town-hint').hidden = view !== 'menu'; }
  $('town-timer').textContent = townTimerText(t.since);
  body.textContent = '';
  const ul = mk('ul', 'fork-opts');
  if (view === 'menu') {
    if (t.rum) body.append(mk('p', 'town-note', rumourText(g, t.rum, t.node, townName)));
    body.append(mk('p', 'town-sub', t.depart ? DEPART.prompt : TOWN_TEXT.prompt));
    for (const r of t.depart ? departRows(s, t) : townMenuRows(g, s, info, t)) ul.append(r);
    body.append(ul);
  } else {
    const back = mk('div', 'town-back'), bb = mk('button', '', TOWN_TEXT.back);
    bb.type = 'button';
    bb.addEventListener('click', () => { state.townView = 'menu'; renderTown(); });
    back.append(mk('strong', '', view === 'crew' ? `${DEPART.crew} ${s.crew.length}/${CREW_SIZE}` : (ACTIONS.find((a) => a.id === view) || { cs: '' }).cs), bb);
    body.append(back);
    if (view === 'crew' && t.depart) { for (const r of pickRows(g, s)) ul.append(r); body.append(ul); }
    else if (view === 'market') { for (const r of marketRows(g, s, info, t)) ul.append(r); body.append(ul); }
    else if (view === 'rest') { for (const r of restRows(g, s, info)) ul.append(r); body.append(ul); }
    else if (view === 'recruit') { if (candidate(g, s, t.node)) body.append(...recruitCard(g, s, info, t)); else { state.townView = 'menu'; renderTown(); return; } }
  }
}

// The onboarding line inside a decision panel.
function showHint(kind) {
  const el = $(kind + '-hint'), text = hintFor(game.s, kind);
  el.textContent = text;
  el.hidden = !text;
}

// Builds the screen when the caravan has just stopped; later calls repaint it. The map card gives way to the panel.
function updateTown() {
  const s = game.s, panel = $('town');
  if (!s.town) { townKey = ''; state.townView = 'menu'; panel.hidden = true; return; }
  const key = s.town.node + ':' + s.town.since;
  if (key !== townKey) { townKey = key; state.townView = 'menu'; select(-1); }
  showHint('town');
  panel.hidden = false;
  renderTown();
}

$('town-go').addEventListener('click', () => {
  if (!game || !game.s.town) return;
  const n = townLeave(game.g, game.s);
  if (!n) return;
  if (!game.s.town.depart) markTip(n, 'town');
  game.s = n;
  persistGame();
  state.follow = true;
  refreshGame({ follow: true });
});

// Re-reads the game state into the screen.
function refreshGame({ follow = false } = {}) {
  const { s, fog } = game;
  const lifted = revealTrail(fog, s.trail), heard = revealHeard(fog, s.heard);
  if (lifted || heard) repaintFog();
  updateFork();
  updateEvent();
  updateTown();
  updateStatus();
  if (visiting) renderVisit();
  if (!$('journal').hidden) renderJournal();
  if (follow && state.follow) focusCaravan();
  invalidate();
}

// One line about the latest event that happened while the game caught up (the journal screen is item 14).
function eventNotice(prev, next) {
  const recent = next.journal.filter((j) => j.s >= prev.step && (j.t === 'ev' || j.t === 'evr'));
  // Only report what the player did not see happen: skip decisions the player made (by 'p') and the events they answered.
  const mine = new Set(recent.filter((j) => j.t === 'evr' && j.by === 'p').map((j) => j.n));
  const last = recent.filter((j) => !mine.has(j.n) && (j.t === 'ev' || j.by === 'c')).pop();
  const ev = last && findEvent(deckOf(game.g), last.n);
  if (!ev) return '';
  const b = { who: last.w, who2: last.w2 };
  if (last.t === 'evr') return 'Posádka rozhodla sama: ' + describeOutcome(ev, last.c, next.crew, b);
  return ev.choices && ev.choices.length ? 'Na cestě se něco stalo.' : describeEvent(ev, next.crew, b).text;
}

// Catch up with the clock. `now` is overridable only for the dev time skip.
function doTick(now = Date.now()) {
  if (!game) return;
  const prev = game.s;
  const r = tick(game.g, prev, now);
  const clockBack = r.state.clock.lastMs < prev.clock.lastMs;
  if (r.steps === 0 && !clockBack) {
    updateStatus();
    if (game.s.wait) updateFork();
    if (game.s.event) updateEvent();
    if (game.s.town) $('town-timer').textContent = townTimerText(game.s.town.since);
    return;
  }
  const hadFork = !!prev.wait;
  game.s = r.state;
  persistGame();
  const crew = r.state.decisions.slice(prev.decisions.length).filter((d) => d.by === 'c').length;
  refreshGame({ follow: true });
  const evNote = eventNotice(prev, r.state);
  const supNote = supplyNotice(prev, r.state);
  const left = r.state.crew.find((m) => m.gone !== undefined && !prev.crew.some((p) => p.id === m.id && p.gone !== undefined));
  if (r.state.arrived && !prev.arrived) showNotice(`Karavana dorazila do cíle: ${state.world.towns[r.state.dest].name}!`, 9000);
  else if (left) showNotice(`${left.name} už nepokračuje v cestě.`, 9000);
  else if (r.state.town && !prev.town) showNotice(`${TOWN_TEXT.arrive} ${townName(r.state.town.node)}.`, 7000);
  else if (!r.state.town && r.state.decisions.slice(prev.decisions.length).some((d) => d.tw !== undefined && d.by === 'c')) showNotice(TOWN_TEXT.crewDid, 8000);
  else if (evNote) showNotice(evNote, 9000);
  else if (supNote) showNotice(supNote, 9000);
  else if (crew) showNotice(hadFork ? 'Posádka sama zvolila cestu a vyrazila.' : 'Posádka zatím na křižovatkách rozhodla sama.', 7000);
  else if (r.state.wait && !prev.wait) showNotice('Karavana dorazila na křižovatku.', 5000);
}

$('fork-toggle').addEventListener('click', () => {
  state.forkOpen = !state.forkOpen;
  updateFork();
  if (state.follow) focusCaravan();
  invalidate();
});
$('event-go').addEventListener('click', () => {
  if (!game || state.eventSel < 0 || !game.s.event) return;
  const ev = findEvent(deckOf(game.g), game.s.event.id), b = { who: game.s.event.w, who2: game.s.event.w2 };
  const n = chooseEvent(game.g, game.s, state.eventSel);
  if (!n) return;
  const out = describeOutcome(ev, state.eventSel, game.s.crew, b);
  markTip(n, 'event');
  game.s = n;
  persistGame();
  state.follow = true;
  refreshGame({ follow: true });
  showNotice(out, 9000);
});
$('fork-go').addEventListener('click', () => {
  if (!game || state.forkSel < 0 || !game.opts) return;
  const o = game.opts[state.forkSel];
  const n = choose(game.g, game.s, o.edge, o.dir);
  if (!n) return;
  markTip(n, 'fork');
  game.s = n;
  persistGame();
  state.follow = true;
  refreshGame({ follow: true });
});

// ---- World lifecycle --------------------------------------------------------------------

let pendingHeir = null; // chosen on the ending card, used by the next new journey

function build(seed, s0) {
  state.seed = seed;
  $('seed').value = seed;
  saveSeed(seed);
  persist();
  if (!state.world || state.world.seed !== String(seed)) { // painting the map is the slowest part: keep it for this seed
    const fresh = generateWorld(seed);
    const img = buildMapImage(fresh);
    const off = document.createElement('canvas');
    off.width = img.width; off.height = img.height;
    off.getContext('2d').putImageData(new ImageData(img.data, img.width, img.height), 0, 0);
    state.world = { ...fresh, seed: String(seed) };
    state.mapCanvas = off;
  }
  const world = state.world;
  state.selected = -1;
  $('card').hidden = true;

  const g = buildGraph(world);
  let s = s0 && s0.seed === seed && s0.start === g.startNode && s0.dest === g.destNode ? s0 : null;
  if (!s) {
    if (s0) { // a save that does not fit this map: keep it aside, never overwrite it silently
      try { localStorage.setItem(BAD_KEY, JSON.stringify(s0)); } catch (e) { /* ignore */ }
      pendingNotice = 'Uložená cesta nesedí k této mapě. Začíná nová, stará zůstává stranou.';
    }
    s = newGame(g, Date.now(), pendingHeir, true);
    pendingHeir = null;
    if (game) s.tips = [...game.s.tips]; // a new world does not teach the same things again
    if (canSave) saveState(s);
  }
  const fog = makeFog(world.size);
  revealTrail(fog, s.trail);
  revealHeard(fog, s.heard);
  revealDest(fog, g.nodes[s.dest].tile);
  game = { g, s, fog, opts: null };
  forkKey = '';
  eventKey = '';
  townKey = '';
  state.follow = true;
  state.forkOpen = true;
  state.zoom = LEVELS[DEFAULT_LEVEL];
  repaintFog();
  doTick();
  refreshGame({ follow: true });
}

function generate(seed, s0 = null) {
  const clean = (seed || '').trim() || 'long-road';
  $('busy').hidden = false;
  requestAnimationFrame(() => setTimeout(() => {
    if (visiting) closeVisit(false);
    const inherited = !!pendingHeir;
    build(clean, s0);
    $('busy').hidden = true;
    if (game && (inherited || shouldOpen(game.s) || (game.s.step === 0 && nextTip(game.s)))) openVisit(); // a brand new journey starts in the visit
    if (pendingNotice) { showNotice(pendingNotice, 9000); pendingNotice = ''; }
  }, 30));
}

// The three bottom sheets (world, crew, journal) share one scrim and never stack: opening one closes the others.
const SHEETS = [
  { id: 'sheet', btn: 'menu', close: 'sheet-close' },
  { id: 'crew', btn: 'crew-btn', close: 'crew-close' },
  { id: 'journal', btn: 'journal-btn', close: 'journal-close' },
];
function showSheet(id, open) {
  for (const sh of SHEETS) {
    const on = open && sh.id === id;
    if (!on && $(sh.id).hidden) { $(sh.btn).setAttribute('aria-expanded', 'false'); continue; }
    $(sh.id).hidden = !on;
    $(sh.btn).setAttribute('aria-expanded', String(on));
    if (!on) $('confirm').hidden = true;
    if (!on) $('backup').hidden = true;
  }
  $('scrim').hidden = !open;
  for (const el of document.querySelectorAll('body > header, body > main, body > nav, #status, #res')) el.inert = open; // focus and screen readers stay in the dialog
  const cur = SHEETS.find((sh) => sh.id === id);
  $(open ? cur.close : cur.btn).focus({ preventScroll: true });
}
function closeSheets() { for (const sh of SHEETS) if (!$(sh.id).hidden) showSheet(sh.id, false); }
function setSheet(open) { if (open) renderShelf(); showSheet('sheet', open); }
SHEETS.forEach((sh) => $(sh.close).addEventListener('click', () => showSheet(sh.id, false)));
$('menu').addEventListener('click', () => setSheet(true));
$('journal-btn').addEventListener('click', () => openJournal());
$('crew-btn').addEventListener('click', () => setCrew(true));
$('scrim').addEventListener('click', closeSheets);
window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('trophy-pop').open) closeSheets(); });

// Crew screen: opened by the crew button or by tapping the caravan on the map. For now it only lists who is travelling and their traits.
function renderCrew() {
  const w = state.world;
  $('crew-route').textContent = game ? `Karavana jede z města ${townName(w.start)} do města ${townName(w.dest)}.` : '';
  const list = $('crew-list');
  list.textContent = '';
  // People who cannot go on stay in the list (the journal still names them), after everyone who travels.
  const crew = (game && game.s.crew) || [];
  for (const m of [...active(crew), ...crew.filter((x) => x.gone !== undefined)]) {
    const f = m.g === 'f' ? 1 : 0;
    const li = document.createElement('li');
    const head = document.createElement('div');
    head.className = 'crew-name';
    const name = document.createElement('strong'), role = document.createElement('span');
    name.textContent = m.name;
    role.textContent = (ROLES[m.role] || { cs: ['', ''] }).cs[f];
    head.append(name, role);
    const traits = document.createElement('ul');
    traits.className = 'crew-traits';
    for (const id of m.traits) {
      const t = TRAIT_BY_ID.get(id);
      if (!t) continue;
      const row = document.createElement('li'), b = document.createElement('b'), d = document.createElement('span');
      b.textContent = t.cs[f];
      d.textContent = ' – ' + t.desc;
      row.append(b, d);
      traits.append(row);
    }
    li.append(head, traits);
    if (m.veteran) li.append(mk('p', 'crew-status', ENDING_TEXT.veteran));
    if (m.gone !== undefined) {
      li.className = 'gone';
      li.append(mk('p', 'crew-status', `Nepokračuje v cestě (den ${dayAt(m.gone)}).`));
    } else if (m.hurt) li.append(mk('p', 'crew-status hurt', 'Zranění: nějaký čas nemůže pomáhat.'));
    list.append(li);
  }
  const items = (game && game.s.items) || [], ul = $('item-list');
  ul.textContent = '';
  $('item-title').hidden = !items.length;
  for (const id of items) {
    if (!ITEMS[id]) continue;
    const li = mk('li');
    li.append(mk('b', '', ITEMS[id].cs), mk('span', '', ' – ' + ITEMS[id].desc));
    ul.append(li);
  }
}
function setCrew(open) {
  if (open) { if (!game) return; renderCrew(); }
  showSheet('crew', open);
}

// A new world means a new journey: ask first if there is progress that would be lost.
function requestWorld(seed) {
  const clean = (seed || '').trim() || 'long-road';
  if (game && clean === game.s.seed) { setSheet(false); return; }
  if (game && (game.s.step > 0 || game.s.decisions.length)) { pendingSeed = clean; $('confirm').hidden = false; return; }
  setSheet(false);
  generate(clean, null);
}
$('seed-form').addEventListener('submit', (e) => {
  e.preventDefault();
  $('seed').blur();
  requestWorld($('seed').value);
});
$('dice').addEventListener('click', () => {
  const pick = () => WORDS[(Math.random() * WORDS.length) | 0];
  requestWorld(`${pick()}-${pick()}-${(Math.random() * 90 + 10) | 0}`);
});
$('confirm-yes').addEventListener('click', () => { const s = pendingSeed; setSheet(false); generate(s, null); });
$('confirm-no').addEventListener('click', () => { $('confirm').hidden = true; $('seed').value = game ? game.s.seed : 'long-road'; });
document.querySelectorAll('[data-skip]').forEach((b) => b.addEventListener('click', () => {
  if (!game) return;
  setSheet(false);
  // Skip from where the game clock already is, so repeated clicks add up (Date.now() alone would not).
  doTick(Math.max(Date.now(), game.s.clock.lastMs) + Number(b.dataset.skip));
}));

// ---- Save safety (item 22): backup code out and in --------------------------------------

let backupMode = 'save', loadArmed = false;
function showBackup(mode, msg, code = '') {
  backupMode = mode;
  loadArmed = false;
  $('confirm').hidden = true;
  $('backup').hidden = false;
  $('backup-msg').textContent = msg;
  const box = $('backup-code');
  box.value = code;
  box.readOnly = mode === 'save';
  $('backup-go').textContent = mode === 'save' ? 'Zkopírovat' : 'Načíst';
  $('backup').scrollIntoView({ block: 'nearest' });
}
async function exportSave() {
  if (!game) return;
  const code = await makeCode(game.s, loadShelf());
  showBackup('save', `Tohle je záložní kód (${code.length} znaků). Zkopíruj ho a ulož třeba do poznámek.`, code);
}
$('save-btn').addEventListener('click', exportSave);
$('load-btn').addEventListener('click', () => showBackup('load', 'Vlož sem záložní kód.'));
$('backup-close').addEventListener('click', () => { $('backup').hidden = true; });
$('backup-code').addEventListener('input', () => { loadArmed = false; if (backupMode === 'load') $('backup-go').textContent = 'Načíst'; });
const BACKUP_ERROR = {
  nocode: 'V poli není záložní kód. Ten začíná „CT1:“.', corrupt: 'Kód je poškozený nebo neúplný.', invalid: 'Kód jde přečíst, ale uložená cesta v něm není v pořádku.',
  newer: 'Kód je z novější verze hry.', world: 'Kód patří ke starší podobě mapy a nejde načíst.', unsupported: 'Tento prohlížeč tento kód neumí otevřít.',
};
$('backup-go').addEventListener('click', async () => {
  const box = $('backup-code');
  if (backupMode === 'save') {
    let ok = false;
    try { await navigator.clipboard.writeText(box.value); ok = true; } catch (e) {
      box.select();
      try { ok = document.execCommand('copy'); } catch (e2) { /* the text stays selected */ }
    }
    if (ok && game) noteBackup(game.s);
    $('backup-msg').textContent = ok ? 'Zkopírováno. Ulož si kód na bezpečné místo.' : 'Kopírování se nepovedlo. Označ kód a zkopíruj ho ručně.';
    return;
  }
  box.blur(); // close the phone keyboard so the answer and the button can be seen
  const r = await readCode(box.value);
  const say = (text) => { $('backup-msg').textContent = text; $('backup-go').scrollIntoView({ block: 'nearest' }); };
  if (!r.ok) { const n = cleanCode(box.value).length;
    say((BACKUP_ERROR[r.error] || BACKUP_ERROR.corrupt) + (n ? ` Vložený kód má ${n} znaků.` : '')); return; }
  if (!loadArmed) { // overwriting is permanent: ask once
    loadArmed = true;
    $('backup-go').textContent = 'Potvrdit a načíst';
    say(`Záloha: svět ${r.state.seed}, den ${dayAt(r.state.step)}. Současná cesta se přepíše. Klepni na „Potvrdit a načíst“.`);
    return;
  }
  mergeShelf(r.shelf);
  canSave = true;
  saveState(r.state);
  noteBackup(r.state);
  setSheet(false);
  pendingNotice = 'Cesta je obnovená ze zálohy.';
  generate(r.state.seed, r.state);
});
function renderReminder() { $('remind').hidden = !game || !!visitTip || !needsBackup(game.s); }
$('remind-go').addEventListener('click', () => { setSheet(true); exportSave(); noteBackup(game.s); renderReminder(); });
$('remind-later').addEventListener('click', () => { noteBackup(game.s); renderReminder(); });

// ---- Visit screen (item 14): a scene, what happened since the last visit, and the one decision that waits ----

let visiting = false;
let visitTip = null; // the onboarding card of this visit: picked on opening, so dismissing it does not bring up the next one
const sceneFx = createFx($('scene-fx'), $('scene'));
new ResizeObserver(() => { if (visiting && game) renderVisit(); }).observe($('scene')); // rotation changes the scene's size
loadSceneAssets().then(() => { if (visiting) renderVisit(); }); // the painted art; until it arrives (or if it fails) the scene is drawn from code
const DECISION_PANELS = ['fork', 'event', 'town'];

// The fork, event and town panels live over the map; while the visit screen is open they sit in its decision slot instead.
function moveDecisionPanels(intoVisit) {
  const slot = $('visit-decision');
  for (const id of DECISION_PANELS) {
    if (intoVisit) slot.append($(id));
    else stage.insertBefore($(id), $('busy'));
  }
}

function lineIcon(l) {
  const { img, cs } = LINE_ICONS[l.icon], el = mk('img', 'lico');
  el.src = `icons/ui/${img}.png`;
  el.alt = el.title = cs;
  el.width = el.height = 20;
  return el;
}
const lineItem = (l) => { const li = mk('li'); li.style.setProperty('--k', KIND[l.kind].color); li.append(lineIcon(l), mk('span', '', l.text)); return li; };

const storyLines = () => storyOf(game.s.seed, townName(game.s.start), townName(game.s.dest));

function renderStory() {
  $('story').hidden = !storyFresh(game.s);
  if ($('story').hidden) return;
  $('story-title').textContent = STORY_TITLE;
  $('story-text').replaceChildren(...storyLines().map((t) => mk('p', '', t)));
}

function renderVisit() {
  const { g, s } = game, spec = sceneSpec(g, s), w = weatherNow(g, s), box = $('scene');
  const here = (spec.mode === 'town' || spec.mode === 'end') && s.pos.k === 'node' ? townName(s.pos.node) : '';
  const cv = $('scene-cv');
  sizeScene(cv, box.clientWidth, box.clientHeight);
  drawScene(cv, spec);
  cv.setAttribute('aria-label', sceneLabel(spec, w.cs, here));
  $('scene-cap').textContent = sceneCaption(spec, here);
  $('scene-wx-ico').innerHTML = iconSvg(w.icon);
  $('scene-wx-name').textContent = w.cs;
  $('scene-wx-note').textContent = w.note;
  $('scene-tint').style.background = w.tint || 'transparent';
  sceneFx.set(w.id);

  const pending = !!(s.wait || s.event || s.town);
  const d = digest(journalLines(g, s, townName, s.seen), pending ? 2 : VISIT.DIGEST_MAX), ul = $('digest-lines'); // a waiting decision keeps the digest short so it stays in reach
  $('digest-title').textContent = s.seen === 0 ? VISIT_TEXT.headingFirst : VISIT_TEXT.heading;
  ul.textContent = '';
  if (!d.lead) ul.append(mk('li', 'vmore', VISIT_TEXT.quiet));
  else {
    const lead = mk('li', 'lead');
    const tag = mk('span', 'vtag');
    tag.append(lineIcon(d.lead), VISIT_TEXT.surprise);
    lead.append(tag, d.lead.text);
    ul.append(lead);
    for (const l of d.rest) ul.append(lineItem(l));
    if (d.more) ul.append(mk('li', 'vmore', `+${d.more} ${VISIT_TEXT.moreLines}`));
  }
  $('digest-more').hidden = !s.journal.length;
  $('calm').hidden = pending || s.arrived;
  renderEnding();
  renderStory();
  renderReminder();
  $('calm-title').textContent = VISIT_TEXT.calmTitle;
  $('calm-text').textContent = s.arrived ? VISIT_TEXT.calmEnd : VISIT_TEXT.calm;
}

// The end of a journey: the story, then the one thing to take along into a new land.
let heirSel = -1, endingKey = '';
function renderEnding() {
  const { s } = game, end = endingOf(s, townName), panel = $('ending');
  panel.hidden = !end;
  if (!end) { endingKey = ''; return; }
  addTrophy(s, end);
  const trophy = { key: journeyKey(s), ...end };
  $('ending-trophy').replaceChildren(trophyCanvas(trophy));
  $('ending-trophy').onclick = () => openTrophy(trophy);
  const key = s.seed + ':' + s.createdAt;
  if (key === endingKey) return; // keep the pick while the screen refreshes
  endingKey = key;
  heirSel = -1;
  $('ending-title').textContent = end.title;
  $('ending-story').replaceChildren(...end.lines.map((t) => mk('p', '', t)));
  $('heir-title').textContent = ENDING_TEXT.heading;
  $('heir-note').textContent = ENDING_TEXT.note;
  $('heir-go').textContent = ENDING_TEXT.go;
  $('heir-go').disabled = true;
  const ul = $('heir-opts');
  ul.textContent = '';
  heirOptions(s).forEach((o, i) => {
    const li = mk('li'), b = mk('button');
    b.type = 'button';
    b.setAttribute('aria-pressed', 'false');
    b.append(mk('span', 'opt-main', o.label), mk('span', 'opt-sub', o.sub));
    b.addEventListener('click', () => {
      heirSel = i;
      ul.querySelectorAll('button').forEach((x, j) => x.setAttribute('aria-pressed', String(j === i)));
      $('heir-go').disabled = false;
    });
    li.append(b);
    ul.append(li);
  });
}
$('heir-go').addEventListener('click', () => {
  const o = game && heirOptions(game.s)[heirSel];
  if (!o) return;
  $('heir-go').disabled = true;
  pendingHeir = o.heir;
  const word = () => WORDS[(Math.random() * WORDS.length) | 0];
  generate(`${word()}-${word()}-${(Math.random() * 90 + 10) | 0}`, null);
});

// A trophy's picture. Old shelf entries have no ending id, so it is found by the title.
function trophyCanvas(t) {
  const cv = mk('canvas', 'trophy');
  cv.width = cv.height = SIZE;
  cv.setAttribute('aria-hidden', 'true');
  const ctx = cv.getContext('2d');
  if (ctx) paintTrophy(ctx, trophySpec(t.key, t.id || TITLES.find((x) => x.cs === t.title)?.id));
  return cv;
}

// A text-row sprite (see scene.js) painted one pixel per cell; CSS scales it up.
function spriteCanvas({ rows, pal }) {
  const cv = mk('canvas', 'tsprite');
  cv.width = rows[0].length;
  cv.height = rows.length;
  cv.style.width = `${cv.width * 4}px`;
  cv.setAttribute('aria-hidden', 'true');
  const ctx = cv.getContext('2d');
  if (ctx) rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (!pal[ch]) return;
    ctx.fillStyle = pal[ch];
    ctx.fillRect(x, y, 1, 1);
  }));
  return cv;
}

function openTrophy(t) {
  const fill = (tpl, o) => tpl.replace(/\{(\w+)\}/g, (_, k) => o[k]);
  $('trophy-title').textContent = t.title;
  $('trophy-art').replaceChildren(trophyCanvas(t));
  $('trophy-lines').replaceChildren(mk('p', '', fill(ENDING_TEXT.route, t)), mk('p', '', ENDING_TEXT.shelfDays.replace('{days}', t.day)));
  const group = (title, chips) => (chips.length ? [mk('h3', '', title), ...chips] : []);
  const chip = (sprite, name, cls) => {
    const el = mk('span', cls ? `tchip ${cls}` : 'tchip');
    if (sprite) el.append(spriteCanvas(sprite));
    el.append(mk('span', '', name));
    return el;
  };
  const wrap = (chips) => {
    const div = mk('div', 'tchips');
    div.append(...chips);
    return chips.length ? [div] : [];
  };
  // the whole crew on one line; those who did not finish are dimmed
  const crew = mk('div', 'tcrew'), icon = mk('img', 'sprite'), names = mk('p');
  icon.src = 'icons/ui/crew.png';
  icon.width = icon.height = 40;
  icon.alt = 'Posádka';
  [...t.here, ...t.missing].forEach((name, i) => {
    if (i) names.append(', ');
    names.append(mk('span', i < t.here.length ? '' : 'gone', name));
  });
  crew.append(icon, names);
  $('trophy-people').replaceChildren(
    crew,
    ...group(ENDING_TEXT.items, wrap(t.items.filter((i) => ITEMS[i]).map((i) => chip(KEEPSAKE[i], ITEMS[i].cs)))),
  );
  const rows = Object.entries(STAT_LABELS).filter(([k]) => Number.isFinite(t.stats?.[k])).map(([k, label]) => [label, t.stats[k]]);
  $('trophy-stats').replaceChildren(...rows.flatMap(([label, v]) => [mk('dt', '', label), mk('dd', '', String(v))]),
    mk('dt', 'tseed', `${ENDING_TEXT.seed}: ${t.key.slice(0, t.key.lastIndexOf(':'))}`)); // the key is "seed:createdAt"
  $('trophy-close').textContent = ENDING_TEXT.close;
  $('trophy-pop').showModal();
  $('trophy-pop').scrollTop = 0; // focusing the close button would open it at the bottom
}
$('trophy-close').addEventListener('click', () => $('trophy-pop').close());
$('trophy-pop').addEventListener('click', (e) => { if (e.target === $('trophy-pop')) $('trophy-pop').close(); }); // a tap outside

function renderShelf() {
  $('shelf-title').textContent = ENDING_TEXT.shelfTitle;
  const list = loadShelf(), ul = $('shelf');
  ul.textContent = '';
  if (!list.length) { ul.append(mk('li', 'shelf-empty', ENDING_TEXT.shelfEmpty)); return; }
  for (const t of list) {
    const li = mk('li'), b = mk('button');
    b.type = 'button';
    b.setAttribute('aria-label', `${ENDING_TEXT.trophy}: ${t.title}, ${t.to}`);
    b.append(trophyCanvas(t), mk('span', '', t.to));
    b.addEventListener('click', () => openTrophy(t));
    li.append(b);
    ul.append(li);
  }
}

function renderCoach() {
  $('coach').hidden = !visitTip;
  if (!visitTip) return;
  const w = state.world;
  $('coach-title').textContent = visitTip.title;
  $('coach-text').textContent = tipText(visitTip, townName(w.start), townName(w.dest));
  $('coach-ok').textContent = TIP_OK;
}
// The card counts as read once it is dismissed or the visit is closed.
function finishTip() {
  if (!visitTip || !game) return;
  markTip(game.s, visitTip.id);
  visitTip = null;
  persistGame();
}
$('coach-ok').addEventListener('click', () => { finishTip(); renderCoach(); $('map-btn').focus({ preventScroll: true }); });

function openVisit() {
  if (!game || visiting) return;
  closeSheets();
  dismissHint();
  visiting = true;
  stage.classList.add('visiting');
  document.body.classList.add('visiting');
  $('visit').hidden = false;
  $('map-btn').hidden = false;
  moveDecisionPanels(true);
  $('visit').scrollTop = 0;
  visitTip = nextTip(game.s);
  renderCoach();
  renderVisit();
  $('map-btn').focus({ preventScroll: true });
}

// Back to the map. Everything up to now counts as seen, unless a new world replaces the game (markSeen false).
function closeVisit(markSeen = true) {
  if (!visiting) return;
  visiting = false;
  if (markSeen) finishTip();
  visitTip = null;
  if (markSeen && game) { game.s.seen = game.s.step; persistGame(); }
  stage.classList.remove('visiting');
  document.body.classList.remove('visiting');
  $('visit').hidden = true;
  $('map-btn').hidden = true;
  moveDecisionPanels(false);
  sceneFx.set('clear');
  if (game) { state.follow = true; refreshGame({ follow: true }); }
  invalidate();
}
$('visit-btn').addEventListener('click', openVisit);
$('map-btn').addEventListener('click', () => closeVisit());

// The journal sheet: every record, grouped by day, newest first.
function renderJournal() {
  const body = $('journal-body');
  body.textContent = '';
  const groups = game ? byDay(journalLines(game.g, game.s, townName, 0)) : [];
  if (!groups.length) body.append(mk('p', 'placeholder', VISIT_TEXT.journalEmpty));
  for (const gr of groups) {
    body.append(mk('h3', 'jday', `${VISIT_TEXT.day} ${gr.day}`));
    const ul = mk('ul', 'vlines');
    for (const l of gr.lines) ul.append(lineItem(l));
    body.append(ul);
  }
  if (!game) return;
  body.append(mk('h3', 'jday', STORY_TITLE), ...storyLines().map((t) => mk('p', 'jstory', t)));
}
function openJournal() { renderJournal(); showSheet('journal', true); }
$('digest-more').addEventListener('click', openJournal);

// Coming back to the page: open the visit screen after a long absence, or when a decision turned up while away.
function tickAndVisit() {
  if (!game) return;
  const was = !!(game.s.wait || game.s.event || game.s.town), before = game.s.step;
  doTick();
  if (!game || visiting) return;
  const s = game.s, pending = !!(s.wait || s.event || s.town);
  if (s.step - s.seen >= VISIT.AWAY_STEPS || (pending && !was && s.step > before)) openVisit();
}

function start(saved) {
  new ResizeObserver(resize).observe(stage);
  resize();

  const loaded = loadState();
  let s0 = null, seed;
  if (loaded.ok) {
    s0 = loaded.state; seed = s0.seed;
    if (loaded.restored) pendingNotice = 'Uložená hra byla poškozená nebo chyběla. Obnovuji poslední dobrou kopii.';
  }
  else {
    seed = (saved && saved.seed) || readSavedSeed() || 'long-road';
    if (loaded.error === 'newer') { canSave = false; pendingNotice = 'Uložená hra je z novější verze. Nic nepřepisuji, postup se teď neukládá.'; }
    else if (loaded.error !== 'none') pendingNotice = 'Uloženou hru se nepodařilo načíst. Začíná nová cesta. Máš-li záložní kód, vlož ho v nabídce Svět.';
  }

  const redraw = invalidate;
  if (document.fonts && document.fonts.load) document.fonts.load(`400 19px ${FONT}`, CZECH_GLYPHS).then(redraw, redraw);
  noticeTimer = setTimeout(dismissHint, 7000);
  generate(seed, s0);

  setInterval(() => {
    const was = !!(game && game.s.arrived);
    doTick();
    if (!was && game && game.s.arrived) openVisit(); // arriving while the page is open shows the ending
  }, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tickAndVisit(); });
  window.addEventListener('focus', () => tickAndVisit());
}

if (hot && hot.ready) hot.ready((d) => start(d || {}));
else start({});
