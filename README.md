# Design Studio Plugin + OTIUM Brand Project

A complete, portable **Antigravity Design Studio workflow plugin** bundled with the **OTIUM** brand identity & social media design project (`project/otium-social/`).

![OTIUM Campaign Feed Preview](project/otium-social/feed-preview/out/render.png)

---

## Repository Structure

```text
Design-studio-plugin/
├── plugin.json                  # Antigravity plugin manifest
├── agents/                      # design-director subagent
├── rules/                       # Always-on routing rules (AGENTS.md)
├── skills/                      # Design Studio orchestrator + craft skills
│   ├── design-studio/           # Scripts (render, sloplint, deal, svg-audit, studio-wrap) & references
│   ├── social-carousel-craft/
│   ├── logo-brand-craft/
│   ├── background-visual-craft/
│   └── ui-product-craft/
├── assets/                      # Bundled local open-source fonts (fonts.css) & logo
└── project/
    └── otium-social/            # Complete OTIUM brand identity & social system
        ├── DESIGN.md            # Brand tokens, typography, signature moves & learned rules
        ├── build-posts.mjs      # Master generator for Posts 01–05 (portable paths)
        ├── assets/              # Vector logos, fonts, woodcut & photographic plates
        ├── feed-preview/        # 3×3 campaign feed overview
        ├── post-01-otium-negotium/   # 7 slides — "The Refracted Temple"
        ├── post-02-custom-ai/        # 7 slides — "Inside the Palazzo"
        ├── post-03-five-beliefs/     # 7 slides — "Roman Antiquity × Vintage Tech"
        ├── post-04-how-we-work/      # 6 slides — "The Panoramic Trajectory"
        ├── post-05-work-that-drains/ # 4 slides + 3 Slide 03 options — "The Gravity Equation"
        └── profile-picture/          # 8 IG avatar concepts + pure SVGs + Light/Dark board
```

---

## OTIUM Highlights

### Instagram Profile Picture Exploration (8 Concepts)
![OTIUM Profile Picture Selection Board](project/otium-social/profile-picture/board-out/render.png)

### Quick Visual Links
- **Campaign Feed Preview:** `project/otium-social/feed-preview/out/render.png`
- **Post 01 Contact Sheet:** `project/otium-social/post-01-otium-negotium/out/contact-sheet.png`
- **Post 02 Contact Sheet:** `project/otium-social/post-02-custom-ai/out/contact-sheet.png`
- **Post 03 Contact Sheet:** `project/otium-social/post-03-five-beliefs/out/contact-sheet.png`
- **Post 04 Contact Sheet:** `project/otium-social/post-04-how-we-work/out/contact-sheet.png`
- **Post 05 Contact Sheet:** `project/otium-social/post-05-work-that-drains/out/contact-sheet.png`
- **Interactive previews:** Open any post's `studio.html` directly in Chrome or Edge.

---

## How to Use the Design Studio Workflow

### 1. Requirements
- **Node.js 20+**
- **Chrome or Edge** (auto-detected; override with `CHROME_PATH` env var if needed)

### 2. Install as an Antigravity Plugin (optional)
Copy the plugin files (everything except `project/`) into your Antigravity plugins folder:

- **Windows:** `%USERPROFILE%\.gemini\config\plugins\design-studio\`
- **macOS / Linux:** `~/.gemini/config/plugins/design-studio/`

Then ask Antigravity:
> "Design a 7-slide Instagram carousel about X" · "Logo + brand sheet for Y" · "Landing page hero for Z"

Steering verbs after a first pass: `bolder`, `quieter`, `distill`, `typeset`, `colorize`, `layout`, `polish`, `critique`, `audit`, `3 variants`, `learn-taste`.

### 3. Re-render or Edit the OTIUM Project
All generator scripts use portable relative paths:

```bash
# Rebuild all 5 post HTML files from build-posts.mjs
node project/otium-social/build-posts.mjs

# Rebuild the 8 profile picture artboards + SVGs
node project/otium-social/profile-picture/build-pfp.mjs

# Lint a carousel (anti-slop check)
node skills/design-studio/scripts/sloplint.mjs --input project/otium-social/post-02-custom-ai/design.html --width 1080 --height 1350 --format carousel

# Render 2x PNGs + PDF + contact sheet
node skills/design-studio/scripts/render.mjs --input project/otium-social/post-02-custom-ai/design.html --out project/otium-social/post-02-custom-ai/out --width 1080 --height 1350 --scale 2 --slides auto --pdf --contact-sheet
```

---

## Core Plugin Scripts (`skills/design-studio/scripts/`)
```bash
node fetch-fonts.mjs [--check]
node deal.mjs --format carousel --count 3 [--mood warm] [--record <id>]
node render.mjs --input design.html --out out --width 1080 --height 1350 --scale 2 --slides auto --pdf --contact-sheet
node sloplint.mjs --input design.html --width 1080 --height 1350 --format carousel
node svg-audit.mjs --input logo.svg
node studio-wrap.mjs --input design.html --out studio.html --width 1080 --height 1350 --safe-zone ig-carousel
```

See `skills/design-studio/references/figma-canvas-bridges.md` for free Figma import options (direct SVG paste, Code-to-Canvas, open-source bridges).
