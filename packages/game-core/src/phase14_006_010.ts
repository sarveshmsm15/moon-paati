/**
 * PHASE 14 — BATCH 2 (PHASES 006–010):
 * - Phase 006: International Airport (Chennai Terminal, Runway, Check-In & Regional Flight Dispatch)
 * - Phase 007: Chennai Port Operations (Gantry Cranes, Containers & Cargo Logistics Challenges)
 * - Phase 008: Smart Buildings (Elevators, Access Cards, Eco-Lighting & Security)
 * - Phase 009: Holographic Advertisements (Fictional Animated Chennai/Wildarion Holo-Screens)
 * - Phase 010: City Service Robots (Cleaning, Delivery, Security & Maintenance Units)
 */

// ============================================================================
// PHASE 006 — INTERNATIONAL AIRPORT
// ============================================================================

export interface AirportFlightRoute {
  id: string;
  flightCode: string;
  regionId: string;
  destinationCity: string;
  gate: string;
  boardingStatus: "BOARDING" | "ON TIME" | "READY";
}

export const CHENNAI_AIRPORT_POS: [number, number, number] = [-165, 0, 50];

export const AIRPORT_FLIGHT_ROUTES: AirportFlightRoute[] = [
  { id: "flt_dl", flightCode: "WA-101", regionId: "dl", destinationCity: "New Delhi", gate: "G1", boardingStatus: "BOARDING" },
  { id: "flt_mh", flightCode: "WA-204", regionId: "mh", destinationCity: "Mumbai", gate: "G2", boardingStatus: "ON TIME" },
  { id: "flt_rj", flightCode: "WA-308", regionId: "rj", destinationCity: "Jaipur", gate: "G3", boardingStatus: "READY" },
  { id: "flt_la", flightCode: "WA-412", regionId: "la", destinationCity: "Leh (Ladakh)", gate: "G4", boardingStatus: "READY" },
  { id: "flt_kl", flightCode: "WA-505", regionId: "kl", destinationCity: "Kochi", gate: "G5", boardingStatus: "ON TIME" },
  { id: "flt_as", flightCode: "WA-609", regionId: "as", destinationCity: "Guwahati", gate: "G6", boardingStatus: "READY" },
];

export interface AirportCheckInState {
  checkedInFlightId: string | null;
  securityCleared: boolean;
  flightsCompleted: number;
}

export function createInitialAirportState(): AirportCheckInState {
  return {
    checkedInFlightId: null,
    securityCleared: false,
    flightsCompleted: 0,
  };
}

export function checkInAirportFlight(
  state: AirportCheckInState,
  flightId: string
): { ok: boolean; next: AirportCheckInState; route?: AirportFlightRoute; error?: string } {
  const route = AIRPORT_FLIGHT_ROUTES.find((r) => r.id === flightId);
  if (!route) return { ok: false, next: state, error: "Flight route not found." };
  return {
    ok: true,
    route,
    next: {
      checkedInFlightId: route.id,
      securityCleared: true,
      flightsCompleted: state.flightsCompleted + 1,
    },
  };
}

// ============================================================================
// PHASE 007 — CHENNAI PORT OPERATIONS
// ============================================================================

export interface PortCargoManifest {
  id: string;
  craneId: string;
  cargoTitle: string;
  destinationBay: string;
  weightTons: number;
  rewardCredits: number;
}

export const CHENNAI_PORT_POS: [number, number, number] = [205, 0, -240];

export const PORT_CARGO_MANIFESTS: PortCargoManifest[] = [
  { id: "cargo_alloy", craneId: "CRANE-A1", cargoTitle: "Aerospace Titanium Coils", destinationBay: "Wildarion Bay 1", weightTons: 18, rewardCredits: 150 },
  { id: "cargo_solar", craneId: "CRANE-B2", cargoTitle: "Photovoltaic Array Crates", destinationBay: "Adyar Grid Hub", weightTons: 12, rewardCredits: 120 },
  { id: "cargo_hydro", craneId: "CRANE-C3", cargoTitle: "Hydroponic Nutrient Modules", destinationBay: "T. Nagar Rooftop", weightTons: 9, rewardCredits: 100 },
];

export interface PortOperationsState {
  completedCargoIds: string[];
  totalCreditsEarned: number;
}

export function createInitialPortState(): PortOperationsState {
  return { completedCargoIds: [], totalCreditsEarned: 0 };
}

export function dispatchPortCargo(
  state: PortOperationsState,
  cargoId: string
): { ok: boolean; next: PortOperationsState; cargo?: PortCargoManifest; error?: string } {
  const cargo = PORT_CARGO_MANIFESTS.find((c) => c.id === cargoId);
  if (!cargo) return { ok: false, next: state, error: "Cargo manifest not found." };
  if (state.completedCargoIds.includes(cargoId)) {
    return { ok: false, next: state, error: "Cargo already dispatched." };
  }
  return {
    ok: true,
    cargo,
    next: {
      completedCargoIds: [...state.completedCargoIds, cargoId],
      totalCreditsEarned: state.totalCreditsEarned + cargo.rewardCredits,
    },
  };
}

// ============================================================================
// PHASE 008 — SMART BUILDINGS
// ============================================================================

export type SmartLightingMode = "eco" | "bright" | "night_blue";

export interface SmartBuildingState {
  buildingId: string;
  accessCardUnlocked: boolean;
  lightingMode: SmartLightingMode;
  currentFloor: number;
  maxFloors: number;
}

export function createInitialSmartBuildings(): Record<string, SmartBuildingState> {
  return {
    home: { buildingId: "home", accessCardUnlocked: true, lightingMode: "eco", currentFloor: 1, maxFloors: 2 },
    school: { buildingId: "school", accessCardUnlocked: true, lightingMode: "bright", currentFloor: 1, maxFloors: 2 },
    mall: { buildingId: "mall", accessCardUnlocked: true, lightingMode: "bright", currentFloor: 1, maxFloors: 3 },
    hq: { buildingId: "hq", accessCardUnlocked: true, lightingMode: "night_blue", currentFloor: 1, maxFloors: 4 },
  };
}

export function updateSmartBuilding(
  state: Record<string, SmartBuildingState>,
  buildingId: string,
  patch: Partial<Pick<SmartBuildingState, "accessCardUnlocked" | "lightingMode" | "currentFloor">>
): Record<string, SmartBuildingState> {
  const cur = state[buildingId];
  if (!cur) return state;
  const nextFloor =
    typeof patch.currentFloor === "number"
      ? Math.max(1, Math.min(cur.maxFloors, patch.currentFloor))
      : cur.currentFloor;
  return {
    ...state,
    [buildingId]: {
      ...cur,
      ...patch,
      currentFloor: nextFloor,
    },
  };
}

// ============================================================================
// PHASE 009 — HOLOGRAPHIC ADVERTISEMENTS (100% FICTIONAL IN-WORLD)
// ============================================================================

export interface HolographicAdDef {
  id: string;
  brand: string;
  headline: string;
  pos: [number, number, number];
  rotY: number;
  colorHex: string;
}

export const HOLOGRAPHIC_ADS: HolographicAdDef[] = [
  { id: "holo_wildarion", brand: "WILDARION AEROSPACE", headline: "500-Part Moon Mission — Clean Launch", pos: [14, 7.5, -260], rotY: -0.35, colorHex: "#38BDF8" },
  { id: "holo_chai", brand: "ADYAR FILTER KAAPI", headline: "Solar-Brewed • Zero Waste Cups", pos: [-14, 6.8, 35], rotY: 0.4, colorHex: "#F59E0B" },
  { id: "holo_metro", brand: "CHENNAI SKY-METRO", headline: "Zero-Emission Autonomous Transit", pos: [-16, 7.2, -135], rotY: 0.25, colorHex: "#22C55E" },
  { id: "holo_tnagar", brand: "T. NAGAR HOLO-BAZAAR", headline: "36-Region Craft & Tech Showcase", pos: [92, 8.0, -162], rotY: -0.5, colorHex: "#EC4899" },
];

// ============================================================================
// PHASE 010 — CITY SERVICE ROBOTS
// ============================================================================

export type ServiceRobotRole = "cleaning" | "delivery" | "security" | "maintenance";

export interface CityServiceRobotDef {
  id: string;
  name: string;
  role: ServiceRobotRole;
  patrolCenter: [number, number];
  patrolRadius: number;
  speed: number;
  colorHex: string;
  statusLine: string;
}

export const CITY_SERVICE_ROBOTS: CityServiceRobotDef[] = [
  { id: "bot_clean_adyar", name: "SWACHH-01", role: "cleaning", patrolCenter: [10, 82], patrolRadius: 9, speed: 1.4, colorHex: "#22C55E", statusLine: "Sweeping Adyar solar avenue — street cleanliness 99%." },
  { id: "bot_deliv_tnagar", name: "DAK-BOT-04", role: "delivery", patrolCenter: [115, -165], patrolRadius: 11, speed: 1.9, colorHex: "#F59E0B", statusLine: "Delivering zero-emission parcels across T. Nagar Mall." },
  { id: "bot_sec_hq", name: "KAVAL-09", role: "security", patrolCenter: [0, -290], patrolRadius: 12, speed: 1.6, colorHex: "#38BDF8", statusLine: "Perimeter clear at Wildarion Space HQ." },
  { id: "bot_maint_metro", name: "YANTRA-07", role: "maintenance", patrolCenter: [-20, -54], patrolRadius: 8, speed: 1.3, colorHex: "#A855F7", statusLine: "Inspecting Chennai Sky-Metro viaduct sensors." },
];
