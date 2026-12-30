"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  PHASE13V_LEDGER_SUMMARY,
  PROCEDURAL_ASSET_LIBRARY,
  SKETCHFAB_ASSET_REGISTRY,
  SKETCHFAB_CATEGORY_TARGETS,
  getProceduralAssetCountsByDomain,
  type SketchfabAssetCategory,
} from "@moon-paati/game-core";
import { AlertTriangle, ArrowLeft, Box, CheckCircle2, Search } from "lucide-react";

export default function AssetGalleryPage() {
  const [category, setCategory] = useState<"all" | SketchfabAssetCategory>("all");
  const [query, setQuery] = useState("");
  const procCounts = useMemo(() => getProceduralAssetCountsByDomain(), []);
  const totalUniqueUsable = 823 + PROCEDURAL_ASSET_LIBRARY.length;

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
              Verified local GLB library: <strong>823 / 823 valid</strong> • <strong>345.5 MB</strong> • <strong>124 animations</strong>
            </p>
          </div>
          <div className="text-right font-mono text-[11px] text-white/70">
            <div>Total Unique Usable: <strong className="text-emerald-300">{totalUniqueUsable.toLocaleString()}</strong></div>
            <div className="text-amber-300">823 Local GLBs + {PROCEDURAL_ASSET_LIBRARY.length.toLocaleString()} Procedural Defs</div>
          </div>
        </header>

        <section className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center font-mono">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="text-lg font-extrabold text-emerald-300">823</div>
            <div className="text-[10px] text-white/65">Validated Local GLBs</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="text-lg font-extrabold text-sky-300">{PROCEDURAL_ASSET_LIBRARY.length}</div>
            <div className="text-[10px] text-white/65">Procedural Three.js Defs</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="text-lg font-extrabold text-amber-300">1,036 / 1,500</div>
            <div className="text-[10px] text-white/65">Sketchfab GLBs Validated</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="text-lg font-extrabold text-indigo-300">{totalUniqueUsable}</div>
            <div className="text-[10px] text-white/65">Total Unique Usable</div>
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-white/5 p-3 space-y-2 text-[10px]">
          <div className="font-bold text-amber-300 uppercase tracking-wider">Phase 13V Complete Accounting (1,036 / 1,036 Downloaded GLBs)</div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(PHASE13V_LEDGER_SUMMARY.classifications).map(([k, cnt]) => (
              <span key={k} className="px-2.5 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/25 text-indigo-200 font-mono">
                {k.replace(/_/g, " ")}: {cnt}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {Object.entries(PHASE13V_LEDGER_SUMMARY.byEnvironment).map(([env, cnt]) => (
              <span key={env} className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/25 text-emerald-200 font-mono">
                {env}: {cnt}
              </span>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-white/5 p-3 flex flex-wrap gap-2 text-[10px]">
          {Object.entries(procCounts).map(([dom, cnt]) => (
            <span key={dom} className="px-2.5 py-1 rounded-full bg-sky-500/15 border border-sky-400/25 text-sky-200 font-mono">
              {dom.replace(/_/g, " ")}: {cnt}
            </span>
          ))}
        </section>

        <div className="rounded-2xl border border-amber-400/40 bg-amber-500/10 p-3.5 text-xs text-amber-100 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
          <div>
            <strong>Phase 13Y Live Deployment (1,030 / 1,036 Sketchfab GLBs):</strong> 96 promoted GLBs (<code>/models/promoted/</code>) + 934 Blender 5.3.0 optimized WebP GLBs (<code>/models/sketchfab_opt/</code>, 450.85 MB, -97.1% from 15.75 GB raw) are mapped across all <strong>36 Indian State/UT regions</strong>, <strong>72 resource sites</strong>, Chennai districts, <strong>Wildarion HQ</strong> (116), <strong>Interiors</strong> (96), <strong>Moon</strong> (160), and <strong>Launch</strong> (94). 6 skipped with documented reasons (3 point clouds, 3 third-party IP flagged).
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-white/40 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter assets by name, ID, or environment..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/5 border border-white/15 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-sky-400"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as "all" | SketchfabAssetCategory)}
            className="px-3 py-2 rounded-xl bg-[#0c162b] border border-white/15 text-xs text-white"
          >
            <option value="all">All Categories (15)</option>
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
