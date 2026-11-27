import React, { useState } from 'react';
import { ArrowLeftRight, FlaskConical, Layers } from 'lucide-react';
import { TENSE_COMPARISONS, VERB_CLASSIFICATIONS } from '../data/grammarReference';
import { SourceBadge } from '../components/common/SourceBadge';
import { SpeakButton } from '../components/common/SpeakButton';
import { useSettings } from '../context/SettingsContext';
import type { AppRoute } from '../components/layout/AppShell';

interface GrammarGuidePageProps {
  onNavigate: (route: AppRoute, param?: string) => void;
}

export const GrammarGuidePage: React.FC<GrammarGuidePageProps> = ({ onNavigate }) => {
  const { settings } = useSettings();
  const [tab, setTab] = useState<'tenses' | 'classes'>('tenses');

  return (
    <div className="space-y-5">
      {/* Header & Tabs */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
              Tense Comparison &amp; Verb Classification
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Compare how German tenses differ in formation and usage, and see how verbs group
              into predictable patterns.
            </p>
          </div>
          <div className="flex rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800 p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => setTab('tenses')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-sm font-semibold transition ${
                tab === 'tenses' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <ArrowLeftRight className="h-4 w-4 text-blue-600" />
              Tense Comparison
            </button>
            <button
              type="button"
              onClick={() => setTab('classes')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-sm font-semibold transition ${
                tab === 'classes' ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm' : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              <Layers className="h-4 w-4 text-emerald-600" />
              Verb Classification
            </button>
          </div>
        </div>
      </section>

      {/* Tab 1: Tense Comparison */}
      {tab === 'tenses' && (
        <div className="space-y-5">
          {TENSE_COMPARISONS.map((item) => (
            <section
              key={item.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <span className="text-xs font-semibold text-blue-700 dark:text-blue-400">{item.unitRef}</span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{item.title}</h3>
                </div>
                {settings.showSupplementaryBadges && <SourceBadge source={item.source} />}
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {[item.left, item.right].map((side, idx) => (
                  <div
                    key={side.name}
                    className={`rounded-xl border p-4 space-y-2.5 ${
                      idx === 0
                        ? 'border-blue-200 dark:border-blue-800 bg-blue-50/40 dark:bg-blue-950/30'
                        : 'border-emerald-200 dark:border-emerald-800 bg-emerald-50/40 dark:bg-emerald-950/30'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        {side.germanName}
                      </div>
                      <div className="text-base font-bold text-slate-900 dark:text-slate-100">{side.name}</div>
                    </div>
                    <div className="text-sm text-slate-700 dark:text-slate-300">
                      <strong>Formation:</strong> {side.formation}
                    </div>
                    <div className="text-sm text-slate-700 dark:text-slate-300">
                      <strong>When used:</strong> {side.whenUsed}
                    </div>
                    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-slate-100">{side.exampleDe}</span>
                        <SpeakButton text={side.exampleDe} label="Listen" />
                      </div>
                      <div className="mt-1 text-xs text-slate-600 dark:text-slate-400 italic">{side.exampleEn}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 px-4 py-3 text-sm text-slate-800 dark:text-slate-200">
                <strong>Key Difference:</strong> {item.keyDifference}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Tab 2: Verb Classification */}
      {tab === 'classes' && (
        <div className="space-y-5">
          {VERB_CLASSIFICATIONS.map((cls) => (
            <section
              key={cls.category}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <span className="text-xs font-semibold text-blue-700 dark:text-blue-400">{cls.unitRef}</span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">{cls.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('lab', cls.examples[0]?.infinitive)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 px-3 py-1.5 text-xs font-semibold text-blue-800 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/70"
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  Practice in Lab
                </button>
              </div>

              <p className="text-sm text-slate-700 dark:text-slate-300">{cls.summary}</p>

              <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                {cls.howToSpotIt.map((rule, idx) => (
                  <li key={idx}>{rule}</li>
                ))}
              </ul>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70">
                      <th className="px-3 py-2 font-bold text-slate-900 dark:text-slate-100">Infinitive</th>
                      <th className="px-3 py-2 font-bold text-slate-900 dark:text-slate-100">Present (er/sie)</th>
                      <th className="px-3 py-2 font-bold text-slate-900 dark:text-slate-100">Simple Past</th>
                      <th className="px-3 py-2 font-bold text-slate-900 dark:text-slate-100">Perfekt Participle</th>
                      <th className="px-3 py-2 font-bold text-slate-900 dark:text-slate-100">English</th>
                      <th className="px-3 py-2 font-bold text-slate-900 dark:text-slate-100 text-right">Audio</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {cls.examples.map((ex) => (
                      <tr key={ex.infinitive} className="hover:bg-slate-50 dark:hover:bg-slate-800">
                        <td className="px-3 py-2 font-bold text-blue-800 dark:text-blue-300">{ex.infinitive}</td>
                        <td className="px-3 py-2 text-slate-800 dark:text-slate-200">{ex.presentEr}</td>
                        <td className="px-3 py-2 text-slate-800 dark:text-slate-200">{ex.pastEr}</td>
                        <td className="px-3 py-2 text-slate-800 dark:text-slate-200">{ex.participle}</td>
                        <td className="px-3 py-2 text-slate-600 dark:text-slate-400 italic">{ex.english}</td>
                        <td className="px-3 py-2 text-right">
                          <SpeakButton text={ex.infinitive} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};
