// Endings (item 19). Pure: no DOM, no clock, no random. Everything is read from the finished game state.

import { active } from './crew.js';
import { ITEMS } from './data/items-data.js';
import { ROLES } from './data/crew-data.js';
import { TITLES, ENDING_TEXT, ITEM_EPILOGUE, FLAG_EPILOGUE, HEIR_TEXT, HEIR_COIN } from './data/ending-data.js';

const fill = (tpl, o) => tpl.replace(/\{(\w+)\}/g, (_, k) => o[k]);

export function arrivalDay(s) {
  const end = s.journal.find((j) => j.t === 'end');
  return Math.floor((end ? end.s : s.step) / 144) + 1;
}

// { id, title, day, from, to, here: [names], missing: [names], roles: { name: role }, items: [ids], lines: [text], stats } or null before arrival.
export function endingOf(s, townName) {
  if (!s.arrived) return null;
  const stayed = active(s.crew), left = s.crew.filter((m) => m.gone !== undefined);
  const here = stayed.map((m) => m.name), missing = left.map((m) => m.name);
  const roles = Object.fromEntries([...stayed, ...left].map((m) => [m.name, m.role]));
  const t = TITLES.find((x) => missing.length >= x.minLost && (x.maxLost === undefined || missing.length <= x.maxLost) && (x.minMorale === undefined || s.res.morale >= x.minMorale));
  const day = arrivalDay(s), from = townName(s.start), to = townName(s.dest), items = s.items.filter((i) => ITEMS[i]);
  const lines = [t.text, fill(ENDING_TEXT.here, { names: here.join(', ') })];
  if (missing.length) lines.push(fill(ENDING_TEXT.missing, { names: missing.join(', ') }));
  for (const i of items) if (ITEM_EPILOGUE[i]) lines.push(ITEM_EPILOGUE[i]);
  if (!items.length) lines.push(ENDING_TEXT.empty);
  for (const [f, text] of Object.entries(FLAG_EPILOGUE)) if (s.flags[f]) lines.push(text);
  lines.push(fill(ENDING_TEXT.days, { from, to, days: day }));
  const marks = Object.keys(s.marks).length;
  if (marks) lines.push(fill(ENDING_TEXT.marks, { n: marks }));
  const stats = {
    marks,
    towns: Object.keys(s.towns).length,
    own: s.decisions.filter((d) => d.by === 'p').length,
    crew: s.decisions.filter((d) => d.by === 'c').length,
    morale: Math.round(s.res.morale),
    coin: Math.round(s.res.coin),
  };
  return { id: t.id, title: t.cs, day, from, to, here, missing, roles, items, lines, stats };
}

// What can be taken into the next journey: one of the people who arrived, one keepsake, or a purse.
export function heirOptions(s) {
  if (!s.arrived) return [];
  const out = active(s.crew).map((m) => {
    const { id, hurt, gone, rel, ...member } = m;
    const role = (ROLES[m.role] || { cs: ['', ''] }).cs[m.g === 'f' ? 1 : 0];
    return { heir: { type: 'crew', member: structuredClone(member) }, label: fill(HEIR_TEXT.crew, { name: m.name }), sub: fill(HEIR_TEXT.crewSub, { role }) };
  });
  for (const i of s.items) if (ITEMS[i]) out.push({ heir: { type: 'item', id: i }, label: fill(HEIR_TEXT.item, { item: ITEMS[i].cs }), sub: ITEMS[i].desc });
  const coin = Math.max(HEIR_COIN.MIN, Math.min(HEIR_COIN.MAX, Math.round(s.res.coin / 2)));
  out.push({ heir: { type: 'coin', n: coin }, label: HEIR_TEXT.coin, sub: fill(HEIR_TEXT.coinSub, { n: coin }) });
  return out;
}
