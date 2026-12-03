'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Eye,
  MoreHorizontal,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { collectionById, mockDetections, type DashImage } from '@/lib/dashboard';
import { useDashboard } from './DashboardProvider';
import { DashboardImage } from './DashboardImage';
import { cn, type ViewMode } from './ui';

type ImageCardProps = {
  image: DashImage;
  view?: ViewMode;
  similarity?: number;
  matched?: string[];
  selected?: boolean;
  onSelect?: () => void;
  onOpen: () => void;
  onRemove?: () => void;
};

function SimilarityPill({ value, subtle = false }: { value: number; subtle?: boolean }) {
  return (
    <span
      title="Condition match percentage representing query condition coverage across sample tags"
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold tabular-nums',
        subtle
          ? 'bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100'
          : 'bg-dash-surface/95 text-brand-700 shadow-sm backdrop-blur',
      )}
    >
      <Sparkles size={10} />
      {value}% condition match
    </span>
  );
}

function IconButton({
  label,
  onClick,
  children,
  active,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      className={cn(
        'flex h-8 w-8 items-center justify-center rounded-lg border text-white backdrop-blur transition-colors',
        active
          ? 'border-brand-300 bg-brand-600'
          : 'border-white/25 bg-dash-surface/15 hover:bg-dash-surface/25',
      )}
    >
      {children}
    </button>
  );
}

export function ImageCard({
  image,
  view = 'grid',
  similarity,
  matched,
  selected = false,
  onSelect,
  onOpen,
  onRemove,
}: ImageCardProps) {
  const { toast, preferences } = useDashboard();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const collection = collectionById(image.collection);
  const detections = mockDetections(image);
  const showSimilarity = preferences.showSimilarity && typeof similarity === 'number';

  useEffect(() => {
    if (!menuOpen) return;
    const handle = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, [menuOpen]);

  const copyFilename = async () => {
    try {
      await navigator.clipboard.writeText(image.filename);
      toast({ title: 'Filename copied', description: image.filename, tone: 'success' });
    } catch {
      toast({ title: 'Could not copy filename', tone: 'error' });
    }
    setMenuOpen(false);
  };

  const menu = menuOpen ? (
    <div
      ref={menuRef}
      className={cn(
        'vf-pop absolute right-2 z-30 w-48 overflow-hidden rounded-xl border border-dash-line bg-dash-surface p-1 shadow-[0_18px_40px_-18px_rgba(16,24,40,0.35)]',
        view === 'list' ? 'top-[62px]' : 'top-12',
      )}
    >
      <button
        type="button"
        onClick={copyFilename}
        className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] text-dash-body transition-colors hover:bg-dash-soft"
      >
        <Copy size={13} className="text-dash-faint" />
        Copy filename
      </button>
      {onSelect ? (
        <button
          type="button"
          onClick={() => {
            onSelect();
            setMenuOpen(false);
          }}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] text-dash-body transition-colors hover:bg-dash-soft"
        >
          {selected ? (
            <CheckCircle2 size={13} className="text-brand-600" />
          ) : (
            <Check size={13} className="text-dash-faint" />
          )}
          {selected ? 'Deselect image' : 'Select image'}
        </button>
      ) : null}
      {onRemove ? (
        <button
          type="button"
          onClick={() => {
            onRemove();
            setMenuOpen(false);
          }}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] text-rose-600 transition-colors hover:bg-rose-50"
        >
          <Trash2 size={13} />
          Remove from library
        </button>
      ) : null}
    </div>
  ) : null;

  if (view === 'list') {
    return (
      <article
        className={cn(
          'group relative flex items-center gap-4 rounded-xl border bg-dash-surface p-3 transition-all duration-300 hover:border-brand-200 hover:shadow-[0_12px_28px_-20px_rgba(16,24,40,0.35)]',
          selected ? 'border-brand-400 ring-2 ring-brand-100' : 'border-dash-line',
        )}
      >
        <button
          type="button"
          onClick={onOpen}
          className="relative h-[76px] w-[104px] shrink-0 overflow-hidden rounded-lg bg-dash-soft"
          aria-label={`Preview ${image.filename}`}
        >
          <DashboardImage image={image} width={400} sizes="104px" className="transition-transform duration-500 group-hover:scale-[1.04]" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-[13px] font-medium text-dash-ink">{image.filename}</p>
            {showSimilarity ? <SimilarityPill value={similarity as number} subtle /> : null}
          </div>
          <p className="mt-0.5 line-clamp-1 text-[12px] text-dash-muted">{image.description}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px] text-dash-faint">
            <span>
              {collection.name} · {image.addedLabel}
              {image.source === 'upload' ? ' · Just uploaded' : ''}
            </span>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1">
              <Sparkles size={10} className="text-brand-500" />
              {detections.length} detected object{detections.length === 1 ? '' : 's'}
            </span>
          </div>
          {matched?.length ? (
            <div className="mt-1.5 flex flex-wrap items-center gap-1">
              <span className="text-[9.5px] font-semibold uppercase tracking-[0.08em] text-dash-faint">
                Matched
              </span>
              {matched.slice(0, 4).map((token) => (
                <span
                  key={token}
                  className="rounded-full border border-brand-200/60 bg-brand-50 px-1.5 py-0.5 text-[9.5px] font-medium text-brand-700"
                >
                  {token}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onOpen}
            aria-label="View image"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-dash-line text-dash-muted transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
          >
            <Eye size={14} />
          </button>
          {onSelect ? (
            <button
              type="button"
              onClick={onSelect}
              aria-label={selected ? 'Deselect image' : 'Select image'}
              aria-pressed={selected}
              className={cn(
                'flex h-8 w-8 items-center justify-center rounded-lg border transition-colors',
                selected
                  ? 'border-brand-300 bg-brand-50 text-brand-700'
                  : 'border-dash-line text-dash-muted hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700',
              )}
            >
              <CheckCircle2 size={14} />
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => setMenuOpen((current) => !current)}
            aria-label="More actions"
            aria-expanded={menuOpen}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-dash-line text-dash-muted transition-colors hover:border-brand-300 hover:bg-brand-50 hover:text-brand-700"
          >
            <MoreHorizontal size={14} />
          </button>
        </div>
        {menu}
      </article>
    );
  }

  return (
    <article
      className={cn(
        'group relative overflow-hidden rounded-xl border bg-dash-surface transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-[0_16px_32px_-22px_rgba(16,24,40,0.4)]',
        selected ? 'border-brand-400 ring-2 ring-brand-100' : 'border-dash-line',
      )}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={onOpen}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onOpen();
          }
        }}
        className="relative block aspect-[4/3] w-full cursor-pointer overflow-hidden bg-dash-soft text-left"
        aria-label={`Preview ${image.filename}`}
      >
        <DashboardImage
          image={image}
          className="transition-transform duration-500 group-hover:scale-[1.04]"
        />

        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1020]/55 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100" />

        {showSimilarity ? (
          <span className="absolute left-2.5 top-2.5">
            <SimilarityPill value={similarity as number} />
          </span>
        ) : null}

        {selected ? (
          <span className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-white shadow-sm">
            <Check size={13} strokeWidth={3} />
          </span>
        ) : null}

        <span className="pointer-events-none absolute inset-x-0 bottom-0 flex translate-y-1 items-center justify-end gap-1.5 p-2.5 opacity-100 transition-all duration-300 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-within:translate-y-0 sm:group-focus-within:opacity-100">
          <span className="pointer-events-auto">
            <IconButton
              label="View image"
              onClick={() => {
                onOpen();
              }}
            >
              <Eye size={14} />
            </IconButton>
          </span>
          {onSelect ? (
            <span className="pointer-events-auto">
              <IconButton label={selected ? 'Deselect image' : 'Select image'} active={selected} onClick={onSelect}>
                <CheckCircle2 size={14} />
              </IconButton>
            </span>
          ) : null}
          <span className="pointer-events-auto">
            <IconButton label="More actions" onClick={() => setMenuOpen((current) => !current)}>
              <MoreHorizontal size={14} />
            </IconButton>
          </span>
        </span>
      </div>

      <div className="px-3.5 py-3">
        <p className="truncate text-[12.5px] font-medium text-dash-ink">{image.filename}</p>
        <p className="mt-0.5 truncate text-[11.5px] text-dash-muted">{image.description}</p>
        <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px] text-dash-faint">
          <span className="truncate">
            {collection.name} · {image.addedLabel}
            {image.source === 'upload' ? ' · Just uploaded' : ''}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1">
            <Sparkles size={9} className="text-brand-500" />
            {detections.length}
          </span>
        </div>
        {matched?.length ? (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {matched.slice(0, 3).map((token) => (
              <span
                key={token}
                className="rounded-full border border-brand-200/60 bg-brand-50 px-1.5 py-0.5 text-[9px] font-medium text-brand-700"
              >
                {token}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      {menu}
    </article>
  );
}
