import { useCallback, useEffect, useState } from 'react';
import type { AppConfig, AppState, DirectionFilter } from './types.ts';
import { TERMINOLOGY } from './config/terminology.ts';
import { loadTransitDocs } from './data/docLoader.ts';
import { AppShell } from './components/AppShell.tsx';
import { ExploreTab } from './components/ExploreTab.tsx';
import { TraceTab } from './components/TraceTab.tsx';
import { DirectoryTab } from './components/DirectoryTab.tsx';
import { RouteDrawer } from './components/RouteDrawer.tsx';
import { MapView } from './components/MapView.tsx';

const EMPTY_CONFIG: AppConfig = {
  app: { title: 'Sakay sa Cebu', subtitle: '' },
  tabs: [],
  corridors: [],
  vehicles: {},
  vehicleFilterOrder: ['all'],
  boardingModes: {},
  quickHubIds: [],
  walkRadiiMeters: [200, 400, 750],
  defaultTrace: { fromHubId: '', toHubId: '' },
  labels: { allVehicles: 'All', pinnedSpot: 'Pinned map spot', gpsSpot: 'My GPS location' },
};

const INITIAL_STATE: AppState = {
  hubs: [],
  routes: [],
  landmarks: [],
  config: EMPTY_CONFIG,
  loading: true,
  error: null,
  activeTab: 'explore',
  selectedSpot: null,
  radiusMeters: 400,
  pinnedRouteIds: new Set<string>(),
  hoveredRouteId: null,
  activeRouteId: null,
  activeDirection: 'both',
  vehicleFilter: 'all',
  traceFrom: null,
  traceTo: null,
  tracePair: null,
  mobileSheetOpen: true,
};

export function App() {
  const [state, setState] = useState<AppState>(INITIAL_STATE);

  useEffect(() => {
    let active = true;
    loadTransitDocs()
      .then(({ hubs, routes, landmarks, config }) => {
        if (!active) return;
        const fromHub = hubs.find((h) => h.id === config.defaultTrace.fromHubId) || hubs[0];
        const toHub = hubs.find((h) => h.id === config.defaultTrace.toHubId) || hubs[hubs.length - 1];
        const defaultRadius = config.walkRadiiMeters[1] ?? config.walkRadiiMeters[0] ?? 400;
        setState((prev) => ({
          ...prev,
          hubs,
          routes,
          landmarks,
          config,
          radiusMeters: defaultRadius,
          loading: false,
          error: null,
          traceFrom: fromHub ? { lat: fromHub.lat, lng: fromHub.lng, label: fromHub.name, hubId: fromHub.id } : null,
          traceTo: toHub ? { lat: toHub.lat, lng: toHub.lng, label: toHub.name, hubId: toHub.id } : null,
        }));
      })
      .catch((err: unknown) => {
        if (!active) return;
        const message = err instanceof Error ? err.message : 'Unknown error';
        setState((prev) => ({ ...prev, loading: false, error: message }));
      });
    return () => {
      active = false;
    };
  }, []);

  const patchState = useCallback((patch: Partial<AppState>) => {
    setState((prev) => ({ ...prev, ...patch }));
  }, []);

  const togglePinRoute = useCallback((routeId: string) => {
    setState((prev) => {
      const next = new Set(prev.pinnedRouteIds);
      if (next.has(routeId)) next.delete(routeId);
      else next.add(routeId);
      return { ...prev, pinnedRouteIds: next };
    });
  }, []);

  const clearPinnedRoutes = useCallback(() => {
    setState((prev) => ({ ...prev, pinnedRouteIds: new Set<string>() }));
  }, []);

  const inspectRoute = useCallback((routeId: string, direction: DirectionFilter = 'both') => {
    setState((prev) => ({ ...prev, activeRouteId: routeId, activeDirection: direction }));
  }, []);

  if (state.loading) {
    return (
      <div className="h-full w-full flex items-center justify-center text-sm text-slate-500">
        {TERMINOLOGY.status.loading}
      </div>
    );
  }

  if (state.error) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <div className="p-6 max-w-md text-center space-y-2">
          <h2 className="text-sm font-bold text-rose-600">{TERMINOLOGY.status.loadError}</h2>
          <p className="text-xs text-slate-600">{state.error}</p>
        </div>
      </div>
    );
  }

  const sidebarContent =
    state.activeTab === 'explore' ? (
      <ExploreTab
        state={state}
        onPatch={patchState}
        onTogglePin={togglePinRoute}
        onInspectRoute={inspectRoute}
      />
    ) : state.activeTab === 'trace' ? (
      <TraceTab state={state} onPatch={patchState} onInspectRoute={inspectRoute} />
    ) : (
      <DirectoryTab
        state={state}
        onPatch={patchState}
        onTogglePin={togglePinRoute}
        onInspectRoute={inspectRoute}
      />
    );

  return (
    <AppShell
      state={state}
      onPatch={patchState}
      onTogglePin={togglePinRoute}
      onClearPinned={clearPinnedRoutes}
      onInspectRoute={inspectRoute}
      sidebarContent={sidebarContent}
      mapContent={
        <>
          <MapView state={state} onPatch={patchState} onInspectRoute={inspectRoute} />
          <RouteDrawer state={state} onPatch={patchState} onTogglePin={togglePinRoute} />
        </>
      }
    />
  );
}
