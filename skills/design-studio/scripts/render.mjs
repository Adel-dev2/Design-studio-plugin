#!/usr/bin/env node
// Renders HTML artboards to PNG / PDF / contact sheet with headless Chrome or Edge (CLI flags only, no deps).
// Usage: node render.mjs --input design.html --out outDir --width 1080 --height 1350 [--scale 2] [--slides auto|N|0] [--pdf] [--contact-sheet]
// Artboards are elements with class "slide" or "artboard". No artboards => the whole page is rendered once as render.png.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const pluginRoot = path.resolve(here, '..', '..', '..');
const argv = process.argv.slice(2);
const args = {};
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) { const k = argv[i].slice(2); const n = argv[i + 1]; if (n && !n.startsWith('--')) { args[k] = n; i++; } else args[k] = true; }
}
if (!args.input || !args.out || !args.width || !args.height) {
  console.error('Usage: node render.mjs --input file.html --out dir --width W --height H [--scale 2] [--slides auto|N|0] [--pdf] [--contact-sheet]');
  process.exit(2);
}

function findChrome() {
  const c = [process.env.CHROME_PATH,
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean);
  const hit = c.find((p) => fs.existsSync(p));
  if (!hit) { console.error('No Chrome/Edge found. Set CHROME_PATH.'); process.exit(3); }
  return hit;
}

const W = Number(args.width), H = Number(args.height), S = Number(args.scale || 2);
const chrome = findChrome();
const input = path.resolve(args.input);
const outDir = path.resolve(args.out);
fs.mkdirSync(outDir, { recursive: true });
const tmpDir = path.join(outDir, '.render-tmp');
fs.mkdirSync(tmpDir, { recursive: true });

const src = fs.readFileSync(input, 'utf8');
const fontsCss = path.join(pluginRoot, 'assets', 'fonts', 'fonts.css');
const fontsLink = fs.existsSync(fontsCss) && !/fonts\.css/.test(src)
  ? `<link rel="stylesheet" href="${pathToFileURL(fontsCss).href}">` : '';
const baseTag = `<base href="${pathToFileURL(path.dirname(input) + path.sep).href}">`;

function inject(html, head, bodyEnd) {
  let h = html;
  if (/<head[^>]*>/i.test(h)) h = h.replace(/<head[^>]*>/i, (m) => m + head); else h = head + h;
  if (bodyEnd) h = /<\/body>/i.test(h) ? h.replace(/<\/body>/i, bodyEnd + '</body>') : h + bodyEnd;
  return h;
}

function run(extra) {
  try {
    execFileSync(chrome, ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', '--run-all-compositor-stages-before-draw',
      '--virtual-time-budget=4000', '--force-color-profile=srgb', ...extra], { stdio: 'pipe', timeout: 90000 });
  } catch (e) { console.error('Chrome failed: ' + (e.stderr ? e.stderr.toString().slice(0, 400) : e.message)); process.exit(4); }
}

function shot(htmlPath, pngPath, w, h, scale) {
  run([`--force-device-scale-factor=${scale}`, `--window-size=${w},${h}`, `--screenshot=${pngPath}`, pathToFileURL(htmlPath).href]);
  if (!fs.existsSync(pngPath)) { console.error('No screenshot produced: ' + pngPath); process.exit(5); }
}

// Count artboards from source.
const count = (src.match(/<[a-z0-9]+\s[^>]*class\s*=\s*["'][^"']*\b(?:slide|artboard)\b[^"']*["']/gi) || []).length;
const wanted = args.slides === '0' ? 0 : (args.slides && args.slides !== 'auto' ? Number(args.slides) : count);
const files = [];

const pickScript = (i) => `<script>(function(){var i=${i};var els=[].slice.call(document.querySelectorAll('.slide,.artboard'));
els.forEach(function(e,k){if(k!==i){e.style.setProperty('display','none','important');}else{
e.style.setProperty('position','fixed','important');e.style.setProperty('left','0','important');e.style.setProperty('top','0','important');
e.style.setProperty('margin','0','important');e.style.setProperty('transform','none','important');
e.style.setProperty('width','${W}px','important');e.style.setProperty('height','${H}px','important');e.style.setProperty('z-index','2147483647','important');}});})();</script>`;
const baseCss = `<style>html,body{margin:0!important;padding:0!important;overflow:hidden!important}</style>`;

if (wanted > 0) {
  for (let i = 0; i < wanted; i++) {
    const t = path.join(tmpDir, `slide-${i + 1}.html`);
    fs.writeFileSync(t, inject(src, baseTag + fontsLink + baseCss, pickScript(i)));
    const name = `slide-${String(i + 1).padStart(2, '0')}.png`;
    shot(t, path.join(outDir, name), W, H, S);
    files.push(name);
    console.log('rendered ' + name);
  }
} else {
  const t = path.join(tmpDir, 'page.html');
  fs.writeFileSync(t, inject(src, baseTag + fontsLink + `<style>html,body{margin:0!important}</style>`, ''));
  shot(t, path.join(outDir, 'render.png'), W, H, S);
  files.push('render.png');
  console.log('rendered render.png');
}

if (args.pdf) {
  const t = path.join(tmpDir, 'print.html');
  const css = `<style>@page{size:${W}px ${H}px;margin:0}html,body{margin:0!important;padding:0!important;background:none!important}
.grain{display:none!important}
.slide,.artboard{display:block!important;position:relative!important;left:auto!important;top:auto!important;margin:0!important;transform:none!important;width:${W}px!important;height:${H}px!important;overflow:hidden!important;break-inside:avoid;box-shadow:none!important}
.slide~.slide,.artboard~.artboard,.slide~.artboard,.artboard~.slide{break-before:page}</style>`;
  fs.writeFileSync(t, inject(src, baseTag + fontsLink + css, ''));
  const pdfName = wanted > 0 ? 'carousel.pdf' : 'render.pdf';
  run(['--no-pdf-header-footer', `--window-size=${W},${H}`, `--print-to-pdf=${path.join(outDir, pdfName)}`, pathToFileURL(t).href]);
  const pdf = fs.readFileSync(path.join(outDir, pdfName), 'latin1');
  const pages = (pdf.match(/\/Type\s*\/Page[^s]/g) || []).length;
  files.push(pdfName);
  console.log(`rendered ${pdfName} (${pages} page${pages === 1 ? '' : 's'})`);
}

if (args['contact-sheet'] && files.some((f) => f.endsWith('.png'))) {
  const pngs = files.filter((f) => f.endsWith('.png'));
  const cols = Math.min(pngs.length, 4), rows = Math.ceil(pngs.length / cols);
  const tw = 360, th = Math.round(tw * H / W), gap = 40, label = 64;
  const sw = cols * tw + (cols + 1) * gap, sh = rows * (th + label) + gap + 40;
  const cells = pngs.map((f) => `<figure><img src="${pathToFileURL(path.join(outDir, f)).href}" width="${tw}" height="${th}"><figcaption>${f.replace('.png', '')} &nbsp; ${W}x${H} @${S}x</figcaption></figure>`).join('');
  const html = `<!doctype html><meta charset="utf-8"><style>
body{margin:0;background:#16171a;background-image:radial-gradient(rgba(255,255,255,.1) 1px,transparent 1px);background-size:24px 24px;font:500 15px/1 system-ui,sans-serif;color:#9a9ca3;padding:${gap}px;width:${sw - gap * 2}px;height:${sh - gap * 2}px}
.g{display:grid;grid-template-columns:repeat(${cols},${tw}px);gap:${gap}px}
figure{margin:0}img{display:block;box-shadow:0 0 0 1px rgba(255,255,255,.12),0 20px 40px rgba(0,0,0,.5)}figcaption{margin-top:14px;letter-spacing:.02em}</style><div class="g">${cells}</div>`;
  const t = path.join(tmpDir, 'contact.html');
  fs.writeFileSync(t, html);
  shot(t, path.join(outDir, 'contact-sheet.png'), sw, sh, 1);
  files.push('contact-sheet.png');
  console.log('rendered contact-sheet.png');
}

const manifest = {
  source: input,
  sourceSha256: crypto.createHash('sha256').update(src).digest('hex'),
  width: W, height: H, scale: S, slides: wanted, chrome,
  files, createdAt: new Date().toISOString(),
};
fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
console.log(`Done. ${files.length} file(s) in ${outDir}`);
