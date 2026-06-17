import { useState, useEffect } from 'react';
import { Search, Download, Trash2, CheckCircle, BookOpen } from 'lucide-react';
import { vocabularyApi, booksApi } from '../api/client';
import type { VocabularyEntry, Book } from '../types';
import { format } from 'date-fns';

export default function VocabularyPage() {
  const [entries, setEntries] = useState<VocabularyEntry[]>([]);
  const [books, setBooks] = useState<Book[]>([]);
  const [search, setSearch] = useState('');
  const [bookFilter, setBookFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    Promise.all([
      vocabularyApi.list({ bookId: bookFilter || undefined, search: search || undefined }),
      booksApi.list(),
    ]).then(([vocab, bookList]) => {
      setEntries(vocab);
      setBooks(bookList);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [bookFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    load();
  };

  const handleExport = async (fromDate?: string) => {
    const blob = await vocabularyApi.exportCsv({
      bookId: bookFilter || undefined,
      fromDate,
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vocabular-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDelete = async (id: string) => {
    await vocabularyApi.delete(id);
    load();
  };

  const handleMarkLearned = async (id: string, learned: boolean) => {
    await vocabularyApi.markLearned(id, learned);
    load();
  };

  const grouped = entries.reduce<Record<string, VocabularyEntry[]>>((acc, entry) => {
    const key = entry.book_title || entry.book_id;
    if (!acc[key]) acc[key] = [];
    acc[key].push(entry);
    return acc;
  }, {});

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Vocabular</h1>
          <p className="text-sm text-slate-500">{entries.length} cuvinte salvate</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => handleExport()} className="flex items-center gap-1.5 px-3 py-2 text-sm border border-slate-200 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700">
            <Download className="w-4 h-4" /> Export CSV
          </button>
          <button onClick={() => handleExport(format(new Date(), 'yyyy-MM-dd'))} className="flex items-center gap-1.5 px-3 py-2 text-sm border border-slate-200 dark:border-slate-600 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700">
            <Download className="w-4 h-4" /> Export azi
          </button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <form onSubmit={handleSearch} className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Caută cuvânt sau traducere..."
            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-800"
          />
        </form>
        <select
          value={bookFilter}
          onChange={(e) => setBookFilter(e.target.value)}
          className="border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2.5 text-sm bg-white dark:bg-slate-800"
        >
          <option value="">Toate cărțile</option>
          {books.map((b) => (
            <option key={b.id} value={b.id}>{b.title}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : entries.length === 0 ? (
        <div className="text-center py-16 text-slate-500">
          <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>Niciun cuvânt salvat. Citește o carte și salvează cuvinte!</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([bookTitle, items]) => (
            <section key={bookTitle}>
              <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-3 flex items-center gap-2">
                <BookOpen className="w-4 h-4" /> {bookTitle}
                <span className="text-xs font-normal">({items.length})</span>
              </h2>
              <div className="space-y-2">
                {items.map((entry) => (
                  <div
                    key={entry.id}
                    className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-blue-600 dark:text-blue-400">{entry.word}</span>
                          <span className="text-emerald-600 dark:text-emerald-400 text-sm">→ {entry.translation}</span>
                          {entry.learned === 1 && (
                            <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                          )}
                        </div>
                        <p className="text-sm text-slate-500 mt-1 italic truncate">{entry.context_sentence}</p>
                        <p className="text-sm text-slate-400 mt-0.5 truncate">{entry.context_translation}</p>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <button
                          onClick={() => handleMarkLearned(entry.id, !entry.learned)}
                          className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-xs"
                          title={entry.learned ? 'Marchează neînvățat' : 'Marchează învățat'}
                        >
                          <CheckCircle className={`w-4 h-4 ${entry.learned ? 'text-emerald-500' : 'text-slate-300'}`} />
                        </button>
                        <button onClick={() => handleDelete(entry.id)} className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-red-400">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
