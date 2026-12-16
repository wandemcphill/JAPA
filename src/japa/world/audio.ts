export class JapaAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private masterVolume = 0.75;
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private rainGain: GainNode | null = null;
  private rainBuffer: AudioBuffer | null = null;
  private stepCooldown = 0;

  private ensureContext(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.stopEngine();
      this.stopRainAmbience();
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMasterVolume(volume01: number): void {
    this.masterVolume = Math.max(0, Math.min(1, volume01));
    if (this.masterVolume <= 0.001) {
      this.stopEngine();
      this.stopRainAmbience();
    }
  }

  getMasterVolume(): number {
    return this.masterVolume;
  }

  playFootstep(running: boolean, indoors: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (now < this.stepCooldown) return;
    this.stepCooldown = now + (running ? 0.24 : 0.38);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = indoors ? 135 : 98;
    const pitchJitter = 0.92 + Math.random() * 0.16;
    osc.frequency.setValueAtTime(baseFreq * pitchJitter, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.055);

    const vol = (running ? 0.065 : 0.04) * this.masterVolume;
    if (vol <= 0.0005) return;
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  playInteractCue(kind: 'door' | 'furniture' | 'vehicle' | 'city'): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = kind === 'vehicle' ? 'sawtooth' : 'sine';

    if (kind === 'door') {
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.09);
    } else if (kind === 'vehicle') {
      osc.frequency.setValueAtTime(95, now);
      osc.frequency.exponentialRampToValueAtTime(165, now + 0.14);
    } else if (kind === 'city') {
      osc.frequency.setValueAtTime(360, now);
      osc.frequency.exponentialRampToValueAtTime(540, now + 0.18);
    } else {
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.07);
    }

    const cueVol = 0.06 * this.masterVolume;
    if (cueVol <= 0.0005) return;
    gain.gain.setValueAtTime(cueVol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  updateEngine(active: boolean, baseHz: number, speedRatio: number): void {
    if (!active || this.muted) {
      this.stopEngine();
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (!this.engineOsc) {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      filter.type = 'lowpass';
      filter.frequency.value = 240;
      gain.gain.value = 0.035;

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start();

      this.engineOsc = osc;
      this.engineFilter = filter;
      this.engineGain = gain;
    }

    const now = ctx.currentTime;
    const targetFreq = baseHz * (1 + Math.min(1.6, speedRatio * 1.45));
    this.engineOsc.frequency.setTargetAtTime(targetFreq, now, 0.06);
    this.engineFilter?.frequency.setTargetAtTime(180 + speedRatio * 420, now, 0.06);
    this.engineGain?.gain.setTargetAtTime(
      (0.025 + speedRatio * 0.035) * this.masterVolume,
      now,
      0.08,
    );
  }

  stopEngine(): void {
    if (this.engineOsc) {
      try {
        this.engineOsc.stop();
        this.engineOsc.disconnect();
      } catch {
        // already stopped
      }
      this.engineOsc = null;
      this.engineFilter = null;
      this.engineGain = null;
    }
  }

  updateRainAmbience(rainIntensity: number, isIndoors: boolean): void {
    if (rainIntensity <= 0.02 || this.muted || this.masterVolume <= 0.001) {
      this.stopRainAmbience();
      return;
    }
    // Only start ambient rainfall once an AudioContext has been unlocked by a user gesture
    if (!this.ctx || this.ctx.state !== 'running') {
      return;
    }

    const ctx = this.ctx;
    if (!this.rainBuffer) {
      const length = Math.floor(ctx.sampleRate * 2);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.95 * b2 + white * 0.048;
        data[i] = (b0 + b1 + b2 + white * 0.09) * 0.45;
      }
      this.rainBuffer = buffer;
    }

    if (!this.rainSource) {
      const source = ctx.createBufferSource();
      source.buffer = this.rainBuffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = isIndoors ? 420 : 980;
      filter.Q.value = 0.65;

      const gain = ctx.createGain();
      gain.gain.value = 0.0001;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();

      this.rainSource = source;
      this.rainFilter = filter;
      this.rainGain = gain;
    }

    const now = ctx.currentTime;
    const targetFreq = isIndoors ? 420 : 980;
    const targetGain = rainIntensity * (isIndoors ? 0.014 : 0.038) * this.masterVolume;
    this.rainFilter?.frequency.setTargetAtTime(targetFreq, now, 0.2);
    this.rainGain?.gain.setTargetAtTime(targetGain, now, 0.25);
  }

  stopRainAmbience(): void {
    if (this.rainSource) {
      try {
        this.rainSource.stop();
        this.rainSource.disconnect();
      } catch {
        // already stopped
      }
      this.rainSource = null;
      this.rainFilter = null;
      this.rainGain = null;
    }
  }

  dispose(): void {
    this.stopEngine();
    this.stopRainAmbience();
    this.rainBuffer = null;
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
