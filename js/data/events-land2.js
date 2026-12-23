// Event deck, part 4: more of the land. Biome events (1 ford, 2 beach, 3 plains, 4 forest, 5 desert, 6 hills, 7 marsh,
// 8 mountain, 9 snow) and events for roads, ruins, animals and traces of other travellers. Data only, no logic.
// Field reference: the header of js/events.js. Czech text, English names only in the nominative.

export const EVENTS_LAND2 = [
  // ---- Plains ----
  {
    id: 'l2-plains-windmill',
    cs: 'Na pahorku stojí opuštěný větrný mlýn. Křídla se líně otáčejí a z otevřených dveří vane vůně staré mouky. {who} se do nich zadívá a čeká, co řeknete.',
    when: { biome: [3] },
    cooldown: 432,
    choices: [
      {
        cs: 'Přespat uvnitř mlýna',
        out: 'Mlýn vrzal celou noc, ale nad hlavou byla střecha a v koutě suché pytle. Spalo se neobvykle dobře.',
        effect: { res: { food: -3, morale: 3 } },
        pref: { lazy: 2.5, calm: 2, cautious: 1.5, plainsborn: 1.5, ambitious: 0.4 },
      },
      {
        cs: 'Vzít pár trámů a jet dál',
        out: 'Trámy se k vozu hodily, ale mlýn za vámi vypadal ještě opuštěněji než předtím.',
        effect: { res: { cart: 4, morale: -1 } },
        pref: { handy: 2.5, thrifty: 2, greedy: 1.5, honest: 0.5, compassionate: 0.5 },
      },
    ],
  },
  {
    id: 'l2-plains-scarecrow',
    cs: 'Uprostřed pole stojí strašák v kabátě, který patřil někomu mnohem většímu. {who} se mu {who|uklonil|uklonila} a celý vůz se rozesmál.',
    when: { biome: [3] },
    cooldown: 432,
    effect: { res: { morale: 1 }, crew: { who: { morale: 1 } } },
  },
  {
    id: 'l2-plains-harvest',
    cs: 'U cesty se na poli shromáždili žnec a jeho rodina. Sekery se blýskají a plachty obilí padají jedna po druhé. Muž na vás mává: každá ruka se hodí.',
    when: { biome: [3] },
    cooldown: 432,
    choices: [
      {
        cs: 'Pomoct s žněmi půl dne',
        out: 'Do večera mělo každé záda stejnou barvu jako pole. Rodina vám dala za odměnu pytel obilí a hrnec polévky.',
        effect: { res: { food: 9, morale: -3 } },
        pref: { hardworking: 3, strong: 2, generous: 1.5, plainsborn: 2, lazy: 0.2 },
      },
      {
        cs: 'Popřát hodně zdaru a jet dál',
        out: 'Žnec se uklonil a vrátil se k práci. Za vámi se ještě dlouho ozývalo cvakání kosy.',
        pref: { ambitious: 2, lazy: 2, stubborn: 1.5, wanderer: 1.5 },
      },
    ],
  },
  {
    id: 'l2-plains-dust',
    cs: 'Cesta je suchá jako dlaň a každé kolo zvedá oblak jemného prachu. Zuby skřípou a v hrdle se drží pocit, že se člověk nikdy nenapije dosyta.',
    when: { biome: [3], weather: ['clear', 'wind', 'heat'] },
    cooldown: 288,
    effect: { res: { water: -3, morale: -1 } },
  },
  {
    id: 'l2-plains-milestone',
    cs: 'U cesty stojí kamenný milník, hustě pokrytý vyrytými jmény. Mnozí tu zastavili a nechali po sobě stopu. {who} už třímá nůž.',
    when: { biome: [3, 6] },
    cooldown: 576,
    choices: [
      {
        cs: 'Vyrýt do kamene jména posádky',
        out: 'Do kamene přibylo několik nových znaků. Nikdo neví, kdo je jednou přečte, ale všem se ulevilo.',
        effect: { res: { food: -2, morale: 4 } },
        pref: { homesick: 2, cheerful: 2, talkative: 1.5, wanderer: 1.5, superstitious: 1.5, quiet: 0.5 },
      },
      {
        cs: 'Jen se na jména podívat a jít dál',
        out: 'Chvíli se četla jména cizích lidí. Pak se vůz pohnul a milník zůstal tam, kde byl.',
        effect: { res: { morale: 1 } },
        pref: { modest: 2, quiet: 2, cautious: 1.5, ambitious: 1.5 },
      },
    ],
  },

  // ---- Forest ----
  {
    id: 'l2-forest-fox',
    cs: 'Na pasece sedí liška a bez jediné známky strachu sleduje vůz. Jakmile {who} {who|zvedl|zvedla} ruku na pozdrav, zívla a zmizela v kapradí.',
    when: { biome: [4] },
    cooldown: 288,
    effect: { res: { morale: 1 } },
  },
  {
    id: 'l2-forest-honey',
    cs: 'V dutině starého dubu hučí včely. Z kůry po straně se line zlatá stopa medu a vůz se na chvíli zastavil dřív, než kdokoli stihl cokoli říct.',
    when: { biome: [4] },
    cooldown: 432,
    choices: [
      {
        cs: 'Vykouřit včely a vybrat med',
        out: 'Kouř a trpělivost zabraly, ale pár žihadel si odneslo půl vozu. Med byl tmavý a těžký.',
        effect: { res: { food: 9, morale: -3 } },
        pref: { bold: 2, forestfriend: 2, greedy: 2, handy: 1.5, timid: 0.2, cautious: 0.5 },
      },
      {
        cs: 'Nechat včely na pokoji',
        out: 'Strom zůstal za vámi, zlatý a hučící. Med byl ostatně jen vůně.',
        effect: { res: { morale: 1 } },
        pref: { cautious: 2.5, timid: 2.5, honest: 1.5, forestfriend: 1.5, calm: 1.5 },
      },
    ],
  },
  {
    id: 'l2-forest-marks',
    cs: 'Na kmenech stromů jsou svisle vyřezány tři zářezy, vždy ve výši ramen. Vedou stezkou hlouběji do lesa. Nikdo nepoznává, kdo je tu nechal.',
    when: { biome: [4] },
    cooldown: 576,
    choices: [
      {
        cs: 'Jít po zářezech',
        out: 'Značky vedly k zapomenuté čistince s jabloní plnou plodů. Mrazilo vás, kdo ji tu vysadil.',
        effect: { res: { food: 6, morale: 1 } },
        pref: { curious: 3, wanderer: 2, forestfriend: 2, bold: 1.5, superstitious: 0.3 },
      },
      {
        cs: 'Držet se hlavní cesty',
        out: 'Zářezy zůstaly za vámi a nikdo si je už nevybavil.',
        pref: { cautious: 2.5, superstitious: 2.5, stubborn: 1.5, ambitious: 1.5, timid: 2 },
      },
    ],
  },
  {
    id: 'l2-forest-charcoal',
    cs: 'Na mýtině doutná milíř a kolem něj chodí uhlíř černý jako smola. Zdraví vás kývnutím a hlavu zvedá jen tehdy, když zaslechne skřípavé kolo vozu.',
    when: { biome: [4], res: { food: [10, 100] } },
    cooldown: 576,
    choices: [
      {
        cs: 'Přisednout a vyměnit chléb za uhlí a teplo',
        out: 'Uhlíř mlčel, ale chlebem nepohrdl. U milíře bylo teplo a noc byla krátká.',
        effect: { res: { food: -5, morale: 3 } },
        pref: { calm: 2, quiet: 2, generous: 1.5, lazy: 1.5, forestfriend: 1.5, ambitious: 0.4 },
      },
      {
        cs: 'Pozdravit a pokračovat',
        out: 'Uhlíř kývl a vrátil se k ohni. Dlouho za vámi voněl kouř.',
        pref: { ambitious: 2, thrifty: 2, stubborn: 1.5, distrustful: 1.2 },
      },
    ],
  },
  {
    id: 'l2-forest-dark',
    cs: 'Koruny stromů se tu spojují tak hustě, že i v poledne je šero jako po soumraku. Nikdo nemluví hlasitěji než šeptem a koně nervózně stříhají ušima.',
    when: { biome: [4], weather: ['cloud', 'fog', 'rain'] },
    cooldown: 288,
    effect: { res: { morale: -3 } },
  },

  // ---- Desert ----
  {
    id: 'l2-desert-salt',
    cs: 'Cesta se na hodinu mění v solnou pláň. Tvrdá a bílá kůra pod koly praská jako led a v trhlinách se třpytí krystaly soli.',
    when: { biome: [5] },
    cooldown: 432,
    choices: [
      {
        cs: 'Nabrat do pytlů sůl na prodej',
        out: 'Sůl je těžká a žíznivá. Voda ubývala rychleji, ale pytle se v ceně vyplatí.',
        effect: { res: { coin: 8, water: -5 } },
        pref: { greedy: 3, thrifty: 2, hardworking: 1.5, desertwise: 1.2, lazy: 0.3 },
      },
      {
        cs: 'Přejet pláň bez zdržování',
        out: 'Slunce od bílé země bolelo v očích, ale pláň se za pár hodin změnila zpět v písek.',
        pref: { cautious: 2, ambitious: 2, stubborn: 1.5, honest: 1.2 },
      },
    ],
  },
  {
    id: 'l2-desert-song',
    cs: 'Vítr přešel přes hřeben duny a písek se rozezněl nízkým, táhlým tónem. Zní to jako smyčec na prázdné lahvi. Všichni na chvíli zastavili.',
    when: { biome: [5], weather: ['clear', 'wind'] },
    cooldown: 432,
    effect: { res: { morale: 2 } },
  },
  {
    id: 'l2-desert-overhang',
    cs: 'Skalní převis vrhá souvislý stín dlouhý jako stodola. V jeho chladu je cítit minulost: staré černé skvrny po ohništích, rudý nápis, který už nikdo nepřečte.',
    when: { biome: [5, 6] },
    cooldown: 432,
    choices: [
      {
        cs: 'Odpočinout si ve stínu',
        out: 'Půl dne se leželo na studeném kameni. Žízeň povolila a hlavy se vyjasnily.',
        effect: { res: { water: -3, morale: 4 } },
        pref: { lazy: 3, cautious: 2, calm: 2, desertwise: 1.2, ambitious: 0.3 },
      },
      {
        cs: 'Využít chladu a jet dál',
        out: 'Odpoledne se šlo pomalu, ale pevně. Stín zůstal za vámi, stále chladný.',
        effect: { res: { morale: -1 } },
        pref: { ambitious: 2.5, stubborn: 2, bold: 1.5, hardworking: 1.2 },
      },
    ],
  },
  {
    id: 'l2-desert-lizards',
    cs: 'Mezi kameny se vyhřívají ještěrky, nehybné jako vyřezané. Jakmile {who} {who|vkročil|vkročila} do stínu vozu, rozprchly se jako kapky vody na pánvi. Večer se u ohně chvíli vyprávělo.',
    when: { biome: [5] },
    cooldown: 288,
    effect: { res: { morale: 1, food: 1 } },
  },
  {
    id: 'l2-desert-serai',
    cs: 'Z písku vyčnívají zdi zaniklého karavanseraje. Nádvoří je zasypané, ale ve sklepě pod jednou z arkád zůstala neporušená klenba.',
    when: { biome: [5] },
    weight: 0.7,
    cooldown: 576,
    choices: [
      {
        cs: 'Sestoupit do sklepa a prohledat ho',
        out: 'Sklep byl chladný a plný pavučin. Našla se špatně uzavřená truhla s drobnými mincemi a džbán plný starého octa.',
        effect: { res: { coin: 8, morale: 1, water: -3 } },
        pref: { curious: 3, greedy: 2.5, bold: 2, desertwise: 1.2, superstitious: 0.2, timid: 0.3 },
      },
      {
        cs: 'Zůstat nad zemí a jít dál',
        out: 'Zdi byly rychle za zády. Nikdo se tam nechtěl vrátit.',
        pref: { cautious: 2.5, superstitious: 3, timid: 2.5, ambitious: 1.5 },
      },
    ],
  },

  // ---- Hills ----
  {
    id: 'l2-hills-stones',
    cs: 'Na návrší stojí kruh osmi kamenů, každý vyšší než člověk. Uvnitř kruhu je větru méně, tráva je tam měkká a skoro by se dalo uvěřit, že je to místo na odpočinek.',
    when: { biome: [6] },
    weight: 0.8,
    cooldown: 576,
    choices: [
      {
        cs: 'Zastavit se uvnitř kruhu',
        out: 'Ticho v kruhu bylo zvláštní, husté. Spalo se hluboko a nikdo se neprobudil mrzutý.',
        effect: { res: { food: -3, morale: 4 } },
        pref: { superstitious: 2, calm: 2, curious: 2, highlander: 1.5, lazy: 1.5, cautious: 0.8 },
      },
      {
        cs: 'Obejít kruh a nechat ho na pokoji',
        out: 'Cesta vedla po obvodu návrší. Kameny za vámi stály beze změny a vítr o nich mlčel.',
        effect: { res: { morale: 1 } },
        pref: { superstitious: 2.5, cautious: 2, distrustful: 1.5, ambitious: 1.5 },
      },
    ],
  },
  {
    id: 'l2-hills-terraces',
    cs: 'Svahy jsou prořezány schody starých teras. Dávno už se tu nic nepěstuje, ale kamenné zídky drží dodnes a vítr v nich hraje zvláštní, trpělivou melodii.',
    when: { biome: [6], progress: [0.1, 1] },
    cooldown: 432,
    effect: { res: { morale: 1 } },
  },
  {
    id: 'l2-hills-goat-path',
    cs: 'Hlavní cesta se klikatí kolem celé hory, ale po kozí stezce by se dalo jít přímo. Je užší, než by vůz snesl, a občas zmizí v suti.',
    when: { biome: [6, 8] },
    cooldown: 432,
    choices: [
      {
        cs: 'Vést vůz po kozí stezce',
        out: 'Kola se na několika místech zachytila o kámen a bylo třeba je ručně vytáhnout. Ušetřil se ale kus dne.',
        effect: { res: { cart: -6, food: 2, morale: -1 } },
        pref: { bold: 2.5, ambitious: 2.5, highlander: 2, handy: 1.5, cautious: 0.3 },
      },
      {
        cs: 'Zůstat na hlavní cestě',
        out: 'Cesta byla dlouhá a pomalá, ale kola se otáčela hladce.',
        effect: { res: { food: -5 } },
        pref: { cautious: 3, lazy: 2, calm: 1.5, timid: 2 },
      },
    ],
  },
  {
    id: 'l2-hills-heather',
    cs: 'Celé svahy jsou potažené vřesem, fialovým jako zimní soumrak. Vůně medu mísí se zápachem rozdrcené zeleně pod koly a včely se nechtějí pustit z květů.',
    when: { biome: [6] },
    cooldown: 288,
    choices: [
      {
        cs: 'Nasbírat vřes na lože',
        out: 'Z vřesu se udělalo měkké lože pod plachtou. Ráno bylo v kostech teplo a v nose zbyla sladkost.',
        effect: { res: { morale: 3, food: -2 } },
        pref: { lazy: 2, calm: 2, compassionate: 1.5, highlander: 1.5, cheerful: 1.2 },
      },
      {
        cs: 'Jít dál, vřes není potřeba',
        out: 'Vřes zůstal za vámi a jeho vůně vás provázela ještě hodinu.',
        pref: { ambitious: 2, stubborn: 2, thrifty: 1.2, hardworking: 1.2 },
      },
    ],
  },
  {
    id: 'l2-hills-kiln',
    cs: 'Za ohybem cesty stojí vápenka, napůl zřícená, ale jedna pec je ještě celá. Uvnitř je suchý prostor a na stěnách sazemi nakreslené značky.',
    when: { biome: [6, 8, 4] },
    cooldown: 576,
    choices: [
      {
        cs: 'Přečkat noc v peci',
        out: 'V peci bylo teplo, kamenné stěny dlouho držely žár. Ráno všichni voněli po kouři, ale spali.',
        effect: { res: { food: -3, morale: 4 } },
        pref: { lazy: 2.5, cautious: 2.5, calm: 2, timid: 1.5, ambitious: 0.4 },
      },
      {
        cs: 'Vzít ze zdi pár cihel a jet dál',
        out: 'Cihly se hodily na podložení kol, ale ve zdi po nich zůstala díra, jako po vytrženém zubu.',
        effect: { res: { cart: 3, morale: -1 } },
        pref: { handy: 2.5, thrifty: 2, greedy: 1.5, honest: 0.5 },
      },
    ],
  },

  // ---- Marsh ----
  {
    id: 'l2-marsh-heron',
    cs: 'V mělké vodě stojí volavka a trpělivě čeká. Vůz projel kolem sotva na délku biče a ona se ani nehnula, jen otočila hlavu.',
    when: { biome: [7] },
    cooldown: 288,
    effect: { res: { morale: 1 } },
  },
  {
    id: 'l2-marsh-peat',
    cs: 'U cesty leží hromady rašeliny nařezané do pravidelných cihel a vyschlé na slunci. Nikde ani živáčka, jen jedna hrubě sbitá bouda s uhasínajícím ohništěm.',
    when: { biome: [7] },
    cooldown: 432,
    choices: [
      {
        cs: 'Vzít si pár cihel na oheň',
        out: 'Rašelina pomalu a vytrvale hořela. U ohně bylo teplo a vlhký vzduch vonět zahřátou zemí.',
        effect: { res: { morale: 2, food: -2 } },
        pref: { thrifty: 2, handy: 1.5, marshwise: 2, hardworking: 1.5, honest: 0.7 },
      },
      {
        cs: 'Nechat je těm, kdo je nařezali',
        out: 'Cihly zůstaly, kde byly. Za zády vyšel z boudy starý muž a mlčky se uklonil.',
        effect: { res: { morale: 1 } },
        pref: { honest: 3, generous: 2, compassionate: 2, modest: 1.5, greedy: 0.2 },
      },
    ],
  },
  {
    id: 'l2-marsh-midges',
    cs: 'Nad vodou se vznáší mračno komárů, hustých jako kouř. Pronikají do vlasů, do očí, do ústního koutku. Koně běží s prověšenými hlavami a {who} {who|zalezl|zalezla} pod plachtu.',
    when: { biome: [7], weather: ['clear', 'cloud', 'heat', 'rain'] },
    cooldown: 288,
    choices: [
      {
        cs: 'Rozdělat doutnající oheň a jet v kouři',
        out: 'Kouř štípal do očí, ale komáři se odvrátili. Při každé zastávce se kašlalo, ale kůže zůstala klidná.',
        effect: { res: { food: -3, morale: -1 } },
        pref: { handy: 2, marshwise: 2.5, calm: 1.5, hardworking: 1.5 },
      },
      {
        cs: 'Zabalit se do plachet a vydržet',
        out: 'Hodiny trvaly věčnost. Večer měl každý na krku a rukou rudé tečky, ale kouř se nešířil.',
        effect: { res: { morale: -6 } },
        pref: { stubborn: 2.5, modest: 2, lazy: 1.5, cautious: 1.5 },
      },
    ],
  },
  {
    id: 'l2-marsh-reed-boat',
    cs: 'V rákosí je zapomenutá plochá loďka a na lavici leží svinuté lano. Vedle vede úzký kanál přes část močálu, kam by vůz nikdy nesjel.',
    when: { biome: [7, 1] },
    weight: 0.8,
    cooldown: 576,
    choices: [
      {
        cs: 'Vzít loďku a vyslat průzkum',
        out: 'Průzkum se vrátil za tři hodiny s hlášením pevné cesty a rukou plnou rybích šupin. Podél kanálu prý stojí suchá půda.',
        effect: { res: { food: 4, morale: 1, cart: -2 } },
        pref: { curious: 3, bold: 2, marshwise: 2.5, sharpeyed: 1.5, timid: 0.4 },
      },
      {
        cs: 'Loďku nechat být a pokračovat po cestě',
        out: 'Loďka zůstala v rákosí, kde ji nikdo neukradne, protože ji nikdo nehledá.',
        pref: { cautious: 2.5, honest: 2, lazy: 1.5, distrustful: 1.5 },
      },
    ],
  },
  {
    id: 'l2-marsh-stilts',
    cs: 'Nad hladinou stojí na kůlech nízká chatrč, kolem ní vlají rybářské sítě. Z okna vykukuje žena s pletením a zdraví vás kývnutím. „Je tu pevno,“ volá. „Můžete se u nás zastavit.“',
    when: { biome: [7], res: { food: [0, 90] } },
    cooldown: 576,
    choices: [
      {
        cs: 'Přijmout pozvání na večeři',
        out: 'Žena podala hrnec rybí polévky a malý koláč z vodních kořenů. Mluvila sotva slovo, ale jejímu úsměvu se rozumělo.',
        effect: { res: { food: 6, morale: 4 } },
        pref: { talkative: 2.5, cheerful: 2, compassionate: 2, curious: 1.5, distrustful: 0.3 },
      },
      {
        cs: 'Poděkovat a spěchat dál',
        out: 'Žena kývla, jako by to čekala. Dlouho za vámi mávala sítí.',
        pref: { ambitious: 2, distrustful: 2, thrifty: 1.5, quiet: 1.5 },
      },
    ],
  },

  // ---- Mountain ----
  {
    id: 'l2-mountain-snowline',
    cs: 'Cesta se zvedá nad hranici stromů. Pod koly zbývá jen holý kámen a poslední drobné květy. Za zády zůstává les jako tmavý příliv.',
    when: { biome: [8], progress: [0.15, 1] },
    cooldown: 432,
    effect: { res: { morale: 1, cart: -2 } },
  },
  {
    id: 'l2-mountain-mule-track',
    cs: 'Mezi balvany se z protější strany sune řada mul s nákladem soli. Cestou jim vůz brání a vedoucí si stoupá na špičky, aby vás přečetl.',
    when: { biome: [8, 6] },
    cooldown: 432,
    choices: [
      {
        cs: 'Uhnout jim a nechat je projít',
        out: 'Muly šly kolem po jedné, s hlavami u země. Vedoucí na rozloučenou povzbudivě zvedl ruku.',
        effect: { res: { morale: 1, food: -3 } },
        pref: { compassionate: 2, calm: 2, cautious: 2, generous: 1.5, hothead: 0.3 },
      },
      {
        cs: 'Trvat na tom, že máte přednost',
        out: 'Chvíli se hádalo, vůz couvl o pár kroků a stejně se muly protáhly. Cestou se vyjádřila nejedna ostrá slova.',
        effect: { res: { morale: -4, food: -3 } },
        pref: { stubborn: 3, hothead: 2.5, bold: 1.5, ambitious: 1.5, calm: 0.3 },
      },
    ],
  },
  {
    id: 'l2-mountain-waterfall',
    cs: 'Za zatáčkou padá ze skály vodopád, tenký a dlouhý jako stříbrná nit. Mlha z tříště zvlhčila cestu a v dopadu se klene malá duha.',
    when: { biome: [8, 6] },
    cooldown: 432,
    choices: [
      {
        cs: 'Zastavit a doplnit zásoby vody',
        out: 'Voda byla ledová a chutnala po kameni. Měchy se naplnily a hlavy se na chvíli zahřály pohledem na duhu.',
        effect: { res: { water: 12, morale: 2, food: -2 } },
        pref: { hardworking: 2, cautious: 2, calm: 1.5, cheerful: 1.5, ambitious: 0.5 },
      },
      {
        cs: 'Dívat se z dálky a jít dál',
        out: 'Vodopád šuměl ještě dlouho za zády. Nikdo nezastavil, ale nikdo na něj nezapomněl.',
        effect: { res: { morale: 1 } },
        pref: { ambitious: 2, stubborn: 2, wanderer: 1.5, quiet: 1.2 },
      },
    ],
  },
  {
    id: 'l2-mountain-cave',
    cs: 'Pod útesem zeje otvor jeskyně. Ucítíte z ní chladný dech a slabý zápach vlhkého kamene. Na vstupu někdo vyrobil kruh z kamenů a nechal v něm zbytky ohniště.',
    when: { biome: [8, 6, 9] },
    cooldown: 576,
    choices: [
      {
        cs: 'Použít jeskyni jako úkryt na noc',
        out: 'V jeskyni bylo sucho a ticho. Spalo se u malého ohně a ráno se vyšlo s lehčí hlavou.',
        effect: { res: { food: -3, morale: 4 } },
        pref: { cautious: 2.5, calm: 2, lazy: 2, highlander: 2, timid: 1.2 },
      },
      {
        cs: 'Jít dál bez zastavení',
        out: 'Jeskyně zůstala za zády. Za soumraku zněla zdálky jako hluboké, pomalé dýchání.',
        effect: { res: { morale: -1 } },
        pref: { ambitious: 2.5, stubborn: 2, superstitious: 2, bold: 1.2 },
      },
    ],
  },
  {
    id: 'l2-mountain-miners',
    cs: 'Z úbočí se ozývá cinkání. Několik horníků vyčerpaně sedí před štolou, tváře šedé od prachu. Jeden z nich vás zastavil: tvrdí, že mají kámen na prodej a že to nikdo jiný nechce.',
    when: { biome: [8], res: { coin: [8, 100000] } },
    weight: 0.8,
    cooldown: 576,
    choices: [
      {
        cs: 'Koupit pytlík drobných kamínků za 8 mincí',
        out: 'Kámen se třpytil v pozdním světle. Nikdo nevěděl, jestli je cenný, ale horníci odcházeli s úlevou.',
        effect: { res: { coin: -8, morale: 2 } },
        pref: { generous: 2.5, curious: 2, greedy: 1.5, compassionate: 1.5, thrifty: 0.3, distrustful: 0.3 },
      },
      {
        cs: 'Odmítnout a pokračovat',
        out: 'Horník pokrčil rameny a vrátil se ke štole. Dlouho se za vámi kouřilo z jeho dýmky.',
        pref: { thrifty: 3, distrustful: 2.5, ambitious: 1.5, cautious: 1.5 },
      },
    ],
  },

  // ---- Snow ----
  {
    id: 'l2-snow-ice-fishing',
    cs: 'Na zamrzlém jezírku sedí dvě děti u vysekaných děr v ledu a mlčky drží vlasce. Vedle nich leží hromádka rybek stříbrných jako mince.',
    when: { biome: [9] },
    cooldown: 432,
    choices: [
      {
        cs: 'Zastavit a rybařit s dětmi',
        out: 'Děti vám ukázaly, jak se musí mlčet, aby ryba přišla. Za hodinu bylo ulovenou rybou plné vědro.',
        effect: { res: { food: 8, morale: 2 } },
        pref: { calm: 2.5, quiet: 2, compassionate: 2, lazy: 1.5, ambitious: 0.4 },
      },
      {
        cs: 'Zamávat a pokračovat',
        out: 'Děti zvedly hlavy a pak se vrátily k vlascům. Led za vámi zpíval pod kopyty.',
        pref: { ambitious: 2, stubborn: 2, bold: 1.2, wanderer: 1.2 },
      },
    ],
  },
  {
    id: 'l2-snow-drifts',
    cs: 'Vítr vyřezal ze závějí zvláštní tvary: věže, vlny, jednu podivně podobnou spícímu zvířeti. Hodinu se šlo mezi nimi a každý v nich viděl něco jiného.',
    when: { biome: [9] },
    cooldown: 432,
    effect: { res: { morale: 1 } },
  },
  {
    id: 'l2-snow-sled-tracks',
    cs: 'Na sněhu se táhnou čerstvé stopy saní. Vedou ve stejném směru jako vaše cesta a půl dne je lze sledovat. Pak se rozdělí: jedna stopa vede do údolí, druhá k vysokému sedlu.',
    when: { biome: [9, 8] },
    cooldown: 432,
    choices: [
      {
        cs: 'Sledovat stopu do údolí',
        out: 'Údolí bylo chráněné před větrem a na jeho dně stála opuštěná sýpka s pytlem tvrdé mouky.',
        effect: { res: { food: 6, cart: -2 } },
        pref: { cautious: 2.5, curious: 1.5, calm: 1.5, forestfriend: 1, bold: 0.7 },
      },
      {
        cs: 'Zamířit k sedlu',
        out: 'Sedlo bylo studené a větrné. Stopa se ztratila ve vánici, ale vyhlídka stála za tu námahu.',
        effect: { res: { morale: 2, food: -5 } },
        pref: { bold: 3, ambitious: 2, highlander: 2, wanderer: 1.5, cautious: 0.3 },
      },
    ],
  },

  // ---- Ford ----
  {
    id: 'l2-ford-deep',
    cs: 'Brod je dnes hlubší, než si pamatují ti, kdo tudy chodili. Voda žene k vozu hnědé vlny a koně se nervózně rozhlížejí. Na protějším břehu stojí osamělá postava a kývá.',
    when: { biome: [1] },
    cooldown: 432,
    choices: [
      {
        cs: 'Přebrodit hned, dokud je světlo',
        out: 'Voda sahala až do poloviny kol. Vůz se zakymácel, ale koně táhli a vydrželo to.',
        effect: { res: { cart: -6, morale: 1 } },
        pref: { bold: 3, ambitious: 2, hothead: 2, strong: 1.5, cautious: 0.3 },
      },
      {
        cs: 'Počkat, až hladina klesne',
        out: 'Čekání trvalo do večera. Když voda poklesla, přešlo se bez námahy a postava na břehu zmizela.',
        effect: { res: { food: -5, morale: -1 } },
        pref: { cautious: 3, timid: 2.5, lazy: 2, calm: 1.5, ambitious: 0.3 },
      },
    ],
  },
  {
    id: 'l2-ford-washed',
    cs: 'U kamenitého brodu leží na mělčině zaklíněný pytel, ze kterého se při proudu vyplavují zrnka. Nikdo tu není a stopy v blátě jsou už rozmazané.',
    when: { biome: [1, 7] },
    cooldown: 576,
    choices: [
      {
        cs: 'Vytáhnout pytel a vzít, co je v něm',
        out: 'Pytel byl plný promoklého ječmene. Po usušení bude k užitku, ale nikdo si nebyl jistý, komu patřil.',
        effect: { res: { food: 7, morale: -1 } },
        pref: { thrifty: 2.5, greedy: 2, hardworking: 1.5, honest: 0.5, compassionate: 0.6 },
      },
      {
        cs: 'Pověsit pytel na větev, ať ho majitel najde',
        out: 'Pytel se houpal na ohybu větve a voda z něj kapala. Doufat, že se majitel vrátí, bylo všechno, co se dalo udělat.',
        effect: { res: { morale: 2 } },
        pref: { honest: 3, compassionate: 2, generous: 2, calm: 1.2, greedy: 0.2 },
      },
    ],
  },

  // ---- Beach ----
  {
    id: 'l2-beach-tide',
    cs: 'Mezi kameny se zrcadlí ustupující přílivová voda. Široká písčitá pláň se rozprostírá k obzoru a zvlněný odliv slibuje, že se dá jít po tvrdém dně rychleji než po cestě.',
    when: { biome: [2] },
    cooldown: 432,
    choices: [
      {
        cs: 'Využít odlivu a jet po tvrdém písku',
        out: 'Kola šla po písku jako po dlaždicích. Kdo se otočil, viděl, jak se za vozem pomalu vracejí vlny.',
        effect: { res: { food: 2, morale: 2, cart: -3 } },
        pref: { bold: 2.5, ambitious: 2, curious: 1.5, lucky: 2, cautious: 0.3 },
      },
      {
        cs: 'Držet se bezpečné cesty nad vodou',
        out: 'Cesta se klikatila mezi dunami. Moře se za vámi pomalu přeléval a nikdo mu nedůvěřoval.',
        effect: { res: { food: -3 } },
        pref: { cautious: 3, timid: 2.5, calm: 1.5, distrustful: 1.2 },
      },
    ],
  },
  {
    id: 'l2-beach-driftwood',
    cs: 'Vlny vyplavily na písek hromadu bílého dřeva, vyhlazeného jako kost. Z kmenů by se dalo postavit celé ohniště a večer by plameny zářily zeleně a modře od soli.',
    when: { biome: [2] },
    cooldown: 288,
    effect: { res: { morale: 2, cart: 1 } },
  },

  // ---- Roads, ruins, animals, traces (several biomes) ----
  {
    id: 'l2-road-signpost',
    cs: 'Na křižovatce stojí dřevěný rozcestník. Dvě ruce ukazují různými směry, třetí chybí. Nápisy jsou dávno smyté a jen hluboké zářezy v dřevě naznačují, že kdysi něco znamenaly.',
    when: { biome: [3, 4, 6] },
    cooldown: 432,
    choices: [
      {
        cs: 'Opravit rozcestník pro další pocestné',
        out: 'Ze dřeva a hřebíků se vyrobila nová ruka. {who} {who|vyřezal|vyřezala} do ní šipku a jedno slovo.',
        effect: { res: { cart: -2, morale: 3 } },
        pref: { handy: 3, generous: 2, honest: 1.5, hardworking: 1.5, lazy: 0.3 },
      },
      {
        cs: 'Nechat ho jako je',
        out: 'Rozcestník zůstal stát, nemý a trpělivý. Vůz se rozjel dál.',
        pref: { ambitious: 2, lazy: 2, stubborn: 1.5, thrifty: 1.2 },
      },
    ],
  },
  {
    id: 'l2-road-old-camp',
    cs: 'Vedle cesty je prohlubeň se začernalými kameny od ohniště. Kdosi tu před vámi tábořil, a ne dávno: zůstala hromádka nasekaného dříví, připravená pro příštího.',
    when: { biome: [3, 4, 6, 8] },
    cooldown: 288,
    effect: { res: { morale: 2, food: 1 } },
  },
  {
    id: 'l2-road-ruts',
    cs: 'Cesta je tu zaříznuta hlubokými vyjetými kolejemi, ve kterých se drží voda i stín. Znamená to, že po ní jezdily generace a každá po ní nechala stopu. Vůz jede v nich, jako by vždycky patřil.',
    when: { biome: [3, 4, 6, 7] },
    cooldown: 432,
    effect: { res: { morale: 1, cart: -2 } },
  },
  {
    id: 'l2-ruins-well',
    cs: 'Mezi zbytky zdí staré vsi stojí studna s neporušenou kamennou obrubou. Na dně se v hloubce leskne hladina, a když {who} {who|spustil|spustila} kbelík, vrátil se plný zlatavé vody.',
    when: { biome: [3, 4, 5, 6] },
    weight: 0.8,
    cooldown: 576,
    choices: [
      {
        cs: 'Napít se a naplnit měchy',
        out: 'Voda chutnala po kameni a po dávném dešti. Měchy jsou plné.',
        effect: { res: { water: 12, morale: 1 } },
        pref: { cautious: 1.5, hardworking: 2, calm: 1.5, desertwise: 1.5, distrustful: 0.5 },
      },
      {
        cs: 'Jen se napít a nechat studnu v klidu',
        out: 'Každý se napil a studna zůstala, jaká byla. Zdi kolem vypadaly, že se jim ulevilo.',
        effect: { res: { water: 4, morale: 2 } },
        pref: { superstitious: 2.5, modest: 2, honest: 1.5, compassionate: 1.5, greedy: 0.3 },
      },
    ],
  },
  {
    id: 'l2-ruins-statue',
    cs: 'Na rozcestí stojí rozlomená kamenná socha, vítr ji vyhladil natolik, že už nelze poznat, koho zobrazovala. Mezi prsty zůstala spona, zelená od patiny.',
    when: { biome: [3, 6, 8, 5] },
    weight: 0.4,
    once: true,
    choices: [
      {
        cs: 'Vzít sponu na památku',
        out: 'Spona byla těžká a studená. Přichytili ji k vozu a ještě týden se na ni každý ráno podíval.',
        effect: { res: { coin: 12, morale: -1 } },
        pref: { greedy: 3, curious: 2, thrifty: 1.5, honest: 0.5, superstitious: 0.2 },
      },
      {
        cs: 'Nechat sponu v kamenné ruce',
        out: 'Spona zůstala, kde byla. Vozka se na chvíli sklonil, jako by se loučil se starým známým.',
        effect: { res: { morale: 4 } },
        pref: { superstitious: 3, honest: 2.5, compassionate: 1.5, modest: 1.5, greedy: 0.2 },
      },
    ],
  },
  {
    id: 'l2-trace-caravan-fire',
    cs: 'U cesty zbylo po jiné karavaně ohniště, ještě slabě teplé. Mezi popelem leží zbytek upečeného chleba a vedle něj prázdný džbánek, do kterého někdo vyryl srdce.',
    when: { biome: [3, 4, 6, 7, 8] },
    cooldown: 288,
    effect: { res: { morale: 1, food: 2 } },
  },
  {
    id: 'l2-animal-crows',
    cs: 'Za vozem se nese hejno havranů. Drží si odstup, přeskakují z kamene na kámen a vždycky se zastaví přesně tam, kam se zastaví i vůz. Nikdo neví, jestli čekají na smrt, nebo na drobky.',
    when: { biome: [3, 4, 6, 8, 5] },
    cooldown: 432,
    effect: { res: { morale: -1 }, crew: { all: { morale: 1 } } },
  },
  {
    id: 'l2-animal-herd',
    cs: 'Přes cestu se táhne stádo divokých koní. Prach se zvedá k nebi a země duní, dokud poslední hříbě nezmizí za kopcem. Jeden hřebec se postavil u vozu a zadíval se na vaše zapřažené tažné.',
    when: { biome: [3, 6, 5] },
    weight: 0.8,
    cooldown: 576,
    choices: [
      {
        cs: 'Stát klidně a nechat stádo projít',
        out: 'Hřebec zafrkal a pomalu odešel. Koně u vozu se ještě dlouho třásli, ale vydrželi.',
        effect: { res: { morale: 3 } },
        pref: { calm: 3, cautious: 2, timid: 1.5, plainsborn: 2, quiet: 1.5, hothead: 0.3 },
      },
      {
        cs: 'Zkusit hřebce přilákat jídlem',
        out: 'Hřebec si vzal pár dlaní obilí, hrdě se otočil a nechal vás s prázdnou náručí. Ale ten pohled stál za to.',
        effect: { res: { food: -5, morale: 4 } },
        pref: { bold: 2.5, curious: 2.5, generous: 2, cheerful: 1.5, thrifty: 0.3 },
      },
    ],
  },
  {
    id: 'l2-animal-storks',
    cs: 'Nad cestou se táhne dlouhý klín čápů. Křičí jako vzdálená vrata a mizí za obzorem tam, kam míříte i vy.',
    when: { biome: [3, 7, 1, 2] },
    cooldown: 432,
    effect: { res: { morale: 2 } },
  },
  {
    id: 'l2-road-graves',
    cs: 'Podél cesty stojí řada dřevěných křížků, mezi nimi hromádka kamenů a uschlé věnce. Nikdo neví, kdo tu leží, ale někdo se sem pravidelně vrací.',
    when: { biome: [3, 4, 6, 7, 8] },
    cooldown: 576,
    choices: [
      {
        cs: 'Zastavit a každý položí kámen',
        out: 'Kameny cinkly o sebe a chvíli bylo ticho. Pak vozka mlaskl a vůz se rozjel o něco lehčeji.',
        effect: { res: { morale: 3 }, crew: { all: { morale: 1 } } },
        pref: { compassionate: 3, superstitious: 2.5, honest: 1.5, homesick: 1.5, ambitious: 0.4 },
      },
      {
        cs: 'Projet bez zastavení a mlčet',
        out: 'Křížky zůstaly po obou stranách. Dlouho se nikdo neodvážil promluvit.',
        effect: { res: { morale: -3 } },
        pref: { quiet: 2, ambitious: 2, stubborn: 1.5, gloomy: 1.5, cheerful: 0.5 },
      },
    ],
  },
  {
    id: 'l2-orchard-abandoned',
    cs: 'Za polorozpadlým plotem stojí zanedbaný sad. Větve se prohýbají pod plody, které nikdo neutrhl, a pod stromy se válí zlatavé, přezrálé jablka a hrušky.',
    when: { biome: [3, 4, 6] },
    cooldown: 576,
    choices: [
      {
        cs: 'Nasbírat, co se dá odvézt',
        out: 'Do pytlů se naskládalo plodů, kolik se vešlo. Večer to vonělo a sladkost šla cítit po celém voze.',
        effect: { res: { food: 9, morale: 2 } },
        pref: { hardworking: 2.5, thrifty: 2, cheerful: 1.5, greedy: 1.2, lazy: 0.3 },
      },
      {
        cs: 'Dát si jen pár kousků a jít dál',
        out: 'Každý si pochutnal na jednom jablku a zamyšleně si ohlodal jadřinec. Sad zůstal ve větru, jako by se nic nestalo.',
        effect: { res: { food: 2, morale: 1 } },
        pref: { modest: 2.5, honest: 2, ambitious: 1.5, calm: 1.2, greedy: 0.3 },
      },
    ],
  },
  {
    id: 'l2-road-narrow',
    cs: 'Cesta se zužuje mezi dvěma skalními stěnami a za zatáčkou se ztrácí ve stínu. Pro vůz je tu sotva místo a nikdo neví, jestli se na druhé straně neotevře široká pláň, nebo slepý konec.',
    when: { biome: [6, 8, 4] },
    cooldown: 432,
    choices: [
      {
        cs: 'Projet úžinou rovnou',
        out: 'Vůz se protlačil s úzkostným skřípáním a z obou stran odpadly drobné třísky. Za zatáčkou se cesta rozevřela a každý vydechl.',
        effect: { res: { cart: -6, morale: 1 } },
        pref: { bold: 3, ambitious: 2, hothead: 1.5, strong: 1.5, cautious: 0.3, timid: 0.2 },
      },
      {
        cs: 'Vyslat průzkum a počkat na zprávu',
        out: 'Průzkum se vrátil za hodinu a hlásil, že cesta se rozšiřuje po dvaceti krocích. Vůz projel bez újmy.',
        effect: { res: { food: -3 } },
        pref: { cautious: 3, sharpeyed: 2, calm: 2, timid: 2, bold: 0.4 },
      },
    ],
  },
  {
    id: 'l2-road-abandoned-cart',
    cs: 'Na kraji cesty stojí opuštěný vůz, na jedné straně polámaný, na druhé neporušený. Pod plachtou je cítit starý chléb a na lavici leží zapomenuté nářadí.',
    when: { biome: [3, 4, 6, 7] },
    cooldown: 576,
    choices: [
      {
        cs: 'Vzít použitelné díly a nářadí',
        out: 'Z cizího vozu se odmontovalo pár dobrých kusů. Vozka je s uspokojením uložil, ale pokaždé, když se kolem nich šlo, někdo se ohlédl.',
        effect: { res: { cart: 7, morale: -3 } },
        pref: { handy: 3, thrifty: 2, greedy: 2, honest: 0.5, superstitious: 0.3 },
      },
      {
        cs: 'Nechat všechno beze změny',
        out: 'Vůz zůstal stát u cesty. Nikdo se ho nedotkl, ale všichni na něj ještě dlouho mysleli.',
        effect: { res: { morale: 1 } },
        pref: { honest: 3, superstitious: 2.5, compassionate: 1.5, modest: 1.5, greedy: 0.2 },
      },
    ],
  },
];
