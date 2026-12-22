// Event deck. Data only, no logic. Field reference and rules: the header of js/events.js.
// STARTER holds the first 12 events, which exercise every condition and effect type. Item 13 added 100 more in two files:
// events-world.js (biomes and weather) and events-crew.js (traits, skills, pairs, resources, journey milestones).
// Item 13 part 2 added 200 more: events-land2.js (l2-), events-sky2.js (s2-), events-crew2.js (c2-), events-folk2.js (f2-).
// Item 18.b added events-fate.js (ft-): departures, injuries, items and remembered choices.
// Biome ids: 3 plains, 4 forest, 5 desert, 6 hills, 7 marsh, 8 mountain, 9 snow. Czech text, English names stay in the nominative.

import { EVENTS_WORLD } from './events-world.js';
import { EVENTS_CREW } from './events-crew.js';
import { EVENTS_LAND2 } from './events-land2.js';
import { EVENTS_SKY2 } from './events-sky2.js';
import { EVENTS_CREW2 } from './events-crew2.js';
import { EVENTS_FOLK2 } from './events-folk2.js';
import { EVENTS_FATE } from './events-fate.js';

const STARTER = [
  // ---- Small things that just happen (no choice, so the caravan keeps moving) ----
  {
    id: 'song',
    cs: '{who} {who|rozezpíval|rozezpívala} cestou celý vůz. Nikdo si nepamatuje, kdy se naposledy tolik smáli.',
    when: { trait: 'cheerful' },
    cooldown: 432,
    effect: { res: { morale: 3 }, crew: { all: { morale: 4 } } },
  },
  {
    id: 'forest-hush',
    cs: 'V lese je takové ticho, že je slyšet vlastní dech. {who} {who|zvedl|zvedla} ruku a všichni strnuli, ale byl to jen jelen, který se beze spěchu ztratil mezi kmeny.',
    when: { biome: [4] },
    cooldown: 288,
    effect: { res: { morale: 2 } },
  },
  {
    id: 'tinker',
    cs: 'Při zastávce {who} {who|prohlédl|prohlédla} vůz od osy po plachtu, {who|utáhl|utáhla} obruče a {who|vyměnil|vyměnila} pár rozedraných popruhů.',
    when: { skill: { fix: 4 } },
    cooldown: 432,
    effect: { res: { cart: 6 } },
  },
  {
    id: 'shared-supper',
    cs: '{who} {who|se podělil|se podělila} o večeři s tím, kdo měl nejmenší porci. Nikdo to nekomentoval, ale všimli si toho všichni.',
    when: { trait: 'compassionate' },
    cooldown: 432,
    effect: { res: { food: -1 }, crew: { all: { morale: 2 } } },
  },

  // ---- One decision ----
  {
    id: 'stray-sheep',
    cs: 'Na pláni se k vozu přidala zabloudilá ovce a nechce se nechat odehnat. {who} tvrdí, že je to dobré znamení.',
    when: { biome: [3] },
    cooldown: 432,
    choices: [
      {
        cs: 'Nechat ji jít s karavanou',
        out: 'Ovce kráčí u vozu, jako by tam patřila odjakživa. Nálada se zvedla.',
        effect: { res: { food: -3, morale: 4 } },
        pref: { compassionate: 3, generous: 2, cheerful: 1.5, thrifty: 0.4 },
      },
      {
        cs: 'Odehnat ji zpátky do trávy',
        out: 'Ovce se po chvíli ztratila v trávě a karavana pokračovala dál.',
        pref: { thrifty: 2.5, stubborn: 1.5, distrustful: 1.5 },
      },
    ],
  },
  {
    id: 'heat',
    cs: 'Slunce pálí a stín je jen vzpomínka. {who} {who|navrhl|navrhla}, že by se mělo zastavit, dokud nejhorší žár nepřejde.',
    when: { biome: [5] },
    cooldown: 288,
    choices: [
      {
        cs: 'Přečkat žár ve stínu vozu',
        out: 'Posadili jste se pod plachtu a počkali na chlad. Voda ubývá, ale hlavy zůstaly chladné.',
        effect: { res: { water: -4, morale: 4 } },
        pref: { cautious: 3, timid: 2, lazy: 3, calm: 1.5, desertwise: 0.5 },
      },
      {
        cs: 'Jít dál i v největším žáru',
        out: 'Šlo se dál. Kdo mohl, mlčel, kdo nemohl, pil.',
        effect: { res: { water: -9, morale: -4 } },
        pref: { bold: 2, stubborn: 3, ambitious: 2, desertwise: 2, homesick: 1.5 },
      },
    ],
  },
  {
    id: 'bog-wheel',
    cs: 'Kolo vozu uvízlo v bahně až po osu. {who.role} {who} {who|obešel|obešla} vůz dokola a {who|zavrtěl|zavrtěla} hlavou.',
    when: { biome: [7] },
    cooldown: 288,
    choices: [
      {
        cs: 'Vytáhnout vůz silou',
        out: 'Všichni zabrali a vůz povolil s hlasitým mlasknutím. Osa to přežila, ale zapraskala.',
        effect: { res: { cart: -6, morale: -2 } },
        pref: { strong: 3, bold: 2, hothead: 2, stubborn: 1.5, ambitious: 1.5 },
      },
      {
        cs: 'Podložit kola větvemi a počkat',
        out: 'Trvalo to hodiny, ale vůz vyjel celý a bez škrábnutí.',
        effect: { res: { food: -4 } },
        pref: { handy: 3, calm: 2, cautious: 2, marshwise: 2.5, lazy: 1.5 },
      },
    ],
  },
  {
    id: 'cairn',
    cs: 'Na průsmyku stojí mohyla z plochých kamenů. Každý kámen nese značku, kterou tu nechal někdo, kdo šel před vámi.',
    when: { biome: [8], progress: [0.15, 1] },
    weight: 0.5,
    once: true,
    choices: [
      {
        cs: 'Přidat vlastní kámen',
        out: 'Karavana přidala svůj kámen a vyrazila dál. Cesta se zdála o něco lehčí.',
        effect: { res: { morale: 5 }, crew: { all: { morale: 2 } } },
        pref: { superstitious: 3, highlander: 2, curious: 1.5 },
      },
      {
        cs: 'Rozdělat oheň a odpočinout si',
        out: 'U ohně se vyprávělo do noci. Zásoby trochu ubyly, ale nálada stoupla.',
        effect: { res: { food: -3, morale: 8 } },
        pref: { cheerful: 2, talkative: 2, lazy: 2 },
      },
    ],
  },
  {
    id: 'peddler',
    cs: 'U cesty stojí obchodník s mapami. {who} se mu {who|zadíval|zadívala} na ruce a mlčí.',
    when: { biome: [3, 4, 6], res: { coin: [10, 100000] } },
    weight: 0.8,
    cooldown: 576,
    choices: [
      {
        cs: 'Koupit mapu za 10 mincí',
        out: 'Mapa je z poloviny vymyšlená, ale hezky se na ni kouká. Obchodník se uklonil a zmizel.',
        effect: { res: { coin: -10, morale: 4 } },
        pref: { curious: 3, greedy: 2, generous: 1.5, lucky: 1.5, thrifty: 0.3, distrustful: 0.3 },
      },
      {
        cs: 'Zdvořile odmítnout',
        out: 'Obchodník pokrčil rameny a zamířil dál po cestě.',
        pref: { thrifty: 3, distrustful: 3, honest: 1.5 },
      },
    ],
  },
  {
    id: 'quarrel',
    cs: 'Mezi {who} a {who2} to jiskří. Kdo má vařit, kdo hlídat a kdo si má sednout na kozlík, hádka trvá už od rána.',
    when: { pair: { rel: [-2, -1] } },
    cooldown: 432,
    choices: [
      {
        cs: 'Zasáhnout a rozsoudit je',
        out: 'Oba se zamračili, ale hádka utichla. Aspoň na dnešek.',
        effect: { res: { morale: -2 }, rel: [['who', 'who2', 1]] },
        pref: { calm: 3, compassionate: 3, honest: 2 },
      },
      {
        cs: 'Nechat je, ať si to vyřídí sami',
        out: 'Hádka se protáhla do večera a nikdo pořádně nespal.',
        effect: { crew: { all: { morale: -3 } }, rel: [['who', 'who2', -1]] },
        pref: { hothead: 2, distrustful: 2, quiet: 2, lazy: 2 },
      },
    ],
  },
  {
    id: 'shrine',
    cs: 'Na kopci stojí zpustlá svatyně. Na oltáři leží pár mincí a uschlá kytice. {who} se rozhlíží, jestli se nikdo nedívá.',
    when: { biome: [6] },
    weight: 0.4,
    once: true,
    choices: [
      {
        cs: 'Vzít mince',
        out: 'Mince zazvonily v měšci. {who} {who|šel|šla} zbytek dne bez jediného slova.',
        effect: { res: { coin: 8 }, crew: { who: { morale: -8 } } },
        pref: { greedy: 3, thrifty: 1.5, honest: 0.3, superstitious: 0.2, compassionate: 0.5 },
      },
      {
        cs: 'Přidat vlastní minci',
        out: 'Kytice na oltáři se zachvěla v závanu větru a karavana pokračovala klidnější.',
        effect: { res: { coin: -2, morale: 6 } },
        pref: { superstitious: 3, honest: 2, generous: 2, greedy: 0.3 },
      },
    ],
  },
  {
    id: 'empty-bellies',
    cs: 'Žaludky kručí hlasitěji než kola vozu. {who} {who|zmínil|zmínila}, že zásoby jsou skoro na dně.',
    when: { res: { food: [0, 30] } },
    cooldown: 288,
    choices: [
      {
        cs: 'Poslat někoho na lov',
        out: 'Lov byl dlouhý a únavný, ale přinesl pár zajíců.',
        effect: { res: { food: 10, morale: -2 } },
        pref: { bold: 2, strong: 1.5, hardworking: 2, lazy: 0.4 },
      },
      {
        cs: 'Utáhnout opasky a jít dál',
        out: 'Šlo se dál o hladu. Nikdo si nestěžoval nahlas.',
        effect: { res: { morale: -6 } },
        pref: { modest: 2, stubborn: 2, lazy: 2 },
      },
    ],
  },
];

export const EVENTS = [...STARTER, ...EVENTS_WORLD, ...EVENTS_CREW, ...EVENTS_LAND2, ...EVENTS_SKY2, ...EVENTS_CREW2, ...EVENTS_FOLK2, ...EVENTS_FATE];
