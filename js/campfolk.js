// The people round the campfire: painted sprites (assets/scene/campfolk.png, made by tools/convert-camp-assets.py),
// lit from the fire in code. Visual only. A figure faces right (towards the fire) and is mirrored for the other side.

export const FOLK_W = 34, FOLK_H = 46;
const ROLE_COL = ['scout', 'cook', 'wright', 'healer', 'trader', 'guard']; // columns of the sheet; men above women
const CHEST = 24; // rows above this one rise a pixel with each breath
const SCARF = ['#b0503a', '#c9a86a', '#3f78b8', '#6f8a4a'];

let sheet = null; // [role column + 6 * woman] = grid of colours
if (typeof Image === 'function') {
  const im = new Image();
  im.onload = () => {
    const cv = document.createElement('canvas');
    cv.width = im.width; cv.height = im.height;
    const c = cv.getContext('2d');
    c.drawImage(im, 0, 0);
    sheet = Array.from({ length: 12 }, (_, n) => {
      const d = c.getImageData((n % 6) * FOLK_W, Math.floor(n / 6) * FOLK_H, FOLK_W, FOLK_H).data;
      return Array.from({ length: FOLK_H }, (_, y) => Array.from({ length: FOLK_W }, (_, x) => {
        const i = (y * FOLK_W + x) * 4;
        return d[i + 3] ? `rgb(${d[i]},${d[i + 1]},${d[i + 2]})` : null;
      }));
    });
  };
  im.src = new URL('../assets/scene/campfolk.png', import.meta.url).href;
}

// One figure as a grid of colours, or null while the picture loads. `bob` 0|1 lifts the upper body (breathing).
export function figure(m, { cold = false, bob = 0 } = {}) {
  if (!sheet) return null;
  const col = Math.max(0, ROLE_COL.indexOf(m.role));
  const g = sheet[col + (m.g === 'f' ? 6 : 0)].map((row) => row.slice());
  if (cold) { // a scarf round the neck, its end down the back
    const wool = SCARF[(m.id || 0) % SCARF.length];
    for (let x = 13; x <= 19; x++) for (let y = 15; y <= 16; y++) if (g[y][x]) g[y][x] = wool;
    for (let y = 17; y <= 21; y++) for (let x = 12; x <= 13; x++) if (g[y][x]) g[y][x] = wool;
  }
  if (bob) for (let y = 0; y < CHEST; y++) g[y] = g[y + 1];
  return g;
}

// Paints a figure with its bottom-left at (x, y): a warm rim towards the fire, shade on the back.
export function paintFigure(c, g, x, y, flip, night) {
  const at = (i, j) => (j >= 0 && j < FOLK_H && i >= 0 && i < FOLK_W ? g[j][i] : null);
  const put = (i, j, col) => { c.fillStyle = col; c.fillRect(x + (flip ? FOLK_W - 1 - i : i), y - FOLK_H + j, 1, 1); };
  for (let j = 0; j < FOLK_H; j++) for (let i = 0; i < FOLK_W; i++) {
    const col = at(i, j);
    if (!col) continue;
    put(i, j, col);
    if (!at(i + 1, j) || !at(i + 2, j)) put(i, j, `rgba(255,170,70,${night ? 0.4 : 0.15})`);
    else if (!at(i - 1, j) || !at(i - 2, j)) put(i, j, 'rgba(20,10,50,0.2)');
    else if (night) put(i, j, 'rgba(20,14,60,0.18)');
  }
}
