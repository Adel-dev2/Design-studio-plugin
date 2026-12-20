---
name: background-visual-craft
description: Craft rules for backgrounds, wallpapers, hero backdrops, textures, patterns and poster-style visuals built from CSS/SVG, optionally combined with AI-generated no-text imagery. Use with design-studio when the user wants a background, texture, pattern, wallpaper or art poster.
---

# Background & visual craft

Pick a mode (or blend):

1. **Procedural CSS/SVG**: layered OKLCH mesh gradients (3–4 radial gradients, hues within ~60° of each other), `feTurbulence` film grain at 2–5%, soft architectural light beams, vignettes. Recipes in `references/typography-color-systems.md`.
2. **Generative patterns** (JS inside the HTML, seeded): Swiss grids, topographic contour lines, Bauhaus tessellations, risograph halftone via `mix-blend-mode:multiply` and offset layers, noise flow fields drawn to SVG paths. Seed the RNG and record the seed.
3. **Hybrid AI imagery**: `image-generator` for photoreal/3D/material shots with strict "no text, no logos, leave negative space at [region]". Then in HTML: crop deliberately, colour-grade (CSS filters/overlay), add grain, and set all typography live.
4. **Museum poster** (inspired by Anthropic's canvas-design): write a 4–6 sentence *visual philosophy* naming the movement, then express it ~90% visual, ~10% essential text. Craftsmanship reads as hours of meticulous work: precise spacing, restraint, one decisive gesture.

## Rules
- Decide the dimensions first (e.g. 1920×1080 desktop, 1080×1920 phone, 1080×1350 post, 3840×2160 4K).
- Backgrounds must leave a calm zone for text (contrast >= 4.5:1 behind copy). Test by placing sample type.
- Limit to one focal gesture; texture supports it, never competes.
- Seamless tiles: for repeating patterns, make the artboard tile-sized and verify edges match.
- Avoid: rainbow/purple-blue gradients, generic blobs, glow soup, stock bokeh.

## Delivery
Render at 2x PNG (`--slides 0` for a single page); offer SVG when purely vector; supply `studio.html` for live tweaking of palette and grain.
