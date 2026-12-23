// The compact stored form of a save (localStorage and backup codes). In memory the state stays plain objects;
// only the three lists that grow with the journey are packed:
//   trail      "2315:rrd(5)l": the first tile, then one letter per step (r, l, d, u) or the difference in parentheses
//   journal    [step - previous step, t, n, ...values of EXTRA[t]]
//   decisions  [step - previous step, 'r', node, edge, dir, w?] | [.., 'e', event, choice, w?] | [.., 't', town, a, i, w?]
//              `w` is present exactly when the crew decided.
// Unpacking leaves unpacked input alone, so saves from before version 11 load too.

const STEP = { r: 1, l: -1, d: 192, u: -192 }; // the map is 192 tiles wide
const LETTER = new Map(Object.entries(STEP).map(([k, v]) => [v, k]));
export const packTrail = (t) => (t.length ? t[0] + ':' + t.slice(1).map((x, i) => LETTER.get(x - t[i]) || `(${x - t[i]})`).join('') : '');
export function unpackTrail(text) {
  if (!text) return [];
  const [first, path] = text.split(':'), out = [Number(first)];
  for (const m of path.match(/[rldu]|\(-?\d+\)/g) || []) out.push(out[out.length - 1] + (STEP[m] ?? Number(m.slice(1, -1))));
  return out;
}

// The fields a journal record carries besides { s, t, n }, per type, in packed order.
const EXTRA = { ev: ['w', 'w2', 'open'], evr: ['c', 'by', 'w', 'w2'], fork: ['o'], tgo: ['by'], tact: ['a', 'by', 'i'] };

// Missing trailing values are dropped; a missing one in the middle would come back as absent (JSON writes null).
const trim = (row) => { while (row.length && row[row.length - 1] === undefined) row.pop(); return row; };

function packJournal(list) {
  let last = 0;
  return list.map((j) => {
    const row = [j.s - last, j.t, j.n, ...(EXTRA[j.t] || []).map((k) => j[k])];
    last = j.s;
    return trim(row);
  });
}

function unpackJournal(list) {
  let last = 0;
  return list.map((row) => {
    if (!Array.isArray(row)) return row;
    const [d, t, n, ...values] = row, rec = { s: (last += d), t, n };
    (EXTRA[t] || []).forEach((k, i) => { if (values[i] !== undefined && values[i] !== null) rec[k] = values[i]; });
    return rec;
  });
}

function packDecisions(list) {
  let last = 0;
  return list.map((c) => {
    const d = c.s - last;
    last = c.s;
    if (c.tw !== undefined) return trim([d, 't', c.tw, c.a, c.i, ...(c.by === 'c' ? [c.w] : [])]);
    const row = c.ev !== undefined ? [d, 'e', c.ev, c.i] : [d, 'r', c.n, c.e, c.d];
    return c.by === 'c' ? [...row, c.w] : row;
  });
}

function unpackDecisions(list) {
  let last = 0;
  return list.map((row) => {
    if (!Array.isArray(row)) return row;
    const [d, kind, ...v] = row, s = (last += d);
    const crew = (w) => (w === undefined ? { by: 'p' } : { by: 'c', w });
    if (kind === 'r') return { s, n: v[0], e: v[1], d: v[2], ...crew(v[3]) };
    if (kind === 'e') return { s, ev: v[0], i: v[1], ...crew(v[2]) };
    const [tw, a, i, w] = v;
    return { s, tw, a, ...(i !== undefined && i !== null ? { i } : {}), ...crew(w) };
  });
}

export const pack = (s) => ({ ...s, trail: packTrail(s.trail), journal: packJournal(s.journal), decisions: packDecisions(s.decisions) });

export function unpack(raw) {
  const out = { ...raw };
  if (typeof out.trail === 'string') out.trail = unpackTrail(out.trail);
  if (Array.isArray(out.journal)) out.journal = unpackJournal(out.journal);
  if (Array.isArray(out.decisions)) out.decisions = unpackDecisions(out.decisions);
  return out;
}
