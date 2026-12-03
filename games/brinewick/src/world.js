// Brinewick (潮芯洲) — Tidal Estuary World Generation, Foundation Pads, and Resource Nodes

function generateBrinewickEstuaryWorld() {
  const cx = BRINEWICK_CONFIG.islandCenterX;
  const cy = BRINEWICK_CONFIG.islandCenterY;

  BRINEWICK_STATE.structures = [];
  BRINEWICK_STATE.wickTowerBuilt = false;
  BRINEWICK_STATE.eels = [];
  BRINEWICK_STATE.floatingTexts = [];
  BRINEWICK_STATE.ripples = [];
  BRINEWICK_STATE.emberParticles = [];

  // Strategic foundation pads around the islet so the player can either press Z/X/C/V or walk up & press E
  BRINEWICK_STATE.buildPads = [
    {
      id: 'pad_tower_center',
      blueprintId: 'wick_tower',
      x: cx,
      y: cy,
      angle: 0,
      label: 'Ritual Wick-Tower Hearth (Z)',
      builtStructureId: null,
    },
    {
      id: 'pad_rack_west',
      blueprintId: 'drying_rack',
      x: cx - 155,
      y: cy - 68,
      angle: 0,
      label: 'West Drying Rack Site (X)',
      builtStructureId: null,
    },
    {
      id: 'pad_rack_east',
      blueprintId: 'drying_rack',
      x: cx + 162,
      y: cy + 56,
      angle: 0,
      label: 'East Drying Rack Site (X)',
      builtStructureId: null,
    },
    {
      id: 'pad_screen_north',
      blueprintId: 'wind_screen',
      x: cx - 18,
      y: cy - 178,
      angle: 0,
      label: 'North Wind-Screen Site (C)',
      builtStructureId: null,
    },
    {
      id: 'pad_screen_south',
      blueprintId: 'wind_screen',
      x: cx + 22,
      y: cy + 178,
      angle: 0,
      label: 'South Wind-Screen Site (C)',
      builtStructureId: null,
    },
    {
      id: 'pad_screen_east',
      blueprintId: 'wind_screen',
      x: cx + 205,
      y: cy - 65,
      angle: Math.PI * 0.5,
      label: 'East Wind-Screen Site (C)',
      builtStructureId: null,
    },
    {
      id: 'pad_stake_nw',
      blueprintId: 'stake_line',
      x: cx - 235,
      y: cy + 135,
      angle: -0.55,
      label: 'Southwest Stake Line Palisade (V)',
      builtStructureId: null,
    },
    {
      id: 'pad_stake_se',
      blueprintId: 'stake_line',
      x: cx + 245,
      y: cy + 145,
      angle: 0.55,
      label: 'Southeast Stake Line Palisade (V)',
      builtStructureId: null,
    },
    {
      id: 'pad_stake_ne',
      blueprintId: 'stake_line',
      x: cx - 235,
      y: cy - 165,
      angle: 0.55,
      label: 'Northwest Stake Line Palisade (V)',
      builtStructureId: null,
    },
  ];

  // Resource nodes across inner terrace, mid-marsh, and outer low-tide flats
  const presetNodes = [
    // Close inner-terrace starter nodes (visible right inside initial camera frame)
    { type: 'salt_bloom', x: cx - 195, y: cy + 28, amount: 3, maxAmount: 3 },
    { type: 'glasswort', x: cx + 135, y: cy - 122, amount: 3, maxAmount: 3 },
    { type: 'wick_oil', x: cx - 115, y: cy + 132, amount: 3, maxAmount: 3 },
    { type: 'reed_stakes', x: cx + 195, y: cy - 18, amount: 3, maxAmount: 3 },
    { type: 'salt_bloom', x: cx + 95, y: cy + 148, amount: 3, maxAmount: 3 },
    { type: 'reed_stakes', x: cx - 150, y: cy - 155, amount: 3, maxAmount: 3 },

    // Mid-terrace ring
    { type: 'salt_bloom', x: cx - 320, y: cy - 45, amount: 3, maxAmount: 3 },
    { type: 'wick_oil', x: cx + 310, y: cy - 110, amount: 3, maxAmount: 3 },
    { type: 'glasswort', x: cx - 285, y: cy + 195, amount: 3, maxAmount: 3 },
    { type: 'reed_stakes', x: cx + 295, y: cy + 205, amount: 4, maxAmount: 4 },
    { type: 'wick_oil', x: cx - 60, y: cy - 295, amount: 3, maxAmount: 3 },
    { type: 'glasswort', x: cx + 70, y: cy + 295, amount: 3, maxAmount: 3 },
    { type: 'reed_stakes', x: cx - 340, y: cy - 190, amount: 4, maxAmount: 4 },
    { type: 'salt_bloom', x: cx + 345, y: cy + 45, amount: 3, maxAmount: 3 },

    // Outer low-tide brine flats (richest yields, submerged when tide rises!)
    { type: 'salt_bloom', x: cx - 470, y: cy + 60, amount: 4, maxAmount: 4 },
    { type: 'wick_oil', x: cx - 430, y: cy - 210, amount: 4, maxAmount: 4 },
    { type: 'wick_oil', x: cx + 460, y: cy - 170, amount: 4, maxAmount: 4 },
    { type: 'salt_bloom', x: cx + 485, y: cy + 130, amount: 4, maxAmount: 4 },
    { type: 'glasswort', x: cx - 190, y: cy + 410, amount: 4, maxAmount: 4 },
    { type: 'reed_stakes', x: cx + 210, y: cy - 395, amount: 4, maxAmount: 4 },
    { type: 'wick_oil', x: cx + 25, y: cy + 445, amount: 4, maxAmount: 4 },
    { type: 'salt_bloom', x: cx - 35, y: cy - 440, amount: 4, maxAmount: 4 },
  ];

  BRINEWICK_STATE.resourceNodes = presetNodes.map((n, idx) => ({
    id: `node_${idx}`,
    type: n.type,
    x: n.x,
    y: n.y,
    amount: n.amount,
    maxAmount: n.maxAmount,
    harvestProgress: 0,
    pulsePhase: idx * 0.85,
    submerged: false,
  }));
}

function respawnTidalFlatResources() {
  for (const node of BRINEWICK_STATE.resourceNodes) {
    if (node.amount < node.maxAmount) {
      node.amount = Math.min(node.maxAmount, node.amount + 2);
    }
  }
}

function updateEstuaryWorldNodesAndEffects(dt) {
  const cx = BRINEWICK_CONFIG.islandCenterX;
  const cy = BRINEWICK_CONFIG.islandCenterY;

  for (const node of BRINEWICK_STATE.resourceNodes) {
    node.pulsePhase += dt * 2.2;
    const dist = Math.hypot(node.x - cx, node.y - cy);
    node.submerged = dist > BRINEWICK_STATE.waterRadius + 14;
  }

  // Update Drying Racks curing raw Glasswort into Glasswort Cakes
  updateDryingRacksCuring(dt);

  // Update floating feedback toasts
  for (let i = BRINEWICK_STATE.floatingTexts.length - 1; i >= 0; i--) {
    const item = BRINEWICK_STATE.floatingTexts[i];
    item.age += dt;
    item.y -= 26 * dt;
    if (item.age >= item.duration) {
      BRINEWICK_STATE.floatingTexts.splice(i, 1);
    }
  }

  // Update water ripples
  for (let i = BRINEWICK_STATE.ripples.length - 1; i >= 0; i--) {
    const r = BRINEWICK_STATE.ripples[i];
    r.age += dt;
    r.radius += r.speed * dt;
    if (r.age >= r.maxAge) {
      BRINEWICK_STATE.ripples.splice(i, 1);
    }
  }

  // Update ember particles
  for (let i = BRINEWICK_STATE.emberParticles.length - 1; i >= 0; i--) {
    const p = BRINEWICK_STATE.emberParticles[i];
    p.age += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.age >= p.maxAge) {
      BRINEWICK_STATE.emberParticles.splice(i, 1);
    }
  }

  // Update status banner timer
  if (BRINEWICK_STATE.statusBanner.timer > 0) {
    BRINEWICK_STATE.statusBanner.timer = Math.max(0, BRINEWICK_STATE.statusBanner.timer - dt);
  }
}
