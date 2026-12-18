# Frontmatter & File Schema

Every hub and route file uses standard YAML frontmatter delimited by `---`, followed by concise Markdown commuter notes.

## Hub (`docs/hubs/*.md`)
```yaml
id: sm-mabolo-nbt
name: SM City Cebu / North Bus Terminal
shortName: SM Mabolo / NBT
zone: Cebu City (North Reclamation)
lat: 10.3120
lng: 123.9188
coordSource: osm_node                  # osm_node | google_maps_pin | verified_gps (NEVER llm_guess)
aliases: ["SM City Cebu", "SM Mabolo", "North Bus Terminal", "NBT"]
```
- **Highway Placement Rule**: Hub `lat`/`lng` MUST sit directly on the **actual National Highway shoulder or terminal loading bay** (never an inland town plaza or municipal hall 150m off the highway). Otherwise road-snapping will jog off the highway into residential side streets.
- **Body**: 1–3 sentences describing boarding bays, landmarks, and typical transfers.

## App Config (`docs/config.json`)
Central source for UI/domain metadata (never hardcoded inside components):
- `app`: `{ title, subtitle }`
- `tabs`: ordered tab IDs & labels (`explore`, `trace`, `directory`)
- `corridors`: ordered `{ id, label }` groups shown in the Routes directory
- `vehicles`: `{ label, shortLabel }` per vehicle type
- `vehicleFilterOrder`: chip order for Explore filters
- `boardingModes`: human-readable boarding labels (`terminal`, `highway_hail`, `hybrid`)
- `quickHubIds`, `walkRadiiMeters`, `defaultTrace`, `labels`

## Route (`docs/routes/<corridor>/*.md`)
```yaml
id: 27-danao-nbt
code: "27"
origin: "Danao"
destination: "SM Mabolo"
via: "A.S. Fortuna"                         # Optional: 1 short differentiator (no arrow chains)
signboard: "27 DANAO / SM MABOLO / NBT"     # Actual physical jeep/bus placard
corridor: north-highway
vehicleTypes: ["multicab", "modern_puj"]   # traditional_puj | multicab | modern_puj | provincial_bus | city_bus
boardingMode: highway_hail                  # terminal | highway_hail | hybrid
color: "#2563eb"
confidence: draft                           # verified | community | draft
fare: null                                  # Reserved / deferred; do not estimate fares in UI
hubs: ["danao-terminal", "compostela-plaza", "liloan-highway", "sm-consolacion", "pacific-mall-mandaue", "highway-seno-mandaue", "sm-mabolo-nbt"]
directions:
  outbound:
    via: "M.J. Cuenco"                      # Optional per-direction override (e.g. one-way loops like 03B)
    osmRelationId: null                     # Optional: exact OSM route=bus/share_taxi relation ID (preferred when available)
    # Minimal shaping anchors ON the actual road (Origin -> real branch turns only -> Destination)
    # Do NOT pack approximate inland town dots along a straight national highway!
    routingAnchors:
      - [10.5208, 124.0273, "Danao Public Market / Highway"]
      - [10.3302, 123.9369, "Highway Seno / M.C. Briones"]
      - [10.3120, 123.9188, "SM Mabolo / North Bus Terminal"]
    # Human-readable landmarks/towns for search, display spine, and Google Maps links
    landmarks:
      - "Danao Public Market / Terminal"
      - "Compostela (National Highway)"
      - "Liloan Poblacion (National Highway)"
      - "SM City Consolacion"
      - "Pacific Mall Mandaue"
      - "Highway Seno"
      - "SM Mabolo / North Bus Terminal"
  inbound:
    osmRelationId: null
    routingAnchors:
      - [10.3120, 123.9188, "SM Mabolo / North Bus Terminal"]
      - [10.3302, 123.9369, "Highway Seno / M.C. Briones"]
      - [10.5208, 124.0273, "Danao Public Market / Highway"]
    landmarks:
      - "SM Mabolo / North Bus Terminal"
      - "Highway Seno"
      - "Pacific Mall Mandaue"
      - "SM City Consolacion"
      - "Liloan Poblacion (National Highway)"
      - "Compostela (National Highway)"
      - "Danao Public Market / Terminal"
sources:
  - "URL or citation (required for every route)"
```
- **Derived Display Naming (`src/utils/routeNaming.ts`)**: Never store `name` or arrow-chained `directions.*.label` in route files. Card titles render as `"{origin} to {destination}"` with an optional subtle `"via {via}"` tag; direction headings render as `"To {target}"` (with optional `"· via {dir.via || route.via}"`).

## Geometry & Coordinate Guardrails (Anti-Detour Rules)
1. **Separate `routingAnchors` from `landmarks`**:
   - For highway trunk routes (Carmen/Danao → NBT), OSRM naturally stays on Cebu North Road when given only `Origin → genuine branch turn (if any) → Destination`. Adding approximate intermediate town-center coordinates forces side-street U-turns and zig-zags.
   - Keep intermediate towns/malls in `landmarks` and `hubs` (for search, display, and transfer matching) rather than forcing OSRM through inland pins.
   - *(Note: Legacy seed files currently use `waypoints`; when swarm verification runs, migrate each route to verified `routingAnchors` + `landmarks` or `osmRelationId`.)*
2. **Zero LLM-Guessed Coordinates**:
   - Every coordinate in `hubs/*.md` and `routingAnchors` MUST be fetched from OpenStreetMap (Overpass / Nominatim) or verified Google Maps pin coordinates — never guessed from memory.
3. **Prefer OSM Transit Relations First**:
   - For Cebu City jeepney loops (`01K`, `03B`, `04L`, `13C`, `21B`, `22B`, etc.) where one-way downtown streets matter, check OpenStreetMap `route=bus` / `route=share_taxi` relations first and record `osmRelationId`.
4. **Directional Asymmetry**:
   - Always keep `outbound` and `inbound` separate (especially around Colon, P. del Rosario, Jakosalem, Mabolo, and Mandaue Highway turnarounds).
5. **Deferred Fares**:
   - Keep `fare: null` reserved so crowd-verified fare matrices can be added later without breaking the schema.
