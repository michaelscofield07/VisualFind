'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarDays,
  Camera,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileImage,
  FolderOpen,
  HardDrive,
  ScanEye,
  Sparkles,
  X,
} from 'lucide-react';
import {
  collectionById,
  dashImageSrc,
  estimatedBytes,
  formatBytes,
  formatFor,
  mockDetections,
  mockExif,
  titleTag,
  type DashImage,
} from '@/lib/dashboard';
import { useDashboard } from './DashboardProvider';
import { cn } from './ui';

type ImagePreviewModalProps = {
  image: DashImage | null;
  similarity?: number;
  matched?: string[];
  selected?: boolean;
  onToggleSelect?: () => void;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
};

type Tab = 'details' | 'objects' | 'metadata';

const TABS: { id: Tab; label: string }[] = [
  { id: 'details', label: 'Details' },
  { id: 'objects', label: 'Objects' },
  { id: 'metadata', label: 'Metadata' },
];

export function ImagePreviewModal({
  image,
  similarity,
  matched,
  selected = false,
  onToggleSelect,
  onClose,
  onPrev,
  onNext,
}: ImagePreviewModalProps) {
  const { toast, preferences, theme } = useDashboard();
  const [mounted, setMounted] = useState(false);
  const [tab, setTab] = useState<Tab>('details');
  const [showBoxes, setShowBoxes] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!image) return;
    setTab('details');
    setShowBoxes(false);
  }, [image]);

  useEffect(() => {
    if (!image) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft') onPrev?.();
      if (event.key === 'ArrowRight') onNext?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [image, onClose, onPrev, onNext]);

  if (!image || !mounted) return null;

  const src = dashImageSrc(image, 1600);
  const collection = collectionById(image.collection);
  const detections = mockDetections(image);
  const exif = mockExif(image);
  const showSimilarity = preferences.showSimilarity && typeof similarity === 'number';

  const copyDetails = async () => {
    const details = [
      image.filename,
      image.description,
      `Collection: ${collection.name}`,
      `Dimensions: ${image.width} × ${image.height}`,
      `Format: ${formatFor(image)}`,
      `Size: ${formatBytes(estimatedBytes(image))}`,
      `Tags: ${image.tags.join(', ')}`,
      `Detected objects (mock): ${detections.map((item) => `${item.label} ${Math.round(item.confidence * 100)}%`).join(', ')}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(details);
      toast({ title: 'Details copied', description: image.filename, tone: 'success' });
    } catch {
      toast({ title: 'Could not copy details', tone: 'error' });
    }
  };

  const content = (
    <AnimatePresence>
      <motion.div
        className="vf-theme-scope fixed inset-0 z-[90] flex items-center justify-center bg-[#05060a]/80 p-3 backdrop-blur-sm sm:p-4"
        data-theme={theme}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.18 }}
        role="dialog"
        aria-modal="true"
        aria-label={`Preview of ${image.filename}`}
        onClick={onClose}
      >
        <motion.div
          className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-dash-line bg-dash-surface shadow-[0_50px_140px_-40px_rgba(0,0,0,0.85)] md:flex-row"
          initial={{ opacity: 0, y: 18, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 10, scale: 0.99 }}
          transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
          onClick={(event) => event.stopPropagation()}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="absolute right-3 top-3 z-30 flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-black/40 text-white/80 backdrop-blur transition-colors hover:bg-black/60 hover:text-white"
          >
            <X size={15} />
          </button>

          <div className="relative flex min-h-[260px] flex-1 items-center justify-center overflow-hidden bg-[#08090d] p-4 sm:p-6 md:min-h-[520px]">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-60"
              style={{
                backgroundImage:
                  'radial-gradient(600px 300px at 30% 0%, rgba(94,108,235,0.16), transparent 70%)',
              }}
            />
            <div className="relative inline-block max-w-full">
              {image.source === 'upload' ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={src}
                  alt={image.description}
                  className="max-h-[42vh] w-auto max-w-full rounded-lg object-contain md:max-h-[66vh]"
                />
              ) : (
                <Image
                  src={src}
                  alt={image.description}
                  width={image.width}
                  height={image.height}
                  sizes="(max-width: 768px) 100vw, 62vw"
                  className="h-auto max-h-[42vh] w-auto max-w-full rounded-lg object-contain md:max-h-[66vh]"
                />
              )}

              <AnimatePresence>
                {showBoxes
                  ? detections.map((detection, index) => (
                      <motion.span
                        key={`${detection.label}-${index}`}
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.97 }}
                        transition={{ duration: 0.2, delay: index * 0.05 }}
                        className="pointer-events-none absolute rounded-md border-2 border-brand-400/90 bg-brand-500/10 shadow-[0_0_0_1px_rgba(0,0,0,0.35)]"
                        style={{
                          left: `${detection.box.x}%`,
                          top: `${detection.box.y}%`,
                          width: `${detection.box.width}%`,
                          height: `${detection.box.height}%`,
                        }}
                      >
                        <span className="absolute -top-2 left-0 -translate-y-full whitespace-nowrap rounded bg-brand-600 px-1.5 py-0.5 text-[9px] font-semibold text-white shadow">
                          {detection.label} · {Math.round(detection.confidence * 100)}%
                        </span>
                      </motion.span>
                    ))
                  : null}
              </AnimatePresence>
            </div>

            {onPrev || onNext ? (
              <div className="pointer-events-none absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between">
                <button
                  type="button"
                  onClick={onPrev}
                  disabled={!onPrev}
                  aria-label="Previous image"
                  className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white/90 backdrop-blur transition-colors hover:bg-white/20 disabled:opacity-0"
                >
                  <ChevronLeft size={17} />
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  disabled={!onNext}
                  aria-label="Next image"
                  className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white/90 backdrop-blur transition-colors hover:bg-white/20 disabled:opacity-0"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            ) : null}

            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border border-white/10 bg-black/55 px-2 py-1 backdrop-blur">
              <button
                type="button"
                onClick={() => setShowBoxes((current) => !current)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-medium transition-colors',
                  showBoxes ? 'bg-brand-600 text-white' : 'text-white/70 hover:text-white',
                )}
                aria-pressed={showBoxes}
              >
                <ScanEye size={12} />
                Illustrative highlights
              </button>
              <span className="px-1 text-[9px] text-white/50">sample annotations</span>
            </div>
          </div>

          <div className="flex w-full flex-col overflow-y-auto border-t border-dash-line bg-dash-surface p-5 md:w-[340px] md:border-l md:border-t-0 md:p-6">
            <div className="pr-8">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.14em] text-dash-faint">
                {showSimilarity ? 'Search result' : 'Image preview'}
              </p>
              <h2 className="mt-1 break-words text-[16px] font-semibold tracking-[-0.02em] text-dash-ink">
                {image.filename}
              </h2>
              <p className="mt-1.5 text-[12px] leading-6 text-dash-muted">{image.description}</p>
            </div>

            {showSimilarity ? (
              <div className="mt-4 rounded-xl border border-brand-100 bg-brand-50 px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <Sparkles size={14} className="text-brand-700" />
                  <p className="text-[12px] font-semibold text-brand-800">
                    {similarity}% condition match
                  </p>
                  <span className="ml-auto text-[9px] font-semibold uppercase tracking-[0.08em] text-brand-700/70">
                    Predefined
                  </span>
                </div>
                {matched?.length ? (
                  <div className="mt-2 flex flex-wrap gap-1">
                    <span className="text-[9.5px] text-brand-700/80">Matched:</span>
                    {matched.map((token) => (
                      <span
                        key={token}
                        className="rounded-full border border-brand-200/70 bg-dash-surface/50 px-1.5 py-0.5 text-[9.5px] font-medium text-brand-800"
                      >
                        {token}
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}

            <div className="vf-seg mt-4 w-full">
              {TABS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-active={tab === item.id}
                  onClick={() => setTab(item.id)}
                  className="flex-1 justify-center"
                >
                  {item.label}
                </button>
              ))}
            </div>

            {tab === 'details' ? (
              <div className="mt-4 space-y-4">
                <div className="flex flex-wrap gap-1.5">
                  {image.tags.slice(0, 8).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-dash-line bg-dash-soft px-2 py-0.5 text-[10px] font-medium text-dash-muted"
                    >
                      {titleTag(tag)}
                    </span>
                  ))}
                </div>

                <dl className="space-y-2.5 border-t border-dash-line pt-4 text-[11.5px]">
                  <div className="flex items-center gap-2.5">
                    <FolderOpen size={14} className="text-dash-faint" />
                    <dt className="w-20 text-dash-faint">Collection</dt>
                    <dd className="font-medium text-dash-body">{collection.name}</dd>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <HardDrive size={14} className="text-dash-faint" />
                    <dt className="w-20 text-dash-faint">Dimensions</dt>
                    <dd className="font-medium text-dash-body">
                      {image.width} × {image.height}
                    </dd>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <FileImage size={14} className="text-dash-faint" />
                    <dt className="w-20 text-dash-faint">Format</dt>
                    <dd className="font-medium text-dash-body">
                      {formatFor(image)} · {formatBytes(estimatedBytes(image))}
                    </dd>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <CalendarDays size={14} className="text-dash-faint" />
                    <dt className="w-20 text-dash-faint">Added</dt>
                    <dd className="font-medium text-dash-body">{image.addedLabel}</dd>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <ScanEye size={14} className="text-dash-faint" />
                    <dt className="w-20 text-dash-faint">Objects</dt>
                    <dd className="font-medium text-dash-body">
                      {detections.length} detected (mock)
                    </dd>
                  </div>
                </dl>
              </div>
            ) : null}

            {tab === 'objects' ? (
              <div className="mt-4 space-y-2.5">
                <p className="text-[10.5px] leading-5 text-dash-faint">
                  Detected objects and boxes are simulated locally for this prototype — no model is
                  running.
                </p>
                {detections.map((detection) => (
                  <div
                    key={detection.label}
                    className="rounded-xl border border-dash-line bg-dash-soft/50 px-3 py-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[12px] font-medium text-dash-body">{detection.label}</p>
                      <span className="vf-tabular text-[11px] font-semibold text-brand-700">
                        {Math.round(detection.confidence * 100)}%
                      </span>
                    </div>
                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-dash-line">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${detection.confidence * 100}%` }}
                        transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
                        className="h-full rounded-full bg-brand-500"
                      />
                    </div>
                    <p className="mt-2 text-[9.5px] text-dash-faint">
                      Box {detection.box.x},{detection.box.y} · {detection.box.width}×
                      {detection.box.height}
                    </p>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setShowBoxes((current) => !current)}
                  className="vf-btn vf-btn-secondary w-full"
                >
                  <ScanEye size={13} />
                  {showBoxes ? 'Hide' : 'Show'} boxes on image
                </button>
              </div>
            ) : null}

            {tab === 'metadata' ? (
              <div className="mt-4 space-y-2.5">
                <div className="flex items-center gap-2 rounded-lg border border-dash-line bg-dash-soft/50 px-2.5 py-2 text-[10px] text-dash-faint">
                  <Camera size={13} />
                  Simulated EXIF for the prototype
                </div>
                <dl className="space-y-2 text-[11.5px]">
                  {[
                    ['Camera', exif.camera],
                    ['Lens', exif.lens],
                    ['ISO', String(exif.iso)],
                    ['Aperture', exif.aperture],
                    ['Shutter', exif.shutter],
                    ['Focal length', exif.focal],
                    ['Captured', exif.taken],
                    ['Colour space', exif.colourSpace],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex items-center justify-between gap-3 border-b border-dash-line pb-2 last:border-none"
                    >
                      <dt className="text-dash-faint">{label}</dt>
                      <dd className="text-right font-medium text-dash-body">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null}

            <div className="mt-auto space-y-2 pt-6">
              {onToggleSelect ? (
                <button
                  type="button"
                  onClick={onToggleSelect}
                  className={cn(
                    'vf-btn w-full',
                    selected
                      ? 'border border-brand-300 bg-brand-50 text-brand-700'
                      : 'vf-btn-primary',
                  )}
                >
                  {selected ? <Check size={14} /> : <CheckCircle2 size={14} />}
                  {selected ? 'Selected' : 'Select image'}
                </button>
              ) : null}
              <button type="button" onClick={copyDetails} className="vf-btn vf-btn-secondary w-full">
                <Copy size={13} />
                Copy details
              </button>
              <p className="text-center text-[9.5px] text-dash-faint">
                Esc to close · ← → to browse · sample data only
              </p>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );

  return createPortal(content, document.body);
}
