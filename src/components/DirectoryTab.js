import { escapeHtml, formatVehicleLabel } from '../utils/dom.js';
import { downloadKml } from '../utils/googleMaps.js';
import { setState, togglePinRoute, inspectRoute } from '../store.js';

const CORRIDOR_LABELS = {
  'north-highway': 'North Highway (Carmen / Danao → NBT)',
  'mandaue-connectors': 'Mandaue Connectors',
  'cebu-city': 'Main Cebu City Loops',
};

let searchQuery = '';

function routeMatchesQuery(route, q) {
  if (!q) return true;
  const hay = [
    route.code,
    route.name,
    route.signboard,
    ...(route.hubs || []),
    ...Object.values(route.directions || {}).flatMap((d) => [
      ...(d.landmarks || []),
      ...(d.routingAnchors || d.waypoints || []).map((w) => w[2] || ''),
    ]),
  ]
    .join(' ')
    .toLowerCase();
  return hay.includes(q);
}

export function renderDirectoryTab(container, state) {
  const q = searchQuery.trim().toLowerCase();
  const filtered = state.routes.filter((r) => {
    const vehOk = state.vehicleFilter === 'all' || (r.vehicleTypes || []).includes(state.vehicleFilter);
    return vehOk && routeMatchesQuery(r, q);
  });

  const groups = ['north-highway', 'mandaue-connectors', 'cebu-city']
    .map((corridor) => ({
      corridor,
      label: CORRIDOR_LABELS[corridor] || corridor,
      items: filtered.filter((r) => r.corridor === corridor),
    }))
    .filter((g) => g.items.length > 0);

  const pinned = state.routes.filter((r) => state.pinnedRouteIds.has(r.id));

  container.innerHTML = `
    <div class="space-y-3">
      <div class="flex items-center gap-2">
        <input data-search type="search" value="${escapeHtml(searchQuery)}" placeholder="Search code, signboard, landmark…"
          class="flex-1 text-xs rounded-lg border border-slate-200 px-2.5 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        <button data-action="export-kml" class="text-[11px] font-semibold px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 shrink-0">
          ${pinned.length ? `KML (${pinned.length})` : 'All KML'}
        </button>
      </div>

      ${groups.length ? groups.map((g) => `
        <div class="space-y-1.5">
          <div class="text-[11px] font-bold uppercase tracking-wide text-slate-500">${escapeHtml(g.label)}</div>
          ${g.items.map((r) => {
            const isPinned = state.pinnedRouteIds.has(r.id);
            return `
              <div data-hover-route="${escapeHtml(r.id)}" class="rounded-xl border border-slate-200 bg-white p-2.5 hover:border-slate-300 transition space-y-1">
                <div class="flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="px-2 py-0.5 rounded-md text-xs font-bold text-white shrink-0" style="background:${escapeHtml(r.color)}">${escapeHtml(r.code)}</span>
                    <span class="text-xs font-semibold text-slate-900 truncate">${escapeHtml(r.name)}</span>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <button data-pin="${escapeHtml(r.id)}" class="px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                      isPinned ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }">${isPinned ? 'Pinned' : 'Pin'}</button>
                    <button data-inspect="${escapeHtml(r.id)}" class="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-900 text-white hover:bg-slate-700">Inspect</button>
                  </div>
                </div>
                <div class="text-[11px] text-slate-500 truncate">Signboard: <span class="font-medium text-slate-700">${escapeHtml(r.signboard)}</span></div>
                <div class="flex flex-wrap gap-1">
                  ${(r.vehicleTypes || []).map((vt) => `<span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">${escapeHtml(formatVehicleLabel(vt))}</span>`).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `).join('') : `<p class="text-xs text-slate-500 py-4 text-center">No routes match "${escapeHtml(searchQuery)}".</p>`}
    </div>
  `;

  const input = container.querySelector('[data-search]');
  input?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderDirectoryTab(container, state);
    const nextInput = container.querySelector('[data-search]');
    if (nextInput) {
      nextInput.focus();
      nextInput.setSelectionRange(searchQuery.length, searchQuery.length);
    }
  });
  container.querySelector('[data-action="export-kml"]')?.addEventListener('click', () => {
    downloadKml(pinned.length ? pinned : state.routes, pinned.length ? 'sakay-pinned.kml' : 'sakay-all-routes.kml');
  });
  container.querySelectorAll('[data-pin]').forEach((btn) => {
    btn.addEventListener('click', () => togglePinRoute(btn.dataset.pin));
  });
  container.querySelectorAll('[data-inspect]').forEach((btn) => {
    btn.addEventListener('click', () => inspectRoute(btn.dataset.inspect));
  });
  container.querySelectorAll('[data-hover-route]').forEach((el) => {
    el.addEventListener('mouseenter', () => setState({ hoveredRouteId: el.dataset.hoverRoute }));
    el.addEventListener('mouseleave', () => setState({ hoveredRouteId: null }));
  });
}
