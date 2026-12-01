'use strict';

(() => {
  const TRACKED = new Set([
    'arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'a', 'd', 'w', 's',
    ' ', 'shift', 'e', 'enter', 'm', 'r', 'escape',
  ]);

  function bindInput(canvas) {
    const held = new Set();
    const pressed = new Set();
    let pointer = null;
    let clicked = null;

    window.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const key = event.key.toLowerCase();
      if (!TRACKED.has(key)) return;
      if (event.target instanceof HTMLButtonElement && (key === 'enter' || key === ' ')) return;
      event.preventDefault();
      if (!held.has(key)) pressed.add(key);
      held.add(key);
    });
    window.addEventListener('keyup', event => held.delete(event.key.toLowerCase()));

    function point(event) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (event.clientX - rect.left) * canvas.width / rect.width,
        y: (event.clientY - rect.top) * canvas.height / rect.height,
      };
    }

    canvas.addEventListener('pointermove', event => { pointer = point(event); });
    canvas.addEventListener('pointerleave', () => { pointer = null; });
    canvas.addEventListener('pointerdown', event => {
      if (event.button === 0) clicked = pointer = point(event);
    });

    function clear() {
      held.clear();
      pressed.clear();
      clicked = null;
      pointer = null;
    }

    window.addEventListener('blur', clear);
    const take = key => pressed.delete(key);
    const direction = (...keys) => Number(keys.some(key => held.has(key)));

    function frame(turkey) {
      let toss = clicked;
      clicked = null;
      if (take('e') && !toss) {
        toss = pointer ?? {
          x: turkey.x + Math.cos(turkey.angle) * 270,
          y: turkey.y + Math.sin(turkey.angle) * 270,
        };
      }
      return {
        x: direction('arrowright', 'd') - direction('arrowleft', 'a'),
        y: direction('arrowdown', 's') - direction('arrowup', 'w'),
        hop: take(' '), sneak: held.has('shift'), toss,
      };
    }

    return { clear, take, frame, pointer: () => pointer };
  }

  Object.assign(Thyme, { bindInput });
})();
