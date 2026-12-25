#!/usr/bin/env node
// Wraps a design HTML (single artboard or multiple .slide/.artboard) into an interactive studio.html:
// zoom/fit, live tweak sliders for CSS variables, direct text editing, safe-zone overlay, slide strip, exports.
// Usage: node studio-wrap.mjs --input design.html --out studio.html --width 1080 --height 1350 [--title "..."] [--safe-zone ig-carousel|ig-post|linkedin|x|none]
// Designs should define these CSS variables on :root to get sliders: --bg --ink --accent --radius --type-scale --grain-opacity --pad
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const pluginRoot = path.resolve(here, '..', '..', '..');
const argv = process.argv.slice(2);
const args = {};
for (let i = 0; i < argv.length; i++) if (argv[i].startsWith('--')) { args[argv[i].slice(2)] = argv[i + 1]; i++; }
if (!args.input || !args.out || !args.width || !args.height) { console.error('Usage: node studio-wrap.mjs --input design.html --out studio.html --width W --height H [--title t] [--safe-zone z]'); process.exit(2); }

const input = path.resolve(args.input), out = path.resolve(args.out);
let design = fs.readFileSync(input, 'utf8');
const fontsCss = path.join(pluginRoot, 'assets', 'fonts', 'fonts.css');
if (fs.existsSync(fontsCss) && !/fonts\.css/.test(design)) {
  const relFonts = path.relative(path.dirname(out), fontsCss).replace(/\\/g, '/');
  const link = `<link rel="stylesheet" href="${relFonts}">`;
  design = /<head[^>]*>/i.test(design) ? design.replace(/<head[^>]*>/i, (m) => m + link) : link + design;
}
const cfg = { w: Number(args.width), h: Number(args.height), safe: args['safe-zone'] || 'none', title: args.title || path.basename(input) };
const enc = (s) => s.replace(/<\/script/gi, '<\\/script');

const shell = `<!doctype html><html><head><meta charset="utf-8"><title>${cfg.title.replace(/</g, '&lt;')} - Studio</title><style>
:root{color-scheme:dark}*{box-sizing:border-box}
body{margin:0;height:100vh;display:grid;grid-template-columns:1fr 280px;grid-template-rows:48px 1fr 92px;background:#141517;color:#d7d9de;font:13px/1.3 system-ui,sans-serif;overflow:hidden}
header{grid-column:1/3;display:flex;align-items:center;gap:10px;padding:0 14px;border-bottom:1px solid #26282c;background:#101113}
header b{font-weight:600;margin-right:auto;letter-spacing:.01em}
button{background:#1c1e22;color:#d7d9de;border:1px solid #2c2f34;border-radius:6px;padding:6px 10px;font:inherit;cursor:pointer}button:hover{background:#25282d}button.on{background:#e8553d;border-color:#e8553d;color:#fff}
#stage{position:relative;overflow:auto;background:#141517 radial-gradient(rgba(255,255,255,.1) 1px,transparent 1px) 0 0/24px 24px}
#wrap{position:absolute;left:0;top:0;transform-origin:0 0}
#frame{border:0;display:block;background:#fff;box-shadow:0 0 0 1px rgba(255,255,255,.14),0 24px 60px rgba(0,0,0,.55)}
#ov{position:absolute;pointer-events:none;inset:0}
aside{border-left:1px solid #26282c;background:#101113;padding:14px;overflow:auto}
aside h4{margin:16px 0 8px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#7d8088;font-weight:600}
aside label{display:block;margin:10px 0 4px;color:#9a9ca3}aside input[type=range]{width:100%}aside input[type=color]{width:100%;height:30px;border:1px solid #2c2f34;background:none;border-radius:6px}
footer{grid-column:1/2;display:flex;gap:14px;align-items:center;padding:10px 16px;border-top:1px solid #26282c;background:#101113;overflow-x:auto}
footer button{padding:0;border:2px solid transparent;border-radius:6px;background:#1c1e22;overflow:hidden;flex:none;position:relative}footer button.on{border-color:#e8553d}
.thumb{width:64px;display:grid;place-items:center;color:#9a9ca3;font-size:12px}
#msg{position:fixed;bottom:104px;left:50%;transform:translateX(-50%);background:#25282d;border:1px solid #3a3e44;border-radius:8px;padding:8px 12px;opacity:0;transition:opacity .2s}
</style></head><body>
<header><b>${cfg.title.replace(/</g, '&lt;')}</b>
<button id="fit">Fit</button><button id="z100">100%</button><button id="all">All slides</button><button id="edit">Edit text</button><button id="safe">Safe zone</button>
<button id="csvg">Copy SVG</button><button id="dl">Download HTML</button><button id="pr">Print / PDF</button></header>
<div id="stage"><div id="wrap"><iframe id="frame" width="${cfg.w}" height="${cfg.h}"></iframe><div id="ov"></div></div></div>
<aside><h4>Tweaks</h4><div id="tw"></div><div id="twnote" style="color:#7d8088;margin-top:12px"></div></aside>
<footer id="strip"></footer><div id="msg"></div>
<script>
var CFG=${JSON.stringify(cfg)};
var DESIGN=${JSON.stringify(design).replace(/<\//g, '<\\/')};
var frame=document.getElementById('frame'),wrap=document.getElementById('wrap'),stage=document.getElementById('stage'),ov=document.getElementById('ov');
var cur=0,all=false,zoom=1,safeOn=false,doc,slides=[];
function msg(t){var m=document.getElementById('msg');m.textContent=t;m.style.opacity=1;setTimeout(function(){m.style.opacity=0},1800)}
frame.srcdoc=DESIGN;
frame.onload=function(){doc=frame.contentDocument;slides=[].slice.call(doc.querySelectorAll('.slide,.artboard'));
var st=doc.createElement('style');st.textContent='html,body{margin:0!important}body{overflow:hidden}';doc.head.appendChild(st);
buildStrip();buildTweaks();show();fit();};
function show(){
 var n=slides.length;
 if(!n){frame.width=CFG.w;frame.height=CFG.h;wrap.style.width=CFG.w+'px';wrap.style.height=CFG.h+'px';draw();return}
 slides.forEach(function(e,i){e.style.removeProperty('position');e.style.removeProperty('left');e.style.removeProperty('top');e.style.setProperty('margin','0','important');e.style.setProperty('transform','none','important');e.style.setProperty('flex','none');
 e.style.display=(all||i===cur)?'':'none';});
 doc.body.style.cssText='margin:0;background:transparent;overflow:hidden';
 var host=slides[0].parentElement;if(host&&host!==doc.body){['display:flex','gap:48px','align-items:flex-start','margin:0','padding:0','width:max-content'].forEach(function(d){var p=d.split(':');host.style.setProperty(p[0],p[1],'important');});}else{doc.body.style.cssText+=';display:flex;gap:48px;align-items:flex-start';}
 var cnt=all?n:1;var W=all?cnt*CFG.w+(cnt-1)*48:CFG.w;frame.width=W;frame.height=CFG.h;wrap.style.width=W+'px';wrap.style.height=CFG.h+'px';
 [].forEach.call(document.querySelectorAll('#strip button'),function(b,i){b.classList.toggle('on',!all&&i===cur)});draw();}
function draw(){ov.innerHTML='';if(!safeOn||CFG.safe==='none')return;var offs=all?slides.map(function(_,i){return i*(CFG.w+48)}):[0];
 offs.forEach(function(x){var d=document.createElement('div');d.style.cssText='position:absolute;left:'+x+'px;top:0;width:'+CFG.w+'px;height:'+CFG.h+'px';
 var z=CFG.safe,h='';var line='position:absolute;border:2px dashed rgba(255,80,120,.9);';
 if(z==='ig-carousel'){h='<div style="'+line+'left:'+CFG.w*.06+'px;right:'+CFG.w*.06+'px;top:'+CFG.h*.05+'px;bottom:'+CFG.h*.1+'px"></div><div style="position:absolute;left:0;right:0;bottom:0;height:'+CFG.h*.07+'px;background:rgba(255,80,120,.18)"></div>';}
 else if(z==='ig-post'){var s=Math.min(CFG.w,CFG.h);h='<div style="'+line+'left:'+(CFG.w-s)/2+'px;top:'+(CFG.h-s)/2+'px;width:'+s+'px;height:'+s+'px"></div>';}
 else if(z==='linkedin'){h='<div style="'+line+'left:'+CFG.w*.05+'px;right:'+CFG.w*.05+'px;top:'+CFG.h*.05+'px;bottom:'+CFG.h*.08+'px"></div>';}
 else if(z==='x'){h='<div style="'+line+'left:'+CFG.w*.05+'px;right:'+CFG.w*.05+'px;top:'+CFG.h*.08+'px;bottom:'+CFG.h*.08+'px"></div>';}
 d.innerHTML=h;ov.appendChild(d);});}
function fit(){var tw=all&&slides.length?slides.length*CFG.w+(slides.length-1)*48:CFG.w;var s=Math.min((stage.clientWidth-80)/tw,(stage.clientHeight-80)/CFG.h);setZoom(Math.max(.05,Math.min(s,2)),true);}
function setZoom(z,c){zoom=z;wrap.style.transform='scale('+z+')';var w=parseFloat(wrap.style.width),h=parseFloat(wrap.style.height);
 var pad=40;wrap.style.left=Math.max(pad,(stage.clientWidth-w*z)/2)+'px';wrap.style.top=Math.max(pad,(stage.clientHeight-h*z)/2)+'px';stage.scrollLeft=0;stage.scrollTop=0;}
function buildStrip(){var s=document.getElementById('strip');s.innerHTML='';if(slides.length<2)return;slides.forEach(function(_,i){var b=document.createElement('button');b.innerHTML='<div class="thumb" style="height:'+(64*CFG.h/CFG.w)+'px">'+(i+1)+'</div>';b.onclick=function(){all=false;cur=i;show();fit();};s.appendChild(b);});}
var VARS=[['--bg','color','Background'],['--ink','color','Ink'],['--accent','color','Accent'],['--radius','range','Radius',0,48,'px'],['--type-scale','range','Type scale',.7,1.4,'',.01],['--grain-opacity','range','Grain',0,.15,'',.005],['--pad','range','Padding',0,160,'px']];
function toHex(c){var m=c.match(/rgba?\\((\\d+)[ ,]+(\\d+)[ ,]+(\\d+)/);if(m)return'#'+[m[1],m[2],m[3]].map(function(v){return(+v).toString(16).padStart(2,'0')}).join('');return c.length===4?'#'+c[1]+c[1]+c[2]+c[2]+c[3]+c[3]:c;}
function buildTweaks(){var tw=document.getElementById('tw');tw.innerHTML='';var root=doc.documentElement,cs=doc.defaultView.getComputedStyle(root),found=0;
 VARS.forEach(function(v){var raw=cs.getPropertyValue(v[0]).trim();if(!raw)return;found++;var l=document.createElement('label');l.textContent=v[2];var i=document.createElement('input');i.type=v[1];
 if(v[1]==='color'){var tmp=doc.createElement('span');tmp.style.color=raw;doc.body.appendChild(tmp);var rgb=doc.defaultView.getComputedStyle(tmp).color;tmp.remove();i.value=toHex(rgb);i.oninput=function(){root.style.setProperty(v[0],i.value)};}
 else{i.min=v[3];i.max=v[4];i.step=v[6]||1;i.value=parseFloat(raw)||0;i.oninput=function(){root.style.setProperty(v[0],i.value+(v[5]||''))};}
 tw.appendChild(l);tw.appendChild(i);});
 document.getElementById('twnote').textContent=found?'Sliders edit CSS variables live (no prompt cost).':'No tweakable variables found. Define --bg --ink --accent --radius --type-scale --grain-opacity --pad on :root to enable.';}
document.getElementById('fit').onclick=fit;document.getElementById('z100').onclick=function(){setZoom(1)};
document.getElementById('all').onclick=function(){all=!all;this.classList.toggle('on',all);show();fit();};
document.getElementById('edit').onclick=function(){var on=doc.designMode!=='on';doc.designMode=on?'on':'off';this.classList.toggle('on',on);msg(on?'Click any text to edit':'Editing off');};
document.getElementById('safe').onclick=function(){safeOn=!safeOn;this.classList.toggle('on',safeOn);draw();if(safeOn&&CFG.safe==='none')msg('No safe-zone preset set for this design');};
document.getElementById('csvg').onclick=function(){var el=(slides[cur]||doc.body).querySelector('svg')||doc.querySelector('svg');if(!el){msg('No <svg> in this design');return}var s=el.outerHTML;if(!/xmlns=/.test(s))s=s.replace('<svg','<svg xmlns="http://www.w3.org/2000/svg"');navigator.clipboard.writeText(s).then(function(){msg('SVG copied. Paste into Figma.')},function(){msg('Clipboard blocked by browser')});};
document.getElementById('dl').onclick=function(){var was=doc.designMode;doc.designMode='off';var h='<!doctype html>'+doc.documentElement.outerHTML;doc.designMode=was;var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([h],{type:'text/html'}));a.download='design-edited.html';a.click();};
document.getElementById('pr').onclick=function(){frame.contentWindow.print();};
window.addEventListener('resize',fit);
</script></body></html>`;
fs.writeFileSync(out, shell);
console.log('wrote ' + out + '  (open in Chrome/Edge). Keep it next to any images the design references.');
