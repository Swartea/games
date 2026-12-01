// Drives workshop machines and applies buoyancy before each physics step.
import { windCapstan } from './capstan.js';
import { clamp, distance, rotate, xy } from './config.js';
import { launcherCup } from './levels.js';
import { pin } from './physics.js';

const { Body, Sleeping } = globalThis.Matter;

const BALLOON_OFFSETS = [-25, 25, 0, -48, 48];
const BALLOON_COLORS = ['#ef9d62', '#e67975', '#70cabc', '#cf9ade', '#efd68c'];

export function latchCharge(world, charge) {
  const launcher = world.data.launcher;
  const cup = launcherCup(world);
  if (!cup || launcher.swing || world.byId.has(launcher.loaded)) return false;

  const { body } = charge;
  if (distance(cup, body.position) > 48) return false;

  const arm = world.byId.get(launcher.arm);
  Body.setPosition(body, cup);
  Body.setVelocity(body, xy(0, 0));
  const grip = world.join('sling', pin(arm, cup), pin(charge, cup), { paid: false });
  launcher.loaded = charge.id;
  launcher.grip = grip.id;
  return true;
}

export function activateMechanism(world) {
  const launcher = world.data.launcher;
  const arm = world.byId.get(launcher?.arm);
  if (arm && launcher.swing) return 'The sling is swinging.';

  const charges = world.parts.filter(part => part.kind === 'charge');
  if (arm) {
    if (!world.byId.has(launcher.loaded)) {
      for (const charge of charges) {
        if (!charge.armed && latchCharge(world, charge)) break;
      }
    }

    if (world.byId.has(launcher.loaded)) {
      launcher.swing = { start: world.time };
      Sleeping.set(arm.body, false);
      return 'Sling released';
    }
  }

  for (const charge of charges) world.explode(charge);
  return charges.length ? 'Charge fired' : 'Place a charge first.';
}

function swingSling(world) {
  const launcher = world.data.launcher;
  if (!launcher?.swing) return;

  const arm = world.byId.get(launcher.arm);
  const charge = world.byId.get(launcher.loaded);
  if (!arm || !charge) {
    launcher.swing = null;
    return;
  }

  const age = world.time - launcher.swing.start;
  if (arm.body.angle > -0.64 && age < 0.27) {
    Body.setAngularVelocity(arm.body, -0.075);
    return;
  }

  const grip = world.joints.find(joint => joint.id === launcher.grip);
  if (grip) world.removeJoint(grip);
  charge.armed = true;
  charge.safeUntil = world.time + 0.23;

  const { body } = charge;
  Sleeping.set(body, false);
  const releaseAngle = clamp(arm.body.angle + 0.13, -0.92, -0.20);
  const throwVelocity = rotate(xy(12.36, 0), releaseAngle);
  Body.setVelocity(body, throwVelocity);
  Body.setAngularVelocity(body, 0.18);
  world.effects.launch(body.position.x, body.position.y);

  launcher.swing = null;
  launcher.loaded = null;
}

function driveCart(world) {
  const cart = world.byId.get(world.data.cart);
  if (!cart || cart.body.position.y > 568) return;

  for (const { tag, body: wheel } of world.parts) {
    if (tag !== 'cartWheel') continue;
    Sleeping.set(wheel, false);
    const correction = clamp(0.22 - wheel.angularVelocity, -0.034, 0.034);
    Body.setAngularVelocity(wheel, wheel.angularVelocity + correction);
  }

  const { body } = cart;
  const { x, y } = body.position;
  const onRoute = x > 85 && x < 1097 && y < 526;
  if (world.level.id !== 'yard' && !onRoute) return;

  const push = clamp((3.38 - body.velocity.x) * 0.00012, 0, 0.00042);
  Body.applyForce(body, body.position, xy(body.mass * push, 0));
}

function floatPondBodies(world) {
  if (world.level.id !== 'mill') return;
  for (const { material, body } of world.parts) {
    const { x, y } = body.position;
    if (body.isStatic || x < 468 || y < 551) continue;

    const submerged = clamp((y - 551) / 31, 0, 1);
    const drift = 0.000035 - body.velocity.x * 0.000055;
    const lift = material === 'wood' ? 0.00128 + body.velocity.y * 0.00012 : 0.0004;
    const force = xy(body.mass * drift * submerged, -body.mass * lift * submerged);
    Body.applyForce(body, body.position, force);
  }
}

export function advanceSimulation(world) {
  driveCart(world);
  swingSling(world);
  floatPondBodies(world);
  windCapstan(world);
  world.step();
  world.effects.step(world);
}

export function tieBalloon(world, position, attachment = null) {
  const tied = attachment
    ? world.joints.filter(({ kind, a, b }) => kind === 'rope' && b.part === attachment && a.part?.kind === 'balloon').length
    : 0;
  const slot = tied % BALLOON_OFFSETS.length;
  const offset = attachment ? BALLOON_OFFSETS[slot] : 0;
  const height = attachment ? 74 + Math.floor(tied / BALLOON_OFFSETS.length) * 34 : 0;
  const x = position.x + offset;
  const y = position.y - height;
  const balloon = world.add('balloon', x, y, { tint: BALLOON_COLORS[tied % BALLOON_COLORS.length] });

  if (balloon && attachment) {
    const knot = pin(balloon, xy(x, y + 21));
    world.join('rope', knot, pin(attachment, position), { paid: false, editable: true });
  }
  return balloon;
}
