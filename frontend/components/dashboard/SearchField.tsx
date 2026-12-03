'use client';

import { ArrowRight, Search, X } from 'lucide-react';
import { cn } from './ui';

export function SearchField({
  value,
  onChange,
  onSubmit,
  size = 'md',
  placeholder = "Describe what you're looking for…",
  buttonLabel = 'Search',
  autoFocus = false,
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  size?: 'md' | 'lg';
  placeholder?: string;
  buttonLabel?: string;
  autoFocus?: boolean;
  className?: string;
}) {
  const large = size === 'lg';

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className={cn(
        'group rounded-2xl border border-dash-line bg-dash-surface shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-all duration-200 focus-within:border-brand-300 focus-within:shadow-[0_10px_30px_-18px_rgba(79,70,229,0.45)] focus-within:ring-4 focus-within:ring-brand-100/60',
        large
          ? 'flex flex-col gap-2 p-2 sm:h-16 sm:flex-row sm:items-center sm:gap-2 sm:py-0 sm:pl-4 sm:pr-1.5'
          : 'flex h-12 items-center gap-2 pl-4 pr-1.5',
        className,
      )}
    >
      <div
        className={cn(
          'flex min-w-0 items-center gap-2',
          large ? 'h-10 px-1.5 sm:h-full sm:flex-1 sm:px-0' : 'flex-1',
        )}
      >
        <Search
          size={large ? 19 : 16}
          className="shrink-0 text-dash-faint transition-colors group-focus-within:text-brand-600"
        />
        <input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          autoFocus={autoFocus}
          autoComplete="off"
          className={cn(
            'h-full min-w-0 flex-1 bg-transparent text-dash-ink outline-none placeholder:text-dash-faint',
            large ? 'text-[14px] sm:text-[15px]' : 'text-[13px]',
          )}
        />
        {value ? (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear search"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-dash-faint transition-colors hover:bg-dash-soft hover:text-dash-body"
          >
            <X size={15} />
          </button>
        ) : null}
      </div>
      <button
        type="submit"
        className={cn(
          'inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-600 font-medium text-white shadow-[0_6px_16px_-8px_rgba(79,70,229,0.9)] transition-colors hover:bg-brand-700',
          large
            ? 'h-11 w-full px-4 text-[13px] sm:h-12 sm:w-auto sm:px-5'
            : 'h-9 px-3.5 text-[12px]',
        )}
      >
        <span className={large ? 'inline sm:hidden' : 'hidden sm:inline'}>{buttonLabel}</span>
        <ArrowRight size={large ? 16 : 14} />
      </button>
    </form>
  );
}
