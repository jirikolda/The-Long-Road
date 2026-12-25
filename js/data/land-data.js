// Land variety and milestones (item 20). Data only, no logic (see js/land.js). Czech text, no names, no gendered forms.
// Biome ids: 1 ford, 2 beach, 3 plains, 4 forest, 5 desert, 6 hills, 7 marsh, 8 mountain, 9 snow.

// What a road through this land costs or gives, shown at a fork. `order` lists them hardest first; only one is shown.
// The claims follow the numbers in sim.js (BIOME_SPEED) and data/supplies-data.js: keep them in step.
export const ROAD_HINTS = {
  order: [9, 8, 5, 7, 6, 1, 4],
  cs: {
    1: 'Brod: pomalu, ale vody je dost.',
    4: 'Les: cestou je dost jídla.',
    5: 'Poušť: velká žízeň a skoro žádná voda.',
    6: 'Kopce: pomaleji a vůz trpí.',
    7: 'Bažina: pomalu, vůz trpí, vody je dost.',
    8: 'Hory: velmi pomalu, vůz se rychle ničí.',
    9: 'Sníh: nejpomalejší cesta, jídla je málo.',
  },
  MIN_TILES: 2, // a land must cover at least this many of the visible tiles to be mentioned
};

// Milestones, each at most once per journey. One of:
//   enter: biome, after `steps` travelling steps there (the first real taste of a new land)
//   cross: biome, after `steps` travelling steps there in total (the hard stretch is behind you)
//   progress: 0..1 share of the way, fired only when the caravan passes it
// morale: added to the caravan's mood. icon: a key of LINE_ICONS (data/visit-data.js).
export const MILESTONES = [
  { id: 'enter-desert', enter: 5, steps: 1, icon: 'biome', cs: 'Poprvé v poušti. Písek je všude a na vodu se teď bude myslet pořád.' },
  { id: 'enter-hills', enter: 6, steps: 1, icon: 'biome', cs: 'Začínají kopce. Vůz sténá do každého svahu a všichni jdou pěšky vedle něj.' },
  { id: 'enter-marsh', enter: 7, steps: 1, icon: 'biome', cs: 'Poprvé v bažinách. Kola se boří a vzduch bzučí komáry.' },
  { id: 'enter-mountain', enter: 8, steps: 1, icon: 'biome', cs: 'Poprvé v horách. Cesta se klikatí nad srázy a mluví se jen potichu.' },
  { id: 'enter-snow', enter: 9, steps: 1, icon: 'biome', cs: 'Poprvé na sněhu. Od úst jde pára a stopy za vozem rychle mizí.' },

  { id: 'cross-desert', cross: 5, steps: 64, morale: 8, icon: 'biome', cs: 'Milník: čtyřicet kilometrů pouště za vámi. Posádka se naučila šetřit každý doušek.' },
  { id: 'cross-hills', cross: 6, steps: 86, morale: 6, icon: 'biome', cs: 'Milník: padesát kilometrů v kopcích. Nohy už si zvykly a tempo se srovnalo.' },
  { id: 'cross-marsh', cross: 7, steps: 32, morale: 8, icon: 'biome', cs: 'Milník: bažiny nedostaly ani jedno kolo. Večer se u ohně slaví.' },
  { id: 'cross-mountain', cross: 8, steps: 22, morale: 10, icon: 'biome', cs: 'Milník: nejhorší hory jsou za vámi a vůz drží pohromadě. Ten výhled stál za to.' },
  { id: 'cross-snow', cross: 9, steps: 14, morale: 10, icon: 'biome', cs: 'Milník: sníh je zvládnutý. Prsty rozmrzají a nálada s nimi.' },

  { id: 'quarter', progress: 0.25, morale: 4, icon: 'end', cs: 'Milník: čtvrtina cesty je za vámi.' },
  { id: 'half', progress: 0.5, morale: 8, icon: 'end', cs: 'Milník: polovina cesty. Od teď je do cíle blíž než na začátek.' },
  { id: 'three-quarters', progress: 0.75, morale: 6, icon: 'end', cs: 'Milník: tři čtvrtiny cesty. O cíli se začíná mluvit nahlas.' },
];
