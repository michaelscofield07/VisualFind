'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Focus,
  Image as Images,
  Maximize,
  Moon,
  RotateCcw,
  ShieldAlert,
  Sun,
  Trash2,
  type LucideIcon,
} from 'lucide-react';
import { useDashboard } from '@/components/dashboard/DashboardProvider';
import { DashboardImage } from '@/components/dashboard/DashboardImage';
import { ImagePreviewModal } from '@/components/dashboard/ImagePreviewModal';
import {
  ConfirmDialog,
  EmptyState,
  FilterChip,
  PageHeader,
  StatCard,
  cn,
} from '@/components/dashboard/ui';
import {
  QUALITY_META,
  QUALITY_ORDER,
  buildQualityIssues,
  severityLabel,
  type DashImage,
  type QualityIssue,
  type QualityIssueType,
} from '@/lib/dashboard';

const ISSUE_ICON: Record<QualityIssueType, LucideIcon> = {
  blurry: Focus,
  'low-resolution': Maximize,
  'too-dark': Moon,
  overexposed: Sun,
};

const SEVERITY_TONE: Record<string, string> = {
  High: 'bg-rose-500/10 text-rose-400 ring-rose-500/20',
  Medium: 'bg-amber-500/10 text-amber-500 ring-amber-500/20',
  Low: 'bg-sky-500/10 text-sky-400 ring-sky-500/20',
};

export default function ImageQualityPage() {
  const { images, removeImages, toast } = useDashboard();
  const [active, setActive] = useState<QualityIssueType[]>([]);
  const [reviewed, setReviewed] = useState<string[]>([]);
  const [pending, setPending] = useState<QualityIssue | null>(null);
  const [preview, setPreview] = useState<DashImage | null>(null);

  const issues = useMemo(() => buildQualityIssues(images), [images]);

  const counts = useMemo(() => {
    const map: Record<QualityIssueType, number> = {
      blurry: 0,
      'low-resolution': 0,
      'too-dark': 0,
      overexposed: 0,
    };
    issues.forEach((issue) => issue.types.forEach((type) => (map[type] += 1)));
    return map;
  }, [issues]);

  const visible = useMemo(
    () =>
      active.length ? issues.filter((issue) => issue.types.some((type) => active.includes(type))) : issues,
    [issues, active],
  );

  const toggleType = (type: QualityIssueType) => {
    setActive((current) =>
      current.includes(type) ? current.filter((value) => value !== type) : [...current, type],
    );
  };

  const toggleReviewed = (imageId: string) => {
    setReviewed((current) =>
      current.includes(imageId) ? current.filter((id) => id !== imageId) : [...current, imageId],
    );
  };

  const confirmRemove = () => {
    if (!pending) return;
    if (preview?.id === pending.image.id) setPreview(null);
    removeImages([pending.image.id]);
    toast({
      title: 'Image removed',
      description: `${pending.image.filename} was removed from this demo library.`,
      tone: 'success',
    });
    setPending(null);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Image quality"
        description="Automated quality warnings for blur, resolution and exposure. Warnings are advisory — VisualFind never deletes images for you."
      >
        <Link href="/dashboard/images" className="vf-btn vf-btn-secondary">
          <Images size={14} />
          Open library
        </Link>
      </PageHeader>

      <section className="vf-stagger grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        {QUALITY_ORDER.map((type, index) => {
          const Icon = ISSUE_ICON[type];
          const tones = ['amber', 'sky', 'violet', 'brand'] as const;
          return (
            <StatCard
              key={type}
              icon={Icon}
              label={QUALITY_META[type].label}
              value={counts[type]}
              note={QUALITY_META[type].description}
              badge="Mock"
              tone={tones[index]}
            />
          );
        })}
      </section>

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-dash-line bg-dash-surface px-3.5 py-2.5">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-dash-faint">
          <ShieldAlert size={11} />
          Filter
        </span>
        <FilterChip active={active.length === 0} onClick={() => setActive([])} count={issues.length}>
          All warnings
        </FilterChip>
        {QUALITY_ORDER.map((type) => (
          <FilterChip
            key={type}
            active={active.includes(type)}
            onClick={() => toggleType(type)}
            count={counts[type]}
          >
            {QUALITY_META[type].label}
          </FilterChip>
        ))}
        <span className="ml-auto text-[10px] text-dash-faint">
          {reviewed.length} reviewed · {visible.length} shown
        </span>
        {reviewed.length ? (
          <button type="button" onClick={() => setReviewed([])} className="vf-btn vf-btn-ghost h-8 px-2">
            <RotateCcw size={11} />
            Reset
          </button>
        ) : null}
      </div>

      {visible.length ? (
        <div className="vf-stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((issue) => {
            const isReviewed = reviewed.includes(issue.image.id);
            const severity = severityLabel(issue.severity);
            return (
              <article
                key={issue.image.id}
                className={cn(
                  'overflow-hidden rounded-2xl border bg-dash-surface shadow-[var(--vf-shadow-panel)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--vf-shadow-lift)]',
                  isReviewed ? 'border-emerald-500/25' : 'border-dash-line',
                )}
              >
                <button
                  type="button"
                  onClick={() => setPreview(issue.image)}
                  aria-label={`Preview ${issue.image.filename}`}
                  className="relative block aspect-[4/3] w-full overflow-hidden bg-dash-soft"
                >
                  <DashboardImage
                    image={issue.image}
                    width={600}
                    sizes="(max-width: 640px) 90vw, (max-width: 1280px) 45vw, 30vw"
                    className="transition-transform duration-500 hover:scale-[1.03]"
                  />
                  <span
                    className={cn(
                      'absolute left-2 top-2 rounded-full px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.06em] ring-1 ring-inset',
                      SEVERITY_TONE[severity],
                    )}
                  >
                    {severity} · {issue.severity}
                  </span>
                  {isReviewed ? (
                    <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-emerald-500/90 px-2 py-0.5 text-[9.5px] font-semibold text-white">
                      <Check size={10} />
                      Reviewed
                    </span>
                  ) : null}
                </button>

                <div className="p-3.5">
                  <p className="truncate text-[12.5px] font-medium text-dash-ink">
                    {issue.image.filename}
                  </p>
                  <p className="mt-0.5 truncate text-[10.5px] text-dash-faint">
                    {issue.image.width} × {issue.image.height}
                  </p>

                  <div className="mt-2.5 space-y-1.5">
                    {issue.types.map((type) => {
                      const Icon = ISSUE_ICON[type];
                      return (
                        <div
                          key={type}
                          className="flex items-start gap-2 rounded-lg border border-dash-line bg-dash-soft/40 px-2 py-1.5"
                        >
                          <Icon size={12} className="mt-0.5 shrink-0 text-dash-faint" />
                          <div className="min-w-0">
                            <p className="text-[10.5px] font-medium text-dash-body">
                              {QUALITY_META[type].label}
                            </p>
                            <p className="text-[9.5px] leading-4 text-dash-faint">
                              {QUALITY_META[type].suggestion}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-3 flex items-center gap-1.5 border-t border-dash-line pt-3">
                    <button
                      type="button"
                      onClick={() => setPreview(issue.image)}
                      className="vf-btn vf-btn-secondary h-8 flex-1"
                    >
                      Review
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleReviewed(issue.image.id)}
                      className={cn('vf-btn h-8 flex-1', isReviewed ? 'vf-btn-secondary text-emerald-500' : 'vf-btn-secondary')}
                    >
                      <Check size={12} />
                      {isReviewed ? 'Reviewed' : 'Keep'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPending(issue)}
                      aria-label={`Remove ${issue.image.filename}`}
                      title="Remove from this demo library"
                      className="vf-icon-btn h-8 w-8 hover:border-rose-500/30 hover:text-rose-400"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={ShieldAlert}
          title={active.length ? 'No warnings match these filters' : 'No quality warnings'}
          description={
            active.length
              ? 'Clear the filters to review every flagged image.'
              : 'Your sample library passes the simulated quality checks. New warnings appear here after uploads.'
          }
        >
          {active.length ? (
            <button type="button" onClick={() => setActive([])} className="vf-btn vf-btn-primary">
              Clear filters
            </button>
          ) : (
            <Link href="/dashboard/upload" className="vf-btn vf-btn-primary">
              Upload more images
            </Link>
          )}
        </EmptyState>
      )}

      <p className="text-center text-[10px] text-dash-faint">
        Quality scores are simulated for this prototype. Images are only removed when you explicitly
        confirm it.
      </p>

      <ConfirmDialog
        open={Boolean(pending)}
        title="Remove flagged image?"
        description={`${pending?.image.filename ?? 'This image'} will be removed from this demo library only. Nothing is deleted from your device, and no automatic cleanup happens.`}
        confirmLabel="Remove image"
        onConfirm={confirmRemove}
        onClose={() => setPending(null)}
      />

      <ImagePreviewModal image={preview} onClose={() => setPreview(null)} />
    </div>
  );
}
