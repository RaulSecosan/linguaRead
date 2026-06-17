import { Router } from 'express';
import db from '../db/database.js';

const router = Router();

router.get('/flashcards', (req, res) => {
  const bookId = req.query.bookId as string | undefined;
  const offset = Number(req.query.offset) || 0;
  const limit = Number(req.query.limit) || 20;

  let query = 'SELECT * FROM vocabulary WHERE learned = 0';
  const params: unknown[] = [];

  if (bookId) {
    query += ' AND book_id = ?';
    params.push(bookId);
  }

  query += ' ORDER BY created_at ASC LIMIT ? OFFSET ?';
  params.push(limit, offset);

  const cards = db.prepare(query).all(...params);
  const totalQuery = bookId
    ? db.prepare('SELECT COUNT(*) as count FROM vocabulary WHERE learned = 0 AND book_id = ?')
    : db.prepare('SELECT COUNT(*) as count FROM vocabulary WHERE learned = 0');

  const total = bookId
    ? (totalQuery.get(bookId) as { count: number }).count
    : (totalQuery.get() as { count: number }).count;

  res.json({
    cards,
    total,
    offset,
    limit,
    hasMore: offset + limit < total,
  });
});

router.get('/progress', (req, res) => {
  const bookId = req.query.bookId as string | undefined;
  const learned = bookId
    ? (db.prepare('SELECT COUNT(*) as count FROM vocabulary WHERE learned = 1 AND book_id = ?').get(bookId) as {
        count: number;
      }).count
    : (db.prepare('SELECT COUNT(*) as count FROM vocabulary WHERE learned = 1').get() as { count: number }).count;

  const total = bookId
    ? (db.prepare('SELECT COUNT(*) as count FROM vocabulary WHERE book_id = ?').get(bookId) as { count: number }).count
    : (db.prepare('SELECT COUNT(*) as count FROM vocabulary').get() as { count: number }).count;

  res.json({
    learned,
    total,
    percent: total > 0 ? Math.round((learned / total) * 100) : 0,
  });
});

export default router;
