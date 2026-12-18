# Swarm Research & Data-Collection Playbook

Rules and workflow for when an AI swarm scours the internet to populate and verify `docs/hubs/*.md` and `docs/routes/**/*.md` for **Sakay sa Cebu**.

---

## 1. Strict Geographic Scope
- **In Scope:** **Carmen (light stretch) & Danao City** → Compostela → Liloan → Consolacion → Mandaue (Pacific Mall, Highway Seno, Parkmall, A.S. Fortuna, Subangdaku) → **Main Cebu City** (SM Mabolo / North Bus Terminal, Ayala Center Cebu, IT Park / Lahug / Banilad / Talamban, Fuente Osmeña / Capitol, Downtown / Colon / Carbon, plus optional MyBus/CIBUS links from SM Mabolo).
- **Out of Scope (skip for now):** Deep South Cebu (Talisay, Minglanilla, Naga, Carcar, southern towns) and internal Mactan/Cordova feeder routes.

---

## 2. Corridor Sharding (Zero Merge Conflicts)
Split parallel swarm workers by folder bucket — **one Markdown file per route** so workers never edit the same file:
1. **Shard 1 — Hubs & Highway Coordinates (`docs/hubs/*.md`)**: Run FIRST. Verify exact **highway-side / loading-bay** coordinates for every hub via OpenStreetMap Overpass/Nominatim (never inland town plazas).
2. **Shard 2 — North Highway (`docs/routes/north-highway/`)**: Carmen/Danao/Compostela/Liloan/Consolacion → Mandaue / NBT (`27`, `26`, `25`, `24`, North Provincial buses).
3. **Shard 3 — Mandaue Connectors (`docs/routes/mandaue-connectors/`)**: Mandaue Highway / Pacific Mall / Parkmall / A.S. Fortuna ↔ Cebu City (`21A`, `21B`, `21D`, `22A`, `22B`, `22I`, `23`).
4. **Shard 4 — Main Cebu City Core (`docs/routes/cebu-city/`)**: Key jeepneys & modern PUJs radiating from SM Mabolo, Ayala, IT Park, Talamban, Fuente, and Colon (`01K`, `03B`, `03Q`, `04L`, `04C`, `04I`, `06H`, `10H`, `12L`, `13B`, `13C`, `14D`, `17B`).
5. **Shard 5 — City & Shuttle Buses (`docs/routes/buses/`)**: `MyBus` (SM City Cebu ↔ Parkmall / SM Seaside / Airport), `CIBUS` (IT Park ↔ Fuente / Il Corso), modern shuttle lines.

---

## 3. Source Priority & Trust Tiers
Always cite URLs in `sources:` and set `confidence:` honestly:
- **Tier 1 (`verified`):** OpenStreetMap `route=bus` / `route=share_taxi` relations, LTFRB Region VII issuances / LPTRP route maps, official MyBus / CIBUS / operator schedules & maps.
- **Tier 2 (`community`):** Established Cebu commuter guides (CebuJeepneys, CommuteCebu, Wikipedia Cebu jeepney list) and local Cebu news advisories (SunStar Cebu, CDN Digital, The Freeman).
- **Tier 3 (`draft` — corroboration only):** `r/Cebu` threads, commuter blogs, social posts. Never mark `verified` from a single forum post; note any uncertainty explicitly in the Markdown body.

---

## 4. Anti-Detour & Anti-Hallucination Checklist (Mandatory)
Every swarm worker MUST obey these rules before committing a route file:
1. **Never guess `lat, lng` from memory.** Query OpenStreetMap (Overpass/Nominatim) or reuse verified hub coordinates from `docs/hubs/*.md`.
2. **Keep highway trunk anchors minimal.** A route running straight down Cebu North Road only needs `Origin → real branch turn (if any) → Destination` in `routingAnchors` — NOT 15 guessed intermediate town coordinates that pull OSRM off the national highway into side streets (the "Compostela inland jog" bug).
3. **Separate `landmarks` from `routingAnchors`.** Put intermediate towns/malls (Compostela, Liloan, SM Consolacion, Pacific Mall) in `landmarks` and `hubs`, not as inland routing detours.
4. **Check OSM relations first for city loops.** Downtown Cebu (Colon, P. del Rosario, Jakosalem, Sanciangko, Mabolo) has strict one-way streets. Record `osmRelationId` when an OSM transit relation exists; otherwise verify outbound and inbound turn streets separately.
5. **Distinguish shared codes cleanly.** If traditional PUJ and modern PUJ share a code (e.g. `01K` or `27`) with different routes/endpoints, use unique slug IDs (`01k-traditional-...` vs `01k-modern-...`) or list both under `vehicleTypes` if the path is identical.
6. **Keep `fare: null`.** Do not invent or hardcode fares (deferred).

---

## 5. Post-Swarm Verification Pipeline
1. Register new `.md` files in `docs/manifest.json` and check them off in `docs/ROSTER.md`.
2. Run road-snapping (`node scripts/snap-routes.mjs`) to rebuild `docs/polylines.json`.
3. Inspect automated detour warnings (flag any leg where road distance > `1.5x` straight-line distance or exits the expected highway).
4. Visually spot-check new routes on the map before promoting `confidence` from `draft` → `community` / `verified`.
