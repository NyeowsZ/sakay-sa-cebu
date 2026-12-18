import type {
  AnchorTuple,
  DirectRoute,
  DirectionMatch,
  Hub,
  OverlapHub,
  Route,
  RouteMatch,
  Spot,
  TraceResult,
  VehicleFilter,
} from '../types.ts';
import { pointToPolylineInfo, haversineMeters } from './geo.ts';
import { getDirectionHeading } from '../utils/routeNaming.ts';

function nearestLandmarkName(lat: number, lng: number, anchors: AnchorTuple[] = []): string {
  let bestName = '';
  let bestDist = Infinity;
  for (const wp of anchors) {
    const d = haversineMeters(lat, lng, wp[0], wp[1]);
    if (d < bestDist) {
      bestDist = d;
      bestName = wp[2] || '';
    }
  }
  return bestName;
}

function matchesVehicle(route: Route, vehicleFilter: VehicleFilter): boolean {
  if (!vehicleFilter || vehicleFilter === 'all') return true;
  return (route.vehicleTypes || []).includes(vehicleFilter);
}

function bestDirectionMatch(route: Route, spot: { lat: number; lng: number; label?: string }, radiusMeters: number): DirectionMatch[] {
  const dirs: DirectionMatch[] = [];
  for (const [dirKey, dir] of Object.entries(route.directions || {})) {
    const anchors = dir.routingAnchors || dir.waypoints || [];
    const geom = dir.path && dir.path.length >= 2 ? dir.path : anchors;
    const info = pointToPolylineInfo(spot.lat, spot.lng, geom);
    if (info && info.distanceMeters <= radiusMeters) {
      dirs.push({
        directionKey: dirKey,
        directionLabel: getDirectionHeading(route, dirKey, { includeVia: true }),
        distanceMeters: info.distanceMeters,
        segmentIndex: info.segmentIndex,
        nearestLandmark: nearestLandmarkName(spot.lat, spot.lng, anchors) || spot.label || '',
        snappedPoint: [info.snappedLat, info.snappedLng],
      });
    }
  }
  dirs.sort((a, b) => a.distanceMeters - b.distanceMeters);
  return dirs;
}

export function findPassingRoutes(
  routes: Route[],
  spot: Spot | null,
  radiusMeters: number,
  vehicleFilter: VehicleFilter = 'all'
): RouteMatch[] {
  if (!spot) return [];
  const results: RouteMatch[] = [];
  for (const route of routes) {
    if (!matchesVehicle(route, vehicleFilter)) continue;
    const dirMatches = bestDirectionMatch(route, spot, radiusMeters);
    if (!dirMatches.length) continue;
    results.push({
      route,
      best: dirMatches[0],
      directions: dirMatches,
    });
  }
  results.sort((a, b) => a.best.distanceMeters - b.best.distanceMeters);
  return results;
}

export function compareTrace(
  routes: Route[],
  hubs: Hub[],
  spotA: Spot | null,
  spotB: Spot | null,
  radiusMeters: number,
  vehicleFilter: VehicleFilter = 'all'
): TraceResult {
  if (!spotA || !spotB) {
    return { directRoutes: [], fromRoutes: [], toRoutes: [], overlapHubs: [] };
  }
  const matchesA = findPassingRoutes(routes, spotA, radiusMeters, vehicleFilter);
  const matchesB = findPassingRoutes(routes, spotB, radiusMeters, vehicleFilter);

  const mapA = new Map(matchesA.map((m) => [m.route.id, m]));
  const mapB = new Map(matchesB.map((m) => [m.route.id, m]));

  const directRoutes: DirectRoute[] = [];
  const fromRoutes: RouteMatch[] = [];
  const toRoutes: RouteMatch[] = [];

  for (const mA of matchesA) {
    const matchB = mapB.get(mA.route.id);
    if (matchB) {
      directRoutes.push({ route: mA.route, fromMatch: mA, toMatch: matchB });
    } else {
      fromRoutes.push(mA);
    }
  }
  for (const mB of matchesB) {
    if (!mapA.has(mB.route.id)) {
      toRoutes.push(mB);
    }
  }

  const hubRadius = Math.max(radiusMeters, 450);
  const overlapHubs: OverlapHub[] = [];
  for (const hub of hubs) {
    const fromHits = fromRoutes.filter(
      (m) => (m.route.hubs || []).includes(hub.id) || bestDirectionMatch(m.route, hub, hubRadius).length > 0
    );
    const toHits = toRoutes.filter(
      (m) => (m.route.hubs || []).includes(hub.id) || bestDirectionMatch(m.route, hub, hubRadius).length > 0
    );
    if (fromHits.length && toHits.length) {
      overlapHubs.push({
        hub,
        fromRouteIds: fromHits.map((m) => m.route.id),
        toRouteIds: toHits.map((m) => m.route.id),
        pairCount: fromHits.length * toHits.length,
      });
    }
  }
  overlapHubs.sort((a, b) => b.pairCount - a.pairCount);

  return { directRoutes, fromRoutes, toRoutes, overlapHubs };
}
