import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Dumbbell,
  FileText,
  History,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { LEARNING_UNITS } from '../data/curriculum';
import type { AppRoute } from '../components/layout/AppShell';

interface NotebookPageProps {
  onNavigate: (route: AppRoute, param?: string) => void;
}

export const NotebookPage: React.FC<NotebookPageProps> = ({ onNavigate }) => {
  const { progress, addOrUpdateNote, deleteNote, resolveMistake } = useProgress();

  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [unitId, setUnitId] = useState('unit-1');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const openMistakes = Object.values(progress.mistakes)
    .filter((m) => !m.resolved)
    .sort((a, b) => b.mistakeCount - a.mistakeCount || b.lastSeen - a.lastSeen);

  const handleSubmitNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    addOrUpdateNote(unitId, title.trim(), content.trim(), editingId);
    setEditingId(undefined);
    setTitle('');
    setContent('');
  };

  const startEdit = (note: (typeof progress.notes)[number]) => {
    setEditingId(note.id);
    setUnitId(note.unitId);
    setTitle(note.title);
    setContent(note.content);
  };

  return (
    <div className="space-y-6">
      {/* Section 1: Mistake Tracking & Targeted Revision */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              Mistake Tracker &amp; Weaknesses ({openMistakes.length} open)
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Questions you miss in Practice Arena or Conjugation Lab appear here until you
              answer them correctly or mark them resolved.
            </p>
          </div>
          {openMistakes.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('practice', 'mistakes')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
            >
              <Dumbbell className="h-4 w-4" />
              Drill Open Mistakes
            </button>
          )}
        </div>

        {openMistakes.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No unresolved mistakes right now. Great job!
          </p>
        ) : (
          <div className="space-y-2.5">
            {openMistakes.map((m) => (
              <div
                key={m.questionId}
                className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/40 dark:bg-amber-950/30 p-4"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-amber-900 dark:text-amber-200">
                    <span>{m.unitLabel}</span>
                    <span>· Missed {m.mistakeCount}×</span>
                  </div>
                  <div className="text-sm font-bold text-slate-900 dark:text-slate-100">{m.prompt}</div>
                  <div className="text-xs text-slate-700 dark:text-slate-300">
                    Your last answer:{' '}
                    <span className="line-through text-red-700 dark:text-red-400">{m.lastWrongAnswer}</span> ·
                    Correct:{' '}
                    <strong className="text-emerald-800 dark:text-emerald-300">{m.correctAnswers.join(' / ')}</strong>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{m.explanation}</p>
                </div>
                <div className="flex flex-wrap gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onNavigate('learn', m.unitId)}
                    className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    Review Lesson
                  </button>
                  <button
                    type="button"
                    onClick={() => resolveMistake(m.questionId)}
                    className="inline-flex items-center gap-1 rounded-md border border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/60"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Resolve
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section 2: Personal Learning Notebook */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm sm:p-6 space-y-4">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
          <FileText className="h-5 w-5 text-emerald-600" />
          Personal Study Notebook ({progress.notes.length})
        </h2>

        <form onSubmit={handleSubmitNote} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <select
            value={unitId}
            onChange={(e) => setUnitId(e.target.value)}
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
          >
            {LEARNING_UNITS.map((u) => (
              <option key={u.id} value={u.id}>
                {u.title}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note title…"
            className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm"
          />
          <textarea
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Write grammar reminders, tricky examples, or personal summaries…"
            className="sm:col-span-3 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm"
          />
          <div className="sm:col-span-3 flex flex-wrap gap-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              {editingId ? 'Update Note' : 'Save Note'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(undefined);
                  setTitle('');
                  setContent('');
                }}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>

        {progress.notes.length > 0 && (
          <div className="space-y-2.5 pt-2">
            {progress.notes.map((note) => (
              <article
                key={note.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 p-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                    {LEARNING_UNITS.find((u) => u.id === note.unitId)?.title || note.unitId} ·{' '}
                    {new Date(note.updatedAt).toLocaleDateString()}
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{note.title}</h3>
                  <p className="mt-1 text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{note.content}</p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(note)}
                    aria-label="Edit note"
                    className="rounded-md p-1.5 text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-slate-900"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteNote(note.id)}
                    aria-label="Delete note"
                    className="rounded-md p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Practice & Assessment History */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm sm:p-6 space-y-3">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
          <History className="h-5 w-5 text-blue-600" />
          Attempt &amp; Assessment History ({progress.attempts.length})
        </h2>
        {progress.attempts.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            No practice or conjugation attempts recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full border-collapse text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70">
                  <th className="px-3 py-2 font-bold text-slate-900 dark:text-slate-100">Status</th>
                  <th className="px-3 py-2 font-bold text-slate-900 dark:text-slate-100">Prompt</th>
                  <th className="px-3 py-2 font-bold text-slate-900 dark:text-slate-100">Your Answer</th>
                  <th className="px-3 py-2 font-bold text-slate-900 dark:text-slate-100">Accepted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {progress.attempts.slice(0, 25).map((att) => (
                  <tr key={att.id} className="hover:bg-slate-50 dark:hover:bg-slate-800">
                    <td className="px-3 py-2 font-semibold">
                      {att.isCorrect ? (
                        <span className="text-emerald-700 dark:text-emerald-400">Correct</span>
                      ) : (
                        <span className="text-red-700 dark:text-red-400">Missed</span>
                      )}
                    </td>
                    <td className="px-3 py-2 text-slate-800 dark:text-slate-200">{att.prompt}</td>
                    <td className="px-3 py-2 font-medium text-slate-900 dark:text-slate-100">{att.userAnswer}</td>
                    <td className="px-3 py-2 text-slate-600 dark:text-slate-400">{att.acceptedAnswers.join(' / ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
