import { useState, useEffect } from 'react';
import { BookOpen, Clock, BookMarked, GraduationCap, TrendingUp, Brain } from 'lucide-react';
import { statsApi, aiApi } from '../api/client';
import { useSettingsStore } from '../store/settingsStore';
import type { Stats, CoachAdvice } from '../types';

function StatCard({ icon: Icon, label, value, color }: { icon: typeof BookOpen; label: string; value: string | number; color: string }) {
  return (
    <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center mb-3 ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-sm text-slate-500 mt-1">{label}</p>
    </div>
  );
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [coach, setCoach] = useState<CoachAdvice | null>(null);
  const [loadingCoach, setLoadingCoach] = useState(false);
  const aiProvider = useSettingsStore((s) => s.aiProvider);

  useEffect(() => {
    statsApi.get().then(setStats);
  }, []);

  const loadCoach = async () => {
    setLoadingCoach(true);
    try {
      const advice = await aiApi.coach(null, aiProvider);
      setCoach(advice);
    } finally {
      setLoadingCoach(false);
    }
  };

  if (!stats) {
    return (
      <div className="flex justify-center py-16">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Statistici citire</h1>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <StatCard icon={BookOpen} label="Cărți citite" value={stats.booksRead} color="bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400" />
        <StatCard icon={TrendingUp} label="Pagini citite" value={stats.pagesRead} color="bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400" />
        <StatCard icon={Clock} label="Timp citire (min)" value={stats.readingTimeMinutes} color="bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400" />
        <StatCard icon={BookMarked} label="Cuvinte salvate" value={stats.vocabularySaved} color="bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400" />
        <StatCard icon={GraduationCap} label="Cuvinte învățate" value={stats.vocabularyLearned} color="bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" />
        <StatCard icon={BookOpen} label="Cărți în progres" value={stats.booksInProgress} color="bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300" />
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <section className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5">
          <h2 className="font-semibold mb-4">Vocabular pe carte</h2>
          {stats.vocabularyByBook.length === 0 ? (
            <p className="text-sm text-slate-400">Niciun vocabular salvat</p>
          ) : (
            <div className="space-y-2">
              {stats.vocabularyByBook.filter((b) => b.count > 0).map((b) => (
                <div key={b.title} className="flex items-center justify-between text-sm">
                  <span className="truncate">{b.title}</span>
                  <span className="font-medium text-blue-600 dark:text-blue-400 ml-2">{b.count}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold flex items-center gap-2">
              <Brain className="w-5 h-5 text-purple-500" /> AI Reading Coach
            </h2>
            <button
              onClick={loadCoach}
              disabled={loadingCoach}
              className="text-xs px-3 py-1.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg hover:bg-purple-200 disabled:opacity-50"
            >
              {loadingCoach ? 'Analizează...' : 'Obține recomandări'}
            </button>
          </div>
          {coach ? (
            <div className="space-y-3">
              {coach.insights.map((insight, i) => (
                <p key={i} className="text-sm p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">{insight}</p>
              ))}
              {coach.recommendations.map((rec, i) => (
                <p key={i} className="text-sm p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg font-medium">{rec}</p>
              ))}
              <p className="text-xs text-slate-400">Țintă zilnică: {coach.dailyTarget} cuvinte noi/zi</p>
            </div>
          ) : (
            <p className="text-sm text-slate-400">Apasă butonul pentru recomandări personalizate bazate pe progresul tău.</p>
          )}
        </section>
      </div>

      {stats.recentBooks.length > 0 && (
        <section className="mt-6 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5">
          <h2 className="font-semibold mb-4">Citite recent</h2>
          <div className="space-y-3">
            {stats.recentBooks.map((book) => (
              <div key={book.id} className="flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{book.title}</p>
                  <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full mt-1 overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: `${book.progress_percent || 0}%` }} />
                  </div>
                </div>
                <span className="text-sm text-slate-400 shrink-0">{Math.round(book.progress_percent || 0)}%</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
