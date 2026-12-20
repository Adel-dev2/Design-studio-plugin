---
name: design-studio
description: Master workflow for producing premium, non-generic visual design. Use whenever the user asks for a social media post, carousel, logo, brand asset, background, poster, slide deck, banner or UI screen/component and wants a finished, ready-to-use result. Orchestrates direction dealing, HTML/CSS/SVG building, local rendering to PNG/PDF, anti-slop linting, visual QA and optional Figma export.
---

# Design Studio (orchestrator)

Goal: output work that looks authored by a senior designer. Everything is built as HTML/CSS/SVG (live text, exact geometry), rendered locally with headless Chrome, then inspected by you.

Paths (plugin root `P` = `<your-home>/.gemini/config/plugins/design-studio`, relative to this skill `../../..`):
- References: `P/skills/design-studio/references/` (read `anti-slop-bible.md` and `visual-qa-rubric.md` every time; the others on demand)
- Scripts: `P/skills/design-studio/scripts/` (Node, no dependencies)
- Fonts: `P/assets/fonts/fonts.css` (10 open-source families; link it in every design)

Work in the user's project folder: `design/<project-name>/` (create it). Never write to the Desktop root.

## Loop

1. **Clarify once, only if needed.** Infer format, size and goal from the prompt. Ask 2–4 sharp questions at once only when brand, audience, copy or format are truly unknown. If the user gave references/screenshots, extract structure and tokens from them (copy structure, never their brand colours/type/imagery). Never invent facts, stats, quotes or logos.
2. **Direction.** If a `DESIGN.md` exists, use it and read its `## Learned rules`. Otherwise `node scripts/deal.mjs --format <carousel|post|logo|background|ui> [--mood word]` deals 3 distinct directions (it avoids recently used ones). Pick one and commit; don't redraw for comfort. Then `node scripts/deal.mjs --record <id>`. Write a 1-paragraph visual philosophy and a compact `DESIGN.md` (palette tokens, type roles, grid, one signature move, banned list).
3. **Assets.** Need photography, 3D or rich texture? Invoke the `image-generator` subagent with: subject, lighting, palette from the direction, and **"no text, no letters, no logos, no watermarks; leave clean negative space at [region]"**. Save into the project folder and reference by relative path. Typography is never raster-generated.
4. **Build.** Author one HTML file. Each deliverable frame is `<section class="slide">` (or `.artboard`) with exact pixel size. Define tokens on `:root`: `--bg --ink --accent --radius --type-scale --grain-opacity --pad` (so the studio sliders work). Link `fonts.css`. Use `text-wrap:balance`, negative tracking on display type, `font-variant-numeric:tabular-nums`. Apply the chosen direction's signature move once. Mark intentional edge-cropped text with `data-bleed`.
5. **Render + lint.**
   - `node scripts/render.mjs --input design.html --out out --width W --height H --scale 2 --slides auto --pdf --contact-sheet`
   - `node scripts/sloplint.mjs --input design.html --width W --height H --format carousel|post|ui|background`
   - Logos: `node scripts/svg-audit.mjs --input logo.svg`, then render the generated `logo-sheet.html` (width 1400, height 900, `--scale 1 --slides 0`).
   Fix every FLOOR failure; fix or consciously justify every REFLEX.
6. **Look at it.** `read_file` the PNG / `contact-sheet.png`. Score with `references/visual-qa-rubric.md` honestly. Do the Chanel pass (remove one thing). Iterate until average >= 92 and no criterion < 85 (max 3 rounds).
7. **Interactive + deliver.** `node scripts/studio-wrap.mjs --input design.html --out studio.html --width W --height H --safe-zone <ig-carousel|ig-post|linkedin|x|none>` gives the user a canvas with live sliders, direct text editing and safe-zone overlays at zero prompt cost. Deliver clickable links: PNGs (2x), `carousel.pdf`, SVG (for Figma paste), `studio.html`, `DESIGN.md`. Offer steering verbs: `bolder`, `quieter`, `distill`, `typeset`, `colorize`, `layout`, `polish`, `3 variants`. Log any user correction under `## Learned rules` in `DESIGN.md`.

## Matching craft skill
- Posts/carousels/covers → `social-carousel-craft`
- Logos/brand marks/identity sheets → `logo-brand-craft`
- Backgrounds/textures/posters/wallpapers → `background-visual-craft`
- Web/app screens/components → `ui-product-craft`

## Figma
Not required. If the user wants an editable Figma/canvas file, read `references/figma-canvas-bridges.md` (SVG paste is free and instant; Starter-plan Code-to-Canvas is free; native write needs a paid plan; free open-source bridges exist).

## Revisions
When the user edits one slide or element, change only that and leave every other slide's source untouched; re-render all; note what changed.

## Rendering facts
- Output PNG is `W*scale x H*scale`. Use scale 2 for social, 1 for previews.
- If fonts fail to load, the linter reports FLOOR. Run `node scripts/fetch-fonts.mjs --check`; fetching needs network.
- Chrome auto-detected (Chrome/Edge); set `CHROME_PATH` to override.
