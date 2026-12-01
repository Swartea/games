import { xy } from './config.js';
import { WorkshopEffects } from './fx.js';
import { goalProgress } from './goals.js';
import { LEVEL, launcherCup, makeLevel } from './levels.js';
import { gradeRun } from './medals.js';
import { activateMechanism, advanceSimulation, latchCharge, tieBalloon } from './mechanisms.js';
import { pin } from './physics.js';
import { recordWin } from './unlocks.js';

function simulate(world, seconds, stop = () => false) {
  const frames = Math.ceil(seconds * 120);
  for (let i = 0; i < frames; i++) {
    advanceSimulation(world);
    if (stop()) break;
  }
}

function buildSpan(world) {
  const spans = [[425, 543], [543, 662], [662, 778]];
  const boards = spans.map(([x1, x2]) => world.add('plank', (x1 + x2) / 2, 512, { width: x2 - x1 - 1 }));
  for (let i = 0; i < 2; i++) {
    const axle = xy(spans[i][1], 512);
    world.join('hinge', pin(boards[i], axle), pin(boards[i + 1], axle));
    const anchor = world.byId.get(world.data.bridgePins[i]);
    world.join('rope', pin(anchor, anchor.body.position), pin(boards[i + 1], axle));
  }
}

export function titleWorld(seed, level = LEVEL.yard) {
  const world = makeLevel(level, seed, new WorkshopEffects(seed), { showcase: true });
  if (level.id === 'yard') simulate(world, 0.57);
  return world;
}

export function stageShot(name, seed) {
  const records = {};
  if (name === 'title' || !['gorge', 'siege', 'medals', 'yard', 'warehouse', 'mill'].includes(name)) {
    return { screen: 'title', world: titleWorld(seed), records };
  }
  const level = name === 'medals' ? LEVEL.gorge : LEVEL[name];
  const world = makeLevel(level, seed, new WorkshopEffects(seed), { showcase: name === 'yard' });
  if (name === 'yard') simulate(world, 0.57);
  if (level.id === 'gorge') {
    buildSpan(world);
    if (name === 'medals') {
      simulate(world, 24, () => goalProgress(world).done);
      if (!goalProgress(world).done) throw new Error('The showcase cart missed the flag.');
      const score = gradeRun(level, world.peak, world.time);
      simulate(world, 0.34);
      return { screen: 'results', world, records, result: recordWin(level, score, records, false) };
    }
    simulate(world, 6, () => world.byId.get(world.data.cart).body.position.x >= 618);
  }
  if (level.id === 'siege') {
    records.gorge = { medal: 'gold', parts: 7, seconds: 4 };
    const point = launcherCup(world);
    latchCharge(world, world.add('charge', point.x, point.y));
    activateMechanism(world);
    simulate(world, 4, () => world.lastBlast !== null);
    simulate(world, 0.15);
  }
  if (level.id === 'warehouse') {
    records.gorge = records.siege = { medal: 'gold', parts: 1, seconds: 4 };
    world.add('charge', level.release.x, level.release.y);
    simulate(world, 7, () => world.lastBlast !== null);
    simulate(world, 0.15);
    return { screen: 'play', world, records, running: true, tool: 'motor' };
  }
  if (level.id === 'mill') {
    records.gorge = records.siege = records.warehouse = { medal: 'gold', parts: 1, seconds: 4 };
    const cargo = world.byId.get(world.data.cargo);
    tieBalloon(world, xy(240, 505), cargo);
    tieBalloon(world, xy(258, 505), cargo);
    simulate(world, 5, () => cargo.body.position.x >= 742);
  }
  return { screen: 'play', world, records, running: true };
}
