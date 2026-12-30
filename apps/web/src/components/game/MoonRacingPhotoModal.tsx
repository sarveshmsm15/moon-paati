"use client";

import React, { useState } from "react";
import { Camera, Flag, Image as ImageIcon, LayoutGrid, Plane, Star, Trash2, X } from "lucide-react";
import {
  DISCOVERY_BOARD_ITEMS,
  FLIGHT_CHALLENGES,
  ROVER_TRACKS,
  type MoonBatch37State,
} from "@moon-paati/game-core";

interface MoonRacingPhotoModalProps {
  open: boolean;
  state: MoonBatch37State;
  onRecordRoverLap: (trackId: string, timeSec: number) => void;
  onCompleteFlight: (id: string) => void;
  onUpdateCamera: (zoomMm: number, exposureEv: number, framingGrid: boolean) => void;
  onCapturePhoto: (title: string, location: string, tag: string) => void;
  onToggleFavorite: (photoId: string) => void;
  onDeletePhoto: (photoId: string) => void;
  onPinEvidence: (evidenceId: string) => void;
  onClose: () => void;
}

type Batch37Tab = "rover" | "flight" | "camera" | "gallery" | "board";

export function MoonRacingPhotoModal({
  open,
  state,
  onRecordRoverLap,
  onCompleteFlight,
  onUpdateCamera,
  onCapturePhoto,
  onToggleFavorite,
  onDeletePhoto,
  onPinEvidence,
  onClose,
}: MoonRacingPhotoModalProps) {
  const [tab, setTab] = useState<Batch37Tab>("rover");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="moon-racing-photo-modal"
        className="w-full max-w-lg max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#EC4899]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <div>
            <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#F472B6]">
              Racing, Flight, Photography &amp; Board (Phases 181–185)
            </h3>
            <p className="text-[10px] font-mono text-[#BDD6E6]/75">
              Photos: {state.photos.length} • Flight Clear: {state.completedFlightIds.length}/
              {FLIGHT_CHALLENGES.length} • Evidence: {state.pinnedEvidenceIds.length}/{DISCOVERY_BOARD_ITEMS.length}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close Racing & Gallery"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 px-4 pt-3 shrink-0">
          {(
            [
              { id: "rover", label: "Rover Race" },
              { id: "flight", label: "Flight" },
              { id: "camera", label: "Camera" },
              { id: "gallery", label: "Gallery" },
              { id: "board", label: "Board" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wide cursor-pointer transition ${
                tab === t.id
                  ? "bg-[#EC4899] text-white"
                  : "bg-[#111726] text-[#BDD6E6] hover:bg-white/10"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2.5 text-xs">
          {tab === "rover" &&
            ROVER_TRACKS.map((trk) => {
              const best = state.roverBestTimes[trk.id];
              return (
                <div
                  key={trk.id}
                  className="p-3 rounded-xl bg-[#111726] border border-pink-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Flag className="w-3.5 h-3.5 text-pink-400" /> {trk.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      Par: {trk.parTimeSec}s • {trk.surface} • Best: {best ? `${best}s` : "--"}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRecordRoverLap(trk.id, trk.parTimeSec - 2.4)}
                    className="px-2.5 py-1.5 rounded-lg bg-pink-500 text-white text-[10px] font-bold uppercase cursor-pointer"
                  >
                    Run Lap
                  </button>
                </div>
              );
            })}

          {tab === "flight" &&
            FLIGHT_CHALLENGES.map((fc) => {
              const cleared = state.completedFlightIds.includes(fc.id);
              return (
                <div
                  key={fc.id}
                  className="p-3 rounded-xl bg-[#111726] border border-sky-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <Plane className="w-3.5 h-3.5 text-sky-400" /> {fc.name}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">
                      {fc.discipline} • Target: {fc.targetScore}%
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={cleared}
                    onClick={() => onCompleteFlight(fc.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      cleared ? "bg-emerald-500/20 text-emerald-300" : "bg-sky-400 text-black"
                    }`}
                  >
                    {cleared ? "Mastered ✓" : "Launch Trial"}
                  </button>
                </div>
              );
            })}

          {tab === "camera" && (
            <div className="p-3 rounded-xl bg-[#111726] border border-amber-400/25 space-y-2.5">
              <div className="font-bold text-white flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-amber-400" /> Expedition Camera Controls
              </div>
              <div className="text-[11px] font-mono text-[#BDD6E6]">
                Zoom: {state.cameraZoomMm}mm • Exposure: {state.cameraExposureEv >= 0 ? "+" : ""}
                {state.cameraExposureEv} EV • Grid: {state.framingGrid ? "ON" : "OFF"}
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => onUpdateCamera(85, 0.5, !state.framingGrid)}
                  className="px-2.5 py-1.5 rounded-lg bg-sky-400 text-black text-[10px] font-bold uppercase cursor-pointer"
                >
                  85mm Telephoto
                </button>
                <button
                  type="button"
                  onClick={() => onCapturePhoto("Shackleton Rim Panorama", "South Pole", "Geological Survey")}
                  className="px-2.5 py-1.5 rounded-lg bg-amber-400 text-black text-[10px] font-bold uppercase cursor-pointer"
                >
                  Capture Photo
                </button>
              </div>
            </div>
          )}

          {tab === "gallery" &&
            state.photos.map((ph) => (
              <div
                key={ph.id}
                className="p-3 rounded-xl bg-[#111726] border border-white/10 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-pink-400" /> {ph.title}
                  </div>
                  <div className="text-[10px] text-[#BDD6E6]/70">
                    {ph.location} • {ph.discoveryTag} ({ph.zoomMm}mm)
                  </div>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    aria-label={`Favorite ${ph.title}`}
                    onClick={() => onToggleFavorite(ph.id)}
                    className={`p-1.5 rounded-lg cursor-pointer ${
                      ph.favorite ? "bg-amber-400 text-black" : "bg-white/10 text-[#BDD6E6]"
                    }`}
                  >
                    <Star className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${ph.title}`}
                    onClick={() => onDeletePhoto(ph.id)}
                    className="p-1.5 rounded-lg bg-rose-500/20 text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}

          {tab === "board" &&
            DISCOVERY_BOARD_ITEMS.map((item) => {
              const pinned = state.pinnedEvidenceIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="p-3 rounded-xl bg-[#111726] border border-emerald-400/25 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <LayoutGrid className="w-3.5 h-3.5 text-emerald-400" /> {item.evidence}
                    </div>
                    <div className="text-[10px] text-[#BDD6E6]/75">Location: {item.location}</div>
                  </div>
                  <button
                    type="button"
                    disabled={pinned}
                    onClick={() => onPinEvidence(item.id)}
                    className={`px-2.5 py-1.5 rounded-lg text-[10px] font-bold uppercase cursor-pointer ${
                      pinned ? "bg-emerald-500/20 text-emerald-300" : "bg-emerald-400 text-black"
                    }`}
                  >
                    {pinned ? "Pinned ✓" : "Pin"}
                  </button>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
