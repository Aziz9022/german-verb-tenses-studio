export interface EvaluationResult {
  isCorrect: boolean;
  exactMatch: boolean;
  capitalizationNote?: string;
  matchedAnswer?: string;
}

function normalizeWhitespace(input: string): string {
  return input
    .normalize('NFC')
    .trim()
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ');
}

function stripTrailingSentencePunctuation(input: string): string {
  return input.replace(/[.!?]+$/g, '').trim();
}

/**
 * Expands simple textbook optional notation like `Wasch(e)` -> `['Wasch', 'Wasche']`
 * and slash alternatives when provided inside acceptedAnswers.
 */
function expandVariant(candidate: string): string[] {
  const optMatch = candidate.match(/^(.*)\(([^)]+)\)(.*)$/);
  if (optMatch) {
    const [, before, inner, after] = optMatch;
    return [
      normalizeWhitespace(`${before}${after}`),
      normalizeWhitespace(`${before}${inner}${after}`),
    ];
  }
  return [normalizeWhitespace(candidate)];
}

/**
 * Evaluates a learner's German/English answer against multiple valid accepted answers.
 * Avoids marking answers wrong solely due to missing trailing punctuation or extra spaces,
 * while giving helpful capitalization feedback when case differs.
 */
export function evaluateAnswer(userInput: string, acceptedAnswers: string[]): EvaluationResult {
  const cleanUser = normalizeWhitespace(userInput);
  if (!cleanUser) {
    return { isCorrect: false, exactMatch: false };
  }

  const expandedAccepted = acceptedAnswers.flatMap(expandVariant);
  const userNoPunct = stripTrailingSentencePunctuation(cleanUser);

  // 1. Exact case-sensitive match (with or without trailing punctuation)
  for (const acc of expandedAccepted) {
    const accNoPunct = stripTrailingSentencePunctuation(acc);
    if (cleanUser === acc || userNoPunct === accNoPunct) {
      return {
        isCorrect: true,
        exactMatch: true,
        matchedAnswer: acc,
      };
    }
  }

  // 2. Case-insensitive match (marked correct for beginner friendliness, with a gentle note if case differed)
  const userLower = userNoPunct.toLowerCase();
  for (const acc of expandedAccepted) {
    const accNoPunct = stripTrailingSentencePunctuation(acc);
    if (userLower === accNoPunct.toLowerCase()) {
      return {
        isCorrect: true,
        exactMatch: false,
        matchedAnswer: acc,
        capitalizationNote: `Watch capitalization: standard spelling is "${acc}" (in German, all nouns and formal "Sie" are capitalized).`,
      };
    }
  }

  return { isCorrect: false, exactMatch: false };
}
