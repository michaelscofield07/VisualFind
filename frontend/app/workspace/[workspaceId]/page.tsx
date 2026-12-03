'use client';

import React, { useState, useMemo, useRef } from 'react';
import {
  FolderOpen,
  Plus,
  Search,
  UploadCloud,
  CheckSquare,
  Square,
  X,
  Archive,
  Trash2,
  Eye,
  SlidersHorizontal,
  FolderPlus,
  Check,
  Image as ImageIcon,
} from 'lucide-react';
import { useWorkspace } from '@/components/workspace/WorkspaceContext';
import { useDashboard } from '@/components/dashboard/DashboardProvider';
import { ImageCard } from '@/components/dashboard/ImageCard';
import { ImagePreviewModal } from '@/components/dashboard/ImagePreviewModal';
import { ViewToggle, SortMenu, type ViewMode } from '@/components/dashboard/ui';
import { sortDashImages, formatBytes, estimatedBytes, slugify, type DashImage, type SortKey } from '@/lib/dashboard';
import { uploadImage, pollJob, JOB_STATUS_LABEL, createExport, pollExport, exportDownloadUrl } from '@/lib/api';

export default function WorkspaceLibraryPage({ params }: { params: { workspaceId: string } }) {
  const {
    activeWorkspace,
    workspaces,
    createFolder,
    addImagesToWorkspace,
    removeWorkspaceImages,
    addWorkspaceExport,
    updateWorkspaceImage,
  } = useWorkspace();
  const { toast } = useDashboard();

  const currentWorkspace = activeWorkspace || workspaces.find((w) => w.id === params.workspaceId) || workspaces[0];

  const [activeFolderId, setActiveFolderId] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('recent');
  const [view, setView] = useState<ViewMode>('grid');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [previewImage, setPreviewImage] = useState<DashImage | null>(null);

  // New folder modal
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  // Upload dropzone modal
  const [uploadOpen, setUploadOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const images = currentWorkspace?.images ?? [];
  const folders = currentWorkspace?.folders ?? [];

  const filteredImages = useMemo(() => {
    let list = images;
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (img) =>
          img.filename.toLowerCase().includes(q) ||
          img.description.toLowerCase().includes(q) ||
          img.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return sortDashImages(list, sort);
  }, [images, query, sort]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredImages.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredImages.map((i) => i.id));
    }
  };

  const handleCreateFolder = () => {
    if (!newFolderName.trim() || !currentWorkspace) return;
    createFolder(currentWorkspace.id, newFolderName.trim());
    toast({ title: 'Folder created', description: newFolderName.trim(), tone: 'success' });
    setNewFolderName('');
    setNewFolderOpen(false);
  };

  /** Uploads each file to the API, then polls its processing job. */
  const trackAnalysis = async (workspaceId: string, imageId: string, filename: string) => {
    try {
      const job = await pollJob(imageId, (status) => {
        updateWorkspaceImage(workspaceId, imageId, { addedLabel: JOB_STATUS_LABEL[status] });
      });

      if (job?.status === 'completed') {
        toast({
          title: 'Analysis complete',
          description: `${filename} indexed (YOLO objects + CLIP embedding).`,
          tone: 'success',
        });
      } else {
        updateWorkspaceImage(workspaceId, imageId, { addedLabel: JOB_STATUS_LABEL.failed });
        toast({
          title: 'Analysis failed',
          description: job?.error_message || `${filename} did not produce a completed job.`,
          tone: 'error',
        });
      }
    } catch (error) {
      updateWorkspaceImage(workspaceId, imageId, { addedLabel: JOB_STATUS_LABEL.failed });
      toast({
        title: 'Analysis failed',
        description: error instanceof Error ? error.message : 'Unexpected error',
        tone: 'error',
      });
    }
  };

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || !files.length || !currentWorkspace) return;

    const workspaceId = currentWorkspace.id;
    if (workspaceId.startsWith('pending-')) {
      toast({
        title: 'Workspace is still being created',
        description: 'Try the upload again in a moment.',
        tone: 'info',
      });
      return;
    }

    const selected = Array.from(files).filter(
      (file) => file.type.startsWith('image/') || /\.(jpe?g|png|webp)$/i.test(file.name)
    );
    if (!selected.length) {
      toast({
        title: 'No supported images found',
        description: 'Select JPG, PNG, or WEBP images.',
        tone: 'info',
      });
      return;
    }

    setUploadOpen(false);
    toast({
      title: `Uploading ${selected.length} image${selected.length === 1 ? '' : 's'}…`,
      description: 'Sending to the VisualFind API',
      tone: 'info',
    });

    for (const file of selected) {
      try {
        const uploaded = await uploadImage(workspaceId, file);
        const newImage: DashImage = {
          id: uploaded.id,
          filename: uploaded.filename,
          description: uploaded.filename.replace(/\.[^/.]+$/, ''),
          tags: ['upload', 'workspace'],
          collection: 'product',
          width: uploaded.width,
          height: uploaded.height,
          addedAt: Date.parse(uploaded.created_at) || Date.now(),
          addedLabel: JOB_STATUS_LABEL.pending,
          source: 'upload',
          src: URL.createObjectURL(file),
        };

        addImagesToWorkspace(workspaceId, [newImage]);
        toast({
          title: 'Upload complete',
          description: `${uploaded.filename} · ${uploaded.width}×${uploaded.height} ${uploaded.format}`,
          tone: 'success',
        });

        void trackAnalysis(workspaceId, uploaded.id, uploaded.filename);
      } catch (error) {
        toast({
          title: `Upload failed: ${file.name}`,
          description: error instanceof Error ? error.message : 'Unexpected error',
          tone: 'error',
        });
      }
    }
  };

  const handleExportSelectedZip = async () => {
    if (!selectedIds.length || !currentWorkspace || currentWorkspace.id.startsWith('pending-')) return;
    const zipName = `${slugify(currentWorkspace.name)}_selection_${selectedIds.length}_images.zip`;
    try {
      toast({ title: 'Creating ZIP export…', description: `Packaging ${selectedIds.length} image(s)`, tone: 'info' });
      const created = await createExport(currentWorkspace.id, 'selection', selectedIds);
      const job = await pollExport(created.id);
      if (job.status !== 'completed') {
        throw new Error(job.error_message || 'Export job failed');
      }

      addWorkspaceExport(currentWorkspace.id, {
        filename: zipName,
        source: 'Library Selection',
        imageCount: selectedIds.length,
        format: 'zip',
        status: 'completed',
      });

      const a = document.createElement('a');
      a.href = exportDownloadUrl(job.id);
      a.download = zipName;
      document.body.appendChild(a);
      a.click();
      a.remove();

      toast({ title: 'ZIP Export Ready', description: `Downloading ${zipName}`, tone: 'success' });
      setSelectedIds([]);
    } catch (error) {
      toast({
        title: 'ZIP export failed',
        description: error instanceof Error ? error.message : 'Unexpected error',
        tone: 'error',
      });
    }
  };

  const handleDeleteSelected = () => {
    if (!selectedIds.length || !currentWorkspace) return;
    removeWorkspaceImages(currentWorkspace.id, selectedIds);
    toast({
      title: `${selectedIds.length} image(s) removed from workspace`,
      tone: 'info',
    });
    setSelectedIds([]);
  };

  return (
    <div className="space-y-6">
      {/* Folder Navigation Tabs & Upload */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-200/80 pb-4">
        {/* Folders */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveFolderId('all')}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12.5px] font-medium transition ${
              activeFolderId === 'all'
                ? 'bg-zinc-900 text-white shadow-xs font-semibold'
                : 'bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'
            }`}
          >
            <FolderOpen size={13} />
            All Images
            <span className="text-[10.5px] opacity-70">({images.length})</span>
          </button>

          {folders.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setActiveFolderId(f.id)}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12.5px] font-medium transition ${
                activeFolderId === f.id
                  ? 'bg-zinc-900 text-white shadow-xs font-semibold'
                  : 'bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'
              }`}
            >
              <FolderOpen size={13} />
              {f.name}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setNewFolderOpen(true)}
            className="flex items-center gap-1 rounded-xl border border-dashed border-zinc-300 bg-transparent px-2.5 py-1.5 text-[11.5px] font-medium text-zinc-500 hover:border-zinc-500 hover:text-zinc-800 transition"
          >
            <Plus size={13} />
            New Folder
          </button>
        </div>

        {/* Upload Button */}
        <button
          type="button"
          onClick={() => setUploadOpen(true)}
          className="inline-flex items-center gap-1.5 self-start rounded-xl bg-zinc-900 px-3.5 py-1.5 text-[12.5px] font-medium text-white shadow-xs hover:bg-zinc-800 transition"
        >
          <UploadCloud size={14} />
          Upload to Workspace
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by filename, description, tag…"
            className="h-9 w-full rounded-xl border border-zinc-200 bg-white pl-9 pr-8 text-[12.5px] text-zinc-900 outline-none transition focus:border-zinc-800"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
            >
              <X size={13} />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {filteredImages.length > 0 && (
            <button
              type="button"
              onClick={toggleSelectAll}
              className="flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-[12px] font-medium text-zinc-600 hover:bg-zinc-50 transition"
            >
              {selectedIds.length === filteredImages.length ? (
                <>
                  <CheckSquare size={13} className="text-zinc-900" />
                  Deselect all
                </>
              ) : (
                <>
                  <Square size={13} className="text-zinc-400" />
                  Select all
                </>
              )}
            </button>
          )}

          <SortMenu value={sort} onChange={setSort} />
          <ViewToggle value={view} onChange={setView} />
        </div>
      </div>

      {/* Gallery View */}
      {filteredImages.length > 0 ? (
        <div
          className={
            view === 'grid'
              ? 'grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5'
              : 'space-y-2.5'
          }
        >
          {filteredImages.map((img) => (
            <ImageCard
              key={img.id}
              image={img}
              view={view}
              selected={selectedIds.includes(img.id)}
              onSelect={() => toggleSelect(img.id)}
              onOpen={() => setPreviewImage(img)}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border-2 border-dashed border-zinc-200 bg-white/50 p-12 text-center">
          <FolderOpen size={32} className="mx-auto text-zinc-300" />
          <h3 className="mt-3 text-[15px] font-semibold text-zinc-800">No images found</h3>
          <p className="mt-1 text-[12.5px] text-zinc-400">
            {query ? 'No images match the current query.' : 'Upload photos to start analyzing this workspace.'}
          </p>
          <button
            type="button"
            onClick={() => setUploadOpen(true)}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-[12.5px] font-medium text-white shadow-xs hover:bg-zinc-800 transition"
          >
            <UploadCloud size={14} />
            Upload images
          </button>
        </div>
      )}

      {/* Floating Multi-Select Action Bar */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-zinc-200 bg-white/95 px-4 py-2.5 shadow-xl backdrop-blur-md">
          <span className="text-[12px] font-semibold text-zinc-900">
            {selectedIds.length} image(s) selected
          </span>
          <button
            type="button"
            onClick={handleExportSelectedZip}
            className="flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3 py-1.5 text-[11.5px] font-medium text-white shadow-xs hover:bg-zinc-800 transition"
          >
            <Archive size={13} />
            Download ZIP
          </button>
          <button
            type="button"
            onClick={handleDeleteSelected}
            className="flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-[11.5px] font-medium text-rose-700 hover:bg-rose-100 transition"
          >
            <Trash2 size={13} />
            Remove
          </button>
          <button
            type="button"
            onClick={() => setSelectedIds([])}
            className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 transition"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Upload Modal */}
      {uploadOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setUploadOpen(false)} />
          <div className="relative w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <h3 className="text-[15px] font-bold text-zinc-900">Upload to Workspace</h3>
              <button
                type="button"
                onClick={() => setUploadOpen(false)}
                className="text-zinc-400 hover:text-zinc-700"
              >
                <X size={16} />
              </button>
            </div>
            <div className="mt-4 rounded-2xl border-2 border-dashed border-zinc-200 p-7 text-center">
              <UploadCloud size={28} className="mx-auto text-zinc-400" />
              <p className="mt-2 text-[13px] font-semibold text-zinc-800">
                Choose images or a folder to upload
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-400">JPG, PNG, WEBP up to 15MB each</p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3.5 py-2 text-[12px] font-semibold text-white hover:bg-zinc-800 transition"
                >
                  <ImageIcon size={14} />
                  Upload Images
                </button>
                <button
                  type="button"
                  onClick={() => folderInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-[12px] font-semibold text-zinc-800 hover:bg-zinc-50 transition"
                >
                  <FolderOpen size={14} />
                  Upload Folder
                </button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*"
                onChange={(e) => {
                  handleUploadFiles(e.target.files);
                  e.target.value = '';
                }}
                className="hidden"
              />
              <input
                ref={folderInputRef}
                type="file"
                multiple
                accept="image/*"
                {...({ webkitdirectory: '', directory: '' } as React.InputHTMLAttributes<HTMLInputElement>)}
                onChange={(e) => {
                  handleUploadFiles(e.target.files);
                  e.target.value = '';
                }}
                className="hidden"
              />
            </div>
          </div>
        </div>
      )}

      {/* New Folder Modal */}
      {newFolderOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setNewFolderOpen(false)} />
          <div className="relative w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xl">
            <h3 className="text-[14px] font-bold text-zinc-900">Create New Folder</h3>
            <input
              type="text"
              autoFocus
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Folder name (e.g. Social Edits)"
              className="mt-3 h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3 text-[13px] text-zinc-900 outline-none focus:border-zinc-900 focus:bg-white"
            />
            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewFolderOpen(false)}
                className="rounded-xl border border-zinc-200 px-3 py-1.5 text-[12px] font-medium text-zinc-600 hover:bg-zinc-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleCreateFolder}
                className="rounded-xl bg-zinc-900 px-3 py-1.5 text-[12px] font-medium text-white hover:bg-zinc-800"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Detail Preview Modal */}
      <ImagePreviewModal image={previewImage} onClose={() => setPreviewImage(null)} />
    </div>
  );
}
