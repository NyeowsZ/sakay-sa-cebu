import type { AnchorTuple, LatLngTuple } from '../types.ts';

const EARTH_RADIUS_M = 6371000;
const DEG_TO_RAD = Math.PI / 180;

export type CoordPoint = LatLngTuple | AnchorTuple;

export interface SegmentInfo {
  distanceMeters: number;
  snappedLat: number;
  snappedLng: number;
  t: number;
}

export interface PolylineInfo {
  distanceMeters: number;
  snappedLat: number;
  snappedLng: number;
  segmentIndex: number;
  nearestWaypoint: CoordPoint;
}

export function haversineMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dLat = (lat2 - lat1) * DEG_TO_RAD;
  const dLng = (lng2 - lng1) * DEG_TO_RAD;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * DEG_TO_RAD) * Math.cos(lat2 * DEG_TO_RAD) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function pointToSegmentInfo(lat: number, lng: number, wp1: CoordPoint, wp2: CoordPoint): SegmentInfo {
  const [lat1, lng1] = wp1;
  const [lat2, lng2] = wp2;
  const cosLat = Math.cos(((lat1 + lat2) / 2) * DEG_TO_RAD);
  const ax = (lng1 - lng) * cosLat;
  const ay = lat1 - lat;
  const bx = (lng2 - lng) * cosLat;
  const by = lat2 - lat;
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;

  let t = 0;
  if (lenSq > 0) {
    t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / lenSq));
  }
  const snappedLat = lat1 + t * (lat2 - lat1);
  const snappedLng = lng1 + t * (lng2 - lng1);
  const distanceMeters = haversineMeters(lat, lng, snappedLat, snappedLng);
  return { distanceMeters, snappedLat, snappedLng, t };
}

export function pointToPolylineInfo(lat: number, lng: number, waypoints: CoordPoint[] = []): PolylineInfo | null {
  if (!waypoints.length) return null;
  let best: PolylineInfo = {
    distanceMeters: Infinity,
    snappedLat: waypoints[0][0],
    snappedLng: waypoints[0][1],
    segmentIndex: 0,
    nearestWaypoint: waypoints[0],
  };

  for (let i = 0; i < waypoints.length - 1; i++) {
    const info = pointToSegmentInfo(lat, lng, waypoints[i], waypoints[i + 1]);
    if (info.distanceMeters < best.distanceMeters) {
      const wp = info.t < 0.5 ? waypoints[i] : waypoints[i + 1];
      best = {
        distanceMeters: info.distanceMeters,
        snappedLat: info.snappedLat,
        snappedLng: info.snappedLng,
        segmentIndex: i + info.t,
        nearestWaypoint: wp,
      };
    }
  }

  let bestWpDist = Infinity;
  for (const wp of waypoints) {
    const d = haversineMeters(lat, lng, wp[0], wp[1]);
    if (d < bestWpDist) {
      bestWpDist = d;
      best.nearestWaypoint = wp;
    }
  }
  return best;
}
