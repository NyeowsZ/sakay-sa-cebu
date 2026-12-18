import { findPassingRoutes, compareTrace } from '../engine/traceMatcher.js';
import { escapeHtml } from '../utils/dom.js';

function snapLandmarkToPath(lat, lng, latlngs) {
  let bestD2 = Infinity;
  let bestPt = null;
  for (let i = 0; i < latlngs.length - 1; i++) {
    const [aLat, aLng] = latlngs[i];
    const [bLat, bLng] = latlngs[i + 1];
    const dx = bLng - aLng;
    const dy = bLat - aLat;
    const t = dx === 0 && dy === 0 ? 0 : Math.max(0, Math.min(1, ((lng - aLng) * dx + (lat - aLat) * dy) / (dx * dx + dy * dy)));
    const pLat = aLat + t * dy;
    const pLng = aLng + t * dx;
    const dLat = (lat - pLat) * 111320;
    const dLng = (lng - pLng) * 109500;
    const d2 = dLat * dLat + dLng * dLng;
    if (d2 < bestD2) { bestD2 = d2; bestPt = [pLat, pLng]; }
  }
  return bestPt ? { distMeters: Math.sqrt(bestD2), pt: bestPt } : null;
}

const LAT_M = 111320;
const LNG_M = 109500;
const OVERLAP_CELL = 0.0005; // ~55m grid cell at Cebu latitude (covers MATCH_DIST & CLAIM_DIST)
const SAMPLE_STEP_M = 35;    // Guarantee overlapping segments never miss each other
const MATCH_DIST_M = 48;     // Catch opposite carriageways of divided highways
const MATCH_DIST2 = MATCH_DIST_M * MATCH_DIST_M;
const CLAIM_DIST2 = 52 * 52;
const MIN_RUN_LEN_M = 55;    // Skip brief crossroad intersections

function cellCoord(lat, lng) {
  return [Math.round(lat / OVERLAP_CELL), Math.round(lng / OVERLAP_CELL)];
}

function dist2Meters(aLat, aLng, bLat, bLng) {
  const dy = (aLat - bLat) * LAT_M;
  const dx = (aLng - bLng) * LNG_M;
  return dx * dx + dy * dy;
}

function densifyPath(latlngs, stepM = SAMPLE_STEP_M) {
  if (latlngs.length < 2) return latlngs;
  const out = [latlngs[0]];
  for (let i = 1; i < latlngs.length; i++) {
    const [aLat, aLng] = latlngs[i - 1];
    const [bLat, bLng] = latlngs[i];
    const len = Math.sqrt(dist2Meters(aLat, aLng, bLat, bLng));
    const steps = Math.max(1, Math.ceil(len / stepM));
    for (let k = 1; k <= steps; k++) {
      const t = k / steps;
      out.push([aLat + (bLat - aLat) * t, aLng + (bLng - aLng) * t]);
    }
  }
  return out;
}

function simplifyRun(pts, tolM = 1.8) {
  if (pts.length <= 2) return pts;
  const tol2 = tolM * tolM;
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const prev = out[out.length - 1];
    const cur = pts[i];
    const next = pts[i + 1];
    const abx = (next[1] - prev[1]) * LNG_M;
    const aby = (next[0] - prev[0]) * LAT_M;
    const apx = (cur[1] - prev[1]) * LNG_M;
    const apy = (cur[0] - prev[0]) * LAT_M;
    const ab2 = abx * abx + aby * aby;
    const t = ab2 === 0 ? 0 : Math.max(0, Math.min(1, (apx * abx + apy * aby) / ab2));
    const dx = apx - abx * t;
    const dy = apy - aby * t;
    if (dx * dx + dy * dy > tol2) out.push(cur);
  }
  out.push(pts[pts.length - 1]);
  return out;
}

function pathLengthMeters(pts) {
  let len = 0;
  for (let i = 1; i < pts.length; i++) {
    len += Math.sqrt(dist2Meters(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]));
  }
  return len;
}

function offsetPathPx(map, latlngs, offsetPx) {
  if (!map || !offsetPx || latlngs.length < 2) return latlngs;
  const raw = latlngs.map((ll) => map.latLngToLayerPoint(ll));
  const pts = [raw[0]];
  for (let i = 1; i < raw.length; i++) {
    const prev = pts[pts.length - 1];
    if (Math.hypot(raw[i].x - prev.x, raw[i].y - prev.y) >= 0.05) pts.push(raw[i]);
  }
  if (pts.length < 2) return latlngs;

  const segNormals = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const dx = pts[i + 1].x - pts[i].x;
    const dy = pts[i + 1].y - pts[i].y;
    const len = Math.hypot(dx, dy) || 1;
    segNormals.push([-dy / len, dx / len]);
  }

  const out = [];
  for (let i = 0; i < pts.length; i++) {
    let nx, ny, scale = 1;
    if (i === 0) {
      [nx, ny] = segNormals[0];
    } else if (i === pts.length - 1) {
      [nx, ny] = segNormals[segNormals.length - 1];
    } else {
      const n0 = segNormals[i - 1];
      const n1 = segNormals[i];
      const bx = n0[0] + n1[0];
      const by = n0[1] + n1[1];
      const blen = Math.hypot(bx, by);
      if (blen < 1e-3) {
        [nx, ny] = n1;
      } else {
        nx = bx / blen;
        ny = by / blen;
        const dot = Math.max(0.45, nx * n1[0] + ny * n1[1]);
        scale = Math.min(2.2, 1 / dot);
      }
    }
    const p = map.layerPointToLatLng([pts[i].x + nx * offsetPx * scale, pts[i].y + ny * offsetPx * scale]);
    out.push([p.lat, p.lng]);
  }
  return out;
}

let cachedMergedKey = '';
let cachedMergedRuns = [];

function buildMergedRuns(slots) {
  const routeIdsSeen = new Set(slots.map((s) => s.item.route.id));
  if (routeIdsSeen.size < 2) return [];

  const cacheKey = slots.map((s) => `${s.item.route.id}:${s.dirKey}:${s.item.color}:${s.rawLatLngs.length}`).join('|');
  if (cacheKey === cachedMergedKey) return cachedMergedRuns;

  const grid = new Map();
  const routeMeta = new Map();
  const denseSlots = [];

  for (const s of slots) {
    const rid = s.item.route.id;
    if (!routeMeta.has(rid)) {
      routeMeta.set(rid, { id: rid, code: s.item.route.code, name: s.item.route.name, color: s.item.color });
    }
    const densePts = densifyPath(s.rawLatLngs);
    denseSlots.push({ rid, dirKey: s.dirKey, pts: densePts });
    for (let i = 0; i < densePts.length; i++) {
      const [lat, lng] = densePts[i];
      const [r, c] = cellCoord(lat, lng);
      const key = `${r}:${c}`;
      let list = grid.get(key);
      if (!list) { list = []; grid.set(key, list); }
      list.push([lat, lng, rid, s.dirKey]);
    }
  }

  const getPointInfo = (lat, lng) => {
    const [r, c] = cellCoord(lat, lng);
    const routes = new Set();
    const dirs = new Set();
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const list = grid.get(`${r + dr}:${c + dc}`);
        if (!list) continue;
        for (let k = 0; k < list.length; k++) {
          const pt = list[k];
          if (dist2Meters(lat, lng, pt[0], pt[1]) <= MATCH_DIST2) {
            routes.add(pt[2]);
            dirs.add(pt[3]);
          }
        }
      }
    }
    if (routes.size < 2) return null;
    const sortedRoutes = [...routes]
      .map((id) => routeMeta.get(id))
      .filter(Boolean)
      .sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true }));
    const sig = sortedRoutes.map((rm) => rm.id).join(',');
    const colors = [...new Set(sortedRoutes.map((rm) => rm.color).filter(Boolean))];
    return { sig, colors, routes: sortedRoutes, dirs };
  };

  // Exact radius spatial claim grid — committed PER SLOT so splits never punch holes in themselves
  const claimedGrid = new Map();
  const isClaimed = (lat, lng) => {
    const [r, c] = cellCoord(lat, lng);
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const list = claimedGrid.get(`${r + dr}:${c + dc}`);
        if (!list) continue;
        for (let k = 0; k < list.length; k++) {
          if (dist2Meters(lat, lng, list[k][0], list[k][1]) <= CLAIM_DIST2) return true;
        }
      }
    }
    return false;
  };
  const addClaimed = (pts) => {
    for (let i = 0; i < pts.length; i++) {
      const [lat, lng] = pts[i];
      const [r, c] = cellCoord(lat, lng);
      const key = `${r}:${c}`;
      let list = claimedGrid.get(key);
      if (!list) { list = []; claimedGrid.set(key, list); }
      list.push([lat, lng]);
    }
  };

  const runs = [];
  for (const ds of denseSlots) {
    const pts = ds.pts;
    const slotClaims = [];
    let current = [];
    let meta = null;

    const flushRun = () => {
      if (current.length >= 2 && meta && pathLengthMeters(current) >= MIN_RUN_LEN_M) {
        runs.push({ pts: simplifyRun(current), colors: meta.colors, routes: meta.routes, hasOut: meta.hasOut, hasIn: meta.hasIn });
        slotClaims.push(current);
      }
      current = [];
    };

    for (let i = 0; i < pts.length; i++) {
      const [lat, lng] = pts[i];
      if (isClaimed(lat, lng)) {
        // Bridge endpoint into current run so adjacent segments stay visually connected
        if (meta && current.length >= 1) current.push(pts[i]);
        flushRun();
        meta = null;
        continue;
      }
      const info = getPointInfo(lat, lng);
      if (info) {
        if (!meta) {
          meta = { sig: info.sig, colors: info.colors, routes: info.routes, hasOut: info.dirs.has('outbound'), hasIn: info.dirs.has('inbound') };
          current = [pts[i]];
        } else if (info.sig === meta.sig) {
          meta.hasOut = meta.hasOut || info.dirs.has('outbound');
          meta.hasIn = meta.hasIn || info.dirs.has('inbound');
          current.push(pts[i]);
        } else {
          // Bridge seamlessly to the next route set with zero gap
          current.push(pts[i]);
          flushRun();
          meta = { sig: info.sig, colors: info.colors, routes: info.routes, hasOut: info.dirs.has('outbound'), hasIn: info.dirs.has('inbound') };
          current = [pts[i]];
        }
      } else {
        flushRun();
        meta = null;
      }
    }
    flushRun();
    for (const seg of slotClaims) addClaimed(seg);
  }

  cachedMergedKey = cacheKey;
  cachedMergedRuns = runs;
  return runs;
}

export function buildRenderSpec(state) {
  const routesToDraw = [];
  let overlapHubs = [];

  if (state.activeTab === 'trace' && state.traceFrom && state.traceTo) {
    const trace = compareTrace(state.routes, state.hubs, state.traceFrom, state.traceTo, state.radiusMeters, state.vehicleFilter);
    overlapHubs = trace.overlapHubs;
    for (const d of trace.directRoutes) {
      routesToDraw.push({ route: d.route, color: '#10b981', weight: 5, opacity: 0.92, role: 'Direct' });
    }
    for (const m of trace.fromRoutes) {
      if (state.tracePair && state.tracePair.fromRouteId && state.tracePair.fromRouteId !== m.route.id) continue;
      routesToDraw.push({ route: m.route, color: '#2563eb', weight: 4.5, opacity: 0.85, role: 'From A' });
    }
    for (const m of trace.toRoutes) {
      if (state.tracePair && state.tracePair.toRouteId && state.tracePair.toRouteId !== m.route.id) continue;
      routesToDraw.push({ route: m.route, color: '#d97706', weight: 4.5, opacity: 0.85, role: 'To B', dashArray: '6 4' });
    }
  } else {
    const shownIds = new Set([...state.pinnedRouteIds]);
    if (state.activeRouteId) shownIds.add(state.activeRouteId);
    if (state.hoveredRouteId) shownIds.add(state.hoveredRouteId);

    if (state.activeTab === 'explore' && state.selectedSpot && shownIds.size === 0) {
      const passing = findPassingRoutes(state.routes, state.selectedSpot, state.radiusMeters, state.vehicleFilter);
      for (const m of passing) {
        routesToDraw.push({ route: m.route, color: m.route.color, weight: 3.5, opacity: 0.72, role: 'Passing' });
      }
    } else {
      for (const id of shownIds) {
        const route = state.routes.find((r) => r.id === id);
        if (!route) continue;
        const emphasized = id === state.activeRouteId || id === state.hoveredRouteId;
        routesToDraw.push({
          route,
          color: route.color,
          weight: emphasized ? 5.5 : 4,
          opacity: emphasized ? 0.95 : 0.8,
          role: 'Pinned',
        });
      }
    }
  }

  return { routesToDraw, overlapHubs };
}

function buildRouteCardsHtml(routes) {
  const unique = [];
  const seen = new Set();
  for (const r of routes) {
    if (seen.has(r.id)) continue;
    seen.add(r.id);
    unique.push(r);
  }
  return `<div class="route-hover-stack">${unique.map((r) => `
    <div class="route-hover-card">
      <span class="route-hover-badge" style="background:${escapeHtml(r.color)}">${escapeHtml(r.code)}</span>
      <span class="route-hover-name">${escapeHtml(r.name || r.code)}</span>
    </div>`).join('')}</div>`;
}

function addChevronsAlongPath(L, layer, map, latlngs, opts = {}) {
  if (!map || latlngs.length < 2) return;
  const { spacingPx = 88, size = 10, reverse = false, dual = false, maxCount = 36, skipFn = null } = opts;
  const pts = latlngs.map((ll) => map.latLngToLayerPoint(ll));
  const segLens = [];
  let totalPx = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    segLens.push(d);
    totalPx += d;
  }
  if (totalPx < 48) return;

  const step = Math.max(spacingPx, totalPx / maxCount);
  let targetDist = step * 0.5;
  let accum = 0;
  let idx = 0;

  for (let i = 0; i < segLens.length; i++) {
    const d = segLens[i];
    if (d < 0.5) continue;
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const angle = Math.atan2(p1.y - p0.y, p1.x - p0.x) * (180 / Math.PI) + (reverse ? 180 : 0);

    while (targetDist <= accum + d && idx < maxCount) {
      const t = (targetDist - accum) / d;
      const ll = map.layerPointToLatLng([p0.x + (p1.x - p0.x) * t, p0.y + (p1.y - p0.y) * t]);
      if (!skipFn || !skipFn(ll.lat, ll.lng)) {
        const delay = dual
          ? '0.00'
          : (reverse ? -((maxCount - idx) * 0.22) : -(idx * 0.22)).toFixed(2);
        const svg = dual
          ? `<svg width="${size + 4}" height="${size}" viewBox="0 0 14 10" style="transform:rotate(${angle.toFixed(1)}deg)"><path d="M5 2 L2 5 L5 8 M9 2 L12 5 L9 8" fill="none" stroke="rgba(15,23,42,0.58)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 2 L2 5 L5 8 M9 2 L12 5 L9 8" fill="none" stroke="#ffffff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`
          : `<svg width="${size}" height="${size}" viewBox="0 0 10 10" style="transform:rotate(${angle.toFixed(1)}deg)"><path d="M3 2 L7 5 L3 8" fill="none" stroke="rgba(15,23,42,0.58)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M3 2 L7 5 L3 8" fill="none" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
        const w = dual ? size + 4 : size;
        const icon = L.divIcon({
          className: '',
          html: `<div class="dir-chevron" style="width:${w}px;height:${size}px;animation-delay:${delay}s">${svg}</div>`,
          iconSize: [w, size],
          iconAnchor: [w / 2, size / 2],
        });
        L.marker([ll.lat, ll.lng], { icon, pane: 'chevronsPane', interactive: false }).addTo(layer);
        idx++;
      }
      targetDist += step;
    }
    accum += d;
  }
}

export function drawRoutesAndMarkers(L, routeLayer, markerLayer, state, onInspect, map) {
  routeLayer.clearLayers();
  markerLayer.clearLayers();
  const { routesToDraw, overlapHubs } = buildRenderSpec(state);

  const focusId = state.hoveredRouteId || state.activeRouteId;
  const hasSpotlight = Boolean(focusId && routesToDraw.length > 1 && routesToDraw.some((r) => r.route.id === focusId));
  const ordered = hasSpotlight
    ? [...routesToDraw.filter((r) => r.route.id !== focusId), ...routesToDraw.filter((r) => r.route.id === focusId)]
    : routesToDraw;
  const allPoints = [];
  const drawnMeta = [];
  const slots = [];
  for (const item of ordered) {
    const { route } = item;
    const isInspected = state.activeRouteId === route.id;
    const entries = Object.entries(route.directions || {})
      .filter(([k]) => !isInspected || state.activeDirection === 'both' || state.activeDirection === k)
      .sort(([a], [b]) => (a === 'outbound' ? -1 : b === 'outbound' ? 1 : 0));
    for (const [dirKey, dir] of entries) {
      const anchors = dir.routingAnchors || dir.waypoints || [];
      const rawLatLngs = dir.path && dir.path.length >= 2
        ? dir.path
        : anchors.map(([lat, lng]) => [lat, lng]);
      if (rawLatLngs.length < 2) continue;
      for (const pt of rawLatLngs) allPoints.push(pt);
      drawnMeta.push({ id: route.id, code: route.code, name: route.name, color: item.color, latlngs: rawLatLngs });
      slots.push({ item, dirKey, dir, anchors, rawLatLngs, isFirstDir: dirKey === entries[0][0] });
    }
  }

  const zoom = map ? map.getZoom() : 12;
  const mergedRuns = !hasSpotlight ? buildMergedRuns(slots) : [];
  const mergedCoverGrid = new Map();
  if (mergedRuns.length > 0) {
    for (const run of mergedRuns) {
      const dense = densifyPath(run.pts, 40);
      for (const [lat, lng] of dense) {
        const [r, c] = cellCoord(lat, lng);
        const key = `${r}:${c}`;
        let list = mergedCoverGrid.get(key);
        if (!list) { list = []; mergedCoverGrid.set(key, list); }
        list.push([lat, lng]);
      }
    }
  }
  const isCoveredByMerged = (lat, lng) => {
    if (mergedCoverGrid.size === 0) return false;
    const [r, c] = cellCoord(lat, lng);
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const list = mergedCoverGrid.get(`${r + dr}:${c + dc}`);
        if (!list) continue;
        for (let k = 0; k < list.length; k++) {
          if (dist2Meters(lat, lng, list[k][0], list[k][1]) <= CLAIM_DIST2) return true;
        }
      }
    }
    return false;
  };

  for (let s = 0; s < slots.length; s++) {
    const { item, dirKey, dir, anchors, rawLatLngs: latlngs, isFirstDir } = slots[s];
    const { route, color, weight, opacity, dashArray } = item;
    const isFocused = focusId === route.id;
    const isDimmed = hasSpotlight && !isFocused;
    const isInspected = state.activeRouteId === route.id;
    const strokeW = isFocused ? weight + 1 : weight;

    const line = L.polyline(latlngs, {
      color,
      weight: strokeW,
      opacity: isDimmed ? 0.18 : (isFocused ? 0.96 : opacity),
      dashArray: dashArray || (dirKey === 'inbound' && isInspected ? '5 5' : undefined),
    });
    const baseCard = buildRouteCardsHtml([{ id: route.id, code: route.code, name: route.name, color }]);
    line.bindTooltip(baseCard, { sticky: true, className: 'route-cards-tooltip', offset: [12, 0] });
    line.on('mousemove', (e) => {
      const hits = drawnMeta.filter((m) => {
        const h = snapLandmarkToPath(e.latlng.lat, e.latlng.lng, m.latlngs);
        return h && h.distMeters <= 140;
      });
      line.setTooltipContent(hits.length > 0 ? buildRouteCardsHtml(hits) : baseCard);
    });
    line.on('click', (e) => {
      L.DomEvent.stopPropagation(e);
      onInspect(route.id);
    });
    line.addTo(routeLayer);

    if (!isDimmed) {
      addChevronsAlongPath(L, routeLayer, map, latlngs, {
        spacingPx: zoom >= 13 ? 78 : 112,
        size: isInspected || isFocused ? 10 : 8,
        skipFn: !hasSpotlight && mergedRuns.length > 0 ? isCoveredByMerged : null,
      });
    }

    if (isInspected) {
      const startLabel = dir.landmarks?.[0] || anchors[0]?.[2] || '';
      const endLabel = dir.landmarks?.[dir.landmarks.length - 1] || anchors[anchors.length - 1]?.[2] || '';
      L.circleMarker(latlngs[0], { pane: 'dotsPane', radius: 6, color: '#fff', weight: 2, fillColor: '#10b981', fillOpacity: 1 })
        .bindTooltip(`Start: ${escapeHtml(startLabel)}`).addTo(markerLayer);
      L.circleMarker(latlngs[latlngs.length - 1], { pane: 'dotsPane', radius: 6, color: '#fff', weight: 2, fillColor: '#e11d48', fillOpacity: 1 })
        .bindTooltip(`End: ${escapeHtml(endLabel)}`).addTo(markerLayer);
      if (isFirstDir) {
        for (const lm of state.landmarks || []) {
          const hit = snapLandmarkToPath(lm.lat, lm.lng, latlngs);
          if (!hit || hit.distMeters > 450) continue;
          L.circleMarker(hit.pt, { pane: 'dotsPane', radius: 3.5, color: '#ffffff', weight: 1.5, fillColor: color, fillOpacity: 0.95, interactive: false })
            .bindTooltip(escapeHtml(lm.name), { permanent: true, direction: 'right', offset: [6, 0], className: 'landmark-pill' })
            .addTo(markerLayer);
        }
      }
    }
  }

  if (!hasSpotlight) {
    const hitRoutesAt = (lat, lng) => drawnMeta.filter((m) => {
      const h = snapLandmarkToPath(lat, lng, m.latlngs);
      return h && h.distMeters <= 140;
    });
    const zScale = Math.max(0, Math.min(1, (zoom - 10) / 5));
    const maxTrunkW = 5.5 + zScale * 9.5;
    const casingAdd = 1.8 + zScale * 2.5;
    const rimAdd = 0.5 + zScale * 0.7;
    const laneOverlap = 0.2 + zScale * 0.15;

    for (const run of mergedRuns) {
      const { pts, colors, routes, hasOut, hasIn } = run;
      const hasBothDirs = hasOut && hasIn;
      const count = Math.max(1, colors.length);
      const minTrunkW = (hasBothDirs ? 4.8 : 3.8) + zScale * (hasBothDirs ? 4.6 : 3.0);
      const targetPerLane = 1.3 + zScale * 1.5;
      const trunkW = Math.min(maxTrunkW, Math.max(minTrunkW, count * targetPerLane));
      const laneW = trunkW / count;

      // Crisp white outer casing + subtle dark rim so all colors pop on Clean & Satellite
      L.polyline(pts, {
        color: '#ffffff',
        weight: trunkW + casingAdd,
        opacity: 0.94,
        lineCap: 'round',
        lineJoin: 'round',
        interactive: false,
      }).addTo(routeLayer);
      L.polyline(pts, {
        color: '#0f172a',
        weight: trunkW + rimAdd,
        opacity: 0.22,
        lineCap: 'round',
        lineJoin: 'round',
        interactive: false,
      }).addTo(routeLayer);

      // Welded side-by-side color lanes derived from the single merged centerline
      for (let i = 0; i < count; i++) {
        const laneOffset = -trunkW / 2 + laneW * (i + 0.5);
        L.polyline(count > 1 ? offsetPathPx(map, pts, laneOffset) : pts, {
          color: colors[i],
          weight: count > 1 ? laneW + laneOverlap : trunkW,
          opacity: 0.96,
          lineCap: 'round',
          lineJoin: 'round',
          interactive: false,
        }).addTo(routeLayer);
      }

      // Zoom-adaptive direction cues: calm single/paired icon out, divided 2-lane chevrons in
      if (hasBothDirs && zoom >= 13) {
        L.polyline(pts, {
          color: 'rgba(255,255,255,0.75)',
          weight: 1,
          dashArray: '4 4',
          interactive: false,
        }).addTo(routeLayer);
        const laneOffset = Math.max(2.6, trunkW * 0.26);
        addChevronsAlongPath(L, routeLayer, map, offsetPathPx(map, pts, -laneOffset), {
          spacingPx: 86,
          size: 8.5,
        });
        addChevronsAlongPath(L, routeLayer, map, offsetPathPx(map, pts, laneOffset), {
          spacingPx: 86,
          size: 8.5,
          reverse: true,
        });
      } else if (hasBothDirs) {
        addChevronsAlongPath(L, routeLayer, map, pts, {
          spacingPx: 118,
          size: 8.5,
          dual: true,
        });
      } else {
        addChevronsAlongPath(L, routeLayer, map, pts, {
          spacingPx: zoom >= 13 ? 82 : 112,
          size: zoom >= 13 ? 9 : 8,
          reverse: hasIn && !hasOut,
        });
      }

      // Invisible hit target on top for smooth sticky tooltip & click-to-inspect
      const hitLine = L.polyline(pts, {
        color: '#000000',
        weight: trunkW + 6,
        opacity: 0,
        lineCap: 'round',
        lineJoin: 'round',
      });
      hitLine.bindTooltip(buildRouteCardsHtml(routes), { sticky: true, className: 'route-cards-tooltip', offset: [12, 0] });
      hitLine.on('mousemove', (e) => {
        const hits = hitRoutesAt(e.latlng.lat, e.latlng.lng);
        if (hits.length > 0) hitLine.setTooltipContent(buildRouteCardsHtml(hits));
      });
      hitLine.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        const hits = hitRoutesAt(e.latlng.lat, e.latlng.lng);
        if (hits.length > 0) onInspect(hits[0].id);
      });
      hitLine.addTo(routeLayer);
    }
  }

  for (const oh of overlapHubs) {
    const ring = L.divIcon({
      className: '',
      html: `<div class="w-7 h-7 rounded-full border-2 border-indigo-600 bg-indigo-500/20 hub-pulse"></div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });
    L.marker([oh.hub.lat, oh.hub.lng], { icon: ring, interactive: false }).addTo(markerLayer);
  }
  return allPoints;
}
