'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  CheckCheck,
  Copy,
  Image as Images,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useDashboard } from '@/components/dashboard/DashboardProvider';
import { DashboardImage } from '@/components/dashboard/DashboardImage';
import { ImagePreviewModal } from '@/components/dashboard/ImagePreviewModal';
import {
  ConfirmDialog,
  EmptyState,
  PageHeader,
  Segmented,
  StatCard,
  cn,
} from '@/components/dashboard/ui';
import {
  buildDuplicateGroups,
  estimatedBytes,
  formatBytes,
  type DashImage,
  type DuplicateGroup,
} from '@/lib/dashboard';

type Filter = 'all' | 'exact' | 'near';

export default function DuplicateDetectionPage() {
  const { images, removeImages, toast } = useDashboard();
  const [filter, setFilter] = useState<Filter>('all');
  const [reviewed, setReviewed] = useState<string[]>([]);
  const [kept, setKept] = useState<Record<string, string>>({});
  const [pending, setPending] = useState<{ group: DuplicateGroup; keepId: string } | null>(null);
  const [preview, setPreview] = useState<DashImage | null>(null);

  const groups = useMemo(() => buildDuplicateGroups(images), [images]);

  const visible = useMemo(
    () => (filter === 'all' ? groups : groups.filter((group) => group.kind === filter)),
    [groups, filter],
  );

  const exact = groups.filter((group) => group.kind === 'exact').length;
  const near = groups.filter((group) => group.kind === 'near').length;
  const reclaimable = groups.reduce((total, group) => {
    const keepId = kept[group.id] ?? group.images[0]?.id;
    return (
      total +
      group.images
        .filter((image) => image.id !== keepId)
        .reduce((sum, image) => sum + estimatedBytes(image), 0)
    );
  }, 0);

  const keepIdFor = (group: DuplicateGroup) => kept[group.id] ?? group.images[0]?.id ?? '';

  const removeExtras = () => {
    if (!pending) return;
    const { group, keepId } = pending;
    const removeIds = group.images.filter((image) => image.id !== keepId).map((image) => image.id);
    if (!removeIds.length) {
      toast({ title: 'Nothing to remove', tone: 'info' });
      setPending(null);
      return;
    }
    if (preview && removeIds.includes(preview.id)) setPreview(null);
    removeImages(removeIds);
    setReviewed((current) => (current.includes(group.id) ? current : [...current, group.id]));
    toast({
      title: `${removeIds.length} duplicate${removeIds.length === 1 ? '' : 's'} removed`,
      description: 'Removed from this demo library — your original files are untouched.',
      tone: 'success',
    });
    setPending(null);
  };

  const markReviewed = (group: DuplicateGroup) => {
    setReviewed((current) =>
      current.includes(group.id)
        ? current.filter((id) => id !== group.id)
        : [...current, group.id],
    );
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Duplicate detection"
        description="Review exact and near-duplicate candidates side by side. Nothing is deleted automatically — you choose what to keep."
      >
        <Link href="/dashboard/images" className="vf-btn vf-btn-secondary">
          <Images size={14} />
          Open library
        </Link>
      </PageHeader>

      <section className="vf-stagger grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <StatCard
          icon={Copy}
          label="Candidate groups"
          value={groups.length}
          note="detected in this demo"
          badge="Mock"
        />
        <StatCard
          icon={CheckCheck}
          label="Exact duplicates"
          value={exact}
          note="identical dimensions"
          badge="Mock"
          tone="emerald"
        />
        <StatCard
          icon={Sparkles}
          label="Near duplicates"
          value={near}
          note="visually similar"
          badge="Mock"
          tone="violet"
        />
        <StatCard
          icon={ShieldCheck}
          label="Reclaimable"
          value={reclaimable}
          format={formatBytes}
          note="if you remove extras"
          badge="Estimate"
          tone="amber"
        />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          value={filter}
          onChange={(value) => setFilter(value as Filter)}
          options={[
            { value: 'all', label: `All (${groups.length})` },
            { value: 'exact', label: `Exact (${exact})` },
            { value: 'near', label: `Near (${near})` },
          ]}
        />
        {reviewed.length ? (
          <button
            type="button"
            onClick={() => setReviewed([])}
            className="vf-btn vf-btn-ghost"
          >
            <RotateCcw size={12} />
            Reset {reviewed.length} reviewed
          </button>
        ) : (
          <p className="text-[10.5px] text-dash-faint">
            Simulation only · review before removing anything
          </p>
        )}
      </div>

      {visible.length ? (
        <div className="space-y-4">
          {visible.map((group) => {
            const keepId = keepIdFor(group);
            const isReviewed = reviewed.includes(group.id);
            return (
              <article
                key={group.id}
                className={cn(
                  'overflow-hidden rounded-2xl border bg-dash-surface shadow-[var(--vf-shadow-panel)] transition-colors',
                  isReviewed ? 'border-emerald-500/25' : 'border-dash-line',
                )}
              >
                <div className="flex flex-wrap items-center gap-2 border-b border-dash-line px-4 py-3 sm:px-5">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em]',
                      group.kind === 'exact'
                        ? 'bg-emerald-500/10 text-emerald-500'
                        : 'bg-violet-500/10 text-violet-400',
                    )}
                  >
                    {group.kind === 'exact' ? <Copy size={10} /> : <Sparkles size={10} />}
                    {group.kind === 'exact' ? 'Exact' : 'Near'} · {group.similarity}%
                  </span>
                  <p className="text-[11.5px] text-dash-muted">{group.note}</p>
                  {isReviewed ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[9.5px] font-medium text-emerald-500">
                      <Check size={10} />
                      Reviewed
                    </span>
                  ) : null}
                  <div className="ml-auto flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => markReviewed(group)}
                      className="vf-btn vf-btn-ghost h-8 px-2.5"
                    >
                      <CheckCheck size={12} />
                      {isReviewed ? 'Unmark' : 'Mark reviewed'}
                    </button>
                  </div>
                </div>

                <div className="grid gap-3 p-3 sm:grid-cols-2 sm:p-4">
                  {group.images.map((image) => {
                    const isKeep = image.id === keepId;
                    return (
                      <div
                        key={image.id}
                        className={cn(
                          'relative overflow-hidden rounded-xl border transition-all',
                          isKeep
                            ? 'border-brand-400 ring-2 ring-brand-500/20'
                            : 'border-dash-line',
                        )}
                      >
                        <button
                          type="button"
                          onClick={() => setPreview(image)}
                          aria-label={`Preview ${image.filename}`}
                          className="relative block aspect-[4/3] w-full overflow-hidden bg-dash-soft"
                        >
                          <DashboardImage
                            image={image}
                            width={600}
                            sizes="(max-width: 640px) 90vw, 40vw"
                          />
                        </button>
                        <div className="flex items-center gap-2 bg-dash-surface px-3 py-2.5">
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[11.5px] font-medium text-dash-body">
                              {image.filename}
                            </p>
                            <p className="truncate text-[9.5px] text-dash-faint">
                              {image.width} × {image.height} · {formatBytes(estimatedBytes(image))}
                            </p>
                          </div>
                          {isKeep ? (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-50 px-2 py-1 text-[9.5px] font-semibold text-brand-700">
                              <Check size={10} />
                              Keep
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setKept((current) => ({ ...current, [group.id]: image.id }))}
                              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-dash-line px-2 py-1 text-[9.5px] font-medium text-dash-muted transition-colors hover:border-brand-300 hover:text-brand-700"
                            >
                              Keep this
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-dash-line bg-dash-soft/30 px-3 py-3 sm:px-4">
                  <p className="text-[10.5px] text-dash-muted">
                    Keeping <span className="font-medium text-dash-body">{group.images.find((image) => image.id === keepId)?.filename}</span>
                    {' '}· removes {group.images.length - 1} file
                    {group.images.length - 1 === 1 ? '' : 's'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setPending({ group, keepId })}
                    disabled={group.images.length < 2}
                    className="vf-btn vf-btn-danger ml-auto h-8"
                  >
                    <Trash2 size={12} />
                    Remove {group.images.length - 1} extra{group.images.length - 1 === 1 ? '' : 's'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={ShieldCheck}
          title={filter === 'all' ? 'No duplicates detected' : `No ${filter} duplicates`}
          description={
            filter === 'all'
              ? 'Your library looks clean. New candidates appear here when similar images are uploaded.'
              : 'Try a different filter or reset the review state to see all candidate groups.'
          }
        >
          {filter !== 'all' ? (
            <button type="button" onClick={() => setFilter('all')} className="vf-btn vf-btn-primary">
              Show all groups
            </button>
          ) : (
            <Link href="/dashboard/upload" className="vf-btn vf-btn-primary">
              Upload more images
            </Link>
          )}
        </EmptyState>
      )}

      <p className="text-center text-[10px] text-dash-faint">
        Duplicate candidates and similarity scores are simulated from the sample library. VisualFind
        never deletes images automatically.
      </p>

      <ConfirmDialog
        open={Boolean(pending)}
        title="Remove duplicate files?"
        description={`This removes ${
          pending ? pending.group.images.length - 1 : 0
        } image(s) from this demo library and keeps ${
          pending?.group.images.find((image) => image.id === pending.keepId)?.filename ?? 'one image'
        }. Nothing is deleted from your device.`}
        confirmLabel="Remove extras"
        onConfirm={removeExtras}
        onClose={() => setPending(null)}
      />

      <ImagePreviewModal image={preview} onClose={() => setPreview(null)} />
    </div>
  );
}
