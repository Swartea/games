import { TAU } from './config.js';

export function path(ctx, points, fill, stroke, width = 1) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
  if (fill) {
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

export function line(ctx, x1, y1, x2, y2, color, width = 1) {
  path(ctx, [[x1, y1], [x2, y2]], null, color, width);
}

export function box(ctx, x, y, width, height, radius, fill, stroke, weight = 1) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
}

export function disk(ctx, x, y, radius, fill, stroke, weight = 1) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
}

export function linear(ctx, x1, y1, x2, y2, ...colors) {
  const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
  colors.forEach((color, index) => gradient.addColorStop(index / (colors.length - 1), color));
  return gradient;
}

export function glow(ctx, x, y, radius, color, edge = 'transparent') {
  const radial = ctx.createRadialGradient(x, y, 0, x, y, radius);
  radial.addColorStop(0, color);
  radial.addColorStop(1, edge);
  disk(ctx, x, y, radius, radial);
}

export function rivet(ctx, x, y, size = 3, light = '#eac48b') {
  disk(ctx, x, y + 0.9, size + 0.35, '#251d19a6');
  disk(ctx, x, y, size, light);
  line(ctx, x - size * 0.51, y + 0.5, x + size * 0.55, y - 0.9, '#392c24a0', Math.max(0.7, size / 3));
}

export function textAt(ctx, text, x, y, size, color, align = 'left', face = 'Afacad, sans-serif') {
  ctx.font = `700 ${size}px ${face}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}
