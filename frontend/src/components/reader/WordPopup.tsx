import { useEffect, useRef } from 'react';
import { Volume2 } from 'lucide-react';
import clsx from 'clsx';
import type { TranslationResult, AiProvider } from '../../types';

interface WordPopupProps {
  result: TranslationResult | null;
  loading: boolean;
  provider: AiProvider;
  providers: { id: AiProvider; name: string; available: boolean }[];
  onProviderChange: (p: AiProvider) => void;
  onSave: () => void;
  onClose: () => void;
  saved: boolean;
  position: { x: number; y: number };
}

function speak(text: string, lang = 'en-US') {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    window.speechSynthesis.speak(utterance);
  }
}

export default function WordPopup({
  result,
  loading,
  provider,
  providers,
  onProviderChange,
  onSave,
  onClose,
  saved,
  position,
}: WordPopupProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [onClose]);

  const style: React.CSSProperties = {
    position: 'fixed',
    left: Math.min(position.x, window.innerWidth - 360),
    top: Math.min(position.y + 8, window.innerHeight - 400),
    zIndex: 1000,
  };

  return (
    <div
      ref={ref}
      style={style}
      className="w-[340px] max-w-[calc(100vw-2rem)] bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-600 overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 py-2 bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-600">
        <select
          value={provider}
          onChange={(e) => onProviderChange(e.target.value as AiProvider)}
          className="text-xs bg-transparent border border-slate-300 dark:border-slate-500 rounded px-2 py-1 dark:text-slate-200"
        >
          {providers.map((p) => (
            <option key={p.id} value={p.id} disabled={!p.available}>
              {p.name} {!p.available ? '(indisponibil)' : ''}
            </option>
          ))}
        </select>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-lg leading-none">&times;</button>
      </div>

      <div className="p-4 space-y-3">
        {loading ? (
          <div className="flex items-center justify-center py-6">
            <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : result ? (
          <>
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold text-blue-600 dark:text-blue-400">{result.word}</h3>
              <button
                onClick={() => speak(result.word)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-500"
                title="Pronunție"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 italic">{result.pronunciationHint}</p>
            <p className="text-base font-medium text-emerald-600 dark:text-emerald-400">{result.translation}</p>

            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-700">
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Context (EN)</p>
                <p className="text-sm leading-relaxed">{result.contextSentence}</p>
                <button
                  onClick={() => speak(result.contextSentence)}
                  className="mt-1 flex items-center gap-1 text-xs text-blue-500 hover:underline"
                >
                  <Volume2 className="w-3 h-3" /> Ascultă propoziția
                </button>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase mb-1">Traducere (RO)</p>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{result.contextTranslation}</p>
                <button
                  onClick={() => speak(result.contextTranslation, 'ro-RO')}
                  className="mt-1 flex items-center gap-1 text-xs text-blue-500 hover:underline"
                >
                  <Volume2 className="w-3 h-3" /> Ascultă traducerea
                </button>
              </div>
            </div>

            <button
              onClick={onSave}
              disabled={saved}
              className={clsx(
                'w-full py-2.5 rounded-lg text-sm font-semibold transition-colors',
                saved
                  ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 cursor-default'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              )}
            >
              {saved ? '✓ Salvat în vocabular' : 'Salvează în vocabular'}
            </button>
          </>
        ) : null}
      </div>
    </div>
  );
}
