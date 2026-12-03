'use client';

import React, { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { X, UploadCloud, FolderPlus, FolderOpen, Image as ImageIcon, Check } from 'lucide-react';
import { useWorkspace } from '@/components/workspace/WorkspaceContext';
import { isAcceptedImage, formatBytes, type DashImage } from '@/lib/dashboard';

export function CreateWorkspaceModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { createWorkspace } = useWorkspace();

  const [mode, setMode] = useState<'empty' | 'upload'>('empty');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const accepted: File[] = [];
    Array.from(files).forEach((file) => {
      if (isAcceptedImage(file) && file.size < 15 * 1024 * 1024) {
        accepted.push(file);
      }
    });
    setSelectedFiles((prev) => [...prev, ...accepted]);
    const urls = accepted.map((f) => URL.createObjectURL(f));
    setPreviewUrls((prev) => [...prev, ...urls]);
  };

  const handleCreate = () => {
    const trimmed = name.trim();
    if (!trimmed) return;

    setIsSubmitting(true);

    const initialImages: DashImage[] = selectedFiles.map((file, idx) => ({
      id: `upload-${Date.now()}-${idx}`,
      filename: file.name,
      description: `${file.name.replace(/\.[^/.]+$/, '')} (Uploaded)`,
      tags: ['upload', 'local', 'asset'],
      collection: 'product',
      width: 1600,
      height: 1200,
      addedAt: Date.now(),
      addedLabel: 'Just uploaded',
      source: 'upload',
      src: previewUrls[idx],
    }));

    const newWs = createWorkspace(
      trimmed,
      description,
      initialImages,
      initialImages[0]?.src
    );

    setIsSubmitting(false);
    onClose();
    router.push(`/workspace/${newWs.id}`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xl transition-all">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
          <div>
            <h2 className="text-[17px] font-bold text-zinc-900 tracking-tight">Create Workspace</h2>
            <p className="text-[12px] text-zinc-500 mt-0.5">
              Set up an independent image intelligence environment.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 transition"
          >
            <X size={18} />
          </button>
        </div>

        {/* Workspace Creation Mode Toggle */}
        <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-zinc-100 p-1">
          <button
            type="button"
            onClick={() => setMode('empty')}
            className={`flex items-center justify-center gap-2 rounded-lg py-2 text-[12.5px] font-medium transition ${
              mode === 'empty'
                ? 'bg-white text-zinc-900 shadow-xs font-semibold'
                : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            <FolderPlus size={14} />
            Empty Workspace
          </button>
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`flex items-center justify-center gap-2 rounded-lg py-2 text-[12.5px] font-medium transition ${
              mode === 'upload'
                ? 'bg-white text-zinc-900 shadow-xs font-semibold'
                : 'text-zinc-500 hover:text-zinc-900'
            }`}
          >
            <UploadCloud size={14} />
            Upload Images Now
          </button>
        </div>

        {/* Inputs */}
        <div className="mt-4 space-y-3.5">
          <div>
            <label className="block text-[11.5px] font-semibold uppercase tracking-wider text-zinc-500">
              Workspace Name
            </label>
            <input
              type="text"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Autumn Marketing Campaign"
              className="mt-1 h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3 text-[13px] text-zinc-900 outline-none transition focus:border-zinc-900 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-[11.5px] font-semibold uppercase tracking-wider text-zinc-500">
              Description (Optional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief purpose of this image collection…"
              className="mt-1 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 p-3 text-[13px] text-zinc-900 outline-none transition focus:border-zinc-900 focus:bg-white"
            />
          </div>

          {mode === 'upload' && (
            <div>
              <label className="block text-[11.5px] font-semibold uppercase tracking-wider text-zinc-500 mb-1">
                Upload Initial Images
              </label>
              <div className="rounded-2xl border-2 border-dashed border-zinc-200 p-6 text-center">
                <UploadCloud size={24} className="mx-auto text-zinc-400" />
                <p className="mt-2 text-[12.5px] font-medium text-zinc-700">
                  Select images or an entire folder
                </p>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  JPG, PNG, WEBP up to 15MB each
                </p>
                <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-zinc-800 transition"
                  >
                    <ImageIcon size={13} />
                    Upload Images
                  </button>
                  <button
                    type="button"
                    onClick={() => folderInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-[12px] font-semibold text-zinc-800 hover:bg-zinc-50 transition"
                  >
                    <FolderOpen size={13} />
                    Upload Folder
                  </button>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => {
                    handleFiles(e.target.files);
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
                    handleFiles(e.target.files);
                    e.target.value = '';
                  }}
                  className="hidden"
                />
              </div>

              {selectedFiles.length > 0 && (
                <div className="mt-3 flex items-center gap-2 overflow-x-auto py-1">
                  {selectedFiles.slice(0, 6).map((file, i) => (
                    <div
                      key={i}
                      className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={previewUrls[i]}
                        alt="preview"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ))}
                  {selectedFiles.length > 6 && (
                    <span className="text-[11px] text-zinc-400 font-medium pl-1">
                      +{selectedFiles.length - 6} more
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="mt-6 flex items-center justify-end gap-2 border-t border-zinc-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-zinc-200 px-4 py-2 text-[12.5px] font-medium text-zinc-700 hover:bg-zinc-50 transition"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!name.trim() || isSubmitting}
            onClick={handleCreate}
            className="flex items-center gap-1.5 rounded-xl bg-zinc-900 px-4 py-2 text-[12.5px] font-medium text-white hover:bg-zinc-800 disabled:opacity-40 transition"
          >
            <Check size={14} />
            Create & Open Workspace
          </button>
        </div>
      </div>
    </div>
  );
}
