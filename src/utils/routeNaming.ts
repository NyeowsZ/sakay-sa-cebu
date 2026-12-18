import type { Route } from '../types.ts';

export function getRouteTitle(route: Route): string {
  if (route.origin && route.destination) {
    return `${route.origin} to ${route.destination}`;
  }
  return route.name || route.code;
}

export function getRouteVia(route: Route): string {
  return route.via ? `via ${route.via}` : '';
}

export function getRouteFullLabel(route: Route): string {
  const title = getRouteTitle(route);
  const via = getRouteVia(route);
  return via ? `${title} · ${via}` : title;
}

export function getDirectionTarget(route: Route, dirKey: string): string {
  if (dirKey === 'outbound' && route.destination) return route.destination;
  if (dirKey === 'inbound' && route.origin) return route.origin;
  return route.directions?.[dirKey]?.label || dirKey;
}

export function getDirectionShortToggle(route: Route, dirKey: string): string {
  return `To ${getDirectionTarget(route, dirKey)}`;
}

export function getDirectionHeading(
  route: Route,
  dirKey: string,
  options?: { includeVia?: boolean }
): string {
  const target = getDirectionTarget(route, dirKey);
  const base = `To ${target}`;
  if (!options?.includeVia) return base;
  const dirVia = route.directions?.[dirKey]?.via || route.via;
  return dirVia ? `${base} · via ${dirVia}` : base;
}

export function getRouteSearchText(route: Route): string {
  return [
    route.code,
    route.origin || '',
    route.destination || '',
    route.via || '',
    route.name || '',
    route.signboard,
    ...(route.hubs || []),
    ...Object.values(route.directions || {}).flatMap((d) => [
      d.via || '',
      ...(d.landmarks || []),
      ...(d.routingAnchors || d.waypoints || []).map((w) => w[2] || ''),
    ]),
  ]
    .join(' ')
    .toLowerCase();
}
