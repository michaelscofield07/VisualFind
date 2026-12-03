'use client';

import React, { useState } from 'react';
import {
  Archive,
  Download,
  FolderOpen,
  CheckCircle2,
  Clock3,
  Layers,
  ArrowRight,
  Plus,
} from 'lucide-react';
import { useWorkspace } from '@/components/workspace/WorkspaceContext';
import { useDashboard } from '@/components/dashboard/DashboardProvider';
import { slugify } from '@/lib/dashboard';
import {
  createExport,
  exportDownloadUrl,
  pollExport,
  type ApiExportJob,
} from '@/lib/api';

type ExportScope = 'entire' | 'folder' | 'pipeline' | 'selection';

export default function WorkspaceExportPage({ params }: { params: { workspaceId: string } }) {
  const { activeWorkspace, workspaces, addWorkspaceExport } = useWorkspace();
  const { toast } = useDashboard();
  const currentWorkspace = activeWorkspace || workspaces.find((w) => w.id === params.workspaceId) || workspaces[0];

  const [scope, setScope] = useState<ExportScope>('entire');
  const [selectedFolderId, setSelectedFolderId] = useState<string>('all');
  const [actionType, setActionType] = useState<string>('full_archive');
  const [isExporting, setIsExporting] = useState(false);
  const [activeJob, setActiveJob] = useState<ApiExportJob | null>(null);
  const [historyJobs, setHistoryJobs] = useState<ApiExportJob[]>([]);

  const images = currentWorkspace?.images ?? [];
  const folders = currentWorkspace?.folders ?? [];

  const handleCreateZip = async () => {
    if (!currentWorkspace || currentWorkspace.id.startsWith('pending-')) return;
    const imageIds = images.map((img) => img.id);
    if (imageIds.length === 0) {
      toast({
        title: 'No images to export',
        description: 'Upload images to this workspace before creating a ZIP export.',
        tone: 'error',
      });
      return;
    }

    setIsExporting(true);
    setActiveJob(null);

    const exportType = scope === 'entire' ? 'workspace' : scope;

    try {
      const created = await createExport(currentWorkspace.id, exportType, imageIds);
      setActiveJob(created);

      const finalJob = await pollExport(created.id, (updated) => {
        setActiveJob(updated);
      });
      setActiveJob(finalJob);

      if (finalJob.status === 'completed') {
        setHistoryJobs((prev) => [finalJob, ...prev]);
        addWorkspaceExport(currentWorkspace.id, {
          filename: `visualfind_${finalJob.export_type}_${finalJob.id.slice(0, 8)}.zip`,
          source:
            scope === 'entire'
              ? 'Entire Workspace'
              : scope === 'folder'
                ? `Folder: ${folders.find((f) => f.id === selectedFolderId)?.name || 'Folder'}`
                : 'Pipeline Results',
          imageCount: finalJob.image_ids.length,
          format: 'zip',
          status: 'completed',
        });

        toast({
          title: 'ZIP Export Ready',
          description: `Packaged ${finalJob.image_ids.length} images. Click Download ZIP to save.`,
          tone: 'success',
        });
      } else {
        toast({
          title: 'ZIP Export Failed',
          description: finalJob.error_message || 'Export job failed on the server.',
          tone: 'error',
        });
      }
    } catch (error) {
      toast({
        title: 'Export failed',
        description: error instanceof Error ? error.message : 'Unexpected error',
        tone: 'error',
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Page Header */}
      <div className="border-b border-zinc-200/80 pb-4">
        <div className="flex items-center gap-2 text-zinc-900">
          <Archive size={22} className="text-zinc-900" />
          <h1 className="text-[24px] font-bold tracking-tight">Export Media & Archives</h1>
        </div>
        <p className="mt-1 text-[13px] text-zinc-500">
          Download structured ZIP packages of your entire workspace, specific folders, search results, or pipeline outputs following standard automated naming conventions.
        </p>
      </div>

      {/* Export Configuration Card */}
      <section className="rounded-2xl border border-zinc-200/80 bg-white p-6 shadow-xs space-y-5">
        <h2 className="text-[15px] font-bold text-zinc-900">Create New ZIP Export</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          {/* Scope Selector */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              Export Scope
            </label>
            <select
              value={scope}
              onChange={(e) => setScope(e.target.value as ExportScope)}
              className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3 text-[13px] text-zinc-900 outline-none focus:border-zinc-900 focus:bg-white"
            >
              <option value="entire">Entire Workspace ({images.length} images)</option>
              <option value="folder">Selected Folder</option>
              <option value="pipeline">Custom Pipeline Results</option>
            </select>
          </div>

          {/* Action Naming Suffix */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              Action / Pipeline Suffix
            </label>
            <select
              value={actionType}
              onChange={(e) => setActionType(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3 text-[13px] text-zinc-900 outline-none focus:border-zinc-900 focus:bg-white"
            >
              <option value="full_archive">full_archive</option>
              <option value="blur_filter">blur_filter</option>
              <option value="duplicate_removal">duplicate_removal</option>
              <option value="visual_search">visual_search</option>
              <option value="red_apparel">red_apparel</option>
              <option value="approved_selects">approved_selects</option>
            </select>
          </div>
        </div>

        {scope === 'folder' && (
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              Select Folder
            </label>
            <select
              value={selectedFolderId}
              onChange={(e) => setSelectedFolderId(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3 text-[13px] text-zinc-900 outline-none focus:border-zinc-900 focus:bg-white"
            >
              <option value="all">All Folders</option>
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Naming Preview */}
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5 text-[12.5px] text-zinc-600">
          <span className="font-semibold text-zinc-800">Generated Archive Name: </span>
          <code className="rounded bg-white px-2 py-0.5 font-mono text-[11.5px] text-zinc-900 border border-zinc-200">
            {selectedFolderId === 'all'
              ? slugify(currentWorkspace?.name || 'workspace')
              : slugify(folders.find((f) => f.id === selectedFolderId)?.name || 'folder')}
            _{actionType}.zip
          </code>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={isExporting}
            onClick={handleCreateZip}
            className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-[13px] font-semibold text-white shadow-xs hover:bg-zinc-800 disabled:opacity-40 transition"
          >
            {isExporting ? (
              <>
                <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                {activeJob ? `Exporting (${activeJob.status})…` : 'Starting Export…'}
              </>
            ) : (
              <>
                <Download size={14} />
                Generate & Download ZIP Archive
              </>
            )}
          </button>

          {activeJob && (
            <span
              data-testid="export-status-badge"
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[12px] font-semibold ${
                activeJob.status === 'completed'
                  ? 'bg-emerald-50 text-emerald-700'
                  : activeJob.status === 'failed'
                    ? 'bg-rose-50 text-rose-700'
                    : 'bg-amber-50 text-amber-700'
              }`}
            >
              {activeJob.status === 'completed' ? <CheckCircle2 size={13} /> : <Clock3 size={13} />}
              Status: {activeJob.status}
              {activeJob.error_message ? ` — ${activeJob.error_message}` : ''}
            </span>
          )}

          {activeJob?.status === 'completed' && (
            <a
              href={exportDownloadUrl(activeJob.id)}
              download={`visualfind_${activeJob.export_type}_${activeJob.id.slice(0, 8)}.zip`}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-900 bg-white px-4 py-2 text-[13px] font-semibold text-zinc-900 shadow-xs hover:bg-zinc-50 transition"
            >
              <Download size={14} />
              Download ZIP
            </a>
          )}
        </div>
      </section>

      {/* Export History */}
      <section className="space-y-4">
        <div className="border-b border-zinc-200/80 pb-3">
          <h2 className="text-[16px] font-bold text-zinc-900">Export History</h2>
          <p className="text-[11.5px] text-zinc-500">
            Previously generated archive packages for this workspace.
          </p>
        </div>

        {historyJobs.length > 0 ? (
          <div className="space-y-3">
            {historyJobs.map((exp) => (
              <div
                key={exp.id}
                className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-100 text-zinc-700">
                    <Archive size={17} />
                  </span>
                  <div>
                    <h4 className="text-[13.5px] font-semibold text-zinc-900">
                      visualfind_{exp.export_type}_{exp.id.slice(0, 8)}.zip
                    </h4>
                    <p className="text-[11.5px] text-zinc-500">
                      Source: {exp.export_type} · {exp.image_ids.length} images
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-700">
                    <CheckCircle2 size={11} /> Ready
                  </span>
                  <a
                    href={exportDownloadUrl(exp.id)}
                    download={`visualfind_${exp.export_type}_${exp.id.slice(0, 8)}.zip`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-[12px] font-medium text-zinc-700 hover:bg-zinc-50 shadow-2xs transition"
                  >
                    <Download size={12} />
                    Download
                  </a>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-zinc-200 bg-white p-8 text-center text-[12.5px] text-zinc-400">
            No archives generated yet. Configure and generate your first ZIP above.
          </div>
        )}
      </section>
    </div>
  );
}
