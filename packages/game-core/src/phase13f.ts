/**
 * PHASE 13F — INTERACTIVE INDIAN CITY ACTIVITIES & AUTHORITATIVE MULTIPLAYER SYNC
 * Pure TypeScript, zero-DOM-dependency core shared by apps/game-server, apps/web, and Vitest.
 * Reuses Phase 13E world clock, weather, bus route, and business schedules.
 */

import {
  ANNA_SALAI_BUS_STOPS,
  CHENNAI_BUSINESSES,
  INITIAL_WEATHER_STATE,
  INITIAL_WORLD_CLOCK,
  getBusinessState,
  stepBusRoute,
  stepWeatherState,
  stepWorldClock,
  type BusRouteState,
  type WeatherState,
  type WorldClockState,
} from "./phase13e";

// ============================================================================
// 1. DATA-DRIVEN INDIAN TEA STALLS & T. NAGAR MALL FOOD COURT MENUS
// ============================================================================

export interface CityMenuItemDef {
  id: string;
  vendorId: string;
  name: string;
  description: string;
  category: "beverage" | "snack" | "meal" | "juice";
  priceInr: number; // fictional gameplay price (server-authoritative)
  prepSec: number;
  maxQty: number;
  available: boolean;
}

export interface CityVendorDef {
  id: string;
  businessId: string; // maps to CHENNAI_BUSINESSES
  name: string;
  location: "adyar" | "tnagar_street" | "mall_food_court";
  vendorNpcName: string;
  greeting: string;
  x: number;
  z: number;
}

export const CITY_VENDORS: CityVendorDef[] = [
  {
    id: "v_adyar_chai",
    businessId: "biz_adyar_chai",
    name: "Adyar Degree Chai Corner",
    location: "adyar",
    vendorNpcName: "Master Murugan",
    greeting: "Vanakkam Rex! Hot ginger tea and crispy samosas are fresh off the stove.",
    x: -18,
    z: 56,
  },
  {
    id: "v_marina_cart",
    businessId: "biz_tnagar_cart",
    name: "Marina Chaat & Dosa Cart",
    location: "tnagar_street",
    vendorNpcName: "Selvi Akka",
    greeting: "Crisp masala dosa and chilled rose milk ready for you!",
    x: 114,
    z: -52,
  },
  {
    id: "v_fc_dosa",
    businessId: "biz_food_court",
    name: "Dosa Corner",
    location: "mall_food_court",
    vendorNpcName: "Chef Balasubramanian",
    greeting: "Welcome to Dosa Corner! Try our golden Ghee Roast Dosa.",
    x: -6,
    z: -5.5,
  },
  {
    id: "v_fc_meals",
    businessId: "biz_food_court",
    name: "South Indian Meals",
    location: "mall_food_court",
    vendorNpcName: "Chef Meenakshi",
    greeting: "Fresh banana-leaf meals served hot!",
    x: -2,
    z: -5.5,
  },
  {
    id: "v_fc_snacks",
    businessId: "biz_food_court",
    name: "Snack House",
    location: "mall_food_court",
    vendorNpcName: "Prakash",
    greeting: "Hot bajjis, vadais, and biscuits ready right here!",
    x: 2,
    z: -5.5,
  },
  {
    id: "v_fc_juice",
    businessId: "biz_food_court",
    name: "Juice Station",
    location: "mall_food_court",
    vendorNpcName: "Divya",
    greeting: "Fresh mango juice and cool nannari sarbath!",
    x: 7,
    z: -5.5,
  },
];

export const CITY_MENU_ITEMS: CityMenuItemDef[] = [
  // Adyar Degree Chai Corner
  { id: "it_tea", vendorId: "v_adyar_chai", name: "Tea", description: "Classic Chennai milk tea.", category: "beverage", priceInr: 15, prepSec: 2, maxQty: 6, available: true },
  { id: "it_ginger_tea", vendorId: "v_adyar_chai", name: "Ginger Tea", description: "Aromatic crushed-ginger masala chai.", category: "beverage", priceInr: 20, prepSec: 2.5, maxQty: 6, available: true },
  { id: "it_strong_tea", vendorId: "v_adyar_chai", name: "Strong Tea", description: "Extra-brewed kadak chai.", category: "beverage", priceInr: 20, prepSec: 2.5, maxQty: 6, available: true },
  { id: "it_coffee", vendorId: "v_adyar_chai", name: "Coffee", description: "Hot brewed milk coffee.", category: "beverage", priceInr: 25, prepSec: 2.5, maxQty: 6, available: true },
  { id: "it_filter_coffee", vendorId: "v_adyar_chai", name: "Filter Coffee", description: "Brass-dabara frothy degree filter coffee.", category: "beverage", priceInr: 30, prepSec: 3, maxQty: 6, available: true },
  { id: "it_milk", vendorId: "v_adyar_chai", name: "Hot Milk", description: "Warm sweetened milk with cardamom.", category: "beverage", priceInr: 20, prepSec: 2, maxQty: 4, available: true },
  { id: "it_biscuit", vendorId: "v_adyar_chai", name: "Biscuit", description: "Crisp bakery salt biscuits (pack).", category: "snack", priceInr: 10, prepSec: 1, maxQty: 10, available: true },
  { id: "it_vadai", vendorId: "v_adyar_chai", name: "Vadai", description: "Golden medu vadai with coconut chutney.", category: "snack", priceInr: 25, prepSec: 3, maxQty: 6, available: true },
  { id: "it_samosa", vendorId: "v_adyar_chai", name: "Samosa", description: "Crispy spiced potato samosa.", category: "snack", priceInr: 25, prepSec: 2.5, maxQty: 6, available: true },
  { id: "it_bajji", vendorId: "v_adyar_chai", name: "Bajji", description: "Hot onion & chilli bajji plate.", category: "snack", priceInr: 30, prepSec: 3.5, maxQty: 6, available: true },

  // Marina Chaat & Dosa Cart
  { id: "it_mc_dosa", vendorId: "v_marina_cart", name: "Masala Dosa", description: "Crispy dosa filled with spiced potato masala.", category: "meal", priceInr: 70, prepSec: 4, maxQty: 4, available: true },
  { id: "it_mc_pani", vendorId: "v_marina_cart", name: "Pani Puri", description: "Six crispy puris with tangy mint water.", category: "snack", priceInr: 40, prepSec: 2.5, maxQty: 5, available: true },
  { id: "it_mc_rose", vendorId: "v_marina_cart", name: "Rose Milk", description: "Chilled sweet Chennai rose milk.", category: "juice", priceInr: 35, prepSec: 1.5, maxQty: 5, available: true },

  // T. Nagar Mall Food Court
  { id: "it_fc_ghee", vendorId: "v_fc_dosa", name: "Ghee Roast Dosa", description: "Tall crispy roast dosa with pure ghee.", category: "meal", priceInr: 95, prepSec: 4.5, maxQty: 4, available: true },
  { id: "it_fc_idli", vendorId: "v_fc_dosa", name: "Idli Sambar", description: "Steamed fluffy idlis with hot sambar.", category: "meal", priceInr: 55, prepSec: 3, maxQty: 5, available: true },
  { id: "it_fc_meals", vendorId: "v_fc_meals", name: "South Indian Meals", description: "Full rice meal with sambar, rasam & poriyal.", category: "meal", priceInr: 130, prepSec: 5, maxQty: 3, available: true },
  { id: "it_fc_bowl", vendorId: "v_fc_meals", name: "Curd Rice Bowl", description: "Chilled tempered curd rice with pickle.", category: "meal", priceInr: 75, prepSec: 2.5, maxQty: 4, available: true },
  { id: "it_fc_cutlet", vendorId: "v_fc_snacks", name: "Veg Cutlet", description: "Crispy golden snack cutlet.", category: "snack", priceInr: 45, prepSec: 2.5, maxQty: 6, available: true },
  { id: "it_fc_mango", vendorId: "v_fc_juice", name: "Fresh Mango Juice", description: "Thick chilled Alphonso mango juice.", category: "juice", priceInr: 60, prepSec: 2, maxQty: 5, available: true },
  { id: "it_fc_lime", vendorId: "v_fc_juice", name: "Fresh Lime Soda", description: "Zesty sweet-salt lime cooler.", category: "juice", priceInr: 40, prepSec: 1.5, maxQty: 5, available: true },
];

export const MAX_VENDOR_QUEUE = 12;

export type OrderStatus = "queued" | "preparing" | "ready" | "collected" | "cancelled";

export interface FoodOrderRecord {
  orderId: string;
  requestId: string;
  vendorId: string;
  playerId: string;
  playerName: string;
  itemId: string;
  itemName: string;
  quantity: number;
  unitPriceInr: number;
  totalPriceInr: number;
  status: OrderStatus;
  remainingPrepSec: number;
  createdAtMs: number;
}

export interface OrderResult {
  ok: boolean;
  errorCode?: string;
  error?: string;
  order?: FoodOrderRecord;
}

/**
 * Authoritative order creation — ALWAYS calculates prices from CITY_MENU_ITEMS.
 * Never trusts client-provided prices or totals!
 */
export function createCityFoodOrder(params: {
  existingOrders: FoodOrderRecord[];
  processedRequestIds: Set<string>;
  requestId: string;
  vendorId: string;
  playerId: string;
  playerName: string;
  itemId: string;
  quantity: number;
  worldHour: number;
  nowMs?: number;
  ignoreHoursCheck?: boolean;
}): OrderResult {
  const {
    existingOrders,
    processedRequestIds,
    requestId,
    vendorId,
    playerId,
    playerName,
    itemId,
    quantity,
    worldHour,
    nowMs = Date.now(),
    ignoreHoursCheck = false,
  } = params;

  if (!requestId || requestId.length < 3 || requestId.length > 80) {
    return { ok: false, errorCode: "BAD_REQUEST_ID", error: "Invalid request identifier." };
  }
  if (processedRequestIds.has(requestId)) {
    const dup = existingOrders.find((o) => o.requestId === requestId);
    return { ok: false, errorCode: "DUPLICATE_ORDER", error: "Duplicate order request ignored.", order: dup };
  }

  const vendor = CITY_VENDORS.find((v) => v.id === vendorId);
  if (!vendor) {
    return { ok: false, errorCode: "UNKNOWN_VENDOR", error: "Vendor not found." };
  }

  if (!ignoreHoursCheck) {
    const biz = CHENNAI_BUSINESSES.find((b) => b.id === vendor.businessId);
    if (biz && !getBusinessState(biz, worldHour).isOpen) {
      return { ok: false, errorCode: "SHOP_CLOSED", error: `${vendor.name} is currently closed. ${biz.closedNote}` };
    }
  }

  const item = CITY_MENU_ITEMS.find((i) => i.id === itemId && i.vendorId === vendorId);
  if (!item || !item.available) {
    return { ok: false, errorCode: "ITEM_UNAVAILABLE", error: "Selected menu item is not available." };
  }

  const qty = Math.floor(quantity);
  if (!Number.isFinite(qty) || qty < 1 || qty > item.maxQty) {
    return { ok: false, errorCode: "BAD_QTY", error: `Quantity must be between 1 and ${item.maxQty}.` };
  }

  const activeQueue = existingOrders.filter(
    (o) => o.vendorId === vendorId && (o.status === "queued" || o.status === "preparing" || o.status === "ready")
  );
  if (activeQueue.length >= MAX_VENDOR_QUEUE) {
    return { ok: false, errorCode: "QUEUE_FULL", error: "Vendor queue is full. Please try again shortly." };
  }

  const order: FoodOrderRecord = {
    orderId: `ord_${nowMs}_${Math.random().toString(36).slice(2, 7)}`,
    requestId,
    vendorId,
    playerId,
    playerName: playerName.slice(0, 32),
    itemId: item.id,
    itemName: item.name,
    quantity: qty,
    unitPriceInr: item.priceInr,
    totalPriceInr: item.priceInr * qty,
    status: "preparing",
    remainingPrepSec: item.prepSec,
    createdAtMs: nowMs,
  };

  processedRequestIds.add(requestId);
  existingOrders.push(order);
  return { ok: true, order };
}

export function advanceCityOrders(orders: FoodOrderRecord[], dt: number): void {
  const safeDt = Math.max(0, Math.min(dt, 2.0));
  for (const o of orders) {
    if (o.status === "preparing" || o.status === "queued") {
      o.remainingPrepSec = Math.max(0, o.remainingPrepSec - safeDt);
      if (o.remainingPrepSec <= 0) {
        o.status = "ready";
      }
    }
  }
}

export function collectCityFoodOrder(
  orders: FoodOrderRecord[],
  orderId: string,
  playerId: string
): OrderResult {
  const order = orders.find((o) => o.orderId === orderId);
  if (!order) {
    return { ok: false, errorCode: "ORDER_NOT_FOUND", error: "Order not found." };
  }
  if (order.playerId !== playerId) {
    return { ok: false, errorCode: "NOT_OWNER", error: "You cannot collect another player's order." };
  }
  if (order.status === "collected") {
    return { ok: false, errorCode: "ALREADY_COLLECTED", error: "Order has already been collected." };
  }
  if (order.status !== "ready") {
    return { ok: false, errorCode: "NOT_READY", error: "Order is still being prepared." };
  }
  order.status = "collected";
  return { ok: true, order };
}

// ============================================================================
// 2. FOOD COURT & BUS SEAT OCCUPANCY (Authoritative, collision-safe)
// ============================================================================

export interface SeatDef {
  id: string;
  tableId?: string;
  label: string;
}

export const FOOD_COURT_SEATS: SeatDef[] = [
  { id: "fc_t1_s1", tableId: "t1", label: "Table 1 • Seat A" },
  { id: "fc_t1_s2", tableId: "t1", label: "Table 1 • Seat B" },
  { id: "fc_t2_s1", tableId: "t2", label: "Table 2 • Seat A" },
  { id: "fc_t2_s2", tableId: "t2", label: "Table 2 • Seat B" },
  { id: "fc_t3_s1", tableId: "t3", label: "Table 3 • Seat A" },
  { id: "fc_t3_s2", tableId: "t3", label: "Table 3 • Seat B" },
];

export const CITY_BUS_SEATS: SeatDef[] = [
  { id: "bus_s1", label: "Window 1L" },
  { id: "bus_s2", label: "Window 1R" },
  { id: "bus_s3", label: "Window 2L" },
  { id: "bus_s4", label: "Window 2R" },
  { id: "bus_s5", label: "Mid 3L" },
  { id: "bus_s6", label: "Mid 3R" },
  { id: "bus_s7", label: "Rear 4L" },
  { id: "bus_s8", label: "Rear 4R" },
];

export function claimSeat(
  occupancy: Record<string, string>,
  validSeats: SeatDef[],
  seatId: string,
  playerId: string
): { ok: boolean; error?: string; seatId?: string } {
  const def = validSeats.find((s) => s.id === seatId);
  if (!def) return { ok: false, error: "Invalid seat identifier." };
  const owner = occupancy[seatId];
  if (owner && owner !== playerId) {
    return { ok: false, error: "Seat is already occupied by another player." };
  }
  // Free any prior seat held by the same player
  for (const [k, v] of Object.entries(occupancy)) {
    if (v === playerId) delete occupancy[k];
  }
  occupancy[seatId] = playerId;
  return { ok: true, seatId };
}

export function releasePlayerSeats(occupancy: Record<string, string>, playerId: string): void {
  for (const [k, v] of Object.entries(occupancy)) {
    if (v === playerId) delete occupancy[k];
  }
}

// ============================================================================
// 3. PLAYABLE CITY BUS BOARDING & ROUTE PASSENGERS
// ============================================================================

export interface BusPassengerRecord {
  playerId: string;
  displayName: string;
  seatId: string;
  destinationStopName: string | null;
}

export interface SyncedBusState extends BusRouteState {
  doorsOpen: boolean;
  capacity: number;
  passengers: BusPassengerRecord[];
}

export function createInitialSyncedBus(): SyncedBusState {
  return {
    z: ANNA_SALAI_BUS_STOPS[0].z,
    speed: 9.2,
    dir: -1,
    dwellTimer: 0,
    currentStopName: null,
    doorsOpen: false,
    capacity: CITY_BUS_SEATS.length,
    passengers: [],
  };
}

export function boardCityBus(
  bus: SyncedBusState,
  playerId: string,
  displayName: string,
  destinationStopName?: string | null
): { ok: boolean; errorCode?: string; error?: string; passenger?: BusPassengerRecord } {
  if (!bus.doorsOpen || bus.speed > 0.1) {
    return { ok: false, errorCode: "BUS_MOVING", error: "Wait for the bus to stop and open doors before boarding." };
  }
  const existing = bus.passengers.find((p) => p.playerId === playerId);
  if (existing) {
    return { ok: true, passenger: existing };
  }
  if (bus.passengers.length >= bus.capacity) {
    return { ok: false, errorCode: "BUS_FULL", error: "The bus is currently at full seating capacity." };
  }
  if (destinationStopName && !ANNA_SALAI_BUS_STOPS.some((s) => s.name === destinationStopName)) {
    return { ok: false, errorCode: "INVALID_STOP", error: "Selected stop is not on the Anna Salai bus route." };
  }
  const takenSeats = new Set(bus.passengers.map((p) => p.seatId));
  const freeSeat = CITY_BUS_SEATS.find((s) => !takenSeats.has(s.id));
  if (!freeSeat) {
    return { ok: false, errorCode: "BUS_FULL", error: "No seats available." };
  }
  const passenger: BusPassengerRecord = {
    playerId,
    displayName: displayName.slice(0, 32),
    seatId: freeSeat.id,
    destinationStopName: destinationStopName ?? null,
  };
  bus.passengers.push(passenger);
  return { ok: true, passenger };
}

export function setCityBusDestination(
  bus: SyncedBusState,
  playerId: string,
  destinationStopName: string
): { ok: boolean; errorCode?: string; error?: string } {
  const passenger = bus.passengers.find((p) => p.playerId === playerId);
  if (!passenger) {
    return { ok: false, errorCode: "NOT_ON_BUS", error: "You are not currently aboard this bus." };
  }
  if (!ANNA_SALAI_BUS_STOPS.some((s) => s.name === destinationStopName)) {
    return { ok: false, errorCode: "INVALID_STOP", error: "Destination is not served by this route." };
  }
  passenger.destinationStopName = destinationStopName;
  return { ok: true };
}

export function exitCityBus(
  bus: SyncedBusState,
  playerId: string
): { ok: boolean; exitPos: [number, number]; stopName: string } {
  bus.passengers = bus.passengers.filter((p) => p.playerId !== playerId);
  // Safe roadside exit near the current stop or nearest Anna Salai stop curb
  let nearest = ANNA_SALAI_BUS_STOPS[0];
  let bestDist = Infinity;
  for (const s of ANNA_SALAI_BUS_STOPS) {
    const d = Math.abs(s.z - bus.z);
    if (d < bestDist) {
      bestDist = d;
      nearest = s;
    }
  }
  return {
    ok: true,
    exitPos: [-10.5, nearest.z],
    stopName: bus.currentStopName ?? nearest.name,
  };
}

// ============================================================================
// 4. AUTHORITATIVE SHARED CITY SYNC STATE (Server-driven, zero particles sent)
// ============================================================================

export interface CitySyncSnapshot {
  clock: WorldClockState;
  weather: {
    current: WeatherState["current"];
    target: WeatherState["target"];
    rainIntensity: number;
    cloudCover: number;
    roadWetness: number;
  };
  bus: SyncedBusState;
  orders: FoodOrderRecord[];
  foodCourtSeats: Record<string, string>;
  claimedActivityRewards: string[]; // "<activityId>:<playerId>" for idempotency
}

export interface CitySyncRuntime {
  clock: WorldClockState;
  weather: WeatherState;
  bus: SyncedBusState;
  orders: FoodOrderRecord[];
  processedRequestIds: Set<string>;
  foodCourtSeats: Record<string, string>;
  claimedActivityRewards: Set<string>;
}

export function createInitialCitySyncRuntime(): CitySyncRuntime {
  return {
    clock: { ...INITIAL_WORLD_CLOCK },
    weather: { ...INITIAL_WEATHER_STATE },
    bus: createInitialSyncedBus(),
    orders: [],
    processedRequestIds: new Set(),
    foodCourtSeats: {},
    claimedActivityRewards: new Set(),
  };
}

export function stepCitySyncRuntime(rt: CitySyncRuntime, dt: number): void {
  rt.clock = stepWorldClock(rt.clock, dt);
  rt.weather = stepWeatherState(rt.weather, dt);
  const nextBusRoute = stepBusRoute(rt.bus, dt, 9.2);
  rt.bus = {
    ...rt.bus,
    ...nextBusRoute,
    doorsOpen: nextBusRoute.dwellTimer > 0 && nextBusRoute.speed === 0,
  };
  advanceCityOrders(rt.orders, dt);
}

export function toCitySyncSnapshot(rt: CitySyncRuntime): CitySyncSnapshot {
  return {
    clock: { ...rt.clock },
    weather: {
      current: rt.weather.current,
      target: rt.weather.target,
      rainIntensity: rt.weather.rainIntensity,
      cloudCover: rt.weather.cloudCover,
      roadWetness: rt.weather.roadWetness,
    },
    bus: {
      ...rt.bus,
      passengers: rt.bus.passengers.map((p) => ({ ...p })),
    },
    orders: rt.orders.slice(-24).map((o) => ({ ...o })),
    foodCourtSeats: { ...rt.foodCourtSeats },
    claimedActivityRewards: Array.from(rt.claimedActivityRewards).slice(-64),
  };
}

// ============================================================================
// 5. PERSISTENT CITY ACTIVITY PROGRESS (separate from lunar cooking & Rex save)
// ============================================================================

export const CITY_ACTIVITY_STORAGE_KEY = "moonpaati_city_activities_v1";

export interface PersistedCityActivities {
  consumables: Record<string, number>; // itemId -> count (separate from lunar cooking)
  completedOrderIds: string[];
  busTripsCompleted: number;
  claimedRewards: string[];
}

export const INITIAL_CITY_ACTIVITIES: PersistedCityActivities = {
  consumables: {},
  completedOrderIds: [],
  busTripsCompleted: 0,
  claimedRewards: [],
};

export function migratePersistedCityActivities(raw: unknown): PersistedCityActivities {
  if (!raw || typeof raw !== "object") return { ...INITIAL_CITY_ACTIVITIES, consumables: {}, completedOrderIds: [], claimedRewards: [] };
  const o = raw as Partial<PersistedCityActivities>;
  const consumables: Record<string, number> = {};
  if (o.consumables && typeof o.consumables === "object") {
    for (const [k, v] of Object.entries(o.consumables)) {
      if (typeof v === "number" && v > 0 && Number.isFinite(v)) {
        consumables[k] = Math.floor(v);
      }
    }
  }
  return {
    consumables,
    completedOrderIds: Array.isArray(o.completedOrderIds)
      ? o.completedOrderIds.filter((x): x is string => typeof x === "string")
      : [],
    busTripsCompleted: typeof o.busTripsCompleted === "number" && o.busTripsCompleted >= 0 ? Math.floor(o.busTripsCompleted) : 0,
    claimedRewards: Array.isArray(o.claimedRewards)
      ? o.claimedRewards.filter((x): x is string => typeof x === "string")
      : [],
  };
}
