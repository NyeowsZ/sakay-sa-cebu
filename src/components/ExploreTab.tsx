import type { AppState, Hub, VehicleFilter } from '../types.ts';
import { formatDistance, formatVehicleLabel } from '../utils/format.ts';
import { googleMapsPlaceUrl } from '../utils/googleMaps.ts';
import { findPassingRoutes } from '../engine/traceMatcher.ts';

const QUICK_HUB_IDS = [
  'sm-mabolo-nbt',
  'danao-terminal',
  'it-park-terminal',
  'highway-seno-mandaue',
  'ayala-center-cebu',
  'colon-downtown',
];
const RADII = [200, 400, 750];
const VEHICLES: Array<{ id: VehicleFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'provincial_bus', label: 'Bus' },
  { id: 'modern_puj', label: 'Modern PUJ' },
  { id: 'multicab', label: 'Multicab' },
  { id: 'traditional_puj', label: 'Jeep' },
];

interface ExploreTabProps {
  state: AppState;
  onPatch: (patch: Partial<AppState>) => void;
  onTogglePin: (routeId: string) => void;
  onInspectRoute: (routeId: string) => void;
}

export function ExploreTab({ state, onPatch, onTogglePin, onInspectRoute }: ExploreTabProps) {
  const quickHubs = QUICK_HUB_IDS.map((id) => state.hubs.find((h) => h.id === id)).filter(
    (h): h is Hub => Boolean(h)
  );
  const passing = findPassingRoutes(state.routes, state.selectedSpot, state.radiusMeters, state.vehicleFilter);

  const handleGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        onPatch({
          selectedSpot: { lat: pos.coords.latitude, lng: pos.coords.longitude, label: 'My GPS Location' },
          activeRouteId: null,
          hoveredRouteId: null,
        }),
      () => alert('Could not get GPS location. Tap any spot on the map instead.')
    );
  };

  return (
    <div className="space-y-3">
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Quick Hubs</span>
          <button
            type="button"
            onClick={handleGps}
            className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
          >
            Use My GPS
          </button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {quickHubs.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() =>
                onPatch({
                  selectedSpot: { lat: h.lat, lng: h.lng, label: h.name, hubId: h.id },
                  activeRouteId: null,
                  hoveredRouteId: null,
                })
              }
              className={`px-2.5 py-1 rounded-full text-xs font-medium transition ${
                state.selectedSpot?.hubId === h.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {h.shortName}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
        <div className="flex items-center gap-1">
          <span className="text-[11px] text-slate-500 mr-1">Walk:</span>
          {RADII.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => onPatch({ radiusMeters: r })}
              className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                state.radiusMeters === r
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {r}m
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1">
          {VEHICLES.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => onPatch({ vehicleFilter: v.id })}
              className={`px-2 py-0.5 rounded-md text-[11px] font-medium ${
                state.vehicleFilter === v.id
                  ? 'bg-slate-800 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      </div>

      {state.selectedSpot ? (
        <div className="rounded-xl border border-indigo-100 bg-indigo-50/60 p-2.5 flex items-start justify-between gap-2">
          <div>
            <div className="text-xs font-bold text-slate-900">{state.selectedSpot.label}</div>
            <div className="text-[11px] text-slate-500">
              {state.selectedSpot.lat.toFixed(4)}, {state.selectedSpot.lng.toFixed(4)} · {passing.length} passing
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={googleMapsPlaceUrl(state.selectedSpot.lat, state.selectedSpot.lng)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-semibold text-indigo-600 hover:underline"
            >
              Maps ↗
            </a>
            <button
              type="button"
              onClick={() => onPatch({ selectedSpot: null, activeRouteId: null, hoveredRouteId: null })}
              className="text-[11px] text-slate-500 hover:text-slate-800"
            >
              Clear
            </button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50 p-3 text-xs text-slate-500 leading-relaxed">
          Tap any <strong className="text-slate-700">hub chip</strong> above or{' '}
          <strong className="text-slate-700">click anywhere on the map</strong> to see which jeepneys, multicabs, or
          buses pass within walking distance.
        </div>
      )}

      <div className="space-y-2">
        {passing.map(({ route, best, directions }) => {
          const pinned = state.pinnedRouteIds.has(route.id);
          return (
            <div
              key={route.id}
              onMouseEnter={() => onPatch({ hoveredRouteId: route.id })}
              onMouseLeave={() => onPatch({ hoveredRouteId: null })}
              className="rounded-xl border border-slate-200 bg-white p-2.5 hover:border-slate-300 transition space-y-1.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="px-2 py-0.5 rounded-md text-xs font-bold text-white shrink-0"
                    style={{ background: route.color }}
                  >
                    {route.code}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 truncate">{route.name}</div>
                    <div className="text-[11px] text-slate-500 truncate">{best.directionLabel}</div>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded shrink-0">
                  {formatDistance(best.distanceMeters)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                <span className="truncate">
                  Near: {best.nearestLandmark} · {directions.length > 1 ? 'Both ways' : best.directionKey}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onPatch({ hoveredRouteId: null });
                      onTogglePin(route.id);
                    }}
                    className={`px-2 py-0.5 rounded-md font-semibold ${
                      pinned ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {pinned ? 'Pinned' : 'Pin'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onPatch({ hoveredRouteId: null });
                      onInspectRoute(route.id);
                    }}
                    className="px-2 py-0.5 rounded-md font-semibold bg-slate-900 text-white hover:bg-slate-700"
                  >
                    Inspect
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1">
                {(route.vehicleTypes || []).map((vt) => (
                  <span key={vt} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                    {formatVehicleLabel(vt)}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
