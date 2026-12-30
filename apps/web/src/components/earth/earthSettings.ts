import type { EffectQuality, WeatherType } from "@moon-paati/game-core";

export interface EarthHudSettings {
  joystickSide: "left" | "right";
  controlScale: "compact" | "standard" | "large";
  touchControlsMode: "auto" | "on" | "off";
  buttonScalePct: number;
  walkSpeedMult: number;
  graphicsQuality: EffectQuality;
  timeMode: "auto" | "morning" | "noon" | "evening" | "night";
  weatherMode: WeatherType;
}

export const EARTH_HUD_SETTINGS_KEY = "moonpaati_earth_hud_settings_v1";

export const DEFAULT_EARTH_HUD_SETTINGS: EarthHudSettings = {
  joystickSide: "left",
  controlScale: "standard",
  touchControlsMode: "auto",
  buttonScalePct: 100,
  walkSpeedMult: 1.0,
  graphicsQuality: "high",
  timeMode: "auto",
  weatherMode: "clear",
};

export function loadEarthHudSettings(): EarthHudSettings {
  if (typeof window === "undefined") return DEFAULT_EARTH_HUD_SETTINGS;
  try {
    const raw = localStorage.getItem(EARTH_HUD_SETTINGS_KEY);
    if (!raw) return DEFAULT_EARTH_HUD_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<EarthHudSettings>;
    return {
      ...DEFAULT_EARTH_HUD_SETTINGS,
      ...parsed,
      buttonScalePct:
        typeof parsed.buttonScalePct === "number"
          ? Math.max(70, Math.min(140, parsed.buttonScalePct))
          : DEFAULT_EARTH_HUD_SETTINGS.buttonScalePct,
      walkSpeedMult:
        typeof parsed.walkSpeedMult === "number"
          ? Math.max(0.6, Math.min(2.0, parsed.walkSpeedMult))
          : DEFAULT_EARTH_HUD_SETTINGS.walkSpeedMult,
    };
  } catch {
    return DEFAULT_EARTH_HUD_SETTINGS;
  }
}

export function saveEarthHudSettings(settings: EarthHudSettings): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(EARTH_HUD_SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore storage quota errors
  }
}
