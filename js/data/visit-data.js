// Visit screen data (item 14). No logic here, see js/visit.js and js/scene.js. Czech text; names appear only in the nominative.
// Time of day is derived from the in-game step, never from the device clock: one step is 10 minutes, so 6 steps are one in-game hour.
// Biome ids: 0 deep water, 1 ford, 2 beach, 3 plains, 4 forest, 5 desert, 6 hills, 7 marsh, 8 mountain, 9 snow.

export const VISIT = {
  START_HOUR: 7,         // the journey begins at seven in the morning
  AWAY_STEPS: 36,        // the visit screen opens by itself after this many steps away (6 h), or whenever a decision waits
  DIGEST_MAX: 4,         // lines shown on the visit screen; the rest is in the journal
  JOURNAL_DAYS: 30,      // the journal sheet draws at most this many day headings (it keeps 300 records anyway)
};

// from: first hour of the phase (0-24). sky: [top, bottom] colours of the sky. sun: where the light comes from. night: draws stars and the moon.
export const PHASES = [
  { id: 'night',     cs: 'Noc',        from: 21, sky: ['#070b1e', '#1c2448'], night: true },
  { id: 'dawn',      cs: 'Svítání',    from: 5,  sky: ['#4a4a82', '#f0a272'] },
  { id: 'morning',   cs: 'Ráno',       from: 7,  sky: ['#6f9fd0', '#bcd8ea'] },
  { id: 'noon',      cs: 'Poledne',    from: 11, sky: ['#4f93dc', '#9fcdf0'] },
  { id: 'afternoon', cs: 'Odpoledne',  from: 15, sky: ['#6a9ad2', '#e6d4a0'] },
  { id: 'dusk',      cs: 'Soumrak',    from: 18, sky: ['#3a3468', '#e07a52'] },
];

// How the world looks in each biome: ground [light, dark], the far row (hills, dunes, peaks) colour and what stands in it.
// far: 'sprite' draws SPR[name] along the horizon, 'dunes' / 'rolls' / 'sea' are plain shapes.
export const LOOK = {
  1: { ground: ['#6d8e4a', '#536d3f'], far: '#4f7a4a', shape: 'rolls', river: true, props: ['reed'] },
  2: { ground: ['#eeb45e', '#d49c4a'], far: '#3f78b8', shape: 'sea', props: [] },
  3: { ground: ['#75844b', '#5f7240'], far: '#5f9448', shape: 'rolls', props: ['tree'] },
  4: { ground: ['#41593f', '#324a48'], far: '#2a5530', shape: 'sprite', sprite: 'tree', props: ['tree'] },
  5: { ground: ['#eeb45e', '#d6a050'], far: '#c8a258', shape: 'dunes', props: ['cactus'] },
  6: { ground: ['#74894c', '#5f7240'], far: '#6f9448', shape: 'sprite', sprite: 'hill', props: [] },
  7: { ground: ['#4f6645', '#38574e'], far: '#44603c', shape: 'rolls', pools: true, props: ['reed'] },
  8: { ground: ['#5f6978', '#4c5664'], far: '#6e685e', shape: 'sprite', sprite: 'mountain', props: [] },
  9: { ground: ['#f2f6f8', '#cfdbe0'], far: '#a9b9c9', shape: 'sprite', sprite: 'snow', props: [] },
};

export const ROAD_COLOR = ['#b48c58', '#8e6c44'];

// The painted art (assets/scene/*.png, made by tools/convert-scene-assets.py). Sizes are read from the images themselves.
// Ground and road colours above were sampled from the art's bottom rows, so the code-drawn ground meets the painted horizon.
export const ART = {
  SKY_ORDER: ['dawn', 'morning', 'noon', 'afternoon', 'dusk', 'night'], // strips in sky.png, top to bottom
  BIOME_COUNT: 9,                                                       // strips in biomes.png: biome ids 1..9, top to bottom
  WAGON_COLS: 6,                                                        // wagon.png columns: 2 idle poses, 4 walk; rows: lantern off, lantern lit
  WAGON_IDLE: [0, 0, 0, 0, 0, 1, 1, 0], // idle loop (column per tick): mostly still, a short nod now and then
  WAGON_WALK: [2, 3, 4, 5],
  TICK_MS: 140,                                                         // one animation frame
  ENTER_MS: 1800,                                                       // the wagon rolls in when the visit opens
  LANTERN_PHASES: ['dusk', 'night', 'dawn'],                            // phases that show the lit frame
};

// Czech names for the scene caption and the screen reader label.
export const VISIT_TEXT = {
  button: 'Návštěva',
  toMap: 'Na mapu',
  heading: 'Od poslední návštěvy',
  headingFirst: 'Z cesty',
  quiet: 'Zatím klid. Kola vrzají, cesta ubíhá.',
  surprise: 'Překvapení',
  fullJournal: 'Celý deník',
  moreLines: 'a další v deníku',
  calmTitle: 'Klidná cesta',
  calm: 'Posádka se postará o všechno, co přijde. Vrať se, až budeš chtít.',
  calmEnd: 'Cesta skončila. Děkuji, že jste šli s námi.',
  gained: 'Od poslední návštěvy',
  roadAt: 'Na cestě',
  inTown: 'Ve městě',
  atFork: 'Na křižovatce',
  waiting: 'Čeká na rozhodnutí',
  arrived: 'V cíli',
  sceneOf: 'Scéna',
  caravanOn: 'Karavana',
  journalEmpty: 'Deník se teprve začne psát. Najdeš v něm, co se na cestě přihodilo a jak se posádka rozhodla.',
  day: 'Den',
  you: 'Rozhodli jste',
};

// Journal lines for town actions: [by the player, by the crew]. Plural "jste" keeps the player's form free of gender.
export const TACT_TEXT = {
  'buy:food':   ['Koupili jste jídlo.', 'Posádka koupila jídlo.'],
  'buy:water':  ['Koupili jste vodu.', 'Posádka koupila vodu.'],
  'buy:cart':   ['Nechali jste spravit vůz.', 'Posádka nechala spravit vůz.'],
  'sell:food':  ['Prodali jste jídlo.', 'Posádka prodala jídlo.'],
  'sell:water': ['Prodali jste vodu.', 'Posádka prodala vodu.'],
  trade:        ['Prodali jste zboží z vozu.', 'Posádka prodala zboží z vozu.'],
  camp:         ['Rozbili jste tábor u hradeb.', 'Posádka rozbila tábor u hradeb.'],
  inn:          ['Přenocovali jste v hostinci.', 'Posádka přenocovala v hostinci.'],
  recruit:      ['Najali jste nového člověka.', 'Posádka najala nového člověka.'],
  rumour:       ['Poslechli jste zvěsti v hospodě.', 'Posádka poslechla zvěsti v hospodě.'],
};

// Fixed journal lines. {town} is a town name in the nominative, after a colon or a noun.
export const LINE_TEXT = {
  town: 'Karavana dorazila do města {town}.',
  end: 'Karavana dorazila do cíle: {town}.',
  fork: 'Karavana dorazila na křižovatku.',
  turn: 'Cesta skončila slepou uličkou, karavana se vrací.',
  leftByCrew: 'Posádka vyrazila z města dál.',
  roadByCrew: 'Posádka sama zvolila cestu a vyrazila.',
  crewDecided: 'Posádka rozhodla sama: ',
  left: '{name} už nepokračuje v cestě.',
  hurt: 'Zranění: {name}. Nějaký čas nebude moct pomáhat.',
  well: '{name} je zase v pořádku.',
};

// Journal line icons: the sprite in icons/ui and its spoken label. Events pick 'crew' or 'biome' themselves.
export const LINE_ICONS = {
  crew:  { img: 'crew', cs: 'Posádka' },
  biome: { img: 'globe', cs: 'Krajina' },
  town:  { img: 'town', cs: 'Město' },
  road:  { img: 'signpost', cs: 'Křižovatka' },
  supply: { img: 'wagon', cs: 'Zásoby' },
  end:   { img: 'route', cs: 'Cíl' },
};
export const ICON_OF = { town: 'town', act: 'town', road: 'road', low: 'supply', out: 'supply', end: 'end', left: 'crew', hurt: 'crew', well: 'crew' };

// Journal line kinds: how important a line is when the digest picks the day's surprise (higher wins), and its marker colour.
export const KIND = {
  event: { rank: 5, color: '#ffc83d' },
  mark:  { rank: 5.2, color: '#7fd6a0' },
  end:   { rank: 6, color: '#ffc83d' },
  town:  { rank: 4, color: '#c24b32' },
  low:   { rank: 3, color: '#ff8a5c' },
  out:   { rank: 3, color: '#ff5c5c' },
  left:  { rank: 5.5, color: '#ff5c5c' },
  hurt:  { rank: 3, color: '#ff8a5c' },
  well:  { rank: 2, color: '#a3a9c4' },
  act:   { rank: 1, color: '#a3a9c4' },
  road:  { rank: 1, color: '#a3a9c4' },
};
