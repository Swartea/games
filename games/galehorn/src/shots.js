// The screenshot scenes behind ?shot=versus|exchange|clash|ko. Each one plays the real rules
// forward from a fresh match, steered by a fixed script of cue times (walk, press light, hold
// block…), so the frame is what a real fight looks like and the same seed always gives the same
// frame. Nothing here knows how to draw; it only steps the world and the effects.
import { STEP } from './config.js';
import { PHASE_ROUND_END } from './world.js';

const P1 = 0; // WISP
const P2 = 1; // ANVIL

// A press pulse spans a step and a half, with a whisker of slack: cue times are decimals and a
// step boundary can land a float just under one, which must not swallow the press.
const PULSE = STEP * 1.5 + 1e-9;

// A plan is a list of cues — {t, who, act, dur, dir} — walked once per step: move/block hold for
// `dur` seconds, light/heavy/jump are presses. `steps` caps the run; `freeze` stops at a fixed
// time; `stop` ends the run once the frame is right (the K.O. shot waits for the round banner).
export const PLANS = {
  // Mid-round exchange: two WISP jabs, an ANVIL bump, then a blocked heavy — arc, shield, spark.
  exchange: {
    steps: 8 * 60,
    cues: [
      { t: 1.45, who: P1, act: 'move', dir: 1, dur: 0.91 }, // walk to the jabbing range
      { t: 1.45, who: P2, act: 'move', dir: -1, dur: 0.31 },
      { t: 2.5, who: P1, act: 'light' },
      { t: 3.05, who: P1, act: 'light' },
      { t: 3.6, who: P2, act: 'light' },
      { t: 4.3, who: P1, act: 'light' },
      { t: 4.5, who: P1, act: 'move', dir: -1, dur: 0.4 }, // step out of the heavy's pocket
      { t: 4.9, who: P1, act: 'block', dur: 0.75 },
      { t: 5.0, who: P2, act: 'heavy' },
    ],
    freeze: 5.4,
  },
  // The jump reads the heavy: ANVIL swings low, WISP is already in the air above the arc.
  clash: {
    steps: 8 * 60,
    cues: [
      { t: 1.45, who: P1, act: 'move', dir: 1, dur: 0.91 },
      { t: 1.45, who: P2, act: 'move', dir: -1, dur: 0.51 },
      { t: 2.55, who: P2, act: 'light' },
      { t: 2.85, who: P1, act: 'light' },
      { t: 3.4, who: P1, act: 'jump' },
      { t: 3.5, who: P2, act: 'heavy' },
    ],
    freeze: 3.9,
  },
  // A whole round, scripted: trades on both health bars, then ANVIL's hammer takes the round —
  // frozen on the round banner with the pip awarded and the loser on the floor.
  ko: {
    steps: 22 * 60,
    cues: [
      { t: 1.45, who: P1, act: 'move', dir: 1, dur: 0.91 },
      { t: 1.45, who: P2, act: 'move', dir: -1, dur: 0.41 },
      { t: 2.5, who: P1, act: 'light' },
      { t: 3.0, who: P2, act: 'light' },
      { t: 3.6, who: P1, act: 'light' },
      { t: 4.2, who: P2, act: 'heavy' },
      { t: 4.55, who: P1, act: 'move', dir: 1, dur: 0.42 }, // close the gap the hammer opened
      { t: 5.0, who: P1, act: 'heavy' },
      { t: 5.8, who: P2, act: 'light' },
      { t: 6.4, who: P1, act: 'light' },
      { t: 7.0, who: P2, act: 'light' },
      { t: 7.6, who: P1, act: 'light' },
      { t: 8.2, who: P2, act: 'light' },
      { t: 8.9, who: P2, act: 'heavy' },
      { t: 9.6, who: P2, act: 'light' },
      { t: 10.3, who: P2, act: 'heavy' },
    ],
    stop: (state) => state.phase === PHASE_ROUND_END && state.phaseTime >= 1.0,
  },
};

function zeroIntent() {
  return { move: 0, jump: false, light: false, heavy: false, block: false };
}

/** The two step intents the plan calls for at time `t` (a step's start). */
function inputsAt(plan, t) {
  const intents = [zeroIntent(), zeroIntent()];
  for (const cue of plan.cues) {
    const end = cue.t + (cue.dur ?? PULSE);
    if (t < cue.t || t >= end) continue;
    const intent = intents[cue.who];
    if (cue.act === 'move') intent.move = cue.dir;
    else if (cue.act === 'block') intent.block = true;
    else if (cue.act === 'light') intent.light = true;
    else if (cue.act === 'heavy') intent.heavy = true;
    else if (cue.act === 'jump') intent.jump = true;
    else if (cue.act === 'special') { intent.light = true; intent.heavy = true; }
  }
  return intents;
}

/**
 * Stage `name` on `world` (and its effects), playing the real simulation forward under the script.
 * Returns the screen to draw. Deterministic: same name, same seed, same frame.
 */
export function stageShot(name, world, effects) {
  world.resetMatch();
  effects.reset();
  if (name === 'versus') return { screen: 'title' };
  const plan = PLANS[name] ?? PLANS.exchange;
  for (let i = 0; i < plan.steps; i += 1) {
    const t = i * STEP;
    const intents = inputsAt(plan, t);
    const events = world.step(STEP, intents[0], intents[1]);
    effects.onEvents(events, world.fighters);
    effects.update(STEP);
    if (plan.stop && plan.stop(world.state, t)) break;
    if (plan.freeze !== undefined && t >= plan.freeze) break;
  }
  return { screen: 'fight' };
}
