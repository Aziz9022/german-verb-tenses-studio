import React, { useMemo, useState } from 'react';
import { CheckCircle2, Columns2, FlaskConical, Search, Sparkles, XCircle } from 'lucide-react';
import { VERB_CATALOG } from '../data/verbs';
import {
  explainConjugationRule,
  getConjugationForTense,
  PERSON_LABELS,
  TENSE_LABELS,
} from '../lib/conjugationEngine';
import { evaluateAnswer } from '../lib/answerEvaluator';
import { useProgress } from '../context/ProgressContext';
import { SpeakButton } from '../components/common/SpeakButton';
import type { GrammaticalPerson, TenseKey, VerbCategory } from '../types';

interface ConjugationLabPageProps {
  initialVerbId?: string;
}

type LabMode = 'study' | 'compare' | 'quiz';

const CATEGORY_FILTERS: { id: 'all' | VerbCategory; label: string }[] = [
  { id: 'all', label: 'All Verbs' },
  { id: 'regular', label: 'Regular (Weak)' },
  { id: 'stem-change', label: 'Stem-Change' },
  { id: 'auxiliary', label: 'Auxiliary' },
  { id: 'modal', label: 'Modal' },
  { id: 'mixed', label: 'Mixed' },
  { id: 'strong', label: 'Strong' },
  { id: 'separable', label: 'Separable' },
  { id: 'inseparable', label: 'Inseparable' },
];

export const ConjugationLabPage: React.FC<ConjugationLabPageProps> = ({ initialVerbId }) => {
  const { recordAttempt } = useProgress();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | VerbCategory>('all');
  const [selectedVerbId, setSelectedVerbId] = useState<string>(
    VERB_CATALOG.some((v) => v.id === initialVerbId) ? (initialVerbId as string) : 'kommen',
  );
  const [compareVerbId, setCompareVerbId] = useState<string>('lernen');
  const [selectedTense, setSelectedTense] = useState<TenseKey>('praesens');
  const [mode, setMode] = useState<LabMode>('study');

  // Quiz state
  const [quizInputs, setQuizInputs] = useState<Record<GrammaticalPerson, string>>({
    ich: '',
    du: '',
    er_sie_es: '',
    wir: '',
    ihr: '',
    sie_Sie: '',
  });
  const [quizResults, setQuizResults] = useState<
    Partial<
      Record<
        GrammaticalPerson,
        { isCorrect: boolean; expected: string; explanation: string; note?: string }
      >
    >
  >({});

  const filteredVerbs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return VERB_CATALOG.filter((v) => {
      if (categoryFilter !== 'all' && v.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        v.infinitive.toLowerCase().includes(q) ||
        v.english.toLowerCase().includes(q) ||
        v.categoryLabel.toLowerCase().includes(q)
      );
    });
  }, [search, categoryFilter]);

  const activeVerb = VERB_CATALOG.find((v) => v.id === selectedVerbId) || VERB_CATALOG[0];
  const compareVerb = VERB_CATALOG.find((v) => v.id === compareVerbId) || VERB_CATALOG[1];

  const activeForms = getConjugationForTense(activeVerb, selectedTense);
  const compareForms = getConjugationForTense(compareVerb, selectedTense);
  const activeTenseMeta = TENSE_LABELS.find((t) => t.key === selectedTense) || TENSE_LABELS[0];

  const resetQuiz = () => {
    setQuizInputs({ ich: '', du: '', er_sie_es: '', wir: '', ihr: '', sie_Sie: '' });
    setQuizResults({});
  };

  const handleSelectVerb = (id: string) => {
    setSelectedVerbId(id);
    if (id === compareVerbId) {
      const alt = VERB_CATALOG.find((v) => v.id !== id);
      if (alt) setCompareVerbId(alt.id);
    }
    resetQuiz();
  };

  const handleSelectTense = (t: TenseKey) => {
    setSelectedTense(t);
    resetQuiz();
  };

  const handleSubmitQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    const nextResults: typeof quizResults = {};
    for (const p of PERSON_LABELS) {
      const userAnswer = quizInputs[p.key].trim();
      if (!userAnswer) continue;
      const expected = activeForms[p.key];
      const evalRes = evaluateAnswer(userAnswer, [expected]);
      const explanation = explainConjugationRule(activeVerb, selectedTense, p.key, expected);
      nextResults[p.key] = {
        isCorrect: evalRes.isCorrect,
        expected,
        explanation,
        note: evalRes.capitalizationNote,
      };
      recordAttempt(
        {
          mode: 'conjugation-lab',
          unitId: `unit-${activeVerb.unitIntroduced}`,
          questionId: `lab-${activeVerb.id}-${selectedTense}-${p.key}`,
          questionType: 'conjugation',
          prompt: `Conjugate "${activeVerb.infinitive}" (${activeTenseMeta.germanName}) for "${p.label}"`,
          userAnswer,
          acceptedAnswers: [expected],
          isCorrect: evalRes.isCorrect,
          explanation,
        },
        `Unit ${activeVerb.unitIntroduced} · ${activeVerb.infinitive}`,
      );
    }
    setQuizResults(nextResults);
  };

  const insertChar = (person: GrammaticalPerson, ch: string) => {
    setQuizInputs((prev) => ({ ...prev, [person]: prev[person] + ch }));
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Verb Selector */}
      <aside className="lg:col-span-4 space-y-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-5 w-5 text-blue-600" />
            <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Verb Catalog ({VERB_CATALOG.length})
            </h2>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search verb or English meaning…"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            aria-label="Filter by verb classification"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'all' | VerbCategory)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-medium text-slate-800 dark:text-slate-200"
          >
            {CATEGORY_FILTERS.map((cf) => (
              <option key={cf.id} value={cf.id}>
                {cf.label}
              </option>
            ))}
          </select>

          <div className="max-h-[55vh] space-y-1.5 overflow-y-auto pr-1">
            {filteredVerbs.map((v) => {
              const active = v.id === activeVerb.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => handleSelectVerb(v.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left transition ${
                    active
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/60'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{v.infinitive}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{v.english}</div>
                  </div>
                  <span className="shrink-0 rounded bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[0.7rem] font-semibold text-slate-700 dark:text-slate-300">
                    Unit {v.unitIntroduced}
                  </span>
                </button>
              );
            })}
            {filteredVerbs.length === 0 && (
              <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                No matching verbs found.
              </p>
            )}
          </div>
        </div>
      </aside>

      {/* Main Lab Workspace */}
      <div className="lg:col-span-8 space-y-5 min-w-0">
        {/* Verb Info Header */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{activeVerb.infinitive}</h2>
                <SpeakButton text={activeVerb.infinitive} label="Pronounce" />
                <span className="rounded-full border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-0.5 text-xs font-semibold text-blue-800 dark:text-blue-300">
                  {activeVerb.categoryLabel}
                </span>
              </div>
              <p className="mt-1 text-base text-slate-700 dark:text-slate-300">{activeVerb.english}</p>
            </div>

            <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 px-3.5 py-2.5">
              <div>
                <strong>Auxiliary:</strong> {activeVerb.auxiliary}
              </div>
              <div>
                <strong>Past Participle:</strong> {activeVerb.pastParticiple}
              </div>
              {activeVerb.stemChangeNote && (
                <div>
                  <strong>Stem Note:</strong> {activeVerb.stemChangeNote}
                </div>
              )}
            </div>
          </div>

          <p className="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
            {activeVerb.usageNotes}
          </p>

          {/* Tense & Mode Controls */}
          <div className="flex flex-col gap-3 border-t border-slate-100 dark:border-slate-800 pt-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {TENSE_LABELS.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => handleSelectTense(t.key)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                    selectedTense === t.key
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {t.label} ({t.germanName})
                </button>
              ))}
            </div>

            <div className="flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 p-0.5 shrink-0">
              {(
                [
                  { id: 'study', label: 'Study Table' },
                  { id: 'compare', label: 'Compare' },
                  { id: 'quiz', label: 'Test Yourself' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMode(m.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                    mode === m.id
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* MODE 1: Study Table */}
        {mode === 'study' && (
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm sm:p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              {activeVerb.infinitive} — {activeTenseMeta.label} ({activeTenseMeta.germanName})
            </h3>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70">
                    <th className="px-4 py-2.5 font-bold text-slate-900 dark:text-slate-100">Person</th>
                    <th className="px-4 py-2.5 font-bold text-slate-900 dark:text-slate-100">English</th>
                    <th className="px-4 py-2.5 font-bold text-slate-900 dark:text-slate-100">Conjugated Form</th>
                    <th className="px-4 py-2.5 font-bold text-slate-900 dark:text-slate-100 text-right">Audio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {PERSON_LABELS.map((p) => {
                    const form = activeForms[p.key];
                    const spokenPhrase = `${p.key === 'er_sie_es' ? 'er' : p.key === 'sie_Sie' ? 'sie' : p.label} ${form}`;
                    return (
                      <tr key={p.key} className="hover:bg-slate-50 dark:hover:bg-slate-800">
                        <td className="px-4 py-2.5 font-semibold text-slate-900 dark:text-slate-100">{p.label}</td>
                        <td className="px-4 py-2.5 text-slate-500 dark:text-slate-400">{p.english}</td>
                        <td className="px-4 py-2.5 font-bold text-blue-800 dark:text-blue-300">{form}</td>
                        <td className="px-4 py-2.5 text-right">
                          <SpeakButton text={spokenPhrase} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {activeVerb.imperativ && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 p-4">
                <div className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">
                  Imperative (Commands)
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 text-sm">
                  <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                    <span className="text-xs text-slate-500 dark:text-slate-400">du: </span>
                    <strong className="text-slate-900 dark:text-slate-100">{activeVerb.imperativ.du}!</strong>
                  </div>
                  <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                    <span className="text-xs text-slate-500 dark:text-slate-400">ihr: </span>
                    <strong className="text-slate-900 dark:text-slate-100">{activeVerb.imperativ.ihr}!</strong>
                  </div>
                  <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5">
                    <span className="text-xs text-slate-500 dark:text-slate-400">Sie: </span>
                    <strong className="text-slate-900 dark:text-slate-100">{activeVerb.imperativ.Sie}!</strong>
                  </div>
                </div>
              </div>
            )}

            {activeVerb.examples.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">Textbook Examples</h4>
                {activeVerb.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 px-3.5 py-2.5"
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{ex.de}</div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 italic">{ex.en}</div>
                    </div>
                    <SpeakButton text={ex.de} label="Listen" />
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* MODE 2: Compare Two Verbs */}
        {mode === 'compare' && (
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
                <Columns2 className="h-4 w-4 text-blue-600" />
                Compare Regular vs. Irregular / Stem-Change
              </h3>
              <select
                aria-label="Choose second verb to compare"
                value={compareVerb.id}
                onChange={(e) => setCompareVerbId(e.target.value)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm font-medium"
              >
                {VERB_CATALOG.map((v) => (
                  <option key={v.id} value={v.id}>
                    Compare with: {v.infinitive} ({v.categoryLabel})
                  </option>
                ))}
              </select>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70">
                    <th className="px-4 py-2.5 font-bold text-slate-900 dark:text-slate-100">Person</th>
                    <th className="px-4 py-2.5 font-bold text-blue-900 dark:text-blue-200">
                      {activeVerb.infinitive}{' '}
                      <span className="block text-xs font-normal text-slate-500 dark:text-slate-400">
                        {activeVerb.categoryLabel}
                      </span>
                    </th>
                    <th className="px-4 py-2.5 font-bold text-emerald-900 dark:text-emerald-200">
                      {compareVerb.infinitive}{' '}
                      <span className="block text-xs font-normal text-slate-500 dark:text-slate-400">
                        {compareVerb.categoryLabel}
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {PERSON_LABELS.map((p) => (
                    <tr key={p.key} className="hover:bg-slate-50 dark:hover:bg-slate-800">
                      <td className="px-4 py-2.5 font-semibold text-slate-900 dark:text-slate-100">{p.label}</td>
                      <td className="px-4 py-2.5 font-semibold text-blue-800 dark:text-blue-300">
                        {activeForms[p.key]}
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-emerald-800 dark:text-emerald-300">
                        {compareForms[p.key]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* MODE 3: Test Yourself */}
        {mode === 'quiz' && (
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
                  <Sparkles className="h-4 w-4 text-blue-600" />
                  Conjugation Self-Test: {activeVerb.infinitive} ({activeTenseMeta.germanName})
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Type the verb form(s) only (or auxiliary + participle for compound tenses), then
                  check your answers.
                </p>
              </div>
              <button
                type="button"
                onClick={resetQuiz}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Clear Answers
              </button>
            </div>

            <form onSubmit={handleSubmitQuiz} className="space-y-3">
              {PERSON_LABELS.map((p) => {
                const res = quizResults[p.key];
                return (
                  <div
                    key={p.key}
                    className={`rounded-xl border p-3 transition ${
                      res
                        ? res.isCorrect
                          ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/30'
                          : 'border-red-300 dark:border-red-800 bg-red-50/40 dark:bg-red-950/30'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <label
                        htmlFor={`quiz-${p.key}`}
                        className="w-40 shrink-0 text-sm font-bold text-slate-900 dark:text-slate-100"
                      >
                        {p.label}{' '}
                        <span className="font-normal text-xs text-slate-500 dark:text-slate-400">({p.english})</span>
                      </label>
                      <input
                        id={`quiz-${p.key}`}
                        type="text"
                        value={quizInputs[p.key]}
                        onChange={(e) =>
                          setQuizInputs((prev) => ({ ...prev, [p.key]: e.target.value }))
                        }
                        placeholder={`Type ${activeTenseMeta.germanName} form…`}
                        className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                      <div className="flex gap-1 shrink-0">
                        {['ä', 'ö', 'ü', 'ß'].map((ch) => (
                          <button
                            key={ch}
                            type="button"
                            onClick={() => insertChar(p.key, ch)}
                            className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            {ch}
                          </button>
                        ))}
                      </div>
                    </div>

                    {res && (
                      <div className="mt-2 flex items-start gap-2 text-xs">
                        {res.isCorrect ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 mt-0.5" />
                        ) : (
                          <XCircle className="h-4 w-4 shrink-0 text-red-600 mt-0.5" />
                        )}
                        <div className="space-y-0.5">
                          {res.isCorrect ? (
                            <div className="font-semibold text-emerald-800 dark:text-emerald-300">
                              Correct! ({res.expected}) {res.note || ''}
                            </div>
                          ) : (
                            <div className="font-semibold text-red-800 dark:text-red-300">
                              Expected: <span className="underline">{res.expected}</span>
                            </div>
                          )}
                          <p className="text-slate-700 dark:text-slate-300">{res.explanation}</p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="pt-2">
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  Check Conjugations
                </button>
              </div>
            </form>
          </section>
        )}
      </div>
    </div>
  );
};
