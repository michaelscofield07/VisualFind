'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useRouter } from 'next/navigation';
import {
  type Workspace,
  type WorkspaceFolder,
  type CustomPipeline,
  type WorkspaceExport,
} from '@/lib/workspaces';
import { type DashImage } from '@/lib/dashboard';
import { useDashboard } from '@/components/dashboard/DashboardProvider';
import {
  createWorkspace as apiCreateWorkspace,
  listWorkspaces as apiListWorkspaces,
  getWorkspaceImages,
  imageFileUrl,
  uploadImage as apiUploadImage,
  pollJob,
  JOB_STATUS_LABEL,
  type ApiImage,
  type ApiWorkspace,
} from '@/lib/api';

type WorkspaceContextType = {
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  activeWorkspaceId: string;
  setActiveWorkspaceId: (id: string) => void;
  createWorkspace: (
    name: string,
    description?: string,
    initialImages?: DashImage[],
    coverPhoto?: string
  ) => Workspace;
  updateWorkspace: (id: string, updates: Partial<Workspace>) => void;
  deleteWorkspace: (id: string) => void;
  addImagesToWorkspace: (workspaceId: string, images: DashImage[]) => void;
  createFolder: (workspaceId: string, folderName: string) => WorkspaceFolder;
  addPipeline: (workspaceId: string, pipeline: Omit<CustomPipeline, 'id' | 'createdAt'>) => CustomPipeline;
  addWorkspaceExport: (workspaceId: string, exportJob: Omit<WorkspaceExport, 'id' | 'createdAt'>) => WorkspaceExport;
  updateWorkspaceImage: (workspaceId: string, imageId: string, updates: Partial<DashImage>) => void;
  removeWorkspaceImages: (workspaceId: string, imageIds: string[]) => void;
};

const WorkspaceContext = createContext<WorkspaceContextType | null>(null);

/**
 * Only the *active* workspace id is kept in localStorage: it is a UI
 * preference, not workspace data. Workspace rows themselves come from the API.
 */
const ACTIVE_KEY = 'visualfind_active_workspace_v2';

/** Optimistic workspaces are inserted with this prefix until the POST returns. */
const PENDING_PREFIX = 'pending-';

/** Cover art used for workspaces that have no images yet (same pool as the seeds). */
const COVER_POOL = [
  'photo-1553062407-98eeb64c6a62',
  'photo-1507525428034-b723cf961d3e',
  'photo-1507003211169-0a1dd7228f2d',
];

function coverFor(id: string): string {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) hash = (hash * 31 + id.charCodeAt(i)) % 100000;
  return COVER_POOL[hash % COVER_POOL.length];
}

function toMillis(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? fallback : parsed;
}

/** Maps a backend workspace onto the richer client-side Workspace shape. */
function mapWorkspace(api: ApiWorkspace, existing?: Workspace): Workspace {
  const createdAt = toMillis(api.created_at, Date.now());
  const updatedAt = toMillis(api.updated_at, createdAt);
  const cover = existing?.coverImage || coverFor(api.id);

  return {
    id: api.id,
    name: api.name,
    description: api.description ?? '',
    coverImage: cover,
    collageImages: existing?.collageImages?.length ? existing.collageImages : [cover],
    createdAt,
    updatedAt,
    lastAccessedAt: updatedAt,
    status: 'ready',
    folders: existing?.folders ?? [],
    images: existing?.images ?? [],
    groups: [],
    clusters: [],
    pipelines: [],
    exports: [],
  };
}

/** Maps a backend image row onto the client-side DashImage shape. */
function toDashImage(api: ApiImage, existing?: DashImage): DashImage {
  return {
    id: api.id,
    filename: api.filename,
    description: existing?.description ?? api.filename.replace(/\.[^/.]+$/, ''),
    tags: existing?.tags ?? ['upload', 'workspace'],
    collection: existing?.collection ?? 'product',
    width: api.width ?? existing?.width ?? 0,
    height: api.height ?? existing?.height ?? 0,
    addedAt: existing?.addedAt ?? toMillis(api.created_at, Date.now()),
    addedLabel: JOB_STATUS_LABEL[api.status] ?? api.status,
    source: 'upload',
    // Prefer the local blob preview we already have; otherwise read the bytes
    // back from the API (this is what makes images survive a reload).
    src: existing?.src ?? imageFileUrl(api.id),
  };
}

async function blobUrlToFile(src: string, filename: string): Promise<File> {
  const response = await fetch(src);
  const blob = await response.blob();
  return new File([blob], filename, { type: blob.type || 'application/octet-stream' });
}

function errorText(error: unknown): string {
  if (error instanceof Error) return error.message;
  return 'Unexpected error';
}

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { toast } = useDashboard();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspaceId, setActiveWorkspaceIdState] = useState<string>('');

  const activeIdRef = useRef(activeWorkspaceId);
  useEffect(() => {
    activeIdRef.current = activeWorkspaceId;
  }, [activeWorkspaceId]);

  // Initial load: the workspace list comes from Postgres, not localStorage.
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const remote = await apiListWorkspaces();
        if (cancelled) return;

        setWorkspaces((prev) => {
          const stillPending = prev.filter((w) => w.id.startsWith(PENDING_PREFIX));
          const known = new Map(prev.map((w) => [w.id, w]));
          return [...stillPending, ...remote.map((w) => mapWorkspace(w, known.get(w.id)))];
        });

        setActiveWorkspaceIdState((current) => {
          const ids = new Set(remote.map((w) => w.id));
          if (current && ids.has(current)) return current;
          try {
            const stored = localStorage.getItem(ACTIVE_KEY);
            if (stored && ids.has(stored)) return stored;
          } catch {
            /* private mode */
          }
          return remote[0]?.id ?? '';
        });
      } catch (error) {
        if (cancelled) return;
        toast({
          title: 'Cannot reach the VisualFind API',
          description: errorText(error),
          tone: 'error',
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [toast]);

  const setActiveWorkspaceId = useCallback((id: string) => {
    setActiveWorkspaceIdState(id);
    if (!id.startsWith(PENDING_PREFIX)) {
      try {
        localStorage.setItem(ACTIVE_KEY, id);
      } catch {
        /* ignore */
      }
    }
    setWorkspaces((prev) =>
      prev.map((w) => (w.id === id ? { ...w, lastAccessedAt: Date.now() } : w))
    );
  }, []);

  const activeWorkspace = useMemo(() => {
    return workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0] ?? null;
  }, [workspaces, activeWorkspaceId]);

  const updateWorkspaceImage = useCallback(
    (workspaceId: string, imageId: string, updates: Partial<DashImage>) => {
      setWorkspaces((prev) =>
        prev.map((w) => {
          if (w.id !== workspaceId) return w;
          return {
            ...w,
            images: w.images.map((img) => (img.id === imageId ? { ...img, ...updates } : img)),
            updatedAt: Date.now(),
          };
        })
      );
    },
    []
  );

  const addImagesToWorkspace = useCallback((workspaceId: string, newImages: DashImage[]) => {
    setWorkspaces((prev) =>
      prev.map((w) => {
        if (w.id !== workspaceId) return w;
        const combined = [...newImages, ...w.images];
        return {
          ...w,
          images: combined,
          coverImage: w.coverImage || (newImages[0]?.photo ?? w.coverImage),
          updatedAt: Date.now(),
        };
      })
    );
  }, []);

  /** Polls the job for one image and mirrors its state onto the card. */
  const trackAnalysis = useCallback(
    async (workspaceId: string, imageId: string, filename: string, notify = true) => {
      try {
        const job = await pollJob(imageId, (status) => {
          updateWorkspaceImage(workspaceId, imageId, { addedLabel: JOB_STATUS_LABEL[status] });
        });

        if (job?.status === 'completed') {
          if (notify) {
            toast({
              title: 'Analysis complete',
              description: `${filename} indexed (YOLO objects + CLIP embedding).`,
              tone: 'success',
            });
          }
        } else {
          updateWorkspaceImage(workspaceId, imageId, { addedLabel: JOB_STATUS_LABEL.failed });
          if (notify) {
            toast({
              title: 'Analysis failed',
              description: job?.error_message || `${filename} did not produce a completed job.`,
              tone: 'error',
            });
          }
        }
      } catch (error) {
        updateWorkspaceImage(workspaceId, imageId, { addedLabel: JOB_STATUS_LABEL.failed });
        if (notify) {
          toast({ title: 'Analysis failed', description: errorText(error), tone: 'error' });
        }
      }
    },
    [toast, updateWorkspaceImage]
  );

  /** Workspaces whose image list has already been pulled from the API. */
  const syncedImageWorkspaces = useRef<Set<string>>(new Set());

  /**
   * Loads the persisted images for a workspace and merges them with anything
   * added during this session (uploads in flight keep their local preview).
   */
  const syncWorkspaceImages = useCallback(
    async (workspaceId: string) => {
      if (!workspaceId || workspaceId.startsWith(PENDING_PREFIX)) return;
      if (syncedImageWorkspaces.current.has(workspaceId)) return;
      syncedImageWorkspaces.current.add(workspaceId);

      try {
        const remote = await getWorkspaceImages(workspaceId);
        setWorkspaces((prev) =>
          prev.map((w) => {
            if (w.id !== workspaceId) return w;
            const merged = new Map(w.images.map((img) => [img.id, img]));
            for (const image of remote) {
              merged.set(image.id, toDashImage(image, merged.get(image.id)));
            }
            const images = Array.from(merged.values()).sort((a, b) => b.addedAt - a.addedAt);
            return { ...w, images };
          })
        );

        // An upload that was still being analysed when the page was reloaded
        // keeps its persisted status; resume polling so the card can finish.
        for (const image of remote) {
          if (image.status === 'pending' || image.status === 'processing') {
            void trackAnalysis(workspaceId, image.id, image.filename, false);
          }
        }
      } catch (error) {
        syncedImageWorkspaces.current.delete(workspaceId);
        toast({
          title: 'Could not load workspace images',
          description: errorText(error),
          tone: 'error',
        });
      }
    },
    [toast, trackAnalysis]
  );

  const activeWorkspaceReady = useMemo(
    () =>
      Boolean(
        activeWorkspaceId &&
          !activeWorkspaceId.startsWith(PENDING_PREFIX) &&
          workspaces.some((w) => w.id === activeWorkspaceId)
      ),
    [activeWorkspaceId, workspaces]
  );

  // Whenever a real workspace becomes active AND exists in state (page load,
  // reload, switcher), repopulate its library from the API.
  useEffect(() => {
    if (!activeWorkspaceReady) return;
    void syncWorkspaceImages(activeWorkspaceId);
  }, [activeWorkspaceReady, activeWorkspaceId, syncWorkspaceImages]);

  /** Sends already-previewed local images (blob: URLs) to the upload endpoint. */
  const uploadLocalImages = useCallback(
    async (workspaceId: string, images: DashImage[]) => {
      const local = images.filter((img) => img.src?.startsWith('blob:'));
      for (const image of local) {
        const localId = image.id;
        try {
          updateWorkspaceImage(workspaceId, localId, { addedLabel: 'Uploading…' });
          const file = await blobUrlToFile(image.src as string, image.filename);
          const uploaded = await apiUploadImage(workspaceId, file);
          updateWorkspaceImage(workspaceId, localId, {
            id: uploaded.id,
            filename: uploaded.filename,
            width: uploaded.width,
            height: uploaded.height,
            addedLabel: JOB_STATUS_LABEL.pending,
          });
          void trackAnalysis(workspaceId, uploaded.id, uploaded.filename);
        } catch (error) {
          updateWorkspaceImage(workspaceId, localId, { addedLabel: 'Upload failed' });
          toast({
            title: `Upload failed: ${image.filename}`,
            description: errorText(error),
            tone: 'error',
          });
        }
      }
    },
    [toast, trackAnalysis, updateWorkspaceImage]
  );

  const createWorkspace = (
    name: string,
    description = '',
    initialImages: DashImage[] = [],
    coverPhoto?: string
  ): Workspace => {
    const trimmedName = name.trim() || 'Untitled Workspace';
    const tempId = `${PENDING_PREFIX}${Date.now()}`;
    const previousActive = activeIdRef.current;
    const defaultCover =
      coverPhoto ||
      initialImages[0]?.photo ||
      initialImages[0]?.src ||
      coverFor(tempId);

    // Optimistic row so the modal can navigate immediately; replaced with the
    // real Postgres row as soon as POST /api/v1/workspaces/ responds.
    const optimistic: Workspace = {
      id: tempId,
      name: trimmedName,
      description: description.trim(),
      coverImage: defaultCover,
      collageImages: initialImages.slice(0, 4).map((img) => img.photo || img.src || defaultCover),
      createdAt: Date.now(),
      updatedAt: Date.now(),
      lastAccessedAt: Date.now(),
      status: 'ready',
      folders: [],
      images: initialImages,
      groups: [],
      clusters: [],
      pipelines: [],
      exports: [],
    };

    setWorkspaces((prev) => [optimistic, ...prev]);
    setActiveWorkspaceIdState(tempId);

    (async () => {
      try {
        const created = await apiCreateWorkspace(trimmedName, description.trim());
        const real = mapWorkspace(created, optimistic);

        setWorkspaces((prev) => prev.map((w) => (w.id === tempId ? real : w)));
        setActiveWorkspaceIdState(created.id);
        try {
          localStorage.setItem(ACTIVE_KEY, created.id);
        } catch {
          /* ignore */
        }

        // The create modal navigates to `/workspace/<tempId>` synchronously, but
        // Next's router only updates the URL once the route has loaded. Poll the
        // path for a few seconds so we swap in the real UUID whichever lands first.
        if (typeof window !== 'undefined') {
          const fixUrl = (attempt: number) => {
            const { pathname } = window.location;
            if (pathname.includes(tempId)) {
              router.replace(`/workspace/${created.id}`);
              return;
            }
            if (pathname.includes(created.id)) return;
            if (attempt < 40) window.setTimeout(() => fixUrl(attempt + 1), 100);
          };
          fixUrl(0);
        }

        toast({
          title: 'Workspace created',
          description: `"${created.name}" saved to the database.`,
          tone: 'success',
        });

        if (optimistic.images.length) {
          void uploadLocalImages(created.id, optimistic.images);
        }
      } catch (error) {
        setWorkspaces((prev) => prev.filter((w) => w.id !== tempId));
        setActiveWorkspaceIdState(previousActive);
        toast({
          title: 'Workspace creation failed',
          description: errorText(error),
          tone: 'error',
        });
      }
    })();

    return optimistic;
  };

  const updateWorkspace = (id: string, updates: Partial<Workspace>) => {
    setWorkspaces((prev) =>
      prev.map((w) => (w.id === id ? { ...w, ...updates, updatedAt: Date.now() } : w))
    );
  };

  const deleteWorkspace = (id: string) => {
    setWorkspaces((prev) => {
      const remaining = prev.filter((w) => w.id !== id);
      if (activeWorkspaceId === id && remaining.length > 0) {
        setActiveWorkspaceId(remaining[0].id);
      }
      return remaining;
    });
  };

  const createFolder = (workspaceId: string, folderName: string): WorkspaceFolder => {
    const newFolder: WorkspaceFolder = {
      id: `f-${Date.now()}`,
      name: folderName.trim() || 'New Folder',
      createdAt: Date.now(),
    };
    setWorkspaces((prev) =>
      prev.map((w) => {
        if (w.id !== workspaceId) return w;
        return {
          ...w,
          folders: [...w.folders, newFolder],
          updatedAt: Date.now(),
        };
      })
    );
    return newFolder;
  };

  const addPipeline = (
    workspaceId: string,
    pipeline: Omit<CustomPipeline, 'id' | 'createdAt'>
  ): CustomPipeline => {
    const fullPipeline: CustomPipeline = {
      ...pipeline,
      id: `pipe-${Date.now()}`,
      createdAt: Date.now(),
    };
    setWorkspaces((prev) =>
      prev.map((w) => {
        if (w.id !== workspaceId) return w;
        return {
          ...w,
          pipelines: [fullPipeline, ...w.pipelines],
          updatedAt: Date.now(),
        };
      })
    );
    return fullPipeline;
  };

  const addWorkspaceExport = (
    workspaceId: string,
    exportJob: Omit<WorkspaceExport, 'id' | 'createdAt'>
  ): WorkspaceExport => {
    const fullExport: WorkspaceExport = {
      ...exportJob,
      id: `exp-${Date.now()}`,
      createdAt: Date.now(),
    };
    setWorkspaces((prev) =>
      prev.map((w) => {
        if (w.id !== workspaceId) return w;
        return {
          ...w,
          exports: [fullExport, ...w.exports],
          updatedAt: Date.now(),
        };
      })
    );
    return fullExport;
  };

  const removeWorkspaceImages = (workspaceId: string, imageIds: string[]) => {
    setWorkspaces((prev) =>
      prev.map((w) => {
        if (w.id !== workspaceId) return w;
        return {
          ...w,
          images: w.images.filter((img) => !imageIds.includes(img.id)),
          updatedAt: Date.now(),
        };
      })
    );
  };

  return (
    <WorkspaceContext.Provider
      value={{
        workspaces,
        activeWorkspace,
        activeWorkspaceId,
        setActiveWorkspaceId,
        createWorkspace,
        updateWorkspace,
        deleteWorkspace,
        addImagesToWorkspace,
        createFolder,
        addPipeline,
        addWorkspaceExport,
        updateWorkspaceImage,
        removeWorkspaceImages,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
}
