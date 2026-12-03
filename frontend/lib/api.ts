/**
 * Thin transport layer for the VisualFind FastAPI backend.
 *
 * Everything here is called from client components only; the base URL comes
 * from NEXT_PUBLIC_API_URL so it can point at a different host later.
 */

export const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');

export type ApiWorkspace = {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
};

export type ApiImage = {
  id: string;
  filename: string;
  width: number;
  height: number;
  format: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  created_at: string;
};

export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed';

export type ApiJob = {
  id: string;
  image_id: string;
  status: JobStatus;
  error_message: string | null;
};

/** Human-readable labels reused for the image card's existing `addedLabel` line. */
export const JOB_STATUS_LABEL: Record<JobStatus, string> = {
  pending: 'Queued for analysis',
  processing: 'Analyzing (YOLO + CLIP)…',
  completed: 'Analysis complete',
  failed: 'Analysis failed',
};

async function readError(response: Response): Promise<string> {
  try {
    const body = await response.json();
    if (typeof body?.detail === 'string') return body.detail;
    if (body?.detail) return JSON.stringify(body.detail);
    return `${response.status} ${response.statusText}`;
  } catch {
    return `${response.status} ${response.statusText}`;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    cache: 'no-store',
    ...init,
  });
  if (!response.ok) {
    throw new Error(await readError(response));
  }
  return (await response.json()) as T;
}

export function listWorkspaces(): Promise<ApiWorkspace[]> {
  return request<ApiWorkspace[]>('/api/v1/workspaces/');
}

export function createWorkspace(name: string, description: string): Promise<ApiWorkspace> {
  return request<ApiWorkspace>('/api/v1/workspaces/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, description }),
  });
}

export function uploadImage(workspaceId: string, file: File): Promise<ApiImage> {
  const form = new FormData();
  form.append('file', file, file.name);
  return request<ApiImage>(`/api/v1/workspaces/${workspaceId}/images`, {
    method: 'POST',
    body: form,
  });
}

/** Every non-deleted image in a workspace, newest first. */
export function getWorkspaceImages(workspaceId: string): Promise<ApiImage[]> {
  return request<ApiImage[]>(`/api/v1/workspaces/${workspaceId}/images`);
}

/** URL of the stored bytes for an image (served by GET /api/v1/images/{id}/file). */
export function imageFileUrl(imageId: string): string {
  return `${API_URL}/api/v1/images/${imageId}/file`;
}

/** Returns `null` while the background task has not created the job row yet (404). */
export async function getJob(imageId: string): Promise<ApiJob | null> {
  const response = await fetch(`${API_URL}/api/v1/jobs/${imageId}`, { cache: 'no-store' });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(await readError(response));
  return (await response.json()) as ApiJob;
}

/**
 * Polls the job endpoint until it reports "completed" or "failed".
 * Calls `onStatus` on every observed change (including the initial "pending"
 * while the job row does not exist yet).
 */
export async function pollJob(
  imageId: string,
  onStatus?: (status: JobStatus) => void,
  { intervalMs = 2500, timeoutMs = 5 * 60 * 1000 } = {}
): Promise<ApiJob | null> {
  const startedAt = Date.now();
  let last: JobStatus | null = null;

  for (;;) {
    let job: ApiJob | null = null;
    try {
      job = await getJob(imageId);
    } catch {
      // Transient network / server hiccup: keep polling until the timeout.
    }

    const status: JobStatus = job?.status ?? 'pending';
    if (status !== last) {
      last = status;
      onStatus?.(status);
    }

    if (job && (job.status === 'completed' || job.status === 'failed')) {
      return job;
    }
    if (Date.now() - startedAt > timeoutMs) {
      return job;
    }

    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }
}

// ─── Module 6 & 7: Search, Quality, Duplicates, Clusters ─────────────────────

export type ObjectCondition = {
  operator: 'AND' | 'OR' | 'NOT';
  class_names: string[];
};

export type SpatialRelationType = 'left_of' | 'right_of' | 'above' | 'below' | 'near';

export type SpatialRelation = {
  object_a: string;
  relation: SpatialRelationType;
  object_b: string;
};

export type QualitySearchParams = {
  min_blur_score?: number;
  max_blur_score?: number;
  min_brightness?: number;
  max_brightness?: number;
  limit?: number;
  offset?: number;
};

export type DuplicateMemberOut = {
  image_id: string;
  phash: string | null;
  distance: number | null;
};

export type DuplicateGroupOut = {
  id: string;
  match_type: string;
  members: DuplicateMemberOut[];
};

export type DuplicateScanResponse = {
  workspace_id: string;
  groups: DuplicateGroupOut[];
};

export type ClusterOut = {
  id: string;
  label: number;
  image_ids: string[];
};

export type ClusterGenerateResponse = {
  workspace_id: string;
  clusters: ClusterOut[];
};

export function searchText(
  workspaceId: string,
  query: string,
  limit = 50,
  offset = 0
): Promise<ApiImage[]> {
  return request<ApiImage[]>('/api/v1/search/text', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ workspace_id: workspaceId, query, limit, offset }),
  });
}

export function searchObjects(
  workspaceId: string,
  objectClasses: string[],
  limit = 50,
  offset = 0
): Promise<ApiImage[]> {
  return request<ApiImage[]>('/api/v1/search/objects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      workspace_id: workspaceId,
      object_classes: objectClasses,
      limit,
      offset,
    }),
  });
}

export function searchConditions(
  workspaceId: string,
  conditions: ObjectCondition[],
  limit = 50,
  offset = 0
): Promise<ApiImage[]> {
  return request<ApiImage[]>('/api/v1/search/conditions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ workspace_id: workspaceId, conditions, limit, offset }),
  });
}

export function searchReference(
  workspaceId: string,
  file: File,
  limit = 50,
  offset = 0
): Promise<ApiImage[]> {
  const form = new FormData();
  form.append('workspace_id', workspaceId);
  form.append('file', file, file.name);
  form.append('limit', String(limit));
  form.append('offset', String(offset));
  return request<ApiImage[]>('/api/v1/search/reference', {
    method: 'POST',
    body: form,
  });
}

export function searchSpatial(
  workspaceId: string,
  spatialRelation: SpatialRelation,
  limit = 50,
  offset = 0
): Promise<ApiImage[]> {
  return request<ApiImage[]>('/api/v1/search/spatial', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      workspace_id: workspaceId,
      spatial_relation: spatialRelation,
      limit,
      offset,
    }),
  });
}

export function searchQuality(
  workspaceId: string,
  params: QualitySearchParams
): Promise<ApiImage[]> {
  return request<ApiImage[]>('/api/v1/search/quality', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ workspace_id: workspaceId, ...params }),
  });
}

export function scanDuplicates(workspaceId: string): Promise<DuplicateScanResponse> {
  return request<DuplicateScanResponse>(`/api/v1/duplicates/scan/${workspaceId}`, {
    method: 'POST',
  });
}

export function generateClusters(workspaceId: string): Promise<ClusterGenerateResponse> {
  return request<ClusterGenerateResponse>(`/api/v1/clusters/generate/${workspaceId}`, {
    method: 'POST',
  });
}

// ─── Module 8: Custom Pipelines ──────────────────────────────────────────────

export type ApiPipelineStepType =
  | 'filter_object'
  | 'filter_quality'
  | 'filter_duplicates'
  | 'group_by_objects'
  | 'cluster'
  | 'filter_spatial';

export type ApiPipelineStep = {
  type: ApiPipelineStepType;
  object_classes?: string[];
  quality_filter?: QualitySearchParams | null;
  spatial_relation?: SpatialRelation | null;
  duplicate_mode?: 'keep_one_per_group' | 'exclude_all_duplicates';
  min_cluster_size?: number;
  description?: string | null;
};

export type PipelineInterpretResponse = {
  workspace_id: string;
  instruction: string;
  steps: ApiPipelineStep[];
};

export type PipelineResponse = {
  id: string;
  workspace_id: string;
  name: string;
  steps: ApiPipelineStep[];
  created_at: string;
};

export type PipelineStepResult = {
  step_index: number;
  type: ApiPipelineStepType;
  input_count: number;
  output_count: number;
  image_ids: string[];
  groups?: Record<string, string[]> | null;
};

export type PipelineRunResponse = {
  id: string;
  pipeline_id: string;
  status: string;
  images: ApiImage[];
  steps: PipelineStepResult[];
  created_at: string;
};

export type PipelineRunSummary = {
  id: string;
  pipeline_id: string;
  status: string;
  result_image_ids: string[];
  created_at: string;
};

export function interpretPipeline(
  workspaceId: string,
  instruction: string
): Promise<PipelineInterpretResponse> {
  return request<PipelineInterpretResponse>('/api/v1/pipelines/interpret', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ workspace_id: workspaceId, instruction }),
  });
}

export function savePipeline(
  workspaceId: string,
  name: string,
  steps: ApiPipelineStep[]
): Promise<PipelineResponse> {
  return request<PipelineResponse>('/api/v1/pipelines', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ workspace_id: workspaceId, name, steps }),
  });
}

export function runPipeline(pipelineId: string): Promise<PipelineRunResponse> {
  return request<PipelineRunResponse>(`/api/v1/pipelines/${pipelineId}/run`, {
    method: 'POST',
  });
}

export function getPipelineRuns(pipelineId: string): Promise<PipelineRunSummary[]> {
  return request<PipelineRunSummary[]>(`/api/v1/pipelines/${pipelineId}/runs`);
}

// ─── Module 9: Real ZIP Exports ──────────────────────────────────────────────

export type ExportJobStatus = 'pending' | 'processing' | 'completed' | 'failed';

export type ApiExportJob = {
  id: string;
  workspace_id: string;
  status: ExportJobStatus;
  export_type: string;
  image_ids: string[];
  file_path: string | null;
  error_message: string | null;
  created_at: string;
};

export function createExport(
  workspaceId: string,
  exportType: string,
  imageIds: string[]
): Promise<ApiExportJob> {
  return request<ApiExportJob>('/api/v1/exports', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      workspace_id: workspaceId,
      export_type: exportType,
      image_ids: imageIds,
    }),
  });
}

export function getExportStatus(exportId: string): Promise<ApiExportJob> {
  return request<ApiExportJob>(`/api/v1/exports/${exportId}`);
}

export function exportDownloadUrl(exportId: string): string {
  return `${API_URL}/api/v1/exports/${exportId}/download`;
}

export async function pollExport(
  exportId: string,
  onStatus?: (job: ApiExportJob) => void,
  { intervalMs = 500, timeoutMs = 120_000 } = {}
): Promise<ApiExportJob> {
  const startedAt = Date.now();
  for (;;) {
    const job = await getExportStatus(exportId);
    onStatus?.(job);
    if (job.status === 'completed' || job.status === 'failed') {
      return job;
    }
    if (Date.now() - startedAt > timeoutMs) {
      throw new Error('Export timed out');
    }
    await new Promise((resolve) => setTimeout(resolve, intervalMs));
  }
}
