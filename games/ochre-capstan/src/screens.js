import { box, disk, line, path } from './draw.js';
import { element } from './hud.js';
import { LEVELS } from './levels.js';
import { iconArt } from './materials.js';
import { paintAward } from './medal-art.js';
import { MEDALS, targetText } from './medals.js';
import { TOOLS } from './parts.js';
import { levelAvailable } from './unlocks.js';

const CROPS = {
  yard: [713, 287, 510, 292],
  gorge: [204, 239, 682, 345],
  siege: [657, 170, 579, 414],
  warehouse: [460, 142, 733, 450],
  mill: [802, 175, 461, 418],
};

function modeThumb(canvas, level, renderer, seed) {
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  ctx.drawImage(renderer.backdrop(level, seed), ...CROPS[level.id], 0, 0, width, height);
  ctx.save();
  ctx.scale(width / 72, height / 68);
  if (level.id === 'gorge') {
    line(ctx, 5, 51, 67, 51, '#d5ad79', 5);
    for (const x of [15, 57]) {
      line(ctx, x, 24, x, 54, '#a76b51', 5);
      line(ctx, x, 25, 36, 50, '#ead5a0', 1.2);
    }
  }
  if (level.id === 'siege') {
    box(ctx, 29, 35, 31, 26, 1, '#b8804f', '#7b5d40', 1.5);
    for (const x of [29, 42, 54]) box(ctx, x, 30, 6, 10, 0, '#d8a367', '#7b5d40', 1);
    box(ctx, 40, 45, 9, 16, [4, 4, 0, 0], '#66503d');
    line(ctx, 55, 32, 55, 15, '#7a5940', 1.6);
    path(ctx, [[55, 16], [69, 18], [65, 22], [55, 24]], '#c9654c');
  }
  if (level.id === 'warehouse') {
    for (const [x, y] of [[36, 48], [49, 48], [62, 48], [42, 35], [55, 35], [49, 22]]) {
      box(ctx, x - 6, y - 6, 12, 12, 1, '#c69561', '#674f42', 1.0);
      line(ctx, x - 4, y + 4, x + 4, y - 4, '#876042', 1);
    }
  }
  if (level.id === 'mill') {
    disk(ctx, 49, 45, 12, '#777286', '#b89173', 2.5);
    for (let i = 0; i < 8; i++) line(ctx, 49, 45, 49 + 10 * Math.cos(i * Math.PI / 4), 45 + 10 * Math.sin(i * Math.PI / 4), '#ab866a', 1.2);
  }
  ctx.restore();
}

export class WorkshopScreens {
  constructor(app) {
    this.app = app;
    this.sections = {
      title: element('title-screen'),
      play: element('play-screen'),
      results: element('result-screen'),
    };
    element('play-selected').addEventListener('click', () => app.start(app.selectedLevel));
    element('title-sound').addEventListener('click', () => app.toggleSound());
    element('result-restart').addEventListener('click', () => app.restart());
    element('result-board').addEventListener('click', () => app.toBoard());
    element('continue').addEventListener('click', () => app.continue());
  }

  show(screen) {
    for (const [name, section] of Object.entries(this.sections)) section.hidden = screen !== name;
    const stage = element('stage');
    stage.dataset.screen = screen;
    stage.style.setProperty('--accent', this.app.world.level.accent);
  }

  board() {
    const { records, selectedLevel, renderer, seed } = this.app;
    element('play-mode').textContent = selectedLevel.name;
    const list = element('mode-list');
    list.replaceChildren();
    for (const [index, level] of LEVELS.entries()) {
      const open = levelAvailable(level, records);
      const record = records[level.id];
      const state = !open ? 'Locked' : record ? `${MEDALS[record.medal].name} medal` : index ? 'Available' : 'Free build';
      const button = document.createElement('button');
      button.className = 'mode-card';
      button.dataset.yard = level.id;
      button.disabled = !open;
      button.setAttribute('aria-pressed', String(level === selectedLevel));
      if (!open) button.title = `Finish ${LEVELS[index - 1].name} to unlock this workshop.`;
      button.style.setProperty('--mode-ink', record ? MEDALS[record.medal].color : level.accent);
      button.innerHTML = `<canvas width="144" height="136" aria-hidden="true"></canvas>
        <span class="mode-info"><span class="mode-state">${open ? '' : '<i class="lock-icon" aria-hidden="true"></i>'}${state}</span>
        <strong>${level.name}</strong><span class="mode-goal">${level.goal}</span></span>`;
      modeThumb(button.firstElementChild, level, renderer, seed);
      button.addEventListener('click', () => this.app.showYard(level, true));
      list.append(button);
    }
  }

  award(result) {
    const { medal, level, parts, seconds, tool, next, best } = result;
    const stamp = MEDALS[medal];
    element('result-title').textContent = level.name;
    element('medal-name').textContent = stamp.name;
    element('medal-record').textContent = best ? 'PERSONAL BEST' : 'FIELD MEDAL';
    this.sections.results.querySelector('.result-panel').style.setProperty('--medal', stamp.color);
    paintAward(element('medal-art'), medal, level.id);
    element('result-parts').textContent = String(parts).padStart(2, '0');
    element('result-seconds').textContent = `${seconds.toFixed(1)} s`;
    const limits = element('medal-limits');
    limits.replaceChildren();
    for (const [id, threshold] of [['bronze', 'Finish the trial'], ['silver', targetText(level.silver)], ['gold', targetText(level.gold)]]) {
      const item = document.createElement('div');
      item.className = 'medal-limit';
      item.style.setProperty('--stamp', MEDALS[id].color);
      item.dataset.awarded = String(medal === id);
      item.innerHTML = `<strong>${MEDALS[id].name}</strong><span>${threshold}</span>`;
      limits.append(item);
    }
    element('unlock-label').textContent = tool ? 'UNLOCKED' : next ? 'NEXT WORK ORDER' : 'ALL WORK ORDERS COMPLETE';
    const unlockPreview = element('unlock-preview');
    unlockPreview.hidden = !next;
    if (next) modeThumb(unlockPreview, next, this.app.renderer, this.app.seed);
    element('unlocked-yard').textContent = next?.name ?? LEVELS[0].name;
    const unlockIcon = element('unlock-icon');
    unlockIcon.parentElement.hidden = !tool;
    if (tool) iconArt(unlockIcon, tool);
    element('unlocked-tool').textContent = tool ? `${TOOLS[tool].name} tool` : '';
    element('continue').textContent = next ? `Continue to ${next.name}` : `Back to ${LEVELS[0].name}`;
  }
}
