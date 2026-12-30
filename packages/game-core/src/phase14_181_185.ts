export interface RoverTrackDef {
  id: string;
  name: string;
  parTimeSec: number;
  surface: string;
}

export interface FlightChallengeDef {
  id: string;
  name: string;
  discipline: "Navigation" | "Docking" | "Landing";
  targetScore: number;
}

export interface ExpeditionPhoto {
  id: string;
  title: string;
  location: string;
  discoveryTag: string;
  zoomMm: number;
  exposureEv: number;
  favorite: boolean;
}

export interface DiscoveryEvidenceDef {
  id: string;
  location: string;
  evidence: string;
}

export const ROVER_TRACKS: readonly RoverTrackDef[] = [
  { id: "mare-serenitatis-circuit", name: "Mare Serenitatis Circuit", parTimeSec: 68.5, surface: "Basalt Flats" },
  { id: "tycho-rim-sprint", name: "Tycho Rim Sprint", parTimeSec: 54.0, surface: "Crater Ridge" },
];

export const FLIGHT_CHALLENGES: readonly FlightChallengeDef[] = [
  { id: "orbital-docking-precision", name: "Orbital Collar Precision Dock", discipline: "Docking", targetScore: 95 },
  { id: "polar-vertical-landing", name: "Shackleton Vertical Touchdown", discipline: "Landing", targetScore: 90 },
  { id: "canyon-slalom-run", name: "Rille Navigation Slalom", discipline: "Navigation", targetScore: 92 },
];

export const DISCOVERY_BOARD_ITEMS: readonly DiscoveryEvidenceDef[] = [
  { id: "ev-polar-ice", location: "Shackleton Crater Rim", evidence: "Subsurface Water-Ice Core" },
  { id: "ev-vault-glyph", location: "Buried Alien Vault", evidence: "Translated Harmonic Slab" },
  { id: "ev-titanium-seam", location: "Mare Tranquillitatis", evidence: "High-Purity Ilmenite Vein" },
];

export interface MoonBatch37State {
  roverBestTimes: Record<string, number>;
  completedFlightIds: string[];
  cameraZoomMm: number;
  cameraExposureEv: number;
  framingGrid: boolean;
  photos: ExpeditionPhoto[];
  pinnedEvidenceIds: string[];
}

export function createInitialMoonBatch37State(): MoonBatch37State {
  return {
    roverBestTimes: {},
    completedFlightIds: [],
    cameraZoomMm: 50,
    cameraExposureEv: 0,
    framingGrid: true,
    photos: [
      {
        id: "photo-init-1",
        title: "Earthrise Over Polar Base",
        location: "Wildarion Space HQ",
        discoveryTag: "Lunar Horizon",
        zoomMm: 50,
        exposureEv: 0,
        favorite: true,
      },
    ],
    pinnedEvidenceIds: ["ev-polar-ice"],
  };
}

export function recordRoverLap(state: MoonBatch37State, trackId: string, timeSec: number): MoonBatch37State {
  if (!ROVER_TRACKS.some((t) => t.id === trackId)) return state;
  const prev = state.roverBestTimes[trackId];
  const best = prev === undefined ? timeSec : Math.min(prev, timeSec);
  return {
    ...state,
    roverBestTimes: { ...state.roverBestTimes, [trackId]: best },
  };
}

export function completeFlightChallenge(state: MoonBatch37State, challengeId: string): MoonBatch37State {
  if (!FLIGHT_CHALLENGES.some((c) => c.id === challengeId)) return state;
  if (state.completedFlightIds.includes(challengeId)) return state;
  return { ...state, completedFlightIds: [...state.completedFlightIds, challengeId] };
}

export function updateCameraSettings(
  state: MoonBatch37State,
  zoomMm: number,
  exposureEv: number,
  framingGrid: boolean
): MoonBatch37State {
  return {
    ...state,
    cameraZoomMm: Math.max(24, Math.min(200, zoomMm)),
    cameraExposureEv: Math.max(-2, Math.min(2, exposureEv)),
    framingGrid,
  };
}

export function captureExpeditionPhoto(
  state: MoonBatch37State,
  title: string,
  location: string,
  discoveryTag: string
): MoonBatch37State {
  const newPhoto: ExpeditionPhoto = {
    id: `photo-${state.photos.length + 1}`,
    title,
    location,
    discoveryTag,
    zoomMm: state.cameraZoomMm,
    exposureEv: state.cameraExposureEv,
    favorite: false,
  };
  return { ...state, photos: [newPhoto, ...state.photos] };
}

export function toggleFavoritePhoto(state: MoonBatch37State, photoId: string): MoonBatch37State {
  return {
    ...state,
    photos: state.photos.map((p) => (p.id === photoId ? { ...p, favorite: !p.favorite } : p)),
  };
}

export function deleteGalleryPhoto(state: MoonBatch37State, photoId: string): MoonBatch37State {
  return {
    ...state,
    photos: state.photos.filter((p) => p.id !== photoId),
  };
}

export function pinDiscoveryEvidence(state: MoonBatch37State, evidenceId: string): MoonBatch37State {
  if (!DISCOVERY_BOARD_ITEMS.some((d) => d.id === evidenceId)) return state;
  if (state.pinnedEvidenceIds.includes(evidenceId)) return state;
  return { ...state, pinnedEvidenceIds: [...state.pinnedEvidenceIds, evidenceId] };
}
