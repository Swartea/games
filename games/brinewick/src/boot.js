// Brinewick (潮芯洲) — Game Loop Bootstrapping, UI Overlays, and Deterministic Screenshot Hash Modes

let lastAnimationTimestamp = 0;
let shotFreezeCountdown = 0;

function syncOverlayPanels() {
  const titleEl = document.getElementById('title-overlay');
  const pauseEl = document.getElementById('pause-overlay');
  const outcomeEl = document.getElementById('outcome-overlay');

  if (titleEl) {
    titleEl.classList.toggle('hidden', BRINEWICK_STATE.mode !== 'title');
  }
  if (pauseEl) {
    pauseEl.classList.toggle('hidden', BRINEWICK_STATE.mode !== 'paused');
  }
  if (outcomeEl) {
    outcomeEl.classList.toggle(
      'hidden',
      BRINEWICK_STATE.mode !== 'won' && BRINEWICK_STATE.mode !== 'lost'
    );
  }
}

function startNewBrinewickExpedition() {
  BRINEWICK_STATE.seed = 20261130;
  BRINEWICK_STATE.rng = createDeterministicRng(20261130);
  BRINEWICK_STATE.elapsedSeconds = 0;
  BRINEWICK_STATE.dayNumber = 1;
  BRINEWICK_STATE.dayProgress = 0.22;
  BRINEWICK_STATE.wickFlame = 86;
  BRINEWICK_STATE.selectedSlot = 0;
  BRINEWICK_STATE.selectedBlueprint = 'drying_rack';

  generateBrinewickEstuaryWorld();
  BRINEWICK_STATE.player = createWickTenderPlayer();
  BRINEWICK_STATE.inventory = createStartingInventory();

  const cycle = computeTideAndLightForProgress(BRINEWICK_STATE.dayProgress);
  BRINEWICK_STATE.phaseName = cycle.phaseName;
  BRINEWICK_STATE.phaseNameCn = cycle.phaseNameCn;
  BRINEWICK_STATE.isNight = cycle.isNight;
  BRINEWICK_STATE.isDuskOrDawn = cycle.isDuskOrDawn;
  BRINEWICK_STATE.tideLevel = cycle.tideLevel;
  BRINEWICK_STATE.ambientLight = cycle.ambientLight;
  BRINEWICK_STATE.waterRadius = computeDryLandRadius(cycle.tideLevel);

  BRINEWICK_STATE.camera.x = BRINEWICK_CONFIG.islandCenterX;
  BRINEWICK_STATE.camera.y = BRINEWICK_CONFIG.islandCenterY;

  setStatusBanner(
    'Day 1 Low Tide: Rake Salt-Bloom, cut Glasswort, dip Wick-Oil, and build a Drying Rack (X) & Stake Line (V) before night!',
    'amber',
    6.5
  );

  BRINEWICK_STATE.mode = 'playing';
  syncOverlayPanels();
}

function togglePauseExpedition() {
  if (BRINEWICK_STATE.mode === 'playing') {
    BRINEWICK_STATE.mode = 'paused';
  } else if (BRINEWICK_STATE.mode === 'paused') {
    BRINEWICK_STATE.mode = 'playing';
  }
  syncOverlayPanels();
}

function triggerExpeditionOutcome(didWin, reasonEn, reasonCn) {
  BRINEWICK_STATE.mode = didWin ? 'won' : 'lost';
  BRINEWICK_STATE.outcomeReason = reasonEn;
  BRINEWICK_STATE.outcomeReasonCn = reasonCn;

  const sealEl = document.getElementById('outcome-seal');
  const titleEl = document.getElementById('outcome-title');
  const detailEl = document.getElementById('outcome-detail');
  const statsEl = document.getElementById('outcome-stats');

  if (sealEl) {
    sealEl.textContent = didWin
      ? 'FIFTH DAWN · 五度破晓守成'
      : 'THE WICK FALTERS · 潮芯失守';
  }
  if (titleEl) {
    titleEl.textContent = didWin
      ? 'BRINEWICK ENDURES THE TIDE'
      : 'SWALLOWED BY THE ESTUARY';
  }
  if (detailEl) {
    detailEl.textContent = `${reasonEn} (${reasonCn})`;
  }
  if (statsEl) {
    statsEl.innerHTML =
      `<strong>Dawn Reached:</strong> Day ${BRINEWICK_STATE.dayNumber} (${BRINEWICK_STATE.phaseName})<br>` +
      `<strong>Ritual Wick Flame:</strong> ${Math.ceil(BRINEWICK_STATE.wickFlame)}% &nbsp;|&nbsp; ` +
      `<strong>Structures Built:</strong> ${BRINEWICK_STATE.structures.length} (Wick-Tower: ${BRINEWICK_STATE.wickTowerBuilt ? 'Yes' : 'No'})`;
  }

  syncOverlayPanels();
}

function parseLocationShotHash() {
  const hash = (window.location.hash || '').replace(/^#/, '');
  if (!hash.startsWith('shot=')) return null;
  const mode = hash.slice(5).trim();
  const valid = ['day-gather', 'built', 'night-threat', 'dusk-hud'];
  return valid.includes(mode) ? mode : null;
}

function configureDeterministicShotScene(shotMode) {
  startNewBrinewickExpedition();
  BRINEWICK_STATE.shotMode = shotMode;
  shotFreezeCountdown = 0.45; // brief deterministic warm-up then freeze

  const cx = BRINEWICK_CONFIG.islandCenterX;
  const cy = BRINEWICK_CONFIG.islandCenterY;
  const p = BRINEWICK_STATE.player;

  if (shotMode === 'day-gather') {
    // Shot 1 (Cover): Clear daylight low tide, character actively raking Salt-Bloom near Glasswort & Wick-Oil,
    // Drying Rack and Stake Line already standing nearby, HUD and inventory crisp and readable.
    BRINEWICK_STATE.dayNumber = 2;
    BRINEWICK_STATE.dayProgress = 0.28;
    BRINEWICK_STATE.wickFlame = 88;
    BRINEWICK_STATE.inventory = {
      salt_bloom: 9,
      glasswort: 9,
      wick_oil: 9,
      reed_stakes: 12,
      glasswort_cake: 2,
      salt_ward: 1,
    };
    attemptBuildStructure('drying_rack', BRINEWICK_STATE.buildPads[1]);
    attemptBuildStructure('stake_line', BRINEWICK_STATE.buildPads[6]);
    BRINEWICK_STATE.floatingTexts = [];

    BRINEWICK_STATE.inventory = {
      salt_bloom: 4,
      glasswort: 3,
      wick_oil: 3,
      reed_stakes: 5,
      glasswort_cake: 2,
      salt_ward: 1,
    };

    p.x = cx - 142;
    p.y = cy + 28;
    p.health = 94;
    p.hunger = 86;
    p.facingAngle = Math.PI;
    p.rakeSwingTimer = 0.99;
    p.rakeSwingAngle = Math.PI;

    addFloatingFeedbackText(cx - 195, cy - 26, '+2 盐华 SALT-BLOOM GATHERED!', '#74e6c5');
    setStatusBanner(
      'Day 2 Low Tide: Raking crystalline Salt-Bloom on the exposed estuary flats while cakes cure on the Drying Rack.',
      'amber',
      99
    );
  } else if (shotMode === 'built') {
    // Shot 2: Built Ritual Wick-Tower blazing at the crown alongside Drying Racks, Wind-Screens, and Stake Lines
    BRINEWICK_STATE.dayNumber = 3;
    BRINEWICK_STATE.dayProgress = 0.36;
    BRINEWICK_STATE.inventory = {
      salt_bloom: 25,
      glasswort: 25,
      wick_oil: 25,
      reed_stakes: 35,
      glasswort_cake: 3,
      salt_ward: 2,
    };
    attemptBuildStructure('wick_tower', BRINEWICK_STATE.buildPads[0]);
    attemptBuildStructure('drying_rack', BRINEWICK_STATE.buildPads[1]);
    attemptBuildStructure('drying_rack', BRINEWICK_STATE.buildPads[2]);
    attemptBuildStructure('wind_screen', BRINEWICK_STATE.buildPads[3]);
    attemptBuildStructure('wind_screen', BRINEWICK_STATE.buildPads[4]);
    attemptBuildStructure('stake_line', BRINEWICK_STATE.buildPads[6]);
    attemptBuildStructure('stake_line', BRINEWICK_STATE.buildPads[7]);
    BRINEWICK_STATE.floatingTexts = [];

    BRINEWICK_STATE.inventory = {
      salt_bloom: 5,
      glasswort: 4,
      wick_oil: 4,
      reed_stakes: 6,
      glasswort_cake: 4,
      salt_ward: 2,
    };
    BRINEWICK_STATE.wickFlame = 96;
    p.x = cx - 82;
    p.y = cy + 54;
    p.health = 98;
    p.hunger = 92;
    p.facingAngle = -0.55;
    addFloatingFeedbackText(cx, cy - 82, '潮芯灯塔 RITUAL WICK-TOWER LIT!', '#ffd36b');
    setStatusBanner(
      'Sanctuary Fortified: Ritual Wick-Tower, Drying Racks, Folk Wind-Screens, and Perimeter Stake Lines standing ready.',
      'amber',
      99
    );
  } else if (shotMode === 'night-threat') {
    // Shot 3: Night High Tide, pale lantern-eels swimming in with cold copper-green jaw flames toward the tower & player
    BRINEWICK_STATE.dayNumber = 3;
    BRINEWICK_STATE.dayProgress = 0.80;
    BRINEWICK_STATE.inventory = {
      salt_bloom: 25,
      glasswort: 25,
      wick_oil: 25,
      reed_stakes: 35,
      glasswort_cake: 3,
      salt_ward: 2,
    };
    attemptBuildStructure('wick_tower', BRINEWICK_STATE.buildPads[0]);
    attemptBuildStructure('drying_rack', BRINEWICK_STATE.buildPads[1]);
    attemptBuildStructure('wind_screen', BRINEWICK_STATE.buildPads[3]);
    attemptBuildStructure('wind_screen', BRINEWICK_STATE.buildPads[4]);
    attemptBuildStructure('stake_line', BRINEWICK_STATE.buildPads[6]);
    attemptBuildStructure('stake_line', BRINEWICK_STATE.buildPads[7]);
    BRINEWICK_STATE.floatingTexts = [];

    BRINEWICK_STATE.inventory = {
      salt_bloom: 3,
      glasswort: 2,
      wick_oil: 4,
      reed_stakes: 3,
      glasswort_cake: 3,
      salt_ward: 2,
    };
    BRINEWICK_STATE.wickFlame = 78;

    p.x = cx - 78;
    p.y = cy + 46;
    p.health = 84;
    p.hunger = 76;
    p.facingAngle = 2.35;
    p.rakeSwingTimer = 0.99;
    p.rakeSwingAngle = 2.35;

    BRINEWICK_STATE.eels = [];
    const e1 = spawnNightLanternEel(2.38, 138);
    e1.angle = -0.75;
    const e2 = spawnNightLanternEel(-0.65, 175);
    e2.angle = 2.5;
    const e3 = spawnNightLanternEel(0.55, 185);
    e3.angle = -2.6;
    const e4 = spawnNightLanternEel(-2.15, 190);
    e4.angle = 1.0;
    const e5 = spawnNightLanternEel(1.55, 155);
    e5.angle = -1.55;

    addFloatingFeedbackText(e1.x - 10, e1.y - 44, '-38 BRINE-RAKE STRIKE!', '#74e6c5');
    setStatusBanner(
      'NIGHT HIGH TIDE ALERT: Pale lantern-eels surge against the Wind-Screens to drink the ritual wick-oil!',
      'danger',
      99
    );
  } else if (shotMode === 'dusk-hud') {
    // Shot 4: Dramatic Dusk transition on Day 4 approaching 5th Dawn, large HUD meters & structures visible
    BRINEWICK_STATE.dayNumber = 4;
    BRINEWICK_STATE.dayProgress = 0.62;
    BRINEWICK_STATE.inventory = {
      salt_bloom: 25,
      glasswort: 25,
      wick_oil: 25,
      reed_stakes: 35,
      glasswort_cake: 4,
      salt_ward: 2,
    };
    attemptBuildStructure('wick_tower', BRINEWICK_STATE.buildPads[0]);
    attemptBuildStructure('drying_rack', BRINEWICK_STATE.buildPads[1]);
    attemptBuildStructure('drying_rack', BRINEWICK_STATE.buildPads[2]);
    attemptBuildStructure('wind_screen', BRINEWICK_STATE.buildPads[3]);
    attemptBuildStructure('stake_line', BRINEWICK_STATE.buildPads[6]);
    attemptBuildStructure('stake_line', BRINEWICK_STATE.buildPads[7]);
    BRINEWICK_STATE.floatingTexts = [];

    BRINEWICK_STATE.inventory = {
      salt_bloom: 6,
      glasswort: 5,
      wick_oil: 5,
      reed_stakes: 4,
      glasswort_cake: 4,
      salt_ward: 3,
    };
    BRINEWICK_STATE.wickFlame = 91;

    p.x = cx + 82;
    p.y = cy + 54;
    p.health = 92;
    p.hunger = 88;
    p.facingAngle = -2.4;

    const e1 = spawnNightLanternEel(0.4, 245);
    e1.angle = -2.7;
    const e2 = spawnNightLanternEel(2.7, 255);
    e2.angle = -0.4;

    addFloatingFeedbackText(cx, cy - 82, '+32 STOKED FOR FINAL NIGHT (卤油添芯)', '#ffd36b');
    setStatusBanner(
      'Dusk of Day 4: Evening tide rises to 57%. Keep the Wick-Tower burning until the 5th Dawn to save Brinewick!',
      'amber',
      99
    );
  }

  const cycle = computeTideAndLightForProgress(BRINEWICK_STATE.dayProgress);
  BRINEWICK_STATE.phaseName = cycle.phaseName;
  BRINEWICK_STATE.phaseNameCn = cycle.phaseNameCn;
  BRINEWICK_STATE.isNight = cycle.isNight;
  BRINEWICK_STATE.isDuskOrDawn = cycle.isDuskOrDawn;
  BRINEWICK_STATE.tideLevel = cycle.tideLevel;
  BRINEWICK_STATE.ambientLight = cycle.ambientLight;
  BRINEWICK_STATE.waterRadius = computeDryLandRadius(cycle.tideLevel);
  BRINEWICK_STATE.camera.x = cx;
  BRINEWICK_STATE.camera.y = cy;
}

function stepBrinewickSimulation(dt) {
  if (BRINEWICK_STATE.mode !== 'playing') return;

  if (BRINEWICK_STATE.shotMode) {
    if (shotFreezeCountdown > 0) {
      shotFreezeCountdown = Math.max(0, shotFreezeCountdown - dt);
      updateEstuaryWorldNodesAndEffects(dt * 0.25);
    }
    return;
  }

  consumeFrameInputActions();
  updateDayNightTideClock(dt);
  updateWickTenderPlayer(dt);
  updateLanternEelsAndThreats(dt);
  updateEstuaryWorldNodesAndEffects(dt);
}

function bootBrinewickSurvivalGame() {
  const canvas = document.getElementById('brinewick-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  bindKeyboardAndMouseInput(canvas);

  const startBtn = document.getElementById('start-expedition-btn');
  if (startBtn) {
    startBtn.addEventListener('click', () => {
      unlockWebAudioContext();
      startNewBrinewickExpedition();
    });
  }

  const resumeBtn = document.getElementById('resume-expedition-btn');
  if (resumeBtn) {
    resumeBtn.addEventListener('click', () => {
      togglePauseExpedition();
    });
  }

  const restartPauseBtn = document.getElementById('restart-from-pause-btn');
  if (restartPauseBtn) {
    restartPauseBtn.addEventListener('click', () => {
      startNewBrinewickExpedition();
    });
  }

  const playAgainBtn = document.getElementById('play-again-btn');
  if (playAgainBtn) {
    playAgainBtn.addEventListener('click', () => {
      startNewBrinewickExpedition();
    });
  }

  // Initialize underlying world so title screen has a living canvas behind it
  startNewBrinewickExpedition();

  const initialShotMode = parseLocationShotHash();
  if (initialShotMode) {
    configureDeterministicShotScene(initialShotMode);
  } else {
    BRINEWICK_STATE.mode = 'title';
    syncOverlayPanels();
  }

  window.addEventListener('hashchange', () => {
    const mode = parseLocationShotHash();
    if (mode) {
      configureDeterministicShotScene(mode);
    }
  });

  function frameLoop(timestamp) {
    if (!lastAnimationTimestamp) lastAnimationTimestamp = timestamp;
    const rawDt = (timestamp - lastAnimationTimestamp) / 1000;
    lastAnimationTimestamp = timestamp;
    const dt = Math.max(0.001, Math.min(0.05, rawDt));

    stepBrinewickSimulation(dt);
    renderBrinewickFrame(ctx);
    window.requestAnimationFrame(frameLoop);
  }

  window.requestAnimationFrame(frameLoop);
}

window.addEventListener('DOMContentLoaded', bootBrinewickSurvivalGame);
