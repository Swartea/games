'use strict';

(() => {
  const { TAU, HALF_CONE, clamp, lerp, distance, sightDistance, path, polygon, line, oval,
    box, label, feather, sparkle, kernel, worldBackdrop, menuBackdrop, menuActors,
    drawTurkey, drawFarmer, drawKnife, drawFarmProp, drawKitchenProp, patch,
    ovenPhase, bladeState, aimCorn } = Thyme;

  function vision(ctx, stage, f, time) {
    const searching = f.mode === 'search';
    const chasing = f.mode === 'chase';
    const span = chasing ? .43 : HALF_CONE;
    const radius = stage.farmer.sight * (chasing ? .76 : searching ? .84 : 1);
    const ink = chasing ? '#aa473e97' : searching ? '#a87939ad' : '#68744b7d';
    const cone = ctx.createRadialGradient(f.x, f.y, 12, f.x, f.y, radius);
    cone.addColorStop(0, chasing ? '#ba493c59' : '#f6e2a343');
    cone.addColorStop(.73, chasing ? '#bc544035' : '#c3b45b3f');
    cone.addColorStop(1, chasing ? '#bc544017' : '#b2a65320');
    const points = [[f.x, f.y]];
    for (let i = 0; i <= 32; i++) {
      const a = f.angle + (i / 16 - 1) * span;
      const reach = sightDistance(stage, f, a, radius);
      points.push([f.x + Math.cos(a) * reach, f.y + Math.sin(a) * reach]);
    }
    ctx.save();
    ctx.setLineDash(chasing ? [5, 5] : [3, 5]);
    polygon(ctx, points, cone, ink, 1.6);
    ctx.restore();
    if (searching) {
      oval(ctx, f.lastSeen.x, f.lastSeen.y, 12 + Math.sin(time * 5) * 3, 7, null, '#8b663ba8', 1.5);
    }
  }

  function alertMark(ctx, farmer, time) {
    if (farmer.mode === 'patrol') return;
    const chase = farmer.mode === 'chase';
    const x = farmer.x + (chase ? farmer.facing * 9 : 0);
    const y = farmer.y - 130 + Math.sin(time * 6) * 2;
    const radius = chase ? 19 : 16;
    const points = [];
    for (let i = 0; i < 20; i++) {
      const a = i * TAU / 20 + .16;
      const r = i % 2 ? radius * .80 : radius;
      points.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    polygon(ctx, points, chase ? '#9d3d34' : '#8b653c', '#fff1bf', 2.3);
    label(ctx, chase ? '!' : farmer.mode === 'search' ? '?' : '✦', x, y - 1, '#fff0c8', chase ? 28 : 22);
    if (farmer.flair > .6 && chase) {
      line(ctx, [[x + 24, y - 14], [x + 34, y - 23]], '#a34d37', 2);
      line(ctx, [[x - 21, y - 14], [x - 30, y - 21]], '#a34d37', 2);
    }
  }

  function drawPickup(ctx, pickup, time) {
    if (pickup.taken) return;
    const { x, y } = pickup;
    const lift = 9 + Math.sin(time * 3 + x) * 2;
    oval(ctx, x, y + 4, 11, 5, '#6948322d');
    oval(ctx, x, y - lift, 10, 10, '#ffdc7b45');
    kernel(ctx, x, y - lift, .96);
    sparkle(ctx, x + 12, y - lift - 9, 5, '#fff5bc');
  }

  function decoyArt(ctx, corn) {
    if (!corn) return;
    if (corn.airborne) {
      const t = clamp(corn.time / .34, 0, 1);
      const x = lerp(corn.fromX, corn.x, t);
      const y = lerp(corn.fromY, corn.y, t);
      oval(ctx, x, y, 9, 4, '#4b3a303f');
      kernel(ctx, x, y - 60 * Math.sin(t * Math.PI) - 12, 1.03, t * 8);
    } else {
      const ripple = (corn.time - .34) * 2.7 % 1;
      oval(ctx, corn.x, corn.y, 15 + ripple * 27, 9 + ripple * 14, null, '#b76b3d9e', 1.7);
      oval(ctx, corn.x, corn.y + 3, 14, 6, '#4b3a3031');
      kernel(ctx, corn.x - 5, corn.y, .73, -.6);
      kernel(ctx, corn.x + 5, corn.y + 2, .7, .87);
    }
  }

  function heatFloor(ctx, stage, phase, time) {
    const { x, y, w, h } = stage.heat;
    const hot = phase === 'hot';
    box(ctx, x, y, w, h, 6,
      hot ? '#cf713b73' : phase === 'warning' ? '#f3ae544f' : '#8c755319',
      hot ? '#9b442f' : '#99744690', 1.7);
    ctx.save();
    path(ctx, c => c.roundRect(x, y, w, h, 5));
    ctx.clip();
    for (let i = -4; i < 12; i++) {
      line(ctx, [[x + i * 25, y + h], [x + h * .65 + i * 25, y]],
        hot ? '#ffcc7977' : '#b2773955', hot ? 8 : 4);
    }
    ctx.restore();
    const lamp = hot ? '#b04c33' : phase === 'warning' ? '#a37438' : '#635f48';
    box(ctx, x + w / 2 - 42, y + h - 24, 84, 22, 4, lamp, '#ffe8b9bc', 1);
    label(ctx, hot ? 'HOT' : phase === 'warning' ? 'HEATING' : 'HEAT ZONE', x + w / 2, y + h - 13, '#fff1c5', 13);
    if (hot) {
      for (let i = 0; i < 6; i++) sparkle(ctx, x + 22 + i * 27, y + 32 + Math.sin(time * 8 + i) * 12, 3.5, '#ffe3a5');
    }
  }

  function ovenGlow(ctx, oven, phase, time) {
    const { x, y, w } = oven;
    const hot = phase === 'hot';
    const core = hot ? '#ffb550' : '#d1713d';
    const glow = ctx.createRadialGradient(x + w * .5, y + 54, 5, x + w * .5, y + 54, 90);
    glow.addColorStop(0, hot ? '#ffd080bb' : '#ff9a5b33');
    glow.addColorStop(1, '#ff8a4500');
    oval(ctx, x + w * .5, y + 55, 96, 58, glow);
    ctx.save();
    path(ctx, c => c.roundRect(x + 17, y + 31, w - 34, 39, 5));
    ctx.clip();
    box(ctx, x + 16, y + 47, w - 32, 29, 2, hot ? '#c65b2d' : '#98462f');
    for (let i = 0; i < 7; i++) {
      const mx = x + 28 + i * 19;
      const my = y + 72;
      const height = (hot ? 37 : 21) + Math.sin(time * 11 + i * 1.47) * 5;
      path(ctx, c => {
        c.moveTo(mx - 10, my);
        c.quadraticCurveTo(mx - 17, my - height * .42, mx - 3, my - height * .58);
        c.quadraticCurveTo(mx + 2, my - height * .81, mx - 3, my - height);
        c.quadraticCurveTo(mx + 14, my - height * .68, mx + 10, my - height * .46);
        c.quadraticCurveTo(mx + 19, my - height * .52, mx + 12, my);
        c.closePath();
      }, i % 2 ? '#eda34d' : core);
    }
    box(ctx, x + 17, y + 32, w - 34, 38, 5, null, '#ebaf6a', 1.4);
    ctx.restore();
    box(ctx, x + w / 2 - 36, y - 39, 72, 24, 4, '#243b32', '#f0c780', 1);
    label(ctx, 'OVEN', x + w / 2, y - 27, '#fce6ae', 15);
    if (hot) {
      for (let i = 0; i < 3; i++) {
        const xx = x + 39 + i * 47;
        const yy = y + 113 + Math.sin(time * 6 + i) * 5;
        path(ctx, c => {
          c.moveTo(xx, yy + 29);
          c.bezierCurveTo(xx - 12, yy + 15, xx + 13, yy + 13, xx + 5, yy);
        }, null, '#ffebaf93', 2);
      }
    }
  }

  function knifePath(ctx, stage, blade) {
    const { start, end } = stage.knife;
    const trace = c => {
      c.moveTo(start.x, start.y);
      c.lineTo(end.x, end.y);
    };
    path(ctx, trace, null, blade.active || blade.warning ? '#b4533a42' : '#814f3a24', 29);
    ctx.save();
    ctx.setLineDash([8, 7]);
    path(ctx, trace, null, blade.active || blade.warning ? '#923f34be' : '#98633c86', 2.8);
    ctx.restore();
    const iconX = start.x - 12;
    const iconY = start.y + 15;
    polygon(ctx, [[iconX, iconY - 13], [iconX + 14, iconY + 11], [iconX - 14, iconY + 11]],
      '#a44837', '#ffe4a8', 1.5);
    label(ctx, '!', iconX, iconY + 3, '#fff5cc', 16);
    box(ctx, start.x + 24, start.y - 19, 119, 22, 4, '#643b30', '#f3deb0', 1);
    label(ctx, 'CARVING KNIFE', start.x + 83.5, start.y - 8, '#fff3ca', 13);
  }

  function reticle(ctx, run, pointer) {
    if (!pointer || run.end) return;
    const target = aimCorn(run, pointer);
    if (distance(run.turkey, target) < 20) return;
    const ready = run.tossWait < .01 && run.corn > 0;
    ctx.save();
    ctx.setLineDash([2, 4]);
    oval(ctx, target.x, target.y, 12, 12, null, ready ? '#66452db5' : '#66452d75', 1.3);
    ctx.restore();
    oval(ctx, target.x, target.y, 2.2, 2.2, ready ? '#fff6cc' : '#7d604b');
  }

  function particles(ctx, run) {
    for (const p of run.particles) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, p.lifetime / p.max * 1.6);
      if (p.kind === 'dust') {
        oval(ctx, p.x, p.y, p.size * 1.32, p.size * .75, '#f9ddb0bb');
      } else if (p.kind === 'corn') {
        kernel(ctx, p.x, p.y, p.size / 9, p.rotation);
      } else {
        feather(ctx, p.x, p.y, p.size * 3.5, p.size * .85, p.rotation, '#ffdb90', '#a66444');
      }
      ctx.restore();
    }
  }

  function turkeyActor(ctx, p) {
    const s = clamp(1 - p.z / 106, .45, 1);
    oval(ctx, p.x + 2, p.y + 2, 23 * s, 8 * s, '#50392d48');
    if (p.hidden) {
      oval(ctx, p.x, p.y + 1, 20, 8, null, '#3e5c37b3', 2);
    }
    drawTurkey(ctx, p.x, p.y - p.z, {
      scale: 1.09, face: p.facing, gait: p.gait, moving: p.moving,
      flying: p.jumping, crouch: p.sneaking, impact: p.impact / .16,
      flash: p.invulnerable > 0 && Math.floor(p.invulnerable * 14) % 2 === 0,
    });
  }

  function worldActors(ctx, run, pointer) {
    const { stage, farmer, turkey, stageTime } = run;
    const kitchen = stage.id === 'kitchen';
    const drawables = stage.blocks.map(block => ({
      y: block.y + block.h,
      paint: () => kitchen ? drawKitchenProp(ctx, block) : drawFarmProp(ctx, block),
    }));
    let blade;
    let phase;
    if (kitchen) {
      phase = ovenPhase(stage, stageTime);
      blade = bladeState(stage, stageTime);
      heatFloor(ctx, stage, phase, stageTime);
      knifePath(ctx, stage, blade);
      const oven = stage.blocks.find(prop => prop.kind === 'oven');
      drawables.push({ y: oven.y + oven.h + .1, paint: () => ovenGlow(ctx, oven, phase, stageTime) });
      if (!blade.active && !blade.warning) {
        const board = stage.blocks.find(prop => prop.kind === 'cutting');
        drawables.push({
          y: board.y + board.h + .1,
          paint: () => drawKnife(ctx, board.x + 59, board.y + 9, -.13, false, .59),
        });
      }
    }
    vision(ctx, stage, farmer, stageTime);
    for (const pickup of run.pickups) drawPickup(ctx, pickup, stageTime);
    reticle(ctx, run, pointer);

    drawables.push(
      { y: turkey.y, paint: () => turkeyActor(ctx, turkey) },
      { y: farmer.y, paint: () => {
        oval(ctx, farmer.x + 3, farmer.y + 2, 26, 9, '#49352f48');
        drawFarmer(ctx, farmer.x, farmer.y, {
          scale: 1.05, face: farmer.facing, gait: farmer.gait, moving: farmer.moving,
          chase: farmer.mode === 'chase', kitchen,
        });
      } },
    );
    for (const cover of stage.cover) {
      drawables.push({ y: cover.y + cover.h * .8, paint: () => patch(ctx, cover, !kitchen, true) });
    }
    drawables.sort((a, b) => a.y - b.y);
    for (const item of drawables) item.paint();
    decoyArt(ctx, run.decoy);
    particles(ctx, run);
    if (blade?.active) drawKnife(ctx, blade.x, blade.y, blade.angle, true, .94);
    else if (blade?.warning) drawKnife(ctx, blade.x, blade.y - 4, blade.angle - .18, false, .61);
    alertMark(ctx, farmer, stageTime);
  }

  function makeRenderer(canvas) {
    const ctx = canvas.getContext('2d', { alpha: false });
    let cachedKey = '';
    const backdrop = document.createElement('canvas');
    backdrop.width = canvas.width;
    backdrop.height = canvas.height;
    const ground = backdrop.getContext('2d', { alpha: false });
    ground.lineCap = 'round';
    ground.lineJoin = 'round';

    return (view, run, time, seed, pointer) => {
      const ingame = view === 'play' || view === 'pause';
      const key = ingame ? `${run.stage.id}:${run.seed}` : `${view}:${seed}`;
      if (key !== cachedKey) {
        if (ingame) worldBackdrop(ground, run.stage, run.seed);
        else menuBackdrop(ground, view, seed);
        cachedKey = key;
      }
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (ingame) {
        box(ctx, 0, 0, 1280, 720, 0, '#192823');
        const shake = run.shake;
        if (shake) ctx.translate(Math.sin(time * 99) * shake * .61, Math.cos(time * 81) * shake * .39);
        ctx.drawImage(backdrop, 0, 0);
        worldActors(ctx, run, pointer);
      } else {
        ctx.drawImage(backdrop, 0, 0);
        menuActors(ctx, view, time);
      }
      ctx.restore();
    };
  }

  Object.assign(Thyme, { makeRenderer });
})();
