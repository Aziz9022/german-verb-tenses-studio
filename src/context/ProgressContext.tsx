import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEFAULT_PROGRESS, loadProgress, saveProgress } from '../lib/db';
import type { ActivityEntry, PracticeAttempt, UserNote, UserProgressState } from '../types';

interface ProgressContextValue {
  progress: UserProgressState;
  isLoaded: boolean;
  toggleChapterCompleted: (chapterId: string, title?: string) => void;
  markChapterVisited: (chapterId: string, title: string) => void;
  toggleLessonCompleted: (unitId: string, title: string) => void;
  setCurrentUnit: (unitId: string) => void;
  recordAttempt: (attempt: Omit<PracticeAttempt, 'id' | 'timestamp'>, unitLabel: string) => void;
  resolveMistake: (questionId: string) => void;
  addOrUpdateNote: (unitId: string, title: string, content: string, existingId?: string) => void;
  deleteNote: (noteId: string) => void;
  toggleVocabRevision: (verbId: string) => void;
  replaceAllProgress: (next: UserProgressState) => void;
  resetProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function appendActivity(list: ActivityEntry[], entry: Omit<ActivityEntry, 'id' | 'timestamp'>): ActivityEntry[] {
  const next: ActivityEntry = {
    id: makeId('act'),
    timestamp: Date.now(),
    ...entry,
  };
  return [next, ...list].slice(0, 40);
}

export const ProgressProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [progress, setProgress] = useState<UserProgressState>(DEFAULT_PROGRESS);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    loadProgress().then((loaded) => {
      if (!active) return;
      setProgress(loaded);
      setIsLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isLoaded) {
      saveProgress(progress);
    }
  }, [progress, isLoaded]);

  const toggleChapterCompleted = (chapterId: string, title?: string) => {
    setProgress((prev) => {
      const exists = prev.completedChapterIds.includes(chapterId);
      const completedChapterIds = exists
        ? prev.completedChapterIds.filter((id) => id !== chapterId)
        : [...prev.completedChapterIds, chapterId];
      const activities = exists
        ? prev.activities
        : appendActivity(prev.activities, {
            kind: 'reader',
            title: `Completed chapter: ${title || chapterId}`,
            detail: 'Marked complete in Textbook Reader',
          });
      return { ...prev, completedChapterIds, activities };
    });
  };

  const markChapterVisited = (chapterId: string, title: string) => {
    setProgress((prev) => {
      if (prev.lastReaderChapterId === chapterId) return prev;
      return {
        ...prev,
        lastReaderChapterId: chapterId,
        activities: appendActivity(prev.activities, {
          kind: 'reader',
          title: `Read ${title}`,
          detail: 'Opened in Textbook Reader',
        }),
      };
    });
  };

  const toggleLessonCompleted = (unitId: string, title: string) => {
    setProgress((prev) => {
      const exists = prev.completedLessonIds.includes(unitId);
      const completedLessonIds = exists
        ? prev.completedLessonIds.filter((id) => id !== unitId)
        : [...prev.completedLessonIds, unitId];
      const activities = exists
        ? prev.activities
        : appendActivity(prev.activities, {
            kind: 'lesson',
            title: `Completed lesson: ${title}`,
            detail: 'Marked complete in Structured Learning Path',
            unitId,
          });
      return { ...prev, completedLessonIds, activities };
    });
  };

  const setCurrentUnit = (unitId: string) => {
    setProgress((prev) => ({ ...prev, currentUnitId: unitId }));
  };

  const recordAttempt = (attempt: Omit<PracticeAttempt, 'id' | 'timestamp'>, unitLabel: string) => {
    setProgress((prev) => {
      const fullAttempt: PracticeAttempt = {
        ...attempt,
        id: makeId('att'),
        timestamp: Date.now(),
      };
      const attempts = [fullAttempt, ...prev.attempts].slice(0, 500);
      const mistakes = { ...prev.mistakes };

      if (!attempt.isCorrect) {
        const existing = mistakes[attempt.questionId];
        mistakes[attempt.questionId] = {
          questionId: attempt.questionId,
          unitId: attempt.unitId,
          unitLabel,
          prompt: attempt.prompt,
          lastWrongAnswer: attempt.userAnswer,
          correctAnswers: attempt.acceptedAnswers,
          explanation: attempt.explanation,
          mistakeCount: existing ? existing.mistakeCount + 1 : 1,
          lastSeen: Date.now(),
          resolved: false,
        };
      } else if (mistakes[attempt.questionId]) {
        mistakes[attempt.questionId] = {
          ...mistakes[attempt.questionId],
          resolved: true,
          lastSeen: Date.now(),
        };
      }

      const activities = appendActivity(prev.activities, {
        kind: attempt.mode === 'conjugation-lab' ? 'lab' : 'practice',
        title: attempt.isCorrect ? `Correct in ${unitLabel}` : `Needs review in ${unitLabel}`,
        detail: `${attempt.prompt} → "${attempt.userAnswer}"`,
        unitId: attempt.unitId,
      });

      return {
        ...prev,
        attempts,
        mistakes,
        activities,
      };
    });
  };

  const resolveMistake = (questionId: string) => {
    setProgress((prev) => {
      const target = prev.mistakes[questionId];
      if (!target) return prev;
      return {
        ...prev,
        mistakes: {
          ...prev.mistakes,
          [questionId]: { ...target, resolved: true },
        },
      };
    });
  };

  const addOrUpdateNote = (unitId: string, title: string, content: string, existingId?: string) => {
    setProgress((prev) => {
      if (existingId) {
        return {
          ...prev,
          notes: prev.notes.map((n) =>
            n.id === existingId ? { ...n, unitId, title, content, updatedAt: Date.now() } : n,
          ),
        };
      }
      const nextNote: UserNote = {
        id: makeId('note'),
        unitId,
        title,
        content,
        updatedAt: Date.now(),
      };
      return {
        ...prev,
        notes: [nextNote, ...prev.notes],
      };
    });
  };

  const deleteNote = (noteId: string) => {
    setProgress((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== noteId),
    }));
  };

  const toggleVocabRevision = (verbId: string) => {
    setProgress((prev) => {
      const exists = prev.savedVocabIds.includes(verbId);
      const savedVocabIds = exists
        ? prev.savedVocabIds.filter((id) => id !== verbId)
        : [...prev.savedVocabIds, verbId];
      return { ...prev, savedVocabIds };
    });
  };

  const replaceAllProgress = (next: UserProgressState) => {
    setProgress(next);
  };

  const resetProgress = () => {
    setProgress({ ...DEFAULT_PROGRESS });
  };

  return (
    <ProgressContext.Provider
      value={{
        progress,
        isLoaded,
        toggleChapterCompleted,
        markChapterVisited,
        toggleLessonCompleted,
        setCurrentUnit,
        recordAttempt,
        resolveMistake,
        addOrUpdateNote,
        deleteNote,
        toggleVocabRevision,
        replaceAllProgress,
        resetProgress,
      }}
    >
      {children}
    </ProgressContext.Provider>
  );
};

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
