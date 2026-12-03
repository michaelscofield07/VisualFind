'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  FileImage,
  HardDrive,
  ImagePlus,
  Loader2,
  RotateCcw,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import { useDashboard } from '@/components/dashboard/DashboardProvider';
import { DemoMenu, PageHeader, cn } from '@/components/dashboard/ui';
import {
  ACCEPTED_TYPES,
  MAX_UPLOAD_BYTES,
  MAX_UPLOAD_FILES,
  formatBytes,
  isAcceptedImage,
  type DashImage,
} from '@/lib/dashboard';

type UploadStatus = 'ready' | 'uploading' | 'success' | 'error';

type UploadItem = {
  id: string;
  file: File;
  url: string;
  name: string;
  size: number;
  status: UploadStatus;
  progress: number;
  error?: string;
};

export default function UploadPage() {
  const { addImages, toast, preferences } = useDashboard();
  const [items, setItems] = useState<UploadItem[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [forceFail, setForceFail] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const failIdRef = useRef<string | null>(null);
  const addedIdsRef = useRef<Set<string>>(new Set());
  const itemsRef = useRef<UploadItem[]>(items);
  itemsRef.current = items;

  const readyItems = items.filter((item) => item.status === 'ready');
  const uploadingCount = items.filter((item) => item.status === 'uploading').length;
  const successCount = items.filter((item) => item.status === 'success').length;
  const errorCount = items.filter((item) => item.status === 'error').length;
  const activeCount = uploadingCount + successCount + errorCount;
  const overallProgress = items.length
    ? Math.round(
        items.reduce(
          (total, item) => total + (item.status === 'success' ? 100 : item.progress),
          0,
        ) / items.length,
      )
    : 0;
  const complete = activeCount > 0 && !isUploading && uploadingCount === 0;

  const addFiles = (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (!files.length) return;

    const remaining = MAX_UPLOAD_FILES - items.length;
    if (remaining <= 0) {
      setNotice(`You can select up to ${MAX_UPLOAD_FILES} images at once.`);
      return;
    }

    const accepted: UploadItem[] = [];
    const problems: string[] = [];

    files.slice(0, remaining).forEach((file) => {
      if (!isAcceptedImage(file)) {
        problems.push(`“${file.name}” is not a supported image type.`);
        return;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        problems.push(`“${file.name}” is ${formatBytes(file.size)} — the limit is 8 MB.`);
        return;
      }
      accepted.push({
        id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 8)}`,
        file,
        url: URL.createObjectURL(file),
        name: file.name,
        size: file.size,
        status: 'ready',
        progress: 0,
      });
    });

    if (files.length > remaining) {
      problems.push(`Only ${remaining} more image${remaining === 1 ? '' : 's'} could be added to this batch.`);
    }

    if (accepted.length) {
      setItems((current) => [...current, ...accepted]);
      setNotice(problems.length ? problems.slice(0, 2).join(' ') : null);
      toast({
        title: `${accepted.length} image${accepted.length === 1 ? '' : 's'} ready to upload`,
        description: 'Nothing leaves your browser in this prototype.',
        tone: 'info',
      });
    } else if (problems.length) {
      setNotice(problems.slice(0, 2).join(' '));
      toast({ title: 'Those files could not be added', description: problems[0], tone: 'error' });
    }
  };

  const removeItem = (id: string) => {
    if (isUploading) return;
    setItems((current) => {
      const target = current.find((item) => item.id === id);
      if (target && !addedIdsRef.current.has(target.id)) {
        URL.revokeObjectURL(target.url);
      }
      return current.filter((item) => item.id !== id);
    });
  };

  const clearAll = () => {
    if (isUploading) return;
    items.forEach((item) => {
      if (!addedIdsRef.current.has(item.id)) {
        URL.revokeObjectURL(item.url);
      }
    });
    setItems([]);
    setNotice(null);
  };

  const beginUpload = (ids?: string[], allowDemoFailure = true) => {
    if (isUploading) return;
    const targets = ids
      ? items.filter((item) => ids.includes(item.id))
      : items.filter((item) => item.status === 'ready');
    if (!targets.length) return;

    failIdRef.current = forceFail && allowDemoFailure ? targets[0].id : null;
    setIsUploading(true);
    setNotice(null);
    setItems((current) =>
      current.map((item) =>
        targets.some((target) => target.id === item.id)
          ? { ...item, status: 'uploading', progress: 4, error: undefined }
          : item,
      ),
    );
  };

  const retryItem = (id: string) => {
    beginUpload([id], false);
  };

  const retryAll = () => {
    const ids = items.filter((item) => item.status === 'error').map((item) => item.id);
    beginUpload(ids, false);
  };

  useEffect(() => {
    if (!isUploading) return;

    const interval = setInterval(() => {
      setItems((current) =>
        current.map((item) => {
          if (item.status !== 'uploading') return item;
          const next = Math.min(100, item.progress + 5 + Math.random() * 13);

          if (forceFail && failIdRef.current === item.id && next > 52) {
            return {
              ...item,
              status: 'error' as const,
              progress: 58,
              error: 'Upload failed. The connection was interrupted.',
            };
          }

          if (next >= 100) {
            return { ...item, status: 'success' as const, progress: 100 };
          }
          return { ...item, progress: next };
        }),
      );
    }, 260);

    return () => clearInterval(interval);
  }, [isUploading, forceFail]);

  useEffect(() => {
    if (!isUploading) return;
    if (items.some((item) => item.status === 'uploading')) return;

    setIsUploading(false);

    const fresh = items.filter(
      (item) => item.status === 'success' && !addedIdsRef.current.has(item.id),
    );

    if (fresh.length) {
      fresh.forEach((item) => addedIdsRef.current.add(item.id));
      const incoming: DashImage[] = fresh.map((item) => ({
        id: item.id,
        filename: item.name,
        description: `Uploaded image · ${formatBytes(item.size)}`,
        tags: preferences.autoTags ? ['upload', 'local', 'workspace', 'new'] : ['upload'],
        collection: 'workspace',
        width: 1600,
        height: 1200,
        addedAt: Date.now(),
        addedLabel: 'Just now',
        source: 'upload',
        src: item.url,
      }));
      addImages(incoming);
      toast({
        title: `${fresh.length} image${fresh.length === 1 ? '' : 's'} uploaded`,
        description: 'Added to your sample library for this session.',
        tone: 'success',
      });
    }

    const failed = items.filter((item) => item.status === 'error');
    if (failed.length) {
      toast({
        title: `${failed.length} image${failed.length === 1 ? '' : 's'} failed`,
        description: 'Use Retry to run the mock upload again.',
        tone: 'error',
      });
    }
  }, [items, isUploading, addImages, toast]);

  useEffect(() => {
    return () => {
      itemsRef.current.forEach((item) => {
        if (!addedIdsRef.current.has(item.id)) {
          URL.revokeObjectURL(item.url);
        }
      });
    };
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Upload images"
        description="Add images to your workspace. Files stay in this browser — this prototype has no backend upload."
      >
        <DemoMenu
          options={[
            {
              label: 'Fail the next batch',
              description: 'One file will show the upload error state.',
              active: forceFail,
              onSelect: () => setForceFail((current) => !current),
            },
            {
              label: 'Clear selected files',
              description: 'Reset the uploader and start again.',
              onSelect: clearAll,
            },
          ]}
        />
        <button
          type="button"
          onClick={() => beginUpload()}
          disabled={!readyItems.length || isUploading}
          className={cn(
            'inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-[12.5px] font-medium text-white shadow-[0_6px_16px_-8px_rgba(79,70,229,0.9)] transition-colors',
            readyItems.length && !isUploading
              ? 'bg-brand-600 hover:bg-brand-700'
              : 'cursor-not-allowed bg-brand-300',
          )}
        >
          <UploadCloud size={14} />
          {isUploading
            ? 'Uploading…'
            : readyItems.length
              ? `Upload ${readyItems.length} image${readyItems.length === 1 ? '' : 's'}`
              : 'Upload images'}
        </button>
      </PageHeader>

      {notice ? (
        <div className="vf-fade flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-[12.5px] text-rose-700">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <p className="flex-1 leading-5">{notice}</p>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss message"
            className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-rose-500 transition-colors hover:bg-rose-100"
          >
            <X size={13} />
          </button>
        </div>
      ) : null}

      <section
        onDragEnter={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(event) => {
          if (event.currentTarget.contains(event.relatedTarget as Node)) return;
          setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          addFiles(event.dataTransfer.files);
        }}
        className={cn(
          'vf-rise relative flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-12 text-center transition-all duration-200 sm:py-14',
          dragging
            ? 'border-brand-400 bg-brand-50 ring-4 ring-brand-100'
            : 'border-dash-line bg-dash-surface hover:border-brand-300 hover:bg-brand-50/30',
        )}
      >
        <span
          className={cn(
            'flex h-14 w-14 items-center justify-center rounded-2xl text-brand-600 ring-1 ring-inset transition-colors',
            dragging
              ? 'bg-brand-100 ring-brand-200'
              : 'bg-brand-50 ring-brand-100',
          )}
        >
          <ImagePlus size={24} strokeWidth={1.7} />
        </span>
        <h2 className="mt-4 text-[16px] font-semibold text-dash-ink">
          {dragging ? 'Drop your images here' : 'Drag and drop images here'}
        </h2>
        <p className="mt-1.5 max-w-md text-[12.5px] leading-5 text-dash-muted">
          Or browse your device to choose one or more images. Selected files appear below with a
          preview before the mock upload starts.
        </p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-brand-600 px-4 text-[12.5px] font-medium text-white shadow-[0_8px_20px_-10px_rgba(79,70,229,0.9)] transition-colors hover:bg-brand-700"
        >
          <FileImage size={15} />
          Browse files
        </button>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(',')}
          multiple
          className="sr-only"
          onChange={(event) => {
            if (event.target.files) addFiles(event.target.files);
            event.target.value = '';
          }}
        />

        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-dash-faint">
          <span className="inline-flex items-center gap-1.5">
            <FileImage size={12} />
            JPG, PNG, WEBP, GIF, AVIF
          </span>
          <span className="inline-flex items-center gap-1.5">
            <HardDrive size={12} />
            Up to 8 MB each
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ImagePlus size={12} />
            Up to 20 files per batch
          </span>
        </div>
      </section>

      {items.length ? (
        <section className="vf-rise space-y-4">
          <div className="rounded-2xl border border-dash-line bg-dash-surface p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-[14px] font-semibold text-dash-ink">
                  Selected files
                  <span className="ml-2 rounded-full bg-dash-soft px-2 py-0.5 text-[10.5px] font-medium text-dash-muted">
                    {items.length}
                  </span>
                </h2>
                <p className="mt-0.5 text-[11.5px] text-dash-muted">
                  {isUploading
                    ? `Uploading ${uploadingCount} of ${activeCount || items.length} · ${overallProgress}%`
                    : successCount && !errorCount && !readyItems.length
                      ? `${successCount} uploaded to your library`
                      : `${readyItems.length} ready · ${formatBytes(
                          items.reduce((total, item) => total + item.size, 0),
                        )} total`}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  disabled={isUploading}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-dash-line px-2.5 text-[11.5px] font-medium text-dash-body transition-colors hover:border-brand-300 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ImagePlus size={13} />
                  Add more
                </button>
                <button
                  type="button"
                  onClick={clearAll}
                  disabled={isUploading}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-dash-line px-2.5 text-[11.5px] font-medium text-dash-muted transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 size={13} />
                  Clear
                </button>
              </div>
            </div>

            {isUploading ? (
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-dash-soft">
                <div
                  className="h-full rounded-full bg-brand-500 transition-[width] duration-300 ease-out"
                  style={{ width: `${overallProgress}%` }}
                />
              </div>
            ) : null}

            {complete && !errorCount ? (
              <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-[12px] text-emerald-700">
                <CheckCircle2 size={15} className="shrink-0" />
                <span className="flex-1">
                  Upload complete — {successCount} image{successCount === 1 ? '' : 's'} added to your
                  sample library.
                </span>
                <Link
                  href="/dashboard/images"
                  className="inline-flex items-center gap-1 font-medium text-emerald-800 hover:underline"
                >
                  View images
                  <ArrowRight size={12} />
                </Link>
              </div>
            ) : null}

            {complete && errorCount ? (
              <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-[12px] text-rose-700">
                <AlertCircle size={15} className="shrink-0" />
                <span className="flex-1">
                  {errorCount} image{errorCount === 1 ? '' : 's'} failed to upload. Retry the failed
                  item{errorCount === 1 ? '' : 's'} below.
                </span>
                <button
                  type="button"
                  onClick={retryAll}
                  className="inline-flex items-center gap-1 font-medium text-rose-800 hover:underline"
                >
                  <RotateCcw size={12} />
                  Retry all
                </button>
              </div>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-4">
            {items.map((item) => (
              <article
                key={item.id}
                className={cn(
                  'group overflow-hidden rounded-xl border bg-dash-surface transition-colors',
                  item.status === 'error'
                    ? 'border-rose-200'
                    : item.status === 'success'
                      ? 'border-emerald-200'
                      : 'border-dash-line',
                )}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-dash-soft">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.url}
                    alt={item.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />

                  {item.status === 'uploading' ? (
                    <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0b1020]/45 backdrop-blur-[1px]">
                      <Loader2 size={20} className="animate-spin text-white" />
                      <span className="text-[11px] font-medium text-white">
                        {Math.round(item.progress)}%
                      </span>
                    </span>
                  ) : null}

                  {item.status === 'success' ? (
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[9.5px] font-semibold text-white">
                      <CheckCircle2 size={10} />
                      Uploaded
                    </span>
                  ) : null}

                  {item.status === 'error' ? (
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-rose-600 px-2 py-0.5 text-[9.5px] font-semibold text-white">
                      <AlertCircle size={10} />
                      Failed
                    </span>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    disabled={isUploading}
                    aria-label={`Remove ${item.name}`}
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-dash-surface/90 text-dash-body shadow-sm backdrop-blur transition-colors hover:bg-dash-surface hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <X size={13} />
                  </button>

                  {item.status === 'uploading' ? (
                    <span className="absolute inset-x-0 bottom-0 h-1 bg-black/20">
                      <span
                        className="block h-full bg-brand-400 transition-[width] duration-200 ease-out"
                        style={{ width: `${item.progress}%` }}
                      />
                    </span>
                  ) : null}
                </div>

                <div className="p-3">
                  <p className="truncate text-[12px] font-medium text-dash-ink" title={item.name}>
                    {item.name}
                  </p>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <p className="text-[10.5px] text-dash-faint">{formatBytes(item.size)}</p>
                    {item.status === 'ready' ? (
                      <span className="text-[9.5px] font-medium uppercase tracking-wide text-dash-faint">
                        Ready
                      </span>
                    ) : null}
                    {item.status === 'uploading' ? (
                      <span className="text-[9.5px] font-medium text-brand-600">Uploading</span>
                    ) : null}
                    {item.status === 'success' ? (
                      <span className="inline-flex items-center gap-0.5 text-[9.5px] font-medium text-emerald-600">
                        <CheckCircle2 size={10} />
                        Done
                      </span>
                    ) : null}
                  </div>
                  {item.status === 'error' ? (
                    <div className="mt-2 rounded-lg bg-rose-50 px-2 py-1.5">
                      <p className="text-[10.5px] leading-4 text-rose-600">
                        {item.error ?? 'Upload failed.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => retryItem(item.id)}
                        className="mt-1 inline-flex items-center gap-1 text-[10.5px] font-semibold text-rose-700 hover:underline"
                      >
                        <RotateCcw size={10} />
                        Retry
                      </button>
                    </div>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : (
        <div className="rounded-2xl border border-dash-line bg-dash-surface/60 px-5 py-5">
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-dash-soft text-dash-muted">
              <UploadCloud size={15} />
            </span>
            <div>
              <p className="text-[12.5px] font-medium text-dash-body">No files selected yet</p>
              <p className="mt-0.5 text-[11.5px] leading-5 text-dash-muted">
                Drop images above or use Browse files. This is a frontend-only simulation — no file
                is sent to a server.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
