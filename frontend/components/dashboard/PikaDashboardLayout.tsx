'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, Sparkles, Plus, Bell } from 'lucide-react';
import { PikaSidebar } from './PikaSidebar';
import { CreateWorkspaceModal } from './CreateWorkspaceModal';
import { CommandPalette } from './CommandPalette';
import { ToastStack } from './ToastStack';
import { cn } from './ui';

export function PikaDashboardLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#fafaf9] text-zinc-900 font-sans antialiased">
      {/* Pika Minimal Sidebar */}
      <PikaSidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        onCreateWorkspace={() => setCreateModalOpen(true)}
      />

      {/* Main Content Container */}
      <div
        className={cn(
          'flex min-h-screen flex-col transition-all duration-300 ease-in-out',
          collapsed ? 'lg:pl-[72px]' : 'lg:pl-[240px]'
        )}
      >
        {/* Minimal Clean Topbar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#f0f0ee] bg-[#fafaf9]/80 px-6 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="flex items-center gap-2 rounded-xl border border-zinc-200/80 bg-white px-3 py-1.5 text-[12px] text-zinc-400 shadow-2xs hover:border-zinc-300 hover:text-zinc-600 transition w-52 sm:w-72"
            >
              <Search size={14} className="text-zinc-400" />
              <span className="truncate">Search features, workspaces…</span>
              <kbd className="ml-auto rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[9.5px] font-medium text-zinc-400">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="text-[12px] font-medium text-zinc-500 hover:text-zinc-900 px-2 py-1 transition"
            >
              Landing Page
            </Link>
            <button
              type="button"
              onClick={() => setCreateModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-[12px] font-medium text-zinc-800 shadow-2xs hover:bg-zinc-50 transition"
            >
              <Plus size={13} strokeWidth={2.4} />
              New Workspace
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1">{children}</main>
      </div>

      {/* Creation Modal */}
      <CreateWorkspaceModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
      />

      {/* Global Command Palette */}
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />

      {/* Toast notifications */}
      <ToastStack />
    </div>
  );
}
