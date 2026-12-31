import { describe, expect, it } from "vitest";
import {
  applyDbMigration,
  createInitialMoonBatch52State,
  executeRestoreDrill,
  publishLiveAnnouncement,
  runMpSecurityAudit,
  sanitizeTelemetryPayload,
  verifyCiGate,
} from "./phase14_256_260";

describe("Batch 52 (Phases 256–260): DB, MP Security, Privacy Telemetry, CI/CD & Live Ops DR", () => {
  it("applies versioned DB migrations and redacts sensitive telemetry keys", () => {
    let state = createInitialMoonBatch52State();
    state = applyDbMigration(state);
    expect(state.dbSchemaVersion).toBe(3);
    expect(state.dbBackupCount).toBe(2);

    const sanitized = sanitizeTelemetryPayload({
      loadTimeMs: 1200,
      password: "secret",
      authToken: "jwt-123",
      region: "Tamil Nadu",
    });
    expect(sanitized.password).toBe("[REDACTED]");
    expect(sanitized.authToken).toBe("[REDACTED]");
    expect(sanitized.loadTimeMs).toBe(1200);
  });

  it("keeps multiplayer disabled after security audit, verifies CI gates, and runs DR restore drills", () => {
    let state = createInitialMoonBatch52State();
    state = runMpSecurityAudit(state);
    state = verifyCiGate(state, "playwright-e2e");
    state = executeRestoreDrill(state);
    state = publishLiveAnnouncement(state, "All 260 Phases Verified");

    expect(state.multiplayerEnabled).toBe(false);
    expect(state.mpSecurityAuditPassed).toBe(true);
    expect(state.passedCiGateIds).toContain("playwright-e2e");
    expect(state.restoreDrillVerified).toBe(true);
    expect(state.announcements[0]).toBe("All 260 Phases Verified");
  });
});
