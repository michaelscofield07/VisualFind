'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Archive,
  Bell,
  Boxes,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  FolderOpen,
  HardDrive,
  History,
  Image as Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  ScanSearch,
  Search,
  Settings,
  ShieldAlert,
  Sparkles,
  Sun,
  UploadCloud,
  UserRound,
  Wand2,
  X,
  type LucideIcon,
} from 'lucide-react';
import { buildDuplicateGroups, buildQualityIssues } from '@/lib/dashboard';
import { useDashboard } from './DashboardProvider';
import { CommandPalette } from './CommandPalette';
import { ToastStack } from './ToastStack';
import { cn } from './ui';

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
  badge?: number;
  hint?: string;
};

const NAV_SECTIONS: { label: string; items: Omit<NavItem, 'badge'>[] }[] = [
  {
    label: 'Workspace',
    items: [
      { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, exact: true },
      { href: '/dashboard/images', label: 'All Images', icon: Images },
      { href: '/dashboard/upload', label: 'Upload Images', icon: UploadCloud },
      { href: '/dashboard/search', label: 'AI Search', icon: Sparkles },
      { href: '/dashboard/collections', label: 'Collections', icon: FolderOpen },
    ],
  },
  {
    label: 'Organise',
    items: [
      { href: '/dashboard/groups', label: 'Smart Groups', icon: Wand2 },
      { href: '/dashboard/clusters', label: 'Visual Clusters', icon: Boxes },
      { href: '/dashboard/duplicates', label: 'Duplicate Detection', icon: Copy },
      { href: '/dashboard/quality', label: 'Image Quality', icon: ShieldAlert },
    ],
  },
  {
    label: 'Library',
    items: [
      { href: '/dashboard/recent', label: 'Recent Searches', icon: History },
      { href: '/dashboard/exports', label: 'Exports', icon: Archive },
    ],
  },
];

const SETTINGS_ITEM: Omit<NavItem, 'badge'> = {
  href: '/dashboard/settings',
  label: 'Settings',
  icon: Settings,
};

const NOTIFICATIONS: { icon: LucideIcon; title: string; time: string; tone: string }[] = [
  {
    icon: Sparkles,
    title: '2 new matches in “golden retriever”',
    time: '12 min ago',
    tone: 'bg-brand-50 text-brand-700',
  },
  {
    icon: UploadCloud,
    title: 'Sample upload batch added to your library',
    time: 'Yesterday',
    tone: 'bg-emerald-500/10 text-emerald-500',
  },
  {
    icon: FolderOpen,
    title: 'Collection “Outdoors” was updated',
    time: '2 days ago',
    tone: 'bg-amber-500/10 text-amber-500',
  },
  {
    icon: ShieldAlert,
    title: 'Quality review flagged 3 new images',
    time: '3 days ago',
    tone: 'bg-rose-500/10 text-rose-400',
  },
];

function LogoMark({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={cn(
        'relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-brand-500 via-brand-600 to-violet-600 text-white shadow-[0_8px_20px_-10px_rgba(94,108,235,0.9)] ring-1 ring-white/15',
        compact && 'h-8 w-8',
      )}
    >
      <ScanSearch size={17} strokeWidth={2.2} />
    </span>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast, theme, setTheme, images, preferences } = useDashboard();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [unread, setUnread] = useState(true);
  const [query, setQuery] = useState('');

  const searchRef = useRef<HTMLInputElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  const badges = useMemo(
    () => ({
      duplicates: buildDuplicateGroups(images).length,
      quality: buildQualityIssues(images).length,
    }),
    [images],
  );

  const sections = useMemo(
    () =>
      NAV_SECTIONS.map((section) => ({
        ...section,
        items: section.items.map((item) => ({
          ...item,
          badge:
            item.href === '/dashboard/duplicates'
              ? badges.duplicates
              : item.href === '/dashboard/quality'
                ? badges.quality
                : undefined,
        })),
      })),
    [badges],
  );

  const activeItem = useMemo(() => {
    const all = [...sections.flatMap((section) => section.items), SETTINGS_ITEM];
    return all
      .filter((item) => pathname === item.href || (!item.exact && pathname.startsWith(`${item.href}/`)))
      .sort((a, b) => b.href.length - a.href.length)[0];
  }, [pathname, sections]);

  const activeSection = useMemo(
    () =>
      sections.find((section) => section.items.some((item) => item.href === activeItem?.href))?.label ??
      'Workspace',
    [sections, activeItem],
  );

  const pageTitle = activeItem?.label ?? 'Dashboard';

  useEffect(() => {
    setMobileOpen(false);
    setBellOpen(false);
    setUserOpen(false);
    setPaletteOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        setBellOpen(false);
        setUserOpen(false);
        setPaletteOpen(false);
        return;
      }
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA' || target?.isContentEditable;
      if (typing) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setPaletteOpen(true);
        return;
      }
      if (event.key === '/') {
        event.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const handle = (event: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(event.target as Node)) setBellOpen(false);
      if (userRef.current && !userRef.current.contains(event.target as Node)) setUserOpen(false);
    };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  const submitTopbarSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push('/dashboard/search');
      return;
    }
    router.push(`/dashboard/search?q=${encodeURIComponent(trimmed)}`);
    setQuery('');
  };

  const hasUnread = unread && preferences.notifications;

  return (
    <div className="vf-dashboard" data-theme={theme}>
      <div
        aria-hidden
        onClick={() => setMobileOpen(false)}
        className={cn(
          'fixed inset-0 z-40 bg-[#05060a]/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden',
          mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col border-r border-dash-line bg-dash-surface/95 backdrop-blur-xl transition-[transform,width] duration-300 ease-smooth lg:translate-x-0',
          collapsed ? 'lg:w-[80px]' : 'lg:w-[256px]',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div
          className={cn(
            'flex h-16 shrink-0 items-center gap-2.5 border-b border-dash-line px-4',
            collapsed && 'lg:justify-center lg:px-2',
          )}
        >
          <Link
            href="/dashboard"
            className="flex min-w-0 items-center gap-2.5 rounded-lg"
            aria-label="VisualFind dashboard home"
          >
            <LogoMark />
            <span className={cn('min-w-0 leading-tight', collapsed && 'lg:hidden')}>
              <span className="block truncate text-[14.5px] font-semibold tracking-[-0.02em] text-dash-ink">
                VisualFind
              </span>
              <span className="block truncate text-[9.5px] font-medium uppercase tracking-[0.12em] text-dash-faint">
                Visual intelligence
              </span>
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="vf-icon-btn ml-auto h-8 w-8 border-transparent bg-transparent lg:hidden"
          >
            <X size={16} />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setCollapsed((current) => !current)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="absolute -right-3 top-[74px] z-10 hidden h-6 w-6 items-center justify-center rounded-full border border-dash-line bg-dash-raised text-dash-muted shadow-sm transition-colors hover:border-brand-300 hover:text-dash-ink lg:flex"
        >
          {collapsed ? <ChevronRight size={13} /> : <ChevronLeft size={13} />}
        </button>

        <nav
          className="vf-scrollbar-thin flex-1 overflow-y-auto px-3 py-4"
          aria-label="Dashboard navigation"
        >
          {sections.map((section, sectionIndex) => (
            <div key={section.label} className={cn(sectionIndex > 0 && 'mt-5')}>
              <p
                className={cn(
                  'mb-1.5 px-3 text-[9px] font-semibold uppercase tracking-[0.16em] text-dash-faint',
                  collapsed && 'lg:hidden',
                )}
              >
                {section.label}
              </p>
              {collapsed ? (
                <div className="mb-2 hidden justify-center lg:flex">
                  <span className="h-px w-6 bg-dash-line" />
                </div>
              ) : null}
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const active =
                    pathname === item.href || (!item.exact && pathname.startsWith(`${item.href}/`));
                  const Icon = item.icon;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'vf-nav-item group relative flex items-center gap-3 rounded-xl px-3 py-2 text-[12.5px] font-medium transition-all duration-200',
                          active
                            ? 'bg-brand-50 text-dash-ink'
                            : 'text-dash-muted hover:bg-dash-soft hover:text-dash-ink',
                          collapsed && 'lg:justify-center lg:px-0',
                        )}
                      >
                        {active ? (
                          <motion.span
                            layoutId="vf-nav-active"
                            className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-brand-600"
                            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                          />
                        ) : null}
                        <Icon
                          size={16.5}
                          strokeWidth={1.9}
                          className={cn(
                            'shrink-0 transition-all duration-200 group-hover:scale-[1.06]',
                            active ? 'text-brand-700' : 'text-dash-faint group-hover:text-dash-body',
                          )}
                        />
                        <span className={cn('truncate', collapsed && 'lg:hidden')}>{item.label}</span>
                        {typeof item.badge === 'number' && item.badge > 0 ? (
                          <span
                            className={cn(
                              'vf-tabular ml-auto rounded-full bg-dash-soft px-1.5 py-0.5 text-[9px] font-semibold text-dash-muted ring-1 ring-inset ring-dash-line',
                              collapsed && 'lg:hidden',
                            )}
                          >
                            {item.badge}
                          </span>
                        ) : null}
                        {collapsed ? <span className="vf-nav-tip">{item.label}</span> : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}

          <div className="mt-5 border-t border-dash-line pt-3">
            <Link
              href={SETTINGS_ITEM.href}
              aria-current={pathname === SETTINGS_ITEM.href ? 'page' : undefined}
              className={cn(
                'vf-nav-item group relative flex items-center gap-3 rounded-xl px-3 py-2 text-[12.5px] font-medium transition-all duration-200',
                pathname === SETTINGS_ITEM.href
                  ? 'bg-brand-50 text-dash-ink'
                  : 'text-dash-muted hover:bg-dash-soft hover:text-dash-ink',
                collapsed && 'lg:justify-center lg:px-0',
              )}
            >
              {pathname === SETTINGS_ITEM.href ? (
                <motion.span
                  layoutId="vf-nav-active"
                  className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-brand-600"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              ) : null}
              <Settings
                size={16.5}
                strokeWidth={1.9}
                className={cn(
                  'shrink-0 transition-colors',
                  pathname === SETTINGS_ITEM.href
                    ? 'text-brand-700'
                    : 'text-dash-faint group-hover:text-dash-body',
                )}
              />
              <span className={cn('truncate', collapsed && 'lg:hidden')}>Settings</span>
              {collapsed ? <span className="vf-nav-tip">Settings</span> : null}
            </Link>
          </div>
        </nav>

        <div className="border-t border-dash-line p-3">
          <div
            className={cn(
              'rounded-xl border border-dash-line bg-dash-soft/60 p-3',
              collapsed && 'lg:hidden',
            )}
          >
            <div className="flex items-center gap-2 text-[10.5px] font-semibold text-dash-body">
              <HardDrive size={13} className="text-dash-faint" />
              Storage
              <span className="ml-auto rounded-full border border-dash-line px-1.5 py-0.5 text-[8.5px] font-semibold uppercase tracking-[0.08em] text-dash-faint">
                Demo
              </span>
            </div>
            <p className="mt-1.5 text-[10.5px] text-dash-muted">2.4 GB of 10 GB used</p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-dash-line">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: '24%' }}
                transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1], delay: 0.15 }}
                className="h-full rounded-full bg-gradient-to-r from-brand-500 to-violet-500"
              />
            </div>
          </div>
          <div
            className={cn(
              'mt-2 flex items-center gap-2 rounded-lg px-2 py-1.5',
              collapsed && 'lg:justify-center lg:px-0',
            )}
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[10px] font-semibold text-brand-700 ring-1 ring-inset ring-brand-100">
              AR
            </span>
            <div className={cn('min-w-0', collapsed && 'lg:hidden')}>
              <p className="truncate text-[11px] font-medium text-dash-body">Alex Rivera</p>
              <p className="truncate text-[9.5px] text-dash-faint">Demo workspace</p>
            </div>
          </div>
        </div>
      </aside>

      <div
        className={cn(
          'flex min-h-[100dvh] flex-col transition-[padding] duration-300 ease-smooth',
          collapsed ? 'lg:pl-[80px]' : 'lg:pl-[256px]',
        )}
      >
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b border-dash-line bg-dash-bg/80 px-4 backdrop-blur-xl sm:gap-3 sm:px-6">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation"
            className="vf-icon-btn h-9 w-9 shrink-0 lg:hidden"
          >
            <Menu size={17} />
          </button>

          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[9.5px] font-medium uppercase tracking-[0.12em] text-dash-faint">
              <span className="hidden sm:inline">{activeSection}</span>
              <span className="hidden text-dash-line sm:inline">/</span>
              <span className="text-dash-muted">{pageTitle}</span>
            </p>
            <p className="truncate text-[13px] font-semibold leading-tight text-dash-ink">{pageTitle}</p>
          </div>

          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open command palette and quick search"
              className="relative hidden md:flex h-9 w-[210px] items-center gap-2 rounded-lg border border-dash-line bg-dash-soft/80 px-3 text-left text-[12px] text-dash-faint transition-all hover:border-brand-300 hover:bg-dash-surface hover:text-dash-body lg:w-[280px]"
            >
              <Search size={14} className="shrink-0 text-dash-faint" />
              <span className="truncate">Search library or jump to…</span>
              <kbd className="pointer-events-none ml-auto rounded border border-dash-line bg-dash-raised px-1.5 py-0.5 text-[9px] font-medium text-dash-faint">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              aria-label="Open search palette"
              className="vf-icon-btn h-9 w-9 md:hidden"
            >
              <Search size={16} />
            </button>

            <Link
              href="/dashboard/upload"
              aria-label="Quick upload"
              title="Quick upload"
              className="vf-icon-btn hidden h-9 w-9 sm:inline-flex"
            >
              <UploadCloud size={16} />
            </Link>

            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
              className="vf-icon-btn relative h-9 w-9 overflow-hidden"
            >
              <AnimatePresence initial={false} mode="wait">
                {theme === 'dark' ? (
                  <motion.span
                    key="sun"
                    initial={{ y: 10, opacity: 0, rotate: -30 }}
                    animate={{ y: 0, opacity: 1, rotate: 0 }}
                    exit={{ y: -10, opacity: 0, rotate: 30 }}
                    transition={{ duration: 0.18 }}
                    className="absolute"
                  >
                    <Sun size={16} />
                  </motion.span>
                ) : (
                  <motion.span
                    key="moon"
                    initial={{ y: 10, opacity: 0, rotate: -30 }}
                    animate={{ y: 0, opacity: 1, rotate: 0 }}
                    exit={{ y: -10, opacity: 0, rotate: 30 }}
                    transition={{ duration: 0.18 }}
                    className="absolute"
                  >
                    <Moon size={16} />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>

            <div ref={bellRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setBellOpen((current) => !current);
                  setUserOpen(false);
                }}
                aria-label="Notifications"
                aria-expanded={bellOpen}
                className="vf-icon-btn relative h-9 w-9"
              >
                <Bell size={16} />
                {hasUnread ? (
                  <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-brand-500 ring-2 ring-dash-bg" />
                ) : null}
              </button>
              <AnimatePresence>
                {bellOpen ? (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.99 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 top-full z-40 mt-2 w-[300px] origin-top-right overflow-hidden rounded-xl border border-dash-line bg-dash-raised shadow-[0_24px_60px_-24px_rgba(0,0,0,0.7)]"
                  >
                    <div className="flex items-center justify-between border-b border-dash-line px-3.5 py-2.5">
                      <p className="text-[12px] font-semibold text-dash-ink">Notifications</p>
                      <span className="rounded-full border border-dash-line px-2 py-0.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-dash-faint">
                        Sample
                      </span>
                    </div>
                    <ul className="max-h-[300px] overflow-y-auto p-1.5">
                      {NOTIFICATIONS.map((notification) => {
                        const Icon = notification.icon;
                        return (
                          <li key={notification.title}>
                            <div className="flex gap-2.5 rounded-lg px-2 py-2.5 transition-colors hover:bg-dash-soft">
                              <span
                                className={cn(
                                  'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg',
                                  notification.tone,
                                )}
                              >
                                <Icon size={13} />
                              </span>
                              <div>
                                <p className="text-[11.5px] font-medium leading-5 text-dash-body">
                                  {notification.title}
                                </p>
                                <p className="text-[10px] text-dash-faint">{notification.time}</p>
                              </div>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                    <button
                      type="button"
                      onClick={() => {
                        setUnread(false);
                        setBellOpen(false);
                        toast({ title: 'Notifications marked as read', tone: 'success' });
                      }}
                      className="flex w-full items-center justify-center gap-1.5 border-t border-dash-line px-3 py-2.5 text-[11px] font-medium text-brand-700 transition-colors hover:bg-dash-soft"
                    >
                      <Check size={12} />
                      Mark all as read
                    </button>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>

            <div ref={userRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setUserOpen((current) => !current);
                  setBellOpen(false);
                }}
                aria-label="Open account menu"
                aria-expanded={userOpen}
                className="flex items-center gap-1.5 rounded-full border border-transparent p-0.5 transition-colors hover:border-dash-line"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-violet-600 text-[10.5px] font-semibold text-white ring-1 ring-white/20">
                  AR
                </span>
                <span className="hidden text-left sm:block">
                  <span className="block text-[11px] font-medium leading-tight text-dash-body">
                    Alex Rivera
                  </span>
                  <span className="block text-[9px] leading-tight text-dash-faint">Demo account</span>
                </span>
              </button>
              <AnimatePresence>
                {userOpen ? (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.99 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 top-full z-40 mt-2 w-56 origin-top-right overflow-hidden rounded-xl border border-dash-line bg-dash-raised p-1 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.7)]"
                  >
                    <div className="border-b border-dash-line px-2.5 pb-2.5 pt-2">
                      <p className="text-[12px] font-semibold text-dash-ink">Alex Rivera</p>
                      <p className="text-[10.5px] text-dash-faint">alex@visualfind.app</p>
                    </div>
                    <Link
                      href="/dashboard/settings"
                      className="mt-1 flex items-center gap-2 rounded-lg px-2.5 py-2 text-[12px] text-dash-body transition-colors hover:bg-dash-soft"
                    >
                      <UserRound size={13} className="text-dash-faint" />
                      Account settings
                    </Link>
                    <Link
                      href="/dashboard/settings"
                      className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[12px] text-dash-body transition-colors hover:bg-dash-soft"
                    >
                      <Settings size={13} className="text-dash-faint" />
                      Preferences
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setUserOpen(false);
                        toast({
                          title: 'Demo account only',
                          description: 'Sign-out is disabled in this frontend prototype.',
                          tone: 'info',
                        });
                      }}
                      className="mt-1 flex w-full items-center gap-2 rounded-lg border-t border-dash-line px-2.5 py-2 text-[12px] text-dash-muted transition-colors hover:bg-dash-soft hover:text-dash-body"
                    >
                      <LogOut size={13} />
                      Sign out
                    </button>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 sm:py-7 lg:px-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>

        <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-between gap-1.5 border-t border-dash-line px-4 py-4 text-[10px] text-dash-faint sm:flex-row sm:px-6 lg:px-8">
          <p>VisualFind dashboard — frontend prototype, all data is local sample data.</p>
          <Link href="/" className="transition-colors hover:text-dash-body">
            Back to landing page
          </Link>
        </div>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <ToastStack />
    </div>
  );
}
