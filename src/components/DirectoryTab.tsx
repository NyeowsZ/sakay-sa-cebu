import { useState } from 'react';
import type { AppState } from '../types.ts';
import { formatVehicleLabel } from '../utils/format.ts';
import { getRouteSearchText, getRouteTitle, getRouteVia } from '../utils/routeNaming.ts';
import { downloadKml } from '../utils/googleMaps.ts';
import { TERMINOLOGY } from '../config/terminology.ts';

interface DirectoryTabProps {
  state: AppState;
  onPatch: (patch: Partial<AppState>) => void;
  onTogglePin: (routeId: string) => void;
  onInspectRoute: (routeId: string) => void;
}

export function DirectoryTab({ state, onPatch, onTogglePin, onInspectRoute }: DirectoryTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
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
      <div className="flex items-center gap-2">
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={TERMINOLOGY.fields.searchPlaceholder}
          className="flex-1 text-xs rounded-lg border border-slate-200 px-2.5 py-1.5 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          type="button"
          onClick={() =>
            downloadKml(pinned.length ? pinned : state.routes, pinned.length ? 'sakay-pinned.kml' : 'sakay-all-routes.kml')
          }
          className="text-[11px] font-semibold px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 shrink-0"
        >
          {pinned.length ? TERMINOLOGY.status.kmlCount(pinned.length) : TERMINOLOGY.actions.allKml}
        </button>
      </div>

      {groups.length ? (
        groups.map((g) => (
          <div key={g.corridor} className="space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{g.label}</div>
            {g.items.map((r) => {
              const isPinned = state.pinnedRouteIds.has(r.id);
              return (
                <div
                  key={r.id}
                  onMouseEnter={() => onPatch({ hoveredRouteId: r.id })}
                  onMouseLeave={() => onPatch({ hoveredRouteId: null })}
                  className="rounded-xl border border-slate-200 bg-white p-2.5 hover:border-slate-300 transition space-y-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="px-2 py-0.5 rounded-md text-xs font-bold text-white shrink-0"
                        style={{ background: r.color }}
                      >
                        {r.code}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 truncate">{getRouteTitle(r)}</div>
                        {getRouteVia(r) && (
                          <div className="text-[11px] text-slate-500 truncate">{getRouteVia(r)}</div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onTogglePin(r.id)}
                        className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                          isPinned ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {isPinned ? TERMINOLOGY.actions.pinned : TERMINOLOGY.actions.pin}
                      </button>
                      <button
                        type="button"
                        onClick={() => onInspectRoute(r.id)}
                        className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-900 text-white hover:bg-slate-700"
                      >
                        {TERMINOLOGY.actions.inspect}
                      </button>
                    </div>
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {TERMINOLOGY.fields.signboard}: <span className="font-medium text-slate-700">{r.signboard}</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {(r.vehicleTypes || []).map((vt) => (
                      <span key={vt} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                        {formatVehicleLabel(vt, state.config)}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ))
      ) : (
        <p className="text-xs text-slate-500 py-4 text-center">{TERMINOLOGY.status.emptyDirectory(searchQuery)}</p>
      )}
    </div>
  );
}
