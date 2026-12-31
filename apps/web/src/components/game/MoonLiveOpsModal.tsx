"use client";

import React, { useState } from "react";
import { Activity, CheckCircle2, Database, GitBranch, ShieldCheck, X } from "lucide-react";
import {
  CI_PIPELINE_GATES,
  DB_MIGRATIONS,
  sanitizeTelemetryPayload,
  type MoonBatch52State,
} from "@moon-paati/game-core";

interface MoonLiveOpsModalProps {
  open: boolean;
  state: MoonBatch52State;
  onMigrateDb: () => void;
  onRunMpAudit: () => void;
  onVerifyCiGate: (id: string) => void;
  onExecuteRestoreDrill: () => void;
  onPublishAnnouncement: (msg: string) => void;
  onClose: () => void;
}

type Batch52Tab = "db" | "mp" | "telemetry" | "cicd" | "dr";

export function MoonLiveOpsModal({
  open,
  state,
  onMigrateDb,
  onRunMpAudit,
  onVerifyCiGate,
  onExecuteRestoreDrill,
  onPublishAnnouncement,
  onClose,
}: MoonLiveOpsModalProps) {
  const [tab, setTab] = useState<Batch52Tab>("db");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-liveops-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#34D399]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#34D399]">
              DB, Security, CI/CD &amp; Live Ops (Phases 256–260)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              DB v{state.dbSchemaVersion} • MP Enabled: FALSE • CI Gates: {state.passedCiGateIds.length}/
              {CI_PIPELINE_GATES.length}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Live Ops & DR"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "db", label: "DB Schema" },
              { id: "mp", label: "MP Sec" },
              { id: "telemetry", label: "Metrics" },
              { id: "cicd", label: "CI/CD" },
              { id: "dr", label: "Live Ops" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#34D399] text-black"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 text-xs">
          {tab === "db" && (
            <div className="space-y-2.5">
              <div className="p-2.5 rounded-xl bg-[#111726] border border-emerald-400/25 flex items-center justify-between">
                <span className="font-mono text-[11px] text-emerald-200">
                  Schema v{state.dbSchemaVersion} • Backups: {state.dbBackupCount}
                </span>
                <button
                  type="button"
                  disabled={state.dbSchemaVersion >= DB_MIGRATIONS.length}
                  onClick={onMigrateDb}
                  className="px-2.5 py-1 rounded-lg bg-emerald-400 text-black text-[10px] font-bold uppercase cursor-pointer disabled:opacity-40"
                >
                  Apply Migration
                </button>
              </div>
              {DB_MIGRATIONS.map((m) => (
                <div key={m.version} className="p-2.5 rounded-xl bg-[#111726] border border-white/10">
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-emerald-400" /> v{m.version}: {m.name}
                  </div>
                  <div className="text-[10px] text-[#BDD6E6]/75">
                    Indexes: {m.indexedColumns.join(", ")}
                  </div>
                </div>
              ))}
            </div>
          )}

          {tab === "mp" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-amber-400/25 flex items-center justify-between gap-2">
              <div>
                <div className="font-bold text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400" /> Multiplayer Security Readiness
                </div>
                <div className="text-[10px] text-[#BDD6E6]/75">
                  NEXT_PUBLIC_MULTIPLAYER_ENABLED=false • Server-Authoritative Prep
                </div>
              </div>
              <button
                type="button"
                disabled={state.mpSecurityAuditPassed}
                onClick={onRunMpAudit}
                className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                  state.mpSecurityAuditPassed ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-400 text-black"
                }`}
              >
                {state.mpSecurityAuditPassed ? "Audited ✓" : "Run Audit"}
              </button>
            </div>
          )}

          {tab === "telemetry" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-sky-400/25 space-y-2">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-sky-400" /> Privacy-Conscious Performance Metrics
              </div>
              <div className="grid grid-cols-2 gap-2 font-mono text-[11px] text-[#BDD6E6]">
                <div>Load: {state.perfSnapshot.loadTimeMs}ms</div>
                <div>FPS: {state.perfSnapshot.avgFps}</div>
                <div>Asset Errors: {state.perfSnapshot.assetFailures}</div>
                <div>API Errors: {state.perfSnapshot.apiErrors}</div>
              </div>
              <div className="text-[10px] text-emerald-300 font-mono">
                Sanitized Log:{" "}
                {JSON.stringify(
                  sanitizeTelemetryPayload({
                    fps: state.perfSnapshot.avgFps,
                    token: "secret_token",
                    email: "rex@wildarion.space",
                  })
                )}
              </div>
            </div>
          )}

          {tab === "cicd" &&
            CI_PIPELINE_GATES.map((g) => {
              const passed = state.passedCiGateIds.includes(g.id);
              return (
                <div
                  key={g.id}
                  className="p-2.5 rounded-xl bg-[#111726] border border-cyan-400/25 flex items-center justify-between gap-2"
                >
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <GitBranch className="w-3.5 h-3.5 text-cyan-400" /> {g.label}
                  </div>
                  <button
                    type="button"
                    disabled={passed}
                    onClick={() => onVerifyCiGate(g.id)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      passed ? "bg-emerald-500/20 text-emerald-300" : "bg-cyan-400 text-black"
                    }`}
                  >
                    {passed ? "Passed ✓" : "Verify"}
                  </button>
                </div>
              );
            })}

          {tab === "dr" && (
            <div className="space-y-2.5">
              <div className="p-3 rounded-xl bg-[#111726] border border-emerald-400/25 flex items-center justify-between gap-2">
                <div>
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Disaster Recovery Restore Drill
                  </div>
                  <div className="text-[10px] text-[#BDD6E6]/75">
                    Rollback Target: {state.rollbackCommitReady}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={state.restoreDrillVerified}
                  onClick={onExecuteRestoreDrill}
                  className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                    state.restoreDrillVerified ? "bg-emerald-500/20 text-emerald-300" : "bg-emerald-400 text-black"
                  }`}
                >
                  {state.restoreDrillVerified ? "Verified ✓" : "Run Drill"}
                </button>
              </div>
              <button
                type="button"
                onClick={() => onPublishAnnouncement("260-Phase Live Operations Ready")}
                className="w-full py-2 rounded-lg bg-sky-400 text-black text-[10px] font-bold uppercase cursor-pointer"
              >
                Publish Live Announcement
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
