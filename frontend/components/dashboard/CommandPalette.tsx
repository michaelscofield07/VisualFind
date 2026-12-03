'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Archive,
  ArrowRight,
  Boxes,
  Clock3,
  Copy,
  CornerDownLeft,
  FolderOpen,
  Image as ImageIcon,
  LayoutDashboard,
  Moon,
  Search,
  Settings,
  ShieldAlert,
  Sparkles,
  Sun,
  UploadCloud,
  Wand2,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useDashboard } from './DashboardProvider';
import { DashboardImage } from './DashboardImage';
import { cn } from './ui';
import type { DashImage } from '@/lib/dashboard';

type CommandPaletteProps = {
  open: boolean;
  onClose: () => void;
  onOpenPreview?: (image: DashImage) => void;
};

type PaletteItem = {
  id: string;
  category: 'Pages' | 'Actions' | 'Images' | 'Recent Searches';
  title: string;
  subtitle?: string;
  icon: LucideIcon;
  badge?: string;
  href?: string;
  action?: () => void;
  image?: DashImage;
};

const PAGE_ITEMS: Omit<PaletteItem, 'id' | 'category'>[] = [
  { title: 'Dashboard Home', subtitle: 'Overview & metrics', icon: LayoutDashboard, href: '/dashboard' },
  { title: 'All Images', subtitle: 'Browse complete sample library', icon: ImageIcon, href: '/dashboard/images' },
  { title: 'AI Visual Search', subtitle: 'Natural-language image discovery', icon: Sparkles, href: '/dashboard/search' },
  { title: 'Upload Images', subtitle: 'Drag & drop image ingestion', icon: UploadCloud, href: '/dashboard/upload' },
  { title: 'Collections', subtitle: 'Curated library folders', icon: FolderOpen, href: '/dashboard/collections' },
  { title: 'Smart Groups & ZIP Export', subtitle: 'Attribute-based grouping & archives', icon: Wand2, href: '/dashboard/groups' },
  { title: 'Visual Clusters', subtitle: 'Visual similarity clusters', icon: Boxes, href: '/dashboard/clusters' },
  { title: 'Duplicate Detection', subtitle: 'Exact and near duplicates review', icon: Copy, href: '/dashboard/duplicates' },
  { title: 'Image Quality', subtitle: 'Blur, resolution and exposure warnings', icon: ShieldAlert, href: '/dashboard/quality' },
  { title: 'Exports & Manifests', subtitle: 'JSON, CSV and ZIP manifests', icon: Archive, href: '/dashboard/exports' },
  { title: 'Recent Searches', subtitle: 'Query history & results', icon: Clock3, href: '/dashboard/recent' },
  { title: 'Settings', subtitle: 'Workspace and display preferences', icon: Settings, href: '/dashboard/settings' },
];

export function CommandPalette({ open, onClose, onOpenPreview }: CommandPaletteProps) {
  const router = useRouter();
  const { images, recents, theme, setTheme, toast } = useDashboard();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const q = query.trim().toLowerCase();
    const result: PaletteItem[] = [];

    // Search query action
    if (q) {
      result.push({
        id: `search-${q}`,
        category: 'Actions',
        title: `Search AI for “${query}”`,
        subtitle: 'Run natural-language condition match',
        icon: Sparkles,
        badge: 'Enter',
        action: () => {
          onClose();
          router.push(`/dashboard/search?q=${encodeURIComponent(query)}`);
        },
      });
    }

    // Matching pages
    const matchingPages = PAGE_ITEMS.filter(
      (p) => !q || p.title.toLowerCase().includes(q) || (p.subtitle && p.subtitle.toLowerCase().includes(q))
    ).map((p, idx) => ({
      ...p,
      id: `page-${idx}`,
      category: 'Pages' as const,
      action: () => {
        onClose();
        if (p.href) router.push(p.href);
      },
    }));
    result.push(...matchingPages);

    // Matching images (up to 6)
    if (q) {
      const matchingImages = images
        .filter((img) => `${img.filename} ${img.description} ${img.tags.join(' ')}`.toLowerCase().includes(q))
        .slice(0, 6)
        .map((img) => ({
          id: `img-${img.id}`,
          category: 'Images' as const,
          title: img.filename,
          subtitle: `${img.collection} · ${img.tags.slice(0, 3).join(', ')}`,
          icon: ImageIcon,
          image: img,
          badge: `${img.width}×${img.height}`,
          action: () => {
            onClose();
            if (onOpenPreview) {
              onOpenPreview(img);
            } else {
              router.push(`/dashboard/images?q=${encodeURIComponent(img.filename)}`);
            }
          },
        }));
      result.push(...matchingImages);
    }

    // Quick actions when query is empty or matches
    if (!q || 'theme'.includes(q) || 'mode'.includes(q) || 'dark'.includes(q) || 'light'.includes(q)) {
      result.push({
        id: 'action-theme',
        category: 'Actions',
        title: theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme',
        subtitle: 'Toggle dashboard appearance',
        icon: theme === 'dark' ? Sun : Moon,
        action: () => {
          setTheme(theme === 'dark' ? 'light' : 'dark');
          toast({
            title: `Switched to ${theme === 'dark' ? 'light' : 'dark'} theme`,
            tone: 'info',
          });
          onClose();
        },
      });
    }

    // Recent searches when query is empty
    if (!q && recents.length) {
      recents.slice(0, 3).forEach((r, idx) => {
        result.push({
          id: `recent-${idx}`,
          category: 'Recent Searches',
          title: r.query,
          subtitle: `${r.results} results found · ${r.when}`,
          icon: Clock3,
          action: () => {
            onClose();
            router.push(`/dashboard/search?q=${encodeURIComponent(r.query)}`);
          },
        });
      });
    }

    return result;
  }, [query, images, recents, theme, setTheme, toast, onClose, router, onOpenPreview]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [items.length]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, items.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + items.length) % Math.max(1, items.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (items[selectedIndex]) {
        items[selectedIndex].action?.();
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  useEffect(() => {
    if (listRef.current) {
      const activeEl = listRef.current.querySelector('[data-selected="true"]');
      activeEl?.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  if (!open) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 pt-16 sm:pt-24">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#05060a]/75 backdrop-blur-md"
        />

        {/* Modal Dialog */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: -12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -8 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-dash-line bg-dash-surface shadow-[0_30px_90px_-20px_rgba(0,0,0,0.85)] ring-1 ring-white/10"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header Input */}
          <div className="relative flex items-center border-b border-dash-line px-4 py-3.5">
            <Search size={18} className="text-dash-faint shrink-0" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search images, jump to pages or run actions…"
              aria-label="Command palette input"
              className="h-9 w-full bg-transparent px-3 text-[14px] text-dash-ink outline-none placeholder:text-dash-faint"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="vf-icon-btn h-7 w-7 text-dash-faint hover:text-dash-ink"
              >
                <X size={14} />
              </button>
            ) : null}
            <kbd className="ml-2 rounded border border-dash-line bg-dash-soft px-1.5 py-0.5 text-[10px] font-medium text-dash-faint">
              Esc
            </kbd>
          </div>

          {/* Results List */}
          <div
            ref={listRef}
            className="vf-scrollbar-thin max-h-[380px] overflow-y-auto p-2"
            role="listbox"
          >
            {items.length === 0 ? (
              <div className="py-12 text-center">
                <Search size={24} className="mx-auto text-dash-faint/60" />
                <p className="mt-2 text-[13px] font-medium text-dash-body">No matching results</p>
                <p className="mt-0.5 text-[11px] text-dash-faint">
                  Try searching for keywords like “car”, “dog”, “laptop”, “sunset”, or “export”
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                {items.map((item, idx) => {
                  const isSelected = idx === selectedIndex;
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.id}
                      role="option"
                      aria-selected={isSelected}
                      data-selected={isSelected}
                      onClick={() => item.action?.()}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={cn(
                        'group flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition-colors',
                        isSelected
                          ? 'bg-brand-50 text-dash-ink'
                          : 'text-dash-muted hover:bg-dash-soft/70 hover:text-dash-body'
                      )}
                    >
                      {item.image ? (
                        <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg bg-dash-raised ring-1 ring-dash-line">
                          <DashboardImage
                            image={item.image}
                            width={96}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      ) : (
                        <span
                          className={cn(
                            'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors',
                            isSelected
                              ? 'border-brand-200 bg-brand-100/50 text-brand-700'
                              : 'border-dash-line bg-dash-soft text-dash-faint group-hover:text-dash-body'
                          )}
                        >
                          <Icon size={15} />
                        </span>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-[13px] font-medium leading-snug">
                            {item.title}
                          </p>
                          <span className="text-[10px] uppercase tracking-wider text-dash-faint">
                            {item.category}
                          </span>
                        </div>
                        {item.subtitle ? (
                          <p className="truncate text-[11px] text-dash-faint leading-tight mt-0.5">
                            {item.subtitle}
                          </p>
                        ) : null}
                      </div>

                      {item.badge ? (
                        <span className="rounded-md border border-dash-line bg-dash-soft px-1.5 py-0.5 text-[10px] font-medium text-dash-faint">
                          {item.badge}
                        </span>
                      ) : (
                        <CornerDownLeft
                          size={13}
                          className={cn(
                            'text-dash-faint transition-opacity',
                            isSelected ? 'opacity-100 text-brand-600' : 'opacity-0'
                          )}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer Bar */}
          <div className="flex items-center justify-between border-t border-dash-line bg-dash-soft/40 px-4 py-2.5 text-[11px] text-dash-faint">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <kbd className="rounded border border-dash-line bg-dash-raised px-1 py-0.5 text-[9px]">↑↓</kbd>
                Navigate
              </span>
              <span className="flex items-center gap-1">
                <kbd className="rounded border border-dash-line bg-dash-raised px-1 py-0.5 text-[9px]">↵</kbd>
                Open
              </span>
              <span className="flex items-center gap-1">
                <kbd className="rounded border border-dash-line bg-dash-raised px-1 py-0.5 text-[9px]">Esc</kbd>
                Close
              </span>
            </div>
            <span className="text-[10.5px] font-medium text-brand-700">VisualFind Quick Jump</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
