import { loadTransitDocs } from './data/docLoader.js';
import { getState, setState, subscribe } from './store.js';
import { mountAppShell, updateAppShell } from './components/AppShell.js';
import { renderExploreTab } from './components/ExploreTab.js';
import { renderTraceTab } from './components/TraceTab.js';
import { renderDirectoryTab } from './components/DirectoryTab.js';
import { renderRouteDrawer } from './components/RouteDrawer.js';
import { createMapView } from './components/MapView.js';

async function init() {
  const appRoot = document.getElementById('app');
  try {
    const { hubs, routes, landmarks } = await loadTransitDocs();
    const danao = hubs.find((h) => h.id === 'danao-terminal') || hubs[0];
    const itPark = hubs.find((h) => h.id === 'it-park-terminal') || hubs[hubs.length - 1];

    mountAppShell(appRoot);
    const mapView = createMapView('map-container');

    let prevSig = [];
    const sigOf = (s) => [
      s.activeTab, s.selectedSpot, s.radiusMeters, s.pinnedRouteIds,
      s.activeRouteId, s.activeDirection, s.vehicleFilter, s.traceFrom,
      s.traceTo, s.tracePair, s.mobileSheetOpen, s.routes.length,
    ];

    const render = (state) => {
      const nextSig = sigOf(state);
      const uiChanged = nextSig.some((v, i) => v !== prevSig[i]);
      prevSig = nextSig;

      if (uiChanged) {
        updateAppShell(state);
        const tabEl = document.getElementById('tab-content');
        const drawerEl = document.getElementById('route-drawer-root');
        if (tabEl) {
          if (state.activeTab === 'explore') renderExploreTab(tabEl, state);
          else if (state.activeTab === 'trace') renderTraceTab(tabEl, state);
          else renderDirectoryTab(tabEl, state);
        }
        if (drawerEl) renderRouteDrawer(drawerEl, state);
        setTimeout(() => mapView.invalidateSize(), 50);
      }
      mapView.update(state);
    };

    subscribe(render);
    setState({
      hubs,
      routes,
      landmarks,
      loading: false,
      traceFrom: danao ? { lat: danao.lat, lng: danao.lng, label: danao.name, hubId: danao.id } : null,
      traceTo: itPark ? { lat: itPark.lat, lng: itPark.lng, label: itPark.name, hubId: itPark.id } : null,
    });
  } catch (err) {
    console.error(err);
    appRoot.innerHTML = `<div class="p-6 max-w-md text-center space-y-2">
      <h2 class="text-sm font-bold text-rose-600">Failed to load Sakay sa Cebu</h2>
      <p class="text-xs text-slate-600">${err?.message || 'Unknown error'}</p>
    </div>`;
  }
}

init();
