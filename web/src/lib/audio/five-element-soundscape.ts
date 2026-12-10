'use client';

import { FiveElementEn, getSoundscapeMeta } from '@/lib/bazi/vow-timing';

export class FiveElementSoundscapePlayer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private nodes: AudioNode[] = [];
  private lfoTimer: number | null = null;
  private active = false;

  get isPlaying(): boolean {
    return this.active;
  }

  start(element: FiveElementEn, volume = 0.28): void {
    this.stop();
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + 1.4);
    master.connect(ctx.destination);

    const meta = getSoundscapeMeta(element);
    const baseHz = meta.hz;

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(baseHz, ctx.currentTime);

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(element === 'Wood' ? 528 : baseHz * 1.5, ctx.currentTime);

    const droneGain = ctx.createGain();
    droneGain.gain.setValueAtTime(0.22, ctx.currentTime);

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(element === 'Water' ? 0.08 : 0.11, ctx.currentTime);
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(0.11, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(droneGain.gain);

    osc1.connect(droneGain);
    osc2.connect(droneGain);
    droneGain.connect(master);

    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.96300 * b1 + white * 0.2965164;
      b2 = 0.57000 * b2 + white * 1.0526913;
      output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.04;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;
    noise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = element === 'Metal' ? 'highpass' : 'bandpass';
    filter.frequency.setValueAtTime(
      element === 'Fire' ? 340 : element === 'Water' ? 240 : element === 'Earth' ? 420 : 620,
      ctx.currentTime,
    );
    filter.Q.setValueAtTime(1.1, ctx.currentTime);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(element === 'Metal' ? 0.06 : 0.18, ctx.currentTime);
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(master);

    osc1.start();
    osc2.start();
    lfo.start();
    noise.start();

    this.ctx = ctx;
    this.masterGain = master;
    this.nodes = [osc1, osc2, lfo, noise, droneGain, noiseGain, filter, master];
    this.active = true;
  }

  speakGuardianEcho(text: string, element: FiveElementEn, zh: boolean, onEnd?: () => void): void {
    if (!this.active) {
      this.start(element, 0.22);
    }
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onEnd?.();
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = zh ? 'zh-TW' : 'en-US';
    utter.rate = 0.88;
    utter.pitch = 0.96;
    utter.volume = 0.95;
    utter.onend = () => onEnd?.();
    utter.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utter);
  }

  stop(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (this.lfoTimer) {
      window.clearInterval(this.lfoTimer);
      this.lfoTimer = null;
    }
    for (const n of this.nodes) {
      try {
        if ('stop' in n && typeof (n as OscillatorNode).stop === 'function') {
          (n as OscillatorNode).stop();
        }
        n.disconnect();
      } catch {
        // ignore already stopped nodes
      }
    }
    this.nodes = [];
    if (this.ctx) {
      try {
        void this.ctx.close();
      } catch {
        // ignore
      }
      this.ctx = null;
    }
    this.masterGain = null;
    this.active = false;
  }
}
