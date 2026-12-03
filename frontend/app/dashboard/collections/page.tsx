'use client';

import Link from 'next/link';
import { ArrowRight, FolderOpen, Image as ImagesIcon } from 'lucide-react';
import { useDashboard } from '@/components/dashboard/DashboardProvider';
import { DashboardImage } from '@/components/dashboard/DashboardImage';
import { PageHeader, SectionHeading } from '@/components/dashboard/ui';
import { COLLECTIONS, collectionCount, sortDashImages } from '@/lib/dashboard';

export default function CollectionsPage() {
  const { images } = useDashboard();

  const stats = COLLECTIONS.map((collection) => {
    const pool = sortDashImages(
      images.filter((image) => image.collection === collection.id),
      'recent',
    );
    return {
      ...collection,
      count: collectionCount(images, collection.id),
      cover: pool.find((image) => image.id === collection.coverId) ?? pool[0],
      previews: pool.slice(0, 3),
    };
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Collections"
        description="Browse your sample library grouped by visual theme. Collections are mock groups ready to be wired to a backend later."
      >
        <Link href="/dashboard/images" className="vf-btn vf-btn-secondary">
          <ImagesIcon size={14} />
          All images
        </Link>
      </PageHeader>

      <section className="vf-stagger grid gap-4 sm:grid-cols-2">
        {stats.map((collection) => (
          <Link
            key={collection.id}
            href={`/dashboard/images?collection=${collection.id}`}
            className="group overflow-hidden rounded-2xl border border-dash-line bg-dash-surface shadow-[var(--vf-shadow-panel)] transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-300/60 hover:shadow-[var(--vf-shadow-lift)]"
          >
            <div className="relative aspect-[16/9] overflow-hidden bg-dash-soft">
              {collection.cover ? (
                <DashboardImage
                  image={collection.cover}
                  width={800}
                  sizes="(max-width: 640px) 100vw, 50vw"
                  priority
                  className="transition-transform duration-500 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-dash-faint">
                  <FolderOpen size={28} />
                </div>
              )}
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1020]/50 via-transparent to-transparent" />
              <span className="absolute bottom-3 left-3.5 inline-flex items-center gap-1.5 rounded-full bg-dash-surface/95 px-2.5 py-1 text-[10.5px] font-semibold text-dash-body shadow-sm backdrop-blur">
                <FolderOpen size={11} className="text-brand-600" />
                {collection.count} image{collection.count === 1 ? '' : 's'}
              </span>
            </div>

            <div className="p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-dash-ink">
                  {collection.name}
                </h2>
                <ArrowRight
                  size={15}
                  className="shrink-0 text-dash-faint transition-all group-hover:translate-x-0.5 group-hover:text-brand-600"
                />
              </div>
              <p className="mt-1 text-[12px] leading-5 text-dash-muted">{collection.description}</p>

              {collection.previews.length ? (
                <div className="mt-3.5 flex items-center gap-1.5">
                  {collection.previews.map((image) => (
                    <span
                      key={image.id}
                      className="relative h-10 w-12 overflow-hidden rounded-md border border-dash-line bg-dash-soft"
                    >
                      <DashboardImage image={image} width={200} sizes="48px" />
                    </span>
                  ))}
                  <span className="ml-1 text-[10.5px] text-dash-faint">
                    {collection.count > 3 ? `+${collection.count - 3} more` : 'Preview'}
                  </span>
                </div>
              ) : null}
            </div>
          </Link>
        ))}
      </section>

      <section className="vf-rise rounded-2xl border border-dash-line bg-dash-surface p-5 shadow-[var(--vf-shadow-panel)]">
        <SectionHeading
          title="How collections work"
          description="This prototype keeps everything in local React state."
        />
        <p className="mt-2 max-w-3xl text-[12px] leading-6 text-dash-muted">
          Collections are sample groups attached to each image. Opening one filters the All Images
          gallery. In a production build, this view would be powered by your image library and any
          saved smart groups — no backend is connected here.
        </p>
      </section>
    </div>
  );
}
