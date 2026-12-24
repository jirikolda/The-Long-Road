// Campfire talk. Data only, see js/talk.js. Czech text, spoken in the first person; {masculine|feminine} agrees with the speaker.
// No names appear, so nothing has to decline.

export const TALK_GAP_HOURS = 3; // real hours between two new memories

// Told in this order, so each role has one story that slowly unfolds.
export const ROLE_STORIES = {
  scout: [
    'První mapu jsem si {nakreslil|nakreslila} uhlíkem na stěnu kůlny. Máma ji pak týden drhla.',
    'Jako malé mi říkali, že za kopcem už nic není. Musel{|a} jsem se jít podívat.',
    'Jednou jsem {vedl|vedla} kupce zkratkou. Šli jsme o tři dny déle a on mi to dodnes nezapomněl.',
    'Měl{|a} jsem učitele, starého stopaře. Říkal, že cestu poznáš tak, že se občas otočíš.',
    'Jeho kompas nosím pořád u sebe. Neukazuje na sever, ale zahodit ho nedokážu.',
    'Dřív jsem {chodil sám|chodila sama}. S vámi poprvé nechci dojít dřív než ostatní.',
  ],
  cook: [
    'Vařit mě naučila babička. Sůl nikdy neměřila a mně to nedovolila taky.',
    'Poprvé jsem {vařil|vařila} pro dvacet lidí. Spálené to bylo odspodu, ale snědli všechno.',
    'V jedné hospodě po mně chtěli, abych do polévky {přilil|přilila} vodu. Tu noc jsem {odešel|odešla}.',
    'V pytlíku mám koření z domova. Zbývá ho tak na jedno sváteční jídlo.',
    'Babička říkala, že hladový člověk se hádá a sytý vypráví. Proto se tak snažím.',
    'To koření jsem si {schovával|schovávala} pro někoho doma. Myslím, že ho dám do kotlíku v cíli, pro vás.',
  ],
  wright: [
    'Otec koval podkovy. Já chtěl{|a} kovat meče, a nakonec spravuju hlavně kola.',
    'Můj první hřebík byl křivý jako háček. Otec ho pověsil nad dveře.',
    'Kdysi jsem {opravil|opravila} zvon tak, že zněl o tón níž. Celá ves si zvykala rok.',
    'Když v noci vrže náprava, nespím. Poslouchám, co po mně chce.',
    'Dílnu po otci jsem {prodal|prodala}. Tehdy to vypadalo rozumně.',
    'Ten křivý hřebík mám v kapse. Až dojedeme, zatluču ho nad nové dveře.',
  ],
  healer: [
    'Byliny jsem {sbíral|sbírala} dřív, než jsem {uměl|uměla} číst. Párkrát mě z nich bolelo břicho.',
    'Prvního pacienta jsem {měl|měla} kozu. Přežila a od té doby mě nesnášela.',
    'Lidé mi svěřují věci, o kterých se nemluví. Nosím je s sebou a nikomu je neřeknu.',
    'Jednou jsem {přišel|přišla} pozdě. Od té doby chodím rychle, i když není kam.',
    'Ta rodina mi tehdy upekla chleba na cestu. Nevyčítali mi nic. To bylo nejtěžší.',
    'Poslední dobou spím lépe. Asi proto, že slyším, jak vedle mě všichni dýcháte.',
  ],
  trader: [
    'Poprvé jsem {prodal|prodala} sousedovi jeho vlastní kbelík. Bylo mi šest.',
    'Dobrý obchod poznáš tak, že se druhý den můžete pozdravit.',
    'V jednom městě jsem {prodělal|prodělala} všechno, i boty. Domů jsem {šel bos|šla bosa}.',
    'Pořád si vedu knížku dluhů. Většina jsou dluhy moje.',
    'Jeden z nich je u přítele, který mi půjčil na první vůz. Chci mu to vrátit i s úrokem.',
    'Už vím, co do té knížky nepatří. Třeba tyhle večery, ty se vyčíslit nedají.',
  ],
  guard: [
    'Hlídal{|a} jsem bránu, kterou nikdo nechtěl dobýt. Pět let.',
    'Na hlídce jsem si {povídal|povídala} se sovou. Byla to nejlepší společnost z celé posádky.',
    'Meč jsem {tasil|tasila} jen dvakrát. Jednou na krysu.',
    'Podruhé to bylo doopravdy. Nikomu se nic nestalo, ale ruce se mi třásly do rána.',
    'Od té doby raději mluvím dřív, než po něčem sáhnu.',
    'U brány jsem {hlídal|hlídala} kameny. Tady konečně vím, koho hlídám.',
  ],
};

// One personal line per trait, woven between the role stories.
export const TRAIT_STORIES = {
  cautious: 'Uzly kontroluju dvakrát. Potřetí jen tehdy, když se nikdo nedívá.',
  bold: 'Jako dítě jsem {skočil|skočila} ze střechy do sena. Seno tam ten den nebylo.',
  timid: 'Bojím se spousty věcí. Ale zatím jsem kvůli nim neotočil{|a}.',
  hothead: 'Když vybouchnu, počítám do deseti. Většinou začnu až potom.',
  cheerful: 'Zpívám, hlavně když je zle. Takže si toho zpěvu zas tak nevšímejte.',
  gloomy: 'Čekám to nejhorší. Když nepřijde, mám vlastně docela hezký den.',
  calm: 'Ptáte se, co mě rozhází. Mokré ponožky. Ale nikomu to neříkejte.',
  modest: 'Deka, lžíce a suché místo. Víc by mi jen překáželo.',
  talkative: 'Jednou jsem {vydržel|vydržela} celý den mlčet. Byl{|a} jsem tehdy {sám|sama} a s horečkou.',
  quiet: 'Nemluvím moc. Poslouchat mě baví víc.',
  distrustful: 'Jednou jsem někomu {uvěřil|uvěřila} hned. Od té doby nemám stříbrnou lžíci.',
  handy: 'Když sedím, musím něco vyřezávat. Zatím to nejvíc připomíná brambory.',
  clumsy: 'Ten hrnek minulý týden jsem {rozbil|rozbila} já. Teď už to můžu přiznat.',
  lazy: 'Nejsem {líný|líná}. Jen šetřím síly na něco, co ještě nepřišlo.',
  hardworking: 'Neumím jen tak sedět. Dívejte, už zase přikládám.',
  thrifty: 'Mám schovanou minci na horší časy. Horší časy byly, a stejně jsem ji {neutratil|neutratila}.',
  generous: 'Když něco rozdám, ubude mi jen toho nesení.',
  greedy: 'Chci mít dost. Potíž je, že nevím, kolik to je.',
  honest: 'Jednou jsem {zalhal|zalhala}. Poznali to dřív, než jsem {domluvil|domluvila}.',
  sharpeyed: 'Támhle na kraji světla sedí ježek. Už třetí večer, myslím, že jde s námi.',
  strong: 'Všichni po mně chtějí, abych něco {zvedl|zvedla}. Občas by se mě mohli zeptat i na něco jiného.',
  compassionate: 'Když někdo u ohně mlčí, nechám ho. Jen si sednu o kousek blíž.',
  lucky: 'Našel{|a} jsem dnes podkovu. Nechal{|a} jsem ji tam pro dalšího.',
  stubborn: 'Jednou jsem {šel|šla} tři dny špatným směrem, jen abych nemusel{|a} přiznat chybu.',
  ambitious: 'Chci, aby se o téhle cestě jednou vyprávělo. A abych v tom příběhu {byl|byla}.',
  homesick: 'Doma teď někdo zavírá okenice. Aspoň si to tak představuju.',
  wanderer: 'Nejdéle jsem na jednom místě {vydržel|vydržela} jednu zimu. A byla krátká.',
  curious: 'Celý večer přemýšlím, co bylo za tou odbočkou.',
  forestfriend: 'V lese se mi spí nejlíp. Stromy aspoň nechrápou.',
  plainsborn: 'Potřebuju vidět daleko. Když nevidím obzor, jsem nesvůj{|a}.',
  desertwise: 'V poušti se voda pije po doušcích a řeči se vedou až večer.',
  marshwise: 'Bažina není zlá. Jen nemá ráda, když na ni někdo spěchá.',
  highlander: 'Na horách se říká, že kdo mluví do kopce, nedojde nahoru.',
  superstitious: 'Do ohně se neplivá a sůl se nepodává z ruky do ruky. Neptejte se proč.',
};

// What someone says about the moment. The first matching group with lines wins often, others now and then (js/talk.js).
export const OPINIONS = {
  selfHurt: ['Bolí to, ale u ohně je to lepší.', 'Dejte mi pár dní a zase pomůžu.'],
  hurt: ['Nechte zraněné sedět nejblíž ohni.', 'Zítra půjdeme pomaleji. Kvůli zraněným to za to stojí.'],
  food: ['Zásoby jídla se mi nelíbí. V dalším městě bychom měli nakoupit.', 'Dnes si vezmu menší porci.'],
  water: ['Vody je málo. Ani na čaj bych ji teď neplýtval{|a}.', 'Sudy znějí prázdně, když na ně klepu.'],
  cart: ['Vůz sténá víc než my. Potřebuje opravu.', 'To levé kolo se mi vůbec nezdá.'],
  low: ['Poslední dny byly dlouhé. Jsem rád{|a}, že aspoň ten oheň hoří.', 'Teď se mi moc mluvit nechce. Ale zůstanu sedět.'],
  high: ['Takhle by to mohlo jít dál pořád.', 'Dlouho mi nebylo tak dobře.'],
  near: ['Cíl už není daleko. Nevím, jestli se těším, nebo mi to bude líto.', 'Ještě kousek. Zkuste si tenhle večer zapamatovat.'],
};

export const WEATHER_TALK = {
  clear: 'Obloha je čistá. Takové večery mám {nejradši|nejraději}.',
  cloud: 'Zataženo, ale neprší. Beru to.',
  rain: 'Slyšíte, jak bubnuje do plachty? Pod střechou mi to nevadí.',
  storm: 'Ten hrom byl blízko. Posuňte se, ať se všichni vejdeme pod plachtu.',
  fog: 'V té mlze mám pocit, že za kruhem světla nic není.',
  wind: 'Vítr nám bere jiskry. Hlídejte deky.',
  heat: 'I večer je horko. Oheň udržuju jen kvůli čaji.',
  sandstorm: 'Písek mám i mezi zuby. Kašu dnes nechci.',
  snow: 'Sníh syčí, když padá do plamenů.',
  blizzard: 'Jestli ten oheň zhasne, jdu spát ke koním.',
  frost: 'Zepředu se peču, zezadu mrznu.',
};

export const BIOME_TALK = {
  1: 'Řeka šumí. Ráno si v ní opláchnu nohy.',
  2: 'Cítím sůl ve vzduchu. Moře je hned tady.',
  3: 'Na pláni je vidět každý cizí oheň. Zatím jen ten náš.',
  4: 'V lese něco praská. Doufám, že jen dřevo.',
  5: 'Poušť v noci vychladne rychleji, než byste čekali.',
  6: 'Nohy si pamatují každý dnešní kopec.',
  7: 'Žáby dnes řvou tak, že neslyším vlastní myšlenky.',
  8: 'Tady nahoře jsou hvězdy blíž. Nebo jsem jen {unavený|unavená}.',
  9: 'Sníh všude kolem. Oheň vypadá ještě oranžověji.',
};

export const TALK_TEXT = {
  open: 'Posedět u ohně',
  title: 'U ohně',
  fresh: 'Někdo má chuť vyprávět. Koho poprosíš?',
  wait: 'Další vzpomínka přijde asi za {time}. Zatím si můžete povídat o cestě.',
  done: 'Všechny vzpomínky už zazněly. Povídat se dá dál.',
  badge: 'nová vzpomínka',
  memory: 'Vzpomínka',
  now: 'O cestě',
  older: 'Dřívější vzpomínky',
  scene: 'Posádka sedí kolem ohně.',
};
