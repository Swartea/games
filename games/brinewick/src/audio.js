// Brinewick (潮芯洲) — Original Procedural Web Audio Synthesizer (Zero External Samples)

let brinewickAudioCtx = null;

function unlockWebAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!brinewickAudioCtx) {
    try {
      brinewickAudioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (brinewickAudioCtx && brinewickAudioCtx.state === 'suspended') {
    brinewickAudioCtx.resume().catch(() => {});
  }
  return brinewickAudioCtx;
}

function playWetSaltFootstep(inDeepWater = false) {
  const ctx = brinewickAudioCtx;
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = inDeepWater ? 'sine' : 'triangle';
  const startFreq = inDeepWater ? 155 : 220;
  const endFreq = inDeepWater ? 75 : 115;
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.075);

  gain.gain.setValueAtTime(0.04, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.085);
}

function playPickupAndCraftSound(baseFreq = 520) {
  const ctx = brinewickAudioCtx;
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(baseFreq, now);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, now + 0.14);

  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.17);
}

function playWickStokeCrackle() {
  const ctx = brinewickAudioCtx;
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;
  const freqs = [280, 420, 630];
  freqs.forEach((f, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f, now + idx * 0.035);
    osc.frequency.exponentialRampToValueAtTime(f * 1.4, now + idx * 0.035 + 0.16);

    gain.gain.setValueAtTime(0.07, now + idx * 0.035);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.035 + 0.18);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + idx * 0.035);
    osc.stop(now + idx * 0.035 + 0.19);
  });
}

function playEelStrikeChime() {
  const ctx = brinewickAudioCtx;
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(680, now);
  osc.frequency.exponentialRampToValueAtTime(290, now + 0.13);

  gain.gain.setValueAtTime(0.07, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.15);
}

function playEelSipWarningChime() {
  const ctx = brinewickAudioCtx;
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(390, now);
  osc.frequency.linearRampToValueAtTime(210, now + 0.22);

  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.25);
}

function playDawnBellChime() {
  const ctx = brinewickAudioCtx;
  if (!ctx || ctx.state !== 'running') return;

  const now = ctx.currentTime;
  [440, 660, 880].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + i * 0.07);
    gain.gain.setValueAtTime(0.06, now + i * 0.07);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + i * 0.07);
    osc.stop(now + i * 0.07 + 0.46);
  });
}
