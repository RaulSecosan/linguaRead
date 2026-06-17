import fs from 'fs/promises';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse') as (buffer: Buffer) => Promise<{ text: string; numpages: number }>;

export async function extractTextFromFile(filePath: string, format: string): Promise<{ text: string; pages: number }> {
  const buffer = await fs.readFile(filePath);

  if (format === 'txt') {
    const text = buffer.toString('utf-8');
    const pages = Math.max(1, Math.ceil(text.length / 3000));
    return { text, pages };
  }

  if (format === 'pdf') {
    const data = await pdfParse(buffer);
    return { text: data.text, pages: data.numpages || 1 };
  }

  // EPUB text extraction handled client-side; store placeholder
  return { text: '', pages: 1 };
}

export function splitIntoSentences(text: string): string[] {
  return text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 10);
}

export function findSentenceContaining(text: string, word: string): string {
  const sentences = splitIntoSentences(text);
  const lowerWord = word.toLowerCase();
  const found = sentences.find((s) => s.toLowerCase().includes(lowerWord));
  return found || `${word} — context not found in book text.`;
}

export function countWordOccurrences(text: string, word: string): number {
  const regex = new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
  return (text.match(regex) || []).length;
}

export function estimateReadingTimeMinutes(text: string): number {
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.ceil(words / 200);
}
