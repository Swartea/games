// Brinewick (潮芯洲) — 6-Slot Inventory Management and Consumable Actions

const INVENTORY_SLOT_ORDER = [
  'salt_bloom',
  'glasswort',
  'wick_oil',
  'reed_stakes',
  'glasswort_cake',
  'salt_ward',
];

function createStartingInventory() {
  return {
    salt_bloom: 2,
    glasswort: 2,
    wick_oil: 2,
    reed_stakes: 3,
    glasswort_cake: 1,
    salt_ward: 1,
  };
}

function addItemToInventory(itemId, amount = 1) {
  if (!BRINEWICK_STATE.inventory) return;
  BRINEWICK_STATE.inventory[itemId] = Math.max(
    0,
    (BRINEWICK_STATE.inventory[itemId] || 0) + amount
  );
}

function hasInventoryItems(costMap) {
  const inv = BRINEWICK_STATE.inventory;
  if (!inv) return false;
  for (const [itemId, needed] of Object.entries(costMap)) {
    if ((inv[itemId] || 0) < needed) {
      return false;
    }
  }
  return true;
}

function consumeInventoryItems(costMap) {
  if (!hasInventoryItems(costMap)) return false;
  const inv = BRINEWICK_STATE.inventory;
  for (const [itemId, needed] of Object.entries(costMap)) {
    inv[itemId] -= needed;
  }
  return true;
}

function formatCostSummary(costMap) {
  const parts = [];
  for (const [itemId, needed] of Object.entries(costMap)) {
    const info = ITEM_CATALOG[itemId];
    parts.push(`${needed} ${info ? info.name : itemId}`);
  }
  return parts.join(', ');
}

function useInventorySlotItem(slotIndex) {
  const itemId = INVENTORY_SLOT_ORDER[slotIndex];
  if (!itemId) return false;
  const inv = BRINEWICK_STATE.inventory;
  const p = BRINEWICK_STATE.player;
  const count = inv[itemId] || 0;

  if (count <= 0) {
    const info = ITEM_CATALOG[itemId];
    setStatusBanner(`Slot ${slotIndex + 1} (${info.name} ${info.nameCn}) is empty.`, 'amber', 2.4);
    return false;
  }

  if (itemId === 'glasswort_cake') {
    inv.glasswort_cake -= 1;
    p.hunger = Math.min(BRINEWICK_CONFIG.playerMaxHunger, p.hunger + 38);
    p.health = Math.min(BRINEWICK_CONFIG.playerMaxHealth, p.health + 10);
    if (typeof playPickupAndCraftSound === 'function') {
      playPickupAndCraftSound(520);
    }
    addFloatingFeedbackText(p.x, p.y - 38, '+38 HUNGER / +10 HP (食海蓬干饼)', '#74e6c5');
    setStatusBanner('Ate a salt-cured Glasswort Cake. Hunger and warmth restored!', 'amber', 3.0);
    return true;
  }

  if (itemId === 'glasswort') {
    // If standing near a Drying Rack, cure it into a Glasswort Cake! Otherwise eat raw for +12 Hunger
    if (tryCureGlasswortAtNearbyRack()) {
      return true;
    }
    inv.glasswort -= 1;
    p.hunger = Math.min(BRINEWICK_CONFIG.playerMaxHunger, p.hunger + 12);
    if (typeof playPickupAndCraftSound === 'function') {
      playPickupAndCraftSound(410);
    }
    addFloatingFeedbackText(p.x, p.y - 34, '+12 HUNGER (Raw Glasswort)', '#79a868');
    setStatusBanner('Chewed raw Glasswort (+12 Hunger). Cure on a Drying Rack (X) for +38 Hunger cakes!', 'amber', 3.2);
    return true;
  }

  if (itemId === 'wick_oil') {
    return stokeRitualWickWithOil();
  }

  if (itemId === 'salt_ward') {
    inv.salt_ward -= 1;
    BRINEWICK_STATE.wickFlame = Math.min(
      BRINEWICK_CONFIG.wickMaxFlame,
      BRINEWICK_STATE.wickFlame + 18
    );
    let hitCount = 0;
    for (let i = BRINEWICK_STATE.eels.length - 1; i >= 0; i--) {
      const eel = BRINEWICK_STATE.eels[i];
      const d = Math.hypot(eel.x - p.x, eel.y - p.y);
      if (d <= 240) {
        eel.health -= 48;
        eel.stunTimer = 1.4;
        hitCount++;
        if (eel.health <= 0) {
          BRINEWICK_STATE.eels.splice(i, 1);
          addItemToInventory('wick_oil', 1);
        }
      }
    }
    if (typeof playWickStokeCrackle === 'function') {
      playWickStokeCrackle();
    }
    addFloatingFeedbackText(p.x, p.y - 42, 'SALT-TORCH WARD FLARE! (盐火驱鳗)', '#ffd36b');
    setStatusBanner(
      `Unleashed a Salt-Torch Ward! Boosted the wick and seared ${hitCount} nearby lantern-eel(s)!`,
      'amber',
      3.4
    );
    return true;
  }

  if (itemId === 'salt_bloom') {
    // Cast a quick salt-flare if eels are close, or craft a Salt-Torch Ward if player has Wick-Oil
    if ((inv.wick_oil || 0) >= 1 && (inv.salt_bloom || 0) >= 2 && BRINEWICK_STATE.eels.length === 0) {
      inv.salt_bloom -= 1;
      inv.wick_oil -= 1;
      inv.salt_ward = (inv.salt_ward || 0) + 1;
      if (typeof playPickupAndCraftSound === 'function') {
        playPickupAndCraftSound(600);
      }
      addFloatingFeedbackText(p.x, p.y - 36, '+1 盐火符 SALT-TORCH WARD', '#ffd36b');
      setStatusBanner('Bound Salt-Bloom and Wick-Oil into a blazing Salt-Torch Ward (Slot 6)!', 'amber', 3.0);
      return true;
    }
    // Otherwise scatter stinging salt at adjacent eels
    let stung = 0;
    for (const eel of BRINEWICK_STATE.eels) {
      if (Math.hypot(eel.x - p.x, eel.y - p.y) <= 155) {
        eel.health -= 24;
        eel.stunTimer = 1.0;
        stung++;
      }
    }
    if (stung > 0) {
      inv.salt_bloom -= 1;
      addFloatingFeedbackText(p.x, p.y - 36, 'SALT FLARE STUN!', '#f5f0e6');
      setStatusBanner(`Cast stinging Salt-Bloom crystals to stun ${stung} lantern-eel(s)!`, 'amber', 2.8);
      return true;
    }
  }

  const info = ITEM_CATALOG[itemId];
  setStatusBanner(`${info.name} (${info.nameCn}): ${info.shortDesc}`, 'amber', 3.4);
  return true;
}
