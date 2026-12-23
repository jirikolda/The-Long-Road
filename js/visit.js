// Visit screen logic (item 14). Pure functions, no DOM, no clock: everything derives from the game state and the step count.

import { STEPS_PER_DAY } from './state.js';
import { legTile } from './roadgraph.js';
import { findEvent, describeEvent, describeOutcome } from './events.js';
import { townInfo } from './town.js';
import { active } from './crew.js';
import { MILESTONE_BY_ID } from './land.js';
import { deckOf, shownEvent, weatherNow } from './sim.js';
import { SUPPLY_NOTE } from './data/supplies-data.js';
import { BIOME_LABEL } from './worldgen.js';
import { VISIT, PHASES, VISIT_TEXT, TACT_TEXT, LINE_TEXT, KIND, ICON_OF } from './data/visit-data.js';

export const STEPS_PER_HOUR = 6;

// In-game hour (0-24, fractional) at a step. The journey starts at VISIT.START_HOUR.
export const hourAt = (step) => (VISIT.START_HOUR + step / STEPS_PER_HOUR) % 24;
export { STEPS_PER_DAY };
export const dayAt = (step) => Math.floor(step / STEPS_PER_DAY) + 1;

// The phase of the day an hour falls in (the last phase whose `from` is not after the hour; before the first, the night wraps around).
export function phaseAt(hour) {
  const sorted = PHASES.slice().sort((a, b) => a.from - b.from);
  let cur = sorted[sorted.length - 1];
  for (const p of sorted) if (hour >= p.from) cur = p;
  return cur;
}

// Whether the visit screen should open by itself: a decision waits, or the player has been away long enough.
export function shouldOpen(s) {
  if (s.arrived) return s.step > s.seen;
  if (s.wait || s.event || s.town) return true;
  return s.step - s.seen >= VISIT.AWAY_STEPS;
}

// What the scene draws: biome, time of day, weather, and what the caravan is doing.
export function sceneSpec(g, s) {
  const tile = s.pos.k === 'node' ? g.nodes[s.pos.node].tile : legTile(g.edges[s.pos.edge], s.pos.dir, s.pos.t);
  const biome = g.biome[tile] >= 1 ? g.biome[tile] : 3;
  const hour = hourAt(s.step), phase = phaseAt(hour);
  const wx = weatherNow(g, s);
  const mode = s.arrived ? 'end' : s.town ? 'town' : s.wait ? 'fork' : s.event ? 'event' : 'road';
  const town = s.pos.k === 'node' && g.nodes[s.pos.node].kind === 'town' ? s.pos.node : -1;
  const size = (mode === 'town' || mode === 'end') && town >= 0 ? townInfo(g, town, s.crew).size.id : 'town';
  const spec = { biome, hour, phase: phase.id, night: !!phase.night, weather: wx.id, mode, size, seed: g.seedInt, step: s.step };
  // The arrival picture shows who made it and what they carried.
  if (mode === 'end') Object.assign(spec, { party: active(s.crew).map((m) => m.role), items: s.items.slice(), complete: s.crew.every((m) => m.gone === undefined) });
  return spec;
}

// A short line under the scene: where the caravan is.
export function sceneCaption(spec, townName) {
  const phase = PHASES.find((p) => p.id === spec.phase).cs;
  const place = spec.mode === 'town' || spec.mode === 'end' ? (townName || VISIT_TEXT.inTown) : BIOME_LABEL[spec.biome];
  return `${place} · ${phase}`;
}

// Text for a screen reader (the canvas is a picture).
export function sceneLabel(spec, weatherName, townName) {
  const what = { road: 'Karavana jede po cestě.', town: `Karavana stojí ve městě ${townName || ''}.`.replace(' .', '.'), fork: 'Karavana čeká na křižovatce.', event: 'Karavana se zastavila.', end: 'Karavana je v cíli.' }[spec.mode];
  return `${sceneCaption(spec, townName)}, ${String(weatherName || '').toLowerCase()}. ${what}`;
}

// ---- Journal lines ------------------------------------------------------------------------------

const fill = (tpl, o) => tpl.replace(/\{(\w+)\}/g, (_, k) => o[k]);

// An event is about the crew when it needs a trait, skill or pair; everything else comes from the land (biome, weather, road).
export const eventIcon = (ev) => (ev.when && (ev.when.trait || ev.when.skill || ev.when.pair) ? 'crew' : 'biome');

// One record (journal entry or road decision) as { s, day, kind, text } or null when there is nothing to say.
function lineOf(rec, ctx) {
  const { g, s, townName } = ctx;
  const mk = (kind, text, icon = ICON_OF[kind]) => (text ? { s: rec.s, day: dayAt(rec.s), kind, icon, text } : null);
  switch (rec.t) {
    case 'ev': {
      if (s.event && s.event.id === rec.n && s.event.since === rec.s) return null; // still pending: the decision card shows it
      const ev = shownEvent(g, rec.n);
      return ev ? mk('event', describeEvent(ev, s.crew, { who: rec.w, who2: rec.w2 }).text, eventIcon(ev)) : null;
    }
    case 'evr': {
      const ev = findEvent(deckOf(g), rec.n);
      if (!ev || !ev.choices || !ev.choices[rec.c]) return null;
      const out = describeOutcome(ev, rec.c, s.crew, { who: rec.w, who2: rec.w2 });
      return mk('event', (rec.by === 'c' ? LINE_TEXT.crewDecided : '') + out, eventIcon(ev));
    }
    case 'left': case 'hurt': case 'well': {
      const m = s.crew.find((x) => x.id === rec.n);
      return m ? mk(rec.t, fill(LINE_TEXT[rec.t], { name: m.name })) : null;
    }
    case 'mark': {
      const m = MILESTONE_BY_ID.get(rec.n);
      return m ? mk('mark', m.cs, m.icon) : null;
    }
    case 'town': return mk('town', fill(LINE_TEXT.town, { town: townName(rec.n) }));
    case 'end': return mk('end', fill(LINE_TEXT.end, { town: townName(rec.n) }));
    case 'fork': return s.wait && s.wait.since === rec.s ? null : mk('road', LINE_TEXT.fork);
    case 'turn': return mk('road', LINE_TEXT.turn);
    case 'tgo': return rec.by === 'c' ? mk('act', LINE_TEXT.leftByCrew) : null;
    case 'tact': {
      const t = TACT_TEXT[rec.i ? `${rec.a}:${rec.i}` : rec.a];
      return t ? mk('act', t[rec.by === 'c' ? 1 : 0]) : null;
    }
    case 'low': case 'out': {
      const note = SUPPLY_NOTE[rec.t] && SUPPLY_NOTE[rec.t][rec.n];
      return note ? mk(rec.t, note) : null;
    }
    default: return null;
  }
}

// All journal lines from step `from` on, newest first. Road choices come from the decision list (the crew's only; the player saw their own).
export function journalLines(g, s, townName, from = 0) {
  const ctx = { g, s, townName };
  const out = [];
  for (const rec of s.journal) if (rec.s >= from) { const l = lineOf(rec, ctx); if (l) out.push(l); }
  for (const d of s.decisions) {
    if (d.s >= from && d.by === 'c' && d.e !== undefined && d.tw === undefined && d.ev === undefined) out.push({ s: d.s, day: dayAt(d.s), kind: 'road', icon: ICON_OF.road, text: LINE_TEXT.roadByCrew });
  }
  // Stable newest-first order: later steps first; at the same step keep the order they were made in (outcome after event reads better reversed).
  return out.map((l, i) => ({ l, i })).sort((a, b) => b.l.s - a.l.s || b.i - a.i).map((x) => x.l);
}

// The visit digest: the day's surprise (the most notable line since `from`, latest among equals) and up to DIGEST_MAX - 1 more, newest first.
export function digest(lines, max = VISIT.DIGEST_MAX) {
  if (!lines.length) return { lead: null, rest: [], more: 0 };
  let lead = lines[0];
  for (const l of lines) if (KIND[l.kind].rank > KIND[lead.kind].rank) lead = l;
  const rest = lines.filter((l) => l !== lead);
  return { lead, rest: rest.slice(0, max - 1), more: Math.max(0, rest.length - (max - 1)) };
}

// Groups journal lines (newest first) under day headings: [{ day, lines }], newest day first, at most `days` groups.
export function byDay(lines, days = VISIT.JOURNAL_DAYS) {
  const groups = [];
  for (const l of lines) {
    const last = groups[groups.length - 1];
    if (last && last.day === l.day) last.lines.push(l);
    else if (groups.length < days) groups.push({ day: l.day, lines: [l] });
  }
  return groups;
}
