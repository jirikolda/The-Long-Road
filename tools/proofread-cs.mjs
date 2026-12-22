// Czech proofreading round trip.
//   node tools/proofread-cs.mjs extract                 writes proofread/texty-cs.md and proofread/map.json
//   node tools/proofread-cs.mjs apply <edits> [--dry]   writes corrected lines back into the sources
// <edits> is the edited .md, or any file with only the changed lines, each like "- **12** · new text".
// Extract needs the acorn parser (`npm i --no-save acorn`, or set ACORN to the path of acorn.mjs); apply needs nothing.
// Apply, then run `npm test`, then extract again: numbers change whenever texts are added or removed.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

process.chdir(path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const MD = 'proofread/texty-cs.md', MAP = 'proofread/map.json';
const CZ = /[áčďéěíňóřšťúůýžÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ]/;
const LINE = /^\s*(?:[-*]\s*)?(?:\*\*)?\[?(\d+)\]?(?:\*\*)?\s*[·.):]\s*(.*)$/;

function isCzech(v, file, siblings) {
  const t = v.trim();
  if (!/\p{L}/u.test(t.replace(/\$\{[^}]*\}/g, ''))) return false;
  if (CZ.test(t)) return true;
  if (file.endsWith('events.js') && !file.includes('data/')) return false; // developer messages in English
  if (siblings.some((x) => CZ.test(x))) return true; // plural forms, compass points, gendered pairs
  if (/^(rgba|#|\.\/|\.\.\/|\(|400 |"Jersey)/.test(t) || /^Arrow/.test(t)) return false;
  if (/^\p{Lu}\p{Ll}+([ ,.!?:].*)?$/su.test(t)) return true;
  return file.includes('data/') && /^\p{L}+ [\p{L} ,.]+$/u.test(t);
}

async function extract() {
  const acorn = await import(process.env.ACORN || 'acorn');
  const items = [];
  const js = ['js', 'js/data'].flatMap((d) => fs.readdirSync(d).filter((f) => f.endsWith('.js')).sort().map((f) => `${d}/${f}`));
  for (const file of js) {
    const src = fs.readFileSync(file, 'utf8');
    const walk = (n, ctx, siblings) => {
      if (!n || typeof n.type !== 'string' || n.type === 'ImportDeclaration') return;
      const tpl = n.type === 'TemplateLiteral';
      // English town-name parts live in worldgen.js; only its biome labels are Czech.
      if (file === 'js/worldgen.js' && ctx.group && ctx.group !== 'BIOME_LABEL') return;
      if (tpl || (n.type === 'Literal' && typeof n.value === 'string')) {
        const value = tpl ? src.slice(n.start + 1, n.end - 1) : n.value;
        // A template is listed only if its own words are Czech; otherwise look inside its ${...} parts. Never both.
        const own = tpl ? n.quasis.map((q) => q.value.raw).join(' ') : value;
        const names = /crew-data/.test(file) && ['m', 'f'].includes(ctx.key); // English first names
        const code = ctx.group === 'CZECH_GLYPHS' || value === 'Escape';
        if (!names && !code && (ctx.plural || /^asi /.test(own) || isCzech(own, file, siblings))) {
          items.push({ file, start: n.start, raw: src.slice(n.start, n.end), value, ...ctx });
          return;
        }
        if (!tpl) return;
      }
      let next = ctx;
      if (n.type === 'ObjectExpression') {
        const id = n.properties.find((p) => p.key && p.key.name === 'id' && p.value.type === 'Literal');
        if (id && !ctx.id) next = { ...ctx, id: id.value };
      }
      if (n.type === 'VariableDeclarator' && n.id.name && !ctx.group) next = { ...next, group: n.id.name };
      if (n.type === 'CallExpression' && n.callee.name === 'plural') next = { ...next, plural: true };
      const list = n.type === 'ArrayExpression' ? n.elements : null;
      const sib = list ? list.filter((x) => x && typeof x.value === 'string').map((x) => x.value) : null;
      for (const [k, child] of Object.entries(n)) {
        if (n.type === 'Property' && k === 'key') continue;
        let c = next;
        if (n.type === 'Property') {
          const name = String(n.key.name ?? n.key.value);
          c = { ...next, key: name, choice: name === 'choices' ? true : next.choice };
        }
        const s = sib && k === 'elements' ? sib : n.type === 'ArrayExpression' || n.type === 'ObjectExpression' || n.type === 'CallExpression' ? [] : siblings;
        for (const x of Array.isArray(child) ? child : [child]) if (x && typeof x.type === 'string') walk(x, c, s);
      }
    };
    walk(acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'module' }), {}, []);
  }
  // Page texts: visible text and spoken or shown attributes.
  const html = fs.readFileSync('index.html', 'utf8');
  const blank = html.replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>/g, (m) => ' '.repeat(m.length));
  const add = (start, raw) => { if (/\p{L}{2}/u.test(raw)) items.push({ file: 'index.html', start, raw, value: raw }); };
  for (const m of blank.matchAll(/>([^<>]+)</g)) { const t = m[1].trim(); if (t && !/^&\w+;$/.test(t)) add(m.index + 1 + m[1].indexOf(t), t); }
  for (const m of blank.matchAll(/\s(aria-label|title|alt|placeholder|content)="([^"]+)"/g)) {
    if (m[1] === 'content' && !CZ.test(m[2])) continue;
    add(m.index + m[0].indexOf('"') + 1, m[2]);
  }
  const man = fs.readFileSync('manifest.webmanifest', 'utf8');
  for (const m of man.matchAll(/"(name|short_name|description)": "([^"]+)"/g)) add2(m);
  function add2(m) { items.push({ file: 'manifest.webmanifest', start: m.index + m[0].lastIndexOf(m[2]), raw: m[2], value: m[2] }); }

  items.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : a.start - b.start));
  const out = [
    '# Dlouhá cesta: české texty ke korektuře', '',
    'Opravte text za číslem a číslo neměňte. Stačí mi poslat jen změněné řádky.', '',
    'Značky ve složených závorkách nechte, jak jsou: `{who}` je jméno, `{who|šel|šla}` mužský a ženský tvar (ten můžete opravit), `${...}` doplňuje program.', '',
  ];
  const map = {};
  let file = '', group = '';
  items.forEach((it, i) => {
    const n = i + 1;
    if (it.file !== file) { file = it.file; group = ''; out.push('', `## ${file}`, ''); }
    const g = it.id || it.group || '';
    if (g !== group) { group = g; if (g) out.push('', `### ${g}`, ''); }
    const event = /data\/events/.test(it.file);
    const tag = !event ? '' : it.key === 'out' ? '_výsledek:_ ' : it.choice && it.key === 'cs' ? '_volba:_ ' : '';
    out.push(`- **${n}** · ${tag}${it.value.trim().replace(/\n/g, '\\n')}`);
    map[n] = { file: it.file, start: it.start, raw: it.raw, value: it.value, tag };
  });
  fs.mkdirSync('proofread', { recursive: true });
  fs.writeFileSync(MD, out.join('\n') + '\n');
  fs.writeFileSync(MAP, JSON.stringify(map) + '\n');
  console.log(`${items.length} texts -> ${MD}`);
}

// Source text for a new value, in the same quoting as the old one. Leading and trailing spaces are kept from the original.
function encode(entry, text) {
  const [, lead, tail] = entry.value.match(/^(\s*)[\s\S]*?(\s*)$/);
  const v = lead + text + tail, q = entry.raw[0];
  if (q === "'" || q === '"') return q + v.replace(/\\n/g, '\n').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replaceAll(q, '\\' + q) + q;
  if (q === '`') return '`' + v.replaceAll('`', '\\`') + '`';
  if (entry.file === 'index.html') return v.replace(/</g, '&lt;').replace(/"/g, '&quot;');
  return JSON.stringify(v).slice(1, -1);
}

function apply(editsFile, dry) {
  const map = JSON.parse(fs.readFileSync(MAP, 'utf8'));
  const changes = new Map();
  for (const line of fs.readFileSync(editsFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(LINE);
    if (!m) continue;
    const e = map[m[1]];
    if (!e) { console.error(`unknown number ${m[1]}`); process.exitCode = 1; continue; }
    const text = m[2].replace(/^_(výsledek|volba):_\s*/, '').trim();
    if (!text || text === e.value.trim().replace(/\n/g, '\\n')) continue;
    if (!changes.has(e.file)) changes.set(e.file, []);
    changes.get(e.file).push({ n: m[1], e, text });
  }
  let done = 0;
  for (const [file, list] of changes) {
    let src = fs.readFileSync(file, 'utf8');
    for (const { n, e, text } of list.sort((a, b) => b.e.start - a.e.start)) {
      if (src.slice(e.start, e.start + e.raw.length) !== e.raw) { console.error(`${n}: ${file} changed since extraction, skipped`); process.exitCode = 1; continue; }
      src = src.slice(0, e.start) + encode(e, text) + src.slice(e.start + e.raw.length);
      console.log(`${n} ${file}: ${e.value.trim()}  ->  ${text}`);
      done++;
    }
    if (!dry) fs.writeFileSync(file, src);
  }
  console.log(`${done} change(s)${dry ? ' (dry run)' : ''}`);
}

const [cmd, arg] = process.argv.slice(2);
if (cmd === 'extract') await extract();
else if (cmd === 'apply' && arg) apply(arg, process.argv.includes('--dry'));
else console.log('usage: node tools/proofread-cs.mjs extract | apply <file> [--dry]');
