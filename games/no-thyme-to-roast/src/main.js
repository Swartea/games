'use strict';

(() => {
  const { clamp, newRun, updateRun, makeRenderer, makeAudio, bindInput, connectScreens, screenshotState } = Thyme;
  const canvas = document.getElementById('scene');
  const viewport = document.getElementById('viewport');
  const params = new URLSearchParams(location.search);
  const seed = params.has('seed') && Number.isFinite(Number(params.get('seed')))
    ? Number(params.get('seed')) | 0 : 1;
  const shot = screenshotState(params.get('shot'), seed);
  const renderer = makeRenderer(canvas);
  const input = bindInput(canvas);
  const audio = makeAudio();
  const screens = connectScreens();
  const bestKey = 'no-thyme-to-roast.best';
  const step = 1 / 120;
  let view = shot?.view ?? 'title';
  let run = shot?.run ?? null;
  let time = shot?.time ?? 0;
  let frozen = Boolean(shot);
  let last;
  let accumulator = 0;

  function sizeViewport() {
    viewport.style.setProperty('--scale', Math.min(innerWidth / canvas.width, innerHeight / canvas.height));
  }
  sizeViewport();
  window.addEventListener('resize', sizeViewport);

  function show(viewName) {
    view = viewName;
    screens.mode(view);
  }

  function start() {
    audio.activate();
    frozen = false;
    run = newRun(seed);
    time = 0;
    accumulator = 0;
    input.clear();
    document.activeElement?.blur();
    show('play');
    screens.paintRun(run);
    audio.play('start');
  }

  function pauseGame() {
    if (view !== 'play' || frozen || run.end) return;
    input.clear();
    show('pause');
    document.getElementById('resume').focus();
    audio.ambience(0);
  }

  function resume() {
    if (view !== 'pause') return;
    audio.activate();
    document.activeElement?.blur();
    show('play');
  }

  function endGame() {
    let best = run.score;
    try {
      best = Math.max(best, Number(localStorage.getItem(bestKey)) || 0);
      localStorage.setItem(bestKey, String(best));
    } catch {
      // Storage can be disabled. The current score still appears on the result.
    }
    show(run.end.result);
    time = 0;
    screens.paintResult(run, best);
    document.getElementById('restart').focus();
    audio.ambience(0);
  }

  function toggleSound() {
    screens.paintSound(audio.toggle());
  }

  document.getElementById('play').addEventListener('click', start);
  document.getElementById('restart').addEventListener('click', start);
  document.getElementById('resume').addEventListener('click', resume);
  document.getElementById('from-pause').addEventListener('click', start);
  document.getElementById('sound').addEventListener('click', toggleSound);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });

  function draw() {
    renderer(view, run, time, seed, input.pointer());
  }

  function frame(now) {
    const dt = clamp((now - (last ?? now)) / 1000, 0, .055);
    last = now;
    if (input.take('m')) toggleSound();
    const confirm = input.take('enter');
    const restart = input.take('r');
    if (view === 'title' && confirm) start();
    else if ((view === 'escaped' || view === 'caught') && (confirm || restart)) start();
    else if (view === 'pause' && restart) start();
    if (input.take('escape')) {
      if (view === 'pause') resume();
      else pauseGame();
    }

    if (!frozen && view !== 'pause') time += dt;
    if (!frozen && view === 'play') {
      accumulator += dt;
      while (accumulator >= step) {
        updateRun(run, input.frame(run.turkey), step);
        accumulator -= step;
      }
      for (const event of run.events) audio.play(event);
      run.events.length = 0;
      const heat = run.stage.heat;
      const amount = heat ? clamp(1 - Math.hypot(run.turkey.x - heat.x - heat.w / 2,
        run.turkey.y - heat.y - heat.h / 2) / 480, 0, 1) : 0;
      audio.ambience(amount);
      screens.paintRun(run);
      if (run.end && run.endTimer <= 0) endGame();
    }
    if (!frozen) draw();
    requestAnimationFrame(frame);
  }

  show(view);
  if (view === 'play') screens.paintRun(run);
  if (shot?.best !== undefined) screens.paintResult(run, shot.best);
  Promise.allSettled([
    document.fonts.load('600 18px Barlow'),
    document.fonts.load('900 107px Fraunces'),
    document.fonts.load('italic 900 107px Fraunces'),
  ]).then(() => {
    draw();
    document.documentElement.dataset.ready = 'true';
    requestAnimationFrame(frame);
  });
})();
