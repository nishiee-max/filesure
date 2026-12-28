import { Building2, Database, ShieldAlert } from 'lucide-react';

interface HeaderProps {
  totalCompanies: number;
}

export function Header({ totalCompanies }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      {/* Subtle top synthetic-data notice bar */}
      <div className="border-b border-amber-200/70 bg-amber-50/90">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-1.5 text-xs font-medium text-amber-900 sm:px-6 lg:px-8">
          <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-amber-600" />
          <span>
            <strong>Synthetic Demo Data:</strong> All {totalCompanies} records
            are fictional and generated for educational use — not official MCA
            filings.
          </span>
        </div>
      </div>

      {/* Main navigation bar */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-sm shadow-indigo-200">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-slate-900">
                FileSure
              </span>
              <span className="hidden rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-600/15 sm:inline-block">
                Directory
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Fictional Indian Company Search
            </p>
          </div>
        </div>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-2 sm:gap-3"
        >
          <a
            href="#directory"
            className="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 sm:inline-flex"
          >
            Companies
          </a>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700">
            <Database className="h-3.5 w-3.5 text-indigo-600" />
            <span>{totalCompanies} records</span>
          </div>
        </nav>
      </div>
    </header>
  );
}
