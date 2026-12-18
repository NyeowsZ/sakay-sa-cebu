import type { ReactNode } from 'react';
import type { AppState, DirectionFilter, RouteDirection } from '../types.ts';
import { formatBoardingMode, formatVehicleLabel, parseMarkdownBlocks } from '../utils/format.ts';
import { getDirectionHeading, getDirectionShortToggle, getRouteTitle, getRouteVia } from '../utils/routeNaming.ts';
import { googleMapsPlaceUrl, googleStreetViewUrl, downloadKml } from '../utils/googleMaps.ts';
import { TERMINOLOGY } from '../config/terminology.ts';

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={idx} className="px-1 py-0.5 rounded bg-slate-100 text-slate-800 text-[11px] font-mono">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}

function NotesMarkdown({ md }: { md?: string }) {
  const blocks = parseMarkdownBlocks(md);
  if (!blocks.length) {
    return <p className="text-xs text-slate-400">{TERMINOLOGY.status.noNotes}</p>;
  }
  return (
    <>
      {blocks.map((block, idx) => {
        if (block.type === 'h2') {
          return (
            <h2 key={idx} className="text-sm font-bold text-slate-900 mt-2 mb-1">
              {renderInline(block.text)}
            </h2>
          );
        }
        if (block.type === 'h3') {
          return (
            <h3 key={idx} className="text-xs font-bold uppercase tracking-wide text-slate-700 mt-3 mb-1">
              {renderInline(block.text)}
            </h3>
          );
        }
        if (block.type === 'h4') {
          return (
            <h4 key={idx} className="text-xs font-semibold text-slate-900 mt-3 mb-1">
              {renderInline(block.text)}
            </h4>
          );
        }
        if (block.type === 'ul') {
          return (
            <ul key={idx} className="list-disc pl-4 space-y-1 text-xs text-slate-600 my-1.5">
              {block.items.map((item, i) => (
                <li key={i}>{renderInline(item)}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={idx} className="text-xs leading-relaxed text-slate-600 my-1.5">
            {renderInline(block.text)}
          </p>
        );
      })}
    </>
  );
}

function StopTimeline({ dir }: { dir: RouteDirection }) {
  const anchors = dir.routingAnchors || dir.waypoints || [];
  const items = dir.landmarks?.length
    ? dir.landmarks.map((name, idx, arr) => {
        const match =
          anchors.find((a) => (a[2] || '').toLowerCase() === name.toLowerCase()) ||
          (idx === 0 ? anchors[0] : idx === arr.length - 1 ? anchors[anchors.length - 1] : null);
        return { name, lat: match?.[0], lng: match?.[1] };
      })
    : anchors.map(([lat, lng, name], idx) => ({ name: name || `Stop ${idx + 1}`, lat, lng }));

  return (
    <ol className="relative border-l-2 border-slate-200 ml-2 pl-4 space-y-2.5">
      {items.map((s, idx, arr) => (
        <li key={`${s.name}-${idx}`} className="relative">
          <span
            className={`absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full border-2 border-white ${
              idx === 0 ? 'bg-emerald-500' : idx === arr.length - 1 ? 'bg-rose-500' : 'bg-slate-400'
            }`}
          />
          <div className="flex items-start justify-between gap-2">
            <span className="text-xs font-medium text-slate-800">{s.name}</span>
            {s.lat != null && s.lng != null && (
              <div className="flex items-center gap-1.5 shrink-0 text-[10px] font-semibold">
                <a
                  href={googleMapsPlaceUrl(s.lat, s.lng)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-indigo-600 hover:underline"
                >
                  {TERMINOLOGY.actions.openMapShort}
                </a>
                <span className="text-slate-300">·</span>
                <a
                  href={googleStreetViewUrl(s.lat, s.lng)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-500 hover:text-slate-800 hover:underline"
                >
                  {TERMINOLOGY.actions.openStreetView}
                </a>
              </div>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

interface RouteDrawerProps {
  state: AppState;
  onPatch: (patch: Partial<AppState>) => void;
  onTogglePin: (routeId: string) => void;
}

export function RouteDrawer({ state, onPatch, onTogglePin }: RouteDrawerProps) {
  const route = state.routes.find((r) => r.id === state.activeRouteId);
  if (!route) return null;

  const isPinned = state.pinnedRouteIds.has(route.id);
  const directionKeys = Object.keys(route.directions || {});
  const dirOptions: Array<{ id: DirectionFilter; label: string }> = [
    { id: 'both', label: TERMINOLOGY.direction.both },
    ...directionKeys
      .filter((k): k is 'outbound' | 'inbound' => k === 'outbound' || k === 'inbound')
      .map((k) => ({ id: k, label: getDirectionShortToggle(route, k) })),
  ];
  const dirsToShow = Object.entries(route.directions || {}).filter(
    ([key]) => state.activeDirection === 'both' || state.activeDirection === key
  );
  const viaLabel = getRouteVia(route);

  return (
    <div className="absolute inset-x-3 bottom-3 md:inset-x-auto md:top-3 md:right-3 md:bottom-3 md:w-[360px] max-h-[75vh] md:max-h-none bg-white/95 backdrop-blur rounded-2xl shadow-2xl border border-slate-200 z-[900] flex flex-col overflow-hidden">
      <div className="p-3.5 border-b border-slate-100 flex items-start justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md text-xs font-bold text-white" style={{ background: route.color }}>
              {route.code}
            </span>
            <span className="text-[10px] font-semibold uppercase tracking-wide px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
              {route.confidence || TERMINOLOGY.status.defaultConfidence} {TERMINOLOGY.fields.confidenceUnit}
            </span>
          </div>
          <h2 className="text-sm font-bold text-slate-900 mt-1 leading-snug">{getRouteTitle(route)}</h2>
          {viaLabel && <p className="text-[11px] font-medium text-slate-500">{viaLabel}</p>}
          <div className="mt-1.5 inline-block px-2 py-0.5 rounded border border-amber-300 bg-amber-50 text-[11px] font-bold text-amber-950 tracking-wide">
            {route.signboard}
          </div>
        </div>
        <button
          type="button"
          onClick={() => onPatch({ activeRouteId: null })}
          className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-sm shrink-0"
        >
          ×
        </button>
      </div>

      <div className="px-3.5 py-2 border-b border-slate-100 flex items-center justify-between gap-2 bg-slate-50/70 shrink-0">
        <div className="flex flex-wrap gap-1 min-w-0">
          {dirOptions.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => onPatch({ activeDirection: d.id })}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold truncate max-w-[115px] ${
                state.activeDirection === d.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200'
              }`}
              title={d.label}
            >
              {d.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onTogglePin(route.id)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold ${
              isPinned ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200'
            }`}
          >
            {isPinned ? TERMINOLOGY.actions.pinned : TERMINOLOGY.actions.pin}
          </button>
          <button
            type="button"
            onClick={() => downloadKml([route], `${route.id}.kml`)}
            className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
          >
            {TERMINOLOGY.actions.kmlShort}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scroll p-3.5 space-y-4">
        <div className="flex flex-wrap gap-1">
          {(route.vehicleTypes || []).map((vt) => (
            <span key={vt} className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
              {formatVehicleLabel(vt, state.config)}
            </span>
          ))}
          <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
            {formatBoardingMode(route.boardingMode, state.config)}
          </span>
        </div>

        {dirsToShow.map(([key, dir]) => (
          <div key={key} className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
              {getDirectionHeading(route, key, { includeVia: true })}
            </div>
            <StopTimeline dir={dir} />
          </div>
        ))}

        <div className="pt-2 border-t border-slate-100">
          <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500 mb-1">
            {TERMINOLOGY.sections.commuterNotes}
          </div>
          <NotesMarkdown md={route.body} />
        </div>

        {(route.sources || []).length > 0 && (
          <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-400">
            {TERMINOLOGY.sections.sources}: {route.sources!.join(' · ')}
          </div>
        )}
      </div>
    </div>
  );
}
