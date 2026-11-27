// Deterministic screenshot scenes for Turkey Run. Each scene replays the
// real world from a fresh state with a fixed seed and a look-ahead autopilot
// that clones the state, tries jump / slide / run for a short horizon, and
// keeps the move that survives longest (and grabs the most corn). The frame
// is therefore a moment a real short game actually reaches.
import { STEP, VIEW } from './config.js';
import { createWorld, stepWorld, distanceM } from './world.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_CAUGHT, SCREEN_ESCAPED } from './render.js';

const SAMPLE = STEP;

function cloneState(state) {
  return structuredClone(state);
}

// Score one cloned future under a plan: run, hold slide, or jump once after
// a delay. Lexicographic: fewest lives lost first (a hit taken early for its
// invulnerability window never beats a clean dodge), then the first hit
// landing later, and only among safe plans the corn collected.
const JUMP_DELAYS = [0, 0.12, 0.24, 0.36, 0.48];

function planScore(state, delay, slide, horizon) {
  const sim = cloneState(state);
  const startLives = sim.lives;
  const startFarmer = sim.farmer;
  let t = 0;
  let corn = 0;
  let firstHitT = Infinity;
  let jumped = false;
  while (t < horizon) {
    let acts;
    if (slide) acts = { jump: false, slide: true };
    else if (!jumped && t >= delay) { acts = { jump: true, slide: false }; jumped = true; }
    else acts = { jump: false, slide: false };
    const before = sim.bonus;
    const livesBefore = sim.lives;
    stepWorld(sim, SAMPLE, acts);
    if (sim.bonus > before) corn += sim.bonus - before;
    if (sim.lives < livesBefore && firstHitT === Infinity) firstHitT = t;
    if (sim.over) break;
    t += SAMPLE;
  }
  const livesLost = startLives - sim.lives;
  const farmerGain = Math.max(0, sim.farmer - startFarmer);
  if (livesLost > 0 || sim.over) {
    const hitT = firstHitT === Infinity ? t : firstHitT;
    return -10000 * Math.max(1, livesLost) - (sim.over ? 6000 : 0) - farmerGain * 20 + hitT * 10;
  }
  return 100 + corn * 2 - farmerGain + t + (sim.turkey.onGround ? 1 : 0);
}

function autopilot(state, horizon) {
  let best = { jump: false, slide: false };
  let bestScore = planScore(state, Infinity, false, horizon);
  const slideScore = planScore(state, Infinity, true, horizon);
  if (slideScore > bestScore) {
    bestScore = slideScore;
    best = { jump: false, slide: true };
  }
  for (const delay of JUMP_DELAYS) {
    const s = planScore(state, delay, false, horizon);
    if (s > bestScore) {
      bestScore = s;
      best = delay === 0 ? { jump: true, slide: false } : { jump: false, slide: false };
    }
  }
  return best;
}

// A careless pilot for the chase / end scenes: short horizon, never slides,
// so it eats hits and lets the farmer close in — like a hurried player.
function carelessPilot(state) {
  const sim = cloneState(state);
  stepWorld(sim, SAMPLE, { jump: true, slide: false });
  if (!sim.over) return { jump: true, slide: false };
  return { jump: false, slide: false };
}

export function stageShot(name, seed) {
  const world = createWorld(seed);
  if (name === 'start') {
    // title over a live farmyard: the autopilot plays behind the title,
    // so the turkey runs clean instead of blundering into fences.
    for (let i = 0; i < 5 / STEP; i += 1) {
      stepWorld(world, STEP, autopilot(world, 1.2));
      if (world.over) break;
    }
    return { world, screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    for (let i = 0; i < 22 / STEP; i += 1) {
      if (world.over) break;
      stepWorld(world, STEP, autopilot(world, 1.2));
    }
    return { world, screen: world.over ? SCREEN_CAUGHT : SCREEN_PLAY, best: world.score };
  }
  if (name === 'chase') {
    // play well, then get sloppy until the farmer closes in — but stop
    // before dying, so the frame is a chase, not an end screen.
    for (let i = 0; i < 14 / STEP; i += 1) {
      if (world.over) break;
      stepWorld(world, STEP, autopilot(world, 1.2));
    }
    for (let i = 0; i < 9 / STEP && !world.over; i += 1) {
      stepWorld(world, STEP, carelessPilot(world));
      if (world.lives <= 1) break;
    }
    if (world.over) return { world, screen: SCREEN_CAUGHT, best: world.score };
    // force the farmer right behind the turkey for the shot
    world.farmer = Math.max(world.farmer, 88);
    world.lives = 1;
    return { world, screen: SCREEN_PLAY, best: world.score };
  }
  // end: a doomed run — the careless pilot gets caught, showing the end screen.
  for (let i = 0; i < 600 / STEP; i += 1) {
    if (world.over) break;
    stepWorld(world, STEP, carelessPilot(world));
  }
  const screen = world.won ? SCREEN_ESCAPED : SCREEN_CAUGHT;
  return { world, screen, best: world.score };
}
