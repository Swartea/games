'use strict';

(() => {
  const FARM = {
    id: 'farm',
    name: 'Farmyard',
    tip: 'Hop fences. Sneak in hay to break the farmer’s line of sight.',
    goal: 'Reach the kitchen door',
    bounds: { x: 42, y: 179, w: 1196, h: 453 },
    spawn: { x: 100, y: 473 },
    exit: { x: 1160, y: 277, w: 78, h: 80 },
    blocks: [
      { kind: 'fence', x: 184, y: 324, w: 277, h: 17, low: true },
      { kind: 'fence', x: 445, y: 469, w: 178, h: 17, low: true },
      { kind: 'hay', x: 502, y: 221, w: 102, h: 56 },
      { kind: 'hay', x: 731, y: 547, w: 110, h: 53 },
      { kind: 'cart', x: 887, y: 432, w: 105, h: 65 },
      { kind: 'fence', x: 1029, y: 251, w: 17, h: 140, low: true },
      { kind: 'pumpkins', x: 169, y: 543, w: 139, h: 63, low: true },
    ],
    cover: [
      { x: 318, y: 423, w: 112, h: 78 },
      { x: 681, y: 301, w: 108, h: 73 },
      { x: 1046, y: 499, w: 141, h: 77 },
    ],
    mud: { x: 75, y: 529, w: 69, h: 76 },
    supplies: [[258, 410], [445, 235], [785, 461], [1100, 450]],
    patrol: [[647, 387], [786, 468], [882, 322], [715, 230], [617, 304]],
    farmer: { pace: 98, chase: 209, sight: 265, angle: 2.78, predict: .19 },
  };

  const KITCHEN = {
    id: 'kitchen',
    name: 'Kitchen',
    tip: 'Time the oven, hop the carving knife, then reach the open window.',
    goal: 'Escape through the window',
    bounds: { x: 42, y: 191, w: 1196, h: 442 },
    spawn: { x: 104, y: 489 },
    exit: { x: 1090, y: 191, w: 123, h: 51 },
    blocks: [
      { kind: 'island', x: 289, y: 348, w: 211, h: 83 },
      { kind: 'cutting', x: 519, y: 257, w: 123, h: 70 },
      { kind: 'pantry', x: 779, y: 191, w: 68, h: 176 },
      { kind: 'oven', x: 846, y: 260, w: 174, h: 121 },
      { kind: 'counter', x: 1058, y: 418, w: 180, h: 76 },
      { kind: 'shelf', x: 579, y: 555, w: 148, h: 62 },
      { kind: 'counter', x: 860, y: 526, w: 132, h: 107 },
      { kind: 'stool', x: 210, y: 240, w: 59, h: 45, low: true },
      { kind: 'sack', x: 735, y: 508, w: 77, h: 44, low: true },
    ],
    cover: [
      { x: 118, y: 321, w: 97, h: 79 },
      { x: 356, y: 497, w: 114, h: 80 },
      { x: 1009, y: 503, w: 94, h: 53 },
    ],
    supplies: [[226, 475], [421, 271], [708, 452], [1083, 295]],
    patrol: [[738, 268], [724, 426], [1018, 499], [1071, 347], [1076, 234]],
    farmer: { pace: 113, chase: 231, sight: 300, angle: 2.64, predict: .34 },
    heat: { x: 842, y: 374, w: 184, h: 115, period: 4.4 },
    knife: { start: { x: 619, y: 334 }, end: { x: 820, y: 495 }, period: 3.6 },
  };

  Object.assign(Thyme, { STAGES: [FARM, KITCHEN] });
})();
