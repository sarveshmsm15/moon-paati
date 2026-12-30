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
  private firedCues: IntroSoundCue[] = [];
  private contextCount = 0;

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
      this.master.gain.value = this.muted ? 0 : 0.24;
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
      this.ctx.resume().catch(() => {});
    }
    this.syncTelemetry();
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(m ? 0 : 0.24, this.ctx.currentTime, 0.08);
    }
    this.syncTelemetry();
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
    } catch {}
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
      // Clean metallic tonal sweep (filtered air + soft A4/E5 sheen)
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
      [440, 659.25].forEach((f, idx) => {
        const osc = this.ctx!.createOscillator();
        const g = this.ctx!.createGain();
        osc.type = "sine";
        osc.frequency.value = f;
        g.gain.setValueAtTime(0.0008, now + idx * 0.08);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.065 : 0.04, now + 0.28 + idx * 0.08);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 1.65);
        osc.connect(g);
        g.connect(this.master!);
        osc.start(now + idx * 0.08);
        osc.stop(now + 1.7);
      });
      return;
    }

    if (cue === "moon") {
      // Warm low atmospheric spatial chord swell (F#1 / C#2 / G#2)
      [46.25, 69.3, 103.83].forEach((f, idx) => {
        const osc = this.ctx!.createOscillator();
        const flt = this.ctx!.createBiquadFilter();
        flt.type = "lowpass";
        flt.frequency.value = 340;
        const g = this.ctx!.createGain();
        osc.type = "triangle";
        osc.frequency.value = f;
        const peak = idx === 0 ? 0.14 : 0.07;
        g.gain.setValueAtTime(0.0008, now);
        g.gain.linearRampToValueAtTime(peak, now + 1.0);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 2.8);
        osc.connect(flt);
        flt.connect(g);
        g.connect(this.master!);
        osc.start(now);
        osc.stop(now + 2.85);
      });
      this.startLoadingBed();
      return;
    }

    if (cue === "title") {
      // Signature metallic harmonic lock for MOON PAATI reveal
      [130.81, 196.0, 392.0, 587.33].forEach((f, idx) => {
        const osc = this.ctx!.createOscillator();
        const g = this.ctx!.createGain();
        osc.type = idx < 2 ? "triangle" : "sine";
        osc.frequency.value = f;
        const peak = [0.16, 0.1, 0.055, 0.032][idx];
        g.gain.setValueAtTime(0.0008, now + idx * 0.03);
        g.gain.linearRampToValueAtTime(peak, now + 0.14 + idx * 0.03);
        g.gain.exponentialRampToValueAtTime(0.0008, now + 2.4);
        osc.connect(g);
        g.connect(this.master!);
        osc.start(now + idx * 0.03);
        osc.stop(now + 2.45);
      });
      return;
    }

    if (cue === "ready") {
      // Refined confirmation bell harmonic (E5 + B5)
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
      // Clean rising silk transition into the live world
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
    this.stopLoadingBed();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
      this.master = null;
      this.noiseBuf = null;
    }
    this.syncTelemetry();
  }
}

export const INTRO_AUDIO = new IntroCinematicAudio();
