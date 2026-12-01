// Boot and the one loop: input is read every fixed step, the world advances in 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there. The game
// moves between two screens — versus and fight — with the match's phases (round intro, K.O.,
// round and match banners) handled by the world and drawn by the renderer. Sound and particles
// are fed the world's events; neither can change what the rules do.
//
// ?seed=N fixes the RNG (sparks, embers). ?shot=versus|exchange|clash|ko (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets window.__shotReady for a
// screenshot — the same URL always renders the same frame.
import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, PHASE_MATCH_END } from './world.js';
import { createInput } from './input.js';
import { createRenderer, SCREEN_FIGHT, SCREEN_TITLE } from './render.js';
import { createEffects } from './effects.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
const effects = createEffects(createRandom(seed ^ 0x9e3779b9));
const audio = createAudio();
const renderer = createRenderer(canvas);
const input = createInput(canvas);

function announce(message) {
  status.textContent = message;
}

function runGame() {
  let screen = SCREEN_TITLE;
  let paused = false;
  let accumulator = 0;
  let last = performance.now();

  window.addEventListener('keydown', () => audio.unlock());

  document.addEventListener('visibilitychange', () => {
    // Leaving the tab pauses a running round rather than letting the clock run unseen.
    if (document.hidden && screen === SCREEN_FIGHT && !paused && world.state.phase !== PHASE_MATCH_END) {
      paused = true;
      announce('Paused.');
    }
  });

  announce('Galehorn. Two players, one keyboard. Press Space to fight.');

  /** Space, Enter or a click: from the versus screen, or after a match, into a fresh match. */
  function handleConfirm() {
    if (!input.takeConfirm()) return;
    audio.unlock();
    if (screen === SCREEN_TITLE || world.state.phase === PHASE_MATCH_END) {
      world.resetMatch();
      screen = SCREEN_FIGHT;
      announce('Round 1. Fight!');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;

    handleConfirm();
    if (input.takePause() && screen === SCREEN_FIGHT && world.state.phase !== PHASE_MATCH_END) {
      paused = !paused;
      announce(paused ? 'Paused.' : 'Playing.');
    }

    if (screen === SCREEN_FIGHT && !paused) {
      while (accumulator >= STEP) {
        accumulator -= STEP;
        const events = world.step(STEP, input.drainPlayer(0), input.drainPlayer(1));
        effects.onEvents(events, world.fighters);
        effects.update(STEP);
        audio.onEvents(events);
        for (const e of events) {
          if (e.type === 'roundStart') announce(`Round ${e.round}. Fight!`);
          else if (e.type === 'ko') announce('K.O.!');
          else if (e.type === 'roundWon') announce(e.winner >= 0 ? `${world.fighters[e.winner].meta.name} wins the round.` : 'Time up. Draw.');
          else if (e.type === 'matchWon') announce(`${world.fighters[e.winner].meta.name} wins the match. Press Space to rematch.`);
        }
      }
    } else {
      accumulator = 0;
      input.drainPlayer(0);
      input.drainPlayer(1);
      effects.update(STEP); // embers keep drifting on the versus screen and while paused
    }
    renderer.draw(world.state, effects, screen, now / 1000, paused);
  }

  requestAnimationFrame(frame);
}

function runShot(name) {
  const scene = stageShot(name, world, effects);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, effects, scene.screen, world.state.clock);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function resize() {
  renderer.resize();
}
window.addEventListener('resize', resize);
resize();

if (shot) runShot(shot);
else runGame();
