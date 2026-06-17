import { Router } from 'express';
import db from '../db/database.js';
import {
  translateWordInContext,
  summarizeChapter,
  getReadingCoachAdvice,
  checkOllamaAvailable,
} from '../services/aiService.js';
import { findSentenceContaining } from '../services/textExtractor.js';
import type { AiProvider } from '../types/index.js';
import { extractTextFromFile } from '../services/textExtractor.js';

const router = Router();

router.get('/providers', async (_req, res) => {
  const ollamaAvailable = await checkOllamaAvailable();
  res.json({
    providers: [
      { id: 'openai', name: 'GPT (OpenAI)', available: !!process.env.OPENAI_API_KEY },
      { id: 'ollama', name: 'Local AI — Mistral 7B', available: ollamaAvailable },
    ],
    default: (process.env.DEFAULT_AI_PROVIDER as AiProvider) || 'openai',
  });
});

router.post('/translate', async (req, res) => {
  const { word, sentence, bookId, provider = 'openai' } = req.body;
  if (!word) return res.status(400).json({ error: 'Word required' });

  let contextSentence = sentence;
  if (!contextSentence && bookId) {
    const book = db.prepare('SELECT file_path, format FROM books WHERE id = ?').get(bookId) as {
      file_path: string;
      format: string;
    } | undefined;
    if (book) {
      const { text } = await extractTextFromFile(book.file_path, book.format);
      contextSentence = findSentenceContaining(text, word);
    }
  }

  contextSentence = contextSentence || `The word "${word}" appears in the text.`;
  const result = await translateWordInContext(word, contextSentence, provider as AiProvider);
  res.json(result);
});

router.post('/summarize', async (req, res) => {
  const { text, bookId, provider = 'openai' } = req.body;
  let chapterText = text;

  if (!chapterText && bookId) {
    const book = db.prepare('SELECT file_path, format FROM books WHERE id = ?').get(bookId) as {
      file_path: string;
      format: string;
    } | undefined;
    if (book) {
      const extracted = await extractTextFromFile(book.file_path, book.format);
      chapterText = extracted.text.slice(0, 10000);
    }
  }

  if (!chapterText) return res.status(400).json({ error: 'Text required' });
  const summary = await summarizeChapter(chapterText, provider as AiProvider);
  res.json(summary);
});

router.post('/coach', async (req, res) => {
  const { bookId, provider = 'openai' } = req.body;
  const words = db
    .prepare('SELECT word FROM vocabulary WHERE book_id = ? OR ? IS NULL LIMIT 100')
    .all(bookId || null, bookId || null) as { word: string }[];

  const progress = bookId
    ? (db.prepare('SELECT progress_percent FROM reading_progress WHERE book_id = ?').get(bookId) as {
        progress_percent: number;
      } | null)
    : null;

  const avgProgress = progress?.progress_percent ?? 0;
  const advice = await getReadingCoachAdvice(
    words.map((w) => w.word),
    avgProgress,
    provider as AiProvider
  );
  res.json(advice);
});

export default router;
