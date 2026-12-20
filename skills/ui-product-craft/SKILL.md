---
name: ui-product-craft
description: Craft rules for web and mobile UI: landing pages, app screens, dashboards and components built as HTML/CSS with a DESIGN.md token contract, steering verbs and motion craft. Use with design-studio when the user asks for a UI design, screen, component or website.
---

# UI & product craft

## Setup
1. `DESIGN.md` is the contract: voice, palette tokens with usage rules, type scale, spacing (4/8px base), radii, shadows, motion, non-negotiables, banned patterns, `## Learned rules`. Keep the overview short; put per-component notes below.
2. Emit `tokens.css` (custom properties) and build from tokens only.
3. Design the job first: what is the one action? Place it where the category puts it and end the page on it. Never invent claims, logos or testimonials.
4. Deal directions with `deal.mjs --format ui`; produce 3 quick mockups on one page if direction is unclear, then pick.

## Craft
- Hierarchy through scale and weight, 1.25 or 1.333 scale; body 16–18px, measure 45–75ch.
- Spend boldness once (one hero gesture); everything else quiet. Cards are earned, not default; avoid cards in cards.
- Tinted neutrals, 1px `rgba` borders, layered shadows, inner top highlights on dark UI.
- Layout: asymmetric grids beat centred stacks; use real content lengths.
- States: hover, focus-visible, active, disabled, loading, empty, error. Empty states invite action; errors explain the fix.
- Copy: sentence case, active verbs ("Save changes", not "Submit"), one name per action throughout.

## Motion (Emil Kowalski-style)
Enter: `ease-out` 150–300ms. Exit: `ease-in`, faster. Animate `transform` and `opacity` only; never `transition: all`. Springs for gestures; interruptible animations; honour `prefers-reduced-motion`. No motion on frequent keyboard actions.

## Steering verbs (apply to a named target)
`bolder` amplify a safe design · `quieter` tone down · `distill` remove what isn't needed · `typeset` fix type/hierarchy · `layout` spacing and rhythm · `colorize` add colour to grey · `polish` final pass · `harden` edge cases and overflow · `critique` scored UX review · `audit` accessibility/performance. Narrow targets beat whole-page requests.

## Stress test (`break-ui`)
Try worst-case data: very long names, one-letter names, 5-digit counts, empty lists, RTL, 320px width. Fix overflow with real constraints, not clipping.

## Verify
Render desktop (1440) and mobile (390) via `render.mjs --slides 0`, run `sloplint.mjs --format ui`, inspect both PNGs. Target contrast >= 4.5:1, tap targets >= 44px, visible focus.
