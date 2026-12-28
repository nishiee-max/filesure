import { useEffect, useRef, useState } from 'react';
import {
  Building2,
  Calendar,
  Check,
  Copy,
  FileCheck2,
  History,
  IndianRupee,
  Mail,
  MapPin,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import {
  formatCompactINR,
  formatCurrencyINR,
  formatDate,
  formatIdentifier,
} from '../utils/format';
import type { CompanySearchResult } from '../utils/search';
import { StatusBadge } from './StatusBadge';

interface CompanyDrawerProps {
  result: CompanySearchResult | null;
  onClose: () => void;
}

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function CompanyDrawer({ result, onClose }: CompanyDrawerProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  const company = result?.company ?? null;

  // Reset copy state whenever the user opens a different company.
  useEffect(() => {
    setCopiedId(null);
  }, [company?.id]);

  // Move focus into the dialog, close on Escape, and lock background scrolling.
  useEffect(() => {
    if (!company) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [company, onClose]);

  if (!company || !result) return null;

  const isLlp = company.entityType === 'LLP';
  const isCopied = copiedId === company.cinOrLlpin;

  async function handleCopyIdentifier() {
    if (!company) return;
    const text = company.cinOrLlpin;

    let copied = false;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch {
        copied = false;
      }
    }

    // Fallback for restricted HTTP/webview contexts without Clipboard API access.
    if (!copied) {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        copied = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        copied = false;
      }
    }

    if (copied) {
      setCopiedId(text);
      window.setTimeout(() => setCopiedId(null), 2000);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-company-title"
    >
      {/* Dimmed backdrop */}
      <button
        type="button"
        aria-label="Close company details"
        onClick={onClose}
        className="fixed inset-0 cursor-default bg-slate-900/40 backdrop-blur-[2px] transition-opacity"
      />

      {/* Slide-over panel */}
      <aside className="relative z-10 flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
        {/* Drawer header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-5 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={company.status} />
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                {company.entityType}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800 ring-1 ring-inset ring-amber-600/20">
                <ShieldAlert className="h-3 w-3" />
                Fictional Data
              </span>
            </div>

            <h2
              id="drawer-company-title"
              className="mt-2.5 text-xl font-bold leading-snug tracking-tight text-slate-900"
            >
              {company.name}
            </h2>
            <p className="mt-1 text-sm text-slate-500">{company.industry}</p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-6 sm:px-6">
          {/* Match context banner when opened from a previous-name or ID search */}
          {result.matchReason === 'oldName' && result.matchedOldName && (
            <div className="flex items-start gap-2.5 rounded-xl border border-blue-200 bg-blue-50/80 p-3.5 text-sm text-blue-900">
              <History className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
              <p>
                Matched via previous legal name:{' '}
                <strong>{result.matchedOldName}</strong>
              </p>
            </div>
          )}

          {/* Identifier highlight card */}
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/80 to-blue-50/50 p-4">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-700">
                Synthetic {company.idType} Identifier
              </p>
              <p className="mt-1 truncate font-mono text-base font-bold text-slate-900 sm:text-lg">
                {formatIdentifier(company.cinOrLlpin)}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                <span className="whitespace-nowrap">
                  Record ID: <span className="font-mono">{company.id}</span>
                </span>
                {' · '}
                <span className="whitespace-nowrap">
                  State code: <span className="font-mono">{company.stateCode}</span>
                </span>
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopyIdentifier}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs font-semibold text-indigo-700 shadow-sm transition-colors hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            >
              {isCopied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>

          {/* Registration & Filing Details */}
          <section aria-labelledby="section-registration">
            <h3
              id="section-registration"
              className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              <Building2 className="h-4 w-4 text-indigo-600" />
              Registration & Compliance
            </h3>
            <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  Incorporation Date
                </dt>
                <dd className="mt-1 text-sm font-semibold text-slate-900">
                  {formatDate(company.incorporationDate)}
                </dd>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <FileCheck2 className="h-3.5 w-3.5 text-slate-400" />
                  Last Filing Year
                </dt>
                <dd className="mt-1 text-sm font-semibold text-slate-900">
                  {company.lastFilingYear}
                </dd>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <IndianRupee className="h-3.5 w-3.5 text-slate-400" />
                  {isLlp ? 'Contribution Obligation' : 'Authorized Capital'}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-slate-900">
                  {formatCurrencyINR(company.authorizedCapital)}
                  <span className="ml-1.5 text-xs font-normal text-slate-500">
                    ({formatCompactINR(company.authorizedCapital)})
                  </span>
                </dd>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                  <IndianRupee className="h-3.5 w-3.5 text-slate-400" />
                  {isLlp ? 'Contributed Capital' : 'Paid-Up Capital'}
                </dt>
                <dd className="mt-1 text-sm font-semibold text-slate-900">
                  {formatCurrencyINR(company.paidUpCapital)}
                  <span className="ml-1.5 text-xs font-normal text-slate-500">
                    ({formatCompactINR(company.paidUpCapital)})
                  </span>
                </dd>
              </div>
            </dl>
          </section>

          {/* Previous Names History */}
          <section aria-labelledby="section-old-names">
            <h3
              id="section-old-names"
              className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              <History className="h-4 w-4 text-indigo-600" />
              Previous Names History
            </h3>

            {company.oldNames.length === 0 ? (
              <p className="mt-3 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-4 text-sm text-slate-500">
                No previous legal names recorded for this entity.
              </p>
            ) : (
              <ul className="mt-3 space-y-2.5">
                {company.oldNames.map((entry) => (
                  <li
                    key={`${entry.name}-${entry.changedYear}`}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 shadow-xs"
                  >
                    <span className="text-sm font-medium text-slate-800">
                      {entry.name}
                    </span>
                    <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
                      Until {entry.changedYear}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Directors / Partners */}
          <section aria-labelledby="section-directors">
            <h3
              id="section-directors"
              className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              <Users className="h-4 w-4 text-indigo-600" />
              {isLlp ? 'Designated Partners' : 'Directors'} (Fictional)
            </h3>
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {company.directors.map((person) => (
                <li
                  key={person}
                  className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-700">
                    {getInitials(person)}
                  </span>
                  <span className="text-sm font-medium text-slate-800">
                    {person}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Registered Office & Contact */}
          <section aria-labelledby="section-address">
            <h3
              id="section-address"
              className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              <MapPin className="h-4 w-4 text-indigo-600" />
              Registered Office & Contact
            </h3>
            <div className="mt-3 space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 text-sm">
              <div>
                <p className="font-semibold text-slate-900">
                  {company.city}, {company.state}
                </p>
                <p className="mt-1 leading-relaxed text-slate-600">
                  {company.registeredAddress}
                </p>
              </div>
              <div className="flex items-center gap-2 border-t border-slate-200/70 pt-3 text-slate-600">
                <Mail className="h-4 w-4 shrink-0 text-slate-400" />
                <span className="truncate font-mono text-xs sm:text-sm">
                  {company.email}
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/80 px-5 py-3.5 sm:px-6">
          <p className="text-xs text-slate-500">
            Source: <span className="font-medium text-slate-700">fictional-synthetic</span>
          </p>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 focus:outline-none focus:ring-4 focus:ring-slate-900/15"
          >
            Close
          </button>
        </div>
      </aside>
    </div>
  );
}
