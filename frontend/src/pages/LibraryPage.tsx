import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, BookOpen, Trash2, FileText, Clock } from 'lucide-react';
import clsx from 'clsx';
import { booksApi } from '../api/client';
import type { Book } from '../types';

export default function LibraryPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const coverRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const loadBooks = () => {
    booksApi.list().then(setBooks).finally(() => setLoading(false));
  };

  useEffect(() => { loadBooks(); }, []);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('book', file);
    if (title) formData.append('title', title);
    if (author) formData.append('author', author);
    const cover = coverRef.current?.files?.[0];
    if (cover) formData.append('cover', cover);

    try {
      await booksApi.upload(formData);
      setShowUpload(false);
      setTitle('');
      setAuthor('');
      loadBooks();
    } catch {
      alert('Eroare la încărcare. Verifică formatul (PDF, EPUB, TXT).');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Ștergi această carte?')) return;
    await booksApi.delete(id);
    loadBooks();
  };

  const formatLabel = (f: string) => f.toUpperCase();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold">Biblioteca mea</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Încarcă PDF, EPUB sau TXT și începe să înveți engleza citind
          </p>
        </div>
        <button
          onClick={() => setShowUpload(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm"
        >
          <Upload className="w-4 h-4" />
          Încarcă carte
        </button>
      </div>

      {books.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 mb-4">Nicio carte încă. Încarcă prima ta carte!</p>
          <button onClick={() => setShowUpload(true)} className="text-blue-600 hover:underline text-sm">
            Încarcă acum →
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {books.map((book) => (
            <div
              key={book.id}
              onClick={() => navigate(`/read/${book.id}`)}
              className="group cursor-pointer bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden hover:shadow-lg transition-shadow"
            >
              <div className="h-40 bg-gradient-to-br from-blue-100 to-indigo-100 dark:from-slate-700 dark:to-slate-600 flex items-center justify-center relative">
                {book.cover_path ? (
                  <img src={booksApi.getCoverUrl(book.id)} alt={book.title} className="w-full h-full object-cover" />
                ) : (
                  <BookOpen className="w-16 h-16 text-blue-300 dark:text-slate-500" />
                )}
                <span className="absolute top-2 right-2 text-xs font-bold px-2 py-0.5 bg-white/80 dark:bg-slate-900/80 rounded">
                  {formatLabel(book.format)}
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-semibold truncate">{book.title}</h3>
                {book.author && <p className="text-sm text-slate-500 truncate">{book.author}</p>}
                <div className="mt-3 flex items-center gap-3 text-xs text-slate-400">
                  {book.difficulty_level && (
                    <span className="px-1.5 py-0.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded font-medium">
                      {book.difficulty_level}
                    </span>
                  )}
                  {book.reading_time_minutes && (
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{book.reading_time_minutes} min</span>
                  )}
                  <span className="flex items-center gap-1"><FileText className="w-3 h-3" />{book.vocabularyCount || 0} cuvinte</span>
                </div>
                <div className="mt-3">
                  <div className="flex justify-between text-xs text-slate-400 mb-1">
                    <span>Progres</span>
                    <span>{Math.round(book.progress?.progress_percent || 0)}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full"
                      style={{ width: `${book.progress?.progress_percent || 0}%` }}
                    />
                  </div>
                </div>
                <button
                  onClick={(e) => handleDelete(book.id, e)}
                  className="mt-3 opacity-0 group-hover:opacity-100 flex items-center gap-1 text-xs text-red-500 hover:text-red-700 transition-opacity"
                >
                  <Trash2 className="w-3 h-3" /> Șterge
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showUpload && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4" onClick={() => setShowUpload(false)}>
          <form
            onSubmit={handleUpload}
            className="bg-white dark:bg-slate-800 rounded-xl w-full max-w-md p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-bold mb-4">Încarcă o carte</h2>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium block mb-1">Fișier (PDF, EPUB, TXT) *</label>
                <input ref={fileRef} type="file" accept=".pdf,.epub,.txt" required className="w-full text-sm" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Titlu</label>
                <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 text-sm bg-transparent" placeholder="Opțional" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Autor</label>
                <input value={author} onChange={(e) => setAuthor(e.target.value)} className="w-full border border-slate-200 dark:border-slate-600 rounded-lg px-3 py-2 text-sm bg-transparent" placeholder="Opțional" />
              </div>
              <div>
                <label className="text-sm font-medium block mb-1">Copertă (imagine)</label>
                <input ref={coverRef} type="file" accept="image/*" className="w-full text-sm" />
              </div>
            </div>
            <div className="flex gap-2 mt-6">
              <button type="button" onClick={() => setShowUpload(false)} className="flex-1 py-2.5 border border-slate-200 dark:border-slate-600 rounded-lg text-sm">Anulează</button>
              <button
                type="submit"
                disabled={uploading}
                className={clsx('flex-1 py-2.5 rounded-lg text-sm font-semibold text-white', uploading ? 'bg-blue-400' : 'bg-blue-600 hover:bg-blue-700')}
              >
                {uploading ? 'Se încarcă...' : 'Încarcă'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
