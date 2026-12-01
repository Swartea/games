'use strict';

(() => {
  const { TAU, random } = Thyme;
  const INK = '#3b2b29';
  const CREAM = '#fff0c4';

  function path(ctx, draw, fill, stroke, width = 1) {
    ctx.beginPath();
    draw(ctx);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function polygon(ctx, points, fill, stroke, width) {
    path(ctx, c => {
      c.moveTo(...points[0]);
      for (let i = 1; i < points.length; i++) c.lineTo(...points[i]);
      c.closePath();
    }, fill, stroke, width);
  }

  function line(ctx, points, color, width = 1) {
    path(ctx, c => {
      c.moveTo(...points[0]);
      for (let i = 1; i < points.length; i++) c.lineTo(...points[i]);
    }, null, color, width);
  }

  function oval(ctx, x, y, rx, ry, fill, stroke, width, angle = 0) {
    path(ctx, c => c.ellipse(x, y, rx, ry, angle, 0, TAU), fill, stroke, width);
  }

  function box(ctx, x, y, w, h, r, fill, stroke, width) {
    path(ctx, c => c.roundRect(x, y, w, h, r), fill, stroke, width);
  }

  function label(ctx, text, x, y, color, size = 17, align = 'center') {
    ctx.font = `600 ${size}px Barlow, sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  function feather(ctx, x, y, length, width, angle, fill, stem = null) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    path(ctx, c => {
      c.moveTo(0, 0);
      c.bezierCurveTo(-width, -length * .39, -width * .47, -length * .85, 0, -length);
      c.bezierCurveTo(width * .81, -length * .81, width, -length * .43, 0, 0);
      c.closePath();
    }, fill);
    if (stem) line(ctx, [[0, 1], [0, -length * .81]], stem, Math.max(1, width / 7));
    ctx.restore();
  }

  function sparkle(ctx, x, y, r, fill) {
    polygon(ctx, [[x, y - r], [x + r * .22, y - r * .22], [x + r * .65, y],
      [x + r * .22, y + r * .22], [x, y + r], [x - r * .22, y + r * .22],
      [x - r * .65, y], [x - r * .22, y - r * .22]], fill);
  }

  function kernel(ctx, x, y, scale = 1, angle = .45) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    path(ctx, c => {
      c.moveTo(-4, 2);
      c.bezierCurveTo(-7, -2, -5, -10, 0, -11);
      c.bezierCurveTo(4, -12, 7, -5, 5, 2);
      c.quadraticCurveTo(1, 6, -4, 2);
    }, '#ffc558', '#734629', 1.2);
    path(ctx, c => {
      c.moveTo(-3, -1);
      c.quadraticCurveTo(-5, -6, -1, -8);
    }, null, '#fff0a2', 1.4);
    ctx.restore();
  }

  function grain(ctx, x, y, w, h, seed, density = 1700) {
    const next = random(seed);
    ctx.save();
    for (let i = 0; i < density; i++) {
      ctx.globalAlpha = .035 + next() * .09;
      ctx.fillStyle = next() > .51 ? '#fff2d0' : '#302421';
      ctx.fillRect(x + next() * w, y + next() * h, .6 + next() * 3.1, .55 + next() * 1.3);
    }
    ctx.restore();
  }

  Object.assign(Thyme, { INK, CREAM, path, polygon, line, oval, box, label, feather, sparkle, kernel, grain });
})();
