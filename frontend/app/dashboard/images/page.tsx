'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  Archive,
  CheckSquare,
  Download,
  FolderInput,
  ImageOff,
  ImagePlus,
  Search,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { useDashboard } from '@/components/dashboard/DashboardProvider';
import { ImageCard } from '@/components/dashboard/ImageCard';
import { ImagePreviewModal } from '@/components/dashboard/ImagePreviewModal';
import {
  ConfirmDialog,
  DemoMenu,
  EmptyState,
  PageHeader,
  SkeletonGrid,
  SortMenu,
  ViewToggle,
  cn,
  type ViewMode,
} from '@/components/dashboard/ui';
import {
  COLLECTIONS,
  collectionCount,
  slugify,
  sortDashImages,
  type CollectionId,
  type DashImage,
  type SortKey,
} from '@/lib/dashboard';

const PAGE_SIZE = 12;

const QUICK_TAGS = ['Dog', 'Car', 'Laptop', 'Backpack', 'Portrait', 'Watch', 'Bicycle', 'Sunset'];

function ImagesPageInner() {
  const searchParams = useSearchParams();
  const { images, updateImage, removeImages, addExport, toast } = useDashboard();

  const [sort, setSort] = useState<SortKey>('recent');
  const [view, setView] = useState<ViewMode>('grid');
  const [selected, setSelected] = useState<string[]>([]);
  const [preview, setPreview] = useState<DashImage | null>(null);
  const [demoEmpty, setDemoEmpty] = useState(false);
  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [pendingRemove, setPendingRemove] = useState<DashImage[] | null>(null);
  const [moveTarget, setMoveTarget] = useState('');

  const rawCollection = searchParams.get('collection');
  const activeCollection = COLLECTIONS.some((collection) => collection.id === rawCollection)
    ? (rawCollection as CollectionId)
    : null;

  const filtered = useMemo(() => {
    if (demoEmpty) return [];
    const pool = activeCollection
      ? images.filter((image) => image.collection === activeCollection)
      : images;
    const term = query.trim().toLowerCase();
    const searched = term
      ? pool.filter((image) =>
          `${image.filename} ${image.description} ${image.tags.join(' ')}`
            .toLowerCase()
            .includes(term),
        )
      : pool;
    return sortDashImages(searched, sort);
  }, [images, activeCollection, sort, demoEmpty, query]);

  const visible = filtered.slice(0, visibleCount);
  const remaining = Math.max(0, filtered.length - visible.length);

  useEffect(() => {
    setSelected([]);
  }, [activeCollection]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [query, activeCollection, sort]);

  const toggleSelect = (id: string) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    );
  };

  const allVisibleSelected = visible.length > 0 && visible.every((image) => selected.includes(image.id));

  const toggleSelectAll = () => {
    if (allVisibleSelected) {
      setSelected((current) => current.filter((id) => !visible.some((image) => image.id === id)));
      return;
    }
    setSelected((current) => Array.from(new Set([...current, ...visible.map((image) => image.id)])));
  };

  const handleRemove = (ids: string[]) => {
    removeImages(ids);
    setSelected((current) => current.filter((value) => !ids.includes(value)));
    if (preview && ids.includes(preview.id)) setPreview(null);
    toast({
      title: `${ids.length} image${ids.length === 1 ? '' : 's'} removed`,
      description: 'Removed from this demo library for the current session.',
      tone: 'success',
    });
  };

  const handleMove = (collection: string) => {
    if (!collection || !selected.length) return;
    selected.forEach((id) => updateImage(id, { collection: collection as CollectionId }));
    const name = COLLECTIONS.find((item) => item.id === collection)?.name ?? collection;
    toast({
      title: `${selected.length} image${selected.length === 1 ? '' : 's'} moved`,
      description: `Added to the “${name}” collection in this demo.`,
      tone: 'success',
    });
    setSelected([]);
    setMoveTarget('');
  };

  const handleDownloadSelectionZip = () => {
    if (!selected.length) return;
    const selectedImages = images.filter((image) => selected.includes(image.id));
    const zipName = `Gallery-Selection-${selected.length}-images`;
    addExport({
      id: `export-${slugify(zipName)}-${Date.now()}`,
      name: `${zipName} (ZIP)`,
      format: 'zip',
      scope: `Gallery Selection (${selected.length} images)`,
      imageIds: selected,
      count: selected.length,
      createdAt: Date.now(),
      createdLabel: 'Just now',
      status: 'completed',
      progress: 100,
      includeMetadata: true,
    });

    const manifest = JSON.stringify(
      {
        archiveName: `${slugify(zipName)}.zip`,
        packageType: 'Selection ZIP Package',
        totalImages: selected.length,
        exportedAt: new Date().toISOString(),
        disclaimer: 'Frontend prototype archive representation. Image binaries are indexed locally.',
        images: selectedImages.map((img) => ({
          filename: img.filename,
          collection: img.collection,
          dimensions: `${img.width}x${img.height}`,
          tags: img.tags,
        })),
      },
      null,
      2
    );

    const blob = new Blob([manifest], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${slugify(zipName)}.zip.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);

    toast({
      title: 'Selection exported as ZIP',
      description: `${selected.length} images archived and added to Exports queue.`,
      tone: 'success',
    });
  };

  const previewIndex = preview ? visible.findIndex((image) => image.id === preview.id) : -1;
  const previewImage = previewIndex >= 0 ? visible[previewIndex] : preview;
  const libraryEmpty = images.length === 0 || demoEmpty;

  return (
    <div className="space-y-5">
      <PageHeader
        title="All images"
        description={`Every image in your sample workspace${activeCollection ? ` · ${COLLECTIONS.find((collection) => collection.id === activeCollection)?.name}` : ''}. Search, filter and organise without leaving the page.`}
      >
        <DemoMenu
          options={[
            {
              label: 'Preview empty library',
              description: demoEmpty ? 'Currently showing the empty state.' : 'Hide images to show the empty state.',
              active: demoEmpty,
              onSelect: () => setDemoEmpty((current) => !current),
            },
            {
              label: 'Reset demo view',
              description: 'Show the full sample library again.',
              onSelect: () => {
                setDemoEmpty(false);
                setSort('recent');
                setView('grid');
                setQuery('');
              },
            },
          ]}
        />
        <Link href="/dashboard/upload" className="vf-btn vf-btn-primary">
          <UploadCloud size={14} />
          Upload images
        </Link>
      </PageHeader>

      {!libraryEmpty ? (
        <div className="vf-rise space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-dash-faint"
              />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search within your images…"
                aria-label="Search within images"
                className="vf-input h-9 pl-9 pr-9"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear image search"
                  className="absolute right-1.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-dash-faint transition-colors hover:bg-dash-soft hover:text-dash-body"
                >
                  <X size={13} />
                </button>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-dash-line bg-dash-surface p-1.5">
              <Link
                href="/dashboard/images"
                className={cn(
                  'inline-flex h-7 items-center gap-2 rounded-lg px-2.5 text-[11px] font-medium transition-colors',
                  !activeCollection
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-dash-muted hover:bg-dash-soft hover:text-dash-body',
                )}
              >
                All
                <span className="vf-tabular rounded-full bg-dash-surface px-1.5 py-0.5 text-[9px] text-dash-faint ring-1 ring-dash-line">
                  {images.length}
                </span>
              </Link>
              {COLLECTIONS.map((collection) => (
                <Link
                  key={collection.id}
                  href={`/dashboard/images?collection=${collection.id}`}
                  className={cn(
                    'inline-flex h-7 items-center gap-2 rounded-lg px-2.5 text-[11px] font-medium transition-colors',
                    activeCollection === collection.id
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-dash-muted hover:bg-dash-soft hover:text-dash-body',
                  )}
                >
                  {collection.name}
                  <span className="vf-tabular rounded-full bg-dash-surface px-1.5 py-0.5 text-[9px] text-dash-faint ring-1 ring-dash-line">
                    {collectionCount(images, collection.id)}
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-dash-faint">
              Quick tags:
            </span>
            {QUICK_TAGS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setQuery(query === tag ? '' : tag)}
                className={cn(
                  'rounded-full border px-2 py-0.5 text-[10.5px] transition-colors',
                  query.toLowerCase() === tag.toLowerCase()
                    ? 'border-brand-300 bg-brand-50 text-brand-700 font-semibold'
                    : 'border-dash-line bg-dash-surface text-dash-muted hover:border-brand-200 hover:text-dash-body'
                )}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[12.5px] font-semibold text-dash-ink">
            {libraryEmpty
              ? 'No images to show'
              : `${visible.length} of ${filtered.length} image${filtered.length === 1 ? '' : 's'}`}
          </p>
          <p className="mt-0.5 text-[10.5px] text-dash-muted">
            {selected.length
              ? `${selected.length} selected — bulk actions available below.`
              : query
                ? `Filtered by “${query}” · sample library, mock metadata`
                : 'Sample library · mock metadata only'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {visible.length ? (
            <button type="button" onClick={toggleSelectAll} className="vf-btn vf-btn-ghost px-2.5">
              <CheckSquare size={13} />
              {allVisibleSelected ? 'Unselect page' : 'Select page'}
            </button>
          ) : null}
          <SortMenu value={sort} onChange={setSort} />
          <ViewToggle value={view} onChange={setView} />
        </div>
      </div>

      {libraryEmpty ? (
        <EmptyState
          icon={ImageOff}
          title={demoEmpty ? 'Previewing the empty library' : 'No images uploaded yet'}
          description={
            demoEmpty
              ? 'This is how the library looks before any images are added. Reset the demo view to bring your samples back.'
              : 'Upload a few images to start building your library, or explore the sample collections that ship with this prototype.'
          }
        >
          <Link href="/dashboard/upload" className="vf-btn vf-btn-primary">
            <ImagePlus size={13} />
            Upload images
          </Link>
          {demoEmpty ? (
            <button type="button" onClick={() => setDemoEmpty(false)} className="vf-btn vf-btn-secondary">
              Reset demo view
            </button>
          ) : null}
        </EmptyState>
      ) : visible.length ? (
        <div
          className={cn(
            view === 'grid' ? 'grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-4' : 'space-y-3',
          )}
        >
          {visible.map((image) => (
            <ImageCard
              key={image.id}
              image={image}
              view={view}
              selected={selected.includes(image.id)}
              onSelect={() => toggleSelect(image.id)}
              onOpen={() => setPreview(image)}
              onRemove={() => setPendingRemove([image])}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Search}
          title={query ? 'No images match that search' : 'No images in this collection'}
          description={
            query
              ? `Nothing in this view matched “${query}”. Try a filename, tag or scene description.`
              : 'This collection is empty right now. Browse the full library or add new images to fill it.'
          }
        >
          {query ? (
            <button type="button" onClick={() => setQuery('')} className="vf-btn vf-btn-primary">
              Clear search
            </button>
          ) : null}
          <Link href="/dashboard/images" className="vf-btn vf-btn-secondary">
            View all images
          </Link>
          <Link href="/dashboard/upload" className="vf-btn vf-btn-secondary">
            Upload images
          </Link>
        </EmptyState>
      )}

      {remaining > 0 ? (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => setVisibleCount((current) => current + PAGE_SIZE)}
            className="vf-btn vf-btn-secondary px-4"
          >
            Load {Math.min(remaining, PAGE_SIZE)} more
            <span className="vf-tabular text-[10px] text-dash-faint">{remaining} remaining</span>
          </button>
        </div>
      ) : null}

      {selected.length ? (
        <div className="vf-pop sticky bottom-4 z-20 rounded-xl border border-brand-200/50 bg-dash-raised/95 p-2.5 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.7)] backdrop-blur">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-brand-50 px-2.5 py-1.5 text-[11px] font-semibold text-brand-700">
              {selected.length} selected
            </span>
            <label className="relative inline-flex items-center gap-1.5">
              <FolderInput size={13} className="pointer-events-none absolute left-2.5 text-dash-faint" />
              <select
                value={moveTarget}
                onChange={(event) => {
                  setMoveTarget(event.target.value);
                  handleMove(event.target.value);
                }}
                aria-label="Move selected images to a collection"
                className="h-8 cursor-pointer appearance-none rounded-lg border border-dash-line bg-dash-surface pl-7 pr-7 text-[11.5px] font-medium text-dash-body outline-none transition-colors hover:border-brand-300 focus:border-brand-300"
              >
                <option value="">Move to…</option>
                {COLLECTIONS.map((collection) => (
                  <option key={collection.id} value={collection.id}>
                    {collection.name}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              onClick={handleDownloadSelectionZip}
              className="vf-btn vf-btn-primary h-8"
            >
              <Download size={12} />
              ZIP Export
            </button>
            <Link
              href={`/dashboard/exports?ids=${encodeURIComponent(selected.join(','))}`}
              className="vf-btn vf-btn-secondary h-8"
            >
              <Archive size={12} />
              Manifest
            </Link>
            <button
              type="button"
              onClick={() => setPendingRemove(images.filter((image) => selected.includes(image.id)))}
              className="vf-btn vf-btn-danger h-8"
            >
              <Trash2 size={12} />
              Remove
            </button>
            <button
              type="button"
              onClick={() => setSelected([])}
              className="vf-btn vf-btn-ghost h-8 px-2"
            >
              <X size={12} />
              Clear
            </button>
          </div>
        </div>
      ) : null}

      <ImagePreviewModal
        image={previewImage}
        selected={previewImage ? selected.includes(previewImage.id) : false}
        onToggleSelect={previewImage ? () => toggleSelect(previewImage.id) : undefined}
        onClose={() => setPreview(null)}
        onPrev={previewIndex > 0 ? () => setPreview(visible[previewIndex - 1]) : undefined}
        onNext={
          previewIndex >= 0 && previewIndex < visible.length - 1
            ? () => setPreview(visible[previewIndex + 1])
            : undefined
        }
      />

      <ConfirmDialog
        open={Boolean(pendingRemove)}
        title="Remove from library?"
        description={`This removes ${pendingRemove?.length ?? 0} image${
          (pendingRemove?.length ?? 0) === 1 ? '' : 's'
        } from this demo library for the current session. Nothing is deleted from your device, and no image is removed automatically.`}
        confirmLabel="Remove images"
        onConfirm={() => {
          if (pendingRemove) handleRemove(pendingRemove.map((image) => image.id));
          setPendingRemove(null);
        }}
        onClose={() => setPendingRemove(null)}
      />
    </div>
  );
}

function ImagesPageFallback() {
  return (
    <div className="space-y-6">
      <div className="h-9 w-48 animate-pulse rounded-lg bg-dash-soft" />
      <div className="h-12 animate-pulse rounded-xl bg-dash-soft" />
      <SkeletonGrid count={8} />
    </div>
  );
}

export default function AllImagesPage() {
  return (
    <Suspense fallback={<ImagesPageFallback />}>
      <ImagesPageInner />
    </Suspense>
  );
}
