// The rules of the fight, with no drawing and no browser in it: two fighters, their moves and
// hitboxes, damage, knockback, the round clock, knock-outs and the match phase machine. step()
// advances one fixed step and returns the events that happened (a hit, a block, a knock-out…),
// so the caller can feed particles and sound without this file knowing they exist. Nothing here
// allocates after createWorld, nothing reads Math.random: the same steps always give the same
// fight, which is what makes the screenshot scenes repeatable and the game fair to learn.
import { BUFFER, FIELD, METER, ROUND } from './config.js';
import { ROSTER } from './fighters.js';

export const PHASE_INTRO = 'intro'; // "ROUND N" banner, nobody can act
export const PHASE_FIGHT = 'fight'; // the round itself
export const PHASE_KO = 'ko'; // slow-motion drama after a knock-out
export const PHASE_ROUND_END = 'roundEnd'; // round-result banner, then next round
export const PHASE_MATCH_END = 'matchEnd'; // match banner, waits for the rematch press

export const ST_IDLE = 'idle';
export const ST_WALK = 'walk';
export const ST_JUMP = 'jump';
export const ST_ATTACK = 'attack';
export const ST_BLOCK = 'block';
export const ST_HURT = 'hitstun';
export const ST_KO = 'ko';

export const START_X = [430, 850];

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

/** The fighter's body as a box: `x` is the centre, `y` the feet. */
export function bodyBox(f) {
  return { x: f.x - f.meta.width / 2, y: f.y - f.meta.height, width: f.meta.width, height: f.meta.height };
}

/** The live part of the current swing: a box from the body's front edge out to the move's reach. */
export function strikeBox(f) {
  const m = f.move;
  const front = f.x + f.facing * (f.meta.width / 2);
  return {
    x: f.facing > 0 ? front : front - m.reach,
    y: f.y - m.strikeY - m.height / 2,
    width: m.reach,
    height: m.height,
  };
}

function makeFighter(index) {
  const meta = ROSTER[index];
  return {
    index,
    meta,
    x: START_X[index],
    y: FIELD.groundY,
    vx: 0,
    vy: 0,
    facing: index === 0 ? 1 : -1,
    hp: 100,
    meter: 0,
    state: ST_IDLE,
    stateTime: 0,
    move: null,
    moveKind: null,
    bufferLight: 0,
    bufferHeavy: 0,
    bufferSpecial: 0,
    bufferJump: 0,
    stun: 0,
    hasHit: false,
    koTime: 0,
    hitFlash: 0,
  };
}

export function createWorld() {
  const fighters = [makeFighter(0), makeFighter(1)];
  const state = {
    fighters, // also carried on the state, so the renderer reads one object
    round: 1,
    timer: ROUND.seconds,
    phase: PHASE_INTRO,
    phaseTime: 0,
    roundWins: [0, 0],
    roundWinner: -1,
    matchWinner: -1,
    finishKind: 'ko', // how the last round was decided: 'ko' or 'time'
    hitstop: 0,
    clock: 0, // total simulated seconds; the render clock in shot mode
  };
  const NOIntent = () => ({ move: 0, jump: false, light: false, heavy: false, block: false });
  const IDLE = [NOIntent(), NOIntent()];

  function resetFighter(f) {
    f.x = START_X[f.index];
    f.y = FIELD.groundY;
    f.vx = 0;
    f.vy = 0;
    f.facing = f.index === 0 ? 1 : -1;
    f.hp = 100;
    f.state = ST_IDLE;
    f.stateTime = 0;
    f.move = null;
    f.moveKind = null;
    f.bufferLight = 0;
    f.bufferHeavy = 0;
    f.bufferSpecial = 0;
    f.bufferJump = 0;
    f.stun = 0;
    f.hasHit = false;
    f.koTime = 0;
    f.hitFlash = 0;
  }

  /** A fresh match: round 1, no wins, meters empty. */
  function resetMatch() {
    state.round = 1;
    state.roundWins = [0, 0];
    state.roundWinner = -1;
    state.matchWinner = -1;
    for (const f of fighters) {
      resetFighter(f);
      f.meter = 0;
    }
    prepRound();
  }

  /** Positions, health and clock for one round; meters and round wins carry across rounds. */
  function prepRound() {
    for (const f of fighters) resetFighter(f);
    state.timer = ROUND.seconds;
    state.phase = PHASE_INTRO;
    state.phaseTime = 0;
    state.hitstop = 0;
    state.finishKind = 'ko';
  }

  function startMove(f, kind) {
    f.move = f.meta.moves[kind];
    f.moveKind = kind;
    f.state = ST_ATTACK;
    f.stateTime = 0;
    f.hasHit = false;
    if (kind === 'special') {
      f.meter = 0;
      return 'special';
    }
    return kind;
  }

  /** Remember what was pressed: a press during recovery or hitstun still comes out right after,
   * for up to BUFFER seconds — inputs come out when the player means them, not a frame later. */
  function intake(f, intent) {
    if (intent.light && intent.heavy) f.bufferSpecial = BUFFER;
    else if (intent.light) f.bufferLight = BUFFER;
    else if (intent.heavy) f.bufferHeavy = BUFFER;
    if (intent.jump) f.bufferJump = BUFFER;
  }

  /** One fighter for one step: timers, then the state machine, then physics. */
  function updateFighter(f, intent, foe, dt, events) {
    f.stateTime += dt;
    f.bufferLight = Math.max(0, f.bufferLight - dt);
    f.bufferHeavy = Math.max(0, f.bufferHeavy - dt);
    f.bufferSpecial = Math.max(0, f.bufferSpecial - dt);
    f.bufferJump = Math.max(0, f.bufferJump - dt);
    f.stun = Math.max(0, f.stun - dt);
    f.hitFlash = Math.max(0, f.hitFlash - dt);
    const grounded = f.y >= FIELD.groundY - 0.5;

    if (f.state === ST_KO) {
      // Downed: slide, settle, stay down. The round banner carries the news.
      f.koTime += dt;
      f.vx -= Math.sign(f.vx) * Math.min(Math.abs(f.vx), 620 * dt);
      physics(f, dt, events, false);
      return;
    }

    intake(f, intent);

    if (f.state === ST_ATTACK) {
      advanceAttack(f, dt);
      physics(f, dt, events, false);
      return;
    }

    if (f.stun > 0) {
      // Hit or blocked: no acting until the stun ends, then back to standing or falling.
      f.vx -= Math.sign(f.vx) * Math.min(Math.abs(f.vx), 900 * dt);
      physics(f, dt, events, false);
      if (f.stun === 0) f.state = grounded ? ST_IDLE : ST_JUMP;
      return;
    }

    // Free to act. Grounded fighters face the opponent unless a swing is out.
    if (grounded && f.state !== ST_JUMP) {
      f.facing = foe.x >= f.x ? 1 : -1;
    }

    if (intent.block && grounded) {
      f.state = ST_BLOCK;
      f.vx = 0;
      physics(f, dt, events, false);
      return;
    }
    if (f.state === ST_BLOCK) f.state = ST_IDLE;

    if (grounded && f.bufferSpecial > 0 && f.meter >= METER.max) {
      f.bufferSpecial = 0;
      f.bufferLight = 0;
      f.bufferHeavy = 0;
      startMove(f, 'special');
      events.push({ type: 'special', x: f.x, y: f.y, who: f.index });
      physics(f, dt, events, false);
      return;
    }
    if (grounded && f.bufferHeavy > 0) {
      f.bufferHeavy = 0;
      startMove(f, 'heavy');
      physics(f, dt, events, false);
      return;
    }
    if (grounded && f.bufferLight > 0) {
      f.bufferLight = 0;
      startMove(f, 'light');
      physics(f, dt, events, false);
      return;
    }
    if (grounded && f.bufferJump > 0) {
      f.bufferJump = 0;
      f.vy = -f.meta.jumpVel;
      f.state = ST_JUMP;
      events.push({ type: 'jump', x: f.x, y: f.y });
    }

    if (grounded) {
      f.vx = intent.move * f.meta.walk;
      if (f.state !== ST_JUMP) f.state = intent.move !== 0 ? ST_WALK : ST_IDLE;
    } else {
      f.vx = Math.max(-f.meta.walk, Math.min(f.meta.walk, f.vx + intent.move * f.meta.airAccel * dt));
      if (f.state !== ST_JUMP) f.state = ST_JUMP;
    }
    physics(f, dt, events, true);
  }

  /** Walk a swing through startup, active and recovery; the lunge carries the body forward. */
  function advanceAttack(f, dt) {
    const m = f.move;
    const t = f.stateTime;
    if (t < m.startup) {
      f.vx = f.facing * (m.lungePhase === 'startup' ? m.lunge : 0);
    } else if (t < m.startup + m.active) {
      f.vx = f.facing * (m.lungePhase === 'active' ? m.lunge : 0);
    } else if (f.y >= FIELD.groundY - 0.5) {
      f.vx = 0;
    }
    if (t >= m.startup + m.active + m.recovery) {
      f.move = null;
      f.moveKind = null;
      f.state = f.y >= FIELD.groundY - 0.5 ? ST_IDLE : ST_JUMP;
    }
  }

  function physics(f, dt, events, walking) {
    f.x += f.vx * dt;
    f.x = Math.max(FIELD.wallL, Math.min(FIELD.wallR, f.x));
    if (f.y < FIELD.groundY - 0.5 || f.vy < 0) {
      f.vy += f.meta.gravity * dt;
      f.y += f.vy * dt;
      if (f.y >= FIELD.groundY) {
        f.y = FIELD.groundY;
        f.vy = 0;
        if (f.state === ST_JUMP) f.state = ST_IDLE;
        if (events) events.push({ type: 'land', x: f.x, y: f.y, soft: walking || f.state === ST_WALK });
      }
    } else if (!walking) {
      // Knockback slides decay on the ground; walking sets vx every step, so it never decays.
      f.vx -= Math.sign(f.vx) * Math.min(Math.abs(f.vx), 900 * dt);
    }
  }

  /** Whichever of the two swings is live this step can hit its opponent once. */
  function resolveAttacks(attacker, defender, events) {
    if (state.phase !== PHASE_FIGHT) return;
    if (attacker.state !== ST_ATTACK || !attacker.move || attacker.hasHit) return;
    const m = attacker.move;
    const t = attacker.stateTime;
    if (t < m.startup || t >= m.startup + m.active) return;
    if (!overlaps(strikeBox(attacker), bodyBox(defender))) return;
    attacker.hasHit = true;

    const contact = {
      x: (attacker.x + defender.x) / 2 + attacker.facing * 10,
      y: FIELD.groundY - m.strikeY,
    };
    const away = defender.x >= attacker.x ? 1 : -1;
    const facingAttacker = defender.facing === (attacker.x >= defender.x ? 1 : -1);
    if (defender.state === ST_BLOCK && facingAttacker) {
      // The block reads: chip damage, a shove both ways, a blue spark, a short lock.
      defender.hp = Math.max(0, defender.hp - m.chip);
      defender.stun = m.blockstun;
      defender.vx = away * m.pushback * 0.7;
      attacker.vx = -attacker.facing * m.pushback * 0.18;
      defender.meter = Math.min(METER.max, defender.meter + METER.block);
      attacker.meter = Math.min(METER.max, attacker.meter + METER.block);
      state.hitstop = m.hitstop * 0.5;
      events.push({ type: 'block', x: contact.x, y: contact.y, power: m.damage });
      if (defender.hp <= 0) knockOut(defender, attacker, away, events, m);
      return;
    }
    defender.hp = Math.max(0, defender.hp - m.damage);
    defender.stun = m.hitstun;
    defender.state = ST_HURT;
    defender.vx = away * m.pushback;
    if (m.launch && defender.y >= FIELD.groundY - 0.5) defender.vy = -m.launch;
    defender.hitFlash = 0.09;
    attacker.meter = Math.min(METER.max, attacker.meter + METER.deal);
    defender.meter = Math.min(METER.max, defender.meter + METER.take);
    attacker.vx = -attacker.facing * m.pushback * 0.15;
    state.hitstop = m.hitstop;
    events.push({ type: 'hit', x: contact.x, y: contact.y, power: m.damage, kind: attacker.moveKind, heavy: m.damage >= 12 });
    if (defender.hp <= 0) knockOut(defender, attacker, away, events, m);
  }

  function knockOut(downed, winner, away, events, m) {
    downed.state = ST_KO;
    downed.stun = 0;
    downed.move = null;
    downed.moveKind = null;
    downed.koTime = 0;
    downed.vy = -380;
    downed.vx = away * 240;
    state.phase = PHASE_KO;
    state.phaseTime = 0;
    state.roundWinner = winner.index;
    state.finishKind = 'ko';
    events.push({ type: 'ko', x: downed.x, y: FIELD.groundY - 40, power: m.damage });
  }

  /** The round is settled: give the pip, show the banner, queue the next round or the match end. */
  function finishRound(winner, events) {
    state.roundWinner = winner;
    if (winner >= 0) state.roundWins[winner] += 1;
    state.phase = PHASE_ROUND_END;
    state.phaseTime = 0;
    events.push({ type: 'roundWon', winner, wins: winner >= 0 ? state.roundWins[winner] : 0 });
  }

  function pushApart(a, b) {
    if (a.state === ST_KO || b.state === ST_KO) return;
    if (Math.abs(a.y - b.y) > Math.max(a.meta.height, b.meta.height) * 0.6) return;
    const min = (a.meta.width + b.meta.width) / 2;
    const gap = b.x - a.x;
    const apart = Math.abs(gap);
    if (apart >= min || apart === 0) return;
    const push = (min - apart) / 2;
    const dir = gap > 0 ? 1 : -1;
    a.x -= push * dir;
    b.x += push * dir;
    a.x = Math.max(FIELD.wallL, Math.min(FIELD.wallR, a.x));
    b.x = Math.max(FIELD.wallL, Math.min(FIELD.wallR, b.x));
  }

  /**
   * One fixed step. `intents[0]` and `intents[1]` are each {move, jump, light, heavy, block}:
   * move is -1/0/1 for held direction, the rest are pressed-this-step pulses (held block).
   * Returns the events of this step for effects and sound.
   */
  function step(dt, intent0, intent1) {
    const events = [];
    state.clock += dt;
    if (state.hitstop > 0) {
      // The whole fight holds its breath for a few frames — hits that stop the action. Presses
      // made during the freeze are still remembered, so nothing the players do is lost.
      state.hitstop -= dt;
      intake(fighters[0], intent0 ?? IDLE[0]);
      intake(fighters[1], intent1 ?? IDLE[1]);
      return events;
    }
    state.phaseTime += dt;

    if (state.phase === PHASE_INTRO) {
      if (state.phaseTime >= ROUND.intro) {
        state.phase = PHASE_FIGHT;
        state.phaseTime = 0;
        events.push({ type: 'go' });
      }
      return events;
    }

    if (state.phase === PHASE_KO) {
      // Slow-motion first, easing back to full speed while the loser falls and the winner settles.
      const slow = state.phaseTime < 0.7 ? 0.32 : Math.min(1, 0.32 + ((state.phaseTime - 0.7) / 0.5) * 0.68);
      const sdt = dt * slow;
      updateFighter(fighters[0], IDLE[0], fighters[1], sdt, events);
      updateFighter(fighters[1], IDLE[1], fighters[0], sdt, events);
      if (state.phaseTime >= ROUND.ko) finishRound(state.roundWinner, events);
      return events;
    }

    if (state.phase === PHASE_ROUND_END) {
      updateFighter(fighters[0], IDLE[0], fighters[1], dt, events);
      updateFighter(fighters[1], IDLE[1], fighters[0], dt, events);
      if (state.phaseTime >= ROUND.roundEnd) {
        const w = state.roundWinner;
        if (w >= 0 && state.roundWins[w] >= ROUND.wins) {
          state.matchWinner = w;
          state.phase = PHASE_MATCH_END;
          state.phaseTime = 0;
          events.push({ type: 'matchWon', winner: w });
        } else {
          state.round += 1;
          prepRound();
          events.push({ type: 'roundStart', round: state.round });
        }
      }
      return events;
    }

    if (state.phase === PHASE_MATCH_END) return events;

    // PHASE_FIGHT
    state.timer -= dt;
    if (state.timer <= 0) {
      state.timer = 0;
      state.finishKind = 'time';
      const [a, b] = fighters;
      finishRound(a.hp > b.hp ? 0 : b.hp > a.hp ? 1 : -1, events);
      return events;
    }
    updateFighter(fighters[0], intent0 ?? IDLE[0], fighters[1], dt, events);
    updateFighter(fighters[1], intent1 ?? IDLE[1], fighters[0], dt, events);
    resolveAttacks(fighters[0], fighters[1], events);
    resolveAttacks(fighters[1], fighters[0], events);
    if (state.phase === PHASE_FIGHT) pushApart(fighters[0], fighters[1]);
    return events;
  }

  resetMatch();
  return { state, fighters, resetMatch, step };
}
