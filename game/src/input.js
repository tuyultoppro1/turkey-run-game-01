// Keyboard + mouse input for Turkey Run. Keys are edge-triggered for jump
// (one press = one jump) and level-triggered for slide (hold to stay low).
// Click / tap jumps too, and the canvas hands the same actions to the game.
export function createInput(canvas, handlers) {
  const keys = new Set();
  let jumpQueued = false;

  function isJumpKey(code) {
    return code === 'Space' || code === 'ArrowUp' || code === 'KeyW';
  }
  function isSlideKey(code) {
    return code === 'ArrowDown' || code === 'KeyS';
  }

  function onKeyDown(event) {
    if (isJumpKey(event.code) || isSlideKey(event.code)) event.preventDefault();
    if (event.repeat) return;
    keys.add(event.code);
    if (isJumpKey(event.code)) {
      jumpQueued = true;
      // Space / ArrowUp / W also starts from the title and restarts from
      // an end screen (onConfirm is a no-op while playing or paused).
      handlers.onConfirm();
    }
    if (event.code === 'KeyP' || event.code === 'Escape') handlers.onPause();
    if (event.code === 'KeyR') handlers.onRestart();
    if (event.code === 'KeyM') handlers.onMute();
    if (event.code === 'Enter') handlers.onConfirm();
  }

  function onKeyUp(event) {
    keys.delete(event.code);
  }

  function onPointerDown(event) {
    event.preventDefault();
    jumpQueued = true;
    handlers.onPointer();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    // Consume this frame's jump press (true at most once per press).
    takeJump() {
      const j = jumpQueued;
      jumpQueued = false;
      return j;
    },
    slideHeld() {
      return keys.has('ArrowDown') || keys.has('KeyS');
    },
    // Used by the playtest hooks: pretend a key was pressed.
    pressJump() {
      jumpQueued = true;
    },
  };
}
