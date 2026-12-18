import { escapeHtml, formatDistance, formatVehicleLabel } from '../utils/dom.js';
import { googleMapsPlaceUrl } from '../utils/googleMaps.js';
import { findPassingRoutes } from '../engine/traceMatcher.js';
import { setState, togglePinRoute, inspectRoute } from '../store.js';

const QUICK_HUB_IDS = ['sm-mabolo-nbt', 'danao-terminal', 'it-park-terminal', 'highway-seno-mandaue', 'ayala-center-cebu', 'colon-downtown'];
const RADII = [200, 400, 750];
const VEHICLES = [
  { id: 'all', label: 'All' },
  { id: 'provincial_bus', label: 'Bus' },
  { id: 'modern_puj', label: 'Modern PUJ' },
  { id: 'multicab', label: 'Multicab' },
  { id: 'traditional_puj', label: 'Jeep' },
];

export function renderExploreTab(container, state) {
  const quickHubs = QUICK_HUB_IDS.map((id) => state.hubs.find((h) => h.id === id)).filter(Boolean);
  const passing = findPassingRoutes(state.routes, state.selectedSpot, state.radiusMeters, state.vehicleFilter);

  container.innerHTML = `
    <div class="space-y-3">
      <div>
        <div class="flex items-center justify-between mb-1.5">
          <span class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Quick Hubs</span>
          <button data-action="gps" class="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800">Use My GPS</button>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${quickHubs.map((h) => `<button data-hub="${escapeHtml(h.id)}" class="px-2.5 py-1 rounded-full text-xs font-medium transition ${
            state.selectedSpot?.hubId === h.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }">${escapeHtml(h.shortName)}</button>`).join('')}
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
        <div class="flex items-center gap-1">
          <span class="text-[11px] text-slate-500 mr-1">Walk:</span>
          ${RADII.map((r) => `<button data-radius="${r}" class="px-2 py-0.5 rounded-md text-[11px] font-semibold ${
            state.radiusMeters === r ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }">${r}m</button>`).join('')}
        </div>
        <div class="flex flex-wrap gap-1">
          ${VEHICLES.map((v) => `<button data-veh="${v.id}" class="px-2 py-0.5 rounded-md text-[11px] font-medium ${
            state.vehicleFilter === v.id ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }">${v.label}</button>`).join('')}
        </div>
      </div>

      ${state.selectedSpot ? `
        <div class="rounded-xl border border-indigo-100 bg-indigo-50/60 p-2.5 flex items-start justify-between gap-2">
          <div>
            <div class="text-xs font-bold text-slate-900">${escapeHtml(state.selectedSpot.label)}</div>
            <div class="text-[11px] text-slate-500">${state.selectedSpot.lat.toFixed(4)}, ${state.selectedSpot.lng.toFixed(4)} · ${passing.length} passing</div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <a href="${googleMapsPlaceUrl(state.selectedSpot.lat, state.selectedSpot.lng)}" target="_blank" rel="noopener" class="text-[11px] font-semibold text-indigo-600 hover:underline">Maps ↗</a>
            <button data-action="clear-spot" class="text-[11px] text-slate-500 hover:text-slate-800">Clear</button>
          </div>
        </div>
      ` : `
        <div class="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3 text-xs text-slate-500 leading-relaxed">
          Tap any <strong class="text-slate-700">hub chip</strong> above or <strong class="text-slate-700">click anywhere on the map</strong> to see which jeepneys, multicabs, or buses pass within walking distance.
        </div>
      `}

      <div class="space-y-2">
        ${passing.map(({ route, best, directions }) => {
          const pinned = state.pinnedRouteIds.has(route.id);
          return `
            <div data-hover-route="${escapeHtml(route.id)}" class="rounded-xl border border-slate-200 bg-white p-2.5 hover:border-slate-300 transition space-y-1.5">
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-center gap-2 min-w-0">
                  <span class="px-2 py-0.5 rounded-md text-xs font-bold text-white shrink-0" style="background:${escapeHtml(route.color)}">${escapeHtml(route.code)}</span>
                  <div class="min-w-0">
                    <div class="text-xs font-semibold text-slate-900 truncate">${escapeHtml(route.name)}</div>
                    <div class="text-[11px] text-slate-500 truncate">${escapeHtml(best.directionLabel)}</div>
                  </div>
                </div>
                <span class="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded shrink-0">${formatDistance(best.distanceMeters)}</span>
              </div>
              <div class="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                <span class="truncate">Near: ${escapeHtml(best.nearestLandmark)} · ${directions.length > 1 ? 'Both ways' : best.directionKey}</span>
                <div class="flex items-center gap-1.5 shrink-0">
                  <button data-pin="${escapeHtml(route.id)}" class="px-2 py-0.5 rounded-md font-semibold ${pinned ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}">${pinned ? 'Pinned' : 'Pin'}</button>
                  <button data-inspect="${escapeHtml(route.id)}" class="px-2 py-0.5 rounded-md font-semibold bg-slate-900 text-white hover:bg-slate-700">Inspect</button>
                </div>
              </div>
              <div class="flex flex-wrap gap-1">${(route.vehicleTypes || []).map((vt) => `<span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">${escapeHtml(formatVehicleLabel(vt))}</span>`).join('')}</div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;

  container.querySelectorAll('[data-hub]').forEach((b) => b.addEventListener('click', () => {
    const h = state.hubs.find((item) => item.id === b.dataset.hub);
    if (h) setState({ selectedSpot: { lat: h.lat, lng: h.lng, label: h.name, hubId: h.id }, activeRouteId: null, hoveredRouteId: null });
  }));
  container.querySelectorAll('[data-radius]').forEach((b) => b.addEventListener('click', () => setState({ radiusMeters: Number(b.dataset.radius) })));
  container.querySelectorAll('[data-veh]').forEach((b) => b.addEventListener('click', () => setState({ vehicleFilter: b.dataset.veh })));
  container.querySelector('[data-action="clear-spot"]')?.addEventListener('click', () => setState({ selectedSpot: null, activeRouteId: null, hoveredRouteId: null }));
  container.querySelector('[data-action="gps"]')?.addEventListener('click', () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setState({ selectedSpot: { lat: pos.coords.latitude, lng: pos.coords.longitude, label: 'My GPS Location' }, activeRouteId: null, hoveredRouteId: null }),
      () => alert('Could not get GPS location. Tap any spot on the map instead.')
    );
  });
  container.querySelectorAll('[data-pin]').forEach((b) => b.addEventListener('click', () => { setState({ hoveredRouteId: null }); togglePinRoute(b.dataset.pin); }));
  container.querySelectorAll('[data-inspect]').forEach((b) => b.addEventListener('click', () => { setState({ hoveredRouteId: null }); inspectRoute(b.dataset.inspect); }));
  container.querySelectorAll('[data-hover-route]').forEach((el) => {
    el.addEventListener('mouseenter', () => setState({ hoveredRouteId: el.dataset.hoverRoute }));
    el.addEventListener('mouseleave', () => setState({ hoveredRouteId: null }));
  });
}
