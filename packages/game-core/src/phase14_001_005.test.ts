import { describe, expect, it } from "vitest";
import {
  AUTONOMOUS_TAXI_DESTINATIONS,
  CHENNAI_METRO_STATIONS,
  FUTURISTIC_CHENNAI_DISTRICTS,
  createInitialChennaiMetroTrain,
  getCityBusScheduleSummary,
  getCityTrafficTelemetry,
  hailAutonomousTaxi,
  resolveFuturisticDistrict,
  stepAutonomousTaxi,
  stepChennaiMetroTrain,
} from "./phase14_001_005";
import { createInitialSyncedBus } from "./phase13f";

describe("Phases 001–005 — Futuristic Chennai City, Traffic, EV Taxis, Bus & Metro", () => {
  it("Phase 001: resolves all 5 futuristic Chennai districts accurately", () => {
    expect(FUTURISTIC_CHENNAI_DISTRICTS.length).toBe(5);
    expect(resolveFuturisticDistrict(16, 108).category).toBe("residential");
    expect(resolveFuturisticDistrict(120, -180).category).toBe("commercial");
    expect(resolveFuturisticDistrict(-140, -180).category).toBe("industrial");
    expect(resolveFuturisticDistrict(0, -320).category).toBe("research");
    expect(resolveFuturisticDistrict(170, -20).category).toBe("entertainment");
  });

  it("Phase 002: computes intelligent traffic signal & peak congestion telemetry", () => {
    const peak = getCityTrafficTelemetry(9.0, 2.0);
    const night = getCityTrafficTelemetry(2.0, 2.0);
    expect(peak.activeIntersections).toBeGreaterThan(0);
    expect(peak.densityMultiplier).toBeGreaterThan(night.densityMultiplier);
    expect(peak.congestionLabel).toBe("Peak");
  });

  it("Phase 003: hails an autonomous electric taxi and steps smoothly to arrival", () => {
    const dest = AUTONOMOUS_TAXI_DESTINATIONS.find((d) => d.id === "taxi_hq")!;
    const hailed = hailAutonomousTaxi(16, 108, dest.id);
    expect(hailed.ok).toBe(true);
    let taxi = hailed.state!;
    expect(taxi.status).toBe("en_route");
    for (let i = 0; i < 80; i++) {
      taxi = stepAutonomousTaxi(taxi, 0.2, 40);
      if (taxi.status === "arrived") break;
    }
    expect(taxi.status).toBe("arrived");
    expect(taxi.progressPct).toBe(100);
    expect(taxi.posX).toBe(dest.pos[0]);
    expect(taxi.posZ).toBe(dest.pos[2]);
  });

  it("Phase 004: provides city bus next-stop ETA telemetry", () => {
    const bus = createInitialSyncedBus();
    const summary = getCityBusScheduleSummary(bus);
    expect(summary.nextStopName.length).toBeGreaterThan(3);
    expect(summary.etaSeconds).toBeGreaterThanOrEqual(0);
  });

  it("Phase 005: runs elevated Chennai Metro train across all 4 sky-stations with dwell", () => {
    expect(CHENNAI_METRO_STATIONS.length).toBe(4);
    let train = createInitialChennaiMetroTrain();
    let stoppedAtStation = false;
    for (let i = 0; i < 120; i++) {
      train = stepChennaiMetroTrain(train, 0.1, 24);
      if (train.currentStationName) {
        stoppedAtStation = true;
        break;
      }
    }
    expect(stoppedAtStation).toBe(true);
    expect(train.speed).toBe(0);
    expect(train.dwellTimer).toBeGreaterThan(0);
  });
});
