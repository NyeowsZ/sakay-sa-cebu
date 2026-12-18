import { pointToPolylineInfo, haversineMeters } from './geo.js';

function nearestLandmarkName(lat, lng, anchors = []) {
  let bestName = '';
  let bestDist = Infinity;
  for (const wp of anchors) {
    const d = haversineMeters(lat, lng, wp[0], wp[1]);
    if (d < bestDist) { bestDist = d; bestName = wp[2] || ''; }
  }
  return bestName;
}

function matchesVehicle(route, vehicleFilter) {
  if (!vehicleFilter || vehicleFilter === 'all') return true;
  return (route.vehicleTypes || []).includes(vehicleFilter);
}

function bestDirectionMatch(route, spot, radiusMeters) {
  const dirs = [];
  for (const [dirKey, dir] of Object.entries(route.directions || {})) {
    const anchors = dir.routingAnchors || dir.waypoints || [];
    const geom = dir.path && dir.path.length >= 2 ? dir.path : anchors;
    const info = pointToPolylineInfo(spot.lat, spot.lng, geom);
    if (info && info.distanceMeters <= radiusMeters) {
      dirs.push({
        directionKey: dirKey,
        directionLabel: dir.label || dirKey,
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

export function findPassingRoutes(routes, spot, radiusMeters, vehicleFilter = 'all') {
  if (!spot) return [];
  const results = [];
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

export function compareTrace(routes, hubs, spotA, spotB, radiusMeters, vehicleFilter = 'all') {
  if (!spotA || !spotB) {
    return { directRoutes: [], fromRoutes: [], toRoutes: [], overlapHubs: [] };
  }
  const matchesA = findPassingRoutes(routes, spotA, radiusMeters, vehicleFilter);
  const matchesB = findPassingRoutes(routes, spotB, radiusMeters, vehicleFilter);

  const mapA = new Map(matchesA.map((m) => [m.route.id, m]));
  const mapB = new Map(matchesB.map((m) => [m.route.id, m]));

  const directRoutes = [];
  const fromRoutes = [];
  const toRoutes = [];

  for (const mA of matchesA) {
    if (mapB.has(mA.route.id)) {
      directRoutes.push({ route: mA.route, fromMatch: mA, toMatch: mapB.get(mA.route.id) });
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
  const overlapHubs = [];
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
