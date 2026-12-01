import { clamp } from './config.js';

function delivery(current, done, detail, stalled = false) {
  return { fraction: clamp(current, 0, 1), done, detail, stalled };
}

function cartProgress(world) {
  const { x, y } = world.byId.get(world.data.cart).body.position;
  const reached = x >= world.level.flag.x - 13 && x < 1245 && y > 421 && y < 531;
  if (reached) return delivery(1, true, 'Flag reached');
  if (y > 566) return delivery(0, false, 'Cart in the river. Rewind to rebuild.', true);
  return delivery((x - 218) / (world.level.flag.x - 231), false,
    x > 819 ? 'Far bank reached' : x > 385 ? 'Cart on the span' : 'Cart at the approach');
}

function fallen(part, launchTrial) {
  if (!part) return true;
  const { position, angle } = part.body;
  return Math.abs(position.x - part.origin.x) > (launchTrial ? 53 : 46) ||
    position.y > part.origin.y + 30 ||
    Math.abs(angle) > 0.74;
}

function demolitionProgress(world) {
  const broken = world.data.targets.filter(id => fallen(world.byId.get(id), world.level.id === 'siege')).length;
  const needed = world.level.required;
  return delivery(broken / needed, broken >= needed, `${Math.min(broken, needed)} / ${needed} dislodged`);
}

function liftProgress(world) {
  const { x, y } = world.byId.get(world.data.cargo).body.position;
  const dock = world.level.dock;
  const dockHeight = y <= dock.y - 16;
  const reached = x >= dock.x && x <= dock.right && dockHeight && y >= 195;
  if (reached) return delivery(1, true, 'Parcel delivered');
  const lift = clamp((519 - y) / 190, 0, 1);
  return delivery(lift * 0.55 + clamp((x - 249) / 729, 0, 1) * 0.4, false,
    dockHeight ? 'At dock height' : y > 550 ? 'Parcel afloat' : 'Raise the parcel');
}

export function goalProgress(world) {
  switch (world.level.id) {
    case 'gorge': return cartProgress(world);
    case 'siege':
    case 'warehouse': return demolitionProgress(world);
    case 'mill': return liftProgress(world);
    default: return delivery(0, false, 'Free build');
  }
}
