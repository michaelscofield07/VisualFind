'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Boxes,
  Check,
  FolderOpen,
  Image as Images,
  Pencil,
  Plus,
  Sparkles,
  X,
} from 'lucide-react';
import { useDashboard } from '@/components/dashboard/DashboardProvider';
import { DashboardImage } from '@/components/dashboard/DashboardImage';
import { ImagePreviewModal } from '@/components/dashboard/ImagePreviewModal';
import { EmptyState, PageHeader, SectionHeading, StatCard, cn } from '@/components/dashboard/ui';
import {
  COLLECTIONS,
  clusterMatches,
  unassignedImages,
  type Cluster,
  type DashImage,
} from '@/lib/dashboard';

const GENERIC_TAGS = new Set([
  'photo',
  'image',
  'object',
  'objects',
  'upload',
  'local',
  'sample',
  'stock',
  'unsplash',
  'background',
]);

const tagFor = (image: DashImage) =>
  image.tags.find((tag) => !GENERIC_TAGS.has(tag.toLowerCase())) ?? image.tags[0] ?? 'object';

export default function VisualClustersPage() {
  const { images, clusters, renameCluster, updateCluster, toast } = useDashboard();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [preview, setPreview] = useState<DashImage | null>(null);

  const assigned = clusters.reduce((total, cluster) => total + clusterMatches(images, cluster).length, 0);
  const loose = unassignedImages(images, clusters);

  const startRename = (cluster: Cluster) => {
    setEditingId(cluster.id);
    setDraftName(cluster.name);
  };

  const commitRename = () => {
    if (!editingId) return;
    const name = draftName.trim();
    if (!name) {
      toast({ title: 'Cluster name cannot be empty', tone: 'error' });
      return;
    }
    const current = clusters.find((cluster) => cluster.id === editingId);
    renameCluster(editingId, name);
    setEditingId(null);
    toast({
      title: 'Cluster renamed',
      description: current ? `${current.name} → ${name}` : name,
      tone: 'success',
    });
  };

  const teachCluster = (cluster: Cluster, image: DashImage) => {
    const keyword = tagFor(image).toLowerCase();
    if (cluster.keywords.includes(keyword)) {
      toast({
        title: 'Keyword already in this cluster',
        description: `“${keyword}” is already part of ${cluster.name}.`,
        tone: 'info',
      });
      return;
    }
    updateCluster(cluster.id, { keywords: [...cluster.keywords, keyword] });
    toast({
      title: 'Cluster rule updated',
      description: `Added “${keyword}” to ${cluster.name}.`,
      tone: 'success',
    });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Visual clusters"
        description="An automatic grouping of visually similar images. Clusters are simulated locally from tags and descriptions — rename them or teach them new keywords."
      >
        <Link href="/dashboard/images" className="vf-btn vf-btn-secondary">
          <Images size={14} />
          Open library
        </Link>
      </PageHeader>

      <section className="vf-stagger grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <StatCard
          icon={Boxes}
          label="Clusters"
          value={clusters.length}
          note="auto-generated groups"
          badge="Mock"
        />
        <StatCard
          icon={Images}
          label="Clustered images"
          value={assigned}
          note="across all clusters"
          badge="Mock"
          tone="emerald"
        />
        <StatCard
          icon={Sparkles}
          label="Unassigned"
          value={loose.length}
          note="images without a cluster"
          badge="Mock"
          tone="amber"
        />
        <StatCard
          icon={FolderOpen}
          label="Collections"
          value={COLLECTIONS.length}
          note="manual organisation"
          badge="Demo"
          tone="sky"
        />
      </section>

      <div className="grid gap-4 lg:grid-cols-2">
        {clusters.map((cluster) => {
          const matches = clusterMatches(images, cluster);
          const previews = matches.slice(0, 4);
          const collectionName =
            COLLECTIONS.find((collection) => collection.id === cluster.collection)?.name ??
            cluster.collection;
          const editing = editingId === cluster.id;
          return (
            <article
              key={cluster.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-dash-line bg-dash-surface shadow-[var(--vf-shadow-panel)] transition-all duration-300 hover:border-brand-300/50 hover:shadow-[var(--vf-shadow-lift)]"
            >
              <div className="grid grid-cols-4 gap-1 p-1">
                {previews.length ? (
                  previews.map((image) => (
                    <button
                      key={image.id}
                      type="button"
                      onClick={() => setPreview(image)}
                      aria-label={`Preview ${image.filename}`}
                      className="relative aspect-square overflow-hidden rounded-lg bg-dash-soft"
                    >
                      <DashboardImage
                        image={image}
                        width={300}
                        sizes="(max-width: 1024px) 22vw, 11vw"
                        className="transition-transform duration-500 hover:scale-[1.06]"
                      />
                    </button>
                  ))
                ) : (
                  <div className="col-span-4 flex h-24 items-center justify-center rounded-lg bg-dash-soft text-[11px] text-dash-faint">
                    This cluster has no matching images yet
                  </div>
                )}
              </div>

              <div className="flex flex-1 flex-col p-4 sm:p-5">
                <div className="flex items-start justify-between gap-2">
                  {editing ? (
                    <div className="flex min-w-0 flex-1 items-center gap-1.5">
                      <input
                        value={draftName}
                        autoFocus
                        onChange={(event) => setDraftName(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === 'Enter') commitRename();
                          if (event.key === 'Escape') setEditingId(null);
                        }}
                        aria-label="Cluster name"
                        className="vf-input h-8"
                      />
                      <button
                        type="button"
                        onClick={commitRename}
                        aria-label="Save cluster name"
                        className="vf-icon-btn h-8 w-8 border-brand-300 text-brand-700"
                      >
                        <Check size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        aria-label="Cancel rename"
                        className="vf-icon-btn h-8 w-8"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <div className="min-w-0">
                      <h2 className="truncate text-[14.5px] font-semibold text-dash-ink">
                        {cluster.name}
                      </h2>
                      <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-dash-faint">
                        <FolderOpen size={10} />
                        {collectionName} · {matches.length} image{matches.length === 1 ? '' : 's'}
                      </p>
                    </div>
                  )}
                  {!editing ? (
                    <button
                      type="button"
                      onClick={() => startRename(cluster)}
                      aria-label={`Rename ${cluster.name}`}
                      title="Rename cluster"
                      className="vf-icon-btn h-7 w-7 shrink-0 border-transparent bg-transparent"
                    >
                      <Pencil size={13} />
                    </button>
                  ) : null}
                </div>

                <p className="mt-2 line-clamp-2 text-[11.5px] leading-5 text-dash-muted">
                  {cluster.description}
                </p>

                <div className="mt-2.5 flex flex-wrap gap-1">
                  {cluster.keywords.slice(0, 6).map((keyword) => (
                    <span
                      key={keyword}
                      className="rounded-full border border-dash-line bg-dash-soft px-2 py-0.5 text-[9.5px] font-medium text-dash-muted"
                    >
                      {keyword}
                    </span>
                  ))}
                  {cluster.keywords.length > 6 ? (
                    <span className="rounded-full border border-dash-line px-2 py-0.5 text-[9.5px] text-dash-faint">
                      +{cluster.keywords.length - 6}
                    </span>
                  ) : null}
                </div>

                <div className="mt-auto flex items-center justify-between gap-2 border-t border-dash-line pt-3">
                  <span className="inline-flex items-center gap-1.5 text-[10px] text-dash-faint">
                    <Sparkles size={10} className="text-brand-500" />
                    Simulated clustering
                  </span>
                  <Link
                    href={`/dashboard/images?q=${encodeURIComponent(cluster.keywords[0] ?? '')}`}
                    className="group/link inline-flex items-center gap-1.5 text-[11px] font-medium text-brand-700 transition-colors hover:text-brand-800"
                  >
                    Review
                    <ArrowRight
                      size={12}
                      className="transition-transform group-hover/link:translate-x-0.5"
                    />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <section className="rounded-2xl border border-dash-line bg-dash-surface p-4 shadow-[var(--vf-shadow-panel)] sm:p-5">
        <SectionHeading
          title="Unassigned images"
          description={
            loose.length
              ? `${loose.length} image${loose.length === 1 ? '' : 's'} do not match any cluster rule yet.`
              : 'Every sample image belongs to at least one cluster.'
          }
        />
        {loose.length ? (
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {loose.map((image) => (
              <li
                key={image.id}
                className="flex items-center gap-3 rounded-xl border border-dash-line bg-dash-soft/30 p-2"
              >
                <button
                  type="button"
                  onClick={() => setPreview(image)}
                  aria-label={`Preview ${image.filename}`}
                  className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-dash-line bg-dash-soft"
                >
                  <DashboardImage image={image} width={160} sizes="44px" />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11.5px] font-medium text-dash-body">
                    {image.filename}
                  </p>
                  <p className="truncate text-[10px] text-dash-faint">{image.description}</p>
                </div>
                <select
                  defaultValue=""
                  onChange={(event) => {
                    const cluster = clusters.find((item) => item.id === event.target.value);
                    if (cluster) teachCluster(cluster, image);
                    event.currentTarget.value = '';
                  }}
                  aria-label={`Assign ${image.filename} to a cluster`}
                  className="h-8 max-w-[42%] shrink-0 cursor-pointer rounded-lg border border-dash-line bg-dash-surface px-2 text-[10.5px] text-dash-body outline-none transition-colors hover:border-brand-300 focus:border-brand-300"
                >
                  <option value="">Add to cluster…</option>
                  {clusters.map((cluster) => (
                    <option key={cluster.id} value={cluster.id}>
                      {cluster.name}
                    </option>
                  ))}
                </select>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-dash-line bg-dash-soft/40 px-3.5 py-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-500">
              <Check size={15} />
            </span>
            <p className="text-[11.5px] text-dash-muted">
              All sample images are represented in a cluster.
            </p>
          </div>
        )}
      </section>

      {!clusters.length ? (
        <EmptyState
          icon={Boxes}
          title="No clusters available"
          description="Clusters normally appear automatically after analysis. In this demo they are seeded from the sample library."
        >
          <Link href="/dashboard/images" className="vf-btn vf-btn-primary">
            <Plus size={13} />
            Browse images
          </Link>
        </EmptyState>
      ) : (
        <p className={cn('text-center text-[10px] text-dash-faint')}>
          Cluster membership is simulated from local metadata. No image analysis is performed.
        </p>
      )}

      <ImagePreviewModal image={preview} onClose={() => setPreview(null)} />
    </div>
  );
}
