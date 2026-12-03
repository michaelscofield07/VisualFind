'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Bell,
  Check,
  Cpu,
  Database,
  FolderOpen,
  History,
  Image as ImageIcon,
  Mail,
  Moon,
  Palette,
  RotateCcw,
  Sparkles,
  Sun,
  Tags,
  UserRound,
} from 'lucide-react';
import { useDashboard } from '@/components/dashboard/DashboardProvider';
import { useWorkspace } from '@/components/workspace/WorkspaceContext';
import { API_URL } from '@/lib/api';
import { cn } from '@/components/dashboard/ui';

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={cn(
        'relative h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors duration-200',
        checked ? 'bg-zinc-900' : 'bg-zinc-200'
      )}
    >
      <span
        className={cn(
          'block h-5 w-5 rounded-full bg-white shadow-xs transition-transform duration-200',
          checked ? 'translate-x-5' : 'translate-x-0'
        )}
      />
    </button>
  );
}

export default function SettingsPage() {
  const { recents, clearRecents, toast, theme, setTheme, preferences, setPreference } = useDashboard();
  const { workspaces } = useWorkspace();

  const [name, setName] = useState('Vimal Raj');
  const [email, setEmail] = useState('vimal@visualfind.app');

  const initials = useMemo(() => {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'VF';
    return parts
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('');
  }, [name]);

  const totalImages = useMemo(
    () => workspaces.reduce((sum, w) => sum + (w.images?.length ?? 0), 0),
    [workspaces]
  );

  const handleReset = () => {
    setName('Vimal Raj');
    setEmail('vimal@visualfind.app');
    setPreference('notifications', true);
    setPreference('autoTags', true);
    setPreference('showSimilarity', true);
    setTheme('light');
    toast({ title: 'Preferences reset', description: 'Restored default workspace settings.', tone: 'info' });
  };

  const handleSave = () => {
    toast({
      title: 'Settings saved',
      description: 'Your preferences are saved in this browser.',
      tone: 'success',
    });
  };

  return (
    <div className="mx-auto max-w-5xl px-6 py-8 sm:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-zinc-200/80 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-zinc-500 hover:text-zinc-900 transition mb-2.5"
          >
            <ArrowLeft size={13} />
            Back to Dashboard
          </Link>
          <h1 className="text-[26px] sm:text-[28px] font-bold tracking-tight text-zinc-900">
            Settings
          </h1>
          <p className="mt-1 text-[13px] text-zinc-500">
            Manage your workspace profile, interface preferences, and connected backend status.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-end">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-[12.5px] font-medium text-zinc-700 shadow-2xs hover:bg-zinc-50 transition"
          >
            <RotateCcw size={13} />
            Reset
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-[12.5px] font-semibold text-white shadow-xs hover:bg-zinc-800 transition"
          >
            <Check size={14} />
            Save changes
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.95fr]">
        {/* Left Column */}
        <div className="space-y-6">
          {/* Profile */}
          <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
            <div className="border-b border-zinc-100 pb-4">
              <h2 className="text-[15px] font-bold text-zinc-900">Profile</h2>
              <p className="mt-0.5 text-[12px] text-zinc-500">
                Displayed in the dashboard sidebar and workspace switcher.
              </p>
            </div>

            <div className="mt-5 flex items-center gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-[16px] font-bold text-emerald-700">
                {initials}
              </span>
              <div className="min-w-0">
                <p className="truncate text-[14.5px] font-semibold text-zinc-900">
                  {name || 'Workspace Owner'}
                </p>
                <p className="truncate text-[12px] text-zinc-500">{email || 'Personal workspace'}</p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-semibold text-zinc-700">
                  <UserRound size={12} className="text-zinc-400" />
                  Display name
                </span>
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your name"
                  className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3 text-[13px] text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white"
                />
              </label>

              <label className="block">
                <span className="mb-1.5 flex items-center gap-1.5 text-[11.5px] font-semibold text-zinc-700">
                  <Mail size={12} className="text-zinc-400" />
                  Email address
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3 text-[13px] text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white"
                />
              </label>
            </div>
          </section>

          {/* Preferences */}
          <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
            <div className="border-b border-zinc-100 pb-4">
              <h2 className="text-[15px] font-bold text-zinc-900">Workspace Preferences</h2>
              <p className="mt-0.5 text-[12px] text-zinc-500">
                Changes apply immediately and persist in your browser.
              </p>
            </div>

            <ul className="mt-2 divide-y divide-zinc-100">
              <li className="flex items-center justify-between gap-4 py-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600">
                    <Bell size={15} />
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold text-zinc-900">Analysis notifications</p>
                    <p className="mt-0.5 text-[12px] text-zinc-500">
                      Show toast alerts when background YOLO + CLIP indexing finishes.
                    </p>
                  </div>
                </div>
                <Toggle
                  checked={preferences.notifications}
                  onChange={() => setPreference('notifications', !preferences.notifications)}
                  label="Analysis notifications"
                />
              </li>

              <li className="flex items-center justify-between gap-4 py-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600">
                    <Tags size={15} />
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold text-zinc-900">Suggest tags on upload</p>
                    <p className="mt-0.5 text-[12px] text-zinc-500">
                      Automatically attach initial labels while object detection runs.
                    </p>
                  </div>
                </div>
                <Toggle
                  checked={preferences.autoTags}
                  onChange={() => setPreference('autoTags', !preferences.autoTags)}
                  label="Suggest tags on upload"
                />
              </li>

              <li className="flex items-center justify-between gap-4 py-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600">
                    <Sparkles size={15} />
                  </span>
                  <div>
                    <p className="text-[13px] font-semibold text-zinc-900">Show match scores</p>
                    <p className="mt-0.5 text-[12px] text-zinc-500">
                      Display similarity badges on search and reference match cards.
                    </p>
                  </div>
                </div>
                <Toggle
                  checked={preferences.showSimilarity}
                  onChange={() => setPreference('showSimilarity', !preferences.showSimilarity)}
                  label="Show match scores"
                />
              </li>
            </ul>
          </section>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Appearance */}
          <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
            <h2 className="text-[15px] font-bold text-zinc-900">Appearance</h2>
            <p className="mt-0.5 text-[12px] text-zinc-500">
              Choose your preferred dashboard surface theme.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-xl bg-zinc-100 p-1">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={cn(
                  'flex items-center justify-center gap-2 rounded-lg py-2 text-[12.5px] font-medium transition',
                  theme === 'light'
                    ? 'bg-white text-zinc-900 shadow-xs font-semibold'
                    : 'text-zinc-500 hover:text-zinc-900'
                )}
              >
                <Sun size={14} />
                Light
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={cn(
                  'flex items-center justify-center gap-2 rounded-lg py-2 text-[12.5px] font-medium transition',
                  theme === 'dark'
                    ? 'bg-white text-zinc-900 shadow-xs font-semibold'
                    : 'text-zinc-500 hover:text-zinc-900'
                )}
              >
                <Moon size={14} />
                Dark
              </button>
            </div>

            <p className="mt-3 flex items-start gap-2 text-[11.5px] leading-relaxed text-zinc-500">
              <Palette size={13} className="mt-0.5 shrink-0 text-zinc-400" />
              Warm light mode is recommended for inspecting color and lighting attributes.
            </p>
          </section>

          {/* Workspace & API Overview */}
          <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
            <h2 className="text-[15px] font-bold text-zinc-900">Workspaces & Storage</h2>
            <p className="mt-0.5 text-[12px] text-zinc-500">
              Live summary synced from your VisualFind API.
            </p>

            <dl className="mt-5 space-y-3.5 text-[12.5px]">
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-2 text-zinc-500">
                  <FolderOpen size={14} className="text-zinc-400" />
                  Workspaces
                </dt>
                <dd className="font-semibold text-zinc-900">{workspaces.length}</dd>
              </div>

              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-2 text-zinc-500">
                  <ImageIcon size={14} className="text-zinc-400" />
                  Indexed images
                </dt>
                <dd className="font-semibold text-zinc-900">{totalImages}</dd>
              </div>

              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-2 text-zinc-500">
                  <History size={14} className="text-zinc-400" />
                  Recent searches
                </dt>
                <dd className="font-semibold text-zinc-900">{recents.length}</dd>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-zinc-100 pt-3">
                <dt className="flex items-center gap-2 text-zinc-500">
                  <Database size={14} className="text-zinc-400" />
                  API endpoint
                </dt>
                <dd className="max-w-[170px] truncate rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[10.5px] text-zinc-700">
                  {API_URL}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              disabled={!recents.length}
              onClick={() => {
                clearRecents();
                toast({
                  title: 'Search history cleared',
                  description: 'Your local search history is now empty.',
                  tone: 'success',
                });
              }}
              className="mt-5 inline-flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 text-[12px] font-medium text-zinc-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <History size={13} />
              Clear search history
            </button>
          </section>

          {/* Engine Info */}
          <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2">
              <Cpu size={15} className="text-zinc-700" />
              <h2 className="text-[15px] font-bold text-zinc-900">Intelligence Stack</h2>
            </div>
            <ul className="mt-3.5 space-y-2 text-[12px] text-zinc-600">
              <li className="flex items-center gap-2">
                <Check size={13} className="shrink-0 text-emerald-600" />
                YOLOv8s object detection + bounding boxes
              </li>
              <li className="flex items-center gap-2">
                <Check size={13} className="shrink-0 text-emerald-600" />
                CLIP ViT-B/32 embeddings via pgvector
              </li>
              <li className="flex items-center gap-2">
                <Check size={13} className="shrink-0 text-emerald-600" />
                Quality, pHash duplicates, HDBSCAN &amp; ZIP export
              </li>
            </ul>
            <Link
              href="/"
              className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-medium text-zinc-600 hover:text-zinc-900 transition"
            >
              View VisualFind landing page →
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
