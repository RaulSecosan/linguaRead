import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import db from '../db/database.js';

const router = Router();

router.get('/', (req, res) => {
  const { bookId, search, learned } = req.query;
  let query = 'SELECT v.*, b.title as book_title FROM vocabulary v JOIN books b ON v.book_id = b.id WHERE 1=1';
  const params: unknown[] = [];

  if (bookId) {
    query += ' AND v.book_id = ?';
    params.push(bookId);
  }
  if (search) {
    query += ' AND (v.word LIKE ? OR v.translation LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }
  if (learned !== undefined) {
    query += ' AND v.learned = ?';
    params.push(learned === 'true' ? 1 : 0);
  }

  query += ' ORDER BY v.created_at DESC';
  const entries = db.prepare(query).all(...params);
  res.json(entries);
});

router.get('/by-book/:bookId', (req, res) => {
  const entries = db
    .prepare('SELECT * FROM vocabulary WHERE book_id = ? ORDER BY created_at DESC')
    .all(req.params.bookId);
  res.json(entries);
});

router.get('/words/:bookId', (req, res) => {
  const words = db
    .prepare('SELECT DISTINCT word FROM vocabulary WHERE book_id = ?')
    .all(req.params.bookId) as { word: string }[];
  res.json(words.map((w) => w.word));
});

router.post('/', (req, res) => {
  const { book_id, word, translation, context_sentence, context_translation } = req.body;
  if (!book_id || !word || !translation) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const existing = db
    .prepare('SELECT id FROM vocabulary WHERE book_id = ? AND LOWER(word) = LOWER(?)')
    .get(book_id, word) as { id: string } | undefined;

  if (existing) {
    const entry = db.prepare('SELECT * FROM vocabulary WHERE id = ?').get(existing.id);
    return res.json(entry);
  }

  const id = uuidv4();
  db.prepare(
    `INSERT INTO vocabulary (id, book_id, word, translation, context_sentence, context_translation)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(id, book_id, word, translation, context_sentence || '', context_translation || '');

  const entry = db.prepare('SELECT * FROM vocabulary WHERE id = ?').get(id);
  res.status(201).json(entry);
});

router.patch('/:id/learned', (req, res) => {
  const learned = req.body.learned ? 1 : 0;
  db.prepare('UPDATE vocabulary SET learned = ?, review_count = review_count + 1 WHERE id = ?').run(
    learned,
    req.params.id
  );
  const entry = db.prepare('SELECT * FROM vocabulary WHERE id = ?').get(req.params.id);
  res.json(entry);
});

router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM vocabulary WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

router.get('/export/csv', (req, res) => {
  const { bookId, fromDate } = req.query;
  let query = 'SELECT v.*, b.title as book_title FROM vocabulary v JOIN books b ON v.book_id = b.id WHERE 1=1';
  const params: unknown[] = [];

  if (bookId) {
    query += ' AND v.book_id = ?';
    params.push(bookId);
  }
  if (fromDate) {
    query += ' AND v.created_at >= ?';
    params.push(fromDate);
  }

  query += ' ORDER BY v.created_at DESC';
  const entries = db.prepare(query).all(...params) as Record<string, unknown>[];

  const header = 'Word,Translation,Context,Context Translation,Book,Learned,Date\n';
  const rows = entries
    .map((e) =>
      [
        `"${e.word}"`,
        `"${e.translation}"`,
        `"${String(e.context_sentence).replace(/"/g, '""')}"`,
        `"${String(e.context_translation).replace(/"/g, '""')}"`,
        `"${e.book_title}"`,
        e.learned ? 'Yes' : 'No',
        e.created_at,
      ].join(',')
    )
    .join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=vocabulary.csv');
  res.send(header + rows);
});

export default router;
