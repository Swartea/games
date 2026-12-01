import { clamp, xy } from './config.js';
import { pin } from './physics.js';

const { Sleeping } = globalThis.Matter;

export const CAPSTAN_HUB = xy(214, 320);
export const CAPSTAN_MOUNT = xy(270, 369);
export const CAPSTAN_MOTOR_FRAME = { x: 36, y: -24, width: 56, height: 46 };

export function installCapstan(world) {
  const hub = CAPSTAN_HUB;
  const anchor = world.add('anchor', CAPSTAN_MOUNT.x, CAPSTAN_MOUNT.y, { role: 'fixture' });
  const drum = world.add('capstan', hub.x, hub.y, { role: 'fixture', motorRate: 0.012 });
  const spindle = pin(drum, hub);
  const mount = pin(anchor, hub);
  world.join('hinge', spindle, mount, { paid: false });
  world.join('motor', spindle, mount, { paid: false, editable: true });

  const load = world.add('crate', 151, 504, {
    role: 'fixture', editable: true, width: 61, height: 48, tint: '#7fa6a0', tag: 'hoist-load',
  });
  const hitch = xy(load.body.position.x, load.body.position.y - load.height / 2);
  world.join('rope', spindle, pin(load, hitch), { paid: false, editable: true });
  world.data.capstan = drum.id;
}

export function windCapstan(world) {
  const drum = world.byId.get(world.data.capstan);
  if (!drum || !world.joints.some(link => link.kind === 'motor' && link.a.part === drum)) return;

  // Matter stores the previous angle for this step. Reverse rotation pays the line back out.
  const takeup = (drum.body.angle - drum.body.anglePrev) * drum.radius;
  if (!takeup) return;
  for (const link of world.joints) {
    if (link.kind !== 'rope') continue;
    const hitch = link.a.part === drum ? link.b : link.b.part === drum ? link.a : null;
    const load = hitch?.part?.body;
    if (!load || load.isStatic) continue;

    const fullLength = link.unwoundLength ??= link.length;
    const minimum = Math.min(fullLength, 72);
    const length = clamp(link.length - takeup, minimum, fullLength);
    if (length === link.length) continue;

    link.length = length;
    link.constraint.length = length;
    if (load.isSleeping) Sleeping.set(load, false);
  }
}
