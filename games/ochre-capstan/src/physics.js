// Owns the Matter bodies, build joints, and rewind snapshots for a workshop.
import { FIXED_STEP, PART_LIMIT, clamp, distance, randomSource, rotate, xy } from './config.js';
import { makePart } from './parts.js';

const { Body, Composite, Constraint, Engine, Events, Query, Sleeping } = globalThis.Matter;

const LINKS = {
  hinge: { stiffness: 0.94, damping: 0.12 },
  spring: { stiffness: 0.029, damping: 0.065 },
  rope: { stiffness: 0.88, damping: 0.09 },
  motor: { stiffness: 0.96, damping: 0.13 },
  sling: { stiffness: 0.96, damping: 0.15 },
};

const PIVOTS = new Set(['hinge', 'motor', 'sling']);
const BLAST_RADIUS = 186;
const SUPPORT_GAP = 7;

export function pin(part, point) {
  if (!part) return { part: null, local: { ...point } };
  const { position, angle } = part.body;
  const displacement = xy(point.x - position.x, point.y - position.y);
  return { part, local: rotate(displacement, -angle) };
}

export function pinPosition(endpoint) {
  const { part, local } = endpoint;
  if (!part) return local;
  const { position, angle } = part.body;
  const offset = rotate(local, angle);
  return xy(position.x + offset.x, position.y + offset.y);
}

export function ropeSag(joint, span) {
  const slack = Math.max(0, joint.length - span);
  return Math.min(44, slack * 2.1);
}

export function ropeCurve(joint) {
  const a = pinPosition(joint.a);
  const b = pinPosition(joint.b);
  const lead = (endpoint, point) => endpoint.part?.kind === 'capstan' ? xy(point.x - 31, point.y + 16) : point;
  return { a: lead(joint.a, a), b: lead(joint.b, b), sag: ropeSag(joint, distance(a, b)) };
}

function constraintOffset({ part, local }) {
  // Matter starts with an offset expressed in the body's current orientation.
  return part ? rotate(local, part.body.angle) : { ...local };
}

function tuneLink(joint) {
  const { kind, a, b, constraint } = joint;
  if (kind === 'rope') {
    const span = distance(pinPosition(a), pinPosition(b));
    const taut = span >= joint.length - 1;
    constraint.stiffness = taut ? joint.stiffness : 0;
    constraint.damping = taut ? joint.damping : 0;
  } else if (kind === 'motor') {
    const rotor = a.part.body;
    const mountSpeed = b.part?.body.angularVelocity ?? 0;
    Sleeping.set(rotor, false);
    const rate = a.part.spec.motorRate ?? 0.25;
    const targetSpeed = joint.direction * rate + mountSpeed;
    const correction = clamp(targetSpeed - rotor.angularVelocity, -0.052, 0.052);
    Body.setAngularVelocity(rotor, rotor.angularVelocity + correction);
  }
}

export class SandboxWorld {
  constructor({ seed = 1, level, effects }) {
    this.level = level;
    this.seed = seed;
    this.random = randomSource(seed);
    this.effects = effects;
    this.engine = Engine.create({
      enableSleeping: true,
      positionIterations: 10,
      velocityIterations: 8,
      constraintIterations: 6,
    });

    this.parts = [];
    this.joints = [];
    this.byId = new Map();
    this.byBody = new Map();
    this.nextId = 1;
    this.used = 0;
    this.peak = 0;

    this.time = 0;
    this.data = {};
    this.blasts = new Set();
    this.lastBlast = null;
    Events.on(this.engine, 'collisionStart', ({ pairs }) => this.collisions(pairs));
  }

  add(kind, x, y, spec = {}) {
    const role = spec.role ?? 'part';
    const paid = spec.paid ?? (role === 'part');
    if (paid && this.used >= PART_LIMIT) return null;

    const part = makePart(spec.id ?? this.nextId, kind, x, y, spec);
    this.nextId = Math.max(this.nextId, part.id + 1);
    this.parts.push(part);
    this.byId.set(part.id, part);
    this.byBody.set(part.body.id, part);
    Composite.add(this.engine.world, part.body);
    if (part.paid) this.count(1);
    return part;
  }

  join(kind, a, b, options = {}) {
    const paid = options.paid ?? true;
    if (a.part === b.part || (paid && this.used >= PART_LIMIT)) return null;

    const length = options.length ?? (PIVOTS.has(kind) ? 0 : Math.max(5, distance(pinPosition(a), pinPosition(b))));
    const { stiffness, damping } = LINKS[kind];
    const constraint = Constraint.create({
      bodyA: a.part?.body,
      bodyB: b.part?.body,
      pointA: constraintOffset(a),
      pointB: constraintOffset(b),
      length,
      stiffness,
      damping,
    });
    const joint = {
      id: options.id ?? this.nextId,
      kind,
      a,
      b,
      length,
      constraint,
      paid,
      stiffness,
      damping,
      editable: options.editable ?? paid,
      direction: options.direction ?? 1,
      unwoundLength: options.unwoundLength,
      overload: 0,
    };

    this.nextId = Math.max(this.nextId, joint.id + 1);
    this.joints.push(joint);
    Composite.add(this.engine.world, constraint);
    for (const { part } of [a, b]) {
      if (part) Sleeping.set(part.body, false);
    }
    if (paid) this.count(1);
    return joint;
  }

  count(change) {
    this.used += change;
    this.peak = Math.max(this.used, this.peak);
  }

  removeJoint(joint) {
    const index = this.joints.indexOf(joint);
    if (index < 0) return;

    this.joints.splice(index, 1);
    Composite.remove(this.engine.world, joint.constraint);
    for (const { part } of [joint.a, joint.b]) {
      const body = part?.body;
      if (body?.isSleeping && !body.isStatic) Sleeping.set(body, false);
    }
    if (joint.paid) this.count(-1);
  }

  remove(part) {
    if (!this.byId.delete(part.id)) return;
    const { body } = part;
    this.wakeNeighbors(body);
    this.byBody.delete(body.id);
    this.parts.splice(this.parts.indexOf(part), 1);
    Composite.remove(this.engine.world, body);
    if (part.paid) this.count(-1);

    for (const joint of [...this.joints]) {
      const attached = joint.a.part === part || joint.b.part === part;
      if (attached) this.removeJoint(joint);
    }
  }

  pick(point, editable = false) {
    const visibleParts = this.parts.filter(part => !part.hide && (!editable || part.editable));
    const hits = Query.point(visibleParts.map(part => part.body), point);
    const top = hits.at(-1);
    return top ? this.byBody.get(top.id) : null;
  }

  surface(point) {
    const terrain = this.parts.filter(part => part.kind === 'terrain');
    return Query.point(terrain.map(part => part.body), point).length > 0;
  }

  wakeNeighbors(body) {
    const { min, max } = body.bounds;
    for (const { body: neighbor } of this.parts) {
      if (!neighbor.isSleeping || neighbor.isStatic) continue;
      const bounds = neighbor.bounds;
      const nearX = min.x - SUPPORT_GAP <= bounds.max.x && max.x + SUPPORT_GAP >= bounds.min.x;
      const nearY = min.y - SUPPORT_GAP <= bounds.max.y && max.y + SUPPORT_GAP >= bounds.min.y;
      if (nearX && nearY) Sleeping.set(neighbor, false);
    }
  }

  grab(part, position) {
    const { body } = part;
    Sleeping.set(body, false);
    const grab = Constraint.create({
      pointA: { ...position },
      bodyB: body,
      pointB: xy(position.x - body.position.x, position.y - body.position.y),
      length: 0,
      stiffness: 0.18,
      damping: 0.20,
    });
    Composite.add(this.engine.world, grab);
    return grab;
  }

  release(grab) {
    Composite.remove(this.engine.world, grab);
  }

  collisions(pairs) {
    for (const pair of pairs) {
      if (pair.isSensor) continue;
      const first = this.byBody.get(pair.bodyA.id);
      const second = this.byBody.get(pair.bodyB.id);
      if (!first || !second) continue;

      const { normal, supports } = pair.collision;
      const firstVelocity = first.body.velocity;
      const secondVelocity = second.body.velocity;
      const relativeX = firstVelocity.x - secondVelocity.x;
      const relativeY = firstVelocity.y - secondVelocity.y;
      const speed = Math.abs(relativeX * normal.x + relativeY * normal.y);
      if (speed > 2.4) {
        const contact = supports[0] ?? first.body.position;
        const active = first.body.isStatic ? second : first;
        this.effects.impact(contact.x, contact.y, speed, active.material);
      }

      // Resolve queued charges after Matter has finished processing the contacts.
      for (const [charge, other] of [[first, second], [second, first]]) {
        if (charge.kind !== 'charge') continue;
        const slingHit = charge.armed && this.time > charge.safeUntil && speed > 3.3;
        const freightHit = this.level.id === 'warehouse' && other.role === 'target' && speed > 0.65;
        if (slingHit || freightHit) this.blasts.add(charge);
      }
    }
  }

  explode(charge) {
    if (!this.byId.has(charge.id)) return;
    const { x, y } = charge.body.position;
    this.remove(charge);
    this.lastBlast = { x, y, time: this.time };
    this.effects.blast(x, y, BLAST_RADIUS);

    for (const { body } of this.parts) {
      if (body.isStatic) continue;
      const dx = body.position.x - x;
      const dy = body.position.y - y;
      const range = Math.hypot(dx, dy);
      if (range >= BLAST_RADIUS) continue;

      const strength = (1 - range / BLAST_RADIUS) ** 0.85 * 20.5;
      const angle = range > 1 ? Math.atan2(dy, dx) : -Math.PI / 2;
      const horizontal = body.velocity.x + Math.cos(angle) * strength;
      const vertical = body.velocity.y + Math.sin(angle) * strength - strength * 0.26;
      Sleeping.set(body, false);
      Body.setVelocity(body, xy(clamp(horizontal, -26, 26), clamp(vertical, -24, 23)));

      const spin = body.angularVelocity + (dx > 0 ? 1 : -1) * strength * 0.028;
      Body.setAngularVelocity(body, clamp(spin, -0.5, 0.5));
    }
  }

  liftBalloons() {
    const mill = this.level.id === 'mill';
    const ceiling = mill ? 160 : 132;
    for (const { kind, body } of this.parts) {
      if (kind !== 'balloon') continue;
      const { x, y } = body.position;
      const lift = 0.00212 * clamp((y - ceiling) / 47, 0, 1);
      const drift = mill ? 0.00048 * clamp((1075 - x) / 110, -0.6, 1) : 0.000035;
      Body.applyForce(body, body.position, xy(drift, -lift));
    }
  }

  step() {
    this.time += FIXED_STEP / 1000;
    this.liftBalloons();
    for (const joint of this.joints) tuneLink(joint);

    Engine.update(this.engine, FIXED_STEP);
    this.checkStrain();
    for (const charge of this.blasts) this.explode(charge);
    this.blasts.clear();

    for (const part of [...this.parts]) {
      if (!part.paid && part.role !== 'target') continue;
      const { x, y } = part.body.position;
      const lost = x < -300 || x > 1580 || y > 820 || y < -350;
      if (lost) this.remove(part);
    }
  }

  checkStrain() {
    for (const joint of [...this.joints]) {
      if (!joint.editable) continue;
      const a = pinPosition(joint.a);
      const b = pinPosition(joint.b);
      const stretch = joint.kind === 'spring' ? 2.15 : 1.45;
      const limit = joint.length * stretch + 22;
      joint.overload = distance(a, b) > limit ? joint.overload + 1 : 0;
      if (joint.overload <= 9) continue;

      this.effects.impact(a.x, a.y, 5, 'iron');
      this.removeJoint(joint);
    }
  }

  blueprint() {
    const savePin = ({ part, local }) => ({ id: part?.id ?? null, local: { ...local } });
    return {
      data: structuredClone(this.data),
      parts: this.parts.map(part => ({
        id: part.id,
        kind: part.kind,
        origin: part.origin,
        position: { ...part.body.position },
        angle: part.body.angle,
        spec: part.spec,
      })),
      joints: this.joints.map(joint => ({
        kind: joint.kind,
        a: savePin(joint.a),
        b: savePin(joint.b),
        id: joint.id,
        length: joint.length,
        paid: joint.paid,
        editable: joint.editable,
        direction: joint.direction,
        unwoundLength: joint.unwoundLength,
      })),
    };
  }

  restore(blueprint) {
    this.data = structuredClone(blueprint.data);
    for (const saved of blueprint.parts) {
      const { id, kind, origin, position, angle, spec } = saved;
      const part = this.add(kind, position.x, position.y, { ...spec, id, angle });
      part.origin = origin;
    }

    const loadPin = ({ id, local }) => ({ part: this.byId.get(id) ?? null, local });
    for (const joint of blueprint.joints) {
      this.join(joint.kind, loadPin(joint.a), loadPin(joint.b), joint);
    }
  }
}
