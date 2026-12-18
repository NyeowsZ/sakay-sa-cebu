import { useState } from 'react';
import type { AppState } from '../types.ts';
import { formatDistance, formatVehicleLabel } from '../utils/format.ts';
import { getDirectionHeading, getRouteTitle, getRouteVia } from '../utils/routeNaming.ts';
import { googleMapsPlaceUrl } from '../utils/googleMaps.ts';
import { findPassingRoutes } from '../engine/traceMatcher.ts';
import { TERMINOLOGY } from '../config/terminology.ts';
import { countActiveFilters, FiltersButton, FiltersPanel } from './FiltersToggle.tsx';

interface ExploreTabProps {
  state: AppState;
  onPatch: (patch: Partial<AppState>) => void;
  onTogglePin: (routeId: string) => void;
  onInspectRoute: (routeId: string) => void;
}

export function ExploreTab({ state, onPatch, onTogglePin, onInspectRoute }: ExploreTabProps) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { config } = state;
  const defaultRadius = config.walkRadiiMeters[1] ?? config.walkRadiiMeters[0] ?? 400;
  const activeFilters = countActiveFilters(state.vehicleFilter, state.radiusMeters, defaultRadius, true);
  const passing = findPassingRoutes(state.routes, state.selectedSpot, state.radiusMeters, state.vehicleFilter);

  const handleGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        onPatch({
          selectedSpot: { lat: pos.coords.latitude, lng: pos.coords.longitude, label: config.labels.gpsSpot },
          activeRouteId: null,
          hoveredRouteId: null,
        }),
      () => alert(TERMINOLOGY.map.gpsError)
    );
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          {state.selectedSpot ? (
            <div className="min-w-0">
              <div className="text-[13px] font-semibold text-slate-900 truncate">{state.selectedSpot.label}</div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                <span>
                  {passing.length} {TERMINOLOGY.fields.passingUnit} · {state.radiusMeters}m
                </span>
                <span>·</span>
                <a
                  href={googleMapsPlaceUrl(state.selectedSpot.lat, state.selectedSpot.lng)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-600 hover:text-slate-900 underline decoration-slate-300"
                >
                  {TERMINOLOGY.actions.openMapShort}
                </a>
                <button
                  type="button"
                  onClick={() => onPatch({ selectedSpot: null, activeRouteId: null, hoveredRouteId: null })}
                  className="text-slate-400 hover:text-slate-700"
                >
                  {TERMINOLOGY.actions.clear}
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500 leading-snug">{TERMINOLOGY.status.tapMapPrompt}</p>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleGps}
            title={TERMINOLOGY.actions.useGps}
            aria-label={TERMINOLOGY.actions.useGps}
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition"
          >
            <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <circle cx="10" cy="10" r="3" />
              <circle cx="10" cy="10" r="6.5" />
              <path d="M10 1.5v2M10 16.5v2M1.5 10h2M16.5 10h2" />
            </svg>
          </button>
          <FiltersButton
            open={filtersOpen}
            activeCount={activeFilters}
            onClick={() => setFiltersOpen((v) => !v)}
          />
        </div>
      </div>

      {filtersOpen && (
        <FiltersPanel
          config={config}
          vehicleFilter={state.vehicleFilter}
          radiusMeters={state.radiusMeters}
          activeCount={activeFilters}
          showWalk
          onVehicleChange={(vid) => onPatch({ vehicleFilter: vid })}
          onRadiusChange={(r) => onPatch({ radiusMeters: r })}
          onReset={() => onPatch({ vehicleFilter: 'all', radiusMeters: defaultRadius })}
        />
      )}

      {state.selectedSpot && passing.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-3 py-4 text-center text-xs text-slate-500">
          {TERMINOLOGY.status.noMatchingPassing}
        </div>
      )}

      <div className="divide-y divide-slate-100 -mx-3 px-3">
        {passing.map(({ route, best, directions }) => {
          const pinned = state.pinnedRouteIds.has(route.id);
          const firstVehicle = route.vehicleTypes?.[0]
            ? formatVehicleLabel(route.vehicleTypes[0], config, true)
            : '';
          return (
            <div
              key={route.id}
              onClick={() => {
                onPatch({ hoveredRouteId: null });
                onInspectRoute(route.id);
              }}
              onMouseEnter={() => onPatch({ hoveredRouteId: route.id })}
              onMouseLeave={() => onPatch({ hoveredRouteId: null })}
              className="group py-2.5 px-2 -mx-2 rounded-lg hover:bg-slate-50 transition cursor-pointer flex items-start gap-2.5"
            >
              <span
                className="mt-0.5 px-1.5 py-0.5 rounded text-[11px] font-bold text-white shrink-0 min-w-[34px] text-center"
                style={{ background: route.color }}
              >
                {route.code}
              </span>

              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[12.5px] font-semibold text-slate-900 truncate">{getRouteTitle(route)}</span>
                  <span className="text-[11px] font-medium text-emerald-700 shrink-0 tabular-nums">
                    {formatDistance(best.distanceMeters)}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 truncate">
                  {getRouteVia(route) || best.directionLabel}
                  {firstVehicle ? ` · ${firstVehicle}` : ''}
                </div>
                <div className="text-[11px] text-slate-400 truncate">
                  {TERMINOLOGY.fields.near} {best.nearestLandmark} ·{' '}
                  {directions.length > 1 ? TERMINOLOGY.direction.bothWays : getDirectionHeading(route, best.directionKey)}
                </div>
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onPatch({ hoveredRouteId: null });
                  onTogglePin(route.id);
                }}
                title={pinned ? TERMINOLOGY.actions.unpin : TERMINOLOGY.actions.pin}
                aria-label={pinned ? TERMINOLOGY.actions.unpin : TERMINOLOGY.actions.pin}
                className={`mt-0.5 p-1.5 rounded-md transition shrink-0 ${
                  pinned
                    ? 'text-indigo-600 bg-indigo-50 hover:bg-indigo-100'
                    : 'text-slate-300 hover:text-slate-700 hover:bg-slate-200/60 opacity-70 group-hover:opacity-100'
                }`}
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill={pinned ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
                  <path d="M5.5 2.5h5l-.6 4.1 2.1 2.2v1H4v-1l2.1-2.2-.6-4.1zM8 9.8v3.7" />
                </svg>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
