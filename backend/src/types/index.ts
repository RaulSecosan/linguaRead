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
}

export interface ReadingSession {
  id: string;
  book_id: string;
  duration_seconds: number;
  pages_read: number;
  started_at: string;
}
