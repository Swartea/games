'use strict';

(() => {
  const { TAU, STAGES, clamp, lerp, distance, inside, touches, clearPoint, moveOnFloor, random,
    makeFarmer, updateFarmer, distract, hazardAt } = Thyme;
  const HOP_TIME = .58;
  const PACE = 218;
  const CORN_LIMIT = 5;

  function enterStage(run, index) {
    run.stageIndex = index;
    run.stage = STAGES[index];
    run.stageTime = 0;
    run.intro = index ? 1.65 : 1.85;
    run.progress = 0;
    run.pickups = run.stage.supplies.map(([x, y]) => ({ x, y, taken: false }));
    run.farmer = makeFarmer(run.stage);
    run.turkey = {
      ...run.stage.spawn, vx: 0, vy: 0, z: 0, radius: 13, facing: 1, angle: 0, gait: 0,
      jumping: false, hop: 0, invulnerable: 0, moving: 0, sneaking: false, hidden: false,
      stepClock: 0, impact: 0, ground: { ...run.stage.spawn },
    };
    run.decoy = null;
    run.tossWait = 0;
    run.particles = [];
    run.shake = 0;
    run.message = null;
  }

  function newRun(seed) {
    const run = {
      seed, random: random(seed), elapsed: 0, lives: 3, corn: 3, credits: 0,
      score: 0, end: null, endTimer: 0, events: [],
    };
    enterStage(run, 0);
    return run;
  }

  function burst(run, kind, x, y, count) {
    for (let i = 0; i < count; i++) {
      const angle = run.random() * TAU;
      const speed = 15 + run.random() * (kind === 'dust' ? 45 : 115);
      const lifetime = .25 + run.random() * (kind === 'dust' ? .30 : .53);
      run.particles.push({
        x: x + run.random() * 9 - 4, y: y + run.random() * 9 - 4,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 18,
        lifetime, max: lifetime, rotation: angle, size: 2 + run.random() * 5, kind,
      });
    }
  }

  function ageEffects(run, dt) {
    run.shake = Math.max(0, run.shake - dt * 31);
    for (const part of run.particles) {
      part.lifetime -= dt;
      part.x += part.vx * dt;
      part.y += part.vy * dt;
      part.vy += 64 * dt;
      part.rotation += dt * 2;
    }
    run.particles = run.particles.filter(part => part.lifetime > 0);
    if (run.message) {
      run.message.left -= dt;
      if (run.message.left <= 0) run.message = null;
    }
  }

  function settle(stage, p) {
    if (clearPoint(stage, p.x, p.y, p.radius)) return;
    let best;
    let bestDistance = Infinity;
    for (const box of stage.blocks) {
      if (!box.low || !touches(p.x, p.y, p.radius, box)) continue;
      const safe = p.radius + 1;
      const sides = [
        [box.x - safe, p.y], [box.x + box.w + safe, p.y],
        [p.x, box.y - safe], [p.x, box.y + box.h + safe],
      ];
      for (const [x, y] of sides) {
        const d = Math.hypot(x - p.x, y - p.y);
        if (d < bestDistance && clearPoint(stage, x, y, p.radius)) {
          best = { x, y };
          bestDistance = d;
        }
      }
    }
    Object.assign(p, best ?? p.ground);
  }

  function moveTurkey(run, input, dt) {
    const p = run.turkey;
    const { stage } = run;
    p.invulnerable = Math.max(0, p.invulnerable - dt);
    p.impact = Math.max(0, p.impact - dt);
    p.sneaking = input.sneak && !p.jumping;
    if (input.hop && !p.jumping) {
      p.jumping = true;
      p.hop = 0;
      p.ground = { x: p.x, y: p.y };
      p.sneaking = false;
      burst(run, 'dust', p.x, p.y, 7);
      run.events.push('hop');
    }

    const speed = p.sneaking ? 118 : PACE;
    const inMud = stage.mud && inside(p.x, p.y, stage.mud) && !p.jumping;
    const magnitude = Math.max(1, Math.hypot(input.x, input.y));
    const scale = speed / magnitude * (inMud ? .64 : 1);
    const smoothing = 1 - Math.exp(-dt * 27);
    p.vx = lerp(p.vx, input.x * scale, smoothing);
    p.vy = lerp(p.vy, input.y * scale, smoothing);
    if (input.x || input.y) {
      p.angle = Math.atan2(input.y, input.x);
      if (input.x) p.facing = Math.sign(input.x);
    }

    if (p.jumping) {
      p.hop += dt;
      p.z = 52 * Math.sin(Math.PI * clamp(p.hop / HOP_TIME, 0, 1));
      if (p.hop >= HOP_TIME) {
        p.jumping = false;
        p.z = 0;
        p.impact = .16;
        settle(stage, p);
        burst(run, 'dust', p.x, p.y, 8);
        run.events.push('land');
      }
    }

    // Once over a rail, allow the remainder of the arc to clear its far edge.
    const onRail = p.jumping && !clearPoint(stage, p.x, p.y, p.radius);
    const { x, y } = p;
    moveOnFloor(stage, p, p.vx * dt, p.vy * dt, p.z > 16 || onRail);
    if (p.x === x) p.vx = 0;
    if (p.y === y) p.vy = 0;
    p.moving = Math.min(1, Math.hypot(p.vx, p.vy) / PACE);
    p.hidden = p.sneaking && stage.cover.some(patch => inside(p.x, p.y, patch));
    p.gait += p.moving * dt * 18;

    p.stepClock -= dt;
    if (!p.jumping && p.moving > .28 && p.stepClock <= 0) {
      p.stepClock = p.sneaking ? .31 : .14;
      if (!p.sneaking) {
        burst(run, 'dust', p.x - p.facing * 9, p.y, 3);
        run.events.push('step');
      }
    }
  }

  function aimCorn(run, target) {
    const p = run.turkey;
    let dx = target.x - p.x;
    let dy = target.y - p.y;
    const strength = Math.min(1, 345 / (Math.hypot(dx, dy) || 1));
    dx *= strength;
    dy *= strength;
    for (let t = 1; t >= .05; t -= .05) {
      const x = p.x + dx * t;
      const y = p.y + dy * t;
      if (clearPoint(run.stage, x, y, run.farmer.radius)) return { x, y };
    }
    return { x: p.x, y: p.y };
  }

  function updateCorn(run, input, dt) {
    const p = run.turkey;
    run.tossWait = Math.max(0, run.tossWait - dt);
    if (input.toss && run.corn > 0 && run.tossWait === 0) {
      const to = aimCorn(run, input.toss);
      if (distance(p, to) > 13) {
        run.corn--;
        run.tossWait = .72;
        run.decoy = { x: to.x, y: to.y, fromX: p.x, fromY: p.y, time: 0, airborne: true };
        run.events.push('toss');
      }
    }
    const d = run.decoy;
    if (d) {
      d.time += dt;
      if (d.airborne && d.time > .34) {
        d.airborne = false;
        burst(run, 'corn', d.x, d.y, 8);
        run.events.push('rattle');
        if (distract(run, d)) {
          run.credits += 90;
          run.message = { text: 'Distracted! +90', left: 1.25 };
        }
      }
      if (d.time > 3.3) run.decoy = null;
    }

    for (const pickup of run.pickups) {
      if (pickup.taken || distance(pickup, p) > 28 || p.z > 29) continue;
      pickup.taken = true;
      run.corn = Math.min(CORN_LIMIT, run.corn + 1);
      run.credits += 120;
      burst(run, 'corn', pickup.x, pickup.y, 9);
      run.events.push('corn');
    }
  }

  function finishRun(run, result, reason) {
    run.end = { result, reason };
    run.endTimer = .48;
    const p = run.turkey;
    if (result === 'escaped') {
      run.credits += 1000 + run.lives * 160 + Math.max(0, 600 - Math.floor(run.elapsed * 12));
      run.message = { text: 'Free!', left: .58 };
      run.events.push('escape');
    } else {
      run.shake = 12;
      burst(run, 'feather', p.x, p.y - 16, 23);
      run.events.push('caught');
    }
  }

  function updateScore(run) {
    run.score = Math.max(0, Math.floor(run.stageIndex * 500 + run.progress * .4 + run.credits));
  }

  function updateRun(run, input, dt) {
    ageEffects(run, dt);
    if (run.end) {
      run.endTimer -= dt;
      return;
    }
    run.intro = Math.max(0, run.intro - dt);
    run.elapsed += dt;
    run.stageTime += dt;
    moveTurkey(run, input, dt);
    updateCorn(run, input, dt);

    const p = run.turkey;
    run.progress = Math.max(run.progress, p.x - run.stage.spawn.x);
    const hazard = hazardAt(run, dt);
    if (hazard && p.invulnerable === 0) {
      run.lives--;
      run.credits -= 125;
      p.invulnerable = 1.14;
      run.shake = 7;
      burst(run, 'feather', p.x, p.y - 14, 15);
      run.message = { text: hazard === 'oven' ? 'Singed! −1 life' : 'Clipped! −1 life', left: 1.2 };
      run.events.push('hit');
      if (run.lives === 0) finishRun(run, 'caught', hazard);
    }

    if (!run.end && updateFarmer(run, dt)) finishRun(run, 'caught', 'farmer');
    if (!run.end && inside(p.x, p.y, run.stage.exit)) {
      if (run.stageIndex === STAGES.length - 1) {
        finishRun(run, 'escaped', 'window');
      } else {
        run.credits += 400;
        enterStage(run, run.stageIndex + 1);
        run.events.push('door');
      }
    }
    updateScore(run);
  }

  Object.assign(Thyme, { newRun, enterStage, ageEffects, burst, aimCorn, updateRun });
})();
