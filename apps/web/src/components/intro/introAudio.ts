"use client";

/**
 * PHASE 13AC — Original Procedural Cinematic Intro Sound Design
 * - Zero external unlicensed files (synthesized via Web Audio API)
 * - Strictly restrained, luxury film-opening palette (soft low impact, silky metallic sweep,
 *   warm atmospheric chord swell, harmonic title chime, subtle loading air, clean exit rise)
 * - Respects browser autoplay rules and mute state; disposes cleanly on exit.
 */

export type IntroSoundCue =
  | "impact"
  | "studio"
  | "moon"
  | "title"
  | "ready"
  | "enter";

export interface IntroAudioTelemetry {
  unlocked: boolean;
  muted: boolean;
  firedCues: IntroSoundCue[];
  contextCount: number;
}

declare global {
  interface Window {
    __MP_INTRO_AUDIO_13AC__?: IntroAudioTelemetry;
  }
}

class IntroCinematicAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private bedSrc: AudioBufferSourceNode | null = null;
  private bedGain: GainNode | null = null;
  private muted = false;
  private volume = 0.36;
  private firedCues: IntroSoundCue[] = [];
  private contextCount = 0;
  private themeTimers: number[] = [];
  private themePlaying = false;

  private syncTelemetry() {
    if (typeof window === "undefined") return;
    window.__MP_INTRO_AUDIO_13AC__ = {
      unlocked: Boolean(this.ctx && this.ctx.state === "running"),
      muted: this.muted,
      firedCues: [...this.firedCues],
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

      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : this.volume;
      this.master.connect(this.ctx.destination);

      // Build soft deterministic filtered-noise buffer for subtle spatial air & sweep
      const sr = this.ctx.sampleRate;
      const buf = this.ctx.createBuffer(1, sr * 2, sr);
      const ch = buf.getChannelData(0);
      let s = 130013;
      let last = 0;
      for (let i = 0; i < ch.length; i++) {
        s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
        const white = (s / 4294967296) * 2 - 1;
        last = (last + 0.04 * white) / 1.04;
        ch[i] = Math.max(-1, Math.min(1, last * 2.4));
      }
      this.noiseBuf = buf;
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => { });
    }
    this.syncTelemetry();
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(m ? 0 : this.volume, this.ctx.currentTime, 0.08);
    }
    this.syncTelemetry();
  }

  setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.master && this.ctx && !this.muted) {
      this.master.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.06);
    }
  }

  private playTaikoHit(time: number, freq = 64, gainAmt = 0.38) {
    if (!this.ctx || !this.master) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq * 1.8, time);
    osc.frequency.exponentialRampToValueAtTime(Math.max(26, freq * 0.55), time + 0.32);
    g.gain.setValueAtTime(0.001, time);
    g.gain.linearRampToValueAtTime(gainAmt, time + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, time + 0.45);
    osc.connect(g);
    g.connect(this.master);
    osc.start(time);
    osc.stop(time + 0.48);

    if (this.noiseBuf) {
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuf;
      const lp = this.ctx.createBiquadFilter();
      lp.type = "bandpass";
      lp.frequency.value = 320;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(gainAmt * 0.45, time);
      ng.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
      n.connect(lp);
      lp.connect(ng);
      ng.connect(this.master);
      n.start(time);
      n.stop(time + 0.18);
    }
  }

  private playBrassNote(time: number, freq: number, dur: number, peak = 0.09) {
    if (!this.ctx || !this.master) return;
    const osc = this.ctx.createOscillator();
    const sub = this.ctx.createOscillator();
    const flt = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();
    osc.type = "sawtooth";
    sub.type = "triangle";
    osc.frequency.value = freq;
    sub.frequency.value = freq * 0.5;
    flt.type = "lowpass";
    flt.frequency.setValueAtTime(380, time);
    flt.frequency.linearRampToValueAtTime(1600, time + Math.min(0.35, dur * 0.4));
    flt.frequency.exponentialRampToValueAtTime(520, time + dur);
    g.gain.setValueAtTime(0.0008, time);
    g.gain.linearRampToValueAtTime(peak, time + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0008, time + dur);
    osc.connect(flt);
    sub.connect(flt);
    flt.connect(g);
    g.connect(this.master);
    osc.start(time);
    sub.start(time);
    osc.stop(time + dur + 0.05);
    sub.stop(time + dur + 0.05);
  }

  private stopThemeTimers() {
    for (const id of this.themeTimers) window.clearTimeout(id);
    this.themeTimers = [];
    this.themePlaying = false;
  }

  startLoadingBed() {
    if (this.bedSrc || !this.ctx || !this.master || !this.noiseBuf) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    src.loop = true;

    const flt = this.ctx.createBiquadFilter();
    flt.type = "lowpass";
    flt.frequency.value = 180;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.11, this.ctx.currentTime + 1.1);

    src.connect(flt);
    flt.connect(gain);
    gain.connect(this.master);
    src.start();
    this.bedSrc = src;
    this.bedGain = gain;
  }

  stopLoadingBed() {
    if (!this.bedSrc || !this.bedGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    try {
      this.bedGain.gain.cancelScheduledValues(now);
      this.bedGain.gain.setTargetAtTime(0.0001, now, 0.2);
      this.bedSrc.stop(now + 0.7);
    } catch { }
    this.bedSrc = null;
    this.bedGain = null;
  }

  playCue(cue: IntroSoundCue) {
    this.firedCues.push(cue);
    this.syncTelemetry();
    if (this.muted || !this.ctx || !this.master || this.ctx.state !== "running") return;
    const now = this.ctx.currentTime;

    if (cue === "impact") {
      // Restrained deep velvet sub-thump for the opening light blade
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(72, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 1.1);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.32, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 1.4);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 1.45);
      return;
    }

    if (cue === "studio") {
      // MASS Wildarion Reveal: metallic riser + taiko impact + heroic brass chord
      this.playTaikoHit(now, 68, 0.36);
      this.playBrassNote(now + 0.06, 146.83, 1.8, 0.08);
      this.playBrassNote(now + 0.12, 220.0, 1.75, 0.06);
      if (this.noiseBuf) {
        const n = this.ctx.createBufferSource();
        n.buffer = this.noiseBuf;
        const bp = this.ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.Q.value = 3.2;
        bp.frequency.setValueAtTime(420, now);
        bp.frequency.exponentialRampToValueAtTime(2200, now + 0.9);
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.001, now);
        ng.gain.linearRampToValueAtTime(0.24, now + 0.25);
        ng.gain.exponentialRampToValueAtTime(0.0008, now + 1.35);
        n.connect(bp);
        bp.connect(ng);
        ng.connect(this.master);
        n.start(now);
        n.stop(now + 1.4);
      }
      return;
    }

    if (cue === "moon") {
      // Driving MASS Orbital Build: 120 BPM bass pulse + rising arpeggio + drums
      if (!this.themePlaying) {
        this.themePlaying = true;
        const bassNotes = [73.42, 73.42, 87.31, 98.0, 110.0, 98.0];
        bassNotes.forEach((f, i) => {
          const t = now + i * 0.48;
          this.playTaikoHit(t, 58, i % 2 === 0 ? 0.34 : 0.22);
          this.playBrassNote(t, f, 0.44, 0.09);
        });
      }
      this.startLoadingBed();
      return;
    }

    if (cue === "title") {
      // MASS Title Climax: Sub-bass drop + layered heroic brass fanfare + taiko volley
      this.playTaikoHit(now, 52, 0.46);
      this.playTaikoHit(now + 0.25, 76, 0.28);
      this.playTaikoHit(now + 0.5, 58, 0.42);
      [146.83, 220.0, 293.66, 440.0, 587.33].forEach((f, idx) => {
        this.playBrassNote(now + idx * 0.04, f, 2.5, idx < 2 ? 0.1 : 0.045);
      });
      const tId = window.setTimeout(() => {
        if (!this.ctx || !this.master || this.muted || this.ctx.state !== "running") return;
        const t2 = this.ctx.currentTime;
        this.playTaikoHit(t2, 56, 0.36);
        this.playBrassNote(t2, 174.61, 1.8, 0.075);
        this.playBrassNote(t2 + 0.06, 261.63, 1.75, 0.055);
      }, 1250);
      this.themeTimers.push(tId);
      return;
    }

    if (cue === "ready") {
      // Smoothly reduce intensity and seal with harmonic confirmation chime
      if (this.bedGain && this.ctx) {
        this.bedGain.gain.setTargetAtTime(0.05, now, 0.35);
      }
      [659.25, 987.77].forEach((f, idx) => {
        const osc = this.ctx!.createOscillator();
        const g = this.ctx!.createGain();
        osc.type = "sine";
        osc.frequency.value = f;
        g.gain.setValueAtTime(0.0008, now);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.08 : 0.045, now + 0.03);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 1.5);
        osc.connect(g);
        g.connect(this.master!);
        osc.start(now);
        osc.stop(now + 1.55);
      });
      return;
    }

    if (cue === "enter") {
      // Clean rising silk transition into the live world & stop intro music
      this.stopThemeTimers();
      this.stopLoadingBed();
      if (this.noiseBuf) {
        const n = this.ctx.createBufferSource();
        n.buffer = this.noiseBuf;
        const flt = this.ctx.createBiquadFilter();
        flt.type = "bandpass";
        flt.Q.value = 1.6;
        flt.frequency.setValueAtTime(220, now);
        flt.frequency.exponentialRampToValueAtTime(1400, now + 0.55);
        const ng = this.ctx.createGain();
        ng.gain.setValueAtTime(0.001, now);
        ng.gain.linearRampToValueAtTime(0.2, now + 0.12);
        ng.gain.exponentialRampToValueAtTime(0.0008, now + 0.65);
        n.connect(flt);
        flt.connect(ng);
        ng.connect(this.master);
        n.start(now);
        n.stop(now + 0.7);
      }
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(196, now);
      osc.frequency.exponentialRampToValueAtTime(392, now + 0.45);
      g.gain.setValueAtTime(0.08, now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.55);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 0.6);
    }
  }

  dispose() {
    this.stopThemeTimers();
    this.stopLoadingBed();
    if (this.ctx) {
      this.ctx.close().catch(() => { });
      this.ctx = null;
      this.master = null;
      this.noiseBuf = null;
    }
    this.syncTelemetry();
  }
}

export const INTRO_AUDIO = new IntroCinematicAudio();
