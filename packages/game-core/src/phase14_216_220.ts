export type VisorCoatingId = "gold-iri-shield" | "clear-quartz" | "polar-polarized";
export type InstrumentModeId = "flight" | "power" | "environment";

export interface InspectableArtifactDef {
  id: string;
  name: string;
  origin: string;
  analysisNote: string;
}

export interface VisorCoatingDef {
  id: VisorCoatingId;
  name: string;
  tintHex: string;
  metalness: number;
  roughness: number;
}

export const INSPECTABLE_ARTIFACTS: readonly InspectableArtifactDef[] = [
  { id: "lunar-basalt-core", name: "Mare Basalt Drill Core", origin: "Crater Zone", analysisNote: "High titanium-ilmenite grain density." },
  { id: "alien-harmonic-prism", name: "Buried Vault Prism", origin: "Alien Vault", analysisNote: "Resonates at 432 Hz under UV light." },
  { id: "ion-fuel-cell", name: "Wildarion Ion Cell", origin: "Spacecraft Workshop", analysisNote: "99.4% charge retention at -120°C." },
];

export const VISOR_COATINGS: readonly VisorCoatingDef[] = [
  { id: "gold-iri-shield", name: "Gold Solar Shield", tintHex: "#F59E0B", metalness: 0.85, roughness: 0.08 },
  { id: "clear-quartz", name: "Clear Quartz Optic", tintHex: "#E0F2FE", metalness: 0.25, roughness: 0.05 },
  { id: "polar-polarized", name: "Polar Anti-Glare", tintHex: "#38BDF8", metalness: 0.65, roughness: 0.1 },
];

export interface MoonBatch44State {
  inspectedArtifactId: string | null;
  visorCoatingId: VisorCoatingId;
  visorFxEnabled: boolean;
  visorFogPct: number;
  visorDustPct: number;
  suitIntegrityPct: number;
  instrumentMode: InstrumentModeId;
}

export function createInitialMoonBatch44State(): MoonBatch44State {
  return {
    inspectedArtifactId: "lunar-basalt-core",
    visorCoatingId: "gold-iri-shield",
    visorFxEnabled: true,
    visorFogPct: 15,
    visorDustPct: 22,
    suitIntegrityPct: 86,
    instrumentMode: "flight",
  };
}

export function inspectArtifact(state: MoonBatch44State, artifactId: string): MoonBatch44State {
  if (!INSPECTABLE_ARTIFACTS.some((a) => a.id === artifactId)) return state;
  return { ...state, inspectedArtifactId: artifactId };
}

export function setVisorCoating(state: MoonBatch44State, coatingId: VisorCoatingId): MoonBatch44State {
  return { ...state, visorCoatingId: coatingId };
}

export function toggleVisorFx(state: MoonBatch44State): MoonBatch44State {
  return { ...state, visorFxEnabled: !state.visorFxEnabled };
}

export function wipeVisorClean(state: MoonBatch44State): MoonBatch44State {
  return { ...state, visorFogPct: 0, visorDustPct: 0 };
}

export function repairSpacesuit(state: MoonBatch44State): MoonBatch44State {
  return { ...state, suitIntegrityPct: 100 };
}

export function setInstrumentMode(state: MoonBatch44State, mode: InstrumentModeId): MoonBatch44State {
  return { ...state, instrumentMode: mode };
}
