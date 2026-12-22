// Event deck, part 4: individual people. Events driven by one trait or one skill, and a few that add a biome.
// Data only, no logic. Field reference: the header of js/events.js. All ids start with c2-.
// Czech text, English names only in the nominative.

export const EVENTS_CREW2 = [
  // ---- Traits ----
  {
    id: 'c2-cautious-bridge',
    cs: '{who} zkouší každé prkno starého mostku patou a ještě pro jistotu zaklepe hůlkou. Za {who|ním|ní} se tvoří zástup.',
    when: { trait: 'cautious' },
    cooldown: 576,
    choices: [
      {
        cs: 'Nechat {who|ho|ji} v klidu dokončit zkoušku',
        out: 'Most vydržel, ale {who} {who|měl|měla} pravdu: jedno prkno uprostřed bylo shnilé. Obešli jste ho po okraji.',
        effect: { res: { food: -1, morale: 3 }, crew: { who: { morale: 3 } } },
        pref: { cautious: 3, calm: 2, honest: 1.5, hothead: 0.3 },
      },
      {
        cs: 'Popohnat {who|ho|ji}, že se nic nestane',
        out: 'Vůz přejel a jedno prkno pod koly zapraskalo. {who} {who|se na nikoho nepodíval|se na nikoho nepodívala}.',
        effect: { res: { cart: -3 }, crew: { who: { morale: -3 } } },
        pref: { ambitious: 2, hothead: 2, bold: 2, cautious: 0.3 },
      },
    ],
  },
  {
    id: 'c2-cautious-lantern',
    cs: '{who} {who|pověsil|pověsila} na noc lucernu na zadní hrazdu vozu, „kdyby se někdo ztratil“. Nikdo se neztratil, ale všem se spalo klidněji.',
    when: { trait: 'cautious' },
    cooldown: 576,
    effect: { res: { morale: 2 }, crew: { all: { morale: 1 } } },
  },
  {
    id: 'c2-timid-shadow',
    cs: '{who} {who|vykřikl|vykřikla}, když se na skále mihl tmavý tvar. Byl to jen stín plachty, ale srdce všem tlouklo ještě dlouho.',
    when: { trait: 'timid' },
    cooldown: 432,
    choices: [
      {
        cs: 'Obrátit to v žert',
        out: 'Smích se nesl údolím. {who} {who|se nejdřív zarděl|se nejdřív zarděla}, ale pak se {who|smál|smála} s ostatními.',
        effect: { crew: { all: { morale: 2 } } },
        pref: { cheerful: 3, calm: 2, compassionate: 1.5, gloomy: 0.4 },
      },
      {
        cs: 'Vzít to vážně a projít okolí',
        out: 'Chvíli se hledalo. Nic se nenašlo, ale {who} {who|se cítil|se cítila} uznaně a večer {who|jedl|jedla} s chutí.',
        effect: { res: { morale: -1 }, crew: { who: { morale: 5 } } },
        pref: { compassionate: 2.5, cautious: 2, honest: 1.5, timid: 2 },
      },
    ],
  },
  {
    id: 'c2-timid-night-watch',
    cs: '{who} se {who|sám|sama} {who|přihlásil|přihlásila} na noční hlídku a teď {who|sedí|sedí} u ohně s dlaněmi pevně sevřenými kolem hole. Při každém šelestu {who|nadskočí|nadskočí}.',
    when: { trait: 'timid' },
    cooldown: 576,
    choices: [
      {
        cs: 'Nechat {who|ho|ji} hlídat, ať si věří',
        out: 'Celou noc {who} {who|nezamhouřil|nezamhouřila} oko, ale ráno hrdě hlásí, že se nic nestalo. A skutečně se nestalo.',
        effect: { res: { morale: -1 }, crew: { who: { morale: 6 } } },
        pref: { calm: 2, compassionate: 2, lazy: 2, honest: 1.5 },
      },
      {
        cs: 'Poslat k {who|němu|ní} někoho na společnou hlídku',
        out: 'Dva se hlídá líp než jeden. U ohně se šeptalo a {who} {who|se dvakrát usmál|se dvakrát usmála}.',
        effect: { crew: { who: { morale: 3 } } },
        pref: { compassionate: 3, cautious: 2, talkative: 1.5, quiet: 0.8 },
      },
    ],
  },
  {
    id: 'c2-modest-portion',
    cs: 'Při dělení večeře si {who} vždycky vezme nejmenší kus. Dnes {who|odmítl|odmítla} i ten a {who|posunul|posunula} misku dál.',
    when: { trait: 'modest' },
    cooldown: 432,
    choices: [
      {
        cs: 'Nandat {who|mu|jí} větší porci a nenechat {who|ho|ji} protestovat',
        out: '{who} {who|se zdráhal|se zdráhala}, ale nakonec {who|snědl|snědla} všechno do posledního soustu. Nikdo nic neřekl a bylo to dobře.',
        effect: { res: { food: -2 }, crew: { who: { morale: 4 } } },
        pref: { generous: 2.5, compassionate: 3, honest: 1.5, thrifty: 0.5 },
      },
      {
        cs: 'Nechat {who|ho|ji} být',
        out: '{who} {who|se spokojeně usmál|se spokojeně usmála}. Zbylo trochu navíc na zítřek.',
        effect: { res: { food: 1 }, crew: { who: { morale: -1 } } },
        pref: { thrifty: 3, quiet: 1.5, lazy: 1.5, generous: 0.4 },
      },
    ],
  },
  {
    id: 'c2-modest-cloak',
    cs: 'Pocestný dal {who|mu|jí} za pomoc u cesty nový teplý plášť. {who} ho {who|vyměnil|vyměnila} hned večer za pytlík soli. „Ten můj ještě drží,“ {who|řekl|řekla}.',
    when: { trait: 'modest' },
    cooldown: 576,
    effect: { res: { food: 2, morale: 1 } },
  },
  {
    id: 'c2-clumsy-pot',
    cs: '{who} {who|zakopl|zakopla} o kořen a hrnec s večeří se překulil přímo do ohně. Chvíli je ticho, potom se někdo odváží nadechnout.',
    when: { trait: 'clumsy' },
    cooldown: 432,
    choices: [
      {
        cs: 'Zasmát se a uvařit znovu',
        out: 'Druhá večeře byla chudší, ale u ohně se smálo dlouho. {who} se {who|omlouval|omlouvala} ještě druhý den.',
        effect: { res: { food: -4, morale: 2 } },
        pref: { cheerful: 3, calm: 2, generous: 1.5, hothead: 0.3 },
      },
      {
        cs: 'Dojíst, co zbylo, a jít spát',
        out: 'Zbytky se snědly v tichosti. {who} {who|sklopil|sklopila} oči a nikdo ho nepoháněl, ale ani neutěšoval.',
        effect: { res: { food: -1, morale: -3 }, crew: { who: { morale: -3 } } },
        pref: { thrifty: 2, hothead: 2, distrustful: 1.5, lazy: 1.5 },
      },
    ],
  },
  {
    id: 'c2-clumsy-wheel',
    cs: '{who} {who|zakopl|zakopla} o oj a {who|svalil|svalila} se na bok vozu. Vůz se zakymácel, koně zafrkali a nic se naštěstí nestalo. Skoro nic.',
    when: { trait: 'clumsy' },
    cooldown: 432,
    effect: { res: { cart: -2 }, crew: { all: { morale: 2 }, who: { morale: -2 } } },
  },
  {
    id: 'c2-lazy-hammock',
    cs: '{who} {who|natáhl|natáhla} mezi dva stromy houpací síť a tvrdí, že tam „přemýšlí o cestě“. Houpe se a nikomu to nevadí, jen vozka {who|ho|ji} sleduje s nedůvěrou.',
    when: { trait: 'lazy', biome: [4, 3] },
    cooldown: 576,
    choices: [
      {
        cs: 'Nechat {who|ho|ji} odpočívat',
        out: 'Odpoledne bylo klidné a {who} {who|vstal|vstala} s nápadem, jak uspořádat náklad. Nebylo to špatné.',
        effect: { res: { morale: 2, cart: 1 }, crew: { who: { morale: 4 } } },
        pref: { lazy: 3, calm: 2, cheerful: 1.5, hardworking: 0.3 },
      },
      {
        cs: 'Zvednout {who|ho|ji} a dát {who|mu|jí} práci',
        out: 'Nářadí klepalo celé odpoledne. {who} {who|mrmlal|mrmlala}, ale vůz je lepší.',
        effect: { res: { cart: 3 }, crew: { who: { morale: -4 } } },
        pref: { hardworking: 3, ambitious: 2, hothead: 1.5, strong: 1.2 },
      },
    ],
  },
  {
    id: 'c2-lazy-excuse',
    cs: '{who} {who|vymyslel|vymyslela} během půl hodiny sedm důvodů, proč dnes nemůže přivázat plachtu. Šestý byl tak dobrý, že ho všichni uznali.',
    when: { trait: 'lazy' },
    cooldown: 432,
    effect: { res: { food: -1 }, crew: { all: { morale: 2 } } },
  },
  {
    id: 'c2-hardworking-dawn',
    cs: 'Ještě před úsvitem {who} {who|vstal|vstala} a potichu {who|naložil|naložila} půlku vozu. Když se ostatní probudili, snídaně už byla na stole a nikdo nevěděl, komu poděkovat.',
    when: { trait: 'hardworking' },
    cooldown: 432,
    effect: { res: { morale: 3 }, crew: { who: { morale: 2 } } },
  },
  {
    id: 'c2-hardworking-overwork',
    cs: '{who} tluče kladivem do osy i po setmění, i když dávno není co spravit. Jiskry lítají a vozka se tváří, že ho to nezajímá.',
    when: { trait: 'hardworking' },
    cooldown: 576,
    choices: [
      {
        cs: 'Poslat {who|ho|ji} spát',
        out: '{who} {who|odložil|odložila} kladivo s povzdechem, v noci {who|spal|spala} jako dřevo a ráno {who|vstal|vstala} svěží.',
        effect: { crew: { who: { morale: 3 } } },
        pref: { compassionate: 3, calm: 2, lazy: 1.5, hardworking: 0.5 },
      },
      {
        cs: 'Nechat {who|ho|ji} dodělat',
        out: 'Osa je nakonec pevná jako skála. {who} {who|je|je} {who|vyčerpaný|vyčerpaná}, ale {who|spokojený|spokojená}.',
        effect: { res: { cart: 6 }, crew: { who: { morale: -5 } } },
        pref: { ambitious: 2.5, stubborn: 2, hothead: 1.2, compassionate: 0.4 },
      },
    ],
  },
  {
    id: 'c2-sharpeyed-glint',
    cs: '{who} {who|zahlédl|zahlédla} na dalekém svahu záblesk, který ostatní přehlédli. Byl to pramen mezi kameny, tenký jako nit. Voda v něm chutná po železe a po slunci.',
    when: { trait: 'sharpeyed' },
    cooldown: 432,
    effect: { res: { water: 6, morale: 1 } },
  },
  {
    id: 'c2-sharpeyed-tracks',
    cs: '{who} {who|ukázal|ukázala} na slabé stopy kol vedle cesty. Někdo tu před krátkou dobou odbočil a vrátil se.',
    when: { trait: 'sharpeyed' },
    cooldown: 576,
    choices: [
      {
        cs: 'Sledovat stopy',
        out: 'Stopy vedly k zapomenutému sudu pod plachtou. Byl napůl plný jídla, které tu někdo nechal.',
        effect: { res: { food: 7, morale: 2 } },
        pref: { curious: 3, sharpeyed: 2, wanderer: 2, greedy: 1.5, cautious: 0.5 },
      },
      {
        cs: 'Nechat stopy být',
        out: 'Stopy zůstaly za vámi. {who} se ještě jednou {who|ohlédl|ohlédla}, ale nic {who|neřekl|neřekla}.',
        pref: { cautious: 2.5, ambitious: 2, stubborn: 1.5, distrustful: 1.5 },
      },
    ],
  },
  {
    id: 'c2-strong-lift',
    cs: '{who} {who|zvedl|zvedla} zadní část vozu holýma rukama, aby se pod kolo vešla podložka. Nikdo se neodvážil nic říct. Ticho mluvilo samo.',
    when: { trait: 'strong' },
    cooldown: 432,
    effect: { res: { morale: 3 }, crew: { who: { morale: 2 } } },
  },
  {
    id: 'c2-strong-ford',
    cs: '{who} {who|nabídl|nabídla}, že přenese nejtěžší pytle přes brod na zádech. „Aspoň nezmoknou,“ {who|říká|říká} a už se shýbá.',
    when: { trait: 'strong', biome: [1, 7, 3] },
    cooldown: 576,
    choices: [
      {
        cs: 'Nechat {who|ho|ji} nosit',
        out: 'Šlo to, jen dvakrát se {who} {who|zapotácel|zapotácela}. Pytle zůstaly suché a {who} {who|byl|byla} večer {who|pyšný|pyšná}.',
        effect: { res: { cart: 2, food: 1 }, crew: { who: { morale: -2 } } },
        pref: { strong: 3, hardworking: 2, bold: 1.5, lazy: 0.4 },
      },
      {
        cs: 'Projet brodem s plným vozem',
        out: 'Voda brala kola a trvalo dlouho, než se vůz dostal ven. Pytle byly mokré, ale všichni zůstali spolu.',
        effect: { res: { cart: -4, food: -2 } },
        pref: { cautious: 2, ambitious: 1.5, lazy: 2, stubborn: 1.5 },
      },
    ],
  },
  {
    id: 'c2-compassionate-bird',
    cs: '{who} {who|našel|našla} u cesty ptáče s přeraženým křídlem. Drží ho v dlaních a dívá se na vás, aniž by něco {who|řekl|řekla}.',
    when: { trait: 'compassionate' },
    cooldown: 576,
    choices: [
      {
        cs: 'Vzít ptáče na vůz',
        out: 'Ptáče sedí v krabici u kozlíku a krmí se drobky. Všechny z toho hřeje u srdce.',
        effect: { res: { food: -2, morale: 5 } },
        pref: { compassionate: 3, cheerful: 2, generous: 2, thrifty: 0.4 },
      },
      {
        cs: 'Nechat ho přírodě',
        out: 'Ptáče zůstalo na pařezu. {who} {who|šel|šla} ještě dlouho s hlavou otočenou dozadu.',
        effect: { res: { morale: -1 }, crew: { who: { morale: -4 } } },
        pref: { thrifty: 2, ambitious: 2, distrustful: 1.5, stubborn: 1.5 },
      },
    ],
  },
  {
    id: 'c2-ambitious-pace',
    cs: '{who} večer znovu a znovu počítá dny do cíle a pohybuje při tom rty. Ráno {who|oznámil|oznámila}, že když se přidá, dojde se o čtyři dny dřív.',
    when: { trait: 'ambitious' },
    cooldown: 576,
    choices: [
      {
        cs: 'Přidat do kroku',
        out: 'Šlo se rychleji, než by kdo čekal. Vůz skřípal, ale držel, a {who} {who|se usmíval|se usmívala} jako slunce.',
        effect: { res: { cart: -3, morale: 2 }, crew: { who: { morale: 4 } } },
        pref: { ambitious: 3, bold: 2, stubborn: 1.5, hothead: 1.5, lazy: 0.3 },
      },
      {
        cs: 'Držet původní tempo',
        out: '{who} {who|se zamračil|se zamračila}, ale {who|přijal|přijala} to. Přesto {who|počítal|počítala} dál, jen tišeji.',
        effect: { crew: { who: { morale: -3 } } },
        pref: { calm: 2.5, cautious: 2, lazy: 2, wanderer: 2 },
      },
    ],
  },
  {
    id: 'c2-ambitious-rival',
    cs: '{who} se {who|dozvěděl|dozvěděla}, že před vámi jede jiná karavana. „Dohoňme je,“ opakuje a nedá se zastavit.',
    when: { trait: 'ambitious' },
    weight: 0.8,
    cooldown: 576,
    choices: [
      {
        cs: 'Zrychlit a pokusit se je dohonit',
        out: 'Šlo se do setmění. Karavanu jste nedohonili, ale {who} {who|byl|byla} {who|spokojený|spokojená}, že se zkusilo všechno.',
        effect: { res: { cart: -4, food: -2 }, crew: { who: { morale: 5 } } },
        pref: { ambitious: 3, bold: 2, hothead: 2, stubborn: 1.5, lazy: 0.2 },
      },
      {
        cs: 'Zdvořile odmítnout závod',
        out: 'Karavana zůstala někde před vámi. {who} {who|jel|jela} dlouho mlčky.',
        effect: { res: { morale: 1 }, crew: { who: { morale: -4 } } },
        pref: { calm: 2.5, cautious: 2, wanderer: 2.5, modest: 2 },
      },
    ],
  },
  {
    id: 'c2-wanderer-lake',
    cs: '{who} {who|navrhl|navrhla}, že by se dalo projít kolem jezera. „Když už tu jsme,“ říká a tváří se, jako by to byla nejobyčejnější věc na světě.',
    when: { trait: 'wanderer' },
    cooldown: 576,
    choices: [
      {
        cs: 'Projít se kolem jezera',
        out: 'Cesta kolem vody byla delší, ale tak krásná, že na to dlouho nikdo nezapomněl. Večer se spalo na písku.',
        effect: { res: { food: -3, morale: 5 } },
        pref: { wanderer: 3, curious: 2.5, cheerful: 1.5, ambitious: 0.3 },
      },
      {
        cs: 'Držet se přímé cesty',
        out: 'Jezero zůstalo za vámi, modré a nedotčené. {who} se {who|ohlédl|ohlédla} dvakrát.',
        effect: { crew: { who: { morale: -3 } } },
        pref: { ambitious: 2.5, stubborn: 2, homesick: 2, cautious: 1.5 },
      },
    ],
  },
  {
    id: 'c2-distrustful-flour',
    cs: 'Pocestný nabízí pytel mouky za pár mincí, o polovinu levněji, než je obvyklé. {who} ho obchází dokola a nedůvěřivě čichá ke švu.',
    when: { trait: 'distrustful', res: { coin: [5, 100000] } },
    weight: 0.8,
    cooldown: 576,
    choices: [
      {
        cs: 'Koupit mouku za 5 mincí',
        out: 'Mouka byla dobrá a pocestný se rozloučil hlubokou poklonou. {who} ještě chvíli {who|bručel|bručela}, že to bylo moc snadné.',
        effect: { res: { coin: -5, food: 8 }, crew: { who: { morale: -2 } } },
        pref: { greedy: 2, thrifty: 2, curious: 1.5, generous: 1.2, distrustful: 0.3 },
      },
      {
        cs: 'Poslechnout {who|ho|ji} a odmítnout',
        out: 'Pocestný pokrčil rameny a odešel. {who} se {who|ušklíbl|ušklíbla}: „Hned jsem {who|věděl|věděla}, že něco nehraje.“',
        effect: { crew: { who: { morale: 3 } } },
        pref: { distrustful: 3, cautious: 2, honest: 1.5, thrifty: 1.2 },
      },
    ],
  },
  {
    id: 'c2-distrustful-count',
    cs: '{who} potají počítá pytle každý večer. „Jen pro jistotu,“ říká. Dnes se číslo shodlo a {who} {who|vypadal|vypadala} skoro zklamaně.',
    when: { trait: 'distrustful' },
    cooldown: 576,
    effect: { res: { morale: 1 } },
  },
  {
    id: 'c2-cheerful-horses',
    cs: '{who} {who|pojmenoval|pojmenovala} oba tažné koně a vymýšlí o nich celé příběhy. Vozka se do toho zapojil s úplně vážnou tváří a večer se u ohně rozhodovalo, který z nich je větší hrdina.',
    when: { trait: 'cheerful' },
    cooldown: 576,
    effect: { res: { morale: 3 }, crew: { all: { morale: 2 } } },
  },
  {
    id: 'c2-calm-stuck',
    cs: 'Vůz se zasekl v hlíně a všichni křičí jeden přes druhého. {who} se {who|sedl|sedla} na kámen, zhluboka se {who|nadechl|nadechla} a čeká, až hluk opadne.',
    when: { trait: 'calm' },
    cooldown: 432,
    choices: [
      {
        cs: 'Poslechnout {who|ho|ji}, až se všichni uklidní',
        out: 'Po chvíli ticha {who} {who|ukázal|ukázala} na tři místa, kde zabrat. Vůz vyjel na první pokus.',
        effect: { res: { cart: -1, morale: 3 }, crew: { who: { morale: 2 } } },
        pref: { calm: 3, handy: 2, cautious: 1.5, hothead: 0.3 },
      },
      {
        cs: 'Zabrat všichni najednou',
        out: 'Vůz se ztěžka odlepil, ale kolo se při tom ohnulo. Nálada klesla.',
        effect: { res: { cart: -4, morale: -3 } },
        pref: { hothead: 3, strong: 2, bold: 2, ambitious: 1.5, calm: 0.3 },
      },
    ],
  },
  {
    id: 'c2-gloomy-storm',
    cs: '{who} tvrdí od rána, že se blíží pohroma. Nepřišla žádná, jen mírné odpoledne, a {who} {who|působil|působila} skoro zklamaně.',
    when: { trait: 'gloomy' },
    cooldown: 432,
    effect: { res: { morale: 2 } },
  },
  {
    id: 'c2-generous-well',
    cs: '{who} chce nechat u studny na rozcestí pár mincí pro příští pocestné. „Někdo je bude potřebovat,“ říká a tváří se, že je to samozřejmost.',
    when: { trait: 'generous', res: { coin: [5, 100000] } },
    cooldown: 576,
    choices: [
      {
        cs: 'Nechat u studny 5 mincí',
        out: 'Mince zacinkaly v dutině kamene. Cestou {who} {who|zpíval|zpívala} a nálada se zvedla.',
        effect: { res: { coin: -5, morale: 5 } },
        pref: { generous: 3, compassionate: 2.5, honest: 1.5, thrifty: 0.2, greedy: 0.1 },
      },
      {
        cs: 'Schovat mince, cesta je dlouhá',
        out: '{who} {who|přikývl|přikývla}, ale {who|neusmál|neusmála} se. Studna zůstala bez daru.',
        effect: { crew: { who: { morale: -3 } } },
        pref: { thrifty: 3, greedy: 2.5, distrustful: 1.5, cautious: 1.2 },
      },
    ],
  },
  {
    id: 'c2-lucky-clover',
    cs: '{who} {who|našel|našla} v trávě čtyřlístek. Nikdo si nepamatuje, kdy naposledy někdo čtyřlístek viděl, a všichni ho musí mít chvíli v ruce.',
    when: { trait: 'lucky', biome: [3, 4, 6] },
    cooldown: 576,
    effect: { res: { morale: 3 }, crew: { who: { morale: 3 } } },
  },
  {
    id: 'c2-greedy-cheese',
    cs: 'Na stole leží poslední kus sýra. {who} na něj hledí tak dlouho, až to zaznamenali všichni.',
    when: { trait: 'greedy' },
    cooldown: 432,
    choices: [
      {
        cs: 'Dát sýr {who|jemu|jí}',
        out: 'Sýr zmizel v mžiku. {who} {who|byl|byla} {who|nadšený|nadšená}, ostatní si povzdechli a rozešli se spát.',
        effect: { res: { morale: -2 }, crew: { who: { morale: 5 } } },
        pref: { lazy: 1.5, distrustful: 1.2, greedy: 2, generous: 0.6 },
      },
      {
        cs: 'Rozdělit sýr na všechny',
        out: 'Každý dostal malý kousek a {who} se {who|tvářil|tvářila}, jako by {who|přišel|přišela} o celý dukát. Ostatní se usmívali.',
        effect: { res: { food: -1 }, crew: { all: { morale: 2 }, who: { morale: -2 } } },
        pref: { honest: 3, generous: 3, compassionate: 2, greedy: 0.2 },
      },
    ],
  },

  // ---- Skills ----
  {
    id: 'c2-nav-stars',
    cs: '{who.role} {who} {who|zvedl|zvedla} hlavu od mapy: „Dnes v noci půjdeme podle hvězd, ráno budeme o půl dne dál.“ Nikdo nepochyboval.',
    when: { skill: { nav: 3 } },
    cooldown: 576,
    effect: { res: { morale: 3, food: 1 } },
  },
  {
    id: 'c2-nav-landmark',
    cs: '{who} se {who|zastavil|zastavila} u osamělého pahorku a tvrdí, že tuhle skálu už {who|viděl|viděla}. Mapa prý něco jiného říká, ale mapa se mýlí.',
    when: { skill: { nav: 2 } },
    cooldown: 576,
    choices: [
      {
        cs: 'Věřit {who|jemu|jí}',
        out: '{who} {who|měl|měla} pravdu: za pahorkem se objevila stará cesta a z ní zkratka. Mapa byla jen špatně zakreslená.',
        effect: { res: { morale: 3, food: 2 }, crew: { who: { morale: 3 } } },
        pref: { sharpeyed: 3, curious: 2, bold: 1.5, calm: 1.2 },
      },
      {
        cs: 'Držet se mapy',
        out: 'Šlo se podle mapy. Cesta byla delší a těžší a {who} se {who|tvářil|tvářila}, že to {who|věděl|věděla}.',
        effect: { res: { food: -4, cart: -2 } },
        pref: { cautious: 3, distrustful: 2, honest: 1.5, stubborn: 1.5 },
      },
    ],
  },
  {
    id: 'c2-nav-sandmap',
    cs: '{who.role} {who} {who|nakreslil|nakreslila} večer do popela hrubou mapu okolí a každému {who|ukázal|ukázala}, kudy se půjde. Plán je jasný a všem se ulevilo.',
    when: { skill: { nav: 4 } },
    cooldown: 576,
    effect: { res: { morale: 4 }, crew: { all: { morale: 1 } } },
  },
  {
    id: 'c2-cook-bread',
    cs: '{who.role} {who} {who|upekl|upekla} chleba v popelu ohniště. Voněl dřív, než byl hotový, a všichni se kolem něj kroužili jako včely.',
    when: { skill: { cook: 2 } },
    cooldown: 432,
    effect: { res: { food: 2, morale: 3 } },
  },
  {
    id: 'c2-cook-spice',
    cs: 'Pocestný s vozíkem nabízí malé váčky s kořením. {who.role} {who} k nim {who|přičichl|přičichla} a {who|zavřel|zavřela} oči.',
    when: { skill: { cook: 3 }, res: { coin: [4, 100000] } },
    weight: 0.8,
    cooldown: 576,
    choices: [
      {
        cs: 'Koupit kořenky za 4 mince',
        out: 'Večeře byla taková, že se o ní povídalo ještě za týden. {who} {who|zářil|zářila} jako slunce.',
        effect: { res: { coin: -4, morale: 5, food: 2 } },
        pref: { generous: 2, cheerful: 2, curious: 2, thrifty: 0.3 },
      },
      {
        cs: 'Obejít se bez nich',
        out: 'Kořenky zůstaly pocestnému. {who} {who|pokrčil|pokrčila} rameny a večeře byla jako vždy.',
        pref: { thrifty: 3, distrustful: 2, modest: 2, stubborn: 1.5 },
      },
    ],
  },
  {
    id: 'c2-cook-kettle',
    cs: '{who.role} {who} {who|vydrhl|vydrhla} měděný kotlík tak, že se v něm zrcadlí nebe. Polévka z něj chutná líp, tvrdí všichni. Nikdo neví, jestli je to pravda.',
    when: { skill: { cook: 4 } },
    cooldown: 576,
    effect: { res: { morale: 3 }, crew: { all: { morale: 1 } } },
  },
  {
    id: 'c2-fix-shoe',
    cs: '{who} {who|přišil|přišila} podrážku botě, která držela jen z vděčnosti. Pak ještě tři další. U vozu se utvořila malá fronta.',
    when: { skill: { fix: 2 } },
    cooldown: 432,
    effect: { res: { morale: 2 }, crew: { all: { morale: 1 } } },
  },
  {
    id: 'c2-fix-rim',
    cs: '{who.role} {who} {who|ukázal|ukázala} na kolo: ráfek je opotřebovaný, ale dá se obrátit. „Teď, nebo až se rozpadne,“ říká klidně.',
    when: { skill: { fix: 3 } },
    cooldown: 576,
    choices: [
      {
        cs: 'Obrátit ráfek hned',
        out: 'Práce trvala hodinu a {who} se u ní {who|zapotil|zapotila}, ale kolo je jako nové.',
        effect: { res: { cart: 7, food: -2 } },
        pref: { handy: 3, hardworking: 2.5, cautious: 2, calm: 1.5, lazy: 0.4 },
      },
      {
        cs: 'Nechat to do příští zastávky',
        out: 'Kolo drží, ale při každém výmolu {who} {who|poslouchá|poslouchá} a mračí se.',
        effect: { res: { cart: -1 } },
        pref: { lazy: 3, ambitious: 2, stubborn: 1.5, bold: 1.2 },
      },
    ],
  },
  {
    id: 'c2-fix-shelf',
    cs: '{who} z odřezků dřeva {who|vyrobil|vyrobila} na vůz poličku na nářadí. Všechno má teď své místo a poprvé za dlouhou dobu se nic nehledá.',
    when: { skill: { fix: 4 } },
    cooldown: 720,
    effect: { res: { cart: 3, morale: 2 } },
  },
  {
    id: 'c2-heal-blisters',
    cs: '{who} {who|obvázal|obvázala} všem puchýře lopuchem a čistým hadříkem. Večer se šlo líp a do rána se mluvilo o botách.',
    when: { skill: { heal: 2 } },
    cooldown: 432,
    effect: { res: { morale: 3 } },
  },
  {
    id: 'c2-heal-nightmare',
    cs: '{who.role} {who} slyší v noci někoho naříkat ze spaní. Jde se podívat a vrací se s vážným výrazem.',
    when: { skill: { heal: 3 } },
    cooldown: 576,
    choices: [
      {
        cs: 'Nechat {who|ho|ji} posedět u spáče do rána',
        out: 'Do svítání {who} {who|držel|držela} spáči ruku a {who|dával|dávala} mu napít. Ráno se spáč probudil klidnější.',
        effect: { res: { food: -1, morale: 4 }, crew: { who: { morale: 2 } } },
        pref: { compassionate: 3, calm: 2, generous: 1.5, lazy: 0.3 },
      },
      {
        cs: 'Nechat spáče spát',
        out: 'Noc byla dlouhá a ráno nikdo nevěděl, jestli se něco dělo. Nálada se mírně zhoršila.',
        effect: { res: { morale: -2 } },
        pref: { lazy: 2.5, quiet: 2, distrustful: 1.5, stubborn: 1.5 },
      },
    ],
  },
  {
    id: 'c2-heal-tea',
    cs: '{who.role} {who} {who|uvařil|uvařila} odvar z kůry a bylin. Chutná hrozně, ale všem se hned zlepšila nálada i dech.',
    when: { skill: { heal: 4 } },
    cooldown: 576,
    effect: { res: { morale: 4 }, crew: { all: { morale: 2 } } },
  },
  {
    id: 'c2-trade-weights',
    cs: 'Obchodník na rozcestí vykládá na stůl závaží, ale {who} {who|zvedl|zvedla} obočí. Něco na těch závažích nesedí.',
    when: { skill: { trade: 2 }, res: { coin: [5, 100000] } },
    weight: 0.8,
    cooldown: 576,
    choices: [
      {
        cs: 'Upozornit ho a vyhandlovat lepší cenu',
        out: 'Obchodník zrudl, ale po chvíli ustoupil. Do vozu přibyl pytel obilí za férovou cenu.',
        effect: { res: { coin: -5, food: 9 }, crew: { who: { morale: 3 } } },
        pref: { honest: 3, thrifty: 2, talkative: 2, bold: 1.5, quiet: 0.5 },
      },
      {
        cs: 'Nechat to být a jít dál',
        out: 'Obchodník se usmál, ale {who} se po zbytek dne nemohl zbavit pocitu, že tam něco zbylo.',
        effect: { crew: { who: { morale: -2 } } },
        pref: { quiet: 2, cautious: 2, lazy: 1.5, timid: 1.5 },
      },
    ],
  },
  {
    id: 'c2-trade-lanterns',
    cs: '{who} se {who|zeptal|zeptala} ve vsi na cenu lampiček a {who|zjistil|zjistila}, že jsou dvakrát dražší než ve městě. „To se dá využít,“ říká a mnoho slov na to nepotřebuje.',
    when: { skill: { trade: 3 }, res: { coin: [10, 100000] } },
    weight: 0.8,
    cooldown: 720,
    choices: [
      {
        cs: 'Využít příležitost',
        out: 'Cestou zpátky se z nákupu stal malý zisk. {who} {who|byl|byla} {who|spokojený|spokojená} a o ceně se pak mluvilo ještě týden.',
        effect: { res: { coin: 8, food: -2 }, crew: { who: { morale: 2 } } },
        pref: { greedy: 2.5, thrifty: 2.5, ambitious: 2, honest: 0.8 },
      },
      {
        cs: 'Nechat to být',
        out: 'Lampičky zůstaly ve vsi a obchod nikdo neuzavřel. {who} {who|mlčel|mlčela}.',
        effect: { crew: { who: { morale: -2 } } },
        pref: { honest: 2, lazy: 2, generous: 1.5, calm: 1.2 },
      },
    ],
  },
  {
    id: 'c2-trade-song',
    cs: '{who.role} {who} {who|vyměnil|vyměnila} u vozu zapomenutou písničku za hrst oříšků. Nikdo nechápe, jak to {who|dokázal|dokázala}, a obchodník odcházel s úsměvem.',
    when: { skill: { trade: 4 } },
    cooldown: 576,
    effect: { res: { food: 3, morale: 2 } },
  },
  {
    id: 'c2-guard-rustle',
    cs: '{who} slyší za vozem šramot. Něco se šourá v trávě a ne a ne přestat.',
    when: { skill: { guard: 2 } },
    cooldown: 432,
    choices: [
      {
        cs: 'Vyrazit s pochodní',
        out: 'Liška s kuřecím stehnem v zubech zmizela v tmě. Škoda byla malá a smíchu bylo hodně.',
        effect: { res: { food: -2, morale: 3 } },
        pref: { bold: 3, curious: 2, strong: 1.5, timid: 0.3 },
      },
      {
        cs: 'Zůstat u vozu a poslouchat',
        out: 'Šramot ustal. Ráno chyběl kus slaniny a v trávě byly drobné stopy.',
        effect: { res: { food: -4 } },
        pref: { cautious: 3, timid: 2, lazy: 2, calm: 1.5 },
      },
    ],
  },
  {
    id: 'c2-guard-drill',
    cs: '{who.role} {who} {who|ukázal|ukázala} ostatním, jak držet hůl, aby ji nikdo nevyrazil z ruky. Večer se cvičilo s hrnci místo štítů a smálo se tomu.',
    when: { skill: { guard: 3 } },
    cooldown: 576,
    effect: { res: { morale: 3 }, crew: { all: { morale: 1 } } },
  },
  {
    id: 'c2-guard-ford',
    cs: 'Na brodu stojí tři muži a tváří se, že tam jen tak čekají. {who.role} {who} už drží ruku na holi a nespouští z nich oči.',
    when: { skill: { guard: 4 }, res: { coin: [5, 100000] } },
    weight: 0.8,
    cooldown: 720,
    choices: [
      {
        cs: 'Projet s vyhrnutými rukávy',
        out: 'Muži se stáhli bez jediného slova. Nikdo se nedotkl ani oje a {who} {who|byl|byla} celý večer nezvykle {who|mlčenlivý|mlčenlivá}.',
        effect: { res: { morale: 4 }, crew: { who: { morale: 3 } } },
        pref: { bold: 3, strong: 3, hothead: 1.5, cautious: 0.5 },
      },
      {
        cs: 'Zaplatit 5 mincí a mít klid',
        out: 'Mince zacinkaly v dlani a muži uhnuli stranou. Brod byl hned volný.',
        effect: { res: { coin: -5, morale: -1 } },
        pref: { cautious: 3, timid: 2, thrifty: 0.5, calm: 1.5, honest: 1.2 },
      },
    ],
  },

  // ---- Trait plus biome ----
  {
    id: 'c2-wanderer-dunes',
    cs: '{who} se {who|zastavil|zastavila} a dlouho se dívá na hřeben duny, za kterým se prý ukrývá něco, co ještě nikdo nepopsal. „Půjdeme se tam podívat,“ říká tiše.',
    when: { trait: 'wanderer', biome: [5] },
    cooldown: 576,
    choices: [
      {
        cs: 'Jít za {who|ním|ní} na hřeben',
        out: 'Za dunou ležela mělká prohlubeň s kamennými terasami, o kterých si nikdo nic nepamatoval. Zpátky se šlo s plnými hlavami.',
        effect: { res: { water: -3, morale: 5 } },
        pref: { wanderer: 3, curious: 3, bold: 1.5, desertwise: 1.5, cautious: 0.4 },
      },
      {
        cs: 'Držet se vyšlapané stopy',
        out: 'Duna zůstala za vámi, vysoká a hladká. {who} se {who|ohlédl|ohlédla} a pak se {who|vydal|vydala} dál.',
        effect: { crew: { who: { morale: -3 } } },
        pref: { cautious: 2.5, ambitious: 2, stubborn: 1.5, lazy: 1.5 },
      },
    ],
  },
  {
    id: 'c2-strong-boulder',
    cs: 'Cestu zatarasil balvan, který se utrhl z útesu. {who} k němu {who|přistoupil|přistoupila}, {who|obešel|obešela} ho dokola a {who|zvedl|zvedla} obočí.',
    when: { trait: 'strong', biome: [8, 6] },
    cooldown: 432,
    choices: [
      {
        cs: 'Nechat {who|ho|ji} balvan odvalit',
        out: 'S heknutím a dlouhým vydechnutím se balvan pohnul a skutálel do rokle. {who} {who|si otřel|si otřela} čelo a ani se {who|nezadýchal|nezadýchala}.',
        effect: { res: { food: -2, morale: 3 }, crew: { who: { morale: 4 } } },
        pref: { strong: 3, bold: 2, hardworking: 1.5, lazy: 0.4 },
      },
      {
        cs: 'Objet balvan po svahu',
        out: 'Objížďka byla strmá a každý metr se musel vyvažovat. Vůz zůstal celý, ale ztracený čas se vrátit nedal.',
        effect: { res: { food: -3, morale: -1 } },
        pref: { cautious: 3, timid: 2, calm: 1.5, handy: 1.2 },
      },
    ],
  },
  {
    id: 'c2-hardworking-marsh',
    cs: '{who} {who|celý den nosil|celý den nosila} větve a rohože pod kola, aby vůz v močálu neuvízl. Večer {who} sotva zvedá ruce k misce, ale usmívá se.',
    when: { trait: 'hardworking', biome: [7] },
    cooldown: 576,
    effect: { res: { cart: 2, morale: 2 }, crew: { who: { morale: -4 } } },
  },
  {
    id: 'c2-cautious-snow',
    cs: '{who} {who|navrhl|navrhla} jít ve vyšlapaných stopách předchozího poutníka. „Sníh klame,“ {who|říká|říká}. „Nemusíme vědět, co je pod ním, když to ví někdo před námi.“',
    when: { trait: 'cautious', biome: [9] },
    cooldown: 576,
    choices: [
      {
        cs: 'Jít ve stopách',
        out: 'Stopy vedly přes zmrzlý potok, kde sníh nesl. Vůz projel bez jediné trhliny a {who} se {who|usmíval|usmívala}.',
        effect: { res: { food: -1, cart: 1, morale: 2 }, crew: { who: { morale: 3 } } },
        pref: { cautious: 3, timid: 2, calm: 2, honest: 1.5, bold: 0.4 },
      },
      {
        cs: 'Zkusit to přímo, je to blíž',
        out: 'Sníh se prolomil pod předním kolem a vůz se zhoupl. Dostal se ven, ale nepřišel o jedinou starost.',
        effect: { res: { cart: -4, morale: -2 } },
        pref: { bold: 3, ambitious: 2, hothead: 2, stubborn: 1.5, cautious: 0.2 },
      },
    ],
  },
];
