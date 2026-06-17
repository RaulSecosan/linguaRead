import axios from 'axios';
import type {
  Book,
  Bookmark,
  VocabularyEntry,
  TranslationResult,
  Stats,
  DifficultyAnalysis,
  CoachAdvice,
  FlashcardDeck,
  AiProvider,
} from '../types';

const api = axios.create({ baseURL: '/api' });

export const booksApi = {
  list: () => api.get<Book[]>('/books').then((r) => r.data),
  get: (id: string) => api.get<Book>(`/books/${id}`).then((r) => r.data),
  upload: (formData: FormData) => api.post<Book>('/books/upload', formData).then((r) => r.data),
  delete: (id: string) => api.delete(`/books/${id}`),
  updateProgress: (id: string, position: string, progress_percent: number) =>
    api.put(`/books/${id}/progress`, { position, progress_percent }).then((r) => r.data),
  getText: (id: string) => api.get<{ text: string }>(`/books/${id}/text`).then((r) => r.data),
  getFileUrl: (id: string) => `/api/books/${id}/file`,
  getCoverUrl: (id: string) => `/api/books/${id}/cover`,
  analyze: (id: string, provider: AiProvider) =>
    api.post<DifficultyAnalysis>(`/books/${id}/analyze`, { provider }).then((r) => r.data),
  bookmarks: {
    list: (bookId: string) => api.get<Bookmark[]>(`/books/${bookId}/bookmarks`).then((r) => r.data),
    create: (bookId: string, position: string, label?: string) =>
      api.post<Bookmark>(`/books/${bookId}/bookmarks`, { position, label }).then((r) => r.data),
    delete: (bookId: string, bookmarkId: string) =>
      api.delete(`/books/${bookId}/bookmarks/${bookmarkId}`),
  },
};

export const vocabularyApi = {
  list: (params?: { bookId?: string; search?: string; learned?: boolean }) =>
    api.get<VocabularyEntry[]>('/vocabulary', { params }).then((r) => r.data),
  byBook: (bookId: string) => api.get<VocabularyEntry[]>(`/vocabulary/by-book/${bookId}`).then((r) => r.data),
  words: (bookId: string) => api.get<string[]>(`/vocabulary/words/${bookId}`).then((r) => r.data),
  save: (entry: {
    book_id: string;
    word: string;
    translation: string;
    context_sentence: string;
    context_translation: string;
  }) => api.post<VocabularyEntry>('/vocabulary', entry).then((r) => r.data),
  markLearned: (id: string, learned: boolean) =>
    api.patch<VocabularyEntry>(`/vocabulary/${id}/learned`, { learned }).then((r) => r.data),
  delete: (id: string) => api.delete(`/vocabulary/${id}`),
  exportCsv: (params?: { bookId?: string; fromDate?: string }) =>
    api.get('/vocabulary/export/csv', { params, responseType: 'blob' }).then((r) => r.data),
};

export const aiApi = {
  providers: () =>
    api.get<{ providers: { id: AiProvider; name: string; available: boolean }[]; default: AiProvider }>(
      '/ai/providers'
    ).then((r) => r.data),
  translate: (word: string, sentence: string, bookId: string, provider: AiProvider) =>
    api.post<TranslationResult>('/ai/translate', { word, sentence, bookId, provider }).then((r) => r.data),
  summarize: (text: string, bookId: string, provider: AiProvider) =>
    api.post<{ summary: string; mainIdeas: string[] }>('/ai/summarize', { text, bookId, provider }).then((r) => r.data),
  coach: (bookId: string | null, provider: AiProvider) =>
    api.post<CoachAdvice>('/ai/coach', { bookId, provider }).then((r) => r.data),
};

export const statsApi = {
  get: () => api.get<Stats>('/stats').then((r) => r.data),
  logSession: (book_id: string, duration_seconds: number, pages_read: number) =>
    api.post('/stats/session', { book_id, duration_seconds, pages_read }),
};

export const learningApi = {
  flashcards: (bookId?: string, offset = 0, limit = 20) =>
    api
      .get<FlashcardDeck>('/learning/flashcards', { params: { bookId, offset, limit } })
      .then((r) => r.data),
  progress: (bookId?: string) =>
    api.get<{ learned: number; total: number; percent: number }>('/learning/progress', { params: { bookId } }).then((r) => r.data),
};

export default api;
