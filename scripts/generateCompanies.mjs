/**
 * Deterministic generator for 600 unique fictional Indian companies.
 *
 * All generated names, CIN/LLPIN-style identifiers, addresses, directors, and
 * emails are 100% synthetic and created solely for educational testing.
 * Nothing here comes from real MCA records.
 *
 * Usage: node scripts/generateCompanies.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const OUTPUT_PATH = path.resolve(__dirname, '../src/data/companies.json');

const TOTAL_COMPANIES = 600;

// Deterministic PRNG (Mulberry32) so running this script always produces
// the exact same 600 records.
function createSeededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = createSeededRandom(20261228);

const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const randInt = (min, max) => min + Math.floor(rand() * (max - min + 1));

function pickWeighted(items) {
  const total = items.reduce((sum, item) => sum + item.weight, 0);
  let r = rand() * total;
  for (const item of items) {
    r -= item.weight;
    if (r <= 0) return item.value;
  }
  return items[items.length - 1].value;
}

const STATES = [
  { state: 'Maharashtra', code: 'MH', cities: ['Mumbai', 'Pune', 'Nagpur', 'Thane'], pinPrefix: '400' },
  { state: 'Karnataka', code: 'KA', cities: ['Bengaluru', 'Mysuru', 'Mangaluru'], pinPrefix: '560' },
  { state: 'Delhi', code: 'DL', cities: ['New Delhi'], pinPrefix: '110' },
  { state: 'Tamil Nadu', code: 'TN', cities: ['Chennai', 'Coimbatore', 'Madurai'], pinPrefix: '600' },
  { state: 'Telangana', code: 'TS', cities: ['Hyderabad', 'Warangal'], pinPrefix: '500' },
  { state: 'Gujarat', code: 'GJ', cities: ['Ahmedabad', 'Surat', 'Vadodara'], pinPrefix: '380' },
  { state: 'West Bengal', code: 'WB', cities: ['Kolkata', 'Siliguri'], pinPrefix: '700' },
  { state: 'Uttar Pradesh', code: 'UP', cities: ['Noida', 'Lucknow', 'Kanpur'], pinPrefix: '201' },
  { state: 'Haryana', code: 'HR', cities: ['Gurugram', 'Faridabad'], pinPrefix: '122' },
  { state: 'Rajasthan', code: 'RJ', cities: ['Jaipur', 'Udaipur'], pinPrefix: '302' },
  { state: 'Kerala', code: 'KL', cities: ['Kochi', 'Thiruvananthapuram'], pinPrefix: '682' },
  { state: 'Madhya Pradesh', code: 'MP', cities: ['Indore', 'Bhopal'], pinPrefix: '452' },
  { state: 'Punjab', code: 'PB', cities: ['Chandigarh', 'Ludhiana'], pinPrefix: '160' },
  { state: 'Odisha', code: 'OR', cities: ['Bhubaneswar', 'Cuttack'], pinPrefix: '751' },
];

const INDUSTRIES = [
  { name: 'Information Technology', code: '72900', words: ['Cloud', 'Soft', 'Systems', 'Digital', 'Data', 'Tech', 'Cyber', 'Networks'] },
  { name: 'Financial Services', code: '65999', words: ['Finserve', 'Capital', 'Wealth', 'Credit', 'Advisory', 'Pay', 'Ledger', 'Finance'] },
  { name: 'Manufacturing', code: '29199', words: ['Industries', 'Precision', 'Engineering', 'Works', 'Alloys', 'Polymers', 'Machinery'] },
  { name: 'Healthcare & Pharma', code: '85110', words: ['Health', 'MedTech', 'Pharma', 'Diagnostics', 'Biosciences', 'Care', 'Life Sciences'] },
  { name: 'E-Commerce & Retail', code: '52100', words: ['Retail', 'Commerce', 'Mart', 'Consumer', 'Bazaar', 'Trading', 'Ventures'] },
  { name: 'Renewable Energy', code: '40108', words: ['Solar', 'Energy', 'Green', 'Power', 'Renewables', 'Grid', 'CleanTech'] },
  { name: 'Construction & Infrastructure', code: '45201', words: ['Buildcon', 'Infra', 'Projects', 'Developers', 'Civil', 'Structures'] },
  { name: 'Logistics & Supply Chain', code: '63090', words: ['Logistics', 'Freight', 'Express', 'Supply Chain', 'Cargo', 'Trans'] },
  { name: 'Agriculture & Food Processing', code: '15121', words: ['Agro', 'Foods', 'AgriTech', 'Farms', 'Organics', 'Harvest', 'Dairy'] },
  { name: 'Education & EdTech', code: '80904', words: ['Learning', 'EdTech', 'Academy', 'Skills', 'Edu', 'Knowledge', 'Campus'] },
  { name: 'Automotive & EV Mobility', code: '34100', words: ['Mobility', 'Motors', 'EV', 'Auto', 'Drives', 'Components'] },
  { name: 'Textiles & Apparel', code: '17111', words: ['Textiles', 'Apparel', 'Fabrics', 'Looms', 'Garments', 'Threads'] },
  { name: 'Media & Digital Marketing', code: '74300', words: ['Media', 'Studios', 'Creative', 'Reach', 'Brand', 'Communications'] },
  { name: 'Consulting & Advisory', code: '74140', words: ['Consulting', 'Advisory', 'Partners', 'Strategy', 'Solutions', 'Insights'] },
];

const ENTITY_SUFFIX = {
  'Private Limited': 'Private Limited',
  'Public Limited': 'Limited',
  'One Person Company': '(OPC) Private Limited',
  LLP: 'LLP',
};

const CIN_TYPE_CODE = {
  'Private Limited': 'PTC',
  'Public Limited': 'PLC',
  'One Person Company': 'OPC',
};

const STATUS_WEIGHTS = [
  { value: 'Active', weight: 62 },
  { value: 'Strike Off', weight: 14 },
  { value: 'Dormant', weight: 10 },
  { value: 'Inactive', weight: 8 },
  { value: 'Under Liquidation', weight: 6 },
];

const ENTITY_WEIGHTS = [
  { value: 'Private Limited', weight: 55 },
  { value: 'LLP', weight: 22 },
  { value: 'Public Limited', weight: 13 },
  { value: 'One Person Company', weight: 10 },
];

// Clearly fictional Indian-inspired brand roots (avoiding famous real brands).
const PREFIXES = [
  'Aarohan', 'Aavishkar', 'Abhinav', 'Aditi', 'Agastya', 'Akshara', 'Aloka',
  'Ambar', 'Ananta', 'Ananya', 'Aranya', 'Arjun', 'Arth', 'Aryavarta', 'Asha',
  'Ashoka', 'Atman', 'Avanti', 'Avira', 'Ayan', 'Banyan', 'Bhaskar', 'Bodhi',
  'Chaitanya', 'Chandra', 'Daksha', 'Darshan', 'Deccan', 'Deepak', 'Devika',
  'Dhairya', 'Dhanvi', 'Dharani', 'Disha', 'Divya', 'Drishti', 'Ekam', 'Elixir',
  'Gagan', 'Gati', 'Gauri', 'Gokul', 'Hansa', 'Harit', 'Hima', 'Indra',
  'Ishaan', 'Jagat', 'Jagruti', 'Jeevan', 'Kala', 'Kalpa', 'Kamal', 'Kanika',
  'Kaveri', 'Kavya', 'Kedar', 'Kiran', 'Kshitij', 'Kuber', 'Lakshmi', 'Laya',
  'Madhav', 'Maharathi', 'Malhar', 'Mandar', 'Manthan', 'Marigold', 'Meghna',
  'Mihir', 'Mitr', 'Mohan', 'Mukti', 'Nakshatra', 'Nandini', 'Narayan', 'Navya',
  'Neel', 'Neer', 'Neha', 'Nirmaan', 'Nischal', 'Nitya', 'Nivaan', 'Ojas',
  'Opal', 'Padma', 'Palan', 'Panch', 'Paridhi', 'Parivartan', 'Pavan', 'Peepal',
  'Prabhat', 'Pragati', 'Prakash', 'Prana', 'Pratham', 'Prerna', 'Prithvi',
  'Punya', 'Purnima', 'Pushkar', 'Raghav', 'Rajan', 'Raktim', 'Rasa', 'Ratan',
  'Ravi', 'Riddhi', 'Rishabh', 'Ritu', 'Rohan', 'Rudra', 'Sagar', 'Sahyadri',
  'Sajal', 'Samarth', 'Samriddhi', 'Sanchit', 'Sankalp', 'Sanskriti', 'Saral',
  'Sarovar', 'Sattva', 'Satyam', 'Saurabh', 'Savita', 'Shakti', 'Shanti',
  'Shikhar', 'Shilpa', 'Shivam', 'Shraddha', 'Shreya', 'Shubham', 'Siddhi',
  'Silo', 'Smriti', 'Sneh', 'Solis', 'Somya', 'Sparsh', 'Srishti', 'Suhani',
  'Sujal', 'Sukrit', 'Sumit', 'Surya', 'Svara', 'Swadeshi', 'Swapna', 'Tarang',
  'Tarun', 'Tejas', 'Trishna', 'Tulasi', 'Udaya', 'Ujjwal', 'Unnati', 'Urja',
  'Utkarsh', 'Vaan', 'Vaayu', 'Vaibhav', 'Vajra', 'Vanya', 'Varun', 'Vasudha',
  'Vayu', 'Vedant', 'Veer', 'Velara', 'Verve', 'Vidya', 'Vihaan', 'Vikas',
  'Vikram', 'Vimal', 'Vinay', 'Viraaj', 'Vistar', 'Vivaan', 'Yash', 'Yatra',
  'Yog', 'Yug', 'Zenkore', 'Zephyr', 'Zest',
];

const SECONDARY_TAGS = [
  'Core', 'Prime', 'Next', 'Plus', 'Hub', 'Works', 'Labs', 'Edge', 'Grid',
  'Sphere', 'Wave', 'Bridge', 'Line', 'Point', 'Link', 'Path', 'Vault',
  'Pulse', 'Peak', 'Nest', 'Crest', 'Forge', 'Mint', 'Leaf', 'Arc',
];

const OLD_NAME_TAGS = [
  'Enterprises', 'Associates', 'Consultancy', 'Trading Co', 'Services',
  'Holdings', 'Infotech', 'WebWorks', 'Byte', 'Venture Works', 'Agencies',
  'Commercial', 'Solutions', 'Industries', 'Syndicate', 'Networks',
];

const STREET_NAMES = [
  'Fictional Tech Park',
  'Synthetic Business Plaza',
  'Demo Corporate Tower',
  'Model Industrial Estate',
  'Placeholder Commerce Hub',
  'Sample Enterprise Arcade',
  'Fictional Trade Centre',
  'Mock Innovation Square',
];

const LOCALITIES = [
  'MG Road', 'Station Road', 'Sector 18', 'Industrial Area Phase II',
  'Ring Road', 'Residency Road', 'Civil Lines', 'Tech Corridor',
  'Central Avenue', 'Park Street', 'Outer Ring Road', 'Lake View Enclave',
];

const FIRST_NAMES = [
  'Aarav', 'Aditi', 'Ajay', 'Akash', 'Ananya', 'Anil', 'Anjali', 'Arjun',
  'Bhavna', 'Deepak', 'Divya', 'Gaurav', 'Ishita', 'Karan', 'Kavita',
  'Manish', 'Meera', 'Mohit', 'Nandini', 'Nikhil', 'Neha', 'Pallavi',
  'Pooja', 'Pranav', 'Priya', 'Rahul', 'Rajesh', 'Ritu', 'Rohan', 'Sandeep',
  'Sanjay', 'Shreya', 'Siddharth', 'Sneha', 'Suresh', 'Tanvi', 'Varun',
  'Vikram', 'Vivek', 'Yash',
];

const LAST_NAMES = [
  'Agarwal', 'Bansal', 'Bhat', 'Chaudhary', 'Deshmukh', 'Ghosh', 'Gupta',
  'Iyer', 'Jain', 'Joshi', 'Kapoor', 'Kulkarni', 'Malhotra', 'Mehta',
  'Menon', 'Mishra', 'Nair', 'Patel', 'Rao', 'Reddy', 'Saxena', 'Sen',
  'Sharma', 'Shetty', 'Singh', 'Sinha', 'Subramanian', 'Trivedi', 'Verma',
];

// Curated clusters specifically designed for typo tolerance & similar-name disambiguation.
const SIMILAR_CLUSTERS = [
  {
    industry: 'Information Technology',
    state: 'Karnataka',
    city: 'Bengaluru',
    items: [
      { base: 'Velara Cloud Technologies', entityType: 'Private Limited', oldNames: [{ name: 'Velara WebWorks Private Limited', changedYear: 2021 }] },
      { base: 'Velara Cloud Systems', entityType: 'Private Limited', oldNames: [{ name: 'Velara Soft Systems Private Limited', changedYear: 2020 }] },
      { base: 'Velara Cloud Services', entityType: 'LLP', oldNames: [] },
      { base: 'Velara Tech Solutions', entityType: 'Private Limited', oldNames: [{ name: 'Banyan Byte Solutions Private Limited', changedYear: 2019 }] },
    ],
  },
  {
    industry: 'Financial Services',
    state: 'Maharashtra',
    city: 'Mumbai',
    items: [
      { base: 'Navya Finserve', entityType: 'Private Limited', oldNames: [{ name: 'Navya Credit Advisory Private Limited', changedYear: 2022 }] },
      { base: 'Navya FinTech Solutions', entityType: 'Private Limited', oldNames: [] },
      { base: 'Navya Financial Advisory', entityType: 'LLP', oldNames: [{ name: 'Lotus Ledger Partners LLP', changedYear: 2021 }] },
      { base: 'Navya Capital Markets', entityType: 'Public Limited', oldNames: [] },
    ],
  },
  {
    industry: 'Agriculture & Food Processing',
    state: 'Tamil Nadu',
    city: 'Coimbatore',
    items: [
      { base: 'Kaveri Agro Foods', entityType: 'Private Limited', oldNames: [{ name: 'Kaveri Farm Produce Private Limited', changedYear: 2020 }] },
      { base: 'Kaveri Agro Logistics', entityType: 'LLP', oldNames: [] },
      { base: 'Kaveri AgriTech', entityType: 'Private Limited', oldNames: [{ name: 'GreenLeaf Seeds Private Limited', changedYear: 2023 }] },
      { base: 'Kaveri Organic Dairy', entityType: 'Private Limited', oldNames: [] },
    ],
  },
  {
    industry: 'Healthcare & Pharma',
    state: 'Telangana',
    city: 'Hyderabad',
    items: [
      { base: 'Aarohan MedTech', entityType: 'Private Limited', oldNames: [{ name: 'Aarohan Surgical Devices Private Limited', changedYear: 2021 }] },
      { base: 'Aarohan Health Systems', entityType: 'Private Limited', oldNames: [] },
      { base: 'Aarohan Diagnostics', entityType: 'LLP', oldNames: [] },
      { base: 'Aarohan Pharma Labs', entityType: 'Public Limited', oldNames: [{ name: 'Aarohan LifeCare Limited', changedYear: 2022 }] },
    ],
  },
  {
    industry: 'Renewable Energy',
    state: 'Gujarat',
    city: 'Ahmedabad',
    items: [
      { base: 'Solis Energy Grid', entityType: 'Private Limited', oldNames: [{ name: 'Solis Thermal Power Private Limited', changedYear: 2021 }] },
      { base: 'Solis Solar Power', entityType: 'Public Limited', oldNames: [] },
      { base: 'Solis Green Energies', entityType: 'LLP', oldNames: [] },
      { base: 'Solis CleanTech Ventures', entityType: 'Private Limited', oldNames: [{ name: 'Sunbeam Renewables Private Limited', changedYear: 2020 }] },
    ],
  },
  {
    industry: 'Construction & Infrastructure',
    state: 'Maharashtra',
    city: 'Pune',
    items: [
      { base: 'Pragati Buildcon', entityType: 'Private Limited', oldNames: [{ name: 'Pragati Housing Developers Private Limited', changedYear: 2019 }] },
      { base: 'Pragati Infra Ventures', entityType: 'Public Limited', oldNames: [] },
      { base: 'Pragati Civil Works', entityType: 'LLP', oldNames: [] },
    ],
  },
  {
    industry: 'Information Technology',
    state: 'Haryana',
    city: 'Gurugram',
    items: [
      { base: 'Zenkore Digital Labs', entityType: 'Private Limited', oldNames: [{ name: 'Zenkore Software House Private Limited', changedYear: 2022 }] },
      { base: 'Zenkore Data Analytics', entityType: 'Private Limited', oldNames: [] },
      { base: 'Zenkore Software Solutions', entityType: 'LLP', oldNames: [{ name: 'CopperWire Infotech LLP', changedYear: 2020 }] },
      { base: 'Zenkore Cyber Systems', entityType: 'Private Limited', oldNames: [] },
    ],
  },
  {
    industry: 'Textiles & Apparel',
    state: 'Gujarat',
    city: 'Surat',
    items: [
      { base: 'Surya Textile Mills', entityType: 'Public Limited', oldNames: [{ name: 'Surya Cotton Spinning Limited', changedYear: 2018 }] },
      { base: 'Surya Apparel Exports', entityType: 'Private Limited', oldNames: [] },
      { base: 'Surya Handlooms', entityType: 'LLP', oldNames: [] },
    ],
  },
  {
    industry: 'Automotive & EV Mobility',
    state: 'Uttar Pradesh',
    city: 'Noida',
    items: [
      { base: 'Vayu Mobility Systems', entityType: 'Private Limited', oldNames: [{ name: 'Vayu Auto Components Private Limited', changedYear: 2021 }] },
      { base: 'Vayu EV Motors', entityType: 'Private Limited', oldNames: [] },
      { base: 'Vayu Logistics Network', entityType: 'LLP', oldNames: [{ name: 'SilverOak Freight LLP', changedYear: 2020 }] },
    ],
  },
  {
    industry: 'Healthcare & Pharma',
    state: 'West Bengal',
    city: 'Kolkata',
    items: [
      { base: 'Meghna Pharma Labs', entityType: 'Private Limited', oldNames: [{ name: 'Meghna Formulations Private Limited', changedYear: 2020 }] },
      { base: 'Meghna Biotech Research', entityType: 'Public Limited', oldNames: [] },
      { base: 'Meghna Life Sciences', entityType: 'LLP', oldNames: [] },
    ],
  },
  {
    industry: 'E-Commerce & Retail',
    state: 'Delhi',
    city: 'New Delhi',
    items: [
      { base: 'Sahyadri Retail Ventures', entityType: 'Private Limited', oldNames: [{ name: 'Sahyadri Supermart Private Limited', changedYear: 2021 }] },
      { base: 'Sahyadri Consumer Goods', entityType: 'LLP', oldNames: [] },
      { base: 'Sahyadri Fresh Commerce', entityType: 'Private Limited', oldNames: [] },
    ],
  },
  {
    industry: 'Information Technology',
    state: 'Kerala',
    city: 'Kochi',
    items: [
      { base: 'Indra Robotics', entityType: 'Private Limited', oldNames: [{ name: 'Indra Mechatronics Private Limited', changedYear: 2023 }] },
      { base: 'Indra Automation Systems', entityType: 'Public Limited', oldNames: [] },
      { base: 'Indra Edge AI', entityType: 'LLP', oldNames: [] },
    ],
  },
];

// Helpers to ensure strict uniqueness across all generated records.
const usedNames = new Set();
const usedOldNames = new Set();
const usedCinOrLlpin = new Set();
const usedEmails = new Set();

let cinSerialCounter = 90001; // Always 09xxxx -> clearly synthetic CIN serial.
let llpinSerialCounter = 9001; // Always 9xxx -> clearly synthetic LLPIN serial.

function makeLlpin() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  let id = '';
  do {
    const a = letters[randInt(0, letters.length - 1)];
    const b = letters[randInt(0, letters.length - 1)];
    const c = letters[randInt(0, letters.length - 1)];
    const num = String(llpinSerialCounter++);
    const tail = num.length > 4 ? num.slice(-4) : num;
    id = `${a}${b}${c}-9${tail.slice(1)}`;
  } while (usedCinOrLlpin.has(id));
  usedCinOrLlpin.add(id);
  return id;
}

function makeCin(industryCode, stateCode, year, entityType) {
  let id = '';
  do {
    const listing = entityType === 'Public Limited' && rand() < 0.4 ? 'L' : 'U';
    const serial = String(cinSerialCounter++).padStart(6, '0');
    id = `${listing}${industryCode}${stateCode}${year}${CIN_TYPE_CODE[entityType]}${serial}`;
  } while (usedCinOrLlpin.has(id));
  usedCinOrLlpin.add(id);
  return id;
}

function makeEmail(companyName, index) {
  const slug = companyName
    .toLowerCase()
    .replace(/\(opc\)|private limited|limited|llp/g, '')
    .replace(/[^a-z0-9]+/g, '')
    .slice(0, 32);
  let email = `compliance@${slug || 'company'}.example.in`;
  if (usedEmails.has(email)) {
    email = `compliance@${slug}${index}.example.in`;
  }
  usedEmails.add(email);
  return email;
}

function makeIncorporationDate(maxYear = 2024) {
  const year = randInt(2005, maxYear);
  const month = randInt(1, 12);
  const day = randInt(1, 28); // Safe across all months
  return {
    year,
    iso: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
  };
}

function makeDirectors(entityType) {
  const count = entityType === 'One Person Company' ? 1 : randInt(2, 3);
  const directors = new Set();
  while (directors.size < count) {
    directors.add(`${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`);
  }
  return Array.from(directors);
}

function makeCapital(entityType) {
  if (entityType === 'Public Limited') {
    const auth = pick([10000000, 25000000, 50000000, 100000000, 250000000]);
    const ratio = pick([0.4, 0.5, 0.6, 0.75, 1]);
    return { authorizedCapital: auth, paidUpCapital: Math.round(auth * ratio) };
  }
  if (entityType === 'One Person Company') {
    const auth = pick([100000, 500000, 1000000, 1500000]);
    const ratio = pick([0.5, 0.8, 1]);
    return { authorizedCapital: auth, paidUpCapital: Math.round(auth * ratio) };
  }
  if (entityType === 'LLP') {
    const auth = pick([200000, 500000, 1000000, 2500000, 5000000]);
    const ratio = pick([0.5, 0.75, 1]);
    return { authorizedCapital: auth, paidUpCapital: Math.round(auth * ratio) };
  }
  const auth = pick([100000, 500000, 1000000, 2500000, 5000000, 10000000, 25000000]);
  const ratio = pick([0.2, 0.4, 0.5, 0.6, 0.8, 1]);
  return { authorizedCapital: auth, paidUpCapital: Math.round(auth * ratio) };
}

function makeAddress(city, state, pinPrefix) {
  const unit = randInt(101, 908);
  const pinSuffix = String(randInt(1, 99)).padStart(3, '0');
  return `Unit ${unit}, ${pick(STREET_NAMES)}, ${pick(LOCALITIES)}, ${city}, ${state} ${pinPrefix}${pinSuffix}`;
}

function makeLastFilingYear(status, incYear) {
  if (status === 'Active') return Math.max(incYear, pick([2024, 2025, 2025]));
  if (status === 'Dormant') return Math.max(incYear, randInt(Math.max(incYear, 2020), 2024));
  if (status === 'Under Liquidation') return Math.max(incYear, randInt(Math.max(incYear, 2019), 2023));
  return Math.max(incYear, randInt(Math.max(incYear, 2016), 2022));
}

function buildCompanyRecord({
  index,
  name,
  oldNames,
  entityType,
  status,
  stateObj,
  city,
  industryObj,
  incYearMax = 2024,
}) {
  const { year: incYear, iso: incorporationDate } = makeIncorporationDate(incYearMax);
  const normalizedOldNames = oldNames.map((item) => ({
    name: item.name,
    changedYear: Math.max(incYear, Math.min(2025, item.changedYear)),
  }));

  const idType = entityType === 'LLP' ? 'LLPIN' : 'CIN';
  const cinOrLlpin =
    idType === 'LLPIN'
      ? makeLlpin()
      : makeCin(industryObj.code, stateObj.code, incYear, entityType);

  const { authorizedCapital, paidUpCapital } = makeCapital(entityType);

  return {
    id: `FS-${String(index).padStart(4, '0')}`,
    name,
    oldNames: normalizedOldNames,
    cinOrLlpin,
    idType,
    entityType,
    status,
    state: stateObj.state,
    stateCode: stateObj.code,
    city,
    registeredAddress: makeAddress(city, stateObj.state, stateObj.pinPrefix),
    incorporationDate,
    industry: industryObj.name,
    authorizedCapital,
    paidUpCapital,
    directors: makeDirectors(entityType),
    email: makeEmail(name, index),
    lastFilingYear: makeLastFilingYear(status, incYear),
    dataSource: 'fictional-synthetic',
  };
}

function generateAll() {
  const companies = [];
  let index = 1;

  // 1. Insert curated similar-name clusters first (great for disambiguation & typo tests).
  for (const cluster of SIMILAR_CLUSTERS) {
    const industryObj = INDUSTRIES.find((i) => i.name === cluster.industry);
    const stateObj = STATES.find((s) => s.state === cluster.state);

    for (const item of cluster.items) {
      const fullName = `${item.base} ${ENTITY_SUFFIX[item.entityType]}`;
      usedNames.add(fullName.toLowerCase());
      for (const old of item.oldNames) {
        usedOldNames.add(old.name.toLowerCase());
      }

      const maxYear =
        item.oldNames.length > 0
          ? Math.min(...item.oldNames.map((o) => o.changedYear)) - 1
          : 2024;

      companies.push(
        buildCompanyRecord({
          index: index++,
          name: fullName,
          oldNames: item.oldNames,
          entityType: item.entityType,
          status: pickWeighted(STATUS_WEIGHTS),
          stateObj,
          city: cluster.city,
          industryObj,
          incYearMax: Math.max(2010, maxYear),
        }),
      );
    }
  }

  // Ensure all 5 statuses exist inside the dataset cleanly later too.
  // 2. Generate the remaining records up to TOTAL_COMPANIES (600).
  const targetOldNameTotal = 148; // Comfortably above the required 100+.
  let currentWithOldNames = companies.filter((c) => c.oldNames.length > 0).length;

  let attempts = 0;
  while (companies.length < TOTAL_COMPANIES) {
    attempts++;
    if (attempts > 10000) {
      throw new Error('Could not generate enough unique company names.');
    }

    const industryObj = pick(INDUSTRIES);
    const stateObj = pick(STATES);
    const city = pick(stateObj.cities);
    const entityType = pickWeighted(ENTITY_WEIGHTS);
    const status = pickWeighted(STATUS_WEIGHTS);

    const prefix = pick(PREFIXES);
    const industryWord = pick(industryObj.words);
    const includeTag = rand() < 0.55;
    const tag = includeTag ? ` ${pick(SECONDARY_TAGS)}` : '';
    const baseName = `${prefix}${tag} ${industryWord}`.replace(/\s+/g, ' ').trim();
    const fullName = `${baseName} ${ENTITY_SUFFIX[entityType]}`;

    const key = fullName.toLowerCase();
    if (usedNames.has(key) || usedOldNames.has(key)) continue;
    usedNames.add(key);

    // Decide whether this company gets 1 or 2 previous names.
    const remainingNeeded = targetOldNameTotal - currentWithOldNames;
    const remainingSlots = TOTAL_COMPANIES - companies.length;
    const shouldHaveOldName =
      remainingNeeded > 0 &&
      (remainingNeeded >= remainingSlots || rand() < remainingNeeded / remainingSlots);

    const oldNames = [];
    let incYearMax = 2024;

    if (shouldHaveOldName) {
      const oldCount = rand() < 0.2 ? 2 : 1;
      const firstChangeYear = randInt(2018, 2024);
      incYearMax = Math.max(2008, firstChangeYear - 2);

      for (let k = 0; k < oldCount; k++) {
        let candidate = '';
        let guard = 0;
        do {
          const oldPrefix = k === 0 && rand() < 0.55 ? prefix : pick(PREFIXES);
          const oldWord = pick(OLD_NAME_TAGS);
          candidate = `${oldPrefix} ${oldWord} ${ENTITY_SUFFIX[entityType]}`;
          guard++;
        } while (
          (usedNames.has(candidate.toLowerCase()) ||
            usedOldNames.has(candidate.toLowerCase())) &&
          guard < 50
        );

        if (guard < 50) {
          usedOldNames.add(candidate.toLowerCase());
          const changedYear =
            oldCount === 2 && k === 0
              ? Math.max(incYearMax + 1, firstChangeYear - randInt(2, 4))
              : firstChangeYear;
          oldNames.push({ name: candidate, changedYear });
        }
      }

      if (oldNames.length > 0) {
        oldNames.sort((a, b) => a.changedYear - b.changedYear);
        currentWithOldNames++;
      }
    }

    companies.push(
      buildCompanyRecord({
        index: index++,
        name: fullName,
        oldNames,
        entityType,
        status,
        stateObj,
        city,
        industryObj,
        incYearMax,
      }),
    );
  }

  return companies;
}

const dataset = generateAll();
fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
fs.writeFileSync(OUTPUT_PATH, JSON.stringify(dataset, null, 2) + '\n', 'utf-8');

console.log(`Generated ${dataset.length} fictional companies -> ${OUTPUT_PATH}`);
