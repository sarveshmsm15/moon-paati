"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { List, LocateFixed, MapPin, Maximize2, Minimize2, Minus, Navigation, Plus, Search, X } from "lucide-react";
import {
  ALL_RESOURCE_SITES_72,
  CHENNAI_METRO_STATIONS,
  INDIA_NE10M_CENTROIDS,
  INDIA_REGIONS_36,
  SPACECRAFT_COMPONENTS_12,
  TOTAL_REQUIRED_COMPONENTS,
  type IndiaRegionDef,
  type IndiaZone,
  type ResourceSiteDef,
  type ResourceSiteStatus,
  type SpacecraftComponentId,
} from "@moon-paati/game-core";
import {
  atlasScreenToWorld,
  clampAtlasPan,
  computeHeadingDegrees,
  getCardinalDirection,
  indiaNormToScreen,
  worldToAtlasScreen,
} from "./earthMapCoords";

export interface EarthBuildingPin {
  id: string;
  name: string;
  pos: [number, number, number];
  color: string;
}

export interface ExpeditionRadarSummary {
  collected: number;
  carried: number;
  deposited: number;
  consumed: number;
  remaining: number;
}

export interface EarthMinimapProps {
  playerPos: { x: number; z: number };
  playerRotY: number;
  activeRegionId: string;
  activeRegion: IndiaRegionDef;
  districtLabel: string;
  activeWaypoint: [number, number, number] | null;
  activeWaypointLabel?: string | null;
  buildings: EarthBuildingPin[];
  regionSites: ResourceSiteDef[];
  extractedSiteIds: string[];
  visitedSiteIds?: string[];
  siteCollectedCounts?: Record<string, number>;
  completedRegionIds: string[];
  expeditionSummary?: ExpeditionRadarSummary;
  expanded: boolean;
  onToggleExpand: () => void;
  onSelectRegionTravel: (region: IndiaRegionDef) => void;
  onSelectLocalWaypoint?: (pos: [number, number, number] | null, label?: string) => void;
  onTrackResourceSite?: (site: ResourceSiteDef) => void;
  onTrackHQ?: () => void;
}

type AtlasViewMode = "india" | "local";
type LocalFilter = "all" | "places" | "sites";
type DrawerTab = "places" | "sites72";
type SiteStatusFilter = "all" | ResourceSiteStatus;

const SITE_STATUS_STYLE: Record<
  ResourceSiteStatus,
  { color: string; label: string; badgeClass: string }
> = {
  completed: {
    color: "#22C55E",
    label: "COMPLETED",
    badgeClass: "bg-emerald-500/20 text-emerald-300 border-emerald-400/40",
  },
  partial: {
    color: "#F59E0B",
    label: "PARTIAL",
    badgeClass: "bg-amber-500/20 text-amber-300 border-amber-400/40",
  },
  available: {
    color: "#38BDF8",
    label: "AVAILABLE",
    badgeClass: "bg-sky-500/20 text-sky-300 border-sky-400/40",
  },
  unvisited: {
    color: "#94A3B8",
    label: "UNVISITED",
    badgeClass: "bg-white/10 text-white/70 border-white/20",
  },
};

function resolveSiteState(
  site: ResourceSiteDef,
  extractedSiteIds: string[],
  siteCollectedCounts: Record<string, number>,
  visitedSiteIds: string[]
): { status: ResourceSiteStatus; collected: number; remaining: number } {
  const collected = extractedSiteIds.includes(site.id)
    ? site.quantity
    : Math.min(site.quantity, Math.max(0, Math.floor(siteCollectedCounts[site.id] ?? 0)));
  const remaining = Math.max(0, site.quantity - collected);
  if (remaining === 0) return { status: "completed", collected: site.quantity, remaining: 0 };
  if (collected > 0) return { status: "partial", collected, remaining };
  if (visitedSiteIds.includes(site.id)) return { status: "available", collected: 0, remaining };
  return { status: "unvisited", collected: 0, remaining };
}

function EarthMinimapInner({
  playerPos,
  playerRotY,
  activeRegionId,
  activeRegion,
  districtLabel,
  activeWaypoint,
  activeWaypointLabel,
  buildings,
  regionSites,
  extractedSiteIds,
  visitedSiteIds = [],
  siteCollectedCounts = {},
  completedRegionIds,
  expeditionSummary,
  expanded,
  onToggleExpand,
  onSelectRegionTravel,
  onSelectLocalWaypoint,
  onTrackResourceSite,
  onTrackHQ,
}: EarthMinimapProps) {
  const [zoom, setZoom] = useState(1);
  const [atlasMode, setAtlasMode] = useState<AtlasViewMode>("local");
  const [fullZoom, setFullZoom] = useState(1.0);
  const [pan, setPan] = useState({ x: 50, y: 50 }); // in india mode: 0..100; in local mode: world meters
  const [zoneFilter, setZoneFilter] = useState<"All" | IndiaZone>("All");
  const [localFilter, setLocalFilter] = useState<LocalFilter>("all");
  const [drawerTab, setDrawerTab] = useState<DrawerTab>("places");
  const [siteRegionFilter, setSiteRegionFilter] = useState<string>("all");
  const [siteTypeFilter, setSiteTypeFilter] = useState<"all" | SpacecraftComponentId>("all");
  const [siteStatusFilter, setSiteStatusFilter] = useState<SiteStatusFilter>("all");
  const [selectedRegion, setSelectedRegion] = useState<IndiaRegionDef>(activeRegion);
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => {
    if (typeof window === "undefined") return ["tn", "bldg_spaceport"];
    try {
      const raw = localStorage.getItem("moonpaati_earth_pins_v1");
      return raw ? (JSON.parse(raw) as string[]) : ["tn", "bldg_spaceport"];
    } catch {
      return ["tn", "bldg_spaceport"];
    }
  });
  const [trackedRegionId, setTrackedRegionId] = useState<string | null>(null);
  const togglePin = (id: string) => {
    setPinnedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem("moonpaati_earth_pins_v1", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [isMobile, setIsMobile] = useState(false);
  const [viewport, setViewport] = useState({ w: 1280, h: 720 });
  const [mounted, setMounted] = useState(false);
  const dragRef = useRef<{ x: number; y: number; px: number; py: number; moved: boolean } | null>(null);
  const pinchRef = useRef<{ dist: number; z: number } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setSelectedRegion(activeRegion);
  }, [activeRegion]);

  useEffect(() => {
    const check = () => {
      const mobile = window.innerWidth < 1024 || window.innerHeight < 540;
      setIsMobile(mobile);
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    if (expanded) {
      setDrawerOpen(!isMobile);
      if (atlasMode === "india") {
        setPan({ x: 50, y: 50 });
        setFullZoom(isMobile ? 0.88 : 1.0);
      } else {
        setPan({ x: playerPos.x, y: playerPos.z });
        setFullZoom(isMobile ? 0.9 : 1.15);
      }
    }
  }, [expanded, atlasMode, isMobile]);

  const headingDeg = computeHeadingDegrees(playerRotY);
  const wpDist = activeWaypoint
    ? Math.round(Math.hypot(activeWaypoint[0] - playerPos.x, activeWaypoint[2] - playerPos.z))
    : null;
  const wpDir = activeWaypoint
    ? getCardinalDirection(activeWaypoint[0] - playerPos.x, activeWaypoint[2] - playerPos.z)
    : null;

  const filteredRegions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return INDIA_REGIONS_36.filter((r) => {
      if (zoneFilter !== "All" && r.zone !== zoneFilter) return false;
      if (q && !r.name.toLowerCase().includes(q) && !r.capital.toLowerCase().includes(q) && !r.id.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [zoneFilter, search]);

  const localDirectory = useMemo(() => {
    const q = search.trim().toLowerCase();
    const items: Array<{
      id: string;
      name: string;
      pos: [number, number, number];
      color: string;
      badge: string;
      dist: number;
      dir: string;
    }> = [];
    if (activeRegionId === "tn") {
      for (const b of buildings) {
        if (q && !b.name.toLowerCase().includes(q)) continue;
        const dx = b.pos[0] - playerPos.x;
        const dz = b.pos[2] - playerPos.z;
        items.push({
          id: b.id,
          name: b.name,
          pos: b.pos,
          color: b.color,
          badge: "BLDG",
          dist: Math.round(Math.hypot(dx, dz)),
          dir: getCardinalDirection(dx, dz),
        });
      }
    } else {
      items.push({
        id: "reg_landmark",
        name: `${activeRegion.capital} Landmark`,
        pos: [0, 0, -68],
        color: "#FACC15",
        badge: "MARK",
        dist: Math.round(Math.hypot(0 - playerPos.x, -68 - playerPos.z)),
        dir: getCardinalDirection(0 - playerPos.x, -68 - playerPos.z),
      });
    }
    for (const s of regionSites) {
      if (q && !s.name.toLowerCase().includes(q)) continue;
      const dx = s.x - playerPos.x;
      const dz = s.z - playerPos.z;
      const st = resolveSiteState(s, extractedSiteIds, siteCollectedCounts, visitedSiteIds);
      items.push({
        id: s.id,
        name: `${s.name} (${st.remaining}/${s.quantity})`,
        pos: [s.x, 0, s.z],
        color: SITE_STATUS_STYLE[st.status].color,
        badge: SITE_STATUS_STYLE[st.status].label,
        dist: Math.round(Math.hypot(dx, dz)),
        dir: getCardinalDirection(dx, dz),
      });
    }
    return items.sort((a, b) => a.dist - b.dist);
  }, [activeRegionId, activeRegion.capital, buildings, regionSites, extractedSiteIds, siteCollectedCounts, visitedSiteIds, search, playerPos.x, playerPos.z]);

  const filteredAllSites72 = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ALL_RESOURCE_SITES_72.filter((s) => {
      if (siteRegionFilter !== "all" && s.regionId !== siteRegionFilter) return false;
      if (siteTypeFilter !== "all" && s.componentId !== siteTypeFilter) return false;
      const st = resolveSiteState(s, extractedSiteIds, siteCollectedCounts, visitedSiteIds);
      if (siteStatusFilter !== "all" && st.status !== siteStatusFilter) return false;
      if (q) {
        const reg = INDIA_REGIONS_36.find((r) => r.id === s.regionId);
        const comp = SPACECRAFT_COMPONENTS_12.find((c) => c.id === s.componentId);
        const hay = `${s.name} ${s.id} ${reg?.name ?? ""} ${reg?.capital ?? ""} ${comp?.name ?? s.componentId}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [search, siteRegionFilter, siteTypeFilter, siteStatusFilter, extractedSiteIds, siteCollectedCounts, visitedSiteIds]);

  const computedSummary = useMemo<ExpeditionRadarSummary>(() => {
    if (expeditionSummary) return expeditionSummary;
    const collected = ALL_RESOURCE_SITES_72.reduce(
      (sum, s) => sum + resolveSiteState(s, extractedSiteIds, siteCollectedCounts, visitedSiteIds).collected,
      0
    );
    return {
      collected,
      carried: 0,
      deposited: 0,
      consumed: 0,
      remaining: Math.max(0, TOTAL_REQUIRED_COMPONENTS - collected),
    };
  }, [expeditionSummary, extractedSiteIds, siteCollectedCounts, visitedSiteIds]);

  // ==========================================================
  // FULL-SCREEN INTERACTIVE BHARAT & LOCAL ATLAS (Matches Moon Minimap)
  // ==========================================================
  if (expanded) {
    const mapW = viewport.w;
    const mapH = viewport.h;
    const isIndia = atlasMode === "india";
    const minZoom = isIndia ? 0.7 : 0.45;
    const maxZoom = isIndia ? 4.5 : 6.0;

    const pxPerUnit = isIndia
      ? (Math.min(mapW, mapH) / 108) * fullZoom
      : (Math.min(mapW, mapH) / 620) * fullZoom;

    const clampPanMode = (x: number, y: number) =>
      isIndia
        ? { x: Math.max(8, Math.min(92, x)), y: Math.max(8, Math.min(92, y)) }
        : clampAtlasPan(x, y, 480);

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest("button, input, [data-atlas-ui]")) return;
      dragRef.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y, moved: false };
      e.currentTarget.setPointerCapture?.(e.pointerId);
    };
    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (!dragRef.current) return;
      const rawDx = e.clientX - dragRef.current.x;
      const rawDy = e.clientY - dragRef.current.y;
      if (Math.hypot(rawDx, rawDy) > 4) dragRef.current.moved = true;
      const dx = rawDx / pxPerUnit;
      const dy = rawDy / pxPerUnit;
      setPan(clampPanMode(dragRef.current.px - dx, dragRef.current.py - dy));
    };
    const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
      if (dragRef.current && !dragRef.current.moved && !isIndia && onSelectLocalWaypoint) {
        if (!(e.target as HTMLElement).closest("button, input, [data-atlas-ui]")) {
          const { wx, wz } = atlasScreenToWorld(e.clientX, e.clientY, mapW, mapH, pan, fullZoom, 620);
          onSelectLocalWaypoint([wx, 0, wz], "Map Pin");
        }
      }
      dragRef.current = null;
    };
    const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest("[data-atlas-ui]")) return;
      e.stopPropagation();
      setFullZoom((z) => {
        const next = z * (e.deltaY > 0 ? 0.85 : 1.18);
        return Math.max(minZoom, Math.min(maxZoom, +next.toFixed(2)));
      });
    };
    const handleTouchStart = (e: React.TouchEvent) => {
      if ((e.target as HTMLElement).closest("[data-atlas-ui]")) return;
      if (e.touches.length === 2) {
        dragRef.current = null;
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        pinchRef.current = { dist: d, z: fullZoom };
      }
    };
    const handleTouchMove = (e: React.TouchEvent) => {
      if (e.touches.length === 2 && pinchRef.current) {
        const d = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const ratio = d / Math.max(10, pinchRef.current.dist);
        setFullZoom(Math.max(minZoom, Math.min(maxZoom, +(pinchRef.current.z * ratio).toFixed(2))));
      }
    };
    const handleTouchEnd = () => {
      pinchRef.current = null;
    };

    const toLocalPt = (wx: number, wz: number) =>
      worldToAtlasScreen(wx, wz, mapW, mapH, pan, fullZoom, 620);
    const toIndiaPt = (nx: number, ny: number) =>
      indiaNormToScreen(nx, ny, mapW, mapH, pan, fullZoom);

    const playerPt = isIndia
      ? (() => {
          const c = INDIA_NE10M_CENTROIDS[activeRegionId];
          return toIndiaPt(c ? c[0] : activeRegion.mapX, c ? c[1] : activeRegion.mapY);
        })()
      : toLocalPt(playerPos.x, playerPos.z);

    const wpPt = !isIndia && activeWaypoint ? toLocalPt(activeWaypoint[0], activeWaypoint[2]) : null;
    const indiaSvgOrigin = toIndiaPt(0, 0);
    const indiaSvgSize = 100 * pxPerUnit;

    const fullMapOverlay = (
      <div
        data-testid="earth-atlas-overlay"
        className="fixed inset-0 z-[100] bg-[#040814] select-none overflow-hidden touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: isIndia
              ? "radial-gradient(circle at 50% 45%, rgba(14,165,233,0.16) 0%, rgba(7,19,38,0.92) 55%, #02050E 100%)"
              : "radial-gradient(circle at 50% 50%, rgba(34,197,94,0.10) 0%, rgba(5,12,24,0.92) 55%, #02050E 100%)",
          }}
        />

        {/* Vector Layer */}
        <svg width={mapW} height={mapH} className="absolute inset-0 pointer-events-none">
          {isIndia ? (
            <g transform={`translate(${indiaSvgOrigin.x}, ${indiaSvgOrigin.y}) scale(${indiaSvgSize / 100})`}>
              {/* Custom Wildarion Tactical Place Grid & Orbit Rings (Replaces generic India border map) */}
              {[20, 35, 50, 65, 80].map((g) => (
                <g key={`ig_${g}`} opacity="0.16">
                  <line x1={g} y1="6" x2={g} y2="94" stroke="#38BDF8" strokeWidth="0.18" />
                  <line x1="12" y1={g} x2="88" y2={g} stroke="#38BDF8" strokeWidth="0.18" />
                </g>
              ))}
              <circle cx="50" cy="50" r="38" fill="none" stroke="#38BDF8" strokeWidth="0.22" strokeDasharray="1.5 1.5" opacity="0.32" />
              <circle cx="50" cy="50" r="22" fill="none" stroke="#FACC15" strokeWidth="0.2" strokeDasharray="1.2 1.2" opacity="0.25" />
              {INDIA_REGIONS_36.map((reg) => {
                const c = INDIA_NE10M_CENTROIDS[reg.id];
                const rx = c ? c[0] : reg.mapX;
                const ry = c ? c[1] : reg.mapY;
                const isSel = selectedRegion.id === reg.id;
                const isAct = activeRegionId === reg.id;
                const isComp = completedRegionIds.includes(reg.id);
                const isPinned = pinnedIds.includes(reg.id);
                const isTracked = trackedRegionId === reg.id;
                return (
                  <g key={`node_${reg.id}`}>
                    <circle
                      cx={rx}
                      cy={ry}
                      r={isSel || isAct || isTracked ? 2.4 : 1.5}
                      fill={
                        isAct
                          ? "#34D399"
                          : isTracked
                            ? "#FACC15"
                            : isPinned
                              ? "#F43F5E"
                              : isComp
                                ? "#22C55E"
                                : "#38BDF8"
                      }
                      fillOpacity={0.28}
                      stroke={isPinned ? "#F43F5E" : isTracked ? "#FACC15" : isAct ? "#34D399" : "#38BDF8"}
                      strokeWidth={isSel || isTracked ? 0.5 : 0.25}
                    />
                    {isPinned && (
                      <circle cx={rx} cy={ry - 2.3} r="0.8" fill="#F43F5E" stroke="#FFFFFF" strokeWidth="0.2" />
                    )}
                  </g>
                );
              })}
              {/* Live Tracking Vector from Active Place to Tracked Indian Place */}
              {trackedRegionId && (() => {
                const src = INDIA_NE10M_CENTROIDS[activeRegionId];
                const dst = INDIA_NE10M_CENTROIDS[trackedRegionId];
                if (!src || !dst) return null;
                return (
                  <line
                    x1={src[0]}
                    y1={src[1]}
                    x2={dst[0]}
                    y2={dst[1]}
                    stroke="#FACC15"
                    strokeWidth="0.55"
                    strokeDasharray="1.4 1.0"
                  />
                );
              })()}
            </g>
          ) : (
            <g>
              {activeRegionId === "tn" ? (
                <>
                  {/* Marina Coastline */}
                  <rect
                    x={toLocalPt(205, -340).x}
                    y={toLocalPt(205, -340).y}
                    width={80 * pxPerUnit}
                    height={520 * pxPerUnit}
                    fill="rgba(56,189,248,0.16)"
                  />
                  {/* Anna Salai & E-W Roads */}
                  <line
                    x1={toLocalPt(0, -450).x}
                    y1={toLocalPt(0, -450).y}
                    x2={toLocalPt(0, 180).x}
                    y2={toLocalPt(0, 180).y}
                    stroke="#334155"
                    strokeWidth={Math.max(4, 14 * pxPerUnit)}
                  />
                  {[75, -60, -180, -320].map((rz) => (
                    <line
                      key={`rd_${rz}`}
                      x1={toLocalPt(-240, rz).x}
                      y1={toLocalPt(-240, rz).y}
                      x2={toLocalPt(240, rz).x}
                      y2={toLocalPt(240, rz).y}
                      stroke={rz === -60 ? "#92400E" : "#334155"}
                      strokeWidth={Math.max(3, 10 * pxPerUnit)}
                    />
                  ))}
                </>
              ) : (
                <>
                  <line
                    x1={toLocalPt(0, -180).x}
                    y1={toLocalPt(0, -180).y}
                    x2={toLocalPt(0, 180).x}
                    y2={toLocalPt(0, 180).y}
                    stroke="#334155"
                    strokeWidth={Math.max(3, 10 * pxPerUnit)}
                  />
                  <line
                    x1={toLocalPt(-180, 0).x}
                    y1={toLocalPt(-180, 0).y}
                    x2={toLocalPt(180, 0).x}
                    y2={toLocalPt(180, 0).y}
                    stroke="#334155"
                    strokeWidth={Math.max(3, 10 * pxPerUnit)}
                  />
                </>
              )}
              {activeRegionId === "tn" && (
                <>
                  <line
                    x1={toLocalPt(56, -320).x}
                    y1={toLocalPt(56, -320).y}
                    x2={toLocalPt(56, 85).x}
                    y2={toLocalPt(56, 85).y}
                    stroke="#38BDF8"
                    strokeWidth="2.4"
                    strokeDasharray="5 3"
                  />
                  {CHENNAI_METRO_STATIONS.map((ms) => {
                    const mpt = toLocalPt(ms.pos[0], ms.pos[2]);
                    return (
                      <circle
                        key={`ml_${ms.id}`}
                        cx={mpt.x}
                        cy={mpt.y}
                        r="4.5"
                        fill={ms.lineColor}
                        stroke="#040814"
                        strokeWidth="1.2"
                      />
                    );
                  })}
                </>
              )}
              {wpPt && (
                <line
                  x1={playerPt.x}
                  y1={playerPt.y}
                  x2={wpPt.x}
                  y2={wpPt.y}
                  stroke="#FACC15"
                  strokeWidth="2.4"
                  strokeDasharray="6 4"
                />
              )}
            </g>
          )}
        </svg>

        {/* Interactive Pins */}
        {isIndia
          ? filteredRegions.map((reg) => {
              const c = INDIA_NE10M_CENTROIDS[reg.id];
              const pt = toIndiaPt(c ? c[0] : reg.mapX, c ? c[1] : reg.mapY);
              if (pt.x < -40 || pt.x > mapW + 40 || pt.y < -40 || pt.y > mapH + 40) return null;
              const isSel = selectedRegion.id === reg.id;
              const isAct = activeRegionId === reg.id;
              return (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => setSelectedRegion(reg)}
                  style={{ left: pt.x, top: pt.y }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded-full text-[9px] font-bold transition cursor-pointer ${
                    isAct
                      ? "bg-emerald-400 text-black ring-4 ring-emerald-400/35 z-20"
                      : isSel
                        ? "bg-[#FFE71C] text-black ring-4 ring-[#FFE71C]/35 z-20"
                        : reg.kind === "ut"
                          ? "bg-pink-500/85 text-white hover:scale-110"
                          : "bg-sky-500/80 text-white hover:scale-110"
                  }`}
                  title={`${reg.name} (${reg.capital})`}
                >
                  {fullZoom >= 1.65 ? `${reg.id.toUpperCase()} • ${reg.capital}` : reg.id.toUpperCase()}
                </button>
              );
            })
          : (
            <>
              {(localFilter === "all" || localFilter === "places") &&
                (activeRegionId === "tn"
                  ? buildings
                  : [{ id: "reg_lm", name: `${activeRegion.capital} Landmark`, pos: [0, 0, -68] as [number, number, number], color: "#FACC15" }]
                ).map((b) => {
                  const pt = toLocalPt(b.pos[0], b.pos[2]);
                  return (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        onSelectLocalWaypoint?.(b.pos, b.name);
                        onToggleExpand();
                      }}
                      style={{ left: pt.x, top: pt.y }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer group z-10"
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border-2 border-[#040814] shadow-lg group-hover:scale-125 transition-transform"
                        style={{ backgroundColor: b.color }}
                      />
                      <span className="mt-0.5 px-1.5 py-0.5 rounded bg-[#050914]/85 text-[9px] font-bold text-white whitespace-nowrap border border-white/15">
                        {b.name}
                      </span>
                    </button>
                  );
                })}
              {(localFilter === "all" || localFilter === "sites") &&
                regionSites.map((s) => {
                  const pt = toLocalPt(s.x, s.z);
                  const st = resolveSiteState(s, extractedSiteIds, siteCollectedCounts, visitedSiteIds);
                  const stColor = SITE_STATUS_STYLE[st.status].color;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        onTrackResourceSite?.(s);
                        onSelectLocalWaypoint?.([s.x, 0, s.z], s.name);
                        onToggleExpand();
                      }}
                      style={{ left: pt.x, top: pt.y }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center cursor-pointer group z-10"
                      title={`${s.name} • ${st.remaining}/${s.quantity} left (${SITE_STATUS_STYLE[st.status].label})`}
                    >
                      <span
                        className="w-3.5 h-3.5 rotate-45 border border-[#040814] shadow-md group-hover:scale-125 transition-transform"
                        style={{ backgroundColor: stColor }}
                      />
                      {fullZoom >= 1.1 && (
                        <span className="mt-0.5 px-1 rounded bg-[#050914]/85 text-[8px] font-mono text-sky-200 whitespace-nowrap">
                          {s.name} ({st.remaining}/{s.quantity})
                        </span>
                      )}
                    </button>
                  );
                })}
              {activeRegionId === "tn" && (
                <>
                  <line
                    x1={toLocalPt(56, -320).x}
                    y1={toLocalPt(56, -320).y}
                    x2={toLocalPt(56, 85).x}
                    y2={toLocalPt(56, 85).y}
                    stroke="#38BDF8"
                    strokeWidth="2.4"
                    strokeDasharray="5 3"
                  />
                  {CHENNAI_METRO_STATIONS.map((ms) => {
                    const mpt = toLocalPt(ms.pos[0], ms.pos[2]);
                    return (
                      <circle
                        key={`ml_${ms.id}`}
                        cx={mpt.x}
                        cy={mpt.y}
                        r="4.5"
                        fill={ms.lineColor}
                        stroke="#040814"
                        strokeWidth="1.2"
                      />
                    );
                  })}
                </>
              )}
              {wpPt && (
                <div
                  style={{ left: wpPt.x, top: wpPt.y }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-2 border-[#FACC15] bg-[#FACC15]/20 pointer-events-none animate-pulse z-20"
                />
              )}
            </>
          )}

        {/* Player Marker (with heading chevron in Local mode, pulse beacon in India mode) */}
        <div
          style={{ left: playerPt.x, top: playerPt.y }}
          className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-30"
        >
          {isIndia ? (
            <div className="w-4 h-4 rounded-full bg-[#38BDF8] border-2 border-white shadow-[0_0_16px_#38BDF8] animate-pulse" />
          ) : (
            <svg width="26" height="26" viewBox="-13 -13 26 26" style={{ transform: `rotate(${headingDeg}deg)` }}>
              <polygon points="0,-10 7,8 0,3 -7,8" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.6" />
            </svg>
          )}
        </div>

        {/* Top Bar (Matching Moon World's Lunar Atlas Header) */}
        <div
          data-atlas-ui
          className="fixed top-3 left-3 right-3 z-50 flex flex-wrap items-center justify-between gap-2 pointer-events-none"
        >
          <div className="pointer-events-auto flex items-center gap-2.5 bg-[#050914]/90 backdrop-blur-md border border-white/15 rounded-xl px-3.5 py-2 shadow-2xl">
            <span className="w-2 h-2 rounded-full bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]" />
            <div className="flex flex-col leading-tight">
              <span className="font-display font-extrabold uppercase text-xs sm:text-sm tracking-wider text-white">
                {isIndia ? "BHARAT NATIONAL ATLAS" : `${activeRegion.name.toUpperCase()} RADAR`}
              </span>
              <span className="hidden sm:inline text-[9px] font-mono uppercase text-white/55 tracking-wider">
                {isIndia
                  ? `36 STATES & UTs • WILDARION PLACE NETWORK • Pin / Track / Travel`
                  : `${activeRegion.capital} • Drag / Scroll / Pinch • Click map or item to track`}
              </span>
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-1 bg-[#050914]/90 backdrop-blur-md border border-white/15 rounded-xl p-1 shadow-2xl">
            <button
              type="button"
              onClick={() => setAtlasMode("india")}
              className={`px-2.5 py-1 rounded-lg font-display font-bold text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                isIndia ? "bg-[#FFE71C] text-black" : "text-white/75 hover:bg-white/10"
              }`}
            >
              India Places (36)
            </button>
            <button
              type="button"
              onClick={() => setAtlasMode("local")}
              className={`px-2.5 py-1 rounded-lg font-display font-bold text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                !isIndia && !(drawerOpen && drawerTab === "sites72") ? "bg-[#FFE71C] text-black" : "text-white/75 hover:bg-white/10"
              }`}
            >
              Place Radar
            </button>
            <button
              type="button"
              data-testid="atlas-tab-sites72"
              onClick={() => {
                setDrawerOpen(true);
                setDrawerTab("sites72");
              }}
              className={`px-2.5 py-1 rounded-lg font-display font-bold text-[10px] uppercase tracking-wider transition-colors cursor-pointer ${
                drawerOpen && drawerTab === "sites72"
                  ? "bg-amber-400 text-black"
                  : "text-amber-300/90 hover:bg-white/10"
              }`}
            >
              72 Sites ({computedSummary.collected}/500)
            </button>
            {!isIndia && (
              <>
                <span className="w-px h-4 bg-white/15 mx-0.5" />
                {(["all", "places", "sites"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setLocalFilter(f)}
                    className={`px-2 py-1 rounded-lg font-display font-bold text-[10px] uppercase cursor-pointer ${
                      localFilter === f ? "bg-[#38BDF8] text-black" : "text-white/70 hover:bg-white/10"
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </>
            )}
          </div>

          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              aria-label="Toggle places directory"
              onClick={() => setDrawerOpen((o) => !o)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-display font-bold text-[11px] uppercase border backdrop-blur-md shadow-2xl transition-colors cursor-pointer ${
                drawerOpen
                  ? "bg-[#38BDF8] text-black border-[#38BDF8]"
                  : "bg-[#050914]/90 text-white border-white/20 hover:border-[#38BDF8]"
              }`}
            >
              <List className="w-4 h-4" />
              <span className="hidden sm:inline">{isIndia ? "Regions" : "Places"}</span>
            </button>
            <button
              type="button"
              aria-label="Close full-screen map"
              onClick={onToggleExpand}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#D91F40] hover:bg-[#A31730] text-white font-display font-bold text-[11px] uppercase border border-white/25 shadow-2xl transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
              <span>Close</span>
            </button>
          </div>
        </div>

        {/* Collapsible Right-Side Directory Drawer (Matches Moon World) */}
        {drawerOpen && (
          <aside
            data-atlas-ui
            className="fixed top-16 right-3 bottom-16 w-[296px] max-w-[88vw] z-40 flex flex-col rounded-2xl bg-[#050914]/92 backdrop-blur-lg border border-white/15 shadow-2xl overflow-hidden pointer-events-auto"
          >
            <div className="p-2.5 border-b border-white/10 flex flex-col gap-2">
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-white/5 p-0.5">
                <button
                  type="button"
                  onClick={() => setDrawerTab("places")}
                  className={`py-1 rounded-md text-[10px] font-display font-bold uppercase cursor-pointer ${
                    drawerTab === "places" ? "bg-[#38BDF8] text-black" : "text-white/75 hover:text-white"
                  }`}
                >
                  {isIndia ? "36 Regions" : "Local Places"}
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerTab("sites72")}
                  className={`py-1 rounded-md text-[10px] font-display font-bold uppercase cursor-pointer ${
                    drawerTab === "sites72" ? "bg-amber-400 text-black" : "text-white/75 hover:text-white"
                  }`}
                >
                  72 Sites ({ALL_RESOURCE_SITES_72.length})
                </button>
              </div>
              <div className="grid grid-cols-4 gap-1 rounded-lg bg-white/5 border border-white/10 px-1.5 py-1 text-center font-mono">
                <div>
                  <div className="text-[10px] font-extrabold text-emerald-300">{computedSummary.collected}</div>
                  <div className="text-[8px] text-white/50">COLLECTED</div>
                </div>
                <div>
                  <div className="text-[10px] font-extrabold text-amber-300">{computedSummary.carried}</div>
                  <div className="text-[8px] text-white/50">CARRIED</div>
                </div>
                <div>
                  <div className="text-[10px] font-extrabold text-sky-300">{computedSummary.deposited}</div>
                  <div className="text-[8px] text-white/50">AT HQ</div>
                </div>
                <div>
                  <div className="text-[10px] font-extrabold text-white">{computedSummary.remaining}</div>
                  <div className="text-[8px] text-white/50">LEFT</div>
                </div>
              </div>
              {onTrackHQ && (
                <button
                  type="button"
                  onClick={() => {
                    onTrackHQ();
                    onToggleExpand();
                  }}
                  className="w-full py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/40 text-[10px] font-bold uppercase text-sky-200 cursor-pointer flex items-center justify-center gap-1"
                >
                  <Navigation className="w-3 h-3" /> Route to Wildarion HQ (Dr. Mitu)
                </button>
              )}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-white/45 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    drawerTab === "sites72"
                      ? "Search 72 sites, region, or part..."
                      : isIndia
                        ? "Find state, UT, capital..."
                        : "Find landmark or site..."
                  }
                  className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#38BDF8]"
                />
              </div>
              {drawerTab === "sites72" ? (
                <div className="space-y-1.5">
                  <div className="grid grid-cols-2 gap-1.5">
                    <select
                      aria-label="Filter sites by region"
                      value={siteRegionFilter}
                      onChange={(e) => setSiteRegionFilter(e.target.value)}
                      className="px-2 py-1 rounded-lg bg-[#0d1628] border border-white/15 text-[10px] text-white"
                    >
                      <option value="all">All 36 Regions</option>
                      {INDIA_REGIONS_36.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.id.toUpperCase()} • {r.name}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="Filter sites by component type"
                      value={siteTypeFilter}
                      onChange={(e) => setSiteTypeFilter(e.target.value as "all" | SpacecraftComponentId)}
                      className="px-2 py-1 rounded-lg bg-[#0d1628] border border-white/15 text-[10px] text-white"
                    >
                      <option value="all">All 12 Components</option>
                      {SPACECRAFT_COMPONENTS_12.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex flex-wrap items-center gap-1 pb-0.5">
                    {(["all", "unvisited", "available", "partial", "completed"] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setSiteStatusFilter(st)}
                        className={`px-1.5 py-0.5 rounded-md text-[9px] font-display font-bold uppercase whitespace-nowrap cursor-pointer ${
                          siteStatusFilter === st
                            ? "bg-amber-400 text-black"
                            : "bg-white/5 text-white/70 hover:bg-white/10"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                isIndia && (
                  <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                    {(["All", "South", "North", "West", "East", "Central", "Northeast", "Islands"] as const).map((z) => (
                      <button
                        key={z}
                        type="button"
                        onClick={() => setZoneFilter(z)}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-display font-bold uppercase whitespace-nowrap cursor-pointer ${
                          zoneFilter === z ? "bg-[#38BDF8] text-black" : "bg-white/5 text-white/70 hover:bg-white/10"
                        }`}
                      >
                        {z}
                      </button>
                    ))}
                  </div>
                )
              )}
            </div>

            {drawerTab === "places" && isIndia && (
              <div className="p-2.5 border-b border-white/10 bg-white/5 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase text-amber-300">
                  <span>{selectedRegion.kind === "ut" ? "Union Territory" : "State"} • {selectedRegion.zone}</span>
                  <span>{selectedRegion.id.toUpperCase()}</span>
                </div>
                <div className="text-sm font-extrabold text-white leading-tight">{selectedRegion.name}</div>
                <div className="text-[10px] text-white/75">
                  {selectedRegion.capital} • {selectedRegion.biome}
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => togglePin(selectedRegion.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider cursor-pointer flex items-center gap-1 ${
                      pinnedIds.includes(selectedRegion.id)
                        ? "bg-rose-500 text-white"
                        : "bg-white/10 text-white/80 hover:bg-white/20"
                    }`}
                  >
                    <MapPin className="w-3 h-3" />
                    {pinnedIds.includes(selectedRegion.id) ? "Pinned" : "Pin"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTrackedRegionId((prev) => (prev === selectedRegion.id ? null : selectedRegion.id))}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-extrabold uppercase tracking-wider cursor-pointer flex items-center gap-1 ${
                      trackedRegionId === selectedRegion.id
                        ? "bg-amber-400 text-black"
                        : "bg-white/10 text-amber-300 hover:bg-white/20"
                    }`}
                  >
                    <Navigation className="w-3 h-3" />
                    {trackedRegionId === selectedRegion.id ? "Tracking" : "Track"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectRegionTravel(selectedRegion);
                      onToggleExpand();
                    }}
                    className="flex-1 py-1.5 rounded-lg bg-gradient-to-r from-[#38BDF8] to-[#22C55E] text-black text-[10px] font-extrabold uppercase tracking-wider cursor-pointer hover:brightness-110"
                  >
                    {selectedRegion.id === activeRegionId
                      ? `Exploring ${selectedRegion.capital} ✓`
                      : `Travel →`}
                  </button>
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto overscroll-contain p-1.5 space-y-1">
              {drawerTab === "sites72"
                ? filteredAllSites72.map((site) => {
                    const reg = INDIA_REGIONS_36.find((r) => r.id === site.regionId);
                    const st = resolveSiteState(site, extractedSiteIds, siteCollectedCounts, visitedSiteIds);
                    const stMeta = SITE_STATUS_STYLE[st.status];
                    const comp = SPACECRAFT_COMPONENTS_12.find((c) => c.id === site.componentId);
                    return (
                      <div
                        key={site.id}
                        data-testid={`radar-site-${site.id}`}
                        className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 hover:bg-white/10 border border-white/5"
                      >
                        <span
                          className="w-2.5 h-2.5 rotate-45 shrink-0"
                          style={{ backgroundColor: stMeta.color }}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[11px] font-semibold text-white truncate">{site.name}</span>
                            <span className={`px-1 py-0.2 rounded border text-[8px] font-mono ${stMeta.badgeClass}`}>
                              {stMeta.label}
                            </span>
                          </div>
                          <div className="text-[9px] font-mono text-white/60 truncate">
                            {reg?.id.toUpperCase()} • {comp?.name ?? site.componentId} • {st.remaining}/{site.quantity} left
                          </div>
                        </div>
                        <button
                          type="button"
                          aria-label={`Pin ${site.name}`}
                          onClick={() => togglePin(site.id)}
                          className={`p-1.5 rounded-md transition-colors shrink-0 cursor-pointer ${
                            pinnedIds.includes(site.id)
                              ? "bg-rose-500 text-white"
                              : "bg-white/5 text-white/60 hover:bg-white/15"
                          }`}
                        >
                          <MapPin className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Track site ${site.name}`}
                          onClick={() => {
                            if (onTrackResourceSite) {
                              onTrackResourceSite(site);
                            } else {
                              if (reg && reg.id !== activeRegionId) onSelectRegionTravel(reg);
                              onSelectLocalWaypoint?.([site.x, 0, site.z], site.name);
                            }
                            onToggleExpand();
                          }}
                          className="p-1.5 rounded-md bg-white/5 text-[#FFE71C] hover:bg-[#FFE71C] hover:text-black transition-colors shrink-0 cursor-pointer"
                        >
                          <Navigation className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })
                : isIndia
                  ? filteredRegions.map((reg) => {
                    const isAct = reg.id === activeRegionId;
                    const isSel = reg.id === selectedRegion.id;
                    return (
                      <div
                        key={reg.id}
                        className={`flex items-center gap-1.5 rounded-lg px-2 py-1.5 transition-colors ${
                          isSel ? "bg-white/15" : "hover:bg-white/10"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedRegion(reg);
                            const c = INDIA_NE10M_CENTROIDS[reg.id];
                            setPan(clampPanMode(c ? c[0] : reg.mapX, c ? c[1] : reg.mapY));
                            setFullZoom((z) => Math.max(z, 1.8));
                          }}
                          className="flex-1 flex items-center gap-2 text-left min-w-0 cursor-pointer"
                        >
                          <span
                            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                              isAct ? "bg-emerald-400" : reg.kind === "ut" ? "bg-pink-400" : "bg-sky-400"
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-semibold text-white truncate">{reg.name}</div>
                            <div className="text-[9px] font-mono text-white/50 truncate">
                              {reg.capital} • {reg.zone}
                            </div>
                          </div>
                        </button>
                        <button
                          type="button"
                          aria-label={`Pin ${reg.name}`}
                          onClick={() => togglePin(reg.id)}
                          className={`p-1.5 rounded-md transition-colors shrink-0 cursor-pointer ${
                            pinnedIds.includes(reg.id)
                              ? "bg-rose-500 text-white"
                              : "bg-white/5 text-white/60 hover:bg-white/15"
                          }`}
                        >
                          <MapPin className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          aria-label={`Track ${reg.name}`}
                          onClick={() => setTrackedRegionId((prev) => (prev === reg.id ? null : reg.id))}
                          className={`p-1.5 rounded-md transition-colors shrink-0 cursor-pointer ${
                            trackedRegionId === reg.id
                              ? "bg-amber-400 text-black"
                              : "bg-white/5 text-[#FFE71C] hover:bg-[#FFE71C] hover:text-black"
                          }`}
                        >
                          <Navigation className="w-3 h-3" />
                        </button>
                      </div>
                    );
                  })
                : localDirectory.map((item) => (
                    <div key={item.id} className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 hover:bg-white/10">
                      <button
                        type="button"
                        onClick={() => {
                          setPan(clampAtlasPan(item.pos[0], item.pos[2], 480));
                          setFullZoom((z) => Math.max(z, 1.6));
                        }}
                        className="flex-1 flex items-center gap-2 text-left min-w-0 cursor-pointer"
                      >
                        <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-semibold text-white truncate">{item.name}</div>
                          <div className="text-[9px] font-mono text-white/50">
                            {item.badge} • {item.dist}m {item.dir}
                          </div>
                        </div>
                      </button>
                      <button
                        type="button"
                        aria-label={`Pin ${item.name}`}
                        onClick={() => togglePin(item.id)}
                        className={`p-1.5 rounded-md transition-colors shrink-0 cursor-pointer ${
                          pinnedIds.includes(item.id)
                            ? "bg-rose-500 text-white"
                            : "bg-white/5 text-white/60 hover:bg-white/15"
                        }`}
                      >
                        <MapPin className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Track ${item.name}`}
                        onClick={() => {
                          onSelectLocalWaypoint?.(item.pos, item.name);
                          onToggleExpand();
                        }}
                        className="p-1.5 rounded-md bg-white/5 text-[#FFE71C] hover:bg-[#FFE71C] hover:text-black transition-colors shrink-0 cursor-pointer"
                      >
                        <Navigation className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
            </div>
          </aside>
        )}

        {/* Bottom-Right Zoom & Recenter Controls (Matches Moon World) */}
        <div
          data-atlas-ui
          className={`fixed bottom-4 z-50 flex flex-col gap-1.5 transition-all ${
            drawerOpen && !isMobile ? "right-[292px]" : "right-4"
          }`}
        >
          <button
            type="button"
            aria-label="Center on player"
            title="Center on player"
            onClick={() => {
              if (isIndia) {
                const c = INDIA_NE10M_CENTROIDS[activeRegionId];
                setPan(clampPanMode(c ? c[0] : activeRegion.mapX, c ? c[1] : activeRegion.mapY));
              } else {
                setPan(clampAtlasPan(playerPos.x, playerPos.z, 480));
              }
            }}
            className="w-9 h-9 rounded-xl bg-[#050914]/90 backdrop-blur-md border border-[#38BDF8]/70 text-[#38BDF8] flex items-center justify-center shadow-xl hover:bg-[#38BDF8] hover:text-black transition-colors cursor-pointer"
          >
            <LocateFixed className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Fit entire map"
            onClick={() => {
              setPan(isIndia ? { x: 50, y: 50 } : { x: 0, y: isRegionChennai(activeRegionId) ? -120 : 0 });
              setFullZoom(isIndia ? (isMobile ? 0.88 : 1.0) : (isMobile ? 0.7 : 0.95));
            }}
            className="px-2 py-1 rounded-lg bg-[#050914]/90 backdrop-blur-md border border-white/20 text-[9px] font-display font-bold uppercase text-white/80 hover:text-white shadow-xl cursor-pointer"
          >
            FIT
          </button>
          <button
            type="button"
            aria-label="Zoom in map"
            onClick={() => setFullZoom((z) => Math.min(maxZoom, +(z * 1.28).toFixed(2)))}
            className="w-9 h-9 rounded-xl bg-[#050914]/90 backdrop-blur-md border border-white/25 text-white flex items-center justify-center shadow-xl hover:bg-[#FFE71C] hover:text-black transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
          <div className="px-1.5 py-0.5 rounded-md bg-[#050914]/90 border border-white/15 text-center font-mono text-[10px] font-bold text-[#FFE71C]">
            {fullZoom.toFixed(1)}×
          </div>
          <button
            type="button"
            aria-label="Zoom out map"
            onClick={() => setFullZoom((z) => Math.max(minZoom, +(z * 0.78).toFixed(2)))}
            className="w-9 h-9 rounded-xl bg-[#050914]/90 backdrop-blur-md border border-white/25 text-white flex items-center justify-center shadow-xl hover:bg-[#FFE71C] hover:text-black transition-colors cursor-pointer"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>

        {/* Bottom-Left Sleek Legend */}
        <div
          data-atlas-ui
          className="fixed bottom-4 left-4 z-50 flex flex-wrap items-center gap-x-3 gap-y-1 bg-[#050914]/90 backdrop-blur-md border border-white/15 rounded-xl px-3 py-1.5 text-[10px] font-mono uppercase text-white/80 shadow-xl max-w-[72vw]"
        >
          <span className="inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#38BDF8]" /> Rex / Available
          </span>
          <span className="inline-flex items-center gap-1 text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400" /> Completed
          </span>
          <span className="inline-flex items-center gap-1 text-amber-300">
            <span className="w-2 h-2 rounded-full bg-amber-400" /> Partial
          </span>
          <span className="inline-flex items-center gap-1 text-white/60">
            <span className="w-2 h-2 rounded-full bg-slate-400" /> Unvisited
          </span>
          <span className="text-[#FFE71C] font-bold">
            {wpDist !== null && wpDir
              ? `${activeWaypointLabel ?? "WP"}: ${wpDist}M ${wpDir} (${computedSummary.collected}/500)`
              : `${activeRegion.name} • ${computedSummary.collected}/500`}
          </span>
        </div>
      </div>
    );

    return mounted ? createPortal(fullMapOverlay, document.body) : null;
  }

  // ==========================================================
  // COMPACT CORNER RADAR MINIMAP (Exact Moon World Parity)
  // ==========================================================
  const size = isMobile ? 112 : 196;
  const scale = (isMobile ? 0.52 : 0.96) * zoom;
  const toMap = (wx: number, wz: number) => ({
    x: size / 2 + (wx - playerPos.x) * scale,
    y: size / 2 + (wz - playerPos.z) * scale,
  });
  const wp = activeWaypoint ? toMap(activeWaypoint[0], activeWaypoint[2]) : null;

  return (
    <div className="pointer-events-auto select-none flex flex-col gap-1">
      <div
        className="relative rounded-xl overflow-hidden border-2 border-[#BDD6E6]/45 bg-[#050914]/90 backdrop-blur-sm shadow-[0_8px_28px_rgba(0,0,0,0.75)]"
        style={{ width: size, height: size }}
      >
        <div className="absolute top-1 left-1/2 -translate-x-1/2 z-10 px-1.5 bg-[#050914]/90 border border-[#BDD6E6]/35 rounded text-[9px] font-display font-bold text-[#F4EFE6]">
          N
        </div>
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-10 px-1 bg-[#050914]/80 rounded text-[8px] font-display font-bold text-[#BDD6E6]/80">
          S
        </div>
        <div className="absolute left-1 top-1/2 -translate-y-1/2 z-10 px-1 bg-[#050914]/80 rounded text-[8px] font-display font-bold text-[#BDD6E6]/80">
          W
        </div>
        <div className="absolute right-1 top-1/2 -translate-y-1/2 z-10 px-1 bg-[#050914]/80 rounded text-[8px] font-display font-bold text-[#BDD6E6]/80">
          E
        </div>

        {/* Corner Map Controls */}
        <div className="absolute top-1.5 right-1.5 z-10 flex flex-col gap-1">
          <button
            type="button"
            data-testid="earth-minimap-expand"
            aria-label="Toggle map size"
            onClick={onToggleExpand}
            className="w-6 h-6 rounded bg-[#111726]/90 border border-[#FFE71C]/60 flex items-center justify-center text-[#FFE71C] hover:bg-[#FFE71C] hover:text-black transition-colors cursor-pointer"
          >
            <Maximize2 className="w-3 h-3" />
          </button>
          <button
            type="button"
            aria-label="Zoom in"
            onClick={() => setZoom((z) => Math.min(2.2, +(z + 0.25).toFixed(2)))}
            className="w-6 h-6 rounded bg-[#111726]/90 border border-[#BDD6E6]/30 flex items-center justify-center text-[#BDD6E6] hover:text-[#DE8435] cursor-pointer"
          >
            <Plus className="w-3 h-3" />
          </button>
          <button
            type="button"
            aria-label="Zoom out"
            onClick={() => setZoom((z) => Math.max(0.45, +(z - 0.25).toFixed(2)))}
            className="w-6 h-6 rounded bg-[#111726]/90 border border-[#BDD6E6]/30 flex items-center justify-center text-[#BDD6E6] hover:text-[#DE8435] cursor-pointer"
          >
            <Minus className="w-3 h-3" />
          </button>
        </div>

        <svg width={size} height={size} className="block cursor-pointer" onClick={onToggleExpand}>
          <circle cx={size / 2} cy={size / 2} r={size * 0.24} fill="none" stroke="rgba(148,163,184,0.14)" strokeWidth="1" />
          <circle cx={size / 2} cy={size / 2} r={size * 0.42} fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth="1" />

          {activeRegionId === "tn" ? (
            <>
              <rect
                x={toMap(205, -340).x}
                y={toMap(205, -340).y}
                width={60 * scale}
                height={500 * scale}
                fill="rgba(56,189,248,0.18)"
              />
              <line
                x1={toMap(0, -450).x}
                y1={toMap(0, -450).y}
                x2={toMap(0, 160).x}
                y2={toMap(0, 160).y}
                stroke="#1E293B"
                strokeWidth={Math.max(2, 4 * zoom)}
              />
              {[75, -60, -180, -320].map((rz) => (
                <line
                  key={`mr_${rz}`}
                  x1={toMap(-240, rz).x}
                  y1={toMap(-240, rz).y}
                  x2={toMap(240, rz).x}
                  y2={toMap(240, rz).y}
                  stroke={rz === -60 ? "#78350F" : "#1E293B"}
                  strokeWidth={Math.max(1.8, 3.2 * zoom)}
                />
              ))}
              <line
                x1={toMap(56, -320).x}
                y1={toMap(56, -320).y}
                x2={toMap(56, 85).x}
                y2={toMap(56, 85).y}
                stroke="rgba(56,189,248,0.65)"
                strokeWidth="1.6"
                strokeDasharray="3 2"
              />
              {CHENNAI_METRO_STATIONS.map((ms) => {
                const mpt = toMap(ms.pos[0], ms.pos[2]);
                return (
                  <circle
                    key={`mr_${ms.id}`}
                    cx={mpt.x}
                    cy={mpt.y}
                    r="2.6"
                    fill={ms.lineColor}
                    stroke="#050914"
                    strokeWidth="0.8"
                  />
                );
              })}
              {buildings.map((b) => {
                const pt = toMap(b.pos[0], b.pos[2]);
                const isPinned = pinnedIds.includes(b.id);
                return (
                  <g key={b.id}>
                    <rect
                      x={pt.x - 3}
                      y={pt.y - 3}
                      width="6"
                      height="6"
                      rx="1.5"
                      fill={b.color}
                      stroke={isPinned ? "#F43F5E" : "#050914"}
                      strokeWidth={isPinned ? "1.6" : "0.9"}
                    />
                    {isPinned && (
                      <circle cx={pt.x} cy={pt.y - 5} r="2.2" fill="#F43F5E" stroke="#FFFFFF" strokeWidth="0.6" />
                    )}
                  </g>
                );
              })}
            </>
          ) : (
            <>
              <line
                x1={toMap(0, -180).x}
                y1={toMap(0, -180).y}
                x2={toMap(0, 180).x}
                y2={toMap(0, 180).y}
                stroke="#1E293B"
                strokeWidth={Math.max(2, 3.5 * zoom)}
              />
              <line
                x1={toMap(-180, 0).x}
                y1={toMap(-180, 0).y}
                x2={toMap(180, 0).x}
                y2={toMap(180, 0).y}
                stroke="#1E293B"
                strokeWidth={Math.max(2, 3.5 * zoom)}
              />
              {(() => {
                const lpt = toMap(0, -68);
                return <circle cx={lpt.x} cy={lpt.y} r="4" fill="#FACC15" stroke="#050914" strokeWidth="1" />;
              })()}
            </>
          )}

          {/* Regional 72-site extraction beacons */}
          {regionSites.map((s) => {
            const pt = toMap(s.x, s.z);
            const st = resolveSiteState(s, extractedSiteIds, siteCollectedCounts, visitedSiteIds);
            return (
              <circle
                key={s.id}
                cx={pt.x}
                cy={pt.y}
                r="2.9"
                fill={SITE_STATUS_STYLE[st.status].color}
                stroke="#050914"
                strokeWidth="0.7"
              />
            );
          })}

          {wp && (
            <>
              <line x1={size / 2} y1={size / 2} x2={wp.x} y2={wp.y} stroke="#FBBF24" strokeWidth="1.8" strokeDasharray="4 3" />
              <circle cx={wp.x} cy={wp.y} r="6.5" fill="none" stroke="#FBBF24" strokeWidth="1.5" />
            </>
          )}

          {/* Rotating Player Direction Chevron */}
          <g transform={`translate(${size / 2}, ${size / 2}) rotate(${headingDeg})`}>
            <polygon points="0,-6.5 4.5,5.5 0,2.5 -4.5,5.5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.2" />
          </g>
        </svg>

        <div className="absolute bottom-0 left-0 right-0 bg-[#050914]/90 px-2 py-0.5 text-[8px] sm:text-[9px] font-condensed uppercase tracking-wider text-[#BDD6E6] text-center border-t border-[#BDD6E6]/20 truncate">
          {trackedRegionId
            ? `TRACKING: ${INDIA_REGIONS_36.find((r) => r.id === trackedRegionId)?.name.toUpperCase() ?? trackedRegionId} • ${pinnedIds.length} PINS`
            : wpDist !== null && wpDir
              ? `${activeRegionId.toUpperCase()} • ${districtLabel} • ${wpDist}m ${wpDir}`
              : `${activeRegionId.toUpperCase()} • ${districtLabel} • ${pinnedIds.length} PINS`}
        </div>
      </div>
    </div>
  );
}

function isRegionChennai(regionId: string): boolean {
  return regionId === "tn";
}

export const EarthMinimap = React.memo(EarthMinimapInner);
