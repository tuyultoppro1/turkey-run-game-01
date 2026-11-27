// Turkey Run entry point: the screen machine, the fixed-step loop, the
// deterministic screenshot mode and the debug handle the playtest uses.
// The world itself lives in world.js; this file only drives it.
import { VIEW, STEP } from './config.js';
import { createWorld, stepWorld, distanceM } from './world.js';
import { drawScene, SCREEN_TITLE, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_CAUGHT, SCREEN_ESCAPED } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';
import {
  ensureAudio, playJumpSound, playSlideSound, playCornSound, playFeatherSound,
  playHitSound, playCaughtSound, playEscapedSound, playClickSound, toggleMute,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const BEST_KEY = 'turkey-run-best-score';
let best = 0;
try {
  best = Number(window.localStorage.getItem(BEST_KEY) || 0) || 0;
} catch {
  best = 0;
}
function saveBest(score) {
  if (score > best) {
    best = score;
    try {
      window.localStorage.setItem(BEST_KEY, String(best));
    } catch {
      // storage unavailable (private mode, sandbox): best just lives in memory
    }
  }
}

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const shotSeed = Number(params.get('seed') || 7) || 7;

let world = createWorld(shotSeed);
let screen = SCREEN_TITLE;
let slideSoundT = 0;

function setStatus(text) {
  if (statusEl) statusEl.textContent = text;
}

function startRun() {
  ensureAudio();
  playClickSound();
  world = createWorld((Math.random() * 1e9) | 0);
  screen = SCREEN_PLAY;
  setStatus('Running! Jump the obstacles, dodge the knives, reach 1000 metres.');
}

function restartRun() {
  startRun();
}

function togglePause() {
  if (screen === SCREEN_PLAY) {
    screen = SCREEN_PAUSED;
    setStatus('Paused.');
  } else if (screen === SCREEN_PAUSED) {
    screen = SCREEN_PLAY;
    setStatus('Running!');
  }
}

function handleEventSounds(events) {
  for (const event of events) {
    if (event === 'jump') playJumpSound();
    else if (event === 'corn') playCornSound(false);
    else if (event === 'gold') playCornSound(true);
    else if (event === 'feather') playFeatherSound();
    else if (event === 'hit') playHitSound();
    else if (event === 'caught') playCaughtSound();
    else if (event === 'escaped') playEscapedSound();
  }
}

const input = createInput(canvas, {
  onPause() {
    ensureAudio();
    togglePause();
  },
  onRestart() {
    if (screen !== SCREEN_TITLE) restartRun();
  },
  onMute() {
    toggleMute();
  },
  onConfirm() {
    if (screen === SCREEN_TITLE) startRun();
    else if (screen === SCREEN_CAUGHT || screen === SCREEN_ESCAPED) restartRun();
  },
  onPointer() {
    ensureAudio();
    if (screen === SCREEN_TITLE) startRun();
    else if (screen === SCREEN_PAUSED) togglePause();
    else if (screen === SCREEN_CAUGHT || screen === SCREEN_ESCAPED) restartRun();
  },
});

// Debug / playtest handle: the automated checks drive the game through this.
window.__game = {
  get screen() { return screen; },
  get state() { return world; },
  get best() { return best; },
  start: startRun,
  input,
};

// --- deterministic screenshot mode: ?shot=start|play|chase|end&seed=N ---
if (shotName) {
  const staged = stageShot(shotName, shotSeed);
  world = staged.world;
  screen = staged.screen;
  if (staged.best > best) best = staged.best;
  // Draw twice, synchronously, before the page load event finishes, then
  // flag readiness — a headless screenshot taken at load sees the frame.
  drawScene(ctx, world, screen, { best });
  drawScene(ctx, world, screen, { best });
  window.__shotReady = true;
} else {
  // --- live game loop ---
  let last = performance.now();
  let accumulator = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    let dt = (now - last) / 1000;
    last = now;
    if (dt > 0.25) dt = 0.25;
    accumulator += dt;
    let steps = 0;
    while (accumulator >= STEP && steps < 5) {
      accumulator -= STEP;
      steps += 1;
      if (screen === SCREEN_PLAY) {
        const jump = input.takeJump();
        const slide = input.slideHeld();
        if (slide && world.turkey.onGround) {
          slideSoundT -= STEP;
          if (slideSoundT <= 0) {
            playSlideSound();
            slideSoundT = 0.5;
          }
        }
        const events = stepWorld(world, STEP, { jump, slide });
        handleEventSounds(events);
        if (world.over) {
          saveBest(world.score);
          screen = world.won ? SCREEN_ESCAPED : SCREEN_CAUGHT;
          setStatus(world.won
            ? `Escaped! Score ${world.score}. Press R to run again.`
            : `Caught! Score ${world.score}. Press R to run again.`);
        }
      } else if (screen === SCREEN_TITLE) {
        // the farmyard idles behind the title: turkey runs in place
        stepWorld(world, STEP, { jump: false, slide: false });
        if (world.over) world = createWorld((Math.random() * 1e9) | 0);
        input.takeJump();
      }
    }
    drawScene(ctx, world, screen, { best });
  }
  setStatus('Turkey Run. Press Space or click to start.');
  requestAnimationFrame(frame);
}
