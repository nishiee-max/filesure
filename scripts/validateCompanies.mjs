/**
 * Validation script for src/data/companies.json.
 *
 * Checks every Milestone 2 requirement and prints dataset statistics.
 * Exits with code 1 if any rule fails.
 *
 * Usage: node scripts/validateCompanies.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_PATH = path.resolve(__dirname, '../src/data/companies.json');

const EXPECTED_COUNT = 600;
const MIN_WITH_OLD_NAMES = 100;

const VALID_ENTITY_TYPES = new Set([
  'Private Limited',
  'Public Limited',
  'One Person Company',
  'LLP',
]);

const VALID_STATUSES = new Set([
  'Active',
  'Strike Off',
  'Dormant',
  'Inactive',
  'Under Liquidation',
]);

const CIN_REGEX = /^[UL]\d{5}[A-Z]{2}\d{4}(PTC|PLC|OPC)09\d{4}$/;
const LLPIN_REGEX = /^[A-Z]{3}-9\d{3}$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const REQUIRED_FIELDS = [
  'id',
  'name',
  'oldNames',
  'cinOrLlpin',
  'idType',
  'entityType',
  'status',
  'state',
  'stateCode',
  'city',
  'registeredAddress',
  'incorporationDate',
  'industry',
  'authorizedCapital',
  'paidUpCapital',
  'directors',
  'email',
  'lastFilingYear',
  'dataSource',
];

const errors = [];
const assert = (condition, message) => {
  if (!condition) errors.push(message);
};

if (!fs.existsSync(DATA_PATH)) {
  console.error(`FAIL: Dataset file not found at ${DATA_PATH}`);
  process.exit(1);
}

const companies = JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'));

assert(Array.isArray(companies), 'Dataset must be a JSON array.');
assert(
  companies.length === EXPECTED_COUNT,
  `Expected exactly ${EXPECTED_COUNT} companies, found ${companies.length}.`,
);

const ids = new Set();
const names = new Set();
const cinOrLlpins = new Set();
const emails = new Set();

const byState = {};
const byCity = new Set();
const byStatus = {};
const byEntityType = {};
const byIndustry = {};
const byIdType = {};
const prefixCounts = {};

let companiesWithOldNames = 0;
let totalOldNames = 0;
let companiesWithMultipleOldNames = 0;
let missingFieldsCount = 0;
let invalidIdFormatCount = 0;
let nonSyntheticCount = 0;

for (const c of companies) {
  const label = c?.id ?? 'UNKNOWN';

  // Mandatory fields check
  for (const field of REQUIRED_FIELDS) {
    const val = c[field];
    const isEmpty =
      val === undefined ||
      val === null ||
      (typeof val === 'string' && val.trim() === '');
    if (isEmpty) {
      missingFieldsCount++;
      errors.push(`${label}: Missing or empty required field "${field}".`);
    }
  }

  // Uniqueness checks (case-insensitive)
  if (ids.has(c.id)) errors.push(`${label}: Duplicate id "${c.id}".`);
  ids.add(c.id);

  const nameKey = String(c.name).toLowerCase();
  if (names.has(nameKey)) errors.push(`${label}: Duplicate company name "${c.name}".`);
  names.add(nameKey);

  const idKey = String(c.cinOrLlpin).toUpperCase();
  if (cinOrLlpins.has(idKey)) errors.push(`${label}: Duplicate CIN/LLPIN "${c.cinOrLlpin}".`);
  cinOrLlpins.add(idKey);

  const emailKey = String(c.email).toLowerCase();
  if (emails.has(emailKey)) errors.push(`${label}: Duplicate email "${c.email}".`);
  emails.add(emailKey);

  // Valid enums & synthetic labeling
  assert(VALID_ENTITY_TYPES.has(c.entityType), `${label}: Invalid entityType "${c.entityType}".`);
  assert(VALID_STATUSES.has(c.status), `${label}: Invalid status "${c.status}".`);
  if (c.dataSource !== 'fictional-synthetic' || !String(c.email).endsWith('.example.in')) {
    nonSyntheticCount++;
    errors.push(`${label}: Missing synthetic marker or .example.in email.`);
  }

  // Date & identifier format checks
  assert(ISO_DATE_REGEX.test(c.incorporationDate), `${label}: Invalid incorporationDate "${c.incorporationDate}".`);
  const incYear = Number(String(c.incorporationDate).slice(0, 4));

  if (c.entityType === 'LLP') {
    if (c.idType !== 'LLPIN' || !LLPIN_REGEX.test(c.cinOrLlpin)) {
      invalidIdFormatCount++;
      errors.push(`${label}: Invalid LLPIN format "${c.cinOrLlpin}".`);
    }
  } else {
    if (c.idType !== 'CIN' || !CIN_REGEX.test(c.cinOrLlpin)) {
      invalidIdFormatCount++;
      errors.push(`${label}: Invalid CIN format "${c.cinOrLlpin}".`);
    } else {
      const codeState = c.cinOrLlpin.slice(6, 8);
      const codeYear = Number(c.cinOrLlpin.slice(8, 12));
      const codeType = c.cinOrLlpin.slice(12, 15);
      const expectedType =
        c.entityType === 'Private Limited'
          ? 'PTC'
          : c.entityType === 'Public Limited'
            ? 'PLC'
            : 'OPC';
      if (codeState !== c.stateCode || codeYear !== incYear || codeType !== expectedType) {
        invalidIdFormatCount++;
        errors.push(`${label}: CIN "${c.cinOrLlpin}" does not match state/year/type metadata.`);
      }
    }
  }

  // Previous names validation
  assert(Array.isArray(c.oldNames), `${label}: oldNames must be an array.`);
  if (c.oldNames.length > 0) {
    companiesWithOldNames++;
    totalOldNames += c.oldNames.length;
    if (c.oldNames.length > 1) companiesWithMultipleOldNames++;
    for (const prev of c.oldNames) {
      assert(
        typeof prev.name === 'string' && prev.name.trim().length > 0,
        `${label}: Previous name entry has empty name.`,
      );
      assert(
        Number.isInteger(prev.changedYear) && prev.changedYear >= incYear && prev.changedYear <= 2026,
        `${label}: Previous name changedYear ${prev.changedYear} out of range (incYear=${incYear}).`,
      );
    }
  }

  // Capital & directors sanity
  assert(
    typeof c.authorizedCapital === 'number' && c.authorizedCapital > 0,
    `${label}: authorizedCapital must be a positive number.`,
  );
  assert(
    typeof c.paidUpCapital === 'number' &&
      c.paidUpCapital > 0 &&
      c.paidUpCapital <= c.authorizedCapital,
    `${label}: paidUpCapital (${c.paidUpCapital}) must be between 1 and authorizedCapital (${c.authorizedCapital}).`,
  );
  assert(
    Array.isArray(c.directors) && c.directors.length >= 1,
    `${label}: directors must contain at least 1 fictional person.`,
  );

  // Tally stats
  byState[c.state] = (byState[c.state] || 0) + 1;
  byCity.add(`${c.city}, ${c.state}`);
  byStatus[c.status] = (byStatus[c.status] || 0) + 1;
  byEntityType[c.entityType] = (byEntityType[c.entityType] || 0) + 1;
  byIndustry[c.industry] = (byIndustry[c.industry] || 0) + 1;
  byIdType[c.idType] = (byIdType[c.idType] || 0) + 1;

  const firstWord = c.name.split(' ')[0];
  prefixCounts[firstWord] = (prefixCounts[firstWord] || 0) + 1;
}

assert(
  companiesWithOldNames >= MIN_WITH_OLD_NAMES,
  `Expected at least ${MIN_WITH_OLD_NAMES} companies with previous names, found ${companiesWithOldNames}.`,
);

// Check that all statuses & entity types appear
for (const s of VALID_STATUSES) assert(byStatus[s] > 0, `Status "${s}" has 0 companies.`);
for (const t of VALID_ENTITY_TYPES) assert(byEntityType[t] > 0, `Entity type "${t}" has 0 companies.`);

// Similar-name disambiguation groups (same starting brand word appearing 3+ times)
const similarGroups = Object.entries(prefixCounts)
  .filter(([, count]) => count >= 3)
  .sort((a, b) => b[1] - a[1]);

console.log('=== FileSure Dataset Validation Report ===');
console.log(`Total records:                    ${companies.length} (expected ${EXPECTED_COUNT})`);
console.log(`Unique IDs:                       ${ids.size}`);
console.log(`Unique company names:             ${names.size}`);
console.log(`Unique CIN/LLPIN identifiers:     ${cinOrLlpins.size}`);
console.log(`Unique emails:                    ${emails.size}`);
console.log(`Companies with previous names:    ${companiesWithOldNames} (min ${MIN_WITH_OLD_NAMES})`);
console.log(`  - Multiple previous names:      ${companiesWithMultipleOldNames}`);
console.log(`  - Total previous name entries:  ${totalOldNames}`);
console.log(`Missing/empty mandatory fields:   ${missingFieldsCount}`);
console.log(`Invalid ID formats/mismatches:    ${invalidIdFormatCount}`);
console.log(`Non-synthetic records:            ${nonSyntheticCount}`);
console.log(`States covered:                   ${Object.keys(byState).length}`);
console.log(`Cities covered:                   ${byCity.size}`);
console.log(`Industries covered:               ${Object.keys(byIndustry).length}`);
console.log(`Similar-name groups (3+ matches): ${similarGroups.length}`);

console.log('\n--- By Identifier Type ---');
console.table(byIdType);

console.log('\n--- By Entity Type ---');
console.table(byEntityType);

console.log('\n--- By Status ---');
console.table(byStatus);

console.log('\n--- By State ---');
console.table(
  Object.fromEntries(Object.entries(byState).sort((a, b) => b[1] - a[1])),
);

console.log('\n--- Top Similar-Name Clusters ---');
console.table(Object.fromEntries(similarGroups.slice(0, 12)));

if (errors.length > 0) {
  console.error(`\nFAILED with ${errors.length} error(s):`);
  for (const err of errors.slice(0, 20)) console.error(`  - ${err}`);
  if (errors.length > 20) console.error(`  ...and ${errors.length - 20} more.`);
  process.exit(1);
}

console.log('\nALL VALIDATION CHECKS PASSED!');
