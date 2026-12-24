// The people round the campfire: small pixel figures built from shapes, then outlined and lit from the fire. Visual only.
// A figure faces right (towards the fire) and is mirrored for the other side. Looks follow role, gender and id.

export const FOLK_W = 34, FOLK_H = 42;

const LOOKS = {
  scout: { coat: '#4f8a4a', trim: '#c9a86a', legs: '#6a5238', hat: 'feather' },
  cook: { coat: '#d9d0ba', trim: '#b0503a', legs: '#5a5f78', hat: 'cap' },
  wright: { coat: '#96603c', trim: '#4a3020', legs: '#4c4a52', hat: null },
  healer: { coat: '#8a5fb0', trim: '#e0c46a', legs: '#4e3c62', hat: 'hood' },
  trader: { coat: '#3f78b8', trim: '#e8b84a', legs: '#5a4634', hat: 'brim' },
  guard: { coat: '#b0402f', trim: '#c8ced8', legs: '#3c3c4a', hat: 'helm' },
};
const HAIR = ['#4a3020', '#8a5a28', '#c89a4a', '#2a2026', '#a8482a', '#9a9490'];
const SKIN = ['#f0c29a', '#dca578', '#b97e55', '#e8b488'];
const INK = '#1c1420';

const shade = (hex, k) => '#' + [1, 3, 5].map((i) => {
  const v = parseInt(hex.slice(i, i + 2), 16);
  return Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k).toString(16).padStart(2, '0');
}).join('');

// A grid of colours with shape helpers.
function grid() {
  const g = Array.from({ length: FOLK_H }, () => Array(FOLK_W).fill(null));
  const dot = (x, y, col) => { if (x >= 0 && y >= 0 && x < FOLK_W && y < FOLK_H) g[y][x] = col; };
  const rect = (x, y, w, h, col) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, col); };
  const oval = (cx, cy, rx, ry, col) => {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++)
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) dot(x, y, col);
  };
  // A thick stroke, for limbs.
  const limb = (x0, y0, x1, y1, r, col) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) oval(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, r, r, col);
  };
  return { g, dot, rect, oval, limb };
}

// Builds one figure. `bob` 0|1 lifts the upper body (breathing), `blink` closes the eye.
export function figure(m, { cold = false, bob = 0, blink = false } = {}) {
  const L = LOOKS[m.role] || LOOKS.scout, id = m.id || 0, woman = m.g === 'f';
  const skin = SKIN[(id * 3 + 1) % SKIN.length], hair = HAIR[(id * 5 + (woman ? 2 : 0)) % HAIR.length];
  const P = grid(), b = -bob;
  // Log to sit on.
  P.rect(1, 35, 20, 6, '#6b4a2c'); P.rect(1, 35, 20, 2, '#86603a'); P.oval(3, 38, 2.4, 2.8, '#c9a070'); P.dot(3, 38, '#86603a');
  for (let x = 8; x < 20; x += 5) P.rect(x, 38, 3, 1, '#4a3020');
  // Far arm and far leg, darker.
  P.limb(15, 23 + b, 22, 27 + b, 1.6, shade(L.coat, -0.35));
  P.limb(12, 33, 22, 29, 2.6, shade(L.legs, -0.3));
  P.limb(23, 30, 24, 38, 2, shade(L.legs, -0.3));
  P.rect(22, 38, 7, 3, shade('#3a281c', -0.3));
  // Torso, leaning a little towards the fire.
  P.limb(10, 31, 13, 22 + b, 4.6, L.coat);
  P.oval(13, 22 + b, 5.2, 4.2, L.coat);
  P.limb(8, 30, 10, 23 + b, 1.2, shade(L.coat, -0.3)); // back fold
  P.rect(7, 31, 10, 2, shade(L.trim, -0.35)); P.rect(14, 31, 2, 2, '#e8c860'); // belt and buckle
  if (m.role === 'cook') { P.limb(16, 23 + b, 15, 30, 2, '#f4f0e2'); P.rect(12, 33, 7, 2, '#f4f0e2'); }
  if (m.role === 'wright') { P.limb(16, 24 + b, 14, 30, 2, '#5a3a22'); P.dot(16, 24 + b, '#c8ced8'); }
  if (m.role === 'healer') { P.limb(9, 20 + b, 16, 30, 0.6, '#5a3d24'); P.rect(6, 28, 6, 5, '#8a6a3c'); P.rect(6, 28, 6, 2, '#a8844c'); P.dot(8, 30, '#e8e0c0'); }
  if (m.role === 'trader') { P.limb(12, 20 + b, 17, 28, 0.6, L.trim); P.oval(9, 32, 2.5, 2.5, '#a8824a'); P.dot(9, 30, L.trim); }
  if (m.role === 'guard') { P.oval(11, 21 + b, 3.6, 2.8, '#9aa2b0'); P.dot(10, 20 + b, '#e0e4ec'); }
  if (m.role === 'scout') P.limb(10, 20 + b, 16, 29, 0.6, '#7a5532');
  // Near leg: thigh forward, shin down, boot.
  P.limb(11, 34, 21, 31, 2.8, L.legs);
  P.limb(22, 31, 21, 37, 2.3, L.legs);
  P.rect(19, 36, 5, 5, '#4a3222'); P.rect(19, 38, 8, 3, '#4a3222'); P.rect(19, 36, 5, 1, '#86603a');
  // Neck and head.
  P.rect(13, 17 + b, 4, 3, shade(skin, -0.2));
  const hx = 15, hy = 12 + b;
  if (woman && id % 2 === 0) { P.limb(11, 11 + b, 9, 22 + b, 2.6, hair); } // long hair down the back
  P.oval(hx, hy, 5.4, 5.8, skin);
  P.rect(20, hy + 1, 2, 2, skin); // nose
  // Hair over the crown and the back of the head.
  P.oval(hx - 1, hy - 3, 5.4, 3.4, hair);
  P.oval(hx - 4, hy, 2.4, 4.2, hair);
  if (woman && id % 2 === 1) { P.oval(9, hy - 2, 2.8, 2.8, hair); P.dot(10, hy - 1, L.trim); } // bun
  if (woman && id % 2 === 0) { for (let y = 17; y < 27; y += 3) P.oval(10, y + b, 1.3, 1.3, hair); P.dot(10, 27 + b, L.trim); } // braid
  P.dot(13, hy + 1, shade(skin, -0.18)); P.dot(14, hy + 1, shade(skin, 0.15)); // ear
  if (blink) P.rect(17, hy, 2, 1, shade(skin, -0.35));
  else { P.rect(18, hy - 1, 1, 2, INK); P.dot(17, hy - 1, '#fff4e8'); }
  P.rect(17, hy - 3, 3, 1, shade(hair, -0.25)); // brow
  P.dot(18, hy + 2, '#e08a70'); // cheek
  P.rect(18, hy + 4, 2, 1, shade(skin, -0.45)); // mouth
  if (!woman && id % 3 === 0) { P.oval(17, hy + 4.5, 3.6, 2.8, hair); P.rect(18, hy + 3, 3, 1, shade(hair, 0.2)); } // beard
  else if (!woman && id % 3 === 1) P.rect(17, hy + 3, 4, 1, hair); // moustache
  // Headwear.
  if (cold && L.hat !== 'helm' && L.hat !== 'hood') { P.oval(hx - 1, hy - 4, 5.8, 3, shade(L.coat, -0.2)); P.rect(10, hy - 3, 11, 2, L.trim); P.oval(13, hy - 8, 1.6, 1.6, L.trim); }
  else if (L.hat === 'feather') { P.oval(14, hy - 4, 5.6, 2.4, '#3d6a3a'); P.rect(9, hy - 3, 14, 1, '#325a30'); P.limb(11, hy - 6, 6, hy - 10, 0.6, '#d8503a'); }
  else if (L.hat === 'cap') { P.rect(11, hy - 7, 8, 4, '#f4f0e2'); P.oval(12, hy - 8, 2.6, 2.2, '#f4f0e2'); P.oval(17, hy - 8, 3, 2.4, '#f4f0e2'); P.rect(11, hy - 4, 8, 1, '#c8c0a8'); }
  else if (L.hat === 'hood') { P.oval(hx - 2, hy - 3, 6.6, 4.4, shade(L.coat, -0.15)); P.limb(10, hy - 2, 9, hy + 8, 2.4, shade(L.coat, -0.15)); P.limb(12, hy - 6, 19, hy - 4, 0.6, L.trim); }
  else if (L.hat === 'brim') { P.oval(14, hy - 5, 4.6, 3, '#7a5532'); P.rect(6, hy - 4, 18, 2, '#8a6238'); P.rect(10, hy - 5, 9, 1, L.trim); }
  else if (L.hat === 'helm') { P.oval(14, hy - 3, 6, 4.2, '#8c94a4'); P.rect(8, hy - 2, 13, 2, '#687080'); P.rect(12, hy - 6, 3, 1, '#e8ecf4'); P.rect(14, hy - 9, 1, 3, '#687080'); }
  if (cold) { P.limb(11, 18 + b, 18, 19 + b, 1.6, L.trim); P.limb(11, 19 + b, 8, 25 + b, 1.2, shade(L.trim, -0.2)); }
  // Near arm: shoulder, elbow, hand holding something warm.
  P.limb(12, 22 + b, 14, 28 + b, 2.2, shade(L.coat, 0.1));
  P.limb(14, 28 + b, 22, 26 + b, 1.8, shade(L.coat, 0.1));
  P.rect(22, 25 + b, 2, 3, shade(L.trim, -0.1)); // cuff
  P.oval(25, 26 + b, 1.5, 1.6, skin);
  const held = (id + 1) % 3;
  if (held === 0) { P.rect(25, 22 + b, 4, 5, '#b8703c'); P.rect(25, 22 + b, 4, 1, '#e8c8a0'); P.rect(29, 23 + b, 1, 2, '#b8703c'); } // mug
  else if (held === 1) { P.rect(24, 23 + b, 7, 2, '#c89a60'); P.rect(25, 25 + b, 5, 1, '#8a6238'); P.rect(25, 22 + b, 4, 1, '#e8b060'); } // bowl
  else { P.limb(25, 26 + b, 32, 23 + b, 0.5, '#8a6238'); P.rect(31, 21 + b, 3, 3, '#c8683c'); } // sausage on a stick
  return P.g;
}

// Paints a figure with its bottom-left at (x, y): dark outline, a warm rim towards the fire, shade on the back.
export function paintFigure(c, g, x, y, flip, night) {
  const at = (i, j) => (j >= 0 && j < FOLK_H && i >= 0 && i < FOLK_W ? g[j][i] : null);
  const put = (i, j, col) => { c.fillStyle = col; c.fillRect(x + (flip ? FOLK_W - 1 - i : i), y - FOLK_H + j, 1, 1); };
  for (let j = -1; j <= FOLK_H; j++) for (let i = -1; i <= FOLK_W; i++) {
    const col = at(i, j);
    if (!col) { if (at(i - 1, j) || at(i + 1, j) || at(i, j - 1) || at(i, j + 1)) put(i, j, 'rgba(24,14,24,0.85)'); continue; }
    put(i, j, col);
    if (!at(i + 1, j) || !at(i + 2, j)) put(i, j, `rgba(255,170,70,${night ? 0.5 : 0.25})`);
    else if (!at(i - 1, j) || !at(i - 2, j)) put(i, j, 'rgba(20,10,50,0.35)');
    else if (night) put(i, j, 'rgba(20,14,60,0.18)');
  }
}
