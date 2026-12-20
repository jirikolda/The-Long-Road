// Town data. No logic here, see js/town.js. Czech text; town names are English and never decline,
// so they only appear in the nominative, after a noun ("město Hawkwood") or in a fixed phrase.
// Biome ids: 0 deep water, 1 ford, 2 beach, 3 plains, 4 forest, 5 desert, 6 hills, 7 marsh, 8 mountain, 9 snow.
// Prices are in coins per bundle; every number is a first guess for item 18 to tune.

export const TOWN = {
  DELAY_STEPS: 72,        // the caravan stands in a town this long (12 h); then the crew does its own errands and moves on
  CREW_MAX: 8,            // the caravan never grows past this
  BUNDLE: 20,             // units of food, water or cart condition per purchase or sale
  PRICE: { food: 5, water: 3, cart: 8 },       // coins per bundle in an average town, before the trade discount
  SELL_RATE: 0.5,         // what a bundle sells for, against the price (so buying and selling again never pays)
  TRADE_DISCOUNT: 0.04,   // price cut per point of the best trade skill (0-5), at most 20 %
  INN_PER_HEAD: 2,        // coins per person for a night at the inn
  CAMP_MORALE: 4,         // camping outside the walls: caravan morale and each person's
  INN_MORALE: 12,         // a night at the inn: caravan morale...
  INN_CREW_MORALE: 10,    // ...and each person's
  TRADE_BASE: 6,          // coins earned by trading goods from the cart, before wealth and skill
  TRADE_PER_SKILL: 0.2,   // +20 % per point of the best trade skill
  RECRUIT_BASE: 25,       // coins a recruit asks in an average town
  HEARD_RADIUS: 4,        // tiles revealed around a town the caravan has heard of
};

// How big a town is: decides wealth (trade income, prices) and how likely someone wants to join.
// `w` is the share of towns of this size; the three add up to 1.
export const SIZES = [
  { id: 'village', cs: 'Ves', w: 0.4, wealth: 0.8, price: 0.9, recruit: 0.25 },
  { id: 'town', cs: 'Městečko', w: 0.45, wealth: 1, price: 1, recruit: 0.5 },
  { id: 'city', cs: 'Město', w: 0.15, wealth: 1.4, price: 1.15, recruit: 0.85 },
];

// Price multipliers by the biome the town stands in (what is scarce there costs more).
export const PRICE_BIOME = {
  2: { water: 0.8 },
  3: { food: 0.85 },
  4: { food: 0.9 },
  5: { water: 1.8, food: 1.2 },
  6: { food: 1.05 },
  7: { water: 0.7, food: 1.1 },
  8: { food: 1.25 },
  9: { food: 1.4 },
};

// Czech labels. ITEM is a noun in the accusative singular for "Koupit X".
export const ITEM = {
  food: { cs: 'Jídlo', buy: 'Koupit jídlo', sell: 'Prodat jídlo' },
  water: { cs: 'Voda', buy: 'Koupit vodu', sell: 'Prodat vodu' },
  cart: { cs: 'Vůz', buy: 'Spravit vůz' },
};

export const ACTIONS = [
  { id: 'market', cs: 'Trh', sub: 'Koupit, prodat, obchodovat' },
  { id: 'rest', cs: 'Odpočinek', sub: 'Tábor u hradeb nebo hostinec' },
  { id: 'recruit', cs: 'Najmout člověka', sub: 'Někdo hledá společnost' },
  { id: 'rumour', cs: 'Poslechnout zvěsti', sub: 'V hospodě se vypráví' },
];

export const TOWN_TEXT = {
  arrive: 'Karavana dorazila do města',
  prompt: 'Co chcete v tomto městě podniknout?',
  leave: 'Vyrazit dál',
  back: 'Zpět',
  waiting: 'Posádka se postará sama za',
  soon: 'Posádka se pustí do práce každou chvíli.',
  noCoin: 'Nemáte dost mincí.',
  full: 'Zásoba je plná.',
  cartOk: 'Vůz je v pořádku.',
  none: 'Nic k prodeji.',
  trade: 'Obchodovat se zbožím z vozu',
  tradeDone: 'Dnes už se zboží prodalo.',
  camp: 'Tábor u hradeb',
  campSub: 'Zdarma. Pár hodin klidu.',
  campDone: 'Tábor už stojí.',
  inn: 'Hostinec',
  innDone: 'Hostinec už dal, co mohl.',
  recruitNone: 'Nikdo se k vám připojit nechce.',
  recruitFull: 'Vůz je plný, víc lidí se nevejde.',
  recruitDone: 'Tady už jste někoho najali.',
  rumourDone: 'Dnes už jste všechno vyslechli.',
  hire: 'Najmout',
  coins: 'mincí',
  crewDid: 'Posádka obstarala nákupy a vyrazila dál.',
};

// Rumours. {town} {dir} {km} {terrain} {dest} are filled in by js/town.js; town names stay in the nominative.
export const RUMOURS = {
  town: [
    'V hospodě se mluví o městě {town}. Prý leží {km} na {dir}. Cesta tam: {terrain}.',
    'Povozník vypráví o městě {town}: {km} na {dir}. Cestou prý uvidíte: {terrain}.',
    'Stará žena se zmiňuje o městě {town}. Ležet má {km} na {dir}. Cesta tam: {terrain}.',
  ],
  dest: [
    'Dlouhá cesta do města {dest} prý vede na {dir}. Do cíle zbývá asi {km}.',
    'Obchodník tvrdí, že město {dest} leží na {dir}. Zbývá asi {km}.',
  ],
  tale: {
    default: [
      'Hospodský mluví o dlouhé cestě: kdo jde pomalu, dojde dál.',
      'Dva povozníci se hádají, která cesta je kratší. Nakonec se dohodnou, že žádná.',
      'U sousedního stolu někdo tvrdí, že viděl na cestě bílou lišku.',
    ],
    2: ['Rybáři z pobřeží říkají, že voda dnes voní po dešti.'],
    3: ['Na pláni prý vítr nese hlasy z dálky.'],
    4: ['Dřevorubci hlásí, že les je dnes nezvykle tichý.'],
    5: ['Karavaníci z pouště radí: pijte dřív, než dostanete žízeň.'],
    6: ['Pastýři z kopců říkají, že mlha zítra vystoupá až ke stezkám.'],
    7: ['V bažině prý v noci svítí světla. Nikdo nechce říct, čí jsou.'],
  },
};

// Czech words for the eight directions (the same as the crossroads panel) and for the terrain list of a road.
export const COMPASS = ['východ', 'severovýchod', 'sever', 'severozápad', 'západ', 'jihozápad', 'jih', 'jihovýchod'];
