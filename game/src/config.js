// Moonpetal Rooftop: every number the garden runs on.
// One crop row here is one real choice in the game: fast and cheap against
// slow and precious, and each crop's favourite season pays extra.
export const VIEW = { width: 1280, height: 720 };

// The play field: a top bar, a left panel (calendar, seeds, harvest, tools)
// and the beds on the right. All coordinates are canvas pixels.
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 56 },
  panel: { x: 0, y: 56, w: 264, h: 664 },
  garden: { x: 280, y: 72, w: 984, h: 632 },
};

export const DAY_LENGTH_SECONDS = 75;
export const DAYS_PER_SEASON = 3;
export const COMBO_WINDOW_SECONDS = 6;

export const SEASONS = [
  { id: 'spring', name: 'Spring', short: 'SPR', color: '#7ec850', sky: '#bfe8a8', leaf: '#5da83c' },
  { id: 'summer', name: 'Summer', short: 'SUM', color: '#f2b234', sky: '#ffe9a8', leaf: '#2f9e44' },
  { id: 'autumn', name: 'Autumn', short: 'AUT', color: '#e07b39', sky: '#f6c89a', leaf: '#c96a1e' },
  { id: 'winter', name: 'Winter', short: 'WIN', color: '#7fb2e5', sky: '#d7e9f7', leaf: '#8fb8dd' },
];

// growthDays: days of watered growth from seed to ripe. value: coins a ripe
// harvest pays. favSeason: the season it grows 60% faster and pays 50% more.
// slowSeason: the season it grows 40% slower.
export const CROPS = [
  {
    id: 'cloudberry', name: 'Cloudberry', short: 'Cloudberry',
    seedCost: 3, growthDays: 2, value: 6,
    favSeason: 'spring', slowSeason: 'winter',
    sprout: '#8fd0ff', leaf: '#3f8f5f', fruit: '#eef6ff', fruitDark: '#bcd8f5',
    blurb: 'Fast and hardy. Two days, seed to basket.',
  },
  {
    id: 'sunspud', name: 'Sunspud', short: 'Sunspud',
    seedCost: 5, growthDays: 3, value: 11,
    favSeason: 'summer', slowSeason: 'winter',
    sprout: '#7ed957', leaf: '#2f7d32', fruit: '#ffd23f', fruitDark: '#e0a800',
    blurb: 'A little sun in a tuber. Loves summer.',
  },
  {
    id: 'emberpepper', name: 'Ember Pepper', short: 'Ember Pepper',
    seedCost: 8, growthDays: 4, value: 19,
    favSeason: 'autumn', slowSeason: 'spring',
    sprout: '#6abe30', leaf: '#1f6b2a', fruit: '#e8481f', fruitDark: '#a52a12',
    blurb: 'Slow fire. Worth the wait in autumn.',
  },
  {
    id: 'moonpetal', name: 'Moonpetal', short: 'Moonpetal',
    seedCost: 12, growthDays: 5, value: 32,
    favSeason: 'winter', slowSeason: 'summer',
    sprout: '#c9b8ff', leaf: '#5b4b8a', fruit: '#d9ccff', fruitDark: '#9d7bff',
    blurb: 'Blooms pale under winter moons. The prize crop.',
  },
];

export const STARTING_COINS = 30;
export const STARTING_SEEDS = { cloudberry: 4, sunspud: 3, emberpepper: 2, moonpetal: 1 };
export const COMPOST_PER_WEED = 1;
export const FERTILITY_PER_HARVEST_LOSS = 25;
export const FERTILITY_COMPOST_GAIN = 40;
export const MOISTURE_PER_WATERING = 55;
export const MOISTURE_DECAY_PER_DAY = 38;
export const MOISTURE_GROWTH_FLOOR = 25;
export const WITHER_AFTER_RIPE_DAYS = 1;

// Chance (0..1) per empty plot at each daybreak that a weed takes root, and
// per growing plot that aphids move in. Kept low: chores, not punishment.
export const WEED_CHANCE_PER_DAY = 0.16;
export const PEST_CHANCE_PER_DAY = 0.12;
