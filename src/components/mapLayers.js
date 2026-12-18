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

const OVERLAP_CELL = 0.00035; // ~39m grid at Cebu latitude

function cellCoord(lat, lng) {
  return [Math.round(lat / OVERLAP_CELL), Math.round(lng / OVERLAP_CELL)];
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

function buildMergedRuns(slots) {
  const grid = new Map();
  const routeIdsSeen = new Set(slots.map((s) => s.item.route.id));
  if (routeIdsSeen.size < 2) return [];

  const routeMeta = new Map();
  for (const s of slots) {
    const rid = s.item.route.id;
    if (!routeMeta.has(rid)) {
      routeMeta.set(rid, { id: rid, code: s.item.route.code, name: s.item.route.name, color: s.item.color });
    }
    for (const [lat, lng] of s.rawLatLngs) {
      const [r, c] = cellCoord(lat, lng);
      const key = `${r}:${c}`;
      let cell = grid.get(key);
      if (!cell) { cell = { routes: new Set(), dirs: new Set() }; grid.set(key, cell); }
      cell.routes.add(rid);
      cell.dirs.add(s.dirKey);
    }
  }

  const getCellInfo = (r, c) => {
    const routes = new Set();
    const dirs = new Set();
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const cell = grid.get(`${r + dr}:${c + dc}`);
        if (!cell) continue;
        for (const id of cell.routes) routes.add(id);
        for (const d of cell.dirs) dirs.add(d);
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

  const claimed = new Set();
  const isClaimed = (r, c) => claimed.has(`${r}:${c}`);
  const claimCell = (r, c) => {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        claimed.add(`${r + dr}:${c + dc}`);
      }
    }
  };

  const runs = [];
  const flushRun = (pts, meta) => {
    if (pts.length < 2 || !meta) return;
    runs.push({ pts, colors: meta.colors, routes: meta.routes, hasOut: meta.hasOut, hasIn: meta.hasIn });
    for (const [pLat, pLng] of pts) {
      const [pr, pc] = cellCoord(pLat, pLng);
      claimCell(pr, pc);
    }
  };

  for (const s of slots) {
    const pts = s.rawLatLngs;
    let current = [];
    let meta = null;
    for (let i = 0; i < pts.length; i++) {
      const [lat, lng] = pts[i];
      const [r, c] = cellCoord(lat, lng);
      const info = !isClaimed(r, c) ? getCellInfo(r, c) : null;
      if (info) {
        if (!meta) {
          meta = { sig: info.sig, colors: info.colors, routes: info.routes, hasOut: info.dirs.has('outbound'), hasIn: info.dirs.has('inbound') };
          current = [pts[i]];
        } else if (info.sig === meta.sig) {
          meta.hasOut = meta.hasOut || info.dirs.has('outbound');
          meta.hasIn = meta.hasIn || info.dirs.has('inbound');
          current.push(pts[i]);
        } else {
          // Bridge seamlessly to the new corridor set so there is no blank gap
          current.push(pts[i]);
          flushRun(current, meta);
          meta = { sig: info.sig, colors: info.colors, routes: info.routes, hasOut: info.dirs.has('outbound'), hasIn: info.dirs.has('inbound') };
          current = [pts[i]];
        }
      } else {
        flushRun(current, meta);
        current = [];
        meta = null;
      }
    }
    flushRun(current, meta);
  }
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
      L.polyline(latlngs, {
        color: '#ffffff',
        weight: Math.max(1.2, strokeW - 1.8),
        opacity: isInspected ? 0.8 : 0.48,
        dashArray: '4 24',
        lineCap: 'round',
        interactive: false,
        className: dirKey === 'inbound' ? 'route-flow-in' : 'route-flow',
      }).addTo(routeLayer);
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
    const mergedRuns = buildMergedRuns(slots);
    const hitRoutesAt = (lat, lng) => drawnMeta.filter((m) => {
      const h = snapLandmarkToPath(lat, lng, m.latlngs);
      return h && h.distMeters <= 140;
    });
    const zoom = map ? map.getZoom() : 12;
    const zScale = Math.max(0, Math.min(1, (zoom - 10) / 5));
    const maxTrunkW = 5.5 + zScale * 9.5;
    const casingAdd = 1.8 + zScale * 2.5;
    const rimAdd = 0.5 + zScale * 0.7;
    const flowW = 1.0 + zScale * 0.9;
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

      // Opposite-direction subtle pulses inside the same wider container
      if (hasBothDirs) {
        const flowOffset = Math.max(1.1, trunkW * 0.24);
        L.polyline(offsetPathPx(map, pts, -flowOffset), {
          color: '#ffffff',
          weight: flowW,
          opacity: 0.88,
          dashArray: '4 24',
          lineCap: 'round',
          interactive: false,
          className: 'route-flow',
        }).addTo(routeLayer);
        L.polyline(offsetPathPx(map, pts, flowOffset), {
          color: '#ffffff',
          weight: flowW,
          opacity: 0.88,
          dashArray: '4 24',
          lineCap: 'round',
          interactive: false,
          className: 'route-flow-rev',
        }).addTo(routeLayer);
      } else {
        L.polyline(pts, {
          color: '#ffffff',
          weight: flowW,
          opacity: 0.8,
          dashArray: '4 24',
          lineCap: 'round',
          interactive: false,
          className: hasIn && !hasOut ? 'route-flow-rev' : 'route-flow',
        }).addTo(routeLayer);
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
