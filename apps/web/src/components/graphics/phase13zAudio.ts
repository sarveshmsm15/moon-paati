"use client";

/**
 * PHASE 13Z / 13AB — Zero-Asset Web Audio Spatial & Surface-Aware Sound Synthesizer
 * - Separate buses: master, ambience, sfx, ui
 * - Procedural filtered noise buffer (organic wind, surf, rain, traffic, granular steps)
 * - Surface-specific footsteps (asphalt, concrete, grass, sand, rock, wet, lunar)
 * - Stereo panning helper for nearby moving vehicles & machinery
 * - Telemetry snapshot on window.__MP_AUDIO_13AB__ for automated QA
 */

import type { SurfaceMaterial13AB } from "@moon-paati/game-core";

export type AmbientZone13Z =
  | "earth"
  | "coastal"
  | "mountain"
  | "forest"
  | "hq"
  | "lunar"
  | "launch"
  | "silent";

export interface AudioTelemetry13AB {
  unlocked: boolean;
  muted: boolean;
  activeZone: AmbientZone13Z;
  ambienceActive: boolean;
  lastSurface: SurfaceMaterial13AB;
  lastCue: string | null;
  footstepCount: number;
  jumpCount: number;
  landCount: number;
  cueCount: number;
  contextCount: number;
}

declare global {
  interface Window {
    __MP_AUDIO_13AB__?: AudioTelemetry13AB;
  }
}

class Phase13ZAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private uiBus: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private ambSrc: AudioBufferSourceNode | null = null;
  private ambOsc: OscillatorNode | null = null;
  private ambGain: GainNode | null = null;

  private muted = false;
  private masterVol = 0.28;
  private ambVol = 0.45;
  private sfxVol = 0.85;
  private uiVol = 0.65;
  private activeZone: AmbientZone13Z = "silent";
  private lastSurface: SurfaceMaterial13AB = "asphalt";
  private lastCue: string | null = null;
  private footstepCount = 0;
  private jumpCount = 0;
  private landCount = 0;
  private cueCount = 0;
  private contextCount = 0;
  private lastStepAt = 0;
  private lastRainLevel = 0;

  private syncTelemetry() {
    if (typeof window === "undefined") return;
    window.__MP_AUDIO_13AB__ = {
      unlocked: Boolean(this.ctx && this.ctx.state === "running"),
      muted: this.muted,
      activeZone: this.activeZone,
      ambienceActive: Boolean(this.ambGain),
      lastSurface: this.lastSurface,
      lastCue: this.lastCue,
      footstepCount: this.footstepCount,
      jumpCount: this.jumpCount,
      landCount: this.landCount,
      cueCount: this.cueCount,
      contextCount: this.contextCount,
    };
  }

  unlock() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.contextCount += 1;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.masterVol;
      this.masterGain.connect(this.ctx.destination);

      this.ambBus = this.ctx.createGain();
      this.ambBus.gain.value = this.ambVol;
      this.ambBus.connect(this.masterGain);

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = this.sfxVol;
      this.sfxBus.connect(this.masterGain);

      this.uiBus = this.ctx.createGain();
      this.uiBus.gain.value = this.uiVol;
      this.uiBus.connect(this.masterGain);

      // Build 2s reusable filtered-noise buffer (seeded deterministic pseudo-noise)
      const sr = this.ctx.sampleRate;
      const len = sr * 2;
      const buf = this.ctx.createBuffer(1, len, sr);
      const data = buf.getChannelData(0);
      let s = 20261230;
      let last = 0;
      for (let i = 0; i < len; i++) {
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        const white = (s / 4294967296) * 2 - 1;
        // Soft brown/pink slope for organic air, surf, and granular contact
        last = (last + 0.06 * white) / 1.06;
        data[i] = Math.max(-1, Math.min(1, last * 2.8));
      }
      this.noiseBuf = buf;
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    if (this.activeZone !== "silent" && !this.ambGain) {
      const pendingZone = this.activeZone;
      this.activeZone = "silent";
      this.startAmbience(pendingZone);
    }
    this.syncTelemetry();
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(m ? 0 : this.masterVol, this.ctx.currentTime, 0.06);
    }
    this.syncTelemetry();
  }

  setVolume(v: number) {
    this.masterVol = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.masterVol, this.ctx.currentTime, 0.06);
    }
  }

  setBusVolumes(opts: { ambience?: number; sfx?: number; ui?: number }) {
    if (opts.ambience !== undefined) {
      this.ambVol = Math.max(0, Math.min(1, opts.ambience));
      if (this.ambBus && this.ctx) this.ambBus.gain.setTargetAtTime(this.ambVol, this.ctx.currentTime, 0.06);
    }
    if (opts.sfx !== undefined) {
      this.sfxVol = Math.max(0, Math.min(1, opts.sfx));
      if (this.sfxBus && this.ctx) this.sfxBus.gain.setTargetAtTime(this.sfxVol, this.ctx.currentTime, 0.06);
    }
    if (opts.ui !== undefined) {
      this.uiVol = Math.max(0, Math.min(1, opts.ui));
      if (this.uiBus && this.ctx) this.uiBus.gain.setTargetAtTime(this.uiVol, this.ctx.currentTime, 0.06);
    }
  }

  setRainIntensity(intensity: number) {
    this.lastRainLevel = Math.max(0, Math.min(1, intensity));
    if (this.ambGain && this.ctx && this.activeZone !== "lunar" && this.activeZone !== "silent") {
      const target = 0.14 + this.lastRainLevel * 0.24;
      this.ambGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
    }
  }

  startAmbience(zone: AmbientZone13Z) {
    if (zone === this.activeZone && (zone === "silent" || Boolean(this.ambGain))) return;
    this.activeZone = zone;
    this.stopAmbienceNode();
    this.syncTelemetry();
    if (zone === "silent" || !this.ctx || !this.ambBus) return;

    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();
    filter.type = zone === "hq" ? "bandpass" : "lowpass";

    const filterFreq: Record<Exclude<AmbientZone13Z, "silent">, number> = {
      earth: 320,
      coastal: 460,
      mountain: 520,
      forest: 600,
      hq: 190,
      lunar: 95,
      launch: 240,
    };
    filter.frequency.value = filterFreq[zone];
    gain.gain.value = zone === "lunar" ? 0.045 : 0.14 + this.lastRainLevel * 0.22;

    if (this.noiseBuf && zone !== "hq") {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuf;
      src.loop = true;
      src.playbackRate.value = zone === "coastal" ? 0.65 : zone === "mountain" ? 1.15 : 0.9;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ambBus);
      src.start();
      this.ambSrc = src;
    }

    // Subtle equipment/suit resonance (Moon presents suit-transmitted hum only — NO outdoor air!)
    if (zone === "hq" || zone === "lunar" || zone === "launch") {
      const osc = this.ctx.createOscillator();
      const og = this.ctx.createGain();
      osc.type = zone === "hq" ? "sine" : "triangle";
      osc.frequency.value = zone === "hq" ? 112 : zone === "lunar" ? 56 : 72;
      og.gain.value = zone === "lunar" ? 0.04 : 0.06;
      osc.connect(og);
      og.connect(this.ambBus);
      osc.start();
      this.ambOsc = osc;
    }

    this.ambGain = gain;
    this.syncTelemetry();
  }

  /**
   * Triggers a surface-aware footstep cue (called from real skeletal step phase or movement).
   */
  playFootstep(
    surfaceOrEnv: SurfaceMaterial13AB | "earth" | "moon" = "asphalt",
    sprinting = false
  ) {
    const surface: SurfaceMaterial13AB =
      surfaceOrEnv === "earth" ? "asphalt" : surfaceOrEnv === "moon" ? "lunar" : surfaceOrEnv;
    this.lastSurface = surface;

    const nowMs = typeof performance !== "undefined" ? performance.now() : Date.now();
    const minGap = surface === "lunar" ? 520 : sprinting ? 245 : 360;
    if (nowMs - this.lastStepAt < minGap) return;
    this.lastStepAt = nowMs;
    this.footstepCount += 1;
    this.syncTelemetry();

    if (this.muted || !this.ctx || !this.sfxBus) return;
    const now = this.ctx.currentTime;

    const cfg: Record<SurfaceMaterial13AB, { f0: number; dur: number; noiseFreq: number; nVol: number; tVol: number }> = {
      asphalt: { f0: 118, dur: 0.07, noiseFreq: 950, nVol: 0.14, tVol: 0.14 },
      concrete: { f0: 148, dur: 0.06, noiseFreq: 1450, nVol: 0.18, tVol: 0.16 },
      grass: { f0: 76, dur: 0.09, noiseFreq: 1850, nVol: 0.16, tVol: 0.06 },
      sand: { f0: 66, dur: 0.11, noiseFreq: 1150, nVol: 0.22, tVol: 0.05 },
      rock: { f0: 162, dur: 0.065, noiseFreq: 1650, nVol: 0.2, tVol: 0.15 },
      wet: { f0: 98, dur: 0.095, noiseFreq: 2200, nVol: 0.24, tVol: 0.1 },
      lunar: { f0: 62, dur: 0.12, noiseFreq: 720, nVol: 0.12, tVol: 0.11 },
    };
    const p = cfg[surface];
    const sprintBoost = sprinting ? 1.18 : 1.0;

    // Low body impact
    const osc = this.ctx.createOscillator();
    const og = this.ctx.createGain();
    osc.type = surface === "concrete" || surface === "rock" ? "square" : "triangle";
    osc.frequency.setValueAtTime(p.f0 * sprintBoost, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + p.dur);
    og.gain.setValueAtTime(p.tVol * sprintBoost, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + p.dur + 0.02);
    osc.connect(og);
    og.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + p.dur + 0.03);

    // Filtered granular surface scuff
    if (this.noiseBuf) {
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      const flt = this.ctx.createBiquadFilter();
      flt.type = "bandpass";
      flt.frequency.value = p.noiseFreq * (sprinting ? 1.12 : 1.0);
      flt.Q.value = surface === "wet" ? 1.8 : 1.1;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(p.nVol * sprintBoost, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + p.dur + 0.025);
      n.connect(flt);
      flt.connect(ng);
      ng.connect(this.sfxBus);
      n.start(now, (this.footstepCount * 0.13) % 1.4, p.dur + 0.03);
    }
  }

  playJump(env: "earth" | "moon" = "earth") {
    this.jumpCount += 1;
    this.lastCue = `jump_${env}`;
    this.syncTelemetry();
    if (this.muted || !this.ctx || !this.sfxBus) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(env === "moon" ? 95 : 140, now);
    osc.frequency.exponentialRampToValueAtTime(env === "moon" ? 185 : 240, now + 0.11);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  playLanding(env: "earth" | "moon" = "earth", surface?: SurfaceMaterial13AB) {
    this.landCount += 1;
    const s = surface ?? (env === "moon" ? "lunar" : this.lastSurface);
    this.lastSurface = s;
    this.lastCue = `land_${s}`;
    this.syncTelemetry();
    if (this.muted || !this.ctx || !this.sfxBus) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(s === "lunar" ? 58 : 104, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.16);
    g.gain.setValueAtTime(s === "lunar" ? 0.16 : 0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
    osc.connect(g);
    g.connect(this.sfxBus);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /**
   * Stereo-panned spatial pulse for nearby passing vehicles or machinery.
   */
  playSpatialPulse(pan: number, distanceMeters: number, freq = 110) {
    if (this.muted || !this.ctx || !this.sfxBus || distanceMeters > 36) return;
    const att = Math.max(0, 1 - distanceMeters / 36);
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.06 * att * att, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    if (typeof this.ctx.createStereoPanner === "function") {
      const panner = this.ctx.createStereoPanner();
      panner.pan.value = Math.max(-1, Math.min(1, pan));
      osc.connect(g);
      g.connect(panner);
      panner.connect(this.sfxBus);
    } else {
      osc.connect(g);
      g.connect(this.sfxBus);
    }
    osc.start(now);
    osc.stop(now + 0.24);
  }

  playCue(kind: "collect" | "scan" | "ignition" | "ui") {
    this.cueCount += 1;
    this.lastCue = kind;
    this.syncTelemetry();
    if (this.muted || !this.ctx) return;
    const bus = kind === "ui" ? this.uiBus : this.sfxBus;
    if (!bus) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.connect(g);
    g.connect(bus);

    if (kind === "collect") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);
      g.gain.setValueAtTime(0.22, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.24);
    } else if (kind === "scan") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.2);
      g.gain.setValueAtTime(0.16, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.27);
    } else if (kind === "ignition") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(62, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.55);
      g.gain.setValueAtTime(0.28, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      osc.start(now);
      osc.stop(now + 0.62);
    } else {
      osc.type = "sine";
      osc.frequency.setValueAtTime(640, now);
      g.gain.setValueAtTime(0.08, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.09);
    }
  }

  private stopAmbienceNode() {
    try {
      this.ambSrc?.stop();
      this.ambSrc?.disconnect();
    } catch {}
    try {
      this.ambOsc?.stop();
      this.ambOsc?.disconnect();
    } catch {}
    try {
      this.ambGain?.disconnect();
    } catch {}
    this.ambSrc = null;
    this.ambOsc = null;
    this.ambGain = null;
  }

  dispose() {
    this.stopAmbienceNode();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.ambBus = null;
      this.sfxBus = null;
      this.uiBus = null;
      this.noiseBuf = null;
    }
    this.syncTelemetry();
  }
}

export const PHASE13Z_AUDIO = new Phase13ZAudioEngine();
