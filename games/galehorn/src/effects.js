// Hit sparks, block flashes, dust, floating text, screen shake and the stage's rising embers:
// everything momentary that makes a hit land. The world reports what happened; this file turns
// each event into particles and draws them. Seeded from the same RNG as the match, so a shot
// scene repeats exactly. drawBack paints what sits behind the fighters (embers, dust), drawFront
// what sits above them (sparks, rings, text).
import { FIELD } from './config.js';

const MAX_PARTICLES = 420;
const MAX_EMBERS = 90;

export function createEffects(random) {
  const particles = [];
  const texts = [];
  let shakeMag = 0;
  let shakeX = 0;
  let shakeY = 0;
  let emberTimer = 0.4;

  function push(p) {
    if (particles.length >= MAX_PARTICLES) particles.shift();
    particles.push(p);
  }

  /** A hit: a white flash, a star burst and sparks flying off the contact point. */
  function spark(x, y, power, heavy) {
    push({ kind: 'flash', x, y, life: 0.14, maxLife: 0.14, size: 9 + power * 0.9 });
    const count = heavy ? 14 : 9;
    for (let i = 0; i < count; i += 1) {
      const angle = random() * Math.PI * 2;
      const speed = 170 + random() * (heavy ? 330 : 210);
      push({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 60,
        life: 0.2 + random() * 0.2,
        maxLife: 0.4,
        size: heavy ? 3.4 : 2.6,
        color: random() < 0.6 ? '#ffd97a' : '#ffffff',
      });
    }
    shake(heavy ? 6 : 3);
  }

  /** A block: a shield ring and cold-blue shards, much calmer than a hit. */
  function blockFlash(x, y) {
    push({ kind: 'ring', x, y, life: 0.26, maxLife: 0.26, size: 16, growth: 150, color: '#bfe6ff' });
    for (let i = 0; i < 6; i += 1) {
      const angle = (random() - 0.5) * 2.4;
      const speed = 120 + random() * 120;
      push({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.16 + random() * 0.1,
        maxLife: 0.26,
        size: 2.2,
        color: '#bfe6ff',
      });
    }
    text('BLOCKED', x, y - 26);
    shake(1.6);
  }

  /** The knock-out: a big flash, a shock ring and a spray of embers. */
  function koBurst(x, y) {
    push({ kind: 'flash', x, y, life: 0.3, maxLife: 0.3, size: 60 });
    push({ kind: 'ring', x, y, life: 0.5, maxLife: 0.5, size: 20, growth: 640, color: '#ffd97a' });
    for (let i = 0; i < 26; i += 1) {
      const angle = random() * Math.PI * 2;
      const speed = 200 + random() * 460;
      push({
        kind: 'spark',
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 120,
        life: 0.3 + random() * 0.35,
        maxLife: 0.65,
        size: 3.6,
        color: random() < 0.5 ? '#ffb066' : '#ffd97a',
      });
    }
    shake(9);
  }

  /** A special move announced with a ring at the fighter. */
  function specialRing(x, y, color) {
    push({ kind: 'ring', x, y: y - 50, life: 0.34, maxLife: 0.34, size: 14, growth: 320, color });
    shake(2);
  }

  function dust(x, y, soft) {
    for (let i = 0; i < (soft ? 3 : 7); i += 1) {
      push({
        kind: 'dust',
        x: x + (random() - 0.5) * 18,
        y: y - 2,
        vx: (random() - 0.5) * (soft ? 60 : 190),
        vy: -20 - random() * (soft ? 30 : 90),
        life: 0.3 + random() * 0.25,
        maxLife: 0.55,
        size: 3 + random() * 4,
        color: 'rgba(150, 160, 180, 0.5)',
      });
    }
  }

  function text(value, x, y) {
    if (texts.length > 8) texts.shift();
    texts.push({ value, x, y, life: 0.7, maxLife: 0.7 });
  }

  function shake(mag) {
    shakeMag = Math.max(shakeMag, mag);
  }

  /** Feed the world's events in; each becomes the particles that sell it. */
  function onEvents(events, fighters) {
    for (const e of events) {
      if (e.type === 'hit') spark(e.x, e.y, e.power, e.heavy);
      else if (e.type === 'block') blockFlash(e.x, e.y);
      else if (e.type === 'ko') koBurst(e.x, e.y);
      else if (e.type === 'jump') dust(e.x, e.y, true);
      else if (e.type === 'land') dust(e.x, e.y, e.soft);
      else if (e.type === 'special' && fighters) specialRing(fighters[e.who].x, fighters[e.who].y, e.who === 0 ? '#7fe8ee' : '#ffb066');
    }
  }

  function update(dt) {
    shakeMag = Math.max(0, shakeMag - dt * 22);
    if (shakeMag > 0.05) {
      shakeX = (random() * 2 - 1) * shakeMag;
      shakeY = (random() * 2 - 1) * shakeMag * 0.55;
    } else {
      shakeX = 0;
      shakeY = 0;
      shakeMag = 0;
    }
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      if (p.kind === 'spark' || p.kind === 'dust') {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += (p.kind === 'dust' ? -40 : 700) * dt;
        p.vx -= Math.sign(p.vx) * Math.min(Math.abs(p.vx), 300 * dt);
      } else if (p.kind === 'ring') {
        p.size += p.growth * dt;
      } else if (p.kind === 'ember') {
        p.y -= p.rise * dt;
        p.x += Math.sin(p.life * 3 + p.phase) * 12 * dt;
      }
    }
    for (let i = texts.length - 1; i >= 0; i -= 1) {
      texts[i].life -= dt;
      texts[i].y -= 26 * dt;
      if (texts[i].life <= 0) texts.splice(i, 1);
    }
    // The forge never stops: embers drift up from the floor at a steady rate.
    emberTimer -= dt;
    while (emberTimer <= 0) {
      emberTimer += 0.22 + random() * 0.3;
      if (particles.length < MAX_PARTICLES - 8) {
        push({
          kind: 'ember',
          x: 60 + random() * (FIELD.width - 120),
          y: FIELD.groundY + 10 + random() * 40,
          life: 2.6 + random() * 2.4,
          maxLife: 5,
          size: 1.6 + random() * 1.8,
          rise: 26 + random() * 34,
          phase: random() * 6,
          color: random() < 0.7 ? '#e0803a' : '#f2c94c',
        });
      }
    }
  }

  function drawBack(ctx) {
    for (const p of particles) {
      if (p.kind !== 'ember' && p.kind !== 'dust') continue;
      const a = p.kind === 'ember' ? Math.min(1, p.life * 0.5) * 0.55 : Math.min(1, p.life * 3) * 0.6;
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawFront(ctx) {
    for (const p of particles) {
      if (p.kind === 'ember' || p.kind === 'dust') continue;
      const t = p.life / p.maxLife;
      if (p.kind === 'flash') {
        ctx.globalAlpha = t * 0.85;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * t), 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'ring') {
        ctx.globalAlpha = t * 0.8;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.kind === 'spark') {
        ctx.globalAlpha = Math.min(1, t * 2.2);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = p.size;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    for (const t of texts) {
      ctx.globalAlpha = Math.min(1, t.life * 3);
      ctx.font = 'bold 17px system-ui, -apple-system, "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#bfe6ff';
      ctx.fillText(t.value, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }

  function reset() {
    particles.length = 0;
    texts.length = 0;
    shakeMag = 0;
    shakeX = 0;
    shakeY = 0;
    emberTimer = 0.4;
  }

  return { onEvents, update, drawBack, drawFront, reset, shakeOffset: () => ({ x: shakeX, y: shakeY }) };
}
