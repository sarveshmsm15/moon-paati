/**
 * Procedural Web Audio API City Ambience Engine (zero external copyrighted audio files).
 * Respects browser autoplay rules: AudioContext starts only after user gesture.
 */

import {
  DEFAULT_AUDIO_PREFERENCES,
  type AmbienceZone,
  type AudioPreferences,
} from "@moon-paati/game-core";

class CityAmbienceEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private trafficGain: GainNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private driveOsc: OscillatorNode | null = null;
  private driveGain: GainNode | null = null;
  private lastHornAt = 0;
  private prefs: AudioPreferences = { ...DEFAULT_AUDIO_PREFERENCES };
  private unlocked = false;
  private initialized = false;

  public unlock() {
    if (typeof window === "undefined") return;
    this.unlocked = true;
    this.ensureGraph();
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  private ensureGraph() {
    if (this.initialized || !this.unlocked || typeof window === "undefined") return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    this.masterGain = master;

    // Shared 2s white-noise buffer for rain & distant traffic bed
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // Rain node (bandpass hiss)
    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = buf;
    rainSrc.loop = true;
    const rainFilter = ctx.createBiquadFilter();
    rainFilter.type = "bandpass";
    rainFilter.frequency.value = 1800;
    rainFilter.Q.value = 0.7;
    const rainGain = ctx.createGain();
    rainGain.gain.value = 0;
    rainSrc.connect(rainFilter);
    rainFilter.connect(rainGain);
    rainGain.connect(master);
    rainSrc.start();
    this.rainFilter = rainFilter;
    this.rainGain = rainGain;

    // Traffic / city bed node (low-pass rumble)
    const trafSrc = ctx.createBufferSource();
    trafSrc.buffer = buf;
    trafSrc.loop = true;
    const trafFilter = ctx.createBiquadFilter();
    trafFilter.type = "lowpass";
    trafFilter.frequency.value = 260;
    const trafGain = ctx.createGain();
    trafGain.gain.value = 0;
    trafSrc.connect(trafFilter);
    trafFilter.connect(trafGain);
    trafGain.connect(master);
    trafSrc.start();
    this.trafficGain = trafGain;

    // Futuristic EV Roadster drive hum (silent unless Rex & LOSH are driving)
    const driveOsc = ctx.createOscillator();
    driveOsc.type = "triangle";
    driveOsc.frequency.value = 68;
    const driveFilter = ctx.createBiquadFilter();
    driveFilter.type = "lowpass";
    driveFilter.frequency.value = 210;
    const driveGain = ctx.createGain();
    driveGain.gain.value = 0;
    driveOsc.connect(driveFilter);
    driveFilter.connect(driveGain);
    driveGain.connect(master);
    driveOsc.start();
    this.driveOsc = driveOsc;
    this.driveGain = driveGain;

    this.initialized = true;
  }

  public setPreferences(next: AudioPreferences) {
    this.prefs = { ...next };
  }

  public update(params: {
    zone: AmbienceZone;
    rainIntensity: number;
    trafficDensity: number;
    indoors: boolean;
  }) {
    if (!this.ctx || !this.masterGain || !this.rainGain || !this.trafficGain || !this.rainFilter) {
      return;
    }
    const now = this.ctx.currentTime;
    const envLevel = this.prefs.muted ? 0 : this.prefs.masterVolume * this.prefs.environmentVolume;
    this.masterGain.gain.setTargetAtTime(envLevel, now, 0.25);

    const indoorScale = params.indoors ? 0.3 : 1.0;
    const targetRain = Math.max(0, Math.min(1, params.rainIntensity)) * 0.22 * indoorScale;
    this.rainGain.gain.setTargetAtTime(targetRain, now, 0.3);
    this.rainFilter.frequency.setTargetAtTime(params.indoors ? 650 : 1850, now, 0.35);

    let zoneMult = 0.06;
    if (params.zone === "main_road") zoneMult = 0.14;
    else if (params.zone === "commercial" || params.zone === "railway") zoneMult = 0.11;
    else if (params.zone === "beach") zoneMult = 0.1;
    else if (params.zone === "school" || params.zone === "mall") zoneMult = 0.04;
    const targetTraffic = zoneMult * params.trafficDensity * indoorScale;
    this.trafficGain.gain.setTargetAtTime(targetTraffic, now, 0.35);
  }

  public playThunder() {
    if (!this.ctx || !this.masterGain || this.prefs.muted) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(62, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 1.6);
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 140;
    const peak = 0.16 * this.prefs.effectsVolume;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.9);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 2.0);
  }

  public setDrivingHum(active: boolean, speedNorm = 0) {
    if (!this.ctx || !this.driveOsc || !this.driveGain) return;
    const now = this.ctx.currentTime;
    const clamped = Math.max(0, Math.min(1, speedNorm));
    const gain = !active || this.prefs.muted ? 0 : (0.04 + clamped * 0.055) * this.prefs.effectsVolume;
    const freq = 64 + clamped * 68;
    this.driveGain.gain.setTargetAtTime(gain, now, 0.12);
    this.driveOsc.frequency.setTargetAtTime(freq, now, 0.12);
  }

  public playSoftHorn() {
    if (!this.ctx || !this.masterGain || this.prefs.muted) return;
    const wallNow = Date.now();
    if (wallNow - this.lastHornAt < 4500) return;
    this.lastHornAt = wallNow;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(370, now);
    const peak = 0.05 * this.prefs.effectsVolume;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public dispose() {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.initialized = false;
      this.masterGain = null;
      this.rainGain = null;
      this.trafficGain = null;
      this.rainFilter = null;
      this.driveOsc = null;
      this.driveGain = null;
    }
  }
}

export const cityAmbience = new CityAmbienceEngine();
