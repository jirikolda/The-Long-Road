// Save safety (item 22): the copyable backup code and the reminder to make one. No DOM, no clock reads.
// A code is "CT1:" + base64 of the gzipped JSON, or "CT0:<checksum>:" + base64 of the plain JSON where gzip is missing.

import { parse, serialize, getStorage } from './state.js';
import { hashString } from './rng.js';
import { MILESTONES } from './data/land-data.js';
import { journeyKey, loadShelf, LEGACY_KEY, SHELF_MAX } from './legacy.js';

export const BACKUP_KEY = 'dlouha-cesta.backup'; // { key: journey, step: last backup or "not now" }

const toB64 = (bytes) => {
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
};
const fromB64 = (text) => Uint8Array.from(atob(text), (ch) => ch.charCodeAt(0));
const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

export async function makeCode(state, shelf = [], gzip = typeof CompressionStream === 'function', awards = []) {
  const json = JSON.stringify({ save: JSON.parse(serialize(state)), shelf, awards });
  const bytes = new TextEncoder().encode(json);
  if (gzip) return 'CT1:' + toB64(await pipe(bytes, new CompressionStream('gzip')));
  return `CT0:${hashString(json).toString(36)}:${toB64(bytes)}`;
}

// Returns { ok: true, state, shelf } or { ok: false, error: 'corrupt' | 'newer' | 'world' | 'invalid' | 'unsupported' }.
// The code as it comes back from notes and messengers: whitespace, invisible characters, quotes or words around it, or pasted twice.
export function cleanCode(text) {
  const t = String(text || '').replace(/[^A-Za-z0-9+/=:]/g, ''), at = t.search(/CT[01]:/i);
  if (at < 0) return '';
  const rest = t.slice(at + 4), next = rest.search(/CT[01]:/i);
  return t.slice(at, at + 4).toUpperCase() + (next < 0 ? rest : rest.slice(0, next));
}

export async function readCode(code) {
  const text = cleanCode(code);
  if (!text) return { ok: false, error: 'nocode' };
  let data;
  try {
    let json;
    if (text.startsWith('CT1:')) {
      if (typeof DecompressionStream !== 'function') return { ok: false, error: 'unsupported' };
      json = new TextDecoder().decode(await pipe(fromB64(text.slice(4)), new DecompressionStream('gzip')));
    } else {
      const m = /^CT0:([0-9a-z]+):(.+)$/.exec(text);
      if (!m) return { ok: false, error: 'corrupt' };
      json = new TextDecoder().decode(fromB64(m[2]));
      if (hashString(json).toString(36) !== m[1]) return { ok: false, error: 'corrupt' };
    }
    data = JSON.parse(json);
  } catch { return { ok: false, error: 'corrupt' }; }
  if (!data || !data.save) return { ok: false, error: 'corrupt' };
  const r = parse(JSON.stringify(data.save)); // older codes hold some or all of the save unpacked
  return r.ok ? { ok: true, state: r.state, shelf: Array.isArray(data.shelf) ? data.shelf : [], awards: Array.isArray(data.awards) ? data.awards : [] } : r;
}

// Adds the trophies from a code to the ones already here; nothing is ever removed from this device first.
export function mergeShelf(shelf, storage = getStorage()) {
  const list = loadShelf(storage), have = new Set(list.map((t) => t.key));
  const add = shelf.filter((t) => t && typeof t.key === 'string' && !have.has(t.key));
  if (!add.length) return;
  try { storage.setItem(LEGACY_KEY, JSON.stringify([...list, ...add].slice(0, SHELF_MAX))); } catch { /* ignore */ }
}

const BIG = new Set(MILESTONES.filter((m) => m.progress !== undefined).map((m) => m.id));

// True when a quarter, half, three quarters or the end was reached since the last backup (or "not now").
export function needsBackup(s, storage = getStorage()) {
  let meta = null;
  try { meta = JSON.parse(storage.getItem(BACKUP_KEY)); } catch { /* ignore */ }
  const since = meta && meta.key === journeyKey(s) ? meta : { step: -1, end: false };
  if (s.arrived) return !since.end;
  return Object.entries(s.marks).some(([id, step]) => BIG.has(id) && step > since.step);
}

export function noteBackup(s, storage = getStorage()) {
  try { storage.setItem(BACKUP_KEY, JSON.stringify({ key: journeyKey(s), step: s.step, end: s.arrived })); } catch { /* ignore */ }
}
