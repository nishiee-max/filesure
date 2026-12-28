import { ArrowUpDown, Download, Filter, RotateCcw, X } from 'lucide-react';
import type { CompanyStatus } from '../types/company';
import {
  ALL_FILTER_VALUE,
  countActiveFilters,
  type CompanyFilters,
} from '../utils/filters';
import { formatResultCount } from '../utils/format';
import { SORT_OPTIONS, type SortOption } from '../utils/sort';

interface FilterBarProps {
  filters: CompanyFilters;
  states: string[];
  statuses: CompanyStatus[];
  sortBy: SortOption;
  shownCount: number;
  totalCount: number;
  onStateChange: (state: string) => void;
  onStatusChange: (status: CompanyStatus | typeof ALL_FILTER_VALUE) => void;
  onSortChange: (sortBy: SortOption) => void;
  onClearFilters: () => void;
  onExportFiltered: () => void;
  onExportAll: () => void;
  isSubsetView: boolean;
}

export function FilterBar({
  filters,
  states,
  statuses,
  sortBy,
  shownCount,
  totalCount,
  onStateChange,
  onStatusChange,
  onSortChange,
  onClearFilters,
  onExportFiltered,
  onExportAll,
  isSubsetView,
}: FilterBarProps) {
  const activeCount = countActiveFilters(filters);
  const stateActive = filters.state !== ALL_FILTER_VALUE;
  const statusActive = filters.status !== ALL_FILTER_VALUE;

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-200/40">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Controls group */}
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <Filter className="h-3.5 w-3.5 text-indigo-600" />
            <span>Filters</span>
            {activeCount > 0 && (
              <span className="ml-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-indigo-600 px-1.5 text-[11px] font-bold text-white">
                {activeCount}
              </span>
            )}
          </div>

          {/* State selector */}
          <div className="flex items-center gap-2">
            <label
              htmlFor="state-filter"
              className="text-xs font-medium text-slate-500 sm:sr-only"
            >
              State
            </label>
            <select
              id="state-filter"
              aria-label="Filter by state"
              value={filters.state}
              onChange={(e) => onStateChange(e.target.value)}
              className={`w-full rounded-xl border px-3 py-2 text-sm font-medium transition-colors focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 sm:w-48 ${
                stateActive
                  ? 'border-indigo-300 bg-indigo-50/60 text-indigo-900'
                  : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-slate-300 hover:bg-white'
              }`}
            >
              <option value={ALL_FILTER_VALUE}>All states</option>
              {states.map((state) => (
                <option key={state} value={state}>
                  {state}
                </option>
              ))}
            </select>
          </div>

          {/* Status selector */}
          <div className="flex items-center gap-2">
            <label
              htmlFor="status-filter"
              className="text-xs font-medium text-slate-500 sm:sr-only"
            >
              Status
            </label>
            <select
              id="status-filter"
              aria-label="Filter by company status"
              value={filters.status}
              onChange={(e) =>
                onStatusChange(
                  e.target.value as CompanyStatus | typeof ALL_FILTER_VALUE,
                )
              }
              className={`w-full rounded-xl border px-3 py-2 text-sm font-medium transition-colors focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 sm:w-44 ${
                statusActive
                  ? 'border-indigo-300 bg-indigo-50/60 text-indigo-900'
                  : 'border-slate-200 bg-slate-50/60 text-slate-700 hover:border-slate-300 hover:bg-white'
              }`}
            >
              <option value={ALL_FILTER_VALUE}>All statuses</option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {/* Sort selector */}
          <div className="flex items-center gap-2 sm:pl-1">
            <ArrowUpDown
              className="hidden h-3.5 w-3.5 text-slate-400 sm:block"
              aria-hidden="true"
            />
            <label
              htmlFor="sort-select"
              className="text-xs font-medium text-slate-500 sm:sr-only"
            >
              Sort by
            </label>
            <select
              id="sort-select"
              aria-label="Sort companies"
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-white focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/10 sm:w-48"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  Sort: {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Result count, clear filters & CSV export */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-3 lg:justify-end lg:border-t-0 lg:pt-0">
          <p className="text-sm font-medium text-slate-600" aria-live="polite">
            {formatResultCount(shownCount, totalCount)}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            {activeCount > 0 && (
              <button
                type="button"
                onClick={onClearFilters}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear filters
              </button>
            )}

            {isSubsetView && (
              <button
                type="button"
                onClick={onExportAll}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-indigo-300 hover:bg-indigo-50/70 hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                title={`Download all ${totalCount} companies as CSV`}
              >
                <Download className="h-3.5 w-3.5" />
                <span>All ({totalCount})</span>
              </button>
            )}

            <button
              type="button"
              onClick={onExportFiltered}
              disabled={shownCount === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm shadow-indigo-200 transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none"
              title={
                shownCount === 0
                  ? 'No matching companies to export'
                  : isSubsetView
                    ? `Download ${shownCount} filtered companies as CSV`
                    : `Download all ${totalCount} companies as CSV`
              }
            >
              <Download className="h-3.5 w-3.5" />
              <span>
                Export CSV ({isSubsetView ? shownCount : totalCount})
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Active filter indicator pills */}
      {activeCount > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
          <span className="text-xs font-medium text-slate-400">Active:</span>
          {stateActive && (
            <button
              type="button"
              onClick={() => onStateChange(ALL_FILTER_VALUE)}
              className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-600/20 transition-colors hover:bg-indigo-100"
            >
              <span>State: {filters.state}</span>
              <X className="h-3 w-3" />
            </button>
          )}
          {statusActive && (
            <button
              type="button"
              onClick={() => onStatusChange(ALL_FILTER_VALUE)}
              className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-600/20 transition-colors hover:bg-indigo-100"
            >
              <span>Status: {filters.status}</span>
              <X className="h-3 w-3" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
