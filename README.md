# FileSure — Fictional Indian Company Search

A modern, responsive web application for searching, filtering, inspecting, and exporting a synthetic dataset of **600 fictional Indian companies and LLPs**. Built as a college take-home assignment with React, Vite, TypeScript, Tailwind CSS, and Fuse.js.

## Live Demo

- **Live App (Vercel):** [https://filesure-gamma-three.vercel.app](https://filesure-gamma-three.vercel.app)
- **GitHub Repository:** [https://github.com/nishiee-max/filesure](https://github.com/nishiee-max/filesure)

> **Synthetic Data Disclaimer:** Every company name, CIN/LLPIN-style identifier, address, capital figure, director/partner name, and email address (`.example.in`) in this repository is **100% fictional and synthetically generated** for educational demonstration. None of the records represent real companies or official Ministry of Corporate Affairs (MCA) filings.

---

## Features

- **600 Unique Fictional Companies** — Deterministic dataset generated via script (`scripts/generateCompanies.mjs`) and verified by an automated validator (`scripts/validateCompanies.mjs`).
- **Typo-Tolerant Search (Fuse.js)** — Finds companies even with spelling mistakes (e.g., `Velra Clud Technologes` → `Velara Cloud Technologies Private Limited`).
- **Previous Company Name Search** — **148 companies** include historical names (`181` total previous-name entries). Matching rows display a `Former name` badge and context banner inside the detail panel.
- **CIN & LLPIN Lookup** — Supports exact CIN (`U72900KA2011PTC090001`), LLPIN with or without hyphen (`BAZ-9001` / `BAZ9001`), and clean partial prefix matching (`U72900KA201`) without noisy fuzzy mismatches.
- **Similar-Name Disambiguation** — Curated similar-name clusters (e.g., `Velara Cloud`, `Navya`, `Kaveri`, `Zenkore`, `Aarohan`) let evaluators distinguish entities by type, city, status, and ID.
- **Filters & Sorting** — Combine **State** (`14` Indian states/UTs) and **Status** (`Active`, `Strike Off`, `Dormant`, `Inactive`, `Under Liquidation`) filters with sorting (`Best match`, `Name A–Z / Z–A`, `Newest / Oldest incorporated`).
- **Slide-Over Company Detail Drawer** — Displays full registration details, compliance year, capital/contribution (INR full & compact), previous-name history, fictional directors/partners, registered office address, and one-click **Copy CIN/LLPIN** with fallback support. Closes with `Escape`, backdrop click, or the close button.
- **Helpful Empty & No-Result States** — Explains exactly which query/filters returned `0` results, offers contextual recovery buttons, and provides clickable sample lookups.
- **Live CSV Export** — Export either the **currently filtered/searched results** or **all 600 companies** as an Excel-friendly RFC 4180 CSV (UTF-8 BOM, comma/quote/newline escaping, and formula-injection protection).
- **Responsive & Accessible UI** — Full table on desktop (`≥ 1024px`), stacked cards on tablet and mobile, keyboard row activation (`Tab` + `Enter`), explicit `<select>` ARIA labels, and modal focus management.

---

## Technology Stack

| Technology | Purpose |
| :--- | :--- |
| **React 19** | Reusable UI components and reactive state |
| **Vite 8** | Fast local dev server and production bundler |
| **TypeScript** | Strict type safety across models, utilities, and UI |
| **Tailwind CSS v4** | Utility-first responsive styling |
| **Fuse.js** | Client-side typo-tolerant fuzzy search |
| **Lucide React** | Clean, lightweight UI icons |
| **Vitest** | Automated unit tests for core logic |
| **JSON** | Local synthetic dataset (`600` records, works offline) |

---

## Architecture

Because 600 records fit comfortably in the browser (~`140 kB` gzipped total app bundle), all search, filtering, sorting, and CSV generation run purely on the client with no backend server required.

```mermaid
flowchart LR
    Data["companies.json (600 fictional records)"] --> Search["src/utils/search.ts (Exact ID + Fuse.js)"]
    Query["Search Query"] --> Search
    Search --> Filter["src/utils/filters.ts (State & Status)"]
    Filters["Active Filters"] --> Filter
    Filter --> Sort["src/utils/sort.ts (Relevance / Name / Date)"]
    Sort --> UI["CompanyTable & Pagination"]
    Sort --> CSV["src/utils/exportCsv.ts (Filtered or All CSV)"]
    UI --> Drawer["CompanyDrawer (Details + Copy ID)"]
    UI --> Empty["EmptyState (Contextual Recovery)"]
```

**Search ranking priority:**
1. Exact CIN/LLPIN match (ignores spaces and hyphens)
2. Exact current company name match
3. Exact previous company name match
4. Partial/prefix CIN/LLPIN match (deterministic; skips noisy fuzzy hits when digits are present)
5. Typo-tolerant Fuse.js fuzzy matches weighted toward current names, then previous names

---

## Project Folder Structure

```text
filesure/
├── ai-chats/                    # Original AI conversation export folder & checklist
│   └── README.md
├── docs/
│   └── screenshots/             # Verified UI screenshots
│       ├── tablet-directory.png
│       └── mobile-drawer.png
├── public/
│   └── favicon.svg
├── scripts/
│   ├── generateCompanies.mjs    # Deterministic 600-company generator
│   └── validateCompanies.mjs    # Automated dataset integrity validator
├── src/
│   ├── components/
│   │   ├── CompanyDrawer.tsx    # Slide-over company detail panel
│   │   ├── CompanyTable.tsx     # Responsive table (desktop) / cards (tablet & mobile)
│   │   ├── EmptyState.tsx       # Contextual no-result recovery view
│   │   ├── FilterBar.tsx        # State, status, sort, active chips & CSV export
│   │   ├── Header.tsx           # Branding & synthetic data banner
│   │   ├── Pagination.tsx       # Page navigation & page size selector
│   │   ├── SearchBar.tsx        # Search input, clear button & sample chips
│   │   └── StatusBadge.tsx      # Accessible company status badge
│   ├── data/
│   │   └── companies.json       # 600 synthetic Indian companies & LLPs
│   ├── types/
│   │   └── company.ts           # TypeScript interfaces & status/entity constants
│   ├── utils/
│   │   ├── exportCsv.ts         # RFC 4180 CSV escaping & download helper
│   │   ├── filters.ts           # State/status filtering helpers
│   │   ├── format.ts            # INR currency, date, ID & count formatters
│   │   ├── search.ts            # Fuse.js + exact/partial ID + old-name search
│   │   ├── sort.ts              # Non-mutating relevance, name & date sorting
│   │   └── *.test.ts            # 5 Vitest unit test suites (32 tests)
│   ├── App.tsx                  # Main application state & pipeline
│   ├── index.css                # Tailwind CSS v4 import & base styles
│   └── main.tsx                 # React entry point
├── index.html
├── package.json
├── tsconfig.json
├── vercel.json                  # Vercel build configuration
└── vite.config.ts
```

---

## Dataset Summary

Verified via `npm run data:validate`:

- **Total records:** `600` (`468` CIN, `132` LLPIN — all unique)
- **Companies with previous names:** `148` (`33` with multiple previous names, `181` total historical entries)
- **Geography:** `14` Indian states/UTs across `33` cities
- **Industries:** `14` categories
- **Entity types:** Private Limited (`331`), LLP (`132`), Public Limited (`79`), One Person Company (`58`)
- **Statuses:** Active (`386`), Strike Off (`82`), Dormant (`55`), Inactive (`48`), Under Liquidation (`29`)
- **Similar-name clusters (3+ sharing first word):** `112`

### Sample Queries to Try

| Query | What It Tests |
| :--- | :--- |
| `Velara Cloud` | Similar-name disambiguation (`6` matches) |
| `Velra Clud Technologes` | Typo-tolerant fuzzy search |
| `SilverOak Freight` | Previous company name lookup (`Vayu Logistics Network LLP`) |
| `U72900KA2011PTC090001` | Exact CIN lookup |
| `BAZ-9001` or `BAZ9001` | Exact LLPIN lookup (hyphen optional) |
| `U72900KA201` | Partial CIN prefix lookup (`3` exact prefix hits) |

---

## Installation & Local Development

**Prerequisites:** Node.js `18+` and `npm`.

```bash
# 1. Clone the repository
git clone https://github.com/nishiee-max/filesure.git
cd filesure

# 2. Install dependencies
npm install

# 3. Start the local development server
npm run dev
```

Open the URL printed in your terminal (typically `http://localhost:5173/`).

---

## Testing & Verification Commands

```bash
npm run data:validate   # Validate 600 unique records, IDs, old names & synthetic tags
npm run typecheck       # Run TypeScript strict type checking (tsc --noEmit)
npm test                # Run Vitest unit tests (5 files, 32 tests)
npm run build           # Typecheck + build production bundle into dist/
npm run preview         # Preview the production dist/ build locally
```

To regenerate the deterministic dataset from scratch:

```bash
npm run data:generate
npm run data:validate
```

---

## Screenshots

### Tablet Directory View (`768×1024`)
![FileSure Tablet Directory View](./docs/screenshots/tablet-directory.png)

### Mobile Company Detail Drawer (`375×812`)
![FileSure Mobile Detail Drawer](./docs/screenshots/mobile-drawer.png)

*(Optional: you can also add a desktop `1280×800` screenshot to `docs/screenshots/desktop-directory.png` after deploying.)*

---

## Deployment (Vercel)

This project is pre-configured for **Vercel** via [vercel.json](./vercel.json):

- **Framework Preset:** `Vite`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Live Demo URL:** [https://filesure-gamma-three.vercel.app](https://filesure-gamma-three.vercel.app)

---

## AI Conversation Documentation

Original AI development conversations and export instructions are tracked in [ai-chats/README.md](./ai-chats/README.md). No fabricated transcripts are included.

---

## License / Notice

Created as a college take-home assignment using synthetic fictional data only.
