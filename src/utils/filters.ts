import {
  COMPANY_STATUSES,
  type Company,
  type CompanyStatus,
} from '../types/company';
import type { CompanySearchResult } from './search';

export const ALL_FILTER_VALUE = 'All';

/** Active filter state selected by the user. */
export interface CompanyFilters {
  state: string;
  status: CompanyStatus | typeof ALL_FILTER_VALUE;
}

/** Returns a fresh copy of the unfiltered defaults. */
export function clearFilters(): CompanyFilters {
  return {
    state: ALL_FILTER_VALUE,
    status: ALL_FILTER_VALUE,
  };
}

/** Check whether a single company satisfies all active filters. */
export function matchesFilters(
  company: Company,
  filters: Partial<CompanyFilters> | null | undefined,
): boolean {
  if (!filters) return true;

  const stateFilter = filters.state?.trim() ?? '';
  if (
    stateFilter !== '' &&
    stateFilter.toLowerCase() !== ALL_FILTER_VALUE.toLowerCase() &&
    company.state.toLowerCase() !== stateFilter.toLowerCase()
  ) {
    return false;
  }

  const statusFilter = filters.status?.trim() ?? '';
  if (
    statusFilter !== '' &&
    statusFilter.toLowerCase() !== ALL_FILTER_VALUE.toLowerCase() &&
    company.status.toLowerCase() !== statusFilter.toLowerCase()
  ) {
    return false;
  }

  return true;
}

/** Filter raw company records by state and status. */
export function filterCompanies(
  companies: Company[],
  filters: Partial<CompanyFilters> | null | undefined,
): Company[] {
  return companies.filter((company) => matchesFilters(company, filters));
}

/** Filter search results while keeping their match metadata intact. */
export function filterSearchResults(
  results: CompanySearchResult[],
  filters: Partial<CompanyFilters> | null | undefined,
): CompanySearchResult[] {
  return results.filter((result) => matchesFilters(result.company, filters));
}

/** Count how many filters are currently active (0, 1, or 2). */
export function countActiveFilters(
  filters: Partial<CompanyFilters> | null | undefined,
): number {
  if (!filters) return 0;

  let count = 0;
  const stateFilter = filters.state?.trim() ?? '';
  if (
    stateFilter !== '' &&
    stateFilter.toLowerCase() !== ALL_FILTER_VALUE.toLowerCase()
  ) {
    count++;
  }

  const statusFilter = filters.status?.trim() ?? '';
  if (
    statusFilter !== '' &&
    statusFilter.toLowerCase() !== ALL_FILTER_VALUE.toLowerCase()
  ) {
    count++;
  }

  return count;
}

/** True when at least one state or status filter is applied. */
export function hasActiveFilters(
  filters: Partial<CompanyFilters> | null | undefined,
): boolean {
  return countActiveFilters(filters) > 0;
}

/** Extract sorted unique state names present in the dataset. */
export function getAvailableStates(companies: Company[]): string[] {
  const unique = new Set<string>();
  for (const company of companies) {
    if (company.state.trim()) unique.add(company.state.trim());
  }
  return Array.from(unique).sort((a, b) => a.localeCompare(b));
}

/** Return statuses present in the dataset in canonical display order. */
export function getAvailableStatuses(companies: Company[]): CompanyStatus[] {
  const present = new Set<string>(companies.map((c) => c.status));
  return COMPANY_STATUSES.filter((status) => present.has(status));
}
