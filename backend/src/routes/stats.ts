import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../db/database.js';

const router = Router();

router.get('/', (_req, res) => {
  const booksRead = db
    .prepare(`SELECT COUNT(*) as count FROM books WHERE id IN (
      SELECT book_id FROM reading_progress WHERE progress_percent >= 100
    )`)
    .get() as { count: number };

  const booksInProgress = db
    .prepare(`SELECT COUNT(*) as count FROM reading_progress WHERE progress_percent > 0 AND progress_percent < 100`)
    .get() as { count: number };

  const totalPages = db.prepare('SELECT COALESCE(SUM(total_pages), 0) as total FROM books').get() as {
    total: number;
  };

  const pagesRead = db
    .prepare(
      `SELECT COALESCE(SUM(b.total_pages * rp.progress_percent / 100), 0) as pages
       FROM reading_progress rp JOIN books b ON rp.book_id = b.id`
    )
    .get() as { pages: number };

  const vocabularySaved = db.prepare('SELECT COUNT(*) as count FROM vocabulary').get() as { count: number };
  const vocabularyLearned = db.prepare('SELECT COUNT(*) as count FROM vocabulary WHERE learned = 1').get() as {
    count: number;
  };

  const totalReadingSeconds = db
    .prepare('SELECT COALESCE(SUM(duration_seconds), 0) as total FROM reading_sessions')
    .get() as { total: number };

  const recentBooks = db
    .prepare(
      `SELECT b.*, rp.progress_percent, rp.last_read_at
       FROM books b
       LEFT JOIN reading_progress rp ON b.id = rp.book_id
       ORDER BY rp.last_read_at DESC NULLS LAST
       LIMIT 5`
    )
    .all();

  const vocabularyByBook = db
    .prepare(
      `SELECT b.title, COUNT(v.id) as count
       FROM books b
       LEFT JOIN vocabulary v ON b.id = v.book_id
       GROUP BY b.id
       ORDER BY count DESC`
    )
    .all();

  res.json({
    booksRead: booksRead.count,
    booksInProgress: booksInProgress.count,
    totalBooks: db.prepare('SELECT COUNT(*) as count FROM books').get(),
    totalPages: totalPages.total,
    pagesRead: Math.round(pagesRead.pages),
    vocabularySaved: vocabularySaved.count,
    vocabularyLearned: vocabularyLearned.count,
    readingTimeMinutes: Math.round(totalReadingSeconds.total / 60),
    recentBooks,
    vocabularyByBook,
  });
});

router.post('/session', (req, res) => {
  const { book_id, duration_seconds, pages_read } = req.body;
  const id = uuidv4();
  db.prepare(
    `INSERT INTO reading_sessions (id, book_id, duration_seconds, pages_read) VALUES (?, ?, ?, ?)`
  ).run(id, book_id, duration_seconds || 0, pages_read || 0);
  res.status(201).json({ id });
});

export default router;
