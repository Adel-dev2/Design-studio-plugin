#!/usr/bin/env node
// Deals distinct aesthetic directions, avoiding recently used ones (anti-convergence).
// Usage: node deal.mjs --format carousel|post|logo|background|ui [--mood word] [--count 3] [--record <id>] [--json]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dirs = JSON.parse(fs.readFileSync(path.join(here, '..', 'references', 'aesthetic-directions.json'), 'utf8')).directions;
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => {
  if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]);
  return a;
}, []));

const histDir = path.join(os.homedir(), '.design-studio');
const histFile = path.join(histDir, 'history.json');
let history = [];
try { history = JSON.parse(fs.readFileSync(histFile, 'utf8')); } catch {}

if (args.record) {
  if (!dirs.find((d) => d.id === args.record)) { console.error('Unknown direction id: ' + args.record); process.exit(1); }
  history.push({ id: args.record, at: new Date().toISOString() });
  history = history.slice(-12);
  fs.mkdirSync(histDir, { recursive: true });
  fs.writeFileSync(histFile, JSON.stringify(history, null, 2));
  console.log('Recorded ' + args.record + '. History: ' + history.map((h) => h.id).join(', '));
  process.exit(0);
}

const format = args.format || 'post';
const count = Number(args.count || 3);
const mood = String(args.mood || '').toLowerCase();
const recent = new Set(history.slice(-4).map((h) => h.id));

const scored = dirs.map((d) => {
  let s = Math.random() * 1.5;
  if (d.bestFor.includes(format)) s += 3;
  if (mood && JSON.stringify(d).toLowerCase().includes(mood)) s += 2;
  if (recent.has(d.id)) s -= 100;
  return { d, s };
}).sort((a, b) => b.s - a.s);

// Pick distinct: no two with the same category or the same display font if avoidable.
const picked = [];
for (const { d, s } of scored) {
  if (s < -50) continue;
  if (picked.some((p) => p.category === d.category) && picked.length < count && scored.length > count * 2) continue;
  if (picked.some((p) => p.fonts.display === d.fonts.display) && scored.length > count * 3) continue;
  picked.push(d);
  if (picked.length === count) break;
}
for (const { d } of scored) { if (picked.length >= count) break; if (!picked.includes(d)) picked.push(d); }

if (args.json) { console.log(JSON.stringify(picked, null, 2)); process.exit(0); }
console.log(`Dealt ${picked.length} directions for "${format}"` + (mood ? ` (mood: ${mood})` : '') + (recent.size ? `; excluded recent: ${[...recent].join(', ')}` : '') + '\n');
for (const d of picked) {
  console.log(`## ${d.name}  [id: ${d.id}]  (${d.category})`);
  console.log(`Philosophy: ${d.philosophy}`);
  console.log('Palette: ' + Object.entries(d.palette).map(([k, v]) => `${k} ${v}`).join(' | '));
  console.log(`Fonts: display ${d.fonts.display}, body ${d.fonts.body}, mono ${d.fonts.mono}`);
  console.log(`Geometry: radius ${d.geometry.radius}, grid ${d.geometry.grid}, density ${d.geometry.density}, align ${d.geometry.alignment}`);
  console.log(`Texture: grain ${d.texture.grainOpacity}, light ${d.texture.lightingStyle}`);
  console.log(`Signature move: ${d.signatureMove}\n`);
}
console.log('Choose one, adopt it fully (do not redraw for comfort), then run: node deal.mjs --record <id>');
