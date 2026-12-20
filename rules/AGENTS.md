# Design Studio rules

When the user asks for any visual design (social post, carousel, logo, brand asset, background, poster, deck, UI screen or component):

1. Activate the `design-studio` skill first, then the matching craft skill: `social-carousel-craft`, `logo-brand-craft`, `background-visual-craft` or `ui-product-craft`.
2. Build with HTML/CSS/SVG artboards. Never let a raster image generator render real text. Use `image-generator` only for no-text photography, 3D or texture.
3. Never ship defaults: no Inter/Roboto/Arial display type, no purple-blue gradients, no eyebrow labels above every heading, no identical rounded cards. Read `references/anti-slop-bible.md`.
4. Deal 3 distinct directions with `scripts/deal.mjs` unless the user supplied a DESIGN.md or references.
5. Always render with `scripts/render.mjs` and lint with `scripts/sloplint.mjs` (or `scripts/svg-audit.mjs` for logos). Fix every FLOOR failure.
6. Open the rendered PNG or contact sheet with `read_file` and critique it against `references/visual-qa-rubric.md` before delivering. Score honestly.
7. Deliver clickable links to PNG, PDF, SVG and `studio.html`. Never invent stats, quotes or client logos.
8. Write outputs to the user's project folder (never the Desktop root) under `design/<project-name>/`.
