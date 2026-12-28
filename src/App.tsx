import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import rawCompanies from './data/companies.json';
import type { Company, CompanyStatus } from './types/company';
import {
  buildCsvFilename,
  exportCompaniesToCsv,
} from './utils/exportCsv';
import {
  clearFilters,
  filterSearchResults,
  getAvailableStates,
  getAvailableStatuses,
  hasActiveFilters,
  type ALL_FILTER_VALUE,
  type CompanyFilters,
} from './utils/filters';
import {
  createCompanySearchIndex,
  searchCompanies,
  type CompanySearchResult,
} from './utils/search';
import { sortSearchResults, type SortOption } from './utils/sort';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { FilterBar } from './components/FilterBar';
import { CompanyTable } from './components/CompanyTable';
import { CompanyDrawer } from './components/CompanyDrawer';
import { Pagination } from './components/Pagination';

const COMPANIES = rawCompanies as Company[];

function App() {
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState<CompanyFilters>(() => clearFilters());
  const [sortBy, setSortBy] = useState<SortOption>('name-asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [selectedResult, setSelectedResult] =
    useState<CompanySearchResult | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  // Auto-dismiss export confirmation after 3.5 seconds.
  useEffect(() => {
    if (!exportNotice) return;
    const timer = window.setTimeout(() => setExportNotice(null), 3500);
    return () => window.clearTimeout(timer);
  }, [exportNotice]);

  // Build Fuse.js index and filter options once.
  const searchIndex = useMemo(() => createCompanySearchIndex(COMPANIES), []);
  const availableStates = useMemo(() => getAvailableStates(COMPANIES), []);
  const availableStatuses = useMemo(
    () => getAvailableStatuses(COMPANIES),
    [],
  );

  // Run search -> filter -> sort pipeline using core Milestone 3 utilities.
  const processedResults = useMemo(() => {
    const searched = searchCompanies(searchIndex, COMPANIES, query);
    const filtered = filterSearchResults(searched, filters);
    return sortSearchResults(filtered, sortBy);
  }, [searchIndex, query, filters, sortBy]);

  const isSubsetView = query.trim().length > 0 || hasActiveFilters(filters);

  const totalPages = Math.max(1, Math.ceil(processedResults.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const pagedResults = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return processedResults.slice(start, start + pageSize);
  }, [processedResults, safePage, pageSize]);

  function handleQueryChange(nextQuery: string) {
    setQuery(nextQuery);
    setCurrentPage(1);
    setSortBy(nextQuery.trim() ? 'relevance' : 'name-asc');
  }

  function handleStateChange(state: string) {
    setFilters((prev) => ({ ...prev, state }));
    setCurrentPage(1);
  }

  function handleStatusChange(
    status: CompanyStatus | typeof ALL_FILTER_VALUE,
  ) {
    setFilters((prev) => ({ ...prev, status }));
    setCurrentPage(1);
  }

  function handleSortChange(nextSort: SortOption) {
    setSortBy(nextSort);
    setCurrentPage(1);
  }

  function handleClearFilters() {
    setFilters(clearFilters());
    setCurrentPage(1);
  }

  function handleResetAll() {
    setQuery('');
    setFilters(clearFilters());
    setSortBy('name-asc');
    setCurrentPage(1);
  }

  function handlePageSizeChange(nextSize: number) {
    setPageSize(nextSize);
    setCurrentPage(1);
  }

  function handleExportFiltered() {
    const records = processedResults.map((item) => item.company);
    const filename = buildCsvFilename(
      isSubsetView ? 'filesure-filtered' : 'filesure-all-companies',
    );
    const ok = exportCompaniesToCsv(records, filename);
    if (ok) {
      const noun = records.length === 1 ? 'company' : 'companies';
      setExportNotice(`Exported ${records.length} ${noun} to ${filename}`);
    }
  }

  function handleExportAll() {
    const filename = buildCsvFilename('filesure-all-companies');
    const ok = exportCompaniesToCsv(COMPANIES, filename);
    if (ok) {
      setExportNotice(
        `Exported all ${COMPANIES.length} companies to ${filename}`,
      );
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Header totalCompanies={COMPANIES.length} />

      <main
        id="directory"
        className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8 lg:py-10"
      >
        {/* Hero search section */}
        <section className="rounded-3xl border border-slate-200/80 bg-gradient-to-b from-white to-slate-50/70 p-6 shadow-sm shadow-slate-200/40 sm:p-8">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Search Indian companies with confidence
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
              Typo-tolerant lookup across {COMPANIES.length} fictional corporate
              and LLP records — including previous names, CIN/LLPIN IDs, state,
              and status filters.
            </p>
          </div>

          <div className="mt-6">
            <SearchBar
              value={query}
              onChange={handleQueryChange}
              onClear={() => handleQueryChange('')}
            />
          </div>
        </section>

        {/* Filters, sorting & CSV export */}
        <FilterBar
          filters={filters}
          states={availableStates}
          statuses={availableStatuses}
          sortBy={sortBy}
          shownCount={processedResults.length}
          totalCount={COMPANIES.length}
          onStateChange={handleStateChange}
          onStatusChange={handleStatusChange}
          onSortChange={handleSortChange}
          onClearFilters={handleClearFilters}
          onExportFiltered={handleExportFiltered}
          onExportAll={handleExportAll}
          isSubsetView={isSubsetView}
        />

        {/* Export confirmation banner */}
        {exportNotice && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-900"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{exportNotice}</span>
            </div>
            <button
              type="button"
              onClick={() => setExportNotice(null)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-emerald-700 hover:bg-emerald-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Company results & enhanced empty state */}
        <CompanyTable
          results={pagedResults}
          selectedCompanyId={selectedResult?.company.id ?? null}
          query={query}
          filters={filters}
          onSelectCompany={setSelectedResult}
          onClearSearch={() => handleQueryChange('')}
          onClearFilters={handleClearFilters}
          onResetAll={handleResetAll}
          onTryQuery={handleQueryChange}
        />

        {/* Pagination */}
        <Pagination
          currentPage={safePage}
          totalItems={processedResults.length}
          pageSize={pageSize}
          onPageChange={(page) => {
            setCurrentPage(page);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onPageSizeChange={handlePageSizeChange}
        />
      </main>

      {/* Slide-over Company Detail Drawer */}
      <CompanyDrawer
        result={selectedResult}
        onClose={() => setSelectedResult(null)}
      />

      <footer className="mt-10 border-t border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>
            <strong className="text-slate-700">FileSure</strong> — College
            take-home assignment built with React, Vite, TypeScript, Tailwind
            CSS & Fuse.js.
          </p>
          <p>All 600 companies are synthetic fictional data, not MCA records.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
