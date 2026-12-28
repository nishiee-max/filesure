import type { Company } from '../types/company';

/** Ordered CSV column headers exported for every company record. */
export const CSV_HEADERS = [
  'ID',
  'Company Name',
  'Previous Names',
  'Identifier Type',
  'CIN / LLPIN',
  'Entity Type',
  'Status',
  'State',
  'City',
  'Registered Address',
  'Incorporation Date',
  'Industry',
  'Authorized Capital (INR)',
  'Paid-Up Capital (INR)',
  'Directors / Partners',
  'Email',
  'Last Filing Year',
  'Data Source',
] as const;

/**
 * Escape a single CSV cell according to RFC 4180 rules.
 * Also prefixes strings beginning with spreadsheet formula characters
 * (`=`, `+`, `-`, `@`) with a single quote to keep Excel/Sheets safe.
 */
export function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return '';

  let str = String(value);

  // Neutralize formula injection only for strings (not negative numbers).
  if (typeof value === 'string' && /^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }

  // Wrap in double quotes if the value contains commas, quotes, or newlines.
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }

  return str;
}

/** Convert a Company record into a row of raw CSV cell values. */
function companyToCsvRow(company: Company): unknown[] {
  const previousNames = company.oldNames
    .map((entry) => `${entry.name} (until ${entry.changedYear})`)
    .join(' | ');

  return [
    company.id,
    company.name,
    previousNames,
    company.idType,
    company.cinOrLlpin,
    company.entityType,
    company.status,
    company.state,
    company.city,
    company.registeredAddress,
    company.incorporationDate,
    company.industry,
    company.authorizedCapital,
    company.paidUpCapital,
    company.directors.join(' | '),
    company.email,
    company.lastFilingYear,
    company.dataSource,
  ];
}

export interface BuildCsvOptions {
  /** Include UTF-8 BOM so Microsoft Excel detects Unicode properly. Defaults to true. */
  includeBom?: boolean;
}

/** Build the full CSV text for the supplied companies (all or filtered). */
export function buildCsvContent(
  companies: Company[],
  options: BuildCsvOptions = {},
): string {
  const includeBom = options.includeBom ?? true;
  const lines: string[] = [CSV_HEADERS.map(escapeCsvCell).join(',')];

  for (const company of companies) {
    lines.push(companyToCsvRow(company).map(escapeCsvCell).join(','));
  }

  const csv = lines.join('\r\n');
  return includeBom ? `\uFEFF${csv}` : csv;
}

/** Create a clean dated filename such as "filesure-companies-2026-12-28.csv". */
export function buildCsvFilename(
  prefix = 'filesure-companies',
  date = new Date(),
): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  const safePrefix =
    prefix
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'filesure-companies';

  return `${safePrefix}-${year}-${month}-${day}.csv`;
}

/**
 * Trigger a browser download for the provided companies as a CSV file.
 * Returns true if the download was triggered, or false if nothing was exported.
 */
export function exportCompaniesToCsv(
  companies: Company[],
  filename = buildCsvFilename(),
): boolean {
  if (!companies || companies.length === 0) return false;
  if (typeof document === 'undefined' || typeof URL === 'undefined') {
    return false;
  }

  const csvContent = buildCsvContent(companies, { includeBom: true });
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  link.style.display = 'none';

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return true;
}
