'use strict';

(() => {
  function makeAudio() {
    let muted = false;
    let context;
    let master;
    let noise;
    let hum;

    function activate() {
      const Audio = window.AudioContext ?? window.webkitAudioContext;
      if (!Audio) return;
      if (!context) {
        context = new Audio();
        master = context.createGain();
        master.gain.value = muted ? 0 : .66;
        master.connect(context.destination);
        noise = context.createBuffer(1, context.sampleRate * .42, context.sampleRate);
        const data = noise.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        hum = context.createGain();
        hum.gain.value = 0;
        hum.connect(master);
        for (const [frequency, type] of [[55, 'sine'], [110.6, 'triangle']]) {
          const oscillator = context.createOscillator();
          oscillator.type = type;
          oscillator.frequency.value = frequency;
          oscillator.connect(hum);
          oscillator.start();
        }
      }
      if (context.state === 'suspended') context.resume().catch(() => {});
    }

    function toggle() {
      muted = !muted;
      if (!muted) activate();
      if (context) master.gain.setTargetAtTime(muted ? 0 : .66, context.currentTime, .025);
      return muted;
    }

    function tone(start, from, to, time, volume, type = 'triangle') {
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(from, start);
      oscillator.frequency.exponentialRampToValueAtTime(to, start + time);
      envelope.gain.setValueAtTime(.001, start);
      envelope.gain.exponentialRampToValueAtTime(volume, start + .012);
      envelope.gain.exponentialRampToValueAtTime(.001, start + time);
      oscillator.connect(envelope).connect(master);
      oscillator.start(start);
      oscillator.stop(start + time + .01);
    }

    function rustle(start, duration, frequency, volume) {
      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      const envelope = context.createGain();
      source.buffer = noise;
      filter.type = 'bandpass';
      filter.frequency.value = frequency;
      filter.Q.value = .7;
      envelope.gain.setValueAtTime(volume, start);
      envelope.gain.exponentialRampToValueAtTime(.001, start + duration);
      source.connect(filter).connect(envelope).connect(master);
      source.start(start);
      source.stop(start + duration);
    }

    function gobble(at) {
      for (let i = 0; i < 4; i++) {
        tone(at + i * .047, 298 - i * 22, 126 - i * 10, .086, .066, 'sawtooth');
      }
    }

    function play(name) {
      if (muted || !context || context.state !== 'running') return;
      const now = context.currentTime + .008;
      if (name === 'step' || name === 'land') {
        rustle(now, .105, name === 'step' ? 590 : 340, name === 'step' ? .051 : .14);
      } else if (name === 'start') {
        gobble(now);
        tone(now + .18, 392, 589, .12, .061);
      } else if (name === 'hop') {
        tone(now, 228, 596, .13, .075);
        rustle(now, .078, 840, .081);
      } else if (name === 'spot') {
        tone(now, 174, 123, .25, .17, 'sawtooth');
        tone(now + .033, 326, 208, .16, .079, 'triangle');
        gobble(now + .12);
      } else if (name === 'toss') {
        tone(now, 325, 712, .17, .065, 'sine');
      } else if (name === 'rattle') {
        rustle(now, .11, 1490, .15);
        rustle(now + .046, .073, 2100, .078);
      } else if (name === 'corn') {
        tone(now, 523, 523, .11, .10);
        tone(now + .07, 784, 784, .15, .10);
      } else if (name === 'oven') {
        rustle(now, .35, 330, .17);
      } else if (name === 'knife') {
        rustle(now, .28, 2380, .18);
        tone(now, 1150, 471, .25, .073, 'sine');
      } else if (name === 'hit') {
        tone(now, 396, 86, .23, .16, 'square');
        rustle(now, .16, 810, .13);
      } else if (name === 'door') {
        rustle(now, .15, 385, .20);
        tone(now + .08, 277, 349, .15, .10);
        tone(now + .19, 392, 523, .18, .10);
      } else if (name === 'escape') {
        [392, 493.88, 587.33, 783.99, 987.77].forEach((note, i) => {
          tone(now + i * .082, note, note * 1.002, .54, .13);
          tone(now + i * .082, note / 2, note / 2, .43, .045, 'sine');
        });
        gobble(now + .35);
      } else if (name === 'caught') {
        rustle(now, .26, 283, .25);
        [220, 175, 141].forEach((note, i) => tone(now + i * .11, note, note * .79, .35, .13));
      }
    }

    function ambience(amount) {
      if (context) hum.gain.setTargetAtTime(amount * .042, context.currentTime, .19);
    }

    return { activate, toggle, play, ambience };
  }

  Object.assign(Thyme, { makeAudio });
})();
