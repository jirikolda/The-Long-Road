import test from 'node:test';
import assert from 'node:assert/strict';
import { SIZE, SHAPES, METALS, trophySpec, paintTrophy } from '../js/trophy.js';
import { TITLES } from '../js/data/ending-data.js';

test('the same journey always gets the same trophy; journeys differ', () => {
  assert.deepEqual(trophySpec('a:1', 'all'), trophySpec('a:1', 'all'));
  const seen = new Set(Array.from({ length: 200 }, (_, i) => trophySpec(`s:${i}`, 'all').shape));
  assert.equal(seen.size, SHAPES.length);
  for (const t of TITLES) assert.ok(METALS[t.id], t.id);
});

test('every variant paints inside the canvas', () => {
  const c = {
    clearRect() {},
    fillRect(x, y, w, h) { assert.ok(x >= 0 && y >= 0 && x + w <= SIZE && y + h <= SIZE && w > 0 && h > 0, `${x},${y},${w},${h}`); },
  };
  for (const shape of SHAPES) for (let n = 0; n < 27; n++) {
    paintTrophy(c, { ...trophySpec('x', 'all'), shape, width: n % 3, tall: (n / 3 | 0) % 3, band: n / 9 | 0 });
  }
});
