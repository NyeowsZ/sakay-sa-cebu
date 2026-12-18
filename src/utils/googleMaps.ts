import type { Route } from '../types.ts';
import { escapeHtml } from './format.ts';
import { getDirectionHeading, getRouteTitle } from './routeNaming.ts';

export function googleMapsPlaceUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

export function googleStreetViewUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${lat},${lng}`;
}

function hexToKmlColor(hex = '#2563eb'): string {
  const clean = hex.replace('#', '').padEnd(6, '0');
  const r = clean.slice(0, 2);
  const g = clean.slice(2, 4);
  const b = clean.slice(4, 6);
  return `ff${b}${g}${r}`;
}

export function routesToKml(routes: Route[]): string {
  const styles = routes
    .map(
      (r) => `
    <Style id="style-${escapeHtml(r.id)}">
      <LineStyle>
        <color>${hexToKmlColor(r.color)}</color>
        <width>4</width>
      </LineStyle>
    </Style>`
    )
    .join('');

  const placemarks = routes
    .flatMap((r) =>
      Object.entries(r.directions || {}).map(([dirKey, dir]) => {
        const anchors = dir.routingAnchors || dir.waypoints || [];
        const pts = dir.path && dir.path.length >= 2 ? dir.path : anchors;
        const coords = pts.map(([lat, lng]) => `${lng},${lat},0`).join(' ');
        const title = `${r.code} ${getRouteTitle(r)} (${getDirectionHeading(r, dirKey)})`;
        const descParts = [r.signboard, getDirectionHeading(r, dirKey, { includeVia: true })].filter(Boolean);
        return `
    <Placemark>
      <name>${escapeHtml(title)}</name>
      <description>${escapeHtml(descParts.join(' · '))}</description>
      <styleUrl>#style-${escapeHtml(r.id)}</styleUrl>
      <LineString>
        <tessellate>1</tessellate>
        <coordinates>${coords}</coordinates>
      </LineString>
    </Placemark>`;
      })
    )
    .join('');

  return `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>Sakay sa Cebu Routes</name>${styles}${placemarks}
  </Document>
</kml>`;
}

export function downloadKml(routes: Route[], filename = 'sakay-sa-cebu-routes.kml'): void {
  if (!routes || !routes.length) return;
  const kml = routesToKml(routes);
  const blob = new Blob([kml], { type: 'application/vnd.google-earth.kml+xml' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
