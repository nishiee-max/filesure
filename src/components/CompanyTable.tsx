import {
  Calendar,
  ChevronRight,
  History,
  MapPin,
} from 'lucide-react';
import { formatDate, formatIdentifier } from '../utils/format';
import type { CompanyFilters } from '../utils/filters';
import type { CompanySearchResult } from '../utils/search';
import { EmptyState } from './EmptyState';
import { StatusBadge } from './StatusBadge';

interface CompanyTableProps {
  results: CompanySearchResult[];
  selectedCompanyId: string | null;
  query: string;
  filters: CompanyFilters;
  isLoading?: boolean;
  onSelectCompany: (result: CompanySearchResult) => void;
  onClearSearch: () => void;
  onClearFilters: () => void;
  onResetAll: () => void;
  onTryQuery: (query: string) => void;
}

function MatchBadge({ result }: { result: CompanySearchResult }) {
  if (result.matchReason === 'oldName' && result.matchedOldName) {
    return (
      <span className="mt-1 inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700 ring-1 ring-inset ring-blue-600/15">
        <History className="h-3 w-3 shrink-0" />
        <span>Former name: {result.matchedOldName}</span>
      </span>
    );
  }
  if (result.matchReason === 'id') {
    return (
      <span className="mt-1 inline-flex items-center rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-medium text-indigo-700 ring-1 ring-inset ring-indigo-600/15">
        Matched {result.company.idType}
      </span>
    );
  }
  return null;
}

function TableSkeleton() {
  return (
    <div
      className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm"
      aria-busy="true"
      aria-label="Loading companies"
    >
      <div className="divide-y divide-slate-100">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="flex animate-pulse items-center justify-between gap-4 p-4 sm:px-6"
          >
            <div className="flex-1 space-y-2">
              <div className="h-4 w-56 rounded bg-slate-200" />
              <div className="h-3 w-36 rounded bg-slate-100" />
            </div>
            <div className="hidden h-5 w-20 rounded-full bg-slate-100 sm:block" />
            <div className="h-4 w-24 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function CompanyTable({
  results,
  selectedCompanyId,
  query,
  filters,
  isLoading = false,
  onSelectCompany,
  onClearSearch,
  onClearFilters,
  onResetAll,
  onTryQuery,
}: CompanyTableProps) {
  if (isLoading) {
    return <TableSkeleton />;
  }

  if (results.length === 0) {
    return (
      <EmptyState
        query={query}
        filters={filters}
        onClearSearch={onClearSearch}
        onClearFilters={onClearFilters}
        onResetAll={onResetAll}
        onTryQuery={onTryQuery}
      />
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-200/40">
      {/* Desktop table */}
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full min-w-[780px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th scope="col" className="px-6 py-3.5">
                Company Name
              </th>
              <th scope="col" className="px-4 py-3.5">
                CIN / LLPIN
              </th>
              <th scope="col" className="px-4 py-3.5">
                Type
              </th>
              <th scope="col" className="px-4 py-3.5">
                Location
              </th>
              <th scope="col" className="px-4 py-3.5">
                Status
              </th>
              <th scope="col" className="px-4 py-3.5">
                Incorporated
              </th>
              <th scope="col" className="w-10 px-4 py-3.5">
                <span className="sr-only">Open details</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {results.map((result) => {
              const { company } = result;
              const isSelected = selectedCompanyId === company.id;

              return (
                <tr
                  key={company.id}
                  onClick={() => onSelectCompany(result)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectCompany(result);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-pressed={isSelected}
                  className={`group cursor-pointer transition-colors focus:outline-none focus-visible:bg-indigo-50/70 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500 ${
                    isSelected
                      ? 'bg-indigo-50/70'
                      : 'hover:bg-slate-50/90'
                  }`}
                >
                  <td className="px-6 py-4 align-top">
                    <div className="font-semibold text-slate-900 transition-colors group-hover:text-indigo-700">
                      {company.name}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {company.industry}
                    </div>
                    <MatchBadge result={result} />
                  </td>
                  <td className="px-4 py-4 align-top">
                    <span className="font-mono text-xs font-medium text-slate-700">
                      {formatIdentifier(company.cinOrLlpin)}
                    </span>
                    <div className="mt-0.5 text-[11px] font-medium text-slate-400">
                      {company.idType}
                    </div>
                  </td>
                  <td className="px-4 py-4 align-top">
                    <span className="inline-flex whitespace-nowrap rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                      {company.entityType}
                    </span>
                  </td>
                  <td className="px-4 py-4 align-top">
                    <div className="font-medium text-slate-800">
                      {company.city}
                    </div>
                    <div className="text-xs text-slate-500">{company.state}</div>
                  </td>
                  <td className="px-4 py-4 align-top">
                    <StatusBadge status={company.status} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 align-top text-xs font-medium text-slate-600">
                    {formatDate(company.incorporationDate)}
                  </td>
                  <td className="px-4 py-4 align-middle text-right">
                    <ChevronRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-indigo-500" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Tablet & mobile card list */}
      <div className="divide-y divide-slate-100 lg:hidden">
        {results.map((result) => {
          const { company } = result;
          const isSelected = selectedCompanyId === company.id;

          return (
            <button
              key={company.id}
              type="button"
              onClick={() => onSelectCompany(result)}
              className={`block w-full p-4 text-left transition-colors ${
                isSelected ? 'bg-indigo-50/70' : 'hover:bg-slate-50'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="font-semibold leading-snug text-slate-900">
                    {company.name}
                  </div>
                  <div className="mt-0.5 font-mono text-xs text-slate-500">
                    {formatIdentifier(company.cinOrLlpin)}
                  </div>
                </div>
                <StatusBadge status={company.status} />
              </div>

              <MatchBadge result={result} />

              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                  {company.entityType}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {company.city}, {company.state}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  {formatDate(company.incorporationDate)}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
