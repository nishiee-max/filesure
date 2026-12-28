/**
 * Strongly typed data models for FileSure.
 *
 * IMPORTANT: Every record in this application is fictional synthetic data
 * generated for educational demonstration. None of these records represent
 * real companies or official MCA (Ministry of Corporate Affairs) filings.
 */

export const ENTITY_TYPES = [
  'Private Limited',
  'Public Limited',
  'One Person Company',
  'LLP',
] as const;

export type EntityType = (typeof ENTITY_TYPES)[number];

export const COMPANY_STATUSES = [
  'Active',
  'Strike Off',
  'Dormant',
  'Inactive',
  'Under Liquidation',
] as const;

export type CompanyStatus = (typeof COMPANY_STATUSES)[number];

export type IdentifierType = 'CIN' | 'LLPIN';

/** A previous legal name held by a company before a rename. */
export interface PreviousName {
  name: string;
  changedYear: number;
}

/** A single fictional Indian company or LLP record. */
export interface Company {
  /** Internal unique ID, e.g. "FS-0001" */
  id: string;
  /** Current fictional legal name */
  name: string;
  /** Historical names held before the current name (empty if never renamed) */
  oldNames: PreviousName[];
  /** Unique synthetic CIN (21 chars) or LLPIN (e.g. "AAF-9042") */
  cinOrLlpin: string;
  /** Indicates whether cinOrLlpin uses CIN or LLPIN format */
  idType: IdentifierType;
  /** Legal structure of the entity */
  entityType: EntityType;
  /** Current synthetic compliance status */
  status: CompanyStatus;
  /** Indian state or union territory */
  state: string;
  /** Two-letter MCA-style state code used inside the synthetic CIN */
  stateCode: string;
  /** City of the fictional registered office */
  city: string;
  /** Full synthetic registered address */
  registeredAddress: string;
  /** Incorporation date in ISO format (YYYY-MM-DD) */
  incorporationDate: string;
  /** Primary industry sector */
  industry: string;
  /** Authorized capital (or LLP contribution obligation) in INR */
  authorizedCapital: number;
  /** Paid-up capital (or LLP contributed capital) in INR */
  paidUpCapital: number;
  /** Fictional directors or designated partners */
  directors: string[];
  /** Synthetic contact email ending in .example.in */
  email: string;
  /** Most recent fictional annual filing year */
  lastFilingYear: number;
  /** Explicit tag confirming this record is synthetic and not official data */
  dataSource: 'fictional-synthetic';
}
