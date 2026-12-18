import { useState } from 'react';
import type { AppState } from '../types.ts';
import { formatVehicleLabel } from '../utils/format.ts';
import { getRouteSearchText, getRouteTitle, getRouteVia } from '../utils/routeNaming.ts';
import { downloadKml } from '../utils/googleMaps.ts';
import { TERMINOLOGY } from '../config/terminology.ts';
import { countActiveFilters, FiltersButton, FiltersPanel } from './FiltersToggle.tsx';

interface DirectoryTabProps {
  state: AppState;
  onPatch: (patch: Partial<AppState>) => void;
  onTogglePin: (routeId: string) => void;
  onInspectRoute: (routeId: string) => void;
}

export function DirectoryTab({ state, onPatch, onTogglePin, onInspectRoute }: DirectoryTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const activeFilters = countActiveFilters(state.vehicleFilter);
  const q = searchQuery.trim().toLowerCase();

  const filtered = state.routes.filter((r) => {
    const vehOk = state.vehicleFilter === 'all' || (r.vehicleTypes || []).includes(state.vehicleFilter);
    return vehOk && (!q || getRouteSearchText(r).includes(q));
  });

  const knownCorridorIds = new Set(state.config.corridors.map((c) => c.id));
  const extraCorridors = Array.from(new Set(filtered.map((r) => r.corridor)))
    .filter((id) => !knownCorridorIds.has(id))
    .map((id) => ({ id, label: id.replace(/-/g, ' ') }));

  const groups = [...state.config.corridors, ...extraCorridors]
    .map((corridor) => ({
      corridor: corridor.id,
      label: corridor.label,
      items: filtered.filter((r) => r.corridor === corridor.id),
    }))
    .filter((g) => g.items.length > 0);

  const pinned = state.routes.filter((r) => state.pinnedRouteIds.has(r.id));

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-1.5">
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={TERMINOLOGY.fields.searchPlaceholder}
          className="flex-1 min-w-0 h-8 text-xs rounded-lg border border-slate-200 px-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
        />
        <FiltersButton
          open={filtersOpen}
          activeCount={activeFilters}
          onClick={() => setFiltersOpen((v) => !v)}
        />
        <button
          type="button"
          onClick={() =>
            downloadKml(pinned.length ? pinned : state.routes, pinned.length ? 'sakay-pinned.kml' : 'sakay-all-routes.kml')
          }
          title={pinned.length ? TERMINOLOGY.status.kmlCount(pinned.length) : TERMINOLOGY.actions.allKml}
          className="h-8 px-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] font-medium text-slate-600 shrink-0"
        >
          {pinned.length ? TERMINOLOGY.status.kmlCount(pinned.length) : TERMINOLOGY.actions.kmlShort}
        </button>
      </div>

      {filtersOpen && (
        <FiltersPanel
          config={state.config}
          vehicleFilter={state.vehicleFilter}
          activeCount={activeFilters}
          onVehicleChange={(vid) => onPatch({ vehicleFilter: vid })}
          onReset={() => onPatch({ vehicleFilter: 'all' })}
        />
      )}

      {groups.length ? (
        groups.map((g) => (
          <div key={g.corridor} className="space-y-0.5">
            <div className="flex items-center justify-between px-1 pb-1">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">{g.label}</span>
              <span className="text-[10px] text-slate-400 tabular-nums">{g.items.length}</span>
            </div>
            <div className="divide-y divide-slate-100">
              {g.items.map((r) => {
                const isPinned = state.pinnedRouteIds.has(r.id);
                const firstVehicle = r.vehicleTypes?.[0]
                  ? formatVehicleLabel(r.vehicleTypes[0], state.config, true)
                  : '';
                return (
                  <div
                    key={r.id}
                    onClick={() => {
                      onPatch({ hoveredRouteId: null });
                      onInspectRoute(r.id);
                    }}
                    onMouseEnter={() => onPatch({ hoveredRouteId: r.id })}
                    onMouseLeave={() => onPatch({ hoveredRouteId: null })}
                    className="group py-2 px-2 -mx-2 rounded-lg hover:bg-slate-50 transition cursor-pointer flex items-start gap-2.5"
                  >
                    <span
                      className="mt-0.5 px-1.5 py-0.5 rounded text-[11px] font-bold text-white shrink-0 min-w-[34px] text-center"
                      style={{ background: r.color }}
                    >
                      {r.code}
                    </span>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="text-[12.5px] font-semibold text-slate-900 truncate">{getRouteTitle(r)}</div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {[getRouteVia(r), firstVehicle].filter(Boolean).join(' · ') || r.signboard}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onTogglePin(r.id);
                      }}
                      title={isPinned ? TERMINOLOGY.actions.unpin : TERMINOLOGY.actions.pin}
                      aria-label={isPinned ? TERMINOLOGY.actions.unpin : TERMINOLOGY.actions.pin}
                      className={`mt-0.5 p-1.5 rounded-md transition shrink-0 ${
                        isPinned
                          ? 'text-indigo-600 bg-indigo-50 hover:bg-indigo-100'
                          : 'text-slate-300 hover:text-slate-700 hover:bg-slate-200/60 opacity-70 group-hover:opacity-100'
                      }`}
                    >
                      <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill={isPinned ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
                        <path d="M5.5 2.5h5l-.6 4.1 2.1 2.2v1H4v-1l2.1-2.2-.6-4.1zM8 9.8v3.7" />
                      </svg>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))
      ) : (
        <p className="text-xs text-slate-500 py-4 text-center">{TERMINOLOGY.status.emptyDirectory(searchQuery)}</p>
      )}
    </div>
  );
}
