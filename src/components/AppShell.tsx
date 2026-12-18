import type { ReactNode } from 'react';
import type { AppState, TabId } from '../types.ts';
import { downloadKml } from '../utils/googleMaps.ts';

const TABS: Array<{ id: TabId; label: string }> = [
  { id: 'explore', label: 'Tap a Place' },
  { id: 'trace', label: 'Trace A ↔ B' },
  { id: 'directory', label: 'Routes' },
];

interface AppShellProps {
  state: AppState;
  onPatch: (patch: Partial<AppState>) => void;
  onTogglePin: (routeId: string) => void;
  onClearPinned: () => void;
  onInspectRoute: (routeId: string) => void;
  sidebarContent: ReactNode;
  mapContent: ReactNode;
}

export function AppShell({
  state,
  onPatch,
  onTogglePin,
  onClearPinned,
  onInspectRoute,
  sidebarContent,
  mapContent,
}: AppShellProps) {
  const pinned = state.routes.filter((r) => state.pinnedRouteIds.has(r.id));

  return (
    <div className="h-full w-full flex flex-col md:flex-row relative overflow-hidden bg-slate-100">
      <aside
        className={`order-2 md:order-1 w-full md:w-[395px] md:h-full ${
          state.mobileSheetOpen ? 'h-[58vh]' : 'h-12'
        } shrink-0 bg-white border-t md:border-t-0 md:border-r border-slate-200 flex flex-col z-20 shadow-lg md:shadow-none transition-all duration-200`}
      >
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold text-slate-900 tracking-tight">Sakay sa Cebu</h1>
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                {state.routes.length} routes
              </span>
            </div>
            <p className="text-[11px] text-slate-500">Carmen / Danao → Main Cebu explorer</p>
          </div>
          <button
            type="button"
            onClick={() => onPatch({ mobileSheetOpen: !state.mobileSheetOpen })}
            className="md:hidden text-xs font-medium px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700"
          >
            {state.mobileSheetOpen ? 'Map' : 'Panel'}
          </button>
        </div>

        <nav className="px-3 pt-2 pb-1 border-b border-slate-100 flex gap-1 shrink-0 bg-slate-50/70">
          {TABS.map((t) => {
            const active = state.activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onPatch({ activeTab: t.id, mobileSheetOpen: true })}
                className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-semibold transition ${
                  active ? 'bg-white text-slate-900 shadow-sm ring-1 ring-slate-200' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </nav>

        <div className="flex-1 overflow-y-auto custom-scroll p-3 space-y-3">{sidebarContent}</div>

        {pinned.length > 0 && (
          <div className="border-t border-slate-200 bg-slate-50 px-3 py-2 shrink-0 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold text-slate-600">Pinned on Map ({pinned.length})</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadKml(pinned, 'sakay-pinned-routes.kml')}
                  className="text-[11px] font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  Export KML
                </button>
                <button
                  type="button"
                  onClick={onClearPinned}
                  className="text-[11px] text-slate-500 hover:text-slate-800"
                >
                  Clear
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {pinned.map((r) => (
                <span
                  key={r.id}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white ring-1 ring-slate-200 text-slate-800"
                >
                  <span className="w-2 h-2 rounded-full" style={{ background: r.color }} />
                  <button type="button" onClick={() => onInspectRoute(r.id)} className="hover:underline">
                    {r.code}
                  </button>
                  <button
                    type="button"
                    onClick={() => onTogglePin(r.id)}
                    className="text-slate-400 hover:text-slate-700 ml-0.5"
                    title="Unpin"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}
      </aside>

      <main className="order-1 md:order-2 flex-1 relative h-full min-h-0">{mapContent}</main>
    </div>
  );
}
