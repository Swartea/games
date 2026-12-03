// Brinewick (潮芯洲) — Wick-Tender Player Movement, Vitals, and Brine-Rake Combat

function createWickTenderPlayer() {
  return {
    x: BRINEWICK_CONFIG.islandCenterX - 78,
    y: BRINEWICK_CONFIG.islandCenterY + 54,
    vx: 0,
    vy: 0,
    facingAngle: -0.35,
    health: 94,
    hunger: 88,
    rakeCooldown: 0,
    rakeSwingTimer: 0,
    rakeSwingAngle: 0,
    gatherAnimTimer: 0,
    stepTimer: 0,
    coatSway: 0,
    inDeepWater: false,
    nearLitWick: true,
    hurtFlashTimer: 0,
    drownWarnCooldown: 0,
  };
}

function updateWickTenderPlayer(dt) {
  const p = BRINEWICK_STATE.player;
  if (!p) return;

  const move = readMovementInputVector();
  const distFromCenter = Math.hypot(
    p.x - BRINEWICK_CONFIG.islandCenterX,
    p.y - BRINEWICK_CONFIG.islandCenterY
  );

  p.inDeepWater = distFromCenter > BRINEWICK_STATE.waterRadius + 8;
  const haloRadius = BRINEWICK_STATE.wickTowerBuilt ? 250 : 175;
  p.nearLitWick =
    BRINEWICK_STATE.wickFlame > 5 && distFromCenter <= haloRadius;

  const speed =
    BRINEWICK_CONFIG.playerMoveSpeed *
    (p.inDeepWater ? BRINEWICK_CONFIG.playerWaterSlowFactor : 1.0);

  p.vx = move.dx * speed;
  p.vy = move.dy * speed;

  const margin = 120;
  p.x = Math.max(
    margin,
    Math.min(BRINEWICK_CONFIG.worldWidth - margin, p.x + p.vx * dt)
  );
  p.y = Math.max(
    margin,
    Math.min(BRINEWICK_CONFIG.worldHeight - margin, p.y + p.vy * dt)
  );

  // Aim toward mouse cursor or movement direction
  const aimDx = INPUT_STATE.mouseWorldX - p.x;
  const aimDy = INPUT_STATE.mouseWorldY - p.y;
  if (Math.hypot(aimDx, aimDy) > 12) {
    p.facingAngle = Math.atan2(aimDy, aimDx);
  } else if (move.dx !== 0 || move.dy !== 0) {
    p.facingAngle = Math.atan2(move.dy, move.dx);
  }

  // Footsteps and water ripples
  const isMoving = Math.hypot(p.vx, p.vy) > 15;
  if (isMoving) {
    p.coatSway += dt * 9.5;
    p.stepTimer -= dt;
    if (p.stepTimer <= 0) {
      p.stepTimer = p.inDeepWater ? 0.42 : 0.31;
      if (typeof playWetSaltFootstep === 'function') {
        playWetSaltFootstep(p.inDeepWater);
      }
      BRINEWICK_STATE.ripples.push({
        x: p.x,
        y: p.y + 12,
        radius: 5,
        speed: p.inDeepWater ? 34 : 20,
        age: 0,
        maxAge: p.inDeepWater ? 0.75 : 0.45,
        color: p.inDeepWater ? 'rgba(116, 230, 197, 0.45)' : 'rgba(245, 240, 230, 0.28)',
      });
    }
  }

  // Timers
  if (p.rakeCooldown > 0) p.rakeCooldown = Math.max(0, p.rakeCooldown - dt);
  if (p.rakeSwingTimer > 0) p.rakeSwingTimer = Math.max(0, p.rakeSwingTimer - dt);
  if (p.gatherAnimTimer > 0) p.gatherAnimTimer = Math.max(0, p.gatherAnimTimer - dt);
  if (p.hurtFlashTimer > 0) p.hurtFlashTimer = Math.max(0, p.hurtFlashTimer - dt);
  if (p.drownWarnCooldown > 0) p.drownWarnCooldown = Math.max(0, p.drownWarnCooldown - dt);

  // Hunger falls steadily unless player eats dried Glasswort Cakes
  const hungerDecayRate = isMoving ? 1.38 : 1.05;
  p.hunger = Math.max(0, p.hunger - hungerDecayRate * dt);

  // Health recovery near a lit ritual wick
  if (p.nearLitWick && !p.inDeepWater && p.hunger > 15) {
    const regenRate = BRINEWICK_STATE.wickTowerBuilt ? 5.2 : 3.6;
    p.health = Math.min(BRINEWICK_CONFIG.playerMaxHealth, p.health + regenRate * dt);
  }

  // Deep tide water danger when beyond dry land / unguarded by Stake Line
  if (p.inDeepWater) {
    const stakeCount = countBuiltStructuresByType('stake_line');
    const drownDamage = stakeCount > 0 ? 4.2 : 9.8;
    p.health = Math.max(0, p.health - drownDamage * dt);
    p.hurtFlashTimer = Math.max(p.hurtFlashTimer, 0.15);

    if (p.drownWarnCooldown <= 0) {
      p.drownWarnCooldown = 2.6;
      addFloatingFeedbackText(p.x, p.y - 36, 'DEEP TIDE CHILL! (-HP)', '#d94b38');
      setStatusBanner(
        stakeCount === 0
          ? 'Deep tide water drains your health! Retreat to the crown and build a Stake Line (V)!'
          : 'You are wading beyond the Stake Line into deep estuary water! Return to dry ground!',
        'danger',
        3.0
      );
    }
  }

  // Check Health & Hunger lose conditions
  if (p.health <= 0) {
    triggerExpeditionOutcome(
      false,
      p.inDeepWater
        ? 'You succumbed to the freezing estuary floodwaters beyond the islet perimeter.'
        : 'You fell to the cold jaws of the night lantern-eels while defending the wick.',
      p.inDeepWater ? '溺没寒潮 · 体力耗尽于深水' : '鳗噬殒命 · 护芯力竭而亡'
    );
    return;
  }

  if (p.hunger <= 0) {
    triggerExpeditionOutcome(
      false,
      'Starvation claimed the last wick-tender. Build a Drying Rack (X) to cure Glasswort Cakes for food.',
      '饥馑绝粮 · 未晒海蓬干饼充饥'
    );
    return;
  }

  // Smooth camera tracking pulled back so eels and tide are clearly visible before arrival
  const cam = BRINEWICK_STATE.camera;
  const targetCamX = p.x * 0.55 + BRINEWICK_CONFIG.islandCenterX * 0.45;
  const targetCamY = p.y * 0.55 + BRINEWICK_CONFIG.islandCenterY * 0.45;
  cam.x += (targetCamX - cam.x) * Math.min(1, dt * 6.5);
  cam.y += (targetCamY - cam.y) * Math.min(1, dt * 6.5);

  if (cam.shakeTimer > 0) {
    cam.shakeTimer = Math.max(0, cam.shakeTimer - dt);
  }
}

function performBrineRakeStrike(targetWorldX, targetWorldY) {
  const p = BRINEWICK_STATE.player;
  if (!p || p.rakeCooldown > 0) return false;

  const angle = Math.atan2(targetWorldY - p.y, targetWorldX - p.x);
  p.facingAngle = angle;
  p.rakeCooldown = BRINEWICK_CONFIG.rakeCooldownSeconds;
  p.rakeSwingTimer = 0.26;
  p.rakeSwingAngle = angle;

  let hitAnyEel = false;
  for (let i = BRINEWICK_STATE.eels.length - 1; i >= 0; i--) {
    const eel = BRINEWICK_STATE.eels[i];
    const dx = eel.x - p.x;
    const dy = eel.y - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= BRINEWICK_CONFIG.rakeStrikeReach + 18) {
      eel.health -= BRINEWICK_CONFIG.rakeStrikeDamage;
      eel.stunTimer = 0.7;
      const nx = dx / Math.max(1, dist);
      const ny = dy / Math.max(1, dist);
      eel.x += nx * 46;
      eel.y += ny * 46;
      hitAnyEel = true;

      addFloatingFeedbackText(eel.x, eel.y - 22, `-${BRINEWICK_CONFIG.rakeStrikeDamage} RAKE STRIKE!`, '#74e6c5');

      if (eel.health <= 0) {
        BRINEWICK_STATE.eels.splice(i, 1);
        // Slain lantern-eel drops a drop of Wick-Oil
        addItemToInventory('wick_oil', 1);
        addFloatingFeedbackText(eel.x, eel.y - 40, '+1 卤芯油 WICK-OIL', '#ffd36b');
      }
    }
  }

  if (hitAnyEel && typeof playEelStrikeChime === 'function') {
    playEelStrikeChime();
  }
  return hitAnyEel;
}
