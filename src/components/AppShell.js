import { escapeHtml } from '../utils/dom.js';
import { downloadKml } from '../utils/googleMaps.js';
import { setState, togglePinRoute, clearPinnedRoutes, inspectRoute } from '../store.js';

const TABS = [
  { id: 'explore', label: 'Tap a Place' },
  { id: 'trace', label: 'Trace A ↔ B' },
  { id: 'directory', label: 'Routes' },
];

export function mountAppShell(root) {
  root.innerHTML = `
    <div class="h-full w-full flex flex-col md:flex-row relative overflow-hidden bg-slate-100">
      <aside id="sidebar-aside" class="order-2 md:order-1 w-full md:w-[395px] md:h-full h-[58vh] shrink-0 bg-white border-t md:border-t-0 md:border-r border-slate-200 flex flex-col z-20 shadow-lg md:shadow-none transition-all duration-200">
        <div id="sidebar-header"></div>
        <div id="tab-content" class="flex-1 overflow-y-auto custom-scroll p-3 space-y-3"></div>
        <div id="pinned-bar"></div>
      </aside>
      <main class="order-1 md:order-2 flex-1 relative h-full min-h-0">
        <div id="map-container" class="w-full h-full"></div>
        <div id="route-drawer-root"></div>
      </main>
    </div>
  `;
}

export function updateAppShell(state) {
  const aside = document.getElementById('sidebar-aside');
  const header = document.getElementById('sidebar-header');
  const pinnedBar = document.getElementById('pinned-bar');
  if (!aside || !header || !pinnedBar) return;

  aside.className = `order-2 md:order-1 w-full md:w-[395px] md:h-full ${
    state.mobileSheetOpen ? 'h-[58vh]' : 'h-12'
  } shrink-0 bg-white border-t md:border-t-0 md:border-r border-slate-200 flex flex-col z-20 shadow-lg md:shadow-none transition-all duration-200`;

  header.innerHTML = `
    <div class="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2 shrink-0">
      <div>
        <div class="flex items-center gap-2">
          <h1 class="text-sm font-bold text-slate-900 tracking-tight">Sakay sa Cebu</h1>
          <span class="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">${state.routes.length} routes</span>
        </div>
        <p class="text-[11px] text-slate-500">Carmen / Danao → Main Cebu explorer</p>
      </div>
      <button data-action="toggle-sheet" class="md:hidden text-xs font-medium px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
        ${state.mobileSheetOpen ? 'Map' : 'Panel'}
      </button>
    </div>
    <nav class="px-3 pt-2 pb-1 border-b border-slate-100 flex gap-1 shrink-0 bg-slate-50/70">
      ${TABS.map((t) => {
        const active = state.activeTab === t.id;
        return `<button data-tab="${t.id}" class="flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition ${
          active ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-800'
        }">${escapeHtml(t.label)}</button>`;
      }).join('')}
    </nav>
  `;

  const pinned = state.routes.filter((r) => state.pinnedRouteIds.has(r.id));
  pinnedBar.innerHTML = pinned.length
    ? `<div class="border-t border-slate-200 bg-slate-50 px-3 py-2 shrink-0 space-y-1.5">
        <div class="flex items-center justify-between">
          <span class="text-[11px] font-semibold text-slate-600">Pinned on Map (${pinned.length})</span>
          <div class="flex items-center gap-2">
            <button data-action="export-pinned" class="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800">Export KML</button>
            <button data-action="clear-pinned" class="text-[11px] text-slate-500 hover:text-slate-800">Clear</button>
          </div>
        </div>
        <div class="flex flex-wrap gap-1.5">
          ${pinned.map((r) => `
            <span class="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white ring-1 ring-slate-200 text-slate-800">
              <span class="w-2 h-2 rounded-full" style="background:${escapeHtml(r.color)}"></span>
              <button data-inspect="${escapeHtml(r.id)}" class="hover:underline">${escapeHtml(r.code)}</button>
              <button data-unpin="${escapeHtml(r.id)}" class="text-slate-400 hover:text-slate-700 ml-0.5" title="Unpin">×</button>
            </span>
          `).join('')}
        </div>
      </div>`
    : '';

  header.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => setState({ activeTab: btn.dataset.tab, mobileSheetOpen: true }));
  });
  header.querySelector('[data-action="toggle-sheet"]')?.addEventListener('click', () => {
    setState({ mobileSheetOpen: !state.mobileSheetOpen });
  });
  pinnedBar.querySelector('[data-action="clear-pinned"]')?.addEventListener('click', clearPinnedRoutes);
  pinnedBar.querySelector('[data-action="export-pinned"]')?.addEventListener('click', () => {
    downloadKml(pinned, 'sakay-pinned-routes.kml');
  });
  pinnedBar.querySelectorAll('[data-unpin]').forEach((btn) => {
    btn.addEventListener('click', () => togglePinRoute(btn.dataset.unpin));
  });
  pinnedBar.querySelectorAll('[data-inspect]').forEach((btn) => {
    btn.addEventListener('click', () => inspectRoute(btn.dataset.inspect));
  });
}
