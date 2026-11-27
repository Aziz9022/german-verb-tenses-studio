import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  ExternalLink,
  KeyRound,
  X,
} from 'lucide-react';
import {
  CHAPTER_BY_FILE,
  CHAPTER_BY_ID,
  TEXTBOOK_MANIFEST,
} from '../data/textbookManifest';
import { textbookRootFileUrl } from '../lib/assets';
import {
  loadSanitizedTextbookPage,
  lookupAnswerKeyEntry,
  type AnswerPeekResult,
} from '../lib/textbookSanitizer';
import { useProgress } from '../context/ProgressContext';
import { SpeakButton } from '../components/common/SpeakButton';

interface TextbookReaderPageProps {
  chapterId?: string;
  onSelectChapter: (chapterId: string) => void;
}

let scopedCssLoaded = false;

async function ensureScopedTextbookCss(): Promise<void> {
  if (scopedCssLoaded) return;
  try {
    const res = await fetch(textbookRootFileUrl('stylesheet.css'));
    if (!res.ok) return;
    const rawCss = await res.text();
    // Scope every CSS rule to .textbook-reader-surface so Tailwind layout outside is unaffected
    const scoped = rawCss.replace(/([^{}]+)\{/g, (_match, selectorGroup: string) => {
      const prefixed = selectorGroup
        .split(',')
        .map((sel) => `.textbook-reader-surface ${sel.trim()}`)
        .join(', ');
      return `${prefixed} {`;
    });
    const styleEl = document.createElement('style');
    styleEl.id = 'textbook-scoped-css';
    styleEl.textContent = scoped;
    document.head.appendChild(styleEl);
    scopedCssLoaded = true;
  } catch {
    // Non-fatal fallback
  }
}

export const TextbookReaderPage: React.FC<TextbookReaderPageProps> = ({
  chapterId,
  onSelectChapter,
}) => {
  const { progress, toggleChapterCompleted, markChapterVisited } = useProgress();
  const activeChapter =
    CHAPTER_BY_ID.get(chapterId || progress.lastReaderChapterId) ||
    CHAPTER_BY_ID.get('ch00_fm05_basic') ||
    TEXTBOOK_MANIFEST[0];

  const activeIndex = TEXTBOOK_MANIFEST.findIndex((c) => c.id === activeChapter.id);
  const prevChapter = activeIndex > 0 ? TEXTBOOK_MANIFEST[activeIndex - 1] : null;
  const nextChapter =
    activeIndex >= 0 && activeIndex < TEXTBOOK_MANIFEST.length - 1
      ? TEXTBOOK_MANIFEST[activeIndex + 1]
      : null;

  const [html, setHtml] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingHash, setPendingHash] = useState<string | null>(null);
  const [answerPeek, setAnswerPeek] = useState<AnswerPeekResult | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    ensureScopedTextbookCss();
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setAnswerPeek(null);

    loadSanitizedTextbookPage(activeChapter.file)
      .then((res) => {
        if (cancelled) return;
        setHtml(res.html);
        setLoading(false);
        markChapterVisited(activeChapter.id, activeChapter.shortTitle);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Failed to load textbook chapter.');
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeChapter.file, activeChapter.id, activeChapter.shortTitle]);

  useEffect(() => {
    if (!loading && pendingHash && contentRef.current) {
      const target = contentRef.current.querySelector(`#${CSS.escape(pendingHash)}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const parent = target.closest('p, h2, h3, h4, h5') || target;
        parent.classList.add('reader-anchor-highlight');
        setTimeout(() => parent.classList.remove('reader-anchor-highlight'), 2500);
      }
      setPendingHash(null);
    }
  }, [loading, pendingHash, html]);

  const handleContentClick = async (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    const anchor = target?.closest('a[data-reader-file]') as HTMLAnchorElement | null;
    if (!anchor) return;

    e.preventDefault();
    const targetFile = anchor.getAttribute('data-reader-file') || '';
    const targetHash = anchor.getAttribute('data-reader-hash') || '';

    // If the user clicked an exercise item number linking to ch29_answer.html / ch29_answera.html,
    // display an inline Answer Peek drawer without losing their place in the chapter!
    if (targetFile.startsWith('ch29_answer') && targetHash && targetHash !== 'ch29_answer') {
      const peek = await lookupAnswerKeyEntry(targetFile, targetHash);
      if (peek) {
        setAnswerPeek(peek);
        return;
      }
    }

    const dest = CHAPTER_BY_FILE.get(targetFile);
    if (dest) {
      if (targetHash) setPendingHash(targetHash);
      if (dest.id === activeChapter.id && targetHash && contentRef.current) {
        const el = contentRef.current.querySelector(`#${CSS.escape(targetHash)}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        onSelectChapter(dest.id);
      }
    }
  };

  const isCompleted = progress.completedChapterIds.includes(activeChapter.id);

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex-1 min-w-0">
            <label
              htmlFor="chapter-select"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-1"
            >
              Textbook Chapter / Resource
            </label>
            <select
              id="chapter-select"
              value={activeChapter.id}
              onChange={(e) => onSelectChapter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-medium text-slate-900 dark:text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {TEXTBOOK_MANIFEST.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {progress.completedChapterIds.includes(ch.id) ? '✓ ' : ''}
                  {ch.title}
                  {ch.bookPages ? ` (pp. ${ch.bookPages})` : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => toggleChapterCompleted(activeChapter.id, activeChapter.shortTitle)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold transition ${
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
              {isCompleted ? 'Completed' : 'Mark Completed'}
            </button>

            <button
              type="button"
              disabled={!prevChapter}
              onClick={() => prevChapter && onSelectChapter(prevChapter.id)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </button>

            <button
              type="button"
              disabled={!nextChapter}
              onClick={() => nextChapter && onSelectChapter(nextChapter.id)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Quick Shortcuts to Appendices & Answer Keys */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 dark:border-slate-800 pt-2.5 text-xs">
          <span className="font-semibold text-slate-500 dark:text-slate-400 mr-1">Quick Reference:</span>
          {[
            { id: 'ch00_fm03_toc', label: 'Contents' },
            { id: 'ch00_fm05_basic', label: 'Basic Terms' },
            { id: 'ch26_app_a', label: 'Appendix A (Verb Summary)' },
            { id: 'ch27_app_b', label: 'Appendix B (Principal Parts)' },
            { id: 'ch28_app_c', label: 'Appendix C (Prepositions)' },
            { id: 'ch29_answer', label: 'Answers (1–17)' },
            { id: 'ch29_answera', label: 'Answers (18–Review)' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectChapter(item.id)}
              className={`rounded-md border px-2.5 py-1 font-medium transition ${
                activeChapter.id === item.id
                  ? 'border-blue-600 bg-blue-600 text-white'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Inline Answer Peek Floating Card (never occluded by sticky top header) */}
      {answerPeek && (
        <div
          className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-2xl rounded-xl border-2 border-blue-500 bg-blue-50 dark:bg-slate-900 p-4 shadow-2xl lg:left-[288px]"
          role="region"
          aria-label="Answer Key Peek"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-blue-800 dark:text-blue-300">
                <KeyRound className="h-3.5 w-3.5" />
                <span>
                  Answer Key · {answerPeek.unitLabel} · Exercise {answerPeek.exerciseLabel} #
                  {answerPeek.itemNumber}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-base font-bold text-slate-900 dark:text-slate-100">{answerPeek.answerText}</p>
                <SpeakButton text={answerPeek.answerText} label="Listen" />
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const dest = CHAPTER_BY_FILE.get(answerPeek.file);
                  if (dest) {
                    setPendingHash(answerPeek.anchorId);
                    onSelectChapter(dest.id);
                  }
                }}
                className="inline-flex items-center gap-1 rounded-md border border-blue-300 dark:border-blue-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-semibold text-blue-800 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/70"
              >
                Open in Key
                <ExternalLink className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={() => setAnswerPeek(null)}
                aria-label="Close answer peek"
                className="rounded-md p-1 text-slate-500 dark:text-slate-400 hover:bg-blue-100 dark:hover:bg-blue-900/70 hover:text-slate-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tip for Exercise Number Links */}
      {activeChapter.exerciseCount > 0 && (
        <div className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 text-xs text-slate-600 dark:text-slate-400">
          <BookOpen className="h-4 w-4 shrink-0 text-blue-600" />
          <span>
            Tip: Click any highlighted question number (like <strong>1.</strong>,{' '}
            <strong>2.</strong>) inside this chapter to peek at its textbook Answer Key entry
            without losing your place.
          </span>
        </div>
      )}

      {/* Original Textbook HTML Surface */}
      <article className="textbook-reader-surface rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-sm sm:p-8">
        {loading && (
          <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
            Loading original textbook chapter…
          </div>
        )}
        {error && (
          <div className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/50 p-4 text-sm text-red-800 dark:text-red-300">
            {error}
          </div>
        )}
        {!loading && !error && (
          <div
            ref={contentRef}
            onClick={handleContentClick}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        )}
      </article>

      {/* Bottom Prev/Next Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm">
        <button
          type="button"
          disabled={!prevChapter}
          onClick={() => {
            if (prevChapter) {
              onSelectChapter(prevChapter.id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-sm font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
        >
          <ChevronLeft className="h-4 w-4" />
          {prevChapter ? prevChapter.shortTitle : 'Start of Book'}
        </button>

        <button
          type="button"
          disabled={!nextChapter}
          onClick={() => {
            if (nextChapter) {
              onSelectChapter(nextChapter.id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-40"
        >
          {nextChapter ? nextChapter.shortTitle : 'End of Book'}
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
