// Neon Storm — main. Boots the canvas, owns the frame loop, and handles
// the deterministic ?shot= states used for screenshots.
import { CONFIG } from './config.js';
import { createInput } from './input.js';
import { renderWorld } from './render.js';
import { buildShotWorld, createWorld, startGame, updateWorld } from './world.js';
import { makeSeededRandom } from './entities.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CONFIG.width;
canvas.height = CONFIG.height;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') ?? '1') || 1;
const input = createInput(canvas);

if (shot) {
  // Screenshot mode: build one fixed scene, draw it once, and stop.
  // No loop, no clock, so the render is identical every run.
  const world = buildShotWorld(shot, seed);
  renderWorld(ctx, world);
  document.title = `Neon Storm — ${shot}`;
} else {
  // Live play: the seed comes from the clock, and the loop runs at the
  // display's pace with a clamped step so a tab switch cannot jump time.
  let world = createWorld(makeSeededRandom((Date.now() % 2147483647) | 1));
  let lastTime = performance.now();
  // Debug handle for automated play-testing: exposes the live world so a
  // test can press keys and read back phase, score and bullets.
  window.__neonStorm = { getWorld: () => world };

  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;
    if (world.phase === 'title' && (input.anyKeyPressed || input.mouseDown)) {
      input.consumeRestart();
      world = startGame(world);
    } else if (world.phase === 'over' && input.consumeRestart()) {
      world = startGame(world);
    } else {
      input.consumeRestart();
    }
    updateWorld(world, input, dt);
    renderWorld(ctx, world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
