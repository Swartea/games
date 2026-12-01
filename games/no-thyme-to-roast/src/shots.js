'use strict';

(() => {
  const { newRun, enterStage, burst } = Thyme;

  function screenshotState(name, seed) {
    if (name === 'title') return { view: 'title', time: 1.8 };
    if (name === 'farm') {
      const run = newRun(seed);
      run.intro = 0;
      run.elapsed = run.stageTime = 4.1;
      run.score = 438;
      run.pickups[0].taken = true;
      Object.assign(run.turkey, { x: 803, y: 431, gait: 1.11, moving: .99, vx: 216, impact: .03 });
      Object.assign(run.farmer, { x: 634, y: 430, mode: 'chase', gait: 2.2, moving: 209,
        angle: .007, facing: 1, flair: 1.1 });
      burst(run, 'dust', 765, 435, 16);
      burst(run, 'dust', 597, 431, 9);
      return { view: 'play', run, time: 4.1 };
    }
    if (name === 'kitchen') {
      const run = newRun(seed);
      enterStage(run, 1);
      run.intro = 0;
      run.elapsed = 20.4;
      run.stageTime = 12.1;
      run.score = 1482;
      run.lives = 2;
      run.corn = 2;
      run.pickups[0].taken = true;
      Object.assign(run.turkey, { x: 826, y: 529, z: 24, gait: 1.11, moving: 1, jumping: true });
      Object.assign(run.farmer, { x: 554, y: 518, mode: 'chase', gait: 2.3,
        moving: 227, angle: .04, facing: 1, flair: 1.1 });
      burst(run, 'dust', 798, 536, 11);
      return { view: 'play', run, time: 20.4 };
    }
    if (name === 'escaped' || name === 'caught') {
      const run = newRun(seed);
      run.end = { result: name, reason: name === 'escaped' ? 'window' : 'farmer' };
      run.elapsed = name === 'escaped' ? 24.7 : 6.2;
      run.score = name === 'escaped' ? 2976 : 405;
      return { view: name, run, time: 1.7, best: run.score };
    }
    return null;
  }

  Object.assign(Thyme, { screenshotState });
})();
