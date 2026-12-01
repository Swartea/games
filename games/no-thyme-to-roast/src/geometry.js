'use strict';

const Thyme = {};

(() => {
  const TAU = Math.PI * 2;
  const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const turn = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

  function random(seed) {
    return () => {
      seed = (seed + 0x6D2B79F5) | 0;
      let n = Math.imul(seed ^ (seed >>> 15), seed | 1);
      n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
      return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
    };
  }

  function inside(x, y, rect) {
    return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
  }

  function touches(x, y, radius, rect) {
    const dx = x - clamp(x, rect.x, rect.x + rect.w);
    const dy = y - clamp(y, rect.y, rect.y + rect.h);
    return dx * dx + dy * dy < radius * radius;
  }

  function clearPoint(stage, x, y, radius, aboveLow = false) {
    const b = stage.bounds;
    return x >= b.x + radius && x <= b.x + b.w - radius &&
      y >= b.y + radius && y <= b.y + b.h - radius &&
      !stage.blocks.some(block => (!aboveLow || !block.low) && touches(x, y, radius, block));
  }

  function moveOnFloor(stage, body, dx, dy, aboveLow = false) {
    if (clearPoint(stage, body.x + dx, body.y, body.radius, aboveLow)) body.x += dx;
    if (clearPoint(stage, body.x, body.y + dy, body.radius, aboveLow)) body.y += dy;
  }

  function rayBox(origin, dx, dy, rect, limit) {
    let near = 0;
    let far = limit;
    for (const [p, direction, edge, size] of [
      [origin.x, dx, rect.x, rect.w],
      [origin.y, dy, rect.y, rect.h],
    ]) {
      if (Math.abs(direction) < 0.0001) {
        if (p < edge || p > edge + size) return limit;
        continue;
      }
      const a = (edge - p) / direction;
      const b = (edge + size - p) / direction;
      near = Math.max(near, Math.min(a, b));
      far = Math.min(far, Math.max(a, b));
      if (near > far) return limit;
    }
    return near;
  }

  function sightDistance(stage, from, angle, limit) {
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    for (const box of stage.blocks) {
      if (!box.low) limit = Math.min(limit, rayBox(from, dx, dy, box, limit));
    }
    return limit;
  }

  function clearLine(stage, from, to, radius) {
    const steps = Math.max(1, Math.ceil(distance(from, to) / 10));
    for (let i = 1; i <= steps; i++) {
      if (!clearPoint(stage, lerp(from.x, to.x, i / steps), lerp(from.y, to.y, i / steps), radius)) return false;
    }
    return true;
  }

  function segmentDistance(x, y, a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const along = clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(x - a.x - dx * along, y - a.y - dy * along);
  }

  Object.assign(Thyme, { TAU, clamp, lerp, distance, turn, random, inside, touches, clearPoint, moveOnFloor, sightDistance, clearLine, segmentDistance });
})();
