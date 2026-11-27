// Seeded randomness for Turkey Run. The world keeps its random state as a
// plain integer inside the game state, so a state can be cloned and replayed
// exactly — the screenshot autopilot relies on that to try moves ahead.
export function seedFromNumber(n) {
  let s = (n | 0) >>> 0;
  if (s === 0) s = 0x9e3779b9;
  return s;
}

// One mulberry32 step: advances the integer state and returns [0, 1).
export function nextRandom(state) {
  let t = (state.rng = (state.rng + 0x6d2b79f5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function pickRandom(state, list) {
  return list[Math.floor(nextRandom(state) * list.length)];
}

export function rangeRandom(state, lo, hi) {
  return lo + nextRandom(state) * (hi - lo);
}
