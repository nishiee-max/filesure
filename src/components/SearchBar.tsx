import { useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
}

const SAMPLE_QUERIES = [
  { label: 'Velara Cloud', hint: 'Similar names' },
  { label: 'Velra Clud Technologes', hint: 'Typo search' },
  { label: 'SilverOak Freight', hint: 'Previous name' },
  { label: 'U72900KA2011PTC090001', hint: 'CIN' },
  { label: 'BAZ-9001', hint: 'LLPIN' },
] as const;

export function SearchBar({ value, onChange, onClear }: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  // Press "/" anywhere outside an input to quickly jump into the search bar.
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      const isEditable =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;
      if (isEditable) return;

      event.preventDefault();
      event.stopPropagation();
      inputRef.current?.focus();
    }

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () =>
      window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, []);

  return (
    <div className="space-y-3">
      <div className="relative">
        <label htmlFor="company-search" className="sr-only">
          Search companies by name, previous name, CIN, or LLPIN
        </label>
        <Search
          className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          id="company-search"
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Search by company name, previous name, CIN or LLPIN..."
          autoComplete="off"
          spellCheck={false}
          className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-12 pr-20 text-sm text-slate-900 shadow-sm shadow-slate-200/60 transition-all placeholder:text-slate-400 hover:border-slate-300 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 sm:py-4 sm:text-base"
        />

        <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
          {value ? (
            <button
              type="button"
              onClick={() => {
                onClear();
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <kbd
              title="Press / to search"
              className="hidden rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-400 sm:inline-block"
            >
              /
            </kbd>
          )}
        </div>
      </div>

      {/* Helpful sample queries so users can instantly test fuzzy, old-name, and ID search */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-medium text-slate-500">Try:</span>
        {SAMPLE_QUERIES.map((sample) => (
          <button
            key={sample.label}
            type="button"
            onClick={() => onChange(sample.label)}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-slate-700 transition-all hover:border-indigo-300 hover:bg-indigo-50/60 hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <span className="font-medium">{sample.label}</span>
            <span className="text-[10px] text-slate-400">{sample.hint}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
