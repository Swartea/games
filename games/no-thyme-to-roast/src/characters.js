'use strict';

(() => {
  const { TAU, INK, CREAM, path, polygon, line, oval, box, sparkle } = Thyme;

  function tailQuill(ctx, angle, size, fill, band) {
    ctx.save();
    ctx.rotate(angle);
    ctx.scale(size, size);
    path(ctx, c => {
      c.moveTo(0, 2);
      c.bezierCurveTo(-9, -11, -14, -39, -14, -56);
      c.bezierCurveTo(-14, -70, 7, -75, 13, -64);
      c.bezierCurveTo(20, -48, 12, -16, 0, 2);
      c.closePath();
    }, fill, INK, 2.3);
    path(ctx, c => {
      c.moveTo(-13.1, -55);
      c.bezierCurveTo(-7, -60, 6, -62, 14.5, -58);
      c.lineTo(15.4, -48);
      c.quadraticCurveTo(0, -54, -12, -45);
      c.closePath();
    }, band);
    path(ctx, c => {
      c.moveTo(-1, -12);
      c.quadraticCurveTo(3, -38, 0, -63);
    }, null, '#f6cc873f', 1.6);
    for (let i = 0; i < 3; i++) {
      const y = -28 - i * 7;
      line(ctx, [[1, y], [-7, y - 6]], '#3b2b293e', .9);
      line(ctx, [[2, y - 3], [8, y - 9]], '#3b2b293e', .9);
    }
    ctx.restore();
  }

  function turkeyFoot(ctx, x, lift, flying) {
    ctx.save();
    ctx.translate(x, -14);
    if (flying) ctx.rotate(.81);
    const y = 14 + lift;
    line(ctx, [[0, 0], [3, y - 5], [1, y]], INK, 4.2);
    line(ctx, [[0, 0], [3, y - 5], [1, y]], '#f7ad4d', 2.5);
    line(ctx, [[-6, y + 1], [0, y], [9, y + 1]], INK, 4.3);
    line(ctx, [[-6, y + 1], [0, y], [9, y + 1]], '#f7b452', 2.5);
    line(ctx, [[1, y], [8, y - 3]], '#f7b452', 2);
    ctx.restore();
  }

  function drawTurkey(ctx, x, y, options = {}) {
    const { scale = 1, face = 1, gait = 0, moving = 0, flying = false,
      crouch = false, impact = 0, pose = 'run', flash = false } = options;
    const stride = Math.sin(gait);
    const bob = moving * Math.abs(stride) * -2.8;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(face * scale, scale * (crouch ? .79 : 1 - impact * .15));
    ctx.rotate(flying ? -.12 : moving * .07);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    ctx.save();
    ctx.translate(-13, -24);
    ctx.rotate(stride * moving * .052);
    const feathers = [
      [-1.94, .81, '#903934', '#de6947'], [-1.58, .97, '#b74436', '#f4a45c'],
      [-1.23, 1.07, '#d06439', '#ffd08b'], [-.91, 1.12, '#b34337', '#e5874f'],
      [-.55, 1.14, '#db743e', '#ffd08b'], [-.18, 1.07, '#bb453b', '#eb9b5a'],
      [.18, .94, '#963832', '#d8724b'], [.50, .80, '#b44c38', '#f2ab67'],
    ];
    for (const [angle, length, fill, band] of feathers) tailQuill(ctx, angle, length, flash ? '#f9ddaa' : fill, band);
    ctx.restore();

    const s = moving * (flying ? 0 : 9);
    turkeyFoot(ctx, -12 + stride * s, -Math.max(0, stride * s), flying);
    turkeyFoot(ctx, 8 - stride * s, -Math.max(0, -stride * s), flying);

    path(ctx, c => {
      c.moveTo(-40, -29);
      c.bezierCurveTo(-47, -49, -20, -60, 2, -51);
      c.bezierCurveTo(12, -48, 20, -41, 25, -35);
      c.bezierCurveTo(40, -16, 12, -4, -14, -9);
      c.bezierCurveTo(-29, -10, -37, -16, -40, -29);
      c.closePath();
    }, flash ? '#ffd5a7' : '#6d4137', INK, 2.9);
    path(ctx, c => {
      c.moveTo(-39, -38);
      c.bezierCurveTo(-34, -59, -5, -56, 10, -44);
      c.bezierCurveTo(18, -37, 8, -27, -5, -27);
      c.quadraticCurveTo(-23, -27, -39, -38);
    }, flash ? '#ffe7b6' : '#a45c3d');

    ctx.save();
    ctx.translate(-6, -35);
    if (flying) ctx.rotate(-.42 - stride * .22);
    path(ctx, c => {
      c.moveTo(13, -3);
      c.bezierCurveTo(-1, -17, -26, -9, -38, 8);
      c.quadraticCurveTo(-27, 12, -20, 9);
      c.quadraticCurveTo(-24, 16, -12, 14);
      c.quadraticCurveTo(-9, 19, 2, 11);
      c.quadraticCurveTo(14, 8, 13, -3);
      c.closePath();
    }, '#ae6a48', INK, 1.85);
    path(ctx, c => {
      c.moveTo(-30, 6);
      c.quadraticCurveTo(-19, 1, -13, -3);
      c.moveTo(-16, 10);
      c.quadraticCurveTo(-7, 6, -1, 2);
      c.moveTo(-7, 13);
      c.quadraticCurveTo(0, 10, 4, 7);
    }, null, '#f2b579', 1.6);
    ctx.restore();

    path(ctx, c => {
      c.moveTo(11, -40);
      c.bezierCurveTo(19, -46, 13, -57, 15, -67);
      c.bezierCurveTo(16, -78, 24, -85, 34, -83);
      c.bezierCurveTo(46, -81, 48, -72, 42, -65);
      c.bezierCurveTo(36, -60, 31, -63, 31, -57);
      c.bezierCurveTo(29, -46, 36, -39, 26, -35);
      c.quadraticCurveTo(18, -33, 11, -40);
      c.closePath();
    }, flash ? '#ffe0ac' : '#dc6e55', INK, 2.5);
    path(ctx, c => {
      c.moveTo(18, -69);
      c.quadraticCurveTo(20, -77, 28, -79);
      c.moveTo(18, -55);
      c.quadraticCurveTo(19, -44, 16, -42);
    }, null, '#f9aa7b', 2);
    path(ctx, c => {
      c.moveTo(39, -68);
      c.quadraticCurveTo(44, -72, 54, -68);
      c.lineTo(59, -64);
      c.quadraticCurveTo(49, -61, 41, -63);
      c.closePath();
    }, '#ffc268', INK, 1.8);
    path(ctx, c => {
      c.moveTo(34, -77);
      c.bezierCurveTo(45, -81, 42, -68, 49, -69);
      c.quadraticCurveTo(44, -63, 39, -71);
    }, '#b93a39', INK, 1.3);
    path(ctx, c => {
      c.moveTo(40, -64);
      c.bezierCurveTo(50, -62, 41, -53, 43, -48);
      c.bezierCurveTo(44, -41, 37, -38, 34, -44);
      c.bezierCurveTo(32, -49, 38, -54, 36, -62);
      c.closePath();
    }, '#c83840', INK, 1.6);
    if (pose === 'caught') {
      path(ctx, c => { c.moveTo(27, -73); c.quadraticCurveTo(31, -77, 35, -73); }, null, INK, 2);
    } else {
      oval(ctx, 31.4, -73.2, 6.0, 6.7, '#fff4cf', INK, 1.3);
      oval(ctx, 33.3, -73, 2.65, 3.75, '#302629');
      oval(ctx, 34.1, -74.6, .9, 1, '#fff7df');
    }
    line(ctx, [[29, -83], [24, -88], [19, -87]], '#873b34', 2.5);
    ctx.restore();
  }

  function overallsLeg(ctx, x, step) {
    path(ctx, c => {
      c.moveTo(x, -32);
      c.quadraticCurveTo(x - 4 + step, -18, x + step, -4);
    }, null, INK, 15);
    path(ctx, c => {
      c.moveTo(x, -32);
      c.quadraticCurveTo(x - 4 + step, -18, x + step, -6);
    }, null, '#3b5754', 10);
    box(ctx, x + step - 6, -7, 22, 9, 4, '#54342b', INK, 2.1);
    line(ctx, [[x + step - 4, 0], [x + step + 13, 0]], '#d19461', 1.3);
  }

  function drawFarmer(ctx, x, y, options = {}) {
    const { scale = 1, face = 1, gait = 0, moving = 0, chase = false, kitchen = false } = options;
    const stride = Math.sin(gait) * Math.min(1, moving / 165);
    ctx.save();
    ctx.translate(x, y - Math.abs(stride) * 3);
    ctx.scale(face * scale, scale);
    ctx.transform(1, 0, chase ? -.12 : 0, 1, 0, 0);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    overallsLeg(ctx, -11, stride * 12);
    overallsLeg(ctx, 10, stride * -12);

    path(ctx, c => {
      c.moveTo(-14, -66);
      c.bezierCurveTo(-27, -68, -31, -52, -27, -42);
      c.bezierCurveTo(-27, -30, -17, -23, 3, -23);
      c.bezierCurveTo(24, -23, 29, -39, 23, -51);
      c.quadraticCurveTo(17, -68, -14, -66);
      c.closePath();
    }, '#ac4738', INK, 2.6);
    ctx.save();
    path(ctx, c => {
      c.moveTo(-23, -61);
      c.quadraticCurveTo(-36, -35, -15, -27);
      c.lineTo(13, -26);
      c.quadraticCurveTo(32, -38, 21, -56);
      c.quadraticCurveTo(9, -72, -23, -61);
      c.closePath();
    });
    ctx.clip();
    for (let i = -30; i < 26; i += 12) line(ctx, [[i, -67], [i + 10, -22]], '#e28158a8', 4);
    for (let j = -61; j < -25; j += 10) line(ctx, [[-30, j], [30, j]], '#733333a3', 4);
    ctx.restore();

    const bib = kitchen ? '#f1d4a1' : '#4c726b';
    polygon(ctx, [[-17, -62], [-12, -63], [-5, -51], [14, -51], [11, -65],
      [16, -64], [25, -37], [22, -25], [-17, -25], [-12, -43]], bib, INK, 2);
    box(ctx, -4, -44, 16, 13, [1, 1, 5, 5], kitchen ? '#d9b582' : '#365954', INK, 1.1);
    oval(ctx, -8, -50, 2.1, 2.1, '#efbd70');
    oval(ctx, 16, -50, 2.1, 2.1, '#efbd70');

    const armX = chase ? 35 - stride * 7 : 18 - stride * 9;
    const armY = chase ? -63 - stride * 8 : -40 - stride * 10;
    path(ctx, c => {
      c.moveTo(17, -57);
      c.quadraticCurveTo(armX - 7, -44, armX, armY);
    }, null, INK, 13);
    path(ctx, c => {
      c.moveTo(17, -57);
      c.quadraticCurveTo(armX - 7, -44, armX, armY);
    }, null, '#c96349', 8.5);
    oval(ctx, armX + 2, armY, 7.2, 6, '#e79d6d', INK, 1.7, -.4);
    if (chase) {
      line(ctx, [[armX + 4, armY - 3], [armX + 9, armY - 7]], INK, 1.6);
      line(ctx, [[armX + 5, armY], [armX + 11, armY - 3]], INK, 1.4);
    }

    path(ctx, c => {
      c.moveTo(-13, -83);
      c.quadraticCurveTo(-11, -98, 8, -96);
      c.quadraticCurveTo(21, -92, 20, -80);
      c.bezierCurveTo(28, -81, 28, -70, 20, -71);
      c.bezierCurveTo(17, -60, 4, -58, -5, -64);
      c.quadraticCurveTo(-16, -70, -13, -83);
      c.closePath();
    }, '#eda477', INK, 2.6);
    oval(ctx, -12, -78, 5.6, 6.9, '#e89467', INK, 1.5);
    path(ctx, c => {
      c.moveTo(7, -75);
      c.quadraticCurveTo(15, -80, 23, -73);
      c.quadraticCurveTo(25, -69, 28, -70);
      c.quadraticCurveTo(20, -63, 12, -69);
      c.quadraticCurveTo(9, -67, 4, -70);
      c.closePath();
    }, '#603a32', INK, 1.3);
    if (chase) {
      path(ctx, c => {
        c.moveTo(13, -68);
        c.quadraticCurveTo(19, -68, 18, -63);
        c.quadraticCurveTo(14, -61, 13, -68);
      }, '#58332d');
    }
    oval(ctx, 14, -81, 3.7, 4.6, CREAM, INK, 1);
    oval(ctx, 15.8, -81, 1.55, 2.5, INK);
    line(ctx, [[10, -86], [17, chase ? -84 : -87]], '#673a31', 2.2);

    path(ctx, c => {
      c.moveTo(-17, -92);
      c.bezierCurveTo(-18, -99, -17, -110, -9, -113);
      c.quadraticCurveTo(-2, -115, 2, -109);
      c.quadraticCurveTo(13, -114, 18, -104);
      c.lineTo(20, -91);
      c.closePath();
    }, '#d39b55', INK, 2.3);
    polygon(ctx, [[-17, -97], [19, -99], [21, -93], [-17, -90]], '#9c5037');
    path(ctx, c => {
      c.moveTo(-26, -96);
      c.quadraticCurveTo(-22, -90, -4, -92);
      c.quadraticCurveTo(23, -93, 33, -98);
      c.bezierCurveTo(44, -89, 22, -83, -11, -86);
      c.quadraticCurveTo(-33, -86, -26, -96);
      c.closePath();
    }, '#f0bd72', INK, 2.1);
    line(ctx, [[-17, -91], [-6, -89], [16, -90], [29, -94]], '#ffe0a0', 1.4);
    ctx.restore();
  }

  function drawKnife(ctx, x, y, angle, active = false, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    if (active) {
      for (let i = 0; i < 3; i++) {
        line(ctx, [[-105 + i * 11, -15 + i * 14], [-53 + i * 5, -15 + i * 14]],
          i === 1 ? '#fff0bfad' : '#fff0bf60', i === 1 ? 3.3 : 1.8);
      }
    }
    box(ctx, -43, -10, 39, 20, 6, '#713b31', '#382c2b', 2.4);
    box(ctx, -39, -7, 29, 5, 2, '#ae6346');
    for (const screw of [-35, -19]) oval(ctx, screw, 0, 2.6, 2.6, '#e8b775', '#50362d', .9);
    path(ctx, c => {
      c.moveTo(-9, -11);
      c.lineTo(37, -11);
      c.quadraticCurveTo(56, -10, 67, -1);
      c.quadraticCurveTo(48, 11, 18, 16);
      c.lineTo(-8, 16);
      c.closePath();
    }, '#eaddc5', '#392e2d', 2.5);
    path(ctx, c => {
      c.moveTo(-7, 8);
      c.quadraticCurveTo(31, 11, 62, 0);
      c.quadraticCurveTo(43, 13, -7, 15);
    }, '#fff8dc');
    polygon(ctx, [[-4, -8], [36, -8], [49, -5], [-6, 1]], '#9baca3');
    line(ctx, [[-8, -10], [-7, 16]], '#fff2d0', 2);
    if (active) sparkle(ctx, 48, -10, 9, '#fff9d7');
    ctx.restore();
  }

  Object.assign(Thyme, { drawTurkey, drawFarmer, drawKnife });
})();
