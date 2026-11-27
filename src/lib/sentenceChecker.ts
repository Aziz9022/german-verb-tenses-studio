import { evaluateAnswer } from './answerEvaluator';
import type { ContentSource } from '../types';

export type SentencePattern =
  | 'v2-statement'
  | 'v2-inversion'
  | 'w-question'
  | 'yes-no-question'
  | 'modal-bracket'
  | 'separable-main'
  | 'subordinate-weil-dass';

export interface SentenceChallenge {
  id: string;
  unitId: string;
  unitLabel: string;
  source: ContentSource;
  textbookRef?: string;
  pattern: SentencePattern;
  englishPrompt: string;
  grammarHint: string;
  conjugatedVerb: string;
  secondPartOrPrefix?: string;
  wordBank: string[];
  acceptedAnswers: string[];
  explanation: string;
}

export const SENTENCE_CHALLENGES: SentenceChallenge[] = [
  {
    id: 'sb-1',
    unitId: 'unit-1',
    unitLabel: 'Unit 1: V2 Word Order',
    source: 'textbook',
    textbookRef: 'Übung 1-1, #1',
    pattern: 'v2-inversion',
    englishPrompt: 'Start with "Schön" (Nicely): Heidi sings nicely.',
    grammarHint: 'Place "Schön" in Position 1, the conjugated verb "singt" in Position 2, and "Heidi" in Position 3.',
    conjugatedVerb: 'singt',
    wordBank: ['Schön', 'singt', 'Heidi.'],
    acceptedAnswers: ['Schön singt Heidi.'],
    explanation: 'In German statements, the conjugated verb MUST be Position 2. Putting "Schön" first moves "Heidi" behind "singt".',
  },
  {
    id: 'sb-2',
    unitId: 'unit-1',
    unitLabel: 'Unit 1: V2 Inversion',
    source: 'textbook',
    textbookRef: 'Übung 1-1, #3',
    pattern: 'v2-inversion',
    englishPrompt: 'Start with "Nächste Woche": Marie is in Frankfurt next week.',
    grammarHint: 'Time phrase (Pos. 1) + Verb (Pos. 2) + Subject (Pos. 3) + Place.',
    conjugatedVerb: 'ist',
    wordBank: ['Nächste Woche', 'ist', 'Marie', 'in', 'Frankfurt.'],
    acceptedAnswers: ['Nächste Woche ist Marie in Frankfurt.'],
    explanation: '"Nächste Woche" is one time element in Position 1, so "ist" stays in Position 2 right before "Marie".',
  },
  {
    id: 'sb-3',
    unitId: 'unit-1',
    unitLabel: 'Unit 1: W-Questions',
    source: 'textbook',
    textbookRef: 'Übung 1-2, #3',
    pattern: 'w-question',
    englishPrompt: 'Ask: Where are they travelling to?',
    grammarHint: 'Question word (Pos. 1) + Verb (Pos. 2) + Subject.',
    conjugatedVerb: 'fahren',
    wordBank: ['Wohin', 'fahren', 'sie?'],
    acceptedAnswers: ['Wohin fahren sie?'],
    explanation: 'Question-word questions keep the conjugated verb in Position 2 right after the question word.',
  },
  {
    id: 'sb-4',
    unitId: 'unit-1',
    unitLabel: 'Unit 1: General Questions',
    source: 'textbook',
    textbookRef: 'Übung 1-3, #6',
    pattern: 'yes-no-question',
    englishPrompt: 'Ask yes/no: Does Mother often go shopping?',
    grammarHint: 'No question word! Put the conjugated verb in Position 1 and the separable infinitive at the end.',
    conjugatedVerb: 'Geht',
    secondPartOrPrefix: 'einkaufen?',
    wordBank: ['Geht', 'Mutter', 'oft', 'einkaufen?'],
    acceptedAnswers: ['Geht Mutter oft einkaufen?'],
    explanation: 'Yes/no questions start directly with the conjugated verb in Position 1 ("Geht"), with "einkaufen" at the end.',
  },
  {
    id: 'sb-5',
    unitId: 'unit-4',
    unitLabel: 'Unit 4: Separable Prefix',
    source: 'textbook',
    textbookRef: 'Übung 4-3, #1',
    pattern: 'separable-main',
    englishPrompt: 'Paul is calling Elisabeth on the phone. (anrufen)',
    grammarHint: 'Conjugated stem "ruft" in Position 2; separable prefix "an" at the very end.',
    conjugatedVerb: 'ruft',
    secondPartOrPrefix: 'an',
    wordBank: ['Paul', 'ruft', 'Elisabeth', 'an.'],
    acceptedAnswers: ['Paul ruft Elisabeth an.'],
    explanation: 'Separable prefix "an-" splits off from "rufen" in a main clause and lands at the end.',
  },
  {
    id: 'sb-6',
    unitId: 'unit-5',
    unitLabel: 'Unit 5: Modal Bracket',
    source: 'textbook',
    textbookRef: 'Übung 5-2, #1',
    pattern: 'modal-bracket',
    englishPrompt: 'I must learn German.',
    grammarHint: 'Conjugated modal "muss" in Position 2; main verb infinitive "lernen" at the very end.',
    conjugatedVerb: 'muss',
    secondPartOrPrefix: 'lernen',
    wordBank: ['Ich', 'muss', 'Deutsch', 'lernen.'],
    acceptedAnswers: ['Ich muss Deutsch lernen.'],
    explanation: 'Modal verbs create a sentence bracket: conjugated modal in Position 2 and the second verb in its infinitive at the end.',
  },
  {
    id: 'sb-7',
    unitId: 'unit-4',
    unitLabel: 'Unit 4 & 5: Subordinate Clause',
    source: 'supplementary',
    pattern: 'subordinate-weil-dass',
    englishPrompt: 'I know that you get up early. (aufstehen)',
    grammarHint: 'After "dass", the conjugated verb moves to the very end and reunites with its separable prefix!',
    conjugatedVerb: 'aufstehst',
    wordBank: ['Ich', 'weiß,', 'dass', 'du', 'früh', 'aufstehst.'],
    acceptedAnswers: ['Ich weiß, dass du früh aufstehst.'],
    explanation: 'In subordinate clauses ("dass", "weil", "wenn"), the conjugated verb goes to the very end, so "aufstehst" stays joined together.',
  },
  {
    id: 'sb-8',
    unitId: 'unit-13',
    unitLabel: 'Unit 13: Perfekt Bracket',
    source: 'supplementary',
    pattern: 'modal-bracket',
    englishPrompt: 'Yesterday we visited Aunt Gretel. (besuchen, Perfekt)',
    grammarHint: 'Start with "Gestern" (Pos. 1) → auxiliary "haben" (Pos. 2) → subject → object → past participle "besucht" (end).',
    conjugatedVerb: 'haben',
    secondPartOrPrefix: 'besucht',
    wordBank: ['Gestern', 'haben', 'wir', 'Tante Gretel', 'besucht.'],
    acceptedAnswers: ['Gestern haben wir Tante Gretel besucht.', 'Wir haben gestern Tante Gretel besucht.'],
    explanation: '"Gestern" in Position 1 pulls "haben" into Position 2 before "wir", and the inseparable participle "besucht" (no ge-!) goes to the end.',
  },
];

export interface SentenceCheckFeedback {
  isCorrect: boolean;
  diagnosticTitle: string;
  diagnosticDetail: string;
  correctedSentence: string;
  capitalizationNote?: string;
}

/**
 * Checks a learner's constructed German sentence against accepted word orders
 * and diagnoses specific beginner verb-placement errors when incorrect.
 */
export function checkSentenceConstruction(
  userSentence: string,
  challenge: SentenceChallenge,
): SentenceCheckFeedback {
  const evalRes = evaluateAnswer(userSentence, challenge.acceptedAnswers);
  if (evalRes.isCorrect) {
    return {
      isCorrect: true,
      diagnosticTitle: 'Correct word order and verb placement!',
      diagnosticDetail: challenge.explanation,
      correctedSentence: evalRes.matchedAnswer || challenge.acceptedAnswers[0],
      capitalizationNote: evalRes.capitalizationNote,
    };
  }

  const tokens = userSentence
    .trim()
    .replace(/[.!?]+$/g, '')
    .split(/\s+/)
    .filter(Boolean);

  const verbLower = challenge.conjugatedVerb.toLowerCase();
  const verbPos = tokens.findIndex((t) => t.toLowerCase() === verbLower);

  let diagnosticTitle = 'Check your word order and verb placement';
  let diagnosticDetail = challenge.explanation;

  if (tokens.length === 0) {
    diagnosticTitle = 'Build a sentence first';
  } else if (challenge.pattern === 'yes-no-question' && verbPos !== 0) {
    diagnosticTitle = 'Verb must be in Position 1 for a Yes/No question';
    diagnosticDetail = `In a general question without a question word, put "${challenge.conjugatedVerb}" first. Currently "${challenge.conjugatedVerb}" is ${verbPos === -1 ? 'missing' : `in position ${verbPos + 1}`}.`;
  } else if (
    (challenge.pattern === 'v2-inversion' ||
      challenge.pattern === 'v2-statement' ||
      challenge.pattern === 'w-question' ||
      challenge.pattern === 'modal-bracket' ||
      challenge.pattern === 'separable-main') &&
    verbPos !== -1 &&
    verbPos !== 1
  ) {
    diagnosticTitle = `Verb-Second (V2) violation: "${challenge.conjugatedVerb}" is in position ${verbPos + 1}`;
    diagnosticDetail = `In German statements and W-questions, the conjugated verb "${challenge.conjugatedVerb}" must be the 2nd element—not position ${verbPos + 1}. ${challenge.explanation}`;
  } else if (challenge.secondPartOrPrefix) {
    const endTarget = challenge.secondPartOrPrefix.replace(/[.?]+$/g, '').toLowerCase();
    const lastToken = tokens[tokens.length - 1]?.toLowerCase() || '';
    if (lastToken !== endTarget) {
      diagnosticTitle = `"${challenge.secondPartOrPrefix.replace(/[.?]+$/g, '')}" belongs at the end of the clause`;
      diagnosticDetail = `Remember the German sentence bracket: put "${challenge.secondPartOrPrefix.replace(/[.?]+$/g, '')}" at the very end of the clause. ${challenge.explanation}`;
    }
  } else if (challenge.pattern === 'subordinate-weil-dass') {
    const lastToken = tokens[tokens.length - 1]?.toLowerCase() || '';
    if (lastToken !== verbLower) {
      diagnosticTitle = 'Subordinate clause verb must go to the very end';
      diagnosticDetail = `After subordinating conjunctions like "dass" or "weil", kick the conjugated verb ("${challenge.conjugatedVerb}") all the way to the end of the clause.`;
    }
  }

  return {
    isCorrect: false,
    diagnosticTitle,
    diagnosticDetail,
    correctedSentence: challenge.acceptedAnswers[0],
  };
}
