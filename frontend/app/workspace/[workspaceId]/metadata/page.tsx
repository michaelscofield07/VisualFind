'use client';

import React, { useState, useMemo } from 'react';
import { FileText, Download, Calendar, HardDrive, Image as ImageIcon } from 'lucide-react';
import { useWorkspace } from '@/components/workspace/WorkspaceContext';
import { useDashboard } from '@/components/dashboard/DashboardProvider';
import { DashboardImage } from '@/components/dashboard/DashboardImage';
import { ImagePreviewModal } from '@/components/dashboard/ImagePreviewModal';
import { formatBytes, estimatedBytes, slugify, type DashImage } from '@/lib/dashboard';

export default function WorkspaceMetadataPage({
  params,
}: {
  params: { workspaceId: string };
}) {
  const { activeWorkspace, workspaces, addWorkspaceExport } = useWorkspace();
  const { toast } = useDashboard();
  const currentWorkspace = activeWorkspace || workspaces.find((w) => w.id === params.workspaceId) || workspaces[0];

  const images = currentWorkspace?.images ?? [];
  const [selectedFormat, setSelectedFormat] = useState<string>('all');
  const [previewImage, setPreviewImage] = useState<DashImage | null>(null);

  const formats = useMemo(() => {
    const map: Record<string, number> = { JPG: 0, PNG: 0, WEBP: 0 };
    images.forEach((img) => {
      const ext = img.filename.split('.').pop()?.toUpperCase() || 'JPG';
      map[ext] = (map[ext] || 0) + 1;
    });
    return map;
  }, [images]);

  const filtered = useMemo(() => {
    if (selectedFormat === 'all') return images;
    return images.filter((img) => img.filename.toUpperCase().endsWith(selectedFormat));
  }, [images, selectedFormat]);

  const totalBytes = useMemo(() => {
    return images.reduce((acc, img) => acc + estimatedBytes(img), 0);
  }, [images]);

  const handleExportManifest = () => {
    if (!currentWorkspace) return;
    const filename = `${slugify(currentWorkspace.name)}_metadata_manifest.json`;

    const manifest = JSON.stringify(
      {
        workspace: currentWorkspace.name,
        totalAssets: images.length,
        totalStorageEstimate: formatBytes(totalBytes),
        exportedAt: new Date().toISOString(),
        assets: images.map((img) => ({
          filename: img.filename,
          width: img.width,
          height: img.height,
          aspectRatio: `${(img.width / img.height).toFixed(2)}:1`,
          estimatedBytes: estimatedBytes(img),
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
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    toast({
      title: 'Metadata Manifest Downloaded',
      description: filename,
      tone: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-200/80 pb-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-zinc-900">
            Metadata Organization & Inventory
          </h1>
          <p className="mt-1 text-[13px] text-zinc-500">
            Inspect resolution, byte footprints, and format distributions across your workspace assets.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportManifest}
          className="inline-flex items-center gap-1.5 self-start rounded-xl bg-zinc-900 px-3.5 py-2 text-[12.5px] font-medium text-white shadow-xs hover:bg-zinc-800 transition"
        >
          <Download size={14} />
          Export Metadata JSON
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Total Assets</p>
          <p className="mt-1 text-[22px] font-bold text-zinc-900">{images.length}</p>
          <p className="text-[11px] text-zinc-400 mt-0.5">Indexed images</p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Storage Footprint</p>
          <p className="mt-1 text-[22px] font-bold text-zinc-900">{formatBytes(totalBytes)}</p>
          <p className="text-[11px] text-zinc-400 mt-0.5">Estimated bytes</p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Predominant Format</p>
          <p className="mt-1 text-[22px] font-bold text-zinc-900">JPG</p>
          <p className="text-[11px] text-zinc-400 mt-0.5">{formats['JPG'] || 0} files</p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 shadow-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Average Dimensions</p>
          <p className="mt-1 text-[22px] font-bold text-zinc-900">1600×1100</p>
          <p className="text-[11px] text-zinc-400 mt-0.5">High definition</p>
        </div>
      </div>

      {/* Format Filter Bar */}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setSelectedFormat('all')}
          className={`rounded-xl border px-3 py-1.5 text-[12px] font-medium transition ${
            selectedFormat === 'all'
              ? 'border-zinc-900 bg-zinc-900 text-white'
              : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
          }`}
        >
          All Formats ({images.length})
        </button>
        {Object.entries(formats).map(([fmt, count]) => (
          <button
            key={fmt}
            type="button"
            onClick={() => setSelectedFormat(fmt)}
            className={`rounded-xl border px-3 py-1.5 text-[12px] font-medium transition ${
              selectedFormat === fmt
                ? 'border-zinc-900 bg-zinc-900 text-white'
                : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
            }`}
          >
            {fmt} ({count})
          </button>
        ))}
      </div>

      {/* Asset Table */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs">
        <table className="w-full text-left text-[12.5px]">
          <thead className="border-b border-zinc-100 bg-zinc-50/70 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
            <tr>
              <th className="px-5 py-3">Asset</th>
              <th className="px-4 py-3">Dimensions</th>
              <th className="px-4 py-3">Format</th>
              <th className="px-4 py-3">Size</th>
              <th className="px-5 py-3 text-right">Preview</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {filtered.slice(0, 20).map((img) => (
              <tr key={img.id} className="hover:bg-zinc-50/50 transition">
                <td className="px-5 py-3 font-medium text-zinc-900">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 shrink-0 overflow-hidden rounded-lg bg-zinc-100 border border-zinc-200">
                      <DashboardImage image={img} width={64} className="h-full w-full object-cover" />
                    </div>
                    <span className="truncate max-w-xs">{img.filename}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-zinc-500">
                  {img.width} × {img.height}
                </td>
                <td className="px-4 py-3">
                  <span className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-bold text-zinc-600">
                    {img.filename.split('.').pop()?.toUpperCase() || 'JPG'}
                  </span>
                </td>
                <td className="px-4 py-3 text-zinc-500">{formatBytes(estimatedBytes(img))}</td>
                <td className="px-5 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => setPreviewImage(img)}
                    className="text-zinc-600 hover:text-zinc-900 font-medium text-[11.5px]"
                  >
                    View Details
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ImagePreviewModal image={previewImage} onClose={() => setPreviewImage(null)} />
    </div>
  );
}
