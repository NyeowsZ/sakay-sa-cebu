import type { AppState } from '../types.ts';
import { compareTrace } from '../engine/traceMatcher.ts';
import { getRouteTitle, getRouteVia } from '../utils/routeNaming.ts';
import { TERMINOLOGY } from '../config/terminology.ts';

interface TraceTabProps {
  state: AppState;
  onPatch: (patch: Partial<AppState>) => void;
  onInspectRoute: (routeId: string) => void;
}

export function TraceTab({ state, onPatch, onInspectRoute }: TraceTabProps) {
  const { directRoutes, fromRoutes, toRoutes, overlapHubs } = compareTrace(
    state.routes,
    state.hubs,
    state.traceFrom,
    state.traceTo,
    state.radiusMeters,
    state.vehicleFilter
  );

  const setHubSpot = (key: 'traceFrom' | 'traceTo', hubId: string) => {
    const h = state.hubs.find((item) => item.id === hubId);
    if (h) onPatch({ [key]: { lat: h.lat, lng: h.lng, label: h.name, hubId: h.id }, tracePair: null });
  };

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-2.5 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            {TERMINOLOGY.sections.tripFinder}
          </span>
          <button
            type="button"
            onClick={() => onPatch({ traceFrom: state.traceTo, traceTo: state.traceFrom, tracePair: null })}
            className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
          >
            {TERMINOLOGY.actions.swap}
          </button>
        </div>
        <div className="space-y-1.5">
          <label className="block">
            <span className="text-[10px] font-bold uppercase text-blue-600">{TERMINOLOGY.fields.from}</span>
            <select
              value={state.traceFrom?.hubId || ''}
              onChange={(e) => setHubSpot('traceFrom', e.target.value)}
              className="mt-0.5 w-full text-xs rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-800"
            >
              {state.hubs.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.shortName} — {h.zone}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-[10px] font-bold uppercase text-amber-600">{TERMINOLOGY.fields.to}</span>
            <select
              value={state.traceTo?.hubId || ''}
              onChange={(e) => setHubSpot('traceTo', e.target.value)}
              className="mt-0.5 w-full text-xs rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-medium text-slate-800"
            >
              {state.hubs.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.shortName} — {h.zone}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {state.tracePair && (
        <div className="rounded-lg bg-indigo-50 border border-indigo-200 px-2.5 py-1.5 flex items-center justify-between text-xs">
          <span className="font-medium text-indigo-900">{TERMINOLOGY.status.isolatingPair}</span>
          <button
            type="button"
            onClick={() => onPatch({ tracePair: null })}
            className="font-semibold text-indigo-700 hover:underline"
          >
            {TERMINOLOGY.actions.showAll}
          </button>
        </div>
      )}

      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          <span className="text-xs font-bold text-slate-800">
            {TERMINOLOGY.sections.directRides} ({directRoutes.length})
          </span>
        </div>
        {directRoutes.length ? (
          directRoutes.map(({ route }) => (
            <div
              key={route.id}
              className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-2 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <span className="inline-block px-1.5 py-0.5 rounded text-[11px] font-bold text-white bg-emerald-600 mr-1.5">
                  {route.code}
                </span>
                <span className="text-xs font-semibold text-slate-900">{getRouteTitle(route)}</span>
                {getRouteVia(route) && (
                  <span className="text-[11px] text-slate-500 ml-1.5">{getRouteVia(route)}</span>
                )}
              </div>
              <button
                type="button"
                onClick={() => onInspectRoute(route.id)}
                className="text-[11px] font-semibold px-2 py-0.5 rounded bg-white ring-1 ring-emerald-200 text-emerald-800 shrink-0"
              >
                {TERMINOLOGY.actions.inspect}
              </button>
            </div>
          ))
        ) : (
          <p className="text-[11px] text-slate-500 pl-4">{TERMINOLOGY.status.noDirectRides}</p>
        )}
      </div>

      <div className="space-y-2 pt-1 border-t border-slate-100">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-800">
            {TERMINOLOGY.sections.transferHubs} ({overlapHubs.length})
          </span>
          <span className="text-[11px] text-slate-400">{TERMINOLOGY.status.tapHubHint}</span>
        </div>
        {overlapHubs.map((oh) => (
          <button
            key={oh.hub.id}
            type="button"
            onClick={() =>
              onPatch({ tracePair: { fromRouteId: oh.fromRouteIds[0], toRouteId: oh.toRouteIds[0] } })
            }
            className="w-full text-left rounded-xl border border-slate-200 hover:border-indigo-300 bg-white p-2.5 transition"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">{oh.hub.shortName}</span>
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                {oh.fromRouteIds.length} + {oh.toRouteIds.length}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 mt-1">
              <span className="text-blue-700 font-medium">
                {oh.fromRouteIds.map((id) => state.routes.find((r) => r.id === id)?.code).join(', ')}
              </span>
              <span className="mx-1 text-slate-400">{TERMINOLOGY.fields.thenJoiner}</span>
              <span className="text-amber-700 font-medium">
                {oh.toRouteIds.map((id) => state.routes.find((r) => r.id === id)?.code).join(', ')}
              </span>
            </div>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
        <div className="space-y-1">
          <div className="text-[11px] font-bold text-blue-700 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            {TERMINOLOGY.sections.firstLeg} ({fromRoutes.length})
          </div>
          {fromRoutes.map(({ route }) => (
            <button
              key={route.id}
              type="button"
              onClick={() => {
                const toId = state.tracePair?.toRouteId || toRoutes[0]?.route.id || null;
                onPatch({ tracePair: { fromRouteId: route.id, toRouteId: toId } });
              }}
              className={`w-full text-left px-2 py-1 rounded-lg border text-[11px] font-semibold truncate ${
                state.tracePair?.fromRouteId === route.id
                  ? 'border-blue-600 bg-blue-50 text-blue-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {route.code} · {getRouteTitle(route)}
            </button>
          ))}
        </div>
        <div className="space-y-1">
          <div className="text-[11px] font-bold text-amber-700 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            {TERMINOLOGY.sections.secondLeg} ({toRoutes.length})
          </div>
          {toRoutes.map(({ route }) => (
            <button
              key={route.id}
              type="button"
              onClick={() => {
                const fromId = state.tracePair?.fromRouteId || fromRoutes[0]?.route.id || null;
                onPatch({ tracePair: { fromRouteId: fromId, toRouteId: route.id } });
              }}
              className={`w-full text-left px-2 py-1 rounded-lg border text-[11px] font-semibold truncate ${
                state.tracePair?.toRouteId === route.id
                  ? 'border-amber-500 bg-amber-50 text-amber-900'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {route.code} · {getRouteTitle(route)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
