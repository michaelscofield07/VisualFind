'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Boxes, Download, Check, Sparkles, FolderOpen } from 'lucide-react';
import { useWorkspace } from '@/components/workspace/WorkspaceContext';
import { useDashboard } from '@/components/dashboard/DashboardProvider';
import { DashboardImage } from '@/components/dashboard/DashboardImage';
import { ImagePreviewModal } from '@/components/dashboard/ImagePreviewModal';
import { slugify, type DashImage, type Cluster } from '@/lib/dashboard';
import { createExport, exportDownloadUrl, generateClusters, pollExport } from '@/lib/api';

export default function WorkspaceVisualClustersPage({
  params,
}: {
  params: { workspaceId: string };
}) {
  const { activeWorkspace, workspaces, addWorkspaceExport } = useWorkspace();
  const { toast } = useDashboard();
  const currentWorkspace = activeWorkspace || workspaces.find((w) => w.id === params.workspaceId) || workspaces[0];

  const images = currentWorkspace?.images ?? [];
  const [clusters, setClusters] = useState<Cluster[]>([]);
  const [clusterMembersMap, setClusterMembersMap] = useState<Record<string, DashImage[]>>({});
  const [loading, setLoading] = useState(false);
  const [previewImage, setPreviewImage] = useState<DashImage | null>(null);

  const runClustering = useCallback(async (wsId: string) => {
    if (!wsId || wsId.startsWith('pending-')) return;
    setLoading(true);
    try {
      const res = await generateClusters(wsId);
      const nextClusters: Cluster[] = [];
      const nextMap: Record<string, DashImage[]> = {};
      for (const c of res.clusters) {
        const isNoise = c.label === -1;
        const clusterObj: Cluster = {
          id: c.id,
          name: isNoise ? 'Outliers / Unclustered' : `Cluster ${c.label + 1}`,
          description: isNoise
            ? 'Images marked as noise (-1) by HDBSCAN'
            : `CLIP + HDBSCAN visual similarity group #${c.label + 1}`,
          keywords: [isNoise ? 'noise (-1)' : `hdbscan-${c.label}`, `${c.image_ids.length} items`],
          collection: 'product',
        };
        nextClusters.push(clusterObj);
        nextMap[c.id] = images.filter((img) => c.image_ids.includes(img.id));
      }
      setClusters(nextClusters);
      setClusterMembersMap(nextMap);
    } catch (error) {
      toast({
        title: 'Clustering failed',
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
    void runClustering(wsId);
  }, [currentWorkspace?.id, images.length, runClustering]);

  const handleDownloadClusterZip = async (cluster: Cluster, clusterImgs: DashImage[]) => {
    if (!clusterImgs.length || !currentWorkspace || currentWorkspace.id.startsWith('pending-')) return;
    const zipName = `${slugify(currentWorkspace.name)}_cluster_${slugify(cluster.name)}.zip`;

    try {
      const created = await createExport(
        currentWorkspace.id,
        'selection',
        clusterImgs.map((img) => img.id)
      );
      const job = await pollExport(created.id);
      if (job.status !== 'completed') {
        throw new Error(job.error_message || 'Export job failed');
      }

      addWorkspaceExport(currentWorkspace.id, {
        filename: zipName,
        source: `Cluster: ${cluster.name}`,
        imageCount: clusterImgs.length,
        format: 'zip',
        status: 'completed',
      });

      const a = document.createElement('a');
      a.href = exportDownloadUrl(job.id);
      a.download = zipName;
      document.body.appendChild(a);
      a.click();
      a.remove();

      toast({
        title: 'Cluster ZIP Exported',
        description: `Downloading ${zipName}.`,
        tone: 'success',
      });
    } catch (error) {
      toast({
        title: 'Cluster export failed',
        description: error instanceof Error ? error.message : 'Unexpected error',
        tone: 'error',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-200/80 pb-4">
        <div>
          <h1 className="text-[24px] font-bold tracking-tight text-zinc-900">
            Visual Similarity Clusters
          </h1>
          <p className="mt-1 text-[13px] text-zinc-500">
            Unsupervised visual grouping partitions your workspace library into coherent visual themes automatically.
          </p>
        </div>
        <button
          type="button"
          disabled={loading || !currentWorkspace?.id}
          onClick={() => currentWorkspace?.id && void runClustering(currentWorkspace.id)}
          className="inline-flex items-center gap-1.5 self-start rounded-xl bg-zinc-900 px-3.5 py-2 text-[12.5px] font-medium text-white shadow-xs hover:bg-zinc-800 disabled:opacity-50 transition"
        >
          <Sparkles size={14} />
          {loading ? 'Generating…' : 'Generate Clusters'}
        </button>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        {clusters.map((cluster) => {
          const matched = clusterMembersMap[cluster.id] ?? [];
          return (
            <div
              key={cluster.id}
              className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-xs transition hover:shadow-md"
            >
              <div className="flex items-start justify-between border-b border-zinc-100 p-4 sm:p-5">
                <div>
                  <h3 className="text-[15px] font-bold text-zinc-900">{cluster.name}</h3>
                  <p className="text-[11.5px] text-zinc-400 mt-0.5">
                    Keywords: {cluster.keywords.slice(0, 4).join(', ')}
                  </p>
                </div>
                <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[11px] font-bold text-zinc-700">
                  {matched.length} images
                </span>
              </div>

              <div className="p-4 sm:p-5">
                {matched.length > 0 ? (
                  <div className="grid grid-cols-4 gap-2">
                    {matched.slice(0, 8).map((img) => (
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
                  <p className="p-4 text-center text-[12px] text-zinc-400">
                    No images match this cluster in the current workspace.
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-zinc-100 bg-zinc-50/50 px-4 py-3">
                <span className="text-[11px] text-zinc-400">
                  {matched.length} media items
                </span>
                <button
                  type="button"
                  disabled={matched.length === 0}
                  onClick={() => handleDownloadClusterZip(cluster, matched)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3 py-1.5 text-[11.5px] font-medium text-white shadow-2xs hover:bg-zinc-800 disabled:opacity-40 transition"
                >
                  <Download size={12} />
                  Download Cluster ZIP
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <ImagePreviewModal image={previewImage} onClose={() => setPreviewImage(null)} />
    </div>
  );
}
