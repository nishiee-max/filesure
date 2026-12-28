import { describe, expect, it } from 'vitest';
import rawCompanies from '../data/companies.json';
import type { Company } from '../types/company';
import {
  formatCompactINR,
  formatCompanySummary,
  formatCurrencyINR,
  formatDate,
  formatIdentifier,
  formatPreviousNames,
  formatResultCount,
} from './format';

const companies = rawCompanies as Company[];

describe('format utilities', () => {
  it('formats ISO dates clearly and handles invalid input', () => {
    expect(formatDate('2018-04-12')).toBe('12 Apr 2018');
    expect(formatDate('not-a-date')).toBe('N/A');
    expect(formatDate('')).toBe('N/A');
    expect(formatDate(null)).toBe('N/A');
  });

  it('formats INR currency in full and compact forms', () => {
    expect(formatCurrencyINR(2500000)).toBe('₹25,00,000');
    expect(formatCurrencyINR(-5)).toBe('N/A');
    expect(formatCompactINR(25000000)).toBe('₹2.5 Cr');
    expect(formatCompactINR(2500000)).toBe('₹25 L');
    expect(formatCompactINR(50000)).toBe('₹50,000');
  });

  it('formats identifiers cleanly', () => {
    expect(formatIdentifier('aaf-9001')).toBe('AAF-9001');
    expect(formatIdentifier('u72900ka2011ptc090001', 'CIN')).toBe(
      'CIN: U72900KA2011PTC090001',
    );
    expect(formatIdentifier('')).toBe('N/A');
  });

  it('formats previous names, summaries, and result counts', () => {
    expect(formatPreviousNames([])).toBe('None');
    expect(
      formatPreviousNames([{ name: 'Old Co Pvt Ltd', changedYear: 2020 }]),
    ).toBe('Old Co Pvt Ltd (until 2020)');

    expect(formatCompanySummary(companies[0])).toContain(companies[0].state);
    expect(formatResultCount(1, 1)).toBe('Showing 1 of 1 company');
    expect(formatResultCount(12, 600)).toBe('Showing 12 of 600 companies');
  });
});
