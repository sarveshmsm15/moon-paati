"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  PROCEDURAL_ASSET_LIBRARY,
  SKETCHFAB_ASSET_REGISTRY,
  SKETCHFAB_CATEGORY_TARGETS,
  getProceduralAssetCountsByDomain,
  type SketchfabAssetCategory,
} from "@moon-paati/game-core";
import batchStatusData from "../../../public/assets/sketchfab/phase13t_batch_status.json";
import catSummaryData from "../../../public/assets/sketchfab/phase13t_asset_category_summary.json";
import { AlertTriangle, ArrowLeft, Box, CheckCircle2, Search } from "lucide-react";

export default function AssetGalleryPage() {
  const [category, setCategory] = useState<"all" | SketchfabAssetCategory>("all");
  const [query, setQuery] = useState("");
  const procCounts = useMemo(() => getProceduralAssetCountsByDomain(), []);
  const totals = batchStatusData.totals;
  const batches = batchStatusData.batches;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SKETCHFAB_ASSET_REGISTRY.filter((a) => {
      if (category !== "all" && a.category !== category) return false;
      if (!q) return true;
      return (
        a.name.toLowerCase().includes(q) ||
        a.assetId.toLowerCase().includes(q) ||
        a.environment.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  return (
    <main className="min-h-screen bg-[#050b16] text-white p-4 sm:p-6">
      <div className="max-w-6xl mx-auto space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <Link href="/earth" className="inline-flex items-center gap-1.5 text-xs text-sky-300 hover:text-sky-200 mb-1">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Earth World
            </Link>
            <h1 className="text-xl font-extrabold flex items-center gap-2">
              <Box className="w-5 h-5 text-amber-400" /> MOON PAATI — Developer 3D Asset Gallery
            </h1>
            <p className="text-xs text-white/65">
              Bundled GLBs: <strong>823 / 823 valid</strong> (345.5 MB) • Procedural Three.js Defs: <strong>{PROCEDURAL_ASSET_LIBRARY.length.toLocaleString()}</strong> • Sketchfab Curated: <strong>{totals.curatedTotal.toLocaleString()} / {totals.targetTotal.toLocaleString()}</strong>
            </p>
          </div>
          <div className="text-right font-mono text-[11px] text-white/70">
            <div>Sketchfab Local Storage: <strong className="text-sky-300">{totals.totalMB.toFixed(2)} MB</strong></div>
            <div>Largest: <span className="text-amber-300">{totals.largestModel ? `${totals.largestModel.file} (${totals.largestModel.mb} MB)` : "N/A"}</span></div>
          </div>
        </header>

        {/* Live Phase 13T Separate Counters (never combined misleadingly) */}
        <section className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center font-mono">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="text-lg font-extrabold text-emerald-300">823</div>
            <div className="text-[10px] text-white/65">Existing Bundled GLBs</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="text-lg font-extrabold text-sky-300">{PROCEDURAL_ASSET_LIBRARY.length}</div>
            <div className="text-[10px] text-white/65">Procedural Three.js Defs</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="text-lg font-extrabold text-amber-300">{totals.downloadedFiles} / {totals.curatedTotal}</div>
            <div className="text-[10px] text-white/65">Sketchfab Downloaded</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="text-lg font-extrabold text-emerald-200">{totals.validGlbs}</div>
            <div className="text-[10px] text-white/65">Validated GLB 2.0</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="text-lg font-extrabold text-rose-300">{totals.rateLimited} / {totals.pending}</div>
            <div className="text-[10px] text-white/65">HTTP 429 / Pending</div>
          </div>
        </section>

        {/* 15-Batch Live Progress Grid */}
        <section className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-2.5">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-sky-300">
            Phase 13T — 15 Batches × 100 Unique Sketchfab Models ({totals.curatedTotal} / {totals.targetTotal})
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
            {batches.map((b) => {
              const pct = b.target > 0 ? Math.round((b.validated / b.target) * 100) : 0;
              return (
                <div key={b.batchNumber} className="rounded-xl bg-black/35 border border-white/10 p-2.5 text-[10px] font-mono space-y-1">
                  <div className="flex justify-between font-bold text-white">
                    <span>Batch {String(b.batchNumber).padStart(2, "0")}</span>
                    <span className="text-emerald-300">{b.validated}/{b.target}</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full bg-emerald-400" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="text-[9px] text-white/60">
                    429: {b.rateLimited} • Pend: {b.pending} • {b.downloadedMB} MB
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Licence & Procedural Breakdown */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3 flex flex-wrap gap-1.5 text-[10px] items-center">
            <span className="font-bold text-amber-300 mr-1">Licences (1,500):</span>
            {Object.entries(catSummaryData.licenseCounts).map(([lic, cnt]) => (
              <span key={lic} className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/25 text-amber-200 font-mono">
                {lic}: {String(cnt)}
              </span>
            ))}
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3 flex flex-wrap gap-1.5 text-[10px] items-center">
            <span className="font-bold text-sky-300 mr-1">Procedural:</span>
            {Object.entries(procCounts).map(([dom, cnt]) => (
              <span key={dom} className="px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/25 text-sky-200 font-mono">
                {dom.replace(/_/g, " ")}: {cnt}
              </span>
            ))}
          </div>
        </section>

        <div className="rounded-2xl border border-amber-400/40 bg-amber-500/10 p-3.5 text-xs text-amber-100 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
          <div>
            <strong>Resume Pending Batches Safely:</strong> Export a rotated <code>SKETCHFAB_API_TOKEN</code> locally (never paste in chat) and run <code>node scripts/sketchfab-batch-downloader.mjs --batch=1 --retry-failed --concurrency=1</code> (repeat through <code>--batch=15</code>). All <strong>{totals.validGlbs}</strong> validated downloads are preserved and skipped automatically.
          </div>
        </div>

        {/* Core Integrated Registry Filter */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter core integrated assets by name, ID, or environment..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-sky-400"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as "all" | SketchfabAssetCategory)}
            className="px-3 py-2 rounded-xl bg-[#0c162b] border border-white/15 text-xs text-white"
          >
            <option value="all">All Core Categories (15)</option>
            {Object.entries(SKETCHFAB_CATEGORY_TARGETS).map(([k, target]) => (
              <option key={k} value={k}>
                {k.replace(/_/g, " ")} (target {target})
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((asset) => (
            <article key={asset.assetId} className="rounded-2xl border border-white/10 bg-white/5 p-3.5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold">{asset.name}</h2>
                  <p className="text-[10px] font-mono text-white/50">{asset.glbPath}</p>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold shrink-0">
                  <CheckCircle2 className="w-3 h-3" /> {asset.status}
                </span>
              </div>
              <div className="text-[11px] text-white/75 space-y-0.5">
                <div><strong>Category:</strong> {asset.category.replace(/_/g, " ")}</div>
                <div><strong>Environment:</strong> {asset.environment}</div>
                <div className="font-mono text-[10px] text-sky-300">
                  Scale {asset.recommendedScale}× • LOD: {asset.lodProfile} • Priority: {asset.loadingPriority}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
