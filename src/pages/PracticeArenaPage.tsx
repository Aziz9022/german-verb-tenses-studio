import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Dumbbell,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { PRACTICE_QUESTIONS } from '../data/exercises';
import { LEARNING_UNITS } from '../data/curriculum';
import { evaluateAnswer } from '../lib/answerEvaluator';
import { useProgress } from '../context/ProgressContext';
import { useSettings } from '../context/SettingsContext';
import { SourceBadge } from '../components/common/SourceBadge';
import { SpeakButton } from '../components/common/SpeakButton';
import type { ExerciseType } from '../types';

interface PracticeArenaPageProps {
  initialFilter?: string;
}

const TYPE_FILTERS: { id: 'all' | ExerciseType; label: string }[] = [
  { id: 'all', label: 'All Exercise Types' },
  { id: 'multiple-choice', label: 'Multiple Choice' },
  { id: 'fill-blank', label: 'Fill in the Blank' },
  { id: 'conjugation', label: 'Verb Conjugation' },
  { id: 'sentence-completion', label: 'Sentence Completion' },
  { id: 'translation', label: 'Translation' },
  { id: 'error-correction', label: 'Error Correction' },
  { id: 'sentence-builder', label: 'Sentence Construction' },
  { id: 'mixed-tense', label: 'Mixed Tense' },
];

export const PracticeArenaPage: React.FC<PracticeArenaPageProps> = ({ initialFilter }) => {
  const { progress, recordAttempt } = useProgress();
  const { settings } = useSettings();

  const [unitFilter, setUnitFilter] = useState<string>(initialFilter || 'all');
  const [typeFilter, setTypeFilter] = useState<'all' | ExerciseType>('all');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [selectedTiles, setSelectedTiles] = useState<number[]>([]);
  const [submittedResult, setSubmittedResult] = useState<{
    isCorrect: boolean;
    capitalizationNote?: string;
    submittedText: string;
  } | null>(null);

  const openMistakeIds = useMemo(
    () =>
      new Set(
        Object.values(progress.mistakes)
          .filter((m) => !m.resolved)
          .map((m) => m.questionId),
      ),
    [progress.mistakes],
  );

  const filteredQuestions = useMemo(() => {
    return PRACTICE_QUESTIONS.filter((q) => {
      if (unitFilter === 'mistakes') {
        if (!openMistakeIds.has(q.id)) return false;
      } else if (unitFilter !== 'all' && q.unitId !== unitFilter) {
        return false;
      }
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      return true;
    });
  }, [unitFilter, typeFilter, openMistakeIds]);

  const safeIndex =
    filteredQuestions.length > 0 ? Math.min(currentIdx, filteredQuestions.length - 1) : 0;
  const activeQuestion = filteredQuestions[safeIndex] || null;

  const resetCurrentItem = () => {
    setUserInput('');
    setSelectedTiles([]);
    setSubmittedResult(null);
  };

  const handleChangeFilter = (nextUnit: string, nextType: 'all' | ExerciseType) => {
    setUnitFilter(nextUnit);
    setTypeFilter(nextType);
    setCurrentIdx(0);
    resetCurrentItem();
  };

  const effectiveAnswer =
    activeQuestion?.type === 'sentence-builder' && selectedTiles.length > 0 && !userInput.trim()
      ? selectedTiles.map((idx) => activeQuestion.wordBank?.[idx] || '').join(' ')
      : userInput;

  const handleSubmit = (e?: React.FormEvent, explicitChoice?: string) => {
    e?.preventDefault();
    if (!activeQuestion) return;
    const answerText = (explicitChoice ?? effectiveAnswer).trim();
    if (!answerText) return;

    const evalRes = evaluateAnswer(answerText, activeQuestion.acceptedAnswers);
    setSubmittedResult({
      isCorrect: evalRes.isCorrect,
      capitalizationNote: evalRes.capitalizationNote,
      submittedText: answerText,
    });

    recordAttempt(
      {
        mode: 'practice',
        unitId: activeQuestion.unitId,
        questionId: activeQuestion.id,
        questionType: activeQuestion.type,
        prompt: activeQuestion.prompt,
        userAnswer: answerText,
        acceptedAnswers: activeQuestion.acceptedAnswers,
        isCorrect: evalRes.isCorrect,
        explanation: activeQuestion.explanation,
      },
      activeQuestion.unitLabel,
    );
  };

  const handleNext = () => {
    if (filteredQuestions.length === 0) return;
    setCurrentIdx((prev) => (prev + 1) % filteredQuestions.length);
    resetCurrentItem();
  };

  const toggleTile = (tileIndex: number) => {
    if (submittedResult) return;
    setSelectedTiles((prev) =>
      prev.includes(tileIndex) ? prev.filter((i) => i !== tileIndex) : [...prev, tileIndex],
    );
  };

  const insertSpecialChar = (ch: string) => {
    setUserInput((prev) => prev + ch);
  };

  return (
    <div className="space-y-5">
      {/* Filter Bar */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="practice-unit-filter"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1"
              >
                Topic / Filter
              </label>
              <select
                id="practice-unit-filter"
                value={unitFilter}
                onChange={(e) => handleChangeFilter(e.target.value, typeFilter)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900"
              >
                <option value="all">All Available Units ({PRACTICE_QUESTIONS.length})</option>
                <option value="mistakes">
                  My Mistakes to Revisit ({openMistakeIds.size})
                </option>
                {LEARNING_UNITS.filter((u) =>
                  PRACTICE_QUESTIONS.some((q) => q.unitId === u.id),
                ).map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="practice-type-filter"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1"
              >
                Exercise Mode
              </label>
              <select
                id="practice-type-filter"
                value={typeFilter}
                onChange={(e) =>
                  handleChangeFilter(unitFilter, e.target.value as 'all' | ExerciseType)
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900"
              >
                {TYPE_FILTERS.map((tf) => (
                  <option key={tf.id} value={tf.id}>
                    {tf.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 shrink-0">
            <Dumbbell className="h-4 w-4 text-emerald-600" />
            <span>
              {filteredQuestions.length > 0
                ? `Question ${safeIndex + 1} of ${filteredQuestions.length}`
                : '0 questions'}
            </span>
          </div>
        </div>
      </section>

      {/* Active Question Card */}
      {!activeQuestion ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-3">
          <p className="text-base font-semibold text-slate-800">
            {unitFilter === 'mistakes'
              ? 'You have no unresolved mistakes right now!'
              : 'No questions match the selected filter combination.'}
          </p>
          <button
            type="button"
            onClick={() => handleChangeFilter('all', 'all')}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Show All Practice Questions
          </button>
        </div>
      ) : (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 space-y-5">
          {/* Metadata Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-xs font-semibold text-blue-800">
                {activeQuestion.unitLabel}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 capitalize">
                {activeQuestion.type.replace('-', ' ')} · {activeQuestion.tense}
              </span>
              {activeQuestion.textbookRef && (
                <span className="text-xs font-medium text-slate-500">
                  {activeQuestion.textbookRef}
                </span>
              )}
            </div>
            {settings.showSupplementaryBadges && <SourceBadge source={activeQuestion.source} />}
          </div>

          {/* Prompt */}
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl">
              {activeQuestion.prompt}
            </h2>
            {activeQuestion.cue && (
              <p className="text-sm text-slate-600">Hint: {activeQuestion.cue}</p>
            )}
            {(activeQuestion.beforeBlank !== undefined ||
              activeQuestion.afterBlank !== undefined) && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-base font-medium text-slate-900">
                {activeQuestion.beforeBlank}
                <span className="mx-1 inline-block min-w-[5rem] border-b-2 border-blue-500 px-2 text-center font-bold text-blue-800">
                  {submittedResult ? submittedResult.submittedText : userInput || '____'}
                </span>
                {activeQuestion.afterBlank}
              </div>
            )}
          </div>

          {/* Interaction Area by Question Type */}
          {activeQuestion.type === 'multiple-choice' && activeQuestion.choices ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {activeQuestion.choices.map((choice) => {
                const chosen = submittedResult?.submittedText === choice;
                const isAnswer = activeQuestion.acceptedAnswers.includes(choice);
                let style = 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50';
                if (submittedResult) {
                  if (isAnswer) style = 'border-emerald-500 bg-emerald-50 text-emerald-900';
                  else if (chosen) style = 'border-red-400 bg-red-50 text-red-900';
                }
                return (
                  <button
                    key={choice}
                    type="button"
                    disabled={!!submittedResult}
                    onClick={() => handleSubmit(undefined, choice)}
                    className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${style}`}
                  >
                    {choice}
                  </button>
                );
              })}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              {/* Clickable Word Tiles for Sentence Builder */}
              {activeQuestion.type === 'sentence-builder' && activeQuestion.wordBank && (
                <div className="space-y-3">
                  <div className="min-h-[3rem] rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 flex flex-wrap gap-2 items-center">
                    {selectedTiles.length === 0 ? (
                      <span className="text-xs text-slate-400">
                        Click word tiles below in German word order (or type directly below)…
                      </span>
                    ) : (
                      selectedTiles.map((tileIdx, pos) => (
                        <button
                          key={`${tileIdx}-${pos}`}
                          type="button"
                          onClick={() => toggleTile(tileIdx)}
                          className="rounded-lg border border-blue-300 bg-blue-100 px-3 py-1.5 text-sm font-semibold text-blue-900"
                        >
                          {activeQuestion.wordBank?.[tileIdx]}
                        </button>
                      ))
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {activeQuestion.wordBank.map((word, idx) => {
                      const used = selectedTiles.includes(idx);
                      return (
                        <button
                          key={`${word}-${idx}`}
                          type="button"
                          disabled={used || !!submittedResult}
                          onClick={() => toggleTile(idx)}
                          className={`rounded-lg border px-3 py-1.5 text-sm font-semibold transition ${
                            used
                              ? 'border-slate-200 bg-slate-100 text-slate-400'
                              : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'
                          }`}
                        >
                          {word}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                <input
                  type="text"
                  value={userInput}
                  disabled={!!submittedResult}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder={
                    activeQuestion.type === 'sentence-builder'
                      ? 'Optional: type full sentence directly…'
                      : 'Type your answer in German…'
                  }
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-base focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50"
                />
                <div className="flex gap-1.5 shrink-0">
                  {['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'].map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      disabled={!!submittedResult}
                      onClick={() => insertSpecialChar(ch)}
                      className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-2 text-sm font-bold text-slate-700 hover:bg-slate-200 disabled:opacity-40"
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              </div>

              {!submittedResult && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={!effectiveAnswer.trim()}
                    className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
                  >
                    Check Answer
                  </button>
                  {selectedTiles.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedTiles([])}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Clear Tiles
                    </button>
                  )}
                </div>
              )}
            </form>
          )}

          {/* Immediate Feedback & Explanation */}
          {submittedResult && (
            <div
              className={`rounded-xl border p-4 space-y-2.5 ${
                submittedResult.isCorrect
                  ? 'border-emerald-300 bg-emerald-50/70'
                  : 'border-red-300 bg-red-50/70'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {submittedResult.isCorrect ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-600" />
                  )}
                  <span
                    className={`text-base font-bold ${
                      submittedResult.isCorrect ? 'text-emerald-900' : 'text-red-900'
                    }`}
                  >
                    {submittedResult.isCorrect ? 'Correct!' : 'Not quite — let’s check why'}
                  </span>
                </div>
                <SpeakButton text={activeQuestion.acceptedAnswers[0]} label="Hear Answer" />
              </div>

              {submittedResult.capitalizationNote && (
                <p className="text-xs font-semibold text-amber-800">
                  {submittedResult.capitalizationNote}
                </p>
              )}

              <div className="text-sm text-slate-900">
                <strong>Accepted Answer(s):</strong>{' '}
                <span className="font-semibold text-emerald-900">
                  {activeQuestion.acceptedAnswers.join('  |  ')}
                </span>
              </div>

              <p className="text-sm text-slate-800">{activeQuestion.explanation}</p>
              <p className="text-xs font-semibold text-blue-800">
                Rule: {activeQuestion.grammarTip}
              </p>

              <div className="pt-1 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  Next Question
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={resetCurrentItem}
                  className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Try Again
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
