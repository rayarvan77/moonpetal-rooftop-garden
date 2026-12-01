// The four staged scenes behind ?shot=start|play|harvest|finale. Each one
// builds a real world through the world's own actions — plant, water, set a
// plot's stage — so the frame is what the game itself looks like at that
// moment, and the same seed always grows the same frame.
import { STAGE_BUDDING, STAGE_GROWING, STAGE_RIPE, STAGE_SPROUT } from './world.js';

function stockUp(state) {
  state.coins = 86;
  state.seeds = { cloudberry: 6, sunspud: 4, emberpepper: 3, moonpetal: 2 };
  state.compost = 3;
}

/**
 * Put `world` into the named scene and return the screen to draw.
 * Unknown names fall back to the start scene.
 */
export function stageShot(name, world) {
  const state = world.state;
  world.startGame();
  if (name === 'play') {
    state.seasonIndex = 1; // Summer, day 2: sunspuds in their element.
    state.dayInSeason = 2;
    state.dayTimer = 41;
    stockUp(state);
    state.mode = { kind: 'tool', tool: 'can' };
    state.cursor = { x: 700, y: 300, inside: true };
    world.debugSetPlot(0, 'cloudberry', STAGE_RIPE, 82);
    world.debugSetPlot(1, 'sunspud', STAGE_BUDDING, 64);
    world.debugSetPlot(2, 'emberpepper', STAGE_GROWING, 71);
    world.debugSetPlot(3, 'moonpetal', STAGE_SPROUT, 88);
    world.debugSetPlot(4, 'sunspud', STAGE_RIPE, 76);
    world.debugSetPlot(5, 'cloudberry', STAGE_GROWING, 30);
    world.debugSetPlot(6, 'moonpetal', STAGE_BUDDING, 69);
    world.debugSetPlot(7, 'emberpepper', STAGE_RIPE, 84);
    world.debugSetPlot(8, 'sunspud', STAGE_GROWING, 55);
    world.debugSetPlot(9, 'cloudberry', STAGE_SPROUT, 92);
    world.debugSetPlot(10, 'emberpepper', STAGE_BUDDING, 48, true);
    world.debugSetPlot(11, 'moonpetal', STAGE_GROWING, 73, false, true);
    state.harvest = { cloudberry: 5, sunspud: 3, emberpepper: 1, moonpetal: 0 };
    state.harvestValue = 74;
    state.harvestedTotal = 9;
    state.combo = 2;
    state.comboTimer = 4;
    state.bestCombo = 3;
    state.message = 'Summer, Day 2 — Sunspud loves this heat. Keep the beds watered.';
    state.messageTimer = 30;
    return { screen: 'play' };
  }
  if (name === 'harvest') {
    state.seasonIndex = 2; // Autumn, day 3: ember peppers pay double time.
    state.dayInSeason = 3;
    state.dayTimer = 18;
    stockUp(state);
    state.coins = 142;
    state.mode = { kind: 'tool', tool: 'hand' };
    state.cursor = { x: 904, y: 162, inside: true }; // over the ripe moonpetal
    world.debugSetPlot(0, 'emberpepper', STAGE_RIPE, 66);
    world.debugSetPlot(1, 'emberpepper', STAGE_RIPE, 70);
    world.debugSetPlot(2, 'moonpetal', STAGE_RIPE, 61);
    world.debugSetPlot(3, 'moonpetal', STAGE_BUDDING, 74);
    world.debugSetPlot(4, 'sunspud', STAGE_RIPE, 58);
    world.debugSetPlot(5, 'cloudberry', STAGE_RIPE, 80);
    world.debugSetPlot(6, 'emberpepper', STAGE_GROWING, 52);
    world.debugSetPlot(7, 'sunspud', STAGE_BUDDING, 68);
    world.debugSetPlot(8, 'cloudberry', STAGE_GROWING, 77);
    world.debugSetPlot(10, 'moonpetal', STAGE_SPROUT, 85);
    world.debugSetPlot(11, 'emberpepper', STAGE_SPROUT, 90);
    state.harvest = { cloudberry: 8, sunspud: 6, emberpepper: 5, moonpetal: 2 };
    state.harvestValue = 168;
    state.harvestedTotal = 21;
    state.combo = 4;
    state.comboTimer = 5;
    state.bestCombo = 5;
    state.coinsEarned = 168;
    state.message = 'Autumn, Day 3 — Ember Peppers are ripe. Harvest fast for the combo!';
    state.messageTimer = 30;
    return { screen: 'play' };
  }
  if (name === 'finale') {
    state.seasonIndex = 3; // Winter is done: the festival screen.
    state.dayInSeason = 3;
    state.coins = 214;
    state.coinsEarned = 214;
    state.harvestedTotal = 34;
    state.plantedTotal = 41;
    state.bestCombo = 6;
    state.weedsPulled = 9;
    state.pestsShooed = 5;
    state.finalRating = 3;
    state.harvest = { cloudberry: 12, sunspud: 9, emberpepper: 8, moonpetal: 5 };
    state.harvestValue = 214;
    world.debugSetPlot(0, 'moonpetal', STAGE_RIPE, 70);
    world.debugSetPlot(2, 'cloudberry', STAGE_RIPE, 65);
    world.debugSetPlot(5, 'emberpepper', STAGE_BUDDING, 60);
    world.debugSetPlot(9, 'sunspud', STAGE_GROWING, 72);
    state.screen = 'end';
    state.message = '';
    state.messageTimer = 0;
    return { screen: 'end' };
  }
  // start: spring morning, the title card over a garden already growing.
  state.dayTimer = 68;
  stockUp(state);
  state.coins = 30;
  world.debugSetPlot(0, 'cloudberry', STAGE_GROWING, 78);
  world.debugSetPlot(1, 'sunspud', STAGE_SPROUT, 84);
  world.debugSetPlot(2, 'moonpetal', STAGE_BUDDING, 71);
  world.debugSetPlot(4, 'emberpepper', STAGE_GROWING, 66);
  world.debugSetPlot(5, 'cloudberry', STAGE_SPROUT, 90);
  world.debugSetPlot(6, 'sunspud', STAGE_BUDDING, 75);
  world.debugSetPlot(8, 'cloudberry', STAGE_BUDDING, 69);
  world.debugSetPlot(9, 'moonpetal', STAGE_SPROUT, 82);
  world.debugSetPlot(10, 'emberpepper', STAGE_SPROUT, 88);
  state.screen = 'title';
  return { screen: 'title' };
}
