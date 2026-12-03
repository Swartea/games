// Brinewick (潮芯洲) — Gathering Salt-Bloom, Glasswort, Wick-Oil, and Reed-Stakes

function findNearestHarvestableNode(worldX, worldY, maxDistance = BRINEWICK_CONFIG.gatherReach) {
  let bestNode = null;
  let bestDist = maxDistance;
  for (const node of BRINEWICK_STATE.resourceNodes) {
    if (node.amount <= 0) continue;
    const d = Math.hypot(node.x - worldX, node.y - worldY);
    if (d <= bestDist) {
      bestDist = d;
      bestNode = node;
    }
  }
  return bestNode;
}

function harvestResourceNode(node) {
  if (!node || node.amount <= 0) return false;
  const p = BRINEWICK_STATE.player;

  if (node.submerged && BRINEWICK_STATE.tideLevel > 0.72) {
    setStatusBanner('This outer flat node is submerged under the high tide! Wait for ebb tide or gather on higher ground.', 'danger', 3.0);
    return false;
  }

  // Outer low-tide nodes yield bonus resources when raked at low tide
  const distFromCenter = Math.hypot(
    node.x - BRINEWICK_CONFIG.islandCenterX,
    node.y - BRINEWICK_CONFIG.islandCenterY
  );
  const yieldAmount =
    distFromCenter > 390 && node.amount >= 2 && !BRINEWICK_STATE.isNight ? 2 : 1;

  node.amount = Math.max(0, node.amount - yieldAmount);
  addItemToInventory(node.type, yieldAmount);

  p.facingAngle = Math.atan2(node.y - p.y, node.x - p.x);
  p.gatherAnimTimer = 0.34;
  p.rakeSwingTimer = 0.24;
  p.rakeSwingAngle = p.facingAngle;

  const info = ITEM_CATALOG[node.type];
  if (typeof playPickupAndCraftSound === 'function') {
    playPickupAndCraftSound(node.type === 'wick_oil' ? 480 : 560);
  }

  addFloatingFeedbackText(
    node.x,
    node.y - 26,
    `+${yieldAmount} ${info.nameCn} ${info.name.toUpperCase()}`,
    info.color
  );

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    BRINEWICK_STATE.emberParticles.push({
      x: node.x,
      y: node.y,
      vx: Math.cos(a) * (28 + Math.random() * 24),
      vy: Math.sin(a) * (28 + Math.random() * 24) - 10,
      age: 0,
      maxAge: 0.48,
      size: 2.8,
      color: info.color,
    });
  }

  setStatusBanner(
    `Gathered +${yieldAmount} ${info.name} (${info.nameCn}). ${info.shortDesc}`,
    'amber',
    3.2
  );
  return true;
}

function handleContextualInteractAction() {
  const p = BRINEWICK_STATE.player;
  if (!p) return false;

  // 1. Check if near a built Drying Rack to collect or cure Glasswort Cakes
  if (tryCureGlasswortAtNearbyRack()) {
    return true;
  }

  // 2. Check if a harvestable resource node is within reach
  const node = findNearestHarvestableNode(p.x, p.y, BRINEWICK_CONFIG.gatherReach + 12);
  if (node) {
    return harvestResourceNode(node);
  }

  // 3. Check if standing near an unbuilt foundation pad
  const pad = findNearestUnbuiltPad(p.x, p.y, 92);
  if (pad) {
    BRINEWICK_STATE.selectedBlueprint = pad.blueprintId;
    return attemptBuildStructure(pad.blueprintId, pad);
  }

  // 4. Check if standing near the central Ritual Wick to stoke it
  const distToWick = Math.hypot(
    p.x - BRINEWICK_CONFIG.islandCenterX,
    p.y - BRINEWICK_CONFIG.islandCenterY
  );
  if (distToWick <= 130) {
    return stokeRitualWickWithOil();
  }

  setStatusBanner(
    'Move near a resource node (Salt-Bloom, Glasswort, Wick-Oil, Reed-Stakes) or foundation site and press E.',
    'amber',
    2.6
  );
  return false;
}

function handleWorldPointerClick(worldX, worldY) {
  const p = BRINEWICK_STATE.player;
  if (!p) return;

  // 1. If any lantern-eel is near the click or within rake reach, strike it
  for (const eel of BRINEWICK_STATE.eels) {
    const distClick = Math.hypot(eel.x - worldX, eel.y - worldY);
    const distPlayer = Math.hypot(eel.x - p.x, eel.y - p.y);
    if (distClick <= 65 || distPlayer <= BRINEWICK_CONFIG.rakeStrikeReach + 15) {
      performBrineRakeStrike(worldX, worldY);
      return;
    }
  }

  // 2. If clicking on or near a resource node within gather reach of the player
  const clickedNode = findNearestHarvestableNode(worldX, worldY, 56);
  if (clickedNode) {
    const distToPlayer = Math.hypot(clickedNode.x - p.x, clickedNode.y - p.y);
    if (distToPlayer <= BRINEWICK_CONFIG.gatherReach + 24) {
      harvestResourceNode(clickedNode);
      return;
    } else {
      setStatusBanner(`Walk closer to gather ${ITEM_CATALOG[clickedNode.type].name} (WASD + E or Click).`, 'amber', 2.4);
    }
  }

  // 3. If clicking the central Ritual Wick while nearby, stoke it
  const clickWickDist = Math.hypot(
    worldX - BRINEWICK_CONFIG.islandCenterX,
    worldY - BRINEWICK_CONFIG.islandCenterY
  );
  const playerWickDist = Math.hypot(
    p.x - BRINEWICK_CONFIG.islandCenterX,
    p.y - BRINEWICK_CONFIG.islandCenterY
  );
  if (clickWickDist <= 54 && playerWickDist <= 185) {
    stokeRitualWickWithOil();
    return;
  }

  // 4. If clicking a foundation pad while nearby, attempt to build
  const clickedPad = findNearestUnbuiltPad(worldX, worldY, 52);
  if (clickedPad && Math.hypot(clickedPad.x - p.x, clickedPad.y - p.y) <= 135) {
    BRINEWICK_STATE.selectedBlueprint = clickedPad.blueprintId;
    attemptBuildStructure(clickedPad.blueprintId, clickedPad);
    return;
  }

  // 5. Default immediate brine-rake swing toward cursor
  performBrineRakeStrike(worldX, worldY);
}
