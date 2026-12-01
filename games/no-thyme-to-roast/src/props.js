'use strict';

(() => {
  const { INK, TAU, path, polygon, line, oval, box, label, random, sparkle } = Thyme;

  function drawFence(ctx, { x, y, w, h }, pale = false) {
    const vertical = h > w;
    const length = vertical ? h : w;
    const posts = Math.ceil(length / 57);
    ctx.save();
    ctx.translate(x, y);
    if (vertical) {
      ctx.translate(0, -4);
      ctx.rotate(Math.PI / 2);
      ctx.translate(4, -9);
    }
    const wood = pale ? '#f1c689' : '#df9c59';
    path(ctx, c => {
      c.moveTo(-3, 16);
      c.lineTo(length + 14, 15);
      c.lineTo(length + 24, 23);
      c.lineTo(5, 26);
      c.closePath();
    }, '#65403232');
    box(ctx, 0, -3, length, 11, 2, wood, '#8c523c', 1.3);
    box(ctx, 0, 10, length, 6, 1, pale ? '#d69459' : '#b67148', '#8c523c', 1);
    line(ctx, [[3, 0], [length - 3, 0]], '#ffe2a4a8', 1.3);
    for (let i = 0; i <= posts; i++) {
      const px = i * length / posts;
      polygon(ctx, [[px - 3, 19], [px - 3, -10], [px + 2, -15], [px + 6, -11],
        [px + 6, 19]], wood, '#81503c', 1.2);
      line(ctx, [[px + 3, -10], [px + 3, 16]], '#ffe0a778', 1.2);
      oval(ctx, px, 3, 1.25, 1.25, '#793f30');
    }
    ctx.restore();
  }

  function pumpkin(ctx, x, y, scale = 1, color = '#d97837') {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    oval(ctx, 4, 3, 20, 8, '#6d4f3738');
    oval(ctx, 0, -8, 19, 13, color, '#8f4d35', 1.3);
    oval(ctx, -6, -9, 9, 12, '#ef9a46', '#ac5c35', 1.1, -.2);
    oval(ctx, 6, -9, 9, 12, color, '#95513a', 1.1, .19);
    oval(ctx, 0, -9, 7, 13, '#e98539', '#ab5732', 1);
    path(ctx, c => {
      c.moveTo(-1, -21);
      c.quadraticCurveTo(-4, -26, 1, -28);
      c.lineTo(5, -26);
      c.quadraticCurveTo(1, -23, 2, -20);
    }, '#5a6243', '#576040', 1.5);
    line(ctx, [[-5, -18], [-4, -15]], '#ffd496', 2.1);
    ctx.restore();
  }

  function hayBale(ctx, x, y, w, h) {
    const randomHay = random((x + y * 5) | 0);
    oval(ctx, x + w * .55, y + h - 1, w * .61, h * .31, '#67462d34');
    box(ctx, x - 3, y, w + 6, h, 12, '#c18748', '#905939', 1.8);
    box(ctx, x - 3, y - 7, w + 6, h * .59, 13, '#ebbd67', '#a36b3c', 1.7);
    ctx.save();
    path(ctx, c => c.roundRect(x - 3, y - 7, w + 6, h + 7, 12));
    ctx.clip();
    for (let i = 0; i < w * .9; i++) {
      const hx = x - 3 + randomHay() * (w + 6);
      const hy = y - 7 + randomHay() * (h + 7);
      line(ctx, [[hx, hy], [hx + 8 + randomHay() * 12, hy - 1.5]],
        hy > y + h * .39 ? '#ecc46c8c' : '#9e69365c', 1 + randomHay());
    }
    ctx.restore();
    for (const px of [x + w * .29, x + w * .72]) {
      path(ctx, c => {
        c.moveTo(px - 4, y - 7);
        c.quadraticCurveTo(px + 6, y + h * .32, px, y + h);
      }, null, '#a77544', 3.4);
      line(ctx, [[px - 3, y - 5], [px + 2, y + h * .38], [px + 1, y + h - 2]], '#f6d68b', 1.15);
    }
  }

  function drawCart(ctx, { x, y, w, h }) {
    ctx.save();
    ctx.translate(x, y);
    oval(ctx, w * .56, h + 4, 64, 13, '#493e3035');
    line(ctx, [[w - 3, 29], [w + 35, 23], [w + 42, 25]], '#724831', 6);
    line(ctx, [[w - 3, 27], [w + 35, 21], [w + 42, 23]], '#de9a5a', 2.3);
    polygon(ctx, [[0, 9], [w, 4], [w - 10, 46], [9, 50]], '#ad6540', '#713f30', 2);
    polygon(ctx, [[3, -4], [w - 2, -8], [w + 1, 8], [1, 13]], '#e3a55f', '#814d35', 2);
    line(ctx, [[8, 23], [w - 9, 18]], '#e9ab60', 2);
    line(ctx, [[10, 37], [w - 11, 32]], '#734532', 2);
    pumpkin(ctx, 24, 4, .82);
    pumpkin(ctx, 58, 3, 1);
    pumpkin(ctx, 84, 2, .72, '#c15c33');
    for (const px of [23, 80]) {
      oval(ctx, px, 47, 17, 17, '#674437', '#4a352d', 2);
      oval(ctx, px, 47, 12.7, 12.7, '#bb8051', '#e5a867', 1.4);
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6;
        line(ctx, [[px, 47], [px + Math.cos(a) * 13, 47 + Math.sin(a) * 13]], '#6a4b36', 1.5);
      }
      oval(ctx, px, 47, 3, 3, '#e7ac63');
    }
    ctx.restore();
  }

  function drawFarmProp(ctx, prop) {
    const { x, y, w, h } = prop;
    if (prop.kind === 'fence') drawFence(ctx, prop);
    if (prop.kind === 'hay') hayBale(ctx, x, y, w, h);
    if (prop.kind === 'cart') drawCart(ctx, prop);
    if (prop.kind === 'pumpkins') {
      oval(ctx, x + w * .48, y + h * .52, w * .63, h * .58, '#b9794a42');
      for (const [dx, dy, scale] of [[4, 38, .8], [34, 25, .78], [57, 38, 1.15], [92, 21, .92], [119, 37, .89], [85, 56, .98], [30, 56, .67]]) {
        path(ctx, c => {
          c.moveTo(x + dx - 16, y + dy);
          c.bezierCurveTo(x + dx - 13, y + dy - 15, x + dx + 17, y + dy + 15, x + dx + 20, y + dy + 2);
        }, null, '#676a42', 1.8);
        pumpkin(ctx, x + dx, y + dy, scale);
      }
    }
  }

  function worktop(ctx, x, y, w, h, wood = '#81563c', top = '#e3ac72') {
    box(ctx, x + 8, y + 12, w + 3, h + 4, 8, '#2f332641');
    box(ctx, x + 1, y + 3, w - 2, h - 4, 6, wood, '#473830', 2);
    const count = Math.max(1, Math.round(w / 65));
    const size = (w - 10) / count;
    for (let i = 0; i < count; i++) {
      const px = x + 5 + size * i;
      box(ctx, px + 2, y + h * .52, size - 3, h * .38, 3, '#f1c18914', '#392d2983', 1.4);
      line(ctx, [[px + size / 2 - 6, y + h * .61], [px + size / 2 + 6, y + h * .61]], '#edc58a', 2);
    }
    box(ctx, x - 3, y - 13, w + 6, h * .66, 7, top, '#704b37', 2);
    line(ctx, [[x + 6, y - 8], [x + w - 5, y - 8]], '#ffe0a66e', 1.8);
    line(ctx, [[x + 6, y + h * .49 - 3], [x + w - 5, y + h * .49 - 3]], '#6c453848', 1.5);
  }

  function board(ctx, x, y, w, h) {
    box(ctx, x, y, w, h, 5, '#a4633f', '#6f4434', 1.6);
    box(ctx, x + 3, y + 3, w - 6, h - 6, 4, '#d58d57', '#8b583a', 1.1);
    for (let i = 0; i < 5; i++) {
      const py = y + 7 + (h - 14) * i / 4;
      line(ctx, [[x + 7, py], [x + w - 8, py + 1]], '#9f5d3d74', 1);
    }
    oval(ctx, x + w - 9, y + 8, 2.6, 2.6, '#875338');
  }

  function crock(ctx, x, y, fill = '#8b4e3b') {
    box(ctx, x - 11, y - 21, 22, 28, [2, 2, 7, 7], fill, '#57372f', 1.7);
    oval(ctx, x, y - 21, 11, 3.7, '#513a32', '#b77b57', 1.4);
    line(ctx, [[x - 6, y - 15], [x - 6, y + 1]], '#ffe3a35a', 1.5);
  }

  function drawOven(ctx, { x, y, w, h }) {
    box(ctx, x + 8, y + 23, w + 3, h - 2, 9, '#202b2670');
    for (const sx of [x + 15, x + w - 31]) box(ctx, sx, y + h - 17, 16, 19, 3, '#2c332e', '#252c27', 1.4);
    box(ctx, x, y - 14, w, h + 7, 11, '#3c4d42', '#282f29', 3);
    box(ctx, x - 4, y - 17, w + 8, 35, 8, '#586a54', '#2b3a31', 2.6);
    for (const px of [x + 41, x + 113]) {
      oval(ctx, px, y - 6, 26, 7, '#35443c', '#a1a278', 1.2);
      oval(ctx, px, y - 6, 19, 4.4, '#35443c', '#b7b694', 1.2);
      line(ctx, [[px - 15, y - 6], [px + 15, y - 6]], '#8a8b6a', 1);
    }
    box(ctx, x + 12, y + 26, w - 24, 49, 7, '#252c27', '#bf9863', 2);
    box(ctx, x + 17, y + 31, w - 34, 39, 5, '#913e2b', '#c87441', 1.5);
    for (let i = 0; i < 5; i++) oval(ctx, x + w / 2 - 38 + i * 19, y + 92, 4.3, 4.3, '#c8b585', '#29352d', 1.2);
    box(ctx, x + 28, y + 20, w - 56, 6, 3, '#cea26c', '#54392c', 1.3);
    line(ctx, [[x + 34, y + 21], [x + w - 34, y + 21]], '#f8d299', 1);
  }

  function drawKitchenProp(ctx, prop) {
    const { x, y, w, h } = prop;
    if (prop.kind === 'oven') {
      drawOven(ctx, prop);
    } else if (prop.kind === 'pantry') {
      box(ctx, x + 5, y + 4, w + 3, h + 4, 6, '#333c3054');
      box(ctx, x, y - 17, w, h + 13, 4, '#64745a', '#384638', 2);
      box(ctx, x - 3, y - 20, w + 6, 21, 3, '#b59b69', '#624b37', 1.8);
      line(ctx, [[x + 2, y - 16], [x + w - 2, y - 16]], '#eed49c', 1.3);
      for (const offset of [8, 62, 116]) {
        box(ctx, x + 6, y + offset, w - 12, 46, 3, '#798567', '#42503c', 1.4);
        box(ctx, x + 11, y + offset + 6, w - 22, 30, 2, '#627557', '#a0a17a', 1);
        line(ctx, [[x + w / 2 - 8, y + offset + 40], [x + w / 2 + 8, y + offset + 40]],
          '#e2bd87', 2.2);
      }
    } else if (prop.kind === 'island') {
      worktop(ctx, x, y, w, h, '#737552', '#dbad76');
      board(ctx, x + 22, y - 6, 78, 30);
      oval(ctx, x + 40, y + 6, 8, 5, '#e5ad58', '#ae6c39', 1);
      oval(ctx, x + 53, y + 13, 7, 4, '#bf6840', '#874635', 1);
      oval(ctx, x + 121, y + 9, 21, 12, '#705141', '#ecc394', 1.9);
      oval(ctx, x + 121, y + 7, 15, 8, '#a65c42');
      for (const [dx, dy] of [[113, 4], [122, 9], [128, 4], [119, 2]]) oval(ctx, x + dx, y + dy, 4, 3, '#df8d47');
      crock(ctx, x + 169, y + 8, '#64765b');
      line(ctx, [[x + 164, y - 16], [x + 162, y - 33]], '#754b35', 3.5);
      line(ctx, [[x + 170, y - 15], [x + 177, y - 37]], '#9c633e', 3);
      oval(ctx, x + 178, y - 37, 5, 7, '#ad744a', '#74462e', 1, .37);
    } else if (prop.kind === 'cutting') {
      worktop(ctx, x, y, w, h);
      board(ctx, x + 16, y - 11, 90, 34);
      for (const [dx, dy] of [[30, 8], [41, 1], [53, 10]]) {
        oval(ctx, x + dx, y + dy, 5.3, 3.6, '#e58a42', '#995936', 1);
      }
      ctx.save();
      ctx.translate(x + 78, y + 3);
      ctx.rotate(.24);
      polygon(ctx, [[-15, -4], [14, -6], [12, 5], [-15, 1]], '#d97637', '#874c33', 1.1);
      line(ctx, [[12, 0], [21, -6]], '#696f46', 2.3);
      line(ctx, [[13, 1], [22, 3]], '#696f46', 2.2);
      ctx.restore();
    } else if (prop.kind === 'counter' || prop.kind === 'shelf') {
      const dark = prop.kind === 'counter';
      worktop(ctx, x, y, w, h, dark ? '#68463a' : '#687653', dark ? '#c59567' : '#d5a575');
      for (let i = 0; i < 3; i++) {
        const px = x + 34 + i * 37;
        if (dark) {
          oval(ctx, px, y + 4, 16, 6, '#f2dbab', '#8c7254', 1.25);
          oval(ctx, px, y + 3, 11, 3.5, '#e3c89b', '#ad986c', 1);
        } else {
          crock(ctx, px, y + 10, ['#a25a42', '#8c8b60', '#b97b4d'][i]);
          box(ctx, px - 13, y - 17, 26, 5, 2, '#78533c');
        }
      }
    } else if (prop.kind === 'stool') {
      oval(ctx, x + 33, y + h - 5, 38, 13, '#33352b3c');
      line(ctx, [[x + 18, y + 7], [x + 11, y + 38]], '#875538', 6);
      line(ctx, [[x + 43, y + 8], [x + 48, y + 39]], '#875538', 6);
      oval(ctx, x + 28, y + 5, 28, 15, '#c48655', '#80523a', 2);
      oval(ctx, x + 28, y + 1, 25, 11, '#e2ad72', '#9e643e', 1.3);
    } else if (prop.kind === 'sack') {
      oval(ctx, x + 39, y + 37, 41, 14, '#39452e3c');
      path(ctx, c => {
        c.moveTo(x + 9, y + 33);
        c.quadraticCurveTo(x + 6, y + 20, x + 25, y + 7);
        c.lineTo(x + 20, y - 2);
        c.quadraticCurveTo(x + 38, y + 1, x + 43, y + 8);
        c.quadraticCurveTo(x + 68, y + 16, x + 71, y + 33);
        c.quadraticCurveTo(x + 66, y + 53, x + 9, y + 33);
        c.closePath();
      }, '#baa16a', '#766342', 2);
      line(ctx, [[x + 24, y + 9], [x + 44, y + 5]], '#86643e', 2.5);
      line(ctx, [[x + 15, y + 29], [x + 27, y + 18]], '#dfc78b', 2);
    }
  }

  function doorMarker(ctx, x, y, text, warm = false) {
    const width = warm ? 112 : 105;
    box(ctx, x - width / 2, y - 13, width, 26, 4, warm ? '#693b2c' : '#23493b', '#ffe3a6a3', 1);
    label(ctx, text, x, y - .5, '#fff2c9', 15);
  }

  function windowFrame(ctx, x, y, w, h, open = true) {
    box(ctx, x - 7, y - 7, w + 14, h + 14, 9, '#603b2c', '#332e28', 2.5);
    box(ctx, x, y, w, h, 5, '#e3b575', '#f8d99a', 1.6);
    const sx = x + 8;
    const sy = y + 8;
    const sw = w - 16;
    const sh = h - 16;
    ctx.save();
    path(ctx, c => c.rect(sx, sy, sw, sh));
    ctx.clip();
    const sky = ctx.createLinearGradient(0, sy, 0, sy + sh);
    sky.addColorStop(0, '#758c72');
    sky.addColorStop(.64, '#e6af6f');
    sky.addColorStop(1, '#f7ca83');
    box(ctx, sx, sy, sw, sh, 0, sky);
    oval(ctx, sx + sw * .68, sy + sh * .45, sw * .13, sw * .13, '#ffd995');
    path(ctx, c => {
      c.moveTo(sx, sy + sh * .62);
      c.quadraticCurveTo(sx + sw * .52, sy + sh * .27, sx + sw, sy + sh * .72);
      c.lineTo(sx + sw, sy + sh);
      c.lineTo(sx, sy + sh);
    }, '#687b53');
    path(ctx, c => {
      c.moveTo(sx, sy + sh * .88);
      c.quadraticCurveTo(sx + sw * .60, sy + sh * .56, sx + sw, sy + sh * .82);
      c.lineTo(sx + sw, sy + sh);
      c.lineTo(sx, sy + sh);
    }, '#425e45');
    ctx.restore();
    if (open) {
      polygon(ctx, [[x + 2, y + 5], [x - w * .16, y + h * .19], [x - w * .16, y + h * .91], [x + 2, y + h - 5]],
        '#ab734e', '#553a2e', 2.4);
      polygon(ctx, [[x + w - 2, y + 5], [x + w * 1.16, y + h * .19], [x + w * 1.16, y + h * .91],
        [x + w - 2, y + h - 5]], '#ae7950', '#553a2e', 2.4);
      line(ctx, [[x + w * 1.10, y + h * .2], [x + w * 1.10, y + h * .87]], '#e1a268', 2);
      line(ctx, [[x - w * .1, y + h * .2], [x - w * .1, y + h * .87]], '#e1a268', 2);
    }
    box(ctx, x - 12, y + h - 2, w + 24, 9, 3, '#efc689', '#764b33', 2);
    sparkle(ctx, x + w * .6, y + h * .53, 10, '#ffedb1be');
  }

  Object.assign(Thyme, { drawFence, pumpkin, drawFarmProp, drawKitchenProp, doorMarker, windowFrame });
})();
