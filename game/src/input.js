// Neon Storm — input. Keyboard and mouse feed one small state object;
// the world reads it, never the raw events.

export function createInput(canvas) {
  const input = {
    left: false,
    right: false,
    firing: false,
    // Mouse position in logical canvas coordinates, or null before the
    // pointer has ever moved over the canvas.
    mouseX: null,
    mouseDown: false,
    // Set true on the frame a restart key is pressed (Space / Enter).
    restartPressed: false,
    // Set true on the frame any key is pressed (to leave the title).
    anyKeyPressed: false,
  };

  const keyMap = {
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
    ArrowUp: 'firing',
    KeyW: 'firing',
  };

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const field = keyMap[event.code];
    if (field) {
      input[field] = true;
      event.preventDefault();
    }
    if (event.code === 'Space') {
      input.spaceHeld = true;
      input.firing = true;
      event.preventDefault();
    }
    if (event.code === 'Space' || event.code === 'Enter') {
      input.restartPressed = true;
      input.anyKeyPressed = true;
    }
    if (event.code === 'KeyP') input.anyKeyPressed = true;
  });

  window.addEventListener('keyup', (event) => {
    const field = keyMap[event.code];
    if (field) input[field] = false;
    if (event.code === 'Space') {
      input.spaceHeld = false;
      if (!input.mouseDown) input.firing = false;
    }
  });

  // The pointer steers the ship: moving the mouse moves the ship, and
  // holding the button fires, so the game is fully playable by mouse.
  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
  });
  canvas.addEventListener('pointerdown', (event) => {
    input.mouseDown = true;
    input.firing = true;
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    event.preventDefault();
  });
  window.addEventListener('pointerup', () => {
    input.mouseDown = false;
    if (!input.spaceHeld) input.firing = false;
  });

  // The loop consumes one-shot flags each frame so a single press is
  // never read twice.
  input.consumeRestart = () => {
    const pressed = input.restartPressed;
    input.restartPressed = false;
    input.anyKeyPressed = false;
    return pressed;
  };

  return input;
}
