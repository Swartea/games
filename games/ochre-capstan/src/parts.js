const { Bodies, Body } = globalThis.Matter;

export const TOOL_BELT = [
  { id: 'crate', key: '1', name: 'Crate', tip: 'Click to place a wooden block. Stack it or use it as ballast.' },
  { id: 'plank', key: '2', name: 'Plank', tip: 'Drag between two points to size a beam. Click for a short plank.' },
  { id: 'wheel', key: '3', name: 'Wheel', tip: 'Place a rubber wheel. Hinge its hub to a frame or fit a motor.' },
  { id: 'hinge', key: '4', name: 'Hinge', tip: 'Pick the pivot point, then pick another part to share that pivot.' },
  { id: 'spring', key: '5', name: 'Spring', tip: 'Click two parts or a part and a surface to fit an elastic link.' },
  { id: 'rope', key: '6', name: 'Rope', tip: 'Click two points to tie a line. A powered drum winds it in.' },
  { id: 'balloon', key: '7', name: 'Balloon', tip: 'Click a part to tie on a lift balloon. Click air to let one float.' },
  { id: 'motor', key: '8', name: 'Motor', tip: 'Click a wheel, beam, or drum, then its mount. Shift-click reverses.' },
  { id: 'anchor', key: '9', name: 'Anchor', tip: 'Place a fixed eyelet to support ropes, springs, or axles.' },
  { id: 'charge', key: '0', name: 'Charge', tip: 'Place a shock charge. Press F to fire it during a run.' },
];

export const CONNECTORS = new Set(['hinge', 'spring', 'rope', 'motor']);
export const TOOLS = Object.fromEntries(TOOL_BELT.map(tool => [tool.id, tool]));
TOOLS.grab = { id: 'grab', key: 'G', name: 'Grab', tip: 'Drag a built part to reposition it or pull it during a test.' };
TOOLS.erase = { id: 'erase', key: 'X', name: 'Erase', tip: 'Click a built part or joint to take it out of the rig.' };

const SHAPES = {
  crate:   { width: 44, height: 44, density: 0.0013, material: 'wood', bevel: 2 },
  plank:   { width: 108, height: 17, density: 0.001, material: 'wood', bevel: 3 },
  wheel:   { radius: 21, density: 0.0018, material: 'rubber' },
  capstan: { radius: 28, density: 0.005, material: 'iron', sensor: true },
  balloon: { radius: 21, density: 0.00023, material: 'rubber', air: 0.036 },
  anchor:  { radius: 12, density: 0.002, material: 'iron', fixed: true, sensor: true },
  charge:  { radius: 22, density: 0.0036, material: 'iron', air: 0.002 },
  cart:    { width: 85, height: 29, density: 0.0017, material: 'iron', bevel: 4 },
  cargo:   { width: 49, height: 44, density: 0.00135, material: 'wood', bevel: 3 },
  keep:    { width: 64, height: 48, density: 0.00125, material: 'wood', bevel: 1 },
  terrain: { width: 100, height: 40, density: 0.003, material: 'stone', fixed: true },
};

const MATERIALS = {
  wood: { friction: 0.63, restitution: 0.1 },
  rubber: { friction: 0.95, restitution: 0.26 },
  iron: { friction: 0.34, restitution: 0.16 },
  stone: { friction: 0.78, restitution: 0.06 },
};

export function makePart(id, kind, x, y, spec) {
  const shape = SHAPES[kind];
  const radius = spec.radius ?? shape.radius ?? 0;
  const width = spec.width ?? shape.width ?? radius * 2;
  const height = spec.height ?? shape.height ?? radius * 2;
  const angle = spec.angle ?? 0;
  const role = spec.role ?? 'part';
  const options = {
    ...MATERIALS[shape.material],
    label: kind,
    frictionStatic: kind === 'wheel' || kind === 'terrain' ? 1.1 : 0.65,
    frictionAir: spec.air ?? shape.air ?? 0.012,
    density: spec.density ?? shape.density,
    isStatic: spec.fixed ?? shape.fixed ?? false,
    isSensor: shape.sensor ?? false,
    sleepThreshold: 95,
    collisionFilter: { group: spec.group ?? 0 },
  };
  if (shape.bevel) options.chamfer = { radius: shape.bevel };
  const body = radius ? Bodies.circle(x, y, radius, options) : Bodies.rectangle(x, y, width, height, options);
  if (angle) Body.setAngle(body, angle);
  return {
    id, kind, body, width, height, radius, role,
    material: shape.material,
    paid: spec.paid ?? role === 'part',
    editable: spec.editable ?? role === 'part',
    tag: spec.tag ?? '',
    tint: spec.tint ?? '',
    hide: Boolean(spec.hide),
    armed: false,
    origin: { x, y, angle },
    spec: { ...spec, width, height, radius },
  };
}
