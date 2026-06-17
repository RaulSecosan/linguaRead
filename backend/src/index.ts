import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import booksRouter from './routes/books.js';
import vocabularyRouter from './routes/vocabulary.js';
import aiRouter from './routes/ai.js';
import statsRouter from './routes/stats.js';
import learningRouter from './routes/learning.js';
import './db/database.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.use('/api/books', booksRouter);
app.use('/api/vocabulary', vocabularyRouter);
app.use('/api/ai', aiRouter);
app.use('/api/stats', statsRouter);
app.use('/api/learning', learningRouter);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', app: 'LinguaRead API' });
});

app.listen(PORT, () => {
  console.log(`LinguaRead API running on http://localhost:${PORT}`);
});
