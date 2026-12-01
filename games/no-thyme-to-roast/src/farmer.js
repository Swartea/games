'use strict';

(() => {
  const { clamp, distance, turn, clearPoint, clearLine, sightDistance, moveOnFloor } = Thyme;
  const RADIUS = 19;
  const HALF_CONE = .55;
  const navCache = new WeakMap();

  function navigation(stage) {
    if (navCache.has(stage)) return navCache.get(stage);
    const nodes = new Map();
    const { x, y, w, h } = stage.bounds;
    for (let col = 0; 21 + col * 28 < w - RADIUS; col++) {
      for (let row = 0; 21 + row * 28 < h - RADIUS; row++) {
        const px = x + 21 + col * 28;
        const py = y + 21 + row * 28;
        if (clearPoint(stage, px, py, RADIUS)) {
          nodes.set(`${col},${row}`, { x: px, y: py, col, row, neighbors: [] });
        }
      }
    }
    for (const node of nodes.values()) {
      for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          if (!dx && !dy) continue;
          const next = nodes.get(`${node.col + dx},${node.row + dy}`);
          if (next && clearLine(stage, node, next, RADIUS)) node.neighbors.push(next);
        }
      }
    }
    const grid = [...nodes.values()];
    navCache.set(stage, grid);
    return grid;
  }

  function nearestNode(stage, grid, point) {
    let closest;
    let best = Infinity;
    for (const node of grid) {
      const cost = (node.x - point.x) ** 2 + (node.y - point.y) ** 2;
      if (cost < best && clearLine(stage, point, node, RADIUS)) {
        best = cost;
        closest = node;
      }
    }
    return closest;
  }

  function route(stage, from, to) {
    const grid = navigation(stage);
    const start = nearestNode(stage, grid, from);
    const goal = nearestNode(stage, grid, to);
    if (!start || !goal) return [];
    const open = [start];
    const costs = new Map([[start, 0]]);
    const parents = new Map();
    const priority = node => costs.get(node) + distance(node, goal);

    while (open.length) {
      let best = 0;
      for (let i = 1; i < open.length; i++) {
        if (priority(open[i]) < priority(open[best])) best = i;
      }
      const current = open.splice(best, 1)[0];
      if (current === goal) {
        const path = [to];
        for (let node = goal; node; node = parents.get(node)) path.unshift(node);
        return path;
      }
      for (const next of current.neighbors) {
        const cost = costs.get(current) + distance(current, next);
        if (cost >= (costs.get(next) ?? Infinity)) continue;
        costs.set(next, cost);
        parents.set(next, current);
        if (!open.includes(next)) open.push(next);
      }
    }
    return [];
  }

  function makeFarmer(stage) {
    return {
      x: stage.patrol[0][0], y: stage.patrol[0][1], radius: RADIUS,
      angle: stage.farmer.angle, facing: -1, mode: 'patrol', wait: .9, waypoint: 1,
      gait: 0, notice: 0, lost: 0, clock: 0, lastSeen: null, lure: null,
      path: [], replan: 0, flair: 0, moving: 0,
    };
  }

  function setMode(farmer, mode) {
    farmer.mode = mode;
    farmer.clock = 0;
    farmer.replan = 0;
    farmer.path = [];
    farmer.flair = mode === 'chase' ? 1.45 : .7;
  }

  function distract(run, corn) {
    const farmer = run.farmer;
    if (distance(farmer, corn) > 430 || distance(farmer, run.turkey) < 60) return false;
    farmer.lure = corn;
    farmer.notice = 0;
    setMode(farmer, 'lure');
    return true;
  }

  function turkeyVisible(stage, f, p, range) {
    const d = distance(f, p);
    const angle = Math.atan2(p.y - f.y, p.x - f.x);
    if (p.hidden && d > 34) return false;
    if (sightDistance(stage, f, angle, d) < d - 1) return false;
    const hears = d < (p.sneaking ? 31 : 74) && p.moving > 0.25;
    const view = d < range && Math.abs(turn(f.angle, angle)) < (f.mode === 'chase' ? 1.08 : HALF_CONE);
    return d < 37 || hears || view;
  }

  function pursuitTarget(stage, f, p) {
    const b = stage.bounds;
    const x = clamp(p.x + p.vx * stage.farmer.predict, b.x + RADIUS, b.x + b.w - RADIUS);
    const y = clamp(p.y + p.vy * stage.farmer.predict, b.y + RADIUS, b.y + b.h - RADIUS);
    if (clearPoint(stage, x, y, RADIUS)) return { x, y };
    if (clearPoint(stage, p.x, p.y, RADIUS)) return { x: p.x, y: p.y };
    // The farmer needs a wider path than the turkey along counters and walls.
    const angle = Math.atan2(f.y - p.y, f.x - p.x);
    for (const turn of [0, .65, -.65, 1.3, -1.3, 2, -2, Math.PI]) {
      const nearby = { x: p.x + Math.cos(angle + turn) * 18, y: p.y + Math.sin(angle + turn) * 18 };
      if (clearPoint(stage, nearby.x, nearby.y, RADIUS)) return nearby;
    }
    return f.lastSeen ?? { x: f.x, y: f.y };
  }

  function walkTo(stage, f, target, speed, dt) {
    if (!target) { f.moving = 0; return; }
    let next = target;
    if (!clearLine(stage, f, target, RADIUS)) {
      if (f.replan <= 0) {
        f.path = route(stage, f, target);
        f.replan = .28;
      }
      while (f.path.length && distance(f, f.path[0]) < 12) f.path.shift();
      next = f.path[0] ?? target;
    }
    const d = distance(f, next);
    if (d < 3) { f.moving = 0; return; }
    const angle = Math.atan2(next.y - f.y, next.x - f.x);
    f.angle += clamp(turn(f.angle, angle), -8 * dt, 8 * dt);
    if (Math.abs(next.x - f.x) > 3) f.facing = Math.sign(next.x - f.x);
    const length = Math.min(speed * dt, d);
    const { x, y } = f;
    moveOnFloor(stage, f, (next.x - x) * length / d, (next.y - y) * length / d);
    f.moving = distance(f, { x, y }) / dt;
    f.gait += f.moving * dt * .046;
  }

  function updateFarmer(run, dt) {
    const { stage, farmer: f, turkey: p } = run;
    const d = distance(f, p);
    const sight = stage.farmer.sight * (p.sneaking ? .65 : 1);
    const visible = turkeyVisible(stage, f, p, sight);
    f.clock += dt;
    f.replan -= dt;
    f.flair = Math.max(0, f.flair - dt);

    if (f.mode === 'chase') {
      if (visible) {
        f.lastSeen = pursuitTarget(stage, f, p);
        f.lost = 0;
      } else {
        f.lost += dt;
        if (f.lost > .73) setMode(f, 'search');
      }
    } else {
      const canSpot = f.mode !== 'lure' || d < 57;
      f.notice = clamp(f.notice + (visible && canSpot ? dt : -dt * 2), 0, 1);
      if (f.notice > (d < 53 ? .10 : .22)) {
        f.lastSeen = pursuitTarget(stage, f, p);
        f.lost = 0;
        setMode(f, 'chase');
        run.events.push('spot');
      }
    }

    if (f.mode === 'chase') {
      walkTo(stage, f, f.lastSeen, stage.farmer.chase, dt);
    } else if (f.mode === 'search') {
      if (distance(f, f.lastSeen) > 15 && f.clock < 2.55) {
        walkTo(stage, f, f.lastSeen, stage.farmer.pace * 1.19, dt);
      } else {
        f.moving = 0;
        f.angle += dt * 1.9;
        if (f.clock > 3.35) setMode(f, 'patrol');
      }
    } else if (f.mode === 'lure') {
      if (distance(f, f.lure) > 16) walkTo(stage, f, f.lure, stage.farmer.pace * 1.6, dt);
      else f.moving = 0;
      if (f.clock > 2.7) setMode(f, 'patrol');
    } else {
      const [x, y] = stage.patrol[f.waypoint];
      if (f.wait > 0) {
        f.wait -= dt;
        f.moving = 0;
        f.angle += clamp(turn(f.angle, Math.atan2(y - f.y, x - f.x)), -dt * 1.45, dt * 1.45);
      } else {
        walkTo(stage, f, { x, y }, stage.farmer.pace, dt);
        if (distance(f, { x, y }) < 11) {
          f.waypoint = (f.waypoint + 1) % stage.patrol.length;
          f.wait = .5;
        }
      }
    }

    return distance(f, p) < 30 && p.z < 27 &&
      sightDistance(stage, f, Math.atan2(p.y - f.y, p.x - f.x), distance(f, p)) >= distance(f, p) - 1;
  }

  Object.assign(Thyme, { HALF_CONE, makeFarmer, updateFarmer, distract });
})();
