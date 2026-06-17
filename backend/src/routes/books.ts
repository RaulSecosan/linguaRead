import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs/promises';
import db from '../db/database.js';
import { uploadBook, getFormatFromFile } from '../middleware/upload.js';
import { extractTextFromFile } from '../services/textExtractor.js';
import { analyzeDifficulty } from '../services/aiService.js';
import type { AiProvider } from '../types/index.js';

const router = Router();
const bookTexts = new Map<string, string>();

async function loadBookText(bookId: string, filePath: string, format: string) {
  const { text } = await extractTextFromFile(filePath, format);
  if (text) bookTexts.set(bookId, text);
  return text;
}

router.get('/', (_req, res) => {
  const books = db.prepare('SELECT * FROM books ORDER BY updated_at DESC').all();
  const withProgress = (books as Record<string, unknown>[]).map((book) => {
    const progress = db.prepare('SELECT * FROM reading_progress WHERE book_id = ?').get(book.id as string);
    const vocabCount = db
      .prepare('SELECT COUNT(*) as count FROM vocabulary WHERE book_id = ?')
      .get(book.id as string) as { count: number };
    return { ...book, progress: progress || null, vocabularyCount: vocabCount.count };
  });
  res.json(withProgress);
});

router.get('/:id', (req, res) => {
  const book = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id);
  if (!book) return res.status(404).json({ error: 'Book not found' });
  const progress = db.prepare('SELECT * FROM reading_progress WHERE book_id = ?').get(req.params.id);
  res.json({ ...book, progress });
});

router.get('/:id/file', (req, res) => {
  const book = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id) as { file_path: string; format: string } | undefined;
  if (!book) return res.status(404).json({ error: 'Book not found' });
  res.sendFile(path.resolve(book.file_path));
});

router.get('/:id/cover', (req, res) => {
  const book = db.prepare('SELECT cover_path FROM books WHERE id = ?').get(req.params.id) as { cover_path: string | null } | undefined;
  if (!book?.cover_path) return res.status(404).json({ error: 'No cover' });
  res.sendFile(path.resolve(book.cover_path));
});

router.get('/:id/text', async (req, res) => {
  const book = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id) as { file_path: string; format: string } | undefined;
  if (!book) return res.status(404).json({ error: 'Book not found' });

  let text = bookTexts.get(req.params.id);
  if (!text) {
    text = await loadBookText(req.params.id, book.file_path, book.format);
  }
  res.json({ text });
});

router.post(
  '/upload',
  uploadBook.fields([
    { name: 'book', maxCount: 1 },
    { name: 'cover', maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const files = req.files as { book?: { path: string; originalname: string; mimetype: string }[]; cover?: { path: string }[] };
      const bookFile = files?.book?.[0];
      if (!bookFile) return res.status(400).json({ error: 'Book file required' });

      const format = getFormatFromFile(bookFile.originalname, bookFile.mimetype);
      if (!format) return res.status(400).json({ error: 'Unsupported format. Use PDF, EPUB, or TXT.' });

      const title = (req.body.title as string) || bookFile.originalname.replace(/\.[^.]+$/, '');
      const author = (req.body.author as string) || null;
      const coverFile = files?.cover?.[0];
      const id = uuidv4();

      const { text, pages } = await extractTextFromFile(bookFile.path, format);

      db.prepare(
        `INSERT INTO books (id, title, author, format, file_path, cover_path, total_pages)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      ).run(id, title, author, format, bookFile.path, coverFile?.path || null, pages);

      db.prepare(
        `INSERT INTO reading_progress (id, book_id, position, progress_percent)
         VALUES (?, ?, '0', 0)`
      ).run(uuidv4(), id);

      if (text) bookTexts.set(id, text);

      const book = db.prepare('SELECT * FROM books WHERE id = ?').get(id);
      res.status(201).json(book);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Upload failed' });
    }
  }
);

router.delete('/:id', async (req, res) => {
  const book = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id) as {
    file_path: string;
    cover_path: string | null;
  } | undefined;
  if (!book) return res.status(404).json({ error: 'Book not found' });

  try {
    await fs.unlink(book.file_path);
    if (book.cover_path) await fs.unlink(book.cover_path).catch(() => {});
  } catch {
    /* file may already be gone */
  }

  db.prepare('DELETE FROM books WHERE id = ?').run(req.params.id);
  bookTexts.delete(req.params.id);
  res.json({ success: true });
});

router.put('/:id/progress', (req, res) => {
  const { position, progress_percent } = req.body;
  const existing = db.prepare('SELECT id FROM reading_progress WHERE book_id = ?').get(req.params.id) as { id: string } | undefined;

  if (existing) {
    db.prepare(
      `UPDATE reading_progress SET position = ?, progress_percent = ?, last_read_at = datetime('now') WHERE book_id = ?`
    ).run(String(position), Number(progress_percent) || 0, req.params.id);
  } else {
    db.prepare(
      `INSERT INTO reading_progress (id, book_id, position, progress_percent) VALUES (?, ?, ?, ?)`
    ).run(uuidv4(), req.params.id, String(position), Number(progress_percent) || 0);
  }

  const progress = db.prepare('SELECT * FROM reading_progress WHERE book_id = ?').get(req.params.id);
  res.json(progress);
});

router.get('/:id/bookmarks', (req, res) => {
  const bookmarks = db
    .prepare('SELECT * FROM bookmarks WHERE book_id = ? ORDER BY created_at DESC')
    .all(req.params.id);
  res.json(bookmarks);
});

router.post('/:id/bookmarks', (req, res) => {
  const { position, label } = req.body;
  const id = uuidv4();
  db.prepare(`INSERT INTO bookmarks (id, book_id, position, label) VALUES (?, ?, ?, ?)`).run(
    id,
    req.params.id,
    String(position),
    label || null
  );
  const bookmark = db.prepare('SELECT * FROM bookmarks WHERE id = ?').get(id);
  res.status(201).json(bookmark);
});

router.delete('/:id/bookmarks/:bookmarkId', (req, res) => {
  db.prepare('DELETE FROM bookmarks WHERE id = ? AND book_id = ?').run(req.params.bookmarkId, req.params.id);
  res.json({ success: true });
});

router.post('/:id/analyze', async (req, res) => {
  const book = db.prepare('SELECT * FROM books WHERE id = ?').get(req.params.id) as { file_path: string; format: string } | undefined;
  if (!book) return res.status(404).json({ error: 'Book not found' });

  const provider = (req.body.provider as AiProvider) || 'openai';
  let text = bookTexts.get(req.params.id);
  if (!text) text = await loadBookText(req.params.id, book.file_path, book.format);
  if (!text) return res.status(400).json({ error: 'Could not extract text for analysis' });

  const analysis = await analyzeDifficulty(text, provider);
  db.prepare(
    `UPDATE books SET difficulty_level = ?, reading_time_minutes = ?, updated_at = datetime('now') WHERE id = ?`
  ).run(analysis.level, analysis.readingTimeMinutes, req.params.id);

  res.json(analysis);
});

export default router;
