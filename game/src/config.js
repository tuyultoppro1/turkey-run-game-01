// Turkey Run — Escape the Farm: shared tuning numbers for the whole game.
// One place for every speed, size and distance so the world, the renderer
// and the screenshot autopilot all agree about how the game feels.
export const VIEW = { width: 1280, height: 720, groundY: 556 };

export const TURKEY = {
  x: 300,
  width: 74,
  height: 66,
  slideHeight: 38,
  jumpSpeed: 920,
  gravity: 2500,
  runBob: 5,
};

export const RUN = {
  startSpeed: 330,
  maxSpeed: 640,
  // px/s gained per metre of distance covered.
  speedPerMetre: 0.32,
  pxPerMetre: 48,
  winDistanceM: 1000,
  startLives: 3,
  startFarmer: 26,
  farmerHitGain: 24,
  farmerFeatherDrop: 9,
  farmerDecayPerSec: 1.6,
  farmerCatchAt: 100,
};

export const ZONES = [
  { fromM: 0, toM: 333, name: 'THE FARMYARD', skyTop: '#ff9a3d', skyMid: '#ff6b6b', skyBot: '#7a3b5e', ground: '#8a5a2b', grass: '#5d8a3c' },
  { fromM: 333, toM: 666, name: 'THE CORNFIELD', skyTop: '#ffb347', skyMid: '#e2725b', skyBot: '#5e2f63', ground: '#7c4f22', grass: '#c98f1b' },
  { fromM: 666, toM: 100000, name: 'THE WOODS', skyTop: '#f28c38', skyMid: '#a34a68', skyBot: '#2e2a55', ground: '#5d3d20', grass: '#2f6b34' },
];

export const OBSTACLES = {
  fence: { width: 46, height: 58, kind: 'fence' },
  hay: { width: 96, height: 82, kind: 'hay' },
  pumpkin: { width: 62, height: 44, kind: 'pumpkin' },
  oven: { width: 118, height: 96, kind: 'oven' },
  branch: { width: 92, height: 34, topGap: 46, kind: 'branch' },
};

export const PICKUPS = {
  corn: { points: 10, radius: 16 },
  goldCorn: { points: 50, radius: 18 },
  feather: { points: 25, radius: 15 },
};

export const KNIFE = { width: 26, height: 64, telegraphSec: 0.75, fallSpeed: 1150 };

export const STEP = 1 / 60;
