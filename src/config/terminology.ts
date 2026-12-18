/**
 * Sakay sa Cebu — Canonical Terminology & UI Copy Guide
 *
 * Keep user-facing wording calm, plain, and commuter-friendly:
 * - Route title:     "{Origin} to {Destination}" (no arrow chains or dash-separated stop lists)
 * - Differentiator:  "via {Corridor}" (at most 1 key street/landmark, e.g. "via A.S. Fortuna")
 * - Direction:       "To {Target}" (never expose raw "outbound" / "inbound" keys in UI)
 * - Trip planning:   "From" / "To", "First leg" / "Second leg" (no "A" / "B" / "→" / "↔")
 * - Physical placard: "Signboard" (keep actual jeep/bus placard text intact in route docs)
 *
 * Domain/data lists (corridors, vehicle labels, boarding modes, tabs, quick hubs, walk radii,
 * default trace endpoints) live in `docs/config.json` so they stay decoupled from TSX code.
 */
export const TERMINOLOGY = {
  actions: {
    pin: 'Pin',
    pinned: 'Pinned',
    unpin: 'Unpin',
    inspect: 'Inspect',
    clear: 'Clear',
    swap: '⇅ Swap',
    showAll: 'Show all',
    exportKml: 'Export KML',
    kmlShort: '.KML',
    allKml: 'All KML',
    useGps: 'Use My GPS',
    filters: 'Filters',
    reset: 'Reset',
    fitView: 'Fit View',
    openMaps: 'Maps ↗',
    openMapShort: 'Map',
    openStreetView: 'Street',
    mobileMap: 'Map',
    mobilePanel: 'Panel',
  },

  sections: {
    quickHubs: 'Quick Hubs',
    tripFinder: 'Trip Finder',
    directRides: 'Direct Rides',
    transferHubs: 'Transfer Hubs',
    firstLeg: 'First leg',
    secondLeg: 'Second leg',
    commuterNotes: 'Commuter Notes',
    sources: 'Sources',
    pinnedOnMap: 'Pinned on Map',
  },

  fields: {
    from: 'From',
    to: 'To',
    walk: 'Walk',
    walkRadius: 'Walk radius',
    rideType: 'Ride type',
    near: 'Near',
    signboard: 'Signboard',
    searchPlaceholder: 'Search code, signboard, landmark…',
    routesUnit: 'routes',
    passingUnit: 'passing',
    confidenceUnit: 'conf.',
    thenJoiner: 'then',
  },

  direction: {
    both: 'Both',
    bothWays: 'Both ways',
    toPrefix: 'To ',
    viaPrefix: 'via ',
    startPoint: 'Start',
    endPoint: 'End',
  },

  map: {
    baseClean: 'Clean',
    baseOsm: 'OSM',
    baseSatellite: 'Satellite',
    gpsError: 'Could not get GPS location. Tap any spot on the map instead.',
    roles: {
      direct: 'Direct',
      from: 'First leg',
      to: 'Second leg',
      passing: 'Passing',
      pinned: 'Pinned',
    },
  },

  status: {
    loading: 'Loading Cebu transit network…',
    loadError: 'Failed to load Sakay sa Cebu',
    noDirectRides: 'No single-ride jeep or bus reaches both — use a transfer hub below.',
    isolatingPair: 'Isolating selected transfer pair',
    tapHubHint: 'Tap hub to isolate pair',
    tapMapPrompt: 'Tap a hub or anywhere on the map to see passing rides.',
    noMatchingPassing: 'No passing rides match your current filters.',
    noNotes: 'No notes yet.',
    defaultConfidence: 'high',
    emptyDirectory: (query: string) => `No routes match "${query}".`,
    kmlCount: (count: number) => `KML (${count})`,
  },
} as const;
