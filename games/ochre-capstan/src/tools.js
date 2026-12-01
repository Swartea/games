import { CAPSTAN_MOTOR_FRAME } from './capstan.js';
import { PART_LIMIT, clamp, distance, xy } from './config.js';
import { launcherCup } from './levels.js';
import { latchCharge, tieBalloon } from './mechanisms.js';
import { CONNECTORS, TOOLS } from './parts.js';
import { pin, pinPosition, ropeCurve } from './physics.js';

const { Body, Sleeping } = globalThis.Matter;

function segmentDistance(point, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const progress = clamp(((point.x - a.x) * dx + (point.y - a.y) * dy) / Math.max(1, dx * dx + dy * dy), 0, 1);
  return distance(point, xy(a.x + progress * dx, a.y + progress * dy));
}

function jointDistance(point, joint) {
  const { a, b, sag } = joint.kind === 'rope'
    ? ropeCurve(joint)
    : { a: pinPosition(joint.a), b: pinPosition(joint.b), sag: 0 };
  if (joint.kind === 'motor' && joint.a.part?.kind === 'capstan') {
    const { x, y, width, height } = CAPSTAN_MOTOR_FRAME;
    const dx = point.x - a.x - x;
    const dy = point.y - a.y - y;
    if (dx >= 0 && dx <= width && dy >= 0 && dy <= height) return 0;
  }
  if (!sag) return segmentDistance(point, a, b);
  let nearest = Infinity;
  let from = a;
  for (let i = 1; i <= 8; i++) {
    const t = i / 8;
    const to = xy(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t + 2 * t * (1 - t) * sag);
    nearest = Math.min(nearest, segmentDistance(point, from, to));
    from = to;
  }
  return nearest;
}

export class BuildTools {
  constructor(app) {
    this.app = app;
    this.reset();
  }

  reset(tool = 'crate') {
    this.cancel();
    this.selected = tool;
    this.angle = 0;
    this.pointer = null;
  }

  choose(tool) {
    if (!this.app.canUse(tool)) {
      this.app.notice(`${TOOLS[tool].name} is locked. Try it on the Shop Floor.`);
      return;
    }
    this.cancel();
    this.selected = tool;
    this.app.notice('');
    this.app.ui.updateTool();
  }

  cancel() {
    if (this.drag?.constraint) this.app.world.release(this.drag.constraint);
    this.drag = null;
    this.start = null;
    this.endpoint = null;
  }

  rotate(direction) {
    const angle = direction * Math.PI / 12;
    this.angle = (this.angle + angle) % (Math.PI * 2);
    if (this.drag && !this.drag.constraint) {
      Body.setAngle(this.drag.part.body, this.drag.part.body.angle + angle);
    }
  }

  point(position, snap) {
    return snap ? xy(Math.round(position.x / 8) * 8, Math.round(position.y / 8) * 8) : position;
  }

  move(position, shift) {
    this.pointer = this.point(position, shift);
    if (!this.drag || !this.app.world.byId.has(this.drag.part.id)) return;
    const { constraint, part, offset } = this.drag;
    if (constraint) {
      constraint.pointA = { ...this.pointer };
      Sleeping.set(part.body, false);
    } else {
      const x = clamp(this.pointer.x + offset.x, 14, 1266);
      const y = clamp(this.pointer.y + offset.y, 118, 565);
      Body.setPosition(part.body, xy(x, y));
      Body.setVelocity(part.body, xy(0, 0));
      Body.setAngularVelocity(part.body, 0);
    }
  }

  press(position, shift, erase = false) {
    const point = this.point(position, shift);
    this.pointer = point;
    const tool = erase ? 'erase' : this.selected;
    if (tool === 'erase') {
      this.erase(point);
      return;
    }
    if (tool === 'grab') {
      const part = this.app.world.pick(point, true);
      if (part) {
        this.app.world.wakeNeighbors(part.body);
        const p = part.body.position;
        const offset = xy(p.x - point.x, p.y - point.y);
        this.drag = { part, offset, constraint: this.app.running && !part.body.isStatic ? this.app.world.grab(part, point) : null };
      } else this.app.notice('Pick a part you can move.');
      return;
    }
    if (CONNECTORS.has(tool)) this.connect(point, shift);
    else if (tool === 'plank') this.start = point;
    else this.place(tool, point);
  }

  release(position, shift) {
    if (this.drag) {
      if (this.drag.constraint) this.app.world.release(this.drag.constraint);
      this.drag = null;
    }
    if (!this.start) return;
    const plan = this.plankPlan(this.point(position, shift));
    this.start = null;
    this.place('plank', plan.at, plan.options);
  }

  plankPlan(point) {
    const from = this.start ?? point;
    const size = distance(from, point);
    if (size < 11) return { at: from, options: { angle: this.angle, width: 108 } };
    const angle = Math.atan2(point.y - from.y, point.x - from.x);
    const width = clamp(size, 27, 470);
    const at = xy(from.x + Math.cos(angle) * width / 2, from.y + Math.sin(angle) * width / 2);
    return { at, options: { angle, width } };
  }

  place(tool, point, options = {}) {
    const { world, audio } = this.app;
    if (world.used >= PART_LIMIT) {
      this.app.notice('Part limit reached. Erase something to make room.');
      return;
    }
    const socket = tool === 'charge' ? launcherCup(world) : null;
    const at = socket && distance(point, socket) < 48 ? socket : point;
    const attachment = tool === 'balloon' ? world.pick(point) : null;
    if (tool !== 'anchor' && !attachment && world.surface(at)) {
      this.app.notice('Place it just above the surface.');
      return;
    }
    const part = tool === 'balloon'
      ? tieBalloon(world, at, attachment)
      : world.add(tool, at.x, at.y, { angle: this.angle, ...options });
    if (!part) return;
    if (tool === 'charge' && latchCharge(world, part)) this.app.notice('Sling loaded. Press F to fire.');
    else this.app.notice('');
    audio.place(part.material);
  }

  connect(point, reverse) {
    const { world, audio } = this.app;
    const part = world.pick(point);
    const centered = part && ['wheel', 'anchor', 'capstan'].includes(part.kind);
    const at = centered ? part.body.position : point;
    const endpoint = pin(part, at);
    const tool = this.selected;
    if (this.endpoint?.part && !world.byId.has(this.endpoint.part.id)) this.endpoint = null;

    if (!part && !world.surface(point)) {
      this.app.notice('Choose a part, an anchor or the ground.');
      return;
    }
    if (!this.endpoint) {
      if (tool === 'motor' && (!part || part.body.isStatic)) {
        this.app.notice('Pick a wheel, beam, or drum for the motor first.');
        return;
      }
      this.endpoint = endpoint;
      this.app.notice('Choose the second attachment.');
      return;
    }
    if (this.endpoint.part === part) {
      this.app.notice('Choose a different part or a fixed surface.');
      return;
    }
    const sharedPivot = tool === 'hinge' || tool === 'motor';
    if (sharedPivot && distance(pinPosition(this.endpoint), at) > 106) {
      this.app.notice('Move the mount closer to the pivot.');
      return;
    }
    const second = sharedPivot ? pin(part, pinPosition(this.endpoint)) : endpoint;
    const joint = world.join(tool, this.endpoint, second, { direction: reverse ? -1 : 1 });
    this.endpoint = null;
    this.app.notice(joint ? '' : 'Part limit reached. Erase a part to add a joint.');
    if (joint) audio.place('iron');
  }

  erase(point) {
    const { world, audio } = this.app;
    const part = world.pick(point, true);
    const joint = world.joints.find(link => link.editable && jointDistance(point, link) < (part ? 4 : 10));
    if (joint) world.removeJoint(joint);
    else if (part) world.remove(part);
    else return;
    this.endpoint = null;
    this.app.notice('');
    audio.creak();
  }
}
