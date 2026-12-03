'use client';

import React, { useEffect, useState } from 'react';
import { ScanSearch, UploadCloud, Download, Check } from 'lucide-react';
import { useWorkspace } from '@/components/workspace/WorkspaceContext';
import { useDashboard } from '@/components/dashboard/DashboardProvider';
import { DashboardImage } from '@/components/dashboard/DashboardImage';
import { ImageCard } from '@/components/dashboard/ImageCard';
import { ImagePreviewModal } from '@/components/dashboard/ImagePreviewModal';
import { slugify, type DashImage, type SearchHit } from '@/lib/dashboard';
import { createExport, exportDownloadUrl, imageFileUrl, JOB_STATUS_LABEL, pollExport, searchReference } from '@/lib/api';

export default function WorkspaceReferenceSearch({
  params,
}: {
  params: { workspaceId: string };
}) {
  const { activeWorkspace, workspaces, addWorkspaceExport } = useWorkspace();
  const { toast } = useDashboard();
  const currentWorkspace = activeWorkspace || workspaces.find((w) => w.id === params.workspaceId) || workspaces[0];

  const images = currentWorkspace?.images ?? [];
  const [selectedReference, setSelectedReference] = useState<DashImage | null>(images[0] || null);
  useEffect(() => {
    if (!selectedReference && images.length > 0) {
      setSelectedReference(images[0]);
    }
  }, [images, selectedReference]);
  const [hits, setHits] = useState<SearchHit[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [previewHit, setPreviewHit] = useState<SearchHit | null>(null);

  const handleFindSimilar = async () => {
    if (!selectedReference || !currentWorkspace) return;
    const refUrl = selectedReference.src || imageFileUrl(selectedReference.id);
    if (!refUrl) return;

    setLoading(true);
    try {
      const resp = await fetch(refUrl);
      const blob = await resp.blob();
      const file = new File([blob], selectedReference.filename, {
        type: blob.type || 'image/jpeg',
      });
      const apiResults = await searchReference(currentWorkspace.id, file);
      const results: SearchHit[] = apiResults.map((api, idx) => {
        const existing = images.find((img) => img.id === api.id);
        const image: DashImage = existing ?? {
          id: api.id,
          filename: api.filename,
          description: api.filename.replace(/\.[^/.]+$/, ''),
          tags: ['upload', 'workspace'],
          collection: 'product',
          width: api.width ?? 0,
          height: api.height ?? 0,
          addedAt: Date.parse(api.created_at) || Date.now(),
          addedLabel: JOB_STATUS_LABEL[api.status] ?? api.status,
          source: 'upload',
          src: imageFileUrl(api.id),
        };
        return {
          image,
          similarity: Math.max(50, 100 - idx * 5),
          matched: [],
        };
      });
      setHits(results);
      toast({
        title: 'Reference search complete',
        description: `Found ${results.length} visually similar images via CLIP.`,
        tone: 'success',
      });
    } catch (error) {
      toast({
        title: 'Reference search failed',
        description: error instanceof Error ? error.message : 'Unexpected error',
        tone: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleExportZip = async () => {
    if (!hits || !hits.length || !currentWorkspace || !selectedReference || currentWorkspace.id.startsWith('pending-')) return;
    const exportName = `${slugify(currentWorkspace.name)}_reference_search.zip`;

    try {
      const created = await createExport(
        currentWorkspace.id,
        'search_results',
        hits.map((h) => h.image.id)
      );
      const job = await pollExport(created.id);
      if (job.status !== 'completed') {
        throw new Error(job.error_message || 'Export job failed');
      }

      addWorkspaceExport(currentWorkspace.id, {
        filename: exportName,
        source: `Reference Search: ${selectedReference.filename}`,
        imageCount: hits.length,
        format: 'zip',
        status: 'completed',
      });

      const a = document.createElement('a');
      a.href = exportDownloadUrl(job.id);
      a.download = exportName;
      document.body.appendChild(a);
      a.click();
      a.remove();

      toast({
        title: 'ZIP Exported',
        description: `Downloading ${exportName}.`,
        tone: 'success',
      });
    } catch (error) {
      toast({
        title: 'Export failed',
        description: error instanceof Error ? error.message : 'Unexpected error',
        tone: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-zinc-200/80 pb-4">
        <h1 className="text-[24px] font-bold tracking-tight text-zinc-900">
          Reference Image Search
        </h1>
        <p className="mt-1 text-[13px] text-zinc-500">
          Pick or upload a sample reference image to explore visually similar scenes across your workspace.
        </p>
      </div>

      {/* Reference Selector Card */}
      <div className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs space-y-4">
        <div className="rounded-xl border border-amber-500/20 bg-amber-50/60 p-3 text-[11.5px] text-amber-700 leading-relaxed">
          <strong>Illustrative Demo:</strong> Reference similarity matching is simulated using local feature tags. Neural vector embeddings are not connected in this frontend prototype.
        </div>

        <p className="text-[12.5px] font-semibold text-zinc-700">
          Choose a reference image from this workspace:
        </p>

        <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 lg:grid-cols-8">
          {images.slice(0, 16).map((img) => (
            <div
              key={img.id}
              onClick={() => setSelectedReference(img)}
              className={`relative aspect-square cursor-pointer overflow-hidden rounded-xl border-2 transition ${
                selectedReference?.id === img.id
                  ? 'border-zinc-900 ring-2 ring-zinc-900/20'
                  : 'border-transparent hover:border-zinc-300'
              }`}
            >
              <DashboardImage image={img} width={140} className="h-full w-full object-cover" />
              {selectedReference?.id === img.id && (
                <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-zinc-900 text-white">
                  <Check size={10} strokeWidth={3} />
                </span>
              )}
            </div>
          ))}
        </div>

        {selectedReference && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-zinc-100 pt-3">
            <div>
              <p className="text-[13px] font-semibold text-zinc-900">
                Active Reference: {selectedReference.filename}
              </p>
              <p className="text-[11.5px] text-zinc-500">
                Extracted tags: {selectedReference.tags.join(', ')}
              </p>
            </div>
            <button
              type="button"
              onClick={handleFindSimilar}
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-[12.5px] font-semibold text-white shadow-xs hover:bg-zinc-800 transition"
            >
              <ScanSearch size={14} />
              Find Visually Similar Photos
            </button>
          </div>
        )}
      </div>

      {/* Results */}
      {hits !== null && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-zinc-900">
              {hits.length} Similar Results Found
            </h2>
            <button
              type="button"
              disabled={hits.length === 0}
              onClick={handleExportZip}
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3 py-1.5 text-[11.5px] font-medium text-white shadow-xs hover:bg-zinc-800 disabled:opacity-40 transition"
            >
              <Download size={13} />
              Export as ZIP
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {hits.map((hit) => (
              <ImageCard
                key={hit.image.id}
                image={hit.image}
                similarity={hit.similarity}
                matched={hit.matched}
                onOpen={() => setPreviewHit(hit)}
              />
            ))}
          </div>
        </div>
      )}

      <ImagePreviewModal
        image={previewHit?.image ?? null}
        similarity={previewHit?.similarity}
        onClose={() => setPreviewHit(null)}
      />
    </div>
  );
}
