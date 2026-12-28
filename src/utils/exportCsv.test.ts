import { describe, expect, it } from 'vitest';
import rawCompanies from '../data/companies.json';
import type { Company } from '../types/company';
import {
  buildCsvContent,
  buildCsvFilename,
  CSV_HEADERS,
  escapeCsvCell,
  exportCompaniesToCsv,
} from './exportCsv';
import { createCompanySearchIndex, searchCompanies } from './search';

const companies = rawCompanies as Company[];
const index = createCompanySearchIndex(companies);

describe('exportCsv utilities', () => {
  it('escapes commas, double quotes, newlines, and formula prefixes', () => {
    expect(escapeCsvCell('Hello, World')).toBe('"Hello, World"');
    expect(escapeCsvCell('Say "Hi"')).toBe('"Say ""Hi"""');
    expect(escapeCsvCell('Line 1\nLine 2')).toBe('"Line 1\nLine 2"');
    expect(escapeCsvCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
    expect(escapeCsvCell(null)).toBe('');
    expect(escapeCsvCell(2500000)).toBe('2500000');
  });

  it('builds valid CSV with header row and all 600 company rows', () => {
    const csv = buildCsvContent(companies, { includeBom: false });
    const lines = csv.split('\r\n');

    expect(lines).toHaveLength(601); // 1 header + 600 records
    expect(lines[0]).toBe(CSV_HEADERS.join(','));
    expect(lines[1]).toContain(companies[0].cinOrLlpin);
    expect(lines[1]).toContain('fictional-synthetic');
    // Registered addresses contain commas and must be quoted per RFC 4180.
    expect(lines[1]).toContain(`"${companies[0].registeredAddress}"`);
  });

  it('includes UTF-8 BOM by default for Excel compatibility', () => {
    const csv = buildCsvContent(companies.slice(0, 2));
    expect(csv.startsWith('\uFEFF')).toBe(true);
  });

  it('supports exporting a filtered subset of companies', () => {
    const subset = companies.filter((c) => c.state === 'Karnataka');
    const csv = buildCsvContent(subset, { includeBom: false });
    const lines = csv.split('\r\n');

    expect(lines).toHaveLength(subset.length + 1);
  });

  it('supports exporting search results accurately', () => {
    const searched = searchCompanies(index, companies, 'Velara Cloud').map(
      (r) => r.company,
    );
    const csv = buildCsvContent(searched, { includeBom: false });
    const lines = csv.split('\r\n');

    expect(searched.length).toBeGreaterThanOrEqual(3);
    expect(lines).toHaveLength(searched.length + 1);
    expect(csv).toContain('Velara Cloud Technologies Private Limited');
    expect(csv).toContain('Velara Cloud Services LLP');
  });

  it('builds clean dated CSV filenames', () => {
    const name = buildCsvFilename(
      'FileSure Export!',
      new Date('2026-12-28T12:00:00Z'),
    );
    expect(name).toBe('filesure-export-2026-12-28.csv');
  });

  it('returns false when exporting an empty list', () => {
    expect(exportCompaniesToCsv([])).toBe(false);
  });
});
