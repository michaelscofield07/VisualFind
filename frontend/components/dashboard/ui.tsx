'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, animate, motion, useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowUpDown,
  Check,
  ChevronDown,
  FlaskConical,
  LayoutGrid,
  List,
  Loader2,
  X,
  type LucideIcon,
} from 'lucide-react';
import { SORT_OPTIONS, type SortKey } from '@/lib/dashboard';
import { useDashboard } from './DashboardProvider';

export type ViewMode = 'grid' | 'list';

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

export function AnimatedNumber({
  value,
  format,
}: {
  value: number;
  format?: (value: number) => string;
}) {
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(0);
  const previous = useRef(0);

  useEffect(() => {
    if (reduce) {
      setDisplay(value);
      previous.current = value;
      return;
    }
    const controls = animate(previous.current, value, {
      duration: 0.85,
      ease: [0.23, 1, 0.32, 1],
      onUpdate: (latest) => setDisplay(latest),
    });
    previous.current = value;
    return () => controls.stop();
  }, [value, reduce]);

  return <span className="vf-tabular">{format ? format(display) : Math.round(display).toLocaleString()}</span>;
}

export function PageHeader({
  title,
  description,
  children,
  eyebrow,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
  eyebrow?: string;
}) {
  return (
    <div className="vf-rise flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-brand-700">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="text-[25px] font-semibold tracking-[-0.03em] text-dash-ink sm:text-[29px]">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 max-w-2xl text-[13px] leading-6 text-dash-muted">{description}</p>
        ) : null}
      </div>
      {children ? <div className="flex flex-wrap items-center gap-2">{children}</div> : null}
    </div>
  );
}

export function SectionHeading({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-dash-ink">{title}</h2>
        {description ? <p className="mt-0.5 text-[12px] text-dash-muted">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}

export function StatCard({
  icon: Icon,
  label,
  value,
  note,
  badge,
  tone = 'brand',
  format,
  children,
}: {
  icon: LucideIcon;
  label: string;
  value: string | number;
  note?: string;
  badge?: string;
  tone?: 'brand' | 'emerald' | 'amber' | 'sky' | 'violet';
  format?: (value: number) => string;
  children?: React.ReactNode;
}) {
  const tones: Record<string, string> = {
    brand: 'bg-brand-50 text-brand-700 ring-brand-100',
    emerald: 'bg-emerald-500/10 text-emerald-500 ring-emerald-500/15',
    amber: 'bg-amber-500/10 text-amber-500 ring-amber-500/15',
    sky: 'bg-sky-500/10 text-sky-500 ring-sky-500/15',
    violet: 'bg-violet-500/10 text-violet-400 ring-violet-500/15',
  };

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-dash-line bg-dash-surface p-4 shadow-[var(--vf-shadow-panel)] transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-300/60 hover:shadow-[var(--vf-shadow-lift)] sm:p-[18px]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[11.5px] font-medium text-dash-muted">{label}</p>
          <p className="mt-2 text-[26px] font-semibold leading-none tracking-[-0.035em] text-dash-ink">
            {typeof value === 'number' ? <AnimatedNumber value={value} format={format} /> : value}
          </p>
        </div>
        <span
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset transition-transform duration-300 group-hover:-translate-y-0.5',
            tones[tone],
          )}
        >
          <Icon size={17} strokeWidth={1.9} />
        </span>
      </div>
      <div className="mt-2 flex items-center gap-2">
        {badge ? (
          <span className="rounded-full border border-dash-line bg-dash-soft px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-dash-faint">
            {badge}
          </span>
        ) : null}
        {note ? <p className="truncate text-[10.5px] text-dash-faint">{note}</p> : null}
      </div>
      {children}
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  children,
  compact = false,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  children?: React.ReactNode;
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        'vf-fade flex flex-col items-center justify-center rounded-2xl border border-dashed border-dash-line bg-dash-surface/60 text-center',
        compact ? 'px-6 py-10' : 'px-6 py-16',
      )}
    >
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100">
        <Icon size={22} strokeWidth={1.7} />
      </span>
      <h3 className="mt-4 text-[15px] font-semibold text-dash-ink">{title}</h3>
      <p className="mt-1.5 max-w-sm text-[12.5px] leading-6 text-dash-muted">{description}</p>
      {children ? <div className="mt-5 flex flex-wrap items-center justify-center gap-2">{children}</div> : null}
    </div>
  );
}

export function Spinner({ label, className }: { label?: string; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2 text-[12.5px] text-dash-muted', className)}>
      <Loader2 size={15} className="animate-spin text-brand-500" />
      {label}
    </span>
  );
}

export function SkeletonGrid({ count = 8, view = 'grid' }: { count?: number; view?: ViewMode }) {
  if (view === 'list') {
    return (
      <div className="space-y-3" aria-hidden>
        {Array.from({ length: Math.min(count, 6) }).map((_, index) => (
          <div
            key={index}
            className="flex items-center gap-4 rounded-xl border border-dash-line bg-dash-surface p-3"
          >
            <div className="vf-skeleton h-[76px] w-[104px] shrink-0 rounded-lg" />
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="vf-skeleton h-3 w-1/3 rounded-full" />
              <div className="vf-skeleton h-2.5 w-2/3 rounded-full" />
              <div className="vf-skeleton h-2.5 w-1/4 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4" aria-hidden>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="overflow-hidden rounded-xl border border-dash-line bg-dash-surface">
          <div className="vf-skeleton aspect-[4/3] w-full" />
          <div className="space-y-2.5 p-3.5">
            <div className="vf-skeleton h-3 w-3/4 rounded-full" />
            <div className="vf-skeleton h-2.5 w-1/2 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function SortMenu({
  value,
  onChange,
  className,
  options = SORT_OPTIONS,
}: {
  value: SortKey;
  onChange: (value: SortKey) => void;
  className?: string;
  options?: { value: SortKey; label: string }[];
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = options.find((option) => option.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const handle = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, [open]);

  return (
    <div ref={ref} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-dash-line bg-dash-surface px-3 text-[12px] font-medium text-dash-body transition-colors hover:border-brand-300 hover:text-dash-ink"
      >
        <ArrowUpDown size={13} className="text-dash-faint" />
        <span>Sort: {current.label}</span>
        <ChevronDown
          size={13}
          className={cn('text-dash-faint transition-transform', open && 'rotate-180')}
        />
      </button>
      {open ? (
        <div
          role="listbox"
          className="vf-pop absolute right-0 top-full z-40 mt-2 w-44 overflow-hidden rounded-xl border border-dash-line bg-dash-raised p-1 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.55)]"
        >
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={option.value === value}
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
              className={cn(
                'flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[12px] transition-colors',
                option.value === value
                  ? 'bg-brand-50 font-medium text-brand-700'
                  : 'text-dash-body hover:bg-dash-soft',
              )}
            >
              {option.label}
              {option.value === value ? <Check size={13} /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function ViewToggle({
  value,
  onChange,
}: {
  value: ViewMode;
  onChange: (value: ViewMode) => void;
}) {
  return (
    <div className="inline-flex h-9 items-center rounded-lg border border-dash-line bg-dash-surface p-0.5">
      <button
        type="button"
        onClick={() => onChange('grid')}
        aria-label="Grid view"
        aria-pressed={value === 'grid'}
        className={cn(
          'flex h-8 w-8 items-center justify-center rounded-md transition-colors',
          value === 'grid'
            ? 'bg-brand-50 text-brand-700'
            : 'text-dash-faint hover:bg-dash-soft hover:text-dash-body',
        )}
      >
        <LayoutGrid size={15} />
      </button>
      <button
        type="button"
        onClick={() => onChange('list')}
        aria-label="List view"
        aria-pressed={value === 'list'}
        className={cn(
          'flex h-8 w-8 items-center justify-center rounded-md transition-colors',
          value === 'list'
            ? 'bg-brand-50 text-brand-700'
            : 'text-dash-faint hover:bg-dash-soft hover:text-dash-body',
        )}
      >
        <List size={15} />
      </button>
    </div>
  );
}

export function Segmented({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string; icon?: LucideIcon }[];
}) {
  return (
    <div className="vf-seg">
      {options.map((option) => {
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            data-active={value === option.value}
            aria-pressed={value === option.value}
            onClick={() => onChange(option.value)}
          >
            {Icon ? <Icon size={13} /> : null}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export function FilterChip({
  active,
  onClick,
  children,
  count,
}: {
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  count?: number;
}) {
  return (
    <button type="button" className="vf-chip" data-active={active} aria-pressed={active} onClick={onClick}>
      {children}
      {typeof count === 'number' ? (
        <span className="vf-tabular rounded-full bg-dash-soft px-1.5 text-[9.5px] text-dash-faint">
          {count}
        </span>
      ) : null}
    </button>
  );
}

export type DemoOption = {
  label: string;
  description?: string;
  active?: boolean;
  onSelect: () => void;
};

export function DemoMenu({ options, label = 'Demo states' }: { options: DemoOption[]; label?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handle = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-dashed border-dash-line bg-dash-surface/70 px-3 text-[11.5px] font-medium text-dash-muted transition-colors hover:border-brand-300 hover:text-dash-ink"
      >
        <FlaskConical size={13} />
        {label}
      </button>
      {open ? (
        <div
          role="menu"
          className="vf-pop absolute right-0 top-full z-40 mt-2 w-64 overflow-hidden rounded-xl border border-dash-line bg-dash-raised p-1.5 shadow-[0_18px_40px_-18px_rgba(0,0,0,0.55)]"
        >
          <p className="px-2.5 pb-1.5 pt-1 text-[9.5px] font-semibold uppercase tracking-[0.12em] text-dash-faint">
            Preview UI states
          </p>
          {options.map((option) => (
            <button
              key={option.label}
              type="button"
              role="menuitem"
              onClick={() => {
                option.onSelect();
                setOpen(false);
              }}
              className={cn(
                'flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-dash-soft',
                option.active && 'bg-brand-50/70',
              )}
            >
              <span
                className={cn(
                  'mt-1 flex h-3 w-3 shrink-0 items-center justify-center rounded-full border',
                  option.active ? 'border-brand-500 bg-brand-600 text-white' : 'border-dash-line',
                )}
              >
                {option.active ? <Check size={8} strokeWidth={3} /> : null}
              </span>
              <span>
                <span className="block text-[12px] font-medium text-dash-body">{option.label}</span>
                {option.description ? (
                  <span className="mt-0.5 block text-[10.5px] leading-4 text-dash-faint">
                    {option.description}
                  </span>
                ) : null}
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------- Dialogs ------------------------------ */

function useDialogChrome(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);
}

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}) {
  const [mounted, setMounted] = useState(false);
  const { theme } = useDashboard();
  useDialogChrome(open, onClose);

  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const width = size === 'sm' ? 'max-w-md' : size === 'lg' ? 'max-w-3xl' : 'max-w-xl';

  return createPortal(
    <AnimatePresence>
      {open ? (
        <motion.div
          className="vf-theme-scope fixed inset-0 z-[95] flex items-end justify-center overflow-y-auto bg-[#05060a]/70 p-4 backdrop-blur-sm sm:items-center"
          data-theme={theme}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={cn(
              'relative w-full overflow-hidden rounded-2xl border border-dash-line bg-dash-surface shadow-[0_40px_120px_-30px_rgba(0,0,0,0.75)]',
              width,
            )}
            initial={{ opacity: 0, y: 16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.99 }}
            transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-dash-line px-5 py-4">
              <div>
                <h2 className="text-[15px] font-semibold text-dash-ink">{title}</h2>
                {description ? (
                  <p className="mt-1 text-[11.5px] leading-5 text-dash-muted">{description}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="vf-icon-btn -mr-1 -mt-1 h-8 w-8 shrink-0 border-transparent bg-transparent"
              >
                <X size={15} />
              </button>
            </div>
            <div className="max-h-[70vh] overflow-y-auto px-5 py-4">{children}</div>
            {footer ? (
              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-dash-line bg-dash-soft/40 px-5 py-3.5">
                {footer}
              </div>
            ) : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  tone = 'danger',
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  tone?: 'danger' | 'primary';
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <>
          <button type="button" className="vf-btn vf-btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className={cn(
              'vf-btn',
              tone === 'danger'
                ? 'border border-rose-500/30 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25'
                : 'vf-btn-primary',
            )}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmLabel}
          </button>
        </>
      }
    >
      <div className="flex gap-3">
        <span
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-xl',
            tone === 'danger'
              ? 'bg-rose-500/10 text-rose-400 ring-1 ring-inset ring-rose-500/20'
              : 'bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100',
          )}
        >
          <AlertTriangle size={17} />
        </span>
        <p className="text-[12.5px] leading-6 text-dash-muted">{description}</p>
      </div>
    </Dialog>
  );
}
