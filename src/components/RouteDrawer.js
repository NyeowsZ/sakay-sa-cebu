import { escapeHtml, formatMarkdown, formatVehicleLabel } from '../utils/dom.js';
import { googleMapsPlaceUrl, googleStreetViewUrl, downloadKml } from '../utils/googleMaps.js';
import { setState, togglePinRoute } from '../store.js';

const DIR_OPTIONS = [
  { id: 'both', label: 'Both' },
  { id: 'outbound', label: 'Outbound' },
  { id: 'inbound', label: 'Inbound' },
];

function renderStopTimeline(dir) {
  const anchors = dir.routingAnchors || dir.waypoints || [];
  const items = dir.landmarks?.length
    ? dir.landmarks.map((name, idx, arr) => {
        const match = anchors.find((a) => (a[2] || '').toLowerCase() === name.toLowerCase())
          || (idx === 0 ? anchors[0] : idx === arr.length - 1 ? anchors[anchors.length - 1] : null);
        return { name, lat: match?.[0], lng: match?.[1] };
      })
    : anchors.map(([lat, lng, name], idx) => ({ name: name || `Stop ${idx + 1}`, lat, lng }));
  return items.map((s, idx, arr) => `
    <li class="relative">
      <span class="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full border-2 border-white ${
        idx === 0 ? 'bg-emerald-500' : idx === arr.length - 1 ? 'bg-rose-500' : 'bg-slate-400'
      }"></span>
      <div class="flex items-start justify-between gap-2">
        <span class="text-xs font-medium text-slate-800">${escapeHtml(s.name)}</span>
        ${s.lat != null && s.lng != null ? `
          <div class="flex items-center gap-1.5 shrink-0 text-[10px] font-semibold">
            <a href="${googleMapsPlaceUrl(s.lat, s.lng)}" target="_blank" rel="noopener" class="text-indigo-600 hover:underline">Map</a>
            <span class="text-slate-300">·</span>
            <a href="${googleStreetViewUrl(s.lat, s.lng)}" target="_blank" rel="noopener" class="text-slate-500 hover:text-slate-800 hover:underline">Street</a>
          </div>
        ` : ''}
      </div>
    </li>
  `).join('');
}

export function renderRouteDrawer(container, state) {
  const route = state.routes.find((r) => r.id === state.activeRouteId);
  if (!route) {
    container.innerHTML = '';
    return;
  }

  const isPinned = state.pinnedRouteIds.has(route.id);
  const dirsToShow = Object.entries(route.directions || {}).filter(
    ([key]) => state.activeDirection === 'both' || state.activeDirection === key
  );

  container.innerHTML = `
    <div class="absolute inset-x-3 bottom-3 md:inset-x-auto md:top-3 md:right-3 md:bottom-3 md:w-[360px] max-h-[75vh] md:max-h-none bg-white/95 backdrop-blur rounded-2xl shadow-2xl border border-slate-200 z-[900] flex flex-col overflow-hidden">
      <div class="p-3.5 border-b border-slate-100 flex items-start justify-between gap-2 shrink-0">
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <span class="px-2 py-0.5 rounded-md text-xs font-bold text-white" style="background:${escapeHtml(route.color)}">${escapeHtml(route.code)}</span>
            <span class="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">${escapeHtml(route.confidence || 'high')} conf.</span>
          </div>
          <h2 class="text-sm font-bold text-slate-900 mt-1 leading-snug">${escapeHtml(route.name)}</h2>
          <div class="mt-1.5 inline-block px-2 py-0.5 rounded border border-amber-300 bg-amber-50 text-[11px] font-bold text-amber-950 tracking-wide">
            ${escapeHtml(route.signboard)}
          </div>
        </div>
        <button data-action="close" class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-sm shrink-0">×</button>
      </div>

      <div class="px-3.5 py-2 border-b border-slate-100 flex items-center justify-between gap-2 bg-slate-50/70 shrink-0">
        <div class="flex gap-1">
          ${DIR_OPTIONS.map((d) => `<button data-dir="${d.id}" class="px-2 py-1 rounded-md text-[11px] font-semibold ${
            state.activeDirection === d.id ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'
          }">${d.label}</button>`).join('')}
        </div>
        <div class="flex items-center gap-1.5">
          <button data-action="pin" class="px-2.5 py-1 rounded-md text-[11px] font-semibold ${
            isPinned ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200'
          }">${isPinned ? 'Pinned' : 'Pin'}</button>
          <button data-action="kml" class="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50">.KML</button>
        </div>
      </div>

      <div class="flex-1 overflow-y-auto custom-scroll p-3.5 space-y-4">
        <div class="flex flex-wrap gap-1">
          ${(route.vehicleTypes || []).map((vt) => `<span class="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">${escapeHtml(formatVehicleLabel(vt))}</span>`).join('')}
          <span class="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">${escapeHtml((route.boardingMode || 'highway_hail').replace('_', ' '))}</span>
        </div>

        ${dirsToShow.map(([key, dir]) => `
          <div class="space-y-2">
            <div class="text-[11px] font-bold uppercase tracking-wide text-slate-500">${escapeHtml(key)} · ${escapeHtml(dir.label || '')}</div>
            <ol class="relative border-l-2 border-slate-200 ml-2 pl-4 space-y-2.5">
              ${renderStopTimeline(dir)}
            </ol>
          </div>
        `).join('')}

        <div class="pt-2 border-t border-slate-100">
          <div class="text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1">Commuter Notes</div>
          ${formatMarkdown(route.body)}
        </div>

        ${(route.sources || []).length ? `
          <div class="pt-2 border-t border-slate-100 text-[11px] text-slate-400">
            Sources: ${route.sources.map(escapeHtml).join(' · ')}
          </div>
        ` : ''}
      </div>
    </div>
  `;

  container.querySelector('[data-action="close"]')?.addEventListener('click', () => setState({ activeRouteId: null }));
  container.querySelector('[data-action="pin"]')?.addEventListener('click', () => togglePinRoute(route.id));
  container.querySelector('[data-action="kml"]')?.addEventListener('click', () => downloadKml([route], `${route.id}.kml`));
  container.querySelectorAll('[data-dir]').forEach((btn) => {
    btn.addEventListener('click', () => setState({ activeDirection: btn.dataset.dir }));
  });
}
