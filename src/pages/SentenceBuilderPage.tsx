import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Puzzle, RotateCcw, XCircle } from 'lucide-react';
import {
  checkSentenceConstruction,
  SENTENCE_CHALLENGES,
  type SentenceCheckFeedback,
} from '../lib/sentenceChecker';
import { useProgress } from '../context/ProgressContext';
import { useSettings } from '../context/SettingsContext';
import { SourceBadge } from '../components/common/SourceBadge';
import { SpeakButton } from '../components/common/SpeakButton';

export const SentenceBuilderPage: React.FC = () => {
  const { recordAttempt } = useProgress();
  const { settings } = useSettings();

  const [challengeIdx, setChallengeIdx] = useState(0);
  const [selectedTiles, setSelectedTiles] = useState<number[]>([]);
  const [typedSentence, setTypedSentence] = useState('');
  const [feedback, setFeedback] = useState<SentenceCheckFeedback | null>(null);

  const challenge = SENTENCE_CHALLENGES[challengeIdx] || SENTENCE_CHALLENGES[0];

  const assembledSentence =
    typedSentence.trim() ||
    selectedTiles.map((idx) => challenge.wordBank[idx] || '').join(' ');

  const resetBuilder = () => {
    setSelectedTiles([]);
    setTypedSentence('');
    setFeedback(null);
  };

  const selectChallenge = (idx: number) => {
    setChallengeIdx(idx);
    resetBuilder();
  };

  const toggleTile = (idx: number) => {
    if (feedback) return;
    setSelectedTiles((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
    );
  };

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!assembledSentence.trim()) return;
    const result = checkSentenceConstruction(assembledSentence, challenge);
    setFeedback(result);

    recordAttempt(
      {
        mode: 'practice',
        unitId: challenge.unitId,
        questionId: challenge.id,
        questionType: 'sentence-builder',
        prompt: challenge.englishPrompt,
        userAnswer: assembledSentence.trim(),
        acceptedAnswers: challenge.acceptedAnswers,
        isCorrect: result.isCorrect,
        explanation: `${result.diagnosticTitle}: ${result.diagnosticDetail}`,
      },
      challenge.unitLabel,
    );
  };

  const handleNext = () => {
    selectChallenge((challengeIdx + 1) % SENTENCE_CHALLENGES.length);
  };

  return (
    <div className="space-y-5">
      {/* Header & Challenge Selector */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900 dark:text-slate-100">
              <Puzzle className="h-5 w-5 text-blue-600" />
              German Sentence Builder
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Practice German word order (V2 statements, questions, modal brackets, separable
              prefixes, and subordinate clauses) with instant grammatical diagnosis.
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Challenge {challengeIdx + 1} / {SENTENCE_CHALLENGES.length}
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SENTENCE_CHALLENGES.map((c, idx) => (
            <button
              key={c.id}
              type="button"
              onClick={() => selectChallenge(idx)}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                idx === challengeIdx
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              #{idx + 1} · {c.unitLabel.split(':')[0]}
            </button>
          ))}
        </div>
      </section>

      {/* Builder Card */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-3 py-0.5 text-xs font-semibold text-blue-800 dark:text-blue-300">
              {challenge.unitLabel}
            </span>
            {challenge.textbookRef && (
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{challenge.textbookRef}</span>
            )}
          </div>
          {settings.showSupplementaryBadges && <SourceBadge source={challenge.source} />}
        </div>

        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 sm:text-xl">
            {challenge.englishPrompt}
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Pattern hint: {challenge.grammarHint}</p>
        </div>

        <form onSubmit={handleCheck} className="space-y-4">
          {/* Selected Sentence Tray */}
          <div className="min-h-[3.5rem] rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 p-3 flex flex-wrap items-center gap-2">
            {selectedTiles.length === 0 ? (
              <span className="text-sm text-slate-400">
                Tap word tiles below in the right German order, or type your sentence directly…
              </span>
            ) : (
              selectedTiles.map((tileIdx, pos) => (
                <button
                  key={`${tileIdx}-${pos}`}
                  type="button"
                  onClick={() => toggleTile(tileIdx)}
                  className="rounded-lg border border-blue-300 dark:border-blue-700 bg-blue-100 dark:bg-blue-900/60 px-3 py-1.5 text-sm font-semibold text-blue-900 dark:text-blue-200"
                >
                  {challenge.wordBank[tileIdx]}
                </button>
              ))
            )}
          </div>

          {/* Available Word Tiles */}
          <div className="flex flex-wrap gap-2">
            {challenge.wordBank.map((word, idx) => {
              const used = selectedTiles.includes(idx);
              return (
                <button
                  key={`${word}-${idx}`}
                  type="button"
                  disabled={used || !!feedback}
                  onClick={() => toggleTile(idx)}
                  className={`rounded-lg border px-3 py-1.5 text-sm font-semibold transition ${
                    used
                      ? 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 text-slate-400'
                      : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {word}
                </button>
              );
            })}
          </div>

          {/* Optional Direct Typing + Umlauts */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="text"
              value={typedSentence}
              disabled={!!feedback}
              onChange={(e) => setTypedSentence(e.target.value)}
              placeholder="Or type the complete German sentence here…"
              className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-base focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50"
            />
            <div className="flex gap-1.5 shrink-0">
              {['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'].map((ch) => (
                <button
                  key={ch}
                  type="button"
                  disabled={!!feedback}
                  onClick={() => setTypedSentence((prev) => prev + ch)}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-2.5 py-2 text-sm font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40"
                >
                  {ch}
                </button>
              ))}
            </div>
          </div>

          {!feedback && (
            <div className="flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={!assembledSentence.trim()}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
              >
                Check Word Order
              </button>
              <button
                type="button"
                onClick={resetBuilder}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </button>
            </div>
          )}
        </form>

        {/* Diagnostic Feedback */}
        {feedback && (
          <div
            className={`rounded-xl border p-4 space-y-2.5 ${
              feedback.isCorrect
                ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/70 dark:bg-emerald-950/40'
                : 'border-red-300 dark:border-red-800 bg-red-50/70 dark:bg-red-950/40'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {feedback.isCorrect ? (
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                ) : (
                  <XCircle className="h-5 w-5 text-red-600" />
                )}
                <span
                  className={`text-base font-bold ${
                    feedback.isCorrect ? 'text-emerald-900 dark:text-emerald-200' : 'text-red-900 dark:text-red-200'
                  }`}
                >
                  {feedback.diagnosticTitle}
                </span>
              </div>
              <SpeakButton text={feedback.correctedSentence} label="Hear Corrected Sentence" />
            </div>

            {feedback.capitalizationNote && (
              <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">{feedback.capitalizationNote}</p>
            )}

            <div className="text-sm text-slate-900 dark:text-slate-100">
              <strong>{feedback.isCorrect ? 'Sentence:' : 'Corrected Sentence:'}</strong>{' '}
              <span className="font-bold text-emerald-900 dark:text-emerald-200">{feedback.correctedSentence}</span>
            </div>

            <p className="text-sm text-slate-800 dark:text-slate-200">{feedback.diagnosticDetail}</p>

            <div className="pt-1 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 dark:bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 dark:hover:bg-blue-500"
              >
                Next Sentence
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={resetBuilder}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Try Again
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
