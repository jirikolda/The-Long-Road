// Supplies data. No logic here, see js/supplies.js. Czech text; no names appear in it.
// Rates are "per day" of the road, DAY steps long (under 4 real hours, matching the pace in sim.js TUNING.BASE_SPEED).
// The simulation divides them by DAY on every travelling step.
// Biome ids: 0 deep water, 1 ford, 2 beach, 3 plains, 4 forest, 5 desert, 6 hills, 7 marsh, 8 mountain, 9 snow.
// Nothing here ends a run: an empty store only slows the caravan and sours the mood (ROADMAP rule 5, soft failure).

export const SUPPLY = {
  DAY: 22,
  LOW: 25,                 // below this a store counts as "low": the pace and the mood start to suffer, one journal line is written
  FOOD_PER_HEAD: 2.5,      // food eaten per person per day
  WATER_PER_HEAD: 2.0,     // water drunk per person per day
  COOK_SAVING: 0.05,       // fraction of the food saved per point of the best cook skill (0-5)
  FORAGE_NAV: [0.7, 0.1],  // foraging = table value * (first + second * best nav skill)
  REPAIR_BASE: 0.2,        // cart condition mended per day while travelling...
  REPAIR_PER_FIX: 0.2,     // ...plus this per point of the best fix skill
  // Morale lost per day at the very bottom of a store (scaled linearly from LOW down to 0).
  HUNGER_MORALE: 4,
  THIRST_MORALE: 6,
  CART_MORALE: 1.5,
  HEAL_EASE: 0.06,         // fraction of hardship morale loss removed per point of the best heal skill
  COMFORT_MORALE: 0.5,     // morale regained per day when food and water are both above COMFORT_AT...
  COMFORT_AT: 50,
  COMFORT_CAP: 70,         // ...and morale is below this
  WEARINESS: 1.5,          // morale lost per day above COMFORT_CAP: high spirits have to be kept up
  // Pace multipliers at an empty store (1 at LOW or more, linear below). The product never drops under SPEED_FLOOR.
  PACE_AT_ZERO: { food: 0.7, water: 0.6 },
  MORALE_PACE: [0.8, 50],  // pace at morale 0 and the morale from which it is 1
  SPEED_FLOOR: 0.3,
};

// Per biome id (index = biome).
export const FORAGE_FOOD = [0, 0.4, 1, 1.6, 2, 0.2, 1, 1, 0.5, 0.1]; // food found per day by a crew with nav 3
export const WATER_FIND  = [0, 30, 0.5, 2, 3.5, 0, 2.5, 12, 4, 6];                // water found per day (fords and marsh are generous)
export const THIRST      = [1, 1, 1, 1, 1, 1.8, 1, 1, 1, 0.9];             // multiplier on drinking
export const WEAR        = [0, 2, 0.6, 1, 1.4, 1.9, 2.4, 2.6, 3.5, 3]; // cart condition lost per day

// Per weather id (js/data/weather-data.js). All fields optional; thirst multiplies, the others add per day.
export const WEATHER_SUPPLY = {
  clear: {},
  cloud: {},
  rain: { water: 6, wear: 0.3 },
  storm: { water: 8, wear: 1 },
  fog: {},
  wind: { wear: 0.1 },
  heat: { thirst: 1.4 },
  sandstorm: { thirst: 1.3, wear: 1 },
  snow: { water: 3 },
  blizzard: { water: 3, wear: 1 },
  frost: { thirst: 0.8 },
};

// Short Czech lines for the notice and the journal (item 14 reads these too). Nouns do not decline here.
export const SUPPLY_LABEL = { food: 'Jídlo', water: 'Voda', morale: 'Nálada', cart: 'Vůz', coin: 'Mince' };
export const SUPPLY_NOTE = {
  low: {
    food: 'Dochází jídlo. Posádka sbírá, co cesta dá.',
    water: 'Dochází voda. Pomůže brod, bažina, déšť nebo nákup ve městě.',
    cart: 'Vůz skřípe a drolí se. Bude to chtít opravit.',
    morale: 'Nálada klesla. Lidé jdou mlčky.',
  },
  out: {
    food: 'Jídlo došlo. Karavana zpomaluje, ale jde dál.',
    water: 'Voda došla. Karavana se loudá, ale jde dál.',
  },
};
