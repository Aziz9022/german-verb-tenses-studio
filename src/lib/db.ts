import { openDB, type IDBPDatabase } from 'idb';
import type { AppBackupPayload, UserProgressState, UserSettings } from '../types';

const DB_NAME = 'deutschverb-studio-db';
const DB_VERSION = 1;
const STORE_NAME = 'app_state';
const SETTINGS_KEY = 'user_settings';
const PROGRESS_KEY = 'user_progress';

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'light',
  fontSizePx: 16,
  lineSpacing: 'comfortable',
  speechRate: 0.9,
  showSupplementaryBadges: true,
};

export const DEFAULT_PROGRESS: UserProgressState = {
  completedChapterIds: [],
  completedLessonIds: [],
  currentUnitId: 'unit-0',
  lastReaderChapterId: 'ch00_fm05_basic',
  attempts: [],
  mistakes: {},
  activities: [],
  notes: [],
  savedVocabIds: [],
};

let dbPromise: Promise<IDBPDatabase> | null = null;

function getDb(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      },
    });
  }
  return dbPromise;
}

export async function loadSettings(): Promise<UserSettings> {
  try {
    const db = await getDb();
    const stored = await db.get(STORE_NAME, SETTINGS_KEY);
    if (stored && typeof stored === 'object') {
      return { ...DEFAULT_SETTINGS, ...stored };
    }
  } catch {
    // Fallback to localStorage if IndexedDB is blocked in private mode
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
    } catch {
      // Ignore storage error
    }
  }
  return { ...DEFAULT_SETTINGS };
}

export async function saveSettings(settings: UserSettings): Promise<void> {
  try {
    const db = await getDb();
    await db.put(STORE_NAME, settings, SETTINGS_KEY);
  } catch {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage error
    }
  }
}

export async function loadProgress(): Promise<UserProgressState> {
  try {
    const db = await getDb();
    const stored = await db.get(STORE_NAME, PROGRESS_KEY);
    if (stored && typeof stored === 'object') {
      return {
        ...DEFAULT_PROGRESS,
        ...stored,
        completedChapterIds: Array.isArray(stored.completedChapterIds) ? stored.completedChapterIds : [],
        completedLessonIds: Array.isArray(stored.completedLessonIds) ? stored.completedLessonIds : [],
        attempts: Array.isArray(stored.attempts) ? stored.attempts : [],
        mistakes: stored.mistakes && typeof stored.mistakes === 'object' ? stored.mistakes : {},
        activities: Array.isArray(stored.activities) ? stored.activities : [],
        notes: Array.isArray(stored.notes) ? stored.notes : [],
        savedVocabIds: Array.isArray(stored.savedVocabIds) ? stored.savedVocabIds : [],
      };
    }
  } catch {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      if (raw) return { ...DEFAULT_PROGRESS, ...JSON.parse(raw) };
    } catch {
      // Ignore storage error
    }
  }
  return { ...DEFAULT_PROGRESS };
}

export async function saveProgress(progress: UserProgressState): Promise<void> {
  try {
    const db = await getDb();
    await db.put(STORE_NAME, progress, PROGRESS_KEY);
  } catch {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage error
    }
  }
}

export function buildBackupPayload(settings: UserSettings, progress: UserProgressState): AppBackupPayload {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings,
    progress,
  };
}

export function parseBackupPayload(rawJson: string): AppBackupPayload {
  const parsed = JSON.parse(rawJson) as Partial<AppBackupPayload>;
  if (!parsed || parsed.version !== 1 || !parsed.settings || !parsed.progress) {
    throw new Error('Invalid backup file format. Expected a DeutschVerb Studio v1 backup.');
  }
  return {
    version: 1,
    exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
    settings: { ...DEFAULT_SETTINGS, ...parsed.settings },
    progress: {
      ...DEFAULT_PROGRESS,
      ...parsed.progress,
      completedChapterIds: Array.isArray(parsed.progress.completedChapterIds) ? parsed.progress.completedChapterIds : [],
      completedLessonIds: Array.isArray(parsed.progress.completedLessonIds) ? parsed.progress.completedLessonIds : [],
      attempts: Array.isArray(parsed.progress.attempts) ? parsed.progress.attempts : [],
      mistakes: parsed.progress.mistakes && typeof parsed.progress.mistakes === 'object' ? parsed.progress.mistakes : {},
      activities: Array.isArray(parsed.progress.activities) ? parsed.progress.activities : [],
      notes: Array.isArray(parsed.progress.notes) ? parsed.progress.notes : [],
      savedVocabIds: Array.isArray(parsed.progress.savedVocabIds)
        ? parsed.progress.savedVocabIds
        : [],
    },
  };
}

export async function clearAllStoredData(): Promise<void> {
  try {
    const db = await getDb();
    await db.delete(STORE_NAME, SETTINGS_KEY);
    await db.delete(STORE_NAME, PROGRESS_KEY);
  } catch {
    // Ignore
  }
  try {
    localStorage.removeItem(SETTINGS_KEY);
    localStorage.removeItem(PROGRESS_KEY);
  } catch {
    // Ignore
  }
}
