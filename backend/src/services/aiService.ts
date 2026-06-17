import OpenAI from 'openai';
import axios from 'axios';
import type { AiProvider, CefrLevel } from '../types/index.js';

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const OLLAMA_BASE = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'mistral:7b';

async function chatCompletion(
  provider: AiProvider,
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  if (provider === 'ollama') {
    const res = await axios.post(`${OLLAMA_BASE}/api/chat`, {
      model: OLLAMA_MODEL,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      stream: false,
    });
    return res.data.message?.content || '';
  }

  if (!openai) {
    throw new Error('OpenAI API key not configured. Set OPENAI_API_KEY in .env');
  }

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.3,
  });

  return completion.choices[0]?.message?.content || '';
}

export interface TranslationResult {
  word: string;
  translation: string;
  contextSentence: string;
  contextTranslation: string;
  pronunciationHint: string;
}

export async function translateWordInContext(
  word: string,
  sentence: string,
  provider: AiProvider = 'openai'
): Promise<TranslationResult> {
  const systemPrompt = `You are an English-Romanian language tutor. Respond ONLY with valid JSON, no markdown.`;
  const userPrompt = `Word: "${word}"
English sentence: "${sentence}"

Return JSON:
{
  "word": "${word}",
  "translation": "Romanian translation of the word in this context",
  "contextSentence": "${sentence}",
  "contextTranslation": "Full Romanian translation of the sentence",
  "pronunciationHint": "IPA or phonetic hint for the word"
}`;

  try {
    const raw = await chatCompletion(provider, systemPrompt, userPrompt);
    const json = raw.replace(/```json\n?|\n?```/g, '').trim();
    return JSON.parse(json);
  } catch {
    return {
      word,
      translation: `[Traducere indisponibilă pentru "${word}"]`,
      contextSentence: sentence,
      contextTranslation: `[Traducere propoziție indisponibilă]`,
      pronunciationHint: word,
    };
  }
}

export interface ChapterSummary {
  summary: string;
  mainIdeas: string[];
}

export async function summarizeChapter(
  chapterText: string,
  provider: AiProvider = 'openai'
): Promise<ChapterSummary> {
  const systemPrompt = `You are a reading assistant. Respond ONLY with valid JSON in Romanian for summary fields.`;
  const userPrompt = `Summarize this chapter text:\n\n${chapterText.slice(0, 8000)}\n\nReturn JSON:
{
  "summary": "2-3 paragraph summary in Romanian",
  "mainIdeas": ["idea 1", "idea 2", "idea 3"]
}`;

  try {
    const raw = await chatCompletion(provider, systemPrompt, userPrompt);
    const json = raw.replace(/```json\n?|\n?```/g, '').trim();
    return JSON.parse(json);
  } catch {
    return {
      summary: 'Rezumatul nu a putut fi generat.',
      mainIdeas: [],
    };
  }
}

export interface DifficultyAnalysis {
  level: CefrLevel;
  readingTimeMinutes: number;
  difficultWords: string[];
  vocabularyDensity: number;
  wordCount: number;
}

export async function analyzeDifficulty(
  text: string,
  provider: AiProvider = 'openai'
): Promise<DifficultyAnalysis> {
  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const readingTimeMinutes = Math.ceil(wordCount / 200);
  const sample = text.slice(0, 6000);

  const systemPrompt = `You are a CEFR language assessor. Respond ONLY with valid JSON.`;
  const userPrompt = `Analyze this English text for reading difficulty:\n\n${sample}\n\nReturn JSON:
{
  "level": "A1|A2|B1|B2|C1|C2",
  "difficultWords": ["word1", "word2", ...up to 15],
  "vocabularyDensity": 0.0 to 1.0 ratio of advanced words
}`;

  try {
    const raw = await chatCompletion(provider, systemPrompt, userPrompt);
    const json = raw.replace(/```json\n?|\n?```/g, '').trim();
    const parsed = JSON.parse(json);
    return {
      level: parsed.level || 'B1',
      readingTimeMinutes,
      difficultWords: parsed.difficultWords || [],
      vocabularyDensity: parsed.vocabularyDensity ?? 0.3,
      wordCount,
    };
  } catch {
    return {
      level: 'B1',
      readingTimeMinutes,
      difficultWords: [],
      vocabularyDensity: 0.3,
      wordCount,
    };
  }
}

export interface CoachRecommendation {
  insights: string[];
  recommendations: string[];
  dailyTarget: number;
}

export async function getReadingCoachAdvice(
  savedWords: string[],
  progressPercent: number,
  provider: AiProvider = 'openai'
): Promise<CoachRecommendation> {
  const systemPrompt = `You are an English reading coach. Respond in English with valid JSON only.`;
  const userPrompt = `Student saved words: ${savedWords.slice(0, 50).join(', ') || 'none yet'}
Reading progress: ${progressPercent}%

Return JSON:
{
  "insights": ["You struggle with phrasal verbs.", ...],
  "recommendations": ["Recommended target: 10 new words/day.", ...],
  "dailyTarget": 10
}`;

  try {
    const raw = await chatCompletion(provider, systemPrompt, userPrompt);
    const json = raw.replace(/```json\n?|\n?```/g, '').trim();
    return JSON.parse(json);
  } catch {
    return {
      insights: ['Keep reading regularly to build vocabulary.'],
      recommendations: ['Recommended target: 10 new words/day.'],
      dailyTarget: 10,
    };
  }
}

export async function checkOllamaAvailable(): Promise<boolean> {
  try {
    await axios.get(`${OLLAMA_BASE}/api/tags`, { timeout: 2000 });
    return true;
  } catch {
    return false;
  }
}
