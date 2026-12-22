// Pixel glyphs for the zoom buttons (the other buttons use the PNG sprites in icons/ui). Each icon is drawn as text rows ('#' = pixel) on an 11x11 grid,
// smaller drawings are centred. They are rendered as inline SVG filled with currentColor, so a
// button's text colour (and its pressed state) recolours them. Use <span class="ico" data-icon="crew">
// and give the button an aria-label: the icon itself is hidden from screen readers.

export const SIZE = 11;

export const ICONS = {
  plus: [
    '....###....',
    '....###....',
    '....###....',
    '....###....',
    '###########',
    '###########',
    '###########',
    '....###....',
    '....###....',
    '....###....',
    '....###....',
  ],
  save: [
    '.....#.....',
    '.....#.....',
    '.....#.....',
    '..#######..',
    '...#####...',
    '....###....',
    '.....#.....',
    '#.........#',
    '###########',
  ],
  load: [
    '.....#.....',
    '....###....',
    '...#####...',
    '..#######..',
    '.....#.....',
    '.....#.....',
    '.....#.....',
    '#.........#',
    '###########',
  ],
  minus: [
    '###########',
    '###########',
    '###########',
  ],
  // Weather glyphs (item 10), shown in the status strip.
  sun: [
    '.....#.....',
    '.#...#...#.',
    '..#.###.#..',
    '...#####...',
    '...#####...',
    '##.#####.##',
    '...#####...',
    '...#####...',
    '..#.###.#..',
    '.#...#...#.',
    '.....#.....',
  ],
  cloud: [
    '....###....',
    '..#######..',
    '.#########.',
    '###########',
    '###########',
    '.#########.',
  ],
  rain: [
    '..#######..',
    '.#########.',
    '###########',
    '.#########.',
    '...........',
    '.#...#...#.',
    '...#...#...',
    '.#...#...#.',
  ],
  storm: [
    '..#######..',
    '.#########.',
    '###########',
    '.#########.',
    '.....##....',
    '....##.....',
    '...####....',
    '.....##....',
    '....#......',
  ],
  fog: [
    '..#######..',
    '...........',
    '###########',
    '...........',
    '.#########.',
    '...........',
    '#####.#####',
  ],
  wind: [
    '...#####...',
    '..#.....#..',
    '........#..',
    '###########',
    '...........',
    '.#########.',
    '.........#.',
    '..#.....#..',
    '...#####...',
  ],
  dust: [
    '#.#..#..#.#',
    '.#..#..#.#.',
    '###########',
    '..#..#..#..',
    '.#.#..#..#.',
    '###########',
    '#..#..#.#..',
  ],
  snow: [
    '.....#.....',
    '.#...#...#.',
    '..#..#..#..',
    '...#.#.#...',
    '....###....',
    '###########',
    '....###....',
    '...#.#.#...',
    '..#..#..#..',
    '.#...#...#.',
    '.....#.....',
  ],
};

// SVG path data for one icon: horizontal runs of pixels merged into rectangles.
export function iconPath(rows) {
  const w = Math.max(...rows.map((r) => r.length));
  const ox = Math.floor((SIZE - w) / 2), oy = Math.floor((SIZE - rows.length) / 2);
  let d = '';
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== '#') continue;
      let n = 1;
      while (row[x + n] === '#') n++;
      d += `M${x + ox} ${y + oy}h${n}v1h-${n}z`;
      x += n - 1;
    }
  });
  return d;
}

export function iconSvg(name) {
  const rows = ICONS[name];
  if (!rows) return '';
  return `<svg viewBox="0 0 ${SIZE} ${SIZE}" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><path fill="currentColor" d="${iconPath(rows)}"/></svg>`;
}

export function mountIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((el) => { el.innerHTML = iconSvg(el.dataset.icon); });
}
