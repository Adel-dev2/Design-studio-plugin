#!/usr/bin/env node
// Zero-dependency local HTTP preview server for Design Studio HTML outputs.
// Serves the repository root so clicking http://127.0.0.1:<port>/.../studio.html
// opens the rendered design directly in the browser, with one-click downloads
// for HTML, PNG, PDF, and SVG deliverables on both the index and every preview.
// Usage: node skills/design-studio/scripts/preview-server.mjs [--port 4173]

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, '..', '..', '..');

const argv = process.argv.slice(2);
let port = 4173;
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--port' && argv[i + 1]) {
    port = Number(argv[i + 1]) || 4173;
    i++;
  }
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.pdf': 'application/pdf',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.txt': 'text/plain; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
};

function escHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function findDesignHtmlFiles(dir, relBase = '') {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    const rel = relBase ? `${relBase}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      results.push(...findDesignHtmlFiles(full, rel));
    } else if (entry.isFile() && /\.(html|htm)$/i.test(entry.name)) {
      results.push(rel);
    }
  }
  return results.sort();
}

function collectFolderAssets(folderRel) {
  const folderAbs = path.join(repoRoot, folderRel);
  const assets = {
    htmls: [],
    pdfs: [],
    pngs: [],
    slides: [],
    svgs: [],
  };
  if (!fs.existsSync(folderAbs)) return assets;

  for (const entry of fs.readdirSync(folderAbs, { withFileTypes: true })) {
    if (entry.isFile() && /\.(html|htm)$/i.test(entry.name)) {
      assets.htmls.push(`${folderRel}/${entry.name}`);
    }
  }
  assets.htmls.sort();

  const outDir = path.join(folderAbs, 'out');
  if (fs.existsSync(outDir) && fs.statSync(outDir).isDirectory()) {
    for (const entry of fs.readdirSync(outDir, { withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const rel = `${folderRel}/out/${entry.name}`;
      if (/\.pdf$/i.test(entry.name)) assets.pdfs.push(rel);
      else if (/^slide-\d+\.png$/i.test(entry.name)) assets.slides.push(rel);
      else if (/\.png$/i.test(entry.name)) assets.pngs.push(rel);
    }
  }
  assets.pdfs.sort();
  assets.pngs.sort();
  assets.slides.sort();

  const svgDir = path.join(folderAbs, 'svg');
  if (fs.existsSync(svgDir) && fs.statSync(svgDir).isDirectory()) {
    for (const entry of fs.readdirSync(svgDir, { withFileTypes: true })) {
      if (entry.isFile() && /\.svg$/i.test(entry.name)) {
        assets.svgs.push(`${folderRel}/svg/${entry.name}`);
      }
    }
  }
  assets.svgs.sort();

  return assets;
}

function renderIndex() {
  const files = [
    ...findDesignHtmlFiles(path.join(repoRoot, 'design'), 'design'),
    ...findDesignHtmlFiles(path.join(repoRoot, 'project'), 'project'),
  ];

  // Group HTML files by their containing folder
  const folderSet = new Set();
  for (const f of files) {
    const dir = path.posix.dirname(f);
    folderSet.add(dir);
  }
  const folders = Array.from(folderSet).sort();

  const cards = folders.length
    ? folders.map((folderRel) => {
        const assets = collectFolderAssets(folderRel);
        const parts = folderRel.split('/');
        const name = parts[parts.length - 1];
        const parent = parts.slice(0, -1).join('/');

        const openLinks = assets.htmls.map((h) => {
          const base = path.posix.basename(h);
          const isStudio = base.toLowerCase() === 'studio.html';
          const label = isStudio ? 'Open Studio' : base === 'design.html' ? 'Open Design' : `Open ${base}`;
          return `<a class="btn ${isStudio ? 'btn-primary' : 'btn-open'}" href="/${encodeURI(h)}">${escHtml(label)}</a>`;
        }).join('');

        const dlLinks = [];
        for (const h of assets.htmls) {
          const base = path.posix.basename(h);
          dlLinks.push(`<a class="btn btn-dl" href="/${encodeURI(h)}?download=1" download="${escHtml(base)}">↓ ${escHtml(base)}</a>`);
        }
        for (const p of assets.pdfs) {
          const base = path.posix.basename(p);
          dlLinks.push(`<a class="btn btn-dl btn-accent" href="/${encodeURI(p)}?download=1" download="${escHtml(base)}">↓ ${escHtml(base)}</a>`);
        }
        for (const img of assets.pngs) {
          const base = path.posix.basename(img);
          dlLinks.push(`<a class="btn btn-dl" href="/${encodeURI(img)}?download=1" download="${escHtml(base)}">↓ ${escHtml(base)}</a>`);
        }
        if (assets.slides.length) {
          const slideUrls = JSON.stringify(assets.slides.map((s) => `/${encodeURI(s)}?download=1`));
          dlLinks.push(`<button class="btn btn-dl btn-accent" type="button" onclick='downloadAll(${slideUrls})'>↓ All ${assets.slides.length} Slide PNGs</button>`);
        }
        if (assets.svgs.length) {
          const svgUrls = JSON.stringify(assets.svgs.map((s) => `/${encodeURI(s)}?download=1`));
          dlLinks.push(`<button class="btn btn-dl" type="button" onclick='downloadAll(${svgUrls})'>↓ All ${assets.svgs.length} SVGs</button>`);
        }

        const slideChips = assets.slides.length
          ? `<details class="slides-fold"><summary>Individual slides (${assets.slides.length} PNGs)</summary><div class="chip-row">${
              assets.slides.map((s) => {
                const base = path.posix.basename(s);
                return `<a class="chip" href="/${encodeURI(s)}?download=1" download="${escHtml(base)}">↓ ${escHtml(base)}</a>`;
              }).join('')
            }</div></details>`
          : '';

        return `<article class="card">
          <div class="card-head">
            <div>
              <div class="card-parent">${escHtml(parent)}</div>
              <h2 class="card-title">${escHtml(name)}</h2>
            </div>
            <div class="btn-row">${openLinks}</div>
          </div>
          <div class="dl-row">${dlLinks.join('')}</div>
          ${slideChips}
        </article>`;
      }).join('\n')
    : '<p class="empty">No HTML design outputs found yet in design/ or project/.</p>';

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Design Studio — Live Previews & Downloads</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; padding: 36px 40px 64px; background: #101113; color: #e4e6eb; font: 14px/1.55 system-ui, -apple-system, sans-serif; }
  .wrap { max-width: 960px; margin: 0 auto; }
  header { margin-bottom: 28px; border-bottom: 1px solid #262930; padding-bottom: 18px; }
  h1 { margin: 0 0 6px; font-size: 24px; font-weight: 600; letter-spacing: -0.02em; }
  .sub { margin: 0; color: #8c9099; }
  .grid { display: grid; gap: 14px; }
  .card { background: #17191d; border: 1px solid #262930; border-radius: 10px; padding: 18px 20px; display: flex; flex-direction: column; gap: 12px; }
  .card-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
  .card-parent { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #7e838e; }
  .card-title { margin: 2px 0 0; font-size: 17px; font-weight: 600; color: #f3f5f8; }
  .btn-row, .dl-row { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
  .dl-row { padding-top: 10px; border-top: 1px solid #22252c; }
  .btn { display: inline-flex; align-items: center; gap: 5px; padding: 7px 12px; border-radius: 6px; font: 500 12.5px/1.2 system-ui, sans-serif; text-decoration: none; cursor: pointer; border: 1px solid #2e323b; background: #1f2228; color: #e4e6eb; }
  .btn:hover { background: #292d36; border-color: #424856; }
  .btn-primary { background: #c4512f; border-color: #c4512f; color: #fff; }
  .btn-primary:hover { background: #d65c38; border-color: #d65c38; }
  .btn-accent { border-color: #2e4c73; background: #16283f; color: #d6dce4; }
  .btn-accent:hover { background: #20395a; border-color: #466ea1; }
  .slides-fold { font-size: 12px; color: #8c9099; }
  .slides-fold summary { cursor: pointer; user-select: none; padding: 2px 0; }
  .chip-row { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
  .chip { padding: 4px 9px; border-radius: 5px; background: #1e2127; border: 1px solid #2c3039; color: #c7ccd6; text-decoration: none; font-size: 11.5px; }
  .chip:hover { border-color: #c4512f; color: #fff; }
  .empty { color: #8c9099; }
</style>
</head>
<body>
<div class="wrap">
  <header>
    <h1>Design Studio — Live Previews &amp; Downloads</h1>
    <p class="sub">Open any design directly in your browser, or download its HTML, PNG, PDF, and SVG files in one click.</p>
  </header>
  <main class="grid">${cards}</main>
</div>
<script>
function downloadAll(urls) {
  urls.forEach(function(url, idx) {
    setTimeout(function() {
      var a = document.createElement('a');
      a.href = url;
      a.download = '';
      document.body.appendChild(a);
      a.click();
      a.remove();
    }, idx * 180);
  });
}
</script>
</body>
</html>`;
}

function buildFloatingBar(safeRel, isStudioShell) {
  const folderRel = path.posix.dirname(safeRel);
  const assets = collectFolderAssets(folderRel);
  const currentBase = path.posix.basename(safeRel);

  const buttons = [
    `<a href="/" title="Back to all designs">← All Designs</a>`,
    `<a href="/${encodeURI(safeRel)}?download=1" download="${escHtml(currentBase)}">↓ HTML</a>`,
  ];

  if (assets.pdfs.length) {
    const p = assets.pdfs[0];
    buttons.push(`<a href="/${encodeURI(p)}?download=1" download="${escHtml(path.posix.basename(p))}">↓ PDF</a>`);
  }
  if (assets.pngs.length) {
    const img = assets.pngs[0];
    buttons.push(`<a href="/${encodeURI(img)}?download=1" download="${escHtml(path.posix.basename(img))}">↓ PNG</a>`);
  } else if (assets.slides.length) {
    const first = assets.slides[0];
    buttons.push(`<a href="/${encodeURI(first)}?download=1" download="${escHtml(path.posix.basename(first))}">↓ Slide 1 PNG</a>`);
  }
  if (!isStudioShell) {
    buttons.push(`<button type="button" onclick="window.print()">Print / PDF</button>`);
  }

  return `
<style data-preview-bar>
@media print { #ds-preview-bar { display: none !important; } }
#ds-preview-bar {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 2147483647;
  display: flex;
  gap: 6px;
  align-items: center;
  padding: 6px 8px;
  border-radius: 8px;
  background: rgba(16, 17, 19, 0.92);
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
  font: 500 12px/1 system-ui, -apple-system, sans-serif;
  backdrop-filter: blur(8px);
}
#ds-preview-bar a, #ds-preview-bar button {
  color: #e9ecf2;
  background: #23262d;
  border: 1px solid #353944;
  border-radius: 5px;
  padding: 6px 9px;
  text-decoration: none;
  cursor: pointer;
  font: inherit;
  white-space: nowrap;
}
#ds-preview-bar a:hover, #ds-preview-bar button:hover {
  background: #c4512f;
  border-color: #c4512f;
  color: #fff;
}
</style>
<div id="ds-preview-bar">${buttons.join('')}</div>
`;
}

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url || '/', `http://127.0.0.1:${port}`);
  const urlPath = decodeURIComponent(parsedUrl.pathname);
  const forceDownload = parsedUrl.searchParams.get('download') === '1';

  if (urlPath === '/' || urlPath === '/index.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(renderIndex());
    return;
  }

  const safeRel = path.normalize(urlPath).replace(/^(\.\.(\/|\\|$))+/, '').replace(/^\/+/, '').replace(/\\/g, '/');
  const fullPath = path.join(repoRoot, safeRel);

  if (!fullPath.startsWith(repoRoot) || !fs.existsSync(fullPath)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    return;
  }

  let target = fullPath;
  let targetRel = safeRel;
  if (fs.statSync(target).isDirectory()) {
    const studio = path.join(target, 'studio.html');
    const design = path.join(target, 'design.html');
    if (fs.existsSync(studio)) {
      target = studio;
      targetRel = `${safeRel}/studio.html`;
    } else if (fs.existsSync(design)) {
      target = design;
      targetRel = `${safeRel}/design.html`;
    } else {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('No studio.html or design.html in directory');
      return;
    }
  }

  const ext = path.extname(target).toLowerCase();
  const baseName = path.basename(target);

  if (forceDownload) {
    res.writeHead(200, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Disposition': `attachment; filename="${baseName.replace(/"/g, '')}"`,
      'Cache-Control': 'no-store',
    });
    fs.createReadStream(target).pipe(res);
    return;
  }

  if (ext === '.html' || ext === '.htm') {
    let html = fs.readFileSync(target, 'utf8');
    const isStudioShell = baseName.toLowerCase() === 'studio.html' || html.includes('<iframe id="frame"');
    if (!isStudioShell) {
      const scrollFix = '\n<style data-preview-scroll>html{overflow:auto!important;width:auto!important;height:auto!important;min-width:100%;min-height:100%}body{overflow:visible!important}</style>\n';
      html = /<\/head>/i.test(html) ? html.replace(/<\/head>/i, `${scrollFix}</head>`) : html + scrollFix;
    }
    const bar = buildFloatingBar(targetRel, isStudioShell);
    html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, `${bar}</body>`) : html + bar;

    res.writeHead(200, {
      'Content-Type': MIME[ext],
      'Cache-Control': 'no-store',
    });
    res.end(html);
    return;
  }

  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': 'no-store',
  });
  fs.createReadStream(target).pipe(res);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.log(`Design Studio preview server already running at http://127.0.0.1:${port}/`);
    process.exit(0);
  }
  console.error(err);
  process.exit(1);
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Design Studio preview server running at http://127.0.0.1:${port}/`);
});
