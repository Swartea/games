import { PART_LIMIT } from './config.js';
import { iconArt } from './materials.js';
import { targetText } from './medals.js';
import { TOOL_BELT, TOOLS } from './parts.js';

export const element = id => document.getElementById(id);
const number = value => String(value).padStart(2, '0');

export class WorkshopHUD {
  constructor(app) {
    this.app = app;
    this.belt = element('tool-belt');
    this.goal = element('goal-detail');
    this.meter = element('goal-meter');
    this.parts = element('parts-number');
    this.clock = element('clock');
    this.state = element('test-state');
    this.fireButton = element('fire');
    this.buttons = new Map();
    for (const tool of TOOL_BELT) this.addButton(tool);

    const actions = {
      run: () => app.toggleRun(),
      rewind: () => app.rewind(),
      restart: () => app.restart(),
      'open-board': () => app.toBoard(),
      sound: () => app.toggleSound(),
      fire: () => app.fire(),
      grab: () => app.tools.choose('grab'),
      erase: () => app.tools.choose('erase'),
    };
    for (const [id, action] of Object.entries(actions)) element(id).addEventListener('click', action);
    element('parts-cap').textContent = ` / ${PART_LIMIT}`;
  }

  addButton(tool) {
    const button = document.createElement('button');
    button.className = 'tool-card';
    button.dataset.tool = tool.id;
    button.innerHTML = `<kbd>${tool.key}</kbd><span class="lock-icon" aria-hidden="true" hidden></span>
      <canvas width="128" height="98" aria-hidden="true"></canvas><span class="tool-label">${tool.name}</span>`;
    button.addEventListener('click', () => this.app.tools.choose(tool.id));
    iconArt(button.querySelector('canvas'), tool.id);
    this.belt.append(button);
    this.buttons.set(tool.id, button);
  }

  setLevel(level) {
    element('mode-name').textContent = level.name;
    element('objective-text').textContent = level.goal;
    element('gold-stat').hidden = !level.gold;
    element('gold-target').textContent = level.gold ? targetText(level.gold) : '';
    element('progress-pack').hidden = !level.gold;
    for (const [id, button] of this.buttons) {
      const tool = TOOLS[id];
      const locked = !this.app.canUse(id);
      button.disabled = locked;
      button.title = locked ? `${tool.name} unlocks through the work orders.` : `${tool.name} (${tool.key}) · ${tool.tip}`;
      button.querySelector('.lock-icon').hidden = !locked;
    }
    this.updateTool();
    this.updatePhase();
  }

  updateTool() {
    const current = this.app.tools.selected;
    for (const [id, button] of this.buttons) button.setAttribute('aria-pressed', String(id === current));
    for (const id of ['grab', 'erase']) element(id).setAttribute('aria-pressed', String(id === current));
    element('tool-name').textContent = TOOLS[current].name;
    element('tool-tip').textContent = TOOLS[current].tip;
    element('stage').dataset.tool = current;
  }

  updatePhase() {
    const live = String(this.app.running);
    this.state.dataset.live = live;
    element('phase-text').textContent = this.app.running ? 'Running' : 'Paused';
    element('run').dataset.live = live;
    element('run').setAttribute('aria-pressed', live);
    element('run-label').textContent = this.app.running ? 'Pause' : 'Run test';
    element('rewind').disabled = !this.app.checkpoint;
    this.updateNote();
  }

  updateNote() {
    element('bench-note').textContent = this.app.message ||
      (this.app.running ? '' : this.app.world.level.hint);
  }

  updateSound() {
    const enabled = this.app.audio.enabled;
    element('sound').setAttribute('aria-pressed', String(!enabled));
    element('sound').setAttribute('aria-label', enabled ? 'Mute sound' : 'Unmute sound');
    element('title-sound').innerHTML = `Sound ${enabled ? 'on' : 'off'} <kbd>M</kbd>`;
  }

  update(progress) {
    const world = this.app.world;
    const time = `${world.time.toFixed(1)} s`;
    const usedInTest = this.app.running && world.peak > world.used;
    const parts = number(usedInTest ? world.peak : world.used);
    if (this.clock.textContent !== time) this.clock.textContent = time;
    if (this.parts.textContent !== parts) this.parts.textContent = parts;
    const partCaption = element('part-caption');
    const label = usedInTest ? 'PARTS USED' : 'PARTS';
    if (partCaption.textContent !== label) partCaption.textContent = label;
    element('parts-cap').hidden = usedInTest;
    if (this.goal.textContent !== progress.detail) this.goal.textContent = progress.detail;
    const percent = Math.round(progress.fraction * 100);
    if (this.meter.getAttribute('aria-valuenow') !== String(percent)) {
      this.meter.firstElementChild.style.width = `${percent}%`;
      this.meter.setAttribute('aria-valuenow', String(percent));
    }
    element('progress-pack').dataset.stalled = String(progress.stalled);
    this.fireButton.hidden = world.level.id !== 'siege' && !world.parts.some(part => part.kind === 'charge');
  }
}
