'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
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
  ArrowLeft,
} from 'lucide-react';
import { useWorkspace } from '@/components/workspace/WorkspaceContext';
import { ORGANIZE_FEATURES, type FeatureCard } from '@/lib/workspaces';
import { unsplash } from '@/lib/images';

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

const CATEGORIES: FeatureCard['category'][] = [
  'Search',
  'Grouping & Discovery',
  'Image Management',
  'Automation',
];

export default function FeaturesDiscoveryPage() {
  const router = useRouter();
  const { activeWorkspace, workspaces } = useWorkspace();

  const handleLaunch = (feature: FeatureCard) => {
    const wsId = activeWorkspace?.id || workspaces[0]?.id || 'workspace-packshots';
    router.push(`/workspace/${wsId}/${feature.subpath}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-10 sm:px-8 space-y-10">
      {/* Header */}
      <div className="border-b border-[#f0f0ee] pb-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-zinc-500 hover:text-zinc-900 transition mb-3"
        >
          <ArrowLeft size={13} />
          Back to Dashboard
        </Link>
        <h1 className="text-[28px] sm:text-[32px] font-bold tracking-tight text-zinc-900">
          VisualFind Capabilities & Intelligence
        </h1>
        <p className="mt-1 max-w-2xl text-[13.5px] text-zinc-500 leading-relaxed">
          Comprehensive suite of visual discovery, multi-object search, smart grouping, and natural-language automated pipelines for image collections.
        </p>
      </div>

      {/* Categories */}
      <div className="space-y-12">
        {CATEGORIES.map((category) => {
          const catFeatures = ORGANIZE_FEATURES.filter((f) => f.category === category);
          return (
            <section key={category} className="space-y-4">
              <div className="border-b border-zinc-200/60 pb-2">
                <h2 className="text-[18px] font-bold text-zinc-900 tracking-tight">
                  {category}
                </h2>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {catFeatures.map((feature) => {
                  const Icon = ICON_MAP[feature.iconName] || Sparkles;
                  return (
                    <div
                      key={feature.id}
                      onClick={() => handleLaunch(feature)}
                      className="group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl bg-white border border-zinc-200/80 shadow-xs hover:shadow-md transition-all duration-300 hover:-translate-y-0.5"
                    >
                      {/* Image Thumbnail */}
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-100">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={unsplash(feature.photoId, 600)}
                          alt={feature.title}
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                        />

                        {feature.badge && (
                          <span className="absolute left-3 top-3 rounded-md bg-[#fef08a] px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-[#854d0e] shadow-xs">
                            {feature.badge}
                          </span>
                        )}

                        <span className="absolute bottom-3 left-3 flex h-8 w-8 items-center justify-center rounded-xl bg-zinc-900/90 text-white backdrop-blur-md shadow-sm">
                          <Icon size={15} />
                        </span>
                      </div>

                      {/* Card Info */}
                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="text-[15px] font-semibold text-zinc-900 group-hover:text-zinc-700 transition">
                            {feature.title}
                          </h3>
                          <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-zinc-500">
                            {feature.description}
                          </p>
                        </div>
                        <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-2.5 text-[11.5px] font-medium text-zinc-500 group-hover:text-zinc-900 transition">
                          <span>Open in workspace</span>
                          <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
