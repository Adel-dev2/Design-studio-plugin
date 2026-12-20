#!/usr/bin/env node
// Audits a logo/mark SVG for production readiness and writes a verification sheet (HTML) next to it.
// Usage: node svg-audit.mjs --input logo.svg [--sheet-out dir]
// Then render the sheet:  node render.mjs --input <dir>/logo-sheet.html --out <dir> --width 1400 --height 900 --scale 1 --slides 0
import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const args = {};
for (let i = 0; i < argv.length; i++) if (argv[i].startsWith('--')) { args[argv[i].slice(2)] = argv[i + 1]; i++; }
if (!args.input) { console.error('Usage: node svg-audit.mjs --input logo.svg [--sheet-out dir]'); process.exit(2); }

const file = path.resolve(args.input);
const svg = fs.readFileSync(file, 'utf8');
const res = { FAIL: [], WARN: [], INFO: [] };
const add = (t, m) => res[t].push(m);

const root = svg.match(/<svg\b[^>]*>/i);
if (!root) { add('FAIL', 'No <svg> root element.'); }
else {
  if (!/xmlns\s*=\s*["']http:\/\/www\.w3\.org\/2000\/svg["']/.test(root[0])) add('FAIL', 'Missing xmlns="http://www.w3.org/2000/svg" (will not render as a standalone file).');
  const vb = root[0].match(/viewBox\s*=\s*["']([^"']+)["']/i);
  if (!vb) add('FAIL', 'No viewBox. The mark will not scale.');
  else {
    const p = vb[1].trim().split(/[\s,]+/).map(Number);
    if (p.length !== 4 || p.some(Number.isNaN)) add('FAIL', 'Malformed viewBox.');
    else {
      add('INFO', `viewBox ${p.join(' ')}`);
      if (p[2] !== p[3]) add('WARN', 'Non-square viewBox. Marks usually live on a square grid (e.g. 0 0 256 256).');
    }
  }
}
if (/<image\b/i.test(svg)) add('FAIL', 'Embedded raster <image>. A logo must be pure vector.');
if (/<foreignObject\b/i.test(svg)) add('FAIL', '<foreignObject> will not survive Figma/print/favicon use.');
if (/<script\b/i.test(svg)) add('FAIL', '<script> in SVG.');
if (/<text\b/i.test(svg)) add('WARN', '<text> depends on installed fonts. Convert wordmark letters to <path> outlines for portability.');
if (/<(linearGradient|radialGradient)\b/i.test(svg)) add('WARN', 'Gradients: the mark must also work in one flat colour. Provide a mono version.');
if (/<filter\b|filter\s*=|filter\s*:/i.test(svg)) add('WARN', 'Filters/shadows do not reproduce in 1-colour print, favicons or Figma. Avoid in the core mark.');
if (/<style\b/i.test(svg)) add('INFO', '<style> block present. Inline fills/strokes are more portable into Figma.');

const shapes = (svg.match(/<(path|circle|rect|polygon|polyline|ellipse|line)\b/gi) || []).length;
add('INFO', `${shapes} vector shape element${shapes === 1 ? '' : 's'}`);
if (shapes === 0) add('FAIL', 'No vector shapes found.');
if (shapes > 40) add('WARN', `${shapes} shapes is complex for a logo. Simplify: great marks reduce to a few forms.`);

const colors = new Set([...svg.matchAll(/(?:fill|stroke|stop-color)\s*[=:]\s*["']?(#[0-9a-f]{3,8}|rgba?\([^)]*\))/gi)].map((m) => m[1].toLowerCase()));
add('INFO', `${colors.size} distinct colour${colors.size === 1 ? '' : 's'}: ${[...colors].join(', ') || 'none (inherits currentColor/black)'}`);
if (colors.size > 3) add('WARN', 'More than 3 colours. Strong marks are 1 to 2 colours.');

const nums = [...svg.matchAll(/-?\d*\.\d{4,}/g)].length;
if (nums > 6) add('WARN', `${nums} coordinates with 4+ decimals. Round to 1-2 decimals (tool-exported noise).`);

const verdict = res.FAIL.length ? 'FAIL' : res.WARN.length ? 'WARN' : 'PASS';
console.log(`svg-audit: ${path.basename(file)}`);
for (const k of ['FAIL', 'WARN', 'INFO']) for (const m of res[k]) console.log(`  [${k}] ${m}`);
console.log(`RESULT: ${verdict}`);

// Verification sheet
const outDir = path.resolve(args['sheet-out'] || path.dirname(file));
fs.mkdirSync(outDir, { recursive: true });
const dataUri = 'data:image/svg+xml;base64,' + Buffer.from(svg).toString('base64');
const tile = (bg, extra, size, label) => `<div class="t" style="background:${bg}"><img src="${dataUri}" style="width:${size}px;height:${size}px;${extra}"><span style="color:${bg === '#111214' || bg === '#000' ? '#8b8f96' : '#6b6a66'}">${label}</span></div>`;
const html = `<!doctype html><meta charset="utf-8"><style>
body{margin:0;width:1400px;height:900px;background:#d9d6cf;font:500 14px/1 system-ui,sans-serif;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:1.4fr 1fr;gap:2px}
.t{position:relative;display:grid;place-items:center}.t span{position:absolute;left:18px;bottom:16px;letter-spacing:.02em}
.row{display:flex;gap:36px;align-items:flex-end}</style>
${tile('#F4F1EA', '', 220, 'on light, 220px')}
${tile('#111214', '', 220, 'on dark, 220px')}
${tile('#ffffff', 'filter:brightness(0)', 220, 'mono black, 220px')}
<div class="t" style="background:#F4F1EA"><div class="row"><img src="${dataUri}" width="96" height="96"><img src="${dataUri}" width="64" height="64"><img src="${dataUri}" width="32" height="32"><img src="${dataUri}" width="16" height="16"></div><span style="color:#6b6a66">96 / 64 / 32 / 16 px (favicon legibility)</span></div>
<div class="t" style="background:#111214"><div class="row"><img src="${dataUri}" width="96" height="96"><img src="${dataUri}" width="64" height="64"><img src="${dataUri}" width="32" height="32"><img src="${dataUri}" width="16" height="16"></div><span style="color:#8b8f96">dark small sizes</span></div>
${tile('#111214', 'filter:brightness(0) invert(1)', 220, 'mono white on dark')}`;
const sheet = path.join(outDir, 'logo-sheet.html');
fs.writeFileSync(sheet, html);
console.log('verification sheet: ' + sheet);
process.exit(res.FAIL.length ? 1 : 0);
