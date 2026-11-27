// Turkey Run world: the pure game state and one fixed step of it. No canvas,
// no audio, no DOM here — the renderer draws this state and the autopilot
// clones it to try moves ahead, so everything must live in plain data.
import { VIEW, TURKEY, RUN, ZONES, OBSTACLES, PICKUPS, KNIFE } from './config.js';
import { nextRandom, pickRandom, rangeRandom } from './random.js';

export function createWorld(seed) {
  return {
    rng: (seed | 0) >>> 0 || 0x9e3779b9,
    time: 0,
    distancePx: 0,
    bonus: 0,
    score: 0,
    lives: RUN.startLives,
    farmer: RUN.startFarmer,
    speed: RUN.startSpeed,
    turkey: { y: VIEW.groundY - TURKEY.height, vy: 0, sliding: false, onGround: true, animT: 0, invulnT: 0 },
    obstacles: [],
    pickups: [],
    knives: [],
    particles: [],
    leaves: [],
    spawnInPx: 420,
    knifeInPx: 2600,
    dustT: 0,
    leafT: 0,
    events: [],
    over: false,
    won: false,
    cause: '',
  };
}

export function distanceM(state) {
  return state.distancePx / RUN.pxPerMetre;
}

export function zoneFor(state) {
  const m = distanceM(state);
  for (let i = 0; i < ZONES.length; i += 1) {
    if (m >= ZONES[i].fromM && m < ZONES[i].toM) return ZONES[i];
  }
  return ZONES[ZONES.length - 1];
}

export function turkeyBox(state) {
  const t = state.turkey;
  const h = t.sliding ? TURKEY.slideHeight : TURKEY.height;
  return { x: TURKEY.x + 8, y: t.y + (TURKEY.height - h), w: TURKEY.width - 18, h };
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function obstacleBox(o) {
  if (o.kind === 'branch') return { x: o.x + 6, y: o.y, w: o.w - 12, h: o.h };
  return { x: o.x + 6, y: o.y + 4, w: o.w - 12, h: o.h - 4 };
}

function addObstacle(state, kind, x) {
  const def = OBSTACLES[kind];
  const y = kind === 'branch' ? VIEW.groundY - 46 - def.height : VIEW.groundY - def.height;
  state.obstacles.push({ kind, x, y, w: def.width, h: def.height, hit: false });
}

function addCornLine(state, x, count, high) {
  for (let i = 0; i < count; i += 1) {
    const y = high ? VIEW.groundY - 165 : VIEW.groundY - 34;
    state.pickups.push({ kind: 'corn', x: x + i * 52, y, bob: nextRandom(state) * 6.28, taken: false });
  }
}

function spawnPattern(state) {
  const x0 = VIEW.width + 80;
  const roll = nextRandom(state);
  const m = distanceM(state);
  if (roll < 0.16) {
    addObstacle(state, 'fence', x0);
    addCornLine(state, x0 + 130, 3, true);
  } else if (roll < 0.30) {
    addObstacle(state, 'hay', x0);
    if (nextRandom(state) < 0.5) addCornLine(state, x0 + 170, 2, false);
  } else if (roll < 0.42) {
    addObstacle(state, 'pumpkin', x0);
    addCornLine(state, x0 + 110, 3, false);
  } else if (roll < 0.54 && m > 120) {
    addObstacle(state, 'oven', x0);
    addCornLine(state, x0 + 190, 2, true);
  } else if (roll < 0.66 && m > 60) {
    addObstacle(state, 'branch', x0);
    addCornLine(state, x0 + 150, 3, false);
  } else if (roll < 0.76) {
    addObstacle(state, 'fence', x0);
    addObstacle(state, 'fence', x0 + 260);
  } else if (roll < 0.86) {
    addCornLine(state, x0, 4, false);
    if (nextRandom(state) < 0.45) {
      state.pickups.push({ kind: 'goldCorn', x: x0 + 260, y: VIEW.groundY - 165, bob: 0, taken: false });
    }
  } else if (roll < 0.93) {
    addObstacle(state, 'hay', x0);
    addObstacle(state, 'pumpkin', x0 + 300);
  } else {
    state.pickups.push({ kind: 'feather', x: x0 + 60, y: VIEW.groundY - 150, bob: 0, taken: false });
    addCornLine(state, x0 + 200, 2, true);
  }
  const gapBase = 430 + nextRandom(state) * 260;
  state.spawnInPx = Math.max(360, gapBase - state.speed * 0.12);
}

function spawnKnife(state) {
  const x = TURKEY.x + 520 + nextRandom(state) * 260;
  state.knives.push({ x, y: -90, phase: 'telegraph', t: 0, stuckT: 0 });
  state.knifeInPx = 2400 + nextRandom(state) * 2600;
}

function burstParticles(state, x, y, color, n) {
  for (let i = 0; i < n; i += 1) {
    state.particles.push({
      x, y,
      vx: rangeRandom(state, -160, 160),
      vy: rangeRandom(state, -260, -40),
      life: rangeRandom(state, 0.35, 0.8),
      maxLife: 0.8,
      size: rangeRandom(state, 3, 8),
      color,
    });
  }
}

function hurtTurkey(state, what) {
  const t = state.turkey;
  if (t.invulnT > 0 || state.over) return;
  state.lives -= 1;
  state.farmer = Math.min(RUN.farmerCatchAt, state.farmer + RUN.farmerHitGain);
  t.invulnT = 1.3;
  state.events.push('hit');
  burstParticles(state, TURKEY.x + 40, t.y + 20, '#ffdd55', 14);
  burstParticles(state, TURKEY.x + 40, t.y + 30, '#ffffff', 8);
  if (state.lives <= 0 || state.farmer >= RUN.farmerCatchAt) {
    state.over = true;
    state.won = false;
    state.cause = 'caught';
    state.events.push('caught');
  }
}

// One fixed step. `act` is { jump: pressed-this-step, slide: held }.
export function stepWorld(state, dt, act) {
  state.events.length = 0;
  if (state.over) return state.events;
  const t = state.turkey;
  state.time += dt;
  state.speed = Math.min(RUN.maxSpeed, RUN.startSpeed + distanceM(state) * RUN.speedPerMetre);
  const move = state.speed * dt;
  state.distancePx += move;

  // --- turkey vertical motion ---
  if (act.jump && t.onGround) {
    t.vy = -TURKEY.jumpSpeed;
    t.onGround = false;
    t.sliding = false;
    state.events.push('jump');
    burstParticles(state, TURKEY.x + 30, VIEW.groundY, '#d9c49a', 6);
  }
  t.sliding = !!act.slide && t.onGround;
  if (!t.onGround) {
    t.vy += TURKEY.gravity * dt;
    t.y += t.vy * dt;
    if (t.y >= VIEW.groundY - TURKEY.height) {
      t.y = VIEW.groundY - TURKEY.height;
      t.vy = 0;
      t.onGround = true;
    }
  }
  t.animT += dt * (state.speed / 60);
  if (t.invulnT > 0) t.invulnT -= dt;

  // --- farmer pressure: eases off while running clean ---
  state.farmer = Math.max(0, state.farmer - RUN.farmerDecayPerSec * dt);
  if (state.farmer >= RUN.farmerCatchAt) {
    state.over = true;
    state.won = false;
    state.cause = 'caught';
    state.events.push('caught');
    return state.events;
  }

  // --- spawns ---
  state.spawnInPx -= move;
  if (state.spawnInPx <= 0) spawnPattern(state);
  state.knifeInPx -= move;
  if (state.knifeInPx <= 0 && distanceM(state) > 90) spawnKnife(state);

  // --- obstacles move and collide ---
  const box = turkeyBox(state);
  for (const o of state.obstacles) {
    o.x -= move;
    if (!o.hit && t.invulnT <= 0 && boxesOverlap(box, obstacleBox(o))) {
      o.hit = true;
      hurtTurkey(state, o.kind);
    }
  }
  state.obstacles = state.obstacles.filter((o) => o.x + o.w > -80);

  // --- falling carving knives ---
  for (const k of state.knives) {
    if (k.phase === 'telegraph') {
      k.t += dt;
      if (k.t >= KNIFE.telegraphSec) { k.phase = 'falling'; k.t = 0; }
    } else if (k.phase === 'falling') {
      k.y += KNIFE.fallSpeed * dt;
      const kb = { x: k.x, y: k.y, w: KNIFE.width, h: KNIFE.height };
      if (t.invulnT <= 0 && boxesOverlap(box, kb)) {
        k.phase = 'stuck';
        k.y = VIEW.groundY - KNIFE.height + 8;
        hurtTurkey(state, 'knife');
      } else if (k.y >= VIEW.groundY - KNIFE.height + 8) {
        k.y = VIEW.groundY - KNIFE.height + 8;
        k.phase = 'stuck';
        k.stuckT = 0;
        burstParticles(state, k.x + 13, VIEW.groundY, '#c9c9c9', 5);
      }
    } else {
      k.stuckT += dt;
      const kb = { x: k.x + 4, y: k.y + 6, w: KNIFE.width - 8, h: KNIFE.height - 6 };
      if (t.invulnT <= 0 && boxesOverlap(box, kb)) hurtTurkey(state, 'knife');
    }
  }
  state.knives = state.knives.filter((k) => !(k.phase === 'stuck' && k.stuckT > 1.4));

  // --- pickups ---
  for (const p of state.pickups) {
    p.x -= move;
    p.bob += dt * 3;
    if (p.taken) continue;
    const r = PICKUPS[p.kind].radius;
    const pb = { x: p.x - r, y: p.y - r, w: r * 2, h: r * 2 };
    if (boxesOverlap(box, pb)) {
      p.taken = true;
      if (p.kind === 'corn') { state.bonus += PICKUPS.corn.points; state.events.push('corn'); }
      if (p.kind === 'goldCorn') { state.bonus += PICKUPS.goldCorn.points; state.events.push('gold'); }
      if (p.kind === 'feather') {
        state.bonus += PICKUPS.feather.points;
        state.farmer = Math.max(0, state.farmer - RUN.farmerFeatherDrop);
        state.events.push('feather');
      }
      burstParticles(state, p.x, p.y, p.kind === 'feather' ? '#ffffff' : '#ffd94d', 8);
    }
  }
  state.pickups = state.pickups.filter((p) => !p.taken && p.x > -60);

  // --- dust + leaves ---
  state.dustT -= dt;
  if (state.dustT <= 0 && t.onGround) {
    state.dustT = 0.09;
    state.particles.push({ x: TURKEY.x + 6, y: VIEW.groundY - 2, vx: -60, vy: -30, life: 0.4, maxLife: 0.4, size: 5, color: '#d9c49a' });
  }
  state.leafT -= dt;
  if (state.leafT <= 0) {
    state.leafT = 0.35;
    state.leaves.push({
      x: VIEW.width + 20, y: rangeRandom(state, -20, 240),
      vx: rangeRandom(state, -90, -40), vy: rangeRandom(state, 30, 70),
      sway: rangeRandom(state, 0, 6.28), size: rangeRandom(state, 7, 13),
      color: pickRandom(state, ['#e2725b', '#f2a541', '#c94f4f', '#d98e32']),
    });
  }
  for (const leaf of state.leaves) {
    leaf.x += leaf.vx * dt;
    leaf.y += leaf.vy * dt + Math.sin(state.time * 2 + leaf.sway) * 12 * dt;
  }
  state.leaves = state.leaves.filter((l) => l.x > -30 && l.y < VIEW.height + 20);
  for (const pt of state.particles) {
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 500 * dt;
    pt.life -= dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);

  // --- score / win ---
  state.score = Math.floor(distanceM(state)) + state.bonus;
  if (distanceM(state) >= RUN.winDistanceM) {
    state.over = true;
    state.won = true;
    state.cause = 'escaped';
    state.events.push('escaped');
  }
  return state.events;
}
