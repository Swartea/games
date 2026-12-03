// Brinewick (潮芯洲) — Core Configuration, Palette, Recipes, and Shared Game State

const BRINEWICK_CONFIG = {
  canvasWidth: 1280,
  canvasHeight: 720,
  worldWidth: 2200,
  worldHeight: 1400,
  islandCenterX: 1100,
  islandCenterY: 700,
  crownRadius: 235,
  midTerraceRadius: 430,
  lowFlatRadius: 650,
  targetSurvivalDawn: 5,
  dayDurationSeconds: 56,
  playerMoveSpeed: 215,
  playerWaterSlowFactor: 0.62,
  playerMaxHealth: 100,
  playerMaxHunger: 100,
  wickMaxFlame: 100,
  gatherReach: 88,
  rakeStrikeReach: 96,
  rakeStrikeDamage: 38,
  rakeCooldownSeconds: 0.34,
  stokeFlameRestore: 32,
  stokeShockwaveRadius: 185,
};

const INK_MINERAL_PALETTE = {
  deepIndigo: '#0b1626',
  estuaryIndigo: '#142742',
  midTideBlue: '#1f3b5c',
  shallowBrine: '#2a5669',
  copperGreen: '#2f7866',
  copperPhosphor: '#74e6c5',
  eelColdFlame: '#88ffe2',
  saltWhite: '#f5f0e6',
  saltCrust: '#e2d7c3',
  mudFlatDay: '#463f39',
  mudFlatWet: '#2d2b2e',
  terraceEarth: '#5b5043',
  crownStone: '#726554',
  oxbloodDark: '#691c16',
  oxblood: '#9e2c22',
  oxbloodBright: '#d94b38',
  kilnAmber: '#e08a2b',
  kilnGold: '#ffd36b',
  flameCore: '#fff6d6',
  oilclothCoat: '#1c324f',
  oilclothTrim: '#a83327',
  bambooHat: '#d8c59e',
};

const ITEM_CATALOG = {
  salt_bloom: {
    id: 'salt_bloom',
    slotIndex: 0,
    keyLabel: '1',
    name: 'Salt-Bloom',
    nameCn: '盐华',
    shortDesc: 'Crystalline estuary salt. Builds stone mortar, cures cakes, or casts a salt-ward flare (Key 1).',
    color: '#f5f0e6',
    accent: '#74e6c5',
  },
  glasswort: {
    id: 'glasswort',
    slotIndex: 1,
    keyLabel: '2',
    name: 'Glasswort',
    nameCn: '海蓬子',
    shortDesc: 'Succulent marsh herb. Cure on a Drying Rack into nourishing cakes or eat raw (+12 Hunger).',
    color: '#52a878',
    accent: '#d94b38',
  },
  wick_oil: {
    id: 'wick_oil',
    slotIndex: 2,
    keyLabel: '3',
    name: 'Wick-Oil',
    nameCn: '卤芯油',
    shortDesc: 'Amber mineral seep oil. Fuels the ritual wick (Space) and builds the Wick-Tower.',
    color: '#f09c32',
    accent: '#fff0b8',
  },
  reed_stakes: {
    id: 'reed_stakes',
    slotIndex: 3,
    keyLabel: '4',
    name: 'Reed-Stakes',
    nameCn: '芦桩',
    shortDesc: 'Salt-hardened estuary reeds. Builds Stake Lines, Drying Racks, Wind-Screens, and the Tower.',
    color: '#79a868',
    accent: '#d8c59e',
  },
  glasswort_cake: {
    id: 'glasswort_cake',
    slotIndex: 4,
    keyLabel: '5',
    name: 'Glasswort Cake',
    nameCn: '海蓬干饼',
    shortDesc: 'Salt-cured marsh cake from the Drying Rack. Press 5 or click to eat (+38 Hunger, +10 Health).',
    color: '#d9783a',
    accent: '#f5f0e6',
  },
  salt_ward: {
    id: 'salt_ward',
    slotIndex: 5,
    keyLabel: '6',
    name: 'Salt-Torch Ward',
    nameCn: '盐火符',
    shortDesc: 'Blazing salt-and-oil talisman. Press 6 to sear all nearby lantern-eels and boost the wick.',
    color: '#d94b38',
    accent: '#ffd36b',
  },
};

const STRUCTURE_BLUEPRINTS = {
  wick_tower: {
    id: 'wick_tower',
    hotkey: 'Z',
    name: 'Ritual Wick-Tower',
    nameCn: '潮芯灯塔',
    summary: 'Masonry tower housing the ritual flame. Slows fuel burn by 35% & required to win.',
    costs: { salt_bloom: 3, reed_stakes: 3, wick_oil: 2 },
    maxHealth: 180,
  },
  drying_rack: {
    id: 'drying_rack',
    hotkey: 'X',
    name: 'Drying Rack',
    nameCn: '晒盐蓬架',
    summary: 'Cures Glasswort + Salt-Bloom into Glasswort Cakes (+38 Hunger) to prevent starvation.',
    costs: { reed_stakes: 3, salt_bloom: 2 },
    maxHealth: 110,
  },
  wind_screen: {
    id: 'wind_screen',
    hotkey: 'C',
    name: 'Wind-Screen',
    nameCn: '挡风织障',
    summary: 'Folk-woven reed barrier that slows Lantern-Eels by 75% and shields the wick from wind.',
    costs: { reed_stakes: 3, glasswort: 1 },
    maxHealth: 120,
  },
  stake_line: {
    id: 'stake_line',
    hotkey: 'V',
    name: 'Stake Line',
    nameCn: '拒潮桩线',
    summary: 'Perimeter reed palisade that stops high tide from flooding the islet and sweeping you away.',
    costs: { reed_stakes: 4, salt_bloom: 2 },
    maxHealth: 150,
  },
};

function createDeterministicRng(seedValue) {
  let state = (seedValue >>> 0) || 0x6d2b79f5;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BRINEWICK_STATE = {
  mode: 'title', // 'title' | 'playing' | 'paused' | 'won' | 'lost'
  shotMode: null, // null | 'day-gather' | 'built' | 'night-threat' | 'dusk-hud'
  seed: 20261130,
  rng: createDeterministicRng(20261130),
  elapsedSeconds: 0,
  dayNumber: 1,
  dayProgress: 0.22, // 0..1 across one full dayCycle
  phaseName: 'DAY LOW TIDE',
  phaseNameCn: '昼涸 · 低潮采盐',
  isNight: false,
  isDuskOrDawn: false,
  tideLevel: 0.18, // 0 (lowest) .. 1 (peak high tide)
  waterRadius: 635, // current dry land radius from island center
  ambientLight: 1.0,
  windStrength: 0.3,
  windAngle: 0.4,
  wickFlame: 84,
  wickTowerBuilt: false,
  selectedSlot: 0,
  selectedBlueprint: 'drying_rack',
  outcomeReason: '',
  outcomeReasonCn: '',
  camera: {
    x: 1100,
    y: 700,
    zoom: 1.0,
    shakeTimer: 0,
    shakeIntensity: 0,
  },
  player: null,
  inventory: null,
  resourceNodes: [],
  buildPads: [],
  structures: [],
  eels: [],
  floatingTexts: [],
  ripples: [],
  emberParticles: [],
  statusBanner: {
    text: 'Low tide exposes the salt-bloom flats. Rake salt, dip wick-oil, and raise a Stake Line before nightfall.',
    timer: 6.5,
    tone: 'amber',
  },
};

function setStatusBanner(message, tone = 'amber', duration = 4.2) {
  BRINEWICK_STATE.statusBanner.text = message;
  BRINEWICK_STATE.statusBanner.tone = tone;
  BRINEWICK_STATE.statusBanner.timer = duration;
}

function addFloatingFeedbackText(worldX, worldY, label, color = '#ffd36b') {
  BRINEWICK_STATE.floatingTexts.push({
    x: worldX,
    y: worldY,
    label,
    color,
    age: 0,
    duration: 1.35,
  });
}

function triggerCameraShake(intensity = 5, duration = 0.22) {
  BRINEWICK_STATE.camera.shakeIntensity = Math.max(BRINEWICK_STATE.camera.shakeIntensity, intensity);
  BRINEWICK_STATE.camera.shakeTimer = Math.max(BRINEWICK_STATE.camera.shakeTimer, duration);
}
