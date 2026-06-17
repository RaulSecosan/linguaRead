import { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, RotateCcw, Check, X } from 'lucide-react';
import clsx from 'clsx';
import { learningApi, booksApi, vocabularyApi } from '../api/client';
import type { VocabularyEntry, Book } from '../types';

const GROUP_SIZE = 20;

export default function LearningPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [bookFilter, setBookFilter] = useState('');
  const [cards, setCards] = useState<VocabularyEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [offset, setOffset] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [learned, setLearned] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    booksApi.list().then(setBooks);
  }, []);

  useEffect(() => {
    setLoading(true);
    learningApi.flashcards(bookFilter || undefined, offset, GROUP_SIZE).then((deck) => {
      setCards(deck.cards);
      setTotal(deck.total);
      setCurrentIndex(0);
      setFlipped(false);
    }).finally(() => setLoading(false));

    learningApi.progress(bookFilter || undefined).then((p) => setLearned(p.learned));
  }, [bookFilter, offset]);

  const current = cards[currentIndex];
  const groupNum = Math.floor(offset / GROUP_SIZE) + 1;
  const totalGroups = Math.ceil(total / GROUP_SIZE) || 1;
  const progressPercent = total > 0 ? Math.round((learned / total) * 100) : 0;

  const handleKnown = async () => {
    if (!current) return;
    await vocabularyApi.markLearned(current.id, true);
    setLearned((l) => l + 1);
    nextCard();
  };

  const handleUnknown = () => {
    setFlipped(false);
    nextCard();
  };

  const nextCard = () => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex((i) => i + 1);
      setFlipped(false);
    }
  };

  const prevCard = () => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1);
      setFlipped(false);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Learning Mode</h1>
        <p className="text-sm text-slate-500">Flashcards AI — grupe de {GROUP_SIZE} cuvinte</p>
      </div>

      <div className="mb-4">
        <select
          value={bookFilter}
          onChange={(e) => { setBookFilter(e.target.value); setOffset(0); }}
          className="w-full border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2.5 text-sm bg-white dark:bg-slate-800"
        >
          <option value="">Toate cărțile</option>
          {books.map((b) => (
            <option key={b.id} value={b.id}>{b.title}</option>
          ))}
        </select>
      </div>

      <div className="mb-6">
        <div className="flex justify-between text-xs text-slate-500 mb-1">
          <span>Progres general: {learned}/{total} cuvinte învățate</span>
          <span>{progressPercent}%</span>
        </div>
        <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
          <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${progressPercent}%` }} />
        </div>
        <p className="text-xs text-slate-400 mt-1">Grup {groupNum} din {totalGroups}</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : !current ? (
        <div className="text-center py-16 text-slate-500">
          <p>Niciun cuvânt de exersat. Salvează cuvinte din reader!</p>
        </div>
      ) : (
        <>
          <div
            onClick={() => setFlipped(!flipped)}
            className={clsx(
              'relative h-64 cursor-pointer rounded-2xl border-2 transition-all duration-300 flex items-center justify-center p-8 text-center',
              flipped
                ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20'
                : 'border-blue-400 bg-blue-50 dark:bg-blue-900/20 hover:shadow-lg'
            )}
          >
            <RotateCcw className="absolute top-3 right-3 w-4 h-4 text-slate-400" />
            {!flipped ? (
              <div>
                <p className="text-3xl font-bold text-blue-700 dark:text-blue-300">{current.word}</p>
                <p className="text-sm text-slate-400 mt-3">Apasă pentru a vedea traducerea</p>
              </div>
            ) : (
              <div>
                <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">{current.translation}</p>
                <p className="text-sm text-slate-500 mt-3 italic">{current.context_sentence}</p>
                <p className="text-sm text-slate-400 mt-1">{current.context_translation}</p>
              </div>
            )}
          </div>

          <p className="text-center text-sm text-slate-400 mt-2">
            Card {currentIndex + 1} / {cards.length} (grup curent)
          </p>

          <div className="flex items-center justify-center gap-4 mt-6">
            <button onClick={prevCard} disabled={currentIndex === 0} className="p-3 rounded-full border border-slate-200 dark:border-slate-600 disabled:opacity-30 hover:bg-slate-50 dark:hover:bg-slate-700">
              <ChevronLeft className="w-5 h-5" />
            </button>

            {flipped && (
              <>
                <button onClick={handleUnknown} className="flex items-center gap-2 px-5 py-2.5 bg-red-100 dark:bg-red-900/30 text-red-600 rounded-xl text-sm font-medium hover:bg-red-200">
                  <X className="w-4 h-4" /> Nu știu
                </button>
                <button onClick={handleKnown} className="flex items-center gap-2 px-5 py-2.5 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-xl text-sm font-medium hover:bg-emerald-200">
                  <Check className="w-4 h-4" /> Știu
                </button>
              </>
            )}

            <button onClick={nextCard} disabled={currentIndex === cards.length - 1} className="p-3 rounded-full border border-slate-200 dark:border-slate-600 disabled:opacity-30 hover:bg-slate-50 dark:hover:bg-slate-700">
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="flex justify-between mt-8">
            <button
              disabled={offset === 0}
              onClick={() => setOffset(Math.max(0, offset - GROUP_SIZE))}
              className="text-sm text-blue-600 disabled:opacity-30 hover:underline"
            >
              ← Grup anterior
            </button>
            <button
              disabled={offset + GROUP_SIZE >= total}
              onClick={() => setOffset(offset + GROUP_SIZE)}
              className="text-sm text-blue-600 disabled:opacity-30 hover:underline"
            >
              Grup următor →
            </button>
          </div>
        </>
      )}
    </div>
  );
}
