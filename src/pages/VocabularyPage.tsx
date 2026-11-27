import React, { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, FlaskConical, Search } from 'lucide-react';
import { VERB_CATALOG } from '../data/verbs';
import { useProgress } from '../context/ProgressContext';
import { SpeakButton } from '../components/common/SpeakButton';
import type { VerbCategory } from '../types';
import type { AppRoute } from '../components/layout/AppShell';

interface VocabularyPageProps {
  onNavigate: (route: AppRoute, param?: string) => void;
}

export const VocabularyPage: React.FC<VocabularyPageProps> = ({ onNavigate }) => {
  const { progress, toggleVocabRevision } = useProgress();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | VerbCategory>('all');
  const [onlyRevision, setOnlyRevision] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return VERB_CATALOG.filter((v) => {
      if (onlyRevision && !progress.savedVocabIds.includes(v.id)) return false;
      if (category !== 'all' && v.category !== category) return false;
      if (!q) return true;
      return (
        v.infinitive.toLowerCase().includes(q) ||
        v.english.toLowerCase().includes(q) ||
        v.categoryLabel.toLowerCase().includes(q) ||
        v.pastParticiple.toLowerCase().includes(q)
      );
    });
  }, [search, category, onlyRevision, progress.savedVocabIds]);

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              German Verb Vocabulary ({VERB_CATALOG.length} Verbs)
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Search by German infinitive, English meaning, or past participle. Bookmark tricky
              verbs for targeted revision.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setOnlyRevision((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-sm font-semibold transition ${
              onlyRevision
                ? 'border-amber-400 bg-amber-50 text-amber-900'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <BookmarkCheck className="h-4 w-4 text-amber-600" />
            Revision List ({progress.savedVocabIds.length})
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search infinitive, meaning, participle…"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            aria-label="Filter vocabulary by classification"
            value={category}
            onChange={(e) => setCategory(e.target.value as 'all' | VerbCategory)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800"
          >
            <option value="all">All Classifications</option>
            <option value="regular">Regular (Weak)</option>
            <option value="stem-change">Stem-Changing</option>
            <option value="auxiliary">Auxiliary</option>
            <option value="modal">Modal</option>
            <option value="mixed">Mixed</option>
            <option value="strong">Strong</option>
            <option value="separable">Separable Prefix</option>
            <option value="inseparable">Inseparable Prefix</option>
          </select>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((verb) => {
          const isSaved = progress.savedVocabIds.includes(verb.id);
          return (
            <article
              key={verb.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-bold text-slate-900">{verb.infinitive}</h3>
                    <SpeakButton text={verb.infinitive} />
                  </div>
                  <p className="text-sm text-slate-700">{verb.english}</p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleVocabRevision(verb.id)}
                  aria-label={isSaved ? 'Remove from revision list' : 'Bookmark for revision'}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                    isSaved
                      ? 'border-amber-300 bg-amber-50 text-amber-900'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {isSaved ? (
                    <BookmarkCheck className="h-3.5 w-3.5 text-amber-600" />
                  ) : (
                    <Bookmark className="h-3.5 w-3.5" />
                  )}
                  {isSaved ? 'Saved' : 'Revise'}
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 text-xs">
                <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 font-semibold text-blue-800">
                  {verb.categoryLabel}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold text-slate-700">
                  Unit {verb.unitIntroduced}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs">
                <div>
                  <div className="text-slate-500">Present (er)</div>
                  <div className="font-bold text-slate-900">{verb.praesens.er_sie_es}</div>
                </div>
                <div>
                  <div className="text-slate-500">Past (er)</div>
                  <div className="font-bold text-slate-900">{verb.praeteritum.er_sie_es}</div>
                </div>
                <div>
                  <div className="text-slate-500">Perfekt</div>
                  <div className="font-bold text-slate-900">
                    {verb.auxiliary === 'sein' ? 'ist' : 'hat'} {verb.pastParticiple}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-xs text-slate-500 truncate">
                  {verb.examples[0]?.de || ''}
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('lab', verb.id)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800 hover:bg-blue-100"
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  Full Table
                </button>
              </div>
            </article>
          );
        })}

        {filtered.length === 0 && (
          <div className="md:col-span-2 rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            No verbs match your current search or revision filter.
          </div>
        )}
      </div>
    </div>
  );
};
