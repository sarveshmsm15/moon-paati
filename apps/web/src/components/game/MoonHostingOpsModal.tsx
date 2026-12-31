"use client";

import React, { useState } from "react";
import { Cloud, Database, Globe, Lock, Server, X } from "lucide-react";
import {
  API_ROUTE_POLICIES,
  ASSET_CDN_BUNDLES,
  HOSTING_ENVIRONMENTS,
  type AccountPrivacyMode,
  type HostingEnvId,
  type MoonBatch51State,
} from "@moon-paati/game-core";

interface MoonHostingOpsModalProps {
  open: boolean;
  state: MoonBatch51State;
  onSelectEnv: (env: HostingEnvId) => void;
  onInvalidateCache: () => void;
  onValidateApi: () => void;
  onSetPrivacy: (mode: AccountPrivacyMode) => void;
  onResolveSaveConflict: () => void;
  onClose: () => void;
}

type Batch51Tab = "hosting" | "cdn" | "api" | "auth" | "cloudsave";

export function MoonHostingOpsModal({
  open,
  state,
  onSelectEnv,
  onInvalidateCache,
  onValidateApi,
  onSetPrivacy,
  onResolveSaveConflict,
  onClose,
}: MoonHostingOpsModalProps) {
  const [tab, setTab] = useState<Batch51Tab>("hosting");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-hosting-ops-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#10B981]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#34D399]">
              Hosting, CDN, API &amp; Cloud Save (Phases 251–255)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Env: {state.activeEnv.toUpperCase()} • Cache Gen: v{state.bundleCacheGeneration} • Offline Ready
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Hosting & Cloud"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "hosting", label: "Hosting" },
              { id: "cdn", label: "CDN" },
              { id: "api", label: "API v1" },
              { id: "auth", label: "Auth" },
              { id: "cloudsave", label: "Backup" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#10B981] text-black"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 text-xs">
          {tab === "hosting" &&
            (Object.values(HOSTING_ENVIRONMENTS) as (typeof HOSTING_ENVIRONMENTS)[HostingEnvId][]).map((cfg) => (
              <div
                key={cfg.env}
                className="p-3 rounded-xl bg-[#111726] border border-emerald-400/25 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-emerald-400" /> {cfg.env.toUpperCase()}
                  </div>
                  <div className="text-[10px] text-[#BDD6E6]/75">
                    {cfg.staticHost} • Zero Paid Services
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectEnv(cfg.env)}
                  className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                    state.activeEnv === cfg.env ? "bg-emerald-500/20 text-emerald-300" : "bg-emerald-400 text-black"
                  }`}
                >
                  {state.activeEnv === cfg.env ? "Active ✓" : "Select"}
                </button>
              </div>
            ))}

          {tab === "cdn" && (
            <div className="space-y-2.5">
              <div className="p-2.5 rounded-xl bg-[#111726] border border-sky-400/25 flex items-center justify-between">
                <span className="text-[11px] font-mono text-sky-200">
                  15.69 GB Raw Library Excluded • Gen v{state.bundleCacheGeneration}
                </span>
                <button
                  type="button"
                  onClick={onInvalidateCache}
                  className="px-2.5 py-1 rounded-lg bg-sky-400 text-black text-[10px] font-bold uppercase cursor-pointer"
                >
                  Invalidate Cache
                </button>
              </div>
              {ASSET_CDN_BUNDLES.map((b) => (
                <div key={b.id} className="p-3 rounded-xl bg-[#111726] border border-white/10">
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-sky-400" /> {b.id} ({b.version})
                  </div>
                  <div className="text-[10px] text-[#BDD6E6]/75">{b.compression}</div>
                </div>
              ))}
            </div>
          )}

          {tab === "api" && (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={onValidateApi}
                className="w-full py-2 rounded-lg bg-cyan-400 text-black text-[10px] font-bold uppercase cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Server className="w-3.5 h-3.5" /> Test Rate-Limited API v1 ({state.apiValidatedRequests} OK)
              </button>
              {API_ROUTE_POLICIES.map((rt) => (
                <div
                  key={rt.path}
                  className="p-2.5 rounded-xl bg-[#111726] border border-white/10 flex items-center justify-between"
                >
                  <span className="font-mono text-white">{rt.path}</span>
                  <span className="text-[10px] text-cyan-300">{rt.rateLimitPerMin}/min</span>
                </div>
              ))}
            </div>
          )}

          {tab === "auth" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-purple-400/25 space-y-2.5">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-purple-400" /> Optional Account &amp; Offline Play
              </div>
              <div className="text-[10px] text-[#BDD6E6]/75">
                Credentials in Client: FALSE • Offline Play: ENABLED
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {(["local-only", "optional-cloud"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onSetPrivacy(m)}
                    className={`py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      state.accountPrivacy === m ? "bg-purple-400 text-black" : "bg-black/30 text-[#BDD6E6]"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === "cloudsave" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-amber-400/25 space-y-2.5">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Cloud className="w-3.5 h-3.5 text-amber-400" /> Conflict-Safe Cloud Backup
              </div>
              <div className="text-[11px] font-mono text-[#BDD6E6]">
                Local: {state.localSave.campaignComponents} comp • Cloud: {state.cloudSave.campaignComponents} comp
                ({state.lastConflictResolution})
              </div>
              <button
                type="button"
                onClick={onResolveSaveConflict}
                className="px-3 py-1.5 rounded-lg bg-amber-400 text-black text-[10px] font-bold uppercase cursor-pointer"
              >
                Sync (Keep Newer Local)
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
