import { useEffect, type ReactNode } from 'react';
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
        <code key={idx} className="px-1 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-mono">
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
    <div className="space-y-1.5">
      {blocks.map((block, idx) => {
        if (block.type === 'h2') {
          return (
            <h2 key={idx} className="text-[13px] font-semibold text-slate-900 pt-1">
              {renderInline(block.text)}
            </h2>
          );
        }
        if (block.type === 'h3') {
          return (
            <h3 key={idx} className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 pt-2">
              {renderInline(block.text)}
            </h3>
          );
        }
        if (block.type === 'h4') {
          return (
            <h4 key={idx} className="text-xs font-semibold text-slate-800 pt-1.5">
              {renderInline(block.text)}
            </h4>
          );
        }
        if (block.type === 'ul') {
          return (
            <ul key={idx} className="list-disc pl-4 space-y-1 text-xs leading-relaxed text-slate-600">
              {block.items.map((item, i) => (
                <li key={i}>{renderInline(item)}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={idx} className="text-xs leading-relaxed text-slate-600">
            {renderInline(block.text)}
          </p>
        );
      })}
    </div>
  );
}

function StopTimeline({ dir }: { dir: RouteDirection }) {
  const anchors = dir.routingAnchors || dir.waypoints || [];
  const items = dir.landmarks?.length
    ? dir.landmarks.map((name, idx, arr) => {
        const match =
          anchors.find((a) => (a[2] || '').toLowerCase() === name.toLowerCase()) ||
          (idx === 0 ? anchors[0] : idx === arr.length - 1 ? anchors[arr.length - 1] : null);
        return { name, lat: match?.[0], lng: match?.[1] };
      })
    : anchors.map(([lat, lng, name], idx) => ({ name: name || `Stop ${idx + 1}`, lat, lng }));

  return (
    <ol className="relative border-l border-slate-200 ml-1.5 pl-4 space-y-1.5">
      {items.map((s, idx, arr) => {
        const isEndpoint = idx === 0 || idx === arr.length - 1;
        return (
          <li key={`${s.name}-${idx}`} className="group relative py-0.5">
            <span
              className={`absolute -left-[20.5px] top-2 rounded-full ring-2 ring-white ${
                isEndpoint ? 'w-2 h-2 bg-slate-900' : 'w-1.5 h-1.5 left-[-19.5px] top-[9px] bg-slate-300'
              }`}
            />
            <div className="flex items-baseline justify-between gap-2">
              <span className={`text-xs leading-snug ${isEndpoint ? 'font-medium text-slate-900' : 'text-slate-600'}`}>
                {s.name}
              </span>
              {s.lat != null && s.lng != null && (
                <div className="flex items-center gap-1.5 shrink-0 text-[10.5px] opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition">
                  <a
                    href={googleMapsPlaceUrl(s.lat, s.lng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-500 hover:text-slate-900 hover:underline"
                  >
                    {TERMINOLOGY.actions.openMapShort}
                  </a>
                  <span className="text-slate-300">·</span>
                  <a
                    href={googleStreetViewUrl(s.lat, s.lng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-500 hover:text-slate-900 hover:underline"
                  >
                    {TERMINOLOGY.actions.openStreetView}
                  </a>
                </div>
              )}
            </div>
          </li>
        );
      })}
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

  useEffect(() => {
    if (!route) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onPatch({ activeRouteId: null });
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [route, onPatch]);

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
  const metaParts = [
    ...(route.vehicleTypes || []).map((vt) => formatVehicleLabel(vt, state.config, true)),
    formatBoardingMode(route.boardingMode, state.config),
  ].filter(Boolean);
  const footerMeta = [
    `${route.confidence || TERMINOLOGY.status.defaultConfidence} ${TERMINOLOGY.fields.confidenceUnit}`,
    ...((route.sources || []).length > 0 ? [`${TERMINOLOGY.sections.sources}: ${route.sources!.join(', ')}`] : []),
  ];

  return (
    <div className="absolute inset-x-3 bottom-3 md:inset-x-auto md:top-3 md:right-3 md:bottom-3 md:w-[340px] max-h-[75vh] md:max-h-none bg-white/95 backdrop-blur rounded-2xl shadow-xl border border-slate-200/80 z-[900] flex flex-col overflow-hidden">
      <div className="px-4 pt-3.5 pb-3 border-b border-slate-100 shrink-0 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="px-2 py-0.5 rounded-md text-xs font-bold text-white shrink-0"
              style={{ background: route.color }}
            >
              {route.code}
            </span>
            <h2 className="text-[14px] font-semibold text-slate-900 leading-tight truncate">
              {getRouteTitle(route)}
            </h2>
          </div>

          <div className="flex items-center gap-0.5 shrink-0 -mr-1">
            <button
              type="button"
              onClick={() => onTogglePin(route.id)}
              title={isPinned ? TERMINOLOGY.actions.unpin : TERMINOLOGY.actions.pin}
              aria-label={isPinned ? TERMINOLOGY.actions.unpin : TERMINOLOGY.actions.pin}
              className={`w-7 h-7 rounded-lg flex items-center justify-center transition ${
                isPinned
                  ? 'text-indigo-600 bg-indigo-50 hover:bg-indigo-100'
                  : 'text-slate-400 hover:text-slate-800 hover:bg-slate-100'
              }`}
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill={isPinned ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
                <path d="M5.5 2.5h5l-.6 4.1 2.1 2.2v1H4v-1l2.1-2.2-.6-4.1zM8 9.8v3.7" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => downloadKml([route], `${route.id}.kml`)}
              title={TERMINOLOGY.actions.exportKml}
              aria-label={TERMINOLOGY.actions.exportKml}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 2.5v7.5M5 7.5 8 10.5 11 7.5M2.5 12.5h11" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => onPatch({ activeRouteId: null })}
              title="Close"
              aria-label="Close"
              className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition"
            >
              <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
                <path d="M4 4l8 8M12 4l-8 8" />
              </svg>
            </button>
          </div>
        </div>

        <div className="space-y-0.5 text-[11.5px] leading-snug">
          {viaLabel && <div className="text-slate-500">{viaLabel}</div>}
          <div className="text-slate-500 truncate">
            {TERMINOLOGY.fields.signboard}:{' '}
            <span className="font-medium text-slate-800">{route.signboard}</span>
          </div>
          {metaParts.length > 0 && <div className="text-[11px] text-slate-400">{metaParts.join(' · ')}</div>}
        </div>
      </div>

      {dirOptions.length > 1 && (
        <div className="px-4 border-b border-slate-200/80 flex gap-3 shrink-0 overflow-x-auto custom-scroll">
          {dirOptions.map((d) => {
            const active = state.activeDirection === d.id;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => onPatch({ activeDirection: d.id })}
                className={`py-2 text-xs font-medium border-b-2 transition -mb-px whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {d.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex-1 overflow-y-auto custom-scroll p-4 space-y-4">
        {dirsToShow.map(([key, dir]) => (
          <div key={key} className="space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {getDirectionHeading(route, key, { includeVia: true })}
            </div>
            <StopTimeline dir={dir} />
          </div>
        ))}

        <div className="pt-3 border-t border-slate-100 space-y-1.5">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {TERMINOLOGY.sections.commuterNotes}
          </div>
          <NotesMarkdown md={route.body} />
        </div>

        <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400 leading-relaxed">
          {footerMeta.join(' · ')}
        </div>
      </div>
    </div>
  );
}
