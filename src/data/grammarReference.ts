import type { ContentSource, VerbCategory } from '../types';

export interface TenseComparisonItem {
  id: string;
  title: string;
  unitRef: string;
  source: ContentSource;
  left: {
    name: string;
    germanName: string;
    formation: string;
    whenUsed: string;
    exampleDe: string;
    exampleEn: string;
  };
  right: {
    name: string;
    germanName: string;
    formation: string;
    whenUsed: string;
    exampleDe: string;
    exampleEn: string;
  };
  keyDifference: string;
}

export const TENSE_COMPARISONS: TenseComparisonItem[] = [
  {
    id: 'praesens-vs-futur1',
    title: 'Present (Präsens) vs. Future (Futur I)',
    unitRef: 'Units 1 & 11',
    source: 'textbook',
    left: {
      name: 'Present Tense',
      germanName: 'Präsens',
      formation: 'Verb stem + personal ending (-e, -st, -t, -en, -t, -en)',
      whenUsed: 'Current actions, habits, AND near-future plans when a time word like "morgen" or "nächste Woche" is present.',
      exampleDe: 'Marie fährt nächste Woche nach Frankfurt.',
      exampleEn: 'Marie is going / will go to Frankfurt next week.',
    },
    right: {
      name: 'Future Tense',
      germanName: 'Futur I',
      formation: 'Conjugated "werden" (Pos. 2) + Infinitive (end)',
      whenUsed: 'Predictions, intentions without a time word, promises, or expressing probability ("wohl").',
      exampleDe: 'Marie wird nach Frankfurt fahren.',
      exampleEn: 'Marie will go to Frankfurt.',
    },
    keyDifference: 'In everyday German, Präsens + a future time adverb ("morgen", "bald") is very common and natural; Futur I adds emphasis, prediction, or probability.',
  },
  {
    id: 'praeteritum-vs-perfekt',
    title: 'Simple Past (Präteritum) vs. Present Perfect (Perfekt)',
    unitRef: 'Units 12 & 13',
    source: 'textbook',
    left: {
      name: 'Simple Past',
      germanName: 'Präteritum',
      formation: 'Single verb word: stem + -te (weak) or stem vowel change (strong)',
      whenUsed: 'Written stories, news, reports — AND spoken conversation for "haben" (hatte), "sein" (war), "werden" (wurde), and modal verbs (konnte, musste).',
      exampleDe: 'Gestern war ich krank und blieb zu Hause.',
      exampleEn: 'Yesterday I was sick and stayed at home.',
    },
    right: {
      name: 'Present Perfect',
      germanName: 'Perfekt',
      formation: 'Present of "haben" or "sein" (Pos. 2) + Past Participle (end)',
      whenUsed: 'Everyday spoken conversation about completed past events (the "conversational past").',
      exampleDe: 'Gestern habe ich viel Deutsch gelernt.',
      exampleEn: 'Yesterday I learned a lot of German.',
    },
    keyDifference: 'Both express past actions! Use Perfekt when speaking about most actions, but prefer Präteritum for "sein", "haben", "werden", and modals.',
  },
  {
    id: 'perfekt-vs-plusquamperfekt',
    title: 'Present Perfect (Perfekt) vs. Past Perfect (Plusquamperfekt)',
    unitRef: 'Units 13 & 14',
    source: 'textbook',
    left: {
      name: 'Present Perfect',
      germanName: 'Perfekt',
      formation: 'haben / sein (present) + Past Participle',
      whenUsed: 'A completed action viewed from the present.',
      exampleDe: 'Hans hat Plätzchen gebacken.',
      exampleEn: 'Hans baked / has baked cookies.',
    },
    right: {
      name: 'Past Perfect',
      germanName: 'Plusquamperfekt',
      formation: 'hatte / war (simple past) + Past Participle',
      whenUsed: 'An action that had ALREADY finished before another past event happened.',
      exampleDe: 'Als Weihnachten kam, hatte Hans schon Plätzchen gebacken.',
      exampleEn: 'When Christmas came, Hans had already baked cookies.',
    },
    keyDifference: 'Only the auxiliary changes: haben/sein → hatte/war. The past participle at the end stays identical.',
  },
  {
    id: 'aktiv-vs-passiv',
    title: 'Active Voice vs. Passive Voice (Vorgangspassiv)',
    unitRef: 'Unit 20',
    source: 'textbook',
    left: {
      name: 'Active Voice',
      germanName: 'Aktiv',
      formation: 'Doer (subject) performs the verb action.',
      whenUsed: 'When you focus on WHO does the action.',
      exampleDe: 'Der Mechaniker repariert das Auto.',
      exampleEn: 'The mechanic repairs the car.',
    },
    right: {
      name: 'Passive Voice',
      germanName: 'Vorgangspassiv',
      formation: 'Conjugated "werden" + Past Participle (optional agent with "von"/"durch")',
      whenUsed: 'When the action or object receiving the action matters more than who did it.',
      exampleDe: 'Das Auto wird (vom Mechaniker) repariert.',
      exampleEn: 'The car is being repaired (by the mechanic).',
    },
    keyDifference: 'Notice "werden" + infinitive = Future ("wird reparieren"), whereas "werden" + past participle = Passive ("wird repariert")!',
  },
  {
    id: 'konjunktiv1-vs-konjunktiv2',
    title: 'Subjunctive I vs. Subjunctive II / würde',
    unitRef: 'Units 21 & 22',
    source: 'textbook',
    left: {
      name: 'Subjunctive I',
      germanName: 'Konjunktiv I',
      formation: 'Infinitive stem + -e (most common in er/sie/es: "er komme", "er sei")',
      whenUsed: 'Indirect / reported speech in news and formal writing ("He said that he was...").',
      exampleDe: 'Er sagt, er habe keine Zeit.',
      exampleEn: 'He says he has no time.',
    },
    right: {
      name: 'Subjunctive II / würde',
      germanName: 'Konjunktiv II',
      formation: 'Past stem + umlaut + -e (wäre, hätte, könnte) OR "würde" + Infinitive',
      whenUsed: 'Polite requests, wishes, and unreal/hypothetical conditions ("would", "could", "if I had...").',
      exampleDe: 'Wenn ich mehr Zeit hätte, würde ich mehr reisen.',
      exampleEn: 'If I had more time, I would travel more.',
    },
    keyDifference: 'Subjunctive I reports what someone else claimed; Subjunctive II expresses hypothetical wishes, polite requests, and unreal "if" scenarios.',
  },
];

export interface VerbClassificationGuide {
  category: VerbCategory;
  title: string;
  unitRef: string;
  summary: string;
  howToSpotIt: string[];
  examples: { infinitive: string; presentEr: string; pastEr: string; participle: string; english: string }[];
}

export const VERB_CLASSIFICATIONS: VerbClassificationGuide[] = [
  {
    category: 'regular',
    title: 'Regular (Weak) Verbs',
    unitRef: 'Units 1, 12, 13',
    summary: 'Predictable workhorse verbs whose stem vowel NEVER changes across Present, Simple Past, or Past Participle.',
    howToSpotIt: [
      'Present: stem + -e, -st, -t, -en, -t, -en (watch -e- after -t/-d stems like arbeiten).',
      'Simple Past: stem + -te + endings (lernte, kaufte).',
      'Past Participle: ge- + stem + -t (gelernt, gekauft). Verbs ending in -ieren omit ge- (studiert, probiert).',
    ],
    examples: [
      { infinitive: 'lernen', presentEr: 'lernt', pastEr: 'lernte', participle: 'hat gelernt', english: 'to learn' },
      { infinitive: 'arbeiten', presentEr: 'arbeitet', pastEr: 'arbeitete', participle: 'hat gearbeitet', english: 'to work' },
      { infinitive: 'tanzen', presentEr: 'tanzt', pastEr: 'tanzte', participle: 'hat getanzt', english: 'to dance' },
    ],
  },
  {
    category: 'stem-change',
    title: 'Irregular (Strong) Verbs with Present Stem-Vowel Change',
    unitRef: 'Units 3, 12, 13',
    summary: 'Strong verbs change their stem vowel in the past tenses, and many ALSO shift their vowel in Present du and er/sie/es (a→ä, au→äu, e→i, e→ie).',
    howToSpotIt: [
      'Present vowel shift affects ONLY du and er/sie/es/man (never ich or plural ihr).',
      'Simple Past changes the stem vowel with NO -te ending (ich/er fuhr, gab, las).',
      'Past Participle ends in -en (gefahren, gegeben, gelesen).',
    ],
    examples: [
      { infinitive: 'fahren', presentEr: 'fährt', pastEr: 'fuhr', participle: 'ist gefahren', english: 'to drive/travel' },
      { infinitive: 'geben', presentEr: 'gibt', pastEr: 'gab', participle: 'hat gegeben', english: 'to give' },
      { infinitive: 'lesen', presentEr: 'liest', pastEr: 'las', participle: 'hat gelesen', english: 'to read' },
    ],
  },
  {
    category: 'mixed',
    title: 'Mixed Verbs',
    unitRef: 'Units 6, 12, 13',
    summary: 'A small hybrid group that changes its stem vowel (and sometimes consonants) like strong verbs, BUT uses weak -te / -t endings.',
    howToSpotIt: [
      'Regular in Present (except wissen: ich/er weiß).',
      'Simple Past has vowel change + -te (brachte, dachte, kannte, nannte, wusste).',
      'Past Participle ends in -t (gebracht, gedacht, gekannt, gewusst).',
    ],
    examples: [
      { infinitive: 'wissen', presentEr: 'weiß', pastEr: 'wusste', participle: 'hat gewusst', english: 'to know (a fact)' },
      { infinitive: 'kennen', presentEr: 'kennt', pastEr: 'kannte', participle: 'hat gekannt', english: 'to know (person/place)' },
      { infinitive: 'bringen', presentEr: 'bringt', pastEr: 'brachte', participle: 'hat gebracht', english: 'to bring' },
    ],
  },
  {
    category: 'modal',
    title: 'Modal Auxiliary Verbs',
    unitRef: 'Units 5, 12, 13',
    summary: 'Six core modals (dürfen, können, mögen, müssen, sollen, wollen) plus möchten modify an infinitive placed at the end of the clause.',
    howToSpotIt: [
      'ich and er/sie/es are identical and take NO ending (ich kann / er kann).',
      'Singular forms drop/change the umlaut; plural keeps the infinitive vowel.',
      'Simple Past drops all umlauts and adds -te (konnte, musste, durfte).',
    ],
    examples: [
      { infinitive: 'können', presentEr: 'kann', pastEr: 'konnte', participle: 'hat gekonnt', english: 'can / to be able to' },
      { infinitive: 'müssen', presentEr: 'muss', pastEr: 'musste', participle: 'hat gemusst', english: 'must / have to' },
      { infinitive: 'dürfen', presentEr: 'darf', pastEr: 'durfte', participle: 'hat gedurft', english: 'may / be allowed to' },
    ],
  },
  {
    category: 'separable',
    title: 'Separable-Prefix Verbs',
    unitRef: 'Units 4, 13',
    summary: 'Verbs with stressed prefixes (ab-, an-, auf-, aus-, ein-, mit-, zurück-, etc.) that split off in main clauses.',
    howToSpotIt: [
      'Main clause: conjugated stem in Pos. 2, prefix at the very end ("Paul ruft Elisabeth an").',
      'Subordinate clause: prefix and verb reunite at the end ("..., weil Paul anruft").',
      'Past Participle puts -ge- between prefix and stem ("angerufen", "eingekauft").',
    ],
    examples: [
      { infinitive: 'anrufen', presentEr: 'ruft ... an', pastEr: 'rief ... an', participle: 'hat angerufen', english: 'to call (phone)' },
      { infinitive: 'aufstehen', presentEr: 'steht ... auf', pastEr: 'stand ... auf', participle: 'ist aufgestanden', english: 'to get up' },
      { infinitive: 'einkaufen', presentEr: 'kauft ... ein', pastEr: 'kaufte ... ein', participle: 'hat eingekauft', english: 'to shop' },
    ],
  },
  {
    category: 'inseparable',
    title: 'Inseparable-Prefix Verbs',
    unitRef: 'Units 4, 13',
    summary: 'Verbs starting with be-, emp-, ent-, er-, ge-, miss-, ver-, or zer-. These prefixes NEVER detach.',
    howToSpotIt: [
      'Never split off in any tense or clause type.',
      'Past Participle NEVER adds ge- ("besucht", "begonnen", NEVER "gebesucht").',
    ],
    examples: [
      { infinitive: 'besuchen', presentEr: 'besucht', pastEr: 'besuchte', participle: 'hat besucht', english: 'to visit' },
      { infinitive: 'beginnen', presentEr: 'beginnt', pastEr: 'begann', participle: 'hat begonnen', english: 'to begin' },
    ],
  },
];
