import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { booksApi, vocabularyApi, aiApi, statsApi } from '../api/client';
import { useSettingsStore } from '../store/settingsStore';
import { useHighlightStore } from '../store/settingsStore';
import ReaderToolbar from '../components/reader/ReaderToolbar';
import TextReader from '../components/reader/TextReader';
import WordPopup from '../components/reader/WordPopup';
import type { TranslationResult, AiProvider, DifficultyAnalysis } from '../types';

export default function ReaderPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { theme, fontSize, fontFamily, pageWidth, aiProvider, setAiProvider } = useSettingsStore();
  const { savedWords, setWordsForBook, addWord } = useHighlightStore();

  const [book, setBook] = useState<{ title: string; format: string } | null>(null);
  const [text, setText] = useState('');
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(true);

  const [popup, setPopup] = useState<{
    word: string;
    sentence: string;
    x: number;
    y: number;
  } | null>(null);
  const [translation, setTranslation] = useState<TranslationResult | null>(null);
  const [translating, setTranslating] = useState(false);
  const [saved, setSaved] = useState(false);
  const [providers, setProviders] = useState<{ id: AiProvider; name: string; available: boolean }[]>([]);

  const [summary, setSummary] = useState<{ summary: string; mainIdeas: string[] } | null>(null);
  const [analysis, setAnalysis] = useState<DifficultyAnalysis | null>(null);
  const [summarizing, setSummarizing] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  const sessionStart = useRef(Date.now());
  const progressDebounce = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (!id) return;
    setLoading(true);

    Promise.all([
      booksApi.get(id),
      booksApi.getText(id),
      vocabularyApi.words(id),
      aiApi.providers(),
    ]).then(([bookData, textData, words, prov]) => {
      setBook(bookData);
      setText(textData.text || 'Conținut indisponibil. Pentru EPUB, textul este extras în reader.');
      setProgress(bookData.progress?.progress_percent || 0);
      setWordsForBook(id, words);
      setProviders(prov.providers);
      if (prov.default) setAiProvider(prov.default);
    }).finally(() => setLoading(false));

    return () => {
      const duration = Math.round((Date.now() - sessionStart.current) / 1000);
      if (id && duration > 5) {
        statsApi.logSession(id, duration, 0).catch(() => {});
      }
    };
  }, [id, setWordsForBook, setAiProvider]);

  const saveProgress = useCallback(
    (percent: number) => {
      if (!id) return;
      setProgress(percent);
      clearTimeout(progressDebounce.current);
      progressDebounce.current = setTimeout(() => {
        booksApi.updateProgress(id, String(Math.round(percent)), percent).catch(() => {});
      }, 1000);
    },
    [id]
  );

  const handleWordClick = useCallback(
    async (word: string, sentence: string, event: React.MouseEvent) => {
      if (!id) return;
      setPopup({ word, sentence, x: event.clientX, y: event.clientY });
      setTranslation(null);
      setSaved(false);
      setTranslating(true);

      try {
        const result = await aiApi.translate(word, sentence, id, aiProvider);
        setTranslation(result);
      } finally {
        setTranslating(false);
      }
    },
    [id, aiProvider]
  );

  const handleSaveVocabulary = async () => {
    if (!id || !translation) return;
    await vocabularyApi.save({
      book_id: id,
      word: translation.word,
      translation: translation.translation,
      context_sentence: translation.contextSentence,
      context_translation: translation.contextTranslation,
    });
    addWord(id, translation.word);
    setSaved(true);
  };

  const handleProviderChange = async (provider: AiProvider) => {
    setAiProvider(provider);
    if (popup) {
      setTranslating(true);
      try {
        const result = await aiApi.translate(popup.word, popup.sentence, id!, provider);
        setTranslation(result);
      } finally {
        setTranslating(false);
      }
    }
  };

  const handleBookmark = async () => {
    if (!id) return;
    await booksApi.bookmarks.create(id, String(Math.round(progress)), `Pagina ${Math.round(progress)}%`);
    alert('Bookmark salvat!');
  };

  const handleSummarize = async () => {
    if (!id) return;
    setSummarizing(true);
    try {
      const visibleText = text.slice(0, 8000);
      const result = await aiApi.summarize(visibleText, id, aiProvider);
      setSummary(result);
    } finally {
      setSummarizing(false);
    }
  };

  const handleAnalyze = async () => {
    if (!id) return;
    setAnalyzing(true);
    try {
      const result = await booksApi.analyze(id, aiProvider);
      setAnalysis(result);
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const words = id ? savedWords[id] || [] : [];

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-4 py-2 border-b border-slate-200 dark:border-slate-700">
        <button onClick={() => navigate('/')} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-semibold truncate">{book?.title}</h1>
      </div>

      <ReaderToolbar
        progress={progress}
        onBookmark={handleBookmark}
        onSummarize={handleSummarize}
        onAnalyze={handleAnalyze}
        summarizing={summarizing}
        analyzing={analyzing}
      />

      <TextReader
        text={text}
        savedWords={words}
        fontSize={fontSize}
        fontFamily={fontFamily}
        pageWidth={pageWidth}
        theme={theme}
        onWordClick={handleWordClick}
        onScroll={saveProgress}
      />

      {popup && (
        <WordPopup
          result={translation}
          loading={translating}
          provider={aiProvider}
          providers={providers}
          onProviderChange={handleProviderChange}
          onSave={handleSaveVocabulary}
          onClose={() => setPopup(null)}
          saved={saved}
          position={{ x: popup.x, y: popup.y }}
        />
      )}

      {(summary || analysis) && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => { setSummary(null); setAnalysis(null); }}>
          <div className="bg-white dark:bg-slate-800 rounded-xl max-w-lg w-full max-h-[80vh] overflow-y-auto p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {summary && (
              <>
                <h2 className="text-lg font-bold mb-3">Rezumat capitol</h2>
                <p className="text-sm leading-relaxed mb-4">{summary.summary}</p>
                <h3 className="font-semibold mb-2">Idei principale</h3>
                <ul className="list-disc pl-5 space-y-1 text-sm">
                  {summary.mainIdeas.map((idea, i) => <li key={i}>{idea}</li>)}
                </ul>
              </>
            )}
            {analysis && (
              <>
                <h2 className="text-lg font-bold mb-3">Difficulty Analyzer</h2>
                <div className="grid grid-cols-2 gap-3 text-sm mb-4">
                  <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
                    <p className="text-xs text-slate-500">Nivel CEFR</p>
                    <p className="text-2xl font-bold text-blue-600">{analysis.level}</p>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                    <p className="text-xs text-slate-500">Timp citire</p>
                    <p className="text-xl font-bold">{analysis.readingTimeMinutes} min</p>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                    <p className="text-xs text-slate-500">Cuvinte</p>
                    <p className="text-xl font-bold">{analysis.wordCount.toLocaleString()}</p>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-slate-700 rounded-lg">
                    <p className="text-xs text-slate-500">Densitate vocabular</p>
                    <p className="text-xl font-bold">{Math.round(analysis.vocabularyDensity * 100)}%</p>
                  </div>
                </div>
                {analysis.difficultWords.length > 0 && (
                  <>
                    <h3 className="font-semibold mb-2">Cuvinte dificile</h3>
                    <div className="flex flex-wrap gap-2">
                      {analysis.difficultWords.map((w) => (
                        <span key={w} className="px-2 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 rounded text-xs">{w}</span>
                      ))}
                    </div>
                  </>
                )}
              </>
            )}
            <button onClick={() => { setSummary(null); setAnalysis(null); }} className="mt-4 w-full py-2 bg-slate-100 dark:bg-slate-700 rounded-lg text-sm">Închide</button>
          </div>
        </div>
      )}
    </div>
  );
}
