// Moonpetal Rooftop: the entry point. It owns the canvas, the frame loop
// and the URL knobs (?shot= stages a screenshot scene, ?seed= fixes the
// garden's dice), and hands input and drawing to their own modules.
import { createWorld } from './world.js';
import { drawGame } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? 20261201) || 20261201;
const shotName = params.get('shot');
const world = createWorld(seed);
const state = world.state;
state.cursor = { x: 0, y: 0, inside: false };

let frozen = false;
if (shotName) {
  stageShot(shotName, world);
  // A staged frame must not drift while the screenshot is taken.
  frozen = true;
}

const input = attachInput(canvas, world, {
  start() { world.startGame(); },
  restart() { world.startGame(); },
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!frozen) world.update(dt);
  drawGame(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// What a headless play-test reads and drives: the state, the world, and the
// same click entry point the mouse uses.
window.__garden = {
  state,
  world,
  clickAt: input.clickAt,
  version: 'moonpetal-rooftop-1.0.0',
};
