'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Copy, Trash2, Check, Sparkles, ShieldCheck } from 'lucide-react';
import { useWorkspace } from '@/components/workspace/WorkspaceContext';
import { useDashboard } from '@/components/dashboard/DashboardProvider';
import { DashboardImage } from '@/components/dashboard/DashboardImage';
import { ImagePreviewModal } from '@/components/dashboard/ImagePreviewModal';
import { formatBytes, estimatedBytes, type DashImage, type DuplicateGroup, type DuplicateKind } from '@/lib/dashboard';
import { scanDuplicates } from '@/lib/api';

export default function WorkspaceDuplicatesPage({
  params,
}: {
  params: { workspaceId: string };
}) {
  const { activeWorkspace, workspaces, removeWorkspaceImages } = useWorkspace();
  const { toast } = useDashboard();
  const currentWorkspace = activeWorkspace || workspaces.find((w) => w.id === params.workspaceId) || workspaces[0];

  const images = currentWorkspace?.images ?? [];
  const [groups, setGroups] = useState<DuplicateGroup[]>([]);
  const [loading, setLoading] = useState(false);

  const [keptMap, setKeptMap] = useState<Record<string, string>>({});
  const [previewImage, setPreviewImage] = useState<DashImage | null>(null);

  const runScan = useCallback(async (wsId: string) => {
    if (!wsId || wsId.startsWith('pending-')) return;
    setLoading(true);
    try {
      const res = await scanDuplicates(wsId);
      const mapped: DuplicateGroup[] = res.groups
        .map((g) => {
          const groupImages = g.members
            .map((m) => images.find((img) => img.id === m.image_id))
            .filter((img): img is DashImage => Boolean(img));
          const maxDist = Math.max(0, ...g.members.map((m) => m.distance ?? 0));
          const similarity = g.match_type === 'exact_sha256' ? 100 : Math.max(0, Math.round((1 - maxDist / 64) * 100));
          const kind: DuplicateKind = g.match_type === 'exact_sha256' ? 'exact' : 'near';
          const note =
            g.match_type === 'exact_sha256'
              ? 'Identical SHA-256 byte checksum'
              : `Perceptual hash match (max Hamming distance ${maxDist})`;
          return {
            id: g.id,
            kind,
            similarity,
            note,
            images: groupImages,
          };
        })
        .filter((g) => g.images.length >= 2);
      setGroups(mapped);
    } catch (error) {
      toast({
        title: 'Duplicate scan failed',
        description: error instanceof Error ? error.message : 'Unexpected error',
        tone: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [images, toast]);

  useEffect(() => {
    const wsId = currentWorkspace?.id;
    if (!wsId || wsId.startsWith('pending-') || images.length === 0) return;
    void runScan(wsId);
  }, [currentWorkspace?.id, images.length, runScan]);

  const handleRemoveExtras = (group: DuplicateGroup) => {
    if (!currentWorkspace) return;
    const keepId = keptMap[group.id] || group.images[0]?.id;
    const removeIds = group.images.filter((img) => img.id !== keepId).map((img) => img.id);

    removeWorkspaceImages(currentWorkspace.id, removeIds);
    toast({
      title: `${removeIds.length} duplicate(s) removed`,
      description: 'Kept the selected primary image in workspace.',
      tone: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-200/80 pb-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-zinc-900">
            Duplicate & Near-Duplicate Detection
          </h1>
          <p className="mt-1 text-[13px] text-zinc-500">
            Review side-by-side matches across your workspace. You decide which copy to keep.
          </p>
        </div>
        <button
          type="button"
          disabled={loading || !currentWorkspace?.id}
          onClick={() => currentWorkspace?.id && void runScan(currentWorkspace.id)}
          className="inline-flex items-center gap-1.5 self-start rounded-xl bg-zinc-900 px-3.5 py-2 text-[12.5px] font-medium text-white shadow-xs hover:bg-zinc-800 disabled:opacity-50 transition"
        >
          <Copy size={14} />
          {loading ? 'Scanning…' : 'Scan Duplicates'}
        </button>
      </div>

      {groups.length > 0 ? (
        <div className="space-y-5">
          {groups.map((group) => {
            const keepId = keptMap[group.id] || group.images[0]?.id;
            return (
              <div
                key={group.id}
                className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs"
              >
                <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-3">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-zinc-700">
                      {group.kind} ({group.similarity}% match)
                    </span>
                    <span className="text-[12px] text-zinc-500">{group.note}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveExtras(group)}
                    className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-[11.5px] font-medium text-rose-700 hover:bg-rose-100 transition"
                  >
                    <Trash2 size={12} />
                    Remove Extras
                  </button>
                </div>

                <div className="grid gap-4 p-5 sm:grid-cols-2">
                  {group.images.map((img) => {
                    const isKept = img.id === keepId;
                    return (
                      <div
                        key={img.id}
                        className={`overflow-hidden rounded-xl border p-3 transition ${
                          isKept ? 'border-zinc-900 bg-zinc-50/60 ring-1 ring-zinc-900/10' : 'border-zinc-200 bg-white'
                        }`}
                      >
                        <div
                          onClick={() => setPreviewImage(img)}
                          className="aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-lg bg-zinc-100"
                        >
                          <DashboardImage image={img} width={400} className="h-full w-full object-cover" />
                        </div>
                        <div className="mt-3 flex items-center justify-between">
                          <div>
                            <p className="truncate text-[12.5px] font-semibold text-zinc-900">{img.filename}</p>
                            <p className="text-[11px] text-zinc-400">
                              {img.width} × {img.height} · {formatBytes(estimatedBytes(img))}
                            </p>
                          </div>
                          {isKept ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-2.5 py-0.5 text-[10.5px] font-bold text-white">
                              <Check size={11} strokeWidth={3} /> Keeping
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setKeptMap((prev) => ({ ...prev, [group.id]: img.id }))}
                              className="rounded-full border border-zinc-200 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600 hover:border-zinc-400 hover:text-zinc-900 transition"
                            >
                              Keep this
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border-2 border-dashed border-zinc-200 bg-white/50 p-12 text-center">
          <ShieldCheck size={32} className="mx-auto text-emerald-500" />
          <h3 className="mt-3 text-[15px] font-semibold text-zinc-800">No Duplicates Detected</h3>
          <p className="mt-1 text-[12.5px] text-zinc-400">
            All images in this workspace appear unique.
          </p>
        </div>
      )}

      <ImagePreviewModal image={previewImage} onClose={() => setPreviewImage(null)} />
    </div>
  );
}
