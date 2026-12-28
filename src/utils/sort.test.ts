import { describe, expect, it } from 'vitest';
import rawCompanies from '../data/companies.json';
import type { Company } from '../types/company';
import { filterSearchResults } from './filters';
import type { CompanySearchResult } from './search';
import { sortSearchResults } from './sort';

const companies = rawCompanies as Company[];

function toResults(list: Company[]): CompanySearchResult[] {
  return list.map((company) => ({
    company,
    score: null,
    matchReason: null,
    matchedOldName: null,
  }));
}

describe('sortSearchResults', () => {
  it('sorts alphabetically A-Z and Z-A without mutating input', () => {
    const sample = toResults(companies.slice(0, 15));
    const originalFirstId = sample[0].company.id;

    const asc = sortSearchResults(sample, 'name-asc');
    const desc = sortSearchResults(sample, 'name-desc');

    expect(sample[0].company.id).toBe(originalFirstId);
    expect(asc[0].company.name.localeCompare(asc[1].company.name)).toBeLessThanOrEqual(0);
    expect(desc[0].company.name.localeCompare(desc[1].company.name)).toBeGreaterThanOrEqual(0);
    expect(asc[0].company.id).toBe(desc[desc.length - 1].company.id);
  });

  it('sorts by incorporation date (newest and oldest first)', () => {
    const sample = toResults(companies.slice(0, 25));

    const newest = sortSearchResults(sample, 'date-desc');
    const oldest = sortSearchResults(sample, 'date-asc');

    expect(
      Date.parse(newest[0].company.incorporationDate),
    ).toBeGreaterThanOrEqual(
      Date.parse(newest[newest.length - 1].company.incorporationDate),
    );
    expect(
      Date.parse(oldest[0].company.incorporationDate),
    ).toBeLessThanOrEqual(
      Date.parse(oldest[oldest.length - 1].company.incorporationDate),
    );
  });

  it('preserves relevance score ordering when sortBy is relevance', () => {
    const sample: CompanySearchResult[] = [
      { company: companies[0], score: 0.4, matchReason: 'name', matchedOldName: null },
      { company: companies[1], score: 0.0, matchReason: 'id', matchedOldName: null },
      { company: companies[2], score: 0.15, matchReason: 'oldName', matchedOldName: 'Old' },
    ];

    const sorted = sortSearchResults(sample, 'relevance');
    expect(sorted.map((r) => r.score)).toEqual([0.0, 0.15, 0.4]);
  });

  it('works cleanly with active filters', () => {
    const filtered = filterSearchResults(toResults(companies), {
      state: 'Karnataka',
      status: 'Active',
    });
    const sorted = sortSearchResults(filtered, 'date-desc');

    expect(sorted.length).toBe(filtered.length);
    for (let i = 1; i < sorted.length; i++) {
      expect(
        Date.parse(sorted[i - 1].company.incorporationDate),
      ).toBeGreaterThanOrEqual(
        Date.parse(sorted[i].company.incorporationDate),
      );
    }
  });
});
