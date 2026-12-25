// Town data. No logic here, see js/town.js. Czech text; town names are English and never decline,
// so they only appear in the nominative, after a noun ("město Hawkwood") or in a fixed phrase.
// Biome ids: 0 deep water, 1 ford, 2 beach, 3 plains, 4 forest, 5 desert, 6 hills, 7 marsh, 8 mountain, 9 snow.
// Prices are in coins per bundle; every number is a first guess for item 18 to tune.

export const TOWN = {
  DELAY_STEPS: 36,        // the caravan stands in a town this long (6 h); then the crew does its own errands and moves on
  CREW_MAX: 8,            // the caravan never grows past this
  BUNDLE: 30,             // units of food, water or cart condition per purchase or sale
  PRICE: { food: 8, water: 5, cart: 10 },       // coins per bundle in an average town, before the trade discount
  SELL_RATE: 0.5,         // what a bundle sells for, against the price (so buying and selling again never pays)
  TRADE_DISCOUNT: 0.04,   // price cut per point of the best trade skill (0-5), at most 20 %
  INN_PER_HEAD: 2,        // coins per person for a night at the inn
  CAMP_MORALE: 4,         // camping outside the walls: caravan morale and each person's
  INN_MORALE: 12,         // a night at the inn: caravan morale...
  INN_CREW_MORALE: 10,    // ...and each person's
  TRADE_BASE: 8,          // coins earned by trading goods from the cart, before wealth and skill
  TRADE_PER_SKILL: 0.2,   // +20 % per point of the best trade skill
  RECRUIT_BASE: 25,       // coins a recruit asks in an average town
  HEARD_RADIUS: 4,        // tiles revealed around a town the caravan has heard of
  POOL: 8,                // people offered on departure day; CREW_SIZE (crew.js) of them set out
  START_FOOD: 35,         // stores before departure: the purse has to fill the wagon
  START_WATER: 35,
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

// Departure day in the home town.
export const DEPART = {
  meta: 'Před cestou',
  prompt: 'Sestavte posádku, naložte vůz a vyrazte.',
  hint: 'Co nenaložíte teď, budete shánět cestou. Když se neozvete, posádka asi za šest hodin vyrazí sama.',
  crew: 'Posádka',
  crewSub: 'Kdo pojede',
  veteran: 'Z minulé cesty. Jede s vámi.',
  go: 'Vyrazit na cestu',
  more: 'Chybí lidé',
  waiting: 'Posádka vyrazí sama za',
};

// Rumours. {town} {dir} {dir} {km} {terrain} {dest} are filled in by js/town.js; town names stay in the nominative.
// town: about a neighbouring town (lifts the fog there). dest: about the destination. tale: flavour, by the biome of the town
// (2 beach, 3 plains, 4 forest, 5 desert, 6 hills, 7 marsh, 8 mountain, 9 snow) plus `default`, which every town can tell.
// Tales are chosen by index, so appending is safe; reordering changes which tale a given seed hears.
export const RUMOURS = {
  town: [
    'V hospodě se mluví o městě {town}. Prý leží {km} na {dir}. Cesta tam: {terrain}.',
    'Povozník vypráví o městě {town}: {km} na {dir}. Cestou prý uvidíte: {terrain}.',
    'Stará žena se zmiňuje o městě {town}. Ležet má {km} na {dir}. Cesta tam: {terrain}.',
    'Povozník se u piva zmiňuje o městě {town}: {km} na {dir}. Cestou uvidíte: {terrain}.',
    'Na zdi hospody visí kus staré mapy. Označuje město {town}, {km} na {dir}. Cesta tam: {terrain}.',
    'Dvě ženy u studny se přou o městě {town}. Jedna tvrdí, že leží {km} na {dir}. Cesta tam: {terrain}.',
    'Kupec s plným vozem přijel z města {town}. Říká, že leží {km} na {dir}. Cestou prý projedete: {terrain}.',
    'Pocestný zmiňuje město {town}. Prý {km} na {dir}, a cesta tam vede přes: {terrain}.',
    'Mladý posel s brašnou roznáší novinky. Z města {town}, které leží {km} na {dir}, ale dnes nic nepřišlo. Cesta tam: {terrain}.',
    'Starý kupec vypráví o městě {town}, {km} na {dir}. Pamatuje si hlavně: {terrain}.',
    'Hospodská nalévá a mezitím povídá o městě {town}. Je prý {km} na {dir}. Cesta tam: {terrain}.',
    'Děti si hrají na karavanu a pokřikují jméno města {town}. Prý leží {km} na {dir}. Cestou: {terrain}.',
    'Kovář zmiňuje, že koupil kladivo ve městě {town}. Prý {km} na {dir}. Cesta tam vede přes: {terrain}.',
    'Na lavici před hospodou sedí poutník a vypráví o městě {town}: {km} na {dir}. Cesta tam: {terrain}.',
    'Bard hraje píseň o městě {town}, které prý leží {km} na {dir}. Cesta k němu: {terrain}.',
  ],
  dest: [
    'Dlouhá cesta do města {dest} prý vede na {dir}. Do cíle zbývá asi {km}.',
    'Obchodník tvrdí, že město {dest} leží na {dir}. Zbývá asi {km}.',
    'Pocestný se zmiňuje o městě {dest}, kam míříte. Leží prý na {dir}, asi {km} odsud.',
    'Hospodský mluví o městě {dest}: „Na {dir}, asi {km}. Nepospíchejte.“',
    'Starý obchodník tvrdí, že cesta do města {dest} vede na {dir}. Zbývá prý asi {km}.',
    'U stolu se šeptá o městě {dest}. Údajně leží na {dir}, asi {km} daleko.',
    'Poutník s hůlkou ukazuje na {dir}. Tam prý leží město {dest}, vzdálené asi {km}.',
    'Kdosi na dvoře říká, že město {dest} se pozná podle dýmu nad střechami. Je to na {dir}, asi {km}.',
    'Žena s košem jablek radí: na {dir}, asi {km}, a dojdete do města {dest}.',
    'Kupec balí věci a mluví o městě {dest}: na {dir}, zbývá asi {km}.',
  ],
  tale: {
    default: [
      'Hospodský mluví o dlouhé cestě: kdo jde pomalu, dojde dál.',
      'Dva povozníci se hádají, která cesta je kratší. Nakonec se dohodnou, že žádná.',
      'U sousedního stolu někdo tvrdí, že viděl na cestě bílou lišku.',
      'Starý voják u krbu tvrdí, že nejlepší cesta je ta, kterou jste ještě nešli.',
      'Pekařka říká, že poslední krajíc chleba chutná nejlíp, protože se na něj člověk nejvíc těší.',
      'Dítě u studny se ptá, jestli má cesta konec. Nikdo mu nedokáže odpovědět.',
      'Kovář tvrdí, že dobrý vůz se pozná podle toho, jak tiše skřípe.',
      'Povozník z jihu vypráví o rozcestí, kde se prý cesty dělí podle nálady toho, kdo jde.',
      'U sousedního stolu se hraje o mince. Vyhrává ten, kdo mlčí nejdéle.',
      'Stará žena radí: nevyrážejte, když vám někdo zazpívá smutnou píseň.',
      'Hostinský přísahá, že po dešti chutná pivo líp. Nikdo se s ním nehádá.',
      'Kdosi se zmiňuje o bílém jelenu, který prý chodí lesy i pláněmi. Komu se ukáže, tomu se cesta vyjasní.',
      'Dva obchodníci se dohadují o ceně soli. Shodnou se jedině na tom, že je všude drahá.',
      'Poutník říká, že cesta je jako řeka: někdy hladká, někdy se vzdouvá, ale vždycky vede dál.',
      'V koutě sedí muž s mapou, kterou prý nakreslil vlastní rukou. Nikdo jí nerozumí, ani on.',
      'Bába u okna tvrdí, že člověk dojde tam, kam si nese příběh.',
      'Mladý pastýř se chlubí, že zná všechny hvězdy podle jmen. Pojmenoval je sám.',
      'Hostinský šeptá, že pod jeho hospodou prý kdysi přespávali králové. Nikdo to nepotvrdil.',
      'Povozník tvrdí, že na každé cestě je jedno místo, kde se člověku zachce vrátit. Stačí ho přejít.',
      'U bran se vypráví o karavaně, která prý šla sedm let a nikdy nedošla. Šla totiž v kruhu.',
      'Opálený pocestný říká, že voda chutná nejlíp tehdy, když o ni musíte prosit.',
      'Vdova u stolu radí: nechte na cestě kousek chleba. Někdo se z něj může najíst.',
      'Děti si šeptají o mulách, které prý hledají nové pány. Nikdo neví, kdo je k tomu vede.',
      'Na zdi hospody je nápis: Kdo spěchá, nikam nedojde. Nikdo se s ním nehádá.',
      'Žebrák u dveří tvrdí, že pamatuje dobu, kdy tu ještě žádná cesta nebyla.',
      'Starý hospodský říká, že dobrou posádku poznáte podle toho, že spolu umí mlčet.',
      'Ze dvora se ozývá kladivo. Prý tam kovář spravuje i vzpomínky, ale jen za předem zaplacené mince.',
      'Obchodník s kořením tvrdí, že existuje koření, které chutná po domově. Hledá ho už dvacet let.',
      'Hudebník ladí loutnu a vzpomíná, že nejkrásnější písně se rodí na rozcestích.',
      'Stařena v koutě říká, že cesta si pamatuje každého, kdo po ní šel. A občas vrací pozdravy.',
    ],
    2: [
      'Rybáři z pobřeží říkají, že voda dnes voní po dešti.',
      'Rybáři mluví o zvláštní zátoce, kde se na ztroskotaných lodích prý rodí nové příběhy.',
      'Dítě na molu sbírá mušle a tvrdí, že každá z nich pamatuje jedno moře.',
      'Starý námořník říká, že vlny mluví, jen se nikdo neodváží poslouchat.',
      'V přístavu se povídá o kočce, která chodí z lodi na loď a sama si vybírá kapitány.',
    ],
    3: [
      'Na pláni prý vítr nese hlasy z dálky.',
      'Pastýři na pláni říkají, že tráva zná cestu lépe než kdokoli z nás.',
      'Na rovině prý bývá bouři vidět dva dny dopředu. Přesto na ni nikdo není připraven.',
      'Sedlák vypráví o osamělém stromu, pod kterým se prý nikdy nepohádá žádný pár.',
      'Povozníci si stěžují, že se na pláni nedá zabloudit, a přesto se tu ztrácí nejvíc lidí.',
      'Děti z vesnic u cesty prý vítají karavany květinami. Dělají to už po generace.',
      'Starý pastýř tvrdí, že na větrné pláni slyšíte hlas z druhého konce světa. Stačí se zeptat a počkat.',
      'Žena u okna říká, že pláň je nejtišší místo na světě. Když dost dlouho mlčíte, uslyšíte i vlastní myšlenky.',
    ],
    4: [
      'Dřevorubci hlásí, že les je dnes nezvykle tichý.',
      'Dřevorubci říkají, že les si pamatuje každý pád stromu. A mstí se jen tomu, kdo kácí bez důvodu.',
      'V lese prý bydlí poustevník, který přijímá hosty, ale za nocleh chce sůl.',
      'Lovci šeptají o stopách, které se objeví jen za svítání a zmizí, jakmile na ně padne světlo.',
      'Houbaři tvrdí, že po dešti vyrostou v hlubokém lese houby s kloboukem velkým jako štít.',
      'Dítě z lesní vsi tvrdí, že stromy v noci mění místa. Ráno cesta vede jinudy.',
      'Starý lovec varuje: hluboko v lese nezpívejte. Les ví, kdo se k němu hlásí.',
      'Pytláci prý táboří u dvou dubů, které rostou z jednoho kořene. Kdo je potká, má být zdvořilý.',
      'Uhlíř vypráví, že les zpívá, když se mu stýská. Je to jemný hukot, který uslyšíte, až když přestanete mluvit.',
    ],
    5: [
      'Karavaníci z pouště radí: pijte dřív, než dostanete žízeň.',
      'Velbloudáři věří, že poušť je živá a každou noc si trochu přeskládá duny. Proto je cesta pokaždé jiná.',
      'V oáze prý žije stařec, který rozumí větru. Řekne, kdy přijde bouře, a nikdy se nezmýlí.',
      'Poutníci vyprávějí o kostře velblouda, která u cesty sedí vzpřímeně už sto let.',
      'Karavanář radí: nikdy nenásledujte jezero, které se hýbe.',
      'V horkých nocích prý zpívá písek. Kdo to uslyší, ten se vrátí, ať chce, nebo ne.',
      'Nomádi v modrých rouškách prý vyměňují vodu za příběhy. Hodně vody, hodně příběhů.',
      'Studna na rozcestí je prý tak hluboká, že její dno nikdo neviděl. Ozvěna se vrací po třech dnech.',
      'Kdo se v poušti zastaví na poledne, žije déle. Kdo nezastaví, má slavnější příběh.',
    ],
    6: [
      'Pastýři z kopců říkají, že mlha zítra vystoupá až ke stezkám.',
      'Pastýři tvrdí, že kameny na návrších jsou zkamenělé ovce, které se ztratily ve větru.',
      'Na kopcích prý přebývá duch strážní věže a trestá jen pyšné.',
      'Horský povozník říká, že nejhorší není stoupání, ale pohled zpátky, kdy se vám sevře srdce.',
      'Prý je na hřebeni pramen, který chutná jinak podle toho, kdo se z něj napije.',
      'Dva bratři z vrchoviny se přou o to, který kopec je vyšší. Oba mají pravdu a oba se mýlí.',
      'Starý pastýř zná zkratku přes sedlo, ale prozradí ji jen tomu, kdo mu přinese dobrý sýr.',
      'Horská stezka je prý nejkrásnější právě tam, kde je nejužší.',
    ],
    7: [
      'V bažině prý v noci svítí světla. Nikdo nechce říct, čí jsou.',
      'V močálu prý svítí světla, která vedou k pokladu. Nebo do bahna. Nikdo si nepamatuje, ke kterému.',
      'Rybář z bažiny tvrdí, že žáby kvákají podle toho, kdo se blíží. Dnes kvákaly vesele.',
      'Znalci bažin říkají, že cesta je pevná tam, kde roste rákos. Ale ne vždy.',
      'Pijavice prý vycítí smutek. Kdo je smutný, toho kousnou první.',
      'Starý převozník říká, že mlha nad bažinou je dech spícího obra. Je lepší ho nebudit.',
      'Rybáři varují před starou lávkou. Vypadá pevně a chce se jí věřit, ale unese jen tolik, kolik se kdo odváží.',
      'V bažině prý přebývá někdo, kdo vrací ztracené věci. Za cenu, o které se nemluví.',
      'Děti z vesnice u bažiny učí karavany, kde je pevná půda. Chtějí za to jediný příběh.',
    ],
    8: [
      'Horalé říkají, že hory se hněvají jen na ty, kdo na ně křičí. Ostatním ukazují cestu.',
      'Na vysokém sedle stojí mohyla z plochých kamenů. Každý kámen nese značku někoho, kdo šel před vámi.',
      'Horští vůdci radí: v mlze se držte stěny. Skála neuhne.',
      'Orel, který krouží nad průsmykem, prý nosí dobré zprávy. Aspoň to tvrdí jeho přátelé.',
      'V horách prý visí lanový most, který drží jen proto, že se na něj nikdo nedívá příliš dlouho.',
      'Starý horal říká, že vzduch ve výšce chutná jako zima a kámen. Prý si na to zvyknete.',
      'Vůdce karavan z hor radí: do sedla se jde dřív, než vyleze slunce, dokud sníh drží pohromadě.',
    ],
    9: [
      'Poutníci z hor říkají, že sníh slyší každé slovo. Proto se tam mlčí.',
      'Kdosi vypráví o poutníkovi, který usnul ve sněhu s úsměvem. Nikdo nevěděl, čemu se smál.',
      'Nad bílými pláněmi prý jednou za čas zazvoní zvonek. Nikdo neví odkud, ale všichni se ohlédnou.',
      'Kdo se zahrabe do sněhu, zjistí, že hřeje překvapivě dobře. Aspoň to tvrdí ti, kdo to přežili.',
    ],
  },
};

// Czech words for the eight directions (the same as the crossroads panel) and for the terrain list of a road.
export const COMPASS = ['východ', 'severovýchod', 'sever', 'severozápad', 'západ', 'jihozápad', 'jih', 'jihovýchod'];
