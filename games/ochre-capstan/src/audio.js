import { randomSource } from './config.js';

export class WorkshopAudio {
  enabled = true;
  context = null;
  lastContact = -1;

  open() {
    if (!this.enabled) return;
    try {
      if (!this.context) {
        this.context = new AudioContext();
        const samples = this.context.sampleRate;
        this.noiseBuffer = this.context.createBuffer(1, samples, samples);
        const signal = this.noiseBuffer.getChannelData(0);
        const random = randomSource(431);
        for (let i = 0; i < signal.length; i++) signal[i] = random() * 2 - 1;
      }
      if (this.context.state === 'suspended') this.context.resume().catch(() => {});
    } catch {
      // The game can be played with audio unavailable.
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.enabled) this.open();
    else if (this.context?.state === 'running') this.context.suspend().catch(() => {});
    return this.enabled;
  }

  tone(from, to, duration, volume, type = 'sine', delay = 0) {
    if (!this.enabled || !this.context) return;
    const ctx = this.context;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(to, start + duration);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.009);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.015);
  }

  noise(frequency, duration, volume, kind = 'bandpass') {
    if (!this.enabled || !this.context || !this.noiseBuffer) return;
    const ctx = this.context;
    const start = ctx.currentTime;
    const buffer = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    buffer.buffer = this.noiseBuffer;
    filter.type = kind;
    filter.frequency.setValueAtTime(frequency, start);
    filter.frequency.exponentialRampToValueAtTime(frequency * 0.39, start + duration);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    buffer.connect(filter).connect(gain).connect(ctx.destination);
    buffer.start(start);
    buffer.stop(start + duration);
  }

  place(material = 'wood') {
    this.tone(material === 'iron' ? 340 : 151, 75, 0.11, 0.085, 'triangle');
    this.noise(material === 'iron' ? 2680 : 620, 0.065, 0.038);
  }

  creak() {
    this.tone(154, 111, 0.16, 0.047, 'triangle');
    this.noise(420, 0.12, 0.029);
  }

  impact(speed, material) {
    if (!this.context || this.context.currentTime - this.lastContact < 0.085) return;
    this.lastContact = this.context.currentTime;
    const loudness = Math.min(0.12, speed * 0.010);
    if (material === 'iron') this.tone(682, 294, 0.16, loudness, 'triangle');
    else this.tone(material === 'rubber' ? 108 : 183, 56, 0.12, loudness, 'triangle');
    this.noise(material === 'wood' ? 830 : 1910, 0.10, loudness * 0.7);
  }

  launch() {
    this.creak();
    this.noise(2440, 0.29, 0.105);
  }

  blast() {
    this.tone(126, 32, 0.36, 0.21, 'triangle');
    this.noise(1780, 0.38, 0.19, 'lowpass');
  }

  medal() {
    [392, 494, 587, 784].forEach((note, index) => this.tone(note, note * 0.998, 0.34, 0.07, 'triangle', index * 0.10));
  }
}
