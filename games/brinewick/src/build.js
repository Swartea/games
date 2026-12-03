// Brinewick (潮芯洲) — Building the Wick-Tower, Drying Rack, Wind-Screen, and Stake Line

function countBuiltStructuresByType(blueprintId) {
  let count = 0;
  for (const s of BRINEWICK_STATE.structures) {
    if (s.type === blueprintId) count++;
  }
  return count;
}

function findNearestUnbuiltPad(worldX, worldY, maxDistance = 120) {
  let best = null;
  let bestDist = maxDistance;
  for (const pad of BRINEWICK_STATE.buildPads) {
    if (pad.builtStructureId) continue;
    const d = Math.hypot(pad.x - worldX, pad.y - worldY);
    if (d <= bestDist) {
      bestDist = d;
      best = pad;
    }
  }
  return best;
}

function findBestBuildPadForBlueprint(blueprintId) {
  const p = BRINEWICK_STATE.player;
  let bestPad = null;
  let bestDist = Infinity;

  for (const pad of BRINEWICK_STATE.buildPads) {
    if (pad.builtStructureId) continue;
    if (pad.blueprintId !== blueprintId) continue;
    const d = Math.hypot(pad.x - p.x, pad.y - p.y);
    if (d < bestDist) {
      bestDist = d;
      bestPad = pad;
    }
  }
  return bestPad;
}

function attemptBuildStructure(blueprintId, explicitPad = null) {
  const blueprint = STRUCTURE_BLUEPRINTS[blueprintId];
  if (!blueprint) return false;

  if (blueprintId === 'wick_tower' && BRINEWICK_STATE.wickTowerBuilt) {
    setStatusBanner('The Ritual Wick-Tower is already standing at the crown of Brinewick!', 'amber', 2.8);
    return false;
  }

  if (!hasInventoryItems(blueprint.costs)) {
    setStatusBanner(
      `Need ${formatCostSummary(blueprint.costs)} to build ${blueprint.name} (${blueprint.nameCn}).`,
      'danger',
      3.5
    );
    return false;
  }

  const p = BRINEWICK_STATE.player;
  const pad = explicitPad || findBestBuildPadForBlueprint(blueprintId);

  let buildX = p.x + Math.cos(p.facingAngle) * 52;
  let buildY = p.y + Math.sin(p.facingAngle) * 52;
  let buildAngle = p.facingAngle;

  if (pad) {
    buildX = pad.x;
    buildY = pad.y;
    buildAngle = pad.angle || 0;
  } else if (blueprintId === 'wick_tower') {
    buildX = BRINEWICK_CONFIG.islandCenterX;
    buildY = BRINEWICK_CONFIG.islandCenterY;
    buildAngle = 0;
  }

  consumeInventoryItems(blueprint.costs);

  const structureId = `struct_${blueprintId}_${BRINEWICK_STATE.structures.length + 1}`;
  const newStructure = {
    id: structureId,
    type: blueprintId,
    name: blueprint.name,
    nameCn: blueprint.nameCn,
    x: buildX,
    y: buildY,
    angle: buildAngle,
    health: blueprint.maxHealth,
    maxHealth: blueprint.maxHealth,
    cureTimer: 0,
    readyCakes: blueprintId === 'drying_rack' ? 1 : 0,
  };

  BRINEWICK_STATE.structures.push(newStructure);
  if (pad) {
    pad.builtStructureId = structureId;
  }

  if (blueprintId === 'wick_tower') {
    BRINEWICK_STATE.wickTowerBuilt = true;
    BRINEWICK_STATE.wickFlame = Math.min(
      BRINEWICK_CONFIG.wickMaxFlame,
      BRINEWICK_STATE.wickFlame + 25
    );
  }

  if (blueprintId === 'drying_rack') {
    // Immediately grant 1 starter cured Glasswort Cake on completing a rack
    addItemToInventory('glasswort_cake', 1);
  }

  // Update dry land radius immediately if a Stake Line was driven
  BRINEWICK_STATE.waterRadius = computeDryLandRadius(BRINEWICK_STATE.tideLevel);

  if (typeof playPickupAndCraftSound === 'function') {
    playPickupAndCraftSound(640);
  }

  addFloatingFeedbackText(
    buildX,
    buildY - 38,
    `BUILT ${blueprint.nameCn} ${blueprint.name.toUpperCase()}!`,
    '#ffd36b'
  );

  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    BRINEWICK_STATE.emberParticles.push({
      x: buildX,
      y: buildY - 10,
      vx: Math.cos(a) * 55,
      vy: Math.sin(a) * 55 - 14,
      age: 0,
      maxAge: 0.65,
      size: 3.2,
      color: '#ffd36b',
    });
  }

  setStatusBanner(
    `Constructed ${blueprint.name} (${blueprint.nameCn})! ${blueprint.summary}`,
    'amber',
    4.2
  );
  return true;
}

function updateDryingRacksCuring(dt) {
  const inv = BRINEWICK_STATE.inventory;
  if (!inv) return;

  for (const s of BRINEWICK_STATE.structures) {
    if (s.type !== 'drying_rack') continue;
    s.cureTimer += dt;

    // Every 8.5 seconds a built Drying Rack cures raw Glasswort (or marsh sea-kelp) into a Glasswort Cake
    if (s.cureTimer >= 8.5) {
      s.cureTimer = 0;
      if ((inv.glasswort || 0) >= 1) {
        inv.glasswort -= 1;
        inv.glasswort_cake = (inv.glasswort_cake || 0) + 1;
        addFloatingFeedbackText(
          s.x,
          s.y - 34,
          '+1 海蓬干饼 CURED CAKE (Slot 5)',
          '#74e6c5'
        );
      } else if (s.readyCakes < 2) {
        s.readyCakes += 1;
      }
    }
  }
}

function tryCureGlasswortAtNearbyRack() {
  const p = BRINEWICK_STATE.player;
  const inv = BRINEWICK_STATE.inventory;
  if (!p || !inv) return false;

  for (const s of BRINEWICK_STATE.structures) {
    if (s.type !== 'drying_rack') continue;
    const d = Math.hypot(s.x - p.x, s.y - p.y);
    if (d <= 96) {
      if ((inv.glasswort || 0) >= 1) {
        inv.glasswort -= 1;
        inv.glasswort_cake = (inv.glasswort_cake || 0) + 1;
        if (typeof playPickupAndCraftSound === 'function') {
          playPickupAndCraftSound(540);
        }
        addFloatingFeedbackText(s.x, s.y - 36, '+1 海蓬干饼 GLASSWORT CAKE', '#74e6c5');
        setStatusBanner('Salt-cured raw Glasswort on the Drying Rack into a nourishing Glasswort Cake (Key 5 to eat)!', 'amber', 3.4);
        return true;
      }
      if (s.readyCakes > 0) {
        s.readyCakes -= 1;
        inv.glasswort_cake = (inv.glasswort_cake || 0) + 1;
        if (typeof playPickupAndCraftSound === 'function') {
          playPickupAndCraftSound(540);
        }
        addFloatingFeedbackText(s.x, s.y - 36, '+1 海蓬干饼 COLLECTED CAKE', '#74e6c5');
        setStatusBanner('Collected a sun-dried Glasswort Cake from the Drying Rack (Press 5 to eat)!', 'amber', 3.2);
        return true;
      }
    }
  }
  return false;
}
