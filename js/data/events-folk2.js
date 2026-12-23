// Event deck, part: people and meetings. Pairs of crew members and encounters on the road. Data only, no logic.
// Field reference: the header of js/events.js. Czech text, English names only in the nominative.
// Two people in one sentence use the present tense (no gendered past form).

export const EVENTS_FOLK2 = [
  // ---- Two people, no choice ----
  {
    id: 'f2-pair-blanket',
    cs: '{who} a {who2} se v noci dělí o jednu deku, protože druhá se ztratila kdesi mezi pytli. Ráno nikdo nic neříká, ale oba vypadají odpočatěji než ostatní.',
    when: { pair: { rel: [1, 2] } },
    cooldown: 576,
    effect: { res: { morale: 1 }, crew: { who: { morale: 3 }, who2: { morale: 3 } } },
  },
  {
    id: 'f2-pair-whittling',
    cs: '{who} a {who2} sedí vedle sebe na kozlíku a vyřezávají z lipového dřeva. {who} ukazuje hrubý tvar, {who2} ho zkouší dokončit. Hobliny létají po cestě.',
    when: { pair: { rel: [1, 2] } },
    cooldown: 432,
    effect: { res: { morale: 1 }, crew: { who: { morale: 2 }, who2: { morale: 2 } } },
  },
  {
    id: 'f2-pair-back-to-back',
    cs: '{who} a {who2} jedou celé odpoledne zády k sobě na zadním prkně vozu a mlčí. Je to příjemné mlčení, takové, které nikdo nepotřebuje vyplňovat.',
    when: { pair: { rel: [0, 1] } },
    cooldown: 432,
    effect: { crew: { all: { morale: 1 } } },
  },
  {
    id: 'f2-pair-night-watch',
    cs: '{who} a {who2} mají společnou noční hlídku. Ráno se ukáže, že celou noc mluvili a ani jeden neusnul. Ohni to nevadilo, ten hořel dál.',
    when: { pair: { rel: [0, 2] } },
    cooldown: 576,
    effect: { crew: { who: { morale: 2 }, who2: { morale: 2 } }, rel: [['who', 'who2', 1]] },
  },
  {
    id: 'f2-pair-bread-peace',
    cs: '{who} pokládá na kozlík kus čerstvého chleba a beze slova odchází. {who2} chvíli váhá, pak si ho vezme a posadí se zpátky na své místo.',
    when: { pair: { rel: [-2, -1] } },
    weight: 0.6,
    cooldown: 720,
    effect: { res: { morale: 1 }, rel: [['who', 'who2', 1]] },
  },
  {
    id: 'f2-pair-cold-meal',
    cs: '{who} a {who2} jedí každý u jiného konce ohně, i když oheň je jen jeden. Sedí k sobě zády a lžíce jim zní o misky stejným rytmem.',
    when: { pair: { rel: [-2, -1] } },
    cooldown: 432,
    effect: { crew: { all: { morale: -2 } } },
  },
  {
    id: 'f2-pair-joint-fix',
    cs: '{who} a {who2} se sami od sebe pouštějí do opravy kola: jedno drží, druhé přibíjí. Nepotřebují k tomu ani slovo, jen občasné kývnutí.',
    when: { pair: { rel: [1, 2] } },
    cooldown: 576,
    effect: { res: { cart: 4, morale: 1 } },
  },
  {
    id: 'f2-pair-catch',
    cs: '{who} {who|uklouzl|uklouzla} na mokrém kameni, ale {who2} {who2|stihl|stihla} chytit za rukáv. Chvíli se smáli oba, pak i ostatní.',
    when: { pair: { rel: [0, 2] } },
    cooldown: 576,
    effect: { res: { morale: 1 }, rel: [['who', 'who2', 1]] },
  },

  // ---- Two people, one decision ----
  {
    id: 'f2-pair-lesson',
    cs: '{who} vysvětluje u vozu, jak se vede spřežení v hustém provozu, a {who2} stojí vedle a pozorně poslouchá. Zbytek posádky se tváří, že nic nevidí.',
    when: { pair: { rel: [1, 2] } },
    cooldown: 576,
    choices: [
      {
        cs: 'Nechat je učit se do večera',
        out: 'Do večera se vůz řídil o něco hladčeji a oba měli spokojený výraz. Zdržení bylo malé.',
        effect: { res: { food: -2, cart: 3, morale: 1 }, rel: [['who', 'who2', 1]] },
        pref: { calm: 2, compassionate: 2, handy: 1.5, hardworking: 1.5, ambitious: 0.5 },
      },
      {
        cs: 'Zavolat je zpátky k práci',
        out: 'Lekce skončila v půlce věty. Oba se vrátili k úkolům a nikdo nic neřekl.',
        effect: { crew: { who: { morale: -2 }, who2: { morale: -2 } } },
        pref: { stubborn: 2, ambitious: 2, hothead: 1.5, distrustful: 1.5 },
      },
    ],
  },
  {
    id: 'f2-pair-whisper',
    cs: '{who} a {who2} si cosi šeptají a když se přiblíží někdo třetí, rázem zmlknou. Nic zlého v tom nejspíš není, ale ostatní se to dotklo.',
    when: { pair: { rel: [0, 2] } },
    cooldown: 576,
    choices: [
      {
        cs: 'Nechat je, mají na to právo',
        out: 'Nikdo se na nic neptal. Za pár dnů se jeden z nich sám zmínil, o co šlo, a bylo to docela roztomilé.',
        effect: { res: { morale: 1 }, rel: [['who', 'who2', 1]] },
        pref: { calm: 2.5, quiet: 2, compassionate: 2, honest: 1.5, distrustful: 0.3 },
      },
      {
        cs: 'Zeptat se rovnou',
        out: 'Otázka padla nahlas a rozhostilo se trapné ticho. Odpověď nakonec byla nevinná, ale dva lidé se cítili sledovaní.',
        effect: { res: { morale: -3 }, crew: { who: { morale: -2 }, who2: { morale: -2 } } },
        pref: { distrustful: 3, curious: 2.5, talkative: 2, hothead: 1.5, quiet: 0.4 },
      },
    ],
  },
  {
    id: 'f2-pair-old-grudge',
    cs: '{who} a {who2} se pouštějí do staré hádky. Kdo komu před lety nechal ve štychu nejlepší kus nářadí a kdo to nikdy nepřiznal. Hlasy se zvedají.',
    when: { pair: { rel: [-2, -1] } },
    cooldown: 576,
    choices: [
      {
        cs: 'Vyslechnout oba u ohně',
        out: 'Mluvilo se dlouho a ve výsledku se ukázalo, že nářadí si nakonec vzal někdo třetí. Atmosféra se trochu uvolnila.',
        effect: { res: { morale: -3 }, rel: [['who', 'who2', 1]] },
        pref: { calm: 3, honest: 2.5, compassionate: 2, talkative: 1.5, hothead: 0.3 },
      },
      {
        cs: 'Poslat je do různých koutů tábora',
        out: 'Každý se uchýlil na jinou stranu vozu a dohadovali se jen očima. Hádka se do rána vypařila, ale zášť zůstala.',
        effect: { res: { morale: -1 } },
        pref: { lazy: 2, distrustful: 2, quiet: 2, cautious: 1.5 },
      },
    ],
  },
  {
    id: 'f2-pair-who-drives',
    cs: '{who} a {who2} se přou, kdo má řídit vůz ve svahu. Oba tvrdí, že to umějí lépe, a oba mají za sebou nějakou historku, která jejich pravdu potvrzuje.',
    when: { pair: { rel: [-2, 0] } },
    cooldown: 576,
    choices: [
      {
        cs: 'Pověřit řízením prvního z nich',
        out: 'Vůz sjel svah s rachotem, ale celý. {who} si celou cestu pohvizduje, {who2} se tváří kysele.',
        effect: { res: { cart: -3 }, crew: { who: { morale: 3 }, who2: { morale: -3 } } },
        pref: { stubborn: 2, hothead: 1.5, bold: 1.5, ambitious: 1.5 },
      },
      {
        cs: 'Rozhodnout hodem mincí',
        out: 'Mince zazvonila na kamenu a vyhrál ten, kdo se tomu nejvíc bránil. Řízení se nakonec zvládlo, dokonce i bez poznámek.',
        effect: { res: { morale: 1 }, rel: [['who', 'who2', 1]] },
        pref: { cheerful: 2.5, lucky: 2.5, calm: 1.5, talkative: 1.2 },
      },
    ],
  },
  {
    id: 'f2-pair-walk-alongside',
    cs: '{who} a {who2} žádají, jestli mohou jít kus cesty pěšky vedle vozu. Říkají, že se jim po celodenním sezení třese celé tělo.',
    when: { pair: { rel: [1, 2] } },
    cooldown: 432,
    choices: [
      {
        cs: 'Povolit jim to',
        out: 'Šli vedle vozu a občas se zasmáli. Vůz jel o trochu rychleji, protože ho nic nezpomalovalo.',
        effect: { res: { morale: 2 }, rel: [['who', 'who2', 1]] },
        pref: { cheerful: 2, calm: 2, wanderer: 2, lazy: 0.6 },
      },
      {
        cs: 'Odmítnout, vůz nesmí zůstat bez posádky',
        out: 'Oba si povzdechli a posadili se zpátky. Zbytek dne se mlčelo.',
        effect: { crew: { who: { morale: -2 }, who2: { morale: -2 } } },
        pref: { cautious: 2, stubborn: 2, distrustful: 1.5, ambitious: 1.5 },
      },
    ],
  },
  {
    id: 'f2-pair-bad-joke',
    cs: 'Jeden žert u večeře zašel příliš daleko. {who} a {who2} se mračí a nikdo si nepamatuje, co přesně bylo řečeno. Oheň praská ve zvláštním tichu.',
    when: { pair: { rel: [0, 1] } },
    cooldown: 576,
    choices: [
      {
        cs: 'Vzít vinu na sebe a omluvit se oběma',
        out: 'Omluva zazněla nahlas a oběma se ulevilo. Zbytek večera se jedlo klidněji.',
        effect: { res: { morale: 1 }, rel: [['who', 'who2', 1]] },
        pref: { honest: 3, compassionate: 2.5, modest: 2, calm: 1.5, hothead: 0.3 },
      },
      {
        cs: 'Zasmát se tomu a změnit téma',
        out: 'Téma se změnilo, ale obě tváře zůstaly zamračené. Někdo to zpětně označil za neotesané.',
        effect: { res: { morale: -1 }, rel: [['who', 'who2', -1]] },
        pref: { cheerful: 2, talkative: 2, lazy: 1.5, quiet: 0.5 },
      },
    ],
  },
  {
    id: 'f2-pair-last-cheese',
    cs: 'Zbyl poslední kousek sýra a {who} i {who2} ho nabízejí tomu druhému. Přetahují se o něj už půl hodiny, každý slušněji než ten předtím.',
    when: { pair: { rel: [1, 2] } },
    cooldown: 576,
    choices: [
      {
        cs: 'Rozdělit sýr napůl',
        out: 'Sýr se rozdělil přesně na půl, což nikoho neuspokojilo, ale všem to přišlo hezké.',
        effect: { res: { food: -2, morale: 2 }, rel: [['who', 'who2', 1]] },
        pref: { generous: 2.5, honest: 2, calm: 2, modest: 1.5, greedy: 0.3 },
      },
      {
        cs: 'Uložit sýr na horší dny',
        out: 'Sýr zmizel zpátky v pytli. {who} a {who2} se na sebe dívají s lehkou úlevou, že žádný nemusel podlehnout.',
        effect: { res: { food: 1, morale: -1 } },
        pref: { thrifty: 3, cautious: 2, stubborn: 1.5, modest: 1.2 },
      },
    ],
  },
  {
    id: 'f2-pair-bad-dream',
    cs: '{who} {who|se probudil|se probudila} ze zlého snu a třese se. {who2} už sedí vedle s lampou v ruce a mlčí, jako by na to celou dobu {who2|čekal|čekala}.',
    when: { pair: { rel: [0, 2] } },
    cooldown: 576,
    choices: [
      {
        cs: 'Nechat je o samotě',
        out: 'Do rána se u ohně šeptalo. Ráno vypadali oba unaveně, ale klidně.',
        effect: { crew: { who: { morale: 4 }, who2: { morale: 2 } }, rel: [['who', 'who2', 1]] },
        pref: { quiet: 2.5, calm: 2, compassionate: 2, lazy: 1.5 },
      },
      {
        cs: 'Přinést jim horký nápoj',
        out: 'Hrnek horké vody s medem pomohl. Brzy se k nim přidal ještě někdo a z noci bylo víc než zlý sen.',
        effect: { res: { food: -2, morale: 2 }, crew: { who: { morale: 3 } } },
        pref: { generous: 2.5, compassionate: 3, talkative: 1.5, cheerful: 1.5 },
      },
    ],
  },
  {
    id: 'f2-pair-bet',
    cs: '{who} a {who2} mají sázku: kdo první uvidí na obzoru věž, ten týden nemusí mýt nádobí. Dívají se do dálky tak soustředěně, že přehlédli i obří výmol.',
    when: { pair: { rel: [-1, 1] } },
    cooldown: 576,
    choices: [
      {
        cs: 'Dělat rozhodčího a vést počty',
        out: 'Rozhodčí vedl seznam všech falešných poplachů. Vyhrála ho pověst, že věž je opravdu někde za kopcem.',
        effect: { res: { morale: 2 } },
        pref: { cheerful: 2.5, talkative: 2, honest: 1.5, curious: 1.5 },
      },
      {
        cs: 'Sázky zakázat, vůz potřebuje pozornost',
        out: 'Sázka skončila. Oba se na sebe zadívali a pak na rozhodčího s přísnou tváří.',
        effect: { res: { morale: -3 } },
        pref: { cautious: 2.5, stubborn: 2, ambitious: 1.5, gloomy: 1.5 },
      },
    ],
  },
  {
    id: 'f2-pair-free-seat',
    cs: 'U ohně zbylo jediné volné místo. {who} a {who2} stojí nad ním a každý čeká, že ustoupí ten druhý. Ostatní předstírají, že se zabývají polévkou.',
    when: { pair: { rel: [-2, -1] } },
    cooldown: 432,
    choices: [
      {
        cs: 'Přisunout další poleno k ohni',
        out: 'Z poleno se stala lavice a obě strany si sedly, každá na jeden konec. Nálada trochu povolila.',
        effect: { res: { morale: 1 }, rel: [['who', 'who2', 1]] },
        pref: { handy: 2.5, calm: 2, compassionate: 2, generous: 1.5, hothead: 0.4 },
      },
      {
        cs: 'Nechat je, ať se nějak dohodnou',
        out: 'Dohoda trvala dlouho a skončila tím, že místo zůstalo prázdné. Zlehka to ostatní popuzovalo.',
        effect: { res: { morale: -3 } },
        pref: { lazy: 2, quiet: 2, distrustful: 2, hothead: 1.2 },
      },
    ],
  },

  // ---- Encounters, no choice ----
  {
    id: 'f2-meet-pilgrims',
    cs: 'Kolem prochází průvod poutníků s bílými stuhami na holích. Všichni pozdraví jedním hlasem a jdou dál, aniž by zpomalili.',
    cooldown: 576,
    effect: { res: { morale: 1 } },
  },
  {
    id: 'f2-meet-children-run',
    cs: 'Děti z vesnice běží vedle vozu a křičí, kolik máte koní. Každé tvrdí jiné číslo a všichni se u toho smějí. Před posledním stavením se otočí a mávají.',
    when: { biome: [3, 4, 6] },
    cooldown: 432,
    effect: { res: { morale: 2 } },
  },
  {
    id: 'f2-meet-wedding',
    cs: 'Z návrší zní dudy a bubny: svatební průvod. Nevěsta zamávala a jeden z hostů vám hodil do vozu čerstvý koláč.',
    when: { biome: [3, 4, 6] },
    weight: 0.8,
    cooldown: 720,
    effect: { res: { food: 3, morale: 2 } },
  },
  {
    id: 'f2-meet-funeral',
    cs: 'Pod cestou stojí malý pohřební průvod. Vůz se zastaví sám a klobouky se sundávají bez povelu. Nikdo nemluví, dokud průvod nezmizí za pahorkem.',
    cooldown: 720,
    weight: 0.7,
    effect: { res: { morale: -1 } },
  },
  {
    id: 'f2-meet-oncoming-caravan',
    cs: 'Proti vám jede cizí karavana. Její vozka zvedne bič na pozdrav a obě strany se mijejí v naprostém klidu, jen koně na sebe zafrkají.',
    when: { progress: [0.1, 0.9] },
    cooldown: 432,
    effect: { res: { morale: 1 } },
  },
  {
    id: 'f2-meet-wandering-minstrel',
    cs: 'Potulný hudebník kráčí chvíli vedle vozu a hraje na flétnu. Nic neříká, nic nežádá. Na rozcestí mávne a zmizí po jiné stezce.',
    cooldown: 432,
    effect: { res: { morale: 2 } },
  },

  // ---- Encounters, one decision ----
  {
    id: 'f2-meet-wooden-horse',
    cs: 'U cesty leží dřevěný koník, kterému chybí ocas. Někdo ho zřejmě ztratil při cestě, ale nikde nikdo není.',
    when: { biome: [3, 4, 6] },
    cooldown: 720,
    choices: [
      {
        cs: 'Vzít ho s sebou',
        out: 'Koník jede na zadním prkně vozu a každému, kdo ho spatří, vykouzlí úsměv. Zabírá trochu místa.',
        effect: { res: { cart: -2, morale: 2 } },
        pref: { compassionate: 2.5, cheerful: 2, curious: 1.5, thrifty: 0.5 },
      },
      {
        cs: 'Posadit ho na kámen, aby ho majitel našel',
        out: 'Koník seděl na kameni a zdálo se, že na někoho čeká. Šlo se dál s lehčím svědomím.',
        effect: { res: { morale: 1 } },
        pref: { honest: 2.5, calm: 1.5, cautious: 1.5, thrifty: 1.5 },
      },
    ],
  },
  {
    id: 'f2-meet-messenger',
    cs: 'Zadýchaný posel s rudou stuhou na rameni hledá adresáta, kterým nejste. Ptá se na nejbližší vesnici a nabízí za pomoc pár mincí.',
    cooldown: 576,
    choices: [
      {
        cs: 'Poslat s ním někoho jako průvodce',
        out: 'Průvodce se vrátil pozdě a unavený, ale s deseti mincemi v kapse a historkou o kovářově dceři.',
        effect: { res: { coin: 10, food: -5, morale: -3 } },
        pref: { hardworking: 2, wanderer: 2, greedy: 2, curious: 1.5, lazy: 0.3 },
      },
      {
        cs: 'Ukázat mu směr a rozloučit se',
        out: 'Posel poděkoval, hodil do dlaně tři mince a rozběhl se dál.',
        effect: { res: { coin: 3 } },
        pref: { calm: 1.5, thrifty: 1.5, honest: 1.5, ambitious: 1.5 },
      },
    ],
  },
  {
    id: 'f2-meet-minstrels',
    cs: 'Malá skupina komediantů táhne svůj vozík do stejného kopce. Barevné šátky, dvě loutny a bubínek. Zdraví vás s úsměvem a ptají se, jestli by mohli přespat poblíž.',
    when: { biome: [3, 4, 6] },
    cooldown: 720,
    choices: [
      {
        cs: 'Pozvat je k ohni a podělit se o večeři',
        out: 'Hrálo se do hluboké noci. Zásoby ubyly, ale nálada stoupla tak, že druhý den nikdo nestěžoval na nic.',
        effect: { res: { food: -6, morale: 5 } },
        pref: { cheerful: 3, generous: 2.5, talkative: 2, curious: 1.5, thrifty: 0.3 },
      },
      {
        cs: 'Zdvořile poděkovat a jet dál',
        out: 'Komedianti pokývli hlavami a vrátili se ke své práci. Za chvíli už je nebylo slyšet.',
        pref: { thrifty: 2.5, cautious: 2, distrustful: 2, ambitious: 1.5 },
      },
    ],
  },
  {
    id: 'f2-meet-tax-collector',
    cs: 'Mezi dvěma kůly stojí výběrčí daní s tlustým zápisníkem a unaveným psem. Tvrdí, že za průjezd je třeba osm mincí.',
    when: { res: { coin: [8, 100000] } },
    weight: 0.8,
    cooldown: 720,
    choices: [
      {
        cs: 'Zaplatit osm mincí',
        out: 'Výběrčí si mince spočítal, zapsal si je a unaveně mávl. Pes ani nezvedl hlavu.',
        effect: { res: { coin: -8 } },
        pref: { honest: 2.5, calm: 2, cautious: 1.5, thrifty: 0.4, greedy: 0.3 },
      },
      {
        cs: 'Handrkovat se o cenu',
        out: 'Po půlhodině vyjednávání se spokojil s třemi mincemi. Všichni byli podrážděni, i když ne o moc víc než předtím.',
        effect: { res: { coin: -3, morale: -4 } },
        pref: { thrifty: 3, greedy: 2.5, talkative: 2, stubborn: 2, honest: 0.6 },
      },
    ],
  },
  {
    id: 'f2-meet-soldiers',
    cs: 'Hlídka vojáků jde po cestě s oštěpy přes rameno. Jsou unavení a jejich velitel se tváří, že by se rád posadil, ale stydí se to přiznat.',
    cooldown: 576,
    choices: [
      {
        cs: 'Pozdravit a nabídnout jídlo',
        out: 'Vojáci se najedli a po chvíli se začali smát. Velitel pak popsal cestu dopředu a prý nic nebezpečného.',
        effect: { res: { food: -6, morale: 2 } },
        pref: { generous: 3, compassionate: 2, talkative: 2, cheerful: 1.5, thrifty: 0.3 },
      },
      {
        cs: 'Projet beze slova',
        out: 'Vojáci vás nechali projít, jen jeden se za vozem ohlédl. Mrazilo v zádech ještě hodinu.',
        effect: { res: { morale: -3 } },
        pref: { timid: 2.5, quiet: 2, distrustful: 2, cautious: 2, bold: 0.4 },
      },
    ],
  },
  {
    id: 'f2-meet-travelling-healer',
    cs: 'U cesty sedí cestující léčitelka s koženou brašnou plnou bylin a obvazů. Nabízí, že za šest mincí prohlédne celou posádku.',
    when: { res: { coin: [6, 100000] } },
    weight: 0.8,
    cooldown: 720,
    choices: [
      {
        cs: 'Nechat ji prohlédnout posádku za 6 mincí',
        out: 'Každému zkontrolovala jazyk, oči i záda. Několika lidem dala odvar a radu. Odpoledne se šlo s lehčím krokem.',
        effect: { res: { coin: -6, morale: 4 } },
        pref: { compassionate: 3, cautious: 2.5, generous: 1.5, curious: 1.2, thrifty: 0.3 },
      },
      {
        cs: 'Odmítnout, nikdo není nemocný',
        out: 'Léčitelka pokrčila rameny a vrátila se ke své brašně. Cesta pokračovala bez změny.',
        pref: { thrifty: 3, distrustful: 2.5, stubborn: 2, bold: 1.5 },
      },
    ],
  },
  {
    id: 'f2-meet-map-boy',
    cs: 'Chlapec s balíkem pergamenů nabízí kresby okolních cest. Tvrdí, že je kreslil vlastní rukou, a každou nabízí za osm mincí. Nebo výměnou za jídlo.',
    when: { biome: [3, 4, 6] },
    weight: 0.8,
    cooldown: 720,
    choices: [
      {
        cs: 'Koupit kresbu za 8 mincí',
        out: 'Kresba je roztomile křivá a s několika uzly na místech, kde žádné nejsou. Nálada stoupla, i když mapa není k ničemu.',
        effect: { res: { coin: -8, morale: 2 } },
        pref: { curious: 3, generous: 2, cheerful: 1.5, thrifty: 0.3, distrustful: 0.4 },
      },
      {
        cs: 'Vyměnit kresbu za jídlo',
        out: 'Chlapec si odnesl pytlík mouky a hrst oříšků a vyrazil domů. Kresba visí na boku vozu.',
        effect: { res: { food: -6, morale: 1 } },
        pref: { generous: 2, compassionate: 2, thrifty: 1.2, honest: 1.2 },
      },
    ],
  },
  {
    id: 'f2-meet-stowaway-cat',
    cs: 'Mezi pytli se ve voze uhnízdila kočka s koťaty. Nikdo neví, kdy se tam dostala. Matka se na vás dívá, jako by to byl její vůz.',
    cooldown: 720,
    weight: 0.7,
    choices: [
      {
        cs: 'Nechat je na voze',
        out: 'Koťata se plazí po pytlích a každý, kdo kolem projde, se zastaví a pohladí aspoň jedno. Myši z vozu zmizely.',
        effect: { res: { food: -3, morale: 3 } },
        pref: { compassionate: 3, cheerful: 2, lazy: 1.5, generous: 1.5, thrifty: 0.4 },
      },
      {
        cs: 'Odnést je opatrně do trávy',
        out: 'Kočka protestovala, ale koťata do trávy odnesla sama. Na voze zůstalo prázdno a nikdo moc nemluvil.',
        effect: { res: { morale: -1 } },
        pref: { thrifty: 2.5, distrustful: 1.5, cautious: 1.5, stubborn: 1.5 },
      },
    ],
  },
  {
    id: 'f2-meet-abandoned-camp',
    cs: 'Vedle cesty je opuštěný tábor. Popel v ohništi je ještě teplý, na kolících visí hrnec a někdo tu nechal i pár pytlíků. Nikdo se nevrací.',
    cooldown: 576,
    choices: [
      {
        cs: 'Prohledat věci v táboře',
        out: 'Našlo se trochu soli, hrst mincí a zbytek chleba. Přesto všichni měli pocit, že se na ně někdo dívá.',
        effect: { res: { coin: 4, food: 3, morale: -3 } },
        pref: { greedy: 2.5, curious: 2.5, bold: 1.5, thrifty: 1.5, superstitious: 0.2, honest: 0.6 },
      },
      {
        cs: 'Nechat tábor tak, jak je',
        out: 'Tábor zůstal za vámi, nedotčený a mlčící. Šlo se dál s lehkým srdcem.',
        effect: { res: { morale: 1 } },
        pref: { honest: 2.5, superstitious: 3, cautious: 2, compassionate: 1.5 },
      },
    ],
  },
  {
    id: 'f2-meet-pilgrim-ride',
    cs: 'Starý poutník s berlí stojí u cesty a ptá se, jestli by ho vůz mohl vzít kus za další dědinu. Prý ho bolí kolena a cíl má za sedmi kopci.',
    cooldown: 576,
    choices: [
      {
        cs: 'Vzít ho na vůz',
        out: 'Poutník seděl vzadu a vyprávěl o místech, která už sotva někdo zná. Na rozloučenou nechal na voze lipovou větvičku.',
        effect: { res: { food: -5, cart: -2, morale: 3 } },
        pref: { compassionate: 3, generous: 2.5, talkative: 1.5, curious: 1.5, thrifty: 0.3 },
      },
      {
        cs: 'Omluvit se, že vůz je přeplněný',
        out: 'Poutník se ukloní a pokračuje po cestě. Ještě dlouho vidíte jeho záda mezi stromy.',
        effect: { res: { morale: -3 } },
        pref: { thrifty: 2.5, distrustful: 2, stubborn: 1.5, cautious: 1.5 },
      },
    ],
  },
  {
    id: 'f2-meet-salt-carter',
    cs: 'Povozník s vozem plným soli si u cesty ohřívá ruce. Nabízí pytlík soli za pět mincí, prý aby měl lehčí náklad.',
    when: { res: { coin: [5, 100000] } },
    cooldown: 576,
    choices: [
      {
        cs: 'Koupit pytlík soli za 5 mincí',
        out: 'Sůl se hodí k masu i k čemukoli, co jinak zkazí vlhko. Jídlo vydrží o něco déle.',
        effect: { res: { coin: -5, food: 6 } },
        pref: { thrifty: 2.5, cautious: 2, hardworking: 1.2, greedy: 0.7 },
      },
      {
        cs: 'Poděkovat a pokračovat',
        out: 'Povozník pokrčil rameny a znovu se zahleděl do ohně.',
        pref: { distrustful: 2, stubborn: 2, lazy: 1.5, modest: 1.5 },
      },
    ],
  },
  {
    id: 'f2-meet-geese',
    cs: 'Husí hejno zablokovalo celou cestu. Hlídá je holčička s dlouhým prutem a výrazem, který nepřipouští námitky.',
    when: { biome: [3, 4, 6, 7] },
    cooldown: 432,
    choices: [
      {
        cs: 'Počkat, až husy přejdou',
        out: 'Čekání trvalo skoro hodinu, ale holčička vám nakonec poděkovala a naklonila hlavu. Husy zdraví taky, každá po svém.',
        effect: { res: { food: -2, morale: 2 } },
        pref: { calm: 3, lazy: 2, compassionate: 2, cheerful: 1.5, hothead: 0.3 },
      },
      {
        cs: 'Prorazit hejnem a nezdržovat se',
        out: 'Husy se rozletěly, holčička se rozkřičela a vůz si ztloukl bok o hlavní kámen. Nikdo nebyl hrdý.',
        effect: { res: { cart: -3, morale: -3 } },
        pref: { hothead: 3, ambitious: 2.5, bold: 2, stubborn: 1.5, calm: 0.3 },
      },
    ],
  },
  {
    id: 'f2-meet-blind-fiddler',
    cs: 'Slepý houslista sedí u cesty na pařezu. V klobouku před ním leží pár drobných mincí. Hraje pomalou melodii, ke které se dá jen těžko zůstat lhostejný.',
    cooldown: 576,
    choices: [
      {
        cs: 'Hodit mu minci a chvíli poslouchat',
        out: 'Houslista kývl hlavou na zazvonění. Zahrál ještě jednu píseň a vy jste šli dál, tišeji než předtím.',
        effect: { res: { coin: -3, morale: 3 } },
        pref: { generous: 3, compassionate: 2.5, calm: 2, cheerful: 1.5, thrifty: 0.3 },
      },
      {
        cs: 'Poslouchat z vozu a pokračovat',
        out: 'Melodie vás doprovázela ještě dlouho, i když houslista už byl jen tečkou za zatáčkou.',
        effect: { res: { morale: 1 } },
        pref: { thrifty: 2, quiet: 2, ambitious: 1.5, lazy: 1.2 },
      },
    ],
  },
  {
    id: 'f2-meet-stuck-farmer',
    cs: 'Farmář se zaseknutým povozem stojí uprostřed cesty a bezmocně se dívá na koleso. Mává na vás a ani nemusí nic říkat.',
    when: { biome: [3, 4, 6, 7] },
    cooldown: 432,
    choices: [
      {
        cs: 'Pomoci mu vytáhnout vůz',
        out: 'Tahalo se, tlačilo a nadávalo. Když se vůz vyprostil, farmář vám dal pár mincí a objal koně. Rukavice jste měli zablácené až po lokty.',
        effect: { res: { coin: 5, food: -3, morale: 2 } },
        pref: { strong: 3, hardworking: 2.5, generous: 2, compassionate: 2, lazy: 0.3 },
      },
      {
        cs: 'Omluvit se a jet dál',
        out: 'Farmář pokýval hlavou a rozhlédl se po dalších pocestných. Neslyšeli jste, jak to dopadlo.',
        effect: { res: { morale: -3 } },
        pref: { lazy: 2.5, ambitious: 2, thrifty: 1.5, distrustful: 1.5 },
      },
    ],
  },
  {
    id: 'f2-meet-bandit-warning',
    cs: 'Pocestný se zavazadlem na zádech vás zastaví a varuje: o den cesty dál prý přepadají vozy. Mluví tiše, jako by se bál, že ho někdo uslyší.',
    when: { progress: [0.15, 1] },
    cooldown: 576,
    choices: [
      {
        cs: 'Poslechnout a jet opatrně',
        out: 'Hlídka se střídala celou noc a nikdo nic nespatřil. Možná se nic nestalo právě proto.',
        effect: { res: { food: -5, morale: -1 } },
        pref: { cautious: 3, timid: 2.5, distrustful: 2, calm: 1.2, bold: 0.3 },
      },
      {
        cs: 'Nedbat varování a jet po svém',
        out: 'Za soumraku stáli u cesty tři muži. Spokojili se s několika mincemi a nechali vás jet.',
        effect: { res: { coin: -6, morale: -3 } },
        pref: { bold: 3, stubborn: 2.5, ambitious: 2, hothead: 1.5, cautious: 0.2, timid: 0.1 },
      },
    ],
  },
  {
    id: 'f2-meet-lost-child',
    cs: 'Malé dítě stojí samo na cestě a drží v ruce prázdný košík. Říká, že chce domů do vesnice za kopcem, ale neví, kudy.',
    when: { biome: [3, 4, 6] },
    weight: 0.8,
    cooldown: 720,
    choices: [
      {
        cs: 'Odvést dítě domů',
        out: 'Vesnice byla blíž, než se zdálo. Matka vybíhala z domu a objímala dítě tak silně, že vyletěl jeden bot. Dostali jste čtyři mince a krajíc chleba.',
        effect: { res: { coin: 4, food: -5, morale: 4 } },
        pref: { compassionate: 3, generous: 2.5, calm: 1.5, cheerful: 1.5, ambitious: 0.4 },
      },
      {
        cs: 'Ukázat směr a pokračovat',
        out: 'Dítě se rozběhlo správným směrem. Nikdo se neodvážil říct nahlas, že je to málo.',
        effect: { res: { morale: -4 } },
        pref: { ambitious: 2.5, stubborn: 2, thrifty: 1.5, distrustful: 1.5, compassionate: 0.3 },
      },
    ],
  },
  {
    id: 'f2-meet-beekeeper',
    cs: 'Včelař stojí u řady úlů a prodává med. Tvrdí, že tenhle je z lipového kvítí a že jeho děda nikdy neprodal horší.',
    when: { biome: [3, 4, 6], res: { coin: [4, 100000] } },
    cooldown: 576,
    choices: [
      {
        cs: 'Koupit hrnek medu za 4 mince',
        out: 'Med je hustý a voní po létě, které nikdo nepamatuje. Večer se mazaly krajíce a nálada stoupla.',
        effect: { res: { coin: -4, food: 6, morale: 1 } },
        pref: { cheerful: 2, generous: 1.5, curious: 1.5, thrifty: 0.4, greedy: 0.5 },
      },
      {
        cs: 'Poděkovat a jít dál',
        out: 'Včelař pokrčil rameny. Včely nad úlem se ani nehnuly.',
        pref: { thrifty: 3, distrustful: 1.5, stubborn: 1.5, modest: 2 },
      },
    ],
  },
  {
    id: 'f2-meet-drover',
    cs: 'Pasák skotu zvedl ruku a žádá, abyste počkali. Přes cestu se vleče stádo, kráva za kravou, a poslední má ještě půl dne cesty.',
    when: { biome: [3, 6] },
    cooldown: 432,
    choices: [
      {
        cs: 'Počkat, až stádo přejde',
        out: 'Čekalo se dlouho. Pasák si na rozloučenou zatahal za klobouk a jedna kráva se po vás ohlédla, jako by se omlouvala.',
        effect: { res: { food: -3, morale: 1 } },
        pref: { calm: 3, lazy: 2, plainsborn: 2, cheerful: 1.5, hothead: 0.3 },
      },
      {
        cs: 'Projet mezi zvířaty',
        out: 'Vůz se prodíral mezi rohy a boky a pasák hlasitě nadával. Jeden roh škrábl dřevo na boku.',
        effect: { res: { cart: -5, morale: -1 } },
        pref: { hothead: 3, bold: 2.5, ambitious: 2, stubborn: 1.5, calm: 0.3 },
      },
    ],
  },
  {
    id: 'f2-meet-old-storyteller',
    cs: 'Na lavičce před vesnickou studnou sedí stará žena a nabízí, že vám za pár mincí poví příběh. Říká, že se z něj dozvíte o cestě něco, co jste ještě nevěděli.',
    when: { res: { coin: [3, 100000] } },
    cooldown: 576,
    choices: [
      {
        cs: 'Poslechnout příběh a přihodit 3 mince',
        out: 'Příběh byl o muži, který šel za svým stínem. Nikdo moc nechápal, k čemu se hodí, ale všichni byli klidnější.',
        effect: { res: { coin: -3, morale: 4 } },
        pref: { curious: 3, talkative: 2, calm: 2, generous: 1.5, thrifty: 0.3 },
      },
      {
        cs: 'Pozdravit a jít dál',
        out: 'Žena pokývla hlavou. Příběh zůstal nevyprávěný a lavička prázdná.',
        pref: { ambitious: 2, thrifty: 2.5, distrustful: 1.5, stubborn: 1.5 },
      },
    ],
  },
  {
    id: 'f2-meet-ferryman',
    cs: 'Na břehu stojí převozník a vedle něj plochá loď. Nabízí, že vás převeze přes tmavou vodu za pět mincí, a prý to bude rychlejší než jakýkoli brod.',
    when: { biome: [1, 7], res: { coin: [5, 100000] } },
    cooldown: 576,
    choices: [
      {
        cs: 'Zaplatit pět mincí a přeplout',
        out: 'Vůz se kolébal na prkenné lodi a koně se tvářili statečně. Převozník vás na druhém břehu pozdravil jako staré známé.',
        effect: { res: { coin: -5, morale: 1 } },
        pref: { bold: 2, curious: 2, lazy: 2, cheerful: 1.5, thrifty: 0.4, timid: 0.3 },
      },
      {
        cs: 'Hledat vlastní brod',
        out: 'Brod se našel až o kus dál a voda sahala po osu. Zabralo to půl dne, ale mince zůstaly v měšci.',
        effect: { res: { food: -6, morale: -1 } },
        pref: { thrifty: 3, marshwise: 2, stubborn: 2, cautious: 1.5, lazy: 0.4 },
      },
    ],
  },
  {
    id: 'f2-meet-broken-axle',
    cs: 'U cesty stojí cizí vůz s ulomenou nápravou. Majitel marně přikládá latě, žena se synem sedí na pytli a mlčí.',
    cooldown: 576,
    choices: [
      {
        cs: 'Půjčit nářadí a pomoci s opravou',
        out: 'Práce trvala dopoledne. Vůz se dal znovu do pohybu a žena vám do rukou vtiskla několik mincí a džbánek mléka.',
        effect: { res: { coin: 6, food: -3, cart: -2, morale: 3 } },
        pref: { handy: 3, generous: 2.5, hardworking: 2, compassionate: 2, lazy: 0.3 },
      },
      {
        cs: 'Popřát štěstí a pokračovat',
        out: 'Majitel zvedl ruku na pozdrav a vrátil se k lati. Odjeli jste mlčky a s tíhou, kterou nikdo nepojmenoval.',
        effect: { res: { morale: -3 } },
        pref: { thrifty: 2, ambitious: 2, distrustful: 2, stubborn: 1.5, compassionate: 0.3 },
      },
    ],
  },
  {
    id: 'f2-meet-stranger-fire',
    cs: 'Za zatáčkou hoří malý oheň a u něj sedí cizinec s hrncem na kolenou. Mává na vás a ukazuje na prázdné místo vedle sebe, jako by na vás čekal.',
    cooldown: 576,
    choices: [
      {
        cs: 'Přisednout si k němu',
        out: 'Cizinec se nepředstavil, ale polévku měl výbornou. Jeho příběhy byly zvláštní a nikdo si nebyl jistý, jestli jsou pravdivé.',
        effect: { res: { food: -3, morale: 4 } },
        pref: { curious: 3, talkative: 2.5, bold: 2, cheerful: 1.5, distrustful: 0.2, cautious: 0.4 },
      },
      {
        cs: 'Zdvořile odmítnout a jet dál',
        out: 'Cizinec pokrčil rameny a vrátil se k ohni. Za zády se za chvíli kouř rozplynul.',
        pref: { distrustful: 3, cautious: 2.5, timid: 2, ambitious: 1.5, curious: 0.4 },
      },
    ],
  },
  {
    id: 'f2-meet-horse-trader',
    cs: 'Koňský handlíř vede za sebou unaveného valacha s hlubokým pohledem. Tvrdí, že je to nejtišší kůň široko daleko a že ho prodá za patnáct mincí.',
    when: { biome: [3, 6], res: { coin: [20, 100000] } },
    weight: 0.7,
    cooldown: 720,
    choices: [
      {
        cs: 'Koupit koně za 15 mincí',
        out: 'Valach je opravdu klidný a zapřáhnout ho nebyl problém. Vůz táhne lépe a míň drnčí.',
        effect: { res: { coin: -15, cart: 6, morale: 2 } },
        pref: { generous: 1.5, plainsborn: 2, bold: 1.5, handy: 1.5, thrifty: 0.3, distrustful: 0.4 },
      },
      {
        cs: 'Odmítnout, vlastní koně stačí',
        out: 'Handlíř pokrčil rameny a odešel, valach za ním šel jako stín.',
        pref: { thrifty: 3, distrustful: 2.5, cautious: 2, stubborn: 1.5 },
      },
    ],
  },
  {
    id: 'f2-meet-letter-in-post',
    cs: 'V rozštěpeném kůlu u cesty trčí složený dopis. Na obálce je jméno, které neznáte, a název vsi o kus dál. Pečeť je celá.',
    cooldown: 720,
    weight: 0.7,
    choices: [
      {
        cs: 'Vzít dopis a doručit ho ve vsi',
        out: 'Ve vsi se našla stará žena, která dopis převzala s třesoucíma rukama. Uzavřela ho do zástěry a nic neřekla, ale pohled stačil.',
        effect: { res: { food: -2, morale: 3 } },
        pref: { honest: 3, compassionate: 2.5, calm: 1.5, curious: 1.5, thrifty: 0.5 },
      },
      {
        cs: 'Nechat ho, kde je',
        out: 'Dopis zůstal v kůlu. Vítr s ním pohrával a nikdo se neohlédl.',
        effect: { res: { morale: -1 } },
        pref: { lazy: 2.5, ambitious: 2, distrustful: 1.5, stubborn: 1.5, honest: 0.5 },
      },
    ],
  },
  {
    id: 'f2-meet-bread-girl',
    cs: 'Děvče s košem čerstvých chlebů stojí na rozcestí a nabízí kus po třech mincích. Vzduch voní kvasem a teplou moukou.',
    when: { biome: [3, 4, 6], res: { coin: [3, 100000] } },
    cooldown: 576,
    choices: [
      {
        cs: 'Koupit tři chleby za 9 mincí',
        out: 'Chleby byly ještě teplé a večer se z nich nebyly k pohledání ani drobky. Děvče se rozběhlo domů pro další.',
        effect: { res: { coin: -9, food: 10, morale: 1 } },
        pref: { generous: 2.5, cheerful: 2, hardworking: 1.5, greedy: 0.7, thrifty: 0.4 },
      },
      {
        cs: 'Koupit jeden za 3 mince',
        out: 'Jeden chléb se rozdělil mezi všechny a stačil na jedno pořádné sousto každému.',
        effect: { res: { coin: -3, food: 3 } },
        pref: { thrifty: 3, modest: 2, calm: 1.5, cautious: 1.5 },
      },
    ],
  },
  {
    id: 'f2-meet-old-soldier',
    cs: 'Starý voják s berlí stojí u cesty a prosí o doušek vody. V obličeji má jizvu, v očích unavenou laskavost a kousek vzpomínek.',
    cooldown: 576,
    choices: [
      {
        cs: 'Dát mu napít z měchu',
        out: 'Voják pil pomalu a děkoval. Na odchod pokývl a řekl, že cesta před vámi je klidnější, než se zdá.',
        effect: { res: { water: -5, morale: 2 } },
        pref: { generous: 3, compassionate: 3, honest: 1.5, calm: 1.5, thrifty: 0.4 },
      },
      {
        cs: 'Omluvit se, že vody je málo',
        out: 'Voják pokývl, že rozumí. Zbytek dne bylo ve vzduchu cosi hořkého.',
        effect: { res: { morale: -3 } },
        pref: { thrifty: 2.5, cautious: 2, distrustful: 2, stubborn: 1.5, compassionate: 0.3 },
      },
    ],
  },
];
