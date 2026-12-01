import { TAU, clamp, randomSource } from './config.js';

export class WorkshopEffects {
  constructor(seed, audio = null) {
    this.random = randomSource(seed ^ 0x89da);
    this.audio = audio;
    this.particles = [];
    this.rings = [];
    this.trails = new Map();
    this.shake = 0;
    this.tick = 0;
  }

  particle(x, y, kind, speed, life, color) {
    const angle = this.random() * TAU;
    this.particles.push({
      x, y, kind, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 0.75,
      r: kind === 'dust' ? 3 + this.random() * 9 : 1 + this.random() * 3,
      life, max: life, color, angle,
    });
  }

  impact(x, y, speed, material) {
    const count = Math.min(16, Math.floor(3 + speed * 0.52));
    for (let i = 0; i < count; i++) {
      const kind = i < 3 ? 'dust' : material === 'iron' ? 'spark' : 'chip';
      const color = kind === 'spark' ? '#ffe29a' : kind === 'chip' ? '#e2a565' : '#efc495';
      this.particle(x, y, kind, 0.65 + speed * 0.19 * this.random(), 24 + this.random() * 25, color);
    }
    this.shake = Math.max(this.shake, clamp(speed * 0.21 - 0.75, 0, 3.6));
    this.audio?.impact(speed, material);
  }

  launch(x, y) {
    for (let i = 0; i < 16; i++) this.particle(x, y, 'dust', 0.3 + this.random() * 2.5, 24 + this.random() * 30, '#f5d3a4');
    this.audio?.launch();
  }

  blast(x, y, radius) {
    this.rings.push({ x, y, radius, life: 42, max: 42 });
    for (let i = 0; i < 70; i++) {
      const kind = i < 28 ? 'dust' : i < 47 ? 'spark' : 'chip';
      const color = kind === 'dust' ? '#f5ba76' : kind === 'spark' ? '#ffe4a1' : '#b86940';
      this.particle(x, y, kind, 0.9 + this.random() * (kind === 'dust' ? 5.1 : 13), 29 + this.random() * 44, color);
    }
    this.shake = 6;
    this.audio?.blast();
  }

  step(world) {
    this.tick++;
    this.shake *= 0.942;
    for (const effect of this.particles) {
      effect.x += effect.vx * 0.5;
      effect.y += effect.vy * 0.5;
      effect.vy += effect.kind === 'dust' ? -0.012 : 0.112;
      effect.angle += 0.09;
      effect.life--;
    }
    this.particles = this.particles.filter(effect => effect.life > 0).slice(-260);
    this.rings = this.rings.filter(ring => --ring.life > 0);

    if (this.tick % 4) return;
    for (const [id, trail] of this.trails) {
      while (trail[0] && this.tick - trail[0].tick > 70) trail.shift();
      if (!trail.length) this.trails.delete(id);
    }
    for (const part of world.parts) {
      if (part.kind !== 'cart' && part.kind !== 'charge') continue;
      const { position, velocity } = part.body;
      if (Math.hypot(velocity.x, velocity.y) < 2.0) continue;
      if (this.tick % 8 === 0 && part.kind === 'cart') {
        this.particle(position.x - 37, position.y + 25, 'dust', 1.6, 31, '#f9d9aa');
      }
      if (part.kind === 'charge' && part.armed && this.tick % 8 === 0) {
        this.particle(position.x - 11, position.y + 6, 'spark', 1.3, 27, '#ffdb87');
      }
      const trail = this.trails.get(part.id) ?? [];
      trail.push({ ...position, armed: part.armed, tick: this.tick });
      this.trails.set(part.id, trail);
    }
  }

  offset() {
    return {
      x: Math.cos(this.tick * 1.91) * this.shake,
      y: Math.sin(this.tick * 2.31) * this.shake * 0.64,
    };
  }

  drawUnder(ctx) {
    for (const trail of this.trails.values()) {
      for (const point of trail) {
        const t = 1 - (this.tick - point.tick) / 70;
        ctx.globalAlpha = t * (point.armed ? 0.88 : 0.28);
        ctx.fillStyle = point.armed ? '#fff0b2' : '#e8f7df';
        ctx.beginPath();
        ctx.arc(point.x, point.y + (point.armed ? 0 : 17), 1.2 + t * 2.1, 0, TAU);
        ctx.fill();
        if (point.armed) {
          ctx.strokeStyle = '#966038';
          ctx.lineWidth = 0.9;
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  drawOver(ctx) {
    for (const ring of this.rings) {
      const age = 1 - ring.life / ring.max;
      ctx.globalAlpha = (1 - age) * 0.6;
      ctx.strokeStyle = '#fff1ad';
      ctx.lineWidth = (1 - age) * 3;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.radius * (0.10 + age), 0, TAU);
      ctx.stroke();
    }
    for (const effect of this.particles) {
      const opacity = clamp(effect.life / (effect.max * 0.76), 0, 1);
      ctx.globalAlpha = opacity * (effect.kind === 'dust' ? 0.19 : 0.91);
      ctx.fillStyle = effect.color;
      if (effect.kind === 'dust') {
        const radius = effect.r * (1 + (1 - opacity) * 1.1);
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, radius, 0, TAU);
        ctx.fill();
      } else {
        ctx.save();
        ctx.translate(effect.x, effect.y);
        ctx.rotate(effect.angle);
        ctx.fillRect(-effect.r, -1, effect.r * 2.5, effect.kind === 'spark' ? 2 : 3);
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
  }
}
