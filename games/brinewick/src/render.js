// Brinewick (潮芯洲) — Ink-and-Mineral Canvas Renderer (World, Wick-Tender, Structures, Eels, Atmosphere)

function renderBrinewickFrame(ctx) {
  const w = BRINEWICK_CONFIG.canvasWidth;
  const h = BRINEWICK_CONFIG.canvasHeight;

  ctx.clearRect(0, 0, w, h);
  renderEstuaryBackgroundSkyAndWater(ctx, w, h);

  ctx.save();
  // Apply camera transform with optional impact shake
  const cam = BRINEWICK_STATE.camera;
  let shakeX = 0;
  let shakeY = 0;
  if (cam.shakeTimer > 0) {
    shakeX = (Math.random() - 0.5) * cam.shakeIntensity * 2;
    shakeY = (Math.random() - 0.5) * cam.shakeIntensity * 2;
  }
  ctx.translate(w * 0.5 - cam.x + shakeX, h * 0.5 - cam.y + shakeY);

  renderTidalIsletTerracesAndFoam(ctx);
  renderFoundationPads(ctx);
  renderResourceNodes(ctx);
  renderWaterRipples(ctx);
  renderBuiltStructures(ctx);
  renderCentralRitualWickHearth(ctx);
  renderLanternEels(ctx);
  renderWickTenderCharacter(ctx);
  renderEmberParticlesAndFloatingTexts(ctx);

  ctx.restore();

  renderAtmosphericOverlayAndLighting(ctx, w, h);
  renderFolkHudAndInventory(ctx);
}

function renderEstuaryBackgroundSkyAndWater(ctx, w, h) {
  const isNight = BRINEWICK_STATE.isNight;
  const isDusk = BRINEWICK_STATE.isDuskOrDawn;

  const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 90, w * 0.5, h * 0.5, w * 0.75);
  if (isNight) {
    grad.addColorStop(0, '#132844');
    grad.addColorStop(0.6, '#0c1b30');
    grad.addColorStop(1, '#07101d');
  } else if (isDusk) {
    grad.addColorStop(0, '#4a3238');
    grad.addColorStop(0.55, '#252f49');
    grad.addColorStop(1, '#121e31');
  } else {
    grad.addColorStop(0, '#274f62');
    grad.addColorStop(0.6, '#1a384f');
    grad.addColorStop(1, '#11263a');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);
}

function renderTidalIsletTerracesAndFoam(ctx) {
  const cx = BRINEWICK_CONFIG.islandCenterX;
  const cy = BRINEWICK_CONFIG.islandCenterY;
  const t = BRINEWICK_STATE.elapsedSeconds;

  // 1. Outer Low-Tide Brine Flat (exposed during day low tide, covered by dark water at high tide)
  ctx.save();
  ctx.fillStyle = BRINEWICK_STATE.isNight ? '#21252d' : '#4a433c';
  ctx.beginPath();
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const wobble = Math.sin(a * 5 + 0.4) * 22 + Math.cos(a * 3) * 16;
    const r = BRINEWICK_CONFIG.lowFlatRadius + wobble;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r * 0.86;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  // Salt-crust mineral veins on outer flats
  ctx.strokeStyle = 'rgba(245, 240, 230, 0.16)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 2. Mid-Tide Marsh Terrace
  ctx.fillStyle = BRINEWICK_STATE.isNight ? '#2c3037' : '#5e5346';
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const wobble = Math.sin(a * 4 + 1.1) * 16 + Math.cos(a * 6) * 10;
    const r = BRINEWICK_CONFIG.midTerraceRadius + wobble;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r * 0.88;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(226, 215, 195, 0.25)';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // 3. Inner High Crown Sanctuary (Stone & Salt Mound)
  ctx.fillStyle = BRINEWICK_STATE.isNight ? '#3c3c42' : '#756857';
  ctx.beginPath();
  for (let i = 0; i <= 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const wobble = Math.sin(a * 6) * 8;
    const r = BRINEWICK_CONFIG.crownRadius + wobble;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r * 0.9;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(245, 240, 230, 0.42)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Folk compass stone ring around the central ritual hearth
  ctx.strokeStyle = 'rgba(224, 138, 43, 0.35)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(cx, cy, 98, 0, Math.PI * 2);
  ctx.stroke();

  // Cardinal estuary compass markers etched on the crown stone
  const cardinals = [
    ['北 N', 0, -106],
    ['南 S', 0, 114],
    ['西 W', -112, 4],
    ['东 E', 112, 4],
  ];
  ctx.font = 'bold 11px Georgia, "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(245, 240, 230, 0.45)';
  for (const [label, ox, oy] of cardinals) {
    ctx.fillText(label, cx + ox, cy + oy);
  }

  // Sparkling salt crystals on exposed flats by day, phosphorescent plankton specks in water by night
  for (let i = 0; i < 36; i++) {
    const angle = (i * 1.71) % (Math.PI * 2);
    const dist = 140 + ((i * 73) % 460);
    const sx = cx + Math.cos(angle) * dist;
    const sy = cy + Math.sin(angle) * dist * 0.88;
    const isSubmerged = dist > BRINEWICK_STATE.waterRadius;

    if (!isSubmerged && !BRINEWICK_STATE.isNight) {
      const glint = 0.35 + 0.45 * Math.sin(t * 2.5 + i);
      ctx.fillStyle = `rgba(245, 240, 230, ${glint})`;
      ctx.fillRect(sx, sy, 3.5, 3.5);
    } else if (isSubmerged) {
      const glow = 0.3 + 0.5 * Math.sin(t * 2.0 + i);
      ctx.fillStyle = BRINEWICK_STATE.isNight
        ? `rgba(116, 230, 197, ${glow})`
        : `rgba(245, 240, 230, ${glow * 0.4})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 4. Encroaching Tide Water Overlay & Foaming Tide Line at BRINEWICK_STATE.waterRadius
  const waterR = BRINEWICK_STATE.waterRadius;
  ctx.save();
  // Draw outer tide water ring covering submerged flats outside waterRadius
  ctx.strokeStyle = BRINEWICK_STATE.isNight
    ? 'rgba(13, 33, 58, 0.78)'
    : BRINEWICK_STATE.isDuskOrDawn
    ? 'rgba(34, 52, 78, 0.66)'
    : 'rgba(26, 74, 94, 0.56)';
  ctx.lineWidth = 340;
  ctx.beginPath();
  ctx.ellipse(
    cx,
    cy,
    waterR + 170,
    (waterR + 170) * 0.88,
    0,
    0,
    Math.PI * 2
  );
  ctx.stroke();

  // Foaming salt-white & copper-green surf line at waterRadius
  ctx.strokeStyle = BRINEWICK_STATE.isNight
    ? 'rgba(116, 230, 197, 0.75)'
    : 'rgba(245, 240, 230, 0.78)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    const wave = Math.sin(a * 8 + t * 2.4) * 7 + Math.cos(a * 5 - t * 1.8) * 5;
    const rx = (waterR + wave) * Math.cos(a);
    const ry = (waterR + wave) * 0.88 * Math.sin(a);
    if (i === 0) ctx.moveTo(cx + rx, cy + ry);
    else ctx.lineTo(cx + rx, cy + ry);
  }
  ctx.closePath();
  ctx.stroke();

  // Second inner ripple line
  ctx.strokeStyle = 'rgba(245, 240, 230, 0.28)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(cx, cy, waterR + 14, (waterR + 14) * 0.88, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

function renderFoundationPads(ctx) {
  const p = BRINEWICK_STATE.player;
  for (const pad of BRINEWICK_STATE.buildPads) {
    if (pad.builtStructureId) continue;
    // Skip central pad label overlap unless player is close
    const dist = p ? Math.hypot(pad.x - p.x, pad.y - p.y) : 999;

    ctx.save();
    ctx.translate(pad.x, pad.y);
    ctx.strokeStyle = dist < 110 ? '#ffd36b' : 'rgba(245, 240, 230, 0.28)';
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = dist < 110 ? 2.2 : 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    if (dist < 130) {
      const bp = STRUCTURE_BLUEPRINTS[pad.blueprintId];
      ctx.font = 'bold 12px Georgia, "Noto Serif SC", serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#09111c';
      ctx.fillText(`[E / ${bp.hotkey}] Build ${bp.nameCn}`, 1, 41);
      ctx.fillStyle = '#ffd36b';
      ctx.fillText(`[E / ${bp.hotkey}] Build ${bp.nameCn}`, 0, 40);
    }
    ctx.restore();
  }
}

function renderResourceNodes(ctx) {
  const p = BRINEWICK_STATE.player;

  for (const node of BRINEWICK_STATE.resourceNodes) {
    if (node.amount <= 0) continue;
    const info = ITEM_CATALOG[node.type];
    const dist = p ? Math.hypot(node.x - p.x, node.y - p.y) : 999;
    const inReach = dist <= BRINEWICK_CONFIG.gatherReach + 12;
    const pulse = 1 + 0.06 * Math.sin(node.pulsePhase);

    ctx.save();
    ctx.translate(node.x, node.y);
    if (node.submerged) {
      ctx.globalAlpha = 0.45;
    }

    // Highlight ring when player is in gathering reach
    if (inReach) {
      ctx.strokeStyle = '#ffd36b';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 32 * pulse, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (node.type === 'salt_bloom') {
      // Crystalline Salt-Bloom mineral crust
      ctx.fillStyle = 'rgba(245, 240, 230, 0.25)';
      ctx.beginPath();
      ctx.ellipse(0, 4, 24, 15, 0, 0, Math.PI * 2);
      ctx.fill();

      drawInventoryItemIcon(ctx, 'salt_bloom', 0, -2, 22);
    } else if (node.type === 'glasswort') {
      // Succulent crimson-and-copper-green Glasswort patch
      ctx.fillStyle = 'rgba(47, 120, 102, 0.34)';
      ctx.beginPath();
      ctx.ellipse(0, 5, 23, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      drawInventoryItemIcon(ctx, 'glasswort', 0, -2, 22);
    } else if (node.type === 'wick_oil') {
      // Iridescent amber Brine-Oil seep pool
      ctx.fillStyle = '#152538';
      ctx.strokeStyle = '#e08a2b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 3, 24, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(240, 156, 50, 0.78)';
      ctx.beginPath();
      ctx.ellipse(0, 3, 17 * pulse, 10 * pulse, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff6d6';
      ctx.beginPath();
      ctx.arc(-5, 1, 3.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (node.type === 'reed_stakes') {
      // Tall estuary Reed-Stakes thicket
      ctx.fillStyle = 'rgba(47, 120, 102, 0.3)';
      ctx.beginPath();
      ctx.ellipse(0, 6, 22, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      drawInventoryItemIcon(ctx, 'reed_stakes', 0, -3, 22);
    }

    // Readable resource label below nearby or inner nodes
    if (inReach || Math.hypot(node.x - BRINEWICK_CONFIG.islandCenterX, node.y - BRINEWICK_CONFIG.islandCenterY) < 280) {
      ctx.font = 'bold 12px Georgia, "Noto Serif SC", serif';
      ctx.textAlign = 'center';
      const tag = inReach
        ? `[E] ${info.nameCn} ${info.name} (${node.amount})`
        : `${info.nameCn} ${info.name}`;
      ctx.fillStyle = '#070e17';
      ctx.fillText(tag, 1, 31);
      ctx.fillStyle = inReach ? '#ffd36b' : '#f5f0e6';
      ctx.fillText(tag, 0, 30);
    }

    ctx.restore();
  }
}

function renderBuiltStructures(ctx) {
  for (const s of BRINEWICK_STATE.structures) {
    if (s.type === 'wick_tower') continue; // Rendered at central hearth

    ctx.save();
    ctx.translate(s.x, s.y);

    if (s.type === 'drying_rack') {
      // Timber A-frame Drying Rack strung with salt-cured Glasswort Cakes
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.beginPath();
      ctx.ellipse(0, 16, 36, 12, 0, 0, Math.PI * 2);
      ctx.fill();

      // Timber posts
      ctx.strokeStyle = '#8c6947';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-26, 16);
      ctx.lineTo(-20, -24);
      ctx.moveTo(26, 16);
      ctx.lineTo(20, -24);
      ctx.stroke();

      // Crossbars
      ctx.strokeStyle = '#d8c59e';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-25, -18);
      ctx.lineTo(25, -18);
      ctx.moveTo(-23, -3);
      ctx.lineTo(23, -3);
      ctx.stroke();

      // Oxblood folk pennant on rack corner
      ctx.fillStyle = '#9e2c22';
      ctx.fillRect(-24, -22, 8, 18);

      // Hanging curing Glasswort Cakes
      for (let i = -1; i <= 1; i++) {
        ctx.fillStyle = '#d9783a';
        ctx.strokeStyle = '#fff6d6';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(i * 13, -10, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#52a878';
        ctx.beginPath();
        ctx.arc(i * 13, 4, 4.8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (s.type === 'wind_screen') {
      // Woven Reed & Oilcloth Wind-Screen with bold Folk Textile Chevron/Diamond marks
      ctx.save();
      ctx.rotate(s.angle || 0);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.fillRect(-38, 10, 76, 10);

      // Woven reed screen panel
      ctx.fillStyle = '#31495e';
      ctx.strokeStyle = '#d8c59e';
      ctx.lineWidth = 3;
      ctx.fillRect(-36, -16, 72, 28);
      ctx.strokeRect(-36, -16, 72, 28);

      // Oxblood sashiko folk band across middle
      ctx.fillStyle = '#9e2c22';
      ctx.fillRect(-34, -7, 68, 11);

      // Salt-white folk diamond and chevron weave marks
      ctx.strokeStyle = '#f5f0e6';
      ctx.lineWidth = 1.8;
      for (let wx = -24; wx <= 24; wx += 16) {
        ctx.beginPath();
        ctx.moveTo(wx, -6);
        ctx.lineTo(wx + 5, -1);
        ctx.lineTo(wx, 4);
        ctx.lineTo(wx - 5, -1);
        ctx.closePath();
        ctx.stroke();
      }
      ctx.restore();
    } else if (s.type === 'stake_line') {
      // Palisade arc of salt-hardened Reed-Stakes with braided rope and tide-ward charms
      ctx.save();
      ctx.rotate(s.angle || 0);

      // Braided lashing rope
      ctx.strokeStyle = '#e08a2b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-42, 0);
      ctx.lineTo(42, 0);
      ctx.stroke();

      for (let i = -3; i <= 3; i++) {
        const px = i * 13;
        const py = Math.abs(i) * 1.5;
        ctx.fillStyle = i % 2 === 0 ? '#79a868' : '#5b8750';
        ctx.strokeStyle = '#142742';
        ctx.lineWidth = 1.4;
        ctx.fillRect(px - 3.5, py - 16, 7, 28);
        ctx.strokeRect(px - 3.5, py - 16, 7, 28);

        // Salt-stained pointed tip
        ctx.fillStyle = '#f5f0e6';
        ctx.beginPath();
        ctx.moveTo(px - 3.5, py - 16);
        ctx.lineTo(px, py - 24);
        ctx.lineTo(px + 3.5, py - 16);
        ctx.closePath();
        ctx.fill();

        // Oxblood tide charm ribbon
        ctx.fillStyle = '#d94b38';
        ctx.fillRect(px - 3.5, py - 4, 7, 4);
      }
      ctx.restore();
    }

    // Structure nameplate
    ctx.font = 'bold 12px Georgia, "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#070e17';
    ctx.fillText(`${s.nameCn} ${s.name}`, 1, 33);
    ctx.fillStyle = '#ffd36b';
    ctx.fillText(`${s.nameCn} ${s.name}`, 0, 32);

    ctx.restore();
  }
}

function renderCentralRitualWickHearth(ctx) {
  const cx = BRINEWICK_CONFIG.islandCenterX;
  const cy = BRINEWICK_CONFIG.islandCenterY;
  const flameRatio = BRINEWICK_STATE.wickFlame / BRINEWICK_CONFIG.wickMaxFlame;
  const t = BRINEWICK_STATE.elapsedSeconds;

  ctx.save();
  ctx.translate(cx, cy);

  // Warm sanctuary regeneration halo
  if (flameRatio > 0.02) {
    const haloRadius = (BRINEWICK_STATE.wickTowerBuilt ? 245 : 170) * (0.75 + 0.25 * flameRatio);
    const haloGrad = ctx.createRadialGradient(0, 0, 16, 0, 0, haloRadius);
    haloGrad.addColorStop(0, 'rgba(255, 211, 107, 0.34)');
    haloGrad.addColorStop(0.55, 'rgba(224, 138, 43, 0.14)');
    haloGrad.addColorStop(1, 'rgba(224, 138, 43, 0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath();
    ctx.arc(0, 0, haloRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stone ritual plinth base
  ctx.fillStyle = '#4a433d';
  ctx.strokeStyle = '#e2d7c3';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 6, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (BRINEWICK_STATE.wickTowerBuilt) {
    // Completed RITUAL WICK-TOWER (潮芯灯塔): stone & timber tower with copper roof and folk banners
    ctx.fillStyle = '#63584c';
    ctx.strokeStyle = '#f5f0e6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-26, 14);
    ctx.lineTo(-19, -46);
    ctx.lineTo(19, -46);
    ctx.lineTo(26, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Masonry courses
    ctx.strokeStyle = 'rgba(20, 32, 48, 0.55)';
    ctx.beginPath();
    ctx.moveTo(-23, -6);
    ctx.lineTo(23, -6);
    ctx.moveTo(-21, -24);
    ctx.lineTo(21, -24);
    ctx.stroke();

    // Oxblood vertical folk banners with white textile stitch marks
    ctx.fillStyle = '#9e2c22';
    ctx.strokeStyle = '#ffd36b';
    ctx.lineWidth = 1.2;
    ctx.fillRect(-31, -30, 10, 34);
    ctx.strokeRect(-31, -30, 10, 34);
    ctx.fillRect(21, -30, 10, 34);
    ctx.strokeRect(21, -30, 10, 34);

    // Copper-green pagoda lantern roof above chamber
    ctx.fillStyle = '#2f7866';
    ctx.strokeStyle = '#ffd36b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-32, -46);
    ctx.lineTo(0, -68);
    ctx.lineTo(32, -46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Unbuilt open bronze & stone brine-hearth basin
    ctx.fillStyle = '#28323f';
    ctx.strokeStyle = '#e08a2b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 2, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Ritual Wick Flame
  if (BRINEWICK_STATE.wickFlame > 0) {
    const flameY = BRINEWICK_STATE.wickTowerBuilt ? -34 : -6;
    const scale = 0.65 + 0.65 * flameRatio + 0.08 * Math.sin(t * 9);

    ctx.save();
    ctx.translate(0, flameY);
    ctx.scale(scale, scale);

    // Outer kiln-amber flame
    ctx.fillStyle = '#e08a2b';
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.bezierCurveTo(18, -8, 16, 12, 0, 14);
    ctx.bezierCurveTo(-16, 12, -18, -8, 0, -28);
    ctx.closePath();
    ctx.fill();

    // Inner bright gold core
    ctx.fillStyle = '#fff6d6';
    ctx.beginPath();
    ctx.moveTo(0, -17);
    ctx.bezierCurveTo(9, -4, 8, 8, 0, 10);
    ctx.bezierCurveTo(-8, 8, -9, -4, 0, -17);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Hearth / Tower label
  ctx.font = 'bold 13px Georgia, "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  const title = BRINEWICK_STATE.wickTowerBuilt
    ? `潮芯灯塔 RITUAL WICK-TOWER (${Math.ceil(BRINEWICK_STATE.wickFlame)}%)`
    : `潮芯火坛 WICK HEARTH (${Math.ceil(BRINEWICK_STATE.wickFlame)}%)`;
  ctx.fillStyle = '#070e17';
  ctx.fillText(title, 1, 56);
  ctx.fillStyle = '#ffd36b';
  ctx.fillText(title, 0, 55);

  ctx.restore();
}

function renderLanternEels(ctx) {
  for (const eel of BRINEWICK_STATE.eels) {
    ctx.save();

    // Draw sinuous 8-segment ribbon body trailing behind the eel's head
    const segCount = 8;
    const segSpacing = 8.5;
    const backAngle = eel.angle + Math.PI;

    for (let s = segCount; s >= 1; s--) {
      const wave = Math.sin(eel.swimPhase - s * 0.65) * (6 + s * 0.8);
      const perpAngle = backAngle + Math.PI * 0.5;
      const sx =
        eel.x +
        Math.cos(backAngle) * (s * segSpacing) +
        Math.cos(perpAngle) * wave;
      const sy =
        eel.y +
        Math.sin(backAngle) * (s * segSpacing) +
        Math.sin(perpAngle) * wave;

      const radius = Math.max(3, 11 - s * 1.0);
      ctx.fillStyle = s % 2 === 0 ? '#57b8a6' : '#cbeee4';
      ctx.strokeStyle = '#0b1e2d';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(sx, sy, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Eel Head & Cold Spectral Flame in its jaws
    ctx.translate(eel.x, eel.y);
    ctx.rotate(eel.angle);

    ctx.fillStyle = '#e0f7f0';
    ctx.strokeStyle = '#123845';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing eyes
    ctx.fillStyle = '#9e2c22';
    ctx.beginPath();
    ctx.arc(5, -4, 2.2, 0, Math.PI * 2);
    ctx.arc(5, 4, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Cold copper-green lantern flame carried in the eel's mouth
    const flameGrad = ctx.createRadialGradient(18, 0, 2, 18, 0, 22);
    flameGrad.addColorStop(0, '#ffffff');
    flameGrad.addColorStop(0.35, '#88ffe2');
    flameGrad.addColorStop(1, 'rgba(47, 120, 102, 0)');
    ctx.fillStyle = flameGrad;
    ctx.beginPath();
    ctx.arc(18, 0, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // Eel threat label & health bar
    ctx.save();
    ctx.translate(eel.x, eel.y);
    ctx.fillStyle = '#070e17';
    ctx.fillRect(-20, -26, 40, 5);
    ctx.fillStyle = '#74e6c5';
    ctx.fillRect(-19, -25, Math.max(0, (38 * eel.health) / eel.maxHealth), 3);

    ctx.font = 'bold 11px Georgia, "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#88ffe2';
    ctx.fillText('苍灯鳗 LANTERN-EEL', 0, -30);
    ctx.restore();
  }
}

function renderWickTenderCharacter(ctx) {
  const p = BRINEWICK_STATE.player;
  if (!p) return;

  ctx.save();
  ctx.translate(p.x, p.y);

  // Warm water/ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 15, 20, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  // Brine-Rake / Dipper Staff sweep arc when striking or gathering
  if (p.rakeSwingTimer > 0) {
    ctx.save();
    ctx.rotate(p.rakeSwingAngle);
    ctx.strokeStyle = 'rgba(255, 211, 107, 0.85)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 56, -0.85, 0.85);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(116, 230, 197, 0.7)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 64, -0.7, 0.7);
    ctx.stroke();
    ctx.restore();
  }

  // Brine-Rake staff held in hand
  ctx.save();
  ctx.rotate(p.facingAngle);
  ctx.strokeStyle = '#c89d66';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-8, 10);
  ctx.lineTo(36, 10);
  ctx.stroke();

  // Rake crossbar teeth
  ctx.strokeStyle = '#f5f0e6';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(36, 1);
  ctx.lineTo(36, 19);
  ctx.stroke();
  ctx.restore();

  // Short Indigo Oilcloth Coat with flaring hem & oxblood folk trim
  const sway = Math.sin(p.coatSway) * 2.5;
  ctx.fillStyle = p.hurtFlashTimer > 0 ? '#d94b38' : '#1b3352';
  ctx.strokeStyle = '#a83327';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-13, -6);
  ctx.lineTo(13, -6);
  ctx.lineTo(17 + sway, 15);
  ctx.lineTo(-17 + sway, 15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Waist amber wick-oil gourd
  ctx.fillStyle = '#e08a2b';
  ctx.beginPath();
  ctx.arc(12, 7, 5, 0, Math.PI * 2);
  ctx.fill();

  // Wide Salt-Stained Bamboo Hat (斗笠) with folk textile chevron weave band
  ctx.fillStyle = '#d8c59e';
  ctx.strokeStyle = '#5c4938';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, -4, 21, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Salt-stain crust patches on the bamboo hat brim
  ctx.fillStyle = 'rgba(245, 240, 230, 0.78)';
  ctx.beginPath();
  ctx.arc(-8, -9, 5.2, 0, Math.PI * 2);
  ctx.arc(9, 1, 4.2, 0, Math.PI * 2);
  ctx.fill();

  // Oxblood folk textile ring on bamboo hat crown
  ctx.strokeStyle = '#9e2c22';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, -4, 11, 0, Math.PI * 2);
  ctx.stroke();

  // Bamboo crown apex
  ctx.fillStyle = '#b59b72';
  ctx.beginPath();
  ctx.arc(0, -4, 5, 0, Math.PI * 2);
  ctx.fill();

  // Player nameplate
  ctx.font = 'bold 12px Georgia, "Noto Serif SC", serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#070e17';
  ctx.fillText('守芯人 WICK-TENDER', 1, -30);
  ctx.fillStyle = '#fff6d6';
  ctx.fillText('守芯人 WICK-TENDER', 0, -31);

  ctx.restore();
}

function renderWaterRipples(ctx) {
  for (const r of BRINEWICK_STATE.ripples) {
    const alpha = Math.max(0, 1 - r.age / r.maxAge);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.65, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function renderEmberParticlesAndFloatingTexts(ctx) {
  for (const pt of BRINEWICK_STATE.emberParticles) {
    const alpha = Math.max(0, 1 - pt.age / pt.maxAge);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const ft of BRINEWICK_STATE.floatingTexts) {
    const alpha = Math.max(0, 1 - ft.age / ft.duration);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 13px Georgia, "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    const textW = ctx.measureText(ft.label).width + 16;
    ctx.fillStyle = 'rgba(9, 17, 28, 0.84)';
    ctx.fillRect(ft.x - textW * 0.5, ft.y - 14, textW, 20);
    ctx.strokeStyle = ft.color;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(ft.x - textW * 0.5, ft.y - 14, textW, 20);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.label, ft.x, ft.y);
    ctx.restore();
  }
}

function renderAtmosphericOverlayAndLighting(ctx, w, h) {
  const t = BRINEWICK_STATE.elapsedSeconds;

  // Day sea-haze ribbons drifting across the estuary
  if (!BRINEWICK_STATE.isNight) {
    ctx.save();
    ctx.fillStyle = BRINEWICK_STATE.isDuskOrDawn
      ? 'rgba(224, 138, 43, 0.08)'
      : 'rgba(245, 240, 230, 0.06)';
    for (let i = 0; i < 4; i++) {
      const hy = 130 + i * 135 + Math.sin(t * 0.4 + i) * 18;
      ctx.fillRect(0, hy, w, 28);
    }
    ctx.restore();
  }

  // Night / Dusk ambient vignette centered on the Ritual Wick-Tower
  if (BRINEWICK_STATE.ambientLight < 0.92) {
    const cam = BRINEWICK_STATE.camera;
    const wickScreenX = w * 0.5 + (BRINEWICK_CONFIG.islandCenterX - cam.x);
    const wickScreenY = h * 0.5 + (BRINEWICK_CONFIG.islandCenterY - cam.y);
    const darkAlpha = Math.min(0.64, (1 - BRINEWICK_STATE.ambientLight) * 0.72);
    const lightRadius =
      (BRINEWICK_STATE.wickTowerBuilt ? 370 : 270) *
      (0.5 + 0.5 * (BRINEWICK_STATE.wickFlame / 100));

    const grad = ctx.createRadialGradient(
      wickScreenX,
      wickScreenY,
      Math.max(40, lightRadius * 0.35),
      wickScreenX,
      wickScreenY,
      Math.max(220, lightRadius * 1.65)
    );
    grad.addColorStop(0, 'rgba(255, 196, 92, 0.0)');
    grad.addColorStop(
      0.55,
      BRINEWICK_STATE.isDuskOrDawn
        ? `rgba(74, 28, 32, ${darkAlpha * 0.45})`
        : `rgba(10, 22, 40, ${darkAlpha * 0.55})`
    );
    grad.addColorStop(
      1,
      BRINEWICK_STATE.isDuskOrDawn
        ? `rgba(38, 18, 28, ${darkAlpha * 0.85})`
        : `rgba(6, 13, 25, ${darkAlpha})`
    );

    ctx.save();
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}
