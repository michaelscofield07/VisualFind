'use client';

import React, { useState, useMemo } from 'react';
import {
  Workflow,
  Sparkles,
  ArrowRight,
  Play,
  RotateCcw,
  CheckCircle2,
  Sliders,
  Plus,
  Trash2,
  Archive,
  Layers,
  Palette,
  ShieldAlert,
  Copy,
  History,
  Info,
} from 'lucide-react';
import { useWorkspace } from '@/components/workspace/WorkspaceContext';
import { useDashboard } from '@/components/dashboard/DashboardProvider';
import { DashboardImage } from '@/components/dashboard/DashboardImage';
import { ImagePreviewModal } from '@/components/dashboard/ImagePreviewModal';
import { slugify, type DashImage } from '@/lib/dashboard';
import {
  createExport,
  exportDownloadUrl,
  imageFileUrl,
  interpretPipeline,
  JOB_STATUS_LABEL,
  pollExport,
  runPipeline,
  savePipeline,
  type ApiImage,
  type ApiPipelineStep,
} from '@/lib/api';

type UiPipelineStep = {
  id: string;
  apiStep: ApiPipelineStep;
  name: string;
  description: string;
};

function formatStepTitle(step: ApiPipelineStep, index: number): string {
  if (step.type === 'filter_object') {
    return `Step ${index + 1}: filter_object [${(step.object_classes || []).join(', ')}]`;
  }
  if (step.type === 'filter_quality' && step.quality_filter) {
    const parts: string[] = [];
    if (step.quality_filter.min_blur_score != null) parts.push(`min_blur >= ${step.quality_filter.min_blur_score}`);
    if (step.quality_filter.max_blur_score != null) parts.push(`max_blur <= ${step.quality_filter.max_blur_score}`);
    if (step.quality_filter.min_brightness != null) parts.push(`min_bright >= ${step.quality_filter.min_brightness}`);
    if (step.quality_filter.max_brightness != null) parts.push(`max_bright <= ${step.quality_filter.max_brightness}`);
    return `Step ${index + 1}: filter_quality [${parts.join(', ')}]`;
  }
  if (step.type === 'filter_spatial' && step.spatial_relation) {
    const sr = step.spatial_relation;
    return `Step ${index + 1}: filter_spatial [${sr.object_a} ${sr.relation} ${sr.object_b}]`;
  }
  if (step.type === 'filter_duplicates') {
    return `Step ${index + 1}: filter_duplicates [${step.duplicate_mode ?? 'keep_one_per_group'}]`;
  }
  return `Step ${index + 1}: ${step.type}`;
}

const PIPELINE_PROMPT_EXAMPLES = [
  'Sort out the red-coloured photos and then filter out blurred photos from it.',
  'Find outdoor travel shots with bicycles and remove duplicate shots.',
  'Group images with dogs and park scenes, then exclude low-resolution photos.',
  'Detect product packshots and filter out dark exposure images.',
];

export default function WorkspaceCustomPipelinePage({
  params,
}: {
  params: { workspaceId: string };
}) {
  const { activeWorkspace, workspaces, addPipeline, addWorkspaceExport } = useWorkspace();
  const { toast } = useDashboard();
  const currentWorkspace = activeWorkspace || workspaces.find((w) => w.id === params.workspaceId) || workspaces[0];

  const [prompt, setPrompt] = useState(
    'find images with a bus, then show only sharp ones'
  );

  const [steps, setSteps] = useState<UiPipelineStep[]>([]);
  const [interpreting, setInterpreting] = useState(false);
  const [interpretError, setInterpretError] = useState<string | null>(null);
  const [executing, setExecuting] = useState(false);
  const [activeStepIndex, setActiveStepIndex] = useState<number | null>(null);
  const [pipelineResults, setPipelineResults] = useState<DashImage[] | null>(null);
  const [intermediateResults, setIntermediateResults] = useState<Record<string, DashImage[]>>({});
  const [previewImage, setPreviewImage] = useState<DashImage | null>(null);

  const images = currentWorkspace?.images ?? [];

  const toDashImage = (api: ApiImage): DashImage => {
    const existing = images.find((img) => img.id === api.id);
    if (existing) return existing;
    return {
      id: api.id,
      filename: api.filename,
      description: api.filename.replace(/\.[^/.]+$/, ''),
      tags: ['upload', 'workspace'],
      collection: 'product',
      width: api.width ?? 0,
      height: api.height ?? 0,
      addedAt: Date.parse(api.created_at) || Date.now(),
      addedLabel: JOB_STATUS_LABEL[api.status] ?? api.status,
      source: 'upload',
      src: imageFileUrl(api.id),
    };
  };

  // Interpret instruction via POST /api/v1/pipelines/interpret (does NOT execute)
  const handleGeneratePipeline = async () => {
    const wsId = currentWorkspace?.id || params.workspaceId;
    if (!wsId || wsId.startsWith('pending-') || !prompt.trim()) return;

    setInterpreting(true);
    setInterpretError(null);
    setPipelineResults(null);
    setIntermediateResults({});

    try {
      const res = await interpretPipeline(wsId, prompt.trim());
      const uiSteps: UiPipelineStep[] = res.steps.map((s, idx) => ({
        id: `step-${Date.now()}-${idx}`,
        apiStep: s,
        name: formatStepTitle(s, idx),
        description: s.description || `Execute ${s.type}`,
      }));
      setSteps(uiSteps);
      toast({
        title: 'Workflow interpreted',
        description: `Review ${uiSteps.length} step(s) below, then click Execute Pipeline.`,
        tone: 'success',
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Could not interpret instruction';
      setInterpretError(msg);
      setSteps([]);
      toast({
        title: 'Instruction rejected',
        description: msg,
        tone: 'error',
      });
    } finally {
      setInterpreting(false);
    }
  };

  const handleRunPipeline = async () => {
    const wsId = currentWorkspace?.id || params.workspaceId;
    if (!wsId || wsId.startsWith('pending-') || steps.length === 0) return;

    setExecuting(true);
    setPipelineResults(null);
    setActiveStepIndex(0);

    try {
      const saved = await savePipeline(
        wsId,
        prompt.trim().slice(0, 60) || 'Custom Pipeline',
        steps.map((s) => s.apiStep)
      );
      const runRes = await runPipeline(saved.id);

      const finalImages = runRes.images.map(toDashImage);
      const interMap: Record<string, DashImage[]> = {};
      for (const stepRes of runRes.steps) {
        const uiStep = steps[stepRes.step_index];
        if (uiStep) {
          interMap[uiStep.id] = stepRes.image_ids
            .map((id) => images.find((img) => img.id === id) || finalImages.find((img) => img.id === id))
            .filter((img): img is DashImage => Boolean(img));
        }
      }

      setIntermediateResults(interMap);
      setPipelineResults(finalImages);

      toast({
        title: 'Pipeline execution complete',
        description: `${finalImages.length} images passed the full workflow.`,
        tone: 'success',
      });
    } catch (error) {
      toast({
        title: 'Pipeline execution failed',
        description: error instanceof Error ? error.message : 'Unexpected error',
        tone: 'error',
      });
    } finally {
      setActiveStepIndex(null);
      setExecuting(false);
    }
  };

  const handleExportResults = async () => {
    if (!pipelineResults || !pipelineResults.length || !currentWorkspace || currentWorkspace.id.startsWith('pending-')) return;
    const actionSlug = slugify(prompt.slice(0, 20) || 'pipeline');
    const zipName = `${slugify(currentWorkspace.name)}_${actionSlug}.zip`;

    try {
      const created = await createExport(
        currentWorkspace.id,
        'pipeline_result',
        pipelineResults.map((img) => img.id)
      );
      const job = await pollExport(created.id);
      if (job.status !== 'completed') {
        throw new Error(job.error_message || 'Export job failed');
      }

      addWorkspaceExport(currentWorkspace.id, {
        filename: zipName,
        source: `Custom Pipeline: "${prompt.slice(0, 30)}…"`,
        imageCount: pipelineResults.length,
        format: 'zip',
        status: 'completed',
      });

      const a = document.createElement('a');
      a.href = exportDownloadUrl(job.id);
      a.download = zipName;
      document.body.appendChild(a);
      a.click();
      a.remove();

      toast({
        title: 'Pipeline ZIP Exported',
        description: `Downloading ${zipName}.`,
        tone: 'success',
      });
    } catch (error) {
      toast({
        title: 'Pipeline export failed',
        description: error instanceof Error ? error.message : 'Unexpected error',
        tone: 'error',
      });
    }
  };

  const handleDeleteStep = (id: string) => {
    setSteps((prev) => prev.filter((s) => s.id !== id));
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      {/* Page Heading */}
      <div className="border-b border-zinc-200/80 pb-4">
        <div className="flex items-center gap-2 text-zinc-900">
          <Workflow size={22} className="text-zinc-900" />
          <h1 className="text-[24px] font-bold tracking-tight">Custom Image Pipeline</h1>
        </div>
        <p className="mt-1 text-[13px] text-zinc-500">
          Describe multi-step image operations in plain English. VisualFind parses your intent into an editable visual sequence and executes it over your workspace media.
        </p>
      </div>

      {/* Natural Language Prompt Builder */}
      <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-xs sm:p-6 space-y-4">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-zinc-400">
            Natural-Language Workflow Prompt
          </label>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <textarea
              rows={2}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. Sort out the red-coloured photos and then filter out blurred photos from it."
              className="flex-1 rounded-xl border border-zinc-200 bg-zinc-50/50 p-3 text-[13.5px] text-zinc-900 outline-none transition focus:border-zinc-900 focus:bg-white leading-relaxed"
            />
            <button
              type="button"
              disabled={interpreting || !prompt.trim()}
              onClick={handleGeneratePipeline}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-zinc-900 px-5 py-3 text-[13px] font-medium text-white shadow-xs hover:bg-zinc-800 disabled:opacity-50 transition active:scale-[0.98]"
            >
              <Sparkles size={15} />
              {interpreting ? 'Interpreting…' : 'Generate Workflow'}
            </button>
          </div>
          {interpretError && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-[12.5px] text-rose-700"
            >
              <ShieldAlert size={15} className="mt-0.5 shrink-0" />
              <span>{interpretError}</span>
            </div>
          )}
        </div>

        {/* Prompt Suggestions */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-medium text-zinc-400 mr-1">Examples:</span>
          {PIPELINE_PROMPT_EXAMPLES.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => {
                setPrompt(ex);
              }}
              className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-[11px] text-zinc-600 hover:border-zinc-400 hover:text-zinc-900 transition text-left"
            >
              {ex}
            </button>
          ))}
        </div>
      </section>

      {/* Visual Sequence Workflow */}
      <section className="space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-200/70 pb-3">
          <div>
            <h2 className="text-[16px] font-bold text-zinc-900">Configured Workflow Steps</h2>
            <p className="text-[11.5px] text-zinc-500">
              Input: Workspace Library ({images.length} images)
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={executing || steps.length === 0}
              onClick={handleRunPipeline}
              className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2 text-[12.5px] font-semibold text-white shadow-xs hover:bg-zinc-800 disabled:opacity-40 transition"
            >
              {executing ? (
                <>
                  <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Executing Steps…
                </>
              ) : (
                <>
                  <Play size={13} fill="currentColor" />
                  Execute Pipeline
                </>
              )}
            </button>
          </div>
        </div>

        {/* Steps Flowchart */}
        <div className="space-y-3">
          {/* Initial Input Step */}
          <div className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-2xs">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-100 text-zinc-700">
              <Layers size={16} />
            </span>
            <div className="flex-1">
              <h3 className="text-[13px] font-semibold text-zinc-900">
                Input: Workspace Library
              </h3>
              <p className="text-[11.5px] text-zinc-400">
                Feeding all {images.length} photos into pipeline sequence.
              </p>
            </div>
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-bold text-zinc-500">
              SOURCE
            </span>
          </div>

          {/* Steps List */}
          {steps.map((step, idx) => {
            const isRunning = activeStepIndex === idx;
            const hasPassed = activeStepIndex !== null && activeStepIndex > idx;
            const stepImgs = intermediateResults[step.id];

            return (
              <div
                key={step.id}
                className={`flex flex-col gap-3 rounded-xl border p-4 shadow-2xs transition ${
                  isRunning
                    ? 'border-zinc-900 bg-zinc-50/80 ring-1 ring-zinc-900/20'
                    : 'border-zinc-200 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                        step.apiStep.type === 'filter_quality'
                          ? 'bg-rose-50 text-rose-600'
                          : 'bg-blue-50 text-blue-600'
                      }`}
                    >
                      {step.apiStep.type === 'filter_quality' ? (
                        <ShieldAlert size={16} />
                      ) : (
                        <Sliders size={16} />
                      )}
                    </span>
                    <div>
                      <h4 className="text-[13.5px] font-semibold text-zinc-900">{step.name}</h4>
                      <p className="text-[12px] text-zinc-500">{step.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {stepImgs && (
                      <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-[10.5px] font-semibold text-zinc-700">
                        {stepImgs.length} matched
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteStep(step.id)}
                      className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-rose-600 transition"
                      title="Remove step"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {/* Intermediate Image Previews if available */}
                {stepImgs && stepImgs.length > 0 && (
                  <div className="border-t border-zinc-100 pt-2.5">
                    <span className="text-[10.5px] font-medium text-zinc-400 uppercase tracking-wider block mb-1.5">
                      Intermediate Matches:
                    </span>
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {stepImgs.slice(0, 8).map((img) => (
                        <div
                          key={img.id}
                          onClick={() => setPreviewImage(img)}
                          className="h-10 w-12 shrink-0 cursor-pointer overflow-hidden rounded-md border border-zinc-200 bg-zinc-100"
                        >
                          <DashboardImage image={img} width={120} className="h-full w-full object-cover" />
                        </div>
                      ))}
                      {stepImgs.length > 8 && (
                        <span className="flex items-center text-[10px] text-zinc-400 pl-1">
                          +{stepImgs.length - 8}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Execution Results Section */}
      {pipelineResults !== null && (
        <section className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-100 pb-4">
            <div>
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700 mb-1">
                <CheckCircle2 size={12} /> Complete
              </span>
              <h3 className="text-[17px] font-bold text-zinc-900">
                Pipeline Output ({pipelineResults.length} images)
              </h3>
              <p className="text-[12px] text-zinc-500">
                Final filtered media satisfying all criteria in the sequence.
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportResults}
              disabled={pipelineResults.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2 text-[12.5px] font-semibold text-white shadow-xs hover:bg-zinc-800 disabled:opacity-40 transition"
            >
              <Archive size={14} />
              Export Pipeline Results as ZIP
            </button>
          </div>

          {pipelineResults.length > 0 ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
              {pipelineResults.map((img) => (
                <div
                  key={img.id}
                  onClick={() => setPreviewImage(img)}
                  className="group relative aspect-square cursor-pointer overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 transition hover:shadow-md"
                >
                  <DashboardImage
                    image={img}
                    width={200}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-2 text-[10px] text-white opacity-0 group-hover:opacity-100 transition">
                    <p className="truncate font-medium">{img.filename}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-[12.5px] text-zinc-400">
              No images matched all the pipeline steps. Try relaxing the parameters.
            </div>
          )}
        </section>
      )}

      {/* Image Preview Modal */}
      <ImagePreviewModal image={previewImage} onClose={() => setPreviewImage(null)} />
    </div>
  );
}
