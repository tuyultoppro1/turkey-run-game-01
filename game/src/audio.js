// Tiny WebAudio synth effects for Turkey Run. No audio files, no network:
// every sound is a couple of oscillators shaped by a gain envelope, built
// the first time the player interacts (browsers need a user gesture).
let audioCtx = null;
let muted = false;

export function ensureAudio() {
  if (!audioCtx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    } catch {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, durSec, type, vol, slideTo) {
  if (muted) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, now);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), now + durSec);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(vol || 0.16, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durSec);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + durSec + 0.05);
}

export function playJumpSound() {
  tone(280, 0.16, 'square', 0.07, 620);
}

export function playSlideSound() {
  tone(200, 0.12, 'sine', 0.06, 120);
}

export function playCornSound(golden) {
  tone(golden ? 880 : 660, 0.09, 'sine', 0.14);
  setTimeout(() => tone(golden ? 1320 : 990, 0.12, 'sine', 0.14), 70);
}

export function playFeatherSound() {
  tone(520, 0.1, 'triangle', 0.12, 780);
  setTimeout(() => tone(780, 0.14, 'triangle', 0.1, 1040), 80);
}

export function playHitSound() {
  tone(160, 0.28, 'sawtooth', 0.2, 55);
  tone(90, 0.3, 'square', 0.12, 40);
}

export function playCaughtSound() {
  tone(392, 0.22, 'sawtooth', 0.16, 370);
  setTimeout(() => tone(311, 0.22, 'sawtooth', 0.16, 290), 200);
  setTimeout(() => tone(233, 0.5, 'sawtooth', 0.18, 110), 400);
}

export function playEscapedSound() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((n, i) => setTimeout(() => tone(n, 0.22, 'triangle', 0.15), i * 130));
}

export function playClickSound() {
  tone(500, 0.06, 'sine', 0.1, 700);
}
