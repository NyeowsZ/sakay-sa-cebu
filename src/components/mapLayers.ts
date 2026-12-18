import L from 'leaflet';
import type { AnchorTuple, AppState, LatLngTuple, OverlapHub, Route, RouteDirection } from '../types.ts';
import { findPassingRoutes, compareTrace } from '../engine/traceMatcher.ts';
import { escapeHtml } from '../utils/format.ts';
import { getRouteTitle, getRouteVia } from '../utils/routeNaming.ts';
import { TERMINOLOGY } from '../config/terminology.ts';

interface DrawSpecItem {
  route: Route;
  color: string;
  weight: number;
  opacity: number;
  role: string;
  dashArray?: string;
}

interface HoverRouteMeta {
  id: string;
  code: string;
  name: string;
  via: string;
  color: string;
  latlngs: LatLngTuple[];
}

interface DrawSlot {
  item: DrawSpecItem;
  dirKey: string;
  dir: RouteDirection;
  anchors: AnchorTuple[];
  rawLatLngs: LatLngTuple[];
  isFirstDir: boolean;
}

function snapLandmarkToPath(lat: number, lng: number, latlngs: LatLngTuple[]): { distMeters: number; pt: LatLngTuple } | null {
  let bestD2 = Infinity;
  let bestPt: LatLngTuple | null = null;
  for (let i = 0; i < latlngs.length - 1; i++) {
    const [aLat, aLng] = latlngs[i];
    const [bLat, bLng] = latlngs[i + 1];
    const dx = bLng - aLng;
    const dy = bLat - aLat;
    const t =
      dx === 0 && dy === 0
        ? 0
        : Math.max(0, Math.min(1, ((lng - aLng) * dx + (lat - aLat) * dy) / (dx * dx + dy * dy)));
    const pLat = aLat + t * dy;
    const pLng = aLng + t * dx;
    const dLat = (lat - pLat) * 111320;
    const dLng = (lng - pLng) * 109500;
    const d2 = dLat * dLat + dLng * dLng;
    if (d2 < bestD2) {
      bestD2 = d2;
      bestPt = [pLat, pLng];
    }
  }
  return bestPt ? { distMeters: Math.sqrt(bestD2), pt: bestPt } : null;
}

export function buildRenderSpec(state: AppState): { routesToDraw: DrawSpecItem[]; overlapHubs: OverlapHub[] } {
  const routesToDraw: DrawSpecItem[] = [];
  let overlapHubs: OverlapHub[] = [];

  if (state.activeTab === 'trace' && state.traceFrom && state.traceTo) {
    const trace = compareTrace(state.routes, state.hubs, state.traceFrom, state.traceTo, state.radiusMeters, state.vehicleFilter);
    overlapHubs = trace.overlapHubs;
    for (const d of trace.directRoutes) {
      routesToDraw.push({ route: d.route, color: '#10b981', weight: 4.5, opacity: 0.9, role: TERMINOLOGY.map.roles.direct });
    }
    for (const m of trace.fromRoutes) {
      if (state.tracePair && state.tracePair.fromRouteId && state.tracePair.fromRouteId !== m.route.id) continue;
      routesToDraw.push({ route: m.route, color: '#2563eb', weight: 4, opacity: 0.85, role: TERMINOLOGY.map.roles.from });
    }
    for (const m of trace.toRoutes) {
      if (state.tracePair && state.tracePair.toRouteId && state.tracePair.toRouteId !== m.route.id) continue;
      routesToDraw.push({ route: m.route, color: '#d97706', weight: 4, opacity: 0.85, role: TERMINOLOGY.map.roles.to, dashArray: '6 4' });
    }
  } else {
    const shownIds = new Set([...state.pinnedRouteIds]);
    if (state.activeRouteId) shownIds.add(state.activeRouteId);
    if (state.hoveredRouteId) shownIds.add(state.hoveredRouteId);

    if (state.activeTab === 'explore' && state.selectedSpot && shownIds.size === 0) {
      const passing = findPassingRoutes(state.routes, state.selectedSpot, state.radiusMeters, state.vehicleFilter);
      for (const m of passing) {
        routesToDraw.push({ route: m.route, color: m.route.color, weight: 3.5, opacity: 0.78, role: TERMINOLOGY.map.roles.passing });
      }
    } else {
      for (const id of shownIds) {
        const route = state.routes.find((r) => r.id === id);
        if (!route) continue;
        const emphasized = id === state.activeRouteId || id === state.hoveredRouteId;
        routesToDraw.push({
          route,
          color: route.color,
          weight: emphasized ? 5 : 3.8,
          opacity: emphasized ? 0.96 : 0.82,
          role: TERMINOLOGY.map.roles.pinned,
        });
      }
    }
  }

  return { routesToDraw, overlapHubs };
}

function buildRouteCardsHtml(routes: Array<{ id: string; code: string; name: string; via?: string; color: string }>): string {
  const unique: Array<{ id: string; code: string; name: string; via?: string; color: string }> = [];
  const seen = new Set<string>();
  for (const r of routes) {
    if (seen.has(r.id)) continue;
    seen.add(r.id);
    unique.push(r);
  }
  unique.sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true }));
  return `<div class="route-hover-stack">${unique
    .map(
      (r) => `
    <div class="route-hover-card">
      <span class="route-hover-badge" style="background:${escapeHtml(r.color)}">${escapeHtml(r.code)}</span>
      <span class="route-hover-text">
        <span class="route-hover-name">${escapeHtml(r.name || r.code)}</span>
        ${r.via ? `<span class="route-hover-via">${escapeHtml(r.via)}</span>` : ''}
      </span>
    </div>`
    )
    .join('')}</div>`;
}

export function drawRoutesAndMarkers(
  routeLayer: L.LayerGroup,
  markerLayer: L.LayerGroup,
  state: AppState,
  onInspect: (routeId: string) => void,
  map: L.Map
): LatLngTuple[] {
  routeLayer.clearLayers();
  markerLayer.clearLayers();
  const { routesToDraw, overlapHubs } = buildRenderSpec(state);

  const zoom = map.getZoom();
  const zScale = Math.max(0, Math.min(1, (zoom - 10) / 5));
  const widthCap = 3.2 + zScale * 2.4;

  const focusId = state.hoveredRouteId || state.activeRouteId;
  const hasSpotlight = Boolean(focusId && routesToDraw.length > 1 && routesToDraw.some((r) => r.route.id === focusId));
  const ordered = hasSpotlight
    ? [...routesToDraw.filter((r) => r.route.id !== focusId), ...routesToDraw.filter((r) => r.route.id === focusId)]
    : routesToDraw;

  const allPoints: LatLngTuple[] = [];
  const drawnMeta: HoverRouteMeta[] = [];
  const slots: DrawSlot[] = [];

  for (const item of ordered) {
    const { route } = item;
    const isInspected = state.activeRouteId === route.id;
    const entries = Object.entries(route.directions || {})
      .filter(([k]) => !isInspected || state.activeDirection === 'both' || state.activeDirection === k)
      .sort(([a], [b]) => (a === 'outbound' ? -1 : b === 'outbound' ? 1 : 0));
    for (const [dirKey, dir] of entries) {
      const anchors = dir.routingAnchors || dir.waypoints || [];
      const rawLatLngs: LatLngTuple[] =
        dir.path && dir.path.length >= 2 ? dir.path : anchors.map(([lat, lng]): LatLngTuple => [lat, lng]);
      if (rawLatLngs.length < 2) continue;
      for (const pt of rawLatLngs) allPoints.push(pt);
      drawnMeta.push({
        id: route.id,
        code: route.code,
        name: getRouteTitle(route),
        via: getRouteVia(route),
        color: item.color,
        latlngs: rawLatLngs,
      });
      slots.push({ item, dirKey, dir, anchors, rawLatLngs, isFirstDir: dirKey === entries[0][0] });
    }
  }

  for (const slot of slots) {
    const { item, dirKey, dir, anchors, rawLatLngs: latlngs, isFirstDir } = slot;
    const { route, color, weight, opacity, dashArray } = item;
    const isFocused = focusId === route.id;
    const isDimmed = hasSpotlight && !isFocused;
    const isInspected = state.activeRouteId === route.id;
    const baseW = Math.min(widthCap, weight);
    const strokeW = isFocused ? baseW + 1.2 : baseW;

    if (isFocused) {
      L.polyline(latlngs, {
        color: '#ffffff',
        weight: strokeW + 3.5,
        opacity: 0.9,
        lineCap: 'round',
        lineJoin: 'round',
        interactive: false,
      }).addTo(routeLayer);
    }

    const line = L.polyline(latlngs, {
      color,
      weight: strokeW,
      opacity: isDimmed ? 0.14 : isFocused ? 0.98 : opacity,
      lineCap: 'round',
      lineJoin: 'round',
      dashArray: dashArray || (dirKey === 'inbound' && isInspected ? '6 5' : undefined),
    });

    const baseCard = buildRouteCardsHtml([
      { id: route.id, code: route.code, name: getRouteTitle(route), via: getRouteVia(route), color },
    ]);
    line.bindTooltip(baseCard, { sticky: true, className: 'route-cards-tooltip', offset: [12, 0] });
    line.on('mousemove', (e: L.LeafletMouseEvent) => {
      const hits = drawnMeta.filter((m) => {
        const h = snapLandmarkToPath(e.latlng.lat, e.latlng.lng, m.latlngs);
        return h && h.distMeters <= 140;
      });
      line.setTooltipContent(hits.length > 0 ? buildRouteCardsHtml(hits) : baseCard);
    });
    line.on('click', (e: L.LeafletMouseEvent) => {
      L.DomEvent.stopPropagation(e);
      onInspect(route.id);
    });
    line.addTo(routeLayer);

    if (!isDimmed) {
      L.polyline(latlngs, {
        color: '#ffffff',
        weight: Math.max(1.5, strokeW * 0.56),
        opacity: isInspected || isFocused ? 0.95 : 0.78,
        dashArray: '5 23',
        lineCap: 'round',
        interactive: false,
        className: dirKey === 'inbound' ? 'route-flow-in' : 'route-flow',
      }).addTo(routeLayer);
    }

    if (isInspected) {
      const startLabel = dir.landmarks?.[0] || anchors[0]?.[2] || '';
      const endLabel = dir.landmarks?.[dir.landmarks.length - 1] || anchors[anchors.length - 1]?.[2] || '';
      L.circleMarker(latlngs[0], { pane: 'dotsPane', radius: 6, color: '#fff', weight: 2, fillColor: '#10b981', fillOpacity: 1 })
        .bindTooltip(`${TERMINOLOGY.direction.startPoint}: ${escapeHtml(startLabel)}`)
        .addTo(markerLayer);
      L.circleMarker(latlngs[latlngs.length - 1], { pane: 'dotsPane', radius: 6, color: '#fff', weight: 2, fillColor: '#e11d48', fillOpacity: 1 })
        .bindTooltip(`${TERMINOLOGY.direction.endPoint}: ${escapeHtml(endLabel)}`)
        .addTo(markerLayer);
      if (isFirstDir) {
        for (const lm of state.landmarks || []) {
          const hit = snapLandmarkToPath(lm.lat, lm.lng, latlngs);
          if (!hit || hit.distMeters > 450) continue;
          L.circleMarker(hit.pt, {
            pane: 'dotsPane',
            radius: 3.5,
            color: '#ffffff',
            weight: 1.5,
            fillColor: color,
            fillOpacity: 0.95,
            interactive: false,
          })
            .bindTooltip(escapeHtml(lm.name), {
              permanent: true,
              direction: 'right',
              offset: [6, 0],
              className: 'landmark-pill',
            })
            .addTo(markerLayer);
        }
      }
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
