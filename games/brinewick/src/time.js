// Brinewick (潮芯洲) — Day, Night, Dusk/Dawn, Tide Clock, and Ritual Wick Burn

function computeTideAndLightForProgress(progress) {
  // Cycle layout across progress 0.0 -> 1.0:
  // 0.00 - 0.12: DAWN EBB (晨退 · 破晓)
  // 0.12 - 0.52: DAY LOW TIDE (昼涸 · 低潮采盐)
  // 0.52 - 0.66: DUSK FLOOD (暮涨 · 晚潮将至)
  // 0.66 - 1.00: NIGHT HIGH TIDE (夜潮 · 苍灯鳗袭)
  let phaseName = 'DAY LOW TIDE';
  let phaseNameCn = '昼涸 · 低潮采盐';
  let isNight = false;
  let isDuskOrDawn = false;
  let tideLevel = 0.16;
  let ambientLight = 1.0;

  if (progress < 0.12) {
    const t = progress / 0.12;
    phaseName = 'DAWN EBB';
    phaseNameCn = '晨退 · 破晓微光';
    isDuskOrDawn = true;
    tideLevel = 0.62 - t * 0.44;
    ambientLight = 0.52 + t * 0.48;
  } else if (progress < 0.52) {
    const t = (progress - 0.12) / 0.40;
    phaseName = 'DAY LOW TIDE';
    phaseNameCn = '昼涸 · 低潮采盐';
    tideLevel = 0.18 - Math.sin(t * Math.PI) * 0.06;
    ambientLight = 1.0;
  } else if (progress < 0.66) {
    const t = (progress - 0.52) / 0.14;
    phaseName = 'DUSK FLOOD';
    phaseNameCn = '暮涨 · 晚潮涌动';
    isDuskOrDawn = true;
    tideLevel = 0.20 + t * 0.52;
    ambientLight = 1.0 - t * 0.58;
  } else {
    const t = (progress - 0.66) / 0.34;
    phaseName = 'NIGHT HIGH TIDE';
    phaseNameCn = '夜潮 · 苍灯鳗袭';
    isNight = true;
    tideLevel = 0.72 + Math.sin(t * Math.PI) * 0.22;
    ambientLight = 0.24 - Math.sin(t * Math.PI) * 0.07;
  }

  return {
    phaseName,
    phaseNameCn,
    isNight,
    isDuskOrDawn,
    tideLevel: Math.max(0.1, Math.min(0.96, tideLevel)),
    ambientLight: Math.max(0.16, Math.min(1.0, ambientLight)),
  };
}

function computeDryLandRadius(tideLevel) {
  const stakeCount = countBuiltStructuresByType('stake_line');
  const baseDryRadius =
    BRINEWICK_CONFIG.lowFlatRadius -
    tideLevel * (BRINEWICK_CONFIG.lowFlatRadius - BRINEWICK_CONFIG.crownRadius * 0.72);

  if (stakeCount > 0) {
    // Each stake line holds the rising night flood further out from the crown
    const protectedFloor = BRINEWICK_CONFIG.midTerraceRadius - 25 + Math.min(2, stakeCount) * 32;
    return Math.max(baseDryRadius, protectedFloor);
  }
  return baseDryRadius;
}

function updateDayNightTideClock(dt) {
  const prevIsNight = BRINEWICK_STATE.isNight;
  BRINEWICK_STATE.elapsedSeconds += dt;
  BRINEWICK_STATE.dayProgress += dt / BRINEWICK_CONFIG.dayDurationSeconds;

  if (BRINEWICK_STATE.dayProgress >= 1.0) {
    BRINEWICK_STATE.dayProgress -= 1.0;
    BRINEWICK_STATE.dayNumber += 1;

    if (typeof playDawnBellChime === 'function') {
      playDawnBellChime();
    }
    respawnTidalFlatResources();

    // Check 5th Dawn Win Condition
    if (BRINEWICK_STATE.dayNumber >= BRINEWICK_CONFIG.targetSurvivalDawn) {
      evaluateFifthDawnOutcome();
      if (BRINEWICK_STATE.mode !== 'playing') return;
    } else {
      setStatusBanner(
        `Dawn ${BRINEWICK_STATE.dayNumber} breaks! The night tide recedes and fresh salt-bloom crystallizes on the flats.`,
        'amber',
        5.0
      );
    }
  }

  const cycle = computeTideAndLightForProgress(BRINEWICK_STATE.dayProgress);
  BRINEWICK_STATE.phaseName = cycle.phaseName;
  BRINEWICK_STATE.phaseNameCn = cycle.phaseNameCn;
  BRINEWICK_STATE.isNight = cycle.isNight;
  BRINEWICK_STATE.isDuskOrDawn = cycle.isDuskOrDawn;
  BRINEWICK_STATE.tideLevel = cycle.tideLevel;
  BRINEWICK_STATE.ambientLight = cycle.ambientLight;
  BRINEWICK_STATE.waterRadius = computeDryLandRadius(cycle.tideLevel);

  // Wind oscillation
  BRINEWICK_STATE.windAngle =
    0.35 + Math.sin(BRINEWICK_STATE.elapsedSeconds * 0.27) * 0.45;
  BRINEWICK_STATE.windStrength =
    (BRINEWICK_STATE.isNight ? 0.72 : 0.32) +
    0.18 * Math.sin(BRINEWICK_STATE.elapsedSeconds * 0.65);

  if (!prevIsNight && BRINEWICK_STATE.isNight) {
    const stakeCount = countBuiltStructuresByType('stake_line');
    if (stakeCount === 0) {
      setStatusBanner(
        'WARNING: Night High Tide rises with NO Stake Line built! Build a Stake Line (V) or the peak surge will sweep the islet!',
        'danger',
        5.5
      );
    } else {
      setStatusBanner(
        'Night High Tide! Pale lantern-eels swim in from the dark estuary to drink the ritual wick-oil!',
        'danger',
        4.8
      );
    }
  }

  updateRitualWickBurn(dt);
  checkHighTideSweepAndWickFailure();
}

function updateRitualWickBurn(dt) {
  let burnRate = BRINEWICK_STATE.isNight ? 2.45 : 1.25;
  if (BRINEWICK_STATE.wickTowerBuilt) {
    burnRate *= 0.65; // Ritual Wick-Tower cuts fuel burn by 35%
  }
  const screenCount = countBuiltStructuresByType('wind_screen');
  if (screenCount > 0) {
    burnRate *= Math.max(0.68, 1 - screenCount * 0.12);
  }

  BRINEWICK_STATE.wickFlame = Math.max(
    0,
    BRINEWICK_STATE.wickFlame - burnRate * dt
  );

  // Spawn ambient wick embers when lit
  if (BRINEWICK_STATE.wickFlame > 2 && Math.random() < 0.45) {
    BRINEWICK_STATE.emberParticles.push({
      x: BRINEWICK_CONFIG.islandCenterX + (Math.random() - 0.5) * 18,
      y: BRINEWICK_CONFIG.islandCenterY - 22 + (Math.random() - 0.5) * 10,
      vx: Math.cos(BRINEWICK_STATE.windAngle) * 18 + (Math.random() - 0.5) * 16,
      vy: -26 - Math.random() * 24,
      age: 0,
      maxAge: 0.7 + Math.random() * 0.65,
      size: 2.2 + Math.random() * 2.4,
      color: Math.random() < 0.5 ? '#ffd36b' : '#e08a2b',
    });
  }
}

function stokeRitualWickWithOil() {
  const p = BRINEWICK_STATE.player;
  const distToWick = Math.hypot(
    p.x - BRINEWICK_CONFIG.islandCenterX,
    p.y - BRINEWICK_CONFIG.islandCenterY
  );

  if (distToWick > 250) {
    setStatusBanner('Step closer to the central Ritual Wick-Hearth to stoke the flame (Space).', 'amber', 2.8);
    return false;
  }

  const inv = BRINEWICK_STATE.inventory;
  if ((inv.wick_oil || 0) <= 0) {
    setStatusBanner('Out of Wick-Oil (卤芯油)! Dip amber oil from brine pools on the tidal flats.', 'danger', 3.2);
    return false;
  }

  inv.wick_oil -= 1;
  BRINEWICK_STATE.wickFlame = Math.min(
    BRINEWICK_CONFIG.wickMaxFlame,
    BRINEWICK_STATE.wickFlame + BRINEWICK_CONFIG.stokeFlameRestore
  );

  if (typeof playWickStokeCrackle === 'function') {
    playWickStokeCrackle();
  }

  addFloatingFeedbackText(
    BRINEWICK_CONFIG.islandCenterX,
    BRINEWICK_CONFIG.islandCenterY - 48,
    '+32 WICK FLAME (卤油添芯)',
    '#ffd36b'
  );

  // Ember shockwave pushes back and singes nearby lantern-eels
  let repelledCount = 0;
  for (const eel of BRINEWICK_STATE.eels) {
    const d = Math.hypot(
      eel.x - BRINEWICK_CONFIG.islandCenterX,
      eel.y - BRINEWICK_CONFIG.islandCenterY
    );
    if (d <= BRINEWICK_CONFIG.stokeShockwaveRadius) {
      const nx = (eel.x - BRINEWICK_CONFIG.islandCenterX) / Math.max(1, d);
      const ny = (eel.y - BRINEWICK_CONFIG.islandCenterY) / Math.max(1, d);
      eel.x += nx * 70;
      eel.y += ny * 70;
      eel.health -= 22;
      eel.stunTimer = 1.1;
      repelledCount++;
    }
  }

  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2;
    BRINEWICK_STATE.emberParticles.push({
      x: BRINEWICK_CONFIG.islandCenterX,
      y: BRINEWICK_CONFIG.islandCenterY - 14,
      vx: Math.cos(angle) * (65 + Math.random() * 45),
      vy: Math.sin(angle) * (65 + Math.random() * 45) - 12,
      age: 0,
      maxAge: 0.75,
      size: 3.5,
      color: '#ffd36b',
    });
  }

  if (repelledCount > 0) {
    setStatusBanner(`Stoked the ritual wick! Blazing flare drove back ${repelledCount} lantern-eel(s)!`, 'amber', 3.2);
  } else {
    setStatusBanner('Stoked the ritual wick with amber brine-oil. Warmth radiates across the crown.', 'amber', 2.8);
  }
  return true;
}

function checkHighTideSweepAndWickFailure() {
  if (BRINEWICK_STATE.mode !== 'playing') return;

  // 1. Extinguished wick at night while lantern-eels are present
  if (
    BRINEWICK_STATE.isNight &&
    BRINEWICK_STATE.wickFlame <= 0 &&
    BRINEWICK_STATE.eels.length > 0
  ) {
    triggerExpeditionOutcome(
      false,
      'The ritual wick went dark during the night flood while pale lantern-eels swarmed the hearth.',
      '夜潮灭芯 · 苍灯鳗饮尽残油，潮芯洲没入暗海'
    );
    return;
  }

  // 2. Peak night high tide sweeps the player if no Stake Line was built
  const stakeCount = countBuiltStructuresByType('stake_line');
  if (
    BRINEWICK_STATE.isNight &&
    BRINEWICK_STATE.tideLevel >= 0.90 &&
    stakeCount === 0
  ) {
    const p = BRINEWICK_STATE.player;
    const distFromCenter = Math.hypot(
      p.x - BRINEWICK_CONFIG.islandCenterX,
      p.y - BRINEWICK_CONFIG.islandCenterY
    );
    if (distFromCenter > BRINEWICK_CONFIG.crownRadius * 0.56 || p.health < 45) {
      triggerExpeditionOutcome(
        false,
        'Peak high tide surged over the unguarded flats because no Stake Line was built to hold back the estuary.',
        '狂潮漫洲 · 未筑拒潮桩线，夜潮吞没盐洲'
      );
    }
  }
}

function evaluateFifthDawnOutcome() {
  const totalBuilt = BRINEWICK_STATE.structures.length;
  const hasTower = BRINEWICK_STATE.wickTowerBuilt;
  const otherStructures = totalBuilt - (hasTower ? 1 : 0);

  if (BRINEWICK_STATE.wickFlame > 0 && hasTower && otherStructures >= 1) {
    triggerExpeditionOutcome(
      true,
      'The 5th Dawn breaks over Brinewick! Your Ritual Wick-Tower still blazes above the salt estuary, and the night tide retreats before your bulwarks.',
      '五度破晓 · 潮芯长明，盐洲守成'
    );
  } else if (!hasTower) {
    triggerExpeditionOutcome(
      false,
      'The 5th Dawn arrived, but without a completed Ritual Wick-Tower the open hearth collapsed in the morning gale.',
      '未筑灯塔 · 虽至五晓，孤芯难抵晨风'
    );
  } else if (otherStructures < 1) {
    triggerExpeditionOutcome(
      false,
      'The 5th Dawn arrived, but the Wick-Tower stood alone without supporting structures to anchor the salt-islet.',
      '孤塔无援 · 缺乏晒架或桩线护持'
    );
  } else {
    triggerExpeditionOutcome(
      false,
      'The ritual wick flickered out just as the 5th Dawn approached.',
      '黎明熄芯 · 功亏一篑'
    );
  }
}
