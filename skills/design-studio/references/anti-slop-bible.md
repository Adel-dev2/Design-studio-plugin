# Anti-slop bible

Three tiers. Floor blocks delivery. Reflex = defaults a model falls into; override only if the brief explicitly asks, and say so. Finish = craft polish.

## Tier 1 — FLOOR (never waivable)
- Contrast: body text >= 4.5:1, large text (>= 24px, or >= 19px bold) >= 3:1.
- No clipped or overflowing text; nothing escapes its artboard.
- Declared fonts must actually load (no silent fallback to system fonts).
- No garbled text inside raster/AI images. Text is always live HTML/SVG.
- Never invent stats, quotes, testimonials, prices or client logos. Use clearly marked placeholders or ask.
- Mobile legibility on 1080-wide canvases: body >= 28px, captions >= 22px, headlines >= 72px.
- Web UI: body >= 15px, visible keyboard focus, `prefers-reduced-motion` respected.
- <= ~85 words on any single social slide.

## Tier 2 — REFLEX (banned defaults)
Fonts: Inter, Roboto, Arial, system-ui as display or hero type.
Colour: purple/indigo-to-blue gradients; neon cyan on black; pure `#000`/`#fff` with no tint; timid evenly distributed palettes. Commit to ~60 dominant / 30 neutral / 10 sharp accent.
Chrome clichés:
- tracked ALL-CAPS eyebrow above every heading
- middle-dot meta strings (`A · B · C`) and `WORD — fragment` labels
- `→` glued to every button or link
- rounded-square icon tile above every feature
- identical equal-radius cards with the same soft grey shadow
- glassmorphism with no spatial purpose
- gradient washes as decoration; `transition: all`
- everything centred (asymmetry creates tension)
- one coloured word in every headline
Structure: three equal columns of icon + title + sentence; a stat strip of three numbers; "Trusted by" logo rows you don't have.

## Tier 3 — FINISH (craft)
- Optical tracking: display type `letter-spacing: -0.03em` to `-0.05em`, `line-height: 0.92–1.08`. Body 1.4–1.6.
- `font-variant-numeric: tabular-nums` for data; `text-wrap: balance` on headlines; `text-wrap: pretty` on body.
- Hairline borders via `rgba(...)` 1px, not heavy solid strokes. Layer shadows (tight + soft) instead of one big blur.
- Grain: SVG `feTurbulence` at 2–5% opacity over flat fills; never over text-heavy areas at higher strength.
- Tint neutrals toward the brand hue (OKLCH chroma 0.005–0.02) instead of grey.
- Align to one baseline grid; margins >= 6% of the short edge; whitespace is a material.
- Spend boldness in ONE place. Then run the "Chanel pass": remove one accessory.
- Mirror test: would a neighbouring prompt in the same category yield this exact layout? If yes, break one axis (scale, alignment, palette, structure).

## Prompting rules
- Name a movement or name the constraints. "Modern", "clean", "premium" alone = slop.
- Give concrete alternatives, not negatives.
- References beat adjectives. When copying a reference, copy structure only; use your own tokens.
