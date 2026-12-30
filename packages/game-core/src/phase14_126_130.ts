/**
 * PHASE 14 — BATCH 26 (PHASES 126–130): FUTURISTIC CARS, MOTORCYCLES, SPORTS CARS, AUTO-TAXIS & BUSES
 * - Phase 126: Futuristic Cars
 * - Phase 127: Electric Motorcycles
 * - Phase 128: Futuristic Sports Cars
 * - Phase 129: Autonomous Taxi Network
 * - Phase 130: Functional City Buses
 */

export interface GroundVehicleSpec {
  id: string;
  name: string;
  category: "Futuristic Car" | "Electric Motorcycle" | "Sports Car";
  topSpeedKmh: number;
  accelMps2: number;
  suspensionStiffness: number;
  colorHex: string;
}

export const GROUND_VEHICLE_FLEET: GroundVehicleSpec[] = [
  { id: "veh_sedan", name: "Aero-Sedan V8", category: "Futuristic Car", topSpeedKmh: 165, accelMps2: 7.2, suspensionStiffness: 0.85, colorHex: "#38BDF8" },
  { id: "veh_ebike", name: "Volt-Streak E-Bike", category: "Electric Motorcycle", topSpeedKmh: 150, accelMps2: 9.4, suspensionStiffness: 0.78, colorHex: "#2DD4BF" },
  { id: "veh_apex", name: "Wildarion Apex GT", category: "Sports Car", topSpeedKmh: 285, accelMps2: 12.8, suspensionStiffness: 0.94, colorHex: "#F59E0B" },
];

export interface AutoTaxiRouteDef {
  id: string;
  pickup: string;
  destination: string;
  etaMin: number;
}

export const AUTONOMOUS_TAXI_ROUTES: AutoTaxiRouteDef[] = [
  { id: "taxi_hq", pickup: "City School Gate", destination: "Wildarion Space HQ", etaMin: 4 },
  { id: "taxi_port", pickup: "Chennai Cargo Port", destination: "Metro Central", etaMin: 6 },
];

export interface CityBusRouteDef {
  id: string;
  lineName: string;
  stops: string[];
  intervalMin: number;
}

export const CITY_BUS_ROUTES: CityBusRouteDef[] = [
  { id: "bus_b1", lineName: "B1 Coastal Express", stops: ["Marina Hub", "City School", "Space HQ"], intervalMin: 8 },
  { id: "bus_b4", lineName: "B4 Tech Corridor", stops: ["Research Park", "Hospital", "Airport"], intervalMin: 10 },
];

export interface MoonBatch26State {
  activeVehicleId: string;
  sportsTrialsCompleted: number;
  bookedTaxiId: string | null;
  boardedBusId: string | null;
}

export function createInitialMoonBatch26State(): MoonBatch26State {
  return {
    activeVehicleId: "veh_sedan",
    sportsTrialsCompleted: 0,
    bookedTaxiId: null,
    boardedBusId: null,
  };
}

export function selectGroundVehicle(state: MoonBatch26State, vehicleId: string): MoonBatch26State {
  return { ...state, activeVehicleId: vehicleId };
}

export function runSportsTimeTrial(state: MoonBatch26State): MoonBatch26State {
  return { ...state, activeVehicleId: "veh_apex", sportsTrialsCompleted: state.sportsTrialsCompleted + 1 };
}

export function bookAutonomousTaxi(state: MoonBatch26State, routeId: string): MoonBatch26State {
  return { ...state, bookedTaxiId: routeId };
}

export function boardTransitBus(state: MoonBatch26State, busId: string): MoonBatch26State {
  return { ...state, boardedBusId: busId };
}
