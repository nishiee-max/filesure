import type { CompanySearchResult } from './search';

export type SortOption =
  | 'relevance'
  | 'name-asc'
  | 'name-desc'
  | 'date-desc'
  | 'date-asc';

export const SORT_OPTIONS: ReadonlyArray<{ value: SortOption; label: string }> = [
  { value: 'relevance', label: 'Best match' },
  { value: 'name-asc', label: 'Name (A–Z)' },
  { value: 'name-desc', label: 'Name (Z–A)' },
  { value: 'date-desc', label: 'Newest incorporated' },
  { value: 'date-asc', label: 'Oldest incorporated' },
];

/**
 * Safely parse an ISO date string into a timestamp.
 * Invalid dates fall back to 0 so sorting never throws or produces NaN.
 */
function parseDateMs(isoDate: string): number {
  const ms = Date.parse(isoDate);
  return Number.isNaN(ms) ? 0 : ms;
}

/**
 * Sort search results without mutating the input array.
 * Falls back to alphabetical name ordering when scores or dates tie.
 */
export function sortSearchResults(
  results: CompanySearchResult[],
  sortBy: SortOption,
): CompanySearchResult[] {
  const copy = [...results];

  copy.sort((a, b) => {
    switch (sortBy) {
      case 'name-asc':
        return a.company.name.localeCompare(b.company.name);

      case 'name-desc':
        return b.company.name.localeCompare(a.company.name);

      case 'date-desc': {
        const diff =
          parseDateMs(b.company.incorporationDate) -
          parseDateMs(a.company.incorporationDate);
        return diff !== 0
          ? diff
          : a.company.name.localeCompare(b.company.name);
      }

      case 'date-asc': {
        const diff =
          parseDateMs(a.company.incorporationDate) -
          parseDateMs(b.company.incorporationDate);
        return diff !== 0
          ? diff
          : a.company.name.localeCompare(b.company.name);
      }

      case 'relevance':
      default: {
        // When no search query is active (scores are null), sort alphabetically.
        if (a.score === null && b.score === null) {
          return a.company.name.localeCompare(b.company.name);
        }
        const scoreDiff = (a.score ?? 1) - (b.score ?? 1);
        if (Math.abs(scoreDiff) > 0.0001) return scoreDiff;
        return a.company.name.localeCompare(b.company.name);
      }
    }
  });

  return copy;
}
