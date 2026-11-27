export type ContentSource = 'textbook' | 'supplementary';

export type TextbookCategory =
  | 'frontmatter'
  | 'part'
  | 'unit'
  | 'review'
  | 'appendix'
  | 'answers'
  | 'backmatter';

export interface TextbookChapterMeta {
  id: string;
  file: string;
  title: string;
  shortTitle: string;
  partLabel?: string;
  unitNumber?: number;
  bookPages?: string;
  category: TextbookCategory;
  exerciseCount: number;
  questionCount: number;
}

export interface KeyTerm {
  term: string;
  plainEnglish: string;
  exampleDe: string;
  exampleEn: string;
  source: ContentSource;
}

export interface GrammarExample {
  de: string;
  en: string;
  note?: string;
}

export interface CommonMistake {
  wrong: string;
  right: string;
  why: string;
}

export interface GrammarTable {
  caption: string;
  headers: string[];
  rows: string[][];
}

export interface LessonSection {
  id: string;
  title: string;
  source: ContentSource;
  whatItMeans: string;
  whyItMatters: string;
  whenUsed: string;
  rules: string[];
  examples: GrammarExample[];
  commonMistakes?: CommonMistake[];
  table?: GrammarTable;
}

export interface LearningUnit {
  id: string;
  unitNumber: number; // 0 for Basic Terminology / Stage 0
  chapterFile: string;
  partNumber: 0 | 1 | 2 | 3;
  stageLabel: string;
  cefrLevel: 'A1' | 'A1+' | 'A1–A2' | 'A2' | 'A2–B1' | 'B1';
  title: string;
  subtitle: string;
  hasFullInteractiveLesson: boolean;
  objectives: string[];
  keyTerms: KeyTerm[];
  sections: LessonSection[];
  focusVerbs: string[];
  textbookTopics: string[];
}

export type VerbCategory =
  | 'regular'
  | 'stem-change'
  | 'auxiliary'
  | 'modal'
  | 'mixed'
  | 'strong'
  | 'separable'
  | 'inseparable';

export type GrammaticalPerson = 'ich' | 'du' | 'er_sie_es' | 'wir' | 'ihr' | 'sie_Sie';

export type TenseKey =
  | 'praesens'
  | 'praeteritum'
  | 'perfekt'
  | 'plusquamperfekt'
  | 'futur1';

export type PersonForms = Record<GrammaticalPerson, string>;

export interface VerbEntry {
  id: string;
  infinitive: string;
  english: string;
  category: VerbCategory;
  categoryLabel: string;
  unitIntroduced: number;
  auxiliary: 'haben' | 'sein';
  stemChangeNote?: string;
  separablePrefix?: string;
  pastParticiple: string;
  praesens: PersonForms;
  praeteritum: PersonForms;
  imperativ?: {
    du: string;
    ihr: string;
    Sie: string;
  };
  usageNotes: string;
  examples: GrammarExample[];
}

export type ExerciseType =
  | 'multiple-choice'
  | 'fill-blank'
  | 'conjugation'
  | 'sentence-completion'
  | 'translation'
  | 'error-correction'
  | 'sentence-builder'
  | 'mixed-tense';

export interface PracticeQuestion {
  id: string;
  unitId: string;
  unitLabel: string;
  textbookRef?: string;
  source: ContentSource;
  type: ExerciseType;
  tense: string;
  prompt: string;
  cue?: string;
  beforeBlank?: string;
  afterBlank?: string;
  choices?: string[];
  wordBank?: string[];
  acceptedAnswers: string[];
  explanation: string;
  grammarTip: string;
}

export interface PracticeAttempt {
  id: string;
  timestamp: number;
  mode: 'practice' | 'conjugation-lab' | 'checkpoint';
  unitId: string;
  questionId: string;
  questionType: string;
  prompt: string;
  userAnswer: string;
  acceptedAnswers: string[];
  isCorrect: boolean;
  explanation: string;
}

export interface MistakeRecord {
  questionId: string;
  unitId: string;
  unitLabel: string;
  prompt: string;
  lastWrongAnswer: string;
  correctAnswers: string[];
  explanation: string;
  mistakeCount: number;
  lastSeen: number;
  resolved: boolean;
}

export interface ActivityEntry {
  id: string;
  timestamp: number;
  kind: 'reader' | 'lesson' | 'lab' | 'practice';
  title: string;
  detail: string;
  unitId?: string;
}

export interface UserNote {
  id: string;
  unitId: string;
  title: string;
  content: string;
  updatedAt: number;
}

export type FontPresetId = 'small' | 'default' | 'large' | 'xlarge' | 'xxlarge';
export type ThemeMode = 'light' | 'dark' | 'system';

export interface UserSettings {
  theme: ThemeMode;
  fontSizePx: number;
  lineSpacing: 'comfortable' | 'relaxed';
  speechRate: number;
  showSupplementaryBadges: boolean;
}

export interface UserProgressState {
  completedChapterIds: string[];
  completedLessonIds: string[];
  currentUnitId: string;
  lastReaderChapterId: string;
  attempts: PracticeAttempt[];
  mistakes: Record<string, MistakeRecord>;
  activities: ActivityEntry[];
  notes: UserNote[];
  savedVocabIds: string[];
}

export interface AppBackupPayload {
  version: 1;
  exportedAt: string;
  settings: UserSettings;
  progress: UserProgressState;
}
