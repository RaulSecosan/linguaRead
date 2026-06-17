import { useState, useEffect } from 'react';
import { Sun, Moon, Cpu, Cloud } from 'lucide-react';
import clsx from 'clsx';
import { useSettingsStore } from '../store/settingsStore';
import { aiApi } from '../api/client';
import type { AiProvider } from '../types';

export default function SettingsPage() {
  const { theme, fontSize, pageWidth, aiProvider, setTheme, setFontSize, setPageWidth, setAiProvider } = useSettingsStore();
  const [providers, setProviders] = useState<{ id: AiProvider; name: string; available: boolean }[]>([]);

  useEffect(() => {
    aiApi.providers().then((p) => setProviders(p.providers));
  }, []);

  return (
    <div className="p-4 md:p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Setări</h1>

      <section className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5 mb-4">
        <h2 className="font-semibold mb-4">Aspect reader</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm">Temă</span>
            <div className="flex gap-2">
              <button
                onClick={() => setTheme('light')}
                className={clsx('flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm', theme === 'light' ? 'bg-blue-100 text-blue-700' : 'border border-slate-200 dark:border-slate-600')}
              >
                <Sun className="w-4 h-4" /> Light
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={clsx('flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm', theme === 'dark' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' : 'border border-slate-200 dark:border-slate-600')}
              >
                <Moon className="w-4 h-4" /> Dark
              </button>
            </div>
          </div>
          <div>
            <label className="text-sm block mb-1">Mărime text: {fontSize}px</label>
            <input type="range" min={12} max={32} value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="w-full" />
          </div>
          <div>
            <label className="text-sm block mb-1">Lățime pagină: {pageWidth}px</label>
            <input type="range" min={480} max={960} step={40} value={pageWidth} onChange={(e) => setPageWidth(Number(e.target.value))} className="w-full" />
          </div>
        </div>
      </section>

      <section className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5 mb-4">
        <h2 className="font-semibold mb-4">Motor AI (traduceri, rezumate, coach)</h2>
        <div className="space-y-2">
          {providers.map((p) => (
            <button
              key={p.id}
              onClick={() => p.available && setAiProvider(p.id)}
              disabled={!p.available}
              className={clsx(
                'w-full flex items-center gap-3 p-4 rounded-lg border text-left transition-colors',
                aiProvider === p.id ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-slate-200 dark:border-slate-600',
                !p.available && 'opacity-50 cursor-not-allowed'
              )}
            >
              {p.id === 'openai' ? <Cloud className="w-5 h-5 text-green-500" /> : <Cpu className="w-5 h-5 text-purple-500" />}
              <div>
                <p className="font-medium text-sm">{p.name}</p>
                <p className="text-xs text-slate-400">{p.available ? 'Disponibil' : 'Indisponibil — verifică configurarea'}</p>
              </div>
              {aiProvider === p.id && <span className="ml-auto text-blue-600 text-xs font-bold">ACTIV</span>}
            </button>
          ))}
        </div>
        <p className="text-xs text-slate-400 mt-3">
          GPT: setează OPENAI_API_KEY în backend/.env · Ollama: rulează <code className="bg-slate-100 dark:bg-slate-700 px-1 rounded">ollama run mistral:7b</code>
        </p>
      </section>

      <section className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 p-5">
        <h2 className="font-semibold mb-2">Despre LinguaRead</h2>
        <p className="text-sm text-slate-500 leading-relaxed">
          Aplicație pentru învățarea englezei prin citirea cărților digitale.
          Suportă PDF, EPUB, TXT cu traducere contextuală AI, vocabular, flashcards și monitorizare progres.
        </p>
      </section>
    </div>
  );
}
