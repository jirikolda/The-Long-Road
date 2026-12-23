// Event deck, part 2: the land and the sky. Events driven by biome (ids: 1 ford, 2 beach, 3 plains, 4 forest, 5 desert,
// 6 hills, 7 marsh, 8 mountain, 9 snow) and by in-game weather. Data only, no logic. Field reference: the header of js/events.js.
// Czech text, English names only in the nominative. Two people in one sentence use the present tense (no gendered past form).

export const EVENTS_WORLD = [
  // ---- Plains ----
  {
    id: 'plains-wind-grass',
    cs: 'Vítr se prohání trávou ve dlouhých vlnách, až to vypadá, že se pláň hýbe. Tažní koně jdou lehčeji a vozka si začal broukat.',
    when: { biome: [3] },
    cooldown: 288,
    effect: { res: { morale: 1 } },
  },
  {
    id: 'plains-lone-tree',
    cs: 'Uprostřed pláně stojí osamělý strom s větvemi rozloženými jako střecha. {who} se na něj dívá, jako by byl poslední na světě.',
    when: { biome: [3] },
    cooldown: 432,
    choices: [
      {
        cs: 'Odpočinout si ve stínu',
        out: 'Chvíli se leželo v trávě a koukalo do větví. Když jste vyrazili, šlo se líp.',
        effect: { res: { food: -3, morale: 4 } },
        pref: { lazy: 3, calm: 2, cheerful: 1.5, ambitious: 0.4 },
      },
      {
        cs: 'Pokračovat bez zastavení',
        out: 'Strom zůstal za vámi a za chvíli byl jen tečkou na obzoru.',
        pref: { ambitious: 2.5, stubborn: 2, homesick: 2, lazy: 0.4 },
      },
    ],
  },
  {
    id: 'plains-shepherd',
    cs: 'Pastýř se stádem koz vás zastavil u cesty. Nabízí čerstvý sýr a mléko za pár mincí.',
    when: { biome: [3], res: { coin: [4, 100000] } },
    weight: 0.8,
    cooldown: 432,
    choices: [
      {
        cs: 'Koupit sýr a mléko za 4 mince',
        out: 'Sýr byl slaný a mléko ještě teplé. Pastýř vám na cestu přidal hrst oříšků.',
        effect: { res: { coin: -4, food: 8, morale: 1 } },
        pref: { generous: 2, cheerful: 1.5, curious: 1.5, thrifty: 0.4, greedy: 0.5 },
      },
      {
        cs: 'Poděkovat a jet dál',
        out: 'Pastýř pokrčil rameny a pohnal kozy zpět do trávy.',
        pref: { thrifty: 3, distrustful: 2, stubborn: 1.5 },
      },
    ],
  },
  {
    id: 'plains-wolves-far',
    cs: 'Za soumraku se z dálky ozývá vlčí vytí. Zní daleko, ale {who} {who|se přesto několikrát ohlédl|se přesto několikrát ohlédla}.',
    when: { biome: [3, 6] },
    cooldown: 432,
    choices: [
      {
        cs: 'Střídat se celou noc na hlídce',
        out: 'Nikdo si moc nepospal, ale vlci se k vozu nepřiblížili ani na dohled.',
        effect: { res: { morale: -4 } },
        pref: { cautious: 3, timid: 2.5, strong: 1.5, lazy: 0.4 },
      },
      {
        cs: 'Zhasnout oheň a spát',
        out: 'Ráno byly u vozu stopy a chyběl jeden pytel s mukou.',
        effect: { res: { food: -8 } },
        pref: { bold: 2, calm: 2, lazy: 3, quiet: 1.2, timid: 0.2 },
      },
    ],
  },
  {
    id: 'plains-wildflowers',
    cs: 'Pláň je plná divokých květů, žlutých, fialových a bílých. Děti ze statků u cesty vám je mávají na pozdrav.',
    when: { biome: [3], progress: [0, 0.6] },
    cooldown: 432,
    effect: { res: { morale: 2 } },
  },
  {
    id: 'plains-burnt-wagon',
    cs: 'U cesty leží shořelý vůz. Obruče jsou zčernalé, plachta je pryč a v popelu se cosi lesklo.',
    when: { biome: [3, 6] },
    weight: 0.7,
    cooldown: 576,
    choices: [
      {
        cs: 'Prohrabat se popelem',
        out: 'Našlo se pár zčernalých mincí a rezavý hřebík. Nálada klesla, vůz po vás nikdo nechtěl.',
        effect: { res: { coin: 6, morale: -4 } },
        pref: { greedy: 3, curious: 2, thrifty: 1.5, honest: 0.6, superstitious: 0.2, compassionate: 0.5 },
      },
      {
        cs: 'Projet mlčky',
        out: 'Nikdo neřekl ani slovo, dokud vůz nezmizel za kopcem.',
        effect: { res: { morale: 1 } },
        pref: { superstitious: 3, compassionate: 2, honest: 2, quiet: 1.5 },
      },
    ],
  },

  // ---- Forest ----
  {
    id: 'forest-berries',
    cs: 'Podél cesty rostou ostružiny a maliny, tmavé a těžké. {who} {who|natáhl|natáhla} ruku a už se nedalo odolat.',
    when: { biome: [4] },
    cooldown: 432,
    choices: [
      {
        cs: 'Zastavit a nasbírat plné košíky',
        out: 'Sbíralo se do poledne. Prsty byly rudé, košíky plné a žízeň se vrátila dvojnásobná.',
        effect: { res: { food: 10, water: -5, morale: 1 } },
        pref: { hardworking: 2, cheerful: 1.5, forestfriend: 2, thrifty: 1.5, ambitious: 0.5 },
      },
      {
        cs: 'Natrhat si do hrsti a jít dál',
        out: 'Každý si šel s hrstí bobulí v ruce. Nic víc se nestihlo.',
        effect: { res: { food: 2 } },
        pref: { ambitious: 2, stubborn: 1.5, cautious: 1.2 },
      },
    ],
  },
  {
    id: 'forest-fallen-tree',
    cs: 'Přes cestu leží vyvrácený strom, silný jako dva muži. Objet ho znamená prodrat se hustým podrostem.',
    when: { biome: [4] },
    cooldown: 288,
    choices: [
      {
        cs: 'Rozřezat ho a odtáhnout',
        out: 'Pila se zadrhla dvakrát a pár kousků kmene ztloukl o vůz, ale cesta je volná.',
        effect: { res: { cart: -5, morale: -3 } },
        pref: { strong: 3, hardworking: 2, handy: 1.5, hothead: 1.5, lazy: 0.3 },
      },
      {
        cs: 'Objet ho oklikou',
        out: 'Podrost škrábal vůz po bocích a objížďka zabrala půl dne.',
        effect: { res: { food: -6 } },
        pref: { lazy: 2.5, cautious: 2, calm: 1.5, wanderer: 1.5, forestfriend: 1.5 },
      },
    ],
  },
  {
    id: 'forest-owl',
    cs: 'Celou noc houkala sova, vždycky na stejném místě. {who} tvrdí, že to je znamení. Ráno z toho nikdo nemá dobrý pocit.',
    when: { biome: [4], trait: 'superstitious' },
    cooldown: 576,
    effect: { crew: { who: { morale: -6 }, all: { morale: -1 } } },
  },
  {
    id: 'forest-mushrooms',
    cs: '{who.role} {who} {who|poznal|poznala} v mechu pod smrky houby, které by jiný nechal stát. Večer byla polévka, jaká se jen tak nevaří.',
    when: { biome: [4], skill: { cook: 3 } },
    cooldown: 432,
    effect: { res: { food: 8, morale: 2 } },
  },
  {
    id: 'forest-hermit',
    cs: 'Z chaloupky u cesty vyšel poustevník. Zve vás dál na polévku a nocleh, ale prý by uvítal pár mincí na sůl.',
    when: { biome: [4], res: { coin: [3, 100000] } },
    weight: 0.8,
    cooldown: 576,
    choices: [
      {
        cs: 'Přijmout a zaplatit 3 mince',
        out: 'Polévka byla hustá, pelechy suché. Poustevník je ráno vyprovodil a dlouho mával.',
        effect: { res: { coin: -3, food: 4, morale: 4 } },
        pref: { generous: 2, calm: 2, compassionate: 2, curious: 1.5, thrifty: 0.4 },
      },
      {
        cs: 'Poděkovat a spát u vozu',
        out: 'Poustevník kývl a zavřel dveře. Noc byla studená, ale všechno zůstalo na svém místě.',
        pref: { distrustful: 3, thrifty: 2, cautious: 1.5, stubborn: 1.5 },
      },
    ],
  },
  {
    id: 'forest-poachers',
    cs: 'Za křovím se mihlo světlo táborového ohně. Sedí tam pytláci a opékají zajíce. Nikdo se ani neohlédl, když jste se přiblížili.',
    when: { biome: [4] },
    weight: 0.7,
    cooldown: 576,
    choices: [
      {
        cs: 'Obejít je potichu',
        out: 'Šlo se po špičkách. Pytláci vás nejspíš slyšeli, ale nechali vás být.',
        effect: { res: { morale: -3 } },
        pref: { cautious: 3, timid: 3, honest: 1.5, quiet: 1.5 },
      },
      {
        cs: 'Přisednout k ohni a dát 4 mince za zajíce',
        out: 'Pytláci byli nesmírně zdvořilí. Zajíc byl křupavý a příběhy ještě křupavější.',
        effect: { res: { coin: -4, food: 6, morale: 2 } },
        pref: { bold: 2, talkative: 2.5, curious: 2, greedy: 0.8, distrustful: 0.3 },
      },
    ],
  },

  // ---- Desert ----
  {
    id: 'desert-mirage',
    cs: 'Na obzoru se leskne jezero. Voda, palmy, stín. {who} {who|ukázal|ukázala} směrem k němu a zvolna se vytrácí z hlasu: „Počkejte, ono se to hýbe.“',
    when: { biome: [5] },
    cooldown: 432,
    choices: [
      {
        cs: 'Zamířit k jezeru',
        out: 'Čím blíž, tím dál. Za hodinu zbyl jen horký písek a ztracený čas.',
        effect: { res: { water: -10, morale: -7 } },
        pref: { curious: 2, hothead: 2.5, bold: 1.5, desertwise: 0.1, sharpeyed: 0.4 },
      },
      {
        cs: 'Držet původní směr',
        out: 'Jezero se vypařilo ještě dřív, než ho někdo stihl pojmenovat.',
        effect: { res: { morale: 1 } },
        pref: { desertwise: 4, stubborn: 2, cautious: 2, sharpeyed: 2 },
      },
    ],
  },
  {
    id: 'desert-bones',
    cs: 'U cesty sedí napůl zasypaná kostra velblouda, jako by si jen na chvilku odpočinul. Mlčky jedete dál a nikdo se nedívá zpátky.',
    when: { biome: [5] },
    cooldown: 432,
    effect: { res: { morale: -3 } },
  },
  {
    id: 'desert-dry-well',
    cs: 'U cesty stojí vyschlá studna s ohlodaným provazem. Když {who} {who|zavolal|zavolala} dolů, ozvěna se vrátila z veliké hloubky. Možná tam ještě něco je.',
    when: { biome: [5] },
    weight: 0.8,
    cooldown: 576,
    choices: [
      {
        cs: 'Spustit někoho dolů',
        out: 'Na dně stála kalužinka. Naškrábali jste ji do měchů, ale lano se přetrhlo a vůz si cestou o skálu ztloukl bok.',
        effect: { res: { water: 12, cart: -3, morale: -4 } },
        pref: { bold: 2.5, strong: 1.5, hardworking: 1.5, cautious: 0.3, timid: 0.2 },
      },
      {
        cs: 'Nezdržovat se, jet dál',
        out: 'Studna zůstala za vámi, černá a tichá.',
        pref: { cautious: 2, lazy: 1.5, superstitious: 2, ambitious: 1.5 },
      },
    ],
  },
  {
    id: 'desert-cold-night',
    cs: 'Poušť, která přes den pálila, v noci mrzne. Všichni se choulí u malého ohně a poprvé za několik dní si nikdo nestěžuje na žár.',
    when: { biome: [5], weather: ['clear', 'cloud'] },
    cooldown: 432,
    effect: { res: { morale: 1, food: -2 } },
  },
  {
    id: 'desert-nomads',
    cs: 'Z dun sestoupila malá karavana v modrých rouškách. Vedoucí se zastavil a beze slova ukázal na měch s vodou, potom na váš vůz.',
    when: { biome: [5], res: { food: [20, 100] } },
    weight: 0.8,
    cooldown: 576,
    choices: [
      {
        cs: 'Vyměnit jídlo za vodu',
        out: 'Vedoucí podal měch s vodou a kývl. Nikdo neřekl ani slovo a přece se všichni rozuměli.',
        effect: { res: { food: -10, water: 10, morale: 1 } },
        pref: { generous: 2, desertwise: 3, honest: 1.5, curious: 1.5, distrustful: 0.5 },
      },
      {
        cs: 'Pozdravit a pokračovat',
        out: 'Karavana se otočila a zmizela za dunou stejně nenápadně, jak přišla.',
        pref: { distrustful: 3, cautious: 2, thrifty: 2, quiet: 1.5 },
      },
    ],
  },
  {
    id: 'desert-scorpion',
    cs: 'Ráno se z boty {who} vyhrabal štír, velký jako dlaň. Nikdo se nehýbal. Pak {who} boty vzal, vyklepal a štír odkvapkal do písku. Smích se ozýval do poledne.',
    when: { biome: [5] },
    cooldown: 576,
    effect: { crew: { who: { morale: -3 }, all: { morale: 3 } } },
  },

  // ---- Hills ----
  {
    id: 'hills-stray-dog',
    cs: 'Za vozem běží hubený pes s vyvrtnutým ouškem. Drží si odstup, ale nepřestane běžet. Když zastavíte, sedne si a čeká.',
    when: { biome: [6, 3] },
    weight: 0.8,
    cooldown: 576,
    choices: [
      {
        cs: 'Nechat ho jít s vámi',
        out: 'Pes spí pod vozem a v noci hlídá. Nálada je lepší, zásoby o něco menší.',
        effect: { res: { food: -6, morale: 4 } },
        pref: { compassionate: 3, cheerful: 2, generous: 2, thrifty: 0.3 },
      },
      {
        cs: 'Zahnat ho zpátky',
        out: 'Pes chvíli stál na cestě, pak se otočil a odběhl. Tohle se nikomu nelíbilo.',
        effect: { res: { morale: -3 } },
        pref: { thrifty: 3, distrustful: 2, stubborn: 1.5, hothead: 1.2 },
      },
    ],
  },
  {
    id: 'hills-view',
    cs: 'Z hřebene je vidět celá cesta, kterou jste ušli: řeka, les i ten kopec, kde jste se hádali o zkratku. {who.role} {who} tiše ukazuje na obzor: „Tamhle ještě dojdeme.“',
    when: { biome: [6, 8], progress: [0.25, 1] },
    cooldown: 432,
    effect: { res: { morale: 2 } },
  },
  {
    id: 'hills-loose-slope',
    cs: 'Úzká stezka vede svahem, kde se pod koly sype štěrk. Jedno kolo už jednou ujelo a vůz se nebezpečně nakloňuje.',
    when: { biome: [6, 8] },
    cooldown: 288,
    choices: [
      {
        cs: 'Vést vůz pomalu, po jednom kole',
        out: 'Trvalo to půl dne a nikdo neodvážil ani vydechnout, ale vůz projel celý.',
        effect: { res: { food: -5 } },
        pref: { cautious: 3, handy: 2, calm: 2, highlander: 2, bold: 0.5 },
      },
      {
        cs: 'Přejet to rychle, než se svah rozhýbe',
        out: 'Vůz dopadl na druhou stranu s ranou, až se dolní prkna otřásla.',
        effect: { res: { cart: -12, morale: 1 } },
        pref: { bold: 3, hothead: 2.5, ambitious: 2, cautious: 0.3, timid: 0.2 },
      },
    ],
  },
  {
    id: 'hills-toll',
    cs: 'Na kamenném mostku sedí starý pastýř s hůlkou přes kolena. Říká, že most je jeho a že za přejezd si dá šest mincí.',
    when: { biome: [6], res: { coin: [6, 100000] } },
    weight: 0.8,
    cooldown: 576,
    choices: [
      {
        cs: 'Zaplatit 6 mincí',
        out: 'Pastýř odpočítal mince do kapsy a přívětivě pozdravil. Most držel.',
        effect: { res: { coin: -6 } },
        pref: { honest: 2.5, generous: 1.5, calm: 1.5, greedy: 0.4, thrifty: 0.4 },
      },
      {
        cs: 'Dlouze se s ním dohadovat',
        out: 'Po hodině hádky pastýř ustoupil, ale všem se zkazila nálada a oběd se vařil dlouho.',
        effect: { res: { morale: -4, food: -5 } },
        pref: { thrifty: 3, greedy: 2.5, stubborn: 2, talkative: 2, hothead: 1.5 },
      },
    ],
  },
  {
    id: 'hills-ruin',
    cs: 'Na návrší trčí zřícenina strážní věže. Z lomených oken vane chlad a uvnitř se cosi blýskne.',
    when: { biome: [6, 8] },
    weight: 0.7,
    cooldown: 576,
    choices: [
      {
        cs: 'Prozkoumat zříceninu',
        out: 'Našla se prasklá mísa, pár mincí a kus provazu. Poklad to nebyl, ale cesta nahoru stála za to.',
        effect: { res: { coin: 5, food: -3, morale: 1 } },
        pref: { curious: 3, bold: 2, greedy: 2, wanderer: 1.5, cautious: 0.4 },
      },
      {
        cs: 'Nechat ji být',
        out: 'Zřícenina zůstala za vámi, tichá a nepřístupná.',
        pref: { cautious: 2, superstitious: 3, timid: 2, ambitious: 1.5 },
      },
    ],
  },
  {
    id: 'hills-spring',
    cs: 'Ve skalní puklině prýští studený pramen, bystrý a čistý. Voda tu zvoní tak hlasitě, že byste ji slyšeli i pod plachtou.',
    when: { biome: [6, 8] },
    weight: 0.8,
    cooldown: 288,
    effect: { res: { water: 10, morale: 1 } },
  },

  // ---- Marsh ----
  {
    id: 'marsh-lights',
    cs: 'Nad močálem plují bledá světélka. Plují tam a zpátky a {who} má pocit, že se k vám otáčejí.',
    when: { biome: [7] },
    weight: 0.8,
    cooldown: 576,
    choices: [
      {
        cs: 'Jít za světly',
        out: 'Světla vás dovedla k suchému ostrůvku s mělkým rybníčkem. Ryby hbitě ukázaly kam.',
        effect: { res: { food: 7, morale: -4 } },
        pref: { curious: 3, marshwise: 2, bold: 1.5, superstitious: 0.1, cautious: 0.4 },
      },
      {
        cs: 'Držet se cesty a neohlížet se',
        out: 'Šlo se v tichosti. Za zády se mihotalo ještě dlouho.',
        effect: { res: { morale: 1 } },
        pref: { superstitious: 4, cautious: 2.5, timid: 2.5, stubborn: 1.5 },
      },
    ],
  },
  {
    id: 'marsh-leeches',
    cs: 'Večer si všichni sundali boty. Z lýtek se sbírají pijavice, každá tlustá jako prst. Nikdo nemluví, jen ticho cedí mezi zuby.',
    when: { biome: [7] },
    cooldown: 432,
    effect: { crew: { all: { morale: -2 } }, res: { morale: -1 } },
  },
  {
    id: 'marsh-fisher',
    cs: 'Z rákosí vyplul rybář na ploché lodi. Nabízí čerstvě chycené ryby a štiku, která by uživila celou rodinu.',
    when: { biome: [7, 1], res: { coin: [5, 100000] } },
    weight: 0.8,
    cooldown: 432,
    choices: [
      {
        cs: 'Koupit úlovek za 5 mincí',
        out: 'Ryby voněly rákosím a olejem. Rybář se uklonil a zmizel mezi stébly.',
        effect: { res: { coin: -5, food: 10, morale: 1 } },
        pref: { generous: 1.5, marshwise: 2, cheerful: 1.5, hardworking: 1.2, thrifty: 0.3 },
      },
      {
        cs: 'Zdvořile odmítnout',
        out: 'Rybář pokrčil rameny a odstrčil loď bidlem.',
        pref: { thrifty: 3, distrustful: 2.5, modest: 2 },
      },
    ],
  },
  {
    id: 'marsh-sinking-step',
    cs: 'Jedna lavice na cestě vypadala pevně. {who} na ni {who|došlápl|došlápla} a {who|zapadl|zapadla} po pás do bahna. Čtyři lidé {who|ho|ji} tahali ven a potom se půl hodiny smáli.',
    when: { biome: [7] },
    cooldown: 432,
    effect: { crew: { who: { morale: -3 }, all: { morale: 2 } } },
  },
  {
    id: 'marsh-boardwalk',
    cs: 'Močálem vede stará dřevěná lávka. Prkna jsou šedá, kolem kůlů se zelená chaluha. Nikdo neví, kdo ji postavil ani jestli unese vůz.',
    when: { biome: [7] },
    cooldown: 432,
    choices: [
      {
        cs: 'Zkusit lávku',
        out: 'Prkna zapraskala, dvě se prolomila, ale vůz přejel. Ani jeden pytel nezmoknul.',
        effect: { res: { cart: -8, morale: 1 } },
        pref: { bold: 2.5, marshwise: 2.5, handy: 1.5, hothead: 1.5, cautious: 0.3 },
      },
      {
        cs: 'Objet močál po okraji',
        out: 'Objížďka zabrala celý den. Nic se nezlomilo, nic se nepotopilo.',
        effect: { res: { food: -6, morale: -3 } },
        pref: { cautious: 3, superstitious: 2, timid: 2, lazy: 1.5 },
      },
    ],
  },

  // ---- Mountain ----
  {
    id: 'mountain-echo',
    cs: 'Mezi skalami se rozléhá ozvěna. {who} {who|zavolal|zavolala} do kaňonu a hory odpověděly třikrát, pokaždé trochu jinak.',
    when: { biome: [8, 6] },
    cooldown: 288,
    effect: { res: { morale: 2 } },
  },
  {
    id: 'mountain-rumble',
    cs: 'Z vysokého svahu se ozval dunivý zvuk. Nikdo neví, jestli to byl hrom, nebo se někde utrhl sníh. Mezi kameny se válí menší balvany.',
    when: { biome: [8, 9] },
    cooldown: 432,
    choices: [
      {
        cs: 'Počkat hodinu, než se svah uklidní',
        out: 'Sedělo se u vozu mlčky, dokud se prach neusadil. Pak jste projeli bez nehody.',
        effect: { res: { food: -3, morale: 1 } },
        pref: { cautious: 3, timid: 2.5, calm: 1.5, highlander: 1.5, hothead: 0.3 },
      },
      {
        cs: 'Projet rychle, dokud je ticho',
        out: 'Kamení za zády ještě chvíli klouzalo, ale vůz už byl venku. Ztloukl se jen jeden loket.',
        effect: { res: { cart: -5, morale: -3 } },
        pref: { bold: 2.5, ambitious: 2, hothead: 2, stubborn: 1.5, cautious: 0.3 },
      },
    ],
  },
  {
    id: 'mountain-eagle',
    cs: 'Vysoko nad průsmykem krouží orel, široký jako vůz. Dlouho ho sledujete a všem se zdá, že se tím trochu zlepšil den.',
    when: { biome: [8, 6] },
    cooldown: 432,
    effect: { res: { morale: 1 } },
  },
  {
    id: 'mountain-thin-air',
    cs: 'Vzduch je tu tenký a chladný. Vůz se zdá těžší, než byl ráno, a tažní koně zastavují častěji. Když se někdo rozesměje, rozkašle se.',
    when: { biome: [8], progress: [0.2, 1] },
    cooldown: 432,
    effect: { res: { morale: -3, cart: -2 } },
  },
  {
    id: 'mountain-hut',
    cs: 'Pod útesem stojí opuštěná pastýřská chýše. Střecha drží, v krbu leží suchá polínka a na stole visí pavučina s jedinou mouchou.',
    when: { biome: [8, 9, 6] },
    cooldown: 432,
    choices: [
      {
        cs: 'Přespat v chýši',
        out: 'Krb hřál celou noc. Ráno se šlo lehčeji, i když zásoby byly o trochu menší.',
        effect: { res: { food: -3, morale: 4 } },
        pref: { lazy: 3, calm: 2, cautious: 2, highlander: 1.5, ambitious: 0.4 },
      },
      {
        cs: 'Pokračovat, dokud je světlo',
        out: 'Chýše zmizela za zatáčkou. Noc zastihla vůz na holé stezce a zima se vkradla pod plachtu.',
        effect: { res: { morale: -4 } },
        pref: { ambitious: 3, stubborn: 2, bold: 1.5, wanderer: 1.5, lazy: 0.2 },
      },
    ],
  },
  {
    id: 'mountain-rope-bridge',
    cs: 'Rokli přemosťuje lanový most. Je starý, ale místy kdosi vyměnil prkna. Vedle dole vede brod přes ledovou řeku.',
    when: { biome: [8] },
    cooldown: 576,
    choices: [
      {
        cs: 'Převést vůz přes most',
        out: 'Most se kýval, lana skřípěla. Vůz se dotkl zábradlí a ulomil dvě tyče, ale projel.',
        effect: { res: { cart: -9, morale: 2 } },
        pref: { bold: 3, highlander: 2.5, handy: 1.5, cautious: 0.2, timid: 0.1 },
      },
      {
        cs: 'Hledat brod',
        out: 'Voda sahala až po osu a zábly vás ruce. Ale vůz zůstal celý a nikdo neměl strach.',
        effect: { res: { food: -6, morale: -3 } },
        pref: { cautious: 3, timid: 3, calm: 1.5, marshwise: 1.2, bold: 0.4 },
      },
    ],
  },

  // ---- Snow ----
  {
    id: 'snow-tracks',
    cs: 'Ve sněhu vedou stopy velké šelmy, čerstvé a hluboké. {who} {who|se sklonil|se sklonila} nad nimi a mlčí.',
    when: { biome: [9] },
    weight: 0.8,
    cooldown: 576,
    choices: [
      {
        cs: 'Sledovat stopy a ulovit zvěř',
        out: 'Šelma se nenašla, ale na konci stop ležel zmrzlý jelen. Nikdo si nebyl jistý, jestli to bylo štěstí, nebo past.',
        effect: { res: { food: 8, morale: -4 } },
        pref: { bold: 3, hothead: 2, strong: 1.5, cautious: 0.2, timid: 0.1 },
      },
      {
        cs: 'Vyhnout se jim obloukem',
        out: 'Objeli jste stopy dlouhým obloukem. Šelma se neukázala.',
        effect: { res: { food: -3 } },
        pref: { cautious: 3, timid: 3, superstitious: 1.5, calm: 1.2 },
      },
    ],
  },
  {
    id: 'snow-silence',
    cs: 'Sníh tlumí všechno: kola, kopyta, dech. Uprostřed bílé pláně je takové ticho, že se každý bojí promluvit. A přesto je to krásné.',
    when: { biome: [9] },
    cooldown: 288,
    effect: { res: { morale: 1 } },
  },
  {
    id: 'snow-frostbite',
    cs: '{who} {who|přestal|přestala} cítit prsty u nohou. Zbytek skupiny to už všiml a chvíli se jede v ponurém tichu.',
    when: { biome: [9] },
    cooldown: 432,
    choices: [
      {
        cs: 'Zastavit a zahřát se u ohně',
        out: 'Oheň praskal a boty se sušily. Za hodinu se prsty ozvaly bolestivým mravenčením, ale zůstaly.',
        effect: { res: { food: -5, morale: 2 } },
        pref: { compassionate: 3, cautious: 2, calm: 1.5, lazy: 1.5, ambitious: 0.3 },
      },
      {
        cs: 'Jít dál a nezastavovat',
        out: 'Ve chůzi se prsty nakonec rozproudily, ale celý den bylo slyšet, jak někdo tiše syčí bolestí.',
        effect: { res: { morale: -8 } },
        pref: { stubborn: 3, ambitious: 2.5, bold: 1.5, highlander: 1.5, compassionate: 0.4 },
      },
    ],
  },
  {
    id: 'snow-frozen-lake',
    cs: 'Cesta vede přes zamrzlé jezero. Led zní pevně, ale pod koly se zvolna šíří dlouhá tmavá trhlina.',
    when: { biome: [9, 8] },
    cooldown: 576,
    choices: [
      {
        cs: 'Přejet po ledu rychle',
        out: 'Led zpíval a praskal za zadními koly, ale vůz se dostal na druhou stranu. Jedno kolo se zadřelo.',
        effect: { res: { cart: -9, morale: 2 } },
        pref: { bold: 3, ambitious: 2, hothead: 2, lucky: 2, cautious: 0.2 },
      },
      {
        cs: 'Obejít jezero po břehu',
        out: 'Břeh byl strmý a plný zmrzlých kamenů. Obešli jste ho za půl dne, ale bez újmy.',
        effect: { res: { food: -8, morale: -3 } },
        pref: { cautious: 3, timid: 3, calm: 1.5, handy: 1.2 },
      },
    ],
  },
  {
    id: 'snow-frozen-traveler',
    cs: 'Pod závějí leží zmrzlý poutník, ruku křečovitě sevřenou kolem vaku. Vypadá, jako by jen usnul.',
    when: { biome: [9, 8] },
    weight: 0.6,
    once: true,
    choices: [
      {
        cs: 'Vzít si jeho zásoby',
        out: 'Vak byl těžký. Nikdo se na sebe nedíval, když se dělil chléb a sýr, a nikdo si pak nechtěl lehnout nejblíž.',
        effect: { res: { food: 9 }, crew: { all: { morale: -5 } } },
        pref: { greedy: 3, thrifty: 2, hardworking: 0.8, compassionate: 0.2, honest: 0.5, superstitious: 0.2 },
      },
      {
        cs: 'Pohřbít ho pod mohylou z kamení',
        out: 'Mohyla vyrostla za hodinu. Šlo se dál tiše, ale s lehčím svědomím.',
        effect: { res: { food: -3 }, crew: { all: { morale: 3 } } },
        pref: { compassionate: 3, honest: 2, superstitious: 2.5, generous: 1.5, greedy: 0.2 },
      },
    ],
  },

  // ---- Ford and beach ----
  {
    id: 'ford-fish',
    cs: 'Při přebrodění studené řeky {who} {who|chytil|chytila} do rukou stříbrnou rybu a {who|zvedl|zvedla} ji nad hlavu. Brod se rozlehl smíchem.',
    when: { biome: [1] },
    cooldown: 288,
    effect: { res: { food: 4, morale: 1 } },
  },
  {
    id: 'beach-wreck',
    cs: 'Na břehu leží nakloněný vrak lodi, polovina trupu zasypaná pískem. V rozbitém poklopu se cosi lesklo.',
    when: { biome: [2] },
    weight: 0.7,
    cooldown: 576,
    choices: [
      {
        cs: 'Prohledat vrak',
        out: 'V trupu zbyla truhlice s mokrými mincemi a svinutým lanem. Nikdo nevěděl, čí to byla loď.',
        effect: { res: { coin: 8, morale: -1 } },
        pref: { greedy: 3, curious: 2.5, bold: 1.5, superstitious: 0.2, honest: 0.6 },
      },
      {
        cs: 'Sbírat mušle a dřevo na břehu',
        out: 'Z písku se sebralo dřevo na oheň a hrst mušlí. Zbytek dne se šlo bosky po vlnách.',
        effect: { res: { morale: 3, cart: 1 } },
        pref: { cheerful: 2, calm: 2, lazy: 1.5, compassionate: 1.2 },
      },
    ],
  },

  // ---- Weather ----
  {
    id: 'rain-leak',
    cs: 'Déšť bubnuje do plachty a na několika místech už protéká. Všichni jsou zalezlí pod ní, každý v jiném koutu, a mlčí.',
    when: { weather: ['rain'] },
    cooldown: 288,
    choices: [
      {
        cs: 'Zalepit plachtu a jet dál mokří',
        out: 'Do večera se nevyschlo nic. Plachta držela, ale nálada ne.',
        effect: { res: { morale: -6, cart: -2 } },
        pref: { stubborn: 2, ambitious: 2, hardworking: 1.5, lazy: 0.3 },
      },
      {
        cs: 'Postavit úkryt a uvařit horkou polévku',
        out: 'U ohně pod provizorní střechou se vyprávělo a sušilo. Zásoby ubyly, ale srdce se zahřála.',
        effect: { res: { food: -5, morale: 4 } },
        pref: { cheerful: 2, calm: 2, lazy: 2.5, compassionate: 1.5, cautious: 1.5 },
      },
    ],
  },
  {
    id: 'storm-lightning',
    cs: 'Blesk udeřil do osamělého stromu sotva sto kroků od cesty. Tažní koně se vzpínají a {who} křičí, ať se všichni schovají pod vůz.',
    when: { weather: ['storm'] },
    cooldown: 288,
    choices: [
      {
        cs: 'Schovat se pod vůz a čekat',
        out: 'Z plachty crčela voda a z měchů se dalo napít. Když bouře odešla, byli všichni promáčení, ale celí.',
        effect: { res: { water: 8, morale: -4 } },
        pref: { cautious: 3, timid: 3, calm: 1.5, lazy: 1.5, bold: 0.4 },
      },
      {
        cs: 'Pohnat koně a jet dál',
        out: 'Bouře nad vámi zuřila. Nikdo se nedíval nahoru. Vůz vyjel, ale v blátě se zlomila hrazda.',
        effect: { res: { cart: -8, morale: -6 } },
        pref: { bold: 3, hothead: 2.5, ambitious: 2, stubborn: 1.5, cautious: 0.2 },
      },
    ],
  },
  {
    id: 'fog-bell',
    cs: 'V husté mlze se odněkud ozývá zvonek. Nepravidelně, jako by někdo tahal za provázek a zapomněl na rytmus. {who} {who|se zastavil|se zastavila} a poslouchá.',
    when: { weather: ['fog'] },
    cooldown: 432,
    choices: [
      {
        cs: 'Zavolat do mlhy',
        out: 'Z mlhy odpověděl hlas, ochraptělý a přátelský. Pastýř vás zavedl k vlastnímu ohni a podělil se o chleba.',
        effect: { res: { food: 3, morale: 3 } },
        pref: { talkative: 2.5, curious: 2, cheerful: 2, bold: 1.5, distrustful: 0.3 },
      },
      {
        cs: 'Mlčet a jet dál',
        out: 'Zvonek utichl a za chvíli jste ho už neslyšeli.',
        pref: { quiet: 2, cautious: 2.5, distrustful: 2.5, superstitious: 2 },
      },
    ],
  },
  {
    id: 'fog-lost-trail',
    cs: 'Mlha se zavřela tak, že kůň před vozem je jen obrys. Cesta je kdesi pod koly, ale nikdo si nedovolí říct, kde.',
    when: { weather: ['fog'], biome: [3, 4, 6, 7] },
    cooldown: 288,
    choices: [
      {
        cs: 'Zastavit a vyčkat, až se mlha zvedne',
        out: 'Čekání se táhlo. Když se mlha konečně rozplynula, cesta byla přesně tam, kde měla být.',
        effect: { res: { food: -5, morale: -1 } },
        pref: { cautious: 3, lazy: 2.5, calm: 2, timid: 2, ambitious: 0.4 },
      },
      {
        cs: 'Pokračovat po paměti',
        out: 'Šlo se po hmatu a po paměti. Jednou se koleje zabořily do mokré louky a vůz se zachvěl, ale pak se našla stezka.',
        effect: { res: { cart: -5, morale: 1 } },
        pref: { sharpeyed: 3, bold: 2, stubborn: 2, ambitious: 1.5, cautious: 0.3 },
      },
    ],
  },
  {
    id: 'wind-tarp',
    cs: 'Poryv větru se zachytil pod plachtou a zvedl ji jako plachetnici. Dvě upínací šňůry povolily s ostrým zasvištěním a plachta se zakolébala jako mávající ruka.',
    when: { weather: ['wind'] },
    cooldown: 288,
    effect: { res: { cart: -5, morale: -1 } },
  },
  {
    id: 'heat-slow',
    cs: 'Vzduch se chvěje žárem. Voda v měších je teplá jako polévka a tažní koně pomalu zvedají hlavy. {who} {who|upozornil|upozornila}, že takhle dlouho nevydrží.',
    when: { weather: ['heat'] },
    cooldown: 288,
    choices: [
      {
        cs: 'Zvolnit a šetřit síly',
        out: 'Šlo se krok za krokem, od stínu ke stínu. Nikdo nespěchal a nikdo se nesložil.',
        effect: { res: { water: -5, morale: 1 } },
        pref: { cautious: 3, lazy: 3, calm: 2, desertwise: 1.2, ambitious: 0.4 },
      },
      {
        cs: 'Zrychlit a dojít k večeru dál',
        out: 'Žár dopadal jako kladivo. Večer padli všichni k zemi a dlouho nikdo nemluvil.',
        effect: { res: { water: -13, morale: -6 } },
        pref: { ambitious: 3, stubborn: 2.5, bold: 2, hothead: 1.5, cautious: 0.3 },
      },
    ],
  },
  {
    id: 'sandstorm-shelter',
    cs: 'Z jihu se valí žlutá stěna písku. Obloha ztmavla za chvilku. {who} křičí, ať si všichni zakryjí obličej.',
    when: { weather: ['sandstorm'] },
    cooldown: 288,
    choices: [
      {
        cs: 'Schovat se za vůz a přečkat to',
        out: 'Písek bičoval plachtu celou hodinu. Když se vichr utišil, bylo všechno žluté a jemné jako mouka, ale nic se neztratilo.',
        effect: { res: { water: -5, food: -3 } },
        pref: { cautious: 3, desertwise: 2.5, calm: 2, timid: 2, bold: 0.5 },
      },
      {
        cs: 'Zakrýt obličeje a hnát dál',
        out: 'Písek brousil dřevo a oči. Vůz vyjel ven z bouře, ale kola a osy to odnesly.',
        effect: { res: { cart: -12, morale: -4 } },
        pref: { stubborn: 3, ambitious: 2.5, hothead: 2, bold: 2, cautious: 0.2 },
      },
    ],
  },
  {
    id: 'snow-fall',
    cs: 'Padá sníh ve velkých, měkkých vločkách. Zdá se, že padají na všechno stejně jemně: na plachtu, na kola, na ramena i na nosy.',
    when: { weather: ['snow'] },
    cooldown: 288,
    effect: { res: { morale: 1 } },
  },
  {
    id: 'blizzard-lee',
    cs: 'Vánice zatahala za plachtu a sníh šlehá z boku. Nevidíte na délku koňského těla. {who} {who|navrhl|navrhla} zahrabat se do závěje.',
    when: { weather: ['blizzard'] },
    cooldown: 288,
    choices: [
      {
        cs: 'Vyhrabat sněžnou skrýš a vyčkat',
        out: 'Ve skrýši bylo překvapivě teplo. Dlouho se vařila polévka a ráno bylo ticho a čisto.',
        effect: { res: { food: -6, morale: 2 } },
        pref: { cautious: 3, calm: 2, lazy: 2, highlander: 2, timid: 1.5 },
      },
      {
        cs: 'Vázat se lanem a jít dál',
        out: 'Šlo se v řadě, každý držel lano toho před sebou. Vůz se potloukl o kameny a nikdo neměl moc síly na řeči.',
        effect: { res: { cart: -8, morale: -7 } },
        pref: { stubborn: 3, bold: 2.5, ambitious: 2, highlander: 1.5, cautious: 0.3 },
      },
    ],
  },
  {
    id: 'frost-wheels',
    cs: 'Ráno ztuhla kola. Led ovinul ráfky jako sklo a vůz se nechce pohnout. Dech se sráží do páry a kůň frká.',
    when: { weather: ['frost'] },
    cooldown: 288,
    choices: [
      {
        cs: 'Rozdělat oheň pod osami',
        out: 'Led se rozpouštěl, voda kapala a ráfky se uvolnily. Zabralo to dopoledne a polínko dřeva navíc.',
        effect: { res: { food: -5, cart: 2 } },
        pref: { handy: 3, cautious: 2, calm: 2, hardworking: 1.5 },
      },
      {
        cs: 'Rozbít led kladivem a pohnout vozem',
        out: 'Led praskl a odskočil, ale s ním i kus loukoťového dřeva.',
        effect: { res: { cart: -8 } },
        pref: { strong: 3, hothead: 2.5, bold: 2, ambitious: 1.5, handy: 0.5 },
      },
    ],
  },
  {
    id: 'clear-stars',
    cs: 'Obloha je dnes čistá do poslední hvězdy. {who} {who|ukázal|ukázala} na Velký vůz a {who|dodal|dodala}, že tahle cesta má vlastní souhvězdí.',
    when: { weather: ['clear'] },
    cooldown: 432,
    effect: { res: { morale: 1 } },
  },
  {
    id: 'cloud-shapes',
    cs: 'Mraky se táhnou nízko a pomalu. {who} v nich vidí draka, někdo jiný loď a třetí obří bochník chleba. Chvíli se o tom vášnivě diskutuje.',
    when: { weather: ['cloud'] },
    cooldown: 288,
    effect: { res: { morale: 1 }, crew: { who: { morale: 2 } } },
  },
];
