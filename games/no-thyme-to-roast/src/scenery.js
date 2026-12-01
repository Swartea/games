'use strict';

(() => {
  const { TAU, INK, path, polygon, line, oval, box, label, random, grain,
    drawFence, doorMarker, windowFrame, sparkle } = Thyme;

  function tree(ctx, x, y, scale, tones) {
    const [dark, middle, light] = tones;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    path(ctx, c => {
      c.moveTo(-4, 0);
      c.lineTo(-1, -30);
      c.lineTo(-15, -51);
      c.lineTo(-12, -57);
      c.lineTo(3, -40);
      c.lineTo(10, -63);
      c.lineTo(14, -61);
      c.lineTo(9, -35);
      c.lineTo(10, 0);
      c.closePath();
    }, '#654533');
    path(ctx, c => {
      c.moveTo(-9, -27);
      c.bezierCurveTo(-42, -24, -55, -46, -45, -59);
      c.quadraticCurveTo(-51, -79, -30, -86);
      c.quadraticCurveTo(-27, -109, -3, -108);
      c.quadraticCurveTo(14, -122, 27, -100);
      c.quadraticCurveTo(50, -102, 46, -76);
      c.quadraticCurveTo(66, -62, 49, -45);
      c.quadraticCurveTo(43, -23, 18, -30);
      c.quadraticCurveTo(6, -20, -9, -27);
      c.closePath();
    }, dark);
    path(ctx, c => {
      c.moveTo(-41, -59);
      c.quadraticCurveTo(-48, -78, -28, -85);
      c.quadraticCurveTo(-25, -106, -4, -104);
      c.quadraticCurveTo(15, -117, 26, -95);
      c.quadraticCurveTo(49, -94, 42, -74);
      c.quadraticCurveTo(56, -68, 48, -55);
      c.quadraticCurveTo(35, -53, 33, -66);
      c.quadraticCurveTo(13, -64, 5, -55);
      c.quadraticCurveTo(-20, -45, -23, -58);
      c.quadraticCurveTo(-35, -50, -41, -59);
    }, middle);
    path(ctx, c => {
      c.moveTo(-25, -83);
      c.quadraticCurveTo(-25, -102, -5, -100);
      c.quadraticCurveTo(8, -109, 19, -97);
      c.quadraticCurveTo(4, -93, 5, -86);
      c.quadraticCurveTo(-11, -89, -25, -83);
    }, light);
    for (const [px, py, dx] of [[-30, -72, 9], [-8, -88, 12], [15, -77, 11], [29, -53, 8], [-18, -40, 7], [1, -65, 7]]) {
      line(ctx, [[px, py], [px + dx, py - 3]], light, 1.7);
    }
    ctx.restore();
  }

  function pine(ctx, x, y, scale, fill) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    polygon(ctx, [[-3, 0], [-3, -10], [-24, -7], [-16, -20], [-22, -20], [-9, -41],
      [-13, -39], [0, -70], [13, -39], [8, -40], [22, -20], [16, -20], [25, -7], [4, -10], [4, 0]], fill);
    ctx.restore();
  }

  function barn(ctx, x, y, scale = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    oval(ctx, 104, 5, 120, 12, '#65563b4d');
    box(ctx, 127, -103, 29, 101, 4, '#caaa73', '#764d38', 1.4);
    path(ctx, c => {
      c.moveTo(125, -103);
      c.quadraticCurveTo(142, -129, 158, -103);
      c.closePath();
    }, '#8f5945', '#684a36', 1.4);
    for (let i = 0; i < 5; i++) line(ctx, [[129, -92 + i * 10], [154, -92 + i * 10]], '#a5835b', 1);
    polygon(ctx, [[0, -68], [45, -118], [109, -102], [146, -53], [146, 1], [0, 1]], '#973f35', '#714033', 1.9);
    polygon(ctx, [[0, -68], [48, -104], [100, -64], [100, 1], [0, 1]], '#b54c3d', '#764335', 1.5);
    polygon(ctx, [[45, -118], [114, -104], [154, -52], [98, -66]], '#684539', '#48372d', 1.6);
    for (let i = 0; i < 5; i++) line(ctx, [[54 + i * 9, -113 + i * 2], [104 + i * 9, -66 + i * 2]], '#a46e49', 1.05);
    line(ctx, [[-7, -64], [46, -111], [104, -62]], '#ebc991', 5);
    for (let i = 1; i < 10; i++) line(ctx, [[i * 10, -58], [i * 10, 0]], '#783b3438', 1);
    box(ctx, 24, -51, 55, 52, 1, '#774036', '#efc78e', 2.7);
    line(ctx, [[25, -49], [77, -2]], '#dcb47d', 2.4);
    line(ctx, [[78, -49], [26, -2]], '#dcb47d', 2.4);
    line(ctx, [[51, -51], [51, 0]], '#c79c71', 2);
    box(ctx, 42, -87, 19, 15, 1, '#f0cd89', '#8d4536', 1.4);
    line(ctx, [[51, -86], [51, -73]], '#985e43', 1.7);
    box(ctx, 115, -38, 17, 17, 1, '#e0ae6f', '#603b31', 1.6);
    line(ctx, [[123, -37], [123, -21]], '#955e40', 1.6);
    line(ctx, [[116, -30], [131, -30]], '#955e40', 1.6);
    line(ctx, [[1, 1], [146, 1]], '#694537', 2);
    line(ctx, [[44, -118], [44, -138]], '#704a37', 1.4);
    path(ctx, c => {
      c.moveTo(33, -135);
      c.lineTo(43, -136);
      c.quadraticCurveTo(44, -144, 48, -142);
      c.lineTo(50, -139);
      c.lineTo(54, -138);
      c.lineTo(49, -136);
      c.quadraticCurveTo(49, -132, 44, -132);
      c.closePath();
    }, '#704a37');
    ctx.restore();
  }

  function wheat(ctx, x, y, height, tint, lean = 1) {
    path(ctx, c => {
      c.moveTo(x, y);
      c.quadraticCurveTo(x + lean * height * .05, y - height * .51, x + lean * height * .14, y - height);
    }, null, tint, 1.2);
    for (let i = 0; i < 3; i++) {
      const py = y - height * (.60 + i * .13);
      const px = x + lean * height * (.07 + i * .026);
      oval(ctx, px - 2.4, py, height * .051, height * .15, tint, null, 1, -.61);
      oval(ctx, px + 2.2, py - 2, height * .051, height * .15, tint, null, 1, .72);
    }
  }

  function foliage(ctx, x, y, angle, scale, fill) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    polygon(ctx, [[0, 12], [-3, 4], [-11, 3], [-10, -2], [-15, -9], [-8, -9], [-11, -17],
      [-2, -14], [1, -23], [5, -14], [12, -16], [10, -8], [16, -7], [10, 0], [11, 4],
      [4, 4]], fill);
    line(ctx, [[0, 13], [1, -14]], '#7d4a34a8', 1.3);
    ctx.restore();
  }

  function patch(ctx, rect, farm, front = false) {
    const { x, y, w, h } = rect;
    const rng = random(x * 19);
    if (!front) {
      oval(ctx, x + w * .5, y + h * .49, w * .57, h * .54,
        farm ? '#9b925b45' : '#43534435');
    }
    for (let i = 0; i < (farm ? 48 : 35); i++) {
      const rx = rng();
      const ry = rng();
      const height = 3 + rng() * (farm ? 18 : 6);
      const lean = rng() > .5 ? 1 : -1;
      const tint = Math.floor(rng() * 4);
      if (front !== (ry >= .75)) continue;
      const px = x + rx * w;
      const py = y + ry * h;
      if (farm) {
        const colors = ['#9f7d45', '#85804b', '#e9c577', '#a9864c'];
        wheat(ctx, px, py, height, colors[tint], lean);
      } else {
        const colors = ['#3d554c71', '#69745469', '#e9d5ae91', '#59685683'];
        line(ctx, [[px, py], [px + height + 2, py - 1.5]], colors[tint], 1.7);
      }
    }
  }

  function farmGate(ctx) {
    path(ctx, c => {
      c.moveTo(1262, 212);
      c.lineTo(1188, 234);
      c.lineTo(1153, 310);
      c.lineTo(1179, 354);
      c.lineTo(1280, 355);
      c.lineTo(1280, 212);
    }, '#b16b4b48');
    polygon(ctx, [[1157, 311], [1196, 284], [1258, 303], [1257, 321], [1182, 350]], '#ca9862', '#9d6245', 1.5);
    polygon(ctx, [[1177, 258], [1214, 231], [1254, 257], [1254, 314], [1177, 314]], '#a64738', '#63392e', 2);
    polygon(ctx, [[1165, 258], [1215, 221], [1265, 254], [1260, 263], [1214, 232], [1170, 266]],
      '#713d34', '#523529', 1.5);
    line(ctx, [[1170, 261], [1215, 228], [1261, 259]], '#e39d66', 2);
    box(ctx, 1191, 257, 47, 56, 3, '#3e4231', '#f3c27f', 3);
    polygon(ctx, [[1220, 257], [1240, 248], [1240, 310], [1220, 314]], '#c17a4d', '#704434', 2);
    line(ctx, [[1233, 255], [1233, 305]], '#e5a166', 1.6);
    oval(ctx, 1225, 286, 2.1, 2.1, '#ffda85');
    line(ctx, [[1185, 315], [1243, 315]], '#e9bb7f', 4);
    doorMarker(ctx, 1190, 339, 'Kitchen →', true);
  }

  function outdoorFloor(ctx, stage, seed) {
    const rng = random(seed + 116);
    const sky = ctx.createLinearGradient(0, 83, 0, 210);
    sky.addColorStop(0, '#eeb775');
    sky.addColorStop(1, '#ffe4a0');
    box(ctx, 0, 83, 1280, 153, 0, sky);
    oval(ctx, 946, 125, 57, 57, '#f9d68c');
    path(ctx, c => {
      c.moveTo(0, 164);
      c.bezierCurveTo(118, 136, 212, 167, 315, 157);
      c.bezierCurveTo(422, 104, 510, 124, 642, 159);
      c.bezierCurveTo(850, 190, 1039, 97, 1280, 136);
      c.lineTo(1280, 230);
      c.lineTo(0, 230);
    }, '#9c925e');
    path(ctx, c => {
      c.moveTo(0, 174);
      c.bezierCurveTo(154, 194, 256, 140, 410, 155);
      c.bezierCurveTo(571, 173, 684, 195, 807, 167);
      c.bezierCurveTo(966, 149, 1075, 161, 1280, 175);
      c.lineTo(1280, 235);
      c.lineTo(0, 235);
    }, '#a9a26a');
    for (let i = 0; i < 23; i++) {
      const x = 10 + i * 62 + rng() * 21;
      pine(ctx, x, 186 + rng() * 16, .39 + rng() * .67,
        ['#657552', '#79905d', '#8b915e'][i % 3]);
    }
    barn(ctx, 158, 191, .78);
    tree(ctx, 65, 201, .97, ['#8f5438', '#ba6940', '#df9a50']);
    tree(ctx, 386, 187, .64, ['#9e5a3b', '#c78449', '#dcaa61']);
    tree(ctx, 1153, 205, 1.04, ['#a35339', '#c2663e', '#ed9c50']);
    tree(ctx, 1235, 213, .84, ['#674f3d', '#a37446', '#c39450']);

    const ground = ctx.createLinearGradient(0, 182, 0, 650);
    ground.addColorStop(0, '#d9ab6d');
    ground.addColorStop(.57, '#ecc486');
    ground.addColorStop(1, '#d5a36b');
    path(ctx, c => {
      c.moveTo(0, 203);
      c.bezierCurveTo(233, 169, 344, 208, 547, 180);
      c.bezierCurveTo(768, 162, 1022, 188, 1280, 188);
      c.lineTo(1280, 659);
      c.lineTo(0, 659);
      c.closePath();
    }, ground);

    const tracks = [
      [[-53, 474], [232, 495, 359, 364, 588, 388], [826, 415, 1031, 449, 1267, 312]],
      [[-15, 271], [267, 214, 379, 285, 597, 275], [826, 229, 1002, 243, 1290, 270]],
    ];
    for (const [start, a, b] of tracks) {
      const trace = c => { c.moveTo(...start); c.bezierCurveTo(...a); c.bezierCurveTo(...b); };
      path(ctx, trace, null, '#f1ce925b', 77);
      path(ctx, trace, null, '#f5d29969', 49);
      for (const dy of [-13, 19]) {
        ctx.save();
        ctx.translate(0, dy);
        path(ctx, trace, null, '#b8855835', 1.5);
        ctx.restore();
      }
    }
    for (let i = 0; i < 550; i++) {
      const x = rng() * 1280;
      const y = 194 + rng() * 464;
      const color = ['#a9765040', '#ffdda576', '#806c483f'][i % 3];
      if (i % 7 === 0) oval(ctx, x, y, 1.7 + rng() * 2.3, 1 + rng(), color);
      else line(ctx, [[x, y], [x + 2 + rng() * 8, y - rng() * 2.3]], color, 1.2);
    }
    const mud = stage.mud;
    oval(ctx, mud.x + mud.w / 2, mud.y + mud.h / 2, mud.w * .55, mud.h * .42,
      '#9c7655a0', '#815f485a', 2, .27);
    oval(ctx, 107, 558, 29, 14, '#c29669a4', null, 1, -.24);
    line(ctx, [[90, 570], [110, 564], [122, 565]], '#e1b982a0', 1.8);

    drawFence(ctx, { x: 32, y: 193, w: 145, h: 13 }, true);
    drawFence(ctx, { x: 319, y: 194, w: 109, h: 13 }, true);
    drawFence(ctx, { x: 677, y: 183, w: 352, h: 14 }, true);
    drawFence(ctx, { x: 335, y: 633, w: 220, h: 15 }, true);
    drawFence(ctx, { x: 827, y: 636, w: 424, h: 14 }, true);
    for (let i = 0; i < 50; i++) {
      const x = rng() * 1280;
      const y = i % 2 ? 643 + rng() * 20 : 205 + rng() * 11;
      wheat(ctx, x, y, 10 + rng() * 18, i % 2 ? '#9c8351' : '#ba8e50', i % 3 ? 1 : -1);
    }
    for (let i = 0; i < 26; i++) {
      foliage(ctx, 20 + rng() * 1235, 211 + rng() * 413, rng() * TAU, .14 + rng() * .16,
        ['#ba623c', '#ca8b46', '#a66f43'][i % 3]);
    }
    for (const cover of stage.cover) patch(ctx, cover, true);
    farmGate(ctx);
    grain(ctx, 0, 83, 1280, 576, seed);
  }

  function rug(ctx, x, y, w, h, color) {
    box(ctx, x + 4, y + 4, w, h, 7, '#3c493524');
    box(ctx, x, y, w, h, 7, color, '#62413873', 1.4);
    box(ctx, x + 7, y + 7, w - 14, h - 14, 4, null, '#f3c78b87', 1.1);
    box(ctx, x + 11, y + 11, w - 22, h - 22, 3, null, '#e1b69257', 1.1);
    for (let i = 0; i < 3; i++) {
      const px = x + w / 2 + (i - 1) * 36;
      polygon(ctx, [[px - 12, y + h / 2], [px, y + 16], [px + 12, y + h / 2], [px, y + h - 16]],
        null, '#f2cb986e', 1.3);
    }
    for (let py = y + 9; py < y + h - 6; py += 5) {
      line(ctx, [[x - 5, py], [x, py], [x + w, py], [x + w + 5, py]], '#c69c7054', .8);
    }
  }

  function wallUtensils(ctx) {
    box(ctx, 315, 106, 223, 9, 3, '#b5875b', '#293e34', 2);
    for (const [x, size] of [[352, 20], [409, 26], [467, 23], [516, 14]]) {
      line(ctx, [[x, 111], [x, 129]], '#d1ab78', 4);
      oval(ctx, x, 130 + size * .56, size * .68, size * .65,
        '#a96b4b', '#3c4739', 2);
      oval(ctx, x, 127 + size * .61, size * .55, size * .48, '#c88f60', '#edbc84', 1.2);
      line(ctx, [[x - size * .26, 127 + size * .42], [x - size * .40, 131 + size * .67]], '#f4c38a', 1.5);
    }
  }

  function kitchenFloor(ctx, stage, seed) {
    const rng = random(seed + 275);
    box(ctx, 0, 83, 1280, 125, 0, '#45665a');
    box(ctx, 0, 146, 1280, 58, 0, '#6e8b70');
    for (let j = 0; j < 3; j++) {
      for (let i = -1; i < 40; i++) {
        box(ctx, i * 37 + (j % 2) * 18, 91 + j * 31, 36, 30, 1,
          (i + j) % 5 === 0 ? '#91a17d35' : '#1b3b3618');
      }
    }
    line(ctx, [[0, 192], [1280, 192]], '#2e4b42', 14);
    line(ctx, [[0, 186], [1280, 186]], '#d8b581', 4);
    line(ctx, [[0, 195], [1280, 195]], '#7c7659', 4);
    const floor = ctx.createLinearGradient(0, 199, 0, 658);
    floor.addColorStop(0, '#c8b792');
    floor.addColorStop(.56, '#e4cda4');
    floor.addColorStop(1, '#ccb190');
    box(ctx, 0, 198, 1280, 462, 0, floor);
    const tileColors = ['#a1a28530', '#f5e4bb38', '#c19f7923', '#e9d4ac62'];
    for (let row = 0; row < 9; row++) {
      for (let col = -1; col < 19; col++) {
        const x = col * 76 + (row % 2) * 38;
        const y = 199 + row * 52;
        box(ctx, x + 1, y + 1, 74, 50, 2, tileColors[(col + row * 7 + 16) % 4], '#6f745937', .9);
        if (rng() > .69) line(ctx, [[x + 11, y + 9], [x + 21, y + 9]], '#fff2c45a', 1.3);
      }
    }
    for (let i = 0; i < 230; i++) {
      const x = rng() * 1280;
      const y = 200 + rng() * 459;
      line(ctx, [[x, y], [x + rng() * 8, y]], i % 2 ? '#89664b2e' : '#fff5ce65', 1);
    }
    rug(ctx, 57, 448, 132, 80, '#9a5d4e');
    rug(ctx, 1023, 563, 184, 58, '#9d6a55');
    rug(ctx, 89, 237, 91, 62, '#858b69');
    box(ctx, 48, 110, 197, 63, 4, '#805e48', '#293e34', 2);
    box(ctx, 48, 107, 200, 11, 3, '#d2a875', '#4a4334', 1.5);
    for (const px of [62, 120, 178]) {
      box(ctx, px, 124, 49, 42, 3, '#9b7555', '#53503c', 1.5);
      line(ctx, [[px + 17, 130], [px + 29, 130]], '#e8c486', 2);
    }
    wallUtensils(ctx);
    box(ctx, 644, 114, 146, 11, 4, '#cb9d68', '#4c503b', 1.7);
    for (let i = 0; i < 4; i++) {
      const px = 663 + i * 34;
      box(ctx, px, 92 + (i % 2) * 3, 19, 22 - (i % 2) * 3, 4,
        ['#c67750', '#ddbb7d', '#a6a56e', '#b87d5b'][i], '#5a6550', 1.1);
      line(ctx, [[px + 3, 97], [px + 15, 97]], '#ffe5a47d', 1.1);
    }
    const wx = 1097;
    windowFrame(ctx, wx, 99, 110, 89);
    polygon(ctx, [[wx + 8, 195], [wx + 98, 195], [wx + 123, 246], [wx - 11, 246]], '#f1d59286');
    doorMarker(ctx, 1151, 224, 'Escape ↑');
    for (const cover of stage.cover) patch(ctx, cover, false);
    grain(ctx, 0, 83, 1280, 576, seed);
  }

  function worldBackdrop(ctx, stage, seed) {
    if (stage.id === 'farm') outdoorFloor(ctx, stage, seed);
    else kitchenFloor(ctx, stage, seed);
    line(ctx, [[27, 89], [27, 651], [1253, 651], [1253, 89]], '#422d2541', 1.4);
  }

  Object.assign(Thyme, { tree, pine, barn, wheat, foliage, patch, worldBackdrop });
})();
