# OTIUM — Social Media Design System (`v1.1` rebuild)

## Visual Philosophy
**Two tenses, one brand.** Otium was the Roman word for time that is your own; *neg-otium* (not-leisure) became business. Every social post obeys this split between **The Instrument** (present tense: the drawn mark, mono indices, Calibration Edge ruler, Broken Rule, Hour-as-Marker bullets, tabular numerals) and **The Plate** (classical tense: high-contrast monochrome engraved Corinthian/Composite capital appearing *only* where time has been given back — never as corner decoration or on process steps). Work is drawn with the instrument on Paper (`#F2F1EE`) with subtle 4% archival grain. The reward arrives on flat Ink (`#0A0A0A`) as either **The Oculus** (the O opened onto the capital) or **The Column of Hours** (the engraved capital resolving into measured flutes, with exactly one flute in Afternoon `#C4512F`).

## Palette Tokens ("Four neutrals and one hour of colour")
| Token | Name | Hex | Share | Role |
|---|---|---|---|---|
| `--bg` | Paper | `#F2F1EE` | 60% | Default work ground (4% SVG `feTurbulence` grain on Paper only) |
| `--ink` | Ink | `#0A0A0A` | 28% | Proof, payoff, Oculus, Column of Hours (NO grain, never `#000000`) |
| `--graphite` | Graphite | `#63635D` | 6% | Secondary text & mono labels on Paper (5.4:1 contrast) |
| `--rule` | Rule | `#C9C8C4` | 5% | Hairlines, dividers, inset frames |
| `--accent` | Afternoon | `#C4512F` | 1% | **ONLY returned time:** lifted hour wedge, one ruler tick, one Broken Rule tick, one flute |
| `--ink-muted` | Ink Muted | `#A8A69F` | — | Secondary text & mono labels on Ink (>7:1 WCAG contrast) |

### Second Colour — Lapis (`Fig. 07`, "One hue, five steps")
The cold side of the instrument. Stone, shadow and ink-blue — the furthest from Afternoon.

| Token | Name | Hex | Role & Contrast |
|---|---|---|---|
| `--lapis-deep` | Lapis Deep | `#16283F` | Ground · `13.19:1` on Paper · text |
| `--lapis` | Lapis | `#2E4C73` | Accent · `7.75:1` on Paper · text |
| `--steel` | Steel | `#7589A0` | Data · `3.18:1` on Paper · fills — always labelled |
| `--lapis-pale` | Lapis Pale | `#D6DCE4` | Wash · Ink on it `14.35:1` · a ground for Ink |
| `--chalk` | Chalk | `#EBEDEE` | Second Paper · Ink on it `16.86:1` · a ground for Ink |

**Lapis Rules:**
- **Afternoon keeps its meaning:** Lapis carries the work, the system, the data. Afternoon marks only the hour given back. One colour per meaning, never shared.
- **One accent per element:** Lapis and Afternoon may sit in one layout, never in one element. No gradient, no blend, no shared shape.
- **Afternoon on Lapis Deep:** `3.24:1` — below 4.5. On this ground Afternoon is fills and large type only, as it already is on Ink.
- **Steel is never alone:** `3.18:1` on Paper. It reads as a fill, not as a mark. Every Steel element carries a written label.
- **Chalk replaces Paper, never joins it:** Chalk is the cool paper for a whole surface. Against Paper it is `1.04:1` — invisible. The two never meet on one page.

## Typography ("Newsreader argues. Mono measures.")
- **Display / Statement / Body / Italic Captions:** `'Newsreader', serif` (self-hosted woff2: 400 normal, 400 italic, 600 normal)
  - Display headline: `76px–112px`, `letter-spacing: -0.03em` to `-0.04em`, `line-height: 0.96–1.06`, `text-wrap: balance`
  - Body copy: `34px–40px`, `line-height: 1.42–1.5`, `text-wrap: pretty`
  - Italic caption: `26px`, `line-height: 1.35`
  - Lining numerals (`font-variant-numeric: lining-nums tabular-nums`)
- **Labels / Indices / Timestamps:** `'JetBrains Mono', monospace` *(local self-hosted stand-in for IBM Plex Mono, ensuring zero font-load fallbacks)*
  - Size: `20px`, uppercase, `letter-spacing: 0.14em`
  - **Rule:** Mono NEVER forms a body paragraph or sentence — labels, slide indices, and tags only.

## Grid & Format
- **Canvas:** `1080 × 1350` (4:5 portrait feed carousel)
- **Margins:** `72px` on all four sides (`936px` live width)
- **Columns:** 6 columns, `24px` gutter
- **Safe zone:** Key content kept comfortably inside central `1080 × 1080` square for IG feed crop
- **Logo:** Drawn vector SVG (`OTIUM`), `28px` cap height, placed top-left or bottom-left inside the `72px` margin

## Signature Moves (borrowed from the mark)
1. **Calibration Edge:** Bottom ruler across work slides; 1 tall tick in Afternoon `#C4512F` shifts left-to-right across carousel slides for swipe continuity.
2. **Broken Rule:** `1.5px` horizontal divider with a `28px` gap at `68%` containing one vertical Afternoon tick (`2.5px × 18px`).
3. **Hour as Marker:** Vector OTIUM rings (`24px–28px`) as step/list markers — closed for pending, lifted Afternoon wedge for active/returned.
4. **Flutes Band:** Top flush bleed band (`Ground 03` / `Ground 04`) of 15 rounded-bottom vertical bars with exactly 1 Afternoon flute.
5. **The Oculus (`Ground 05`):** Large Paper ring with lifted Afternoon wedge opening onto the monochrome engraved capital.
6. **The Column of Hours (`Ground 06`):** Engraved capital seamlessly masked into 7 vector Paper flutes + 1 Afternoon flute resting on a plinth and the Calibration Edge.

## Banned List
- Full-bleed Afternoon (`#C4512F`) backgrounds
- Navy/blue ribbons, gradients, glows, or purple/indigo palettes
- Torn-paper collages, drop shadows, or blurred colour circles over text
- Classical engraving on process steps, problem framing, or two plates in a row
- Body paragraphs set in monospace, script fonts, or bold geometric sans
- Pure `#000000` / `#FFFFFF`
- Small `20px` regular Afternoon text on Paper (4.1:1 fails WCAG 4.5:1 AA)
- Glued arrows (`→`) on CTAs or middle-dot meta strings (`A · B · C`)
- Invented statistics, quotes, or client logos

## Learned rules
- **2026-12-19 — Distinct creative concept per post:** Each social carousel must bring its own distinct creative reconstruction of OTIUM's brand elements rather than repeating one static layout template, while strictly obeying OTIUM's 5-colour system (`#F2F1EE`, `#0A0A0A`, `#63635D`, `#C9C8C4`, `#C4512F`), Newsreader + JetBrains Mono typography, and drawn SVG logotype:
  - **Post 01 (`post-01-otium-negotium`) — The Refracted Temple:** Fluted-glass / slit-scan classical Caryatid temple + dictionary typography inside a `24px` hairline Plate Frame.
  - **Post 02 (`post-02-custom-ai`) — The Anatomical CAD Blueprint:** Dissected marble bust specimen + 5 bespoke Swiss vector schematic plates + annotated Column of Hours.
  - **Post 03 (`post-03-five-beliefs`) — The Sculptural Monument:** Colossal edge-bleeding Afternoon & Ink Returned-Hour Rings interlocking in 3D foreground/background layers with transparent-cutout classical sculptures (zero overlap with typography).
  - **Post 04 (`post-04-how-we-work`) — The Panoramic Trajectory:** Seamless edge-to-edge horizontal 7-rail fluted ribbon travelling across Slides 02 → 06 into the Column of Hours.
  - **Post 05 (`post-05-work-that-drains`) — The Optical Inversion Poster:** Razor-sharp dual-layer CSS `clip-path` travelling circular portal inverting colossal poster typography between Paper and Ink, opening into the Oculus on the close.
- **2026-12-19 — Exact geometric merge in Post 04 (Panoramic Trajectory):** The disconnected Afternoon wedge of the OTIUM `O` must align and merge directly with the Afternoon horizontal trajectory rail (`y = 928` on Slides 02/04/05/06, peaking at `y = 803` on Slide 03), with the hollow center of the `O` kept clean (black rails start cleanly from the ring perimeter without crossing the hollow counter or the orange wedge).
- **2026-12-19 — Strict central symmetry & single-motif cohesion in Post 03:** Never mix unrelated sculptural subjects, floating white plaques, or off-axis crops inside one carousel. Post 03 opens with the exact symmetrical layer stack (Paper + `24px` frame → typography → colossal centered Afternoon Returned-Hour Ring → centered Corinthian capital rising from the bottom edge) and holds that exact `x = 540` symmetrical monument grammar across every slide.
- **2026-12-19 — Authentic high-contrast woodcut Roman Pillar plates only:** Never substitute soft, airbrushed grey AI-rendered columns for the brand's Roman pillar. Always use the authentic, razor-sharp two-tone hand-engraved plates extracted directly from `OTIUM_Visual_Identity_Guidelines_v1.1.pdf` (`assets/plate-oculus.png`, `assets/plate-column-top.png`, `assets/plate-capital.png`, `assets/plate-capital-cutout.png`, `assets/plate-pillar-full.png`), with stark `#F2F1EE` chalk highlights and deep `#0A0A0A` ink shadows (zero foggy grey midtone wash).
- **2026-12-19 — Official OTIUM O-mark geometry (crucial):** Ring ratio `r / R = 0.577` with gap `25°–65°` clockwise from 12 o'clock; separated Afternoon wedge is **narrower (`28°` angular span, `31°–59°`)**, **lifted radially outward by `0.21 × R` along `44.5°`**, and **tilted clockwise by `+11.5°`** around its lifted centroid. Apply identically across the standalone SVGs, all logotypes, every Oculus, every Post 03 sculptural ring, every Post 04 panoramic ring, and Post 05's optical portal wedges.
- **2026-12-19 — Roman Antiquity × Vintage Tech aesthetic + varied editorial backgrounds (Cosmos.so inspired):** Fuse classical Roman architectural engravings with vintage analog tech imagery (stippled 90s desktop workstations, 35mm motion-blur aerospace film, heavy monochrome chrome combination hardware) strictly re-graded into OTIUM's 5-colour palette (`#F2F1EE`, `#0A0A0A`, `#63635D`, `#C9C8C4`, `#C4512F`), paired with varied creative backgrounds (Swiss terracotta modular grids, full-bleed film photography, dark architectural grids, and Paper/halftone-Ink split horizons).
