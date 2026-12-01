// Moonpetal Rooftop: keyboard and mouse. Every gesture goes through here
// and lands on one world action, so a headless test can replay the same
// calls the player's hands make.
import { CROPS } from './config.js';
import { hitTestUI, plotIndexAt } from './render.js';
import { unlockAudio, setMuted } from './audio.js';

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

/**
 * Wire the canvas and the keyboard to the world. `hooks` is what the game
 * does about each gesture: start, restart, endDay and toggleMute live in
 * main.js, the rest are world methods.
 */
export function attachInput(canvas, world, hooks) {
  const state = world.state;

  function trackCursor(event) {
    const point = canvasPoint(canvas, event);
    state.cursor = { x: point.x, y: point.y, inside: true };
  }

  function clickAt(x, y) {
    unlockAudio();
    const ui = hitTestUI(state, x, y);
    if (ui) {
      if (ui.type === 'start') hooks.start();
      else if (ui.type === 'restart') hooks.restart();
      else if (ui.type === 'endday') world.endDay();
      else if (ui.type === 'mute') {
        state.muted = !state.muted;
        setMuted(state.muted);
      } else if (ui.type === 'buy') world.buySeed(ui.crop);
      else if (ui.type === 'seed') world.selectSeed(ui.crop);
      else if (ui.type === 'tool') world.selectTool(ui.tool);
      return;
    }
    if (state.screen !== 'play') return;
    const plot = plotIndexAt(x, y);
    if (plot >= 0) world.useOnPlot(plot);
  }

  canvas.addEventListener('pointermove', trackCursor);
  canvas.addEventListener('pointerleave', () => {
    state.cursor = { x: 0, y: 0, inside: false };
  });
  canvas.addEventListener('pointerdown', (event) => {
    const point = canvasPoint(canvas, event);
    state.cursor = { x: point.x, y: point.y, inside: true };
    clickAt(point.x, point.y);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    unlockAudio();
    const key = event.key.toLowerCase();
    if (state.screen === 'title' && (key === ' ' || key === 'enter')) {
      event.preventDefault();
      hooks.start();
      return;
    }
    if (state.screen === 'end' && (key === 'r' || key === ' ' || key === 'enter')) {
      event.preventDefault();
      hooks.restart();
      return;
    }
    if (key === 'p' && (state.screen === 'play' || state.screen === 'paused')) {
      state.screen = state.screen === 'play' ? 'paused' : 'play';
      return;
    }
    if (state.screen !== 'play') return;
    if (key === ' ') {
      event.preventDefault();
      world.endDay();
    } else if (key === 'm') {
      state.muted = !state.muted;
      setMuted(state.muted);
    } else if (key >= '1' && key <= '4') {
      world.selectSeed(CROPS[Number(key) - 1].id);
    } else if (key === 'q') world.selectTool('hand');
    else if (key === 'w') world.selectTool('can');
    else if (key === 'e') world.selectTool('trowel');
  });

  // The same entry point the mouse uses, exposed for scripted play-tests.
  return { clickAt };
}
