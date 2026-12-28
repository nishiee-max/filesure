import { describe, expect, it } from 'vitest';
import rawCompanies from '../data/companies.json';
import type { Company } from '../types/company';
import {
  clearFilters,
  countActiveFilters,
  filterCompanies,
  filterSearchResults,
  getAvailableStates,
  getAvailableStatuses,
  hasActiveFilters,
} from './filters';
import { createCompanySearchIndex, searchCompanies } from './search';

const companies = rawCompanies as Company[];
const index = createCompanySearchIndex(companies);

describe('filters', () => {
  it('returns all companies when filters are cleared', () => {
    const filtered = filterCompanies(companies, clearFilters());
    expect(filtered).toHaveLength(600);
    expect(hasActiveFilters(clearFilters())).toBe(false);
    expect(countActiveFilters(clearFilters())).toBe(0);
  });

  it('filters by Indian state (case-insensitive)', () => {
    const maharashtra = filterCompanies(companies, {
      state: 'maharashtra',
      status: 'All',
    });

    expect(maharashtra.length).toBeGreaterThan(0);
    expect(maharashtra.every((c) => c.state === 'Maharashtra')).toBe(true);
    expect(countActiveFilters({ state: 'Maharashtra', status: 'All' })).toBe(1);
  });

  it('filters by company status', () => {
    const strikeOff = filterCompanies(companies, {
      state: 'All',
      status: 'Strike Off',
    });

    expect(strikeOff.length).toBeGreaterThan(0);
    expect(strikeOff.every((c) => c.status === 'Strike Off')).toBe(true);
    expect(countActiveFilters({ state: 'All', status: 'Strike Off' })).toBe(1);
  });

  it('combines state and status filters together with AND logic', () => {
    const activeKarnataka = filterCompanies(companies, {
      state: 'Karnataka',
      status: 'Active',
    });

    expect(activeKarnataka.length).toBeGreaterThan(0);
    expect(
      activeKarnataka.every(
        (c) => c.state === 'Karnataka' && c.status === 'Active',
      ),
    ).toBe(true);
    expect(countActiveFilters({ state: 'Karnataka', status: 'Active' })).toBe(2);
    expect(hasActiveFilters({ state: 'Karnataka', status: 'Active' })).toBe(true);
  });

  it('filters search results while preserving match metadata', () => {
    const searchHits = searchCompanies(index, companies, 'Velara');
    const activeOnly = filterSearchResults(searchHits, {
      state: 'Karnataka',
      status: 'Active',
    });

    expect(activeOnly.length).toBeGreaterThan(0);
    expect(
      activeOnly.every(
        (r) => r.company.state === 'Karnataka' && r.company.status === 'Active',
      ),
    ).toBe(true);
    expect(activeOnly.every((r) => r.matchReason !== null)).toBe(true);
  });

  it('returns empty array when filter combination matches nothing', () => {
    const none = filterCompanies(companies, {
      state: 'Atlantis',
      status: 'Active',
    });
    expect(none).toHaveLength(0);
  });

  it('handles null/undefined filter input safely', () => {
    expect(filterCompanies(companies, null)).toHaveLength(600);
    expect(filterCompanies(companies, undefined)).toHaveLength(600);
    expect(countActiveFilters(null)).toBe(0);
  });

  it('lists sorted unique states and canonical statuses', () => {
    const states = getAvailableStates(companies);
    const statuses = getAvailableStatuses(companies);

    expect(states).toHaveLength(14);
    expect(states).toEqual([...states].sort((a, b) => a.localeCompare(b)));
    expect(statuses).toContain('Active');
    expect(statuses).toContain('Strike Off');
    expect(statuses).toContain('Under Liquidation');
  });
});
