// Every tuning number, colour and control string in one place. The arena is a fixed 1280x720
// logical area the renderer scales to the window, so no rule below depends on the screen size.
// The simulation (world.js) reads only numbers from here, never the DOM.

export const FIELD = { width: 1280, height: 720, groundY: 640, wallL: 72, wallR: 1208 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** How long a pressed attack or jump stays remembered while a fighter is busy (input buffering). */
export const BUFFER = 0.25;

export const ROUND = {
  seconds: 75, // round time; at 0 the fighter with more health takes the round
  wins: 2, // rounds a fighter needs to take the match
  intro: 1.4, // "ROUND N" then "FIGHT!" before control unlocks
  ko: 2.0, // slow-motion drama after a knock-out, before the round banner
  roundEnd: 2.6, // how long the round-result banner holds before the next round
};

/** Meter gain from one exchange: dealing a hit charges fastest, blocking charges a little. */
export const METER = { max: 100, deal: 14, take: 9, block: 5 };

export const PALETTE = {
  backdrop: '#0c0f15',
  skyTop: '#131926',
  skyBottom: '#1b2231',
  far: '#161c28',
  mid: '#1e2534',
  beam: '#232b3c',
  floor: '#28303f',
  floorEdge: '#3c4860',
  floorGlow: 'rgba(224, 128, 58, 0.16)',
  windowGlow: '#c97a35',
  text: '#eef1f5',
  muted: '#8b93a3',
  panel: 'rgba(16, 20, 28, 0.78)',
  panelEdge: '#39445a',
  barBack: '#1a202c',
  barTrail: '#d5493f',
  accent: '#f2c94c',
  danger: '#e5534b',
};

/** Per-fighter colours: bright, saturated fighters on a dark, desaturated stage. */
export const FIGHTER_COLOR = {
  wisp: { body: '#45d9e0', dark: '#2799a6', bright: '#d9f6f8', accent: '#7fe8ee' },
  anvil: { body: '#ef8f3c', dark: '#b35c1d', bright: '#ffd9a8', hammer: '#9aa2ad', handle: '#6b4a2f', accent: '#ffb066' },
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** The two lines of the on-screen legend, so the game is playable with no readme. */
export const LEGEND = {
  p1: 'P1 WISP — A D move · W jump · S block · F light · G heavy · F+G special',
  p2: 'P2 ANVIL — ◀ ▶ move · ▲ jump · ▼ block · K light · L heavy · K+L special',
};
