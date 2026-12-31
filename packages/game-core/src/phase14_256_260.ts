export interface DbMigrationDef {
  version: number;
  name: string;
  indexedColumns: readonly string[];
}

export interface CiPipelineGateDef {
  id: string;
  label: string;
  requiredForDeploy: true;
}

export interface PerfMetricSnapshot {
  loadTimeMs: number;
  avgFps: number;
  assetFailures: number;
  apiErrors: number;
}

export const DB_MIGRATIONS: readonly DbMigrationDef[] = [
  { version: 1, name: "init_player_progression", indexedColumns: ["player_id", "updated_at"] },
  { version: 2, name: "missions_events_discoveries", indexedColumns: ["mission_id", "region_code"] },
  { version: 3, name: "content_versions_backups", indexedColumns: ["content_version", "checksum"] },
];

export const CI_PIPELINE_GATES: readonly CiPipelineGateDef[] = [
  { id: "typecheck", label: "Workspace TypeScript Check", requiredForDeploy: true },
  { id: "unit-tests", label: "Vitest Unit Suites", requiredForDeploy: true },
  { id: "next-build", label: "Next.js Production Build", requiredForDeploy: true },
  { id: "playwright-e2e", label: "Playwright E2E Suite", requiredForDeploy: true },
  { id: "live-pages-verify", label: "GitHub Pages Live Verification", requiredForDeploy: true },
];

const SENSITIVE_KEY_PATTERN = /(password|token|secret|credential|cookie|auth|email)/i;

export function sanitizeTelemetryPayload(input: Record<string, unknown>): Record<string, unknown> {
  const clean: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(input)) {
    clean[k] = SENSITIVE_KEY_PATTERN.test(k) ? "[REDACTED]" : v;
  }
  return clean;
}

export interface MoonBatch52State {
  dbSchemaVersion: number;
  dbBackupCount: number;
  multiplayerEnabled: false;
  mpSecurityAuditPassed: boolean;
  perfSnapshot: PerfMetricSnapshot;
  passedCiGateIds: string[];
  restoreDrillVerified: boolean;
  rollbackCommitReady: string;
  announcements: string[];
}

export function createInitialMoonBatch52State(): MoonBatch52State {
  return {
    dbSchemaVersion: 2,
    dbBackupCount: 1,
    multiplayerEnabled: false,
    mpSecurityAuditPassed: false,
    perfSnapshot: { loadTimeMs: 1450, avgFps: 60, assetFailures: 0, apiErrors: 0 },
    passedCiGateIds: ["typecheck", "unit-tests"],
    restoreDrillVerified: false,
    rollbackCommitReady: "cdba37b",
    announcements: ["Phase 14–260 Master Roadmap Active on GitHub Pages"],
  };
}

export function applyDbMigration(state: MoonBatch52State): MoonBatch52State {
  const maxVer = DB_MIGRATIONS[DB_MIGRATIONS.length - 1].version;
  if (state.dbSchemaVersion >= maxVer) return state;
  return {
    ...state,
    dbSchemaVersion: state.dbSchemaVersion + 1,
    dbBackupCount: state.dbBackupCount + 1,
  };
}

export function runMpSecurityAudit(state: MoonBatch52State): MoonBatch52State {
  return {
    ...state,
    multiplayerEnabled: false,
    mpSecurityAuditPassed: true,
  };
}

export function verifyCiGate(state: MoonBatch52State, gateId: string): MoonBatch52State {
  if (!CI_PIPELINE_GATES.some((g) => g.id === gateId)) return state;
  if (state.passedCiGateIds.includes(gateId)) return state;
  return { ...state, passedCiGateIds: [...state.passedCiGateIds, gateId] };
}

export function executeRestoreDrill(state: MoonBatch52State): MoonBatch52State {
  return { ...state, restoreDrillVerified: true };
}

export function publishLiveAnnouncement(state: MoonBatch52State, message: string): MoonBatch52State {
  const clean = message.trim();
  if (!clean) return state;
  return { ...state, announcements: [clean, ...state.announcements] };
}
