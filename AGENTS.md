# Agency Design Studio — Shared Workspace Rules

This repository is the shared design workspace for the agency. Every team member must get consistent, high-craft results using the skills, agents, references, fonts, and scripts committed to this repository.

## Mandatory Repo-First Discovery
- **Skills (`skills/`):** Always prefer skills in this repository's `skills/` folder over global/external design skills. `.agents/skills.json` automatically registers every skill under `skills/` (including any newly added skill folders). Before starting a task, check `skills/` if a new skill may have been added.
- **Agents (`agents/`):** Check `agents/` for team agent definitions (currently `agents/design-director.md` plus any new agent `.md` files added there) and follow or delegate to them whenever appropriate.
- **Toolchain Root:** Resolve Design Studio paths directly from this repository root:
  - Scripts: `skills/design-studio/scripts/`
  - References: `skills/design-studio/references/`
  - Local Fonts: `assets/fonts/fonts.css`

## Design Studio Rules (from `rules/AGENTS.md`)

When the user asks for any visual design (social post, carousel, logo, brand asset, background, poster, deck, UI screen or component):

1. Activate the `design-studio` skill first, then the matching craft skill from `skills/` (`social-carousel-craft`, `logo-brand-craft`, `background-visual-craft`, `ui-product-craft`, or any newly added craft skill in `skills/`).
2. Build with HTML/CSS/SVG artboards. Never let a raster image generator render real text. Use `image-generator` only for no-text photography, 3D or texture.
3. Never ship defaults: no Inter/Roboto/Arial display type, no purple-blue gradients, no eyebrow labels above every heading, no identical rounded cards. Read `skills/design-studio/references/anti-slop-bible.md`.
4. Deal 3 distinct directions with `skills/design-studio/scripts/deal.mjs` unless the user supplied a `DESIGN.md` or references.
5. Always render with `skills/design-studio/scripts/render.mjs` and lint with `skills/design-studio/scripts/sloplint.mjs` (or `skills/design-studio/scripts/svg-audit.mjs` for logos). Fix every FLOOR failure.
6. Open the rendered PNG or contact sheet with `read_file` and critique it against `skills/design-studio/references/visual-qa-rubric.md` before delivering. Score honestly.
7. Deliver clickable links to PNG, PDF, SVG, and **live browser preview links** for HTML outputs (`studio.html`, `design.html`). Never deliver HTML results only as `file://` links (clicking `file://` opens raw HTML in the editor instead of rendering it). Always ensure `node skills/design-studio/scripts/preview-server.mjs` is running (default `http://127.0.0.1:4173`) and link HTML outputs as `http://127.0.0.1:4173/<relative-path>/studio.html` (and `/design.html`) so clicking them opens and runs directly in the browser for the designer. Never invent stats, quotes or client logos.
8. Write outputs to the project folder (never the Desktop root) under `design/<project-name>/` (or `project/<project-name>/` when working on an existing project under `project/`).
