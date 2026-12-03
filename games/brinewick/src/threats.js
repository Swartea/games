// Brinewick (潮芯洲) — Night Threats: Pale Lantern-Eels (苍灯鳗) and Rising Tide

let eelSpawnCooldown = 2.0;

function spawnNightLanternEel(customAngle = null, customDist = null) {
  const cx = BRINEWICK_CONFIG.islandCenterX;
  const cy = BRINEWICK_CONFIG.islandCenterY;
  const rng = BRINEWICK_STATE.rng;

  const angle = customAngle !== null ? customAngle : rng() * Math.PI * 2;
  const spawnDist =
    customDist !== null
      ? customDist
      : Math.max(BRINEWICK_STATE.waterRadius + 45, 360 + rng() * 140);

  const x = cx + Math.cos(angle) * spawnDist;
  const y = cy + Math.sin(angle) * spawnDist;

  const eel = {
    id: `eel_${Date.now()}_${Math.floor(rng() * 10000)}`,
    x,
    y,
    vx: 0,
    vy: 0,
    angle: angle + Math.PI,
    speed: 74 + Math.min(28, BRINEWICK_STATE.dayNumber * 6),
    health: 56,
    maxHealth: 56,
    swimPhase: rng() * Math.PI * 2,
    biteCooldown: 0.4,
    sipCooldown: 0.5,
    stunTimer: 0,
    slowedByScreen: false,
  };

  BRINEWICK_STATE.eels.push(eel);
  return eel;
}

function updateLanternEelsAndThreats(dt) {
  const cx = BRINEWICK_CONFIG.islandCenterX;
  const cy = BRINEWICK_CONFIG.islandCenterY;
  const p = BRINEWICK_STATE.player;

  // Spawn lantern-eels during night high tide and late dusk approach
  const shouldSpawnEels =
    BRINEWICK_STATE.isNight || BRINEWICK_STATE.dayProgress > 0.62;

  if (shouldSpawnEels) {
    eelSpawnCooldown -= dt;
    const maxActiveEels = Math.min(7, 3 + BRINEWICK_STATE.dayNumber);
    if (eelSpawnCooldown <= 0 && BRINEWICK_STATE.eels.length < maxActiveEels) {
      spawnNightLanternEel();
      eelSpawnCooldown = Math.max(2.6, 5.2 - BRINEWICK_STATE.dayNumber * 0.45);
    }
  } else {
    eelSpawnCooldown = 1.5;
  }

  for (let i = BRINEWICK_STATE.eels.length - 1; i >= 0; i--) {
    const eel = BRINEWICK_STATE.eels[i];
    eel.swimPhase += dt * 7.2;
    if (eel.biteCooldown > 0) eel.biteCooldown = Math.max(0, eel.biteCooldown - dt);
    if (eel.sipCooldown > 0) eel.sipCooldown = Math.max(0, eel.sipCooldown - dt);

    if (eel.stunTimer > 0) {
      eel.stunTimer = Math.max(0, eel.stunTimer - dt);
      continue;
    }

    // By broad daylight, remaining eels retreat outward into the deep estuary
    if (!shouldSpawnEels && BRINEWICK_STATE.dayProgress > 0.11 && BRINEWICK_STATE.dayProgress < 0.55) {
      const outAngle = Math.atan2(eel.y - cy, eel.x - cx);
      eel.angle = outAngle;
      eel.x += Math.cos(outAngle) * eel.speed * 1.35 * dt;
      eel.y += Math.sin(outAngle) * eel.speed * 1.35 * dt;
      if (Math.hypot(eel.x - cx, eel.y - cy) > 680) {
        BRINEWICK_STATE.eels.splice(i, 1);
      }
      continue;
    }

    // Target either the player (if player intercepts nearby) or the central Ritual Wick-Tower
    const distToPlayer = Math.hypot(p.x - eel.x, p.y - eel.y);
    const targetX = distToPlayer < 135 ? p.x : cx;
    const targetY = distToPlayer < 135 ? p.y : cy;

    const desiredAngle = Math.atan2(targetY - eel.y, targetX - eel.x);
    const waveOffset = Math.sin(eel.swimPhase) * 0.36;
    eel.angle = desiredAngle + waveOffset;

    // Check Wind-Screen interception: folk-woven screens slow lantern-eels by 75% and deflect them
    eel.slowedByScreen = false;
    for (const s of BRINEWICK_STATE.structures) {
      if (s.type !== 'wind_screen') continue;
      const distScreen = Math.hypot(eel.x - s.x, eel.y - s.y);
      if (distScreen < 68) {
        eel.slowedByScreen = true;
        const pushAngle = Math.atan2(eel.y - s.y, eel.x - s.x);
        eel.x += Math.cos(pushAngle) * 26 * dt;
        eel.y += Math.sin(pushAngle) * 26 * dt;
        break;
      }
    }

    const effectiveSpeed = eel.slowedByScreen ? eel.speed * 0.25 : eel.speed;
    eel.vx = Math.cos(eel.angle) * effectiveSpeed;
    eel.vy = Math.sin(eel.angle) * effectiveSpeed;
    eel.x += eel.vx * dt;
    eel.y += eel.vy * dt;

    // Check if eel nips the player
    if (distToPlayer <= 34 && eel.biteCooldown <= 0) {
      eel.biteCooldown = 1.45;
      p.health = Math.max(0, p.health - 11);
      p.hurtFlashTimer = 0.35;
      triggerCameraShake(6, 0.22);
      if (typeof playEelSipWarningChime === 'function') {
        playEelSipWarningChime();
      }
      addFloatingFeedbackText(p.x, p.y - 34, '-11 EEL NIP! (苍灯鳗噬)', '#d94b38');
    }

    // Check if eel reaches the central Ritual Wick to drink the wick-oil
    const distToWick = Math.hypot(eel.x - cx, eel.y - cy);
    if (distToWick <= 44 && eel.sipCooldown <= 0) {
      eel.sipCooldown = 1.65;
      const drain = BRINEWICK_STATE.wickTowerBuilt ? 4.2 : 6.5;
      BRINEWICK_STATE.wickFlame = Math.max(0, BRINEWICK_STATE.wickFlame - drain);
      triggerCameraShake(4, 0.18);
      if (typeof playEelSipWarningChime === 'function') {
        playEelSipWarningChime();
      }
      addFloatingFeedbackText(
        cx,
        cy - 44,
        `-${Math.round(drain)} WICK OIL DRUNK! (鳗饮灯油)`,
        '#88ffe2'
      );
      // Recoil outward slightly after drinking
      const recoilAngle = Math.atan2(eel.y - cy, eel.x - cx);
      eel.x += Math.cos(recoilAngle) * 38;
      eel.y += Math.sin(recoilAngle) * 38;
    }
  }
}
