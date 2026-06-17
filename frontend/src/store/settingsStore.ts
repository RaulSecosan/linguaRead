import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ReaderSettings, AiProvider } from '../types';

interface SettingsStore extends ReaderSettings {
  setTheme: (theme: 'light' | 'dark') => void;
  setFontSize: (size: number) => void;
  setFontFamily: (font: string) => void;
  setPageWidth: (width: number) => void;
  setAiProvider: (provider: AiProvider) => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      theme: 'light',
      fontSize: 18,
      fontFamily: 'Literata',
      pageWidth: 720,
      aiProvider: 'openai',
      setTheme: (theme) => set({ theme }),
      setFontSize: (fontSize) => set({ fontSize }),
      setFontFamily: (fontFamily) => set({ fontFamily }),
      setPageWidth: (pageWidth) => set({ pageWidth }),
      setAiProvider: (aiProvider) => set({ aiProvider }),
    }),
    { name: 'linguaread-settings' }
  )
);

interface VocabularyHighlightStore {
  savedWords: Record<string, string[]>;
  setWordsForBook: (bookId: string, words: string[]) => void;
  addWord: (bookId: string, word: string) => void;
}

export const useHighlightStore = create<VocabularyHighlightStore>((set) => ({
  savedWords: {},
  setWordsForBook: (bookId, words) =>
    set((s) => ({ savedWords: { ...s.savedWords, [bookId]: words } })),
  addWord: (bookId, word) =>
    set((s) => {
      const existing = s.savedWords[bookId] || [];
      if (existing.some((w) => w.toLowerCase() === word.toLowerCase())) return s;
      return { savedWords: { ...s.savedWords, [bookId]: [...existing, word] } };
    }),
}));
