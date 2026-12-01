import { HEIGHT, TAU, WIDTH, clamp, distance, xy } from './config.js';
import { box, disk, glow, line, path, textAt } from './draw.js';
import { launcherCup } from './levels.js';
import { drawJoint, drawPart } from './materials.js';
import { pinPosition } from './physics.js';
import { drawWeather, makeBackdrop } from './scenery.js';

function plate(ctx, text, x, y, accent, width = 70) {
  box(ctx, x - width / 2, y - 13, width, 26, 4, '#253833', '#b9b4948c', 1.4);
  box(ctx, x - width / 2 + 3, y - 9, 3, 18, 1, accent);
  textAt(ctx, text, x + 1.5, y, 16, '#fff1cf', 'center', 'Barlow, sans-serif');
}

function tick(ctx, point, color, r = 7) {
  line(ctx, point.x - r, point.y, point.x + r, point.y, color, 1.6);
  line(ctx, point.x, point.y - r, point.x, point.y + r, color, 1.6);
}

function markedRing(ctx, x, y, radius, color) {
  ctx.setLineDash([5, 4]);
  disk(ctx, x, y, radius, null, color, 1.6);
  ctx.setLineDash([]);
  tick(ctx, xy(x, y), color, 6);
}

function pennant(ctx, x, y, width, time, color) {
  path(ctx, [[x, y], [x + width * 0.47, y + Math.sin(time * 4) * 3],
    [x + width, y + 5 + Math.sin(time * 6) * 4], [x + width - 9, y + 15],
    [x + width, y + 28 + Math.sin(time * 5) * 2], [x + width * 0.47, y + 24], [x, y + 25]],
  color, '#704736', 1.3);
  line(ctx, x + 2, y + 4, x + width * 0.79, y + 6, '#ffdbac7b', 1.2);
}

function targets(ctx, world, running, time) {
  const level = world.level;
  const bright = level.accent;
  switch (level.id) {
    case 'gorge': {
      const { x, y } = level.flag;
      const top = y - 116;
      glow(ctx, x, top + 10, 57, '#f8edaa62');
      line(ctx, x - 2, top - 8, x - 2, y, '#6d5740', 7);
      line(ctx, x - 4, top, x - 4, y, '#ffdb9a', 1.7);
      pennant(ctx, x + 1, top, 57, time, '#e58754');
      disk(ctx, x - 2, top - 9, 5, '#fed68d', '#8a6444', 1.5);
      plate(ctx, 'FLAG', x + 20, top - 28, bright, 65);
      ctx.setLineDash([8, 5]);
      line(ctx, x - 49, y - 3, x + 68, y - 3, '#fff2b4b8', 2);
      ctx.setLineDash([]);
      break;
    }
    case 'siege': {
      const { x, y } = level.target;
      plate(ctx, 'KEEP', x, y - 10, bright);
      line(ctx, x, y + 5, x, y + 24, '#735c4290', 1.6);
      const crest = world.byId.get(world.data.targets.at(-1));
      if (crest) {
        const { position, angle } = crest.body;
        ctx.save();
        ctx.translate(position.x + 8, position.y);
        ctx.rotate(angle);
        line(ctx, 0, -50, 0, -12, '#71503b', 3);
        disk(ctx, 0, -52, 3.3, '#c99661');
        pennant(ctx, 1, -49, 38, time, '#c76649');
        ctx.restore();
      }
      const cup = launcherCup(world);
      if (cup && running) {
        plate(ctx, 'SLING', 301, 405, bright, 66);
        line(ctx, 301, 419, 306, 443, '#735c4290', 1.6);
      } else if (cup && !world.byId.has(world.data.launcher.loaded)) {
        markedRing(ctx, cup.x, cup.y, 24, '#fff2c8');
        plate(ctx, 'LOAD', cup.x, cup.y - 43, bright);
      }
      break;
    }
    case 'warehouse': {
      const { x, y } = level.target;
      plate(ctx, 'CRATE STACK', x, y - 12, bright, 130);
      const capstan = world.byId.get(world.data.capstan);
      if (capstan) {
        const hub = capstan.body.position;
        plate(ctx, 'CAPSTAN', hub.x + 28, hub.y - 76, '#efba78', 104);
        line(ctx, hub.x + 12, hub.y - 63, hub.x + 5, hub.y - 54, '#e9bf8c99', 1.5);
      }
      if (!running && !world.parts.some(part => part.kind === 'charge')) {
        const start = level.release;
        markedRing(ctx, start.x, start.y, 23, '#ffe5af');
        plate(ctx, 'DROP CHARGE', start.x, start.y - 43, bright, 129);
      }
      break;
    }
    case 'mill': {
      const dock = level.dock;
      plate(ctx, 'UPPER DOCK', dock.x + 51, dock.y - 86, bright, 128);
      ctx.strokeStyle = '#f0d7acaa';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(dock.x - 8, dock.y - 59, 138, 58);
      ctx.setLineDash([]);
      const cargo = world.byId.get(world.data.cargo);
      if (!running && cargo) {
        const p = cargo.body.position;
        plate(ctx, 'PARCEL', p.x, p.y - 42, bright, 83);
      }
      break;
    }
  }
}

function bridgeGuide(ctx, world) {
  const guide = world.level.guide;
  if (!guide || world.parts.some(part => part.paid && part.kind === 'plank' &&
    part.body.position.x > 380 && part.body.position.x < 820)) return;
  const { from, to, text } = guide;
  box(ctx, from.x, from.y - 8, to.x - from.x, 16, 3, '#e6f4cf59');
  ctx.setLineDash([7, 5]);
  line(ctx, from.x, from.y, to.x, to.y, '#fff7c3', 2.5);
  ctx.setLineDash([]);
  tick(ctx, from, '#fff7c3');
  tick(ctx, to, '#fff7c3');
  plate(ctx, text, (from.x + to.x) / 2, from.y - 29, world.level.accent, 124);
}

function toolGhost(ctx, tools) {
  const cursor = tools.pointer;
  if (!cursor) return;
  const kind = tools.selected;
  const bright = '#fff3c6';
  if (kind === 'grab' || kind === 'erase') {
    const part = tools.app.world.pick(cursor, true);
    markedRing(ctx, cursor.x, cursor.y, kind === 'erase' ? 12 : 9, part ? (kind === 'erase' ? '#ffc1ac' : bright) : '#e0eee080');
    return;
  }
  if (tools.endpoint) {
    const origin = pinPosition(tools.endpoint);
    ctx.setLineDash([5, 5]);
    line(ctx, origin.x, origin.y, cursor.x, cursor.y, bright, 1.9);
    ctx.setLineDash([]);
    disk(ctx, origin.x, origin.y, 6, '#4a5648', bright, 2);
  }
  const sizes = {
    crate: [44, 44, 0], wheel: [42, 42, 21], anchor: [24, 24, 12],
    charge: [44, 44, 22], balloon: [42, 42, 21], plank: [108, 17, 0],
  };
  if (sizes[kind]) {
    const [w, h, r] = sizes[kind];
    const plan = kind === 'plank' ? tools.plankPlan(cursor) : { at: cursor, options: { angle: tools.angle } };
    const blocked = kind !== 'anchor' && kind !== 'balloon' && tools.app.world.surface(plan.at);
    ctx.save();
    ctx.globalAlpha = 0.53;
    drawPart(ctx, { id: 1, kind, body: { position: plan.at, angle: plan.options.angle }, width: plan.options.width ?? w, height: h, radius: r });
    ctx.restore();
    ctx.save();
    ctx.translate(plan.at.x, plan.at.y);
    ctx.rotate(plan.options.angle);
    ctx.setLineDash([4, 4]);
    const color = blocked ? '#ffad92' : '#fff9cf';
    if (r) disk(ctx, 0, 0, r + 1.8, null, color, 1.4);
    else box(ctx, -(plan.options.width ?? w) / 2 - 1, -h / 2 - 1, (plan.options.width ?? w) + 2, h + 2, 3, null, color, 1.4);
    ctx.restore();
    if (tools.start && distance(tools.start, cursor) >= 11) {
      plate(ctx, `${Math.round(plan.options.width)} PX`, plan.at.x, plan.at.y - 28, bright, 64);
    }
  }
  tick(ctx, cursor, bright, 5);
}

export class WorkshopRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.backdrops = new Map();
  }

  resize(scale) {
    const density = clamp(window.devicePixelRatio * scale, 1, 2);
    this.canvas.width = Math.round(WIDTH * density);
    this.canvas.height = Math.round(HEIGHT * density);
  }

  backdrop(level, seed) {
    const key = `${level.id}.${seed}`;
    if (!this.backdrops.has(key)) this.backdrops.set(key, makeBackdrop(level, seed));
    return this.backdrops.get(key);
  }

  paint(app) {
    const { world, screen, running } = app;
    const ctx = this.ctx;
    const { level, time, effects, seed } = world;
    const title = screen === 'title';
    const move = running && !app.shot ? effects.offset() : xy(0, 0);
    ctx.setTransform(this.canvas.width / WIDTH, 0, 0, this.canvas.height / HEIGHT, 0, 0);
    ctx.drawImage(this.backdrop(level, seed), 0, 0);
    ctx.save();
    ctx.translate(move.x, move.y);
    drawWeather(ctx, level, time, seed);
    effects.drawUnder(ctx);
    for (const joint of world.joints) {
      if (joint.kind === 'rope' || joint.kind === 'spring') drawJoint(ctx, joint, time);
    }
    for (const part of world.parts) drawPart(ctx, part, time);
    for (const joint of world.joints) {
      if (joint.kind === 'hinge' || joint.kind === 'motor') drawJoint(ctx, joint, time);
    }
    effects.drawOver(ctx);
    if (!title) targets(ctx, world, running, time);
    if (screen === 'play' && !running && !app.shot) bridgeGuide(ctx, world);
    if (screen === 'play' && !app.shot) toolGhost(ctx, app.tools);
    ctx.restore();
  }
}
