// Crew content. Data only, no logic. Names are English (they never decline); everything else is Czech.
// Gendered Czech forms are stored as [masculine, feminine] so event templates can agree with the character.

export const NAMES = {
  m: ['Bram', 'Osric', 'Piers', 'Ivo', 'Corin', 'Garth', 'Fenn', 'Odell', 'Ned', 'Hob', 'Alaric', 'Tobias', 'Wystan', 'Edric',
    'Rowan', 'Silas', 'Alden', 'Cadoc', 'Dunstan', 'Elric', 'Gawen', 'Jory', 'Kit', 'Leofric', 'Merrick', 'Perrin', 'Quill', 'Rufus',
    'Tam', 'Ulric', 'Wat', 'Yarrow'],
  f: ['Edda', 'Tamsin', 'Maud', 'Hilda', 'Wren', 'Lark', 'Isolde', 'Sable', 'Wynn', 'Bryony', 'Cecily', 'Dilys', 'Elspeth', 'Freya',
    'Gwen', 'Hester', 'Ione', 'Joan', 'Kestrel', 'Linnet', 'Morwen', 'Nell', 'Orla', 'Petra', 'Rosalind', 'Sorrel', 'Thea', 'Una',
    'Vesper', 'Willa', 'Ysolde', 'Zinnia'],
};

// skill: the skill a role is best at. Skills: nav (orientace), cook (vaření), fix (opravy), heal (léčení), trade (handl), guard (ochrana).
export const SKILLS = {
  nav: 'Navigace', cook: 'Vaření', fix: 'Opravy', heal: 'Léčení', trade: 'Obchod', guard: 'Ochrana',
};

export const ROLES = {
  scout: { cs: ['Průzkumník', 'Průzkumnice'], skill: 'nav' },
  cook: { cs: ['Kuchař', 'Kuchařka'], skill: 'cook' },
  wright: { cs: ['Kovář', 'Kovářka'], skill: 'fix' },
  healer: { cs: ['Léčitel', 'Léčitelka'], skill: 'heal' },
  trader: { cs: ['Handlíř', 'Handlířka'], skill: 'trade' },
  guard: { cs: ['Strážce', 'Strážkyně'], skill: 'guard' },
};

// Trait fields (all optional except id, group, cs, desc):
//   group  traits of one group are never combined on one person
//   direct how strongly the person votes for the road that looks shortest to the goal (1 = the old default)
//   hard   +: drawn to hard roads (desert, hills, marsh, mountain, snow), -: avoids them
//   like   per-biome taste, keyed by biome id (3 plains, 4 forest, 5 desert, 6 hills, 7 marsh, 8 mountain)
//   voice  how likely this person is the one who speaks up when the crew has to decide
//   morale offset to starting morale
//   tone   +1 warm, -1 sharp; decides whether two people get along
//   skill  skill modifiers
// Crew decisions use only traits (never morale or resources), so replaying a journey always picks the same roads.
const T = (id, group, cs, desc, props = {}) => ({ id, group, cs, desc, ...props });

export const TRAITS = [
  T('cautious', 'nerve', ['Opatrný', 'Opatrná'], 'Obchází nebezpečí, i když je cesta delší.', { hard: -1.5 }),
  T('bold', 'nerve', ['Smělý', 'Smělá'], 'Neváhá a rád zkouší těžší cestu.', { hard: 1.5, morale: 3 }),
  T('timid', 'nerve', ['Bojácný', 'Bojácná'], 'Lekne se každého stínu, ale bezpečné cesty najde.', { hard: -1, skill: { guard: -1 } }),
  T('hothead', 'nerve', ['Vznětlivý', 'Vznětlivá'], 'Rychle vybouchne a strhne k tomu i ostatní.', { hard: 1, voice: 1.5, tone: -1 }),
  T('cheerful', 'mood', ['Veselý', 'Veselá'], 'Písní a vtipem zvedá náladu celé výpravy.', { morale: 10, tone: 1 }),
  T('gloomy', 'mood', ['Zasmušilý', 'Zasmušilá'], 'Vidí věci černě, ale málokdy ho něco překvapí.', { morale: -10, tone: -1 }),
  T('calm', 'mood', ['Klidný', 'Klidná'], 'Nic ho nerozhází.', { morale: 5 }),
  T('modest', 'mood', ['Skromný', 'Skromná'], 'Spokojí se s málem.', { morale: 3 }),
  T('talkative', 'speech', ['Upovídaný', 'Upovídaná'], 'Mluví za dva a vždycky se ozve první.', { voice: 2, tone: 1 }),
  T('quiet', 'speech', ['Mlčenlivý', 'Mlčenlivá'], 'Říká jen to nejnutnější.', { voice: 0.5 }),
  T('distrustful', 'speech', ['Nedůvěřivý', 'Nedůvěřivá'], 'Každému nejdřív odpoví otázkou.', { voice: 1.2, tone: -1 }),
  T('handy', 'work', ['Zručný', 'Zručná'], 'Opraví vůz i botu.', { skill: { fix: 1 } }),
  T('clumsy', 'work', ['Nemotorný', 'Nemotorná'], 'Co vezme do ruky, to se rozbije.', { skill: { fix: -1 } }),
  T('lazy', 'work', ['Líný', 'Líná'], 'Nejradši by seděl u ohně.', { direct: -1, skill: { fix: -1 } }),
  T('hardworking', 'work', ['Pracovitý', 'Pracovitá'], 'Zastane práci za dva.', { direct: 0.5, skill: { fix: 1 } }),
  T('thrifty', 'purse', ['Spořivý', 'Spořivá'], 'Počítá každý groš.', { skill: { trade: 1 } }),
  T('generous', 'purse', ['Štědrý', 'Štědrá'], 'Rozdá poslední krajíc.', { tone: 1, skill: { trade: -1 } }),
  T('greedy', 'purse', ['Hamižný', 'Hamižná'], 'Nikdy nemá dost.', { tone: -1, skill: { trade: 1 } }),
  T('honest', 'purse', ['Poctivý', 'Poctivá'], 'Lhaní mu nejde ani při handlu.', { tone: 1 }),
  T('sharpeyed', 'senses', ['Bystrozraký', 'Bystrozraká'], 'Pozná cestu i v mlze.', { skill: { nav: 1 } }),
  T('strong', 'senses', ['Silný', 'Silná'], 'Unese, co jiní ani nezvednou.', { skill: { guard: 1 } }),
  T('compassionate', 'senses', ['Soucitný', 'Soucitná'], 'Všimne si, když někomu něco schází.', { tone: 1, skill: { heal: 1 } }),
  T('lucky', 'senses', ['Šťastlivý', 'Šťastlivá'], 'Zdá se, že mu štěstí přeje.', { voice: 1.2 }),
  T('stubborn', 'pace', ['Tvrdohlavý', 'Tvrdohlavá'], 'Jde za cílem a nedá si říct.', { direct: 1.5, voice: 1.5 }),
  T('ambitious', 'pace', ['Ctižádostivý', 'Ctižádostivá'], 'Chce dojít první a nejrychleji.', { direct: 1, voice: 1.3 }),
  T('homesick', 'pace', ['Stýskavý', 'Stýskavá'], 'Spěchá domů, ať je to kdekoli.', { direct: 1, morale: -5 }),
  T('wanderer', 'pace', ['Tulák', 'Tulačka'], 'Cesta je důležitější než cíl.', { direct: -1, hard: 0.5 }),
  T('curious', 'pace', ['Zvědavý', 'Zvědavá'], 'Sveden z cesty každou neznámou stezkou.', { direct: -0.5, hard: 0.5 }),
  T('forestfriend', 'land', ['Přítel lesa', 'Přítelkyně lesa'], 'Mezi stromy se cítí jako doma.', { like: { 4: 1.5 } }),
  T('plainsborn', 'land', ['Dítě pláně', 'Dítě pláně'], 'Má rád široký obzor.', { like: { 3: 1.5 } }),
  T('desertwise', 'land', ['Zocelený pouští', 'Zocelená pouští'], 'Písek a žár ho nezaskočí.', { like: { 5: 1.5 } }),
  T('marshwise', 'land', ['Znalec bažin', 'Znalkyně bažin'], 'Ví, kde je bažina pevná.', { like: { 7: 1.5 } }),
  T('highlander', 'land', ['Horal', 'Horalka'], 'Hory zná od dětství.', { like: { 6: 1, 8: 1.5 } }),
  T('superstitious', 'land', ['Pověrčivý', 'Pověrčivá'], 'Bažin a hor se straní a věří znamením.', { like: { 7: -1.5, 8: -1 }, hard: -0.5 }),
];
