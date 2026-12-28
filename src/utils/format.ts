import type { Company, IdentifierType, PreviousName } from '../types/company';

const DATE_FORMATTER = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const INR_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

/** Format an ISO date string ("2018-04-12") as "12 Apr 2018". */
export function formatDate(isoDate: string | null | undefined): string {
  if (!isoDate) return 'N/A';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return 'N/A';

  const [, yearStr, monthStr, dayStr] = match;
  const date = new Date(
    Date.UTC(Number(yearStr), Number(monthStr) - 1, Number(dayStr)),
  );
  if (Number.isNaN(date.getTime())) return 'N/A';

  return DATE_FORMATTER.format(date);
}

/** Format an INR amount using Indian digit grouping (e.g. "₹25,00,000"). */
export function formatCurrencyINR(amount: number | null | undefined): string {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) {
    return 'N/A';
  }
  return INR_FORMATTER.format(amount);
}

/** Format an INR amount compactly (e.g. "₹2.5 Cr", "₹25 L"). */
export function formatCompactINR(amount: number | null | undefined): string {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) {
    return 'N/A';
  }
  if (amount >= 10_000_000) {
    const crores = amount / 10_000_000;
    return `₹${Number(crores.toFixed(2))} Cr`;
  }
  if (amount >= 100_000) {
    const lakhs = amount / 100_000;
    return `₹${Number(lakhs.toFixed(2))} L`;
  }
  return formatCurrencyINR(amount);
}

/** Normalize a CIN or LLPIN for clean uppercase display. */
export function formatIdentifier(
  value: string | null | undefined,
  idType?: IdentifierType,
): string {
  if (!value) return 'N/A';
  const normalized = value.trim().toUpperCase();
  if (!normalized) return 'N/A';
  return idType ? `${idType}: ${normalized}` : normalized;
}

/** Format a list of previous names for readable UI display. */
export function formatPreviousNames(
  oldNames: PreviousName[] | null | undefined,
): string {
  if (!oldNames || oldNames.length === 0) return 'None';
  return oldNames
    .map((entry) => `${entry.name} (until ${entry.changedYear})`)
    .join('; ');
}

/** Build a concise one-line subtitle for a company record. */
export function formatCompanySummary(company: Company): string {
  return `${company.entityType} · ${company.city}, ${company.state} · ${company.status}`;
}

/** Format a grammatically correct result count message. */
export function formatResultCount(shown: number, total: number): string {
  const safeShown = Math.max(0, Math.floor(shown));
  const safeTotal = Math.max(0, Math.floor(total));
  const noun = safeTotal === 1 ? 'company' : 'companies';
  return `Showing ${safeShown} of ${safeTotal} ${noun}`;
}
