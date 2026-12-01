// The two fighters and everything that makes them different: body size, speed, jump and the three
// moves each one owns. A move is described once here and the simulation, the renderer and the
// versus screen all read the same numbers, so what the legend promises is what the game does.
//
// Move timing is startup -> active -> recovery, in seconds:
//   startup  the wind-up: nothing can hit yet, a slow move shows it coming
//   active   the strike: the hitbox at `reach` is live once (hasHit)
//   recovery the pull-back: a whiff here is punishable, which is the heart of the match-up
// `strikeY` is how high above the feet the strike sits, so a jump clears a grounded swing.

export const WISP = {
  key: 'wisp',
  name: 'WISP',
  title: 'THE GALE BLADE',
  width: 44,
  height: 100,
  walk: 275,
  airAccel: 1500,
  jumpVel: 760,
  gravity: 2000,
  legLen: 44,
  torsoLen: 36,
  headR: 11,
  moves: {
    light: { name: 'SABRE JAB', startup: 0.09, active: 0.08, recovery: 0.18, reach: 94, height: 26, strikeY: 62, damage: 7, chip: 2, hitstun: 0.2, blockstun: 0.13, pushback: 150, hitstop: 0.07, lunge: 80, lungePhase: 'startup' },
    heavy: { name: 'ARC SLASH', startup: 0.22, active: 0.12, recovery: 0.36, reach: 142, height: 34, strikeY: 60, damage: 15, chip: 4, hitstun: 0.3, blockstun: 0.22, pushback: 250, hitstop: 0.12, lunge: 140, lungePhase: 'startup' },
    special: { name: 'GALE DASH', startup: 0.1, active: 0.26, recovery: 0.32, reach: 78, height: 30, strikeY: 56, damage: 18, chip: 5, hitstun: 0.36, blockstun: 0.26, pushback: 290, hitstop: 0.14, lunge: 560, lungePhase: 'active' },
  },
};

export const ANVIL = {
  key: 'anvil',
  name: 'ANVIL',
  title: 'THE FORGE HORN',
  width: 60,
  height: 92,
  walk: 195,
  airAccel: 1100,
  jumpVel: 700,
  gravity: 2100,
  legLen: 38,
  torsoLen: 36,
  headR: 13,
  moves: {
    light: { name: 'HAMMER BUMP', startup: 0.13, active: 0.09, recovery: 0.24, reach: 116, height: 30, strikeY: 58, damage: 10, chip: 3, hitstun: 0.22, blockstun: 0.15, pushback: 190, hitstop: 0.09, lunge: 80, lungePhase: 'startup' },
    heavy: { name: 'CINDER SMASH', startup: 0.34, active: 0.13, recovery: 0.52, reach: 186, height: 44, strikeY: 58, damage: 20, chip: 6, hitstun: 0.4, blockstun: 0.3, pushback: 350, hitstop: 0.16, lunge: 120, lungePhase: 'startup', launch: 240 },
    special: { name: 'QUAKE SLAM', startup: 0.3, active: 0.18, recovery: 0.55, reach: 214, height: 40, strikeY: 32, damage: 26, chip: 8, hitstun: 0.5, blockstun: 0.34, pushback: 410, hitstop: 0.18, lunge: 40, lungePhase: 'startup', launch: 320 },
  },
};

/** Player order: fighter 0 starts on the left, fighter 1 on the right. */
export const ROSTER = [WISP, ANVIL];

/** The moves the versus screen charts, in display order. */
export const MOVE_KINDS = ['light', 'heavy', 'special'];
