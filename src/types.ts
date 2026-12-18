export type LatLngTuple = [number, number];
export type AnchorTuple = [number, number, string?];

export type VehicleType =
  | 'traditional_puj'
  | 'multicab'
  | 'modern_puj'
  | 'provincial_bus'
  | 'city_bus';

export type VehicleFilter = 'all' | VehicleType;
export type TabId = 'explore' | 'trace' | 'directory';
export type DirectionFilter = 'both' | 'outbound' | 'inbound';

export interface Hub {
  id: string;
  name: string;
  shortName: string;
  zone: string;
  lat: number;
  lng: number;
  body?: string;
  sourcePath?: string;
}

export interface Landmark {
  name: string;
  lat: number;
  lng: number;
}

export interface RouteDirection {
  label?: string;
  via?: string;
  landmarks?: string[];
  routingAnchors?: AnchorTuple[];
  waypoints?: AnchorTuple[];
  path: LatLngTuple[];
}

export interface Route {
  id: string;
  code: string;
  origin?: string;
  destination?: string;
  via?: string;
  name?: string;
  signboard: string;
  color: string;
  corridor: string;
  confidence?: string;
  boardingMode?: string;
  vehicleTypes?: VehicleType[];
  hubs?: string[];
  sources?: string[];
  directions?: Record<string, RouteDirection>;
  body: string;
  sourcePath?: string;
}

export interface CorridorConfig {
  id: string;
  label: string;
}

export interface TabConfig {
  id: TabId;
  label: string;
}

export interface VehicleLabelConfig {
  label: string;
  shortLabel: string;
}

export interface AppConfig {
  app: {
    title: string;
    subtitle: string;
  };
  tabs: TabConfig[];
  corridors: CorridorConfig[];
  vehicles: Record<string, VehicleLabelConfig>;
  vehicleFilterOrder: VehicleFilter[];
  boardingModes: Record<string, string>;
  quickHubIds: string[];
  walkRadiiMeters: number[];
  defaultTrace: {
    fromHubId: string;
    toHubId: string;
  };
  labels: {
    allVehicles: string;
    pinnedSpot: string;
    gpsSpot: string;
  };
}

export interface Spot {
  lat: number;
  lng: number;
  label: string;
  hubId?: string;
}

export interface TracePair {
  fromRouteId: string | null;
  toRouteId: string | null;
}

export interface DirectionMatch {
  directionKey: string;
  directionLabel: string;
  distanceMeters: number;
  segmentIndex: number;
  nearestLandmark: string;
  snappedPoint: LatLngTuple;
}

export interface RouteMatch {
  route: Route;
  best: DirectionMatch;
  directions: DirectionMatch[];
}

export interface DirectRoute {
  route: Route;
  fromMatch: RouteMatch;
  toMatch: RouteMatch;
}

export interface OverlapHub {
  hub: Hub;
  fromRouteIds: string[];
  toRouteIds: string[];
  pairCount: number;
}

export interface TraceResult {
  directRoutes: DirectRoute[];
  fromRoutes: RouteMatch[];
  toRoutes: RouteMatch[];
  overlapHubs: OverlapHub[];
}

export interface TransitData {
  hubs: Hub[];
  routes: Route[];
  landmarks: Landmark[];
  config: AppConfig;
}

export interface AppState {
  hubs: Hub[];
  routes: Route[];
  landmarks: Landmark[];
  config: AppConfig;
  loading: boolean;
  error: string | null;
  activeTab: TabId;
  selectedSpot: Spot | null;
  radiusMeters: number;
  pinnedRouteIds: Set<string>;
  hoveredRouteId: string | null;
  activeRouteId: string | null;
  activeDirection: DirectionFilter;
  vehicleFilter: VehicleFilter;
  traceFrom: Spot | null;
  traceTo: Spot | null;
  tracePair: TracePair | null;
  mobileSheetOpen: boolean;
}
