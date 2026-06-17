import { Sun, Moon, Minus, Plus, Bookmark, Type } from 'lucide-react';
import { useSettingsStore } from '../../store/settingsStore';

interface ReaderToolbarProps {
  progress: number;
  onBookmark: () => void;
  onSummarize: () => void;
  onAnalyze: () => void;
  summarizing?: boolean;
  analyzing?: boolean;
}

const fonts = ['Literata', 'Georgia', 'Merriweather', 'Inter', 'Times New Roman'];

export default function ReaderToolbar({
  progress,
  onBookmark,
  onSummarize,
  onAnalyze,
  summarizing,
  analyzing,
}: ReaderToolbarProps) {
  const {
    theme, fontSize, fontFamily, pageWidth,
    setTheme, setFontSize, setFontFamily, setPageWidth,
  } = useSettingsStore();

  return (
    <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 px-4 py-2 bg-white/90 dark:bg-slate-800/90 backdrop-blur border-b border-slate-200 dark:border-slate-700">
      <button
        onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700"
        title="Light/Dark"
      >
        {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
      </button>

      <div className="flex items-center gap-1 border-l border-slate-200 dark:border-slate-600 pl-2">
        <button onClick={() => setFontSize(Math.max(12, fontSize - 2))} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700">
          <Minus className="w-4 h-4" />
        </button>
        <span className="text-xs w-8 text-center">{fontSize}</span>
        <button onClick={() => setFontSize(Math.min(32, fontSize + 2))} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700">
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <select
        value={fontFamily}
        onChange={(e) => setFontFamily(e.target.value)}
        className="text-xs border border-slate-200 dark:border-slate-600 rounded px-2 py-1.5 bg-transparent"
      >
        {fonts.map((f) => (
          <option key={f} value={f}>{f}</option>
        ))}
      </select>

      <div className="flex items-center gap-1 border-l border-slate-200 dark:border-slate-600 pl-2">
        <Type className="w-4 h-4 text-slate-400" />
        <input
          type="range"
          min={480}
          max={960}
          step={40}
          value={pageWidth}
          onChange={(e) => setPageWidth(Number(e.target.value))}
          className="w-20"
        />
      </div>

      <button onClick={onBookmark} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-700" title="Bookmark">
        <Bookmark className="w-4 h-4" />
      </button>

      <div className="flex-1" />

      <button
        onClick={onSummarize}
        disabled={summarizing}
        className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 disabled:opacity-50"
      >
        {summarizing ? 'Se generează...' : 'Rezumat capitol'}
      </button>

      <button
        onClick={onAnalyze}
        disabled={analyzing}
        className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 disabled:opacity-50"
      >
        {analyzing ? 'Analiză...' : 'Difficulty Analyzer'}
      </button>

      <div className="flex items-center gap-2 min-w-[120px]">
        <div className="flex-1 h-1.5 bg-slate-200 dark:bg-slate-600 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500 rounded-full transition-all"
            style={{ width: `${Math.min(100, progress)}%` }}
          />
        </div>
        <span className="text-xs text-slate-500 w-10 text-right">{Math.round(progress)}%</span>
      </div>
    </div>
  );
}
