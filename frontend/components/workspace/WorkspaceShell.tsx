'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  FolderOpen,
  Sparkles,
  Layers,
  Palette,
  SlidersHorizontal,
  Maximize2,
  ScanSearch,
  Wand2,
  Boxes,
  Copy,
  FileText,
  ShieldAlert,
  Workflow,
  Archive,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  UploadCloud,
  Check,
  Settings,
  ArrowLeft,
  ScanLine,
} from 'lucide-react';
import { useWorkspace } from './WorkspaceContext';
import { CommandPalette } from '@/components/dashboard/CommandPalette';
import { ToastStack } from '@/components/dashboard/ToastStack';
import { cn } from '@/components/dashboard/ui';

type NavSection = {
  title: string;
  items: {
    label: string;
    path: string;
    icon: React.ElementType;
    badge?: string;
  }[];
};

export function WorkspaceShell({
  workspaceId,
  children,
  onOpenUpload,
}: {
  workspaceId: string;
  children: React.ReactNode;
  onOpenUpload?: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { workspaces, activeWorkspace, setActiveWorkspaceId } = useWorkspace();

  const [collapsed, setCollapsed] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (workspaceId && activeWorkspace?.id !== workspaceId) {
      setActiveWorkspaceId(workspaceId);
    }
  }, [workspaceId, activeWorkspace, setActiveWorkspaceId]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (switcherRef.current && !switcherRef.current.contains(e.target as Node)) {
        setSwitcherOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const navSections: NavSection[] = [
    {
      title: 'LIBRARY',
      items: [
        { label: 'Library', path: `/workspace/${workspaceId}`, icon: FolderOpen },
      ],
    },
    {
      title: 'SEARCH',
      items: [
        { label: 'Natural-Language Search', path: `/workspace/${workspaceId}/search`, icon: Sparkles },
        { label: 'Multi-Object Search', path: `/workspace/${workspaceId}/multi-object`, icon: Layers },
        { label: 'Attribute Search', path: `/workspace/${workspaceId}/attribute-search`, icon: Palette },
        { label: 'Conditional Search', path: `/workspace/${workspaceId}/conditional-search`, icon: SlidersHorizontal },
        { label: 'Spatial Search', path: `/workspace/${workspaceId}/spatial-search`, icon: Maximize2 },
        { label: 'Reference Image Search', path: `/workspace/${workspaceId}/reference-search`, icon: ScanSearch },
      ],
    },
    {
      title: 'DISCOVER & ORGANIZE',
      items: [
        { label: 'Attribute Grouping', path: `/workspace/${workspaceId}/grouping`, icon: Wand2 },
        { label: 'Visual Clustering', path: `/workspace/${workspaceId}/clusters`, icon: Boxes },
      ],
    },
    {
      title: 'IMAGE MANAGEMENT',
      items: [
        { label: 'Duplicate Detection', path: `/workspace/${workspaceId}/duplicates`, icon: Copy },
        { label: 'Metadata Organization', path: `/workspace/${workspaceId}/metadata`, icon: FileText },
        { label: 'Image Quality', path: `/workspace/${workspaceId}/quality`, icon: ShieldAlert },
      ],
    },
    {
      title: 'AUTOMATION',
      items: [
        { label: 'Custom Pipeline', path: `/workspace/${workspaceId}/pipeline`, icon: Workflow, badge: 'PRO' },
      ],
    },
    {
      title: 'EXPORT',
      items: [
        { label: 'Export ZIP', path: `/workspace/${workspaceId}/export`, icon: Archive },
      ],
    },
  ];

  const currentWorkspace = activeWorkspace || workspaces.find((w) => w.id === workspaceId);

  return (
    <div className="min-h-screen bg-[#fafaf9] text-zinc-900 font-sans antialiased">
      {/* Workspace Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex flex-col border-r border-[#ededeb] bg-white transition-all duration-300 ease-in-out',
          collapsed ? 'w-[72px]' : 'w-[256px]'
        )}
      >
        {/* Brand & Workspace Switcher Header */}
        <div className="flex h-16 shrink-0 items-center justify-between px-3 border-b border-[#f4f4f2]">
          <div ref={switcherRef} className="relative min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setSwitcherOpen((o) => !o)}
              className={cn(
                'flex w-full items-center gap-2 rounded-xl p-1.5 hover:bg-zinc-100 transition text-left',
                collapsed && 'justify-center p-1'
              )}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white shadow-xs">
                <ScanLine size={16} strokeWidth={2.4} />
              </span>
              {!collapsed && (
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="truncate text-[13px] font-semibold text-zinc-900">
                    {currentWorkspace?.name || 'Workspace'}
                  </p>
                  <p className="truncate text-[10.5px] text-zinc-400">Switch workspace</p>
                </div>
              )}
              {!collapsed && <ChevronDown size={13} className="text-zinc-400 shrink-0" />}
            </button>

            {/* Switcher Dropdown */}
            {switcherOpen && (
              <div className="absolute left-0 top-full mt-1.5 z-50 w-64 rounded-2xl border border-zinc-200 bg-white p-1.5 shadow-xl">
                <div className="px-2.5 py-1.5 border-b border-zinc-100 text-[10.5px] font-semibold uppercase tracking-wider text-zinc-400">
                  Switch Workspace
                </div>
                <div className="max-h-56 overflow-y-auto py-1 scrollbar-none">
                  {workspaces.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => {
                        setActiveWorkspaceId(w.id);
                        setSwitcherOpen(false);
                        router.push(`/workspace/${w.id}`);
                      }}
                      className={cn(
                        'flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-[12.5px] transition',
                        w.id === workspaceId
                          ? 'bg-zinc-100 text-zinc-900 font-semibold'
                          : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'
                      )}
                    >
                      <span className="truncate flex-1">{w.name}</span>
                      {w.id === workspaceId && <Check size={14} className="text-zinc-900 ml-2 shrink-0" />}
                    </button>
                  ))}
                </div>
                <div className="border-t border-zinc-100 pt-1 mt-1">
                  <Link
                    href="/dashboard"
                    onClick={() => setSwitcherOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-[12px] font-medium text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition"
                  >
                    <ArrowLeft size={13} className="text-zinc-400" />
                    Back to All Workspaces
                  </Link>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 transition"
          >
            {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>

        {/* Quick Upload action in sidebar */}
        <div className="p-3 pb-1">
          <button
            type="button"
            onClick={() => {
              if (onOpenUpload) onOpenUpload();
              else router.push(`/workspace/${workspaceId}#upload`);
            }}
            className={cn(
              'flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 py-2 font-medium text-white shadow-xs transition hover:bg-zinc-800 active:scale-[0.98]',
              collapsed ? 'px-0 h-9 w-9 mx-auto' : 'px-3 text-[12.5px]'
            )}
            title="Upload Images"
          >
            <UploadCloud size={15} />
            {!collapsed && <span>Upload Images</span>}
          </button>
        </div>

        {/* Navigation Sections */}
        <nav className="flex-1 space-y-4 px-3 py-2 overflow-y-auto scrollbar-none">
          {navSections.map((section) => (
            <div key={section.title} className="space-y-0.5">
              {!collapsed && (
                <p className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  {section.title}
                </p>
              )}
              {section.items.map((item) => {
                const isActive = pathname === item.path;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    className={cn(
                      'group flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-[12.5px] font-medium transition-colors',
                      isActive
                        ? 'bg-zinc-100 text-zinc-900 font-semibold'
                        : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900',
                      collapsed && 'justify-center px-0 py-2'
                    )}
                    title={item.label}
                  >
                    <Icon
                      size={15}
                      className={cn(
                        'shrink-0',
                        isActive ? 'text-zinc-900' : 'text-zinc-400 group-hover:text-zinc-600'
                      )}
                    />
                    {!collapsed && <span className="truncate flex-1">{item.label}</span>}
                    {!collapsed && item.badge && (
                      <span className="rounded bg-zinc-100 px-1.5 py-0.2 text-[9px] font-bold text-zinc-600">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Bottom Section */}
        <div className="shrink-0 border-t border-[#f4f4f2] p-3 space-y-1">
          <Link
            href="/dashboard"
            className={cn(
              'flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-[12.5px] font-medium text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900 transition',
              collapsed && 'justify-center px-0'
            )}
            title="Main Dashboard"
          >
            <ArrowLeft size={15} />
            {!collapsed && <span>Main Dashboard</span>}
          </Link>
        </div>
      </aside>

      {/* Main Workspace Workspace Container */}
      <div
        className={cn(
          'flex min-h-screen flex-col transition-all duration-300 ease-in-out',
          collapsed ? 'lg:pl-[72px]' : 'lg:pl-[256px]'
        )}
      >
        {/* Workspace Top Header Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#f0f0ee] bg-[#fafaf9]/85 px-6 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <span className="text-[13px] font-semibold text-zinc-900">
              {currentWorkspace?.name}
            </span>
            <span className="rounded-full bg-zinc-200/60 px-2 py-0.5 text-[10.5px] font-medium text-zinc-600">
              {currentWorkspace?.images.length ?? 0} images
            </span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Search shortcut */}
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-zinc-200/80 bg-white px-2.5 py-1.5 text-[12px] text-zinc-400 shadow-2xs hover:border-zinc-300 transition"
            >
              <Search size={13} />
              <span className="hidden sm:inline">Search in workspace…</span>
              <kbd className="rounded border border-zinc-200 bg-zinc-50 px-1 py-0.5 text-[9px] text-zinc-400">
                ⌘K
              </kbd>
            </button>

            {/* Upload Button */}
            <button
              type="button"
              onClick={() => {
                if (onOpenUpload) onOpenUpload();
                else router.push(`/workspace/${workspaceId}#upload`);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3 py-1.5 text-[12px] font-medium text-white shadow-2xs hover:bg-zinc-800 transition"
            >
              <UploadCloud size={13} />
              <span>Upload</span>
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-6 sm:p-8">{children}</main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <ToastStack />
    </div>
  );
}
