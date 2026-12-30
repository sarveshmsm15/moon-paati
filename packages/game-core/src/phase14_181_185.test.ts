import { describe, expect, it } from "vitest";
import {
  captureExpeditionPhoto,
  completeFlightChallenge,
  createInitialMoonBatch37State,
  deleteGalleryPhoto,
  pinDiscoveryEvidence,
  recordRoverLap,
  toggleFavoritePhoto,
  updateCameraSettings,
} from "./phase14_181_185";

describe("Batch 37 (Phases 181–185): Rover Racing, Flight Challenges, Photography & Discovery Board", () => {
  it("records best rover lap times and completes flight challenges", () => {
    let state = createInitialMoonBatch37State();
    state = recordRoverLap(state, "mare-serenitatis-circuit", 65.2);
    state = recordRoverLap(state, "mare-serenitatis-circuit", 67.0);
    expect(state.roverBestTimes["mare-serenitatis-circuit"]).toBe(65.2);

    state = completeFlightChallenge(state, "orbital-docking-precision");
    expect(state.completedFlightIds).toContain("orbital-docking-precision");
  });

  it("captures expedition photos, manages gallery, and pins discovery board evidence", () => {
    let state = createInitialMoonBatch37State();
    state = updateCameraSettings(state, 85, 0.5, true);
    state = captureExpeditionPhoto(state, "Crater Rim Sunrise", "Tycho Ridge", "Basalt Vein");
    expect(state.photos.length).toBe(2);
    expect(state.photos[0].zoomMm).toBe(85);

    state = toggleFavoritePhoto(state, state.photos[0].id);
    expect(state.photos[0].favorite).toBe(true);
    state = deleteGalleryPhoto(state, "photo-init-1");
    expect(state.photos.length).toBe(1);

    state = pinDiscoveryEvidence(state, "ev-vault-glyph");
    expect(state.pinnedEvidenceIds).toContain("ev-vault-glyph");
  });
});
