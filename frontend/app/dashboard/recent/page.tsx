'use client';

import Link from 'next/link';
import { ArrowUpRight, Clock3, History, Search, Trash2, X } from 'lucide-react';
import { useDashboard } from '@/components/dashboard/DashboardProvider';
import { EmptyState, PageHeader, StatCard } from '@/components/dashboard/ui';

export default function RecentSearchesPage() {
  const { recents, removeRecent, clearRecents, toast } = useDashboard();

  const totalResults = recents.reduce((total, recent) => total + recent.results, 0);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Recent searches"
        description="Re-run a natural-language query or tidy up your local search history."
      >
        <Link href="/dashboard/search" className="vf-btn vf-btn-primary">
          <Search size={14} />
          New search
        </Link>
        <button
          type="button"
          disabled={!recents.length}
          onClick={() => {
            clearRecents();
            toast({
              title: 'Search history cleared',
              description: 'Recent searches were removed from this demo workspace.',
              tone: 'success',
            });
          }}
          className="vf-btn vf-btn-danger"
        >
          <Trash2 size={13} />
          Clear all
        </button>
      </PageHeader>

      {recents.length ? (
        <>
          <section className="vf-stagger grid grid-cols-2 gap-3.5 lg:grid-cols-3">
            <StatCard
              icon={History}
              label="Saved searches"
              value={recents.length}
              note="stored in this browser"
              badge="Demo"
            />
            <StatCard
              icon={Search}
              label="Mock results returned"
              value={totalResults}
              note="across your history"
              badge="Mock"
              tone="sky"
            />
            <div className="col-span-2 rounded-2xl border border-dash-line bg-dash-surface p-4 shadow-[var(--vf-shadow-panel)] lg:col-span-1">
              <div className="flex items-center gap-2 text-[11.5px] font-medium text-dash-muted">
                <Clock3 size={14} className="text-dash-faint" />
                Most recent
              </div>
              <p className="mt-2 truncate text-[15px] font-semibold tracking-[-0.02em] text-dash-ink">
                {recents[0].query}
              </p>
              <p className="mt-0.5 text-[10.5px] text-dash-faint">{recents[0].when}</p>
            </div>
          </section>

          <section className="vf-rise overflow-hidden rounded-2xl border border-dash-line bg-dash-surface shadow-[var(--vf-shadow-panel)]">
            <div className="flex items-center justify-between border-b border-dash-line px-4 py-3 sm:px-5">
              <h2 className="text-[13px] font-semibold text-dash-ink">Search history</h2>
              <span className="text-[10px] text-dash-faint">Stored locally · demo only</span>
            </div>
            <ul className="divide-y divide-dash-line">
              {recents.map((recent) => (
                <li
                  key={recent.id}
                  className="group flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-dash-soft sm:px-5"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100">
                    <History size={15} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/dashboard/search?q=${encodeURIComponent(recent.query)}`}
                      className="block truncate text-[12.5px] font-medium text-dash-ink transition-colors hover:text-brand-700"
                    >
                      {recent.query}
                    </Link>
                    <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-dash-faint">
                      <span className="inline-flex items-center gap-1">
                        <Clock3 size={10} />
                        {recent.when}
                      </span>
                      <span aria-hidden>·</span>
                      <span>
                        {recent.results} result{recent.results === 1 ? '' : 's'}
                      </span>
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <Link
                      href={`/dashboard/search?q=${encodeURIComponent(recent.query)}`}
                      className="vf-btn vf-btn-secondary h-8 px-2.5"
                    >
                      <span className="hidden sm:inline">Search</span>
                      <ArrowUpRight size={12} />
                    </Link>
                    <button
                      type="button"
                      aria-label={`Remove ${recent.query}`}
                      onClick={() => {
                        removeRecent(recent.id);
                        toast({
                          title: 'Search removed',
                          description: recent.query,
                          tone: 'info',
                        });
                      }}
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-dash-faint transition-colors hover:bg-rose-500/10 hover:text-rose-400"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </>
      ) : (
        <EmptyState
          icon={History}
          title="No recent searches yet"
          description="Run a search and it will appear here so you can pick it up again later. History is stored in local state only."
        >
          <Link href="/dashboard/search" className="vf-btn vf-btn-primary">
            <Search size={13} />
            Start searching
          </Link>
        </EmptyState>
      )}
    </div>
  );
}
