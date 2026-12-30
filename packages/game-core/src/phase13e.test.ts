import { describe, expect, it } from "vitest";
import {
  ANNA_SALAI_BUS_STOPS,
  CHENNAI_BUSINESSES,
  CHENNAI_RAIN_PUDDLES,
  CHENNAI_TRAFFIC_INTERSECTIONS,
  CHENNAI_WEATHER_PRESETS,
  DYNAMIC_CITY_MISSIONS,
  INITIAL_WEATHER_STATE,
  INITIAL_WORLD_CLOCK,
  canPedestrianCrossSafely,
  computeDayNightLighting,
  computeRoadMaterialParams,
  evaluateMissionEligibility,
  formatWorldTime,
  getBusinessState,
  getRainParticleCount,
  getScheduleDensityMultiplier,
  getTimePeriod,
  getTrafficDensityMultiplier,
  migratePersistedCitySim,
  resolveAmbienceZone,
  setWeatherTarget,
  stepBusRoute,
  stepWeatherState,
  stepWorldClock,
} from "./index";

describe("Phase 13E — Dynamic Day/Night Cycle", () => {
  it("advances game time and wraps across midnight cleanly", () => {
    const c1 = stepWorldClock({ ...INITIAL_WORLD_CLOCK, hour: 23.95, day: 1, timeScale: 4 }, 1.0);
    expect(c1.day).toBe(2);
    expect(c1.hour).toBeLessThan(0.5);
  });

  it("does not advance when paused", () => {
    const paused = { ...INITIAL_WORLD_CLOCK, hour: 10.25, paused: true };
    expect(stepWorldClock(paused, 5.0)).toEqual(paused);
  });

  it("toggles streetlights on at night and off at midday", () => {
    const noon = computeDayNightLighting(12.5, 0, 0);
    const night = computeDayNightLighting(22.0, 0, 0);
    expect(noon.streetlightsOn).toBe(false);
    expect(noon.sunIntensity).toBeGreaterThan(night.sunIntensity);
    expect(night.streetlightsOn).toBe(true);
    expect(night.starOpacity).toBeGreaterThan(0.5);
    expect(getTimePeriod(6.2)).toBe("sunrise");
    expect(getTimePeriod(18.5)).toBe("sunset");
    expect(formatWorldTime(8.5)).toBe("8:30 AM");
  });
});

describe("Phase 13E — Indian Weather & Wet Roads", () => {
  it("transitions smoothly into rain, increases wetness, and dries after clearing", () => {
    let w = setWeatherTarget(INITIAL_WEATHER_STATE, "heavy_rain", false);
    for (let i = 0; i < 16; i++) {
      w = stepWeatherState(w, 1.0, () => 0.5);
    }
    expect(w.rainIntensity).toBeGreaterThan(0.75);
    expect(w.roadWetness).toBeGreaterThan(0.5);

    const wetMat = computeRoadMaterialParams(w.roadWetness);
    const dryMat = computeRoadMaterialParams(0);
    expect(wetMat.roughness).toBeLessThan(dryMat.roughness);
    expect(wetMat.roughness).toBeGreaterThanOrEqual(0.28);

    // Clear weather and let roads dry gradually
    w = setWeatherTarget(w, "clear", false);
    const peakWet = w.roadWetness;
    for (let i = 0; i < 30; i++) {
      w = stepWeatherState(w, 1.0, () => 0.5);
    }
    expect(w.rainIntensity).toBe(0);
    expect(w.roadWetness).toBeLessThan(peakWet);
    expect(Object.keys(CHENNAI_WEATHER_PRESETS).length).toBe(7);
    expect(CHENNAI_RAIN_PUDDLES.every((p) => p.surface === "road" || p.surface === "plaza")).toBe(true);
    expect(getRainParticleCount("low")).toBeLessThan(getRainParticleCount("high"));
  });
});

describe("Phase 13E — Pedestrians, Traffic & City Bus Route", () => {
  it("adjusts pedestrian & traffic density by schedule and weather", () => {
    expect(getScheduleDensityMultiplier("school", 10, 0)).toBeGreaterThan(
      getScheduleDensityMultiplier("school", 22, 0)
    );
    expect(getScheduleDensityMultiplier("street", 10, 0.9)).toBeLessThan(
      getScheduleDensityMultiplier("street", 10, 0)
    );
    expect(getTrafficDensityMultiplier(8.5)).toBeGreaterThan(getTrafficDensityMultiplier(2.0));
  });

  it("prevents unsafe pedestrian crossing during opposing green traffic", () => {
    const intr = CHENNAI_TRAFFIC_INTERSECTIONS[0];
    // At t = 2s (cycleOffset 0), NS is GREEN so NS ped crossing is NOT safe
    expect(canPedestrianCrossSafely(intr, "ns", 2)).toBe(false);
    expect(canPedestrianCrossSafely(intr, "ew", 2)).toBe(true);
  });

  it("stops the Anna Salai bus smoothly at designated bus stops", () => {
    const stopZ = ANNA_SALAI_BUS_STOPS[1].z;
    let bus: ReturnType<typeof stepBusRoute> = { z: stopZ + 0.5, speed: 9.0, dir: -1, dwellTimer: 0, currentStopName: null };
    bus = stepBusRoute(bus, 0.05, 9.2);
    bus = stepBusRoute(bus, 0.05, 9.2);
    expect(bus.dwellTimer).toBeGreaterThan(0);
    expect(bus.speed).toBe(0);
    expect(bus.currentStopName).toBe(ANNA_SALAI_BUS_STOPS[1].name);
  });
});

describe("Phase 13E — Businesses, Audio Zones, Missions & Persistence", () => {
  it("opens and closes shops according to schedule while keeping 24h pharmacy open", () => {
    const chai = CHENNAI_BUSINESSES.find((b) => b.id === "biz_adyar_chai")!;
    const pharm = CHENNAI_BUSINESSES.find((b) => b.id === "biz_pharmacy")!;
    expect(getBusinessState(chai, 7.5).isOpen).toBe(true);
    expect(getBusinessState(chai, 2.0).isOpen).toBe(false);
    expect(getBusinessState(pharm, 3.0).isOpen).toBe(true);
  });

  it("resolves environmental audio zones and evaluates optional mission eligibility", () => {
    expect(resolveAmbienceZone({ x: 0, z: 0, insideBuildingId: "school" })).toBe("school");
    expect(resolveAmbienceZone({ x: 210, z: -80 })).toBe("beach");
    expect(resolveAmbienceZone({ x: 0, z: -60 })).toBe("main_road");

    const shelter = DYNAMIC_CITY_MISSIONS.find((m) => m.id === "dyn_m_shelter")!;
    const night = DYNAMIC_CITY_MISSIONS.find((m) => m.id === "dyn_m_night")!;
    expect(evaluateMissionEligibility(shelter, { hour: 12, rainIntensity: 0 })).toBe(false);
    expect(evaluateMissionEligibility(shelter, { hour: 12, rainIntensity: 0.5 })).toBe(true);
    expect(evaluateMissionEligibility(night, { hour: 21, rainIntensity: 0 })).toBe(true);
    expect(evaluateMissionEligibility(night, { hour: 12, rainIntensity: 0 })).toBe(false);
  });

  it("safely migrates partial or corrupt persisted simulation state", () => {
    const fallback = migratePersistedCitySim(null);
    expect(fallback.weather).toBe("clear");
    const migrated = migratePersistedCitySim({ hour: 27, day: 3, weather: "light_rain", roadWetness: 1.5 });
    expect(migrated.hour).toBe(3);
    expect(migrated.day).toBe(3);
    expect(migrated.weather).toBe("light_rain");
    expect(migrated.roadWetness).toBe(1);
  });
});
