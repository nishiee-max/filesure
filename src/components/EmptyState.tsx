import { RotateCcw, SearchX, Sparkles, X } from 'lucide-react';
import {
  ALL_FILTER_VALUE,
  type CompanyFilters,
} from '../utils/filters';

interface EmptyStateProps {
  query: string;
  filters: CompanyFilters;
  onClearSearch: () => void;
  onClearFilters: () => void;
  onResetAll: () => void;
  onTryQuery: (query: string) => void;
}

const RECOVERY_SUGGESTIONS = [
  'Velara Cloud',
  'SilverOak Freight',
  'Navya Finserve',
  'BAZ-9001',
] as const;

export function EmptyState({
  query,
  filters,
  onClearSearch,
  onClearFilters,
  onResetAll,
  onTryQuery,
}: EmptyStateProps) {
  const trimmedQuery = query.trim();
  const hasQuery = trimmedQuery.length > 0;
  const hasState = filters.state !== ALL_FILTER_VALUE;
  const hasStatus = filters.status !== ALL_FILTER_VALUE;
  const hasFilters = hasState || hasStatus;

  const activeDetails: string[] = [];
  if (hasQuery) activeDetails.push(`"${trimmedQuery}"`);
  if (hasState) activeDetails.push(`state "${filters.state}"`);
  if (hasStatus) activeDetails.push(`status "${filters.status}"`);

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center sm:py-16">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-500 ring-1 ring-inset ring-indigo-600/15">
        <SearchX className="h-7 w-7" />
      </div>

      <h3 className="mt-4 text-lg font-semibold text-slate-900">
        No matching companies found
      </h3>

      <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-500">
        {activeDetails.length > 0 ? (
          <>
            We couldn&apos;t find any fictional company matching{' '}
            <span className="font-medium text-slate-700">
              {activeDetails.join(' with ')}
            </span>
            . Try adjusting your spelling, searching a previous name or
            CIN/LLPIN, or loosening your filters.
          </>
        ) : (
          'No records are currently available. Try resetting your search and filters.'
        )}
      </p>

      {/* Contextual recovery actions */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        {hasQuery && (
          <button
            type="button"
            onClick={onClearSearch}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            <X className="h-3.5 w-3.5" />
            Clear search
          </button>
        )}

        {hasFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset filters
          </button>
        )}

        <button
          type="button"
          onClick={onResetAll}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/20"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {hasQuery && hasFilters ? 'Reset search & filters' : 'Show all companies'}
        </button>
      </div>

      {/* Quick suggestions */}
      <div className="mt-8 border-t border-slate-100 pt-5">
        <p className="flex items-center justify-center gap-1.5 text-xs font-medium text-slate-500">
          <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
          Try one of these sample lookups:
        </p>
        <div className="mt-2.5 flex flex-wrap justify-center gap-2">
          {RECOVERY_SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => onTryQuery(suggestion)}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
