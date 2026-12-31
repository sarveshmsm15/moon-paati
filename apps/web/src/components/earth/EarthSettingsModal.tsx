"use client";

import React, { useEffect, useState } from "react";
import { Camera, Gamepad2, Monitor, Settings, Volume2, VolumeX, X } from "lucide-react";
import {
  DEFAULT_EXTENDED_CAMERA_PREFS,
  type AudioPreferences,
  type CameraFollowMode,
  type CameraSmoothingPreset,
  type EffectQuality,
  type ExtendedCameraPrefs,
  type WeatherType,
} from "@moon-paati/game-core";
import { DEFAULT_EARTH_HUD_SETTINGS, type EarthHudSettings } from "./earthSettings";
import { EARTH_VOICE_ENGINE, type EarthCharacterVoiceId, type VoiceEngineHUDState } from "@/lib/earthVoiceSystem";

interface EarthSettingsModalProps {
  open: boolean;
  initialTab?: "controls" | "camera" | "graphics" | "audio";
  hudSettings: EarthHudSettings;
  cameraPrefs: ExtendedCameraPrefs;
  audioPrefs: AudioPreferences;
  onSaveHudSettings: (next: EarthHudSettings) => void;
  onChangeCameraPrefs: (next: ExtendedCameraPrefs) => void;
  onResetCamera: () => void;
  onChangeAudioPrefs: (next: AudioPreferences) => void;
  onClose: () => void;
}

export function EarthSettingsModal({
  open,
  initialTab = "controls",
  hudSettings,
  cameraPrefs,
  audioPrefs,
  onSaveHudSettings,
  onChangeCameraPrefs,
  onResetCamera,
  onChangeAudioPrefs,
  onClose,
}: EarthSettingsModalProps) {
  const [tab, setTab] = useState<"controls" | "camera" | "graphics" | "audio">(initialTab);
  const [draftHud, setDraftHud] = useState<EarthHudSettings>(hudSettings);
  const [voiceHud, setVoiceHud] = useState<VoiceEngineHUDState | null>(null);

  useEffect(() => {
    return EARTH_VOICE_ENGINE.subscribe((s) => setVoiceHud(s));
  }, []);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        data-testid="earth-settings-modal"
        className="w-full max-w-md max-h-[88svh] flex flex-col bg-[#070B14] border-2 border-[#38BDF8]/60 rounded-2xl shadow-2xl text-[#F4EFE6] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/15 px-4 py-3 shrink-0">
          <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#38BDF8] flex items-center gap-2">
            <Settings className="w-4 h-4" /> Earth World Settings
          </h3>
          <button
            type="button"
            aria-label="Close Settings"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/10 text-[#BDD6E6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-4 gap-1 px-4 pt-3 pb-2 border-b border-white/10 shrink-0">
          {[
            { id: "controls" as const, label: "Controls", Icon: Gamepad2 },
            { id: "camera" as const, label: "Camera", Icon: Camera },
            { id: "graphics" as const, label: "Graphics", Icon: Monitor },
            { id: "audio" as const, label: "Audio", Icon: Volume2 },
          ].map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`flex items-center justify-center gap-1 py-1.5 rounded-lg text-[10px] font-display font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                tab === id
                  ? "bg-[#38BDF8] text-black"
                  : "bg-[#111726] text-[#BDD6E6]/75 hover:bg-white/10"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="space-y-3.5 text-xs overflow-y-auto flex-1 px-4 py-3">
          {tab === "controls" && (
            <>
              <div>
                <p className="text-[10px] font-display uppercase tracking-wider text-[#FBBF24] mb-1.5">
                  Mobile Joystick &amp; Action Alignment
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDraftHud((s) => ({ ...s, joystickSide: "left" }))}
                    className={`px-2.5 py-2 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                      draftHud.joystickSide === "left"
                        ? "bg-[#38BDF8]/20 border-[#38BDF8] text-white"
                        : "bg-[#111726] border-white/15 text-[#BDD6E6]/70"
                    }`}
                  >
                    Joystick Left / Actions Right
                  </button>
                  <button
                    type="button"
                    onClick={() => setDraftHud((s) => ({ ...s, joystickSide: "right" }))}
                    className={`px-2.5 py-2 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                      draftHud.joystickSide === "right"
                        ? "bg-[#38BDF8]/20 border-[#38BDF8] text-white"
                        : "bg-[#111726] border-white/15 text-[#BDD6E6]/70"
                    }`}
                  >
                    Actions Left / Joystick Right
                  </button>
                </div>
              </div>

              <div>
                <p className="text-[10px] font-display uppercase tracking-wider text-[#FBBF24] mb-1.5">
                  Mobile Button Size
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(["compact", "standard", "large"] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setDraftHud((s) => ({ ...s, controlScale: sz }))}
                      className={`px-2 py-1.5 rounded-lg border text-[11px] capitalize font-semibold cursor-pointer ${
                        draftHud.controlScale === sz
                          ? "bg-[#FFD400]/20 border-[#FFD400] text-[#FFD400]"
                          : "bg-[#111726] border-white/15 text-[#BDD6E6]/70"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[10px] font-display uppercase tracking-wider text-[#FBBF24] mb-1">
                  Rex Walk Speed ({draftHud.walkSpeedMult.toFixed(1)}×)
                </p>
                <input
                  type="range"
                  min={0.6}
                  max={2.0}
                  step={0.1}
                  value={draftHud.walkSpeedMult}
                  onChange={(e) => setDraftHud((s) => ({ ...s, walkSpeedMult: Number(e.target.value) }))}
                  className="w-full accent-[#38BDF8]"
                />
              </div>

              <div>
                <p className="text-[10px] font-display uppercase tracking-wider text-[#FBBF24] mb-1">
                  Mobile Button Scale ({draftHud.buttonScalePct}%)
                </p>
                <input
                  type="range"
                  min={70}
                  max={140}
                  step={5}
                  value={draftHud.buttonScalePct}
                  onChange={(e) => setDraftHud((s) => ({ ...s, buttonScalePct: Number(e.target.value) }))}
                  className="w-full accent-[#facc15]"
                />
              </div>

              <div>
                <p className="text-[10px] font-display uppercase tracking-wider text-[#FBBF24] mb-1.5">
                  Touch Joystick (Phone &amp; Tablet)
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(["auto", "on", "off"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setDraftHud((s) => ({ ...s, touchControlsMode: m }))}
                      className={`px-2 py-1.5 rounded-lg border text-[11px] capitalize font-semibold cursor-pointer ${
                        draftHud.touchControlsMode === m
                          ? "bg-[#22C55E]/20 border-[#22C55E] text-[#4ADE80]"
                          : "bg-[#111726] border-white/15 text-[#BDD6E6]/70"
                      }`}
                    >
                      {m === "auto" ? "Auto" : m === "on" ? "Always On" : "Off"}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === "camera" && (
            <>
              <label className="block space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-[#FBBF24] font-display uppercase tracking-wider text-[10px]">
                    360° Look Sensitivity
                  </span>
                  <span className="font-mono">{cameraPrefs.sensitivity.toFixed(1)}×</span>
                </div>
                <input
                  type="range"
                  min={0.4}
                  max={2.0}
                  step={0.1}
                  value={cameraPrefs.sensitivity}
                  onChange={(e) => onChangeCameraPrefs({ ...cameraPrefs, sensitivity: Number(e.target.value) })}
                  className="w-full accent-[#38BDF8]"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-[#FBBF24] font-display uppercase tracking-wider text-[10px]">
                    Camera Distance
                  </span>
                  <span className="font-mono">{cameraPrefs.distance.toFixed(1)}m</span>
                </div>
                <input
                  type="range"
                  min={5.5}
                  max={14.0}
                  step={0.5}
                  value={cameraPrefs.distance}
                  onChange={(e) => onChangeCameraPrefs({ ...cameraPrefs, distance: Number(e.target.value) })}
                  className="w-full accent-[#38BDF8]"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-[#FBBF24] font-display uppercase tracking-wider text-[10px]">
                    Camera Height
                  </span>
                  <span className="font-mono">{cameraPrefs.height.toFixed(1)}m</span>
                </div>
                <input
                  type="range"
                  min={2.4}
                  max={6.5}
                  step={0.2}
                  value={cameraPrefs.height}
                  onChange={(e) => onChangeCameraPrefs({ ...cameraPrefs, height: Number(e.target.value) })}
                  className="w-full accent-[#38BDF8]"
                />
              </label>

              <div>
                <p className="text-[10px] font-display uppercase tracking-wider text-[#FBBF24] mb-1.5">
                  Smoothing
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(["low", "normal", "high"] as CameraSmoothingPreset[]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => onChangeCameraPrefs({ ...cameraPrefs, smoothing: s })}
                      className={`px-2 py-1.5 rounded-lg border text-[11px] uppercase font-semibold cursor-pointer ${
                        cameraPrefs.smoothing === s
                          ? "bg-[#38BDF8]/20 border-[#38BDF8] text-white"
                          : "bg-[#111726] border-white/15 text-[#BDD6E6]/70"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[10px] font-display uppercase tracking-wider text-[#FBBF24] mb-1.5">
                  Follow Mode
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(["standard", "soft"] as CameraFollowMode[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => onChangeCameraPrefs({ ...cameraPrefs, followMode: m })}
                      className={`px-2 py-1.5 rounded-lg border text-[11px] uppercase font-semibold cursor-pointer ${
                        cameraPrefs.followMode === m
                          ? "bg-[#38BDF8]/20 border-[#38BDF8] text-white"
                          : "bg-[#111726] border-white/15 text-[#BDD6E6]/70"
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onChangeCameraPrefs({ ...cameraPrefs, invertY: !cameraPrefs.invertY })}
                  className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer ${
                    cameraPrefs.invertY
                      ? "bg-[#FFD400]/20 border-[#FFD400] text-[#FFD400]"
                      : "bg-[#111726] border-white/15 text-[#BDD6E6]/75"
                  }`}
                >
                  Invert Y {cameraPrefs.invertY ? "ON" : "OFF"}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeCameraPrefs({ ...cameraPrefs, invertX: !cameraPrefs.invertX })}
                  className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer ${
                    cameraPrefs.invertX
                      ? "bg-[#FFD400]/20 border-[#FFD400] text-[#FFD400]"
                      : "bg-[#111726] border-white/15 text-[#BDD6E6]/75"
                  }`}
                >
                  Invert X {cameraPrefs.invertX ? "ON" : "OFF"}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeCameraPrefs({ ...cameraPrefs, collisionEnabled: !cameraPrefs.collisionEnabled })}
                  className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold cursor-pointer ${
                    cameraPrefs.collisionEnabled
                      ? "bg-[#22C55E]/20 border-[#22C55E] text-[#4ADE80]"
                      : "bg-[#111726] border-white/15 text-[#BDD6E6]/75"
                  }`}
                >
                  Collision {cameraPrefs.collisionEnabled ? "ON" : "OFF"}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  onChangeCameraPrefs(DEFAULT_EXTENDED_CAMERA_PREFS);
                  onResetCamera();
                }}
                className="w-full py-2 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-bold uppercase tracking-wider cursor-pointer"
              >
                Reset Camera Defaults
              </button>
            </>
          )}

          {tab === "graphics" && (
            <>
              <div>
                <p className="text-[10px] font-display uppercase tracking-wider text-[#FBBF24] mb-1.5">
                  Render &amp; Shadow Quality
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(["low", "medium", "high"] as EffectQuality[]).map((q) => (
                    <button
                      key={q}
                      type="button"
                      onClick={() => setDraftHud((s) => ({ ...s, graphicsQuality: q }))}
                      className={`px-2 py-2 rounded-lg border text-[11px] uppercase font-semibold cursor-pointer ${
                        draftHud.graphicsQuality === q
                          ? "bg-[#22C55E]/20 border-[#22C55E] text-[#4ADE80]"
                          : "bg-[#111726] border-white/15 text-[#BDD6E6]/70"
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[10px] font-display uppercase tracking-wider text-[#FBBF24] mb-1.5">
                  Time of Day
                </p>
                <div className="grid grid-cols-5 gap-1.5">
                  {(["auto", "morning", "noon", "evening", "night"] as const).map((tm) => (
                    <button
                      key={tm}
                      type="button"
                      onClick={() => setDraftHud((s) => ({ ...s, timeMode: tm }))}
                      className={`px-1.5 py-1.5 rounded-lg border text-[10px] capitalize font-semibold cursor-pointer ${
                        draftHud.timeMode === tm
                          ? "bg-[#38BDF8]/20 border-[#38BDF8] text-white"
                          : "bg-[#111726] border-white/15 text-[#BDD6E6]/70"
                      }`}
                    >
                      {tm}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[10px] font-display uppercase tracking-wider text-[#FBBF24] mb-1.5">
                  Weather
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    ["clear", "Clear Sky"],
                    ["light_rain", "Light Rain"],
                    ["heavy_rain", "Monsoon Rain"],
                    ["thunderstorm", "Thunderstorm"],
                  ] as const).map(([wt, lbl]) => (
                    <button
                      key={wt}
                      type="button"
                      onClick={() => setDraftHud((s) => ({ ...s, weatherMode: wt as WeatherType }))}
                      className={`px-2 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer ${
                        draftHud.weatherMode === wt
                          ? "bg-[#38BDF8]/20 border-[#38BDF8] text-white"
                          : "bg-[#111726] border-white/15 text-[#BDD6E6]/70"
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === "audio" && (
            <>
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#111726] border border-white/15">
                <div>
                  <div className="font-bold text-xs text-white">World &amp; Ambience Audio</div>
                  <div className="text-[10px] text-[#BDD6E6]/70">Procedural Earth biome &amp; city soundscape</div>
                </div>
                <button
                  type="button"
                  onClick={() => onChangeAudioPrefs({ ...audioPrefs, muted: !audioPrefs.muted })}
                  className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer ${
                    audioPrefs.muted
                      ? "bg-[#EF4444]/20 border-[#EF4444] text-[#FCA5A5]"
                      : "bg-[#22C55E]/20 border-[#22C55E] text-[#4ADE80]"
                  }`}
                >
                  {audioPrefs.muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  {audioPrefs.muted ? "Muted" : "Active"}
                </button>
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-[#FBBF24] font-display uppercase tracking-wider text-[10px]">
                    Master Volume
                  </span>
                  <span className="font-mono">{Math.round(audioPrefs.masterVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={audioPrefs.masterVolume}
                  onChange={(e) => onChangeAudioPrefs({ ...audioPrefs, masterVolume: Number(e.target.value) })}
                  className="w-full accent-[#38BDF8]"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-[#FBBF24] font-display uppercase tracking-wider text-[10px]">
                    Ambience &amp; Environment
                  </span>
                  <span className="font-mono">{Math.round(audioPrefs.environmentVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={audioPrefs.environmentVolume}
                  onChange={(e) => onChangeAudioPrefs({ ...audioPrefs, environmentVolume: Number(e.target.value) })}
                  className="w-full accent-[#a855f7]"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-[#FBBF24] font-display uppercase tracking-wider text-[10px]">
                    SFX &amp; Footsteps
                  </span>
                  <span className="font-mono">{Math.round(audioPrefs.effectsVolume * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={audioPrefs.effectsVolume}
                  onChange={(e) => onChangeAudioPrefs({ ...audioPrefs, effectsVolume: Number(e.target.value) })}
                  className="w-full accent-[#facc15]"
                />
              </label>

              {voiceHud && (
                <div
                  data-testid="voice-communication-settings"
                  className="rounded-xl bg-[#071122] border border-sky-400/30 p-3 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-xs text-sky-300">Voice &amp; Communication</div>
                      <div className="text-[10px] text-white/60">
                        Speech API: {voiceHud.voiceAvailability.toUpperCase()} • Status: {voiceHud.lastSpeechStatus.toUpperCase()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => EARTH_VOICE_ENGINE.repeatLastImportant()}
                      className="px-2.5 py-1 rounded-full bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/40 text-[10px] font-bold text-sky-200 cursor-pointer"
                    >
                      Repeat Last
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        const next = !voiceHud.settings.voiceFeedbackEnabled;
                        EARTH_VOICE_ENGINE.updateSettings({ voiceFeedbackEnabled: next });
                        EARTH_VOICE_ENGINE.dispatchCommand("system.toggle_voice", {
                          settingLabel: next ? "enabled" : "muted",
                        });
                      }}
                      className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border cursor-pointer ${
                        voiceHud.settings.voiceFeedbackEnabled
                          ? "bg-emerald-500/20 border-emerald-400/60 text-emerald-200"
                          : "bg-red-500/20 border-red-400/50 text-red-200"
                      }`}
                    >
                      Voice: {voiceHud.settings.voiceFeedbackEnabled ? "ON" : "OFF"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        EARTH_VOICE_ENGINE.updateSettings({
                          subtitlesEnabled: !voiceHud.settings.subtitlesEnabled,
                        })
                      }
                      className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border cursor-pointer ${
                        voiceHud.settings.subtitlesEnabled
                          ? "bg-sky-500/20 border-sky-400/60 text-sky-200"
                          : "bg-white/5 border-white/15 text-white/60"
                      }`}
                    >
                      Subtitles: {voiceHud.settings.subtitlesEnabled ? "ON" : "OFF"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        EARTH_VOICE_ENGINE.updateSettings({
                          ambientMuted: !voiceHud.settings.ambientMuted,
                        })
                      }
                      className={`py-1.5 px-2 rounded-lg text-[10px] font-bold border cursor-pointer ${
                        voiceHud.settings.ambientMuted
                          ? "bg-amber-500/20 border-amber-400/60 text-amber-200"
                          : "bg-white/5 border-white/15 text-white/80"
                      }`}
                    >
                      Ambient: {voiceHud.settings.ambientMuted ? "MUTED" : "ON"}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        EARTH_VOICE_ENGINE.updateSettings({
                          language: voiceHud.settings.language === "en" ? "ta" : "en",
                        })
                      }
                      className="py-1.5 px-2 rounded-lg text-[10px] font-bold border bg-indigo-500/20 border-indigo-400/60 text-indigo-200 cursor-pointer"
                    >
                      Lang: {voiceHud.settings.language.toUpperCase()}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <label className="block rounded-lg bg-white/5 p-2 space-y-1">
                      <div className="flex justify-between text-[10px] text-white/80">
                        <span>Master Voice</span>
                        <span className="font-mono">{Math.round(voiceHud.settings.masterVoiceVolume * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={voiceHud.settings.masterVoiceVolume}
                        onChange={(e) => EARTH_VOICE_ENGINE.updateSettings({ masterVoiceVolume: Number(e.target.value) })}
                        className="w-full accent-sky-400"
                      />
                    </label>
                    <label className="block rounded-lg bg-white/5 p-2 space-y-1">
                      <div className="flex justify-between text-[10px] text-white/80">
                        <span>Dialogue / Command Vol</span>
                        <span className="font-mono">{Math.round(voiceHud.settings.commandVolume * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={voiceHud.settings.commandVolume}
                        onChange={(e) =>
                          EARTH_VOICE_ENGINE.updateSettings({
                            commandVolume: Number(e.target.value),
                            dialogueVolume: Number(e.target.value),
                          })
                        }
                        className="w-full accent-sky-400"
                      />
                    </label>
                    <label className="block rounded-lg bg-white/5 p-2 space-y-1 sm:col-span-2">
                      <div className="flex justify-between text-[10px] text-white/80">
                        <span>Dialogue Speed</span>
                        <span className="font-mono">{voiceHud.settings.dialogueSpeed.toFixed(2)}x</span>
                      </div>
                      <input
                        type="range"
                        min={0.8}
                        max={1.25}
                        step={0.05}
                        value={voiceHud.settings.dialogueSpeed}
                        onChange={(e) => EARTH_VOICE_ENGINE.updateSettings({ dialogueSpeed: Number(e.target.value) })}
                        className="w-full accent-sky-400"
                      />
                    </label>
                  </div>

                  <div className="space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-white/70">
                      Preview Character Voices
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(["rex", "losh", "mitu", "gautham", "command"] as EarthCharacterVoiceId[]).map((cid) => (
                        <button
                          key={cid}
                          type="button"
                          onClick={() => EARTH_VOICE_ENGINE.previewCharacterVoice(cid)}
                          className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[10px] font-bold uppercase text-white cursor-pointer"
                        >
                          ▶ {cid}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-t border-white/10 shrink-0 bg-[#070B14]">
          <button
            type="button"
            onClick={() => setDraftHud(DEFAULT_EARTH_HUD_SETTINGS)}
            className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] font-semibold text-[#BDD6E6] cursor-pointer"
          >
            Reset Defaults
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg bg-white/10 text-xs font-semibold text-[#BDD6E6] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              data-testid="save-earth-settings-btn"
              onClick={() => {
                onSaveHudSettings(draftHud);
                onClose();
              }}
              className="px-4 py-1.5 rounded-lg bg-[#22C55E] hover:bg-[#16A34A] text-xs font-display font-bold uppercase text-white shadow-lg cursor-pointer"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
