'use strict';

(() => {
  const ALERTS = {
    patrol: 'Patrolling',
    chase: 'Spotted!',
    search: 'Searching',
    lure: 'Distracted',
    hidden: 'Hidden',
  };
  const RESULTS = {
    escaped: ['You escaped', 'Off the', 'menu!', 'This turkey lives to gobble another day.'],
    caught: ['You were caught', 'Well,', 'stuffing.', 'The farmer just filled a seat at the table.'],
  };
  const HIT_MESSAGES = {
    oven: 'A turn in front of the oven was your last.',
    knife: 'The carving knife got the last feather.',
  };
  const paddedScore = score => String(score).padStart(4, '0');

  function connectScreens() {
    const byId = id => document.getElementById(id);
    const viewport = byId('viewport');
    const title = byId('title');
    const hud = byId('hud');
    const results = byId('results');
    const pause = byId('pause');
    const stageNote = byId('stage-note');
    const alert = byId('alert');
    const lives = byId('lives');
    const banner = byId('banner');
    const lifeIcons = Array.from({ length: 3 }, () => document.createElement('i'));
    lives.replaceChildren(...lifeIcons);
    let lastStage;
    let lastAlert;
    let lastLives;

    function mode(view) {
      viewport.dataset.view = view;
      title.hidden = view !== 'title';
      hud.hidden = view !== 'play' && view !== 'pause';
      pause.hidden = view !== 'pause';
      results.hidden = view !== 'caught' && view !== 'escaped';
      if (view === 'play') {
        lastStage = null;
        lastAlert = null;
        lastLives = null;
      }
    }

    function paintRun(run) {
      const { stage } = run;
      if (lastStage !== stage) {
        byId('stage-index').textContent = run.stageIndex === 0 ? '01 / 02' : '02 / 02';
        byId('stage-name').textContent = stage.name;
        byId('stage-tip').textContent = stage.tip;
        stageNote.firstElementChild.textContent = stage.name;
        stageNote.lastElementChild.textContent = stage.goal;
        lastStage = stage;
      }
      stageNote.hidden = run.intro <= 0;
      const status = run.turkey.hidden && run.farmer.mode !== 'chase' ? 'hidden' : run.farmer.mode;
      if (status !== lastAlert) {
        alert.dataset.mode = status;
        alert.lastElementChild.textContent = ALERTS[status];
        byId('announce').textContent = ALERTS[status];
        lastAlert = status;
      }
      if (lastLives !== run.lives) {
        lives.setAttribute('aria-label', `${run.lives} of 3 lives`);
        lifeIcons.forEach((icon, index) => icon.classList.toggle('empty', index >= run.lives));
        lastLives = run.lives;
      }
      byId('score').textContent = paddedScore(run.score);
      byId('corn').textContent = run.corn;
      banner.hidden = !run.message;
      if (run.message) banner.textContent = run.message.text;
    }

    function paintResult(run, best) {
      const [kicker, first, last, copy] = RESULTS[run.end.result];
      const heading = byId('result-title');
      heading.textContent = first;
      const accent = document.createElement('em');
      accent.textContent = last;
      heading.append(document.createElement('br'), accent);
      byId('result-kicker').lastElementChild.textContent = kicker;
      byId('result-copy').textContent = HIT_MESSAGES[run.end.reason] ?? copy;
      byId('final-score').textContent = paddedScore(run.score);
      byId('best-score').textContent = paddedScore(best);
      byId('run-time').textContent = `${run.elapsed.toFixed(1)}s`;
    }

    function paintSound(muted) {
      byId('sound').setAttribute('aria-pressed', String(muted));
      byId('sound').setAttribute('aria-label', muted ? 'Unmute sound' : 'Mute sound');
    }

    return { mode, paintRun, paintResult, paintSound };
  }

  Object.assign(Thyme, { connectScreens });
})();
