---
name: logo-brand-craft
description: Craft rules for logos, monograms, wordmarks, icons and one-page brand identity sheets delivered as clean vector SVG. Use with design-studio when the user wants a logo, brand mark, favicon, icon set or brand sheet.
---

# Logo & brand craft

## Process
1. Brief: name, what it does, audience, 3 adjectives to *avoid*, 3 to embody. Ask only what's missing.
2. Three genuinely different concepts, each with a one-line rationale: (a) **geometric monogram**, (b) **negative-space symbol** (a second image hidden in the gaps), (c) **editorial wordmark** (custom letter-spacing/ligature, maybe one modified glyph). Never default to swooshes, generic hexagons, globes, lightbulbs or "AI brain" icons.
3. Build each as pure SVG on `viewBox="0 0 256 256"`. Use primitives (circle, rect, path, polygon) with 1–2 decimal coordinates; proportions from a grid (halves/thirds, golden ratio, 45°/30°).
4. Optical corrections: round shapes overshoot flat edges by ~2–3%; visual centre sits slightly above geometric centre; equalize stroke weights optically.
5. Colour: design in one colour first. Add at most one accent. Prefer ink + one hue from the dealt direction.
6. Wordmarks: set with a bundled font for layout, then **outline** letters to `<path>` so the SVG is portable (or state clearly that live text needs the font).
7. Test: `node scripts/svg-audit.mjs --input logo.svg` (PASS/WARN/FAIL), then render the generated `logo-sheet.html` (1400×900, `--scale 1 --slides 0`) and inspect: light, dark, mono black, mono white, 96/64/32/16px.
8. Pick one concept with the user or recommend one with reasoning.

## Brand identity sheet (one 1920×1080 artboard)
Mark lockups (horizontal/stacked), clear-space rule (x = height of a key shape), minimum size, palette swatches (hex + role), type specimen (display/body), do/don't row, dark/light/mono. Same direction tokens as the logo; zero invented claims.

## Deliverables
`logo.svg` (colour), `logo-mono.svg`, `logo-white.svg`, `icon-512.png` (render), `brand-sheet.png`, `DESIGN.md`. SVG is directly pasteable into Figma.

## Avoid
Gradients/shadows in the core mark, thin hairlines that vanish at 16px, text-as-live-font logos, more than 3 colours, mimicking a known mark.
