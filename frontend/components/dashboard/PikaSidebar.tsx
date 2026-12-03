'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Compass,
  FolderOpen,
  Plus,
  Settings,
  ChevronDown,
  Layers,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  HardDrive,
  LogOut,
  User,
  ScanSearch,
} from 'lucide-react';
import { useWorkspace } from '@/components/workspace/WorkspaceContext';
import { cn } from './ui';

export function PikaSidebar({
  collapsed,
  setCollapsed,
  onCreateWorkspace,
}: {
  collapsed: boolean;
  setCollapsed: (c: boolean | ((prev: boolean) => boolean)) => void;
  onCreateWorkspace: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { workspaces, activeWorkspace, setActiveWorkspaceId } = useWorkspace();
  const [workspacesOpen, setWorkspacesOpen] = useState(true);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-40 flex flex-col border-r border-[#ededeb] bg-white transition-all duration-300 ease-in-out',
        collapsed ? 'w-[72px]' : 'w-[240px]'
      )}
    >
      {/* Brand Header */}
      <div className="flex h-16 shrink-0 items-center justify-between px-4 border-b border-[#f4f4f2]">
        <Link
          href="/dashboard"
          className="flex items-center gap-2.5 min-w-0"
          aria-label="VisualFind home"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white shadow-xs">
            <ScanSearch size={16} strokeWidth={2.4} />
          </span>
          {!collapsed && (
            <span className="truncate text-[15px] font-bold tracking-tight text-zinc-900">
              VisualFind
            </span>
          )}
        </Link>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden lg:flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 transition"
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      {/* Main Action: + Create Workspace (Pika Style Black Button) */}
      <div className="p-3">
        <button
          type="button"
          onClick={onCreateWorkspace}
          className={cn(
            'flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 py-2.5 font-medium text-white shadow-sm transition hover:bg-zinc-800 active:scale-[0.98]',
            collapsed ? 'px-0 h-10 w-10 mx-auto' : 'px-3 text-[13px]'
          )}
          title="Create Workspace"
        >
          <Plus size={16} strokeWidth={2.5} />
          {!collapsed && <span>Create Workspace</span>}
        </button>
      </div>

      {/* Primary Navigation Links */}
      <nav className="flex-1 space-y-1 px-3 py-2 overflow-y-auto scrollbar-none">
        <Link
          href="/dashboard"
          className={cn(
            'flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium transition-colors',
            pathname === '/dashboard'
              ? 'bg-zinc-100 text-zinc-900 font-semibold'
              : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900',
            collapsed && 'justify-center px-0'
          )}
          title="Discover"
        >
          <Compass size={17} className={pathname === '/dashboard' ? 'text-zinc-900' : 'text-zinc-500'} />
          {!collapsed && <span>Discover</span>}
        </Link>

        <Link
          href="/dashboard/features"
          className={cn(
            'flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13px] font-medium transition-colors',
            pathname === '/dashboard/features'
              ? 'bg-zinc-100 text-zinc-900 font-semibold'
              : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900',
            collapsed && 'justify-center px-0'
          )}
          title="Capabilities Guide"
        >
          <Sparkles size={17} className={pathname === '/dashboard/features' ? 'text-zinc-900' : 'text-zinc-500'} />
          {!collapsed && <span>Capabilities Guide</span>}
        </Link>

        {/* Workspaces Section Accordion */}
        <div className="pt-3">
          {!collapsed && (
            <div className="flex items-center justify-between px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              <button
                type="button"
                onClick={() => setWorkspacesOpen((o) => !o)}
                className="flex items-center gap-1 hover:text-zinc-700 transition"
              >
                <span>Workspaces</span>
                <ChevronDown
                  size={12}
                  className={cn('transition-transform duration-200', !workspacesOpen && '-rotate-90')}
                />
              </button>
              <button
                type="button"
                onClick={onCreateWorkspace}
                className="rounded p-0.5 hover:bg-zinc-100 hover:text-zinc-900 transition"
                title="New workspace"
              >
                <Plus size={13} />
              </button>
            </div>
          )}

          {workspacesOpen && (
            <div className="mt-1 space-y-0.5">
              {workspaces.map((w) => {
                const isActive = activeWorkspace?.id === w.id;
                return (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => {
                      setActiveWorkspaceId(w.id);
                      router.push(`/workspace/${w.id}`);
                    }}
                    className={cn(
                      'group flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[12.5px] font-medium transition-colors',
                      isActive
                        ? 'bg-zinc-100/90 text-zinc-900 font-semibold'
                        : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900',
                      collapsed && 'justify-center px-0'
                    )}
                    title={w.name}
                  >
                    <FolderOpen
                      size={15}
                      className={cn(
                        'shrink-0',
                        isActive ? 'text-zinc-900' : 'text-zinc-400 group-hover:text-zinc-600'
                      )}
                    />
                    {!collapsed && (
                      <span className="truncate flex-1">{w.name}</span>
                    )}
                    {!collapsed && w.images.length > 0 && (
                      <span className="text-[10px] text-zinc-400 font-normal">
                        {w.images.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </nav>

      {/* Bottom User Profile Section (Matching Pika reference) */}
      <div className="shrink-0 border-t border-[#f4f4f2] p-3 space-y-2">
        <Link
          href="/dashboard/settings"
          className={cn(
            'flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-[12.5px] font-medium text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 transition',
            pathname === '/dashboard/settings' && 'bg-zinc-100 text-zinc-900 font-semibold',
            collapsed && 'justify-center px-0'
          )}
          title="Settings"
        >
          <Settings size={16} className="text-zinc-400" />
          {!collapsed && <span>Settings</span>}
        </Link>

        <div ref={userMenuRef} className="relative">
          <button
            type="button"
            onClick={() => setUserMenuOpen((o) => !o)}
            className={cn(
              'flex w-full items-center gap-2.5 rounded-xl p-1.5 hover:bg-zinc-50 transition text-left',
              collapsed && 'justify-center'
            )}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-500/20">
              VR
            </span>
            {!collapsed && (
              <div className="min-w-0 flex-1 leading-tight">
                <p className="truncate text-[12.5px] font-semibold text-zinc-900">Vimal Raj</p>
                <p className="truncate text-[10.5px] text-zinc-400">Personal workspace</p>
              </div>
            )}
          </button>

          {userMenuOpen && (
            <div className="absolute bottom-full left-0 mb-2 w-52 rounded-xl border border-zinc-200 bg-white p-1.5 shadow-xl">
              <div className="px-2.5 py-2 border-b border-zinc-100">
                <p className="text-[12px] font-semibold text-zinc-900">Vimal Raj</p>
                <p className="text-[10px] text-zinc-400">vimal@visualfind.app</p>
              </div>
              <Link
                href="/dashboard/settings"
                onClick={() => setUserMenuOpen(false)}
                className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[12px] text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
              >
                <User size={13} className="text-zinc-400" />
                Account Settings
              </Link>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
