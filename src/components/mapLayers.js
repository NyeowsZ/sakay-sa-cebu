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

function buildMergedRuns(slots) {
  const grid = new Map();
  const routeIdsSeen = new Set(slots.map((s) => s.item.route.id));
  if (routeIdsSeen.size < 2) return [];

  for (const s of slots) {
    const rid = s.item.route.id;
    for (const [lat, lng] of s.rawLatLngs) {
      const [r, c] = cellCoord(lat, lng);
      const key = `${r}:${c}`;
      let set = grid.get(key);
      if (!set) { set = new Set(); grid.set(key, set); }
      set.add(rid);
    }
  }

  const isSharedCell = (r, c) => {
    const routes = new Set();
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const set = grid.get(`${r + dr}:${c + dc}`);
        if (!set) continue;
        for (const id of set) {
          routes.add(id);
          if (routes.size >= 2) return true;
        }
      }
    }
    return false;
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
  for (const s of slots) {
    const pts = s.rawLatLngs;
    let current = [];
    for (let i = 0; i < pts.length; i++) {
      const [lat, lng] = pts[i];
      const [r, c] = cellCoord(lat, lng);
      if (isSharedCell(r, c) && !isClaimed(r, c)) {
        current.push(pts[i]);
      } else {
        if (current.length >= 2) {
          runs.push(current);
          for (const [pLat, pLng] of current) {
            const [pr, pc] = cellCoord(pLat, pLng);
            claimCell(pr, pc);
          }
        }
        current = [];
      }
    }
    if (current.length >= 2) {
      runs.push(current);
      for (const [pLat, pLng] of current) {
        const [pr, pc] = cellCoord(pLat, pLng);
        claimCell(pr, pc);
      }
    }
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

export function drawRoutesAndMarkers(L, routeLayer, markerLayer, state, onInspect) {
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
      drawnMeta.push({ id: route.id, code: route.code, latlngs: rawLatLngs });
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
    const baseTip = `${escapeHtml(route.code)} · ${escapeHtml(dir.label || dirKey)}`;
    line.bindTooltip(baseTip, { sticky: true });
    line.on('mousemove', (e) => {
      const codes = [...new Set(drawnMeta
        .filter((m) => {
          const h = snapLandmarkToPath(e.latlng.lat, e.latlng.lng, m.latlngs);
          return h && h.distMeters <= 140;
        })
        .map((m) => m.code))];
      line.setTooltipContent(codes.length > 1 ? `${codes.length} routes: ${escapeHtml(codes.join(' · '))}` : baseTip);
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
    for (const run of mergedRuns) {
      L.polyline(run, {
        color: '#ffffff',
        weight: 12,
        opacity: 0.78,
        lineCap: 'round',
        lineJoin: 'round',
        interactive: false,
      }).addTo(routeLayer);
      const trunk = L.polyline(run, {
        color: '#334155',
        weight: 8,
        opacity: 0.92,
        lineCap: 'round',
        lineJoin: 'round',
      });
      trunk.bindTooltip('Shared corridor', { sticky: true });
      trunk.on('mousemove', (e) => {
        const codes = [...new Set(hitRoutesAt(e.latlng.lat, e.latlng.lng).map((m) => m.code))];
        trunk.setTooltipContent(codes.length > 1 ? `${codes.length} routes: ${escapeHtml(codes.join(' · '))}` : 'Shared corridor');
      });
      trunk.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        const hits = hitRoutesAt(e.latlng.lat, e.latlng.lng);
        if (hits.length > 0) onInspect(hits[0].id);
      });
      trunk.addTo(routeLayer);
      L.polyline(run, {
        color: '#ffffff',
        weight: 2,
        opacity: 0.55,
        dashArray: '4 24',
        lineCap: 'round',
        interactive: false,
        className: 'route-flow',
      }).addTo(routeLayer);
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
