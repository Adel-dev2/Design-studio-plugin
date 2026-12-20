---
name: social-carousel-craft
description: Craft rules for Instagram, LinkedIn, X and story graphics: single posts, multi-slide carousels, covers, OG/thumbnail cards. Use together with design-studio when the user wants social media visuals, swipeable carousels or announcement graphics.
---

# Social & carousel craft

## Formats (px) and safe zones
- IG/LinkedIn portrait carousel: 1080×1350 (4:5). Margins >= 72px. Keep key content inside the central 1080×1080 so the grid crop still works.
- IG square: 1080×1080. Story/Reel cover: 1080×1920 with top 250px and bottom 340px clear of key content.
- X card 1600×900 (16:9); link/OG 1200×630; YouTube thumbnail 1280×720.
- Export at 2x. LinkedIn carousels also as multi-page PDF (`--pdf`).

## Carousel architecture: Hook → Promise → Pull → Payoff → Ask
1. **Hook**: one idea, 3–9 words, huge (110–170px), strong image or crop. No paragraph.
2. **Promise/tension**: what the reader gains or what's at stake, one short sentence.
3. **Pull** (slides 3…N-2): one idea per slide, <= 45–65 words, one visual device each (number, diagram, quote, comparison). Alternate density: typographic, visual/data, breathing slide.
4. **Payoff**: the synthesis or answer, larger type again.
5. **Ask**: a single action (follow, save, reply with X). One CTA only.
Total 5–9 slides unless content truly demands more.

## Continuity
- One shared 12-col grid and baseline; identical margins on every slide.
- Carry one element across slide edges (a ribbon, line, shape or oversized word that continues on the next slide) so swiping feels like movement.
- Page index (e.g. `03/07`) in tabular numerals; progress as a thin bar, not dots.
- Vary composition slide to slide but keep type roles, palette and grain constant.

## Typography on phones
Headlines 96–168px, body 30–36px, captions >= 22px. Max ~85 words per slide (linter FLOOR). Two families max. Left-aligned ragged-right by default; balance headlines.

## Visual flow
Directional cue → hierarchy-driven flow → optional secondary micro-route. Make the first read obvious (scale jump of 3× or more between primary and secondary text). Depth through overlap and cropping, not drop shadows.

## Avoid
Template-looking boxes and badges, emoji bullets, stock-photo collage, text on busy imagery without a scrim, every slide centred, gradients as decoration, invented numbers.

## Delivery
`render.mjs … --slides auto --pdf --contact-sheet`, lint with `--format carousel`, inspect `contact-sheet.png`, run `studio-wrap.mjs --safe-zone ig-carousel`. Also write `alt-text.txt` (one line per slide) and a suggested caption if the user wants one.
