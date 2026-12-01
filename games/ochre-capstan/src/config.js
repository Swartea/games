export const WIDTH = 1280;
export const HEIGHT = 720;
export const FIXED_STEP = 1000 / 120;
export const PART_LIMIT = 72;
export const TAU = Math.PI * 2;

export const clamp = (value, lo, hi) => Math.min(hi, Math.max(lo, value));
export const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const xy = (x, y) => ({ x, y });

export function randomSource(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function rotate(point, angle) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return { x: point.x * cos - point.y * sin, y: point.x * sin + point.y * cos };
}
