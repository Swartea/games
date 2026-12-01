import { HEIGHT, WIDTH, clamp, xy } from './config.js';
import { TOOL_BELT } from './parts.js';

export function wireInput(canvas, app) {
  function position(event) {
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * WIDTH / bounds.width;
    const y = (event.clientY - bounds.top) * HEIGHT / bounds.height;
    return xy(clamp(x, 12, WIDTH - 12), clamp(y, 117, 575));
  }

  canvas.addEventListener('contextmenu', event => event.preventDefault());
  canvas.addEventListener('pointermove', event => {
    if (app.screen === 'play') app.tools.move(position(event), event.shiftKey);
  });
  canvas.addEventListener('pointerleave', () => {
    if (!canvas.hasPointerCapture(app.pointerId)) app.tools.pointer = null;
  });
  canvas.addEventListener('pointerdown', event => {
    if (app.screen !== 'play' || app.shot || (event.button !== 0 && event.button !== 2)) return;
    const point = position(event);
    if (point.y === 117 || point.y === 575) return;
    event.preventDefault();
    app.audio.open();
    if (event.button === 0) {
      app.pointerId = event.pointerId;
      canvas.setPointerCapture(event.pointerId);
    }
    app.tools.press(point, event.shiftKey, event.button === 2);
  });
  canvas.addEventListener('pointerup', event => {
    if (app.screen !== 'play' || app.shot || event.button !== 0) return;
    app.tools.release(position(event), event.shiftKey);
  });
  canvas.addEventListener('pointercancel', () => app.tools.cancel());
  canvas.addEventListener('wheel', event => {
    if (app.screen !== 'play' || app.shot) return;
    event.preventDefault();
    app.tools.rotate(Math.sign(event.deltaY));
  }, { passive: false });

  window.addEventListener('keydown', event => {
    if (app.shot || event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (key === 'm') {
      app.toggleSound();
      return;
    }
    if (app.screen !== 'play') {
      if (key === 'escape' && app.screen === 'results') app.toBoard();
      if (app.screen === 'title' && key === 'enter' && document.activeElement?.tagName !== 'BUTTON') app.start(app.selectedLevel);
      return;
    }
    const tool = TOOL_BELT.find(item => item.key === key);
    if (tool) app.tools.choose(tool.id);
    else if (event.code === 'Space') {
      event.preventDefault();
      app.toggleRun();
    } else if (key === 'r') {
      if (event.shiftKey) app.restart();
      else app.tools.rotate(1);
    } else if (key === 'g' || key === 'x') app.tools.choose(key === 'g' ? 'grab' : 'erase');
    else if (key === 'f') app.fire();
    else if (key === 'escape') {
      if (app.running) app.toggleRun();
      else app.toBoard();
    }
  });
  window.addEventListener('blur', () => {
    app.tools.cancel();
    if (app.running && !app.shot) app.toggleRun();
  });
}
