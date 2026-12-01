import { CAPSTAN_HUB, CAPSTAN_MOUNT } from './capstan.js';
import { HEIGHT, TAU, WIDTH, randomSource } from './config.js';
import { box, disk, glow, line, linear, path, rivet } from './draw.js';

function sky(ctx, colors) {
  ctx.fillStyle = linear(ctx, 0, 20, 0, 588, ...colors);
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

function ridge(ctx, points, color) {
  path(ctx, [...points, [WIDTH, HEIGHT], [0, HEIGHT]], color);
}

function cloud(ctx, x, y, width, color) {
  path(ctx, [
    [x, y + 8], [x + width * 0.13, y + 5], [x + width * 0.23, y - 1],
    [x + width * 0.38, y - 3], [x + width * 0.48, y - 14], [x + width * 0.58, y - 17],
    [x + width * 0.69, y - 7], [x + width * 0.77, y - 4], [x + width * 0.82, y + 1],
    [x + width * 0.91, y + 2], [x + width, y + 8],
  ], color);
}

function conifer(ctx, x, y, height, color) {
  const w = height * 0.44;
  ctx.fillStyle = color;
  ctx.fillRect(x - 1.6, y - height * 0.48, 3.2, height * 0.48);
  path(ctx, [
    [x, y - height], [x + w * 0.32, y - height * 0.62], [x + w * 0.16, y - height * 0.64],
    [x + w * 0.44, y - height * 0.39], [x + w * 0.25, y - height * 0.42], [x + w * 0.55, y - height * 0.17],
    [x, y - height * 0.23], [x - w * 0.53, y - height * 0.13], [x - w * 0.23, y - height * 0.43],
    [x - w * 0.4, y - height * 0.39], [x - w * 0.15, y - height * 0.64], [x - w * 0.3, y - height * 0.61],
  ], color);
}

function soil(ctx, random, x, y, w, [top, face, shadow], grassy = false) {
  ctx.fillStyle = linear(ctx, x, y, x, y + 105, face, shadow);
  ctx.fillRect(x, y, w, HEIGHT - y);
  ctx.fillStyle = top;
  ctx.fillRect(x, y, w, 6);
  for (let i = 0; i < w * 0.33; i++) {
    const xx = x + random() * w;
    const yy = y + 7 + random() * 90;
    const length = 1 + random() * (grassy ? 6 : 16);
    path(ctx, [[xx, yy], [xx + length, yy - 1], [xx + length * 0.54, yy + 2]],
      i % 3 ? '#e1caa122' : '#151e2555');
  }
  if (!grassy) return;
  for (let i = 0; i < w * 0.16; i++) {
    const xx = x + random() * w;
    const blade = 2 + random() * 9;
    path(ctx, [[xx, y + 3], [xx - 2.5, y - blade], [xx + 3, y + 1], [xx + 6, y - blade * 0.55], [xx + 5, y + 4]], top);
    if (i % 14 === 0) disk(ctx, xx - 2, y - blade, 1.7, '#fbe6a7');
  }
}

function timber(ctx, a, b, thickness, color, edge = '#372c29') {
  line(ctx, a[0], a[1], b[0], b[1], edge, thickness + 4);
  line(ctx, a[0], a[1], b[0], b[1], color, thickness);
  line(ctx, a[0] - 2, a[1] - 2, b[0] - 2, b[1] - 2, '#ffffff24', 1);
  rivet(ctx, a[0], a[1], 2);
  rivet(ctx, b[0], b[1], 2);
}

function shed(ctx, x, y, width, height, mill = false) {
  const roof = mill ? '#34314b' : '#483035';
  const wall = mill ? '#675866' : '#866249';
  const left = x + 30;
  const right = x + width - 32;
  const eave = y + 75;
  path(ctx, [[left, eave], [x + width * 0.44, y + 17], [right, eave + 20],
    [right, y + height], [left, y + height]], wall);
  for (let row = 0; row < (height - 75) / 12; row++) {
    const yy = eave + row * 12;
    line(ctx, left, yy, right, yy, row % 2 ? '#362f4460' : '#d8b27c47', 2);
  }
  path(ctx, [[x, eave + 2], [x + width * 0.42, y], [x + width, eave + 25],
    [right + 14, eave + 41], [x + width * 0.42, y + 19], [x + 14, eave + 14]], roof, '#22272b', 2);
  line(ctx, x + 10, eave + 2, x + width * 0.42, y + 7, '#b3947e69', 2);
  for (const [wx, wy] of [[left + 20, eave + 29], [right - 65, eave + 59]]) {
    glow(ctx, wx + 21, wy + 23, 63, mill ? '#ffd38a57' : '#fcc18568');
    box(ctx, wx, wy, 44, 48, 2, '#fbc16f', '#3f3741', 6);
    line(ctx, wx + 22, wy, wx + 22, wy + 47, '#745344', 3);
    line(ctx, wx, wy + 23, wx + 43, wy + 23, '#745344', 3);
    line(ctx, wx - 6, wy + 50, wx + 50, wy + 50, '#312b32', 5);
  }
  box(ctx, x + width * 0.40, y + height - 128, width * 0.26, 128, 1, '#292e31', '#453b3a', 7);
}

function yard(ctx, random) {
  sky(ctx, ['#152b2f', '#68483f', '#edaa73']);
  glow(ctx, 595, 355, 310, '#ffd79958');
  disk(ctx, 593, 350, 99, '#ffd79baf');
  cloud(ctx, 415, 253, 291, '#ffdcbb25');
  cloud(ctx, 690, 287, 330, '#fedab64c');
  cloud(ctx, 37, 310, 302, '#ffd6a82e');
  ridge(ctx, [[0, 435], [104, 382], [160, 390], [268, 355], [354, 380], [448, 425], [547, 404], [676, 379], [809, 421], [948, 378], [1109, 429], [1280, 413]], '#996858');
  ridge(ctx, [[0, 443], [184, 416], [286, 449], [407, 413], [515, 450], [663, 435], [781, 411], [881, 446], [1034, 426], [1280, 440]], '#634e46');
  for (let i = 0; i < 55; i++) {
    const x = i * 25 + random() * 14;
    conifer(ctx, x, 514 + random() * 18, 38 + random() * 59, i % 4 ? '#4c4e44' : '#5e5a47');
  }
  shed(ctx, 882, 312, 365, 230);
  for (const x of [49, 523, 810]) {
    line(ctx, x, 533, x, 405, '#544237', 5);
    line(ctx, x - 11, 413, x + 12, 413, '#544237', 4);
  }
  ctx.strokeStyle = '#664940a0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(48, 413);
  ctx.quadraticCurveTo(274, 450, 523, 413);
  ctx.quadraticCurveTo(689, 437, 810, 413);
  ctx.stroke();

  soil(ctx, random, 0, 541, WIDTH, ['#e1b080', '#a17458', '#342e2a']);
  line(ctx, 0, 564, WIDTH, 564, '#51443885', 4);
  for (let x = 30; x < WIDTH; x += 71) {
    path(ctx, [[x, 554], [x + 41, 554], [x + 60, 560], [x + 15, 560]], '#efc19544');
  }
}

function stratum(ctx, points, colors) {
  path(ctx, points, linear(ctx, 0, 512, 0, 685, ...colors));
}

function gorge(ctx, random) {
  sky(ctx, ['#cfe7d6', '#9ccabf', '#73a9a5']);
  glow(ctx, 1082, 163, 180, '#fff5c25c');
  disk(ctx, 1082, 163, 40, '#fdf3cb');
  cloud(ctx, 162, 181, 307, '#f5f4d867');
  cloud(ctx, 512, 237, 265, '#f6f6da64');
  cloud(ctx, 865, 248, 465, '#e8edd075');
  ridge(ctx, [[0, 240], [107, 212], [170, 255], [237, 262], [291, 341], [347, 374], [485, 376], [600, 423], [714, 379], [817, 352], [861, 305], [922, 289], [1000, 255], [1203, 284], [1280, 246]], '#85af9c');
  path(ctx, [[0, 240], [107, 212], [170, 255], [237, 262], [291, 341], [267, 334], [229, 290], [170, 280], [103, 235], [0, 259]], '#a3c3a8');
  path(ctx, [[861, 305], [922, 289], [1000, 255], [1203, 284], [1280, 246], [1280, 269], [1211, 302], [1004, 273], [935, 303]], '#9ec5af');
  ridge(ctx, [[0, 290], [123, 270], [191, 327], [264, 350], [315, 435], [385, 450], [512, 457], [577, 498], [630, 470], [751, 448], [793, 406], [864, 399], [920, 322], [1022, 310], [1089, 344], [1280, 316]], '#689b8d');
  path(ctx, [[0, 292], [123, 270], [191, 327], [156, 399], [120, 407], [132, 337], [107, 298], [0, 319]], '#427e78');
  path(ctx, [[0, 322], [104, 302], [124, 334], [0, 362]], '#568d82');
  path(ctx, [[0, 371], [114, 340], [105, 398], [0, 422]], '#4f877d');
  path(ctx, [[915, 341], [1021, 310], [1089, 344], [1280, 316], [1280, 350], [1090, 372], [1017, 334], [924, 366]], '#85b29d');
  path(ctx, [[919, 342], [939, 341], [930, 379], [919, 433], [890, 452], [895, 427], [913, 372]],
    linear(ctx, 0, 338, 0, 460, '#cae1b9a6', '#8ad2c1bb', '#c7e6c135'));
  line(ctx, 925, 350, 903, 431, '#d4edce64', 2);
  ridge(ctx, [[0, 400], [134, 395], [194, 428], [271, 416], [318, 452], [406, 479], [506, 504], [673, 516], [777, 480], [809, 454], [912, 414], [1051, 436], [1161, 405], [1280, 430]], '#4e8478');
  for (let i = 0; i < 43; i++) {
    const x = random() * WIDTH;
    if (x < 440 || x > 797) conifer(ctx, x, 516 - random() * 24, 12 + random() * 45, '#3f786d');
  }

  path(ctx, [[467, 525], [594, 489], [668, 489], [723, 526], [909, 720], [280, 720]],
    linear(ctx, 0, 489, 0, 668, '#b1d9bd', '#64b8b1', '#267281', '#123f54'));
  for (let i = 0; i < 60; i++) {
    const y = 523 + random() * 113;
    const x = 595 + (random() - 0.5) * (205 + (y - 519) * 2.3);
    const width = 5 + random() * (24 + (y - 502) * 0.6);
    line(ctx, x, y, x + width, y, i % 4 ? '#d5f4c952' : '#3b8a9785', 1 + random() * 1.8);
  }

  stratum(ctx, [[0, 521], [380, 521], [375, 551], [399, 572], [383, 607], [398, 662], [372, 720], [0, 720]],
    ['#7e7865', '#5e6359', '#233b3e']);
  stratum(ctx, [[820, 521], [1280, 521], [1280, 720], [814, 720], [809, 681], [825, 641], [813, 609], [830, 566]],
    ['#929076', '#56635a', '#203e3d']);
  path(ctx, [[0, 548], [168, 545], [264, 555], [375, 551], [399, 572], [264, 581], [156, 571], [0, 576]], '#9f92724d');
  path(ctx, [[824, 542], [943, 546], [1059, 540], [1280, 548], [1280, 568], [1032, 562], [950, 572], [830, 566]], '#b2a68357');
  path(ctx, [[0, 582], [129, 574], [222, 586], [392, 588], [383, 607], [262, 607], [166, 598], [0, 612]], '#172e3b40');
  for (const [x1, x2] of [[0, 372], [832, WIDTH]]) {
    line(ctx, x1, 522, x2, 522, '#c9c99a', 5);
    for (let i = 0; i < 77; i++) {
      const x = x1 + random() * (x2 - x1);
      const y = 532 + random() * 83;
      path(ctx, [[x, y], [x + 3 + random() * 23, y - 2], [x + 6, y + 3]], i % 5 ? '#d5c9962f' : '#20343970');
    }
  }

  for (const [x, direction] of [[365, 1], [835, -1]]) {
    timber(ctx, [x - 10 * direction, 355], [x - 23 * direction, 539], 15, '#9f694c');
    timber(ctx, [x + 8 * direction, 354], [x + 20 * direction, 547], 12, '#b77c57');
    timber(ctx, [x - 11 * direction, 383], [x + 15 * direction, 485], 7, '#875d49');
    timber(ctx, [x + 10 * direction, 389], [x - 20 * direction, 483], 6, '#9f684d');
    box(ctx, x - 18, 339, 36, 15, 3, '#d08656', '#513d33', 2);
    box(ctx, x - 27, 511, 54, 13, 1, '#9a6141', '#493f32', 2);
  }
}

function siege(ctx, random) {
  sky(ctx, ['#d7dcb1', '#f3e9bd', '#e6cc88']);
  glow(ctx, 192, 193, 226, '#fff5caae');
  disk(ctx, 192, 193, 53, '#fff6cf');
  cloud(ctx, 102, 218, 233, '#fff5db8b');
  cloud(ctx, 382, 174, 301, '#fff7da83');
  cloud(ctx, 734, 254, 312, '#fff7da6a');
  ridge(ctx, [[0, 370], [109, 345], [182, 303], [259, 307], [335, 357], [445, 384], [520, 363], [691, 402], [772, 365], [879, 354], [988, 397], [1091, 354], [1208, 342], [1280, 354]], '#a9b47e');
  ridge(ctx, [[0, 418], [113, 397], [216, 399], [300, 429], [385, 415], [534, 419], [673, 438], [770, 427], [884, 410], [987, 428], [1137, 405], [1280, 386]], '#899f6e');
  ridge(ctx, [[0, 448], [161, 450], [257, 474], [361, 472], [528, 441], [652, 448], [791, 477], [914, 455], [1116, 450], [1280, 477]], '#708e55');
  for (let i = 0; i < 78; i++) {
    const x = i * 17 + random() * 17;
    conifer(ctx, x, 470 + random() * 22, 13 + random() * 35, i % 4 ? '#648650' : '#77935a');
  }
  path(ctx, [[0, 492], [136, 483], [259, 489], [447, 476], [647, 488], [839, 482], [1062, 497], [1280, 479], [1280, 529], [0, 529]], '#9fb56d');
  path(ctx, [[466, 472], [578, 440], [625, 446], [550, 474], [517, 485]], '#a9bd778c');
  path(ctx, [[625, 477], [699, 459], [763, 477], [727, 484], [666, 486]], '#b5c48581');
  for (let x = 12; x < WIDTH; x += 39) {
    const y = 494 + Math.sin(x * 0.016) * 5;
    line(ctx, x, y, x + 4, y + 26, '#75874d', 3);
    line(ctx, x, y + 7, x + 39, y + 8 + Math.sin(x * 0.16) * 4, '#879458', 2);
  }
  soil(ctx, random, 0, 529, WIDTH, ['#bcc77a', '#827846', '#3d4933'], true);
  path(ctx, [[0, 568], [270, 550], [510, 556], [761, 545], [1071, 558], [1280, 550], [1280, 562], [1071, 570], [761, 558], [510, 567], [270, 560], [0, 579]], '#b5a97446');

  timber(ctx, [306, 462], [233, 526], 16, '#b98350');
  timber(ctx, [306, 462], [364, 526], 19, '#9d7147');
  timber(ctx, [258, 503], [344, 503], 13, '#b2824e');
  timber(ctx, [215, 526], [383, 526], 13, '#8e6545');
  box(ctx, 472, 469, 35, 58, 1, '#9d7951', '#574633', 3);
  line(ctx, 478, 474, 478, 520, '#e3b17d6b', 2);
  rivet(ctx, 481, 483, 3);
  for (let i = 0; i < 12; i++) {
    const x = 863 + i * 24;
    path(ctx, [[x, 526], [x + 5, 518], [x + 21, 519], [x + 25, 527]], '#ad9b77', '#6d6d50', 1);
  }
}

function warehouse(ctx, random) {
  sky(ctx, ['#161c35', '#29324e', '#4a5363']);
  for (let x = 24; x < WIDTH; x += 235) {
    box(ctx, x + 23, 167, 139, 242, 1, '#38415d', '#222740', 7);
    box(ctx, x + 37, 181, 111, 102, 0, '#4c587b', '#292f47', 4);
    for (const wx of [x + 61, x + 91, x + 122]) line(ctx, wx, 183, wx, 283, '#29304e', 4);
    for (const y of [214, 246]) line(ctx, x + 39, y, x + 147, y, '#29304e', 4);
    path(ctx, [[x + 41, 276], [x + 120, 188], [x + 138, 187], [x + 66, 278]], '#7892b822');
    line(ctx, x, 125, x, 531, '#1c253c', 16);
    line(ctx, x + 6, 125, x + 6, 528, '#516078', 3);
    for (const yy of [167, 325, 493]) rivet(ctx, x + 4, yy, 3, '#65758d');
  }
  for (const y of [130, 170, 325, 433]) line(ctx, 0, y, WIDTH, y, '#212b41', 8);
  for (let x = 0; x < WIDTH; x += 149) {
    line(ctx, x, 130, x + 78, 169, '#465275', 5);
    line(ctx, x + 78, 169, x + 149, 130, '#465275', 5);
  }
  for (const x of [173, 574, 1011]) {
    glow(ctx, x, 243, 166, '#eeb96e5a');
    path(ctx, [[x - 17, 234], [x + 16, 234], [x + 104, 501], [x - 103, 501]], '#ffe0a00c');
    line(ctx, x, 173, x, 224, '#20263a', 4);
    path(ctx, [[x - 23, 240], [x - 15, 223], [x + 17, 223], [x + 25, 240]], '#292e40', '#636484', 2);
    box(ctx, x - 21, 239, 43, 5, 2, '#ffd58a');
  }
  box(ctx, 480, 254, 403, 14, 2, '#5c5264', '#24293c', 3);
  line(ctx, 480, 256, 881, 256, '#c3a86d66', 1);
  box(ctx, 654, 248, 43, 29, 5, '#bc9667', '#382b32', 3);
  line(ctx, 676, 268, 676, 286, '#d5c3a6', 4);
  for (let x = 660; x < 693; x += 12) rivet(ctx, x, 255, 2.5);

  const { x: hub, y: spindle } = CAPSTAN_HUB;
  const { x: post, y: shelf } = CAPSTAN_MOUNT;
  glow(ctx, hub, spindle + 14, 111, '#ffd2912d');
  timber(ctx, [post, shelf], [post, 526], 15, '#6c7486', '#303a4e');
  timber(ctx, [post + 14, shelf + 1], [post + 41, 526], 9, '#73798b', '#32384d');
  timber(ctx, [post, shelf + 62], [post + 29, 472], 7, '#626e80', '#303a4e');
  box(ctx, hub - 36, shelf - 7, 114, 12, 2, '#677587', '#2b364b', 2.2);
  line(ctx, hub - 34, shelf - 5, hub + 76, shelf - 5, '#a1a999', 1.2);
  for (const x of [hub - 29, hub + 66]) rivet(ctx, x, shelf - 1, 2.5);

  for (const [x, y] of [[345, 416], [487, 452], [628, 491]]) {
    timber(ctx, [x, y], [x - 16, 524], 10, '#545e77', '#2c364c');
    timber(ctx, [x, y + 6], [x + 43, 524], 9, '#646b7c', '#343e52');
  }
  soil(ctx, random, 0, 529, WIDTH, ['#af9d7a', '#596375', '#252e44']);
  line(ctx, 0, 575, WIDTH, 575, '#77747a', 3);
  for (let x = 11; x < WIDTH; x += 42) {
    path(ctx, [[x, 542], [x + 15, 542], [x + 26, 550], [x + 10, 550]], '#d0a15c79');
  }
}

function mill(ctx, random) {
  sky(ctx, ['#3d425f', '#646c86', '#8e989e']);
  glow(ctx, 1027, 225, 273, '#d3a99552');
  cloud(ctx, -40, 171, 535, '#2d3a5862');
  cloud(ctx, 183, 225, 470, '#3e496666');
  cloud(ctx, 605, 194, 442, '#303a557a');
  ridge(ctx, [[0, 332], [117, 274], [209, 292], [306, 391], [415, 386], [483, 417], [638, 355], [747, 356], [888, 401], [973, 384], [1086, 341], [1280, 385]], '#526575');
  ridge(ctx, [[0, 391], [135, 369], [249, 417], [349, 450], [468, 429], [637, 460], [811, 430], [998, 453], [1157, 423], [1280, 426]], '#465e6d');
  for (let i = 0; i < 58; i++) {
    const x = random() * WIDTH;
    conifer(ctx, x, 518 + random() * 37, 28 + random() * 72, i % 3 ? '#3a5660' : '#4d6871');
  }
  shed(ctx, 942, 174, 332, 354, true);
  for (const x of [957, 1195]) {
    timber(ctx, [x, 344], [x - 16, 571], 16, '#544852', '#303b4e');
    timber(ctx, [x + 16, 358], [x + 50, 567], 11, '#64545a', '#3b404f');
    timber(ctx, [x, 371], [x + 39, 426], 9, '#695956', '#333e53');
  }
  ctx.fillStyle = linear(ctx, 0, 537, 0, 682, '#587684', '#426578', '#253f58');
  ctx.fillRect(445, 548, 835, 172);
  for (let i = 0; i < 127; i++) {
    const y = 552 + random() * 130;
    const x = 442 + random() * 839;
    if (x > 945) line(ctx, x, y, x + 10 + random() * 34, y, i % 3 ? '#e4bd8855' : '#e8837750', 1.1);
    else line(ctx, x, y, x + 8 + random() * 40, y, '#b0d9e050', 1.4);
  }
  soil(ctx, random, 0, 541, 463, ['#85978a', '#615d5b', '#394754'], true);
  for (let x = 54; x < 442; x += 128) {
    const y = 523 + (x % 3) * 5;
    line(ctx, x, y, x + 2, 545, '#514a4e', 8);
    rivet(ctx, x, y + 2, 3, '#af9379');
  }
  line(ctx, 20, 537, 458, 537, '#a68c786a', 2);
}

const SCENERY = { yard, gorge, siege, warehouse, mill };

export function makeBackdrop(level, seed) {
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  const random = randomSource(seed ^ 8073);
  SCENERY[level.id](ctx, random);
  for (let i = 0; i < 21500; i++) {
    const x = random() * WIDTH;
    const y = random() * HEIGHT;
    ctx.fillStyle = i % 3 ? '#fff8de13' : '#142e391e';
    ctx.fillRect(x, y, 0.5 + random() * 1.5, 1);
  }
  return canvas;
}

function millWheel(ctx, time) {
  ctx.save();
  ctx.translate(1118, 452);
  ctx.rotate(time * 0.3);
  disk(ctx, 0, 0, 87, '#2f3b4dc5', '#51444d', 16);
  disk(ctx, 0, 0, 73, null, '#a58374', 4);
  for (let i = 0; i < 12; i++) {
    ctx.rotate(TAU / 12);
    box(ctx, -6, -77, 12, 72, 2, '#816657', '#423b47', 2);
    box(ctx, -12, -96, 24, 15, 1, '#9e7767', '#463f4d', 2);
    rivet(ctx, 0, -83, 2.5);
  }
  disk(ctx, 0, 0, 15, '#533e46', '#b58c72', 3);
  rivet(ctx, 0, 0, 6);
  ctx.restore();
}

export function drawWeather(ctx, level, time, seed) {
  const random = randomSource((seed * 671) ^ 2837);
  if (level.id === 'mill') {
    millWheel(ctx, time);
    for (let i = 0; i < 137; i++) {
      const x = (random() * WIDTH + time * 36) % WIDTH;
      const y = (random() * 600 + time * (118 + random() * 55)) % 600;
      line(ctx, x, y, x + 5, y + 12, i % 5 ? '#c5e4f044' : '#c5e4f065', 1);
    }
  }
  if (level.id === 'gorge' || level.id === 'mill') {
    const mill = level.id === 'mill';
    for (let i = 0; i < 29; i++) {
      const y = (mill ? 559 : 534) + random() * 74;
      const x = (mill ? 470 + random() * 804 : 416 + random() * 360) + Math.sin(i * 65 + time * 1.6) * 16;
      line(ctx, x, y, x + 6 + random() * 40, y, '#ddffe38c');
    }
  }
}
