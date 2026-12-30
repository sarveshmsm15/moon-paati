"use client";

/**
 * PHASE 13Z — Zero-Asset Web Audio Spatial & Ambient Sound Synthesizer
 * Requires zero external MP3 downloads; handles browser gesture unlock,
 * mute/volume control, looping ambient beds (earth/coastal/hq/lunar), and clean disposal.
 */

export type AmbientZone13Z = "earth" | "coastal" | "hq" | "lunar" | "launch" | "silent";

class Phase13ZAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambOsc: OscillatorNode | null = null;
  private ambGain: GainNode | null = null;
  private muted = false;
  private volume = 0.18;
  private activeZone: AmbientZone13Z = "silent";

  unlock() {
    if (typeof window === "undefined") return;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(m ? 0 : this.volume, this.ctx.currentTime, 0.08);
    }
  }

  setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.08);
    }
  }

  startAmbience(zone: AmbientZone13Z) {
    if (zone === this.activeZone) return;
    this.activeZone = zone;
    this.stopAmbienceNode();
    if (zone === "silent" || !this.ctx || !this.masterGain) return;

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    const freqs: Record<Exclude<AmbientZone13Z, "silent">, number> = {
      earth: 92,
      coastal: 68,
      hq: 110,
      lunar: 54,
      launch: 74,
    };
    osc.type = zone === "hq" ? "sine" : "triangle";
    osc.frequency.value = freqs[zone];
    filter.type = "lowpass";
    filter.frequency.value = zone === "coastal" ? 180 : zone === "hq" ? 260 : 140;
    gain.gain.value = zone === "lunar" ? 0.04 : 0.06;

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start();
    this.ambOsc = osc;
    this.ambGain = gain;
  }

  private lastStepAt = 0;

  playFootstep(env: "earth" | "moon" = "earth", sprinting = false) {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const nowMs = performance.now();
    const minGap = env === "moon" ? 540 : sprinting ? 250 : 380;
    if (nowMs - this.lastStepAt < minGap) return;
    this.lastStepAt = nowMs;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "triangle";
    const base = env === "moon" ? 68 : sprinting ? 132 : 108;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.08);
    g.gain.setValueAtTime(env === "moon" ? 0.09 : 0.12, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  playLanding(env: "earth" | "moon" = "earth") {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(env === "moon" ? 58 : 96, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.16);
    g.gain.setValueAtTime(env === "moon" ? 0.14 : 0.2, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playCue(kind: "collect" | "scan" | "ignition" | "ui") {
    if (this.muted || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.connect(g);
    g.connect(this.masterGain);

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
      this.ambOsc?.stop();
      this.ambOsc?.disconnect();
      this.ambGain?.disconnect();
    } catch {
      // ignore if already stopped
    }
    this.ambOsc = null;
    this.ambGain = null;
  }

  dispose() {
    this.stopAmbienceNode();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

export const PHASE13Z_AUDIO = new Phase13ZAudioEngine();
