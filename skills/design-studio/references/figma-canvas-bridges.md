# Figma & canvas bridges (verified Dec 2026)

The default pipeline needs none of this: PNG/PDF/SVG/HTML are delivered directly. Use a bridge only when the user wants an editable Figma/canvas file.

## A. SVG paste (free, zero setup)
Logos, icons, vector graphics: copy the `.svg` text (or open file → select all → copy) and paste into Figma. Layers stay editable vectors. HTML-only effects (blend modes, filters, live text styling) may flatten; outline text for logos.

## B. Official Figma MCP — Code to canvas (free on Starter)
- Tool: `generate_figma_design`. Captures running UI/HTML into editable layers (new file, existing file, or clipboard). Starter plans are eligible; the tool is exempt from read rate limits.
- Documented clients: Claude Code, Codex, Cursor, VS Code, Warp, others. Antigravity isn't listed; community workaround: Figma Desktop MCP at `http://127.0.0.1:3845/mcp` (enable in Figma Desktop actions → "Enable desktop MCP server"). A Figma plugin also exists in the Antigravity marketplace.
- Write to canvas (`use_figma`: native frames, components, auto layout, variables) needs a paid Professional/Education/Org/Enterprise plan.
- Read tools: Starter/View/Collab 20 calls per month.
- Fonts must be uploaded to your Figma account.
Docs: https://developers.figma.com/docs/figma-mcp-server/

## C. Free open-source Figma write bridges
- `grab/cursor-talk-to-figma-mcp`: local WebSocket server + Figma plugin; read and modify the open file. MIT.
- `southleft/figma-console-mcp`: Desktop Bridge plugin (Figma Desktop → Plugins → Development → Import plugin from manifest). Check licence before relying on it.
- `GLips/Figma-Context-MCP` (Framelink): read-only layout/style context. MIT.
- `kbishopzz/HTML-to-Figma`, `mike2151/html-to-figma`: HTML → layers; small projects.
Setup pattern: install the Figma plugin in Figma Desktop, start the bridge server (`bunx`/`npx` per README), add the MCP server entry to Antigravity MCP config, join the channel from the plugin.

## D. Free canvases with native MCP
- OpenPencil (openpencil.dev): opens/saves `.fig` and Sketch files, MCP built in. MIT.
- Penpot (help.penpot.app/mcp): official MCP, no stated call caps; keep the Penpot tab open.
- Google Stitch: free daily credits; Antigravity marketplace plugin `stitch`; produces `DESIGN.md`.
- Also: Paper.design (100 free MCP calls/week), pen.dev (5 free agent-days/month), Canva connector (Free works; resize and brand kit need Pro), Doop.

## E. Optional community skills to install on top
```
npx impeccable install                         # steering verbs, critique, audit (pbakaus/impeccable)
npx skills add https://github.com/Leonxlnx/taste-skill
npx skills@latest add emilkowalski/skills
npx getdesign@latest add stripe                # DESIGN.md from VoltAgent/awesome-design-md
git clone https://github.com/nextlevelbuilder/ui-ux-pro-max-skill
git clone https://github.com/kaankiziltug/logo-design-skill
```
Inspect before installing; these run third-party code/prompts.
