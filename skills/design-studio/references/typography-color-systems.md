# Typography, colour and texture systems

All fonts below are bundled locally (`assets/fonts/fonts.css`, run `scripts/fetch-fonts.mjs --check`). Link it from every design:
`<link rel="stylesheet" href="<path-to-design-studio>/assets/fonts/fonts.css">` (or relative `../assets/fonts/fonts.css` when copied into your project)

## Pairings (display / body)
- Instrument Serif / DM Sans — luxury, editorial, quiet
- Newsreader / DM Sans — warm editorial, long copy
- Fraunces / Plus Jakarta Sans — organic, craft, friendly authority
- Bricolage Grotesque / DM Sans — contemporary editorial, Swiss-ish
- Syne / Space Grotesk — graphic, art-poster, experimental
- Bebas Neue / Space Grotesk — impact, sport, poster
- Space Grotesk / JetBrains Mono — technical, specimen
- Plus Jakarta Sans only — UI, one family, weight contrast
Rule: two families max plus mono. Contrast comes from scale and weight, not extra fonts.

## Scales
Ratios: 1.25 (UI), 1.333 (editorial), 1.5 (poster), 1.618 (dramatic). Pick one per project.

| Format | Canvas | Headline | Sub | Body | Caption | Margin |
|---|---|---|---|---|---|---|
| IG/LinkedIn carousel | 1080×1350 | 96–168 | 44–56 | 30–36 | 22–26 | 72–96 |
| IG square | 1080×1080 | 88–150 | 40–52 | 30–34 | 22–26 | 64–88 |
| Story/Reel cover | 1080×1920 | 110–200 | 48–60 | 34–40 | 24–28 | 72; keep top 250 and bottom 340 clear |
| X / OG card | 1600×900 | 96–150 | 44–56 | 32–38 | 24 | 80 |
| LinkedIn/OG link | 1200×630 | 72–110 | 36–44 | 28–32 | 20 | 64 |
| YouTube thumb | 1280×720 | 120–220 | — | — | — | 48 |
| Slide 16:9 | 1920×1080 | 96–160 | 48–64 | 32–40 | 24 | 96 |
| Web desktop | 1440 | 56–96 | 24–32 | 16–18 | 13–14 | 24–96 |
| Mobile UI | 390 | 32–44 | 20 | 16 | 12–13 | 20 |

Headlines: `letter-spacing:-.03em…-.05em; line-height:.92–1.08; text-wrap:balance`. Body: `line-height:1.45–1.6`, measure 45–65 characters on web.

## Colour
- Structure: 60 dominant / 30 neutral / 10 accent. One accent. Ink and bg from the same hue family.
- Tinted neutrals (OKLCH): `oklch(0.97 0.008 80)` warm paper, `oklch(0.16 0.01 260)` cool ink, `oklch(0.2 0.012 40)` warm dark.
- Accent on bg must hit contrast 3:1 (large) or 4.5:1 (small).
- Dark UI: raise surface lightness in 3–4% steps; separate with 1px `rgba(255,255,255,.08)`.

## Texture recipes
Film grain (SVG, inline):
```html
<svg width="0" height="0"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .9 0"/></filter></svg>
<div style="position:absolute;inset:0;filter:url(#n);opacity:.04;pointer-events:none"></div>
```
Mesh gradient: stack 3–4 `radial-gradient(60% 50% at 20% 10%, colourA, transparent)` on a tinted bg; keep hues within ~60° of each other.
Architectural light: a rotated `linear-gradient(100deg, transparent 40%, rgba(255,240,210,.18) 50%, transparent 60%)` with `filter: blur(30px)`.
Halftone: `radial-gradient(circle, ink 1px, transparent 1.5px) 0 0 / 6px 6px` with `mask-image` gradient for tone.
Dot grid (studio backdrop): `radial-gradient(rgba(255,255,255,.12) 1px, transparent 1px) 0 0/24px 24px`.
