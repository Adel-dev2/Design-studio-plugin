#!/usr/bin/env node
// OTIUM Creative Reconstruction — 5 Unique Design Concepts (all sharing the v1.1 brand system)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url)).replace(/\\/g, '/');

// ---------- Shared Brand Helpers ----------
function logoSvg(tone = 'ink', height = 28) {
  const c = tone === 'paper' ? '#F2F1EE' : '#0A0A0A';
  const w = Math.round(height * 3.64);
  return `<svg class="brand-logo" width="${w}" height="${height}" viewBox="0 0 364 100" aria-label="OTIUM">
  <path fill="${c}" d="M69.81 39.63 A34 34 0 1 1 53.37 23.19 L48.20 34.28 A21.76 21.76 0 1 0 58.72 44.80 Z"/>
  <path fill="#C4512F" d="M63.44 19.51 A34 34 0 0 1 72.52 33.23 L60.98 37.32 A21.76 21.76 0 0 0 55.17 28.54 Z"/>
  <g fill="none" stroke="${c}" stroke-width="10.5" stroke-linecap="butt" stroke-linejoin="miter">
    <path d="M96 25.25 H150 M123 25.25 V88"/>
    <path d="M171 20 V88"/>
    <path d="M198 20 V60 C198 77 209 87.25 225 87.25 C241 87.25 252 77 252 60 V20"/>
    <path d="M280 88 V25.5 L314 72 L348 25.5 V88"/>
  </g>
</svg>`;
}

// Official OTIUM Returned-Hour ring + narrower (28 deg), lifted (0.21*R), clockwise-tilted (+11.5 deg) wedge
function ringPaths(cx, cy, R, r = null) {
  const rr = r ?? R * 0.577;
  const pt = (rad, deg) => {
    const t = (deg * Math.PI) / 180;
    return [cx + rad * Math.sin(t), cy - rad * Math.cos(t)];
  };
  const f = (n) => +n.toFixed(2);
  // Main ring: clean 40 deg gap from 25 deg .. 65 deg clockwise from 12 o'clock
  const [r1x, r1y] = pt(R, 65), [r2x, r2y] = pt(R, 25);
  const [r3x, r3y] = pt(rr, 25), [r4x, r4y] = pt(rr, 65);
  const ringD = `M${f(r1x)} ${f(r1y)} A${f(R)} ${f(R)} 0 1 1 ${f(r2x)} ${f(r2y)} L${f(r3x)} ${f(r3y)} A${f(rr)} ${f(rr)} 0 1 0 ${f(r4x)} ${f(r4y)} Z`;

  // Separated wedge: narrower 28 deg span (31..59), lifted 0.21*R along 44.5 deg, tilted +11.5 deg CW around centroid
  const lift = 0.21 * R;
  const la = (44.5 * Math.PI) / 180;
  const lx = lift * Math.sin(la), ly = -lift * Math.cos(la);
  const midR = (R + rr) / 2;
  const ma = (45 * Math.PI) / 180;
  const wcx = cx + midR * Math.sin(ma) + lx;
  const wcy = cy - midR * Math.cos(ma) + ly;
  const tilt = (11.5 * Math.PI) / 180;
  const rot = ([x, y]) => {
    const dx = x + lx - wcx, dy = y + ly - wcy;
    return [wcx + dx * Math.cos(tilt) - dy * Math.sin(tilt), wcy + dx * Math.sin(tilt) + dy * Math.cos(tilt)];
  };
  const [w1x, w1y] = rot(pt(R, 31));
  const [w2x, w2y] = rot(pt(R, 59));
  const [w3x, w3y] = rot(pt(rr, 59));
  const [w4x, w4y] = rot(pt(rr, 31));
  const wedgeD = `M${f(w1x)} ${f(w1y)} A${f(R)} ${f(R)} 0 0 1 ${f(w2x)} ${f(w2y)} L${f(w3x)} ${f(w3y)} A${f(rr)} ${f(rr)} 0 0 0 ${f(w4x)} ${f(w4y)} Z`;
  return { ringD, wedgeD, wcx: f(wcx), wcy: f(wcy) };
}

function ringSvg({ size = 120, color = '#0A0A0A', wedgeColor = '#C4512F', R = 212, r = null, extra = '' } = {}) {
  const { ringD, wedgeD } = ringPaths(254, 306, R, r);
  return `<svg width="${size}" height="${size}" viewBox="0 0 560 560" aria-hidden="true" ${extra}>
  <path fill="${color}" d="${ringD}"/>
  <path fill="${wedgeColor}" d="${wedgeD}"/>
</svg>`;
}

// Calibration Edge ruler (936px wide inside 72px margins)
function rulerSvg({ tone = 'ink', progress = 0.5, accentX = null, width = 936 } = {}) {
  const color = tone === 'paper' ? '#A8A69F' : '#63635D';
  const step = 16;
  const count = Math.floor(width / step);
  const targetIdx = accentX !== null
    ? Math.max(0, Math.min(count, Math.round(accentX / step)))
    : Math.max(0, Math.min(count, Math.round(progress * count)));
  const ticks = [];
  for (let i = 0; i <= count; i++) {
    const x = i * step + 4;
    if (i === targetIdx) {
      ticks.push(`<rect x="${x - 1.75}" y="0" width="3.5" height="28" fill="#C4512F"/>`);
    } else if (i % 5 === 0) {
      ticks.push(`<line x1="${x}" y1="9" x2="${x}" y2="28" stroke="${color}" stroke-width="1.6"/>`);
    } else {
      ticks.push(`<line x1="${x}" y1="17" x2="${x}" y2="28" stroke="${color}" stroke-width="1.2" opacity="0.8"/>`);
    }
  }
  return `<svg class="calibration-edge" width="${width}" height="28" viewBox="0 0 ${width} 28" aria-hidden="true">
  ${ticks.join('\n  ')}
</svg>`;
}

function brokenRuleSvg(tone = 'ink', width = 936, gapX = null) {
  const line = tone === 'paper' ? 'rgba(242,241,238,0.28)' : '#B8B7B1';
  const gx = gapX ?? Math.round(width * 0.68);
  return `<svg class="broken-rule" width="${width}" height="22" viewBox="0 0 ${width} 22" aria-hidden="true">
  <line x1="0" y1="11" x2="${gx - 16}" y2="11" stroke="${line}" stroke-width="1.6"/>
  <rect x="${gx - 1.25}" y="1" width="2.5" height="20" fill="#C4512F"/>
  <line x1="${gx + 16}" y1="11" x2="${width}" y2="11" stroke="${line}" stroke-width="1.6"/>
</svg>`;
}

function oculusHtml({ size = 500, posStyle = '' } = {}) {
  const { ringD, wedgeD } = ringPaths(254, 306, 212, 128);
  const scale = size / 560;
  const winDia = Math.round(128 * 2 * scale) + 6;
  const winLeft = Math.round(254 * scale - winDia / 2);
  const winTop = Math.round(306 * scale - winDia / 2);
  return `<div class="oculus-box" style="width:${size}px;height:${size}px;${posStyle}">
  <div class="oculus-window" style="left:${winLeft}px;top:${winTop}px;width:${winDia}px;height:${winDia}px;">
    <img src="../assets/plate-oculus.png" alt="Original OTIUM woodcut Corinthian capital" style="width:100%;height:100%;left:0;top:0;object-fit:cover;">
  </div>
  <svg class="oculus-ring" viewBox="0 0 560 560" width="${size}" height="${size}" aria-hidden="true">
    <path fill="#F2F1EE" d="${ringD}"/>
    <path fill="#C4512F" d="${wedgeD}"/>
  </svg>
</div>`;
}

function columnOfHoursHtml({ height = 830, shaftHeight = 460, accentFlute = 4, showScale = true, callouts = false, posStyle = 'right:40px;bottom:102px;' } = {}) {
  const colW = 420, shaftW = 180, shaftLeft = 120, pitch = 27.1, barW = 17.4;
  const flutes = Array.from({ length: 7 }, (_, i) => {
    const fx = +(shaftLeft + i * pitch).toFixed(2);
    return `<rect x="${fx}" y="0" width="${barW}" height="${shaftHeight}" rx="8.7" ry="8.7" fill="${i === accentFlute ? '#C4512F' : '#F2F1EE'}"/>`;
  }).join('\n    ');
  const plinthY = shaftHeight - 6;
  const shaftSvg = `<svg class="col-shaft" width="${colW}" height="${shaftHeight + 52}" viewBox="0 0 ${colW} ${shaftHeight + 52}" aria-hidden="true">
    ${flutes}
    <rect x="${shaftLeft - 14}" y="${plinthY}" width="${shaftW + 28}" height="14" rx="2" fill="#F2F1EE"/>
    <rect x="${shaftLeft - 24}" y="${plinthY + 14}" width="${shaftW + 48}" height="14" rx="1" fill="#F2F1EE"/>
    <rect x="${shaftLeft - 36}" y="${plinthY + 28}" width="${shaftW + 72}" height="24" rx="1" fill="#F2F1EE"/>
  </svg>`;
  const scaleSvg = showScale ? `<svg class="col-scale" width="38" height="${height - 24}" viewBox="0 0 38 ${height - 24}" aria-hidden="true">
    <line x1="36" y1="0" x2="36" y2="${height - 28}" stroke="#A8A69F" stroke-width="1.4" opacity="0.5"/>
    ${Array.from({ length: 28 }, (_, idx) => {
      const yy = Math.round((idx / 27) * (height - 30));
      if (idx === 0) return `<rect x="4" y="${yy}" width="32" height="3.5" fill="#C4512F"/>`;
      const major = idx % 7 === 0;
      return `<line x1="${major ? 14 : 24}" y1="${yy}" x2="36" y2="${yy}" stroke="#A8A69F" stroke-width="${major ? 1.6 : 1.1}" opacity="0.72"/>`;
    }).join('')}
  </svg>` : '';
  const calloutHtml = callouts ? `<svg class="col-callouts" width="420" height="830" viewBox="0 0 420 830" style="position:absolute;inset:0;z-index:6;pointer-events:none;" aria-hidden="true">
    <line x1="210" y1="16" x2="210" y2="-22" stroke="#A8A69F" stroke-width="1.3" stroke-dasharray="4 4"/>
    <circle cx="210" cy="16" r="3.5" fill="#F2F1EE"/>
    <line x1="246" y1="540" x2="312" y2="540" stroke="#C4512F" stroke-width="1.5" stroke-dasharray="4 4"/>
    <circle cx="246" cy="540" r="4" fill="#C4512F"/>
  </svg>
  <span class="mono-tag" style="position:absolute;left:110px;top:-54px;font-size:20px;white-space:nowrap;color:#A8A69F;">PLATE / CAPITAL</span>
  <span class="mono-tag" style="position:absolute;left:318px;top:514px;font-size:20px;white-space:nowrap;color:#F2F1EE;">RETURNED</span>
  <span class="mono-tag" style="position:absolute;left:318px;top:548px;font-size:20px;white-space:nowrap;color:#A8A69F;">HOUR</span>` : '';
  return `<div class="column-of-hours" style="width:${colW}px;height:${height}px;${posStyle}">
  ${scaleSvg}
  ${shaftSvg}
  <img class="col-capital" src="../assets/plate-column-top.png" alt="Original OTIUM woodcut Composite column capital dissolving into flutes">
  ${calloutHtml}
</div>`;
}

const GRAIN_SVG = `<svg class="grain" aria-hidden="true">
  <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch"/></filter>
  <rect width="100%" height="100%" filter="url(#g)"/>
</svg>`;

const BASE_CSS = `
:root {
  --bg: #F2F1EE;
  --ink: #0A0A0A;
  --graphite: #63635D;
  --rule: #C9C8C4;
  --accent: #C4512F;
  --ink-muted: #A8A69F;
  --radius: 0px;
  --type-scale: 1;
  --grain-opacity: 0.04;
  --pad: 72px;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  background: #1C1B19;
  font-family: 'Newsreader', Georgia, serif;
  color: var(--ink);
  -webkit-font-smoothing: antialiased;
}
body {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 40px;
  padding: 40px 0;
}
.slide {
  position: relative;
  width: 1080px;
  height: 1350px;
  overflow: hidden;
  flex: none;
  padding: var(--pad);
  display: flex;
  flex-direction: column;
  border-radius: var(--radius);
}
.slide--paper { background-color: var(--bg); color: var(--ink); }
.slide--ink { background-color: var(--ink); color: var(--bg); }
.grain {
  position: absolute; inset: 0; width: 100%; height: 100%;
  pointer-events: none; opacity: var(--grain-opacity); z-index: 1;
}
.plate-frame {
  position: absolute; inset: 24px;
  border: 1px solid rgba(10,10,10,0.16);
  pointer-events: none; z-index: 10;
}
.slide--ink .plate-frame { border-color: rgba(242,241,238,0.18); }

.top-bar {
  position: relative; z-index: 12;
  display: flex; align-items: center; justify-content: space-between; width: 100%;
}
.bottom-bar {
  position: relative; z-index: 12; margin-top: auto;
  display: flex; align-items: center; justify-content: space-between; width: 100%;
}
.mono-index, .mono-tag {
  font-family: 'JetBrains Mono', monospace;
  font-size: 20px; font-weight: 400; letter-spacing: 0.14em;
  text-transform: uppercase; font-variant-numeric: tabular-nums lining-nums; line-height: 1;
}
.slide--paper .mono-index, .slide--paper .mono-tag { color: var(--graphite); }
.slide--ink .mono-index, .slide--ink .mono-tag { color: var(--ink-muted); }

.display {
  font-family: 'Newsreader', Georgia, serif;
  font-weight: 400; font-size: calc(88px * var(--type-scale));
  line-height: 1.02; letter-spacing: -0.032em;
  text-wrap: balance; font-variant-numeric: lining-nums tabular-nums;
}
.display--xl { font-size: calc(108px * var(--type-scale)); line-height: 0.96; letter-spacing: -0.038em; }
.display--lg { font-size: calc(82px * var(--type-scale)); line-height: 1.03; letter-spacing: -0.03em; }
.display--md { font-size: calc(70px * var(--type-scale)); line-height: 1.07; letter-spacing: -0.026em; }
.display--sm { font-size: calc(60px * var(--type-scale)); line-height: 1.1; letter-spacing: -0.022em; }
.italic { font-style: italic; }
.accent { color: var(--accent); }
.muted-paper { color: var(--graphite); }
.muted-ink { color: var(--ink-muted); }
.body-copy {
  font-family: 'Newsreader', Georgia, serif;
  font-weight: 400; font-size: calc(34px * var(--type-scale));
  line-height: 1.44; text-wrap: pretty;
}
.body-copy--lg { font-size: calc(38px * var(--type-scale)); line-height: 1.4; }
.body-copy--sm { font-size: calc(30px * var(--type-scale)); line-height: 1.42; }
.caption {
  font-family: 'Newsreader', Georgia, serif;
  font-style: italic; font-size: calc(26px * var(--type-scale)); line-height: 1.35;
}
.slide--paper .caption { color: var(--graphite); }
.slide--ink .caption { color: var(--ink-muted); }

.brand-logo { display: block; flex: none; }
.broken-rule { display: block; width: 100%; height: 22px; flex: none; }
.calibration-edge { display: block; width: 100%; height: 28px; flex: none; }

/* Oculus */
.oculus-box { position: absolute; z-index: 4; pointer-events: none; }
.oculus-window { position: absolute; border-radius: 50%; overflow: hidden; background: var(--ink); }
.oculus-window img { position: absolute; display: block; mix-blend-mode: lighten; }
.oculus-ring { position: relative; display: block; z-index: 3; }

/* Column of Hours — authentic plate-column-top.png (439x641, shaft center 51.1%, shaft width 53.1%) */
.column-of-hours { position: absolute; z-index: 4; pointer-events: none; }
.col-scale { position: absolute; left: -40px; bottom: 16px; display: block; }
.col-capital {
  position: absolute; top: 8px; left: 36px; width: 340px; height: 496px; display: block;
  mix-blend-mode: lighten;
  -webkit-mask-image: linear-gradient(to bottom, rgba(10,10,10,1) 0%, rgba(10,10,10,1) 58%, transparent 88%);
  mask-image: linear-gradient(to bottom, rgba(10,10,10,1) 0%, rgba(10,10,10,1) 58%, transparent 88%);
}
.col-shaft { position: absolute; bottom: 0; left: 0; width: 420px; display: block; }
.col-callouts { position: absolute; left: -178px; top: 150px; z-index: 6; }
.col-tag-1 { position: absolute; left: -322px; top: 184px; font-size: 20px; white-space: nowrap; }
.col-tag-2 { position: absolute; left: -322px; top: 368px; font-size: 20px; white-space: nowrap; color: var(--ink-muted); }

/* Concept 01 — Optical fluted-glass refraction overlay */
.fluted-glass-overlay {
  position: absolute; pointer-events: none; z-index: 5;
  background-image: repeating-linear-gradient(
    90deg,
    rgba(242,241,238,0) 0px,
    rgba(242,241,238,0) 9px,
    rgba(242,241,238,0.42) 10px,
    rgba(10,10,10,0.09) 12px,
    rgba(242,241,238,0) 13px
  );
}
.fluted-glass-overlay--ink {
  background-image: repeating-linear-gradient(
    90deg,
    rgba(10,10,10,0) 0px,
    rgba(10,10,10,0) 10px,
    rgba(10,10,10,0.48) 11px,
    rgba(242,241,238,0.1) 13px,
    rgba(10,10,10,0) 14px
  );
}
.strip-window {
  overflow: hidden; position: relative;
  border-top: 1.5px solid rgba(10,10,10,0.16);
  border-bottom: 1.5px solid rgba(10,10,10,0.16);
}
.strip-window img { position: absolute; display: block; }
`;

function wrapDoc(title, slidesHtml, extraCss = '') {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<link rel="stylesheet" href="../assets/fonts/fonts.css">
<style>${BASE_CSS}${extraCss}</style>
</head>
<body>
${slidesHtml.join('\n\n')}
</body>
</html>
`;
}

// =====================================================================
// POST 01 — CONCEPT: "THE REFRACTED TEMPLE" (Fluted-glass Caryatids + Dictionary Editorial)
// Direct evolution of Attached Image 2
// =====================================================================
const p1Css = `
.p1-dict { position: relative; z-index: 6; margin-top: 96px; max-width: 470px; display: flex; flex-direction: column; gap: 20px; }
.p1-headword { font-family: 'Newsreader', serif; font-weight: 600; font-size: 118px; line-height: 0.94; letter-spacing: -0.04em; }
.p1-temple-cover { position: absolute; right: -44px; bottom: -26px; width: 980px; height: 980px; z-index: 3; pointer-events: none; }
.p1-slit { position: absolute; background: var(--accent); z-index: 6; pointer-events: none; }
.p1-strips { position: absolute; left: 72px; right: 72px; bottom: 86px; height: 540px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 18px; z-index: 4; }
.p1-split-band { position: absolute; left: 0; right: 0; bottom: 0; height: 670px; background: var(--ink); overflow: hidden; z-index: 3; }
.p1-vsplit-right { position: absolute; top: 0; right: 0; bottom: 0; width: 440px; background: var(--ink); overflow: hidden; z-index: 3; }
.p1-ceiling { position: absolute; top: 0; left: 0; right: 0; height: 470px; overflow: hidden; border-bottom: 1.5px solid rgba(242,241,238,0.22); z-index: 3; }
`;

const post01 = [
  // S01 Cover — Dictionary Plate (direct tribute to Attached Image 2!)
  `<section class="slide slide--paper">
  ${GRAIN_SVG}
  <div class="plate-frame"></div>
  <div class="top-bar">
    ${logoSvg('ink', 28)}
    <span class="mono-index">01 / 07</span>
  </div>
  <div class="p1-dict">
    <h1 class="p1-headword">Otium</h1>
    <p class="caption accent" style="font-size:36px;">(Latin, noun)</p>
    <p class="body-copy" style="max-width:390px;margin-top:16px;">Time set free for thought and creation. Not idleness, but room to think deeply.</p>
  </div>
  <img class="p1-temple-cover" data-bleed src="../assets/plate-temple-cutout.png" alt="Classical Erechtheion Caryatid temple portico">
  <div class="fluted-glass-overlay" data-bleed style="right:0;bottom:0;width:620px;height:780px;-webkit-mask-image:linear-gradient(to top,rgba(10,10,10,1) 66%,transparent 100%);mask-image:linear-gradient(to top,rgba(10,10,10,1) 66%,transparent 100%);"></div>
</section>`,

  // S02 — Ink Negative Plate + single vertical refraction slit
  `<section class="slide slide--ink">
  <div class="plate-frame"></div>
  <div class="top-bar">
    ${logoSvg('paper', 28)}
    <span class="mono-index">02 / 07</span>
  </div>
  <div style="position:relative;z-index:6;margin-top:84px;max-width:820px;display:flex;flex-direction:column;gap:28px;">
    <h2 class="display display--lg">The Romans named its opposite <span class="italic">negotium:</span> not-otium.</h2>
    <p class="caption accent" style="font-size:40px;">Business. Busyness.</p>
  </div>
  <img data-bleed src="../assets/plate-temple-ink.png" alt="Inverted classical colonnade" style="position:absolute;right:-60px;bottom:-30px;width:880px;height:880px;z-index:3;">
  <div class="fluted-glass-overlay fluted-glass-overlay--ink" data-bleed style="right:0;bottom:0;width:540px;height:660px;"></div>
  <div class="p1-slit" style="right:290px;bottom:0;width:4px;height:620px;"></div>
</section>`,

  // S03 — Kinetic Repetition Strips (5 vertical fluted windows + 1 Afternoon slit!)
  `<section class="slide slide--paper">
  ${GRAIN_SVG}
  <div class="plate-frame"></div>
  <div class="top-bar">
    ${logoSvg('ink', 28)}
    <span class="mono-index">03 / 07</span>
  </div>
  <div style="position:relative;z-index:6;margin-top:68px;max-width:880px;display:flex;flex-direction:column;gap:24px;">
    <h2 class="display display--lg">Today&rsquo;s <span class="italic">negotium</span> is anything you do on repeat.</h2>
    <p class="body-copy muted-paper" style="max-width:740px;">Every task, every follow-up, every routine decision. In any team, in any industry.</p>
  </div>
  <div class="p1-strips">
    <div class="strip-window" style="margin-top:52px;height:488px;"><img data-bleed src="../assets/plate-temple.png" style="width:920px;left:-380px;top:-400px;"></div>
    <div class="strip-window" style="margin-top:16px;height:524px;"><img data-bleed src="../assets/plate-temple.png" style="width:920px;left:-380px;top:-418px;"></div>
    <div class="strip-window" style="margin-top:38px;height:502px;"><img data-bleed src="../assets/plate-temple.png" style="width:920px;left:-380px;top:-402px;"></div>
    <div class="strip-window" style="margin-top:0px;height:540px;background:#C4512F;border-color:#C4512F;"><img data-bleed src="../assets/plate-temple-cutout.png" style="width:920px;left:-380px;top:-396px;mix-blend-mode:multiply;"></div>
    <div class="strip-window" style="margin-top:46px;height:494px;"><img data-bleed src="../assets/plate-temple.png" style="width:920px;left:-380px;top:-412px;"></div>
  </div>
  <div style="position:absolute;left:72px;right:72px;bottom:38px;z-index:8;">${rulerSvg({ tone: 'ink', progress: 0.34 })}</div>
</section>`,

  // S04 — Horizontal Split Architectural Band
  `<section class="slide slide--paper">
  ${GRAIN_SVG}
  <div class="top-bar">
    ${logoSvg('ink', 28)}
    <span class="mono-index">04 / 07</span>
  </div>
  <div style="position:relative;z-index:6;margin-top:80px;max-width:860px;display:flex;flex-direction:column;gap:28px;">
    <h2 class="display display--lg"><span class="italic">Modern</span> intelligence can carry much of that load.</h2>
    <p class="body-copy italic muted-paper">We build it around the way your business works.</p>
  </div>
  <div class="p1-split-band" data-bleed>
    <img data-bleed src="../assets/plate-temple-ink.png" alt="Wide portico elevation" style="position:absolute;width:1340px;left:-250px;top:-530px;opacity:0.95;">
    <div class="fluted-glass-overlay fluted-glass-overlay--ink" data-bleed style="inset:0;"></div>
    <div class="p1-slit" style="left:718px;top:0;width:5px;height:670px;"></div>
    <div style="position:absolute;left:72px;right:72px;bottom:52px;z-index:8;">${rulerSvg({ tone: 'paper', progress: 0.52 })}</div>
  </div>
</section>`,

  // S05 — Vertical Elevation Split (58% Paper / 42% Ink)
  `<section class="slide slide--paper">
  ${GRAIN_SVG}
  <div class="top-bar">
    ${logoSvg('ink', 28)}
  </div>
  <div style="position:relative;z-index:6;margin-top:260px;max-width:500px;display:flex;flex-direction:column;gap:34px;">
    <h2 class="display display--md">So your people can move from execution.</h2>
    ${brokenRuleSvg('ink', 480, 320)}
    <p class="body-copy body-copy--lg">To <span class="italic accent">judgment, strategy, and creativity.</span></p>
  </div>
  <div class="p1-vsplit-right" data-bleed>
    <span class="mono-index" style="position:absolute;top:72px;right:72px;z-index:12;color:#A8A69F;">05 / 07</span>
    <img data-bleed src="../assets/plate-temple-ink.png" alt="Classical portico columns elevation" style="position:absolute;width:1320px;left:-520px;top:-110px;">
    <div class="fluted-glass-overlay fluted-glass-overlay--ink" data-bleed style="inset:0;"></div>
    <svg width="24" height="1350" viewBox="0 0 24 1350" style="position:absolute;left:0;top:0;z-index:8;" aria-hidden="true">
      ${Array.from({ length: 44 }, (_, i) => {
        const y = i * 31 + 12;
        if (i === 24) return `<rect x="0" y="${y}" width="24" height="4" fill="#C4512F"/>`;
        return `<line x1="0" y1="${y}" x2="${i % 5 === 0 ? 18 : 10}" y2="${y}" stroke="#F2F1EE" stroke-width="1.3" opacity="0.6"/>`;
      }).join('')}
    </svg>
  </div>
  <div style="position:absolute;left:72px;width:490px;bottom:64px;z-index:8;">${rulerSvg({ tone: 'ink', progress: 0.68, width: 490 })}</div>
</section>`,

  // S06 — Entablature Ceiling Crop (literal architectural ceiling with crisp dark header bar!)
  `<section class="slide slide--ink">
  <div class="plate-frame"></div>
  <div class="p1-ceiling" data-bleed style="top:138px;height:410px;border-top:1.5px solid rgba(242,241,238,0.18);">
    <img data-bleed src="../assets/plate-temple-ink.png" alt="Carved marble entablature ceiling" style="position:absolute;width:1440px;left:-320px;top:-530px;opacity:0.9;">
    <div class="fluted-glass-overlay fluted-glass-overlay--ink" data-bleed style="inset:0;"></div>
  </div>
  <div class="top-bar" style="margin-top:0;">
    ${logoSvg('paper', 28)}
    <span class="mono-index">06 / 07</span>
  </div>
  <div style="position:relative;z-index:6;margin-top:520px;max-width:860px;display:flex;flex-direction:column;gap:28px;">
    <div style="width:3px;height:68px;background:#C4512F;"></div>
    <p class="caption" style="font-size:34px;">And it doesn&rsquo;t stop at saving time.</p>
    <h2 class="display display--lg">It&rsquo;s about raising the ceiling on what your business can do.</h2>
  </div>
  <div style="position:absolute;left:72px;right:72px;bottom:68px;z-index:8;">${rulerSvg({ tone: 'paper', progress: 0.84 })}</div>
</section>`,

  // S07 — Payoff Close: Clarity Restored (Oculus)
  `<section class="slide slide--ink">
  <div class="plate-frame"></div>
  <div class="top-bar">
    ${logoSvg('paper', 28)}
    <span class="mono-index">07 / 07</span>
  </div>
  <div style="position:relative;z-index:6;margin-top:110px;max-width:680px;display:flex;flex-direction:column;gap:28px;">
    <h2 class="display display--xl">Take the <span class="italic">neg</span> out.</h2>
    <p class="body-copy muted-ink" style="max-width:540px;">Integrate intelligence. Reclaim your time. Elevate your work.</p>
  </div>
  ${oculusHtml({ size: 520, posStyle: 'right:64px;bottom:146px;', imgZoom: 670, imgTop: -124, imgLeft: -206 })}
  <div class="bottom-bar" style="padding-bottom:14px;">
    <p class="caption">Fig. 01 &mdash; clarity restored.</p>
  </div>
</section>`
];

const post01Alt = [
  'Dictionary-style cover on Paper featuring Otium (Latin, noun) beside a fluted-glass refracted Erechtheion Caryatid temple.',
  'Inverted Ink plate introducing negotium: not-otium, business, busyness beside a vertical refraction slit.',
  'Five vertical fluted-glass strips repeating the Caryatid colonnade with one Afternoon strip breaking the repetition.',
  'Split Paper and Ink architectural band illustrating modern intelligence carrying routine load.',
  'Vertical elevation split between Paper and Ink as people move from execution to judgment, strategy, and creativity.',
  'Inverted marble entablature hanging flush at the top edge as a literal ceiling with headline about raising the ceiling.',
  'Payoff slide on Ink: Take the neg out, beside the clear OTIUM Oculus opening onto the Corinthian capital.'
];

// =====================================================================
// POST 02 — CONCEPT: "THE ANATOMICAL CAD BLUEPRINT" (Dissected Bust + 5 Bespoke SVG Schematics)
// Inspired by technical dissection / Macintosh Case Design moodboard
// =====================================================================
function schematicSvg(kind) {
  const ink = '#0A0A0A', g = '#63635D', r = '#C9C8C4', acc = '#C4512F';
  const grid = `<pattern id="cadgrid" width="36" height="36" patternUnits="userSpaceOnUse">
    <path d="M 36 0 L 0 0 0 36" fill="none" stroke="rgba(10,10,10,0.06)" stroke-width="1"/>
  </pattern><rect width="936" height="440" fill="url(#cadgrid)"/>`;
  if (kind === 1) {
    // Removing repetitive: loop intercepted & rerouted into Afternoon vector
    return `<svg width="936" height="440" viewBox="0 0 936 440" aria-hidden="true">${grid}
      <circle cx="290" cy="220" r="126" fill="none" stroke="${ink}" stroke-width="1.5" stroke-dasharray="6 6"/>
      <circle cx="290" cy="220" r="78" fill="none" stroke="${ink}" stroke-width="2"/>
      <line x1="290" y1="54" x2="290" y2="386" stroke="${r}" stroke-width="1.2"/>
      <line x1="120" y1="220" x2="460" y2="220" stroke="${r}" stroke-width="1.2"/>
      <rect x="282" y="212" width="16" height="16" fill="none" stroke="${ink}" stroke-width="2"/>
      <line x1="368" y1="220" x2="770" y2="220" stroke="${acc}" stroke-width="4"/>
      <circle cx="770" cy="220" r="24" fill="none" stroke="${acc}" stroke-width="2.5"/>
      <circle cx="770" cy="220" r="7" fill="${acc}"/>
      <text x="150" y="66" font-family="JetBrains Mono" font-size="20" fill="${g}" letter-spacing="2">LOOP / REPEAT</text>
      <text x="580" y="186" font-family="JetBrains Mono" font-size="20" fill="${acc}" letter-spacing="2">REROUTED</text>
    </svg>`;
  }
  if (kind === 2) {
    // Living company memory: concentric rings + radiating callouts
    return `<svg width="936" height="440" viewBox="0 0 936 440" aria-hidden="true">${grid}
      <circle cx="468" cy="220" r="168" fill="none" stroke="${r}" stroke-width="1.3"/>
      <circle cx="468" cy="220" r="122" fill="none" stroke="${ink}" stroke-width="1.5" stroke-dasharray="5 5"/>
      <circle cx="468" cy="220" r="74" fill="none" stroke="${ink}" stroke-width="2"/>
      <circle cx="468" cy="220" r="20" fill="${acc}"/>
      <line x1="488" y1="210" x2="720" y2="112" stroke="${ink}" stroke-width="1.4" stroke-dasharray="4 4"/>
      <circle cx="720" cy="112" r="5" fill="${ink}"/>
      <line x1="448" y1="230" x2="210" y2="128" stroke="${ink}" stroke-width="1.4" stroke-dasharray="4 4"/>
      <circle cx="210" cy="128" r="5" fill="${ink}"/>
      <line x1="468" y1="240" x2="680" y2="338" stroke="${acc}" stroke-width="1.6" stroke-dasharray="4 4"/>
      <circle cx="680" cy="338" r="5" fill="${acc}"/>
      <text x="734" y="120" font-family="JetBrains Mono" font-size="20" fill="${ink}" letter-spacing="2">DOCS</text>
      <text x="90" y="136" font-family="JetBrains Mono" font-size="20" fill="${ink}" letter-spacing="2">PRICING</text>
      <text x="694" y="346" font-family="JetBrains Mono" font-size="20" fill="${acc}" letter-spacing="2">PROCEDURES</text>
    </svg>`;
  }
  if (kind === 3) {
    // Always-on responsiveness: 24-hour horological dial borrowing OTIUM ring
    const ticks = Array.from({ length: 24 }, (_, i) => {
      const ang = (i / 24) * Math.PI * 2 - Math.PI / 2;
      const r1 = i % 6 === 0 ? 136 : 146;
      const r2 = 166;
      const x1 = +(468 + r1 * Math.cos(ang)).toFixed(1), y1 = +(220 + r1 * Math.sin(ang)).toFixed(1);
      const x2 = +(468 + r2 * Math.cos(ang)).toFixed(1), y2 = +(220 + r2 * Math.sin(ang)).toFixed(1);
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${i % 6 === 0 ? ink : g}" stroke-width="${i % 6 === 0 ? 2.5 : 1.4}"/>`;
    }).join('');
    return `<svg width="936" height="440" viewBox="0 0 936 440" aria-hidden="true">${grid}
      <circle cx="468" cy="220" r="118" fill="none" stroke="${ink}" stroke-width="18" opacity="0.14"/>
      <path d="M468 102 A118 118 0 0 1 586 220" fill="none" stroke="${acc}" stroke-width="22"/>
      ${ticks}
      <line x1="250" y1="220" x2="686" y2="220" stroke="${r}" stroke-width="1"/>
      <line x1="468" y1="40" x2="468" y2="400" stroke="${r}" stroke-width="1"/>
      <text x="444" y="42" font-family="JetBrains Mono" font-size="20" fill="${ink}" letter-spacing="2">00H</text>
      <text x="660" y="227" font-family="JetBrains Mono" font-size="20" fill="${acc}" letter-spacing="2">ACTIVE</text>
    </svg>`;
  }
  if (kind === 4) {
    // Decisions without wait: scattered nodes -> sharp Afternoon synthesis bar
    const pts = [[120,110],[170,290],[210,160],[250,330],[280,120],[320,250],[150,220],[230,220],[310,340],[350,180],[190,360],[270,190]];
    return `<svg width="936" height="440" viewBox="0 0 936 440" aria-hidden="true">${grid}
      ${pts.map(([x, y]) => `<line x1="${x}" y1="${y}" x2="540" y2="220" stroke="${r}" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="6" fill="none" stroke="${ink}" stroke-width="1.8"/>`).join('')}
      <rect x="528" y="138" width="24" height="164" fill="none" stroke="${ink}" stroke-width="2"/>
      <line x1="552" y1="220" x2="808" y2="220" stroke="${acc}" stroke-width="5"/>
      <circle cx="808" cy="220" r="10" fill="${acc}"/>
      <text x="116" y="72" font-family="JetBrains Mono" font-size="20" fill="${g}" letter-spacing="2">RAW DATA</text>
      <text x="628" y="192" font-family="JetBrains Mono" font-size="20" fill="${acc}" letter-spacing="2">DAILY BRIEF</text>
    </svg>`;
  }
  // 5: Capabilities you didn't have before — ascending architectural steps to Afternoon apex
  return `<svg width="936" height="440" viewBox="0 0 936 440" aria-hidden="true">${grid}
    <rect x="110" y="300" width="150" height="72" fill="none" stroke="${ink}" stroke-width="2"/>
    <rect x="292" y="236" width="150" height="136" fill="none" stroke="${ink}" stroke-width="2"/>
    <rect x="474" y="168" width="150" height="204" fill="none" stroke="${ink}" stroke-width="2"/>
    <rect x="656" y="88" width="150" height="284" fill="${acc}"/>
    <line x1="80" y1="372" x2="850" y2="372" stroke="${ink}" stroke-width="2"/>
    <line x1="656" y1="62" x2="806" y2="62" stroke="${acc}" stroke-width="2" stroke-dasharray="4 4"/>
    <text x="656" y="48" font-family="JetBrains Mono" font-size="20" fill="${acc}" letter-spacing="2">NEW APEX</text>
  </svg>`;
}

// =====================================================================
// POST 02 — CONCEPT: "INSIDE THE PALAZZO" (Continuous 7-Slide Roman Architectural Story)
// S01 (Ink): Clean Architectural Cutaway Deconstruction of a Classical Roman Domed Building w/ 5 Chamber Pins (I–V)
// S02 (Ink): Chamber I Automation — Repeating Roman Arched Colonnade w/ Afternoon Perspective Guide
// S03 (Ink): Chamber II Memory — Charred-Oak Antique Archive w/ Live Vector Roman Numerals (XXIV–XXVII) & Glowing Afternoon Block
// S04 (Ink): Chamber III Response — Midnight Facade w/ One Glowing Afternoon Room + 24H Roman Horological Radar (XII·III·VI·IX)
// S05 (Paper): Chamber IV Decisions — Dawn Breaks on Monumental Roman Travertine Columns + Sunbeam Projection onto Lone Figure
// S06 (Paper): Chamber V Capability — Fluted Roman Travertine Columns & Stairs Ascending into Open Sky + Afternoon Figure
// S07 (Ink): Complete Monument Close — Annotated Woodcut Roman Column of Hours + Completed 5-Chamber Floor-Plan Trace
// =====================================================================
function p2ChamberBar(activeNum, label) {
  const romans = ['I', 'II', 'III', 'IV', 'V'];
  const items = romans.map((rom, idx) => {
    const n = idx + 1;
    const isAct = n === activeNum;
    const isDone = activeNum === 6 || n < activeNum;
    const dotBg = isAct ? '#C4512F' : (isDone ? '#F2F1EE' : 'transparent');
    const dotBd = isAct ? '#C4512F' : (isDone ? '#F2F1EE' : 'rgba(242,241,238,0.34)');
    const txtC = isAct ? '#F2F1EE' : (isDone ? '#F2F1EE' : '#A8A69F');
    const seg = idx < 4
      ? `<span style="flex:1;height:1.5px;background:${(activeNum === 6 || n < activeNum) ? 'rgba(196,81,47,0.72)' : 'rgba(242,241,238,0.22)'};"></span>`
      : '';
    return `<span style="display:inline-flex;align-items:center;gap:7px;">
      <span style="width:9px;height:9px;border-radius:50%;background:${dotBg};border:1.5px solid ${dotBd};display:inline-block;"></span>
      <span data-micro style="font-family:'Newsreader',Georgia,serif;font-style:${isAct ? 'italic' : 'normal'};font-size:19px;line-height:1;color:${txtC};letter-spacing:0.06em;">${rom}</span>
    </span>${seg}`;
  }).join('');
  return `<div style="display:flex;align-items:center;justify-content:space-between;gap:14px;width:100%;">
    <div style="display:flex;align-items:center;gap:10px;width:470px;">${items}</div>
    <span class="mono-tag" style="color:#F2F1EE;">${label}</span>
  </div>`;
}

function p2FooterPlate(activeNum, label, progress) {
  return `<div style="position:absolute;left:0;right:0;bottom:0;height:142px;background:#0A0A0A;z-index:8;display:flex;flex-direction:column;justify-content:flex-end;padding:0 var(--pad) 44px;border-top:1.5px solid rgba(196,81,47,0.55);">
    <div style="display:flex;flex-direction:column;gap:14px;width:100%;">
      ${p2ChamberBar(activeNum, label)}
      ${rulerSvg({ tone: 'paper', progress })}
    </div>
  </div>`;
}

const post02 = [
  // S01 Cover — Clean Deconstructed Roman Domed Building Blueprint Mapping All 5 Chambers (I -> V)
  `<section class="slide slide--ink">
  <img data-bleed src="../assets/plate-p2-cutaway.png" alt="Minimalist luminous architectural cross-section cutaway of a classical Roman domed building on Velvet Ink" style="position:absolute;inset:0;width:1080px;height:1350px;object-fit:cover;z-index:1;pointer-events:none;">
  <!-- 5 Glowing Afternoon Chamber Nodes (I -> V) Mapped Inside the Hand-Drawn Roman Architectural Anatomy -->
  <svg width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0;z-index:5;pointer-events:none;" aria-hidden="true">
    <!-- Continuous dashed Afternoon narrative path ascending through the 5 anatomical chambers -->
    <polyline points="332,1102 510,1063 708,1014 477,757 532,575" fill="none" stroke="#C4512F" stroke-width="2" stroke-dasharray="6 6" opacity="0.88"/>
    <!-- Chamber nodes I..V -->
    ${[
      [332, 1102, 'I'],
      [510, 1063, 'II'],
      [708, 1014, 'III'],
      [477,  757, 'IV'],
      [532,  575, 'V'],
    ].map(([cx, cy, rom]) => `
      <circle cx="${cx}" cy="${cy}" r="30" fill="rgba(10,10,10,0.68)" stroke="#C4512F" stroke-width="1.6"/>
      <circle cx="${cx}" cy="${cy}" r="20" fill="#C4512F"/>
      <text x="${cx}" y="${cy + 7}" text-anchor="middle" font-family="Newsreader, Georgia, serif" font-style="italic" font-size="22" fill="#F2F1EE">${rom}</text>
    `).join('')}
    <!-- Subtle architectural datum ticks flanking the classical ground plinth -->
    <line x1="72" y1="1166" x2="250" y2="1166" stroke="#F2F1EE" stroke-width="1" opacity="0.32"/>
    <line x1="882" y1="1166" x2="1008" y2="1166" stroke="#F2F1EE" stroke-width="1" opacity="0.32"/>
  </svg>
  <div class="plate-frame"></div>
  <div class="top-bar">
    ${logoSvg('paper', 28)}
    <span class="mono-index">01 / 07</span>
  </div>
  <div style="position:relative;z-index:8;margin-top:42px;max-width:860px;display:flex;flex-direction:column;gap:14px;">
    <h1 class="display display--lg">What does custom AI actually look like <span class="italic accent">inside a business?</span></h1>
  </div>
  <div class="bottom-bar" style="flex-direction:column;align-items:stretch;gap:14px;padding-bottom:6px;">
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <p class="caption" style="color:#F2F1EE;">Five chambers inside one bespoke system.</p>
      <span class="mono-index" style="color:#F2F1EE;">SWIPE &rarr;</span>
    </div>
    ${rulerSvg({ tone: 'paper', progress: 0.05 })}
  </div>
</section>`,

  // S02 · Chamber I — Automation: Repeating Classical Roman Arched Colonnade
  `<section class="slide slide--ink">
  <img data-bleed src="../assets/plate-p2-colonnade.png" alt="Repeating classical Roman arched stone colonnade with crisp alternating light bars receding into depth" style="position:absolute;inset:0;width:1080px;height:1350px;object-fit:cover;z-index:1;pointer-events:none;">
  <!-- Afternoon precision floor datum receding down the center of the repeating Roman colonnade into the vanishing portal -->
  <svg width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0;z-index:4;pointer-events:none;" aria-hidden="true">
    <line x1="575" y1="598" x2="520" y2="1172" stroke="#C4512F" stroke-width="2.4" opacity="0.88"/>
    <circle cx="575" cy="598" r="7" fill="#C4512F"/>
    <circle cx="575" cy="598" r="24" fill="none" stroke="#C4512F" stroke-width="1.3" stroke-dasharray="4 5" opacity="0.72"/>
  </svg>
  ${p2FooterPlate(1, 'I // AUTOMATION', 0.20)}
  <div class="plate-frame"></div>
  <div class="top-bar">
    ${logoSvg('paper', 28)}
    <span class="mono-index">02 / 07</span>
  </div>
  <div style="position:relative;z-index:8;margin-top:42px;max-width:860px;display:flex;flex-direction:column;gap:14px;">
    <span class="caption accent" style="font-size:48px;line-height:1;">I.</span>
    <h2 class="display display--md">Removing the <span class="italic">repetitive.</span></h2>
    <p class="body-copy body-copy--sm" style="color:#F2F1EE;max-width:760px;">Systems that handle reporting, data entry, follow-ups, and scheduling&mdash;quietly in the background.</p>
  </div>
</section>`,

  // S03 · Chamber II — Memory: Antique Charred-Oak Archive Drawer w/ Live Vector Roman Numerals (XXIV–XXVII) & Glowing Afternoon File Block!
  `<section class="slide slide--ink">
  <img data-bleed src="../assets/plate-p2-drawer.png" alt="Dark charred-oak classical archive cabinet with one drawer pulled open revealing a glowing Afternoon block" style="position:absolute;inset:0;width:1080px;height:1350px;object-fit:cover;z-index:1;pointer-events:none;">
  <!-- Crisp Live Vector Roman Numerals inlaid to exact 3D brass-plate perspective! -->
  <svg width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0;z-index:5;pointer-events:none;" aria-hidden="true">
    <text x="128" y="874" text-anchor="middle" dominant-baseline="central" transform="rotate(-36 128 874)" font-family="Newsreader, Georgia, serif" font-size="40" letter-spacing="3" fill="#E8E6E0" opacity="0.88">XXIV</text>
    <text x="727" y="810" text-anchor="middle" dominant-baseline="central" transform="rotate(-37.5 727 810)" font-family="Newsreader, Georgia, serif" font-weight="600" font-size="42" letter-spacing="3" fill="#F2F1EE">XXV</text>
    <text x="694" y="478" text-anchor="middle" dominant-baseline="central" transform="rotate(-36.5 694 478)" font-family="Newsreader, Georgia, serif" font-size="33" letter-spacing="2.5" fill="#E8E6E0" opacity="0.82">XXVI</text>
    <text x="906" y="329" text-anchor="middle" dominant-baseline="central" transform="rotate(-37 906 329)" font-family="Newsreader, Georgia, serif" font-size="27" letter-spacing="2" fill="#E8E6E0" opacity="0.62">XXVII</text>
    <text x="397" y="1024" text-anchor="middle" dominant-baseline="central" transform="rotate(-37.5 397 1024)" font-family="JetBrains Mono, monospace" font-size="20" letter-spacing="1.8" fill="#C9C8C4" opacity="0.78">ARCHIVUM</text>
  </svg>
  ${p2FooterPlate(2, 'II // MEMORY', 0.36)}
  <div class="plate-frame"></div>
  <div class="top-bar">
    ${logoSvg('paper', 28)}
    <span class="mono-index">03 / 07</span>
  </div>
  <div style="position:relative;z-index:8;margin-top:42px;max-width:860px;display:flex;flex-direction:column;gap:14px;">
    <span class="caption accent" style="font-size:48px;line-height:1;">II.</span>
    <h2 class="display display--md">A living <span class="italic">company memory.</span></h2>
    <p class="body-copy body-copy--sm" style="color:#F2F1EE;max-width:780px;">Private internal tools built on your documents, pricing, and procedures&mdash;so your team finds answers in seconds, not email threads.</p>
  </div>
</section>`,

  // S04 · Chamber III — Response: Midnight Facade w/ One Glowing Afternoon Room + 24H Roman Horological OTIUM Beacon!
  `<section class="slide slide--ink">
  <img data-bleed src="../assets/plate-p2-window.png" alt="Dark nocturnal building facade where one single room glows warm Afternoon through the night" style="position:absolute;inset:0;width:1080px;height:1350px;object-fit:cover;z-index:1;pointer-events:none;">
  <!-- Meaningful OTIUM Roman Horological 24-Hour Signal Reticle centered directly on the lone awake room (654, 740) -->
  <svg width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0;z-index:5;pointer-events:none;" aria-hidden="true">
    <circle cx="654" cy="740" r="158" fill="none" stroke="#F2F1EE" stroke-width="1.2" opacity="0.34"/>
    <circle cx="654" cy="740" r="236" fill="none" stroke="#F2F1EE" stroke-width="1.1" stroke-dasharray="4 7" opacity="0.28"/>
    <circle cx="654" cy="740" r="322" fill="none" stroke="#C4512F" stroke-width="1" stroke-dasharray="3 9" opacity="0.26"/>
    <!-- Cardinal Roman horological hours (XII · III · VI · IX) framing the 24-hour night watch -->
    <text x="654" y="492" text-anchor="middle" font-family="Newsreader, Georgia, serif" font-size="22" letter-spacing="3" fill="#F2F1EE" opacity="0.72">XII</text>
    <text x="908" y="747" text-anchor="start" font-family="Newsreader, Georgia, serif" font-size="22" letter-spacing="3" fill="#F2F1EE" opacity="0.72">III</text>
    <text x="654" y="1002" text-anchor="middle" font-family="Newsreader, Georgia, serif" font-size="22" letter-spacing="3" fill="#F2F1EE" opacity="0.72">VI</text>
    <text x="400" y="747" text-anchor="end" font-family="Newsreader, Georgia, serif" font-size="22" letter-spacing="3" fill="#F2F1EE" opacity="0.72">IX</text>
  </svg>
  <!-- Official lifted/tilted Afternoon OTIUM wedge arc glowing at 2 o'clock around the lone awake room -->
  ${portalWedgeSvg(654, 740, 158, 31, 59, '#C4512F', 24, 14)}
  ${p2FooterPlate(3, 'III // RESPONSE', 0.52)}
  <div class="plate-frame"></div>
  <div class="top-bar">
    ${logoSvg('paper', 28)}
    <span class="mono-index">04 / 07</span>
  </div>
  <div style="position:relative;z-index:8;margin-top:42px;max-width:860px;display:flex;flex-direction:column;gap:14px;">
    <span class="caption accent" style="font-size:48px;line-height:1;">III.</span>
    <h2 class="display display--md">Always-on <span class="italic">responsiveness.</span></h2>
    <p class="body-copy body-copy--sm" style="color:#F2F1EE;max-width:760px;">Voice and chat systems that qualify leads, answer client questions, and book meetings around the clock.</p>
  </div>
</section>`,

  // S05 · Chamber IV — Decisions: Dawn Breaks on Monumental Roman Travertine Colonnade + Sunbeam Focus onto Lone Figure!
  `<section class="slide slide--paper">
  <img data-bleed src="../assets/plate-p2-decisions.png" alt="Morning sunlight slicing diagonally through monumental Roman travertine columns onto a lone walking figure" style="position:absolute;inset:0;width:1080px;height:1350px;object-fit:cover;z-index:1;pointer-events:none;">
  <!-- Clean Afternoon architectural sunbeam vector & focus reticle locking onto the lone figure striding into morning clarity -->
  <svg width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0;z-index:4;pointer-events:none;" aria-hidden="true">
    <line x1="72" y1="908" x2="452" y2="908" stroke="#C4512F" stroke-width="1.4" opacity="0.65"/>
    <circle cx="515" cy="908" r="62" fill="none" stroke="#C4512F" stroke-width="1.5" stroke-dasharray="5 5" opacity="0.72"/>
    <circle cx="72" cy="908" r="4" fill="#C4512F"/>
  </svg>
  ${p2FooterPlate(4, 'IV // DECISIONS', 0.68)}
  <div class="plate-frame"></div>
  <div class="top-bar">
    ${logoSvg('ink', 28)}
    <span class="mono-index">05 / 07</span>
  </div>
  <div style="position:relative;z-index:8;margin-top:42px;max-width:860px;display:flex;flex-direction:column;gap:14px;">
    <span class="caption accent" style="font-size:48px;line-height:1;">IV.</span>
    <h2 class="display display--md">Decisions <span class="italic accent">without the wait.</span></h2>
    <p class="body-copy body-copy--sm" style="color:#0A0A0A;max-width:780px;">Intelligence that turns messy spreadsheets, invoices, and operational data into clear daily summaries.</p>
  </div>
</section>`,

  // S06 · Chamber V — Capability: Towering Fluted Roman Travertine Columns & Steps Climbing into Open Sky + Afternoon Figure!
  `<section class="slide slide--paper">
  <img data-bleed src="../assets/plate-p2-capability.png" alt="Towering fluted Roman travertine columns beside stone stairs ascending into bright sky with a lone figure in Afternoon terracotta at the crest" style="position:absolute;inset:0;width:1080px;height:1350px;object-fit:cover;z-index:1;pointer-events:none;">
  <!-- Whisper-fine vertical Afternoon elevation line rising from the summit figure toward the open horizon -->
  <svg width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0;z-index:4;pointer-events:none;" aria-hidden="true">
    <line x1="308" y1="564" x2="308" y2="812" stroke="#C4512F" stroke-width="1.3" stroke-dasharray="4 6" opacity="0.65"/>
    <circle cx="308" cy="564" r="4.5" fill="#C4512F"/>
    <line x1="72" y1="896" x2="262" y2="896" stroke="#C4512F" stroke-width="1.3" opacity="0.55"/>
  </svg>
  ${p2FooterPlate(5, 'V // CAPABILITY', 0.84)}
  <div class="plate-frame"></div>
  <div class="top-bar">
    ${logoSvg('ink', 28)}
    <span class="mono-index">06 / 07</span>
  </div>
  <div style="position:relative;z-index:8;margin-top:42px;max-width:860px;display:flex;flex-direction:column;gap:14px;">
    <span class="caption accent" style="font-size:48px;line-height:1;">V.</span>
    <h2 class="display display--md">Capabilities you <span class="italic accent">didn&rsquo;t have before.</span></h2>
    <p class="body-copy body-copy--sm" style="color:#0A0A0A;max-width:780px;">Custom AI software that unlocks faster delivery, deeper personalization, and new services your competitors can&rsquo;t match.</p>
  </div>
</section>`,

  // S07 Payoff Close — Annotated Woodcut Fluted Roman Column of Hours (Completing All 5 Chambers!)
  `<section class="slide slide--ink">
  <div class="plate-frame"></div>
  <div class="top-bar">
    ${logoSvg('paper', 28)}
    <span class="mono-index">07 / 07</span>
  </div>
  <div style="position:relative;z-index:8;margin-top:106px;max-width:490px;display:flex;flex-direction:column;gap:28px;">
    <h2 class="display display--md">No rigid templates.<br>No generic<br>subscriptions.</h2>
    <p class="caption" style="font-size:34px;color:#F2F1EE;">Built around the shape of your business.</p>
    <div style="width:200px;height:1.5px;background:rgba(242,241,238,0.28);position:relative;"><span style="position:absolute;left:0;top:-8px;width:3px;height:18px;background:#C4512F;"></span></div>
    <p class="body-copy body-copy--sm muted-ink">Integrate intelligence.<br>Reclaim your time.<br>Elevate your work.</p>
  </div>
  ${columnOfHoursHtml({ height: 810, shaftHeight: 420, accentFlute: 4, callouts: true, posStyle: 'right:88px;bottom:146px;' })}
  <div class="bottom-bar" style="flex-direction:column;align-items:stretch;gap:14px;padding-bottom:6px;">
    ${p2ChamberBar(6, 'COMPLETE SYSTEM')}
    ${rulerSvg({ tone: 'paper', accentX: 734 })}
  </div>
</section>`
];

const post02Alt = [
  'Minimalist luminous cross-section cutaway of a classical Roman domed building on Velvet Ink mapping all five internal AI chambers (I through V) in Afternoon.',
  'Chamber I Automation: repeating classical Roman stone arches with alternating sunlit floor bars guided by one crisp Afternoon floor datum.',
  'Chamber II Memory: dark charred-oak antique archive cabinet inlaid with Roman numerals XXIV to XXVII, with drawer XXV pulled open revealing a glowing Afternoon block.',
  'Chamber III Response: dark nocturnal building grid where one single room glows warm Afternoon, surrounded by a 24-hour Roman horological OTIUM radar reticle.',
  'Chamber IV Decisions: dawn sunlight slicing diagonally across monumental Roman travertine columns onto a lone walking figure.',
  'Chamber V Capability: towering fluted Roman travertine columns beside stone stairs ascending into open Paper sky with a solitary Afternoon-robed figure at the summit.',
  'Complete system close on Velvet Ink featuring the annotated woodcut fluted Roman Column of Hours above the completed five-chamber architectural trace.'
];

// =====================================================================
// POST 03 — CONCEPT: "ROMAN ANTIQUITY x VINTAGE TECH" (6 Varied Grounds & Layouts)
// S01 Cover: Roman Corinthian Capital + Afternoon Ring (Paper + Plate Frame)
// S02 Fit: Precision Interlocking Clockwork Gears — 1 Afternoon OTIUM Gear Meshed In (Paper + Swiss Terracotta Drafting Grid)
// S03 Elevate: Full-Bleed OTIUM Supersonic Jet climbing diagonally (Full-Bleed Analog Film)
// S04 Simplify: Solitary Brutalist Cast-Steel Wall Toggle Switch w/ Afternoon Lever (Full-Bleed Textured Roman Plaster Paper)
// S05 Privacy: Vintage Chrome Padlock spelling O-T-I-U-M (Paper / Halftone-Ink Split Horizon)
// S06 Craft: Full-Bleed Roman Pantheon Coffered Dome + Official OTIUM Oculus Lock-On (Architectural Chiaroscuro Monument)
// =====================================================================
function padlockDrumHtml() {
  const cols = [
    { top: 'N', mid: 'O', bot: 'P' },
    { top: 'S', mid: 'T', bot: 'U' },
    { top: 'H', mid: 'I', bot: 'J' },
    { top: 'T', mid: 'U', bot: 'V' },
    { top: 'L', mid: 'M', bot: 'N', flange: true },
  ];
  return `<div class="lock-drums" style="position:absolute;left:204px;top:312px;width:295px;height:300px;display:grid;grid-template-columns:repeat(5,1fr);gap:2px;background:#0A0A0A;padding:0 2px;z-index:2;border-radius:4px;overflow:visible;">
    ${cols.map((c) => `<div style="position:relative;height:100%;background:linear-gradient(to bottom,#4A1B0E 0%,#9A391E 16%,#C4512F 38%,#D45D3A 50%,#C4512F 64%,#7C2C16 86%,#381208 100%);display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:18px 0 22px;box-shadow:inset 2px 0 3px rgba(242,241,238,0.22),inset -2px 0 4px rgba(10,10,10,0.45);">
      ${c.flange ? `<div style="position:absolute;top:-36px;left:0;right:0;height:38px;background:linear-gradient(to right,#8C331A,#C4512F 45%,#9E3B1E);border-radius:4px 4px 0 0;"></div>` : ''}
      <span data-micro style="font-family:'JetBrains Mono',monospace;font-weight:700;font-size:28px;line-height:1;color:rgba(242,241,238,0.45);transform:scaleY(0.72);">${c.top}</span>
      <span style="font-family:'JetBrains Mono',monospace;font-weight:700;font-size:46px;line-height:1;color:#F2F1EE;text-shadow:0 2px 4px rgba(10,10,10,0.45);">${c.mid}</span>
      <span data-micro style="font-family:'JetBrains Mono',monospace;font-weight:700;font-size:28px;line-height:1;color:rgba(242,241,238,0.45);transform:scaleY(0.72);">${c.bot}</span>
    </div>`).join('')}
  </div>`;
}

const post03 = [
  // S01 Cover — Exact Bottom-Left Emerging Ring + Pillar Interlock (Main Ring Behind, Pillar Middle, Disconnected Wedge Above Pillar!)
  (() => {
    const { ringD, wedgeD } = ringPaths(254, 306, 212);
    return `<section class="slide slide--paper">
  ${GRAIN_SVG}
  <div class="plate-frame"></div>
  <div class="top-bar">
    ${logoSvg('ink', 28)}
    <span class="mono-index">01 / 06</span>
  </div>
  <div style="position:relative;z-index:9;margin-top:46px;max-width:880px;display:flex;flex-direction:column;gap:14px;">
    <h1 class="display display--lg">Five things we <span class="italic accent">believe</span><br>about AI.</h1>
  </div>
  <!-- Layer 1 (Back, z-index 3): Main Afternoon O-ring emerging from left & bottom borders -->
  <svg data-bleed width="1360" height="1360" viewBox="0 0 560 560" style="position:absolute;left:-192px;top:227px;z-index:3;pointer-events:none;" aria-hidden="true">
    <path fill="#C4512F" d="${ringD}"/>
  </svg>
  <!-- Layer 2 (Middle, z-index 5): Original OTIUM woodcut Corinthian capital anchored bottom-left -->
  <img data-bleed src="../assets/plate-capital-cutout.png" alt="Original OTIUM woodcut Corinthian capital emerging from the bottom-left inside the Afternoon ring" style="position:absolute;left:-40px;top:570px;width:915px;height:932px;z-index:5;pointer-events:none;">
  <!-- Layer 3 (Front, z-index 7): Disconnected Afternoon wedge overlapping ABOVE the top-right corner of the pillar -->
  <svg data-bleed width="1360" height="1360" viewBox="0 0 560 560" style="position:absolute;left:-192px;top:227px;z-index:7;pointer-events:none;" aria-hidden="true">
    <path fill="#C4512F" d="${wedgeD}"/>
  </svg>
</section>`;
  })(),

  // S02 — Belief 01 (FIT): Interlocking Machined Steel Clockwork Gears + One Anodized Afternoon OTIUM Gear Meshed In!
  `<section class="slide slide--paper">
  ${GRAIN_SVG}
  <!-- Swiss terracotta architectural drafting grid (visible cleanly through the machined steel gear holes) -->
  <div style="position:absolute;inset:24px;background-image:linear-gradient(to right,rgba(196,81,47,0.14) 1px,transparent 1px),linear-gradient(to bottom,rgba(196,81,47,0.14) 1px,transparent 1px);background-size:64px 64px;z-index:1;pointer-events:none;"></div>
  <div class="plate-frame"></div>
  <div class="top-bar">
    ${logoSvg('ink', 28)}
    <span class="mono-index">02 / 06</span>
  </div>
  <div style="position:relative;z-index:8;margin-top:46px;max-width:860px;display:flex;flex-direction:column;gap:14px;">
    <span class="caption accent" style="font-size:52px;line-height:1;">01.</span>
    <h2 class="display display--md">It should <span class="italic accent">fit your workflow</span>&mdash;not force your team to rebuild everything from scratch.</h2>
  </div>
  <!-- Pixel-exact horological pitch circles & mechanical axis network aligned to all 4 gears -->
  <svg width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0;z-index:3;pointer-events:none;" aria-hidden="true">
    <!-- Existing workflow pitch circles (Ink dashed) -->
    <circle cx="275.3" cy="798.8" r="154" fill="none" stroke="#0A0A0A" stroke-width="1.2" stroke-dasharray="5 6" opacity="0.24"/>
    <circle cx="697.8" cy="824.2" r="268" fill="none" stroke="#0A0A0A" stroke-width="1.2" stroke-dasharray="5 6" opacity="0.24"/>
    <circle cx="426.2" cy="646.8" r="60" fill="none" stroke="#0A0A0A" stroke-width="1" stroke-dasharray="4 5" opacity="0.22"/>
    <!-- Mechanical drive axis lines linking Gear 0 -> OTIUM Gear 2 -> Gear 3 -->
    <line x1="275.3" y1="798.8" x2="385.9" y2="1036.5" stroke="#C4512F" stroke-width="1.4" stroke-dasharray="5 5" opacity="0.7"/>
    <line x1="385.9" y1="1036.5" x2="697.8" y2="824.2" stroke="#C4512F" stroke-width="1.4" stroke-dasharray="5 5" opacity="0.7"/>
    <!-- OTIUM Afternoon bridging gear outer engagement halo -->
    <circle cx="385.9" cy="1036.5" r="134" fill="none" stroke="#C4512F" stroke-width="1.6" stroke-dasharray="7 5" opacity="0.72"/>
    <!-- Horizontal architectural datum hairline locking onto the bridging gear -->
    <line x1="72" y1="1036.5" x2="252" y2="1036.5" stroke="#C4512F" stroke-width="1.4" opacity="0.62"/>
    <circle cx="72" cy="1036.5" r="4.5" fill="#C4512F"/>
  </svg>
  <!-- Four precision machined clockwork gears (1700x1200 -> 900x635.3): 3 archival Ink steel + 1 anodized Afternoon OTIUM bridging gear -->
  <img src="../assets/plate-gears-otium.png" alt="Precision machined interlocking clockwork gears with one anodized Afternoon gear seamlessly meshing into existing steel gears" style="position:absolute;left:90px;bottom:178px;width:900px;height:635.3px;z-index:5;pointer-events:none;filter:drop-shadow(0 18px 26px rgba(10,10,10,0.16));">
  <div class="bottom-bar" style="flex-direction:column;align-items:stretch;gap:14px;padding-bottom:6px;">
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <span class="mono-tag">01 // WORKFLOW</span>
      <span class="caption">Drops into the machinery you already run.</span>
    </div>
    ${rulerSvg({ tone: 'ink', progress: 0.22 })}
  </div>
</section>`,

  // S03 — Belief 02 (ELEVATION): Full-Bleed Vintage Supersonic Jet Re-Graded Strictly to OTIUM Ink / Paper / Afternoon!
  `<section class="slide slide--ink">
  <!-- Full-bleed high-speed atmospheric film background adapted strictly to OTIUM palette -->
  <img data-bleed src="../assets/plate-jet-otium.png" alt="Supersonic jet climbing diagonally through Ink, Paper, and Afternoon atmospheric contrails" style="position:absolute;inset:0;width:1080px;height:1350px;object-fit:cover;object-position:center 55%;z-index:1;pointer-events:none;">
  <!-- Subtle dark vignette at very top-right only to guarantee 15:1+ contrast for typography -->
  <div style="position:absolute;inset:0;background:radial-gradient(ellipse at 78% 22%,rgba(10,10,10,0.55) 0%,rgba(10,10,10,0) 62%),linear-gradient(to top,rgba(10,10,10,0.72) 0%,rgba(10,10,10,0) 24%);z-index:2;pointer-events:none;"></div>
  <div class="plate-frame"></div>
  <div class="top-bar">
    ${logoSvg('paper', 28)}
    <span class="mono-index">03 / 06</span>
  </div>
  <!-- Right-aligned editorial lockup floating in the clean deep-Ink stratosphere for kinetic altitude tension -->
  <div style="position:relative;z-index:8;margin-top:64px;margin-left:auto;max-width:740px;text-align:right;display:flex;flex-direction:column;align-items:flex-end;gap:16px;">
    <span class="caption accent" style="font-size:52px;line-height:1;">02.</span>
    <h2 class="display display--md">It should <span class="italic">elevate your people,</span> not bury them under five more tools to manage.</h2>
  </div>
  <div class="bottom-bar" style="flex-direction:column;align-items:stretch;gap:14px;padding-bottom:6px;">
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <span class="mono-tag" style="color:#F2F1EE;">02 // ELEVATION</span>
      <span class="caption" style="color:#F2F1EE;">Built for altitude, not drag.</span>
    </div>
    ${rulerSvg({ tone: 'paper', progress: 0.44 })}
  </div>
</section>`,

  // S04 — Belief 03 (SIMPLICITY): Full-Bleed Textured Roman Plaster Paper Wall + Solitary Cast-Steel Toggle Switch w/ Afternoon Lever!
  `<section class="slide slide--paper">
  <!-- Full-bleed seamless textured Paper lime-plaster wall with solitary dark architectural steel switch & Afternoon toggle lever -->
  <img data-bleed src="../assets/plate-switch-otium.png" alt="Solitary heavy cast-steel vintage wall toggle switch with an Afternoon terracotta lever on a bare plaster wall" style="position:absolute;inset:0;width:1080px;height:1350px;object-fit:cover;z-index:1;pointer-events:none;">
  <!-- Whisper-quiet IEC binary architectural index (I in Afternoon above, O in Graphite below) aligned cleanly to switch center -->
  <svg width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0;z-index:4;pointer-events:none;" aria-hidden="true">
    <line x1="538" y1="504" x2="538" y2="536" stroke="#C4512F" stroke-width="3"/>
    <circle cx="538" cy="1082" r="11" fill="none" stroke="#63635D" stroke-width="2" opacity="0.72"/>
  </svg>
  <div class="plate-frame"></div>
  <div class="top-bar">
    ${logoSvg('ink', 28)}
    <span class="mono-index">04 / 06</span>
  </div>
  <div style="position:relative;z-index:8;margin-top:46px;max-width:860px;display:flex;flex-direction:column;gap:14px;">
    <span class="caption accent" style="font-size:52px;line-height:1;">03.</span>
    <h2 class="display display--md">If a simpler solution works better than AI, <span class="italic accent">we will tell you.</span></h2>
  </div>
  <div class="bottom-bar" style="flex-direction:column;align-items:stretch;gap:14px;padding-bottom:6px;">
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <span class="mono-tag">03 // SUBTRACTION</span>
      <span class="caption">Sometimes a switch beats a model.</span>
    </div>
    ${rulerSvg({ tone: 'ink', progress: 0.64 })}
  </div>
</section>`,

  // S05 — Belief 04 (PRIVACY): Vintage Chrome Combination Padlock Spelling O-T-I-U-M Over Split Paper / Halftone-Ink Horizon!
  `<section class="slide slide--paper">
  ${GRAIN_SVG}
  <!-- Lower half deep Ink vault horizon textured with coarse risograph halftone dots (Cosmos retro_5 inspired) -->
  <div style="position:absolute;left:0;right:0;bottom:0;height:600px;background-color:#0A0A0A;background-image:radial-gradient(rgba(242,241,238,0.14) 1.5px,transparent 1.5px);background-size:12px 12px;border-top:2px solid #C4512F;z-index:1;display:flex;flex-direction:column;justify-content:flex-end;padding:0 var(--pad) var(--pad);">
    <div class="bottom-bar" style="flex-direction:column;align-items:stretch;gap:14px;padding-bottom:6px;margin-top:0;">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span class="mono-tag" style="color:#A8A69F;">04 // SOVEREIGNTY</span>
        <span class="caption" style="color:#A8A69F;">Locked under your own key.</span>
      </div>
      ${rulerSvg({ tone: 'paper', progress: 0.82 })}
    </div>
  </div>
  <div class="plate-frame"></div>
  <div class="top-bar">
    ${logoSvg('ink', 28)}
    <span class="mono-index">05 / 06</span>
  </div>
  <div style="position:relative;z-index:8;margin-top:44px;max-width:860px;display:flex;flex-direction:column;gap:14px;">
    <span class="caption accent" style="font-size:52px;line-height:1;">04.</span>
    <h2 class="display display--md">Your company data <span class="italic accent">stays yours</span>&mdash;private, secure, and under your control.</h2>
  </div>
  <!-- Monumental vintage monochrome chrome padlock (650x656) straddling the Paper/Ink horizon with live O-T-I-U-M Afternoon dials! -->
  <div style="position:absolute;left:50%;transform:translateX(-50%);bottom:164px;width:650px;height:656px;z-index:5;">
    ${padlockDrumHtml()}
    <img src="../assets/plate-padlock-otium.png" alt="Vintage chrome steel combination padlock locked on OTIUM" style="position:relative;z-index:4;width:650px;height:656px;display:block;pointer-events:none;">
  </div>
</section>`,

  // S06 — Belief 05 (BETTER WORK): Full-Bleed Roman Pantheon Coffered Dome + Official OTIUM Oculus Concentric Lock-On!
  `<section class="slide slide--ink">
  <!-- Full-bleed Pantheon coffered dome re-graded to Velvet Ink, archival stone & subtle Afternoon coffer sunlight -->
  <img data-bleed src="../assets/plate-pantheon-otium.png" alt="Roman Pantheon coffered stone dome looking up into a radiant circular oculus casting an Afternoon light beam" style="position:absolute;inset:0;width:1080px;height:1350px;object-fit:cover;z-index:1;pointer-events:none;">
  <!-- Subtle architectural meridian hairlines converging on the Pantheon Oculus (540, 770.5) -->
  <svg width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0;z-index:3;pointer-events:none;" aria-hidden="true">
    <circle cx="540" cy="770.5" r="196" fill="none" stroke="#F2F1EE" stroke-width="1" stroke-dasharray="4 7" opacity="0.32"/>
    <line x1="540" y1="430" x2="540" y2="635" stroke="#F2F1EE" stroke-width="1" opacity="0.24"/>
    <line x1="540" y1="905" x2="540" y2="1150" stroke="#F2F1EE" stroke-width="1" opacity="0.24"/>
  </svg>
  <!-- Official OTIUM Returned-Hour Ring locked concentrically around the glowing Roman Pantheon Oculus (center 540, 770.5; inner hole dia 144px) -->
  <div style="position:absolute;left:391px;top:592px;width:330px;height:330px;z-index:5;pointer-events:none;filter:drop-shadow(0 10px 28px rgba(10,10,10,0.65));">
    ${ringSvg({ size: 330, color: '#F2F1EE', wedgeColor: '#C4512F', R: 212 })}
  </div>
  <div class="plate-frame"></div>
  <div class="top-bar">
    ${logoSvg('paper', 28)}
    <span class="mono-index">06 / 06</span>
  </div>
  <div style="position:relative;z-index:8;margin-top:46px;max-width:860px;display:flex;flex-direction:column;gap:14px;">
    <span class="caption accent" style="font-size:52px;line-height:1;">05.</span>
    <h2 class="display display--lg">The goal isn&rsquo;t more busyness. <span class="italic">It&rsquo;s better work.</span></h2>
  </div>
  <div class="bottom-bar" style="flex-direction:column;align-items:stretch;gap:14px;padding-bottom:6px;">
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <span class="mono-tag" style="color:#F2F1EE;">05 // CRAFT</span>
      <span class="caption" style="color:#F2F1EE;">Time set free for what matters. &mdash; Otium</span>
    </div>
    ${rulerSvg({ tone: 'paper', progress: 1.0 })}
  </div>
</section>`,

  // S07 — Bonus Single-Post Manifesto Card (Strictly Symmetrical Footer)
  `<section class="slide slide--paper">
  ${GRAIN_SVG}
  <div class="plate-frame"></div>
  <div class="top-bar">
    ${logoSvg('ink', 28)}
    <span class="mono-index">SINGLE POST</span>
  </div>
  <div style="position:relative;z-index:8;margin-top:62px;display:flex;flex-direction:column;gap:28px;max-width:860px;">
    <h2 class="display display--sm">Five things we believe about AI.</h2>
    ${brokenRuleSvg('ink')}
    <div style="display:flex;flex-direction:column;gap:28px;margin-top:8px;">
      <div style="display:grid;grid-template-columns:68px 1fr;gap:12px;align-items:baseline;"><span class="mono-tag">01</span><p class="body-copy body-copy--sm">Fit your workflow&mdash;never force a rebuild from scratch.</p></div>
      <div style="display:grid;grid-template-columns:68px 1fr;gap:12px;align-items:baseline;"><span class="mono-tag">02</span><p class="body-copy body-copy--sm">Elevate your people&mdash;never add five more tools.</p></div>
      <div style="display:grid;grid-template-columns:68px 1fr;gap:12px;align-items:baseline;"><span class="mono-tag">03</span><p class="body-copy body-copy--sm">If a simpler tool beats AI, we will tell you.</p></div>
      <div style="display:grid;grid-template-columns:68px 1fr;gap:12px;align-items:baseline;"><span class="mono-tag">04</span><p class="body-copy body-copy--sm">Your company data stays private and yours.</p></div>
      <div style="display:grid;grid-template-columns:68px 1fr;gap:12px;align-items:baseline;"><span class="mono-tag">05</span><p class="body-copy body-copy--sm">The goal isn&rsquo;t more busyness. <span class="italic">It&rsquo;s better work.</span></p></div>
    </div>
  </div>
  <div style="position:relative;z-index:8;margin-top:auto;display:flex;flex-direction:column;gap:26px;padding-bottom:8px;">
    <div style="display:flex;align-items:center;gap:24px;width:100%;">
      <div style="flex:1;height:1.5px;background:#C9C8C4;"></div>
      ${ringSvg({ size: 52, color: '#0A0A0A', wedgeColor: '#C4512F' })}
      <div style="flex:1;height:1.5px;background:#C9C8C4;"></div>
    </div>
    ${rulerSvg({ tone: 'ink', progress: 0.5 })}
  </div>
</section>`
];

const post03Alt = [
  'Symmetrical Paper cover inside a hairline Plate Frame: centered woodcut Corinthian capital rising over a colossal Afternoon OTIUM ring.',
  'Belief 01 Workflow: four interlocking precision-machined clockwork gears on a Swiss terracotta drafting grid, with one anodized Afternoon OTIUM gear seamlessly bridging the existing steel gears.',
  'Belief 02 Elevation: full-bleed high-speed supersonic jet climbing diagonally through Ink, Paper, and Afternoon atmospheric contrails.',
  'Belief 03 Subtraction: solitary heavy cast-steel architectural wall toggle switch with an Afternoon terracotta lever mounted on a bare Paper lime-plaster wall.',
  'Belief 04 Sovereignty: heavy vintage monochrome chrome padlock with Afternoon combination dials spelling O-T-I-U-M straddling a Paper and halftone Ink split.',
  'Belief 05 Craft: full-bleed Roman Pantheon coffered dome graded to Ink, archival stone, and Afternoon sunlight, with the official OTIUM Returned-Hour ring locked concentrically around the glowing Oculus.',
  'Single-post manifesto card listing all five beliefs above a symmetrical Returned-Hour divider and Calibration Edge.'
];

// =====================================================================
// POST 04 — CONCEPT: "THE PANORAMIC TRAJECTORY" (Continuous 7-Rail Swipe Ribbon)
// Rail 1 (y=928; peaking at y=803 on S03) is the Afternoon rail, MERGING directly into the lifted Afternoon wedge of the O!
// =====================================================================
const RAIL_YS = [904, 928, 952, 976, 1000, 1024, 1048];
const AFTERNOON_RAIL_IDX = 1; // y = 928 — exact horizontal centerline of the lifted Afternoon wedge!

function railLines(x1, x2, tone = 'ink') {
  const c = tone === 'paper' ? '#F2F1EE' : '#0A0A0A';
  return RAIL_YS.map((y, i) => {
    const isAcc = i === AFTERNOON_RAIL_IDX;
    return `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${isAcc ? '#C4512F' : c}" stroke-width="${isAcc ? 14 : 11}" ${!isAcc ? 'opacity="0.92"' : ''}/>`;
  }).join('\n  ');
}

// Inline official O-ring in 1080x1350 SVG space (R=70, r=40.4 -> lifted+tilted wedge centroid lands at cx+49.4, cy-49.6)
// For cy=977.5 -> wedge centroid Y = 927.9 (exact merge into y=928 rail!); for cy=852.5 -> wedge centroid Y = 802.9 (exact merge into y=803 peak!)
function inlinePanoramicRing(cx, cy, { R = 70, bgFill = '#F2F1EE', ringFill = '#0A0A0A' } = {}) {
  const r = R * 0.577;
  const { ringD, wedgeD } = ringPaths(cx, cy, R, r);
  return `<circle cx="${cx}" cy="${cy}" r="${(r + 10).toFixed(1)}" fill="${bgFill}"/>
  <path fill="${ringFill}" d="${ringD}"/>
  <path fill="#C4512F" d="${wedgeD}"/>`;
}

const post04 = [
  // S01 Cover — Heroic Method Monolith
  `<section class="slide slide--ink">
  <div data-bleed style="position:absolute;left:-200px;top:-160px;opacity:0.06;z-index:1;pointer-events:none;">
    ${ringSvg({ size: 820, color: '#F2F1EE', wedgeColor: '#F2F1EE', shift: 24 })}
  </div>
  <div data-bleed style="position:absolute;right:-260px;bottom:-220px;opacity:0.06;z-index:1;pointer-events:none;">
    ${ringSvg({ size: 780, color: '#F2F1EE', wedgeColor: '#F2F1EE', shift: 24 })}
  </div>
  <div class="top-bar">
    ${logoSvg('paper', 28)}
    <span class="mono-index">METHOD &mdash; 01 / 06</span>
  </div>
  <img src="../assets/plate-bust-cutout.png" alt="Classical marble bust" style="position:absolute;left:50%;transform:translateX(-50%);top:150px;width:700px;height:700px;z-index:3;">
  <div style="position:relative;z-index:8;margin-top:auto;margin-bottom:44px;display:flex;flex-direction:column;gap:28px;">
    <h1 class="display display--lg" style="max-width:860px;">We start with your business, <span class="italic">not with a model.</span></h1>
    <div style="display:flex;justify-content:space-between;align-items:center;border-top:1.5px solid rgba(242,241,238,0.22);padding-top:20px;">
      <span class="caption">Four phases, one continuous system.</span>
      <span class="mono-index">SWIPE</span>
    </div>
  </div>
</section>`,

  // S02 — 01. Understand (The Launch: Afternoon wedge at (374, 928) merges seamlessly into Afternoon rail y=928!)
  `<section class="slide slide--paper">
  ${GRAIN_SVG}
  <div class="top-bar">
    ${logoSvg('ink', 28)}
    <span class="mono-index">02 / 06</span>
  </div>
  <div style="position:relative;z-index:8;margin-top:110px;max-width:820px;display:flex;flex-direction:column;gap:28px;">
    <h2 class="display display--xl"><span class="accent italic">01.</span> Understand.</h2>
    <p class="body-copy body-copy--lg">We look at how your operation actually runs&mdash;where time leaks, where bottlenecks sit, and where growth is capped.</p>
  </div>
  <svg data-bleed width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0;z-index:5;pointer-events:none;" aria-hidden="true">
    ${RAIL_YS.map((y, i) => {
      if (i === AFTERNOON_RAIL_IDX) return '';
      // Start each black rail cleanly at the black ring's right perimeter (never crossing the hollow center or orange wedge)
      const dy = y - 976;
      const sx = i === 0 ? 318 : Math.round(318 + Math.sqrt(Math.max(0, 64 * 64 - dy * dy)));
      return `<line x1="${sx}" y1="${y}" x2="1080" y2="${y}" stroke="#0A0A0A" stroke-width="11" opacity="0.92"/>`;
    }).join('\n    ')}
    ${inlinePanoramicRing(318, 977.5)}
    <!-- Orange rail emerges directly & seamlessly from the disconnected tilted Afternoon wedge at (367, 928) -->
    <line x1="364" y1="928" x2="1080" y2="928" stroke="#C4512F" stroke-width="14"/>
  </svg>
  <img data-bleed src="../assets/plate-bust-cutout.png" alt="Bust launching the returned hour ring" style="position:absolute;left:-150px;bottom:-40px;width:540px;height:540px;z-index:4;">
  <div style="position:relative;z-index:8;margin-top:auto;">${rulerSvg({ tone: 'ink', progress: 0.28 })}</div>
</section>`,

  // S03 — 02. Architect (The Arc: Afternoon wedge at (540, 803) sits DEAD-ON the peak of the Afternoon curve!)
  `<section class="slide slide--paper">
  ${GRAIN_SVG}
  <div class="top-bar">
    ${logoSvg('ink', 28)}
    <span class="mono-index">03 / 06</span>
  </div>
  <div style="position:relative;z-index:8;margin-top:110px;max-width:840px;display:flex;flex-direction:column;gap:28px;">
    <h2 class="display display--xl"><span class="accent italic">02.</span> Architect.</h2>
    <p class="body-copy body-copy--lg">We map where AI creates measurable leverage&mdash;and ignore the shiny distractions that don&rsquo;t move the needle.</p>
  </div>
  <svg data-bleed width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0;z-index:5;pointer-events:none;" aria-hidden="true">
    <!-- All 7 rails curve smoothly across (orange rail #1 drawn behind the black ring so it NEVER crosses the black arc or hollow center) -->
    ${RAIL_YS.map((y, i) => {
      const isAcc = i === AFTERNOON_RAIL_IDX;
      return `<path d="M0 ${y} C310 ${y}, 340 ${y - 125}, 540 ${y - 125} C740 ${y - 125}, 770 ${y}, 1080 ${y}" fill="none" stroke="${isAcc ? '#C4512F' : '#0A0A0A'}" stroke-width="${isAcc ? 14 : 11}" ${!isAcc ? 'opacity="0.92"' : ''}/>`;
    }).join('\n    ')}
    <line x1="516" y1="712" x2="516" y2="1084" stroke="#63635D" stroke-width="1.2" stroke-dasharray="4 5"/>
    <circle cx="516" cy="851" r="134" fill="none" stroke="#63635D" stroke-width="1.2" stroke-dasharray="4 5"/>
    <!-- Clean O ring at (516, 852.5): hollow Paper counter masks all rails; lifted+tilted Afternoon wedge sits at (565, 803) -->
    ${inlinePanoramicRing(516, 852.5)}
    <!-- Outgoing Afternoon rail merges seamlessly straight out of the disconnected tilted Afternoon wedge at (565, 803) -->
    <path d="M562 803 C740 803, 770 928, 1080 928" fill="none" stroke="#C4512F" stroke-width="14"/>
  </svg>
  <div style="position:relative;z-index:8;margin-top:auto;">${rulerSvg({ tone: 'ink', progress: 0.48 })}</div>
</section>`,

  // S04 — 03. Build (Pure Precision Rails Edge-to-Edge, Afternoon rail at y=928)
  `<section class="slide slide--paper">
  ${GRAIN_SVG}
  <div class="top-bar">
    ${logoSvg('ink', 28)}
    <span class="mono-index">04 / 06</span>
  </div>
  <div style="position:relative;z-index:8;margin-top:110px;max-width:820px;display:flex;flex-direction:column;gap:28px;">
    <h2 class="display display--xl"><span class="accent italic">03.</span> Build.</h2>
    <p class="body-copy body-copy--lg">We engineer custom solutions that plug cleanly into the tools your team already uses.</p>
  </div>
  <svg data-bleed width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0;z-index:3;pointer-events:none;" aria-hidden="true">
    ${railLines(0, 1080, 'ink')}
    ${[180, 360, 540, 720, 900].map((x) => `<line x1="${x}" y1="846" x2="${x}" y2="1106" stroke="#63635D" stroke-width="1.4" opacity="0.65"/><circle cx="${x}" cy="846" r="4" fill="#0A0A0A"/>`).join('')}
    <rect x="537" y="832" width="6" height="288" fill="none" stroke="#C4512F" stroke-width="1.5"/>
  </svg>
  <span class="mono-tag" style="position:absolute;left:470px;top:794px;z-index:8;color:var(--ink);">PLUG-IN</span>
  <div style="position:relative;z-index:8;margin-top:auto;">${rulerSvg({ tone: 'ink', progress: 0.66 })}</div>
</section>`,

  // S05 — 04. Refine (Calibration Lock: Afternoon rail at y=928 merges right through the lifted wedge at (816, 928)!)
  `<section class="slide slide--paper">
  ${GRAIN_SVG}
  <div class="top-bar">
    ${logoSvg('ink', 28)}
    <span class="mono-index">05 / 06</span>
  </div>
  <div style="position:relative;z-index:8;margin-top:110px;max-width:820px;display:flex;flex-direction:column;gap:28px;">
    <h2 class="display display--xl"><span class="accent italic">04.</span> Refine.</h2>
    <p class="body-copy body-copy--lg">We launch with your team, measure real-world results, and sharpen the system as your business evolves.</p>
  </div>
  <svg data-bleed width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0;z-index:5;pointer-events:none;" aria-hidden="true">
    ${RAIL_YS.map((y, i) => {
      const isAcc = i === AFTERNOON_RAIL_IDX;
      const dy = y - 976;
      const ex = i === 0 ? 760 : Math.round(760 - Math.sqrt(Math.max(0, 64 * 64 - dy * dy)));
      return `<line x1="0" y1="${y}" x2="${ex}" y2="${y}" stroke="${isAcc ? '#C4512F' : '#0A0A0A'}" stroke-width="${isAcc ? 14 : 11}" ${!isAcc ? 'opacity="0.92"' : ''}/>`;
    }).join('\n    ')}
    <circle cx="760" cy="976" r="154" fill="none" stroke="#0A0A0A" stroke-width="1.4" stroke-dasharray="5 5"/>
    <line x1="760" y1="790" x2="760" y2="1162" stroke="#63635D" stroke-width="1.2" opacity="0.6"/>
    ${inlinePanoramicRing(760, 977.5)}
    <!-- Outgoing Afternoon rail merges seamlessly straight out of the disconnected tilted Afternoon wedge at (809, 928) -->
    <line x1="806" y1="928" x2="1080" y2="928" stroke="#C4512F" stroke-width="14"/>
  </svg>
  <div style="position:relative;z-index:8;margin-top:auto;">${rulerSvg({ tone: 'ink', progress: 0.88 })}</div>
</section>`,

  // S06 — Payoff Close: Rails Ground Directly into the Column of Hours (Afternoon rail at y=928)
  `<section class="slide slide--ink">
  <div class="top-bar">
    ${logoSvg('paper', 28)}
    <span class="mono-index">06 / 06</span>
  </div>
  <div style="position:relative;z-index:8;margin-top:160px;max-width:500px;display:flex;flex-direction:column;gap:28px;">
    <h2 class="display display--lg">Clarity first.<br><span class="italic">Technology second.</span></h2>
    <div style="width:200px;height:1.5px;background:rgba(242,241,238,0.28);position:relative;"><span style="position:absolute;left:0;top:-8px;width:3px;height:18px;background:#C4512F;"></span></div>
    <p class="body-copy body-copy--sm muted-ink">Integrate intelligence.<br>Reclaim your time.<br>Elevate your work.</p>
  </div>
  <svg data-bleed width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0;z-index:3;pointer-events:none;" aria-hidden="true">
    ${railLines(0, 748, 'paper')}
  </svg>
  ${columnOfHoursHtml({ height: 830, shaftHeight: 435, accentFlute: 4, posStyle: 'right:42px;bottom:102px;' })}
  <div style="position:relative;z-index:8;margin-top:auto;">${rulerSvg({ tone: 'paper', accentX: 780 })}</div>
</section>`
];

const post04Alt = [
  'Method cover on Ink featuring the classical marble bust over subtle oversized OTIUM rings.',
  'Phase 01 Understand: bust launches the Returned-Hour ring whose lifted Afternoon wedge merges seamlessly into the Afternoon horizontal rail.',
  'Phase 02 Architect: 7 rails arch smoothly across the canvas with the Afternoon rail merging directly into the lifted Afternoon wedge of the O ring.',
  'Phase 03 Build: 7 dead-straight fluted rails run edge-to-edge through vertical station calibration markers.',
  'Phase 04 Refine: 6 Ink rails lock into the Returned-Hour reticle while the Afternoon rail merges straight through the lifted Afternoon wedge.',
  'Payoff close on Ink: incoming horizontal rails terminate directly into the Column of Hours.'
];

// =====================================================================
// POST 05 — CONCEPT: "THE GRAVITY EQUATION" (Sculptural Fine-Art Narrative)
// S01 (Ink): Sculptural Atlas melting/draining beneath a molten Afternoon sphere
// S02 (Paper): Vintage cassette buried in tangled Ink magnetic tape w/ anodized Afternoon core
// S03 (3 Finalist Options): A = Levitating Boulder (Paper Mist) | B = Levitating Sphere + OTIUM Arc (Ink) | C = Cymatic Magnetic Order (Ink)
// S04 (Paper): Minimal glass bottleneck releasing a glowing blown Afternoon glass sphere
// =====================================================================
function portalWedgeSvg(cx, cy, r, aStart = 31, aEnd = 59, fill = '#C4512F', thickness = 46, gap = 22) {
  const R1 = r + gap, R2 = R1 + thickness;
  const pt = (rad, deg) => {
    const t = (deg * Math.PI) / 180;
    return [cx + rad * Math.sin(t), cy - rad * Math.cos(t)];
  };
  const midA = ((aStart + aEnd) / 2) * Math.PI / 180;
  const midR = (R1 + R2) / 2;
  const wcx = cx + midR * Math.sin(midA), wcy = cy - midR * Math.cos(midA);
  const tilt = (11.5 * Math.PI) / 180;
  const f = (n) => +n.toFixed(1);
  const rot = ([x, y]) => {
    const dx = x - wcx, dy = y - wcy;
    return [wcx + dx * Math.cos(tilt) - dy * Math.sin(tilt), wcy + dx * Math.sin(tilt) + dy * Math.cos(tilt)];
  };
  const [x1, y1] = rot(pt(R2, aStart)), [x2, y2] = rot(pt(R2, aEnd)), [x3, y3] = rot(pt(R1, aEnd)), [x4, y4] = rot(pt(R1, aStart));
  return `<svg data-bleed width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0;z-index:6;pointer-events:none;" aria-hidden="true">
  <circle cx="${cx}" cy="${cy}" r="${Math.round((R1 + R2) / 2)}" fill="none" stroke="#F2F1EE" stroke-width="1.2" stroke-dasharray="4 7" opacity="0.24"/>
  <path fill="${fill}" d="M${f(x1)} ${f(y1)} A${R2} ${R2} 0 0 1 ${f(x2)} ${f(y2)} L${f(x3)} ${f(y3)} A${R1} ${R1} 0 0 0 ${f(x4)} ${f(y4)} Z"/>
</svg>`;
}

// Slide 03 Option A — S3-C1: Levitating Raw Boulder over Mirror Water (Archival Paper Mist)
const p5Slide03OptA = `<section class="slide slide--paper">
  <img data-bleed src="../assets/plate-p5-boulder.png" alt="Massive raw stone boulder levitating weightlessly above still water in warm archival mist" style="position:absolute;inset:0;width:1080px;height:1350px;object-fit:cover;z-index:1;pointer-events:none;">
  <!-- Subtle Afternoon zero-gravity elevation datum measuring clearance above the water mirror -->
  <svg width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0;z-index:4;pointer-events:none;" aria-hidden="true">
    <line x1="72" y1="1104" x2="368" y2="1104" stroke="#C4512F" stroke-width="1.4" opacity="0.65"/>
    <line x1="712" y1="1104" x2="1008" y2="1104" stroke="#C4512F" stroke-width="1.4" opacity="0.65"/>
    <circle cx="368" cy="1104" r="3.5" fill="#C4512F"/>
    <circle cx="712" cy="1104" r="3.5" fill="#C4512F"/>
    <line x1="540" y1="1044" x2="540" y2="1148" stroke="#C4512F" stroke-width="1.4" stroke-dasharray="4 4" opacity="0.72"/>
  </svg>
  <div class="plate-frame"></div>
  <div class="top-bar">${logoSvg('ink', 28)}<span class="mono-index">03 / 04</span></div>
  <div style="position:relative;z-index:8;margin-top:44px;max-width:860px;display:flex;flex-direction:column;gap:18px;">
    <h2 class="display display--lg">We built Otium to <span class="italic accent">change that equation.</span></h2>
    <p class="body-copy muted-paper" style="max-width:740px;">With custom AI shaped around your exact operation.</p>
  </div>
  <div class="bottom-bar" style="flex-direction:column;align-items:stretch;gap:14px;padding-bottom:6px;">
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <span class="mono-tag">03 // EQUILIBRIUM</span>
      <span class="caption">Weight lifted. Gravity rewritten.</span>
    </div>
    ${rulerSvg({ tone: 'ink', progress: 0.75 })}
  </div>
</section>`;

// Slide 03 Option B — S3-R1: Levitating Satin Paper Sphere + Orbiting OTIUM Afternoon Wedge (Velvet Ink)
const p5Slide03OptB = `<section class="slide slide--ink">
  <img data-bleed src="../assets/plate-p5-sphere.png" alt="Luminous satin Paper sphere hovering weightlessly above dark concentric ripples in Velvet Ink space" style="position:absolute;inset:0;width:1080px;height:1350px;object-fit:cover;z-index:1;pointer-events:none;">
  <!-- Official lifted/tilted Afternoon OTIUM wedge orbiting cleanly at 2 o'clock around the levitating sphere (center 540,822) -->
  ${portalWedgeSvg(540, 822, 290, 31, 59, '#C4512F', 42, 36)}
  <div class="plate-frame"></div>
  <div class="top-bar">${logoSvg('paper', 28)}<span class="mono-index">03 / 04</span></div>
  <div style="position:relative;z-index:8;margin-top:44px;max-width:860px;display:flex;flex-direction:column;gap:18px;">
    <h2 class="display display--lg">We built Otium to <span class="italic accent">change that equation.</span></h2>
    <p class="body-copy muted-ink" style="max-width:740px;">With custom AI shaped around your exact operation.</p>
  </div>
  <div class="bottom-bar" style="flex-direction:column;align-items:stretch;gap:14px;padding-bottom:6px;">
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <span class="mono-tag" style="color:#F2F1EE;">03 // EQUILIBRIUM</span>
      <span class="caption" style="color:#F2F1EE;">The same load, made weightless.</span>
    </div>
    ${rulerSvg({ tone: 'paper', progress: 0.75 })}
  </div>
</section>`;

// Slide 03 Option C — S3-C3: Cymatic Magnetic Resonance Order (Velvet Ink + Glowing Afternoon Waves)
const p5Slide03OptC = `<section class="slide slide--ink">
  <img data-bleed src="../assets/plate-p5-magnetic.png" alt="Glowing Paper and Afternoon cymatic magnetic field locking into mathematical symmetry around a central core" style="position:absolute;inset:0;width:1080px;height:1350px;object-fit:cover;z-index:1;pointer-events:none;">
  <!-- Subtle architectural axis crosshairs locked onto the central cymatic nucleus (540, 815) -->
  <svg width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0;z-index:4;pointer-events:none;" aria-hidden="true">
    <line x1="540" y1="450" x2="540" y2="660" stroke="#F2F1EE" stroke-width="1" opacity="0.22"/>
    <line x1="540" y1="970" x2="540" y2="1170" stroke="#F2F1EE" stroke-width="1" opacity="0.22"/>
    <circle cx="540" cy="815" r="240" fill="none" stroke="#C4512F" stroke-width="1" stroke-dasharray="4 8" opacity="0.34"/>
  </svg>
  <div class="plate-frame"></div>
  <div class="top-bar">${logoSvg('paper', 28)}<span class="mono-index">03 / 04</span></div>
  <div style="position:relative;z-index:8;margin-top:44px;max-width:860px;display:flex;flex-direction:column;gap:18px;">
    <h2 class="display display--lg">We built Otium to <span class="italic accent">change that equation.</span></h2>
    <p class="body-copy muted-ink" style="max-width:740px;">With custom AI shaped around your exact operation.</p>
  </div>
  <div class="bottom-bar" style="flex-direction:column;align-items:stretch;gap:14px;padding-bottom:6px;">
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <span class="mono-tag" style="color:#F2F1EE;">03 // ALIGNMENT</span>
      <span class="caption" style="color:#F2F1EE;">Chaos snapped into custom precision.</span>
    </div>
    ${rulerSvg({ tone: 'paper', progress: 0.75 })}
  </div>
</section>`;

const post05 = [
  // S01 (Ink) — Sculptural Atlas Carrying Molten Afternoon Sphere, Melting & Draining Below
  `<section class="slide slide--ink">
  <img data-bleed src="../assets/plate-p5-atlas.png" alt="Classical silver-marble Atlas sculpture bearing a heavy molten Afternoon sphere while his lower base smoothly melts and drains downward" style="position:absolute;inset:0;width:1080px;height:1350px;object-fit:cover;z-index:1;pointer-events:none;">
  <svg width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0;z-index:3;pointer-events:none;" aria-hidden="true">
    <line x1="540" y1="365" x2="540" y2="1225" stroke="#F2F1EE" stroke-width="1" stroke-dasharray="3 7" opacity="0.14"/>
  </svg>
  <div class="plate-frame"></div>
  <div class="top-bar">${logoSvg('paper', 28)}<span class="mono-index">01 / 04</span></div>
  <div style="position:relative;z-index:8;margin-top:44px;max-width:880px;display:flex;flex-direction:column;gap:14px;">
    <h1 class="display display--lg">Every business has work that <span class="italic accent">drains</span> its best people.</h1>
  </div>
  <div class="bottom-bar" style="flex-direction:column;align-items:stretch;gap:14px;padding-bottom:6px;">
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <span class="mono-tag">01 // THE WEIGHT</span>
      <span class="caption">Brilliant minds buried under routine.</span>
    </div>
    ${rulerSvg({ tone: 'paper', progress: 0.25 })}
  </div>
</section>`,

  // S02 (Paper) — Tangled Vintage Cassette Tape Storm w/ Clean Anodized Afternoon Core
  `<section class="slide slide--paper">
  <img data-bleed src="../assets/plate-p5-tangle.png" alt="Vintage anodized Afternoon cassette buried inside a dense storm of tangled black magnetic tape on Paper" style="position:absolute;inset:0;width:1080px;height:1350px;object-fit:cover;z-index:1;pointer-events:none;">
  <!-- Subtle horizontal vintage deck alignment ticks flanking the tangled cassette core -->
  <svg width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0;z-index:4;pointer-events:none;" aria-hidden="true">
    <line x1="72" y1="885" x2="176" y2="885" stroke="#C4512F" stroke-width="1.4" opacity="0.55"/>
    <line x1="904" y1="885" x2="1008" y2="885" stroke="#C4512F" stroke-width="1.4" opacity="0.55"/>
    <circle cx="72" cy="885" r="3.5" fill="#C4512F"/>
    <circle cx="1008" cy="885" r="3.5" fill="#C4512F"/>
  </svg>
  <div class="plate-frame"></div>
  <div class="top-bar">${logoSvg('ink', 28)}<span class="mono-index">02 / 04</span></div>
  <div style="position:relative;z-index:8;margin-top:42px;max-width:860px;display:flex;flex-direction:column;gap:10px;">
    <h2 class="display display--md">Tasks that repeat every week.</h2>
    <h2 class="display display--md italic accent">Slow down decisions.</h2>
    <p class="body-copy body-copy--lg muted-paper" style="margin-top:10px;max-width:780px;">And crowd out strategy, clients, &amp; creative thinking.</p>
  </div>
  <div class="bottom-bar" style="flex-direction:column;align-items:stretch;gap:14px;padding-bottom:6px;">
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <span class="mono-tag">02 // FRICTION</span>
      <span class="caption">The endless weekly loop.</span>
    </div>
    ${rulerSvg({ tone: 'ink', progress: 0.50 })}
  </div>
</section>`,

  // S03 (Default in main 4-slide deck: Option B — Levitating Sphere w/ OTIUM Wedge; all 3 options rendered separately in slide-03-options.html!)
  p5Slide03OptB,

  // S04 (Paper) — Minimal Monochrome Glass Bottleneck Releasing Glowing Blown Afternoon Glass Sphere!
  `<section class="slide slide--paper">
  <img data-bleed src="../assets/plate-p5-vessel.png" alt="Minimalist monochrome glass bottleneck with crystal spheres squeezing single-file and one glowing hand-blown Afternoon glass sphere breaking free at the top" style="position:absolute;left:0;top:-22px;width:1080px;height:1350px;object-fit:cover;z-index:1;pointer-events:none;">
  <!-- Subtle architectural caliper ticks marking the narrow bottleneck waist -->
  <svg width="1080" height="1350" viewBox="0 0 1080 1350" style="position:absolute;inset:0;z-index:4;pointer-events:none;" aria-hidden="true">
    <line x1="362" y1="716" x2="458" y2="716" stroke="#C4512F" stroke-width="1.4" opacity="0.62"/>
    <line x1="638" y1="716" x2="734" y2="716" stroke="#C4512F" stroke-width="1.4" opacity="0.62"/>
    <line x1="458" y1="704" x2="458" y2="728" stroke="#C4512F" stroke-width="1.4" opacity="0.7"/>
    <line x1="638" y1="704" x2="638" y2="728" stroke="#C4512F" stroke-width="1.4" opacity="0.7"/>
  </svg>
  <div class="plate-frame"></div>
  <div class="top-bar">${logoSvg('ink', 28)}<span class="mono-index">04 / 04</span></div>
  <div style="position:relative;z-index:8;margin-top:44px;max-width:860px;display:flex;flex-direction:column;gap:14px;">
    <h2 class="display display--lg">Start with <span class="italic accent">one bottleneck.</span></h2>
    <p class="caption" style="font-size:32px;color:#63635D;">Send us a message with a process you&rsquo;d like to rethink.</p>
  </div>
  <div class="bottom-bar" style="flex-direction:column;align-items:stretch;gap:14px;padding-bottom:6px;">
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <span class="mono-tag">04 // BEGIN</span>
      <span class="caption">Integrate intelligence. Reclaim your time. Elevate your work.</span>
    </div>
    ${rulerSvg({ tone: 'ink', progress: 1.0 })}
  </div>
</section>`
];

const post05Alt = [
  'Classical silver-marble Atlas bearing a molten Afternoon sphere while his lower pedestal smoothly melts and drains into Velvet Ink.',
  'An anodized Afternoon vintage cassette buried inside a chaotic storm of tangled black magnetic tape on warm Paper.',
  'A luminous Paper sphere hovering weightlessly above dark concentric ripples in Velvet Ink with an orbiting Afternoon OTIUM wedge.',
  'Minimal monochrome glass bottleneck on warm Paper where spheres squeeze single-file and one glowing hand-blown Afternoon glass sphere breaks free at top.'
];

const POSTS = [
  { dir: 'post-01-otium-negotium', title: 'OTIUM — Post 01: The Refracted Temple', slides: post01, css: p1Css, alt: post01Alt },
  { dir: 'post-02-custom-ai', title: 'OTIUM — Post 02: The Anatomical CAD Blueprint', slides: post02, css: '', alt: post02Alt },
  { dir: 'post-03-five-beliefs', title: 'OTIUM — Post 03: Roman Antiquity x Vintage Tech', slides: post03, css: '', alt: post03Alt },
  { dir: 'post-04-how-we-work', title: 'OTIUM — Post 04: The Panoramic Trajectory', slides: post04, css: '', alt: post04Alt },
  { dir: 'post-05-work-that-drains', title: 'OTIUM — Post 05: The Gravity Equation', slides: post05, css: '', alt: post05Alt },
];

for (const p of POSTS) {
  const dir = path.join(ROOT, p.dir);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'design.html'), wrapDoc(p.title, p.slides, p.css), 'utf8');
  fs.writeFileSync(path.join(dir, 'alt-text.txt'), p.alt.join('\n') + '\n', 'utf8');
  console.log(`wrote ${p.dir}/design.html (${p.slides.length} slides)`);
}

// Write Post 05 Slide 03 3-Option Comparison Deck (Option A Boulder, Option B Sphere, Option C Magnetic)
const p5Dir = path.join(ROOT, 'post-05-work-that-drains');
fs.writeFileSync(
  path.join(p5Dir, 'slide-03-options.html'),
  wrapDoc('OTIUM — Post 05 Slide 03 Options (A: Boulder / B: Sphere / C: Magnetic)', [p5Slide03OptA, p5Slide03OptB, p5Slide03OptC], ''),
  'utf8'
);
console.log('wrote post-05-work-that-drains/slide-03-options.html (3 options)');
