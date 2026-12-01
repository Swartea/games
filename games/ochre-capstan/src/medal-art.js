import { TAU } from './config.js';
import { disk, glow, line, linear, path, rivet } from './draw.js';

const METALS = {
  gold: ['#a45f3b', '#e8ac55', '#ffe6a0', '#b37a43'],
  silver: ['#616d74', '#9bb3b3', '#e3f0dc', '#70848a'],
  bronze: ['#765146', '#b77956', '#ffd1a1', '#92654e'],
};

function gear(ctx, points, inner, outer, paint, border) {
  const vertices = [];
  for (let i = 0; i < points * 4; i++) {
    const r = i % 4 === 0 || i % 4 === 3 ? inner : outer;
    const angle = i * TAU / (points * 4);
    vertices.push([Math.cos(angle) * r, Math.sin(angle) * r]);
  }
  path(ctx, vertices, paint, border, 1.7);
}

function stamp(ctx, kind, color) {
  if (kind === 'gorge') {
    line(ctx, -46, 17, 46, 17, color, 6);
    for (const x of [-29, 29]) {
      line(ctx, x, -29, x, 31, color, 7);
      line(ctx, x - 7.5, 29, x + 7.5, 29, color, 4);
    }
    ctx.beginPath();
    ctx.moveTo(-47, 3);
    ctx.lineTo(-29, -22);
    ctx.quadraticCurveTo(0, 29, 29, -22);
    ctx.lineTo(47, 3);
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.stroke();
    for (const x of [-20, -11, 11, 20]) line(ctx, x, 11 - Math.abs(x) * .49, x, 17, color, 2.2);
  } else if (kind === 'siege') {
    path(ctx, [[-33, 27], [-33, -19], [-19, -19], [-19, -8], [-7, -8], [-7, -19],
      [7, -19], [7, -8], [19, -8], [19, -19], [33, -19], [33, 27], [12, 27], [12, 9],
      [-12, 9], [-12, 27]], color);
    line(ctx, 13, -22, 13, -39, color, 3);
    path(ctx, [[13, -39], [31, -33], [13, -27]], color);
  } else if (kind === 'warehouse') {
    for (const [x, y] of [[-18, 18], [18, 18], [0, -17]]) {
      path(ctx, [[x - 15, y - 13], [x + 15, y - 13], [x + 15, y + 13], [x - 15, y + 13]], null, color, 4);
      line(ctx, x - 12, y + 11, x + 12, y - 11, color, 3);
    }
  } else {
    disk(ctx, 0, -24, 17, null, color, 5);
    line(ctx, 0, -7, 0, 11, color, 3);
    path(ctx, [[-13, 10], [13, 10], [13, 32], [-13, 32]], null, color, 4);
    line(ctx, -12, 29, 12, 13, color, 3);
  }
}

export function paintAward(canvas, medal, kind) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const [shade, mid, light, rim] = METALS[medal];
  ctx.save();
  ctx.scale(2, 2);
  ctx.translate(150, 118);
  glow(ctx, 0, 0, 119, `${mid}49`);
  for (let i = 0; i < 24; i++) {
    const a = i * TAU / 24;
    line(ctx, Math.cos(a) * 93, Math.sin(a) * 93, Math.cos(a) * 116, Math.sin(a) * 116,
      i % 2 ? '#eed2a133' : '#eed2a15c', i % 2 ? 1 : 1.8);
  }
  const ribbon = linear(ctx, 0, 43, 0, 108, '#ac7560', '#733f39', '#4b3433');
  path(ctx, [[-49, 36], [-65, 99], [-37, 89], [-24, 111], [1, 62]], ribbon, '#9a7b60', 1.4);
  path(ctx, [[49, 36], [65, 99], [37, 89], [24, 111], [-1, 62]], ribbon, '#9a7b60', 1.4);
  disk(ctx, 0, 5, 83, '#241f1aaa');
  gear(ctx, 24, 78, 84, linear(ctx, -62, -78, 64, 81, shade, light, mid, shade), '#986f4b');
  disk(ctx, 0, 0, 73, linear(ctx, -50, -64, 57, 72, mid, light, mid, shade), light, 1.6);
  disk(ctx, 0, 0, 64, linear(ctx, 0, -66, 0, 68, rim, mid, light, mid), shade, 2);
  disk(ctx, 0, 0, 56, null, '#fff1bf70', 1.2);
  stamp(ctx, kind, '#fff1b59c');
  ctx.translate(0, -1.3);
  stamp(ctx, kind, shade);
  ctx.translate(0, 1.3);
  for (const [x, y] of [[-65, 0], [65, 0], [0, -65], [0, 65]]) rivet(ctx, x, y, 3.5, light);
  ctx.restore();
}
