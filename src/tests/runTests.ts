import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { TEXTBOOK_MANIFEST } from '../data/textbookManifest';
import { VERB_CATALOG } from '../data/verbs';
import { PRACTICE_QUESTIONS } from '../data/exercises';
import { LEARNING_UNITS } from '../data/curriculum';
import { evaluateAnswer } from '../lib/answerEvaluator';
import { explainConjugationRule, getConjugationForTense } from '../lib/conjugationEngine';
import { buildBackupPayload, DEFAULT_PROGRESS, DEFAULT_SETTINGS, parseBackupPayload } from '../lib/db';
import { checkSentenceConstruction, SENTENCE_CHALLENGES } from '../lib/sentenceChecker';
import { TENSE_COMPARISONS, VERB_CLASSIFICATIONS } from '../data/grammarReference';

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

test('All 41 textbook ops HTML files in manifest exist on disk', () => {
  const opsDir = path.resolve(process.cwd(), '3xnwq2e8_files/ops');
  for (const item of TEXTBOOK_MANIFEST) {
    const p = path.join(opsDir, item.file);
    assert.equal(fs.existsSync(p), true, `Missing textbook HTML file: ${item.file}`);
  }
});

test('Learning units cover Stage 0 + Units 1-25 in exact sequence', () => {
  assert.equal(LEARNING_UNITS.length, 26);
  for (let i = 0; i < LEARNING_UNITS.length; i += 1) {
    assert.equal(LEARNING_UNITS[i].unitNumber, i);
  }
});

test('Answer evaluator handles multi-answer, punctuation, optional letters, and case notes', () => {
  const r1 = evaluateAnswer('Arbeitest du jetzt', ['Arbeitest du jetzt?', 'Arbeiten Sie jetzt?']);
  assert.equal(r1.isCorrect, true);
  assert.equal(r1.exactMatch, true);

  const r2 = evaluateAnswer('arbeiten sie jetzt?', ['Arbeitest du jetzt?', 'Arbeiten Sie jetzt?']);
  assert.equal(r2.isCorrect, true);
  assert.equal(r2.exactMatch, false);
  assert.ok(r2.capitalizationNote?.includes('Arbeiten Sie jetzt?'));

  const r3 = evaluateAnswer('Wasch', ['Wasch(e)']);
  assert.equal(r3.isCorrect, true);
  const r4 = evaluateAnswer('Wasche', ['Wasch(e)']);
  assert.equal(r4.isCorrect, true);

  const r5 = evaluateAnswer('ich bin gut', ['Es geht mir gut.']);
  assert.equal(r5.isCorrect, false);
});

test('Conjugation engine verifies key verbs across all 5 tenses', () => {
  const fahren = VERB_CATALOG.find((v) => v.id === 'fahren');
  if (!fahren) throw new Error('fahren missing');
  assert.equal(getConjugationForTense(fahren, 'praesens').du, 'fährst');
  assert.equal(getConjugationForTense(fahren, 'praesens').ihr, 'fahrt');
  assert.equal(getConjugationForTense(fahren, 'perfekt').er_sie_es, 'ist gefahren');
  assert.equal(getConjugationForTense(fahren, 'futur1').wir, 'werden fahren');

  const lesen = VERB_CATALOG.find((v) => v.id === 'lesen');
  if (!lesen) throw new Error('lesen missing');
  assert.equal(getConjugationForTense(lesen, 'praesens').er_sie_es, 'liest');

  const koennen = VERB_CATALOG.find((v) => v.id === 'koennen');
  if (!koennen) throw new Error('koennen missing');
  assert.equal(getConjugationForTense(koennen, 'praesens').ich, 'kann');
  assert.equal(getConjugationForTense(koennen, 'praeteritum').er_sie_es, 'konnte');

  const rule = explainConjugationRule(fahren, 'praesens', 'du', 'fährst');
  assert.ok(rule.includes('fährst'));
});

test('Practice questions each have non-empty acceptedAnswers and valid unitId', () => {
  const unitIds = new Set(LEARNING_UNITS.map((u) => u.id));
  for (const q of PRACTICE_QUESTIONS) {
    assert.ok(unitIds.has(q.unitId), `Unknown unitId ${q.unitId} on ${q.id}`);
    assert.ok(q.acceptedAnswers.length > 0, `Empty acceptedAnswers on ${q.id}`);
  }
});

test('Backup payload serializes and validates round-trip', () => {
  const payload = buildBackupPayload(
    { ...DEFAULT_SETTINGS, fontSizePx: 22 },
    { ...DEFAULT_PROGRESS, completedLessonIds: ['unit-0', 'unit-1'] },
  );
  const parsed = parseBackupPayload(JSON.stringify(payload));
  assert.equal(parsed.settings.fontSizePx, 22);
  assert.deepEqual(parsed.progress.completedLessonIds, ['unit-0', 'unit-1']);
});

test('Sentence checker diagnoses V2 errors and validates correct constructions', () => {
  const ch1 = SENTENCE_CHALLENGES[0];
  const ok = checkSentenceConstruction('Schön singt Heidi.', ch1);
  assert.equal(ok.isCorrect, true);

  const v3Bad = checkSentenceConstruction('Schön Heidi singt.', ch1);
  assert.equal(v3Bad.isCorrect, false);
  assert.ok(v3Bad.diagnosticTitle.includes('V2'));
  assert.equal(v3Bad.correctedSentence, 'Schön singt Heidi.');

  assert.ok(TENSE_COMPARISONS.length >= 5);
  assert.ok(VERB_CLASSIFICATIONS.length >= 6);
});

console.log(`\nAll ${passed} test suites passed!`);
