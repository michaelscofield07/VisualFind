'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Wand2,
  Download,
  Layers,
  Boxes,
  Sparkles,
  ArrowRight,
  FolderOpen,
} from 'lucide-react';
import { useWorkspace } from '@/components/workspace/WorkspaceContext';
import { useDashboard } from '@/components/dashboard/DashboardProvider';
import { DashboardImage } from '@/components/dashboard/DashboardImage';
import { ImagePreviewModal } from '@/components/dashboard/ImagePreviewModal';
import {
  GROUPING_PRESETS,
  runAttributeGrouping,
  slugify,
  type DashImage,
  type GroupingMode,
} from '@/lib/dashboard';

export default function WorkspaceAttributeGroupingPage({
  params,
}: {
  params: { workspaceId: string };
}) {
  const { activeWorkspace, workspaces, addWorkspaceExport } = useWorkspace();
  const { toast } = useDashboard();
  const currentWorkspace = activeWorkspace || workspaces.find((w) => w.id === params.workspaceId) || workspaces[0];

  const [selectedPresetId, setSelectedPresetId] = useState<string>('sports');
  const [groupingMode, setGroupingMode] = useState<GroupingMode>('overlapping');
  const [previewImage, setPreviewImage] = useState<DashImage | null>(null);

  const images = currentWorkspace?.images ?? [];

  const activePreset = useMemo(() => {
    return GROUPING_PRESETS.find((p) => p.id === selectedPresetId) ?? GROUPING_PRESETS[0];
  }, [selectedPresetId]);

  const groupingAnalysis = useMemo(() => {
    return runAttributeGrouping(images, activePreset.criteria, groupingMode);
  }, [images, activePreset, groupingMode]);

  const handleDownloadGroupZip = (groupName: string, groupImages: DashImage[]) => {
    if (!groupImages.length || !currentWorkspace) return;
    const actionSlug = slugify(groupName);
    const zipName = `${slugify(currentWorkspace.name)}_${actionSlug}.zip`;

    addWorkspaceExport(currentWorkspace.id, {
      filename: zipName,
      source: `Attribute Group: ${groupName} (${groupingMode})`,
      imageCount: groupImages.length,
      format: 'zip',
      status: 'completed',
    });

    const manifest = JSON.stringify(
      {
        archive: zipName,
        groupName,
        mode: groupingMode,
        totalImages: groupImages.length,
        exportedAt: new Date().toISOString(),
        files: groupImages.map((img) => ({
          filename: img.filename,
          width: img.width,
          height: img.height,
          tags: img.tags,
        })),
      },
      null,
      2
    );

    const blob = new Blob([manifest], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${zipName}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    toast({
      title: 'Group ZIP Export Created',
      description: `Downloaded ${zipName}.json package.`,
      tone: 'success',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-zinc-200/80 pb-4">
        <h1 className="text-[24px] font-bold tracking-tight text-zinc-900">
          Attribute-Based Image Grouping
        </h1>
        <p className="mt-1 text-[13px] text-zinc-500">
          Automatically segment your workspace images into independent groups based on visual criteria, with instant per-group ZIP export.
        </p>
      </div>

      {/* Control Panel: Presets & Mode Selector */}
      <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              Grouping Criteria Presets
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {GROUPING_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setSelectedPresetId(preset.id)}
                  className={`rounded-xl border px-3 py-1.5 text-[12px] font-medium transition ${
                    selectedPresetId === preset.id
                      ? 'border-zinc-900 bg-zinc-900 text-white shadow-2xs'
                      : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'
                  }`}
                >
                  {preset.title}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              Grouping Mode
            </label>
            <div className="mt-2 inline-flex rounded-xl border border-zinc-200 bg-zinc-100 p-0.5">
              <button
                type="button"
                onClick={() => setGroupingMode('overlapping')}
                className={`rounded-lg px-3 py-1 text-[11.5px] font-medium transition ${
                  groupingMode === 'overlapping'
                    ? 'bg-white text-zinc-900 shadow-xs font-semibold'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                Overlapping Groups
              </button>
              <button
                type="button"
                onClick={() => setGroupingMode('exclusive')}
                className={`rounded-lg px-3 py-1 text-[11.5px] font-medium transition ${
                  groupingMode === 'exclusive'
                    ? 'bg-white text-zinc-900 shadow-xs font-semibold'
                    : 'text-zinc-500 hover:text-zinc-900'
                }`}
              >
                Exclusive (Best-fit)
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-zinc-100 pt-3 text-[11.5px] text-zinc-500">
          {groupingMode === 'overlapping' ? (
            <p>
              <strong>Overlapping Mode:</strong> Images containing multiple specified attributes will appear in each matching group archive.
            </p>
          ) : (
            <p>
              <strong>Exclusive Mode:</strong> Each image is strictly partitioned into the single group with the highest condition match.
            </p>
          )}
        </div>
      </div>

      {/* Generated Groups Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {groupingAnalysis.groups.map((group) => (
          <div
            key={group.id}
            className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs transition hover:shadow-md"
          >
            <div className="flex items-start justify-between border-b border-zinc-100 p-4 sm:p-5">
              <div>
                <h3 className="text-[15px] font-bold text-zinc-900">{group.name}</h3>
                <p className="text-[11.5px] text-zinc-400 mt-0.5">
                  Criteria: {group.keywords.map((k) => `“${k}”`).join(', ')}
                </p>
              </div>
              <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-bold text-zinc-700">
                {group.count} images ({group.percentage}%)
              </span>
            </div>

            {/* Thumbnail previews */}
            <div className="p-4 sm:p-5">
              {group.images.length > 0 ? (
                <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                  {group.images.slice(0, 10).map((img) => (
                    <div
                      key={img.id}
                      onClick={() => setPreviewImage(img)}
                      className="aspect-square cursor-pointer overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 transition hover:scale-105"
                    >
                      <DashboardImage image={img} width={140} className="h-full w-full object-cover" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-6 text-center text-[12px] text-zinc-400">
                  No images in this workspace matched this criterion.
                </div>
              )}
            </div>

            {/* Card Footer with ZIP export button */}
            <div className="flex items-center justify-between border-t border-zinc-100 bg-zinc-50/50 px-4 py-3 sm:px-5">
              <span className="text-[11px] text-zinc-400">
                Ready for extraction
              </span>
              <button
                type="button"
                disabled={group.images.length === 0}
                onClick={() => handleDownloadGroupZip(group.name, group.images)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3 py-1.5 text-[11.5px] font-medium text-white shadow-2xs hover:bg-zinc-800 disabled:opacity-40 transition"
              >
                <Download size={12} />
                Download Group as ZIP
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Remainder / Unassigned */}
      {groupingAnalysis.unassignedImages.length > 0 && (
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-[14px] font-bold text-zinc-900">
              Unassigned Images ({groupingAnalysis.unassignedCount})
            </h3>
            <button
              type="button"
              onClick={() => handleDownloadGroupZip('unassigned_images', groupingAnalysis.unassignedImages)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-[11.5px] font-medium text-zinc-700 hover:bg-zinc-50 transition"
            >
              <Download size={12} />
              Export Unassigned ZIP
            </button>
          </div>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-8">
            {groupingAnalysis.unassignedImages.slice(0, 8).map((img) => (
              <div
                key={img.id}
                onClick={() => setPreviewImage(img)}
                className="aspect-square cursor-pointer overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 transition hover:scale-105"
              >
                <DashboardImage image={img} width={140} className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
        </div>
      )}

      <ImagePreviewModal image={previewImage} onClose={() => setPreviewImage(null)} />
    </div>
  );
}
