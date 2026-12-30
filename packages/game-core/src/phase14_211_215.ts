export type WindPresetId = "calm" | "coastal-breeze" | "monsoon-gust";
export type CrowdModeId = "commute" | "festival-gather" | "rain-shelter";
export type ShadowTierId = "low" | "medium" | "high";

export interface DestructiblePropDef {
  id: string;
  name: string;
  material: string;
}

export interface PhysicsObjectDef {
  id: string;
  name: string;
  massKg: number;
}

export const DESTRUCTIBLE_PROPS: readonly DestructiblePropDef[] = [
  { id: "crater-ice-crust", name: "Brittle Polar Ice Crust", material: "Cryo-Ice" },
  { id: "barricade-crate", name: "Wooden Supply Crate", material: "Composite" },
  { id: "corroded-strut", name: "Abandoned Station Strut", material: "Alloy" },
];

export const PHYSICS_OBJECTS: readonly PhysicsObjectDef[] = [
  { id: "eva-canister", name: "EVA Reserve Canister", massKg: 12 },
  { id: "titanium-crate", name: "Titanium Alloy Crate", massKg: 45 },
  { id: "basalt-boulder", name: "Lunar Basalt Boulder", massKg: 80 },
];

export const SHADOW_TIERS: readonly { id: ShadowTierId; mapSize: number; distanceM: number }[] = [
  { id: "low", mapSize: 512, distanceM: 35 },
  { id: "medium", mapSize: 1024, distanceM: 65 },
  { id: "high", mapSize: 2048, distanceM: 110 },
];

export interface MoonBatch43State {
  windPresetId: WindPresetId;
  vegetationLodDistM: number;
  crowdModeId: CrowdModeId;
  fracturedPropIds: string[];
  lastPushedObjectId: string | null;
  lastImpulseMeters: number;
  shadowTierId: ShadowTierId;
}

export function createInitialMoonBatch43State(): MoonBatch43State {
  return {
    windPresetId: "coastal-breeze",
    vegetationLodDistM: 80,
    crowdModeId: "commute",
    fracturedPropIds: [],
    lastPushedObjectId: null,
    lastImpulseMeters: 0,
    shadowTierId: "high",
  };
}

export function setVegetationWind(state: MoonBatch43State, wind: WindPresetId): MoonBatch43State {
  return { ...state, windPresetId: wind };
}

export function setVegetationLod(state: MoonBatch43State, distM: number): MoonBatch43State {
  return { ...state, vegetationLodDistM: Math.max(30, Math.min(160, distM)) };
}

export function setCrowdMode(state: MoonBatch43State, mode: CrowdModeId): MoonBatch43State {
  return { ...state, crowdModeId: mode };
}

export function fractureWorldProp(state: MoonBatch43State, propId: string): MoonBatch43State {
  if (!DESTRUCTIBLE_PROPS.some((p) => p.id === propId)) return state;
  if (state.fracturedPropIds.includes(propId)) return state;
  return { ...state, fracturedPropIds: [...state.fracturedPropIds, propId] };
}

export function applyObjectImpulse(state: MoonBatch43State, objectId: string, forceN: number): MoonBatch43State {
  const obj = PHYSICS_OBJECTS.find((o) => o.id === objectId);
  if (!obj) return state;
  const displacement = Number((forceN / obj.massKg).toFixed(2));
  return {
    ...state,
    lastPushedObjectId: objectId,
    lastImpulseMeters: displacement,
  };
}

export function setShadowTier(state: MoonBatch43State, tier: ShadowTierId): MoonBatch43State {
  return { ...state, shadowTierId: tier };
}
