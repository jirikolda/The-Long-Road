// Endings, trophy shelf and inheritance (item 19). Data only (logic: js/ending.js, js/legacy.js).
// Czech text. Names only in the nominative, after a colon; no gendered forms for people.

// First title whose test passes wins. lost: people who did not finish. morale: the caravan's mood on arrival.
export const TITLES = [
  { id: 'together', minLost: 0, maxLost: 0, minMorale: 60, cs: 'Všichni spolu', text: 'Do poslední míle drželi pohromadě a do brány vešli se zpěvem.' },
  { id: 'all', minLost: 0, maxLost: 0, cs: 'Nikdo nechybí', text: 'Cesta dala všem zabrat, ale u brány stojí stejná parta, jen o hodně tišší.' },
  { id: 'one-less', minLost: 1, maxLost: 1, cs: 'Jedno místo u ohně', text: 'Karavana je v cíli. Jedno místo u ohně ale zůstalo prázdné.' },
  { id: 'hard', minLost: 2, cs: 'Těžce vykoupený cíl', text: 'Došlo se. Cena za to byla vysoká a nikdo na ni hned tak nezapomene.' },
];

export const ENDING_TEXT = {
  here: 'V cíli stojí: {names}.',
  missing: 'Chybí: {names}.',
  days: 'Cesta z města {from} do města {to} trvala dní: {days}.',
  marks: 'Milníků za sebou: {n}.',
  empty: 'Na voze není jediný suvenýr, jen prach ze všech cest.',
  heading: 'Co si vezmete na další cestu?',
  note: 'Jedna věc, natrvalo. Další cesta povede novou krajinou.',
  go: 'Vyrazit do nové krajiny',
  shelfTitle: 'Polička trofejí',
  shelfEmpty: 'Polička je zatím prázdná. Dovez karavanu do cíle.',
  shelfDays: 'dní: {days}',
  veteran: 'Zkušenost z minulé cesty.',
  trophy: 'Trofej',
  close: 'Zavřít',
  route: 'Cesta: {from} → {to}',
  seed: 'Klíč světa',
  items: 'Suvenýry',
  chronicle: 'Kronika cesty',
  numbers: 'Cesta v číslech',
  day: 'Den {day}: {text}',
};

// Rows of the trophy popup, by key of the ending's stats. Label first, so no plural forms are needed.
export const STAT_LABELS = {
  marks: 'Milníky',
  towns: 'Navštívená města',
  own: 'Vaše rozhodnutí',
  crew: 'Rozhodnutí posádky',
  morale: 'Nálada v cíli',
  coin: 'Mince v cíli',
  foodLow: 'Kolikrát docházelo jídlo',
  waterLow: 'Kolikrát docházela voda',
  foodOut: 'Kolikrát jídlo došlo úplně',
  waterOut: 'Kolikrát voda došla úplně',
  foodDry: 'Dny na cestě bez jídla',
  waterDry: 'Dny na cestě bez vody',
  hurts: 'Zranění',
  lefts: 'Odchody z karavany',
};

// Chronicle lines. Supplies: only the first time, by type and store. People: every time, the name after a colon.
export const CHRON_TEXT = {
  low: { food: 'poprvé málo jídla', water: 'poprvé málo vody', cart: 'vůz poprvé vážně poškozený', morale: 'nálada poprvé hodně klesla' },
  out: { food: 'poprvé došlo jídlo', water: 'poprvé došla voda' },
  left: 'odchod z karavany: {name}',
  hurt: 'zranění: {name}',
};

// What each keepsake means on arrival.
export const ITEM_EPILOGUE = {
  letter: 'Zapečetěný dopis dojel až sem. Snad se adresát ještě najde.',
  rope: 'Pevné lano visí na voze, odřené z každého srázu.',
  herbs: 'Sušené byliny voní z truhly ještě v cíli.',
  key: 'Starý klíč stále nenašel svůj zámek.',
  dog: 'Toulavý pes vběhl do brány jako první. Už není toulavý.',
};
export const FLAG_EPILOGUE = { 'chest-open': 'Truhla u cesty vydala, co schovávala.' };

export const HEIR_TEXT = {
  crew: '{name} jde s vámi znovu',
  crewSub: '{role}, se všemi vlastnostmi a dovednostmi',
  item: 'Vzít s sebou: {item}',
  coin: 'Měšec s úsporami',
  coinSub: 'Mince navíc do začátku: {n}',
};
export const HEIR_COIN = { MIN: 20, MAX: 60 };
