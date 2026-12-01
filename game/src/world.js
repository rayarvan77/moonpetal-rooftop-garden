// Moonpetal Rooftop: the garden's state and rules. No drawing here, no
// input here — just what a plot, a day and a season do, so the rules can be
// driven by a player, by the screenshot stager, or by a headless test.
import {
  COMPOST_PER_WEED, CROPS, DAYS_PER_SEASON, DAY_LENGTH_SECONDS,
  COMBO_WINDOW_SECONDS, FERTILITY_COMPOST_GAIN, FERTILITY_PER_HARVEST_LOSS,
  MOISTURE_DECAY_PER_DAY, MOISTURE_GROWTH_FLOOR, MOISTURE_PER_WATERING,
  PEST_CHANCE_PER_DAY, SEASONS, STARTING_COINS, STARTING_SEEDS,
  WEED_CHANCE_PER_DAY, WITHER_AFTER_RIPE_DAYS,
} from './config.js';
import { makeRandom, pick } from './random.js';
import { sfx } from './audio.js';

export const PLOT_COUNT = 16;
export const STAGE_EMPTY = 0;
export const STAGE_SPROUT = 1;
export const STAGE_GROWING = 2;
export const STAGE_BUDDING = 3;
export const STAGE_RIPE = 4;
export const STAGE_WITHERED = 5;

export const TOOLS = ['hand', 'can', 'trowel'];
export const TOOL_NAMES = { hand: 'Hand', can: 'Watering Can', trowel: 'Trowel' };

export function cropById(id) {
  return CROPS.find((crop) => crop.id === id) ?? null;
}

export function seasonOf(state) {
  return SEASONS[state.seasonIndex];
}

export function dayNumber(state) {
  return state.seasonIndex * DAYS_PER_SEASON + state.dayInSeason;
}

function emptyPlot() {
  return {
    crop: null, stage: STAGE_EMPTY, growth: 0,
    moisture: 40, fertility: 100, weed: false, pest: false, ripeDays: 0,
  };
}

function freshState(seed) {
  const state = {
    seed,
    screen: 'title',
    seasonIndex: 0,
    dayInSeason: 1,
    dayTimer: DAY_LENGTH_SECONDS,
    coins: STARTING_COINS,
    seeds: { ...STARTING_SEEDS },
    harvest: { cloudberry: 0, sunspud: 0, emberpepper: 0, moonpetal: 0 },
    harvestValue: 0,
    compost: 0,
    plots: Array.from({ length: PLOT_COUNT }, emptyPlot),
    mode: { kind: 'tool', tool: 'can' },
    combo: 0,
    comboTimer: 0,
    bestCombo: 0,
    coinsEarned: 0,
    plantedTotal: 0,
    harvestedTotal: 0,
    wateredTotal: 0,
    weedsPulled: 0,
    pestsShooed: 0,
    message: '',
    messageTimer: 0,
    particles: [],
    floaters: [],
    muted: false,
    finalRating: 0,
    dayLog: [],
  };
  return state;
}

/** Growth speed for one plot, per second, as a share of its whole life. */
export function growthRate(state, plot) {
  if (!plot.crop || plot.stage >= STAGE_RIPE || plot.weed) return 0;
  if (plot.moisture < MOISTURE_GROWTH_FLOOR) return 0;
  const crop = cropById(plot.crop);
  const season = seasonOf(state);
  let rate = 1 / (crop.growthDays * DAY_LENGTH_SECONDS);
  if (season.id === crop.favSeason) rate *= 1.6;
  else if (season.id === crop.slowSeason) rate *= 0.6;
  if (plot.fertility < 30) rate *= 0.7;
  if (plot.pest) rate *= 0.5;
  return rate;
}

/** What a ripe crop pays right now, before the coin sound. */
export function harvestValue(state, plot) {
  const crop = cropById(plot.crop);
  let value = crop.value;
  if (seasonOf(state).id === crop.favSeason) value = Math.round(value * 1.5);
  if (plot.pest) value = Math.max(1, Math.round(value * 0.75));
  const comboStep = Math.min(state.combo, 4);
  value = Math.round(value * (1 + 0.25 * comboStep));
  return value;
}

function say(state, text, seconds = 3) {
  state.message = text;
  state.messageTimer = seconds;
}

function burst(state, x, y, color, count, speed = 60) {
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    state.particles.push({
      x, y,
      vx: Math.cos(angle) * speed * (0.4 + Math.random() * 0.8),
      vy: Math.sin(angle) * speed * (0.4 + Math.random() * 0.8) - 30,
      ttl: 0.5 + Math.random() * 0.4, maxTtl: 0.9, color, size: 2 + Math.random() * 3,
    });
  }
}

function floatText(state, x, y, text, color) {
  state.floaters.push({ x, y, text, color, ttl: 1.4, maxTtl: 1.4 });
}

export function createWorld(seed = 20261201) {
  const random = makeRandom(seed);
  const state = freshState(seed);
  const api = {
    state,
    random,

    /** Start (or restart) a full four-season run. */
    startGame() {
      const keepSeed = state.seed;
      const keepMuted = state.muted;
      Object.assign(state, freshState(keepSeed));
      state.muted = keepMuted;
      state.screen = 'play';
      state.mode = { kind: 'tool', tool: 'can' };
      say(state, 'Spring, Day 1 — plant something! The can is in your hand.', 4);
      sfx.season();
    },

    selectSeed(cropId) {
      const crop = cropById(cropId);
      if (!crop) return;
      state.mode = { kind: 'seed', crop: cropId };
      sfx.click();
    },

    selectTool(tool) {
      if (!TOOLS.includes(tool)) return;
      state.mode = { kind: 'tool', tool };
      sfx.click();
    },

    buySeed(cropId) {
      const crop = cropById(cropId);
      if (!crop) return false;
      if (state.coins < crop.seedCost) {
        say(state, `Not enough coins for ${crop.name} seeds (${crop.seedCost}c). Harvest first!`);
        sfx.error();
        return false;
      }
      state.coins -= crop.seedCost;
      state.seeds[cropId] += 1;
      sfx.coin();
      return true;
    },

    /** The one entry point for a click on a plot: the selected tool decides. */
    useOnPlot(index) {
      const plot = state.plots[index];
      if (!plot) return;
      if (state.mode.kind === 'seed') this.plantAt(index);
      else if (state.mode.tool === 'can') this.waterAt(index);
      else if (state.mode.tool === 'trowel') this.trowelAt(index);
      else this.handAt(index);
    },

    plantAt(index) {
      const plot = state.plots[index];
      const cropId = state.mode.kind === 'seed' ? state.mode.crop : null;
      if (!cropId) return false;
      const crop = cropById(cropId);
      if (plot.crop) { say(state, 'That bed is already planted.'); sfx.error(); return false; }
      if (plot.weed) { say(state, 'Weeds first — clear them with the trowel.'); sfx.error(); return false; }
      if (state.seeds[cropId] <= 0) {
        say(state, `No ${crop.name} seeds left — buy more in the seed pouch.`);
        sfx.error();
        return false;
      }
      state.seeds[cropId] -= 1;
      plot.crop = cropId;
      plot.stage = STAGE_SPROUT;
      plot.growth = 0;
      plot.ripeDays = 0;
      state.plantedTotal += 1;
      burst(state, plotCenterX(index), plotCenterY(index), crop.sprout, 10, 45);
      sfx.plant();
      return true;
    },

    waterAt(index) {
      const plot = state.plots[index];
      if (!plot.crop) { say(state, 'Nothing planted there to water.'); sfx.error(); return false; }
      if (plot.stage === STAGE_WITHERED) { say(state, 'That plant withered — clear it with the trowel.'); sfx.error(); return false; }
      if (plot.moisture >= 95) { say(state, 'Already soaked. Let it drink.'); return false; }
      plot.moisture = Math.min(100, plot.moisture + MOISTURE_PER_WATERING);
      state.wateredTotal += 1;
      burst(state, plotCenterX(index), plotCenterY(index) - 10, '#6db7ff', 14, 70);
      sfx.water();
      return true;
    },

    trowelAt(index) {
      const plot = state.plots[index];
      if (plot.weed) {
        plot.weed = false;
        state.compost += COMPOST_PER_WEED;
        state.weedsPulled += 1;
        plot.fertility = Math.min(100, plot.fertility + FERTILITY_COMPOST_GAIN);
        burst(state, plotCenterX(index), plotCenterY(index), '#7ec850', 12, 55);
        say(state, `Weed pulled — +${COMPOST_PER_WEED} compost, soil richer.`);
        sfx.weed();
        return true;
      }
      if (plot.stage === STAGE_WITHERED) {
        plot.crop = null;
        plot.stage = STAGE_EMPTY;
        plot.growth = 0;
        plot.ripeDays = 0;
        plot.fertility = Math.min(100, plot.fertility + 10);
        sfx.weed();
        return true;
      }
      if (plot.crop && plot.fertility < 100) {
        plot.fertility = Math.min(100, plot.fertility + FERTILITY_COMPOST_GAIN);
        state.compost = Math.max(0, state.compost - 1);
        say(state, 'Compost worked into the soil.');
        sfx.weed();
        return true;
      }
      say(state, 'Nothing to dig here.');
      return false;
    },

    handAt(index) {
      const plot = state.plots[index];
      if (plot.pest) {
        plot.pest = false;
        state.pestsShooed += 1;
        burst(state, plotCenterX(index), plotCenterY(index) - 20, '#ffd23f', 8, 60);
        say(state, 'Aphids shooed away!');
        sfx.pest();
        return true;
      }
      if (plot.stage === STAGE_RIPE) return this.harvestAt(index);
      if (plot.crop) { say(state, 'Not ripe yet — keep it watered.'); return false; }
      say(state, 'Empty bed. Pick a seed from the pouch and plant it.');
      return false;
    },

    harvestAt(index) {
      const plot = state.plots[index];
      if (plot.stage !== STAGE_RIPE) return false;
      const crop = cropById(plot.crop);
      if (state.comboTimer > 0) state.combo += 1;
      else state.combo = 1;
      state.comboTimer = COMBO_WINDOW_SECONDS;
      state.bestCombo = Math.max(state.bestCombo, state.combo);
      const value = harvestValue(state, plot);
      state.coins += value;
      state.coinsEarned += value;
      state.harvest[plot.crop] += 1;
      state.harvestValue += value;
      state.harvestedTotal += 1;
      plot.fertility = Math.max(0, plot.fertility - FERTILITY_PER_HARVEST_LOSS);
      plot.crop = null;
      plot.stage = STAGE_EMPTY;
      plot.growth = 0;
      plot.ripeDays = 0;
      const x = plotCenterX(index);
      const y = plotCenterY(index);
      burst(state, x, y - 10, crop.fruit, 16, 80);
      floatText(state, x, y - 30, `+${value}c${state.combo > 1 ? `  x${state.combo} combo!` : ''}`, '#ffd23f');
      if (state.combo >= 3) say(state, `Combo x${state.combo}! Harvest fast for bonus coins.`, 2);
      sfx.harvest(state.combo);
      return true;
    },

    /** Advance the clock: growth, combo decay, the day timer, particles. */
    update(dt) {
      if (state.screen !== 'play') return;
      state.dayTimer -= dt;
      if (state.comboTimer > 0) {
        state.comboTimer -= dt;
        if (state.comboTimer <= 0) state.combo = 0;
      }
      if (state.messageTimer > 0) state.messageTimer -= dt;
      for (const plot of state.plots) {
        const rate = growthRate(state, plot);
        if (rate > 0) {
          plot.growth = Math.min(1, plot.growth + rate * dt);
          plot.stage = plot.growth >= 1 ? STAGE_RIPE : 1 + Math.floor(plot.growth * 3);
        }
      }
      for (const particle of state.particles) {
        particle.ttl -= dt;
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.vy += 120 * dt;
      }
      state.particles = state.particles.filter((p) => p.ttl > 0);
      for (const floater of state.floaters) {
        floater.ttl -= dt;
        floater.y -= 28 * dt;
      }
      state.floaters = state.floaters.filter((f) => f.ttl > 0);
      if (state.dayTimer <= 0) this.endDay();
    },

    /** The day ends: soil dries, weeds and pests arrive, the season may turn. */
    endDay() {
      if (state.screen !== 'play') return;
      const log = [];
      for (const plot of state.plots) {
        plot.moisture = Math.max(0, plot.moisture - MOISTURE_DECAY_PER_DAY);
        plot.fertility = Math.min(100, plot.fertility + 5);
        if (plot.stage === STAGE_RIPE) {
          plot.ripeDays += 1;
          if (plot.ripeDays > WITHER_AFTER_RIPE_DAYS) {
            plot.stage = STAGE_WITHERED;
            log.push('a crop withered');
            sfx.wither();
          }
        }
      }
      // Overnight visitors: weeds on empty beds, aphids on growing crops.
      for (const plot of state.plots) {
        if (!plot.crop && !plot.weed && random() < WEED_CHANCE_PER_DAY) plot.weed = true;
        else if (plot.crop && plot.stage >= STAGE_GROWING && plot.stage < STAGE_RIPE && !plot.pest && random() < PEST_CHANCE_PER_DAY) plot.pest = true;
      }
      const wasSeason = seasonOf(state).name;
      if (state.dayInSeason >= DAYS_PER_SEASON) {
        state.dayInSeason = 1;
        state.seasonIndex += 1;
        if (state.seasonIndex >= SEASONS.length) {
          this.finishRun();
          return;
        }
        say(state, `${seasonOf(state).name} arrives — ${cropHint(seasonOf(state))}`, 4);
        sfx.season();
      } else {
        state.dayInSeason += 1;
      }
      state.dayTimer = DAY_LENGTH_SECONDS;
      state.dayLog.push({ day: dayNumber(state), note: log.join('; ') || 'quiet night' });
      if (wasSeason === seasonOf(state).name) sfx.dayEnd();
    },

    /** Winter's last day is done: rate the run and show the finale. */
    finishRun() {
      state.screen = 'end';
      state.seasonIndex = SEASONS.length - 1; // stay in winter for the finale frame
      state.dayInSeason = DAYS_PER_SEASON;
      const earned = state.coinsEarned;
      state.finalRating = earned >= 260 ? 3 : earned >= 170 ? 2 : earned >= 90 ? 1 : 0;
      sfx.season();
    },

    /** Test/staging helper: put one plot exactly where a shot needs it. */
    debugSetPlot(index, cropId, stage, moisture = 70, weed = false, pest = false) {
      const plot = state.plots[index];
      plot.crop = cropId;
      plot.stage = stage;
      plot.growth = stage === STAGE_RIPE ? 1 : stage === STAGE_EMPTY ? 0 : (stage - 1) / 3 + 0.1;
      plot.moisture = moisture;
      plot.weed = weed;
      plot.pest = pest;
      plot.ripeDays = 0;
      plot.fertility = stage === STAGE_RIPE ? 82 : 100;
    },
  };
  return api;
}

function cropHint(season) {
  const favoured = CROPS.find((crop) => crop.favSeason === season.id);
  return favoured ? `${favoured.name} grows fast now.` : 'Plant what you like.';
}

// Plot centres, shared by effects and by the test hook. The beds are a
// 2-by-2 block of 2-by-2 plots inside the garden area.
export function plotCenterX(index) {
  const col = index % 4;
  const bedX = 296 + Math.floor(col / 2) * 494;
  const xInBed = (col % 2) * 229;
  return bedX + 12 + xInBed + 102;
}

export function plotCenterY(index) {
  const row = Math.floor(index / 4);
  const bedY = 84 + Math.floor(row / 2) * 318;
  const yInBed = (row % 2) * 144;
  return bedY + 12 + yInBed + 66;
}

/** The rectangle of one plot, for hit-testing and drawing. */
export function plotRect(index) {
  const col = index % 4;
  const row = Math.floor(index / 4);
  const bedX = 296 + Math.floor(col / 2) * 494;
  const bedY = 84 + Math.floor(row / 2) * 318;
  const x = bedX + 12 + (col % 2) * 229;
  const y = bedY + 12 + (row % 2) * 144;
  return { x, y, w: 204, h: 132 };
}
