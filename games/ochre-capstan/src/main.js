import { WorkshopAudio } from './audio.js';
import { FIXED_STEP, HEIGHT, WIDTH } from './config.js';
import { WorkshopEffects } from './fx.js';
import { goalProgress } from './goals.js';
import { WorkshopHUD, element } from './hud.js';
import { wireInput } from './input.js';
import { LEVEL, makeLevel } from './levels.js';
import { gradeRun } from './medals.js';
import { activateMechanism, advanceSimulation } from './mechanisms.js';
import { WorkshopRenderer } from './render.js';
import { WorkshopScreens } from './screens.js';
import { stageShot, titleWorld } from './shots.js';
import { BuildTools } from './tools.js';
import { levelAvailable, readRecords, recordWin, toolAvailable } from './unlocks.js';

const STARTING_TOOL = { yard: 'crate', gorge: 'plank', siege: 'charge', warehouse: 'charge', mill: 'balloon' };

class OchreCapstan {
  constructor() {
    const query = new URLSearchParams(location.search);
    this.seed = Number(query.get('seed') ?? 1) >>> 0;
    this.shot = query.get('shot');
    this.records = this.shot ? {} : readRecords();
    this.selectedLevel = LEVEL.yard;
    this.audio = new WorkshopAudio();
    this.renderer = new WorkshopRenderer(element('worksite'));
    this.tools = new BuildTools(this);
    this.ui = new WorkshopHUD(this);
    this.screens = new WorkshopScreens(this);
    this.accumulator = 0;
    this.lastFrame = null;
    this.fit();
    window.addEventListener('resize', () => this.fit());
    wireInput(element('worksite'), this);

    if (this.shot) this.openShot();
    else {
      this.toBoard();
      requestAnimationFrame(time => this.frame(time));
    }
  }

  fit() {
    const scale = Math.min(innerWidth / WIDTH, innerHeight / HEIGHT);
    element('stage').style.setProperty('--scale', scale);
    this.renderer.resize(scale);
    if (this.world) this.renderer.paint(this);
  }

  canUse(tool) {
    return toolAvailable(tool, this.world.level, this.records);
  }

  notice(text) {
    this.message = text;
    this.ui.updateNote();
  }

  toggleSound() {
    if (this.shot) return;
    this.audio.toggle();
    this.ui.updateSound();
  }

  showYard(level, focus = false) {
    if (this.shot || !levelAvailable(level, this.records)) return;
    this.selectedLevel = level;
    this.enter('title', titleWorld(this.seed, level));
    this.screens.board();
    if (focus) element('mode-list').querySelector(`[data-yard="${level.id}"]`)?.focus({ preventScroll: true });
  }

  toBoard() {
    this.showYard(this.selectedLevel);
  }

  start(level, blueprint) {
    if (this.shot || !levelAvailable(level, this.records)) return;
    this.audio.open();
    this.selectedLevel = level;
    const effects = new WorkshopEffects(this.seed, this.audio);
    this.enter('play', makeLevel(level, this.seed, effects, { blueprint }));
  }

  enter(screen, world, running = false, tool = STARTING_TOOL[world.level.id]) {
    this.tools.reset(tool);
    this.screen = screen;
    this.world = world;
    this.running = running;
    this.message = '';
    this.checkpoint = null;
    this.settle = null;
    this.accumulator = 0;
    this.screens.show(screen);
    if (screen === 'play') {
      this.ui.setLevel(world.level);
      this.ui.update(goalProgress(world));
    }
    this.renderer.paint(this);
  }

  toggleRun() {
    if (this.shot || this.screen !== 'play') return;
    this.audio.open();
    this.tools.cancel();
    if (!this.running && !this.checkpoint) {
      this.checkpoint = this.world.blueprint();
      this.world.peak = this.world.used;
    }
    this.running = !this.running;
    this.accumulator = 0;
    this.message = '';
    this.ui.updatePhase();
  }

  fire() {
    if (this.shot || this.screen !== 'play') return;
    if (!this.world.parts.some(part => part.kind === 'charge')) {
      this.notice('Place a charge first.');
      return;
    }
    if (!this.running) this.toggleRun();
    this.notice(activateMechanism(this.world));
  }

  rewind() {
    if (this.checkpoint) this.start(this.world.level, this.checkpoint);
  }

  restart() {
    this.start(this.world.level);
  }

  continue() {
    if (this.shot) return;
    this.start(this.result.next ?? LEVEL.yard);
  }

  won(score) {
    const world = this.world;
    this.tools.cancel();
    this.running = false;
    this.screen = 'results';
    this.result = recordWin(world.level, score, this.records);
    this.screens.show('results');
    this.screens.award(this.result);
    this.renderer.paint(this);
    this.audio.medal();
  }

  frame(time) {
    const elapsed = this.lastFrame === null ? 0 : Math.min(time - this.lastFrame, 100);
    this.lastFrame = time;
    if (this.screen === 'play') {
      if (this.running) {
        this.accumulator += elapsed;
        while (this.accumulator >= FIXED_STEP && this.running) {
          this.accumulator -= FIXED_STEP;
          advanceSimulation(this.world);
          const progress = goalProgress(this.world);
          if (progress.done && !this.settle) {
            const score = gradeRun(this.world.level, this.world.peak, this.world.time);
            this.settle = { score, until: this.world.time + 0.36 };
          }
          if (this.settle && this.world.time >= this.settle.until) this.won(this.settle.score);
        }
      }
      this.ui.update(goalProgress(this.world));
    }
    if (this.screen === 'play') this.renderer.paint(this);
    requestAnimationFrame(next => this.frame(next));
  }

  async openShot() {
    window.__shotReady = false;
    const frame = stageShot(this.shot, this.seed);
    this.records = frame.records;
    this.enter(frame.screen, frame.world, frame.running, frame.tool);
    if (frame.screen === 'title') this.screens.board();
    if (frame.result) {
      this.result = frame.result;
      this.screens.award(frame.result);
    }
    await document.fonts.ready;
    requestAnimationFrame(() => {
      this.renderer.paint(this);
      requestAnimationFrame(() => { window.__shotReady = true; });
    });
  }
}

new OchreCapstan();
