#!/usr/bin/env node
// OTIUM Instagram Profile Picture — 8 Distinct Brand-Identity Concepts
// 1080x1080 ready-to-upload square artboards + Circular / Dark-Light / 40px Stress-Test Comparison Board + Pure SVGs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT_DIR = path.dirname(fileURLToPath(import.meta.url));
const SVG_DIR = path.join(OUT_DIR, 'svg');
fs.mkdirSync(SVG_DIR, { recursive: true });

// Official OTIUM Returned-Hour ring + narrower (28 deg), lifted (0.21*R), clockwise-tilted (+11.5 deg) wedge
function ringPaths(cx, cy, R, r = null) {
  const rr = r ?? R * 0.577;
  const pt = (rad, deg) => {
    const t = (deg * Math.PI) / 180;
    return [cx + rad * Math.sin(t), cy - rad * Math.cos(t)];
  };
  const f = (n) => +n.toFixed(2);
  const [r1x, r1y] = pt(R, 65), [r2x, r2y] = pt(R, 25);
  const [r3x, r3y] = pt(rr, 25), [r4x, r4y] = pt(rr, 65);
  const ringD = `M${f(r1x)} ${f(r1y)} A${f(R)} ${f(R)} 0 1 1 ${f(r2x)} ${f(r2y)} L${f(r3x)} ${f(r3y)} A${f(rr)} ${f(rr)} 0 1 0 ${f(r4x)} ${f(r4y)} Z`;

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
  return { ringD, wedgeD, wcx: f(wcx), wcy: f(wcy), rr: f(rr) };
}

// Reusable archival grain filter for Paper grounds (subtle 4% archival feel)
function grainSvg(id = 'paperGrain', opacity = 0.045) {
  return `<svg width="1080" height="1080" viewBox="0 0 1080 1080" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:9;" aria-hidden="true">
    <filter id="${id}">
      <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
    <rect width="1080" height="1080" filter="url(#${id})" opacity="${opacity}"/>
  </svg>`;
}

// ---------------------------------------------------------------------
// CONCEPT 01 — THE MONOLITH (Velvet Ink Icon — Pure Minimalism)
// ---------------------------------------------------------------------
const c1 = ringPaths(518, 560, 294);
const svg01 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" role="img" aria-label="OTIUM Profile Icon — The Monolith">
  <title>OTIUM — The Monolith</title>
  <rect width="1080" height="1080" fill="#0A0A0A"/>
  <path fill="#F2F1EE" d="${c1.ringD}"/>
  <path fill="#C4512F" d="${c1.wedgeD}"/>
</svg>`;
fs.writeFileSync(path.join(SVG_DIR, '01-monolith.svg'), svg01);

// ---------------------------------------------------------------------
// CONCEPT 02 — THE ARCHIVAL PAPER (Tactile Editorial Print)
// ---------------------------------------------------------------------
const c2 = ringPaths(518, 560, 286);
const svg02 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" role="img" aria-label="OTIUM Profile Icon — Archival Paper">
  <title>OTIUM — Archival Paper</title>
  <rect width="1080" height="1080" fill="#F2F1EE"/>
  <circle cx="540" cy="540" r="466" fill="none" stroke="#C9C8C4" stroke-width="2.5"/>
  <path fill="#0A0A0A" d="${c2.ringD}"/>
  <path fill="#C4512F" d="${c2.wedgeD}"/>
</svg>`;
fs.writeFileSync(path.join(SVG_DIR, '02-archival-paper.svg'), svg02);

// ---------------------------------------------------------------------
// CONCEPT 03 — THE OCULUS (Authentic Woodcut Corinthian Capital Inside O)
// ---------------------------------------------------------------------
const c3 = ringPaths(516, 562, 330, 194);
const winDia = Math.round(194 * 2) + 8;
const winLeft = Math.round(516 - winDia / 2);
const winTop = Math.round(562 - winDia / 2);

// ---------------------------------------------------------------------
// CONCEPT 04 — THE HOROLOGICAL DIAL (60-Tick Roman Sundial Instrument)
// ---------------------------------------------------------------------
const c4 = ringPaths(524, 554, 240);
const dialTicks = Array.from({ length: 60 }, (_, i) => {
  const deg = i * 6;
  const rad = (deg * Math.PI) / 180;
  const isCardinal = i % 15 === 0;
  const isHour = i % 5 === 0;
  // Highlight 7th & 8th minute (~42..48 deg, exact 1:30 axis of lifted wedge!)
  const isReturned = deg === 42 || deg === 48;
  const rOut = 486;
  const rIn = isCardinal ? 452 : (isHour ? 462 : 472);
  const x1 = +(540 + rIn * Math.sin(rad)).toFixed(2);
  const y1 = +(540 - rIn * Math.cos(rad)).toFixed(2);
  const x2 = +(540 + rOut * Math.sin(rad)).toFixed(2);
  const y2 = +(540 - rOut * Math.cos(rad)).toFixed(2);
  const stroke = isReturned ? '#C4512F' : (isHour ? '#F2F1EE' : '#A8A69F');
  const sw = isReturned ? 5.5 : (isCardinal ? 4.5 : (isHour ? 3.2 : 2.0));
  const op = isReturned ? 1 : (isHour ? 0.92 : 0.48);
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}" opacity="${op}"/>`;
}).join('\n  ');

// Afternoon highlight arc along the rim between 28 deg and 62 deg (matching the returned-hour angle)
const arcPt = (r, deg) => {
  const rad = (deg * Math.PI) / 180;
  return [+(540 + r * Math.sin(rad)).toFixed(2), +(540 - r * Math.cos(rad)).toFixed(2)];
};
const [a1x, a1y] = arcPt(492, 28);
const [a2x, a2y] = arcPt(492, 62);
const returnedRimArc = `M${a1x} ${a1y} A492 492 0 0 1 ${a2x} ${a2y}`;

const svg04 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" role="img" aria-label="OTIUM Profile Icon — Horological Dial">
  <title>OTIUM — The Horological Dial</title>
  <rect width="1080" height="1080" fill="#0A0A0A"/>
  <circle cx="540" cy="540" r="492" fill="none" stroke="#F2F1EE" stroke-width="2" opacity="0.32"/>
  <path d="${returnedRimArc}" fill="none" stroke="#C4512F" stroke-width="7.5" stroke-linecap="butt"/>
  ${dialTicks}
  <g font-family="Newsreader, Georgia, serif" font-size="44" fill="#F2F1EE" opacity="0.90" style="color:#F2F1EE;font-variant-numeric:tabular-nums;letter-spacing:-0.03em;text-wrap:balance;" text-anchor="middle" dominant-baseline="central">
    <text x="540" y="132">XII</text>
    <text x="948" y="542">III</text>
    <text x="540" y="950">VI</text>
    <text x="132" y="542">IX</text>
  </g>
  <path fill="#F2F1EE" d="${c4.ringD}"/>
  <path fill="#C4512F" d="${c4.wedgeD}"/>
</svg>`;
fs.writeFileSync(path.join(SVG_DIR, '04-horological-dial.svg'), svg04);

// ---------------------------------------------------------------------
// CONCEPT 05 — THE MACRO CROP (Bold Edge-Bleeding Monumental O on Paper)
// ---------------------------------------------------------------------
const c5 = ringPaths(358, 704, 482);
const svg05 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" role="img" aria-label="OTIUM Profile Icon — Macro Crop">
  <title>OTIUM — The Macro Crop</title>
  <rect width="1080" height="1080" fill="#F2F1EE"/>
  <path fill="#0A0A0A" d="${c5.ringD}"/>
  <path fill="#C4512F" d="${c5.wedgeD}"/>
</svg>`;
fs.writeFileSync(path.join(SVG_DIR, '05-macro-crop.svg'), svg05);

// ---------------------------------------------------------------------
// CONCEPT 06 — THE POLARITY SPLIT (45° Diagonal Paper/Ink Optical Inversion)
// ---------------------------------------------------------------------
// The 45 deg diagonal seam runs from (0,1080) to (1080,0), passing straight through the 45 deg bisector of the lifted Afternoon wedge!
const c6 = ringPaths(524, 556, 294);
const svg06 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" role="img" aria-label="OTIUM Profile Icon — Polarity Split">
  <title>OTIUM — The Polarity Split</title>
  <defs>
    <clipPath id="halfPaper"><polygon points="0,0 1080,0 0,1080"/></clipPath>
    <clipPath id="halfInk"><polygon points="1080,0 1080,1080 0,1080"/></clipPath>
  </defs>
  <polygon points="0,0 1080,0 0,1080" fill="#F2F1EE"/>
  <polygon points="1080,0 1080,1080 0,1080" fill="#0A0A0A"/>
  <path fill="#0A0A0A" d="${c6.ringD}" clip-path="url(#halfPaper)"/>
  <path fill="#F2F1EE" d="${c6.ringD}" clip-path="url(#halfInk)"/>
  <path fill="#C4512F" d="${c6.wedgeD}"/>
</svg>`;
fs.writeFileSync(path.join(SVG_DIR, '06-polarity-split.svg'), svg06);

// ---------------------------------------------------------------------
// CONCEPT 07 — THE FLUTED ARCHITECTURAL SEAL (Roman Fluted Relief + Mark)
// ---------------------------------------------------------------------
const c7 = ringPaths(518, 560, 278);
// 11 vertical Roman column flutes across 1080px, with subtle stone-dark shading & hairline arrises; flute #8 aligned to the lifted wedge!
const fluteCount = 11;
const fluteW = 1080 / fluteCount;
const flutesBg = Array.from({ length: fluteCount }, (_, i) => {
  const x = +(i * fluteW).toFixed(2);
  const isAccentChannel = i === 7; // x = 687..785 (directly under the lifted Afternoon wedge at wcx ~ 734!)
  const fill = isAccentChannel ? 'url(#fluteAccent)' : 'url(#fluteDark)';
  return `<rect x="${x}" y="0" width="${+(fluteW - 3.5).toFixed(2)}" height="1080" fill="${fill}"/>
  <line x1="${x}" y1="0" x2="${x}" y2="1080" stroke="${isAccentChannel ? '#C4512F' : '#F2F1EE'}" stroke-width="${isAccentChannel ? 2.4 : 1.6}" opacity="${isAccentChannel ? 0.55 : 0.16}"/>`;
}).join('\n  ');

const svg07 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" role="img" aria-label="OTIUM Profile Icon — Fluted Architectural Seal">
  <title>OTIUM — The Fluted Seal</title>
  <defs>
    <linearGradient id="fluteDark" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#272724"/>
      <stop offset="22%" stop-color="#111110"/>
      <stop offset="76%" stop-color="#0A0A0A"/>
      <stop offset="100%" stop-color="#2B2B28"/>
    </linearGradient>
    <linearGradient id="fluteAccent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#4A2114"/>
      <stop offset="45%" stop-color="#1E0E0A"/>
      <stop offset="100%" stop-color="#5E2817"/>
    </linearGradient>
    <radialGradient id="fluteVignette" cx="50%" cy="50%" r="54%">
      <stop offset="62%" stop-color="#0A0A0A" stop-opacity="0"/>
      <stop offset="100%" stop-color="#0A0A0A" stop-opacity="0.62"/>
    </radialGradient>
  </defs>
  <rect width="1080" height="1080" fill="#0A0A0A"/>
  ${flutesBg}
  <rect width="1080" height="1080" fill="url(#fluteVignette)"/>
  <circle cx="518" cy="560" r="160" fill="#0A0A0A" opacity="0.45"/>
  <path fill="#0A0A0A" stroke="#0A0A0A" stroke-width="26" stroke-linejoin="round" d="${c7.ringD}"/>
  <path fill="#0A0A0A" stroke="#0A0A0A" stroke-width="22" stroke-linejoin="round" d="${c7.wedgeD}"/>
  <path fill="#F2F1EE" d="${c7.ringD}"/>
  <path fill="#C4512F" d="${c7.wedgeD}"/>
</svg>`;
fs.writeFileSync(path.join(SVG_DIR, '07-fluted-seal.svg'), svg07);

// ---------------------------------------------------------------------
// CONCEPT 08 — THE WORDMARK LOCKUP (Editorial Studio Wordmark + Calibration Bar)
// ---------------------------------------------------------------------
// Official OTIUM drawn wordmark (viewBox 0 0 364 100) scaled to width 728px, centered horizontally & optically vertically
const calTicks = Array.from({ length: 21 }, (_, i) => {
  const x = 356 + i * 18.4;
  const isAct = i === 14; // 68% Broken-Rule / Returned-Hour position
  const isMaj = i % 5 === 0;
  if (isAct) return `<rect x="${+(x - 2.2).toFixed(2)}" y="688" width="4.4" height="34" fill="#C4512F"/>`;
  return `<line x1="${+x.toFixed(2)}" y1="${isMaj ? 698 : 708}" x2="${+x.toFixed(2)}" y2="722" stroke="#F2F1EE" stroke-width="${isMaj ? 2.2 : 1.6}" opacity="${isMaj ? 0.62 : 0.34}"/>`;
}).join('\n  ');

const svg08 = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" role="img" aria-label="OTIUM Profile Icon — Wordmark Lockup">
  <title>OTIUM — The Wordmark Lockup</title>
  <rect width="1080" height="1080" fill="#0A0A0A"/>
  <circle cx="540" cy="540" r="470" fill="none" stroke="#F2F1EE" stroke-width="1.5" opacity="0.18"/>
  <g transform="translate(176, 418) scale(2.0)">
    <path fill="#F2F1EE" d="M69.81 39.63 A34 34 0 1 1 53.37 23.19 L48.20 34.28 A21.76 21.76 0 1 0 58.72 44.80 Z"/>
    <path fill="#C4512F" d="M63.44 19.51 A34 34 0 0 1 72.52 33.23 L60.98 37.32 A21.76 21.76 0 0 0 55.17 28.54 Z"/>
    <g fill="none" stroke="#F2F1EE" stroke-width="10.5" stroke-linecap="butt" stroke-linejoin="miter">
      <path d="M96 25.25 H150 M123 25.25 V88"/>
      <path d="M171 20 V88"/>
      <path d="M198 20 V60 C198 77 209 87.25 225 87.25 C241 87.25 252 77 252 60 V20"/>
      <path d="M280 88 V25.5 L314 72 L348 25.5 V88"/>
    </g>
  </g>
  ${calTicks}
</svg>`;
fs.writeFileSync(path.join(SVG_DIR, '08-wordmark-lockup.svg'), svg08);

// ---------------------------------------------------------------------
// BUILD 8 READY-TO-UPLOAD 1080x1080 ARTBOARDS IN design.html
// ---------------------------------------------------------------------
const inlineSvg = (s) => s.replace(/<title>[\s\S]*?<\/title>/g, '').replace('<svg ', '<svg width="1080" height="1080" ');

const slides = [
  // 01 Monolith
  `<section class="slide" data-name="01-monolith">
    ${inlineSvg(svg01)}
  </section>`,

  // 02 Archival Paper (with subtle 4% archival grain)
  `<section class="slide" data-name="02-archival-paper">
    ${inlineSvg(svg02)}
    ${grainSvg('g02', 0.045)}
  </section>`,

  // 03 The Oculus (Live high-contrast authentic woodcut Corinthian capital inside official O-mark)
  `<section class="slide" data-name="03-the-oculus" style="background:#0A0A0A;">
    <div style="position:absolute;left:${winLeft}px;top:${winTop}px;width:${winDia}px;height:${winDia}px;border-radius:50%;overflow:hidden;z-index:2;">
      <img src="../assets/plate-oculus.png" alt="OTIUM engraved Corinthian capital" style="width:100%;height:100%;object-fit:cover;display:block;filter:contrast(1.06);">
    </div>
    <svg width="1080" height="1080" viewBox="0 0 1080 1080" style="position:absolute;inset:0;z-index:4;" aria-hidden="true">
      <path fill="#F2F1EE" d="${c3.ringD}"/>
      <path fill="#C4512F" d="${c3.wedgeD}"/>
    </svg>
  </section>`,

  // 04 Horological Dial
  `<section class="slide" data-name="04-horological-dial">
    ${inlineSvg(svg04)}
  </section>`,

  // 05 Macro Crop (Paper + archival grain)
  `<section class="slide" data-name="05-macro-crop">
    ${inlineSvg(svg05)}
    ${grainSvg('g05', 0.045)}
  </section>`,

  // 06 Polarity Split
  `<section class="slide" data-name="06-polarity-split">
    ${inlineSvg(svg06)}
  </section>`,

  // 07 Fluted Architectural Seal
  `<section class="slide" data-name="07-fluted-seal">
    ${inlineSvg(svg07)}
  </section>`,

  // 08 Wordmark Lockup
  `<section class="slide" data-name="08-wordmark-lockup">
    ${inlineSvg(svg08)}
  </section>`,
];

const designHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>OTIUM — Instagram Profile Picture Concepts (8 Artboards)</title>
<link rel="stylesheet" href="../assets/fonts/fonts.css">
<style>
:root {
  --bg: #0A0A0A;
  --ink: #F2F1EE;
  --accent: #C4512F;
  --radius: 0px;
  --type-scale: 1;
  --grain-opacity: 0.045;
  --pad: 72px;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  background: #1A1A18;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 32px;
  padding: 32px;
}
.slide {
  position: relative;
  width: 1080px;
  height: 1080px;
  overflow: hidden;
  flex-shrink: 0;
  background: #0A0A0A;
  color: #F2F1EE;
  font-variant-numeric: tabular-nums;
}
.slide > svg { display: block; }
</style>
</head>
<body>
${slides.join('\n')}
</body>
</html>`;

fs.writeFileSync(path.join(OUT_DIR, 'design.html'), designHtml);

// ---------------------------------------------------------------------
// BUILD COMPARISON BOARD (Circular Crop + Light/Dark UI + 40px Stress Test)
// ---------------------------------------------------------------------
const conceptsMeta = [
  {
    id: '01',
    file: 'slide-01.png',
    name: 'The Monolith',
    source: 'Swiss Minimalist / Cosmos Tech-Luxury',
    note: 'Pure Velvet Ink ground + optically centered Paper ring and lifted Afternoon wedge. Maximum legibility down to 24px.',
    recommended: true,
  },
  {
    id: '02',
    file: 'slide-02.png',
    name: 'Archival Paper',
    source: 'Editorial Print / Cosmos Monograph',
    note: 'Warm textured Paper ground + hairline registration ring + Ink mark. Pops cleanly inside Instagram Dark Mode.',
  },
  {
    id: '03',
    file: 'slide-03.png',
    name: 'The Oculus',
    source: 'OTIUM Brand Signature / Classical Atelier',
    note: 'Official Paper O-ring framing the razor-sharp two-tone woodcut Corinthian capital. Instantly tells the Roman × Modern story.',
    recommended: true,
  },
  {
    id: '04',
    file: 'slide-04.png',
    name: 'The Horological Dial',
    source: 'Pinterest Precision Stamp / Roman Watch Dial',
    note: 'Turns Instagram’s circular mask into a 60-tick Roman watch bezel (XII·III·VI·IX) with the Afternoon arc marking the returned hour.',
  },
  {
    id: '05',
    file: 'slide-05.png',
    name: 'The Macro Crop',
    source: 'Pentagram / Swiss Brutalist Bleed',
    note: 'Oversized sculptural Ink arc bleeding off the bottom-left edge so the iconic gap & lifted Afternoon wedge own the circle.',
  },
  {
    id: '06',
    file: 'slide-06.png',
    name: 'The Polarity Split',
    source: 'Cosmos Optical Geometry / Two Tenses',
    note: '45° diagonal Paper/Ink split aligned to the exact wedge axis — inverting polarity seamlessly across both Light & Dark IG UIs.',
  },
  {
    id: '07',
    file: 'slide-07.png',
    name: 'The Fluted Seal',
    source: 'Pinterest Architectural Relief / Column of Hours',
    note: 'Architectural dark Roman column flutes with a single warm terracotta flute channel aligned directly below the lifted wedge.',
  },
  {
    id: '08',
    file: 'slide-08.png',
    name: 'The Wordmark Lockup',
    source: 'Editorial Studio Plate (A24 / Koto)',
    note: 'Full drawn SVG OTIUM wordmark across the equator with a compact Calibration Edge ruler below for immediate brand-name recall.',
  },
];

const cardsHtml = conceptsMeta.map((c) => `
  <article class="card">
    <div class="card-head">
      <div class="card-id">
        <span class="num">${c.id}</span>
        <h2>${c.name}</h2>
      </div>
      ${c.recommended ? '<span class="pick-pill">DIRECTOR PICK</span>' : `<span class="src-tag">${c.source}</span>`}
    </div>

    <!-- Split Light / Dark Stage showing EXACT Instagram Circular Crop + Story Ring + 40px Comment Size -->
    <div class="stage">
      <div class="half half-light">
        <span class="ui-tag">LIGHT UI</span>
        <div class="ig-circle-lg">
          <img src="out/${c.file}" alt="${c.name}">
        </div>
        <div class="mini-row">
          <div class="mini-item">
            <div class="ig-story-ring"><div class="ig-story-inner"><img src="out/${c.file}" alt=""></div></div>
            <span>Story</span>
          </div>
          <div class="mini-item">
            <div class="ig-comment"><img src="out/${c.file}" alt=""></div>
            <span>36px</span>
          </div>
        </div>
      </div>

      <div class="half half-dark">
        <span class="ui-tag">DARK UI</span>
        <div class="ig-circle-lg">
          <img src="out/${c.file}" alt="${c.name}">
        </div>
        <div class="mini-row">
          <div class="mini-item">
            <div class="ig-story-ring"><div class="ig-story-inner-dark"><img src="out/${c.file}" alt=""></div></div>
            <span>Story</span>
          </div>
          <div class="mini-item">
            <div class="ig-comment"><img src="out/${c.file}" alt=""></div>
            <span>36px</span>
          </div>
        </div>
      </div>
    </div>

    <div class="card-foot">
      <p class="source-line">${c.source}</p>
      <p class="desc">${c.note}</p>
    </div>
  </article>
`).join('\n');

const boardHtml = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>OTIUM — Instagram Profile Picture Selection Board (8 Concepts)</title>
<link rel="stylesheet" href="../assets/fonts/fonts.css">
<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  width: 1760px;
  background: #F2F1EE;
  color: #0A0A0A;
  font-family: 'Newsreader', Georgia, serif;
  padding: 56px 64px 64px;
}
header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  padding-bottom: 28px;
  border-bottom: 1.5px solid #C9C8C4;
  margin-bottom: 40px;
}
.eyebrow {
  font-family: 'JetBrains Mono', monospace;
  font-size: 14px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #63635D;
  margin-bottom: 10px;
}
h1 {
  font-size: 52px;
  font-weight: 400;
  letter-spacing: -0.03em;
  line-height: 1.02;
}
h1 em { color: #C4512F; font-style: italic; }
.header-note {
  font-family: 'JetBrains Mono', monospace;
  font-size: 13px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #63635D;
  text-align: right;
  line-height: 1.7;
}
.grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 32px;
}
.card {
  background: #FFFFFF;
  border: 1px solid #D9D8D3;
  display: flex;
  flex-direction: column;
}
.card-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px 24px;
  border-bottom: 1px solid #E8E7E2;
  background: #FAF9F6;
}
.card-id {
  display: flex;
  align-items: baseline;
  gap: 12px;
}
.num {
  font-family: 'JetBrains Mono', monospace;
  font-size: 15px;
  font-weight: 600;
  color: #C4512F;
  letter-spacing: 0.08em;
}
h2 {
  font-size: 26px;
  font-weight: 400;
  letter-spacing: -0.02em;
}
.pick-pill {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  letter-spacing: 0.14em;
  background: #0A0A0A;
  color: #F2F1EE;
  padding: 5px 10px;
}
.src-tag {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #63635D;
}
.stage {
  display: grid;
  grid-template-columns: 1fr 1fr;
  min-height: 318px;
}
.half {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
  padding: 36px 24px 26px;
}
.half-light {
  background: #FFFFFF;
  color: #63635D;
  border-right: 1px solid #E8E7E2;
}
.half-dark {
  background: #121212;
  color: #A8A69F;
}
.ui-tag {
  position: absolute;
  top: 12px;
  left: 16px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  letter-spacing: 0.14em;
  opacity: 0.7;
}
.ig-circle-lg {
  width: 172px;
  height: 172px;
  border-radius: 50%;
  overflow: hidden;
  border: 1px solid rgba(128,128,128,0.22);
}
.ig-circle-lg img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
}
.mini-row {
  display: flex;
  align-items: center;
  gap: 24px;
}
.mini-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 10px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.ig-story-ring {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  padding: 2.5px;
  background: linear-gradient(45deg, #FEDA75, #FA7E1E, #D62976, #962FBF);
  display: flex;
  align-items: center;
  justify-content: center;
}
.ig-story-inner, .ig-story-inner-dark {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  padding: 2.5px;
  overflow: hidden;
}
.ig-story-inner { background: #FFFFFF; }
.ig-story-inner-dark { background: #121212; }
.ig-story-inner img, .ig-story-inner-dark img {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  display: block;
  object-fit: cover;
}
.ig-comment {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  overflow: hidden;
  border: 1px solid rgba(128,128,128,0.24);
  margin: 12px 0;
}
.ig-comment img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
}
.card-foot {
  padding: 16px 24px 20px;
  border-top: 1px solid #E8E7E2;
  background: #FAF9F6;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.source-line {
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #C4512F;
}
.desc {
  font-size: 17px;
  line-height: 1.42;
  color: #2A2A27;
}
</style>
</head>
<body>
<header>
  <div>
    <div class="eyebrow">OTIUM BRAND IDENTITY · INSTAGRAM AVATAR EXPLORATION</div>
    <h1>Eight concepts, <em>one mark.</em></h1>
  </div>
  <div class="header-note">
    1080 × 1080 READY-TO-UPLOAD MASTERS<br>
    TESTED AT PROFILE · STORY · 36PX COMMENT SCALE<br>
    LIGHT &amp; DARK MODE UI
  </div>
</header>
<main class="grid">
${cardsHtml}
</main>
</body>
</html>`;

fs.writeFileSync(path.join(OUT_DIR, 'comparison-board.html'), boardHtml);
console.log('Generated design.html (8 artboards), comparison-board.html, and 7 standalone SVGs in', OUT_DIR);
