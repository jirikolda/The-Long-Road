import test from 'node:test';
import assert from 'node:assert/strict';
import { ICONS, SIZE, iconPath, iconSvg } from '../js/icons.js';

test('every icon fits the grid and uses only # and .', () => {
  for (const [name, rows] of Object.entries(ICONS)) {
    assert.ok(rows.length <= SIZE, `${name}: too many rows`);
    const w = rows[0].length;
    for (const r of rows) {
      assert.equal(r.length, w, `${name}: rows differ in width`);
      assert.ok(w <= SIZE, `${name}: too wide`);
      assert.match(r, /^[#.]+$/, `${name}: bad characters`);
    }
    assert.ok(iconPath(rows).length > 0, `${name}: empty`);
  }
});

test('iconSvg renders known icons and ignores unknown ones', () => {
  assert.match(iconSvg('crew'), /^<svg /);
  assert.equal(iconSvg('nope'), '');
});
