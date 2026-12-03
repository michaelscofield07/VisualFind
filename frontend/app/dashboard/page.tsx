'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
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
  ArrowRight,
  UploadCloud,
  CheckCircle2,
} from 'lucide-react';
import { useWorkspace } from '@/components/workspace/WorkspaceContext';
import { ORGANIZE_FEATURES, type FeatureCard } from '@/lib/workspaces';
import { unsplash } from '@/lib/images';
import { CreateWorkspaceModal } from '@/components/dashboard/CreateWorkspaceModal';

const ICON_MAP: Record<string, React.ElementType> = {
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
};

export default function PikaMainDashboard() {
  const router = useRouter();
  const { workspaces, activeWorkspace, setActiveWorkspaceId } = useWorkspace();
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const workspacesScrollRef = useRef<HTMLDivElement>(null);
  const featuresScrollRef = useRef<HTMLDivElement>(null);

  const scrollContainer = (ref: React.RefObject<HTMLDivElement>, direction: 'prev' | 'next') => {
    if (ref.current) {
      const scrollAmount = 360;
      ref.current.scrollBy({
        left: direction === 'next' ? scrollAmount : -scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const handleFeatureClick = (feature: FeatureCard) => {
    const wsId = activeWorkspace?.id || workspaces[0]?.id || 'workspace-packshots';
    router.push(`/workspace/${wsId}/${feature.subpath}`);
  };

  return (
    <div className="min-h-screen bg-[#fafaf9] text-zinc-900 pb-16">
      {/* Top Welcome / Header */}
      <div className="mx-auto max-w-7xl px-6 pt-10 pb-6 sm:px-8">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-[28px] sm:text-[32px] font-bold tracking-tight text-zinc-900">
              Welcome to VisualFind
            </h1>
            <p className="text-[13.5px] text-zinc-500 mt-1">
              Select an image workspace to begin searching, organizing, and automating your media library.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="mt-3 sm:mt-0 inline-flex items-center gap-2 self-start rounded-xl bg-zinc-900 px-4 py-2.5 text-[13px] font-medium text-white shadow-xs hover:bg-zinc-800 transition active:scale-[0.98]"
          >
            <Plus size={15} strokeWidth={2.4} />
            New Workspace
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 sm:px-8 space-y-12">
        {/* SECTION 1: Recent Workspaces (Pika 'Edit Video' Carousel Style) */}
        <section>
          {/* Section Heading & Controls */}
          <div className="flex items-center justify-between pb-4 border-b border-[#f0f0ee]">
            <div>
              <h2 className="text-[22px] sm:text-[25px] font-bold tracking-tight text-zinc-900">
                Recent Workspaces
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[12px] font-medium text-zinc-400 mr-1 hidden sm:inline">
                {workspaces.length} workspaces
              </span>
              <button
                type="button"
                onClick={() => scrollContainer(workspacesScrollRef, 'prev')}
                aria-label="Previous workspaces"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 shadow-xs hover:bg-zinc-50 active:scale-95 transition"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => scrollContainer(workspacesScrollRef, 'next')}
                aria-label="Next workspaces"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 shadow-xs hover:bg-zinc-50 active:scale-95 transition"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Horizontal Carousel */}
          <div
            ref={workspacesScrollRef}
            className="mt-4 flex gap-5 overflow-x-auto scrollbar-none scroll-smooth pb-3 pt-1"
          >
            {workspaces.map((ws) => (
              <div
                key={ws.id}
                onClick={() => {
                  setActiveWorkspaceId(ws.id);
                  router.push(`/workspace/${ws.id}`);
                }}
                className="group relative flex w-[300px] sm:w-[320px] shrink-0 cursor-pointer flex-col overflow-hidden rounded-2xl bg-white border border-zinc-200/80 shadow-xs hover:shadow-md transition-all duration-300 hover:-translate-y-0.5"
              >
                {/* Cover Image container */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ws.coverImage.startsWith('http') ? ws.coverImage : unsplash(ws.coverImage, 700)}
                    alt={ws.name}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />

                  {/* Top-left Badge */}
                  <span className="absolute left-3 top-3 rounded-md bg-[#fef08a] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-[#854d0e] shadow-xs">
                    Ready
                  </span>

                  {/* Bottom-left Overlaid Icon */}
                  <span className="absolute bottom-3 left-3 flex h-8 w-8 items-center justify-center rounded-xl bg-zinc-900/90 text-white backdrop-blur-md shadow-sm">
                    <FolderOpen size={15} />
                  </span>
                </div>

                {/* Workspace Title & Metadata below image */}
                <div className="p-4 pt-3.5">
                  <h3 className="truncate text-[15px] font-semibold text-zinc-900 group-hover:text-zinc-700 transition">
                    {ws.name}
                  </h3>
                  <p className="mt-1 flex items-center gap-1.5 text-[12px] text-zinc-500">
                    <span>{ws.images.length} images</span>
                    <span>·</span>
                    <span>{ws.folders.length} folders</span>
                  </p>
                  <p className="mt-1 line-clamp-1 text-[11.5px] text-zinc-400">
                    {ws.description || 'Independent image workspace'}
                  </p>
                </div>
              </div>
            ))}

            {/* Create Workspace Card (At the end of carousel) */}
            <div
              onClick={() => setCreateModalOpen(true)}
              className="group flex w-[260px] shrink-0 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-200 bg-white/60 p-6 text-center hover:border-zinc-400 hover:bg-white transition-all duration-300"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-700 group-hover:scale-105 transition">
                <Plus size={22} strokeWidth={2.2} />
              </span>
              <p className="mt-3 text-[14px] font-semibold text-zinc-900">Create Workspace</p>
              <p className="mt-1 text-[11.5px] text-zinc-400 leading-relaxed">
                Add an empty workspace or upload a new photo collection.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 2: Organize Images (Image-Led Horizontal Carousel) */}
        <section>
          {/* Section Heading & Controls */}
          <div className="flex items-end justify-between pb-4 border-b border-[#f0f0ee]">
            <div>
              <h2 className="text-[22px] sm:text-[25px] font-bold tracking-tight text-zinc-900">
                Organize Images
              </h2>
              <p className="mt-0.5 text-[13px] text-zinc-500">
                Discover powerful ways to search, organize and understand your images.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard/features"
                className="text-[12.5px] font-semibold text-zinc-600 hover:text-zinc-900 px-2 py-1 rounded-lg hover:bg-zinc-100 transition"
              >
                See All
              </Link>
              <button
                type="button"
                onClick={() => scrollContainer(featuresScrollRef, 'prev')}
                aria-label="Previous capabilities"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 shadow-xs hover:bg-zinc-50 active:scale-95 transition"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => scrollContainer(featuresScrollRef, 'next')}
                aria-label="Next capabilities"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 shadow-xs hover:bg-zinc-50 active:scale-95 transition"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Horizontal Features Carousel (Pika Style) */}
          <div
            ref={featuresScrollRef}
            className="mt-4 flex gap-5 overflow-x-auto scrollbar-none scroll-smooth pb-3 pt-1"
          >
            {ORGANIZE_FEATURES.map((feature) => {
              const Icon = ICON_MAP[feature.iconName] || Sparkles;
              return (
                <div
                  key={feature.id}
                  onClick={() => handleFeatureClick(feature)}
                  className="group relative flex w-[280px] sm:w-[300px] shrink-0 cursor-pointer flex-col overflow-hidden rounded-2xl bg-white border border-zinc-200/80 shadow-xs hover:shadow-md transition-all duration-300 hover:-translate-y-0.5"
                >
                  {/* Thumbnail Image Container */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={unsplash(feature.photoId, 600)}
                      alt={feature.title}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />

                    {/* Top-left Badge */}
                    {feature.badge && (
                      <span className="absolute left-3 top-3 rounded-md bg-[#fef08a] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-[#854d0e] shadow-xs">
                        {feature.badge}
                      </span>
                    )}

                    {/* Bottom-left Overlaid Feature Icon */}
                    <span className="absolute bottom-3 left-3 flex h-8 w-8 items-center justify-center rounded-xl bg-zinc-900/90 text-white backdrop-blur-md shadow-sm">
                      <Icon size={15} />
                    </span>
                  </div>

                  {/* Feature Title & 2-line Description below image */}
                  <div className="p-4 pt-3.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-[15px] font-semibold text-zinc-900 group-hover:text-zinc-700 transition">
                        {feature.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-zinc-500">
                        {feature.description}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center gap-1 text-[11px] font-medium text-zinc-400 group-hover:text-zinc-700 transition">
                      <span>Launch in workspace</span>
                      <ArrowRight size={11} className="transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Workspace Creation Modal */}
      <CreateWorkspaceModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
      />
    </div>
  );
}
