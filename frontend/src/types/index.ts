export type BookFormat = 'pdf' | 'epub' | 'txt';
export type AiProvider = 'openai' | 'ollama';
export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface Book {
  id: string;
  title: string;
  author: string | null;
  format: BookFormat;
  file_path: string;
  cover_path: string | null;
  total_pages: number;
  difficulty_level: CefrLevel | null;
  reading_time_minutes: number | null;
  created_at: string;
  updated_at: string;
  progress?: ReadingProgress | null;
  vocabularyCount?: number;
  progress_percent?: number;
}

export interface ReadingProgress {
  id: string;
  book_id: string;
  position: string;
  progress_percent: number;
  last_read_at: string;
}

export interface Bookmark {
  id: string;
  book_id: string;
  position: string;
  label: string | null;
  created_at: string;
}

export interface VocabularyEntry {
  id: string;
  book_id: string;
  word: string;
  translation: string;
  context_sentence: string;
  context_translation: string;
  learned: number;
  review_count: number;
  created_at: string;
  book_title?: string;
}

export interface TranslationResult {
  word: string;
  translation: string;
  contextSentence: string;
  contextTranslation: string;
  pronunciationHint: string;
}

export interface ReaderSettings {
  theme: 'light' | 'dark';
  fontSize: number;
  fontFamily: string;
  pageWidth: number;
  aiProvider: AiProvider;
}

export interface Stats {
  booksRead: number;
  booksInProgress: number;
  totalPages: number;
  pagesRead: number;
  vocabularySaved: number;
  vocabularyLearned: number;
  readingTimeMinutes: number;
  recentBooks: Book[];
  vocabularyByBook: { title: string; count: number }[];
}

export interface DifficultyAnalysis {
  level: CefrLevel;
  readingTimeMinutes: number;
  difficultWords: string[];
  vocabularyDensity: number;
  wordCount: number;
}

export interface CoachAdvice {
  insights: string[];
  recommendations: string[];
  dailyTarget: number;
}

export interface FlashcardDeck {
  cards: VocabularyEntry[];
  total: number;
  offset: number;
  limit: number;
  hasMore: boolean;
}
