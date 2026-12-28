import Fuse, { type FuseResultMatch } from 'fuse.js';
import type { Company } from '../types/company';

/** Explains why a company matched the user's search query. */
export type MatchReason = 'id' | 'name' | 'oldName' | null;

/** A company paired with metadata about how well it matched the query. */
export interface CompanySearchResult {
  company: Company;
  /** Lower is better (0 = exact match). Null when no search query is active. */
  score: number | null;
  /** Whether the best match came from CIN/LLPIN, current name, or old name. */
  matchReason: MatchReason;
  /** The specific previous name that matched (when matchReason === 'oldName'). */
  matchedOldName: string | null;
}

/** Prebuilt Fuse.js search index for fast repeated searching. */
export interface CompanySearchIndex {
  fuse: Fuse<Company>;
}

/** Remove extra whitespace and normalize casing for comparisons. */
function normalizeText(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

/** Strip spaces and hyphens so "AAF9001" matches "AAF-9001". */
function normalizeIdentifier(value: string): string {
  return value.trim().toUpperCase().replace(/[\s-]+/g, '');
}

/** Build a reusable Fuse.js index for the company dataset. */
export function createCompanySearchIndex(
  companies: Company[],
): CompanySearchIndex {
  const fuse = new Fuse(companies, {
    includeScore: true,
    includeMatches: true,
    ignoreLocation: true,
    minMatchCharLength: 2,
    // 0.35 catches small spelling mistakes (1-2 typos) without noisy garbage.
    threshold: 0.35,
    keys: [
      { name: 'name', weight: 0.55 },
      { name: 'oldNames.name', weight: 0.35 },
      { name: 'cinOrLlpin', weight: 0.1 },
    ],
  });

  return { fuse };
}

/** Determine whether a Fuse match came primarily from ID, current name, or old name. */
function classifyFuseMatch(
  company: Company,
  matches: readonly FuseResultMatch[] | undefined,
  normalizedQuery: string,
): { matchReason: MatchReason; matchedOldName: string | null } {
  if (!matches || matches.length === 0) {
    return { matchReason: 'name', matchedOldName: null };
  }

  const matchedName = matches.some((m) => m.key === 'name');
  const oldNameMatch = matches.find((m) => m.key === 'oldNames.name');
  const matchedId = matches.some((m) => m.key === 'cinOrLlpin');

  // Prefer explaining an old-name hit when the query clearly matches a previous name
  // better than the current name (e.g. searching "Banyan Byte").
  if (oldNameMatch) {
    const matchedValue =
      typeof oldNameMatch.value === 'string'
        ? oldNameMatch.value
        : company.oldNames[oldNameMatch.refIndex ?? 0]?.name ?? null;

    if (!matchedName) {
      return { matchReason: 'oldName', matchedOldName: matchedValue };
    }

    const tokens = normalizedQuery.split(' ').filter((t) => t.length >= 2);
    const nameLower = company.name.toLowerCase();
    const oldLower = (matchedValue ?? '').toLowerCase();
    const nameHits = tokens.filter((t) => nameLower.includes(t)).length;
    const oldHits = tokens.filter((t) => oldLower.includes(t)).length;

    if (oldHits > nameHits) {
      return { matchReason: 'oldName', matchedOldName: matchedValue };
    }
  }

  if (matchedName) {
    return { matchReason: 'name', matchedOldName: null };
  }

  if (matchedId) {
    return { matchReason: 'id', matchedOldName: null };
  }

  return { matchReason: 'name', matchedOldName: null };
}

/** Keep the stronger (lower-score) result when a company matches multiple strategies. */
function upsertResult(
  map: Map<string, CompanySearchResult>,
  candidate: CompanySearchResult,
): void {
  const existing = map.get(candidate.company.id);
  if (!existing) {
    map.set(candidate.company.id, candidate);
    return;
  }

  const existingScore = existing.score ?? 1;
  const candidateScore = candidate.score ?? 1;
  if (candidateScore < existingScore) {
    map.set(candidate.company.id, candidate);
  }
}

/**
 * Search companies by exact/partial CIN or LLPIN, current name, previous name,
 * and typo-tolerant fuzzy matching via Fuse.js.
 *
 * Ranking priority:
 * 1. Exact CIN/LLPIN match
 * 2. Exact current company name match
 * 3. Exact previous company name match
 * 4. Partial/prefix CIN/LLPIN match
 * 5. Fuzzy Fuse.js matches (weighted toward current name, then old name)
 */
export function searchCompanies(
  index: CompanySearchIndex,
  companies: Company[],
  rawQuery: string,
): CompanySearchResult[] {
  const query = normalizeText(typeof rawQuery === 'string' ? rawQuery : '');

  // Empty search returns all companies without a match badge.
  if (query.length === 0) {
    return companies.map((company) => ({
      company,
      score: null,
      matchReason: null,
      matchedOldName: null,
    }));
  }

  const normalizedIdQuery = normalizeIdentifier(rawQuery);
  const looksLikeIdentifier =
    normalizedIdQuery.length >= 3 && /\d/.test(normalizedIdQuery);

  const results = new Map<string, CompanySearchResult>();

  // Step 1: Exact and prefix/substring deterministic checks.
  for (const company of companies) {
    const companyIdNorm = normalizeIdentifier(company.cinOrLlpin);
    const companyNameNorm = normalizeText(company.name);

    if (companyIdNorm === normalizedIdQuery) {
      upsertResult(results, {
        company,
        score: 0,
        matchReason: 'id',
        matchedOldName: null,
      });
      continue;
    }

    if (companyNameNorm === query) {
      upsertResult(results, {
        company,
        score: 0.01,
        matchReason: 'name',
        matchedOldName: null,
      });
      continue;
    }

    const exactOldName = company.oldNames.find(
      (prev) => normalizeText(prev.name) === query,
    );
    if (exactOldName) {
      upsertResult(results, {
        company,
        score: 0.02,
        matchReason: 'oldName',
        matchedOldName: exactOldName.name,
      });
      continue;
    }

    // Partial CIN/LLPIN match (only when query contains digits so plain words
    // like "PTC" or "IND" don't swamp name search with random ID hits).
    if (looksLikeIdentifier && companyIdNorm.includes(normalizedIdQuery)) {
      const isPrefix = companyIdNorm.startsWith(normalizedIdQuery);
      upsertResult(results, {
        company,
        score: isPrefix ? 0.04 : 0.08,
        matchReason: 'id',
        matchedOldName: null,
      });
    }
  }

  // Step 2: Typo-tolerant Fuse.js search across names and previous names.
  // Skip fuzzy noise when the query is an exact CIN/LLPIN OR when it looks like
  // a partial identifier that already matched deterministically.
  const hasExactIdHit = Array.from(results.values()).some((r) => r.score === 0);
  const hasDeterministicIdHits =
    looksLikeIdentifier &&
    Array.from(results.values()).some((r) => r.matchReason === 'id');

  if (!hasExactIdHit && !hasDeterministicIdHits) {
    const fuseHits = index.fuse.search(rawQuery.trim());

    for (const hit of fuseHits) {
      const fuseScore = typeof hit.score === 'number' ? hit.score : 0.5;
      // Offset fuzzy hits slightly above exact/ID matches so priority order holds.
      const { matchReason, matchedOldName } = classifyFuseMatch(
        hit.item,
        hit.matches,
        query,
      );

      // Ignore noisy fuzzy ID hits when searching plain text.
      if (matchReason === 'id' && !looksLikeIdentifier) continue;

      upsertResult(results, {
        company: hit.item,
        score: 0.1 + fuseScore * 0.9,
        matchReason,
        matchedOldName,
      });
    }
  }

  return Array.from(results.values()).sort((a, b) => {
    const diff = (a.score ?? 1) - (b.score ?? 1);
    if (Math.abs(diff) > 0.0001) return diff;
    return a.company.name.localeCompare(b.company.name);
  });
}
