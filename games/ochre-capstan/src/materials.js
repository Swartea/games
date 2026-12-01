// Paints parts in their own coordinates so the same art serves the world and tool belt.
import { CAPSTAN_MOTOR_FRAME } from './capstan.js';
import { TAU, distance, xy } from './config.js';
import { box, disk, glow, line, linear, path, rivet, textAt } from './draw.js';
import { pinPosition, ropeCurve } from './physics.js';

const PLANK_PAINT = {
  oak: ['#e7bd7b', '#c78b4d', '#954e2c'],
  gantry: ['#d49b68', '#ac764f', '#805437'],
  steel: ['#aeb4b5', '#647c89', '#485263'],
};

function grain(ctx, width, height, seed) {
  const count = Math.max(3, Math.floor(height / 4));
  for (let row = 0; row < count; row++) {
    const y = -height / 2 + 2 + (height - 4) * (row + 0.5) / count;
    const drift = Math.sin((row + 2) * 31.7 + seed) * width * 0.13;
    const dark = row % 3 === 1;

    ctx.beginPath();
    ctx.moveTo(-width * 0.48 + Math.abs(drift) * 0.28, y);
    ctx.bezierCurveTo(-width * 0.30 + drift, y - 2.2, width * 0.03, y + 2.1, width * 0.14 + drift, y);
    ctx.lineTo(width * 0.48 - Math.abs(drift), y + Math.cos(row) * 0.65);
    ctx.strokeStyle = dark ? '#4b2b2456' : '#ffdfa542';
    ctx.lineWidth = dark ? 1.1 : 0.8;
    ctx.stroke();
  }
}

function plank(ctx, part) {
  const { width, height, tint } = part;
  const halfWidth = width / 2;
  const halfHeight = height / 2;
  const metal = tint === 'steel';
  const framed = tint === 'gantry';
  const finish = metal ? PLANK_PAINT.steel : framed ? PLANK_PAINT.gantry : PLANK_PAINT.oak;
  const face = linear(ctx, 0, -halfHeight, 0, halfHeight, ...finish);
  box(ctx, -halfWidth, -halfHeight, width, height, 3, face, '#41352d', 1.7);
  line(ctx, -halfWidth + 3, -halfHeight + 2.5, halfWidth - 3, -halfHeight + 2.5, '#ffe5a97d', 1);
  if (!metal) grain(ctx, width - 1, height - 1, part.id);

  const brackets = width > 180
    ? [-halfWidth + 10, -width / 4, width / 4, halfWidth - 10]
    : [-halfWidth + 8, halfWidth - 8];
  for (const x of brackets) {
    if (x < -halfWidth + 4) continue;
    if (framed || metal) box(ctx, x - 4, -halfHeight + 0.4, 8, height - 0.8, 1, '#353b40a0');
    rivet(ctx, x, 0, height > 13 ? 2.8 : 1.8, metal ? '#d5cea6' : '#f0c288');
  }

  if (tint === 'lever') {
    box(ctx, -halfWidth - 2, -halfHeight - 4, 27, height + 8, 3, '#4e5350', '#40312c', 1.6);
    rivet(ctx, -halfWidth + 7, -4, 2.2);
    rivet(ctx, -halfWidth + 17, 5, 2.2);
    box(ctx, halfWidth - 31, -halfHeight - 5, 31, height + 4, 4, '#af784a', '#583e32', 1.3);
  }
}

function crate(ctx, part) {
  const { width, height, tint, kind, tag } = part;
  const left = -width / 2;
  const right = -left;
  const top = -height / 2;
  const bottom = -top;
  const strap = Math.max(5, Math.min(width, height) * 0.13);
  const parcel = kind === 'cargo';
  const face = parcel ? '#78beb1' : tint || '#cf9259';
  const shade = parcel ? '#315a55' : '#744833';
  const panel = linear(ctx, 0, top, 0, bottom, face, face, shade);
  box(ctx, left, top, width, height, 2, panel, '#432f28', 1.8);
  grain(ctx, width - 2, height - 3, part.id);

  const brace = parcel ? '#3b7066' : '#744835';
  path(ctx, [[left + 4, top + 8], [left + 9, top + 4], [right - 4, bottom - 9], [right - 8, bottom - 4]], brace);
  path(ctx, [[right - 4, top + 8], [right - 9, top + 4], [left + 4, bottom - 9], [left + 8, bottom - 4]], '#f1c08d91');
  for (const x of [left + 1.5, right - strap - 1.5]) {
    box(ctx, x, top + 1, strap, height - 2, 1, parcel ? '#93b9a6' : '#dea46c', '#6c463844', 0.8);
    line(ctx, x + 1.5, top + 2, x + 1.5, bottom - 3, '#ffe0aa8c');
    for (const y of [top + 5, bottom - 5]) rivet(ctx, x + strap / 2, y, 1.8, '#c6a07b');
  }
  box(ctx, left + strap + 2, top + 3, width - 2 * strap - 4, 3, 1.3, '#ffe2a780');

  if (tag === 'freight' || tag === 'hoist-load' || parcel) {
    const stencil = parcel ? 'POST' : tag === 'hoist-load' ? 'LOAD' : 'OC';
    box(ctx, -width * 0.23, -7.5, width * 0.46, 15, 2, '#272e2ac9', '#ffe2ab9c', 0.75);
    textAt(ctx, stencil, 0, 0, 12, '#ffe4b8', 'center', 'Barlow, sans-serif');
  }
}

function keep(ctx, part) {
  const { width, height, tint, tag } = part;
  const left = -width / 2;
  const right = -left;
  const top = -height / 2;
  const bottom = -top;
  const crest = tag === 'crest';
  const timber = linear(ctx, left, top, right, bottom, tint, crest ? '#7f4d44' : '#996641');
  box(ctx, left, top, width, height, 2, timber, '#584131', 1.8);
  for (let x = left + 10; x < right; x += 10) {
    line(ctx, x, top + 4, x - 1, bottom - 3, '#6547356e');
    line(ctx, x + 2, top + 4, x + 2, bottom - 3, '#ffdf9f42', 1);
  }
  box(ctx, left + 0.5, top + 2, width - 1, crest ? 6 : 8, 1, crest ? '#bd785a' : '#e2b377', '#594330', 0.9);
  rivet(ctx, left + 6, top + 6, 1.9);
  rivet(ctx, right - 7, top + 6, 1.9);

  if (tag === 'door') {
    ctx.fillStyle = '#4e3e2f';
    ctx.beginPath();
    ctx.moveTo(-16, bottom - 1);
    ctx.lineTo(-16, 1);
    ctx.arc(0, 1, 16, Math.PI, 0);
    ctx.lineTo(16, bottom - 1);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#dbb481';
    ctx.lineWidth = 3;
    ctx.stroke();
    line(ctx, 0, -11, 0, bottom, '#9f785d', 1);
    rivet(ctx, 5, 11, 1.7);
  }
  if (tag === 'ramparts') {
    box(ctx, -14, -3, 5.5, 23, 1, '#4b4034', '#efc68f80', 1);
    box(ctx, 8, -3, 5.5, 23, 1, '#4b4034', '#efc68f80', 1);
  }
  if (crest) line(ctx, left + 5, bottom - 5, right - 5, bottom - 5, '#ce8d685e');
}

function rubberWheel(ctx, { radius }) {
  const tire = linear(ctx, -radius, -radius, radius, radius, '#444b48', '#1b292b', '#111b20');
  disk(ctx, 0, 0, radius, tire, '#162025', 1.8);
  for (let tread = 0; tread < 16; tread++) {
    ctx.save();
    ctx.rotate(tread * TAU / 16);
    line(ctx, -2.4, -radius + 2.1, 1.5, -radius + 6, '#8080778c', 1.8);
    ctx.restore();
  }
  const hub = linear(ctx, -radius / 2, -radius / 2, radius / 2, radius / 2, '#cfbc91', '#526363');
  disk(ctx, 0, 0, radius * 0.61, hub, '#a3a497', 1.3);
  disk(ctx, 0, 0, radius * 0.44, '#414e51', '#202c30', 1.4);
  for (let stud = 0; stud < 5; stud++) {
    const angle = stud * TAU / 5;
    rivet(ctx, Math.cos(angle) * radius * 0.37, Math.sin(angle) * radius * 0.37, 2.05, '#c9be9d');
  }
  disk(ctx, 0, 0, radius * 0.15, '#d4a978', '#2d363a', 1);
}

function buoy(ctx, part) {
  const { radius: r } = part;
  const tint = part.tint || '#d97767';
  const envelope = ctx.createRadialGradient(-r * 0.31, -r * 0.53, r * 0.03, 3, 5, r * 1.19);
  envelope.addColorStop(0, '#fff2c9');
  envelope.addColorStop(0.3, tint);
  envelope.addColorStop(1, '#924f50');

  ctx.beginPath();
  ctx.moveTo(0, -r - 2);
  ctx.bezierCurveTo(r * 0.9, -r - 2, r * 1.23, -r * 0.24, r * 0.72, r * 0.57);
  ctx.bezierCurveTo(r * 0.48, r * 0.94, r * 0.12, r * 0.92, 1, r * 1.01);
  ctx.bezierCurveTo(-r * 0.44, r * 0.94, -r * 0.76, r * 0.63, -r * 0.91, r * 0.18);
  ctx.bezierCurveTo(-r * 1.2, -r * 0.58, -r * 0.76, -r - 2, 0, -r - 2);
  ctx.fillStyle = envelope;
  ctx.fill();
  ctx.strokeStyle = '#48293691';
  ctx.lineWidth = 1.3;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(-r * 0.50, -r * 0.46, r * 0.13, r * 0.29, 0.56, 0, TAU);
  ctx.fillStyle = '#fff9d690';
  ctx.fill();
  path(ctx, [[0, r - 1], [-4, r + 5], [5, r + 5]], tint, '#6a4147', 1);
}

function anchorEye(ctx, radius = 12, rim = '#e6bf83') {
  box(ctx, -radius, -radius + 1, radius * 2, radius * 2 - 2, 4, '#666055', '#383839', 1.5);
  line(ctx, -radius + 2, -radius + 3, radius - 2, -radius + 3, '#a59b8277', 1);
  disk(ctx, 0, 0, radius * 0.57, '#302b26', rim, 2.8);
  line(ctx, -radius * 0.34, -radius * 0.34, radius * 0.24, -radius * 0.48, '#fff2b7', 1.4);
}

function charge(ctx, { radius: r, armed }, time) {
  if (armed) glow(ctx, 0, 0, r * 2.1, '#faba5b7c');
  const shell = linear(ctx, -r * 0.7, -r, r, r, '#838b83', '#465052', '#253033', '#172126');
  disk(ctx, 0, 0, r, shell, '#1e282a', 2);

  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r - 1, 0, TAU);
  ctx.clip();
  const stripe = linear(ctx, 0, -r * 0.33, 0, r * 0.33, '#c88c49', '#f4bf6b', '#976037');
  box(ctx, -r - 1, -r * 0.33, 2 * r + 2, r * 0.66, 2, stripe);
  for (let mark = -3; mark <= 3; mark++) {
    line(ctx, mark * 8, -r * 0.31, mark * 8 + 6, r * 0.31, '#583e30', 3);
  }
  ctx.restore();

  disk(ctx, 0, 0, r * 0.29, '#292c2b', '#e0b47b', 1.2);
  const light = r * (armed ? 0.15 + Math.sin(time * 30) * 0.04 : 0.13);
  disk(ctx, 0, 0, light, armed ? '#fff18a' : '#e4a370');
}

function cartFrame(ctx, { width, height, tint }) {
  const cargo = linear(ctx, 0, -34, 0, -9, '#d6bb8b', '#a27d56');
  box(ctx, -27, -33, 50, 24, 4, cargo, '#483f34', 1.4);
  line(ctx, -25, -26, 21, -26, '#f5d8a4', 1.4);
  line(ctx, -14, -32, -14, -12, '#544f4288', 4);
  line(ctx, 12, -32, 12, -12, '#544f4288', 4);

  const frame = linear(ctx, 0, -height / 2, 0, height / 2, '#78b9ad', tint || '#4a8279', '#2f514d');
  box(ctx, -width / 2, -height / 2, width, height, 4, frame, '#264245', 2);
  box(ctx, -width / 2 - 3, -height / 2 + 1, width + 6, 4, 2, '#cdd5a5', '#3f5551', 1.2);
  for (const x of [-width * 0.38, width * 0.38]) rivet(ctx, x, 0, 3, '#e6c88e');
  box(ctx, -17, -7, 34, 16, 2, '#233d3a');
  textAt(ctx, 'CART', 0, 1, 12, '#edddac', 'center', 'Barlow, sans-serif');
}

function drumFlange(ctx, y, radius, color, edge) {
  ctx.beginPath();
  ctx.ellipse(0, y, radius, 11, 0, 0, TAU);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function capstanDrum(ctx, angle) {
  const iron = linear(ctx, -39, 0, 39, 0, '#443831', '#946244', '#d79d65', '#655041');
  const brass = linear(ctx, -30, 0, 30, 0, '#68503d', '#bd8a56', '#e2b777', '#8b5f42');
  drumFlange(ctx, 40, 39, iron, '#222934');
  box(ctx, -31, -37, 62, 77, 4, brass, '#443831', 2);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-31, -37, 62, 76, 4);
  ctx.clip();
  const phase = (angle * 4 % 10 + 10) % 10;
  const hemp = linear(ctx, -31, 0, 31, 0, '#8e674a', '#e3bb7d', '#f3d59a', '#9f7750');
  for (let row = -5; row <= 3; row++) {
    const y = row * 10 + phase;
    ctx.beginPath();
    ctx.moveTo(-33, y);
    ctx.bezierCurveTo(-18, y + 9, 16, y + 11, 33, y + 1);
    ctx.strokeStyle = '#503a2b';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.strokeStyle = hemp;
    ctx.lineWidth = 4.8;
    ctx.stroke();
    ctx.setLineDash([2, 3]);
    ctx.lineDashOffset = -angle * 28;
    ctx.strokeStyle = '#785842';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();

  drumFlange(ctx, -35, 39, iron, '#272e39');
  drumFlange(ctx, -40, 39, brass, '#45392f');
  drumFlange(ctx, -40, 24, '#826247', '#edc080');
  for (let i = 0; i < 5; i++) {
    const rotation = i * TAU / 5 + angle;
    rivet(ctx, Math.cos(rotation) * 33, -40 + Math.sin(rotation) * 8, 2.1, '#f3d297');
  }
  box(ctx, -7, -56, 14, 17, 3, iron, '#362e2d', 1.6);
  rivet(ctx, 0, -54, 3.6);
  box(ctx, -36, 11, 10, 9, 3, '#72543c', '#292b32', 1.3);
  line(ctx, -34, 14, -29, 14, '#f4cd91', 2);
}

function capstanMotor(ctx, pivot, angle) {
  ctx.save();
  ctx.translate(pivot.x, pivot.y);
  box(ctx, 25, -9, 22, 13, 2, '#ba945f', '#312d2b', 2);
  const paint = linear(ctx, 0, -23, 0, 22, '#759b8f', '#426d6b', '#344a55');
  const { x, y, width, height } = CAPSTAN_MOTOR_FRAME;
  box(ctx, x, y, width, height, 6, paint, '#24343d', 2.5);
  line(ctx, 42, -21, 86, -21, '#c7d6b5', 1.5);
  disk(ctx, 53, -4, 13, '#263b45', '#debc81', 1.8);
  for (let i = 0; i < 3; i++) {
    const rotation = i * TAU / 3 + angle * 4;
    line(ctx, 53, -4, 53 + Math.cos(rotation) * 9, -4 + Math.sin(rotation) * 9, '#e5bc78', 2.9);
  }
  rivet(ctx, 53, -4, 2.6);
  for (const y of [-14, -8, -2]) line(ctx, 72, y, 85, y, '#263c46', 2);
  box(ctx, 53, 8, 34, 11, 2, '#21363e');
  textAt(ctx, 'MOTOR', 70, 13, 10, '#ffdfa1', 'center', 'Barlow, sans-serif');
  ctx.restore();
}

const BODY_ART = {
  plank,
  crate,
  cargo: crate,
  keep,
  wheel: rubberWheel,
  balloon: buoy,
  charge,
  cart: cartFrame,
};

export function drawPart(ctx, part, time = 0) {
  if (part.hide) return;
  const { position, angle } = part.body;
  ctx.save();
  ctx.translate(position.x, position.y);
  if (part.kind === 'capstan') {
    capstanDrum(ctx, angle);
  } else {
    ctx.rotate(angle);
    if (part.kind === 'anchor') anchorEye(ctx, part.radius);
    else BODY_ART[part.kind]?.(ctx, part, time);
  }
  ctx.restore();
}

function drawSpring(ctx, a, b, span) {
  const segments = 24;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const normalX = dx / Math.max(span, 1);
  const normalY = dy / Math.max(span, 1);
  const points = [[a.x, a.y]];
  for (let i = 1; i < segments; i++) {
    const across = i / segments;
    const offset = Math.sin(i * Math.PI * 0.5) * 6 * Math.min(span / 28, 1);
    points.push([a.x + across * dx - normalY * offset, a.y + across * dy + normalX * offset]);
  }
  points.push([b.x, b.y]);
  path(ctx, points, null, '#244b4e', 5);
  path(ctx, points, null, '#9cd4bd', 2.4);
}

function drawRope(ctx, a, b, sag) {
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + sag, b.x, b.y);
  ctx.strokeStyle = '#4a3e31';
  ctx.lineWidth = 4.5;
  ctx.stroke();

  ctx.strokeStyle = '#e3c496';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  ctx.setLineDash([2.5, 3]);
  ctx.strokeStyle = '#65473588';
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.setLineDash([]);
}

export function drawJoint(ctx, joint, time = 0) {
  if (joint.kind === 'sling') return;
  const curve = joint.kind === 'rope' ? ropeCurve(joint) : null;
  const a = curve?.a ?? pinPosition(joint.a);
  const b = curve?.b ?? pinPosition(joint.b);
  if (joint.kind === 'motor' && joint.a.part?.kind === 'capstan') {
    capstanMotor(ctx, a, joint.a.part.body.angle);
    return;
  }
  if (joint.kind === 'hinge' || joint.kind === 'motor') {
    const motor = joint.kind === 'motor';
    if (joint.paid || motor) {
      disk(ctx, a.x, a.y, motor ? 10 : 6.2, '#344449', '#3f3633', 1.5);
      rivet(ctx, a.x, a.y, motor ? 5.4 : 3.8);
      if (motor) {
        const angle = time * joint.direction * 7;
        line(ctx, a.x, a.y, a.x + Math.cos(angle) * 8, a.y + Math.sin(angle) * 8, '#ffe2a9', 2);
      }
    }
    return;
  }

  if (curve) drawRope(ctx, a, b, curve.sag);
  else drawSpring(ctx, a, b, distance(a, b));
  if (joint.paid) {
    rivet(ctx, a.x, a.y, 3.2);
    rivet(ctx, b.x, b.y, 3.2);
  }
}

export function iconArt(canvas, kind) {
  const ctx = canvas.getContext('2d');
  const scale = canvas.width / 64;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.scale(scale, scale);
  ctx.translate(32, 25);

  if (kind === 'hinge') {
    const strap = [[-22, 11], [-7, -2], [13, -13]];
    path(ctx, strap, null, '#766358', 14);
    path(ctx, strap, null, '#b7a281', 9);
    anchorEye(ctx, 12, '#edca83');
  } else if (kind === 'motor') {
    for (let tooth = 0; tooth < 8; tooth++) {
      ctx.save();
      ctx.rotate(tooth * TAU / 8);
      box(ctx, -4, -21, 8, 11, 1, '#d2aa68', '#534a44', 1.5);
      ctx.restore();
    }
    disk(ctx, 0, 0, 17, '#d2a360', '#514845', 2);
    disk(ctx, 0, 0, 10, '#777b6c', '#f3ca8b', 1.5);
    rivet(ctx, 0, 0, 4.2, '#d9c59d');
  } else if (kind === 'rope') {
    ctx.beginPath();
    ctx.moveTo(-22, 11);
    ctx.bezierCurveTo(-10, 1, 5, -2, 18, -14);
    ctx.strokeStyle = '#75604a';
    ctx.lineWidth = 9;
    ctx.stroke();

    ctx.strokeStyle = '#e1bf88';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.setLineDash([2.5, 3.5]);
    ctx.strokeStyle = '#7e624b9c';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
    rivet(ctx, -22, 11, 3);
    rivet(ctx, 18, -14, 3);
  } else if (kind === 'spring') {
    ctx.rotate(-0.55);
    const a = { local: xy(-22, 0) };
    const b = { local: xy(22, 0) };
    drawJoint(ctx, { kind: 'spring', a, b, paid: true });
  } else if (kind === 'anchor') {
    ctx.rotate(-0.15);
    anchorEye(ctx, 16);
    rivet(ctx, 0, 13, 2.2);
  } else {
    const beam = kind === 'plank';
    const body = { position: xy(0, 0), angle: beam ? -0.28 : 0 };
    drawPart(ctx, {
      id: 4,
      body,
      kind,
      width: beam ? 49 : 33,
      height: beam ? 14 : 33,
      radius: 17,
    });
  }
  ctx.restore();
}
