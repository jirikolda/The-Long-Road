// Event deck, part 3: the people and the journey. Events driven by traits, skills, relationships between two people,
// resources and journey progress. Data only, no logic. Field reference: the header of js/events.js.
// Czech text, English names only in the nominative. Two people in one sentence use the present tense (no gendered past form).

export const EVENTS_CREW = [
  // ---- Traits ----
  {
    id: 'gloomy-omens',
    cs: '{who} celé odpoledne předpovídá, co všechno se na cestě pokazí: studna, most, počasí. Nic z toho se nestalo, ale po hodině poslouchání je všem do pláče.',
    when: { trait: 'gloomy' },
    cooldown: 432,
    effect: { crew: { all: { morale: -2 } } },
  },
  {
    id: 'calm-fireside',
    cs: '{who} sedí u ohně s hrnkem horkého nápoje a nespěchá s ničím. Jeden po druhém si přisedají ostatní. Nikdo nic neříká a všem je dobře.',
    when: { trait: 'calm' },
    cooldown: 432,
    effect: { res: { morale: 1 }, crew: { all: { morale: 2 } } },
  },
  {
    id: 'talkative-tales',
    cs: '{who} vypráví už třetí hodinu o tom, jak {who|potkal|potkala} medvěda, vlka a císařova bratrance. Příběh se prodlužuje a zdá se, že potrvá do soumraku.',
    when: { trait: 'talkative' },
    cooldown: 432,
    choices: [
      {
        cs: 'Nechat vyprávět',
        out: 'Příběh byl tak podivný, že si ho všichni pamatovali ještě za týden. Cesta utekla jako voda.',
        effect: { res: { morale: 4 }, crew: { who: { morale: 3 } } },
        pref: { cheerful: 2, calm: 2, lazy: 2, curious: 2, hothead: 0.4 },
      },
      {
        cs: 'Zdvořile požádat o ticho',
        out: 'Vypravěč se na chvíli urazil, ale pak se rozesmál. Zbytek dne se jelo v tichu.',
        effect: { res: { morale: -1 }, crew: { who: { morale: -4 } } },
        pref: { quiet: 3, gloomy: 2, hothead: 2, distrustful: 1.5, ambitious: 1.5 },
      },
    ],
  },
  {
    id: 'quiet-water',
    cs: '{who} {who|celý den nepromluvil|celý den nepromluvila}. Večer se u každého místa u ohně objevila čerstvá voda, přesně tolik, kolik kdo potřeboval.',
    when: { trait: 'quiet' },
    cooldown: 576,
    effect: { res: { water: 4, morale: 1 } },
  },
  {
    id: 'honest-purse',
    cs: 'U cesty ležel prázdný váček s uvázanou šňůrkou. Uvnitř byly čtyři mince a lístek se jménem. {who} ho {who|zvedl|zvedla} a dlouho přemýšlí.',
    when: { trait: 'honest' },
    cooldown: 576,
    choices: [
      {
        cs: 'Nechat váček na viditelném místě',
        out: 'Váček zůstal na pařezu a mince v něm zazvonily. Nikdo na něj nesáhl, jen se každý ohlédl.',
        effect: { res: { morale: 2 }, crew: { who: { morale: 3 } } },
        pref: { honest: 3, compassionate: 2, superstitious: 1.5, greedy: 0.1 },
      },
      {
        cs: 'Vzít mince do společné kasy',
        out: 'Čtyři mince navíc se hodí, ale {who} {who|šel|šla} dalších pár hodin mlčky.',
        effect: { res: { coin: 4 }, crew: { who: { morale: -5 } } },
        pref: { greedy: 3, thrifty: 3, honest: 0.2 },
      },
    ],
  },
  {
    id: 'greedy-glint',
    cs: '{who} {who|zahlédl|zahlédla} v příkopu lesknout se minci. Když {who|se sklonil|se sklonila}, {who|uviděl|uviděla} další, a ještě jednu.',
    when: { trait: 'greedy' },
    cooldown: 576,
    choices: [
      {
        cs: 'Zastavit a prohrabat celý příkop',
        out: 'Byla to stará hromádka drobných, sotva na novou botu. Ale prohledávání trvalo půl dne.',
        effect: { res: { coin: 6, food: -3, morale: -1 } },
        pref: { greedy: 3, thrifty: 2, curious: 1.5, ambitious: 0.5 },
      },
      {
        cs: 'Vzít, co je na očích, a jet dál',
        out: 'Pár mincí zacinkalo v kapse a vůz se nezastavil.',
        effect: { res: { coin: 2 } },
        pref: { ambitious: 2, stubborn: 2, lazy: 1.2, honest: 1.2 },
      },
    ],
  },
  {
    id: 'generous-beggar',
    cs: 'Na rozcestí sedí vyzáblý žebrák s prázdnou miskou. {who} {who|pohlédl|pohlédla} na žebráka a pak na vůz, kde leží pytel mouky.',
    when: { trait: 'generous' },
    cooldown: 432,
    choices: [
      {
        cs: 'Dát mu jídlo',
        out: 'Žebrák se uklonil a řekl jen: „Ať vás cesta nese.“ Všichni cítili, že je to víc než cenné slovo.',
        effect: { res: { food: -10, morale: 4 } },
        pref: { generous: 3, compassionate: 3, cheerful: 1.5, thrifty: 0.3, greedy: 0.1 },
      },
      {
        cs: 'Jít dál, zásob je málo',
        out: 'Žebrák se za vámi díval, dokud nebyl jen tečkou. {who} {who|šel|šla} celou dobu s očima v zemi.',
        effect: { crew: { who: { morale: -6 } } },
        pref: { thrifty: 3, greedy: 2, distrustful: 2, stubborn: 1.5 },
      },
    ],
  },
  {
    id: 'curious-path',
    cs: '{who} {who|objevil|objevila} vedle cesty stezku, na které se ve slunci leskne cosi bílého. „Jen dvacet kroků,“ říká, „a vrátíme se.“',
    when: { trait: 'curious' },
    cooldown: 432,
    choices: [
      {
        cs: 'Podívat se, kam stezka vede',
        out: 'Stezka vedla k skryté loučce s pramenem a pár zapomenutými mincemi. Cesta zpátky zabrala půl hodiny.',
        effect: { res: { coin: 5, water: 4, food: -3, morale: 1 } },
        pref: { curious: 3, wanderer: 2.5, bold: 1.5, ambitious: 0.4 },
      },
      {
        cs: 'Držet se cesty',
        out: 'Stezka zůstala za vámi. {who} {who|se ještě dlouho ohlížel|se ještě dlouho ohlížela}.',
        effect: { crew: { who: { morale: -3 } } },
        pref: { stubborn: 2.5, ambitious: 2, cautious: 2, homesick: 1.5 },
      },
    ],
  },
  {
    id: 'hothead-feud',
    cs: '{who} {who|se pohádal|se pohádala} na cestě s mladým pastevcem o potok, který mu nepatří. Rozčilené hlasy se rozléhají celým údolím.',
    when: { trait: 'hothead' },
    weight: 0.8,
    cooldown: 576,
    choices: [
      {
        cs: 'Zadržet ho a omluvit se',
        out: 'Chvíli to trvalo, ale pastevec se uklidnil a podal jim džber vody. {who} {who|se na zbytek dne zamračil|se na zbytek dne zamračila}.',
        effect: { res: { water: 5 }, crew: { who: { morale: -4 } } },
        pref: { calm: 3, compassionate: 2.5, honest: 2, cautious: 1.5, hothead: 0.5 },
      },
      {
        cs: 'Nechat ho, ať si to vyřídí',
        out: 'Došlo na pár slov a jeden vylitý hrnek, ale pak se oba rozešli. Nálada je rozbitá a pastevec vypadá nadšeně.',
        effect: { res: { morale: -6 }, crew: { who: { morale: 2 } } },
        pref: { hothead: 3, bold: 2, distrustful: 1.5, calm: 0.3 },
      },
    ],
  },
  {
    id: 'lucky-find',
    cs: '{who} {who|zakopl|zakopla} o kámen u cesty. Pod ním ležel kožený váček s pár mincemi. Takhle to bývá pokaždé: {who} má prostě štěstí.',
    when: { trait: 'lucky' },
    cooldown: 576,
    effect: { res: { coin: 6, morale: 1 } },
  },
  {
    id: 'homesick-letter',
    cs: '{who} sedí u ohně a píše dopis, který nikdo nikdy nepřečte. Papír se třese ve světle plamenů a tužka se pohybuje pomalu.',
    when: { trait: 'homesick' },
    cooldown: 432,
    choices: [
      {
        cs: 'Přisednout a poslouchat vyprávění o domově',
        out: 'Domov byl malý a daleko, s kozí farmou a rozbitým plotem. Povídalo se do noci a zdá se, že se ulevilo oběma.',
        effect: { res: { food: -2, morale: 1 }, crew: { who: { morale: 7 } } },
        pref: { compassionate: 3, talkative: 2, calm: 1.5, cheerful: 1.5 },
      },
      {
        cs: 'Nechat ho o samotě',
        out: 'Dopis zůstal nedopsaný. Ráno vítr odvál popel z ohniště.',
        effect: { crew: { who: { morale: -4 } } },
        pref: { quiet: 2.5, distrustful: 2, lazy: 1.5, ambitious: 1.5 },
      },
    ],
  },
  {
    id: 'superstitious-raven',
    cs: 'Na plachtě vozu se usadil havran a netrpělivě se rozhlíží. {who} {who|zbledl|zbledla}: prý to znamená smutek nebo smrt, ale nikdo neví, čí.',
    when: { trait: 'superstitious' },
    cooldown: 576,
    choices: [
      {
        cs: 'Obětovat havranovi kus chleba',
        out: 'Havran sklovitým okem sledoval, jak se drobky rozsypaly. Pak sebral jeden a odletěl. {who} {who|se usmál|se usmála} poprvé za dlouhou dobu.',
        effect: { res: { food: -3 }, crew: { who: { morale: 6 } } },
        pref: { superstitious: 3, compassionate: 2, cheerful: 1.5, thrifty: 0.4 },
      },
      {
        cs: 'Nahlas se tomu zasmát',
        out: 'Smích se rozlehl údolím, havran zakrákal a odletěl. {who} {who|ještě dlouho tiše vrtěl|ještě dlouho tiše vrtěla} hlavou.',
        effect: { res: { morale: 1 }, crew: { who: { morale: -6 } } },
        pref: { cheerful: 2, bold: 2, hothead: 1.5, distrustful: 1.5, superstitious: 0.1 },
      },
    ],
  },
  {
    id: 'stubborn-shortcut',
    cs: '{who} trvá na tom, že zná zkratku. „Přes ten les a pak přímo,“ opakuje už potřetí a nedá se zastavit.',
    when: { trait: 'stubborn' },
    cooldown: 576,
    choices: [
      {
        cs: 'Zkusit zkratku',
        out: 'Zkratka vedla přes kamení a náhorní trní. Vůz se potloukl, ale na druhé straně se našla studna a trochu stínu. {who} {who|mlčel|mlčela} s hrdým výrazem.',
        effect: { res: { food: -6, cart: -5, water: 4 }, crew: { who: { morale: 5 } } },
        pref: { stubborn: 3, bold: 2, wanderer: 1.5, cautious: 0.4 },
      },
      {
        cs: 'Držet se cesty',
        out: '{who} {who|neřekl|neřekla} už ani slovo a celý den {who|šel|šla} o půl kroku za vozem.',
        effect: { crew: { who: { morale: -5 } } },
        pref: { cautious: 2, calm: 2, lazy: 1.5, honest: 1.5, stubborn: 0.5 },
      },
    ],
  },
  {
    id: 'bold-race',
    cs: '{who} {who|vyzval|vyzvala} celý vůz na závod až k vzdálenému kopci. Kdo bude poslední, vaří celý týden.',
    when: { trait: 'bold' },
    cooldown: 576,
    choices: [
      {
        cs: 'Přijmout výzvu',
        out: 'Do kopce se letělo se smíchem a drobným šťouchancem. Vařit bude nejspíš ten, kdo se smál nejvíc.',
        effect: { res: { food: -3 }, crew: { all: { morale: 4 } } },
        pref: { bold: 3, cheerful: 2.5, ambitious: 2, hothead: 1.5, lazy: 0.3 },
      },
      {
        cs: 'Odmítnout s úsměvem',
        out: '{who} {who|pokrčil|pokrčila} rameny a závod proběhl sám se sebou.',
        effect: { crew: { who: { morale: -3 } } },
        pref: { cautious: 2.5, lazy: 2.5, calm: 1.5, gloomy: 1.5 },
      },
    ],
  },
  {
    id: 'thrifty-leftovers',
    cs: '{who} {who|sesbíral|sesbírala} po večeři zbytky: okousky chleba, kosti, zbylou kaši. Z toho se dá druhý den uvařit ještě hustá polévka. Nikdo se tomu nesměje, protože všichni z toho budou jíst.',
    when: { trait: 'thrifty' },
    cooldown: 432,
    effect: { res: { food: 4 } },
  },
  {
    id: 'forestfriend-forest',
    cs: '{who} {who|se mezi stromy proměnil|se mezi stromy proměnila}: kráčí tišeji, hlavu zvedá k větvím. Zastavuje se u starého dubu a pokládá na kůru dlaň, jako by ho zdravil.',
    when: { biome: [4], trait: 'forestfriend' },
    cooldown: 432,
    effect: { res: { morale: 2, food: 3 } },
  },
  {
    id: 'plainsborn-horizon',
    cs: '{who} {who|se zastavil|se zastavila} uprostřed pláně a zhluboka {who|se nadechl|se nadechla}. „Tohle je moje,“ {who|řekl|řekla} tiše, „žádné zdi, jen vítr.“',
    when: { biome: [3], trait: 'plainsborn' },
    cooldown: 432,
    effect: { res: { morale: 2 }, crew: { who: { morale: 4 } } },
  },
  {
    id: 'desertwise-signs',
    cs: '{who} {who|se k zemi sklonil|se k zemi sklonila} a {who|rozetřel|rozetřela} mezi prsty písek. „Za dvě hodiny bude vítr,“ říká. „Dnes se přenocuje za dunou.“ Má pravdu, jako vždycky.',
    when: { biome: [5], trait: 'desertwise' },
    cooldown: 432,
    effect: { res: { morale: 1, water: 3 } },
  },
  {
    id: 'marshwise-path',
    cs: '{who} {who|zkoušel|zkoušela} hůlkou každý krok. „Tady je to pevné, tady ne,“ říká a jde první. Vůz jede po vyšlapané stopě, kolo za kolem, bez jediného zaváhání.',
    when: { biome: [7], trait: 'marshwise' },
    cooldown: 432,
    effect: { res: { cart: 2, morale: 2 } },
  },
  {
    id: 'highlander-song',
    cs: '{who} {who|spustil|spustila} horský jódl. Z protějších skal přišla odpověď a za chvíli zpívají všichni, každý jinak. Nikdo nezná slova, ale melodie se nese přes celé údolí.',
    when: { biome: [6, 8], trait: 'highlander' },
    cooldown: 432,
    effect: { res: { morale: 3 }, crew: { all: { morale: 2 } } },
  },

  // ---- Skills ----
  {
    id: 'healer-herbs',
    cs: '{who.role} {who} {who|natrhal|natrhala} u cesty hrst bylin a večer z nich {who|uvařil|uvařila} odvar. Bolavá záda povolila a hlavy se vyjasnily.',
    when: { skill: { heal: 3 } },
    cooldown: 432,
    effect: { res: { morale: 2 }, crew: { all: { morale: 3 } } },
  },
  {
    id: 'wright-axle',
    cs: '{who.role} {who} {who|prošel|prošla} vůz a {who|našel|našla} prasklinu v zadní ose. „Do týdne by to prasklo,“ říká. „Jestli chceme, teď je čas to spravit.“',
    when: { skill: { fix: 3 }, biome: [6, 8, 3] },
    cooldown: 576,
    choices: [
      {
        cs: 'Vyměnit osu hned',
        out: 'Práce trvala půl dne a spotřebovala víc dřeva, než se čekalo, ale zadní náprava drží jako skála.',
        effect: { res: { cart: 10, food: -5 } },
        pref: { handy: 3, hardworking: 2.5, cautious: 2, calm: 1.5, lazy: 0.4 },
      },
      {
        cs: 'Podvázat a jet dál',
        out: 'Provizorní obvaz z lýka vydržel den. Pak se osa zamlela a {who} {who|zavrtěl|zavrtěla} hlavou.',
        effect: { res: { cart: 2, morale: -3 } },
        pref: { ambitious: 2.5, stubborn: 2, bold: 1.5, lazy: 1.5, handy: 0.3 },
      },
    ],
  },
  {
    id: 'cook-stew',
    cs: '{who.role} {who} {who|vzal|vzala} zbytky: pár brambor, kus slaniny, hrst bylin. Za hodinu z toho byla polévka, kterou všichni snědli do poslední kapky.',
    when: { skill: { cook: 3 } },
    cooldown: 432,
    effect: { res: { morale: 3, food: 2 } },
  },
  {
    id: 'cook-feast',
    cs: '{who.role} {who} naznačuje, že zásob je dost na pořádnou večeři: pečené maso, chléb s máslem, i kapka vína, kdyby se našla.',
    when: { skill: { cook: 4 }, res: { food: [60, 100] } },
    cooldown: 576,
    choices: [
      {
        cs: 'Uspořádat hostinu',
        out: 'Hostina trvala do pozdní noci. Zpívalo se a smálo. Ráno bylo v pytlích znatelně lehčeji, ale nikdo nelitoval.',
        effect: { res: { food: -13, morale: 7 }, crew: { all: { morale: 3 } } },
        pref: { cheerful: 3, generous: 2.5, talkative: 1.5, thrifty: 0.2 },
      },
      {
        cs: 'Šetřit, cesta je dlouhá',
        out: '{who.role} {who} {who|pokrčil|pokrčila} rameny a večeře byla stejná jako vždycky.',
        pref: { thrifty: 3, cautious: 2.5, modest: 2, gloomy: 1.5 },
      },
    ],
  },
  {
    id: 'scout-shortcut',
    cs: '{who.role} {who} {who|se vrátil|se vrátila} z obhlídky a hlásí: za dalším pahorkem je pevná půda a čistý brod. Vůz se tam dostane bez zbytečných okliček.',
    when: { skill: { nav: 3 } },
    cooldown: 432,
    effect: { res: { morale: 2, food: 2 } },
  },
  {
    id: 'trader-offer',
    cs: 'Pocestný s plným vozem nabízí výměnu: sudík soli za pár dobrých jídel. {who.role} {who} se na něj dívá přivřenýma očima a v duchu počítá.',
    when: { skill: { trade: 3 }, res: { food: [20, 100] } },
    weight: 0.8,
    cooldown: 576,
    choices: [
      {
        cs: 'Dohodnout výměnu',
        out: 'Po krátkém handlu se podařilo vytěžit z výměny víc, než se čekalo. Pocestný odjel s širokým úsměvem, a nejspíš i s pocitem, že vyhrál.',
        effect: { res: { food: -6, coin: 10 } },
        pref: { thrifty: 2.5, greedy: 2.5, curious: 1.2, honest: 1, generous: 0.5 },
      },
      {
        cs: 'Odmítnout, výměna je podezřelá',
        out: 'Pocestný pokrčil rameny a odešel dál po cestě.',
        pref: { distrustful: 3, cautious: 2, honest: 1.5, stubborn: 1.5 },
      },
    ],
  },
  {
    id: 'guard-night',
    cs: 'V noci {who.role} {who} {who|zaslechl|zaslechla} šustění u zásob. Zloděj, který utíkal s pytlem, se zastavil s ručníkem přes obličej, hodil pytel na zem a zmizel ve tmě.',
    when: { skill: { guard: 3 } },
    cooldown: 576,
    effect: { res: { morale: 2 }, crew: { who: { morale: 3 } } },
  },
  {
    id: 'healer-fever',
    cs: 'Někoho z posádky skolila zimnice. Oči se lesknou a ruce se třesou, i když slunce hřeje. {who.role} {who} už přikládá nemocnému dlaň na čelo.',
    when: { skill: { heal: 3 }, res: { morale: [0, 55] } },
    cooldown: 576,
    choices: [
      {
        cs: 'Zastavit a pečovat o něj',
        out: 'Čaj z lipového květu, studené obklady a trpělivost. K ránu zimnice povolila a nemocný usnul klidným spánkem.',
        effect: { res: { food: -5, water: -5, morale: 6 } },
        pref: { compassionate: 3, calm: 2, generous: 1.5, ambitious: 0.3 },
      },
      {
        cs: 'Jít dál a nechat horečku vypotit na voze',
        out: 'Vůz se kolébal a nemocný se potil pod dekami. Zimnice sice ustoupila, ale nálada klesla.',
        effect: { res: { morale: -6 } },
        pref: { stubborn: 2.5, ambitious: 2, hothead: 1.5, distrustful: 1.2 },
      },
    ],
  },

  // ---- Two people ----
  {
    id: 'pair-friends-seat',
    cs: '{who} a {who2} dnes celé odpoledne sdílejí jedno místo na kozlíku. Co si mají říct, to nikdo neví, ale smích se rozléhá až dozadu.',
    when: { pair: { rel: [1, 2] } },
    cooldown: 432,
    effect: { res: { morale: 1 }, crew: { who: { morale: 3 }, who2: { morale: 3 } } },
  },
  {
    id: 'pair-feud-silence',
    cs: '{who} a {who2} spolu nemluví už třetí den. Chodí vždycky na opačné straně vozu, jedí na opačných koncích ohně a nikdy se nezeptají na nic, co by druhému mohlo posloužit.',
    when: { pair: { rel: [-2, -1] } },
    cooldown: 432,
    choices: [
      {
        cs: 'Posadit je k sobě na kozlík',
        out: 'Ze začátku se vlekla tichá nenávist, ale po dvou hodinách začali oba mluvit o počasí a pak o vozu. Zatím to stačí.',
        effect: { res: { morale: -3 }, crew: { who: { morale: -3 }, who2: { morale: -3 } }, rel: [['who', 'who2', 1]] },
        pref: { calm: 3, compassionate: 2.5, honest: 2, hothead: 0.3 },
      },
      {
        cs: 'Rozdělit jim práci, ať se nepotkají',
        out: 'Vozka oddechl, každý dostal svůj kus úkolů a stáli od sebe na dvou stranách tábora. Ticho se ale rozšířilo i na ostatní.',
        effect: { res: { morale: -1 } },
        pref: { lazy: 2.5, cautious: 2, distrustful: 2, quiet: 1.5 },
      },
    ],
  },
  {
    id: 'pair-whisper-fire',
    cs: '{who} a {who2} dlouho do noci šeptají u ohně. Z dálky je slyšet jen smích a občas šustnutí papíru. Ráno oba vstávají lehčí a ostatní se jim vyhýbají s vědoucím úsměvem.',
    when: { pair: { rel: [1, 2] } },
    cooldown: 576,
    choices: [
      {
        cs: 'Nechat je na pokoji',
        out: 'Ráno oba rozdělávali oheň s podezřelou svědomitostí a nikdo nezapochyboval, že mezi nimi je něco víc než přátelství.',
        effect: { crew: { who: { morale: 3 }, who2: { morale: 3 } }, rel: [['who', 'who2', 1]] },
        pref: { calm: 2, compassionate: 2.5, quiet: 2, cheerful: 1.5 },
      },
      {
        cs: 'Přisednout a přidat se k rozhovoru',
        out: 'Při příchodu se hovor zadrhl a pak se změnil na hovor o počasí. Za půl hodiny se ale mluvilo všem dobře a nálada vzrostla.',
        effect: { res: { morale: 2 } },
        pref: { talkative: 3, curious: 2.5, cheerful: 2, distrustful: 1.2 },
      },
    ],
  },
  {
    id: 'pair-rivalry',
    cs: '{who} a {who2} soutěží o všechno: kdo rychleji naloží, kdo dřív nakrmí koně, kdo bude mít ráno prázdnější misku. Zpočátku to bylo k smíchu. Dnes už to nikoho nebaví.',
    when: { pair: { rel: [-2, -1] } },
    cooldown: 576,
    choices: [
      {
        cs: 'Uspořádat férový souboj o večeři',
        out: 'Soutěžilo se v házení podkovou. Oba se k rozhodčím otáčeli a zuřivě protestovali, ale nakonec vyhrál ten, kdo si myslel, že prohraje.',
        effect: { res: { food: -5, morale: 3 }, rel: [['who', 'who2', -1]] },
        pref: { cheerful: 3, bold: 2, talkative: 1.5, calm: 0.8 },
      },
      {
        cs: 'Oba zdvořile okřiknout',
        out: 'Oba se ztišili a tváří se uraženě, ale soutěžit přestali. Nálada je krátce horší.',
        effect: { crew: { all: { morale: -2 } } },
        pref: { calm: 2.5, honest: 2, hothead: 1.5, stubborn: 1.5 },
      },
    ],
  },
  {
    id: 'pair-peace-soup',
    cs: '{who} nese misku horké polévky a beze slova ji podává {who2}. {who2} ji přijímá se skloněnou hlavou. Nikdo si nic neříká, ale celé odpoledne je tisíckrát klidnější.',
    when: { pair: { rel: [-2, -1] } },
    weight: 0.6,
    cooldown: 576,
    effect: { res: { morale: 2 }, rel: [['who', 'who2', 1]] },
  },
  {
    id: 'pair-gift-swap',
    cs: '{who} a {who2} si dnes vyměňují dárky: dřevěnou píšťalku za pletený náramek. Žádné velké gesto, ale oba vypadají víc než spokojeně.',
    when: { pair: { rel: [1, 2] } },
    weight: 0.8,
    cooldown: 576,
    effect: { res: { morale: 1 }, crew: { who: { morale: 4 }, who2: { morale: 4 } } },
  },

  // ---- Resources ----
  {
    id: 'low-water-ration',
    cs: 'Měch s vodou je podezřele lehký. {who} ho {who|zvedl|zvedla} k uchu a {who|zatřásl|zatřásla} jím. Šplouchání skoro není slyšet.',
    when: { res: { water: [0, 25] } },
    cooldown: 288,
    choices: [
      {
        cs: 'Zkrátit příděl a jít dál',
        out: 'Každý dostal po kapce. Jazyky se lepily k patrům, ale všichni vydrželi.',
        effect: { res: { morale: -7 } },
        pref: { modest: 3, stubborn: 2, desertwise: 2, cautious: 1.5, lazy: 0.5 },
      },
      {
        cs: 'Zvolnit a hledat pramen v okolí',
        out: 'Našel se mělký potůček. Voda byla zakalená, ale pitná, a po půl dni byly měchy znovu plné.',
        effect: { res: { water: 10, food: -5 } },
        pref: { sharpeyed: 3, curious: 2, hardworking: 2, bold: 1.5, lazy: 0.4 },
      },
    ],
  },
  {
    id: 'low-cart-rattle',
    cs: 'Vůz skřípe, drnčí a při každém výmolu hlasitě naříká. {who} {who|přiložil|přiložila} ucho k ose a {who|zavrtěl|zavrtěla} hlavou.',
    when: { res: { cart: [0, 35] } },
    cooldown: 288,
    choices: [
      {
        cs: 'Zastavit a vůz pořádně opravit',
        out: 'Utahovalo se, mazalo a vyměňovaly se hřeby. Večer vůz jel, jako by měl dvě nové osy.',
        effect: { res: { cart: 14, food: -6, morale: 1 } },
        pref: { handy: 3, hardworking: 2.5, cautious: 2, calm: 1.5, lazy: 0.3 },
      },
      {
        cs: 'Jet dál, až to vydrží',
        out: 'Vůz skřípal dál, každou hodinu o trochu hlasitěji. Nálada byla hned na ráno o poznání horší.',
        effect: { res: { morale: -4 } },
        pref: { stubborn: 3, ambitious: 2, lazy: 1.5, bold: 1.2, cautious: 0.3 },
      },
    ],
  },
  {
    id: 'low-morale-fire',
    cs: 'Nálada je pod bodem mrazu. Večeře proběhla v tichosti, každý zíral do ohně a nikdo nechtěl jako první odejít spát.',
    when: { res: { morale: [0, 30] } },
    cooldown: 288,
    choices: [
      {
        cs: 'Uvařit něco dobrého a uspořádat večer',
        out: 'Z posledních zásob se vykouzlila voňavá večeře. Dlouho se vyprávělo a pomalu se začalo i zpívat.',
        effect: { res: { food: -10, morale: 7 }, crew: { all: { morale: 3 } } },
        pref: { cheerful: 3, generous: 2.5, compassionate: 2, talkative: 1.5, thrifty: 0.3 },
      },
      {
        cs: 'Jít brzy spát a doufat v lepší den',
        out: 'Ráno bylo studené a chmurné. Ale nikdo nic nezvládl pokazit.',
        effect: { res: { morale: 1 } },
        pref: { lazy: 3, calm: 2, gloomy: 2, quiet: 1.5, cheerful: 0.3 },
      },
    ],
  },
  {
    id: 'rich-tailor',
    cs: 'Putující krejčí nabízí novou plachtu na vůz: pevnou, voskovanou, s kapsami na nářadí. Celý vůz se na ni dívá s touhou. Říká, že vezme dvacet mincí.',
    when: { res: { coin: [60, 100000], cart: [0, 85] } },
    weight: 0.8,
    cooldown: 720,
    choices: [
      {
        cs: 'Koupit plachtu za 20 mincí',
        out: 'Nová plachta voní voskem a pevně drží. Vůz je o poznání pohodlnější a nálada s ním.',
        effect: { res: { coin: -20, cart: 10, morale: 2 } },
        pref: { generous: 2, handy: 2, cautious: 1.5, cheerful: 1.2, thrifty: 0.3, greedy: 0.3 },
      },
      {
        cs: 'Ušetřit a spravit starou',
        out: 'Krejčí se uklonil a zmizel i s balíkem látky. Stará plachta ještě chvíli vydrží.',
        pref: { thrifty: 3, greedy: 2.5, distrustful: 2, stubborn: 1.5 },
      },
    ],
  },
  {
    id: 'full-larder',
    cs: 'Pytle jsou plné, měchy plné, a když {who} {who|otevřel|otevřela} poslední truhlici, vyvalila se z ní vůně uzeného masa. Skoro škoda, že se to nedá všechno naráz sníst.',
    when: { res: { food: [85, 100] } },
    weight: 0.8,
    cooldown: 576,
    choices: [
      {
        cs: 'Uspořádat malou hostinu',
        out: 'Z plných pytlů vznikla veselá večeře. Zpívalo se do noci.',
        effect: { res: { food: -13, morale: 4 } },
        pref: { cheerful: 3, generous: 2.5, talkative: 1.5, thrifty: 0.3 },
      },
      {
        cs: 'Uložit zásoby a jít dál',
        out: 'Truhla se zavřela a vůz pokračoval. Nikdo si nestěžoval, ale ani se neradoval.',
        pref: { thrifty: 3, cautious: 2, modest: 2, gloomy: 1.5 },
      },
    ],
  },
  {
    id: 'empty-last-crust',
    cs: 'Zbývá poslední krajíc chleba. {who} ho {who|držel|držela} v dlani a {who|čekal|čekala}, až někdo promluví.',
    when: { res: { food: [0, 15] } },
    cooldown: 288,
    choices: [
      {
        cs: 'Rozdělit ho na stejné díly',
        out: 'Každý dostal pár drobků. Nikdo nepřestal být hladový, ale nikdo se necítil podveden.',
        effect: { res: { morale: 3 } },
        pref: { honest: 3, compassionate: 2.5, generous: 2, calm: 1.5, greedy: 0.2 },
      },
      {
        cs: 'Poslat někoho nalovit něco z okolí',
        out: 'Návrat byl pozdě v noci, vyčerpaný, ale s výsledkem: dva zajíci a hrst kořenů.',
        effect: { res: { food: 8, morale: -6 }, crew: { who: { morale: -3 } } },
        pref: { bold: 2.5, hardworking: 2, strong: 1.5, hothead: 1.5, lazy: 0.3 },
      },
    ],
  },

  // ---- Rare, journey milestones ----
  {
    id: 'early-last-roofs',
    cs: 'Za zády mizí poslední střechy domova a komíny se tenčí v mlze. Je to tichá chvíle a nikdo ji nechce narušit.',
    when: { progress: [0, 0.1] },
    once: true,
    choices: [
      {
        cs: 'Zastavit a naposledy se ohlédnout',
        out: 'Chvíli se stálo mlčky. Pak vozka mlaskl a kola se rozjela, trochu těžce, ale s přesvědčením.',
        effect: { res: { morale: -3 }, crew: { all: { morale: 2 } } },
        pref: { homesick: 3, calm: 1.5, compassionate: 2, superstitious: 1.5, ambitious: 0.3 },
      },
      {
        cs: 'Nedívat se zpátky a jít dál',
        out: 'Šlo se dál, zrychleným krokem. Nikdo se neohlédl a nálada se zvedla.',
        effect: { res: { morale: 2 } },
        pref: { ambitious: 3, bold: 2, stubborn: 2, wanderer: 1.5, homesick: 0.3 },
      },
    ],
  },
  {
    id: 'halfway-feast',
    cs: 'Podle mapy a pocitu jste právě překročili polovinu cesty. Většina zná číslo, ale {who} to {who|řekl|řekla} nahlas: „Půl cesty za námi!“ Chvíli se nikdo nehýbal.',
    when: { progress: [0.45, 0.55] },
    once: true,
    choices: [
      {
        cs: 'Oslavit',
        out: 'Z posledních zásob se uvařilo něco slavnostního. Zpívalo se, smálo i plakalo.',
        effect: { res: { food: -10, morale: 7 }, crew: { all: { morale: 4 } } },
        pref: { cheerful: 3, generous: 2.5, talkative: 2, thrifty: 0.3 },
      },
      {
        cs: 'Šetřit síly na druhou půlku',
        out: 'Bylo to klidné, skoro zbožné jako ráno před svátkem. Nikdo moc neřekl, ale všichni se trochu narovnali.',
        effect: { res: { morale: 2 } },
        pref: { thrifty: 2.5, cautious: 2, calm: 2, modest: 2, ambitious: 1.2 },
      },
    ],
  },
  {
    id: 'late-last-stretch',
    cs: 'Cíl už není vzdálená představa, ale něco, co se dá spočítat na prstech. Kůň to cítí a zrychluje. {who} {who|se usmál|se usmála} poprvé po dlouhé době.',
    when: { progress: [0.8, 1] },
    once: true,
    choices: [
      {
        cs: 'Přidat do kroku',
        out: 'Vůz hrčel, koně frkali a večer byli všichni unavení, ale ve vzduchu bylo něco nového.',
        effect: { res: { cart: -6, morale: 3 } },
        pref: { ambitious: 3, bold: 2, homesick: 2.5, hothead: 1.5, cautious: 0.4 },
      },
      {
        cs: 'Držet klidné tempo',
        out: 'Cesta pokračovala stejně pomalu jako dřív. Ale tentokrát to nikoho netrápilo.',
        effect: { res: { morale: 2 } },
        pref: { calm: 3, cautious: 2, wanderer: 2.5, modest: 1.5 },
      },
    ],
  },
  {
    id: 'rare-rock-chest',
    cs: 'V puklině skály, napůl zakryté lišejníkem, se tmavě lesklo kování malé truhličky. Nikdo ji tam neumístil nedávno.',
    when: { biome: [6, 8], progress: [0.2, 0.9] },
    weight: 0.3,
    once: true,
    choices: [
      {
        cs: 'Otevřít ji',
        out: 'Víko povolilo s vydechnutím. Uvnitř ležela hrst starých mincí a zrezivělý kompas, který pořád ukazoval na sever.',
        effect: { res: { coin: 25, morale: 3 } },
        pref: { curious: 3, greedy: 2.5, bold: 2, lucky: 2, superstitious: 0.2, honest: 0.8 },
      },
      {
        cs: 'Nechat ji zavřenou',
        out: 'Truhlička zůstala v pukline, kde měla být. Nikdo se nad tím nemračil.',
        effect: { res: { morale: 4 } },
        pref: { superstitious: 3, honest: 2.5, cautious: 2, modest: 1.5, greedy: 0.2 },
      },
    ],
  },
  {
    id: 'rare-white-stag',
    cs: 'Z křoví vyšel bílý jelen s korunou parohů jako strom. Zastavil se na cestě, dívá se na vás a ani se nepohnul.',
    when: { biome: [3, 4, 6], progress: [0.1, 0.95] },
    weight: 0.3,
    once: true,
    choices: [
      {
        cs: 'Sledovat ho z dálky a nechat odejít',
        out: 'Jelen se pomalu otočil a zmizel. Zbylo po něm ticho a lehká závrať. Nikdo nechtěl mluvit.',
        effect: { res: { morale: 7, food: -5 }, crew: { all: { morale: 3 } } },
        pref: { superstitious: 3, compassionate: 2.5, calm: 2, forestfriend: 2.5, curious: 1.5 },
      },
      {
        cs: 'Ulovit ho',
        out: 'Střela zasvištěla a jelen padl. Zásoby se naplnily, ale nikdo nemohl dlouho pohlédnout do očí těm, kdo to udělali.',
        effect: { res: { food: 20, morale: -14 }, crew: { all: { morale: -4 } } },
        pref: { greedy: 3, bold: 2, hothead: 2, thrifty: 2, superstitious: 0.1, compassionate: 0.2 },
      },
    ],
  },
  {
    id: 'rare-lost-mule',
    cs: 'Z křoví vyběhla osamělá mula, v postroji, ale bez vozky. Zastavila se u vašeho vozu a netrpělivě zafrkala, jako by čekala, že ji někdo zapřáhne.',
    when: { biome: [3, 4, 6], progress: [0.1, 0.9] },
    weight: 0.4,
    once: true,
    choices: [
      {
        cs: 'Vzít ji s sebou',
        out: 'Mula zapřáhnutá k vozu zabrala za dva. Jídla ubylo víc, a vůz se rozjel jako nikdy předtím.',
        effect: { res: { food: -8, cart: 8, morale: 3 } },
        pref: { greedy: 2, hardworking: 2, curious: 1.5, generous: 1.2, honest: 0.6 },
      },
      {
        cs: 'Nechat ji jít, kam chce',
        out: 'Mula se ještě jednou ohlédla, ale vůz nepohnul. Za pár okamžiků byla jen stopou v hlíně.',
        pref: { honest: 3, cautious: 2, thrifty: 1.5, calm: 1.2 },
      },
    ],
  },
];
