import { describe, expect, it } from 'vitest';
import rawCompanies from '../data/companies.json';
import type { Company } from '../types/company';
import { createCompanySearchIndex, searchCompanies } from './search';

const companies = rawCompanies as Company[];
const index = createCompanySearchIndex(companies);

describe('searchCompanies', () => {
  it('returns all 600 companies when query is empty or whitespace', () => {
    const empty = searchCompanies(index, companies, '');
    const spaces = searchCompanies(index, companies, '   ');

    expect(empty).toHaveLength(600);
    expect(spaces).toHaveLength(600);
    expect(empty[0].matchReason).toBeNull();
    expect(empty[0].score).toBeNull();
  });

  it('finds an exact CIN match with top priority (score 0)', () => {
    const target = companies.find((c) => c.idType === 'CIN')!;
    const results = searchCompanies(index, companies, target.cinOrLlpin);

    expect(results).toHaveLength(1);
    expect(results[0].company.id).toBe(target.id);
    expect(results[0].matchReason).toBe('id');
    expect(results[0].score).toBe(0);
  });

  it('finds an exact LLPIN match with or without the hyphen', () => {
    const target = companies.find((c) => c.idType === 'LLPIN')!;
    const withoutHyphen = target.cinOrLlpin.replace('-', '').toLowerCase();

    const exact = searchCompanies(index, companies, target.cinOrLlpin);
    const stripped = searchCompanies(index, companies, withoutHyphen);

    expect(exact[0].company.id).toBe(target.id);
    expect(stripped[0].company.id).toBe(target.id);
    expect(stripped[0].matchReason).toBe('id');
  });

  it('supports partial CIN/LLPIN prefix searches without noisy fuzzy matches', () => {
    const target = companies.find((c) => c.idType === 'CIN')!;
    const prefix = target.cinOrLlpin.slice(0, 12);
    const results = searchCompanies(index, companies, prefix);

    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results.some((r) => r.company.id === target.id)).toBe(true);
    expect(results.every((r) => r.matchReason === 'id')).toBe(true);
    expect(
      results.every((r) => r.company.cinOrLlpin.toUpperCase().includes(prefix)),
    ).toBe(true);
  });

  it('prioritizes exact company name matches above partial/fuzzy matches', () => {
    const target = companies[0];
    const results = searchCompanies(index, companies, target.name);

    expect(results.length).toBeGreaterThanOrEqual(1);
    expect(results[0].company.id).toBe(target.id);
    expect(results[0].matchReason).toBe('name');
    expect(results[0].score).toBe(0.01);
  });

  it('finds companies despite small spelling mistakes (typo tolerance)', () => {
    const velaraTypo = searchCompanies(index, companies, 'Velra Clud Technologes');
    expect(velaraTypo.length).toBeGreaterThanOrEqual(1);
    expect(velaraTypo[0].company.name).toContain('Velara');

    const zenkoreTypo = searchCompanies(index, companies, 'Zenkore Solutins');
    expect(zenkoreTypo.length).toBeGreaterThanOrEqual(1);
    expect(
      zenkoreTypo.some((r) => r.company.name.includes('Zenkore')),
    ).toBe(true);
  });

  it('finds companies by exact and partial previous (old) names', () => {
    const exactOld = searchCompanies(
      index,
      companies,
      'Velara WebWorks Private Limited',
    );
    expect(exactOld[0].company.name).toBe(
      'Velara Cloud Technologies Private Limited',
    );
    expect(exactOld[0].matchReason).toBe('oldName');
    expect(exactOld[0].matchedOldName).toBe('Velara WebWorks Private Limited');

    const partialOld = searchCompanies(index, companies, 'SilverOak Freight');
    expect(partialOld.length).toBeGreaterThanOrEqual(1);
    expect(partialOld[0].company.name).toBe('Vayu Logistics Network LLP');
    expect(partialOld[0].matchReason).toBe('oldName');
    expect(partialOld[0].matchedOldName).toBe('SilverOak Freight LLP');
  });

  it('returns multiple similar companies for disambiguation queries', () => {
    const results = searchCompanies(index, companies, 'Velara Cloud');
    const names = results.map((r) => r.company.name);

    expect(names).toContain('Velara Cloud Technologies Private Limited');
    expect(names).toContain('Velara Cloud Systems Private Limited');
    expect(names).toContain('Velara Cloud Services LLP');
  });

  it('returns empty array for nonsense queries with no matches', () => {
    const results = searchCompanies(index, companies, 'zzzzqqqqxxxx9999');
    expect(results).toHaveLength(0);
  });
});
