import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  Dumbbell,
  FlaskConical,
  History,
} from 'lucide-react';
import { LEARNING_UNITS } from '../data/curriculum';
import { CHAPTER_BY_ID, TRACKABLE_CHAPTER_IDS } from '../data/textbookManifest';
import { useProgress } from '../context/ProgressContext';
import type { AppRoute } from '../components/layout/AppShell';

interface DashboardPageProps {
  onNavigate: (route: AppRoute, param?: string) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onNavigate }) => {
  const { progress } = useProgress();

  const currentUnit =
    LEARNING_UNITS.find((u) => u.id === progress.currentUnitId) || LEARNING_UNITS[0];

  const totalAttempts = progress.attempts.length;
  const correctAttempts = progress.attempts.filter((a) => a.isCorrect).length;
  const accuracyPct =
    totalAttempts > 0 ? Math.round((correctAttempts / totalAttempts) * 100) : null;

  const openMistakes = Object.values(progress.mistakes).filter((m) => !m.resolved);
  const revisionTopicsMap = new Map<string, { unitId: string; unitLabel: string; count: number }>();
  for (const m of openMistakes) {
    const prev = revisionTopicsMap.get(m.unitId);
    if (prev) {
      prev.count += 1;
    } else {
      revisionTopicsMap.set(m.unitId, {
        unitId: m.unitId,
        unitLabel: m.unitLabel,
        count: 1,
      });
    }
  }
  const revisionTopics = Array.from(revisionTopicsMap.values());

  const completedUnitsCount = progress.completedLessonIds.length;
  const completedChaptersCount = progress.completedChapterIds.length;
  const overallPct = Math.round(
    (completedUnitsCount / Math.max(1, LEARNING_UNITS.length)) * 100,
  );

  return (
    <div className="space-y-6">
      {/* Welcome / Continue Learning Banner */}
      <section className="rounded-2xl border border-blue-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4">
          <div className="min-w-0 space-y-1.5">
            <span className="inline-flex max-w-full items-center rounded-full bg-blue-50 px-3 py-0.5 text-xs font-semibold text-blue-800 border border-blue-200">
              Current Topic · {currentUnit.stageLabel}
            </span>
            <h2 className="text-xl font-bold text-slate-900 sm:text-2xl break-words">
              {currentUnit.title}
            </h2>
            <p className="text-sm text-slate-600 break-words">{currentUnit.subtitle}</p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('learn', currentUnit.id)}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <Compass className="h-4 w-4 shrink-0" />
              <span>Continue Learning</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('reader', currentUnit.chapterFile.replace('.html', ''))}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
            >
              <BookOpen className="h-4 w-4 shrink-0 text-slate-600" />
              <span>Open Textbook Chapter</span>
            </button>
          </div>
        </div>
      </section>

      {/* Core Real-Data Metrics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Overall Path Progress
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">{overallPct}%</span>
            <span className="text-xs text-slate-500">
              ({completedUnitsCount} / {LEARNING_UNITS.length} units)
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-600 transition-all"
              style={{ width: `${overallPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Completed Chapters
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {completedChaptersCount}
            </span>
            <span className="text-xs text-slate-500">
              / {TRACKABLE_CHAPTER_IDS.length} book chapters
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-600">
            {completedChaptersCount === 0
              ? 'Mark chapters complete as you read them in the Textbook Reader.'
              : 'Synced locally in IndexedDB.'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Practice Accuracy
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {accuracyPct !== null ? `${accuracyPct}%` : '—'}
            </span>
            <span className="text-xs text-slate-500">
              {totalAttempts > 0
                ? `${correctAttempts} / ${totalAttempts} correct`
                : 'No attempts recorded yet'}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-600">
            Calculated only from your actual Practice Arena &amp; Conjugation Lab answers.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Topics Needing Revision
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-900">
              {openMistakes.length}
            </span>
            <span className="text-xs text-slate-500">
              open {openMistakes.length === 1 ? 'item' : 'items'}
            </span>
          </div>
          <p className="mt-2 text-xs text-slate-600">
            {openMistakes.length === 0
              ? 'No unresolved mistakes right now.'
              : `Across ${revisionTopics.length} ${revisionTopics.length === 1 ? 'topic' : 'topics'}.`}
          </p>
        </div>
      </section>

      {/* Quick Study Modes */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <button
          type="button"
          onClick={() => onNavigate('lab')}
          className="flex flex-col items-start rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm hover:border-blue-300 hover:bg-blue-50/30 transition"
        >
          <FlaskConical className="h-5 w-5 text-blue-600" />
          <div className="mt-2.5 text-base font-bold text-slate-900">Conjugation Lab</div>
          <p className="mt-1 text-sm text-slate-600">
            Explore verb stems, endings, irregulars, and quiz yourself across tenses.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('practice')}
          className="flex flex-col items-start rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm hover:border-blue-300 hover:bg-blue-50/30 transition"
        >
          <Dumbbell className="h-5 w-5 text-emerald-600" />
          <div className="mt-2.5 text-base font-bold text-slate-900">Practice Arena</div>
          <p className="mt-1 text-sm text-slate-600">
            Solve conjugation, translation, fill-in-the-blank, and sentence-building drills.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('reader', progress.lastReaderChapterId || 'ch00_fm05_basic')}
          className="flex flex-col items-start rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm hover:border-blue-300 hover:bg-blue-50/30 transition"
        >
          <BookOpen className="h-5 w-5 text-amber-600" />
          <div className="mt-2.5 text-base font-bold text-slate-900">Resume Textbook</div>
          <p className="mt-1 text-sm text-slate-600">
            Last opened:{' '}
            {CHAPTER_BY_ID.get(progress.lastReaderChapterId)?.shortTitle || 'Basic Terminology'}
          </p>
        </button>
      </section>

      {/* Two-Column Detail: Revision Topics + Recent Activity */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              Topics Requiring Revision
            </h3>
            {openMistakes.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('practice', 'mistakes')}
                className="text-xs font-semibold text-blue-700 hover:underline"
              >
                Practice Mistakes →
              </button>
            )}
          </div>

          {revisionTopics.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              When you miss a question in the Practice Arena or Conjugation Lab, that topic appears here so you can revisit it.
            </p>
          ) : (
            <ul className="mt-4 space-y-2.5">
              {revisionTopics.map((topic) => (
                <li
                  key={topic.unitId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50/50 px-3.5 py-2.5"
                >
                  <div>
                    <div className="text-sm font-semibold text-slate-900">
                      {topic.unitLabel}
                    </div>
                    <div className="text-xs text-amber-800">
                      {topic.count} {topic.count === 1 ? 'question' : 'questions'} to revisit
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('learn', topic.unitId)}
                    className="rounded-md border border-amber-300 bg-white px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                  >
                    Review Lesson
                  </button>
                </li>
              ))}
            </ul>
          )}

          {progress.completedChapterIds.length > 0 && (
            <div className="mt-6 border-t border-slate-200 pt-4">
              <h4 className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                Completed Textbook Chapters
              </h4>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {progress.completedChapterIds.map((cid) => (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => onNavigate('reader', cid)}
                    className="rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-100"
                  >
                    {CHAPTER_BY_ID.get(cid)?.shortTitle || cid}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <History className="h-4 w-4 text-slate-600" />
            Recent Learning Activity
          </h3>

          {progress.activities.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500">
              No saved activity yet. Start with <strong>Basic Terminology</strong> or open{' '}
              <strong>Unit 1</strong> in the Textbook Reader to begin tracking your real progress.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {progress.activities.slice(0, 8).map((act) => (
                <li key={act.id} className="py-2.5 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-900 break-words">
                        {act.title}
                      </div>
                      <div className="text-xs text-slate-500 break-words">{act.detail}</div>
                    </div>
                    <span className="shrink-0 text-xs text-slate-400">
                      {new Date(act.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
};
