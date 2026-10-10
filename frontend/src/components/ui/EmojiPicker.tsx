import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { EMOJI_CATEGORIES, searchEmojis, type EmojiEntry } from '../../lib/emojiRegistry';
import { Icon } from './Icon';

/** Searchable, categorized emoji picker (general Unicode library). */
export function EmojiPicker({
  onSelect,
  onClose,
}: {
  onSelect: (char: string) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState(EMOJI_CATEGORIES[0].id);
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('keydown', onKey);
    // Defer so the opening click doesn't immediately close it.
    const t = window.setTimeout(() => document.addEventListener('mousedown', onClick), 0);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
      window.clearTimeout(t);
    };
  }, [onClose]);

  const emojis: EmojiEntry[] = query
    ? searchEmojis(query)
    : EMOJI_CATEGORIES.find((c) => c.id === cat)?.emojis ?? [];

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="Emoji picker"
      className="glass-strong absolute bottom-14 right-0 z-30 w-72 p-3 shadow-glass"
    >
      <div className="mb-2 flex items-center gap-2">
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search emoji…"
          aria-label="Search emoji"
          className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-violet/70"
        />
        <button type="button" onClick={onClose} aria-label="Close emoji picker" className="text-slate-400 hover:text-white">
          <Icon name="close" size={18} />
        </button>
      </div>

      {!query && (
        <div className="mb-2 flex gap-1 overflow-x-auto pb-1">
          {EMOJI_CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCat(c.id)}
              className={clsx(
                'whitespace-nowrap rounded-md px-2 py-1 text-[11px] transition',
                c.id === cat ? 'bg-accent-violet/20 text-white' : 'text-slate-400 hover:text-slate-200'
              )}
            >
              {c.label}
            </button>
          ))}
        </div>
      )}

      <div className="grid max-h-48 grid-cols-7 gap-1 overflow-y-auto">
        {emojis.map((e, i) => (
          <button
            key={`${e.char}-${i}`}
            type="button"
            title={e.name}
            onClick={() => onSelect(e.char)}
            className="grid h-8 w-8 place-items-center rounded-md text-lg transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-violet/70"
          >
            {e.char}
          </button>
        ))}
        {emojis.length === 0 && (
          <p className="col-span-7 py-6 text-center text-xs text-slate-500">No emoji found</p>
        )}
      </div>
    </div>
  );
}
