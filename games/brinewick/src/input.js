// Brinewick (潮芯洲) — Keyboard and Mouse Input Controller

const INPUT_STATE = {
  keysDown: new Set(),
  justPressed: new Set(),
  mouseScreenX: 640,
  mouseScreenY: 360,
  mouseWorldX: 1100,
  mouseWorldY: 700,
  leftMouseDown: false,
  leftMouseJustClicked: false,
};

function updateMouseWorldCoordinates() {
  const cam = BRINEWICK_STATE.camera;
  const halfW = BRINEWICK_CONFIG.canvasWidth * 0.5;
  const halfH = BRINEWICK_CONFIG.canvasHeight * 0.5;
  INPUT_STATE.mouseWorldX = cam.x + (INPUT_STATE.mouseScreenX - halfW) / cam.zoom;
  INPUT_STATE.mouseWorldY = cam.y + (INPUT_STATE.mouseScreenY - halfH) / cam.zoom;
}

function bindKeyboardAndMouseInput(canvas) {
  window.addEventListener('keydown', (event) => {
    const code = event.code;
    if (!INPUT_STATE.keysDown.has(code)) {
      INPUT_STATE.justPressed.add(code);
    }
    INPUT_STATE.keysDown.add(code);

    if (
      code === 'Space' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight'
    ) {
      if (BRINEWICK_STATE.mode === 'playing') {
        event.preventDefault();
      }
    }

    if (typeof unlockWebAudioContext === 'function') {
      unlockWebAudioContext();
    }

    if (code === 'Escape' || code === 'KeyP') {
      if (BRINEWICK_STATE.mode === 'playing' || BRINEWICK_STATE.mode === 'paused') {
        togglePauseExpedition();
      }
      return;
    }

    if (code === 'Enter') {
      if (BRINEWICK_STATE.mode === 'title') {
        startNewBrinewickExpedition();
        return;
      }
      if (BRINEWICK_STATE.mode === 'won' || BRINEWICK_STATE.mode === 'lost') {
        startNewBrinewickExpedition();
        return;
      }
    }

    if (code === 'KeyR') {
      if (
        BRINEWICK_STATE.mode === 'paused' ||
        BRINEWICK_STATE.mode === 'won' ||
        BRINEWICK_STATE.mode === 'lost'
      ) {
        startNewBrinewickExpedition();
        return;
      }
    }
  });

  window.addEventListener('keyup', (event) => {
    INPUT_STATE.keysDown.delete(event.code);
  });

  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = BRINEWICK_CONFIG.canvasWidth / Math.max(1, rect.width);
    const scaleY = BRINEWICK_CONFIG.canvasHeight / Math.max(1, rect.height);
    INPUT_STATE.mouseScreenX = (event.clientX - rect.left) * scaleX;
    INPUT_STATE.mouseScreenY = (event.clientY - rect.top) * scaleY;
    updateMouseWorldCoordinates();
  });

  canvas.addEventListener('mousedown', (event) => {
    if (typeof unlockWebAudioContext === 'function') {
      unlockWebAudioContext();
    }
    const rect = canvas.getBoundingClientRect();
    const scaleX = BRINEWICK_CONFIG.canvasWidth / Math.max(1, rect.width);
    const scaleY = BRINEWICK_CONFIG.canvasHeight / Math.max(1, rect.height);
    INPUT_STATE.mouseScreenX = (event.clientX - rect.left) * scaleX;
    INPUT_STATE.mouseScreenY = (event.clientY - rect.top) * scaleY;
    updateMouseWorldCoordinates();

    if (event.button === 0) {
      INPUT_STATE.leftMouseDown = true;
      INPUT_STATE.leftMouseJustClicked = true;
    }
  });

  window.addEventListener('mouseup', (event) => {
    if (event.button === 0) {
      INPUT_STATE.leftMouseDown = false;
    }
  });
}

function readMovementInputVector() {
  let dx = 0;
  let dy = 0;
  if (INPUT_STATE.keysDown.has('KeyW') || INPUT_STATE.keysDown.has('ArrowUp')) dy -= 1;
  if (INPUT_STATE.keysDown.has('KeyS') || INPUT_STATE.keysDown.has('ArrowDown')) dy += 1;
  if (INPUT_STATE.keysDown.has('KeyA') || INPUT_STATE.keysDown.has('ArrowLeft')) dx -= 1;
  if (INPUT_STATE.keysDown.has('KeyD') || INPUT_STATE.keysDown.has('ArrowRight')) dx += 1;

  if (dx !== 0 && dy !== 0) {
    const inv = 1 / Math.SQRT2;
    dx *= inv;
    dy *= inv;
  }
  return { dx, dy };
}

function consumeFrameInputActions() {
  if (BRINEWICK_STATE.mode !== 'playing') {
    INPUT_STATE.justPressed.clear();
    INPUT_STATE.leftMouseJustClicked = false;
    return;
  }

  updateMouseWorldCoordinates();

  // Hotkeys 1..6 for inventory slots
  const digitCodes = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6'];
  for (let i = 0; i < digitCodes.length; i++) {
    if (INPUT_STATE.justPressed.has(digitCodes[i])) {
      BRINEWICK_STATE.selectedSlot = i;
      useInventorySlotItem(i);
    }
  }

  // Quick-eat Glasswort Cake with F
  if (INPUT_STATE.justPressed.has('KeyF')) {
    BRINEWICK_STATE.selectedSlot = 4;
    useInventorySlotItem(4);
  }

  // Stoke ritual wick with Space
  if (INPUT_STATE.justPressed.has('Space')) {
    stokeRitualWickWithOil();
  }

  // Build blueprint hotkeys Z, X, C, V
  if (INPUT_STATE.justPressed.has('KeyZ')) {
    BRINEWICK_STATE.selectedBlueprint = 'wick_tower';
    attemptBuildStructure('wick_tower');
  }
  if (INPUT_STATE.justPressed.has('KeyX')) {
    BRINEWICK_STATE.selectedBlueprint = 'drying_rack';
    attemptBuildStructure('drying_rack');
  }
  if (INPUT_STATE.justPressed.has('KeyC')) {
    BRINEWICK_STATE.selectedBlueprint = 'wind_screen';
    attemptBuildStructure('wind_screen');
  }
  if (INPUT_STATE.justPressed.has('KeyV')) {
    BRINEWICK_STATE.selectedBlueprint = 'stake_line';
    attemptBuildStructure('stake_line');
  }

  // E key: contextual gather, cure on rack, or confirm build at nearest pad
  if (INPUT_STATE.justPressed.has('KeyE')) {
    handleContextualInteractAction();
  }

  // Left mouse click: check HUD buttons first, otherwise world interaction / rake swing
  if (INPUT_STATE.leftMouseJustClicked) {
    const handledByHud = handleHudPointerClick(INPUT_STATE.mouseScreenX, INPUT_STATE.mouseScreenY);
    if (!handledByHud) {
      handleWorldPointerClick(INPUT_STATE.mouseWorldX, INPUT_STATE.mouseWorldY);
    }
  }

  INPUT_STATE.justPressed.clear();
  INPUT_STATE.leftMouseJustClicked = false;
}
