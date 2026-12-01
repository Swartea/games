// Drawing only: the world's state, the effects and the current screen in, pixels out. The 1280x720
// arena is scaled to fit the window and centred; the margin is filled with the backdrop colour.
// Everything is flat-colour shapes drawn in code — no image assets — so the two fighters can be
// given genuinely different silhouettes (WISP slim with a scarf and a sabre, ANVIL broad with
// horns and a hammer) and the stage stays dark and quiet behind them.
import { FIELD, FIGHTER_COLOR, FONT, LEGEND, METER, PALETTE, ROUND } from './config.js';
import { PHASE_FIGHT, PHASE_INTRO, PHASE_KO, PHASE_MATCH_END, PHASE_ROUND_END, ST_ATTACK, ST_BLOCK, ST_HURT, ST_IDLE, ST_JUMP, ST_KO, ST_WALK } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_FIGHT = 'fight';

function easeOutBack(t) {
  const c = 1.7;
  const u = t - 1;
  return 1 + (c + 1) * u * u * u + c * u * u;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  // Delayed health: the red trail that drains toward the bar's new level a beat after a hit.
  const trails = [100, 100];
  let lastTime = 0;

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fontCache = new Map();
  function text(value, x, y, size, color, align = 'center', weight = '', letterSpacing = 0) {
    const key = `${size}|${weight}|${letterSpacing}`;
    if (!fontCache.has(key)) fontCache.set(key, `${weight ? weight + ' ' : ''}${size}px ${FONT}`);
    ctx.font = fontCache.get(key);
    ctx.fillStyle = color;
    ctx.textAlign = align;
    if ('letterSpacing' in ctx) ctx.letterSpacing = letterSpacing + 'px';
    ctx.fillText(value, x, y);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  }

  // ---- the stage: The Cinder Forge, kept dark and quiet so the fighters read instantly ----

  const skyline = [];
  {
    let x = -20;
    let seed = 7;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    while (x < FIELD.width + 40) {
      const w = 60 + rand() * 130;
      const h = 90 + rand() * 210;
      const chimneys = rand() < 0.6 ? (rand() < 0.5 ? 1 : 2) : 0;
      skyline.push({ x, w, h, chimneys, windows: 1 + Math.floor(rand() * 3), windowX: rand(), winY: 0.35 + rand() * 0.4 });
      x += w + 6 + rand() * 26;
    }
  }

  function drawStage(time) {
    const sky = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
    sky.addColorStop(0, PALETTE.skyTop);
    sky.addColorStop(1, PALETTE.skyBottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    // Far silhouettes: forge halls and chimney stacks, a few windows glowing warm.
    for (const b of skyline) {
      ctx.fillStyle = PALETTE.far;
      ctx.fillRect(b.x, FIELD.groundY - b.h, b.w, b.h);
      for (let c = 0; c < b.chimneys; c += 1) {
        const cw = 16 + c * 5;
        ctx.fillRect(b.x + 10 + c * 26, FIELD.groundY - b.h - 34 - c * 16, cw, 50 + c * 16);
      }
      for (let w = 0; w < b.windows; w += 1) {
        ctx.globalAlpha = 0.34 + 0.1 * Math.sin(time * 1.3 + w * 2 + b.windowX * 9);
        ctx.fillStyle = PALETTE.windowGlow;
        ctx.fillRect(b.x + 8 + ((b.windowX * 13 + w * 22) % Math.max(1, b.w - 30)), FIELD.groundY - b.h * b.winY, 10, 14);
      }
      ctx.globalAlpha = 1;
    }

    // Mid beams under the skyline.
    ctx.fillStyle = PALETTE.beam;
    ctx.fillRect(0, FIELD.groundY - 74, FIELD.width, 10);
    ctx.fillRect(0, FIELD.groundY - 52, FIELD.width, 6);

    // The floor slab, its lit edge and the ember glow under the fighters' feet.
    ctx.fillStyle = PALETTE.floor;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = PALETTE.floorEdge;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 3);
    ctx.fillStyle = PALETTE.floorGlow;
    ctx.fillRect(0, FIELD.groundY + 3, FIELD.width, 7);
    for (let i = 0; i < 7; i += 1) {
      const x = 90 + i * 190;
      ctx.globalAlpha = 0.12 + 0.08 * Math.sin(time * 2 + i * 1.7);
      ctx.fillStyle = PALETTE.windowGlow;
      ctx.fillRect(x, FIELD.groundY + 22, 60, 4);
    }
    ctx.globalAlpha = 1;
  }

  // ---- fighters ----

  function limb(x1, y1, x2, y2, width, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  /**
   * Where the body leans and the striking hand sits for the current swing.
   * wind: pulled back for the wind-up; ext: 0..1 extension through active; both ease out.
   */
  function attackPose(f) {
    const m = f.move;
    const t = f.stateTime;
    let wind = 0;
    let ext = 0;
    if (t < m.startup) {
      wind = Math.min(1, t / m.startup);
      ext = wind * 0.2;
    } else if (t < m.startup + m.active) {
      ext = 1;
    } else {
      const r = Math.min(1, (t - m.startup - m.active) / m.recovery);
      ext = 1 - r;
      wind = r * 0.25;
    }
    return { wind, ext, active: t >= m.startup && t < m.startup + m.active };
  }

  /** The translucent swing cone that shows a move's reach while it is live. */
  function drawStrikeArc(f) {
    if (f.state !== ST_ATTACK || !f.move) return;
    const pose = attackPose(f);
    if (!pose.active && pose.wind < 0.4) return;
    const m = f.move;
    const color = FIGHTER_COLOR[f.meta.key].accent;
    const front = f.x + f.facing * (f.meta.width / 2);
    const tip = front + f.facing * m.reach;
    const pivotY = f.y - m.strikeY;
    const yTop = pivotY - m.height / 2;
    ctx.globalAlpha = pose.active ? 0.3 : 0.13;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(front, pivotY);
    ctx.lineTo(tip, yTop);
    ctx.lineTo(tip, yTop + m.height);
    ctx.closePath();
    ctx.fill();
    if (pose.active) {
      // The reach line: a bright edge at the cone's far end, so the tip of the range reads.
      ctx.globalAlpha = 0.9;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(tip, yTop + m.height * 0.18);
      ctx.lineTo(tip, yTop + m.height * 0.82);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawShadow(f) {
    const air = Math.max(0, FIELD.groundY - f.y);
    const shrink = 1 - Math.min(0.5, air / 300);
    ctx.globalAlpha = 0.32 * shrink;
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.ellipse(f.x, FIELD.groundY + 8, f.meta.width * 0.75 * shrink, 7 * shrink, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  /** WISP: slim, hooded, scarf trailing, one thin sabre. */
  function drawWisp(f, time) {
    const c = FIGHTER_COLOR.wisp;
    const meta = f.meta;
    const face = f.facing;
    let crouch = 0;
    let lean = 0;
    let bob = Math.sin(time * 3.2 + f.index * 2.1) * 2;
    let legSwing = 0;
    let armExt = 0;
    let wind = 0;
    if (f.state === ST_WALK) {
      legSwing = Math.sin(f.stateTime * 11) * 13;
      bob = Math.abs(Math.sin(f.stateTime * 11)) * -2;
      lean = 0.08 * face;
    } else if (f.state === ST_JUMP) {
      crouch = 0.35;
    } else if (f.state === ST_BLOCK) {
      crouch = 0.22;
      lean = -0.06 * face;
      armExt = 0.5;
    } else if (f.state === ST_ATTACK) {
      const pose = attackPose(f);
      wind = pose.wind;
      armExt = pose.ext;
      lean = (pose.ext * 0.34 - pose.wind * 0.3) * face;
    } else if (f.state === ST_HURT) {
      lean = -0.3 * face;
      armExt = -0.2;
    }
    const hipY = f.y - meta.legLen * (1 - crouch * 0.3) + bob;
    const shoulderY = hipY - meta.torsoLen;
    const headY = shoulderY - meta.headR - 3;

    // Legs.
    const stride = f.state === ST_WALK ? legSwing : f.state === ST_JUMP ? 0 : 7;
    const footL = f.state === ST_JUMP ? { x: f.x - 10 * face, y: f.y - 18 } : { x: f.x + stride - 9, y: f.y - Math.max(0, Math.sin(f.stateTime * 11)) * (f.state === ST_WALK ? 6 : 0) };
    const footR = f.state === ST_JUMP ? { x: f.x + 12 * face, y: f.y - 14 } : { x: f.x - stride + 9, y: f.y - Math.max(0, -Math.sin(f.stateTime * 11)) * (f.state === ST_WALK ? 6 : 0) };
    limb(f.x - 5, hipY, footL.x, footL.y, 8, c.dark);
    limb(f.x + 5, hipY, footR.x, footR.y, 8, c.body);

    // Scarf: a ribbon trailing behind the shoulders, streaming against where she faces.
    ctx.strokeStyle = c.accent;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(f.x - face * 6, shoulderY + 4);
    ctx.quadraticCurveTo(f.x - face * 26, shoulderY + 2 + Math.sin(time * 5) * 3, f.x - face * 40, shoulderY + 10 + Math.sin(time * 5 + 1) * 5);
    ctx.stroke();

    // Torso, leaning with the swing.
    const shoulderX = f.x + Math.sin(lean) * meta.torsoLen * 0.5;
    limb(f.x, hipY + 2, shoulderX, shoulderY, 15, c.body);
    ctx.fillStyle = c.dark;
    ctx.fillRect(shoulderX - 8 * face, shoulderY - 2, 16, 7);

    // Head with a pointed hood.
    const headX = shoulderX + Math.sin(lean) * 14;
    ctx.fillStyle = c.body;
    ctx.beginPath();
    ctx.arc(headX, headY, meta.headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(headX - face * 2, headY - meta.headR + 2);
    ctx.lineTo(headX - face * 16, headY - 1);
    ctx.lineTo(headX - face * 1, headY + 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0e1116';
    ctx.fillRect(headX + face * 2, headY - 4, 7 * face, 3);

    // Front arm and sabre: pulled back on the wind-up, thrown out through the strike.
    const handX = shoulderX + face * (10 + armExt * (f.move ? f.move.reach * 0.52 : 16) - wind * 14);
    const handY = shoulderY + 8 - armExt * 6 + wind * 6;
    limb(shoulderX, shoulderY + 6, handX, handY, 7, c.body);
    if (f.state === ST_ATTACK || f.state === ST_BLOCK || f.state === ST_HURT || f.state === ST_IDLE || f.state === ST_WALK) {
      const guard = f.state === ST_BLOCK ? -0.9 : 0.15 - wind * 0.9 + armExt * 0.1;
      ctx.strokeStyle = c.bright;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(handX, handY);
      ctx.lineTo(handX + face * Math.cos(guard) * 52, handY + Math.sin(guard) * 52 * (f.state === ST_BLOCK ? -1 : 1) * (f.state === ST_BLOCK ? 0.4 : 1));
      ctx.stroke();
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(handX, handY);
      ctx.lineTo(handX + face * Math.cos(guard) * 52, handY + Math.sin(guard) * 52 * (f.state === ST_BLOCK ? -1 : 1) * (f.state === ST_BLOCK ? 0.4 : 1));
      ctx.stroke();
    }

    // The block reads: a shimmering guard arc in front.
    if (f.state === ST_BLOCK) {
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(f.x + face * 16, f.y - meta.height * 0.5, 30, -1.2 + (face < 0 ? Math.PI : 0), 1.2 + (face < 0 ? Math.PI : 0));
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  /** ANVIL: broad, horned, both hands on a massive hammer. */
  function drawAnvil(f, time) {
    const c = FIGHTER_COLOR.anvil;
    const meta = f.meta;
    const face = f.facing;
    let crouch = 0;
    let lean = 0;
    let bob = Math.sin(time * 2.6 + f.index * 2.1) * 1.6;
    let legSwing = 0;
    let armExt = 0;
    let wind = 0;
    if (f.state === ST_WALK) {
      legSwing = Math.sin(f.stateTime * 9) * 10;
      lean = 0.06 * face;
    } else if (f.state === ST_JUMP) {
      crouch = 0.4;
    } else if (f.state === ST_BLOCK) {
      crouch = 0.18;
      lean = -0.05 * face;
      armExt = 0.4;
    } else if (f.state === ST_ATTACK) {
      const pose = attackPose(f);
      wind = pose.wind;
      armExt = pose.ext;
      lean = (pose.ext * 0.3 - pose.wind * 0.38) * face;
    } else if (f.state === ST_HURT) {
      lean = -0.26 * face;
    }
    const hipY = f.y - meta.legLen * (1 - crouch * 0.3) + bob;
    const shoulderY = hipY - meta.torsoLen;
    const headY = shoulderY - meta.headR - 2;

    // Legs, thick and planted.
    const stride = f.state === ST_WALK ? legSwing : 9;
    const footL = f.state === ST_JUMP ? { x: f.x - 14 * face, y: f.y - 16 } : { x: f.x + stride - 12, y: f.y };
    const footR = f.state === ST_JUMP ? { x: f.x + 14 * face, y: f.y - 12 } : { x: f.x - stride + 12, y: f.y };
    limb(f.x - 8, hipY, footL.x, footL.y, 13, c.dark);
    limb(f.x + 8, hipY, footR.x, footR.y, 13, c.body);

    // Torso: a wide trapezoid slab.
    const shoulderX = f.x + Math.sin(lean) * meta.torsoLen * 0.4;
    ctx.fillStyle = c.body;
    ctx.beginPath();
    ctx.moveTo(shoulderX - 17, shoulderY);
    ctx.lineTo(shoulderX + 17, shoulderY);
    ctx.lineTo(f.x + 14, hipY + 4);
    ctx.lineTo(f.x - 14, hipY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = c.dark;
    ctx.fillRect(shoulderX - 19, shoulderY - 4, 38, 8);

    // Head with two horns.
    const headX = shoulderX + Math.sin(lean) * 12;
    ctx.fillStyle = c.body;
    ctx.beginPath();
    ctx.arc(headX, headY, meta.headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c.bright;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(headX - face * 8, headY - 6);
    ctx.quadraticCurveTo(headX - face * 20, headY - 12, headX - face * 17, headY - 20);
    ctx.stroke();
    ctx.fillStyle = '#0e1116';
    ctx.fillRect(headX + face * 1, headY - 4, 9 * face, 4);

    // Arms and the hammer: raised behind on the wind-up, slammed out through the strike.
    const swing = -wind * 1.15 + armExt * 1.05;
    const handX = shoulderX + face * (14 + armExt * (f.move ? f.move.reach * 0.4 : 14));
    const handY = shoulderY + 10 - Math.sin(swing) * 26 + armExt * 6;
    limb(shoulderX - face * 8, shoulderY + 6, handX - face * 10, handY + 6, 9, c.dark);
    limb(shoulderX + face * 8, shoulderY + 6, handX, handY, 9, c.body);
    const angle = face > 0 ? swing : Math.PI - swing;
    const hx = handX + Math.cos(angle) * 30;
    const hy = handY + Math.sin(angle) * 30;
    limb(handX, handY, hx, hy, 7, c.handle);
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(angle + (face > 0 ? 0.5 : -0.5));
    ctx.fillStyle = c.hammer;
    ctx.fillRect(-14, -16, 28, 32);
    ctx.fillStyle = '#7d858f';
    ctx.fillRect(-14, -16, 28, 6);
    ctx.restore();

    if (f.state === ST_BLOCK) {
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = c.accent;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(f.x + face * 18, f.y - meta.height * 0.5, 34, -1.2 + (face < 0 ? Math.PI : 0), 1.2 + (face < 0 ? Math.PI : 0));
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  /** Downed: the body rotates to the floor and stays there. */
  function drawKo(f) {
    const c = FIGHTER_COLOR[f.meta.key];
    const face = f.facing;
    const drop = Math.min(1, f.koTime * 2.4);
    ctx.save();
    ctx.translate(f.x, FIELD.groundY - 10);
    ctx.rotate(face * -1.45 * drop);
    ctx.translate(-f.x, -(FIELD.groundY - 10));
    const meta = f.meta;
    const hipY = f.y - meta.legLen * 0.6;
    const shoulderY = hipY - meta.torsoLen;
    limb(f.x - 6, hipY, f.x - 18, f.y, 9, c.dark);
    limb(f.x + 6, hipY, f.x + 16, f.y, 9, c.body);
    limb(f.x, hipY + 2, f.x, shoulderY, meta.key === 'anvil' ? 20 : 14, c.body);
    const headY = shoulderY - meta.headR - 2;
    ctx.fillStyle = c.body;
    ctx.beginPath();
    ctx.arc(f.x, headY, meta.headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0e1116';
    ctx.fillRect(f.x + 2, headY - 3, 8, 3);
    ctx.restore();
  }

  function drawFighter(f, time) {
    drawShadow(f);
    drawStrikeArc(f);
    if (f.state === ST_KO) {
      drawKo(f);
      return;
    }
    if (f.meta.key === 'wisp') drawWisp(f, time);
    else drawAnvil(f, time);
    // A fresh hit flashes the fighter white for a couple of frames.
    if (f.hitFlash > 0) {
      ctx.globalAlpha = Math.min(0.8, f.hitFlash * 9);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(f.x - f.meta.width / 2, f.y - f.meta.height, f.meta.width, f.meta.height);
      ctx.globalAlpha = 1;
    }
  }

  // ---- HUD: health bars, meters, round pips, clock, legend ----

  function barPath(x, y, w, h, mirror) {
    const skew = 14;
    ctx.beginPath();
    if (!mirror) {
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w - skew, y + h);
      ctx.lineTo(x, y + h);
    } else {
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w, y + h);
      ctx.lineTo(x + skew, y + h);
    }
    ctx.closePath();
  }

  function drawHealthBar(f, i) {
    const mirror = i === 1;
    const w = 500;
    const h = 26;
    const y = 36;
    const x = mirror ? FIELD.width - 44 - w : 44;
    barPath(x, y, w, h, mirror);
    ctx.fillStyle = PALETTE.barBack;
    ctx.fill();
    const clip = (fraction, color) => {
      ctx.save();
      barPath(x, y, w, h, mirror);
      ctx.clip();
      const fw = w * Math.max(0, Math.min(1, fraction));
      ctx.fillStyle = color;
      if (mirror) ctx.fillRect(x + w - fw, y - 4, fw, h + 8);
      else ctx.fillRect(x, y - 4, fw, h + 8);
      ctx.restore();
    };
    clip(trails[i] / 100, PALETTE.barTrail);
    clip(f.hp / 100, FIGHTER_COLOR[f.meta.key].body);
    barPath(x, y, w, h, mirror);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(f.meta.name, mirror ? x + w - 6 : x + 6, y + h + 18, 17, PALETTE.text, mirror ? 'right' : 'left', 'bold', 2);
  }

  function drawMeter(f, i) {
    const mirror = i === 1;
    const w = 330;
    const h = 9;
    const y = 92;
    const x = mirror ? FIELD.width - 44 - w : 44;
    ctx.fillStyle = PALETTE.barBack;
    ctx.fillRect(x, y, w, h);
    const fw = w * (f.meter / METER.max);
    const full = f.meter >= METER.max;
    ctx.fillStyle = full ? PALETTE.accent : FIGHTER_COLOR[f.meta.key].accent;
    if (mirror) ctx.fillRect(x + w - fw, y, fw, h);
    else ctx.fillRect(x, y, fw, h);
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.strokeRect(x - 0.5, y - 0.5, w + 1, h + 1);
    if (full) {
      ctx.globalAlpha = 0.6 + 0.4 * Math.sin(f.index * 3 + f.meter);
      text(mirror ? 'SPECIAL READY  ◀' : '▶ SPECIAL READY', mirror ? x + w : x, y + 22, 14, PALETTE.accent, mirror ? 'right' : 'left', 'bold');
      ctx.globalAlpha = 1;
    }
  }

  function drawRoundPips(wins, i) {
    const mirror = i === 1;
    const cx = mirror ? FIELD.width / 2 + 40 : FIELD.width / 2 - 40;
    for (let p = 0; p < ROUND.wins; p += 1) {
      const x = mirror ? cx + p * 26 : cx - p * 26;
      const filled = p < wins;
      ctx.save();
      ctx.translate(x, 66);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = filled ? FIGHTER_COLOR[i === 0 ? 'wisp' : 'anvil'].body : PALETTE.barBack;
      ctx.strokeStyle = PALETTE.panelEdge;
      ctx.lineWidth = 2;
      ctx.fillRect(-7, -7, 14, 14);
      ctx.strokeRect(-7, -7, 14, 14);
      ctx.restore();
    }
  }

  function drawLegend() {
    ctx.globalAlpha = 0.85;
    text(LEGEND.p1, 44, FIELD.height - 14, 14, PALETTE.muted, 'left');
    text(LEGEND.p2, FIELD.width - 44, FIELD.height - 14, 14, PALETTE.muted, 'right');
    ctx.globalAlpha = 1;
  }

  function drawHud(state, time, lite) {
    for (let i = 0; i < 2; i += 1) {
      const f = state.fighters[i];
      drawHealthBar(f, i);
      drawMeter(f, i);
      if (!lite) drawRoundPips(state.roundWins[i], i);
    }
    if (!lite) {
      const t = Math.ceil(state.timer);
      text(String(t), FIELD.width / 2, 64, 44, t <= 10 ? PALETTE.danger : PALETTE.accent, 'center', 'bold');
      text('ROUND ' + state.round, FIELD.width / 2, 118, 15, PALETTE.muted, 'center', 'bold', 3);
    }
    drawLegend();
  }

  // ---- banners: round intro, FIGHT, K.O., round and match results ----

  function banner(value, y, size, color, phaseTime, sub) {
    const pop = easeOutBack(Math.min(1, phaseTime * 3.4));
    ctx.save();
    ctx.translate(FIELD.width / 2, y);
    ctx.scale(pop, pop);
    ctx.globalAlpha = 0.92;
    text(value, 0, 0, size, color, 'center', 'bold', 4);
    if (sub) text(sub, 0, size * 0.62, size * 0.34, PALETTE.text, 'center', 'bold', 3);
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function drawBanners(state) {
    const p = state.phase;
    const t = state.phaseTime;
    if (p === PHASE_INTRO) {
      if (t < ROUND.intro * 0.62) banner('ROUND ' + state.round, 300, 64, PALETTE.text, t);
      else banner('FIGHT', 300, 84, PALETTE.accent, (t - ROUND.intro * 0.62) * 2);
    } else if (p === PHASE_KO) {
      if (t < 0.14) {
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 1 - t / 0.14;
        ctx.fillRect(0, 0, FIELD.width, FIELD.height);
        ctx.globalAlpha = 1;
      }
      banner('K.O.', 300, 110, PALETTE.danger, t);
    } else if (p === PHASE_ROUND_END) {
      if (state.roundWinner >= 0) {
        const f = state.fighters[state.roundWinner];
        banner(
          f.meta.name + ' WINS THE ROUND',
          300,
          52,
          FIGHTER_COLOR[f.meta.key].body,
          t,
          state.finishKind === 'ko' ? 'K.O.' : 'TIME UP',
        );
      } else {
        banner('TIME UP — DRAW', 300, 52, PALETTE.text, t);
      }
    } else if (p === PHASE_MATCH_END) {
      const f = state.fighters[state.matchWinner];
      banner(
        f.meta.name + ' WINS THE MATCH',
        290,
        58,
        FIGHTER_COLOR[f.meta.key].body,
        t,
        'PRESS SPACE TO REMATCH',
      );
    }
  }

  // ---- the versus screen: the cover shot — both fighters, names, controls, move ranges ----

  /** One row of three mini bars — light, heavy, special — each bar's length is the move's reach. */
  function rangeChart(panelX, panelY, meta) {
    const scale = 100 / 214; // the longest reach (ANVIL's QUAKE SLAM) fills the 100px track
    const rows = [
      ['LIGHT', meta.moves.light],
      ['HEAVY', meta.moves.heavy],
      ['SPECIAL', meta.moves.special],
    ];
    text('RANGE', panelX + 478, panelY + 30, 13, PALETTE.muted, 'right', 'bold', 2);
    rows.forEach(([label, move], i) => {
      const gx = panelX + 22 + i * 156;
      text(`${label} ${Math.round(move.reach)}`, gx, panelY + 104, 12, PALETTE.muted, 'left', 'bold');
      ctx.fillStyle = PALETTE.barBack;
      ctx.fillRect(gx, panelY + 110, 100, 9);
      ctx.fillStyle = FIGHTER_COLOR[meta.key].body;
      ctx.fillRect(gx, panelY + 110, move.reach * scale, 9);
      ctx.strokeStyle = PALETTE.panelEdge;
      ctx.strokeRect(gx - 0.5, panelY + 109.5, 100, 10);
    });
  }

  function drawTitle(state, time) {
    text('GALEHORN', FIELD.width / 2, 148, 92, PALETTE.text, 'center', 'bold', 10);
    ctx.fillStyle = PALETTE.windowGlow;
    ctx.fillRect(FIELD.width / 2 - 240, 176, 480, 3);
    text('ANVIL  vs  WISP  ·  best of three rounds  ·  K.O. or time up', FIELD.width / 2, 208, 20, PALETTE.muted, 'center', '', 2);

    const panels = [
      { x: 80, who: 0, head: 'P1 · WISP — THE GALE BLADE', lines: 'A D move   W jump   S block\nF light   G heavy   F+G special' },
      { x: 700, who: 1, head: 'P2 · ANVIL — THE FORGE HORN', lines: '◀ ▶ move   ▲ jump   ▼ block\nK light   L heavy   K+L special' },
    ];
    for (const panel of panels) {
      const meta = state.fighters[panel.who].meta;
      ctx.fillStyle = PALETTE.panel;
      ctx.strokeStyle = PALETTE.panelEdge;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(panel.x, 274, 500, 130, 10);
      ctx.fill();
      ctx.stroke();
      text(panel.head, panel.x + 22, 304, 17, FIGHTER_COLOR[meta.key].body, 'left', 'bold', 1);
      panel.lines.split('\n').forEach((line, i) => {
        text(line, panel.x + 22, 330 + i * 22, 15, PALETTE.text, 'left');
      });
      rangeChart(panel.x, 274, meta);
    }
    ctx.globalAlpha = 0.65 + 0.35 * Math.sin(time * 4);
    text('PRESS SPACE TO FIGHT', FIELD.width / 2, 470, 26, PALETTE.accent, 'center', 'bold', 6);
    ctx.globalAlpha = 1;
    drawLegend();
  }

  // ---- one draw call from main.js ----

  function draw(state, effects, screen, time, paused) {
    const dt = Math.max(0, Math.min(0.1, time - lastTime));
    lastTime = time;
    for (let i = 0; i < 2; i += 1) trails[i] = Math.max(state.fighters[i].hp, trails[i] - dt * 26);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = PALETTE.backdrop;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const shake = effects.shakeOffset();
    ctx.setTransform(view.scale, 0, 0, view.scale, view.x + shake.x * view.scale, view.y + shake.y * view.scale);
    ctx.beginPath();
    ctx.rect(-40, -40, FIELD.width + 80, FIELD.height + 80);
    ctx.clip();

    drawStage(time);
    effects.drawBack(ctx);
    drawFighter(state.fighters[0], time);
    drawFighter(state.fighters[1], time);
    effects.drawFront(ctx);

    if (screen === SCREEN_FIGHT) {
      drawHud(state, time);
      drawBanners(state);
    } else {
      drawTitle(state, time);
      drawHud(state, time, true);
    }
    if (paused) {
      ctx.fillStyle = 'rgba(6, 8, 12, 0.6)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      banner('PAUSED', 320, 56, PALETTE.text, 0.4, 'P TO RESUME');
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  return { draw, resize };
}
