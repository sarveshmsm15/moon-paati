import { describe, expect, it } from "vitest";
import {
  ANNA_SALAI_BUS_STOPS,
  CITY_BUS_SEATS,
  CITY_MENU_ITEMS,
  FOOD_COURT_SEATS,
  advanceCityOrders,
  boardCityBus,
  claimSeat,
  collectCityFoodOrder,
  createCityFoodOrder,
  createInitialSyncedBus,
  exitCityBus,
  migratePersistedCityActivities,
  releasePlayerSeats,
  setCityBusDestination,
  type FoodOrderRecord,
} from "./index";

describe("Phase 13F — Tea Stall & Food Court Ordering", () => {
  it("computes prices from catalog, rejects duplicates, and enforces ownership + single collection", () => {
    const orders: FoodOrderRecord[] = [];
    const reqs = new Set<string>();

    const r1 = createCityFoodOrder({
      existingOrders: orders,
      processedRequestIds: reqs,
      requestId: "req_101",
      vendorId: "v_adyar_chai",
      playerId: "p1",
      playerName: "Rex",
      itemId: "it_ginger_tea",
      quantity: 2,
      worldHour: 8.5,
    });
    expect(r1.ok).toBe(true);
    expect(r1.order?.unitPriceInr).toBe(20);
    expect(r1.order?.totalPriceInr).toBe(40);

    // Duplicate requestId must be rejected
    const dup = createCityFoodOrder({
      existingOrders: orders,
      processedRequestIds: reqs,
      requestId: "req_101",
      vendorId: "v_adyar_chai",
      playerId: "p1",
      playerName: "Rex",
      itemId: "it_ginger_tea",
      quantity: 2,
      worldHour: 8.5,
    });
    expect(dup.ok).toBe(false);
    expect(dup.errorCode).toBe("DUPLICATE_ORDER");

    // Shop closed at 2:00 AM
    const closed = createCityFoodOrder({
      existingOrders: orders,
      processedRequestIds: reqs,
      requestId: "req_closed",
      vendorId: "v_adyar_chai",
      playerId: "p1",
      playerName: "Rex",
      itemId: "it_tea",
      quantity: 1,
      worldHour: 2.0,
    });
    expect(closed.ok).toBe(false);
    expect(closed.errorCode).toBe("SHOP_CLOSED");

    // Cannot collect while still preparing
    expect(collectCityFoodOrder(orders, r1.order!.orderId, "p1").errorCode).toBe("NOT_READY");

    // Advance prep until ready
    advanceCityOrders(orders, 2.0);
    advanceCityOrders(orders, 2.0);
    expect(orders[0].status).toBe("ready");

    // Other player cannot steal order
    expect(collectCityFoodOrder(orders, r1.order!.orderId, "p2").errorCode).toBe("NOT_OWNER");

    // Owner collects once; second collect rejected
    expect(collectCityFoodOrder(orders, r1.order!.orderId, "p1").ok).toBe(true);
    expect(collectCityFoodOrder(orders, r1.order!.orderId, "p1").errorCode).toBe("ALREADY_COLLECTED");
  });

  it("prevents invalid quantities and items across vendors", () => {
    const orders: FoodOrderRecord[] = [];
    const reqs = new Set<string>();
    const badQty = createCityFoodOrder({
      existingOrders: orders,
      processedRequestIds: reqs,
      requestId: "req_bad_q",
      vendorId: "v_adyar_chai",
      playerId: "p1",
      playerName: "Rex",
      itemId: "it_tea",
      quantity: 99,
      worldHour: 9,
    });
    expect(badQty.ok).toBe(false);
    expect(badQty.errorCode).toBe("BAD_QTY");
    expect(CITY_MENU_ITEMS.length).toBeGreaterThanOrEqual(15);
  });
});

describe("Phase 13F — Seating & Playable City Bus", () => {
  it("prevents food court seat conflicts and cleans up on release", () => {
    const seats: Record<string, string> = {};
    expect(claimSeat(seats, FOOD_COURT_SEATS, "fc_t1_s1", "p1").ok).toBe(true);
    expect(claimSeat(seats, FOOD_COURT_SEATS, "fc_t1_s1", "p2").ok).toBe(false);
    releasePlayerSeats(seats, "p1");
    expect(claimSeat(seats, FOOD_COURT_SEATS, "fc_t1_s1", "p2").ok).toBe(true);
  });

  it("enforces stopped-only boarding, seat capacity, valid destinations & safe exit", () => {
    const bus = createInitialSyncedBus();
    // Bus starts moving -> cannot board
    expect(boardCityBus(bus, "p1", "Rex", ANNA_SALAI_BUS_STOPS[1].name).errorCode).toBe("BUS_MOVING");

    // Bus arrives at stop & opens doors
    bus.speed = 0;
    bus.doorsOpen = true;
    bus.currentStopName = ANNA_SALAI_BUS_STOPS[0].name;

    expect(boardCityBus(bus, "p1", "Rex", "Unknown Planet").errorCode).toBe("INVALID_STOP");
    const b1 = boardCityBus(bus, "p1", "Rex", ANNA_SALAI_BUS_STOPS[1].name);
    expect(b1.ok).toBe(true);
    expect(setCityBusDestination(bus, "p1", ANNA_SALAI_BUS_STOPS[2].name).ok).toBe(true);

    // Fill remaining seats and verify full bus rejection
    for (let i = 1; i < CITY_BUS_SEATS.length; i++) {
      expect(boardCityBus(bus, `px_${i}`, `P${i}`).ok).toBe(true);
    }
    expect(boardCityBus(bus, "overflow", "Late").errorCode).toBe("BUS_FULL");

    const exit = exitCityBus(bus, "p1");
    expect(exit.ok).toBe(true);
    expect(bus.passengers.some((p) => p.playerId === "p1")).toBe(false);
  });
});

describe("Phase 13F — Persistence Migration", () => {
  it("safely migrates partial saved city activities without corrupting counts", () => {
    const m = migratePersistedCityActivities({
      consumables: { it_tea: 2.9, bad: -1 },
      completedOrderIds: ["ord_1", 123],
      busTripsCompleted: 4,
    });
    expect(m.consumables.it_tea).toBe(2);
    expect(m.consumables.bad).toBeUndefined();
    expect(m.completedOrderIds).toEqual(["ord_1"]);
    expect(m.busTripsCompleted).toBe(4);
  });
});
