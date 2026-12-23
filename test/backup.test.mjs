import test from 'node:test';
import assert from 'node:assert/strict';
import { makeCode, readCode, mergeShelf, needsBackup, noteBackup } from '../js/backup.js';
import { packTrail, unpackTrail } from '../js/pack.js';
import { blankState, loadState, saveState, SAVE_KEY, BAD_KEY } from '../js/state.js';
import { loadShelf } from '../js/legacy.js';

const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const state = () => blankState('žluťoučký', 1000);

test('a backup code round-trips, compressed or plain, even when wrapped', async () => {
  for (const gzip of [true, false]) {
    const code = await makeCode(state(), [], gzip);
    const r = await readCode(code.replace(/(.{40})/g, '$1\n'));
    assert.equal(r.ok, true);
    assert.deepEqual(r.state, state());
  }
});

test('a code survives invisible characters, surrounding text and a double paste', async () => {
  const code = await makeCode(state(), []);
  for (const text of ['Záloha: "' + code + '"', code.slice(0, 30) + '\u200b\u00ad' + code.slice(30), code + '\n' + code]) {
    assert.equal((await readCode(text)).ok, true, text.slice(0, 20));
  }
  assert.equal((await readCode('')).error, 'nocode');
});

test('the trail packs without loss, and old codes with a plain trail still load', async () => {
  const trail = [2315, 2507, 2508, 2316, 2315, 2320, 2000];
  assert.deepEqual(unpackTrail(packTrail(trail)), trail);
  assert.deepEqual(unpackTrail(packTrail([])), []);
  const s = { ...state(), trail };
  assert.deepEqual((await readCode(await makeCode(s))).state.trail, trail);
  const { hashString } = await import('../js/rng.js');
  const json = JSON.stringify({ save: s, shelf: [] });
  const old = `CT0:${hashString(json).toString(36)}:${Buffer.from(json).toString('base64')}`;
  assert.deepEqual((await readCode(old)).state.trail, trail);
});

test('damaged codes are refused', async () => {
  for (const gzip of [true, false]) {
    const code = await makeCode(state(), [], gzip);
    assert.equal((await readCode(code.slice(0, -12))).ok, false);
  }
  assert.equal((await readCode('nonsense')).error, 'nocode');
});

test('a corrupt or missing save falls back to the last good copy', () => {
  const st = mem();
  saveState(state(), st);
  assert.equal(loadState(st).ok, true);
  st.setItem(SAVE_KEY, '{broken');
  assert.equal(loadState(st).restored, 'corrupt');
  assert.equal(st.getItem(BAD_KEY), '{broken');
  st.removeItem(SAVE_KEY);
  assert.equal(loadState(st).restored, 'none');
});

test('the reminder follows big milestones and arrival', () => {
  const st = mem(), s = state();
  assert.equal(needsBackup(s, st), false);
  s.step = 100; s.marks = { quarter: 90 };
  assert.equal(needsBackup(s, st), true);
  noteBackup(s, st);
  assert.equal(needsBackup(s, st), false);
  s.arrived = true;
  assert.equal(needsBackup(s, st), true);
});

test('merging the shelf keeps what is already there', () => {
  const st = mem(), t = { key: 'a', title: 'x', from: 'A', to: 'B', day: 3, here: [], missing: [], items: [] };
  mergeShelf([t], st);
  mergeShelf([t, { ...t, key: 'b' }], st);
  assert.deepEqual(loadShelf(st).map((x) => x.key), ['a', 'b']);
});
