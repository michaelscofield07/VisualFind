'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { ShieldAlert, Focus, Maximize, Moon, Sun, Trash2, CheckCircle2 } from 'lucide-react';
import { useWorkspace } from '@/components/workspace/WorkspaceContext';
import { useDashboard } from '@/components/dashboard/DashboardProvider';
import { DashboardImage } from '@/components/dashboard/DashboardImage';
import { ImagePreviewModal } from '@/components/dashboard/ImagePreviewModal';
import { QUALITY_META, severityLabel, type DashImage, type QualityIssue, type QualityIssueType } from '@/lib/dashboard';
import { searchQuality } from '@/lib/api';

export default function WorkspaceImageQualityPage({
  params,
}: {
  params: { workspaceId: string };
}) {
  const { activeWorkspace, workspaces, removeWorkspaceImages } = useWorkspace();
  const { toast } = useDashboard();
  const currentWorkspace = activeWorkspace || workspaces.find((w) => w.id === params.workspaceId) || workspaces[0];

  const images = currentWorkspace?.images ?? [];
  const [issues, setIssues] = useState<QualityIssue[]>([]);

  const [filterType, setFilterType] = useState<QualityIssueType | 'all'>('all');
  const [previewImage, setPreviewImage] = useState<DashImage | null>(null);

  useEffect(() => {
    const wsId = currentWorkspace?.id;
    if (!wsId || wsId.startsWith('pending-') || images.length === 0) {
      setIssues([]);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const [blurry, dark, bright] = await Promise.all([
          searchQuality(wsId, { max_blur_score: 50 }),
          searchQuality(wsId, { max_brightness: 60 }),
          searchQuality(wsId, { min_brightness: 200 }),
        ]);
        if (cancelled) return;

        const byId = new Map<string, Set<QualityIssueType>>();
        for (const img of blurry) {
          if (!byId.has(img.id)) byId.set(img.id, new Set());
          byId.get(img.id)!.add('blurry');
        }
        for (const img of dark) {
          if (!byId.has(img.id)) byId.set(img.id, new Set());
          byId.get(img.id)!.add('too-dark');
        }
        for (const img of bright) {
          if (!byId.has(img.id)) byId.set(img.id, new Set());
          byId.get(img.id)!.add('overexposed');
        }
        for (const img of images) {
          if (img.width > 0 && img.height > 0 && (img.width < 400 || img.height < 400)) {
            if (!byId.has(img.id)) byId.set(img.id, new Set());
            byId.get(img.id)!.add('low-resolution');
          }
        }

        const nextIssues: QualityIssue[] = [];
        for (const [imgId, typeSet] of Array.from(byId.entries())) {
          const match = images.find((i) => i.id === imgId);
          if (!match) continue;
          const types: QualityIssueType[] = Array.from(typeSet);
          nextIssues.push({
            image: match,
            types,
            severity: types.length >= 2 ? 90 : 60,
          });
        }
        setIssues(nextIssues);
      } catch {
        /* keep existing issues on transient error */
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [currentWorkspace?.id, images]);

  const filtered = useMemo(() => {
    if (filterType === 'all') return issues;
    return issues.filter((iss) => iss.types.includes(filterType));
  }, [issues, filterType]);

  const handleDismissIssue = (imgId: string) => {
    if (!currentWorkspace) return;
    removeWorkspaceImages(currentWorkspace.id, [imgId]);
    toast({
      title: 'Flagged image removed from workspace',
      tone: 'info',
    });
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-zinc-200/80 pb-4">
        <h1 className="text-[24px] font-bold tracking-tight text-zinc-900">
          Image Quality Detection
        </h1>
        <p className="mt-1 text-[13px] text-zinc-500">
          Automated heuristic inspection for blurry optics, low resolution dimensions, and extreme exposures.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilterType('all')}
          className={`rounded-xl border px-3 py-1.5 text-[12px] font-medium transition ${
            filterType === 'all'
              ? 'border-zinc-900 bg-zinc-900 text-white'
              : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
          }`}
        >
          All Flags ({issues.length})
        </button>
        {(['blurry', 'low-resolution', 'too-dark', 'overexposed'] as QualityIssueType[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setFilterType(t)}
            className={`rounded-xl border px-3 py-1.5 text-[12px] font-medium transition capitalize ${
              filterType === t
                ? 'border-zinc-900 bg-zinc-900 text-white'
                : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
            }`}
          >
            {QUALITY_META[t].label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((iss) => (
            <div
              key={iss.image.id}
              className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs transition hover:shadow-md"
            >
              <div
                onClick={() => setPreviewImage(iss.image)}
                className="relative aspect-[16/10] w-full cursor-pointer overflow-hidden bg-zinc-100"
              >
                <DashboardImage image={iss.image} width={400} className="h-full w-full object-cover" />
                <span className="absolute top-2.5 left-2.5 rounded-md bg-rose-50 px-2 py-0.5 text-[9.5px] font-bold text-rose-700 shadow-xs border border-rose-200">
                  {severityLabel(iss.severity)} Priority
                </span>
              </div>

              <div className="p-4 space-y-2">
                <p className="truncate text-[13px] font-semibold text-zinc-900">{iss.image.filename}</p>
                <div className="flex flex-wrap gap-1">
                  {iss.types.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600"
                    >
                      {QUALITY_META[t].label}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between border-t border-zinc-100 pt-3">
                  <span className="text-[11px] text-zinc-400">
                    {iss.image.width}×{iss.image.height}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDismissIssue(iss.image.id)}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-600 hover:text-rose-800"
                  >
                    <Trash2 size={12} /> Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border-2 border-dashed border-zinc-200 bg-white/50 p-12 text-center">
          <CheckCircle2 size={32} className="mx-auto text-emerald-500" />
          <h3 className="mt-3 text-[15px] font-semibold text-zinc-800">Quality Checks Passed</h3>
          <p className="mt-1 text-[12.5px] text-zinc-400">
            No image quality warnings match the active criteria.
          </p>
        </div>
      )}

      <ImagePreviewModal image={previewImage} onClose={() => setPreviewImage(null)} />
    </div>
  );
}
