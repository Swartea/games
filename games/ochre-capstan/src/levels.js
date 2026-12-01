import { installCapstan } from './capstan.js';
import { rotate, xy } from './config.js';
import { SandboxWorld, pin } from './physics.js';

const { Body } = globalThis.Matter;

export const LEVELS = [
  {
    id: 'yard', name: 'Shop Floor', accent: '#efb56f',
    goal: 'Design and test any contraption.',
    hint: 'Every tool is available here. Try a motor on a wheel, or tie a rope to an anchor.',
  },
  {
    id: 'gorge', name: 'Gorge Crossing', accent: '#70cfc0',
    goal: 'Get the cart to the far flag.',
    hint: 'Drag a plank across the chalk marks to fill the gap. The cart drives itself.',
    gold: [8, 12], silver: [14, 23], unlock: 'charge',
    guide: { from: xy(421, 510), to: xy(778, 510), text: 'BRIDGE DECK' },
    flag: xy(1086, 521),
  },
  {
    id: 'siege', name: 'Siege Green', accent: '#f2b16a',
    goal: 'Dislodge 8 blocks from the keep.',
    hint: 'Place a charge in the brass cup. Press F to fire the sling.',
    gold: [4, 10], silver: [10, 21], unlock: 'motor', required: 8,
    target: xy(1009, 311),
  },
  {
    id: 'warehouse', name: 'Night Warehouse', accent: '#a3a8fa',
    goal: 'Scatter 9 crates from the stack.',
    hint: 'Run the capstan to hoist its load. Roll a charge down the ramp to scatter the stack.',
    gold: [4, 13], silver: [10, 24], unlock: 'balloon', required: 9,
    target: xy(1010, 265),
    release: xy(395, 397),
  },
  {
    id: 'mill', name: 'Mill Race', accent: '#9dc4f2',
    goal: 'Lift the parcel to the upper dock.',
    hint: 'Tie at least two balloons to the parcel. The mill wind carries it east.',
    gold: [5, 18], silver: [10, 30],
    dock: { x: 978, y: 337, left: 933, right: 1200 },
  },
];

export const LEVEL = Object.fromEntries(LEVELS.map(level => [level.id, level]));

function ground(world, x1, x2, surface) {
  return world.add('terrain', (x1 + x2) / 2, surface + 190, {
    width: x2 - x1, height: 380, role: 'terrain', hide: true,
  });
}

function fixture(world, kind, x, y, options = {}) {
  return world.add(kind, x, y, { role: 'fixture', fixed: true, ...options });
}

function anchor(world, x, y) {
  return fixture(world, 'anchor', x, y);
}

function cart(world, x, y, demo = false) {
  const group = Body.nextGroup(true);
  const frame = world.add('cart', x, y, {
    role: 'payload', tag: 'cart', group, air: 0.005,
    editable: demo, tint: demo ? '#50776c' : '#357b75',
  });
  for (const offset of [-29, 29]) {
    const wheel = world.add('wheel', x + offset, y + 18, {
      radius: 20, role: 'payload', tag: 'cartWheel', group, air: 0.007,
      editable: demo,
    });
    const pos = wheel.body.position;
    world.join('hinge', pin(frame, pos), pin(wheel, pos), { paid: false });
  }
  world.data.cart = frame.id;
}

function buildYard(world, showcase) {
  ground(world, -100, 1380, 541);
  if (!showcase) {
    fixture(world, 'anchor', 238, 328);
    fixture(world, 'anchor', 622, 283);
    for (let index = 0; index < 3; index++) {
      world.add('crate', 1047, 518 - 45 * index, { tag: 'yardCrate' });
    }
    return;
  }

  const beam = (x, y, width, angle = 0, height = 20) =>
    fixture(world, 'plank', x, y, { width, angle, height, tint: 'gantry' });
  beam(159, 424, 240, -Math.PI / 2, 24);
  beam(479, 424, 240, Math.PI / 2, 24);
  beam(314, 304, 362, 0, 24);
  beam(193, 339, 95, -0.85);
  beam(442, 338, 96, 0.80);
  beam(321, 324, 319, 0, 10);
  const top = anchor(world, 320, 321);
  const largeCrate = world.add('crate', 302, 432, { width: 74, height: 64, tint: '#b46c41' });
  world.join('rope', pin(top, xy(320, 321)), pin(largeCrate, xy(302, 403)), { length: 85 });
  Body.setVelocity(largeCrate.body, xy(3.4, 0));
  world.add('crate', 201, 518);
  world.add('crate', 433, 517, { width: 57, tint: '#926043' });
  fixture(world, 'plank', 622, 516, { width: 140, height: 19, angle: -0.20 });
  cart(world, 620, 457, true);
  const peg = anchor(world, 746, 522);
  const balloons = [xy(720, 382), xy(753, 361), xy(785, 395)];
  for (let index = 0; index < balloons.length; index++) {
    const { x, y } = balloons[index];
    const balloon = world.add('balloon', x, y, { tint: ['#f28965', '#f2bc6f', '#64bab0'][index] });
    world.join('rope', pin(balloon, xy(x, y + 20)), pin(peg, xy(746, 522)));
  }
}

function buildGorge(world) {
  ground(world, -100, 380, 521);
  ground(world, 820, 1380, 521);
  ground(world, 380, 820, 665);
  fixture(world, 'plank', 409, 532, { width: 97, height: 20, tint: 'gantry' });
  fixture(world, 'plank', 792, 532, { width: 97, height: 20, tint: 'gantry' });
  world.data.bridgePins = [anchor(world, 365, 347).id, anchor(world, 835, 347).id];
  cart(world, 218, 481);
}

function buildSiege(world) {
  ground(world, -100, 1380, 529);
  const pivot = anchor(world, 306, 461);
  const angle = -0.047;
  const arm = world.add('plank', 361, 458.4, {
    width: 284, height: 20, angle,
    role: 'fixture', editable: true, tint: 'lever',
  });
  world.join('hinge', pin(pivot, pivot.body.position), pin(arm, pivot.body.position), { paid: false, editable: true });
  fixture(world, 'terrain', 490, 479, { width: 31, height: 16, hide: true });
  world.data.launcher = { arm: arm.id, pivot: pivot.id, offset: xy(129, -29), loaded: null, swing: null };

  const targets = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      targets.push(world.add('keep', 943 + col * 66, 503 - row * 51, {
        width: 65, height: 51, role: 'target',
        tag: row === 0 && col === 1 ? 'door' : row === 2 ? 'ramparts' : 'wall',
        tint: col === 1 ? '#bf8550' : '#cf9659',
      }).id);
    }
  }
  for (let col = 0; col < 3; col++) {
    targets.push(world.add('keep', 943 + col * 66, 387 - 25, {
      width: 42, height: 26, role: 'target', tint: '#a95b43', tag: 'crest',
    }).id);
  }
  world.data.targets = targets;
}

function buildWarehouse(world) {
  ground(world, -100, 1380, 529);
  const rail = fixture(world, 'plank', 536, 464, { width: 430, height: 24, angle: 0.258, tint: 'steel' });
  world.data.ramp = rail.id;
  fixture(world, 'terrain', 725, 519, { width: 100, height: 23, angle: 0.14, hide: true });
  anchor(world, 676, 287);
  const targets = [];
  const rows = [4, 3, 3, 2, 1];
  rows.forEach((count, row) => {
    for (let col = 0; col < count; col++) {
      const x = 1002 + (col - (count - 1) / 2) * 53;
      const entry = world.add('crate', x, 503 - row * 51, {
        width: 52, height: 50, role: 'target',
        tint: ['#c48e4e', '#d45e47', '#779da0'][(col + row * 2) % 3],
        tag: 'freight',
      });
      targets.push(entry.id);
    }
  });
  world.data.targets = targets;
  installCapstan(world);
}

function buildMill(world) {
  ground(world, -100, 463, 541);
  ground(world, 463, 1380, 665);
  fixture(world, 'plank', 1106, 345, { width: 345, height: 16, tint: 'gantry' });
  anchor(world, 946, 338);
  world.data.cargo = world.add('cargo', 249, 519, {
    role: 'payload', tag: 'parcel', density: 0.00128,
  }).id;
}

const BUILD = { yard: buildYard, gorge: buildGorge, siege: buildSiege, warehouse: buildWarehouse, mill: buildMill };

export function makeLevel(level, seed, effects, { showcase = false, blueprint } = {}) {
  const world = new SandboxWorld({ level, seed, effects });
  if (blueprint) world.restore(blueprint);
  else BUILD[level.id](world, showcase);
  return world;
}

export function launcherCup(world) {
  const launcher = world.data.launcher;
  const arm = world.byId.get(launcher?.arm);
  if (!arm) return null;
  const offset = rotate(launcher.offset, arm.body.angle);
  return xy(arm.body.position.x + offset.x, arm.body.position.y + offset.y);
}
