import { escapeHtml } from '../utils/dom.js';
import { compareTrace } from '../engine/traceMatcher.js';
import { setState, inspectRoute } from '../store.js';

function hubOptions(hubs, selectedId) {
  return hubs
    .map((h) => `<option value="${escapeHtml(h.id)}" ${h.id === selectedId ? 'selected' : ''}>${escapeHtml(h.shortName)} — ${escapeHtml(h.zone)}</option>`)
    .join('');
}

export function renderTraceTab(container, state) {
  const { directRoutes, fromRoutes, toRoutes, overlapHubs } = compareTrace(
    state.routes,
    state.hubs,
    state.traceFrom,
    state.traceTo,
    state.radiusMeters,
    state.vehicleFilter
  );

  container.innerHTML = `
    <div class="space-y-3">
      <div class="rounded-xl border border-slate-200 bg-slate-50/80 p-2.5 space-y-2">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Trace A ↔ B</span>
          <button data-action="swap" class="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800">⇅ Swap</button>
        </div>
        <div class="space-y-1.5">
          <label class="block">
            <span class="text-[10px] font-bold uppercase text-blue-600">From (A)</span>
            <select data-select="from" class="mt-0.5 w-full text-xs rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-800">
              ${hubOptions(state.hubs, state.traceFrom?.hubId)}
            </select>
          </label>
          <label class="block">
            <span class="text-[10px] font-bold uppercase text-amber-600">To (B)</span>
            <select data-select="to" class="mt-0.5 w-full text-xs rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-800">
              ${hubOptions(state.hubs, state.traceTo?.hubId)}
            </select>
          </label>
        </div>
      </div>

      ${state.tracePair ? `
        <div class="rounded-lg bg-indigo-50 border border-indigo-200 px-2.5 py-1.5 flex items-center justify-between text-xs">
          <span class="font-medium text-indigo-900">Isolating selected Blue + Amber pair</span>
          <button data-action="clear-pair" class="font-semibold text-indigo-700 hover:underline">Show all</button>
        </div>
      ` : ''}

      <div class="space-y-1.5">
        <div class="flex items-center gap-1.5">
          <span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
          <span class="text-xs font-bold text-slate-800">Direct Rides (${directRoutes.length})</span>
        </div>
        ${directRoutes.length ? directRoutes.map(({ route }) => `
          <div class="rounded-xl border border-emerald-200 bg-emerald-50/50 p-2 flex items-center justify-between gap-2">
            <div class="min-w-0">
              <span class="inline-block px-1.5 py-0.5 rounded text-[11px] font-bold text-white bg-emerald-600 mr-1.5">${escapeHtml(route.code)}</span>
              <span class="text-xs font-semibold text-slate-900">${escapeHtml(route.name)}</span>
            </div>
            <button data-inspect="${escapeHtml(route.id)}" class="text-[11px] font-semibold px-2 py-0.5 rounded bg-white ring-1 ring-emerald-200 text-emerald-800 shrink-0">Inspect</button>
          </div>
        `).join('') : `<p class="text-[11px] text-slate-500 pl-4">No single-ride jeep/bus reaches both — use a transfer hub below.</p>`}
      </div>

      <div class="space-y-2 pt-1 border-t border-slate-100">
        <div class="flex items-center justify-between">
          <span class="text-xs font-bold text-slate-800">Transfer Hubs (${overlapHubs.length})</span>
          <span class="text-[11px] text-slate-400">Tap hub to isolate pair</span>
        </div>
        ${overlapHubs.map((oh) => `
          <button data-overlap="${escapeHtml(oh.hub.id)}" class="w-full text-left rounded-xl border border-slate-200 hover:border-indigo-300 bg-white p-2.5 transition">
            <div class="flex items-center justify-between">
              <span class="text-xs font-bold text-slate-900">${escapeHtml(oh.hub.shortName)}</span>
              <span class="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">${oh.fromRouteIds.length} → ${oh.toRouteIds.length}</span>
            </div>
            <div class="text-[11px] text-slate-500 mt-1">
              <span class="text-blue-700 font-medium">${oh.fromRouteIds.map((id) => state.routes.find((r) => r.id === id)?.code).join(', ')}</span>
              <span class="mx-1 text-slate-400">→</span>
              <span class="text-amber-700 font-medium">${oh.toRouteIds.map((id) => state.routes.find((r) => r.id === id)?.code).join(', ')}</span>
            </div>
          </button>
        `).join('')}
      </div>

      <div class="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
        <div class="space-y-1">
          <div class="text-[11px] font-bold text-blue-700 flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-blue-600"></span>From A (${fromRoutes.length})</div>
          ${fromRoutes.map(({ route }) => `
            <button data-pick-from="${escapeHtml(route.id)}" class="w-full text-left px-2 py-1 rounded-lg border text-[11px] font-semibold truncate ${
              state.tracePair?.fromRouteId === route.id ? 'border-blue-600 bg-blue-50 text-blue-900' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }">${escapeHtml(route.code)} · ${escapeHtml(route.name)}</button>
          `).join('')}
        </div>
        <div class="space-y-1">
          <div class="text-[11px] font-bold text-amber-700 flex items-center gap-1"><span class="w-2 h-2 rounded-full bg-amber-500"></span>To B (${toRoutes.length})</div>
          ${toRoutes.map(({ route }) => `
            <button data-pick-to="${escapeHtml(route.id)}" class="w-full text-left px-2 py-1 rounded-lg border text-[11px] font-semibold truncate ${
              state.tracePair?.toRouteId === route.id ? 'border-amber-500 bg-amber-50 text-amber-900' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }">${escapeHtml(route.code)} · ${escapeHtml(route.name)}</button>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  const setHubSpot = (key, hubId) => {
    const h = state.hubs.find((item) => item.id === hubId);
    if (h) setState({ [key]: { lat: h.lat, lng: h.lng, label: h.name, hubId: h.id }, tracePair: null });
  };
  container.querySelector('[data-select="from"]')?.addEventListener('change', (e) => setHubSpot('traceFrom', e.target.value));
  container.querySelector('[data-select="to"]')?.addEventListener('change', (e) => setHubSpot('traceTo', e.target.value));
  container.querySelector('[data-action="swap"]')?.addEventListener('click', () => {
    setState({ traceFrom: state.traceTo, traceTo: state.traceFrom, tracePair: null });
  });
  container.querySelector('[data-action="clear-pair"]')?.addEventListener('click', () => setState({ tracePair: null }));
  container.querySelectorAll('[data-inspect]').forEach((btn) => {
    btn.addEventListener('click', () => inspectRoute(btn.dataset.inspect));
  });
  container.querySelectorAll('[data-overlap]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const oh = overlapHubs.find((o) => o.hub.id === btn.dataset.overlap);
      if (oh) setState({ tracePair: { fromRouteId: oh.fromRouteIds[0], toRouteId: oh.toRouteIds[0] } });
    });
  });
  container.querySelectorAll('[data-pick-from]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const toId = state.tracePair?.toRouteId || toRoutes[0]?.route.id || null;
      setState({ tracePair: { fromRouteId: btn.dataset.pickFrom, toRouteId: toId } });
    });
  });
  container.querySelectorAll('[data-pick-to]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fromId = state.tracePair?.fromRouteId || fromRoutes[0]?.route.id || null;
      setState({ tracePair: { fromRouteId: fromId, toRouteId: btn.dataset.pickTo } });
    });
  });
}
