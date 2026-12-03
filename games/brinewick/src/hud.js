// Brinewick (潮芯洲) — Ink-and-Mineral Folk HUD, Vitals Readouts, Tide Dial, and 6-Slot Inventory

const HUD_LAYOUT = {
  vitalsBox: { x: 18, y: 14, w: 396, h: 162 },
  clockBox: { x: 432, y: 14, w: 416, h: 98 },
  buildBox: { x: 866, y: 14, w: 396, h: 162 },
  inventoryBox: { x: 280, y: 594, w: 720, h: 112 },
  stokeBtn: { x: 24, y: 618, w: 234, h: 74 },
  pauseBtn: { x: 1022, y: 618, w: 234, h: 74 },
};

function drawFolkCartouche(ctx, x, y, w, h, borderColor = '#e08a2b', fillAlpha = 0.92) {
  ctx.save();
  ctx.fillStyle = `rgba(13, 23, 38, ${fillAlpha})`;
  ctx.fillRect(x, y, w, h);

  // Inner oxblood folk frame
  ctx.strokeStyle = 'rgba(158, 44, 34, 0.78)';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);

  // Outer mineral amber frame
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);

  // Folk textile chevron/stitch marks along top and bottom borders
  ctx.strokeStyle = 'rgba(245, 240, 230, 0.35)';
  ctx.lineWidth = 1.4;
  const step = 18;
  for (let sx = x + 16; sx < x + w - 18; sx += step) {
    ctx.beginPath();
    ctx.moveTo(sx, y + 4);
    ctx.lineTo(sx + 5, y + 9);
    ctx.lineTo(sx + 10, y + 4);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(sx, y + h - 4);
    ctx.lineTo(sx + 5, y + h - 9);
    ctx.lineTo(sx + 10, y + h - 4);
    ctx.stroke();
  }

  // Corner brass studs
  const corners = [
    [x + 6, y + 6],
    [x + w - 6, y + 6],
    [x + 6, y + h - 6],
    [x + w - 6, y + h - 6],
  ];
  ctx.fillStyle = '#ffd36b';
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawLargeVitalBar(ctx, x, y, w, h, label, valueText, ratio, fillColor, accentColor) {
  const clamped = Math.max(0, Math.min(1, ratio));
  ctx.save();

  // Track background
  ctx.fillStyle = '#09111c';
  ctx.fillRect(x, y, w, h);

  // Filled mineral bar
  const fillW = Math.round((w - 4) * clamped);
  if (fillW > 0) {
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, fillColor);
    grad.addColorStop(1, accentColor);
    ctx.fillStyle = grad;
    ctx.fillRect(x + 2, y + 2, fillW, h - 4);
  }

  // Tick marks at 25%, 50%, 75%
  ctx.strokeStyle = 'rgba(245, 240, 230, 0.22)';
  ctx.lineWidth = 1;
  for (let i = 1; i <= 3; i++) {
    const tx = x + (w * i) / 4;
    ctx.beginPath();
    ctx.moveTo(tx, y + 2);
    ctx.lineTo(tx, y + h - 2);
    ctx.stroke();
  }

  // Crisp border
  ctx.strokeStyle = 'rgba(245, 240, 230, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, w, h);

  // Bold high-contrast label & numeric readout (readable even when screenshot is shrunk)
  ctx.font = 'bold 14px Georgia, "Noto Serif SC", serif';
  ctx.fillStyle = '#070e17';
  ctx.fillText(label, x + 9, y + h - 6);
  ctx.fillStyle = '#f5f0e6';
  ctx.fillText(label, x + 8, y + h - 7);

  ctx.textAlign = 'right';
  ctx.font = 'bold 15px monospace';
  ctx.fillStyle = '#070e17';
  ctx.fillText(valueText, x + w - 7, y + h - 6);
  ctx.fillStyle = '#fff6d6';
  ctx.fillText(valueText, x + w - 8, y + h - 7);

  ctx.restore();
}

function drawInventoryItemIcon(ctx, itemId, cx, cy, radius = 18) {
  ctx.save();
  ctx.translate(cx, cy);

  if (itemId === 'salt_bloom') {
    // Sparkling crystalline white salt cluster
    ctx.fillStyle = '#e2d7c3';
    ctx.beginPath();
    ctx.arc(0, 4, radius * 0.72, 0, Math.PI * 2);
    ctx.fill();

    const crystals = [
      [-6, 4, 6, 15, -0.25],
      [0, 2, 7, 18, 0.05],
      [7, 5, 6, 14, 0.3],
    ];
    for (const [ox, oy, cw, ch, rot] of crystals) {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(rot);
      ctx.fillStyle = '#f5f0e6';
      ctx.strokeStyle = '#74e6c5';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -ch * 0.6);
      ctx.lineTo(cw * 0.5, 0);
      ctx.lineTo(0, ch * 0.4);
      ctx.lineTo(-cw * 0.5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  } else if (itemId === 'glasswort') {
    // Segmented crimson-and-green marsh glasswort stems
    const stems = [-7, 0, 7];
    stems.forEach((sx, i) => {
      ctx.strokeStyle = i === 1 ? '#62b89f' : '#3e8f7b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(sx, 12);
      ctx.lineTo(sx + (i - 1) * 3, -10);
      ctx.stroke();

      ctx.fillStyle = '#d94b38';
      ctx.beginPath();
      ctx.arc(sx + (i - 1) * 3, -10, 3.8, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (itemId === 'wick_oil') {
    // Kiln-amber oil flask / glowing droplet
    ctx.fillStyle = '#e08a2b';
    ctx.strokeStyle = '#fff6d6';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.bezierCurveTo(13, -2, 13, 13, 0, 14);
    ctx.bezierCurveTo(-13, 13, -13, -2, 0, -15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fff6d6';
    ctx.beginPath();
    ctx.arc(-3, 2, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'reed_stakes') {
    // Bound bundle of pointed copper-green reed stakes
    for (let i = -1; i <= 1; i++) {
      ctx.fillStyle = i === 0 ? '#8ab872' : '#5e8c52';
      ctx.strokeStyle = '#162844';
      ctx.lineWidth = 1;
      ctx.fillRect(i * 7 - 2.5, -9, 5, 22);
      ctx.beginPath();
      ctx.moveTo(i * 7 - 2.5, -9);
      ctx.lineTo(i * 7, -16);
      ctx.lineTo(i * 7 + 2.5, -9);
      ctx.closePath();
      ctx.fill();
    }
    // Oxblood lashing cord
    ctx.fillStyle = '#d94b38';
    ctx.fillRect(-11, 0, 22, 4);
  } else if (itemId === 'glasswort_cake') {
    // Stamped salt-cured golden-crimson marsh cake
    ctx.fillStyle = '#c9652c';
    ctx.strokeStyle = '#f5f0e6';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 1, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Folk leaf stamp on cake
    ctx.fillStyle = '#74e6c5';
    ctx.beginPath();
    ctx.arc(0, 1, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (itemId === 'salt_ward') {
    // Blazing oxblood & gold salt-torch talisman
    ctx.fillStyle = '#9e2c22';
    ctx.strokeStyle = '#ffd36b';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.lineTo(12, 0);
    ctx.lineTo(0, 15);
    ctx.lineTo(-12, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffd36b';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function renderFolkHudAndInventory(ctx) {
  const p = BRINEWICK_STATE.player;
  const inv = BRINEWICK_STATE.inventory;
  if (!p || !inv) return;

  // 1. TOP-LEFT VITALS & RITUAL GAUGES CARTOUCHE
  const vb = HUD_LAYOUT.vitalsBox;
  drawFolkCartouche(ctx, vb.x, vb.y, vb.w, vb.h, '#e08a2b', 0.94);

  drawLargeVitalBar(
    ctx,
    vb.x + 14,
    vb.y + 14,
    vb.w - 28,
    28,
    'HEALTH · 生命',
    `${Math.ceil(p.health)} / 100`,
    p.health / BRINEWICK_CONFIG.playerMaxHealth,
    '#9e2c22',
    '#e35642'
  );

  drawLargeVitalBar(
    ctx,
    vb.x + 14,
    vb.y + 48,
    vb.w - 28,
    28,
    'HUNGER · 饱食',
    `${Math.ceil(p.hunger)} / 100`,
    p.hunger / BRINEWICK_CONFIG.playerMaxHunger,
    '#2f7866',
    '#79c78b'
  );

  drawLargeVitalBar(
    ctx,
    vb.x + 14,
    vb.y + 82,
    vb.w - 28,
    28,
    'WICK FLAME · 潮芯火',
    `${Math.ceil(BRINEWICK_STATE.wickFlame)}%`,
    BRINEWICK_STATE.wickFlame / BRINEWICK_CONFIG.wickMaxFlame,
    '#b8621b',
    '#ffd36b'
  );

  const tidePct = Math.round(BRINEWICK_STATE.tideLevel * 100);
  const tideTag =
    BRINEWICK_STATE.tideLevel > 0.68
      ? `HIGH ${tidePct}%`
      : BRINEWICK_STATE.tideLevel > 0.35
      ? `RISING ${tidePct}%`
      : `LOW ${tidePct}%`;
  drawLargeVitalBar(
    ctx,
    vb.x + 14,
    vb.y + 116,
    vb.w - 28,
    28,
    'TIDE LEVEL · 潮位',
    tideTag,
    BRINEWICK_STATE.tideLevel,
    '#194569',
    '#52c4d4'
  );

  // 2. TOP-CENTER TIDE CLOCK & DAWN GOAL BANNER
  const cb = HUD_LAYOUT.clockBox;
  drawFolkCartouche(
    ctx,
    cb.x,
    cb.y,
    cb.w,
    cb.h,
    BRINEWICK_STATE.isNight ? '#74e6c5' : '#ffd36b',
    0.94
  );

  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px Georgia, "Noto Serif SC", serif';
  ctx.fillStyle = '#ffd36b';
  ctx.fillText(
    `DAY ${BRINEWICK_STATE.dayNumber} OF ${BRINEWICK_CONFIG.targetSurvivalDawn} · ${BRINEWICK_STATE.phaseName}`,
    cb.x + cb.w * 0.5,
    cb.y + 30
  );

  ctx.font = 'bold 14px Georgia, "Noto Serif SC", serif';
  ctx.fillStyle = BRINEWICK_STATE.isNight ? '#88ffe2' : '#f5f0e6';
  ctx.fillText(
    `${BRINEWICK_STATE.phaseNameCn}   |   Eels Active: ${BRINEWICK_STATE.eels.length}`,
    cb.x + cb.w * 0.5,
    cb.y + 52
  );

  // Victory checklist chips
  const hasTower = BRINEWICK_STATE.wickTowerBuilt;
  const stakeCount = countBuiltStructuresByType('stake_line');
  const otherBuilt = BRINEWICK_STATE.structures.length - (hasTower ? 1 : 0);
  ctx.font = 'bold 11.5px monospace';
  ctx.fillStyle = hasTower ? '#74e6c5' : '#e2d7c3';
  ctx.fillText(
    `[${hasTower ? '✓' : ' '}] Wick-Tower  [${otherBuilt > 0 ? '✓' : ' '}] Support (${otherBuilt})  [${stakeCount > 0 ? '✓' : '!'}] Stake Line (${stakeCount})`,
    cb.x + cb.w * 0.5,
    cb.y + 78
  );
  ctx.restore();

  // 3. TOP-RIGHT STRUCTURES & CRAFTING BLUEPRINTS CARTOUCHE
  const bb = HUD_LAYOUT.buildBox;
  drawFolkCartouche(ctx, bb.x, bb.y, bb.w, bb.h, '#e08a2b', 0.94);

  ctx.save();
  ctx.font = 'bold 13px Georgia, "Noto Serif SC", serif';
  ctx.fillStyle = '#ffd36b';
  ctx.fillText('BUILD STRUCTURES · 筑造工事 (Click or Press Key)', bb.x + 14, bb.y + 22);

  const bpKeys = ['wick_tower', 'drying_rack', 'wind_screen', 'stake_line'];
  bpKeys.forEach((bpId, idx) => {
    const bp = STRUCTURE_BLUEPRINTS[bpId];
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cardX = bb.x + 12 + col * 188;
    const cardY = bb.y + 30 + row * 62;
    const cardW = 180;
    const cardH = 56;

    const canAfford = hasInventoryItems(bp.costs);
    const builtCount = countBuiltStructuresByType(bpId);

    ctx.fillStyle = canAfford ? 'rgba(47, 120, 102, 0.36)' : 'rgba(20, 32, 48, 0.85)';
    ctx.fillRect(cardX, cardY, cardW, cardH);

    ctx.strokeStyle =
      builtCount > 0 ? '#74e6c5' : canAfford ? '#ffd36b' : 'rgba(245, 240, 230, 0.28)';
    ctx.lineWidth = builtCount > 0 ? 2 : 1.3;
    ctx.strokeRect(cardX, cardY, cardW, cardH);

    ctx.font = 'bold 13px Georgia, "Noto Serif SC", serif';
    ctx.fillStyle = '#f5f0e6';
    ctx.fillText(`[${bp.hotkey}] ${bp.name}`, cardX + 7, cardY + 18);

    ctx.font = 'bold 11px monospace';
    ctx.fillStyle = builtCount > 0 ? '#74e6c5' : '#ffd36b';
    ctx.fillText(
      builtCount > 0 ? `${bp.nameCn} (Built:${builtCount})` : bp.nameCn,
      cardX + 7,
      cardY + 34
    );

    // Compact cost line
    const costStr = Object.entries(bp.costs)
      .map(([k, v]) => `${ITEM_CATALOG[k].nameCn}:${v}`)
      .join(' ');
    ctx.font = '11px monospace';
    ctx.fillStyle = canAfford ? '#a5f5dc' : '#d6b89c';
    ctx.fillText(costStr, cardX + 7, cardY + 49);
  });
  ctx.restore();

  // 4. BOTTOM-CENTER 6-SLOT INVENTORY BAR
  const ib = HUD_LAYOUT.inventoryBox;
  drawFolkCartouche(ctx, ib.x, ib.y, ib.w, ib.h, '#e08a2b', 0.95);

  ctx.save();
  ctx.font = 'bold 12px Georgia, "Noto Serif SC", serif';
  ctx.fillStyle = '#ffd36b';
  ctx.textAlign = 'center';
  ctx.fillText(
    'WICK-TENDER INVENTORY · 随身行囊 (Keys 1-6 or Click Slot to Use / Eat Cake / Ward)',
    ib.x + ib.w * 0.5,
    ib.y + 18
  );

  const slotW = 108;
  const slotH = 78;
  const startX = ib.x + 18;
  const slotY = ib.y + 25;

  INVENTORY_SLOT_ORDER.forEach((itemId, idx) => {
    const info = ITEM_CATALOG[itemId];
    const count = inv[itemId] || 0;
    const sx = startX + idx * (slotW + 7);
    const isSelected = BRINEWICK_STATE.selectedSlot === idx;

    ctx.fillStyle = isSelected
      ? 'rgba(224, 138, 43, 0.28)'
      : count > 0
      ? 'rgba(22, 39, 64, 0.92)'
      : 'rgba(11, 20, 34, 0.75)';
    ctx.fillRect(sx, slotY, slotW, slotH);

    ctx.strokeStyle = isSelected
      ? '#ffd36b'
      : count > 0
      ? 'rgba(245, 240, 230, 0.55)'
      : 'rgba(245, 240, 230, 0.18)';
    ctx.lineWidth = isSelected ? 2.4 : 1.4;
    ctx.strokeRect(sx, slotY, slotW, slotH);

    // Hotkey badge top-left
    ctx.fillStyle = '#9e2c22';
    ctx.fillRect(sx + 4, slotY + 4, 18, 17);
    ctx.font = 'bold 12px monospace';
    ctx.fillStyle = '#ffd36b';
    ctx.textAlign = 'center';
    ctx.fillText(info.keyLabel, sx + 13, slotY + 17);

    // Item icon
    drawInventoryItemIcon(ctx, itemId, sx + 38, slotY + 38, 17);

    // Large Count Badge top-right
    ctx.textAlign = 'right';
    ctx.font = 'bold 20px monospace';
    ctx.fillStyle = '#070e17';
    ctx.fillText(`x${count}`, sx + slotW - 6, slotY + 34);
    ctx.fillStyle = count > 0 ? '#fff6d6' : '#6c7a89';
    ctx.fillText(`x${count}`, sx + slotW - 7, slotY + 33);

    // Item Name & Chinese Name bottom
    ctx.textAlign = 'center';
    ctx.font = 'bold 11px Georgia, "Noto Serif SC", serif';
    ctx.fillStyle = '#f5f0e6';
    ctx.fillText(`${info.name}`, sx + slotW * 0.5, slotY + 61);
    ctx.font = '11px Georgia, "Noto Serif SC", serif';
    ctx.fillStyle = '#ffd36b';
    ctx.fillText(`${info.nameCn}`, sx + slotW * 0.5, slotY + 74);
  });
  ctx.restore();

  // 5. BOTTOM-LEFT STOKE WICK ACTION BUTTON & BOTTOM-RIGHT PAUSE/GUIDE BUTTON
  const sb = HUD_LAYOUT.stokeBtn;
  drawFolkCartouche(ctx, sb.x, sb.y, sb.w, sb.h, '#ffd36b', 0.94);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px Georgia, "Noto Serif SC", serif';
  ctx.fillStyle = '#ffd36b';
  ctx.fillText('[SPACE] STOKE WICK', sb.x + sb.w * 0.5, sb.y + 28);
  ctx.font = '13px Georgia, "Noto Serif SC", serif';
  ctx.fillStyle = '#f5f0e6';
  ctx.fillText('卤油添芯 (+32 Flame & Wave)', sb.x + sb.w * 0.5, sb.y + 48);
  ctx.font = 'bold 12px monospace';
  ctx.fillStyle = '#74e6c5';
  ctx.fillText('[E / Click] Gather & Build', sb.x + sb.w * 0.5, sb.y + 65);
  ctx.restore();

  const pb = HUD_LAYOUT.pauseBtn;
  drawFolkCartouche(ctx, pb.x, pb.y, pb.w, pb.h, '#e08a2b', 0.94);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px Georgia, "Noto Serif SC", serif';
  ctx.fillStyle = '#ffd36b';
  ctx.fillText('[5 / F] EAT CURED CAKE', pb.x + pb.w * 0.5, pb.y + 28);
  ctx.font = '13px Georgia, "Noto Serif SC", serif';
  ctx.fillStyle = '#f5f0e6';
  ctx.fillText('食海蓬饼 (+38 Hunger +10 HP)', pb.x + pb.w * 0.5, pb.y + 48);
  ctx.font = 'bold 12px monospace';
  ctx.fillStyle = '#e2d7c3';
  ctx.fillText('[ESC / P] Pause & Field Guide', pb.x + pb.w * 0.5, pb.y + 65);
  ctx.restore();

  // 6. STATUS / THREAT ALERT BANNER (above inventory)
  if (BRINEWICK_STATE.statusBanner.text && BRINEWICK_STATE.statusBanner.timer > 0) {
    const isDanger = BRINEWICK_STATE.statusBanner.tone === 'danger';
    const bw = 720;
    const bh = 34;
    const bx = (BRINEWICK_CONFIG.canvasWidth - bw) * 0.5;
    const by = ib.y - 42;

    ctx.save();
    ctx.fillStyle = isDanger ? 'rgba(122, 28, 22, 0.92)' : 'rgba(18, 33, 52, 0.92)';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = isDanger ? '#ff7b6b' : '#ffd36b';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(bx, by, bw, bh);

    ctx.textAlign = 'center';
    ctx.font = 'bold 14px Georgia, "Noto Serif SC", serif';
    ctx.fillStyle = '#fff6d6';
    ctx.fillText(BRINEWICK_STATE.statusBanner.text, bx + bw * 0.5, by + 22);
    ctx.restore();
  }
}

function handleHudPointerClick(screenX, screenY) {
  // Check 6 inventory slots
  const ib = HUD_LAYOUT.inventoryBox;
  const slotW = 108;
  const slotH = 78;
  const startX = ib.x + 18;
  const slotY = ib.y + 25;

  for (let i = 0; i < 6; i++) {
    const sx = startX + i * (slotW + 7);
    if (
      screenX >= sx &&
      screenX <= sx + slotW &&
      screenY >= slotY &&
      screenY <= slotY + slotH
    ) {
      BRINEWICK_STATE.selectedSlot = i;
      useInventorySlotItem(i);
      return true;
    }
  }

  // Check 4 build blueprint cards
  const bb = HUD_LAYOUT.buildBox;
  const bpKeys = ['wick_tower', 'drying_rack', 'wind_screen', 'stake_line'];
  for (let idx = 0; idx < bpKeys.length; idx++) {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const cardX = bb.x + 12 + col * 188;
    const cardY = bb.y + 30 + row * 62;
    if (
      screenX >= cardX &&
      screenX <= cardX + 180 &&
      screenY >= cardY &&
      screenY <= cardY + 56
    ) {
      const bpId = bpKeys[idx];
      BRINEWICK_STATE.selectedBlueprint = bpId;
      attemptBuildStructure(bpId);
      return true;
    }
  }

  // Check Bottom-Left Stoke Button
  const sb = HUD_LAYOUT.stokeBtn;
  if (
    screenX >= sb.x &&
    screenX <= sb.x + sb.w &&
    screenY >= sb.y &&
    screenY <= sb.y + sb.h
  ) {
    stokeRitualWickWithOil();
    return true;
  }

  // Check Bottom-Right Eat Cake / Pause Button
  const pb = HUD_LAYOUT.pauseBtn;
  if (
    screenX >= pb.x &&
    screenX <= pb.x + pb.w &&
    screenY >= pb.y &&
    screenY <= pb.y + pb.h
  ) {
    if (screenY < pb.y + 52) {
      BRINEWICK_STATE.selectedSlot = 4;
      useInventorySlotItem(4);
    } else {
      togglePauseExpedition();
    }
    return true;
  }

  return false;
}
