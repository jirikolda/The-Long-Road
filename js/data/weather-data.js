// Weather data. No logic here, see js/weather.js. Czech text; no names appear in it.
// Weather never follows the real calendar or real weather: each biome has its own table and the pick is hash(seed, block).
// Biome ids: 1 ford, 2 beach, 3 plains, 4 forest, 5 desert, 6 hills, 7 marsh, 8 mountain, 9 snow.

// speed: multiplier on the caravan's pace. mood: crew morale per day spent travelling in it (a clear day lifts it a little).
// note: one short line under the name in the badge (about 21 characters fit on a phone). icon: a glyph from js/icons.js. tint: a wash over the map (null = none), kept light so the map stays readable.
export const WEATHER = {
  clear:     { cs: 'Jasno',          icon: 'sun',    speed: 1,    mood: 1,    tint: null,                       note: 'Dobrý den na cestu.' },
  cloud:     { cs: 'Zataženo',       icon: 'cloud',  speed: 1,    mood: 0,    tint: 'rgba(40, 50, 70, 0.18)',   note: 'Šedé, ale klidné.' },
  rain:      { cs: 'Déšť',           icon: 'rain',   speed: 0.85, mood: -1,   tint: 'rgba(30, 50, 100, 0.26)',  note: 'Cesta je rozbahněná.' },
  storm:     { cs: 'Bouřka',         icon: 'storm',  speed: 0.5,  mood: -3,   tint: 'rgba(12, 16, 48, 0.42)',   note: 'Koně se plaší.' },
  fog:       { cs: 'Mlha',           icon: 'fog',    speed: 0.8,  mood: -1,   tint: 'rgba(220, 226, 236, 0.30)', note: 'Na krok není vidět.' },
  wind:      { cs: 'Vítr',           icon: 'wind',   speed: 0.9,  mood: -0.5, tint: null,                       note: 'Plachta se vzpírá.' },
  heat:      { cs: 'Vedro',          icon: 'sun',    speed: 0.85, mood: -1.5, tint: 'rgba(255, 170, 40, 0.16)', note: 'Slunce pálí.' },
  sandstorm: { cs: 'Písečná bouře',  icon: 'dust',   speed: 0.45, mood: -3,   tint: 'rgba(200, 140, 50, 0.40)', note: 'Písek bičuje vůz.' },
  snow:      { cs: 'Sněžení',        icon: 'snow',   speed: 0.75, mood: -0.5, tint: 'rgba(235, 240, 255, 0.20)', note: 'Sníh tlumí kroky.' },
  blizzard:  { cs: 'Vánice',         icon: 'snow',   speed: 0.4,  mood: -3,   tint: 'rgba(235, 240, 255, 0.42)', note: 'Nic není vidět.' },
  frost:     { cs: 'Mráz',           icon: 'snow',   speed: 0.9,  mood: -1.5, tint: 'rgba(170, 200, 255, 0.14)', note: 'Dech se mění v páru.' },
};

// Weather table per biome id: [weatherId, weight]. The biome under the caravan decides what the sky may do.
export const BIOME_WEATHER = {
  1: [['fog', 3], ['rain', 3], ['clear', 3], ['wind', 2], ['cloud', 2]],
  2: [['clear', 5], ['wind', 3], ['cloud', 2], ['fog', 1], ['rain', 1], ['storm', 0.5]],
  3: [['clear', 5], ['cloud', 4], ['rain', 3], ['wind', 2], ['fog', 1], ['storm', 1]],
  4: [['cloud', 4], ['rain', 4], ['fog', 3], ['clear', 3], ['storm', 1]],
  5: [['heat', 5], ['clear', 4], ['wind', 2], ['sandstorm', 2]],
  6: [['clear', 4], ['cloud', 3], ['wind', 3], ['rain', 3], ['fog', 2], ['storm', 1]],
  7: [['fog', 6], ['rain', 3], ['cloud', 3], ['clear', 1.5], ['storm', 0.5]],
  8: [['wind', 4], ['clear', 3], ['fog', 3], ['snow', 3], ['storm', 2], ['cloud', 2]],
  9: [['snow', 4], ['frost', 4], ['blizzard', 2.5], ['wind', 2], ['clear', 2]],
};
