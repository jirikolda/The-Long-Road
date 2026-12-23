// Crew generation and trait-based road choice. Pure: no DOM, no clock, no Math.random.
// A crew is made once per new game from the seed and stored in the save. Traits never change during a run,
// so crew picks stay a pure function of (crew, fork, hash(seed, step)) and replays always agree.

import { hashString, mulberry32 } from './rng.js';
import { NAMES, ROLES, TRAITS, SKILLS } from './data/crew-data.js';

export const CREW_SIZE = 5;
export const MIN_CREW = 3; // nobody leaves once the caravan is down to this many
// Who still travels. A member who cannot go on keeps their entry (`gone`), so the journal can still name them.
export const active = (crew) => crew.filter((m) => m.gone === undefined);
// Who can lend their skills: travelling and not injured (`hurt` is the step the injury is over; sim.js removes it).
export const fit = (crew) => crew.filter((m) => m.gone === undefined && !m.hurt);
export const bestSkill = (crew, k) => fit(crew).reduce((a, m) => Math.max(a, (m.skills && m.skills[k]) || 0), 0);
export const TRAIT_BY_ID = new Map(TRAITS.map((t) => [t.id, t]));
export const roleName = (m) => (ROLES[m.role] || { cs: ['', ''] }).cs[m.g === 'f' ? 1 : 0];
// The skills worth mentioning (3 and up), best first: "Vaření 5, Oprava 3".
export const topSkills = (m) => Object.entries(m.skills).filter((x) => x[1] >= 3).sort((a, b) => b[1] - a[1]).map((x) => `${SKILLS[x[0]]} ${x[1]}`).join(', ');
const HARD_BIOMES = [5, 6, 7, 8, 9]; // desert, hills, marsh, mountain, snow
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

const SKILL_KEYS = ['nav', 'cook', 'fix', 'heal', 'trade', 'guard'];
const toneOf = (m) => m.traits.reduce((a, id) => a + ((TRAIT_BY_ID.get(id) || {}).tone || 0), 0);

// One member from a random stream. Roles are distinct until all are taken; names never repeat within `used`.
function makeMember(rnd, id, used, taken) {
  const pick = (list) => list[Math.floor(rnd() * list.length)];
  const roleIds = Object.keys(ROLES);
  const g = rnd() < 0.5 ? 'm' : 'f';
  let name;
  do { name = pick(NAMES[g]); } while (used.has(name));
  used.add(name);
  const free = roleIds.filter((r) => !taken.some((c) => c.role === r));
  const role = pick(free.length ? free : roleIds);
  // Two traits from different groups; a third one now and then.
  const traits = [pick(TRAITS)];
  for (let n = rnd() < 0.2 ? 2 : 1; n > 0; n--) {
    const options = TRAITS.filter((t) => !traits.some((x) => x.group === t.group));
    traits.push(pick(options));
  }
  const skills = {};
  for (const k of SKILL_KEYS) {
    let v = 1 + Math.floor(rnd() * 3); // 1..3
    if (ROLES[role].skill === k) v += 2;
    for (const t of traits) v += (t.skill && t.skill[k]) || 0;
    skills[k] = clamp(v, 0, 5);
  }
  let morale = 60 + Math.floor(rnd() * 21);
  for (const t of traits) morale += t.morale || 0;
  return { id, name, g, role, traits: traits.map((t) => t.id), skills, morale: clamp(morale, 0, 100), rel: {} };
}

// Relationship of two members, -2 (cannot stand each other) to 2 (close). Warm people get on, two sharp ones clash.
function pairRel(rnd, a, b) {
  let v = Math.floor(rnd() * 5) - 2;
  const x = toneOf(a), y = toneOf(b);
  if (x > 0 && y > 0) v += 1;
  else if (x < 0 && y < 0) v -= 1;
  return clamp(v, -2, 2);
}

// Returns CREW_SIZE members, e.g. { id: 0, name: 'Bram', g: 'm', role: 'cook', traits: ['bold', 'handy'],
// skills: { nav: 1, cook: 4, ... }, morale: 72, rel: { 1: 2, 2: -1, ... } }. Same seed, same crew.
export function generateCrew(seed, size = CREW_SIZE) {
  const rnd = mulberry32(hashString(String(seed) + ':crew'));
  const used = new Set();
  const crew = [];
  for (let id = 0; id < size; id++) crew.push(makeMember(rnd, id, used, crew));
  for (let i = 0; i < size; i++) for (let j = i + 1; j < size; j++) {
    const v = pairRel(rnd, crew[i], crew[j]);
    crew[i].rel[j] = v;
    crew[j].rel[i] = v;
  }
  return crew;
}

// A veteran from the last journey (item 19) takes a place in the new crew: the namesake's if there is one, else the last.
export function addVeteran(crew, member, seed) {
  const same = crew.findIndex((m) => m.name === member.name), at = same < 0 ? crew.length - 1 : same;
  const rnd = mulberry32(hashString(`${seed}:veteran`));
  const v = { ...structuredClone(member), id: crew[at].id, rel: {}, veteran: true };
  crew[at] = v;
  for (const c of crew) if (c !== v) { const r = pairRel(rnd, v, c); v.rel[c.id] = r; c.rel[v.id] = r; }
  return v;
}

// Someone waiting for work in a town. Same seed, town and crew give the same person; the id follows the highest one in the crew.
// The returned member is not added anywhere: the caller puts it into the crew (and their rel entries are already symmetric).
export function generateRecruit(seed, townId, crew) {
  const rnd = mulberry32(hashString(`${seed}:recruit:${townId}`));
  const used = new Set(crew.map((m) => m.name));
  const m = makeMember(rnd, crew.reduce((a, c) => Math.max(a, c.id), -1) + 1, used, active(crew));
  for (const c of crew) m.rel[c.id] = pairRel(rnd, m, c);
  return m;
}

// A member's road tastes, summed from their traits. Unknown trait ids (from a newer save) are ignored.
export function profile(member) {
  const p = { direct: 1, hard: 0, like: {}, voice: 1 };
  if (!member) return p;
  for (const id of member.traits) {
    const t = TRAIT_BY_ID.get(id);
    if (!t) continue;
    p.direct += t.direct || 0;
    p.hard += t.hard || 0;
    p.voice *= t.voice || 1;
    if (t.like) for (const b of Object.keys(t.like)) p.like[b] = (p.like[b] || 0) + t.like[b];
  }
  p.direct = clamp(p.direct, 0, 3);
  return p;
}

// Weight of one road for one member. A default member (direct 1, nothing else) gives 4 for the road that looks
// shortest to the goal and 1 for the others, which is the placeholder behaviour from before traits existed.
export function roadWeight(p, mix, isBest, sense = 3) {
  const total = mix.reduce((a, b) => a + b, 0) || 1;
  let hard = 0;
  for (const b of HARD_BIOMES) hard += mix[b] / total;
  let w = 1 + (isBest ? sense * p.direct : 0) + p.hard * (hard - 0.5) * 2;
  for (const b of Object.keys(p.like)) w += p.like[b] * (mix[b] / total) * 2;
  return Math.max(0.15, w);
}

// Who speaks up when the crew has to decide, weighted by voice. rVoice is a roll in [0,1).
// Returns the member (null for an empty crew).
export function pickSpeaker(crew, rVoice) {
  const here = active(crew);
  const members = here.length ? here : [null];
  const voices = members.map((m) => profile(m).voice);
  let r = rVoice * voices.reduce((a, b) => a + b, 0), who = members.length - 1;
  for (let i = 0; i < members.length; i++) { r -= voices[i]; if (r < 0) { who = i; break; } }
  return members[who];
}

// Which road the speaker picks. rVoice and rRoad are rolls in [0,1).
// opts: [{ mix: [10 tile counts], ... }], best: index of the road that looks shortest to the goal.
export function crewChoice(crew, opts, best, rVoice, rRoad, sense) {
  const member = pickSpeaker(crew, rVoice);
  const p = profile(member);
  const w = opts.map((o, i) => roadWeight(p, o.mix, i === best, sense));
  let r = rRoad * w.reduce((a, b) => a + b, 0), idx = opts.length - 1;
  for (let i = 0; i < opts.length; i++) { r -= w[i]; if (r < 0) { idx = i; break; } }
  return { index: idx, who: member ? member.id : -1 };
}
