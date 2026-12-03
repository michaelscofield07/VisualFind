'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Archive,
  Check,
  Download,
  FileJson,
  FileSpreadsheet,
  Image as Images,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useDashboard } from '@/components/dashboard/DashboardProvider';
import { DashboardImage } from '@/components/dashboard/DashboardImage';
import { ImagePreviewModal } from '@/components/dashboard/ImagePreviewModal';
import {
  ConfirmDialog,
  Dialog,
  EmptyState,
  PageHeader,
  StatCard,
  cn,
} from '@/components/dashboard/ui';
import {
  COLLECTIONS,
  exportManifest,
  type DashImage,
  type ExportFormat,
  type ExportJob,
} from '@/lib/dashboard';

const STATUS_STYLE: Record<ExportJob['status'], string> = {
  queued: 'bg-dash-soft text-dash-muted ring-dash-line',
  processing: 'bg-brand-50 text-brand-700 ring-brand-100',
  completed: 'bg-emerald-500/10 text-emerald-500 ring-emerald-500/20',
};

const STATUS_LABEL: Record<ExportJob['status'], string> = {
  queued: 'Queued',
  processing: 'Processing',
  completed: 'Completed',
};

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'visualfind-export';

type ScopeOption = 'selection' | 'all' | `collection:${string}`;

function ExportsPageInner() {
  const searchParams = useSearchParams();
  const { images, exports, addExport, updateExport, removeExport, toast } = useDashboard();

  const presetIds = useMemo(() => {
    const raw = (searchParams.get('ids') ?? '').split(',').filter(Boolean);
    return raw.filter((id) => images.some((image) => image.id === id));
  }, [searchParams, images]);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [name, setName] = useState('');
  const [format, setFormat] = useState<ExportFormat>('json');
  const [includeMetadata, setIncludeMetadata] = useState(true);
  const [scope, setScope] = useState<ScopeOption>('all');
  const [deleteTarget, setDeleteTarget] = useState<ExportJob | null>(null);
  const [preview, setPreview] = useState<DashImage | null>(null);
  const [presetDismissed, setPresetDismissed] = useState(false);

  const running = exports.some(
    (job) => job.status === 'queued' || job.status === 'processing',
  );

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      exports.forEach((job) => {
        if (job.status === 'queued') {
          updateExport(job.id, { status: 'processing', progress: 12 });
          return;
        }
        if (job.status === 'processing') {
          const next = Math.min(100, job.progress + 9 + Math.random() * 11);
          updateExport(
            job.id,
            next >= 100
              ? { status: 'completed', progress: 100 }
              : { progress: next },
          );
        }
      });
    }, 800);
    return () => clearInterval(interval);
  }, [running, exports, updateExport]);

  const openDialog = () => {
    setName(presetIds.length && !presetDismissed ? 'Selected images export' : '');
    setFormat('json');
    setIncludeMetadata(true);
    setScope(presetIds.length && !presetDismissed ? 'selection' : 'all');
    setDialogOpen(true);
  };

  const resolveIds = (target: ScopeOption) => {
    if (target === 'selection') return presetIds;
    if (target === 'all') return images.map((image) => image.id);
    const collectionId = target.replace('collection:', '');
    return images
      .filter((image) => image.collection === collectionId)
      .map((image) => image.id);
  };

  const scopeLabel = (target: ScopeOption) => {
    if (target === 'selection') return 'Selected images';
    if (target === 'all') return 'Entire demo library';
    const id = target.replace('collection:', '');
    return `Collection · ${COLLECTIONS.find((collection) => collection.id === id)?.name ?? id}`;
  };

  const createExport = () => {
    const ids = resolveIds(scope);
    if (!ids.length) {
      toast({
        title: 'Nothing to export',
        description: 'That scope has no images yet. Pick another scope or upload images.',
        tone: 'error',
      });
      return;
    }
    const job: ExportJob = {
      id: `export-${Date.now()}`,
      name: name.trim() || scopeLabel(scope),
      format,
      scope: scopeLabel(scope),
      imageIds: ids,
      count: ids.length,
      createdAt: Date.now(),
      createdLabel: 'Just now',
      status: 'queued',
      progress: 0,
      includeMetadata,
    };
    addExport(job);
    setDialogOpen(false);
    toast({
      title: 'Export queued',
      description: `${ids.length} image${ids.length === 1 ? '' : 's'} · progress is simulated locally.`,
      tone: 'success',
    });
  };

  const download = (job: ExportJob) => {
    const content = exportManifest(job, images, { includeMetadata: job.includeMetadata });
    const blob = new Blob([content], {
      type:
        job.format === 'json'
          ? 'application/json;charset=utf-8'
          : job.format === 'csv'
            ? 'text/csv;charset=utf-8'
            : 'application/zip',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download =
      job.format === 'zip' ? `${slugify(job.name)}.zip.json` : `${slugify(job.name)}.${job.format}`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    toast({
      title: `${job.format.toUpperCase()} export downloaded`,
      description: `${job.format === 'zip' ? 'ZIP archive package' : `${job.format.toUpperCase()} manifest`} for ${job.count} image${job.count === 1 ? '' : 's'}.`,
      tone: 'success',
    });
  };

  const totals = useMemo(
    () => ({
      jobs: exports.length,
      images: exports.reduce((total, job) => total + job.count, 0),
      completed: exports.filter((job) => job.status === 'completed').length,
    }),
    [exports],
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Exports"
        description="Download a manifest of the images you select. This prototype writes real JSON or CSV files in your browser — image binaries are not included."
      >
        <Link
          href="/dashboard/images"
          className={cn('vf-btn vf-btn-secondary', presetIds.length > 0 && 'border-brand-300 text-brand-700')}
        >
          <Images size={14} />
          Select in library
        </Link>
        <button type="button" onClick={openDialog} className="vf-btn vf-btn-primary">
          <Plus size={14} />
          New export
        </button>
      </PageHeader>

      {presetIds.length && !presetDismissed ? (
        <div className="vf-pop flex flex-wrap items-center gap-2 rounded-xl border border-brand-200/50 bg-brand-50 px-3.5 py-2.5">
          <Archive size={14} className="text-brand-700" />
          <p className="text-[11.5px] text-brand-800">
            {presetIds.length} image{presetIds.length === 1 ? '' : 's'} pre-selected from your
            library.
          </p>
          <button type="button" onClick={openDialog} className="vf-btn vf-btn-primary ml-auto h-8">
            Export selection
          </button>
          <button
            type="button"
            onClick={() => setPresetDismissed(true)}
            aria-label="Dismiss selection hint"
            className="vf-icon-btn h-8 w-8 border-transparent bg-transparent text-brand-700"
          >
            <X size={13} />
          </button>
        </div>
      ) : null}

      <section className="vf-stagger grid grid-cols-2 gap-3.5 lg:grid-cols-3">
        <StatCard icon={Archive} label="Export jobs" value={totals.jobs} note="this demo session" badge="Demo" />
        <StatCard
          icon={Images}
          label="Images exported"
          value={totals.images}
          note="across all manifests"
          badge="Demo"
          tone="sky"
        />
        <StatCard
          icon={Check}
          label="Completed"
          value={totals.completed}
          note={running ? 'one or more running' : 'all settled'}
          badge="Demo"
          tone="emerald"
        />
      </section>

      {exports.length ? (
        <div className="space-y-3">
          {exports.map((job) => {
            const jobImages = images.filter((image) => job.imageIds.includes(image.id));
            const thumbnails = jobImages.slice(0, 5);
            const busy = job.status === 'queued' || job.status === 'processing';
            return (
              <article
                key={job.id}
                className="overflow-hidden rounded-2xl border border-dash-line bg-dash-surface shadow-[var(--vf-shadow-panel)]"
              >
                <div className="flex flex-wrap items-start gap-3 p-4 sm:p-5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100">
                    {job.format === 'json' ? <FileJson size={17} /> : <FileSpreadsheet size={17} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="truncate text-[13.5px] font-semibold text-dash-ink">
                        {job.name}
                      </h2>
                      <span className="rounded-full border border-dash-line px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.06em] text-dash-faint">
                        {job.format}
                      </span>
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-semibold ring-1 ring-inset',
                          STATUS_STYLE[job.status],
                        )}
                      >
                        {busy ? <Loader2 size={9} className="animate-spin" /> : null}
                        {STATUS_LABEL[job.status]}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[10.5px] text-dash-muted">
                      {job.scope} · {job.count} image{job.count === 1 ? '' : 's'} ·{' '}
                      {job.createdLabel}
                      {job.includeMetadata ? ' · with metadata' : ''}
                    </p>
                    {busy ? (
                      <div className="mt-2 flex items-center gap-2">
                        <div className="h-1 flex-1 overflow-hidden rounded-full bg-dash-line">
                          <motion.div
                            animate={{ width: `${job.progress}%` }}
                            transition={{ duration: 0.4, ease: 'easeOut' }}
                            className="h-full rounded-full bg-brand-500"
                          />
                        </div>
                        <span className="vf-tabular w-8 text-right text-[9px] text-dash-faint">
                          {Math.round(job.progress)}%
                        </span>
                      </div>
                    ) : null}
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => download(job)}
                      disabled={job.status !== 'completed'}
                      className="vf-btn vf-btn-primary h-8"
                      title={
                        job.status === 'completed'
                          ? 'Download the generated manifest'
                          : 'Available once processing completes'
                      }
                    >
                      <Download size={12} />
                      Download
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(job)}
                      aria-label={`Delete export ${job.name}`}
                      className="vf-icon-btn h-8 w-8 hover:border-rose-500/30 hover:text-rose-400"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>

                {thumbnails.length ? (
                  <div className="flex items-center gap-1.5 border-t border-dash-line bg-dash-soft/30 px-4 py-2.5 sm:px-5">
                    {thumbnails.map((image) => (
                      <button
                        key={image.id}
                        type="button"
                        onClick={() => setPreview(image)}
                        aria-label={`Preview ${image.filename}`}
                        className="relative h-9 w-11 overflow-hidden rounded-md border border-dash-line bg-dash-soft transition-transform duration-200 hover:-translate-y-0.5"
                      >
                        <DashboardImage image={image} width={140} sizes="44px" />
                      </button>
                    ))}
                    {jobImages.length > thumbnails.length ? (
                      <span className="text-[9.5px] text-dash-faint">
                        +{jobImages.length - thumbnails.length} more
                      </span>
                    ) : null}
                    <span className="ml-auto text-[9.5px] text-dash-faint">
                      Manifest only · no image binaries
                    </span>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={Archive}
          title="No exports yet"
          description="Create an export to download a JSON or CSV manifest of your sample images. This is a frontend prototype, so no image files are packaged."
        >
          <button type="button" onClick={openDialog} className="vf-btn vf-btn-primary">
            <Plus size={13} />
            Create your first export
          </button>
          <Link href="/dashboard/images" className="vf-btn vf-btn-secondary">
            Browse images
          </Link>
        </EmptyState>
      )}

      <p className="text-center text-[10px] text-dash-faint">
        Downloads contain image metadata only. Export jobs and progress are simulated in local state.
      </p>

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title="New export"
        description="Choose a scope and format. The download is generated in your browser from local demo data."
        footer={
          <>
            <button type="button" onClick={() => setDialogOpen(false)} className="vf-btn vf-btn-secondary">
              Cancel
            </button>
            <button type="button" onClick={createExport} className="vf-btn vf-btn-primary">
              <Archive size={13} />
              Queue export
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-[11px] font-medium text-dash-body">Export name</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={scopeLabel(scope)}
              className="vf-input"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-[11px] font-medium text-dash-body">Scope</span>
            <select
              value={scope}
              onChange={(event) => setScope(event.target.value as ScopeOption)}
              className="vf-input cursor-pointer"
            >
              {presetIds.length ? (
                <option value="selection">Selected images ({presetIds.length})</option>
              ) : null}
              <option value="all">Entire library ({images.length})</option>
              {COLLECTIONS.map((collection) => (
                <option key={collection.id} value={`collection:${collection.id}`}>
                  {collection.name} (
                  {images.filter((image) => image.collection === collection.id).length})
                </option>
              ))}
            </select>
          </label>

          <div>
            <span className="mb-1.5 block text-[11px] font-medium text-dash-body">Format</span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { value: 'json' as const, label: 'JSON', icon: FileJson },
                  { value: 'csv' as const, label: 'CSV', icon: FileSpreadsheet },
                  { value: 'zip' as const, label: 'ZIP Package', icon: Archive },
                ] as const
              ).map((option) => {
                const Icon = option.icon;
                const selected = format === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setFormat(option.value)}
                    aria-pressed={selected}
                    className={cn(
                      'flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left transition-colors',
                      selected
                        ? 'border-brand-300 bg-brand-50 text-brand-700'
                        : 'border-dash-line bg-dash-surface text-dash-body hover:border-brand-300',
                    )}
                  >
                    <Icon size={15} />
                    <span className="text-[11.5px] font-medium">{option.label}</span>
                    {selected ? <Check size={12} className="ml-auto" /> : null}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={includeMetadata}
            onClick={() => setIncludeMetadata((current) => !current)}
            className="flex w-full items-center justify-between gap-3 rounded-xl border border-dash-line bg-dash-soft/40 px-3 py-2.5 text-left"
          >
            <span>
              <span className="block text-[11.5px] font-medium text-dash-body">
                Include simulated metadata
              </span>
              <span className="mt-0.5 block text-[10px] text-dash-faint">
                Adds mock EXIF and detected objects to the manifest.
              </span>
            </span>
            <span
              className={cn(
                'relative h-6 w-11 shrink-0 rounded-full p-0.5 transition-colors',
                includeMetadata ? 'bg-brand-600' : 'bg-dash-line',
              )}
            >
              <span
                className={cn(
                  'block h-5 w-5 rounded-full bg-white shadow-sm transition-transform',
                  includeMetadata ? 'translate-x-5' : 'translate-x-0',
                )}
              />
            </span>
          </button>

          <p className="rounded-lg border border-dash-line bg-dash-soft/40 px-2.5 py-2 text-[10px] leading-5 text-dash-faint">
            No image binaries are bundled. The manifest lists filenames and metadata for the selected
            sample images, and downloads immediately when processing finishes.
          </p>
        </div>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete export job?"
        description={`“${deleteTarget?.name ?? ''}” will be removed from this session. Images in your library are not affected, and any file you already downloaded stays on your device.`}
        confirmLabel="Delete job"
        onConfirm={() => {
          if (deleteTarget) {
            removeExport(deleteTarget.id);
            toast({ title: 'Export deleted', description: deleteTarget.name, tone: 'success' });
          }
          setDeleteTarget(null);
        }}
        onClose={() => setDeleteTarget(null)}
      />

      <ImagePreviewModal image={preview} onClose={() => setPreview(null)} />
    </div>
  );
}

function ExportsFallback() {
  return (
    <div className="space-y-6">
      <div className="h-9 w-48 animate-pulse rounded-lg bg-dash-soft" />
      <div className="h-24 animate-pulse rounded-2xl bg-dash-soft" />
      <div className="h-40 animate-pulse rounded-2xl bg-dash-soft" />
    </div>
  );
}

export default function ExportsPage() {
  return (
    <Suspense fallback={<ExportsFallback />}>
      <ExportsPageInner />
    </Suspense>
  );
}
