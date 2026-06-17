import { useMemo, useCallback } from 'react';
import clsx from 'clsx';

interface TextReaderProps {
  text: string;
  savedWords: string[];
  fontSize: number;
  fontFamily: string;
  pageWidth: number;
  theme: 'light' | 'dark';
  onWordClick: (word: string, sentence: string, event: React.MouseEvent) => void;
  onScroll: (scrollPercent: number) => void;
}

function extractSentence(paragraph: string, word: string): string {
  const sentences = paragraph.split(/(?<=[.!?])\s+/);
  const found = sentences.find((s) => s.toLowerCase().includes(word.toLowerCase()));
  return found || paragraph.slice(0, 200);
}

function tokenizeParagraph(
  paragraph: string,
  savedWords: Set<string>,
  onWordClick: TextReaderProps['onWordClick']
) {
  const parts = paragraph.split(/(\s+|[^\w\s']+)/);
  return parts.map((part, i) => {
    const isWord = /^[a-zA-Z']+$/.test(part);
    if (!isWord) return <span key={i}>{part}</span>;

    const isHighlighted = savedWords.has(part.toLowerCase());
    return (
      <span
        key={i}
        className={clsx('word-token', isHighlighted && 'word-highlight')}
        onClick={(e) => {
          e.stopPropagation();
          onWordClick(part, extractSentence(paragraph, part), e);
        }}
      >
        {part}
      </span>
    );
  });
}

export default function TextReader({
  text,
  savedWords,
  fontSize,
  fontFamily,
  pageWidth,
  theme,
  onWordClick,
  onScroll,
}: TextReaderProps) {
  const savedSet = useMemo(() => new Set(savedWords.map((w) => w.toLowerCase())), [savedWords]);
  const paragraphs = useMemo(() => text.split(/\n\n+/).filter(Boolean), [text]);

  const handleScroll = useCallback(
    (e: React.UIEvent<HTMLDivElement>) => {
      const el = e.currentTarget;
      const percent = (el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100;
      onScroll(Number.isNaN(percent) ? 0 : percent);
    },
    [onScroll]
  );

  return (
    <div
      className={clsx('flex-1 overflow-y-auto px-4 py-8', theme === 'dark' ? 'bg-slate-900' : 'bg-white')}
      onScroll={handleScroll}
    >
      <article
        className="reader-content mx-auto"
        style={{ maxWidth: pageWidth, fontSize, fontFamily }}
      >
        {paragraphs.map((para, idx) => (
          <p key={idx} className="mb-4">
            {tokenizeParagraph(para, savedSet, onWordClick)}
          </p>
        ))}
      </article>
    </div>
  );
}
