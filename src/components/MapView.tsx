import { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { AppState, LatLngTuple } from '../types.ts';
import { escapeHtml } from '../utils/format.ts';
import { TERMINOLOGY } from '../config/terminology.ts';
import { drawRoutesAndMarkers } from './mapLayers.ts';

const CORRIDOR_BOUNDS: L.LatLngBoundsExpression = [
  [10.292, 123.89],
  [10.592, 124.035],
];

type BaseMode = 'clean' | 'osm' | 'sat';

interface MapViewProps {
  state: AppState;
  onPatch: (patch: Partial<AppState>) => void;
  onInspectRoute: (routeId: string) => void;
}

export function MapView({ state, onPatch, onInspectRoute }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layersRef = useRef<{
    routeLayer: L.LayerGroup;
    spotLayer: L.LayerGroup;
    hubLayer: L.LayerGroup;
    markerLayer: L.LayerGroup;
  } | null>(null);
  const latestStateRef = useRef<AppState>(state);
  const onPatchRef = useRef(onPatch);
  const onInspectRef = useRef(onInspectRoute);
  const lastFocusKeyRef = useRef('');
  const lastPointsRef = useRef<LatLngTuple[]>([]);

  latestStateRef.current = state;
  onPatchRef.current = onPatch;
  onInspectRef.current = onInspectRoute;

  useEffect(() => {
    const containerEl = containerRef.current;
    if (!containerEl || mapRef.current) return;

    containerEl.classList.add('map-clean-tiles');
    const map = L.map(containerEl, { zoomControl: true }).setView([10.405, 123.955], 11);
    mapRef.current = map;

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => map.invalidateSize({ animate: false }));
      resizeObserver.observe(containerEl);
    }
    requestAnimationFrame(() => map.invalidateSize({ animate: false }));

    const osmLayer = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
      keepBuffer: 4,
    }).addTo(map);
    const satLayer = L.tileLayer(
      'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      { attribution: '&copy; Esri World Imagery', maxZoom: 19, keepBuffer: 4 }
    );

    const routeLayer = L.layerGroup().addTo(map);
    const spotLayer = L.layerGroup().addTo(map);
    const hubLayer = L.layerGroup().addTo(map);
    const markerLayer = L.layerGroup().addTo(map);
    map.createPane('dotsPane').style.zIndex = '450';
    layersRef.current = { routeLayer, spotLayer, hubLayer, markerLayer };

    let baseMode: BaseMode = 'clean';
    const ctrl = new L.Control({ position: 'topright' });
    ctrl.onAdd = () => {
      const div = L.DomUtil.create(
        'div',
        'flex items-center gap-1 bg-white/95 backdrop-blur rounded-xl shadow border border-slate-200 p-1 text-[11px] font-semibold'
      );
      div.innerHTML = `
        <button data-base="clean" class="px-2 py-1 rounded-lg bg-slate-900 text-white">${TERMINOLOGY.map.baseClean}</button>
        <button data-base="osm" class="px-2 py-1 rounded-lg text-slate-600 hover:bg-slate-100">${TERMINOLOGY.map.baseOsm}</button>
        <button data-base="sat" class="px-2 py-1 rounded-lg text-slate-600 hover:bg-slate-100">${TERMINOLOGY.map.baseSatellite}</button>
        <span class="w-px h-4 bg-slate-200 mx-0.5"></span>
        <button data-fit class="px-2 py-1 rounded-lg text-indigo-700 hover:bg-indigo-50">${TERMINOLOGY.actions.fitView}</button>
      `;
      L.DomEvent.disableClickPropagation(div);
      div.querySelectorAll<HTMLButtonElement>('[data-base]').forEach((btn) =>
        btn.addEventListener('click', () => {
          baseMode = (btn.dataset.base as BaseMode) || 'clean';
          containerEl.classList.toggle('map-clean-tiles', baseMode === 'clean');
          containerEl.classList.toggle('map-sat-mode', baseMode === 'sat');
          if (baseMode === 'sat') {
            map.removeLayer(osmLayer);
            satLayer.addTo(map);
          } else {
            map.removeLayer(satLayer);
            osmLayer.addTo(map);
          }
          div.querySelectorAll<HTMLButtonElement>('[data-base]').forEach((b) => {
            b.className =
              b.dataset.base === baseMode
                ? 'px-2 py-1 rounded-lg bg-slate-900 text-white'
                : 'px-2 py-1 rounded-lg text-slate-600 hover:bg-slate-100';
          });
        })
      );
      div.querySelector<HTMLButtonElement>('[data-fit]')?.addEventListener('click', () => {
        if (lastPointsRef.current.length >= 2) {
          map.fitBounds(L.latLngBounds(lastPointsRef.current), { padding: [45, 45], maxZoom: 14 });
        } else {
          map.fitBounds(CORRIDOR_BOUNDS, { padding: [30, 30] });
        }
      });
      return div;
    };
    ctrl.addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (latestStateRef.current.activeTab !== 'explore') return;
      onPatchRef.current({
        selectedSpot: { lat: e.latlng.lat, lng: e.latlng.lng, label: latestStateRef.current.config.labels.pinnedSpot },
        activeRouteId: null,
      });
    });

    map.on('zoomend', () => {
      drawRoutesAndMarkers(routeLayer, markerLayer, latestStateRef.current, (id) => onInspectRef.current(id), map);
    });

    return () => {
      resizeObserver?.disconnect();
      map.remove();
      mapRef.current = null;
      layersRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layers = layersRef.current;
    if (!map || !layers) return;

    const { routeLayer, spotLayer, hubLayer, markerLayer } = layers;

    hubLayer.clearLayers();
    for (const hub of state.hubs) {
      const isSelected = state.selectedSpot?.hubId === hub.id;
      const isFrom = state.activeTab === 'trace' && state.traceFrom?.hubId === hub.id;
      const isTo = state.activeTab === 'trace' && state.traceTo?.hubId === hub.id;
      const fillColor = isFrom ? '#2563eb' : isTo ? '#d97706' : isSelected ? '#4f46e5' : '#0f172a';
      const radius = isFrom || isTo || isSelected ? 7.5 : 5.5;

      const marker = L.circleMarker([hub.lat, hub.lng], {
        pane: 'dotsPane',
        radius,
        color: '#ffffff',
        weight: 2,
        fillColor,
        fillOpacity: 1,
      });
      marker.bindTooltip(escapeHtml(hub.shortName), {
        permanent: isFrom || isTo || isSelected,
        direction: 'top',
        offset: [0, -7],
        className: 'hub-tooltip',
      });
      marker.on('click', (e: L.LeafletMouseEvent) => {
        L.DomEvent.stopPropagation(e);
        const cur = latestStateRef.current;
        if (cur.activeTab === 'explore') {
          onPatchRef.current({
            selectedSpot: { lat: hub.lat, lng: hub.lng, label: hub.name, hubId: hub.id },
            activeRouteId: null,
          });
        } else if (cur.activeTab === 'trace') {
          onPatchRef.current({
            traceTo: { lat: hub.lat, lng: hub.lng, label: hub.name, hubId: hub.id },
            tracePair: null,
          });
        }
      });
      marker.addTo(hubLayer);
    }

    spotLayer.clearLayers();
    if (state.activeTab === 'explore' && state.selectedSpot) {
      const { lat, lng } = state.selectedSpot;
      L.circle([lat, lng], {
        radius: state.radiusMeters,
        color: '#4f46e5',
        weight: 1.5,
        fillColor: '#6366f1',
        fillOpacity: 0.12,
      }).addTo(spotLayer);
      L.circleMarker([lat, lng], {
        radius: 7,
        color: '#ffffff',
        weight: 2,
        fillColor: '#4f46e5',
        fillOpacity: 1,
      }).addTo(spotLayer);
    }

    lastPointsRef.current = drawRoutesAndMarkers(
      routeLayer,
      markerLayer,
      state,
      (id) => onInspectRef.current(id),
      map
    );

    const focusKey =
      state.activeTab === 'trace' ? `trace|${state.traceFrom?.hubId || ''}|${state.traceTo?.hubId || ''}` : '';
    if (focusKey && focusKey !== lastFocusKeyRef.current && lastPointsRef.current.length >= 2) {
      lastFocusKeyRef.current = focusKey;
      map.fitBounds(L.latLngBounds(lastPointsRef.current), { padding: [45, 45], maxZoom: 14 });
    }
  }, [state]);

  useEffect(() => {
    const timer = window.setTimeout(() => mapRef.current?.invalidateSize(), 50);
    return () => window.clearTimeout(timer);
  }, [state.mobileSheetOpen, state.activeTab, state.activeRouteId]);

  return <div ref={containerRef} className="w-full h-full" />;
}
