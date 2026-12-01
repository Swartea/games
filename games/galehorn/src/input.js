// Keyboard and pointer input for two players on one keyboard. Held keys give each player a
// direction and a block; one-shot presses (attacks, jump, confirm, pause) are queued and handed
// out exactly once by drainPlayer(), so a press between two frames is never lost and never
// counted twice. The simulation adds its own buffering on top (world.js), so a press that lands
// during recovery still comes out when the fighter is next free.

const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

// Player 1 (WISP, left side of the keyboard) and player 2 (ANVIL, right side).
const MAPS = [
  { left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS', light: 'KeyF', heavy: 'KeyG' },
  { left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown', light: 'KeyK', heavy: 'KeyL' },
];

function freshPlayer() {
  return { move: 0, jump: false, light: false, heavy: false, block: false };
}

export function createInput(target) {
  const held = new Set();
  const queued = [freshPlayer(), freshPlayer()];
  let confirm = false;
  let pause = false;

  window.addEventListener('keydown', (event) => {
    if (CONFIRM.has(event.code) || PAUSE.has(event.code)) {
      if (!event.repeat) {
        if (CONFIRM.has(event.code)) confirm = true;
        else pause = true;
      }
      event.preventDefault();
      return;
    }
    for (let i = 0; i < MAPS.length; i += 1) {
      const m = MAPS[i];
      let seen = false;
      if (event.code === m.jump) { queued[i].jump = true; seen = true; }
      else if (event.code === m.light) { queued[i].light = true; seen = true; }
      else if (event.code === m.heavy) { queued[i].heavy = true; seen = true; }
      else if (event.code === m.block) { seen = true; }
      else if (event.code === m.left || event.code === m.right) { seen = true; }
      if (seen) {
        held.add(event.code);
        event.preventDefault();
        return;
      }
    }
  });
  window.addEventListener('keyup', (event) => held.delete(event.code));
  // A key released while the tab is hidden never sends keyup: let go of everything on blur.
  window.addEventListener('blur', () => held.clear());
  target.addEventListener('pointerdown', () => { confirm = true; });

  return {
    /** One player's step intent: held direction and block, plus the presses since the last call. */
    drainPlayer(index) {
      const m = MAPS[index];
      const q = queued[index];
      const intent = {
        move: (held.has(m.right) ? 1 : 0) - (held.has(m.left) ? 1 : 0),
        jump: q.jump,
        light: q.light,
        heavy: q.heavy,
        block: held.has(m.block),
      };
      queued[index] = freshPlayer();
      return intent;
    },
    /** True once for each Space / Enter / click, until the next call. */
    takeConfirm() {
      const taken = confirm;
      confirm = false;
      return taken;
    },
    takePause() {
      const taken = pause;
      pause = false;
      return taken;
    },
  };
}
