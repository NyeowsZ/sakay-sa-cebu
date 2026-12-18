# Sakay sa Cebu — Knowledge Base

A calm, visual **"trace-to-trace"** Cebu transit explorer focused on the **Carmen / Danao → Main Cebu** corridor (Mandaue, SM Mabolo / North Bus Terminal, Ayala, IT Park, and Colon Downtown).

## Philosophy
Instead of rigid schedule-based routing, Sakay sa Cebu acts as an interactive commuter whiteboard:
1. **Tap a Place** on the map to see which jeepneys, multicabs, modern PUJs, or buses pass nearby.
2. **Trace A ↔ B** to compare routes leaving your origin (Blue) against routes reaching your destination (Amber), highlighting overlapping transfer hubs and direct Green rides.
3. **Inspect & Export** route spines, signboards, Google Maps / Street View checkpoints, and `.kml` overlays for Google My Maps.

## Live Source of Truth
All hubs (`docs/hubs/*.md`) and routes (`docs/routes/**/*.md`) are Markdown files with YAML frontmatter, indexed by `docs/manifest.json` and parsed directly in the browser at runtime. Road-following geometry is cached in static `docs/polylines.json`.

Key planning & data docs:
- `docs/SCHEMA.md` — Frontmatter contract + anti-detour geometry & coordinate rules
- `docs/SWARM_GUIDE.md` — Research playbook, source priority, and guardrails for swarm data collection
- `docs/ROSTER.md` — Master Carmen/Danao → Main Cebu route checklist & verification status

## How to Add a Route or Hub
1. Add a `.md` file under `docs/hubs/` or `docs/routes/<corridor>/` matching `docs/SCHEMA.md`.
2. Register the relative path in `docs/manifest.json`.
3. Update `docs/ROSTER.md` checklist status.
4. Run `node scripts/snap-routes.mjs` to snap anchor waypoints onto real Cebu roads (`docs/polylines.json`), then reload — zero build step required.
