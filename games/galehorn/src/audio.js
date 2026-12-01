// Tiny procedural sound: oscillator stabs and a burst of noise, no audio files. The AudioContext
// is created and unlocked on the first key press or click (browsers refuse sound before a
// gesture); until then every call quietly does nothing, so the game never errors on silence.

export function createAudio() {
  let ctx = null;
  let master = null;
  let noise = null;

  function unlock() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return;
    }
    const Ctor = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctor) return;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0.32;
    master.connect(ctx.destination);
    const len = Math.floor(ctx.sampleRate * 0.4);
    noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  }

  function tone(type, from, to, seconds, volume, when = 0) {
    if (!ctx) return;
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + seconds);
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + seconds);
    osc.connect(gain).connect(master);
    osc.start(t);
    osc.stop(t + seconds + 0.02);
  }

  function hiss(seconds, volume, freq, when = 0) {
    if (!ctx) return;
    const t = ctx.currentTime + when;
    const src = ctx.createBufferSource();
    src.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + seconds);
    src.connect(filter).connect(gain).connect(master);
    src.start(t);
    src.stop(t + seconds + 0.02);
  }

  function onEvents(events) {
    for (const e of events) {
      if (e.type === 'hit') {
        tone('sine', 190, 55, 0.14, e.heavy ? 0.9 : 0.6);
        hiss(0.07, e.heavy ? 0.7 : 0.45, 900);
      } else if (e.type === 'block') {
        tone('square', 1300, 900, 0.05, 0.3);
        hiss(0.05, 0.3, 2600);
      } else if (e.type === 'ko') {
        tone('sawtooth', 240, 38, 0.6, 0.9);
        tone('sine', 90, 30, 0.5, 0.8);
        hiss(0.4, 0.8, 500);
      } else if (e.type === 'jump') {
        tone('sine', 260, 480, 0.09, 0.22);
      } else if (e.type === 'land') {
        hiss(0.06, e.soft ? 0.1 : 0.25, 500);
      } else if (e.type === 'special') {
        tone('sawtooth', 180, 860, 0.28, 0.5);
      } else if (e.type === 'go') {
        tone('square', 520, 520, 0.09, 0.3);
        tone('square', 780, 780, 0.14, 0.3, 0.1);
      } else if (e.type === 'roundWon' && e.winner >= 0) {
        tone('square', 420, 420, 0.12, 0.3);
        tone('square', 630, 630, 0.18, 0.3, 0.13);
      } else if (e.type === 'matchWon') {
        tone('square', 420, 420, 0.12, 0.35);
        tone('square', 630, 630, 0.12, 0.35, 0.13);
        tone('square', 840, 840, 0.3, 0.35, 0.26);
      }
    }
  }

  return { unlock, onEvents };
}
