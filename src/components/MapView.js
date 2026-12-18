import { escapeHtml } from '../utils/dom.js';
import { setState, inspectRoute } from '../store.js';
import { drawRoutesAndMarkers } from './mapLayers.js';

const CORRIDOR_BOUNDS = [[10.292, 123.890], [10.592, 124.035]];

export function createMapView(containerId) {
  const L = window.L;
  const containerEl = document.getElementById(containerId);
  containerEl.classList.add('map-clean-tiles');

  const map = L.map(containerId, { zoomControl: true }).setView([10.405, 123.955], 11);
  if (typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => map.invalidateSize({ animate: false })).observe(containerEl);
  }
  requestAnimationFrame(() => map.invalidateSize({ animate: false }));
  const osmLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
    keepBuffer: 4,
  }).addTo(map);
  const satLayer = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    { attribution: '&copy; Esri World Imagery', maxZoom: 19, keepBuffer: 4 }
  );

  const routeLayer = L.layerGroup().addTo(map);
  const spotLayer = L.layerGroup().addTo(map);
  const hubLayer = L.layerGroup().addTo(map);
  const markerLayer = L.layerGroup().addTo(map);
  map.createPane('chevronsPane').style.zIndex = 420;
  map.getPane('chevronsPane').style.pointerEvents = 'none';
  map.createPane('dotsPane').style.zIndex = 450;

  let latestState = null;
  let lastFocusKey = '';
  let lastPoints = [];
  let baseMode = 'clean';

  const ctrl = L.control({ position: 'topright' });
  ctrl.onAdd = () => {
    const div = L.DomUtil.create('div', 'flex items-center gap-1 bg-white/95 backdrop-blur rounded-xl shadow border border-slate-200 p-1 text-[11px] font-semibold');
    div.innerHTML = `
      <button data-base="clean" class="px-2 py-1 rounded-lg bg-slate-900 text-white">Clean</button>
      <button data-base="osm" class="px-2 py-1 rounded-lg text-slate-600 hover:bg-slate-100">OSM</button>
      <button data-base="sat" class="px-2 py-1 rounded-lg text-slate-600 hover:bg-slate-100">Satellite</button>
      <span class="w-px h-4 bg-slate-200 mx-0.5"></span>
      <button data-fit class="px-2 py-1 rounded-lg text-indigo-700 hover:bg-indigo-50">Fit View</button>
    `;
    L.DomEvent.disableClickPropagation(div);
    div.querySelectorAll('[data-base]').forEach((btn) => btn.addEventListener('click', () => {
      baseMode = btn.dataset.base;
      containerEl.classList.toggle('map-clean-tiles', baseMode === 'clean');
      containerEl.classList.toggle('map-sat-mode', baseMode === 'sat');
      if (baseMode === 'sat') { map.removeLayer(osmLayer); satLayer.addTo(map); }
      else { map.removeLayer(satLayer); osmLayer.addTo(map); }
      div.querySelectorAll('[data-base]').forEach((b) => {
        b.className = b.dataset.base === baseMode
          ? 'px-2 py-1 rounded-lg bg-slate-900 text-white'
          : 'px-2 py-1 rounded-lg text-slate-600 hover:bg-slate-100';
      });
    }));
    div.querySelector('[data-fit]').addEventListener('click', () => {
      if (lastPoints.length >= 2) map.fitBounds(L.latLngBounds(lastPoints), { padding: [45, 45], maxZoom: 14 });
      else map.fitBounds(CORRIDOR_BOUNDS, { padding: [30, 30] });
    });
    return div;
  };
  ctrl.addTo(map);

  map.on('click', (e) => {
    if (!latestState || latestState.activeTab !== 'explore') return;
    setState({ selectedSpot: { lat: e.latlng.lat, lng: e.latlng.lng, label: 'Pinned map spot' }, activeRouteId: null });
  });

  function renderHubs(state) {
    hubLayer.clearLayers();
    for (const hub of state.hubs) {
      const isSelected = state.selectedSpot?.hubId === hub.id;
      const isFrom = state.activeTab === 'trace' && state.traceFrom?.hubId === hub.id;
      const isTo = state.activeTab === 'trace' && state.traceTo?.hubId === hub.id;
      const fillColor = isFrom ? '#2563eb' : isTo ? '#d97706' : isSelected ? '#4f46e5' : '#0f172a';
      const radius = isFrom || isTo || isSelected ? 7.5 : 5.5;

      const marker = L.circleMarker([hub.lat, hub.lng], { pane: 'dotsPane', radius, color: '#ffffff', weight: 2, fillColor, fillOpacity: 1 });
      marker.bindTooltip(escapeHtml(hub.shortName), {
        permanent: isFrom || isTo || isSelected,
        direction: 'top',
        offset: [0, -7],
        className: 'hub-tooltip',
      });
      marker.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        if (state.activeTab === 'explore') {
          setState({ selectedSpot: { lat: hub.lat, lng: hub.lng, label: hub.name, hubId: hub.id }, activeRouteId: null });
        } else if (state.activeTab === 'trace') {
          setState({ traceTo: { lat: hub.lat, lng: hub.lng, label: hub.name, hubId: hub.id }, tracePair: null });
        }
      });
      marker.addTo(hubLayer);
    }
  }

  function renderSpot(state) {
    spotLayer.clearLayers();
    if (state.activeTab !== 'explore' || !state.selectedSpot) return;
    const { lat, lng } = state.selectedSpot;
    L.circle([lat, lng], { radius: state.radiusMeters, color: '#4f46e5', weight: 1.5, fillColor: '#6366f1', fillOpacity: 0.12 }).addTo(spotLayer);
    L.circleMarker([lat, lng], { radius: 7, color: '#ffffff', weight: 2, fillColor: '#4f46e5', fillOpacity: 1 }).addTo(spotLayer);
  }

  map.on('zoomend', () => {
    if (latestState) drawRoutesAndMarkers(L, routeLayer, markerLayer, latestState, (id) => inspectRoute(id), map);
  });

  return {
    update(state) {
      latestState = state;
      renderHubs(state);
      renderSpot(state);
      lastPoints = drawRoutesAndMarkers(L, routeLayer, markerLayer, state, (id) => inspectRoute(id), map);

      const focusKey = state.activeTab === 'trace'
        ? `trace|${state.traceFrom?.hubId || ''}|${state.traceTo?.hubId || ''}`
        : '';
      if (focusKey && focusKey !== lastFocusKey && lastPoints.length >= 2) {
        lastFocusKey = focusKey;
        map.fitBounds(L.latLngBounds(lastPoints), { padding: [45, 45], maxZoom: 14 });
      }
    },
    invalidateSize() { map.invalidateSize(); },
  };
}
