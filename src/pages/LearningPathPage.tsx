import React from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Circle,
  Dumbbell,
  FlaskConical,
  Lightbulb,
  Target,
} from 'lucide-react';
import { LEARNING_UNITS } from '../data/curriculum';
import { PRACTICE_QUESTIONS } from '../data/exercises';
import { useProgress } from '../context/ProgressContext';
import { useSettings } from '../context/SettingsContext';
import { SourceBadge } from '../components/common/SourceBadge';
import { SpeakButton } from '../components/common/SpeakButton';
import type { AppRoute } from '../components/layout/AppShell';

interface LearningPathPageProps {
  selectedUnitId?: string;
  onSelectUnit: (unitId: string) => void;
  onNavigate: (route: AppRoute, param?: string) => void;
}

export const LearningPathPage: React.FC<LearningPathPageProps> = ({
  selectedUnitId,
  onSelectUnit,
  onNavigate,
}) => {
  const { progress, toggleLessonCompleted, setCurrentUnit } = useProgress();
  const { settings } = useSettings();

  const activeUnit =
    LEARNING_UNITS.find((u) => u.id === (selectedUnitId || progress.currentUnitId)) ||
    LEARNING_UNITS[0];

  const isCompleted = progress.completedLessonIds.includes(activeUnit.id);
  const unitQuestionsCount = PRACTICE_QUESTIONS.filter((q) => q.unitId === activeUnit.id).length;

  const handleChooseUnit = (unitId: string) => {
    setCurrentUnit(unitId);
    onSelectUnit(unitId);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Sequence Sidebar */}
      <aside className="lg:col-span-4 xl:col-span-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
            Textbook Sequence (Units 0–25)
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Follows the exact chapter order of Practice Makes Perfect: German Verb Tenses.
          </p>

          <div className="mt-4 max-h-[65vh] space-y-1.5 overflow-y-auto pr-1">
            {LEARNING_UNITS.map((unit) => {
              const done = progress.completedLessonIds.includes(unit.id);
              const active = unit.id === activeUnit.id;
              return (
                <button
                  key={unit.id}
                  type="button"
                  onClick={() => handleChooseUnit(unit.id)}
                  className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                    active
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/60'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                        {unit.stageLabel}
                      </span>
                      <span className="rounded bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 text-[0.7rem] font-semibold text-slate-700 dark:text-slate-300">
                        {unit.cefrLevel}
                      </span>
                    </div>
                    <div className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                      {unit.title}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Main Lesson Content */}
      <div className="lg:col-span-8 xl:col-span-8 space-y-5 min-w-0">
        {/* Unit Header Card */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 px-3 py-0.5 text-xs font-semibold text-blue-800 dark:text-blue-300">
                {activeUnit.stageLabel}
              </span>
              <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                {activeUnit.cefrLevel}
              </span>
            </div>

            <button
              type="button"
              onClick={() => toggleLessonCompleted(activeUnit.id, activeUnit.title)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-semibold transition ${
                isCompleted
                  ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60'
                  : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {isCompleted ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              ) : (
                <Circle className="h-4 w-4 text-slate-400" />
              )}
              {isCompleted ? 'Lesson Completed' : 'Mark Lesson Complete'}
            </button>
          </div>

          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 sm:text-2xl">{activeUnit.title}</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{activeUnit.subtitle}</p>
          </div>

          {/* Learning Objectives */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 p-4">
            <h3 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-slate-100">
              <Target className="h-4 w-4 text-blue-600" />
              Learning Objectives
            </h3>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
              {activeUnit.objectives.map((obj, idx) => (
                <li key={idx}>{obj}</li>
              ))}
            </ul>
          </div>

          {/* Action Shortcuts */}
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('reader', activeUnit.chapterFile.replace('.html', ''))}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <BookOpen className="h-4 w-4 text-blue-600" />
              Read Original Textbook Chapter
            </button>
            {unitQuestionsCount > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('practice', activeUnit.id)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                <Dumbbell className="h-4 w-4" />
                Practice This Unit ({unitQuestionsCount})
              </button>
            )}
            {activeUnit.focusVerbs.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('lab', activeUnit.focusVerbs[0])}
                className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 px-3.5 py-2 text-sm font-semibold text-blue-800 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/70"
              >
                <FlaskConical className="h-4 w-4" />
                Open in Conjugation Lab
              </button>
            )}
          </div>
        </section>

        {/* Key Grammar Terms */}
        {activeUnit.keyTerms.length > 0 && (
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm sm:p-6 space-y-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Key Terminology Explained</h3>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {activeUnit.keyTerms.map((term) => (
                <div
                  key={term.term}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{term.term}</span>
                    {settings.showSupplementaryBadges && <SourceBadge source={term.source} />}
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300">{term.plainEnglish}</p>
                  <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">{term.exampleDe}</span>
                      <SpeakButton text={term.exampleDe} />
                    </div>
                    <div className="mt-0.5 text-slate-500 dark:text-slate-400 italic">{term.exampleEn}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Structured Interactive Sections (Units 0–10) */}
        {activeUnit.sections.map((sec) => (
          <section
            key={sec.id}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm sm:p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{sec.title}</h3>
              {settings.showSupplementaryBadges && <SourceBadge source={sec.source} />}
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-3 border border-slate-200 dark:border-slate-800">
                <div className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">What It Means</div>
                <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">{sec.whatItMeans}</p>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-3 border border-slate-200 dark:border-slate-800">
                <div className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">Why It Matters</div>
                <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">{sec.whyItMatters}</p>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-800/70 p-3 border border-slate-200 dark:border-slate-800">
                <div className="text-xs font-bold uppercase text-slate-500 dark:text-slate-400">When Used</div>
                <p className="mt-1 text-sm text-slate-800 dark:text-slate-200">{sec.whenUsed}</p>
              </div>
            </div>

            <div>
              <h4 className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                <Lightbulb className="h-4 w-4 text-amber-500" />
                Formation &amp; Rules
              </h4>
              <ul className="mt-2 space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                {sec.rules.map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>

            {sec.table && (
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full border-collapse text-left text-sm">
                  <caption className="bg-slate-100 dark:bg-slate-800 px-3 py-2 text-left text-xs font-bold text-slate-700 dark:text-slate-300">
                    {sec.table.caption}
                  </caption>
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70">
                      {sec.table.headers.map((h) => (
                        <th key={h} className="px-3 py-2 font-bold text-slate-900 dark:text-slate-100">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {sec.table.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800">
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-3 py-2 ${cIdx === 0 ? 'font-semibold text-slate-900 dark:text-slate-100' : 'text-slate-700 dark:text-slate-300'}`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-2">Examples</h4>
              <div className="space-y-2">
                {sec.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-100 dark:border-blue-900 bg-blue-50/40 dark:bg-blue-950/30 px-3.5 py-2.5"
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{ex.de}</div>
                      <div className="text-sm text-slate-600 dark:text-slate-400 italic">{ex.en}</div>
                      {ex.note && <div className="mt-0.5 text-xs text-blue-800 dark:text-blue-300">{ex.note}</div>}
                    </div>
                    <SpeakButton text={ex.de} label="Listen" />
                  </div>
                ))}
              </div>
            </div>

            {sec.commonMistakes && sec.commonMistakes.length > 0 && (
              <div className="rounded-xl border border-red-200 dark:border-red-900 bg-red-50/50 dark:bg-red-950/30 p-4 space-y-2">
                <h4 className="flex items-center gap-1.5 text-sm font-bold text-red-900 dark:text-red-200">
                  <AlertCircle className="h-4 w-4 text-red-600" />
                  Common Beginner Mistake &amp; How to Fix It
                </h4>
                {sec.commonMistakes.map((cm, i) => (
                  <div key={i} className="text-sm space-y-1">
                    <div>
                      <span className="font-semibold text-red-700 dark:text-red-400 line-through">{cm.wrong}</span>
                      {' → '}
                      <span className="font-bold text-emerald-800 dark:text-emerald-300">{cm.right}</span>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">{cm.why}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        ))}

        {/* Outline card for Units 11–25 */}
        {!activeUnit.hasFullInteractiveLesson && (
          <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm sm:p-6 space-y-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Textbook Topics Covered in This Unit
            </h3>
            <div className="flex flex-wrap gap-2">
              {activeUnit.textbookTopics.map((topic) => (
                <span
                  key={topic}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 px-3 py-1.5 text-sm font-medium text-slate-800 dark:text-slate-200"
                >
                  {topic}
                </span>
              ))}
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              This Part II / Part III unit is ready to study in full inside the{' '}
              <strong>Textbook Reader</strong> (including all original examples, tables, and
              interactive Answer Key lookup), and its focus verbs are available in the{' '}
              <strong>Conjugation Lab</strong>.
            </p>
          </section>
        )}
      </div>
    </div>
  );
};
