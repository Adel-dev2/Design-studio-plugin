#!/usr/bin/env node
// Anti-slop + layout linter. Static source checks plus a live headless-Chrome DOM probe (via --dump-dom, no sockets).
// Usage: node sloplint.mjs --input design.html --width 1080 --height 1350 [--format carousel|post|ui|background] [--json]
// Exit code 1 if any FLOOR violation. Elements with data-bleed are exempt from overflow checks (intentional crops).
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const pluginRoot = path.resolve(here, '..', '..', '..');
const argv = process.argv.slice(2);
const args = {};
for (let i = 0; i < argv.length; i++) {
  if (argv[i].startsWith('--')) { const k = argv[i].slice(2); const n = argv[i + 1]; if (n && !n.startsWith('--')) { args[k] = n; i++; } else args[k] = true; }
}
if (!args.input) { console.error('Usage: node sloplint.mjs --input file.html --width W --height H [--format carousel|post|ui|background] [--json]'); process.exit(2); }
const W = Number(args.width || 1080), H = Number(args.height || 1350), format = args.format || 'post';
const social = format === 'carousel' || format === 'post';

function findChrome() {
  const c = [process.env.CHROME_PATH, 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', 'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', 'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean);
  const hit = c.find((p) => fs.existsSync(p));
  if (!hit) { console.error('No Chrome/Edge found. Set CHROME_PATH.'); process.exit(3); }
  return hit;
}

const input = path.resolve(args.input);
const src = fs.readFileSync(input, 'utf8');
const findings = { FLOOR: [], REFLEX: [], FINISH: [] };
const add = (tier, msg) => findings[tier].push(msg);

// ---------- Static checks ----------
const BANNED = ['inter', 'roboto', 'arial', 'system-ui', '-apple-system', 'segoe ui', 'helvetica neue', 'helvetica'];
const fams = [...src.matchAll(/font-family\s*:\s*([^;}{]+)/gi)].map((m) => m[1].split(',')[0].replace(/["']/g, '').trim().toLowerCase());
for (const f of new Set(fams)) if (BANNED.includes(f)) add('REFLEX', `Default font "${f}" is the primary family of a font-family rule. Choose a considered typeface.`);

const hexHue = (hex) => {
  let h = hex.replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const r = parseInt(h.slice(0, 2), 16) / 255, g = parseInt(h.slice(2, 4), 16) / 255, b = parseInt(h.slice(4, 6), 16) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (!d) return { hue: 0, sat: 0 };
  let hue = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  hue = (hue * 60 + 360) % 360; const l = (mx + mn) / 2; const sat = d / (1 - Math.abs(2 * l - 1));
  return { hue, sat };
};
for (const g of src.matchAll(/(?:linear|radial|conic)-gradient\(([^;]+?)\)\s*[;,}"']/gi)) {
  const hexes = [...g[1].matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi)].map((m) => hexHue(m[0]));
  if (hexes.filter((x) => x.hue >= 235 && x.hue <= 295 && x.sat > 0.4).length >= 2) { add('REFLEX', 'Purple/indigo/blue gradient detected (the default AI gradient). Use a considered palette or flat fields.'); break; }
}
const text = src.replace(/<style[\s\S]*?<\/style>/gi, '').replace(/<script[\s\S]*?<\/script>/gi, '');
if (/[^\s·]\s*·\s*[^\s·][^<·]*·\s*[^\s·]/.test(text)) add('REFLEX', 'Middle-dot-joined meta string (A · B · C). Use layout/position to separate metadata instead.');
if (/<(a|button)\b[^>]*>[^<]*→\s*<\/\1>/i.test(src)) add('REFLEX', 'Arrow glued to link/button text. Remove or make it a deliberate graphic element.');
if (/transition\s*:\s*all\b/i.test(src)) add('REFLEX', '`transition: all` found. Transition specific properties (transform, opacity).');
if (/#000000\b|#000\b(?![0-9a-f])/i.test(src) || /color\s*:\s*black\b/i.test(src)) add('FINISH', 'Pure black used. Prefer a tinted near-black (e.g. #111214) toned to the palette.');
if (!/text-wrap\s*:\s*balance/i.test(src)) add('FINISH', 'Headlines lack `text-wrap: balance`.');
if (!/letter-spacing\s*:\s*-/i.test(src)) add('FINISH', 'No negative tracking found. Display type usually needs letter-spacing -0.03em to -0.05em.');
if (!/font-variant-numeric/i.test(src) && /\d{2,}/.test(text)) add('FINISH', 'Numbers present but no `font-variant-numeric: tabular-nums` anywhere.');

// ---------- Live DOM probe ----------
const probe = `<script>(function(){
function parse(c){var m=c.match(/rgba?\\(([^)]+)\\)/);if(!m)return null;var p=m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number);return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1};}
function lum(c){function f(v){v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);}return 0.2126*f(c.r)+0.7152*f(c.g)+0.0722*f(c.b);}
function blend(fg,bg){var a=fg.a;return {r:fg.r*a+bg.r*(1-a),g:fg.g*a+bg.g*(1-a),b:fg.b*a+bg.b*(1-a),a:1};}
function ratio(a,b){var l1=lum(a),l2=lum(b);if(l1<l2){var t=l1;l1=l2;l2=t;}return (l1+0.05)/(l2+0.05);}
function effBg(el){var layers=[];var n=el;while(n&&n.nodeType===1){var cs=getComputedStyle(n);if(cs.backgroundImage&&cs.backgroundImage!=='none')return {unknown:true};
var c=parse(cs.backgroundColor);if(c&&c.a>0){layers.push(c);if(c.a>=0.99)break;}n=n.parentElement;}
var bg={r:255,g:255,b:255,a:1};for(var i=layers.length-1;i>=0;i--)bg=blend(layers[i],bg);return bg;}
function opac(el){var o=1;while(el&&el.nodeType===1){o*=parseFloat(getComputedStyle(el).opacity);el=el.parentElement;}return o;}
function run(){
var out={artboards:[],fonts:[],eyebrows:0,shadows:0,errors:[]};
var abs=[].slice.call(document.querySelectorAll('.slide,.artboard'));var whole=false;if(!abs.length){abs=[document.body];whole=true;}
var declared={};try{document.fonts.forEach(function(f){declared[f.family.replace(/["']/g,'').toLowerCase()]=(declared[f.family.replace(/["']/g,'').toLowerCase()]||[]).concat(f.status);});}catch(e){}
var sys=['arial','helvetica','georgia','times new roman','courier new','verdana','tahoma','trebuchet ms','segoe ui','system-ui','-apple-system','sans-serif','serif','monospace','inter','roboto','consolas','cambria','calibri','impact'];
var usedFam={};
abs.forEach(function(ab,idx){var r=ab.getBoundingClientRect();var rec={index:idx+1,w:Math.round(r.width),h:Math.round(r.height),words:0,issues:[]};
var walker=document.createTreeWalker(ab,NodeFilter.SHOW_TEXT);var seen=new Set();var tn;
while(tn=walker.nextNode()){var t=tn.nodeValue.trim();if(!t)continue;var el=tn.parentElement;if(!el||seen.has(el)&&false)continue;
var cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')continue;
var words=t.split(/\\s+/).length;rec.words+=words;
var range=document.createRange();range.selectNodeContents(tn);var rr=range.getBoundingClientRect();
var base=whole?{left:0,top:0,right:document.documentElement.scrollWidth,bottom:document.documentElement.scrollHeight}:r;
var bleed=el.closest('[data-bleed]');
if(!bleed&&(rr.left<base.left-1.5||rr.right>base.right+1.5||rr.top<base.top-1.5||rr.bottom>base.bottom+1.5)){rec.issues.push({tier:'FLOOR',msg:'Text escapes artboard: "'+t.slice(0,40)+'"'});}
var fs=parseFloat(cs.fontSize);
var fam=cs.fontFamily.split(',')[0].replace(/["']/g,'').trim().toLowerCase();usedFam[fam]=1;
if(!bleed&&fs<${W >= 1000 ? 20 : 11}&&!el.closest('[data-micro]'))rec.issues.push({tier:'FLOOR',msg:'Text too small ('+fs+'px): "'+t.slice(0,32)+'"'});
else if(${social ? 'true' : 'false'}&&words>12&&fs<28)rec.issues.push({tier:'FINISH',msg:'Body copy '+fs+'px is small for phones (aim >=28px): "'+t.slice(0,32)+'"'});
var fg=parse(cs.color);if(fg){fg.a=fg.a*opac(el);var bg=effBg(el);if(!bg.unknown){var eff=blend(fg,bg);var cr=ratio(eff,bg);var big=fs>=24||(fs>=18.66&&parseInt(cs.fontWeight)>=700);var need=big?3:4.5;
if(!bleed&&cr<need)rec.issues.push({tier:'FLOOR',msg:'Low contrast '+cr.toFixed(2)+':1 (need '+need+':1): "'+t.slice(0,32)+'"'});}}
if(cs.textTransform==='uppercase'&&parseFloat(cs.letterSpacing)/fs>=0.09)out.eyebrows++;
}
out.artboards.push(rec);});
[].forEach.call(document.querySelectorAll('*'),function(e){var bs=getComputedStyle(e).boxShadow;if(bs&&bs.indexOf('rgba(0, 0, 0, 0.1)')>-1)out.shadows++;});
Object.keys(usedFam).forEach(function(f){if(declared[f]){var st=declared[f];if(st.indexOf('loaded')<0)out.fonts.push({fam:f,status:st.join(',')});}else if(sys.indexOf(f)<0)out.fonts.push({fam:f,status:'undeclared'});});
return out;}
function emit(o){var pre=document.createElement('pre');pre.id='__lint';pre.textContent=JSON.stringify(o);document.body.appendChild(pre);}
function go(){try{emit(run());}catch(e){emit({errors:[String(e)]});}}
window.addEventListener('load',function(){var p=document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve();p.then(function(){setTimeout(go,300);});});
})();</script>`;

const tmpDir = path.join(path.dirname(input), '.sloplint-tmp');
fs.mkdirSync(tmpDir, { recursive: true });
const fontsCss = path.join(pluginRoot, 'assets', 'fonts', 'fonts.css');
const fontsLink = fs.existsSync(fontsCss) && !/fonts\.css/.test(src) ? `<link rel="stylesheet" href="${pathToFileURL(fontsCss).href}">` : '';
const base = `<base href="${pathToFileURL(path.dirname(input) + path.sep).href}">`;
let html = /<head[^>]*>/i.test(src) ? src.replace(/<head[^>]*>/i, (m) => m + base + fontsLink) : base + fontsLink + src;
html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, probe + '</body>') : html + probe;
const tmp = path.join(tmpDir, 'lint.html');
fs.writeFileSync(tmp, html);
let dom = '';
try {
  dom = execFileSync(findChrome(), ['--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars', '--virtual-time-budget=5000', `--window-size=${W},${H}`, '--dump-dom', pathToFileURL(tmp).href], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 90000, maxBuffer: 64 * 1024 * 1024 });
} catch (e) { console.error('Chrome failed: ' + (e.message || e).toString().slice(0, 300)); process.exit(4); }
try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}

const m = dom.match(/<pre id="__lint">([\s\S]*?)<\/pre>/);
if (!m) { console.error('Probe produced no output (scripts blocked or page error).'); process.exit(5); }
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'");
const rep = JSON.parse(decode(m[1]));
if (rep.errors && rep.errors.length) { console.error('Probe error: ' + rep.errors.join('; ')); process.exit(5); }

for (const f of rep.fonts) add('FLOOR', `Font "${f.fam}" not loaded (${f.status}). It will fall back to a system font. Link fonts.css or fix @font-face.`);
for (const ab of rep.artboards) {
  const wh = rep.artboards.length > 1 ? `Slide ${ab.index}: ` : '';
  if (ab.w && (Math.abs(ab.w - W) > 2 || Math.abs(ab.h - H) > 2) && rep.artboards[0] && !(rep.artboards.length === 1 && ab.w === 0)) add('FLOOR', `${wh}artboard is ${ab.w}x${ab.h}, expected ${W}x${H}.`);
  if (social && ab.words > 85) add('FLOOR', `${wh}${ab.words} words on one slide (max ~85). Split it or cut copy.`);
  const dedupe = new Set();
  for (const i of ab.issues) { const k = i.tier + i.msg; if (dedupe.has(k)) continue; dedupe.add(k); add(i.tier, wh + i.msg); }
}
if (rep.eyebrows > 2) add('REFLEX', `${rep.eyebrows} tracked ALL-CAPS labels (eyebrow pattern). Use at most one or two, and only with a reason.`);
if (rep.shadows >= 3) add('REFLEX', `${rep.shadows} elements share the generic rgba(0,0,0,.1) shadow. Vary or remove shadows.`);

if (args.json) { console.log(JSON.stringify({ input, format, size: [W, H], findings }, null, 2)); }
else {
  console.log(`sloplint: ${path.basename(input)}  (${format}, ${W}x${H}, ${rep.artboards.length} artboard${rep.artboards.length === 1 ? '' : 's'})`);
  for (const tier of ['FLOOR', 'REFLEX', 'FINISH']) {
    console.log(`\n${tier} (${findings[tier].length})${tier === 'FLOOR' ? ' - blocks delivery' : tier === 'REFLEX' ? ' - fix or justify' : ' - polish'}`);
    for (const f of findings[tier]) console.log('  - ' + f);
  }
  console.log(findings.FLOOR.length ? '\nRESULT: FAIL' : '\nRESULT: PASS' + (findings.REFLEX.length ? ' (with reflex warnings)' : ''));
}
process.exit(findings.FLOOR.length ? 1 : 0);
