'use strict';

(() => {
  const { TAU, path, polygon, line, oval, box, random, grain, feather, sparkle,
    tree, pine, barn, wheat, foliage, drawFence, drawFarmer, drawTurkey } = Thyme;

  function panel(ctx, seed) {
    const edge = [[0, 0], [651, 0], [566, 720], [0, 720]];
    const ink = ctx.createLinearGradient(0, 42, 607, 657);
    ink.addColorStop(0, '#1b2e25');
    ink.addColorStop(.69, '#22382b');
    ink.addColorStop(1, '#2c4130');
    polygon(ctx, edge, ink);
    ctx.save();
    path(ctx, c => {
      c.moveTo(...edge[0]);
      for (const point of edge.slice(1)) c.lineTo(...point);
      c.closePath();
    });
    ctx.clip();
    grain(ctx, 0, 0, 650, 720, seed + 80, 2600);
    const bolts = random(seed + 30);
    for (let i = 0; i < 120; i++) {
      const x = bolts() * 650;
      const y = 593 + bolts() * 128;
      line(ctx, [[x, y], [x + 9 + bolts() * 19, y - 2]], '#beca7b17', 1);
    }
    path(ctx, c => {
      c.moveTo(-22, 699);
      c.bezierCurveTo(162, 663, 299, 690, 432, 665);
      c.quadraticCurveTo(526, 648, 587, 603);
    }, null, '#adc37b30', 1.6);
    path(ctx, c => {
      c.moveTo(-35, 707);
      c.bezierCurveTo(148, 676, 316, 705, 466, 675);
      c.quadraticCurveTo(549, 659, 597, 617);
    }, null, '#adc37b1d', 1);
    for (const [x, y, angle, scale] of [[488, 662, .69, 1.23], [521, 643, .9, .9], [536, 618, -1.06, .79]]) {
      foliage(ctx, x, y, angle, scale, '#9fa76248');
    }
    ctx.restore();
    line(ctx, [[650, 0], [566, 720]], '#472c27', 4);
    line(ctx, [[643, 0], [559, 720]], '#e2ad6c6d', 1.25);
  }

  function hills(ctx, seed, twilight = false) {
    const rng = random(seed + 304);
    const sky = ctx.createLinearGradient(0, 0, 0, 535);
    sky.addColorStop(0, twilight ? '#4b7466' : '#ba673f');
    sky.addColorStop(.46, twilight ? '#8b9775' : '#e39a55');
    sky.addColorStop(1, twilight ? '#f5c886' : '#f7d28c');
    box(ctx, 0, 0, 1280, 720, 0, sky);
    const sunX = twilight ? 1052 : 995;
    const sunY = twilight ? 221 : 253;
    const sunR = twilight ? 151 : 217;
    const sun = ctx.createLinearGradient(0, sunY - sunR, 0, sunY + sunR);
    sun.addColorStop(0, '#ffe6a6');
    sun.addColorStop(1, twilight ? '#f4be6a' : '#f2b25f');
    oval(ctx, sunX, sunY, sunR, sunR, sun, '#ffe4a35e', 2);
    for (let i = 0; i < 38; i++) {
      const y = 101 + rng() * 259;
      const x = 607 + rng() * 696;
      const width = 13 + rng() * 65;
      line(ctx, [[x, y], [x + width, y - (i % 3 === 0 ? 2 : 0)]], '#fff1bd44', 1.7);
    }
    path(ctx, c => {
      c.moveTo(0, 468);
      c.bezierCurveTo(296, 283, 460, 321, 645, 432);
      c.bezierCurveTo(826, 403, 1016, 319, 1280, 379);
      c.lineTo(1280, 720);
      c.lineTo(0, 720);
    }, twilight ? '#786f61' : '#a17b52');
    path(ctx, c => {
      c.moveTo(0, 514);
      c.bezierCurveTo(259, 465, 436, 455, 664, 406);
      c.bezierCurveTo(897, 371, 1061, 436, 1280, 415);
      c.lineTo(1280, 720);
      c.lineTo(0, 720);
    }, twilight ? '#698061' : '#bd8b4f');
    for (let i = 0; i < 21; i++) {
      const x = 602 + i * 36 + rng() * 26;
      const y = 425 + 24 * Math.sin(x / 148) + rng() * 16;
      pine(ctx, x, y, .32 + rng() * .61, twilight ? '#4f6c53' : '#786e46');
    }
    path(ctx, c => {
      c.moveTo(0, 556);
      c.bezierCurveTo(448, 551, 567, 499, 793, 472);
      c.bezierCurveTo(956, 452, 1116, 516, 1280, 451);
      c.lineTo(1280, 720);
      c.lineTo(0, 720);
    }, twilight ? '#526e50' : '#d29a51');
    path(ctx, c => {
      c.moveTo(478, 720);
      c.bezierCurveTo(561, 623, 708, 559, 877, 528);
      c.bezierCurveTo(1051, 496, 1089, 542, 1280, 493);
      c.lineTo(1280, 720);
    }, twilight ? '#719061' : '#e2ab5d');
    for (let j = 0; j < 7; j++) {
      path(ctx, c => {
        c.moveTo(579 + j * 60, 724);
        c.bezierCurveTo(625 + j * 65, 622, 799 + j * 55, 578, 1280, 528 + j * 20);
      }, null, twilight ? '#304d3b58' : '#9469404c', 2.3);
    }
  }

  function titleBackdrop(ctx, seed) {
    hills(ctx, seed);
    tree(ctx, 1212, 492, 1.6, ['#864d39', '#af5c3e', '#d28b4c']);
    tree(ctx, 1273, 503, 1.20, ['#644e37', '#95613c', '#bb844a']);
    barn(ctx, 656, 441, 1.36);
    drawFence(ctx, { x: 596, y: 489, w: 191, h: 16 }, true);
    drawFence(ctx, { x: 1144, y: 528, w: 149, h: 16 }, true);
    const rng = random(seed + 302);
    for (let i = 0; i < 90; i++) {
      const x = 530 + rng() * 750;
      const y = 604 + rng() * 119;
      wheat(ctx, x, y, 10 + rng() * (i % 2 ? 43 : 27),
        ['#9f7844', '#c37c40', '#f9ce77', '#a1683e'][i % 4], i % 3 ? 1 : -1);
    }
    grain(ctx, 532, 0, 748, 720, seed, 3200);
    panel(ctx, seed);
  }

  function escapeBackdrop(ctx, seed) {
    hills(ctx, seed, true);
    for (const [x, y, s] of [[1213, 501, 1.56], [1260, 552, 1.12], [860, 553, .79], [725, 480, .69]]) {
      tree(ctx, x, y, s, ['#415d49', '#5b7754', '#8d9a63']);
    }
    const rng = random(seed + 649);
    for (let i = 0; i < 72; i++) {
      const x = 572 + rng() * 700;
      const y = 660 + rng() * 60;
      wheat(ctx, x, y, 21 + rng() * 29, i % 2 ? '#445f46' : '#acaa64');
    }
    path(ctx, c => {
      c.moveTo(618, 605);
      c.bezierCurveTo(730, 549, 812, 625, 902, 562);
      c.bezierCurveTo(1016, 487, 1040, 497, 1207, 364);
    }, null, '#fff1bd64', 4);
    path(ctx, c => {
      c.moveTo(641, 624);
      c.bezierCurveTo(751, 586, 814, 634, 910, 576);
      c.bezierCurveTo(1045, 491, 1096, 476, 1217, 391);
    }, null, '#fff4c947', 1.9);
    polygon(ctx, [[0, 542], [559, 552], [672, 579], [668, 659], [560, 635], [0, 640]], '#805c43', '#4a3d31', 3);
    polygon(ctx, [[0, 525], [567, 543], [700, 579], [673, 602], [549, 576], [0, 561]], '#d2a36e', '#78543d', 3);
    line(ctx, [[539, 554], [673, 590]], '#f9ce89', 3);
    polygon(ctx, [[595, 0], [646, 0], [670, 580], [630, 567]], '#a67858', '#483b30', 3);
    line(ctx, [[640, 0], [660, 560]], '#f2c68a', 3);
    grain(ctx, 530, 0, 750, 720, seed, 3000);
    panel(ctx, seed);
  }

  function caughtBackdrop(ctx, seed) {
    const light = ctx.createRadialGradient(981, 348, 18, 981, 348, 541);
    light.addColorStop(0, '#cd8255');
    light.addColorStop(.56, '#8e5344');
    light.addColorStop(1, '#492f31');
    box(ctx, 0, 0, 1280, 720, 0, light);
    for (let i = 0; i < 8; i++) {
      for (let j = -1; j < 11; j++) {
        box(ctx, 560 + j * 83 + (i % 2) * 42, 49 + i * 73, 82, 72, 2, null, '#481f273d', 1.4);
      }
    }
    box(ctx, 1118, 90, 145, 507, 8, '#534139', '#362e29', 3);
    for (let y = 120; y < 500; y += 112) box(ctx, 1131, y, 119, 92, 5, '#815741', '#473c30', 2);
    path(ctx, c => {
      c.moveTo(528, 603);
      c.bezierCurveTo(756, 582, 1002, 608, 1280, 574);
      c.lineTo(1280, 720);
      c.lineTo(528, 720);
    }, '#b78760');
    line(ctx, [[554, 654], [1280, 637]], '#79564281', 2);
    grain(ctx, 530, 0, 750, 720, seed, 3000);
    panel(ctx, seed);
  }

  function menuBackdrop(ctx, view, seed) {
    if (view === 'title') titleBackdrop(ctx, seed);
    else if (view === 'escaped') escapeBackdrop(ctx, seed);
    else caughtBackdrop(ctx, seed);
  }

  function menuActors(ctx, view, time) {
    if (view === 'title') {
      oval(ctx, 1190, 543, 72, 13, '#704b373e');
      drawFarmer(ctx, 1198, 536, { scale: 1.15, face: -1, gait: .61, moving: 100, chase: true });
      oval(ctx, 888, 611, 176, 26, '#74452a36');
      oval(ctx, 903, 614, 122, 14, '#8e543934');
      path(ctx, c => {
        c.moveTo(638, 574);
        c.bezierCurveTo(718, 584, 755, 573, 801, 557);
        c.moveTo(667, 595);
        c.quadraticCurveTo(756, 593, 783, 582);
      }, null, '#ffe5a091', 4);
      drawTurkey(ctx, 926, 611 + 3 * Math.sin(time * 2.4), {
        scale: 3.77, gait: 1.21 + time * .53, moving: .77,
      });
      for (const [x, y, r] of [[1233, 367, 21], [1148, 258, 13], [802, 556, 8], [1229, 314, 7]]) {
        sparkle(ctx, x, y + Math.sin(time * 1.8 + x) * 5, r, '#fff0bbcf');
      }
      foliage(ctx, 667, 120, -.54, .85, '#f8cf84');
      foliage(ctx, 1207, 609, -.58, .8, '#af5439');
      feather(ctx, 1143, 559, 35, 12, -1.2, '#f5ce7e', '#b87942');
    } else if (view === 'escaped') {
      drawTurkey(ctx, 981, 541 + Math.sin(time * 2.5) * 6, {
        scale: 3.79, flying: true, moving: .7, gait: .8 + time * 1.4,
      });
      for (const [x, y, a, s] of [[669, 500, -.56, 32], [725, 567, .68, 41], [1019, 565, .55, 30], [1191, 298, .97, 34]]) {
        feather(ctx, x, y + Math.sin(time * 2 + x) * 6, s, s * .27, a, '#efb967', '#9f6645');
      }
      for (const [x, y, r] of [[1190, 345, 21], [1142, 233, 12], [704, 359, 10], [1078, 147, 11], [838, 168, 9]]) {
        sparkle(ctx, x, y + Math.sin(time * 1.4 + y) * 4, r, '#fff2c1de');
      }
    } else {
      oval(ctx, 1019, 608, 136, 25, '#61403646');
      drawFarmer(ctx, 997, 589, { scale: 3.71, face: -1, gait: 2.6, moving: 128, chase: true, kitchen: true });
      oval(ctx, 780, 641, 77, 16, '#67423658');
      drawTurkey(ctx, 784, 635, { scale: 2.06, face: -1, crouch: true, pose: 'caught' });
      for (const [x, y, a] of [[755, 371, -.76], [650, 446, -1.17], [895, 495, .63]]) {
        feather(ctx, x, y + Math.sin(time * 2 + y) * 5, 39, 12, a, '#e8b675', '#986942');
      }
    }
  }

  Object.assign(Thyme, { menuBackdrop, menuActors });
})();
