const listeners = new Set();

const state = {
  hubs: [],
  routes: [],
  landmarks: [],
  loading: true,
  error: null,
  activeTab: 'explore',
  selectedSpot: null,
  radiusMeters: 400,
  pinnedRouteIds: new Set(),
  hoveredRouteId: null,
  activeRouteId: null,
  activeDirection: 'both',
  vehicleFilter: 'all',
  traceFrom: null,
  traceTo: null,
  tracePair: null,
  mobileSheetOpen: true,
};

function emit() {
  for (const fn of listeners) fn(state);
}

export function getState() {
  return state;
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setState(patch) {
  Object.assign(state, patch);
  emit();
}

export function togglePinRoute(routeId) {
  const next = new Set(state.pinnedRouteIds);
  if (next.has(routeId)) next.delete(routeId);
  else next.add(routeId);
  state.pinnedRouteIds = next;
  emit();
}

export function clearPinnedRoutes() {
  state.pinnedRouteIds = new Set();
  emit();
}

export function inspectRoute(routeId, direction = 'both') {
  state.activeRouteId = routeId;
  state.activeDirection = direction;
  emit();
}
