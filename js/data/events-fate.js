// Long-term outcomes (roadmap 18.b): people who cannot go on, injuries, hunger and thirst, items and remembered choices.
// Field reference: js/events.js. Nobody dies: a `leave` effect only means the person cannot continue the journey.
// Follow-ups carry a high weight, because they compete with the whole deck and should come while the cause is remembered.
// Czech text; English names only in the nominative.

export const EVENTS_FATE = [
  // ---- Items: finding them ----
  {
    id: 'ft-letter-find', when: { lacks: 'letter', unflag: 'letter-done' }, weight: 3, once: true,
    cs: 'U cesty leží kožená brašna a v ní zapečetěný dopis. Na obálce stojí jen: předat v nejbližší osadě na pláních.',
    choices: [
      { cs: 'Vzít dopis s sebou', out: 'Dopis putuje do truhly na voze. Pečeť zůstala celá.', effect: { item: 'letter' }, pref: { honest: 3, compassionate: 2, curious: 1.5 } },
      { cs: 'Nechat brašnu ležet', out: 'Brašna zůstala u cesty. Cizí starosti nejsou vaše.', effect: { flag: 'letter-done' }, pref: { distrustful: 3, lazy: 2 } },
    ],
  },
  {
    id: 'ft-rope-find', when: { lacks: 'rope', biome: [3, 4, 6] }, weight: 2, cooldown: 1440,
    cs: 'Kupec s prázdnějícím vozem nabízí pevné lano. „Do hor bez něj nechoďte,“ říká.',
    choices: [
      { cs: 'Vyměnit lano za jídlo', out: 'Lano je stočené pod plachtou a jídla trochu ubylo.', effect: { item: 'rope', res: { food: -8 } }, pref: { cautious: 3, handy: 2, highlander: 2 } },
      { cs: 'Poděkovat a jít dál', out: 'Kupec pokrčil rameny a lano si nechal.', pref: { thrifty: 2.5, bold: 2 } },
    ],
  },
  {
    id: 'ft-herbs-find', when: { lacks: 'herbs', biome: [3, 4, 7] }, weight: 2, cooldown: 864,
    cs: '{who} {who|poznal|poznala} na mezi léčivé byliny. Nasbírat je ale potrvá.',
    choices: [
      { cs: 'Zdržet se a nasbírat je', out: 'Byliny se suší pod plachtou a voní na celý vůz.', effect: { item: 'herbs', res: { food: -3 } }, pref: { cautious: 2, compassionate: 2, curious: 2 } },
      { cs: 'Nezdržovat se', out: 'Byliny zůstaly na mezi.', pref: { ambitious: 2, lazy: 2, bold: 1.5 } },
    ],
  },
  {
    id: 'ft-dog-find', when: { lacks: 'dog', unflag: 'dog-gone' }, weight: 2, cooldown: 1440,
    cs: 'Hubený pes jde za vozem už od rána a drží se opodál. {who} mu {who|hodil|hodila} kůrku.',
    choices: [
      { cs: 'Přijmout ho do karavany', out: 'Pes si lehl pod vůz, jako by tam spal odjakživa.', effect: { item: 'dog', res: { food: -5, morale: 4 } }, pref: { compassionate: 3, cheerful: 2, generous: 2, thrifty: 0.4 } },
      { cs: 'Zahnat ho', out: 'Pes se zastavil a dlouho se za vozem díval.', effect: { res: { morale: -3 } }, pref: { thrifty: 3, distrustful: 2 } },
    ],
  },
  {
    id: 'ft-key-find', when: { lacks: 'key', unflag: 'chest-open', biome: [4, 6, 8] }, weight: 2, once: true,
    cs: 'Na větvi nad cestou visí na šňůrce starý klíč. {who} ho {who|sundal|sundala} a {who|potěžkal|potěžkala} v dlani.',
    effect: { item: 'key' },
  },

  // ---- Items: using them ----
  {
    id: 'ft-letter-give', when: { has: 'letter', biome: [3] }, weight: 8,
    cs: 'Před osamělým statkem sedí stará žena a ptá se, jestli pro ni nemáte zprávu. Dopis v truhle patří jí.',
    effect: { drop: 'letter', flag: 'letter-done', res: { coin: 20, food: 10, morale: 6 } },
  },
  {
    id: 'ft-rope-pass', when: { has: 'rope', biome: [8, 9] }, weight: 6, cooldown: 1440,
    cs: 'Stezka se zužuje nad srázem. Díky lanu jde vůz zajistit a přejít pomalu, krok za krokem.',
    effect: { res: { morale: 4 } },
  },
  {
    id: 'ft-herbs-use', when: { has: 'herbs', hurt: true }, weight: 10,
    cs: '{who} pořád trpí. V truhle jsou ale sušené byliny.',
    choices: [
      { cs: 'Uvařit odvar', out: 'Po dvou hrncích odvaru je zranění skoro pryč.', effect: { drop: 'herbs', heal: 'who' }, pref: { compassionate: 3, generous: 2, cautious: 1.5 } },
      { cs: 'Byliny si schovat', out: '{who} to nese statečně, ale pohled na truhlu neunikl nikomu.', effect: { crew: { who: { morale: -8 } } }, pref: { thrifty: 3, greedy: 2 } },
    ],
  },
  {
    id: 'ft-dog-guard', when: { has: 'dog' }, weight: 4, cooldown: 1440,
    cs: 'V noci začal pes vrčet do tmy. Než se kdo přiblížil k zásobám, celý tábor byl na nohou.',
    effect: { res: { morale: 3 } },
  },
  {
    id: 'ft-dog-water', when: { has: 'dog', res: { water: [0, 40] } }, weight: 8, cooldown: 864,
    cs: 'Pes najednou odběhl do houští a vrátil se s mokrými tlapami. Byla tam studánka.',
    effect: { res: { water: 30, morale: 2 } },
  },
  {
    id: 'ft-key-chest', when: { has: 'key', flag: 'chest-seen' }, weight: 10,
    cs: '{who} si {who|vzpomněl|vzpomněla} na zamčenou truhlu ve zřícenině. Klíč do zámku zapadl napoprvé.',
    effect: { drop: 'key', flag: 'chest-open', res: { coin: 35, morale: 6 } },
  },
  {
    id: 'ft-chest-see', when: { biome: [3, 4, 6], unflag: 'chest-seen' }, weight: 2, once: true,
    cs: 'Ve zřícenině u cesty stojí zamčená truhla. Vypáčit ji nejde bez námahy.',
    choices: [
      { cs: 'Zapamatovat si místo', out: 'Místo si všichni dobře prohlédli. Třeba se klíč najde.', effect: { flag: 'chest-seen' }, pref: { cautious: 2, curious: 3, honest: 2 } },
      { cs: 'Zkusit ji rozbít', out: 'Truhla vydržela, náprava u vozu méně.', effect: { res: { cart: -15 }, flag: 'chest-seen' }, pref: { hothead: 3, strong: 2.5, greedy: 2 } },
    ],
  },

  // ---- Remembered choices ----
  {
    id: 'ft-stranger', when: { unflag: 'stranger' }, weight: 3, once: true,
    cs: 'U cesty sedí poutník s prázdnou mošnou a žádá o kousek chleba.',
    choices: [
      { cs: 'Podělit se', out: 'Poutník poděkoval a slíbil, že nezapomene.', effect: { res: { food: -13 }, flag: 'stranger' }, pref: { generous: 3, compassionate: 3, thrifty: 0.3 } },
      { cs: 'Projít bez zastavení', out: 'Vůz projel kolem. Chvíli se nikomu nechtělo mluvit.', effect: { res: { morale: -4 } }, pref: { thrifty: 3, distrustful: 3, greedy: 2 } },
    ],
  },
  {
    id: 'ft-stranger-return', when: { flag: 'stranger', after: 7 }, weight: 6, once: true,
    cs: 'Vůz dohnal povoz tažený oslem. Na kozlíku sedí poutník, kterému jste dali chleba, a veze dárky: jídlo, vodu a pár mincí.',
    effect: { res: { food: 30, water: 20, coin: 15, morale: 6 } },
  },

  // ---- Injuries ----
  {
    id: 'ft-hurt-cliff', when: { biome: [6, 8] }, weight: 3, cooldown: 1440,
    cs: 'Zkratka přes skály by ušetřila půl dne dřiny. {who} už hledá, kudy nahoru.',
    choices: [
      { cs: 'Zkusit zkratku', out: 'Kámen se uvolnil a {who} si {who|pochroumal|pochroumala} nohu.', effect: { hurt: { who: 5 }, res: { morale: -4 } }, pref: { bold: 3, ambitious: 2, hothead: 2, cautious: 0.3 } },
      { cs: 'Zůstat na cestě', out: 'Šlo se déle, ale všichni došli po svých.', effect: { res: { food: -6, water: -5 } }, pref: { cautious: 3, calm: 2, timid: 2 } },
    ],
  },
  {
    id: 'ft-hurt-ford', when: { biome: [3, 4, 7], weather: ['rain', 'storm'] }, weight: 4, cooldown: 864,
    cs: 'Potok se po dešti rozvodnil. {who} {who|chtěl|chtěla} převést vůz hned.',
    choices: [
      { cs: 'Přebrodit hned', out: 'Proud {who|ho|ji} strhl na kameny. Vůz prošel, ale ruka bude dlouho bolet.', effect: { hurt: { who: 4 }, res: { cart: -8 } }, pref: { bold: 3, stubborn: 2, hothead: 2 } },
      { cs: 'Počkat, až voda opadne', out: 'Voda opadla a přešli jste suchou nohou. Zásoby mezitím ubyly.', effect: { res: { food: -10 } }, pref: { cautious: 3, calm: 2, lazy: 2 } },
    ],
  },
  {
    id: 'ft-hurt-fever', when: { weather: ['rain', 'frost', 'snow', 'blizzard', 'fog'] }, weight: 2, cooldown: 1440,
    cs: '{who} se od rána třese a tváře {who|mu|jí} hoří. Horečka.',
    effect: { hurt: { who: 4 } },
  },
  {
    id: 'ft-hurt-wheel', when: { res: { cart: [0, 45] } }, weight: 5, cooldown: 1440,
    cs: 'Prasklé kolo povolilo právě ve chvíli, kdy pod vozem ležel {who.role} {who}.',
    effect: { hurt: { who: 6 }, res: { cart: -8, morale: -6 } },
  },
  {
    id: 'ft-heal-healer', when: { skill: { heal: 4 }, unflag: 'healer-night' }, weight: 2, cooldown: 864,
    cs: '{who} {who|rozložil|rozložila} u ohně obvazy a masti a {who|prošel|prošla} jednoho po druhém.',
    effect: { heal: 'all', crew: { all: { morale: 3 } } },
  },
  {
    id: 'ft-hurt-stay', when: { hurt: true, biome: [3, 4] }, weight: 5, cooldown: 1440,
    cs: 'Na statku u cesty by se o zraněné postarali. {who} váhá, jestli má cenu jít dál.',
    choices: [
      { cs: 'Povzbudit a vzít s sebou', out: '{who} zůstává. Kus cesty pojede na voze.', effect: { res: { food: -6 }, crew: { who: { morale: 4 } } }, pref: { compassionate: 3, cheerful: 2, stubborn: 2 } },
      { cs: 'Rozloučit se v dobrém', out: '{who} už nemůže pokračovat a zůstává na statku se vším, co je k uzdravení potřeba.', effect: { leave: 'who', res: { morale: -7 } }, pref: { cautious: 2, thrifty: 2, calm: 1.5 } },
    ],
  },

  // ---- Fights ----
  {
    id: 'ft-brawl', when: { pair: { rel: [-2, -1] }, unflag: 'brawl' }, weight: 4,
    cs: '{who} a {who2} se do sebe pustili tak, že se převrhl kotlík. Ostatní je sotva odtrhli.',
    choices: [
      { cs: 'Posadit je k jednomu ohni', out: 'Seděli mlčky dlouho do noci. Smíření to není.', effect: { flag: 'brawl', res: { food: -5, morale: -3 } }, pref: { calm: 3, compassionate: 2 } },
      { cs: 'Poslat každého na jiný konec vozu', out: 'Je klid, ale takový, který dlouho nevydrží.', effect: { flag: 'brawl', crew: { all: { morale: -2 } }, rel: [['who', 'who2', -1]] }, pref: { cautious: 2, quiet: 2, lazy: 2 } },
    ],
  },
  {
    id: 'ft-brawl-end', when: { flag: 'brawl', same: true, after: 3 }, weight: 8, once: true,
    cs: '{who} a {who2} se pořád nesnášejí. {who2} si balí věci a říká, že takhle dál nepůjde.',
    choices: [
      { cs: 'Přemluvit k setrvání', out: 'Dlouhé povídání a slib lepšího dílu z kotlíku. {who2} zůstává.', effect: { res: { food: -10, morale: -4 }, rel: [['who', 'who2', 2]] }, pref: { compassionate: 3, honest: 2, talkative: 2 } },
      { cs: 'Nechat odejít', out: '{who2} už nepokračuje. Na rozcestí si podáte ruce a vůz jede dál.', effect: { leave: 'who2', res: { morale: -8 } }, pref: { hothead: 3, stubborn: 2, distrustful: 2 } },
    ],
  },

  // ---- Hunger, thirst, low spirits ----
  {
    id: 'ft-hunger-leave', when: { res: { food: [0, 15] } }, weight: 10, cooldown: 1440,
    cs: '{who} už několik dní skoro {who|nejedl|nejedla}. V dálce je vidět kouř z cizí vsi.',
    choices: [
      { cs: 'Vyměnit mince za chléb', out: 'Sedláci prodali pytel chleba. {who} jde dál s vámi.', effect: { res: { coin: -15, food: 25 } }, pref: { generous: 3, compassionate: 3, greedy: 0.3 } },
      { cs: 'Jít dál o hladu', out: '{who} dál nemůže a zůstává ve vsi. Hlad byl silnější.', effect: { leave: 'who', res: { morale: -11 } }, pref: { stubborn: 3, thrifty: 2, ambitious: 2 } },
    ],
  },
  {
    id: 'ft-thirst-leave', when: { res: { water: [0, 10] } }, weight: 10, cooldown: 1440,
    cs: 'Rty praskají a sudy zejí prázdnotou. Potkali jste karavanu, která míří zpátky k vodě. {who} se za ní dívá.',
    choices: [
      { cs: 'Koupit od nich vodu', out: 'Voda byla drahá, ale nikdo neodešel.', effect: { res: { coin: -12, water: 30 } }, pref: { generous: 2, cautious: 3 } },
      { cs: 'Vydržet do dalšího brodu', out: '{who} už nemůže dál a vrací se s cizí karavanou.', effect: { leave: 'who', res: { morale: -11 } }, pref: { stubborn: 3, bold: 2, thrifty: 2 } },
    ],
  },
  {
    id: 'ft-morale-leave', when: { res: { morale: [0, 30] } }, weight: 6, cooldown: 1440,
    cs: '{who} večer sedí stranou. „Nevím, jestli na tohle ještě mám,“ slyšíte.',
    choices: [
      { cs: 'Udělat slavnostní večeři', out: 'Po teplém jídle se svět zdál snesitelnější. {who} zůstává.', effect: { res: { food: -19, morale: 7 } }, pref: { generous: 3, cheerful: 2, compassionate: 2 } },
      { cs: 'Nechat to být', out: 'Ráno {who} {who|oznámil|oznámila}, že dál nepokračuje.', effect: { leave: 'who', res: { morale: -6 } }, pref: { quiet: 2, lazy: 3, distrustful: 2 } },
    ],
  },
  {
    id: 'ft-offer', when: { skill: { trade: 4 }, progress: [0.2, 0.8] }, weight: 2, once: true,
    cs: 'Bohatý kupec nabízí místo ve svém domě. {who} poslouchá pozorněji, než by bylo slušné.',
    choices: [
      { cs: 'Popřát hodně štěstí', out: '{who} zůstává u kupce a na rozloučenou nechává karavaně měšec.', effect: { leave: 'who', res: { coin: 40, morale: -4 } }, pref: { generous: 3, ambitious: 2, greedy: 2 } },
      { cs: 'Poprosit, ať zůstane', out: '{who} se chvíli {who|ošíval|ošívala}, ale nakonec {who|nastoupil|nastoupila} k vozu.', effect: { crew: { who: { morale: -6 } } }, pref: { stubborn: 2, honest: 2, talkative: 2 } },
    ],
  },
];
